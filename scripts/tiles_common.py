"""Shared pieces of the tile builder: levels, loading OSM and buildings for a block, packing."""
from __future__ import annotations

import gzip
import json
import math
from pathlib import Path

import duckdb
import numpy as np
import shapely
from shapely.strtree import STRtree

from common import RAW, project, unproject
from geo import OsmIndex, clean_polygon

# level -> tile size (m), coordinate quantum (m per int16 step), terrain grid (step m, cells per side),
# coast distance field (step m, metres per u8 unit)
LEVELS = {
    0: dict(size=1000.0, quant=0.125, ter=(25.0, 40), sdf=(8.0, 1.5)),
    1: dict(size=4000.0, quant=0.5, ter=(100.0, 40), sdf=(32.0, 6.0)),
    2: dict(size=16000.0, quant=2.0, ter=(125.0, 128), sdf=(128.0, 24.0)),
    3: dict(size=64000.0, quant=8.0, ter=(500.0, 128), sdf=(512.0, 96.0)),
}
HQ = 0.02  # metres per int16 step for heights (terrain, bases): +/-655 m
OUT = Path(__file__).resolve().parent.parent / "public" / "data"
PREP = RAW / "prep"


def tile_box(level: int, tx: int, tz: int):
    s = LEVELS[level]["size"]
    return (tx * s, tz * s, (tx + 1) * s, (tz + 1) * s)


def tile_center(level: int, tx: int, tz: int):
    x0, z0, x1, z1 = tile_box(level, tx, tz)
    return (x0 + x1) / 2, (z0 + z1) / 2


def tiles_over(level: int, bounds) -> list[tuple[int, int]]:
    s = LEVELS[level]["size"]
    x0, z0, x1, z1 = bounds
    return [(tx, tz) for tz in range(math.floor(z0 / s), math.floor(z1 / s) + 1)
            for tx in range(math.floor(x0 / s), math.floor(x1 / s) + 1)]


def lonlat_bbox(x0, z0, x1, z1, margin=0.0):
    lon, lat = unproject(np.array([x0, x1, x0, x1]) + np.array([-margin, margin, -margin, margin]),
                         np.array([z0, z0, z1, z1]) + np.array([-margin, -margin, margin, margin]))
    return float(lon.min()), float(lat.min()), float(lon.max()), float(lat.max())


def to_local(g):
    return shapely.transform(g, lambda a: np.column_stack(project(a[:, 0], a[:, 1])))


class Context:
    """Read-only inputs every tile needs (one per worker process)."""

    def __init__(self):
        self.land = shapely.from_wkb((PREP / "land.wkb").read_bytes())
        self.sea = shapely.from_wkb((PREP / "sea.wkb").read_bytes())
        self.outline = shapely.union_all([self.land, self.sea])
        for g in (self.land, self.sea, self.outline):
            shapely.prepare(g)
        self.ter = np.load(PREP / "terrain.npy", mmap_mode="r")
        self.ter_meta = json.loads((PREP / "terrain.json").read_text())
        self.con = duckdb.connect()
        self.con.execute("SET memory_limit='900MB'; SET threads=2;")
        # coastline segments for the distance fields
        rows = self.con.execute(f"""SELECT g FROM read_parquet('{RAW / "osm" / "lines.parquet"}')
                                    WHERE json_extract_string(t, '$.natural') = 'coastline'""").fetchall()
        segs = []
        for (g,) in rows:
            c = np.asarray(to_local(shapely.from_wkb(bytes.fromhex(g))).coords)
            segs.extend(shapely.LineString(s) for s in zip(c[:-1], c[1:]))
        self.coast_segs = segs
        self.coast_tree = STRtree(segs)
        self.coast_lines = shapely.MultiLineString([np.asarray(s.coords) for s in segs])
        self.check = json.loads((Path(__file__).resolve().parent.parent / "reports" / "check.json").read_text())

    # ---------------------------------------------------------------- terrain
    def terrain_at(self, x, z):
        m = self.ter_meta
        fx = (np.asarray(x, float) - m["x0"]) / m["step"]
        fz = (np.asarray(z, float) - m["z0"]) / m["step"]
        ix = np.clip(np.floor(fx).astype(int), 0, m["cols"] - 2)
        iz = np.clip(np.floor(fz).astype(int), 0, m["rows"] - 2)
        ax, az = np.clip(fx - ix, 0, 1), np.clip(fz - iz, 0, 1)
        h = self.ter
        return (h[iz, ix] * (1 - ax) * (1 - az) + h[iz, ix + 1] * ax * (1 - az)
                + h[iz + 1, ix] * (1 - ax) * az + h[iz + 1, ix + 1] * ax * az)

    def terrain_block(self, x0, z0, step, n):
        """(n+1)^2 heights on a regular grid; coarse steps take the mean of the 25 m cells around each point."""
        xs = x0 + step * np.arange(n + 1)
        zs = z0 + step * np.arange(n + 1)
        m = self.ter_meta
        if step <= m["step"] * 1.01:
            gx, gz = np.meshgrid(xs, zs)
            return self.terrain_at(gx, gz).astype(np.float32)
        k = int(round(step / m["step"]))
        r = k // 2
        out = np.zeros((n + 1, n + 1), np.float32)
        for j, z in enumerate(zs):
            iz = int(round((z - m["z0"]) / m["step"]))
            rows = self.ter[max(0, iz - r):min(m["rows"], iz + r + 1)]
            for i, x in enumerate(xs):
                ix = int(round((x - m["x0"]) / m["step"]))
                blk = rows[:, max(0, ix - r):min(m["cols"], ix + r + 1)]
                out[j, i] = float(blk.max()) * 0.35 + float(blk.mean()) * 0.65 if blk.size else 0.0
        return out

    def coast_distance(self, xs, zs):
        """Signed distance to the coastline on a grid: + at sea, - on land (metres)."""
        gx, gz = np.meshgrid(xs, zs)
        pts = shapely.points(gx.ravel(), gz.ravel())
        _, dist = self.coast_tree.query_nearest(pts, return_distance=True, all_matches=False)
        on_land = shapely.contains_xy(self.land, gx.ravel(), gz.ravel())
        return np.where(on_land, -np.asarray(dist), np.asarray(dist)).reshape(gx.shape).astype(np.float32)


class TileIndex(OsmIndex):
    """The OsmIndex interface the Marina libraries expect, built from the parquet extract."""

    def __init__(self):
        self.nodes, self.node_tags, self.ways, self.relations, self._xz = {}, {}, {}, {}, {}

    def way_xz(self, way):
        return way.get("_xz")

    def way_geometry(self, way):
        return way.get("_geom")

    def relation_polygon(self, rel):
        return rel.get("_geom")


# OSM areas that are mapped wrongly and would spoil the model: a 10 ha water=basin drawn over the
# whole Ekambareswarar temple compound in Kancheepuram (the temple is dry land with two tanks), and a
# "pond" beside Kumarakottam that imagery shows as trees and a blue-roofed shed
BAD_AREAS = {"w1360035391", "w608981820"}
# OSM tags that are out of date: the Kalaignar memorial on the Marina opened in February 2024 but is
# still tagged as a construction site, so its grounds are drawn as a memorial park
TAG_FIX = {"w1080616303": {"landuse": None, "leisure": "park"},
           # MCC's three hall grounds (Selaiyur, Bishop Heber, St Thomas') are mapped as buildings; they are
           # open grounds round the halls, so they are drawn as grass (the MCC model builds the halls)
           "w1019657147": {"building": None, "landuse": "grass"}, "w1019657145": {"building": None, "landuse": "grass"},
           "w1019657136": {"building": None, "landuse": "grass"}}


class Block:
    """Everything inside one box (plus a margin), in local metres."""

    def __init__(self, ctx: Context, x0, z0, x1, z1, margin=150.0, with_lines=True, with_points=True,
                 area_filter: str = "", line_filter: str = ""):
        self.box = (x0, z0, x1, z1)
        w, s, e, n = lonlat_bbox(x0, z0, x1, z1, margin)
        bb = f"xmax >= {w} AND xmin <= {e} AND ymax >= {s} AND ymin <= {n}"
        con = ctx.con
        self.areas = []
        for oid, t, g in con.execute(f"SELECT id, t, g FROM read_parquet('{RAW / 'osm' / 'areas.parquet'}') WHERE {bb} {area_filter}").fetchall():
            if oid in BAD_AREAS:
                continue
            geom = clean_polygon(to_local(shapely.from_wkb(bytes.fromhex(g))))
            if geom is not None:
                tags = json.loads(t)
                for k, v in TAG_FIX.get(oid, {}).items():
                    if v is None:
                        tags.pop(k, None)
                    else:
                        tags[k] = v
                self.areas.append(dict(id=oid, tags=tags, geom=geom))
        self.idx = TileIndex()
        self.lines = []
        if with_lines:
            for oid, t, g, nd in con.execute(f"SELECT id, t, g, nd FROM read_parquet('{RAW / 'osm' / 'lines.parquet'}') WHERE {bb} {line_filter}").fetchall():
                tags = json.loads(t)
                c = np.asarray(shapely.from_wkb(bytes.fromhex(g)).coords)
                x, z = project(c[:, 0], c[:, 1])
                xz = np.column_stack([x, z])
                way = dict(id=int(oid[1:]), tags=tags, nodes=list(nd) if nd is not None else [], _xz=xz)
                nodes = way["nodes"]
                if len(nodes) != len(xz):
                    # osmium drops repeated nodes; keep the node ids only when they still line up
                    dedup = [n for k, n in enumerate(nodes) if k == 0 or n != nodes[k - 1]]
                    nodes = dedup if len(dedup) == len(xz) else []
                    way["nodes"] = nodes
                for nid, p in zip(nodes, xz):
                    self.idx._xz[nid] = (float(p[0]), float(p[1]))
                if len(xz) >= 2:
                    way["_geom"] = shapely.LineString(xz)
                    self.idx.ways[way["id"]] = way
                    self.lines.append(way)
        if with_points:
            s_, n_ = s, n
            for oid, t, lon, lat in con.execute(f"""SELECT id, t, x, y FROM read_parquet('{RAW / 'osm' / 'points.parquet'}')
                                                    WHERE x >= {w} AND x <= {e} AND y >= {s_} AND y <= {n_}""").fetchall():
                nid = int(oid[1:])
                x, z = project(lon, lat)
                self.idx.node_tags[nid] = json.loads(t)
                self.idx._xz[nid] = (float(x), float(z))
        # area ways and relations, for code that walks osm.ways / osm.relations
        for a in self.areas:
            kind, num = a["id"][0], int(a["id"][1:])
            rec = dict(id=num, tags=a["tags"], _geom=a["geom"], nodes=[])
            if kind == "r":
                self.idx.relations[num] = rec


def load_buildings(ctx: Context, x0, z0, x1, z1, margin=0.0):
    """Rows of prep/buildings.parquet. When prep_building_types.py has run, `cls` is the building type from
    raw/prep/building_types.parquet (house, flats, office, mall, shed, school, hospital, hotel ...), else the old class."""
    win = f"z >= {z0 - margin} AND z < {z1 + margin} AND x >= {x0 - margin} AND x < {x1 + margin}"
    types = PREP / "building_types.parquet"
    if types.exists():
        return ctx.con.execute(f"""SELECT b.id, b.fs, coalesce(t.type, b.cls), b.hs, b.h, b.minh, b.x, b.z, b.area, b.len, b.wid, b.ang, b.seed, b.g
            FROM (SELECT * FROM read_parquet('{PREP / "buildings.parquet"}') WHERE {win}) b
            LEFT JOIN (SELECT id, type FROM read_parquet('{types}') WHERE {win}) t USING (id)""").fetchall()
    return ctx.con.execute(f"""SELECT id, fs, cls, hs, h, minh, x, z, area, len, wid, ang, seed, g
        FROM read_parquet('{PREP / "buildings.parquet"}') WHERE {win}""").fetchall()


# ------------------------------------------------------------------ clipped grids
def clipped_grid(poly, x0, z0, step, n):
    """A regular grid over a square, cut to a polygon.

    Returns None when the polygon covers the whole square (the browser builds the full grid
    itself), an empty tuple when it misses it, else (vertices (m, 2), triangles (k, 3)).
    Grid corners are shared between whole cells; cut cells get their own vertices.
    """
    sq = shapely.box(x0, z0, x0 + step * n, z0 + step * n)
    if poly is None or poly.is_empty or not poly.intersects(sq):
        return ()
    if poly.contains(sq):
        return None
    cells_x, cells_z = np.meshgrid(np.arange(n), np.arange(n))
    cx0 = x0 + cells_x.ravel() * step
    cz0 = z0 + cells_z.ravel() * step
    boxes = shapely.box(cx0, cz0, cx0 + step, cz0 + step)
    shapely.prepare(poly)
    full = shapely.contains(poly, boxes)
    part = ~full & shapely.intersects(poly, boxes)
    verts, tris = [], []
    vid = {}

    def corner(i, j):
        k = (i, j)
        if k not in vid:
            vid[k] = len(verts)
            verts.append((x0 + i * step, z0 + j * step))
        return vid[k]

    for c in np.flatnonzero(full):
        i, j = int(cells_x.ravel()[c]), int(cells_z.ravel()[c])
        a, b, cc, d = corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)
        tris.append((a, d, b))
        tris.append((b, d, cc))
    if part.any():
        pieces = shapely.intersection(boxes[part], poly)
        for piece in pieces:
            for p in getattr(piece, "geoms", [piece]):
                if p.geom_type != "Polygon" or p.area < 0.05:
                    continue
                t = shapely.constrained_delaunay_triangles(p)
                for tri in getattr(t, "geoms", []):
                    c = np.asarray(tri.exterior.coords)[:3]
                    base = len(verts)
                    verts.extend(map(tuple, c))
                    # keep every triangle facing up (+y): counter-clockwise seen from above in (x, z)
                    cross = (c[1, 0] - c[0, 0]) * (c[2, 1] - c[0, 1]) - (c[1, 1] - c[0, 1]) * (c[2, 0] - c[0, 0])
                    tris.append((base, base + 2, base + 1) if cross > 0 else (base, base + 1, base + 2))
    if not tris:
        return ()
    return np.array(verts, float), np.array(tris, np.uint32)


# ------------------------------------------------------------------ packing
TYPES = {np.dtype("int8"): "i8", np.dtype("uint8"): "u8", np.dtype("int16"): "i16", np.dtype("uint16"): "u16",
         np.dtype("int32"): "i32", np.dtype("uint32"): "u32", np.dtype("float32"): "f32"}


def q16(values, quant) -> np.ndarray:
    a = np.round(np.asarray(values, float) / quant)
    if a.size and (a.min() < -32768 or a.max() > 32767):
        raise ValueError(f"value outside the int16 range at quantum {quant}: {a.min()} .. {a.max()}")
    return a.astype(np.int16)


def write_tile(path: Path, arrays: dict, meta: dict) -> tuple[int, int]:
    """One gzip file: u32 header length, JSON header, then 4-byte aligned little-endian arrays."""
    body = bytearray()
    info = {}
    for key, arr in arrays.items():
        arr = np.ascontiguousarray(arr)
        if arr.dtype not in TYPES:
            raise TypeError(f"{key}: unsupported dtype {arr.dtype}")
        while len(body) % 4:
            body.append(0)
        info[key] = [TYPES[arr.dtype], len(body), int(arr.size)]
        body += arr.astype(arr.dtype.newbyteorder("<"), copy=False).tobytes()
    head = json.dumps({"a": info, "m": meta}, separators=(",", ":")).encode()
    pad = (-(4 + len(head))) % 4
    head += b" " * pad
    raw = len(head).to_bytes(4, "little") + head + bytes(body)
    gz = gzip.compress(raw, compresslevel=9, mtime=0)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(gz)
    return len(gz), len(raw)


def pack_polygons(polys, quant, origin, simplify=0.0, min_area=0.5):
    """Polygons -> first_ring u32, ring_start u32, xz i16 (relative to origin), and the kept indices."""
    ox, oz = origin
    first_ring, ring_start, coords, kept = [0], [0], [], []
    for k, p in enumerate(polys):
        if simplify > 0:
            p = p.simplify(simplify, preserve_topology=True)
        if p.is_empty or p.geom_type != "Polygon" or p.area < min_area:
            continue
        p = shapely.geometry.polygon.orient(p, sign=1.0)
        n_rings = 0
        for r in [p.exterior] + list(p.interiors):
            c = np.asarray(r.coords)[:-1]
            if len(c) < 3:
                continue
            coords.append(c - (ox, oz))
            ring_start.append(ring_start[-1] + len(c))
            n_rings += 1
        if n_rings:
            first_ring.append(first_ring[-1] + n_rings)
            kept.append(k)
    xz = q16(np.concatenate(coords).ravel(), quant) if coords else np.zeros(0, np.int16)
    return np.array(first_ring, np.uint32), np.array(ring_start, np.uint32), xz, kept


def pack_lines(lines, quant, origin):
    ox, oz = origin
    start, coords = [0], []
    for l in lines:
        c = np.asarray(l.coords)[:, :2]
        if len(c) < 2:
            continue
        coords.append(c - (ox, oz))
        start.append(start[-1] + len(c))
    xz = q16(np.concatenate(coords).ravel(), quant) if coords else np.zeros(0, np.int16)
    return np.array(start, np.uint32), xz


def line_parts(g):
    if g is None or g.is_empty:
        return []
    if g.geom_type == "LineString":
        return [g]
    if g.geom_type in ("MultiLineString", "GeometryCollection"):
        out = []
        for q in g.geoms:
            out.extend(line_parts(q))
        return out
    return []
