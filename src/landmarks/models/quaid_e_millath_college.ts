// Quaid-E-Millath Government College for Women, Anna Salai: on Umdah Bagh (MacLean's Garden) by the Cooum, opposite
// Agurchand Mansions. The government bought the garden from the Lodd family in 1901 for the madrasa; a mosque was built on
// it in 1909, the Government Mohammedan College was set up here in 1919, and its main building was opened on 29 November
// 1934 by Lord Erskine, Governor of Madras. An additional classroom block was opened on 4 August 2026.
//
// MAPPED (read from the record at build time): the site w24483965 (no terrain grid, so every part stands on the terrain
// heights its features carry); the long main building w368746552 (6.0 m in the 2.5D) with the red tiled roof the imagery
// shows over its middle; every other OSM building and satellite footprint whose centre lies in the site, at its measured
// height (Google 2.5D, 2023); the sports ground and its track are the tiles' ground.
// TRACED (Esri World Imagery, as offsets from the record's origin): the stepped gallery on the west side of the sports
// ground; the main gate on Anna Salai where the mapped drive w1191775488 meets the outline.
// NOT PLACED: the 1909 mosque, the old Umdah Bagh palace (in disrepair in 2017) and the classroom block opened in August
// 2026: none of them is identified in the data or in the imagery, so they stand, if at all, as plain mapped blocks.
// ILLUSTRATED: that w368746552 is the 1934 building (it is the long central block nearest the gate), its arcades and
// storeys, the colours (cream with white trim), the gate's form and its board in English and Tamil (the record's Tamil
// name), the trees.
// Facts: sriramv.com, "The six gardens of the Begum" (Umdah Bagh, 1901, 1909, 1919, 1934, opposite Agurchand Mansions);
// qmgcw.edu.in "About us" (29 November 1934, Lord Erskine, 30 acres); Dinamalar, 6 Oct 2026 (the new block, opened 4 August
// and still locked for want of furniture). Sources: OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, colSite, finish, flagpole, gateAt, oldBlock, plantTrees, restBlocks, ringEdges, wallAround, at } from './_citycol';
import { hipRect, wings } from './_colleges';

const ID = { MAIN: 'w368746552' };
const STAND: [number, number] = [22, -5];
const GATE: [number, number] = [105, -161];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1934);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  const mr = S.ringOf(ID.MAIN);
  if (mr) {
    S.done.add(ID.MAIN);
    const h = Math.max(7.5, S.hOf(S.feat(ID.MAIN), 6) + 1.5);
    const res = oldBlock(S.C, mr, { wall: 'cream@0.4', trim: 'white@0.4', floors: 1, fh: h - 2.6, roof: 'flat', parapet: 0.9, parapetMat: 'white', win: 'arch', bay: 3.4,
      lit: 0.3, verandah: (e) => e.len > 20, arcade: true, point: 1.0 });
    // the red tiled roof over the middle of the long block
    const { A, rects } = wings(mr, [], undefined, 1.2);
    const big = rects.sort((a, b) => (b[1] - b[0]) * (b[3] - b[2]) - (a[1] - a[0]) * (a[3] - a[2]))[0];
    if (big) {
      const um = (big[0] + big[1]) / 2, half = Math.min(10, (big[1] - big[0]) / 2);
      hipRect(M, A, [um - half, um + half, big[2], big[3]], res.eaves + 0.9, { mat: 'terracotta', over: 0.5, pitch: 0.5, fascia: 'white', soffit: null });
    }
    const fe = ringEdges(mr, 20).sort((a, b) => b.len - a.len)[0];
    if (fe) flagpole(S, at(fe, fe.len / 2, 14), 11);
  } else S.notes.push('Main building w368746552 not in the record.');

  // the stepped gallery on the sports ground's west side, facing east
  const sc = F.off([0, 0], STAND[0], STAND[1]), g = M.g(sc[0], sc[1]), yaw = Math.atan2(F.east[0], F.east[1]);
  for (let k = 0; k < 5; k++) {
    const p = F.off(sc, -k * 1.1, 0);
    M.G.box('concrete', p[0], g + 0.3 + k * 0.25, p[1], 1.2, 0.6 + k * 0.5, 44, yaw + Math.PI / 2);
  }
  const back = F.off(sc, -6.2, 0);
  for (let z = -21; z <= 21; z += 7) { const p = F.off(back, 0, z); M.G.post('darkSteel', p[0], p[1], g, g + 5.2, 0.12, 0.12, 4); }
  const roofC = F.off(sc, -2.6, 0);
  M.G.box('roofBlue', roofC[0], g + 5.2, roofC[1], 7.4, 0.15, 45, yaw + Math.PI / 2);

  const n = restBlocks(S, { walls: ['cream', 'offwhite', 'cream', 'white'], trim: 'white', shade: 'concrete', old: 0.3, oldRoof: 'flat', share: 0.3,
    homes: (f) => /hostel/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'QUAID-E-MILLATH GOVERNMENT COLLEGE FOR WOMEN', ta: 'காயிதே மில்லத் அரசினர் மகளிர் கலைக்கல்லூரி', taFirst: true,
    kind: 'arch', span: 8.5, pier: 'cream', trim: 'white', board: 'paintGreen', color: '#ffffff', clear: 5.4 });
  if (gt) gaps.push(gt.gap);
  wallAround(S, gaps, { mat: 'cream', cop: 'paintGreen' });
  plantTrees(S, 110, { palms: 0.1, r0: 3.5, r1: 7, avoid: [F.en([0, 0], [[18, -50], [110, -50], [110, 75], [18, 75]]), F.en([0, 0], [[-120, -45], [-30, -45], [-30, 60], [-120, 60]])] });
  return finish(S, group, `Quaid-E-Millath College for Women: the long 1934 main building with arcades and the red tiled roof over its middle, `
    + `the stepped gallery by the sports ground and ${n} other buildings on their mapped footprints at their 2.5D heights on the old Umdah Bagh `
    + `by the Cooum; the gallery and the gate on Anna Salai are traced; which block is the 1934 building, its arcades, colours and the gate `
    + `are illustrated; the 1909 mosque and the 2026 classroom block are not placed.`);
}
