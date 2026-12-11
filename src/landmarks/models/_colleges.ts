// Shared parts for the second batch of college campuses (madras_christian_college, loyola_college, madras_medical_college,
// queen_marys_college, pachaiyappas_college, kalakshetra), built on _campus.ts, _modern.ts and _univ.ts (never edited
// here). Never loaded as a landmark.
//
// ROOFS OVER ANY FOOTPRINT
//   wings(ring, holes, ang)            the footprint cut into overlapping rectangles in its own frame (the wings of an I, T,
//                                      U or H plan, the arms round a court), so each wing can carry its own roof
//   tiledRoof(M, ring, y, o)           hipped (or gabled) tiled roofs over the wings of a footprint at eaves height y, with
//                                      overhang, fascia and soffit; wings that cross make the crossing hips of a real roof.
//                                      Returns the ridge height
//   hipRect(M, A, r, y, o)             one hipped or gabled roof over a rectangle of a footprint frame
//   pyramid(M, c, n, ang, r, y0, y1, m) an n-sided pyramid roof (octagonal kiosks, belfry caps, square pavilions)
//
// OLD BUILDINGS (the colonial and Indo-Saracenic blocks of the campuses)
//   oldBlock(C, ring, o)               a load-bearing block of one to four storeys on its footprint: plinth, walls, floor
//                                      bands, cornice, windows per bay (square-headed, round-arched or tall), verandahs of
//                                      square piers over a dark recess on chosen edges, and a tiled hipped roof or a flat
//                                      terrace behind a parapet; courts (OSM inner rings) get their own walls and windows
//   piers(M, e, u0, u1, y0, y1, o)     a row of square piers along an edge (instanced)
//
// GROUNDS
//   mastTrees(M, pts, o)               columnar mast trees (Polyalthia longifolia), instanced: the avenues of MCC and Loyola
//   banyan(M, c, y, o)                 a great banyan: several trunks, hanging aerial roots and a wide lumpy crown
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { MatName } from '../kit';
import { type Axes, type Campus, type Edge, type MKey, type V2, type V3, at, axes, inset, ringArea, ringEdges, seat, warm } from './_campus';
import { type Modern, capHoles, edgeAngle, wallsIn } from './_modern';
import { arches, rail } from './_univ';
import { inside } from './_airport';

// ================================================================================================== wings

export type Rect = [number, number, number, number];

/**
 * The footprint cut into rectangles in its own frame (u along ang, default its longest edge): every vertex coordinate
 * becomes a grid line (lines closer than snap merged), cells whose centre lies inside the ring (and outside the holes)
 * are kept, and the maximal rectangles of kept cells are picked, biggest first, until every cell is covered. Wings
 * overlap where they cross, as the arms of a real roof do.
 */
export function wings(ring: V2[], holes: V2[][] = [], ang?: number, snap = 0.9): { A: Axes; rects: Rect[] } {
  const A = axes(ring, ang ?? edgeAngle(ring));
  const loc = ring.map((p) => A.U(p) as V2);
  const hl = holes.filter((h) => h.length >= 3).map((h) => h.map((p) => A.U(p) as V2));
  const lines = (vals: number[]) => {
    const s = [...vals].sort((a, b) => a - b), out: number[][] = [];
    for (const v of s) { const g = out[out.length - 1]; if (g && v - g[g.length - 1] < snap) g.push(v); else out.push([v]); }
    return out.map((g, i) => (i === 0 ? g[0] : i === out.length - 1 ? g[g.length - 1] : g.reduce((a, b) => a + b, 0) / g.length));
  };
  const us = lines([...loc, ...hl.flat()].map((p) => p[0])), vs = lines([...loc, ...hl.flat()].map((p) => p[1]));
  const nu = us.length - 1, nv = vs.length - 1;
  if (nu < 1 || nv < 1) return { A, rects: [] };
  const ins: boolean[][] = [];
  for (let i = 0; i < nu; i++) {
    ins.push([]);
    for (let j = 0; j < nv; j++) {
      const p: V2 = [(us[i] + us[i + 1]) / 2, (vs[j] + vs[j + 1]) / 2];
      ins[i].push(inside(p, loc) && !hl.some((h) => inside(p, h)));
    }
  }
  const colIn = (i: number, j0: number, j1: number) => { for (let j = j0; j <= j1; j++) if (!ins[i][j]) return false; return true; };
  const rowIn = (j: number, i0: number, i1: number) => { for (let i = i0; i <= i1; i++) if (!ins[i][j]) return false; return true; };
  const cand = new Map<string, [number, number, number, number]>();
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    if (!ins[i][j]) continue;
    // grow along u first, then v; and v first, then u
    let i0 = i, i1 = i;
    while (i0 > 0 && ins[i0 - 1][j]) i0--;
    while (i1 < nu - 1 && ins[i1 + 1][j]) i1++;
    let j0 = j, j1 = j;
    while (j0 > 0 && rowIn(j0 - 1, i0, i1)) j0--;
    while (j1 < nv - 1 && rowIn(j1 + 1, i0, i1)) j1++;
    cand.set(`${i0},${i1},${j0},${j1}`, [i0, i1, j0, j1]);
    let b0 = j, b1 = j;
    while (b0 > 0 && ins[i][b0 - 1]) b0--;
    while (b1 < nv - 1 && ins[i][b1 + 1]) b1++;
    let a0 = i, a1 = i;
    while (a0 > 0 && colIn(a0 - 1, b0, b1)) a0--;
    while (a1 < nu - 1 && colIn(a1 + 1, b0, b1)) a1++;
    cand.set(`${a0},${a1},${b0},${b1}`, [a0, a1, b0, b1]);
  }
  const areaOf = (r: [number, number, number, number]) => (us[r[1] + 1] - us[r[0]]) * (vs[r[3] + 1] - vs[r[2]]);
  const list = [...cand.values()].sort((a, b) => areaOf(b) - areaOf(a));
  const cov = ins.map((r) => r.map(() => false));
  const rects: Rect[] = [];
  for (const r of list) {
    let fresh = 0;
    for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) if (!cov[i][j]) fresh++;
    if (!fresh) continue;
    for (let i = r[0]; i <= r[1]; i++) for (let j = r[2]; j <= r[3]; j++) cov[i][j] = true;
    rects.push([us[r[0]], us[r[1] + 1], vs[r[2]], vs[r[3] + 1]]);
    if (rects.length >= 24) break;
  }
  return { A, rects };
}

// ================================================================================================== roofs

export interface RoofOpts {
  /** tiles, overhang beyond the walls, pitch (rise per run), the ridge never above maxTop */
  mat?: MKey; over?: number; pitch?: number; maxTop?: number;
  /** gable ends instead of hips (the gable wall in gableMat), fascia and soffit materials (null for none) */
  gable?: boolean; gableMat?: MKey; fascia?: MKey | null; soffit?: MKey | null;
  /** skip wings narrower than this (they are drawn flat) */
  minW?: number;
}

/** One hipped (or gabled) roof over the rectangle r of frame A, eaves at y. Returns the ridge height. */
export function hipRect(M: Modern, A: Axes, r: Rect, y: number, o: RoofOpts = {}): number {
  const ov = o.over ?? 0.7, mat = o.mat ?? 'terracotta', pitch = o.pitch ?? 0.55;
  let [u0, u1, v0, v1] = r;
  u0 -= ov; u1 += ov; v0 -= ov; v1 += ov;
  const L = u1 - u0, W = v1 - v0;
  if (L < 0.5 || W < 0.5) return y;
  const alongU = L >= W, half = Math.min(L, W) / 2;
  let rise = half * pitch;
  if (o.maxTop !== undefined) rise = Math.max(0.3, Math.min(rise, o.maxTop - y));
  const P = (u: number, v: number, yy: number): V3 => { const q = A.P(u, v); return [q[0], yy, q[1]]; };
  const D = (du: number, dv: number, up: number): V3 => [du * A.ca - dv * A.sa, up, du * A.sa + dv * A.ca];
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, yr = y + rise;
  const c00 = P(u0, v0, y), c10 = P(u1, v0, y), c11 = P(u1, v1, y), c01 = P(u0, v1, y);
  if (alongU) {
    const ra = o.gable ? u0 : Math.min(um, u0 + half), rb = o.gable ? u1 : Math.max(um, u1 - half);
    const R0 = P(ra, vm, yr), R1 = P(rb, vm, yr);
    M.G.quad(mat, c00, c10, R1, R0, D(0, -1, 1.4));
    M.G.quad(mat, c01, c11, R1, R0, D(0, 1, 1.4));
    if (o.gable) {
      const g = o.gableMat ?? 'white';
      M.G.triF(g, P(u0 + ov, v0 + ov, y), P(u0 + ov, v1 - ov, y), P(u0 + ov, vm, yr - ov * pitch), D(-1, 0, 0));
      M.G.triF(g, P(u1 - ov, v0 + ov, y), P(u1 - ov, v1 - ov, y), P(u1 - ov, vm, yr - ov * pitch), D(1, 0, 0));
      // the verge: the end of the tiles, seen as a thin face
      M.G.triF(mat, c00, c01, R0, D(-1, 0, 0.05));
      M.G.triF(mat, c10, c11, R1, D(1, 0, 0.05));
    } else {
      M.G.triF(mat, c00, c01, R0, D(-1, 0, 1.4));
      M.G.triF(mat, c10, c11, R1, D(1, 0, 1.4));
    }
  } else {
    const ra = o.gable ? v0 : Math.min(vm, v0 + half), rb = o.gable ? v1 : Math.max(vm, v1 - half);
    const R0 = P(um, ra, yr), R1 = P(um, rb, yr);
    M.G.quad(mat, c00, c01, R1, R0, D(-1, 0, 1.4));
    M.G.quad(mat, c10, c11, R1, R0, D(1, 0, 1.4));
    if (o.gable) {
      const g = o.gableMat ?? 'white';
      M.G.triF(g, P(u0 + ov, v0 + ov, y), P(u1 - ov, v0 + ov, y), P(um, v0 + ov, yr - ov * pitch), D(0, -1, 0));
      M.G.triF(g, P(u0 + ov, v1 - ov, y), P(u1 - ov, v1 - ov, y), P(um, v1 - ov, yr - ov * pitch), D(0, 1, 0));
      M.G.triF(mat, c00, c10, R0, D(0, -1, 0.05));
      M.G.triF(mat, c01, c11, R1, D(0, 1, 0.05));
    } else {
      M.G.triF(mat, c00, c10, R0, D(0, -1, 1.4));
      M.G.triF(mat, c01, c11, R1, D(0, 1, 1.4));
    }
  }
  // fascia round the eaves and the soffit under the overhang
  if (o.fascia !== null) {
    const f = o.fascia ?? 'white', cs = [c00, c10, c11, c01];
    for (let i = 0; i < 4; i++) {
      const a = cs[i], b = cs[(i + 1) % 4];
      const n = [D(0, -1, 0), D(1, 0, 0), D(0, 1, 0), D(-1, 0, 0)][i];
      M.G.quad(f, [a[0], y - 0.28, a[2]], [b[0], y - 0.28, b[2]], [b[0], y + 0.02, b[2]], [a[0], y + 0.02, a[2]], n);
    }
  }
  if (o.soffit !== null) M.G.quad(o.soffit ?? 'darkConcrete', [c00[0], y - 0.28, c00[2]], [c10[0], y - 0.28, c10[2]], [c11[0], y - 0.28, c11[2]], [c01[0], y - 0.28, c01[2]], [0, -1, 0]);
  return yr;
}

/** Tiled hipped (or gabled) roofs over the wings of a footprint at eaves height y. Returns the highest ridge. */
export function tiledRoof(M: Modern, ring: V2[], y: number, o: RoofOpts & { holes?: V2[][]; ang?: number } = {}): number {
  const { A, rects } = wings(ring, o.holes ?? [], o.ang);
  let top = y;
  if (!rects.length) { M.G.cap(o.mat ?? 'terracotta', ring, y, 1); return y; }
  for (const r of rects) {
    if (Math.min(r[1] - r[0], r[3] - r[2]) < (o.minW ?? 1.2)) continue;
    top = Math.max(top, hipRect(M, A, r, y, o));
  }
  // a flat ceiling under the roofs so no gap shows where the wings meet
  capHoles(M, 'darkConcrete', ring, o.holes ?? [], y - 0.05);
  return top;
}

/** An n-sided pyramid roof round c (n = 4 square, 8 octagonal), corner radius r, from y0 to the apex at y1. */
export function pyramid(M: Modern, c: V2, n: number, ang: number, r: number, y0: number, y1: number, m: MKey, eave?: MKey) {
  const apex: V3 = [c[0], y1, c[1]];
  for (let k = 0; k < n; k++) {
    const a0 = ang + (k * 2 * Math.PI) / n, a1 = ang + ((k + 1) * 2 * Math.PI) / n, am = (a0 + a1) / 2;
    const p: V3 = [c[0] + Math.cos(a0) * r, y0, c[1] + Math.sin(a0) * r], q: V3 = [c[0] + Math.cos(a1) * r, y0, c[1] + Math.sin(a1) * r];
    M.G.triF(m, p, q, apex, [Math.cos(am), 0.8, Math.sin(am)]);
    if (eave) M.G.quad(eave, [p[0], y0 - 0.25, p[2]], [q[0], y0 - 0.25, q[2]], q, p, [Math.cos(am), 0, Math.sin(am)]);
  }
}

// ================================================================================================== old blocks

export interface OldOpts {
  /** wall, trim (bands, cornice, frames), plinth materials */
  wall: MKey; trim?: MKey; plinthMat?: MKey;
  /** storeys and storey height; plinth height above the ground */
  floors?: number; fh?: number; plinth?: number;
  /** overall top (a measured height): the ridge for tiled roofs, the parapet top for terraces */
  top?: number;
  /** 'hip' tiled hipped roofs over the wings, 'gable', 'flat' a terrace behind a parapet, 'none' */
  roof?: 'hip' | 'gable' | 'flat' | 'none';
  tile?: MKey; pitch?: number; over?: number; parapet?: number; parapetMat?: MKey;
  /** windows: square-headed, round-arched or tall (full-storey shutters), bay spacing, width and height */
  win?: 'rect' | 'arch' | 'tall'; bay?: number; ww?: number; wh?: number; lit?: number; glass?: MKey;
  /** window surrounds in the trim colour */
  frames?: boolean;
  /** edges carrying an open verandah: square piers in front of a dark recess, on every storey */
  verandah?: (e: Edge, court: boolean) => boolean;
  pier?: MKey;
  /** verandahs drawn as arcades: round (or pointed, point > 1) arches over a dark recess, balustrades on the upper floors */
  arcade?: boolean; point?: number;
  /** courts (OSM inner rings) */
  holes?: V2[][];
  y0?: number;
  /** a band of the trim colour at every floor, a deep cornice under the eaves */
  bands?: boolean; cornice?: boolean;
  /** skip windows along these stretches of an edge (doorways, porches) */
  skip?: (e: Edge, u: number) => boolean;
}

/** A row of square piers along an edge from u0 to u1 (every bay metres), standing from y0 to y1, off metres out. */
export function piers(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { bay?: number; w?: number; mat?: MKey; off?: number } = {}) {
  const key = M.unit('box', o.mat ?? 'white'), w = o.w ?? 0.45, bay = o.bay ?? 3.0, off = o.off ?? 0.3;
  const n = Math.max(1, Math.round((u1 - u0) / bay));
  for (let k = 0; k <= n; k++) {
    const p = at(e, u0 + ((u1 - u0) * k) / n, off);
    M.put(key, p[0], y0, p[1], -Math.atan2(e.t[1], e.t[0]), w, y1 - y0, w);
  }
}

const flipE = (e: Edge): Edge => ({ ...e, n: [-e.n[0], -e.n[1]] });

/** See OldOpts. Returns the base level, the eaves (or roof) level and the top of the roof. */
export function oldBlock(C: Campus, ring: V2[], o: OldOpts): { y0: number; eaves: number; top: number } {
  const M = C.M;
  const st = seat(M, ring, 10), y0 = o.y0 ?? st.y, base = Math.min(y0, st.lo) - 1.5;
  const holes = (o.holes ?? []).filter((h) => h.length >= 3 && ringArea(h) > 6);
  const floors = Math.max(1, o.floors ?? 2), plinth = o.plinth ?? 0.6;
  const roof = o.roof ?? 'hip', par = roof === 'flat' ? (o.parapet ?? 1.0) : 0;
  // storey height from the measured top where there is one
  let fh = o.fh ?? 4.2;
  if (o.top !== undefined && o.fh === undefined) {
    const A = ringArea(ring), w = Math.sqrt(A) * 0.45;
    const roofH = roof === 'hip' || roof === 'gable' ? Math.min(4.5, Math.max(1.6, w * 0.25)) : par;
    fh = Math.max(3.0, Math.min(6.0, (o.top - plinth - roofH) / floors));
  }
  const eaves = y0 + plinth + floors * fh;
  const trim = o.trim ?? 'white', wall = o.wall;
  M.G.walls(wall, ring, base, eaves + par);
  for (const h of holes) wallsIn(M, wall, h, base, eaves + par);
  const faces: { e: Edge; court: boolean }[] = [...ringEdges(ring, 0.5).map((e) => ({ e, court: false })),
    ...holes.flatMap((h) => ringEdges(h, 0.5).map((e) => ({ e: flipE(e), court: true })))];
  const glass = o.glass ?? 'darkGlass', litK = warm(glass.split('@')[0] as MatName);
  const lit = o.lit ?? 0.35, bay = o.bay ?? 3.2, kind = o.win ?? 'rect';
  for (const { e, court } of faces) {
    if (e.len < 1.2) continue;
    M.wallQuad(o.plinthMat ?? 'stone', e, 0, e.len, y0 - 1.5, y0 + plinth, 0.05);
    if (o.cornice ?? true) M.wallBox(trim, e, -0.25, e.len + 0.25, eaves - 0.35, eaves, 0.45);
    if (e.len < 2.6) continue;
    const ver = o.verandah?.(e, court) ?? false;
    for (let f = 0; f < floors; f++) {
      const ya = y0 + plinth + f * fh;
      if (f > 0 && (o.bands ?? true)) M.wallQuad(trim, e, 0, e.len, ya - 0.18, ya + 0.12, 0.08);
      if (ver && o.arcade) {
        // an arcade: arched openings onto a dark verandah, a balustrade across them on the upper floors
        arches(M, e, { bay: Math.max(2.6, bay), y: ya + 0.05, w: Math.max(1.6, Math.min(2.6, bay - 0.7)), h: fh - 0.6, point: o.point ?? 1, frame: trim, fw: 0.22,
          dark: 'darkConcrete', lit: lit * 0.6, litMat: warm('darkConcrete'), u0: 0.5, u1: e.len - 0.5, seg: 4, skip: o.skip ? (u) => o.skip!(e, u) : undefined });
        if (f > 0) rail(M, e, 0.6, e.len - 0.6, ya + 0.02, 0.9, { mat: trim, step: 0.36, off: 0.12 });
        continue;
      }
      if (ver) {
        // the verandah: a dark recess between square piers, a parapet rail on the upper floors
        M.wallQuad('darkConcrete', e, 0.4, e.len - 0.4, ya + 0.05, ya + fh - 0.45, 0.04);
        if (f > 0) M.wallQuad(trim, e, 0.4, e.len - 0.4, ya + 0.1, ya + 0.95, 0.32);
        continue;
      }
      if (kind === 'arch') {
        arches(M, e, { bay, y: ya + 0.8, w: o.ww ?? 1.3, h: o.wh ?? Math.min(2.8, fh - 1.3), frame: o.frames ?? true ? trim : undefined, fw: 0.2, lit, u0: 0.8, u1: e.len - 0.8, seg: 3,
          skip: o.skip ? (u) => o.skip!(e, u) : undefined, litMat: litK, dark: glass });
      } else {
        const ww = o.ww ?? (kind === 'tall' ? 1.1 : 1.3), wh = o.wh ?? (kind === 'tall' ? fh - 1.2 : Math.min(1.9, fh - 1.6));
        const n = Math.max(1, Math.round((e.len - 1.2) / bay));
        for (let k = 0; k < n; k++) {
          const u = 0.6 + ((e.len - 1.2) * (k + 0.5)) / n;
          if (o.skip?.(e, u)) continue;
          const yb = ya + (kind === 'tall' ? 0.3 : 0.95);
          if (o.frames ?? true) M.wallQuad(trim, e, u - ww / 2 - 0.15, u + ww / 2 + 0.15, yb - 0.15, yb + wh + 0.15, 0.04);
          M.wallQuad(M.rand() < lit ? litK : glass, e, u - ww / 2, u + ww / 2, yb, yb + wh, 0.06);
        }
      }
    }
    if (ver && !o.arcade) piers(M, e, 0.4, e.len - 0.4, y0 + plinth - 0.2, eaves - 0.3, { bay: Math.max(2.4, Math.min(3.6, bay)), w: 0.5, mat: o.pier ?? trim, off: 0.35 });
  }
  let top = eaves + par;
  if (roof === 'flat') {
    const inner = inset(ring, 0.35), ih = holes.map((h) => inset(h, -0.35));
    capHoles(M, 'concrete', inner, ih, eaves);
    wallsIn(M, wall, inner, eaves, eaves + par);
    for (const h of ih) M.G.walls(wall, h, eaves, eaves + par);
    capHoles(M, o.parapetMat ?? trim, ring, [inner], eaves + par);
    for (const h of holes) capHoles(M, o.parapetMat ?? trim, inset(h, -0.35), [h], eaves + par);
  } else if (roof === 'hip' || roof === 'gable') {
    top = tiledRoof(M, ring, eaves, { mat: o.tile ?? 'terracotta', over: o.over ?? 0.8, pitch: o.pitch ?? 0.55, holes, gable: roof === 'gable', gableMat: wall,
      maxTop: o.top !== undefined ? y0 + o.top + 0.5 : undefined });
  }
  return { y0, eaves, top };
}

// ================================================================================================== trees

/** Columnar mast trees (Polyalthia longifolia): a slim dark spire of foliage on a short trunk, instanced. */
export function mastTrees(M: Modern, pts: V2[], o: { h?: number; r?: number; jitter?: number } = {}) {
  const leaf = M.custom('mastLeaf', 'green', () => {
    const g = new THREE.ConeGeometry(1, 1, 7, 3).translate(0, 0.5, 0);
    // a slight belly, as the real trees have, widest a third of the way up
    const p = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + 0.35 * Math.sin(Math.PI * Math.min(1, y * 1.4)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
    return g.toNonIndexed();
  });
  const trunk = M.unit('cyl', 'weathered');
  const H = o.h ?? 14, R = o.r ?? 1.5, jit = o.jitter ?? 0.15;
  for (const [x, z] of pts) {
    const g = M.g(x, z), s = 1 + (M.rand() - 0.5) * 2 * jit;
    M.put(trunk, x, g - 0.3, z, 0, 0.35, 2.6, 0.35);
    M.put(leaf, x, g + 1.6, z, M.rand() * 6.3, R * s, (H - 1.6) * s, R * s);
  }
}

/**
 * A great banyan at c on the ground y: a cluster of trunks, prop roots that have reached the ground round it, hanging
 * aerial roots under the crown, and a wide low crown of lumpy masses (radius r), all instanced.
 */
export function banyan(M: Modern, c: V2, y: number, o: { r?: number; h?: number; trunks?: number; rand?: () => number } = {}) {
  const R = o.r ?? 18, H = o.h ?? 15, rand = o.rand ?? M.rand;
  const bark = M.unit('cyl', 'weathered');
  const crown = M.custom('banyanCrown', 'green', () => new THREE.IcosahedronGeometry(1, 1).toNonIndexed());
  const crown2 = M.custom('banyanCrown2', 'grass', () => new THREE.IcosahedronGeometry(1, 0).toNonIndexed());
  const root = M.custom('banyanRoot', 'darkGranite', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 4, 1, true).translate(0, 0.5, 0).toNonIndexed());
  // the main trunk cluster and the prop roots grown into trunks
  const nT = o.trunks ?? 9;
  M.put(bark, c[0], y - 0.4, c[1], 0, 2.6, H * 0.45, 2.6);
  for (let k = 0; k < nT; k++) {
    const a = (k / nT) * Math.PI * 2 + rand() * 0.6, d = R * (0.25 + rand() * 0.5);
    const p: V2 = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d], w = 0.5 + rand() * 0.7;
    M.put(bark, p[0], M.g(p[0], p[1]) - 0.3, p[1], 0, w, H * (0.38 + rand() * 0.12), w);
  }
  // limbs reaching out from the trunk to the prop roots
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + rand(), d = R * (0.55 + rand() * 0.25);
    M.G.beam('weathered', [c[0], y + H * 0.38, c[1]], [c[0] + Math.cos(a) * d, y + H * (0.44 + rand() * 0.1), c[1] + Math.sin(a) * d], 0.7, 0.6);
  }
  // hanging aerial roots, thin, from the crown towards the ground
  for (let k = 0; k < 26; k++) {
    const a = rand() * Math.PI * 2, d = R * Math.sqrt(rand()) * 0.85;
    const p: V2 = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d], g = M.g(p[0], p[1]);
    const len = H * (0.25 + rand() * 0.25);
    M.put(root, p[0], g + H * 0.48 - len, p[1], rand() * 3, 0.12, len, 0.12);
  }
  // the crown: a ring of big flattened masses round a high centre, darker below
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2 + rand() * 0.4, d = R * (0.35 + rand() * 0.45);
    const s = R * (0.32 + rand() * 0.14);
    M.put(k % 3 ? crown : crown2, c[0] + Math.cos(a) * d, y + H * (0.62 + rand() * 0.12), c[1] + Math.sin(a) * d, rand() * 6, s, s * 0.55, s);
  }
  M.put(crown, c[0], y + H * 0.78, c[1], 0, R * 0.55, R * 0.32, R * 0.55);
}

export { type V2, type V3, type Rect as WingRect };
