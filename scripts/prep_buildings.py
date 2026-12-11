"""One table with everything the tiles need per building: class, height and its source, shape.

    .venv/bin/python scripts/prep_buildings.py

Inputs raw/buildings.parquet (merge_buildings.py) and raw/heights_2p5d.parquet (heights_2p5d.py),
plus raw/prep/traced_buildings.parquet (scan_missing.py) when present: big buildings that no dataset
maps, outlined from the Google 2.5D height raster. They come in with footprint source "traced" and
the raster's height (80th percentile of their pixels).
Heights follow Marina, Live's rules, in this order: OSM height tag, OSM building:levels x 3.1 m,
Google Open Buildings 2.5D (at least 3 pixels of 2 m and 2 m tall), otherwise an estimate: the
median of measured buildings within 70 m, capped by class and footprint size. The source of
every height is kept, so the Sources view can colour it.

Output raw/prep/buildings.parquet sorted by z: id, fs (footprint source), cls, hs (height
source), h, minh, x, z (local metres), area, the minimum rotated rectangle (len, wid, ang) and
the local-metre footprint as WKB.
"""
from __future__ import annotations

import gzip
import json
import math
import time

import duckdb
import numpy as np
import shapely
from shapely.strtree import STRtree

from common import RAW, log, project
from geo import parse_float
from lib_buildings import (_DEFAULT_H, _MAX_EST_H, CLS, FS_GOOGLE, FS_MICROSOFT, FS_OSM, FS_OTHER, FS_TRACED, HS_ESTIMATE,
                           HS_GOOGLE, HS_OSM_HEIGHT, HS_OSM_LEVELS, LEVEL_H, classify, stable_hash)

BAND = 0.04  # degrees of latitude per pass
MARGIN = 0.001  # neighbours this far beyond the band help estimate heights
OUT = RAW / "prep"
FS = {"osm": FS_OSM, "google": FS_GOOGLE, "microsoft": FS_MICROSOFT, "other": FS_OTHER, "traced": FS_TRACED}
CLS_NAME = {v: k for k, v in CLS.items()}


# id -> roof height in metres, from published figures (see the comment where it is applied)
HEIGHT_FIX = {
    "w1544080798": 102.0,  # Brigade Residences at WTC, tower 1: ground + 26 floors, completed 2024-25
    "w1544080799": 102.0,  # Brigade Residences at WTC, tower 2
}


ELEV_TREE = None


def main():
    t0 = time.time()
    bpq, hpq, tpq = RAW / "buildings.parquet", RAW / "heights_2p5d.parquet", OUT / "traced_buildings.parquet"
    if not hpq.exists():
        raise SystemExit("raw/heights_2p5d.parquet missing: run scripts/heights_2p5d.py")
    con = duckdb.connect()
    con.execute("SET memory_limit='1200MB'; SET threads=4;")
    global ELEV_TREE
    ELEV_TREE = None
    ne = RAW.parent / "prep" / "network_edges.ndjson.gz" if False else (OUT / "network_edges.ndjson.gz")
    if ne.exists():
        lines = []
        with gzip.open(ne, "rt") as fh:
            for ln in fh:
                e = json.loads(ln)
                if e["net"] in ("metro", "rail") and max(e["off"]) > 3 and len(e["x"]) > 1:
                    lines.append(shapely.LineString(np.column_stack([e["x"], e["z"]])))
        if lines:
            ELEV_TREE = STRtree([g.buffer(2.5) for g in lines])
            log(f"buildings: {len(lines)} elevated track pieces guard against roofs over the viaduct")
    # the 2.5D source tiles overlap, so some buildings were measured twice: keep the reading with more pixels
    lat0, lat1 = con.execute(f"SELECT min(cy), max(cy) FROM read_parquet('{bpq}')").fetchone()
    part = OUT / "buildings.ndjson.gz"
    out = gzip.open(part, "wt", encoding="utf-8", compresslevel=3)
    stats = {"osm_height": 0, "osm_levels": 0, "google": 0, "estimated": 0, "estimated_default": 0}
    n_all = n_traced = 0
    for lat in np.arange(lat0, lat1 + BAND, BAND):
        # the traced buildings carry their own lon/lat outline, height (h) and pixel count (n)
        traced = (f"""
            UNION ALL SELECT id, 'traced', NULL, g, cy, h, n FROM read_parquet('{tpq}')
            WHERE cy >= {lat - MARGIN} AND cy < {lat + BAND + MARGIN}""" if tpq.exists() else "")
        rows = con.execute(f"""SELECT b.id, b.src, b.t, b.g, b.cy, h.h, h.n FROM read_parquet('{bpq}') b
            LEFT JOIN (SELECT id, arg_max(h, n) AS h, max(n) AS n FROM read_parquet('{hpq}') GROUP BY id) h USING (id)
            WHERE b.cy >= {lat - MARGIN} AND b.cy < {lat + BAND + MARGIN}{traced}""").fetchall()
        if not rows:
            continue
        n = len(rows)
        geoms = shapely.from_wkb([bytes.fromhex(r[3]) for r in rows])
        geoms = shapely.transform(geoms, lambda a: np.column_stack(project(a[:, 0], a[:, 1])))
        cen = shapely.centroid(geoms)
        x, z = shapely.get_x(cen), shapely.get_y(cen)
        core = np.array([lat <= r[4] < lat + BAND for r in rows])
        h = np.full(n, np.nan)
        hs = np.full(n, HS_ESTIMATE, np.uint8)
        minh = np.zeros(n)
        cls = np.zeros(n, np.uint8)
        for i, (oid, src, t, _, _, gh, gn) in enumerate(rows):
            tags = json.loads(t) if src == "osm" else None
            c = classify(tags) if tags else "generic"
            cls[i] = CLS[c]
            if tags:
                h_tag = parse_float(tags.get("height"))
                lv = parse_float(tags.get("building:levels"))
                roof_lv = parse_float(tags.get("roof:levels"), 0.0) or 0.0
                if h_tag and 2.0 <= h_tag <= 250:
                    h[i], hs[i] = h_tag, HS_OSM_HEIGHT
                elif lv and 1 <= lv <= 60:
                    h[i], hs[i] = (lv + 0.5 * roof_lv) * LEVEL_H + 0.6, HS_OSM_LEVELS
                mh = parse_float(tags.get("min_height"))
                if mh and mh > 0:
                    minh[i] = mh
            if src == "traced":  # outlined from the 2.5D raster, so its height is that raster's too
                h[i], hs[i] = gh, HS_GOOGLE
            elif np.isnan(h[i]) and gn is not None and gn >= 3 and gh is not None and gh >= 2.0:
                h[i], hs[i] = gh, HS_GOOGLE
            # mapped floor counts are often stale or undercounted (malls, towers): when Google's well-sampled
            # 2.5D measurement is clearly taller, it wins. When Google is shorter the building may have risen
            # since 2023, so the mapped levels stay.
            elif hs[i] == HS_OSM_LEVELS and gn is not None and gn >= 30 and gh is not None and gh > h[i] * 1.3:
                h[i], hs[i] = gh, HS_GOOGLE
                stats["levels_overruled"] = stats.get("levels_overruled", 0) + 1
        # published heights for buildings finished after Google's 2023 survey (it measured them
        # under construction); each is checked against the developer's floor count
        for i, (oid, *_r) in enumerate(rows):
            if oid in HEIGHT_FIX:
                h[i], hs[i] = HEIGHT_FIX[oid], HS_OSM_HEIGHT
                stats["published_fix"] = stats.get("published_fix", 0) + 1
        # estimates from measured neighbours within 70 m
        known = np.flatnonzero(~np.isnan(h))
        unknown = np.flatnonzero(np.isnan(h) & core)
        est = np.full(len(unknown), np.nan)
        if len(known) and len(unknown):
            tree = STRtree(shapely.points(x[known], z[known]))
            pairs = tree.query(shapely.points(x[unknown], z[unknown]), predicate="dwithin", distance=70.0)
            if pairs.shape[1]:
                order = np.lexsort((h[known][pairs[1]], pairs[0]))
                qi, kh = pairs[0][order], h[known][pairs[1]][order]
                starts = np.flatnonzero(np.r_[True, qi[1:] != qi[:-1]])
                counts = np.diff(np.r_[starts, len(qi)])
                med = np.array([kh[s + (c - 1) // 2] if c % 2 else (kh[s + c // 2 - 1] + kh[s + c // 2]) / 2
                                for s, c in zip(starts, counts)])
                ok = counts >= 3
                est[qi[starts[ok]]] = med[ok]
        area = shapely.area(geoms)
        for j, i in enumerate(unknown):
            c = CLS_NAME[int(cls[i])]
            e = est[j]
            if np.isnan(e):
                e = _DEFAULT_H[c]
                stats["estimated_default"] += 1
            if area[i] < 25:
                e = min(e, 4.2)
            elif area[i] < 60:
                e = min(e, 7.5)
            e = min(e, _MAX_EST_H.get(c, 30.0))
            jitter = 0.9 + 0.2 * ((stable_hash(rows[i][0]) % 1000) / 1000)
            h[i] = max(3.0, e * jitter)
        roof = (cls == CLS["roof"]) & (minh == 0)
        minh[roof] = np.maximum(0.0, h[roof] - 0.5)
        minh = np.where(minh < h, minh, 0.0)
        mrr = shapely.minimum_rotated_rectangle(geoms)
        sel = np.flatnonzero(core)
        # a building that covers an elevated Metro or MRTS track (a station drawn as one flat-roofed box) would hide the
        # viaduct and every train stopped at it: leave those footprints out
        if ELEV_TREE is not None:
            hit = set(ELEV_TREE.query(geoms, predicate="intersects")[0].tolist())
            keep = [i for i in sel if not (i in hit and rows[i][1] != "traced")]
            stats["over_viaduct_dropped"] = stats.get("over_viaduct_dropped", 0) + (len(sel) - len(keep))
            sel = np.array(keep, dtype=int)
        for i in sel:
            r = rows[i]
            c4 = np.asarray(mrr[i].exterior.coords)[:4] if mrr[i].geom_type == "Polygon" else None
            if c4 is not None and len(c4) == 4:
                e1, e2 = c4[1] - c4[0], c4[2] - c4[1]
                l1, l2 = math.hypot(*e1), math.hypot(*e2)
                e = e1 if l1 >= l2 else e2
                ln, wd, ang = max(l1, l2), min(l1, l2), math.atan2(e[1], e[0])
            else:
                ln = wd = math.sqrt(max(area[i], 1.0))
                ang = 0.0
            out.write(json.dumps({"id": r[0], "fs": FS[r[1]], "cls": int(cls[i]), "hs": int(hs[i]), "h": round(float(h[i]), 2),
                                  "minh": round(float(minh[i]), 2), "x": round(float(x[i]), 2), "z": round(float(z[i]), 2),
                                  "area": round(float(area[i]), 1), "len": round(ln, 2), "wid": round(wd, 2), "ang": round(ang, 4),
                                  "seed": stable_hash(r[0]) % 256, "g": shapely.to_wkb(geoms[i], hex=True)}) + "\n")
            k = int(hs[i])
            stats[{HS_OSM_HEIGHT: "osm_height", HS_OSM_LEVELS: "osm_levels", HS_GOOGLE: "google", HS_ESTIMATE: "estimated"}[k]] += 1
            n_traced += r[1] == "traced"
        n_all += len(sel)
        log(f"buildings: band {lat:.3f}: {len(sel)} ({n_all} total) {stats} ({time.time() - t0:.0f}s)")
    out.close()
    if tpq.exists():
        want = con.execute(f"SELECT count(*) FROM read_parquet('{tpq}')").fetchone()[0]
        if want != n_traced:
            raise SystemExit(f"buildings: {n_traced} of {want} traced buildings written; some fell outside the latitude bands")
    con.execute(f"""COPY (SELECT * FROM read_json('{part}', format='newline_delimited',
        columns={{id: 'VARCHAR', fs: 'UTINYINT', cls: 'UTINYINT', hs: 'UTINYINT', h: 'FLOAT', minh: 'FLOAT', x: 'DOUBLE', z: 'DOUBLE',
                  area: 'FLOAT', len: 'FLOAT', wid: 'FLOAT', ang: 'FLOAT', seed: 'UTINYINT', g: 'VARCHAR'}})
        ORDER BY z) TO '{OUT / "buildings.parquet"}' (FORMAT PARQUET, COMPRESSION ZSTD, ROW_GROUP_SIZE 20000)""")
    # (the traced count stays out of buildings.stats.json: the page sums every number in it as the height total)
    (OUT / "buildings.stats.json").write_text(json.dumps(stats, indent=2))
    log(f"buildings: {n_all} ({n_traced} traced) -> raw/prep/buildings.parquet in {time.time() - t0:.0f}s: {stats}")


if __name__ == "__main__":
    main()
