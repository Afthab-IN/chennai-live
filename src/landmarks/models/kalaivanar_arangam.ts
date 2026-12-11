// Kalaivanar Arangam, Wallajah Road, Chepauk: the state's auditorium in the Omandurar Government Estate, named after the
// comedian N. S. Krishnan ("Kalaivanar"). The first hall (the old Assembly building that became the Children's Theatre)
// opened in 1974; it was pulled down in 2009 for the new Secretariat scheme and rebuilt for Rs 62.73 crore, and Chief
// Minister J. Jayalalithaa opened the new building by video link in February 2016: 1.94 lakh sq ft over halls of about
// 1,100 seats on the first and second floors and 1,300 on the third, escalators and seven lifts, parking for 200 cars.
// A cream building in a temple-classical manner: two square pavilions at the ends of the front, each of two tall
// storeys of blue glazing between panels carved with Bharatanatyam dancers (made by about a hundred sthapathis from
// Srivilliputhur over six months), under a deep cornice and a patterned frieze; between them a concave colonnade of
// tall arched blue windows over the entrance, and on its roof the name board கலைவாணர் அரங்கம். In use for state
// functions and hired events in November 2026.
//
// MAPPED (OSM, read from the record at build time): the building w653527265 (82 by 69 m): its two front corners give
// the pavilions and its curved front between them (a circle fitted to the mapped points) gives the colonnade.
// MEASURED: Google 2.5D, 28.0 m over the footprint, read cell by cell: 20 to 26 m over the front range and the west
// half, 31 to 34 m over the east middle (the stage block), 18 to 22 m along the back. The model follows it: pavilions
// 21.5 m, colonnade 15 m, the halls' block 25 m, the stage block 32.5 m, the back range 22 m.
// ILLUSTRATED (Wikimedia Commons photos of 2017 and 2018; satellite view): the pavilions' depth, the bay layout of the
// panels and windows, the dancer reliefs (stylised), the bracket capitals and the eave of the colonnade, the frieze,
// the name board and its emblem, the side and back walls, the rooflights, the compound wall and the palms along
// Wallajah Road.
// GUESSED: the stage block's extent; the side walls' windows; the roof plant.
// Sources: Wikipedia "Kalaivanar Arangam"; DT Next (Feb 2016, "Jayalalithaa unveils rebuilt, swanky Kalaivanar
// Arangam"; 26 Feb 2016); sriramv.com 23 Jun 2023; Wikimedia Commons "KalaiVanarArangam 2048x1536 Pixels.jpg" and
// "Wallajah Road 1024x768.jpg" (2 Mar 2017).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, Colonial, halfPlane, ringEdges, at } from './_colonial';
import { fitCircle } from './_saracenic';
import { rng } from './_towers';

const BLD = 'w653527265';
const HP = 21.5, HC = 15.0, HM = 25.0, HH = 32.5, HR = 22.0;
const CR: MKey = 'cream@0.4', OW: MKey = 'offwhite@0.4';

function edge(a: V2, b: V2, out: V2): Edge {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  const t: V2 = [dx / len, dz / len];
  let n: V2 = [t[1], -t[0]];
  if (n[0] * out[0] + n[1] * out[1] < 0) n = [-n[0], -n[1]];
  return { a, b, len, t, n, i: 0 };
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Colonial(kit, lm, 2016, 0.4);
  const M = C.M, G = M.G, S = C.S;
  const rand = rng(1974);
  const ring = (kit.feature(lm, BLD)?.ring as V2[] | undefined) ?? kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Kalaivanar Arangam: no footprint mapped.' };

  // ---------------------------------------------------------------- front line, the curve between the pavilions
  const zF = Math.max(...ring.map((p) => p[1]));
  const arcPts = ring.filter((p) => p[1] < zF - 1 && p[1] > zF - 20 && Math.abs(p[0]) < 30).sort((a, b) => a[0] - b[0]);
  const xL = arcPts.length ? arcPts[0][0] : -18, xR = arcPts.length ? arcPts[arcPts.length - 1][0] : 20;
  const fit = arcPts.length >= 3 ? fitCircle(arcPts) : { c: [0, 60] as V2, r: 36 };
  const zB = Math.min(...arcPts.map((p) => p[1]), zF - 12) - 10.5;    // the back of the front range
  // the curve as a polyline of facets, sampled on the fitted circle between its two ends
  const a0 = Math.atan2(arcPts[0]?.[1] - fit.c[1], arcPts[0]?.[0] - fit.c[0]) || -2.0;
  const a1 = Math.atan2(arcPts[arcPts.length - 1]?.[1] - fit.c[1], arcPts[arcPts.length - 1]?.[0] - fit.c[0]) || -1.1;
  const NF = 9;
  const curve: V2[] = [];
  for (let k = 0; k <= NF; k++) { const a = a0 + ((a1 - a0) * k) / NF; curve.push([fit.c[0] + Math.cos(a) * fit.r, fit.c[1] + Math.sin(a) * fit.r]); }

  // ---------------------------------------------------------------- massing: pavilions, colonnade block, main block
  const front = halfPlane(ring, [0, zB], [0, 1]);
  const main = halfPlane(ring, [0, zB], [0, -1]);
  const pavL = front.length ? halfPlane(front, [xL, 0], [-1, 0]) : [];
  const pavR = front.length ? halfPlane(front, [xR, 0], [1, 0]) : [];
  const mid: V2[] = [[xL, zB], [xR, zB], ...curve.slice().reverse()];
  const cap = (r: V2[], y: number, m: MKey) => { if (r.length >= 3) G.cap(m, r, y, 1); };
  for (const p of [pavL, pavR]) if (p.length >= 3) { G.walls(CR, p, -1.5, HP); cap(p, HP - 0.6, 'concrete'); }
  // the halls' block behind the front range (25 m), stepping down to 22 m along the back, and the stage tower (32.5 m)
  const xMin = Math.min(...ring.map((p) => p[0])), xMax = Math.max(...ring.map((p) => p[0])), zMin = Math.min(...ring.map((p) => p[1]));
  const zRear = zMin + 7;
  const mainF = main.length ? halfPlane(main, [0, zRear], [0, 1]) : [];
  const mainR = main.length ? halfPlane(main, [0, zRear], [0, -1]) : [];
  if (mainF.length >= 3) { G.walls('cream', mainF, -1.5, HM); cap(mainF, HM - 0.6, 'concrete'); }
  if (mainR.length >= 3) { G.walls('cream', mainR, -1.5, HR); cap(mainR, HR - 0.6, 'concrete'); }
  G.walls(CR, mid, -1.5, HC);
  cap(mid, HC - 0.4, 'concrete');
  {
    // where the 2.5D heights reach 31 to 34 m: the east-middle of the block
    const x0 = xMin + 0.44 * (xMax - xMin), x1 = xMax - 5, z0 = zMin + 12, z1 = zMin + 36;
    const tower: V2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    G.walls('cream', tower, HM - 1, HH);
    G.cap('darkConcrete', tower, HH, 1);
    for (const e of ringEdges(tower)) {
      M.wallBox('offwhite', e, -0.2, e.len + 0.2, HH - 0.6, HH, 0.25, 0);
      for (let u = 3; u < e.len - 2; u += 5) M.wallBox('offwhite', e, u - 0.3, u + 0.3, HM, HH - 0.6, 0.2, 0);
    }
    // rooflights along the main roof (the light strips in the satellite view)
    for (const x of [xMin + 0.2 * (xMax - xMin), xMin + 0.3 * (xMax - xMin), xMin + 0.4 * (xMax - xMin)]) {
      const za = zRear + 3, zb = zB - 4;
      const g = new THREE.CylinderGeometry(0.8, 0.8, zb - za, 4, 1, false).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).scale(1, 0.55, 1);
      g.translate(x, HM - 0.4, (za + zb) / 2);
      G.add('glass', g);
      g.dispose();
    }
  }

  // ---------------------------------------------------------------- the pavilions: panels of dancers, glazing, cornices
  const dancer = (e: Edge, u: number, y: number, h: number) => {
    // a Bharatanatyam pose in aramandi (knees out), arms in a line: a flat white figure on the panel
    const s = new THREE.Shape();
    const P: [number, number][] = [[0, 1.0], [0.05, 0.97], [0.06, 0.9], [0.04, 0.86], [0.25, 0.8], [0.36, 0.86], [0.38, 0.82], [0.24, 0.74], [0.09, 0.74],
      [0.1, 0.5], [0.24, 0.36], [0.2, 0.05], [0.28, 0.0], [0.12, 0.0], [0.1, 0.3], [0.0, 0.42], [-0.1, 0.3], [-0.12, 0.0], [-0.28, 0.0], [-0.2, 0.05],
      [-0.24, 0.36], [-0.1, 0.5], [-0.09, 0.74], [-0.3, 0.72], [-0.44, 0.78], [-0.42, 0.82], [-0.28, 0.8], [-0.04, 0.86], [-0.06, 0.9], [-0.05, 0.97]];
    s.moveTo(P[0][0] * h, P[0][1] * h);
    for (const [x, yy] of P.slice(1)) s.lineTo(x * h, yy * h);
    s.closePath();
    const g = new THREE.ShapeGeometry(s, 1).rotateY(Math.atan2(e.n[0], e.n[1]));
    const p = at(e, u, 0.11);
    g.translate(p[0], y, p[1]);
    G.add('white@0.4', g);
    g.dispose();
  };
  const panel = (e: Edge, u0: number, u1: number, y0: number, y1: number) => {
    M.wallQuad('glass', e, u0 + 0.35, u1 - 0.35, y0 + 0.35, y1 - 0.35, 0.08);
    M.wallBox(OW, e, u0, u1, y1 - 0.35, y1, 0.22, 0);
    M.wallBox(OW, e, u0, u1, y0, y0 + 0.35, 0.22, 0);
    M.wallBox(OW, e, u0, u0 + 0.35, y0, y1, 0.22, 0);
    M.wallBox(OW, e, u1 - 0.35, u1, y0, y1, 0.22, 0);
    dancer(e, (u0 + u1) / 2, y0 + 0.6, (y1 - y0) * 0.78);
  };
  const glazing = (e: Edge, u0: number, u1: number, y0: number, y1: number) => {
    M.wallQuad(rand() < 0.5 ? 'glassBlue@0.613' as MKey : 'glassBlue', e, u0, u1, y0, y1, 0.05);
    const n = Math.max(2, Math.round((u1 - u0) / 1.2));
    for (let k = 1; k < n; k++) M.wallBox(OW, e, u0 + ((u1 - u0) * k) / n - 0.05, u0 + ((u1 - u0) * k) / n + 0.05, y0, y1, 0.08, 0.02);
    for (const y of [y0 + (y1 - y0) * 0.33, y0 + (y1 - y0) * 0.66]) M.wallBox(OW, e, u0, u1, y - 0.05, y + 0.05, 0.08, 0.02);
  };
  const Y1 = 9.0, Y2 = 10.0;
  const pavFace = (e: Edge, pattern: 'front' | 'side') => {
    const L = e.len;
    // corner pilasters, the mid cornice, the crown (deep cornice, frieze, coping)
    for (const u of [0, L]) M.wallBox(OW, e, u === 0 ? 0 : L - 1.1, u === 0 ? 1.1 : L, -1.5, HP - 2.6, 0.45, 0);
    M.wallBox(OW, e, -0.5, L + 0.5, Y1, Y2, 1.0, 0);
    M.wallBox('sand@0.4', e, -0.4, L + 0.4, Y1 - 0.25, Y1, 0.7, 0);
    M.wallBox(OW, e, -0.6, L + 0.6, HP - 2.6, HP - 2.0, 1.2, 0);
    M.wallBox('terracotta@0.4', e, -0.45, L + 0.45, HP - 2.0, HP - 1.05, 0.95, 0);
    for (let u = 0.6; u < L; u += 1.2) M.wallBox('cream@0.4', e, u - 0.22, u + 0.22, HP - 1.85, HP - 1.2, 1.02, 0);
    M.wallBox(OW, e, -0.7, L + 0.7, HP - 1.05, HP - 0.35, 1.35, 0);
    M.wallBox(OW, e, -0.3, L + 0.3, HP - 0.35, HP, 0.9, 0);
    if (pattern === 'front') {
      // both storeys: a dancer panel either side of a tall window
      const w = (L - 2.2) / 3;
      for (let k = 0; k < 3; k++) {
        const u0 = 1.1 + k * w + 0.3, u1 = 1.1 + (k + 1) * w - 0.3;
        if (k === 1) { glazing(e, u0 + 0.6, u1 - 0.6, Y2 + 0.4, HP - 3.0); glazing(e, u0 + 0.6, u1 - 0.6, 0.4, Y1 - 0.7); }
        else { panel(e, u0, u1, Y2 + 0.3, HP - 2.9); panel(e, u0, u1, 0.6, Y1 - 0.6); }
      }
    } else {
      const n = Math.max(1, Math.round((L - 2.2) / 7.5)), w = (L - 2.2) / n;
      for (let k = 0; k < n; k++) {
        const u0 = 1.1 + k * w + 0.3, u1 = 1.1 + (k + 1) * w - 0.3;
        if (u1 - u0 < 2.5) continue;
        if (k % 2 === 0) { panel(e, u0, u1, Y2 + 0.3, HP - 2.9); glazing(e, u0 + 0.5, u1 - 0.5, 0.4, Y1 - 0.7); }
        else { glazing(e, u0 + 0.5, u1 - 0.5, Y2 + 0.4, HP - 3.0); panel(e, u0, u1, 0.6, Y1 - 0.6); }
      }
    }
  };
  const dF: V2 = [0, 1];
  for (const p of [pavL, pavR]) {
    for (const e of ringEdges(p)) {
      if (e.len < 3) continue;
      const fr = e.n[0] * dF[0] + e.n[1] * dF[1] > 0.9;
      const back = e.n[1] < -0.9;
      if (back) continue;
      pavFace(e, fr ? 'front' : 'side');
    }
  }

  // ---------------------------------------------------------------- the concave colonnade: arched windows over the entrance
  {
    const Yb = 4.6, Yt = 12.6;
    for (let k = 0; k < NF; k++) {
      const a = curve[k], b = curve[k + 1];
      const mpt: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const e = edge(a, b, [fit.c[0] - mpt[0], fit.c[1] - mpt[1]]);
      const L = e.len, u = L / 2, w = Math.min(2.4, L - 1.3);
      // a column at the facet joint with stepped bracket capitals (potikai), the arched blue window, the podium below
      M.wallBox(OW, e, -0.45, 0.45, Yb - 0.3, Yt + 0.4, 0.6, 0);
      M.wallBox(OW, e, -0.75, 0.75, Yt - 0.35, Yt - 0.05, 0.8, 0);
      M.wallBox(OW, e, -1.0, 1.0, Yt - 0.05, Yt + 0.4, 1.0, 0);
      M.wallBox('cream@0.4', e, -0.1, L + 0.1, Yb - 0.6, Yb - 0.2, 0.35, 0);
      const win = new THREE.Shape();
      win.moveTo(-w / 2, 0); win.lineTo(w / 2, 0); win.lineTo(w / 2, Yt - Yb - w / 2);
      for (let i = 1; i < 8; i++) { const t = (i / 8) * Math.PI; win.lineTo(Math.cos(t) * (w / 2), Yt - Yb - w / 2 + Math.sin(t) * (w / 2)); }
      win.lineTo(-w / 2, Yt - Yb - w / 2);
      win.closePath();
      const g = new THREE.ShapeGeometry(win, 1).rotateY(Math.atan2(e.n[0], e.n[1]));
      const p = at(e, u, 0.06);
      g.translate(p[0], Yb, p[1]);
      G.add(k % 3 === 1 ? 'glassBlue@0.613' as MKey : 'glassBlue', g);
      g.dispose();
      for (const y of [Yb + 2.6, Yb + 5.2]) M.wallBox(OW, e, u - w / 2, u + w / 2, y - 0.06, y + 0.06, 0.1, 0.03);
      M.wallBox(OW, e, u - 0.05, u + 0.05, Yb, Yt - w / 2, 0.1, 0.03);
      // the entrance doors in the middle facets, glass under a canopy band
      if (k >= NF / 2 - 2 && k < NF / 2 + 2) {
        M.wallQuad('windowLit', e, 0.4, L - 0.4, 0.3, Yb - 0.9, 0.05);
        M.wallBox(OW, e, 0.0, L, Yb - 0.9, Yb - 0.3, 1.6, 0);
      }
      // the deep eave over the colonnade, sweeping up towards the pavilions
      const f = (k + 0.5 - NF / 2) / (NF / 2), rise = 1.1 * f * f;
      M.wallBox('sand@0.4', e, -0.3, L + 0.3, Yt + 0.4, Yt + 0.75, 1.3, 0);
      M.wallBox(OW, e, -0.3, L + 0.3, Yt + 0.75, HC - 0.35 + rise, 1.6, 0);
      M.wallBox('terracotta@0.4', e, -0.3, L + 0.3, HC - 0.35 + rise, HC + rise, 1.2, 0);
    }
    // the name board on the colonnade's roof: Tamil in white on blue, lit at night
    const m = curve[Math.floor(NF / 2)];
    const nIn: V2 = [fit.c[0] - m[0], fit.c[1] - m[1]];
    const nl = Math.hypot(nIn[0], nIn[1]) || 1;
    const n: V2 = [nIn[0] / nl, nIn[1] / nl];
    const bc: V2 = [m[0] - n[0] * 2.8, m[1] - n[1] * 2.8];
    const be = edge([bc[0] - n[1] * 6, bc[1] + n[0] * 6], [bc[0] + n[1] * 6, bc[1] - n[0] * 6], n);
    for (const s of [2.5, 6.0, 9.5]) {
      const p = at(be, s, -0.3);
      G.post('darkSteel', p[0], p[1], HC - 0.4, HC + 3.3, 0.09, 0.09, 4);
    }
    M.wallBox('roofBlue@0.5', be, 0.4, 11.6, HC + 1.1, HC + 3.1, 0.25, 0);
    S.text(be, 6.0, HC + 1.25, 'கலைவாணர் அரங்கம்', { h: 1.7, color: '#ffffff', glow: 0.9, off: 0.3, maxW: 10.6 });
    // the emblem disc over the board's middle
    const ep = at(be, 6.0, 0.05);
    const disc = new THREE.CircleGeometry(0.55, 12).rotateY(Math.atan2(be.n[0], be.n[1])).translate(ep[0], HC + 3.65, ep[1]);
    G.add('white@0.5', disc);
    disc.dispose();
    G.post('darkSteel', ep[0] - be.n[0] * 0.3, ep[1] - be.n[1] * 0.3, HC + 3.1, HC + 3.6, 0.05, 0.05, 4);
  }

  // ---------------------------------------------------------------- the main block: side and back walls, window bands
  if (main.length >= 3) {
    for (const e of ringEdges(main)) {
      if (e.len < 4 || Math.abs(e.n[1] - 1) < 0.1) continue;
      const n = Math.max(1, Math.round(e.len / 6.0));
      for (let k = 0; k <= n; k++) {
        const u = (k * e.len) / n;
        M.wallBox('offwhite', e, Math.max(0, u - 0.5), Math.min(e.len, u + 0.5), -1.5, HM, 0.3, 0);
      }
      for (const [y0, y1] of [[1.0, 4.4], [6.6, 8.6], [11.2, 13.2], [15.0, 16.6]]) {
        for (let k = 0; k < n; k++) {
          const u0 = (k * e.len) / n + 1.0, u1 = ((k + 1) * e.len) / n - 1.0;
          if (u1 - u0 < 1) continue;
          M.wallQuad(rand() < 0.2 ? 'windowLit' : 'glassBlue', e, u0, u1, y0, y1, 0.04);
        }
      }
      M.wallBox('offwhite', e, -0.2, e.len + 0.2, HM - 0.6, HM, 0.35, 0);
    }
    // rooftop air-conditioning plant
    const unit = M.unit('box', 'steel');
    const zMin = Math.min(...ring.map((p) => p[1]));
    for (let k = 0; k < 14; k++) {
      const x = -34 + rand() * 68, z = zMin + 2 + rand() * 4;
      M.put(unit, x, HM - 0.6, z, 0, 1.6, 1.3, 1.1);
    }
  }

  // ---------------------------------------------------------------- the compound wall on Wallajah Road and its palms
  {
    const zW = zF + 3.0;                                // inside the mapped front road w1141066179
    const xs = [-48, 48];
    const gap: [number, number] = [-5, 5];
    for (const [x0, x1] of [[xs[0], gap[0]], [gap[1], xs[1]]] as [number, number][]) {
      G.box('cream', (x0 + x1) / 2, 0.15, zW, x1 - x0, 1.3, 0.35);
      for (let x = x0; x <= x1 + 0.01; x += 4.0) {
        G.box('cream', x, 0.6, zW, 0.55, 2.4, 0.55);
        G.box('offwhite', x, 1.86, zW, 0.68, 0.12, 0.68);
      }
      for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.24) G.box('darkSteel', x, 1.25, zW, 0.04, 1.0, 0.04);
      G.box('darkSteel', (x0 + x1) / 2, 1.78, zW, x1 - x0, 0.06, 0.06);
    }
    for (const x of gap) { G.box('cream', x, 1.2, zW, 1.0, 3.6, 1.0); G.box('offwhite', x, 3.06, zW, 1.2, 0.16, 1.2); }
    for (let x = -36; x <= 36; x += 8) if (Math.abs(x) > 8) S.grove.palm(x, zF + 1.6, 6.5 + rand() * 2.5, 2.6);
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'The 2016 auditorium on its OSM outline w653527265: the two front pavilions from its corners and the concave '
      + 'colonnade on a circle fitted to its curved front. Heights follow the Google 2.5D map cell by cell (pavilions 21.5 m, '
      + 'colonnade 15 m, halls 25 m, stage block 32.5 m); the dancer panels, the frieze, the Tamil name board, the compound '
      + 'wall and the palms are illustrated from 2017 and 2018 photos. The front is floodlit and the board lit at night.',
  };
}
