# Model the Thiruveneeswarar Temple, Thirumudivakkam (a small village Shiva temple)

Read reports/landmarks/brief.md and brief-modern.md first (kit, rules, records, working economically). For temples read src/landmarks/models/_dravidian.ts, _templeplan.ts and _templesite.ts and two compact worked examples (kumarakottam_temple.ts, kesava_perumal.ts). No commits; do not run a full tile rebuild (rebuild only your site). Do not edit build_tiles.py; send the record request in your report.

Facts to model (ChatGPT's, unchecked, with low-confidence corners): reports/landmarks/thiruveneeswarar-facts.md. This is a SMALL temple: a roughly 35 x 25 m walled compound with a flat-lintelled sculpted entrance arch on the west, a flat-topped sanctum with NO tower, an open concrete front hall, sub-shrines, a Nandi pavilion, a balipitha, a well and a tree. Do not add a gopuram or a vimana tower.

Job:
1. Verify the position and outline on imagery (Esri World Imagery in the browser pane; the project's overlay tools scripts/fp_overlay.py, fp_sheet.py; the mapped OSM and satellite footprints in the area). The guessed corners are only a hint; trace the real compound, entrance, sanctum and hall from imagery and the OSM buildings.
2. Propose the record: an OSM element or a ring_ll outline, kinds_add, supp_bids, clear options as needed (as the Amarprakash and Mylapore temple records do). Anchor options near (12.965746, 80.083452). Check nothing else modelled overlaps.
3. Build the model at src/landmarks/models/thiruveneeswarar_temple.ts with the temple kit: plain, weathered cream and grey with faded red and pale vertical stripes on the wall, blue-grey hall columns, floodlit hall at night. Budget about 8k to 15k triangles. Header comment: what is mapped, traced, illustrated, with sources and a clear note that the facts are unverified web descriptions.
4. Gallery views (iso from two sides, close of the entrance, top, night) and a city view after you add a temporary record in a scratch harness (as earlier helpers did) or after I add the record.
5. Do NOT model Baala Thirupurasundhari unless imagery shows a clear shrine on a mapped footprint; if it does, report what you see and propose a minimal model.

Report: files, triangles, the record request, screenshots, what is mapped, traced, guessed, and what to check on the ground. Stop at once if a usage limit is reached; the owner forbids extra credits.
