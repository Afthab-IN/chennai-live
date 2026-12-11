// Mayajaal Multiplex, 34 East Coast Road, Kanathur: the entertainment complex of Mayajaal Entertainment (incorporated
// 1997) whose E-Joy centre opened in 2001 as India's first six-theatre cineplex, developed by the Pentamedia group; it
// has grown to 16 screens and about 2,600 seats on a 27-acre campus with a mall and food courts round a domed atrium, a
// bowling alley and games arcade, a sports complex (2003) and a 40-room resort (2005). Open in November 2026, with an
// extensive renovation (laser projection, recliners, a new food court) reported in September 2026.
//
// MAPPED: the record sits on the OSM building w634676936 (7,510 m2, 23 corners) under the cinema point n415874078,
// which is the multiplex block itself in the satellite view; its east side faces the car park and the ECR.
// MEASURED: Google Open Buildings 2.5D 11.75 m mean (1,673 px), so most of the block is two to three storeys.
// ILLUSTRATED (visitors' photos of the entrance, Sep 2021 by day and later by night, and of the atrium, Nov 2019;
// satellite imagery 2026, its roofs matched to the outline by eye, so within a few metres): the ribbed white dome over
// the round atrium, with its lantern; the red-tiled hipped roof over the north wing by the bowling alley, the grey
// pyramid roofs over two blocks and the white flat roofs of the rest; the grand flight of red granite steps up to the
// first-floor entrance on the east side, with the granite water wall in the middle and red side walls; the sweeping
// canopy with its navy fascia and MAYAJAAL in gold letters standing on it (the logo's own letter shapes are drawn as
// plain capitals); the blue glass wall beside the entrance.
// GUESSED: the heights of the individual roofs; the dome's size and place (from the satellite view); the back walls.
// Sources: mayajaal.com about page (1997, E-Joy 2001, 16 screens, 2,600 seats, 27 acres, resort); Wikipedia "Mayajaal"
// (sports complex 2003, resort 2005, mall 2006); madrasi.info (first six-theatre cineplex, Pentamedia); Live Chennai
// 30 Sep 2026 (the renovation); visitors' photos on Google Maps.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type Modern, type V2, type V3, at, bboxOf, clip, inset, mass, plant, ringEdges, sign, skylight, warm } from './_modern';
import { face, fromLeft, hipRoof } from './_stores';
import { Cine, ribDome } from './_cinema';

const BASE = 9.0;
/** the dome over the atrium, placed from the satellite view (model frame) */
const DOME: V2 = [7, -14], DOME_R = 14.5;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 2001), S = C.S, M = C.M;
  let ring = S.ring('w634676936');
  if (ring.length < 3) ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Mayajaal: no footprint mapped.' };

  // ---------------------------------------------------------------- the podium and the roof zones
  mass(M, ring, 0, BASE, { body: 'offwhite', parapet: 0.8, roof: 'concrete', coping: 'white', facade: null });
  const box = (x0: number, z0: number, x1: number, z1: number) => clip(clip(clip(clip(ring, 0, x0, true), 0, x1, false), 1, z0, true), 1, z1, false);
  // west blocks: white flat roofs a storey higher
  const west = box(-60, -60, -21, 20);
  if (west.length >= 3) mass(M, west, BASE, 11.75, { body: 'offwhite', parapet: 0.7, roof: 'white', coping: 'white', facade: null, base: BASE - 0.2 });
  // the middle-south block: a light flat roof
  const light = box(-8, 2, 24, 28);
  if (light.length >= 3) mass(M, light, BASE, 11.75, { body: 'offwhite', parapet: 0.6, roof: 'white', coping: 'white', facade: null, base: BASE - 0.2 });
  // the north wing by the bowling alley: a red-tiled hipped roof
  {
    const n = box(-12, -60, 32, -31);
    if (n.length >= 3) {
      mass(M, n, BASE, 10.2, { body: 'offwhite', parapet: 0, noRoof: true, facade: null, base: BASE - 0.2 });
      const b = bboxOf(n);
      hipRoof(M, [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2], [1, 0], b.x1 - b.x0 + 0.8, b.z1 - b.z0 + 0.8, 10.2, 3.2, 'roofRed');
    }
  }
  // two blocks under grey pyramid roofs
  for (const [x0, z0, x1, z1, y] of [[-30, -9, -7, 14, BASE], [18, -11, 46, 17, 10.5]] as [number, number, number, number, number][]) {
    const p = box(x0, z0, x1, z1);
    if (p.length < 3) continue;
    if (y > BASE) mass(M, p, BASE, y, { body: 'offwhite', parapet: 0, noRoof: true, facade: null, base: BASE - 0.2 });
    skylight(M, inset(p, -0.3), y, { kind: 'pyramid', glass: 'steel', frame: 'darkSteel', kerb: 0.3, kerbMat: 'offwhite', rise: 4.2 });
  }
  // the dome over the round atrium, on a glazed drum
  {
    const seg = 28;
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
      const P = (t: number, y: number): V3 => [DOME[0] + Math.cos(t) * DOME_R, y, DOME[1] + Math.sin(t) * DOME_R];
      M.G.quad(i % 2 ? warm('glass') : 'glass@0.5', P(a, BASE + 0.4), P(b, BASE + 0.4), P(b, BASE + 2.4), P(a, BASE + 2.4), [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)]);
    }
    M.G.post('white', DOME[0], DOME[1], BASE - 0.2, BASE + 0.4, DOME_R + 0.4, DOME_R + 0.4, seg);
    M.G.post('white', DOME[0], DOME[1], BASE + 2.4, BASE + 3.0, DOME_R + 0.3, DOME_R + 0.3, seg);
    ribDome(M, DOME, DOME_R, BASE + 3.0, 6.4, { mat: 'white', rib: 'offwhite', ribs: 20, seg, lantern: 2.0, lanternMat: 'glass@0.6' });
  }
  plant(M, inset(west, 2.5), 11.75, { density: 0.3, kinds: ['ahu', 'chiller'] });
  plant(M, clip(inset(ring, 4), 1, 26, true), BASE, { density: 0.25, kinds: ['ahu', 'chiller', 'tank'], avoid: [[DOME, DOME_R + 3]] });

  // ---------------------------------------------------------------- the entrance on the east side
  const E = face(ring, S.dir('E'), 15);
  {
    const L = E.len, U = (s: number) => fromLeft(E, s);
    const s0 = L / 2 - 10, s1 = L / 2 + 10, [a, b] = [Math.min(U(s0), U(s1)), Math.max(U(s0), U(s1))];
    const floor = 5.6, n = 13, tread = 0.5, run = n * tread;
    // the entrance doors at first-floor level, the glass over them
    M.wallQuad(warm('glass'), E, a + 1.5, b - 1.5, floor, BASE - 0.4, 0.05);
    for (let u = a + 3; u < b - 2; u += 2.5) M.wallBox('darkSteel', E, u - 0.06, u + 0.06, floor, BASE - 0.4, 0.1, 0.05);
    // the landing and the grand stair of red granite
    M.wallBox('terracotta', E, a, b, -1.5, floor, 3.0, 0);
    for (let k = 0; k < n; k++) M.wallBox(k % 2 ? 'terracotta' : 'red', E, a + 0.6, b - 0.6, -1.5, ((k + 1) * floor) / n, 3.0 + (n - k) * tread, 0);
    // the red side walls sloping down with the stair, and the granite water wall in the middle
    for (const [u0, u1] of [[a - 0.6, a + 0.6], [b - 0.6, b + 0.6]] as [number, number][]) sideWall(M, E, u0, u1, floor + 1.0, 3.0, 3.0 + run + 0.6);
    const um = (a + b) / 2;
    M.wallBox('granite', E, um - 2.2, um + 2.2, -1.5, floor + 2.6, 3.0 + run * 0.55, 0);
    M.wallBox('water@0.4', E, um - 1.9, um + 1.9, floor * 0.6, floor + 2.4, 0.05, 3.0 + run * 0.55);
    // the sweeping canopy with its navy fascia, MAYAJAAL in gold standing on it
    canopySweep(M, E, a - 2, b + 2, BASE + 0.2, 4.2);
    const p = at(E, um, 4.0);
    sign(M, 'MAYAJAAL', { at: p, y: BASE + 1.15, n: E.n, h: 2.3, depth: 0.35, mat: 'gold@0.85', spacing: 1.1, maxW: b - a + 3 });
  }
  // the blue glass wall on the edges beside the entrance
  for (const e of ringEdges(ring, 6)) {
    if (e.i === E.i) continue;
    const c = e.n[0] * S.dir('E')[0] + e.n[1] * S.dir('E')[1];
    if (c < 0.5) continue;
    M.wallQuad(warm('glassBlue'), e, 0.6, e.len - 0.6, 1.0, BASE - 0.6, 0.05);
    const fin = M.unit('fin', 'steel');
    for (let u = 0.6; u < e.len - 0.5; u += 2.4) { const q = at(e, u, 0.05); M.onWall(fin, q[0], 1.0, q[1], e.n, 0.1, BASE - 1.6, 0.15); }
  }
  // the other walls: bands of shop and food-court glazing on the ground floor, a few windows above
  for (const e of ringEdges(ring, 6)) {
    if (e.n[0] * S.dir('E')[0] + e.n[1] * S.dir('E')[1] > 0.5) continue;
    for (let u = 2; u < e.len - 4; u += 7) M.wallQuad(M.rand() < 0.5 ? warm('darkGlass') : 'darkGlass', e, u, u + 4, 0.6, 3.4, 0.04);
    for (let u = 4; u < e.len - 3; u += 9) M.wallQuad('darkGlass', e, u, u + 1.6, 6.0, 7.2, 0.04);
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w634676936 under the cinema point n415874078 at the measured 11.75 m mean (Google 2.5D). The dome '
      + 'over the atrium, the tiled and pyramid roofs, the grand red stair with MAYAJAAL in gold on its canopy and the blue '
      + 'glass wall are illustrated from visitors\' photos and satellite imagery (the roofs placed by eye, within a few metres).',
  };
}

/** A red side wall of the grand stair: full height at the landing, sloping down to the foot of the flight. */
function sideWall(M: Modern, e: Edge, u0: number, u1: number, yTop: number, dTop: number, dFoot: number) {
  const P = (u: number, d: number, y: number): V3 => { const p = at(e, u, d); return [p[0], y, p[1]]; };
  for (const [u, s] of [[u0, -1], [u1, 1]] as [number, number][]) {
    M.G.quad('red', P(u, 0, -0.5), P(u, dFoot, -0.5), P(u, dFoot, 1.0), P(u, dTop, yTop), [e.t[0] * s, 0, e.t[1] * s]);
    M.G.triF('red', P(u, 0, -0.5), P(u, dTop, yTop), P(u, 0, yTop), [e.t[0] * s, 0, e.t[1] * s]);
  }
  M.G.quad('red', P(u0, dTop, yTop), P(u1, dTop, yTop), P(u1, dFoot, 1.0), P(u0, dFoot, 1.0), [e.n[0], 1, e.n[1]]);
  M.G.quad('red', P(u0, dFoot, -0.5), P(u1, dFoot, -0.5), P(u1, dFoot, 1.0), P(u0, dFoot, 1.0), [e.n[0], 0, e.n[1]]);
}

/** The entrance canopy: a slab sweeping out in a shallow curve, its navy fascia and white soffit, lit from below. */
function canopySweep(M: Modern, e: Edge, u0: number, u1: number, y: number, depth: number) {
  const n = 8, t = 0.9;
  const P = (u: number, d: number, yy: number): V3 => { const p = at(e, u, d); return [p[0], yy, p[1]]; };
  const dAt = (k: number) => depth * (0.55 + 0.45 * Math.sin((Math.PI * k) / n));
  for (let k = 0; k < n; k++) {
    const ua = u0 + ((u1 - u0) * k) / n, ub = u0 + ((u1 - u0) * (k + 1)) / n, da = dAt(k), db = dAt(k + 1);
    M.G.quad('white', P(ua, 0, y), P(ub, 0, y), P(ub, db, y), P(ua, da, y), [0, 1, 0]);
    M.G.quad('white@0.35', P(ua, 0, y - t), P(ub, 0, y - t), P(ub, db, y - t), P(ua, da, y - t), [0, -1, 0]);
    M.G.quad('boxBlue', P(ua, da, y - t), P(ub, db, y - t), P(ub, db, y + 0.05), P(ua, da, y + 0.05), [e.n[0], 0, e.n[1]]);
  }
  const lamp = M.unit('box', 'lamp', false);
  for (let u = u0 + 1.5; u < u1 - 1; u += 2.5) { const p = at(e, u, depth * 0.45); M.put(lamp, p[0], y - t - 0.07, p[1], 0, 0.35, 0.06, 0.35); }
}
