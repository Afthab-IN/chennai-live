# Chennai, Live: performance

Measured with `scripts/city_tour.mjs`: one headless Chromium session (Metal, this MacBook's Apple GPU, the dev server on the same machine) flies through the shortcuts and records each view after its tiles have streamed in. Frame rates cap at 60. A real phone GPU is not tested here.

## After phase 4 (28 Nov 2026): roads on decks, land cover, traffic, trains, building types, 235 landmarks

Same tour on a quiet Mac (nothing else running). Errors: none. First view on screen after 0.495 s on desktop and 0.402 s on a phone-sized screen.

### Desktop, 1440 x 900

| View | Metres per pixel | FPS | Draw calls | Triangles | Tiles drawn | Buildings (full detail) | Boxes and blocks | Tile memory (MB) | JS heap (MB) |
|---|---|---|---|---|---|---|---|---|---|
| Whole city | 104.17 | 60 | 35 | 1,554,253 | 7 | 0 | 102,959 | 31 | 60 |
| City, 25 km | 17.78 | 51 | 39 | 6,871,755 | 9 | 0 | 558,482 | 133 | 68 |
| T. Nagar, 6 km | 4.22 | 27 | 156 | 3,226,684 | 6 | 0 | 152,947 | 159 | 110 |
| Chepauk, close | 0.48 | 52 | 326 | 1,165,829 | 6 | 6,627 | 0 | 174 | 240 |
| Mylapore, close | 1 | 60 | 436 | 1,322,060 | 6 | 9,682 | 0 | 193 | 162 |
| Fort, orbit | 1.41 | 60 | 533 | 2,245,808 | 19 | 22,654 | 0 | 245 | 268 |
| Airport | 6.67 | 44 | 132 | 5,072,419 | 12 | 0 | 311,536 | 288 | 216 |
| Mamallapuram | 1.67 | 60 | 177 | 1,164,544 | 20 | 3,863 | 0 | 312 | 302 |
| Kancheepuram | 2.78 | 60 | 60 | 2,041,114 | 6 | 0 | 59,494 | 287 | 431 |
| Whole city again | 104.17 | 60 | 35 | 1,554,253 | 7 | 0 | 102,959 | 306 | 333 |

### Phone-sized, 390 x 844, lite settings

| View | Metres per pixel | FPS | Draw calls | Triangles | Tiles drawn | Buildings (full detail) | Boxes and blocks | Tile memory (MB) | JS heap (MB) |
|---|---|---|---|---|---|---|---|---|---|
| Whole city | 286.62 | 60 | 35 | 1,236,615 | 7 | 0 | 102,959 | 19 | 28 |
| City, 25 km | 41.03 | 60 | 21 | 1,169,601 | 4 | 0 | 97,711 | 19 | 29 |
| T. Nagar, 6 km | 9.74 | 45 | 63 | 3,705,809 | 2 | 0 | 285,611 | 56 | 129 |
| Chepauk, close | 1.1 | 59 | 290 | 842,557 | 6 | 5,400 | 0 | 74 | 127 |
| Mylapore, close | 2.31 | 60 | 114 | 927,269 | 8 | 14,072 | 0 | 106 | 232 |
| Fort, orbit | 3.24 | 60 | 129 | 2,045,130 | 9 | 1,581 | 69,052 | 123 | 212 |
| Airport | 15.38 | 60 | 24 | 3,888,012 | 3 | 0 | 350,752 | 133 | 145 |
| Mamallapuram | 3.85 | 60 | 35 | 383,299 | 4 | 0 | 7,794 | 140 | 165 |
| Kancheepuram | 6.41 | 60 | 33 | 927,361 | 3 | 0 | 47,611 | 155 | 265 |
| Whole city again | 286.62 | 60 | 35 | 1,236,615 | 7 | 0 | 102,959 | 145 | 143 |

- Most views hold 52 to 60 fps. Three dense mid-distance views are below 60 on desktop: the 25 km view (about 50 fps), the airport (about 44 fps) and T. Nagar at 6 km (about 27 fps). The phone-sized tour holds 45 to 60 fps everywhere.
- **Cause:** these views draw 300,000 to 550,000 building boxes. In T. Nagar the boxes cost about 13 fps against an empty scene; measured by swapping parts: the custom facade shader about 7 fps, shadows about 4, the land-cover layer about 5. The cost scales with window size (480 x 300 runs at 60 fps), so it is fill rate.
- **Already done:** far boxes in daylight skip the window logic; the 4 km tiles keep a third of their illustrated trees; shadows are not received beyond 3.5 m a pixel.
- **For the performance phase (6):** merge or LOD the box layers (one draw per tile with one pre-shaded colour), render far shadows from a coarser map, and cap the pixel ratio in dense mid views.

## After phase 3 (17 Nov 2026): 200 landmark models

Same tour after the full rebuild, with every landmark model in the city. Models load as the camera comes near and switch to one simple far mesh when it is far away, so the far views barely changed. The landmark index is now 0.37 MB (each landmark's parts load from data/lm/ only when its model does), down from 2.8 MB.

### Desktop, 1440 x 900

First view on screen after 0.635 s. Errors: none.

| View | Metres per pixel | FPS | Draw calls | Triangles | Tiles drawn | Buildings (full detail) | Boxes and blocks | Tile memory (MB) | JS heap (MB) |
|---|---|---|---|---|---|---|---|---|---|
| Whole city | 104.17 | 60 | 35 | 1,243,089 | 7 | 0 | 103,166 | 19 | 44 |
| City, 25 km | 17.78 | 60 | 39 | 6,381,002 | 9 | 0 | 559,636 | 101 | 108 |
| T. Nagar, 6 km | 4.22 | 57 | 134 | 3,235,703 | 6 | 0 | 153,390 | 127 | 174 |
| Chepauk, close | 0.48 | 60 | 286 | 825,865 | 6 | 6,627 | 0 | 140 | 107 |
| Mylapore, close | 1 | 60 | 394 | 1,061,126 | 6 | 9,679 | 0 | 157 | 172 |
| Fort, orbit | 1.41 | 60 | 480 | 1,978,765 | 19 | 22,654 | 0 | 207 | 138 |
| Airport | 6.67 | 60 | 119 | 5,215,314 | 12 | 0 | 311,763 | 246 | 237 |
| Mamallapuram | 1.67 | 60 | 143 | 535,952 | 20 | 3,863 | 0 | 260 | 336 |
| Kancheepuram | 2.78 | 60 | 60 | 1,608,936 | 6 | 0 | 59,494 | 276 | 218 |
| Whole city again | 104.17 | 58 | 35 | 1,243,089 | 7 | 0 | 103,166 | 323 | 259 |

### Phone-sized, 390 x 844, lite settings

First view on screen after 0.319 s. Errors: none.

| View | Metres per pixel | FPS | Draw calls | Triangles | Tiles drawn | Buildings (full detail) | Boxes and blocks | Tile memory (MB) | JS heap (MB) |
|---|---|---|---|---|---|---|---|---|---|
| Whole city | 286.62 | 60 | 35 | 1,243,089 | 7 | 0 | 103,166 | 19 | 26 |
| City, 25 km | 41.03 | 60 | 21 | 1,176,075 | 4 | 0 | 97,918 | 19 | 26 |
| T. Nagar, 6 km | 9.74 | 60 | 48 | 3,595,544 | 2 | 0 | 285,998 | 56 | 94 |
| Chepauk, close | 1.1 | 60 | 262 | 700,257 | 6 | 5,400 | 0 | 72 | 146 |
| Mylapore, close | 2.31 | 60 | 92 | 843,278 | 8 | 14,069 | 0 | 102 | 237 |
| Fort, orbit | 3.24 | 60 | 113 | 2,006,067 | 9 | 1,581 | 69,046 | 118 | 210 |
| Airport | 15.38 | 60 | 15 | 3,888,599 | 3 | 0 | 351,475 | 129 | 112 |
| Mamallapuram | 3.85 | 60 | 35 | 314,642 | 4 | 0 | 7,794 | 133 | 202 |
| Kancheepuram | 6.41 | 60 | 33 | 799,561 | 3 | 0 | 47,611 | 145 | 190 |
| Whole city again | 286.62 | 60 | 35 | 1,243,089 | 7 | 0 | 103,166 | 134 | 151 |

- Every view now holds 57 to 60 fps on this Mac. The 25 km view (46 fps before) and the airport (48 fps) got faster.
- Close views with many landmarks cost the most draw calls (480 for the Fort in orbit, 394 in Mylapore). Phase 6 can merge each landmark's materials further.
- A real phone GPU is still untested here.

## Phase 2 (11 Nov 2026)

### Desktop, 1440 x 900

First view on screen after 0.4 s. Every stop streamed in within about 2 s (tiles from the local server).

| View | Metres per pixel | FPS | Draw calls | Triangles | Tiles drawn | Buildings (full detail) | Boxes and blocks | Tile memory (MB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Whole city | 104.17 | 60 | 86 | 1,461,550 | 7 | 0 | 103,856 | 19 |
| City, 25 km | 17.78 | 46 | 90 | 6,629,602 | 9 | 0 | 563,323 | 102 |
| T. Nagar, 6 km | 4.22 | 60 | 68 | 2,477,880 | 6 | 0 | 155,291 | 127 |
| Chepauk, close | 0.48 | 60 | 152 | 903,464 | 6 | 6,808 | 0 | 141 |
| Mylapore, close | 1 | 60 | 150 | 1,002,880 | 6 | 9,749 | 0 | 158 |
| Fort, orbit | 1.41 | 60 | 271 | 1,773,070 | 19 | 23,032 | 0 | 208 |
| Airport | 6.67 | 48 | 86 | 4,473,251 | 12 | 0 | 312,847 | 247 |
| Mamallapuram | 1.67 | 60 | 134 | 357,348 | 20 | 3,931 | 0 | 261 |
| Kancheepuram | 2.78 | 60 | 50 | 1,361,394 | 6 | 0 | 59,557 | 277 |
| Whole city again | 104.17 | 59 | 67 | 1,366,649 | 7 | 0 | 103,856 | 325 |

### Phone-sized, 390 x 844, lite settings

Lite: pixel ratio up to 1.5, 2048 shadow map, half the illustrated trees, two workers, a 160 MB tile budget.

| View | Metres per pixel | FPS | Draw calls | Triangles | Tiles drawn | Buildings (full detail) | Boxes and blocks | Tile memory (MB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Whole city | 286.62 | 60 | 86 | 1,461,550 | 7 | 0 | 103,856 | 19 |
| City, 25 km | 41.03 | 60 | 72 | 1,394,536 | 4 | 0 | 98,608 | 19 |
| T. Nagar, 6 km | 9.74 | 60 | 30 | 3,239,773 | 2 | 0 | 287,878 | 57 |
| Chepauk, close | 1.1 | 60 | 131 | 753,985 | 6 | 5,549 | 0 | 73 |
| Mylapore, close | 2.31 | 60 | 104 | 742,666 | 8 | 14,195 | 0 | 103 |
| Fort, orbit | 3.24 | 60 | 132 | 1,667,661 | 9 | 1,695 | 69,401 | 119 |
| Airport | 15.38 | 60 | 44 | 4,033,372 | 3 | 0 | 354,363 | 129 |
| Mamallapuram | 3.85 | 60 | 27 | 131,107 | 4 | 0 | 7,863 | 134 |
| Kancheepuram | 6.41 | 60 | 23 | 551,641 | 3 | 0 | 47,674 | 146 |
| Whole city again | 286.62 | 60 | 67 | 1,366,649 | 7 | 0 | 103,856 | 138 |

### Notes

- Tile memory is the vertex and instance data held for loaded tiles. Above the budget (340 MB desktop, 160 MB lite) the least recently drawn tiles are dropped; a run with `?budget=120` stayed between 81 and 113 MB with no failures.
- The two slower views are the densest mid zooms: 563,000 city blocks at 25 km across (46 fps) and 313,000 boxes around the airport (48 fps). Boxes stop casting shadows above 3.5 metres per pixel, where they are under a pixel tall.
- Planned for phase 6: draw only the two box sides that can face the camera (40% fewer vertices), free the copies of vertex data kept in JavaScript after upload, and skirts where tiles of different levels meet on hills.

## Phase 6 check (7 Dec 2026, after the builder apartments, temples, tolls and station fixes)

Same tour (`scripts/city_tour.mjs`, dev server on port 5173, no helpers running, no errors, first view ready in 0.44 s).

- **Desktop, 1440 x 900:** 56 to 60 fps at every stop. The slowest is T. Nagar at 6 km (56 fps, 3.2 M triangles). The 25 km view now holds 60 fps (it was 46) and the airport 60 fps (it was 48), 5.3 M triangles. Tile memory peaked at 312 MB against the 340 MB budget.
- **Phone-sized, 390 x 844, lite:** 60 fps at every stop, up to 3.9 M triangles at the airport, 155 MB at most against the 160 MB budget.
- **Not done:** the box-side culling and the tile skirts planned for this phase were not needed to reach these numbers; they stay on the list for slower devices. A real phone and a throttled network were not tested here.
