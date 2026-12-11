// Madras Veterinary College, Vepery: founded on 1 October 1903 (first in Dobbin Hall), the oldest veterinary college in
// India still at its first site, now the flagship college of TANUVAS. Its main building, completed in 1904, was designed
// by Henry Irwin and built by P. Masilamony Moodaliar: Indo-Saracenic, of red brick with stone dressings, two storeys
// with high arches and minarets under a terrace roof, two crossed stone tusks at its entrance. The PWD began a Rs 4.64
// crore restoration of it in 2023.
//
// MAPPED (read from the record at build time): the site w30246473 (no terrain grid, so every part stands on the terrain
// heights its features carry); the main building r5293114 round its court (13.2 m in the 2.5D); every other OSM building
// and satellite footprint whose centre lies in the site (the department blocks, the teaching hospital, the hostels and
// quarters), at its measured height (Google 2.5D, 2023); the chapels w211435564 and w240980213 are mapped as places of
// worship only, so they stand as the plain buildings on their footprints; the playing field is the tiles' ground.
// TRACED (Esri World Imagery): the main building's long south range facing the main road, with the red roof the imagery
// shows over it; the main gate on the south road where the mapped drive w1303034605 meets the outline.
// ILLUSTRATED: the arcades, the minarets at the corners and either side of the entrance bay (their number and form are
// not read from a photograph), the tusks over the entrance, storeys and window rhythms of the other blocks, the gate's
// form and its board, in English and Tamil (the record's Tamil name).
// Facts: TANUVAS Annual Report 2017-18 (1904, Henry Irwin, P. Masilamony Moodaliar, red brick, terrace roof, high arches
// and minarets, Indo-Saracenic); DT Next, "Institutions that educated Madrasis" (two storeys, the crossed tusks);
// TANUVAS milestones (1 October 1903); ChennaiOnline, June 2023 (the PWD restoration). Sources: OSM; Esri World Imagery;
// Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, centreOf, colSite, finish, flagpole, gateAt, oldBlock, plantTrees, restBlocks, ringEdges, wallAround, at, yawOf } from './_citycol';
import { turret } from './_saracenic';
import { arches } from './_univ';

const ID = { MAIN: 'r5293114' };
const GATE: [number, number] = [-72, -106];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1903);
  const M = S.M, F = S.F, P = S.C.P;
  const gaps: [V2, number][] = [];

  const mf = S.feat(ID.MAIN);
  if (mf?.ring) {
    S.done.add(ID.MAIN);
    const r = mf.ring, h = S.hOf(mf, 13.2);
    const front = ringEdges(r, 15).filter((e) => e.n[0] * F.north[0] + e.n[1] * F.north[1] < -0.7).sort((a, b) => b.len - a.len)[0];
    const mid = front ? front.len / 2 : 0;
    const res = oldBlock(S.C, r, { wall: 'brick@0.45', trim: 'cream@0.45', plinthMat: 'stone', floors: 2, top: h - 1.6, roof: 'flat', parapet: 1.2, parapetMat: 'cream',
      win: 'arch', bay: 3.4, ww: 1.4, lit: 0.3, holes: mf.holes ?? [], verandah: (e, court) => court || (!!front && e.i === front.i), arcade: true, point: 1.25,
      skip: (e, u) => !!front && e.i === front.i && Math.abs(u - mid) < 6.5 });
    const y0 = res.y0, eav = res.eaves, top = eav + 1.2;
    // minarets at the corners of the outline: octagonal brick shafts with stone bands, an open lantern and a dome
    const corners: V2[] = [];
    const es = ringEdges(r, 6);
    for (let i = 0; i < es.length; i++) {
      const a = es[i], b = es[(i + 1) % es.length];
      const cross = a.t[0] * b.t[1] - a.t[1] * b.t[0];
      const c = centreOf(r);
      const p = a.b, out = (p[0] - c[0]) * (a.n[0] + b.n[0]) + (p[1] - c[1]) * (a.n[1] + b.n[1]);
      if (Math.abs(cross) > 0.7 && out > 0 && corners.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 12)) corners.push(p);
    }
    for (const p of corners.slice(0, 8)) turret(P, p[0], p[1], { r: 1.1, y0: y0 - 1.0, y1: top + 1.6, lantern: 1.6, dome: 1.5, body: 'brick', trim: 'cream', domeMat: 'cream', tip: 'gold' });
    if (front) {
      // the entrance bay: raised, proud of the front, a great arch through both storeys, minarets either side
      const n = front.n;
      M.wallBox('brick@0.45', front, mid - 6.5, mid + 6.5, y0 - 1.0, top + 2.4, 2.4);
      M.wallBox('cream', front, mid - 6.8, mid + 6.8, top + 2.4, top + 2.9, 2.7);
      M.wallBox('cream', front, mid - 6.6, mid + 6.6, y0 + 4.9, y0 + 5.3, 2.6);
      const bay = { ...front, a: at(front, mid - 6.5, 2.4), b: at(front, mid + 6.5, 2.4), len: 13 };
      arches(M, bay, { bay: 13, y: y0 + 0.6, w: 4.4, h: 7.6, point: 1.25, frame: 'cream', fw: 0.45, dark: 'darkConcrete', lit: 1, litMat: 'darkConcrete@0.613', u0: 0, u1: 13, seg: 5, off: 0.05 });
      arches(M, bay, { bay: 4.3, y: y0 + 9.0, w: 1.4, h: 2.4, point: 1.25, frame: 'cream', fw: 0.2, lit: 0.5, u0: 0.4, u1: 12.6, seg: 4, off: 0.05 });
      for (const s of [-1, 1]) {
        const q = at(front, mid + s * 7.2, 2.0);
        turret(P, q[0], q[1], { r: 1.25, y0: y0 - 1.0, y1: top + 3.6, lantern: 1.9, dome: 1.8, body: 'brick', trim: 'cream', domeMat: 'cream', tip: 'gold' });
      }
      // the two crossed stone tusks over the entrance steps
      const tc = at(front, mid, 4.6), g = M.g(tc[0], tc[1]), t: V2 = [front.t[0], front.t[1]];
      for (const s of [-1, 1]) {
        const pts: THREE.Vector3[] = [];
        for (let k = 0; k <= 8; k++) {
          const a = (k / 8) * Math.PI * 0.62;
          const along = s * (1.9 - Math.sin(a) * 2.3), up = Math.sin(a * 1.3) * 3.6;
          pts.push(new THREE.Vector3(tc[0] + t[0] * along, g + 0.6 + up, tc[1] + t[1] * along));
        }
        const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.16, 5, false);
        M.G.add('offwhite', tube);
        tube.dispose();
        const base = at(front, mid + s * 1.9, 4.6);
        M.G.box('stone', base[0], g + 0.3, base[1], 0.8, 0.6, 0.8, -yawOf(n));
      }
      for (let k = 0; k < 3; k++) M.wallBox('stone', front, mid - 3.5 - k * 0.4, mid + 3.5 + k * 0.4, y0 - 0.4, y0 + 0.55 - k * 0.18, 3.2 + k * 0.5);
      // the name in stone letters over the great arch
      const lp = at(front, mid, 2.45);
      const m = S.kit.textPanel('MADRAS VETERINARY COLLEGE', { height: 0.6, color: '#efe2c0', bg: null, glow: 0.35 });
      const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
      if (w > 11.5) m.scale.setScalar(11.5 / w);
      m.position.set(lp[0], y0 + 8.65, lp[1]);
      m.rotation.y = yawOf(n);
      group.add(m);
      flagpole(S, at(front, mid, 22), 11);
    }
  } else S.notes.push('Main building r5293114 not in the record.');

  const n = restBlocks(S, { walls: ['cream', 'offwhite', 'paintYellow', 'cream'], trim: 'white', shade: 'concrete', old: 0.25, oldRoof: 'flat', oldWall: 'brick', share: 0.3,
    homes: (f) => /hostel|quarter/i.test(f.n ?? '') });
  const gt = gateAt(S, group, F.off([0, 0], GATE[0], GATE[1]), { name: 'MADRAS VETERINARY COLLEGE', ta: 'சென்னை கால்நடை மருத்துவ கல்லூரி', taFirst: true,
    kind: 'arch', span: 8, pier: 'brick', trim: 'cream', board: 'paintGreen', color: '#fff6d8', clear: 5.2 });
  if (gt) gaps.push(gt.gap);
  wallAround(S, gaps, { mat: 'cream', cop: 'brick' });
  plantTrees(S, 70, { palms: 0.12 });
  return finish(S, group, `Madras Veterinary College: Henry Irwin's 1904 main building in red brick with cream stone dressings, two storeys of `
    + `pointed arcades round its court, minarets at its corners and either side of the raised entrance bay with its great arch and crossed `
    + `tusks, and ${n} other blocks on their mapped footprints at their 2.5D heights; the gate on the main road is traced from imagery; the `
    + `minarets' number and form, the arcades and the gate are illustrated.`);
}
