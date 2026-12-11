// The Tamil Nadu Police Museum, Pantheon Road, Egmore: the old office of the Commissioner of Police. A two-storeyed
// bungalow of 1842 built for C. Arunagiri Mudaliar and bought in 1856, with 14 acres, by Lt Col J. C. Boulderson, the
// first Commissioner of Madras Police, for Rs 21,000; the Commissioner's office until 2013. Restored from October 2020
// in nine months (lime plaster, Madras terrace roofs, the wooden spiral stair) and opened as the museum by Chief
// Minister M. K. Stalin on 28 September 2021. Red walls with white dressings: round arches in white rings on the ground
// floor; verandahs of red columns with white capitals on the first floor, under a sloping tiled eave on one part and a
// white parapet with a red band on the rest; a portico of white Doric columns with a balustraded balcony, where the
// Commissioner's blue Plymouth Belvedere is parked; a blue police van in the paved forecourt among potted palms. The
// white gateway on Pantheon Road has a big arch and a small one either side of a tall pier with a red niche and the
// police emblem; from the street the name is in English over the big arch and in Tamil over the small one, the other
// way round on the inner face, and lamps ring both arches at night. Open in November 2026.
//
// MAPPED (OSM, read from the record at build time): the building w355095196, an E-shaped plan opening north-west: the
// main range, the north-east and south-west wings, the projection for the portico between them (its half-round front
// seen in the satellite view) and the projection at the back. The gateway stands where the two drives w1268343216 and
// w1268343217 meet Pantheon Road.
// MEASURED: Google 2.5D 11.9 m.
// ILLUSTRATED (the 2021 photo of the front with the portico, the Plymouth and the van, from indecohotels.com via
// citizenmatters.in; the gateway by day, Feb 2022, venkatarangan.com, and at night, 30 Sep 2022, Wikimedia Commons
// "TN Police museum 41.jpg"; satellite view): storey heights (5.4 and 4.8 m), the arch and column rhythm, the
// verandahs on the faces round the forecourt, the tiled eave on the wings' inner faces, the portico's columns and
// balcony, the colours, the vehicles' sizes and places, the gateway's size and lettering.
// GUESSED: which faces carry verandahs and which the tiled eave; the back faces' windows; the speedboat's place (the
// museum says the boat, a penny-farthing and a Royal Enfield are shown on the verandah); the gateway's exact spot
// along the road (no satellite view shows it under the trees).
// Sources: Wikipedia "Tamil Nadu Police Museum, Chennai"; tnpolicemuseumchennai.com (About); Citizen Matters (Steve
// Borgia interview, Oct 2021); venkatarangan.com (19 Mar 2022); Wikimedia Commons "TN Police museum" photos (2022).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, Colonial, archRing, colKeys, column, norm, offsetEdges, pierced, vehicle, ringEdges, at } from './_colonial';
import { SERIF } from './_stores';
import { balRun } from './_classical';
import { clean } from './_heritage';

const Y1 = 5.4, YR = 10.2;
const RED: MKey = 'templeRed', WH: MKey = 'white';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Colonial(kit, lm, 1842, 0.3);
  const M = C.M, G = M.G, S = C.S;
  let ring = clean(kit.ringLocal(lm));
  if (ring.length < 3) return { group, notes: 'Police Museum: no footprint mapped.' };

  // ---------------------------------------------------------------- the portico projection and the range behind it
  const NW = C.dir(305);
  const proj = (p: V2) => p[0] * NW[0] + p[1] * NW[1];
  const fwd = ringEdges(ring, 1).filter((e) => e.n[0] * NW[0] + e.n[1] * NW[1] > 0.9).sort((a, b) => proj(a.a) - proj(b.a));
  let portico: { e: Edge; depth: number } | null = null;
  if (fwd.length >= 2 && fwd[1].len > 5 && fwd[1].len < 14) {
    const e = fwd[1], depth = proj(e.a) - proj(fwd[0].a);
    if (depth > 4 && depth < 16) {
      portico = { e, depth };
      // the range without the portico: pull the portico's front back onto the main face
      ring = clean(ring.map((p) => (Math.hypot(p[0] - e.a[0], p[1] - e.a[1]) < 0.05 || Math.hypot(p[0] - e.b[0], p[1] - e.b[1]) < 0.05
        ? [p[0] - e.n[0] * depth, p[1] - e.n[1] * depth] as V2 : p)), 0.3);
    }
  }
  const es = ringEdges(ring, 0);
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  // verandah faces: those round the forecourt (facing north-west, or facing into the forecourt from the wings)
  const fore = (e: Edge) => {
    const f = e.n[0] * NW[0] + e.n[1] * NW[1];
    if (f > 0.9) return true;
    const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
    // a wing's inner face: facing across the NW axis and lying in front of the main range
    return Math.abs(f) < 0.3 && proj(m) - proj([cx, cz]) > 1.0 && e.len > 6 && ((m[0] - cx) * e.n[0] + (m[1] - cz) * e.n[1]) < 0;
  };
  const isV = es.map((e) => fore(e) && e.len > 5);
  const upper = offsetEdges(ring, isV.map((v) => (v ? 1.7 : 0)));

  // ---------------------------------------------------------------- the two storeys, the roof and its balustrade
  const red: MKey = 'templeRed@0.3', white: MKey = 'white@0.3';
  G.walls((a) => {
    const e = es.find((q) => q.a === a);
    return e && fore(e) ? red : RED;
  }, ring, -1.5, Y1);
  G.cap('stone', ring, Y1, 1);
  G.walls((a) => {
    const i = upper.indexOf(a);
    return i >= 0 && isV[i] ? 'offwhite@0.3' : RED;
  }, upper, Y1, YR);
  G.cap('terracotta', ring, YR, 1);
  G.cap(WH, ring, YR - 0.4, -1);
  // the wings' faces across the forecourt carry a sloping tiled eave over the verandah (the 2021 photo); every other
  // roof edge a plain white parapet with a red band at the top
  const wingFace = (e: Edge) => fore(e) && Math.abs(e.n[0] * NW[0] + e.n[1] * NW[1]) < 0.3;
  for (const e of es) {
    const v = fore(e);
    const t = v ? white : WH;
    M.wallBox(t, e, -0.15, e.len + 0.15, Y1 - 0.35, Y1, 0.25, 0);      // floor band
    if (wingFace(e)) {
      const a = at(e, -0.3, -0.4), b = at(e, e.len + 0.3, -0.4), c = at(e, e.len + 0.3, 1.0), q = at(e, -0.3, 1.0);
      G.quad('roofRed', [a[0], YR + 0.5, a[1]], [b[0], YR + 0.5, b[1]], [c[0], YR - 0.45, c[1]], [q[0], YR - 0.45, q[1]], [e.n[0], 1, e.n[1]]);
      G.quad('bronze', [a[0], YR + 0.4, a[1]], [b[0], YR + 0.4, b[1]], [c[0], YR - 0.55, c[1]], [q[0], YR - 0.55, q[1]], [-e.n[0], -1, -e.n[1]]);
      M.wallBox(red, e, -0.3, e.len + 0.3, YR - 0.75, YR - 0.45, 0.08, 1.0);
      continue;
    }
    M.wallBox(t, e, -0.2, e.len + 0.2, YR - 0.5, YR, 0.3, 0);           // cornice
    M.wallBox(t, e, -0.15, e.len + 0.15, YR, YR + 0.85, 0.3, -0.3);     // parapet
    M.wallBox(v ? red : RED, e, -0.2, e.len + 0.2, YR + 0.85, YR + 1.0, 0.4, -0.35);
  }

  // ---------------------------------------------------------------- ground floor: round-arched openings in white rings
  for (const e of es) {
    const v = fore(e);
    const n = Math.max(1, Math.round(e.len / 3.4)), bay = e.len / n;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * bay;
      M.wallQuad('bronze', e, u - 0.75, u + 0.75, 0.4, 3.3, 0.05);
      const arch = new THREE.CircleGeometry(0.75, 8, 0, Math.PI).rotateY(Math.atan2(e.n[0], e.n[1]));
      const p = at(e, u, 0.05);
      arch.translate(p[0], 3.3, p[1]);
      G.add('darkGlass', arch);
      arch.dispose();
      archRing(M, v ? white : WH, e, u, 0.4, 1.5, 3.3 + 0.75 - 0.4, 0.2, 0.0, 0.08);
      M.wallBox(v ? white : WH, e, u - 0.95, u - 0.75, 0.4, 3.3, 0.08, 0);
      M.wallBox(v ? white : WH, e, u + 0.75, u + 0.95, 0.4, 3.3, 0.08, 0);
      M.wallBox(WH, e, u - 0.15, u + 0.15, 4.05, 4.4, 0.14, 0);          // keystone
    }
  }

  // ---------------------------------------------------------------- first floor: verandahs of red columns, or windows
  const rc = colKeys(M, 'templeRed@0.3', 'white@0.3', 8);
  for (let i = 0; i < es.length; i++) {
    const e = es[i];
    if (isV[i]) {
      // parapet wall on the outline, columns on it, the white verandah wall behind with its doors
      M.wallBox(white, e, 0.0, e.len, Y1, Y1 + 1.0, 0.0001 + 0.3, -0.3);
      const n = Math.max(2, Math.round(e.len / 2.6));
      for (let k = 0; k <= n; k++) {
        const p = at(e, 0.3 + (k * (e.len - 0.6)) / n, -0.15);
        column(M, rc, p[0], Y1 + 1.0, p[1], YR - 0.5 - Y1 - 1.0, 0.25);
      }
      const ue = ringEdges(upper, 0)[i];
      if (ue) {
        const nd = Math.max(1, Math.round(ue.len / 3.0));
        for (let k = 0; k < nd; k++) {
          const u = ((k + 0.5) * ue.len) / nd;
          M.wallQuad(k % 3 === 1 ? 'windowLit' : 'bronze', ue, u - 0.6, u + 0.6, Y1 + 0.1, Y1 + 3.0, 0.04);
          M.wallBox('white', ue, u - 0.75, u + 0.75, Y1 + 3.0, Y1 + 3.6, 0.06, 0);
        }
      }
    } else {
      const n = Math.max(1, Math.round(e.len / 3.4)), bay = e.len / n;
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * bay;
        M.wallQuad(k % 4 === 2 ? 'windowLit' : 'darkGlass', e, u - 0.6, u + 0.6, Y1 + 0.9, Y1 + 3.3, 0.05);
        M.wallBox(WH, e, u - 0.8, u + 0.8, Y1 + 3.3, Y1 + 3.55, 0.18, 0);
        M.wallBox(WH, e, u - 0.8, u + 0.8, Y1 + 0.7, Y1 + 0.9, 0.2, 0);
        M.wallBox(WH, e, u - 0.8, u - 0.6, Y1 + 0.9, Y1 + 3.3, 0.12, 0);
        M.wallBox(WH, e, u + 0.6, u + 0.8, Y1 + 0.9, Y1 + 3.3, 0.12, 0);
      }
    }
  }

  // ---------------------------------------------------------------- the portico: half-round, paired Doric columns, balcony
  if (portico) {
    const { e, depth } = portico;
    const w = e.len, r = w / 2;
    const back = at(e, w / 2, -depth), c = at(e, w / 2, -r);           // c: centre of the half-round
    const ax = e.n, tx = e.t;
    const outline: V2[] = [];
    outline.push([back[0] - tx[0] * r, back[1] - tx[1] * r]);
    for (let k = 0; k <= 12; k++) {
      const a = -Math.PI / 2 + (k / 12) * Math.PI;
      outline.push([c[0] + ax[0] * Math.cos(a) * r + tx[0] * Math.sin(a) * r, c[1] + ax[1] * Math.cos(a) * r + tx[1] * Math.sin(a) * r]);
    }
    outline.push([back[0] + tx[0] * r, back[1] + tx[1] * r]);
    // plinth with steps, columns, the entablature slab and the balcony on it
    G.walls('stone', outline, -1.0, 0.6);
    G.cap('stone', outline, 0.6, 1);
    const pc = colKeys(M, 'white@0.3', 'white@0.3', 10);
    const YC = 5.0;
    for (const k of [-5, -2.5, 0, 2.5, 5]) {
      const a = (k / 6) * Math.PI / 2 * 1.08;
      for (const s of [-0.38, 0.38]) {
        const rr = r - 0.55;
        const px = c[0] + ax[0] * Math.cos(a) * rr + tx[0] * (Math.sin(a) * rr) + (-ax[0] * Math.sin(a) + tx[0] * Math.cos(a)) * s;
        const pz = c[1] + ax[1] * Math.cos(a) * rr + tx[1] * (Math.sin(a) * rr) + (-ax[1] * Math.sin(a) + tx[1] * Math.cos(a)) * s;
        column(M, pc, px, 0.6, pz, YC - 0.6, 0.27);
      }
    }
    for (const sd of [-1, 1]) {
      const p: V2 = [back[0] + tx[0] * sd * (r - 0.6) + ax[0] * 0.9, back[1] + tx[1] * sd * (r - 0.6) + ax[1] * 0.9];
      column(M, pc, p[0], 0.6, p[1], YC - 0.6, 0.27);
    }
    G.walls(white, outline, YC, YC + 0.75);
    G.cap(WH, outline, YC, -1);
    G.cap('terracotta', outline, YC + 0.75, 1);
    const pin = (p: V2): V2 => { const d = norm([c[0] - p[0], c[1] - p[1]]); return [p[0] + d[0] * 0.2, p[1] + d[1] * 0.2]; };
    for (let i = 0; i + 1 < outline.length; i++) {
      const a = pin(outline[i]), b = pin(outline[i + 1]);
      balRun(C.P, a, b, YC + 0.75, 1.0, { mat: 'white', slot: 'darkGranite', t: 0.22, pitch: 0.34 });
      if (i % 3 === 0) G.box(red, a[0], YC + 1.3, a[1], 0.45, 1.1, 0.45);
    }
    // the blue Plymouth Belvedere under the portico, nose out
    vehicle(M, 'car', c[0] - ax[0] * 0.8, 0.6, c[1] - ax[1] * 0.8, Math.atan2(-ax[1], ax[0]), 'paintBlue');
  }

  // ---------------------------------------------------------------- the other exhibits in the forecourt
  {
    const sw = es.filter((e) => fore(e) && Math.abs(e.n[0] * NW[0] + e.n[1] * NW[1]) < 0.3).sort((a, b) => b.len - a.len);
    if (sw[0]) {
      const e = sw[0];
      const p = at(e, e.len * 0.55, 4.2);
      vehicle(M, 'van', p[0], C.g(p[0], p[1]), p[1], Math.atan2(-e.t[1], e.t[0]), 'busBlue');
    }
    if (sw[1]) {
      const e = sw[1];
      // the Marine Police speedboat on its trailer against the wing, under the verandah (its place is a guess)
      const p = at(e, e.len * 0.5, 1.6);
      vehicle(M, 'boat', p[0], C.g(p[0], p[1]), p[1], Math.atan2(-e.t[1], e.t[0]), 'white');
    }
  }

  // ---------------------------------------------------------------- potted areca palms along the forecourt (2021 photo)
  {
    const front = es.filter((e) => e.n[0] * NW[0] + e.n[1] * NW[1] > 0.9 && e.len > 5);
    for (const e of front) {
      for (let u = 1.5; u < e.len - 1; u += 2.8) {
        const p = at(e, u, 3.2);
        if (portico && Math.hypot(p[0] - at(portico.e, portico.e.len / 2, 0)[0], p[1] - at(portico.e, portico.e.len / 2, 0)[1]) < 7) continue;
        S.grove.palm(p[0], p[1], 2.2, 1.1);
        G.post('terracotta', p[0], p[1], -0.2, 0.55, 0.4, 0.32, 6);
      }
    }
  }

  // ---------------------------------------------------------------- the entrance arch on Pantheon Road
  {
    const gc: V2 = [84.5, -15.0];                     // where the two drives meet Pantheon Road (OSM w1268343216/7)
    const along = C.dir(53), outN = C.dir(323);
    const gE: Edge = { a: [gc[0] - along[0] * 7.0, gc[1] - along[1] * 7.0], b: [gc[0] + along[0] * 7.0, gc[1] + along[1] * 7.0], len: 14, t: along, n: outN, i: 0 };
    // looking in from the road: the small arch on the left, the red pier, the big arch, then a pier and a wing
    const L = (s: number) => (gE.n[1] * gE.t[0] - gE.n[0] * gE.t[1] > 0 ? s : gE.len - s);
    const holes = [{ u: L(2.6), y: -0.5, w: 3.0, h: 5.0 + 0.5, point: 1 }, { u: L(9.0), y: -0.5, w: 6.2, h: 7.2 + 0.5, point: 1 }];
    const [p0, p1] = [Math.min(L(0.6), L(12.9)), Math.max(L(0.6), L(12.9))];
    pierced(M, white, gE, p0, p1, -0.5, 9.0, 0.9, holes, 0.45);
    const [r0, r1] = [Math.min(L(4.15), L(5.85)), Math.max(L(4.15), L(5.85))];
    // the tall middle pier: white, with a red round-headed niche (lit red at night) and the police emblem on it
    M.wallBox(white, gE, r0, r1, -0.5, 10.6, 1.3, -0.65);
    M.wallBox(white, gE, r0 - 0.15, r1 + 0.15, 10.6, 10.9, 1.5, -0.75);
    for (const side of [1, -1]) {
      const ge: Edge = side > 0 ? gE : { ...gE, n: [-gE.n[0], -gE.n[1]], a: gE.b, b: gE.a, t: [-gE.t[0], -gE.t[1]] };
      const uc = side > 0 ? (r0 + r1) / 2 : 14 - (r0 + r1) / 2;
      const niche = new THREE.Shape();
      const nw = (r1 - r0) - 0.5;
      niche.moveTo(-nw / 2, 0); niche.lineTo(nw / 2, 0); niche.lineTo(nw / 2, 7.4);
      for (let k = 1; k < 8; k++) { const a = (k / 8) * Math.PI; niche.lineTo(Math.cos(a) * nw / 2, 7.4 + Math.sin(a) * nw / 2); }
      niche.lineTo(-nw / 2, 7.4); niche.closePath();
      const q = at(ge, uc, 0.66);
      const ng = new THREE.ShapeGeometry(niche, 1).rotateY(Math.atan2(ge.n[0], ge.n[1])).translate(q[0], 0.4, q[1]);
      G.add('templeRed@0.9', ng);
      ng.dispose();
      const d = at(ge, uc, 0.7);
      const disc = new THREE.CircleGeometry(0.6, 12).rotateY(Math.atan2(ge.n[0], ge.n[1])).translate(d[0], 6.0, d[1]);
      G.add('gold', disc);
      disc.dispose();
    }
    // red bands at the springing of the arches and under the cornice
    M.wallBox(red, gE, p0, p1, 8.62, 8.8, 0.05, 0.45);
    for (const [s0, s1, d, o] of [[0.6, 1.1, 1.1, -0.55], [4.1, 5.9, 1.5, -0.75], [12.1, 12.9, 1.1, -0.55]] as [number, number, number, number][]) {
      const [a0, a1] = [Math.min(L(s0), L(s1)), Math.max(L(s0), L(s1))];
      M.wallBox(red, gE, a0, a1, 3.9, 4.1, d, o);
    }
    M.wallBox(white, gE, p0 - 0.2, p1 + 0.2, 9.0, 9.3, 1.2, -0.6);
    archRing(M, white, gE, L(9.0), -0.5, 6.2, 7.7, 0.35, 0.45, 0.12);
    archRing(M, white, gE, L(2.6), -0.5, 3.0, 5.5, 0.3, 0.45, 0.12);
    // lamps round the big arch, lit at night
    const lamp = M.unit('box', 'lamp', false);
    for (let k = 0; k <= 10; k++) {
      const a = (k / 10) * Math.PI;
      for (const side of [0.62, -0.62]) {
        const p = at(gE, L(9.0) + Math.cos(a) * 3.6, side);
        M.put(lamp, p[0], 4.1 + Math.sin(a) * 3.6, p[1], 0, 0.22, 0.22, 0.22);
        if (k % 2 === 0) {
          const q = at(gE, L(2.6) + Math.cos(a) * 1.85, side);
          M.put(lamp, q[0], 3.5 + Math.sin(a) * 1.85, q[1], 0, 0.2, 0.2, 0.2);
        }
      }
    }
    S.text(gE, L(9.0), 7.3, 'TAMILNADU POLICE MUSEUM', { h: 1.05, color: '#a3262a', font: SERIF, off: 0.62, maxW: 8.2 });
    S.text(gE, L(2.6), 5.1, 'தமிழ்நாடு காவல் அருங்காட்சியகம்', { h: 0.62, color: '#a3262a', off: 0.62, maxW: 4.2 });
    // the same names on the inner face
    const inner: Edge = { ...gE, n: [-gE.n[0], -gE.n[1]], a: gE.b, b: gE.a, t: [-gE.t[0], -gE.t[1]] };
    // inside, the names change places: the Tamil over the big arch, the English over the small one (night photo, Sep 2022)
    S.text(inner, 14 - L(9.0), 7.4, 'தமிழ்நாடு காவல் அருங்காட்சியகம்', { h: 0.95, color: '#3a2a26', off: 0.47, maxW: 7.2 });
    S.text(inner, 14 - L(2.6), 5.1, 'TAMILNADU POLICE MUSEUM', { h: 0.62, color: '#3a2a26', font: SERIF, off: 0.47, maxW: 4.0 });
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'The museum stands on its OSM outline w355095196: the main range, the two wings and the back projection, with the '
      + 'half-round portico on the projection between the wings. Storeys, verandahs, arches, the portico, the Plymouth and the '
      + 'van are illustrated from a 2021 photo, the gateway on Pantheon Road (placed where the mapped drives meet the road) '
      + 'from 2022 photos by day and night; the speedboat\'s place is a guess. Softly floodlit at night, the gateway lamps lit.',
  };
}
