// Victory War Memorial (formerly "Cupid's Bow"), in the roundabout at the south end of Fort St George where the Marina
// begins. Built to mark the Allied victory of 1914 to 1918 and later made the memorial of 1939 to 1945 too, to those
// of the Madras Presidency who died in the wars; later inscriptions add 1947 to 1948, 1962 and after. Kept by the Army.
//
// What stands here, from the photographs (Wikimedia Commons, 2012 to 2024) and the satellite view (imagery 2026): a tall
// pale grey granite obelisk, a square shaft tapering a little, with sunken panels in two tiers on each face carrying
// "1914 VICTORY 1918" and "1939 VICTORY 1945" (English on the east face, Telugu north, Hindi west, Tamil south), a
// heavy projecting cornice, a stepped cap, a small dome and a ball finial; "WAR MEMORIAL" on the die below. From each
// corner of the die a low inscribed wall runs out diagonally to a short dark granite pillar carrying a globe lamp, so the
// memorial is an X in plan (as the satellite view shows). It stands on a stepped square base in a round paved court
// (about 22 m across) in the middle of Victory Park, a lawn under big trees, beside a 30 m flagpole with a large
// national flag. The park is ringed by curved shelters under red roofs and small domed kiosks, with blue railings on
// low walls in the gaps; the gate faces the beach road on the east, by a low wall lettered INDIAN ARMY.
//
// MAPPED (OSM, read from the record at build time): the site is the whole of Victory Park ("inside": every building whose
// centre lies in it is built here, and those are exactly the memorial and the thirteen shelters and kiosks below; no
// satellite footprint lies in the park); the memorial r15256242 (its 7.8 by 7.1 m outline is the stepped base; the
// obelisk stands at its centre with its faces on the outline's sides, VICTORY in each face's language by the compass);
// the flagpole n10536304475; the park
// w1130557261 (its centroid is the ring's centre); the shelters w1130557244, w1130557247, w1130557248, w1130557249,
// w1130557250 and the kiosks w1130557238, w1130557239, w1130557240, w1130557241, w1130557242, w1130557243,
// w1130557245, w1130557246, each on its own outline; the railings w1130557251 to w1130557255; the paths w1130557257
// (gate to court), whose crossing with the east railing places the gate.
// ILLUSTRATED: every height (the obelisk about 15 m to the finial: the OSM building's Google 2.5D figure of 6.1 m is the
// average over the X, not the shaft), the panels and lettering, the walls and pillars, the round court (satellite view),
// the shelters' and kiosks' form (satellite view and photographs), the railings' blue, the flag's size, the lamps.
// Sources: Wikipedia "Victory War Memorial"; Wikimedia Commons (Victory War Memorial in Chennai, Tamil Nadu 01 to 16,
// Chennai War Memorial - angled); tourism listings (flagpole 30.5 m); Google satellite view (imagery 2026, Airbus and
// Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { Tris, centroid, type V3 } from './_saracenic';
import { domeProf, lathe } from './_heritage';
import { insetRing } from './_memorial';
import { fenceOn, flagpole, globeLamp, railing } from './_tributes';

const SHELTERS = ['w1130557244', 'w1130557247', 'w1130557248', 'w1130557249', 'w1130557250'];
const KIOSKS = ['w1130557238', 'w1130557239', 'w1130557240', 'w1130557241', 'w1130557242', 'w1130557243', 'w1130557245', 'w1130557246'];
const FENCES = ['w1130557251', 'w1130557252', 'w1130557253', 'w1130557254', 'w1130557255'];
const GATE_PATH = 'w1130557257';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const T = new Tris();
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const ST: MatName = 'stone', DG: MatName = 'darkGranite';
  const circle = (c: V2, r: number, n = 36): V2[] => Array.from({ length: n }, (_, i) => [c[0] + Math.cos((i / n) * Math.PI * 2) * r, c[1] + Math.sin((i / n) * Math.PI * 2) * r] as V2);

  // ---------------------------------------------------------------- the stepped base on the mapped outline, the round court
  const memF = kit.feature(lm, 'r15256242');
  const base: V2[] = memF?.ring && memF.ring.length >= 3 ? memF.ring : [[-3.8, -3.5], [-3.9, 3.5], [3.9, 3.6], [3.8, -3.5]];
  const C = centroid(base);
  const y0 = gy(C[0], C[1]);
  P.add(ST, prism(circle(C, 11.0, 40), y0 - 1.5, y0 + 0.12));                      // the paved court
  P.add('granite', prism(circle(C, 9.7, 40), y0 - 0.5, y0 + 0.25));                 // a step round the base
  P.add('granite', prism(insetRing(base, -0.9), y0 - 0.5, y0 + 0.45));
  P.add('granite', prism(insetRing(base, -0.45), y0 + 0.45, y0 + 0.65));
  P.add(ST, prism(base, y0 + 0.65, y0 + 0.85));
  const yB = y0 + 0.85;

  // ---------------------------------------------------------------- the obelisk, its walls and pillars, turned to the outline
  // (everything of the memorial itself is built round the origin in its own frame, whose x axis runs along the mapped
  // outline's sides, and set at the outline's centre)
  let phi = 0;
  {
    let best = 0;
    for (let i = 0; i < base.length; i++) {
      const a = base[i], b = base[(i + 1) % base.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L > best) { best = L; phi = Math.atan2(b[1] - a[1], b[0] - a[0]); }
    }
    phi = ((phi % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
    if (phi > Math.PI / 4) phi -= Math.PI / 2;
  }
  const memo = new THREE.Group();
  memo.name = 'memorial';
  memo.position.set(C[0], 0, C[1]);
  memo.rotation.y = -phi;
  const ob = new Parts(kit);
  {
    const box = (m: MatName, h0: number, h1: number, half: number, half1 = half) => {
      // a square frustum from half (at h0) to half1 (at h1)
      const g = new THREE.CylinderGeometry(half1 * Math.SQRT2, half * Math.SQRT2, h1 - h0, 4, 1, false, Math.PI / 4);
      ob.add(m, flat(g).translate(0, yB + (h0 + h1) / 2, 0));
    };
    box(ST, 0, 0.45, 2.05);                 // base moulding
    box(ST, 0.45, 2.55, 1.7);               // the die
    box(ST, 2.55, 2.85, 1.9);               // its cornice
    box(ST, 2.85, 3.15, 1.55, 1.45);        // the shaft's footing
    box(ST, 3.15, 12.2, 1.32, 1.06);        // the shaft, tapering
    box(ST, 12.2, 12.55, 1.2);              // necking
    box(ST, 12.55, 13.0, 1.55, 1.75);       // the projecting cornice, flaring out
    box(ST, 13.0, 13.2, 1.75);
    box(ST, 13.2, 13.55, 1.25, 0.95);       // the stepped cap
    box(ST, 13.55, 13.8, 0.85, 0.7);
    ob.add(ST, lathe(domeProf(0.7, 0.75, 'round', 4), 8).translate(0, yB + 13.8, 0));
    ob.add(ST, flat(new THREE.CylinderGeometry(0.07, 0.1, 0.3, 6)).translate(0, yB + 14.7, 0));
    ob.add(ST, flat(new THREE.SphereGeometry(0.2, 8, 6)).translate(0, yB + 14.98, 0));
    // the sunken panels in two tiers on each face, framed, and the volutes at the shaft's foot
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;                       // face normal angle in the memorial's frame
      const nx = Math.sin(a), nz = Math.cos(a);
      for (const [h0, h1] of [[4.0, 7.4], [8.2, 11.6]]) {
        const hm = (h0 + h1) / 2, half = 1.32 - ((hm - 3.15) / 9.05) * 0.26;   // the shaft's half width there
        const d = half + 0.01;
        ob.add('weathered', new THREE.PlaneGeometry(1.5, h1 - h0).rotateY(a).translate(nx * d, yB + hm, nz * d));
        // the frame: four thin proud bars
        for (const [w, h, dy, dx] of [[1.75, 0.14, (h1 - h0) / 2, 0], [1.75, 0.14, -(h1 - h0) / 2, 0], [0.14, h1 - h0, 0, 0.82], [0.14, h1 - h0, 0, -0.82]] as [number, number, number, number][]) {
          const g = new THREE.BoxGeometry(w, h, 0.08).translate(dx, dy, 0).rotateY(a);
          ob.add(ST, g.translate(nx * (d + 0.03), yB + hm, nz * (d + 0.03)));
        }
      }
      // the volute scrolls at the shaft's foot, on the die's cornice, one either side
      for (const s2 of [-1, 1]) {
        const tx = Math.cos(a), tz = -Math.sin(a);
        const px = nx * 1.45 + tx * s2 * 1.25, pz = nz * 1.45 + tz * s2 * 1.25;
        ob.add(ST, flat(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 6)).rotateZ(Math.PI / 2).rotateY(a + Math.PI / 2).translate(px, yB + 3.05, pz));
      }
    }
  }
  // the inscriptions: VICTORY in each face's language (English east, Telugu north, Hindi west, Tamil south, by the compass),
  // the years, and WAR MEMORIAL on the east face of the die
  const eL = kit.toLocal(lm, lm.x + 1, lm.z), nL = kit.toLocal(lm, lm.x, lm.z - 1);
  const compass: [number, string][] = [[Math.atan2(eL[0], eL[1]), 'VICTORY'], [Math.atan2(nL[0], nL[1]), 'విజయం'],
    [Math.atan2(eL[0], eL[1]) + Math.PI, 'विजय'], [Math.atan2(nL[0], nL[1]) + Math.PI, 'வெற்றி']];
  const wordFor = (a: number) => {
    // the face's facing in the model frame is a - phi; pick the nearest compass point's language
    let best = compass[0][1], bd = Infinity;
    for (const [ca, w] of compass) { const d = Math.abs(Math.atan2(Math.sin(a - phi - ca), Math.cos(a - phi - ca))); if (d < bd) { bd = d; best = w; } }
    return best;
  };
  const mtxt = new THREE.Group();
  const put = (text: string, a: number, y: number, h: number, maxW: number, d: number) => {
    const t = kit.textPanel(text, { height: h, color: '#3f3a33', bg: null, font: 'Georgia, "Times New Roman", "Kohinoor Telugu", "Kohinoor Devanagari", "Tamil Sangam MN", serif', pad: 0.04 });
    t.geometry.computeBoundingBox();
    const w = t.geometry.boundingBox!.max.x - t.geometry.boundingBox!.min.x;
    if (w > maxW) t.scale.setScalar(maxW / w);
    t.rotation.y = a;
    t.position.set(Math.sin(a) * d, y, Math.cos(a) * d);
    mtxt.add(t);
  };
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2, word = wordFor(a);
    for (const [h0, years] of [[4.0, ['1914', '1918']], [8.2, ['1939', '1945']]] as [number, string[]][]) {
      const half = 1.32 - ((h0 + 1.7 - 3.15) / 9.05) * 0.26, d = half + 0.03;
      put(years[0], a, yB + h0 + 2.6, 0.32, 1.3, d);
      put(word, a, yB + h0 + 1.7, 0.36, 1.3, d);
      put(years[1], a, yB + h0 + 0.8, 0.32, 1.3, d);
    }
    if (word === 'VICTORY') put('WAR MEMORIAL', a, yB + 1.5, 0.28, 3.0, 1.73);
  }

  // ---------------------------------------------------------------- the four inscribed walls running out to the lamp pillars
  const X = new Parts(kit);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const a: V2 = [sx * 1.95, sz * 1.95], b: V2 = [sx * 5.3, sz * 5.3];
    X.beam(ST, a, b, y0 - 0.3, y0 + 1.55, 0.55);
    X.beam(ST, a, b, y0 + 1.55, y0 + 1.68, 0.7);
    // the inscription tablets on both faces (dark)
    const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    for (const f of [1, -1]) {
      const nx = (-sz / Math.SQRT2) * f, nz = (sx / Math.SQRT2) * f;
      X.add(DG, new THREE.PlaneGeometry(2.6, 0.9).rotateY(Math.atan2(nx, nz)).translate(m[0] + nx * 0.285, y0 + 0.95, m[1] + nz * 0.285));
    }
    // the pillar with its globe lamp
    const p: V2 = [sx * 5.75, sz * 5.75];
    X.box(DG, p[0] - 0.42, y0 - 0.3, p[1] - 0.42, p[0] + 0.42, y0 + 0.5, p[1] + 0.42);
    X.box(DG, p[0] - 0.33, y0 + 0.5, p[1] - 0.33, p[0] + 0.33, y0 + 2.55, p[1] + 0.33);
    X.box(DG, p[0] - 0.42, y0 + 2.55, p[1] - 0.42, p[0] + 0.42, y0 + 2.75, p[1] + 0.42);
    X.add(DG, flat(new THREE.CylinderGeometry(0.08, 0.14, 0.3, 6)).translate(p[0], y0 + 2.9, p[1]));
    X.add('lamp', flat(new THREE.IcosahedronGeometry(0.3, 1)).translate(p[0], y0 + 3.3, p[1]));
  }
  const txt = new THREE.Group();
  // lamp posts round the court
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
    globeLamp(P, C[0] + Math.cos(a) * 10.5, y0 + 0.12, C[1] + Math.sin(a) * 10.5, 3.4, { head: 'lantern' });
  }

  // ---------------------------------------------------------------- the flagpole and flag (flying west, off the sea breeze)
  // (in its own collector so the flag can be floodlit at night)
  const FP = new Parts(kit);
  const fp = kit.feature(lm, 'n10536304475')?.pt;
  if (fp) flagpole(FP, fp[0], gy(fp[0], fp[1]), fp[1], 29.6, { fw: 6.3, fh: 4.2, dir: -Math.PI / 2 });

  // ---------------------------------------------------------------- the ring of the park: shelters, kiosks, railings and the gate
  const park = kit.feature(lm, 'w1130557261');
  const PC: V2 = park?.ring ? centroid(park.ring) : [1.0, 1.4];
  for (const id of SHELTERS) {
    const f = kit.feature(lm, id);
    if (f?.ring && f.ring.length >= 4) shelter(P, T, f.ring, PC, gy);
  }
  for (const id of KIOSKS) {
    const f = kit.feature(lm, id);
    if (f?.ring && f.ring.length >= 3) kiosk(P, f.ring, PC, gy);
  }
  // the railings, with the gate where the path from the court crosses the east one
  const gp = kit.feature(lm, GATE_PATH)?.line;
  for (const id of FENCES) {
    const f = kit.feature(lm, id);
    if (!f?.line || f.line.length < 2) continue;
    let gate: { i: number; p: V2 } | null = null;
    if (gp) {
      for (let i = 0; i + 1 < f.line.length && !gate; i++) for (let j = 0; j + 1 < gp.length && !gate; j++) {
        const q = cross(f.line[i], f.line[i + 1], gp[j], gp[j + 1]);
        if (q) gate = { i, p: q };
      }
    }
    if (!gate) { fenceOn(P, f.line, gy, { wall: 'stone', cop: 'offwhite', rail: 'boxBlue', wh: 0.55, rh: 1.05 }); continue; }
    // split the line at the gate (3.8 m wide), gateposts either side and an open double gate
    const a = f.line[gate.i], b = f.line[gate.i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, hw = 1.9;
    const g0: V2 = [gate.p[0] - ux * hw, gate.p[1] - uz * hw], g1: V2 = [gate.p[0] + ux * hw, gate.p[1] + uz * hw];
    const before = [...f.line.slice(0, gate.i + 1), g0], after = [g1, ...f.line.slice(gate.i + 1)];
    fenceOn(P, before, gy, { wall: 'stone', cop: 'offwhite', rail: 'boxBlue', wh: 0.55, rh: 1.05 });
    fenceOn(P, after, gy, { wall: 'stone', cop: 'offwhite', rail: 'boxBlue', wh: 0.55, rh: 1.05 });
    for (const q of [g0, g1]) {
      const y = gy(q[0], q[1]);
      P.box('granite', q[0] - 0.4, y - 0.3, q[1] - 0.4, q[0] + 0.4, y + 2.3, q[1] + 0.4);
      P.box('offwhite', q[0] - 0.48, y + 2.3, q[1] - 0.48, q[0] + 0.48, y + 2.45, q[1] + 0.48);
      globeLamp(P, q[0], y + 2.45, q[1], 0.5, { r: 0.2 });
    }
    // the two gate leaves standing open, swung in towards the park
    const nIn: V2 = [PC[0] - gate.p[0], PC[1] - gate.p[1]], nl = Math.hypot(nIn[0], nIn[1]) || 1;
    for (const [q, s] of [[g0, 1], [g1, -1]] as [V2, number][]) {
      const tip: V2 = [q[0] + (nIn[0] / nl) * 1.7 + ux * s * 0.3, q[1] + (nIn[1] / nl) * 1.7 + uz * s * 0.3];
      railing(P, q, tip, gy(q[0], q[1]) + 0.1, gy(tip[0], tip[1]) + 0.1, 1.5, { mat: 'boxBlue', step: 0.4, post: 0.05 });
    }
    // INDIAN ARMY on the low wall left of the gate as seen from the road
    const outN: V2 = [-(nIn[0] / nl), -(nIn[1] / nl)];
    const sgn = (g0[0] - gate.p[0]) * (-outN[1]) + (g0[1] - gate.p[1]) * outN[0] < 0 ? -1 : 1;
    const sp: V2 = [gate.p[0] - ux * sgn * 5.0, gate.p[1] - uz * sgn * 5.0];
    const sign = kit.textPanel('INDIAN ARMY', { height: 0.34, color: '#f4f1ea', bg: null, font: 'Arial, Helvetica, sans-serif', pad: 0.05 });
    sign.rotation.y = Math.atan2(outN[0], outN[1]);
    sign.position.set(sp[0] + outN[0] * 0.22, gy(sp[0], sp[1]) + 0.32, sp[1] + outN[1] * 0.22);
    txt.add(sign);
  }

  T.flush(P);
  const meshes = P.build(group);
  const obm = ob.build(memo);
  X.build(memo);
  memo.add(mtxt);
  group.add(memo);
  const flm = FP.build(group);
  group.add(txt);
  if (obm[ST]) obm[ST].material = kit.lit(ST, 0.5);
  if (obm['weathered']) obm['weathered'].material = kit.lit('weathered', 0.35);
  for (const name of ['paintOrange', 'white', 'green'] as MatName[]) if (flm[name]) flm[name].material = kit.lit(name, 0.45);
  if (meshes['sandstone']) meshes['sandstone'].material = kit.lit('sandstone', 0.25);

  return {
    group,
    notes: 'The obelisk stands at the centre of the OSM memorial r15256242 (its outline is the stepped base), with the flagpole, the park\'s '
      + 'shelters, kiosks and railings on their OSM outlines and the gate where the mapped path crosses the east railing. The obelisk\'s '
      + 'height (about 15 m), panels and lettering, the X of walls and lamp pillars, the round court and the shelters\' form are illustrated.',
  };
}

/** Where segment a-b crosses segment c-d, or null. */
function cross(a: V2, b: V2, c: V2, d: V2): V2 | null {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null;
}

/**
 * A curved shelter on its mapped outline: a solid back wall along the edge away from the park centre, posts along the
 * edge towards it, and a red roof sloping down towards the lawn.
 */
function shelter(P: Parts, T: Tris, ring: V2[], c: V2, gy: (x: number, z: number) => number) {
  const d = ring.map(([x, z]) => Math.hypot(x - c[0], z - c[1]));
  const d0 = Math.min(...d), d1 = Math.max(...d), mid = (d0 + d1) / 2;
  const t = d.map((v) => (d1 - d0 > 0.1 ? (v - d0) / (d1 - d0) : 0.5));
  const yb = Math.min(...ring.map(([x, z]) => gy(x, z)));
  const h = t.map((v) => yb + 2.75 + 0.55 * v);
  // the roof slab: triangulated outline at the sloping heights, top and underside, and its fascia
  const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const [i, j, k] of tris) {
    const A: V3 = [ring[i][0], h[i] + 0.18, ring[i][1]], B: V3 = [ring[j][0], h[j] + 0.18, ring[j][1]], Cc: V3 = [ring[k][0], h[k] + 0.18, ring[k][1]];
    T.triF('roofRed', A, B, Cc, [0, 1, 0]);
    T.triF('offwhite', [A[0], A[1] - 0.18, A[2]], [B[0], B[1] - 0.18, B[2]], [Cc[0], Cc[1] - 0.18, Cc[2]], [0, -1, 0]);
  }
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, a = ring[i], b = ring[j];
    const ex = b[0] - a[0], ez = b[1] - a[1];
    let nx = ez, nz = -ex;
    // the fascia faces away from the ring's own interior: test against the ring centroid
    const rc = centroid(ring);
    if ((nx * ((a[0] + b[0]) / 2 - rc[0]) + nz * ((a[1] + b[1]) / 2 - rc[1])) < 0) { nx = -nx; nz = -nz; }
    T.quad('offwhite', [a[0], h[i] - 0.05, a[1]], [b[0], h[j] - 0.05, b[1]], [b[0], h[j] + 0.2, b[1]], [a[0], h[i] + 0.2, a[1]], [nx, 0, nz]);
    const outer = d[i] > mid && d[j] > mid, inner = d[i] <= mid && d[j] <= mid;
    if (outer) {
      // the back wall, cream with a red sandstone dado on its road face
      P.beam('sandstone', a, b, yb - 0.6, Math.min(h[i], h[j]), 0.35);
      P.beam('roofRed', a, b, yb - 0.6, yb + 0.7, 0.4);
    } else if (inner) {
      const L = Math.hypot(ex, ez), n = Math.max(1, Math.round(L / 3.2));
      for (let s = 0; s <= n; s++) {
        const q: V2 = [a[0] + (ex * s) / n, a[1] + (ez * s) / n];
        P.add('offwhite', flat(new THREE.CylinderGeometry(0.16, 0.19, h[i] - yb + 0.6, 8)).translate(q[0], (yb - 0.6 + h[i]) / 2, q[1]));
      }
      // a low seat wall between the posts
      P.beam('sandstone', a, b, yb - 0.4, yb + 0.45, 0.4);
    }
  }
  // the floor, a step up from the lawn
  P.add('stone', prism(ring, yb - 0.5, yb + 0.15));
}

/** A small square kiosk on its mapped outline: stone walls with round windows, a cornice, a drum and a terracotta dome. */
function kiosk(P: Parts, ring: V2[], c: V2, gy: (x: number, z: number) => number) {
  const k = centroid(ring), y = Math.min(...ring.map(([x, z]) => gy(x, z)));
  let r = 0;
  for (const [x, z] of ring) r = Math.max(r, Math.hypot(x - k[0], z - k[1]));
  const half = r / Math.SQRT2;
  P.add('stone', prism(insetRing(ring, -0.2), y - 0.5, y + 0.3));
  P.add('sandstone', prism(insetRing(ring, 0.15), y + 0.3, y + 3.0));
  P.add('offwhite', prism(insetRing(ring, -0.18), y + 3.0, y + 3.3));
  P.add('sandstone', prism(insetRing(ring, 0.5), y + 3.3, y + 3.75));
  P.add('terracotta', lathe(domeProf(half * 0.82, half * 0.85, 'round', 5), 10).translate(k[0], y + 3.75, k[1]));
  P.add('gold', lathe([[0.001, 0], [0.12, 0.05], [0.15, 0.2], [0.07, 0.35], [0.03, 0.6], [0.001, 0.75]], 6).translate(k[0], y + 3.75 + half * 0.85 - 0.05, k[1]));
  // a round window on each face, the door on the face towards the lawn
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let nx = m[0] - k[0], nz = m[1] - k[1];
    const l = Math.hypot(nx, nz) || 1;
    nx /= l; nz /= l;
    const ang = Math.atan2(nx, nz), toC = (c[0] - m[0]) * nx + (c[1] - m[1]) * nz > 0;
    const d = l - 0.15 + 0.02;
    if (toC) P.add('darkGlass', new THREE.PlaneGeometry(1.1, 2.2).rotateY(ang).translate(k[0] + nx * d, y + 1.4, k[1] + nz * d));
    else P.add('darkGlass', new THREE.CircleGeometry(0.42, 10).rotateY(ang).translate(k[0] + nx * d, y + 1.9, k[1] + nz * d));
  }
}
