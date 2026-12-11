// Shared parts for the zoo and park models (vandalur_zoo, guindy_childrens_park, chennai_snake_park, crocodile_bank),
// built on _modern.ts, _campus.ts, _univ.ts and _hospital.ts (never edited here). Never loaded as a landmark.
//
// NETTING
//   Net                                a see-through dark netting skin (chain link, aviary nets): one mesh with its own
//                                      transparent material, left out of the merged and far versions (userData.keepUV)
// BARRIERS (every part stands on the record's terrain, sampled along the line)
//   railAlong(M, line, o)              a visitor railing: posts and two rails, both faces
//   fenceAlong(M, N, line, o)          a tall chain-link fence: posts, top and bottom rails, a net, an optional overhang
//                                      leaning in (big cats)
//   moatEdge(M, line, inward, o)       the visitor side of an open enclosure: a stone parapet with a railing and, a moat's
//                                      width inside, the low retaining wall of the dry moat
// WATER AND ROCK
//   pool(M, ring, o)                   a raised pool: stone rim and a level water surface a little above the ground (the
//                                      terrain cannot be cut), optional island
//   rock(M, x, z, r, h, yaw)           one boulder (instanced);  rockPile(M, c, n, spread, rand, o)  a heap of them
// BUILDINGS
//   zooHouse(M, ring, h, o)            any small zoo building on its footprint at its measured height: washed walls, a few
//                                      windows and a door, a hipped tiled or sheet roof (or a flat roof with a parapet)
//   shelterHouse(M, ring, h, o)        a night shelter or animal house: rubble-stone walls, dark keeper doors, tiled roof
//   meshCage(M, N, ring, h, o)         a walk-in cage or aviary on any outline: posts, a top frame, netting walls and roof
//   meshDome(M, N, c, rx, rz, h, o)    a domed aviary: a lattice of ribs and rings on a kerb, its net, and masts
// VISITORS
//   shelterStop(M, p, t, o)            a roofed stop with benches (battery vehicle stops, rest sheds)
//   bov(M, x, z, dx, dz)               a battery-operated visitor vehicle;  safariBus(M, x, z, dx, dz)  a safari bus
//   boardwalk(M, line, o)              a raised walkway on piles with railings (bird watching)
//   lampPost(M, x, z, h)               a park lamp;  playground(M, ring, rand)  slides, swings and a climbing frame
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import { type Edge, type MKey, type V2, type V3, at, centreOf, ringArea, ringEdges, warm } from './_campus';
import type { MatName } from '../kit';
import type { Modern } from './_modern';
import { inside } from './_airport';
import { insetRing } from './_memorial';
import { tiledRoof } from './_hospital';

// ================================================================================================== geometry helpers

/** Points along a polyline (closed: back to the start) no further apart than step. */
export function resample(line: V2[], step: number, closed = false): V2[] {
  const out: V2[] = [];
  const n = closed ? line.length : line.length - 1;
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.max(1, Math.ceil(L / step));
    for (let j = 0; j < k; j++) out.push([a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k]);
  }
  if (!closed && line.length) out.push(line[line.length - 1]);
  return out;
}

/** The length of a polyline. */
export function lineLength(line: V2[]): number {
  let s = 0;
  for (let i = 0; i + 1 < line.length; i++) s += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
  return s;
}

/** The point s metres along a polyline and its unit direction there. */
export function pointAlong(line: V2[], s: number): { p: V2; t: V2 } {
  let left = s;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= L || i === line.length - 2) {
      const f = L > 0 ? Math.min(1, Math.max(0, left / L)) : 0;
      return { p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], t: L > 0 ? [(b[0] - a[0]) / L, (b[1] - a[1]) / L] : [1, 0] };
    }
    left -= L;
  }
  return { p: line[0] ?? [0, 0], t: [1, 0] };
}

/** Distance from p to a polyline. */
export function lineDist(p: V2, line: V2[]): number {
  let d = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
    const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0;
    d = Math.min(d, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz));
  }
  return d;
}

/** A polyline offset sideways by d (positive to the left of the direction of travel). */
export function offsetLine(line: V2[], d: number): V2[] {
  return line.map((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    return [p[0] - (dz / L) * d, p[1] + (dx / L) * d] as V2;
  });
}

/** The ring's edges grouped into runs of consecutive edges that pass a test (open polylines). */
export function runsOf(ring: V2[], test: (e: Edge) => boolean): V2[][] {
  const es = ringEdges(ring, 0.05);
  if (!es.length) return [];
  const flags = es.map(test);
  if (flags.every(Boolean)) return [[...ring, ring[0]]];
  const out: V2[][] = [];
  // start just after an edge that fails, so runs that wrap past the start are kept whole
  const s0 = flags.findIndex((f) => !f);
  let cur: V2[] | null = null;
  for (let k = 1; k <= es.length; k++) {
    const i = (s0 + k) % es.length, e = es[i];
    if (flags[i]) { if (!cur) cur = [e.a]; cur.push(e.b); } else if (cur) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  return out;
}

/** A cheap post unit: an open three-sided prism (6 triangles), base at y = 0, unit size (scale it). */
export function postUnit(M: Modern, mat: MKey): string {
  return M.custom('zoo:post', mat, () => { const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 3, 1, true).translate(0, 0.5, 0).toNonIndexed(); g.deleteAttribute('normal'); g.deleteAttribute('uv'); return g; });
}

/** A thin rod from a to b (an open three-sided prism, 6 triangles): ribs, struts, cables. */
export function rod(M: Modern, mat: MKey, a: V3, b: V3, r: number) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
  if (L < 1e-3) return;
  const g = new THREE.CylinderGeometry(r, r, L, 3, 1, true).translate(0, L / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate(a[0], a[1], a[2]);
  M.G.add(mat, g);
  g.dispose();
}

// ================================================================================================== netting

/** See-through dark netting. Draw quads into it and build() it once into the group. */
export class Net {
  private pos: number[] = [];
  constructor(readonly color = 0x262b2e, readonly opacity = 0.24) {}
  quad(a: V3, b: V3, c: V3, d: V3) { this.pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
  tri(a: V3, b: V3, c: V3) { this.pos.push(...a, ...b, ...c); }
  get triangles() { return this.pos.length / 9; }
  build(group: THREE.Group) {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const mat = new THREE.MeshLambertMaterial({ color: this.color, transparent: true, opacity: this.opacity, depthWrite: false, side: THREE.DoubleSide });
    mat.name = 'zoo:net';
    const mesh = new THREE.Mesh(g, mat);
    mesh.name = 'net';
    // kept out of the merged static mesh and out of the far version (a faint net vanishes at a distance anyway)
    mesh.userData.keepUV = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = 2;
    group.add(mesh);
    this.pos = [];
  }
}

// ================================================================================================== barriers

export interface RailOpts { h?: number; step?: number; mat?: MKey; post?: MKey; closed?: boolean; lift?: number; rails?: number }

/** A visitor railing along a line on the terrain: posts every step and rails (two-faced strips). */
export function railAlong(M: Modern, line: V2[], o: RailOpts = {}) {
  const h = o.h ?? 1.0, step = o.step ?? 7, mat = o.mat ?? 'darkSteel', lift = o.lift ?? 0, rails = o.rails ?? 1;
  const pts = resample(line, step, o.closed);
  if (o.closed && pts.length) pts.push(pts[0]);
  const post = postUnit(M, o.post ?? mat);
  for (let i = 0; i < pts.length; i++) {
    const [x, z] = pts[i];
    if (o.closed && i === pts.length - 1) break;
    M.put(post, x, M.g(x, z) + lift - 0.3, z, 0, 0.1, h + 0.3, 0.1);
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], ya = M.g(a[0], a[1]) + lift, yb = M.g(b[0], b[1]) + lift;
    for (let r = 0; r < rails; r++) {
      const y = h - r * (h * 0.45);
      M.G.quad(mat, [a[0], ya + y - 0.06, a[1]], [b[0], yb + y - 0.06, b[1]], [b[0], yb + y, b[1]], [a[0], ya + y, a[1]], [-(b[1] - a[1]), 0, b[0] - a[0]], true);
    }
  }
}

export interface FenceOpts { h?: number; step?: number; post?: MKey; closed?: boolean; overhang?: number; inward?: V2 | ((p: V2) => V2); rail?: MKey }

/**
 * A tall chain-link fence on the terrain: steel posts every step metres, top and bottom rails, the net between them, and
 * (big cats, bears) an overhang leaning in at the top towards inward (a direction, or a function of the point).
 */
export function fenceAlong(M: Modern, N: Net, line: V2[], o: FenceOpts = {}) {
  const h = o.h ?? 3.5, step = o.step ?? 12, postM = o.post ?? 'darkSteel', railM = o.rail ?? postM;
  const pts = resample(line, step, o.closed);
  if (o.closed && pts.length) pts.push(pts[0]);
  const post = postUnit(M, postM);
  const inw = (p: V2): V2 => (typeof o.inward === 'function' ? o.inward(p) : o.inward ?? [0, 0]);
  for (let i = 0; i < pts.length; i++) {
    if (o.closed && i === pts.length - 1) break;
    const [x, z] = pts[i], y = M.g(x, z);
    M.put(post, x, y - 0.5, z, 0, 0.16, h + 0.5 + (o.overhang ? o.overhang * 0.6 : 0), 0.16);
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    const n: V3 = [-(b[1] - a[1]), 0, b[0] - a[0]];
    N.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + h, b[1]], [a[0], ya + h, a[1]]);
    M.G.quad(railM, [a[0], ya + h - 0.08, a[1]], [b[0], yb + h - 0.08, b[1]], [b[0], yb + h, b[1]], [a[0], ya + h, a[1]], n, true);
    if (o.overhang) {
      const da = inw(a), db = inw(b), k = o.overhang;
      N.quad([a[0], ya + h, a[1]], [b[0], yb + h, b[1]], [b[0] + db[0] * k, yb + h + k * 0.6, b[1] + db[1] * k], [a[0] + da[0] * k, ya + h + k * 0.6, a[1] + da[1] * k]);
    }
  }
}

export interface MoatOpts { wall?: MKey; cop?: MKey; h?: number; moat?: number; inner?: MKey; rail?: boolean; railMat?: MKey }

/**
 * The visitor side of an open enclosure along line: a stone parapet (h tall, default 1.0 m) with a railing on top, and
 * moat metres inside it (towards inward, a unit vector or a function of the point) the low retaining wall of the dry
 * moat, so that the gap between the two reads as the moat.
 */
export function moatEdge(M: Modern, line: V2[], inward: V2 | ((p: V2) => V2), o: MoatOpts = {}) {
  const h = o.h ?? 1.0, moat = o.moat ?? 4, wall = o.wall ?? 'granite', cop = o.cop ?? 'stone';
  const pts = resample(line, 10);
  const inw = (p: V2): V2 => (typeof inward === 'function' ? inward(p) : inward);
  const inner = pts.map((p) => { const d = inw(p); return [p[0] + d[0] * moat, p[1] + d[1] * moat] as V2; });
  slabWall(M, pts, h, 0.45, wall, cop);
  slabWall(M, inner, 0.45, 0.6, o.inner ?? 'darkGranite', o.inner ?? 'darkGranite');
  if (o.rail !== false) railAlong(M, pts, { h: 1.0, lift: h, step: 7, mat: o.railMat ?? 'darkSteel', rails: 1 });
}

/** A solid wall along an open polyline on the terrain: both faces, the top, the ends. */
export function slabWall(M: Modern, pts: V2[], h: number, t: number, mat: MKey, top: MKey = mat) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) continue;
    const nx = (-(b[1] - a[1]) / L) * (t / 2), nz = ((b[0] - a[0]) / L) * (t / 2);
    const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    for (const s of [1, -1]) {
      M.G.quad(mat, [a[0] + nx * s, ya - 0.6, a[1] + nz * s], [b[0] + nx * s, yb - 0.6, b[1] + nz * s], [b[0] + nx * s, yb + h, b[1] + nz * s], [a[0] + nx * s, ya + h, a[1] + nz * s], [nx * s, 0, nz * s]);
    }
    M.G.quad(top, [a[0] + nx, ya + h, a[1] + nz], [b[0] + nx, yb + h, b[1] + nz], [b[0] - nx, yb + h, b[1] - nz], [a[0] - nx, ya + h, a[1] - nz], [0, 1, 0]);
    if (i === 0 || i === pts.length - 2) {
      const [p, y, dir] = i === 0 ? [a, ya, -1] : [b, yb, 1];
      const tx = ((b[0] - a[0]) / L) * dir, tz = ((b[1] - a[1]) / L) * dir;
      M.G.quad(mat, [p[0] + nx, y - 0.6, p[1] + nz], [p[0] - nx, y - 0.6, p[1] - nz], [p[0] - nx, y + h, p[1] - nz], [p[0] + nx, y + h, p[1] + nz], [tx, 0, tz]);
    }
  }
}

// ================================================================================================== water and rock

export interface PoolOpts { rim?: MKey; water?: MKey; lift?: number; rimW?: number; island?: number; islandMat?: MKey }

/**
 * A pool on a ring, raised a little above the ground because the terrain cannot be cut: a stone rim from below the
 * ground to lift + 0.15, a level water surface at lift above the highest ground under it, and an optional island
 * (a share of the pool's size) in the middle. Returns the water level.
 */
export function pool(M: Modern, ring: V2[], o: PoolOpts = {}): number {
  if (ring.length < 3) return 0;
  let lo = Infinity, hi = -Infinity;
  for (const [x, z] of ring) { const y = M.g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const c = centreOf(ring), yc = M.g(c[0], c[1]);
  lo = Math.min(lo, yc); hi = Math.max(hi, yc);
  const wy = hi + (o.lift ?? 0.25), top = wy + 0.15, rim = o.rim ?? 'stone';
  const inner = insetRing(ring, o.rimW ?? 0.45);
  M.G.walls(rim, ring, lo - 0.6, top);
  M.G.cap(o.water ?? 'water', inner, wy, 1);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], ia = inner[i], ib = inner[(i + 1) % ring.length];
    M.G.quad(rim, [a[0], top, a[1]], [b[0], top, b[1]], [ib[0], top, ib[1]], [ia[0], top, ia[1]], [0, 1, 0]);
    M.G.quad(rim, [ia[0], wy - 0.05, ia[1]], [ib[0], wy - 0.05, ib[1]], [ib[0], top, ib[1]], [ia[0], top, ia[1]], [c[0] - (ia[0] + ib[0]) / 2, 0, c[1] - (ia[1] + ib[1]) / 2]);
  }
  if (o.island) {
    const isl = ring.map(([x, z]) => [c[0] + (x - c[0]) * o.island!, c[1] + (z - c[1]) * o.island!] as V2);
    M.G.prism(o.islandMat ?? 'sand', isl, wy - 0.2, wy + 0.35);
  }
  return wy;
}

/** One boulder of radius r and height h standing on the terrain (instanced). */
export function rock(M: Modern, x: number, z: number, r: number, h = r * 0.8, yaw = 0, mat: MKey = 'boulder') {
  const key = M.custom('zoo:rock', mat, () => {
    const g = new THREE.IcosahedronGeometry(1, 0);
    const p = g.getAttribute('position') as THREE.BufferAttribute;
    // a flattened base and a lumpy top
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y < -0.3 ? -0.3 : y); p.setX(i, p.getX(i) * (1 + 0.12 * Math.sin(i * 1.7))); }
    g.deleteAttribute('normal');
    return g.translate(0, 0.3, 0);
  });
  M.put(key, x, M.g(x, z) - 0.15, z, yaw, r, h / 1.3, r * 0.85);
}

/** A heap of n boulders round c within spread metres (sizes r0..r1). */
export function rockPile(M: Modern, c: V2, n: number, spread: number, rand: () => number, o: { r0?: number; r1?: number; within?: V2[]; mat?: MKey } = {}) {
  const r0 = o.r0 ?? 0.8, r1 = o.r1 ?? 2.2;
  for (let k = 0, tries = 0; k < n && tries < n * 8; tries++) {
    const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * spread, p: V2 = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
    if (o.within && !inside(p, o.within)) continue;
    const r = r0 + (r1 - r0) * rand();
    rock(M, p[0], p[1], r, r * (0.6 + rand() * 0.6), rand() * 6.3, o.mat);
    k++;
  }
}

// ================================================================================================== buildings

/**
 * A cheap hipped roof (6 triangles, no fascia) over a footprint's oriented rectangle, overhanging by over: for the many
 * small sheds and kiosks of a park. False (nothing drawn) when the outline is far from its rectangle.
 */
export function smallRoof(M: Modern, ring: V2[], y: number, rise: number, mat: MKey, over = 0.4): boolean {
  if (ring.length < 4) return false;
  let best = 0, ang = 0;
  for (const e of ringEdges(ring, 0.3)) if (e.len > best) { best = e.len; ang = Math.atan2(e.t[1], e.t[0]); }
  const c = centreOf(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const [x, z] of ring) { const dx = x - c[0], dz = z - c[1], u = dx * ca + dz * sa, v = -dx * sa + dz * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  if (ringArea(ring) < 0.75 * (u1 - u0) * (v1 - v0)) return false;
  u0 -= over; u1 += over; v0 -= over; v1 += over;
  const P = (u: number, v: number, yy: number): V3 => [c[0] + u * ca - v * sa, yy, c[1] + u * sa + v * ca];
  const vm = (v0 + v1) / 2, w = (v1 - v0) / 2, ra = Math.min((u0 + u1) / 2, u0 + w), rb = Math.max((u0 + u1) / 2, u1 - w);
  const A = P(u0, v0, y), B = P(u1, v0, y), Cc = P(u1, v1, y), D = P(u0, v1, y), R0 = P(ra, vm, y + rise), R1 = P(rb, vm, y + rise);
  const out = (u: number, v: number): V3 => { const q = P(u, v, 0); return [q[0] - c[0], 1.5, q[2] - c[1]]; };
  M.G.quad(mat, A, B, R1, R0, out(0, v0));
  M.G.quad(mat, D, Cc, R1, R0, out(0, v1));
  M.G.triF(mat, B, Cc, R1, out(u1, 0));
  M.G.triF(mat, A, D, R0, out(u0, 0));
  return true;
}

export interface HouseOpts {
  wall?: MKey; trim?: MKey; roof?: 'tile' | 'sheet' | 'flat'; roofMat?: MKey; rise?: number;
  /** warm-lit share of the windows at night (0 none) and window colour */
  lit?: number; glass?: MKey; door?: MKey;
  /** base level (default the highest ground on the outline) */
  y0?: number;
}

function seatOf(M: Modern, ring: V2[]): { y: number; lo: number } {
  let lo = Infinity, hi = -Infinity;
  for (const e of ringEdges(ring, 0.05)) for (const f of [0, 0.5, 1]) { const p = at(e, e.len * f); const y = M.g(p[0], p[1]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  if (!isFinite(lo)) { const c = centreOf(ring); lo = hi = M.g(c[0], c[1]); }
  return { y: hi, lo };
}

/**
 * Any small zoo building on its footprint at its measured height h: washed walls down past the lowest ground, a plinth
 * band, windows (a share warm-lit at night) and a door on the longest wall, and a hipped tiled or sheet roof when the
 * outline is close to a rectangle (else a flat roof with a parapet). Cheap: about 40 to 90 triangles.
 */
export function zooHouse(M: Modern, ring: V2[], h: number, o: HouseOpts = {}): { y0: number; top: number } {
  if (ring.length < 3) return { y0: 0, top: 0 };
  const st = seatOf(M, ring), y0 = o.y0 ?? st.y, base = Math.min(y0, st.lo) - 1.5, top = y0 + Math.max(2.4, h);
  const A = ringArea(ring), wall = o.wall ?? 'cream', trim = o.trim ?? 'offwhite';
  const kind = o.roof ?? 'tile';
  let eave = top;
  if (kind !== 'flat') {
    const rise = Math.min(o.rise ?? 1.6, Math.max(0.6, (top - y0) * 0.35), Math.sqrt(A) * 0.3);
    eave = top - rise;
    const roofMat = o.roofMat ?? (kind === 'tile' ? 'roofRed' : 'roofBlue');
    const ok = eave - y0 >= 2.2 && (A < 150 ? smallRoof(M, ring, eave, rise, roofMat, 0.45) : tiledRoof(M, ring, eave, rise, { mat: roofMat, over: 0.55, fit: 0.78, fascia: trim }));
    if (!ok) eave = top;
  }
  M.G.walls(wall, ring, base, eave);
  if (eave === top) {
    M.G.cap('concrete', ring, top, 1);
    if (A >= 60) for (const e of ringEdges(ring, 0.5)) M.wallQuad(trim, e, -0.05, e.len + 0.05, top - 0.35, top + 0.12, 0.06);
  }
  const es = ringEdges(ring, 0.5);
  const longest = es.reduce((b, e) => (e.len > b.len ? e : b), es[0]);
  const glass = o.glass ?? 'darkGlass', lit = o.lit ?? 0.35;
  const floors = Math.max(1, Math.min(4, Math.round((eave - y0 - 0.3) / 3.2)));
  for (const e of es) {
    if (A >= 80) M.wallQuad('darkConcrete', e, 0, e.len, y0 - 1.0, y0 + 0.35, 0.03);
    if (e.len < 4 || A < 30) continue;
    const nw = Math.max(1, Math.min(A > 150 ? 3 : 2, Math.floor(e.len / 4)));
    for (let f = 0; f < floors; f++) {
      const yw = y0 + 1.0 + f * 3.2;
      if (yw + 1.2 > eave - 0.2) break;
      for (let k = 0; k < nw; k++) {
        const u = ((k + 0.5) / nw) * e.len;
        if (e === longest && f === 0 && k === Math.floor(nw / 2)) continue;
        M.wallQuad(M.rand() < lit ? warm(glass.split('@')[0] as MatName) : glass, e, u - 0.55, u + 0.55, yw, yw + 1.1, 0.05);
      }
    }
  }
  if (longest) { const u = longest.len / 2; M.wallQuad(o.door ?? 'paintMaroon', longest, u - 0.6, u + 0.6, y0, y0 + 2.2, 0.06); }
  return { y0, top };
}

/**
 * A night shelter or animal house: rubble-stone walls (or washed ones), a row of dark keeper doors and barred openings
 * on the side facing door (a unit vector, the enclosure's open ground), and a hipped tiled roof (flat if the outline is
 * not near a rectangle).
 */
export function shelterHouse(M: Modern, ring: V2[], h: number, o: { wall?: MKey; roof?: MKey; door?: V2; trim?: MKey } = {}): { y0: number; top: number } {
  if (ring.length < 3) return { y0: 0, top: 0 };
  const st = seatOf(M, ring), y0 = st.y, base = st.lo - 1.5, top = y0 + Math.max(2.6, h);
  const wall = o.wall ?? 'sandstone', A = ringArea(ring);
  const rise = Math.min(1.5, Math.sqrt(A) * 0.25);
  let eave = top - rise;
  if (!(A < 150 ? smallRoof(M, ring, eave, rise, o.roof ?? 'roofRed', 0.5) : tiledRoof(M, ring, eave, rise, { mat: o.roof ?? 'roofRed', over: 0.6, fit: 0.75, fascia: o.trim ?? 'darkConcrete' }))) eave = top;
  M.G.walls(wall, ring, base, eave);
  if (eave === top) M.G.cap('concrete', ring, top, 1);
  const es = ringEdges(ring, 1.5);
  const face = o.door ? es.reduce((b, e) => (e.n[0] * o.door![0] + e.n[1] * o.door![1] > b.n[0] * o.door![0] + b.n[1] * o.door![1] ? e : b), es[0]) : es[0];
  for (const e of es) {
    M.wallQuad('darkGranite', e, 0, e.len, y0 - 1.0, y0 + 0.5, 0.03);
    if (e !== face || e.len < 3) continue;
    const n = Math.max(1, Math.floor(e.len / 4));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n) * e.len;
      M.wallQuad('black', e, u - 0.75, u + 0.75, y0, y0 + Math.min(2.4, eave - y0 - 0.4), 0.05);
      M.wallQuad('darkSteel', e, u - 0.85, u + 0.85, y0 + Math.min(2.4, eave - y0 - 0.4), y0 + Math.min(2.55, eave - y0 - 0.25), 0.08);
    }
  }
  return { y0, top };
}

export interface CageOpts { h?: number; post?: MKey; step?: number; kerb?: MKey; roof?: boolean; perches?: number; rand?: () => number }

/** A walk-in cage or aviary on any outline: a kerb, posts every step, a top frame, netting on the walls and over the top. */
export function meshCage(M: Modern, N: Net, ring: V2[], o: CageOpts = {}) {
  if (ring.length < 3) return;
  const h = o.h ?? 4, postM = o.post ?? 'darkSteel', step = o.step ?? 4;
  let hi = -Infinity;
  for (const [x, z] of ring) hi = Math.max(hi, M.g(x, z));
  const top = hi + h;
  const pts = resample(ring, step, true);
  const post = postUnit(M, postM);
  for (const [x, z] of pts) M.put(post, x, M.g(x, z) - 0.4, z, 0, 0.14, top - M.g(x, z) + 0.4, 0.14);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    N.quad([a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], top, b[1]], [a[0], top, a[1]]);
    rod(M, postM, [a[0], top, a[1]], [b[0], top, b[1]], 0.06);
    M.G.quad(o.kerb ?? 'concrete', [a[0], ya - 0.4, a[1]], [b[0], yb - 0.4, b[1]], [b[0], yb + 0.35, b[1]], [a[0], ya + 0.35, a[1]], [-(b[1] - a[1]), 0, b[0] - a[0]], true);
  }
  if (o.roof !== false) {
    const tri = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
    for (const [i, j, k] of tri) N.tri([ring[i][0], top, ring[i][1]], [ring[j][0], top, ring[j][1]], [ring[k][0], top, ring[k][1]]);
  }
  // perches: a few bare branches (posts with a cross bar)
  const rand = o.rand ?? M.rand, c = centreOf(ring);
  for (let k = 0; k < (o.perches ?? 0); k++) {
    const p: V2 = [c[0] + (rand() - 0.5) * Math.sqrt(ringArea(ring)) * 0.5, c[1] + (rand() - 0.5) * Math.sqrt(ringArea(ring)) * 0.5];
    if (!inside(p, ring)) continue;
    const y = M.g(p[0], p[1]), ph = h * (0.45 + rand() * 0.3), a = rand() * Math.PI;
    rod(M, 'bronze', [p[0], y, p[1]], [p[0], y + ph, p[1]], 0.09);
    rod(M, 'bronze', [p[0] - Math.cos(a) * 1.2, y + ph - 0.2, p[1] - Math.sin(a) * 1.2], [p[0] + Math.cos(a) * 1.2, y + ph + 0.1, p[1] + Math.sin(a) * 1.2], 0.05);
  }
}

export interface DomeOpts { ribs?: number; rings?: number; rib?: MKey; masts?: number; mast?: MKey; kerb?: MKey; wall?: number; y?: number; profile?: 'dome' | 'tent' }

/**
 * A domed aviary of half axes rx, rz round c, rising h above the highest ground on its rim: a kerb, a short vertical
 * mesh wall, steel ribs and rings over an elliptical dome (or a tent over masts), and the net over it all.
 */
export function meshDome(M: Modern, N: Net, c: V2, rx: number, rz: number, h: number, o: DomeOpts = {}, rot = 0) {
  const nr = o.ribs ?? 16, nk = o.rings ?? 5, ribM = o.rib ?? 'steel', wallH = o.wall ?? 2.5;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  const P = (a: number, f: number): V2 => { const x = Math.cos(a) * rx * f, z = Math.sin(a) * rz * f; return [c[0] + x * cr - z * sr, c[1] + x * sr + z * cr]; };
  let hi = -Infinity;
  for (let i = 0; i < nr; i++) { const p = P((i / nr) * Math.PI * 2, 1); hi = Math.max(hi, M.g(p[0], p[1])); }
  const y0 = o.y ?? hi, eave = y0 + wallH, rise = h - wallH;
  const prof = (f: number) => (o.profile === 'tent' ? eave + rise * Math.pow(1 - f, 1.4) : eave + rise * Math.sqrt(Math.max(0, 1 - f * f)));
  const fs = Array.from({ length: nk + 1 }, (_, k) => 1 - k / nk);   // 1 (rim) .. 0 (crown)
  for (let i = 0; i < nr; i++) {
    const a0 = (i / nr) * Math.PI * 2, a1 = ((i + 1) / nr) * Math.PI * 2;
    const p0 = P(a0, 1), p1 = P(a1, 1), g0 = M.g(p0[0], p0[1]), g1 = M.g(p1[0], p1[1]);
    N.quad([p0[0], g0, p0[1]], [p1[0], g1, p1[1]], [p1[0], eave, p1[1]], [p0[0], eave, p0[1]]);
    M.G.quad(o.kerb ?? 'concrete', [p0[0], g0 - 0.4, p0[1]], [p1[0], g1 - 0.4, p1[1]], [p1[0], g1 + 0.4, p1[1]], [p0[0], g0 + 0.4, p0[1]], [p0[0] - c[0], 0, p0[1] - c[1]], true);
    for (let k = 0; k < nk; k++) {
      const fa = fs[k], fb = fs[k + 1];
      const A = P(a0, fa), B = P(a1, fa), C = P(a1, fb), D = P(a0, fb);
      if (k < nk - 1) N.quad([A[0], prof(fa), A[1]], [B[0], prof(fa), B[1]], [C[0], prof(fb), C[1]], [D[0], prof(fb), D[1]]);
      else N.tri([A[0], prof(fa), A[1]], [B[0], prof(fa), B[1]], [c[0], prof(0), c[1]]);
      // the rib along a0 and the ring at fa
      if (i % 2 === 0) rod(M, ribM, [A[0], prof(fa), A[1]], [D[0], prof(fb), D[1]], 0.09);
      if (k > 0 && k % 2 === 0) rod(M, ribM, [A[0], prof(fa), A[1]], [B[0], prof(fa), B[1]], 0.06);
    }
    rod(M, ribM, [p0[0], eave, p0[1]], [p1[0], eave, p1[1]], 0.1);
    rod(M, ribM, [p0[0], g0 - 0.2, p0[1]], [p0[0], eave, p0[1]], 0.1);
  }
  // masts inside carry the crown (tent aviaries hang from them)
  const nm = o.masts ?? 1;
  for (let k = 0; k < nm; k++) {
    const p = nm === 1 ? c : P((k / nm) * Math.PI * 2 + 0.3, 0.45);
    const top = prof(nm === 1 ? 0 : 0.45);
    M.G.post(o.mast ?? 'darkSteel', p[0], p[1], M.g(p[0], p[1]) - 0.5, top + 0.4, 0.22, 0.16, 6);
  }
}

// ================================================================================================== visitors

/** A roofed stop (battery-vehicle stops, rest sheds): a slab roof on four posts and two benches; t is its long axis. */
export function shelterStop(M: Modern, p: V2, t: V2, o: { L?: number; W?: number; h?: number; roof?: MKey; post?: MKey; bench?: MKey; lamp?: boolean } = {}) {
  const L = o.L ?? 6, W = o.W ?? 3, h = o.h ?? 2.8, yaw = Math.atan2(-t[1], t[0]), y = M.g(p[0], p[1]);
  const n: V2 = [-t[1], t[0]];
  const Q = (u: number, v: number): V2 => [p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v];
  M.G.box('concrete', p[0], y - 0.2, p[1], L + 0.6, 0.5, W + 0.6, yaw);
  const post = M.unit('box', o.post ?? 'darkSteel');
  for (const u of [-L / 2 + 0.3, L / 2 - 0.3]) for (const v of [-W / 2 + 0.3, W / 2 - 0.3]) { const q = Q(u, v); M.put(post, q[0], y, q[1], yaw, 0.14, h, 0.14); }
  M.G.box(o.roof ?? 'roofGreen', p[0], y + h + 0.12, p[1], L + 0.8, 0.24, W + 0.8, yaw);
  M.G.box(o.roof ?? 'roofGreen', p[0], y + h + 0.42, p[1], L * 0.6, 0.36, W * 0.5, yaw);
  for (const v of [-W / 2 + 0.6, W / 2 - 0.6]) { const q = Q(0, v); M.G.box(o.bench ?? 'bronze', q[0], y + 0.45, q[1], L - 1.2, 0.1, 0.45, yaw); }
  if (o.lamp) { const key = M.unit('box', 'lamp'); M.put(key, p[0], y + h - 0.06, p[1], yaw, L * 0.5, 0.06, 0.2); }
}

const vehCache = new WeakMap<Modern, Map<string, string[]>>();
function vehicleUnits(M: Modern, kind: 'bov' | 'safari'): string[] {
  let cache = vehCache.get(M);
  if (!cache) { cache = new Map(); vehCache.set(M, cache); }
  const got = cache.get(kind);
  if (got) return got;
  const parts = new Map<MKey, THREE.BufferGeometry[]>();
  const add = (m: MKey, g: THREE.BufferGeometry) => { const nn = g.toNonIndexed(); g.dispose(); nn.deleteAttribute('normal'); nn.deleteAttribute('uv'); (parts.get(m) ?? parts.set(m, []).get(m)!).push(nn); };
  const box = (m: MKey, sx: number, sy: number, sz: number, x: number, y: number, z: number) => add(m, new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z));
  if (kind === 'bov') {
    // an open electric shuttle, 5.6 by 1.6 m: green chassis, four rows of seats, a white roof on slim posts
    box('busGreen', 5.4, 0.55, 1.5, 0, 0.55, 0);
    box('black', 4.6, 0.35, 1.3, 0, 0.18, 0);
    for (const x of [-1.8, -0.7, 0.4, 1.5]) { box('darkGranite', 0.5, 0.12, 1.4, x, 0.95, 0); box('darkGranite', 0.1, 0.55, 1.4, x - 0.25, 1.22, 0); }
    box('busWhite', 5.6, 0.12, 1.66, 0, 2.3, 0);
    for (const x of [-2.6, 2.6]) for (const z of [-0.7, 0.7]) box('busWhite', 0.08, 1.4, 0.08, x, 1.55, z);
    box('darkGlass', 0.06, 0.7, 1.4, 2.62, 1.6, 0);
  } else {
    // a safari bus, 9.5 by 2.5 m: green body, grilled windows, a white roof
    box('busGreen', 9.5, 1.4, 2.5, 0, 1.25, 0);
    box('darkGlass', 9.2, 0.9, 2.52, -0.1, 2.35, 0);
    box('darkSteel', 9.25, 0.08, 2.56, -0.1, 2.35, 0);
    box('busWhite', 9.5, 0.3, 2.5, 0, 2.95, 0);
    box('black', 8.0, 0.5, 2.2, 0, 0.35, 0);
    box('busGreen', 0.1, 2.3, 2.4, 4.75, 1.75, 0);
    box('paintYellow', 9.52, 0.18, 2.54, 0, 0.95, 0);
  }
  const keys: string[] = [];
  for (const [m, geos] of parts) keys.push(M.custom(`zoo:${kind}:${m}`, m, () => M.kit.merge(geos)));
  cache.set(kind, keys);
  return keys;
}

/** A battery-operated visitor vehicle on the terrain at (x, z), heading towards (dx, dz). */
export function bov(M: Modern, x: number, z: number, dx: number, dz: number) {
  const yaw = Math.atan2(-dz, dx);
  for (const k of vehicleUnits(M, 'bov')) M.put(k, x, M.g(x, z), z, yaw);
}
/** A safari bus on the terrain at (x, z), heading towards (dx, dz). */
export function safariBus(M: Modern, x: number, z: number, dx: number, dz: number) {
  const yaw = Math.atan2(-dz, dx);
  for (const k of vehicleUnits(M, 'safari')) M.put(k, x, M.g(x, z), z, yaw);
}

/**
 * A raised walkway along a line on piles (bird watching over a lake's edge): a timber deck w wide at h above the
 * highest ground along it, posts every 6 m and railings on both sides. Returns the deck level.
 */
export function boardwalk(M: Modern, line: V2[], o: { w?: number; h?: number; deck?: MKey; post?: MKey; rail?: MKey } = {}): number {
  const w = o.w ?? 2.4, pts = resample(line, 6), h = o.h ?? 1.6;
  // the deck follows the ground h above it, smoothed so it ramps gently
  const raw = pts.map(([x, z]) => M.g(x, z));
  const ys = raw.map((_, i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) { const j = i + k; if (j >= 0 && j < raw.length) { s += raw[j]; n++; } } return Math.max(raw[i], s / n) + h; });
  const deck = o.deck ?? 'bronze';
  const pile = postUnit(M, o.post ?? 'darkConcrete'), rpost = postUnit(M, o.rail ?? 'bronze');
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.1) continue;
    const nx = (-(b[1] - a[1]) / L) * (w / 2), nz = ((b[0] - a[0]) / L) * (w / 2), ya = ys[i], yb = ys[i + 1];
    M.G.beam(deck, [a[0], ya - 0.12, a[1]], [b[0], yb - 0.12, b[1]], w, 0.24);
    for (const s of [1, -1]) {
      M.G.quad(o.rail ?? 'bronze', [a[0] + nx * s, ya + 0.95, a[1] + nz * s], [b[0] + nx * s, yb + 0.95, b[1] + nz * s], [b[0] + nx * s, yb + 1.05, b[1] + nz * s], [a[0] + nx * s, ya + 1.05, a[1] + nz * s], [nx * s, 0, nz * s], true);
      if (i % 2 === 0) M.put(pile, a[0] + nx * s * 0.9, raw[i] - 0.5, a[1] + nz * s * 0.9, 0, 0.3, ya - raw[i] + 0.5, 0.3);
      M.put(rpost, a[0] + nx * s, ya, a[1] + nz * s, 0, 0.1, 1.05, 0.1);
    }
  }
  return ys[ys.length - 1] ?? 0;
}

/** A long covered walkway on a footprint (an open canopy): a roof slab at h on slim columns along its long sides. */
export function canopyWalk(M: Modern, ring: V2[], h: number, o: { roof?: MKey; col?: MKey; step?: number } = {}) {
  if (ring.length < 3) return;
  let hi = -Infinity;
  for (const [x, z] of ring) hi = Math.max(hi, M.g(x, z));
  const top = hi + Math.min(h, 6);
  M.G.prism(o.roof ?? 'roofGreen', ring, top - 0.35, top);
  const col = postUnit(M, o.col ?? 'offwhite');
  for (const e of ringEdges(ring, 6)) {
    const n = Math.max(1, Math.round(e.len / (o.step ?? 6)));
    for (let k = 0; k <= n; k++) { const p = at(e, (e.len * k) / n, -0.5); M.put(col, p[0], M.g(p[0], p[1]) - 0.3, p[1], 0, 0.3, top - M.g(p[0], p[1]), 0.3); }
  }
}

/**
 * Shade trees (rain trees, neem, copper pods) at candidate points, in the city's own tree style (_planting Grove), each
 * kept clear of the avoid outlines by its crown and inside the within outline; at most max of them. For park sites where
 * the tiles draw no trees: the avenues along the paths and the trees between the exhibits.
 */
export function shadeTrees(grove: { tree(x: number, z: number, r: number, h?: number): unknown }, pts: V2[], avoid: V2[][], within: V2[], rand: () => number, o: { r0?: number; r1?: number; max?: number; gap?: number } = {}) {
  const r0 = o.r0 ?? 3, r1 = o.r1 ?? 5.5, gap = o.gap ?? 1;
  const near = (p: V2, ring: V2[], d: number) => inside(p, ring) || lineDist(p, [...ring, ring[0]]) < d;
  const planted: V2[] = [];
  for (const p of pts) {
    if (planted.length >= (o.max ?? 999)) break;
    const r = r0 + (r1 - r0) * rand();
    if (!inside(p, within) || lineDist(p, [...within, within[0]]) < r * 0.6) continue;
    if (avoid.some((ring) => near(p, ring, r * 0.7 + gap))) continue;
    if (planted.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < r * 1.4)) continue;
    grove.tree(p[0], p[1], r, 2.6 + r * 1.5);
    planted.push(p);
  }
  return planted.length;
}

/** Points along a polyline every step metres, off metres to alternate sides. */
export function avenue(line: V2[], step: number, off: number): V2[] {
  const out: V2[] = [];
  const L = lineLength(line);
  let side = 1;
  for (let s = step / 2; s < L; s += step) { const { p, t } = pointAlong(line, s); out.push([p[0] - t[1] * off * side, p[1] + t[0] * off * side]); side = -side; }
  return out;
}

/** A park lamp: a slim post and a lit lantern. */
export function lampPost(M: Modern, x: number, z: number, h = 4.5, mat: MKey = 'darkSteel') {
  const y = M.g(x, z);
  M.put(M.unit('box', mat), x, y - 0.3, z, 0, 0.12, h + 0.3, 0.12);
  M.put(M.unit('box', 'lamp'), x, y + h, z, 0, 0.35, 0.45, 0.35);
}

/** Slides, swings, a see-saw and a climbing frame spread over a play area. */
export function playground(M: Modern, ring: V2[], rand: () => number, n = 6) {
  const c = centreOf(ring), R = Math.sqrt(ringArea(ring)) * 0.4;
  const cols: MKey[] = ['paintYellow', 'paintBlue', 'busRed', 'paintGreen', 'paintOrange'];
  for (let k = 0, t = 0; k < n && t < n * 10; t++) {
    const p: V2 = [c[0] + (rand() - 0.5) * 2 * R, c[1] + (rand() - 0.5) * 2 * R];
    if (!inside(p, ring)) continue;
    const y = M.g(p[0], p[1]), a = rand() * Math.PI, ca = Math.cos(a), sa = Math.sin(a), col = cols[k % cols.length];
    const kind = k % 4;
    if (kind === 0) {
      // a slide: ladder tower, platform and the slide
      M.G.box(col, p[0], y + 1.1, p[1], 1.2, 0.12, 1.2, -a);
      for (const [u, v] of [[-0.55, -0.55], [0.55, -0.55], [-0.55, 0.55], [0.55, 0.55]]) M.G.beam('steel', [p[0] + u * ca - v * sa, y, p[1] + u * sa + v * ca], [p[0] + u * ca - v * sa, y + 2.0, p[1] + u * sa + v * ca], 0.08, 0.08);
      M.G.box(col, p[0], y + 2.05, p[1], 1.3, 0.1, 1.3, -a);
      M.G.beam('paintYellow', [p[0] + ca * 0.6, y + 1.1, p[1] + sa * 0.6], [p[0] + ca * 3.4, y + 0.25, p[1] + sa * 3.4], 0.7, 0.1);
    } else if (kind === 1) {
      // swings: an A-frame and two seats
      for (const s of [-1.6, 1.6]) {
        const q: V2 = [p[0] + ca * s, p[1] + sa * s];
        M.G.beam('steel', [q[0] - sa * 0.9, y, q[1] + ca * 0.9], [q[0], y + 2.4, q[1]], 0.08, 0.08);
        M.G.beam('steel', [q[0] + sa * 0.9, y, q[1] - ca * 0.9], [q[0], y + 2.4, q[1]], 0.08, 0.08);
      }
      M.G.beam(col, [p[0] - ca * 1.6, y + 2.4, p[1] - sa * 1.6], [p[0] + ca * 1.6, y + 2.4, p[1] + sa * 1.6], 0.1, 0.1);
      for (const s of [-0.7, 0.7]) M.G.box('black', p[0] + ca * s, y + 0.5, p[1] + sa * s, 0.5, 0.06, 0.25, -a);
    } else if (kind === 2) {
      // a see-saw
      M.G.box('steel', p[0], y + 0.3, p[1], 0.2, 0.6, 0.3, -a);
      M.G.beam(col, [p[0] - ca * 1.8, y + 0.25, p[1] - sa * 1.8], [p[0] + ca * 1.8, y + 0.75, p[1] + sa * 1.8], 0.3, 0.08);
    } else {
      // a climbing dome
      M.G.add(col, new THREE.IcosahedronGeometry(1.4, 0).scale(1, 0.7, 1).translate(p[0], y + 0.3, p[1]).toNonIndexed());
    }
    k++;
  }
}

export type { Edge, MKey, V2, V3 };
