// SSN College of Engineering (Sri Sivasubramaniya Nadar College of Engineering), Kalavakkam: founded in 1996 by Shiv
// Nadar, on its 230-acre campus off the Old Mahabalipuram Road since 1998; Shiv Nadar University Chennai shares the
// campus. Its landmark is the clock tower (about 35 feet) in the middle of a round terraced park, Vama Sundari Park.
//
// MAPPED (read from the record at build time): the site w128920944; the round terraced park w765659607 (73 m across);
// the departments (ECE w525641243, CIVIL and EEE r19682650, BME r19682649, CSE w1435780741, IT w1435780742, the CSE
// Annexure w1435780743, SSN CDC w1435780748), the hostels (Gents Hostels 1 to 6, the International Hostel w1435780747,
// PG Hostel 1), the messes, the staff quarters w1441886124, every other OSM building and satellite footprint whose
// centre lies in the site, at its measured height (Google 2.5D, 2023, or OSM levels); the mapped pitches (the round
// cricket ground, the football ground inside the track, the courts); the gate where the campus road meets the OMR.
// Duplicate outlines (each department and hostel is mapped twice, as a way and a relation) are built once.
// TRACED (Esri World Imagery): the park's terraced arcs of steps round a central dais, its red path ring, the clock
// tower's place at the centre; the villas with red tiled roofs in the north-east corner.
// ILLUSTRATED: the clock tower's form (a slim square shaft with four dials, height from the published 35 feet), every
// facade and colour (cream and white walls with terracotta bands), the gate's form and letters, trees.
// Sources: Wikipedia "Sri Sivasubramaniya Nadar College of Engineering" (1996, 230 acres, Kalavakkam since 1998);
// indiapl.com and student reviews (the clock tower at the centre, about 35 feet, Vama Sundari Park); OSM; Esri World
// Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, archGate, bigSite, centreOf, finish, gateWhere, pitches, rest, ringArea, trees, wall } from './_bigcampus';
import { clockFaces } from './_univ';

const ID = { PARK: 'w765659607' };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1996);
  const M = S.M;

  // ================================================================ the clock tower park
  const park = S.claim(ID.PARK);
  if (park) {
    const c = centreOf(park), R = Math.sqrt(ringArea(park) / Math.PI), g = M.g(c[0], c[1]);
    // the red path ring and the paved disc
    M.G.post('terracotta', c[0], c[1], g - 1.0, g + 0.25, R, R, 40);
    M.G.post('stone', c[0], c[1], g + 0.25, g + 0.35, R - 3.2, R - 3.2, 40);
    // terraced arcs of steps on the two sides, rising outwards, facing the dais
    const north = S.F.north;
    const base = Math.atan2(north[1], north[0]);
    for (const [a0, a1] of [[0.35, 1.45], [2.0, 3.0], [3.5, 4.6], [5.15, 6.0]] as [number, number][]) {
      for (let k = 0; k < 4; k++) {
        const r0 = 12 + k * 3.2, r1 = r0 + 3.2, h = 0.45 * (k + 1);
        const sh = new THREE.Shape();
        sh.absarc(0, 0, r1, base + a0, base + a1, false);
        sh.absarc(0, 0, r0, base + a1, base + a0, true);
        const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 6 });
        geo.rotateX(Math.PI / 2).translate(c[0], g + 0.35 + h, c[1]);
        M.G.add(k % 2 ? "concrete" : "stone", geo);
        geo.dispose();
      }
    }
    // the central dais (a cross-shaped plinth in the imagery) and the clock tower
    M.G.post('stone', c[0], c[1], g + 0.3, g + 1.0, 6.5, 6.5, 24);
    const yaw = Math.atan2(-north[1], north[0]);
    M.G.box('granite', c[0], g + 1.4, c[1], 7.5, 0.8, 2.6, yaw);
    M.G.box('granite', c[0], g + 1.4, c[1], 2.6, 0.8, 7.5, yaw);
    const y0 = g + 1.8, top = y0 + 10.7;
    M.G.box('cream@0.35', c[0], (y0 + top - 2.4) / 2, c[1], 1.8, top - 2.4 - y0, 1.8, yaw);
    M.G.box('terracotta', c[0], y0 + 0.5, c[1], 2.3, 1.0, 2.3, yaw);
    M.G.box('white', c[0], top - 1.4, c[1], 2.4, 2.4, 2.4, yaw);
    clockFaces(M, c, top - 1.4, 1.22, 0.85, north);
    M.G.box('terracotta', c[0], top - 0.05, c[1], 2.8, 0.3, 2.8, yaw);
    M.G.post('terracotta', c[0], c[1], top + 0.1, top + 1.6, 1.9, 0.1, 4);
  }

  // ================================================================ every building
  const n = rest(S, {
    walls: ['cream', 'offwhite', 'cream', 'white'], trim: 'terracotta', glass: 'darkGlass', hostel: ['offwhite', 'cream', 'white'],
    villaRoof: 'roofRed', litAcad: 0.15, litHostel: 0.55,
  });

  // ================================================================ grounds
  const np = pitches(S, { flood: false });
  const gate = gateWhere(S, /Mahabalipuram/);
  if (gate) archGate(S, group, gate, { name: 'SSN COLLEGE OF ENGINEERING', sub: 'KALAVAKKAM', span: 14, h: 9, mat: 'cream', trim: 'terracotta' });
  else S.notes.push('No mapped road meets the OMR; no gate built.');
  wall(S, gate ? [[gate.p, 10]] : [], { mat: 'cream', cop: 'terracotta' });
  const nt = trees(S, 220, { minGap: 11, palms: 0.12 });

  finish(S, group);
  S.notes.unshift(`SSN College of Engineering: the clock tower (about 35 feet) on its dais in the round terraced park, and ${n} `
    + `departments, hostels, messes, quarters and other buildings on their mapped footprints at their 2.5D or OSM heights (each `
    + `doubly mapped block once); equipment on ${np} pitches, the gate on the OMR, the compound wall and ${nt} trees. The tower's `
    + `form, the facades and colours and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}

export type { V2 };
