// Stella Maris College, 17 Cathedral Road: the Catholic women's college of the Franciscan Missionaries of Mary, founded
// in 1947 and on this campus since 1960, when it moved into the garden house that had been the residence of the
// Archbishops of Mylapore from 1887 and then a convent (now called the Cloisters, the Commerce department).
//
// MAPPED (read from the record at build time): the site w23813849 (no terrain grid, so every part stands on the terrain
// heights its features carry); the Convent w355631972 round its garden court (9.6 m in the 2.5D); the Chapel
// w355666432 (9.9 m); the Main Block (M Block) w28207796 (19.1 m); the Open Air Theatre w355022121 under its roof
// (11.9 m); B Block w355022470 (17.0 m); the A, C, F, H, CC, NN, SS and HC blocks, the Library, the Canteen, St Joseph's
// and Our Lady's hostels, Shanthi Bhavan and every other OSM building and satellite footprint whose centre lies in the
// site, at its measured height (Google 2.5D, 2023).
// TRACED (Esri World Imagery, as compass offsets from mapped outlines): the Convent's red tiled roofs round three sides
// of its court; B Block's roof of four round lobes; the front lawn on Cathedral Road with its eight-pointed star fountain
// and the main gate beside it; the solar panels on the Main Block and H Block.
// ILLUSTRATED: storeys, verandahs and window rhythms, the chapel's gable, belfry and cross, the Open Air Theatre's open
// sides, B Block's lobes as round towers, the colours (cream and white with red tiles, as the imagery shows the roofs),
// the gate's form and board (blue and white, the college's colours, not read from a photograph).
// Facts: DT Next, 7 Apr 2019 (the move in 1960 to the garden house with teak staircases); Sriram V, "History of Cathedral
// Road" (1887, the Archbishops of Mylapore, the convent, the Commerce department); the college's 2025-26 calendar (the
// Main Block and Sancta Sofia Block). Sources: OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, centreOf, colSite, finish, flagpole, flatBlock, gateAt, oldBlock, plantTrees, restBlocks, ringEdges, seat, wallAround, at, inset, yawOf } from './_citycol';
import { hipRect, pyramid } from './_colleges';
import { axes } from './_campus';
import { solar } from './_modern';
import { pin } from './_gothic';

const ID = { CONVENT: 'w355631972', CHAPEL: 'w355666432', MAIN: 'w28207796', OAT: 'w355022121', B: 'w355022470', H: 'w28207795' };
/** traced [east, north] offsets from the Main Block's centroid: the star fountain on the front lawn, the gate beside it */
const FOUNTAIN: [number, number] = [30, 34];
const GATE: [number, number] = [68, 22];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1947);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  // ================================================================ the Convent (the Cloisters) round its court
  const conv = S.ringOf(ID.CONVENT);
  if (conv) {
    S.done.add(ID.CONVENT);
    oldBlock(S.C, conv, { wall: 'cream@0.4', trim: 'white@0.4', floors: 2, top: S.hOf(S.feat(ID.CONVENT), 9.6) + 0.8, roof: 'hip', tile: 'roofRed', pitch: 0.5, over: 0.9,
      win: 'tall', bay: 3.0, lit: 0.4, verandah: (e) => {
        // the verandahs face the garden court (the edges whose outward normal points at the court's centre)
        const c = centreOf(conv), m = at(e, e.len / 2);
        return (c[0] - m[0]) * e.n[0] + (c[1] - m[1]) * e.n[1] > 2;
      } });
    // a Madonna on a pedestal in the court garden
    const cc = centreOf(conv), g = M.g(cc[0], cc[1]);
    M.G.post('white', cc[0], cc[1], g - 0.2, g + 1.6, 0.6, 0.5, 8);
    M.G.post('white', cc[0], cc[1], g + 1.6, g + 3.2, 0.35, 0.18, 8);
    M.G.post('paintBlue', cc[0], cc[1], g + 2.0, g + 3.0, 0.37, 0.25, 8);
  }

  // ================================================================ the chapel
  const ch = S.ringOf(ID.CHAPEL);
  if (ch) {
    S.done.add(ID.CHAPEL);
    const A = axes(ch), st = seat(M, ch), y0 = st.y, h = S.hOf(S.feat(ID.CHAPEL), 9.9), eav = y0 + h - 3.2;
    M.G.walls('white@0.45', ch, st.lo - 1.5, eav);
    for (const e of ringEdges(ch, 6)) for (let u = 2.5; u < e.len - 2; u += 3.2) M.wallQuad('paintBlue@0.5', e, u - 0.45, u + 0.45, y0 + 1.8, y0 + 5.0, 0.05);
    hipRect(M, A, [A.u0, A.u1, A.v0, A.v1], eav, { mat: 'roofRed', over: 0.6, pitch: 0.75, gable: true, gableMat: 'white', fascia: 'white', soffit: null });
    // the belfry over the gable towards Cathedral Road (the long axis end nearer the road) and its cross
    const end = A.P(A.u1 - 0.6, (A.v0 + A.v1) / 2), top = eav + (A.v1 - A.v0) / 2 * 0.75;
    M.G.box('white', end[0], top + 0.4, end[1], 1.2, 2.2, 1.2, -A.ang);
    M.G.box('paintBlue', end[0], top + 0.6, end[1], 0.7, 0.9, 1.25, -A.ang);
    pyramid(M, end, 4, A.ang + Math.PI / 4, 0.95, top + 1.5, top + 2.6, 'roofRed');
    M.G.box('gold', end[0], top + 3.1, end[1], 0.1, 1.1, 0.1, -A.ang);
    M.G.box('gold', end[0], top + 3.3, end[1], 0.6, 0.1, 0.1, -A.ang);
  }

  // ================================================================ the Main Block and H Block (white, solar panels)
  for (const id of [ID.MAIN, ID.H]) {
    const r = S.ringOf(id);
    if (!r) continue;
    S.done.add(id);
    const res = flatBlock(S, r, S.hOf(S.feat(id), 12), { wall: 'white', trim: 'paintBlue', shade: 'offwhite', lit: 0.35, band: null, head: false });
    solar(M, r, res.top - 0.9, { margin: 1.6, share: 0.9 });
  }

  // ================================================================ the Open Air Theatre under its great roof
  const oat = S.ringOf(ID.OAT);
  if (oat) {
    S.done.add(ID.OAT);
    const A = axes(oat), st = seat(M, oat), y0 = st.y, h = S.hOf(S.feat(ID.OAT), 11.9);
    const W = A.v1 - A.v0, rise = Math.min(4.5, W * 0.18), eav = y0 + h - rise;
    // the stage house at one end, piers along the open sides, tiers of seats
    const stage = A.cut(A.u0, A.u0 + Math.min(10, (A.u1 - A.u0) * 0.25), A.v0, A.v1);
    if (stage.length >= 3) M.G.walls('cream', stage, st.lo - 1.5, eav);
    for (const v of [A.v0 + 0.4, A.v1 - 0.4]) for (let u = A.u0 + 0.4; u <= A.u1; u += 5) { const p = A.P(u, v); M.G.post('white', p[0], p[1], y0 - 0.5, eav, 0.35, 0.35, 6); }
    for (let k = 0; k < 6; k++) {
      const u0 = A.u0 + 14 + k * 3.2;
      if (u0 + 3 > A.u1) break;
      const p = A.P(u0 + 1.5, (A.v0 + A.v1) / 2);
      M.G.box('concrete', p[0], y0 + 0.2 + k * 0.22, p[1], 3, 0.45 + k * 0.44, W - 4, -A.ang);
    }
    hipRect(M, A, [A.u0, A.u1, A.v0, A.v1], eav, { mat: 'steel', over: 1.0, pitch: rise / (W / 2 + 1), gable: true, gableMat: 'offwhite', fascia: 'white', soffit: 'darkConcrete' });
  }

  // ================================================================ B Block: four round lobes under a white roof
  const bb = S.ringOf(ID.B);
  if (bb) {
    S.done.add(ID.B);
    const A = axes(bb), st = seat(M, bb), y0 = st.y, h = S.hOf(S.feat(ID.B), 17), c = A.P((A.u0 + A.u1) / 2, (A.v0 + A.v1) / 2);
    const L = A.u1 - A.u0, W = A.v1 - A.v0, r = Math.min(L, W) * 0.3;
    for (const [su, sv] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const p = A.P((A.u0 + A.u1) / 2 + su * (L / 2 - r), (A.v0 + A.v1) / 2 + sv * (W / 2 - r));
      M.G.post('cream', p[0], p[1], st.lo - 1.5, y0 + h - 0.6, r, r, 16);
      M.G.post('white', p[0], p[1], y0 + h - 0.6, y0 + h, r + 0.2, r + 0.2, 16);
      for (let f = 0; f < 4; f++) M.G.post(f % 2 ? 'darkGlass' : 'darkGlass@0.613', p[0], p[1], y0 + 1.5 + f * 3.8, y0 + 3.3 + f * 3.8, r + 0.04, r + 0.04, 16);
    }
    M.G.box('cream', c[0], (st.lo - 1.5 + y0 + h - 0.5) / 2, c[1], L - 2 * r + 1, y0 + h - 0.5 - st.lo + 1.5, W - 2 * r + 1, -A.ang);
    M.G.post('white', c[0], c[1], y0 + h - 0.5, y0 + h + 0.6, r * 0.6, r * 0.6, 12);
    pin(S.C.P, 'offwhite', c[0], c[1], 0.4, y0 + h + 0.6, y0 + h + 2.2, 1.6, 'gold');
  }

  // ================================================================ every other building
  const n = restBlocks(S, { walls: ['cream', 'offwhite', 'white', 'cream'], trim: 'white', old: 0.25, oldRoof: 'flat', share: 0.35,
    homes: (f) => /hostel|bavan|bhavan/i.test(f.n ?? '') || f.t?.building === 'residential' });

  // ================================================================ the front lawn, the star fountain, the gate on Cathedral Road
  const main = S.ringOf(ID.MAIN);
  if (main) {
    const c = centreOf(main), fc = F.off(c, FOUNTAIN[0], FOUNTAIN[1]), g = M.g(fc[0], fc[1]);
    const star: V2[] = [];
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, rr = k % 2 ? 2.6 : 4.6; star.push([fc[0] + Math.cos(a) * rr, fc[1] + Math.sin(a) * rr]); }
    M.G.walls('white', star, g - 0.3, g + 0.6);
    M.G.cap('water', inset(star, 0.25), g + 0.45, 1);
    M.G.post('white', fc[0], fc[1], g, g + 1.8, 0.6, 0.35, 8);
    flagpole(S, F.off(fc, -12, -6), 11);
    const gt = gateAt(S, group, F.off(c, GATE[0], GATE[1]), { name: 'STELLA MARIS COLLEGE', kind: 'arch', span: 8, pier: 'white', trim: 'paintBlue', board: 'paintBlue', color: '#ffffff', clear: 5.2 });
    if (gt) gaps.push(gt.gap);
  }
  wallAround(S, gaps, { mat: 'white', cop: 'paintBlue' });
  plantTrees(S, 90, { palms: 0.2 });
  return finish(S, group, `Stella Maris College: the Convent (the Cloisters) under red tiles round its garden court, the chapel with its `
    + `belfry, the white Main Block and H Block with their solar panels, the Open Air Theatre under its great roof, B Block's four round `
    + `lobes, and ${n} other blocks and hostels on their mapped footprints at their 2.5D heights; the star fountain on the Cathedral Road `
    + `lawn and the gate beside it are traced from imagery. Storeys, verandahs, the chapel's belfry, colours and the gate's form are illustrated.`);
}

export { yawOf };
