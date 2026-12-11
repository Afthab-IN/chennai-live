# Chennai, Live: data report (phase 1)

Built 2026-11-11. Everything here comes from the scripts in `scripts/`; the numbers are counts inside the model's land unless a line says otherwise.

## Area

- **Boundary**: OSM relation 15027366, the expanded Chennai Metropolitan Area, 6,078 km2.
- **Coast**: the relation follows an old, rough coastline. It cut Marina Beach in half (37% inside) and left part of Chennai Port outside. The model's land is the boundary inland and OSM's `natural=coastline` on the sea side (`scripts/prep_land.py`): 3.3 km2 of beach and port added, 3.1 km2 of sea and harbour basins removed, 6,078.5 km2 of land in the end.
- **Sea**: a 916 km2 strip up to 7 km out along the 161 km of coast, cut flat at the northern and southern tips.
- **Terrain**: SRTM via Mapzen Terrarium tiles, 25 m grid. Land from 0.3 to 528 m (median 32.5 m); 570 lakes and reservoirs flattened to one level each. The highest ground is in the north-west foothills; Vedagiri hill at Thirukazhukundram stands about 138 m.

## Buildings

- **Merged footprints**: 2,534,231. OSM 413,469, Google Open Buildings 1,860,585 and Microsoft 260,177 (both through Overture release 2026-10-21.0). A satellite footprint is kept only where it overlaps OSM by less than 20% (240 dropped; Overture already removes most duplicates).
- **Heights**: OSM height tag 109 (0.0%), OSM levels x 3.1 m 9,090 (0.4%), Google Open Buildings 2.5D 2023 1,502,571 (59.3%), estimated 1,022,461 (40.3%). Estimates take the median of measured buildings within 70 m; 136,086 had none nearby and use a default by class.
- **Google 2.5D** was read from Google's public Cloud-Optimized GeoTIFFs at their 2 m overview, 120 source tiles, window by window (nothing downloaded whole). Their tiles overlap, so 131,007 buildings were measured twice; the reading with more pixels is kept.

## Network and land

- Roads: 854 km motorway and trunk, 2,896 km primary and secondary, 26,046 km tertiary and residential, 4,880 km service and track. 326 km of road is tagged as a bridge (flyovers come in phase 4).
- Rail: 1,350 km of railway, 185 km of metro and light rail, 222 km under construction; 192 stations.
- Water 366.5 km2, forest and wood 228.7 km2, farmland 88.0 km2, parks and gardens 4.0 km2, beach 2.24 km2.
- **Gap**: OSM maps farmland on only about 88 km2 of a largely rural area, so most fields and groves show as plain land for now. Phase 4 can fill this from ESA WorldCover (10 m satellite land cover, CC BY 4.0), labelled as estimated.
- Mapped points: 1,805 trees, 1,865 street lamps, 492 traffic signals, 1,238 bus stops, 1,981 places of worship, 23,324 named places.

## Coverage by town

Buildings within 3 km of each town centre.

| Town | Buildings | In OSM | Google 2.5D height | OSM height or levels | Mean height (m) | Tallest (m) |
|---|---:|---:|---:|---:|---:|---:|
| Chennai (Central) | 41,379 | 51% | 67% | 15.3% | 8.0 | 78 |
| T. Nagar | 52,610 | 64% | 85% | 0.6% | 6.9 | 84 |
| Adyar | 25,655 | 48% | 78% | 0.9% | 6.8 | 90 |
| Ambattur | 47,543 | 37% | 72% | 0.0% | 5.6 | 80 |
| Avadi | 38,975 | 2% | 58% | 0.0% | 5.2 | 47 |
| Tambaram | 45,154 | 40% | 76% | 0.1% | 5.4 | 67 |
| Velachery | 45,713 | 52% | 82% | 0.3% | 5.9 | 90 |
| Sholinganallur | 19,029 | 15% | 64% | 0.8% | 6.6 | 86 |
| Poonamallee | 41,351 | 4% | 64% | 0.1% | 5.5 | 59 |
| Sriperumbudur | 11,284 | 2% | 58% | 0.1% | 5.9 | 31 |
| Chengalpattu | 23,997 | 0% | 60% | 0.0% | 5.0 | 25 |
| Kancheepuram | 41,932 | 41% | 69% | 0.0% | 5.4 | 59 |
| Tiruvallur | 26,952 | 1% | 62% | 0.7% | 5.6 | 25 |
| Ponneri | 15,515 | 0% | 62% | 0.0% | 5.0 | 22 |
| Gummidipoondi | 18,441 | 0% | 56% | 0.0% | 6.0 | 65 |
| Mamallapuram | 5,962 | 7% | 51% | 0.0% | 4.8 | 26 |
| Thirukazhukundram | 12,977 | 0% | 52% | 0.0% | 4.5 | 29 |
| Arakkonam | 22,935 | 0% | 70% | 0.0% | 5.7 | 23 |

Maps: `coverage_density.png`, `coverage_osm_share.png`, `coverage_google_heights.png` (1 km cells).

## The 41 landmarks

14 have hand models from Marina, Live; 27 are to be modelled in phase 3. Marina Beach is listed too, as a place to fly to. Each is found by name near its known position. Where the name search alone picks the wrong feature (a temple pond, a flyover, a school, a water plant) the element was checked by hand and pinned (`PIN` in `scripts/cma_check.py`).

| Landmark | OSM element | Name in OSM | Kind | Pinned |
|---|---|---|---|---|
| MA Chidambaram Stadium (model from Marina, Live) | r60961 | MA Chidambaram Stadium | area |  |
| Chennai Lighthouse (Marina) (model from Marina, Live) | w211436935 | Chennai Lighthouse | area | yes |
| LIC Building (model from Marina, Live) | w1110170916 | Life Insurance Corporation | area |  |
| Chennai Central (model from Marina, Live) | w217845073 | Chennai Central | area | yes |
| Jawaharlal Nehru Stadium (model from Marina, Live) | w1241304916 | Jawaharlal Nehru Stadium | area |  |
| Marina Beach | w22902280 | Marina Beach | area | yes |
| Fort St George (model from Marina, Live) | w1178009706 | Fort St. George | area |  |
| Napier Bridge (model from Marina, Live) | w28295242 | Napier Bridge | line | yes |
| Madras High Court (model from Marina, Live) | w34326333 | Madras High Court | area | yes |
| Ripon Building (model from Marina, Live) | r60184 | Ripon Building - Greater Chennai Corporation | area |  |
| Chepauk Palace (model from Marina, Live) | r14377429 | Chepauk Palace | area |  |
| Presidency College (model from Marina, Live) | r14377740 | Presidency College, Chennai | area | yes |
| Senate House (model from Marina, Live) | w23894473 | Senate House | area |  |
| PWD building (model from Marina, Live) | w31897155 | Public Works Department | area |  |
| St Mary's Church (Fort) (model from Marina, Live) | w28746263 | St. Mary's Church | area |  |
| Kapaleeshwarar Temple | r21203725 | Kapaleeshwarar Temple | area | yes |
| Parthasarathy Temple | r5492630 | Arulmigu Parthasarathy Swamy Temple | area | yes |
| Vadapalani Murugan Temple | r21203750 | Vadapalani Murugan Temple | area | yes |
| Ashtalakshmi Temple | w29047216 | Ashtalakshmi Temple | area | yes |
| San Thome Basilica | w1115403900 | St. Thomas Cathedral Basilica | area | yes |
| Valluvar Kottam | w209535268 | Valluvar Kottam | area | yes |
| Chennai Egmore station | w209558571 | Chennai Egmore | area | yes |
| Government Museum, Egmore | w1510447381 | Egmore Government Museum | area | yes |
| Anna Centenary Library | w1128434720 | Anna Centenary Library | area |  |
| Gandhi Mandapam | n312011819 | Gandhi Mandapam | point | yes |
| Marina memorials (Anna, MGR, Kalaignar) | w31726931 | M.G.R Memorial | area | yes |
| Vivekanandar Illam | w211772507 | Vivekanandar Illam | area |  |
| Karl Schmidt Memorial, Elliot's Beach | w379696345 | Kaj Schmidt Memorial | area |  |
| Chennai International Airport | w23633604 | Chennai International Airport | area |  |
| CMBT Koyambedu | w31956728 | Chennai Mofussil Bus Terminus | area | yes |
| Kilambakkam bus terminus | r17477949 | Kilambakkam Bus Terminus | area |  |
| Tidel Park | w102580572 | TIDEL Park Taramani | area |  |
| Phoenix Marketcity | r15321422 | Phoenix Marketcity Chennai | area |  |
| Chennai Port | r2882852 | Chennai Port | area | yes |
| Kamarajar Port, Ennore | n1184272571 | Ennore Port | point | yes |
| Shore Temple, Mamallapuram | w390473765 | Shore Temple Complex, Mahabalipuram | area |  |
| Pancha Rathas, Mamallapuram | w103082949 | Five Rathas | area |  |
| Arjuna's Penance, Mamallapuram | n353978523 | Arjuna's Penance | point |  |
| Ekambareswarar Temple, Kancheepuram | r5476742 | Ekambaranathar Temple | area | yes |
| Kailasanathar Temple, Kancheepuram | r8388199 | Kailasanathar | area |  |
| Varadharaja Perumal Temple, Kancheepuram | w102270134 | Kanchi Varadharaja Perumal Temple | area |  |
| Vedagiriswarar Temple, Thirukazhukundram | w102597180 | Vedhagiriswarar Temple, Thirukkazhukundram | area |  |

Missing: none.

Notes: the expected spots in the check list were rough for these, the pinned elements are right:

- chennai_central: w217845073 is 436 m from the expected spot (radius 400 m)
- presidency_college: r14377740 is 845 m from the expected spot (radius 400 m)
- ashtalakshmi_temple: w29047216 is 697 m from the expected spot (radius 600 m)

## Honest limits

- Footprints from Google and Microsoft are machine-traced from satellite imagery; some are missing, merged or a little off.
- 40% of heights are estimates. The Sources view colours every building by where its height came from.
- Land cover beyond what OSM maps is plain land until phase 4.
- Terrain is SRTM from 2000 smoothed on flat ground, so new embankments and quarries since then are not in it.
