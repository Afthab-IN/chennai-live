// Super Saravana Stores, Porur, 106 Mount-Poonamallee Road (Trunk Road), Sakthi Nagar: the ivory department store of
// the Super Saravana family (founder S. Rajarathinam's branch), opened on 7 December 2017, two basements, a ground
// floor and nine sales floors (jewellery on the ground floor, a sports zone on the ninth), its front framed in carved
// jaali borders, under the Metro viaduct of Line 4.
//
// MAPPED: OSM way w1559399089 (41.2 m front on Mount-Poonamallee Road facing south-south-west, 112 m deep), found by
// the compass.
// MEASURED: SR Builders, who built it in 16 months in 2016-17, give two basements, ground and nine floors, 39.5 m and
// about 3,29,000 sq ft; Super Saravana's floor list runs to the ninth floor. OSM's 7 levels is too low. Google Open
// Buildings 2.5D gives 43.1 m (80th percentile), which takes in the sheet roof over the terrace. The roof is at 39.7 m
// (a 5.5 m ground storey and nine 3.8 m floors), the parapet to 40.7 m, the sheet roof to about 43 m.
// ILLUSTRATED (Google Street View, February 2025, the newest imagery at the front; Esri satellite view for the roof):
// the ivory walls; the front's tall centre bay and corner pavilions, their glazing in horizontal strips set back
// between slab ledges, framed in wide carved jaali borders; the long west side with its bays of blue glass; the dark
// maroon fascia over the entrance canopy with the gold "சரவணா ஸ்டோர்ஸ்" and "SARAVANA STORES" (the emblem between them
// left out); the long white sheet roof on columns over most of the terrace and the plant at the north end. At night
// the sales floors glow through the strips, the fascia letters are lit and the jaali borders are washed.
// GUESSED: the floor heights; the window rhythm of the east side over the apartment blocks.
// Sources: Google Street View (Feb 2025); srbuilders.co project 19 (2B+G+9, 39.5 m, 2016-17); supersaravanastores.com
// Porur floor list and 2026 voucher campaign (trading); Wikipedia "Porur" (opened 7 Dec 2017).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, at, canopy, inset, mass, plant, ringEdges, skylight, warm } from './_modern';
import { Shop, face, fromLeft, ledRun, slice, trellis } from './_stores';

const G1 = 5.5, FH = 3.8, NF = 9, ROOF = G1 + NF * FH, PAR = 1.0;   // roof 39.7
const GOLD = '#e2b75a';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 9089), M = S.M;
  const ring = S.ring('w1559399089');
  if (ring.length < 3) return { group, notes: 'The Super Saravana Porur footprint (w1559399089) is not mapped.' };
  const front = face(ring, S.dir(205)), west = face(ring, S.dir(292)), east = face(ring, S.dir(105));
  const L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the ivory block
  mass(M, ring, 0, ROOF, { body: 'cream', parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  for (const e of ringEdges(ring, 3)) M.wallBox('offwhite', e, -0.2, e.len + 0.2, ROOF - 0.6, ROOF + 0.2, 0.45, 0);

  // ---------------------------------------------------------------- the front: centre bay, corner pavilions, jaali frames
  const bays: [number, number][] = [[1.2, L * 0.27], [L * 0.33, L * 0.67], [L * 0.73, L - 1.2]];
  for (const [s0, s1] of bays) {
    const a = Math.min(U(s0), U(s1)), b = Math.max(U(s0), U(s1));
    stripBay(M, front, a, b, G1 + 0.6, ROOF - 1.4);
    // the carved jaali border round the bay
    for (const [u0, u1] of [[a - 1.6, a], [b, b + 1.6]]) {
      M.wallBox('cream', front, u0, u1, G1, ROOF - 0.6, 0.55, 0);
      trellis(M, front, u0 + 0.15, u1 - 0.15, G1 + 0.3, ROOF - 1.0, { mat: 'white@0.25', size: 0.7, off: 0.58 });
    }
    M.wallBox('cream', front, a - 1.6, b + 1.6, ROOF - 1.4, ROOF - 0.2, 0.55, 0);
    trellis(M, front, a, b, ROOF - 1.3, ROOF - 0.3, { mat: 'white@0.25', size: 0.5, off: 0.58 });
  }

  // ---------------------------------------------------------------- the long west side: bays of blue glass
  {
    const n = Math.max(6, Math.round(west.len / 9)), w = west.len / n;
    for (let k = 0; k < n; k++) stripBay(M, west, k * w + 1.2, (k + 1) * w - 1.2, G1 + 0.6, ROOF - 1.4, 'glassBlue');
  }
  // the east side over the apartments: a few rows of windows
  for (let f = 1; f < NF; f += 2) for (let u = 6; u < east.len - 6; u += 8) M.wallQuad(warm('darkGlass'), east, u, u + 2.2, G1 + f * FH + 1.0, G1 + f * FH + 2.4, 0.05);

  // ---------------------------------------------------------------- the ground storey: glass, the maroon fascia, the canopy
  M.wallQuad(warm('glass'), front, 2, L - 2, 0.4, G1 - 1.9, 0.06);
  M.wallBox('paintMaroon@0.3', front, 0.6, L - 0.6, G1 - 2.1, G1 + 0.1, 0.5, 0.05);
  S.text(front, U(L * 0.3), G1 - 1.95, 'சரவணா ஸ்டோர்ஸ்', { h: 2.0, color: GOLD, glow: 0.95, maxW: L * 0.36, off: 0.6 });
  S.text(front, U(L * 0.71), G1 - 1.9, 'SARAVANA STORES', { h: 1.95, color: GOLD, glow: 0.95, maxW: L * 0.38, off: 0.6 });
  ledRun(M, front, 0.6, L - 0.6, G1 - 0.05, 'gold@0.8', 0.6, 0.08);
  canopy(M, front, 3, L - 3, G1 - 2.0, 3.2, { mat: 'offwhite', fascia: 'gold', fasciaH: 0.35, ties: true, postMat: 'steel' });
  M.wallQuad(warm('glass'), west, 2, Math.min(west.len - 2, 30), 0.4, G1 - 1.0, 0.06);

  // ---------------------------------------------------------------- the roof: the white sheet roof and the plant
  {
    const r = inset(ring, 2.5);
    const back = face(ring, S.dir(19));
    const sheetRing = slice(r, front, 1.0, Math.min(78, front.len * 2.6));
    if (sheetRing.length >= 3) {
      skylight(M, sheetRing, ROOF + PAR + 2.0, { kind: 'pitched', glass: 'white', frame: 'stone', kerb: 0.15, kerbMat: 'steel', rise: 1.2, rib: 5 });
      for (const e of ringEdges(sheetRing, 6)) { const n = Math.max(1, Math.round(e.len / 8)); for (let k = 0; k < n; k++) { const p = at(e, (k * e.len) / n); M.G.post('steel', p[0], p[1], ROOF, ROOF + PAR + 2.1, 0.16, 0.16, 6); } }
    }
    const plantRing = slice(r, back, 1, 24);
    if (plantRing.length >= 3) plant(M, plantRing, ROOF, { density: 0.55, kinds: ['ahu', 'chiller', 'tower', 'tank'] });
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1559399089; two basements, ground and nine floors (SR Builders, 39.5 m; OSM 7 levels too low), roof at '
      + '39.7 m with the sheet roof to about 43 m (Google 2.5D 43.1 m). The jaali-framed bays, the blue glass of the west side, the '
      + 'maroon fascia with the gold Tamil and English name and the roof are illustrated from February 2025 Street View and satellite.',
  };
}

/** A bay of horizontal glazing strips set back between slab ledges, one strip per floor, from u0 to u1. */
function stripBay(M: Shop['M'], e: Edge, u0: number, u1: number, y0: number, y1: number, glass: 'glassBlue' | 'darkGlass' = 'darkGlass') {
  if (u1 - u0 < 1) return;
  const n = Math.max(1, Math.round((y1 - y0) / FH)), h = (y1 - y0) / n;
  for (let f = 0; f < n; f++) {
    const ya = y0 + f * h;
    M.wallQuad(f % 2 ? warm(glass) : warm('glassBlue'), e, u0, u1, ya + 1.6, ya + h - 0.35, 0.05);
    M.wallBox('offwhite', e, u0, u1, ya, ya + 1.6, 0.35, 0);
    M.wallBox('white', e, u0, u1, ya + 1.55, ya + 1.67, 0.5, 0);
    M.wallBox('offwhite', e, u0, u1, ya + h - 0.35, ya + h, 0.2, 0);
  }
  M.wallBox('cream', e, u0, u1, y1 - 0.05, y1 + 0.3, 0.3, 0);
}
