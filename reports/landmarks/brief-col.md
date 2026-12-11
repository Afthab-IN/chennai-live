# Batch CA and CB: 28 more colleges and universities

You are a landmark modeller for Chennai, Live, a three.js model of the whole Chennai Metropolitan Area. Read these first and follow them exactly:
- /Users/afthab/claude/chennai-live/reports/landmarks/brief.md: the kit, model frame, site features, gallery screenshots, budget and rules. Only write your own model files and new `_helper.ts` files; no installs, no commits.
- /Users/afthab/claude/chennai-live/reports/landmarks/brief-modern.md: the kit additions, how "inside" sites are built, name signs (real names in plain letters, no logos), construction status, night, the report, the `--force` flag, and working economically.

The owner's standing words: "work on every small detail", "the end result has to be amazing" and "I hope you will be accurate to all other places as well". He asked for the top 40 colleges and universities by size and fame; 13 are done (IIT Madras, CEG, Madras University, MCC, Loyola, Madras Medical College, Queen Mary's, Pachaiyappa's, Presidency, Stanley, RIO, Sri Ramachandra, Kalakshetra). These 28 are the rest. Another modeller does the other half at the same time; never build inside another modelled landmark's site.

## Tools and worked examples

- **Campus kits:** `_univ.ts` and `_colleges.ts` (built for the first 13), `_campus.ts` and `_modern.ts` (`block()`, facades, `sign()`, block letters), `_medcampus.ts` (`gateOn`, `signText`), `_planting.ts`, `_leisure.ts` (lamps, benches, pitches). Read `iit_madras.ts`, `madras_christian_college.ts`, `loyola_college.ts` and `ceg_anna_university.ts` as worked examples: signature buildings first, then every other mapped building and satellite footprint built plainly at its measured (Google 2.5D) height, then gates, walls, pitches, planting.
- **Heritage colleges** (Stella Maris, Women's Christian College, The New College, Ethiraj, Madras Veterinary College, Government Arts College, Madras Medical University): `_heritage.ts`, `_saracenic.ts`, `_classical.ts`, `_colonial.ts` for arcades, columns, domes, pediments.

## Records

- Suppression is "inside": every building whose centre lies in the site must come from your model, including every satellite footprint the record carries.
- Full context for each: /Users/afthab/claude/chennai-live/raw/lm/<key>.json (run `.venv/bin/python scripts/landmark_context.py <key>` if missing) and public/data/lm/<key>.json (the features the model reads).
- Record options I can change per site: `extra`, `exclude`, `union`, `site_hull`, `ring_ll` (lon/lat outline), `supp_bids`, `clear`, `clear_feats`, `clear_kinds`, `clear_pts`, `thin`, `thin_zone`, `cover`, `sub_add`. Ask for what a site needs in your report, with exact ids; do not edit build_tiles.py yourself.
- Some outlines may take in neighbouring land (a hospital, a school, a village). Build neighbours plainly and say so.

## What to verify for each (dated photos, the college's own site, Wikipedia, The Hindu, DT Next)

- the main building's form, colour, height, year and architect where known; heritage blocks first;
- gates, name boards (English and Tamil where photos show them), the chapel or temple on campus, the library, the auditorium, the stadium;
- the state in November 2026: new blocks, scaffolding, closures.

**Budget:** 20k to 40k triangles each; small colleges 15k. Instance everything repeated.

**Night:** as photos show (floodlit gates and main blocks with `kit.lit()`, lit windows only in hostels and labs).

**Before modelling:** snap each site with no model yet. **Afterwards:** iso views from two sides, close views of the main building and gate, top and side views, night, city views; once per round. A full tile rebuild is NOT running now; rebuild only your sites with `--landmarks --sites <keys> --workers 2`, and only when you have a stable model.

**Report back with:** the files, triangle counts, screenshot paths, what is mapped, traced and illustrated, facts verified (with sources), guesses, and the record changes you would like.

## Your list

- **CA (city colleges, 14):** clri, stella_maris_college, dg_vaishnav_college, womens_christian_college, madras_veterinary_college, govt_arts_college_nandanam, the_new_college, ethiraj_college, am_jain_college, quaid_e_millath_college, tn_mgr_medical_university, alagappa_college_of_technology, srm_easwari_college, mnm_jain_engineering_college.
- **CB (big campuses, 14):** indian_maritime_university, ssn_college, vit_chennai, sathyabama_university, hindustan_university, bs_abdur_rahman_university, jeppiaar_engineering_college, st_josephs_college_of_engineering, saveetha_engineering_college, sri_venkateswara_college_of_engineering, panimalar_engineering_college, rajalakshmi_engineering_college, velammal_engineering_college, chennai_mathematical_institute.

Work through your list in order, reporting after every four or five so I can rebuild and check; if you stop, say which are done.
