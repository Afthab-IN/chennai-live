// Alagappa College of Technology (AC Tech), Guindy: founded in 1944 with Dr. Alagappa Chettiar's gift of Rs 5 lakh to the
// University of Madras for chemical engineering, textile and leather technology; part of Anna University since 1978. Its
// campus on Sardar Patel Road lies between the College of Engineering, Guindy (a separate landmark, never built here) and
// the Adyar side; the university's archive shows its building plan of 1944 and a general view of 1950.
//
// MAPPED (read from the record at build time): the site w185284099 (no terrain grid, so every part stands on the terrain
// heights its features carry); the main building r2062934 round its court (15.7 m in the 2.5D); the Department of
// Textile Technology r2062932 round its court (12.5 m), under the dark tiled roofs the imagery shows; the white block on
// the Google footprint o30059699-790e-45 (16.0 m); the canteen w1349741072, the telephone hub w1349741073, the workshop
// w184109042 and every other OSM building and satellite footprint whose centre lies in the site, at its measured height
// (Google 2.5D, 2023); the statue of Alagappa Chettiar n11491422457 in its round garden w152586722 before the main
// building; the badminton court w152586687.
// TRACED (Esri World Imagery): the main building's entrance bay on its south front and the stair tower with tall white
// fins in its court; the round garden west of the textile block; the main gate on Sardar Patel Road where the mapped drive
// w151679754 meets the outline.
// ILLUSTRATED: storeys, window rhythms and colours (stone grey with white trim, as the roofs and walls read from above),
// the entrance bay's height and lettering, the statue's pose, the gate's form and its board.
// Facts: annauniv.edu/act "About us" (1943 gift, 1944, the departments, 1978); the ACT site's archive photograph titles
// (building plan 1944, general view 1950). Sources: OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, centreOf, colSite, finish, flagpole, flatBlock, gateAt, oldBlock, plantTrees, restBlocks, ringEdges, wallAround, at, yawOf } from './_citycol';
import { statue } from './_saracenic';

const ID = { MAIN: 'r2062934', TEXTILE: 'r2062932', WHITE: 'o30059699-790e-45', GARDEN: 'w152586722', STATUE: 'n11491422457' };
const GATE: [number, number] = [29, -95];
/** traced [east, north] from the main building's centroid: the finned stair tower in its court */
const STAIR: [number, number] = [-36, 8];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1944);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  const mf = S.feat(ID.MAIN);
  if (mf?.ring) {
    S.done.add(ID.MAIN);
    const h = S.hOf(mf, 15.7);
    const front = ringEdges(mf.ring, 15).filter((e) => e.n[0] * F.north[0] + e.n[1] * F.north[1] < -0.7).sort((a, b) => b.len - a.len)[0];
    const res = oldBlock(S.C, mf.ring, { wall: 'stone@0.4', trim: 'white@0.4', floors: 4, top: h, roof: 'flat', parapet: 1.0, parapetMat: 'white', win: 'rect', bay: 3.0,
      ww: 1.6, lit: 0.35, holes: mf.holes ?? [], verandah: (_e, court) => court });
    if (front) {
      // the entrance bay: proud of the front, rising over the parapet, the name across it
      const u = front.len * 0.45;
      M.wallBox('stone@0.45', front, u - 7, u + 7, res.y0 - 1, h + res.y0 + 3, 3.2);
      M.wallBox('white@0.45', front, u - 7.3, u + 7.3, h + res.y0 + 3, h + res.y0 + 3.5, 3.5);
      for (let k = -2; k <= 2; k++) M.wallBox('white', front, u + k * 2.6 - 0.25, u + k * 2.6 + 0.25, res.y0 + 4, h + res.y0 + 1.5, 3.5);
      M.wallBox('darkGlass@0.613', front, u - 6.2, u + 6.2, res.y0 + 4.2, h + res.y0 + 1.2, 3.25);
      M.wallBox('white', front, u - 5, u + 5, res.y0 + 3.4, res.y0 + 3.8, 6.5);
      for (const s of [-4.6, 4.6]) { const p = at(front, u + s, 6.1); M.G.post('white', p[0], p[1], res.y0, res.y0 + 3.4, 0.3, 0.3, 8); }
      const lp = at(front, u, 3.27);
      const m = S.kit.textPanel('ALAGAPPA COLLEGE OF TECHNOLOGY', { height: 0.6, color: '#2d3a5a', bg: null, glow: 0.35 });
      const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
      if (w > 12.5) m.scale.setScalar(12.5 / w);
      m.position.set(lp[0] + front.n[0] * 0.03, h + res.y0 + 2.3, lp[1] + front.n[1] * 0.03);
      m.rotation.y = yawOf(front.n);
      group.add(m);
    }
    // the stair tower with tall white fins in the court
    const sc = F.off(centreOf(mf.ring), STAIR[0], STAIR[1]), g = M.g(sc[0], sc[1]);
    M.G.box('stone', sc[0], g + (h + 2.5) / 2, sc[1], 6, h + 2.5, 14, Math.atan2(F.east[0], F.east[1]));
    for (let k = -6; k <= 6; k += 1.5) { const p = F.off(sc, 3.2, k); M.G.box('white', p[0], g + (h + 2) / 2, p[1], 0.5, h + 2, 0.25, Math.atan2(F.east[0], F.east[1])); }
  } else S.notes.push('Main building r2062934 not in the record.');
  const tx = S.feat(ID.TEXTILE);
  if (tx?.ring) {
    S.done.add(ID.TEXTILE);
    oldBlock(S.C, tx.ring, { wall: 'cream', trim: 'white', floors: 3, top: S.hOf(tx, 12.5) + 1.2, roof: 'hip', tile: 'brick', pitch: 0.4, win: 'rect', bay: 3, lit: 0.3,
      holes: tx.holes ?? [], verandah: (_e, court) => court });
  }
  const wb = S.ringOf(ID.WHITE);
  if (wb) { S.done.add(ID.WHITE); flatBlock(S, wb, S.hOf(S.feat(ID.WHITE), 16), { wall: 'white', trim: 'offwhite', shade: 'offwhite', lit: 0.4 }); }

  // the statue of Alagappa Chettiar in its round garden, facing the road
  const st = S.kit.features(lm, (f) => f.id === ID.STATUE)[0]?.pt ?? (S.ringOf(ID.GARDEN) ? centreOf(S.ringOf(ID.GARDEN)!) : null);
  if (st) {
    const g = M.g(st[0], st[1]);
    M.G.post('concrete', st[0], st[1], g - 0.3, g + 0.3, 3.2, 3.2, 16);
    statue(S.C.P, st[0], st[1], g + 0.3, Math.atan2(-F.north[0], -F.north[1]), { base: 1.0, die: 1.8, fig: 2.4, stone: 'granite', body: 'bronze' });
  }
  const n = restBlocks(S, { walls: ['cream', 'stone', 'offwhite'], trim: 'white', shade: 'concrete', old: 0.3, oldRoof: 'flat', share: 0.35 });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'ALAGAPPA COLLEGE OF TECHNOLOGY', kind: 'arch', span: 8,
    pier: 'stone', trim: 'white', board: 'paintMaroon', color: '#ffffff', clear: 5.2 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 12 + gt.n[1] * 9, gt.q[1] - gt.n[1] * 12 - gt.n[0] * 9], 10); }
  wallAround(S, gaps, { mat: 'cream', cop: 'concrete' });
  plantTrees(S, 45, { palms: 0.1, avoid: S.ringOf(ID.GARDEN) ? [S.ringOf(ID.GARDEN)!] : [] });
  return finish(S, group, `Alagappa College of Technology: the main building of four storeys round its court with its entrance bay on Sardar `
    + `Patel Road and the finned stair tower in its court, the textile department under dark tiles, the white block and ${n} other buildings `
    + `on their mapped footprints at their 2.5D heights, and the statue of Alagappa Chettiar in its round garden; the entrance bay and stair `
    + `tower are traced from imagery, the gate placed on the mapped drive; colours, lettering, the statue's pose and the gate are illustrated.`);
}
