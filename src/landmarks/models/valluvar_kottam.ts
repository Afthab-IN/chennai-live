// Valluvar Kottam, Nungambakkam (1976): the memorial to Thiruvalluvar by V. Ganapati Sthapati, with its stone temple car.
//
// MAPPED (OpenStreetMap and satellite footprints, read from the record at build time):
//   the grounds w209535268 (site ring, about 329 x 97 m); the Kural Manimandapam and auditorium block w209535272
//   (3,556 m2, its Google 2.5D roof at 6.2 m) with the narrow annex that joins it to the car; the stone car
//   w209535270 (205 m2, 2.5D 29.4 m); the other satellite footprints the tiles drop (o1948fdc2, od87f0127, o3269bae2,
//   o81997763, o67eefa69, oe39e10fc) at their 2.5D heights.
// ILLUSTRATED:
//   the car's division into wheel stage, carved base, balcony, pillared shrine and canopy (proportions read from
//   photos), its facing (north, the elephants before it), the wheel sizes other than the 11 ft pair; the car is shown
//   in the paint of its 2025 renovation (PAINTED = false shows the bare granite); the roof terrace: its
//   chequered paving, the two pools (their places read from imagery), the red-roofed arcades on the long sides and the
//   stair up to the car's balcony; the south entrance arch and dome; the colours.
//   The roof terrace stays at the 2.5D 6.2 m: the photographed front block is two storeys with its dome above, people
//   walk the terrace at about that height, and no photo shows a taller hall body.
// FACTS USED (sources):
//   a replica of the Thiruvarur temple car in some 3,000 granite blocks, 2,700 tonnes, with a life-size statue of
//   Valluvar in its shrine, bas-reliefs of the 133 chapters round its base, wheels 11 ft across and 2 ft thick; the
//   auditorium 220 x 100 ft for about 3,500 to 4,000 people, said to be Asia's largest when built, its roof a terraced
//   garden with two large pools; designed by V. Ganapati Sthapati, inaugurated April 1976 by President Fakhruddin Ali
//   Ahmed (Wikipedia "Valluvar Kottam"); the 1,330 kurals on polished granite in the Kural Manimandapam (valingro.com,
//   livechennai.com 2025); two stone elephants draw the car (chennaitourism.travel); renovation reopened in June 2025
//   with painted pillars and canopy (livechennai.com, thefederal.com). Height: quoted as 128 ft (39 m), 106 ft and
//   101 ft; the 2.5D measure is 29.4 m, so the car is built to 101 ft (30.8 m), the figure that fits the measure. The
//   car's form: no tiered superstructure, the canopy (a flared octagonal skirt and an eight-sided bulbous dome carved in
//   courses) sits straight on the twelve pillars round the shrine; four drums hang from its corners; two big and two
//   small wheels on each long side; the elephants dark polished granite with grey caparisons: Wikimedia Commons
//   "Valluvar Kottam chariot (395172484)" (2007), "Valluvar Kottam" (2008), "VALLUVARKOTTAM STONE CAR UPRIGHT" and
//   "Elephants pulling the Valluvarkottam Stone Car" (2012), "Valluvar kottam stone chariot" (2023), "Valluvar Kottam
//   Chariot" (2025), "ValluvarKottam Wheels", "ValluvarKottam HallEnt", "Valluvar Kottam Terrace".
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import { type V2, Temple, ccw, centroid, compass, covered, dirOf, hall, kuduShape, lathe, orientedRect, place, sub } from './_dravidian';
import { type Rect, planFrame } from './_templeplan';
import { outward } from './_towers';

const ID = { hall: 'w209535272', car: 'w209535270' };
/** the car: total height (101 ft) and its stages (from photos) */
const CAR = { h: 30.8, balcony: 11.6, canopy: 20.8, canopyR: 7.4, wheel: 3.35, wheelT: 0.61, small: 2.1 };
/** In life the canopy, the shrine pillars and the hanging drums are painted (Commons photos 2007, 2008, 2023 and
 *  2025: tiled canopy in beige or orange with blue courses, banded pillars). false shows the bare granite. */
const PAINTED = true;
/** the roof terrace: pools (grid east / north from the record's centre, imagery) */
const POOLS: Rect[] = [[-12, 18, 5, 44], [-12, -12, 5, 14]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1976);
  const site = kit.ringLocal(lm);
  const C = compass(kit, lm, site.length >= 3 ? site : undefined);
  const G = planFrame([0, 0], C.trueEast, C.trueNorth);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const done = new Set<string>();

  // ---- the auditorium and Kural Manimandapam: granite-panelled colonnades below, the terrace garden on the roof
  const fH = kit.feature(lm, ID.hall);
  let terrace = 6.2, carFace = C.north, carC: V2 | null = null;
  const fC = kit.feature(lm, ID.car);
  if (fC?.ring) carC = centroid(fC.ring);
  if (fH?.ring) {
    done.add(fH.id);
    const y0 = gy(fH);
    terrace = y0 + (fH.bh ?? 6.2);
    auditorium(T, fH.ring, y0, terrace, G, C, carC);
  }

  // ---- the stone car on its mapped footprint, facing north with the two elephants before it
  if (fC?.ring && carC) {
    done.add(fC.id);
    const R = orientedRect(fC.ring);
    stoneCar(T, carC, carFace, gy(fC), Math.min(R.len, R.wid), Math.max(R.len, R.wid), terrace, fC.bh);
  }
  void carFace;

  // ---- every other footprint the tiles drop (kiosks, offices, the south gate building)
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    hall(T, f.ring, { height: gy(f) + Math.max(f.bh ?? 4, 3.2), y0: gy(f), wall: 'cream', roof: 'terracotta', parapet: 'plain', parapetH: 0.45, trim: 'offwhite' });
  }

  T.build(group);
  return {
    group,
    notes: 'The grounds, the auditorium block with its annex, the stone car and the other footprints are mapped (OSM, Google 2.5D '
      + 'heights); the car is built to the quoted 101 ft (30.8 m), which fits its 29.4 m 2.5D measure, rather than the often quoted '
      + '128 ft, with its stone canopy, pillars and drums in the orange and blue paint of the 2025 renovation. The roof terrace keeps the measured 6.2 m, '
      + 'which the two-storey front in photos agrees with. The car\'s stages, wheels and elephants, the terrace with its two pools '
      + 'and arcades and the entrance are illustrated from photos and imagery.',
  };
}

// ---------------------------------------------------------------------------------------------- helpers

/** The auditorium block: cream walls over a granite colonnade (the kural panels), a south entrance arch, the roof
 *  terrace with chequered paving, the two pools, red-roofed arcades along both long sides and lamp pillars. */
function auditorium(T: Temple, ringIn: V2[], y0: number, top: number, G: ReturnType<typeof planFrame>, C: { north: number; east: number; south: number; west: number }, carC: V2 | null) {
  const ring = ccw(ringIn);
  // the main block and the annex: split the ring where it narrows (north of the main block)
  const R = orientedRect(ring), u = R.u, nDir = dirOf(C.north);
  const uN: V2 = u[0] * nDir[0] + u[1] * nDir[1] >= 0 ? u : [-u[0], -u[1]];
  const along = (p: V2) => p[0] * uN[0] + p[1] * uN[1];
  // the widest stretch is the main block: find where the width drops
  const ys = ring.map(along), y0a = Math.min(...ys), y1a = Math.max(...ys);
  let split = y1a;
  for (const p of ring) {
    const a = along(p);
    if (a > y0a + 10 && a < y1a - 4) {
      // a vertex where the outline steps in
      const w = widthAt(ring, uN, a + 0.5);
      if (w < R.wid * 0.5) split = Math.min(split, a);
    }
  }
  const main = clip(ring, uN, -Infinity, split), annex = clip(ring, uN, split, Infinity);
  const roofY = top;
  // walls and the colonnade on the long sides (dark granite kural panels behind cream pillars)
  hall(T, main, { height: roofY, y0, wall: 'cream', roof: 'stone', parapet: 'none', trim: 'offwhite', pillar: 'cream',
    verandah: (a, b, n) => Math.abs(n[0] * uN[0] + n[1] * uN[1]) < 0.3 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 20 });
  if (annex.length >= 3) hall(T, annex, { height: roofY, y0, wall: 'cream', roof: 'stone', parapet: 'none', trim: 'offwhite' });
  // terrace paving in a chequer of dark and pale granite, and a low cream balustrade round the edge
  const mr = orientedRect(main);
  const M = place(mr.cx, mr.cz, Math.atan2(uN[0], uN[1]), roofY);
  const L = mr.len, W = mr.wid, sq = 3.6;
  const nx = Math.max(2, Math.floor((W - 12) / sq)), nz = Math.max(2, Math.floor((L - 3) / sq));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x0 = -nx * sq / 2 + i * sq, z0 = -nz * sq / 2 + j * sq;
    T.quad((i + j) % 2 ? 'darkGranite' : 'offwhite', M, [x0, 0.03, z0], [x0 + sq, 0.03, z0], [x0 + sq, 0.03, z0 + sq], [x0, 0.03, z0 + sq], [0, 1, 0]);
  }
  balustrade(T, main, roofY, 1.0);
  if (annex.length >= 3) balustrade(T, annex, roofY, 1.0);
  // the two pools: raised granite rims with water inside, a fountain jet in each
  for (const r of POOLS) {
    const q = G.rect(r), c = centroid(q);
    rimmedPool(T, q, roofY);
    T.box('membrane', place(c[0], c[1], 0, roofY), -0.08, 0.3, -0.08, 0.08, 1.6, 0.08);
  }
  // arcades with red tiled roofs along the east and west edges of the terrace (white arches)
  for (const side of [-1, 1]) {
    const M2 = sub(M, side * (W / 2 - 3.2), 0, 0);
    arcade(T, M2, L - 4, 4.2, side);
  }
  // lamp pillars down the middle
  for (let k = 0; k < 6; k++) {
    const z = -L / 2 + 6 + (k * (L - 12)) / 5;
    for (const xs of [-1, 1]) {
      T.box('granite', M, xs * 9 - 0.25, 0, z - 0.25, xs * 9 + 0.25, 2.2, z + 0.25);
      T.box('lamp', M, xs * 9 - 0.32, 2.2, z - 0.32, xs * 9 + 0.32, 2.6, z + 0.32);
    }
  }
  // the south entrance: a projecting porch with the painted horseshoe arch
  const sDir = dirOf(C.south), front = mr.len / 2;
  const eM = place(mr.cx + sDir[0] * front, mr.cz + sDir[1] * front, C.south, y0);
  T.box('cream', eM, -7, -1.5, -0.5, 7, roofY - y0 + 2.2, 2.6);
  T.box('offwhite', eM, -7.3, roofY - y0 + 2.2, -0.7, 7.3, roofY - y0 + 2.6, 2.9);
  const arch = new THREE.ExtrudeGeometry(kuduShape(7.2, 8.4, 10), { depth: 0.3, bevelEnabled: false, curveSegments: 1 });
  T.geo('paintBlue', arch, sub(eM, 0, 0.2, 2.6));
  const inner = new THREE.ShapeGeometry(kuduShape(5.4, 6.8, 10), 1);
  T.geo('darkSteel', inner, sub(eM, 0, 0.2, 2.92));
  for (const xs of [-1, 1]) T.box('paintMaroon', eM, xs * 3.9 - 0.25, 0, 2.6, xs * 3.9 + 0.25, 5.2, 3.0);
  T.box('lamp', eM, -0.4, 6.5, 2.95, 0.4, 6.9, 3.05);
  // the white dome over the entrance block, with its gilded finial
  const dY = roofY - y0 + 2.6;
  T.box('offwhite', eM, -3.2, dY, -2.6, 3.2, dY + 1.1, 2.2);
  T.geo('white', lathe([[2.9, 0], [3.0, 0.6], [2.7, 1.8], [2.0, 2.9], [1.0, 3.6], [0.02, 3.85]], 12), sub(eM, 0, dY + 1.1, -0.2));
  T.inst('kalasam', eM, 0, dY + 4.85, -0.2, 0, 0.5, 0.9, 0.5, 'gold');
  void carC;
}

/** Width of a ring across the direction u at the position a along it. */
function widthAt(ring: V2[], u: V2, a: number): number {
  const v: V2 = [-u[1], u[0]];
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    const pa = p[0] * u[0] + p[1] * u[1], qa = q[0] * u[0] + q[1] * u[1];
    if ((pa - a) * (qa - a) > 0 || pa === qa) continue;
    const t = (a - pa) / (qa - pa), x: V2 = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const b = x[0] * v[0] + x[1] * v[1];
    lo = Math.min(lo, b); hi = Math.max(hi, b);
  }
  return hi > lo ? hi - lo : 0;
}

/** The part of a ring between a0 and a1 along u (Sutherland-Hodgman on two half planes). */
function clip(ring: V2[], u: V2, a0: number, a1: number): V2[] {
  const half = (r: V2[], nx: number, nz: number, c: number) => {
    const out: V2[] = [];
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], fa = nx * a[0] + nz * a[1] - c, fb = nx * b[0] + nz * b[1] - c;
      if (fa <= 0) out.push(a);
      if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  };
  let r = ring;
  if (Number.isFinite(a1)) r = half(r, u[0], u[1], a1);
  if (Number.isFinite(a0) && r.length >= 3) r = half(r, -u[0], -u[1], -a0);
  return r.length >= 3 ? r : [];
}

/** A low cream balustrade with posts round a ring at height y. */
function balustrade(T: Temple, ringIn: V2[], y: number, h: number) {
  const ring = ccw(ringIn);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    const n = outward(a, b, 1), M = place((a[0] + b[0]) / 2 - n[0] * 0.15, (a[1] + b[1]) / 2 - n[1] * 0.15, Math.atan2(n[0], n[1]), y);
    T.box('cream', M, -len / 2, 0, -0.12, len / 2, h, 0.12);
    T.box('offwhite', M, -len / 2 - 0.05, h, -0.18, len / 2 + 0.05, h + 0.12, 0.18);
  }
}

/** A pool on the terrace: granite rim, water surface just below the rim. */
function rimmedPool(T: Temple, q: V2[], y: number) {
  const ring = ccw(q);
  const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const [a, b, c] of tris) T.soup.triFacing('water', [ring[a][0], y + 0.28, ring[a][1]], [ring[b][0], y + 0.28, ring[b][1]], [ring[c][0], y + 0.28, ring[c][1]], [0, 1, 0]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = outward(a, b, 1);
    const M = place((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(n[0], n[1]), y);
    T.box('granite', M, -len / 2 - 0.45, 0, -0.05, len / 2 + 0.45, 0.42, 0.45);
  }
}

/** An arcade along z in frame M: white arched front facing the terrace's middle (side tells which way), red tiled
 *  lean-to roof, depth d. */
function arcade(T: Temple, M: THREE.Matrix4, len: number, d: number, side: number) {
  const h = 3.4, bays = Math.max(3, Math.round(len / 3.2)), bw = len / bays;
  const face = sub(M, 0, 0, 0, side > 0 ? -Math.PI / 2 : Math.PI / 2);
  // back wall, piers and arches (the front at local z = d / 2, facing the terrace)
  T.box('offwhite', face, -len / 2, 0, -d / 2, len / 2, h, -d / 2 + 0.3);
  for (let k = 0; k <= bays; k++) {
    const x = -len / 2 + k * bw;
    T.box('white', face, x - 0.28, 0, d / 2 - 0.5, x + 0.28, h, d / 2);
  }
  for (let k = 0; k < bays; k++) {
    const x = -len / 2 + (k + 0.5) * bw;
    T.box('white', face, x - bw / 2, h - 0.75, d / 2 - 0.5, x + bw / 2, h, d / 2);
  }
  T.box('darkGranite', face, -len / 2, 0.02, -d / 2 + 0.3, len / 2, h - 0.75, -d / 2 + 0.34);
  // the lean-to tiled roof
  T.quad('roofRed', face, [-len / 2 - 0.3, h + 1.1, -d / 2 - 0.2], [len / 2 + 0.3, h + 1.1, -d / 2 - 0.2], [len / 2 + 0.3, h, d / 2 + 0.6], [-len / 2 - 0.3, h, d / 2 + 0.6], [0, 1, 0.3]);
  T.quad('roofRed', face, [-len / 2 - 0.3, h + 1.1, -d / 2 - 0.2], [-len / 2 - 0.3, h, d / 2 + 0.6], [-len / 2 - 0.3, h, -d / 2 - 0.2], [-len / 2 - 0.3, h + 1.1, -d / 2 - 0.2], [-1, 0, 0]);
  T.quad('roofRed', face, [len / 2 + 0.3, h + 1.1, -d / 2 - 0.2], [len / 2 + 0.3, h, d / 2 + 0.6], [len / 2 + 0.3, h, -d / 2 - 0.2], [len / 2 + 0.3, h + 1.1, -d / 2 - 0.2], [1, 0, 0]);
  T.box('offwhite', face, -len / 2 - 0.3, h - 0.1, -d / 2 - 0.25, len / 2 + 0.3, h + 0.05, d / 2 + 0.65);
}

/** The stone car, carved granite from the wheels to the finial: the wheel stage with an 11 ft pair at each end of
 *  both sides and two smaller wheels between, the waisted base with three sculpted bands widening to the balcony,
 *  the balustraded balcony, Valluvar's closed shrine ringed by twelve pillars, four hanging drums, and the canopy (a
 *  flared octagonal skirt and an eight-sided bulbous dome, carved in courses like tiles) with its kalasam. Stages
 *  from Commons photos (2008 and 2012): base to the balcony about 38 per cent of the height, shrine 30, canopy 32.
 *  Faces `face` (the elephants' side); a stair rises from the roof terrace to the balcony at the back. */
function stoneCar(T: Temple, c: V2, face: number, y0: number, w: number, l: number, terrace: number, bh?: number) {
  void bh; void w;
  const M = place(c[0], c[1], face, y0);
  const H = CAR.h, B = CAR.balcony, top = CAR.canopy;
  const bw = Math.min(10.4, l * 0.7), half = bw / 2;
  const prev = T.glow(0.4);
  // plinth course and the wheel stage
  T.box('granite', M, -half - 0.6, -1.5, -half - 0.6, half + 0.6, 0.8, half + 0.6);
  T.box('weathered', M, -half, 0.8, -half, half, 3.6, half);
  // the waisted stack: mouldings and sculpted bands, stepping out to the cornice under the balcony
  const tiers: [number, number, number, MatName][] = [
    [3.6, 4.2, 0.45, 'granite'], [4.2, 6.6, 0.1, 'weathered'], [6.6, 7.2, 0.55, 'granite'], [7.2, 8.2, 0.45, 'weathered'],
    [8.2, 9.2, 0.85, 'weathered'], [9.2, 10.2, 1.25, 'weathered'], [10.2, 11.0, 1.75, 'granite'], [11.0, B, 1.5, 'darkGranite'],
  ];
  for (const [ya, yb, grow, m] of tiers) T.box(m, M, -half - grow, ya, -half - grow, half + grow, yb, half + grow);
  // pilasters and niches on the sculpted bands (the 133 chapters in bas-relief)
  for (const [ya, yb, g, n] of [[1.2, 3.4, 0.0, 6], [4.4, 6.4, 0.1, 6], [7.3, 8.1, 0.45, 7], [8.3, 9.1, 0.85, 7], [9.3, 10.1, 1.25, 8]] as [number, number, number, number][]) {
    for (let k = 0; k < 4; k++) {
      const Mf = sub(M, 0, 0, 0, (k * Math.PI) / 2), hw = half + g, z = half + g;
      for (let j = 0; j < n; j++) {
        const x0 = -hw + 0.5 + (j * (2 * hw - 1)) / n, x1 = x0 + (2 * hw - 1) / n;
        T.box('granite', Mf, x0 - 0.12, ya, z, x0 + 0.12, yb, z + 0.1);
        T.quad('darkGranite', Mf, [x0 + 0.3, ya + 0.25, z + 0.02], [x1 - 0.3, ya + 0.25, z + 0.02], [x1 - 0.3, yb - 0.25, z + 0.02], [x0 + 0.3, yb - 0.25, z + 0.02], [0, 0, 1]);
      }
    }
  }
  // the wheels, solid stone discs with a hub, on both long sides
  const wheel = (r: number, t: number) => new THREE.CylinderGeometry(r, r, t, 16, 1, false).rotateZ(Math.PI / 2);
  for (const xs of [-1, 1]) {
    const x = xs * (half + 0.62 + CAR.wheelT / 2);
    for (const z of [-half + 1.3, half - 1.3]) {
      T.geo('granite', wheel(CAR.wheel / 2, CAR.wheelT), sub(M, x, CAR.wheel / 2 - 0.05, z));
      T.geo('darkGranite', wheel(0.62, CAR.wheelT + 0.3), sub(M, x, CAR.wheel / 2 - 0.05, z));
    }
    for (const z of [-half * 0.3, half * 0.3]) {
      T.geo('granite', wheel(CAR.small / 2, CAR.wheelT * 0.85), sub(M, x, CAR.small / 2 - 0.05, z));
      T.geo('darkGranite', wheel(0.4, CAR.wheelT + 0.15), sub(M, x, CAR.small / 2 - 0.05, z));
    }
  }
  // the balcony floor and its carved balustrade with posts
  const pw = bw + 3.4;
  T.box('granite', M, -pw / 2, B, -pw / 2, pw / 2, B + 0.32, pw / 2);
  for (let k = 0; k < 4; k++) {
    const Mf = sub(M, 0, 0, 0, (k * Math.PI) / 2), z = pw / 2;
    T.box('weathered', Mf, -pw / 2, B + 0.32, z - 0.28, pw / 2, B + 1.15, z);
    T.box('granite', Mf, -pw / 2 - 0.05, B + 1.15, z - 0.36, pw / 2 + 0.05, B + 1.3, z + 0.05);
    for (let j = 0; j <= 6; j++) T.box('granite', Mf, -pw / 2 + (j * pw) / 6 - 0.16, B + 0.32, z - 0.34, -pw / 2 + (j * pw) / 6 + 0.16, B + 1.3, z + 0.04);
  }
  // Valluvar's shrine: a closed, carved granite core with windows, twelve pillars round it
  const sw = bw * 0.6;
  T.box('weathered', M, -sw / 2, B + 0.32, -sw / 2, sw / 2, top - 0.5, sw / 2);
  for (let k = 0; k < 4; k++) {
    const Mf = sub(M, 0, 0, 0, (k * Math.PI) / 2);
    T.box('granite', Mf, -sw / 2 - 0.05, B + 0.32, sw / 2, sw / 2 + 0.05, B + 1.0, sw / 2 + 0.12);
    T.box('granite', Mf, -sw / 2 - 0.05, top - 1.6, sw / 2, sw / 2 + 0.05, top - 0.5, sw / 2 + 0.15);
    for (const xs of [-1, 1]) T.quad('windowLit', Mf, [xs * sw * 0.2 - 0.55, B + 3.0, sw / 2 + 0.02], [xs * sw * 0.2 + 0.55, B + 3.0, sw / 2 + 0.02], [xs * sw * 0.2 + 0.55, B + 5.4, sw / 2 + 0.02], [xs * sw * 0.2 - 0.55, B + 5.4, sw / 2 + 0.02], [0, 0, 1]);
  }
  const paint: MatName[] = PAINTED ? ['paintBlue', 'paintMaroon', 'paintYellow', 'white'] : ['granite', 'weathered', 'granite', 'weathered'];
  const pr = Math.min(pw / 2 - 0.9, CAR.canopyR * 0.62), ph = top - B - 0.32;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if (i > 0 && i < 3 && j > 0 && j < 3) continue;
    const x = -pr + (i * 2 * pr) / 3, z = -pr + (j * 2 * pr) / 3;
    T.box('granite', M, x - 0.42, B + 0.32, z - 0.42, x + 0.42, B + 0.95, z + 0.42);
    for (let b = 0; b < 4; b++) {
      const ya = B + 0.95 + (b * (ph - 1.4)) / 4, yb = ya + (ph - 1.4) / 4;
      T.geo(paint[(b + (PAINTED ? i + j : 0)) % 4], new THREE.CylinderGeometry(0.3, 0.3, yb - ya, 8, 1, true).translate(x, (ya + yb) / 2, z), M);
      T.geo('darkGranite', new THREE.CylinderGeometry(0.36, 0.36, 0.12, 8, 1, false).translate(x, yb, z), M);
    }
    T.frustum('granite', M, x, z, top - 0.75, top - 0.3, 0.7, 0.7, 1.2, 1.2, true);
  }
  // the canopy: soffit ring, the flared octagonal skirt, a band, the bulbous eight-sided dome, carved courses
  const R = CAR.canopyR, ch = H - top - 1.3;
  T.box('granite', M, -pr - 0.7, top - 0.3, -pr - 0.7, pr + 0.7, top, pr + 0.7);
  const prof: [number, number][] = [[R * 0.7, 0], [R, 0.15], [R * 1.01, 0.55], [R * 0.85, ch * 0.25], [R * 0.87, ch * 0.29],
    [R * 0.89, ch * 0.42], [R * 0.8, ch * 0.62], [R * 0.62, ch * 0.8], [R * 0.36, ch * 0.93], [R * 0.12, ch * 0.99], [0.02, ch]];
  const mats: MatName[] = PAINTED ? ['paintBlue', 'paintBlue', 'ochre', 'paintBlue', 'ochre', 'ochre', 'paintBlue', 'ochre', 'ochre', 'ochre']
    : ['weathered', 'darkGranite', 'granite', 'darkGranite', 'granite', 'weathered', 'granite', 'weathered', 'granite', 'weathered'];
  for (let k = 0; k + 1 < prof.length; k++) T.geo(mats[k], lathe([prof[k], prof[k + 1]], 8, Math.PI / 8), sub(M, 0, top, 0));
  // ridges down the eight corners of the dome
  for (let k = 0; k < 8; k++) {
    const ang = Math.PI / 8 + (k * Math.PI) / 4;
    for (let s = 3; s + 1 < prof.length - 1; s++) {
      const [r0, h0] = prof[s], [r1, h1] = prof[s + 1];
      T.segment('granite', M, [Math.sin(ang) * r0, top + h0, Math.cos(ang) * r0], [Math.sin(ang) * r1, top + h1, Math.cos(ang) * r1], 0.3, 0.26);
    }
  }
  T.geo('granite', lathe([[0.75, 0], [0.62, 0.35], [0.3, 0.45]], 8), sub(M, 0, top + ch - 0.12, 0));
  T.inst('kalasam', M, 0, top + ch + 0.2, 0, 0, 0.9, 1.3, 0.9, PAINTED ? 'gold' : 'granite');
  // four drums (the car's cloth hangings, in stone) from the corners of the canopy
  for (let k = 0; k < 4; k++) {
    const ang = Math.PI / 4 + (k * Math.PI) / 2, rr = R * 0.9;
    const x = Math.sin(ang) * rr, z = Math.cos(ang) * rr;
    T.geo(PAINTED ? (k % 2 ? 'paintMaroon' : 'paintBlue') : 'weathered', new THREE.CylinderGeometry(0.34, 0.3, 3.4, 8, 1, false).translate(x, top - 1.7, z), M);
    T.geo('granite', new THREE.ConeGeometry(0.34, 0.6, 8).rotateX(Math.PI).translate(x, top - 3.7, z), M);
  }
  T.glow(prev);
  T.box('lamp', M, -0.5, top - 0.42, -0.5, 0.5, top - 0.3, 0.5, true);
  // the stair from the roof terrace up to the balcony at the back (towards the auditorium)
  const yT = terrace - y0, rise = B + 0.32 - yT, steps = Math.max(1, Math.round(rise / 0.18)), run = 0.3;
  if (rise > 0.3) {
    for (let k = 0; k < steps; k++) {
      const z0 = -pw / 2 - (steps - k) * run, z1 = z0 + run, yy = yT + ((k + 1) * rise) / steps;
      T.box('granite', M, -1.7, yT - 0.2, z0, 1.7, yy, z1);
    }
    for (const xs of [-1, 1]) T.quad('weathered', M, [xs * 1.8, yT + 0.9, -pw / 2 - steps * run], [xs * 1.8, yT + 1.1, -pw / 2 - steps * run], [xs * 1.8, B + 1.3, -pw / 2], [xs * 1.8, B + 1.1, -pw / 2], [xs, 0, 0], true);
  }
  // the two life-size elephants drawing the car, in dark granite with grey caparisons
  for (const xs of [-1, 1]) elephant(T, sub(M, xs * 2.4, 0, pw / 2 + 6.8));
}

/** A stylised elephant, about 3 m high, facing +z of frame M. */
function elephant(T: Temple, M: THREE.Matrix4) {
  const m: MatName = 'darkGranite';
  const prev = T.glow(0.3);
  T.box('granite', M, -1.3, -1.5, -2.8, 1.3, 0.4, 2.8);
  const y = 0.4;
  for (const [x, z] of [[-0.55, -1.5], [0.55, -1.5], [-0.55, 1.3], [0.55, 1.3]]) T.box(m, M, x - 0.32, y, z - 0.32, x + 0.32, y + 1.5, z + 0.32);
  T.frustum(m, M, 0, 0, y + 1.3, y + 2.75, 1.7, 3.7, 1.5, 3.3, true, true);
  T.box('granite', M, -0.9, y + 1.5, -1.0, 0.9, y + 2.8, 0.9);
  T.box('weathered', M, -0.92, y + 1.5, -1.02, 0.92, y + 1.68, 0.92);
  T.frustum(m, M, 0, 2.1, y + 1.9, y + 3.05, 1.2, 1.1, 1.0, 0.9, true, true);
  for (const xs of [-1, 1]) T.box(m, M, xs * 0.75 - 0.08, y + 1.75, 1.75, xs * 0.75 + 0.08, y + 2.85, 2.45);
  T.segment(m, M, [0, y + 2.1, 2.65], [0, y + 1.2, 2.95], 0.42, 0.32);
  T.segment(m, M, [0, y + 1.2, 2.95], [0, y + 0.3, 2.85], 0.32, 0.22);
  for (const xs of [-1, 1]) T.segment('offwhite', M, [xs * 0.3, y + 1.85, 2.6], [xs * 0.38, y + 1.5, 3.25], 0.12, 0.05);
  T.segment(m, M, [0, y + 2.3, -1.8], [0, y + 1.1, -2.05], 0.12, 0.06);
  T.glow(prev);
}
