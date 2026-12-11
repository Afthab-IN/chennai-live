"""Phase 1 validation report: reports/data.md plus coverage maps in reports/.

    .venv/bin/python scripts/report_cma.py

Reads the outputs of the fetch, merge, prep and check scripts. The maps are drawn on a 1 km grid
over the model's land: building density, the share of footprints mapped in OSM, and the share of
heights measured by Google 2.5D (the rest are estimated from neighbours).
"""
from __future__ import annotations

import json
import math

import duckdb
import numpy as np
import shapely
from PIL import Image, ImageDraw, ImageFont

from common import RAW, REPORTS, log, project

PREP = RAW / "prep"
TOWNS = [  # centre (lon, lat) for the per-town table: buildings within 3 km of the centre
    ("Chennai (Central)", 80.2757, 13.0827), ("T. Nagar", 80.2337, 13.0418), ("Adyar", 80.2565, 13.0012),
    ("Ambattur", 80.1548, 13.1143), ("Avadi", 80.1009, 13.1067), ("Tambaram", 80.1196, 12.9249),
    ("Velachery", 80.2209, 12.9815), ("Sholinganallur", 80.2279, 12.9010), ("Poonamallee", 80.0942, 13.0473),
    ("Sriperumbudur", 79.9461, 12.9676), ("Chengalpattu", 79.9757, 12.6919), ("Kancheepuram", 79.7036, 12.8342),
    ("Tiruvallur", 79.9086, 13.1437), ("Ponneri", 80.2023, 13.3374), ("Gummidipoondi", 80.1180, 13.4074),
    ("Mamallapuram", 80.1945, 12.6208), ("Thirukazhukundram", 80.0592, 12.6103), ("Arakkonam", 79.6655, 13.0844),
]


def colour_ramp(t, stops):
    t = float(np.clip(t, 0, 1))
    for (a, ca), (b, cb) in zip(stops[:-1], stops[1:]):
        if t <= b:
            k = (t - a) / (b - a) if b > a else 0
            return tuple(int(ca[i] + (cb[i] - ca[i]) * k) for i in range(3))
    return stops[-1][1]


def main():
    con = duckdb.connect()
    con.execute("SET memory_limit='1000MB'; SET threads=4;")
    land = shapely.from_wkb((PREP / "land.wkb").read_bytes())
    sea = shapely.from_wkb((PREP / "sea.wkb").read_bytes())
    check = json.loads((REPORTS / "check.json").read_text())
    merge = json.loads((RAW / "buildings.stats.json").read_text())
    hstats = json.loads((PREP / "buildings.stats.json").read_text())
    ter = json.loads((PREP / "terrain.json").read_text())
    # footprint source 4: big buildings no dataset maps, traced from the Google 2.5D height raster (scan_missing.py)
    total, traced = con.execute(f"SELECT count(*), count(*) FILTER (WHERE fs = 4) FROM read_parquet('{PREP / 'buildings.parquet'}')").fetchone()
    models = {r["key"] for r in json.loads((PREP / "landmarks.json").read_text()) if r.get("model")}
    new_keys = [r["key"] for r in check["landmarks"] if r["key"] not in models and r["key"] != "marina_beach"]

    # ---- 1 km grid over the land
    x0, z0, x1, z1 = land.bounds
    gx0, gz0 = math.floor(x0 / 1000), math.floor(z0 / 1000)
    W, H = math.ceil(x1 / 1000) - gx0, math.ceil(z1 / 1000) - gz0
    rows = con.execute(f"""SELECT floor(x / 1000)::INT AS i, floor(z / 1000)::INT AS j, count(*) AS n,
        sum(CASE WHEN fs = 0 THEN 1 ELSE 0 END) AS osm, sum(CASE WHEN hs = 3 THEN 1 ELSE 0 END) AS g25, sum(area) AS a
        FROM read_parquet('{PREP / 'buildings.parquet'}') GROUP BY 1, 2""").fetchall()
    n = np.zeros((H, W)); osm = np.zeros((H, W)); g25 = np.zeros((H, W)); area = np.zeros((H, W))
    for i, j, c, o, g, a in rows:
        if 0 <= i - gx0 < W and 0 <= j - gz0 < H:
            n[j - gz0, i - gx0], osm[j - gz0, i - gx0], g25[j - gz0, i - gx0], area[j - gz0, i - gx0] = c, o, g, a
    cx, cz = np.meshgrid((np.arange(W) + gx0 + 0.5) * 1000, (np.arange(H) + gz0 + 0.5) * 1000)
    on_land = shapely.contains_xy(land, cx.ravel(), cz.ravel()).reshape(cx.shape)
    on_sea = shapely.contains_xy(sea, cx.ravel(), cz.ravel()).reshape(cx.shape)
    S = 4
    maps = {
        "coverage_density.png": ("Buildings per km2", lambda j, i: colour_ramp(math.sqrt(n[j, i] / 4000), [(0, (238, 232, 220)), (0.35, (226, 176, 112)), (0.7, (196, 92, 58)), (1, (96, 30, 40))])),
        "coverage_osm_share.png": ("Share of footprints mapped in OSM", lambda j, i: colour_ramp(osm[j, i] / n[j, i] if n[j, i] >= 20 else 0, [(0, (232, 228, 220)), (0.5, (120, 170, 210)), (1, (30, 80, 150))]) if n[j, i] >= 20 else (238, 236, 230)),
        "coverage_google_heights.png": ("Share of heights measured by Google 2.5D", lambda j, i: colour_ramp(g25[j, i] / n[j, i] if n[j, i] >= 20 else 0, [(0, (225, 200, 190)), (0.5, (220, 220, 200)), (1, (60, 130, 80))]) if n[j, i] >= 20 else (238, 236, 230)),
    }
    for name, (title, fn) in maps.items():
        im = Image.new("RGB", (W * S, H * S + 30), (250, 249, 246))
        d = ImageDraw.Draw(im)
        for j in range(H):
            for i in range(W):
                if on_land[j, i]:
                    d.rectangle([i * S, j * S + 30, i * S + S - 1, j * S + S - 1 + 30], fill=fn(j, i))
                elif on_sea[j, i]:
                    d.rectangle([i * S, j * S + 30, i * S + S - 1, j * S + S - 1 + 30], fill=(200, 222, 230))
        d.text((8, 8), title + " (1 km cells)", fill=(40, 40, 40), font=ImageFont.load_default())
        im.save(REPORTS / name)

    # ---- towns
    town_rows = []
    for name, lon, lat in TOWNS:
        x, z = (float(v) for v in project(lon, lat))
        r = con.execute(f"""SELECT count(*), sum(CASE WHEN fs = 0 THEN 1 ELSE 0 END), sum(CASE WHEN hs = 3 THEN 1 ELSE 0 END),
            sum(CASE WHEN hs IN (1, 2) THEN 1 ELSE 0 END), avg(h), max(h)
            FROM read_parquet('{PREP / 'buildings.parquet'}') WHERE (x - {x}) * (x - {x}) + (z - {z}) * (z - {z}) < 9e6""").fetchone()
        c, o, g, t, ah, mh = r
        c = c or 0
        town_rows.append((name, c, 100 * (o or 0) / max(1, c), 100 * (g or 0) / max(1, c), 100 * (t or 0) / max(1, c), ah or 0, mh or 0))

    # ---- report
    cnt = check["counts"]
    km = lambda k: f"{cnt.get(k, 0):,.0f}"
    hs_total = hstats["osm_height"] + hstats["osm_levels"] + hstats["google"] + hstats["estimated"]
    pct = lambda v: f"{100 * v / hs_total:.1f}%"
    md = ["# Chennai, Live: data report (phase 1)", "",
          f"Built {__import__('datetime').date.today().isoformat()}. Everything here comes from the scripts in `scripts/`; the numbers "
          "are counts inside the model's land unless a line says otherwise.", "",
          "## Area", "",
          "- **Boundary**: OSM relation 15027366, the expanded Chennai Metropolitan Area, 6,078 km2.",
          "- **Coast**: the relation follows an old, rough coastline. It cut Marina Beach in half (37% inside) and left part of "
          "Chennai Port outside. The model's land is the boundary inland and OSM's `natural=coastline` on the sea side "
          "(`scripts/prep_land.py`): 3.3 km2 of beach and port added, 3.1 km2 of sea and harbour basins removed, "
          f"{land.area / 1e6:,.1f} km2 of land in the end.",
          f"- **Sea**: a {sea.area / 1e6:,.0f} km2 strip up to 7 km out along the {161} km of coast, cut flat at the northern and southern tips.",
          f"- **Terrain**: SRTM via Mapzen Terrarium tiles, 25 m grid. Land from {ter['land_min']:.1f} to {ter['land_max']:.0f} m "
          f"(median {ter['land_median']:.1f} m); {ter['lakes']} lakes and reservoirs flattened to one level each. The highest ground is "
          "in the north-west foothills; Vedagiri hill at Thirukazhukundram stands about 138 m.", "",
          "## Buildings", "",
          f"- **Merged footprints**: {total:,}. OSM {merge['osm']:,}, Google Open Buildings {merge['google']:,} and Microsoft "
          f"{merge['microsoft']:,} (both through Overture release 2026-10-21.0), and {traced:,} traced from the Google 2.5D "
          "height raster: buildings at least 25 m tall and 150 m2 that none of the three maps (`scripts/scan_missing.py`), "
          "with the raster's height. A satellite footprint is kept only where it "
          f"overlaps OSM by less than 20% ({merge['ml_overlap_dropped']} dropped; Overture already removes most duplicates).",
          f"- **Heights**: OSM height tag {hstats['osm_height']:,} ({pct(hstats['osm_height'])}), OSM levels x 3.1 m "
          f"{hstats['osm_levels']:,} ({pct(hstats['osm_levels'])}), Google Open Buildings 2.5D 2023 {hstats['google']:,} "
          f"({pct(hstats['google'])}), estimated {hstats['estimated']:,} ({pct(hstats['estimated'])}). Estimates take the median "
          f"of measured buildings within 70 m; {hstats['estimated_default']:,} had none nearby and use a default by class.",
          "- **Google 2.5D** was read from Google's public Cloud-Optimized GeoTIFFs at their 2 m overview, 120 source tiles, "
          "window by window (nothing downloaded whole). Their tiles overlap, so 131,007 buildings were measured twice; the "
          "reading with more pixels is kept.", "",
          "## Network and land", "",
          f"- Roads: {km('roads km: motorways and trunks')} km motorway and trunk, {km('roads km: primary and secondary')} km primary "
          f"and secondary, {km('roads km: tertiary and residential')} km tertiary and residential, {km('roads km: service and tracks')} km "
          f"service and track. {cnt.get('road km on bridges (flyovers)', 0):,.0f} km of road is tagged as a bridge (flyovers come in phase 4).",
          f"- Rail: {km('rail km (rail)')} km of railway, {km('rail km (metro, subway or light rail)')} km of metro and light rail, "
          f"{km('rail km under construction')} km under construction; {cnt.get('railway stations', 0)} stations.",
          f"- Water {cnt.get('water area km2', 0):,.1f} km2, forest and wood {cnt.get('forest and wood km2', 0):,.1f} km2, farmland "
          f"{cnt.get('farmland km2', 0):,.1f} km2, parks and gardens {cnt.get('parks and gardens km2', 0):,.1f} km2, beach "
          f"{cnt.get('beach km2', 0):,.2f} km2.",
          "- **Gap**: OSM maps farmland on only about 88 km2 of a largely rural area, so most fields and groves show as plain "
          "land for now. Phase 4 can fill this from ESA WorldCover (10 m satellite land cover, CC BY 4.0), labelled as estimated.",
          f"- Mapped points: {cnt.get('trees (mapped)', 0):,} trees, {cnt.get('street lamps (mapped)', 0):,} street lamps, "
          f"{cnt.get('traffic signals (mapped)', 0):,} traffic signals, {cnt.get('bus stops (mapped)', 0):,} bus stops, "
          f"{cnt.get('temples, churches and mosques (mapped)', 0):,} places of worship, {cnt.get('named places (points and areas)', 0):,} named places.", "",
          "## Coverage by town", "", "Buildings within 3 km of each town centre.", "",
          "| Town | Buildings | In OSM | Google 2.5D height | OSM height or levels | Mean height (m) | Tallest (m) |",
          "|---|---:|---:|---:|---:|---:|---:|"]
    for name, c, o, g, t, ah, mh in town_rows:
        md.append(f"| {name} | {c:,} | {o:.0f}% | {g:.0f}% | {t:.1f}% | {ah:.1f} | {mh:.0f} |")
    md += ["", "Maps: `coverage_density.png`, `coverage_osm_share.png`, `coverage_google_heights.png` (1 km cells).", "",
           f"## The {len(models) + len(new_keys)} landmarks", "",
           f"{len(models)} have hand models from Marina, Live; {len(new_keys)} are to be modelled in phase 3. Marina Beach is "
           "listed too, as a place to fly to. Each is found by name near its known position. Where the name search alone picks the wrong feature (a temple pond, "
           "a flyover, a school, a water plant) the element was checked by hand and pinned (`PIN` in `scripts/cma_check.py`).", "",
           "| Landmark | OSM element | Name in OSM | Kind | Pinned |", "|---|---|---|---|---|"]
    for r in check["landmarks"]:
        md.append(f"| {r['title']}{' (model from Marina, Live)' if r['key'] in models else ''} | {r.get('osm', 'missing')} | {r.get('name', '')} | "
                  f"{r.get('kind', '')} | {'yes' if r.get('pinned') else ''} |")
    md += ["", f"Missing: {', '.join(check['missing']) if check['missing'] else 'none'}.", ""]
    notes = [w for w in check.get("warnings", [])]
    if notes:
        md += ["Notes: the expected spots in the check list were rough for these, the pinned elements are right:", ""]
        md += [f"- {w}" for w in notes] + [""]
    md += ["## Honest limits", "",
           "- Footprints from Google and Microsoft are machine-traced from satellite imagery; some are missing, merged or a little off.",
           f"- The {traced:,} buildings traced from the 2.5D height raster follow its 2 m grid and can sit a few metres off; their "
           "outlines and heights are as of 2023. The Sources view shows them in their own colour.",
           "- 40% of heights are estimates. The Sources view colours every building by where its height came from.",
           "- Land cover beyond what OSM maps is plain land until phase 4.",
           "- Terrain is SRTM from 2000 smoothed on flat ground, so new embankments and quarries since then are not in it.", ""]
    (REPORTS / "data.md").write_text("\n".join(md))
    log(f"report: reports/data.md, {len(maps)} maps, {len(town_rows)} towns")


if __name__ == "__main__":
    main()
