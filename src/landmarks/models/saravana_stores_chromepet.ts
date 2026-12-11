// Super Saravana Stores, Chromepet, 159 GST Road: the white department store of the Super Saravana family between the
// Grand Southern Trunk Road and the suburban railway, opened in 2014, basement, ground and seven floors with an eighth
// on the terrace, its front of two arched blue glass bays under a two-tier name board, a long white arched canopy over
// the forecourt.
//
// MAPPED: OSM way w369389652 (49.7 m front on GST Road facing west-north-west, 38 m deep; building=retail, 8 levels,
// website supersaravanastores.com), found by the compass.
// MEASURED: SR Builders, who built it, give basement, ground and seven floors, 32.92 m and 1,85,000 sq ft; Super
// Saravana's floor list runs to an eighth floor (provisions), which sits under the sheet roof on the terrace. The roof
// is at 33.0 m (a 5.0 m ground storey and seven 4.0 m floors), the sheet roof to about 37 m and the name boards to
// 41 m. Google Open Buildings 2.5D gives 50.1 m (80th percentile), which neither the builder's figure nor the March
// 2026 view supports; the model follows the builder (see the report).
// ILLUSTRATED (Google Street View, March 2026, from the far side of GST Road; Esri satellite view for the roof): the
// white front with its two tall blue glass bays under round arches, the four pilasters and recessed panels between
// them, the ornamented cornice with small arched medallions; the two-tier board on the roof: the upper white box with
// "SARAVANA STORES" and "சரவணா ஸ்டோர்ஸ்" in maroon and the lower band with the same in red (the emblems between them
// left out); the long white canopy of curved ribs over the forecourt and the silver "சரவணா ஸ்டோர்ஸ்" and "SARAVANA
// STORES" over the entrance; the sheet roof and the solar panels on the roof. At night the boards are backlit, the blue
// bays glow and the canopy is lit from below.
// GUESSED: the floor heights; the side and back walls (railway side).
// Sources: Google Street View (Mar 2026); srbuilders.co project 6 (B+G+7, 32.92 m); supersaravanastores.com Chromepet
// floor list (to the 8th floor) and 2026 voucher campaign; Dinamalar, 10 Jun 2024 (Super Jewellery section opened).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, inset, mass, ringEdges, skylight, solar, vault, warm } from './_modern';
import { Shop, face, fromLeft, ledRect, ledRun, slice } from './_stores';
import { arch, closedBox, disc } from './_bazaar';

const G1 = 5.0, FH = 4.0, NF = 7, ROOF = G1 + NF * FH, PAR = 1.2;   // roof 33.0
const MAROON = '#7d1a22', RED = '#c8102e';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 9652), M = S.M;
  const ring = S.ring('w369389652');
  if (ring.length < 3) return { group, notes: 'The Chromepet store footprint (w369389652) is not mapped.' };
  const front = face(ring, S.dir(300)), L = front.len, U = (s: number) => fromLeft(front, s), uc = U(L / 2);

  // ---------------------------------------------------------------- the white block
  mass(M, ring, 0, ROOF, { body: 'white', parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  for (const e of ringEdges(ring, 3)) {
    if (e.i === front.i) continue;
    for (let f = 0; f < NF; f++) for (let u = 4; u < e.len - 4; u += 6.5) M.wallQuad(warm('darkGlass'), e, u, u + 2.0, G1 + f * FH + 1.0, G1 + f * FH + 2.6, 0.05);
  }

  // ---------------------------------------------------------------- the front: two arched blue bays and the pilasters
  const bw = Math.min(8.0, L * 0.16);
  for (const s of [L * 0.2, L * 0.8]) {
    const u = U(s);
    M.wallBox('offwhite', front, u - bw / 2 - 1.0, u + bw / 2 + 1.0, G1, ROOF - 1.6, 0.5, 0);
    arch(M, front, u, G1 + 0.4, ROOF - 2.0, bw, { mat: warm('glassBlue'), depth: 0.1, off: 0.5, frame: 'white', fw: 0.35, seg: 12 });
    for (let f = 1; f < NF; f++) M.wallBox('white', front, u - bw / 2, u + bw / 2, G1 + f * FH - 0.08, G1 + f * FH + 0.08, 0.12, 0.6);
    for (const d of [-bw / 6, bw / 6]) M.wallBox('white', front, u + d - 0.06, u + d + 0.06, G1 + 0.4, ROOF - 2.0 - bw / 2, 0.12, 0.6);
  }
  // the centre: four pilasters and recessed cream panels
  {
    const a = U(L * 0.2) + (fromLeft(front, 1) > fromLeft(front, 0) ? 1 : -1) * (bw / 2 + 1.0);
    const b = U(L * 0.8) - (fromLeft(front, 1) > fromLeft(front, 0) ? 1 : -1) * (bw / 2 + 1.0);
    const c0 = Math.min(a, b), c1 = Math.max(a, b), n = 5, w = (c1 - c0) / n;
    for (let k = 0; k < n; k++) M.wallQuad('cream', front, c0 + k * w + 0.6, c0 + (k + 1) * w - 0.6, G1 + 0.6, ROOF - 2.2, 0.06);
    for (let k = 1; k < n; k++) M.wallBox('white', front, c0 + k * w - 0.6, c0 + k * w + 0.6, G1, ROOF - 1.6, 0.6, 0);
  }
  // the ornamented cornice with small arched medallions
  M.wallBox('white', front, -0.3, L + 0.3, ROOF - 1.6, ROOF - 0.9, 0.8, 0);
  M.wallBox('offwhite', front, -0.4, L + 0.4, ROOF - 0.9, ROOF + PAR, 0.65, 0);
  for (let k = 0; k < 9; k++) {
    const u = U(2.5 + (k * (L - 5)) / 8);
    arch(M, front, u, ROOF - 0.8, ROOF + PAR + 0.6, 2.0, { mat: 'white', depth: 0.25, off: 0.65, seg: 8 });
    disc(M, front, u, ROOF + 0.1, 0.45, 'cream', 0.92, 12);
  }

  // ---------------------------------------------------------------- the two-tier board on the roof
  {
    const yb = ROOF + PAR + 0.6;
    const e = front;
    // the lower band (wide, red letters) and the upper box (narrower, maroon letters), on steel legs behind
    const w1 = L * 0.74, w2 = L * 0.62, h1 = 2.6, h2 = 3.0;
    closedBox(M, e, uc - w1 / 2, uc + w1 / 2, yb, yb + h1, 0.6, 'white@0.5', -0.4);
    S.text(e, U(L * 0.32), yb + 0.35, 'SARAVANA STORES', { h: 1.9, color: RED, glow: 1.0, maxW: w1 * 0.44, off: 0.25 });
    S.text(e, U(L * 0.69), yb + 0.3, 'சரவணா ஸ்டோர்ஸ்', { h: 2.0, color: RED, glow: 1.0, maxW: w1 * 0.42, off: 0.25 });
    closedBox(M, e, uc - w2 / 2, uc + w2 / 2, yb + h1 + 0.2, yb + h1 + 0.2 + h2, 0.8, 'white@0.5', -0.6);
    S.text(e, U(L * 0.36), yb + h1 + 0.65, 'SARAVANA STORES', { h: 2.1, color: MAROON, glow: 1.0, maxW: w2 * 0.44, off: 0.25 });
    S.text(e, U(L * 0.65), yb + h1 + 0.6, 'சரவணா ஸ்டோர்ஸ்', { h: 2.2, color: MAROON, glow: 1.0, maxW: w2 * 0.42, off: 0.25 });
    ledRect(M, e, uc - w2 / 2, uc + w2 / 2, yb + h1 + 0.2, yb + h1 + 0.2 + h2, 'white@0.9', 0.25, 0.08);
    for (const d of [-w2 / 2 + 1, 0, w2 / 2 - 1]) { const p = at(e, uc + d, -1.6); M.G.post('darkSteel', p[0], p[1], ROOF, yb + h1 + h2, 0.15, 0.15, 6); }
  }

  // ---------------------------------------------------------------- the ground storey and the canopy of curved ribs
  M.wallQuad(warm('glass'), front, 3, L - 3, 0.4, G1 - 1.4, 0.06);
  M.wallBox('steel@0.25', front, uc - 9, uc + 9, G1 - 1.5, G1 - 0.1, 0.4, 0.06);
  S.text(front, uc + (fromLeft(front, 1) > fromLeft(front, 0) ? -4.4 : 4.4), G1 - 1.35, 'சரவணா ஸ்டோர்ஸ்', { h: 1.0, color: '#eeeeee', glow: 0.9, maxW: 8, off: 0.5 });
  S.text(front, uc + (fromLeft(front, 1) > fromLeft(front, 0) ? 4.4 : -4.4), G1 - 1.3, 'SARAVANA STORES', { h: 0.95, color: '#eeeeee', glow: 0.9, maxW: 8, off: 0.5 });
  {
    const a = at(front, 1.5, 4.6), b = at(front, L - 1.5, 4.6);
    vault(M, [a, b] as V2[], 8.4, 4.4, 1.4, { mat: 'membrane@0.35', rib: 'white', ribStep: 3.2, ends: null });
    for (let s = 1.5; s <= L - 1.5 + 1e-6; s += 6.4) for (const d of [0.6, 8.6]) { const p = at(front, s, d); M.G.post('white', p[0], p[1], -0.3, 4.4, 0.14, 0.14, 8); }
    ledRun(M, front, 1.5, L - 1.5, 4.3, 'lamp', 8.6, 0.08);
  }

  // ---------------------------------------------------------------- the roof: the sheet roof over the terrace floor, solar panels
  {
    const r = inset(ring, 2.0);
    const back = face(ring, S.dir(120));
    const sheet = slice(r, front, 0.5, 26);
    if (sheet.length >= 3) {
      skylight(M, sheet, ROOF + 3.4, { kind: 'pitched', glass: 'white', frame: 'stone', kerb: 0.15, kerbMat: 'steel', rise: 1.0, rib: 5 });
      for (const e of ringEdges(sheet, 6)) { const n = Math.max(1, Math.round(e.len / 7)); for (let k = 0; k < n; k++) { const p = at(e, (k * e.len) / n); M.G.post('steel', p[0], p[1], ROOF, ROOF + 3.5, 0.15, 0.15, 6); } }
    }
    const sol = slice(r, back, 0.5, 10);
    if (sol.length >= 3) solar(M, sol, ROOF + 0.1, { tilt: 0.2, margin: 0.8, share: 0.9 });
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w369389652; basement, ground and seven floors to 33 m (SR Builders 32.92 m) with the eighth under the '
      + 'terrace sheet roof and the boards to 41 m; Google 2.5D 50.1 m is not supported. The arched blue bays, cornice, the two-tier '
      + 'SARAVANA STORES boards, the canopy and the roof are illustrated from March 2026 Street View and satellite.',
  };
}
