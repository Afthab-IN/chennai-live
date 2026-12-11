// Indian Maritime University, Chennai: the university's headquarters and Chennai campus on about 300 acres at
// Semmancheri, between the East Coast Road and the Buckingham Canal (the university was formed in 2008; the Chennai
// campus descends from the National Institute of Port Management of 1984). A planned campus: a fan of radial roads
// round a central academic building with a round courtyard, entered from the east past a roundabout.
//
// MAPPED (read from the record at build time): the site r14030682 (two parts); the central building r14030900 with its
// courtyard (OSM inner ring, 13.5 m in the 2.5D); the domed blocks w1051225790 (14.4 m) and w1051225791 (8.6 m) east of
// it; the big hall w1051225806 (9.0 m); the carports w1051225767 to w1051225771; the flagpole n9660305350; every other
// OSM building and satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023, or OSM);
// the mapped pitch and track lines; the gate where the approach road leaves the site towards the East Coast Road.
// TRACED (Esri World Imagery): the round court of the central building with its fan-shaped stepped forecourt to the south
// (satellite footprint ocb196c76, built as a low stepped podium, not an 8 m building), the small dark-roofed pavilion
// in the roundabout's island (oaca0746b), the white domes on the roofs of w1051225790 and w1051225791, the athletics
// ground west of the hall, and the round overhead water tank at w1051225803.
// ILLUSTRATED: every facade, window rhythm and colour (white and cream with blue glass, from imagery and listing
// photographs), the gate's form and its letters, the stepped podium, the domes' size, the trees.
// GUESSED: w1051225803 carries 48.6 m in the 2.5D but its shadow in the imagery is short; it is built as an overhead
// water tank of 22 m. The tall block under construction north-west of the centre has no outline in the record and is
// not built.
// Sources: Wikipedia "Indian Maritime University"; IMU (imu.edu.in, headquarters at Semmancheri on 300 acres between
// ECR and OMR); ThePrint/PTI 23 Dec 2021 (functions at the Semmancheri headquarters); OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type BigSite, type MKey, type V2, inside, archGate, at, centreOf, faceTowards, finish, gateWhere, inset, pitches, rest,
  ringArea, ringEdges, seat, tank, trees, wall, yawOf, avenue,
} from './_bigcampus';
import { bigSite } from './_bigcampus';
import { courtLean, dome } from './_univ';
import { lean } from './_southit';

const ID = {
  CENTRE: 'r14030900', DOME1: 'w1051225790', DOME2: 'w1051225791', HALL: 'w1051225806', PLAZA: 'ocb196c76-1e63-4b',
  PAVILION: 'oaca0746b-b2f0-43', TANK: 'w1051225803', FLAG: 'n9660305350',
};

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 2008);
  const M = S.M;

  // ================================================================ the central building round its court
  const cr = S.claim(ID.CENTRE);
  if (cr) {
    const f = S.feat(ID.CENTRE)!;
    const h = S.hOf(f, 13.5);
    const res = courtLean(S.C, cr, f.holes ?? [], h, { wall: 'white', glass: 'glassBlue', floor: 3.4, band: 0.5, mode: 'office', share: 0.2, coping: 'paintBlue' });
    // a blue band at the parapet and the glazed entrance bays on the long faces
    for (const e of ringEdges(cr, 8)) {
      M.wallQuad('paintBlue', e, 0, e.len, res.top - 1.0, res.top - 0.6, 0.08);
      if (e.len > 14) M.wallQuad(M.rand() < 0.5 ? 'glassBlue' : 'glassBlue@0.613', e, e.len / 2 - 3, e.len / 2 + 3, res.y0 + 0.3, res.top - 1.2, 0.12);
    }
  }
  // the fan-shaped stepped forecourt south of it
  const pz = S.claim(ID.PLAZA);
  if (pz) {
    const st = seat(M, pz, 6);
    for (let k = 0; k < 3; k++) {
      const r = inset(pz, k * 1.6);
      if (r.length < 3 || ringArea(r) < 20) break;
      M.G.prism(k === 2 ? 'stone' : 'concrete', r, st.lo - 1.5, st.y + 0.45 * (k + 1), k === 2 ? 'stone' : 'concrete');
    }
  }

  // ================================================================ the two domed blocks east of the centre
  for (const [id, d] of [[ID.DOME1, 14.4], [ID.DOME2, 8.6]] as [string, number][]) {
    const r = S.claim(id);
    if (!r) continue;
    const h = S.hOf(S.feat(id), d);
    const res = lean(S.C, r, h, { wall: 'white', roof: 'concrete', glass: 'glassBlue', floor: 3.5, band: 0.5, mode: 'office', share: 0.2, minEdge: 5, coping: 'paintBlue', plant: false });
    // a white dome on a short drum on the roof, set off-centre towards the west as the imagery shows
    const c = centreOf(r), off = S.F.off(c, -6, 2);
    const p: V2 = inset(r, 6).length >= 3 && inside(off, inset(r, 6)) ? off : c;
    M.G.post('white', p[0], p[1], res.top - 0.2, res.top + 1.4, 4.2, 4.2, 16);
    dome(M, 'white', p, res.top + 1.4, 4.2, 4.0, 'round', 16, 5);
    M.G.post('gold', p[0], p[1], res.top + 5.3, res.top + 6.3, 0.15, 0.04, 6);
    // a glazed entrance porch on the face towards the roundabout (east)
    const e = faceTowards(r, S.F.east, 8);
    if (e) {
      M.wallBox('white', e, e.len / 2 - 4, e.len / 2 + 4, res.y0 + 3.6, res.y0 + 4.2, 4.0);
      for (const s of [-1, 1]) { const q = at(e, e.len / 2 + s * 3.6, 3.7); M.G.post('white', q[0], q[1], res.y0 - 0.3, res.y0 + 3.7, 0.25, 0.25, 8); }
    }
  }

  // ================================================================ the big hall
  const hall = S.claim(ID.HALL);
  if (hall) {
    const h = S.hOf(S.feat(ID.HALL), 9);
    const st = seat(M, hall, 10), top = st.y + h;
    M.G.walls('offwhite', hall, st.lo - 1.5, top);
    M.G.cap('steel', hall, top, 1);
    for (const e of ringEdges(hall, 10)) {
      M.wallQuad('paintBlue', e, 0, e.len, top - 0.8, top - 0.3, 0.06);
      M.wallQuad('darkGlass', e, 2, e.len - 2, st.y + 4.2, st.y + 5.6, 0.05);
      for (let u = 4; u < e.len - 2; u += 6) M.wallBox('white', e, u - 0.3, u + 0.3, st.y - 0.5, top, 0.35);
    }
  }

  // ================================================================ the pavilion in the roundabout, the water tank
  const pv = S.claim(ID.PAVILION);
  if (pv) {
    const c = centreOf(pv), g = M.g(c[0], c[1]);
    const R = Math.sqrt(ringArea(pv)) / 2;
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.G.post('white', c[0] + dx * R * 0.7, c[1] + dz * R * 0.7, g - 0.3, g + 4.2, 0.3, 0.3, 8);
    M.G.box('white', c[0], g + 4.5, c[1], R * 2, 0.6, R * 2, 0);
    M.G.post('darkSteel', c[0], c[1], g + 4.8, g + 4.8 + Math.min(4.5, S.hOf(S.feat(ID.PAVILION), 9) - 4.8), R * 1.35, 0.2, 4);
    M.G.box('granite', c[0], g + 0.2, c[1], R * 2.2, 0.8, R * 2.2, 0);
  }
  const tk = S.claim(ID.TANK);
  if (tk) tank(S, centreOf(tk), { h: 22, r: Math.min(6, Math.sqrt(ringArea(tk)) / 2) });

  // ================================================================ the flagpole
  const fl = S.feat(ID.FLAG);
  if (fl?.pt) {
    const g = M.g(fl.pt[0], fl.pt[1]);
    M.G.box('granite', fl.pt[0], g + 0.3, fl.pt[1], 3, 1.2, 3, 0);
    M.G.post('white', fl.pt[0], fl.pt[1], g + 0.9, g + 15, 0.12, 0.06, 8);
    M.G.box('paintOrange', fl.pt[0] + 0.9, g + 14.4, fl.pt[1], 1.8, 0.4, 0.03, 0);
    M.G.box('white', fl.pt[0] + 0.9, g + 14.0, fl.pt[1], 1.8, 0.4, 0.03, 0);
    M.G.box('paintGreen', fl.pt[0] + 0.9, g + 13.6, fl.pt[1], 1.8, 0.4, 0.03, 0);
  }

  // ================================================================ every other building
  const n = rest(S, { walls: ['white', 'offwhite', 'white', 'cream'], trim: 'paintBlue', glass: 'glassBlue', hostel: ['cream', 'offwhite'] });

  // ================================================================ grounds: pitches, the gate, the wall, trees
  pitches(S);
  const gate = gateWhere(S, /East Coast Road/);
  if (gate) archGate(S, group, gate, { name: 'INDIAN MARITIME UNIVERSITY', span: 14, h: 9, mat: 'white', trim: 'paintBlue', letters: 'sign' });
  else S.notes.push('No mapped road crosses the outline towards the East Coast Road; no gate built.');
  wall(S, gate ? [[gate.p, 10]] : [], { mat: 'white', cop: 'paintBlue' });
  // the approach avenue: palms along the campus road from the gate
  if (gate?.road?.line) avenue(S, gate.road.line, { palm: true, step: 14, off: 7 });
  const nt = trees(S, 140, { minGap: 14, palms: 0.2 });

  finish(S, group);
  S.notes.unshift(`Indian Maritime University (Semmancheri headquarters): the central building round its court with the stepped `
    + `forecourt, the two domed blocks by the roundabout, the big hall, the pavilion in the roundabout, the flagpole and ${n} other `
    + `buildings and carports on their mapped footprints at their 2.5D heights; the entrance arch on the road to the ECR, the `
    + `compound wall and ${nt} trees. Facades, colours, domes and the gate are illustrated from imagery; the 48.6 m 2.5D height `
    + `of a small round building is taken as an error and it is built as a water tank.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
export type { BigSite, MKey };
void yawOf;
