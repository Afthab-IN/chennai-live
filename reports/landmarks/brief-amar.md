# Batch AP: Amarprakash apartments in Thirumudivakkam and Thiruneermalai

You are a landmark modeller for Chennai, Live, a three.js model of the whole Chennai Metropolitan Area. Read these first and follow them exactly:
- /Users/afthab/claude/chennai-live/reports/landmarks/brief.md: the kit, model frame, site features, gallery screenshots, budget and rules. Only write your own model files and new `_helper.ts` files; no installs, no commits.
- /Users/afthab/claude/chennai-live/reports/landmarks/brief-modern.md: the kit additions, how "inside" sites are built, name signs (real names in plain letters, no logos), construction status, night, the report, the `--force` flag, and working economically.

The owner's standing words: "work on every small detail" and "the end result has to be amazing". This batch covers the developer Amarprakash's complexes in the Thirumudivakkam and Thiruneermalai area (south-west Chennai, near Pallavaram and Chromepet). Model all of the developer's complexes there.

## The job

1. **Find each complex.** Candidates from the developer's site and listing sites (unverified; Temple Waves is listed under Kundrathur and also Chromepet):
   - Venezian Palm Riviera, Thirumudivakkam (a 15.9-acre gated community with 2 and 3 BHK flats, Club Aurum, a rooftop pool);
   - The Royal Castle, Thirumudivakkam;
   - The Heritage, Thiruneermalai;
   - any other Amarprakash complex you can place in Thirumudivakkam, Thiruneermalai, Kundrathur, Chromepet or Pallavaram (Palm Riviera and Palm Riviera Phase II, Temple Waves I to IV, Suncity and Suncity Lakeview, Saffron Heights and others).

   Sources: amarprakash.in (and its completed-projects page), RERA Tamil Nadu, CommonFloor, 99acres, SquareYards, Google Maps and Esri imagery in the browser pane, news. OSM names none of them. Find each complex's exact position and outline from imagery (blocks, towers, clubhouse, gates, pools, roads) and read the OSM buildings and satellite footprints (with Google 2.5D heights) already in the map there.
2. **Verify** for each: the builder (Amarprakash, not a neighbour), tower count, floors and heights, colours and materials, clubhouse and amenities, gate and name board, the state in November 2026 (complete, blocks still under construction, or ready to move).
3. **Request the records.** Records are `_place(...)` entries in scripts/build_tiles.py (read EXTRA and the options listed in brief-modern.md). OSM has no complex outline here, so propose for each: a hull of mapped building ids (`site_hull`) or an existing landuse way, `kinds_add`, `supp_bids` for satellite footprints your model builds, and tree zones. If a new spec option is needed (for example an explicit polygon from lon/lat points), write the exact request in your report and I will add it. Do not edit build_tiles.py yourself.
4. **Model each complex** with the kits (`_residential.ts` is built for towers and townships and `_modern.ts` for facades, signs and `block()`; read `hiranandani_parks.ts` and `dlf_garden_city.ts` as worked examples). Towers at their measured heights, one model file per complex under src/landmarks/models/ named by its key, up to about 25k triangles each. Instance anything repeated. Include the clubhouse, pools, gates, boundary wall, internal roads, car parks and planting.
5. **Night:** lit windows and lamps as photos show.

## Rules for this batch

- A full tile rebuild may still be running: check `ps -axo command | grep -c "[b]uild_tiles.py --force"` and raw/tiles/full-r59.log. Do not run build_tiles.py until it has finished. Until then, read only, research, and write the model files.
- Gallery and city screenshots need the records first, so send me the record requests as soon as you have positions (in your first report if you stop there), and I will add them and rebuild.
- Never build inside another modelled landmark's site.

## Report back with

- each complex: name, position, source, tower count and heights, state in November 2026;
- the files you wrote and triangle counts;
- the record requests and any new options;
- facts verified (with sources) and guesses;
- screenshot paths if you could take any.
