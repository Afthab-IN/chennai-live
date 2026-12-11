// The Tamil Nadu Dr. M.G.R. Medical University, 69 Anna Salai, Guindy: created by the Act of 1987, the state's university
// for medicine and the health sciences; its administrative complex on the "Nawab Garden" land allotted in 1992 has been in
// use since 12 June 1994. The campus also holds the university's auditorium and guest house, between Anna Salai and the
// Guindy race course.
//
// MAPPED (read from the record at build time): the site w32544617 (no terrain grid, so every part stands on the terrain
// heights its features carry); the administrative complex r5416470 round its courts (21.1 m in the 2.5D); the domed
// entrance pavilion on the Google footprint o0c500d30-f56b-47 (13.6 m) on its north side; the hall under the faceted
// white roof w355075043 (8.5 m), taken to be the auditorium; the court building r5301796 (6.8 m), taken to be the guest
// house; every other OSM building and satellite footprint whose centre lies in the site, at its measured height (Google
// 2.5D, 2023). TNPL's tower w354539738 stands outside the outline and is left to the tiles.
// TRACED (Esri World Imagery): the white dome over the entrance pavilion and the auditorium's faceted roof; the main gate
// on the Anna Salai side where the mapped drive w220575647 meets the outline.
// ILLUSTRATED: storeys and window rhythms, the colours (white and cream with maroon trim; not read from a photograph),
// which halls are the auditorium and the guest house, the gate's form and its board in English and Tamil (the record's
// Tamil name).
// Facts: tnmgrmu.ac.in "The University" (the 1987 Act, Nawab Garden allotted 1992, in use from 12 June 1994, 69 Anna
// Salai). Sources: OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, centreOf, colSite, finish, flagpole, gateAt, oldBlock, plantTrees, restBlocks, seat, wallAround } from './_citycol';
import { dome } from './_univ';

const ID = { ADMIN: 'r5416470', DOME: 'o0c500d30-f56b-47', AUDI: 'w355075043', GUEST: 'r5301796' };
const GATE: [number, number] = [-8, 107];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1987);
  const M = S.M, F = S.F;
  const gaps: [V2, number][] = [];

  const ad = S.feat(ID.ADMIN);
  if (ad?.ring) {
    S.done.add(ID.ADMIN);
    oldBlock(S.C, ad.ring, { wall: 'offwhite@0.4', trim: 'paintMaroon@0.4', floors: 5, top: S.hOf(ad, 21.1), roof: 'flat', parapet: 1.0, parapetMat: 'paintMaroon',
      win: 'rect', bay: 3.0, lit: 0.4, holes: ad.holes ?? [], verandah: (_e, court) => court });
  } else S.notes.push('Administrative complex r5416470 not in the record.');
  // the domed entrance pavilion
  const dr = S.ringOf(ID.DOME);
  if (dr) {
    S.done.add(ID.DOME);
    const c = centreOf(dr), st = seat(M, dr), h = S.hOf(S.feat(ID.DOME), 13.6), R = Math.max(3.5, Math.sqrt(181 / Math.PI) * 0.95);
    M.G.post('white@0.45', c[0], c[1], st.lo - 1.5, st.y + h - R * 0.9, R, R, 16);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, p: V2 = [c[0] + Math.cos(a) * (R + 0.3), c[1] + Math.sin(a) * (R + 0.3)];
      M.G.post('cream', p[0], p[1], st.y, st.y + h - R * 0.9, 0.35, 0.35, 8);
    }
    M.G.post('paintMaroon', c[0], c[1], st.y + h - R * 0.9, st.y + h - R * 0.9 + 0.5, R + 0.6, R + 0.6, 16);
    dome(M, 'white@0.45', c, st.y + h - R * 0.9 + 0.5, R, R * 0.85, 'round', 16, 5);
    M.G.post('gold', c[0], c[1], st.y + h + 0.3, st.y + h + 1.6, 0.12, 0.04, 6);
  }
  // the auditorium under its faceted white roof
  const au = S.ringOf(ID.AUDI);
  if (au) {
    S.done.add(ID.AUDI);
    const c = centreOf(au), st = seat(M, au), h = S.hOf(S.feat(ID.AUDI), 8.5), top = st.y + h - 1.8;
    M.G.walls('cream@0.35', au, st.lo - 1.5, top);
    for (let i = 0; i < au.length; i++) {
      const a = au[i], b = au[(i + 1) % au.length], m: V2 = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]];
      M.G.triF('white', [a[0], top, a[1]], [b[0], top, b[1]], [c[0], st.y + h + 2.0, c[1]], [m[0], 4, m[1]]);
      M.G.quad('paintMaroon', [a[0], top - 0.6, a[1]], [b[0], top - 0.6, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], [m[0], 0, m[1]]);
    }
  }
  const gu = S.feat(ID.GUEST);
  if (gu?.ring) {
    S.done.add(ID.GUEST);
    oldBlock(S.C, gu.ring, { wall: 'cream', trim: 'white', floors: 2, top: S.hOf(gu, 6.8) + 0.8, roof: 'flat', parapet: 0.9, win: 'rect', bay: 3, lit: 0.45,
      holes: gu.holes ?? [], verandah: (_e, court) => court });
  }
  const n = restBlocks(S, { walls: ['cream', 'offwhite', 'white'], trim: 'white', shade: 'concrete', old: 0, share: 0.3 });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'THE TAMIL NADU DR. M.G.R. MEDICAL UNIVERSITY', ta: 'தமிழ்நாடு டாக்டர் எம்.ஜி.ஆர் மருத்துவப் பல்கலைக்கழகம்', taFirst: true,
    kind: 'arch', span: 8, pier: 'offwhite', trim: 'paintMaroon', board: 'paintMaroon', color: '#fff2d0', clear: 5.4 });
  if (gt) { gaps.push(gt.gap); flagpole(S, [gt.q[0] - gt.n[0] * 18, gt.q[1] - gt.n[1] * 18], 11); }
  wallAround(S, gaps, { mat: 'offwhite', cop: 'paintMaroon' });
  plantTrees(S, 80, { palms: 0.1, r0: 3.5, r1: 7 });
  return finish(S, group, `Tamil Nadu Dr. M.G.R. Medical University: the 1994 administrative complex of five storeys round its courts with its `
    + `domed entrance pavilion, the auditorium under its faceted white roof, the guest house and ${n} other buildings on their mapped footprints `
    + `at their 2.5D heights; the dome and roof are traced from imagery and the gate placed on the mapped drive from Anna Salai; colours, `
    + `storeys and the gate are illustrated.`);
}
