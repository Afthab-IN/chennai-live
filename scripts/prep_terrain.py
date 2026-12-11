"""Terrain for the whole model on the 25 m grid: smoothed plains, real hills, flat lakes, a beach slope.

    .venv/bin/python scripts/prep_terrain.py

Input raw/terrain/grid25.npz (SRTM via Terrarium tiles), raw/prep/land.wkb and sea.wkb, OSM water
areas. SRTM is a surface model, so over the city it carries the bumps of buildings and trees.
Where the ground is flat (under about 15 m of relief within 225 m) it is smoothed over about
200 m; on hills it is only lightly smoothed, so Vedagiri, Pallavaram and Vandalur keep their
shape. Lakes and reservoirs over 2 ha are flattened to one water level, and the last 650 m
before the sea slope down to the waterline as in Marina, Live.

Output raw/prep/terrain.npy (float32 metres, rows along +z) and raw/prep/terrain.json.
Needs raw/prep/buildings.parquet (run prep_buildings.py first): building humps are taken out of SRTM.
"""
from __future__ import annotations

import json
import time

import duckdb
import numpy as np
import shapely
from rasterio.features import rasterize
from rasterio.transform import Affine
from shapely.strtree import STRtree

from common import RAW, log, project

OUT = RAW / "prep"


def box_blur(a: np.ndarray, r: int, axis: int) -> np.ndarray:
    """Mean over 2r+1 cells along one axis (edges padded with the edge value)."""
    pad = [(0, 0), (0, 0)]
    pad[axis] = (r + 1, r)
    p = np.pad(a, pad, mode="edge")
    c = np.cumsum(p, axis=axis, dtype=np.float64)
    hi = np.take(c, np.arange(2 * r + 1, c.shape[axis]), axis=axis)
    lo = np.take(c, np.arange(0, c.shape[axis] - 2 * r - 1), axis=axis)
    return ((hi - lo) / (2 * r + 1)).astype(np.float32)


def blur(a: np.ndarray, sigma_cells: float) -> np.ndarray:
    """Three box passes per axis approximate a Gaussian of the given sigma."""
    r = max(1, int(round((np.sqrt(4 * sigma_cells ** 2 + 1) - 1) / 2)))
    for axis in (0, 1):
        for _ in range(3):
            a = box_blur(a, r, axis)
    return a


def masked_blur(v: np.ndarray, w: np.ndarray, sigma: float) -> np.ndarray:
    num = blur(v * w, sigma)
    den = blur(w, sigma)
    return np.where(den > 1e-3, num / np.maximum(den, 1e-3), v)


def window_extreme(a: np.ndarray, r: int, fn) -> np.ndarray:
    out = a.copy()
    for axis in (0, 1):
        src = out.copy()
        for k in range(1, r + 1):
            fwd = np.roll(src, k, axis=axis)
            bwd = np.roll(src, -k, axis=axis)
            out = fn(out, fn(fwd, bwd))
    return out


def main():
    t0 = time.time()
    d = np.load(RAW / "terrain" / "grid25.npz")
    elev = d["elev"].astype(np.float32)
    x0, z0, step = float(d["x0"]), float(d["z0"]), float(d["step"])
    rows, cols = elev.shape
    tr = Affine(step, 0, x0 - step / 2, 0, step, z0 - step / 2)
    land = shapely.from_wkb((OUT / "land.wkb").read_bytes())
    sea = shapely.from_wkb((OUT / "sea.wkb").read_bytes())
    on_land = rasterize([land], out_shape=(rows, cols), transform=tr, fill=0, dtype="uint8").astype(bool)
    on_sea = rasterize([sea], out_shape=(rows, cols), transform=tr, fill=0, dtype="uint8").astype(bool)
    log(f"terrain: grid {cols}x{rows} at {step:.0f} m, {on_land.sum() * step * step / 1e6:.0f} km2 land, "
        f"{on_sea.sum() * step * step / 1e6:.0f} km2 sea strip")

    # SRTM measured roofs as well as ground: big buildings (TIDEL Park, the OMR towers) left humps
    # of up to 20 m. Under every building over 8 m tall the cells are refilled from the ground around
    # it (normalized convolution, widening until filled), and only ever lowered, never raised.
    con0 = duckdb.connect()
    bl = con0.execute(f"""SELECT g FROM read_parquet('{OUT / "buildings.parquet"}') WHERE h >= 8 AND area >= 250""").fetchall()
    if bl:
        polys = [shapely.from_wkb(bytes.fromhex(r[0])).buffer(12.0) for r in bl]
        bmask = rasterize(polys, out_shape=(rows, cols), transform=tr, fill=0, dtype="uint8", all_touched=False).astype(bool) & on_land
        keep = on_land & ~bmask
        ground = np.full(elev.shape, np.nan, np.float32)
        todo = bmask.copy()
        for sig in (2.0, 4.0, 8.0, 16.0, 32.0):
            num = blur(np.where(keep, elev, 0.0).astype(np.float32), sig)
            den = blur(keep.astype(np.float32), sig)
            ok = todo & (den > 0.15)
            ground[ok] = num[ok] / den[ok]
            todo &= ~ok
            if not todo.any():
                break
        fix = bmask & ~np.isnan(ground) & (ground < elev)
        drop = np.where(fix, elev - ground, 0.0)
        elev = np.where(fix, ground, elev).astype(np.float32)
        log(f"terrain: building humps removed under {len(bl):,} buildings: {fix.sum():,} cells lowered, "
            f"mean {drop[fix].mean() if fix.any() else 0:.1f} m, max {drop.max():.1f} m ({time.time() - t0:.0f}s)")

    # smoothing that keeps hills: light blur everywhere, heavy blur where the ground is flat
    w = on_land.astype(np.float32)
    v = np.where(on_land, np.maximum(elev, 0.3), 0.0).astype(np.float32)
    light = masked_blur(v, w, 1.5)
    heavy = masked_blur(v, w, 8.0)
    relief = window_extreme(light, 4, np.maximum) - window_extreme(light, 4, np.minimum)
    k = np.clip((relief - 8.0) / 17.0, 0, 1)
    k = k * k * (3 - 2 * k)
    k = blur(k, 2.0)
    # small temple hills (10 to 60 m of rock in flat country) fall under the relief threshold and were smoothed flat:
    # keep the raw hill detail inside these circles (lon, lat, radius m), edges eased by a blur
    xx_, zz_ = np.meshgrid(x0 + np.arange(cols) * step, z0 + np.arange(rows) * step)
    pin = np.zeros(elev.shape, np.float32)
    for lon_, lat_, rad_ in ((80.0929, 12.9852, 260.0), (80.1145, 12.9636, 420.0)):
        cx_, cz_ = project(lon_, lat_)
        pin = np.maximum(pin, ((xx_ - cx_) ** 2 + (zz_ - cz_) ** 2 <= rad_ ** 2).astype(np.float32))
    k = np.maximum(k, blur(pin, 2.0))
    # any other small hill the heavy blur would shave by more than 12 m (rocks, quarries, isolated hills under the 8 to 25 m
    # relief ramp) keeps its detail too; building humps were already removed above, so this is real ground
    lost = ((light - heavy) > 12.0) & on_land
    k = np.maximum(k, blur(lost.astype(np.float32), 2.0))
    log(f"terrain: {int(lost.sum()):,} cells keep detail because the heavy blur would shave over 12 m")
    h = heavy * (1 - k) + light * k
    log(f"terrain: smoothed; {np.mean(k[on_land] > 0.5) * 100:.1f}% of land kept as hill detail ({time.time() - t0:.0f}s)")

    # lakes and reservoirs over 2 ha: one level each, a little below the lowest rim
    con = duckdb.connect()
    rows_w = con.execute(f"""SELECT id, t, g FROM read_parquet('{RAW / "osm" / "areas.parquet"}')
        WHERE json_extract_string(t, '$.natural') = 'water' OR json_extract_string(t, '$.landuse') IN ('reservoir', 'basin')""").fetchall()
    lakes = []
    for oid, t, g in rows_w:
        tags = json.loads(t)
        if tags.get("water") in ("river", "canal", "stream", "drain", "ditch", "wastewater") or tags.get("tunnel"):
            continue
        geom = shapely.from_wkb(bytes.fromhex(g))
        geom = shapely.transform(geom, lambda a: np.column_stack(project(a[:, 0], a[:, 1])))
        if not geom.is_valid:
            geom = shapely.make_valid(geom)
        if geom.area >= 20000 and geom.intersects(land):
            lakes.append(geom)
    lab = rasterize(((g, i + 1) for i, g in enumerate(lakes)), out_shape=(rows, cols), transform=tr, fill=0, dtype="int32")
    flat = 0
    if lakes:
        L = lab.ravel()
        sel = np.flatnonzero(L)
        order = np.argsort(L[sel], kind="stable")
        ids, starts = np.unique(L[sel][order], return_index=True)
        hv = h.ravel()
        for lake_id, chunk in zip(ids, np.split(sel[order], starts[1:])):
            level = float(np.percentile(hv[chunk], 15)) - 0.3
            hv[chunk] = np.minimum(hv[chunk], level)
            flat += 1
        h = hv.reshape(h.shape)
    log(f"terrain: {flat} lakes and reservoirs flattened ({time.time() - t0:.0f}s)")

    # rivers under bridges: SRTM measured the deck, so a river reads as a ridge at every bridge (the Adyar at the
    # airport's runway bridge stood at runway level). Under each water bridge, and under the runway and taxiway bridges,
    # the ground drops to the river's own level, taken from the lowest ground in a ring 20 to 120 m round the crossing.
    import gzip
    decks_p = OUT / "network_decks.json.gz"
    crossings = []
    if decks_p.exists():
        for e in json.loads(gzip.open(decks_p, "rt").read())["edges"]:
            if e["k"] in (2, 4) and not e["c"]:
                crossings.append((e["x"], e["z"], e["w"] / 2 + 6.0))
    for wid, hw_ in (("w1064827589", 60.0), ("w535357162", 30.0)):   # the runway and taxiway bridges over the Adyar
        r_ = con.execute(f"SELECT g FROM read_parquet('{RAW / 'osm' / 'lines.parquet'}') WHERE id = '{wid}'").fetchone()
        if r_:
            c_ = np.asarray(shapely.from_wkb(bytes.fromhex(r_[0])).coords)
            xx, zz = project(c_[:, 0], c_[:, 1])
            crossings.append((list(map(float, xx)), list(map(float, zz)), hw_))
    carved = lowered = 0
    for xs_, zs_, hw_ in crossings:
        line = shapely.LineString(np.column_stack([xs_, zs_]))
        if line.length < 8:
            continue
        zone = line.buffer(hw_ + 130.0)
        bx0, bz0, bx1, bz1 = zone.bounds
        i0, i1 = max(0, int((bx0 - x0) / step) - 1), min(cols, int((bx1 - x0) / step) + 2)
        j0, j1 = max(0, int((bz0 - z0) / step) - 1), min(rows, int((bz1 - z0) / step) + 2)
        if i1 <= i0 or j1 <= j0:
            continue
        sub_tr = Affine(step, 0, x0 + i0 * step - step / 2, 0, step, z0 + j0 * step - step / 2)
        shape = (j1 - j0, i1 - i0)
        corridor = rasterize([line.buffer(hw_)], out_shape=shape, transform=sub_tr, fill=0, dtype="uint8").astype(bool)
        ring = rasterize([line.buffer(hw_ + 120.0).difference(line.buffer(hw_ + 20.0))], out_shape=shape, transform=sub_tr, fill=0, dtype="uint8").astype(bool)
        win = h[j0:j1, i0:i1]
        okc = corridor & on_land[j0:j1, i0:i1]
        okr = ring & on_land[j0:j1, i0:i1]
        if not okc.any() or okr.sum() < 4:
            continue
        level = float(np.percentile(win[okr], 8))
        cut = okc & (win > level + 0.4)
        if cut.any():
            win[cut] = level + 0.2
            lowered += int(cut.sum())
            carved += 1
    # the Adyar at the airport is a wide river (about 200 m across the runway bridge) running in a cutting; SRTM has it at
    # runway level (about 8 m). Lower the whole river polygon for 300 m round the runway and taxiway bridges to its real
    # level (about 2 m above the sea), with banks eased by a light blur.
    ad_lines = []
    for wid in ("w1064827589", "w535357162"):
        r_ = con.execute(f"SELECT g FROM read_parquet('{RAW / 'osm' / 'lines.parquet'}') WHERE id = '{wid}'").fetchone()
        if r_:
            c_ = np.asarray(shapely.from_wkb(bytes.fromhex(r_[0])).coords)
            xx, zz = project(c_[:, 0], c_[:, 1])
            ad_lines.append(shapely.LineString(np.column_stack([xx, zz])))
    if ad_lines:
        zone = shapely.unary_union(ad_lines).buffer(320)
        rivers = []
        for oid, t_, g_ in con.execute(f"""SELECT id, t, g FROM read_parquet('{RAW / "osm" / "areas.parquet"}')
            WHERE json_extract_string(t, '$.waterway') = 'riverbank' OR json_extract_string(t, '$.water') = 'river'""").fetchall():
            gg = shapely.transform(shapely.from_wkb(bytes.fromhex(g_)), lambda a_: np.column_stack(project(a_[:, 0], a_[:, 1])))
            if not gg.is_valid:
                gg = shapely.make_valid(gg)
            if gg.intersects(zone):
                rivers.append(gg.intersection(zone))
        if rivers:
            ru = shapely.unary_union(rivers)
            bx0, bz0, bx1, bz1 = ru.buffer(60).bounds
            i0, i1 = max(0, int((bx0 - x0) / step) - 1), min(cols, int((bx1 - x0) / step) + 2)
            j0, j1 = max(0, int((bz0 - z0) / step) - 1), min(rows, int((bz1 - z0) / step) + 2)
            sub_tr = Affine(step, 0, x0 + i0 * step - step / 2, 0, step, z0 + j0 * step - step / 2)
            shape = (j1 - j0, i1 - i0)
            inside = rasterize([ru], out_shape=shape, transform=sub_tr, fill=0, dtype="uint8").astype(bool)
            banks = rasterize([ru.buffer(110)], out_shape=shape, transform=sub_tr, fill=0, dtype="uint8").astype(bool) & ~inside
            win = h[j0:j1, i0:i1]
            before = float(win[inside].mean()) if inside.any() else 0.0
            win[inside] = np.minimum(win[inside], 2.0)
            soft = blur(win.astype(np.float32), 4.0)
            win[banks] = np.minimum(win[banks], soft[banks])
            log(f"terrain: the Adyar at the airport lowered from {before:.1f} m to 2.0 m ({inside.sum():,} cells, {banks.sum():,} bank cells)")
    log(f"terrain: rivers lowered under {carved} of {len(crossings)} bridges, {lowered:,} cells ({time.time() - t0:.0f}s)")

    # distance to the coastline for the grid points near it: beach slope on land, seabed at sea
    coast_rows = con.execute(f"""SELECT g FROM read_parquet('{RAW / "osm" / "lines.parquet"}')
                                 WHERE json_extract_string(t, '$.natural') = 'coastline'""").fetchall()
    segs = []
    for (g,) in coast_rows:
        c = np.asarray(shapely.from_wkb(bytes.fromhex(g)).coords)
        x, z = project(c[:, 0], c[:, 1])
        xz = np.column_stack([x, z])
        segs.extend(shapely.LineString(s) for s in zip(xz[:-1], xz[1:]))
    tree = STRtree(segs)
    coast_zone = shapely.unary_union([s for s in segs]).buffer(700)
    near = rasterize([coast_zone], out_shape=(rows, cols), transform=tr, fill=0, dtype="uint8").astype(bool) & (on_land | on_sea)
    rr, cc = np.nonzero(near)
    pts = shapely.points(x0 + cc * step, z0 + rr * step)
    _, dist = tree.query_nearest(pts, return_distance=True, all_matches=False)
    dist = np.asarray(dist, np.float32)
    inland = on_land[rr, cc]
    hv = h[rr, cc]
    beach = 0.3 + dist * 0.012
    hv = np.where(inland, np.minimum(hv, beach), -1.5 - dist * 0.01)
    h[rr, cc] = hv
    # the rest of the sea strip: a gently sloping seabed
    far_sea = on_sea & ~near
    h[far_sea] = -8.5
    outside = ~(on_land | on_sea)
    h[outside] = 0.0
    h[on_land] = np.maximum(h[on_land], 0.3)
    np.save(OUT / "terrain.npy", h.astype(np.float32))
    land_h = h[on_land]
    meta = dict(x0=x0, z0=z0, step=step, cols=cols, rows=rows, land_min=float(land_h.min()), land_max=float(land_h.max()),
                land_median=float(np.median(land_h)), lakes=flat)
    (OUT / "terrain.json").write_text(json.dumps(meta, indent=2))
    log(f"terrain: land {meta['land_min']:.1f} to {meta['land_max']:.0f} m, median {meta['land_median']:.1f} m "
        f"-> {OUT / 'terrain.npy'} ({time.time() - t0:.0f}s)")


if __name__ == "__main__":
    main()
