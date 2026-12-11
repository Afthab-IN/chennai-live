// Campus parts for IT parks, SEZs and business campuses, built on _modern.ts (never edited here). Owned by the IT parks
// modeller; the later IT-park batches reuse it. Never loaded as a landmark.
//
// ONE CONTEXT
//   const C = new Campus(kit, lm, seed);   ...build...;   C.build(group);   return { group, notes, animate: C.animate };
//   C.M      the _modern context (C.M.G static triangles, C.M.I instanced units, C.M.fleet cars, C.M.rand, C.M.g(x, z))
//   C.grove  palms and shade trees on the ground (_planting Grove);  C.deck(y) a Grove whose trees stand on a deck at y
//   C.P      a _towers Parts bucket, for _planting's terrain-draped beds (bed(C.P, ...))
//
// STANDING ON THE GROUND
//   seat(M, ring)                       { y, lo }: y is the highest ground on the outline (so no facade is buried where the
//                                       terrain rises, as on a hump the terrain survey left under a big building), lo the
//                                       lowest (plinth walls run down to lo - 1.5). On flat sites both are the ground.
//   axes(ring)                          a footprint's own frame: centre, long-axis angle, extents u0..u1 (long) and v0..v1;
//                                       P(u, v) back to the model frame; cut(u0, u1, v0, v1) clips the ring to a box in it
//   suppressed(site, ring)              (from _busterminus) whether the tiles leave this footprint to the model
//
// BUILDINGS
//   office(C, ring, h, o)               any footprint at its measured height h (top of parapet) as a modern office block:
//                                       o.skin 'glass' | 'dark' | 'green' | 'punched' | 'bands' | a _modern Facade | per-edge
//                                       function; o.compose(e, y0, y1) to draw an edge's facade yourself (return true);
//                                       a glazed lobby storey; crown 'band' | 'pergola' | 'fins' | 'frame'; roof plant, solar
//                                       tables, lift core, aviation lights over 60 m. Returns { y0, roof, top }.
//   framedFace(C, e, y0, y1, glass, end, w)  glass on the middle of an edge between solid end bays w wide (a composer)
//   minor(C, ring, h, o)                a campus's small buildings by size: booths, one or two storey blocks, offices
//   podium(C, ring, y0, h, o)           a podium whose roof is a landscaped deck (lawn beds, paving, trees, glass balustrade)
//   coreTower(C, ring, y0, y1, o)       an expressed lift and stair core: a solid shaft with slit windows, above the roof
//   braces(C, e, u0, u1, y0, y1, o)     a framed panel of stacked X braces on a facade
//   spaceFrame(C, c, ang, L, W, y, o)   a glass roof on a diagonal steel lattice (atria, covered courts)
//   foodCourt(C, ring, o)               a glazed pavilion under a deep overhanging roof, with umbrellas and tables
//   booth(C, x, z, yaw, o)              a security booth
//
// LINKS AND GROUNDS
//   walkway(C, line, o)                 a covered walkway at ground level along a polyline
//   skybridge(C, a, b, y, o)            an enclosed glazed bridge between two buildings at floor level y
//   gatehouse(C, a, b, o)               an entrance across a driveway from kerb a to kerb b: a portal beam on two pylons (with
//                                       the name on it) or a canopy, booths and boom barriers
//   kerbs(C, line, w, o)                raised kerbs (and a planted median, street lamps) along a mapped campus road; the
//                                       road surface itself is the tiles' flat decal, never drawn here
//   roundabout(C, c, r, o)              a raised island with lawn and a fountain, palms, a flagpole or a sculpture
//   solarCarport(C, ring, o)            solar canopies on steel posts over surface parking, with cars beneath
//   court(C, ring, o)                   a landscaped court on the ground or on a deck: lawn beds, cross paths, hedge, trees
//   parkRows(C, ring, o)                cars in back-to-back rows with bay marks, each on the terrain (parkCars uses one level)
//   compoundWall(C, line, o)            the boundary wall with a railing, following the ground, with gaps for gates
//   latticeMast(C, x, z, y, h)          a three-legged telecom mast with antenna panels and a red light
//
// NAMES
//   nameSign(C, text, o)                the campus or building name in plain lit block letters (_modern.sign, no logos):
//                                       'wall' a monument wall at a gate, 'roof' letters on a steel frame on a roof (with a
//                                       smaller second line on a panel), 'facade' letters on a wall; gatehouse() puts a
//                                       name on its portal beam
//
// UTILITIES
//   compass(kit, lm) east and north unit vectors in the model frame;  facing(ring, dir) the edge facing a direction;
//   subEdgeOf(e, u0, u1) part of an edge;  along(line, s) a point along a polyline
//
// EXAMPLE
//   const C = new Campus(kit, lm, 7);
//   const site = kit.ringLocal(lm);
//   for (const f of kit.features(lm, ['building', 'footprint'])) {
//     if (!f.ring || !suppressed(site, f.ring)) continue;            // the tiles keep it: skip
//     office(C, f.ring, f.bh ?? 12, { skin: 'glass', crown: { kind: 'band', h: 1.5 } });
//   }
//   gatehouse(C, [10, 40], [26, 40], { text: 'TECH PARK', booth: 'median', barriers: 2 });
//   nameSign(C, 'TECH PARK', { kind: 'wall', at: [0, 52], n: [0, 1], h: 0.9 });
//   C.build(group);
//   return { group, notes, animate: C.animate };
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import {
  Modern, type Edge, type Facade, type MKey, type V2, type V3, PRESETS, aviationRoof, at, bboxOf, capHoles, centreOf, core,
  crossings, edgeAngle, edgeOf, facade, facades, inset, mass, parkCars, plant, ringArea, ringEdges, sign, solar, textWidth,
  wallsIn, warm,
} from './_modern';
import { Grove, bed, scatter } from './_planting';
import { Parts } from './_towers';
import { clipBox, inside } from './_airport';
import { suppressed } from './_busterminus';

export { suppressed };

// ================================================================================================== context

export class Campus {
  readonly M: Modern;
  readonly grove: Grove;
  readonly P: Parts;
  private decks = new Map<number, { grove: Grove; y: number }>();
  constructor(readonly kit: Kit, readonly lm: Landmark, seed = 11) {
    this.M = new Modern(kit, lm, seed);
    this.grove = new Grove(kit, lm, seed + 1);
    this.P = new Parts(kit);
  }
  /** ground height at a model-frame point, relative to lm.ground */
  g(x: number, z: number): number { return this.M.g(x, z); }
  /**
   * A Grove for trees standing on a deck at height y (a podium garden, a roof terrace). Grove plants on the terrain, so
   * these trees are built into a group lifted by y minus the ground under the deck (pass the deck's ground, gy).
   */
  deck(y: number, gy = 0): Grove {
    const key = Math.round((y - gy) * 10) / 10;
    let d = this.decks.get(key);
    if (!d) { d = { grove: new Grove(this.kit, this.lm, 300 + this.decks.size), y: key }; this.decks.set(key, d); }
    return d.grove;
  }
  /** flush everything into the group */
  build(group: THREE.Group) {
    this.M.build(group);
    this.grove.build(group);
    for (const d of this.decks.values()) {
      const sub = new THREE.Group();
      sub.name = 'deckTrees';
      sub.position.y = d.y;
      d.grove.build(sub);
      group.add(sub);
    }
    if (this.P.count()) this.P.build(group);
  }
  /** the night hook for warm glass (return it from build()) */
  get animate() { return this.M.animate; }
}

// ================================================================================================== ground and frames

/** Where a building on a footprint stands: y the highest ground along its outline (sampled every step m), lo the lowest. */
export function seat(M: Modern, ring: V2[], step = 8): { y: number; lo: number } {
  let lo = Infinity, hi = -Infinity;
  for (const e of ringEdges(ring, 0.05)) {
    const n = Math.max(1, Math.ceil(e.len / step));
    for (let k = 0; k <= n; k++) {
      const p = at(e, (e.len * k) / n);
      const y = M.g(p[0], p[1]);
      lo = Math.min(lo, y); hi = Math.max(hi, y);
    }
  }
  if (!isFinite(lo)) { const c = centreOf(ring); lo = hi = M.g(c[0], c[1]); }
  return { y: hi, lo };
}

export interface Axes {
  c: V2; ang: number; ca: number; sa: number;
  u0: number; u1: number; v0: number; v1: number;
  /** model frame from the footprint frame, and back */
  P(u: number, v: number): V2;
  U(p: V2): [number, number];
  /** the ring clipped to a box in the footprint frame (model-frame points; empty when nothing is left) */
  cut(u0: number, u1: number, v0: number, v1: number): V2[];
  /** a rectangle in the footprint frame, as a model-frame ring */
  box(u0: number, u1: number, v0: number, v1: number): V2[];
  /** the footprint's width across v at a given u (from the ring's crossings) */
  width(u: number): number;
}

/** A footprint's own frame: +u along its longest edge direction, v across; extents measured on the ring. */
export function axes(ring: V2[], ang = edgeAngle(ring)): Axes {
  const c = centreOf(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  const U = (p: V2): [number, number] => {
    const dx = p[0] - c[0], dz = p[1] - c[1];
    return [dx * ca + dz * sa, -dx * sa + dz * ca];
  };
  const P = (u: number, v: number): V2 => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  const local = ring.map(U);
  for (const [u, v] of local) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  return {
    c, ang, ca, sa, u0, u1, v0, v1, P, U,
    cut(a0, a1, b0, b1) {
      const r = clipBox(local, a0, a1, b0, b1);
      return r.length >= 3 ? r.map(([u, v]) => P(u, v)) : [];
    },
    box(a0, a1, b0, b1) { return [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)]; },
    width(u) {
      const xs = crossings(local, 0, u);
      return xs.length >= 2 ? xs[xs.length - 1] - xs[0] : 0;
    },
  };
}

// ================================================================================================== offices

export type Skin = 'glass' | 'dark' | 'green' | 'punched' | 'bands' | Facade | ((e: Edge, i: number) => Facade | null);

export interface CampusCrown {
  kind: 'band' | 'pergola' | 'fins' | 'frame';
  /** height above the parapet top */
  h: number;
  mat?: MKey;
  /** pergola and fins: post spacing and depth (fins) or the slat reach inwards (pergola) */
  spacing?: number; depth?: number;
  /** only on these edges (default all) */
  edges?: (e: Edge) => boolean;
}

export interface OfficeOpts {
  skin?: Skin;
  glass?: MKey; wall?: MKey; spandrel?: MKey; frame?: MKey;
  /** storey height, curtain-wall bay width, mullion spacing (0 none), lit share of cells at night */
  floor?: number; bay?: number; mullion?: number; share?: number;
  /** a glazed ground storey this tall (0 for none); its glass */
  lobby?: number; lobbyGlass?: MKey;
  /** base level (default seat().y) and wall bottom (default seat().lo - 1.5) */
  y0?: number; base?: number;
  parapet?: number; roof?: MKey; coping?: MKey;
  crown?: CampusCrown | null;
  /** rooftop plant density (0 none; default 0.25 on big roofs), solar share (0 none) */
  plant?: number; solar?: number;
  /** a lift core box on the roof (default on roofs over 900 m2), or its size */
  core?: boolean | { w: number; d: number; h: number; mat?: MKey };
  /** aviation lights (default when the top is over 60 m) */
  aviation?: boolean;
  /**
   * Draw an edge's facade yourself (between the lobby and the roof): return true when handled, and the skin is skipped
   * for that edge. framedFace() is a ready composer: glass between solid end bays.
   */
  compose?: (e: Edge, y0: number, y1: number) => boolean;
}

/** The facade spec of an office skin. */
export function skinOf(o: OfficeOpts): Facade | ((e: Edge, i: number) => Facade | null) {
  const s = o.skin ?? 'glass', share = o.share ?? 0.38;
  if (typeof s === 'function' || typeof s === 'object') return s;
  if (s === 'glass' || s === 'dark' || s === 'green') {
    const base = s === 'dark' ? PRESETS.darkGlass : s === 'green' ? PRESETS.greenGlass : PRESETS.glassOffice;
    const glass = o.glass ?? base.glass!;
    return { ...base, glass, lit: warm(glass.split('@')[0] as MatName), share, floor: o.floor ?? 3.9, bay: o.bay ?? 4.5,
      mullion: o.mullion ?? 1.5, frame: o.frame ?? base.frame, spandrel: o.spandrel ?? base.spandrel, wall: o.wall ?? base.wall };
  }
  if (s === 'punched') {
    const glass = o.glass ?? 'darkGlass';
    return { ...PRESETS.punchedOffice, wall: o.wall ?? 'cladding', glass, lit: warm(glass.split('@')[0] as MatName), share,
      floor: o.floor ?? 3.7, bay: o.bay ?? 3.2 };
  }
  // 'bands': continuous window strips between spandrel bands of the wall colour
  const glass = o.glass ?? 'glassBlue';
  return { kind: 'ribbon', wall: o.wall ?? 'cladding', spandrel: o.spandrel ?? o.wall ?? 'cladding', glass,
    lit: warm(glass.split('@')[0] as MatName), share, mode: 'office', floor: o.floor ?? 3.75, band: 1.35, bay: o.bay ?? 4.2 };
}

/**
 * Any footprint at its measured height h (the top of the parapet) as a modern office block. Returns the base level, the
 * roof level and the top of everything drawn.
 */
export function office(C: Campus, ring: V2[], h: number, o: OfficeOpts = {}): { y0: number; roof: number; top: number } {
  const M = C.M;
  if (ring.length < 3 || h < 2) return { y0: 0, roof: 0, top: 0 };
  const st = seat(M, ring), y0 = o.y0 ?? st.y, base = o.base ?? Math.min(y0, st.lo) - 1.5;
  const par = o.parapet ?? 1.2, roofY = y0 + h - par;
  const lobby = Math.min(o.lobby ?? 4.5, Math.max(0, (roofY - y0) * 0.35));
  const base0 = skinOf(o);
  const first = typeof base0 === 'function' ? null : base0;
  const spec = o.compose
    ? (e: Edge, i: number) => (o.compose!(e, y0 + lobby, roofY) ? null : typeof base0 === 'function' ? base0(e, i) : base0)
    : base0;
  mass(M, ring, y0, roofY, { facade: spec, facadeFrom: y0 + lobby, body: o.wall ?? first?.wall ?? 'cladding', parapet: par, base,
    roof: o.roof ?? 'concrete', coping: o.coping ?? 'steel' });
  if (lobby > 0.5) {
    const lg = o.lobbyGlass ?? 'darkGlass';
    facades(M, ring, y0, y0 + lobby, { kind: 'curtain', glass: lg, lit: warm('glass'), share: 0.8, mode: 'retail', floor: lobby,
      bay: 3.0, mullion: 1.5, frame: o.frame ?? 'steel', band: 0.35, spandrel: o.frame ?? 'steel', off: 0.08 });
  }
  let top = roofY + par;
  if (o.crown) top = Math.max(top, campusCrown(C, ring, roofY + par, o.crown));
  const A = ringArea(ring), c = centreOf(ring);
  const wantCore = o.core ?? A > 900;
  if (wantCore) {
    const k = typeof wantCore === 'object' ? wantCore : { w: Math.min(10, Math.sqrt(A) * 0.18 + 4), d: 6, h: 4.2 };
    core(M, c[0], c[1], k.w, k.d, roofY, k.h, { mat: (k as { mat?: MKey }).mat ?? 'concrete', yaw: -edgeAngle(ring) });
    top = Math.max(top, roofY + k.h);
  }
  const dens = o.plant ?? (A > 600 ? 0.25 : 0);
  if (dens > 0) plant(M, inset(ring, 3.5), roofY, { density: dens, avoid: [[c, 8]] });
  if (o.solar) solar(M, inset(ring, 3), roofY, { share: o.solar, margin: 1 });
  if (o.aviation ?? top > 60) aviationRoof(M, ring, top);
  return { y0, roof: roofY, top };
}

/** A crown above a roof parapet at y; returns the top height. */
export function campusCrown(C: Campus, ring: V2[], y: number, o: CampusCrown): number {
  const M = C.M, mat = o.mat ?? 'white';
  const es = ringEdges(ring, 1).filter((e) => !o.edges || o.edges(e));
  if (o.kind === 'band') {
    for (const e of es) {
      const a = at(e, 0, 0.12), b = at(e, e.len, 0.12);
      M.G.quad(mat, [a[0], y - 0.3, a[1]], [b[0], y - 0.3, b[1]], [b[0], y + o.h, b[1]], [a[0], y + o.h, a[1]], [e.n[0], 0, e.n[1]]);
      M.G.quad(mat, [a[0], y + o.h, a[1]], [b[0], y + o.h, b[1]], at3(e, e.len, -0.3, y + o.h), at3(e, 0, -0.3, y + o.h), [0, 1, 0]);
      M.G.quad(mat, at3(e, 0, -0.3, y), at3(e, e.len, -0.3, y), at3(e, e.len, -0.3, y + o.h), at3(e, 0, -0.3, y + o.h), [-e.n[0], 0, -e.n[1]]);
    }
    return y + o.h;
  }
  if (o.kind === 'fins') {
    const key = M.unit('fin', mat);
    for (const e of es) {
      const n = Math.max(1, Math.round(e.len / (o.spacing ?? 1.8)));
      for (let k = 0; k <= n; k++) { const p = at(e, (e.len * k) / n, 0.05); M.onWall(key, p[0], y - 2.0, p[1], e.n, 0.22, o.h + 2.0, o.depth ?? 0.6); }
    }
    return y + o.h;
  }
  if (o.kind === 'frame') {
    // a deep open frame: corner posts and a ring of beams at the top
    for (const e of es) {
      const a = at(e, 0, 0.3), b = at(e, e.len, 0.3);
      M.G.box(mat, a[0], y + o.h / 2, a[1], 0.7, o.h, 0.7);
      M.G.beam(mat, [a[0], y + o.h - 0.4, a[1]], [b[0], y + o.h - 0.4, b[1]], 0.7, 0.8);
    }
    return y + o.h;
  }
  // pergola: posts along the roof edge carrying a top beam, with slats reaching in over the roof terrace
  const post = M.unit('box', mat), sp = o.spacing ?? 4.5, reach = o.depth ?? 3.2;
  for (const e of es) {
    const n = Math.max(1, Math.round(e.len / sp));
    for (let k = 0; k <= n; k++) {
      const p = at(e, (e.len * k) / n, 0.15);
      M.put(post, p[0], y - 0.4, p[1], -Math.atan2(e.t[1], e.t[0]), 0.45, o.h + 0.4, 0.45);
      if (k < n) {
        // slats between the posts: three beams from the edge beam reaching inwards
        for (const s of [0.25, 0.5, 0.75]) {
          const q = at(e, (e.len * (k + s)) / n, 0.15), r = at(e, (e.len * (k + s)) / n, -reach);
          M.G.beam(mat, [q[0], y + o.h - 0.25, q[1]], [r[0], y + o.h - 0.25, r[1]], 0.18, 0.4);
        }
      }
    }
    const a = at(e, 0, 0.15), b = at(e, e.len, 0.15);
    M.G.beam(mat, [a[0], y + o.h - 0.1, a[1]], [b[0], y + o.h - 0.1, b[1]], 0.5, 0.7);
    // the inner beam the slats land on
    const ai = at(e, 0, -reach), bi = at(e, e.len, -reach);
    M.G.beam(mat, [ai[0], y + o.h - 0.25, ai[1]], [bi[0], y + o.h - 0.25, bi[1]], 0.3, 0.45);
  }
  return y + o.h;
}

function at3(e: Edge, u: number, off: number, y: number): V3 { const p = at(e, u, off); return [p[0], y, p[1]]; }

/** A podium whose roof is a landscaped deck: lawn beds, paving, trees on the deck, a glass balustrade at the edge. */
export interface PodiumOpts {
  facade?: Facade | ((e: Edge, i: number) => Facade | null) | null;
  body?: MKey; base?: number;
  /** deck finish, lawn share of the deck (0 to 1), trees per 100 m2 of lawn */
  deck?: MKey; lawn?: number; trees?: number; palms?: boolean;
  /** glass balustrade at the edge */
  rail?: boolean;
  /** skip the lawn and trees inside these rings (towers rising through the deck) */
  holes?: V2[][];
}

export function podium(C: Campus, ring: V2[], y0: number, h: number, o: PodiumOpts = {}): number {
  const M = C.M;
  if (ring.length < 3) return y0;
  const top = y0 + h;
  const st = seat(M, ring);
  mass(M, ring, y0, top, { facade: o.facade ?? null, body: o.body ?? 'cladding', parapet: 0.15, base: o.base ?? Math.min(y0, st.lo) - 1.5,
    roof: o.deck ?? 'concrete', coping: 'offwhite' });
  if (o.rail ?? true) {
    for (const e of ringEdges(ring, 0.5)) {
      const a = at(e, 0, -0.15), b = at(e, e.len, -0.15);
      M.G.quad('glass@0.25', [a[0], top + 0.15, a[1]], [b[0], top + 0.15, b[1]], [b[0], top + 1.25, b[1]], [a[0], top + 1.25, a[1]], [e.n[0], 0, e.n[1]], true);
      M.G.beam('steel', [a[0], top + 1.25, a[1]], [b[0], top + 1.25, b[1]], 0.08, 0.08);
    }
  }
  const share = o.lawn ?? 0.5;
  if (share > 0) {
    // lawn beds: the deck inset, cut into strips along its long axis, every other strip planted
    const ax = axes(inset(ring, 2.5));
    const n = Math.max(1, Math.round((ax.v1 - ax.v0) / 9));
    const dv = (ax.v1 - ax.v0) / n;
    const deckTrees = C.deck(top, M.g(ax.c[0], ax.c[1]));
    for (let k = 0; k < n; k++) {
      if ((k % 2 === 1) !== (share > 0.6 && k % 3 !== 2)) continue;
      const strip = ax.cut(ax.u0 + 2, ax.u1 - 2, ax.v0 + k * dv + 1.2, ax.v0 + (k + 1) * dv - 1.2);
      if (strip.length < 3) continue;
      if (o.holes?.some((hr) => inside(centreOf(strip), hr))) continue;
      M.G.prism('grass', strip, top, top + 0.45, 'grass');
      const spacing = 10 / Math.sqrt(Math.max(0.2, o.trees ?? 0.6));
      for (const p of scatter(strip, spacing)) {
        if (o.holes?.some((hr) => inside(p, hr))) continue;
        if (o.palms) deckTrees.palm(p[0], p[1], 6 + M.rand() * 2.5); else deckTrees.tree(p[0], p[1], 2.4 + M.rand() * 1.2);
      }
    }
  }
  return top;
}

/** An expressed lift and stair core: a solid shaft from y0 to y1 with slit windows up each face and a cap. */
export function coreTower(C: Campus, ring: V2[], y0: number, y1: number, o: { mat?: MKey; slit?: MKey; cap?: MKey; base?: number; floor?: number } = {}) {
  const M = C.M, mat = o.mat ?? 'cladding';
  const st = seat(M, ring);
  M.G.walls(mat, ring, o.base ?? st.lo - 1.5, y1);
  M.G.cap(o.cap ?? 'concrete', ring, y1, 1);
  M.G.walls(o.cap ?? 'darkConcrete', inset(ring, -0.12), y1 - 0.25, y1 + 0.35);
  M.G.cap(o.cap ?? 'darkConcrete', inset(ring, -0.12), y1 + 0.35, 1);
  const slit = o.slit ?? 'darkGlass', fh = o.floor ?? 3.8;
  for (const e of ringEdges(ring, 3)) {
    // a slit window per floor on the middle of each face (stair landings), lit at night on a share of floors
    for (let y = y0 + 1.2; y + 1.6 < y1 - 0.5; y += fh) {
      M.wallQuad(M.rand() < 0.4 ? warm(slit.split('@')[0] as MatName) : slit, e, e.len / 2 - 0.45, e.len / 2 + 0.45, y, y + 1.6, 0.05);
    }
  }
}

/**
 * A face of glass between solid end bays: the glass facade on the middle of the edge and the end facade (or plain wall
 * when null) on `end` metres at each end. Faces shorter than 3 x end get the end facade all along.
 */
export function framedFace(C: Campus, e: Edge, y0: number, y1: number, glass: Facade, endF: Facade | null, end = 6) {
  const M = C.M;
  if (e.len < end * 3) { if (endF) facade(M, e, y0, y1, endF); return; }
  facade(M, subEdgeOf(e, end, e.len - end), y0, y1, glass);
  if (endF) { facade(M, subEdgeOf(e, 0, end), y0, y1, endF); facade(M, subEdgeOf(e, e.len - end, e.len), y0, y1, endF); }
}

/** A sub-edge from u0 to u1 along an edge (same normal). */
export function subEdgeOf(e: Edge, u0: number, u1: number): Edge {
  return { a: at(e, u0), b: at(e, u1), len: Math.max(0, u1 - u0), t: e.t, n: e.n, i: e.i };
}

/** A framed panel of stacked X braces on a facade, from u0 to u1 along the edge and y0 to y1, off metres out. */
export function braces(C: Campus, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { n?: number; mat?: MKey; back?: MKey | null; off?: number; w?: number } = {}) {
  const M = C.M, mat = o.mat ?? 'white', off = o.off ?? 0.4, w = o.w ?? 0.55;
  const n = o.n ?? Math.max(1, Math.round((y1 - y0) / (u1 - u0)));
  if (o.back !== null) M.wallBox(o.back ?? 'cladding', e, u0, u1, y0, y1, off - 0.05);
  const P = (u: number, y: number): V3 => at3(e, u, off + 0.15, y);
  // the frame: two posts and a beam at every module line
  M.G.beam(mat, P(u0 + w / 2, y0), P(u0 + w / 2, y1), w, w);
  M.G.beam(mat, P(u1 - w / 2, y0), P(u1 - w / 2, y1), w, w);
  const dy = (y1 - y0) / n;
  for (let k = 0; k <= n; k++) M.G.beam(mat, P(u0, y0 + k * dy), P(u1, y0 + k * dy), w, w);
  for (let k = 0; k < n; k++) {
    const ya = y0 + k * dy, yb = ya + dy;
    M.G.beam(mat, P(u0 + w, ya + w * 0.6), P(u1 - w, yb - w * 0.6), w * 0.8, w * 0.8);
    M.G.beam(mat, P(u1 - w, ya + w * 0.6), P(u0 + w, yb - w * 0.6), w * 0.8, w * 0.8);
  }
}

/**
 * A glass roof on a diagonal steel lattice over a rectangle (centre c, long axis at angle ang, L long, W wide) at
 * height y, with an edge beam; the glass glows faintly at night (the atrium lit below).
 */
export function spaceFrame(C: Campus, c: V2, ang: number, L: number, W: number, y: number, o: { grid?: number; rise?: number; glass?: MKey; frame?: MKey } = {}) {
  const M = C.M, grid = o.grid ?? 3.2, rise = o.rise ?? 0, frame = o.frame ?? 'steel';
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u: number, v: number, dy = 0): V3 => [c[0] + u * ca - v * sa, y + rise * (1 - Math.abs(v) / (W / 2)) + dy, c[1] + u * sa + v * ca];
  const glass = o.glass ?? 'glass@0.3';
  // glass in two planes meeting at a ridge along the long axis (flat when rise is 0)
  M.G.quad(glass, P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, 0), P(-L / 2, 0), [0, 1, 0], true);
  M.G.quad(glass, P(-L / 2, 0), P(L / 2, 0), P(L / 2, W / 2), P(-L / 2, W / 2), [0, 1, 0], true);
  // the diagonal lattice: bars at +45 and -45 degrees, clipped to the rectangle
  const bar = (u0: number, v0: number, u1: number, v1: number) => M.G.beam(frame, P(u0, v0, 0.12), P(u1, v1, 0.12), 0.14, 0.22);
  const span = L + W;
  for (let s = -span / 2; s <= span / 2; s += grid) {
    for (const sg of [1, -1]) {
      // the line v = sg * (u - s): clip to |u| <= L/2, |v| <= W/2
      let ua = Math.max(-L / 2, s - W / 2), ub = Math.min(L / 2, s + W / 2);
      if (sg < 0) { ua = Math.max(-L / 2, s - W / 2); ub = Math.min(L / 2, s + W / 2); }
      if (ub - ua < 0.3) continue;
      bar(ua, sg * (ua - s), ub, sg * (ub - s));
    }
  }
  // edge beams
  for (const [a, b] of [[[-L / 2, -W / 2], [L / 2, -W / 2]], [[L / 2, -W / 2], [L / 2, W / 2]], [[L / 2, W / 2], [-L / 2, W / 2]], [[-L / 2, W / 2], [-L / 2, -W / 2]]] as [[number, number], [number, number]][]) {
    M.G.beam(frame, P(a[0], a[1], 0.1), P(b[0], b[1], 0.1), 0.45, 0.6);
  }
  if (rise > 0) M.G.beam(frame, P(-L / 2, 0, 0.1), P(L / 2, 0, 0.1), 0.35, 0.45);
}

/** A glazed pavilion under a deep overhanging roof (a food court or cafeteria), with umbrellas and tables outside. */
export function foodCourt(C: Campus, ring: V2[], o: { h?: number; storeys?: number; roof?: MKey; overhang?: number; glass?: MKey; tables?: number; y0?: number; wall?: MKey } = {}) {
  const M = C.M;
  if (ring.length < 3) return;
  const st = seat(M, ring), y0 = o.y0 ?? st.y, storeys = o.storeys ?? 1, fh = o.h ?? 5.2, top = y0 + fh * storeys;
  const glass = o.glass ?? 'glass';
  mass(M, ring, y0, top, { facade: { kind: 'curtain', glass, lit: warm(glass.split('@')[0] as MatName), share: 0.85, mode: 'retail', floor: fh, bay: 3.2,
    mullion: 1.6, frame: 'steel', band: 0.5, spandrel: o.wall ?? 'offwhite' }, body: o.wall ?? 'offwhite', parapet: 0.1, base: st.lo - 1.5,
    roof: 'concrete', noRoof: true });
  const ov = o.overhang ?? 2.6, roofRing = inset(ring, -ov), roofMat = o.roof ?? 'white';
  M.G.prism(roofMat, roofRing, top, top + 0.55, roofMat, 'offwhite');
  // slim columns under the overhang at the corners
  for (const e of ringEdges(roofRing, 2)) {
    const n = Math.max(1, Math.round(e.len / 9));
    for (let k = 0; k < n; k++) { const p = at(e, (e.len * k) / n + 0.6, -0.6); M.G.post('steel', p[0], p[1], M.g(p[0], p[1]) - 0.3, top, 0.14, 0.14, 6); }
  }
  // tables and umbrellas round the pavilion
  const nT = o.tables ?? Math.round(Math.sqrt(ringArea(ring)) * 0.6);
  const umb = M.custom('umbrella', 'paintOrange', () => {
    const g = new THREE.ConeGeometry(1.35, 0.55, 8, 1, true).translate(0, 2.35, 0);
    return g.toNonIndexed();
  });
  const pole = M.unit('cyl', 'steel'), table = M.unit('cyl', 'offwhite');
  const es = ringEdges(roofRing, 4);
  for (let i = 0; i < nT && es.length; i++) {
    const e = es[Math.floor(M.rand() * es.length)];
    const p = at(e, 1 + M.rand() * (e.len - 2), 2.2 + M.rand() * 4);
    if (inside(p, roofRing)) continue;
    const g = M.g(p[0], p[1]);
    M.put(umb, p[0], g, p[1], M.rand() * 6.3);
    M.put(pole, p[0], g, p[1], 0, 0.08, 2.4, 0.08);
    M.put(table, p[0], g, p[1], 0, 1.1, 0.75, 1.1);
  }
}

/** A security booth: a small cabin with a glazed band and an overhanging flat roof, turned by yaw. */
export function booth(C: Campus, x: number, z: number, yaw: number, o: { w?: number; d?: number; h?: number; wall?: MKey; roof?: MKey } = {}) {
  const M = C.M, w = o.w ?? 2.4, d = o.d ?? 2.4, h = o.h ?? 2.8, g = M.g(x, z), wall = o.wall ?? 'white';
  M.G.box(wall, x, g - 0.3 + 0.65, z, w, 1.3, d, yaw);
  M.G.box(warm('glass'), x, g + 1.0 + 0.6, z, w - 0.1, 1.2, d - 0.1, yaw);
  M.G.box(wall, x, g + 2.2 + (h - 2.2) / 2, z, w, h - 2.2, d, yaw);
  M.G.box(o.roof ?? 'roofBlue', x, g + h + 0.12, z, w + 0.9, 0.24, d + 0.9, yaw);
}

// ================================================================================================== links and grounds

export interface WalkwayOpts { w?: number; h?: number; roof?: MKey; post?: MKey; step?: number; lit?: boolean; y?: number }

/** A covered walkway along a polyline at ground level (or at deck level y): posts both sides and a slab roof. */
export function walkway(C: Campus, line: V2[], o: WalkwayOpts = {}) {
  const M = C.M, w = o.w ?? 3.0, h = o.h ?? 3.2, step = o.step ?? 6.0, roof = o.roof ?? 'white';
  const post = M.unit('box', o.post ?? 'steel'), lamp = M.unit('box', 'lamp', false);
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    const e = edgeOf(a, b);
    if (e.len < 0.5) continue;
    const ga = o.y ?? M.g(a[0], a[1]), gb = o.y ?? M.g(b[0], b[1]);
    const ext = i + 2 < line.length ? w / 2 : 0, pre = i > 0 ? w / 2 : 0;
    const A = at(e, -pre), B = at(e, e.len + ext);
    M.G.beam(roof, [A[0], ga + h + 0.15, A[1]], [B[0], gb + h + 0.15, B[1]], w + 0.6, 0.3);
    const n = Math.max(1, Math.round(e.len / step));
    for (let k = 0; k <= n; k++) {
      if (k === n && i + 2 < line.length) continue;
      const u = (e.len * k) / n, y = ga + (gb - ga) * (k / n);
      for (const s of [-1, 1]) {
        const p = at(e, u, s * (w / 2 - 0.15));
        M.put(post, p[0], y - 0.3, p[1], 0, 0.16, h + 0.3, 0.16);
      }
      if ((o.lit ?? true) && k < n) { const p = at(e, u + e.len / n / 2, 0); M.put(lamp, p[0], y + h - 0.12, p[1], -Math.atan2(e.t[1], e.t[0]), 0.9, 0.1, 0.35); }
    }
  }
}

/** An enclosed glazed bridge between two buildings: floor slab at y, glass sides h tall, a roof slab. */
export function skybridge(C: Campus, a: V2, b: V2, y: number, o: { w?: number; h?: number; glass?: MKey; frame?: MKey; slab?: MKey } = {}) {
  const M = C.M, w = o.w ?? 4.2, h = o.h ?? 3.4, slab = o.slab ?? 'cladding', frame = o.frame ?? 'steel';
  const e = edgeOf(a, b);
  if (e.len < 1) return;
  M.G.beam(slab, [a[0], y - 0.35, a[1]], [b[0], y - 0.35, b[1]], w + 0.3, 0.7);
  M.G.beam(slab, [a[0], y + h + 0.3, a[1]], [b[0], y + h + 0.3, b[1]], w + 0.3, 0.6);
  const glass = o.glass ?? 'glass';
  for (const s of [-1, 1]) {
    const p = at(e, 0, s * w / 2), q = at(e, e.len, s * w / 2);
    const n: V3 = [-e.t[1] * s, 0, e.t[0] * s];
    M.G.quad(M.rand() < 0.5 ? warm(glass.split('@')[0] as MatName) : glass, [p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + h, q[1]], [p[0], y + h, p[1]], n);
    const nm = Math.max(1, Math.round(e.len / 2.2));
    const fin = M.unit('fin', frame);
    for (let k = 0; k <= nm; k++) {
      const pp = at(e, (e.len * k) / nm, s * (w / 2 + 0.02));
      M.onWall(fin, pp[0], y, pp[1], [n[0], n[2]], 0.1, h, 0.12);
    }
  }
}

export interface GateOpts {
  /** 'portal': a beam on two pylons over the drive; 'canopy': a flat roof over the gate; 'none': booths and barriers only */
  kind?: 'portal' | 'canopy' | 'none';
  h?: number; mat?: MKey; beamH?: number; pylon?: number;
  /** the name on the beam (both faces when two) */
  text?: string; textMat?: MKey; textH?: number; two?: boolean;
  /** a security booth: on the median, or beside the left (a) or right (b) kerb */
  booth?: 'median' | 'left' | 'right' | null;
  /** boom barriers across the drive (0, 1 or 2 lanes) */
  barriers?: number;
}

/** An entrance across a driveway from kerb point a to kerb point b (the drive runs square to a-b). */
export function gatehouse(C: Campus, a: V2, b: V2, o: GateOpts = {}) {
  const M = C.M, kind = o.kind ?? 'portal', h = o.h ?? 7.0, mat = o.mat ?? 'white';
  const e = edgeOf(a, b), span = e.len;
  if (span < 1) return;
  const rot = Math.atan2(-e.t[1], e.t[0]);
  const mid = at(e, span / 2), gm = M.g(mid[0], mid[1]);
  const pw = o.pylon ?? 1.4;
  if (kind === 'portal') {
    for (const p of [a, b]) { const g = M.g(p[0], p[1]); M.G.box(mat, p[0], (g - 1.0 + gm + h) / 2, p[1], pw, gm + h - g + 1.0, pw, rot); }
    const bh = o.beamH ?? 1.6;
    M.G.box(mat, mid[0], gm + h - bh / 2, mid[1], span + pw, bh, 1.3, rot);
    if (o.text) {
      const th = o.textH ?? bh * 0.55;
      for (const s of o.two ? [1, -1] : [1]) {
        const n: V2 = [e.n[0] * s, e.n[1] * s];
        sign(M, o.text, { at: [mid[0] + n[0] * 0.65, mid[1] + n[1] * 0.65], y: gm + h - bh + (bh - th) / 2, n, h: th, mat: o.textMat ?? 'sign', maxW: span - pw - 0.6, depth: 0.12 });
      }
    }
  } else if (kind === 'canopy') {
    const d = 7;
    for (const s of [-1, 1]) for (const p of [a, b]) {
      const q: V2 = [p[0] + e.n[0] * s * (d / 2 - 0.5), p[1] + e.n[1] * s * (d / 2 - 0.5)];
      M.G.post('steel', q[0], q[1], M.g(q[0], q[1]) - 0.3, gm + h - 0.4, 0.2, 0.2, 8);
    }
    M.G.box(mat, mid[0], gm + h - 0.2, mid[1], span + 2, 0.5, d, rot);
    if (o.text) {
      const th = o.textH ?? 0.7;
      for (const s of o.two ? [1, -1] : [1]) {
        const n: V2 = [e.n[0] * s, e.n[1] * s];
        sign(M, o.text, { at: [mid[0] + n[0] * (d / 2 + 0.02), mid[1] + n[1] * (d / 2 + 0.02)], y: gm + h + 0.08, n, h: th, mat: o.textMat ?? 'sign', maxW: span, depth: 0.15 });
      }
    }
  }
  // booth and barriers
  if (o.booth) {
    const u = o.booth === 'median' ? span / 2 : o.booth === 'left' ? -2.0 : span + 2.0;
    const p = at(e, u, 0);
    booth(C, p[0], p[1], rot);
  }
  const nb = o.barriers ?? 2;
  if (nb > 0) {
    const lanes = nb === 1 ? [[0.3, span - 0.3]] : [[0.3, span / 2 - 1.4], [span / 2 + 1.4, span - 0.3]];
    for (const [u0, u1] of lanes) {
      const p = at(e, u0, 0), g = M.g(p[0], p[1]);
      M.G.box('darkSteel', p[0], g + 0.4, p[1], 0.35, 1.3, 0.35, rot);
      const L = u1 - u0 - 0.4, segs = 4;
      for (let k = 0; k < segs; k++) {
        const q = at(e, u0 + 0.2 + (L * (k + 0.5)) / segs, 0);
        M.G.box(k % 2 === 0 ? 'stripeRed' : 'white', q[0], g + 1.0, q[1], L / segs, 0.1, 0.1, rot);
      }
    }
  }
}

/** Raised kerbs along both sides of a road centreline w wide, an optional planted median and street lamps. */
export function kerbs(C: Campus, line: V2[], w: number, o: { median?: number; lamps?: number; closed?: boolean; mat?: MKey; sides?: boolean } = {}) {
  const M = C.M, mat = o.mat ?? 'concrete';
  const n = o.closed ? line.length : line.length - 1;
  const lampPost = M.unit('box', 'darkSteel'), lampHead = M.unit('box', 'lamp', false);
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length];
    const e = edgeOf(a, b);
    if (e.len < 0.5) continue;
    const ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    if (o.sides ?? true) {
      for (const s of [-1, 1]) {
        const p = at(e, 0, s * w / 2), q = at(e, e.len, s * w / 2);
        M.G.beam(mat, [p[0], ga + 0.03, p[1]], [q[0], gb + 0.03, q[1]], 0.3, 0.32);
      }
    }
    if (o.median) {
      const p = at(e, 0, 0), q = at(e, e.len, 0);
      M.G.beam('grass', [p[0], ga + 0.08, p[1]], [q[0], gb + 0.08, q[1]], o.median, 0.42);
      M.G.beam(mat, [p[0], ga + 0.0, p[1]], [q[0], gb + 0.0, q[1]], o.median + 0.3, 0.3);
    }
    if (o.lamps) {
      const k = Math.max(1, Math.floor(e.len / o.lamps));
      for (let j = 0; j < k; j++) {
        const u = (e.len * (j + 0.5)) / k, s = j % 2 === 0 ? 1 : -1;
        const p = o.median ? at(e, u, 0) : at(e, u, s * (w / 2 + 0.6));
        const y = ga + (gb - ga) * (u / e.len);
        M.put(lampPost, p[0], y - 0.3, p[1], 0, 0.16, 8.3, 0.16);
        M.put(lampHead, p[0], y + 7.9, p[1], -Math.atan2(e.t[1], e.t[0]) + Math.PI / 2, 1.6, 0.22, 0.5);
      }
    }
  }
}

/** A raised roundabout island of radius r: kerb, lawn and a centre feature. */
export function roundabout(C: Campus, c: V2, r: number, o: { feature?: 'fountain' | 'palms' | 'flag' | 'sculpture' | null; kerb?: MKey; palms?: number } = {}) {
  const M = C.M, g = M.g(c[0], c[1]);
  M.G.post(o.kerb ?? 'concrete', c[0], c[1], g - 0.6, g + 0.3, r, r, 28);
  M.G.post('grass', c[0], c[1], g + 0.3, g + 0.42, r - 0.35, r - 0.35, 28);
  const f = o.feature ?? 'fountain';
  if (f === 'fountain') {
    M.G.post('granite', c[0], c[1], g + 0.3, g + 1.0, r * 0.5, r * 0.52, 24);
    M.G.post('water', c[0], c[1], g + 1.0, g + 1.02, r * 0.45, r * 0.45, 24);
    M.G.post('granite', c[0], c[1], g + 1.0, g + 1.8, r * 0.12, r * 0.15, 12);
    M.G.post('white@0.5', c[0], c[1], g + 1.8, g + 3.2, 0.06, 0.18, 8);
  } else if (f === 'flag') {
    M.G.post('steel', c[0], c[1], g, g + 18, 0.14, 0.09, 8);
    M.G.box('paintOrange', c[0] + 1.1, g + 16.6, c[1], 2.2, 0.5, 0.04);
    M.G.box('white', c[0] + 1.1, g + 16.1, c[1], 2.2, 0.5, 0.04);
    M.G.box('busGreen', c[0] + 1.1, g + 15.6, c[1], 2.2, 0.5, 0.04);
  } else if (f === 'sculpture') {
    M.G.post('granite', c[0], c[1], g + 0.3, g + 1.4, r * 0.25, r * 0.3, 8);
    M.G.box('steel', c[0], g + 3.4, c[1], 0.7, 4.0, 0.7, 0.6);
  }
  const np = o.palms ?? (f === 'palms' ? 5 : 0);
  for (let k = 0; k < np; k++) {
    const t = (k / np) * Math.PI * 2;
    C.grove.palm(c[0] + Math.cos(t) * r * 0.6, c[1] + Math.sin(t) * r * 0.6);
  }
}

/** Solar canopies over the double rows of a surface car park (the same grid parkCars uses), with cars beneath. */
export function solarCarport(C: Campus, ring: V2[], o: { angle?: number; h?: number; cars?: number; panel?: MKey; post?: MKey } = {}) {
  const M = C.M;
  if (ring.length < 3) return;
  const ang = o.angle ?? edgeAngle(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  const c = centreOf(ring), b = bboxOf(ring), R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
  const h = o.h ?? 3.4, panel = o.panel ?? 'boxBlue', postK = M.unit('box', o.post ?? 'steel');
  const W = (u: number, v: number): V2 => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  parkCars(M, ring, 0, { share: o.cars ?? 0.7, marks: false, angle: ang });
  for (let v = -R; v <= R; v += 16) {
    // runs of u where the whole double row (v - 5 .. v + 5) lies inside the ring
    let run: number | null = null;
    for (let u = -R; u <= R + 2.5; u += 2.5) {
      const ok = u <= R && [-4.8, 0, 4.8].every((dv) => inside(W(u, v + dv), ring));
      if (ok && run === null) run = u;
      if ((!ok || u > R) && run !== null) {
        const u0 = run, u1 = u - 2.5;
        run = null;
        if (u1 - u0 < 5) continue;
        const A = W(u0 - 1.2, v), B = W(u1 + 1.2, v);
        const gA = M.g(A[0], A[1]), gB = M.g(B[0], B[1]);
        // the canopy: a slab 10.6 m deep, tilted (the v - side higher), on posts along its centre line
        const e = edgeOf(A, B);
        const corner = (uu: number, s: number, gy: number): V3 => { const p = at(e, uu, s * 5.3); return [p[0], gy + h + (s < 0 ? 0.9 : 0), p[1]]; };
        const L = e.len;
        M.G.quad(panel, corner(0, -1, gA), corner(L, -1, gB), corner(L, 1, gB), corner(0, 1, gA), [0, 1, 0]);
        M.G.quad('steel', corner(0, -1, gA - 0.2), corner(L, -1, gB - 0.2), corner(L, 1, gB - 0.2), corner(0, 1, gA - 0.2), [0, -1, 0]);
        M.G.beam('steel', [A[0], gA + h + 0.25, A[1]], [B[0], gB + h + 0.25, B[1]], 0.35, 0.5);
        const np = Math.max(1, Math.round(L / 8));
        for (let k = 0; k <= np; k++) {
          const p = at(e, (L * k) / np, 0), y = gA + (gB - gA) * (k / np);
          M.put(postK, p[0], y - 0.3, p[1], -ang, 0.3, h + 0.5, 0.3);
        }
      }
    }
  }
}

export interface CourtOpts {
  /** deck level (default: draped on the ground) */
  y?: number; gy?: number;
  lawn?: MKey; paving?: MKey;
  /** cross paths along the court's axes, their width */
  paths?: number;
  trees?: number; palms?: number; hedge?: boolean;
}

/** A landscaped court: lawn beds raised a little, cross paths, a hedge round the edge, palms and shade trees. */
export function court(C: Campus, ring: V2[], o: CourtOpts = {}) {
  const M = C.M;
  if (ring.length < 3) return;
  const lawn = o.lawn ?? 'grass', pw = o.paths ?? 3;
  const ax = axes(ring);
  const parts: V2[][] = [];
  if (pw > 0) {
    // four beds between two cross paths through the centre
    const um = 0, vm = 0;
    for (const [a0, a1] of [[ax.u0, um - pw / 2], [um + pw / 2, ax.u1]]) for (const [b0, b1] of [[ax.v0, vm - pw / 2], [vm + pw / 2, ax.v1]]) {
      const r = ax.cut(a0, a1, b0, b1);
      if (r.length >= 3) parts.push(inset(r, 0.6));
    }
  } else parts.push(inset(ring, 0.6));
  const trees = o.trees ?? 0.5, palms = o.palms ?? 0.3;
  const gv = o.y === undefined ? null : C.deck(o.y, o.gy ?? M.g(ax.c[0], ax.c[1]));
  for (const r of parts) {
    if (r.length < 3 || ringArea(r) < 6) continue;
    if (o.y === undefined) bed(C.P, lawn as MatName, C.kit, C.lm, r, 0.3);
    else M.G.prism(lawn, r, o.y, o.y + 0.4, lawn);
    if (o.hedge) {
      const outer = r, inner = inset(r, 0.8);
      const y0 = o.y ?? seat(M, r).lo, y1 = (o.y ?? seat(M, r).y) + 1.1;
      M.G.walls('green', outer, y0, y1);
      wallsIn(M, 'green', inner, y0, y1);
      capHoles(M, 'green', outer, [inner], y1);
    }
    const sp = 9 / Math.sqrt(Math.max(0.15, trees + palms));
    for (const p of scatter(inset(r, 1.5), sp)) {
      const usePalm = M.rand() < palms / Math.max(0.01, trees + palms);
      const G = gv ?? C.grove;
      if (usePalm) G.palm(p[0], p[1]); else G.tree(p[0], p[1], 2.6 + M.rand() * 1.6);
    }
  }
}

/** The boundary wall along a line (closed for a ring), with a railing on top, following the ground; gaps at gates. */
export function compoundWall(C: Campus, line: V2[], o: { h?: number; mat?: MKey; closed?: boolean; gaps?: [V2, number][]; rail?: boolean; step?: number } = {}) {
  const M = C.M, h = o.h ?? 1.6, mat = o.mat ?? 'offwhite', step = o.step ?? 6;
  const n = o.closed ? line.length : line.length - 1;
  const post = M.unit('box', 'darkSteel');
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length];
    const e = edgeOf(a, b);
    if (e.len < 0.3) continue;
    const k = Math.max(1, Math.ceil(e.len / step));
    for (let j = 0; j < k; j++) {
      const p = at(e, (e.len * j) / k), q = at(e, (e.len * (j + 1)) / k);
      const m: V2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (o.gaps?.some(([gp, r]) => Math.hypot(m[0] - gp[0], m[1] - gp[1]) < r)) continue;
      const gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
      M.G.beam(mat, [p[0], gp + h / 2 - 0.5, p[1]], [q[0], gq + h / 2 - 0.5, q[1]], 0.25, h + 1.0);
      M.G.beam('concrete', [p[0], gp + h + 0.04, p[1]], [q[0], gq + h + 0.04, q[1]], 0.36, 0.1);
      if (o.rail ?? true) {
        M.put(post, p[0], gp + h, p[1], 0, 0.08, 0.9, 0.08);
        M.G.beam('darkSteel', [p[0], gp + h + 0.85, p[1]], [q[0], gq + h + 0.85, q[1]], 0.06, 0.06);
      }
    }
  }
}

// ================================================================================================== names

export interface NameSignOpts {
  kind: 'wall' | 'roof' | 'facade';
  /** centre of the text line's base (on the ground for 'wall', on the roof for 'roof', on the wall for 'facade') */
  at: V2; n: V2;
  /** base level: ground ('wall', default M.g), roof ('roof'), letter base ('facade') */
  y?: number;
  /** cap height of the letters, letter material (lit copies glow at night) */
  h: number; mat?: MKey;
  /** the monument wall or roof frame material, and an optional backing panel behind the letters */
  wallMat?: MKey; panel?: MKey;
  /** letters on both faces (monument walls) */
  two?: boolean;
  /** a smaller second line under the first */
  sub?: string; subMat?: MKey; subH?: number;
  spacing?: number; maxW?: number;
}

/** The campus or building name in plain block letters (no logos). Returns the overall width and the top. */
export function nameSign(C: Campus, text: string, o: NameSignOpts): { w: number; top: number } {
  const M = C.M, mat = o.mat ?? 'sign';
  const W = Math.min(o.maxW ?? Infinity, textWidth(text, o.h, o.spacing ?? 1));
  const subH = o.sub ? o.subH ?? o.h * 0.5 : 0, gap = o.sub ? o.h * 0.35 : 0;
  const Wsub = o.sub ? textWidth(o.sub, subH) : 0;
  const width = Math.max(W, Wsub);
  const t: V2 = [o.n[1], -o.n[0]];
  if (o.kind === 'wall') {
    const g = o.y ?? M.g(o.at[0], o.at[1]);
    const wallW = width + 2.2, wallH = o.h + subH + gap + 1.5, d = 0.9;
    const rot = Math.atan2(-t[1], t[0]);
    M.G.box(o.wallMat ?? 'darkGranite', o.at[0] - o.n[0] * d / 2, g - 0.4 + (wallH + 0.4) / 2, o.at[1] - o.n[1] * d / 2, wallW, wallH + 0.4, d, rot);
    M.G.box('concrete', o.at[0] - o.n[0] * d / 2, g + 0.1, o.at[1] - o.n[1] * d / 2, wallW + 0.6, 0.5, d + 0.6, rot);
    for (const s of o.two ? [1, -1] : [1]) {
      const n: V2 = [o.n[0] * s, o.n[1] * s];
      const base: V2 = s > 0 ? o.at : [o.at[0] - o.n[0] * d, o.at[1] - o.n[1] * d];
      const yTop = g + 0.75 + subH + gap;
      sign(M, text, { at: base, y: yTop, n, h: o.h, mat, maxW: o.maxW, spacing: o.spacing, depth: 0.1 });
      if (o.sub) sign(M, o.sub, { at: base, y: g + 0.75, n, h: subH, mat: o.subMat ?? mat, depth: 0.08 });
    }
    return { w: wallW, top: g + wallH };
  }
  if (o.kind === 'roof') {
    const y = o.y ?? 0, legs = 1.2, H = o.h + subH + gap + 0.8;
    // a steel frame behind the letters: posts, rails and a few diagonals
    const back: V2 = [o.at[0] - o.n[0] * 0.45, o.at[1] - o.n[1] * 0.45];
    const L: V2 = [back[0] - t[0] * (width / 2 + 0.3), back[1] - t[1] * (width / 2 + 0.3)], R: V2 = [back[0] + t[0] * (width / 2 + 0.3), back[1] + t[1] * (width / 2 + 0.3)];
    const np = Math.max(2, Math.round(width / 3.5) + 1);
    for (let k = 0; k < np; k++) {
      const f = k / (np - 1), p: V2 = [L[0] + (R[0] - L[0]) * f, L[1] + (R[1] - L[1]) * f];
      M.G.beam(o.wallMat ?? 'darkSteel', [p[0], y, p[1]], [p[0], y + legs + H, p[1]], 0.18, 0.18);
      const pb: V2 = [p[0] - o.n[0] * 1.6, p[1] - o.n[1] * 1.6];
      M.G.beam(o.wallMat ?? 'darkSteel', [pb[0], y, pb[1]], [p[0], y + legs + H * 0.8, p[1]], 0.12, 0.12);
    }
    for (const yy of [y + legs, y + legs + H]) M.G.beam(o.wallMat ?? 'darkSteel', [L[0], yy, L[1]], [R[0], yy, R[1]], 0.16, 0.16);
    if (o.panel) M.wallBox(o.panel, edgeOf(L, R, [L[0] + o.n[0], L[1] + o.n[1]]), 0, width + 0.6, y + legs + 0.2, y + legs + subH + gap * 0.6 + 0.3, 0.2, 0.05);
    sign(M, text, { at: o.at, y: y + legs + 0.4 + subH + gap, n: o.n, h: o.h, mat, maxW: o.maxW, spacing: o.spacing, depth: 0.3 });
    if (o.sub) sign(M, o.sub, { at: [o.at[0] + o.n[0] * 0.1, o.at[1] + o.n[1] * 0.1], y: y + legs + 0.4, n: o.n, h: subH, mat: o.subMat ?? mat, depth: 0.2 });
    return { w: width, top: y + legs + H };
  }
  // facade letters
  const y = o.y ?? 0;
  sign(M, text, { at: o.at, y: y + subH + gap, n: o.n, h: o.h, mat, panel: o.panel, maxW: o.maxW, spacing: o.spacing });
  if (o.sub) sign(M, o.sub, { at: o.at, y, n: o.n, h: subH, mat: o.subMat ?? mat });
  return { w: width, top: y + subH + gap + o.h };
}

/**
 * Cars parked in back-to-back rows inside a ring, each standing on the terrain (parkCars puts them at one level), with
 * low bay markings. Rows run along angle (default the ring's longest edge); share is the share of bays taken.
 */
export function parkRows(C: Campus, ring: V2[], o: { angle?: number; share?: number; marks?: boolean; avoid?: V2[][] } = {}) {
  const M = C.M;
  if (ring.length < 3) return;
  const ang = o.angle ?? edgeAngle(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  const c = centreOf(ring), b = bboxOf(ring), R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
  const W = (u: number, v: number): V2 => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  const mark = o.marks ?? true ? M.unit('box', 'marking', false) : '';
  const cols = ['busWhite', 'busWhite', 'steel', 'steel', 'darkSteel', 'busRed', 'boxBlue', 'black', 'busWhite'] as MKey[];
  for (let v = -R; v <= R; v += 16) {
    for (const side of [-1, 1]) {
      const vv = v + side * 2.5;
      for (let u = -R; u <= R; u += 2.5) {
        const p = W(u, vv), pa = W(u, vv - 2.4), pb = W(u, vv + 2.4);
        if (!inside(p, ring) || !inside(pa, ring) || !inside(pb, ring)) continue;
        if (o.avoid?.some((r) => inside(p, r))) continue;
        const g = M.g(p[0], p[1]);
        if (mark) { const pm = W(u + 1.25, vv); M.put(mark, pm[0], M.g(pm[0], pm[1]) + 0.02, pm[1], -ang, 0.12, 0.03, 4.8); }
        if (M.rand() < (o.share ?? 0.6)) M.fleet.car('car', p[0], g, p[1], side * sa, -side * ca, cols[Math.floor(M.rand() * cols.length)]);
      }
    }
  }
}

/** A lattice telecom mast on a roof or the ground: a tapering three-legged frame, platforms and a red light on top. */
export function latticeMast(C: Campus, x: number, z: number, y: number, h: number, o: { mat?: MKey; w?: number } = {}) {
  const M = C.M, mat = o.mat ?? 'steel', w = o.w ?? 1.6;
  const leg = (k: number, f: number): V3 => {
    const t = (k / 3) * Math.PI * 2, r = (w / 2) * (1 - 0.6 * f);
    return [x + Math.cos(t) * r, y + h * f, z + Math.sin(t) * r];
  };
  const segs = Math.max(3, Math.round(h / 3));
  for (let k = 0; k < 3; k++) {
    M.G.beam(mat, leg(k, 0), leg(k, 1), 0.12, 0.12);
    for (let s = 0; s < segs; s++) {
      const f0 = s / segs, f1 = (s + 1) / segs;
      M.G.beam(mat, leg(k, f0), leg((k + 1) % 3, f1), 0.06, 0.06);
    }
  }
  for (const f of [0.55, 0.85]) M.G.post('darkSteel', x, z, y + h * f - 0.1, y + h * f + 0.1, (w / 2) * (1 - 0.6 * f) + 0.5, (w / 2) * (1 - 0.6 * f) + 0.5, 6);
  // antenna panels on the upper platform
  for (let k = 0; k < 3; k++) {
    const t = (k / 3) * Math.PI * 2 + 0.5, r = (w / 2) * 0.5 + 0.6;
    M.G.box('white', x + Math.cos(t) * r, y + h * 0.9, z + Math.sin(t) * r, 0.35, 1.6, 0.2, -t);
  }
  M.G.box('aviationRed', x, y + h + 0.25, z, 0.4, 0.4, 0.4);
}

// ================================================================================================== small utilities

/** A point along a polyline at distance s from its start. */
export function along(line: V2[], s: number): V2 {
  let d = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d + L >= s) { const t = L > 0 ? (s - d) / L : 0; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    d += L;
  }
  return line[line.length - 1];
}

/** The edge of a ring whose outward normal is closest to a direction (the facade facing a road, a compass side). */
export function facing(ring: V2[], dir: V2, minLen = 3): Edge | undefined {
  let best: Edge | undefined, bd = -Infinity;
  for (const e of ringEdges(ring, minLen)) {
    const d = e.n[0] * dir[0] + e.n[1] * dir[1] + e.len * 1e-4;
    if (d > bd) { bd = d; best = e; }
  }
  return best;
}

/** Unit vectors of the compass in the model frame: east and north. */
export function compass(kit: Kit, lm: Landmark): { east: V2; north: V2 } {
  const o = kit.toLocal(lm, lm.x, lm.z), e = kit.toLocal(lm, lm.x + 1, lm.z), n = kit.toLocal(lm, lm.x, lm.z - 1);
  return { east: [e[0] - o[0], e[1] - o[1]], north: [n[0] - o[0], n[1] - o[1]] };
}

/** A generic block on a satellite or OSM footprint, picked by size and height (for the minor buildings of a campus). */
export function minor(C: Campus, ring: V2[], h: number, o: { tall?: Skin; wall?: MKey } = {}) {
  const A = ringArea(ring);
  if (h < 5.5 && A < 120) { booth(C, centreOf(ring)[0], centreOf(ring)[1], -edgeAngle(ring), { w: Math.max(2, Math.sqrt(A) * 0.9), d: Math.max(2, Math.sqrt(A) * 0.9), h: Math.max(2.6, h) }); return; }
  if (h < 9) { office(C, ring, h, { skin: 'punched', wall: o.wall ?? 'offwhite', lobby: 0, plant: A > 400 ? 0.2 : 0, core: false, parapet: 0.9, floor: 3.4 }); return; }
  office(C, ring, h, { skin: o.tall ?? 'punched', wall: o.wall ?? 'offwhite', lobby: h > 14 ? 3.8 : 0, parapet: 1.0 });
}

export { type Edge, type Facade, type MKey, type V2, type V3 };
// re-export the _modern helpers models use with this kit, so a model can import from one place
export { at, edgeOf, inset, ringEdges, centreOf, ringArea, bboxOf, facade, facades, mass, sign, textWidth, warm, PRESETS, solar, plant, parkCars };
export { Modern };
