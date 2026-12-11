// The New College, 147 Peters Road, Royapettah: founded in 1951 by the Muslim Educational Association of Southern India
// (MEASI), which bought the 12-acre Association Garden with its two-storey colonial house in 1949. Nazir Husain Hall
// followed in 1952, the Burma Malaya science block in 1954, the New College Masjid (opened 17 April 1959) and the physics
// block in 1959, and the hostel from 1960. MEASI's institutes of architecture, management and IT share the campus.
//
// MAPPED (read from the record at build time): the site w23954873 (no terrain grid, so every part stands on the terrain
// heights its features carry); the court building on Peters Road r5296026 (8.2 m in the 2.5D), with the red tiled roofs
// the imagery shows; the court building r5298903 (9.4 m); the big block w356238713 (14.2 m); every other OSM building and
// satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023); the playground and the
// basketball court are the tiles' ground; the foot bridge w1266909451 with its steps w1266909449 is left to the tiles.
// TRACED (Esri World Imagery, as offsets from the record's origin): the round hall under a green dome with a lantern
// between the two court buildings, which no OSM building maps, and a white minaret north of it; the main gate on Peters
// Road where the mapped drive w240461912 meets the outline.
// ILLUSTRATED: that the round domed hall is the masjid (its place and form fit, but no photograph confirms it), its height,
// the minaret's form, storeys and window rhythms, the colours of the plain blocks, the gate's form and its board in
// English and Tamil (the record's Tamil name).
// Facts: thenewcollege.edu.in timelines (1949, 1951, the halls and blocks, the masjid 1956 to 1959, the hostel 1960); the
// college's self-study report (13 acres, six blocks, a 1,000-seat auditorium, a playground with a gallery and pavilion,
// the masjid recently renovated). Sources: OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, colSite, finish, flagpole, flatBlock, gateAt, oldBlock, plantTrees, restBlocks, wallAround } from './_citycol';
import { dome } from './_univ';

const ID = { FRONT: 'r5296026', COURT: 'r5298903', BIG: 'w356238713' };
/** traced [east, north] from the record's origin */
const MASJID: [number, number] = [-7, -37];
const MINARET: [number, number] = [-3, 7];
const GATE: [number, number] = [28, 86];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1951);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  const fr = S.feat(ID.FRONT);
  if (fr?.ring) {
    S.done.add(ID.FRONT);
    oldBlock(S.C, fr.ring, { wall: 'white@0.4', trim: 'paintGreen@0.4', floors: 2, top: S.hOf(fr, 8.2) + 1.6, roof: 'hip', tile: 'terracotta', pitch: 0.4, over: 0.8,
      win: 'tall', bay: 3.0, lit: 0.3, holes: fr.holes ?? [], verandah: (_e, court) => court });
  }
  const ct = S.feat(ID.COURT);
  if (ct?.ring) {
    S.done.add(ID.COURT);
    oldBlock(S.C, ct.ring, { wall: 'cream', trim: 'white', floors: 3, top: S.hOf(ct, 9.4) + 0.6, roof: 'flat', parapet: 0.9, win: 'rect', bay: 3.0, lit: 0.35,
      holes: ct.holes ?? [], verandah: (_e, court) => court });
  }
  const bg = S.ringOf(ID.BIG);
  if (bg) { S.done.add(ID.BIG); flatBlock(S, bg, S.hOf(S.feat(ID.BIG), 14.2), { wall: 'cream', trim: 'paintGreen', shade: 'concrete', lit: 0.35 }); }

  // the round hall under its green dome (taken to be the masjid) and the white minaret
  const mc = F.off([0, 0], MASJID[0], MASJID[1]), g = M.g(mc[0], mc[1]), R = 12.5, wh = 8.5;
  M.G.post('white@0.45', mc[0], mc[1], g - 1.5, g + wh, R, R, 24);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, p: V2 = [mc[0] + Math.cos(a) * (R + 0.05), mc[1] + Math.sin(a) * (R + 0.05)];
    M.G.box('darkGlass@0.613', p[0], g + 3.6, p[1], 1.3, 3.6, 0.1, -a + Math.PI / 2);
  }
  M.G.post('paintGreen', mc[0], mc[1], g + wh - 0.5, g + wh, R + 0.5, R + 0.5, 24);
  dome(M, 'paintGreen@0.3', mc, g + wh, R - 0.4, 6.5, 'round', 20, 6);
  M.G.post('white', mc[0], mc[1], g + wh + 6.3, g + wh + 8.0, 1.4, 1.4, 8);
  dome(M, 'paintGreen', mc, g + wh + 8.0, 1.5, 1.4, 'bulb', 10, 3);
  M.G.post('gold', mc[0], mc[1], g + wh + 9.4, g + wh + 10.6, 0.08, 0.04, 4);
  const mn = F.off([0, 0], MINARET[0], MINARET[1]), gm = M.g(mn[0], mn[1]);
  M.G.post('white@0.45', mn[0], mn[1], gm - 1, gm + 16, 1.3, 1.1, 8);
  M.G.post('paintGreen', mn[0], mn[1], gm + 11, gm + 11.6, 1.7, 1.7, 8);
  M.G.post('white', mn[0], mn[1], gm + 16, gm + 18.2, 0.8, 0.8, 8);
  dome(M, 'paintGreen', mn, gm + 18.2, 0.95, 1.4, 'bulb', 10, 3);
  M.G.post('gold', mn[0], mn[1], gm + 19.6, gm + 20.6, 0.07, 0.03, 4);

  const n = restBlocks(S, { walls: ['cream', 'white', 'offwhite', 'cream'], trim: 'white', shade: 'concrete', old: 0.2, oldRoof: 'flat', share: 0.35,
    homes: (f) => /hostel/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'THE NEW COLLEGE', ta: 'புதுக்கல்லூரி', kind: 'arch', span: 8, pier: 'white', trim: 'paintGreen',
    board: 'paintGreen', color: '#ffffff', clear: 5.2 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 14 + gt.n[1] * 8, gt.q[1] - gt.n[1] * 14 - gt.n[0] * 8], 10); }
  wallAround(S, gaps, { mat: 'white', cop: 'paintGreen' });
  const keep: V2[] = [];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; keep.push([mc[0] + Math.cos(a) * (R + 5), mc[1] + Math.sin(a) * (R + 5)]); }
  plantTrees(S, 60, { palms: 0.2, avoid: [keep] });
  return finish(S, group, `The New College: the court building on Peters Road under red tiles, the second court building, the big block, the round `
    + `hall under a green dome between them (taken to be the 1959 masjid) with a white minaret, and ${n} other buildings on their mapped `
    + `footprints at their 2.5D heights; the domed hall and minaret are traced from imagery, the gate placed where the mapped drive meets `
    + `Peters Road; the identification of the masjid, heights of the dome and minaret, colours and the gate are illustrated.`);
}
