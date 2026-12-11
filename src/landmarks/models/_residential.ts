// Cheap parts for big residential towers and townships (hiranandani_parks, dlf_garden_city), built on _modern.ts
// (never edited here). Never loaded as a landmark.
//
// A township has a dozen towers of 20 to 45 floors, so the facades here cost a few triangles per floor and edge
// instead of a few per window:
//   punchFace(M, e, y0, y1, f)     punched windows: one dark column per window stack crossed by a wall band per floor,
//                                  lit windows scattered in the 'home' pattern at night, balcony stacks (a proud slab box
//                                  with one dark or lit opening per floor), narrow returns get a single window slit
//   bandRing(M, ring, y, h, d, m)  a proud band round a whole ring (cornices, floor bands, plinths)
//   cornerStrips(M, e, y0, y1, o)  proud vertical strips at both ends of an edge (white corner pilasters)
//   arcade(M, e, y0, y1, o)        a crown storey of tall openings with arched heads between proud piers
//   hipRoof(M, c, ang, L, W, y, rise, mat)   a hipped (or pyramid) roof over an oriented rectangle
//   domeCap(M, c, r, y, rise, mat) a spherical dome on a circle;   kiosk(M, p, y, s, h, o)  a small rooftop pavilion
//   gable(M, e, u, w, y, h, mat, o) a pediment standing on a parapet (triangle or round hump), both faces
//   outerCorners(ring, n, sep)     the n convex corners furthest from the centre (for corner kiosks and lights)
//   centralBox(ring, fu, fv)       an oriented rectangle round a footprint's centre (pavilions, hip roofs, cores)
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import {
  type Edge, type LitMode, type MKey, type Modern, type V2, type V3, at, capHoles, centreOf, inset, litGrid, ringArea,
  ringEdges, warm,
} from './_modern';
import { axes } from './_campus';

// ================================================================================================== facades

export interface Balc {
  /** a stack on every `every`th window bay, starting at bay `first`; at most `max` stacks per edge */
  every: number; first?: number; max?: number;
  /** depth out of the wall, the slab and rail material, the dark opening above each rail */
  depth?: number; slab?: MKey; gap?: MKey;
  /** share of the bay width the stack takes; edges shorter than minLen get none */
  wFrac?: number; minLen?: number;
}

export interface Punch {
  /** the body wall (the bands between window rows are drawn in it) */
  wall: MKey;
  /** window glass and lit glass (default dark glass and its warm copy) */
  glass?: MKey; lit?: MKey;
  /** storey height, window bay, window width and height, sill height */
  floor: number; bay: number; win?: [number, number]; sill?: number;
  /** night: share of lit windows and the pattern */
  share?: number; mode?: LitMode;
  /** edges shorter than minLen get one window slit, shorter than slitLen nothing; plain margin at each end */
  minLen?: number; slitLen?: number; margin?: number;
  off?: number;
  balc?: Balc | null;
}

/**
 * Punched windows on one edge between y0 and y1 at about 2 triangles per floor plus 2 per window stack: a dark column
 * per stack, then a band of wall between each row of windows drawn just in front of it. Lit windows are separate
 * warm quads (the 'home' pattern of _modern.litGrid). Balcony stacks are a proud box with one opening per floor.
 */
export function punchFace(M: Modern, e: Edge, y0: number, y1: number, f: Punch) {
  const L = e.len;
  if (y1 - y0 < 1.5 || L < (f.slitLen ?? 1.6)) return;
  const n = Math.max(1, Math.round((y1 - y0) / f.floor)), fh = (y1 - y0) / n;
  const glass = f.glass ?? 'darkGlass', lit = f.lit ?? warm('darkGlass'), off = f.off ?? 0.04, share = f.share ?? 0.3;
  if (L < (f.minLen ?? 4.5)) {
    // a narrow return or notch face: one continuous slit, a few lit cells
    const w = Math.min(0.9, L * 0.4), uc = L / 2;
    M.wallQuad(glass, e, uc - w / 2, uc + w / 2, y0 + 0.9, y1 - 0.6, off);
    for (let i = 0; i < n; i++) {
      if (M.rand() > share * 0.45) continue;
      const ya = y0 + i * fh + 0.9;
      M.wallQuad(lit, e, uc - w / 2, uc + w / 2, ya, Math.min(y1 - 0.6, ya + fh * 0.55), off + 0.02);
    }
    return;
  }
  const m = Math.min(f.margin ?? 0.8, L * 0.15);
  const nb = Math.max(1, Math.floor((L - 2 * m) / f.bay)), bw = (L - 2 * m) / nb;
  const [ww0, wh0] = f.win ?? [1.5, 1.6];
  const ww = Math.min(ww0, bw * 0.72), wh = Math.min(wh0, fh * 0.62), sill = Math.max(0.2, Math.min(f.sill ?? 0.85, fh - wh - 0.25));
  const b = f.balc && nb >= 2 && L >= (f.balc.minLen ?? 9) ? f.balc : null;
  const bal: boolean[] = [];
  let nbal = 0;
  for (let j = 0; j < nb; j++) {
    const first = b ? b.first ?? Math.floor(b.every / 2) : 0;
    const on = !!b && j >= first && (j - first) % b.every === 0 && nbal < (b.max ?? 99);
    if (on) nbal++;
    bal.push(on);
  }
  const grid = litGrid(M.rand, n, nb, share, f.mode ?? 'home');
  const top = y0 + (n - 1) * fh + sill + wh;
  for (let j = 0; j < nb; j++) {
    if (bal[j]) continue;
    const uc = m + (j + 0.5) * bw;
    M.wallQuad(glass, e, uc - ww / 2, uc + ww / 2, y0 + sill, top, off);
  }
  for (let i = 0; i + 1 < n; i++) {
    const ya = y0 + i * fh + sill + wh, yb = y0 + (i + 1) * fh + sill;
    M.wallQuad(f.wall, e, m * 0.5, L - m * 0.5, ya, yb, off + 0.012);
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < nb; j++) {
      if (!grid[i][j] || bal[j]) continue;
      const uc = m + (j + 0.5) * bw, ya = y0 + i * fh + sill;
      M.wallQuad(lit, e, uc - ww / 2, uc + ww / 2, ya, ya + wh, off + 0.024);
    }
  }
  if (b) {
    const d = b.depth ?? 1.3, slab = b.slab ?? f.wall, gap = b.gap ?? 'darkGlass', w = bw * (b.wFrac ?? 0.9);
    for (let j = 0; j < nb; j++) {
      if (!bal[j]) continue;
      const uc = m + (j + 0.5) * bw;
      M.wallBox(slab, e, uc - w / 2, uc + w / 2, y0 - 0.1, y1, d);
      for (let i = 0; i < n; i++) {
        const yf = y0 + i * fh;
        M.wallQuad(grid[i][j] ? lit : gap, e, uc - w / 2 + 0.16, uc + w / 2 - 0.16, yf + 1.1, yf + fh - 0.28, d + 0.02);
      }
    }
  }
}

/**
 * A band standing d out from a ring between y and y + h: the outer face, its top and (soffit) its underside. The ring is
 * first simplified (edges under minLen merged) so a notched plan's band stays cheap.
 */
export function bandRing(M: Modern, ring: V2[], y: number, h: number, d: number, mat: MKey, o: { soffit?: boolean; minLen?: number } = {}) {
  if (ring.length < 3 || h <= 0.01) return;
  const r = simplifyRing(ring, o.minLen ?? 1.8);
  const outer = inset(r, -d);
  if (outer.length < 3) return;
  M.G.walls(mat, outer, y, y + h);
  capHoles(M, mat, outer, [r], y + h, 1);
  if (o.soffit ?? true) capHoles(M, mat, outer, [r], y, -1);
}

/** A ring with its short edges merged away (vertices closer than minLen to the previous kept one are dropped). */
export function simplifyRing(ring: V2[], minLen: number): V2[] {
  if (ring.length <= 4) return ring;
  const out: V2[] = [];
  for (const p of ring) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) >= minLen) out.push(p);
  }
  while (out.length > 3 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < minLen) out.pop();
  return out.length >= 3 ? out : ring;
}

/** Proud strips w wide and d deep at both ends of an edge (corner pilasters), on edges at least 3 strips long. */
export function cornerStrips(M: Modern, e: Edge, y0: number, y1: number, o: { w: number; d: number; mat: MKey }) {
  if (e.len < o.w * 3 || y1 - y0 < 0.5) return;
  M.wallBox(o.mat, e, 0, o.w, y0, y1, o.d);
  M.wallBox(o.mat, e, e.len - o.w, e.len, y0, y1, o.d);
}

export interface ArcadeOpts {
  /** opening spacing, opening share of the bay, opening and lit materials, pier material and depth */
  bay: number; open?: MKey; lit?: MKey; share?: number; width?: number;
  pier?: MKey | null; pierD?: number; arch?: boolean; off?: number;
  /** piers as flat strips just proud of the wall (2 triangles) instead of boxes (10) */
  flat?: boolean;
}

/** A crown storey: tall openings with round heads (a 2-triangle fan) between proud piers, lit warm at night. */
export function arcade(M: Modern, e: Edge, y0: number, y1: number, o: ArcadeOpts) {
  const L = e.len, h = y1 - y0;
  if (L < 2.5 || h < 1.5) return;
  const nb = Math.max(1, Math.round(L / o.bay)), bw = L / nb, ow = bw * (o.width ?? 0.56), off = o.off ?? 0.05;
  const n3: V3 = [e.n[0], 0, e.n[1]];
  for (let j = 0; j < nb; j++) {
    const uc = (j + 0.5) * bw;
    const mat = M.rand() < (o.share ?? 0.85) ? o.lit ?? warm('darkGlass') : o.open ?? 'darkGlass';
    const archH = o.arch === false ? 0 : Math.min(ow / 2, h * 0.3);
    const spring = y1 - 0.35 - archH;
    M.wallQuad(mat, e, uc - ow / 2, uc + ow / 2, y0 + 0.35, spring, off);
    if (archH > 0) {
      const c = at(e, uc, off);
      const P = (t: number): V3 => { const p = at(e, uc + Math.cos(t) * ow / 2, off); return [p[0], spring + Math.sin(t) * archH, p[1]]; };
      const C: V3 = [c[0], spring, c[1]];
      for (let k = 0; k < 2; k++) M.G.triF(mat, C, P((k / 2) * Math.PI), P(((k + 1) / 2) * Math.PI), n3);
    }
  }
  if (o.pier !== null) {
    const pw = Math.min(0.6, bw * 0.16);
    for (let j = 1; j < nb; j++) {
      if (o.flat) M.wallQuad(o.pier ?? 'white', e, j * bw - pw / 2, j * bw + pw / 2, y0, y1, (o.pierD ?? 0.12));
      else M.wallBox(o.pier ?? 'white', e, j * bw - pw / 2, j * bw + pw / 2, y0, y1, o.pierD ?? 0.3);
    }
  }
}

// ================================================================================================== roofs

/** A hipped roof over an oriented rectangle (centre c, long axis angle ang, L by W), eaves at y, ridge rise above. */
export function hipRoof(M: Modern, c: V2, ang: number, L: number, W: number, y: number, rise: number, mat: MKey, o: { over?: number; soffit?: MKey } = {}) {
  const ov = o.over ?? 0.5, hl = L / 2 + ov, hw = W / 2 + ov, ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u: number, v: number, yy: number): V3 => [c[0] + u * ca - v * sa, yy, c[1] + u * sa + v * ca];
  const rl = Math.max(0, hl - hw);
  const A = P(-hl, -hw, y), B = P(hl, -hw, y), C = P(hl, hw, y), D = P(-hl, hw, y);
  const R1 = P(-rl, 0, y + rise), R2 = P(rl, 0, y + rise);
  const fv: V3 = [sa, 0.6, -ca], bv: V3 = [-sa, 0.6, ca], ru: V3 = [ca, 0.6, sa], lu: V3 = [-ca, 0.6, -sa];
  if (rl > 0.05) {
    M.G.quad(mat, A, B, R2, R1, fv);
    M.G.quad(mat, C, D, R1, R2, bv);
  } else {
    M.G.triF(mat, A, B, R2, fv);
    M.G.triF(mat, C, D, R1, bv);
  }
  M.G.triF(mat, B, C, R2, ru);
  M.G.triF(mat, D, A, R1, lu);
  M.G.quad(o.soffit ?? mat, A, B, C, D, [0, -1, 0]);
}

/** A spherical dome of base radius r rising `rise` above y, centred on c. */
export function domeCap(M: Modern, c: V2, r: number, y: number, rise: number, mat: MKey, seg = 12, rings = 4) {
  const R = (r * r + rise * rise) / (2 * rise), th = Math.asin(Math.min(1, r / R));
  const g = new THREE.SphereGeometry(R, seg, rings, 0, Math.PI * 2, 0, rise > R ? Math.PI - th : th).translate(c[0], y + rise - R, c[1]);
  M.G.add(mat, g);
  g.dispose();
}

export interface KioskOpts { wall?: MKey; trim?: MKey; cap?: 'dome' | 'pyramid' | 'flat'; capMat?: MKey; yaw?: number; open?: MKey }

/** A small square rooftop pavilion s wide and h tall standing at p on y: its body, a cornice slab and a cap. */
export function kiosk(M: Modern, p: V2, y: number, s: number, h: number, o: KioskOpts = {}) {
  const yaw = o.yaw ?? 0;
  M.G.box(o.wall ?? 'white', p[0], y + h / 2, p[1], s, h, s, yaw);
  if (o.open) {
    // the dark arch openings on the four faces read as one inset box
    M.G.box(o.open, p[0], y + h * 0.45, p[1], s * 1.02, h * 0.55, s * 0.5, yaw);
    M.G.box(o.open, p[0], y + h * 0.45, p[1], s * 0.5, h * 0.55, s * 1.02, yaw);
  }
  M.G.box(o.trim ?? 'white', p[0], y + h + 0.15, p[1], s + 0.5, 0.3, s + 0.5, yaw);
  const cap = o.cap ?? 'dome', capMat = o.capMat ?? 'white';
  if (cap === 'dome') domeCap(M, p, s * 0.46, y + h + 0.3, s * 0.5, capMat, 8, 2);
  else if (cap === 'pyramid') hipRoof(M, p, -yaw, s, s, y + h + 0.3, s * 0.55, capMat, { over: 0.2 });
}

/** A pediment on a parapet: a triangle or a round hump w wide and h tall at u along the edge, standing on y. */
export function gable(M: Modern, e: Edge, u: number, w: number, y: number, h: number, mat: MKey, o: { round?: boolean; off?: number; t?: number } = {}) {
  const off = o.off ?? 0.05, t = o.t ?? 0.3;
  const pts: [number, number][] = [];
  if (o.round) for (let k = 0; k <= 4; k++) { const a = (k / 4) * Math.PI; pts.push([u - Math.cos(a) * w / 2, y + Math.sin(a) * h]); }
  else pts.push([u - w / 2, y], [u, y + h], [u + w / 2, y]);
  for (const s of [1, -1]) {
    const o2 = s > 0 ? off : off - t;
    const n: V3 = [e.n[0] * s, 0, e.n[1] * s];
    const P = (q: [number, number]): V3 => { const p = at(e, q[0], o2); return [p[0], q[1], p[1]]; };
    const base: V3 = P([u, y]);
    for (let k = 0; k + 1 < pts.length; k++) M.G.triF(mat, base, P(pts[k]), P(pts[k + 1]), n);
  }
  // the top edges, so the pediment has thickness seen from the side
  for (let k = 0; k + 1 < pts.length; k++) {
    const a = at(e, pts[k][0], off), b = at(e, pts[k + 1][0], off), a2 = at(e, pts[k][0], off - t), b2 = at(e, pts[k + 1][0], off - t);
    M.G.quad(mat, [a[0], pts[k][1], a[1]], [b[0], pts[k + 1][1], b[1]], [b2[0], pts[k + 1][1], b2[1]], [a2[0], pts[k][1], a2[1]], [0, 1, 0]);
  }
}

// ================================================================================================== outline tools

/** The n convex corners of a ring furthest from its centre, at least sep metres apart. */
export function outerCorners(ring: V2[], n: number, sep = 8): V2[] {
  const c = centreOf(ring), s = Math.sign(signedArea(ring)) || 1, cand: { p: V2; d: number }[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[(i + ring.length - 1) % ring.length], p = ring[i], b = ring[(i + 1) % ring.length];
    const cross = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]);
    if (cross * s <= 0) continue;
    cand.push({ p, d: Math.hypot(p[0] - c[0], p[1] - c[1]) });
  }
  cand.sort((x, y) => y.d - x.d);
  const out: V2[] = [];
  for (const q of cand) {
    if (out.length >= n) break;
    if (out.some((o) => Math.hypot(o[0] - q.p[0], o[1] - q.p[1]) < sep)) continue;
    out.push(q.p);
  }
  return out;
}

function signedArea(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}

/** An oriented rectangle round a footprint's centre, fu of its length and fv of its width (capped), with its frame. */
export function centralBox(ring: V2[], fu: number, fv: number, maxL = 18, maxW = 12): { c: V2; ang: number; L: number; W: number; ring: V2[] } {
  const ax = axes(ring);
  const L = Math.min(maxL, (ax.u1 - ax.u0) * fu), W = Math.min(maxW, (ax.v1 - ax.v0) * fv);
  // centre on the footprint's centroid (inside notched plans the bounding-box centre can fall outside)
  const c = centreOf(ring);
  const P = (u: number, v: number): V2 => [c[0] + u * ax.ca - v * ax.sa, c[1] + u * ax.sa + v * ax.ca];
  return { c, ang: ax.ang, L, W, ring: [P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, W / 2), P(-L / 2, W / 2)] };
}

/**
 * A ring with the long edges broken into modules about `step` long, every other module recessed `depth` into the
 * footprint (the joints and bays of a row of linked towers). Edges shorter than minLen are kept as they are.
 */
export function serrate(ring: V2[], step: number, depth: number, minLen: number): V2[] {
  const out: V2[] = [];
  for (const e of ringEdges(ring, 0.05)) {
    out.push(e.a);
    if (e.len < minLen) continue;
    const n = Math.max(3, Math.round(e.len / step) | 1);
    for (let k = 1; k < n; k += 2) {
      const u0 = (k * e.len) / n, u1 = ((k + 1) * e.len) / n;
      out.push(at(e, u0, 0), at(e, u0, -depth), at(e, u1, -depth), at(e, u1, 0));
    }
  }
  return out;
}

/** The share of a ring's area left after an inset (to decide whether a set-back tier still makes sense). */
export function insetShare(ring: V2[], d: number): number {
  const r = inset(ring, d);
  return r.length >= 3 ? ringArea(r) / Math.max(1, ringArea(ring)) : 0;
}

export { ringEdges };
