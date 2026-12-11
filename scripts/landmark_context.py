"""Dump the mapped context around each landmark that still needs a model -> raw/lm/<key>.json.

    .venv/bin/python scripts/landmark_context.py [key ...]

For each site: the landmark record from index.json, every OSM area, line and point in the site
(plus a margin), every building from prep/buildings.parquet with its height and source, and the
terrain range. Modelling briefs are written from these files, and models read the geometry they
need from the `features` field that build_tiles.py adds to each record.
"""
from __future__ import annotations

import json
import sys

import numpy as np
import shapely

from common import RAW, log
from tiles_common import OUT, Block, Context, load_buildings

KEEP = ("name", "name:en", "building", "amenity", "man_made", "natural", "water", "leisure", "landuse", "historic", "tourism",
        "height", "building:levels", "roof:shape", "roof:levels", "min_height", "tower:type", "religion", "layer", "aeroway",
        "railway", "highway", "barrier", "bridge", "covered", "crane:type", "ref", "seamark:type", "industrial", "shelter",
        "public_transport", "operator", "building:part", "ele", "wall", "material", "colour", "building:colour", "roof:colour")
# zone margin per site (metres beyond the footprint); points get a radius
MARGIN = {"chennai_airport": 60, "chennai_port": 80, "kamarajar_port": 2600, "gandhi_mandapam": 220, "arjunas_penance": 120,
          "egmore_station": 60, "vedagiriswarar_temple": 700}


def tags_of(t):
    return {k: v for k, v in t.items() if k in KEEP or k.startswith("name:ta")}


def ring_xy(geom, tol=0.3):
    g = geom.simplify(tol, preserve_topology=True)
    if g.geom_type == "MultiPolygon":
        g = max(g.geoms, key=lambda p: p.area)
    if g.geom_type != "Polygon":
        return []
    return [round(float(v), 1) for v in np.asarray(g.exterior.coords)[:-1].ravel()]


def site_geom(rec):
    rings = rec.get("parts") or ([rec["ring"]] if rec.get("ring") else [])
    if rings:
        polys = [shapely.Polygon(np.asarray(r).reshape(-1, 2)) for r in rings]
        return shapely.union_all([p.buffer(0) for p in polys])
    return shapely.Point(rec["x"], rec["z"])


def dump(ctx, rec):
    key = rec["key"]
    site = site_geom(rec)
    m = MARGIN.get(key, 40 if site.geom_type != "Point" else 150)
    zone = site.buffer(m)
    x0, z0, x1, z1 = zone.bounds
    blk = Block(ctx, x0, z0, x1, z1, margin=0)
    shapely.prepare(zone)
    areas, lines, points = [], [], []
    for a in blk.areas:
        g = a["geom"]
        if not zone.intersects(g):
            continue
        inside = round(float(g.intersection(site).area / max(g.area, 1e-6)), 2) if site.geom_type != "Point" else None
        c = g.representative_point()
        areas.append(dict(id=a["id"], tags=tags_of(a["tags"]), area=round(g.area), x=round(c.x, 1), z=round(c.y, 1),
                          inside=inside, ring=ring_xy(g) if g.area < 400000 else []))
    for w in blk.lines:
        g = w.get("_geom")
        if g is None or not zone.intersects(g):
            continue
        t = tags_of(w["tags"])
        if not t:
            continue
        cc = np.asarray(g.simplify(0.5).coords)
        lines.append(dict(id=f"w{w['id']}", tags=t, length=round(g.length, 1), pts=[round(float(v), 1) for v in cc.ravel()]))
    for nid, t in blk.idx.node_tags.items():
        x, z = blk.idx._xz[nid]
        if not zone.contains(shapely.Point(x, z)):
            continue
        tt = tags_of(t)
        if tt:
            points.append(dict(id=f"n{nid}", tags=tt, x=round(x, 1), z=round(z, 1)))
    blds = []
    for r in load_buildings(ctx, x0, z0, x1, z1):
        oid, fs, cls, hs, h, minh, x, z, area, ln, wd, ang = r[:12]
        if not zone.contains(shapely.Point(x, z)):
            continue
        blds.append(dict(id=oid, src=fs, cls=cls, hsrc=hs, h=round(float(h), 1), minh=round(float(minh or 0), 1), x=round(x, 1), z=round(z, 1),
                         area=round(area), len=round(ln, 1), wid=round(wd, 1), ang=round(ang, 3), in_site=bool(site.contains(shapely.Point(x, z)))))
    ys = [ctx.terrain_at(x, z) for x in np.linspace(x0, x1, 25) for z in np.linspace(z0, z1, 25)]
    out = dict(record=rec, margin=m, zone_bounds=[round(v, 1) for v in (x0, z0, x1, z1)],
               terrain=dict(min=round(float(min(ys)), 1), max=round(float(max(ys)), 1), at_centre=rec.get("ground")),
               areas=sorted(areas, key=lambda a: -a["area"]), lines=lines, points=points, buildings=sorted(blds, key=lambda b: -b["area"]))
    return out


def main():
    want = set(sys.argv[1:])
    ctx = Context()
    index = json.loads((OUT / "index.json").read_text())
    dst = RAW / "lm"
    dst.mkdir(parents=True, exist_ok=True)
    for rec in index["landmarks"]:
        if rec.get("model") or rec["key"] == "marina_beach" or (want and rec["key"] not in want):
            continue
        out = dump(ctx, rec)
        (dst / f"{rec['key']}.json").write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")))
        named = [a["tags"].get("name") for a in out["areas"] if a["tags"].get("name")]
        log(f"{rec['key']}: {len(out['areas'])} areas, {len(out['lines'])} lines, {len(out['points'])} points, "
            f"{len(out['buildings'])} buildings, terrain {out['terrain']['min']}..{out['terrain']['max']} m; named: {named[:8]}")


if __name__ == "__main__":
    main()
