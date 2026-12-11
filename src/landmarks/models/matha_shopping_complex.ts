// Matha Shopping Complex, on the Walajabad - Sunguvarchatram - Keelachery Road (SH120) at Sogandi, near
// Sunguvarchatram, at the far west of the metropolitan area: a long two-storey row of shops with an open corridor
// along its upper floor, cream walls and pilasters striped in maroon, beige, slate blue and yellow, red roundels on the
// parapet and a steel railing round the roof. Kanchipuram district directories list it under malls.
//
// MAPPED: OSM way w1391072850 ("Matha Shopping Complex", 2 levels, self suppression), 54.7 x 12 m. Frame: +z faces
// north-east to SH120 (the front), +x is the north-west end.
// MEASURED: Google Open Buildings 2.5D (2023, 1 m grid): p50 8.0 m, p80 9.5 m, max 11.0 m (the room on the roof).
// Drawn: a 0.6 m plinth with steps along the front, a 3.8 m ground floor and a 3.4 m first floor, the roof at 7.8 m
// with a 1.2 m parapet and a 1.0 m steel railing above it, and the roof room at the north-west end to 10.8 m.
// ILLUSTRATED (Google Street View, March 2026, from SH120): the shop bays with red-brown shutters and a few glazed
// fronts, generic lit shop boards (the real boards name the tenants), the upper corridor slab and its steel railing,
// the striped pilasters at the ends and between bays, the red roundels on the parapet, the roof room and railing; the
// forecourt with a parked car. No sign with the complex's own name was seen, so none is drawn.
// GUESSED: the back of the building, the stair and its place, the opening year.
// Sources: Google Street View (Mar 2026); streets.openalfa.in (Kanchipuram district: Matha Shopping Complex,
// Walajabad - Sunguvarchathiram - Keelachery Road, listed under malls); Google Open Buildings 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Modern, type Edge, type MKey, type V2, at, facade, mass, rect, ringEdges, subEdge, warm } from './_modern';
import { disc } from './_bazaar';

const PLINTH = 0.6, GF = 4.4, ROOF = 7.8, PAR = 1.2;
const STRIPES: MKey[] = ['paintMaroon', 'sand', 'boxBlue', 'paintYellow', 'sand', 'paintMaroon'];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2014);
  const ring = (kit.feature(lm, 'w1391072850')?.ring ?? kit.ringLocal(lm)) as V2[];
  if (ring.length < 3) return { group, notes: 'Matha Shopping Complex footprint (w1391072850) is not mapped.' };
  mass(M, ring, PLINTH, ROOF, { body: 'cream', parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  const es = ringEdges(ring, 1);
  const front = es.filter((e) => e.n[1] > 0.9).sort((a, b) => b.len - a.len)[0];
  const back = es.filter((e) => e.n[1] < -0.9).sort((a, b) => b.len - a.len)[0];
  const ends = es.filter((e) => Math.abs(e.n[0]) > 0.9);
  if (front) frontFace(M, front);
  if (back) {
    facade(M, subEdge(back, 1, back.len - 1), PLINTH, ROOF, { kind: 'punched', wall: 'cream', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.3, mode: 'home', floor: 3.6, bay: 4.5, win: [1.2, 1.2], sillH: 1.2 });
    for (let u = 3; u < back.len - 2; u += 9) stripe(M, back, u, 1.1, ROOF - 3.2, ROOF + PAR);
  }
  for (const e of ends) {
    stripe(M, e, e.len / 2, e.len - 1.2, GF - 1.4, GF + 0.6);
    stripe(M, e, e.len / 2, e.len - 1.2, ROOF - 0.4, ROOF + PAR);
  }
  // ---------------------------------------------------------------- the roof: railing all round, the room at the +x end
  const rail = M.unit('fin', 'darkSteel');
  for (const e of es) {
    const n = Math.max(1, Math.round(e.len / 2.5));
    for (let k = 0; k <= n; k++) { const p = at(e, (k * e.len) / n, -0.2); M.onWall(rail, p[0], ROOF + PAR, p[1], e.n, 0.05, 1.0, 0.05); }
    for (const h of [0.5, 1.0]) M.G.beam('darkSteel', [at(e, 0, -0.2)[0], ROOF + PAR + h, at(e, 0, -0.2)[1]], [at(e, e.len, -0.2)[0], ROOF + PAR + h, at(e, e.len, -0.2)[1]], 0.05, 0.05);
  }
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const room = rect(x1 - 7.5, z0 + 1.2, x1 - 1.2, z1 - 2.5);
  mass(M, room, ROOF, ROOF + 2.8, { body: 'cladding', parapet: 0.2, roof: 'concrete', coping: 'offwhite', base: ROOF - 0.2, facade: null });
  for (const e of ringEdges(room, 1)) if (e.n[1] > 0.9) { M.wallQuad(warm('darkGlass'), e, 1, 2.6, ROOF + 0.9, ROOF + 2.1, 0.05); M.wallQuad('bronze', e, 3.6, 4.6, ROOF, ROOF + 2.2, 0.05); }
  M.G.post('black', x1 - 9.5, z0 + 3, ROOF, ROOF + 1.6, 0.8, 0.8, 10);

  // ---------------------------------------------------------------- the forecourt: a parked car
  if (front) { const p = at(front, front.len * 0.45, 8.5); M.fleet.car('car', p[0], 0, p[1], -front.t[0], -front.t[1], 'darkSteel'); }

  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1391072850 at the Google 2.5D height (roof 7.8 m, parapet and railing to 10 m, the roof room 10.8 m); '
      + 'the shop bays, upper corridor, striped pilasters, roundels and railing are illustrated from March 2026 Street View, shop boards generic.',
  };
}

/** A pilaster of horizontal colour stripes on a wall at u, w wide, from y0 to y1. */
function stripe(M: Modern, e: Edge, u: number, w: number, y0: number, y1: number) {
  const n = STRIPES.length, h = (y1 - y0) / n;
  for (let k = 0; k < n; k++) M.wallBox(STRIPES[k], e, u - w / 2, u + w / 2, y0 + k * h, y0 + (k + 1) * h, 0.22);
}

/** The front: shop bays under boards, the upper corridor with its railing, striped pilasters, roundels, steps. */
function frontFace(M: Modern, e: Edge) {
  const L = e.len, bays = 12, bw = (L - 1.0) / bays;
  // the plinth and steps along the whole front
  M.wallBox('granite', e, 0, L, -0.6, PLINTH, 1.2);
  M.wallBox('darkGranite', e, 0, L, -0.6, PLINTH - 0.3, 1.6);
  // the upper corridor: a 1.6 m slab on the front with a steel railing, the upper shops behind it
  M.wallBox('offwhite', e, 0, L, GF - 0.25, GF + 0.05, 1.6);
  const post = M.unit('fin', 'steel');
  for (let u = 0.2; u < L; u += 1.0) { const p = at(e, u, 1.55); M.onWall(post, p[0], GF + 0.05, p[1], e.n, 0.04, 1.0, 0.04); }
  M.G.beam('steel', [at(e, 0, 1.55)[0], GF + 1.05, at(e, 0, 1.55)[1]], [at(e, L, 1.55)[0], GF + 1.05, at(e, L, 1.55)[1]], 0.06, 0.06);
  M.G.beam('steel', [at(e, 0, 1.55)[0], GF + 0.55, at(e, 0, 1.55)[1]], [at(e, L, 1.55)[0], GF + 0.55, at(e, L, 1.55)[1]], 0.04, 0.04);
  const shutterCols: MKey[] = ['hullRed', 'roofRed', 'hullRed', 'darkSteel'];
  const boards: MKey[] = ['white@0.9', 'paintYellow@0.8', 'red@0.8', 'paintBlue@0.8', 'sign', 'paintOrange@0.8', 'paintGreen@0.8'];
  for (let k = 0; k < bays; k++) {
    const u0 = 0.5 + k * bw + 0.25, u1 = 0.5 + (k + 1) * bw - 0.25;
    // ground floor: a shutter or a glazed shop, its board above
    if (k % 3 === 1) M.wallQuad(warm('glass'), e, u0, u1, PLINTH, GF - 1.2, 0.06);
    else {
      M.wallQuad(shutterCols[k % shutterCols.length], e, u0, u1, PLINTH, GF - 1.2, 0.06);
      const ribsK = M.unit('bar', 'darkSteel', false), c = at(e, (u0 + u1) / 2, 0.08);
      for (let y = PLINTH + 0.3; y < GF - 1.3; y += 0.3) M.onWall(ribsK, c[0], y, c[1], e.n, u1 - u0, 0.03, 0.02);
    }
    M.wallBox(boards[(k * 3) % boards.length], e, u0, u1, GF - 1.15, GF - 0.3, 0.12);
    // first floor: doors and windows off the corridor
    M.wallQuad(k % 2 ? warm('darkGlass') : 'bronze', e, u0 + 0.6, u0 + 1.6, GF + 0.05, GF + 2.3, 0.05);
    M.wallQuad(warm('darkGlass'), e, u1 - 1.8, u1 - 0.5, GF + 1.0, GF + 2.2, 0.05);
    if (k % 2 === 0) M.wallBox(boards[(k * 5 + 2) % boards.length], e, u0 + 0.3, u1 - 0.3, ROOF - 0.9, ROOF - 0.2, 0.1);
  }
  // the striped pilasters: at the ends and every three bays, at the corridor level and on the parapet
  for (let k = 0; k <= bays; k += 3) {
    const u = 0.5 + k * bw;
    stripe(M, e, u, 1.3, GF - 1.4, GF - 0.25);
    stripe(M, e, u, 1.4, ROOF - 1.4, ROOF + PAR + 0.5);
    M.wallBox('cream', e, u - 0.55, u + 0.55, PLINTH, GF - 1.15, 0.2);
  }
  // red roundels on the parapet between the pilasters
  for (let k = 0; k < bays; k += 3) disc(M, e, 0.5 + (k + 1.5) * bw, ROOF + PAR / 2 - 0.05, 0.42, 'red@0.5', 0.12, 14);
}
