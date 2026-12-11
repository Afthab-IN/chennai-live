"""Level 0: the 1 km tiles with Marina, Live's full detail (footprints, road polygons, trees, lamps)."""
from __future__ import annotations

import gzip
import json
import math

import numpy as np
import shapely
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
from shapely.strtree import STRtree

import lib_network as LN
import lib_nature as LT
from geo import clean_polygon, parse_float, polygon_parts
from tiles_common import HQ, LEVELS, PREP, clipped_grid, line_parts, pack_lines, pack_polygons, q16, tile_box, tile_center

_DECKS = None


def deck_data():
    """(way ids drawn as decks, deck pieces, STRtree over them) from scripts/prep_network.py, loaded once per process."""
    global _DECKS
    if _DECKS is None:
        p = PREP / "network_decks.json.gz"
        if p.exists():
            d = json.loads(gzip.open(p, "rt").read())
            lines = [LineString(np.column_stack([e["x"], e["z"]])) for e in d["edges"]]
            _DECKS = (set(d["ways"]), d["edges"], STRtree(lines))
        else:
            _DECKS = (set(), [], None)
    return _DECKS

# cover classes by tile code (index.json cover_classes). OSM's classes come lowest priority first (a later class wins
# where they overlap). The ESA WorldCover 2021 classes (scripts/prep_landcover.py), estimated, fill ground that OSM
# leaves unmapped: they are appended, so the codes in tiles built before them keep their meaning, and they rank below
# every OSM class (COVER_PRIORITY), so mapped cover always wins. WorldCover built-up (50) and water (80) are not drawn.
# WorldCover's permanent water (80) that OSM leaves unmapped (mostly the Pulicat lagoon margins) draws as wet ground,
# since the terrain is not flattened for unmapped water
WORLDCOVER = {10: "wc_trees", 20: "wc_shrub", 30: "wc_grass", 40: "wc_crop", 60: "wc_bare", 80: "wc_wetland", 90: "wc_wetland",
              95: "wc_mangrove"}
WC_COVER = ["wc_bare", "wc_grass", "wc_shrub", "wc_crop", "wc_wetland", "wc_trees", "wc_mangrove"]
COVER = ["land", "farmland", "orchard", "residential", "commercial", "industrial", "institution", "military",
         "railway", "construction", "quarry", "cemetery", "airfield", "green", "wetland", "forest", "park", "salt",
         "parking", "plaza", "apron", "pitch", "track", "platform", "runway", "rock", "sand", "water"] + WC_COVER
COVER_CODE = {name: i for i, name in enumerate(COVER)}
# the order overlaps are resolved in, lowest priority first: land, the WorldCover estimate, then OSM's classes
COVER_PRIORITY = ["land"] + WC_COVER + [c for c in COVER[1:] if c not in WC_COVER]


def cover_class(t: dict) -> str | None:
    if "building" in t or t.get("area") == "no":
        return None
    nat, lu, le, am, aw = t.get("natural"), t.get("landuse"), t.get("leisure"), t.get("amenity"), t.get("aeroway")
    if nat == "water" or "water" in t or t.get("waterway") in ("riverbank", "dock") or lu in ("basin", "reservoir"):
        return "water"
    if lu == "salt_pond":
        return "salt"
    if nat in ("beach", "sand", "shoal"):
        return "sand"
    if nat in ("bare_rock", "rock", "scree", "stone", "cliff"):
        return "rock"
    if aw in ("runway", "taxiway"):
        return "runway"
    if aw == "apron":
        return "apron"
    if t.get("railway") == "platform" or t.get("public_transport") == "platform":
        return "platform"
    if le == "track":
        return "track"
    if le == "pitch":
        return "pitch"
    if (t.get("highway") == "pedestrian" and t.get("area") == "yes") or t.get("area:highway") \
            or t.get("place") == "square" or am == "marketplace" or t.get("man_made") == "pier":
        return "plaza"
    if am in ("parking", "bicycle_parking", "motorcycle_parking"):
        return "parking"
    # a nature reserve is a protection boundary, not a ground cover: it takes its natural or landuse tag (Pallikaranai
    # Marsh is a wetland, Vandalur a forest), or else no class, so the WorldCover estimate fills it (Pulicat sanctuary)
    if le in ("park", "garden", "playground", "dog_park", "common", "golf_course"):
        return "park"
    if lu == "forest" or nat == "wood":
        return "forest"
    if nat == "wetland" and t.get("wetland") == "mangrove":
        return "wc_mangrove"  # mapped mangroves (Muttukadu, Kazhipattur, the Adyar estuary): low dense trees
    if nat == "wetland" or lu == "aquaculture":
        return "wetland"
    if lu in ("grass", "recreation_ground", "village_green", "meadow", "plant_nursery", "flowerbed") or \
            nat in ("grassland", "scrub", "heath"):
        return "green"
    if aw == "aerodrome":
        return "airfield"
    if lu in ("orchard", "plantation", "vineyard"):
        return "orchard"
    if lu in ("farmland", "farmyard", "paddy", "allotments", "animal_keeping", "greenhouse_horticulture"):
        return "farmland"
    if lu == "cemetery" or am == "grave_yard":
        return "cemetery"
    if lu in ("quarry", "landfill"):
        return "quarry"
    if lu in ("construction", "brownfield", "greenfield"):
        return "construction"
    if lu == "railway":
        return "railway"
    if lu == "military" or "military" in t:
        return "military"
    if lu in ("education", "religious", "institutional") or \
            am in ("school", "college", "university", "hospital", "place_of_worship", "kindergarten",
                   "courthouse", "townhall", "police", "library", "fire_station"):
        return "institution"
    if lu in ("industrial", "port", "depot", "garages", "harbour"):
        return "industrial"
    if lu in ("commercial", "retail"):
        return "commercial"
    if lu == "residential":
        return "residential"
    return None


# a running track mapped as a filled oval would paint its field red: keep the lanes as a band this wide (metres, by
# sport, or the width tag) and give the inside to the field (pitch) unless something else is mapped there
TRACK_BAND = {"horse_racing": 24.0, "equestrian": 24.0, "cycling": 10.0, "motor": 14.0, "karting": 10.0}


def track_parts(a):
    """(lanes, lanes cover class, field) for a mapped track area. A racecourse (horse racing, or any track over 4 ha)
    keeps a 24 m turf band (sand if its surface says dirt) and leaves its infield to whatever is mapped there; an
    athletics oval keeps a red lane band with its field as pitch."""
    g, t = a["geom"], a.get("tags") or {}
    sport = t.get("sport", "")
    big = sport in ("horse_racing", "equestrian") or g.area >= 40000
    band = parse_float(t.get("width"), 24.0 if big else TRACK_BAND.get(sport, 10.0))
    cls = ("sand" if t.get("surface") in ("dirt", "sand", "ground", "earth", "compacted", "fine_gravel") else "green") if big else "track"
    if g.geom_type not in ("Polygon", "MultiPolygon") or g.area < 2500 or band <= 0:
        return g, cls, None
    inner = g.buffer(-band)
    if inner.is_empty or inner.area < 0.2 * g.area:
        return g, cls, None
    field = inner if not big and sport in ("running", "athletics", "multi", "") else None
    return g.difference(inner), cls, field


def cover_polygons(areas, land_t) -> dict[str, list]:
    raw: dict[str, list] = {c: [] for c in COVER[1:]}
    for a in areas:
        cls = a.get("cls")
        if cls == "track":
            lanes, lanes_cls, field = track_parts(a)
            raw[lanes_cls].append(lanes)
            if field is not None:
                raw["pitch"].append(field)
        elif cls:
            raw[cls].append(a["geom"])
    out, covered = {}, None
    for cls in reversed(COVER_PRIORITY[1:]):
        if not raw[cls]:
            out[cls] = []
            continue
        g = unary_union(raw[cls]).intersection(land_t)
        if covered is not None:
            g = g.difference(covered)
        g = clean_polygon(g)
        out[cls] = [p for p in polygon_parts(g) if p.area >= 4]
        # the WorldCover classes come last and never overlap each other, so they need not join the covered ground
        if g is not None and cls not in WC_COVER:
            covered = g if covered is None else unary_union([covered, g])
    return out


_LANDCOVER: dict = {}


def landcover_areas(level: int, tx: int, tz: int) -> list[dict]:
    """ESA WorldCover polygons for one tile (raw/prep/landcover, from prep_landcover.py) as cover areas. Levels 0 and 1
    read their 4 km unit's file (polygons per 1 km tile); levels 2 and 3 read their own generalised files. Empty
    when the file is not there, so tiles still build without it."""
    ux, uz = (tx // 4, tz // 4) if level == 0 else (tx, tz)
    path = PREP / "landcover" / ("l0" if level <= 1 else f"l{level}") / f"{ux}_{uz}.npz"
    if str(path) not in _LANDCOVER:
        if len(_LANDCOVER) >= 4:
            _LANDCOVER.clear()
        rec = None
        if path.exists():
            with np.load(path) as d:
                cls, off, blob = d["cls"], d["off"], d["wkb"]
                tiles = d["tile"] if "tile" in d.files else None
            geoms = shapely.from_wkb([blob[off[i]:off[i + 1]].tobytes() for i in range(len(cls))]) if len(cls) else []
            rec = (cls, tiles, geoms)
        _LANDCOVER[str(path)] = rec
    rec = _LANDCOVER[str(path)]
    if rec is None:
        return []
    cls, tiles, geoms = rec
    sel = np.flatnonzero((tiles[:, 0] == tx) & (tiles[:, 1] == tz)) if level == 0 else range(len(cls))
    return [dict(cls=WORLDCOVER[int(cls[i])], geom=geoms[i]) for i in sel if int(cls[i]) in WORLDCOVER]


WATERWAY_W = {"river": 30.0, "canal": 18.0, "stream": 5.0, "drain": 3.0, "ditch": 2.0}


def waterway_polygons(lines, existing_water, frame) -> list:
    polys = []
    for w in lines:
        t = w["tags"]
        kind = t.get("waterway")
        if kind not in WATERWAY_W or t.get("tunnel") in ("yes", "culvert") or str(t.get("layer", "0")).startswith("-"):
            continue
        width = parse_float(t.get("width"), WATERWAY_W[kind])
        line = w["_geom"]
        if existing_water is not None and line.length > 0:
            if line.intersection(existing_water).length / line.length > 0.6:
                continue
        polys.append(line.buffer(width / 2, cap_style="flat"))
    if not polys:
        return []
    g = unary_union(polys).intersection(frame)
    if existing_water is not None:
        g = g.difference(existing_water)
    return [p for p in polygon_parts(clean_polygon(g)) if p.area >= 4]


def illustrated_trees(rng, roads, cover, blockers, mapped, inland_of, cap=7000) -> np.ndarray:
    """Marina, Live's street and park trees, plus groves and forests for the wider region."""
    cand, where = [], []
    for r in roads:
        g, w = r["group"], r["width"]
        if g not in ("major", "minor"):
            continue
        spacing, p_keep = (13.0, 0.6) if g == "major" else (17.0, 0.35)
        p, t = LT._along(r["line"], spacing, rng, 3.0)
        if not len(p):
            continue
        nrm = np.column_stack([-t[:, 1], t[:, 0]])
        for side in (-1, 1):
            off = (w / 2 + 1.9 + rng.uniform(-0.5, 0.6, len(p)))[:, None]
            q = p + side * nrm * off
            m = rng.random(len(q)) < p_keep
            cand.append(q[m])
            where.append(np.full(m.sum(), 1 if g == "major" else 2))
    for cls, spacing, p_keep, code in (("park", 9.0, 0.75, 3), ("green", 12.0, 0.4, 4), ("institution", 15.0, 0.33, 5),
                                       ("cemetery", 14.0, 0.4, 6), ("residential", 24.0, 0.12, 7),
                                       ("commercial", 30.0, 0.06, 7), ("plaza", 18.0, 0.25, 8),
                                       ("forest", 7.5, 0.8, 9), ("orchard", 8.5, 0.85, 10), ("wetland", 16.0, 0.18, 4),
                                       ("airfield", 40.0, 0.05, 4), ("farmland", 60.0, 0.25, 11), ("military", 18.0, 0.3, 4),
                                       # WorldCover estimate: dense groves, sparse scrub bushes, palms on paddy bunds,
                                       # low dense mangroves, and a rare tree or bush on grass, bare ground and marsh
                                       ("wc_trees", 8.0, 0.75, 9), ("wc_shrub", 20.0, 0.35, 12), ("wc_crop", 55.0, 0.3, 13),
                                       ("wc_mangrove", 5.0, 0.9, 14), ("wc_grass", 45.0, 0.2, 4), ("wc_bare", 70.0, 0.15, 12),
                                       ("wc_wetland", 40.0, 0.12, 12)):
        q = LT._grid_in(cover.get(cls, []), spacing, rng)
        m = rng.random(len(q)) < p_keep
        cand.append(q[m])
        where.append(np.full(m.sum(), code))
    if not cand:
        return np.zeros((0, 5))
    pts = np.concatenate(cand)
    src = np.concatenate(where)
    if not len(pts):
        return np.zeros((0, 5))
    ok = ~shapely.contains_xy(blockers, pts[:, 0], pts[:, 1])
    pts, src = pts[ok], src[ok]
    order = rng.permutation(len(pts))
    pts, src = pts[order], src[order]
    keep = LT._thin(pts, 4.2, existing=[(m[0], m[1]) for m in mapped])
    pts, src = pts[keep], src[keep]
    if len(pts) > cap:
        pts, src = pts[:cap], src[:cap]
    inland = inland_of(pts[:, 0], pts[:, 1])
    u = rng.random(len(pts))
    near_sea = inland < 450
    grove = src == 10
    kind = np.where(near_sea | grove, np.where(u < 0.42, LT.TREE_PALM, np.where(u < 0.9, LT.TREE_BROAD, LT.TREE_COLUMN)),
                    np.where(u < 0.08, LT.TREE_PALM, np.where(u < 0.86, LT.TREE_BROAD, LT.TREE_COLUMN)))
    kind = np.where((src == 1) & (rng.random(len(pts)) < 0.18), LT.TREE_COLUMN, kind)
    kind = np.where(src == 11, np.where(u < 0.5, LT.TREE_PALM, LT.TREE_BROAD), kind)
    # WorldCover estimate: bushes (12) and mangroves (14) are low round crowns; bund trees (13) are mostly palmyra
    kind = np.where((src == 12) | (src == 14), LT.TREE_BROAD, kind)
    kind = np.where(src == 13, np.where(u < 0.8, LT.TREE_PALM, LT.TREE_BROAD), kind)
    n = len(pts)
    h = np.select([kind == LT.TREE_PALM, kind == LT.TREE_COLUMN], [rng.uniform(8, 14, n), rng.uniform(8, 13, n)], rng.uniform(6.5, 12.5, n))
    crown = np.select([kind == LT.TREE_PALM, kind == LT.TREE_COLUMN], [rng.uniform(2.4, 3.4, n), rng.uniform(1.4, 2.0, n)],
                      rng.uniform(2.6, 5.2, n))
    low = (src == 12) | (src == 14)
    h = np.where(low, np.where(src == 14, rng.uniform(2.5, 5.0, n), rng.uniform(2.2, 4.5, n)), h)
    crown = np.where(low, np.where(src == 14, rng.uniform(1.3, 2.3, n), rng.uniform(1.4, 2.6, n)), crown)
    return np.column_stack([pts, kind, h, crown])


def tile_seed(level, tx, tz):
    return (20261111 + level * 7919 + (tx + 1000) * 104729 + (tz + 1000) * 1299709) % (2 ** 32)


class Prepared:
    """Per-block derived lists shared by its child tiles (roads, rails, classified areas, trees, buildings)."""

    def __init__(self, blk, buildings):
        self.blk = blk
        for a in blk.areas:
            a["cls"] = cover_class(a["tags"])
        self.cover_areas = [a for a in blk.areas if a["cls"]]
        self.cover_tree = STRtree([a["geom"] for a in self.cover_areas]) if self.cover_areas else None
        # flyovers, bridges and viaducts are drawn as raised decks (deck_data), not as flat road or rail
        deck_ways = deck_data()[0]
        self.roads = [r for r in LN.road_ways(blk.idx) if r["id"] not in deck_ways]
        self.road_tree = STRtree([r["line"] for r in self.roads]) if self.roads else None
        self.rails = [r for r in LN.rail_ways(blk.idx) if r["id"] not in deck_ways]
        self.rail_tree = STRtree([r["line"] for r in self.rails]) if self.rails else None
        self.waterways = [w for w in blk.lines if w["tags"].get("waterway") in WATERWAY_W]
        self.ww_tree = STRtree([w["_geom"] for w in self.waterways]) if self.waterways else None
        # aeroway lines (runways and taxiways mapped as centrelines)
        self.aero = [w for w in blk.lines if w["tags"].get("aeroway") in ("runway", "taxiway")]
        self.buildings = buildings
        if buildings:
            self.b_geom = shapely.from_wkb([bytes.fromhex(r[13]) for r in buildings])
            self.b_x = np.array([r[6] for r in buildings])
            self.b_z = np.array([r[7] for r in buildings])
            self.b_tree = STRtree(self.b_geom)
        else:
            self.b_geom = np.array([], dtype=object)
            self.b_x = self.b_z = np.zeros(0)
            self.b_tree = None

    def near(self, tree, items, geom):
        if tree is None:
            return []
        return [items[i] for i in tree.query(geom)]


def build_l0(ctx, prep: Prepared, tx: int, tz: int, landmarks: list):
    """Arrays and meta for one 1 km tile, or None when the tile is outside the model."""
    L = LEVELS[0]
    q = L["quant"]
    x0, z0, x1, z1 = tile_box(0, tx, tz)
    cx, cz = tile_center(0, tx, tz)
    origin = (cx, cz)
    box = shapely.box(x0, z0, x1, z1)
    land_t = clean_polygon(ctx.land.intersection(box))
    sea_t = clean_polygon(ctx.sea.intersection(box))
    if land_t is None and sea_t is None:
        return None
    rng = np.random.default_rng(tile_seed(0, tx, tz))
    A, M = {}, {"level": 0, "tx": tx, "tz": tz, "origin": [cx, cz], "quant": q, "hq": HQ}
    stats = {}
    coast_near = ctx.coast_lines.distance(box) < 400
    land_any = land_t if land_t is not None else shapely.Polygon()
    pad = box.buffer(40)

    # ---------------------------------------------------------------- coast distance field
    sdf_step, sdf_scale = L["sdf"]
    sdf = None
    if coast_near:
        xs = np.arange(x0 - sdf_step, x1 + 2 * sdf_step, sdf_step)
        zs = np.arange(z0 - sdf_step, z1 + 2 * sdf_step, sdf_step)
        sdf = ctx.coast_distance(xs, zs)
        A["coast"] = np.clip(np.round(128 + sdf / sdf_scale), 0, 255).astype(np.uint8).ravel()
        M["coast"] = dict(x0=float(xs[0] - cx), z0=float(zs[0] - cz), step=sdf_step, cols=len(xs), rows=len(zs), scale=sdf_scale)

    def inland_of(px, pz):
        if sdf is None:
            return np.full(len(px), 1e4)
        fx = np.clip((np.asarray(px) - xs[0]) / sdf_step, 0, len(xs) - 1.001)
        fz = np.clip((np.asarray(pz) - zs[0]) / sdf_step, 0, len(zs) - 1.001)
        return -sdf[np.round(fz).astype(int), np.round(fx).astype(int)]

    # ---------------------------------------------------------------- terrain and sea meshes
    step, n = L["ter"]
    heights = ctx.terrain_block(x0, z0, step, n)
    A["ter_h"] = q16(heights.ravel(), HQ)
    M["ter"] = dict(x0=x0 - cx, z0=z0 - cz, step=step, cols=n + 1, rows=n + 1)
    shore = None
    if sea_t is not None and land_t is not None:
        shore = clean_polygon(sea_t.intersection(land_t.buffer(150)))
    ter_region = clean_polygon(unary_union([g for g in (land_t, shore) if g is not None]))
    cg = clipped_grid(ter_region, x0, z0, step, n)
    M["ter_mode"] = 0 if cg is None else 2 if cg == () else 1
    if M["ter_mode"] == 1:
        v, t = cg
        A["ter_vxz"] = q16((v - origin).ravel(), q)
        A["ter_idx"] = t.astype(np.uint16 if len(v) < 65536 else np.uint32).ravel()
    sg = clipped_grid(sea_t, x0, z0, step, n)
    M["sea_mode"] = 0 if sg == () else 1 if sg is None else 2
    if M["sea_mode"] == 2:
        v, t = sg
        A["sea_vxz"] = q16((v - origin).ravel(), q)
        A["sea_idx"] = t.astype(np.uint16 if len(v) < 65536 else np.uint32).ravel()
    if land_t is None:
        return A, M, stats

    # ---------------------------------------------------------------- cover, water, roads, rail
    cover_in = prep.near(prep.cover_tree, prep.cover_areas, pad)
    # landmark grounds with no mapped cover (a zoo's visitor area) take the landmark's class, under the mapped cover
    own = [lm for lm in landmarks if lm.get("_cover") is not None and lm["_cover"].intersects(pad)]
    if own:
        mapped_cov = unary_union([a["geom"] for a in cover_in]) if cover_in else None
        for lm in own:
            g = lm["_cover"].intersection(pad)
            if mapped_cov is not None:
                g = g.difference(mapped_cov)
            if not g.is_empty:
                cover_in = list(cover_in) + [dict(cls=lm["_cover_cls"], geom=g)]
    cover = cover_polygons(list(cover_in) + landcover_areas(0, tx, tz), land_t)
    ww = prep.near(prep.ww_tree, prep.waterways, pad)
    water_union = unary_union(cover["water"]) if cover["water"] else None
    extra_water = waterway_polygons(ww, water_union, land_t)
    if extra_water:
        ew = unary_union(extra_water)
        for k in cover:
            cover[k] = [p for c in cover[k] for p in polygon_parts(clean_polygon(c.difference(ew)))]
        cover["water"] += extra_water
    # runways and taxiways mapped as lines
    aero = [w for w in prep.aero if w["_geom"].intersects(pad)]
    if aero:
        polys = [w["_geom"].buffer(parse_float(w["tags"].get("width"), 45.0 if w["tags"]["aeroway"] == "runway" else 18.0) / 2,
                                   cap_style="flat") for w in aero]
        rw = clean_polygon(unary_union(polys).intersection(land_t))
        if rw is not None:
            for k in cover:
                if k != "runway":
                    cover[k] = [p for c in cover[k] for p in polygon_parts(clean_polygon(c.difference(rw)))]
            cover["runway"] += polygon_parts(rw)
    roads = prep.near(prep.road_tree, prep.roads, pad)
    road_polys = LN.road_polygons(roads, land_t)
    road_union = unary_union([p for g in road_polys.values() for p in g]) if roads else shapely.Polygon()
    rails = prep.near(prep.rail_tree, prep.rails, pad)
    ballast = LN.ballast(rails, land_t) if rails else []
    ballast_union = None
    if ballast:
        ballast = [p for b in ballast for p in polygon_parts(clean_polygon(b.difference(road_union)))]
        ballast_union = unary_union(ballast) if ballast else None
    cut = unary_union([road_union] + ([ballast_union] if ballast_union is not None else []))
    for k in cover:
        cover[k] = [p for c in cover[k] for p in polygon_parts(clean_polygon(c.difference(cut))) if p.area >= 2]
    water_union = unary_union(cover["water"]) if cover["water"] else None

    # ---------------------------------------------------------------- buildings
    sel = np.flatnonzero((prep.b_x >= x0) & (prep.b_x < x1) & (prep.b_z >= z0) & (prep.b_z < z1)) if len(prep.b_x) else np.zeros(0, int)
    bad = unary_union([p for k in ("water", "sand", "pitch", "track", "runway") for p in cover[k]] + [road_union])
    shapely.prepare(bad)
    blds, dropped, replaced = [], 0, 0
    lm_polys = [(lm["key"], lm["suppress"], lm["_supp"]) for lm in landmarks if lm.get("_supp") is not None and lm["_supp"].intersects(pad)]
    # Metro and MRTS stations stand over the road on the viaduct: a building that a deck 8 m up or more runs
    # through for at least 25 m, and that is taller than the deck, starts at the concourse (6 m under the tracks),
    # so the road runs on beneath it
    _, deck_edges_all, deck_tree_all = deck_data()
    station_zones = []
    if deck_tree_all is not None:
        for ei in deck_tree_all.query(pad):
            e = deck_edges_all[ei]
            if e["k"] not in (5, 6) or e["c"]:
                continue
            for k in range(len(e["x"]) - 1):
                off = min(e["off"][k], e["off"][k + 1])
                if off >= 8:
                    station_zones.append((LineString([(e["x"][k], e["z"][k]), (e["x"][k + 1], e["z"][k + 1])]), off))
    zone_tree = STRtree([z for z, _ in station_zones]) if station_zones else None
    for i in sel:
        r = prep.buildings[i]
        g = prep.b_geom[i]
        if g.geom_type == "MultiPolygon":
            g = max(g.geoms, key=lambda p: p.area)
        if g.geom_type != "Polygon" or g.area < 1:
            continue
        if r[1] != 0 and g.intersection(bad).area > 0.5 * g.area:
            dropped += 1
            continue
        hit = False
        for key, mode, lg in lm_polys:
            if mode == "inside" and lg.contains(Point(r[6], r[7])):
                hit = True
            elif mode == "self" and g.intersection(lg).area > 0.5 * min(g.area, lg.area):
                hit = True
            if hit:
                break
        if hit:
            replaced += 1
            continue
        c = np.asarray(g.exterior.coords)
        base = float(np.min(ctx.terrain_at(c[:, 0], c[:, 1])))
        minh = r[5]
        if zone_tree is not None:
            inside_len, top = 0.0, 0.0
            for zi in zone_tree.query(g):
                seg, off = station_zones[zi]
                part = seg.intersection(g).length
                if part > 0:
                    inside_len += part
                    top = max(top, off)
            if inside_len >= 25 and r[4] > top - 2:
                minh = max(minh, top - 6.0)
        blds.append((r, g, base, minh))
    stats.update(buildings=len(blds), ml_dropped=dropped, replaced=replaced)
    fr, rs, xz, kept = pack_polygons([b[1] for b in blds], q, origin, simplify=0.15)
    blds = [blds[k] for k in kept]
    A["bld_first_ring"], A["bld_ring_start"], A["bld_xz"] = fr, rs, xz
    A["bld_h"] = np.array([min(65535, round(b[0][4] * 10)) for b in blds], np.uint16)
    A["bld_minh"] = np.array([min(65535, round(b[3] * 10)) for b in blds], np.uint16)
    A["bld_base"] = q16([b[2] for b in blds], HQ)
    A["bld_cls"] = np.array([b[0][2] for b in blds], np.uint8)
    A["bld_hsrc"] = np.array([b[0][3] for b in blds], np.uint8)
    A["bld_fsrc"] = np.array([b[0][1] for b in blds], np.uint8)
    A["bld_seed"] = np.array([b[0][12] for b in blds], np.uint8)

    # ---------------------------------------------------------------- trees and lamps
    near_b = prep.b_tree.query(pad) if prep.b_tree is not None else []
    bld_union = unary_union(prep.b_geom[near_b]) if len(near_b) else shapely.Polygon()
    clear = [lm["_clear"] for lm in landmarks if lm.get("_clear") is not None and lm["_clear"].intersects(pad)]
    blockers = unary_union([bld_union.buffer(1.2), road_union, box.difference(land_t)] + clear
                           + ([ballast_union] if ballast_union is not None else [])
                           + [p for k in ("water", "sand", "pitch", "track", "platform", "parking", "runway", "apron", "rock", "salt")
                              for p in cover[k]])
    shapely.prepare(blockers)
    mapped = LT.mapped_trees(prep.blk.idx, land_t)
    illus = illustrated_trees(rng, roads, cover, blockers, mapped, inland_of)
    if len(illus):
        illus = illus[shapely.contains_xy(land_t, illus[:, 0], illus[:, 1])]
    # temple gardens: keep only a share of the illustrated trees inside these sites
    for lm in landmarks:
        tg = lm.get("_thin")
        if tg is None or not len(illus) or not tg.intersects(pad):
            continue
        inside = shapely.contains_xy(tg, illus[:, 0], illus[:, 1])
        keep = ~inside | (np.random.default_rng(tile_seed(0, tx, tz) + 7).random(len(illus)) < lm.get("thin", 1.0))
        illus = illus[keep]
    tree_rows = [(x, z, k, 1, h or (12.0 if k == LT.TREE_PALM else 9.0), c or (3.0 if k == LT.TREE_PALM else 4.0))
                 for x, z, k, h, c in mapped]
    tree_rows += [(x, z, int(k), 0, h, c) for x, z, k, h, c in illus]
    ta = np.array(tree_rows, float) if tree_rows else np.zeros((0, 6))
    A["tree_xz"] = q16((ta[:, :2] - origin).ravel(), q)
    A["tree_attr"] = np.column_stack([ta[:, 2], ta[:, 3], np.clip(np.round(ta[:, 4] * 10), 0, 255),
                                      np.clip(np.round(ta[:, 5] * 20), 0, 255)]).astype(np.uint8).ravel()
    A["tree_y"] = q16(ctx.terrain_at(ta[:, 0], ta[:, 1]), HQ) if len(ta) else np.zeros(0, np.int16)
    stats.update(trees_mapped=len(mapped), trees_illustrated=len(illus))

    lamp_nodes = []
    major_minor = [r for r in roads if r["group"] in ("major", "minor")]
    if major_minor:
        lt = STRtree([r["line"] for r in major_minor])
        for nid, t in prep.blk.idx.node_tags.items():
            if t.get("highway") == "street_lamp":
                p = prep.blk.idx.node_xz(nid)
                if p is None or not land_t.contains(Point(p)):
                    continue
                near = major_minor[lt.nearest(Point(p))]["line"]
                qq = near.interpolate(near.project(Point(p)))
                lamp_nodes.append((p[0], p[1], math.atan2(qq.y - p[1], qq.x - p[0])))
    blockers_lamps = unary_union([bld_union, box.difference(land_t)] + ([water_union] if water_union is not None else []))
    shapely.prepare(blockers_lamps)
    lamps = LT.lamps(rng, roads, blockers_lamps, lamp_nodes) if (major_minor or lamp_nodes) else np.zeros((0, 4))
    if len(lamps):
        lamps = lamps[shapely.contains_xy(land_t, lamps[:, 0], lamps[:, 1])]
    lamps = lamps.reshape(-1, 4)
    lamp_y = ctx.terrain_at(lamps[:, 0], lamps[:, 1]) if len(lamps) else np.zeros(0)
    # lamps on open road flyovers (3 m up or more): every 36 m, alternating sides, on the parapet, arms over the
    # carriageway (illustrated, like the street lamps)
    _, dedges, dtree = deck_data()
    dl, dy_ = [], []
    if dtree is not None:
        for ei in dtree.query(shapely.box(x0, z0, x1, z1)):
            e = dedges[ei]
            if e["k"] != 1 or e["c"]:
                continue
            xs, zs, ys, offs = e["x"], e["z"], e["y"], e["off"]
            hw = e["w"] / 2 + 0.15
            acc, sgn = 18.0, 1
            for k in range(len(xs) - 1):
                dx, dz = xs[k + 1] - xs[k], zs[k + 1] - zs[k]
                seg = math.hypot(dx, dz)
                while seg > 0 and acc < seg:
                    f = acc / seg
                    px, pz = xs[k] + dx * f, zs[k] + dz * f
                    off = offs[k] + (offs[k + 1] - offs[k]) * f
                    if off >= 3 and x0 <= px < x1 and z0 <= pz < z1:
                        sx, sz = -dz / seg * sgn, dx / seg * sgn
                        dl.append((px + sx * hw, pz + sz * hw, math.atan2(-sz, -sx), 0))
                        dy_.append(ys[k] + (ys[k + 1] - ys[k]) * f + 0.9)
                        sgn = -sgn
                    acc += 36.0
                acc -= seg
    if dl:
        lamps = np.vstack([lamps, np.array(dl, float)])
        lamp_y = np.concatenate([lamp_y, np.array(dy_, float)])
    A["lamp_xz"] = q16((lamps[:, :2] - origin).ravel(), q)
    A["lamp_attr"] = np.column_stack([np.round((lamps[:, 2] % (2 * math.pi)) / (2 * math.pi) * 255), lamps[:, 3]]).astype(np.uint8).ravel()
    A["lamp_y"] = q16(lamp_y, HQ) if len(lamps) else np.zeros(0, np.int16)
    stats.update(lamps_mapped=int(lamps[:, 3].sum()), lamps_illustrated=int((lamps[:, 3] == 0).sum()))

    # ---------------------------------------------------------------- pack ground layers
    cover_list, cover_cls = [], []
    for cls in COVER[1:]:
        for p in cover[cls]:
            cover_list.append(p)
            cover_cls.append(COVER_CODE[cls])
    fr, rs, xz, kept = pack_polygons(cover_list, q, origin, simplify=0.3)
    A["cover_first_ring"], A["cover_ring_start"], A["cover_xz"] = fr, rs, xz
    A["cover_cls"] = np.array([cover_cls[k] for k in kept], np.uint8)
    road_list, road_cls = [], []
    for gi, g in enumerate(LN.ROAD_GROUPS):
        for p in road_polys[g]:
            road_list.append(p)
            road_cls.append(gi)
    water_or_none = [water_union] if water_union is not None else []
    walks = LN.sidewalks(roads, road_union, land_t, unary_union([bld_union] + water_or_none)) if roads else []
    for p in walks:
        road_list.append(p)
        road_cls.append(len(LN.ROAD_GROUPS))
    for p in ballast:
        road_list.append(p)
        road_cls.append(len(LN.ROAD_GROUPS) + 1)
    fr, rs, xz, kept = pack_polygons(road_list, q, origin, simplify=0.2)
    A["road_first_ring"], A["road_ring_start"], A["road_xz"] = fr, rs, xz
    A["road_cls"] = np.array([road_cls[k] for k in kept], np.uint8)
    marks = LN.markings(roads, land_t) if roads else []
    ms, mxz = pack_lines([m[0] for m in marks], q, origin)
    A["mark_start"], A["mark_xz"] = ms, mxz
    A["mark_kind"] = np.array([m[1] for m in marks], np.uint8)
    stops = [c for c in LN.stop_lines(prep.blk.idx, roads) if x0 <= c[0] < x1 and z0 <= c[1] < z1] if roads else []
    A["stop"] = (np.array([[round((x - cx) / q), round((z - cz) / q), int(round(a / math.pi * 32767)), int(round(w * 8))]
                           for x, z, a, w in stops], np.int16).ravel() if stops else np.zeros(0, np.int16))
    xing = [c for c in LN.crossings(prep.blk.idx, roads) if x0 <= c[0] < x1 and z0 <= c[1] < z1] if roads else []
    A["xing"] = (np.array([[round((x - cx) / q), round((z - cz) / q), int(round(a / math.pi * 32767)), int(round(w * 8))]
                           for x, z, a, w in xing], np.int16).ravel() if xing else np.zeros(0, np.int16))
    rl, rattr = [], []
    for r in rails:
        for part in line_parts(r["line"].intersection(land_t)):
            if part.length >= 2:
                rl.append(part)
                rattr.append([int(r["bridge"]), 1 if r["service"] else 0])
    rs_, rxz = pack_lines(rl, q, origin)
    A["rail_start"], A["rail_xz"] = rs_, rxz
    A["rail_attr"] = np.array(rattr, np.uint8).ravel() if rattr else np.zeros(0, np.uint8)
    # decks: each segment belongs to the tile its midpoint is in (the bridges landmark models draw themselves are
    # left out of the deck data in prep_network.OWN_DECKS)
    _, deck_edges, deck_tree = deck_data()
    dstart, dxz, dy, doff, dattr = [0], [], [], [], []
    supp = None
    if deck_tree is not None:
        for ei in deck_tree.query(shapely.box(x0, z0, x1, z1)):
            e = deck_edges[ei]
            xs, zs = e["x"], e["z"]
            runs, run = [], []
            for k in range(len(xs) - 1):
                mx, mz = (xs[k] + xs[k + 1]) / 2, (zs[k] + zs[k + 1]) / 2
                if x0 <= mx < x1 and z0 <= mz < z1 and not (supp is not None and supp.contains(Point(mx, mz))):
                    run = run or [k]
                    run.append(k + 1)
                elif run:
                    runs.append(run)
                    run = []
            if run:
                runs.append(run)
            for run in runs:
                for k in run:
                    dxz += [xs[k] - cx, zs[k] - cz]
                    dy.append(e["y"][k])
                    doff.append(e["off"][k])
                dstart.append(dstart[-1] + len(run))
                dattr += [e["k"], e["c"], min(255, int(round(e["w"] * 4))), min(255, int(e["l"]))]
    A["deck_start"] = np.array(dstart, np.uint32)
    A["deck_xz"] = q16(dxz, q) if dxz else np.zeros(0, np.int16)
    A["deck_y"] = q16(dy, 0.05) if dy else np.zeros(0, np.int16)
    A["deck_off"] = np.clip(np.round(np.asarray(doff, float) / 0.1), 0, 255).astype(np.uint8) if doff else np.zeros(0, np.uint8)
    A["deck_attr"] = np.array(dattr, np.uint8)
    stats.update(cover=len(A["cover_cls"]), roads=len(A["road_cls"]), rails=len(rl), decks=len(dstart) - 1)
    return A, M, stats
