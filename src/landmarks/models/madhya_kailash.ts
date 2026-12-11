// Madhya Kailash, Adyar: the temple of Sri Venkatesa Ananda Vinayakar (Adhyantha Prabhu, half Ganesha and half
// Hanuman) on the traffic island where Sardar Patel Road meets Rajiv Gandhi Salai (OMR), built with the guidance of the
// Kanchi Paramacharya. It faces east behind a three-tier rajagopuram; inside are the flagstaff, balipitha and vahana
// mandapam on the axis, the main shrine, and shrines of Shiva, Abirami, Venugopala, Anjaneya, Surya (built as a
// chariot), Swarna Bhairavar and the Navagrahas. In 2025 twelve of its structures, the rajagopuram and the sanctums
// among them, were jacked up by about seven feet to the raised road level; in March 2026 the temple was still under
// renovation, with its kumbhabhishekam due on 27 January, so in November 2026 it stands lifted and is drawn with its
// rajagopuram in casuarina scaffolding for the repainting.
//
// MAPPED (read from the record at build time):
//   the island outline w102472712 (suppression "inside"); the satellite footprints the tiles drop, at their 2.5D
//   heights: the temple block o3ea99bd5 (3.6 m; its eastern bay holds the rajagopuram, its edges the low ranges round
//   the open court), o6d0f4870 and oca116f71; the gopuram's place and width from the block's eastern bay.
// ILLUSTRATED:
//   the gopuram's height (11.5 m) and depth, the positions of the main shrine and the other shrines (read from Esri
//   World Imagery: small white towers in a row along the north side and on the axis), their towers and colours, the
//   axis items, the low compound wall round the island, the scaffolding.
// FACTS USED (sources):
//   faces east, three-tier rajagopuram; flagstaff, balipitha and vahana mandapam right after it; Shiva under a
//   rudraksha mandapam on the left side of the prakaram with Surya's chariot-shaped shrine opposite; Abirami and
//   Venugopalaswamy to the right of the main shrine with Anjaneyar between; a bell tower beside the Rajagopalaswamy
//   shrine; Swarna Bhairavar and the Navagrahas in the north-east corner; floor nine steps below the road (2017):
//   veludharan.blogspot.com (August 2017). Lifting of twelve structures including the raja gopuram and sanctums by
//   over seven feet (Mamchand House Uplifting): hinduismtoday.com after The Hindu (30 June 2025). Still under
//   renovation in March 2026, kumbhabhishekam on "Jan 27": a visitor review quoted in search results (unverified).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, compass, dhvajastambha, dirOf, gopuram, hall, mandapam, offsetRing, place, prakaram,
  slab, vimana,
} from './_dravidian';
import { gopuramEnvelope, rangeStrips, scaffold, tileDrops } from './_citytemples';
import { type Rect, planFrame } from './_templeplan';

const ID = { block: 'o3ea99bd5-0cda-46' };
const GOP = { d: 5.6, h: 11.5, base: 4.4 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1984);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-17, 29], [-3, 25], [33, 0], [34, -20], [-16, -20], [-27, -15], [-27, 16], [-20, 28]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const along = (p: V2) => p[0] * E[0] + p[1] * E[1], lat = (p: V2) => p[0] * Nn[0] + p[1] * Nn[1];
  const at = (s: number, l: number): V2 => [E[0] * s + Nn[0] * l, E[1] * s + Nn[1] * l];
  const F = planFrame([0, 0], C.east, C.north);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const span = (r: V2[], fn: (p: V2) => number) => [Math.min(...r.map(fn)), Math.max(...r.map(fn))];
  const notes: string[] = [];

  const drops = tileDrops(kit, lm);
  const fB = drops.find((f) => f.id.startsWith(ID.block)) ?? kit.features(lm, 'footprint').filter((f) => f.ring).sort((a, b) => (b.r?.length ?? 0) - (a.r?.length ?? 0))[0];
  const blk: V2[] = fB?.ring ? ccw(fB.ring) : [at(18, 2), at(18, 25), at(-13, 25), at(-13, 2)];
  const y0 = gy(fB);
  slab(T, offsetRing(blk, 0.6), y0 - 0.4, y0 + 0.2, 'stone');

  // ------------------------------------------------------------------ the rajagopuram in the block's eastern bay
  // the block's east-facing edge furthest east is the gopuram's front
  let ea: V2 = blk[0], eb: V2 = blk[1], sE = -Infinity;
  for (let i = 0; i < blk.length; i++) {
    const a = blk[i], b = blk[(i + 1) % blk.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 3) continue;
    const n: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    if (n[0] * E[0] + n[1] * E[1] < 0.9) continue;
    const s = (along(a) + along(b)) / 2;
    if (s > sE) { sE = s; ea = a; eb = b; }
  }
  const latA = (lat(ea) + lat(eb)) / 2, GW = Math.min(8.2, Math.max(6.2, Math.abs(lat(ea) - lat(eb)) + 0.4));
  const gc = at(sE - GOP.d / 2 + 0.5, latA);
  const g = gopuram(T, { x: gc[0], z: gc[1], face: C.east, y0, width: GW, depth: GOP.d, height: GOP.h, tiers: 3, kalasams: 5, finish: 'painted', detail: 2,
    baseHeight: GOP.base, doorWidth: 2.2 });
  const env = gopuramEnvelope({ width: GW, depth: GOP.d, height: GOP.h, baseHeight: GOP.base });
  scaffold(T, g.M, { w0: GW + 0.6, d0: GOP.d + 0.6, w1: env.Wt + 0.4, d1: env.Dt + 0.4, y0: env.B, y1: env.crownTop + 0.6, gap: 0.6, bay: 1.7, lift: 1.9 });
  notes.push('the three-tier rajagopuram in scaffolding');

  // ------------------------------------------------------------------ the axis: flagstaff, balipitha, vahana mandapam
  const sIn = sE - GOP.d + 0.5;
  const pf = at(sIn - 1.8, latA), pb = at(sIn - 3.4, latA), pv = at(sIn - 5.4, latA);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, y0, height: 9.5, pedestal: 0.85 });
  balipitha(T, { x: pb[0], z: pb[1], face: C.west, y0, size: 1.0, gilded: true });
  mandapam(T, { x: pv[0], z: pv[1], face: C.west, y0, width: 2.6, depth: 2.6, height: 3.6, open: true, cols: 2, rows: 2, plinth: 0.5, parapet: 'painted', steps: false });
  mouse(T, place(pv[0], pv[1], C.west, y0 + 0.5));

  // ------------------------------------------------------------------ the shrines (positions from imagery)
  const [b0, b1] = span(blk, along), [k0, k1] = span(blk, lat);
  const main = at(b0 + 0.36 * (b1 - b0), latA);
  const mainH = vimana(T, { x: main[0], z: main[1], face: C.east, y0, width: 5.6, height: 12.5, walls: true, wallTop: 4.6, tiers: 2, sikhara: 'square', corners: 'none', finish: 'painted', detail: 1 });
  const mm = at(b0 + 0.36 * (b1 - b0) + 6, latA);
  mandapam(T, { x: mm[0], z: mm[1], face: C.east, y0, width: 6, depth: 6.2, height: 4.6, open: false, cols: 3, rows: 2, plinth: 0.6, parapet: 'painted', steps: true });
  // the north row: Shiva (with the rudraksha mandapam), Rajagopalaswamy, Venugopala, Swarna Bhairavar in the corner
  const north = k1 - 3.6;
  const row: [number, number, number, 'round' | 'square' | 'octagonal' | 'shala'][] = [
    [0.12, 5.0, 9.6, 'round'], [0.36, 3.6, 8.2, 'shala'], [0.58, 3.4, 7.8, 'square'], [0.8, 3.2, 7.4, 'octagonal'],
  ];
  for (const [u, w, h, sik] of row) {
    const p = at(b0 + u * (b1 - b0), north);
    vimana(T, { x: p[0], z: p[1], face: C.south, y0, width: w, height: h, walls: true, wallTop: 3.6, tiers: 1, sikhara: sik, finish: 'painted', detail: 0 });
  }
  const shiva = at(b0 + 0.12 * (b1 - b0), north - 5.4);
  mandapam(T, { x: shiva[0], z: shiva[1], face: C.south, y0, width: 4.6, depth: 4, height: 4.0, open: true, cols: 3, rows: 2, plinth: 0.5, parapet: 'painted', steps: false });
  // a bell tower beside the Rajagopalaswamy shrine
  const bell = at(b0 + 0.47 * (b1 - b0), north);
  bellTower(T, place(bell[0], bell[1], C.south, y0));
  // Surya's shrine built as a chariot with seven horses, opposite Shiva's
  const surya = at(b0 + 0.2 * (b1 - b0), latA + 0.5 * (north - latA) - 0.5);
  chariot(T, place(surya[0], surya[1], C.east, y0));
  // Abirami and Anjaneya to the right (south) of the main shrine
  for (const [u, w, h] of [[0.18, 3.2, 7.2], [0.5, 2.6, 6.0]] as [number, number, number][]) {
    const p = at(b0 + u * (b1 - b0), k0 + 2.4);
    vimana(T, { x: p[0], z: p[1], face: C.north, y0, width: w, height: h, walls: true, wallTop: 3.2, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0 });
  }
  void mainH;
  notes.push('the main shrine, the shrines of Shiva, Rajagopalaswamy, Venugopala, Swarna Bhairavar, Abirami and Anjaneya, Surya\'s chariot and the bell tower');

  // ------------------------------------------------------------------ the low ranges round the court and other buildings
  const reserved: Rect[] = [[sE - GOP.d - 0.6, latA - GW / 2 - 0.4, sE + 1, latA + GW / 2 + 0.4]];
  for (const strip of rangeStrips(blk, 3.4, 3)) {
    for (const part of F.carve(strip, reserved, 4)) {
      hall(T, part, { height: y0 + Math.max(3.6, fB?.bh ?? 3.6), y0, roof: 'concrete', parapet: 'painted', parapetH: 0.45,
        verandah: (a, b, n) => { const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = centroid(blk); return n[0] * (c[0] - m[0]) + n[1] * (c[1] - m[1]) > 0; } });
    }
  }
  for (const f of drops) {
    if (!f.ring || f === fB) continue;
    hall(T, f.ring, { height: gy(f) + Math.max(3.2, f.bh ?? 3.6), y0: gy(f), roof: 'concrete', parapet: 'painted', parapetH: 0.4 });
  }
  notes.push('the low ranges round the court');

  // ------------------------------------------------------------------ a low kavi-striped wall round the island
  prakaram(T, site, {
    height: 2.2, thick: 0.45, lamps: 10,
    skip: (p) => Math.abs(lat(p) - latA) < GW / 2 + 1.2 && along(p) > sE - 1,
  });

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}, and the island's wall. The island (w102472712) and the temple block's satellite footprint `
      + '(o3ea99bd5, at its 2.5D height) are mapped and place the gopuram; the shrine positions come from imagery, and the heights, towers, '
      + 'colours and the renovation scaffolding (the temple was lifted in 2025 and is being readied for its kumbhabhishekam) are illustrated.',
  };
}

/** Ganesha's mouse (mooshika) facing the sanctum, on the vahana mandapam's floor (frame M looks at the sanctum). */
function mouse(T: Temple, M: THREE.Matrix4) {
  T.box('granite', M, -0.45, 0, -0.55, 0.45, 0.4, 0.55);
  T.frustum('darkGranite', M, 0, -0.05, 0.4, 0.95, 0.6, 0.8, 0.3, 0.42, true);
  T.frustum('darkGranite', M, 0, 0.32, 0.75, 1.0, 0.3, 0.3, 0.08, 0.1, true);
  T.box('gold', M, -0.18, 0.95, -0.1, 0.18, 1.05, 0.15);
}

/** A bell tower: four posts, a tiled cap and a bell (frame M). */
function bellTower(T: Temple, M: THREE.Matrix4) {
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.box('granite', M, xs * 0.8 - 0.12, -1.0, zs * 0.8 - 0.12, xs * 0.8 + 0.12, 5.2, zs * 0.8 + 0.12);
  T.box('lime', M, -1.0, 5.2, -1.0, 1.0, 5.5, 1.0);
  T.frustum('paintPink', M, 0, 0, 5.5, 6.6, 1.9, 1.9, 0.3, 0.3, true);
  T.inst('kalasam', M, 0, 6.5, 0, 0, 0.35, 0.6, 0.35, 'gold');
  T.frustum('bronze', M, 0, 0, 4.1, 4.9, 0.6, 0.6, 0.25, 0.25, true, true);
}

/** Surya's shrine built as a chariot: a wheeled plinth, seven horses before it, a small towered cell (frame M, +z front). */
function chariot(T: Temple, M: THREE.Matrix4) {
  T.box('granite', M, -1.6, -1.0, -2.2, 1.6, 1.1, 2.0);
  for (const xs of [-1, 1]) for (const zz of [-1.2, 0.9]) {
    const g = new THREE.CylinderGeometry(0.75, 0.75, 0.2, 12).rotateZ(Math.PI / 2).translate(xs * 1.72, 0.85, zz);
    T.geo('darkGranite', g, M);
  }
  T.box('paintYellow', M, -1.2, 1.1, -1.6, 1.2, 3.2, 1.2);
  T.box('black', M, -0.5, 1.2, 1.21, 0.5, 2.6, 1.25);
  T.frustum('paintOrange', M, 0, -0.2, 3.2, 4.6, 2.5, 2.9, 1.0, 1.2, true);
  T.inst('kalasam', M, 0, 4.55, -0.2, 0, 0.4, 0.7, 0.4, 'gold');
  for (let k = 0; k < 7; k++) {
    const x = -1.35 + (k * 2.7) / 6;
    T.box('white', M, x - 0.13, 0.9, 2.2, x + 0.13, 1.7, 3.1);
    T.box('white', M, x - 0.1, 1.5, 3.0, x + 0.1, 2.1, 3.3);
  }
}
