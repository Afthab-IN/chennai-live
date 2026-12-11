// Shared helpers for the Chennai International Airport model (chennai_airport.ts). Never loaded as a landmark.
//
//  - Geo: flat-shaded triangles per material, flushed to one mesh per material. A material is a palette name or a
//    floodlit copy written 'name@k' (kit.lit(name, k): the day colour by day, glowing at k of it by night).
//  - Inst: one InstancedMesh per (unit part, material), for everything repeated (aircraft, piers, lights, vehicles).
//  - Ground: terrain heights under the model, from the record's grid (kit.groundAt).
//  - Polygon tools: half-plane clipping, triangulation, roofs draped over a footprint along a height profile.
//  - Unit parts: four aircraft types at their published sizes, four apron vehicles, light fittings.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';

export type V2 = [number, number];
export type V3 = [number, number, number];
/** A palette name, or 'name@k' for the floodlit copy kit.lit(name, k). */
export type MKey = MatName | `${MatName}@${number}`;

export function material(kit: Kit, m: MKey): THREE.Material {
  const i = m.indexOf('@');
  return i < 0 ? kit.mat(m as MatName) : kit.lit(m.slice(0, i) as MatName, Number(m.slice(i + 1)));
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Seeded PRNG (mulberry32), so stand occupancy and liveries are stable between reloads. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A stable hash of a string (OSM ids) in 0..1. */
export function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 100000) / 100000;
}

// ------------------------------------------------------------------------------------------------ geometry soup

/** Flat-shaded triangles per material, flushed to one mesh per material. */
export class Geo {
  private bufs = new Map<MKey, number[]>();
  constructor(readonly kit: Kit) {}
  private arr(m: MKey): number[] {
    let a = this.bufs.get(m);
    if (!a) { a = []; this.bufs.set(m, a); }
    return a;
  }
  tri(m: MKey, a: V3, b: V3, c: V3) { this.arr(m).push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
  /** Triangle wound to face along hint (and the other way too when two). */
  triF(m: MKey, a: V3, b: V3, c: V3, hint: V3, two = false) {
    const n = cross(sub(b, a), sub(c, a));
    if (n[0] * n[0] + n[1] * n[1] + n[2] * n[2] < 1e-10) return;
    const flip = dot(n, hint) < 0;
    if (flip) this.tri(m, a, c, b); else this.tri(m, a, b, c);
    if (two) { if (flip) this.tri(m, a, b, c); else this.tri(m, a, c, b); }
  }
  /** Quad a-b-c-d (in order round it) wound to face along hint. */
  quad(m: MKey, a: V3, b: V3, c: V3, d: V3, hint: V3, two = false) {
    this.triF(m, a, b, c, hint, two);
    this.triF(m, a, c, d, hint, two);
  }
  /** Append a three.js primitive (its own winding kept), optionally transformed. The input is left untouched. */
  add(m: MKey, geo: THREE.BufferGeometry, mtx?: THREE.Matrix4) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (mtx) g.applyMatrix4(mtx);
    const p = g.getAttribute('position');
    const a = this.arr(m);
    for (let i = 0; i < p.count; i++) a.push(p.getX(i), p.getY(i), p.getZ(i));
    g.dispose();
  }
  /** Box by centre and size, optionally turned by rotY about +y. */
  box(m: MKey, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, rotY = 0) {
    if (sx <= 0 || sy <= 0 || sz <= 0) return;
    const g = new THREE.BoxGeometry(sx, sy, sz);
    if (rotY) g.rotateY(rotY);
    g.translate(cx, cy, cz);
    this.add(m, g);
    g.dispose();
  }
  /** A box whose long axis runs from a to b, w across and h tall (h measured along the world up where possible). */
  beam(m: MKey, a: V3, b: V3, w: number, h: number) {
    const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = dir.length();
    if (len < 1e-3) return;
    dir.normalize();
    const up = Math.abs(dir.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
    const xA = new THREE.Vector3().crossVectors(up, dir).normalize();
    const yA = new THREE.Vector3().crossVectors(dir, xA).normalize();
    const mtx = new THREE.Matrix4().makeBasis(xA, yA, dir).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    const g = new THREE.BoxGeometry(w, h, len);
    this.add(m, g, mtx);
    g.dispose();
  }
  /** Vertical n-sided prism (post, column, mast) from y0 to y1. */
  post(m: MKey, x: number, z: number, y0: number, y1: number, r0: number, r1 = r0, sides = 8, open = false) {
    if (y1 - y0 < 1e-3) return;
    const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, sides, 1, open).translate(x, (y0 + y1) / 2, z);
    this.add(m, g);
    g.dispose();
  }
  /** Flat cap over a ring at height y, facing up (up = 1) or down (-1). */
  cap(m: MKey, ring: V2[], y: number | ((p: V2) => number), up = 1) {
    for (const [a, b, c] of triangulate(ring)) {
      const Y = (p: V2) => (typeof y === 'number' ? y : y(p));
      this.triF(m, [a[0], Y(a), a[1]], [b[0], Y(b), b[1]], [c[0], Y(c), c[1]], [0, up, 0]);
    }
  }
  /**
   * Walls round a ring from y0 to y1 (numbers or functions of the point), facing out. Edges longer than step are
   * cut into pieces so a top that follows a roof profile is followed too.
   */
  walls(m: MKey | ((a: V2, b: V2) => MKey | null), ring: V2[], y0: number | ((p: V2) => number), y1: number | ((p: V2) => number), step = 0) {
    const s = Math.sign(area(ring)) || 1;
    const Y0 = (p: V2) => (typeof y0 === 'number' ? y0 : y0(p)), Y1 = (p: V2) => (typeof y1 === 'number' ? y1 : y1(p));
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 1e-3) continue;
      const mm = typeof m === 'function' ? m(a, b) : m;
      if (!mm) continue;
      const n = outward(a, b, s);
      const k = step > 0 ? Math.max(1, Math.ceil(len / step)) : 1;
      for (let j = 0; j < k; j++) {
        const p: V2 = [lerp(a[0], b[0], j / k), lerp(a[1], b[1], j / k)];
        const q: V2 = [lerp(a[0], b[0], (j + 1) / k), lerp(a[1], b[1], (j + 1) / k)];
        const p0 = Y0(p), p1 = Y1(p), q0 = Y0(q), q1 = Y1(q);
        if (p1 - p0 < 1e-3 && q1 - q0 < 1e-3) continue;
        this.quad(mm, [p[0], p0, p[1]], [q[0], q0, q[1]], [q[0], q1, q[1]], [p[0], p1, p[1]], [n[0], 0, n[1]]);
      }
    }
  }
  /** Extruded ring from y0 to y1 with a top cap (and an optional bottom cap). */
  prism(m: MKey, ring: V2[], y0: number, y1: number, top: MKey | null = m, bottom: MKey | null = null) {
    this.walls(m, ring, y0, y1);
    if (top) this.cap(top, ring, y1, 1);
    if (bottom) this.cap(bottom, ring, y0, -1);
  }
  /** The triangles of one material as a geometry (removed from the soup), for instanced unit parts. */
  take(m: MKey): THREE.BufferGeometry | null {
    const a = this.bufs.get(m);
    this.bufs.delete(m);
    if (!a || !a.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  get triangles() { let n = 0; for (const a of this.bufs.values()) n += a.length / 9; return n; }
  /** One mesh per material into the group. */
  build(group: THREE.Object3D, opts: { cast?: boolean; receive?: boolean } = {}) {
    for (const [m, a] of this.bufs) {
      if (!a.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
      g.computeVertexNormals();
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, material(this.kit, m));
      mesh.castShadow = opts.cast ?? true;
      mesh.receiveShadow = opts.receive ?? true;
      mesh.name = m;
      group.add(mesh);
    }
    this.bufs.clear();
  }
}

// ------------------------------------------------------------------------------------------------ instancing

interface Batch { geo: THREE.BufferGeometry; mat: MKey; m: number[]; cast: boolean }

/** InstancedMesh batches: define a unit part once, place it many times. */
export class Inst {
  private b = new Map<string, Batch>();
  private mtx = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private v = new THREE.Vector3();
  private s = new THREE.Vector3();
  private yAxis = new THREE.Vector3(0, 1, 0);
  constructor(readonly kit: Kit) {}
  unit(key: string, geo: THREE.BufferGeometry | null, mat: MKey, cast = true) {
    if (!geo) return;
    if (this.b.has(key)) { geo.dispose(); return; }
    this.b.set(key, { geo, mat, m: [], cast });
  }
  has(key: string) { return this.b.has(key); }
  put(key: string, m: THREE.Matrix4) {
    const b = this.b.get(key);
    if (b) for (let i = 0; i < 16; i++) b.m.push(m.elements[i]);
  }
  /** Place a unit at (x, y, z) turned by yaw about +y (the unit's +x then points along (cos yaw, -sin yaw)). */
  at(key: string, x: number, y: number, z: number, yaw = 0, sx = 1, sy = 1, sz = 1) {
    this.q.setFromAxisAngle(this.yAxis, yaw);
    this.mtx.compose(this.v.set(x, y, z), this.q, this.s.set(sx, sy, sz));
    this.put(key, this.mtx);
  }
  count(key: string) { return (this.b.get(key)?.m.length ?? 0) / 16; }
  build(group: THREE.Object3D) {
    for (const [key, b] of this.b) {
      const n = b.m.length / 16;
      if (!n) { b.geo.dispose(); continue; }
      const mesh = new THREE.InstancedMesh(b.geo, material(this.kit, b.mat), n);
      (mesh.instanceMatrix.array as Float32Array).set(b.m);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.castShadow = b.cast;
      mesh.receiveShadow = true;
      mesh.name = key;
      group.add(mesh);
    }
    this.b.clear();
  }
}

/** Yaw (about +y) that turns a unit's +x towards the direction (dx, dz). */
export const yawOf = (dx: number, dz: number) => Math.atan2(-dz, dx);

// ------------------------------------------------------------------------------------------------ polygons

export function area(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}
/** Outward unit normal of edge a-b of a ring whose signed area has sign s. */
export function outward(a: V2, b: V2, s: number): V2 {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return s > 0 ? [dz / l, -dx / l] : [-dz / l, dx / l];
}
export function inside(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
export function bbox(r: V2[]) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return { x0, x1, z0, z1 };
}
export function centroid(r: V2[]): V2 {
  let x = 0, z = 0;
  for (const p of r) { x += p[0]; z += p[1]; }
  return [x / r.length, z / r.length];
}
/** Distance from p to the segment a-b. */
export function segDist(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
  const t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2);
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}
/** Distance from p to a ring's boundary (0 inside when inner = true). */
export function ringDist(p: V2, r: V2[], inner = false): number {
  if (inner && inside(p, r)) return 0;
  let d = Infinity;
  for (let i = 0; i < r.length; i++) d = Math.min(d, segDist(p, r[i], r[(i + 1) % r.length]));
  return d;
}
/** Dominant wall direction of rings (radians, within 45 degrees of +x), length weighted. */
export function gridAngle(rings: V2[][]): number {
  let c = 0, s = 0;
  for (const r of rings) {
    for (let i = 0; i < r.length; i++) {
      const p = r[i], q = r[(i + 1) % r.length];
      const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), t = Math.atan2(dz, dx);
      c += l * Math.cos(4 * t); s += l * Math.sin(4 * t);
    }
  }
  return Math.atan2(s, c) / 4;
}
/** Keep the part of a ring on one side of an axis line: axis 0 is x (u), 1 is z (v); keep >= c when above. */
export function clipHalf(r: V2[], axis: 0 | 1, c: number, above: boolean): V2[] {
  const out: V2[] = [];
  const inS = (p: V2) => (above ? p[axis] >= c : p[axis] <= c);
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length];
    const ip = inS(p), iq = inS(q);
    if (ip) out.push(p);
    if (ip !== iq) {
      const t = (c - p[axis]) / (q[axis] - p[axis]);
      out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]);
    }
  }
  // drop repeats
  return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4; });
}
export function clipBox(r: V2[], x0: number, x1: number, z0: number, z1: number): V2[] {
  let o = clipHalf(r, 0, x0, true);
  if (o.length > 2) o = clipHalf(o, 0, x1, false);
  if (o.length > 2) o = clipHalf(o, 1, z0, true);
  if (o.length > 2) o = clipHalf(o, 1, z1, false);
  return o.length > 2 ? o : [];
}
/** Triangles of a simple ring (earcut through three.js). */
export function triangulate(r: V2[]): [V2, V2, V2][] {
  if (r.length < 3) return [];
  const pts = r.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(pts, []);
  return tris.map(([a, b, c]) => [r[a], r[b], r[c]] as [V2, V2, V2]);
}
/** Rotate a point about the origin into a frame whose +x runs along angle th. */
export const toFrame = (p: V2, th: number): V2 => [p[0] * Math.cos(th) + p[1] * Math.sin(th), -p[0] * Math.sin(th) + p[1] * Math.cos(th)];
export const fromFrame = (p: V2, th: number): V2 => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];

/**
 * A roof draped over a footprint: the ring is cut into a grid of cells at the given x and z breakpoints, each cell
 * triangulated, and every vertex lifted to h(x, z). Optional underside (soffit) t below and a fascia round the
 * outline. Profiles that are piecewise linear between breakpoints are followed exactly.
 */
export function drape(G: Geo, ring: V2[], h: (x: number, z: number) => number, xs: number[], zs: number[],
  o: { top: MKey; under?: MKey; fascia?: MKey | ((a: V2, b: V2) => MKey | null); t?: number; ft?: (a: V2, b: V2) => number }) {
  const b = bbox(ring);
  const X = [b.x0, ...xs.filter((x) => x > b.x0 + 0.01 && x < b.x1 - 0.01).sort((p, q) => p - q), b.x1];
  const Z = [b.z0, ...zs.filter((z) => z > b.z0 + 0.01 && z < b.z1 - 0.01).sort((p, q) => p - q), b.z1];
  const t = o.t ?? 0.8;
  for (let i = 0; i + 1 < X.length; i++) {
    const col = clipBox(ring, X[i], X[i + 1], -1e9, 1e9);
    if (col.length < 3) continue;
    for (let j = 0; j + 1 < Z.length; j++) {
      const cell = clipBox(col, X[i], X[i + 1], Z[j], Z[j + 1]);
      if (cell.length < 3) continue;
      for (const [p, q, r] of triangulate(cell)) {
        const P: V3 = [p[0], h(p[0], p[1]), p[1]], Q: V3 = [q[0], h(q[0], q[1]), q[1]], R: V3 = [r[0], h(r[0], r[1]), r[1]];
        G.triF(o.top, P, Q, R, [0, 1, 0]);
        if (o.under) G.triF(o.under, [P[0], P[1] - t, P[2]], [Q[0], Q[1] - t, Q[2]], [R[0], R[1] - t, R[2]], [0, -1, 0]);
      }
    }
  }
  if (o.fascia) {
    const s = Math.sign(area(ring)) || 1;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], c = ring[(i + 1) % ring.length];
      const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
      if (len < 1e-3) continue;
      const fm = typeof o.fascia === 'function' ? o.fascia(a, c) : o.fascia;
      if (!fm) continue;
      const ft = o.ft ? o.ft(a, c) : t;
      const n = outward(a, c, s);
      // cut the edge at every breakpoint it crosses so the fascia follows the profile
      const ts = [0, 1];
      for (const x of X) { const d = c[0] - a[0]; if (Math.abs(d) > 1e-6) { const tt = (x - a[0]) / d; if (tt > 0 && tt < 1) ts.push(tt); } }
      for (const z of Z) { const d = c[1] - a[1]; if (Math.abs(d) > 1e-6) { const tt = (z - a[1]) / d; if (tt > 0 && tt < 1) ts.push(tt); } }
      ts.sort((p, q) => p - q);
      for (let k = 0; k + 1 < ts.length; k++) {
        const p: V2 = [lerp(a[0], c[0], ts[k]), lerp(a[1], c[1], ts[k])], q: V2 = [lerp(a[0], c[0], ts[k + 1]), lerp(a[1], c[1], ts[k + 1])];
        const hp = h(p[0], p[1]), hq = h(q[0], q[1]);
        G.quad(fm, [p[0], hp + 0.05, p[1]], [q[0], hq + 0.05, q[1]], [q[0], hq - ft - 0.05, q[1]], [p[0], hp - ft - 0.05, p[1]], [n[0], 0, n[1]]);
      }
    }
  }
}

/**
 * A pointed vault profile, as used for the new terminal's roof: piecewise points (z, h) from a list of knots
 * (z, h, kind) where kind 'v' is a valley or eave and 'c' a crest. Between a valley and a crest the roof rises on
 * a blend of a straight line and a quarter sine, so crests stay slightly pointed and valleys sharp.
 */
export function vaultProfile(knots: [number, number][], per = 6): [number, number][] {
  const out: [number, number][] = [knots[0]];
  for (let i = 0; i + 1 < knots.length; i++) {
    const [z0, h0] = knots[i], [z1, h1] = knots[i + 1];
    const rising = h1 > h0;
    for (let k = 1; k <= per; k++) {
      const s = k / per;
      // shape measured from the low end of the segment
      const sl = rising ? s : 1 - s;
      const f = 0.62 * sl + 0.38 * Math.sin((Math.PI / 2) * sl);
      const hLow = Math.min(h0, h1), hHigh = Math.max(h0, h1);
      out.push([lerp(z0, z1, s), hLow + (hHigh - hLow) * f]);
    }
  }
  return out;
}
/** Piecewise-linear lookup in a sorted (z, h) list. */
export function profileAt(p: [number, number][], z: number): number {
  if (z <= p[0][0]) return p[0][1];
  for (let i = 0; i + 1 < p.length; i++) {
    if (z <= p[i + 1][0]) return lerp(p[i][1], p[i + 1][1], (z - p[i][0]) / (p[i + 1][0] - p[i][0] || 1));
  }
  return p[p.length - 1][1];
}

// ------------------------------------------------------------------------------------------------ ground

/** Terrain heights under the model, relative to lm.ground: the record's grid, the same terrain the tiles draw. */
export class Ground {
  constructor(private kit: Kit, private lm: Landmark) {}
  at(x: number, z: number): number { return this.kit.groundAt(this.lm, x, z); }
  /** The lowest of the heights at a ring's corners (the tiles' convention for a building's base). */
  low(r: V2[]): number { let m = Infinity; for (const [x, z] of r) m = Math.min(m, this.at(x, z)); return m; }
}

// ------------------------------------------------------------------------------------------------ aircraft

export type PlaneKind = 'a320' | 'a321' | 'b77w' | 'at72';

export interface PlaneUnit {
  kind: PlaneKind;
  /** unit parts: fuselage, wings, stabilisers and nacelles; dark parts; cabin window band; the tail fin */
  body: THREE.BufferGeometry; dark: THREE.BufferGeometry; cabin: THREE.BufferGeometry; tail: THREE.BufferGeometry;
  /** x of the nose tip and of the forward left doors (unit frame: +x forward, -z left, y up from the ground) */
  nose: number; doors: number[];
  /** fuselage radius, overall length and span */
  r: number; L: number; span: number;
}

interface PlaneSpec {
  L: number; span: number; H: number; r: number; yc: number; sides: number;
  /** fuselage sections: x (from the nose tip, metres aft), radius share, centre lift */
  sec: [number, number, number][];
  wing: { le: number; chord: number; tipLe: number; tipChord: number; y: number; tipY: number; t: number; high?: boolean };
  hs: { le: number; chord: number; tipLe: number; tipChord: number; span: number; y: number };
  fin: { le: number; chord: number; tipLe: number; tipChord: number; y: number };
  eng: { x0: number; x1: number; z: number; y: number; r: number; prop?: number }[];
  gear: [number, number][];
  doors: number[];
  cabin: [number, number];
  winglet?: number;
}

/** Published sizes: A320neo 37.57 x 35.80 x 11.76 m; A321neo 44.51 x 35.80 x 11.76 m; 777-300ER 73.9 x 64.8 x 18.5 m; ATR 72-600 27.17 x 27.05 x 7.65 m. */
const SPECS: Record<PlaneKind, PlaneSpec> = {
  a320: {
    L: 37.57, span: 35.8, H: 11.76, r: 1.98, yc: 3.85, sides: 8,
    sec: [[0, 0.04, -0.3], [0.7, 0.42, -0.32], [1.8, 0.75, -0.18], [3.4, 0.96, -0.04], [4.6, 1, 0], [28.0, 1, 0], [31.0, 0.86, 0.35],
      [34.0, 0.6, 0.85], [36.4, 0.32, 1.25], [37.57, 0.14, 1.4]],
    wing: { le: 14.6, chord: 6.6, tipLe: 22.8, tipChord: 1.6, y: 2.65, tipY: 4.15, t: 0.7 },
    hs: { le: 32.2, chord: 3.6, tipLe: 35.2, tipChord: 1.3, span: 12.45, y: 5.2 },
    fin: { le: 29.6, chord: 6.3, tipLe: 34.2, tipChord: 2.4, y: 11.76 },
    eng: [{ x0: 11.2, x1: 16.4, z: 5.75, y: 2.0, r: 1.12 }],
    gear: [[5.07, 0], [17.71, 3.8]], doors: [5.6], cabin: [7.0, 31.6], winglet: 2.4,
  },
  a321: {
    L: 44.51, span: 35.8, H: 11.76, r: 1.98, yc: 3.85, sides: 8,
    sec: [[0, 0.04, -0.3], [0.7, 0.42, -0.32], [1.8, 0.75, -0.18], [3.4, 0.96, -0.04], [4.6, 1, 0], [34.9, 1, 0], [37.9, 0.86, 0.35],
      [40.9, 0.6, 0.85], [43.3, 0.32, 1.25], [44.51, 0.14, 1.4]],
    wing: { le: 18.6, chord: 6.6, tipLe: 26.8, tipChord: 1.6, y: 2.65, tipY: 4.15, t: 0.7 },
    hs: { le: 39.1, chord: 3.6, tipLe: 42.1, tipChord: 1.3, span: 12.45, y: 5.2 },
    fin: { le: 36.5, chord: 6.3, tipLe: 41.1, tipChord: 2.4, y: 11.76 },
    eng: [{ x0: 15.2, x1: 20.4, z: 5.75, y: 2.0, r: 1.12 }],
    gear: [[5.07, 0], [22.0, 3.8]], doors: [5.6], cabin: [7.0, 38.5], winglet: 2.4,
  },
  b77w: {
    L: 73.9, span: 64.8, H: 18.5, r: 3.1, yc: 5.75, sides: 12,
    sec: [[0, 0.04, -0.55], [1.0, 0.4, -0.55], [2.6, 0.74, -0.3], [4.8, 0.95, -0.05], [6.6, 1, 0], [53.0, 1, 0], [58.5, 0.86, 0.45],
      [64.5, 0.6, 1.2], [70.4, 0.32, 1.9], [73.9, 0.12, 2.25]],
    wing: { le: 27.5, chord: 14.2, tipLe: 47.6, tipChord: 3.2, y: 3.6, tipY: 6.9, t: 1.1 },
    hs: { le: 62.2, chord: 6.8, tipLe: 69.4, tipChord: 2.3, span: 21.5, y: 7.7 },
    fin: { le: 59.2, chord: 10.5, tipLe: 68.4, tipChord: 4.2, y: 18.5 },
    eng: [{ x0: 21.1, x1: 28.4, z: 9.7, y: 3.1, r: 2.05 }],
    gear: [[6.9, 0], [38.1, 5.5]], doors: [9.6, 22.8], cabin: [8.4, 64.0],
  },
  at72: {
    L: 27.17, span: 27.05, H: 7.65, r: 1.43, yc: 2.3, sides: 8,
    sec: [[0, 0.06, -0.25], [0.6, 0.5, -0.25], [1.6, 0.86, -0.12], [2.8, 1, 0], [19.6, 1, 0], [21.6, 0.86, 0.35], [24.2, 0.58, 0.8],
      [26.3, 0.32, 1.1], [27.17, 0.18, 1.2]],
    wing: { le: 11.6, chord: 2.6, tipLe: 12.3, tipChord: 1.6, y: 3.72, tipY: 4.1, t: 0.4, high: true },
    hs: { le: 25.0, chord: 1.8, tipLe: 25.9, tipChord: 1.1, span: 7.3, y: 7.35 },
    fin: { le: 22.6, chord: 4.2, tipLe: 25.2, tipChord: 2.0, y: 7.65 },
    eng: [{ x0: 9.4, x1: 15.6, z: 4.05, y: 3.25, r: 0.62, prop: 1.96 }],
    gear: [[2.6, 0], [13.37, 2.05]], doors: [], cabin: [3.4, 21.0],
  },
};

/** A closed loft between two four-corner sections (faces turned out from the middle), with optional end caps. */
function loft(G: Geo, m: MKey, R: V3[], T: V3[], capR: V3 | null, capT: V3 | null) {
  const mid: V3 = [0, 0, 0];
  for (const p of [...R, ...T]) { mid[0] += p[0] / 8; mid[1] += p[1] / 8; mid[2] += p[2] / 8; }
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const c: V3 = [(R[i][0] + R[j][0] + T[i][0] + T[j][0]) / 4, (R[i][1] + R[j][1] + T[i][1] + T[j][1]) / 4, (R[i][2] + R[j][2] + T[i][2] + T[j][2]) / 4];
    G.quad(m, R[i], R[j], T[j], T[i], sub(c, mid));
  }
  if (capR) G.quad(m, R[0], R[1], R[2], R[3], capR);
  if (capT) G.quad(m, T[0], T[1], T[2], T[3], capT);
}
/** A wing or stabiliser panel from a root to a tip section, each [leading-edge x, chord, centre y, half thickness, z]. */
function wingPanel(G: Geo, m: MKey, r: number[], t: number[]) {
  const sec = ([x, c, y, h, z]: number[]): V3[] => [[x, y + h, z], [x - c, y + h * 0.5, z], [x - c, y - h * 0.5, z], [x, y - h, z]];
  const side = Math.sign(t[4] - r[4]) || 1;
  loft(G, m, sec(r), sec(t), [0, 0, -side], [0, 0, side]);
}
/** A fin from a root to a tip section, each [leading-edge x, chord, y, half thickness], standing in the x-y plane. */
function finPanel(G: Geo, m: MKey, r: number[], t: number[]) {
  const sec = ([x, c, y, h]: number[]): V3[] => [[x, y, h], [x - c, y, h * 0.5], [x - c, y, -h * 0.5], [x, y, -h]];
  loft(G, m, sec(r), sec(t), [0, -1, 0], [0, 1, 0]);
}

/** Build one aircraft type as unit parts (unit frame: nose towards +x, the left side towards -z, wheels at y = 0). */
export function plane(kit: Kit, kind: PlaneKind): PlaneUnit {
  const s = SPECS[kind];
  const G = new Geo(kit);
  const nose = s.L / 2;
  const X = (a: number) => nose - a; // distance aft of the nose tip to unit x
  const n = s.sides;
  // fuselage: rings of n vertices (a vertical flat face on each side, where the window band goes)
  const rings: V3[][] = s.sec.map(([a, k, dy]) => {
    const r = s.r * k, out: V3[] = [];
    for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * Math.PI * 2; out.push([X(a), s.yc + dy + r * Math.cos(t), r * Math.sin(t)]); }
    return out;
  });
  for (let j = 0; j + 1 < rings.length; j++) {
    const A = rings[j], B = rings[j + 1];
    for (let i = 0; i < n; i++) {
      const i2 = (i + 1) % n, t = ((i + 1) / n) * Math.PI * 2;
      const hint: V3 = [j === 0 ? 0.8 : j >= rings.length - 4 ? -0.25 : 0, Math.cos(t), Math.sin(t)];
      // the windscreen: the upper faces between the third and fourth rings
      const wind = j === 2 && (i === n - 1 || i === 0 || i === n - 2);
      G.quad(wind ? 'black' : 'white', A[i], A[i2], B[i2], B[i], hint);
    }
  }
  const lastSec = s.sec[s.sec.length - 1], last = rings[rings.length - 1];
  const lc: V3 = [X(s.L) - 0.15, s.yc + lastSec[2], 0];
  for (let i = 0; i < n; i++) G.triF('white', last[i], last[(i + 1) % n], lc, [-1, 0, 0]);
  // cabin windows: a thin band on each flat side
  const zFace = s.r * Math.cos(Math.PI / n), wy = s.yc + s.r * 0.25;
  for (const side of [-1, 1]) {
    const z = side * (zFace + 0.04);
    G.quad('windowLit', [X(s.cabin[0]), wy - 0.2, z], [X(s.cabin[1]), wy - 0.2, z], [X(s.cabin[1]), wy + 0.2, z], [X(s.cabin[0]), wy + 0.2, z], [0, 0, side]);
  }
  const w = s.wing, half = s.span / 2;
  for (const side of [-1, 1]) {
    // wings (low on the jets, high on the ATR), with sharklets on the A320 family in the tail colour
    const rz = side * s.r * (w.high ? 0.45 : 0.8);
    wingPanel(G, 'white', [X(w.le), w.chord, w.y, w.t / 2, rz], [X(w.tipLe), w.tipChord, w.tipY, w.t / 6, side * half]);
    if (s.winglet) {
      const tx = X(w.tipLe), tc = w.tipChord;
      loft(G, 'paintBlue',
        [[tx + 0.1, w.tipY, side * (half - 0.05)], [tx - tc, w.tipY, side * (half - 0.05)], [tx - tc, w.tipY, side * (half + 0.12)], [tx + 0.1, w.tipY, side * (half + 0.12)]],
        [[tx - 0.9, w.tipY + s.winglet, side * (half + 0.12)], [tx - tc * 0.95, w.tipY + s.winglet, side * (half + 0.12)], [tx - tc * 0.95, w.tipY + s.winglet, side * (half + 0.2)], [tx - 0.9, w.tipY + s.winglet, side * (half + 0.2)]],
        null, [0, 1, 0]);
    }
    // horizontal stabilisers
    const h = s.hs;
    wingPanel(G, 'white', [X(h.le), h.chord, h.y, 0.22, side * (kind === 'at72' ? 0.15 : s.r * 0.3)], [X(h.tipLe), h.tipChord, h.y + 0.3, 0.08, side * h.span / 2]);
    // engines: nacelle, intake face, exhaust cone, pylon; turboprops get a three-bar (six-blade) propeller
    for (const e of s.eng) {
      const len = e.x1 - e.x0, cx = X((e.x0 + e.x1) / 2), z = side * e.z;
      const nac = new THREE.CylinderGeometry(e.r * 0.9, e.r, len, n, 1, true).rotateZ(Math.PI / 2).translate(cx, e.y, z);
      G.add('white', nac); nac.dispose();
      const disc = new THREE.CircleGeometry(e.r * 0.88, n).rotateY(Math.PI / 2).translate(X(e.x0) - 0.05, e.y, z);
      G.add('black', disc); disc.dispose();
      const cone = new THREE.ConeGeometry(e.r * 0.55, e.r * 1.1, 4, 1, true).rotateZ(Math.PI / 2).translate(X(e.x1) - e.r * 0.55, e.y, z);
      G.add('black', cone); cone.dispose();
      const wyE = w.y + (w.tipY - w.y) * ((e.z - s.r) / (half - s.r));
      if (!w.high) G.box('white', cx - len * 0.12, (e.y + e.r + wyE) / 2 + 0.1, z, len * 0.6, Math.max(0.35, wyE - e.y - e.r + 0.5), 0.34);
      if (e.prop) {
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.BoxGeometry(0.1, e.prop * 2, 0.26).rotateX((b * Math.PI) / 3 + 0.25).translate(X(e.x0) - 0.35, e.y, z);
          G.add('black', blade); blade.dispose();
        }
      }
    }
  }
  // the fin, in the tail colour, rising from the top of the tail cone
  const f = s.fin, finRoot = s.yc + s.r * (kind === 'at72' ? 0.7 : 0.5);
  finPanel(G, 'paintBlue', [X(f.le), f.chord, finRoot, 0.24], [X(f.tipLe), f.tipChord, f.y, 0.1]);
  // landing gear: legs and wheels
  for (const [a, gz] of s.gear) {
    const gx = X(a), legH = s.yc - s.r * 0.7;
    for (const side of gz ? [-1, 1] : [0]) {
      G.box('black', gx, legH / 2 + 0.3, side * gz, 0.32, legH, 0.32);
      G.box('black', gx, 0.6, side * gz, kind === 'b77w' && gz ? 4.2 : 1.2, 1.2, gz ? 1.3 : 0.7);
    }
  }
  return { kind, body: G.take('white')!, dark: G.take('black')!, cabin: G.take('windowLit')!, tail: G.take('paintBlue')!,
    nose, doors: s.doors.map(X), r: s.r, L: s.L, span: s.span };
}

// ------------------------------------------------------------------------------------------------ apron vehicles

export type VehicleKind = 'tug' | 'bus' | 'fuel' | 'cart';

/** Apron vehicles as unit parts per material (unit frame: front towards +x, wheels at y = 0). */
export function vehicle(kit: Kit, kind: VehicleKind): { m: MKey; geo: THREE.BufferGeometry }[] {
  const G = new Geo(kit);
  if (kind === 'tug') {
    G.box('paintYellow', 0, 0.75, 0, 6.2, 1.2, 2.7);
    G.box('paintYellow', -1.9, 1.75, 0, 1.6, 1.0, 2.2);
    G.box('black', -1.9, 1.8, 0, 1.65, 0.5, 2.25);
  } else if (kind === 'bus') {
    G.box('busWhite', 0, 1.65, 0, 13.0, 2.7, 2.95);
    G.box('darkGlass', 0, 2.1, 0, 13.05, 1.0, 3.0);
    G.box('busBlue', 0, 0.55, 0, 13.05, 0.4, 3.0);
  } else if (kind === 'fuel') {
    G.box('busWhite', 3.8, 1.55, 0, 2.2, 2.4, 2.5);
    G.box('darkGlass', 4.85, 1.95, 0, 0.12, 0.9, 2.2);
    const tank = new THREE.CylinderGeometry(1.25, 1.25, 7.2, 10).rotateZ(Math.PI / 2).translate(-1.0, 2.0, 0);
    G.add('busBlue', tank); tank.dispose();
    G.box('darkSteel', -0.4, 0.55, 0, 9.4, 0.5, 2.3);
  } else {
    G.box('busBlue', 3.2, 0.85, 0, 2.2, 1.3, 1.5);
    for (let i = 0; i < 3; i++) G.box('boxGrey', -i * 3.3, 0.95, 0, 2.8, 1.3, 1.6);
  }
  const out: { m: MKey; geo: THREE.BufferGeometry }[] = [];
  for (const m of ['paintYellow', 'black', 'busWhite', 'darkGlass', 'busBlue', 'darkSteel', 'boxGrey'] as MKey[]) {
    const g = G.take(m);
    if (g) out.push({ m, geo: g });
  }
  return out;
}
