# Chennai, Live

An interactive 3D model of the whole Chennai Metropolitan Area, from Pulicat and Ponneri in the north to Mamallapuram and Chengalpattu in the south, and Kancheepuram and Arakkonam in the west. It is a static Vite + TypeScript + three.js site with all data preprocessed offline.

The site is a Vite + TypeScript + three.js app in src/. The data pipeline in scripts/ (Python) writes everything the site reads to public/data/.

It grew out of [Marina, Live](https://afthab-in.github.io/marina-live/), and reuses its look, shaders and 14 landmark models.

A preview is live at [afthab-in.github.io/chennai-live](https://afthab-in.github.io/chennai-live/).

## Area

- OpenStreetMap relation 15027366, the expanded Chennai Metropolitan Area (6,078 km2).
- Inland, the model is cut along that boundary. On the sea side it follows OSM's coastline, because the relation follows an old coastline that cut Marina Beach in half.
- A 916 km2 strip of sea runs up to 7 km out along 161 km of coast.
- Coordinates are UTM zone 44N (EPSG:32644) in metres from 421000 E, 1446000 N (next to Chennai Central): x east, z south, y up.

## How the city streams

- The city is cut into tiles at four levels.
  - 1 km tiles with full detail: every footprint with facades, road polygons, markings and zebra crossings, rail, trees, street lamps and rooftop tanks.
  - 4 km tiles where every building is a box.
  - 16 km and 64 km tiles, where buildings merge into city blocks on a 30 m and a 120 m grid, and the ground is tinted by how built-up it is.
- The browser picks the level for each tile from how many metres one screen pixel covers.
- Tiles load in a pool of web workers, which build all the geometry off the main thread.
- The browser shows the coarser tile until all its children are ready.
- When memory passes a budget (about 340 MB, or 160 MB on phones), the least recently used tiles are dropped.
- Roads far away are drawn as ribbons that stay at least a pixel or two wide. At night the main roads glow.
- Built so far: 7,891 tiles, about 190 MB, in `public/data/t/<level>/<x>_<z>.bin` (gzip). `public/data/index.json` (0.37 MB) lists every tile and landmark, each landmark's mapped parts are in `public/data/lm/<key>.json`, and `public/data/labels.json` holds 1,599 place, 180 station and 224 water labels.

## Running the site

1. Install. This installs three, earcut, Vite and TypeScript (about 100 MB in node_modules).

```bash
npm install
```

2. Develop. Then open the local URL that is printed.

```bash
npm run dev
```

3. Build. This typechecks, then writes a static site to dist/, including dist/data/.

```bash
npm run build
```

The build uses relative paths, so dist/ works at the root of a domain or under a sub-path such as GitHub Pages.

Add `?q=lite` to the URL to force the lighter phone settings, or `?q=high` to force full quality.

- `?at=<landmark key>` or `?at=x,z,span` opens the view on a place, for example `?at=chepauk_stadium`.
- `?t=21` sets the hour.

## Data pipeline

1. Set up the environment. This installs numpy, shapely, duckdb, rasterio, pillow and osmium.

```bash
python3 -m venv .venv && .venv/bin/pip install -r scripts/requirements.txt
```

Then run these in order.

2. Fetch the CMA boundary from Overpass.

```bash
.venv/bin/python scripts/fetch_boundary.py
```

3. Download Geofabrik's Southern Zone extract (about 560 MB) to `raw/osm/southern-zone-latest.osm.pbf` from https://download.geofabrik.de/asia/india/southern-zone.html.

4. Run one streaming pass with pyosmium that keeps points, lines and areas in the CMA box (about 5 minutes).

```bash
.venv/bin/python scripts/osm_extract.py
```

5. Fetch SRTM terrain from Mapzen Terrarium tiles on AWS (616 tiles) onto a 25 m grid.

```bash
.venv/bin/python scripts/fetch_terrain.py
```

6. Fetch Overture buildings for the CMA box (about 3.2 million), read from the public S3 bucket with DuckDB.

```bash
.venv/bin/python scripts/fetch_overture.py
```

7. Merge the footprints: OSM first, then Google and Microsoft footprints where OSM has none.

```bash
.venv/bin/python scripts/merge_buildings.py
```

8. Read Google Open Buildings 2.5D heights at 2 m, range-read from Google's public Cloud-Optimized GeoTIFFs (about 20 minutes, nothing downloaded whole).

```bash
.venv/bin/python scripts/heights_2p5d.py
```

9. Build the land outline.

```bash
.venv/bin/python scripts/prep_land.py
```

10. Build the smoothed terrain, with real hills and flat lakes.

```bash
.venv/bin/python scripts/prep_terrain.py
```

11. Write one table of every building with its height and its source.

```bash
.venv/bin/python scripts/prep_buildings.py
```

12. Run the landmark check.

```bash
.venv/bin/python scripts/cma_check.py
```

13. Write `reports/data.md`.

```bash
.venv/bin/python scripts/report_cma.py
```

14. Build the tile pyramid (about 11 minutes). Finished units are recorded in `raw/tiles/done/`, so an interrupted build resumes.

```bash
.venv/bin/python scripts/build_tiles.py --workers 4
```

15. Build the labels.

```bash
.venv/bin/python scripts/build_labels.py
```

## What's in the model

- 2,534,231 buildings: 413,469 from OpenStreetMap, 1,860,585 Google Open Buildings and 260,177 Microsoft footprints (through Overture Maps). The tiles draw 2,504,395 of them; the landmark models rebuild the rest.
- Heights: 59% Google Open Buildings 2.5D (2023), 0.4% OSM height or levels, and 40% estimated from measured buildings within 70 m. The Sources view colours every building by where its height came from.
- Every road (about 34,000 km), railway, metro line, river, lake and park mapped in OSM. Terrain from SRTM.
- 200 hand-modelled landmarks, each standing on its mapped outline and built from the mapped parts of its site:
  - 14 from Marina, Live: Chepauk and Nehru stadiums, the lighthouse, LIC, Chennai Central, Napier Bridge, Fort St George, St Mary's, the High Court, Ripon Building, Chepauk Palace, Presidency College, Senate House and the PWD building;
  - temples, churches and mosques, from Kapaleeshwarar and San Thome to the Kancheepuram temples, Thiruttani and Thiruvalangadu;
  - Mamallapuram's monuments: the Shore Temple, the Five Rathas, Arjuna's Penance and the hill;
  - civic and heritage buildings and memorials: Egmore station, the Government Museum, Valluvar Kottam, the Marina memorials, Gandhi Mandapam and the Guindy memorials, Rajaji Hall, Dare House, Fort Geldria and the Dutch cemetery at Pulicat;
  - the airport, CMBT, Kilambakkam, and the Chennai and Kamarajar ports;
  - 30 IT parks, 15 malls, 22 famous stores, 9 cinemas and 5 groups of tall towers;
  - 9 universities and colleges and 8 hospitals;
  - parks and places to visit: the Vandalur zoo, the theme parks, the Theosophical Society, DakshinaChitra, the Rail Museum, Guindy Race Course and more.
- Each landmark's sources, and which of its parts are mapped, verified or illustrated, are in [reports/landmarks/accuracy.md](reports/landmarks/accuracy.md) and in the header of its file in src/landmarks/models/.
- Time of day with the real Chennai sun path, a season slider, shadows, lit windows at night, the sea with waves, labels in English and Tamil, and a miniature (tilt-shift) lens.

## Mapped and illustrated

Mapped means the data comes from a real dataset, at its real position. This covers footprints, roads, rail, coastline, water, parks, 1,805 trees and 1,782 street lamps mapped in OSM.

Illustrated means the scene draws it for effect, not from survey data. This covers facades, rooftop tanks, waves, the extra street trees and lamps, and the parts of landmark models that no map, photo or published figure shows (each model's notes say which). Each illustrated tree and lamp is flagged as illustrated in the data. Far away, buildings are boxes, then city blocks. Zoom in to see every footprint.

Chennai has no public tree census, so illustrated trees are never presented as surveyed.

Estimated means the data comes from a real source but is not mapped feature by feature. This covers lanes where OSM has no lane count, and land cover where OSM maps none: fields, groves, scrub and wetland from ESA WorldCover 2021 (10 m satellite classes). OSM always wins where it maps something.

Illustrated also covers the traffic on main roads, the trains (typical frequencies, not timetables), the beach crowds and fishing boats, and the type-based colours and facades of ordinary buildings (the type itself comes from OSM tags where mapped, otherwise it is estimated from height, size and land use).

Not yet: real timetables and flights (phase 8).

## Status

Phases 1 (data at scale), 2 (the streaming engine and the base city), 3 (200 landmark models) and most of 4 (city-scale details) are done.

Phase 4 so far:
- **Roads:** the whole area's roads and rail form one network (lanes, direction, speed class, junctions, signals). Flyovers, bridges and the MRTS and Metro viaducts stand on real decks with piers; works under construction are shown as they stand in November 2026.
- **Land cover:** ESA WorldCover fills ground OSM leaves unmapped, labelled as estimated.
- **Traced buildings:** 375 tall buildings missing from every footprint dataset, traced from the 2.5D height raster.
- **Traffic, trains and beach life:** illustrated, with signals, by the hour of day.
- **Building looks:** every building has a type with its own palette and facade.
- **No gaps (30 Nov):** rivers are lowered under 458 bridges and the Adyar under the airport runway bridge; underpasses up to 450 m are drawn in the near and far tiles; every bridge-tagged way has a deck except Napier Bridge, which has its own model; steep ground is shaded by slope.
- **Places:** 235 landmark records, among them 40 colleges and universities, six apartment complexes (four by Amarprakash, two by Jains) and Rajiv School of Excellence.

Phases left:
- 4 still to do: night polish, quarry and rock faces, more apartments from the developers he named;
- 5 labels and search (place search in English and Tamil is in, press `/`);
- 6 performance;
- 7 deploy to GitHub Pages;
- 8 the living city on timetables: flights, trains, metro and boats;
- 9 explore modes: drive, cycle, walk, take a boat or fly.

## Network and illustrated layers

- `scripts/prep_network.py` builds the road and rail network and the deck heights; `prep_traffic.py` cuts the main roads into `public/data/net/`; `prep_trains.py` writes `public/data/trains.json`; `prep_beach.py` writes `public/data/beach.json`.
- `scripts/prep_landcover.py` reads ESA WorldCover by window; `scan_missing.py` finds the traced buildings; `prep_building_types.py` writes the building types.
- The client layers are in `src/sim/` (traffic, trains, beach).

## Landmark models

- Each landmark is a record in scripts/build_tiles.py (MODELS and EXTRA). It holds the landmark's OSM outline, how the tiles suppress the buildings the model replaces (`inside`, `self` or `auto`), and which mapped parts the record carries. It also has options for tree clearings, terrain grids, labels and land cover.
- `.venv/bin/python scripts/build_tiles.py --landmarks --sites key1,key2` rebuilds the records and the tiles at those sites (a few minutes).
- Each model is a TypeScript file, src/landmarks/models/<key>.ts, built at load time from its record, with shared kits in the `_*.ts` files. Models load per site as the camera comes near and swap to one simple far mesh when it is far away.
- landmarks.html on the dev server shows one model at a time. `node scripts/landmark_city.mjs key1,key2 [--night]` screenshots models in the city.

## Sources and licences

- OpenStreetMap contributors (ODbL).
- Overture Maps Foundation buildings, including Google Open Buildings and Microsoft footprints (ODbL).
- Google Open Buildings 2.5D Temporal (CC BY 4.0).
- Mapzen Terrain Tiles via AWS Open Data (SRTM).
- ESA WorldCover 2021 v200, modified Copernicus Sentinel data (CC BY 4.0).
- three.js (MIT).
