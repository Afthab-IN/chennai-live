# Batch F6: the last eight sites (two modellers, F6a and F6b)

You are a landmark modeller for Chennai, Live, a three.js model of the whole Chennai Metropolitan Area. Your prompt says whether you do F6a or F6b; model only those four. Read these first and follow them exactly:
- /Users/afthab/claude/chennai-live/reports/landmarks/brief.md: the kit, model frame, site features, gallery screenshots, budget and rules. Only write your own model files and new `_helper.ts` files; no installs, no commits.
- /Users/afthab/claude/chennai-live/reports/landmarks/brief-modern.md: the kit additions, how sites are built, name signs (real names in plain letters, no logos), construction status, night, the report, the `--force` flag, and working economically.

The owner's standing words: "work on every small detail", "the end result has to be amazing" and "I hope you will be accurate to all other places as well". Another modeller works at the same time. If a city screenshot comes back as the whole-city view with fps 0, the dev page reloaded because the other modeller saved a file; just re-run that shot. Keep your scratch files in your own subfolder of the scratchpad, with names that will not clash.

## Tools

- **`_memorial.ts`:** ground helpers on the record's terrain (`groundUnder`, `drape`), pavilions, canopies, domed kiosks and sculpture. `marina_memorials.ts` and `gandhi_mandapam.ts` are worked examples.
- **`_heritage.ts`, `_saracenic.ts` and `_classical.ts`:** colonial buildings, colonnades, porticoes, domes and `statue()`. `fort_st_george.ts` is a worked example of a fort.
- **`_leisure.ts`** (lamps, benches, see-through grilles, fountains, amphitheatres, footbridges, huts, waterfalls), **`_zoo.ts`** (fences, railings, pools, rocks), **`_planting.ts`** (Grove, hedges and beds) and **`_rides.ts`** (small park buildings, kiosks, membrane roofs). `kalaignar_centenary_park.ts` is a worked example of a park.
- **`_vernacular.ts`:** Kerala and Tamil roofs, thatch, verandahs (built for DakshinaChitra).
- **Building kits:** `_modern.ts` (`block()`, facades, `sign()`, block letters for Latin names), `_campus.ts`, `_itparks.ts` (big halls and canopies), and `_port.ts` for boats and jetties.
- **Gates and boards:** `gateOn` and `signText` in `_medcampus.ts`, and `kit.textPanel` for Tamil and English boards.
- **Kit rules:** use the kits, never change their behaviour, and keep any additions backward compatible. Compare edges with `e.i`. Never build inside another modelled landmark's site.

## Records

- **Suppression differs per record** (see each below). Under "auto" or "self", only the site's own buildings are suppressed and neighbours stay with the tiles; ask for `supp_ids`, `supp_bids` or `supp_extra` if your model must replace more. A record with no suppression (`railway_museum`) keeps every tile building, so the model adds only what the tiles do not draw unless you ask for more to be suppressed.
- **Full context:** every mapped part, with all tags, is in /Users/afthab/claude/chennai-live/raw/lm/<key>.json (run `.venv/bin/python scripts/landmark_context.py <key>` if the file is missing).
- **Record options I can change per site:** `extra`, `exclude`, `union` and `site_hull` (OSM ids); `supp_ids`, `supp_bids` and `supp_extra`; `clear`, `clear_feats`, `clear_kinds` and `clear_pts` (lon, lat and radius in metres) to keep illustrated trees off; `thin`, `thin_zone` and `cover` (park, forest or green for unmapped grounds); `sub_add` (OSM id and name) for labels on unnamed parts. Ask for what each site needs and say exactly where.

## F6a: four places of history

- **`fort_geldria`:** Fort Geldria, the Dutch fort of 1613 at Pulicat, w103450655, with a 10 m terrain grid (use `kit.groundAt`). Show what stands now: the ruins, wall lines, gates and any restored parts, not the fort as built.
- **`dutch_cemetery_pulicat`:** the Dutch cemetery at Pulicat, w103432066: its wall, gate and the tombs with their carved headstones, as dated photos show them.
- **`madras_war_cemetery`:** the Madras War Cemetery at Nandambakkam, w32426899: the walls, gate, the Cross of Sacrifice, the 1939-1945 memorial, the 1914-1918 memorial moved there from the Fort, and the headstone rows (instanced, row counts from the CWGC plan and imagery).
- **`railway_museum`:** the Rail Museum at ICF, n4691858189 (no suppression, a 10 m terrain grid, `rail` features): the locomotives and carriages on their display tracks, the toy train line, the gallery buildings if you ask for them to be suppressed, the gate and the grounds.

Budget: about 20k triangles for the fort, 15k for the Dutch cemetery, 25k for the war cemetery, 40k for the Rail Museum.

## F6b: four places to visit

- **`cholamandal`:** Cholamandal Artists' Village at Injambakkam, w438356557: the artists' houses and studios, the galleries, the open-air theatre and the sculptures in the grounds.
- **`chennai_trade_centre`:** the Chennai Trade Centre at Nandambakkam, w28224960: the exhibition halls, the convention centre, the gates and the grounds. The record holds a construction area; find out what stands there in November 2026 and model that.
- **`muttukadu_boat_house`:** the Muttukadu Boat House on the backwaters, w1486899960: the boat house, the jetties (`pier` features), boats at their moorings (pedal, row and motor boats as photos show), the restaurant and the car park.
- **`guindy_race_course`:** Guindy Race Course, w1128388923, with a 20 m terrain grid. The state government took the Madras Race Club's leased land back in September 2024 and has since dug ponds and planned an eco park there. Find out exactly what stands in November 2026 (the track, the grandstands, the ponds, any park works or demolitions) and model that state, saying in the notes which parts are as built and which are works in progress.

Budget: about 30k triangles for Cholamandal, 40k for the Trade Centre, 20k for Muttukadu, 45k for the race course.

## For every site

Verify from official sites, dated photos, news (The Hindu, DT Next, Times of India), Wikipedia, ASI and CWGC pages:
- the layout, forms, heights, colours and materials;
- gates and name boards;
- the state in November 2026.

**Night:** as photos show; closed sites stay dark apart from gate and street lamps.

Instance everything repeated (headstones, boats, columns, kiosks, lamps).

**Before modelling:** snap each site with no model yet.

**Afterwards, check:**
- iso views from two sides;
- close views of the main structures;
- top and side views;
- night;
- city views.

Take each check view once per round.

**Report back with:**
- the files you wrote;
- triangle counts;
- the screenshot paths;
- what is mapped, traced and illustrated;
- facts you verified (with sources);
- guesses;
- data changes you would like (tree zones and record options included).
