// Dwaraka Doss Goverdhan Doss Vaishnav College, Arumbakkam: the arts and science college on Poonamallee High Road
// founded in 1964 by the Vaishnav community's trust; a campus of about 19 acres round a big playing ground, its colours
// blue and brick red.
//
// MAPPED (read from the record at build time): the site w30853376 (no terrain grid, so every part stands on the terrain
// heights its features carry); the front block on Poonamallee High Road w355696124 (13.3 m in the 2.5D); the court
// building r5311111 round its courts (OSM inner rings, 17.9 m); the second court building r5311112 (9.2 m); the long
// block w355696120 (10.9 m); every other OSM building and satellite footprint whose centre lies in the site, at its
// measured height (Google 2.5D, 2023); the football pitch w1249346800 and the cricket ground are the tiles' own ground.
// TRACED (Esri World Imagery): the main gate where the mapped drive w1298023936 leaves Poonamallee High Road between the front block and the
// corner plot (a point east and north of the record's origin); the red tiled roofs over the front block's west wing and
// the long block, which the imagery shows.
// ILLUSTRATED: storeys and window rhythms, the colours of the walls (cream with brick red bands, after the college's
// colours), the gate's form and its board, and the trees round the grounds.
// Facts: Wikipedia "DG Vaishnav College" (1964, the colours); the college's NAAC self-study (19.4 acres, a separate library
// block, MCA, MBA and canteen blocks, an open-air auditorium, the boys' hostel). Sources: OSM; Esri World Imagery; Google
// Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, colSite, finish, flagpole, flatBlock, gateAt, oldBlock, plantTrees, restBlocks, wallAround } from './_citycol';

const ID = { FRONT: 'w355696124', COURT: 'r5311111', COURT2: 'r5311112', LONG: 'w355696120' };
/** traced [east, north] of the gate from the record's origin */
const GATE: [number, number] = [61, 205];
const CREAM = 'cream', RED = 'brick';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1964);
  const F = S.F;
  const gaps: [V2, number][] = [];

  // the front block on the main road: red tiled hipped roofs over its wings, cream walls with brick red bands
  const fr = S.ringOf(ID.FRONT);
  if (fr) {
    S.done.add(ID.FRONT);
    oldBlock(S.C, fr, { wall: 'cream@0.4', trim: 'brick@0.4', floors: 3, top: S.hOf(S.feat(ID.FRONT), 13.3) + 0.8, roof: 'hip', tile: 'terracotta', pitch: 0.4, over: 0.8,
      win: 'rect', bay: 3.0, lit: 0.35 });
  }
  // the court buildings: verandahs round their courts, terraces behind parapets
  for (const id of [ID.COURT, ID.COURT2]) {
    const f = S.feat(id);
    if (!f?.ring) continue;
    S.done.add(id);
    const h = S.hOf(f, 12), floors = Math.max(2, Math.round((h - 1.5) / 3.6));
    oldBlock(S.C, f.ring, { wall: CREAM, trim: RED, floors, top: h, roof: 'flat', parapet: 1.0, parapetMat: RED, win: 'rect', bay: 3.2, lit: 0.35,
      holes: f.holes ?? [], verandah: (_e, court) => court });
  }
  const lg = S.ringOf(ID.LONG);
  if (lg) {
    S.done.add(ID.LONG);
    oldBlock(S.C, lg, { wall: CREAM, trim: RED, floors: 3, top: S.hOf(S.feat(ID.LONG), 10.9) + 0.8, roof: 'hip', tile: 'terracotta', pitch: 0.35, win: 'rect', bay: 3.0, lit: 0.3 });
  }
  const n = restBlocks(S, { walls: [CREAM, 'offwhite', CREAM, 'white'], trim: RED, shade: 'concrete', old: 0.0, share: 0.3,
    homes: (f) => /hostel/i.test(f.n ?? '') });
  void flatBlock;

  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'D. G. VAISHNAV COLLEGE', kind: 'arch', span: 8, pier: RED, trim: CREAM, board: 'paintBlue', color: '#ffffff', clear: 5.2 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 14, gt.q[1] - gt.n[1] * 14], 10); }
  wallAround(S, gaps, { mat: CREAM, cop: RED });
  plantTrees(S, 90, { palms: 0.12 });
  return finish(S, group, `D. G. Vaishnav College: the front block on Poonamallee High Road under red tiles, the two court buildings with `
    + `verandahs round their courts, the long block and ${n} other buildings on their mapped footprints at their 2.5D heights, round the `
    + `playing grounds; the gate on the main road is traced from imagery; storeys, colours (cream with the college's brick red) and the `
    + `gate's form are illustrated.`);
}
