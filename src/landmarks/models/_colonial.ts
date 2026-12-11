// Shared parts for batch F5, the heritage buildings: Dare House, the Victoria Technical Institute, the Police Museum,
// Brodie Castle, Rajaji Hall and Kalaivanar Arangam. Built on _modern.ts and _stores.ts (read their headers) and on the
// _heritage.ts plan helpers. Never loaded as a landmark.
//
// THE CONTEXT
//   const C = new Colonial(kit, lm, seed);   C.S the Shop (real-text signs, S.dir compass), C.M its Modern context
//   C.P   a Parts collector that draws into C.M.G, so every _heritage helper (walls, band, parapet, roof, openings,
//         pilasters) works and can share floodlit materials with the Modern parts
//   C.L   the same, but every palette colour drawn through it is the floodlit copy kit.lit(name, C.litK) (a facade
//         washed by floodlights at night); glowing palette colours ('windowLit', 'lamp') pass through unchanged
//   C.T   free triangles (Tris) flushed into C.P
//   C.build(group)   flush everything;   return { group, animate: C.M.animate, notes }
//
// PARTS
//   colKeys(M, shaft, trim, sides) and column(M, k, x, y0, z, h, r)   an instanced Tuscan column (square plinth, torus,
//                                      tapered shaft, necking, echinus, abacus): 60 triangles, two materials
//   pierced(M, mat, e, u0, u1, y0, y1, t, holes, off)   a wall plate on an edge with round or flat headed holes cut
//                                      through it (arcades, verandah screens, gateways), reveals included
//   archRing(M, mat, e, u, y, w, h, band, off)   a moulded arch ring (archivolt) standing proud of a wall
//   pediment(M, e, u, w, y, rise, o)   a triangular pediment with raking and level cornices on an edge
//   vehicle(M, kind, x, y, z, yaw, mat)   a car, a van or a speedboat on a trailer (museum exhibits), boxes only
//   halfPlane(ring, p, n)              a ring clipped to the side of the line through p that n points to
//   fillet(a, v, b, T, n)              arc points rounding the corner a-v-b with tangent length T
//   lathe8(prof, sides)                a flat-shaded lathe (finials, urns, globes)
//
// Units are metres, +y up, the model frame of kit.ts; heights relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { type Edge, type MKey, type V2, type V3, Modern, at, ringEdges } from './_modern';
import { Shop } from './_stores';
import { Parts, archShape, flat } from './_towers';
import { Tris } from './_saracenic';

export type { Edge, MKey, V2, V3 };
export { at, ringEdges };

/** A Parts collector that draws into a Modern context's triangle soup, optionally through floodlit copies. */
class GeoParts extends Parts {
  constructor(kit: Kit, private M: Modern, private k = 0) { super(kit); }
  add(mat: MatName, ...geos: THREE.BufferGeometry[]): this {
    const key: MKey = this.k > 0 && !GLOWING.has(mat) ? (`${mat}@${this.k}` as MKey) : mat;
    for (const g of geos) { this.M.G.add(key, g); g.dispose(); }
    return this;
  }
}
const GLOWING = new Set<string>(['lamp', 'windowLit', 'floodlight', 'clockFace', 'sign', 'aviationRed', 'lampGreen', 'lampBlue', 'beam']);

export class Colonial {
  readonly S: Shop;
  readonly M: Modern;
  readonly P: Parts;
  readonly L: Parts;
  readonly T: Tris;
  constructor(readonly kit: Kit, readonly lm: Landmark, seed = 5, readonly litK = 0.35) {
    this.S = new Shop(kit, lm, seed);
    this.M = this.S.M;
    this.P = new GeoParts(kit, this.M);
    this.L = new GeoParts(kit, this.M, litK);
    this.T = new Tris();
  }
  /** a compass point or bearing as a unit model-frame direction */
  dir(c: Parameters<Shop['dir']>[0]): V2 { return this.S.dir(c); }
  g(x: number, z: number): number { return this.kit.groundAt(this.lm, x, z); }
  build(group: THREE.Group) {
    this.T.flush(this.P);
    this.S.build(group);
  }
}

// ================================================================================================== columns

function cylY(r0: number, r1: number, y0: number, y1: number, sides: number, open = true): THREE.BufferGeometry {
  return flat(new THREE.CylinderGeometry(r1, r0, y1 - y0, sides, 1, open, Math.PI / sides).translate(0, (y0 + y1) / 2, 0));
}
function boxY(half: number, y0: number, y1: number): THREE.BufferGeometry {
  return new THREE.BoxGeometry(half * 2, y1 - y0, half * 2).translate(0, (y0 + y1) / 2, 0).toNonIndexed();
}
function mergeGeo(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const g of gs) {
    const n = g.index ? g.toNonIndexed() : g;
    const a = n.getAttribute('position');
    for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i));
    if (n !== g) n.dispose();
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}

export interface ColKeys { s: string; t: string }
/**
 * Register a unit Tuscan column (radius 1 at the foot of the shaft, 1 tall to the top of the abacus) in two materials:
 * the shaft and the trims (plinth, torus, necking, echinus, abacus).
 */
export function colKeys(M: Modern, shaft: MKey, trim: MKey, sides = 8): ColKeys {
  const s = M.custom(`col5shaft${sides}`, shaft, () => cylY(1.0, 0.84, 0.075, 0.885, sides));
  const t = M.custom(`col5trim${sides}`, trim, () => mergeGeo([
    boxY(1.32, 0, 0.045), cylY(1.22, 1.08, 0.045, 0.075, sides), cylY(0.93, 0.93, 0.87, 0.89, sides),
    cylY(0.9, 1.22, 0.89, 0.945, sides), boxY(1.3, 0.945, 1.0),
  ]));
  return { s, t };
}
/** A column h tall (to the top of its abacus) with shaft radius r standing at (x, y0, z). */
export function column(M: Modern, k: ColKeys, x: number, y0: number, z: number, h: number, r: number) {
  M.put(k.s, x, y0, z, 0, r, h, r);
  M.put(k.t, x, y0, z, 0, r, h, r);
}

// ================================================================================================== walls with holes

export interface Hole {
  /** centre along the edge, sill height, width and height to the crown */
  u: number; y: number; w: number; h: number;
  /** 0 flat head, 1 round, > 1 pointed */
  point?: number;
}

/**
 * A wall plate on edge e from u0 to u1 and y0 to y1, t thick (its outer face off metres out from the wall line), with
 * holes cut through it. The reveals of every hole are drawn, so an arcade reads as a deep screen of piers.
 */
export function pierced(M: Modern, mat: MKey, e: Edge, u0: number, u1: number, y0: number, y1: number, t: number, holes: Hole[], off = 0) {
  // right-handed wall frame: Z out along n, Y up, X = Y x Z (which runs along +t or -t)
  const X = new THREE.Vector3(e.n[1], 0, -e.n[0]);
  const sgn = X.x * e.t[0] + X.z * e.t[1] >= 0 ? 1 : -1;
  const U = (u: number) => sgn * u;
  const sh = new THREE.Shape();
  const ua = Math.min(U(u0), U(u1)), ub = Math.max(U(u0), U(u1));
  sh.moveTo(ua, y0); sh.lineTo(ub, y0); sh.lineTo(ub, y1); sh.lineTo(ua, y1); sh.closePath();
  for (const h of holes) {
    const hs = (h.point ?? 1) > 0 ? archShape(h.w, h.h, h.point ?? 1, 5) : rectShape(h.w, h.h);
    const pts = hs.getPoints(5).map((p) => new THREE.Vector2(U(h.u) + p.x, h.y + p.y));
    sh.holes.push(new THREE.Path(pts.reverse()));
  }
  const g = new THREE.ExtrudeGeometry(sh, { depth: t, bevelEnabled: false, curveSegments: 4 });
  // the shape's u is measured from e.a along t; its origin is e.a pushed out to the plate's back face
  const o = at(e, 0, off - t);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(X, new THREE.Vector3(0, 1, 0), new THREE.Vector3(e.n[0], 0, e.n[1])).setPosition(o[0], 0, o[1]));
  M.G.add(mat, g);
  g.dispose();
}
function rectShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  return s;
}

/** A moulded arch ring (archivolt) bw wide standing d proud of a wall, round a round arch w wide whose crown is h above y. */
export function archRing(M: Modern, mat: MKey, e: Edge, u: number, y: number, w: number, h: number, bw: number, off = 0.05, d = 0.12) {
  const ring = new THREE.Shape();
  const N = 8, R0 = w / 2, R1 = w / 2 + bw, cy = h - w / 2;
  ring.moveTo(R1, cy);
  for (let i = 1; i <= N; i++) { const a = (i / N) * Math.PI; ring.lineTo(Math.cos(a) * R1, cy + Math.sin(a) * R1); }
  for (let i = N; i >= 0; i--) { const a = (i / N) * Math.PI; ring.lineTo(Math.cos(a) * R0, cy + Math.sin(a) * R0); }
  ring.closePath();
  // a flat band d proud of the wall (its edges are too thin to see): one face, cheap
  const g = new THREE.ShapeGeometry(ring, 1);
  const X = new THREE.Vector3(e.n[1], 0, -e.n[0]);
  const c = at(e, u, off + d);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(X, new THREE.Vector3(0, 1, 0), new THREE.Vector3(e.n[0], 0, e.n[1])).setPosition(c[0], y, c[1]));
  M.G.add(mat, g);
  g.dispose();
}

/**
 * A triangular pediment on edge e centred at u, w wide at its base (on the cornice top at y) rising to y + rise: the
 * tympanum (depth deep, its face off metres out from the wall line) in wall, raking cornices and the level cornice in trim.
 */
export function pediment(M: Modern, e: Edge, u: number, w: number, y: number, rise: number, o: { wall: MKey; trim: MKey; depth?: number; off?: number; corn?: number }) {
  const d = o.depth ?? 1.0, off = o.off ?? 0, cw = o.corn ?? 0.45;
  const X = new THREE.Vector3(e.n[1], 0, -e.n[0]), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(e.n[0], 0, e.n[1]);
  const sgn = X.x * e.t[0] + X.z * e.t[1] >= 0 ? 1 : -1;
  const tri = new THREE.Shape();
  tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, rise); tri.closePath();
  const g = new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false });
  const c = at(e, u, off - d);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(c[0], y, c[1]));
  M.G.add(o.wall, g);
  g.dispose();
  // raking cornices: one sloped bar per half (local x side ls), proud of the tympanum
  const s = Math.atan2(rise, w / 2), L = Math.hypot(w / 2, rise) + cw * 0.8;
  for (const ls of [-1, 1]) {
    const mid = at(e, u + sgn * ls * (w / 4), off + 0.15);
    const bar = new THREE.BoxGeometry(L, cw * 0.6, d + 0.3).translate(0, cw * 0.22, -(d + 0.3) / 2);
    bar.rotateZ(-ls * s);
    bar.applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(mid[0], y + rise / 2, mid[1]));
    M.G.add(o.trim, bar);
    bar.dispose();
  }
  const lc = at(e, u, off + 0.15 - (d + 0.3) / 2);
  M.G.box(o.trim, lc[0], y - cw * 0.2, lc[1], w + 0.5, cw * 0.4, d + 0.3, Math.atan2(-e.t[1], e.t[0]));
}

// ================================================================================================== small things

/** A flat-shaded lathe from (radius, height) pairs. */
export function lathe8(prof: [number, number][], sides = 8): THREE.BufferGeometry {
  return flat(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y)), sides, Math.PI / sides));
}

/**
 * Museum and street vehicles in plain boxes: 'car' (a 1950s saloon, 5.3 m), 'van' (a police van, 5.6 m), 'boat' (a
 * speedboat on a trailer, 6 m). (x, y, z) is the ground under its middle, yaw turns its nose from +x.
 */
export function vehicle(M: Modern, kind: 'car' | 'van' | 'boat', x: number, y: number, z: number, yaw: number, mat: MKey) {
  const G = M.G, c = Math.cos(yaw), s = Math.sin(yaw);
  const P = (u: number, w: number): [number, number] => [x + c * u + s * w, z - s * u + c * w];
  const bx = (m: MKey, u: number, w: number, y0: number, l: number, h: number, wd: number) => {
    const p = P(u, w);
    G.box(m, p[0], y + y0 + h / 2, p[1], l, h, wd, yaw);
  };
  const wheels = (us: number[], half: number, r: number) => {
    for (const u of us) for (const sd of [-1, 1]) {
      const p = P(u, sd * half);
      const g = new THREE.CylinderGeometry(r, r, 0.22, 8).rotateX(Math.PI / 2).rotateY(yaw);
      g.translate(p[0], y + r, p[1]);
      G.add('black', g);
      g.dispose();
    }
  };
  if (kind === 'car') {
    bx(mat, 0, 0, 0.32, 5.3, 0.62, 1.95);
    bx(mat, -0.2, 0, 0.94, 2.5, 0.52, 1.7);
    bx('darkGlass', -0.2, 0, 1.0, 2.56, 0.36, 1.62);
    bx('steel', 2.62, 0, 0.36, 0.12, 0.22, 1.9);
    bx('steel', -2.62, 0, 0.36, 0.12, 0.22, 1.9);
    wheels([1.55, -1.55], 0.86, 0.36);
  } else if (kind === 'van') {
    bx(mat, 0, 0, 0.42, 5.6, 1.9, 2.05);
    bx('darkGlass', 2.05, 0, 1.45, 1.1, 0.62, 2.08);
    bx('darkGlass', -0.6, 0, 1.55, 3.4, 0.45, 2.08);
    bx('white', 0, 0, 2.32, 5.0, 0.08, 1.9);
    bx('red', 2.4, 0, 2.4, 0.3, 0.16, 0.5);
    wheels([1.75, -1.75], 0.92, 0.42);
  } else {
    // trailer frame and wheels, the hull on it
    bx('darkSteel', 0, 0, 0.42, 5.4, 0.12, 1.4);
    wheels([-0.4], 0.85, 0.32);
    const hull = new THREE.Shape();
    hull.moveTo(-3.0, 0); hull.lineTo(2.4, 0); hull.lineTo(3.1, 0.65); hull.lineTo(-3.0, 0.75); hull.closePath();
    const g = new THREE.ExtrudeGeometry(hull, { depth: 1.9, bevelEnabled: false }).translate(0, 0, -0.95);
    g.rotateY(yaw);
    g.translate(x, y + 0.55, z);
    G.add(mat, g);
    g.dispose();
    bx('white', -0.4, 0, 1.3, 1.4, 0.5, 1.6);
    bx('darkGlass', 0.35, 0, 1.3, 0.1, 0.45, 1.5);
    bx('darkSteel', -3.05, 0, 0.9, 0.35, 0.7, 0.35);
  }
}

// ================================================================================================== polygons

/** The part of a ring on the side of the line through p that n points to (Sutherland-Hodgman, one plane). */
export function halfPlane(ring: V2[], p: V2, n: V2): V2[] {
  const out: V2[] = [];
  const side = (q: V2) => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out.length >= 3 ? out : [];
}

/** Points along a circular fillet rounding the corner a-v-b, starting T metres from v on va and ending T on vb. */
export function fillet(a: V2, v: V2, b: V2, T: number, n: number): { pts: V2[]; c: V2; r: number } {
  const ua: V2 = norm([a[0] - v[0], a[1] - v[1]]), ub: V2 = norm([b[0] - v[0], b[1] - v[1]]);
  const cosT = ua[0] * ub[0] + ua[1] * ub[1], th = Math.acos(Math.max(-1, Math.min(1, cosT)));
  const r = T * Math.tan(th / 2);
  const bis = norm([ua[0] + ub[0], ua[1] + ub[1]]);
  const d = Math.hypot(T, r);
  const c: V2 = [v[0] + bis[0] * d, v[1] + bis[1] * d];
  const p0: V2 = [v[0] + ua[0] * T, v[1] + ua[1] * T], p1: V2 = [v[0] + ub[0] * T, v[1] + ub[1] * T];
  const a0 = Math.atan2(p0[1] - c[1], p0[0] - c[0]);
  let a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
  let da = a1 - a0;
  while (da > Math.PI) da -= Math.PI * 2;
  while (da < -Math.PI) da += Math.PI * 2;
  a1 = a0 + da;
  const pts: V2[] = [];
  for (let i = 0; i <= n; i++) { const t = a0 + (da * i) / n; pts.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); }
  return { pts, c, r };
}
export function norm(v: V2): V2 { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

/** Every edge of a ring pushed in by its own distance (0 keeps it), corners re-intersected. */
export function offsetEdges(ring: V2[], d: number[]): V2[] {
  const es = ringEdges(ring, 0);
  const n = ring.length;
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const e0 = es[(i - 1 + n) % n], e1 = es[i];
    const d0 = d[(i - 1 + n) % n], d1 = d[i];
    const p0: V2 = [e0.a[0] - e0.n[0] * d0, e0.a[1] - e0.n[1] * d0], p1: V2 = [e1.a[0] - e1.n[0] * d1, e1.a[1] - e1.n[1] * d1];
    const den = e0.t[0] * e1.t[1] - e0.t[1] * e1.t[0];
    if (Math.abs(den) < 1e-4) { out.push([ring[i][0] - e1.n[0] * Math.max(d0, d1), ring[i][1] - e1.n[1] * Math.max(d0, d1)]); continue; }
    const s = ((p1[0] - p0[0]) * e1.t[1] - (p1[1] - p0[1]) * e1.t[0]) / den;
    out.push([p0[0] + e0.t[0] * s, p0[1] + e0.t[1] * s]);
  }
  return out;
}
