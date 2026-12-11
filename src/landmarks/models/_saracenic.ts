// Shared helpers for the phase 3 Indo-Saracenic and colonial civic models (Egmore station, the Government Museum
// campus, Vivekanandar Illam). Never loaded as a landmark.
//
// Everything lands in a Parts collector (one merged mesh per material), like the _heritage helpers it builds on:
// free triangles (Tris), cusped arches, battlement cresting, half domes, per-facing walls, rail clearance tests
// and small figures (statues, dinosaur models).
import * as THREE from 'three';
import type { MatName } from '../kit';
import { Parts, type V2, flat } from './_towers';
import { type Edge, type Plan, along, band, domeProf, edgesOf, openings, parapet, roof, rotPt, walls } from './_heritage';

export type V3 = [number, number, number];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Free triangles per material with flat normals, flushed into a Parts collector. */
export class Tris {
  private bufs = new Map<MatName, number[]>();
  private arr(m: MatName) {
    let a = this.bufs.get(m);
    if (!a) { a = []; this.bufs.set(m, a); }
    return a;
  }
  tri(m: MatName, a: V3, b: V3, c: V3) { this.arr(m).push(...a, ...b, ...c); }
  /** Triangle turned to face along hint (optionally both ways). */
  triF(m: MatName, a: V3, b: V3, c: V3, hint: V3, two = false) {
    const n = cross(sub(b, a), sub(c, a));
    if (Math.hypot(...n) < 1e-7) return;
    if (dot(n, hint) < 0) this.tri(m, a, c, b); else this.tri(m, a, b, c);
    if (two) { if (dot(n, hint) < 0) this.tri(m, a, b, c); else this.tri(m, a, c, b); }
  }
  /** Quad a-b-c-d (in order around it) turned to face along hint. */
  quad(m: MatName, a: V3, b: V3, c: V3, d: V3, hint: V3, two = false) {
    this.triF(m, a, b, c, hint, two);
    this.triF(m, a, c, d, hint, two);
  }
  /** A slab between two ground points (centre line a-b), width w, from y0a/y0b (bottom at each end) of thickness t. */
  slab(m: MatName, a: V2, b: V2, ya: number, yb: number, w: number, t: number, sides: MatName = m) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    const nx = -dz / l * (w / 2), nz = dx / l * (w / 2);
    const A0: V3 = [a[0] + nx, ya, a[1] + nz], A1: V3 = [a[0] - nx, ya, a[1] - nz];
    const B0: V3 = [b[0] + nx, yb, b[1] + nz], B1: V3 = [b[0] - nx, yb, b[1] - nz];
    const up = (p: V3): V3 => [p[0], p[1] + t, p[2]];
    this.quad(m, up(A0), up(B0), up(B1), up(A1), [0, 1, 0]);
    this.quad(sides, A0, B0, B1, A1, [0, -1, 0]);
    this.quad(sides, A0, B0, up(B0), up(A0), [nx, 0, nz]);
    this.quad(sides, A1, B1, up(B1), up(A1), [-nx, 0, -nz]);
    this.quad(sides, A0, A1, up(A1), up(A0), [-dx, 0, -dz]);
    this.quad(sides, B0, B1, up(B1), up(B0), [dx, 0, dz]);
  }
  get count() { let n = 0; for (const a of this.bufs.values()) n += a.length / 9; return n; }
  flush(P: Parts) {
    for (const [m, a] of this.bufs) {
      if (!a.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
      g.computeVertexNormals();
      P.add(m, g);
    }
    this.bufs.clear();
  }
}

/**
 * Cusped (multifoil) arch outline of width w and total height h, base at y = 0. The head is a round or pointed
 * arch whose intrados is broken into `lobes` scallops, the Mughal and Indo-Saracenic window head.
 */
export function cuspedArch(w: number, h: number, lobes = 5, point = 1.15): THREE.Shape {
  const a = w / 2, R = a * Math.max(1, point);
  const rise = Math.sqrt(R * R - (R - a) * (R - a));
  const s = Math.max(0, h - rise);
  const pts: [number, number][] = [];
  // arc points from the right spring over the top to the left spring (two centred arcs when pointed)
  const n = lobes * 2;
  const depth = w * 0.07;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let x: number, y: number, cx: number, cy: number;
    if (t <= 0.5) {
      const c = a - R, ang = Math.acos(-c / R) * (t / 0.5);
      x = c + R * Math.cos(ang); y = s + R * Math.sin(ang); cx = c; cy = s;
    } else {
      const c = R - a, a0 = Math.acos(-c / R), ang = a0 + (Math.PI - a0) * ((t - 0.5) / 0.5);
      x = c + R * Math.cos(ang); y = s + R * Math.sin(ang); cx = c; cy = s;
    }
    // odd points are the lobe bottoms (pulled in towards the arc centre), even ones the cusp tips
    if (i % 2 === 1 && i !== 0 && i !== n) {
      const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
      x -= (dx / l) * -depth * 0.4; y -= (dy / l) * -depth * 0.4;
    } else if (i !== 0 && i !== n) {
      const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
      x -= (dx / l) * depth; y -= (dy / l) * depth;
    }
    pts.push([x, y]);
  }
  const sh = new THREE.Shape();
  sh.moveTo(-a, 0);
  sh.lineTo(a, 0);
  sh.lineTo(a, s);
  for (const [x, y] of pts.slice(1)) sh.lineTo(x, y);
  sh.closePath();
  return sh;
}

/** Elliptical (flat segmental) arch outline: straight bottom from -w/2 to w/2 and a head of the given rise. */
export function ellipseArch(w: number, rise: number, seg = 10): THREE.Shape {
  const a = w / 2;
  const sh = new THREE.Shape();
  sh.moveTo(-a, 0);
  sh.lineTo(a, 0);
  for (let i = 1; i < seg; i++) {
    const t = (i / seg) * Math.PI;
    sh.lineTo(a * Math.cos(t), rise * Math.sin(t));
  }
  sh.closePath();
  return sh;
}

/** Window or arcade openings of any outline along edges (one per bay), with an optional surround outline. */
export function openingsBy(P: Parts, rand: () => number, es: Edge[], shape: THREE.Shape, o: {
  y: number; bay: number; w: number; lit?: number; dark?: MatName; frame?: THREE.Shape; frameMat?: MatName; fy?: number;
  margin?: number; minLen?: number; out?: number; skip?: (p: V2, e: Edge) => boolean; group?: number; gap?: number;
}) {
  const margin = o.margin ?? 0.6, out = o.out ?? 0.07;
  const geo = new THREE.ShapeGeometry(shape, 1);
  const fgeo = o.frame ? new THREE.ShapeGeometry(o.frame, 1) : null;
  const grp = o.group ?? 1, gap = o.gap ?? o.w * 1.25;
  let n = 0;
  for (const e of es) {
    const usable = e.len - 2 * margin;
    if (usable < (o.minLen ?? o.w * grp + 0.6)) continue;
    const k = Math.max(1, Math.round(usable / o.bay));
    for (let i = 0; i < k; i++) {
      const s0 = margin + ((i + 0.5) * usable) / k;
      for (let g = 0; g < grp; g++) {
        const s = s0 + (g - (grp - 1) / 2) * gap;
        const p = along(e, s, out);
        if (o.skip?.(p, e)) continue;
        const mat: MatName = rand() < (o.lit ?? 0) ? 'windowLit' : (o.dark ?? 'darkGlass');
        P.add(mat, geo.clone().rotateY(e.ang).translate(p[0], o.y, p[1]));
        if (fgeo) {
          const q = along(e, s, out * 0.5);
          P.add(o.frameMat ?? 'white', fgeo.clone().rotateY(e.ang).translate(q[0], o.fy ?? o.y - 0.15, q[1]));
        }
        n++;
      }
    }
  }
  geo.dispose();
  fgeo?.dispose();
  return n;
}

/** Walls of a plan from y0 to y1 with the material picked per edge (by facing, say). */
export function wallsBy(T: Tris, plan: Plan, y0: number, y1: number, pick: (e: Edge) => MatName | null) {
  const rings: [V2[], boolean][] = [[plan.outer, false], ...plan.holes.map((h) => [h, true] as [V2[], boolean])];
  for (const [ring, hole] of rings) {
    for (const e of edgesOf(ring, hole)) {
      const m = pick(e);
      if (!m) continue;
      T.quad(m, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [e.n[0], 0, e.n[1]]);
    }
  }
}

/** Battlement cresting: a row of small two-sided merlons standing on the parapet coping along every edge. */
export function cresting(T: Tris, mat: MatName, es: Edge[], y: number, o: { h: number; w: number; pitch: number; out?: number; skip?: (p: V2) => boolean }) {
  const out = o.out ?? 0.05;
  for (const e of es) {
    const k = Math.floor(e.len / o.pitch);
    if (k < 1) continue;
    const pad = (e.len - k * o.pitch) / 2;
    for (let i = 0; i < k; i++) {
      const s = pad + (i + 0.5) * o.pitch;
      const c = along(e, s, out);
      if (o.skip?.(c)) continue;
      const hw = o.w / 2;
      const a: V3 = [c[0] - e.t[0] * hw, y, c[1] - e.t[1] * hw], b: V3 = [c[0] + e.t[0] * hw, y, c[1] + e.t[1] * hw];
      // a stepped merlon: the shoulders and a raised middle
      T.quad(mat, a, b, [b[0], y + o.h * 0.6, b[2]], [a[0], y + o.h * 0.6, a[2]], [e.n[0], 0, e.n[1]], true);
      T.triF(mat, [a[0], y + o.h * 0.6, a[2]], [b[0], y + o.h * 0.6, b[2]], [c[0], y + o.h, c[1]], [e.n[0], 0, e.n[1]], true);
    }
  }
}

/** Half dome against a wall: the back half of a lathe (faces away from the wall's outward angle ang). */
export function halfDome(P: Parts, mat: MatName, x: number, y: number, z: number, r: number, h: number, ang: number, kind: 'round' | 'bulb' | 'onion' = 'round', seg = 12) {
  const prof = domeProf(r, h, kind, 6).map(([rr, yy]) => new THREE.Vector2(Math.max(0.001, rr), yy));
  // phi in [pi/2, 3pi/2] is the -z half of the lathe; turn it so the open side looks along ang
  const g = flat(new THREE.LatheGeometry(prof, seg, Math.PI / 2, Math.PI));
  g.rotateY(ang);
  g.translate(x, y, z);
  P.add(mat, g);
}

/** Distance from a point to the nearest of a set of polylines (rails, platform edges). */
export function lineDist(p: V2, lines: V2[][]): number {
  let best = Infinity;
  for (const l of lines) {
    for (let i = 0; i + 1 < l.length; i++) {
      const [ax, az] = l[i], [bx, bz] = l[i + 1];
      const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
      const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / L)) : 0;
      best = Math.min(best, Math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz));
    }
  }
  return best;
}

/** z of a polyline at x (linear between vertices), or null outside its x range. */
export function zAt(line: V2[], x: number): number | null {
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i], [bx, bz] = line[i + 1];
    if ((x - ax) * (x - bx) <= 0 && ax !== bx) return az + ((x - ax) / (bx - ax)) * (bz - az);
  }
  return null;
}

/** Least-squares circle through a set of points (Kasa fit): centre and radius. */
export function fitCircle(pts: V2[]): { c: V2; r: number } {
  // minimise sum (x^2 + z^2 + D x + E z + F)^2 through the 3x3 normal equations
  let sxx = 0, sxz = 0, szz = 0, sx = 0, sz = 0, sxw = 0, szw = 0, sw = 0;
  const n = pts.length;
  for (const [x, z] of pts) {
    const w = -(x * x + z * z);
    sxx += x * x; sxz += x * z; szz += z * z; sx += x; sz += z; sxw += x * w; szw += z * w; sw += w;
  }
  const A = [[sxx, sxz, sx], [sxz, szz, sz], [sx, sz, n]], B = [sxw, szw, sw];
  const det = (m: number[][]) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const d0 = det(A);
  if (Math.abs(d0) < 1e-9) { const b = bounds(pts); return { c: [b.cx, b.cz], r: Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 }; }
  const col = (k: number) => A.map((row, i) => row.map((v, j) => (j === k ? B[i] : v)));
  const D = det(col(0)) / d0, E = det(col(1)) / d0, F = det(col(2)) / d0;
  const c: V2 = [-D / 2, -E / 2];
  return { c, r: Math.sqrt(Math.max(0, c[0] * c[0] + c[1] * c[1] - F)) };
}

/** Axis-aligned bounds of a set of points. */
export function bounds(pts: V2[]) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return { x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2 };
}

/** Centroid of a ring (area weighted). */
export function centroid(r: V2[]): V2 {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0; i < r.length; i++) {
    const [x0, z0] = r[i], [x1, z1] = r[(i + 1) % r.length];
    const c = x0 * z1 - x1 * z0;
    a += c; cx += (x0 + x1) * c; cz += (z0 + z1) * c;
  }
  if (Math.abs(a) < 1e-9) { const b = bounds(r); return [b.cx, b.cz]; }
  return [cx / (3 * a), cz / (3 * a)];
}

/** Clip a ring to one side of an axis line (axis 0: x = v, axis 1: z = v); keep the side above v when keepHi. */
export function clipAxis(ring: V2[], axis: 0 | 1, v: number, keepHi: boolean): V2[] {
  const inside = (p: V2) => (keepHi ? p[axis] >= v : p[axis] <= v);
  const out: V2[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib) {
      const t = (v - a[axis]) / (b[axis] - a[axis]);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

/** Drop spikes (a vertex where the outline doubles back on itself) and repeated points, e.g. after clipping. */
export function despike(ring: V2[], eps = 0.05): V2[] {
  let r = ring.slice();
  for (let pass = 0; pass < 4; pass++) {
    const out: V2[] = [];
    for (let i = 0; i < r.length; i++) {
      const p0 = out.length ? out[out.length - 1] : r[(i - 1 + r.length) % r.length], p1 = r[i], p2 = r[(i + 1) % r.length];
      const ax = p1[0] - p0[0], az = p1[1] - p0[1], bx = p2[0] - p1[0], bz = p2[1] - p1[1];
      const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
      if (la < eps) continue;
      if (lb > eps && Math.abs(ax * bz - az * bx) / (la * lb) < 0.02 && ax * bx + az * bz < 0) continue;
      out.push(p1);
    }
    if (out.length === r.length) break;
    r = out;
  }
  return r;
}

/** Distance from a point to a closed ring's edges. */
export function ringDist(p: V2, ring: V2[]): number {
  return lineDist(p, [[...ring, ring[0]]]);
}

/** A fan roof: every edge of a ring joined to an apex (cone, hipped dome or pyramid over a star-shaped plan). */
export function fanRoof(T: Tris, mat: MatName, ring: V2[], y: number, apex: V3, two = false) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const mx = (a[0] + b[0]) / 2 - apex[0], mz = (a[1] + b[1]) / 2 - apex[2];
    T.triF(mat, [a[0], y, a[1]], [b[0], y, b[1]], apex, [mx, Math.hypot(mx, mz) * 0.8, mz], two);
  }
}

/**
 * A hipped roof over a rectangle (x0..x1, z0..z1 in a frame turned by th, see rotPt) from the eaves at y to a ridge
 * rise higher, the ridge along the long side. gable = true runs the ridge to the ends (gabled, with vertical end triangles).
 */
export function hipRoof(T: Tris, mat: MatName, x0: number, z0: number, x1: number, z1: number, y: number, rise: number, over = 0.4, th = 0, gable = false) {
  x0 -= over; z0 -= over; x1 += over; z1 += over;
  const alongX = x1 - x0 >= z1 - z0;
  const h = gable ? 0 : (alongX ? z1 - z0 : x1 - x0) / 2;
  const m = (u: number, yy: number, v: number): V3 => { const q = rotPt([u, v], -th); return [q[0], yy, q[1]]; };
  const r0 = alongX ? m(x0 + h, y + rise, (z0 + z1) / 2) : m((x0 + x1) / 2, y + rise, z0 + h);
  const r1 = alongX ? m(x1 - h, y + rise, (z0 + z1) / 2) : m((x0 + x1) / 2, y + rise, z1 - h);
  const A = m(x0, y, z0), B = m(x1, y, z0), C = m(x1, y, z1), D = m(x0, y, z1);
  const up = (n: V2): V3 => { const q = rotPt(n, -th); return [q[0], 1, q[1]]; };
  if (alongX) {
    T.quad(mat, A, B, r1, r0, up([0, -1])); T.quad(mat, D, C, r1, r0, up([0, 1]));
    T.triF(mat, A, D, r0, up([-1, 0]), gable); T.triF(mat, B, C, r1, up([1, 0]), gable);
  } else {
    T.quad(mat, A, D, r1, r0, up([-1, 0])); T.quad(mat, B, C, r1, r0, up([1, 0]));
    T.triF(mat, A, B, r0, up([0, -1]), gable); T.triF(mat, D, C, r1, up([0, 1]), gable);
  }
}

/**
 * A plain block on a mapped footprint: walls, plinth, cornice, parapet, terrace and a row of windows per storey.
 * With hip (and a Tris batch) a nearly rectangular block gets a tiled hipped roof instead of the parapet and terrace.
 */
export function plainBlock(P: Parts, rand: () => number, ring: V2[], o: {
  h: number; wall: MatName; trim: MatName; roof: MatName; storeys?: number; arched?: boolean; par?: number; win?: number; lit?: number;
  hip?: { T: Tris; mat: MatName; th: number };
}) {
  const plan: Plan = { outer: ring, holes: [] };
  walls(P, o.wall, plan, -1.5, o.h);
  band(P, 'stone', plan, -1.5, 0.5, 0.2);
  band(P, o.trim, plan, o.h - 0.45, o.h, 0.3);
  let hipped = false;
  if (o.hip) {
    const R = ring.map((p) => rotPt(p, o.hip!.th)), b = bounds(R);
    let a = 0;
    for (let i = 0; i < R.length; i++) { const [x0, z0] = R[i], [x1, z1] = R[(i + 1) % R.length]; a += x0 * z1 - x1 * z0; }
    const w = b.x1 - b.x0, d = b.z1 - b.z0;
    if (ring.length <= 8 && Math.abs(a / 2) > 0.9 * w * d && Math.min(w, d) > 5) {
      roof(P, o.roof, plan, o.h - 0.02);
      hipRoof(o.hip.T, o.hip.mat, b.x0, b.z0, b.x1, b.z1, o.h, Math.min(w, d) * 0.28, 0.6, o.hip.th);
      hipped = true;
    }
  }
  if (!hipped) {
    if (o.par) { parapet(P, o.wall, o.trim, plan, o.h, o.par, 0.3); roof(P, o.roof, plan, o.h + 0.05, 0.3); } else roof(P, o.roof, plan, o.h);
  }
  const n = o.storeys ?? Math.max(1, Math.round((o.h - 0.6) / 3.6));
  const sh = (o.h - 0.6) / n;
  const es = edgesOf(ring);
  for (let i = 0; i < n; i++) {
    if (i > 0) band(P, o.trim, plan, i * sh - 0.12, i * sh + 0.12, 0.12);
    openings(P, rand, es, { y: i * sh + sh * 0.22, h: sh * 0.56, w: o.win ?? 1.4, bay: 3.4, point: o.arched ? 1 : 0, seg: 3, lit: o.lit ?? 0.3, minLen: 2.6 });
  }
}

/**
 * Octagonal brick turret with an open lantern and a dome (the museum's corner turrets): shaft, cornice,
 * eight posts, a cap ring, the dome and a finial. Returns the top height.
 */
export function turret(P: Parts, x: number, z: number, o: { r: number; y0: number; y1: number; lantern: number; dome: number; body: MatName; trim: MatName; domeMat: MatName; tip?: MatName; sides?: number }): number {
  const sides = o.sides ?? 8;
  const sh = (r: number, a: number, b: number, open = true) => {
    const g = new THREE.CylinderGeometry(r, r, b - a, sides, 1, open, Math.PI / sides);
    g.translate(x, (a + b) / 2, z);
    return flat(g);
  };
  P.add(o.body, sh(o.r, o.y0, o.y1));
  P.add(o.trim, sh(o.r + 0.2, o.y1 - 0.35, o.y1 + 0.1, false));
  const l0 = o.y1 + 0.1, l1 = l0 + o.lantern;
  for (let k = 0; k < sides; k++) {
    const a = (k / sides) * Math.PI * 2 + Math.PI / sides;
    const px = x + Math.sin(a) * (o.r - 0.15), pz = z + Math.cos(a) * (o.r - 0.15);
    P.box(o.trim, px - 0.12, l0, pz - 0.12, px + 0.12, l1, pz + 0.12);
  }
  P.add(o.body, sh(o.r * 0.55, l0, l1));
  P.add(o.trim, sh(o.r + 0.25, l1, l1 + 0.3, false));
  const prof = domeProf(o.r * 0.95, o.dome, 'bulb', 5).map(([rr, yy]) => new THREE.Vector2(Math.max(0.001, rr), yy));
  P.add(o.domeMat, flat(new THREE.LatheGeometry(prof, sides, Math.PI / sides)).translate(x, l1 + 0.3, z));
  const top = l1 + 0.3 + o.dome;
  if (o.tip) P.add(o.tip, new THREE.ConeGeometry(0.09, 0.9, 4, 1, true).translate(x, top + 0.35, z));
  return top;
}

// ------------------------------------------------------------------------------------------- figures

/**
 * A standing statue on a pedestal, stylised: plinth, die, figure (robe, torso, head) facing ang.
 * pose 'folded' gives arms folded across the chest (Vivekananda), 'staff' a walking figure with a staff (Gandhi).
 */
export function statue(P: Parts, x: number, z: number, y0: number, ang: number, o: {
  base: number; die: number; fig: number; stone?: MatName; body?: MatName; head?: MatName; pose?: 'folded' | 'staff' | 'plain' | 'raised'; turban?: MatName;
}) {
  const stone = o.stone ?? 'granite', body = o.body ?? 'darkGranite', head = o.head ?? body;
  const b = o.base;
  P.box(stone, x - b, y0, z - b, x + b, y0 + 0.6, z + b);
  P.box(stone, x - b * 0.72, y0 + 0.6, z - b * 0.72, x + b * 0.72, y0 + 0.6 + o.die, z + b * 0.72);
  P.box(stone, x - b * 0.8, y0 + 0.6 + o.die, z - b * 0.8, x + b * 0.8, y0 + 0.8 + o.die, z + b * 0.8);
  const fy = y0 + 0.8 + o.die, H = o.fig;
  const fx = Math.sin(ang), fz = Math.cos(ang), rx = Math.cos(ang), rz = -Math.sin(ang);
  // robe or legs: a tapered octagonal prism, then the torso and the head
  const robe = flat(new THREE.CylinderGeometry(H * 0.12, H * 0.16, H * 0.55, 8)).translate(0, H * 0.275, 0);
  const torso = flat(new THREE.CylinderGeometry(H * 0.13, H * 0.12, H * 0.27, 8)).translate(0, H * 0.55 + H * 0.135, 0);
  const headG = flat(new THREE.IcosahedronGeometry(H * 0.075, 1)).translate(0, H * 0.9, 0);
  const parts: [MatName, THREE.BufferGeometry][] = [[body, robe], [body, torso], [head, headG]];
  if (o.pose === 'folded') {
    parts.push([body, new THREE.BoxGeometry(H * 0.3, H * 0.07, H * 0.1).translate(0, H * 0.66, H * 0.1)]);
    if (o.turban) parts.push([o.turban, flat(new THREE.CylinderGeometry(H * 0.085, H * 0.08, H * 0.07, 8)).translate(0, H * 0.96, 0)]);
  } else if (o.pose === 'staff') {
    parts.push([body, new THREE.CylinderGeometry(H * 0.012, H * 0.012, H * 0.95, 4).translate(H * 0.22, H * 0.47, H * 0.08)]);
    parts.push([body, new THREE.BoxGeometry(H * 0.05, H * 0.3, H * 0.05).rotateZ(0.35).translate(H * 0.17, H * 0.62, H * 0.04)]);
  } else if (o.pose === 'raised') {
    // the right arm raised high, the left at the side
    parts.push([body, new THREE.BoxGeometry(H * 0.06, H * 0.36, H * 0.07).rotateZ(-0.25).translate(-H * 0.18, H * 0.92, 0)]);
    parts.push([body, new THREE.BoxGeometry(H * 0.06, H * 0.3, H * 0.07).rotateZ(0.12).translate(H * 0.16, H * 0.55, 0)]);
    if (o.turban) parts.push([o.turban, flat(new THREE.CylinderGeometry(H * 0.085, H * 0.08, H * 0.07, 8)).translate(0, H * 0.96, 0)]);
  } else {
    parts.push([body, new THREE.BoxGeometry(H * 0.32, H * 0.06, H * 0.08).translate(0, H * 0.62, 0)]);
  }
  for (const [m, geo] of parts) {
    // turn to face ang (the figure is modelled facing +z)
    geo.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(rx, 0, rz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(fx, 0, fz)));
    geo.translate(x, fy, z);
    P.add(m, geo);
  }
}

/** A life-size dinosaur model, stylised: body, neck and head, tail, four or two legs, plates for a stegosaurus. */
export function dinosaur(P: Parts, kind: 'stegosaurus' | 'tyrannosaurus', x: number, z: number, y0: number, ang: number, mat: MatName, accent: MatName) {
  const geos: [MatName, THREE.BufferGeometry][] = [];
  const box = (m: MatName, w: number, h: number, d: number, px: number, py: number, pz: number, rx = 0) =>
    geos.push([m, new THREE.BoxGeometry(w, h, d).rotateX(rx).translate(px, py, pz)]);
  if (kind === 'stegosaurus') {
    // about 7 m long and 4 m to the top of the plates; body along +z (the head end)
    geos.push([mat, flat(new THREE.SphereGeometry(1, 8, 5)).scale(1.0, 0.95, 2.0).translate(0, 2.0, 0)]);
    geos.push([mat, flat(new THREE.ConeGeometry(0.6, 3.2, 6)).rotateX(-Math.PI / 2 - 0.25).translate(0, 1.7, -3.3)]);
    geos.push([mat, flat(new THREE.ConeGeometry(0.35, 1.6, 6)).rotateX(Math.PI / 2 + 0.5).translate(0, 1.45, 2.4)]);
    box(mat, 0.4, 0.35, 0.6, 0, 1.05, 3.1);
    for (const [lx, lz, h] of [[0.6, 1.2, 1.3], [-0.6, 1.2, 1.3], [0.6, -1.1, 1.6], [-0.6, -1.1, 1.6]] as const) box(mat, 0.42, h, 0.48, lx, h / 2, lz);
    for (let i = 0; i < 7; i++) {
      const t = i / 6, pz = -2.4 + t * 4.0, ph = 0.6 + Math.sin(t * Math.PI) * 0.7;
      const s = new THREE.Shape(); s.moveTo(-0.45, 0); s.lineTo(0.45, 0); s.lineTo(0, ph); s.closePath();
      const py = 2.0 + 0.95 * Math.sqrt(Math.max(0, 1 - ((pz) / 2.0) ** 2)) - 0.15;
      geos.push([accent, new THREE.ShapeGeometry(s).rotateY(Math.PI / 2).translate(0, py, pz)]);
    }
  } else {
    // about 9 m long and 4 m tall, upright stance
    geos.push([mat, flat(new THREE.SphereGeometry(1, 8, 5)).scale(0.85, 1.0, 1.9).rotateX(-0.35).translate(0, 2.9, 0)]);
    geos.push([mat, flat(new THREE.ConeGeometry(0.7, 4.4, 6)).rotateX(-Math.PI / 2 - 0.12).translate(0, 2.4, -3.6)]);
    box(mat, 0.75, 0.9, 1.5, 0, 4.3, 2.0, -0.2);
    box(mat, 0.6, 0.35, 1.2, 0, 3.75, 2.25, -0.1);
    for (const lx of [0.45, -0.45]) { box(mat, 0.5, 2.2, 0.6, lx, 1.1, -0.2); box(mat, 0.45, 0.2, 0.9, lx, 0.1, 0.1); }
    box(mat, 0.12, 0.12, 0.6, 0.45, 2.9, 1.5, 0.6);
    box(mat, 0.12, 0.12, 0.6, -0.45, 2.9, 1.5, 0.6);
  }
  const m = new THREE.Matrix4().makeRotationY(ang).setPosition(x, y0, z);
  for (const [mm, g] of geos) P.add(mm, g.applyMatrix4(m));
}
