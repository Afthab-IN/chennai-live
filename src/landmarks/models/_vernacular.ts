// Shared parts for South Indian vernacular houses (DakshinaChitra's relocated houses; usable by any model), built on
// _campus.ts, _modern.ts and _colleges.ts (never edited here). Never loaded as a landmark.
//
// ROOFS (each over a rectangle of a footprint frame, eaves at y; they return the ridge height)
//   keralaRoof(M, A, r, y, o)     the Kerala roof: steep hips whose upper ends turn into small vertical gables (the
//                                 gablets, with a dark vent), deep low eaves, a ridge with finials at the gablets
//   thatchRoof(M, A, r, y, o)     a thick hipped thatch (palm leaf or reed) with a deep, heavy eave
//   coneThatch(M, c, r, y, h, o)  a round hut's conical thatch reaching low over the wall, a pot finial on top
//   leanTo(M, e, u0, u1, y, d, o) a verandah roof leaning off a wall (tiles or thatch) on posts at its outer edge
//   courtRoof(M, outer, hole, y, o) tiled slopes falling into a courtyard (the nadumuttam of Kerala and Tamil houses):
//                                 the outer ring and the court ring must have matching corners (four each)
// WALLS AND DETAIL
//   posts(M, e, u0, u1, y0, y1, o) turned or square posts along an edge (instanced)
//   platform(M, ring, y0, top, o) a raised plinth or terrace (stone, laterite or brick) with an optional coping
//   stripes(M, e, u0, u1, y0, y1, o) red and white kavi stripes on a wall (temple plinths)
//   openings(M, e, y0, o)         doors and shuttered windows along a wall, a share lit at night
// FIGURES (Ayyanar shrines and gateways; low-poly, standing on y, facing +x before yaw)
//   horseFig(), elephantFig(), guardFig()  unit geometries to register with M.custom and place with M.put
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { MatName } from '../kit';
import { type Axes, type Edge, type MKey, type V2, type V3, at, ringEdges, warm } from './_campus';
import type { Modern } from './_modern';

export type Rect = [number, number, number, number];

/** A rectangle's own frame: s along its long side, t across, and P(s, t, y) back to model coordinates. */
function rectFrame(A: Axes, r: Rect, over: number) {
  let [u0, u1, v0, v1] = r;
  u0 -= over; u1 += over; v0 -= over; v1 += over;
  const alongU = u1 - u0 >= v1 - v0;
  const S0 = alongU ? u0 : v0, S1 = alongU ? u1 : v1, T0 = alongU ? v0 : u0, T1 = alongU ? v1 : u1;
  const P = (s: number, t: number, y: number): V3 => { const q = alongU ? A.P(s, t) : A.P(t, s); return [q[0], y, q[1]]; };
  // unit directions of +s and +t in the model frame
  const ds: V2 = alongU ? [A.ca, A.sa] : [-A.sa, A.ca], dt: V2 = alongU ? [-A.sa, A.ca] : [A.ca, A.sa];
  return { S0, S1, T0, T1, P, ds, dt };
}

export interface KeralaOpts {
  mat?: MKey; over?: number; pitch?: number;
  /** the gablet's depth as a share of the half width (0 a plain hip, 1 a full gable) */
  gab?: number;
  /** the gablet's face (timber), the vent in it, the ridge and finials (null for none) */
  gableMat?: MKey; vent?: MKey | null; ridge?: MKey | null; finial?: MKey | null;
  /** fascia board and soffit under the eaves (null for none) */
  fascia?: MKey | null; soffit?: MKey | null;
}

/** The Kerala roof over rectangle r of frame A, eaves at y: hips that end in small gables near the ridge. */
export function keralaRoof(M: Modern, A: Axes, r: Rect, y: number, o: KeralaOpts = {}): number {
  const mat = o.mat ?? 'terracotta', pitch = o.pitch ?? 0.85, gm = o.gableMat ?? 'bronze';
  const { S0, S1, T0, T1, P, ds, dt } = rectFrame(A, r, o.over ?? 0.9);
  if (S1 - S0 < 1 || T1 - T0 < 1) return y;
  const half = (T1 - T0) / 2, tm = (T0 + T1) / 2, yr = y + half * pitch;
  const g = Math.min(half * (o.gab ?? 0.42), (S1 - S0) / 2 - 0.2), yg = y + g * pitch;
  const H = (a: V2, up: number): V3 => [a[0], up, a[1]];
  const mds: V2 = [-ds[0], -ds[1]], mdt: V2 = [-dt[0], -dt[1]];
  // the two long slopes
  for (const [t0, tIn, dir] of [[T0, T0 + g, mdt], [T1, T1 - g, dt]] as [number, number, V2][]) {
    M.G.quad(mat, P(S0, t0, y), P(S1, t0, y), P(S1 - g, tIn, yg), P(S0 + g, tIn, yg), H(dir, 1.2));
    M.G.quad(mat, P(S0 + g, tIn, yg), P(S1 - g, tIn, yg), P(S1 - g, tm, yr), P(S0 + g, tm, yr), H(dir, 1.2));
  }
  // the hip ends and their gablets
  for (const [s0, sIn, dir] of [[S0, S0 + g, mds], [S1, S1 - g, ds]] as [number, number, V2][]) {
    M.G.quad(mat, P(s0, T0, y), P(s0, T1, y), P(sIn, T1 - g, yg), P(sIn, T0 + g, yg), H(dir, 1.2));
    M.G.triF(gm, P(sIn, T0 + g, yg), P(sIn, T1 - g, yg), P(sIn, tm, yr), H(dir, 0));
    if (o.vent !== null) {
      const k = 0.45, yv = yg + (yr - yg) * 0.15;
      const a = P(sIn, tm - (half - g) * k, yv), b = P(sIn, tm + (half - g) * k, yv), c = P(sIn, tm, yv + (yr - yv) * 0.7);
      const off = (q: V3): V3 => [q[0] + dir[0] * 0.03, q[1], q[2] + dir[1] * 0.03];
      M.G.triF(o.vent ?? 'black', off(a), off(b), off(c), H(dir, 0));
    }
    if (o.finial !== null) { const f = P(sIn, tm, yr); M.G.post(o.finial ?? 'bronze', f[0], f[2], yr - 0.1, yr + 0.9, 0.07, 0.02, 4); }
  }
  if (o.ridge !== null) { const a = P(S0 + g, tm, yr + 0.05), b = P(S1 - g, tm, yr + 0.05); M.G.beam(o.ridge ?? 'roofRed', a, b, 0.22, 0.16); }
  if (o.fascia !== null) {
    const cs = [P(S0, T0, y), P(S1, T0, y), P(S1, T1, y), P(S0, T1, y)], ns: V2[] = [mdt, ds, dt, mds];
    for (let i = 0; i < 4; i++) {
      const a = cs[i], b = cs[(i + 1) % 4];
      M.G.quad(o.fascia ?? 'bronze', [a[0], y - 0.24, a[2]], [b[0], y - 0.24, b[2]], [b[0], y + 0.02, b[2]], [a[0], y + 0.02, a[2]], H(ns[i], 0));
    }
  }
  if (o.soffit !== null) M.G.quad(o.soffit ?? 'darkConcrete', [...P(S0, T0, y - 0.24)] as V3, P(S1, T0, y - 0.24), P(S1, T1, y - 0.24), P(S0, T1, y - 0.24), [0, -1, 0]);
  return yr;
}

export interface ThatchOpts { mat?: MKey; under?: MKey; over?: number; pitch?: number; thick?: number }

/** A thick hipped thatch over rectangle r of frame A, eaves at y (palm-leaf grey by default). Returns the ridge height. */
export function thatchRoof(M: Modern, A: Axes, r: Rect, y: number, o: ThatchOpts = {}): number {
  const mat = o.mat ?? 'weathered', pitch = o.pitch ?? 0.8, th = o.thick ?? 0.35;
  const { S0, S1, T0, T1, P, ds, dt } = rectFrame(A, r, o.over ?? 1.0);
  if (S1 - S0 < 0.8 || T1 - T0 < 0.8) return y;
  const half = (T1 - T0) / 2, tm = (T0 + T1) / 2, yr = y + half * pitch;
  const ra = Math.min((S0 + S1) / 2, S0 + half), rb = Math.max((S0 + S1) / 2, S1 - half);
  const H = (a: V2, up: number): V3 => [a[0], up, a[1]];
  const mds: V2 = [-ds[0], -ds[1]], mdt: V2 = [-dt[0], -dt[1]];
  M.G.quad(mat, P(S0, T0, y), P(S1, T0, y), P(rb, tm, yr), P(ra, tm, yr), H(mdt, 1.2));
  M.G.quad(mat, P(S0, T1, y), P(S1, T1, y), P(rb, tm, yr), P(ra, tm, yr), H(dt, 1.2));
  M.G.triF(mat, P(S0, T0, y), P(S0, T1, y), P(ra, tm, yr), H(mds, 1.2));
  M.G.triF(mat, P(S1, T0, y), P(S1, T1, y), P(rb, tm, yr), H(ds, 1.2));
  // the heavy eave: a thick edge all round and its underside
  const cs = [P(S0, T0, y), P(S1, T0, y), P(S1, T1, y), P(S0, T1, y)], ns: V2[] = [mdt, ds, dt, mds];
  for (let i = 0; i < 4; i++) {
    const a = cs[i], b = cs[(i + 1) % 4];
    M.G.quad(mat, [a[0], y - th, a[2]], [b[0], y - th, b[2]], b, a, H(ns[i], 0));
  }
  M.G.quad(o.under ?? 'darkConcrete', [cs[0][0], y - th, cs[0][2]], [cs[1][0], y - th, cs[1][2]], [cs[2][0], y - th, cs[2][2]], [cs[3][0], y - th, cs[3][2]], [0, -1, 0]);
  return yr;
}

/** A round hut's conical thatch: r at the eave (at y, reaching out over the wall), h tall, a terracotta pot on top. */
export function coneThatch(M: Modern, c: V2, r: number, y: number, h: number, o: { mat?: MKey; seg?: number; pot?: MKey | null; thick?: number } = {}) {
  const seg = o.seg ?? 10, mat = o.mat ?? 'weathered', th = o.thick ?? 0.3;
  const cone = new THREE.ConeGeometry(r, h, seg, 1, true).translate(c[0], y + h / 2, c[1]);
  M.G.add(mat, cone);
  cone.dispose();
  M.G.post(mat, c[0], c[1], y - th, y, r, r, seg, true);
  M.G.add('darkConcrete', new THREE.RingGeometry(r * 0.55, r, seg, 1).rotateX(Math.PI / 2).translate(c[0], y - th, c[1]));
  if (o.pot !== null) {
    const pot = new THREE.LatheGeometry([[0.001, 0], [0.22, 0.05], [0.3, 0.22], [0.2, 0.42], [0.12, 0.5], [0.16, 0.56], [0.001, 0.57]].map(([a, b]) => new THREE.Vector2(a, b)), 6);
    M.G.add(o.pot ?? 'terracotta', pot.translate(c[0], y + h - 0.25, c[1]));
    pot.dispose();
  }
}

export interface LeanOpts { mat?: MKey; post?: MKey; postR?: number; step?: number; sides?: number; fascia?: MKey | null; soffit?: MKey | null; drop?: number; postsOff?: boolean }

/** A verandah roof leaning off edge e from u0 to u1: from the wall at y it falls d metres out by drop, on posts. */
export function leanTo(M: Modern, e: Edge, u0: number, u1: number, y: number, d: number, o: LeanOpts = {}) {
  const mat = o.mat ?? 'terracotta', drop = o.drop ?? d * 0.45;
  const a = at(e, u0 - 0.3, 0), b = at(e, u1 + 0.3, 0), a2 = at(e, u0 - 0.3, d + 0.5), b2 = at(e, u1 + 0.3, d + 0.5);
  const ye = y - drop * ((d + 0.5) / d);
  M.G.quad(mat, [a[0], y, a[1]], [b[0], y, b[1]], [b2[0], ye, b2[1]], [a2[0], ye, a2[1]], [e.n[0], 2, e.n[1]]);
  if (o.fascia !== null) M.G.quad(o.fascia ?? mat, [a2[0], ye - 0.2, a2[1]], [b2[0], ye - 0.2, b2[1]], [b2[0], ye, b2[1]], [a2[0], ye, a2[1]], [e.n[0], 0, e.n[1]]);
  if (o.soffit !== null) M.G.quad(o.soffit ?? 'darkConcrete', [a[0], y - 0.12, a[1]], [b[0], y - 0.12, b[1]], [b2[0], ye - 0.2, b2[1]], [a2[0], ye - 0.2, a2[1]], [0, -1, 0]);
  if (!o.postsOff) posts(M, e, u0, u1, 0, 0, { off: d - 0.25, mat: o.post ?? 'bronze', r: o.postR ?? 0.13, step: o.step ?? 2.4, sides: o.sides ?? 6, yTop: ye - 0.1, ground: true });
}

export interface PostOpts { off?: number; mat?: MKey; r?: number; step?: number; sides?: number; yTop?: number; ground?: boolean; square?: boolean }

/** Posts along edge e from u0 to u1, off metres out, standing from y0 to y1 (or from the ground to yTop). Instanced. */
export function posts(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: PostOpts = {}) {
  const r = o.r ?? 0.14, sides = o.sides ?? 6, mat = o.mat ?? 'bronze';
  const key = o.square ? M.unit('box', mat) : M.custom(`vern:post${sides}`, mat, () => {
    const g = new THREE.CylinderGeometry(0.5, 0.5, 1, sides, 1, true).translate(0, 0.5, 0);
    const n = g.toNonIndexed(); g.dispose(); n.deleteAttribute('uv'); n.computeVertexNormals(); return n;
  });
  const n = Math.max(1, Math.round((u1 - u0) / (o.step ?? 2.4)));
  for (let k = 0; k <= n; k++) {
    const p = at(e, u0 + ((u1 - u0) * k) / n, o.off ?? 0.3);
    const ya = o.ground ? M.g(p[0], p[1]) - 0.2 : y0, yb = o.yTop ?? y1;
    if (yb - ya < 0.2) continue;
    M.put(key, p[0], ya, p[1], -Math.atan2(e.t[1], e.t[0]), r * 2, yb - ya, r * 2);
  }
}

/** A raised plinth or terrace under a ring: walls from below the ground up to top, a cap, an optional coping band. */
export function platform(M: Modern, ring: V2[], y0: number, top: number, o: { mat?: MKey; cap?: MKey; cop?: MKey | null } = {}) {
  M.G.walls(o.mat ?? 'granite', ring, y0, top);
  M.G.cap(o.cap ?? 'stone', ring, top, 1);
  if (o.cop) for (const e of ringEdges(ring, 0.5)) M.wallQuad(o.cop, e, 0, e.len, top - 0.12, top + 0.02, 0.03);
}

/** Red and white kavi stripes (vertical bands) on a wall from u0 to u1 and y0 to y1. */
export function stripes(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { a?: MKey; b?: MKey; w?: number; off?: number } = {}) {
  const w = o.w ?? 0.45, n = Math.max(2, Math.round((u1 - u0) / w));
  for (let k = 0; k < n; k++) M.wallQuad(k % 2 ? (o.b ?? 'lime') : (o.a ?? 'templeRed'), e, u0 + ((u1 - u0) * k) / n, u0 + ((u1 - u0) * (k + 1)) / n, y0, y1, o.off ?? 0.04);
}

export interface OpenOpts {
  /** door in the middle (width, height, material), windows either side (width, height, sill, material, spacing) */
  door?: number; doorH?: number; doorMat?: MKey | null; win?: number; winH?: number; sill?: number; winMat?: MKey; bay?: number;
  /** share of windows lit at night, and a frame round each opening */
  lit?: number; frame?: MKey | null;
}

/** A door in the middle of edge e and shuttered windows along it, on a wall standing at y0. */
export function openings(M: Modern, e: Edge, y0: number, o: OpenOpts = {}) {
  if (e.len < 2) return;
  const dw = o.door ?? 1.1, dh = o.doorH ?? 2.1, ww = o.win ?? 0.9, wh = o.winH ?? 1.2, sill = o.sill ?? 0.9, bay = o.bay ?? 2.8;
  const um = e.len / 2;
  if (o.doorMat !== null) {
    if (o.frame) M.wallQuad(o.frame, e, um - dw / 2 - 0.15, um + dw / 2 + 0.15, y0, y0 + dh + 0.15, 0.04);
    M.wallQuad(o.doorMat ?? 'bronze', e, um - dw / 2, um + dw / 2, y0, y0 + dh, 0.06);
  }
  const n = Math.floor((e.len - 1) / bay);
  for (let k = 0; k < n; k++) {
    const u = 0.5 + (e.len - 1) * ((k + 0.5) / n);
    if (o.doorMat !== null && Math.abs(u - um) < dw / 2 + ww / 2 + 0.3) continue;
    if (o.frame) M.wallQuad(o.frame, e, u - ww / 2 - 0.12, u + ww / 2 + 0.12, y0 + sill - 0.12, y0 + sill + wh + 0.12, 0.04);
    const lit = M.rand() < (o.lit ?? 0.2);
    M.wallQuad(lit ? warm('darkGlass') : (o.winMat ?? 'darkGlass'), e, u - ww / 2, u + ww / 2, y0 + sill, y0 + sill + wh, 0.06);
  }
}

/**
 * Tiled slopes falling into a courtyard: from a ridge ring part way between the outer walls and the court, one slope
 * runs down to the outer eaves (y - fall) and one down into the court's eaves (y). Corners are matched by nearness.
 */
export function courtRoof(M: Modern, outer: V2[], hole: V2[], y: number, o: { mat?: MKey; rise?: number; at?: number; fall?: number; over?: number; inner?: MKey } = {}) {
  if (outer.length !== hole.length || outer.length < 3) return;
  const mat = o.mat ?? 'terracotta', rise = o.rise ?? 1.6, k = o.at ?? 0.55, fall = o.fall ?? 0.6, ov = o.over ?? 0.7;
  // match every court corner to the nearest outer corner, keeping the ring order
  let shift = 0, best = Infinity;
  for (let s = 0; s < outer.length; s++) {
    let d = 0;
    for (let i = 0; i < hole.length; i++) { const a = outer[(i + s) % outer.length], b = hole[i]; d += Math.hypot(a[0] - b[0], a[1] - b[1]); }
    if (d < best) { best = d; shift = s; }
  }
  const O = hole.map((_, i) => outer[(i + shift) % outer.length]);
  const R = hole.map((h, i) => [h[0] + (O[i][0] - h[0]) * (1 - k), h[1] + (O[i][1] - h[1]) * (1 - k)] as V2);
  const c = hole.reduce((s0, p) => [s0[0] + p[0] / hole.length, s0[1] + p[1] / hole.length] as V2, [0, 0] as V2);
  // the outer eaves stand ov metres out from the walls
  const Oe = O.map((p) => { const d: V2 = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(d[0], d[1]) || 1; return [p[0] + (d[0] / l) * ov, p[1] + (d[1] / l) * ov] as V2; });
  const n = hole.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const mid: V2 = [(hole[i][0] + hole[j][0]) / 2 - c[0], (hole[i][1] + hole[j][1]) / 2 - c[1]];
    // inner slope: from the ridge ring down into the court (faces the court, up)
    M.G.quad(o.inner ?? mat, [R[i][0], y + rise, R[i][1]], [R[j][0], y + rise, R[j][1]], [hole[j][0], y, hole[j][1]], [hole[i][0], y, hole[i][1]], [-mid[0], 3, -mid[1]]);
    // outer slope: from the ridge ring down to the outer eaves
    M.G.quad(mat, [R[i][0], y + rise, R[i][1]], [R[j][0], y + rise, R[j][1]], [Oe[j][0], y - fall, Oe[j][1]], [Oe[i][0], y - fall, Oe[i][1]], [mid[0], 3, mid[1]]);
  }
}

// ==================================================================================================== figures

function mergeFlat(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const p of parts) {
    const g = p.index ? p.toNonIndexed() : p;
    const a = g.getAttribute('position');
    for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i));
    if (g !== p) g.dispose();
    p.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}

/** A votive horse (Ayyanar's terracotta horses), about 2.6 m to the ears, on a low base, facing +x. */
export function horseFig(): THREE.BufferGeometry {
  return mergeFlat([
    new THREE.BoxGeometry(1.5, 0.3, 0.8).translate(0, 0.15, 0),
    new THREE.BoxGeometry(1.4, 0.7, 0.6).translate(0, 1.55, 0),
    new THREE.BoxGeometry(0.42, 1.0, 0.42).rotateZ(-0.5).translate(0.85, 2.05, 0),
    new THREE.BoxGeometry(0.75, 0.32, 0.32).rotateZ(-0.35).translate(1.25, 2.45, 0),
    new THREE.ConeGeometry(0.08, 0.3, 4).translate(1.05, 2.75, 0.1),
    new THREE.ConeGeometry(0.08, 0.3, 4).translate(1.05, 2.75, -0.1),
    ...[[-0.5, -0.2], [-0.5, 0.2], [0.5, -0.2], [0.5, 0.2]].map(([x, z]) => new THREE.BoxGeometry(0.2, 1.0, 0.2).translate(x, 0.75, z)),
    new THREE.BoxGeometry(0.6, 0.12, 0.66).translate(-0.05, 1.95, 0),
  ]);
}

/** An elephant figure (whitewashed or stone), about 2.2 m tall, on a low base, facing +x. */
export function elephantFig(): THREE.BufferGeometry {
  return mergeFlat([
    new THREE.BoxGeometry(2.2, 0.3, 1.2).translate(0, 0.15, 0),
    new THREE.BoxGeometry(1.9, 1.05, 1.05).translate(-0.1, 1.4, 0),
    new THREE.BoxGeometry(0.7, 0.8, 0.8).translate(1.05, 1.65, 0),
    ...[-1, 1].map((s) => new THREE.BoxGeometry(0.5, 0.7, 0.08).translate(0.95, 1.65, s * 0.45)),
    new THREE.CylinderGeometry(0.12, 0.2, 1.2, 5).translate(1.45, 1.05, 0),
    ...[[-0.7, -0.3], [-0.7, 0.3], [0.6, -0.3], [0.6, 0.3]].map(([x, z]) => new THREE.BoxGeometry(0.36, 0.9, 0.36).translate(x, 0.75, z)),
  ]);
}

/** A standing guardian figure (the terracotta dvarapalas of an Ayyanar shrine), about 2.4 m tall, facing +x. */
export function guardFig(): THREE.BufferGeometry {
  return mergeFlat([
    new THREE.BoxGeometry(0.8, 0.3, 0.8).translate(0, 0.15, 0),
    new THREE.CylinderGeometry(0.3, 0.38, 1.0, 6).translate(0, 0.8, 0),
    new THREE.CylinderGeometry(0.34, 0.3, 0.7, 6).translate(0, 1.65, 0),
    new THREE.IcosahedronGeometry(0.22, 0).translate(0, 2.2, 0),
    new THREE.ConeGeometry(0.2, 0.35, 5).translate(0, 2.52, 0),
    new THREE.BoxGeometry(0.12, 1.5, 0.12).translate(0.32, 1.2, 0.36),
  ]);
}

export type { MatName };
