// Shared helpers for the Kundrathur temples (the hilltop Murugan temple, Thiruvooraga Perumal and Kandhazheeswarar at
// the foot of the hill). Never loaded as a landmark (files starting with "_" are helpers).
//
//   edgeAt(ring, F, dir, along)        the point on a ring's edge facing dir at a plan offset along the other axis
//   hillStairs(T, kit, lm, line, o)    a stair along a polyline that climbs to a set top in flights with landings,
//                                      following the record's terrain (84 treads where the terrain gives them room)
//   sheetRoof(T, M, o)                 a gabled corrugated sheet roof on steel posts, striped red and white
//   archGate(T, M, o)                  a stucco entrance arch with a figure panel and kalasams (no tower)
//   cloister(T, ring, o)               a flat-roofed pillared gallery inside a compound wall, open to the court
//   smallShrine(T, M, o)               a small flat-roofed shrine with a domed top
//   lampMast(T, x, z, y, h, face)      a floodlight mast
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { type V2, Temple, angleOf, ccw, place, stripes } from './_dravidian';
import type { ENFrame } from './_regiontemples';
import { outward } from './_towers';

export function norm(v: V2): V2 { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

export function hashId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/**
 * The point on a ring's edge whose outward normal looks most nearly along dir (a unit plan vector, E or N or their
 * negatives), where the plan coordinate across dir equals `along` (plan east for a north or south edge, plan north
 * for an east or west edge). Null when no edge faces that way there.
 */
export function edgeAt(ring: V2[], F: ENFrame, dir: V2, along: number): { c: V2; n: V2 } | null {
  const r = ccw(ring);
  const ns = Math.abs(dir[0] * F.N[0] + dir[1] * F.N[1]) > 0.7; // a north or south edge: "along" is plan east
  let best: { c: V2; n: V2 } | null = null, bestK = 0.5;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], nv = outward(a, b, 1);
    const k = nv[0] * dir[0] + nv[1] * dir[1];
    if (k <= bestK) continue;
    const ka = F.en(a)[ns ? 0 : 1], kb = F.en(b)[ns ? 0 : 1];
    if ((ka - along) * (kb - along) > 0 || ka === kb) continue;
    const t = (along - ka) / (kb - ka);
    best = { c: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: nv };
    bestK = k;
  }
  return best;
}

export interface HillStairOpts {
  width: number;
  /** treads wanted over the whole climb (84 at Kundrathur) */
  treads: number;
  /** tread depth and the least riser a step may have (m) */
  run?: number; minRise?: number;
  /** treads per flight (landings between flights) */
  flight?: number;
  /** the top of the last tread (model y); the foot is the ground at the first point */
  yTop: number;
  /** leave the treads out between these distances along the line (a mandapam the stair passes through) */
  gaps?: [number, number][];
  stone?: MatName; wall?: MatName;
  /** side parapet height above the treads */
  parapet?: number;
  /** lamp posts on the parapet every so many metres (0 = none) */
  lampEvery?: number;
}
export interface HillStairs { treads: number; rise: number; at: (s: number) => number; length: number }
/**
 * A stair along a polyline from its foot (first point) to its top. The climb (yTop less the ground at the foot) is
 * split into equal risers of at least minRise, so it has `treads` treads where the climb allows it and fewer where the
 * record's terrain is flatter than the real hill; the treads come in flights of `flight` spread evenly along the line
 * with landings between, and nothing is ever below the ground under it. Whitewashed side parapets with red kavi
 * stripes on their outer faces step with the treads. Returns the tread count, the riser and the walking height at a
 * distance along the line.
 */
export function hillStairs(T: Temple, kit: Kit, lm: Landmark, line: V2[], o: HillStairOpts): HillStairs {
  const run = o.run ?? 0.3, w = o.width, fl = o.flight ?? 12, st = o.stone ?? 'granite', wall = o.wall ?? 'lime', ph = o.parapet ?? 0.9;
  const segs: { a: V2; t: V2; s0: number; L: number }[] = [];
  let L = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    segs.push({ a, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], s0: L, L: l });
    L += l;
  }
  const pos = (s: number): { p: V2; t: V2 } => {
    const g = segs.find((q) => s <= q.s0 + q.L) ?? segs[segs.length - 1];
    const u = Math.min(g.L, Math.max(0, s - g.s0));
    return { p: [g.a[0] + g.t[0] * u, g.a[1] + g.t[1] * u], t: g.t };
  };
  const ground = (s: number) => {
    const { p, t } = pos(s), nr: V2 = [t[1], -t[0]];
    return Math.max(...[-0.45, 0, 0.45].map((u) => kit.groundAt(lm, p[0] + nr[0] * w * u, p[1] + nr[1] * w * u)));
  };
  const y0 = ground(0) + 0.12;
  const H = Math.max(0, o.yTop - y0);
  const n = Math.min(o.treads, Math.max(H > 0.05 ? 1 : 0, Math.round(H / (o.minRise ?? 0.12))));
  const rise = n ? H / n : 0;
  // flights spread evenly: flight k starts at s = k * (L - flightLen) / (flights - 1)
  const flights = Math.max(1, Math.ceil(n / fl));
  const starts: number[] = [];
  for (let k = 0; k < flights; k++) {
    const m = Math.min(fl, n - k * fl), len = m * run;
    starts.push(flights === 1 ? L - len : (k * (L - fl * run)) / (flights - 1));
  }
  // the planned walking height along the line (before the ground lifts it)
  const plan = (s: number) => {
    let k = 0;
    for (let f = 0; f < flights; f++) {
      const m = Math.min(fl, n - f * fl);
      if (s >= starts[f] + m * run) k += m;
      else if (s > starts[f]) k += Math.min(m, Math.floor((s - starts[f]) / run) + 1);
    }
    return y0 + k * rise;
  };
  const at = (s: number) => Math.max(plan(s), ground(s) + 0.1);
  const inGap = (s: number) => (o.gaps ?? []).some(([a, b]) => s > a && s < b);
  // build in pieces of one run: tread top, a riser where it steps up, the footing below
  const N = Math.ceil(L / run);
  let prev = at(0);
  for (let j = 0; j < N; j++) {
    const s = (j + 0.5) * run;
    const { p, t } = pos(s), M = place(p[0], p[1], angleOf(t), 0);
    const y = at(s), g = ground(s);
    if (!inGap(s)) {
      T.quad(j % 10 === 9 ? 'stone' : st, M, [-w / 2, y, -run / 2], [w / 2, y, -run / 2], [w / 2, y, run / 2 + 0.02], [-w / 2, y, run / 2 + 0.02], [0, 1, 0]);
      if (y > prev + 0.01) T.quad(st, M, [-w / 2, prev, -run / 2], [w / 2, prev, -run / 2], [w / 2, y, -run / 2], [-w / 2, y, -run / 2], [0, 0, -1]);
      if (j % 6 === 0) {
        const m = Math.min(6, N - j), ys = Array.from({ length: m }, (_, q) => at((j + q + 0.5) * run));
        const yTopW = Math.max(...ys) + ph, yBot = Math.min(g, ...ys) - 1.4;
        for (const xs of [-1, 1]) {
          T.box(wall, M, xs * (w / 2 + 0.14) - 0.14, yBot, -run / 2, xs * (w / 2 + 0.14) + 0.14, yTopW, -run / 2 + m * run);
        }
        // the side faces of the footing under the treads
        T.quad('weathered', M, [-w / 2, yBot, -run / 2], [w / 2, yBot, -run / 2], [w / 2, y - 0.02, -run / 2], [-w / 2, y - 0.02, -run / 2], [0, 0, -1]);
        for (const xs of [-1, 1]) {
          const a: V2 = [p[0] - t[0] * run / 2 + t[1] * xs * (w / 2 + 0.29), p[1] - t[1] * run / 2 - t[0] * xs * (w / 2 + 0.29)];
          const b: V2 = [a[0] + t[0] * m * run, a[1] + t[1] * m * run];
          stripes(T, a, b, [t[1] * xs, -t[0] * xs], 0.01, Math.max(g, y - 0.6), Math.max(...ys) + ph - 0.15, 1.2, 0.5);
        }
        if (o.lampEvery && Math.round(s / run) % Math.round(o.lampEvery / run) === 0) {
          const q = place(p[0] + t[1] * (w / 2 + 0.14), p[1] - t[0] * (w / 2 + 0.14), angleOf(t), y + ph);
          T.box('darkSteel', q, -0.05, 0, -0.05, 0.05, 2.6, 0.05);
          T.box('lamp', q, -0.18, 2.6, -0.18, 0.18, 2.85, 0.18);
        }
      }
    }
    prev = y;
  }
  return { treads: n, rise, at, length: L };
}

export interface SheetRoofOpts {
  /** length along +z, width across, eave height, ridge rise above the eaves */
  length: number; width: number; eave: number; rise: number;
  /** stripe period along the length (the red and white sheets), 0 = plain red */
  stripe?: number;
  /** eave heights per end (-z end, +z end) when the roof follows a climbing stair */
  eaves?: [number, number];
}
/** A gabled corrugated-sheet roof centred on M's origin, its ridge along +z, on two rows of steel posts. */
export function sheetRoof(T: Temple, M: THREE.Matrix4, o: SheetRoofOpts) {
  const L = o.length, W = o.width, [e0, e1] = o.eaves ?? [o.eave, o.eave], r = o.rise, per = o.stripe ?? 1.6;
  const k = Math.max(1, Math.round(L / 3.2));
  for (let j = 0; j <= k; j++) {
    const z = -L / 2 + 0.2 + ((L - 0.4) * j) / k, e = e0 + ((e1 - e0) * j) / k;
    for (const xs of [-1, 1]) T.inst('pillar', M, xs * (W / 2 - 0.25), -0.2, z, 0, 0.16, e + 0.2, 0.16, 'darkSteel');
    T.segment('darkSteel', M, [-W / 2 + 0.25, e, z], [0, e + r - 0.15, z], 0.1, 0.1);
    T.segment('darkSteel', M, [W / 2 - 0.25, e, z], [0, e + r - 0.15, z], 0.1, 0.1);
  }
  const n = per > 0 ? Math.max(1, Math.round(L / per)) : 1;
  for (let i = 0; i < n; i++) {
    const za = -L / 2 + (L * i) / n, zb = -L / 2 + (L * (i + 1)) / n;
    const ea = e0 + ((e1 - e0) * i) / n, eb = e0 + ((e1 - e0) * (i + 1)) / n;
    const m: MatName = per > 0 && i % 2 ? 'offwhite' : 'roofRed';
    for (const xs of [-1, 1]) {
      const ox = xs * (W / 2 + 0.4);
      T.quad(m, M, [ox, ea - 0.2, za], [0, ea + r, za], [0, eb + r, zb], [ox, eb - 0.2, zb], [xs * r, W / 2, 0], true);
    }
  }
  // the gable ends
  for (const [z, e, s] of [[-L / 2, e0, -1], [L / 2, e1, 1]] as const) {
    T.tri('roofRed', M, [-W / 2 - 0.4, e - 0.2, z], [W / 2 + 0.4, e - 0.2, z], [0, e + r, z], [0, 0, s]);
  }
  for (let j = 0; j < k; j += 2) {
    const z = -L / 2 + ((L - 0.4) * (j + 0.5)) / k, e = e0 + ((e1 - e0) * (j + 0.5)) / k;
    T.box('lamp', M, -0.2, e - 0.1, z - 0.2, 0.2, e, z + 0.2);
  }
}

export interface ArchOpts { width: number; height: number; depth?: number; panel?: MatName; figures?: MatName[] }
/** A stucco entrance arch facing +z of M: two piers, a lintel and an arched panel with figures over it, kalasams. */
export function archGate(T: Temple, M: THREE.Matrix4, o: ArchOpts) {
  const w = o.width / 2, h = o.height, d = (o.depth ?? 1.2) / 2;
  for (const xs of [-1, 1]) {
    T.box('granite', M, xs * w - 0.55, -1.5, -d, xs * w + 0.55, 0.4, d);
    T.box('lime', M, xs * w - 0.45, 0.4, -d + 0.1, xs * w + 0.45, h, d - 0.1);
    T.box('templeRed', M, xs * w - 0.47, 0.6, d - 0.1, xs * w + 0.47, 1.2, d - 0.06);
  }
  T.box('lime', M, -w - 0.5, h, -d, w + 0.5, h + 0.6, d);
  T.box('templeRed', M, -w - 0.52, h + 0.1, d, w + 0.52, h + 0.3, d + 0.02);
  // the arched panel: a half-disc of stucco over the lintel with a coloured figure group in it
  // (a half cylinder about z: theta from 90 to 270 degrees lands above the lintel after the turn about x)
  const panel = new THREE.CylinderGeometry(w * 0.9, w * 0.9, 0.5, 14, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2);
  T.geo(o.panel ?? 'paintBlue', panel.scale(1, 0.75, 1).translate(0, h + 0.6, 0), M);
  const figs = o.figures ?? ['paintGreen', 'paintPink', 'gold'];
  figs.forEach((m, i) => T.inst('figure', M, (i - (figs.length - 1) / 2) * 0.9, h + 0.7, 0.3, 0, 0.5, 1.3, 0.35, m));
  for (const x of [-w, 0, w]) T.inst('kalasam', M, x, h + 0.6 + (x === 0 ? w * 0.68 : 0), 0, 0, 0.35, 0.55, 0.35, 'gold');
  T.box('lamp', M, -0.25, h - 0.35, d, 0.25, h - 0.15, d + 0.12);
}

export interface CloisterOpts {
  y0: number; depth: number; height: number;
  /** leave the gallery out where this is true (gopurams, gates) */
  skip?: (p: V2) => boolean;
  stone?: MatName;
}
/** A flat-roofed gallery standing just inside each edge of a ring (a covered prakaram): a back wall is the compound
 *  wall, a row of pillars on the court side, beams, a flat roof with a low parapet, lamps under the eaves. */
export function cloister(T: Temple, ringIn: V2[], o: CloisterOpts) {
  const ring = ccw(ringIn), d = o.depth, h = o.height, st = o.stone ?? 'granite';
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 2 * d + 1) continue;
    const n = outward(a, b, 1), t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    // pieces of about 3 m, so the gallery can stop at a gate
    const k = Math.max(1, Math.round(L / 3));
    for (let j = 0; j < k; j++) {
      const s0 = (L * j) / k, s1 = (L * (j + 1)) / k, mid = (s0 + s1) / 2, len = s1 - s0;
      const c: V2 = [a[0] + t[0] * mid - n[0] * d / 2, a[1] + t[1] * mid - n[1] * d / 2];
      if (o.skip?.(c)) continue;
      // the corners are covered by the gallery of the next edge: trim the first and last piece by the depth
      const x0 = j === 0 ? -len / 2 + d : -len / 2, x1 = j === k - 1 ? len / 2 - d : len / 2;
      if (x1 - x0 < 0.3) continue;
      const M = place(c[0], c[1], angleOf([-n[0], -n[1]]), o.y0);
      T.box(st, M, x0 - (j === 0 ? d : 0), -0.6, -d / 2, x1 + (j === k - 1 ? d : 0), 0.3, d / 2);
      T.inst('pillar', M, (x0 + x1) / 2, 0.3, d / 2 - 0.35, 0, 0.42, h - 0.9, 0.42, st);
      T.box(st, M, x0, h - 0.6, -d / 2, x1, h - 0.3, d / 2, true);
      T.box('concrete', M, x0 - (j === 0 ? d : 0), h - 0.3, -d / 2, x1 + (j === k - 1 ? d : 0), h, d / 2 + 0.35);
      T.box('lime', M, x0 - (j === 0 ? d : 0), h, d / 2 + 0.1, x1 + (j === k - 1 ? d : 0), h + 0.5, d / 2 + 0.35);
      T.box('templeRed', M, x0 - (j === 0 ? d : 0), h + 0.12, d / 2 + 0.35, x1 + (j === k - 1 ? d : 0), h + 0.3, d / 2 + 0.37);
      if (j % 2 === 0) T.box('lamp', M, -0.2, h - 0.72, d / 2 - 0.5, 0.2, h - 0.6, d / 2 - 0.1, true);
    }
  }
}

/** A small flat-roofed shrine facing +z of M: granite base, lime cella, dark door, cornice, a small domed top. */
export function smallShrine(T: Temple, M: THREE.Matrix4, o: { w: number; d: number; h: number; door: number; top?: MatName }) {
  const w = o.w / 2, d = o.d / 2, H = o.h;
  T.box('granite', M, -w - 0.15, -1.5, -d - 0.15, w + 0.15, 0.5, d + 0.15);
  T.box('lime', M, -w, 0.5, -d, w, H - 0.45, d);
  T.quad('darkGranite', M, [-o.door / 2, 0.5, d + 0.01], [o.door / 2, 0.5, d + 0.01], [o.door / 2, 0.5 + o.door * 1.7, d + 0.01], [-o.door / 2, 0.5 + o.door * 1.7, d + 0.01], [0, 0, 1]);
  T.frustum('stone', M, 0, 0, H - 0.45, H - 0.2, o.w, o.d, o.w + 0.5, o.d + 0.5, false, true);
  T.box('lime', M, -w - 0.25, H - 0.2, -d - 0.25, w + 0.25, H, d + 0.25);
  T.box('templeRed', M, -w - 0.27, H, -d - 0.27, w + 0.27, H + 0.12, d + 0.27);
  T.frustum(o.top ?? 'paintOrange', M, 0, 0, H + 0.12, H + 0.9, o.w * 0.6, o.d * 0.6, o.w * 0.25, o.d * 0.25, true);
  T.inst('kalasam', M, 0, H + 0.9, 0, 0, 0.35, 0.5, 0.35, 'gold');
  T.box('lamp', M, -0.2, 0.5 + o.door * 1.7 + 0.1, d, 0.2, 0.5 + o.door * 1.7 + 0.3, d + 0.15);
}

/** A deepastambha (lamp pillar): a slim granite column with lamp rings and a lit cup on top. */
export function lampPillar(T: Temple, M: THREE.Matrix4, h = 6) {
  T.box('granite', M, -0.55, -1.5, -0.55, 0.55, 0.5, 0.55);
  T.geo('granite', new THREE.CylinderGeometry(0.16, 0.22, h - 0.5, 8).translate(0, 0.5 + (h - 0.5) / 2, 0), M);
  for (let k = 1; k <= 3; k++) T.geo('bronze', new THREE.CylinderGeometry(0.42, 0.42, 0.08, 10).translate(0, 0.5 + (k * (h - 0.8)) / 4, 0), M);
  T.box('lamp', M, -0.22, h, -0.22, 0.22, h + 0.25, 0.22);
}

/** A floodlight mast: a steel post with a cross arm of four lamps facing `face`. */
export function lampMast(T: Temple, x: number, z: number, y: number, h: number, face: number) {
  T.soup.post('darkSteel', x, z, y - 0.5, y + h, 0.22, 0.1, 6);
  const M = place(x, z, face, y + h);
  T.box('darkSteel', M, -1.1, -0.1, -0.2, 1.1, 0.1, 0.2);
  for (const q of [-0.75, -0.25, 0.25, 0.75]) T.box('floodlight', M, q - 0.2, 0.1, -0.12, q + 0.2, 0.45, 0.22);
}
