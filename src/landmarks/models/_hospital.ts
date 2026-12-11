// Shared parts for the hospital campuses (rajiv_gandhi_ggh, omandurar_hospital, stanley_hospital, egmore_eye_hospital),
// built on _campus.ts, _modern.ts and _univ.ts (never edited here). Never loaded as a landmark.
//
// THE SITE
//   siteRings(kit, lm)              every part of the site outline in the model frame (lm.parts, else the ring)
//   inSite(rings, ring, grow)       whether the tiles leave a footprint to the model: its centre inside a part or within
//                                   grow metres of one (the tile build's "inside" test, buffered 4 m)
//   roadEntry(kit, lm, rings, ids)  where mapped roads (features of kind road, by OSM id) cross into the site: the mean of
//                                   their crossing points on the outline and the outward normal there (null when none do)
//
// NIGHT (a hospital runs all night)
//   cool(name)                      glass that keeps its palette colour by day and glows the cool white of tube lights at
//                                   night (warm() from _modern is the warm yellow of a lamp); ward windows mix the two
//   HospitalNight                   adopt(group) after C.build(group) gives cool glass its material; animate(t, n) lights it
//                                   (the model returns  animate: (t, n) => { C.animate(t, n); night.animate(t, n); })
//
// BLOCKS
//   ward(C, ring, h, o)             a hospital block on any footprint at its measured height: washed walls, a parapet and
//                                   coping, a plinth band, per storey a row of windows (bays or one strip) under a concrete
//                                   sunshade (chajja), ward lights at night in warm and cool white, water tanks and a stair
//                                   head on the roof; small footprints (sheds, booths) get walls and a roof only
//   tiledRoof(M, ring, y, rise, o)  a hipped tiled roof on a footprint close to a rectangle (the colonial ward blocks)
//
// HERITAGE AND FRONTAGE
//   chhatri(C, c, y, o)             an octagonal domed pavilion on eight columns, with a statue on a pedestal under it
//   octagon(c, r, rot)              an octagon outline
//   frontWall(C, ring, o)           the compound wall along a site outline: a low wall with railings on chosen edges, a
//                                   plain wall elsewhere, gaps for the gates
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { type Campus, type Edge, type MKey, type V2, type V3, Modern, at, centreOf, ringArea, ringEdges, seat, warm } from './_campus';
import { roofParapet, wallsIn } from './_modern';
import { hipRoof } from './_univ';
import { statue } from './_saracenic';
import { lathe, domeProf } from './_heritage';
import { inside } from './_airport';

// ================================================================================================== the site

/** Every part of the site outline in the model frame (the union parts when the record has them). */
export function siteRings(kit: Kit, lm: Landmark): V2[][] {
  const out: V2[][] = [];
  for (const p of lm.parts ?? []) {
    const r: V2[] = [];
    for (let i = 0; i + 1 < p.length; i += 2) r.push(kit.toLocal(lm, p[i], p[i + 1]));
    if (r.length >= 3) out.push(r);
  }
  if (!out.length) { const r = kit.ringLocal(lm); if (r.length >= 3) out.push(r); }
  return out;
}

function segDist(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
  const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}
/** Distance from a point to a ring's edges. */
export function ringDist(p: V2, r: V2[]): number {
  let d = Infinity;
  for (let i = 0; i < r.length; i++) d = Math.min(d, segDist(p, r[i], r[(i + 1) % r.length]));
  return d;
}

/** The tile build's "inside" test: the footprint's centre inside a site part, or within grow metres of one. */
export function inSite(rings: V2[][], ring: V2[], grow = 4): boolean {
  const c = centreOf(ring);
  return rings.some((s) => inside(c, s) || ringDist(c, s) <= grow);
}

/** The crossing of segments a-b and c-d, or null. */
function segX(a: V2, b: V2, c: V2, d: V2): V2 | null {
  const r: V2 = [b[0] - a[0], b[1] - a[1]], q: V2 = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * q[1] - r[1] * q[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null;
}

/**
 * Where mapped roads (features of kind road, by OSM id) cross into the site: on each road, the first segment that runs
 * from outside every part to inside one, cut with the outline. Returns the mean crossing and the outline's outward
 * normal there, or null when none of the roads is in the record or crosses the outline.
 */
export function roadEntry(kit: Kit, lm: Landmark, rings: V2[][], ids: string[]): { p: V2; n: V2 } | null {
  const hits: V2[] = [];
  let nx = 0, nz = 0;
  for (const id of ids) {
    const l = kit.feature(lm, id)?.line;
    if (!l || l.length < 2) continue;
    const inAny = (p: V2) => rings.some((r) => inside(p, r));
    for (let i = 0; i + 1 < l.length; i++) {
      const a = l[i], b = l[i + 1];
      if (inAny(a) === inAny(b)) continue;
      let best: V2 | null = null, bn: V2 = [0, 0], bd = Infinity;
      const from = inAny(a) ? b : a;
      for (const r of rings) for (const e of ringEdges(r, 0.05)) {
        const h = segX(a, b, e.a, e.b);
        if (!h) continue;
        const d = Math.hypot(h[0] - from[0], h[1] - from[1]);
        if (d < bd) { bd = d; best = h; bn = e.n; }
      }
      if (best) { hits.push(best); nx += bn[0]; nz += bn[1]; }
      break;
    }
  }
  if (!hits.length) return null;
  const p: V2 = [hits.reduce((s0, h) => s0 + h[0], 0) / hits.length, hits.reduce((s0, h) => s0 + h[1], 0) / hits.length];
  const L = Math.hypot(nx, nz) || 1;
  return { p, n: [nx / L, nz / L] };
}

// ================================================================================================== night

/** The lit strength that tags cool glass in a material key (an unusual value no model uses for floodlighting). */
export const COOL_K = 0.611;
/** Glass in a palette colour by day that glows the cool white of a tube light at night. */
export function cool(name: MatName): MKey { return `${name}@${COOL_K}` as MKey; }
const COOL_GLOW = 0xe6f0ff;

/** Gives cool glass its own day-and-night material and lights it with the night factor. */
export class HospitalNight {
  private mats = new Map<string, THREE.MeshLambertMaterial>();
  constructor(readonly kit: Kit) {}
  adopt(group: THREE.Group) {
    const tag = `@${COOL_K}`;
    group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || typeof m.name !== 'string') return;
      const nm = m.name.split('|').pop() ?? '';
      if (!nm.endsWith(tag)) return;
      m.material = this.mat(nm.slice(0, nm.indexOf('@')) as MatName);
    });
  }
  private mat(name: MatName): THREE.MeshLambertMaterial {
    let w = this.mats.get(name);
    if (!w) {
      const day = (this.kit.mat(name) as THREE.MeshLambertMaterial).color;
      w = new THREE.MeshLambertMaterial({ color: day.clone(), emissive: COOL_GLOW, emissiveIntensity: 0 });
      w.name = `cool:${name}`;
      this.mats.set(name, w);
    }
    return w;
  }
  animate = (_t: number, night: number) => { for (const w of this.mats.values()) w.emissiveIntensity = night * 1.5; };
}

// ================================================================================================== blocks

export interface WardOpts {
  /** body wash, coping and floor bands, sunshades over the windows (null for none), plinth band (null for none), terrace */
  wall?: MKey; trim?: MKey; shade?: MKey | null; plinth?: MKey | null; roof?: MKey;
  /** unlit window glass */
  glass?: MKey;
  /** storey height; window bay (0: one continuous strip a storey on each edge, the cheap form); window share of a bay */
  floor?: number; bay?: number; win?: number;
  /** share of windows lit at night, and the share of those in cool tube light */
  lit?: number; coolShare?: number;
  /** edges shorter than this get no windows */
  minEdge?: number;
  /** black water tanks and a stair head on the roof (defaults by size) */
  tanks?: boolean; stair?: boolean;
  /** base level (default the highest ground on the outline) and the foot of the walls */
  y0?: number; base?: number;
  /** parapet height above the terrace */
  parapet?: number;
  /** a sunshade only every this many storeys (1: every storey) */
  shadeEvery?: number;
}

/** Cheap instanced units: a six-sided water tank (open at the foot) and an eight-sided column (open at both ends). */
export function tankUnit(M: Modern, mat: MKey = 'black'): string {
  return M.custom('hosp-tank6', mat, () => flatCyl(0.5, 0.5, 1, 6, false));
}
export function columnUnit(M: Modern, mat: MKey): string {
  return M.custom('hosp-col8', mat, () => flatCyl(0.5, 0.5, 1, 8, true));
}
function flatCyl(r0: number, r1: number, h: number, sides: number, openTop: boolean): THREE.BufferGeometry {
  const g = new THREE.CylinderGeometry(r1, r0, h, sides, 1, true).translate(0, h / 2, 0);
  const parts: THREE.BufferGeometry[] = [g];
  if (!openTop) parts.push(new THREE.CircleGeometry(r1, sides).rotateX(-Math.PI / 2).translate(0, h, 0));
  const pos: number[] = [];
  for (const p of parts) {
    const n = p.index ? p.toNonIndexed() : p;
    const a = n.getAttribute('position');
    for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i));
    if (n !== p) n.dispose();
    p.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}

/** A hospital block on a footprint at its measured height h (top of the parapet). Returns its levels. */
export function ward(C: Campus, ring: V2[], h: number, o: WardOpts = {}): { y0: number; top: number; floors: number; fh: number } {
  const M = C.M;
  const st = seat(M, ring, 12), y0 = o.y0 ?? st.y, base = o.base ?? Math.min(y0, st.lo) - 1.5, top = y0 + h;
  if (ring.length < 3 || h < 1) return { y0, top, floors: 0, fh: 0 };
  const A = ringArea(ring), wall = o.wall ?? 'cream', trim = o.trim ?? 'offwhite';
  // sheds, booths, generator rooms: walls and a roof only
  if (A < 70 || h < 3.4) {
    M.G.walls(wall, ring, base, top);
    M.G.cap(o.roof ?? (A > 40 ? 'roofBlue' : 'concrete'), ring, top, 1);
    return { y0, top, floors: 1, fh: h };
  }
  const par = Math.min(o.parapet ?? 0.9, h * 0.15);
  M.G.walls(wall, ring, base, top);
  roofParapet(M, ring, top - par, par, { roof: o.roof ?? 'concrete', wall: wall, coping: trim, t: 0.25 });
  const fl = Math.max(1, Math.round((h - par - 0.4) / (o.floor ?? 3.9))), fh = (h - par - 0.4) / fl;
  const glass = o.glass ?? 'darkGlass', base0 = baseMat(glass);
  const lit = o.lit ?? 0.55, cs = o.coolShare ?? 0.5, bay = o.bay ?? 0, win = o.win ?? 0.55;
  const pick = (): MKey => (M.rand() < lit ? (M.rand() < cs ? cool(base0) : warm(base0)) : glass);
  const every = Math.max(1, o.shadeEvery ?? 1);
  for (const e of ringEdges(ring, 0.5)) {
    if (o.plinth !== null) M.wallQuad(o.plinth ?? 'paintMaroon', e, 0, e.len, y0 - 1.2, y0 + 0.55, 0.04);
    M.wallQuad(trim, e, 0, e.len, top - par - 0.35, top - par + 0.05, 0.05);
    if (e.len < (o.minEdge ?? 5)) continue;
    const m = Math.min(1.2, e.len * 0.1);
    for (let f = 0; f < fl; f++) {
      const ya = y0 + 0.4 + f * fh, wy0 = ya + fh * 0.26, wy1 = ya + fh * 0.76;
      if (bay > 0 && e.len - 2 * m > bay * 1.4) {
        const nb = Math.floor((e.len - 2 * m) / bay), bw = (e.len - 2 * m) / nb, hw = (bw * win) / 2;
        for (let b = 0; b < nb; b++) { const uc = m + (b + 0.5) * bw; M.wallQuad(pick(), e, uc - hw, uc + hw, wy0, wy1, 0.05); }
      } else M.wallQuad(pick(), e, m, e.len - m, wy0, wy1, 0.05);
      if (o.shade !== null && f % every === every - 1) {
        if (A > 350 && e.len > 9) M.wallBox(o.shade ?? trim, e, m - 0.3, e.len - m + 0.3, wy1 + 0.1, wy1 + 0.26, 0.55);
        else M.wallQuad(o.shade ?? trim, e, m - 0.2, e.len - m + 0.2, wy1 + 0.08, wy1 + 0.3, 0.09);
      }
    }
  }
  const c = centreOf(ring);
  if ((o.stair ?? A > 380) && inside(c, ring)) {
    const ang = longAngle(ring);
    M.G.box(wall, c[0], top + 1.3, c[1], 4.2, 3.0, 3.2, -ang);
    M.G.box(trim, c[0], top + 2.85, c[1], 4.6, 0.12, 3.6, -ang);
  }
  if (o.tanks ?? A > 140) {
    const ang = longAngle(ring), k = A > 900 ? 3 : A > 350 ? 2 : 1;
    const pts: V2[] = [];
    for (let i = 0; i < k; i++) {
      const s = (i - (k - 1) / 2) * 3.2 + 4.5;
      const p: V2 = [c[0] + Math.cos(ang) * s, c[1] + Math.sin(ang) * s];
      if (inside(p, ring)) pts.push(p);
    }
    const key = tankUnit(M);
    for (const [x, z] of pts) M.put(key, x, top - par, z, 0, 1.7, 1.6, 1.7);
  }
  return { y0, top, floors: fl, fh };
}

/** The direction of a ring's longest edge (radians). */
export function longAngle(ring: V2[]): number {
  let best = 0, ang = 0;
  for (const e of ringEdges(ring, 0.5)) if (e.len > best) { best = e.len; ang = Math.atan2(e.t[1], e.t[0]); }
  return ang;
}

/** The palette name of a material key. */
export function baseMat(m: MKey): MatName { const i = m.indexOf('@'); return (i < 0 ? m : m.slice(0, i)) as MatName; }

/** A hipped tiled roof on a footprint close to its rectangle; false (nothing drawn) when it is not. */
export function tiledRoof(M: Modern, ring: V2[], y: number, rise: number, o: { mat?: MKey; over?: number; fit?: number; fascia?: MKey } = {}): boolean {
  return hipRoof(M, ring, y, rise, { mat: o.mat ?? 'roofRed', over: o.over ?? 0.7, fit: o.fit ?? 0.82, fascia: o.fascia ?? 'darkConcrete' });
}

// ================================================================================================== heritage parts

/** An octagon outline of circumradius r turned by rot. */
export function octagon(c: V2, r: number, rot = Math.PI / 8): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < 8; i++) { const a = rot + (i * Math.PI) / 4; out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
  return out;
}

export interface ChhatriOpts {
  /** circumradius of the column ring, column height, column radius */
  r?: number; colH?: number; colR?: number;
  /** dome height over its base radius (low and wide by default) */
  domeH?: number;
  /** materials: body (plinth, columns, entablature), dome, finial */
  body?: MKey; dome?: MKey; tip?: MKey;
  /** the statue under it faces this way (radians, 0 = +z); null for none */
  face?: number | null;
}

/**
 * An octagonal domed pavilion on eight columns standing on a stepped octagonal plinth, an octagonal entablature with a
 * small urn at each corner, a low wide dome and a finial, and a bronze statue on a pedestal under it. Returns the top.
 */
export function chhatri(C: Campus, c: V2, y: number, o: ChhatriOpts = {}): number {
  const M = C.M, r = o.r ?? 4.4, colH = o.colH ?? 4.6, colR = o.colR ?? 0.32;
  const body = o.body ?? 'white', domeMat = o.dome ?? body, tip = o.tip ?? 'gold';
  const oct = (rr: number, y0: number, y1: number, m: MKey) => { const ring = octagon(c, rr); M.G.walls(m, ring, y0, y1); M.G.cap(m, ring, y1, 1); };
  // the plinth: two steps
  oct(r + 1.5, y - 1.2, y + 0.35, 'stone');
  oct(r + 0.9, y + 0.35, y + 0.75, body);
  const yc = y + 0.75;
  // eight columns with a base block and a capital block
  const col = columnUnit(M, body), blk = M.unit('box', body);
  for (const [x, z] of octagon(c, r)) {
    M.put(blk, x, yc, z, 0, colR * 2.6, 0.45, colR * 2.6);
    M.put(col, x, yc + 0.45, z, 0, colR * 2, colH - 0.9, colR * 2);
    M.put(blk, x, yc + colH - 0.45, z, 0, colR * 2.6, 0.45, colR * 2.6);
  }
  // the entablature: an octagonal ring band with a cornice
  const ye = yc + colH;
  const outer = octagon(c, r + 0.55), inner = octagon(c, r - 0.55);
  M.G.walls(body, outer, ye, ye + 1.0);
  wallsIn(M, body, inner, ye, ye + 1.0);
  for (let i = 0; i < 8; i++) {
    const a = outer[i], b = outer[(i + 1) % 8], p = inner[i], q = inner[(i + 1) % 8];
    M.G.quad(body, [p[0], ye, p[1]], [q[0], ye, q[1]], [b[0], ye, b[1]], [a[0], ye, a[1]], [0, -1, 0]);
  }
  const cor = octagon(c, r + 0.85);
  M.G.walls(body, cor, ye + 1.0, ye + 1.3);
  M.G.cap(body, cor, ye + 1.3, 1);
  // urns at the corners
  const urn = tankUnit(M, body);
  for (const [x, z] of octagon(c, r + 0.6)) { M.put(urn, x, ye + 1.3, z, 0, 0.45, 0.55, 0.45); M.put(urn, x, ye + 1.85, z, 0, 0.22, 0.3, 0.22); }
  // the drum and the low dome with a finial
  const yd = ye + 1.3;
  M.G.post(body, c[0], c[1], yd, yd + 0.7, r * 0.82, r * 0.82, 16);
  const dh = o.domeH ?? r * 0.62;
  M.G.add(domeMat, lathe(domeProf(r * 0.86, dh, 'bulb', 6), 16).translate(c[0], yd + 0.7, c[1]));
  const yt = yd + 0.7 + dh;
  M.G.post(tip, c[0], c[1], yt - 0.1, yt + 0.5, 0.22, 0.12, 8);
  M.G.add(tip, new THREE.IcosahedronGeometry(0.26, 0).translate(c[0], yt + 0.7, c[1]));
  M.G.post(tip, c[0], c[1], yt + 0.85, yt + 1.6, 0.07, 0.02, 4);
  // the statue on its pedestal
  if (o.face !== null) statue(C.P, c[0], c[1], yc, o.face ?? 0, { base: 0.9, die: 1.4, fig: 2.1, stone: 'granite', body: 'bronze', pose: 'plain' });
  return yt + 1.6;
}

// ================================================================================================== compound walls

export interface WallOpts {
  /** which edges get the low wall with railings (the frontage); the rest get a plain wall */
  front?: (e: Edge) => boolean;
  /** the low wall and railing heights, the plain wall height */
  low?: number; rail?: number; high?: number;
  /** materials */
  mat?: MKey; cop?: MKey; railMat?: MKey;
  /** gaps (gates): a point and a radius */
  gaps?: [V2, number][];
  /** edges to leave out entirely */
  skip?: (e: Edge) => boolean;
}

/** The compound wall round a site outline: low with a railing on the frontage, plain elsewhere, cut at the gates. */
export function frontWall(C: Campus, ring: V2[], o: WallOpts = {}) {
  const M = C.M, t = 0.3;
  for (const e of ringEdges(ring, 1)) {
    if (o.skip?.(e)) continue;
    const front = o.front?.(e) ?? false;
    const h = front ? (o.low ?? 0.9) : (o.high ?? 2.1), mat = o.mat ?? 'cream', cop = o.cop ?? 'offwhite';
    let runs: [number, number][] = [[0, e.len]];
    for (const [gp, r] of o.gaps ?? []) {
      const dx = gp[0] - e.a[0], dz = gp[1] - e.a[1], u = dx * e.t[0] + dz * e.t[1], d = Math.abs(dx * e.n[0] + dz * e.n[1]);
      if (d >= r) continue;
      const w = Math.sqrt(r * r - d * d), g0 = u - w, g1 = u + w;
      runs = runs.flatMap(([s0, s1]) => (g1 <= s0 || g0 >= s1 ? [[s0, s1]] : [[s0, Math.max(s0, g0)], [Math.min(s1, g1), s1]].filter(([x, y]) => y - x > 0.3)) as [number, number][]);
    }
    for (const [s0, s1] of runs) {
      const step = 20, k = Math.max(1, Math.ceil((s1 - s0) / step));
      for (let j = 0; j < k; j++) {
        const ua = s0 + ((s1 - s0) * j) / k, ub = s0 + ((s1 - s0) * (j + 1)) / k;
        const p = at(e, ua, -t / 2), q = at(e, ub, -t / 2);
        const gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
        // both faces, the coping
        for (const sd of [1, -1]) {
          const off = (sd * t) / 2;
          const P0: V3 = [p[0] + e.n[0] * off, gp - 0.6, p[1] + e.n[1] * off], Q0: V3 = [q[0] + e.n[0] * off, gq - 0.6, q[1] + e.n[1] * off];
          M.G.quad(mat, P0, Q0, [Q0[0], gq + h, Q0[2]], [P0[0], gp + h, P0[2]], [e.n[0] * sd, 0, e.n[1] * sd]);
        }
        M.G.quad(cop, [p[0] + e.n[0] * 0.25, gp + h, p[1] + e.n[1] * 0.25], [q[0] + e.n[0] * 0.25, gq + h, q[1] + e.n[1] * 0.25],
          [q[0] - e.n[0] * 0.25, gq + h, q[1] - e.n[1] * 0.25], [p[0] - e.n[0] * 0.25, gp + h, p[1] - e.n[1] * 0.25], [0, 1, 0]);
        if (front) {
          const rh = o.rail ?? 1.3;
          M.G.quad(o.railMat ?? 'paintGreen', [p[0], gp + h, p[1]], [q[0], gq + h, q[1]], [q[0], gq + h + rh, q[1]], [p[0], gp + h + rh, p[1]], [e.n[0], 0, e.n[1]], true);
          // piers every few metres
          const pier = M.unit('box', mat);
          const n = Math.max(1, Math.round((ub - ua) / 4.5));
          for (let i = 0; i <= n; i++) {
            const s = at(e, ua + ((ub - ua) * i) / n, -t / 2);
            M.put(pier, s[0], M.g(s[0], s[1]) - 0.5, s[1], -Math.atan2(e.t[1], e.t[0]), 0.55, h + rh + 0.65, 0.55);
          }
        }
      }
    }
  }
}

export type { Edge, MKey, V2, V3 };
