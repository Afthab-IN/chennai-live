"""Merge OSM and Overture ML buildings for the CMA, one 0.04 degree latitude band at a time.

    .venv/bin/python scripts/merge_buildings.py

OSM footprints win. A Google or Microsoft footprint is kept only where it overlaps OSM buildings
by less than 20% of its own area, and only buildings whose centre lies inside the CMA boundary
are kept. Output raw/buildings.parquet: id, src, tags (OSM) or class (ML), lon/lat WKB, centre,
area in m2, plus the Overture height and floor fields when present.

Each band is read once from both parquet files (both are sorted by ymin, so DuckDB skips the
row groups outside the band) and split into 0.04 degree blocks in memory.
"""
from __future__ import annotations

import glob
import json
import math
import time

import duckdb
import numpy as np
import shapely
from shapely.strtree import STRtree

from common import RAW, log, ndjson_writer

BLOCK = 0.04  # degrees, about 4.3 km
PAD = 0.003  # OSM buildings this close to a block are used for the overlap test
SKIP_BUILDING = {"no", "construction_site"}


def m2_factor(lat):
    return 111320.0 * math.cos(math.radians(lat)) * 110574.0


def osm_ok(tags: dict) -> bool:
    if tags.get("building") in SKIP_BUILDING or tags.get("barrier") == "city_wall" or tags.get("location") == "underground":
        return False
    try:
        if float(str(tags.get("layer", "0")).split(";")[0]) < 0:
            return False
    except ValueError:
        pass
    return True


def polygonal(geom):
    if not geom.is_valid:
        geom = shapely.make_valid(geom)
    if geom.geom_type == "GeometryCollection":
        parts = [g for g in geom.geoms if g.geom_type in ("Polygon", "MultiPolygon")]
        geom = shapely.union_all(parts) if parts else shapely.Polygon()
    if geom.is_empty or geom.geom_type not in ("Polygon", "MultiPolygon"):
        return None
    return geom


def main():
    t0 = time.time()
    boundary = shapely.from_geojson(json.dumps(json.loads((RAW / "boundary.geojson").read_text())["geometry"]))
    shapely.prepare(boundary)
    ov = sorted(glob.glob(str(RAW / "overture" / "buildings-*.parquet")))
    if not ov:
        raise SystemExit("raw/overture/buildings-*.parquet missing: run scripts/fetch_overture.py")
    ov = ov[-1]
    areas = RAW / "osm" / "areas.parquet"
    con = duckdb.connect()
    con.execute("SET memory_limit='1500MB'; SET threads=4;")
    w0, s0, e0, n0 = boundary.bounds
    out = ndjson_writer(RAW / "buildings.ndjson.gz")
    stats = {"osm": 0, "google": 0, "microsoft": 0, "other": 0, "ml_overlap_dropped": 0, "outside": 0, "tiny": 0, "invalid": 0}
    for bi, lat in enumerate(np.arange(s0, n0, BLOCK)):
        band = shapely.box(w0, lat, e0, lat + BLOCK)
        if not boundary.intersects(band):
            continue
        # ---- OSM buildings touching the band (plus a pad for the overlap test)
        osm_rows = con.execute(f"""
            SELECT id, t, g, xmin, xmax FROM read_parquet('{areas}')
            WHERE ymax >= {lat - PAD} AND ymin <= {lat + BLOCK + PAD}
              AND json_extract_string(t, '$.building') IS NOT NULL""").fetchall()
        osm_geoms, osm_meta = [], []
        for oid, t, g, xmin, xmax in osm_rows:
            tags = json.loads(t)
            if not osm_ok(tags):
                continue
            geom = polygonal(shapely.from_wkb(bytes.fromhex(g)))
            if geom is None:
                stats["invalid"] += 1
                continue
            osm_geoms.append(geom)
            osm_meta.append((oid, tags))
        osm_geoms = np.array(osm_geoms, dtype=object)
        if len(osm_geoms):
            oc = shapely.centroid(osm_geoms)
            ocx, ocy = shapely.get_x(oc), shapely.get_y(oc)
            in_band = (ocy >= lat) & (ocy < lat + BLOCK)
            inside = shapely.contains_xy(boundary, ocx, ocy)
            area = shapely.area(osm_geoms) * m2_factor(lat + BLOCK / 2)
            for i in np.flatnonzero(in_band):
                if not inside[i]:
                    stats["outside"] += 1
                    continue
                if area[i] < 4:
                    stats["tiny"] += 1
                    continue
                oid, tags = osm_meta[i]
                out.write(json.dumps({"id": oid, "src": "osm", "t": tags, "g": shapely.to_wkb(osm_geoms[i], hex=True),
                                      "cx": float(ocx[i]), "cy": float(ocy[i]), "a": round(float(area[i]), 1)}, ensure_ascii=False) + "\n")
                stats["osm"] += 1
        tree = STRtree(osm_geoms) if len(osm_geoms) else None
        # ---- Overture ML footprints whose bbox centre is in the band
        ml = con.execute(f"""
            SELECT id, ds, wkb, height, num_floors, class FROM read_parquet('{ov}')
            WHERE ds <> 'OpenStreetMap' AND ymin <= {lat + BLOCK} AND ymax >= {lat}
              AND (ymin + ymax) / 2 >= {lat} AND (ymin + ymax) / 2 < {lat + BLOCK}""").fetchall()
        if ml:
            geoms = shapely.from_wkb([bytes(r[2]) for r in ml])
            cents = shapely.centroid(geoms)
            cx, cy = shapely.get_x(cents), shapely.get_y(cents)
            inside = shapely.contains_xy(boundary, cx, cy)
            stats["outside"] += int((~inside).sum())
            area = shapely.area(geoms) * m2_factor(lat + BLOCK / 2)
            tiny = inside & (area < 8)
            stats["tiny"] += int(tiny.sum())
            cand = np.flatnonzero(inside & ~tiny)
            drop = np.zeros(len(ml), bool)
            if tree is not None and len(cand):
                # overlap with OSM: area of intersection summed per ML footprint
                pairs = tree.query(geoms[cand], predicate="intersects")
                if pairs.shape[1]:
                    inter = shapely.area(shapely.intersection(geoms[cand][pairs[0]], osm_geoms[pairs[1]]))
                    tot = np.bincount(pairs[0], weights=inter, minlength=len(cand))
                    drop[cand] = tot > 0.2 * shapely.area(geoms[cand])
            stats["ml_overlap_dropped"] += int(drop.sum())
            for i in cand:
                if drop[i]:
                    continue
                geom = geoms[i]
                if not geom.is_valid:
                    geom = polygonal(geom)
                    if geom is None:
                        stats["invalid"] += 1
                        continue
                oid, ds, _, height, floors, cls = ml[i]
                src = "google" if ds.startswith("Google") else "microsoft" if ds.startswith("Microsoft") else "other"
                rec = {"id": "o" + oid[:16], "src": src, "t": {"building": cls or "yes"}, "g": shapely.to_wkb(geom, hex=True),
                       "cx": float(cx[i]), "cy": float(cy[i]), "a": round(float(area[i]), 1)}
                if height:
                    rec["oh"] = height
                if floors:
                    rec["of"] = floors
                out.write(json.dumps(rec) + "\n")
                stats[src] += 1
        log(f"merge: band {bi + 1} at {lat:.3f}: {len(osm_meta)} OSM, {len(ml)} ML read; totals {stats} ({time.time() - t0:.0f}s)")
    out.close()
    con.execute(f"""COPY (SELECT * FROM read_json('{RAW / "buildings.ndjson.gz"}', format='newline_delimited',
                    columns={{id: 'VARCHAR', src: 'VARCHAR', t: 'JSON', g: 'VARCHAR', cx: 'DOUBLE', cy: 'DOUBLE', a: 'DOUBLE', oh: 'DOUBLE', "of": 'DOUBLE'}})
                    ORDER BY cy) TO '{RAW / "buildings.parquet"}' (FORMAT PARQUET, COMPRESSION ZSTD)""")
    log(f"merge: done in {time.time() - t0:.0f}s: {stats}")
    (RAW / "buildings.stats.json").write_text(json.dumps(stats, indent=2))


if __name__ == "__main__":
    main()
