"""Levels 1 to 3: 4, 16 and 64 km tiles for the mid and far views.

Level 1 draws every building as a box (its minimum rotated rectangle, scaled to keep its area).
Levels 2 and 3 merge buildings into city blocks on a 30 m and 120 m grid (one box per cell with the
cell's built area and area-weighted height), and keep tall buildings as their own boxes. Cover is
simplified per level and roads become ribbons that the browser widens to stay visible.
"""
from __future__ import annotations

import math

import numpy as np
import shapely
from shapely.ops import unary_union
from shapely.strtree import STRtree

import lib_network as LN
from geo import clean_polygon, parse_float, polygon_parts
from tiles_common import HQ, LEVELS, clipped_grid, line_parts, pack_lines, pack_polygons, q16, tile_box, tile_center
from tiles_l0 import COVER, COVER_CODE, COVER_PRIORITY, WATERWAY_W, WC_COVER, cover_class, landcover_areas

# ribbon classes: road groups first, then rail
RIBBON = ["major", "minor", "service", "path", "rail", "runway"]
# per level: simplify (m), smallest cover polygon kept (m2), smallest water kept (m2), road classes drawn
FAR = {
    1: dict(simplify=2.0, min_area=150.0, min_water=40.0, roads=("major", "minor"), line_simplify=1.0, cell=None),
    2: dict(simplify=8.0, min_area=2500.0, min_water=600.0, roads=("major",), line_simplify=4.0, cell=30.0, tall=30.0, min_cell_area=25.0),
    3: dict(simplify=30.0, min_area=40000.0, min_water=8000.0, roads=("major",), line_simplify=15.0, cell=120.0, tall=50.0, min_cell_area=300.0),
}
MAJOR_L3 = {"motorway", "trunk", "primary", "motorway_link", "trunk_link"}


def far_cover(areas, waterways, aero, land_t, cfg):
    raw = {c: [] for c in COVER[1:]}
    for a in areas:
        cls = a.get("cls")
        if cls:
            raw[cls].append(a["geom"])
    for w in waterways:
        kind = w["tags"].get("waterway")
        if kind in ("river", "canal") or (kind == "stream" and cfg["simplify"] <= 2):
            raw["water"].append(w["_geom"].buffer(parse_float(w["tags"].get("width"), WATERWAY_W[kind]) / 2, cap_style="flat"))
    for w in aero:
        width = parse_float(w["tags"].get("width"), 45.0 if w["tags"]["aeroway"] == "runway" else 18.0)
        if w["tags"]["aeroway"] == "runway" or cfg["simplify"] <= 8:
            raw["runway"].append(w["_geom"].buffer(width / 2, cap_style="flat"))
    out, covered = {}, None
    tol = cfg["simplify"]
    # lowest priority last: the WorldCover estimate only fills ground that no OSM class covers
    for cls in reversed(COVER_PRIORITY[1:]):
        if not raw[cls]:
            out[cls] = []
            continue
        g = unary_union(raw[cls]).intersection(land_t)
        if covered is not None:
            g = g.difference(covered)
        g = clean_polygon(g)
        if g is None:
            out[cls] = []
            continue
        if cls not in WC_COVER:
            covered = g if covered is None else unary_union([covered, g])
        keep = cfg["min_water"] if cls == "water" else cfg["min_area"]
        out[cls] = [p for p in polygon_parts(clean_polygon(g.simplify(tol, preserve_topology=True))) if p.area >= keep]
    return out


def boxes_from_rows(ctx, rows, landmarks, origin, q):
    """Level 1: one oriented box per building (rows from prep/buildings.parquet)."""
    if not rows:
        return {}
    x = np.array([r[6] for r in rows])
    z = np.array([r[7] for r in rows])
    keep = np.ones(len(rows), bool)
    for lm in landmarks:
        g = lm.get("_supp")
        if g is None:
            continue
        b = g.bounds
        cand = np.flatnonzero((x >= b[0] - 20) & (x <= b[2] + 20) & (z >= b[1] - 20) & (z <= b[3] + 20))
        for i in cand:
            if g.contains(shapely.Point(x[i], z[i])):
                keep[i] = False
    rows = [r for r, k in zip(rows, keep) if k]
    if not rows:
        # every building here is replaced by a landmark model (a port yard, a campus)
        return {}
    x, z = x[keep], z[keep]
    area = np.array([r[8] for r in rows])
    ln = np.array([r[9] for r in rows])
    wd = np.array([r[10] for r in rows])
    s = np.sqrt(np.clip(area / np.maximum(ln * wd, 1e-3), 0.36, 1.0))
    ln, wd = np.maximum(ln * s, 1.0), np.maximum(wd * s, 1.0)
    ang = np.array([r[11] for r in rows])
    base = ctx.terrain_at(x, z)
    return pack_boxes(x, z, ln, wd, ang, np.array([r[4] for r in rows]), np.array([r[5] for r in rows]), base,
                      np.array([r[2] for r in rows]), np.array([r[12] for r in rows]),
                      np.array([r[3] for r in rows], dtype=np.int64) | (np.array([r[1] for r in rows], dtype=np.int64) << 4), origin, q)


def pack_boxes(x, z, ln, wd, ang, h, minh, base, cls, seed, src, origin, q):
    ox, oz = origin
    return {
        "box_xz": q16(np.column_stack([x - ox, z - oz]).ravel(), q),
        "box_lw": np.clip(np.round(np.column_stack([ln, wd]) * 10), 1, 65535).astype(np.uint16).ravel(),
        "box_a": np.round(((ang + math.pi) % math.pi) / math.pi * 65535).astype(np.uint16),
        "box_h": np.clip(np.round(h * 10), 10, 65535).astype(np.uint16),
        "box_mh": np.clip(np.round(minh * 10), 0, 65535).astype(np.uint16),
        "box_b": q16(base, HQ),
        "box_info": np.column_stack([cls, seed, src]).astype(np.uint8).ravel(),
    }


def cell_boxes(ctx, rows, cfg, landmarks, origin, q):
    """Levels 2 and 3: buildings merged per grid cell; tall ones kept as their own boxes."""
    if not len(rows):
        return {}
    r = np.array([(row[6], row[7], row[8], row[4], row[11], row[2], row[3] | (row[1] << 4), row[9], row[10], row[12], row[5])
                  for row in rows], float)
    x, z, area, h, ang, cls, src, ln, wd, seed, minh = r.T
    keep = np.ones(len(r), bool)
    for lm in landmarks:
        g = lm.get("_supp")
        if g is None:
            continue
        b = g.bounds
        for i in np.flatnonzero((x >= b[0]) & (x <= b[2]) & (z >= b[1]) & (z <= b[3])):
            if g.contains(shapely.Point(x[i], z[i])):
                keep[i] = False
    tall = keep & (h >= cfg["tall"])
    rest = keep & ~tall
    out_x, out_z, out_l, out_w, out_a, out_h, out_mh, out_c, out_s, out_src = [], [], [], [], [], [], [], [], [], []
    if tall.any():
        out_x.append(x[tall]); out_z.append(z[tall]); out_l.append(ln[tall]); out_w.append(wd[tall]); out_a.append(ang[tall])
        out_h.append(h[tall]); out_mh.append(minh[tall]); out_c.append(cls[tall]); out_s.append(seed[tall]); out_src.append(src[tall])
    if rest.any():
        cell = cfg["cell"]
        ix = np.floor(x[rest] / cell).astype(np.int64)
        iz = np.floor(z[rest] / cell).astype(np.int64)
        key = (ix + 10 ** 6) * 10 ** 7 + (iz + 10 ** 6)
        uk, inv = np.unique(key, return_inverse=True)
        a = area[rest]
        A = np.bincount(inv, weights=a)
        H = np.bincount(inv, weights=a * h[rest]) / np.maximum(A, 1e-6)
        CX = np.bincount(inv, weights=a * x[rest]) / np.maximum(A, 1e-6)
        CZ = np.bincount(inv, weights=a * z[rest]) / np.maximum(A, 1e-6)
        # the largest building in each cell gives the block its orientation, class and sources
        order = np.lexsort((-a, inv))
        first = order[np.r_[True, inv[order][1:] != inv[order][:-1]]]
        big = np.flatnonzero(rest)[first]
        ok = A >= cfg["min_cell_area"]
        side = np.minimum(np.sqrt(A), cell * 0.94)
        out_x.append(CX[ok]); out_z.append(CZ[ok]); out_l.append(side[ok]); out_w.append(side[ok]); out_a.append(ang[big][ok])
        out_h.append(np.maximum(H[ok], 3.0)); out_mh.append(np.zeros(ok.sum())); out_c.append(cls[big][ok])
        out_s.append((uk[ok] % 251).astype(float)); out_src.append(src[big][ok])
    if not out_x:
        return {}
    X = np.concatenate(out_x); Z = np.concatenate(out_z)
    return pack_boxes(X, Z, np.concatenate(out_l), np.concatenate(out_w), np.concatenate(out_a), np.concatenate(out_h),
                      np.concatenate(out_mh), ctx.terrain_at(X, Z), np.concatenate(out_c).astype(int),
                      np.concatenate(out_s).astype(int), np.concatenate(out_src).astype(int), origin, q)


def urban_density(rows, x0, z0, step, n):
    """Share of the ground covered by buildings around each terrain vertex, 0 to 255 (0.35 or more = 255)."""
    if not len(rows):
        return np.zeros((n + 1) * (n + 1), np.uint8)
    x = np.array([r[6] for r in rows])
    z = np.array([r[7] for r in rows])
    a = np.array([r[8] for r in rows])
    ix = np.round((x - x0) / step).astype(int)
    iz = np.round((z - z0) / step).astype(int)
    ok = (ix >= 0) & (ix <= n) & (iz >= 0) & (iz <= n)
    grid = np.zeros((n + 1, n + 1))
    np.add.at(grid, (iz[ok], ix[ok]), a[ok])
    pad = np.pad(grid, 1, mode="edge")
    sm = sum(pad[1 + dz:n + 2 + dz, 1 + dx:n + 2 + dx] for dz in (-1, 0, 1) for dx in (-1, 0, 1)) / 9.0
    d = sm / (step * step)
    return np.clip(np.round(np.sqrt(np.clip(d / 0.35, 0, 1)) * 255), 0, 255).astype(np.uint8).ravel()


def ribbons(lines_in, cls_codes, half_widths, land_t, tol, origin, q):
    parts, codes, hws = [], [], []
    for line, c, hw in zip(lines_in, cls_codes, half_widths):
        g = line.intersection(land_t) if land_t is not None else line
        for p in line_parts(g):
            p = p.simplify(tol, preserve_topology=False)
            if p.length >= max(2.0, tol):
                parts.append(p)
                codes.append(c)
                hws.append(hw)
    start, xz = pack_lines(parts, q, origin)
    return {"rib_start": start, "rib_xz": xz, "rib_cls": np.array(codes, np.uint8),
            "rib_hw": np.clip(np.round(np.array(hws, float) * 4), 1, 255).astype(np.uint8)}


def build_far(ctx, level, tx, tz, blk, rows, landmarks, trees=None):
    L = LEVELS[level]
    cfg = FAR[level]
    q = L["quant"]
    x0, z0, x1, z1 = tile_box(level, tx, tz)
    cx, cz = tile_center(level, tx, tz)
    origin = (cx, cz)
    box = shapely.box(x0, z0, x1, z1)
    land_t = clean_polygon(ctx.land.intersection(box))
    sea_t = clean_polygon(ctx.sea.intersection(box))
    if land_t is None and sea_t is None:
        return None
    A, M = {}, {"level": level, "tx": tx, "tz": tz, "origin": [cx, cz], "quant": q, "hq": HQ}
    stats = {}
    # coast distance field over the tile when the coast is within its range
    sdf_step, sdf_scale = L["sdf"]
    if ctx.coast_lines.distance(box) < sdf_scale * 127:
        xs = np.arange(x0 - sdf_step, x1 + 2 * sdf_step, sdf_step)
        zs = np.arange(z0 - sdf_step, z1 + 2 * sdf_step, sdf_step)
        sdf = ctx.coast_distance(xs, zs)
        A["coast"] = np.clip(np.round(128 + sdf / sdf_scale), 0, 255).astype(np.uint8).ravel()
        M["coast"] = dict(x0=float(xs[0] - cx), z0=float(zs[0] - cz), step=sdf_step, cols=len(xs), rows=len(zs), scale=sdf_scale)
    step, n = L["ter"]
    A["ter_h"] = q16(ctx.terrain_block(x0, z0, step, n).ravel(), HQ)
    M["ter"] = dict(x0=x0 - cx, z0=z0 - cz, step=step, cols=n + 1, rows=n + 1)
    # built-up share around each terrain vertex tints the ground, so the city reads from far away
    A["ter_u"] = urban_density(rows, x0, z0, step, n)
    shore = clean_polygon(sea_t.intersection(land_t.buffer(step * 1.5))) if (sea_t is not None and land_t is not None) else None
    ter_region = clean_polygon(unary_union([g for g in (land_t, shore) if g is not None]))
    cg = clipped_grid(ter_region.simplify(step / 25) if ter_region is not None else None, x0, z0, step, n)
    M["ter_mode"] = 0 if cg is None else 2 if cg == () else 1
    if M["ter_mode"] == 1:
        v, t = cg
        A["ter_vxz"] = q16((v - origin).ravel(), q)
        A["ter_idx"] = t.astype(np.uint16 if len(v) < 65536 else np.uint32).ravel()
    sg = clipped_grid(sea_t.simplify(step / 25) if sea_t is not None else None, x0, z0, step, n)
    M["sea_mode"] = 0 if sg == () else 1 if sg is None else 2
    if M["sea_mode"] == 2:
        v, t = sg
        A["sea_vxz"] = q16((v - origin).ravel(), q)
        A["sea_idx"] = t.astype(np.uint16 if len(v) < 65536 else np.uint32).ravel()
    if land_t is None:
        return A, M, stats

    # cover
    for a in blk.areas:
        if "cls" not in a:
            a["cls"] = cover_class(a["tags"])
    tree = STRtree([a["geom"] for a in blk.areas]) if blk.areas else None
    near = [blk.areas[i] for i in tree.query(box)] if tree is not None else []
    ww = [w for w in blk.lines if w["tags"].get("waterway") in WATERWAY_W and w["_geom"].intersects(box)]
    aero = [w for w in blk.lines if w["tags"].get("aeroway") in ("runway", "taxiway") and w["_geom"].intersects(box)]
    cover = far_cover(near + landcover_areas(level, tx, tz), ww, aero, land_t, cfg)
    cover_list, cover_cls = [], []
    for cls in COVER[1:]:
        for p in cover[cls]:
            cover_list.append(p)
            cover_cls.append(COVER_CODE[cls])
    fr, rs, xz, kept = pack_polygons(cover_list, q, origin, min_area=1.0)
    A["cover_first_ring"], A["cover_ring_start"], A["cover_xz"] = fr, rs, xz
    A["cover_cls"] = np.array([cover_cls[k] for k in kept], np.uint8)

    # roads and rail as ribbons
    lines_in, codes, hws = [], [], []
    for w in blk.lines:
        t = w["tags"]
        hw = t.get("highway")
        under = t.get("tunnel") in ("yes", "culvert") or LN.parse_float(t.get("layer"), 0) < 0
        if hw in LN.ROAD and t.get("area") != "yes" and t.get("tunnel") != "building_passage" \
                and not (under and (t.get("tunnel") == "culvert" or w["_geom"].length > LN.UNDERPASS_MAX)):
            group = LN.ROAD[hw][0]
            if group not in cfg["roads"] or (level == 3 and hw not in MAJOR_L3):
                continue
            if not w["_geom"].intersects(box):
                continue
            lines_in.append(w["_geom"])
            codes.append(RIBBON.index(group))
            hws.append(LN.road_width(t) / 2)
        elif t.get("railway") in LN.RAIL_KINDS and t.get("tunnel") != "yes" and not t.get("service"):
            if not w["_geom"].intersects(box):
                continue
            lines_in.append(w["_geom"])
            codes.append(RIBBON.index("rail"))
            hws.append(2.2)
    # draw order: minor under major, rail on top
    order = sorted(range(len(lines_in)), key=lambda k: {1: 0, 0: 1, 4: 2}.get(codes[k], 0))
    A.update(ribbons([lines_in[k] for k in order], [codes[k] for k in order], [hws[k] for k in order], land_t,
                     cfg["line_simplify"], origin, q))

    # buildings: only those whose centre is inside the tile (rows may carry a margin for the tint)
    core = [r for r in rows if x0 <= r[6] < x1 and z0 <= r[7] < z1]
    if level == 1:
        A.update(boxes_from_rows(ctx, core, landmarks, origin, q))
    else:
        A.update(cell_boxes(ctx, core, cfg, landmarks, origin, q))
    stats.update(boxes=int(len(A.get("box_h", []))), cover=len(A["cover_cls"]), ribbons=len(A["rib_cls"]))
    if trees is not None and len(trees):
        A["tree_xz"] = q16((trees[:, :2] - origin).ravel(), q)
        A["tree_attr"] = trees[:, 2:6].astype(np.uint8).ravel()
        A["tree_y"] = q16(trees[:, 6], HQ)
        stats["trees"] = len(trees)
    return A, M, stats
