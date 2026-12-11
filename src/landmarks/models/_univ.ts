// Shared parts for the university campuses (iit_madras, ceg_anna_university, madras_university_chepauk), built on
// _campus.ts and _modern.ts (never edited here). Never loaded as a landmark.
//
// GROUND (a fallback for records with no terrain grid; models use kit.groundAt directly where the record has one)
//   groundKit(kit, lm)                a kit whose groundAt follows the terrain heights the record's features carry (y),
//                                     smoothed on a coarse grid; pass it to new Campus(...) so every part stands on the
//                                     city's terrain (the kit itself is never changed: materials are shared through it)
//
// BLOCKS
//   courtLean(C, outer, holes, h, o)  _southit's lean() for a footprint with courtyards (OSM inner rings): outer and court
//                                     walls, the roof round the courts, coping, a glass strip per floor on both faces
//   hipRoof(M, ring, y, rise, o)      a hipped tiled roof over a footprint close to its oriented rectangle (false, drawing
//                                     nothing, when it is not)
//
// FRAMES
//   enFrame(kit, lm)                  compass unit vectors, off(p, e, n) (a point e metres east and n metres north of p)
//                                     and en(c, pts) (a ring given as [east, north] offsets from c, in the model frame)
//   wallBasis(n, x, y, z)             a right-handed matrix whose +z faces along the horizontal normal n (x to the right)
//
// NAME BOARDS (kit.textPanel: real letters in any script, one quad a line)
//   board(C, group, at, n, o)         a slab (polished granite, painted or stone) on a plinth, with lines of text on
//                                     its face (and its back with two), an optional frame of posts and a cap
//   label(C, group, text, at, y, n, o) one line of text on a wall (no slab), fitted to a width
//
// HERITAGE DETAIL (into the Modern soup, so floodlit 'name@k' colours work)
//   arches(M, e, o)                   a row of round or pointed arched openings on an edge: dark (a share lit) opening,
//                                     a surround, and optional striped voussoirs (CEG's red and white arches)
//   quoins(M, e, y0, y1, o)           alternating quoin blocks at both ends of an edge
//   dome(M, m, c, y, r, h, kind, seg) a lathe dome;  drum(M, m, c, r, y0, y1, sides) a polygonal drum
//   clockFaces(M, c, y, a, r, dir)    lit dials with rims and hands on the four faces of a square tower
//   rail(M, e, u0, u1, y, h, o)       a balustrade: posts (instanced) and a top rail
//
// GROUNDS
//   herd(C, kind, c, n, spread, o)    spotted deer or blackbuck grazing, instanced, each on the terrain
//   elephant(M, c, y, yaw, o)         a life-size Asian elephant statue with its caparison (about 600 triangles)
//   boundary(M, line, h, o)           a compound wall along a line or ring, both faces and a coping, on the terrain
//   shrine(M, c, y, yaw, s)           a small wayside temple: plinth, cell, stepped tower and kalasam
//   jet(M, c, y, yaw)                 a small jet on a plinth (aircraft on display)
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { type Campus, type Edge, type MKey, type V2, type V3, Modern, at, axes, centreOf, compass, ringArea, ringEdges, seat, warm } from './_campus';
import { capHoles, wallsIn } from './_modern';
import { archShape } from './_towers';
import { type DomeKind, domeProf } from './_heritage';
import { inside } from './_airport';

// ================================================================================================== ground

/**
 * A kit for a record with no terrain grid whose groundAt follows the terrain heights carried by its features (each
 * feature's y is the city's terrain at it): inverse-distance weights of the nearest features, smoothed onto a grid of
 * cell metres and read back bilinearly. Everything else comes from the real kit through the prototype chain, so
 * materials, glow and night stay shared. Records with a grid keep the kit's own groundAt.
 */
export function groundKit(kit: Kit, lm: Landmark, cell = 30): Kit {
  if (lm.grid) return kit;
  const pts: [number, number, number][] = [];
  for (const f of kit.features(lm)) {
    if (f.y === undefined) continue;
    const c = f.ring && f.ring.length >= 3 ? centreOf(f.ring) : f.pt ?? (f.line ? f.line[Math.floor(f.line.length / 2)] : null);
    if (c) pts.push([c[0], c[1], f.y - lm.ground]);
  }
  if (pts.length < 3) return kit;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  x0 -= cell; z0 -= cell; x1 += cell; z1 += cell;
  const nx = Math.max(2, Math.ceil((x1 - x0) / cell) + 1), nz = Math.max(2, Math.ceil((z1 - z0) / cell) + 1);
  const h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * cell, z = z0 + j * cell;
    // the eight nearest features, weighted by 1 / d^2
    const near: [number, number][] = [];
    for (const [px, pz, py] of pts) {
      const d2 = (px - x) ** 2 + (pz - z) ** 2;
      if (near.length < 8) { near.push([d2, py]); near.sort((a, b) => a[0] - b[0]); }
      else if (d2 < near[7][0]) { near[7] = [d2, py]; near.sort((a, b) => a[0] - b[0]); }
    }
    let ws = 0, ys = 0;
    for (const [d2, py] of near) { const w = 1 / (d2 + 25); ws += w; ys += w * py; }
    h[j * nx + i] = ys / ws;
  }
  const groundAt = (_lm: Landmark, x: number, z: number) => {
    const fx = Math.min(Math.max((x - x0) / cell, 0), nx - 1.001), fz = Math.min(Math.max((z - z0) / cell, 0), nz - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const H = (a: number, b: number) => h[b * nx + a];
    return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v;
  };
  return Object.create(kit, { groundAt: { value: groundAt } }) as Kit;
}

// ================================================================================================== blocks

export interface CourtLeanOpts {
  wall?: MKey; roof?: MKey; glass?: MKey; coping?: MKey | null;
  floor?: number; band?: number; share?: number; mode?: 'office' | 'home' | 'none'; minEdge?: number;
  y0?: number; base?: number;
}

/** lean() for a footprint with courtyards: outer and court walls, the roof round the courts, glass strips both sides. */
export function courtLean(C: Campus, outer: V2[], holes: V2[][], h: number, o: CourtLeanOpts = {}): { y0: number; top: number } {
  const M = C.M;
  const st = seat(M, outer, 12), y0 = o.y0 ?? st.y, base = o.base ?? Math.min(y0, st.lo) - 1.5, top = y0 + h;
  const wall = o.wall ?? 'offwhite';
  const hs = holes.filter((r) => r.length >= 3 && ringArea(r) > 4);
  M.G.walls(wall, outer, base, top);
  for (const r of hs) wallsIn(M, wall, r, base, top);
  capHoles(M, o.roof ?? 'concrete', outer, hs, top);
  const glass = o.glass ?? 'darkGlass', lit: MKey = glass.includes('@') ? glass : warm(glass.split('@')[0] as MatName);
  const fl = o.floor ?? 3.4, band = Math.min(0.62, o.band ?? 0.42), share = o.share ?? 0.45, mode = o.mode ?? 'home';
  const n = Math.max(1, Math.floor((h - 0.9) / fl));
  const busy: boolean[] = [];
  for (let f = 0; f < n; f++) busy.push(mode !== 'none' && M.rand() < Math.min(0.95, share * (mode === 'home' ? 1 : 1.3)));
  const faces: Edge[] = [...ringEdges(outer, 0.5), ...hs.flatMap((r) => ringEdges(r, 0.5).map((e) => ({ ...e, n: [-e.n[0], -e.n[1]] as V2 })))];
  for (const e of faces) {
    if (o.coping !== null && e.len > 3) M.wallQuad(o.coping ?? 'steel', e, 0, e.len, top - 0.55, top + 0.05, 0.07);
    if (e.len < (o.minEdge ?? 5) || mode === 'none') continue;
    const m = Math.min(1.2, e.len * 0.08);
    for (let f = 0; f < n; f++) {
      const ya = y0 + f * fl + fl * (0.92 - band) * 0.62, yb = ya + fl * band;
      if (yb > top - 0.7) break;
      M.wallQuad((busy[f] ? M.rand() < 0.8 : M.rand() < 0.08) ? lit : glass, e, m, e.len - m, ya, yb, 0.05);
    }
  }
  return { y0, top };
}

/**
 * A hipped roof over a footprint that is close to its oriented rectangle (area at least fit of the rectangle's): two
 * long slopes up to a ridge along the long axis and two triangular hips, overhanging the walls by over metres, with a
 * fascia. Returns false, drawing nothing, for other footprints.
 */
export function hipRoof(M: Modern, ring: V2[], y: number, rise: number, o: { mat?: MKey; over?: number; fit?: number; fascia?: MKey } = {}): boolean {
  if (ring.length < 4) return false;
  const A = axes(ring), L = A.u1 - A.u0, W = A.v1 - A.v0;
  if (L < 3 || W < 3 || ringArea(ring) < (o.fit ?? 0.86) * L * W) return false;
  const ov = o.over ?? 0.6, mat = o.mat ?? 'terracotta';
  const u0 = A.u0 - ov, u1 = A.u1 + ov, v0 = A.v0 - ov, v1 = A.v1 + ov, w = (v1 - v0) / 2, vm = (v0 + v1) / 2;
  const ra = Math.min((u0 + u1) / 2, u0 + w), rb = Math.max((u0 + u1) / 2, u1 - w);
  const p = (u: number, v: number, yy: number): V3 => { const q = A.P(u, v); return [q[0], yy, q[1]]; };
  const c0 = p(u0, v0, y), c1 = p(u1, v0, y), c2 = p(u1, v1, y), c3 = p(u0, v1, y), r0 = p(ra, vm, y + rise), r1 = p(rb, vm, y + rise);
  const out = (u: number, v: number): V3 => { const q = A.P(u, v), c = A.P((A.u0 + A.u1) / 2, vm); return [q[0] - c[0], 1.6, q[1] - c[1]]; };
  M.G.quad(mat, c0, c1, r1, r0, out((u0 + u1) / 2, v0));
  M.G.quad(mat, c3, c2, r1, r0, out((u0 + u1) / 2, v1));
  M.G.triF(mat, c1, c2, r1, out(u1, vm));
  M.G.triF(mat, c0, c3, r0, out(u0, vm));
  const fas = o.fascia ?? 'darkConcrete';
  const ring4 = [c0, c1, c2, c3];
  for (let i = 0; i < 4; i++) {
    const a = ring4[i], b = ring4[(i + 1) % 4];
    const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, c = A.P((A.u0 + A.u1) / 2, vm);
    M.G.quad(fas, a, b, [b[0], y - 0.25, b[2]], [a[0], y - 0.25, a[2]], [mx - c[0], 0, mz - c[1]]);
  }
  return true;
}

// ================================================================================================== frames

export interface EN {
  east: V2; north: V2;
  /** the point e metres east and n metres north of p */
  off(p: V2, e: number, n: number): V2;
  /** the unit vector of a compass direction (e east, n north) */
  dir(e: number, n: number): V2;
  /** a ring given as [east, north] offsets from c */
  en(c: V2, pts: [number, number][]): V2[];
}

export function enFrame(kit: Kit, lm: Landmark): EN {
  const { east, north } = compass(kit, lm);
  const off = (p: V2, e: number, n: number): V2 => [p[0] + east[0] * e + north[0] * n, p[1] + east[1] * e + north[1] * n];
  const dir = (e: number, n: number): V2 => {
    const v: V2 = [east[0] * e + north[0] * n, east[1] * e + north[1] * n];
    const l = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / l, v[1] / l];
  };
  return { east, north, off, dir, en: (c, pts) => pts.map(([e, n]) => off(c, e, n)) };
}

/** A right-handed basis whose local +z faces along the horizontal normal n (local +x is to the right seen from outside). */
export function wallBasis(n: V2, x: number, y: number, z: number): THREE.Matrix4 {
  const m = new THREE.Matrix4();
  m.makeBasis(new THREE.Vector3(n[1], 0, -n[0]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0], 0, n[1]));
  m.setPosition(x, y, z);
  return m;
}

/** Yaw for a mesh whose front faces +z, so that it faces along n. */
export const yawFacing = (n: V2) => Math.atan2(n[0], n[1]);

// ================================================================================================== boards

export interface BoardLine {
  text: string;
  /** letter height (m), centre height above the slab's foot, colour */
  h: number; y: number; color: string;
  font?: string; style?: string; weight?: string;
  /** shift along the face (m, + to the right seen from the front) */
  x?: number;
  /** fit into this width */
  maxW?: number;
}

export interface BoardOpts {
  /** slab width, height, depth and its foot above the ground (on a plinth) */
  w: number; h: number; d?: number; foot?: number;
  slab: MKey; plinth?: MKey | null;
  /** a frame of two posts and an entablature round the slab (IIT's white frame), its cap */
  frame?: MKey | null; cap?: MKey | null; band?: MKey | null;
  lines: BoardLine[];
  /** letters on the back face too */
  two?: boolean;
  /** night glow of the letters (0 none) */
  glow?: number;
  /** ground level at the board (default the terrain) */
  y?: number;
}

/** A name board: a slab on a plinth with lines of real text (kit.textPanel) on its face. */
export function board(C: Campus, group: THREE.Group, at0: V2, n: V2, o: BoardOpts) {
  const M = C.M, d = o.d ?? 0.6, foot = o.foot ?? 0.6;
  const g = o.y ?? M.g(at0[0], at0[1]);
  const yaw = yawFacing(n);
  // the slab, its plinth, the frame
  if (o.plinth !== null) M.G.box(o.plinth ?? 'granite', at0[0], g - 0.4 + (foot + 0.4) / 2, at0[1], o.w + 0.8, foot + 0.4, d + 0.6, yaw);
  M.G.box(o.slab, at0[0], g + foot + o.h / 2, at0[1], o.w, o.h, d, yaw);
  if (o.frame) {
    const t: V2 = [n[1], -n[0]];
    const pw = 0.55;
    for (const s of [-1, 1]) {
      const p: V2 = [at0[0] + t[0] * s * (o.w / 2 + pw / 2), at0[1] + t[1] * s * (o.w / 2 + pw / 2)];
      M.G.box(o.frame, p[0], g + (foot + o.h + 0.9) / 2 - 0.2, p[1], pw, foot + o.h + 0.9 + 0.4, d + 0.25, yaw);
    }
    const top = g + foot + o.h;
    if (o.band) M.G.box(o.band, at0[0], top + 0.25, at0[1], o.w + 2 * pw, 0.3, d + 0.3, yaw);
    M.G.box(o.frame, at0[0], top + 0.6, at0[1], o.w + 2 * pw + 0.3, 0.4, d + 0.45, yaw);
    M.G.box(o.frame, at0[0], top + 0.05, at0[1], o.w + 2 * pw, 0.15, d + 0.32, yaw);
    if (o.cap) {
      // a low hipped cap over the entablature
      const w = o.w + 2 * pw + 0.5, dd = d + 0.7, y0 = top + 0.8, rise = 0.45;
      const c = (u: number, v: number, y: number): V3 => [at0[0] + t[0] * u + n[0] * v, y, at0[1] + t[1] * u + n[1] * v];
      const A = c(-w / 2, -dd / 2, y0), B = c(w / 2, -dd / 2, y0), Cc = c(w / 2, dd / 2, y0), D = c(-w / 2, dd / 2, y0);
      const R0 = c(-w / 2 + dd / 2, 0, y0 + rise), R1 = c(w / 2 - dd / 2, 0, y0 + rise);
      M.G.quad(o.cap, D, Cc, R1, R0, [n[0], 1, n[1]]);
      M.G.quad(o.cap, A, B, R1, R0, [-n[0], 1, -n[1]]);
      M.G.triF(o.cap, B, Cc, R1, [t[0], 1, t[1]]);
      M.G.triF(o.cap, A, D, R0, [-t[0], 1, -t[1]]);
    }
  }
  for (const s of o.two ? [1, -1] : [1]) {
    const nn: V2 = [n[0] * s, n[1] * s], tt: V2 = [nn[1], -nn[0]];
    for (const L of o.lines) {
      const m = C.kit.textPanel(L.text, { height: L.h, color: L.color, bg: null, glow: o.glow ?? 0.5, font: L.font, style: L.style, weight: L.weight });
      const geoW = (m.geometry as THREE.PlaneGeometry).parameters.width;
      const maxW = L.maxW ?? o.w * 0.94;
      if (geoW > maxW) m.scale.setScalar(maxW / geoW);
      const x = L.x ?? 0;
      m.position.set(at0[0] + nn[0] * (d / 2 + 0.03) + tt[0] * x, g + foot + L.y, at0[1] + nn[1] * (d / 2 + 0.03) + tt[1] * x);
      m.rotation.y = yawFacing(nn);
      group.add(m);
    }
  }
}

/** One line of real text on a wall at height y (its centre), facing n, fitted into maxW. */
export function label(C: Campus, group: THREE.Group, text: string, p: V2, y: number, n: V2,
  o: { h: number; color: string; maxW?: number; glow?: number; font?: string; style?: string; weight?: string; off?: number }) {
  const m = C.kit.textPanel(text, { height: o.h, color: o.color, bg: null, glow: o.glow ?? 0.5, font: o.font, style: o.style, weight: o.weight });
  const geoW = (m.geometry as THREE.PlaneGeometry).parameters.width;
  if (o.maxW && geoW > o.maxW) m.scale.setScalar(o.maxW / geoW);
  const off = o.off ?? 0.06;
  m.position.set(p[0] + n[0] * off, y, p[1] + n[1] * off);
  m.rotation.y = yawFacing(n);
  group.add(m);
  return m;
}

// ================================================================================================== heritage detail

export interface ArchOpts {
  /** span along the edge (default the whole edge less a margin), bay width */
  u0?: number; u1?: number; bay: number;
  /** sill height, opening width and total height, 1 round, > 1 pointed */
  y: number; w: number; h: number; point?: number; seg?: number;
  /** opening colour and the share lit at night (warm glass) */
  dark?: MKey; lit?: number; litMat?: MKey;
  /** a plain surround fw wide in this material */
  frame?: MKey; fw?: number;
  /** striped voussoirs: two alternating colours, ring thickness, number of stones */
  stripe?: [MKey, MKey]; vt?: number; vk?: number;
  /** offset out from the wall */
  off?: number;
  skip?: (u: number) => boolean;
  rand?: () => number;
}

/** Quads of the voussoir ring of a round arch (w wide, h tall, base at y = 0) in the arch's own plane, k stones. */
function voussoirTris(w: number, h: number, t: number, k: number): [number[], number[]] {
  const a = w / 2, A = a + t, s = Math.max(0, h - a);
  const out: [number[], number[]] = [[], []];
  for (let i = 0; i < k; i++) {
    const t0 = Math.PI - (Math.PI * i) / k, t1 = Math.PI - (Math.PI * (i + 1)) / k;
    const p = [a * Math.cos(t0), s + a * Math.sin(t0)], q = [A * Math.cos(t0), s + A * Math.sin(t0)];
    const r = [A * Math.cos(t1), s + A * Math.sin(t1)], u = [a * Math.cos(t1), s + a * Math.sin(t1)];
    // seen from +z: p (inner, left) -> u (inner, right) -> r -> q runs clockwise, so wind p, r, q / p, u, r reversed
    const b = out[i % 2];
    b.push(p[0], p[1], 0, u[0], u[1], 0, r[0], r[1], 0, p[0], p[1], 0, r[0], r[1], 0, q[0], q[1], 0);
  }
  return out;
}

function fixWinding(pos: number[]): THREE.BufferGeometry {
  // make every triangle face +z
  for (let i = 0; i < pos.length; i += 9) {
    const ax = pos[i + 3] - pos[i], ay = pos[i + 4] - pos[i + 1], bx = pos[i + 6] - pos[i], by = pos[i + 7] - pos[i + 1];
    if (ax * by - ay * bx < 0) {
      for (let k = 0; k < 3; k++) { const tmp = pos[i + 3 + k]; pos[i + 3 + k] = pos[i + 6 + k]; pos[i + 6 + k] = tmp; }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
}

/** A row of arched openings on an edge (see ArchOpts). Returns the number drawn. */
export function arches(M: Modern, e: Edge, o: ArchOpts): number {
  const u0 = o.u0 ?? 0.6, u1 = o.u1 ?? e.len - 0.6, span = u1 - u0;
  if (span < o.w + 0.4) return 0;
  const k = Math.max(1, Math.round(span / o.bay));
  const off = o.off ?? 0.05, fw = o.fw ?? 0.3, point = o.point ?? 1, seg = o.seg ?? 4;
  const open = new THREE.ShapeGeometry(archShape(o.w, o.h, point, seg), 1);
  const frame = o.frame ? new THREE.ShapeGeometry(archShape(o.w + 2 * fw, o.h + fw, point, seg), 1) : null;
  let stones: THREE.BufferGeometry[] | null = null;
  if (o.stripe) {
    const [p0, p1] = voussoirTris(o.w, o.h, o.vt ?? 0.45, o.vk ?? 9);
    stones = [fixWinding(p0), fixWinding(p1)];
  }
  const rand = o.rand ?? M.rand;
  let n = 0;
  for (let i = 0; i < k; i++) {
    const u = u0 + ((i + 0.5) * span) / k;
    if (o.skip?.(u)) continue;
    const p = at(e, u, 0);
    const lit = rand() < (o.lit ?? 0);
    if (frame) M.G.add(o.frame!, frame, wallBasis(e.n, p[0] + e.n[0] * (off - 0.02), o.y - fw * 0.5, p[1] + e.n[1] * (off - 0.02)));
    if (stones) {
      for (let s = 0; s < 2; s++) M.G.add(o.stripe![s], stones[s], wallBasis(e.n, p[0] + e.n[0] * (off + 0.01), o.y, p[1] + e.n[1] * (off + 0.01)));
    }
    M.G.add(lit ? (o.litMat ?? warm('darkGlass')) : (o.dark ?? 'darkGlass'), open, wallBasis(e.n, p[0] + e.n[0] * off, o.y, p[1] + e.n[1] * off));
    n++;
  }
  open.dispose(); frame?.dispose(); stones?.forEach((g) => g.dispose());
  return n;
}

/** Alternating quoin blocks (long and short) at both ends of an edge, from y0 to y1, as flat panels just proud. */
export function quoins(M: Modern, e: Edge, y0: number, y1: number, o: { mat?: MKey; long?: number; short?: number; course?: number; off?: number; ends?: [boolean, boolean] } = {}) {
  const mat = o.mat ?? 'white', L = o.long ?? 0.9, S = o.short ?? 0.5, c = o.course ?? 0.55, off = o.off ?? 0.06;
  if (e.len < 2.5) return;
  const ends = o.ends ?? [true, true];
  let k = 0;
  for (let y = y0; y + c * 0.8 < y1; y += c * 2, k++) {
    const w = k % 2 === 0 ? L : S;
    if (ends[0]) M.wallQuad(mat, e, 0, w, y, y + c, off);
    if (ends[1]) M.wallQuad(mat, e, e.len - w, e.len, y, y + c, off);
  }
}

/** A lathe dome of base radius r and height h at c, standing at y. */
export function dome(M: Modern, m: MKey, c: V2, y: number, r: number, h: number, kind: DomeKind = 'round', seg = 12, steps = 5) {
  const prof = domeProf(r, h, kind, steps).map(([rr, yy]) => new THREE.Vector2(Math.max(0.001, rr), yy));
  const g = new THREE.LatheGeometry(prof, seg, Math.PI / seg);
  g.translate(c[0], y, c[1]);
  M.G.add(m, g);
  g.dispose();
}

/** A polygonal drum (open at both ends) round c from y0 to y1. */
export function drum(M: Modern, m: MKey, c: V2, r: number, y0: number, y1: number, sides = 8) {
  M.G.post(m, c[0], c[1], y0, y1, r, r, sides, true);
}

/** Dials (lit at night) with a dark rim and hands at ten past ten on the four faces of a square tower. */
export function clockFaces(M: Modern, c: V2, y: number, a: number, r: number, dir: V2) {
  const dial = new THREE.CircleGeometry(r, 18), rim = new THREE.RingGeometry(r, r + Math.max(0.08, r * 0.1), 18);
  const hour = new THREE.PlaneGeometry(Math.max(0.07, r * 0.09), r * 0.55).translate(0, r * 0.22, 0).rotateZ(-((10 + 10 / 60) / 12) * Math.PI * 2);
  const minute = new THREE.PlaneGeometry(Math.max(0.05, r * 0.06), r * 0.85).translate(0, r * 0.36, 0).rotateZ(-(10 / 60) * Math.PI * 2);
  for (let k = 0; k < 4; k++) {
    const ang = Math.atan2(dir[1], dir[0]) + (k * Math.PI) / 2;
    const n: V2 = [Math.cos(ang), Math.sin(ang)];
    const p: V2 = [c[0] + n[0] * a, c[1] + n[1] * a];
    M.G.add('clockFace', dial, wallBasis(n, p[0] + n[0] * 0.05, y, p[1] + n[1] * 0.05));
    M.G.add('black', rim, wallBasis(n, p[0] + n[0] * 0.06, y, p[1] + n[1] * 0.06));
    M.G.add('black', hour, wallBasis(n, p[0] + n[0] * 0.08, y, p[1] + n[1] * 0.08));
    M.G.add('black', minute, wallBasis(n, p[0] + n[0] * 0.09, y, p[1] + n[1] * 0.09));
  }
  dial.dispose(); rim.dispose(); hour.dispose(); minute.dispose();
}

/** A balustrade along an edge from u0 to u1 at y: balusters every step (instanced) under a top rail. */
export function rail(M: Modern, e: Edge, u0: number, u1: number, y: number, h = 1.0, o: { mat?: MKey; step?: number; off?: number } = {}) {
  const mat = o.mat ?? 'white', step = o.step ?? 0.45, off = o.off ?? 0.25;
  const key = M.unit('box', mat);
  const n = Math.max(1, Math.round((u1 - u0) / step));
  for (let k = 0; k <= n; k++) {
    const p = at(e, u0 + ((u1 - u0) * k) / n, off);
    M.put(key, p[0], y, p[1], -Math.atan2(e.t[1], e.t[0]), 0.14, h - 0.12, 0.14);
  }
  const a = at(e, u0, off), b = at(e, u1, off);
  M.G.beam(mat, [a[0], y + h - 0.06, a[1]], [b[0], y + h - 0.06, b[1]], 0.26, 0.14);
  M.G.beam(mat, [a[0], y + 0.06, a[1]], [b[0], y + 0.06, b[1]], 0.26, 0.12);
}

// ================================================================================================== deer

export type DeerKind = 'stag' | 'hind' | 'buck' | 'doe';

function box(pos: number[], sx: number, sy: number, sz: number, x: number, y: number, z: number, rz = 0, ry = 0) {
  const g = new THREE.BoxGeometry(sx, sy, sz);
  if (rz) g.rotateZ(rz);
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  const n = g.toNonIndexed();
  pos.push(...(n.getAttribute('position').array as Float32Array));
  g.dispose(); n.dispose();
}
function stick(pos: number[], r: number, len: number, x: number, y: number, z: number, rz = 0, rx = 0, sides = 3) {
  const g = new THREE.CylinderGeometry(r * 0.8, r, len, sides, 1, true);
  g.translate(0, len / 2, 0);
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  const n = g.toNonIndexed();
  pos.push(...(n.getAttribute('position').array as Float32Array));
  g.dispose(); n.dispose();
}
function geoOf(pos: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * One deer in its own frame (+x forward, y up): coat, pale parts (belly, rump, throat) and horns or antlers.
 * Spotted deer (chital): a rufous coat, the stag with three-tined antlers. Blackbuck: the buck black over a white
 * belly with long ringed horns in a V, the doe fawn and hornless.
 */
function deerParts(kind: DeerKind) {
  const chital = kind === 'stag' || kind === 'hind';
  const L = chital ? 0.98 : 0.86, H = chital ? 0.36 : 0.32, W = chital ? 0.3 : 0.26, yb = chital ? 0.8 : 0.7;
  const coat: number[] = [], pale: number[] = [], horn: number[] = [];
  box(coat, L, H, W, 0, yb, 0);
  box(coat, 0.3, H * 0.95, W * 0.92, L / 2 - 0.02, yb + 0.03, 0);                    // the deeper chest
  box(coat, 0.15, 0.42, 0.13, L / 2 + 0.06, yb + 0.25, 0, -0.55);                    // neck leaning forward
  box(coat, 0.3, 0.14, 0.12, L / 2 + 0.24, yb + 0.47, 0, -0.32);                     // head
  for (const s of [-1, 1]) box(coat, 0.05, 0.1, 0.03, L / 2 + 0.12, yb + 0.58, s * 0.08, 0.3);   // ears
  const legH = yb - H / 2 + 0.03;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) stick(coat, 0.035, legH, sx * (L / 2 - 0.09), 0, sz * (W / 2 - 0.06));
  box(coat, 0.05, 0.17, 0.05, -L / 2 - 0.02, yb + 0.02, 0, 0.25);                    // tail
  box(pale, L * 0.78, 0.05, W * 0.86, 0, yb - H / 2 - 0.005, 0);                     // belly
  box(pale, 0.02, 0.18, W * 0.62, -L / 2 - 0.006, yb - 0.02, 0);                     // rump patch
  box(pale, 0.06, 0.08, 0.1, L / 2 + 0.17, yb + 0.33, 0, -0.5);                      // throat
  if (chital) {
    // the chital's white spots: small flat patches in rows along both flanks
    for (const s of [-1, 1]) for (const [x, y] of [[-0.3, 0.08], [-0.12, 0.1], [0.06, 0.09], [0.24, 0.07], [-0.21, -0.02], [-0.03, 0.0], [0.15, -0.01], [0.33, -0.02]] as [number, number][]) {
      const z = s * (W / 2 + 0.004), a = 0.025;
      const q = [[x - a, yb + y - a], [x + a, yb + y - a], [x + a, yb + y + a], [x - a, yb + y + a]];
      const tri = (i: number, j: number, k: number) => s > 0
        ? pale.push(q[i][0], q[i][1], z, q[j][0], q[j][1], z, q[k][0], q[k][1], z)
        : pale.push(q[i][0], q[i][1], z, q[k][0], q[k][1], z, q[j][0], q[j][1], z);
      tri(0, 1, 2); tri(0, 2, 3);
    }
  }
  if (kind === 'stag') {
    for (const s of [-1, 1]) {
      stick(horn, 0.018, 0.55, L / 2 + 0.17, yb + 0.55, s * 0.05, 0.35, s * 0.25);   // main beam sweeping back
      stick(horn, 0.014, 0.2, L / 2 + 0.14, yb + 0.62, s * 0.06, -0.5, s * 0.2);     // brow tine forward
      stick(horn, 0.012, 0.18, L / 2 + 0.03, yb + 0.95, s * 0.16, -0.2, s * 0.3);    // top tine
    }
  } else if (kind === 'buck') {
    for (const s of [-1, 1]) stick(horn, 0.022, 0.48, L / 2 + 0.18, yb + 0.55, s * 0.04, 0.42, s * 0.32, 4);
    box(pale, 0.05, 0.06, 0.13, L / 2 + 0.37, yb + 0.47, 0, -0.32);                  // white muzzle and eye rings
  }
  return { coat: geoOf(coat), pale: geoOf(pale), horn: horn.length ? geoOf(horn) : null };
}

export interface HerdOpts {
  /** avoid these rings (buildings) and keep inside this one */
  avoid?: V2[][]; within?: V2[] | null;
  /** share of males */
  males?: number;
  rand?: () => number;
}

/**
 * A grazing herd of n animals round c within spread metres, each standing on the terrain and facing its own way
 * (a few heads down). 'chital' herds mix stags and hinds; 'blackbuck' herds mix black bucks and fawn does.
 */
export function herd(C: Campus, kind: 'chital' | 'blackbuck', c: V2, n: number, spread: number, o: HerdOpts = {}) {
  const M = C.M, rand = o.rand ?? M.rand;
  const kinds: DeerKind[] = kind === 'chital' ? ['stag', 'hind'] : ['buck', 'doe'];
  const coatOf: Record<DeerKind, MKey> = { stag: 'bronze', hind: 'bronze', buck: 'black', doe: 'sand' };
  for (const k of kinds) {
    if (M.I.has(`deer:${k}:coat|${coatOf[k]}`)) continue;
    const parts = deerParts(k);
    M.custom(`deer:${k}:coat`, coatOf[k], () => parts.coat);
    M.custom(`deer:${k}:pale`, 'white', () => parts.pale);
    if (parts.horn) M.custom(`deer:${k}:horn`, k === 'buck' ? 'darkGranite' : 'weathered', () => parts.horn!);
  }
  let placed = 0;
  for (let tries = 0; placed < n && tries < n * 12; tries++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * spread;
    const p: V2 = [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    if (o.within && !inside(p, o.within)) continue;
    if (o.avoid?.some((ring) => inside(p, ring))) continue;
    const k = rand() < (o.males ?? 0.3) ? kinds[0] : kinds[1];
    const yaw = rand() * Math.PI * 2, s = 0.9 + rand() * 0.2, y = M.g(p[0], p[1]);
    const mtx = new THREE.Matrix4().compose(new THREE.Vector3(p[0], y, p[1]),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(s, s, s));
    M.I.put(`deer:${k}:coat|${coatOf[k]}`, mtx);
    M.I.put(`deer:${k}:pale|white`, mtx);
    if (k === 'stag') M.I.put('deer:stag:horn|weathered', mtx);
    if (k === 'buck') M.I.put('deer:buck:horn|darkGranite', mtx);
    placed++;
  }
  return placed;
}

// ================================================================================================== elephant

/** A tapered tube along a centre line (x, y in a vertical plane z = 0), radius r[i] at each point, n sides, tip closed. */
function taper(pts: [number, number][], r: number[], n: number, z0 = 0): THREE.BufferGeometry {
  const pos: number[] = [];
  const ring = (i: number): THREE.Vector3[] => {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const tx = q[0] - o[0], ty = q[1] - o[1], tl = Math.hypot(tx, ty) || 1;
    const nx = -ty / tl, ny = tx / tl;                                  // in-plane normal; the other axis is z
    const out: THREE.Vector3[] = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, c = Math.cos(a) * r[i], s = Math.sin(a) * r[i];
      out.push(new THREE.Vector3(p[0] + nx * c, p[1] + ny * c, z0 + s));
    }
    return out;
  };
  const rings = pts.map((_, i) => ring(i));
  const push = (...v: THREE.Vector3[]) => { for (const x of v) pos.push(x.x, x.y, x.z); };
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let k = 0; k < n; k++) {
      const a = rings[i][k], b = rings[i][(k + 1) % n], c = rings[i + 1][(k + 1) % n], d = rings[i + 1][k];
      push(a, c, b, a, d, c);
    }
  }
  const last = rings[rings.length - 1], tip = pts[pts.length - 1];
  const tv = new THREE.Vector3(tip[0], tip[1], z0);
  for (let k = 0; k < n; k++) push(last[k], tv, last[(k + 1) % n]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  fixOutward(g, pts, z0);
  return g;
}

/** Wind each triangle of a tube to face away from its centre line (the nearest centre point). */
function fixOutward(g: THREE.BufferGeometry, pts: [number, number][], z0: number) {
  const p = g.getAttribute('position') as THREE.BufferAttribute, a = p.array as Float32Array;
  for (let i = 0; i < a.length; i += 9) {
    const cx = (a[i] + a[i + 3] + a[i + 6]) / 3, cy = (a[i + 1] + a[i + 4] + a[i + 7]) / 3, cz = (a[i + 2] + a[i + 5] + a[i + 8]) / 3;
    let best = 0, bd = Infinity;
    for (let k = 0; k < pts.length; k++) { const d = (pts[k][0] - cx) ** 2 + (pts[k][1] - cy) ** 2; if (d < bd) { bd = d; best = k; } }
    const ox = cx - pts[best][0], oy = cy - pts[best][1], oz = cz - z0;
    const ux = a[i + 3] - a[i], uy = a[i + 4] - a[i + 1], uz = a[i + 5] - a[i + 2], vx = a[i + 6] - a[i], vy = a[i + 7] - a[i + 1], vz = a[i + 8] - a[i + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * ox + ny * oy + nz * oz < 0) for (let k = 0; k < 3; k++) { const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; }
  }
}

export interface ElephantOpts { skin?: MKey; cloth?: MKey; trim?: MKey; tusk?: MKey; s?: number }

/**
 * A life-size Asian elephant statue, about 2.55 m to the top of its back at s = 1, standing at c on y and facing yaw
 * (radians from +x towards -z, as Inst.at). In its own frame (+x forward): a domed barrel of a body highest at the middle
 * of the back, a rounded head with the forehead bulge held a little lower than the back, broad flat ears lying back along
 * the neck, a trunk hanging to the ground and curling forward at the tip, long tusks sweeping forward and up, four
 * pillar legs and a thin tail; over the middle of the back a caparison draped down both flanks to the belly line, with a
 * border along its lower edge. About 600 triangles.
 */
export function elephant(M: Modern, c: V2, y: number, yaw: number, o: ElephantOpts = {}) {
  const s = o.s ?? 1, skin = o.skin ?? 'asphalt', cloth = o.cloth ?? 'paintGreen', trim = o.trim ?? 'paintYellow', tusk = o.tusk ?? 'white';
  const mtx = new THREE.Matrix4().compose(new THREE.Vector3(c[0], y, c[1]),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(s, s, s));
  const put = (m: MKey, g: THREE.BufferGeometry) => { M.G.add(m, g, mtx); g.dispose(); };
  // the body: a barrel 2.5 m long and 1.25 m wide, from the belly at 1.06 m to the back at 2.5 m
  const BX = 1.25, BY = 0.72, BZ = 0.62, CY = 1.78;
  put(skin, new THREE.SphereGeometry(1, 12, 8).scale(BX, BY, BZ).translate(0, CY, 0));
  // the head, its forehead bulge, and the jaw under it
  put(skin, new THREE.SphereGeometry(1, 9, 7).scale(0.56, 0.6, 0.5).translate(1.36, 1.98, 0));
  put(skin, new THREE.IcosahedronGeometry(0.3, 0).scale(1, 0.75, 1.15).translate(1.42, 2.42, 0));
  put(skin, new THREE.IcosahedronGeometry(0.24, 0).scale(1.2, 0.8, 1).translate(1.62, 1.5, 0));
  // the ears: flat D-shaped flaps on both sides of the head, their front edge behind the eye, lying back over the neck
  const ear = new THREE.Shape([[0, 0.38], [-0.32, 0.47], [-0.62, 0.38], [-0.78, 0.08], [-0.72, -0.28], [-0.48, -0.55], [-0.18, -0.66], [0, -0.55]]
    .map(([u, v]) => new THREE.Vector2(u, v)));
  for (const sd of [-1, 1]) {
    const g = new THREE.ExtrudeGeometry(ear, { depth: 0.06, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, -0.03);
    g.rotateY(sd * 0.22);                                              // the back edge stands a little off the neck
    g.translate(1.2, 2.02, sd * 0.47);
    put(skin, g);
  }
  // the trunk: from the face down to the ground, the tip curling forward
  put(skin, taper([[1.8, 1.95], [1.97, 1.62], [2.05, 1.2], [2.06, 0.78], [2.03, 0.42], [2.1, 0.16], [2.24, 0.1]],
    [0.25, 0.22, 0.18, 0.15, 0.12, 0.1, 0.08], 6));
  // the tusks: out of the mouth, forward and down, sweeping up at the tips
  for (const sd of [-1, 1]) {
    put(tusk, taper([[1.68, 1.58], [1.98, 1.38], [2.3, 1.3], [2.56, 1.42], [2.7, 1.6]], [0.095, 0.085, 0.065, 0.04, 0.012], 5, sd * 0.23));
  }
  // pillar legs, a little wider at the foot, and the tail with its tuft
  for (const [lx, lz] of [[0.78, 0.33], [0.78, -0.33], [-0.8, 0.33], [-0.8, -0.33]]) {
    put(skin, new THREE.CylinderGeometry(0.23, 0.28, 1.5, 8, 1, true).translate(lx, 0.75, lz));
  }
  put(skin, taper([[-1.2, 2.0], [-1.3, 1.62], [-1.33, 1.2]], [0.05, 0.035, 0.03], 4));
  put(skin, new THREE.ConeGeometry(0.07, 0.22, 4).rotateZ(Math.PI).translate(-1.33, 1.1, 0));
  // the caparison: a cloth over the middle of the back, following the body 3 per cent out from it, down both flanks to
  // 118 degrees from the top (just above the belly), with the border below that to 128 degrees
  const cl: number[] = [], tr: number[] = [];
  const P = (x: number, th: number): number[] => {
    const f = Math.sqrt(Math.max(0, 1 - (x / BX) ** 2)) * 1.03;
    return [x, CY + BY * f * Math.cos(th), BZ * f * Math.sin(th)];
  };
  const xs = [-0.6, -0.3, 0, 0.3, 0.6], ths: number[] = [];
  for (let k = 0; k <= 12; k++) ths.push(((-118 + (236 * k) / 12) * Math.PI) / 180);
  const quad = (arr: number[], a: number[], b: number[], cc: number[], d: number[]) => arr.push(...a, ...b, ...cc, ...a, ...cc, ...d);
  for (let i = 0; i + 1 < xs.length; i++) {
    for (let k = 0; k + 1 < ths.length; k++) quad(cl, P(xs[i], ths[k]), P(xs[i + 1], ths[k]), P(xs[i + 1], ths[k + 1]), P(xs[i], ths[k + 1]));
    for (const [t0, t1] of [[-128, -118], [118, 128]]) quad(tr, P(xs[i], (t0 * Math.PI) / 180), P(xs[i + 1], (t0 * Math.PI) / 180), P(xs[i + 1], (t1 * Math.PI) / 180), P(xs[i], (t1 * Math.PI) / 180));
  }
  for (const [arr, m] of [[cl, cloth], [tr, trim]] as [number[], MKey][]) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    // wind outwards (away from the body's axis line)
    const pa = g.getAttribute('position').array as Float32Array;
    for (let i = 0; i < pa.length; i += 9) {
      const cy = (pa[i + 1] + pa[i + 4] + pa[i + 7]) / 3 - CY, cz = (pa[i + 2] + pa[i + 5] + pa[i + 8]) / 3;
      const ux = pa[i + 3] - pa[i], uy = pa[i + 4] - pa[i + 1], uz = pa[i + 5] - pa[i + 2], vx = pa[i + 6] - pa[i], vy = pa[i + 7] - pa[i + 1], vz = pa[i + 8] - pa[i + 2];
      const ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (ny * cy + nz * cz < 0) for (let q = 0; q < 3; q++) { const t = pa[i + 3 + q]; pa[i + 3 + q] = pa[i + 6 + q]; pa[i + 6 + q] = t; }
    }
    put(m, g);
  }
}

// ================================================================================================== walls, shrines, aircraft

/**
 * A compound wall along a line (closed: back to its start), h tall and t thick, standing on the terrain (sampled every
 * step m): both faces, a coping, and optionally a rail on top. Skips pieces whose middle lies within gaps.
 */
export function boundary(M: Modern, line: V2[], h: number, o: { mat?: MKey; cop?: MKey; t?: number; closed?: boolean; step?: number; gaps?: [V2, number][]; rail?: MKey | null; railH?: number } = {}) {
  const mat = o.mat ?? 'offwhite', cop = o.cop ?? 'concrete', t = o.t ?? 0.3, step = o.step ?? 25;
  const n = o.closed ? line.length : line.length - 1;
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.2) continue;
    const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, nx = -tz * t / 2, nz = tx * t / 2;
    // the stretches of this edge left after cutting out every gap (a gap is a circle round a point)
    let runs: [number, number][] = [[0, L]];
    for (const [gp, r] of o.gaps ?? []) {
      const dx = gp[0] - a[0], dz = gp[1] - a[1], u = dx * tx + dz * tz, d = Math.abs(dx * -tz + dz * tx);
      if (d >= r) continue;
      const w = Math.sqrt(r * r - d * d), g0 = u - w, g1 = u + w;
      runs = runs.flatMap(([s0, s1]) => (g1 <= s0 || g0 >= s1 ? [[s0, s1]] : [[s0, Math.max(s0, g0)], [Math.min(s1, g1), s1]].filter(([x, y]) => y - x > 0.3)) as [number, number][]);
    }
    for (const [s0, s1] of runs) {
      const k = Math.max(1, Math.ceil((s1 - s0) / step));
      for (let j = 0; j < k; j++) {
        const ua = s0 + ((s1 - s0) * j) / k, ub = s0 + ((s1 - s0) * (j + 1)) / k;
        const p: V2 = [a[0] + tx * ua, a[1] + tz * ua], q: V2 = [a[0] + tx * ub, a[1] + tz * ub];
        const gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
        for (const sd of [1, -1]) {
          const P0: V3 = [p[0] + nx * sd, gp - 0.6, p[1] + nz * sd], Q0: V3 = [q[0] + nx * sd, gq - 0.6, q[1] + nz * sd];
          const Q1: V3 = [q[0] + nx * sd, gq + h, q[1] + nz * sd], P1: V3 = [p[0] + nx * sd, gp + h, p[1] + nz * sd];
          M.G.quad(mat, P0, Q0, Q1, P1, [nx * sd, 0, nz * sd]);
        }
        M.G.quad(cop, [p[0] + nx * 1.4, gp + h, p[1] + nz * 1.4], [q[0] + nx * 1.4, gq + h, q[1] + nz * 1.4],
          [q[0] - nx * 1.4, gq + h, q[1] - nz * 1.4], [p[0] - nx * 1.4, gp + h, p[1] - nz * 1.4], [0, 1, 0]);
        if (o.rail) {
          const rh = o.railH ?? 0.9;
          M.G.quad(o.rail, [p[0], gp + h, p[1]], [q[0], gq + h, q[1]], [q[0], gq + h + rh, q[1]], [p[0], gp + h + rh, p[1]], [nx, 0, nz], true);
        }
      }
      // end faces at the gaps
      for (const [u, sgn] of [[s0, -1], [s1, 1]] as [number, number][]) {
        if ((u < 0.05 && sgn < 0) || (u > L - 0.05 && sgn > 0)) continue;
        const p: V2 = [a[0] + tx * u, a[1] + tz * u], gp = M.g(p[0], p[1]);
        M.G.quad(mat, [p[0] + nx, gp - 0.6, p[1] + nz], [p[0] - nx, gp - 0.6, p[1] - nz], [p[0] - nx, gp + h, p[1] - nz], [p[0] + nx, gp + h, p[1] + nz], [tx * sgn, 0, tz * sgn]);
      }
    }
  }
}

/** A small wayside temple: a plinth, a whitewashed cell with a dark doorway, a stepped tower and a gilt kalasam. */
export function shrine(M: Modern, c: V2, y: number, yaw: number, s = 1, o: { wall?: MKey; tower?: MKey; band?: MKey } = {}) {
  const wall = o.wall ?? 'lime', tower = o.tower ?? 'lime', band = o.band ?? 'templeRed';
  const rot = yaw;
  M.G.box('granite', c[0], y + 0.25 * s - 0.4, c[1], 4.4 * s, 0.5 * s + 0.8, 4.4 * s, rot);
  M.G.box(wall, c[0], y + 0.5 * s + 1.3 * s, c[1], 3.0 * s, 2.6 * s, 3.0 * s, rot);
  M.G.box(band, c[0], y + 0.5 * s + 2.6 * s + 0.12 * s, c[1], 3.3 * s, 0.25 * s, 3.3 * s, rot);
  // stepped tower (three receding tiers) and a domed cap
  let yy = y + 0.5 * s + 2.85 * s, w = 2.7 * s;
  for (let k = 0; k < 3; k++) {
    M.G.box(tower, c[0], yy + 0.4 * s, c[1], w, 0.8 * s, w, rot);
    yy += 0.8 * s; w *= 0.74;
  }
  M.G.post(tower, c[0], c[1], yy, yy + 0.7 * s, w * 0.55, w * 0.2, 8);
  M.G.post('gold', c[0], c[1], yy + 0.7 * s, yy + 1.1 * s, 0.12 * s, 0.03 * s, 6);
  // the doorway on the front (local +x of yaw)
  const fx = Math.cos(rot), fz = -Math.sin(rot);
  M.G.box('black', c[0] + fx * 1.51 * s, y + 0.5 * s + 0.9 * s, c[1] + fz * 1.51 * s, 0.06, 1.8 * s, 1.0 * s, rot);
}

/** A small jet on display on a low plinth, nose along yaw (as Inst.at): fuselage, swept wings, fin, tailplane. */
export function jet(M: Modern, c: V2, y: number, yaw: number, o: { skin?: MKey; s?: number } = {}) {
  const skin = o.skin ?? 'steel', s = o.s ?? 1;
  const mtx = new THREE.Matrix4().compose(new THREE.Vector3(c[0], y, c[1]),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(s, s, s));
  const put = (m: MKey, g: THREE.BufferGeometry) => { M.G.add(m, g, mtx); g.dispose(); };
  put('concrete', new THREE.BoxGeometry(6.0, 0.9, 1.6).translate(0, 0.45, 0));
  put('darkSteel', new THREE.CylinderGeometry(0.12, 0.12, 1.3, 5).translate(0.5, 1.4, 0));
  put(skin, new THREE.CylinderGeometry(0.62, 0.55, 9.5, 8).rotateZ(Math.PI / 2).translate(0, 2.3, 0));
  put(skin, new THREE.ConeGeometry(0.62, 2.6, 8).rotateZ(-Math.PI / 2).translate(6.05, 2.3, 0));
  put('darkGlass', new THREE.IcosahedronGeometry(0.5, 0).scale(1.6, 0.7, 0.7).translate(3.4, 2.85, 0));
  // swept wings and tailplane as thin slabs
  const slab = (pts: [number, number][], sd: number, t: number, y0: number) => {
    // a flat plate in the horizontal plane: shape x along the fuselage, y across (mirrored by sd), t thick
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z * sd))), { depth: t, bevelEnabled: false });
    g.rotateX(-Math.PI / 2).translate(0, y0, 0);
    put(skin, g);
  };
  for (const sd of [1, -1]) {
    slab([[1.6, 0], [-1.2, 0], [-2.2, 4.6], [-1.0, 4.6]], sd, 0.12, 2.05);
    slab([[-3.6, 0], [-4.7, 0], [-5.1, 1.9], [-4.5, 1.9]], sd, 0.08, 2.4);
  }
  put(skin, new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-3.4, 0), new THREE.Vector2(-4.8, 0), new THREE.Vector2(-5.3, 2.2), new THREE.Vector2(-4.5, 2.2)]),
    { depth: 0.1, bevelEnabled: false }).translate(0, 2.7, -0.05));
}

/** Ground-level points of a ring (for checks). */
export function ringHas(ring: V2[] | undefined, p: V2): boolean { return !!ring && ring.length >= 3 && inside(p, ring); }

export type { MatName };
