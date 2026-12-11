# Model the Kundrathur temples (Murugan hill temple, Thiruvooraga Perumal, Kandhazheeswarar)

Read reports/landmarks/brief.md and brief-modern.md first (kit, rules, records, working economically). For temples read src/landmarks/models/_dravidian.ts, _templeplan.ts, _templesite.ts, _citytemples.ts and two worked examples (kesava_perumal.ts, thiruveneeswarar_temple.ts, thiruneermalai_neervanna_perumal.ts (hill site, just built)). Models for Mylapore, Kancheepuram and Mamallapuram temples in the same folder are further examples (shore_temple.ts and the hill temples in _regiontemples.ts for a rock site). No commits; do not run a full tile rebuild (rebuild only your site). Do not edit build_tiles.py; send record requests in your report.

## The places (Kundrathur, Chennai CMA, 12.985 N 80.093 E)
1. Kundrathur Murugan Temple (about 12.9850 N, 80.0929 E, Murugan Koil Road): hilltop temple, 84-step climb, entrance tower, compound; check the hill height in the project terrain against the real hill and say whether a terrain tweak is needed (do not rebuild terrain).
2. Thiruvooraga Perumal Temple (about 12.9875 N, 80.0935 E): five-tier rajagopuram, walled compound, shrines.
3. Kandhazheeswarar Temple (about 12.9882 N, 80.0937 E): Shiva temple beside it.
Positions from the owner's ChatGPT pass are approximate: find the true OSM objects (Overpass/Nominatim) and imagery in the browser pane.

## What to do
Same steps as the Thiruneermalai brief: research with sources (Wikipedia, HR&CE, photos), propose records (OSM anchors, ring_ll, kinds_add), build models (src/landmarks/models/kundrathur_murugan_temple.ts, and one file per other temple or a shared file), 8k to 20k triangles each, header comment mapped/traced/illustrated/sources, list every guess, gallery and city renders via the scratch harness at /private/tmp/claude-501/-Users-afthab-claude/2fee1dac-12a1-4384-bc1b-d0035fed32ab/scratchpad/tv/. Do one temple at a time; if usage runs short, finish and report the ones done.

Report: files, triangle counts, record requests, screenshot paths, mapped/traced/guessed, ground checks. Stop at once if a usage limit is reached; the owner forbids extra credits.
