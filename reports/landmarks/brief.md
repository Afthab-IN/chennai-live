# Landmark modelling brief (Chennai, Live, phase 3)

You are building hand-modelled landmark meshes for **Chennai, Live**, a three.js model of the whole
Chennai Metropolitan Area (6,078 km², 2.5 million buildings streamed in tiles). The project is at
`/Users/afthab/claude/chennai-live`. It grew out of Marina, Live, whose 14 landmark models are in
`src/landmarks/models/` and set the bar: stylised, low-poly, instantly recognisable.

The owner cares about every small detail and about accuracy. Get the real layout, proportions,
heights, tier counts and colours right, from the mapped data and from reliable references.

## Your role

You are an expert three.js modeller.

- Model with three.js primitives and simple custom BufferGeometry (boxes, cylinders, lathes, extrudes, tubes). The look is stylised, not photoreal, and uses no textures.
- Keep each landmark light. Merge static parts, share materials, and use InstancedMesh for anything repeated (sculpture niches, kalasams, pillars, cranes, containers, buses).
- Recognisability comes first. Get the silhouette, the proportions and the one or two signature details right before adding anything else.

## Read these first

- `src/landmarks/kit.ts`: the Kit API.
  - `kit.mat(name)` takes the fixed palette. Temple, port and bus colours were added for this phase; see the MatName union.
  - `kit.mesh`, `kit.merge`.
  - `kit.frame`, `kit.toLocal`, `kit.ringLocal`.
  - `kit.features(lm, kind)` and `kit.feature(lm, idOrName)`.
- `src/data/types.ts`: the `Landmark` and `Feature` records.
- Example models:
  - `src/landmarks/models/st_marys_church.ts` (small and clear).
  - `src/landmarks/models/lighthouse.ts`.
  - `src/landmarks/models/ripon_building.ts`.
- Shared helpers:
  - `_stadium.ts`: the `Soup` geometry batcher, `sweep`, `rake`.
  - `_heritage.ts`: plans, walls, roofs, bands, parapets, openings, pilasters, domes, finials, chhatris, minarets, clocks, `finish`.
  - `_towers.ts`: `Parts`, `prism`, `archShape`, `squareCap`, `pinnacle`, `ribbon`.
  - Reuse these. New shared helpers go in a new `_<name>.ts` file.
- Your landmark's record is in `public/data/index.json`, under `landmarks`, matched by `key`. It holds:
  - `x`, `z`, `ground`, `angle`, `length`, `width`, `ring`, `parts`, `front`.
  - `features`: the mapped parts of the site, such as buildings, satellite footprints with measured heights (`bh`), water, walls, steps, cranes and piers.
- The full raw context around the site is in `raw/lm/<key>.json`. It has every OSM area, line and point in the zone, with tags, and every building with its height and height source.
- If you need more, query the data yourself:
  - `raw/osm/{areas,lines,points}.parquet`: tags as JSON in `t`; WKB hex in lon/lat in `g`.
  - Use DuckDB from `.venv/bin/python`.
  - Project with `scripts/common.py` `project(lon, lat)`.

## Frame and data rules

- Units are metres with +y up. The holder is placed at `(lm.x, lm.ground, lm.z)` and rotated by `-kit.frame(lm).angle`.
- In the model frame:
  - +x runs along the footprint's long axis.
  - +z faces the landmark's front (`lm.front`, towards its main road), when it has one.
- Get the site outline from `kit.ringLocal(lm)` and the mapped parts from `kit.features(...)`. Both are already converted to the model frame.
- **Never hard-code world coordinates.** Derive the positions of mapped things from the record at build time.
- Things that are not mapped, such as a gopuram on the east side of a compound wall, are placed relative to the mapped outline. Hard-coded model-frame offsets are fine for those.
- Each feature has `y`, the terrain height at the feature, and lines may have `ly`, the height per vertex. Subtract `lm.ground` to get the height relative to your origin. This matters on hills.
- Mapped is mapped and illustrated is illustrated. Say which is which:
  - In a header comment in each model file, with the OSM ids used and the references for heights and details.
  - In the `notes` string you return, one or two sentences.
- Do not present guesses as survey data.
- The cardinal directions in the model frame are `kit.toLocal(lm, lm.x + 1, lm.z)` (east) and `kit.toLocal(lm, lm.x, lm.z - 1)` (north). Real temples are aligned to them (most face east), so place unmapped gateways by the real compass, not by the frame's front.
- Features can be missing after an OSM update. Look them up by id or name, and skip a part cleanly (no throw) when it is not there.
- The city tiles already draw the ground at street level as flat decals: mapped water, roads, parks, paving and land cover. Do not draw flat ground surfaces of your own at y = 0, because they z-fight. Raised surfaces are fine, such as a stone courtyard 0.3 m up or a plinth.
- The terrain under a site is not perfectly flat. Start plinths and walls at about -1.5 m so nothing floats where the ground dips.
- Temple tanks: the water stays the tiles' flat water at ground level, so do not draw water. The terrain cannot be cut, so a sunken tank is not possible. Model the tank as stepped ghats rising from the water's edge to a walkway and parapet about 1.2 to 2 m above the street, with the central mandapam (neerazhi mandapam) on its platform where one exists. In a miniature this reads correctly as a tank.
- Night: anything that should glow uses the glowing materials (`windowLit`, `lamp`, `sign`, `floodlight`, `clockFace`, `aviationRed`). `beam` is for light cones. Temples are usually floodlit and have lit lamps at the gopuram entrances.

## Budget

- Small monuments: 1k to 8k triangles.
- Temples, churches and civic buildings: 8k to 30k.
- Big complexes (airport terminals, port, museum campus, Ekambareswarar, Varadharaja): up to about 60k each.
- Repeated detail is instanced.
- Report the triangle count from the gallery.

## How to check your work

1. The dev server is already running on port 5313. Do not start another.
2. Typecheck. It must pass.

```bash
npx tsc --noEmit -p .
```

3. Take headless screenshots in the gallery. It draws your model on the mapped site, with outlines of every mapped feature (blue water, grey OSM buildings, orange satellite footprints, dark walls, red steps, green others). The red loop is the site ring and the blue arrow is the front.

```bash
node scripts/snap.mjs <key> --out=reports/_tmp/lm/<key>-iso.png
```

   Options:
   - `--az=35`: camera azimuth in degrees, measured in the model frame.
   - `--view=iso|side|top`.
   - `--night`.
   - `--zoom=2`: magnify.
   - `--cx= --cz=`: centre on a model-frame point, for big sites.

4. Read your PNGs, compare them with what the real landmark looks like, and iterate until the silhouette and the signature details are right. At minimum, check:
   - an iso view from two sides;
   - a side view;
   - a top view over the mapped outlines;
   - a night view.

## Rules

- Only create or edit your own model files, `src/landmarks/models/<key>.ts`, plus new `_<helper>.ts` files you create.
- Do not edit `kit.ts`, the gallery, `main.ts`, the scripts or the data. If you need a kit change, say so in your report.
- Do not install packages, download files, commit, or run the tile build.
- Copy style for `notes` and comments: plain sentences, no em dashes and no double hyphens.
- Use WebSearch or WebFetch to check facts (Wikipedia, ASI, official sites, photos described in articles). Note the sources in the header comment.
- Report back with:
  - the files you wrote;
  - the triangle count per landmark;
  - the screenshots you checked (paths);
  - what is mapped and what is illustrated;
  - anything you had to guess or could not verify;
  - any kit change you would like.
