// Sri Kalikambal Kamadeswarar Temple (Chennai Sri Kalikambal Kamadeswarar Devasthanam), Thambu Chetty Street, George
// Town: the goddess Kalikambal, seated in ardha padmasana and facing west, with Kamadeswarar. The temple moved here from
// the shore in the 1640s; Chhatrapati Shivaji worshipped here in 1677. Its five-tier rajagopuram stands right on the
// narrow street, on the temple's east side, between three- and four-storey buildings.
//
// MAPPED (read from the record at build time):
//   the temple outline w1105422225 (suppression "inside"); every building and footprint the tiles drop for it, at its
//   mapped height: the temple's main block w1105421914 (8.2 m, 2.5D) and its entrance range on the street w1105396038
//   (5.7 m, cut where the gopuram stands), and the neighbouring three- and four-storey buildings whose centres fall
//   within 4 m of the outline (w1105396036, w1105421906, w1105396037), built as plain buildings at their mapped
//   heights; the street frontage (the outline's edge facing Thambu Chetty Street) places the gopuram.
// ILLUSTRATED:
//   the gopuram's size (10 x 8 m base) and height (18.5 m; no published figure), the vimanas of Kalikambal and
//   Kamadeswarar on the roof (positions estimated), the figures and colours, the red trident and the name boards.
// FACTS USED (sources):
//   east rajagopuram, 5 tiers, 7 kalasams, 19th century, 52 stucco figures, no lightning conductor; kumbhabhishekam
//   23 January 2013: HR&CE temple TM000350 (hrce.tn.gov.in towers and consecrations pages). The goddess faces west;
//   the theertham is the sea (no tank): temple.dinamalar.com (id 1266). Look: a deep-coloured, densely sculpted
//   tower over a dark carved granite base, a tall red trident up the middle of the front face, an orange board with
//   red letters "...காளிகாம்பாள் கமடேஸ்வரர் தேவஸ்தானம்" and a green line "ஸ்ரீ மத் விராட் விஸ்வ பிரம்மனே நமஹ" over
//   the door: Wikimedia Commons "Kalikambal Temple Gopuram" (2 October 2025) and "Kaalikaambaal Temple Main Entrance,
//   Chennai" (6 July 2014).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type V2, Temple, ccw, centroid, compass, dirOf, gopuram, hall, orientedRect, sub, vimana } from './_dravidian';
import { board, gopuramEnvelope, tileDrops } from './_citytemples';
import { Modern, block } from './_modern';
import { type Rect, planFrame, ringArea } from './_templeplan';

const ID = { main: 'w1105421914', front: 'w1105396038' };
const GOP = { w: 10, d: 8, h: 18.5, base: 6.4 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1677);
  const M = new Modern(kit, lm, 1677);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-24, 19], [34, 14], [33, -3], [10, -4], [11, -22], [-24, -22]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const along = (p: V2) => p[0] * E[0] + p[1] * E[1], lat = (p: V2) => p[0] * Nn[0] + p[1] * Nn[1];
  const at = (s: number, l: number): V2 => [E[0] * s + Nn[0] * l, E[1] * s + Nn[1] * l];
  const F = planFrame([0, 0], C.east, C.north);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const notes: string[] = [];

  // ------------------------------------------------------------------ the street frontage and the gopuram on it
  // the frontage on Thambu Chetty Street: of the outline's east-facing edges at least 6 m long, the one furthest east
  let fa: V2 = site[0], fb: V2 = site[1], best = -Infinity;
  for (let i = 0; i < site.length; i++) {
    const a = site[i], b = site[(i + 1) % site.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    if (l < 6 || n[0] * E[0] + n[1] * E[1] < 0.9) continue;
    const s = (along(a) + along(b)) / 2;
    if (s > best) { best = s; fa = a; fb = b; }
  }
  const sFront = (along(fa) + along(fb)) / 2, lFront = (lat(fa) + lat(fb)) / 2;
  const gc = at(sFront - GOP.d / 2, lFront);
  const g = gopuram(T, { x: gc[0], z: gc[1], face: C.east, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 5, kalasams: 7, finish: 'painted', detail: 3,
    baseHeight: GOP.base, stone: 'darkGranite', doorWidth: 2.4, doorHeight: 3.6 });
  const env = gopuramEnvelope({ width: GOP.w, depth: GOP.d, height: GOP.h, baseHeight: GOP.base });
  trident(T, g.M, env);
  {
    const yb = env.B1 + 0.95, zb = GOP.d / 2 + 0.25;
    board(kit, group, T, g.M, 'சென்னை ஸ்ரீ காளிகாம்பாள் கமடேஸ்வரர் தேவஸ்தானம்', { y: yb + 0.36, z: zb, h: 0.48, color: '#c0141c', bg: '#f4a21c', glow: 0.7, frame: 'paintOrange' });
    board(kit, group, null, g.M, 'ஸ்ரீ மத் விராட் விஸ்வ பிரம்மனே நமஹ', { y: yb - 0.2, z: zb, h: 0.42, color: '#1d7a2e', bg: '#f4a21c', glow: 0.7 });
  }
  notes.push('the five-tier gopuram on Thambu Chetty Street with its red trident and name boards');

  // ------------------------------------------------------------------ the temple ranges and the vimanas
  const reserved: Rect[] = [[sFront - GOP.d - 0.4, lFront - GOP.w / 2 - 0.3, sFront + 3, lFront + GOP.w / 2 + 0.3]];
  const drops = tileDrops(kit, lm);
  const fMain = drops.find((f) => f.id === ID.main);
  let mainTop = 8.2;
  for (const f of drops) {
    if (!f.ring) continue;
    const y0 = gy(f);
    if (f.id === ID.main || f.id === ID.front) {
      for (const part of F.carve(f.ring, reserved, 3)) {
        const top = hall(T, part, { height: y0 + Math.max(4.2, f.bh ?? 6), y0, roof: 'concrete', parapet: 'painted', parapetH: 0.7, trim: 'stone',
          stripes: (_a, _b, n) => Math.abs(n[0] * E[0] + n[1] * E[1]) > 0.7 });
        if (f.id === ID.main) mainTop = top;
      }
      continue;
    }
    // the neighbours on the street: three- and four-storey houses with shops
    const h = Math.max(3, f.bh ?? 9);
    block(M, f.ring, h, h > 8 ? 'apartment' : 'house', { y0, palette: ['cream', 'offwhite', 'paintYellow', 'pinkWash'] });
  }
  if (fMain?.ring) {
    // Kalikambal's sanctum (facing west, the larger vimana) east of the middle; Kamadeswarar's to its north-west
    const R = orientedRect(fMain.ring), c = centroid(fMain.ring), y0 = gy(fMain);
    const k1 = at(along(c) + R.len * 0.22, lat(c) + 1.5), k2 = at(along(c) - R.len * 0.12, lat(c) + R.wid * 0.22);
    vimana(T, { x: k1[0], z: k1[1], face: C.west, y0, width: 5.6, height: mainTop - y0 + 8.2, base: mainTop - y0, tiers: 2, sikhara: 'round', corners: 'lion', finish: 'painted', detail: 1 });
    vimana(T, { x: k2[0], z: k2[1], face: C.east, y0, width: 4.6, height: mainTop - y0 + 6.4, base: mainTop - y0, tiers: 1, sikhara: 'round', corners: 'nandi', finish: 'painted', detail: 0 });
    notes.push('the temple ranges with the Kalikambal and Kamadeswarar vimanas');
  }
  void ringArea;

  T.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: `Built ${notes.join(', ')}, and the neighbouring houses the tiles drop. The outline (w1105422225), the temple's ranges and the `
      + 'buildings round it are mapped at their heights; the five tiers and seven kalasams are HR&CE\'s, while the gopuram\'s size and '
      + 'height, the vimanas, the figures and colours are illustrated after 2014 and 2025 photos.',
  };
}

/** The red trident (trishul) up the middle of the gopuram's front face, edged in lamps that glow at night. */
function trident(T: Temple, M: THREE.Matrix4, env: ReturnType<typeof gopuramEnvelope>) {
  const zone = env.tTop - env.B, y0 = env.B + zone * 0.06, y1 = env.B + zone * 0.86;
  const z = (y: number) => env.dAt(y) / 2 + 0.5;
  const slope = Math.atan2((env.D0 - env.Dt) / 2, zone);
  const R = (y: number, dz = 0) => sub(M, 0, y, z(y) + dz).multiply(new THREE.Matrix4().makeRotationX(-slope));
  // shaft
  T.segment('lamp', M, [0, y0, z(y0) - 0.15], [0, y1 - 1.2, z(y1 - 1.2) - 0.15], 0.62, 0.62);
  T.segment('red', M, [0, y0, z(y0) + 0.12], [0, y1 - 1.2, z(y1 - 1.2) + 0.12], 0.4, 0.4);
  // the cross-bar and three prongs: the middle one straight, the outer ones curving out and up
  const yc = y1 - 2.3;
  T.box('red', R(yc, 0.12), -1.15, -0.2, -0.12, 1.15, 0.2, 0.12);
  T.segment('red', R(yc, 0.12), [0, 0, 0], [0, 2.4, 0], 0.36, 0.08);
  for (const xs of [-1, 1]) {
    T.segment('red', R(yc, 0.12), [xs * 1.05, 0, 0], [xs * 1.25, 0.9, 0], 0.3, 0.24);
    T.segment('red', R(yc, 0.12), [xs * 1.25, 0.9, 0], [xs * 0.95, 1.9, 0], 0.24, 0.06);
  }
}
