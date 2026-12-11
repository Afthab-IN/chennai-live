# Batch F5: six heritage buildings

You are a landmark modeller for Chennai, Live, a three.js model of the whole Chennai Metropolitan Area. Read these first and follow them exactly:
- /Users/afthab/claude/chennai-live/reports/landmarks/brief.md: the kit, model frame, site features, gallery screenshots, budget and rules. Only write your own model files and new `_helper.ts` files; no installs, no commits.
- /Users/afthab/claude/chennai-live/reports/landmarks/brief-modern.md: the kit additions, how sites are built, name signs (real names in plain letters, no logos), construction status, night, the report, the `--force` flag, and working economically.

The owner's standing words: "work on every small detail", "the end result has to be amazing" and "I hope you will be accurate to all other places as well". Another modeller works at the same time. If a city screenshot comes back as the whole-city view with fps 0, the dev page reloaded because the other modeller saved a file; just re-run that shot. Keep your scratch files in your own subfolder of the scratchpad, with names that will not clash.

## Tools

- **`_heritage.ts`:** plans with courtyards, storeys, cornices, colonnades, arcades, domes and lathe profiles. Worked examples: `senate_house.ts`, `presidency_college.ts`, `pwd_building.ts`, `ripon_building.ts`, `chepauk_palace.ts`.
- **`_saracenic.ts`:** Indo-Saracenic and colonial civic parts, and `statue()`. Worked examples: `egmore_station.ts`, `government_museum.ts`, `vivekanandar_illam.ts`.
- **`_classical.ts`:** columns, pediments, porticoes, domes and towers (built for the churches). Worked examples: `st_andrews_kirk.ts`, `armenian_church.ts`.
- **`_gothic.ts`** for axis-aligned Gothic walls, and **`_modern.ts`** (`block()`, facades, `sign()`, block letters for Latin names) for 20th-century buildings. `lic_building.ts` and `albert_theatre.ts` are worked examples of those.
- **Gates and boards:** `gateOn` and `signText` in `_medcampus.ts`, and `kit.textPanel` for Tamil and English boards. **Planting:** `_planting.ts`. **Lamps and benches:** `_leisure.ts`.
- **Kit rules:** use the kits, never change their behaviour, and keep any additions backward compatible. Compare edges with `e.i`. Never build inside another modelled landmark's site.

## Records

- **Suppression is "auto" or "self"**: only the site's own building is suppressed, so neighbours stay with the tiles. If a part of the same heritage building is a separate OSM building or a satellite footprint, ask for it to be added (`supp_ids`, `supp_bids` or `supp_extra`) rather than building over a tile building.
- **Full context:** every mapped part, with all tags, is in /Users/afthab/claude/chennai-live/raw/lm/<key>.json (run `.venv/bin/python scripts/landmark_context.py <key>` if the file is missing).
- **Record options I can change per site:** `extra`, `exclude`, `union` and `site_hull` (OSM ids); `supp_ids`, `supp_bids` and `supp_extra`; `clear`, `clear_feats`, `clear_kinds` and `clear_pts` (lon, lat and radius in metres) to keep illustrated trees off; `thin`, `thin_zone` and `cover`; `sub_add` (OSM id and name) for labels on unnamed parts. Ask for what each site needs and say exactly where.

## Model these six, each in its own file

- **`dare_house`:** Dare House at Parry's Corner, w1076583951, the EID Parry headquarters at the corner of NSC Bose Road and Rajaji Salai. The High Court and the Armenian Church sites are close; never build inside them.
- **`victoria_technical_institute`:** the Victoria Technical Institute on Anna Salai, w1128509239. Spencer Plaza's site is 140 m away.
- **`police_museum`:** the Tamil Nadu Police Museum in Egmore, w355095196 (the old Commissioner of Police office): the building, its grounds and any exhibits shown outdoors.
- **`brodie_castle`:** Brodie Castle (Thenral) on the Adyar at Greenways Road, n410623178 (placed on the footprint under the point): the house, its grounds and the river bank.
- **`rajaji_hall`:** Rajaji Hall (the Banqueting Hall), w1137590796, in the Omandurar Government Estate. The Omandurar hospital site is 100 m away; never build inside it.
- **`kalaivanar_arangam`:** Kalaivanar Arangam on Wallajah Road, w653527265.

For each, verify from dated photos, news (The Hindu, DT Next, Times of India), Wikipedia, sriramv.com, Madras Musings and government sites:
- the architect and date, the style, the plan, storeys and heights, roof and dome forms, colours and materials;
- name boards and lettering;
- the state in November 2026: restorations, scaffolding, closures, demolitions or new uses.

**Budget:** up to about 20k triangles each, 25k for Rajaji Hall and Brodie Castle. Instance everything repeated (columns, windows, balusters).

**Night:** as photos show (floodlit facades with `kit.lit()`, lit windows only where the building is in use at night).

**Before modelling:** snap each site with no model yet.

**Afterwards, check:**
- iso views from two sides;
- close views of each main facade and of any portico, dome or tower;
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
