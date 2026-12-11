"""Toll plazas (phase 4c): one canopy per cluster of OSM barrier=toll_booth points, set across the nearest main road.

Reads raw/osm/points.parquet and the road network edges; writes public/data/tolls.json:
  [{x, z, y, h (heading of the road, radians, atan2(dz, dx)), w (road width m), n (booths), name}]
Plazas that OSM draws as building outlines (Paranur, Varadharajapuram and others) already stand as buildings and are left
alone; this only adds a canopy where OSM has booth points alone. The RTO checkposts are not toll plazas and are skipped.
"""
from __future__ import annotations

import gzip
import json
import math
import sys

import duckdb

sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent))
from common import OUT, RAW, log, project, write_json  # noqa: E402

MAIN = {"motorway", "motorway_link", "trunk", "trunk_link", "primary", "primary_link", "secondary", "secondary_link"}


def main():
    con = duckdb.connect()
    pts = []
    for _id, t, lon, lat in con.execute(
            f"SELECT id, t::varchar, x, y FROM read_parquet('{RAW / 'osm' / 'points.parquet'}') WHERE t::varchar LIKE '%toll_booth%'").fetchall():
        tags = json.loads(t)
        if "RTO" in (tags.get("name") or ""):
            continue
        x, z = project(lon, lat)
        pts.append((float(x), float(z), tags.get("name") or "Toll plaza"))
    segs = []
    with gzip.open(RAW / "prep" / "network_edges.ndjson.gz", "rt") as fh:
        for line in fh:
            e = json.loads(line)
            if e["net"] != "road" or e["cls"] not in MAIN:
                continue
            for i in range(len(e["x"]) - 1):
                segs.append((e["x"][i], e["z"][i], e["x"][i + 1], e["z"][i + 1], e["y"][i], e["y"][i + 1], e["width"]))
    clusters = []
    for p in pts:
        for c in clusters:
            if math.hypot(p[0] - c[0][0][0], p[1] - c[0][0][1]) < 70:
                c[0].append(p)
                break
        else:
            clusters.append([[p]])
    out = []
    for c in clusters:
        ps = c[0]
        cx = sum(p[0] for p in ps) / len(ps)
        cz = sum(p[1] for p in ps) / len(ps)
        best = None
        for ax, az, bx, bz, ya, yb, w in segs:
            dx, dz = bx - ax, bz - az
            L2 = dx * dx + dz * dz or 1e-9
            u = max(0.0, min(1.0, ((cx - ax) * dx + (cz - az) * dz) / L2))
            d = math.hypot(cx - (ax + u * dx), cz - (az + u * dz))
            if best is None or d < best[0]:
                best = (d, math.atan2(dz, dx), ya + u * (yb - ya), w)
        if best is None or best[0] > 60:
            log(f"tolls: {ps[0][2]} has no main road within 60 m ({best[0] if best else '-'}); skipped")
            continue
        out.append(dict(x=round(cx, 1), z=round(cz, 1), y=round(best[2], 2), h=round(best[1], 3), w=round(best[3], 1),
                        n=len(ps), name=ps[0][2]))
        log(f"tolls: {ps[0][2]}: {len(ps)} booths, road {best[0]:.0f} m away, width {best[3]:.0f} m")
    write_json(OUT / "tolls.json", out)
    log(f"tolls: {len(out)} plazas written")


if __name__ == "__main__":
    main()
