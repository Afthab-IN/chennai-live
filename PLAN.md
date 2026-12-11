# Chennai, Live: whole-metropolitan plan

Status: waiting for your approval. Nothing is built yet.

## Context

Marina, Live (live at afthab-in.github.io/marina-live) covers 23 km² with 24,898 buildings. You
asked for the whole of Chennai, in detail, with places accurate. Your answers: the expanded
Chennai Metropolitan Area, open data with the same stylised look, about 40 hand-modelled
landmarks, a new site called Chennai, Live, a Geofabrik OSM extract, place search, and a pause
for your review once the whole city streams in.

## What I measured (11 Nov 2026)

- **Extent**: OSM's Chennai Metropolitan Area boundary (relation 15027366) is 6,078 km², from Pulicat and Ponneri in the north to Mamallapuram and Chengalpattu in the south, Arakkonam and Kancheepuram in the west. That is 264 times Marina, Live.
- **Buildings**: about 3.2 million in Overture for its bounding box (2.49M Google, 415k OSM, 262k Microsoft). Expect about 2.5 million inside the boundary, most of them village and farm buildings found from satellite imagery.
- **Places**: about 31,000 named features in the corporation area alone; expect about 100,000 across the CMA.
- **OSM extract**: Geofabrik's south India file is 560 MB (dated 9 Nov 2026).
- **Heights**: Google 2.5D covers the whole area (UTM 44N), about 45 of its 12.5 km tiles touch the boundary.
- **Also inside the boundary** (checked point by point): the airport, Vandalur zoo, Kilambakkam bus terminus, Siruseri, Kovalam beach, Ennore port, Puzhal, Chembarambakkam and Poondi reservoirs, Sriperumbudur, Thiruvallur, Thirukazhukundram.

## What "accurate" will mean (honest version)

- Every building at its true position and footprint (OSM where mapped, otherwise Google or Microsoft satellite footprints) and its height from OSM or Google 2.5D, with the source recorded.
- Every road, railway, metro line, river, lake, park and named place at its OSM position, labelled in English and Tamil, and searchable.
- Only the 40 landmarks look like themselves. Ordinary buildings get the same stylised facades as Marina, Live (windows, sunshades, rooftop tanks), not their real colours.
- Trees and street lamps beyond the few mapped ones, traffic, trains and planes stay illustrated and labelled so.

## Architecture

A million-plus buildings cannot sit in a browser at once, so Chennai, Live streams the city in
tiles with levels of detail, like an online map.

- **Tiles**: a quadtree in local metres. Near tiles (500 m) carry full detail: footprints, road polygons, rail, trees, lamps, tanks. Mid tiles (2 to 4 km) carry simplified buildings and main roads. Far tiles (16 to 64 km) carry a land-cover colour map of the whole CMA and a skyline height field built from Google 2.5D, so the region view still reads as a city.
- **Streaming engine**: tiles load by screen-space error around the camera, built in a pool of workers, cached within a GPU memory budget (about 300 MB desktop, 150 MB phone), and fade in.
- **Reused from Marina, Live**: the geometry worker, facade and sea shaders, sky, sun and season, labels, traffic, trains, lens, orbit and isometric cameras, the landmark kit and all 14 Marina models.
- **Frame**: the model is cut along the real CMA boundary, with the sea along the coast, rather than a rectangle.
- **Data pipeline** (Python, in tiles so memory stays low): Geofabrik extract clipped to the boundary with pyosmium, Overture buildings from one local DuckDB extract, Google 2.5D read tile by tile into per-building heights (only a height table is kept), Terrarium terrain (real relief for the hills at Thirukazhukundram, Mamallapuram, Pallavaram and Vandalur), all written as the tile pyramid plus a search index.
- **Hosting**: new public repo `Afthab-IN/chennai-live`, GitHub Pages at afthab-in.github.io/chennai-live. Tiles (estimated 200 to 300 MB) live on a data branch that is force-pushed on each rebuild, so git history does not grow; Pages caps a site at 1 GB.

## The 40 landmarks

Reused (14): Chepauk and Nehru stadiums, the Marina lighthouse, LIC, Chennai Central, Napier Bridge,
Fort St George, St Mary's, High Court, Ripon Building, Chepauk Palace, Presidency College, Senate
House, PWD building.

New (26), checked against OSM in phase 1:
- **Chennai temples and churches**: Kapaleeshwarar Temple, Parthasarathy Temple, Vadapalani Murugan Temple, Ashtalakshmi Temple, San Thome Basilica.
- **Chennai civic**: Valluvar Kottam, Egmore station, Government Museum Egmore, Anna Centenary Library, Gandhi Mandapam, the Marina memorials (Anna, MGR, Kalaignar), Vivekanandar Illam, Elliot's Beach Karl Schmidt Memorial.
- **Transport and work**: Chennai airport terminals, CMBT Koyambedu, Kilambakkam bus terminus, Tidel Park, Phoenix Marketcity, Chennai Port and Kamarajar Port cranes.
- **Regional heritage**: Shore Temple, Pancha Rathas and Arjuna's Penance at Mamallapuram; Ekambareswarar, Kailasanathar and Varadharaja Perumal temples at Kancheepuram; Vedagiriswarar hill temple at Thirukazhukundram.

Swap any of these at review.

## The small details

- **Roads**: flyovers and bridges raised on decks with piers and ramps from OSM bridge and layer tags (Kathipara, Koyambedu, Anna and Kilpauk flyovers), lane marks and zebra crossings on main roads, signal poles at mapped signals that glow at night.
- **Rail and metro**: every suburban line (Beach to Chengalpattu, Central to Arakkonam, Central to Gummidipoondi), the MRTS viaduct, Chennai Metro lines 1 and 2 on their elevated stretches with stations, Phase 2 viaducts drawn as under construction where OSM maps them. Illustrated trains on every line.
- **Airport**: runways and taxiways with markings, aprons, illustrated planes at gates and landing.
- **Ports**: Chennai and Kamarajar ports with cranes, container stacks and ships at berth (illustrated).
- **Water and coast**: all reservoirs, lakes and temple tanks, Adyar, Cooum and Kosasthalaiyar rivers, Buckingham Canal, Pallikaranai marsh, Pulicat lake and the Ennore salt pans. Waves along the whole coast, beach life at Marina, Elliot's and the ECR beaches, fishing boats at the fishing hamlets.
- **Land cover**: paddy fields, groves, Guindy National Park forest, industrial estates.
- **Buildings**: facades varied by type (homes, flats, offices, sheds, temples, schools), rooftop tanks, sunshades, lit windows at night.
- **Labels and search**: names ranked from towns down to street names and shops by zoom. Search covers every named place in English and Tamil, flies there and opens a card with the name, type and data source.
- **Honesty**: credits and the Sources view show, per area, how much of each layer is mapped, estimated or illustrated.

## Phases

1. **Data at scale and validation report.** pyosmium in the venv (about 5 MB), Geofabrik download and clip, Overture and Google 2.5D for the CMA, the landmark check for all 40, coverage maps per town.
2. **Streaming engine and base city.** Tile pyramid, LOD, workers, cache, region view, CMA-shaped frame, sea. **Checkpoint: you review before phase 3.**
3. **Landmarks.**
   - The 26 new models, two modelling agents at a time.
   - Extended on 11 Nov 2026, at the owner's request, with about 50 more hand-modelled landmarks: all 19 mapped malls, about 20 IT parks and the tallest towers (SPR City, Hiranandani, WTC, Baashyaam Enchanted and others), each verified against published facts.
   - Every other building gets a generated look by type in phase 4.
   - Further additions on 11 Nov:
     - the famous stores: 22 in all, including T. Nagar's Saravana Stores, Pothys, The Chennai Silks, RmKV, Kumaran, Nalli and Naidu Hall, and the big Saravana and Pothys branches elsewhere;
     - 9 cinemas;
     - 9 universities and colleges;
     - 8 hospitals;
     - 12 leisure places: the zoo, parks, the science centre and the theme parks.
   - 154 landmark records in total, with about 19 more modelling batches.
   - Extended again on 12 Nov:
     - Mamallapuram is completed: the whole Group of Monuments on the hill, the Butter Ball at its real size, the Tiger Cave and the Sthalasayana Perumal Temple.
     - 45 famous places found by an audit of mapped famous places that no landmark covered, all added at the owner's request: churches and mosques, temples, memorials, heritage buildings, and sites such as Fort Geldria and Guindy Race Course.
     - About 200 landmark records in total.
   - Named monuments inside a site (caves, rathas, statues) get their own labels at close zoom.
   - Names: real names as plain lit letters where photos show a sign, with no logos. Construction sites are shown as they stand today.
4. **City-scale details, built drive-ready** (decided 11 Nov 2026).
   - Land cover: fields, groves, scrub and wetland from ESA WorldCover (10 m, read from its public cloud files), labelled as estimated. OSM wins wherever it maps something (owner's decision, 11 Nov).
     - One file covers the whole CMA: the 2021 v200 tile N12E078 (119 MB, a cloud-optimised GeoTIFF on the public esa-worldcover bucket, reachable on 12 Nov). It is read window by window, so it never needs a full download.
   - Every building gets a generated look by type, from the OSM tag or, for satellite footprints, from height, size and land use, labelled as stylised:
     - apartments: balconies, window rhythm, lift towers, rooftop tanks;
     - offices and IT: glass curtain walls, podiums;
     - malls: signage bands, atria, parking decks;
     - houses: Chennai flat roofs, parapets, sunshades;
     - sheds, schools, hospitals and hotels: their own treatments.
   - Flyovers, rail and metro, airport, ports, water, land cover, beach life, and night lights across the city.
   - Roads become a routable network, not only a picture:
     - Each road carries its lanes, direction and speed class.
     - Flyovers and bridges are real decks, with deck heights, piers and ramps, joined to the roads at both ends.
     - Junctions know which roads meet there.
     - Mapped traffic signals get phase timings.
   - The traffic in this phase drives on that network and stops at the signals. The explore mode in phase 9 can then put the player's car on the same roads.
   - What OSM gives for this (measured across the CMA on 12 Nov 2026):
     - **Lanes:** tagged on almost every motorway and 85% of trunk roads, but only 32% of primary, 19% of secondary, 7% of tertiary and under 1% of residential roads. The rest are estimated from road class and labelled as estimated.
     - **Direction:** one-way tags on 95% of trunk and 82% of primary ways, which marks most divided carriageways.
     - **Bridges and junctions:** about 2,500 road ways are tagged as bridges, most with a layer. No way carries turn lanes.
     - **Control:** 492 mapped traffic signals, 437 crossings and 138 roundabouts.
     - **Metro:** Chennai Metro is tagged railway=subway (347 ways) even on its viaducts, so the viaducts come from the bridge and layer tags. 23 ways are phase 2 lines under construction.
   - The river is lowered under bridges where the satellite terrain measured the deck instead of the water (the airport's Adyar runway bridge).
   - **Owner's answers, 17 Nov 2026:**
     - moderate traffic on main roads;
     - Chennai pastel colours for ordinary buildings (illustrated);
     - roads and flyovers first;
     - illustrated trains on every line now, with timetables in phase 8;
     - the preview republished after each part;
     - phones kept smooth (fewer vehicles, simpler facades);
     - big buildings missing from every footprint dataset traced from the 2.5D height raster and labelled as traced;
     - Chennai vehicle types in real colours, with no logos or ads;
     - works under construction shown as they stand today;
     - beach life (people, boats, stalls), illustrated;
     - two helpers at a time.
   - **Order:**
     1. roads, flyovers, rail and Metro on decks (with land cover and the missing-buildings scan as helper work alongside);
     2. traffic and trains;
     3. building looks by type;
     4. night, water, coast and beach life.
   - **Added 28 Nov 2026 by the owner:** colleges, IT parks, malls and apartments should all be covered.
     - Only 13 of 177 named colleges are modelled (IT parks 36, malls 16 of about 20). Decision: the top 40 colleges and universities by size and fame (about 27 more).
     - About 40 famous-builder apartment complexes (Casagrand, DRA, Appaswamy, Radiance, Prestige, Ramaniyam, VGN, Amar Prakash and others), plus the Amar Prakash complexes of Thirumudivakkam. OSM records no builder, so complexes are found by name, size and imagery.
     - Same method as phase 3: two modelling helpers at a time, imagery checks, accuracy.md rows.
5. **Labels and search.**
6. **Performance pass** on desktop, a phone-sized viewport and slow networks.
7. **Deploy** to GitHub Pages, verified live.
8. **A living city on real timetables.**
   - **Flights:** a real typical day at the airport, from its published arrivals and departures and OpenSky Network's free, non-commercial flight data (paths and runway in use). Flightradar24's data cannot be used: its terms forbid automated collection and its data service is paid. Aircraft land, taxi and take off at their scheduled times, following the time slider, in generic colours with no airline logos.
   - **Trains and metro:** suburban, MRTS and Chennai Metro trains run on their published timetables.
   - **Water and roads:** fishing boats and ships, and signals and traffic through the day.
9. **Explore mode.**
   - **Getting around:** drive a car, ride a bike or cycle, fly a plane, and take a boat on the sea, the rivers, the Buckingham Canal and Pulicat.
   - **Walking:** comes in stages, with a street-level detail layer (shopfronts, pavements, street furniture, people), because ordinary buildings are simple blocks at eye level.
   - **Landmark interiors:** climbing the lighthouse and others.
   - **Controls:** keyboard on desktop, touch controls on phones.

Each phase ends with a browser check, a summary to you and a commit.

## Time and cost

About 4 to 6 days of work across several sessions, longer because every detail matters to you.
The 26 landmark models are the largest agent cost, about 8 to 10 agent-hours.

## Risks

- **Data volume**: 2.5 million buildings means processing tile by tile and caching each step, so a failure resumes rather than restarts. A full rebuild may take about 3 to 4 hours.
- **Region view**: 6,000 km² on screen at once has to rely on the far-tile height field, so individual buildings appear only as you zoom in. That is the same trade-off Google Earth makes.
- **Phones**: streaming keeps them working, but a real phone GPU still cannot be tested from here.
- **Your Mac**: one heavy job at a time, memory capped, at least 15 GB of disk kept free (28 GB free now).

## Phase 4b: no gaps (30 Nov, his demand: no gaps in roads, flyovers, bridges, hills, mountains)

1. **Bridge audit** (DONE 30 Nov: 3,302 bridge ways, only Napier Bridge and one Metro piece lack a deck): every bridge-tagged way has a deck or a reason; list the rest and fix. Check flyovers one by one at Kathipara, Koyambedu, Kilpauk, Padi, Maduravoyal, Anna.
2. **Far tiles** (code done 30 Nov, rebuild pending): tunnels and underpasses in the level 2-3 ribbons, so the far view matches the near one.
3. **Hills and rock** (checked 30 Nov at Tirusulam and St Thomas Mount: slope shading reads well; quarries are drawn as their own ground class (42 mapped) and the pits come from SRTM; separate rock-face geometry not planned): quarry and rock faces, steep-slope tint checked at Pallavaram, St Thomas Mount, Guindy, Thiruneermalai.
4. **Riverbank steps** (airport bank eased 30 Nov, full rebuild pending): ease the step at the airport bridge bank and check other lowered rivers (Cooum, Adyar, Buckingham Canal).
5. **Rebuild, tour, commit, republish** after each of 1-4.

## Phase 4c: his places

6. Remaining Amarprakash complexes (Temple Waves III/IV, Saffron Heights, Suncity, Suncity Lakeview, The Lilac, Habitat).
7. About 34 more famous-builder apartments.
8. accuracy.md rows for the 40 colleges, six apartments and Rajiv School; README refresh.

## Then (6: adaptive resolution now drops below 40 fps to 0.75 and recovers, 30 Nov)
Phase 6 performance, 7 deploy (push source only after he says), 8 timetables and flights, 9 explore modes.
