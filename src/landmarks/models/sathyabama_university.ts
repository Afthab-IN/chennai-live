// Sathyabama Institute of Science and Technology, Jeppiaar Nagar on the Rajiv Gandhi Salai (OMR) at Semmancheri: founded
// in 1987 as Sathyabama Engineering College by Jeppiaar, a deemed university since 2001, on about 140 acres reclaimed from
// a swamp. Long blocks of white and blue in a gridded plan; the founder's memorial at the heart of the campus.
//
// MAPPED (read from the record at build time): the site w1067160183; the Colonel Dr. Jeppiaar Memorial w1067160042 (10.1 m
// in the 2.5D); the Central Library w1067160040 (3 levels); the Department of Fashion Design w1067160161; the numbered
// blocks (Block 2 to Block 19), St Paul's Block, the International Research Centre, the Student Activity Center, the
// hostels; the chapel w1067160095 and the mosque w1067922686; the flagpole n11848217939; the gardens round the memorial
// (w1338852799 to w1338852802); every other OSM building and satellite footprint whose centre lies in the site, at its
// measured height (Google 2.5D, 2023, or OSM levels); the gate where the entrance avenue meets the Rajiv Gandhi Salai.
// TRACED (Esri World Imagery): the memorial as a round white domed pavilion; the brown weathering-tile roofs of most
// blocks; the cross-paths and fountain of the garden west of the memorial.
// ILLUSTRATED: every facade (white with blue bands and blue glass, the school's colours, as Wikipedia describes the
// buildings), the memorial's columns and dome, the chapel's form, the gate's form and letters, trees.
// Sources: Wikipedia "Sathyabama Institute of Science and Technology" (1987, 140 acres, white and blue buildings in
// concentric patterns, library of 2001, former swamp); OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, archGate, bigSite, centreOf, faceTowards, finish, gateWhere, lean, pitches, rest, ringArea, ringEdges, seat, trees, wall } from './_bigcampus';
import { dome } from './_univ';

const ID = { MEMORIAL: 'w1067160042', LIB: 'w1067160040', CHAPEL: 'w1067160095', MOSQUE: 'w1067922686', FLAG: 'n11848217939' };
const STYLE = {
  walls: ['white', 'offwhite', 'white'] as const, trim: 'paintBlue' as const, glass: 'glassBlue' as const,
};

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1987);
  const M = S.M;

  // ================================================================ the founder's memorial: a white domed rotunda
  const mem = S.claim(ID.MEMORIAL);
  if (mem) {
    const c = centreOf(mem), st = seat(M, mem, 4), R = Math.min(9, Math.sqrt(ringArea(mem) / Math.PI));
    const h = S.hOf(S.feat(ID.MEMORIAL), 10.1), y0 = st.y + 1.2;
    M.G.post('granite', c[0], c[1], st.lo - 1.5, st.y + 0.6, R + 1.6, R + 1.6, 16);
    M.G.post('white', c[0], c[1], st.lo - 1.5, y0, R + 0.6, R + 0.6, 16);
    M.G.post('white', c[0], c[1], y0, y0 + 4.6, R * 0.62, R * 0.62, 16);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, q: V2 = [c[0] + Math.cos(a) * (R - 0.3), c[1] + Math.sin(a) * (R - 0.3)];
      M.G.post('white@0.3', q[0], q[1], y0, y0 + 4.4, 0.3, 0.26, 8);
    }
    M.G.post('white', c[0], c[1], y0 + 4.4, y0 + 5.1, R + 0.3, R + 0.3, 16);
    M.G.post('paintBlue', c[0], c[1], y0 + 5.1, y0 + 5.35, R + 0.35, R + 0.35, 16);
    const dr = R * 0.66, dh = Math.max(2.4, st.y + h - (y0 + 5.35) - 0.8);
    dome(M, 'white@0.3', c, y0 + 5.35, dr, dh, 'round', 16, 5);
    M.G.post('gold', c[0], c[1], y0 + 5.35 + dh - 0.1, y0 + 5.35 + dh + 1.2, 0.2, 0.03, 8);
  }

  // ================================================================ the Central Library: white with a blue glass front
  const lib = S.claim(ID.LIB);
  if (lib) {
    const h = S.hOf(S.feat(ID.LIB), 16.7);
    const res = lean(S.C, lib, h, { wall: 'white', roof: 'terracotta', glass: 'glassBlue', floor: 4.6, band: 0.5, mode: 'office', share: 0.2, coping: 'paintBlue' });
    const e = faceTowards(lib, S.F.dir(1, 0), 8);
    if (e) {
      M.wallQuad('glassBlue@0.613', e, e.len * 0.3, e.len * 0.7, res.y0 + 0.4, res.top - 1.2, 0.15);
      M.wallBox('white', e, e.len * 0.28, e.len * 0.72, res.y0 + 3.8, res.y0 + 4.3, 3.6);
    }
  }

  // ================================================================ the chapel and the mosque
  const ch = S.claim(ID.CHAPEL);
  if (ch) {
    const st = seat(M, ch, 4), h = Math.max(6, S.hOf(S.feat(ID.CHAPEL), 7.2));
    M.G.walls('white', ch, st.lo - 1.5, st.y + h - 2.2);
    const es = ringEdges(ch, 2).sort((a, b) => b.len - a.len);
    const e = es[0];
    if (e) {
      const c = centreOf(ch);
      let w = 0;
      for (const p of ch) w = Math.max(w, Math.abs((p[0] - c[0]) * e.n[0] + (p[1] - c[1]) * e.n[1]));
      const L = e.len, y1 = st.y + h - 2.2, y2 = st.y + h + 0.6;
      const P = (u: number, v: number): V2 => [c[0] + e.t[0] * u + e.n[0] * v, c[1] + e.t[1] * u + e.n[1] * v];
      for (const s of [-1, 1]) {
        const a = P(-L / 2 - 0.4, s * (w + 0.5)), b = P(L / 2 + 0.4, s * (w + 0.5)), ra = P(-L / 2 - 0.4, 0), rb = P(L / 2 + 0.4, 0);
        M.G.quad('roofRed', [a[0], y1, a[1]], [b[0], y1, b[1]], [rb[0], y2, rb[1]], [ra[0], y2, ra[1]], [e.n[0] * s, 1, e.n[1] * s]);
        const g0 = P(s * L / 2, -w), g1 = P(s * L / 2, w), gr = P(s * L / 2, 0);
        M.G.triF('white', [g0[0], y1, g0[1]], [g1[0], y1, g1[1]], [gr[0], y2, gr[1]], [e.t[0] * s, 0, e.t[1] * s]);
      }
      const ft = P(L / 2, 0);
      M.G.box('white', ft[0], y2 + 1.0, ft[1], 0.2, 2.0, 0.2, 0);
      M.G.box('white', ft[0], y2 + 1.4, ft[1], 0.9, 0.18, 0.2, Math.atan2(-e.n[1], e.n[0]));
    }
  }
  const mq = S.claim(ID.MOSQUE);
  if (mq) {
    const st = seat(M, mq, 4), c = centreOf(mq);
    M.G.walls('white', mq, st.lo - 1.5, st.y + 3.4);
    M.G.cap('paintGreen', mq, st.y + 3.4, 1);
    dome(M, 'paintGreen', c, st.y + 3.4, Math.min(1.8, Math.sqrt(ringArea(mq)) * 0.3), 1.8, 'onion', 10, 5);
  }
  const fl = S.feat(ID.FLAG);
  if (fl?.pt) {
    const g = M.g(fl.pt[0], fl.pt[1]);
    M.G.box('granite', fl.pt[0], g + 0.3, fl.pt[1], 2.6, 1.2, 2.6, 0);
    M.G.post('white', fl.pt[0], fl.pt[1], g + 0.9, g + 14, 0.12, 0.06, 8);
  }

  // ================================================================ every other building
  const n = rest(S, {
    walls: [...STYLE.walls], trim: STYLE.trim, glass: STYLE.glass, hostel: ['white', 'offwhite', 'cream'],
    roofs: ['terracotta', 'terracotta', 'brick', 'concrete'], floor: 3.5, litHostel: 0.55,
  });

  // ================================================================ grounds
  const np = pitches(S, { flood: false });
  const gate = gateWhere(S, /Rajiv Gandhi Salai/);
  if (gate) archGate(S, group, gate, { name: 'SATHYABAMA', sub: 'INSTITUTE OF SCIENCE AND TECHNOLOGY', span: 18, h: 9, beam: 3.0, mat: 'white', trim: 'paintBlue' });
  wall(S, gate ? [[gate.p, 14]] : [], { mat: 'white', cop: 'paintBlue' });
  const nt = trees(S, 200, { minGap: 9, palms: 0.15 });

  finish(S, group);
  S.notes.unshift(`Sathyabama: the founder's memorial (a white domed rotunda), the Central Library with its blue glass front, the `
    + `chapel, the mosque, the flagpole and ${n} other blocks and hostels on their mapped footprints at their 2.5D or OSM heights, `
    + `white with blue bands under brown weathering-tile roofs; equipment on ${np} pitches, the gate on the OMR, the compound wall `
    + `and ${nt} trees. Facades, the memorial's columns and dome, the chapel and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
