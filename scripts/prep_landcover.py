"""ESA WorldCover 2021 land cover for the ground OpenStreetMap leaves unmapped, labelled as estimated.

    .venv/bin/python scripts/prep_landcover.py                        # every 4 km unit (resumes), then the far products
    .venv/bin/python scripts/prep_landcover.py --units=-3,9 --units=1,-10  # only these units (their 1 km polygons)
    .venv/bin/python scripts/prep_landcover.py --far                  # only the 16 and 64 km products and stats.json

Source: ESA WorldCover 10 m 2021 v200, tile N12E078 (lat 12 to 15, lon 78 to 81, the whole CMA), a cloud-optimised
GeoTIFF on the public esa-worldcover bucket (CC BY 4.0). It is range-read over HTTP one 4 km unit at a time with a
200 m margin, so the file is never downloaded whole.

Per unit, the classes are resampled (nearest) onto a 10 m grid in the model frame (UTM 44N, x east and z south of
421000 E, 1446000 N). Patches under 400 m2 are merged into their largest neighbour (a sieve, so no holes open), and
each 1 km tile is polygonised and simplified as one coverage: shared edges stay shared, so no slivers open between
classes, and tile edges stay exact, so neighbouring tiles meet. Built-up (50) is left out. Water (80) that OSM leaves
unmapped draws as wet ground, since the terrain is not flattened for unmapped water.

The 16 and 64 km tiles get generalised products: the 10 m grids are reduced to the most common class per 80 m and
200 m cell, sieved, then polygonised and simplified per tile the same way. Far cover is draped on the terrain, so its
GPU cost follows the area it covers far more than its polygon count (measured 17 Nov: halving the 16 km polygons saved
only 6%); these sizes keep the files and the browser's triangulation light.

Outputs in raw/prep/landcover/ (read by tiles_l0.landcover_areas):
  grid/<tx>_<tz>.npz   the unit's 10 m class grid (WorldCover codes) and its class areas inside the CMA
  l0/<tx>_<tz>.npz     polygons per 1 km tile of the unit: cls (WorldCover code), tile (tx, tz), off and wkb
  l2/<tx>_<tz>.npz     16 km tiles
  l3/<tx>_<tz>.npz     64 km tiles
  stats.json           area of each class inside the CMA, polygon counts, settings and source
"""
from __future__ import annotations

import argparse
import json
import math
import os
import time
from datetime import date

import numpy as np
import shapely

from common import RAW, USER_AGENT, log, unproject, write_json

URL = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N12E078_Map.tif"
CREDIT = "ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium"

os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
os.environ.setdefault("CPL_VSIL_CURL_ALLOWED_EXTENSIONS", ".tif")
os.environ.setdefault("GDAL_HTTP_MULTIRANGE", "YES")
os.environ.setdefault("GDAL_HTTP_MERGE_CONSECUTIVE_RANGES", "YES")
os.environ.setdefault("GDAL_HTTP_USERAGENT", USER_AGENT)
os.environ.setdefault("GDAL_HTTP_MAX_RETRY", "5")
os.environ.setdefault("GDAL_HTTP_RETRY_DELAY", "3")
os.environ.setdefault("GDAL_CACHEMAX", "128")  # MB of decoded 1024 px blocks: a few block rows, as units go row by row

import rasterio  # noqa: E402
from rasterio.errors import RasterioError  # noqa: E402
from rasterio.features import shapes, sieve  # noqa: E402
from rasterio.transform import Affine  # noqa: E402
from rasterio.windows import Window  # noqa: E402

OUT = RAW / "prep" / "landcover"
UNIT = 4000.0  # metres, one level 1 tile with its sixteen 1 km tiles
TILE = 1000.0
RES = 10.0
MARGIN = 200.0  # read around each unit, so the sieve sees whole patches at its edges
SIEVE_CELLS = 4  # 4 cells of 10 m: patches under 400 m2 join their neighbour
TOL = 10.0  # coverage simplification tolerance (metres)
# WorldCover classes that are drawn (their cover class names are in tiles_l0.WORLDCOVER)
KEEP = {10: "tree cover", 20: "shrubland", 30: "grassland", 40: "cropland", 60: "bare or sparse vegetation",
        80: "permanent water (drawn as wet ground)", 90: "herbaceous wetland", 95: "mangroves"}
NAMES = {**KEEP, 50: "built-up", 70: "snow and ice", 80: "permanent water", 100: "moss and lichen"}
# most common class per far cell; a tie goes to the earlier code here
TIE_ORDER = (10, 95, 90, 40, 20, 30, 60, 50, 80, 70, 100)
# far products: level -> cell (m), sieve (cells), simplify tolerance (m), tile size (m)
FAR = {2: (80.0, 6, 100.0, 16000.0), 3: (200.0, 2, 150.0, 64000.0)}


def coverage(arr: np.ndarray, x0: float, z0: float, res: float, tol: float) -> list[tuple[int, shapely.Polygon]]:
    """A class grid (rows along +z) as polygons simplified as one coverage: [(WorldCover code, polygon)] for KEEP."""
    tr = Affine(res, 0, x0, 0, res, z0)
    pairs = [(int(v), shapely.geometry.shape(g)) for g, v in shapes(arr, mask=arr > 0, connectivity=4, transform=tr)]
    if not pairs:
        return []
    geoms = np.array([g for _, g in pairs], dtype=object)
    # the polygons from rasterio skip a vertex where a neighbour's corner meets a straight edge; the coverage
    # simplifier needs every shared vertex in both polygons, so edges are split at each cell corner first
    geoms = shapely.set_precision(shapely.segmentize(geoms, res), 0.001)
    geoms = shapely.coverage_simplify(geoms, tol, simplify_boundary=False)
    out = []
    for (code, _), g in zip(pairs, geoms):
        if code not in KEEP or g is None or g.is_empty:
            continue
        if not g.is_valid:
            g = shapely.make_valid(g)
        for p in getattr(g, "geoms", [g]):
            if p.geom_type == "Polygon" and p.area >= 1.0:
                out.append((code, p))
    return out


def save_polys(path, recs, tiles=None):
    """recs [(code, polygon)] -> npz with cls, off, wkb (and tile when given); written then renamed."""
    wkb = [shapely.to_wkb(p) for _, p in recs]
    off = np.zeros(len(wkb) + 1, np.uint32)
    off[1:] = np.cumsum([len(b) for b in wkb]) if wkb else []
    arrays = dict(cls=np.array([c for c, _ in recs], np.uint8), off=off,
                  wkb=np.frombuffer(b"".join(wkb), np.uint8) if wkb else np.zeros(0, np.uint8))
    if tiles is not None:
        arrays["tile"] = np.array(tiles, np.int16).reshape(-1, 2)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.stem + ".part.npz")
    np.savez_compressed(tmp, **arrays)
    tmp.replace(path)


def open_source():
    try:
        return rasterio.open("/vsicurl/" + URL)
    except RasterioError as e:
        raise SystemExit(f"WorldCover could not be read from {URL} ({e}). Stopped; no mirror is tried.")


def unit_grid(ds, tx: int, tz: int) -> np.ndarray:
    """The unit's classes on a 10 m grid in the model frame, MARGIN on every side (rows along +z, nearest)."""
    n = int(round((UNIT + 2 * MARGIN) / RES))
    x0, z0 = tx * UNIT - MARGIN, tz * UNIT - MARGIN
    gx, gz = np.meshgrid(x0 + RES / 2 + RES * np.arange(n), z0 + RES / 2 + RES * np.arange(n))
    lon, lat = unproject(gx, gz)
    T = ds.transform
    col = np.floor((lon - T.c) / T.a).astype(np.int64)
    row = np.floor((lat - T.f) / T.e).astype(np.int64)
    c0, r0, c1, r1 = int(col.min()), int(row.min()), int(col.max()) + 1, int(row.max()) + 1
    if c0 < 0 or r0 < 0 or c1 > ds.width or r1 > ds.height:
        raise SystemExit(f"unit {tx},{tz} reaches outside tile N12E078")
    try:
        src = ds.read(1, window=Window(c0, r0, c1 - c0, r1 - r0))
    except RasterioError as e:
        raise SystemExit(f"WorldCover read failed at {URL} ({e}). Stopped; no mirror is tried.")
    return src[row - r0, col - c0]


def unit_box(tx, tz):
    return shapely.box(tx * UNIT, tz * UNIT, (tx + 1) * UNIT, (tz + 1) * UNIT)


def units_over(land) -> list[tuple[int, int]]:
    x0, z0, x1, z1 = land.bounds
    return [(tx, tz) for tz in range(math.floor(z0 / UNIT), math.floor(z1 / UNIT) + 1)
            for tx in range(math.floor(x0 / UNIT), math.floor(x1 / UNIT) + 1) if land.intersects(unit_box(tx, tz))]


def do_unit(ds, land, tx: int, tz: int) -> dict:
    """Grid and 1 km polygons for one unit; returns counts for the log."""
    grid = unit_grid(ds, tx, tz)
    m = int(MARGIN / RES)
    core = np.ascontiguousarray(grid[m:-m, m:-m])
    # class areas inside the CMA, counted at the cell centres
    if land.contains(unit_box(tx, tz)):
        inside = core
    else:
        c = tx * UNIT + RES / 2 + RES * np.arange(core.shape[1])
        r = tz * UNIT + RES / 2 + RES * np.arange(core.shape[0])
        gx, gz = np.meshgrid(c, r)
        inside = core[shapely.contains_xy(land, gx, gz)]
    codes, counts = np.unique(inside, return_counts=True)
    np.savez_compressed(OUT / "grid" / f"{tx}_{tz}.part.npz", grid=core, codes=codes.astype(np.uint8), counts=counts.astype(np.int64))
    (OUT / "grid" / f"{tx}_{tz}.part.npz").replace(OUT / "grid" / f"{tx}_{tz}.npz")
    sv = sieve(grid, size=SIEVE_CELLS, connectivity=4)
    k = int(TILE / RES)
    recs, tiles = [], []
    for j in range(4):
        for i in range(4):
            ttx, ttz = tx * 4 + i, tz * 4 + j
            if not land.intersects(shapely.box(ttx * TILE, ttz * TILE, (ttx + 1) * TILE, (ttz + 1) * TILE)):
                continue
            sub = np.ascontiguousarray(sv[m + j * k:m + (j + 1) * k, m + i * k:m + (i + 1) * k])
            for code, p in coverage(sub, ttx * TILE, ttz * TILE, RES, TOL):
                recs.append((code, p))
                tiles.append((ttx, ttz))
    save_polys(OUT / "l0" / f"{tx}_{tz}.npz", recs, tiles)
    return dict(polys=len(recs), verts=int(shapely.get_num_coordinates([p for _, p in recs]).sum()) if recs else 0)


def majority(grid: np.ndarray, f: int) -> np.ndarray:
    """Most common class in each f x f block of a grid whose sides are multiples of f."""
    h, w = grid.shape
    b = grid.reshape(h // f, f, w // f, f)
    best = np.zeros((h // f, w // f), np.uint8)
    best_n = np.zeros((h // f, w // f), np.int32)
    for code in TIE_ORDER:
        n = (b == code).sum(axis=(1, 3), dtype=np.int32)
        better = n > best_n
        best[better] = code
        best_n[better] = n[better]
    return best


def far_products(land) -> dict:
    """16 and 64 km polygons from the cached 10 m grids (a mosaic of the whole CMA per level, sieved as one)."""
    grids = sorted(p for p in (OUT / "grid").glob("*.npz") if not p.name.endswith(".part.npz"))
    units = [tuple(int(v) for v in p.stem.split("_")) for p in grids]
    if not units:
        raise SystemExit("no unit grids yet; run without --far first")
    out = {}
    for level, (cell, sieve_cells, tol, size) in FAR.items():
        x0, z0, x1, z1 = land.bounds
        mx0, mz0 = math.floor(x0 / 64000) * 64000, math.floor(z0 / 64000) * 64000
        mx1, mz1 = math.ceil(x1 / 64000) * 64000, math.ceil(z1 / 64000) * 64000
        f = int(cell / RES)
        per = int(UNIT / cell)
        mosaic = np.zeros((int((mz1 - mz0) / cell), int((mx1 - mx0) / cell)), np.uint8)
        for p, (tx, tz) in zip(grids, units):
            with np.load(p) as d:
                agg = majority(d["grid"], f)
            r, c = int((tz * UNIT - mz0) / cell), int((tx * UNIT - mx0) / cell)
            mosaic[r:r + per, c:c + per] = agg
        mosaic = sieve(mosaic, size=sieve_cells, connectivity=4, mask=mosaic > 0)
        k = int(size / cell)
        counts = []
        for tz in range(math.floor(z0 / size), math.floor(z1 / size) + 1):
            for tx in range(math.floor(x0 / size), math.floor(x1 / size) + 1):
                if not land.intersects(shapely.box(tx * size, tz * size, (tx + 1) * size, (tz + 1) * size)):
                    continue
                r, c = int((tz * size - mz0) / cell), int((tx * size - mx0) / cell)
                sub = np.ascontiguousarray(mosaic[r:r + k, c:c + k])
                recs = coverage(sub, tx * size, tz * size, cell, tol)
                save_polys(OUT / f"l{level}" / f"{tx}_{tz}.npz", recs)
                counts.append((len(recs), int(shapely.get_num_coordinates([p for _, p in recs]).sum()) if recs else 0))
        out[level] = dict(cell_m=cell, sieve_m2=sieve_cells * cell * cell, simplify_m=tol, tiles=len(counts),
                          polygons_max=max(c[0] for c in counts), polygons_mean=round(sum(c[0] for c in counts) / len(counts)),
                          vertices_max=max(c[1] for c in counts))
        log(f"landcover: level {level}: {len(counts)} tiles, up to {out[level]['polygons_max']} polygons and "
            f"{out[level]['vertices_max']} vertices per tile")
    return out


def write_stats(far: dict | None):
    area = {}
    l0 = []
    for p in sorted(q for q in (OUT / "grid").glob("*.npz") if not q.name.endswith(".part.npz")):
        with np.load(p) as d:
            for code, n in zip(d["codes"].tolist(), d["counts"].tolist()):
                area[code] = area.get(code, 0) + n
        q = OUT / "l0" / p.name
        if q.exists():
            with np.load(q) as d:
                if len(d["cls"]):
                    _, per_tile = np.unique(d["tile"], axis=0, return_counts=True)
                    l0.extend(per_tile.tolist())
    km2 = {f"{code} {NAMES.get(code, 'no data' if code == 0 else '?')}": round(n * RES * RES / 1e6, 1)
           for code, n in sorted(area.items())}
    stats = dict(source=URL, credit=CREDIT, licence="CC BY 4.0", built=date.today().isoformat(),
                 frame="UTM 44N, x east and z south of 421000 E, 1446000 N", grid_m=RES, sieve_m2=SIEVE_CELLS * RES * RES,
                 simplify_m=TOL, drawn=sorted(KEEP), left_out={50: NAMES[50]},
                 area_km2_inside_cma=km2, cma_km2=round(sum(area.values()) * RES * RES / 1e6, 1),
                 l0=dict(tiles=len(l0), polygons_max=max(l0) if l0 else 0, polygons_mean=round(sum(l0) / len(l0)) if l0 else 0))
    if far:
        stats["far"] = {str(k): v for k, v in far.items()}
    old = OUT / "stats.json"
    if not far and old.exists():
        stats["far"] = json.loads(old.read_text()).get("far")
    write_json(OUT / "stats.json", stats)
    log("landcover: " + ", ".join(f"{k}: {v} km2" for k, v in km2.items()))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--units", action="append", default=[], help="tx,tz of a 4 km unit (repeatable); write --units=-3,9")
    ap.add_argument("--far", action="store_true", help="only the 16 and 64 km products and stats.json")
    ap.add_argument("--force", action="store_true", help="redo units that are already done")
    args = ap.parse_args()
    for sub in ("grid", "l0", "l2", "l3"):
        (OUT / sub).mkdir(parents=True, exist_ok=True)
    land = shapely.from_wkb((RAW / "prep" / "land.wkb").read_bytes())
    shapely.prepare(land)
    if not args.far:
        todo = [tuple(int(v) for v in u.split(",")) for u in args.units] if args.units else units_over(land)
        t0 = time.time()
        with open_source() as ds:
            for n, (tx, tz) in enumerate(todo):
                done = (OUT / "l0" / f"{tx}_{tz}.npz").exists() and (OUT / "grid" / f"{tx}_{tz}.npz").exists()
                if done and not (args.force or args.units):
                    continue
                st = do_unit(ds, land, tx, tz)
                if args.units or n % 20 == 0:
                    log(f"landcover: unit {n + 1}/{len(todo)} {tx},{tz}: {st['polys']} polygons, {st['verts']} vertices "
                        f"({time.time() - t0:.0f}s)")
    if args.units:
        write_stats(None)
        return
    write_stats(far_products(land))


if __name__ == "__main__":
    main()
