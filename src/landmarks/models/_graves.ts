// Shared parts for batch F6a (the Dutch cemetery and Fort Geldria at Pulicat, the Madras War Cemetery and the Rail
// Museum at ICF). Never loaded as a landmark.
//
//   wallRuns(ring, gaps)          the open runs of a closed outline once gaps (gates) are cut out of it
//   ringWall(P, ring, gy, o)      a wall along a closed outline that follows the ground, with gaps, coping and piers
//   Local                         a small local frame (x along a wall, z out of it, y up) to build gates and fronts in
//   Clumps                        instanced scrub, shrub and hedge clumps (low-poly lumps) with seeded tints
//   Spires                        instanced mast trees (Polyalthia longifolia): tall, narrow, drooping cones
//   alongLine(line, s)            point and unit tangent at distance s along a polyline; lineLength(line)
//   inRing(p, ring), ringGap(p, rings)   point in polygon, and the distance from a point to the nearest outline
import * as THREE from 'three';
import type { Kit, MatName } from '../kit';
import type { Landmark } from '../../data/types';
import { Parts, rng, type V2 } from './_towers';
import { groundWall } from './_classical';

// ------------------------------------------------------------------------------------------- outlines

export interface Gap { p: V2; w: number }

/** Distance along a closed ring to the point nearest p, with the ring's total length. */
function ringParam(ring: V2[], p: V2): { s: number; L: number } {
  let acc = 0, best = Infinity, bs = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez);
    if (L < 1e-6) continue;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / (L * L)));
    const d = Math.hypot(a[0] + ex * t - p[0], a[1] + ez * t - p[1]);
    if (d < best) { best = d; bs = acc + t * L; }
    acc += L;
  }
  return { s: bs, L: acc };
}

/** The point at distance s along a closed ring. */
function ringAt(ring: V2[], s: number): V2 {
  let acc = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (s <= acc + L || i === ring.length - 1) { const t = L > 0 ? (s - acc) / L : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    acc += L;
  }
  return ring[0];
}

/** The open runs of a closed ring once each gap (centred at the ring point nearest p, w wide) is cut out. */
export function wallRuns(ring: V2[], gaps: Gap[]): V2[][] {
  if (ring.length < 3) return [];
  const L = ringParam(ring, ring[0]).L;
  if (!gaps.length) return [[...ring, ring[0]]];
  const cuts = gaps.map((g) => { const s = ringParam(ring, g.p).s; return [s - g.w / 2, s + g.w / 2] as [number, number]; }).sort((a, b) => a[0] - b[0]);
  // corner distances along the ring
  const cs: number[] = [];
  let acc = 0;
  for (let i = 0; i < ring.length; i++) { cs.push(acc); const a = ring[i], b = ring[(i + 1) % ring.length]; acc += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const runs: V2[][] = [];
  for (let k = 0; k < cuts.length; k++) {
    let s0 = cuts[k][1], s1 = cuts[(k + 1) % cuts.length][0];
    if (k === cuts.length - 1) s1 += L;
    if (s1 - s0 < 0.3) continue;
    const run: V2[] = [ringAt(ring, ((s0 % L) + L) % L)];
    for (let lap = 0; lap < 2; lap++) for (const c of cs) { const cc = c + lap * L; if (cc > s0 && cc < s1) run.push(ringAt(ring, cc - lap * L)); }
    run.push(ringAt(ring, ((s1 % L) + L) % L));
    runs.push(run);
  }
  return runs;
}

/**
 * A wall along a closed outline that follows the ground (one sloped slab per piece of at most `step` metres), h tall
 * and t thick, with a coping, gaps cut out for gates, and optional piers every `pier` metres along each run.
 */
export function ringWall(P: Parts, ring: V2[], gy: (x: number, z: number) => number,
  o: { h: number; t: number; mat: MatName; cop?: MatName; gaps?: Gap[]; step?: number; sink?: number; pier?: number; pierMat?: MatName; pierW?: number; pierH?: number }) {
  const runs = wallRuns(ring, o.gaps ?? []);
  for (const run of runs) {
    groundWall(P, o.mat, run, gy, { h: o.h, t: o.t, cop: o.cop, step: o.step ?? 4, sink: o.sink ?? 0.8 });
    if (!o.pier) continue;
    const pw = o.pierW ?? o.t + 0.2, ph = o.pierH ?? o.h + 0.2, total = lineLength(run);
    const n = Math.max(1, Math.round(total / o.pier));
    for (let k = 0; k <= n; k++) {
      const { p, t } = alongLine(run, (total * k) / n);
      const ang = -Math.atan2(t[1], t[0]), y = gy(p[0], p[1]);
      P.add(o.pierMat ?? o.mat, new THREE.BoxGeometry(pw, ph + 0.8, pw).translate(0, (ph - 0.8) / 2, 0).rotateY(ang).translate(p[0], y, p[1]));
    }
  }
}

/**
 * A local frame on the ground: x along u (a unit vector in the model's x-z plane), z along the normal n (out of a wall),
 * y up, with its origin at (p, y0). Geometry built in it is turned and moved into the model frame by place().
 */
export class Local {
  readonly m: THREE.Matrix4;
  constructor(readonly p: V2, readonly y0: number, readonly u: V2, readonly n: V2) {
    this.m = new THREE.Matrix4().makeBasis(new THREE.Vector3(u[0], 0, u[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0], 0, n[1]))
      .setPosition(p[0], y0, p[1]);
  }
  /** move a geometry built in this frame into the model frame */
  place(g: THREE.BufferGeometry): THREE.BufferGeometry {
    // a left-handed basis (u, up, n) would turn the faces inside out: mirror the winding when needed
    const det = this.m.determinant();
    g.applyMatrix4(this.m);
    if (det < 0) {
      const ng = g.index ? g.toNonIndexed() : g;
      const p = ng.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i += 3) {
        const x = p.getX(i + 1), y = p.getY(i + 1), z = p.getZ(i + 1);
        p.setXYZ(i + 1, p.getX(i + 2), p.getY(i + 2), p.getZ(i + 2));
        p.setXYZ(i + 2, x, y, z);
      }
      ng.deleteAttribute('normal');
      ng.computeVertexNormals();
      return ng;
    }
    return g;
  }
  /** a box from (x0, y0, z0) to (x1, y1, z1) in this frame */
  box(P: Parts, mat: MatName, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) {
    const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    P.add(mat, this.place(g));
  }
  /** any geometry in this frame */
  add(P: Parts, mat: MatName, g: THREE.BufferGeometry) { P.add(mat, this.place(g)); }
  /** a model-frame point from local (x, z) */
  at(x: number, z: number): V2 { return [this.p[0] + this.u[0] * x + this.n[0] * z, this.p[1] + this.u[1] * x + this.n[1] * z]; }
}

// ------------------------------------------------------------------------------------------- planting

/** Tint a hex colour relative to a base material colour (instance colours multiply the material). */
function tint(hex: number, base: number, k = 1): THREE.Color {
  const a = new THREE.Color(hex), b = new THREE.Color(base);
  return new THREE.Color((a.r / b.r) * k, (a.g / b.g) * k, (a.b / b.b) * k);
}
const GRASS = 0x6fa34f;

/** Instanced low-poly clumps (scrub, shrubs, flower beds, creeper canopies) on the kit's grass material, tinted. */
export class Clumps {
  private items: { m: THREE.Matrix4; c: THREE.Color }[] = [];
  private rand: () => number;
  constructor(readonly kit: Kit, seed = 5, readonly palette = [0x4f6f35, 0x5c7a3a, 0x6b8243, 0x46663a, 0x7a8a4a]) { this.rand = rng(seed); }
  get count() { return this.items.length; }
  /** a clump centred at (x, y, z), r across and h tall (its foot sunk a little), hue index or random */
  add(x: number, y: number, z: number, r: number, h: number, hue?: number | number[]): this {
    const R = this.rand;
    const col = Array.isArray(hue) ? hue[Math.floor(R() * hue.length)] : hue !== undefined ? hue : this.palette[Math.floor(R() * this.palette.length)];
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * Math.PI * 2);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y + h * 0.42, z), q, new THREE.Vector3(r * (0.9 + R() * 0.2), h * 0.6, r * (0.9 + R() * 0.2)));
    this.items.push({ m, c: tint(col, GRASS, 0.9 + R() * 0.2) });
    return this;
  }
  build(group: THREE.Group, name = 'clump') {
    if (!this.items.length) return;
    const g = new THREE.IcosahedronGeometry(1, 0);
    const mesh = new THREE.InstancedMesh(g.index ? g.toNonIndexed() : g, this.kit.mat('grass'), this.items.length);
    this.items.forEach((it, i) => { mesh.setMatrixAt(i, it.m); mesh.setColorAt(i, it.c); });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = `inst:${name}`;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
}

/** Instanced mast trees (Polyalthia longifolia, the "Ashoka" of Indian gardens): a slim trunk in a narrow drooping cone. */
export class Spires {
  private items: { m: THREE.Matrix4; c: THREE.Color }[] = [];
  private rand: () => number;
  constructor(readonly kit: Kit, readonly lm: Landmark, seed = 9) { this.rand = rng(seed); }
  get count() { return this.items.length; }
  add(x: number, z: number, h = 11, r = 1.6): this {
    const R = this.rand, y = this.kit.groundAt(this.lm, x, z), H = h * (0.88 + R() * 0.24), rr = r * (0.85 + R() * 0.3);
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * Math.PI);
    this.items.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(x, y - 0.3, z), q, new THREE.Vector3(rr, H, rr)),
      c: tint([0x2f5a2e, 0x355f30, 0x2c5229][Math.floor(R() * 3)], GRASS, 0.92 + R() * 0.16) });
    return this;
  }
  build(group: THREE.Group) {
    if (!this.items.length) return;
    // unit tree 1 tall, radius 1: the crown hangs from the top to a skirt near the ground
    const prof: [number, number][] = [[0.001, 0.04], [0.85, 0.08], [0.95, 0.2], [0.72, 0.45], [0.42, 0.72], [0.16, 0.92], [0.001, 1.0]];
    const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 6);
    const crown = g.toNonIndexed();
    crown.computeVertexNormals();
    const mesh = new THREE.InstancedMesh(crown, this.kit.mat('grass'), this.items.length);
    this.items.forEach((it, i) => { mesh.setMatrixAt(i, it.m); mesh.setColorAt(i, it.c); });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = 'inst:mastTree';
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
    group.add(mesh);
  }
}

// ------------------------------------------------------------------------------------------- lines and tests

export function lineLength(line: V2[]): number {
  let L = 0;
  for (let i = 0; i + 1 < line.length; i++) L += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
  return L;
}

/** Point and unit tangent at distance s along a polyline (clamped to its ends). */
export function alongLine(line: V2[], s: number): { p: V2; t: V2 } {
  let left = Math.max(0, s);
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-6) continue;
    if (left <= L || i === line.length - 2) {
      const f = Math.min(1, left / L);
      return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], t: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] };
    }
    left -= L;
  }
  return { p: line[0] ?? [0, 0], t: [1, 0] };
}

/** Is p inside the polygon (even-odd)? */
export function inRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** Distance from p to the edges of a closed outline (inside or out). */
export function edgeDist(p: V2, ring: V2[]): number {
  let best = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / L2));
    best = Math.min(best, Math.hypot(a[0] + ex * t - p[0], a[1] + ez * t - p[1]));
  }
  return best;
}

/** Distance from p to the nearest of the outlines (0 inside one). */
export function ringGap(p: V2, rings: V2[][]): number {
  let best = Infinity;
  for (const r of rings) {
    if (r.length >= 3 && inRing(p, r)) return 0;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / L2));
      best = Math.min(best, Math.hypot(a[0] + ex * t - p[0], a[1] + ez * t - p[1]));
    }
  }
  return best;
}
