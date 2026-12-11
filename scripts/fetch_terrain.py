"""Terrain for the CMA from Mapzen Terrarium tiles (AWS Open Data, SRTM), on a 25 m local grid.

    .venv/bin/python scripts/fetch_terrain.py

Output raw/terrain/grid25.npz: raw elevation (metres) on a 25 m grid in local coordinates
covering the boundary's bounding box. Smoothing and the sea level come later in the tile builder.
"""
from __future__ import annotations

import io
import json
import math

import numpy as np
import shapely
from PIL import Image

from common import RAW, download, log, project, unproject

ZOOM = 13
URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
STEP = 25.0


def px(lon, lat, z):
    n = 256 * 2 ** z
    x = (np.asarray(lon) + 180.0) / 360.0 * n
    lr = np.radians(lat)
    y = (1.0 - np.log(np.tan(lr) + 1.0 / np.cos(lr)) / math.pi) / 2.0 * n
    return x, y


def main():
    out = RAW / "terrain" / "grid25.npz"
    if out.exists():
        log("terrain: cached grid25.npz")
        return
    b = shapely.from_geojson(json.dumps(json.loads((RAW / "boundary.geojson").read_text())["geometry"]))
    w, s, e, n = b.bounds
    xs_, zs_ = project(np.array([w, e, w, e]), np.array([s, s, n, n]))
    x0, x1 = math.floor(min(xs_) / 1000) * 1000 - 1000, math.ceil(max(xs_) / 1000) * 1000 + 1000
    z0, z1 = math.floor(min(zs_) / 1000) * 1000 - 1000, math.ceil(max(zs_) / 1000) * 1000 + 1000
    xs = np.arange(x0, x1 + STEP, STEP)
    zs = np.arange(z0, z1 + STEP, STEP)
    # every grid corner back to lon/lat, to find the tiles needed
    lon_c, lat_c = unproject(np.array([x0, x1, x0, x1]), np.array([z0, z0, z1, z1]))
    pxs, pys = px(lon_c, lat_c, ZOOM)
    tx0, tx1 = int(pxs.min() // 256), int(pxs.max() // 256)
    ty0, ty1 = int(pys.min() // 256), int(pys.max() // 256)
    log(f"terrain: z{ZOOM} tiles x {tx0}-{tx1}, y {ty0}-{ty1} ({(tx1 - tx0 + 1) * (ty1 - ty0 + 1)} tiles)")
    mosaic = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            p = download(URL.format(z=ZOOM, x=tx, y=ty), RAW / "terrain" / f"{ZOOM}-{tx}-{ty}.png")
            rgb = np.asarray(Image.open(io.BytesIO(p.read_bytes())).convert("RGB"), np.float32)
            mosaic[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = rgb[..., 0] * 256 + rgb[..., 1] + rgb[..., 2] / 256 - 32768
    grid = np.zeros((len(zs), len(xs)), np.float32)
    for r0 in range(0, len(zs), 256):
        gz, gx = np.meshgrid(zs[r0:r0 + 256], xs, indexing="ij")
        lon, lat = unproject(gx, gz)
        fx, fy = px(lon, lat, ZOOM)
        fx, fy = fx - tx0 * 256 - 0.5, fy - ty0 * 256 - 0.5
        ix = np.clip(np.floor(fx).astype(int), 0, mosaic.shape[1] - 2)
        iy = np.clip(np.floor(fy).astype(int), 0, mosaic.shape[0] - 2)
        ax, ay = np.clip(fx - ix, 0, 1), np.clip(fy - iy, 0, 1)
        grid[r0:r0 + 256] = (mosaic[iy, ix] * (1 - ax) * (1 - ay) + mosaic[iy, ix + 1] * ax * (1 - ay)
                             + mosaic[iy + 1, ix] * (1 - ax) * ay + mosaic[iy + 1, ix + 1] * ax * ay)
    np.savez_compressed(out, elev=grid, x0=xs[0], z0=zs[0], step=STEP)
    land = grid[grid > 0]
    log(f"terrain: {grid.shape[1]}x{grid.shape[0]} at {STEP:.0f} m; land {np.percentile(land, 1):.0f} to {land.max():.0f} m "
        f"(median {np.median(land):.0f}) -> {out}")


if __name__ == "__main__":
    main()
