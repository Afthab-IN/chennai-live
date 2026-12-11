"""One streaming pass over the Geofabrik south India extract, keeping what lies in the CMA box.

    .venv/bin/python scripts/osm_extract.py

Input:  raw/osm/southern-zone-*.osm.pbf (Geofabrik)
Output: raw/osm/{points,lines,areas}.parquet with lon/lat WKB geometry and a whitelist of tags.
Memory: node locations are kept by libosmium (about 1 to 2 GB for south India); Python only
sees the objects, never builds an index of its own.
"""
from __future__ import annotations

import glob
import json
import time

import duckdb
import osmium
from osmium.geom import WKBFactory

from common import CMA_BBOX, MARGIN_DEG, RAW, log, ndjson_writer

KEEP = {
    "name", "name:en", "name:ta", "alt_name", "official_name", "old_name", "short_name",
    "building", "building:levels", "building:part", "height", "min_height", "roof:shape", "roof:levels",
    "building:colour", "roof:colour", "building:material", "amenity", "shop", "tourism", "historic", "heritage",
    "leisure", "landuse", "landcover", "natural", "water", "waterway", "wetland", "place", "man_made", "aeroway",
    "railway", "station", "public_transport", "highway", "service", "lanes", "width", "oneway", "junction", "bridge",
    "tunnel", "layer", "ref", "maxspeed", "surface", "sidewalk", "footway", "area", "barrier", "sport", "religion",
    "denomination", "operator", "brand", "office", "industrial", "power", "tower:type", "ele", "wikidata",
    "wikipedia", "crossing", "usage", "electrified", "gauge", "level", "location", "covered", "construction",
    "disused", "abandoned", "intermittent", "salt", "seamark:type", "lamp_mount", "genus", "species", "taxon",
    "leaf_type", "diameter_crown", "circumference", "start_date", "architect", "cuisine", "craft", "emergency",
    "healthcare", "military", "admin_level", "boundary", "population", "is_in", "addr:city", "addr:district",
}
POINT_KEYS = ("name", "amenity", "shop", "tourism", "historic", "leisure", "man_made", "place", "railway",
              "public_transport", "aeroway", "office", "natural", "power", "emergency", "healthcare", "craft")
POINT_HIGHWAY = {"street_lamp", "traffic_signals", "crossing", "bus_stop", "motorway_junction", "stop", "give_way", "speed_camera"}
LINE_KEYS = ("highway", "railway", "waterway", "barrier", "aeroway", "power")
LINE_NATURAL = {"coastline", "cliff", "tree_row", "ridge"}
LINE_MAN_MADE = {"pier", "breakwater", "groyne", "embankment", "dyke", "pipeline"}
AREA_KEYS = ("building", "building:part", "landuse", "landcover", "natural", "leisure", "amenity", "water",
             "aeroway", "man_made", "historic", "tourism", "military", "place", "wetland", "shop", "office",
             "railway", "public_transport", "power", "industrial")

S, W = CMA_BBOX["south"] - MARGIN_DEG, CMA_BBOX["west"] - MARGIN_DEG
N, E = CMA_BBOX["north"] + MARGIN_DEG, CMA_BBOX["east"] + MARGIN_DEG


def inside(loc) -> bool:
    return loc.valid() and S <= loc.lat <= N and W <= loc.lon <= E


def tags_of(obj) -> dict:
    return {t.k: t.v for t in obj.tags if t.k in KEEP}


def main():
    pbfs = sorted(glob.glob(str(RAW / "osm" / "*.osm.pbf")))
    if not pbfs:
        raise SystemExit("raw/osm/*.osm.pbf missing: download https://download.geofabrik.de/asia/india/southern-zone-latest.osm.pbf there")
    pbf = pbfs[-1]
    wkb = WKBFactory()
    out = {k: ndjson_writer(RAW / "osm" / f"{k}.ndjson.gz") for k in ("points", "lines", "areas")}
    count = {k: 0 for k in out}
    seen = 0
    t0 = time.time()
    fp = osmium.FileProcessor(pbf).with_locations().with_areas()
    for obj in fp:
        seen += 1
        if seen % 5_000_000 == 0:
            log(f"osm: {seen / 1e6:.0f}M objects, kept {count} ({time.time() - t0:.0f}s)")
        if obj.is_node():
            if not obj.tags or not inside(obj.location):
                continue
            t = obj.tags
            if not (any(k in t for k in POINT_KEYS) or t.get("highway") in POINT_HIGHWAY):
                continue
            out["points"].write(json.dumps({"id": f"n{obj.id}", "t": tags_of(obj), "x": obj.location.lon, "y": obj.location.lat},
                                           ensure_ascii=False) + "\n")
            count["points"] += 1
        elif obj.is_way():
            t = obj.tags
            if not t:
                continue
            linear = any(k in t for k in LINE_KEYS) or t.get("natural") in LINE_NATURAL or t.get("man_made") in LINE_MAN_MADE
            if not linear:
                continue
            nodes = obj.nodes
            if len(nodes) < 2 or not (inside(nodes[0].location) or inside(nodes[len(nodes) // 2].location) or inside(nodes[len(nodes) - 1].location)):
                continue
            try:
                g = wkb.create_linestring(obj)
            except Exception:
                continue
            out["lines"].write(json.dumps({"id": f"w{obj.id}", "t": tags_of(obj), "g": g, "nd": [n.ref for n in nodes]}, ensure_ascii=False) + "\n")
            count["lines"] += 1
        elif obj.is_area():
            t = obj.tags
            if not t or not any(k in t for k in AREA_KEYS) and not (t.get("highway") == "pedestrian" or t.get("area:highway")):
                continue
            first = None
            for ring in obj.outer_rings():
                for nref in ring:
                    first = nref.location
                    break
                break
            if first is None or not inside(first):
                continue
            try:
                g = wkb.create_multipolygon(obj)
            except Exception:
                continue
            oid = ("w" if obj.from_way() else "r") + str(obj.orig_id())
            out["areas"].write(json.dumps({"id": oid, "t": tags_of(obj), "g": g}, ensure_ascii=False) + "\n")
            count["areas"] += 1
    for f in out.values():
        f.close()
    log(f"osm: done, {seen / 1e6:.1f}M objects in {time.time() - t0:.0f}s, kept {count}")

    # NDJSON -> parquet with a bbox per row, so later steps can read by tile quickly
    con = duckdb.connect()
    con.execute("SET memory_limit='1500MB'; INSTALL spatial; LOAD spatial;")
    for k in ("lines", "areas"):
        src, dst = RAW / "osm" / f"{k}.ndjson.gz", RAW / "osm" / f"{k}.parquet"
        extra = ", nd" if k == "lines" else ""
        con.execute(f"""COPY (
            SELECT id, t, g{extra}, ST_XMin(geom) AS xmin, ST_XMax(geom) AS xmax, ST_YMin(geom) AS ymin, ST_YMax(geom) AS ymax
            FROM (SELECT id, t, g{extra}, ST_GeomFromHEXWKB(g) AS geom
                  FROM read_json('{src}', format='newline_delimited', columns={{id: 'VARCHAR', t: 'JSON', g: 'VARCHAR'{", nd: 'BIGINT[]'" if k == "lines" else ""}}}))
            ORDER BY ymin) TO '{dst}' (FORMAT PARQUET, COMPRESSION ZSTD)""")
        log(f"osm: {dst.name} {dst.stat().st_size / 1e6:.0f} MB")
    con.execute(f"""COPY (SELECT id, t, x, y FROM read_json('{RAW / "osm" / "points.ndjson.gz"}', format='newline_delimited',
                     columns={{id: 'VARCHAR', t: 'JSON', x: 'DOUBLE', y: 'DOUBLE'}}) ORDER BY y)
                 TO '{RAW / "osm" / "points.parquet"}' (FORMAT PARQUET, COMPRESSION ZSTD)""")
    log("osm: points.parquet written")


if __name__ == "__main__":
    main()
