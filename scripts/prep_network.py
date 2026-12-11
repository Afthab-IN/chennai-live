"""City-wide road and rail network (phase 4): edges split at junctions, with lanes, direction, speed and deck heights.

    .venv/bin/python scripts/prep_network.py

Reads raw/osm/lines.parquet (every way keeps its node ids, so ways that share a node meet there), points.parquet
(signals, crossings) and the terrain grid, and writes raw/prep/network_edges.ndjson.gz and network_nodes.ndjson.gz:

- edges: a piece of a way between two junctions. Network (road, rail, metro), class, name and ref, lanes per
  direction (from the tag, otherwise estimated from the class and flagged), direction, speed, layer, deck kind,
  construction, width, and per vertex x, z, the absolute height y and the deck offset above the terrain.
- nodes: junctions and every deck vertex, with degree, signal, crossing and roundabout flags.

Decks, solved along each chain of bridge ways from its nearest at-grade point:
- road flyovers and road-over-rail bridges 6.5 m per layer, with ramps no steeper than 5.5%;
- road and rail bridges over water 1.4 m above the line between their banks (no dip into the river);
- the MRTS 11 m and Metro viaducts 13 m (Chennai Metro is tagged railway=subway), a Metro line crossing over another
  9 m more per layer above 3, ramps 3%;
- underground Metro and tunnels are kept for the network but flagged hidden.
"""
from __future__ import annotations

import gzip
import heapq
import json
import math
import time
from collections import defaultdict

import duckdb
import numpy as np
import shapely
from shapely.strtree import STRtree

from common import RAW, log, project
from geo import parse_float
from lib_network import ROAD, road_width

PREP = RAW / "prep"
LINES = RAW / "osm" / "lines.parquet"
POINTS = RAW / "osm" / "points.parquet"
AREAS = RAW / "osm" / "areas.parquet"

DRIVE = [k for k, (g, _) in ROAD.items() if g in ("major", "minor", "service") and k != "track"]
RAILS = ("rail", "subway", "light_rail", "narrow_gauge", "monorail")
# lanes per direction when untagged, by class: (one-way, two-way)
LANES = {"motorway": (3, 3), "trunk": (3, 2), "primary": (2, 2), "secondary": (2, 1), "tertiary": (2, 1),
         "motorway_link": (1, 1), "trunk_link": (1, 1), "primary_link": (1, 1), "secondary_link": (1, 1),
         "tertiary_link": (1, 1), "busway": (1, 1), "unclassified": (1, 1), "residential": (1, 1),
         "living_street": (1, 1), "road": (1, 1), "service": (1, 1)}
SPEED = {"motorway": 80, "trunk": 60, "primary": 50, "secondary": 40, "tertiary": 35, "unclassified": 30,
         "residential": 25, "living_street": 15, "road": 30, "service": 15, "busway": 40,
         "rail": 70, "subway": 60, "light_rail": 50, "narrow_gauge": 30, "monorail": 50}
# works under construction whose spans are up by November 2026: Metro Phase 2 elevated lines (piers and all U-girders
# done on the Line 3 and Line 5 elevated packages; CMRL, July to October 2026) and the Teynampet to Saidapet flyover
# (2.3 of 3.1 km built; News Today, 6 October 2026). Other works (the Port to Maduravoyal double-decker at about 22%)
# show piers only.
DECKED_WORKS = ("line 3", "line 5", "yellow line", "teynampet", "steel flyover")
# bridges a landmark model draws itself: Napier Bridge's road stays flat (the model's arches sit on the draped road),
# and the airport model builds the Airport Flyover with its own piers
OWN_DECKS = {"w24888589", "w28295242", "w1552376771"}
DECK = {"flyover": (6.5, 0.055), "water": (1.4, 0.08), "mrts": (11.0, 0.03), "metro": (13.0, 0.03), "railover": (7.0, 0.03)}


class Terrain:
    def __init__(self):
        self.h = np.load(PREP / "terrain.npy", mmap_mode="r")
        self.m = json.loads((PREP / "terrain.json").read_text())

    def at(self, x, z):
        m = self.m
        fx = (np.asarray(x, float) - m["x0"]) / m["step"]
        fz = (np.asarray(z, float) - m["z0"]) / m["step"]
        ix = np.clip(np.floor(fx).astype(int), 0, m["cols"] - 2)
        iz = np.clip(np.floor(fz).astype(int), 0, m["rows"] - 2)
        ax, az = np.clip(fx - ix, 0, 1), np.clip(fz - iz, 0, 1)
        h = self.h
        return (h[iz, ix] * (1 - ax) * (1 - az) + h[iz, ix + 1] * ax * (1 - az)
                + h[iz + 1, ix] * (1 - ax) * az + h[iz + 1, ix + 1] * ax * az)


def layer_of(t: dict) -> int:
    v = parse_float(t.get("layer"))
    return int(v) if v is not None else 0


def is_bridge(t: dict) -> bool:
    return t.get("bridge") not in (None, "no")


def load_ways(con):
    J = lambda k: f"json_extract_string(t, '$.{k}')"
    drive = ",".join(f"'{k}'" for k in DRIVE)
    rails = ",".join(f"'{k}'" for k in RAILS)
    rows = con.execute(f"""
        SELECT id, t, g, nd FROM read_parquet('{LINES}')
        WHERE ({J('highway')} IN ({drive}) OR ({J('highway')} = 'construction' AND {J('construction')} IN ({drive}))
               OR {J('railway')} IN ({rails}) OR ({J('railway')} = 'construction' AND {J('construction')} IN ({rails})))
          AND coalesce({J('area')}, 'no') <> 'yes'
    """).fetchall()
    ways = []
    for wid, t, g, nd in rows:
        t = json.loads(t)
        if "proposed" in (t.get("name") or "").lower():
            continue  # a line only proposed but tagged as under construction (Metro Line 6 to Pattabiram)
        geom = shapely.from_wkb(bytes.fromhex(g))
        c = np.asarray(geom.coords)
        if len(c) != len(nd) or len(c) < 2:
            continue
        x, z = project(c[:, 0], c[:, 1])
        hw, rw = t.get("highway"), t.get("railway")
        cons = hw == "construction" or rw == "construction"
        cls = t.get("construction") if cons else (hw or rw)
        if hw:
            net = "road"
        elif cls == "subway":
            net = "metro"
        else:
            net = "rail"
        ways.append(dict(id=wid, t=t, net=net, cls=cls, cons=cons, nd=[int(n) for n in nd],
                         x=np.asarray(x, float), z=np.asarray(z, float)))
    return ways


def water_index(con):
    """Rivers, canals and water areas, to tell bridges over water from flyovers."""
    J = lambda k: f"json_extract_string(t, '$.{k}')"
    geoms = []
    for (g,) in con.execute(f"""SELECT g FROM read_parquet('{LINES}')
                               WHERE {J('waterway')} IN ('river', 'canal', 'stream', 'drain')""").fetchall():
        geoms.append(shapely.from_wkb(bytes.fromhex(g)))
    for (g,) in con.execute(f"""SELECT g FROM read_parquet('{AREAS}')
                               WHERE {J('natural')} = 'water' OR {J('waterway')} = 'riverbank' OR {J('water')} IS NOT NULL""").fetchall():
        geoms.append(shapely.from_wkb(bytes.fromhex(g)))
    out = []
    for g in geoms:
        try:
            c = shapely.get_coordinates(g)
            x, z = project(c[:, 0], c[:, 1])
            out.append(shapely.set_coordinates(g, np.column_stack([x, z])))
        except Exception:
            continue
    return out, STRtree(out)


def deck_kind(w, water, wtree, rail_lines):
    """None for at-grade, 'hidden' for tunnels and underground Metro, or a DECK key."""
    t, layer = w["t"], layer_of(w["t"])
    if t.get("tunnel") not in (None, "no") or layer < 0:
        return "hidden" if w["net"] == "metro" or t.get("tunnel") not in (None, "no") else None
    if not (is_bridge(t) or layer >= 1):
        return None
    line = shapely.LineString(np.column_stack([w["x"], w["z"]]))
    length = line.length
    over_water = any(water[i].intersects(line) for i in wtree.query(line))
    if w["net"] == "metro":
        return "metro"
    if w["net"] == "rail":
        if (t.get("name") or "").upper().startswith("MRTS") or layer >= 2:
            return "mrts"
        return "water" if over_water or length < 120 else "railover"
    # roads: a short bridge over water sits just above its banks; anything else is a flyover or a road-over-rail bridge
    if over_water and length < 600 and layer <= 1:
        return "water"
    if not is_bridge(t) and layer >= 1 and length < 60:
        return None  # a stray layer tag on a short piece of road
    return "flyover"


def main():
    t0 = time.time()
    con = duckdb.connect()
    con.execute("SET memory_limit='1500MB'; SET threads=2;")
    ter = Terrain()
    ways = load_ways(con)
    log(f"network: {len(ways):,} ways ({sum(w['net'] == 'road' for w in ways):,} road, "
        f"{sum(w['net'] == 'rail' for w in ways):,} rail, {sum(w['net'] == 'metro' for w in ways):,} metro)")
    water, wtree = water_index(con)
    rail_lines = None

    # points: signals, crossings
    J = lambda k: f"json_extract_string(t, '$.{k}')"
    signals, crossings = set(), set()
    for pid, hw in con.execute(f"""SELECT id, {J('highway')} FROM read_parquet('{POINTS}')
                                  WHERE {J('highway')} IN ('traffic_signals', 'crossing')""").fetchall():
        (signals if hw == "traffic_signals" else crossings).add(int(pid[1:]))

    # node positions and use counts per network
    xz = {}
    uses = defaultdict(int)
    for w in ways:
        for i, n in enumerate(w["nd"]):
            xz[n] = (w["x"][i], w["z"][i])
        for n in set(w["nd"]):
            uses[(w["net"], n)] += 1
        for n in (w["nd"][0], w["nd"][-1]):
            uses[(w["net"], n)] += 1  # ends always split
    roundabout = set()
    for w in ways:
        if w["t"].get("junction") in ("roundabout", "circular"):
            roundabout.update(w["nd"])

    # decks: kind per way, then offsets by distance from the nearest at-grade point along the bridge chains
    for w in ways:
        w["deck"] = None if w["id"] in OWN_DECKS else deck_kind(w, water, wtree, rail_lines)
    target = defaultdict(float)  # (net, node) -> deck height wanted there
    grade_of = {}
    at_grade = set()
    adj = defaultdict(list)
    for w in ways:
        net, dk = w["net"], w["deck"]
        if dk in DECK:
            h, gr = DECK[dk]
            if dk == "flyover":
                h *= max(1, layer_of(w["t"]))
            elif dk == "metro" and layer_of(w["t"]) > 3:
                h += 9.0 * (layer_of(w["t"]) - 3)  # Phase 2 lines crossing over Line 2 (Vadapalani)
            for n in w["nd"]:
                key = (net, n)
                if h > target[key]:
                    target[key], grade_of[key] = h, gr
            for i in range(len(w["nd"]) - 1):
                a, b = (net, w["nd"][i]), (net, w["nd"][i + 1])
                d = math.hypot(w["x"][i + 1] - w["x"][i], w["z"][i + 1] - w["z"][i])
                adj[a].append((b, d))
                adj[b].append((a, d))
        else:
            for n in w["nd"]:
                at_grade.add((net, n))
    # sources: the ends of deck ways that meet an at-grade way of the same network, or dangle. A road touching the
    # middle of a deck (a mapping slip) must not pull it down to the ground.
    deck_ends = set()
    for w in ways:
        if w["deck"] in DECK:
            deck_ends.update({(w["net"], w["nd"][0]), (w["net"], w["nd"][-1])})
    dist = {}
    pq = []
    for key in adj:
        if key in deck_ends and (key in at_grade or len(adj[key]) == 1):
            dist[key] = 0.0
            pq.append((0.0, key))
    heapq.heapify(pq)
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist.get(u, 1e18):
            continue
        for v, w_ in adj[u]:
            nd_ = d + w_
            if nd_ < dist.get(v, 1e18):
                dist[v] = nd_
                heapq.heappush(pq, (nd_, v))
    offset = {}
    for key, h in target.items():
        gr = grade_of[key]
        d = dist.get(key, h / gr)
        offset[key] = h * min(1.0, d / (h / gr))

    # edges: split each way at its junctions
    edges, nodes = [], {}
    def node_rec(net, n):
        if (net, n) not in nodes:
            x, z = xz[n]
            nodes[(net, n)] = dict(id=n, net=net, x=round(float(x), 2), z=round(float(z), 2), deg=0,
                                   signal=n in signals, crossing=n in crossings, roundabout=n in roundabout)
        return nodes[(net, n)]

    n_est = 0
    for w in ways:
        t, net, cls = w["t"], w["net"], w["cls"]
        nd, x, z = w["nd"], w["x"], w["z"]
        ground = ter.at(x, z)
        # deck base: the terrain, but never below the line between the way's ends (no dip into a river)
        if w["deck"] in DECK:
            s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(z)))])
            line = ground[0] + (ground[-1] - ground[0]) * (s / max(s[-1], 1e-6))
            base = np.maximum(ground, line)
            off = np.array([offset.get((net, n), 0.0) for n in nd])
        else:
            base, off = ground, np.zeros(len(nd))
        y = base + off
        oneway = 0
        if net == "road":
            ow = t.get("oneway")
            oneway = 1 if ow in ("yes", "1", "true") or t.get("junction") in ("roundabout", "circular") \
                or cls in ("motorway",) and ow != "no" else -1 if ow == "-1" else 0
            lanes_tag = parse_float(t.get("lanes"))
            if lanes_tag and 1 <= lanes_tag <= 12:
                per_dir = lanes_tag if oneway else max(1.0, math.ceil(lanes_tag / 2))
                est = False
            else:
                per_dir = float(LANES.get(cls, (1, 1))[0 if oneway else 1])
                est = True
                n_est += 1
            width = road_width(dict(t, highway=cls if cls in ROAD else "residential"))
        else:
            per_dir, est, width = 1.0, False, 3.2 if net == "metro" else 3.0
            tracks = parse_float(t.get("tracks"))
            if tracks and tracks >= 2:
                width = 3.0 * tracks + 1.0
        speed = parse_float((t.get("maxspeed") or "").split()[0] if t.get("maxspeed") else None) or SPEED.get(cls, 30)
        cuts = [0] + [i for i in range(1, len(nd) - 1) if uses[(net, nd[i])] >= 2] + [len(nd) - 1]
        for a, b in zip(cuts[:-1], cuts[1:]):
            if b <= a:
                continue
            na, nb = node_rec(net, nd[a]), node_rec(net, nd[b])
            na["deg"] += 1
            nb["deg"] += 1
            sl = slice(a, b + 1)
            edges.append(dict(
                way=w["id"], net=net, cls=cls, name=t.get("name"), ref=t.get("ref"),
                lanes=per_dir, lanes_est=est, oneway=oneway, speed=round(float(speed), 1), layer=layer_of(t),
                deck=w["deck"], cons=w["cons"], width=round(float(width), 2), na=nd[a], nb=nd[b],
                x=[round(float(v), 2) for v in x[sl]], z=[round(float(v), 2) for v in z[sl]],
                y=[round(float(v), 2) for v in y[sl]], off=[round(float(v), 2) for v in off[sl]]))
    PREP.mkdir(parents=True, exist_ok=True)
    with gzip.open(PREP / "network_edges.ndjson.gz", "wt") as f:
        for e in edges:
            f.write(json.dumps(e, separators=(",", ":")) + "\n")
    with gzip.open(PREP / "network_nodes.ndjson.gz", "wt") as f:
        for n in nodes.values():
            f.write(json.dumps(n, separators=(",", ":")) + "\n")
    # the decks alone, small enough for every tile worker to load: way ids to keep off the flat road and rail
    # layers, and each deck piece with its kind (1 road flyover, 2 road bridge over water, 3 rail over a road,
    # 4 rail bridge over water, 5 MRTS, 6 Metro), construction flag, width, lanes and vertices
    code = {("road", "flyover"): 1, ("road", "water"): 2, ("rail", "railover"): 3, ("rail", "water"): 4,
            ("rail", "mrts"): 5, ("metro", "metro"): 6, ("rail", "flyover"): 3}
    # c: 0 open, 1 under construction with piers only, 2 under construction with its spans up (no marks or track)
    def cons_level(e):
        if not e["cons"]:
            return 0
        return 2 if any(k in (e["name"] or "").lower() for k in DECKED_WORKS) else 1
    decks = [dict(k=code.get((e["net"], e["deck"]), 1), c=cons_level(e), w=e["width"], l=e["lanes"], o=e["oneway"],
                  way=int(e["way"][1:]), x=e["x"], z=e["z"], y=e["y"], off=e["off"]) for e in edges if e["deck"] in DECK]
    deck_ways = sorted({int(e["way"][1:]) for e in edges if e["deck"] in DECK})
    with gzip.open(PREP / "network_decks.json.gz", "wt") as f:
        json.dump(dict(ways=deck_ways, edges=decks), f, separators=(",", ":"))
    log(f"network: {len(decks):,} deck pieces on {len(deck_ways):,} ways -> network_decks.json.gz")
    kinds = defaultdict(int)
    for e in edges:
        kinds[(e["net"], e["deck"] or "grade", "cons" if e["cons"] else "open")] += 1
    log(f"network: {len(edges):,} edges, {len(nodes):,} nodes, {sum(n['signal'] for n in nodes.values())} signals on the "
        f"network, lanes estimated on {n_est:,} road ways ({time.time() - t0:.0f}s)")
    for k in sorted(kinds, key=lambda k: -kinds[k])[:16]:
        log(f"  {k}: {kinds[k]:,}")


if __name__ == "__main__":
    main()
