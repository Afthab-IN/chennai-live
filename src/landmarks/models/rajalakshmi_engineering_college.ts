// Rajalakshmi Engineering College, Rajalakshmi Nagar, Thandalam, near the Chennai to Bengaluru highway: founded in 1997
// by the Rajalakshmi Educational Trust, on a wooded campus north of the SIPCOT Irungattukottai factories.
//
// MAPPED (read from the record at build time): the site w371688528 (no terrain grid: the ground follows the features'
// own terrain heights, 30 to 34 m); the Admin Block w1557573758 (OSM height 8 m) with its wings; the Academic Block
// w1557578235 (30.5 m in the 2.5D), C Block w1557578236, TIFAC w1557578239, the Workshop Block w1557574473, the
// workshops (Civil and Mechanical w1557578237, Electrical and Electronics w1557578238, Automobile w1557578242, built
// as sheds), the Library and J Block w1557582685, the Indoor Auditorium w1557582686, the Tech Lounge, the HUT and REC
// cafes, the hostels (Girls' Hostels 1 and 2, Boys' Hostels 1 and 2, the NRI Boys' Hostel); the pitches (the pickleball
// court and two courts); every other OSM building and satellite footprint whose centre lies in the site, at its
// measured height (Google 2.5D, 2023, or OSM); the gate where a mapped campus road crosses the outline on the north.
// ILLUSTRATED: every facade and colour (cream and white with maroon bands), the Admin Block's porch, the gate's form and
// its letters, the trees.
// Sources: Rajalakshmi Engineering College (rajalakshmi.org college profile and Wikipedia: established 1997); OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { archGate, bigSite, centreOf, faceTowards, finish, gateWhere, lean, pitches, rest, ringEdges, trees, wall } from './_bigcampus';

const ID = { ADMIN: 'w1557573758', ACAD: 'w1557578235' };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1997);
  const M = S.M;
  // the Admin Block: two storeys in cream with a maroon band and a porch on the front towards the gate (north)
  const ad = S.claim(ID.ADMIN);
  if (ad) {
    const res = lean(S.C, ad, S.hOf(S.feat(ID.ADMIN), 8), { wall: 'cream', roof: 'concrete', glass: 'darkGlass', floor: 3.6, band: 0.5, mode: 'office', share: 0.2, coping: 'paintMaroon' });
    for (const e of ringEdges(ad, 6)) M.wallQuad('paintMaroon', e, 0, e.len, res.top - 0.9, res.top - 0.4, 0.08);
    const e = faceTowards(ad, S.F.north, 10);
    if (e) {
      M.wallBox('cream', e, e.len / 2 - 5, e.len / 2 + 5, res.y0 + 4.0, res.y0 + 4.6, 6);
      for (const s of [-1, 1]) for (const k of [1.2, 4.4]) {
        const u = e.len / 2 + s * k, q: [number, number] = [e.a[0] + e.t[0] * u + e.n[0] * 5.6, e.a[1] + e.t[1] * u + e.n[1] * 5.6];
        M.G.post('white', q[0], q[1], res.y0 - 0.3, res.y0 + 4.1, 0.28, 0.28, 8);
      }
    }
  }
  const ac = S.claim(ID.ACAD);
  if (ac) {
    const res = lean(S.C, ac, S.hOf(S.feat(ID.ACAD), 30.5), { wall: 'white', roof: 'concrete', glass: 'darkGlass', floor: 3.8, band: 0.5, mode: 'office', share: 0.2, coping: 'paintMaroon' });
    for (const e of ringEdges(ac, 6)) for (let u = 2; u < e.len - 1; u += 4.5) M.wallBox('cream', e, u - 0.25, u + 0.25, res.y0, res.top - 0.6, 0.45);
  }
  const n = rest(S, { walls: ['cream', 'offwhite', 'white'], trim: 'paintMaroon', glass: 'darkGlass', hostel: ['offwhite', 'cream', 'white'], litHostel: 0.55 });
  const np = pitches(S);
  const gate = gateWhere(S, S.F.off(centreOf(S.site), 0, 1500));
  if (gate) archGate(S, group, gate, { name: 'RAJALAKSHMI ENGINEERING COLLEGE', span: 12, h: 8.5, beam: 2.4, mat: 'cream', trim: 'paintMaroon' });
  wall(S, gate ? [[gate.p, 10]] : [], { mat: 'cream', cop: 'paintMaroon' });
  const nt = trees(S, 150, { minGap: 8, palms: 0.12 });
  finish(S, group);
  S.notes.unshift(`Rajalakshmi Engineering College: the Admin Block with its porch, the Academic Block and ${n} other blocks, workshops, `
    + `cafes and hostels on their mapped footprints at their 2.5D or OSM heights; equipment on ${np} courts, the gate on the north, `
    + `the compound wall and ${nt} trees. Facades, colours, the porch and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
