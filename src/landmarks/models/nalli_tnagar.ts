// Nalli 100, 100 North Usman Road at Doraiswamy Road, T. Nagar: the Nalli silk sarees store in the cream six-storey
// corner block north of Saravana Stores Thanga Nagai Maligai, its arcaded ground floor on Doraiswamy Road and its
// porch with the "Nalli 100" fascia on Usman Road, under the flyover.
//
// THE RECORD: the point n10296863774 ("Nalli") stands on this building, and Nalli's own store list pins "Nalli 100,
// 100 Usman Road" within 6 m of it. It is not the Nalli Chinnasami Chetty flagship of 1928, which is at 9 Nageswaran
// Road (No. 5 until renumbering, there since 1951), about 160 m east on the far side of Panagal Park; that flagship
// is not modelled here (see the report).
// MAPPED: OSM way w1126048195 (38 m on Doraiswamy Road, 22 m on Usman Road, building:levels 6), found by the compass.
// MEASURED: Google Open Buildings 2.5D 19.2 m (80th percentile); OSM 6 levels: a 5.4 m arcaded ground storey and five
// 2.75 m floors to the parapet at 19.2 m, the corner pediments and the roof heads above.
// ILLUSTRATED (Google Street View, April 2026: panos at 1 Doraiswamy Road and 100 North Usman Road): the cream walls;
// on Doraiswamy Road the ground-floor arcade of white pilasters and arched pediments over the shop windows, the
// cornice and the row of six signs, each a red box (its white monogram left out) beside a white box with "Nalli" in
// red script, the bands of turquoise tiles under the windows of the floors above and the street lamps; on Usman Road
// the tall recessed centre bay with its arched top window, the corner pilasters, the porch on white columns with the
// ribbed beige fascia reading "Nalli" over "100" and "Nalli SILK SAREES" in red, and the broad granite steps; the
// white stair and lift heads on the roof (Esri satellite view). At night the signs, the fascia and the windows glow.
// GUESSED: the floor heights behind the front; the window rhythm of the south wall over the Pothys parking.
// Sources: Google Street View (Apr 2026); nalli.com store list (Nalli 100 at 100 Usman Road; 9 Nageswaran Road);
// Wikipedia "Nalli (wardrobe store)" and Madras Musings (Jun 2023) for the flagship's history.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, at, mass, plant, ringEdges, warm } from './_modern';
import { SCRIPT, Shop, face, fromLeft, ledRun, shopGlass, steps, tiles } from './_stores';
import { arch, ribs } from './_bazaar';

const G1 = 5.4, FH = 2.76, NF = 5, ROOF = G1 + NF * FH, PAR = 1.0;   // roof 19.2
const RED = '#c4122f', CREAM = 'cream', WHITE = 'white';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 6195), M = S.M;
  const ring = S.ring('w1126048195');
  if (ring.length < 3) return { group, notes: 'Nalli 100 footprint (w1126048195) is not mapped.' };
  const north = face(ring, S.dir('N')), east = face(ring, S.dir('E'));

  // ---------------------------------------------------------------- the cream block
  mass(M, ring, 0, ROOF, { body: CREAM, parapet: PAR, roof: 'concrete', coping: WHITE, facade: null });
  for (const e of ringEdges(ring, 3)) {
    // a cornice over the ground storey and a moulded band under the parapet on every side
    M.wallBox(WHITE, e, -0.2, e.len + 0.2, G1 - 0.35, G1, 0.45, 0);
    M.wallBox(WHITE, e, -0.2, e.len + 0.2, ROOF - 0.5, ROOF - 0.15, 0.3, 0);
  }

  // ---------------------------------------------------------------- Doraiswamy Road: the arcade and the six signs
  {
    const e = north, L = e.len, U = (s: number) => fromLeft(e, s);
    const nb = Math.max(4, Math.round(L / 7.4)), bw = L / nb;
    for (let k = 0; k < nb; k++) {
      const u = U((k + 0.5) * bw);
      // the shop window under an arched pediment, between white pilasters
      M.wallQuad(warm('glass'), e, u - bw / 2 + 0.75, u + bw / 2 - 0.75, 0.5, G1 - 1.5, 0.08);
      M.wallBox('darkGranite', e, u - bw / 2 + 0.7, u + bw / 2 - 0.7, -0.5, 0.5, 0.15, 0.04);
      arch(M, e, u, G1 - 1.55, G1 - 0.45, bw - 1.6, { mat: WHITE, depth: 0.22, off: 0.05, seg: 8, rise: 0.75 });
    }
    for (let k = 0; k <= nb; k++) {
      const u = U(Math.min(L - 0.35, Math.max(0.35, k * bw)));
      M.wallBox(WHITE, e, u - 0.35, u + 0.35, -0.5, G1 - 0.35, 0.35, 0);
    }
    // the six signs above the cornice: a red box and a white box with "Nalli" in red script
    const ns = 6, sw = Math.min(5.6, (L - 2) / ns);
    for (let k = 0; k < ns; k++) {
      const s = 1 + (k + 0.5) * ((L - 2) / ns), u = U(s);
      const dir = fromLeft(e, 1) > fromLeft(e, 0) ? 1 : -1;
      const ur = u - dir * (sw / 2 - 0.55), uw = u + dir * 0.55;
      M.wallBox('red@0.6', e, ur - 0.55, ur + 0.55, G1 + 0.15, G1 + 1.25, 0.25, 0.05);
      M.wallBox('white@0.55', e, Math.min(uw - 1.6, uw + 1.6), Math.max(uw - 1.6, uw + 1.6), G1 + 0.25, G1 + 1.15, 0.22, 0.05);
      S.text(e, uw, G1 + 0.3, 'Nalli', { h: 0.85, color: RED, font: SCRIPT, glow: 0.9, maxW: 3.0, off: 0.3 });
    }
    // the floors above: windows over bands of turquoise tiles
    floorsOf(M, e, 1.4, L - 1.4, 4.2);
    // a street lamp pair in front of the arcade
    for (const s of [L * 0.3, L * 0.7]) {
      const p = at(e, U(s), 2.3);
      M.G.post('black', p[0], p[1], -0.3, 4.6, 0.09, 0.07, 6);
      for (const d of [-0.5, 0.5]) {
        const q = at(e, U(s) + d, 2.3);
        M.G.box('lamp', q[0], 4.75, q[1], 0.32, 0.4, 0.32);
      }
    }
  }

  // ---------------------------------------------------------------- Usman Road: the centre bay and the porch
  {
    const e = east, L = e.len, U = (s: number) => fromLeft(e, s), uc = U(L / 2);
    // the corner pilasters rising to small pediments over the parapet
    for (const s of [1.4, L - 1.4]) {
      const u = U(s);
      M.wallBox(CREAM, e, u - 1.4, u + 1.4, 0, ROOF + PAR + 1.2, 0.5, 0);
      M.wallBox(WHITE, e, u - 1.55, u + 1.55, ROOF + PAR + 1.2, ROOF + PAR + 1.55, 0.65, 0);
    }
    // the tall recessed centre bay: glazing between white piers, an arched window at the top
    M.wallBox(WHITE, e, uc - 3.8, uc - 3.2, G1, ROOF + 0.6, 0.45, 0);
    M.wallBox(WHITE, e, uc + 3.2, uc + 3.8, G1, ROOF + 0.6, 0.45, 0);
    for (let f = 0; f < NF - 1; f++) {
      const y0 = G1 + f * FH;
      M.wallQuad(warm('glass'), e, uc - 3.1, uc + 3.1, y0 + 0.6, y0 + FH - 0.15, 0.06);
      M.wallBox(WHITE, e, uc - 3.2, uc + 3.2, y0 + 0.3, y0 + 0.6, 0.3, 0);
    }
    arch(M, e, uc, ROOF - FH - 0.2, ROOF + 0.9, 6.4, { mat: WHITE, depth: 0.35, off: 0, seg: 12 });
    arch(M, e, uc, ROOF - FH, ROOF + 0.5, 5.2, { mat: warm('glass'), depth: 0.05, off: 0.36, seg: 10 });
    // the windows either side of the bay, over turquoise tiles
    floorsOf(M, e, 3.2, uc - 4.2, 2.2);
    floorsOf(M, e, uc + 4.2, L - 3.2, 2.2);
    // the porch on white columns with the ribbed beige fascia and the red names
    const pd = 4.6, pw = 8.6, yP = 4.3;
    M.wallBox(WHITE, e, uc - pw / 2, uc + pw / 2, yP, yP + 0.35, pd, 0);
    M.wallBox('sand@0.4', e, uc - pw / 2, uc + pw / 2, yP + 0.35, yP + 2.5, 0.3, pd - 0.3);
    ribs(M, e, uc - pw / 2 + 0.1, uc + pw / 2 - 0.1, yP + 0.4, yP + 2.45, { mat: 'sand', step: 0.25, off: pd, depth: 0.04 });
    S.text(e, uc, yP + 1.45, 'Nalli', { h: 1.2, color: RED, font: SCRIPT, glow: 0.9, off: pd + 0.08 });
    S.text(e, uc + 0.9, yP + 1.2, '100', { h: 0.4, color: RED, glow: 0.8, off: pd + 0.08 });
    S.text(e, uc - 2.3, yP + 0.45, 'Nalli', { h: 0.75, color: RED, font: SCRIPT, glow: 0.85, off: pd + 0.08 });
    S.text(e, uc + 0.9, yP + 0.5, 'SILK SAREES', { h: 0.62, color: RED, glow: 0.85, maxW: 4.6, off: pd + 0.08 });
    ledRun(M, e, uc - pw / 2, uc + pw / 2, yP + 2.52, 'white@0.8', pd + 0.02, 0.07);
    for (const du of [-pw / 2 + 0.35, pw / 2 - 0.35]) {
      const p = at(e, uc + du, pd - 0.4);
      M.G.post(WHITE, p[0], p[1], 0.9, yP, 0.26, 0.26, 12);
      M.G.box(WHITE, p[0], yP - 0.15, p[1], 0.75, 0.3, 0.75, -Math.atan2(e.t[1], e.t[0]));
    }
    shopGlass(M, e, uc - pw / 2 + 0.8, uc + pw / 2 - 0.8, 0.9, yP - 0.2, { bay: 2.4, pier: WHITE, frame: 'steel', glass: warm('glass'), riser: 0.1 });
    steps(M, e, uc - pw / 2 + 0.2, uc + pw / 2 - 0.2, 0.9, { n: 6, tread: 0.36, mat: 'granite', rail: 'steel', rails: 2, off: pd - 2.0 });
    // the shop windows either side of the porch
    for (const [a, b] of [[2.8, uc - pw / 2 - 0.6], [uc + pw / 2 + 0.6, L - 2.8]] as [number, number][]) {
      const u0 = Math.min(a, b), u1 = Math.max(a, b);
      if (u1 - u0 > 2) shopGlass(M, e, u0, u1, 0.4, G1 - 0.6, { bay: 3.5, pier: WHITE, frame: 'steel', glass: warm('glass') });
    }
  }

  // ---------------------------------------------------------------- the other walls: windows, the roof heads
  for (const e of ringEdges(ring, 4)) {
    if (e.i === north.i || e.i === east.i) continue;
    for (let f = 0; f < NF; f += 1) for (let u = 3; u < e.len - 3; u += 6) M.wallQuad(warm('darkGlass'), e, u, u + 1.5, G1 + f * FH + 0.9, G1 + f * FH + 2.2, 0.05);
  }
  {
    const back = face(ring, S.dir('W'));
    for (const [e, s] of [[back, 5.5], [east, 5.5]] as [Edge, number][]) {
      const p = at(e, e.len / 2 + (e === back ? 2 : -3), -s);
      M.G.box(WHITE, p[0], ROOF + 1.6, p[1], 5.0, 3.2, 4.2, -Math.atan2(e.t[1], e.t[0]));
      M.G.box('concrete', p[0], ROOF + 3.3, p[1], 5.4, 0.2, 4.6, -Math.atan2(e.t[1], e.t[0]));
    }
    plant(M, ring.map((p) => p), ROOF, { density: 0.08, kinds: ['tank', 'tank', 'ahu'] });
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1126048195 under the point n10296863774: this is Nalli 100 at 100 North Usman Road, not the 1928 '
      + 'Nalli flagship at 9 Nageswaran Road. Six levels to 19.2 m (Google 2.5D); the arcade, the six Nalli signs, the tiled window '
      + 'bands, the centre bay and the porch with its Nalli 100 fascia are illustrated from April 2026 Street View.',
  };
}

/** Rows of windows over bands of turquoise tiles on the upper floors, from u0 to u1, bays about bay metres wide. */
function floorsOf(M: Shop['M'], e: Edge, u0: number, u1: number, bay: number) {
  if (u1 - u0 < 1.5) return;
  const n = Math.max(1, Math.round((u1 - u0) / bay)), w = (u1 - u0) / n;
  for (let f = 0; f < NF; f++) {
    const y0 = G1 + f * FH;
    for (let k = 0; k < n; k++) {
      const c = u0 + (k + 0.5) * w, hw = Math.min(1.1, w * 0.3);
      M.wallQuad('paintCyan', e, c - hw - 0.2, c + hw + 0.2, y0 + 0.3, y0 + 0.85, 0.06);
      M.wallQuad(warm('darkGlass'), e, c - hw, c + hw, y0 + 0.95, y0 + FH - 0.35, 0.06);
      M.wallBox('white', e, c - hw - 0.25, c + hw + 0.25, y0 + FH - 0.35, y0 + FH - 0.2, 0.25, 0.02);
    }
  }
  void tiles;
}
