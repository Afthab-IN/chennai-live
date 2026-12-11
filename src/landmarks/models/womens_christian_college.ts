// Women's Christian College, College Road, Nungambakkam: founded in 1915 by a union of Protestant missions, on the
// Doveton House estate by the Cooum. Doveton House, a three-storey garden house built about 1798 (attributed to Benjamin
// Roebuck), is its administrative wing: an "elephant portico" on its front, tall enough for an elephant with a howdah, and
// a half-moon bow with steps towards the river at the back. The college chapel (1923) stands at the centre of the campus.
//
// MAPPED (read from the record at build time): the site w28152150 (no terrain grid, so every part stands on the terrain
// heights its features carry); Doveton House w354293483 (13.2 m in the 2.5D); the chapel, the Google footprint
// off5f7571-c173-4f (7.0 m) at the campus's centre; the quadrangle r5293001 round its courts (12.6 m); every other OSM
// building and satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023); the Cooum
// (r12669711) is the tiles' water.
// TRACED (Esri World Imagery, as compass offsets from Doveton House's centroid): the half-moon bow on the house's north
// side, its porch on the south front and the half-round lawn in front of it; the red tiled building in the quadrangle's
// court; the main gate on College Road where the mapped drive w701546618 meets the outline.
// ILLUSTRATED: Doveton House's order of columns, its colours (white, as the roof terraces show; the walls are not read
// from a photograph), the bow's colonnade and the porch's columns; the chapel's apse, bell-cote and cross; storeys and
// window rhythms of the other blocks; the gate's form and its board.
// Facts: wcc.edu.in "About us" (Doveton House, about 1798, three storeys, Benjamin Roebuck, the administrative wing); DT
// Next, "How Doveton House grew from prison for royals to stately home of WCC" (the elephant portico, the river); the
// College Handbook (the chapel, 1923, at the centre of the campus). Sources: OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, centreOf, colSite, finish, flagpole, gateAt, oldBlock, plantTrees, restBlocks, ringArea, ringEdges, seat, wallAround, at, inset } from './_citycol';
import { hipRect, pyramid } from './_colleges';
import { axes } from './_campus';
import { rail } from './_univ';

const ID = { DOVETON: 'w354293483', CHAPEL: 'off5f7571-c173-4f', QUAD: 'r5293001' };
/** traced [east, north] offsets from Doveton House's centroid: the bow's centre, the porch, the half-round lawn */
const BOW: [number, number] = [-1.5, 16];
const PORCH: [number, number] = [2, -8];
const LAWN: [number, number] = [2, -22];
/** the gate on College Road (from the record's origin) */
const GATE: [number, number] = [59, -172];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1915);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  // ================================================================ Doveton House
  const dh = S.ringOf(ID.DOVETON);
  if (dh) {
    S.done.add(ID.DOVETON);
    const c = centreOf(dh), h = S.hOf(S.feat(ID.DOVETON), 13.2);
    const res = oldBlock(S.C, dh, { wall: 'white@0.4', trim: 'cream@0.4', floors: 3, top: h, roof: 'flat', parapet: 1.0, parapetMat: 'white', win: 'tall', bay: 3.0, lit: 0.35, frames: true });
    const y0 = res.y0, eav = res.eaves, fh = (eav - y0 - 0.6) / 3;
    // the half-moon bow towards the river: a curved wall, a giant colonnade round it, a terrace with a balustrade
    const bc = F.off(c, BOW[0], BOW[1]), R = 10.5, nC = 13;
    const half: V2[] = [];
    for (let k = 0; k <= 16; k++) { const a = Math.PI * (k / 16); const d = F.dir(Math.cos(a), Math.sin(a)); half.push([bc[0] + d[0] * (R - 2.6), bc[1] + d[1] * (R - 2.6)]); }
    M.G.walls('white', half, y0 - 1.5, eav);
    M.G.cap('concrete', half, eav, 1);
    for (const e of ringEdges(half, 0.5)) for (let f = 0; f < 3; f++) M.wallQuad(f === 0 ? 'darkGlass' : 'darkGlass@0.613', e, 0.6, e.len - 0.6, y0 + 1.0 + f * fh, y0 + 0.6 + f * fh + fh - 0.5, 0.04);
    const col = M.unit('cyl', 'white@0.45');
    for (let k = 0; k < nC; k++) {
      const a = Math.PI * (k / (nC - 1)), d = F.dir(Math.cos(a), Math.sin(a)), p: V2 = [bc[0] + d[0] * R, bc[1] + d[1] * R];
      M.put(col, p[0], y0 + 0.6, p[1], 0, 0.75, eav - y0 - 1.3, 0.75);
      M.G.box('cream', p[0], y0 + 0.35, p[1], 1.1, 0.5, 1.1);
      M.G.box('cream', p[0], eav - 0.55, p[1], 1.0, 0.4, 1.0);
    }
    const ring: V2[] = [];
    for (let k = 0; k <= 16; k++) { const a = Math.PI * (k / 16); const d = F.dir(Math.cos(a), Math.sin(a)); ring.push([bc[0] + d[0] * (R + 0.7), bc[1] + d[1] * (R + 0.7)]); }
    M.G.walls('cream', ring, eav - 0.4, eav + 0.1);
    M.G.cap('white', ring, eav + 0.1, 1);
    for (const e of ringEdges(ring, 0.5)) rail(M, e, 0, e.len, eav + 0.1, 0.9, { mat: 'white', step: 0.4, off: -0.3 });
    // the half-moon steps down to the garden on the river side
    for (let s = 0; s < 4; s++) {
      const st: V2[] = [];
      for (let k = 0; k <= 16; k++) { const a = Math.PI * (k / 16); const d = F.dir(Math.cos(a), Math.sin(a)); st.push([bc[0] + d[0] * (R + 1.2 + s * 0.6), bc[1] + d[1] * (R + 1.2 + s * 0.6)]); }
      M.G.walls('stone', st, y0 - 1.0, y0 + 0.55 - s * 0.15);
      M.G.cap('stone', st, y0 + 0.55 - s * 0.15, 1);
    }
    // the elephant portico: a tall porch of paired columns through two storeys carrying a terrace
    const pc = F.off(c, PORCH[0], PORCH[1]);
    const pr = F.en(pc, [[-6, -9], [6, -9], [6, 0], [-6, 0]]);
    const ph = y0 + 0.6 + 2 * fh;
    for (const [e, n] of [[-5.4, -8.4], [-3.9, -8.4], [3.9, -8.4], [5.4, -8.4], [-5.4, -1.5], [5.4, -1.5]] as [number, number][]) {
      const p = F.off(pc, e, n);
      M.put(col, p[0], y0 + 0.6, p[1], 0, 0.85, ph - y0 - 1.4, 0.85);
      M.G.box('cream', p[0], y0 + 0.3, p[1], 1.2, 0.6, 1.2);
    }
    const pa = axes(pr);
    M.G.box('white', pc[0] + F.north[0] * -4.5, ph - 0.4, pc[1] + F.north[1] * -4.5, 12.6, 1.2, 9.6, -pa.ang);
    for (const e of ringEdges(pr, 2)) rail(M, e, 0.2, e.len - 0.2, ph + 0.2, 1.0, { mat: 'white', step: 0.4, off: 0.1 });
    for (let k = 0; k < 3; k++) { const p = F.off(pc, 0, -9.8 - k * 0.5); M.G.box('stone', p[0], y0 - 0.3 + (2 - k) * 0.2, p[1], 8, 0.6, 0.6, -pa.ang); }
    // the half-round lawn in front, with its kerb
    const lc = F.off(c, LAWN[0], LAWN[1]), g = M.g(lc[0], lc[1]);
    const lawn: V2[] = [];
    for (let k = 0; k <= 16; k++) { const a = Math.PI + Math.PI * (k / 16); const d = F.dir(Math.cos(a), Math.sin(a)); lawn.push([lc[0] + d[0] * 12, lc[1] + d[1] * 12]); }
    M.G.walls('concrete', lawn, g - 0.3, g + 0.25);
    M.G.cap('grass', lawn, g + 0.25, 1);
    flagpole(S, F.off(lc, 0, -6), 10);
  } else S.notes.push('Doveton House w354293483 not in the record.');

  // ================================================================ the chapel at the centre of the campus
  const ch = S.ringOf(ID.CHAPEL);
  if (ch) {
    S.done.add(ID.CHAPEL);
    const A = axes(ch), st = seat(M, ch), y0 = st.y, h = S.hOf(S.feat(ID.CHAPEL), 7), eav = y0 + h - 2.4;
    // the nave on the footprint less an apse at the north end
    const north = (A.P(A.u1, 0)[0] - A.P(A.u0, 0)[0]) * F.north[0] + (A.P(A.u1, 0)[1] - A.P(A.u0, 0)[1]) * F.north[1] > 0 ? 1 : -1;
    const W = A.v1 - A.v0, vm = (A.v0 + A.v1) / 2, ua = north > 0 ? A.u1 - W / 2 : A.u0 + W / 2;
    const nave = north > 0 ? A.box(A.u0, ua, A.v0, A.v1) : A.box(ua, A.u1, A.v0, A.v1);
    M.G.walls('white@0.4', nave, st.lo - 1.5, eav);
    const apse: V2[] = [];
    for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + Math.PI * (k / 10); apse.push(A.P(ua + north * Math.cos(a) * (W / 2 - 0.4), vm + Math.sin(a) * (W / 2 - 0.4))); }
    M.G.walls('white@0.4', apse, st.lo - 1.5, eav - 0.6);
    // the apse's half-cone roof, rising to the nave's ridge line
    const ap = A.P(ua, vm), yA = eav - 0.6, yT = eav - 0.6 + (W / 2) * 0.7;
    for (let k = 0; k + 1 < apse.length; k++) {
      const p = apse[k], q = apse[k + 1], m: V2 = [(p[0] + q[0]) / 2 - ap[0], (p[1] + q[1]) / 2 - ap[1]];
      M.G.triF('roofRed', [p[0], yA, p[1]], [q[0], yA, q[1]], [ap[0], yT, ap[1]], [m[0], 1.2, m[1]]);
    }
    for (const e of ringEdges(nave, 4)) for (let u = 1.8; u < e.len - 1.2; u += 2.6) M.wallQuad('paintBlue@0.5', e, u - 0.4, u + 0.4, y0 + 1.4, y0 + 3.8, 0.05);
    const NA = axes(nave);
    hipRect(M, NA, [NA.u0, NA.u1, NA.v0, NA.v1], eav, { mat: 'roofRed', over: 0.5, pitch: 0.8, gable: true, gableMat: 'white', fascia: 'white', soffit: null });
    // the bell-cote and cross over the south gable
    const front = A.P(north > 0 ? A.u0 + 0.3 : A.u1 - 0.3, vm), top = eav + W / 2 * 0.8;
    M.G.box('white', front[0], top + 0.6, front[1], 1.4, 2.0, 0.6, -A.ang);
    pyramid(M, front, 4, A.ang + Math.PI / 4, 0.9, top + 1.6, top + 2.3, 'roofRed');
    M.G.box('gold', front[0], top + 2.8, front[1], 0.1, 1.0, 0.1, -A.ang);
    M.G.box('gold', front[0], top + 2.95, front[1], 0.55, 0.1, 0.1, -A.ang);
  } else S.notes.push('Chapel footprint off5f7571-c173-4f not in the record.');

  // ================================================================ the quadrangle and the red tiled block in its court
  const q = S.feat(ID.QUAD);
  if (q?.ring) {
    S.done.add(ID.QUAD);
    const holes = (q.holes ?? []).filter((x) => x.length >= 3);
    oldBlock(S.C, q.ring, { wall: 'white', trim: 'cream', floors: 3, top: S.hOf(q, 12.6), roof: 'flat', parapet: 0.9, win: 'rect', bay: 3.0, lit: 0.4, holes,
      verandah: (_e, court) => court });
    const big = holes.sort((a, b) => ringArea(b) - ringArea(a))[0];
    if (big && ringArea(big) > 300) {
      const inner = inset(big, 7);
      if (inner.length >= 3 && ringArea(inner) > 60) oldBlock(S.C, inner, { wall: 'cream', trim: 'white', floors: 2, top: 9.5, roof: 'hip', tile: 'roofRed', win: 'tall', bay: 3, lit: 0.3 });
    }
  }

  const n = restBlocks(S, { walls: ['white', 'cream', 'offwhite'], trim: 'cream', old: 0.3, oldRoof: 'flat', share: 0.35, homes: (f) => /hostel/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: "WOMEN'S CHRISTIAN COLLEGE", kind: 'arch', span: 7.5, pier: 'cream', trim: 'white', board: 'paintMaroon', color: '#f4e7c4', clear: 5.0 });
  if (gt) gaps.push(gt.gap);
  wallAround(S, gaps, { mat: 'cream', cop: 'white' });
  plantTrees(S, 110, { palms: 0.1, r0: 3.5, r1: 7 });
  void at;
  return finish(S, group, `Women's Christian College: Doveton House (about 1798) with its half-moon colonnaded bow towards the Cooum and the `
    + `tall elephant portico on its front, the 1923 chapel at the centre of the campus, the quadrangle with the red tiled block in its court, `
    + `and ${n} other blocks and hostels on their mapped footprints at their 2.5D heights; the bow, the portico, the lawn and the gate are `
    + `traced from imagery; the columns, colours, the chapel's form and the gate are illustrated.`);
}
