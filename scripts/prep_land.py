"""The model's outline: CMA land cut along the real coastline, plus a strip of sea.

    .venv/bin/python scripts/prep_land.py

OSM's CMA boundary (relation 15027366) follows an old, rough coastline: it cuts Marina Beach in
half and leaves part of Chennai Port outside. So the land here is the boundary on the inland
sides and OSM's natural=coastline on the sea side: the boundary is pushed 5 km out to sea along
its coastal stretch, then everything seaward of the coastline is removed.

Writes raw/prep/land.wkb and sea.wkb (local metres), and raw/prep/land.geojson (lon/lat) for checks.
"""
from __future__ import annotations

import json

import duckdb
import numpy as np
import shapely
from shapely.ops import polygonize, unary_union
from shapely.strtree import STRtree

from common import RAW, log, project, unproject

COAST_NEAR = 2500.0  # boundary vertices this close to the coastline belong to its coastal stretch
PUSH = 1500.0  # how far the coastal stretch is pushed out to sea before cutting at the coastline
SEA_WIDTH = 7000.0  # the sea strip shown beyond the coast
OUT = RAW / "prep"


def to_local(g):
    return shapely.transform(g, lambda a: np.column_stack(project(a[:, 0], a[:, 1])))


def to_lonlat(g):
    return shapely.transform(g, lambda a: np.column_stack(unproject(a[:, 0], a[:, 1])))


def coast_side(points, seg_tree, segs):
    """> 0 for points on the left of the nearest coastline segment (land, by OSM convention)."""
    idx = seg_tree.query_nearest(points, all_matches=False)[1]
    a, b = segs[idx, 0], segs[idx, 1]
    px, pz = shapely.get_x(points), shapely.get_y(points)
    # local z runs south, so flip it to get the map's y
    dx, dy = b[:, 0] - a[:, 0], -(b[:, 1] - a[:, 1])
    vx, vy = px - a[:, 0], -(pz - a[:, 1])
    return dx * vy - dy * vx


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    B = to_local(shapely.from_geojson(json.dumps(json.loads((RAW / "boundary.geojson").read_text())["geometry"])))
    con = duckdb.connect()
    rows = con.execute(f"""SELECT g FROM read_parquet('{RAW / "osm" / "lines.parquet"}')
                           WHERE json_extract_string(t, '$.natural') = 'coastline'""").fetchall()
    coast = shapely.line_merge(shapely.MultiLineString([to_local(shapely.from_wkb(bytes.fromhex(g))) for (g,) in rows]))
    coast_parts = [coast] if coast.geom_type == "LineString" else list(coast.geoms)
    log(f"coast: {len(rows)} ways -> {len(coast_parts)} lines, {sum(p.length for p in coast_parts) / 1000:.1f} km")

    # land side of the coastline over a box beyond the boundary; north and south it stops inside the
    # coastline's own extent, so the coastline cuts the box in two
    x0, z0, x1, z1 = B.bounds
    cz0 = max(min(np.asarray(p.coords)[[0, -1], 1].min() for p in coast_parts), z0 - 20000)
    cz1 = min(max(np.asarray(p.coords)[[0, -1], 1].max() for p in coast_parts), z1 + 20000)
    box = shapely.box(x0 - 20000, max(z0 - 3000, cz0 + 500), x1 + 20000, min(z1 + 3000, cz1 - 500))
    faces = list(polygonize(unary_union([box.exterior] + [p.intersection(box) for p in coast_parts])))
    segs = np.array([s for p in coast_parts for s in zip(np.asarray(p.coords)[:-1], np.asarray(p.coords)[1:])])
    seg_tree = STRtree([shapely.LineString(s) for s in segs])
    reps = shapely.points([f.representative_point().coords[0] for f in faces])
    side = coast_side(reps, seg_tree, segs)
    land_side = unary_union([f for f, s in zip(faces, side) if s > 0])
    sea = box.difference(land_side)
    log(f"coast: {len(faces)} faces, land side {land_side.area / 1e6:.0f} km2, sea {sea.area / 1e6:.0f} km2 in the box")

    # the boundary's coastal stretch, pushed out to sea: only edges close to the coastline whose outward
    # side faces the sea (so the north and south ends, which turn inland, stay where they are)
    ring = shapely.LineString(shapely.geometry.polygon.orient(B, 1.0).exterior.coords)
    pts = np.asarray(ring.coords)
    a, b = pts[:-1], pts[1:]
    mid = (a + b) / 2
    d = b - a
    ln = np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-9)
    # shapely's counter-clockwise ring has its inside on the left, so the outward normal of an
    # edge (dx, dz) is (dz, -dx) / len
    out_n = np.column_stack([d[:, 1], -d[:, 0]]) / ln[:, None]
    coastline = shapely.MultiLineString(coast_parts)
    near = (shapely.distance(coastline, shapely.points(a)) < COAST_NEAR) & (shapely.distance(coastline, shapely.points(b)) < COAST_NEAR)
    probe = shapely.points(mid + out_n * PUSH)
    faces_sea = coast_side(probe, seg_tree, segs) < 0
    use = near & faces_sea
    pushed = [shapely.LineString([a[k], b[k]]).buffer(-PUSH, single_sided=True) for k in np.flatnonzero(use)]
    log(f"coastal stretch: {int(use.sum())} of {len(a)} boundary edges ({ln[use].sum() / 1000:.1f} km) face the sea")
    zone = unary_union([B] + pushed)
    land = zone.intersection(land_side)
    land = shapely.make_valid(land)
    parts = [p for p in getattr(land, "geoms", [land]) if p.geom_type == "Polygon" and p.area > 2000]
    land = unary_union(parts)
    gained = land.difference(B).area / 1e6
    lost = B.difference(land).area / 1e6
    log(f"land: {land.area / 1e6:.1f} km2 ({len(parts)} parts); boundary {B.area / 1e6:.1f} km2; "
        f"gained {gained:.1f} km2 up to the coastline, removed {lost:.1f} km2 of sea and lagoon mouths")

    # sea strip: everything at sea within SEA_WIDTH of this land's own coast, smoothed
    coast_here = shapely.MultiLineString(coast_parts).intersection(land.buffer(30))
    strip = coast_here.buffer(SEA_WIDTH).intersection(sea)
    strip = strip.buffer(1500).buffer(-1500).intersection(sea)
    # keep every harbour basin and creek mouth next to the land, then cut the ends flat at the
    # land's northern and southern tips
    strip = unary_union([strip, coast_here.buffer(600).intersection(sea)])
    lx0, lz0, lx1, lz1 = land.bounds
    strip = strip.intersection(shapely.box(lx0 - 1e5, lz0, lx1 + 1e5, lz1))
    strip = unary_union([p for p in getattr(strip, "geoms", [strip]) if p.geom_type == "Polygon" and p.area > 5e4])
    strip = strip.simplify(5.0)
    log(f"sea strip: {strip.area / 1e6:.0f} km2 along {coast_here.length / 1000:.1f} km of coast")

    (OUT / "land.wkb").write_bytes(shapely.to_wkb(land))
    (OUT / "sea.wkb").write_bytes(shapely.to_wkb(strip))
    (OUT / "land.geojson").write_text(json.dumps({"type": "Feature", "properties": {},
                                                  "geometry": json.loads(shapely.to_geojson(to_lonlat(land)))}))
    (OUT / "sea.geojson").write_text(json.dumps({"type": "Feature", "properties": {},
                                                 "geometry": json.loads(shapely.to_geojson(to_lonlat(strip)))}))


if __name__ == "__main__":
    main()
