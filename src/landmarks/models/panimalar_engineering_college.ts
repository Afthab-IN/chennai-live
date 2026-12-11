// Panimalar Engineering College, Varadharajapuram, Poonamallee, beside the Chennai Outer Ring Road and the Chennai to
// Bengaluru highway: established in 2000 by the Jaisakthi Educational Trust. A long campus running north from
// the highway: the Admin block and departments (CSE, ECE, EEE, CSBS, the lab blocks LB I to III, the Idea Lab, the
// auditorium) in the south, big hostels and teaching blocks in the north.
//
// MAPPED (read from the record at build time): the site w95639900; the department blocks named in OSM (CSE I to III
// w1236975701/w1236975702/w1236975703, ECE I and II w1236975700/w1236975699, EEE w1236975695, CSBS w1236975707, COE
// w1236975697, LB I to III w1236975694/w1236975696/w1236975698, the Idea Lab w1302409130), the messes, the Boys' Hostel
// w1303395005 and the Girls' Hostel w1303395006; the points Admin n4247887348 and Auditorium n4247890739 (their buildings
// get a porch and a hall front); every other OSM building and satellite footprint whose centre lies in the site, at its
// measured height (Google 2.5D, 2023); the gate where a mapped campus road crosses the outline on the south, towards the
// highway.
// ILLUSTRATED: every facade and colour (white with blue bands), the porch, the gate's form and letters, the trees.
// Sources: Panimalar Engineering College (Shiksha and other directories: established 2000, Jaisakthi Educational Trust); OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { archGate, bigSite, centreOf, faceTowards, finish, gateWhere, inside, lean, pitches, rest, ringEdges, trees, wall } from './_bigcampus';

const ID = { ADMIN: 'n4247887348', AUDI: 'n4247890739' };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 2000);
  const M = S.M;
  // the buildings that hold the Admin and Auditorium points
  for (const [pid, kind] of [[ID.ADMIN, 'admin'], [ID.AUDI, 'audi']] as [string, string][]) {
    const p = S.feat(pid)?.pt;
    if (!p) continue;
    const f = S.blds.find((b) => !S.done.has(b.id) && inside(p, b.ring!));
    if (!f) continue;
    const r = S.claim(f.id)!;
    const res = lean(S.C, r, S.hOf(f, 12), { wall: 'white', roof: 'concrete', glass: kind === 'admin' ? 'glassBlue' : 'darkGlass', floor: kind === 'admin' ? 3.6 : 6, band: 0.5, mode: 'office', share: 0.25, coping: 'paintBlue' });
    for (const e of ringEdges(r, 6)) M.wallQuad('paintBlue', e, 0, e.len, res.top - 1.2, res.top - 0.5, 0.08);
    const e = faceTowards(r, S.F.dir(0, -1), 8);
    if (e) {
      M.wallBox('white', e, e.len / 2 - 5, e.len / 2 + 5, res.y0 + 4.2, res.y0 + 4.8, 5);
      for (const s of [-1, 1]) {
        const u = e.len / 2 + s * 4.4, q: [number, number] = [e.a[0] + e.t[0] * u + e.n[0] * 4.6, e.a[1] + e.t[1] * u + e.n[1] * 4.6];
        M.G.post('white', q[0], q[1], res.y0 - 0.3, res.y0 + 4.3, 0.3, 0.3, 8);
      }
    }
  }
  const n = rest(S, { walls: ['white', 'offwhite', 'cream'], trim: 'paintBlue', glass: 'darkGlass', hostel: ['offwhite', 'cream', 'white'], litHostel: 0.55 });
  const np = pitches(S, { flood: false });
  const gate = gateWhere(S, S.F.off(centreOf(S.site), 0, -1500));
  if (gate) archGate(S, group, gate, { name: 'PANIMALAR ENGINEERING COLLEGE', span: 14, h: 9, beam: 2.6, mat: 'white', trim: 'paintBlue' });
  wall(S, gate ? [[gate.p, 11]] : [], { mat: 'offwhite', cop: 'paintBlue' });
  const nt = trees(S, 150, { minGap: 9, palms: 0.15 });
  finish(S, group);
  S.notes.unshift(`Panimalar Engineering College: the Admin block and the auditorium with their fronts, the departments, lab blocks, `
    + `messes, hostels and ${n} buildings in all on their mapped footprints at their 2.5D heights; equipment on ${np} pitches, the gate `
    + `towards the highway on the south, the compound wall and ${nt} trees. Facades, colours and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
