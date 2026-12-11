// Dare House, Parry's Corner: the head office of EID Parry (now of the Murugappa Group), 234 NSC Bose Road, on the
// corner where NSC Bose Road meets Rajaji Salai (First Line Beach). Built in 1938 to 1940 in the Art Deco style to the
// designs of Ballardie, Thompson and Mathews of Calcutta, at a cost of Rs 12 lakhs, and named after William Dare, a
// partner of Parry & Co. from 1819 to 1838. An L of offices along both streets with a rounded corner at the junction:
// white and cream render with blue lines, tall pylons with stepped finials and flagpoles framing each front, pilasters
// between window bays, a set-back top floor under a projecting cornice, and the entrance in a granite portal lettered
// DARE HOUSE with the number 234. The roof carries a garden of potted trees and the lit blue PARRY'S sign (shown in
// plain letters; the logo is left out). In the forecourt stands the last of the six Esplanade boundary pillars, an
// obelisk about 15 ft high dated 1 January 1773. In use as offices in November 2026.
//
// MAPPED (OSM, read from the record at build time): the footprint w1076583951 (6 levels): its street faces give the
// south front on NSC Bose Road, the long east front on Rajaji Salai, the rounded corner (fitted with a circular fillet)
// and the north end; behind the 8 m deep south range the rest of the south block stands as two back blocks, and the
// courtyard garden lies behind the curve; the Esplanade boundary marker on its mapped point n9982798055.
// MEASURED: Google 2.5D 34.3 m; OSM building:levels 6, as the photos show (ground floor, four office floors and the
// set-back top floor; DT Next's "four-storeyed" is the 1938 description). The model's parapet is at 29.8 m, the
// pylons at 32.3 m and their finials reach about 36 m.
// ILLUSTRATED (Wikimedia Commons photos of 1 Oct 2018, 25 Feb 2008, 18 Dec 2021 at night, 29 Apr 2022, 12 Sep 2024 and
// 21 Jan 2025; satellite view): eight bays between the pylons on the south front, the bay and storey rhythm (bays
// 3.56 m, ground floor 6 m, floors 4.7 m), the curve's fins, the portal, the blue lines, the roof garden and the sign;
// the east front (no photo found) is given the south front's treatment; the depth of the ranges (the east range as
// deep as the mapped north end, 12.5 m, the south range 8 m from the satellite view); the back blocks' heights (28.4 and
// 21 m, read from the 2.5D map cell by cell, which also finds no building in the courtyard) and their windows; the
// courtyard planting; the boundary pillar's shape and finish.
// Sources: Wikipedia "Dare House"; DT Next 19 Aug 2017 ("To name a corner building"); DT Next 17 Jun 2018 ("The
// Esplanade Boundary Pillar"); Wikimedia Commons photographs listed above.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, Colonial, fillet, halfPlane, lathe8, norm, ringEdges, at } from './_colonial';
import { face, outer } from './_stores';
import { sign } from './_modern';
import { edgesOf, openings, parapet } from './_heritage';
import { rng } from './_towers';

const Y1 = 6.0, FH = 4.7, Y5 = Y1 + 4 * FH, YT = Y5 + 3.6, YP = YT + 1.2, YPY = YP + 2.4;
const BAY = 3.56, PYL = 5.35;
const W: MKey = 'white@0.45', CR: MKey = 'offwhite@0.45', BL: MKey = 'roofBlue';

function edge(a: V2, b: V2, out: V2, i = 0): Edge {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  const t: V2 = [dx / len, dz / len];
  let n: V2 = [t[1], -t[0]];
  if (n[0] * out[0] + n[1] * out[1] < 0) n = [-n[0], -n[1]];
  return { a, b, len, t, n, i };
}
const add = (p: V2, v: V2, k: number): V2 => [p[0] + v[0] * k, p[1] + v[1] * k];
function cross(p: V2, d: V2, q: V2, e: V2): V2 {
  const den = d[0] * e[1] - d[1] * e[0];
  const s = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / (den || 1e-9);
  return [p[0] + d[0] * s, p[1] + d[1] * s];
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Colonial(kit, lm, 1940, 0.45);
  const M = C.M, G = M.G, S = C.S;
  const rand = rng(234);
  const ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Dare House: no footprint mapped.' };

  // ---------------------------------------------------------------- the L of offices from the mapped street faces
  const eS = face(ring, C.dir(182)), eE = face(ring, C.dir(107)), eN = outer(ring, C.dir(18));
  // the south front runs from its west end A; the east front runs to its north end D
  const sDir = norm([eS.b[0] - eS.a[0], eS.b[1] - eS.a[1]]);
  const toE = C.dir(90);
  const sPos = sDir[0] * toE[0] + sDir[1] * toE[1] > 0;
  const A: V2 = sPos ? eS.a : eS.b, tS: V2 = sPos ? sDir : [-sDir[0], -sDir[1]];
  const eDir = norm([eE.b[0] - eE.a[0], eE.b[1] - eE.a[1]]);
  const toN = C.dir(0);
  const ePos = eDir[0] * toN[0] + eDir[1] * toN[1] > 0;
  const D: V2 = ePos ? eE.b : eE.a, tE: V2 = ePos ? eDir : [-eDir[0], -eDir[1]];
  const V = cross(A, tS, D, tE);                         // where the two fronts would meet without the curve
  const T = 7.7;
  const arc = fillet(add(V, tS, -10), V, add(V, tE, 10), T, 9);
  // arc runs from the south front's tangent point to the east front's
  const P0 = arc.pts[0], P1 = arc.pts[arc.pts.length - 1];
  // the east range is as deep as the mapped north end; the south front range is a thin 8 m one (the satellite view), the
  // rest of the south block standing behind it as the back blocks below
  const depthE = Math.max(10, Math.min(14, eN.len)), depthS = 8.0;
  const nS = eS.n, nE = eE.n;                            // outward normals of the fronts
  const A_in = add(A, nS, -depthS), D_in = add(D, nE, -depthE);
  const I = cross(A_in, tS, D_in, tE);
  const slab: V2[] = [A, ...arc.pts, D, D_in, I, A_in];

  const front = edge(A, P0, nS, 1), east = edge(P1, D, nE, 2);
  const L0 = front.len, L1 = east.len;

  // ---------------------------------------------------------------- body walls, floors, top floor and roof
  G.walls((a, b) => {
    // street faces lit at night, back faces plain
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    const d = Math.min(Math.abs((mx - A[0]) * nS[0] + (mz - A[1]) * nS[1]), Math.abs((mx - D[0]) * nE[0] + (mz - D[1]) * nE[1]));
    return d < 0.5 || Math.hypot(mx - arc.c[0], mz - arc.c[1]) > arc.r - 0.5 && Math.hypot(mx - arc.c[0], mz - arc.c[1]) < arc.r + 0.5 ? CR : 'offwhite';
  }, slab, -1.5, Y5);
  // the set-back top floor (1.4 m back from the street faces) and its parapet
  const radial = (p: V2) => norm([p[0] - arc.c[0], p[1] - arc.c[1]]);
  const top: V2[] = [add(A, nS, -1.4), ...arc.pts.map((p) => add(p, radial(p), -1.4)), add(D, nE, -1.4), D_in, I, A_in];
  G.walls('white', top, Y5, YT + 0.3);
  parapet(C.L, 'white', 'white', { outer: top, holes: [] }, YT + 0.3, 0.9, 0.3);
  G.cap('concrete', top, YT + 0.32, 1);
  G.cap('concrete', slab, Y5 + 0.02, 1);
  // the projecting cornice over the fourth floor, blue on its edge, round the street faces
  {
    const outerLine: V2[] = [add(A, nS, 0.9), ...arc.pts.map((p) => add(p, norm([p[0] - arc.c[0], p[1] - arc.c[1]]), 0.9)), add(D, nE, 0.9)];
    for (let i = 0; i + 1 < outerLine.length; i++) {
      const a = outerLine[i], b = outerLine[i + 1];
      const e = edge(a, b, i === 0 ? nS : i === outerLine.length - 2 ? nE : norm([(a[0] + b[0]) / 2 - arc.c[0], (a[1] + b[1]) / 2 - arc.c[1]]));
      const ia = add(a, e.n, -0.9), ib = add(b, e.n, -0.9);
      G.quad('white', [a[0], Y5 + 0.55, a[1]], [b[0], Y5 + 0.55, b[1]], [ib[0], Y5 + 0.55, ib[1]], [ia[0], Y5 + 0.55, ia[1]], [0, 1, 0]);
      G.quad('white', [a[0], Y5, a[1]], [b[0], Y5, b[1]], [ib[0], Y5, ib[1]], [ia[0], Y5, ia[1]], [0, -1, 0]);
      G.quad(W, [a[0], Y5, a[1]], [b[0], Y5, b[1]], [b[0], Y5 + 0.4, b[1]], [a[0], Y5 + 0.4, a[1]], [e.n[0], 0, e.n[1]]);
      G.quad(BL, [a[0], Y5 + 0.4, a[1]], [b[0], Y5 + 0.4, b[1]], [b[0], Y5 + 0.55, b[1]], [a[0], Y5 + 0.55, a[1]], [e.n[0], 0, e.n[1]]);
    }
  }

  // ---------------------------------------------------------------- the flat fronts: pylons, pilaster bays, windows
  const winLit = (): MKey => (rand() < 0.16 ? 'windowLit' : 'darkGlass');
  const pylon = (e: Edge, u0: number, u1: number, finial: boolean) => {
    const c = (u0 + u1) / 2;
    M.wallBox(W, e, u0, u1, -1.5, YPY, 4.45, -4.0);
    // the stair windows up the pylon, framed in blue, and blue lines down both edges
    for (let f = 0; f < 6; f++) {
      const y = f === 0 ? 2.2 : Y1 + (f - 1) * FH + 1.4;
      M.wallQuad(winLit(), e, c - 0.5, c + 0.5, y, y + 1.6, 0.47);
      M.wallBox(BL, e, c - 0.62, c + 0.62, y - 0.12, y, 0.5, 0);
      M.wallBox(BL, e, c - 0.62, c + 0.62, y + 1.6, y + 1.72, 0.5, 0);
    }
    for (const s of [u0 + 0.35, u1 - 0.35]) M.wallBox(BL, e, s - 0.06, s + 0.06, Y1, YP, 0.5, 0);
    M.wallQuad('darkGlass', e, c - 1.1, c - 0.5, YP - 0.2, YP + 1.0, 0.47);
    M.wallQuad('darkGlass', e, c + 0.5, c + 1.1, YP - 0.2, YP + 1.0, 0.47);
    M.wallBox(BL, e, u0 - 0.05, u1 + 0.05, YPY - 0.3, YPY, 0.55, 0);
    // the cap of the pylon, then the stepped streamline finial and a flagpole
    const p = at(e, c, -1.8);
    G.box('white', p[0], YPY + 0.15, p[1], u1 - u0 + 0.3, 0.3, 4.75, Math.atan2(-e.t[1], e.t[0]));
    if (finial) {
      const fin = lathe8([[0.001, 0], [0.62, 0], [0.62, 0.32], [0.42, 0.36], [0.56, 0.48], [0.56, 0.78], [0.4, 0.82], [0.5, 0.94], [0.5, 1.22], [0.36, 1.26],
        [0.43, 1.38], [0.43, 1.62], [0.3, 1.66], [0.3, 2.05], [0.18, 2.25], [0.001, 2.32]], 10);
      fin.scale(1.25, 1.55, 1.25).translate(p[0], YPY + 0.3, p[1]);
      G.add('white@0.5', fin);
      fin.dispose();
      G.post('steel', p[0] - e.n[0] * 0.9, p[1] - e.n[1] * 0.9, YPY + 0.3, YPY + 6.5, 0.05, 0.04, 6);
    }
  };
  const bays = (e: Edge, u0: number, u1: number, portal: [number, number] | null) => {
    const n = Math.max(1, Math.round((u1 - u0) / BAY)), bw = (u1 - u0) / n;
    for (let i = 0; i <= n; i++) {
      const u = u0 + i * bw;
      M.wallBox(W, e, u - 0.3, u + 0.3, Y1, Y5, 0.5, 0);          // pilasters
    }
    for (let i = 0; i < n; i++) {
      const a = u0 + i * bw + 0.3, b = a + bw - 0.6, m = (a + b) / 2;
      for (let f = 0; f < 4; f++) {
        const y = Y1 + f * FH;
        M.wallBox(CR, e, a, b, y, y + 1.0, 0.14, 0);              // spandrel panel
        M.wallQuad(winLit(), e, m - 0.95, m + 0.95, y + 1.25, y + 3.75, 0.04);
        M.wallBox('white', e, m - 1.05, m + 1.05, y + 1.1, y + 1.25, 0.2, 0);
        M.wallBox('steel', e, m - 0.03, m + 0.03, y + 1.25, y + 3.75, 0.08, 0.02);
      }
      // ground floor: wide blue-framed windows, unless the portal stands here
      const g0 = a + 0.15, g1 = b - 0.15;
      if (portal && g1 > portal[0] && g0 < portal[1]) continue;
      M.wallQuad('glassBlue', e, g0, g1, 1.1, 4.4, 0.04);
      M.wallBox(BL, e, g0 - 0.08, g1 + 0.08, 4.4, 4.55, 0.1, 0);
      M.wallBox(BL, e, g0 - 0.08, g1 + 0.08, 0.95, 1.1, 0.1, 0);
      for (let k = 1; k < 3; k++) M.wallBox(BL, e, g0 + ((g1 - g0) * k) / 3 - 0.04, g0 + ((g1 - g0) * k) / 3 + 0.04, 1.1, 4.4, 0.08, 0);
    }
    // the white fascia over the ground floor with its blue line
    M.wallBox(W, e, u0, u1, Y1 - 1.1, Y1, 0.35, 0);
    M.wallBox(BL, e, u0, u1, Y1 - 1.1, Y1 - 0.98, 0.37, 0);
    // the top floor's band of windows behind the cornice (on the set-back wall, 1.4 m back)
    const n2 = Math.max(1, Math.round((u1 - u0) / 1.8));
    for (let i = 0; i < n2; i++) {
      const a = u0 + ((i + 0.12) * (u1 - u0)) / n2, b = u0 + ((i + 0.88) * (u1 - u0)) / n2;
      M.wallQuad(winLit(), e, a, b, Y5 + 0.9, Y5 + 2.9, -1.36);
    }
    M.wallBox(BL, e, u0, u1, YP - 0.25, YP - 0.1, 0.06, -1.4);
  };

  // south front: west pylon, eight bays, the portal in the middle two, east pylon at the start of the curve
  const pw = Math.min(PYL, L0 * 0.14);
  const sb0 = pw, sb1 = L0 - pw;
  const mid = (sb0 + sb1) / 2, bayS = (sb1 - sb0) / Math.max(1, Math.round((sb1 - sb0) / BAY));
  const portal: [number, number] = [mid - bayS * 0.95, mid + bayS * 0.95];
  pylon(front, 0, pw, true);
  bays(front, sb0, sb1, portal);
  pylon(front, sb1, L0, true);
  // east front: pylon at the end of the curve, the bays, pylon at the north end
  pylon(east, 0, pw, true);
  bays(east, pw, L1 - pw, null);
  pylon(east, L1 - pw, L1, true);

  // ---------------------------------------------------------------- the portal: granite, DARE HOUSE, 234, steps
  {
    const [u0, u1] = portal, yTop = Y1 + 1.2;
    M.wallBox('granite@0.3', front, u0, u1, -1.5, yTop, 0.75, 0);
    M.wallBox('darkGranite', front, mid - 1.6, mid + 1.6, 0, 4.6, 0.06, 0.75);
    M.wallQuad('windowLit', front, mid - 1.3, mid + 1.3, 0.2, 4.2, 0.82);
    // the fluted stone band carrying the name
    for (let u = u0 + 0.2; u < u1 - 0.1; u += 0.32) M.wallBox('granite', front, u, u + 0.14, yTop - 1.25, yTop - 0.15, 0.06, 0.75);
    M.wallBox('stone', front, mid - 2.4, mid + 2.4, yTop - 1.3, yTop - 0.1, 0.1, 0.75);
    const c = at(front, mid, 0.86);
    sign(M, 'DARE HOUSE', { at: c, y: yTop - 1.05, n: front.n, h: 0.62, depth: 0.08, mat: 'black' });
    sign(M, '234', { at: at(front, u1 - 0.9, 0.82), y: 2.4, n: front.n, h: 0.42, depth: 0.06, mat: 'black' });
    for (let k = 0; k < 3; k++) M.wallBox('granite', front, mid - 2.3 + k * 0.15, mid + 2.3 - k * 0.15, -0.6, 0.15 * (k + 1), 0.75 + 0.95 - k * 0.32, 0);
  }

  // ---------------------------------------------------------------- the rounded corner: fins, windows, blue lines
  {
    const pts = arc.pts;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1];
      const e = edge(a, b, norm([(a[0] + b[0]) / 2 - arc.c[0], (a[1] + b[1]) / 2 - arc.c[1]]));
      M.wallBox(W, e, -0.12, 0.12, Y1 - 1.1, YP, 0.45, 0);        // a fin at every facet joint
      for (let f = 0; f < 4; f++) {
        const y = Y1 + f * FH;
        M.wallQuad(winLit(), e, 0.25, e.len - 0.25, y + 0.9, y + 4.1, 0.04);
        M.wallBox(CR, e, 0.12, e.len - 0.12, y, y + 0.85, 0.12, 0);
      }
      M.wallQuad('glassBlue', e, 0.25, e.len - 0.25, 1.1, 4.4, 0.04);
      M.wallBox(W, e, 0, e.len, Y1 - 1.1, Y1, 0.35, 0);
      // the curve rises flush to the parapet, banded with three blue lines over the top-floor windows
      M.wallQuad(W, e, 0, e.len, Y5, YP, 0.02);
      M.wallQuad(winLit(), e, 0.25, e.len - 0.25, Y5 + 0.9, Y5 + 2.7, 0.05);
      for (const y of [Y5 + 0.45, YT - 0.45, YP - 0.2]) M.wallBox(BL, e, 0, e.len, y, y + 0.14, 0.1, 0.02);
    }
    // close the top of the curve between the flush wall and the set-back top floor
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1];
      const ia = add(a, radial(a), -1.4), ib = add(b, radial(b), -1.4);
      G.quad('concrete', [a[0], YP, a[1]], [b[0], YP, b[1]], [ib[0], YP, ib[1]], [ia[0], YP, ia[1]], [0, 1, 0]);
    }
  }

  // ---------------------------------------------------------------- back faces of the L and the north end
  {
    const street = (e: { a: V2; b: V2 }) => {
      const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
      return Math.abs((m[0] - A[0]) * nS[0] + (m[1] - A[1]) * nS[1]) < 0.5 || Math.abs((m[0] - D[0]) * nE[0] + (m[1] - D[1]) * nE[1]) < 0.5
        || Math.abs(Math.hypot(m[0] - arc.c[0], m[1] - arc.c[1]) - arc.r) < 0.5;
    };
    const back = edgesOf(slab).filter((e) => e.len > 2.5 && !street(e));
    for (let f = 0; f < 5; f++) openings(C.P, rand, back, { y: (f === 0 ? 1.4 : Y1 + (f - 1) * FH + 1.2), h: 2.4, w: 1.6, bay: 3.4, lit: 0.12, frame: 'white', fw: 0.12, minLen: 3 });
  }

  // ---------------------------------------------------------------- the roof: garden, plant rooms, the PARRY'S sign
  {
    const shrub = M.custom('dareShrub', 'green', () => new THREE.IcosahedronGeometry(1, 0).scale(1, 0.85, 1).toNonIndexed());
    const pot = M.custom('darePot', 'terracotta', () => new THREE.CylinderGeometry(0.42, 0.32, 0.7, 6).translate(0, 0.35, 0).toNonIndexed());
    const plant = (p: V2, r: number) => {
      M.put(pot, p[0], YP - 0.9, p[1], 0, r, 1, r);
      M.put(shrub, p[0], YP - 0.9 + 0.7 + r * 0.8, p[1], rand() * 6, r, r, r);
    };
    for (let u = 3.0; u < L0 - 3; u += 2.6) plant(at(front, u, -2.6), 0.8 + rand() * 0.6);
    for (let u = 3.0; u < L1 - 3; u += 2.8) plant(at(east, u, -2.6), 0.8 + rand() * 0.6);
    // a lift and stair head on the east wing and a water tank room on the south wing
    const h1 = at(east, L1 * 0.55, -7.0), h2 = at(front, L0 * 0.3, -8.0);
    G.box('offwhite', h1[0], YP - 0.9 + 1.8, h1[1], 6, 3.6, 5, Math.atan2(-east.t[1], east.t[0]));
    G.box('offwhite', h2[0], YP - 0.9 + 1.4, h2[1], 5, 2.8, 4, Math.atan2(-front.t[1], front.t[0]));
    // the sign: PARRY'S in blue letters on a steel frame, set back over the middle of the south front, lit blue at night
    const sc = at(front, mid, -3.2), yS = YP + 1.0;
    const yaw = Math.atan2(-front.t[1], front.t[0]);
    for (const k of [-5.4, -1.8, 1.8, 5.4]) {
      const p = at(front, mid + k, -3.7);
      G.post('darkSteel', p[0], p[1], YT + 0.3, yS + 2.0, 0.1, 0.1, 4);
    }
    for (const y of [yS - 0.1, yS + 1.2]) G.box('darkSteel', sc[0] - front.n[0] * 0.5, y, sc[1] - front.n[1] * 0.5, 13.5, 0.12, 0.12, yaw);
    sign(M, "PARRY'S", { at: sc, y: yS, n: front.n, h: 2.3, depth: 0.3, mat: 'seatBlue@1.1' });
  }

  // ---------------------------------------------------------------- the back block and the courtyard garden
  {
    let rest = halfPlane(ring, A_in, [-nS[0], -nS[1]]);
    rest = rest.length ? halfPlane(rest, D_in, [-nE[0], -nE[1]]) : [];
    if (rest.length >= 3) {
      // behind the front range the south block stays tall (Google 2.5D: 28 to 33 m, 16 to 28 m at its back) up to the
      // courtyard behind the curve, where the 2.5D map finds no building and the satellite view a garden (split lines in
      // the model frame, read from both)
      const zc = -8.0, xb = -6.0;
      const blk = halfPlane(rest, [0, zc], [0, -1]);
      const parts: [V2[], number][] = blk.length >= 3 ? [[halfPlane(blk, [xb, 0], [-1, 0]), YT], [halfPlane(blk, [xb, 0], [1, 0]), 21.0]] : [];
      for (const [b, h] of parts) {
        if (b.length < 3) continue;
        G.walls('offwhite', b, -1.5, h);
        G.cap('concrete', b, h, 1);
        for (const e of ringEdges(b)) {
          if (e.len < 2) continue;
          M.wallBox('white', e, 0, e.len, h, h + 0.9, 0.15, -0.15);
          for (let y = Y1; y < h - 1; y += FH) M.wallBox('white', e, 0, e.len, y - 0.12, y + 0.12, 0.12, 0);
        }
        for (let y = 1.4; y < h - 2.5; y += y < Y1 ? Y1 - 0.2 : FH) openings(C.P, rand, edgesOf(b), { y, h: 2.4, w: 1.5, bay: 3.4, lit: 0.12, minLen: 2.5 });
      }
      const gdn = halfPlane(rest, [0, zc], [0, 1]);
      if (gdn.length >= 3) {
        const cx = gdn.reduce((s, p) => s + p[0], 0) / gdn.length, cz = gdn.reduce((s, p) => s + p[1], 0) / gdn.length;
        S.grove.tree(cx, cz, 3.2, 7.5).tree(cx + 3.5, cz + 3.0, 2.4, 6).palm(cx - 3.0, cz + 2.5, 9);
      }
    }
  }

  // ---------------------------------------------------------------- the forecourt: hedges and the boundary pillar
  {
    for (const [u0, u1] of [[2.0, portal[0] - 1.2], [portal[1] + 1.2, L0 - 1.0]] as [number, number][]) {
      if (u1 - u0 < 1) continue;
      const a = at(front, u0, 2.2), b = at(front, u1, 2.2);
      const c: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const yaw = Math.atan2(-front.t[1], front.t[0]);
      G.box('stone', c[0], 0.2, c[1], u1 - u0, 1.4, 1.2, yaw);
      G.box('green', c[0], 1.1, c[1], u1 - u0 - 0.1, 0.6, 1.0, yaw);
    }
    const mk = kit.features(lm, 'monument').find((f) => f.pt);
    if (mk?.pt) {
      const [x, z] = mk.pt, y = kit.groundAt(lm, x, z);
      G.box('granite', x, y - 0.5, z, 1.5, 1.4, 1.5);
      G.box('offwhite', x, y + 0.75, z, 1.0, 1.1, 1.0);
      G.box('offwhite', x, y + 1.36, z, 1.15, 0.12, 1.15);
      const ob = new THREE.CylinderGeometry(0.2, 0.36, 2.9, 4, 1).rotateY(Math.PI / 4).translate(x, y + 1.42 + 1.45, z);
      G.add('offwhite', ob);
      ob.dispose();
      const py = new THREE.ConeGeometry(0.2, 0.35, 4).rotateY(Math.PI / 4).translate(x, y + 4.37 + 0.17, z);
      G.add('offwhite', py);
      py.dispose();
    }
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'The L of offices, its rounded corner and the north end follow the OSM footprint w1076583951 (6 levels, as the '
      + 'photos show; parapet 29.8 m and pylons 32.3 m against the 34.3 m 2.5D height); the Esplanade boundary pillar stands '
      + 'on its mapped point. Bays, pylons, the portal, the blue lines, the roof garden and the PARRY\'S sign are illustrated '
      + 'from dated photos (2008 to 2025); the back blocks follow the 2.5D heights; the east front and the pillar\'s finish are guesses. Floodlit at '
      + 'night with the sign lit blue.',
  };
}
