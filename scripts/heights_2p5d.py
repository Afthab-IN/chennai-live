"""Google Open Buildings 2.5D Temporal (2023) heights for every CMA building, tile by tile.

    .venv/bin/python scripts/heights_2p5d.py

The source is Google's public Cloud-Optimized GeoTIFFs (12.5 km tiles, 0.5 m, UTM 44N). Each
tile is range-read at its 2 m overview (nothing is downloaded whole), the building footprints
inside it are rasterised, and only one row per building is kept: the 80th percentile height
where the presence band says "building", and the pixel count. Output raw/heights_2p5d.parquet.
"""
from __future__ import annotations

import json
import os
import time
import urllib.parse
import urllib.request

import duckdb
import numpy as np
import shapely

from common import CMA_BBOX, RAW, USER_AGENT, download, log, ndjson_writer, utm, utm_inverse

BASE = "https://storage.googleapis.com/open-buildings-temporal-data"
YEAR = "2023_06_30"
EPSG = "32644"
RES = 2.0

os.environ.setdefault("GDAL_DISABLE_READDIR_ON_OPEN", "EMPTY_DIR")
os.environ.setdefault("CPL_VSIL_CURL_ALLOWED_EXTENSIONS", ".tif")
os.environ.setdefault("GDAL_HTTP_MULTIRANGE", "YES")
os.environ.setdefault("GDAL_HTTP_MERGE_CONSECUTIVE_RANGES", "YES")
os.environ.setdefault("GDAL_HTTP_USERAGENT", USER_AGENT)
os.environ.setdefault("GDAL_HTTP_MAX_RETRY", "5")
os.environ.setdefault("GDAL_HTTP_RETRY_DELAY", "3")

import rasterio  # noqa: E402
from rasterio.enums import Resampling  # noqa: E402
from rasterio.features import rasterize  # noqa: E402
from rasterio.transform import Affine  # noqa: E402


def tiles():
    q = urllib.parse.urlencode({"prefix": "v1/manifests/", "matchGlob": f"**{EPSG}_{YEAR}**"})
    req = urllib.request.Request(f"https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o?{q}",
                                 headers={"User-Agent": USER_AGENT})
    names = [i["name"] for i in json.loads(urllib.request.urlopen(req, timeout=60).read()).get("items", [])]
    xs, ys = utm([CMA_BBOX["west"], CMA_BBOX["east"], CMA_BBOX["west"], CMA_BBOX["east"]],
                 [CMA_BBOX["south"], CMA_BBOX["south"], CMA_BBOX["north"], CMA_BBOX["north"]])
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    out = []
    for name in names:
        m = json.loads(download(f"{BASE}/{name}", RAW / "2p5d" / os.path.basename(name)).read_text())
        prefix = m["uriPrefix"].replace("gs://open-buildings-temporal-data/", f"/vsicurl/{BASE}/")
        for ts in m["tilesets"]:
            for src in ts["sources"]:
                a, d = src["affineTransform"], src["dimensions"]
                tx0, ty1 = a["translateX"], a["translateY"]
                tx1, ty0 = tx0 + a["scaleX"] * d["width"], ty1 + a["scaleY"] * d["height"]
                if tx0 < x1 and tx1 > x0 and ty0 < y1 and ty1 > y0:
                    out.append((prefix + src["uris"][0], (tx0, ty0, tx1, ty1)))
    return out


WIN = 2500.0  # metres per window side; each window is read with a margin
MARGIN = 80.0
SCALE = int(RES / 0.5)  # overview factor over the 0.5 m source pixels


def heights_in_tile(url, bounds, rows, geoms, sel, cx, cy, out) -> int:
    """Read the tile window by window at the 2 m overview and write one height per building."""
    from rasterio.windows import Window
    tx0, ty0, tx1, ty1 = bounds
    n = 0
    with rasterio.open(url) as ds:
        nod = ds.nodata
        W, H = ds.width, ds.height
        for wy0 in np.arange(ty0, ty1, WIN):
            for wx0 in np.arange(tx0, tx1, WIN):
                core = sel[(cx[sel] >= wx0) & (cx[sel] < wx0 + WIN) & (cy[sel] >= wy0) & (cy[sel] < wy0 + WIN)]
                if not len(core):
                    continue
                # window in source pixels, aligned to the overview grid
                c0 = max(0, int((wx0 - MARGIN - tx0) / 0.5) // SCALE * SCALE)
                c1 = min(W, -(-int((wx0 + WIN + MARGIN - tx0) / 0.5) // SCALE) * SCALE)
                r0 = max(0, int((ty1 - (wy0 + WIN + MARGIN)) / 0.5) // SCALE * SCALE)
                r1 = min(H, -(-int((ty1 - (wy0 - MARGIN)) / 0.5) // SCALE) * SCALE)
                cols, nrows = (c1 - c0) // SCALE, (r1 - r0) // SCALE
                data = ds.read([2, 3], window=Window(c0, r0, c1 - c0, r1 - r0), out_shape=(2, nrows, cols),
                               resampling=Resampling.nearest)
                tr = Affine(RES, 0, tx0 + c0 * 0.5, 0, -RES, ty1 - r0 * 0.5)
                lab = rasterize(((geoms[i], j + 1) for j, i in enumerate(core)), out_shape=(nrows, cols), transform=tr,
                                fill=0, dtype="int32")
                h, p = data[0], data[1]
                ok = (lab > 0) & (h != nod) & np.isfinite(h) & (p > 0.5)
                L, Hh = lab[ok], h[ok]
                if not len(L):
                    continue
                order = np.argsort(L, kind="stable")
                L, Hh = L[order], Hh[order]
                bounds_ = np.flatnonzero(np.diff(L)) + 1
                for cl, ch in zip(np.split(L, bounds_), np.split(Hh, bounds_)):
                    bid = rows[core[int(cl[0]) - 1]][0]
                    out.write(json.dumps({"id": bid, "h": round(float(np.percentile(ch, 80)), 2), "n": int(len(ch))}) + "\n")
                    n += 1
    return n


def main():
    dst = RAW / "heights_2p5d.parquet"
    if dst.exists():
        log("2p5d: cached heights_2p5d.parquet")
        return
    bpq = RAW / "buildings.parquet"
    con = duckdb.connect()
    con.execute("SET memory_limit='800MB'; SET threads=4;")
    todo = tiles()
    log(f"2p5d: {len(todo)} source tiles touch the CMA box")
    part = RAW / "2p5d" / "heights.ndjson.gz"
    done_file = RAW / "2p5d" / "done.txt"
    done = set(done_file.read_text().split()) if done_file.exists() else set()
    out = ndjson_writer(part) if not done else __import__("gzip").open(part, "at", encoding="utf-8")
    t0 = time.time()
    total = 0
    for k, (url, (tx0, ty0, tx1, ty1)) in enumerate(todo):
        name = url.rsplit("/", 1)[-1]
        if name in done:
            continue
        lons, lats = utm_inverse([tx0, tx1, tx0, tx1], [ty0, ty0, ty1, ty1])
        rows = con.execute(f"""SELECT id, g FROM read_parquet('{bpq}')
            WHERE cx >= {min(lons) - 0.01} AND cx <= {max(lons) + 0.01} AND cy >= {min(lats) - 0.01} AND cy <= {max(lats) + 0.01}""").fetchall()
        if rows:
            geoms = shapely.from_wkb([bytes.fromhex(g) for _, g in rows])
            geoms = shapely.transform(geoms, lambda a: np.column_stack(utm(a[:, 0], a[:, 1])))
            c = shapely.centroid(geoms)
            cx, cy = shapely.get_x(c), shapely.get_y(c)
            sel = np.flatnonzero((cx >= tx0) & (cx < tx1) & (cy >= ty0) & (cy < ty1))
        else:
            sel, geoms, cx, cy = np.zeros(0, int), None, None, None
        if len(sel):
            total += heights_in_tile(url, (tx0, ty0, tx1, ty1), rows, geoms, sel, cx, cy, out)
        done.add(name)
        done_file.write_text("\n".join(sorted(done)))
        out.flush()
        log(f"2p5d: tile {k + 1}/{len(todo)} {name}: {len(sel)} buildings, {total} heights so far ({time.time() - t0:.0f}s)")
    out.close()
    con.execute(f"""COPY (SELECT * FROM read_json('{part}', format='newline_delimited', columns={{id: 'VARCHAR', h: 'DOUBLE', n: 'INTEGER'}}))
                    TO '{dst}' (FORMAT PARQUET, COMPRESSION ZSTD)""")
    log(f"2p5d: {total} building heights -> {dst.name}")


if __name__ == "__main__":
    main()
