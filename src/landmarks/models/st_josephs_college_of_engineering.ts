// St. Joseph's College of Engineering, Jeppiaar Nagar off the Rajiv Gandhi Salai (OMR) at Semmancheri: a college of the
// Jeppiaar group founded in 1994, west of Sathyabama and Jeppiaar Engineering College. Rows of long teaching blocks
// under red tiled roofs, a round domed hall, a D-shaped hall, a fan-shaped open-air theatre under a white canopy, three
// small shrines, a running track and a big quadrangle to the south.
//
// MAPPED (read from the record at build time): the site w540117491; the round domed hall w1067922654 (23.8 m in the
// 2.5D); the D-shaped hall w1067922672; the fan-shaped theatre w1067922675; the Library w1067922665; the quadrangle
// r14231350 and the rows of blocks w1067922663 to w1067922691; the shrines w1067922685, w1067922686 and w1067922687;
// the pavilion w1067922662 by the track pitch w1067922660; every other OSM building and satellite footprint whose
// centre lies in the site, at its measured height (Google 2.5D, 2023); the gate where a mapped campus road crosses the
// outline on the east.
// TRACED (Esri World Imagery): the red tiled hipped roofs of the long blocks, the blue-grey dome of the round hall, the
// red roof of the D-shaped hall, the white stepped canopy of the theatre.
// ILLUSTRATED: every facade and colour (cream walls), the shrines' form (small white chapels with a cross, the college
// being a Catholic foundation), the gate's form and its letters, the trees.
// Sources: St. Joseph's College of Engineering (directories: founded 1994 by the Jeppiaar Educational Trust; not confirmed on an official page); OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, archGate, bigSite, centreOf, finish, gateWhere, inset, pitches, rest, ringArea, ringEdges, seat, trees, wall } from './_bigcampus';
import { dome } from './_univ';
import { lean } from './_southit';

const ID = { DOME: 'w1067922654', DHALL: 'w1067922672', FAN: 'w1067922675', SHRINES: ['w1067922685', 'w1067922686', 'w1067922687'] };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1994);
  const M = S.M;

  // ================================================================ the round domed hall
  const dr = S.claim(ID.DOME);
  if (dr) {
    const c = centreOf(dr), R = Math.sqrt(ringArea(dr) / Math.PI), st = seat(M, dr, 4), h = S.hOf(S.feat(ID.DOME), 23.8);
    const wallTop = st.y + Math.max(8, h - R * 0.55 - 1.2);
    M.G.post('cream', c[0], c[1], st.lo - 1.5, wallTop, R, R, 24);
    for (let k = 0; k < 2; k++) M.G.post('darkGlass', c[0], c[1], st.y + 2.5 + k * 4.5, st.y + 4.2 + k * 4.5, R + 0.05, R + 0.05, 24);
    M.G.post('paintMaroon', c[0], c[1], wallTop - 0.6, wallTop, R + 0.25, R + 0.25, 24);
    dome(M, 'roofBlue', c, wallTop, R * 0.98, Math.max(2, st.y + h - wallTop - 1.2), 'round', 20, 6);
    M.G.post('white', c[0], c[1], st.y + h - 1.3, st.y + h, 0.4, 0.15, 8);
    M.G.box('white', c[0], st.y + h + 0.6, c[1], 0.15, 1.2, 0.15, 0);
  }
  // ================================================================ the D-shaped hall under its red roof
  const dh = S.claim(ID.DHALL);
  if (dh) {
    const st = seat(M, dh, 4), h = S.hOf(S.feat(ID.DHALL), 16.1), top = st.y + h - 3;
    M.G.walls('cream', dh, st.lo - 1.5, top);
    for (const e of ringEdges(dh, 3)) M.wallQuad('darkGlass', e, 0.5, e.len - 0.5, st.y + 3, st.y + 4.4, 0.05);
    const c = centreOf(dh), inner = inset(dh, Math.sqrt(ringArea(dh)) * 0.3);
    M.G.cap('roofRed', dh, top, 1);
    if (inner.length >= 3) M.G.prism('roofRed', inner, top, top + 3);
    void c;
  }
  // ================================================================ the fan-shaped open-air theatre under a white canopy
  const fan = S.claim(ID.FAN);
  if (fan) {
    const st = seat(M, fan, 4), h = S.hOf(S.feat(ID.FAN), 13.2);
    lean(S.C, fan, Math.max(4, h * 0.45), { wall: 'cream', roof: 'concrete', mode: 'none', coping: null });
    const c = centreOf(fan);
    for (let k = 0; k < 3; k++) {
      const r = inset(fan, 2 + k * 5);
      if (r.length < 3 || ringArea(r) < 30) break;
      M.G.prism('membrane', r, st.y + h * 0.45 + k * 1.8, st.y + h * 0.45 + (k + 1) * 1.8, 'membrane');
    }
    void c;
  }
  // ================================================================ the shrines: small white chapels with a cross
  for (const id of ID.SHRINES) {
    const r = S.claim(id);
    if (!r) continue;
    const c = centreOf(r), st = seat(M, r, 3), h = Math.max(3.2, S.hOf(S.feat(id), 3.2));
    M.G.walls('white', r, st.lo - 1, st.y + h);
    M.G.cap('roofBlue', r, st.y + h, 1);
    M.G.box('white', c[0], st.y + h + 1.0, c[1], 0.18, 2.0, 0.18, 0);
    const e = ringEdges(r, 1)[0];
    M.G.box('white', c[0], st.y + h + 1.4, c[1], 0.9, 0.16, 0.16, e ? Math.atan2(-e.t[1], e.t[0]) : 0);
  }

  // ================================================================ every other building
  const n = rest(S, {
    walls: ['cream', 'offwhite', 'cream'], trim: 'paintMaroon', glass: 'darkGlass', hostel: ['offwhite', 'cream'],
    pitched: 'roofRed', pitchedShare: 0.85, floor: 3.5, litHostel: 0.55,
  });
  const np = pitches(S, { flood: false });
  const c = centreOf(S.site);
  const gate = gateWhere(S, S.F.off(c, 1500, 0));
  if (gate) archGate(S, group, gate, { name: "ST. JOSEPH'S COLLEGE OF ENGINEERING", span: 12, h: 8.5, beam: 2.4, mat: 'cream', trim: 'paintMaroon', kind: 'roof', roof: 'roofRed' });
  wall(S, gate ? [[gate.p, 10]] : [], { mat: 'cream', cop: 'paintMaroon' });
  const nt = trees(S, 150, { minGap: 9, palms: 0.15 });
  finish(S, group);
  S.notes.unshift(`St. Joseph's College of Engineering: the round domed hall, the D-shaped hall, the fan-shaped theatre under its `
    + `white canopy, three small shrines and ${n} teaching blocks and other buildings on their mapped footprints at their 2.5D `
    + `heights, most under red tiled roofs; equipment on ${np} pitches, the gate on the east, the compound wall and ${nt} trees. `
    + `Facades, colours, the shrines' form and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}

export type { V2 };
