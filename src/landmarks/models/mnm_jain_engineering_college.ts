// Misrimal Navajee Munoth Jain Engineering College (MNM Jain), Thoraipakkam: run by the TEAM Trust (1972), a polytechnic
// from 1984 and an engineering college from 1994, on 16.86 acres bought from 1975 to 2001 in Jyothi Nagar, Thoraipakkam;
// its address is the Jothi Guru Marudhar Kesari Building. The campus has the School of Architecture, hostels, canteens and
// wide playing grounds with a cricket ground and a running track.
//
// MAPPED (read from the record at build time): the site w35457616 (no terrain grid, so every part stands on the terrain
// heights its features carry); the main college building w1328504985 (11.9 m in the 2.5D) under the red tiled roofs the
// imagery shows; the court building r5299237 (10.2 m); the School of Architecture w1328504246 (13.6 m); the boys' hostel
// w355093183 (14.0 m); the canteens w355010535, w1328504248, w1328504249, w1328504981 and w1328504984; every other OSM
// building and satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023); the cricket
// and running track w1328505192 and the basketball courts w364529487 and w364529766 are the tiles' ground.
// NEIGHBOURS: the outline takes in a few of the houses along the north road (most of that row and the colony west of the
// grounds stand outside it and stay with the tiles); those inside are built plainly as houses at their measured heights.
// TRACED (Esri World Imagery, as offsets from the record's origin): the open playing grounds in the south, kept clear of
// trees; the main gate on the north road where the mapped drive w776264412 meets the outline.
// ILLUSTRATED: storeys and window rhythms, the colours (cream with red tiles and maroon trim), the gate's form and its
// board, the trees.
// Facts: the college's academic calendar 2024-25 (TEAM Trust 1972, 1984, 1994, 16.86 acres, the Jothi Guru Marudhar Kesari
// Building, Jyothi Nagar); Wikipedia "Misrimal Navajee Munoth Jain Engineering College". Sources: OSM; Esri World Imagery;
// Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, centreOf, colSite, finish, flagpole, flatBlock, gateAt, hash, oldBlock, pick, plantTrees, restBlocks, ringArea, wallAround } from './_citycol';
import { lean } from './_southit';

const ID = { MAIN: 'w1328504985', COURT: 'r5299237', ARCH: 'w1328504246', HOSTEL: 'w355093183' };
const GATE: [number, number] = [108, 138];
/** traced [east, north] boxes from the record's origin: the playing grounds; the house rows (north road) and the colony */
const GROUNDS: [number, number][] = [[-125, -220], [170, -220], [170, 62], [-125, 62]];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1994);
  const F = S.F;
  const gaps: [V2, number][] = [];
  const en = (p: V2): [number, number] => { const dx = p[0], dz = p[1]; const e = dx * F.east[0] + dz * F.east[1], n = dx * F.north[0] + dz * F.north[1]; return [e, n]; };

  const mf = S.feat(ID.MAIN);
  if (mf?.ring) {
    S.done.add(ID.MAIN);
    oldBlock(S.C, mf.ring, { wall: 'cream@0.4', trim: 'paintMaroon@0.4', floors: 3, top: S.hOf(mf, 11.9) + 1.6, roof: 'hip', tile: 'roofRed', pitch: 0.35, over: 0.8,
      win: 'rect', bay: 3.0, lit: 0.35, verandah: (e) => e.len > 40 });
  } else S.notes.push('Main building w1328504985 not in the record.');
  const ct = S.feat(ID.COURT);
  if (ct?.ring) {
    S.done.add(ID.COURT);
    oldBlock(S.C, ct.ring, { wall: 'cream', trim: 'paintMaroon', floors: 3, top: S.hOf(ct, 10.2) + 1.2, roof: 'hip', tile: 'roofRed', pitch: 0.35, win: 'rect', bay: 3,
      lit: 0.3, holes: ct.holes ?? [], verandah: (_e, court) => court });
  }
  const ar = S.ringOf(ID.ARCH);
  if (ar) { S.done.add(ID.ARCH); flatBlock(S, ar, S.hOf(S.feat(ID.ARCH), 13.6), { wall: 'white@0.35', trim: 'paintMaroon', shade: 'concrete', lit: 0.4 }); }
  const ho = S.ringOf(ID.HOSTEL);
  if (ho) { S.done.add(ID.HOSTEL); flatBlock(S, ho, S.hOf(S.feat(ID.HOSTEL), 14), { wall: 'cream', trim: 'white', shade: 'concrete', lit: 0.55 }); }

  // the neighbours inside the outline: houses along the north road and in the colony west of the grounds
  let houses = 0;
  for (const f of S.blds) {
    if (S.done.has(f.id) || f.n) continue;
    const [e, n] = en(centreOf(f.ring!));
    const row = n > 178 && ringArea(f.ring!) < 450, colony = e > -190 && e < -85 && n > -5 && n < 100 && ringArea(f.ring!) < 300;
    if (!row && !colony) continue;
    S.done.add(f.id);
    houses++;
    lean(S.C, f.ring!, S.hOf(f, 7), { wall: pick<MKey>(['offwhite', 'paintPink', 'cream', 'paintYellow', 'white', 'paintBlue'], hash(f.id)), roof: 'concrete', glass: 'darkGlass',
      floor: 3.1, band: 0.35, mode: 'home', share: 0.5, minEdge: 4, coping: 'white' });
  }
  const n = restBlocks(S, { walls: ['cream', 'offwhite', 'white'], trim: 'paintMaroon', shade: 'concrete', old: 0.3, oldRoof: 'hip', tile: 'roofRed', share: 0.3,
    homes: (f) => /hostel/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'MISRIMAL NAVAJEE MUNOTH JAIN ENGINEERING COLLEGE', kind: 'arch', span: 8, pier: 'cream', trim: 'paintMaroon',
    board: 'paintMaroon', color: '#fff0c8', clear: 5.2 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 12 + gt.n[1] * 10, gt.q[1] - gt.n[1] * 12 - gt.n[0] * 10], 10); }
  wallAround(S, gaps, { mat: 'cream', cop: 'paintMaroon' });
  plantTrees(S, 70, { palms: 0.25, avoid: [F.en([0, 0], GROUNDS)] });
  return finish(S, group, `MNM Jain Engineering College: the main college building under red tiles, the court building, the School of `
    + `Architecture, the boys' hostel, the canteens and ${n} other buildings on their mapped footprints at their 2.5D heights, beside the `
    + `playing grounds; ${houses} neighbouring houses that the outline takes in are built plainly; the gate is placed on the mapped drive `
    + `from the north road; storeys, colours and the gate are illustrated.`);
}
