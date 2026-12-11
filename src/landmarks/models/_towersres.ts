// Construction-site and residential-tower parts for the tall residential towers (spr_city, baashyaam_enchanted,
// dinesh_vihar), built on _modern.ts and _campus.ts (never edited here). Never loaded as a landmark.
//
// CRANES AND FRAMES
//   towerCrane(M, base, y0, mast, o)    a hammerhead tower crane: lattice mast (chords and diagonals), slewing ring, cab,
//                                       lattice jib and counter-jib with ballast, tower head with pendant ties, trolley
//                                       and hook; red lights at the head and the jib tip; optional ties to a building
//   bareFrame(M, ring, y0, y1, o)       the unfinished floors of a concrete frame: slab edges every floor, perimeter
//                                       columns, the dark inside, safety nets on the top floors
//   nets(M, ring, y0, y1, o)            safety netting round the top of a tower under construction (two-sided)
//   climbScreen(M, ring, y0, h, o)      the dark self-climbing protection screen round the top floors of a core or tower
//
// PLANT AND VEHICLES
//   pilingRig(M, x, z, yaw, o)          a tracked rotary piling rig with its tall mast and kelly bar
//   crawlerCrane(M, x, z, yaw, o)       a tracked lattice-boom crane, the boom raised
//   batchingPlant(M, x, z, yaw, o)      a ready-mix plant: cement silos on legs, mixer tower, conveyor, aggregate bins
//   mixerTruck(M, x, z, yaw)            a transit mixer;   tipper(M, x, z, yaw)  a tipper truck
//   rebarYard(M, x, z, yaw, o)          stacked bundles of reinforcement on timber bearers
//
// APARTMENT FACES
//   homeFace(M, e, y0, y1, f)           an apartment facade on an edge with vertical window stacks, balcony stacks and
//                                       optional projecting fins, lit in the scattered 'home' pattern at night
//   aviationTop(M, ring, y)             red obstruction lights at the corners of a crown (towers over 60 m)
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import {
  type Edge, type MKey, type Modern, type V2, type V3, at, aviation, centreOf, facade, inset, ringEdges, warm,
} from './_modern';
import * as THREE from 'three';
import type { MatName } from '../kit';

// ================================================================================================== tower crane

export interface CraneOpts {
  /** jib length (out along yaw), counter-jib length, slew angle (radians, model frame: 0 = +x) */
  jib?: number; counter?: number; yaw?: number;
  /** paint of the steel, mast width */
  mat?: MKey; w?: number;
  /** a flat-top crane (no tower head and pendants) */
  flat?: boolean;
  /** tie the mast to a building face every `every` metres up to `upTo`, reaching `reach` metres along direction tieDir */
  tieDir?: V2; reach?: number; every?: number; upTo?: number;
  /** hook drop below the jib (m) and trolley position (share of the jib) */
  drop?: number; trolley?: number;
}

/**
 * A hammerhead tower crane standing at base (on a footing at y0), its mast `mast` metres tall. The jib points along
 * yaw. Lattice members are thin boxes; the mast's diagonals zig-zag on all four faces every 4 m.
 */
export function towerCrane(M: Modern, base: V2, y0: number, mast: number, o: CraneOpts = {}) {
  const mat = o.mat ?? 'paintYellow', w = o.w ?? 2.0, jib = o.jib ?? 50, cj = o.counter ?? 15, yaw = o.yaw ?? 0;
  const [bx, bz] = base, top = y0 + mast;
  const ca = Math.cos(yaw), sa = Math.sin(yaw);
  // footing
  M.G.box('concrete', bx, y0 - 0.4, bz, w + 3.5, 1.6, w + 3.5);
  // mast chords
  const h = w / 2;
  const corners: V2[] = [[-h, -h], [h, -h], [h, h], [-h, h]];
  for (const [u, v] of corners) M.G.box(mat, bx + u, y0 + mast / 2, bz + v, 0.22, mast, 0.22);
  // mast lacing: a zig-zag and a horizontal per 4 m panel on every face, as flat two-sided strips (4 triangles each)
  const panel = 4, n = Math.max(1, Math.round(mast / panel)), ph = mast / n;
  for (let k = 0; k < n; k++) {
    const ya = y0 + k * ph, yb = ya + ph;
    for (let f = 0; f < 4; f++) {
      const a = corners[f], b = corners[(f + 1) % 4];
      const fn: V3 = [(a[0] + b[0]) / w, 0, (a[1] + b[1]) / w];
      const flip = (k + f) % 2 === 0;
      const p = flip ? a : b, q = flip ? b : a;
      strip(M, mat, [bx + p[0], ya, bz + p[1]], [bx + q[0], yb, bz + q[1]], 0.12, fn);
      strip(M, mat, [bx + a[0], ya, bz + a[1]], [bx + b[0], ya, bz + b[1]], 0.12, fn);
    }
  }
  // slewing unit, cab on the jib side
  M.G.box('darkSteel', bx, top + 0.6, bz, w + 0.8, 1.2, w + 0.8, -yaw);
  const cab: V2 = [bx + ca * (w / 2 + 0.9) - sa * (w / 2 + 0.2), bz + sa * (w / 2 + 0.9) + ca * (w / 2 + 0.2)];
  M.G.box('white', cab[0], top + 1.9, cab[1], 2.0, 2.4, 1.8, -yaw);
  M.G.box('darkGlass', cab[0] + ca * 1.02, top + 2.1, cab[1] + sa * 1.02, 0.06, 1.6, 1.6, -yaw);
  const yj = top + 1.2;
  // jib: a triangular truss, two bottom chords and a top chord, diagonals every 3 m on both sides
  const P = (s: number, side: number, up: number): V3 => [bx + ca * s - sa * side, yj + up, bz + sa * s + ca * side];
  const jh = 1.8, jw = 0.9;
  for (const side of [-jw, jw]) M.G.beam(mat, P(-cj, side, 0), P(jib, side, 0), 0.16, 0.16);
  M.G.beam(mat, P(0, 0, jh), P(jib - 1, 0, jh * 0.55), 0.14, 0.14);
  const nj = Math.max(2, Math.round(jib / 3));
  for (let k = 0; k < nj; k++) {
    const s0 = (jib * k) / nj, s1 = (jib * (k + 1)) / nj;
    const hh = (s: number) => jh * (1 - 0.45 * (s / jib));
    for (const side of [-jw, jw]) strip(M, mat, P(k % 2 ? s0 : s1, side, 0), P(k % 2 ? s1 : s0, 0, hh(k % 2 ? s1 : s0)), 0.1, [-sa * side, 0.4, ca * side]);
  }
  // counter-jib: walkway deck, rails and the ballast blocks at its tail
  M.G.box('darkSteel', ...mid(P(-cj, 0, 0), P(0, 0, 0)), cj, 0.15, 2 * jw + 0.4, -yaw);
  const cw = P(-cj + 2.2, 0, -1.0);
  M.G.box('concrete', cw[0], cw[1], cw[2], 3.6, 2.4, 2.6, -yaw);
  M.G.box('darkSteel', ...P(-cj + 6.5, 0, 0.9), 1.4, 1.4, 1.2, -yaw);
  if (!o.flat) {
    // tower head (A-frame) and the pendant ties to the jib and counter-jib
    const apex: V3 = [bx, yj + 9.5, bz];
    for (const [u, v] of corners) M.G.beam(mat, [bx + u * 0.6, yj, bz + v * 0.6], apex, 0.16, 0.16);
    M.G.beam('steel', apex, P(jib * 0.62, 0, jh * 0.7), 0.06, 0.06);
    M.G.beam('steel', apex, P(jib * 0.3, 0, jh * 0.85), 0.06, 0.06);
    M.G.beam('steel', apex, P(-cj + 1, 0, 0.2), 0.06, 0.06);
    aviation(M, apex[0], apex[1], apex[2]);
  } else aviation(M, bx, yj + 2.2, bz);
  // trolley, hoist ropes and hook block
  const tr = (o.trolley ?? 0.55) * jib, drop = o.drop ?? Math.min(mast * 0.6, 18);
  const tp = P(tr, 0, -0.3);
  M.G.box('darkSteel', tp[0], tp[1], tp[2], 1.6, 0.5, 1.4, -yaw);
  M.G.beam('darkSteel', [tp[0], tp[1] - 0.2, tp[2]], [tp[0], tp[1] - drop, tp[2]], 0.05, 0.05);
  M.G.box('paintOrange', tp[0], tp[1] - drop - 0.5, tp[2], 0.7, 1.0, 0.5, -yaw);
  const tip = P(jib, 0, 0.3);
  aviation(M, tip[0], tip[1], tip[2]);
  // ties to the building
  if (o.tieDir && o.reach) {
    const every = o.every ?? 24, upTo = Math.min(o.upTo ?? mast - 10, mast - 8);
    for (let y = y0 + every; y <= y0 + upTo; y += every) {
      for (const s of [-1, 1]) {
        const a: V3 = [bx + o.tieDir[0] * h + -o.tieDir[1] * h * s, y, bz + o.tieDir[1] * h + o.tieDir[0] * h * s];
        const b: V3 = [bx + o.tieDir[0] * o.reach + -o.tieDir[1] * 2.5 * s, y, bz + o.tieDir[1] * o.reach + o.tieDir[0] * 2.5 * s];
        M.G.beam(mat, a, b, 0.25, 0.25);
      }
    }
  }
}

function mid(a: V3, b: V3): [number, number, number] { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }

/** A flat two-sided strip w wide from a to b, lying across the direction n (the face it belongs to): 4 triangles. */
export function strip(M: Modern, mat: MKey, a: V3, b: V3, w: number, n: V3) {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  // width direction: d x n, normalised
  let cx = d[1] * n[2] - d[2] * n[1], cy = d[2] * n[0] - d[0] * n[2], cz = d[0] * n[1] - d[1] * n[0];
  const l = Math.hypot(cx, cy, cz);
  if (l < 1e-6) return;
  cx *= w / 2 / l; cy *= w / 2 / l; cz *= w / 2 / l;
  M.G.quad(mat, [a[0] - cx, a[1] - cy, a[2] - cz], [a[0] + cx, a[1] + cy, a[2] + cz], [b[0] + cx, b[1] + cy, b[2] + cz], [b[0] - cx, b[1] - cy, b[2] - cz], n, true);
}

// ================================================================================================== unfinished frames

export interface FrameOpts {
  /** storey height, column spacing, slab and column materials, the dark inside */
  floor?: number; bay?: number; slab?: MKey; col?: MKey; inner?: MKey;
  /** how far the inside wall sits behind the slab edge */
  recess?: number;
  /** safety nets on the top n floors (0 none) and their material */
  netFloors?: number; net?: MKey;
  /** skip the roof slab (the frame continues above) */
  open?: boolean;
  /** a share of the bays already walled in (blockwork, plastered) per floor from the bottom, 0..1 */
  walled?: number; wallMat?: MKey;
}

/**
 * The unfinished floors of a concrete frame between y0 and y1: a dark recessed inside, slab edges at every floor,
 * perimeter columns, some bays of new blockwork, safety nets on the top floors.
 */
export function bareFrame(M: Modern, ring: V2[], y0: number, y1: number, o: FrameOpts = {}) {
  const fh = o.floor ?? 3.2, n = Math.max(1, Math.round((y1 - y0) / fh)), h = (y1 - y0) / n;
  const slab = o.slab ?? 'concrete', col = o.col ?? 'concrete', recess = o.recess ?? 1.2;
  const inner = inset(ring, recess);
  M.G.walls(o.inner ?? 'darkConcrete', inner, y0, y1);
  if (!o.open) M.G.cap(slab, ring, y1, 1);
  const colK = M.unit('box', col);
  const band = M.unit('proud', slab);
  for (const e of ringEdges(ring, 0.5)) {
    // slab edges: a band at every floor line, reaching from the recessed inside out to the outline
    const pm = at(e, e.len / 2, -recess);
    for (let i = 0; i <= n; i++) M.onWall(band, pm[0], y0 + i * h - 0.15, pm[1], e.n, e.len, 0.3, recess + 0.05);
    // columns at the bay spacing, set back a little from the slab edge
    const nb = Math.max(1, Math.round(e.len / (o.bay ?? 4.2)));
    for (let k = 0; k <= nb; k++) {
      const p = at(e, Math.min(e.len - 0.3, Math.max(0.3, (k * e.len) / nb)), -0.35);
      M.put(colK, p[0], y0, p[1], -Math.atan2(e.t[1], e.t[0]), 0.5, y1 - y0, 0.5);
    }
    // blockwork walls going in, from the bottom floors up
    const share = o.walled ?? 0;
    if (share > 0) {
      for (let i = 0; i < n; i++) {
        const frac = Math.max(0, share - i / n);
        if (frac <= 0) break;
        for (let k = 0; k < nb; k++) {
          if (M.rand() > Math.min(1, frac * 2.5)) continue;
          const u0 = (k * e.len) / nb + 0.3, u1 = ((k + 1) * e.len) / nb - 0.3;
          M.wallQuad(o.wallMat ?? 'stone', e, u0, u1, y0 + i * h + 0.15, y0 + (i + 1) * h - 0.15, -recess * 0.4);
        }
      }
    }
  }
  if ((o.netFloors ?? 0) > 0) nets(M, ring, Math.max(y0, y1 - (o.netFloors ?? 0) * h), y1 + 1.2, { mat: o.net });
}

/**
 * Safety netting round a ring from y0 to y1, standing off 0.8 m, both faces, in panels about 4 m wide; a share of the
 * panels (gaps) is left out where the nets have been taken down or not yet hung.
 */
export function nets(M: Modern, ring: V2[], y0: number, y1: number, o: { mat?: MKey; off?: number; gaps?: number } = {}) {
  const mat = o.mat ?? 'green', off = o.off ?? 0.8;
  for (const e of ringEdges(ring, 0.5)) {
    const k = Math.max(1, Math.round(e.len / 4));
    for (let j = 0; j < k; j++) {
      if (o.gaps && M.rand() < o.gaps) continue;
      const a = at(e, (e.len * j) / k - (j === 0 ? off * 0.6 : 0), off), b = at(e, (e.len * (j + 1)) / k + (j === k - 1 ? off * 0.6 : 0), off);
      M.G.quad(mat, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [e.n[0], 0, e.n[1]], true);
    }
    const a = at(e, -off * 0.6, off), b = at(e, e.len + off * 0.6, off);
    M.G.beam('darkSteel', [a[0], y1, a[1]], [b[0], y1, b[1]], 0.08, 0.08);
  }
}

/** A dark self-climbing protection screen round the top floors (h tall from y0), with a lit work band at night. */
export function climbScreen(M: Modern, ring: V2[], y0: number, h: number, o: { mat?: MKey; off?: number } = {}) {
  const off = o.off ?? 0.9, mat = o.mat ?? 'black';
  const r = inset(ring, -off);
  M.G.walls(mat, r, y0, y0 + h);
  M.G.walls(mat, ring, y0, y0 + h);
  for (const e of ringEdges(r, 2)) {
    const a = at(e, 0.3, 0.06), b = at(e, e.len - 0.3, 0.06);
    M.G.beam('paintYellow', [a[0], y0 + h - 0.6, a[1]], [b[0], y0 + h - 0.6, b[1]], 0.08, 0.5);
  }
}

// ================================================================================================== plant and vehicles

/** A tracked rotary piling rig: tracks, house, the tall mast with its kelly bar and rotary head, turned by yaw. */
export function pilingRig(M: Modern, x: number, z: number, yaw: number, o: { h?: number; mat?: MKey } = {}) {
  const g = M.g(x, z), H = o.h ?? 24, mat = o.mat ?? 'paintYellow';
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const W = (u: number, v: number): V2 => [x + u * c - v * s, z + u * s + v * c];
  for (const v of [-1.4, 1.4]) { const p = W(0, v); M.G.box('black', p[0], g + 0.5, p[1], 5.2, 1.0, 0.9, -yaw); }
  const hp = W(-0.6, 0);
  M.G.box(mat, hp[0], g + 1.9, hp[1], 4.2, 1.8, 2.8, -yaw);
  const cp = W(0.9, 1.0);
  M.G.box(mat, cp[0], g + 3.3, cp[1], 1.3, 1.6, 1.0, -yaw);
  M.G.box('darkGlass', cp[0] + c * 0.66, g + 3.4, cp[1] + s * 0.66, 0.05, 1.0, 0.85, -yaw);
  // mast in front of the house, its stay to the house
  const mp = W(2.4, 0);
  M.G.box(mat, mp[0], g + 1.2 + H / 2, mp[1], 0.7, H, 0.9, -yaw);
  M.G.beam(mat, [hp[0], g + 2.8, hp[1]], [mp[0], g + H * 0.45, mp[1]], 0.3, 0.3);
  // kelly bar and rotary drive
  const kp = W(3.0, 0);
  M.G.box('steel', kp[0], g + 2 + (H - 3) / 2, kp[1], 0.32, H - 3, 0.32, -yaw);
  M.G.box('darkSteel', kp[0], g + H * 0.42, kp[1], 1.1, 1.6, 1.1, -yaw);
  M.G.box('darkSteel', mp[0], g + 1.2 + H + 0.4, mp[1], 1.2, 0.8, 1.0, -yaw);
  aviation(M, mp[0], g + 1.2 + H + 0.8, mp[1]);
}

/** A tracked crawler crane with its lattice boom raised along yaw. */
export function crawlerCrane(M: Modern, x: number, z: number, yaw: number, o: { boom?: number; angle?: number; mat?: MKey } = {}) {
  const g = M.g(x, z), L = o.boom ?? 36, ang = o.angle ?? 1.05, mat = o.mat ?? 'paintYellow';
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const W = (u: number, v: number): V2 => [x + u * c - v * s, z + u * s + v * c];
  for (const v of [-2.2, 2.2]) { const p = W(0, v); M.G.box('black', p[0], g + 0.6, p[1], 7.5, 1.2, 1.1, -yaw); }
  const hp = W(-1.0, 0);
  M.G.box(mat, hp[0], g + 2.4, hp[1], 6.0, 2.4, 3.6, -yaw);
  const cw = W(-4.2, 0);
  M.G.box('darkSteel', cw[0], g + 2.4, cw[1], 1.2, 2.2, 3.4, -yaw);
  const cab = W(1.6, 1.8);
  M.G.box(mat, cab[0], g + 2.6, cab[1], 1.6, 2.0, 1.1, -yaw);
  // the boom: two chords and lacing, from the foot to the tip
  const foot = W(1.6, 0), du = Math.cos(ang) * L, dy = Math.sin(ang) * L;
  const tipP = W(1.6 + du, 0);
  for (const v of [-0.6, 0.6]) {
    const a = W(1.6, v), b = W(1.6 + du, v * 0.4);
    M.G.beam(mat, [a[0], g + 3.2, a[1]], [b[0], g + 3.2 + dy, b[1]], 0.18, 0.18);
  }
  const nl = Math.round(L / 3);
  for (let k = 0; k < nl; k++) {
    const f0 = k / nl, f1 = (k + 1) / nl, v = k % 2 ? 0.6 : -0.6;
    const a = W(1.6 + du * f0, v * (1 - 0.6 * f0)), b = W(1.6 + du * f1, -v * (1 - 0.6 * f1));
    M.G.beam(mat, [a[0], g + 3.2 + dy * f0, a[1]], [b[0], g + 3.2 + dy * f1, b[1]], 0.07, 0.07);
  }
  // gantry, pendants, hook
  const gp = W(-2.5, 0);
  M.G.beam(mat, [gp[0], g + 3.6, gp[1]], [gp[0], g + 9, gp[1]], 0.3, 0.3);
  M.G.beam('steel', [gp[0], g + 9, gp[1]], [tipP[0], g + 3.2 + dy, tipP[1]], 0.05, 0.05);
  M.G.beam('darkSteel', [tipP[0], g + 3.2 + dy, tipP[1]], [tipP[0], g + 3.2 + dy * 0.45, tipP[1]], 0.05, 0.05);
  M.G.box('paintOrange', tipP[0], g + 2.7 + dy * 0.45, tipP[1], 0.6, 0.9, 0.5);
  aviation(M, tipP[0], g + 3.3 + dy, tipP[1]);
  void foot;
}

/**
 * A ready-mix batching plant turned by yaw: three cement silos on legs, the mixer tower, an inclined conveyor down to
 * four aggregate bins.
 */
export function batchingPlant(M: Modern, x: number, z: number, yaw: number, o: { silo?: MKey; frame?: MKey } = {}) {
  const g = M.g(x, z), c = Math.cos(yaw), s = Math.sin(yaw);
  const W = (u: number, v: number): V2 => [x + u * c - v * s, z + u * s + v * c];
  const silo = o.silo ?? 'white', frame = o.frame ?? 'paintBlue';
  for (let k = 0; k < 3; k++) {
    const p = W(-4 + k * 4, 5);
    M.G.post(silo, p[0], p[1], g + 4.5, g + 16, 1.5, 1.5, 12);
    M.G.post(silo, p[0], p[1], g + 3.2, g + 4.5, 0.4, 1.5, 12);
    M.G.post(silo, p[0], p[1], g + 16, g + 16.8, 1.5, 0.6, 12);
    for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as [number, number][]) {
      const q = W(-4 + k * 4 + du, 5 + dv);
      M.G.box(frame, q[0], g + 2.2, q[1], 0.2, 4.6, 0.2, -yaw);
    }
  }
  const tp = W(0, 0);
  M.G.box(frame, tp[0], g + 5.5, tp[1], 5.0, 11.0, 4.5, -yaw);
  M.G.box('steel', tp[0], g + 11.4, tp[1], 5.4, 0.8, 4.9, -yaw);
  const a = W(2.2, 0), b = W(18, 0);
  M.G.beam('darkSteel', [a[0], g + 9, a[1]], [b[0], g + 2.2, b[1]], 1.2, 0.6);
  for (let k = 0; k < 4; k++) {
    const p = W(15 + k * 3.4, -4.5);
    M.G.box('concrete', p[0], g + 1.4, p[1], 3.2, 2.8, 4.0, -yaw);
    M.G.box(k % 2 ? 'sand' : 'stone', p[0], g + 2.9, p[1], 2.9, 0.6, 3.6, -yaw);
  }
}

/** A transit mixer truck turned by yaw (nose along +u). */
export function mixerTruck(M: Modern, x: number, z: number, yaw: number) {
  const g = M.g(x, z), c = Math.cos(yaw), s = Math.sin(yaw);
  const W = (u: number): V2 => [x + u * c, z + u * s];
  const cab = W(3.0), ch = W(0);
  M.G.box('black', ch[0], g + 0.6, ch[1], 8.0, 0.6, 2.2, -yaw);
  M.G.box('white', cab[0], g + 1.9, cab[1], 1.9, 2.0, 2.4, -yaw);
  M.G.box('darkGlass', cab[0] + c * 0.97, g + 2.3, cab[1] + s * 0.97, 0.05, 0.8, 2.0, -yaw);
  const d0 = W(-3.6), d1 = W(1.6);
  M.G.beam('paintOrange', [d0[0], g + 2.6, d0[1]], [d1[0], g + 2.1, d1[1]], 2.2, 2.0);
}

/** A tipper truck turned by yaw. */
export function tipper(M: Modern, x: number, z: number, yaw: number, o: { load?: MKey } = {}) {
  const g = M.g(x, z), c = Math.cos(yaw), s = Math.sin(yaw);
  const W = (u: number): V2 => [x + u * c, z + u * s];
  const cab = W(2.6), bed = W(-1.0);
  M.G.box('black', x, g + 0.6, z, 7.0, 0.6, 2.2, -yaw);
  M.G.box('paintBlue', cab[0], g + 1.8, cab[1], 1.7, 1.9, 2.4, -yaw);
  M.G.box('paintYellow', bed[0], g + 1.8, bed[1], 4.4, 1.5, 2.4, -yaw);
  if (o.load) M.G.box(o.load, bed[0], g + 2.6, bed[1], 4.0, 0.4, 2.0, -yaw);
}

/** Stacked reinforcement bundles on timber bearers, in a yard lx by lz turned by yaw. */
export function rebarYard(M: Modern, x: number, z: number, yaw: number, o: { lx?: number; lz?: number } = {}) {
  const g = M.g(x, z), lx = o.lx ?? 14, lz = o.lz ?? 8, c = Math.cos(yaw), s = Math.sin(yaw);
  const n = Math.max(2, Math.round(lz / 1.6));
  for (let k = 0; k < n; k++) {
    const v = -lz / 2 + (k + 0.5) * (lz / n);
    const p: V2 = [x - v * s, z + v * c];
    M.G.box('darkSteel', p[0], g + 0.35 + (k % 3) * 0.1, p[1], lx, 0.3 + (k % 3) * 0.2, 0.9, -yaw);
  }
  for (const u of [-lx / 2 + 1, 0, lx / 2 - 1]) {
    const p: V2 = [x + u * c, z + u * s];
    M.G.box('bronze', p[0], g + 0.1, p[1], 0.3, 0.2, lz, -yaw);
  }
}

// ================================================================================================== apartment faces

export interface HomeFace {
  /** wall, window glass (lit cells glow warm), storey height, window bay and window size */
  wall: MKey; glass?: MKey; floor: number; bay: number; win?: [number, number]; sill?: number;
  /** share of lit windows at night */
  share?: number;
  /** balcony stacks: share of bays, depth, slab and rail materials; every `every`th bay when set */
  balcony?: number; bdepth?: number; slab?: MKey; rail?: MKey; every?: number;
  /** projecting fins between bays: depth and material (0 none) */
  fin?: number; finMat?: MKey;
  /** plain margins at each end */
  margin?: number;
}

/**
 * An apartment facade on an edge: the _modern 'apartment' facade (windows, lit in the scattered 'home' pattern) with
 * balcony stacks of a cheaper unit (a slab with its top, front and soffit, and a front rail: 8 triangles) and optional
 * projecting fins between the window stacks.
 */
export function homeFace(M: Modern, e: Edge, y0: number, y1: number, f: HomeFace) {
  const glass = f.glass ?? 'darkGlass', m = f.margin ?? 0.8;
  facade(M, e, y0, y1, {
    kind: 'apartment', wall: f.wall, glass, lit: warm(glass.split('@')[0] as MatName), share: f.share ?? 0.4, mode: 'home', floor: f.floor,
    bay: f.bay, win: f.win ?? [1.5, 1.5], sillH: f.sill ?? 0.9, balcony: 0, margin: m,
  });
  const nb = Math.floor((e.len - 2 * m) / f.bay);
  if (nb < 1) return;
  const bw = (e.len - 2 * m) / nb;
  const share = f.balcony ?? 0.35;
  if (share > 0) {
    const slabK = M.custom('balcSlab', f.slab ?? f.wall, () => balconySlab());
    const railK = M.custom('balcRail', f.rail ?? 'glass', () => balconyRail());
    const n = Math.max(1, Math.round((y1 - y0) / f.floor)), fh = (y1 - y0) / n, d = f.bdepth ?? 1.4;
    for (let j = 0; j < nb; j++) {
      const on = f.every ? j % f.every === Math.floor(f.every / 2) : (j % 2 === 1 ? M.rand() < share * 1.6 : M.rand() < share * 0.4);
      if (!on) continue;
      const p = at(e, m + (j + 0.5) * bw, 0);
      for (let i = 1; i < n; i++) {
        M.onWall(slabK, p[0], y0 + i * fh - 0.05, p[1], e.n, bw * 0.92, 1, d);
        M.onWall(railK, p[0], y0 + i * fh - 0.05, p[1], e.n, bw * 0.92, 1, d);
      }
    }
  }
  if (f.fin && f.fin > 0 && nb >= 2) {
    const key = M.unit('fin', f.finMat ?? f.wall);
    for (let j = 0; j <= nb; j++) {
      const p = at(e, m + j * bw, 0.02);
      M.onWall(key, p[0], y0, p[1], e.n, 0.3, y1 - y0, f.fin);
    }
  }
}

/** balcony slab unit: x -0.5..0.5 along the wall, y 0..0.18, z 0..1 out (top, front, soffit) */
function balconySlab() {
  const p: number[] = [];
  const q = (a: V3, b: V3, c: V3, d: V3) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
  q([-0.5, 0.18, 1], [0.5, 0.18, 1], [0.5, 0.18, 0], [-0.5, 0.18, 0]);
  q([-0.5, 0, 1], [0.5, 0, 1], [0.5, 0.18, 1], [-0.5, 0.18, 1]);
  q([-0.5, 0, 0], [0.5, 0, 0], [0.5, 0, 1], [-0.5, 0, 1]);
  return geo(p);
}
/** balcony rail unit: a front panel from the slab top to 1.2 m, both faces */
function balconyRail() {
  const p: number[] = [];
  const q = (a: V3, b: V3, c: V3, d: V3) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
  q([-0.5, 0.18, 0.97], [0.5, 0.18, 0.97], [0.5, 1.2, 0.97], [-0.5, 1.2, 0.97]);
  q([0.5, 0.18, 0.97], [-0.5, 0.18, 0.97], [-0.5, 1.2, 0.97], [0.5, 1.2, 0.97]);
  return geo(p);
}
function geo(pos: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Red obstruction lights at the corners of a crown outline at height y (towers over 60 m), at most 6. */
export function aviationTop(M: Modern, ring: V2[], y: number, max = 6) {
  const es = ringEdges(ring, 2);
  let n = 0;
  const c = centreOf(ring);
  for (let i = 0; i < es.length && n < max; i++) {
    const a = es[i], b = es[(i + 1) % es.length];
    if (Math.abs(a.t[0] * b.t[1] - a.t[1] * b.t[0]) < 0.5) continue;
    const p = a.b, d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1;
    aviation(M, p[0] - ((p[0] - c[0]) / d) * 0.5, y, p[1] - ((p[1] - c[1]) / d) * 0.5);
    n++;
  }
}
