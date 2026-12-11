// Site helpers for the Kancheepuram, Thiruttani and Tiruvallur temples (Kamakshi Amman, Ulagalantha Perumal,
// Kumarakottam, Thiruttani Murugan, Veeraraghava Swamy). Never loaded as a landmark (files starting with "_" are helpers).
//
//   templeAxes(o, front, outward)  temple "east" and "north" face angles from a mapped part whose outward normal is
//                              known to point one way (a gopuram ring on a wall): the axes of a compound that is not
//                              aligned with the true compass (Kamakshi stands 47 degrees off it)
//   hull(pts)                  convex hull, counter-clockwise
//   ringArea(r)                signed area
//   nearestOnLine(line, p)     nearest point on a polyline, its distance and the segment normal there
//   paving(T, ring, holes, y0, y1, m)  a raised paved court with holes (tanks, gardens) left open
//   gild(kit, group, kinds)    after T.build(): recolour every instance of the named instanced parts gold (the stucco
//                              finish gives its gopurams dark kalasams; these temples gild theirs)
//   dropInstances(group, kind) remove an instanced part kind from a built group (a gopuram still waiting for its kalasams)
//   terrainStairs(T, kit, lm, line, o)  a long open stairway on the terrain along a polyline: a given number of treads,
//                              white side parapets stepping with them, landings with lamp posts
//   stripedParapet(T, kit, lm, line, o)  a road-edge parapet on the terrain painted in black and white blocks
//   lampPosts(T, kit, lm, line, o)  street lamps along a polyline on the terrain
//   peacock(T, M)              a seated peacock (Murugan's mount) on a pedestal, facing +z of M
//   colonnade(T, ring, o)      flat-roofed pillared galleries on the bank just inside chosen edges of a tank's ring
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { type V2, Temple, angleOf, ccw, centroid, insideRing, place } from './_dravidian';
import { outward } from './_towers';

/** Convex hull of points (monotone chain), counter-clockwise. */
export function hull(pts: V2[]): V2[] {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: V2[] = [], hi: V2[] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return ccw(lo.slice(0, -1).concat(hi.slice(0, -1)));
}

export function ringArea(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) a += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  return a / 2;
}

/**
 * Temple axes from a direction `out` (model frame) that is the temple's `front` side: front 'east' means out points to
 * the temple's east, 'west' to its west. Returns the face angles of the temple's east and north (north is east turned
 * a quarter to the left on the map) and their unit vectors.
 */
export function templeAxes(out: V2, front: 'east' | 'west'): { east: number; north: number; west: number; south: number; E: V2; N: V2 } {
  const l = Math.hypot(out[0], out[1]) || 1;
  const E: V2 = front === 'east' ? [out[0] / l, out[1] / l] : [-out[0] / l, -out[1] / l];
  const N: V2 = [E[1], -E[0]];
  const east = angleOf(E), north = angleOf(N);
  return { east, north, west: east + Math.PI, south: north + Math.PI, E, N };
}

/** The nearest point on a polyline to p, its distance and the segment's unit normal there. */
export function nearestOnLine(line: V2[], p: V2): { p: V2; dist: number; n: V2; t: V2 } | null {
  let best: { p: V2; dist: number; n: V2; t: V2 } | null = null;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    if (L2 < 1e-6) continue;
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
    const q: V2 = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(p[0] - q[0], p[1] - q[1]), L = Math.sqrt(L2);
    if (!best || d < best.dist) best = { p: q, dist: d, n: [-dz / L, dx / L], t: [dx / L, dz / L] };
  }
  return best;
}

/** Raised paving on a ring with holes, from y0 to y1: the top and the outer sides. */
export function paving(T: Temple, ringIn: V2[], holes: V2[][], y0: number, y1: number, m: MatName = 'stone') {
  const ring = ccw(ringIn);
  if (ring.length < 3) return;
  const hs = holes.filter((h) => h.length >= 3 && insideRing(centroid(h), ring)).map((h) => ccw(h).reverse());
  const all = [...ring, ...hs.flat()];
  const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), hs.map((h) => h.map(([x, z]) => new THREE.Vector2(x, z))));
  for (const [a, b, c] of tris) T.soup.triFacing(m, [all[a][0], y1, all[a][1]], [all[b][0], y1, all[b][1]], [all[c][0], y1, all[c][1]], [0, 1, 0]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], n = outward(a, b, 1);
    T.soup.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
  }
}

/** Recolour every instance of the named instanced parts (default the kalasams) of a built group in palette colour m. */
export function gild(kit: Kit, group: THREE.Group, kinds: string[] = ['kalasam'], m: MatName = 'gold') {
  const base = (kit.mat('white') as THREE.MeshLambertMaterial).color, c = (kit.mat(m) as THREE.MeshLambertMaterial).color;
  for (const o of group.children) {
    const mesh = o as THREE.InstancedMesh;
    if (!mesh.isInstancedMesh || !mesh.instanceColor || !kinds.some((k) => mesh.name.startsWith(`inst:${k}`))) continue;
    const a = mesh.instanceColor.array as Float32Array;
    for (let i = 0; i < a.length; i += 3) { a[i] = c.r / base.r; a[i + 1] = c.g / base.g; a[i + 2] = c.b / base.b; }
    mesh.instanceColor.needsUpdate = true;
  }
}

/** Remove an instanced part kind (e.g. 'kalasam') from a built group. */
export function dropInstances(group: THREE.Group, kind: string) {
  for (const o of [...group.children]) {
    const mesh = o as THREE.InstancedMesh;
    if (mesh.isInstancedMesh && mesh.name.startsWith(`inst:${kind}`)) { group.remove(mesh); mesh.dispose(); }
  }
}

/** Resample a polyline at a fixed spacing: points and the unit direction at each. */
function resample(line: V2[], step: number, from = 0, to = Infinity): { p: V2; t: V2 }[] {
  const out: { p: V2; t: V2 }[] = [];
  let s0 = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-6) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (let s = Math.ceil(s0 / step) * step - s0; s < L; s += step) {
      const S = s0 + s;
      if (S >= from && S <= to) out.push({ p: [a[0] + t[0] * s, a[1] + t[1] * s], t });
    }
    s0 += L;
  }
  return out;
}

export function lineLength(line: V2[]): number {
  let L = 0;
  for (let i = 0; i + 1 < line.length; i++) L += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
  return L;
}

export interface StairOpts {
  /** tread width across the line, number of treads over the whole line, how many to build (from the top end) */
  width: number; treads: number; build?: number;
  /** side parapets (whitewashed) height above the treads, lamp posts every so many treads (0 = none) */
  parapet?: number; lampEvery?: number;
  stone?: MatName; wall?: MatName;
  /** stop where this returns true (outside the terrain grid) */
  stop?: (p: V2) => boolean;
}
/**
 * A long open stairway on the terrain along a polyline from its first point (the top) down: `treads` treads over the
 * whole line, each a granite box standing on the highest ground under it with its footing down to the lowest, and
 * whitewashed side parapets in runs of six treads, stepping with them. Returns the number of treads built.
 */
export function terrainStairs(T: Temple, kit: Kit, lm: Landmark, line: V2[], o: StairOpts): number {
  const L = lineLength(line), run = L / Math.max(1, o.treads), w = o.width;
  const pts = resample(line, run).slice(0, o.build ?? o.treads);
  const ph = o.parapet ?? 0.9, st = o.stone ?? 'granite', wall = o.wall ?? 'lime';
  const hi: number[] = [], lo: number[] = [];
  let n = 0;
  for (const { p, t } of pts) {
    if (o.stop?.(p)) break;
    const nrm: V2 = [t[1], -t[0]];
    const gs = [-0.5, 0, 0.5].flatMap((u) => [-0.45, 0.45].map((v) => kit.groundAt(lm, p[0] + nrm[0] * w * u + t[0] * run * v, p[1] + nrm[1] * w * u + t[1] * run * v)));
    hi.push(Math.max(...gs)); lo.push(Math.min(...gs));
    n++;
  }
  // treads never rise going down the line: each sits at or below the one above it
  for (let j = 1; j < n; j++) hi[j] = Math.min(hi[j], hi[j - 1]);
  for (let j = 0; j < n; j++) {
    const { p, t } = pts[j], face = Math.atan2(t[0], t[1]), M = place(p[0], p[1], face, 0), y = hi[j] + 0.18;
    T.box(j % 9 === 8 ? 'stone' : st, M, -w / 2, lo[j] - 1.2, -run / 2 - 0.02, w / 2, y, run / 2 + 0.02);
    if (j % 6 === 0 && ph > 0) {
      const m = Math.min(6, n - j), yTop = hi[j] + 0.18 + ph, yBot = Math.min(...lo.slice(j, j + m)) - 1.0;
      for (const xs of [-1, 1]) T.box(wall, M, xs * (w / 2 + 0.12) - 0.13, yBot, -run / 2, xs * (w / 2 + 0.12) + 0.13, yTop, -run / 2 + m * run);
    }
    if (o.lampEvery && j % o.lampEvery === Math.floor(o.lampEvery / 2)) {
      const q = place(p[0] + t[1] * (w / 2 + 0.12), p[1] - t[0] * (w / 2 + 0.12), face, y + ph);
      T.box('darkSteel', q, -0.05, 0, -0.05, 0.05, 2.8, 0.05);
      T.box('lamp', q, -0.18, 2.8, -0.18, 0.18, 3.05, 0.18);
    }
  }
  return n;
}

export interface ParapetOpts {
  /** distance of the parapet from the line (each side listed), height, thickness, block length */
  offsets: number[]; height?: number; thick?: number; block?: number;
  stop?: (p: V2) => boolean;
}
/** A road-edge parapet on the terrain, white with black blocks on both faces (the ghat road's parapets), each side at
 *  `offsets` from the line. */
export function stripedParapet(T: Temple, kit: Kit, lm: Landmark, line: V2[], o: ParapetOpts) {
  const h = o.height ?? 0.8, th = o.thick ?? 0.3, blk = o.block ?? 1.2;
  for (const off of o.offsets) {
    const pts = resample(line, blk * 2);
    for (const { p, t } of pts) {
      if (o.stop?.(p)) continue;
      const nrm: V2 = [t[1], -t[0]], c: V2 = [p[0] + nrm[0] * off, p[1] + nrm[1] * off];
      const y = kit.groundAt(lm, c[0], c[1]), M = place(c[0], c[1], Math.atan2(t[0], t[1]), y);
      T.box('white', M, -th / 2, -0.8, -blk, th / 2, h, blk);
      for (const xs of [-1, 1]) T.quad('black', M, [xs * (th / 2 + 0.01), 0, 0], [xs * (th / 2 + 0.01), 0, blk], [xs * (th / 2 + 0.01), h, blk], [xs * (th / 2 + 0.01), h, 0], [xs, 0, 0]);
    }
  }
}

/** Street lamps on the terrain along a polyline, every `every` metres, `off` metres to the side. */
export function lampPosts(T: Temple, kit: Kit, lm: Landmark, line: V2[], o: { every: number; off: number; height?: number; stop?: (p: V2) => boolean }) {
  const h = o.height ?? 8;
  for (const { p, t } of resample(line, o.every, o.every / 2)) {
    if (o.stop?.(p)) continue;
    const nrm: V2 = [t[1], -t[0]], c: V2 = [p[0] + nrm[0] * o.off, p[1] + nrm[1] * o.off];
    const y = kit.groundAt(lm, c[0], c[1]);
    T.soup.post('darkSteel', c[0], c[1], y - 0.5, y + h, 0.09, 0.07, 6);
    T.soup.box('darkSteel', c[0] - nrm[0] * 0.6, y + h - 0.05, c[1] - nrm[1] * 0.6, 1.2, 0.1, 0.1, Math.atan2(nrm[1], -nrm[0]));
    T.soup.box('lamp', c[0] - nrm[0] * 1.1, y + h - 0.25, c[1] - nrm[1] * 1.1, 0.45, 0.18, 0.45);
  }
}

/** A seated peacock (Murugan's mount) on a small pedestal, facing +z of M. */
export function peacock(T: Temple, M: THREE.Matrix4) {
  T.box('granite', M, -0.6, -1.5, -0.8, 0.6, 0.7, 0.8);
  T.box('paintBlue', M, -0.3, 0.7, -0.35, 0.3, 1.2, 0.35);
  T.segment('paintBlue', M, [0, 1.15, 0.2], [0, 1.85, 0.42], 0.22, 0.12);
  T.box('gold', M, -0.06, 1.85, 0.36, 0.06, 2.0, 0.48);
  // the folded train behind it
  T.segment('paintGreen', M, [0, 0.95, -0.25], [0, 0.78, -1.15], 0.5, 0.18);
}

export interface ColonnadeOpts {
  /** floor level (the tank's walkway), roof height above it, depth from the ring's edge inwards, end inset (m) */
  y0: number; h?: number; depth?: number; inset?: number;
  /** keep the edges whose outward normal passes this test */
  want: (n: V2) => boolean;
  stone?: MatName;
}
/** Flat-roofed pillared galleries on the bank just inside chosen edges of a ring (a tank's colonnades): a granite
 *  floor, two rows of pillars, a beam, a kapota eave and a flat roof with a low parapet. */
export function colonnade(T: Temple, ringIn: V2[], o: ColonnadeOpts) {
  const ring = ccw(ringIn), d = o.depth ?? 3.4, h = o.h ?? 3.8, ins = o.inset ?? 2.5, st = o.stone ?? 'granite';
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < ins * 2 + 6) continue;
    const n = outward(a, b, 1);
    if (!o.want(n)) continue;
    const len = L - 2 * ins;
    const c: V2 = [(a[0] + b[0]) / 2 - n[0] * d / 2, (a[1] + b[1]) / 2 - n[1] * d / 2];
    const M = place(c[0], c[1], angleOf([-n[0], -n[1]]), o.y0);
    T.box(st, M, -len / 2, -0.4, -d / 2, len / 2, 0.15, d / 2);
    const k = Math.max(2, Math.round(len / 2.6));
    for (let j = 0; j <= k; j++) for (const z of [-d / 2 + 0.35, d / 2 - 0.35]) {
      T.inst('pillar', M, -len / 2 + 0.3 + (j * (len - 0.6)) / k, 0.15, z, 0, 0.36, h - 0.75, 0.36, st);
    }
    T.box(st, M, -len / 2, h - 0.6, -d / 2, len / 2, h - 0.3, d / 2, true);
    T.frustum('stone', M, 0, 0, h - 0.35, h - 0.05, len + 0.05, d + 0.05, len + 0.8, d + 0.8, false);
    T.box('stone', M, -len / 2 - 0.4, h - 0.05, -d / 2 - 0.4, len / 2 + 0.4, h + 0.2, d / 2 + 0.4);
    T.box('lime', M, -len / 2 - 0.4, h + 0.2, -d / 2 - 0.4, len / 2 + 0.4, h + 0.55, -d / 2 - 0.15);
    for (let j = 0; j < k; j += 2) T.box('lamp', M, -len / 2 + ((j + 0.5) * len) / k - 0.2, h - 0.72, -0.2, -len / 2 + ((j + 0.5) * len) / k + 0.2, h - 0.6, 0.2, true);
  }
}
