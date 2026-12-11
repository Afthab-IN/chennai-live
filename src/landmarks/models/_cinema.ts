// Shared parts for the famous cinemas: Sathyam, Devi, Albert, Kasi, the Udhayam site, Kamala, Rohini, Woodlands
// Symphony and Mayajaal. Built on _modern.ts and _stores.ts (read their headers first): everything here draws into
// the Modern context of a Shop, so every part of those kits works alongside it. Never loaded as a landmark.
//
// THE CONTEXT
//   const C = new Cine(kit, lm, seed);   C.S is the Shop (S.text, S.board, S.dir, S.ring...), C.M its Modern context
//   C.text(e, u, y, text, o)           one line of real text, as S.text, plus o.style and o.weight (italic or light
//                                      signs) and o.align ('left' | 'right' of u, default centred)
//   C.textAt(p, n, text, o)            the same at a free point
//   C.build(group)                     flush everything;   return { group, animate: C.M.animate, notes }
//
// POSTERS AND FRAMES  (the owner's rule: film posters and hoardings are plain lit panels, no film titles or faces)
//   posters(M, e, u0, u1, y, h, n, o)  n poster panels in dark frames from u0 to u1, each in a film-poster colour with a
//                                      lighter credits band, backlit at night
//   poster1(M, e, u0, u1, y0, y1, o)   one poster panel
//   truss(M, e, u0, u1, y0, y1, o)     a steel poster gantry standing proud of a wall: chords, posts, X-bracing, ties
//   standBoard(M, c, n, w, h, y, o)    a free-standing board on a lattice frame (roof signs, hoarding towers)
//
// ROOFS AND MASSING
//   sheetRoof(M, ring, y, rise, o)     a low-pitched metal sheet roof over a ring's oriented box, the ridge along the
//                                      box's long axis (or o.angle), with instanced corrugation ribs and gable ends
//   flatRoof(M, ring, y, o)            a flat roof slab with a low parapet (roofParapet from _modern)
//   eave(M, e, u0, u1, y, depth, o)    a thick projecting roof slab off a wall (the 1970s cantilevered eaves)
//   ribDome(M, c, r, y, rise, o)       a ribbed dome with a lantern (Mayajaal's atrium)
//
// STREET AND SITE
//   railing(M, a, b, y0, h, o)         a railing (posts, top rail, bars) between two points
//   compound(M, line, o)               a compound wall: plinth, piers and railing panels along a polyline
//   boxOffice(M, e, u0, u1, y0, y1, o) a row of ticket windows in a counter wall, lit at night
//   sheetHoarding(M, line, h, o)       construction hoarding of corrugated sheet on posts along a polyline
//   excavator(M, x, z, yaw, o), cabin(M, x, z, yaw, o), mound(M, c, r, h, o)   site machines, porta cabins, spoil
//   flagPole(M, x, z, h, mat)          a flag on a pole
//
// Units are metres, +y up, the model frame of kit.ts; heights relative to lm.ground. Edges come from ringEdges()
// (outward normal n, tangent t); u runs along t from the edge's start (place by what the street sees with fromLeft()).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit } from '../kit';
import { type Edge, type MKey, type V2, type V3, Modern, at, inset, ringEdges, roofParapet, edgeAngle } from './_modern';
import { Shop, type TextOpts } from './_stores';

export type { Edge, MKey, V2, V3 };

// ================================================================================================== context

export interface CineText extends TextOpts {
  /** CSS font-style and font-weight of the letters (defaults: normal, bold) */
  style?: string; weight?: string;
  /** where the line sits relative to u: centred (default), or starting / ending at u as the street reads it */
  align?: 'centre' | 'left' | 'right';
}

/** A Shop (S) plus text lines with a style and weight; everything flushes with build(). */
export class Cine {
  readonly S: Shop;
  readonly M: Modern;
  private extra: THREE.Object3D[] = [];
  constructor(readonly kit: Kit, readonly lm: Landmark, seed = 9) {
    this.S = new Shop(kit, lm, seed);
    this.M = this.S.M;
  }
  /** One line of real text on a wall: its panel bottom at y, o.off out of the wall (default 0.12). */
  text(e: Edge, u: number, y: number, text: string, o: CineText): { w: number; h: number } {
    const p = at(e, u, o.off ?? 0.12);
    return this.textAt([p[0], y, p[1]], e.n, text, o);
  }
  /** One line of real text at a free point (x, bottom y, z) facing n. */
  textAt(p: V3, n: V2, text: string, o: CineText): { w: number; h: number } {
    const m = this.kit.textPanel(text, { height: o.h, color: o.color, bg: o.bg ?? null, glow: o.glow, font: o.font, pad: o.pad, style: o.style, weight: o.weight });
    const g = m.geometry as THREE.PlaneGeometry;
    let w = g.parameters.width, h = o.h;
    if (o.maxW && w > o.maxW) {
      const k = o.maxW / w;
      if (o.squeeze) m.scale.set(k, 1, 1);
      else { m.scale.set(k, k, 1); h *= k; }
      w = o.maxW;
    }
    // the reading direction along the wall is (n.z, -n.x)
    const sh = o.align === 'left' ? w / 2 : o.align === 'right' ? -w / 2 : 0;
    m.position.set(p[0] + n[1] * sh, p[1] + h / 2, p[2] - n[0] * sh);
    m.rotation.y = Math.atan2(n[0], n[1]);
    this.extra.push(m);
    return { w, h };
  }
  build(group: THREE.Group) {
    this.S.build(group);
    for (const m of this.extra) group.add(m);
  }
}

// ================================================================================================== posters

/** Film-poster colours: dark, saturated grounds, backlit at night (plain panels, never titles or faces). */
export const POSTER: MKey[] = ['paintMaroon@0.6', 'craneBlue@0.55', 'darkGlass@0.7', 'paintOrange@0.5', 'boxRed@0.55',
  'paintViolet@0.55', 'bronze@0.55', 'hull@0.75', 'green@0.55', 'ochre@0.5', 'purple@0.6', 'paintCyan@0.45'];
const BANDS: MKey[] = ['sand@0.7', 'gold@0.6', 'white@0.55', 'paintYellow@0.55', 'cream@0.6'];

export interface PosterOpts {
  /** frame material and width, offset of the frame out of the wall, frame depth */
  frame?: MKey; fw?: number; off?: number; depth?: number;
  /** gap between panels; explicit colours in order (else picked with the context's seeded random) */
  gap?: number; mats?: MKey[];
  /** no credits band */
  plain?: boolean;
}

/** One poster panel from u0 to u1 and y0 to y1: a ground colour with a lighter credits band near the foot. */
export function poster1(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: PosterOpts & { mat?: MKey } = {}) {
  const off = o.off ?? 0.06, d = o.depth ?? 0.18, fw = o.fw ?? 0.12;
  M.wallBox(o.frame ?? 'black', e, u0 - fw, u1 + fw, y0 - fw, y1 + fw, d, off);
  const face = off + d + 0.02, mat = o.mat ?? POSTER[Math.floor(M.rand() * POSTER.length)];
  if (o.plain) { M.wallQuad(mat, e, u0, u1, y0, y1, face); return; }
  const h = y1 - y0, band = BANDS[Math.floor(M.rand() * BANDS.length)];
  const bt = y0 + h * (0.1 + M.rand() * 0.08), bb = bt + h * (0.07 + M.rand() * 0.05);
  M.wallQuad(mat, e, u0, u1, y0, bt, face);
  M.wallQuad(band, e, u0 + (u1 - u0) * 0.1, u1 - (u1 - u0) * 0.1, bt, bb, face);
  M.wallQuad(mat, e, u0, u0 + (u1 - u0) * 0.1, bt, bb, face);
  M.wallQuad(mat, e, u1 - (u1 - u0) * 0.1, u1, bt, bb, face);
  M.wallQuad(mat, e, u0, u1, bb, y1, face);
}

/** A row of n poster panels between u0 and u1, from y up h. */
export function posters(M: Modern, e: Edge, u0: number, u1: number, y: number, h: number, n: number, o: PosterOpts = {}) {
  if (n < 1 || u1 - u0 < 0.5) return;
  const gap = o.gap ?? 0.35, w = (u1 - u0 - gap * (n - 1)) / n;
  for (let k = 0; k < n; k++) {
    const a = u0 + k * (w + gap);
    poster1(M, e, a, a + w, y, y + h, { ...o, mat: o.mats ? o.mats[k % o.mats.length] : undefined });
  }
}

export interface TrussOpts { mat?: MKey; off?: number; depth?: number; bay?: number; size?: number }

/**
 * A steel poster gantry: front and back chords at the foot and head, posts every bay, X-bracing on the front face and
 * ties back to the wall, its back face off metres out from the wall and depth deep.
 */
export function truss(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: TrussOpts = {}) {
  const mat = o.mat ?? 'steel', off = o.off ?? 0.15, d = o.depth ?? 0.9, sz = o.size ?? 0.16;
  const nb = Math.max(1, Math.round((u1 - u0) / (o.bay ?? 3.2))), bw = (u1 - u0) / nb;
  const box = M.unit('box', mat);
  const um = (u0 + u1) / 2;
  for (const z of [off + sz / 2, off + d - sz / 2]) {
    for (const y of [y0, y1 - sz]) { const p = at(e, um, z); M.onWall(box, p[0], y, p[1], e.n, u1 - u0, sz, sz); }
    for (let k = 0; k <= nb; k++) { const p = at(e, u0 + k * bw, z); M.onWall(box, p[0], y0, p[1], e.n, sz, y1 - y0, sz); }
  }
  const zf = off + d - sz / 2;
  for (let k = 0; k < nb; k++) {
    const A = at(e, u0 + k * bw, zf), B = at(e, u0 + (k + 1) * bw, zf);
    M.G.beam(mat, [A[0], y0 + sz, A[1]], [B[0], y1 - sz, B[1]], 0.07, 0.07);
    M.G.beam(mat, [B[0], y0 + sz, B[1]], [A[0], y1 - sz, A[1]], 0.07, 0.07);
  }
  // ties from the posts back to the wall
  for (let k = 0; k <= nb; k += 2) {
    const p = at(e, u0 + k * bw, off / 2 + d / 2);
    for (const y of [y0 + 0.2, y1 - 0.4]) M.onWall(box, p[0], y, p[1], e.n, sz * 0.8, sz * 0.8, d + off);
  }
}

/**
 * A free-standing board on a lattice frame: centred at c, facing n, w wide and h tall, its foot at y + lift. The
 * board face is `mat` (a lit panel by default), closed at the back in steel. Returns the board's Edge (u 0..w).
 */
export function standBoard(M: Modern, c: V2, n: V2, w: number, h: number, y: number, o: { lift?: number; mat?: MKey; steel?: MKey; depth?: number; frameDepth?: number; legs?: number } = {}): Edge {
  const t: V2 = [n[1], -n[0]];
  const e: Edge = { a: [c[0] - t[0] * w / 2, c[1] - t[1] * w / 2], b: [c[0] + t[0] * w / 2, c[1] + t[1] * w / 2], len: w, t, n, i: 0 };
  const lift = o.lift ?? 0, steel = o.steel ?? 'darkSteel', fd = o.frameDepth ?? Math.max(1.0, h * 0.25), d = o.depth ?? 0.3;
  const post = M.unit('box', steel);
  const legs = o.legs ?? Math.max(2, Math.round(w / 4) + 1);
  for (let k = 0; k < legs; k++) {
    const u = 0.3 + ((w - 0.6) * k) / (legs - 1);
    for (const z of [-fd, -0.1]) { const p = at(e, u, z); M.onWall(post, p[0], y, p[1], n, 0.22, lift + h * 0.95, 0.22); }
    if (lift > 1.5) {
      const A = at(e, u, -fd), B = at(e, u, -0.1);
      M.G.beam(steel, [A[0], y + 0.2, A[1]], [B[0], y + lift, B[1]], 0.08, 0.08);
    }
  }
  for (let j = 0; j <= Math.max(1, Math.round((lift + h) / 3)); j++) {
    const yy = y + Math.min(lift + h * 0.9, j * 3), p = at(e, w / 2, -fd);
    M.onWall(post, p[0], yy, p[1], n, w - 0.4, 0.16, 0.16);
  }
  const pc = at(e, w / 2, -d / 2);
  M.onWall(M.unit('box', steel), pc[0], y + lift, pc[1], n, w, h, d);
  M.wallQuad(o.mat ?? 'darkGlass@0.6', e, 0.05, w - 0.05, y + lift + 0.05, y + lift + h - 0.05, 0.02);
  return e;
}

// ================================================================================================== roofs

export interface SheetOpts {
  mat?: MKey; rib?: MKey; gable?: MKey;
  /** ridge direction (radians in the model frame); default the ring's longest edge */
  angle?: number;
  /** corrugation rib spacing (0 for none) and the overhang at the eaves */
  ribStep?: number; over?: number;
}

/**
 * A low-pitched metal sheet roof over the oriented box of a ring: two slopes from the eaves at y up `rise` to a ridge
 * along the box's long axis, gable walls under them, and corrugation ribs running down the slopes (instanced).
 */
export function sheetRoof(M: Modern, ring: V2[], y: number, rise: number, o: SheetOpts = {}) {
  if (ring.length < 3) return;
  const ang = o.angle ?? edgeAngle(ring), ca = Math.cos(ang), sa = Math.sin(ang), ov = o.over ?? 0.4;
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const [x, z] of ring) { const u = x * ca + z * sa, v = -x * sa + z * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  u0 -= ov; u1 += ov; v0 -= ov; v1 += ov;
  const P = (u: number, v: number, yy: number): V3 => [u * ca - v * sa, yy, u * sa + v * ca];
  const vc = (v0 + v1) / 2, mat = o.mat ?? 'steel';
  const yr = y + rise, ye = y - ov * (rise / ((v1 - v0) / 2));
  M.G.quad(mat, P(u0, v0, ye), P(u1, v0, ye), P(u1, vc, yr), P(u0, vc, yr), [sa, 1, -ca]);
  M.G.quad(mat, P(u0, v1, ye), P(u1, v1, ye), P(u1, vc, yr), P(u0, vc, yr), [-sa, 1, ca]);
  // the soffit under the overhang is left open; gables close the ends down to the eaves line
  const gab = o.gable ?? 'concrete';
  M.G.triF(gab, P(u0 + ov, v0 + ov, y), P(u0 + ov, v1 - ov, y), P(u0 + ov, vc, yr - 0.05), [-ca, 0, -sa]);
  M.G.triF(gab, P(u1 - ov, v0 + ov, y), P(u1 - ov, v1 - ov, y), P(u1 - ov, vc, yr - 0.05), [ca, 0, sa]);
  M.G.beam(o.rib ?? 'darkSteel', P(u0, vc, yr + 0.05), P(u1, vc, yr + 0.05), 0.35, 0.12);
  const step = o.ribStep ?? 1.6;
  if (step > 0) {
    const half = (v1 - v0) / 2, slope = Math.atan2(rise, half), L = Math.hypot(rise, half);
    const key = M.custom('sheetRib', o.rib ?? 'darkSteel', () => new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), false);
    const q = new THREE.Quaternion(), mtx = new THREE.Matrix4(), s = new THREE.Vector3(), pos = new THREE.Vector3();
    for (let u = u0 + step / 2; u < u1; u += step) {
      for (const side of [-1, 1]) {
        const vm = vc + side * half / 2, ym = (ye + yr) / 2 + 0.06;
        const c = P(u, vm, ym);
        // the rib's long axis runs down the slope: yaw to the slope direction, then pitch by the slope angle
        const e1 = new THREE.Euler(side * slope, -ang, 0, 'YXZ');
        q.setFromEuler(e1);
        mtx.compose(pos.set(c[0], c[1], c[2]), q, s.set(0.09, 0.07, L));
        M.I.put(key, mtx);
      }
    }
  }
}

/** A flat roof slab with a low parapet over a ring (a thin wrapper over roofParapet). */
export function flatRoof(M: Modern, ring: V2[], y: number, o: { par?: number; roof?: MKey; wall?: MKey; coping?: MKey } = {}) {
  roofParapet(M, ring, y, o.par ?? 0.9, { roof: o.roof ?? 'concrete', wall: o.wall ?? 'concrete', coping: o.coping ?? 'offwhite' });
}

/**
 * A thick projecting roof slab (a cantilevered eave) off a wall from u0 to u1: its top at y at the wall, t thick,
 * depth metres out, closed at both ends; o.slope lifts the outer edge by that many metres (an upswept eave).
 */
export function eave(M: Modern, e: Edge, u0: number, u1: number, y: number, depth: number, o: { t?: number; mat?: MKey; soffit?: MKey; edge?: MKey; slope?: number } = {}) {
  const t = o.t ?? 0.45, mat = o.mat ?? 'white', s = o.slope ?? 0;
  const P = (u: number, d: number, yy: number): V3 => { const p = at(e, u, d); return [p[0], yy, p[1]]; };
  const yo = y + s; // the outer edge's top
  M.G.quad(mat, P(u0, 0, y), P(u1, 0, y), P(u1, depth, yo), P(u0, depth, yo), [0, 1, 0]);
  M.G.quad(o.soffit ?? mat, P(u0, 0, y - t), P(u1, 0, y - t), P(u1, depth, yo - t), P(u0, depth, yo - t), [0, -1, 0]);
  M.G.quad(o.edge ?? mat, P(u0, depth, yo - t), P(u1, depth, yo - t), P(u1, depth, yo), P(u0, depth, yo), [e.n[0], 0, e.n[1]]);
  for (const [u, sg] of [[u0, -1], [u1, 1]] as [number, number][]) {
    M.G.quad(o.edge ?? mat, P(u, 0, y - t), P(u, depth, yo - t), P(u, depth, yo), P(u, 0, y), [e.t[0] * sg, 0, e.t[1] * sg]);
  }
}

export interface DomeOpts { mat?: MKey; rib?: MKey; ribs?: number; lantern?: number; lanternMat?: MKey; drum?: number; drumMat?: MKey; seg?: number }

/** A ribbed dome on a drum: a spherical cap of radius r rising `rise` above y, n ribs, a small glazed lantern on top. */
export function ribDome(M: Modern, c: V2, r: number, y: number, rise: number, o: DomeOpts = {}) {
  const seg = o.seg ?? 24, rows = 7, mat = o.mat ?? 'white';
  const drum = o.drum ?? 0;
  if (drum > 0) M.G.post(o.drumMat ?? mat, c[0], c[1], y - 1.5, y + drum, r, r, seg, true);
  const y0 = y + drum;
  // the cap: a sphere of radius R whose section at y0 has radius r
  const R = (r * r + rise * rise) / (2 * rise), yc = y0 + rise - R;
  const P = (t: number, k: number): V3 => {
    const ph = Math.asin(Math.min(1, r / R)) * (1 - k / rows);
    const rr = R * Math.sin(ph), yy = yc + R * Math.cos(ph);
    return [c[0] + Math.cos(t) * rr, yy, c[1] + Math.sin(t) * rr];
  };
  const lan = o.lantern ?? r * 0.14;
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2, b = ((i + 1) / seg) * Math.PI * 2;
    for (let k = 0; k < rows; k++) {
      const A = P(a, k), B = P(b, k), C = P(b, k + 1), D = P(a, k + 1);
      M.G.quad(mat, A, B, C, D, [Math.cos((a + b) / 2), 0.6, Math.sin((a + b) / 2)]);
    }
  }
  const n = o.ribs ?? 16, rib = o.rib ?? 'offwhite';
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    for (let k = 0; k < rows - 1; k++) {
      const A = P(t, k), B = P(t, k + 1);
      M.G.beam(rib, [A[0], A[1] + 0.12, A[2]], [B[0], B[1] + 0.12, B[2]], 0.35, 0.25);
    }
  }
  if (lan > 0) {
    const top = yc + R;
    M.G.post(o.lanternMat ?? 'glass@0.6', c[0], c[1], top - 0.6, top + 1.4, lan, lan, 12);
    M.G.post(rib, c[0], c[1], top + 1.4, top + 1.9, lan + 0.3, lan * 0.3, 12);
  }
}

// ================================================================================================== street and site

/** A railing between a and b: posts every 2 m, a top rail and vertical bars (instanced), its foot at y0, h tall. */
export function railing(M: Modern, a: V2, b: V2, y0: number, h: number, o: { mat?: MKey; bar?: number } = {}) {
  const mat = o.mat ?? 'darkSteel', L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.3) return;
  const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-t[1], t[0]);
  const box = M.unit('box', mat);
  M.put(box, (a[0] + b[0]) / 2, y0 + h - 0.06, (a[1] + b[1]) / 2, yaw, L, 0.07, 0.06);
  M.put(box, (a[0] + b[0]) / 2, y0 + 0.12, (a[1] + b[1]) / 2, yaw, L, 0.06, 0.05);
  const bar = o.bar ?? 0.16;
  for (let s = bar / 2; s < L; s += bar) M.put(box, a[0] + t[0] * s, y0, a[1] + t[1] * s, yaw, 0.025, h, 0.025);
  const np = Math.max(1, Math.round(L / 2));
  for (let k = 0; k <= np; k++) { const s = (k * L) / np; M.put(box, a[0] + t[0] * s, y0, a[1] + t[1] * s, yaw, 0.07, h, 0.07); }
}

export interface CompoundOpts {
  /** plinth height and material; pier spacing, size, height and material; railing height and material */
  plinth?: number; plinthMat?: MKey; pier?: number; pierW?: number; pierH?: number; pierMat?: MKey; rail?: number; railMat?: MKey;
  /** a solid wall instead of a railing above the plinth */
  solid?: MKey;
  /** gaps (gateways) as [start, end] distances along the polyline */
  gaps?: [number, number][];
}

/** A compound wall along a polyline: a plinth, piers every few metres and railing panels (or a solid wall). */
export function compound(M: Modern, line: V2[], o: CompoundOpts = {}) {
  const ph = o.plinth ?? 0.7, pier = o.pier ?? 3.2, pw = o.pierW ?? 0.45, pH = o.pierH ?? 1.9, rail = o.rail ?? 1.1;
  const pm = o.pierMat ?? 'white', pl = o.plinthMat ?? 'cream';
  const gaps = [...(o.gaps ?? [])].sort((p, q) => p[0] - q[0]);
  let s0 = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.2) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-t[1], t[0]);
    // the runs of this segment outside the gateways (distances along the segment)
    const runs: [number, number][] = [];
    let cur = 0;
    for (const [ga, gb] of gaps) {
      const x0 = ga - s0, x1 = gb - s0;
      if (x1 <= cur || x0 >= L) continue;
      if (x0 > cur) runs.push([cur, Math.min(L, x0)]);
      cur = Math.max(cur, x1);
    }
    if (cur < L) runs.push([cur, L]);
    for (const [ra, rb] of runs) {
      const RL = rb - ra;
      if (RL < 0.3) continue;
      const n = Math.max(1, Math.round(RL / pier));
      for (let k = 0; k < n; k++) {
        const sa = ra + (k * RL) / n, sb = ra + ((k + 1) * RL) / n;
        const A: V2 = [a[0] + t[0] * sa, a[1] + t[1] * sa], B: V2 = [a[0] + t[0] * sb, a[1] + t[1] * sb];
        const g = M.g((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
        M.G.box(pl, (A[0] + B[0]) / 2, g - 0.4 + (ph + 0.4) / 2, (A[1] + B[1]) / 2, sb - sa, ph + 0.4, 0.3, yaw);
        if (o.solid) M.G.box(o.solid, (A[0] + B[0]) / 2, g + ph + rail / 2, (A[1] + B[1]) / 2, sb - sa, rail, 0.22, yaw);
        else railing(M, [A[0] + t[0] * pw / 2, A[1] + t[1] * pw / 2], [B[0] - t[0] * pw / 2, B[1] - t[1] * pw / 2], g + ph, rail, { mat: o.railMat ?? 'darkSteel' });
      }
      for (let k = 0; k <= n; k++) {
        const s = ra + (k * RL) / n;
        const p: V2 = [a[0] + t[0] * s, a[1] + t[1] * s], g = M.g(p[0], p[1]);
        M.G.box(pm, p[0], g - 0.4 + (pH + 0.4) / 2, p[1], pw, pH + 0.4, pw, yaw);
        M.G.box(pm, p[0], g + pH + 0.08, p[1], pw + 0.12, 0.16, pw + 0.12, yaw);
      }
    }
    s0 += L;
  }
}

/** A row of ticket windows in a counter wall from u0 to u1: small lit openings with a grille bar and a shelf. */
export function boxOffice(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { wall?: MKey; n?: number; glass?: MKey; off?: number } = {}) {
  const off = o.off ?? 0.06, n = o.n ?? Math.max(2, Math.round((u1 - u0) / 2.2));
  M.wallBox(o.wall ?? 'darkGranite', e, u0, u1, y0, y1, 0.25, off);
  const w = (u1 - u0) / n;
  for (let k = 0; k < n; k++) {
    const a = u0 + k * w + w * 0.2, b = u0 + (k + 1) * w - w * 0.2;
    M.wallQuad(o.glass ?? 'windowLit', e, a, b, y0 + (y1 - y0) * 0.42, y0 + (y1 - y0) * 0.82, off + 0.27);
    M.wallBox('steel', e, a - 0.05, b + 0.05, y0 + (y1 - y0) * 0.36, y0 + (y1 - y0) * 0.42, 0.25, off + 0.25);
    M.wallBox('darkSteel', e, (a + b) / 2 - 0.03, (a + b) / 2 + 0.03, y0 + (y1 - y0) * 0.42, y0 + (y1 - y0) * 0.82, 0.04, off + 0.27);
  }
}

export interface HoardingOpts { mat?: MKey; post?: MKey; plinth?: MKey; step?: number; rib?: number }

/** Construction hoarding of corrugated sheet on posts along a polyline, h tall, on a low plinth (both faces drawn). */
export function sheetHoarding(M: Modern, line: V2[], h: number, o: HoardingOpts = {}) {
  const mat = o.mat ?? 'boxBlue', post = M.unit('box', o.post ?? 'darkSteel'), rib = M.unit('box', mat, false);
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.2) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], yaw = Math.atan2(-t[1], t[0]);
    const ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    const P = (p: V2, yy: number): V3 => [p[0], yy, p[1]];
    M.G.box(o.plinth ?? 'concrete', (a[0] + b[0]) / 2, Math.min(ga, gb) - 0.2, (a[1] + b[1]) / 2, L, 1.2, 0.25, yaw);
    M.G.quad(mat, P(a, ga + 0.35), P(b, gb + 0.35), P(b, gb + h), P(a, ga + h), [-t[1], 0, t[0]], true);
    const step = o.step ?? 2.4;
    for (let s = 0; s <= L + 1e-3; s += step) {
      const p: V2 = [a[0] + t[0] * s, a[1] + t[1] * s], g = M.g(p[0], p[1]);
      M.put(post, p[0] + t[1] * 0.12, g - 0.3, p[1] - t[0] * 0.12, yaw, 0.12, h + 0.4, 0.12);
    }
    const rs = o.rib ?? 0.9;
    for (let s = rs / 2; s < L; s += rs) {
      const p: V2 = [a[0] + t[0] * s, a[1] + t[1] * s], g = M.g(p[0], p[1]);
      for (const side of [-1, 1]) M.put(rib, p[0] - t[1] * side * 0.04, g + 0.35, p[1] + t[0] * side * 0.04, yaw, 0.12, h - 0.35, 0.04);
    }
  }
}

/** A tracked excavator (yellow, its boom and bucket reaching forward along yaw) standing on the ground at (x, z). */
export function excavator(M: Modern, x: number, z: number, yaw: number, o: { body?: MKey; reach?: number; y?: number } = {}) {
  const g = o.y ?? M.g(x, z), body = o.body ?? 'paintYellow', c = Math.cos(yaw), s = -Math.sin(yaw);
  const L = (u: number, v: number): V2 => [x + u * c - v * s, z + u * s + v * c];
  for (const v of [-1.1, 1.1]) { const p = L(0, v); M.G.box('black', p[0], g + 0.45, p[1], 4.2, 0.9, 0.7, yaw); }
  const p0 = L(-0.3, 0);
  M.G.box(body, p0[0], g + 1.45, p0[1], 3.2, 1.1, 2.5, yaw);
  const pc = L(0.5, -0.65);
  M.G.box(body, pc[0], g + 2.55, pc[1], 1.1, 1.3, 0.95, yaw);
  M.G.box('darkGlass', pc[0], g + 2.65, pc[1], 1.14, 0.8, 0.99, yaw);
  const r = o.reach ?? 5.2, a = L(0.8, 0.35), b = L(0.8 + r * 0.55, 0.35), d = L(0.8 + r, 0.35);
  M.G.beam(body, [a[0], g + 2.0, a[1]], [b[0], g + 4.1, b[1]], 0.45, 0.55);
  M.G.beam(body, [b[0], g + 4.1, b[1]], [d[0], g + 1.2, d[1]], 0.35, 0.45);
  M.G.box('darkSteel', d[0], g + 0.75, d[1], 0.9, 0.9, 1.1, yaw);
}

/** A porta cabin (site office) w long, its windows lit at night. */
export function cabin(M: Modern, x: number, z: number, yaw: number, o: { w?: number; d?: number; h?: number; mat?: MKey; y?: number } = {}) {
  const g = o.y ?? M.g(x, z), w = o.w ?? 6, d = o.d ?? 2.5, h = o.h ?? 2.6, c = Math.cos(yaw), s = -Math.sin(yaw);
  M.G.box(o.mat ?? 'white', x, g + 0.3 + h / 2, z, w, h, d, yaw);
  M.G.box('darkSteel', x, g + 0.15, z, w - 0.3, 0.3, d - 0.3, yaw);
  M.G.box('steel', x, g + 0.3 + h + 0.06, z, w + 0.1, 0.12, d + 0.1, yaw);
  for (const u of [-w * 0.28, w * 0.05, w * 0.32]) {
    const px = x + u * c - (d / 2 + 0.02) * s, pz = z + u * s + (d / 2 + 0.02) * c;
    M.G.box(u > 0 && u < w * 0.1 ? 'darkSteel' : 'windowLit', px, g + 0.3 + (u > 0 && u < w * 0.1 ? 1.05 : 1.55), pz, u > 0 && u < w * 0.1 ? 0.9 : 1.2, u > 0 && u < w * 0.1 ? 2.0 : 0.9, 0.05, yaw);
  }
}

/** A low heap of spoil: a flattened cone of radius r, h tall, on the ground. */
export function mound(M: Modern, c: V2, r: number, h: number, o: { mat?: MKey; seg?: number } = {}) {
  const g = M.g(c[0], c[1]);
  M.G.post(o.mat ?? 'sand', c[0], c[1], g - 0.6, g + h, r, r * 0.25, o.seg ?? 9);
}

/** A flag on a pole: a white pole and a flag of the given colour, both faces drawn. */
export function flagPole(M: Modern, x: number, z: number, h: number, mat: MKey = 'paintBlue', dir: V2 = [1, 0]) {
  const g = M.g(x, z);
  M.G.post('white', x, z, g - 0.3, g + h, 0.06, 0.05, 6);
  const fl = 2.0, fh = 1.3;
  M.G.quad(mat, [x, g + h - 0.1, z], [x + dir[0] * fl, g + h - 0.25, z + dir[1] * fl], [x + dir[0] * fl, g + h - 0.25 - fh, z + dir[1] * fl], [x, g + h - 0.1 - fh, z], [-dir[1], 0, dir[0]], true);
}

/** Inset a ring safely (returns the ring itself when the inset collapses). */
export function shrink(ring: V2[], d: number): V2[] {
  const r = inset(ring, d);
  return r.length >= 3 ? r : ring;
}

/** The edges of a ring longer than minLen, longest first. */
export function longest(ring: V2[], minLen = 1): Edge[] {
  return ringEdges(ring, minLen).sort((a, b) => b.len - a.len);
}
