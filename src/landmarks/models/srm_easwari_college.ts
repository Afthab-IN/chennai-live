// SRM Easwari Engineering College, Bharathi Salai, Ramapuram: started in 1996-97 as a women's engineering college under
// the University of Madras and co-educational since 2002; seven multi-storey academic blocks (the Main Block for CSE, EEE
// and IT, Mechanical, Electronics I and II, Civil and PG), three workshop blocks and the TRP Auditorium. Its fleet of
// yellow college buses fills the yard on the north side of the campus.
//
// MAPPED (read from the record at build time): the site w32945542 (no terrain grid, so every part stands on the terrain
// heights its features carry); the two court blocks r5310704 (24.1 m in the 2.5D) and r5310703 (13.8 m); the tall
// academic blocks w355636470 (47.6 m), w355617963 (34.4 m), w355636577 (34.1 m), the Google footprint o4c67f60d-0d24-47
// (31.1 m) and the others; every OSM building and satellite footprint whose centre lies in the site, at its measured
// height (Google 2.5D, 2023).
// TRACED (Esri World Imagery, as offsets from the record's origin): the bus yard in the north with its rows of yellow
// buses; the blue roofs over the court block r5310704; the main gate on Bharathi Salai where the mapped drive w1465327426
// meets the outline.
// ILLUSTRATED: which block is which of the named ones (not identified, so none carry names), storeys, window rhythms and
// colours (white and cream with blue glass), the number of buses (the imagery shows the yard full), the gate's form and
// its board.
// Facts: the college's academic calendars 2021-22 and 2023-24 (1996-97, co-education from 2002, Bharathi Salai, the blocks
// and the TRP Auditorium); Wikipedia "Easwari Engineering College". Sources: OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, colSite, finish, flagpole, flatBlock, gateAt, inside, oldBlock, plantTrees, restBlocks, wallAround } from './_citycol';

const ID = { COURT: 'r5310704', COURT2: 'r5310703' };
const TALL = ['w355636470', 'w355617963', 'w355636577', 'o4c67f60d-0d24-47', 'w355617971', 'w355636693', 'w355636688', 'w355636694', 'w355617990', 'w355636701', 'w355636605'];
const GATE: [number, number] = [4, -162];
/** the bus yard, traced [east, north] from the record's origin */
const YARD: [number, number][] = [[-92, 45], [38, 45], [38, 150], [-50, 165]];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1996);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  for (const [id, roof] of [[ID.COURT, 'roofBlue'], [ID.COURT2, 'concrete']] as const) {
    const f = S.feat(id);
    if (!f?.ring) continue;
    S.done.add(id);
    const h = S.hOf(f, 14), floors = Math.max(2, Math.round((h - 1.5) / 3.6));
    const res = oldBlock(S.C, f.ring, { wall: id === ID.COURT ? 'white@0.2' : 'cream', trim: 'paintBlue', floors, top: h, roof: 'flat', parapet: 1.0,
      parapetMat: 'white', win: 'rect', bay: 3, ww: 1.8, lit: 0.4, holes: f.holes ?? [], verandah: (_e, court) => court });
    if (roof === 'roofBlue') M.G.cap('roofBlue', f.ring, res.top + 0.05, 1);
  }
  for (const id of TALL) {
    const r = S.ringOf(id);
    if (!r) continue;
    S.done.add(id);
    flatBlock(S, r, S.hOf(S.feat(id), 25), { wall: id === TALL[0] ? 'white@0.2' : 'white', trim: 'paintBlue', shade: null, glass: 'glassBlue', ww: 2.2, bay: 3.0, lit: 0.4, fh: 3.6 });
  }
  const n = restBlocks(S, { walls: ['white', 'cream', 'offwhite'], trim: 'paintBlue', shade: 'concrete', old: 0, share: 0.35 });

  // the bus yard: rows of yellow college buses
  const yard = F.en([0, 0], YARD);
  const body = M.unit('box', 'paintYellow'), glass = M.unit('box', 'darkGlass'), top = M.unit('box', 'white');
  const yaw = Math.atan2(F.east[0], F.east[1]);
  let buses = 0;
  for (let e = -88; e <= 34; e += 14) {
    for (let nn = 48; nn <= 162; nn += 3.7) {
      if (M.rand() < 0.3) continue;
      const p = F.off([0, 0], e, nn), ends: V2[] = [F.off(p, -6, 0), F.off(p, 6, 0)];
      if (!inside(p, yard) || !ends.every((q) => inside(q, yard)) || S.blds.some((f) => inside(p, f.ring!))) continue;
      const g = M.g(p[0], p[1]);
      M.put(body, p[0], g + 0.35, p[1], yaw, 2.5, 2.6, 11);
      M.put(glass, p[0], g + 1.75, p[1], yaw, 2.55, 0.8, 10.4);
      M.put(top, p[0], g + 2.95, p[1], yaw, 2.3, 0.12, 10.6);
      buses++;
    }
  }

  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'SRM EASWARI ENGINEERING COLLEGE', kind: 'arch', span: 9, pier: 'white', trim: 'paintBlue',
    board: 'paintBlue', color: '#ffffff', clear: 5.6 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 14 + gt.n[1] * 9, gt.q[1] - gt.n[1] * 14 - gt.n[0] * 9], 11); }
  wallAround(S, gaps, { mat: 'white', cop: 'paintBlue' });
  plantTrees(S, 90, { palms: 0.15, avoid: [yard] });
  return finish(S, group, `SRM Easwari Engineering College: the two court blocks (one under blue roofs), the tall white academic blocks of up to `
    + `47.6 m with blue glass, ${n} other buildings on their mapped footprints at their 2.5D heights, and ${buses} yellow college buses in `
    + `the yard on the north side; the yard and the gate on Bharathi Salai are traced from imagery; storeys, colours, the bus count and the `
    + `gate are illustrated.`);
}
