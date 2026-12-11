// Shared helpers for the Pallava monuments of the 7th and 8th centuries (Mamallapuram and Kanchipuram): bare granite
// and sandstone, stepped pyramidal vimanas whose storeys carry a hara of miniature pavilions (square domed kutas at
// the corners, barrel-roofed shalas in the middle), an octagonal or round crowning sikhara with its stupi, rearing
// lion (vyala) pilasters, apsidal (gajaprishta) shrines, wagon-vault roofs, the thatch-like kutagara hut roof,
// monolithic animals (elephant, lion, Nandi), rows of Nandis on walls, and rock: boulders and whaleback outcrops.
// Never loaded as a landmark (files starting with "_" are helpers).
//
// ------------------------------------------------------------------------------------------------ API
//   const P = new Pal(kit, seed)    collects one landmark: a flat-shaded triangle soup per palette material plus
//                                   one InstancedMesh per (unit part, material). P.build(group) at the end;
//                                   P.mark() counts triangles so far (for budgeting a part); P.rand() / r() / pick().
//   place(x, y, z, face, s)         frame matrix: a part built facing +z is turned so its front looks along `face`
//                                   (radians about +y: 0 = model +z, PI/2 = model +x, as faceAngle() in _towers).
//   new GB()                        small geometry builder (tri, quad, frustum, box, lathe, ellipsoid, prism, seg)
//                                   for custom shapes; P.gb(mat, gb, M) adds it in frame M; P.box / P.frustum / P.geo.
//   P.put(kind, mat, M, x, y, z, turn, sx, sy, sz)   one instance of a unit part (each stands on y = 0, faces +z):
//       'kuta'    square pavilion with an octagonal dome, 1 m wide (hara corners, subshrine tops)
//       'shala'   oblong barrel-roofed pavilion, 1 m long along x, 0.5 m deep (hara middles)
//       'nandi'   recumbent bull, 1 m long        'lion'    seated (sejant) lion, 1 m tall
//       'vyala'   rearing-lion pilaster, 1 m tall, against a wall at z = 0
//       'pillar'  Pallava pillar on a seated lion, 1 m tall      'figure'  standing figure, 1 m (relief, niches)
//       'bhuta'   squat dwarf, 1 m                'boulder0..2'  rock lumps of radius 1 with a flat underside
//       'rubble0..1'  low-detail stones (20 triangles)               'post'    fence post, 0.1 m square, 1 m
//       'gaja'    small standing elephant, 1 m long (plinth friezes)
//       relief blocks (flat silhouettes, 1 m deep centred on z = 0; scale z for how far they stand proud, a half
//       turn mirrors them): 'rStand' figure, 'rFly' celestial flying towards +x, 'rSit' seated sage, 'rBeast'
//       walking towards +x, 'rNaga' hooded Naga, 'rAscetic' on one leg with raised arms, 'rCat' on its hind legs,
//       'rElephant' an elephant in deep relief walking towards +x (1 m long, 0.72 m tall)
//   PMat: a palette name, or the name with a trailing "*" for its floodlit copy (Kit.lit, glows at night)
//   floodlight(P, from, to, r, seg, cone)    ground lamp housing with a glowing face, optionally its light cone
//   fence(P, pts, o)                         posts and two rails along a mapped line or ring
//   slab(P, m, M, a, b, y0, y1, t)           a straight wall between two ground points
//   row(P, kind, m, M, a, b, y, step, n, o)  figures in a row along a wall top, facing n (Nandis on compound walls)
//   adhishthana(P, m, M, w, d, yb, yt)       moulded plinth (upana, kumuda roll, pattika)
//   kapota(P, m, M, w, d, y, h, over)        overhanging roll cornice; returns the roof level
//   hara(P, m, M, w, d, y, u, o)             parapet of kutas and shalas on a storey's roof edge
//   vimana(P, o)                             the whole stepped tower: plinth, pilastered ground storey with door,
//                                            niches and vyala corners (or `open`: a pillared verandah all round, as
//                                            on the Dharmaraja ratha), `talas` storeys with cornices and haras (or
//                                            corner lions / bhutas / Nandis), griva, sikhara and stupi; `wash` adds
//                                            additive shells that make a floodlit tower glow at night. Returns heights.
//   crown(P, m, M, y, o)                     griva + sikhara ('oct', 'round', 'square') + stupi
//   shalaRoof(P, m, M, len, wid, y, h, o)    wagon vault along x with horseshoe gable ends and ridge finials
//   apsidal(len, wid, seg) / gajaprishta(P, m, M, len, wid, y, h)   apsidal plan and its elephant-back roof
//   hutRoof(P, m, M, w, d, y, h)             Draupadi's curved four-sided kutagara roof
//   elephant(g, L, H, o) / lionFigure(g, H) / bullFigure(g, L)   sculpture into a GB (front +z)
//   boulder(seed, detail)                    one unique rock lump (radius 1)
//   rockDome(P, m, ring, o)                  whaleback outcrop over a mapped bare-rock ring (height field on a grid,
//                                            kept clear of mapped buildings); returns { tris, at(x, z) } to seat things
//   scatterBoulders(P, m, pts, o)            instanced stones seated on a surface
//   faceFrame(ring, want) / orient(ring)     a mapped footprint as a frame turned to the wall side facing `want`
//   noise2, inRing, ringDist, bounds, area   small utilities
import * as THREE from 'three';
import type { Kit, MatName } from '../kit';
import { rng } from './_towers';

export type V2 = [number, number];
export type V3 = [number, number, number];

const UP = new THREE.Vector3(0, 1, 0);
const TAU = Math.PI * 2;

/** Frame matrix: position (x, y, z), front turned to look along `face`, scaled. */
export function place(x: number, y: number, z: number, face = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, face),
    new THREE.Vector3(sx, sy, sz));
}

// ------------------------------------------------------------------------------------- utilities

/** Smooth pseudo noise in about [-1, 1]. */
export function noise2(x: number, z: number, seed = 0): number {
  return 0.5 * Math.sin(x * 0.113 + seed) * Math.cos(z * 0.131 - seed * 1.7)
    + 0.3 * Math.sin(x * 0.271 - z * 0.233 + seed * 2.3)
    + 0.2 * Math.sin(x * 0.613 + z * 0.537 + seed * 3.1);
}

export function bounds(r: V2[]) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return { x0, z0, x1, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 };
}

/** Point in polygon (even-odd). */
export function inRing(p: V2, r: V2[]): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i], [xj, zj] = r[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** Distance from p to the outline of r. */
export function ringDist(p: V2, r: V2[]): number {
  let best = Infinity;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1e-9;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / l2));
    best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz));
  }
  return best;
}

/** Signed area (> 0 counter-clockwise in x, z). */
export function area(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}

/**
 * The oriented rectangle of a mapped footprint: centre, long axis angle (radians, x towards z), length and width.
 * The axis follows the longest edge so near-square shrines keep their mapped walls.
 */
export function orient(r: V2[]): { c: V2; ang: number; len: number; wid: number } {
  let best = 0, ang = 0;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > best) { best = l; ang = Math.atan2(b[1] - a[1], b[0] - a[0]); }
  }
  const c = Math.cos(ang), s = Math.sin(ang);
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const [x, z] of r) {
    const u = x * c + z * s, v = -x * s + z * c;
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
  }
  const uc = (u0 + u1) / 2, vc = (v0 + v1) / 2;
  return { c: [uc * c - vc * s, uc * s + vc * c], ang, len: u1 - u0, wid: v1 - v0 };
}

/**
 * A mapped footprint as a placement frame: its centre, the face angle of the wall side that looks most nearly along
 * `want` (a compass direction in the model frame), and its size across that front and in depth.
 */
export function faceFrame(r: V2[] | undefined, want: V2): { x: number; z: number; face: number; across: number; deep: number } | null {
  if (!r || r.length < 3) return null;
  const o = orient(r);
  const dirs: V2[] = [[Math.cos(o.ang), Math.sin(o.ang)], [-Math.sin(o.ang), Math.cos(o.ang)]];
  let best = -2, face = 0, across = o.wid, deep = o.len;
  for (let i = 0; i < 2; i++) {
    for (const sg of [1, -1]) {
      const d: V2 = [dirs[i][0] * sg, dirs[i][1] * sg];
      const dot = d[0] * want[0] + d[1] * want[1];
      if (dot > best) { best = dot; face = Math.atan2(d[0], d[1]); across = i === 0 ? o.wid : o.len; deep = i === 0 ? o.len : o.wid; }
    }
  }
  return { x: o.c[0], z: o.c[1], face, across, deep };
}

// ------------------------------------------------------------------------------------- geometry builder

/** Small builder of flat-shaded triangles; every face is turned to look along a hint. */
export class GB {
  p: number[] = [];
  tri(a: V3, b: V3, c: V3, hint: V3) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-14) return;
    if (nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) this.p.push(...a, ...c, ...b); else this.p.push(...a, ...b, ...c);
  }
  quad(a: V3, b: V3, c: V3, d: V3, hint: V3) { this.tri(a, b, c, hint); this.tri(a, c, d, hint); }
  /** Tapered block centred on (cx, cz): w0 x d0 at y0 to w1 x d1 at y1, the top shifted by (tx, tz). */
  frustum(cx: number, cz: number, y0: number, y1: number, w0: number, d0: number, w1: number, d1: number,
    top = true, bottom = false, tx = 0, tz = 0) {
    const b: V3[] = [[cx - w0 / 2, y0, cz - d0 / 2], [cx + w0 / 2, y0, cz - d0 / 2], [cx + w0 / 2, y0, cz + d0 / 2], [cx - w0 / 2, y0, cz + d0 / 2]];
    const X = cx + tx, Z = cz + tz;
    const t: V3[] = [[X - w1 / 2, y1, Z - d1 / 2], [X + w1 / 2, y1, Z - d1 / 2], [X + w1 / 2, y1, Z + d1 / 2], [X - w1 / 2, y1, Z + d1 / 2]];
    const ns: V3[] = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(b[i], b[j], t[j], t[i], ns[i]); }
    if (top && (w1 > 1e-4 || d1 > 1e-4)) this.quad(t[0], t[1], t[2], t[3], [0, 1, 0]);
    if (bottom) this.quad(b[0], b[1], b[2], b[3], [0, -1, 0]);
  }
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, top = true, bottom = false) {
    this.frustum((x0 + x1) / 2, (z0 + z1) / 2, Math.min(y0, y1), Math.max(y0, y1), Math.abs(x1 - x0), Math.abs(z1 - z0),
      Math.abs(x1 - x0), Math.abs(z1 - z0), top, bottom);
  }
  /**
   * Lathe of `seg` sides round (cx, y, cz) from (radius, height) pairs, scaled (sx, sz) across. The profile runs
   * with the solid on its left: out along the bottom, up the outside, in along the top. For flat faces on the axes
   * use phase PI / seg and a radius of half-width / cos(PI / seg).
   */
  lathe(prof: [number, number][], seg: number, cx = 0, cz = 0, phase = Math.PI / seg, sx = 1, sz = 1, y = 0) {
    for (let k = 0; k < seg; k++) {
      const a0 = phase + (k / seg) * TAU, a1 = phase + ((k + 1) / seg) * TAU, am = (a0 + a1) / 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      for (let i = 0; i + 1 < prof.length; i++) {
        const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
        const nr = y1 - y0, ny = -(r1 - r0);
        const hint: V3 = [nr * Math.cos(am) / sx, ny, nr * Math.sin(am) / sz];
        this.quad([cx + r0 * c0 * sx, y + y0, cz + r0 * s0 * sz], [cx + r0 * c1 * sx, y + y0, cz + r0 * s1 * sz],
          [cx + r1 * c1 * sx, y + y1, cz + r1 * s1 * sz], [cx + r1 * c0 * sx, y + y1, cz + r1 * s0 * sz], hint);
      }
    }
  }
  /** Ellipsoid (radii rx, ry, rz) round (cx, cy, cz). */
  ellipsoid(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, seg = 8, rings = 4) {
    const prof: [number, number][] = [];
    for (let i = 0; i <= rings; i++) { const t = (i / rings) * Math.PI; prof.push([Math.sin(t), cy - ry * Math.cos(t)]); }
    this.lathe(prof, seg, cx, cz, Math.PI / seg, rx, rz);
  }
  /** Vertical prism of a ground polygon (x, z) from y0 to y1. */
  prism(pts: V2[], y0: number, y1: number, top = true, bottom = false) {
    const s = Math.sign(area(pts)) || 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const n: V3 = s > 0 ? [b[1] - a[1], 0, -(b[0] - a[0])] : [-(b[1] - a[1]), 0, b[0] - a[0]];
      this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], n);
    }
    if (top || bottom) {
      const tris = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []);
      for (const [i, j, k] of tris) {
        if (top) this.tri([pts[i][0], y1, pts[i][1]], [pts[j][0], y1, pts[j][1]], [pts[k][0], y1, pts[k][1]], [0, 1, 0]);
        if (bottom) this.tri([pts[i][0], y0, pts[i][1]], [pts[j][0], y0, pts[j][1]], [pts[k][0], y0, pts[k][1]], [0, -1, 0]);
      }
    }
  }
  /** A flat silhouette (x, y points, any winding) extruded through z0..z1: a low-relief block. */
  extrude(pts: V2[], z0: number, z1: number) {
    const s = Math.sign(area(pts)) || 1;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      this.quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], [s * dy, -s * dx, 0]);
    }
    const tris = THREE.ShapeUtils.triangulateShape(pts.map(([x, y]) => new THREE.Vector2(x, y)), []);
    for (const [i, j, k] of tris) {
      this.tri([pts[i][0], pts[i][1], z1], [pts[j][0], pts[j][1], z1], [pts[k][0], pts[k][1], z1], [0, 0, 1]);
      this.tri([pts[i][0], pts[i][1], z0], [pts[j][0], pts[j][1], z0], [pts[k][0], pts[k][1], z0], [0, 0, -1]);
    }
  }
  /** Square beam from a to b, w0 wide at a and w1 at b, capped at b. */
  seg(a: V3, b: V3, w0: number, w1 = w0) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (d.length() < 1e-5) return;
    d.normalize();
    const ref = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP;
    const s = new THREE.Vector3().crossVectors(d, ref).normalize(), u = new THREE.Vector3().crossVectors(s, d).normalize();
    const corner = (p: V3, w: number, i: number): V3 => {
      const a2 = (i === 0 || i === 3 ? -1 : 1) * w / 2, b2 = (i < 2 ? -1 : 1) * w / 2;
      return [p[0] + s.x * a2 + u.x * b2, p[1] + s.y * a2 + u.y * b2, p[2] + s.z * a2 + u.z * b2];
    };
    const A = [0, 1, 2, 3].map((i) => corner(a, w0, i)), B = [0, 1, 2, 3].map((i) => corner(b, w1, i));
    const ns: V3[] = [[-u.x, -u.y, -u.z], [s.x, s.y, s.z], [u.x, u.y, u.z], [-s.x, -s.y, -s.z]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(A[i], A[j], B[j], B[i], ns[i]); }
    if (w1 > 1e-3) this.quad(B[0], B[1], B[2], B[3], [d.x, d.y, d.z]);
  }
  get count() { return this.p.length / 9; }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

// ------------------------------------------------------------------------------------- sculpture

/**
 * A standing elephant into g, facing +z: L long (rump to forehead, trunk extra), H tall at the shoulder,
 * standing on y = 0. `relief` keeps only the near (+x) half for carving out of a rock face.
 */
export function elephant(g: GB, L: number, H: number, o: { calf?: boolean; tusks?: boolean } = {}) {
  const W = L * 0.38;
  const lg = H * 0.42, bodyY = H * 0.64, bodyR = H * 0.36;
  // legs: thick tapered pillars, the front pair under the shoulder
  for (const [lx, lz] of [[-0.24, 0.25], [0.24, 0.25], [-0.24, -0.28], [0.24, -0.28]] as const) {
    g.frustum(lx * W * 1.6, lz * L, 0, lg + bodyR * 0.4, W * 0.42, W * 0.44, W * 0.38, W * 0.4, false);
  }
  // barrel body with a high arched back, and the heavier forequarters
  g.ellipsoid(0, bodyY, -L * 0.06, W * 0.6, bodyR, L * 0.4, 8, 5);
  g.ellipsoid(0, bodyY + H * 0.03, L * 0.12, W * 0.62, bodyR * 0.98, L * 0.24, 8, 4);
  // the big domed head carried at the shoulder, with its twin forehead bosses
  const hz = L * 0.4, hy = H * 0.8;
  g.ellipsoid(0, hy, hz, W * 0.44, H * 0.27, L * 0.17, 8, 4);
  g.ellipsoid(0, hy + H * 0.16, hz - L * 0.01, W * 0.34, H * 0.11, L * 0.11, 6, 3);
  // ears: thin plates either side of the head, lying back
  for (const sx of [-1, 1]) {
    g.frustum(sx * W * 0.42, hz - L * 0.07, hy - H * 0.22, hy + H * 0.1, W * 0.06, L * 0.2, W * 0.05, L * 0.17, true, true);
  }
  // trunk hanging in three segments, curling a little forward at the tip
  const t0: V3 = [0, hy - H * 0.06, hz + L * 0.13], t1: V3 = [0, hy - H * 0.38, hz + L * 0.19], t2: V3 = [0, H * 0.14, hz + L * 0.19];
  const t3: V3 = [0, H * 0.04, hz + L * 0.25];
  g.seg(t0, t1, W * 0.3, W * 0.23);
  g.seg(t1, t2, W * 0.23, W * 0.16);
  g.seg(t2, t3, W * 0.16, W * 0.12);
  if (o.tusks !== false && !o.calf) {
    for (const sx of [-1, 1]) g.seg([sx * W * 0.16, hy - H * 0.16, hz + L * 0.12], [sx * W * 0.2, hy - H * 0.3, hz + L * 0.3], W * 0.07, 0.01);
  }
  // tail
  g.seg([0, bodyY + bodyR * 0.3, -L * 0.5], [0, H * 0.3, -L * 0.53], W * 0.06, W * 0.04);
}

/** A seated Pallava lion into g, facing +z, H tall (head top). */
export function lionFigure(g: GB, H: number) {
  const s = H;
  g.frustum(0, 0, 0, 0.08 * s, 0.5 * s, 0.82 * s, 0.5 * s, 0.82 * s, true);
  g.ellipsoid(0, 0.3 * s, -0.16 * s, 0.22 * s, 0.22 * s, 0.26 * s, 6, 3);           // haunches
  g.frustum(0, 0.1 * s, 0.08 * s, 0.7 * s, 0.34 * s, 0.32 * s, 0.3 * s, 0.24 * s, true, false, 0, -0.04 * s); // chest
  for (const sx of [-1, 1]) g.box(sx * 0.1 * s - 0.05 * s, 0.08 * s, 0.2 * s, sx * 0.1 * s + 0.05 * s, 0.5 * s, 0.3 * s); // forelegs
  g.ellipsoid(0, 0.8 * s, 0.1 * s, 0.2 * s, 0.2 * s, 0.18 * s, 6, 3);               // maned head
  g.frustum(0, 0.24 * s, 0.68 * s, 0.84 * s, 0.16 * s, 0.14 * s, 0.13 * s, 0.1 * s, true); // muzzle
}

/** A recumbent bull (Nandi) into g, facing +z, L long. */
export function bullFigure(g: GB, L: number) {
  const s = L;
  g.frustum(0, 0, 0, 0.07 * s, 0.5 * s, 1.0 * s, 0.5 * s, 1.0 * s, true);                    // plinth
  g.ellipsoid(0, 0.3 * s, -0.06 * s, 0.24 * s, 0.24 * s, 0.4 * s, 8, 4);                      // body
  g.ellipsoid(0, 0.5 * s, 0.14 * s, 0.11 * s, 0.1 * s, 0.12 * s, 6, 3);                       // hump
  g.frustum(0, 0.38 * s, 0.34 * s, 0.6 * s, 0.17 * s, 0.24 * s, 0.13 * s, 0.17 * s, true, false, 0, 0.05 * s); // head
  for (const sx of [-1, 1]) g.seg([sx * 0.05 * s, 0.58 * s, 0.37 * s], [sx * 0.12 * s, 0.7 * s, 0.33 * s], 0.035 * s, 0.01);
  for (const sx of [-1, 1]) g.box(sx * 0.2 * s - 0.05 * s, 0.07 * s, 0.18 * s, sx * 0.2 * s + 0.05 * s, 0.16 * s, 0.42 * s); // folded forelegs
}

// ------------------------------------------------------------------------------------- unit parts

type Maker = () => THREE.BufferGeometry;

const UNITS: Record<string, Maker> = {
  kuta: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.5, 0.78, 0.78, 0.78, 0.78, false);
    g.frustum(0, 0, 0.5, 0.6, 1.0, 1.0, 1.0, 1.0, false);
    const k = 1 / Math.cos(Math.PI / 8);
    g.lathe([[0.001, 0.6], [0.44 * k, 0.6], [0.4 * k, 0.76], [0.24 * k, 0.9], [0.001, 0.96]], 8);
    g.frustum(0, 0, 0.94, 1.12, 0.1, 0.1, 0, 0, false);
    return g.geo();
  },
  shala: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.42, 0.9, 0.42, 0.9, 0.42, false);
    const P: [number, number][] = [[-0.27, 0.42], [-0.24, 0.57], [-0.12, 0.68], [0, 0.71], [0.12, 0.68], [0.24, 0.57], [0.27, 0.42]];
    for (let k = 0; k + 1 < P.length; k++) {
      const [z0, y0] = P[k], [z1, y1] = P[k + 1];
      g.quad([-0.5, y0, z0], [0.5, y0, z0], [0.5, y1, z1], [-0.5, y1, z1], [0, (y0 + y1) / 2 - 0.45, (z0 + z1) / 2]);
    }
    for (const sx of [-0.5, 0.5]) for (let k = 0; k + 1 < P.length; k++) {
      g.tri([sx, 0.44, 0], [sx, P[k][1], P[k][0]], [sx, P[k + 1][1], P[k + 1][0]], [Math.sign(sx), 0, 0]);
    }
    for (const x of [-0.3, 0, 0.3]) g.frustum(x, 0, 0.69, 0.84, 0.07, 0.07, 0, 0, false);
    return g.geo();
  },
  /** cheap recumbent bull, 1 m long (52 triangles) */
  nandi: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.08, 0.46, 0.96, 0.46, 0.96, false);
    g.frustum(0, -0.08, 0.08, 0.44, 0.44, 0.76, 0.34, 0.62, true);
    g.frustum(0, 0.16, 0.4, 0.54, 0.2, 0.2, 0.1, 0.12, true);
    g.frustum(0, 0.37, 0.24, 0.58, 0.18, 0.26, 0.13, 0.16, true, false, 0, 0.06);
    for (const sx of [-1, 1]) g.frustum(sx * 0.08, 0.4, 0.56, 0.68, 0.06, 0.06, 0, 0, false, false, sx * 0.04, 0);
    return g.geo();
  },
  /** cheap seated lion, 1 m tall (50 triangles) */
  lion: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.08, 0.46, 0.8, 0.46, 0.8, false);
    g.frustum(0, -0.14, 0.08, 0.42, 0.42, 0.46, 0.34, 0.36, true);
    g.frustum(0, 0.1, 0.08, 0.72, 0.34, 0.3, 0.28, 0.22, true, false, 0, -0.04);
    g.frustum(0, 0.12, 0.66, 1.0, 0.36, 0.32, 0.26, 0.24, true);
    g.frustum(0, 0.3, 0.72, 0.88, 0.16, 0.14, 0.13, 0.1, true);
    return g.geo();
  },
  vyala: () => {
    const g = new GB();
    g.box(-0.08, 0.44, -0.02, 0.08, 0.92, 0.1, false);       // shaft
    g.frustum(0, 0.06, 0.88, 1.0, 0.3, 0.18, 0.34, 0.22, true); // capital
    g.box(-0.13, 0, -0.02, 0.13, 0.1, 0.24, true);           // foot block
    g.seg([0, 0.1, 0.12], [0, 0.38, 0.2], 0.15, 0.12);        // the lion rearing up the shaft
    g.frustum(0, 0.24, 0.36, 0.52, 0.15, 0.15, 0.12, 0.11, true); // its head
    g.seg([0.05, 0.22, 0.2], [0.06, 0.32, 0.3], 0.05, 0.03);  // raised forepaw
    return g.geo();
  },
  pillar: () => {
    const g = new GB();
    // the seated lion that carries the shaft: haunch block, chest and a maned head looking out
    g.box(-0.13, 0, -0.16, 0.13, 0.2, 0.12, true);
    g.frustum(0, 0.08, 0.04, 0.3, 0.2, 0.16, 0.17, 0.12, true);
    g.frustum(0, 0.14, 0.2, 0.34, 0.16, 0.12, 0.12, 0.08, true);
    g.frustum(0, 0, 0.3, 0.84, 0.17, 0.17, 0.15, 0.15, false);
    g.frustum(0, 0, 0.84, 0.92, 0.2, 0.2, 0.32, 0.32, false);
    g.box(-0.2, 0.92, -0.2, 0.2, 1.0, 0.2, true);
    return g.geo();
  },
  figure: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.72, 0.32, 0.2, 0.26, 0.16, false);
    g.frustum(0, 0, 0.72, 1.0, 0.17, 0.16, 0.12, 0.12, true);
    return g.geo();
  },
  bhuta: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.62, 0.6, 0.42, 0.5, 0.36, false);
    g.frustum(0, 0, 0.62, 1.0, 0.36, 0.34, 0.28, 0.28, true);
    return g.geo();
  },
  boulder0: () => boulder(11, 1),
  boulder1: () => boulder(23, 1),
  boulder2: () => boulder(37, 1),
  /** chunky low-detail stones for rubble (20 triangles) */
  rubble0: () => boulder(5, 0, -0.3),
  rubble1: () => boulder(17, 0, -0.3),
  /** cheap standing elephant, 1 m long, facing +z (about 90 triangles): plinth friezes, small sculpture */
  gaja: () => {
    const g = new GB();
    for (const [lx, lz] of [[-0.14, 0.26], [0.14, 0.26], [-0.14, -0.26], [0.14, -0.26]] as const) g.frustum(lx, lz, 0, 0.36, 0.13, 0.14, 0.12, 0.13, false);
    g.frustum(0, -0.02, 0.32, 0.72, 0.42, 0.86, 0.36, 0.74, true, true);
    g.frustum(0, 0.44, 0.42, 0.82, 0.3, 0.26, 0.26, 0.2, true, true);
    for (const sx of [-1, 1]) g.box(sx * 0.17 - 0.03, 0.44, 0.32, sx * 0.17 + 0.03, 0.78, 0.5, true);
    g.seg([0, 0.56, 0.56], [0, 0.06, 0.64], 0.13, 0.07);
    return g.geo();
  },
  // low-relief figure blocks: flat silhouettes 1 m tall (or long), 1 m deep centred on z = 0, so a scale in z sets
  // how far they stand proud and a half turn about y mirrors them (figures facing the other way)
  rStand: () => relief([[-0.15, 0], [-0.04, 0], [0, 0.3], [0.04, 0], [0.15, 0], [0.11, 0.5], [0.17, 0.66], [0.09, 0.8],
    [0.07, 0.98], [-0.07, 0.98], [-0.09, 0.8], [-0.17, 0.66], [-0.11, 0.5]]),
  /** a celestial flying towards +x, legs trailing, an arm reaching forward (1 m long) */
  rFly: () => relief([[-0.48, 0.22], [-0.3, 0.2], [-0.12, 0.1], [0.06, 0.13], [0.26, 0.3], [0.48, 0.4], [0.5, 0.5], [0.36, 0.52],
    [0.38, 0.62], [0.3, 0.72], [0.2, 0.66], [0.16, 0.56], [-0.04, 0.44], [-0.2, 0.44], [-0.36, 0.41], [-0.5, 0.33]]),
  /**
   * an elephant in deep relief, in profile walking towards +x, 1 m from rump to forehead and 0.72 m tall: the body
   * block, and its ear and tusk standing a little prouder on both faces (one face is buried in the rock)
   */
  rElephant: () => {
    const g = new GB();
    g.extrude([[-0.44, 0], [-0.3, 0], [-0.29, 0.22], [-0.2, 0.27], [0.12, 0.27], [0.18, 0.22], [0.18, 0], [0.32, 0], [0.33, 0.3],
      [0.36, 0.38], [0.42, 0.36], [0.46, 0.18], [0.45, 0.04], [0.52, 0.02], [0.54, 0.2], [0.55, 0.42], [0.57, 0.58], [0.54, 0.68],
      [0.46, 0.72], [0.38, 0.66], [0.2, 0.7], [-0.05, 0.7], [-0.3, 0.64], [-0.42, 0.52], [-0.46, 0.36], [-0.44, 0.2]], -0.5, 0.5);
    for (const [z0, z1] of [[0.5, 0.62], [-0.62, -0.5]]) {
      g.extrude([[0.3, 0.34], [0.4, 0.3], [0.44, 0.44], [0.42, 0.62], [0.34, 0.66], [0.27, 0.56]], z0, z1);
      g.extrude([[0.46, 0.34], [0.6, 0.3], [0.66, 0.36], [0.6, 0.35], [0.48, 0.39]], z0, z1);
    }
    return g.geo();
  },
  /** a seated sage, cross-legged */
  rSit: () => relief([[-0.32, 0], [0.32, 0], [0.29, 0.16], [0.13, 0.22], [0.16, 0.56], [0.09, 0.63], [0.09, 0.78], [0, 0.86],
    [-0.09, 0.78], [-0.09, 0.63], [-0.16, 0.56], [-0.13, 0.22], [-0.29, 0.16]]),
  /** a beast walking towards +x (lion, deer), 1 m long */
  rBeast: () => relief([[-0.42, 0], [-0.33, 0], [-0.31, 0.22], [0.21, 0.22], [0.25, 0], [0.34, 0], [0.33, 0.3], [0.45, 0.48],
    [0.52, 0.45], [0.48, 0.57], [0.38, 0.62], [0.29, 0.52], [0.18, 0.43], [-0.34, 0.43], [-0.47, 0.52], [-0.5, 0.48], [-0.42, 0.36]]),
  /** a Naga or Nagini: a figure with folded hands under a fanned hood, the body ending in a serpent's tail */
  rNaga: () => relief([[0, 0], [0.07, 0.08], [0.1, 0.3], [0.12, 0.5], [0.14, 0.66], [0.21, 0.72], [0.25, 0.86], [0.18, 0.98],
    [0.06, 1.04], [-0.06, 1.04], [-0.18, 0.98], [-0.25, 0.86], [-0.21, 0.72], [-0.14, 0.66], [-0.12, 0.5], [-0.1, 0.3], [-0.07, 0.08]]),
  /** the ascetic standing on one leg, the other foot on its knee, both arms raised over the head */
  rAscetic: () => relief([[-0.035, 0], [0.035, 0], [0.04, 0.3], [0.15, 0.36], [0.05, 0.42], [0.06, 0.56], [0.08, 0.66], [0.06, 0.8],
    [0.03, 1.0], [-0.03, 1.0], [-0.06, 0.8], [-0.08, 0.66], [-0.06, 0.56], [-0.04, 0.3]]),
  /** the cat standing on its hind legs, front paws raised like the ascetic */
  rCat: () => relief([[-0.12, 0], [0.12, 0], [0.1, 0.34], [0.14, 0.58], [0.1, 0.76], [0.13, 0.95], [0.07, 0.9], [0.08, 1.0],
    [0.02, 0.92], [-0.02, 0.92], [-0.08, 1.0], [-0.07, 0.88], [-0.1, 0.7], [-0.14, 0.5], [-0.24, 0.3], [-0.17, 0.27], [-0.1, 0.2]]),
  /** fence post 0.1 m square, 1 m tall (8 triangles) */
  post: () => { const g = new GB(); g.frustum(0, 0, 0, 1, 0.1, 0.1, 0.1, 0.1, false); return g.geo(); },
};
export type UnitKind = keyof typeof UNITS;

/** A low-relief block: the silhouette extruded 1 m deep, centred on z = 0. */
function relief(pts: V2[]): THREE.BufferGeometry {
  const g = new GB();
  g.extrude(pts, -0.5, 0.5);
  return g.geo();
}

/** A rock lump of radius about 1 with a flat underside (unique shape per seed). */
export function boulder(seed: number, detail = 1, flatBase = -0.42): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(1, detail);
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + 0.16 * noise2(x * 9 + seed, z * 9 - seed, seed) + 0.08 * Math.sin(y * 7 + seed);
    p.setXYZ(i, x * k, Math.max(flatBase, y * k * 0.86), z * k);
  }
  const n = g.index ? g.toNonIndexed() : g;
  if (n !== g) g.dispose();
  n.deleteAttribute('uv');
  n.deleteAttribute('normal');
  n.computeVertexNormals();
  n.computeBoundingSphere();
  return n;
}

// ------------------------------------------------------------------------------------- the collector

/**
 * A palette material, or the same name with a trailing "*" for its floodlit copy (Kit.lit): the same colour by day,
 * glowing softly in its own colour at night.
 */
export type PMat = MatName | `${MatName}*`;

/** Triangle soup per material (flat normals); like the stadium Soup, but it also takes floodlit materials. */
class PSoup {
  readonly bufs = new Map<PMat, number[]>();
  private arr(m: PMat): number[] {
    let a = this.bufs.get(m);
    if (!a) { a = []; this.bufs.set(m, a); }
    return a;
  }
  tri(m: PMat, a: V3, b: V3, c: V3) { this.arr(m).push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); }
  add(m: PMat, geo: THREE.BufferGeometry, matrix?: THREE.Matrix4) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (matrix) g.applyMatrix4(matrix);
    const p = g.getAttribute('position');
    const a = this.arr(m);
    for (let i = 0; i < p.count; i++) a.push(p.getX(i), p.getY(i), p.getZ(i));
    g.dispose();
  }
  triangles() { let n = 0; for (const a of this.bufs.values()) n += a.length / 9; return n; }
}

interface Batch { kind: UnitKind; mat: PMat; m: number[] }

/** Collects one landmark: a triangle soup per material and instanced unit parts. */
export class Pal {
  readonly S = new PSoup();
  readonly rand: () => number;
  /** night glow of the floodlit ("*") materials, as a share of the day colour */
  litStrength = 0.45;
  private batches = new Map<string, Batch>();
  private units = new Map<string, THREE.BufferGeometry>();

  constructor(readonly kit: Kit, seed = 1) { this.rand = rng(seed); }
  /** random number in [a, b) */
  r(a: number, b: number) { return a + (b - a) * this.rand(); }
  pick<X>(a: readonly X[]): X { return a[Math.floor(this.rand() * a.length) % a.length]; }

  gb(m: PMat, g: GB, M?: THREE.Matrix4) {
    if (!g.p.length) return;
    const geo = g.geo();
    this.S.add(m, geo, M);
    geo.dispose();
  }
  geo(m: PMat, geo: THREE.BufferGeometry, M?: THREE.Matrix4) { this.S.add(m, geo, M); geo.dispose(); }
  box(m: PMat, M: THREE.Matrix4 | undefined, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, bottom = false) {
    const g = new GB();
    g.box(x0, y0, z0, x1, y1, z1, true, bottom);
    this.gb(m, g, M);
  }
  frustum(m: PMat, M: THREE.Matrix4 | undefined, cx: number, cz: number, y0: number, y1: number, w0: number, d0: number, w1: number, d1: number, top = true) {
    const g = new GB();
    g.frustum(cx, cz, y0, y1, w0, d0, w1, d1, top);
    this.gb(m, g, M);
  }
  /** One instance of a unit part at (x, y, z) in frame M, turned by `turn`, scaled. */
  put(kind: UnitKind, mat: PMat, M: THREE.Matrix4 | null | undefined, x: number, y: number, z: number, turn = 0, sx = 1, sy = sx, sz = sx) {
    const key = `${kind}|${mat}`;
    let b = this.batches.get(key);
    if (!b) { b = { kind, mat, m: [] }; this.batches.set(key, b); }
    const L = place(x, y, z, turn, sx, sy, sz);
    if (M) L.premultiply(M);
    for (let i = 0; i < 16; i++) b.m.push(L.elements[i]);
  }
  private unit(kind: UnitKind): THREE.BufferGeometry {
    let g = this.units.get(kind);
    if (!g) { g = UNITS[kind](); this.units.set(kind, g); }
    return g;
  }
  private material(m: PMat): THREE.Material {
    return m.endsWith('*') ? this.kit.lit(m.slice(0, -1) as MatName, this.litStrength) : this.kit.mat(m as MatName);
  }
  triangles(): number {
    let n = this.S.triangles();
    for (const b of this.batches.values()) n += (this.unit(b.kind).getAttribute('position').count / 3) * (b.m.length / 16);
    return Math.round(n);
  }
  /** Triangle counter for budgeting: call before and after a part, the difference is its cost. */
  mark(): number { return this.triangles(); }
  build(group: THREE.Group) {
    for (const [m, a] of this.S.bufs) {
      if (!a.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
      g.computeVertexNormals();
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, this.material(m));
      mesh.castShadow = mesh.receiveShadow = m !== 'beam';
      mesh.name = m;
      group.add(mesh);
    }
    this.S.bufs.clear();
    for (const [key, b] of this.batches) {
      const n = b.m.length / 16;
      if (!n) continue;
      const mesh = new THREE.InstancedMesh(this.unit(b.kind), this.material(b.mat), n);
      (mesh.instanceMatrix.array as Float32Array).set(b.m);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `inst:${key}`;
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    this.batches.clear();
  }
}

// ------------------------------------------------------------------------------------- architecture

/** Moulded plinth: upana (base course), a kumuda roll band and the pattika band at the top. w x d, from yb to yt. */
export function adhishthana(P: Pal, m: PMat, M: THREE.Matrix4, w: number, d: number, yb: number, yt: number, trim: PMat = m) {
  const h = Math.max(0.3, yt - Math.max(yb, yt - 1.6));
  const g = new GB(), t = new GB();
  g.frustum(0, 0, yb, yt - h * 0.62, w + 0.3, d + 0.3, w + 0.3, d + 0.3, true);
  g.frustum(0, 0, yt - h * 0.62, yt, w, d, w, d, true);
  t.frustum(0, 0, yt - h * 0.56, yt - h * 0.44, w + 0.22, d + 0.22, w + 0.3, d + 0.3, false);
  t.frustum(0, 0, yt - h * 0.44, yt - h * 0.3, w + 0.3, d + 0.3, w + 0.2, d + 0.2, true);
  t.frustum(0, 0, yt - h * 0.16, yt, w + 0.16, d + 0.16, w + 0.16, d + 0.16, true);
  P.gb(m, g, M);
  P.gb(trim, t, M);
}

/** Overhanging roll cornice round a w x d storey at y, h tall, standing out `over`. Returns the roof level. */
export function kapota(P: Pal, m: PMat, M: THREE.Matrix4, w: number, d: number, y: number, h: number, over: number): number {
  const g = new GB();
  g.frustum(0, 0, y, y + h * 0.55, w + 0.04, d + 0.04, w + 2 * over, d + 2 * over, false);
  g.frustum(0, 0, y + h * 0.55, y + h, w + 2 * over, d + 2 * over, w + 2 * over * 0.82, d + 2 * over * 0.82, true);
  P.gb(m, g, M);
  return y + h;
}

export type Corner = 'kuta' | 'lion' | 'bhuta' | 'nandi' | 'none';

/**
 * Hara: the parapet of miniature pavilions on the roof edge of a storey (w x d at level y): kutas at the
 * corners, a shala in the middle of each side and, on long sides, smaller shalas between. u is the pavilion
 * size. corner = what stands at the corners ('kuta', or a figure when the storey has no hara: 'lion', 'bhuta',
 * 'nandi'); mid = false drops the shalas.
 */
export function hara(P: Pal, m: PMat, M: THREE.Matrix4, w: number, d: number, y: number, u: number,
  o: { corner?: Corner; mid?: boolean; fig?: PMat; parapet?: boolean } = {}) {
  const corner = o.corner ?? 'kuta', fig = o.fig ?? m;
  const hw = w / 2 - u * 0.5, hd = d / 2 - u * 0.5;
  const g = new GB();
  if (o.parapet !== false && (o.mid !== false || corner === 'kuta')) {
    // the low cloister wall that links the pavilions
    const t = u * 0.16, ph = u * 0.36;
    g.box(-w / 2 + 0.05, y, -d / 2 + 0.05, w / 2 - 0.05, y + ph, -d / 2 + 0.05 + t);
    g.box(-w / 2 + 0.05, y, d / 2 - 0.05 - t, w / 2 - 0.05, y + ph, d / 2 - 0.05);
    g.box(-w / 2 + 0.05, y, -d / 2 + 0.05, -w / 2 + 0.05 + t, y + ph, d / 2 - 0.05);
    g.box(w / 2 - 0.05 - t, y, -d / 2 + 0.05, w / 2 - 0.05, y + ph, d / 2 - 0.05);
    P.gb(m, g, M);
  }
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    const turn = Math.atan2(sx, sz);
    if (corner === 'kuta') P.put('kuta', m, M, sx * hw, y, sz * hd, 0, u);
    else if (corner === 'lion') P.put('lion', fig, M, sx * (hw + u * 0.1), y, sz * (hd + u * 0.1), turn, u * 0.9);
    else if (corner === 'bhuta') P.put('bhuta', fig, M, sx * (hw + u * 0.1), y, sz * (hd + u * 0.1), turn, u * 0.75);
    else if (corner === 'nandi') P.put('nandi', fig, M, sx * (hw + u * 0.05), y, sz * (hd + u * 0.05), turn, u * 1.1);
  }
  if (o.mid === false) return;
  // shalas along each side between the corner kutas: one big one in the middle of a short side, a row of big
  // and small ones alternating along a long side
  const sides: [number, number, number, number][] = [[0, -hd, 0, w], [0, hd, 0, w], [-hw, 0, Math.PI / 2, d], [hw, 0, Math.PI / 2, d]];
  for (const [x, z, turn, len] of sides) {
    const free = len - 2 * u;
    if (free < u * 1.4) continue;
    const n = Math.max(1, Math.round(free / (2.3 * u)));
    const pitch = free / n;
    for (let i = 0; i < n; i++) {
      const off = -free / 2 + (i + 0.5) * pitch;
      const big = n === 1 || (i % 2 === 1) === (n % 2 === 0 ? i < n / 2 : true) && Math.abs(i - (n - 1) / 2) < 0.6 || (n > 2 && i % 2 === 1);
      const sl = Math.min(pitch * 0.74, big ? u * 1.7 : u * 1.05);
      const sc = big ? u : u * 0.82;
      P.put('shala', m, M, turn ? x : x + off, y, turn ? z + off : z, turn, sl, sc, sc);
    }
  }
}

/** Griva (neck) and sikhara (dome) with its stupi, standing at level y. Returns the tip height. */
export function crown(P: Pal, m: PMat, M: THREE.Matrix4, y: number,
  o: { kind?: 'oct' | 'round' | 'square'; r: number; gh: number; R: number; h: number; stupi?: number; stupiMat?: PMat; nasi?: boolean; dark?: PMat }): number {
  const kind = o.kind ?? 'oct';
  const seg = kind === 'square' ? 4 : kind === 'oct' ? 8 : 12;
  const k = 1 / Math.cos(Math.PI / seg);
  const g = new GB();
  // griva with a band at its foot and under the dome
  g.lathe([[o.r * 1.12 * k, y], [o.r * 1.12 * k, y + 0.12], [o.r * k, y + 0.14], [o.r * k, y + o.gh]], seg);
  // the dome: an overhanging lip, then the curve up to the top
  const R = o.R * k, H = o.h, y0 = y + o.gh;
  g.lathe([[o.r * k, y0], [R * 1.02, y0 + H * 0.06], [R * 0.98, y0 + H * 0.24], [R * 0.84, y0 + H * 0.5], [R * 0.6, y0 + H * 0.72],
    [R * 0.32, y0 + H * 0.9], [0.001, y0 + H]], seg);
  P.gb(m, g, M);
  if (o.nasi !== false) {
    // a horseshoe nasika (dormer) on each cardinal face of the griva, rising into the dome
    const nw = o.r * 0.55, nh = o.gh * 0.75 + H * 0.25;
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2;
      const L = M.clone().multiply(place(Math.sin(ang) * (o.r + 0.05), y + o.gh * 0.15, Math.cos(ang) * (o.r + 0.05), ang));
      const n = new GB();
      n.frustum(0, 0.04, 0, nh, nw, 0.16, nw * 0.7, 0.12, true);
      n.frustum(0, 0.1, nh, nh + nw * 0.35, nw * 0.7, 0.12, 0.02, 0.06, false);
      P.gb(m, n, L);
      if (o.dark) {
        const dg = new GB();
        dg.box(-nw * 0.22, nh * 0.3, 0.12, nw * 0.22, nh * 0.8, 0.14, true);
        P.gb(o.dark, dg, L);
      }
    }
  }
  const tip = y0 + H;
  const st = o.stupi ?? 0;
  if (st > 0) {
    const s = new GB();
    s.lathe([[st * 0.2, tip - 0.05], [st * 0.24, tip + st * 0.12], [st * 0.14, tip + st * 0.32],
      [st * 0.2, tip + st * 0.48], [st * 0.08, tip + st * 0.72], [0.001, tip + st]], st > 0.9 ? 8 : 6);
    P.gb(o.stupiMat ?? m, s, M);
    return tip + st;
  }
  return tip;
}

/** A straight wall slab from a to b (ground points in frame M), t thick, from y0 to y1. */
export function slab(P: Pal, m: PMat, M: THREE.Matrix4 | undefined, a: V2, b: V2, y0: number, y1: number, t: number, top = true) {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  if (len < 0.05) return;
  const L = place((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(dx, dz));
  const g = new GB();
  g.box(-t / 2, y0, -len / 2, t / 2, y1, len / 2, top);
  P.gb(m, g, M ? M.clone().multiply(L) : L);
}

/**
 * Figures in a row along a-b at height y (frame M), every `step` metres, facing the horizontal direction n
 * (e.g. the Nandis on a compound wall facing the shrine). `drop` is the share of missing figures.
 */
export function row(P: Pal, kind: UnitKind, m: PMat, M: THREE.Matrix4 | undefined, a: V2, b: V2, y: number, step: number, n: V2,
  o: { size?: number; drop?: number; margin?: number } = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), margin = o.margin ?? step / 2;
  const k = Math.floor((len - 2 * margin) / step) + 1;
  if (k < 1 || len < 0.5) return;
  const used = (k - 1) * step, s0 = (len - used) / 2;
  const turn = Math.atan2(n[0], n[1]);
  for (let i = 0; i < k; i++) {
    if (o.drop && P.rand() < o.drop) continue;
    const t = (s0 + i * step) / len;
    P.put(kind, m, M, a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t, turn + P.r(-0.06, 0.06), o.size ?? 1);
  }
}

export interface VimanaOpts {
  /** centre and the direction the door looks (radians about +y), in the frame `parent` when given */
  x: number; z: number; face: number; parent?: THREE.Matrix4;
  /** ground level under it and the foot of the plinth (default ground - 1.5) */
  ground?: number; foot?: number;
  /** ground storey width (along the front) and depth */
  w: number; d?: number;
  /** plinth height above the ground, ground storey wall height */
  plinth?: number; wall?: number;
  /** storeys, the ground storey included (2 = dvitala, 3 = tritala, 4 = chatustala) */
  talas: number;
  /** inset of each upper storey per side as a fraction of the storey below (default 0.12) */
  inset?: number;
  /** first upper storey wall height (default 0.26 w) and how much each next one shrinks */
  upper?: number; shrink?: number;
  /** per storey: a hara on its roof edge (default true) and the corner figure when there is none */
  haras?: boolean[]; corners?: Corner[];
  /** crown */
  crown?: 'oct' | 'round' | 'square' | 'none'; grivaH?: number; crownR?: number; crownH?: number; stupi?: number;
  /** figures round the griva on the top storey (Nandis on Shiva vimanas) */
  top?: Corner;
  mat: PMat; trim?: PMat; dark?: PMat; fig?: PMat; stupiMat?: PMat;
  door?: boolean; niches?: boolean; vyala?: boolean;
  /** pilaster bays per side on the ground storey */
  bays?: number;
  /** cornice overhang and height scale (default 1) */
  cornice?: number;
  /** hara pavilion size as a fraction of the storey width (default 0.19) */
  haraSize?: number;
  /** material of the shallow niches on the upper storeys (default trim) */
  niche?: PMat;
  /** layers of additive night wash over the tower when it is floodlit (0 = none) */
  wash?: number;
  /** open pillared ground storey (Dharmaraja ratha): corner block and inner cell as fractions of w, pillars per side */
  open?: { corner: number; core: number; pillars: number };
}

/** Stepped pyramidal Pallava vimana. Returns the levels: storey tops, the griva foot and the tip. */
export function vimana(P: Pal, o: VimanaOpts): { tops: number[]; griva: number; tip: number; topW: number; M: THREE.Matrix4 } {
  const M = o.parent ? o.parent.clone().multiply(place(o.x, 0, o.z, o.face)) : place(o.x, 0, o.z, o.face);
  const gy = o.ground ?? 0, foot = o.foot ?? gy - 1.5;
  const w = o.w, d = o.d ?? o.w;
  const trim = o.trim ?? o.mat, dark = o.dark ?? 'darkGranite', fig = o.fig ?? o.mat;
  const plinth = gy + (o.plinth ?? Math.max(0.6, w * 0.1));
  const wall = o.wall ?? w * 0.42;
  const cs = o.cornice ?? 1;
  adhishthana(P, trim, M, w, d, foot, plinth, o.mat);
  // ground storey walls, pilasters, niches, door
  const g = new GB(), dk = new GB();
  const y1 = plinth + wall;
  const bays = o.bays ?? 3;
  const pw = Math.max(0.18, w * 0.05), po = Math.max(0.06, w * 0.012);
  if (o.open) {
    // an open pillared verandah all round: solid corner blocks with paired niches, a recessed cell with a door on
    // the front, pillars on seated lions between the corners, and the architrave and ceiling under the cornice
    const c = w * o.open.corner, lin = Math.max(0.3, wall * 0.13);
    g.frustum(0, 0, plinth, y1, w * o.open.core, d * o.open.core, w * o.open.core, d * o.open.core, false);
    dk.box(-w * 0.09, plinth, d * o.open.core / 2 - 0.02, w * 0.09, plinth + wall * 0.62, d * o.open.core / 2 + 0.03);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      g.box(sx * w / 2 - (sx > 0 ? c : 0), plinth, sz * d / 2 - (sz > 0 ? c : 0), sx * w / 2 + (sx < 0 ? c : 0), y1 - lin, sz * d / 2 + (sz < 0 ? c : 0), false);
      const nh = (wall - lin) * 0.66, yn = plinth + (wall - lin) * 0.14;
      P.put('figure', fig, M, sx * (w / 2 - c / 2), yn, sz * (d / 2 + 0.04), sz > 0 ? 0 : Math.PI, c * 0.5, nh, c * 0.4);
      P.put('figure', fig, M, sx * (w / 2 + 0.04), yn, sz * (d / 2 - c / 2), sx > 0 ? Math.PI / 2 : -Math.PI / 2, c * 0.5, nh, c * 0.4);
    }
    const ceil = new GB();
    ceil.box(-w / 2, y1 - lin, -d / 2, w / 2, y1, d / 2, true, true);
    P.gb(trim, ceil, M);
    const n = o.open.pillars, ph = wall - lin;
    for (const [len, other, axis] of [[w, d, 0], [d, w, 1]] as const) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < n; i++) {
          const s = -len / 2 + c + ((i + 0.5) * (len - 2 * c)) / n;
          const face = axis === 0 ? (side > 0 ? 0 : Math.PI) : (side > 0 ? Math.PI / 2 : -Math.PI / 2);
          if (axis === 0) P.put('pillar', trim, M, s, plinth, side * (other / 2 - 0.3), face, ph * 0.42, ph, ph * 0.42);
          else P.put('pillar', trim, M, side * (other / 2 - 0.3), plinth, s, face, ph * 0.42, ph, ph * 0.42);
        }
      }
    }
  } else g.frustum(0, 0, plinth, y1, w, d, w, d, false);
  for (const [len, other, axis] of (o.open ? [] : [[w, d, 0], [d, w, 1]]) as [number, number, number][]) {
    for (const side of [-1, 1]) {
      for (let i = 0; i <= bays; i++) {
        const s = -len / 2 + pw / 2 + (i * (len - pw)) / bays;
        if (o.vyala && (i === 0 || i === bays)) continue;
        if (axis === 0) g.box(s - pw / 2, plinth, side * other / 2 - (side < 0 ? po : 0), s + pw / 2, y1 - 0.05, side * other / 2 + (side > 0 ? po : 0), false);
        else g.box(side * other / 2 - (side < 0 ? po : 0), plinth, s - pw / 2, side * other / 2 + (side > 0 ? po : 0), y1 - 0.05, s + pw / 2, false);
      }
      // niche in the middle bay (devakoshta) on the sides and back; the door on the front
      const nw = Math.min((len - pw) / bays - pw * 1.2, len * 0.22), nh = wall * 0.62;
      const yn = plinth + wall * 0.18;
      const front = axis === 0 && side > 0;
      if (front && o.door !== false) {
        const dw = Math.min(nw * 1.1, w * 0.24), dh = wall * 0.72;
        dk.box(-dw / 2, plinth, d / 2 - 0.02, dw / 2, plinth + dh, d / 2 + 0.03);
        g.box(-dw / 2 - pw * 0.6, plinth, d / 2, dw / 2 + pw * 0.6, plinth + dh + pw * 0.6, d / 2 + po * 0.6, false);
      } else if (o.niches !== false && nw > 0.2) {
        if (axis === 0) dk.box(-nw / 2, yn, side * (other / 2 + 0.02) - 0.02, nw / 2, yn + nh, side * (other / 2 + 0.02) + 0.02);
        else dk.box(side * (other / 2 + 0.02) - 0.02, yn, -nw / 2, side * (other / 2 + 0.02) + 0.02, yn + nh, nw / 2);
        // the deity in the niche
        if (axis === 0) P.put('figure', fig, M, 0, yn + 0.05, side * (other / 2 + 0.05), side > 0 ? 0 : Math.PI, nh * 0.8, nh * 0.85, nh * 0.6);
        else P.put('figure', fig, M, side * (other / 2 + 0.05), yn + 0.05, 0, side > 0 ? Math.PI / 2 : -Math.PI / 2, nh * 0.8, nh * 0.85, nh * 0.6);
      }
    }
  }
  if (o.vyala && !o.open) {
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      // a rearing lion pilaster on each face at the corner
      P.put('vyala', trim, M, sx * (w / 2 - pw * 0.5), plinth, sz * d / 2, sz > 0 ? 0 : Math.PI, wall * 0.42, wall, wall * 0.42);
      P.put('vyala', trim, M, sx * w / 2, plinth, sz * (d / 2 - pw * 0.5), sx > 0 ? Math.PI / 2 : -Math.PI / 2, wall * 0.42, wall, wall * 0.42);
    }
  }
  P.gb(o.mat, g, M);
  P.gb(dark, dk, M);
  let y = kapota(P, trim, M, w, d, y1, Math.max(0.3, w * 0.06) * cs, Math.max(0.18, w * 0.035) * cs);
  const tops = [y];
  let cw = w, cd = d;
  const inset = o.inset ?? 0.12;
  let uh = o.upper ?? w * 0.26;
  const shrink = o.shrink ?? 0.86;
  for (let t = 1; t <= o.talas; t++) {
    // hara on the roof edge of the storey below (or corner figures)
    const u = Math.max(0.45, Math.min(1.6, cw * (o.haraSize ?? 0.19)));
    const hasHara = o.haras?.[t - 1] ?? true;
    const top = t === o.talas;
    if (hasHara) hara(P, o.mat, M, cw, cd, y, u, { corner: 'kuta', fig });
    else {
      const c = top ? (o.top ?? 'none') : (o.corners?.[t - 1] ?? 'none');
      if (c !== 'none') hara(P, o.mat, M, cw, cd, y, u, { corner: c, mid: false, fig });
    }
    if (top) break;
    // the next storey, set back behind the hara
    const nw = cw * (1 - 2 * inset) - (hasHara ? u * 0.25 : 0), nd = cd * (1 - 2 * inset) - (hasHara ? u * 0.25 : 0);
    const s = new GB(), sd = new GB();
    s.frustum(0, 0, y, y + uh, nw, nd, nw, nd, false);
    // corner pilasters and a projecting central bay (bhadra) with a shallow sculpture niche on each face
    const pp = Math.max(0.14, nw * 0.06);
    for (const [len, other, axis] of [[nw, nd, 0], [nd, nw, 1]] as const) {
      for (const side of [-1, 1]) {
        for (const f of [-0.5, 0.5]) {
          const sx = f * (len - pp);
          if (axis === 0) s.box(sx - pp / 2, y, side * other / 2 - 0.04, sx + pp / 2, y + uh - 0.05, side * other / 2 + 0.04, false);
          else s.box(side * other / 2 - 0.04, y, sx - pp / 2, side * other / 2 + 0.04, y + uh - 0.05, sx + pp / 2, false);
        }
        const bw = len * 0.36, bo = Math.max(0.1, len * 0.03), nwid = len * 0.14, ny0 = y + uh * 0.2, ny1 = y + uh * 0.78;
        if (axis === 0) {
          s.box(-bw / 2, y, side * other / 2 - 0.05, bw / 2, y + uh - 0.03, side * (other / 2 + bo), false);
          sd.box(-nwid / 2, ny0, side * (other / 2 + bo) - 0.02, nwid / 2, ny1, side * (other / 2 + bo) + 0.02);
        } else {
          s.box(side * other / 2 - 0.05, y, -bw / 2, side * (other / 2 + bo), y + uh - 0.03, bw / 2, false);
          sd.box(side * (other / 2 + bo) - 0.02, ny0, -nwid / 2, side * (other / 2 + bo) + 0.02, ny1, nwid / 2);
        }
      }
    }
    P.gb(o.mat, s, M);
    P.gb(o.niche ?? trim, sd, M);
    y = kapota(P, trim, M, nw, nd, y + uh, Math.max(0.24, nw * 0.07) * cs, Math.max(0.14, nw * 0.04) * cs);
    tops.push(y);
    cw = nw; cd = nd;
    uh *= shrink;
  }
  const griva = y;
  let tip = y;
  const R = o.crownR ?? cw * 0.46, gh = o.grivaH ?? cw * 0.34, ch = o.crownH ?? cw * 0.5;
  if (o.crown !== 'none') {
    const r = o.crownR ? o.crownR * 0.62 : cw * 0.3;
    tip = crown(P, o.mat, M, y + 0.02, {
      kind: o.crown ?? 'oct', r, gh, R, h: ch, stupi: o.stupi ?? cw * 0.38, stupiMat: o.stupiMat, dark,
    });
  }
  if (o.wash) {
    // floodlit at night: thin additive shells just outside each storey and over the crown ('beam' fades in at night)
    const k4 = Math.SQRT2;
    for (let k = 0; k < o.wash; k++) {
      const e = 0.06 + 0.06 * k;
      const g = new GB();
      let ww = w, yb = plinth;
      for (let i = 0; i < tops.length; i++) {
        const prof: [number, number][] = [[(ww / 2 + e) * k4, yb], [(ww / 2 + e) * k4, tops[i]]];
        g.lathe(prof, 4, 0, 0, Math.PI / 4, 1, d / w);
        yb = tops[i];
        ww = i + 1 < tops.length ? ww * (1 - 2 * inset) : cw;
      }
      const kk = 1 / Math.cos(Math.PI / 8);
      g.lathe([[R * 0.62 * kk + e, griva], [R * 0.62 * kk + e, griva + gh], [R * kk + e, griva + gh + ch * 0.25], [R * 0.84 * kk + e, griva + gh + ch * 0.5],
        [R * 0.6 * kk + e, griva + gh + ch * 0.72], [R * 0.32 * kk + e, griva + gh + ch * 0.9], [0.001, griva + gh + ch + e]], 8);
      P.gb('beam', g, M);
    }
  }
  return { tops, griva, tip, topW: cw, M };
}

/**
 * Wagon-vault (shala) roof along x: len long, wid across, from y up h, with horseshoe gable ends (kudu arches) and
 * `stupis` finials along the ridge. Built round the frame origin.
 */
export function shalaRoof(P: Pal, m: PMat, M: THREE.Matrix4, len: number, wid: number, y: number, h: number,
  o: { stupis?: number; gable?: PMat; dark?: PMat; seg?: number } = {}) {
  const g = new GB(), gb = new GB();
  const n = o.seg ?? 8;
  const prof: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    // a slightly pointed barrel (horseshoe section), widest just above the eaves
    const r = wid / 2 * (1 + 0.06 * Math.sin(t));
    prof.push([-Math.cos(t) * r, y + Math.sin(t) * h * (0.9 + 0.1 * Math.sin(t))]);
  }
  const x0 = -len / 2, x1 = len / 2;
  for (let i = 0; i < n; i++) {
    const [z0, y0] = prof[i], [z1, y1] = prof[i + 1];
    g.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], [0, (y0 + y1) / 2 - y, (z0 + z1) / 2]);
  }
  // gable ends: the vault's section closed, and a projecting horseshoe frame (kudu) on each end
  for (const sx of [-1, 1]) {
    const xe = sx > 0 ? x1 : x0;
    for (let i = 0; i < n; i++) gb.tri([xe, y, 0], [xe, prof[i][1], prof[i][0]], [xe, prof[i + 1][1], prof[i + 1][0]], [sx, 0, 0]);
    const f = new GB();
    for (let i = 0; i < n; i++) {
      const [za, ya] = prof[i], [zb, yb] = prof[i + 1];
      f.quad([xe, ya, za * 1.08], [xe, yb, zb * 1.08], [xe + sx * 0.16, yb, zb * 1.08], [xe + sx * 0.16, ya, za * 1.08], [0, (ya + yb) / 2 - y, (za + zb) / 2]);
      f.quad([xe + sx * 0.16, ya, za * 1.08], [xe + sx * 0.16, yb, zb * 1.08], [xe + sx * 0.16, yb, zb * 0.84], [xe + sx * 0.16, ya, za * 0.84], [sx, 0, 0]);
    }
    P.gb(o.gable ?? m, f, M);
    if (o.dark) {
      const d = new GB();
      d.box(xe + sx * 0.02 - 0.02, y + h * 0.12, -wid * 0.14, xe + sx * 0.02 + 0.02, y + h * 0.62, wid * 0.14);
      P.gb(o.dark, d, M);
    }
  }
  P.gb(m, g, M);
  P.gb(o.gable ?? m, gb, M);
  // ridge finials
  const k = o.stupis ?? 0;
  if (k > 0) {
    const s = new GB();
    const sh = Math.max(0.3, h * 0.42), sr = Math.max(0.1, wid * 0.07);
    for (let i = 0; i < k; i++) {
      const x = k === 1 ? 0 : x0 + len * 0.1 + (i * len * 0.8) / (k - 1);
      s.lathe([[sr, y + h * 0.96], [sr * 1.2, y + h + sh * 0.3], [sr * 0.6, y + h + sh * 0.65], [0.001, y + h + sh]], 5, x, 0);
    }
    P.gb(m, s, M);
  }
}

/** Apsidal plan: a rectangle len long (front end at +x) with a semicircle closing the back (-x end). */
export function apsidal(len: number, wid: number, seg = 8): V2[] {
  const r = wid / 2, xa = -len / 2 + r;
  const pts: V2[] = [[len / 2, -r], [len / 2, r]];
  for (let i = 0; i <= seg; i++) {
    const t = Math.PI / 2 + (i / seg) * Math.PI;
    pts.push([xa + Math.cos(t) * r, Math.sin(t) * r]);
  }
  return pts;
}

/**
 * Gajaprishta (elephant-back) roof over an apsidal plan len x wid (front at +x): a barrel vault from the front
 * to the apse, where it turns into a half dome. A horseshoe gable on the front.
 */
export function gajaprishta(P: Pal, m: PMat, M: THREE.Matrix4, len: number, wid: number, y: number, h: number, o: { gable?: PMat; dark?: PMat; stupis?: number } = {}) {
  const r = wid / 2, xa = -len / 2 + r, n = 8;
  const prof: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI;
    prof.push([-Math.cos(t) * r * (1 + 0.05 * Math.sin(t)), y + Math.sin(t) * h]);
  }
  const g = new GB(), gf = new GB();
  // barrel from the apse line to the front
  for (let i = 0; i < n; i++) {
    const [z0, y0] = prof[i], [z1, y1] = prof[i + 1];
    g.quad([xa, y0, z0], [len / 2, y0, z0], [len / 2, y1, z1], [xa, y1, z1], [0, (y0 + y1) / 2 - y, (z0 + z1) / 2]);
  }
  // half dome over the apse: the same section swept round the back
  const steps = 8;
  for (let k = 0; k < steps; k++) {
    const a0 = Math.PI / 2 + (k / steps) * Math.PI, a1 = Math.PI / 2 + ((k + 1) / steps) * Math.PI;
    for (let i = 0; i < n / 2; i++) {
      const [ra, ya] = [Math.abs(prof[i][0]), prof[i][1]], [rb, yb] = [Math.abs(prof[i + 1][0]), prof[i + 1][1]];
      const am = (a0 + a1) / 2;
      g.quad([xa + Math.cos(a0) * ra, ya, Math.sin(a0) * ra], [xa + Math.cos(a1) * ra, ya, Math.sin(a1) * ra],
        [xa + Math.cos(a1) * rb, yb, Math.sin(a1) * rb], [xa + Math.cos(a0) * rb, yb, Math.sin(a0) * rb],
        [Math.cos(am) * (yb - ya), rb < ra ? ra - rb + 0.01 : 0.01, Math.sin(am) * (yb - ya)]);
    }
  }
  // front gable
  for (let i = 0; i < n; i++) gf.tri([len / 2, y, 0], [len / 2, prof[i][1], prof[i][0]], [len / 2, prof[i + 1][1], prof[i + 1][0]], [1, 0, 0]);
  for (let i = 0; i < n; i++) {
    const [za, ya] = prof[i], [zb, yb] = prof[i + 1];
    gf.quad([len / 2, ya, za * 1.08], [len / 2, yb, zb * 1.08], [len / 2 + 0.14, yb, zb * 1.08], [len / 2 + 0.14, ya, za * 1.08], [0, (ya + yb) / 2 - y, (za + zb) / 2]);
    gf.quad([len / 2 + 0.14, ya, za * 1.08], [len / 2 + 0.14, yb, zb * 1.08], [len / 2 + 0.14, yb, zb * 0.82], [len / 2 + 0.14, ya, za * 0.82], [1, 0, 0]);
  }
  P.gb(m, g, M);
  P.gb(o.gable ?? m, gf, M);
  if (o.dark) {
    const d = new GB();
    d.box(len / 2 + 0.01, y + h * 0.15, -r * 0.28, len / 2 + 0.05, y + h * 0.6, r * 0.28);
    P.gb(o.dark, d, M);
  }
  if (o.stupis) {
    const s = new GB();
    const sh = Math.max(0.3, h * 0.4), sr = Math.max(0.09, wid * 0.06);
    for (let i = 0; i < o.stupis; i++) {
      const x = xa + ((i + 0.5) * (len / 2 - xa)) / o.stupis;
      s.lathe([[0.001, y + h * 0.97], [sr, y + h * 0.97], [sr * 1.2, y + h + sh * 0.3], [sr * 0.6, y + h + sh * 0.65], [0.001, y + h + sh]], 6, x, 0);
    }
    P.gb(m, s, M);
  }
}

/** Draupadi's kutagara roof: a square hut roof with curved, thatch-like faces and a deep curved eave, w x d at y. */
export function hutRoof(P: Pal, m: PMat, M: THREE.Matrix4, w: number, d: number, y: number, h: number, finial?: PMat) {
  const k = Math.SQRT2;
  const a = Math.max(w, d) / 2;
  const sx = w / (2 * a), sz = d / (2 * a);
  const g = new GB();
  // the eave sweeps down at the edge like bent thatch, then the faces bulge up to the top
  g.lathe([[0.001, y - 0.02], [a * 1.1 * k, y - 0.02], [a * 1.24 * k, y - h * 0.1], [a * 1.22 * k, y + h * 0.04], [a * 1.12 * k, y + h * 0.22],
    [a * 0.98 * k, y + h * 0.45], [a * 0.78 * k, y + h * 0.66], [a * 0.5 * k, y + h * 0.84], [a * 0.22 * k, y + h * 0.95], [0.001, y + h]], 4, 0, 0, Math.PI / 4, sx, sz);
  P.gb(m, g, M);
  if (finial) {
    const f = new GB();
    f.lathe([[0.001, y + h - 0.05], [a * 0.12, y + h - 0.05], [a * 0.14, y + h + a * 0.12], [a * 0.06, y + h + a * 0.3], [0.001, y + h + a * 0.42]], 6);
    P.gb(finial, f, M);
  }
}

// ------------------------------------------------------------------------------------- rock

export interface DomeOpts {
  /** peak rise above the outline (m) and the distance over which it rises from the edge */
  h: number; fall: number;
  /** height of the outline relative to the origin (sunk below the ground) */
  base: number;
  /** grid spacing (m) */
  cell?: number;
  seed?: number;
  /** noise amplitude as a fraction of the rise */
  rough?: number;
  /** extra height at a point (a terrain estimate) */
  lift?: (x: number, z: number) => number;
  /** 0..1 multiplier on the rise (0 keeps mapped buildings clear) */
  keep?: (x: number, z: number) => number;
  /** only cells whose centre passes */
  clip?: (x: number, z: number) => boolean;
}

/**
 * A whaleback outcrop over a mapped bare-rock ring: a height field on a grid that rises from below the ground at
 * the outline to `h` inside, with noise, so the visible rock edge follows the outline. Returns the triangle count.
 */
export function rockDome(P: Pal, m: PMat, ring: V2[], o: DomeOpts): { tris: number; at: (x: number, z: number) => number } {
  const seed = o.seed ?? 1, rough = o.rough ?? 0.25;
  /** the surface height at a point (the grid samples this) */
  const at = (x: number, z: number, dd = ringDist([x, z], ring) * (inRing([x, z], ring) ? 1 : -1)) => {
    const lift = o.lift ? o.lift(x, z) : 0;
    if (dd <= 0) return o.base + lift + dd * 0.6;
    const t = Math.min(1, dd / o.fall);
    const rise = t * t * (3 - 2 * t);
    const keep = o.keep ? o.keep(x, z) : 1;
    const nz2 = noise2(x, z, seed), nz3 = noise2(x * 2.3, z * 2.3, seed + 5);
    return o.base + lift + rise * keep * o.h * (1 + rough * (0.75 * nz2 + 0.25 * nz3));
  };
  if (ring.length < 3) return { tris: 0, at };
  const b = bounds(ring), s = o.cell ?? 4;
  const nx = Math.ceil((b.w + 2 * s) / s) + 1, nz = Math.ceil((b.d + 2 * s) / s) + 1;
  const X0 = b.x0 - s, Z0 = b.z0 - s;
  const H = new Float32Array(nx * nz), D = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = X0 + i * s, z = Z0 + j * s;
      const dd = ringDist([x, z], ring) * (inRing([x, z], ring) ? 1 : -1);
      D[j * nx + i] = dd;
      H[j * nx + i] = at(x, z, dd);
    }
  }
  const g = new GB();
  for (let j = 0; j + 1 < nz; j++) {
    for (let i = 0; i + 1 < nx; i++) {
      const k00 = j * nx + i, k10 = k00 + 1, k01 = k00 + nx, k11 = k01 + 1;
      if (Math.max(D[k00], D[k10], D[k01], D[k11]) <= -s * 0.1) continue;
      const cx = X0 + (i + 0.5) * s, cz = Z0 + (j + 0.5) * s;
      if (o.clip && !o.clip(cx, cz)) continue;
      const p00: V3 = [X0 + i * s, H[k00], Z0 + j * s], p10: V3 = [X0 + (i + 1) * s, H[k10], Z0 + j * s];
      const p01: V3 = [X0 + i * s, H[k01], Z0 + (j + 1) * s], p11: V3 = [X0 + (i + 1) * s, H[k11], Z0 + (j + 1) * s];
      // split along the shorter diagonal so ridges stay crisp
      if (Math.abs(H[k00] - H[k11]) < Math.abs(H[k10] - H[k01])) { g.tri(p00, p10, p11, [0, 1, 0]); g.tri(p00, p11, p01, [0, 1, 0]); }
      else { g.tri(p00, p10, p01, [0, 1, 0]); g.tri(p10, p11, p01, [0, 1, 0]); }
    }
  }
  const n = g.count;
  P.gb(m, g);
  return { tris: n, at };
}

// ------------------------------------------------------------------------------------- night and site furniture

/**
 * A ground floodlight aimed at a point: a small dark housing with a glowing face ('floodlight') and an additive
 * light cone ('beam') from the lamp to a disc of radius r round the target.
 */
export function floodlight(P: Pal, from: V3, to: V3, r: number, seg = 14, cone = true) {
  const d = new THREE.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const len = d.length();
  if (len < 0.5) return;
  d.normalize();
  const side = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.95 ? new THREE.Vector3(1, 0, 0) : UP).normalize();
  const up = new THREE.Vector3().crossVectors(side, d).normalize();
  const face = Math.atan2(d.x, d.z);
  const L = place(from[0], from[1], from[2], face);
  P.box('darkSteel', L, -0.35, 0, -0.35, 0.35, 0.45, 0.25);
  P.box('floodlight', L, -0.3, 0.06, 0.25, 0.3, 0.42, 0.29);
  if (!cone) return;
  const apex: V3 = [from[0] + d.x * 0.4, from[1] + 0.3 + d.y * 0.4, from[2] + d.z * 0.4];
  for (let k = 0; k < seg; k++) {
    const a0 = (k / seg) * TAU, a1 = ((k + 1) / seg) * TAU;
    const p = (a: number): V3 => [to[0] + (side.x * Math.cos(a) + up.x * Math.sin(a)) * r, to[1] + (side.y * Math.cos(a) + up.y * Math.sin(a)) * r,
      to[2] + (side.z * Math.cos(a) + up.z * Math.sin(a)) * r];
    P.S.tri('beam', apex, p(a0), p(a1));
  }
}

/** Fence along a polyline: instanced posts every `step` metres and two rails per span. y(x, z) is the ground. */
export function fence(P: Pal, pts: V2[], o: { closed?: boolean; step?: number; h?: number; post?: PMat; rail?: PMat; y: (x: number, z: number) => number }) {
  const step = o.step ?? 4, h = o.h ?? 1.3, post = o.post ?? 'darkSteel', rail = o.rail ?? 'darkSteel';
  const n = o.closed ? pts.length : pts.length - 1;
  const g = new GB();
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    const k = Math.max(1, Math.round(len / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      P.put('post', post, null, x, o.y(x, z) - 0.8, z, 0, 1, h + 0.8, 1);
    }
    const ya = o.y(a[0], a[1]), yb = o.y(b[0], b[1]);
    for (const f of [0.35, 0.92]) g.seg([a[0], ya + h * f, a[1]], [b[0], yb + h * f, b[1]], 0.05);
  }
  P.gb(rail, g);
}

/** Instanced boulders at the given points (size range in metres), seated on y(x, z) and sunk a little. */
export function scatterBoulders(P: Pal, m: PMat, pts: V2[], o: { size: [number, number]; y: (x: number, z: number) => number; sink?: number; flat?: number; kinds?: UnitKind[] }) {
  const kinds: UnitKind[] = o.kinds ?? ['boulder0', 'boulder1', 'boulder2'];
  for (const [x, z] of pts) {
    const r = P.r(o.size[0], o.size[1]);
    P.put(P.pick(kinds), m, null, x, o.y(x, z) - r * (o.sink ?? 0.25), z, P.r(0, TAU), r * P.r(0.85, 1.25), r * (o.flat ?? 0.8), r * P.r(0.85, 1.25));
  }
}
