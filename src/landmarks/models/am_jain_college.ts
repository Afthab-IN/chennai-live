// Agurchand Manmull Jain College, Meenambakkam: opened on 25 June 1952 by Governor Sri Prakasa at the Jain Boarding Home
// in T. Nagar and moved to this campus of about 40 acres opposite Meenambakkam station in 1954, its foundation stone laid
// by S. Radhakrishnan. Six blocks (Main, Annexe, Gyan Bhawan, Sardarmal Chordia, Old Library and Kumbhat), the 1,300-seat
// Bhagwan Mahaveer Gyan Bhawan auditorium (1983), hostels, and a cricket ground.
//
// MAPPED (read from the record at build time): the site w47798613 (no terrain grid, so every part stands on the terrain
// heights its features carry); the big quadrangle r5298519 round its lawn court (10.0 m in the 2.5D); the court
// buildings r5298619 (10.9 m, under the red tiled roof the imagery shows) and r5298620 (7.7 m); every other OSM building
// and satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023); the cricket ground
// w1424636727 is the tiles' ground.
// TRACED (Esri World Imagery): the round bed in the quadrangle's lawn court; the main gate where the mapped road
// w1069594150 meets the outline on the west side, towards the station.
// ILLUSTRATED: which block is which of the six named ones (not identified, so they carry no names), storeys, verandahs
// and window rhythms, the colours, the cricket ground's sight screens, the gate's form and its board.
// Facts: Wikipedia "A. M. Jain College"; amjaincollege.edu.in "About us", "Campus infrastructure" and "Hostel"
// (1952, 1954, 40 acres, the six blocks, the auditorium of 1983, the hostels). Sources: OSM; Esri World Imagery; Google
// Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, centreOf, colSite, finish, flagpole, gateAt, oldBlock, plantTrees, restBlocks, ringArea, wallAround } from './_citycol';

const ID = { QUAD: 'r5298519', RED: 'r5298619', WHITE: 'r5298620', GROUND: 'w1424636727' };
const GATE: [number, number] = [-143, 98];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1952);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  const q = S.feat(ID.QUAD);
  if (q?.ring) {
    S.done.add(ID.QUAD);
    const holes = (q.holes ?? []).filter((h) => h.length >= 3);
    oldBlock(S.C, q.ring, { wall: 'white@0.4', trim: 'paintBlue@0.4', floors: 2, top: S.hOf(q, 10) + 0.8, roof: 'flat', parapet: 1.0, win: 'rect', bay: 3.0, lit: 0.35,
      holes, verandah: (_e, court) => court });
    // the lawn court: a round bed in the middle
    const big = holes.sort((a, b) => ringArea(b) - ringArea(a))[0];
    if (big) {
      const c = centreOf(big), g = M.g(c[0], c[1]);
      M.G.post('concrete', c[0], c[1], g - 0.3, g + 0.25, 4.2, 4.2, 16);
      M.G.post('green', c[0], c[1], g + 0.25, g + 0.9, 3.6, 3.0, 12);
    }
  }
  const rd = S.feat(ID.RED);
  if (rd?.ring) {
    S.done.add(ID.RED);
    oldBlock(S.C, rd.ring, { wall: 'cream', trim: 'white', floors: 2, top: S.hOf(rd, 10.9) + 0.6, roof: 'hip', tile: 'roofRed', pitch: 0.45, win: 'tall', bay: 3, lit: 0.3,
      holes: rd.holes ?? [], verandah: (_e, court) => court });
  }
  const wt = S.feat(ID.WHITE);
  if (wt?.ring) {
    S.done.add(ID.WHITE);
    oldBlock(S.C, wt.ring, { wall: 'white', trim: 'paintBlue', floors: 2, top: S.hOf(wt, 7.7) + 0.6, roof: 'flat', parapet: 0.9, win: 'rect', bay: 3.0, lit: 0.3,
      holes: wt.holes ?? [], verandah: (_e, court) => court });
  }
  // sight screens at the ends of the cricket ground's pitch
  const gr = S.feat(ID.GROUND);
  if (gr?.ring) {
    const c = centreOf(gr.ring);
    let R = 0;
    for (const p of gr.ring) R = Math.max(R, Math.hypot(p[0] - c[0], p[1] - c[1]));
    for (const s of [-1, 1]) {
      const p: V2 = [c[0] + F.north[0] * s * (R + 3), c[1] + F.north[1] * s * (R + 3)], g = M.g(p[0], p[1]);
      M.G.box('white', p[0], g + 2.2, p[1], 12, 4.6, 0.25, Math.atan2(F.north[0], F.north[1]) + Math.PI / 2);
    }
  }
  const n = restBlocks(S, { walls: ['white', 'cream', 'offwhite'], trim: 'paintBlue', shade: 'concrete', old: 0.25, oldRoof: 'flat', share: 0.3,
    homes: (f) => /hostel/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'AGURCHAND MANMULL JAIN COLLEGE', kind: 'arch', span: 8, pier: 'white', trim: 'paintBlue',
    board: 'paintBlue', color: '#ffffff', clear: 5.2 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 15 + gt.n[1] * 8, gt.q[1] - gt.n[1] * 15 - gt.n[0] * 8], 10); }
  wallAround(S, gaps, { mat: 'white', cop: 'paintBlue' });
  plantTrees(S, 120, { palms: 0.12, r0: 3.5, r1: 6.5 });
  return finish(S, group, `A. M. Jain College: the big quadrangle round its lawn court, the red tiled court building, the white court building `
    + `and ${n} other blocks and hostels on their mapped footprints at their 2.5D heights, with sight screens at the cricket ground; the `
    + `gate is placed where the mapped road on the station side meets the outline; storeys, colours and the gate are illustrated.`);
}
