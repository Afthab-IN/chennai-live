// Lalithaa Jewellery Mart, 123 North Usman Road, T. Nagar: the jewellery showroom between RmKV and the Pothys Women's
// World building, with its multi-level car park behind it, rebuilt at the north end in 2025.
//
// MAPPED: the showroom is OSM way w1127413863 (29 x 14.5 m, its 14.5 m front on Usman Road) and the car park
// w1127413862, joined to the site: an L whose 6 m wide arm runs along the showroom's north side to the road, where its
// end is the narrow beige tower with the Lalithaa name. Faces are found by the compass.
// MEASURED: OSM gives the showroom 4 levels and the car park 5 (13 and 16.1 m estimated); Google Open Buildings 2.5D
// gives 13.2 m over the showroom and 11.9 m over the car park (80th percentiles). The photographs show a ground floor,
// four floors and a crown band on the front, so the front 12 m of the showroom rises to 16.6 m with its crown to 19.6 m
// and the rear stays at the measured 13.2 m; the car park has four decks to 11.8 m and the tower at its road end rises
// to 20.4 m.
// ILLUSTRATED (Google Street View, April 2026; January 2025 shows the north part under netting): the main block's
// white horizontal louvre bands with thin gold lines stepping diagonally, the gold-framed hexagonal "Lalithaa" plaque,
// the crown of dark bronze diamond mesh with cream-gold "லலிதா ஜுவல்லரி" under a beige projecting canopy, the gold
// "Lalithaa Jewellery" letters over the glass ground floor; the narrow tower's champagne fluted panels, its projecting
// flat cap with spotlights, the gold script "Lalithaa" and "Lalithaa Jewellery Mart Ltd", and the silver "லலிதா
// ஜுவல்லரி மார்ட் லிட்" over its glass door (the gold emblem is left out); blue feather flags and string lights on the
// pavement. The temporary festival canopy at the door is not modelled.
// GUESSED: which OSM part each block is (the Google pin sits on the main block); the floor heights.
// Sources: Google Street View (Apr 2026, Jan 2025); OSM tags; Esri satellite view (blue and white roofs).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, inset, mass, plant, ringEdges, warm } from './_modern';
import { SCRIPT, Shop, carPark, diamonds, face, flags, flutes, fromLeft, ledRun, ledUp, outer, shopGlass, slice } from './_stores';

const GOLD = '#d6ad4c', CREAM = '#f1dfae';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1863), M = S.M;
  const shop = S.ring('w1127413863'), park = S.ring('w1127413862');
  if (shop.length < 3) return { group, notes: 'Lalithaa Jewellery footprint (w1127413863) is not mapped.' };
  const E = S.dir('E');

  // ---------------------------------------------------------------- the showroom: front block and lower rear
  const front = face(shop, E), L = front.len, U = (s: number) => fromLeft(front, s);
  const fb = slice(shop, front, -0.5, 12), rear = slice(shop, front, 12, 200);
  const Y1 = 16.6, CROWN = 19.0;
  if (rear.length) mass(M, rear, 0, 13.2, { body: 'offwhite', parapet: 0.9, roof: 'roofBlue', coping: 'white', facade: null });
  mass(M, fb.length ? fb : shop, 0, Y1, { body: 'white', parapet: 0.3, roof: 'concrete', coping: 'white', facade: null });
  if (rear.length) plant(M, inset(rear, 2), 13.2, { density: 0.35, kinds: ['ahu', 'tank'] });

  // ground floor: glass between bronze piers, the gold letters on the band above
  shopGlass(M, front, 0.3, L - 0.3, 0.2, 3.7, { bay: 3.4, pier: 'bronze', frame: 'gold', glass: warm('sand'), transom: 0.7 });
  M.wallBox('sand@0.4', front, 0, L, 3.7, 4.7, 0.3, 0.05);
  S.text(front, U(L / 2), 3.62, 'Lalithaa Jewellery', { h: 1.15, color: GOLD, glow: 1.6, maxW: L - 2.5, off: 0.4 });
  S.text(front, U(L - 1.3), 3.72, 'Mart Ltd', { h: 0.45, color: GOLD, glow: 1.4, off: 0.4 });
  // the white louvre bands with gold lines stepping diagonally across them
  const louvre = M.unit('bar', 'white');
  const lc = at(front, L / 2, 0.06);
  for (let y = 4.9; y < Y1 - 0.1; y += 0.42) M.onWall(louvre, lc[0], y, lc[1], front.n, L - 0.2, 0.16, 0.24);
  for (const [s0, y0] of [[1.0, 5.2], [6.5, 5.2]] as [number, number][]) {
    let s = s0, y = y0;
    while (y < Y1 - 1.4 && s < L - 1.2) {
      const a = U(s), b = U(s + 1.3);
      ledRun(M, front, a, b, y, 'gold@1.5', 0.32, 0.09);
      const p = at(front, b, 0.32);
      M.G.beam('gold@1.5', [p[0], y, p[1]], [p[0], y + 1.05, p[1]], 0.09, 0.09);
      s += 1.3; y += 1.05;
    }
  }
  // the hexagonal gold-framed plaque at mid-height
  {
    const uc = U(L / 2), yc = 10.6, r = 2.0;
    const hex: V2[] = [];
    for (let k = 0; k < 6; k++) hex.push([Math.cos((k / 6) * Math.PI * 2) * r, Math.sin((k / 6) * Math.PI * 2) * r * 0.85]);
    for (let k = 0; k < 6; k++) {
      const a = hex[k], b = hex[(k + 1) % 6];
      const A = at(front, uc + a[0], 0.42), B = at(front, uc + b[0], 0.42);
      M.G.beam('gold@1.3', [A[0], yc + a[1], A[1]], [B[0], yc + b[1], B[1]], 0.22, 0.22);
    }
    M.wallBox('cream@1.1', front, uc - 1.75, uc + 1.75, yc - 1.4, yc + 1.4, 0.36, 0.05);
    S.text(front, uc, yc - 0.85, 'Lalithaa', { h: 1.7, color: '#b8862a', font: SCRIPT, glow: 1.3, maxW: 3.3, off: 0.45 });
  }
  // the crown: dark bronze diamond mesh with the Tamil name, under the beige canopy with its slatted underside
  M.wallBox('bronze@0.35', front, 0, L, Y1, CROWN, 0.3, 0.02);
  diamonds(M, front, 0.1, L - 0.1, Y1 + 0.05, CROWN - 0.05, { mat: 'bronze@0.4', size: 0.75, depth: 0.12, off: 0.33 });
  S.text(front, U(L / 2), Y1 + 0.1, 'லலிதா ஜுவல்லரி', { h: 2.2, color: CREAM, glow: 2.0, maxW: L - 1.0, off: 0.5 });
  M.wallBox('sand', front, -0.4, L + 0.4, CROWN, CROWN + 0.6, 1.5, 0.0);
  {
    const bar = M.unit('bar', 'sand');
    for (let d = 0.25; d < 1.5; d += 0.3) { const p = at(front, L / 2, d); M.onWall(bar, p[0], CROWN - 0.12, p[1], front.n, L + 0.6, 0.1, 0.12); }
    ledRun(M, front, 0, L, CROWN - 0.15, 'lamp', 1.2, 0.12);
  }
  // the showroom's north wall above the car park arm, plain white
  for (const e of ringEdges(fb.length ? fb : shop, 3)) if (e.n[0] * E[0] + e.n[1] * E[1] < -0.5) M.wallQuad('white', e, 0, e.len, 13.4, Y1, 0.03);

  // ---------------------------------------------------------------- the car park and the narrow tower at its road end
  if (park.length >= 3) {
    const pf = outer(park, E);
    const tower = slice(park, pf, -0.5, 8), deck = slice(park, pf, 8, 400);
    if (deck.length) {
      const west = face(deck, S.dir('W'));
      carPark(M, deck, 4, 2.95, { wall: 'offwhite', cars: 0.55, entry: { e: west, u: west.len / 2, w: 5 } });
    }
    if (tower.length) {
      const TOP = 20.4;
      mass(M, tower, 0, TOP, { body: 'sand', parapet: 0.2, roof: 'concrete', coping: 'sand', facade: null });
      const tf = outer(tower, E), W = tf.len, TU = (s: number) => fromLeft(tf, s);
      flutes(M, tf, 0.2, W - 0.2, 4.4, TOP - 0.2, { step: 0.32, mat: 'sand@0.5', depth: 0.12, width: 0.14 });
      // the projecting flat cap with spotlights under it
      M.wallBox('sand', tf, -0.3, W + 0.3, TOP - 0.2, TOP + 0.5, 1.4, 0);
      for (let k = 0; k < 4; k++) { const p = at(tf, 0.8 + (k * (W - 1.6)) / 3, 1.1); M.G.box('lamp', p[0], TOP - 0.3, p[1], 0.25, 0.12, 0.25); }
      // the gold names in the upper third
      S.text(tf, TU(W / 2), 14.4, 'Lalithaa', { h: 2.4, color: GOLD, font: SCRIPT, glow: 1.7, maxW: W - 0.6, off: 0.3 });
      S.text(tf, TU(W / 2), 13.5, 'Lalithaa Jewellery Mart Ltd', { h: 0.75, color: GOLD, glow: 1.5, maxW: W - 0.8, off: 0.3 });
      // the base: a warm-grey band with the silver Tamil letters over the glass door
      M.wallBox('stone@0.6', tf, 0, W, 3.1, 4.4, 0.3, 0.05);
      S.text(tf, TU(W / 2), 3.15, 'லலிதா ஜுவல்லரி மார்ட் லிட்', { h: 1.2, color: '#e4e6ea', glow: 1.7, maxW: W - 0.4, off: 0.4 });
      M.wallQuad(warm('glass'), tf, 0.6, W - 0.6, 0, 3.0, 0.06);
      M.wallBox('gold', tf, 0.4, W - 0.4, 2.95, 3.1, 0.2, 0.05);
      // the tower's side walls: plain sand panels
      for (const e of ringEdges(tower, 1)) if (e !== tf) M.wallQuad('sand', e, 0, e.len, 11.9, TOP, 0.02);
    }
  }

  // ---------------------------------------------------------------- the pavement: blue feather flags, string lights
  flags(M, front, 1.0, L - 1.0, 3.2, { mat: 'boxBlue', step: 4.4, h: 3.6 });
  // night: white LED strings down the louvred front and blue LED lines across it and round it, as Lalithaa's
  // showrooms are dressed in the photographs
  for (let k = 0; k <= 12; k++) ledUp(M, front, 0.6 + ((L - 1.2) * k) / 12, 4.9, Y1 - 0.2, 'white@1.5', 0.5, 0.08);
  for (let y = 7.2; y < Y1 - 0.5; y += 2.4) ledRun(M, front, 0.3, L - 0.3, y, 'glass@2.0', 0.52, 0.08);
  for (const u of [0.15, L - 0.15]) ledUp(M, front, u, 4.7, CROWN, 'glass@2.0', 0.5, 0.1);
  ledRun(M, front, -0.4, L + 0.4, CROWN + 0.62, 'glass@2.0', 1.5, 0.1);

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprints from OSM w1127413863 (showroom) and w1127413862 (car park, joined); the rear and the car park at the Google 2.5D '
      + 'heights (13.2 and 11.9 m), the front block and the road-end tower taller as in April 2026 Street View. The louvres, crown, '
      + 'signs, flags and string lights are illustrated; the emblem is left out.',
  };
}
