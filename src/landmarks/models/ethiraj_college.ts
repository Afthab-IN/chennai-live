// Ethiraj College for Women, 70 Ethiraj Salai, Egmore: founded on 2 July 1948 by the barrister V. L. Ethiraj (first in the
// old Hobart School at Royapettah), on its 8.93-acre campus on the road that now carries his name. The aided departments
// are in the Main Block, the self-financed ones in the Annexe; Campus II was dedicated by A. P. J. Abdul Kalam in 2010.
//
// MAPPED (read from the record at build time): the site w24483959 (no terrain grid, so every part stands on the terrain
// heights its features carry); the long main block w240494412 (12.2 m in the 2.5D); the white annexe blocks on the
// Google footprints o99a194d2-429b-4e (16.4 m), odd960f89-99eb-42 (18.9 m), od85e5dab-39b7-40 (13.5 m) and
// o3241d19c-e2dc-4f (15.1 m) with the solar panels the imagery shows; every other OSM building and satellite footprint
// whose centre lies in the site, at its measured height (Google 2.5D, 2023). The tall blocks w354466147 (37.3 m) and
// w354466121 (30.1 m) and the court house r5295392 stand outside the outline and are left to the tiles.
// TRACED (Esri World Imagery, as an offset from the record's origin): the main gate on Ethiraj Salai where the drive
// between the main block and the annexe meets the road.
// ILLUSTRATED: storeys and window rhythms, the main block's verandahs and colours (cream with maroon trim; not read from a
// photograph), the gate's form and its board, the trees.
// Facts: the college's prospectus 2025-26 and self-study report (1948, V. L. Ethiraj, Hobart School, 8.93 acres, 70
// Ethiraj Salai, Campus II in 2010). Sources: OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, colSite, finish, flagpole, flatBlock, gateAt, oldBlock, plantTrees, restBlocks, wallAround } from './_citycol';
import { solar } from './_modern';

const ID = { MAIN: 'w240494412' };
const ANNEXE = ['o99a194d2-429b-4e', 'odd960f89-99eb-42', 'od85e5dab-39b7-40', 'o3241d19c-e2dc-4f'];
const GATE: [number, number] = [70, 85];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1948);
  const F = S.F;
  const gaps: [V2, number][] = [];

  const mf = S.feat(ID.MAIN);
  if (mf?.ring) {
    S.done.add(ID.MAIN);
    oldBlock(S.C, mf.ring, { wall: 'cream@0.4', trim: 'paintMaroon@0.4', floors: 3, top: S.hOf(mf, 12.2) + 0.6, roof: 'flat', parapet: 1.0, parapetMat: 'paintMaroon',
      win: 'rect', bay: 3.0, lit: 0.35, holes: mf.holes ?? [], verandah: (e) => e.len > 25 });
  } else S.notes.push('Main block w240494412 not in the record.');
  for (const id of ANNEXE) {
    const r = S.ringOf(id);
    if (!r) continue;
    S.done.add(id);
    const res = flatBlock(S, r, S.hOf(S.feat(id), 15), { wall: 'white', trim: 'paintMaroon', shade: 'offwhite', lit: 0.4 });
    solar(S.M, r, res.top - 0.9, { margin: 1.4, share: 0.85 });
  }
  const n = restBlocks(S, { walls: ['cream', 'white', 'offwhite'], trim: 'white', shade: 'concrete', old: 0.2, oldRoof: 'flat', share: 0.35,
    homes: (f) => /hostel/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'ETHIRAJ COLLEGE FOR WOMEN', kind: 'arch', span: 7, pier: 'cream', trim: 'white',
    board: 'paintMaroon', color: '#f6e6bf', clear: 5.0 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 12 - gt.n[1] * 7, gt.q[1] - gt.n[1] * 12 + gt.n[0] * 7], 10); }
  wallAround(S, gaps, { mat: 'cream', cop: 'paintMaroon' });
  plantTrees(S, 25, { palms: 0.25, r0: 3, r1: 5.5 });
  return finish(S, group, `Ethiraj College for Women: the long main block with its verandahs, the white annexe blocks with solar panels and ${n} `
    + `other buildings on their mapped footprints at their 2.5D heights; the gate on Ethiraj Salai is traced from imagery; storeys, colours `
    + `and the gate's form and board are illustrated.`);
}
