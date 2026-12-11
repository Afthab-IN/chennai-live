# Trace the missing towers of Purva Windermere (Pallikaranai)

Read reports/landmarks/brief.md and brief-modern.md first (kit, rules, working economically). No commits; do not run a full tile rebuild (rebuild only this site: `.venv/bin/python scripts/build_tiles.py --landmarks --sites purva_windermere --workers 2`). Do not edit build_tiles.py (ask for record changes in your report).

## The problem
src/landmarks/models/purva_windermere.ts draws only the blocks the map data has footprints for (about a dozen) out of the township's 48 original towers (22 blocks, stilt + 7, about 25 m, complete since about 2017; 2,044 homes). The middle of the site is bare ground. The record is `purva_windermere` in scripts/build_tiles.py, anchored on OSM w715543613 (729 by 643 m), centre about 12.9319 N, 80.1947 E. Lakevista (Phase IV, under construction in October 2026) is NOT to be drawn; the original A to E groups only (A1-A6, B1-B4, C1-C11, D1-D16, E1-E11 in the September 2026 environmental amendment; the old brochure uses other labels).

## What to do
1. Look at the satellite imagery (Esri World Imagery in the browser pane, and the project's own tools: scripts/fp_overlay.py and fp_sheet.py draw footprints over imagery; scripts/scan_missing.py shows how towers were traced from the Google 2.5D height raster; public/data/lm/purva_windermere.json holds the footprints the model already reads). Find every original tower that has no footprint. The towers stand in rows, in a regular rectangular plan, so repeating a traced block's size and orientation along the rows is allowed when the imagery agrees.
2. Trace each missing tower or block as a lon/lat ring (corner points, 6 decimals), and give its height from the Google 2.5D raster where it reads (otherwise stilt + 7 = about 25 m, and say so).
3. Make the model draw them. Add a small optional `extra` field to ComplexSpec in src/landmarks/models/_builders.ts: a list of `{ ring: [lon, lat][], floors?: number, id?: string }` drawn with the same tower or block style as the footprints (place them with the LonLat helper in _lonlat.ts, as hiranandani_parks.ts and the first batch did for traced blocks). It must not change any other model (the default is no extra blocks). Keep triangle counts near 25k or below; if the full set costs more, use the cheaper repeated facade the other builder models use.
4. Fill the extra list in purva_windermere.ts. Check the whole site in iso and top views against the imagery, and a night view.

## Report
The count traced, how many towers the site should have against how many are now drawn, which traced blocks are uncertain, the triangle count, the files, the screenshot paths, and any record change you want (for example a tighter site ring). Work economically and stop at once if a usage limit is reached; the owner forbids extra credits.
