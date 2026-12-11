"""Illustrated trains on every line (phase 4): routes on the mapped tracks, stations, rolling stock and typical headways.

    .venv/bin/python scripts/prep_trains.py

Reads raw/prep/network_edges.ndjson.gz (scripts/prep_network.py: rail and Metro edges with absolute heights, deck kinds
and construction flags), the way tags in raw/osm/lines.parquet (service, usage) and the stations in
raw/osm/points.parquet and areas.parquet (railway=station or halt, with names). Writes public/data/trains.json:

- per line: kind, stock, headways by hour, speed, dwell, service hours, and two routes (one per direction), each a
  polyline (x, z, y in decimetres, delta coded) with the spans that run underground (hidden), and its stations as
  distances along the route (some flagged as passed without stopping).
- per stock: cars, car length and the generic livery colours (no logos or text).

Routes follow the mapped tracks. Each direction takes its own track where OSM maps one (Chennai Metro and the MRTS
are mapped one way per direction; the suburban lines have parallel tracks joined by crossovers). Where both
directions can only share one mapped track, the two routes are moved 1.15 m apart to the left of travel (India keeps left).
Height: the network's y is the ground, or the deck top on viaducts; the client adds the rail plane above it (the tile
worker draws steel 0.34 m above the deck top and 0.13 m above the ground).

Only open lines get trains. OSM tags unopened Metro Phase 2 parts as construction (they are left out), but its
Yellow Line (Line 4) ways between Vadapalani and Light House carry no construction flag until Vadapalani, so the route
stops at the open end, and the six stations between Porur Junction and Vadapalani, which are still unfinished, are
passed without stopping.

Illustrated, not timetables: the trains follow typical frequencies, and phase 8 will replace them with the real
timetables. Dwell at stations (Metro 30 s, MRTS 35 s, suburban 40 s, long distance 180 s at Central or Egmore), top
speeds (Metro 72 km/h, suburban 68, MRTS 65, long distance 86, all below the line speeds) and acceleration (0.4 to
1.0 m/s2) are illustrative values chosen for typical journey times; no dated source gives them. Sources (checked 17 to 28 November 2026; where sources disagree the choice is noted):

Chennai Metro, Lines 1 and 2 (Phase 1)
- Rolling stock: Alstom Metropolis, 4-car train sets (themetrorailguy.com Chennai Metro page: 208 coaches in 52 sets; a
  search result gives 42 sets; Wikipedia "Chennai Metro" says Alstom, read 28 Nov 2026), about 22.5 m per car (search
  result, not confirmed on the page). Livery colours are not described in any source found: a white body with a blue
  band is an illustration, to be matched to photos later.
- Headways: CMRL timetable of October 2026 (chennaimetrorail.org/wp-content/uploads/2026/10/Time-Table.pdf, via search
  results, 28 Nov 2026): peak 6 min, non-peak 7 min, extended non-peak 15 min between Central and Alandur. A second
  version of the same table reads 7, 10 and 15 min, and a news report says every 3 min at peak between Washermanpet and
  Alandur with short-loop trains. Peaks 8 to 11 and 17 to 20. First train about 5:00 and last about 23:00 are assumed:
  the timetable PDF could not be read as text and no page read states them.
Chennai Metro, Yellow Line (Line 4) Poonamallee Bypass to Vadapalani
- Opened 11 October 2026, 14.6 to 15 km, 11 stations (Wikipedia "Yellow Line (Chennai Metro)", 28 Nov 2026; Railway
  Gazette 13 Oct 2026). Six stations between Porur Junction and Vadapalani are unfinished and passed.
- Rolling stock: 36 Alstom Metropolis three-car sets, driverless-ready, run with operators until mid-2027; 67.8 m long,
  2.9 m wide (themetrorailguy.com, 8 Feb 2024; Alstom press release, October 2026). Livery colours: not described.
- Headways: every 10 min at weekday and Saturday peaks (8 to 11, 17 to 20), 15 min otherwise; first train 6:00, last
  21:00 from 23 Oct 2026 (CMRL press release P.R. No. 68/2026, 21 Oct 2026, via search results).
Chennai Suburban Railway (Southern Railway)
- 12-car rakes run on Beach to Chengalpattu, Central to Arakkonam and Central to Gummidipoondi/Sullurupeta (DT Next,
  24 June 2025). Beach to Tambaram peak headway 7 min and Tambaram to Chengalpattu 15 min (Wikipedia "South Line,
  Chennai Suburban"; another source says 10 to 15 min on Beach to Tambaram). The model runs two services over the
  Tambaram section, 15 min each at peak (so about 7 to 8 min together), 30 min each off peak.
- Livery: the ICF-built EMUs were delivered cream and brown, later modernised with a green stripe (Wikipedia
  "Chennai Suburban Railway"); refurbished rakes carry pink, blue and green class colours (Times of India via
  Swarajya; the date was not shown in the search result). The model uses a cream body with a green band and a grey roof, as an illustration.
- Car length 20.3 m over body and 3.66 m wide are ICF EMU figures used as illustration (not confirmed in a dated source).
Chennai MRTS (Beach to Velachery and St Thomas Mount)
- Nine-car EMU rakes since 2021 (Wikipedia "Chennai Mass Rapid Transit System"). Velachery to St Thomas Mount opened
  14 March 2026 (Southern Railway on X, drm_chennai; MyOMR says 15 March); 43 pairs Beach to St Thomas Mount at launch,
  Adambakkam not served (passed). First train about 4:30 to 5:00, last 22:00 to 23:00, 10 to 20 min (Moovit, mapa-metro,
  chennaites.com, undated; sources disagree, peak 12 min and off peak 20 min are used).
Long-distance rakes
- LHB coaches: red and grey livery since 2016, blue and grey since 2019 (Wikipedia "LHB coach"; body 23.54 m, 24 m over
  couplers). ICF coaches: blue (illustration; 21.3 m over body is the standard ICF length).
- Locomotive: WAP-7 20.56 m long, 3.15 m wide, 4.26 m high, 140 km/h; Royapuram shed 126, Erode 111 (Wikipedia
  "WAP-7", edited 16 Nov 2026). Its livery is not described; blue and white is an illustration.
- Egmore handles about 120 mail and express trains a day (Wikipedia "Chennai Egmore railway station", 2022). Central
  is taken at a similar level: the model runs one rake every 30 to 45 min in each direction on each main line.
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

from common import OUT, RAW, log, project

PREP = RAW / "prep"
ORIGIN = (0, 0)

# ---------------------------------------------------------------- stock (generic liveries: no logos or text)
# colours are 0xRRGGBB; body, band, roof, window glass, skirt. cab: front colour.
STOCK = {
    "metro1": dict(name="Chennai Metro Phase 1 (Alstom Metropolis, 4 cars)", cars=4, car=22.5, gap=0.4, w=2.9, h=3.9,
                   body=0xE9ECEF, band=0x2D5FA8, roof=0xB7BCC2, glass=0x23303C, skirt=0x3A3F45, cab=0xDDE3EA, doors=0xF2F4F6,
                   accel=0.9, brake=1.0, vmax=20.0),
    "metro4": dict(name="Chennai Metro Yellow Line (Alstom Metropolis, 3 cars)", cars=3, car=22.6, gap=0.4, w=2.9, h=3.9,
                   body=0xECEEF0, band=0xF2B51D, roof=0xB7BCC2, glass=0x23303C, skirt=0x3A3F45, cab=0xF2B51D, doors=0xF4F5F6,
                   accel=0.9, brake=1.0, vmax=20.0),
    "emu": dict(name="Suburban EMU (ICF, 12 cars)", cars=12, car=20.3, gap=0.7, w=3.5, h=4.0,
                body=0xE4DCC4, band=0x3D7A4A, roof=0x9AA0A4, glass=0x2A333B, skirt=0x33363A, cab=0xE4DCC4, doors=0xC9BFA3,
                accel=0.7, brake=0.8, vmax=19.0),
    "mrts": dict(name="MRTS EMU (ICF, 9 cars)", cars=9, car=20.3, gap=0.7, w=3.5, h=4.0,
                 body=0xE6E1D2, band=0x3568A8, roof=0x9AA0A4, glass=0x2A333B, skirt=0x33363A, cab=0xE6E1D2, doors=0xCBC5B4,
                 accel=0.7, brake=0.8, vmax=18.0),
    "lhb": dict(name="LHB coach", cars=1, car=23.54, gap=0.46, w=3.2, h=4.0,
                body=0xB5352F, band=0xC9CCD0, roof=0x8D9296, glass=0x252C33, skirt=0x2C2F33, cab=0xB5352F, doors=0xC9CCD0,
                accel=0.45, brake=0.6, vmax=24.0),
    "icf": dict(name="ICF coach", cars=1, car=21.3, gap=0.9, w=3.2, h=4.0,
                body=0x2F5C9E, band=0xDCE3EC, roof=0x8D9296, glass=0x252C33, skirt=0x2C2F33, cab=0x2F5C9E, doors=0xDCE3EC,
                accel=0.45, brake=0.6, vmax=24.0),
    "ld": dict(name="Long-distance rake: WAP-7 and coaches", loco="loco", kinds=["lhb", "icf"], accel=0.4, brake=0.55, vmax=24.0),
    "loco": dict(name="WAP-7 electric locomotive", cars=1, car=20.56, gap=0.5, w=3.15, h=4.26,
                 body=0x2A5D9A, band=0xE9EDF1, roof=0x7C8288, glass=0x252C33, skirt=0x2C2F33, cab=0x2A5D9A, doors=0xE9EDF1,
                 accel=0.45, brake=0.6, vmax=24.0),
}

# ---------------------------------------------------------------- headways (minutes) by hour of the day
# list of [from hour, minutes]; the last entry runs to 24. Peaks 8 to 11 and 17 to 20.
def hw(night, early, am, mid, pm, eve, late):
    return [[0, night], [5, early], [8, am], [11, mid], [17, pm], [20, eve], [22, late], [24, late]]


LINES = [
    # id, name, kind, net, stock, terminals, headways, first and last departure hours, dwell s, vmax m/s
    dict(id="metro1", name="Chennai Metro Line 1 (Blue): Wimco Nagar to Airport", kind="metro", net="metro", stock="metro1",
         a=("Wimco Nagar", (4077, -11564)), b=("Chennai International Airport", (-12096, 11111)),
         hw=hw(12, 10, 4, 5, 4, 5, 10), first=5.0, last=22.5, dwell=30, phase=0.0,
         pick=lambda e: (e["name"] or "").startswith("Chennai Metro Line 1") or (e["name"] or "") == "Chennai Metro"),
    dict(id="metro2", name="Chennai Metro Line 2 (Green): Central to St Thomas Mount", kind="metro", net="metro", stock="metro1",
         a=("Chennai Central", (377, -308)), b=("St. Thomas Mount", (-8128, 9353)),
         hw=hw(12, 10, 4, 5, 4, 5, 10), first=5.0, last=22.5, dwell=30, phase=3.0,
         pick=lambda e: (e["name"] or "").startswith("Chennai Metro Line 2"),
         allow={"Chennai Central", "Egmore", "Nehru Park", "Kilpauk", "Pachaiyappa's College", "Shenoy Nagar", "Anna Nagar East",
                "Anna Nagar Tower", "Thirumangalam", "Koyambedu", "CMBT", "Arumbakkam", "Vadapalani", "Ashok Nagar",
                "Ekkattuthangal", "Alandur", "St. Thomas Mount"}),
    dict(id="metro4", name="Chennai Metro Yellow Line (Line 4): Poonamallee Bypass to Vadapalani", kind="metro", net="metro", stock="metro4",
         a=("Poonamallee Bypass", (-20644, 3404)), b=("Vadapalani", (-6399, 3206)),
         hw=hw(15, 12, 6, 8, 6, 8, 12), first=6.0, last=20.3, dwell=30, phase=1.5,
         pick=lambda e: (e["name"] or "").startswith("Yellow Line (Elevated)") and "switch" not in (e["name"] or "")),
]


# ---------------------------------------------------------------- network
def load_edges():
    edges = []
    for line in gzip.open(PREP / "network_edges.ndjson.gz", "rt"):
        e = json.loads(line)
        if e["net"] != "road":
            edges.append(e)
    return edges


def load_tags(con):
    rows = con.execute("""SELECT id, json_extract_string(t, '$.service'), json_extract_string(t, '$.usage')
                          FROM read_parquet(?) WHERE json_extract_string(t, '$.railway') IS NOT NULL""",
                       [str(RAW / "osm" / "lines.parquet")]).fetchall()
    return {r[0]: dict(service=r[1], usage=r[2]) for r in rows}


class Graph:
    """Vertex graph over a set of edges: every edge vertex is a node, edge ends shared by OSM node id."""

    def __init__(self, edges):
        self.E = edges
        self.adj = defaultdict(list)
        self.pos = {}
        for ei, e in enumerate(edges):
            n = len(e["x"])
            for i in range(n):
                self.pos[self.key(ei, i)] = (e["x"][i], e["z"][i])
            for i in range(n - 1):
                a, b = self.key(ei, i), self.key(ei, i + 1)
                d = math.hypot(e["x"][i + 1] - e["x"][i], e["z"][i + 1] - e["z"][i])
                self.adj[a].append((b, d, ei, i))
                self.adj[b].append((a, d, ei, i))
        self.keys = list(self.pos)
        self.P = np.array([self.pos[k] for k in self.keys]) if self.keys else np.zeros((0, 2))
        # components, to keep terminals on one network
        self.comp = {}
        cid = 0
        for s in self.adj:
            if s in self.comp:
                continue
            stack = [s]
            self.comp[s] = cid
            while stack:
                u = stack.pop()
                for v, *_ in self.adj[u]:
                    if v not in self.comp:
                        self.comp[v] = cid
                        stack.append(v)
            cid += 1
        sizes = defaultdict(int)
        for c in self.comp.values():
            sizes[c] += 1
        self.big = max(sizes, key=sizes.get)
        self.compv = np.array([self.comp.get(k, -1) for k in self.keys])

    def key(self, ei, i):
        e = self.E[ei]
        if i == 0:
            return ("n", e["na"])
        if i == len(e["x"]) - 1:
            return ("n", e["nb"])
        return ("v", ei, i)

    def nearest(self, x, z, dead_end=False, radius=350.0, exclude=None, near=None, comp=None):
        d = (self.P[:, 0] - x) ** 2 + (self.P[:, 1] - z) ** 2
        d = np.where(self.compv == (self.big if comp is None else comp), d, np.inf)
        if exclude:
            # prefer a vertex that is not on the first route (another track), within `near` metres
            ex = np.array([k in exclude for k in self.keys])
            alt = np.where(ex, np.inf, d)
            if near is None or alt.min() < near ** 2:
                d = alt
        if dead_end:
            deg = np.array([len(self.adj[k]) for k in self.keys])
            dd = np.where((deg == 1) & (d < radius ** 2), d, np.inf)
            if np.isfinite(dd.min()):
                d = dd
        i = int(np.argmin(d))
        return self.keys[i], math.sqrt(d[i])

    def route(self, a, b, weight):
        """Shortest path from key a to key b; weight(ei) multiplies an edge's length. Returns [(key, via ei, i)]."""
        dist, prev = {a: 0.0}, {}
        pq = [(0.0, 0, a)]
        n = 0
        while pq:
            d, _, u = heapq.heappop(pq)
            if u == b:
                break
            if d > dist.get(u, 1e18):
                continue
            for v, w, ei, i in self.adj[u]:
                nd = d + w * weight(ei)
                if nd < dist.get(v, 1e18):
                    dist[v], prev[v] = nd, (u, ei, i)
                    n += 1
                    heapq.heappush(pq, (nd, n, v))
        if b not in dist:
            return None
        out = [(b, None, None)]
        while out[-1][0] != a:
            u, ei, i = prev[out[-1][0]]
            out[-1] = (out[-1][0], ei, i)
            out.append((u, None, None))
        return out[::-1]


def polyline(graph, path):
    """Vertex arrays from a route: x, z, ground y, deck flag per vertex, and hidden flag per segment."""
    E = graph.E
    X, Z, Y, DK, HID, WAY = [], [], [], [], [], []
    for (k, ei, i), (k0, *_) in zip(path[1:], path[:-1]):
        e = E[ei]
        a, b = graph.pos[k0], graph.pos[k]
        # which end of the edge segment i, i+1 is k0
        j0, j1 = (i, i + 1) if abs(e["x"][i] - a[0]) + abs(e["z"][i] - a[1]) < 1e-6 else (i + 1, i)
        if not X:
            X.append(e["x"][j0]); Z.append(e["z"][j0]); Y.append(e["y"][j0]); DK.append(e["deck"]); WAY.append(e["way"])
        X.append(e["x"][j1]); Z.append(e["z"][j1]); Y.append(e["y"][j1]); DK.append(e["deck"]); WAY.append(e["way"])
        HID.append(e["deck"] == "hidden")
    return np.array(X), np.array(Z), np.array(Y), DK, np.array(HID), WAY


def dp_keep(P, tol, must):
    """Douglas-Peucker on an (n, 3) polyline, keeping the indices in `must`."""
    n = len(P)
    keep = np.zeros(n, bool)
    keep[0] = keep[-1] = True
    keep[list(must)] = True
    idx = np.flatnonzero(keep)
    stack = [(a, b) for a, b in zip(idx[:-1], idx[1:])]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        p0, p1 = P[a], P[b]
        d = p1 - p0
        L2 = float(d @ d)
        q = P[a + 1:b] - p0
        if L2 < 1e-9:
            dist = np.linalg.norm(q, axis=1)
        else:
            t = np.clip((q @ d) / L2, 0, 1)
            dist = np.linalg.norm(q - t[:, None] * d, axis=1)
        m = int(np.argmax(dist))
        if dist[m] > tol:
            keep[a + 1 + m] = True
            stack += [(a, a + 1 + m), (a + 1 + m, b)]
    return np.flatnonzero(keep)


def build_route(graph, path):
    X, Z, Y, DK, HID, WAY = polyline(graph, path)
    # drop repeated points
    keep = [0]
    for i in range(1, len(X)):
        if math.hypot(X[i] - X[keep[-1]], Z[i] - Z[keep[-1]]) > 0.05:
            keep.append(i)
    # segment flags between kept points: take the flag of the segment that ends at the later point
    seg_h = [bool(HID[min(j, len(HID)) - 1]) for j in keep[1:]]
    X, Z, Y = X[keep], Z[keep], Y[keep]
    DK = [DK[i] for i in keep]
    # deck flag per vertex: rail plane above the ground (decks 0.34 m above their top, ground 0.14 m)
    deck = np.array([1 if d in ("metro", "mrts", "water", "railover", "flyover") else 0 for d in DK])
    must = [i for i in range(1, len(X) - 1) if seg_h[i - 1] != seg_h[i] or deck[i] != deck[i - 1] or deck[i] != deck[i + 1]]
    P = np.column_stack([X, Y, Z])
    kept = dp_keep(P, 0.12, must)
    # a segment is hidden if the original segment starting at its first kept vertex was
    sh = [seg_h[min(a, len(seg_h) - 1)] for a in kept[:-1]]
    return dict(x=X[kept], z=Z[kept], y=Y[kept], deck=deck[kept], hid=np.array(sh, bool))


def cumlen(r):
    return np.concatenate([[0], np.cumsum(np.hypot(np.diff(r["x"]), np.diff(r["z"])))])


def project_on(r, S, px, pz):
    """Nearest point of the route to (px, pz): distance from the route and s along it."""
    x0, z0, x1, z1 = r["x"][:-1], r["z"][:-1], r["x"][1:], r["z"][1:]
    dx, dz = x1 - x0, z1 - z0
    L2 = dx * dx + dz * dz + 1e-9
    t = np.clip(((px - x0) * dx + (pz - z0) * dz) / L2, 0, 1)
    qx, qz = x0 + t * dx, z0 + t * dz
    d = np.hypot(px - qx, pz - qz)
    i = int(np.argmin(d))
    return float(d[i]), float(S[i] + t[i] * math.sqrt(L2[i]))


# ---------------------------------------------------------------- stations
def load_stations(con):
    """(name, x, z, kind, operator) for every named railway=station or halt, points and areas; kind 'subway' for Metro."""
    out = []
    J = lambda k: f"json_extract_string(t, '$.{k}')"
    for src, cols in (("points", "x, y"), ("areas", "(xmin+xmax)/2, (ymin+ymax)/2")):
        rows = con.execute(f"""SELECT id, t, {cols} FROM read_parquet('{RAW / 'osm' / (src + '.parquet')}')
                              WHERE {J('railway')} IN ('station', 'halt')""").fetchall()
        for pid, t, lon, lat in rows:
            t = json.loads(t)
            name = t.get("name:en") or t.get("name") or ""
            name = TAMIL_ONLY.get(name, name)
            if not name.isascii() or not name:
                continue
            x, z = project(lon, lat)
            kind = "subway" if t.get("station") == "subway" else "rail"
            name = name.replace(" Metro", "").strip()
            if t.get("construction") or t.get("disused"):
                continue
            out.append(dict(name=name, x=float(x), z=float(z), kind=kind, op=t.get("operator") or "", id=pid))
    return out


# OSM names that are Tamil only
TAMIL_ONLY = {"சென்னை பூங்கா நகர்": "Chennai Park Town"}
RENAME = {"Puratchi Thalaivar Dr. M. G. Ramachandran Central": "Chennai Central", "Central": "Chennai Central",
          "Chennai Central High Speed Railway station": None, "Chennai Suburban Terminal (Moore Market Complex)": None,
          "Chengalpatttu Junction": "Chengalpattu Junction", "Gummidipundi": "Gummidipoondi", "Kanchipuram East": None,
          "Perambur Carriage Works": None, "Perambur Loco Works": None, "Pattabiram Military Siding": None,
          "Saint Thomas Mount": "St Thomas Mount", "St. Thomas Mount MRTS": "St Thomas Mount", "Wimco Nagar Depot": None,
          "Madhavaram Depot": None, "Madhavaram Milk Colony": None, "Tambaram Sanatorium": "Tambaram Sanatorium",
          "Anavardikhanpettai": "Anavardikhanpettai", "Chennai Park Town": "Chennai Park"}
# stations that exist in OSM but are not open to passengers in November 2026: the trains pass them
NOT_OPEN = {"Alapakkam", "Karambakkam", "Valasaravakkam", "Alwarthirunagar", "Virugambakkam South", "Saligramam", "Adambakkam"}
# Phase 2 stations beyond the open end and the Madhavaram to Sholinganallur line: not on any route we run


def stations_along(route, S, stations, kind, maxd, skip_names=()):
    """Stations within maxd of the route, in order along it, one per 90 m."""
    found = []
    for st in stations:
        if st["kind"] != kind:
            continue
        nm = RENAME.get(st["name"], st["name"])
        if nm is None:
            continue
        d, s = project_on(route, S, st["x"], st["z"])
        if d <= maxd:
            found.append((s, d, nm, st))
    found.sort(key=lambda f: f[0])
    out = []
    for s, d, nm, st in found:
        if out and (nm == out[-1]["n"] or abs(s - out[-1]["s"]) < 90):
            if d < out[-1]["_d"]:
                out[-1] = dict(n=nm, s=s, _d=d)
            continue
        out.append(dict(n=nm, s=s, _d=d))
    for o in out:
        o["skip"] = int(o["n"] in NOT_OPEN)
    return out


# ---------------------------------------------------------------- rail lines (suburban, MRTS, long distance)
# coordinates are world metres (x east, z south) of the terminal stations; dead=True snaps to the nearest track end
SUB_HW = hw(30, 20, 15, 30, 15, 20, 30)


def lines_rail():
    sub = dict(kind="suburban", net="rail", stock="emu", dwell=40, first=4.0, last=23.2, mode="sub")
    return [
        dict(sub, id="sub_beach_tambaram", name="Suburban: Chennai Beach to Tambaram", a=("Chennai Beach", (2232, -1372), True),
             b=("Tambaram", (-16686, 16906), False), hw=SUB_HW, phase=0.0),
        dict(sub, id="sub_beach_chengalpattu", name="Suburban: Chennai Beach to Chengalpattu", a=("Chennai Beach", (2232, -1372), True),
             b=("Chengalpattu Junction", (-31694, 42546), False), hw=SUB_HW, phase=7.0),
        dict(sub, id="sub_central_tiruvallur", name="Suburban: Chennai Central to Tiruvallur", a=("Chennai Central", (479, -402), True),
             b=("Tiruvallur", (-38918, -4239), False), hw=hw(24, 20, 12, 24, 12, 20, 24), phase=2.0),
        dict(sub, id="sub_central_arakkonam", name="Suburban: Chennai Central to Arakkonam", a=("Chennai Central", (479, -402), True),
             b=("Arakkonam Junction", (-65829, -495), False), hw=hw(40, 30, 20, 40, 20, 30, 40), phase=8.0),
        dict(sub, id="sub_central_gummidipoondi", name="Suburban: Chennai Central to Gummidipoondi", a=("Chennai Central", (479, -402), True),
             b=("Gummidipoondi", (-15886, -36624), False), hw=hw(40, 30, 20, 40, 20, 30, 40), phase=5.0),
        dict(kind="mrts", net="rail", stock="mrts", dwell=35, first=4.5, last=22.7, mode="mrts", id="mrts_beach_stm",
             name="MRTS: Chennai Beach to St Thomas Mount (via Velachery)", a=("Chennai Beach", (2232, -1372), True),
             b=("St Thomas Mount", (-7873, 9252), False), hw=hw(20, 20, 12, 20, 12, 20, 20), phase=4.0),
        # long-distance rakes: they stop only at Central or Egmore and run on through the frame
        dict(kind="long", net="rail", stock="ld", dwell=180, first=0.0, last=24.0, mode="ld", id="ld_north",
             name="Long distance: Central to the north (Gummidipoondi, Gudur)", a=("Chennai Central", (479, -402), True),
             b=("Arambakkam", (-21129, -50276), False), hw=hw(60, 45, 40, 45, 40, 45, 60), phase=11.0),
        dict(kind="long", net="rail", stock="ld", dwell=180, first=0.0, last=24.0, mode="ld", id="ld_west",
             name="Long distance: Central to the west (Arakkonam, Katpadi)", a=("Chennai Central", (479, -402), True),
             b=("Sholinghur", (-85106, 6815), False), hw=hw(60, 40, 30, 40, 30, 40, 60), phase=6.0),
        dict(kind="long", net="rail", stock="ld", dwell=180, first=0.0, last=24.0, mode="ld", id="ld_renigunta",
             name="Long distance: Central to Renigunta and Tirupati", a=("Chennai Central", (479, -402), True),
             b=("Pudi", (-82451, -52813), False), hw=hw(75, 60, 45, 60, 45, 60, 75), phase=17.0),
        dict(kind="long", net="rail", stock="ld", dwell=180, first=0.0, last=24.0, mode="ld", id="ld_south",
             name="Long distance: Egmore to the south (Tambaram, Villupuram)", a=("Chennai Egmore", (-1195, 155), True),
             b=("Pakkam", (-45949, 67761), False), hw=hw(50, 35, 25, 35, 25, 35, 50), phase=3.0),
    ]


# coaches in each long-distance rake (LHB rakes run 22, ICF 18 to 24; one length per line keeps the stops fixed)
RAKE = {"ld_north": 20, "ld_west": 22, "ld_renigunta": 18, "ld_south": 21}


def is_mrts(e):
    return (e["name"] or "").upper().startswith("MRTS") or e["deck"] == "mrts"


def rail_graph(edges, tags):
    ok = []
    for e in edges:
        if e["net"] != "rail" or e["cons"]:
            continue
        t = tags.get(e["way"], {})
        if t.get("service") not in (None, "crossover"):
            continue
        if e["name"] in ("ICF", "Chennai Port Trust", "EID Parry", "Pattabiram - Military Siding", "chengalpattu - kancheepuram"):
            continue
        ok.append(e)
    return Graph(ok)


def metro_graph(edges, tags, pick):
    ok = [e for e in edges if e["net"] == "metro" and not e["cons"] and pick(e) and tags.get(e["way"], {}).get("service") is None]
    return Graph(ok)


def lateral(a, b, off=1.15, share=2.2):
    """Where two routes run on the same track (within `share` m), move each to the left of its travel by `off`."""
    import shapely
    la = shapely.LineString(np.column_stack([a["x"], a["z"]]))
    lb = shapely.LineString(np.column_stack([b["x"], b["z"]]))
    out = []
    for r, other in ((a, lb), (b, la)):
        d = shapely.distance(shapely.points(np.column_stack([r["x"], r["z"]])), other)
        f = np.clip((share + 1.0 - d) / 1.0, 0.0, 1.0)  # 1 where the routes share a track, 0 once 3.2 m apart
        dx = np.gradient(r["x"]); dz = np.gradient(r["z"])
        n = np.hypot(dx, dz) + 1e-9
        r["x"] = r["x"] + off * f * dz / n
        r["z"] = r["z"] - off * f * dx / n
        out.append(float((f > 0.5).mean()))
    return out


def reverse(r):
    """The same track travelled the other way."""
    return dict(x=r["x"][::-1], z=r["z"][::-1], y=r["y"][::-1], deck=r["deck"][::-1], hid=r["hid"][::-1])


def left_score(r1, r2):
    """Positive where r2 runs mostly to the left of r1's travel (parallel stretches only, 2.5 to 20 m apart)."""
    import shapely
    pts = shapely.points(np.column_stack([r1["x"], r1["z"]]))
    sl = shapely.shortest_line(pts, shapely.LineString(np.column_stack([r2["x"], r2["z"]])))
    c = shapely.get_coordinates(sl).reshape(-1, 2, 2)
    w = c[:, 1, :] - c[:, 0, :]
    d = np.hypot(w[:, 0], w[:, 1])
    dx, dz = np.gradient(r1["x"]), np.gradient(r1["z"])
    n = np.hypot(dx, dz) + 1e-9
    side = (w[:, 0] * dz - w[:, 1] * dx) / n  # left normal of travel is (dz, -dx)
    m = (d > 2.5) & (d < 20)
    return float(np.sign(side[m]).sum()), int(m.sum())


def one_line(line, edges, tags, stations, rail_g, metro_cache):
    ta, tb = line["a"], line["b"]
    if line["net"] == "metro":
        g = metro_cache.setdefault(line["id"], metro_graph(edges, tags, line["pick"]))
        wt = lambda ei: 1.0
        sizes = defaultdict(int)
        for c in g.comp.values():
            sizes[c] += 1
        comps = sorted(sizes, key=lambda c: -sizes[c])
        runs = []
        for c in comps[:2]:
            ka, _ = g.nearest(*ta[1], dead_end=True, comp=c)
            kb, _ = g.nearest(*tb[1], dead_end=True, comp=c)
            runs.append(g.route(ka, kb, wt))
    else:
        g = rail_g
        if line["mode"] == "mrts":
            wt = lambda ei: 0.8 if is_mrts(g.E[ei]) else 4.0
        else:
            wt = lambda ei: 6.0 if is_mrts(g.E[ei]) else 1.0
        dead_a = bool(ta[2]) if len(ta) > 2 else False
        dead_b = bool(tb[2]) if len(tb) > 2 else False
        ka, _ = g.nearest(*ta[1], dead_end=dead_a)
        kb, _ = g.nearest(*tb[1], dead_end=dead_b)
        p1 = g.route(ka, kb, wt)
        if not p1:
            raise SystemExit(f"{line['id']}: no route")
        used = {g.E[ei]["way"] for _, ei, _ in p1 if ei is not None}
        taken = {k for k, _, _ in p1}
        # the other direction starts and ends at the same terminal vertices and takes another track in between where
        # one is mapped; where that costs a long detour (single track, or a track only mapped in part) it shares the
        # first route, and the two are moved apart afterwards
        p2 = g.route(ka, kb, lambda ei: wt(ei) * (6.0 if g.E[ei]["way"] in used else 1.0))
        L = lambda p: sum(math.hypot(*np.subtract(g.pos[a[0]], g.pos[b[0]])) for a, b in zip(p[:-1], p[1:]))
        if not p2 or L(p2) > 1.12 * L(p1) + 600:
            p2 = p1
        runs = [p1, p2]
    if not runs[0] or len(runs) < 2 or not runs[1]:
        raise SystemExit(f"{line['id']}: no route on both tracks")
    r1, r2 = build_route(g, runs[0]), build_route(g, runs[1])
    # trains keep left: the track to the left of a to b travel carries the up trains
    score, n = left_score(r1, r2)
    if score > 0:
        r1, r2 = r2, r1
    up, dn = r1, reverse(r2)
    shared = lateral(up, dn)
    return up, dn, shared, (score, n)


def encode(route):
    """Compact polyline: x, z, y in decimetres, delta coded."""
    def deltas(v):
        q = np.round(np.asarray(v) * 10).astype(int)
        return [int(q[0])] + [int(d) for d in np.diff(q)]
    return dict(x=deltas(route["x"]), z=deltas(route["z"]), y=deltas(route["y"]))


def hidden_spans(route, S):
    spans, cur = [], None
    for i, h in enumerate(route["hid"]):
        if h and cur is None:
            cur = [float(S[i]), float(S[i + 1])]
        elif h:
            cur[1] = float(S[i + 1])
        elif cur is not None:
            spans.append([round(cur[0], 1), round(cur[1], 1)])
            cur = None
    if cur is not None:
        spans.append([round(cur[0], 1), round(cur[1], 1)])
    return spans


def deck_spans(route, S):
    """Spans where the track is on a deck (the rail plane is higher above the ground)."""
    spans, cur = [], None
    for i in range(len(route["x"]) - 1):
        d = route["deck"][i] and route["deck"][i + 1]
        if d and cur is None:
            cur = [float(S[i]), float(S[i + 1])]
        elif d:
            cur[1] = float(S[i + 1])
        elif cur is not None:
            spans.append([round(cur[0], 1), round(cur[1], 1)])
            cur = None
    if cur is not None:
        spans.append([round(cur[0], 1), round(cur[1], 1)])
    return spans


def main():
    t0 = time.time()
    con = duckdb.connect()
    edges = load_edges()
    tags = load_tags(con)
    stations = load_stations(con)
    log(f"trains: {len(edges):,} rail and Metro edges, {len(stations)} named stations")
    rail_g = rail_graph(edges, tags)
    metro_cache = {}
    out_lines, report = [], []
    for line in LINES + lines_rail():
        up, dn, shared, snaps = one_line(line, edges, tags, stations, rail_g, metro_cache)
        routes = []
        for dname, r, other_a, other_b in (("up", up, line["a"][0], line["b"][0]), ("down", dn, line["b"][0], line["a"][0])):
            S = cumlen(r)
            sk = "subway" if line["net"] == "metro" else "rail"
            if line["kind"] == "long":
                # only the Central or Egmore end is a stop; the rest runs through the frame
                st = [dict(n=line["a"][0], s=0.0 if dname == "up" else float(S[-1]), skip=0)]
            else:
                st = stations_along(r, S, stations, sk, 120)
                if line.get("allow"):
                    st = [x for x in st if x["n"] in line["allow"] or x["n"] in NOT_OPEN]
                # the two terminals are always stops, at the ends of the route (the buffers or the line's last track)
                if line["net"] != "metro":
                    st = [x for x in st if x["n"] not in (other_a, other_b)]
                    st = [dict(n=other_a, s=0.0, skip=0)] + st + [dict(n=other_b, s=float(S[-1]), skip=0)]
            hid = [h for h in hidden_spans(r, S) if line["net"] == "metro" or h[1] - h[0] >= 60]
            routes.append(dict(dir=dname, **{"from": other_a, "to": other_b}, len=round(float(S[-1]), 1),
                               hide=hid, deck=deck_spans(r, S),
                               stops=[dict(n=x["n"], s=round(x["s"], 1), skip=x["skip"]) for x in st], **encode(r)))
        stock = STOCK[line["stock"]]
        cars = stock.get("cars") or RAKE.get(line["id"], 20)
        colours = {k: stock[k] for k in ("body", "band", "roof") if k in stock} or {k: STOCK["lhb"][k] for k in ("body", "band", "roof")}
        out_lines.append(dict(id=line["id"], name=line["name"], kind=line["kind"], stock=line["stock"], cars=cars,
                              vmax=stock["vmax"], colours=colours, hw=line["hw"],
                              first=line["first"], last=line["last"], dwell=line["dwell"], phase=line["phase"], routes=routes))
        report.append((line["id"], [r["len"] for r in routes], [sum(1 for s in r["stops"] if not s["skip"]) for r in routes],
                       [len(r["stops"]) for r in routes], [round(len(r["x"])) for r in routes], shared, snaps))
    for row in report:
        log("trains: " + " ".join(str(v) for v in row))
    doc = dict(version=1, built=time.strftime("%Y-%m-%d"), note="Illustrated trains at typical frequencies, not timetables. "
               "See the docstring of scripts/prep_trains.py for sources.", stock=STOCK, lines=out_lines)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "trains.json").write_text(json.dumps(doc, separators=(",", ":")))
    log(f"trains: wrote trains.json ({(OUT / 'trains.json').stat().st_size / 1e3:.0f} kB, {time.time() - t0:.0f}s)")


if __name__ == "__main__":
    main()
