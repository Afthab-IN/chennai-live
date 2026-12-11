// Extra parts for the second batch of famous stores (Ranganathan Street, Pondy Bazaar, Panagal Park and the big
// Saravana branches): drawn into the Modern context of a Shop (S.M), alongside _stores.ts and _modern.ts. Never loaded
// as a landmark.
//
//   disc(M, e, u, yc, r, mat, off)          a flat disc on a wall, centred at u along the edge and height yc
//   annulus(M, e, u, yc, r0, r1, mat, off)  a flat ring on a wall (a roundel's rim)
//   medallion(M, e, u, yc, r, o)            a round portrait frame: a proud gold rim and a plain face (lit at night,
//                                           no portrait), optionally a caption plate under it
//   lattice2(M, e, u0, u1, y0, y1, o)       a diagonal diamond lattice of thin bars over a cladding panel
//   arch(M, e, u, y0, y1, w, o)             a panel with a round top (arched bays, bell-topped crowns), proud of the wall
//   balusters(M, e, u0, u1, y, o)           a roof balustrade: a plinth, small posts and a top rail
//   parapetLamps(M, e, u0, u1, y, o)        floodlights on short arms along a parapet, leaning out over the facade
//   rays(M, e, u, yc, r0, r1, a0, a1, n, o) radiating fins (a fan of gold rays over a glass panel)
//   ribs(M, e, u0, u1, y0, y1, o)           vertical ribs of a corrugated sign panel or a ribbed cladding
//
// Units are metres, +y up, the model frame of kit.ts; u runs along an edge's tangent from its start (see the left
// and right warning in _stores.ts: place by what the street sees through fromLeft()).
import type { Modern } from './_modern';
import { type Edge, type MKey, type V3, at } from './_modern';

/** A point on a wall: u along the edge, height y, off out of the wall. */
function P(e: Edge, u: number, y: number, off: number): V3 {
  const p = at(e, u, off);
  return [p[0], y, p[1]];
}

/** A flat disc on a wall facing out, centred at u and height yc. */
export function disc(M: Modern, e: Edge, u: number, yc: number, r: number, mat: MKey, off = 0.05, seg = 20) {
  const c = P(e, u, yc, off), n: V3 = [e.n[0], 0, e.n[1]];
  for (let k = 0; k < seg; k++) {
    const a = (k / seg) * Math.PI * 2, b = ((k + 1) / seg) * Math.PI * 2;
    M.G.triF(mat, c, P(e, u + Math.cos(a) * r, yc + Math.sin(a) * r, off), P(e, u + Math.cos(b) * r, yc + Math.sin(b) * r, off), n);
  }
}

/** A flat ring between radii r0 and r1 on a wall. */
export function annulus(M: Modern, e: Edge, u: number, yc: number, r0: number, r1: number, mat: MKey, off = 0.06, seg = 24) {
  const n: V3 = [e.n[0], 0, e.n[1]];
  for (let k = 0; k < seg; k++) {
    const a = (k / seg) * Math.PI * 2, b = ((k + 1) / seg) * Math.PI * 2;
    const A0 = P(e, u + Math.cos(a) * r0, yc + Math.sin(a) * r0, off), B0 = P(e, u + Math.cos(b) * r0, yc + Math.sin(b) * r0, off);
    const A1 = P(e, u + Math.cos(a) * r1, yc + Math.sin(a) * r1, off), B1 = P(e, u + Math.cos(b) * r1, yc + Math.sin(b) * r1, off);
    M.G.quad(mat, A0, B0, B1, A1, n);
  }
}

export interface MedallionOpts {
  /** rim and face materials; the face is plain (no portrait) and glows softly at night */
  rim?: MKey; face?: MKey;
  /** how far the rim stands out of the wall, and its width */
  depth?: number; rimW?: number;
  off?: number; seg?: number;
  /** a small caption plate under the medallion (w x h), in this material */
  plate?: { w: number; h: number; mat: MKey };
}

/** A round portrait frame on a wall: a proud gold rim round a plain face, the way the store's portrait roundels read. */
export function medallion(M: Modern, e: Edge, u: number, yc: number, r: number, o: MedallionOpts = {}) {
  const off = o.off ?? 0.05, d = o.depth ?? 0.35, rw = o.rimW ?? Math.max(0.18, r * 0.12), seg = o.seg ?? 24;
  const rim = o.rim ?? 'gold@0.5', face = o.face ?? 'sand@0.75';
  // the drum of the rim (its outer side) and its front ring
  for (let k = 0; k < seg; k++) {
    const a = (k / seg) * Math.PI * 2, b = ((k + 1) / seg) * Math.PI * 2, m = (a + b) / 2;
    const hint: V3 = [e.n[0] * 0.2 + e.t[0] * Math.cos(m), Math.sin(m), e.n[1] * 0.2 + e.t[1] * Math.cos(m)];
    M.G.quad(rim, P(e, u + Math.cos(a) * r, yc + Math.sin(a) * r, off), P(e, u + Math.cos(b) * r, yc + Math.sin(b) * r, off),
      P(e, u + Math.cos(b) * r, yc + Math.sin(b) * r, off + d), P(e, u + Math.cos(a) * r, yc + Math.sin(a) * r, off + d), hint);
  }
  annulus(M, e, u, yc, r - rw, r, rim, off + d, seg);
  disc(M, e, u, yc, r - rw + 0.02, face, off + d - 0.08, seg);
  if (o.plate) M.wallBox(o.plate.mat, e, u - o.plate.w / 2, u + o.plate.w / 2, yc - r - 0.25 - o.plate.h, yc - r - 0.25, 0.2, off);
}

export interface LatticeOpts { w: number; h: number; mat?: MKey; bar?: number; off?: number; depth?: number }

/**
 * A diagonal diamond lattice of thin bars over a wall panel from (u0, y0) to (u1, y1): diamonds w wide and h tall,
 * both diagonals clipped to the panel (one bar per diagonal run, so a big facade costs a few hundred triangles).
 */
export function lattice2(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: LatticeOpts) {
  const mat = o.mat ?? 'darkSteel', bw = o.bar ?? 0.12, off = o.off ?? 0.08, depth = o.depth ?? 0.08;
  const k = o.h / o.w;                       // slope of the bars (rise per metre along the wall)
  const W = u1 - u0, H = y1 - y0;
  // lines y = y0 + k (u - c) for rising bars and y = y0 - k (u - c) for falling ones, c every w metres
  for (const s of [1, -1]) {
    const cMin = s > 0 ? u0 - H / k : u0, cMax = s > 0 ? u1 : u1 + H / k;
    for (let c = Math.ceil((cMin - u0) / o.w) * o.w + u0; c <= cMax + 1e-6; c += o.w) {
      // clip the segment to the rectangle
      let ua = c, ya = y0, ub = c + (s * H) / k, yb = y1;
      if (s < 0) { ua = c - H / k; ya = y1; ub = c; yb = y0; }
      // param t along the line from (ua, ya) to (ub, yb); clip to u0..u1
      const du = ub - ua, dy = yb - ya;
      let t0 = 0, t1 = 1;
      if (Math.abs(du) > 1e-9) {
        const ta = (u0 - ua) / du, tb = (u1 - ua) / du;
        t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb));
      }
      if (t1 - t0 < 1e-3 || (t1 - t0) * Math.hypot(du, dy) < 0.4) continue;
      const A = P(e, ua + du * t0, ya + dy * t0, off + depth / 2), B = P(e, ua + du * t1, ya + dy * t1, off + depth / 2);
      M.G.beam(mat, A, B, bw, depth);
    }
  }
  void W;
}

export interface ArchOpts {
  mat?: MKey; depth?: number; off?: number; seg?: number; frame?: MKey; fw?: number;
  /** height of the round top (default w / 2, a half circle; less for a flatter segmental top) */
  rise?: number;
}

/**
 * A panel w wide from y0 up to y1 whose top is a half circle (the round top starts at y1 - w / 2), or a flatter
 * segment of rise metres: a proud slab with its front face, sides and curved top; an optional frame of fw round it.
 */
export function arch(M: Modern, e: Edge, u: number, y0: number, y1: number, w: number, o: ArchOpts = {}) {
  const mat = o.mat ?? 'cream', d = o.depth ?? 0.3, off = o.off ?? 0, seg = o.seg ?? 10, r = w / 2;
  const rise = Math.min(o.rise ?? r, y1 - y0), ys = y1 - rise, ky = rise / r;
  const n: V3 = [e.n[0], 0, e.n[1]];
  // the straight part
  M.wallBox(mat, e, u - r, u + r, y0, ys, d, off);
  // the round top: a fan of triangles on the front and quads round the curve
  const top = (a: number, dd: number) => P(e, u + Math.cos(a) * r, ys + Math.sin(a) * rise, off + dd);
  for (let k = 0; k < seg; k++) {
    const a = (k / seg) * Math.PI, b = ((k + 1) / seg) * Math.PI;
    M.G.triF(mat, P(e, u, ys, off + d), top(a, d), top(b, d), n);
    const m = (a + b) / 2;
    M.G.quad(mat, top(a, 0), top(b, 0), top(b, d), top(a, d), [e.t[0] * Math.cos(m) * ky, Math.sin(m), e.t[1] * Math.cos(m) * ky]);
  }
  if (o.frame) {
    const fw = o.fw ?? 0.2;
    for (let k = 0; k < seg; k++) {
      const a = (k / seg) * Math.PI, b = ((k + 1) / seg) * Math.PI;
      const A0 = P(e, u + Math.cos(a) * r, ys + Math.sin(a) * rise, off + d + 0.02), B0 = P(e, u + Math.cos(b) * r, ys + Math.sin(b) * rise, off + d + 0.02);
      const A1 = P(e, u + Math.cos(a) * (r - fw), ys + Math.sin(a) * (rise - fw * ky), off + d + 0.02), B1 = P(e, u + Math.cos(b) * (r - fw), ys + Math.sin(b) * (rise - fw * ky), off + d + 0.02);
      M.G.quad(o.frame, A0, B0, B1, A1, n);
    }
    M.wallBox(o.frame, e, u - r, u - r + fw, y0, ys, 0.04, off + d);
    M.wallBox(o.frame, e, u + r - fw, u + r, y0, ys, 0.04, off + d);
  }
}

/** A roof balustrade from u0 to u1 along a wall's top edge at y: a plinth, posts every 0.4 m and a top rail. */
export function balusters(M: Modern, e: Edge, u0: number, u1: number, y: number, o: { mat?: MKey; h?: number; off?: number; step?: number } = {}) {
  const mat = o.mat ?? 'white', h = o.h ?? 1.0, off = o.off ?? -0.15, step = o.step ?? 0.4;
  M.wallBox(mat, e, u0, u1, y, y + 0.18, 0.3, off);
  M.wallBox(mat, e, u0, u1, y + h - 0.14, y + h, 0.32, off - 0.01);
  const key = M.unit('fin', mat);
  for (let u = u0 + step / 2; u < u1; u += step) {
    const p = at(e, u, off);
    M.onWall(key, p[0], y + 0.18, p[1], e.n, 0.12, h - 0.32, 0.22);
  }
}

/** Floodlights on short arms along a parapet from u0 to u1 every step metres, leaning out over the facade (lit at night). */
export function parapetLamps(M: Modern, e: Edge, u0: number, u1: number, y: number, o: { step?: number; reach?: number; lamp?: MKey; arm?: MKey; rise?: number } = {}) {
  const step = o.step ?? 3.2, reach = o.reach ?? 1.1, rise = o.rise ?? 1.1, n = Math.max(1, Math.round((u1 - u0) / step));
  for (let k = 0; k <= n; k++) {
    const u = u0 + ((u1 - u0) * k) / n;
    const a = P(e, u, y, -0.2), b = P(e, u, y + rise, reach);
    M.G.beam(o.arm ?? 'darkSteel', a, b, 0.07, 0.07);
    const c = at(e, u, reach + 0.12);
    M.G.box(o.lamp ?? 'floodlight', c[0], y + rise - 0.05, c[1], 0.42, 0.16, 0.3, -Math.atan2(e.t[1], e.t[0]));
  }
}

/** Radiating fins: n rays centred at (u, yc) from radius r0 to r1, between angles a0 and a1 (degrees, 0 = along +u). */
export function rays(M: Modern, e: Edge, u: number, yc: number, r0: number, r1: number, a0: number, a1: number, n: number, o: { mat?: MKey; w?: number; off?: number; depth?: number } = {}) {
  const mat = o.mat ?? 'gold@0.4', w = o.w ?? 0.22, off = o.off ?? 0.12, d = o.depth ?? 0.1;
  for (let k = 0; k < n; k++) {
    const t = ((a0 + ((a1 - a0) * (k + 0.5)) / n) * Math.PI) / 180;
    const A = P(e, u + Math.cos(t) * r0, yc + Math.sin(t) * r0, off), B = P(e, u + Math.cos(t) * r1, yc + Math.sin(t) * r1, off);
    M.G.beam(mat, A, B, w, d);
  }
}

/** Vertical ribs over a panel from u0 to u1 every step metres (a corrugated sign panel, ribbed metal cladding). */
export function ribs(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { mat?: MKey; step?: number; w?: number; depth?: number; off?: number } = {}) {
  const key = M.unit('fin', o.mat ?? 'steel', false), step = o.step ?? 0.3, n = Math.max(1, Math.round((u1 - u0) / step));
  for (let k = 0; k <= n; k++) {
    const p = at(e, u0 + ((u1 - u0) * k) / n, o.off ?? 0.03);
    M.onWall(key, p[0], y0, p[1], e.n, o.w ?? 0.07, y1 - y0, o.depth ?? 0.06);
  }
}

/** The convex hull of a set of points (anticlockwise in x, z), for joining footprints mapped as halves of one block. */
export function hull(pts: [number, number][]): [number, number][] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop();
  return lo.concat(up);
}

/** A potted plant on the pavement at (x, z): a terracotta pot and a round green shrub. */
export function pot(M: Modern, x: number, z: number, o: { h?: number; r?: number } = {}) {
  const y0 = M.g(x, z), r = o.r ?? 0.45, h = o.h ?? 1.2;
  M.G.post('terracotta', x, z, y0 - 0.2, y0 + 0.55, r * 0.75, r * 0.6, 8);
  M.G.post('green', x, z, y0 + 0.5, y0 + 0.5 + h * 0.55, r * 1.1, r * 1.25, 7);
  M.G.post('green', x, z, y0 + 0.5 + h * 0.55, y0 + 0.5 + h, r * 1.25, r * 0.5, 7);
}

/** A closed box on a wall's frame from u0 to u1 and y0 to y1, d deep, its front face off + d out (roof boards seen from behind). */
export function closedBox(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, d: number, mat: MKey, off = 0) {
  const c = at(e, (u0 + u1) / 2, off + d / 2);
  M.onWall(M.unit('box', mat), c[0], y0, c[1], e.n, u1 - u0, y1 - y0, d);
}
