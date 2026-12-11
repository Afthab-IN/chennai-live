// Arulmigu Marundeeswarar Temple, Thiruvanmiyur (Shiva as Marundeeswarar, the healer, with Tripurasundari): one of
// the 275 Paadal Petra Sthalams. Its main entrance is the seven-tier east rajagopuram on West Tank Street (Sannadi
// Street runs east from it), then a long covered mandapam to the five-tier Rishi gopuram; the main sanctum faces
// west, towards the five-tier west gopuram on East Coast Road. The big tank (Papa Nasini) lies outside to the
// north-east; the small Chithirai Kulam (Janma Nasini) is inside the walls in the south-east.
//
// MAPPED (read from the record at build time):
//   the site w680969891 is only the long mandapam between the east rajagopuram and the Rishi gopuram (29 x 10 m, the
//   tiles drop it: suppression "self"); the model is anchored on it and on the mapped compound wall w30314155 (an
//   open line round the south, west and north), so it does not depend on where the site's origin falls. The inner
//   pond w677255694 (Chithirai Kulam) gets its stepped bank. The mapped buildings the tiles keep (w680969893, the
//   shed w677268141, the footprint oe59b568a) are left to the tiles; the Ambal vimana stands on w680969893's roof at
//   its mapped height. Where the record later carries the main shrine block w680969892 or the big tank w29047592 and
//   the tiles drop them, the model builds them too (see the report: the site should be the whole compound).
// ILLUSTRATED:
//   the gopurams' base sizes and the positions of the west gopuram and the vimanas (read from Esri World Imagery
//   against the mapped wall), the main vimana standing on the tiles' 6.7 m block of w680969892 (the main shrine
//   block, not in the record), the figures and colours, the wall height and its stripes.
// FACTS USED (sources):
//   east rajagopuram 7 tiers, 9 kalasams, completed and consecrated 23 May 2008; Rishi gopuram on the east side, 5
//   tiers, 7 kalasams, built 1979; west gopuram 5 tiers, 7 kalasams, consecrated 17 March 1985; maha kumbhabhishekam
//   5 February 2020 (all gopurams, Swami and Ambal shrines); tanks: Papa Nasini outside to the north-east, 267 x 254 ft,
//   no neerazhi mandapam; Chithirai Kulam inside in the south-east, 100 x 100 ft, no mandapam: HR&CE temple TM000087
//   (hrce.tn.gov.in towers, tanks and consecrations pages). Heights: east rajagopuram 82 ft
//   (tamilnadu-favtourism; another listing gives 71 ft), Rishi gopuram 55 ft, west gopuram 50 ft (templesofindia.org
//   listing). The Shiva sanctum faces west, Ambal's shrine behind it faces south, a "Chaturvastam" (square) vimana:
//   temple.dinamalar.com. Two entrances (East Coast Road and West Tank Street), flagstaff near the west entrance:
//   en.wikipedia.org/wiki/Marundeeswarar_Temple. Look: the east rajagopuram densely painted in many colours over a
//   blue-painted stone base, the Rishi gopuram behind it, wide red-and-white kavi stripes on the wall: Wikimedia
//   Commons "Marutheshwara Temple Thiruvanmiyur Front Entrance" (2 April 2023); the west gopuram on East Coast Road
//   with a pale blue base and pink-red tiers between striped walls and shops: Commons "Marutheshwara Temple
//   Thiruvanmiyur" (24 October 2022).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, centroid, compass, dhvajastambha, dirOf, gopuram, hall, nandi, orientedRect, tank, vimana,
} from './_dravidian';
import { tileDrops, wallLine } from './_citytemples';

const ID = { mandapam: 'w680969891', wall: 'w30314155', pond: 'w677255694', ambal: 'w680969893', main: 'w680969892', tank: 'w29047592' };
const RAJA = { w: 13, d: 9.5, h: 25, base: 7.6 };
const RISHI = { w: 10, d: 7, h: 16.8, base: 5.6 };
const WEST = { w: 8, d: 6.2, h: 15.2, base: 5.4 };
/** the tiles' height for the main shrine block w680969892 (prep data), the roof the main vimanas stand on */
const MAIN_BLOCK_H = 6.7;
/** from Esri World Imagery, metres east (along) and north (lat) of the mandapam's centre: the west gopuram (on East
 *  Coast Road), the main sanctum vimana, a second vimana in the west of the shrine block, the Ambal vimana */
const AT = { west: [-100.5, 9], sanctum: [-61.5, 3], second: [-83.5, -8.5], ambal: [-31, 25] } as const;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2008);
  const F = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const fM = F(ID.mandapam);
  const anchor: [number, number][] = fM?.ring ?? kit.ringLocal(lm);
  const C = compass(kit, lm, anchor.length >= 3 ? anchor : undefined);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const o: V2 = anchor.length >= 3 ? centroid(anchor) : [0, 0];
  const along = (p: V2) => (p[0] - o[0]) * E[0] + (p[1] - o[1]) * E[1], lat = (p: V2) => (p[0] - o[0]) * Nn[0] + (p[1] - o[1]) * Nn[1];
  const at = (s: number, l: number): V2 => [o[0] + E[0] * s + Nn[0] * l, o[1] + E[1] * s + Nn[1] * l];
  const span = (r: V2[], fn: (p: V2) => number) => [Math.min(...r.map(fn)), Math.max(...r.map(fn))];
  const notes: string[] = [];

  // ------------------------------------------------------------------ the long mandapam on the axis (the site)
  const [m0, m1] = anchor.length >= 3 ? span(anchor, along) : [-14.5, 14.5];
  const dropped = new Set(tileDrops(kit, lm).map((f) => f.id));
  if (fM?.ring && dropped.has(fM.id)) {
    const y0 = gy(fM);
    hall(T, fM.ring, { height: y0 + (fM.bh ?? 8.7), y0, roof: 'concrete', parapet: 'kavi', parapetH: 0.7, trim: 'stone',
      verandah: (_a, _b, n) => Math.abs(n[0] * Nn[0] + n[1] * Nn[1]) > 0.7 });
    notes.push('the long mandapam');
  }

  // ------------------------------------------------------------------ the east rajagopuram and the Rishi gopuram
  const re = at(m1 + RAJA.d / 2 - 0.3, 0);
  gopuram(T, { x: re[0], z: re[1], face: C.east, width: RAJA.w, depth: RAJA.d, height: RAJA.h, tiers: 7, kalasams: 9, finish: 'painted', detail: 3,
    baseHeight: RAJA.base, stone: 'paintBlue', doorWidth: 3.2, doorHeight: 5.2 });
  const ri = at(m0 - RISHI.d / 2 + 0.3, 0);
  gopuram(T, { x: ri[0], z: ri[1], face: C.east, width: RISHI.w, depth: RISHI.d, height: RISHI.h, tiers: 5, kalasams: 7, finish: 'painted', detail: 2,
    baseHeight: RISHI.base, doorWidth: 2.6 });
  notes.push('the seven-tier east rajagopuram and the five-tier Rishi gopuram');

  // ------------------------------------------------------------------ the west gopuram on East Coast Road
  const wg = at(AT.west[0], AT.west[1]);
  gopuram(T, { x: wg[0], z: wg[1], face: C.west, width: WEST.w, depth: WEST.d, height: WEST.h, tiers: 5, kalasams: 7, finish: 'painted', detail: 2,
    baseHeight: WEST.base, stone: 'paintBlue', doorWidth: 2.4, wings: 2.2 });
  // the flagstaff, balipitha and Nandi inside the west entrance, on its line, facing the west-facing sanctum
  const sIn = AT.west[0] + WEST.d / 2;
  const pf = at(sIn + 2.2, AT.west[1]), pb = at(sIn + 3.9, AT.west[1]), pn = at(sIn + 5.3, AT.west[1]);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.east, height: 11, pedestal: 0.9 });
  balipitha(T, { x: pb[0], z: pb[1], face: C.east, size: 1.1 });
  nandi(T, { x: pn[0], z: pn[1], face: C.east, scale: 0.8 });
  notes.push('the five-tier west gopuram with its flagstaff, balipitha and Nandi');

  // ------------------------------------------------------------------ the vimanas
  const fMain = F(ID.main);
  let mainTop = MAIN_BLOCK_H;
  if (fMain?.ring && dropped.has(fMain.id)) {
    // the main shrine block, once the record carries it and the tiles drop it
    mainTop = hall(T, fMain.ring, { height: gy(fMain) + Math.max(6, fMain.bh ?? MAIN_BLOCK_H), y0: gy(fMain), roof: 'terracotta', parapet: 'kavi', parapetH: 0.7 });
  }
  const sc = at(AT.sanctum[0], AT.sanctum[1]), s2 = at(AT.second[0], AT.second[1]);
  vimana(T, { x: sc[0], z: sc[1], face: C.west, width: 6.8, height: mainTop + 7.6, base: mainTop, tiers: 2, sikhara: 'square', corners: 'nandi', finish: 'painted', detail: 1 });
  vimana(T, { x: s2[0], z: s2[1], face: C.east, width: 4.8, height: mainTop + 4.8, base: mainTop, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0 });
  const fA = F(ID.ambal);
  let ambalTop = 4.4;
  if (fA?.ring) {
    ambalTop = gy(fA) + (fA.bh ?? 4.4);
    if (dropped.has(fA.id)) ambalTop = hall(T, fA.ring, { height: ambalTop, y0: gy(fA), roof: 'terracotta', parapet: 'kavi', parapetH: 0.6 });
  }
  const av = at(AT.ambal[0], AT.ambal[1]);
  vimana(T, { x: av[0], z: av[1], face: C.south, width: 5.4, height: ambalTop + 6.4, base: ambalTop, tiers: 1, sikhara: 'round', corners: 'lion', finish: 'painted', detail: 0 });
  notes.push('the square main vimana facing west, a second vimana and the Ambal vimana facing south');

  // ------------------------------------------------------------------ the compound wall on the mapped line
  const fW = F(ID.wall);
  if (fW?.line && fW.line.length >= 2) {
    const ra = at(m1 + RAJA.d / 2 - 0.3, 0);
    wallLine(T, fW.line, {
      height: 4.2, y0: gy(fW), thick: 0.6, period: 2.6, stripe: 1.3, lamps: 14,
      // open at the rajagopuram, and at the west entrance on the gopuram's line
      skip: (p) => (Math.hypot(along(p) - along(ra), lat(p) - lat(ra)) < RAJA.w / 2 + 1.2)
        || (along(p) < AT.west[0] + 20 && Math.abs(lat(p) - AT.west[1]) < 2.6),
    });
    notes.push('the kavi-striped compound wall');
  }

  // ------------------------------------------------------------------ Chithirai Kulam (inside, south-east) and the big tank
  const fP = F(ID.pond);
  if (fP?.ring) {
    tank(T, { ring: fP.ring, y0: gy(fP), width: 4.6, rise: 1.3, walk: 1.5, parapet: 0.9, flights: 2, flightMat: 'lime', lamps: 9 });
    notes.push('the Chithirai Kulam\'s stepped bank');
  }
  const fT = F(ID.tank);
  if (fT?.ring) {
    tank(T, { ring: fT.ring, y0: gy(fT), width: 7, rise: 1.6, walk: 2.4, flights: 4, flightMat: 'lime', lamps: 30 });
    notes.push('the Papa Nasini tank');
  }
  void angleOf; void orientedRect;

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The long mandapam (w680969891, the site), the compound wall line (w30314155) and the inner pond `
      + '(w677255694) are mapped; tiers and kalasams are HR&CE\'s and heights from published listings, while the west gopuram\'s place, '
      + 'the vimanas (read from imagery), sizes and colours are illustrated. The other mapped temple buildings are still drawn by the tiles.',
  };
}
