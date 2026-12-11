// Government Arts College, Nandanam, on Anna Salai: descended from the madrasa at Chepauk (a college from 1901, the
// Government Arts College from 1948), on this campus since 1969; a men's college until 2024-25, when it became
// co-educational and dropped "for Men" from its name.
//
// MAPPED (read from the record at build time): the site w33744319 (no terrain grid, so every part stands on the terrain
// heights its features carry); the main block r5310751 round its two courts (6.2 m in the 2.5D); the long block
// w355626574 (6.5 m); every other OSM building and satellite footprint whose centre lies in the site, at its measured
// height (Google 2.5D, 2023); the SPIC Cricket Ground w333536203 lies south of the outline.
// TRACED (Esri World Imagery and OSM): the open playing field north of the main block, kept clear of trees; the main
// gate where the mapped Nandanam Government Arts College Road w669467042 meets the outline on the Anna Salai side.
// ILLUSTRATED: storeys, verandahs and window rhythms, the colours (yellow with white trim, as Tamil Nadu government
// colleges are commonly painted; not read from a photograph), the gate's form and its board (the new name in English and
// Tamil, not read from a photograph), the trees round the ground.
// Facts: gacn.edu.in (the madrasa, 1901, 1948, 329 Anna Salai); DT Next, "Nandanam Arts College to become co-education
// from this academic year" (2024, the new name; the campus since 1969). Sources: OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, colSite, finish, flagpole, gateAt, oldBlock, plantTrees, restBlocks, wallAround } from './_citycol';

const ID = { MAIN: 'r5310751', LONG: 'w355626574' };
const GATE: [number, number] = [21, 149];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1969);
  const F = S.F;
  const gaps: [V2, number][] = [];

  const mf = S.feat(ID.MAIN);
  if (mf?.ring) {
    S.done.add(ID.MAIN);
    oldBlock(S.C, mf.ring, { wall: 'paintYellow@0.4', trim: 'white@0.4', floors: 2, top: Math.max(7.4, S.hOf(mf, 6.2) + 1.0), roof: 'flat', parapet: 0.9, parapetMat: 'white',
      win: 'rect', bay: 3.2, lit: 0.3, holes: mf.holes ?? [], verandah: (_e, court) => court });
  } else S.notes.push('Main block r5310751 not in the record.');
  const lg = S.feat(ID.LONG);
  if (lg?.ring) {
    S.done.add(ID.LONG);
    oldBlock(S.C, lg.ring, { wall: 'paintYellow', trim: 'white', floors: 2, top: S.hOf(lg, 6.5) + 0.6, roof: 'flat', parapet: 0.8, win: 'rect', bay: 3.2, lit: 0.3 });
  }
  const n = restBlocks(S, { walls: ['paintYellow', 'cream', 'paintYellow', 'offwhite'], trim: 'white', shade: 'concrete', old: 0.35, oldRoof: 'flat', share: 0.3,
    homes: (f) => /hostel/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'GOVERNMENT ARTS COLLEGE, NANDANAM', ta: 'அரசு கலைக் கல்லூரி, நந்தனம்', taFirst: true,
    kind: 'arch', span: 8, pier: 'paintYellow', trim: 'white', board: 'paintBlue', color: '#ffffff', clear: 5.2 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 16, gt.q[1] - gt.n[1] * 16], 10); }
  wallAround(S, gaps, { mat: 'paintYellow', cop: 'white' });
  // the open playing field north of the main block (traced; OSM's SPIC Cricket Ground w333536203 lies outside the outline)
  plantTrees(S, 70, { palms: 0.1, avoid: [F.en([0, 0], [[-55, 10], [60, 10], [60, 130], [-55, 130]])] });
  return finish(S, group, `Government Arts College, Nandanam: the main block with verandahs round its two courts, the long block and ${n} other `
    + `buildings on their mapped footprints at their 2.5D heights, round the playing field; the gate on the college road off Anna `
    + `Salai is placed where the mapped road meets the outline; storeys, colours and the gate's form and board are illustrated.`);
}
