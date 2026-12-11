"""Type of every building, for the facade shader (phase 4): raw/prep/building_types.parquet (id, type, x, z).

    .venv/bin/python scripts/prep_building_types.py

Reads raw/prep/buildings.parquet (read only), OSM tags from raw/buildings.parquet, and raw/osm areas and points.
`type` is the tile class code (see lib_buildings.TYPE_NAMES): house 1, flats 2, shops 3, shed 4, civic 5,
temple 6, hut 11, office 12, mall 13, school 14, hospital 15, hotel 16 (7 to 10 keep their old meaning).

Order of evidence, strongest first:
  1. the building's own OSM tags (building, amenity, shop, office, tourism, healthcare, industrial)
  2. an OSM point inside the footprint (a hospital, school, hotel, temple, supermarket or IT office node)
  3. a mapped area the building stands in (school, college, hospital, hotel, mall, small temple plot)
  4. its height, footprint size, shape and the land use around it (lib_buildings.geometry_type)
Hotels and malls come only from 1 to 3. Streams by latitude band; a few hundred MB of RAM.
"""
from __future__ import annotations

import gzip
import json
import re
import time
from collections import Counter

import duckdb
import numpy as np
import shapely
from shapely.strtree import STRtree

from common import RAW, log, project
from lib_buildings import (CLS, TYPE_HOSPITAL, TYPE_HOTEL, TYPE_MALL, TYPE_NAMES, TYPE_SCHOOL, _KEEP_OLD, geometry_type, tag_type)

PREP = RAW / "prep"
BAND = 1500.0  # metres of z per pass
IT_NAME = re.compile(r"tech ?park|it park|infotech|software park|tidel|cyber|it/ites|\bites\b|techno ?park|info ?park|it city|it hub|it corridor", re.I)
KEYS = ("building", "amenity", "shop", "office", "tourism", "healthcare", "industrial", "man_made", "religion", "historic", "leisure", "landuse", "name")


def local(wkbs):
    g = shapely.from_wkb([bytes.fromhex(w) for w in wkbs])
    return shapely.transform(g, lambda a: np.column_stack(project(a[:, 0], a[:, 1])))


def load_context(con):
    """Mapped areas that say something about the buildings inside them, one STRtree per kind."""
    rows = con.execute(f"""SELECT t::VARCHAR, g FROM read_parquet('{RAW / "osm" / "areas.parquet"}')
        WHERE json_extract_string(t, '$.building') IS NULL AND (
          json_extract_string(t, '$.landuse') IN ('residential','apartments','commercial','retail','industrial','depot','garages','education','school','college','university','hospital','religious')
          OR json_extract_string(t, '$.amenity') IN ('school','college','university','kindergarten','hospital','place_of_worship')
          OR json_extract_string(t, '$.healthcare') = 'hospital'
          OR json_extract_string(t, '$.tourism') IN ('hotel','guest_house','hostel','motel','resort')
          OR json_extract_string(t, '$.shop') IN ('mall','department_store')
          OR json_extract_string(t, '$.office') = 'it' OR json_extract_string(t, '$.industrial') IS NOT NULL
          OR json_extract_string(t, '$.man_made') = 'works')""").fetchall()
    geoms = local([r[1] for r in rows])
    kinds: dict[str, list] = {k: [] for k in ("school", "hospital", "worship", "hotel", "mall", "it", "com", "ind", "res")}
    for (tj, _), g in zip(rows, geoms):
        t = json.loads(tj)
        if g is None or g.is_empty:
            continue
        lu, am, name = t.get("landuse", ""), t.get("amenity", ""), t.get("name", "") or ""
        if am in ("school", "college", "university", "kindergarten") or lu in ("education", "school", "college", "university"):
            kinds["school"].append(g)
        if am == "hospital" or t.get("healthcare") == "hospital" or lu == "hospital":
            kinds["hospital"].append(g)
        if (am == "place_of_worship" or lu == "religious") and g.area < 2500:
            kinds["worship"].append(g)
        if t.get("tourism") in ("hotel", "guest_house", "hostel", "motel", "resort"):
            kinds["hotel"].append(g)
        if t.get("shop") in ("mall", "department_store"):
            kinds["mall"].append(g)
        if t.get("office") == "it" or (IT_NAME.search(name) and lu in ("commercial", "retail", "construction", "")) \
                or (re.search(r"\bsez\b", name, re.I) and lu == "commercial"):
            kinds["it"].append(g)
        if lu in ("commercial", "retail"):
            kinds["com"].append(g)
        if lu in ("industrial", "depot", "garages") or t.get("industrial") or t.get("man_made") == "works":
            kinds["ind"].append(g)
        if lu in ("residential", "apartments"):
            kinds["res"].append(g)
    out = {}
    for k, gl in kinds.items():
        gl = shapely.make_valid(np.array(gl, dtype=object)) if gl else np.array([], dtype=object)
        out[k] = (STRtree(gl), len(gl)) if len(gl) else (None, 0)
        log(f"types: context {k}: {len(gl)} areas")
    return out


def load_points(con):
    rows = con.execute(f"""SELECT t::VARCHAR, x, y FROM read_parquet('{RAW / "osm" / "points.parquet"}')
        WHERE json_extract_string(t, '$.amenity') IN ('hospital','school','college','university','kindergarten','place_of_worship')
           OR json_extract_string(t, '$.healthcare') = 'hospital'
           OR json_extract_string(t, '$.tourism') IN ('hotel','guest_house','hostel','motel','resort')
           OR json_extract_string(t, '$.shop') IN ('mall','department_store','supermarket')
           OR json_extract_string(t, '$.office') IN ('it','company','research','telecommunication')""").fetchall()
    x, z = project(np.array([r[1] for r in rows]), np.array([r[2] for r in rows]))
    tags = [{k: v for k, v in json.loads(r[0]).items() if k in KEYS} for r in rows]
    return shapely.points(x, z), tags


def main():
    t0 = time.time()
    con = duckdb.connect()
    con.execute("SET memory_limit='900MB'; SET threads=4;")
    ctx = load_context(con)
    pts, ptags = load_points(con)
    log(f"types: {len(ptags)} point tags")
    osm_tags = {}
    for oid, t in con.execute(f"SELECT id, t::VARCHAR FROM read_parquet('{RAW / 'buildings.parquet'}') WHERE src = 'osm'").fetchall():
        d = json.loads(t)
        osm_tags[oid] = {k: v for k, v in d.items() if k in KEYS or k == "heritage"}
    log(f"types: {len(osm_tags)} OSM tag sets ({time.time() - t0:.0f}s)")
    bpq = PREP / "buildings.parquet"
    z0, z1 = con.execute(f"SELECT min(z), max(z) FROM read_parquet('{bpq}')").fetchone()
    part = PREP / "building_types.ndjson.gz"
    out = gzip.open(part, "wt", encoding="utf-8", compresslevel=3)
    stats, why = Counter(), Counter()
    n_all = 0
    for lo in np.arange(np.floor(z0), z1 + BAND, BAND):
        rows = con.execute(f"""SELECT id, fs, cls, h, x, z, area, len, wid, g FROM read_parquet('{bpq}')
            WHERE z >= {lo} AND z < {lo + BAND}""").fetchall()
        if not rows:
            continue
        n = len(rows)
        geoms = shapely.from_wkb([bytes.fromhex(r[9]) for r in rows])
        cen = shapely.points(np.array([r[4] for r in rows]), np.array([r[5] for r in rows]))
        flag = {}
        for k, (tree, cnt) in ctx.items():
            m = np.zeros(n, bool)
            if tree is not None:
                m[tree.query(cen, predicate="within")[0]] = True
            flag[k] = m
        # OSM points inside a footprint
        poi = np.full(n, -1, int)
        sel = np.flatnonzero((shapely.get_y(pts) >= lo - 5) & (shapely.get_y(pts) < lo + BAND + 5))
        if len(sel):
            btree = STRtree(geoms)
            pi, bi = btree.query(pts[sel], predicate="within")
            for p, b in zip(pi, bi):
                poi[b] = sel[p]
        for i, (oid, fs, old, h, x, z, area, ln, wd, _) in enumerate(rows):
            t = osm_tags.get(oid)
            res = None
            src = "geometry"
            if t is not None:
                res = tag_type(t, area, h)
                if res is not None:
                    src = "osm tags"
                elif old in _KEEP_OLD or old == 5:
                    res, src = old, "osm tags"
            if res is None and poi[i] >= 0:
                res = tag_type(ptags[poi[i]], area, h)
                if res is not None:
                    src = "osm point"
            if res is None and old not in _KEEP_OLD and old != 5:
                if flag["school"][i] and area >= 120:
                    res = TYPE_SCHOOL
                elif flag["hospital"][i] and area >= 200:
                    res = TYPE_HOSPITAL
                elif flag["worship"][i]:
                    res = CLS["religious"]
                elif flag["hotel"][i] and area >= 150 and h >= 6:
                    res = TYPE_HOTEL
                elif flag["mall"][i] and area >= 300:
                    res = TYPE_MALL
                if res is not None:
                    src = "osm area"
            if res is None:
                zone = "it" if flag["it"][i] else "ind" if flag["ind"][i] else "com" if flag["com"][i] else "res"
                res = geometry_type(zone, area, h, ln, wd)
                src = f"geometry:{zone}"
            out.write(json.dumps({"id": oid, "type": int(res), "x": x, "z": z}) + "\n")
            stats[TYPE_NAMES[int(res)]] += 1
            why[src] += 1
        n_all += n
        if int(lo / BAND) % 10 == 0:
            log(f"types: z {lo:.0f}: {n_all} done ({time.time() - t0:.0f}s)")
    out.close()
    final = PREP / "building_types.parquet"
    con.execute(f"""COPY (SELECT * FROM read_json('{part}', format='newline_delimited',
        columns={{id: 'VARCHAR', type: 'UTINYINT', x: 'DOUBLE', z: 'DOUBLE'}}) ORDER BY z)
        TO '{final}' (FORMAT PARQUET, COMPRESSION ZSTD, ROW_GROUP_SIZE 20000)""")
    part.unlink()
    (PREP / "building_types.stats.json").write_text(json.dumps({"types": dict(stats), "evidence": dict(why)}, indent=2))
    log(f"types: {n_all} -> {final} in {time.time() - t0:.0f}s")
    log(f"types: {dict(stats.most_common())}")
    log(f"types: evidence {dict(why.most_common())}")


if __name__ == "__main__":
    main()
