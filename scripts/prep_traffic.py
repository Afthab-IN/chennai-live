"""Traffic network for the client (phase 4): the main roads, cut into 4 km unit files.

    .venv/bin/python scripts/prep_traffic.py

Reads raw/prep/network_edges.ndjson.gz and network_nodes.ndjson.gz (scripts/prep_network.py) and writes
public/data/net/<ux>_<uz>.json.gz plus public/data/net/index.json. Each unit file holds the motorway, trunk, primary
and secondary roads and their links (flyovers included, with their deck heights) that cross that 4 km unit:

    o: [x, z] the unit's origin (its centre), which every coordinate below is relative to
    e: [id, a, b, class, lanes each way, oneway (1 forward only, -1 backward only, 0 both), speed m/s, deck,
        [x, y, z, x, y, z, ...]]
    n: [id, x, z, signal] for every node those edges touch

Edges that cross a unit border appear in each unit they touch; ids are global, so the client keeps one copy. The
traffic itself is illustrated (phase 4): lanes are tagged or estimated, signal timings are estimated.
"""
from __future__ import annotations

import gzip
import json
import math
from collections import defaultdict

from common import log
from tiles_common import LEVELS, OUT, PREP

MAIN = {"motorway": 0, "trunk": 1, "primary": 2, "secondary": 3, "motorway_link": 4, "trunk_link": 4,
        "primary_link": 4, "secondary_link": 4}
UNIT = LEVELS[1]["size"]


def main():
    edges, used = [], set()
    with gzip.open(PREP / "network_edges.ndjson.gz", "rt") as f:
        for line in f:
            e = json.loads(line)
            if e["net"] != "road" or e["cls"] not in MAIN or e["cons"] or e["deck"] == "hidden":
                continue
            edges.append(e)
            used.update((e["na"], e["nb"]))
    nodes = {}
    with gzip.open(PREP / "network_nodes.ndjson.gz", "rt") as f:
        for line in f:
            n = json.loads(line)
            if n["net"] == "road" and n["id"] in used:
                nodes[n["id"]] = n
    units = defaultdict(list)
    for i, e in enumerate(edges):
        e["eid"] = i
        xs, zs = e["x"], e["z"]
        u0, u1 = math.floor(min(xs) / UNIT), math.floor(max(xs) / UNIT)
        v0, v1 = math.floor(min(zs) / UNIT), math.floor(max(zs) / UNIT)
        for ux in range(u0, u1 + 1):
            for uz in range(v0, v1 + 1):
                units[(ux, uz)].append(e)
    out = OUT / "net"
    out.mkdir(parents=True, exist_ok=True)
    total = 0
    for (ux, uz), es in units.items():
        ox, oz = (ux + 0.5) * UNIT, (uz + 0.5) * UNIT
        rows, ns = [], {}
        for e in es:
            pts = []
            for x, y, z in zip(e["x"], e["y"], e["z"]):
                pts += [round(x - ox, 1), round(y, 2), round(z - oz, 1)]
            deck = 1 if e["deck"] not in (None, "hidden") and max(e["off"]) >= 1.0 else 0
            rows.append([e["eid"], e["na"], e["nb"], MAIN[e["cls"]], int(e["lanes"]), e["oneway"],
                         round(e["speed"] / 3.6, 1), deck, pts])
            for nid in (e["na"], e["nb"]):
                if nid not in ns and nid in nodes:
                    n = nodes[nid]
                    ns[nid] = [nid, round(n["x"] - ox, 1), round(n["z"] - oz, 1), int(n["signal"])]
        data = json.dumps(dict(o=[ox, oz], e=rows, n=list(ns.values())), separators=(",", ":")).encode()
        gz = gzip.compress(data, compresslevel=9, mtime=0)
        (out / f"{ux}_{uz}.json.gz").write_bytes(gz)
        total += len(gz)
    (out / "index.json").write_text(json.dumps(dict(unit=UNIT, units=sorted([list(k) for k in units]))))
    sig = sum(1 for n in nodes.values() if n["signal"])
    log(f"traffic: {len(edges):,} main-road edges, {len(nodes):,} nodes ({sig} signals), {len(units)} units, "
        f"{total / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
