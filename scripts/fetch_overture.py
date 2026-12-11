"""Overture Maps buildings for the CMA box, read from the public S3 bucket with DuckDB.

    .venv/bin/python scripts/fetch_overture.py

Output: raw/overture/buildings-<release>.parquet (about 3.2 million rows): id, source dataset and
record id, height, floors, class and lon/lat WKB geometry with its bbox.
"""
from __future__ import annotations

import re
import time
import urllib.request

import duckdb

from common import CMA_BBOX, MARGIN_DEG, RAW, USER_AGENT, log

BUCKET = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com"


def latest_release() -> str:
    req = urllib.request.Request(f"{BUCKET}/?list-type=2&prefix=release/&delimiter=/", headers={"User-Agent": USER_AGENT})
    xml = urllib.request.urlopen(req, timeout=60).read().decode()
    rel = sorted(re.findall(r"<Prefix>release/([^<]+)/</Prefix>", xml))
    if not rel:
        raise SystemExit(f"Could not list Overture releases at {BUCKET}")
    return rel[-1]


def main():
    release = latest_release()
    out = RAW / "overture" / f"buildings-{release}.parquet"
    if out.exists():
        log(f"overture: cached {out.name}")
        return
    out.parent.mkdir(parents=True, exist_ok=True)
    m = MARGIN_DEG
    s, w, n, e = CMA_BBOX["south"] - m, CMA_BBOX["west"] - m, CMA_BBOX["north"] + m, CMA_BBOX["east"] + m
    con = duckdb.connect()
    con.execute("SET memory_limit='1500MB'; SET threads=4; INSTALL spatial; LOAD spatial; INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2';")
    src = f"s3://overturemaps-us-west-2/release/{release}/theme=buildings/type=building/*"
    t0 = time.time()
    log(f"overture: reading release {release} for the CMA box")
    con.execute(f"""COPY (
        SELECT id, sources[1].dataset AS ds, sources[1].record_id AS rid, height, num_floors, class, subtype,
               ST_AsWKB(geometry) AS wkb, bbox.xmin AS xmin, bbox.xmax AS xmax, bbox.ymin AS ymin, bbox.ymax AS ymax
        FROM read_parquet('{src}', hive_partitioning=1)
        WHERE bbox.xmin <= {e} AND bbox.xmax >= {w} AND bbox.ymin <= {n} AND bbox.ymax >= {s}
        ORDER BY ymin
    ) TO '{out.with_suffix(".part")}' (FORMAT PARQUET, COMPRESSION ZSTD)""")
    out.with_suffix(".part").rename(out)
    rows = con.execute(f"SELECT ds, count(*) FROM read_parquet('{out}') GROUP BY 1 ORDER BY 2 DESC").fetchall()
    log(f"overture: {sum(r[1] for r in rows):,} buildings in {time.time() - t0:.0f}s -> {out.name} ({out.stat().st_size / 1e6:.0f} MB) {rows}")


if __name__ == "__main__":
    main()
