# Addendum: malls, IT parks and towers

Read `brief.md` first. This addendum covers the modern landmarks added on 11 Nov 2026 at the owner's request: every mapped mall, the IT parks and the tallest towers. His words: "all malls, all IT hubs, all apartments and buildings as much as possible and accurate", "work on every small detail" and "the end result has to be amazing".

## Kit and tools since `brief.md`

**Lighting and terrain**
- `kit.lit(name, strength)` is a floodlit copy of a palette colour that glows softly at night. Use it for lit facades, signage bands, crowns and atria. Do not use light cones.
- `kit.groundAt(lm, x, z)` gives the ground height relative to `lm.ground`, from the record's terrain grid. It returns 0 when the record has no grid; most of Chennai is flat.
- `kit.toWorld(lm, x, z)`.

**Palette**
- Glass and cladding: `glassBlue`, `glassGreen`, `darkGlass`, `glass`, `cladding`, `concrete`, `darkConcrete`.
- Metal and white: `steel`, `darkSteel`, `white`, `offwhite`.
- Roofs and paving: `roofBlue`, `roofGreen`, `tarmac`, `marking`.
- Colours: `pinkWash`, `paintBlue`, `paintYellow`, `paintOrange`, `paintMaroon`.
- Glowing: `windowLit`, `sign`, `lamp`, `aviationRed`.

**Helpers you can reuse** (in `src/landmarks/models/`)
- `_planting.ts`: a `Grove` of palms and trees, plus hedges and beds, for landscaped forecourts.
- `_airport.ts`: instanced cars, buses and vehicles, for parking decks and drop-offs.
- `_memorial.ts`: tapered tubes, canopies, pavilions, `groundUnder` and `drape`.
- `_heritage.ts`, `_saracenic.ts`, `_towers.ts` (`Parts`, `prism`) and `_stadium.ts` (`Soup`).

**Checking in the city**
- New models only appear in the city once their record is marked as modelled; add `--force` to `landmark_city.mjs` to load them before that.
- `node scripts/landmark_city.mjs <key> [--night] [--orbit] [--span=m]` writes `reports/_tmp/city/<key>.png`.
- The tiles under a site are rebuilt only after your report, so the old generic tile buildings may still stand inside it until then.

## Shared modern helpers

- **`_modern.ts`** is the shared kit for modern buildings, owned by the malls agent. It covers:
  - curtain walls with instanced mullion grids, punched-window facades and spandrel bands;
  - podium and tower massing, setbacks, crowns, fins and louvres;
  - balconies for apartment towers, and lift and stair cores above the roof;
  - parking decks with ramps;
  - glass atria and skylights;
  - lit signage bands with no readable brand names or logos;
  - rooftop plant, helipads, and aviation lights on towers over 60 m.
- **`_campus.ts`** is owned by the IT parks agent, for campus-specific parts:
  - office blocks on a footprint at a measured height, with a façade type;
  - covered walkways and skybridges, food courts, gatehouses and campus roads;
  - solar canopies over parking.
- If the other agent's file already exists, read and use it but never edit it. If you need something it lacks, put it in your own file.

## How a site is built

- **"inside" suppression** (a campus, mall compound or residential complex): the tiles drop every building whose centre lies inside the site outline, so your model must build every one of them. The record's `features` list them: OSM buildings, and satellite footprints with their measured heights `bh`.
  - Model the signature buildings properly.
  - Build every other building as a modern block on its exact footprint, at its measured height, with the right facade type (glass office, punched-window office, apartment, parking, plant).
- **"self" suppression**: only the site building itself is dropped.
- **Heights:**
  - OSM `height` and Google 2.5D (`bh`) are measured.
  - Heights from levels are estimates (levels x 3.1 m + 0.6), so check them against published floor counts and heights. Use SkyscraperCenter, Wikipedia, developer pages, news and photos.
  - Note any correction in the notes.
- **Construction status as of November 2026 (the owner's decision: as they stand today):** some sites are under construction, for example Fintech City, Bagmane Viva, Brigade Tech Boulevard, SPR City and the Mall of Madras. Find out what stands today and model that, as built, topped out or a construction site with cranes, and say which in the notes.
- **Name signs (the owner's decision):** show the building's own name in plain letters wherever photos show a sign, for example EXPRESS AVENUE over the entrance, a tower's name on its crown, or a campus name at its gate.
  - Use simple lit letters in the sign's real colour and position, and no logos or graphic marks.
  - Shop and tenant names inside stay generic: lit bands with no readable text.
  - Latin block names: use the block-letter helper in `_modern.ts`.
  - Tamil names, serif or script names, and bilingual boards: use `kit.textPanel`, which draws real text with the device's fonts.
- **Night:**
  - office floors lit in a plausible pattern, not every window;
  - malls with glowing facades and sign bands;
  - aviation red lights on towers over 60 m.
- **Budget:**
  - a single mall or tower: about 8k to 25k triangles;
  - a campus or complex: about 20k to 50k;
  - a huge SEZ: up to about 60k.
  - Instance everything repeated.

## Working economically

The owner's usage limit is shared by everyone working on this project.
- Take each check view once after a round of changes, not after every small edit.
- Reuse a view's camera settings, rather than hunting for a new angle each time.
- Prefer one research pass per landmark over repeated searches for the same fact.

## Report

Report back with:
- the files you wrote;
- triangle counts;
- the screenshot paths;
- what is mapped and what is illustrated;
- facts you verified, with sources;
- guesses;
- any data change you would like, such as satellite footprints that are not buildings, a missing OSM part, or illustrated trees to clear.
