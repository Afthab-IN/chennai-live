// Sri Venkateswara College of Engineering (SVCE), Pennalur, Sriperumbudur, on the Chennai to Bengaluru highway: founded
// in 1985 by the Sri Venkateswara Educational and Health Trust, beside Nemmili Lake. Its central library is named after
// Dr. A. C. Muthiah; the campus at Pennalur dates from 1991.
//
// MAPPED (read from the record at build time): the site w23649046 (no terrain grid: the ground follows the features'
// own terrain heights, 40 to 46 m); the Dr. A. C. Muthiah Central Library w1133077816 (3 levels, 20 m in the 2.5D); CRB 4
// w1133077818 and CRB 5 w1110526225; the Multi Purpose Hall w1133077821 (a theatre, 12.3 m); the SVCE Temple
// n454196431; the hostel and quarters points (Ladies Hostels 1 and 2, Men's Hostels 1 to 5, the faculty and staff
// quarters), whose buildings are built as residential blocks; the SVCE pond w1064859721; every other OSM building and
// satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023); the gate where a mapped
// campus road crosses the outline on the south-east, towards the highway.
// ILLUSTRATED: every facade and colour (cream with maroon bands), the library's glass front, the temple's form, the
// gate's form and letters, the trees.
// Sources: SVCE (Wikipedia and directories: established 1985, moved to Pennalur in 1991; the Sri Venkateswara Educational and Health Trust); OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, archGate, bigSite, centreOf, faceTowards, finish, gateWhere, lean, pitches, rest, ringEdges, seat, trees, wall } from './_bigcampus';
import { shrine } from './_univ';

const ID = { LIB: 'w1133077816', HALL: 'w1133077821', TEMPLE: 'n454196431' };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1985);
  const M = S.M;
  const lib = S.claim(ID.LIB);
  if (lib) {
    const res = lean(S.C, lib, S.hOf(S.feat(ID.LIB), 20), { wall: 'cream', roof: 'concrete', glass: 'glassBlue', floor: 4.6, band: 0.5, mode: 'office', share: 0.25, coping: 'paintMaroon' });
    for (const e of ringEdges(lib, 6)) M.wallQuad('paintMaroon', e, 0, e.len, res.top - 1.1, res.top - 0.5, 0.08);
    const e = faceTowards(lib, S.F.dir(1, -1), 8);
    if (e) {
      M.wallQuad('glassBlue@0.613', e, e.len * 0.3, e.len * 0.7, res.y0 + 0.4, res.top - 1.4, 0.14);
      M.wallBox('cream', e, e.len * 0.28, e.len * 0.72, res.y0 + 4.2, res.y0 + 4.8, 4);
    }
  }
  const hall = S.claim(ID.HALL);
  if (hall) {
    const st = seat(M, hall, 6), top = st.y + S.hOf(S.feat(ID.HALL), 12.3);
    M.G.walls('cream', hall, st.lo - 1.5, top);
    M.G.cap('steel', hall, top, 1);
    for (const e of ringEdges(hall, 8)) { M.wallQuad('paintMaroon', e, 0, e.len, top - 1.2, top - 0.5, 0.08); M.wallQuad('darkGlass', e, 2, e.len - 2, top - 3.6, top - 2.4, 0.05); }
  }
  const tp = S.feat(ID.TEMPLE);
  if (tp?.pt) shrine(M, tp.pt, M.g(tp.pt[0], tp.pt[1]), Math.atan2(-S.F.east[1], S.F.east[0]), 1.2, { wall: 'lime', tower: 'lime', band: 'templeRed' });
  const homes: V2[] = S.kit.features(S.lm, (f) => f.k === 'point' && /Hostel|Quarters/i.test(f.n ?? '')).map((f) => f.pt!).filter(Boolean);
  const n = rest(S, { walls: ['cream', 'offwhite', 'cream'], trim: 'paintMaroon', glass: 'darkGlass', hostel: ['offwhite', 'cream', 'white'], homeAt: homes, litHostel: 0.55 });
  const np = pitches(S);
  const gate = gateWhere(S, S.F.off(centreOf(S.site), 350, -450));
  if (gate) archGate(S, group, gate, { name: 'SRI VENKATESWARA COLLEGE OF ENGINEERING', span: 12, h: 8.5, beam: 2.4, mat: 'cream', trim: 'paintMaroon' });
  wall(S, gate ? [[gate.p, 10]] : [], { mat: 'cream', cop: 'paintMaroon' });
  const nt = trees(S, 160, { minGap: 10, palms: 0.12 });
  finish(S, group);
  S.notes.unshift(`Sri Venkateswara College of Engineering: the Dr. A. C. Muthiah Central Library with its glass front, the Multi `
    + `Purpose Hall, the temple and ${n} other blocks, hostels and quarters on their mapped footprints at their 2.5D heights; equipment `
    + `on ${np} pitches, the gate towards the highway, the compound wall and ${nt} trees. Facades, colours, the temple and the gate are `
    + `illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
