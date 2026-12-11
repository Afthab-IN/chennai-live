"""Place, station and water labels for the whole model -> public/data/labels.json.

    .venv/bin/python scripts/build_labels.py

Every label carries its ground height from the terrain, so it can sit at the right place before
any tile has loaded. Each kind shows from a zoom range (metres per pixel), so the region view
names towns and the close view names neighbourhoods and stations.
"""
from __future__ import annotations

import json
import re

import numpy as np
import shapely

from common import RAW, log, project
from tiles_common import OUT, Block, Context, to_local

TAMIL = re.compile(r"[஀-௿]")
# place kind -> (priority, shown up to this many metres per pixel)
PLACE = {"city": (100, 400), "town": (90, 70), "suburb": (72, 11), "quarter": (60, 3.4), "neighbourhood": (55, 3.0),
         "village": (50, 9), "locality": (40, 2.4), "hamlet": (35, 2.0)}


def names(t):
    en = t.get("name:en") or t.get("name") or ""
    ta = t.get("name:ta") or ""
    if TAMIL.search(en) and not ta:
        ta, en = en, t.get("name:en", "")
    if not en and ta:
        en = ta
    return en.strip(), ta.strip()


def main():
    ctx = Context()
    con = ctx.con
    land = ctx.land
    out = {"places": [], "stations": [], "water": []}
    for oid, t, lon, lat in con.execute(f"SELECT id, t, x, y FROM read_parquet('{RAW / 'osm' / 'points.parquet'}')").fetchall():
        tags = json.loads(t)
        x, z = (float(v) for v in project(lon, lat))
        if not land.contains(shapely.Point(x, z)):
            continue
        en, ta = names(tags)
        if not en:
            continue
        y = round(float(ctx.terrain_at(x, z)), 1)
        k = tags.get("place")
        if k in PLACE:
            pri, mx = PLACE[k]
            pop = 0
            try:
                pop = int(str(tags.get("population", "0")).replace(",", "").split()[0])
            except ValueError:
                pass
            if k == "town" and pop > 200000:
                pri, mx = 95, 200
            out["places"].append(dict(n=en, ta=ta, x=round(x, 1), z=round(z, 1), y=y, k=k, p=pri, mx=mx))
        elif tags.get("railway") == "station" or (tags.get("public_transport") == "station" and tags.get("train") == "yes"):
            metro = tags.get("station") == "subway" or "metro" in en.lower() or tags.get("subway") == "yes"
            out["stations"].append(dict(n=en, ta=ta, x=round(x, 1), z=round(z, 1), y=y, k="metro" if metro else "rail",
                                        p=48 if not metro else 44, mx=2.6 if not metro else 1.8))
    # lakes, reservoirs and rivers
    rows = con.execute(f"""SELECT id, t, g FROM read_parquet('{RAW / 'osm' / 'areas.parquet'}')
        WHERE (json_extract_string(t, '$.natural') = 'water' OR json_extract_string(t, '$.landuse') = 'reservoir')
          AND json_extract_string(t, '$.name') IS NOT NULL""").fetchall()
    seen = set()
    for oid, t, g in rows:
        tags = json.loads(t)
        en, ta = names(tags)
        geom = to_local(shapely.from_wkb(bytes.fromhex(g)))
        if not geom.is_valid:
            geom = shapely.make_valid(geom)
        a = geom.area
        if a < 20000 or not land.intersects(geom):
            continue
        p = geom.representative_point()
        mx = 60 if a > 5e6 else 20 if a > 1e6 else 6 if a > 2e5 else 2.2
        out["water"].append(dict(n=en, ta=ta, x=round(p.x, 1), z=round(p.y, 1), y=round(float(ctx.terrain_at(p.x, p.y)), 1),
                                 k="lake", p=45 + min(30, int(a / 1e6 * 3)), mx=mx))
        seen.add(en)
    rows = con.execute(f"""SELECT t, g FROM read_parquet('{RAW / 'osm' / 'lines.parquet'}')
        WHERE json_extract_string(t, '$.waterway') IN ('river', 'canal') AND json_extract_string(t, '$.name') IS NOT NULL""").fetchall()
    rivers = {}
    for t, g in rows:
        tags = json.loads(t)
        en, ta = names(tags)
        line = to_local(shapely.from_wkb(bytes.fromhex(g))).intersection(land)
        if line.is_empty:
            continue
        rivers.setdefault((en, ta), []).append(line)
    for (en, ta), parts in rivers.items():
        merged = shapely.line_merge(shapely.union_all(parts))
        segs = [merged] if merged.geom_type == "LineString" else [q for q in getattr(merged, "geoms", []) if q.geom_type == "LineString"]
        total = sum(s.length for s in segs)
        if total < 1500:
            continue
        for s in sorted(segs, key=lambda q: -q.length)[:2]:
            n = max(1, int(s.length // 9000))
            for i in range(n):
                c = s.interpolate(s.length * (i + 0.5) / n)
                out["water"].append(dict(n=en, ta=ta, x=round(c.x, 1), z=round(c.y, 1), y=round(float(ctx.terrain_at(c.x, c.y)), 1),
                                         k="river", p=40 + min(25, int(total / 4000)), mx=30 if total > 30000 else 9))
    # the sea, offshore from Chennai and from Mamallapuram
    for lon, lat in ((80.36, 13.06), (80.28, 12.62)):
        x, z = project(lon, lat)
        out["water"].append(dict(n="Bay of Bengal", ta="வங்காள விரிகுடா", x=round(float(x), 1), z=round(float(z), 1), y=0, k="sea", p=80, mx=999))
    (OUT / "labels.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
    log(f"labels: {len(out['places'])} places, {len(out['stations'])} stations, {len(out['water'])} water "
        f"-> labels.json ({(OUT / 'labels.json').stat().st_size / 1e3:.0f} kB)")


if __name__ == "__main__":
    main()
