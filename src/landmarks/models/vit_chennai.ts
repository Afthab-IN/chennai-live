// VIT Chennai (Vellore Institute of Technology, Chennai campus), on the Vandalur to Kelambakkam road by Mambakkam Lake:
// VIT's second campus (opened in 2010), its academic blocks and tall hostel towers on rising ground above the lake.
//
// MAPPED (read from the record at build time): the site w336095563; the Administrative Block w1307421337 with the pond
// w336289725 before it; Academic Blocks 1 to 4 (w303615097, w1331630754, w1307421325, w1331630757); the library block
// w304851802; the MG Auditorium w1264114368; the hostel towers (Men's A w304851801, D1 w1264107708, D2 w1264107709,
// Ladies B w1331630755 and C w1264109380); the Delta and Sigma blocks, the guest house, the health centre, the Gazebo food
// court, North Square and the shops; the Clock Court w1331630767; the MGR statue n6611636035; Main gate 1 n12108610361;
// the pitches (cricket ground, football, volleyball, handball, basketball and tennis courts); every other OSM building
// and satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023, or OSM levels).
// CORRECTED: on this sloping site the 2.5D heights of several blocks run far above their OSM levels; those are built
// from the levels (listed in the notes).
// TRACED (Esri World Imagery): the building site in the north-east of the campus (cleared ground and a new block, not
// modelled beyond its mapped footprints).
// ILLUSTRATED: every facade and colour (white and cream with grey glass bands), the auditorium's roof, the clock court's
// small tower, the statue's form, the gate's form and letters, the trees.
// Sources: Wikipedia "Vellore Institute of Technology" (Chennai campus 192 acres; Vibrance); VIT (vit.ac.in, Vandalur
// to Kelambakkam Road, Chennai 600 127); OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type V2, archGate, bigSite, centreOf, faceTowards, finish, gateNear, gateWhere, inset, lean, pitches, rest, ringArea, ringEdges,
  seat, trees, wall, yawOf,
} from './_bigcampus';
import { clockFaces } from './_univ';
import { statue } from './_saracenic';

const ID = {
  ADMIN: 'w1307421337', POND: 'w336289725', AB1: 'w303615097', AB2: 'w1331630754', AB3: 'w1307421325', LIB: 'w304851802',
  AUDI: 'w1264114368', CLOCK: 'w1331630767', MGR: 'n6611636035', GATE: 'n12108610361',
};

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 2010, { trustLevels: true });
  const M = S.M;

  // ================================================================ the Administrative Block and the academic blocks
  // a white frame of storey bands, glazed bays between, a crown band floodlit at night and the block name at the top
  const academic = (id: string, d: number, name: string | null) => {
    const r = S.claim(id);
    if (!r) return;
    const h = S.hOf(S.feat(id), d);
    const res = lean(S.C, r, h, { wall: 'offwhite', roof: 'concrete', glass: 'darkGlass', floor: 4.2, band: 0.55, mode: 'office', share: 0.18, minEdge: 6, coping: 'white' });
    for (const e of ringEdges(r, 10)) {
      M.wallQuad('white@0.3', e, 0, e.len, res.top - 1.6, res.top - 0.2, 0.1);
      for (let u = 3; u < e.len - 2; u += 7.5) M.wallBox('white', e, u - 0.35, u + 0.35, res.y0 - 0.5, res.top - 1.6, 0.5);
    }
    if (name) {
      const e = faceTowards(r, S.F.dir(0, -1), 10);
      if (e) M.wallQuad('paintBlue', e, e.len / 2 - Math.min(14, e.len / 2 - 1), e.len / 2 + Math.min(14, e.len / 2 - 1), res.top - 1.5, res.top - 0.3, 0.14);
    }
  };
  academic(ID.ADMIN, 30, 'ADMIN');
  academic(ID.AB1, 36, 'AB1');
  academic(ID.AB2, 32, null);
  academic(ID.AB3, 32, null);
  academic(ID.LIB, 20, null);

  // the pond before the Administrative Block: a stone rim and steps (the water is the tiles' own)
  const pond = S.feat(ID.POND);
  if (pond?.ring) {
    const st = seat(M, pond.ring, 4);
    const rim = inset(pond.ring, -1.2);
    M.G.walls('stone', rim, st.lo - 0.5, st.y + 0.5);
    M.G.walls('stone', pond.ring, st.lo - 0.5, st.y + 0.5);
  }

  // ================================================================ the MG Auditorium: a hall under a shallow cone
  const au = S.claim(ID.AUDI);
  if (au) {
    const h = S.hOf(S.feat(ID.AUDI), 15.6), st = seat(M, au, 6), top = st.y + h - 3;
    M.G.walls('cream', au, st.lo - 1.5, top);
    const c = centreOf(au), R = Math.sqrt(ringArea(au) / Math.PI);
    M.G.cap('concrete', au, top, 1);
    M.G.post('steel', c[0], c[1], top, top + 3, R * 0.92, R * 0.25, 16);
    for (const e of ringEdges(au, 6)) {
      M.wallQuad('paintMaroon', e, 0, e.len, top - 1.4, top - 0.4, 0.08);
      M.wallQuad('glass@0.613', e, 1, e.len - 1, st.y + 0.3, st.y + 3.6, 0.06);
    }
  }

  // ================================================================ the Clock Court and the MGR statue
  const cc = S.claim(ID.CLOCK);
  if (cc) {
    const c = centreOf(cc), g = M.g(c[0], c[1]), n = S.F.north, yaw = Math.atan2(-n[1], n[0]);
    M.G.prism('stone', inset(cc, 0.5), g - 1, g + 0.5);
    M.G.box('white@0.3', c[0], g + 5.5, c[1], 1.6, 10, 1.6, yaw);
    M.G.box('paintBlue', c[0], g + 11.0, c[1], 2.2, 2.2, 2.2, yaw);
    clockFaces(M, c, g + 11.0, 1.12, 0.8, n);
    M.G.post('white', c[0], c[1], g + 12.1, g + 13.4, 1.6, 0.1, 4);
  }
  const mgr = S.feat(ID.MGR);
  if (mgr?.pt) {
    const g = M.g(mgr.pt[0], mgr.pt[1]);
    statue(S.C.P, mgr.pt[0], mgr.pt[1], g, yawOf(S.F.dir(0, -1)), { base: 1.0, die: 1.8, fig: 2.3, stone: 'granite', body: 'bronze', pose: 'raised' });
  }

  // ================================================================ every other building
  const n = rest(S, { walls: ['offwhite', 'white', 'cream'], trim: 'white', glass: 'darkGlass', hostel: ['white', 'offwhite', 'cream'], floor: 4.0, litHostel: 0.6 });

  // ================================================================ grounds
  const np = pitches(S, { flood: true });
  const gn = S.feat(ID.GATE);
  const gate = gn?.pt ? gateNear(S, gn.pt) : gateWhere(S, /Kelambakkam/);
  if (gate) archGate(S, group, gate, { name: 'VIT', sub: 'VELLORE INSTITUTE OF TECHNOLOGY  CHENNAI', span: 16, h: 10, beam: 3.2, mat: 'white', trim: 'paintBlue', kind: 'beam' });
  wall(S, gate ? [[gate.p, 12]] : [], { mat: 'offwhite', cop: 'paintBlue' });
  const nt = trees(S, 160, { minGap: 10, palms: 0.25 });

  finish(S, group);
  S.notes.unshift(`VIT Chennai: the Administrative Block over its pond, the academic blocks with white storey frames, the library, `
    + `the MG Auditorium, the Clock Court tower, the MGR statue and ${n} other buildings (the tall hostel towers among them) on their `
    + `mapped footprints; equipment on ${np} pitches, the main gate, the compound wall and ${nt} trees. Facades, colours, the clock `
    + `tower and the gate are illustrated; the building site in the north-east is built only where footprints are mapped.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}

export type { V2 };
