"""Big buildings that no footprint dataset maps, traced from the Google Open Buildings 2.5D height raster.

    .venv/bin/python scripts/scan_missing.py                 # stream the raster (resumes), then filter
    .venv/bin/python scripts/scan_missing.py --refilter      # filter the cached candidates again
    .venv/bin/python scripts/scan_missing.py --units -2,6 --dry   # try some 4 km units, write nothing

Some big buildings are in none of OSM, Google Open Buildings or Microsoft, yet Google's 2.5D Temporal
height raster (June 2023) sees them: four Hiranandani towers were found that way. This scan reads the
raster again at its 2 m overview, one 4 km model unit plus a 250 m margin at a time (nothing is stored),
mosaicked from the source tiles that touch it. The tiles overlap and agree where they do, so each pixel
is taken once. Pixels 25 m or taller with presence over 0.5 are polygonised, and a blob belongs to the
unit that holds its centre, so no building is found twice.

Stage 1 keeps every blob of 150 m2 or more centred on the model's land, with its pixel statistics, the
share of it that existing footprints cover (raw/prep/buildings.parquet, never traced rows) and what is
left once they are cut out: raw/2p5d/missing.ndjson.gz, resumable through raw/2p5d/missing_done.txt.

Stage 2 keeps blobs covered less than 30% whose remainder is still 150 m2, then drops, in this order:
- weak presence (mean under 0.7): chimneys, pylons, conveyors and bare ground read that way (checked on
  imagery, 17 Nov 2026);
- shapes that are no building: thin (cranes, masts, hoardings), mostly thin parts, ragged, or round and
  small (tanks, silos, chimneys);
- blobs on what OSM maps as a water tower, tank, chimney, tower, mast, bridge or pier rather than a building,
  or inside a power plant, whose chimneys, boilers and conveyor galleries read as tall buildings;
- the few blobs checked on imagery and found to be no building (CHECKED_OUT);
- blobs that existing footprints cover by half once moved up to 8 m: the raster is inferred from
  Sentinel-2 and can sit several metres off the mapped outlines, so these are mapped buildings seen off
  their outline, or a tall one's smear into the gap beside it;
- blobs centred in a modelled landmark site: the model owns its site.
Each outline is simplified (a rectangle when it nearly is one) and cut clear of existing footprints.
Output raw/prep/traced_buildings.parquet: id, src 'traced', g (lon/lat WKB, as in raw/buildings.parquet),
cx, cy (lon/lat centre), h (80th percentile of its pixels), n (pixels), plus the model-frame outline gm
and the measures used to keep it; the counts go to raw/2p5d/missing_stats.json. prep_buildings.py adds
these rows with footprint source "traced".
"""
from __future__ import annotations

import argparse
import gzip
import json
import math
import os
import time
from collections import Counter

os.environ.setdefault("GDAL_CACHEMAX", "256")  # MB of raster blocks kept, so neighbouring units reuse their margins

import duckdb  # noqa: E402
import numpy as np  # noqa: E402
import shapely  # noqa: E402
import shapely.affinity  # noqa: E402
import shapely.geometry  # noqa: E402

import heights_2p5d as G25  # noqa: E402  (sets the GDAL network options before rasterio loads)
from common import E0, N0, OUT, RAW, log, project, unproject  # noqa: E402
from geo import polygon_parts  # noqa: E402
from lib_buildings import FS_TRACED  # noqa: E402

import rasterio  # noqa: E402
from rasterio.enums import Resampling  # noqa: E402
from rasterio.features import rasterize, shapes  # noqa: E402
from rasterio.transform import Affine  # noqa: E402
from rasterio.windows import Window  # noqa: E402

PREP = RAW / "prep"
CAND = RAW / "2p5d" / "missing.ndjson.gz"
DONE = RAW / "2p5d" / "missing_done.txt"
DST = PREP / "traced_buildings.parquet"

UNIT = 4000.0  # metres: one window per 4 km model unit (a level 1 tile)
MARGIN = 250.0  # read around each unit, so a blob centred in it comes whole
RES = 2.0  # the raster's 2 m overview
NODATA = -99.0
MIN_H = 25.0  # metres
MIN_P = 0.5  # building presence
MIN_AREA = 150.0  # m2
MAX_COVER = 0.30  # share of the blob that existing footprints may cover
REACH = 600.0  # a footprint centred this far outside a window can still reach into it

# stage 2: building shape (measured on what is left once mapped footprints are cut out)
MIN_WIDTH = 8.0  # short side of the minimum rotated rectangle, metres: cranes, masts, hoardings, walls
OPEN_R = 3.0  # an opening of this radius removes every part thinner than 6 m ...
MIN_OPEN = 0.6  # ... and must leave this share of the area (a crane's jib, a mast's stays do not)
MIN_SOLID = 0.6  # area over convex hull: ragged clumps (tree crowns) fall below
MIN_FILL = 0.4  # area over the minimum rotated rectangle
# round and small: area over the minimum bounding circle (a square reaches 0.64) and m2. Round towers and halls
# are bigger, so they stay (checked on imagery: the circular towers of Jains Inseli Park at Padur, the domed
# hall at Saveetha Engineering College)
MAX_ROUND, ROUND_AREA = 0.7, 400.0
MIN_PRESENCE = 0.7  # mean presence over the blob; chimneys, pylons, conveyors and bare ground read lower (checked on imagery)
# the 2.5D raster can sit several metres off the mapped outlines (it is inferred from Sentinel-2): a blob that
# existing footprints cover this much once moved by up to SHIFT metres is a mapped building seen off its outline,
# or the smear of a tall one into the gap beside it
SHIFT = 8.0
MAX_SHIFT_COVER = 0.5
SIMPLIFY = 1.75  # metres, outline simplification tolerance
RECT_IOU = 0.82  # an outline this close to its minimum rotated rectangle becomes that rectangle


# ------------------------------------------------------------------ stage 1: stream the raster
class Raster:
    """The 2.5D source tiles touching the CMA, mosaicked window by window at 2 m."""

    def __init__(self):
        self.tiles = G25.tiles()
        self.handles: dict[str, rasterio.DatasetReader] = {}

    def _open(self, url):
        ds = self.handles.pop(url, None) or rasterio.open(url)
        self.handles[url] = ds  # most recently used last
        while len(self.handles) > 6:
            self.handles.pop(next(iter(self.handles))).close()
        return ds

    def window(self, e0, n0, e1, n1):
        """Height and presence over [e0, e1) x [n0, n1) (UTM metres, even numbers), north row first."""
        nrow, ncol = int(round((n1 - n0) / RES)), int(round((e1 - e0) / RES))
        h = np.full((nrow, ncol), NODATA, np.float32)
        p = np.full((nrow, ncol), NODATA, np.float32)
        for url, (tx0, ty0, tx1, ty1) in self.tiles:
            ix0, ix1, iy0, iy1 = max(e0, tx0), min(e1, tx1), max(n0, ty0), min(n1, ty1)
            if ix1 <= ix0 or iy1 <= iy0:
                continue
            # tile origins and window edges are whole even metres, so the window sits on the 2 m overview grid
            c0, c1 = int(round((ix0 - tx0) / 0.5)), int(round((ix1 - tx0) / 0.5))
            r0, r1 = int(round((ty1 - iy1) / 0.5)), int(round((ty1 - iy0) / 0.5))
            sub = self._open(url).read([2, 3], window=Window(c0, r0, c1 - c0, r1 - r0),
                                       out_shape=(2, (r1 - r0) // 4, (c1 - c0) // 4), resampling=Resampling.nearest)
            rr, cc = int(round((n1 - iy1) / RES)), int(round((ix0 - e0) / RES))
            hv = h[rr:rr + sub.shape[1], cc:cc + sub.shape[2]]
            pv = p[rr:rr + sub.shape[1], cc:cc + sub.shape[2]]
            put = (hv == NODATA) & (sub[0] != NODATA)
            hv[put] = sub[0][put]
            pv[put] = sub[1][put]
        return h, p


def region():
    """The model's land inside the CMA boundary (model frame), where merge_buildings.py keeps buildings."""
    land = shapely.from_wkb((PREP / "land.wkb").read_bytes())
    b = json.loads((RAW / "boundary.geojson").read_text())["geometry"]
    bnd = shapely.transform(shapely.from_geojson(json.dumps(b)), lambda a: np.column_stack(project(a[:, 0], a[:, 1])))
    reg = shapely.intersection(land, bnd)
    shapely.prepare(reg)
    return reg


def units_over(reg):
    x0, z0, x1, z1 = reg.bounds
    return [(tx, tz) for tz in range(math.floor(z0 / UNIT), math.ceil(z1 / UNIT))
            for tx in range(math.floor(x0 / UNIT), math.ceil(x1 / UNIT))
            if reg.intersects(shapely.box(tx * UNIT, tz * UNIT, (tx + 1) * UNIT, (tz + 1) * UNIT))]


def footprints(con, x0, z0, x1, z1):
    """Existing footprints (model frame) that can reach into the box; traced rows never count."""
    rows = con.execute(f"""SELECT g FROM read_parquet('{PREP / "buildings.parquet"}')
        WHERE fs <> {FS_TRACED} AND z >= {z0 - REACH} AND z < {z1 + REACH} AND x >= {x0 - REACH} AND x < {x1 + REACH}""").fetchall()
    return shapely.from_wkb([bytes.fromhex(r[0]) for r in rows]) if rows else np.zeros(0, object)


def largest(geom):
    """The largest polygon part and the area of the next one (0 if none)."""
    parts = sorted(polygon_parts(geom), key=lambda q: -q.area) if geom is not None and not geom.is_empty else []
    return (parts[0] if parts else None), (parts[1].area if len(parts) > 1 else 0.0)


def pixel_stats(geoms, m, h, p, tr):
    """Per polygon: pixels inside it that pass the mask; their 80th percentile, max, median, 20th percentile and
    spread of height; their mean presence."""
    nan = float("nan")
    out = [(0, nan, nan, nan, nan, nan, nan)] * len(geoms)
    shp = [(g, k + 1) for k, g in enumerate(geoms) if g is not None]
    if not shp:
        return out
    lab = rasterize(shp, out_shape=m.shape, transform=tr, fill=0, dtype="int32")
    ok = (lab > 0) & m
    L, H, P = lab[ok], h[ok], p[ok]
    order = np.argsort(L, kind="stable")
    L, H, P = L[order], H[order], P[order]
    cuts = np.flatnonzero(np.diff(L)) + 1
    for cl, ch, cp in zip(np.split(L, cuts), np.split(H, cuts), np.split(P, cuts)):
        if len(cl):
            q20, q50, q80 = (float(v) for v in np.percentile(ch, [20, 50, 80]))
            out[int(cl[0]) - 1] = (int(len(ch)), q80, float(ch.max()), q50, float(cp.mean()), q20, float(ch.std()))
    return out


def scan_unit(R, con, reg, tx, tz, check=False):
    """Every blob of 150 m2 or more centred in this unit, with cover by existing footprints."""
    ux0, uz0, ux1, uz1 = tx * UNIT, tz * UNIT, (tx + 1) * UNIT, (tz + 1) * UNIT
    e0, e1 = E0 + ux0 - MARGIN, E0 + ux1 + MARGIN
    n0, n1 = N0 - uz1 - MARGIN, N0 - uz0 + MARGIN
    h, p = R.window(e0, n0, e1, n1)
    m = (p > MIN_P) & (h >= MIN_H)
    st = Counter(nodata_px=int((h == NODATA).sum()))
    if not m.any():
        return [], st
    # pixel (col, row) -> model frame (x east, z south): z = N0 - northing
    tr = Affine(RES, 0, e0 - E0, 0, RES, N0 - n1)
    geoms = np.array([shapely.geometry.shape(g) for g, _ in shapes(m.astype(np.uint8), mask=m, connectivity=4, transform=tr)],
                     dtype=object)
    cen = shapely.centroid(geoms)
    cx, cz = shapely.get_x(cen), shapely.get_y(cen)
    mine = (cx >= ux0) & (cx < ux1) & (cz >= uz0) & (cz < uz1)
    mine[mine] = shapely.contains_xy(reg, cx[mine], cz[mine])
    area = shapely.area(geoms)
    big = mine & (area >= MIN_AREA)
    st.update(blobs=int(mine.sum()), small=int((mine & ~big).sum()))
    idx = np.flatnonzero(big)
    if not len(idx):
        return [], st
    blobs = geoms[idx]
    bx0, bz0, bx1, bz1 = shapely.bounds(blobs).T
    edge = (bx0 <= e0 - E0 + 0.01) | (bx1 >= e1 - E0 - 0.01) | (bz0 <= N0 - n1 + 0.01) | (bz1 >= N0 - n0 - 0.01)
    st["edge"] += int(edge.sum())
    bstat = pixel_stats(list(blobs), m, h, p, tr)
    if check:  # the polygons follow pixel edges, so rasterising them back must give the same pixels
        assert all(abs(s[0] * RES * RES - a) < 0.01 for s, a in zip(bstat, area[idx])), "rasterize does not match shapes"
    # cover by existing footprints, and what is left once they are cut out
    fps = footprints(con, ux0, uz0, ux1, uz1)
    cover = np.zeros(len(blobs))
    nhit = np.zeros(len(blobs), int)
    rem, rem2 = list(blobs), [0.0] * len(blobs)
    if len(fps):
        tree = shapely.STRtree(fps)
        pairs = tree.query(blobs, predicate="intersects")
        for k in np.unique(pairs[0]):
            hits = pairs[1][pairs[0] == k]
            fu = shapely.union_all(shapely.make_valid(fps[hits]))
            b = blobs[k]
            cover[k] = b.intersection(fu).area / b.area
            nhit[k] = len(hits)
            rem[k], rem2[k] = largest(b.difference(fu))
    rstat = pixel_stats(rem, m, h, p, tr)
    out = []
    for k, i in enumerate(idx):
        n, h80, hmax, hmed, pm, h20, hsd = bstat[k]
        rn, rh80, _, _, rpm, _, _ = rstat[k]
        r = rem[k]
        out.append(dict(
            id=f"t{round(cx[i] + E0)}_{round(N0 - cz[i])}", tx=tx, tz=tz, x=round(float(cx[i]), 2), z=round(float(cz[i]), 2),
            a=round(float(area[i]), 1), n=n, h80=round(h80, 2), hmax=round(hmax, 2), hmed=round(hmed, 2), h20=round(h20, 2),
            hsd=round(hsd, 2), pm=round(pm, 3),
            edge=bool(edge[k]), cover=round(float(cover[k]), 3), hits=int(nhit[k]),
            a_rem=round(r.area, 1) if r is not None else 0.0, a_rem2=round(rem2[k], 1), n_rem=rn,
            h80_rem=round(rh80, 2) if rn else None, pm_rem=round(rpm, 3) if rn else None,
            g=shapely.to_wkb(blobs[k], hex=True), gr=shapely.to_wkb(r, hex=True) if r is not None else None))
    return out, st


def stream(units, dry=False):
    reg = region()
    con = duckdb.connect()
    con.execute("SET memory_limit='800MB'; SET threads=4;")
    R = Raster()
    done = set() if dry or not DONE.exists() else set(DONE.read_text().split())
    todo = [u for u in units if f"{u[0]},{u[1]}" not in done]
    log(f"scan: {len(todo)} of {len(units)} units to stream ({len(R.tiles)} source tiles)")
    out = None if dry else gzip.open(CAND, "at", encoding="utf-8", compresslevel=3)
    t0 = time.time()
    tot = Counter()
    res = []
    for k, (tx, tz) in enumerate(todo):
        recs, st = scan_unit(R, con, reg, tx, tz, check=dry)
        tot.update(st)
        tot["candidates"] += len(recs)
        if dry:
            res += recs
        else:
            for r in recs:
                out.write(json.dumps(r) + "\n")
            out.flush()
            done.add(f"{tx},{tz}")
            DONE.write_text("\n".join(sorted(done)))
        log(f"scan: unit {k + 1}/{len(todo)} ({tx},{tz}): {st.get('blobs', 0)} blobs, {len(recs)} of 150 m2+; "
            f"totals {dict(tot)} ({time.time() - t0:.0f}s)")
    if out:
        out.close()
    return res, tot


# ------------------------------------------------------------------ stage 2: filter and clean
# structures OSM maps as areas but not as buildings: tall ones read as buildings in the raster
STRUCTURES = ("water_tower", "storage_tank", "silo", "chimney", "tower", "kiln", "clarifier", "tank", "reservoir_covered",
              "cooling", "cooling_tower", "bridge", "pier", "breakwater", "groyne", "quay")
# the same mapped as points: a blob centred this close to one is that structure (a lattice mast reads as a 61 m block)
POINT_STRUCTURES, POINT_REACH = ("water_tower", "storage_tank", "silo", "chimney", "tower", "mast", "tank"), 12.0


# checked on imagery (17 Nov 2026) and not a building, though no rule catches it
CHECKED_OUT = {
    "t397258_1442604": "a strip between two mapped apartment blocks (doubtful on imagery, 17 Nov 2026)",
    "t421266_1460098": "a strip between two mapped apartment blocks (doubtful on imagery, 17 Nov 2026)",
    "t388132_1435662": "a construction site in hazy imagery (doubtful, 17 Nov 2026)",
    "t394073_1414203": "a shed-roof section at 27 m (doubtful, 17 Nov 2026)",
    "t412954_1454938": "a round water tank at Puzhal Central Prison, 32 m across",
    "t422945_1464752": "an overhead water tank in the NTECL township, Vallur, read along its lean",
}


def osm_areas(where):
    """Union of the OSM areas matching a condition, in the model frame, prepared."""
    rows = duckdb.connect().execute(f"""SELECT g FROM read_parquet('{RAW / "osm" / "areas.parquet"}') WHERE {where}""").fetchall()
    g = shapely.from_wkb([bytes.fromhex(r[0]) for r in rows])
    g = shapely.make_valid(shapely.transform(g, lambda a: np.column_stack(project(a[:, 0], a[:, 1]))))
    u = shapely.union_all(g)
    shapely.prepare(u)
    return u


def osm_structures():
    """OSM water towers, tanks, silos, chimneys, towers, masts, bridges and piers that are not tagged as buildings:
    their areas, and their points with a POINT_REACH margin (model frame)."""
    areas = osm_areas(f"""json_extract_string(t, '$.man_made') IN ({", ".join(repr(v) for v in STRUCTURES)})
        AND json_extract_string(t, '$.building') IS NULL""")
    rows = duckdb.connect().execute(f"""SELECT x, y FROM read_parquet('{RAW / "osm" / "points.parquet"}')
        WHERE json_extract_string(t, '$.man_made') IN ({", ".join(repr(v) for v in POINT_STRUCTURES)})""").fetchall()
    px, pz = project(np.array([r[0] for r in rows]), np.array([r[1] for r in rows]))
    u = shapely.union_all([areas, shapely.union_all(shapely.buffer(shapely.points(px, pz), POINT_REACH))])
    shapely.prepare(u)
    return u


def power_plants():
    """OSM power plant sites: their chimneys, boilers and conveyor galleries read as tall buildings in the raster (on
    imagery, five of the ten blobs kept in the Ennore, North Chennai, Vallur and OPG plants were conveyor galleries)."""
    return osm_areas("json_extract_string(t, '$.power') = 'plant'")


def landmark_sites():
    """Every modelled landmark's site (ring and parts, model frame); its model owns what stands there."""
    idx = json.loads((OUT / "index.json").read_text())
    polys = []
    for lm in idx["landmarks"]:
        if not lm.get("model"):
            continue
        for ring in [lm.get("ring")] + list(lm.get("parts") or []):
            if ring and len(ring) >= 6:
                polys.append(shapely.make_valid(shapely.Polygon(np.asarray(ring, float).reshape(-1, 2))))
    sites = shapely.union_all(polys)
    shapely.prepare(sites)
    return sites


def mrr_of(g):
    """Minimum rotated rectangle (shapely's rotating calipers warn on axis-aligned edges; harmless)."""
    with np.errstate(divide="ignore", invalid="ignore"):
        return shapely.minimum_rotated_rectangle(g)


def shape_measures(g):
    """Width, opening share, solidity, fill and roundness of a pixel outline."""
    mrr = mrr_of(g)
    c = np.asarray(mrr.exterior.coords)[:4] if mrr.geom_type == "Polygon" else None
    if c is None or len(c) < 4:
        return dict(area=g.area, len=0.0, wid=0.0, open=0.0, solid=0.0, fill=0.0, round=0.0)
    a, b = math.hypot(*(c[1] - c[0])), math.hypot(*(c[2] - c[1]))
    opened = g.buffer(-OPEN_R, join_style="mitre").buffer(OPEN_R, join_style="mitre")
    return dict(area=g.area, len=round(max(a, b), 1), wid=round(min(a, b), 1), open=round(opened.area / g.area, 3),
                solid=round(g.area / g.convex_hull.area, 3), fill=round(g.area / max(a * b, 1e-6), 3),
                round=round(g.area / (math.pi * shapely.minimum_bounding_radius(g) ** 2), 3))


def shape_reject(ms):
    if ms["wid"] < MIN_WIDTH:
        return "thin"
    if ms["open"] < MIN_OPEN:
        return "thin parts"
    if ms["solid"] < MIN_SOLID or ms["fill"] < MIN_FILL:
        return "ragged"
    if ms["round"] >= MAX_ROUND and ms["area"] < ROUND_AREA:
        return "round and small (tank, silo or chimney)"
    return None


def clean_outline(g):
    """A clean polygon from a 2 m pixel outline: its minimum rotated rectangle (area kept) when it nearly is
    one, else the outline simplified at about 1.75 m. Courtyards under 60 m2 are filled."""
    g = shapely.Polygon(g.exterior, [r for r in g.interiors if shapely.Polygon(r).area >= 60.0])
    mrr = mrr_of(g)
    if mrr.geom_type == "Polygon" and not g.interiors:
        iou = g.intersection(mrr).area / g.union(mrr).area
        if iou >= RECT_IOU:
            s = math.sqrt(g.area / mrr.area)
            return shapely.affinity.scale(mrr, s, s, origin=mrr.centroid), True
    simp, _ = largest(shapely.make_valid(g.simplify(SIMPLIFY, preserve_topology=True)))
    return (simp if simp is not None else g), False


def shifted_cover(blob, fps, tree):
    """The largest share of the blob that existing footprints cover when it is moved by up to SHIFT metres."""
    hits = tree.query(blob.buffer(SHIFT), predicate="intersects") if tree is not None else []
    if not len(hits):
        return 0.0
    fu = shapely.union_all(shapely.make_valid(fps[hits]))
    d = np.arange(-SHIFT, SHIFT + 0.1, 2.0)
    moved = [shapely.affinity.translate(blob, dx, dz) for dx in d for dz in d]
    return float(shapely.area(shapely.intersection(moved, fu)).max() / blob.area)


def refine(cands):
    con = duckdb.connect()
    con.execute("SET memory_limit='800MB'; SET threads=4;")
    sites = landmark_sites()
    structures = osm_structures()
    plants = power_plants()
    st = Counter()
    rows = []
    by_unit: dict[tuple, list] = {}
    for c in cands:
        by_unit.setdefault((c["tx"], c["tz"]), []).append(c)
    for (tx, tz), group in sorted(by_unit.items()):
        fps = tree = None
        for c in group:
            st["found"] += 1
            if c["cover"] >= MAX_COVER:
                st["dropped: footprints cover 30% or more"] += 1
                continue
            if not c["gr"] or c["a_rem"] < MIN_AREA:
                st["dropped: under 150 m2 once footprints are cut out"] += 1
                continue
            if c["pm"] < MIN_PRESENCE:
                st["dropped: weak presence (chimneys, pylons, conveyors, bare ground)"] += 1
                continue
            g = shapely.from_wkb(bytes.fromhex(c["gr"]))
            ms = shape_measures(g)
            why = shape_reject(ms)
            if why:
                st[f"dropped: {why}"] += 1
                continue
            if structures.contains(g.centroid):
                st["dropped: OSM maps a water tower, tank, chimney, mast, bridge or pier there"] += 1
                continue
            if plants.contains(g.centroid):
                st["dropped: inside a power plant (chimneys, boilers, conveyor galleries)"] += 1
                continue
            if c["id"] in CHECKED_OUT:
                st["dropped: checked on imagery, not a building"] += 1
                continue
            if fps is None:
                fps = footprints(con, tx * UNIT, tz * UNIT, (tx + 1) * UNIT, (tz + 1) * UNIT)
                tree = shapely.STRtree(fps) if len(fps) else None
            sc = shifted_cover(shapely.from_wkb(bytes.fromhex(c["g"])), fps, tree)
            if sc >= MAX_SHIFT_COVER:
                st["dropped: a mapped building up to 8 m away matches it (raster offset)"] += 1
                continue
            if sites.contains(g.centroid):
                st["dropped: inside a modelled landmark site"] += 1
                continue
            # a clean outline, cut clear of the existing footprints around it
            outline, rect = clean_outline(g)
            if tree is not None:
                hits = tree.query(outline, predicate="intersects")
                if len(hits):
                    cut, _ = largest(outline.difference(shapely.union_all(shapely.make_valid(fps[hits]))))
                    if cut is None or cut.area < 0.85 * outline.area:
                        # the rectangle reached into a mapped building: keep the simplified outline instead
                        simp, _ = largest(shapely.make_valid(g.simplify(SIMPLIFY, preserve_topology=True)))
                        cut, _ = largest((simp if simp is not None else g).difference(shapely.union_all(shapely.make_valid(fps[hits]))))
                        rect = False
                    outline = cut
            if outline is None or outline.area < MIN_AREA:
                st["dropped: under 150 m2 once footprints are cut out"] += 1
                continue
            outline = shapely.set_precision(outline, 0.01)
            cen = outline.centroid
            ll = shapely.transform(outline, lambda a: np.column_stack(unproject(a[:, 0], a[:, 1])))
            lon, lat = unproject(cen.x, cen.y)
            h = c["h80_rem"] if c["n_rem"] and c["n_rem"] >= 10 else c["h80"]
            rows.append((c["id"], "traced", shapely.to_wkb(ll, hex=True), float(lon), float(lat), float(h),
                         int(c["n_rem"] or c["n"]), round(outline.area, 1), round(cen.x, 2), round(cen.y, 2),
                         shapely.to_wkb(outline, hex=True), rect, c["cover"], c["hmax"], c["pm"], ms["wid"], ms["open"],
                         ms["solid"], ms["fill"], c["tx"], c["tz"], round(sc, 3)))
    # the windows never overlap, but check: two outlines over each other would be one building found twice
    if rows:
        gs = shapely.from_wkb([bytes.fromhex(r[10]) for r in rows])
        pairs = shapely.STRtree(gs).query(gs, predicate="intersects")
        dup = set()
        for a, b in zip(*pairs):
            if a < b and gs[a].intersection(gs[b]).area > 0.2 * min(gs[a].area, gs[b].area):
                dup.add(a if gs[a].area < gs[b].area else b)
        if dup:
            st["dropped: found twice"] += len(dup)
            rows = [r for k, r in enumerate(rows) if k not in dup]
    st["kept"] = len(rows)
    return rows, st


COLUMNS = ("id VARCHAR, src VARCHAR, g VARCHAR, cx DOUBLE, cy DOUBLE, h DOUBLE, n INTEGER, area DOUBLE, x DOUBLE, z DOUBLE, "
           "gm VARCHAR, rect BOOLEAN, cover DOUBLE, hmax DOUBLE, pm DOUBLE, wid DOUBLE, open DOUBLE, solid DOUBLE, fill DOUBLE, "
           "tx INTEGER, tz INTEGER, shift DOUBLE")


def write(rows):
    con = duckdb.connect()
    con.execute(f"CREATE TABLE t ({COLUMNS})")
    if rows:
        con.executemany(f"INSERT INTO t VALUES ({', '.join('?' * len(rows[0]))})", rows)
    tmp = DST.with_name(DST.name + ".tmp")
    con.execute(f"COPY (SELECT * FROM t ORDER BY cy) TO '{tmp}' (FORMAT PARQUET, COMPRESSION ZSTD)")
    tmp.replace(DST)


def read_candidates():
    with gzip.open(CAND, "rt", encoding="utf-8") as fh:
        return [json.loads(line) for line in fh if line.strip()]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--refilter", action="store_true", help="only filter the cached candidates again")
    ap.add_argument("--units", default="", help="semicolon-separated tx,tz 4 km units (default: all over the land)")
    ap.add_argument("--dry", action="store_true", help="stream the given units and print, writing nothing")
    a = ap.parse_args()
    only = [tuple(int(v) for v in u.split(",")) for u in a.units.split(";") if u.strip()]
    t0 = time.time()
    if a.dry:
        cands, tot = stream(only or units_over(region()), dry=True)
        rows, st = refine(cands)
        log(f"scan (dry): {dict(tot)}; {dict(st)}")
        for r in sorted(rows, key=lambda r: -r[5])[:40]:
            print(r[0], f"h {r[5]:.1f} area {r[7]:.0f} rect {r[11]} cover {r[12]} x {r[8]:.0f} z {r[9]:.0f} wid {r[15]} open {r[16]} solid {r[17]} fill {r[18]}")
        return
    if not a.refilter:
        stream(only or units_over(region()))
    cands = read_candidates()
    rows, st = refine(cands)
    write(rows)
    log(f"scan: {len(cands)} candidates -> {len(rows)} traced buildings -> {DST.relative_to(RAW.parent)} "
        f"({time.time() - t0:.0f}s): {dict(st)}")
    (RAW / "2p5d" / "missing_stats.json").write_text(json.dumps(dict(st), indent=2))


if __name__ == "__main__":
    main()
