// B. S. Abdur Rahman Crescent Institute of Science and Technology, Vandalur: the Crescent Engineering College of 1984,
// a deemed university since 2009, on the Vandalur to Kelambakkam road beside the Vandalur flyover, north of the
// Kilambakkam bus terminus. Its estate lists a main building and annex of G+3 (about 135,000 sq ft), a college mosque of
// G+1 (about 10,500 sq ft), hostels, a pool and a large playground.
//
// MAPPED (read from the record at build time): the site w158851236 (no terrain grid: the ground follows the features'
// own terrain heights, 35 to 45 m); the courtyard block w1237753917 (20.6 m in the 2.5D) and the four blocks
// w1237753918 to w1237753921 (21 to 28 m); the bus shelter w1065815374; the hostel point n1709854634; every other OSM
// building and the many satellite footprints whose centres lie in the site, at their measured heights (Google 2.5D,
// 2023); the gate where the road named "BS Abdur Rahman University Gate" crosses the outline.
// ILLUSTRATED: every facade and colour (cream with green bands, the institution's colour), the gate's form and its
// letters, the trees. The main clock tower that a campus planning study names could not be placed from imagery and is
// not built; the mosque is not identified among the mapped footprints and is built plainly if it is one of them.
// Sources: crescent.education, "Campus Infrastructure 2019" and "Building facilities" (main building G+3, mosque G+1);
// Wikipedia "B. S. Abdur Rahman Crescent Institute of Science and Technology"; OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { archGate, bigSite, finish, gateWhere, lean, pitches, rest, ringEdges, trees, wall } from './_bigcampus';
import { courtLean } from './_univ';

const ID = { COURT: 'w1237753917' };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1984);
  const M = S.M;

  // ================================================================ the courtyard block: cream with green bands
  const cb = S.claim(ID.COURT);
  if (cb) {
    const f = S.feat(ID.COURT)!, h = S.hOf(f, 20.6);
    const holes = (f.holes ?? []).filter((q) => q.length >= 3);
    const res = holes.length
      ? courtLean(S.C, cb, holes, h, { wall: 'cream', glass: 'darkGlass', floor: 3.8, mode: 'office', share: 0.15, coping: 'paintGreen' })
      : lean(S.C, cb, h, { wall: 'cream', roof: 'concrete', glass: 'darkGlass', floor: 3.8, band: 0.46, mode: 'office', share: 0.15, coping: 'paintGreen' });
    for (const e of ringEdges(cb, 8)) M.wallQuad('paintGreen', e, 0, e.len, res.top - 1.1, res.top - 0.6, 0.08);
  }

  // ================================================================ every other building
  const n = rest(S, { walls: ['cream', 'offwhite', 'white'], trim: 'paintGreen', glass: 'darkGlass', hostel: ['offwhite', 'cream'], litHostel: 0.55 });

  // ================================================================ grounds
  const np = pitches(S);
  const ids = S.roads.filter((f) => /Abdur Rahman University Gate/.test(f.n ?? '')).map((f) => f.id);
  const gate = (ids.length ? gateWhere(S, /Vandalur - Mambakkam/, { ids }) : null) ?? gateWhere(S, /Vandalur - Mambakkam/);
  if (gate) archGate(S, group, gate, { name: 'B.S. ABDUR RAHMAN CRESCENT', sub: 'INSTITUTE OF SCIENCE AND TECHNOLOGY', span: 14, h: 9, beam: 2.8, mat: 'cream', trim: 'paintGreen' });
  wall(S, gate ? [[gate.p, 11]] : [], { mat: 'cream', cop: 'paintGreen' });
  const nt = trees(S, 150, { minGap: 10, palms: 0.12 });

  finish(S, group);
  S.notes.unshift(`B. S. Abdur Rahman Crescent Institute: the courtyard block and ${n} other blocks, hostels and quarters on their `
    + `mapped footprints at their 2.5D heights, cream with green bands; equipment on ${np} pitches, the gate on the Vandalur to `
    + `Kelambakkam road, the compound wall and ${nt} trees. Facades, colours and the gate are illustrated; the clock tower is not `
    + `placed (its position is not verified).`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
