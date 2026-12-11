"""Beach life (phase 4, illustrated): places for people, stalls and fishing boats on the coast.

    .venv/bin/python scripts/prep_beach.py

Reads the mapped beaches (natural=beach), the coastline and the named places from raw/osm, and the terrain, and
writes public/data/beach.json:

    people: [x, z, y, weight, ...]  candidate spots on the sand, more on the busy beaches (Marina, Elliot's)
    stalls: [x, z, y, angle, ...]   along the landward edge of the busy beaches, facing the sea
    boats:  [x, z, y, angle, kind, ...]  hauled up on the sand by the coastal fishing hamlets (kuppams within 700 m
            of the coastline), bows to the sea; kind 0 fibre boat (vallam), 1 log catamaran (kattumaram)

The client picks how many to show by the hour (evening crowds, morning walkers, boats out at sea at dawn). Nothing
here is surveyed: positions are illustrated within the mapped beaches.
"""
from __future__ import annotations

import json
import math

import duckdb
import numpy as np
import shapely
from shapely.ops import unary_union

from common import RAW, log, project
from tiles_common import OUT, PREP

# how busy each mapped beach is in the evening (by name; unnamed beaches 0.15)
BUSY = {"marina beach": 1.0, "elliots beach": 0.8, "santhome beach": 0.45, "kovalam beach": 0.35, "neelangarai beach": 0.3,
        "valmiki nagar beach": 0.3}
# fishing hamlets: OSM places with these words within 700 m of the coastline (kuppams and pattinams, plus the fishing
# villages OSM names otherwise: Chinna Neelankarai, Srinivasapuram, Kovalam Point, Ennore, Pulicat)
FISHING_WORDS = ("kuppam", "pattinam", "meenava", "neelankarai", "srinivasapuram", "kovalam point", "ennore", "pulicat")


def local(g):
    c = shapely.get_coordinates(g)
    x, z = project(c[:, 0], c[:, 1])
    return shapely.set_coordinates(g, np.column_stack([x, z]))


def main():
    rng = np.random.default_rng(20261117)
    con = duckdb.connect()
    J = lambda k: f"json_extract_string(t, '$.{k}')"
    ter = np.load(PREP / "terrain.npy", mmap_mode="r")
    tm = json.loads((PREP / "terrain.json").read_text())

    def ground(x, z):
        fx = (np.asarray(x, float) - tm["x0"]) / tm["step"]
        fz = (np.asarray(z, float) - tm["z0"]) / tm["step"]
        ix = np.clip(np.floor(fx).astype(int), 0, tm["cols"] - 2)
        iz = np.clip(np.floor(fz).astype(int), 0, tm["rows"] - 2)
        ax, az = np.clip(fx - ix, 0, 1), np.clip(fz - iz, 0, 1)
        return (ter[iz, ix] * (1 - ax) * (1 - az) + ter[iz, ix + 1] * ax * (1 - az)
                + ter[iz + 1, ix] * (1 - ax) * az + ter[iz + 1, ix + 1] * ax * az)

    coast = unary_union([local(shapely.from_wkb(bytes.fromhex(g))) for (g,) in con.execute(
        f"SELECT g FROM read_parquet('{RAW / 'osm' / 'lines.parquet'}') WHERE {J('natural')} = 'coastline'").fetchall()])
    shapely.prepare(coast)
    beaches = []
    for name, g in con.execute(f"""SELECT {J('name')}, g FROM read_parquet('{RAW / 'osm' / 'areas.parquet'}')
                                  WHERE {J('natural')} = 'beach'""").fetchall():
        bg = local(shapely.from_wkb(bytes.fromhex(g))).buffer(0)
        if bg.is_empty or bg.area < 2000:
            continue
        beaches.append(((name or "").strip(), bg))

    people, stalls, boats = [], [], []
    for name, bg in beaches:
        busy = BUSY.get(name.lower(), 0.15)
        # people: one candidate spot per 90 m2 of sand on the busiest beach, fewer elsewhere, none in the surf
        n = int(bg.area / 90 * busy)
        if n:
            x0, z0, x1, z1 = bg.bounds
            dry = bg.difference(coast.buffer(6))
            shapely.prepare(dry)
            xs = rng.uniform(x0, x1, n * 3)
            zs = rng.uniform(z0, z1, n * 3)
            keep = shapely.contains_xy(dry, xs, zs)
            xs, zs = xs[keep][:n], zs[keep][:n]
            ys = ground(xs, zs)
            # more people near the water's edge and near the promenade, fewer in the middle of a wide beach
            d = shapely.distance(coast, shapely.points(np.column_stack([xs, zs])))
            w = np.clip(1.15 - d / max(80.0, float(d.max()) if len(d) else 80.0), 0.3, 1.0) * busy
            for x, z, y, ww in zip(xs, zs, ys, w):
                people += [round(float(x), 1), round(float(z), 1), round(float(y), 2), round(float(ww), 2)]
        # stalls: every 11 m along the landward edge of the busy beaches, a few metres onto the sand
        if busy >= 0.3:
            edge = bg.exterior
            L = edge.length
            for s in np.arange(0, L, 11.0):
                p = edge.interpolate(s)
                if coast.distance(p) < 60:
                    continue  # the seaward side
                q = edge.interpolate(min(L, s + 2.0))
                ex, ez = q.x - p.x, q.y - p.y
                el = math.hypot(ex, ez) or 1.0
                # inward normal: towards the sea
                nx, nz = -ez / el, ex / el
                c = coast.interpolate(coast.project(p))
                if (c.x - p.x) * nx + (c.y - p.y) * nz < 0:
                    nx, nz = -nx, -nz
                if rng.random() > 0.55 * busy + 0.2:
                    continue
                sx, sz = p.x + nx * 4.0, p.y + nz * 4.0
                stalls += [round(sx, 1), round(sz, 1), round(float(ground(sx, sz)), 2), round(math.atan2(nz, nx), 3)]
    # fishing hamlets: kuppams and pattinams within 700 m of the coastline
    hamlets = []
    for name, lon, lat in con.execute(f"""SELECT {J('name')}, x, y FROM read_parquet('{RAW / 'osm' / 'points.parquet'}')
                                         WHERE ({J('place')} IN ('village', 'hamlet', 'neighbourhood', 'locality', 'suburb', 'isolated_dwelling', 'town')
                                                OR {J('natural')} = 'beach' OR {J('name')} IN ('Chinna Neelankarai', 'Ennore'))
                                           AND {J('name')} IS NOT NULL""").fetchall():
        low = name.lower()
        if not any(w in low for w in FISHING_WORDS) or "port" in low or "station" in low:
            continue
        x, z = project(lon, lat)
        p = shapely.Point(float(x), float(z))
        if coast.distance(p) <= 700 and all(p.distance(q) > 400 for _, q in hamlets):
            hamlets.append((name, p))
    for name, p in hamlets:
        c = coast.interpolate(coast.project(p))
        # the coast's direction at that point, and the way to the sea
        s0 = coast.project(c)
        a, b = coast.interpolate(max(0.0, s0 - 20)), coast.interpolate(s0 + 20)
        tx, tz = b.x - a.x, b.y - a.y
        tl = math.hypot(tx, tz) or 1.0
        tx, tz = tx / tl, tz / tl
        sx, sz = c.x - p.x, c.y - p.y
        sl = math.hypot(sx, sz) or 1.0
        sx, sz = sx / sl, sz / sl  # land to sea
        count = int(rng.integers(8, 22))
        for k in range(count):
            along = rng.normal(0, 70)
            back = rng.uniform(14, 38)
            bx, bz = c.x + tx * along - sx * back, c.y + tz * along - sz * back
            ang = math.atan2(sz, sx) + rng.normal(0, 0.12)
            kind = 0 if rng.random() < 0.8 else 1
            boats += [round(bx, 1), round(bz, 1), round(float(ground(bx, bz)), 2), round(ang, 3), kind]
    out = dict(people=people, stalls=stalls, boats=boats, hamlets=[h[0] for h in hamlets])
    (OUT / "beach.json").write_text(json.dumps(out, separators=(",", ":")))
    log(f"beach: {len(beaches)} beaches, {len(people) // 4:,} people spots, {len(stalls) // 4} stalls, {len(boats) // 5} boats "
        f"at {len(hamlets)} fishing hamlets -> beach.json ({len(json.dumps(out)) / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
