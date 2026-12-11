// Shared helpers for the two port models (chennai_port, kamarajar_port). Never loaded as a landmark.
//
//  - Bag: flat-shaded triangles per material, one mesh per material. A material is a palette name or a floodlit
//    copy written 'name@k' (kit.lit(name, k): the day colour by day, glowing at k of it by night).
//  - Units: InstancedMesh batches of multi-material unit parts, for everything repeated (quay cranes, gantries,
//    containers, armour units, bollards, fenders, piles, light masts).
//  - Unit parts at typical published sizes: ship-to-shore container cranes, rubber-tyred gantries, gantry grab
//    unloaders, 40 ft containers (one box per stack, scaled by its tier count), tetrapods, Accropodes, bollards,
//    fenders, high-mast floodlights, pile bents, marine loading arms, tugs.
//  - Ships at berth: container ships (their deck stacks go to the shared container batches), bulk carriers,
//    tankers, car carriers, LNG carriers.
//  - Marine works: rubble-mound breakwaters swept along a centreline, pile-supported decks, pipe trestles, covered
//    conveyors, catwalks.
//  - Outline tools: quay edges from a mapped ring, point in polygon, centrelines of mapped strips, resampling.
import * as THREE from 'three';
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

/** Seeded PRNG (mulberry32): stack heights, colours and armour jitter stay the same between reloads. */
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

/** Yaw about +y that turns a unit's +z towards the model-frame direction (dx, dz); its +x then points along (dz, -dx). */
export const yawZ = (dx: number, dz: number) => Math.atan2(dx, dz);

// ------------------------------------------------------------------------------------------------ geometry soup

/** Flat-shaded triangles per material. Primitives added inside with(m, ...) are transformed by m. */
export class Bag {
  private bufs = new Map<MKey, number[]>();
  private xf: THREE.Matrix4 | null = null;
  private v = new THREE.Vector3();

  private arr(m: MKey): number[] {
    let a = this.bufs.get(m);
    if (!a) { a = []; this.bufs.set(m, a); }
    return a;
  }
  private put(a: number[], p: V3) {
    if (this.xf) { this.v.set(p[0], p[1], p[2]).applyMatrix4(this.xf); a.push(this.v.x, this.v.y, this.v.z); }
    else a.push(p[0], p[1], p[2]);
  }
  /** Run fn with every primitive transformed by m (nested calls compose). */
  with(m: THREE.Matrix4, fn: () => void) {
    const prev = this.xf;
    this.xf = prev ? prev.clone().multiply(m) : m.clone();
    try { fn(); } finally { this.xf = prev; }
  }
  tri(m: MKey, a: V3, b: V3, c: V3) { const r = this.arr(m); this.put(r, a); this.put(r, b); this.put(r, c); }
  /** Triangle wound to face along hint. */
  triF(m: MKey, a: V3, b: V3, c: V3, hint: V3) {
    const n = cross(sub(b, a), sub(c, a));
    if (Math.hypot(n[0], n[1], n[2]) < 1e-9) return;
    if (dot(n, hint) < 0) this.tri(m, a, c, b); else this.tri(m, a, b, c);
  }
  /** Quad a-b-c-d (in order round it) wound to face along hint. */
  quad(m: MKey, a: V3, b: V3, c: V3, d: V3, hint: V3) {
    const n1 = cross(sub(b, a), sub(c, a)), n2 = cross(sub(c, a), sub(d, a));
    const n: V3 = [n1[0] + n2[0], n1[1] + n2[1], n1[2] + n2[2]];
    if (Math.hypot(n[0], n[1], n[2]) < 1e-9) return;
    if (dot(n, hint) < 0) { this.tri(m, a, d, c); this.tri(m, a, c, b); } else { this.tri(m, a, b, c); this.tri(m, a, c, d); }
  }
  /**
   * Box by centre and size, turned by yaw about +y. bottom = false leaves out the underside (never seen on things
   * that stand on the ground or a deck), saving two triangles.
   */
  box(m: MKey, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, yaw = 0, bottom = false) {
    const c = Math.cos(yaw), s = Math.sin(yaw), hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const P = (x: number, y: number, z: number): V3 => [cx + x * c + z * s, cy + y, cz - x * s + z * c];
    const ux: V3 = [c, 0, -s], uz: V3 = [s, 0, c];
    const p = [P(-hx, -hy, -hz), P(hx, -hy, -hz), P(hx, -hy, hz), P(-hx, -hy, hz), P(-hx, hy, -hz), P(hx, hy, -hz), P(hx, hy, hz), P(-hx, hy, hz)];
    this.quad(m, p[4], p[5], p[6], p[7], [0, 1, 0]);
    if (bottom) this.quad(m, p[0], p[1], p[2], p[3], [0, -1, 0]);
    this.quad(m, p[1], p[2], p[6], p[5], ux);
    this.quad(m, p[0], p[3], p[7], p[4], [-ux[0], 0, -ux[2]]);
    this.quad(m, p[2], p[3], p[7], p[6], uz);
    this.quad(m, p[0], p[1], p[5], p[4], [-uz[0], 0, -uz[2]]);
  }
  /** A square-section bar from a to b, w wide and h deep (h measured in the vertical plane through the bar). */
  beam(m: MKey, a: V3, b: V3, w: number, h = w) {
    const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]);
    if (len < 1e-4) return;
    const f: V3 = [d[0] / len, d[1] / len, d[2] / len];
    // side vector: horizontal, square to the bar (or +x for a vertical bar); up completes the frame
    let sv: V3 = cross(f, [0, 1, 0]);
    const sl = Math.hypot(sv[0], sv[1], sv[2]);
    sv = sl < 1e-6 ? [1, 0, 0] : [sv[0] / sl, sv[1] / sl, sv[2] / sl];
    const up = cross(sv, f);
    const P = (t: number, x: number, y: number): V3 => [a[0] + d[0] * t + sv[0] * x + up[0] * y, a[1] + d[1] * t + sv[1] * x + up[1] * y,
      a[2] + d[2] * t + sv[2] * x + up[2] * y];
    const hw = w / 2, hh = h / 2;
    const q = [P(0, -hw, -hh), P(0, hw, -hh), P(0, hw, hh), P(0, -hw, hh), P(1, -hw, -hh), P(1, hw, -hh), P(1, hw, hh), P(1, -hw, hh)];
    const neg = (v: V3): V3 => [-v[0], -v[1], -v[2]];
    this.quad(m, q[0], q[1], q[5], q[4], neg(up));
    this.quad(m, q[3], q[2], q[6], q[7], up);
    this.quad(m, q[1], q[2], q[6], q[5], sv);
    this.quad(m, q[0], q[3], q[7], q[4], neg(sv));
    this.quad(m, q[0], q[1], q[2], q[3], neg(f));
    this.quad(m, q[4], q[5], q[6], q[7], f);
  }
  /** Vertical n-sided post from y0 to y1, radius r0 at the foot and r1 at the top; top cap optional. */
  post(m: MKey, x: number, z: number, y0: number, y1: number, r0: number, r1 = r0, sides = 6, cap = true) {
    if (y1 - y0 < 1e-3) return;
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2, a1 = ((i + 1) / sides) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const mid = (a0 + a1) / 2;
      this.quad(m, [x + c0 * r0, y0, z + s0 * r0], [x + c1 * r0, y0, z + s1 * r0], [x + c1 * r1, y1, z + s1 * r1], [x + c0 * r1, y1, z + s0 * r1],
        [Math.cos(mid), 0, Math.sin(mid)]);
      if (cap && r1 > 1e-3) this.triF(m, [x, y1, z], [x + c0 * r1, y1, z + s0 * r1], [x + c1 * r1, y1, z + s1 * r1], [0, 1, 0]);
    }
  }
  /** A pipe (n-sided tube) from a to b, open ended. */
  tube(m: MKey, a: V3, b: V3, r: number, sides = 5) {
    const d = sub(b, a), len = Math.hypot(d[0], d[1], d[2]);
    if (len < 1e-4) return;
    const f: V3 = [d[0] / len, d[1] / len, d[2] / len];
    let sv = cross(f, [0, 1, 0]);
    const sl = Math.hypot(sv[0], sv[1], sv[2]);
    sv = sl < 1e-6 ? [1, 0, 0] : [sv[0] / sl, sv[1] / sl, sv[2] / sl];
    const up = cross(sv, f);
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2, a1 = ((i + 1) / sides) * Math.PI * 2, am = (a0 + a1) / 2;
      const o = (ang: number): V3 => [(sv[0] * Math.cos(ang) + up[0] * Math.sin(ang)) * r, (sv[1] * Math.cos(ang) + up[1] * Math.sin(ang)) * r,
        (sv[2] * Math.cos(ang) + up[2] * Math.sin(ang)) * r];
      const o0 = o(a0), o1 = o(a1);
      const n: V3 = [sv[0] * Math.cos(am) + up[0] * Math.sin(am), sv[1] * Math.cos(am) + up[1] * Math.sin(am), sv[2] * Math.cos(am) + up[2] * Math.sin(am)];
      this.quad(m, [a[0] + o0[0], a[1] + o0[1], a[2] + o0[2]], [a[0] + o1[0], a[1] + o1[1], a[2] + o1[2]],
        [b[0] + o1[0], b[1] + o1[1], b[2] + o1[2]], [b[0] + o0[0], b[1] + o0[1], b[2] + o0[2]], n);
    }
  }
  /** Vertical prism over a simple ground polygon (any winding), from y0 to y1. */
  prism(m: MKey, ring: V2[], y0: number, y1: number, top = true, bottom = false, sides = true) {
    if (ring.length < 3 || y1 - y0 < 1e-4) return;
    const s = Math.sign(area(ring)) || 1;
    if (sides) {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        const n = outward(a, b, s);
        this.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
      }
    }
    if (top || bottom) {
      const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
      for (const [i, j, k] of tris) {
        const a = ring[i], b = ring[j], c = ring[k];
        if (top) this.triF(m, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [0, 1, 0]);
        if (bottom) this.triF(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y0, c[1]], [0, -1, 0]);
      }
    }
  }
  /** Append a three.js primitive (its winding is kept), optionally transformed by matrix. */
  geo(m: MKey, g: THREE.BufferGeometry, matrix?: THREE.Matrix4) {
    const n = g.index ? g.toNonIndexed() : g.clone();
    if (matrix) n.applyMatrix4(matrix);
    const p = n.getAttribute('position');
    const a = this.arr(m);
    for (let i = 0; i < p.count; i++) this.put(a, [p.getX(i), p.getY(i), p.getZ(i)]);
    n.dispose();
  }
  triangles(): number {
    let n = 0;
    for (const a of this.bufs.values()) n += a.length / 9;
    return n;
  }
  /** One flat-shaded geometry per material. */
  geometries(): Map<MKey, THREE.BufferGeometry> {
    const out = new Map<MKey, THREE.BufferGeometry>();
    for (const [m, a] of this.bufs) {
      if (!a.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
      g.computeVertexNormals();
      g.computeBoundingSphere();
      out.set(m, g);
    }
    return out;
  }
  /** One mesh per material, added to the group. */
  build(kit: Kit, group: THREE.Object3D, opts: { cast?: boolean; receive?: boolean } = {}) {
    for (const [m, g] of this.geometries()) {
      const mesh = new THREE.Mesh(g, material(kit, m));
      mesh.castShadow = opts.cast ?? true;
      mesh.receiveShadow = opts.receive ?? true;
      mesh.name = m;
      group.add(mesh);
    }
    this.bufs.clear();
  }
}

// ------------------------------------------------------------------------------------------------ instancing

interface UnitDef { parts: Map<MKey, THREE.BufferGeometry>; m: number[]; cast: boolean; tris: number }

/** InstancedMesh batches: define a (multi-material) unit once, place it many times. */
export class Units {
  private defs = new Map<string, UnitDef>();
  private mtx = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private v = new THREE.Vector3();
  private s = new THREE.Vector3();
  private yAxis = new THREE.Vector3(0, 1, 0);

  define(key: string, bag: Bag, cast = true) {
    if (this.defs.has(key)) return;
    this.defs.set(key, { parts: bag.geometries(), m: [], cast, tris: bag.triangles() });
  }
  has(key: string) { return this.defs.has(key); }
  put(key: string, m: THREE.Matrix4) {
    const d = this.defs.get(key);
    if (d) for (let i = 0; i < 16; i++) d.m.push(m.elements[i]);
  }
  /** Place a unit at (x, y, z), turned by yaw about +y, scaled by (sx, sy, sz). */
  at(key: string, x: number, y: number, z: number, yaw = 0, sx = 1, sy = 1, sz = 1) {
    this.q.setFromAxisAngle(this.yAxis, yaw);
    this.mtx.compose(this.v.set(x, y, z), this.q, this.s.set(sx, sy, sz));
    this.put(key, this.mtx);
  }
  /** Place a unit with a full rotation (quaternion). */
  atQ(key: string, x: number, y: number, z: number, q: THREE.Quaternion, sc = 1) {
    this.mtx.compose(this.v.set(x, y, z), q, this.s.set(sc, sc, sc));
    this.put(key, this.mtx);
  }
  count(key: string) { return (this.defs.get(key)?.m.length ?? 0) / 16; }
  triangles(): number {
    let n = 0;
    for (const d of this.defs.values()) n += d.tris * (d.m.length / 16);
    return n;
  }
  /** Triangles per unit key (prefix before the first ':' groups them), for budgeting. */
  breakdown(): Record<string, number> {
    const out: Record<string, number> = {};
    for (const [k, d] of this.defs) { const g = k.split(':')[0]; out[g] = (out[g] ?? 0) + d.tris * (d.m.length / 16); }
    return out;
  }
  build(kit: Kit, group: THREE.Object3D) {
    for (const [key, d] of this.defs) {
      const n = d.m.length / 16;
      for (const [mk, g] of d.parts) {
        if (!n) { g.dispose(); continue; }
        const mesh = new THREE.InstancedMesh(g, material(kit, mk), n);
        (mesh.instanceMatrix.array as Float32Array).set(d.m);
        mesh.instanceMatrix.needsUpdate = true;
        mesh.computeBoundingBox();
        mesh.computeBoundingSphere();
        mesh.castShadow = d.cast && !mk.startsWith('floodlight') && mk !== 'aviationRed';
        mesh.receiveShadow = true;
        mesh.name = `inst:${key}:${mk}`;
        group.add(mesh);
      }
    }
    this.defs.clear();
  }
}

// ------------------------------------------------------------------------------------------------ outline tools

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
/** Distance from p to the segment a-b, with the parameter t of the nearest point. */
export function segDist(p: V2, a: V2, b: V2): { d: number; t: number } {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 > 0 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2) : 0;
  return { d: Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz), t };
}
/** Distance from p to the nearest edge of a ring (closed) or polyline (open). */
export function distToLine(p: V2, pts: V2[], closed = true): number {
  let best = Infinity;
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) best = Math.min(best, segDist(p, pts[i], pts[(i + 1) % pts.length]).d);
  return best;
}
export function polyLength(pts: V2[]): number {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}
/** Point and unit tangent at distance s along an open polyline. */
export function along(pts: V2[], s: number): { p: V2; t: V2 } {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-9) continue;
    if (acc + l >= s || i === pts.length - 1) {
      const u = clamp((s - acc) / l);
      return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
    }
    acc += l;
  }
  const a = pts[0], b = pts[Math.min(1, pts.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return { p: [a[0], a[1]], t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] };
}
/** Resample an open polyline every `step` metres (both ends kept). */
export function resample(pts: V2[], step: number): V2[] {
  const L = polyLength(pts);
  const n = Math.max(1, Math.round(L / step));
  const out: V2[] = [];
  for (let i = 0; i <= n; i++) out.push(along(pts, (L * i) / n).p);
  return out;
}

/** A straight quay: a mapped ring edge, with u along it, n out over the water, and its length. */
export interface Quay { a: V2; b: V2; u: V2; n: V2; len: number }

/** The ring edge nearest to p, as a quay facing out of the ring (towards the water). */
export function quayNear(ring: V2[], p: V2, minLen = 0): Quay | null {
  const s = Math.sign(area(ring)) || 1;
  let best: Quay | null = null, bd = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < minLen) continue;
    const { d } = segDist(p, a, b);
    if (d < bd) {
      bd = d;
      best = { a, b, u: [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n: outward(a, b, s), len };
    }
  }
  return best;
}
/** Along-quay position of p (metres from the quay's a end). */
export const quayS = (q: Quay, p: V2) => (p[0] - q.a[0]) * q.u[0] + (p[1] - q.a[1]) * q.u[1];
/** Distance of p behind the quay face (inland is positive). */
export const quayD = (q: Quay, p: V2) => -((p[0] - q.a[0]) * q.n[0] + (p[1] - q.a[1]) * q.n[1]);
/** Model-frame point at along-quay s and inland distance d (negative d is out over the water). */
export const quayP = (q: Quay, s: number, d: number): V2 => [q.a[0] + q.u[0] * s - q.n[0] * d, q.a[1] + q.u[1] * s - q.n[1] * d];

/**
 * Centreline of a long, thin mapped strip (a breakwater or a jetty outline): the ring is split at its two most
 * distant vertices into two sides, both resampled to the same count, and averaged. Returns the axis from the end
 * nearest `root` (the shore) to the far end, with the half width at each station.
 */
export function stripAxis(ring: V2[], root: V2, step = 12): { axis: V2[]; half: number[] } {
  const n = ring.length;
  let ia = 0, ib = 0, bd = -1;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const d = Math.hypot(ring[i][0] - ring[j][0], ring[i][1] - ring[j][1]);
    if (d > bd) { bd = d; ia = i; ib = j; }
  }
  // make ia the end at the root
  if (Math.hypot(ring[ib][0] - root[0], ring[ib][1] - root[1]) < Math.hypot(ring[ia][0] - root[0], ring[ia][1] - root[1])) [ia, ib] = [ib, ia];
  const sideA: V2[] = [], sideB: V2[] = [];
  for (let k = 0, i = ia; k <= n; k++, i = (i + 1) % n) { sideA.push(ring[i]); if (i === ib) break; }
  for (let k = 0, i = ia; k <= n; k++, i = (i - 1 + n) % n) { sideB.push(ring[i]); if (i === ib) break; }
  const L = Math.max(polyLength(sideA), polyLength(sideB));
  const m = Math.max(2, Math.round(L / step));
  const la = polyLength(sideA), lb = polyLength(sideB);
  const axis: V2[] = [], half: number[] = [];
  for (let k = 0; k <= m; k++) {
    const pa = along(sideA, (la * k) / m).p, pb = along(sideB, (lb * k) / m).p;
    axis.push([(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]);
    half.push(Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) / 2);
  }
  return { axis, half };
}

// ------------------------------------------------------------------------------------------------ unit parts

/** A ship-to-shore container crane (frame: x along the quay, +z out over the water, y up from the rail). */
export interface StsSpec {
  /** rail gauge, outreach beyond the waterside rail, backreach behind the landside rail */
  gauge: number; out: number; back: number;
  /** underside of the boom and girder above the rail; height of the A-frame apex */
  boomY: number; apex: number;
  /** clear width between the leg pairs along the quay */
  legs: number;
  frame: MKey; house: MKey; tip: MKey;
  boomUp?: boolean;
  /** where the trolley stands along the girder (0 = landside rail, 1 = boom tip) */
  trolley?: number;
}

export function stsCrane(c: StsSpec): Bag {
  const b = new Bag();
  const g2 = c.gauge / 2, xl = c.legs / 2 + 0.9, top = c.boomY, gx = 2.4;
  const F = c.frame;
  // bogies (two per corner) and legs
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.box('darkSteel', sx * xl, 0.75, sz * g2, 7.5, 1.5, 1.6);
    b.box(F, sx * xl, (1.5 + top) / 2, sz * g2, 1.9, top - 1.5, 1.9);
  }
  // side portals (the truck lanes pass under them), their knee braces, and the top portals across the quay
  const py = top * 0.36;
  for (const sx of [-1, 1]) {
    b.box(F, sx * xl, py, 0, 1.6, 2.6, c.gauge);
    b.beam(F, [sx * xl, py + 1.2, -g2 + 1], [sx * xl, top - 1.5, -g2 + 7], 1.0);
    b.beam(F, [sx * xl, py + 1.2, g2 - 1], [sx * xl, top - 1.5, g2 - 7], 1.0);
    b.box(F, sx * xl, top - 1.0, 0, 1.4, 2.0, c.gauge);
  }
  for (const sz of [-1, 1]) b.box(F, 0, top - 1.4, sz * g2, 2 * xl + 1.9, 2.8, 2.2);
  // landside girders from the backreach to the waterside legs
  const zb = -g2 - c.back;
  for (const sx of [-1, 1]) b.box(F, sx * gx, top + 1.3, (zb + g2) / 2, 1.3, 2.6, g2 - zb);
  // the boom: two girders from the hinge at the waterside legs to the tip, a white (or banded) tip
  const boomPart = () => {
    for (const sx of [-1, 1]) b.box(F, sx * gx, top + 1.3, g2 + c.out / 2, 1.3, 2.6, c.out);
    for (let k = 1; k < 4; k++) b.box(F, 0, top + 0.3, g2 + (c.out * k) / 4, 2 * gx, 0.5, 0.8);
    b.box(c.tip, 0, top + 1.3, g2 + c.out - 2.5, 2 * gx + 1.4, 2.8, 5);
    b.box('aviationRed', 0, top + 3.1, g2 + c.out - 1.5, 0.8, 0.8, 0.8);
    // floodlights under the boom
    for (const t of [0.35, 0.7]) b.box('floodlight', 0, top - 0.2, g2 + c.out * t, 2.2, 0.5, 1.2);
  };
  const hinge = new THREE.Vector3(0, top + 1.3, g2);
  if (c.boomUp) {
    const m = new THREE.Matrix4().makeTranslation(hinge.x, hinge.y, hinge.z)
      .multiply(new THREE.Matrix4().makeRotationX(-THREE.MathUtils.degToRad(80)))
      .multiply(new THREE.Matrix4().makeTranslation(-hinge.x, -hinge.y, -hinge.z));
    b.with(m, boomPart);
  } else boomPart();
  // A-frame: front struts rise almost straight from the waterside top portal, back struts lean from the landside
  const ay = c.apex, az = g2 - 3;
  for (const sx of [-1, 1]) {
    b.beam(F, [sx * xl, top + 0.5, g2], [sx * 2.0, ay, az], 1.4);
    b.beam(F, [sx * xl, top + 0.5, -g2], [sx * 2.0, ay, az - 0.5], 1.4);
  }
  b.box(F, 0, ay + 0.5, az, 5.6, 1.6, 2.4);
  b.box('aviationRed', 0, ay + 1.7, az, 0.9, 0.9, 0.9);
  // stays: forestays from the apex down to the boom (boom down) or one hoist rope to the raised tip; backstays
  if (c.boomUp) {
    const tip = new THREE.Vector3(0, top + 1.3 + c.out * Math.sin(THREE.MathUtils.degToRad(80)), g2 + c.out * Math.cos(THREE.MathUtils.degToRad(80)));
    for (const sx of [-1, 1]) b.beam(F, [sx * 1.6, ay, az], [sx * 1.6, tip.y - 1, tip.z - 1], 0.45);
  } else {
    for (const sx of [-1, 1]) for (const t of [0.45, 0.85]) b.beam(F, [sx * 1.8, ay, az], [sx * gx, top + 2.6, g2 + c.out * t], 0.5);
  }
  for (const sx of [-1, 1]) b.beam(F, [sx * 1.8, ay, az - 0.6], [sx * gx, top + 2.6, zb + 1.5], 0.55);
  // machinery house on the backreach, trolley and operator cab, spreader on its ropes
  b.box(c.house, 0, top + 2.6 + 3.2, zb + 7.5, 9, 6.4, 13.5);
  b.box('windowLit', 0, top + 2.6 + 3.6, zb + 0.9, 7, 1.6, 0.3);
  const tz = c.boomUp ? -g2 + 6 : lerp(-g2, g2 + c.out, c.trolley ?? 0.6);
  b.box(c.house, 0, top + 3.9, tz, 6.2, 2.4, 6.5);
  b.box('glass', 2.2, top - 1.4, tz + 2.2, 3.0, 2.8, 3.2);
  const sy = c.boomUp ? top - 6 : top * 0.42;
  b.box('darkSteel', 0.5, top - 0.8 - (top - 0.8 - sy) / 2, tz, 0.25, top - 0.8 - sy, 0.25);
  b.box('paintYellow', 0, sy - 0.6, tz, 12.2, 1.0, 2.6);
  // floodlights at the portal and under the girder, over the lanes
  for (const sz of [-1, 1]) b.box('floodlight', 0, top - 3.0, sz * (g2 - 3), 2.0, 0.5, 1.0);
  return b;
}

/** A rubber-tyred gantry (frame: x along the block, z across its span, y up). */
export function rtgCrane(span: number, h: number, frame: MKey): Bag {
  const b = new Bag(), hz = span / 2;
  for (const sz of [-1, 1]) {
    b.box('darkSteel', 0, 0.9, sz * hz, 11.5, 1.8, 1.5);                 // sill beam with the wheel sets
    for (const sx of [-1, 1]) b.box(frame, sx * 3.4, (1.8 + h) / 2, sz * hz, 1.0, h - 1.8, 1.0);
    b.box(frame, 0, h - 0.4, sz * hz, 7.8, 1.2, 1.0);                     // end tie
  }
  for (const sx of [-1, 1]) b.box(frame, sx * 3.4, h + 0.6, 0, 1.2, 1.6, span + 1.6); // the two girders
  b.box('white', 0, h + 2.2, hz * 0.3, 5.6, 1.8, 5.4);                    // trolley
  b.box('floodlight', 2.6, h - 1.6, hz * 0.3, 1.8, 1.8, 2.0);           // cab, lit at night
  return b;
}

/**
 * A gantry-type grab unloader (frame: x along the berth, +z out over the ship). It straddles the berth conveyor,
 * carries a hopper over the waterside legs, and swings a grab from a trolley on a liftable boom.
 */
export interface UnloaderSpec { gauge: number; out: number; back: number; boomY: number; apex: number; frame: MKey; house: MKey; boomUp?: boolean }
export function grabUnloader(c: UnloaderSpec): Bag {
  const b = new Bag();
  const g2 = c.gauge / 2, xl = 7.5, top = c.boomY, F = c.frame;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    b.box('darkSteel', sx * xl, 0.7, sz * g2, 6.5, 1.4, 1.5);
    b.box(F, sx * xl, (1.4 + top) / 2, sz * g2, 1.7, top - 1.4, 1.7);
  }
  for (const sx of [-1, 1]) { b.box(F, sx * xl, top * 0.45, 0, 1.4, 2.2, c.gauge); b.box(F, sx * xl, top - 1, 0, 1.4, 2, c.gauge); }
  for (const sz of [-1, 1]) b.box(F, 0, top - 1.3, sz * g2, 2 * xl + 1.7, 2.6, 2.0);
  // hopper over the waterside half (an inverted frustum) on its own frame, with the feeder chute below
  const hy = top * 0.55;
  const hop = new THREE.CylinderGeometry(6.2, 2.0, 7.5, 4, 1, true).rotateY(Math.PI / 4);
  b.geo(F, hop, new THREE.Matrix4().makeTranslation(0, hy + 3.7, g2 - 5.5));
  hop.dispose();
  b.box(F, 0, hy + 7.6, g2 - 5.5, 9.0, 0.6, 9.0);
  b.box('darkSteel', 0, hy - 1.5, g2 - 5.5, 2.4, 3.0, 2.4);
  // girder and boom, machinery house, A-frame and stays
  const zb = -g2 - c.back;
  for (const sx of [-1, 1]) b.box(F, sx * 2.6, top + 1.4, (zb + g2) / 2, 1.4, 2.8, g2 - zb);
  const boom = () => {
    for (const sx of [-1, 1]) b.box(F, sx * 2.6, top + 1.4, g2 + c.out / 2, 1.4, 2.8, c.out);
    b.box('white', 0, top + 1.4, g2 + c.out - 2, 6.6, 3.0, 4);
    b.box('aviationRed', 0, top + 3.3, g2 + c.out - 1.2, 0.8, 0.8, 0.8);
    b.box('floodlight', 0, top - 0.2, g2 + c.out * 0.5, 2.2, 0.5, 1.2);
  };
  if (c.boomUp) {
    const hz = g2, hy2 = top + 1.4;
    const m = new THREE.Matrix4().makeTranslation(0, hy2, hz).multiply(new THREE.Matrix4().makeRotationX(-THREE.MathUtils.degToRad(65)))
      .multiply(new THREE.Matrix4().makeTranslation(0, -hy2, -hz));
    b.with(m, boom);
  } else boom();
  const ay = c.apex, az = g2 - 2;
  for (const sx of [-1, 1]) {
    b.beam(F, [sx * xl, top + 0.4, g2], [sx * 2.2, ay, az], 1.4);
    b.beam(F, [sx * xl, top + 0.4, -g2], [sx * 2.2, ay, az - 0.5], 1.4);
    if (!c.boomUp) b.beam(F, [sx * 2.0, ay, az], [sx * 2.6, top + 2.8, g2 + c.out * 0.7], 0.55);
    b.beam(F, [sx * 2.0, ay, az - 0.5], [sx * 2.6, top + 2.8, zb + 1.5], 0.55);
  }
  b.box(F, 0, ay + 0.5, az, 6.0, 1.6, 2.4);
  b.box('aviationRed', 0, ay + 1.6, az, 0.9, 0.9, 0.9);
  b.box(c.house, 0, top + 2.8 + 3.6, zb + 6.5, 10, 7.2, 11.5);
  b.box('windowLit', 0, top + 2.8 + 4.0, zb + 0.7, 8, 1.6, 0.3);
  const tz = c.boomUp ? -g2 + 5 : g2 + c.out * 0.55;
  b.box(c.house, 0, top + 4.2, tz, 6.0, 2.8, 7.0);
  b.box('glass', 2.4, top - 1.2, tz + 2.6, 2.8, 2.6, 3.0);
  if (!c.boomUp) {
    b.box('darkSteel', 0, top - 4, tz, 0.3, 8, 0.3);
    b.box('darkSteel', 0, top - 9.5, tz, 3.2, 3.2, 3.2); // the grab
  }
  return b;
}

/** A 40 ft container standing on y = 0, 12.19 x 2.59 x 2.44 m, without an underside; stacks scale it in y. */
export function containerBox(): Bag {
  const b = new Bag();
  b.box('white', 0, 1.295, 0, 12.19, 2.59, 2.44);
  return b;
}

/** A tetrapod about 2.8 m high (a 15 t unit): four blunt legs along the tetrahedron axes, as three-sided spikes. */
export function tetrapod(m: MKey, size = 2.8): Bag {
  const b = new Bag();
  const L = size * 0.55, r = size * 0.24;
  const dirs: V3[] = [[0, 1, 0]];
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; dirs.push([Math.sqrt(8 / 9) * Math.cos(a), -1 / 3, Math.sqrt(8 / 9) * Math.sin(a)]); }
  for (const d of dirs) {
    let s = cross(d, [0, 0, 1]);
    if (Math.hypot(s[0], s[1], s[2]) < 0.1) s = cross(d, [1, 0, 0]);
    const sl = Math.hypot(s[0], s[1], s[2]); s = [s[0] / sl, s[1] / sl, s[2] / sl];
    const t = cross(d, s);
    const tip: V3 = [d[0] * L, d[1] * L, d[2] * L];
    const base: V3[] = [0, 1, 2].map((k) => {
      const a = (k / 3) * Math.PI * 2;
      return [(s[0] * Math.cos(a) + t[0] * Math.sin(a)) * r - d[0] * r * 0.3, (s[1] * Math.cos(a) + t[1] * Math.sin(a)) * r - d[1] * r * 0.3,
        (s[2] * Math.cos(a) + t[2] * Math.sin(a)) * r - d[2] * r * 0.3] as V3;
    });
    for (let k = 0; k < 3; k++) {
      const a = base[k], c = base[(k + 1) % 3];
      const mid: V3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      b.triF(m, a, c, tip, mid);
    }
  }
  return b;
}

/** An Accropode about 2.6 m (a 15 t unit), low poly: one chunky block with a nose on top. */
export function accropode(m: MKey, size = 2.6): Bag {
  const b = new Bag();
  b.box(m, 0, 0, 0, size * 0.9, size * 0.62, size * 0.72, 0, true);
  return b;
}

/** An armour rock of a few tonnes: an irregular octahedron about `size` across. */
export function armourRock(m: MKey, size = 2.0): Bag {
  const b = new Bag(), r = size / 2;
  const v: V3[] = [[r * 1.15, 0, 0], [-r, 0.1 * r, 0], [0, r * 0.7, 0], [0, -r * 0.6, 0], [0.1 * r, 0, r * 0.9], [0, 0, -r]];
  const f: [number, number, number][] = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [0, 4, 3], [4, 1, 3], [1, 5, 3], [5, 0, 3]];
  for (const [i, j, k] of f) {
    const c: V3 = [(v[i][0] + v[j][0] + v[k][0]) / 3, (v[i][1] + v[j][1] + v[k][1]) / 3, (v[i][2] + v[j][2] + v[k][2]) / 3];
    b.triF(m, v[i], v[j], v[k], c);
  }
  return b;
}

/** A mooring bollard on a quay edge (frame: y up from the quay deck). */
export function bollard(): Bag {
  const b = new Bag();
  b.post('black', 0, 0, -0.1, 0.8, 0.42, 0.34, 4, true);
  return b;
}

/** A cell fender with its panel, hung on a quay face (frame: +z out over the water, y = 0 at the deck edge). */
export function fender(h = 2.4): Bag {
  const b = new Bag();
  b.box('black', 0, -h / 2 - 0.2, 0.55, 2.6, h, 1.1, 0, true);
  return b;
}

/** A high-mast floodlight: tapered pole, ring head and a cluster of lamps (frame: y up from the ground). */
export function lightMast(h = 32): Bag {
  const b = new Bag();
  b.post('steel', 0, 0, -0.5, h, 0.42, 0.18, 6, false);
  b.box('darkSteel', 0, h + 0.3, 0, 3.4, 0.5, 3.4);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
    b.box('floodlight', Math.cos(a) * 1.6, h - 0.2, Math.sin(a) * 1.6, 1.1, 0.7, 1.1, -a);
  }
  b.box('aviationRed', 0, h + 0.9, 0, 0.5, 0.5, 0.5);
  return b;
}

/** A pile bent of a jetty or trestle: two piles and a headstock beam (frame: x across, y from the deck soffit). */
export function pileBent(width: number, depth: number, m: MKey = 'darkConcrete'): Bag {
  const b = new Bag();
  for (const sx of [-1, 1]) b.post(m, sx * (width / 2 - 0.6), 0, -depth, 0, 0.5, 0.5, 5, false);
  b.box(m, 0, -0.6, 0, width, 1.2, 1.4);
  return b;
}

/** A marine loading arm on a jetty head: riser, inner and outer arm in a folded A (frame: +z towards the ship). */
export function loadingArm(): Bag {
  const b = new Bag();
  b.post('white', 0, 0, 0, 9, 0.45, 0.4, 6, true);
  b.beam('white', [0, 9, 0], [0, 15.5, 3.2], 0.5);
  b.beam('white', [0, 15.5, 3.2], [0, 5.5, 6.0], 0.42);
  b.box('paintYellow', 0, 9.6, -1.8, 1.0, 1.6, 1.8); // the counterweight
  return b;
}

/** A harbour tug, about 32 m long (frame: +x towards the bow, y = 0 at the waterline). */
export function tug(hull: MKey = 'hullRed'): Bag {
  const b = new Bag();
  const out: V2[] = [[-15, -4.5], [10, -5.4], [15.5, -2.2], [16.5, 0], [15.5, 2.2], [10, 5.4], [-15, 4.5], [-16, 0]];
  b.prism(hull, out, -0.5, 2.6, false, false);
  b.prism('darkSteel', out, 2.6, 2.7, true, false, false);
  b.box('white', 2, 4.6, 0, 9, 3.8, 7.5);
  b.box('white', 3.5, 7.4, 0, 5.5, 1.8, 6.5);
  b.box('windowLit', 6.3, 7.4, 0, 0.3, 0.9, 5.8);
  b.box('black', -2.5, 7.2, 0, 1.8, 3.2, 3.4);
  b.box('black', -12, 3.0, 0, 3, 0.8, 3);
  return b;
}

// ------------------------------------------------------------------------------------------------ ships

export interface ShipSpec {
  /** length overall, beam, freeboard (deck height above the waterline) */
  L: number; B: number; free: number;
  hull: MKey; deck: MKey;
  /** where the accommodation block stands, as a fraction of the length from the stern */
  house?: number;
}

/** A ship's plan outline (x from stern -L/2 to bow +L/2, z across), a transom stern and a fine bow. */
export function hullOutline(L: number, B: number, bow = 0.16, stern = 0.06, transom = 0.78): V2[] {
  const hb = B / 2, xs = -L / 2, xb = L / 2, pts: V2[] = [];
  const x1 = xb - L * bow, x0 = xs + L * stern;
  pts.push([xs, -hb * transom]);
  for (let k = 1; k <= 3; k++) { const t = k / 3; pts.push([xs + (x0 - xs) * t, -hb * (transom + (1 - transom) * Math.sin((t * Math.PI) / 2))]); }
  pts.push([x1, -hb]);
  for (let k = 1; k <= 5; k++) { const t = k / 5; pts.push([x1 + (xb - x1) * t, -hb * Math.cos((t * Math.PI) / 2) ** 0.8]); }
  const half = pts.slice();
  const out: V2[] = half.concat(half.slice(0, -1).reverse().map(([x, z]) => [x, -z] as V2));
  // drop the duplicated tip and the stern centre duplicates
  return out.filter((p, i) => i === 0 || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-6);
}

/** Hull sides from below the waterline to the deck, a deck plate, and a raised forecastle at the bow. */
function hullBody(b: Bag, s: ShipSpec, fore = 0.1) {
  const out = hullOutline(s.L, s.B);
  b.prism(s.hull, out, -1.6, s.free, false, false);
  b.prism(s.deck, out, s.free - 0.05, s.free, true, false, false);
  // forecastle: the bow part of the outline raised by 2.6 m
  const xf = s.L / 2 - s.L * fore;
  const bowPart = clipX(out, xf);
  if (bowPart.length >= 3) { b.prism(s.hull, bowPart, s.free, s.free + 2.6, false, false); b.prism(s.deck, bowPart, s.free + 2.55, s.free + 2.6, true, false, false); }
  // the boot top just above the water
  b.prism('hullRed', out.map(([x, z]) => [x * 1.0015, z * 1.004] as V2), -1.6, 0.35, false, false);
}

/** The part of a convex-ish outline with x >= x0 (a simple clip for bows). */
function clipX(ring: V2[], x0: number): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const ina = a[0] >= x0, inb = b[0] >= x0;
    if (ina) out.push(a);
    if (ina !== inb) { const t = (x0 - a[0]) / (b[0] - a[0]); out.push([x0, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

/** Accommodation block, bridge with wings and windows, and a funnel (frame of the ship). */
function bridgeHouse(b: Bag, x: number, deckY: number, B: number, tiers: number, funnel: MKey, funnelAft = true, width = 0.8) {
  const w = B * width, len = 12 + tiers * 0.6, th = 2.8;
  for (let t = 0; t < tiers; t++) {
    const y0 = deckY + t * th, inset = t * 0.25;
    b.box('white', x, y0 + th / 2, 0, len - inset * 2, th, w - inset * 2);
    b.box(t % 2 ? 'windowLit' : 'glass', x + (len - inset * 2) / 2 + 0.05, y0 + th * 0.55, 0, 0.12, 0.9, w - inset * 2 - 1.5);
  }
  const yb = deckY + tiers * th;
  b.box('white', x + 0.5, yb + 1.5, 0, len - 3, 3.0, B + 1.2); // the bridge deck with its wings
  b.box('windowLit', x + (len - 3) / 2 + 0.55, yb + 1.8, 0, 0.12, 1.2, B - 1);
  b.box('white', x - 1, yb + 3.8, 0, 3, 1.6, 3); // radar mast foot
  b.post('darkSteel', x - 1, 0, yb + 4.6, yb + 9.5, 0.18, 0.12, 4, false);
  b.box('aviationRed', x - 1, yb + 9.7, 0, 0.5, 0.5, 0.5);
  const fx = funnelAft ? x - len / 2 - 2.5 : x;
  b.box(funnel, fx, yb + 1.5, 0, 6, 9, 5.5);
  b.box('black', fx, yb + 6.3, 0, 6.2, 0.8, 5.7);
}

/**
 * A container ship at berth. Its deck stacks go to the stack collector (in the ship frame), so they share the yard's
 * container batches. Returns the plan outline (ship frame) for placing fenders and checks.
 */
export function containerShip(b: Bag, s: ShipSpec, stack: (x: number, y: number, z: number, n: number, yaw: number) => void, R: () => number): void {
  hullBody(b, s, 0.08);
  const deckY = s.free, hx = s.house ?? 0.22;
  const xh = -s.L / 2 + s.L * hx;
  bridgeHouse(b, xh, deckY, s.B, Math.round(5 + s.L / 60), 'boxRed', false, 0.62);
  // container bays: 40 ft bays with a gap for the lashing bridges, rows across the beam, tiers on the hatch covers
  const rows = Math.floor((s.B - 1.6) / 2.5), bayL = 12.6;
  const x0 = -s.L / 2 + s.L * 0.07, x1 = s.L / 2 - s.L * 0.11;
  for (let x = x0 + bayL / 2; x + bayL / 2 <= x1; x += bayL + 0.5) {
    if (Math.abs(x - xh) < 10 + bayL / 2) continue;
    const taper = x > s.L / 2 - s.L * 0.25 ? 0.7 : 1; // narrower near the bow
    const r = Math.max(2, Math.floor(rows * taper));
    b.box('darkSteel', x, deckY + 0.6, 0, bayL - 0.4, 1.2, s.B * 0.9 * taper); // hatch cover
    const base = 2 + Math.floor(R() * 3) + (x < xh ? 0 : 1);
    for (let k = 0; k < r; k++) {
      const z = (k - (r - 1) / 2) * 2.5;
      const n = Math.max(1, Math.min(6, base + Math.floor(R() * 2.2) - (Math.abs(z) > s.B * 0.38 ? 1 : 0)));
      if (R() < 0.04) continue;
      stack(x, deckY + 1.2, z, n, 0);
    }
  }
}

/** A geared bulk carrier: hatch covers over the holds, deck cranes between them, accommodation aft. */
export function bulkCarrier(b: Bag, s: ShipSpec, holds = 5, cranes = 4, craneMat: MKey = 'paintYellow'): void {
  hullBody(b, s, 0.09);
  const deckY = s.free;
  bridgeHouse(b, -s.L / 2 + s.L * 0.1, deckY, s.B, 5, 'black', true, 0.8);
  const x0 = -s.L / 2 + s.L * 0.2, x1 = s.L / 2 - s.L * 0.1, pitch = (x1 - x0) / holds;
  for (let h = 0; h < holds; h++) {
    const x = x0 + pitch * (h + 0.5);
    b.box(s.deck === 'hullRed' ? 'hullRed' : 'darkSteel', x, deckY + 1.0, 0, pitch * 0.72, 2.0, s.B * 0.56);
    b.box(s.deck === 'hullRed' ? 'hullRed' : 'darkSteel', x, deckY + 2.25, 0, pitch * 0.72, 0.5, s.B * 0.36);
  }
  for (let c = 0; c < cranes; c++) {
    const x = x0 + pitch * (c + 1);
    b.post(craneMat, x, 0, deckY, deckY + 9, 1.1, 0.9, 6, true);
    b.box(craneMat, x, deckY + 9.8, 0, 3.2, 2.0, 2.6);
    b.beam(craneMat, [x, deckY + 10, 0], [x + pitch * 0.45, deckY + 19, s.B * 0.15], 0.7);
  }
}

/** A tanker: flat deck with the pipe run and catwalk to the bow, the cargo manifold and its hose cranes midships. */
export function tanker(b: Bag, s: ShipSpec): void {
  hullBody(b, s, 0.08);
  const deckY = s.free;
  bridgeHouse(b, -s.L / 2 + s.L * 0.1, deckY, s.B, 6, 'black', true, 0.8);
  b.box('steel', s.L * 0.05, deckY + 0.6, 0, s.L * 0.66, 1.2, 2.4);       // pipe run
  b.box('steel', s.L * 0.05, deckY + 2.0, -1.8, s.L * 0.66, 0.3, 1.0);    // catwalk
  b.box('steel', 0, deckY + 0.9, 0, 5, 1.8, s.B * 0.85);                  // manifold across the deck
  for (const sz of [-1, 1]) {
    b.post('white', 0, sz * s.B * 0.3, deckY, deckY + 6, 0.5, 0.4, 5, true);
    b.beam('white', [0, deckY + 6, sz * s.B * 0.3], [6, deckY + 9, sz * s.B * 0.36], 0.4);
  }
  for (const xx of [-0.22, 0.18, 0.32]) b.box('steel', s.L * xx, deckY + 0.5, 0, 3, 1, s.B * 0.6); // transverse pipe stands
}

/** A pure car and truck carrier: a tall box hull, white, the bridge across its blunt front, the stern ramp. */
export function carCarrier(b: Bag, s: ShipSpec, top: number): void {
  const out = hullOutline(s.L, s.B, 0.1, 0.02, 0.92);
  b.prism(s.hull, out, top * 0.32, top, false, false);
  b.prism('hull', out.map(([x, z]) => [x * 1.0008, z * 1.002] as V2), -1.6, top * 0.32, false, false); // the dark lower hull
  b.prism('steel', out, top - 0.05, top, true, false, false);
  b.prism('hullRed', out.map(([x, z]) => [x * 1.001, z * 1.003] as V2), -1.6, 0.35, false, false);
  b.box('windowLit', s.L / 2 - s.L * 0.1 + 0.2, top - 2.4, 0, 0.3, 1.4, s.B * 0.86);
  b.box('white', s.L / 2 - s.L * 0.14, top + 1.2, 0, 10, 2.4, s.B - 2);
  b.box('black', -s.L / 2 + 18, top + 2.5, 0, 6, 5, 6);
  for (let k = 0; k < 6; k++) b.box('hull', -s.L * 0.36 + k * s.L * 0.13, top * 0.5, s.B / 2 + 0.02, 7, 0.4, 0.2);
  b.beam('darkSteel', [-s.L / 2 - 1, top * 0.25, -s.B * 0.25], [-s.L / 2 - 22, 0.6, -s.B * 0.62], 7, 0.8); // quarter ramp down
}

/** A membrane LNG carrier: trunk deck over the four tanks, their domes, the long pipe run, accommodation aft. */
export function lngCarrier(b: Bag, s: ShipSpec): void {
  hullBody(b, s, 0.08);
  const deckY = s.free;
  bridgeHouse(b, -s.L / 2 + s.L * 0.09, deckY, s.B, 6, 'white', true, 0.8);
  const x0 = -s.L / 2 + s.L * 0.18, x1 = s.L / 2 - s.L * 0.12, n = 4, pitch = (x1 - x0) / n;
  b.box('white', (x0 + x1) / 2, deckY + 1.6, 0, x1 - x0, 3.2, s.B * 0.72);
  for (let k = 0; k < n; k++) {
    const x = x0 + pitch * (k + 0.5);
    b.post('white', x, 0, deckY + 3.2, deckY + 5.0, 2.2, 1.8, 6, true);
    b.box('steel', x + pitch * 0.5, deckY + 4.0, 0, 1.2, 1.6, s.B * 0.6);
  }
  b.box('steel', (x0 + x1) / 2, deckY + 3.8, s.B * 0.2, x1 - x0, 0.9, 1.6);
}

// ------------------------------------------------------------------------------------------------ the port context

/** The six container liveries of the palette and how common each is in a yard (Indian east coast mix, illustrated). */
export const BOX_COLOURS: MatName[] = ['boxRed', 'boxBlue', 'boxGreen', 'boxOrange', 'boxGrey', 'boxWhite'];
const BOX_WEIGHT = [0.23, 0.25, 0.12, 0.08, 0.17, 0.15];

/** Yaw about +y that turns a unit's +x towards (dx, dz). */
export const yawX = (dx: number, dz: number) => Math.atan2(-dz, dx);

export interface Block { s0: number; s1: number; d: number }
/** A height: a fixed model-frame y, or the ground at a point. */
export type Height = number | ((p: V2) => number);
const heightFn = (y: Height): ((p: V2) => number) => (typeof y === 'number' ? () => y : y);

/**
 * Everything one port model collects: static triangles (bag), instanced units, a seeded random source, and the sea
 * surface height in the model frame (world y = 0).
 */
export class Port {
  readonly bag = new Bag();
  readonly units = new Units();
  readonly R: () => number;
  constructor(readonly kit: Kit, readonly sea: number, seed: number, readonly glow = 0.3) {
    this.R = rng(seed);
    for (const c of BOX_COLOURS) {
      const b = new Bag();
      b.box(`${c}@${glow}`, 0, 1.295, 0, 12.19, 2.59, 2.44);
      this.units.define(`box:${c}`, b);
    }
  }
  /** One stack of n 40 ft containers standing on y, its length along yaw (see yawX). */
  stack(x: number, y: number, z: number, n: number, yaw: number) {
    if (n < 1) return;
    let r = this.R(), k = 0;
    while (k < BOX_WEIGHT.length - 1 && r > BOX_WEIGHT[k]) { r -= BOX_WEIGHT[k]; k++; }
    this.units.at(`box:${BOX_COLOURS[k]}`, x, y, z, yaw, 1, n, 1);
  }
  /** A run of side-by-side stacks of one height and colour, `len` metres long, as one box. */
  stackRun(x: number, y: number, z: number, n: number, yaw: number, len: number) {
    if (n < 1) return;
    let r = this.R(), k = 0;
    while (k < BOX_WEIGHT.length - 1 && r > BOX_WEIGHT[k]) { r -= BOX_WEIGHT[k]; k++; }
    this.units.at(`box:${BOX_COLOURS[k]}`, x, y, z, yaw, len / 12.19, n, 1);
  }
  /** Define a unit once (no-op when it exists). */
  unit(key: string, make: () => Bag, cast = true) { if (!this.units.has(key)) this.units.define(key, make(), cast); }
  triangles() { return this.bag.triangles() + this.units.triangles(); }
  build(group: THREE.Object3D) { this.bag.build(this.kit, group); this.units.build(this.kit, group); }

  /**
   * Container stacks in an RTG block parallel to a quay: 40 ft slots in the given rows (inland distances of the row
   * centres), split along the quay into segments of `bays` slots with cross roads between them. Slots must lie inside
   * the clip ring, at least `margin` from its edges, and pass `skip`. Each segment fills up from one end, so stacks
   * get lower towards its emptier end. Returns the segments drawn (d = the rows' mean inland distance).
   */
  yard(q: Quay, o: {
    s0: number; s1: number; rows: number[]; ground: (p: V2) => number; clip: V2[]; margin?: number;
    bays?: number; road?: number; fill?: number; maxTier?: number; skip?: (s: number, d: number) => boolean;
  }): Block[] {
    const bays = o.bays ?? 10, road = o.road ?? 14, fill = o.fill ?? 0.8, maxTier = o.maxTier ?? 5, margin = o.margin ?? 12;
    const bayP = 12.65, R = this.R;
    const yaw = yawX(q.u[0], q.u[1]);
    const dMid = o.rows.reduce((a, b) => a + b, 0) / Math.max(1, o.rows.length);
    const blocks: Block[] = [];
    for (let s = o.s0; s + bayP <= o.s1 + 1e-6; s += bays * bayP + road) {
      const segEnd = Math.min(o.s1, s + bays * bayP), n = Math.floor((segEnd - s) / bayP);
      if (n < 1) continue;
      let drawn = 0;
      // the block's fullness: high towards one end, so stacks step down towards the other
      const lean = R() < 0.5, busy = 0.85 + R() * 0.3;
      for (const dr of o.rows) {
        // a row is laid in single slots and pairs of one height and one line's colour (one box each)
        for (let b = 0; b < n;) {
          const k = Math.min(n - b, R() < 0.62 ? 1 : 2);
          const t = (b + k / 2) / n, grade = lean ? t : 1 - t;
          const sc = s + (b + k / 2) * bayP, p = quayP(q, sc, dr);
          const ok = inside(p, o.clip) && distToLine(p, o.clip) >= margin && !o.skip?.(sc, dr);
          if (ok && R() < fill * busy * (0.75 + 0.5 * grade)) {
            const hi = Math.max(1, Math.min(maxTier, Math.round(1 + R() * 1.6 + grade * (maxTier - 2.2))));
            this.stackRun(p[0], o.ground(p) - 0.15, p[1], hi, yaw, k * bayP - 0.46);
            drawn += k;
          }
          b += k;
        }
      }
      if (drawn > 8) blocks.push({ s0: s, s1: segEnd, d: dMid });
    }
    return blocks;
  }

  /**
   * Bollards along a quay edge, cell fenders on its face, and a raised coping strip, from s0 to s1. y is the deck
   * height, or a function giving the ground at a point (the coping then follows it in 40 m lengths).
   */
  quayEdge(q: Quay, s0: number, s1: number, y: Height, o: { bollard?: number; fender?: number; coping?: boolean } = {}) {
    const Y = heightFn(y);
    this.unit('bollard', bollard, false);
    this.unit('fender', () => fender(2.4), false);
    const yawF = yawZ(q.n[0], q.n[1]);
    const bs = o.bollard ?? 25, fs = o.fender ?? 0;
    for (let s = s0 + bs / 2; s < s1; s += bs) { const p = quayP(q, s, 1.1); this.units.at('bollard', p[0], Y(p) - 0.05, p[1]); }
    if (fs > 0) for (let s = s0 + fs / 2; s < s1; s += fs) { const p = quayP(q, s, 0); this.units.at('fender', p[0], Y(quayP(q, s, 1.5)), p[1], yawF); }
    if (o.coping !== false) {
      for (let s = s0; s < s1 - 0.5; s += 40) {
        const e = Math.min(s1, s + 40), a = quayP(q, s, 0.9), b = quayP(q, e, 0.9), yc = Y(quayP(q, (s + e) / 2, 1.5));
        this.bag.beam('concrete', [a[0], yc - 0.55, a[1]], [b[0], yc - 0.55, b[1]], 1.8, 1.4);
      }
    }
  }

  /** High-mast floodlights along a berth, `d` metres behind its face, every `step` metres. */
  mastsAlong(q: Quay, y: Height, d: number, step: number, h = 26) {
    const Y = heightFn(y);
    this.unit(`mast:${h}`, () => lightMast(h));
    for (let s = step / 2; s < q.len; s += step) { const p = quayP(q, s, d); this.units.at(`mast:${h}`, p[0], Y(p), p[1]); }
  }

  /** Crane rails along a quay: the waterside rail `edge` metres behind the face and the landside one a gauge further. */
  rails(q: Quay, s0: number, s1: number, y: Height, gauge: number, edge = 2.5) {
    const Y = heightFn(y);
    for (const d of [edge, edge + gauge]) {
      for (let s = s0; s < s1 - 0.5; s += 40) {
        const e = Math.min(s1, s + 40), a = quayP(q, s, d), b = quayP(q, e, d), yc = Y(quayP(q, (s + e) / 2, d));
        this.bag.beam('darkSteel', [a[0], yc + 0.05, a[1]], [b[0], yc + 0.05, b[1]], 0.5, 0.25);
      }
    }
  }

  /** A ship-to-shore crane standing on the quay at along-quay s, its boom out over the water. */
  sts(key: string, q: Quay, s: number, y: Height, spec: StsSpec) {
    this.unit(key, () => stsCrane(spec));
    const p = quayP(q, s, 2.5 + spec.gauge / 2);
    this.units.at(key, p[0], heightFn(y)(p) - 0.2, p[1], yawZ(q.n[0], q.n[1]));
  }

  /**
   * A ship lying alongside a quay, its centre at along-quay s, `gap` metres off the face, bow towards +u when fwd.
   * make() draws it in the ship frame (+x to the bow, y = 0 at the waterline); container stacks go through stack.
   */
  shipAt(q: Quay, s: number, B: number, fwd: boolean, make: (b: Bag, stack: (x: number, y: number, z: number, n: number, yaw: number) => void) => void, gap = 2.5) {
    const c = quayP(q, s, -(gap + B / 2));
    const hx = fwd ? q.u[0] : -q.u[0], hz = fwd ? q.u[1] : -q.u[1];
    const yaw = yawX(hx, hz);
    const m = new THREE.Matrix4().makeTranslation(c[0], this.sea, c[1]).multiply(new THREE.Matrix4().makeRotationY(yaw));
    const v = new THREE.Vector3();
    const stack = (x: number, y: number, z: number, n: number, yy: number) => {
      v.set(x, y, z).applyMatrix4(m);
      this.stack(v.x, v.y, v.z, n, yaw + yy);
    };
    this.bag.with(m, () => make(this.bag, stack));
  }

  /** A ship at an arbitrary model-frame position (x, z) heading along (hx, hz). */
  shipFree(x: number, z: number, hx: number, hz: number, make: (b: Bag, stack: (x: number, y: number, z: number, n: number, yaw: number) => void) => void) {
    const yaw = yawX(hx, hz);
    const m = new THREE.Matrix4().makeTranslation(x, this.sea, z).multiply(new THREE.Matrix4().makeRotationY(yaw));
    const v = new THREE.Vector3();
    const stack = (sx: number, sy: number, sz: number, n: number, yy: number) => { v.set(sx, sy, sz).applyMatrix4(m); this.stack(v.x, v.y, v.z, n, yaw + yy); };
    this.bag.with(m, () => make(this.bag, stack));
  }

  /**
   * A rubble-mound breakwater swept along its centreline: a concrete crest road between a lee slope of rock and a
   * seaward slope of concrete armour, and a round head at the far end. `half` is the mapped half width at the
   * waterline; side +1 puts the seaward face on the left of the axis direction (axis[i] to axis[i + 1]), -1 on the right.
   * unit.rows are lateral fractions of the seaward slope (0 at the armour crest, 1 at the waterline) for armour units.
   */
  mound(axis: V2[], half: number[], o: {
    side: 1 | -1; crest: number; road?: number; armourTop?: number; rock?: MKey; armour?: MKey;
    unit?: { key: string; make: () => Bag; rows: number[]; spacing: number; lee?: boolean };
    roundhead?: boolean;
  }) {
    const n = axis.length;
    if (n < 2) return;
    const sea = this.sea, toe = sea - 2.5, road = o.road ?? 4.5, crest = o.crest, aTop = o.armourTop ?? crest + 1.2;
    const rock: MKey = o.rock ?? 'darkGranite', arm: MKey = o.armour ?? 'concrete', s = o.side;
    const sorted = [...half].sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)] || 14;
    // lateral unit normals (left of the direction), smoothed over neighbours
    const nrm: V2[] = axis.map((_, i) => {
      const a = axis[Math.max(0, i - 2)], b = axis[Math.min(n - 1, i + 2)];
      const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
      return [-dz / l, dx / l];
    });
    // the ends of a mapped strip pinch to a point: keep the typical width there
    const W = half.map((h, i) => clamp(i < 3 || i > n - 4 ? Math.max(h, med) : h, road + 6, 30));
    // profile across the axis, lee toe -> lee crest -> seaward road edge -> armour crest -> seaward toe
    const prof = (i: number): [number, number][] => {
      const w = W[i] + 2.5;
      return [[-s * w, toe], [-s * road, crest], [s * (road - 0.6), crest], [s * (road + 0.6), aTop], [s * w, toe]];
    };
    const mats: MKey[] = [rock, 'concrete', arm, arm];
    const P = (i: number, d: number, y: number): V3 => [axis[i][0] + nrm[i][0] * d, y, axis[i][1] + nrm[i][1] * d];
    for (let i = 0; i + 1 < n; i++) {
      const p0 = prof(i), p1 = prof(i + 1);
      const mid: V2 = [(nrm[i][0] + nrm[i + 1][0]) / 2, (nrm[i][1] + nrm[i + 1][1]) / 2];
      for (let k = 0; k + 1 < p0.length; k++) {
        const dd = p0[k + 1][0] - p0[k][0], dy = p0[k + 1][1] - p0[k][1];
        // the profile runs from the lee side to the seaward side, so its outward normal is s * (-dy, dd) in (d, y)
        const od = s * -dy, oy = s * dd;
        const hint: V3 = [mid[0] * od, oy * s, mid[1] * od];
        this.bag.quad(mats[k], P(i, p0[k][0], p0[k][1]), P(i, p0[k + 1][0], p0[k + 1][1]), P(i + 1, p1[k + 1][0], p1[k + 1][1]),
          P(i + 1, p1[k][0], p1[k][1]), [hint[0], Math.abs(hint[1]) + 0.2, hint[2]]);
      }
    }
    // the round head: the seaward half of the end profile turned through half a circle, through the forward direction
    const head = axis[n - 1], last = n - 1;
    const fwd: V2 = [axis[last][0] - axis[last - 1][0], axis[last][1] - axis[last - 1][1]];
    const sea0: V2 = [nrm[last][0] * s, nrm[last][1] * s];
    const turn = Math.sign(sea0[0] * fwd[1] - sea0[1] * fwd[0]) || 1;
    const a0 = Math.atan2(sea0[1], sea0[0]);
    const hp: [number, number][] = [[road - 0.6, crest], [road + 0.6, aTop], [W[last] + 2.5, toe]];
    if (o.roundhead !== false) {
      const seg = 8;
      const at = (r: number, y: number, a: number): V3 => [head[0] + Math.cos(a) * r, y, head[1] + Math.sin(a) * r];
      for (let j = 0; j < seg; j++) {
        const ja = a0 + (turn * Math.PI * j) / seg, jb = a0 + (turn * Math.PI * (j + 1)) / seg, am = (ja + jb) / 2;
        for (let k = 0; k + 1 < hp.length; k++) {
          this.bag.quad(arm, at(hp[k][0], hp[k][1], ja), at(hp[k + 1][0], hp[k + 1][1], ja), at(hp[k + 1][0], hp[k + 1][1], jb), at(hp[k][0], hp[k][1], jb),
            [Math.cos(am), 0.7, Math.sin(am)]);
        }
        this.bag.triF('concrete', [head[0], crest, head[1]], at(hp[0][0], crest, ja), at(hp[0][0], crest, jb), [0, 1, 0]);
      }
    }
    // armour units in rows on the seaward slope, and round the head
    if (o.unit) {
      const u = o.unit, R = this.R;
      this.unit(u.key, u.make);
      const L = polyLength(axis), q = new THREE.Quaternion(), ax = new THREE.Vector3();
      const place = (x: number, y: number, z: number, sc: number) => {
        ax.set(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
        q.setFromAxisAngle(ax, R() * Math.PI * 2);
        this.units.atQ(u.key, x, y, z, q, sc);
      };
      for (const f of u.rows) {
        for (let d = u.spacing * (0.3 + R() * 0.4); d < L; d += u.spacing * (0.85 + R() * 0.3)) {
          const { p, t } = along(axis, d);
          const w = W[Math.min(n - 1, Math.round((d / L) * (n - 1)))];
          for (const sd of u.lee ? [s, -s] : [s]) {
            const lat = road + 0.6 + (w + 1.5 - road - 0.6) * f, y = lerp(aTop, sea, f) + 0.5;
            place(p[0] - t[1] * sd * lat + (R() - 0.5) * 1.0, y + (R() - 0.5) * 0.5, p[1] + t[0] * sd * lat + (R() - 0.5) * 1.0, 0.85 + R() * 0.3);
          }
        }
        if (o.roundhead !== false) {
          const r = road + 0.6 + (W[last] + 1.5 - road - 0.6) * f, y = lerp(aTop, sea, f) + 0.5;
          const cnt = Math.max(6, Math.round((Math.PI * r) / u.spacing));
          for (let j = 1; j < cnt; j++) {
            const a = a0 + (turn * Math.PI * j) / cnt;
            place(head[0] + Math.cos(a) * r, y, head[1] + Math.sin(a) * r, 0.9 + R() * 0.25);
          }
        }
      }
    }
  }

  /** A pile-supported deck over the water: slab on a mapped outline at deck top y, piles round its edge and through it. */
  deck(ring: V2[], y: number, o: { thick?: number; pile?: number; mat?: MKey } = {}) {
    if (ring.length < 3) return;
    const th = o.thick ?? 1.6, step = o.pile ?? 9;
    this.bag.prism(o.mat ?? 'concrete@0.22', ring, y - th, y, true, true);
    this.unit('pile', () => { const b = new Bag(); b.post('darkConcrete', 0, 0, -1, 0, 0.6, 0.6, 4, false); return b; }, false);
    const depth = y - th - (this.sea - 3);
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = Math.max(1, Math.round(l / step));
      for (let j = 0; j < k; j++) {
        const t = j / k, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
        // set the piles in by a metre so they stand under the slab edge
        const c = centroid(ring), dl = Math.hypot(c[0] - x, c[1] - z) || 1;
        this.units.at('pile', x + ((c[0] - x) / dl) * 1.0, y - th, z + ((c[1] - z) / dl) * 1.0, 0, 1, depth, 1);
      }
    }
  }

  /** A pipe trestle on pile bents along a line: a rack of pipes at height y, the bents every `step` metres. */
  trestle(line: V2[], y: number, o: { width?: number; pipes?: number; step?: number } = {}) {
    const w = o.width ?? 6, np = o.pipes ?? 4, step = o.step ?? 22;
    this.unit(`headstock:${w}`, () => { const b = new Bag(); b.box('darkConcrete', 0, -0.6, 0, w, 1.2, 1.4); return b; });
    this.unit('pile', () => { const b = new Bag(); b.post('darkConcrete', 0, 0, -1, 0, 0.6, 0.6, 4, false); return b; }, false);
    const depth = y - 1.2 - (this.sea - 3);
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.5) continue;
      const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, sx = -uz, sz = ux;
      const k = Math.max(1, Math.round(l / step));
      for (let j = i === 0 ? 0 : 1; j <= k; j++) {
        const t = j / k, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
        this.units.at(`headstock:${w}`, x, y, z, yawX(sx, sz));
        for (const sd of [-1, 1]) this.units.at('pile', x + sx * sd * (w / 2 - 0.6), y - 1.2, z + sz * sd * (w / 2 - 0.6), 0, 1, depth, 1);
      }
      for (let p = 0; p < np; p++) {
        const off = (p - (np - 1) / 2) * ((w - 1.2) / Math.max(1, np - 1));
        const r = p % 2 ? 0.4 : 0.55;
        this.bag.tube(p % 3 === 1 ? 'terracotta' : 'steel', [a[0] + sx * off, y + r, a[1] + sz * off], [b[0] + sx * off, y + r, b[1] + sz * off], r, 5);
      }
    }
  }

  /** A steel catwalk along a line at deck height y. */
  catwalk(line: V2[], y: number, w = 1.6) {
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1];
      this.bag.beam('steel', [a[0], y - 0.6, a[1]], [b[0], y - 0.6, b[1]], w, 1.2);
    }
  }

  /**
   * A covered conveyor gallery along a line, its centre at height y, w wide and h deep, on A-frame trestles every
   * `step` metres down to ground(p).
   */
  conveyor(line: V2[], y: number, ground: (p: V2) => number, step = 30, mat: MKey = 'cladding', w = 3.6, h = 3.0) {
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.5) continue;
      this.bag.beam(mat, [a[0], y, a[1]], [b[0], y, b[1]], w, h);
      const k = Math.max(1, Math.round(l / step));
      const sx = -(b[1] - a[1]) / l, sz = (b[0] - a[0]) / l, foot = w / 2 + 1.4, head = w / 2 - 0.2;
      for (let j = 0; j <= k; j++) {
        const t = j / k, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, g = ground([x, z]);
        if (y - h / 2 - g < 1) continue;
        for (const sd of [-1, 1]) this.bag.beam('steel', [x + sx * sd * foot, g - 0.5, z + sz * sd * foot], [x + sx * sd * head, y - h / 2, z + sz * sd * head], 0.5);
      }
    }
  }
}

export function centroid(r: V2[]): V2 {
  let x = 0, z = 0;
  for (const p of r) { x += p[0]; z += p[1]; }
  return [x / Math.max(1, r.length), z / Math.max(1, r.length)];
}

/** The ring edge (at least minLen long) whose outward normal passes the test, nearest to `near`, as a quay. */
export function quayFacing(ring: V2[], test: (n: V2) => boolean, minLen: number, near: V2): Quay | null {
  const s = Math.sign(area(ring)) || 1;
  let best: Quay | null = null, bd = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < minLen) continue;
    const u: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const n: V2 = s > 0 ? [u[1], -u[0]] : [-u[1], u[0]];
    if (!test(n)) continue;
    const d = Math.hypot((a[0] + b[0]) / 2 - near[0], (a[1] + b[1]) / 2 - near[1]);
    if (d < bd) { bd = d; best = { a, b, u, n, len }; }
  }
  return best;
}

/** Centre, long-axis unit vector, its left normal and the length of a small outline (a pier). */
export function longAxis(r: V2[]): { c: V2; u: V2; n: V2; len: number } {
  let best = 0, u: V2 = [1, 0];
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const d = Math.hypot(r[j][0] - r[i][0], r[j][1] - r[i][1]);
    if (d > best) { best = d; u = [(r[j][0] - r[i][0]) / d, (r[j][1] - r[i][1]) / d]; }
  }
  return { c: centroid(r), u, n: [-u[1], u[0]], len: best };
}

/**
 * The berthing face of a mapped jetty outline on the side `toward` points to: a quay along the jetty's long axis at the
 * outline's outermost extent on that side, running the jetty's full length.
 */
export function jettyFace(r: V2[], toward: V2): Quay {
  const ax = longAxis(r);
  const n: V2 = ax.n[0] * toward[0] + ax.n[1] * toward[1] >= 0 ? ax.n : [-ax.n[0], -ax.n[1]];
  let off = -Infinity, s0 = Infinity, s1 = -Infinity;
  for (const p of r) {
    const dx = p[0] - ax.c[0], dz = p[1] - ax.c[1];
    off = Math.max(off, dx * n[0] + dz * n[1]);
    const s = dx * ax.u[0] + dz * ax.u[1];
    s0 = Math.min(s0, s); s1 = Math.max(s1, s);
  }
  const a: V2 = [ax.c[0] + n[0] * off + ax.u[0] * s0, ax.c[1] + n[1] * off + ax.u[1] * s0];
  const b: V2 = [ax.c[0] + n[0] * off + ax.u[0] * s1, ax.c[1] + n[1] * off + ax.u[1] * s1];
  return { a, b, u: ax.u, n, len: s1 - s0 };
}

/** The ring vertex farthest from p. */
export function farthestFrom(r: V2[], p: V2): V2 {
  let best = r[0], bd = -1;
  for (const v of r) { const d = Math.hypot(v[0] - p[0], v[1] - p[1]); if (d > bd) { bd = d; best = v; } }
  return best;
}

/** The side of a breakwater axis away from `harbour` (a point inside the harbour): +1 left, -1 right. */
export function seaSideOf(axis: V2[], harbour: V2): 1 | -1 {
  let acc = 0;
  for (let i = 0; i + 1 < axis.length; i++) {
    const a = axis[i], b = axis[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    acc += (-dz / l) * (harbour[0] - a[0]) + (dx / l) * (harbour[1] - a[1]);
  }
  return acc > 0 ? -1 : 1;
}

/**
 * A harbour mobile crane (Liebherr LHM type): four-outrigger portal, slewing tower with the cab, machinery house and
 * counterweight, and a long lattice jib raised over the water (frame: +z towards the water, y up from the quay).
 */
export function mobileHarbourCrane(frame: MKey = 'paintYellow'): Bag {
  const b = new Bag();
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) b.beam('darkSteel', [0, 3.2, 0], [sx * 7.5, 0.4, sz * 7.5], 1.2, 1.0);
  b.box(frame, 0, 2.6, 0, 9, 3.4, 9);
  b.box('darkSteel', 0, 0.6, 0, 6, 1.2, 14);         // the undercarriage with its axles
  b.post(frame, 0, 0, 4.3, 26, 1.5, 1.2, 6, true);    // tower
  b.box(frame, 0, 7.5, -4.5, 6.5, 5.5, 9);            // machinery house and counterweight
  b.box('glass', 1.8, 24, 1.6, 2.4, 2.6, 2.6);        // tower cab
  b.beam(frame, [0, 21, 1.5], [0, 44, 30], 1.6, 1.6); // the jib, raised
  b.beam('darkSteel', [0, 27, 0], [0, 43, 29], 0.3);  // hoist rope to the jib head
  b.box('darkSteel', 0, 20, 30, 2.2, 2.0, 2.2);       // the grab under the jib head
  b.box('aviationRed', 0, 45, 30.5, 0.6, 0.6, 0.6);
  return b;
}

/**
 * A thin strip traced by a coastline (a breakwater drawn as land): the part of an open line that runs out to a tip and
 * back. The tip is the vertex nearest `hint` when one is given, else the sharpest hairpin (the vertex whose points
 * `reach` metres before and after it along the line lie closest together). From the tip each side is followed while
 * it stays within `maxGap` metres of the other side; the result runs from the shore end of one side round the tip to
 * the shore end of the other (null when the line has no such strip).
 */
export function hairpinStrip(line: V2[], hint?: V2, reach = 150, maxGap = 70): V2[] | null {
  const n = line.length;
  if (n < 5) return null;
  const cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  let tip = -1;
  if (hint) {
    let bd = Infinity;
    for (let i = 0; i < n; i++) { const d = Math.hypot(line[i][0] - hint[0], line[i][1] - hint[1]); if (d < bd) { bd = d; tip = i; } }
    if (bd > 400) return null;
  } else {
    let best = Infinity;
    for (let i = 1; i + 1 < n; i++) {
      if (cum[i] < reach || cum[n - 1] - cum[i] < reach) continue;
      const a = along(line, cum[i] - reach).p, b = along(line, cum[i] + reach).p, sep = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (sep < best) { best = sep; tip = i; }
    }
    if (tip < 0 || best > reach * 0.35) return null;
  }
  const distTo = (p: V2, i0: number, i1: number) => {
    let best = Infinity;
    for (let i = i0; i < i1; i++) best = Math.min(best, segDist(p, line[i], line[i + 1]).d);
    return best;
  };
  let a = tip, b = tip;
  while (a > 0 && distTo(line[a - 1], tip, n - 1) < maxGap) a--;
  while (b < n - 1 && distTo(line[b + 1], 0, tip) < maxGap) b++;
  return b - a >= 4 ? line.slice(a, b + 1) : null;
}

/** The segment of a polyline (at least minLen long) nearest to p, as its two end points (null when none is long enough). */
export function segmentNear(line: V2[], p: V2, minLen: number): [V2, V2] | null {
  let best: [V2, V2] | null = null, bd = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < minLen) continue;
    const d = segDist(p, a, b).d;
    if (d < bd) { bd = d; best = [a, b]; }
  }
  return best;
}
