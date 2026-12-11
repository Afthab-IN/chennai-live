// Shared kit for modern buildings: malls, stores, IT parks, office and apartment towers. Never loaded as a landmark.
// Owned by the malls modeller; the T. Nagar stores, the IT parks and the towers reuse it.
//
// EVERYTHING GOES INTO ONE CONTEXT
//   const M = new Modern(kit, lm, seed);   ...build...;   M.build(group);
//   M.G      static triangles per material (Geo from _airport): a palette name, or 'name@k' for the floodlit copy
//            kit.lit(name, k) that keeps its day colour and glows softly in that colour at night
//   M.I      instanced unit parts (mullions, fins, louvres, balconies, plant, cars, lights): one draw call per unit
//   M.fleet  parked cars and autorickshaws (Fleet from _busterminus)
//   M.rand   seeded PRNG, so lit-window patterns and plant layouts are stable between reloads
//   M.g(x, z) the record's ground height (kit.groundAt), M.under(ring) the ground range under a ring
//   M.wallQuad(m, e, u0, u1, y0, y1, off) and M.wallBox(...) flat panels and proud boxes on a wall; M.onWall(key, ...)
//            places an instanced unit in a wall's frame (x along the wall, y up, z out)
//
// LIT GLASS AND NIGHT
//   warm(name) is glass in a palette colour by day that glows warm at night like a lit window ('windowLit' itself is
//   dark grey by day). The facades use it for their lit cells (litOf(glass) by default), so a curtain wall keeps one
//   glass colour by day and shows a lit pattern at night. Warm glass is driven by the model's animate hook:
//   RETURN animate: M.animate FROM build(), or the warm glass never lights. Everything else glows through the kit's
//   own night factor: 'name@k' floodlit copies (coloured LED lines, lit letters, washed facades) and the glowing
//   palette ('lamp', 'sign', 'aviationRed').
//
// RINGS AND EDGES
//   Rings are model-frame (x, z) outlines in any winding. ringEdges(ring) gives each edge with its unit tangent t and
//   OUTWARD normal n; at(e, u, off) is the point u metres along the edge, off metres out from the wall. rect(),
//   inset(ring, d), clip(ring, axis, value, keepAbove) and bboxOf() help to cut footprints into parts.
//
// FACADES  (one edge or a whole ring; every facade sits on the body wall that mass() draws)
//   facade(M, e, y0, y1, f)          one edge;   facades(M, ring, y0, y1, f | (e, i) => f | null)  every edge
//   Facade.kind:
//     'curtain'   glass cells per floor and bay (a share lit at night), spandrel bands, instanced mullions and transoms
//     'ribbon'    spandrel bands of wall with continuous window strips per floor
//     'punched'   window openings per floor and bay in a solid wall, optional sills
//     'apartment' punched windows with balconies (slab and railing) on a share of the bays
//     'shopfront' a glazed ground storey with pilasters, and a fascia of generic lit shop signs above it
//     'parking'   open deck floors: slab-edge bands, dark openings (dimly lit at night) and columns
//     'louvred'   plant rooms and car-park screens: horizontal louvres over a dark wall
//     'blank'     the body wall only, with an optional floor band
//   PRESETS.glassOffice, PRESETS.darkGlass, PRESETS.punchedOffice, PRESETS.apartment, PRESETS.retail,
//   PRESETS.mallGlass, PRESETS.parking, PRESETS.plant are ready-made Facade specs.
//
// MASSING
//   mass(M, ring, y0, y1, o)         body walls from below ground to the parapet, facades, roof, parapet and coping
//   roofParapet(M, ring, y, h, o)    a roof surface with a parapet (inner face and coping)
//   tower(M, ring, y0, y1, o)        mass + crown + lift core + plant + aviation lights over 60 m
//   setback(ring, d)                 inset a ring for the next tier;   crown(M, ring, y, o)  band, fins, frame or spire
//   fins(M, e, y0, y1, o) vertical fins;   louvres(M, e, y0, y1, o) horizontal louvres;   balconies(M, e, y0, y1, o)
//   core(M, x, z, w, d, y, h, o)     lift and stair core above the roof;   plant(M, ring, y, o)  rooftop plant
//   solar(M, ring, y, o)             rows of tilted panel tables (4 triangles per 8 m table);   tanks(M, pts, y)
//
// PARKING
//   parkingDeck(M, ring, y0, levels, fh, o)   open-deck car park with a roof deck, markings, cars and lamp posts
//   ramp(M, a, b, y0, y1, w, o)      a straight vehicle ramp with parapets;   helix(M, c, r, y0, y1, turns, o)
//   parkCars(M, ring, y, o)          cars parked in rows on a deck or a forecourt
//
// GLAZING, CANOPIES, TENSILE ROOFS
//   skylight(M, ring, y, o)          flat, pitched, pyramid or barrel glazed rooflight with its frame and kerb
//   vault(M, line, w, y, rise, o)    a barrel vault (glass or membrane) swept along a polyline, with ribs
//   drum(M, c, r, y0, y1, o)         a round glazed drum (rotunda, lantern, entrance tower) with mullions
//   canopy(M, e, u0, u1, y, depth, o) an entrance canopy off a facade: slab or glass, fascia, posts or tie rods
//   funnel(M, x, y, z, w, d, drop, ang, o)  an inverted tensile cone ("trumpet") canopy
//   membrane(M, outer, y, inner, yIn, o)    a ribbed tensile roof between an outer ring and a raised oculus ring
//
// SIGNS AND LIGHTS
//   sign(M, text, o)                 the building's own name in plain block letters (boxes, no textures), optional panel
//   textWidth(text, h)               width of a sign line;  GLYPHS covers A-Z, 0-9 and & - . ' /
//   signBand(M, e, u0, u1, y, h, o)  generic lit shop signs on a fascia (no readable text, no logos)
//   screen(M, e, u, y, w, h, o)      an LED screen in a frame;  ledLine(M, a, b, mat, w)  a lit strip
//   outline(M, ring, y, mat, w)      lit strips along a roof edge;  uplights(M, e, u0, u1, y, step)  facade uplights
//   aviation(M, x, y, z)             a red obstruction light;   aviationRoof(M, ring, y)  at the corners of a roof
//   helipad(M, cx, y, cz, r)         a raised pad with the H in block letters and edge lights
//
// GENERIC BUILDINGS  (for every plain building on an "inside" site)
//   block(M, ring, h, type, o)       any footprint at its measured height with a facade type:
//     'glassOffice' | 'darkGlass' | 'punchedOffice' | 'apartment' | 'retail' | 'parking' | 'plant' | 'house' | 'shed'
//
// EXAMPLE
//   const M = new Modern(kit, lm, 3);
//   for (const f of kit.features(lm, 'building')) if (f.ring) block(M, f.ring, f.bh ?? 12, 'glassOffice');
//   mass(M, podium, 0, 22, { facade: PRESETS.mallGlass, roof: 'concrete', parapet: 1.2 });
//   const e = ringEdges(podium).sort((a, b) => b.len - a.len)[0];            // the longest face
//   sign(M, 'EXPRESS AVENUE', { at: at(e, e.len / 2, 0.3), y: 18, n: e.n, h: 1.4, mat: 'red@0.9' });
//   M.build(group);
//   return { group, animate: M.animate, notes: '...' };
//
// Used by: express_avenue, vr_chennai, nexus_vijaya_mall, phoenix_marketcity (worked examples of every part).
//
// Units are metres, +y up, the model frame of kit.ts. Heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { Geo, Inst, type MKey, type V2, type V3, area, bbox, clipHalf, inside, rng, triangulate } from './_airport';
import { Fleet, CAR_COLOURS } from './_busterminus';
import { insetRing } from './_memorial';

export type { MKey, V2, V3 };

// ================================================================================================== geometry basics

export interface Edge {
  a: V2; b: V2; len: number;
  /** unit tangent a -> b, and the unit normal pointing out of the ring */
  t: V2; n: V2;
  /** index of the edge in its ring */
  i: number;
}

/** The edges of a ring with outward normals (any winding); edges shorter than minLen are skipped. */
export function ringEdges(ring: V2[], minLen = 0.05): Edge[] {
  const s = Math.sign(area(ring)) || 1;
  const out: Edge[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < minLen) continue;
    const t: V2 = [dx / len, dz / len];
    const n: V2 = s > 0 ? [t[1], -t[0]] : [-t[1], t[0]];
    out.push({ a, b, len, t, n, i });
  }
  return out;
}

/** The point u metres along an edge, off metres out from its wall. */
export function at(e: Edge, u: number, off = 0): V2 {
  return [e.a[0] + e.t[0] * u + e.n[0] * off, e.a[1] + e.t[1] * u + e.n[1] * off];
}

/** A sub-edge from u0 to u1 along an edge. */
export function subEdge(e: Edge, u0: number, u1: number): Edge {
  const a = at(e, u0), b = at(e, u1);
  return { a, b, len: Math.max(0, u1 - u0), t: e.t, n: e.n, i: e.i };
}

/** An edge from two points with an explicit outward normal side: the normal is turned towards `towards` if given. */
export function edgeOf(a: V2, b: V2, towards?: V2): Edge {
  const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
  const t: V2 = [dx / len, dz / len];
  let n: V2 = [t[1], -t[0]];
  if (towards) {
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    if ((towards[0] - mx) * n[0] + (towards[1] - mz) * n[1] < 0) n = [-n[0], -n[1]];
  }
  return { a, b, len, t, n, i: 0 };
}

export function rect(x0: number, z0: number, x1: number, z1: number): V2[] {
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
}

/** Inset a ring by d metres (negative grows it). Good for gentle outlines and small d on notched ones. */
export function inset(ring: V2[], d: number): V2[] { return insetRing(ring, d); }
/** The ring of the next tier of a tower, d metres in from this one. */
export const setback = inset;

/** Keep the part of a ring on one side of x = value (axis 0) or z = value (axis 1). */
export function clip(ring: V2[], axis: 0 | 1, value: number, keepAbove: boolean): V2[] {
  const r = clipHalf(ring, axis, value, keepAbove);
  return r.length >= 3 ? r : [];
}

export function bboxOf(ring: V2[]) { return bbox(ring); }

/** Area-weighted centroid. */
export function centreOf(r: V2[]): V2 {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], k = p[0] * q[1] - q[0] * p[1];
    a += k; cx += (p[0] + q[0]) * k; cz += (p[1] + q[1]) * k;
  }
  if (Math.abs(a) < 1e-6) { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; }
  return [cx / (3 * a), cz / (3 * a)];
}

export function ringArea(r: V2[]): number { return Math.abs(area(r)); }
export { inside };

/** An ellipse (or circle) outline of n points. */
export function ellipse(c: V2, rx: number, rz: number, n = 24, rot = 0): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = Math.cos(t) * rx, z = Math.sin(t) * rz;
    out.push([c[0] + x * Math.cos(rot) - z * Math.sin(rot), c[1] + x * Math.sin(rot) + z * Math.cos(rot)]);
  }
  return out;
}

// ================================================================================================== unit parts

function geoFrom(pos: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** push a quad (a b c d counter-clockwise seen from outside) as two triangles */
function pq(p: number[], a: V3, b: V3, c: V3, d: V3) { p.push(...a, ...b, ...c, ...a, ...c, ...d); }

/** A vertical fin or mullion: x -0.5..0.5, y 0..1, z 0..1 (out of the wall); front and both sides (6 triangles). */
function finGeo(): THREE.BufferGeometry {
  const p: number[] = [];
  pq(p, [-0.5, 0, 1], [0.5, 0, 1], [0.5, 1, 1], [-0.5, 1, 1]);
  pq(p, [0.5, 0, 1], [0.5, 0, 0], [0.5, 1, 0], [0.5, 1, 1]);
  pq(p, [-0.5, 0, 0], [-0.5, 0, 1], [-0.5, 1, 1], [-0.5, 1, 0]);
  return geoFrom(p);
}
/** A horizontal bar (transom, louvre, sill): x -0.5..0.5 along the wall, y -0.5..0.5, z 0..1; front, top, bottom. */
function barGeo(): THREE.BufferGeometry {
  const p: number[] = [];
  pq(p, [-0.5, -0.5, 1], [0.5, -0.5, 1], [0.5, 0.5, 1], [-0.5, 0.5, 1]);
  pq(p, [-0.5, 0.5, 1], [0.5, 0.5, 1], [0.5, 0.5, 0], [-0.5, 0.5, 0]);
  pq(p, [-0.5, -0.5, 0], [0.5, -0.5, 0], [0.5, -0.5, 1], [-0.5, -0.5, 1]);
  return geoFrom(p);
}
/** A closed box x -0.5..0.5, y 0..1, z -0.5..0.5 (12 triangles). */
function boxGeo(): THREE.BufferGeometry {
  return new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0).toNonIndexed();
}
/** A box standing out of a wall: x -0.5..0.5, y 0..1, z 0..1; every face but the back (10 triangles). */
function proudGeo(): THREE.BufferGeometry {
  const p: number[] = [];
  pq(p, [-0.5, 0, 1], [0.5, 0, 1], [0.5, 1, 1], [-0.5, 1, 1]);
  pq(p, [0.5, 0, 1], [0.5, 0, 0], [0.5, 1, 0], [0.5, 1, 1]);
  pq(p, [-0.5, 0, 0], [-0.5, 0, 1], [-0.5, 1, 1], [-0.5, 1, 0]);
  pq(p, [-0.5, 1, 1], [0.5, 1, 1], [0.5, 1, 0], [-0.5, 1, 0]);
  pq(p, [-0.5, 0, 0], [0.5, 0, 0], [0.5, 0, 1], [-0.5, 0, 1]);
  return geoFrom(p);
}
/** A vertical cylinder of radius 0.5, y 0..1, with a top (n sides). */
function cylGeo(n = 10): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(0.5, 0.5, 1, n, 1, false).translate(0, 0.5, 0).toNonIndexed();
}

// ================================================================================================== night patterns

export type LitMode = 'office' | 'retail' | 'home' | 'all' | 'none';

/**
 * Which cells of a floors x bays facade grid are lit at night. 'office': some floors are busy and lit in long runs,
 * others nearly dark; 'home': scattered windows, more on the lower half; 'retail': nearly everything; share is the
 * target lit fraction.
 */
export function litGrid(rand: () => number, floors: number, bays: number, share: number, mode: LitMode = 'office'): boolean[][] {
  const g: boolean[][] = [];
  for (let f = 0; f < floors; f++) {
    const row: boolean[] = [];
    if (mode === 'all') { for (let b = 0; b < bays; b++) row.push(true); g.push(row); continue; }
    if (mode === 'none') { for (let b = 0; b < bays; b++) row.push(false); g.push(row); continue; }
    if (mode === 'retail') { for (let b = 0; b < bays; b++) row.push(rand() < Math.max(share, 0.75)); g.push(row); continue; }
    if (mode === 'home') {
      const k = share * (1.15 - 0.3 * (f / Math.max(1, floors - 1)));
      for (let b = 0; b < bays; b++) row.push(rand() < k);
      g.push(row);
      continue;
    }
    // office: a floor is busy with probability ~share*1.3; busy floors are lit in runs, quiet floors have a few cells
    const busy = rand() < Math.min(0.95, share * 1.35);
    let on = rand() < 0.5, left = 1 + Math.floor(rand() * 5);
    for (let b = 0; b < bays; b++) {
      if (--left <= 0) { on = busy ? rand() < 0.78 : rand() < 0.12; left = 2 + Math.floor(rand() * (busy ? 7 : 3)); }
      row.push(on);
    }
    g.push(row);
  }
  return g;
}

// ================================================================================================== the context

export class Modern {
  readonly G: Geo;
  readonly I: Inst;
  readonly fleet: Fleet;
  readonly rand: () => number;
  private units = new Set<string>();
  private mtx = new THREE.Matrix4();
  constructor(readonly kit: Kit, readonly lm: Landmark, seed = 7) {
    this.G = new Geo(kit);
    this.I = new Inst(kit);
    this.fleet = new Fleet(kit);
    this.rand = rng(seed);
  }
  /** ground height at a model-frame point (relative to lm.ground) */
  g(x: number, z: number): number { return this.kit.groundAt(this.lm, x, z); }
  /** lowest, highest and centre ground under a ring */
  under(ring: V2[]): { lo: number; hi: number; mid: number } {
    let lo = Infinity, hi = -Infinity;
    for (const [x, z] of ring) { const y = this.g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const c = centreOf(ring), mid = this.g(c[0], c[1]);
    return { lo: Math.min(lo, mid), hi: Math.max(hi, mid), mid };
  }
  /** register an instanced unit once (key per shape and material) and return its key */
  unit(shape: 'fin' | 'bar' | 'box' | 'proud' | 'cyl', mat: MKey, cast = true): string {
    const key = `${shape}|${mat}`;
    if (!this.units.has(key)) {
      this.units.add(key);
      const geo = shape === 'fin' ? finGeo() : shape === 'bar' ? barGeo() : shape === 'box' ? boxGeo() : shape === 'proud' ? proudGeo() : cylGeo();
      this.I.unit(key, geo, mat, cast);
    }
    return key;
  }
  /** a custom unit geometry under its own key */
  custom(key: string, mat: MKey, make: () => THREE.BufferGeometry, cast = true): string {
    const k = `${key}|${mat}`;
    if (!this.units.has(k)) { this.units.add(k); this.I.unit(k, make(), mat, cast); }
    return k;
  }
  /**
   * Place a unit in a wall's frame: unit x along the wall, y up, z out along the outward normal n, at the wall point
   * (x, y, z), scaled (sx along the wall, sy up, sz out).
   */
  onWall(key: string, x: number, y: number, z: number, n: V2, sx: number, sy: number, sz: number) {
    const [nx, nz] = n;
    this.mtx.set(nz * sx, 0, nx * sz, x, 0, sy, 0, y, -nx * sx, 0, nz * sz, z, 0, 0, 0, 1);
    this.I.put(key, this.mtx);
  }
  /** place a unit turned by yaw about +y (unit +x towards (cos yaw, -sin yaw)), scaled */
  put(key: string, x: number, y: number, z: number, yaw = 0, sx = 1, sy = 1, sz = 1) { this.I.at(key, x, y, z, yaw, sx, sy, sz); }
  /** flat quad on an edge from u0 to u1 and y0 to y1, off metres out from the wall, facing out */
  wallQuad(m: MKey, e: Edge, u0: number, u1: number, y0: number, y1: number, off = 0.05) {
    if (u1 - u0 < 1e-3 || y1 - y0 < 1e-3) return;
    const p = at(e, u0, off), q = at(e, u1, off);
    this.G.quad(m, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [e.n[0], 0, e.n[1]]);
  }
  /** a box proud of a wall (front, sides, top and bottom) from u0 to u1, y0 to y1, depth d out of the wall */
  wallBox(m: MKey, e: Edge, u0: number, u1: number, y0: number, y1: number, d: number, off = 0) {
    if (u1 - u0 < 1e-3 || y1 - y0 < 1e-3 || d <= 0) return;
    const c = at(e, (u0 + u1) / 2, off);
    this.onWall(this.unit('proud', m), c[0], y0, c[1], e.n, u1 - u0, y1 - y0, d);
  }
  get triangles(): number { return this.G.triangles; }
  /** flush everything into the group, and give warm glass (see warm()) its own day-and-night material */
  build(group: THREE.Group) {
    this.G.build(group);
    this.I.build(group);
    this.fleet.build(group);
    const tag = `@${WARM_K}`;
    group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || typeof m.name !== 'string') return;
      const nm = m.name.split('|').pop() ?? '';
      if (!nm.endsWith(tag)) return;
      m.material = this.warmMat(nm.slice(0, nm.indexOf('@')) as MatName);
    });
  }
  private warmMats = new Map<string, THREE.MeshLambertMaterial>();
  private warmMat(name: MatName): THREE.MeshLambertMaterial {
    let w = this.warmMats.get(name);
    if (!w) {
      const day = (this.kit.mat(name) as THREE.MeshLambertMaterial).color;
      w = new THREE.MeshLambertMaterial({ color: day.clone(), emissive: WARM_GLOW, emissiveIntensity: 0 });
      w.name = `warm:${name}`;
      this.warmMats.set(name, w);
    }
    return w;
  }
  /**
   * The model's animate hook: lights the warm glass with the night factor (return it from build():
   * `return { group, notes, animate: M.animate }`). Other glowing parts follow kit.setNight on their own.
   */
  animate = (_t: number, night: number) => { for (const w of this.warmMats.values()) w.emissiveIntensity = night * 1.6; };
}

/** The lit strength that tags warm glass in a material key (an unusual value no model uses for floodlighting). */
export const WARM_K = 0.613;
/** The night glow of warm glass: the same warm light as the kit's 'windowLit'. */
const WARM_GLOW = 0xffd79a;
/**
 * Glass that keeps its palette colour by day and glows warm at night like a lit window ('windowLit' is a dark grey
 * by day). Use it for the lit cells of curtain walls and windows; the model must return animate: M.animate.
 */
export function warm(name: MatName): MKey { return `${name}@${WARM_K}` as MKey; }

// ================================================================================================== facades

export type FacadeKind = 'curtain' | 'ribbon' | 'punched' | 'apartment' | 'shopfront' | 'parking' | 'louvred' | 'blank';

export interface Facade {
  kind: FacadeKind;
  /** solid parts: piers, spandrels, cladding (the body wall that mass() draws is in this material too) */
  wall?: MKey;
  /** unlit glass, and the glass of cells lit at night (default: warm glass of the same colour, see warm()) */
  glass?: MKey; lit?: MKey;
  /** share of cells lit at night and the pattern */
  share?: number; mode?: LitMode;
  /** storey height; module width (curtain: lit cell; punched: window bay) */
  floor?: number; bay?: number;
  /** curtain: mullion spacing (0 none), mullion width and depth; frame material for mullions, transoms and sills */
  mullion?: number; mw?: number; md?: number; frame?: MKey;
  /** curtain and ribbon: spandrel band height at each floor and its material */
  band?: number; spandrel?: MKey;
  /** punched and apartment: window width and height, sill height, sills (instanced) */
  win?: [number, number]; sillH?: number; sill?: boolean;
  /** apartment: share of bays with balconies, balcony depth, slab and railing materials */
  balcony?: number; bdepth?: number; slab?: MKey; rail?: MKey;
  /** shopfront: fascia (sign band) height and its material; pilaster spacing */
  fascia?: number; fasciaMat?: MKey; pier?: number;
  /** margin kept plain at each end of the edge (corners) */
  margin?: number;
  /** extra offset of the facade elements out from the wall */
  off?: number;
}

/** Ready-made facade specs. Spread and override: { ...PRESETS.glassOffice, glass: 'glassGreen' }. */
export const PRESETS: Record<string, Facade> = {
  glassOffice: { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.4, mode: 'office', floor: 3.9, bay: 4.5, mullion: 1.5, frame: 'steel', band: 0.9, spandrel: 'darkGlass', wall: 'cladding' },
  darkGlass: { kind: 'curtain', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'office', floor: 3.9, bay: 4.5, mullion: 1.5, frame: 'darkSteel', band: 0.9, spandrel: 'black', wall: 'darkSteel' },
  greenGlass: { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.4, mode: 'office', floor: 3.9, bay: 4.5, mullion: 1.5, frame: 'steel', band: 0.9, spandrel: 'darkGlass', wall: 'cladding' },
  punchedOffice: { kind: 'punched', wall: 'cladding', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.38, mode: 'office', floor: 3.7, bay: 3.2, win: [2.0, 1.7], sillH: 0.95 },
  ribbonOffice: { kind: 'ribbon', wall: 'offwhite', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'office', floor: 3.7, band: 1.5, spandrel: 'offwhite', bay: 4 },
  apartment: { kind: 'apartment', wall: 'offwhite', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.42, mode: 'home', floor: 3.0, bay: 3.4, win: [1.4, 1.4], sillH: 0.9, balcony: 0.35, bdepth: 1.3, slab: 'white', rail: 'darkGlass' },
  retail: { kind: 'shopfront', wall: 'cladding', glass: warm('glass'), lit: warm('glass'), share: 0.9, mode: 'retail', floor: 5.0, fascia: 1.4, fasciaMat: 'darkSteel', pier: 6 },
  mallGlass: { kind: 'curtain', glass: warm('glassBlue'), lit: warm('glassBlue'), share: 0.9, mode: 'retail', floor: 5.2, bay: 6, mullion: 1.8, frame: 'steel', band: 0.8, spandrel: 'steel', wall: 'cladding' },
  parking: { kind: 'parking', wall: 'concrete', floor: 3.2, bay: 8.0 },
  plant: { kind: 'louvred', wall: 'darkConcrete', frame: 'steel', floor: 4 },
  blank: { kind: 'blank', wall: 'cladding' },
};

/** The lit version of a glass key: warm glass of the same colour (or the key itself when it is already lit). */
export function litOf(m: MKey): MKey { return m.includes('@') ? m : warm(m as MatName); }

/** Build one facade on an edge between y0 and y1 (the body wall behind it is drawn by mass() or the caller). */
export function facade(M: Modern, e: Edge, y0: number, y1: number, f: Facade) {
  if (e.len < 0.8 || y1 - y0 < 0.5) return;
  switch (f.kind) {
    case 'curtain': return curtain(M, e, y0, y1, f);
    case 'ribbon': return ribbon(M, e, y0, y1, f);
    case 'punched': return punched(M, e, y0, y1, f, false);
    case 'apartment': return punched(M, e, y0, y1, f, true);
    case 'shopfront': return shopfront(M, e, y0, y1, f);
    case 'parking': return parkingFace(M, e, y0, y1, f);
    case 'louvred': return louvredFace(M, e, y0, y1, f);
    case 'blank': return blankFace(M, e, y0, y1, f);
  }
}

/** Facades on every edge of a ring (a function may pick a spec per edge, or null for none). */
export function facades(M: Modern, ring: V2[], y0: number, y1: number, f: Facade | ((e: Edge, i: number) => Facade | null)) {
  for (const e of ringEdges(ring, 0.5)) {
    const spec = typeof f === 'function' ? f(e, e.i) : f;
    if (spec) facade(M, e, y0, y1, spec);
  }
}

function floorsOf(y0: number, y1: number, fh: number): { n: number; h: number } {
  const n = Math.max(1, Math.round((y1 - y0) / fh));
  return { n, h: (y1 - y0) / n };
}

function curtain(M: Modern, e: Edge, y0: number, y1: number, f: Facade) {
  const fl = floorsOf(y0, y1, f.floor ?? 4);
  const nb = Math.max(1, Math.round(e.len / (f.bay ?? 4.5)));
  const glass = f.glass ?? 'glassBlue', lit = f.lit ?? litOf(glass);
  const band = Math.min(f.band ?? 0.9, fl.h * 0.45), spand = f.spandrel ?? 'darkGlass';
  const off = f.off ?? 0.06;
  const grid = litGrid(M.rand, fl.n, nb, f.share ?? 0.4, f.mode ?? 'office');
  for (let i = 0; i < fl.n; i++) {
    const ya = y0 + i * fl.h, yb = ya + fl.h;
    if (band > 0.01) M.wallQuad(spand, e, 0, e.len, ya, ya + band, off);
    for (let j = 0; j < nb; j++) {
      const u0 = (j * e.len) / nb, u1 = ((j + 1) * e.len) / nb;
      M.wallQuad(grid[i][j] ? lit : glass, e, u0, u1, ya + band, yb, off);
    }
  }
  const frame = f.frame ?? 'steel', mw = f.mw ?? 0.12, md = f.md ?? 0.22;
  const ms = f.mullion ?? 1.5;
  if (ms > 0) {
    const key = M.unit('fin', frame);
    const nm = Math.max(1, Math.round(e.len / ms));
    for (let k = 0; k <= nm; k++) {
      const u = Math.min(e.len - mw / 2, Math.max(mw / 2, (k * e.len) / nm));
      const p = at(e, u, off);
      const end = k === 0 || k === nm;
      M.onWall(key, p[0], y0, p[1], e.n, end ? mw * 2.2 : mw, y1 - y0, end ? md * 1.3 : md);
    }
    // transoms at every floor line and at the head
    const bar = M.unit('bar', frame);
    for (let i = 0; i <= fl.n; i++) {
      const c = at(e, e.len / 2, off);
      M.onWall(bar, c[0], y0 + i * fl.h, c[1], e.n, e.len, i === fl.n ? 0.3 : 0.16, md * 0.8);
    }
  }
}

function ribbon(M: Modern, e: Edge, y0: number, y1: number, f: Facade) {
  const fl = floorsOf(y0, y1, f.floor ?? 3.7);
  const band = Math.min(f.band ?? 1.4, fl.h * 0.6);
  const margin = Math.min(f.margin ?? 0.6, e.len * 0.1);
  const nb = Math.max(1, Math.round((e.len - 2 * margin) / (f.bay ?? 4)));
  const glass = f.glass ?? 'darkGlass', lit = f.lit ?? litOf(glass), off = f.off ?? 0.05;
  const grid = litGrid(M.rand, fl.n, nb, f.share ?? 0.4, f.mode ?? 'office');
  const w = (e.len - 2 * margin) / nb;
  for (let i = 0; i < fl.n; i++) {
    const ya = y0 + i * fl.h + band * 0.6, yb = y0 + (i + 1) * fl.h - band * 0.4;
    if (yb - ya < 0.4) continue;
    for (let j = 0; j < nb; j++) M.wallQuad(grid[i][j] ? lit : glass, e, margin + j * w, margin + (j + 1) * w, ya, yb, off);
  }
  if (f.spandrel && f.spandrel !== f.wall) {
    for (let i = 0; i <= fl.n; i++) {
      const yc = y0 + i * fl.h;
      M.wallQuad(f.spandrel, e, 0, e.len, Math.max(y0, yc - band * 0.4), Math.min(y1, yc + band * 0.6), off * 0.5);
    }
  }
}

function punched(M: Modern, e: Edge, y0: number, y1: number, f: Facade, homes: boolean) {
  const fl = floorsOf(y0, y1, f.floor ?? (homes ? 3.0 : 3.7));
  const [ww0, wh0] = f.win ?? (homes ? [1.4, 1.4] : [2.0, 1.7]);
  const margin = Math.min(f.margin ?? 0.8, e.len * 0.15);
  const nb = Math.floor((e.len - 2 * margin) / (f.bay ?? (homes ? 3.4 : 3.2)));
  if (nb < 1) return;
  const bw = (e.len - 2 * margin) / nb;
  const ww = Math.min(ww0, bw * 0.8), wh = Math.min(wh0, fl.h * 0.75), sillH = Math.min(f.sillH ?? 0.9, fl.h - wh - 0.2);
  const glass = f.glass ?? 'darkGlass', lit = f.lit ?? litOf(glass), off = f.off ?? 0.05;
  const grid = litGrid(M.rand, fl.n, nb, f.share ?? 0.4, f.mode ?? (homes ? 'home' : 'office'));
  const sillKey = f.sill ? M.unit('bar', f.frame ?? 'offwhite') : '';
  const balShare = homes ? f.balcony ?? 0.35 : 0;
  // balconies come in vertical stacks (whole bays), as they do on real towers
  const balBay: boolean[] = [];
  for (let j = 0; j < nb; j++) balBay.push(balShare > 0 && (j % 2 === 1 ? M.rand() < balShare * 1.6 : M.rand() < balShare * 0.4));
  const slab = balShare > 0 ? M.unit('proud', f.slab ?? 'white') : '';
  const railK = balShare > 0 ? M.unit('fin', f.rail ?? 'steel') : '';
  const bd = f.bdepth ?? 1.3;
  for (let i = 0; i < fl.n; i++) {
    const yf = y0 + i * fl.h;
    for (let j = 0; j < nb; j++) {
      const uc = margin + (j + 0.5) * bw;
      const isBal = balBay[j] && i > 0;
      // balcony bays get full-height doors; ordinary bays a window
      const wy0 = isBal ? yf + 0.1 : yf + sillH, wy1 = isBal ? yf + Math.min(fl.h - 0.35, 2.4) : yf + sillH + wh;
      const half = isBal ? Math.min(bw * 0.42, ww * 0.9) : ww / 2;
      M.wallQuad(grid[i][j] ? lit : glass, e, uc - half, uc + half, wy0, wy1, off);
      if (sillKey && !isBal) { const p = at(e, uc, off); M.onWall(sillKey, p[0], yf + sillH - 0.06, p[1], e.n, ww + 0.25, 0.12, 0.22); }
      if (isBal) {
        const p = at(e, uc, 0);
        M.onWall(slab, p[0], yf - 0.05, p[1], e.n, bw * 0.92, 0.18, bd);
        // the railing: a front panel and two returns, as thin fins
        const pf = at(e, uc, bd - 0.05);
        M.onWall(railK, pf[0], yf + 0.13, pf[1], e.n, bw * 0.92, 1.05, 0.05);
      }
    }
  }
}

function shopfront(M: Modern, e: Edge, y0: number, y1: number, f: Facade) {
  const fascia = Math.min(f.fascia ?? 1.4, (y1 - y0) * 0.35);
  const glass = f.glass ?? warm('glass'), off = f.off ?? 0.05;
  const pier = f.pier ?? 6, np = Math.max(1, Math.round(e.len / pier)), pw = e.len / np;
  const grid = litGrid(M.rand, 1, np, f.share ?? 0.9, f.mode ?? 'retail');
  const frame = M.unit('fin', f.frame ?? 'darkSteel');
  for (let j = 0; j < np; j++) {
    const u0 = j * pw + 0.35, u1 = (j + 1) * pw - 0.35;
    M.wallQuad(grid[0][j] ? (f.lit ?? litOf(glass)) : glass, e, u0, u1, y0 + 0.25, y1 - fascia - 0.15, off);
    // a mullion in the middle of each bay
    const pm = at(e, (u0 + u1) / 2, off);
    M.onWall(frame, pm[0], y0 + 0.25, pm[1], e.n, 0.08, y1 - fascia - y0 - 0.4, 0.08);
    // pier between bays
    if (j > 0) M.wallBox(f.wall ?? 'cladding', e, j * pw - 0.35, j * pw + 0.35, y0, y1 - fascia, 0.25);
  }
  signBand(M, e, 0.4, e.len - 0.4, y1 - fascia, fascia, { back: f.fasciaMat ?? 'darkSteel', off: off + 0.02 });
}

function parkingFace(M: Modern, e: Edge, y0: number, y1: number, f: Facade) {
  const fl = floorsOf(y0, y1, f.floor ?? 3.2);
  const bandH = Math.min(1.1, fl.h * 0.4), off = f.off ?? 0.05;
  const wall = f.wall ?? 'concrete';
  // the dark interior seen through the openings, dimly lit at night (the deck lights)
  for (let i = 0; i < fl.n; i++) {
    const ya = y0 + i * fl.h;
    M.wallQuad(wall, e, 0, e.len, ya, ya + bandH, off);
    M.wallQuad(f.glass ?? 'darkConcrete@0.32', e, 0, e.len, ya + bandH, ya + fl.h, off * 0.5);
  }
  M.wallQuad(wall, e, 0, e.len, y1 - 0.05, y1 + 1.1, off);
  // columns at the bay spacing
  const nb = Math.max(1, Math.round(e.len / (f.bay ?? 8)));
  const col = M.unit('fin', wall);
  for (let k = 0; k <= nb; k++) {
    const p = at(e, Math.min(e.len - 0.3, Math.max(0.3, (k * e.len) / nb)), off);
    M.onWall(col, p[0], y0, p[1], e.n, 0.6, y1 - y0 + 1.0, 0.12);
  }
}

function louvredFace(M: Modern, e: Edge, y0: number, y1: number, f: Facade) {
  const off = f.off ?? 0.05;
  M.wallQuad(f.glass ?? 'black', e, 0.3, e.len - 0.3, y0 + 0.4, y1 - 0.4, off * 0.5);
  louvres(M, e, y0 + 0.4, y1 - 0.4, { spacing: 0.55, depth: 0.25, mat: f.frame ?? 'steel', u0: 0.3, u1: e.len - 0.3, off });
}

function blankFace(M: Modern, e: Edge, y0: number, y1: number, f: Facade) {
  if (!f.band || !f.spandrel) return;
  const fl = floorsOf(y0, y1, f.floor ?? 5);
  for (let i = 1; i < fl.n; i++) M.wallQuad(f.spandrel, e, 0, e.len, y0 + i * fl.h - f.band / 2, y0 + i * fl.h + f.band / 2, f.off ?? 0.04);
}

// ================================================================================================== massing

/** Walls of a ring facing inwards (the inner face of a parapet). */
export function wallsIn(M: Modern, m: MKey, ring: V2[], y0: number, y1: number) {
  for (const e of ringEdges(ring, 0.05)) {
    M.G.quad(m, [e.a[0], y0, e.a[1]], [e.b[0], y0, e.b[1]], [e.b[0], y1, e.b[1]], [e.a[0], y1, e.a[1]], [-e.n[0], 0, -e.n[1]]);
  }
}

/** A flat cap with holes (a coping ring, a roof round a courtyard) at height y, facing up (or down when up = -1). */
export function capHoles(M: Modern, m: MKey, outer: V2[], holes: V2[][], y: number, up = 1) {
  if (outer.length < 3) return;
  const pts = outer.map(([x, z]) => new THREE.Vector2(x, z));
  const hs = holes.filter((h) => h.length >= 3).map((h) => h.map(([x, z]) => new THREE.Vector2(x, z)));
  const all = [...outer, ...holes.filter((h) => h.length >= 3).flat()];
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(pts, hs)) {
    const A = all[a], B = all[b], C = all[c];
    if (!A || !B || !C) continue;
    M.G.triF(m, [A[0], y, A[1]], [B[0], y, B[1]], [C[0], y, C[1]], [0, up, 0]);
  }
}

export interface RoofOpts {
  /** roof surface, parapet wall (inner face) and coping */
  roof?: MKey; wall?: MKey; coping?: MKey;
  /** parapet thickness */
  t?: number;
}

/** A roof surface at y with a parapet h tall: the inner face, the coping and the roof inside it. */
export function roofParapet(M: Modern, ring: V2[], y: number, h: number, o: RoofOpts = {}) {
  const t = o.t ?? 0.35;
  if (h <= 0.05) { M.G.cap(o.roof ?? 'concrete', ring, y, 1); return; }
  const inner = inset(ring, t);
  M.G.cap(o.roof ?? 'concrete', inner, y, 1);
  wallsIn(M, o.wall ?? 'concrete', inner, y, y + h);
  capHoles(M, o.coping ?? o.wall ?? 'offwhite', ring, [inner], y + h);
}

export interface MassOpts extends RoofOpts {
  facade?: Facade | ((e: Edge, i: number) => Facade | null) | null;
  /** body wall material (default the facade's wall, else cladding) */
  body?: MKey;
  /** parapet height above the roof (0 for none) */
  parapet?: number;
  /** bottom of the walls (default the lowest ground under the ring minus 1.5 m) */
  base?: number;
  /** the facade starts here (default y0); below it the wall is plain (a plinth) */
  facadeFrom?: number;
  /** skip the roof (a podium whose roof another part covers) */
  noRoof?: boolean;
}

/** A building mass: body walls from below ground to the parapet top, facades, roof, parapet and coping. */
export function mass(M: Modern, ring: V2[], y0: number, y1: number, o: MassOpts = {}) {
  if (ring.length < 3) return;
  const spec = o.facade;
  const first = typeof spec === 'function' ? null : spec;
  const body = o.body ?? first?.wall ?? 'cladding';
  const par = o.parapet ?? 1.0;
  const base = o.base ?? Math.min(y0, M.under(ring).lo) - 1.5;
  M.G.walls(body, ring, base, y1 + par);
  if (spec) facades(M, ring, o.facadeFrom ?? y0, y1, spec);
  if (!o.noRoof) roofParapet(M, ring, y1, par, { roof: o.roof, wall: o.wall ?? body, coping: o.coping, t: o.t });
}

export interface TowerOpts extends MassOpts {
  crown?: CrownOpts | null;
  /** lift core above the roof: size and height */
  core?: { w: number; d: number; h: number; mat?: MKey } | null;
  plant?: boolean;
}

/** A tower: mass, crown, lift core, rooftop plant and aviation lights over 60 m. */
export function tower(M: Modern, ring: V2[], y0: number, y1: number, o: TowerOpts = {}) {
  mass(M, ring, y0, y1, o);
  const c = centreOf(ring), par = o.parapet ?? 1.0;
  let top = y1 + par;
  if (o.crown) top = Math.max(top, crown(M, ring, y1 + par, o.crown));
  if (o.core !== null) {
    const k = o.core ?? { w: 8, d: 6, h: 4.5 };
    core(M, c[0], c[1], k.w, k.d, y1, k.h, { mat: k.mat ?? 'concrete' });
    top = Math.max(top, y1 + k.h);
  }
  if (o.plant ?? true) plant(M, inset(ring, 3), y1, { density: 0.35, avoid: [[c, 7]] });
  if (top > 60) aviationRoof(M, ring, top);
}

export interface CrownOpts {
  kind: 'band' | 'fins' | 'frame' | 'spire' | 'slope';
  h: number;
  mat?: MKey;
  /** fins: spacing and depth */
  spacing?: number; depth?: number;
}

/** A crown on top of a tower; returns the top height. */
export function crown(M: Modern, ring: V2[], y: number, o: CrownOpts): number {
  const mat = o.mat ?? 'white@0.45';
  if (o.kind === 'band') {
    M.G.walls(mat, inset(ring, -0.15), y - 0.2, y + o.h);
    wallsIn(M, mat, inset(ring, 0.2), y, y + o.h);
    return y + o.h;
  }
  if (o.kind === 'fins') {
    for (const e of ringEdges(ring, 1)) fins(M, e, y - 1.5, y + o.h, { spacing: o.spacing ?? 1.8, depth: o.depth ?? 0.5, mat, width: 0.25 });
    return y + o.h;
  }
  if (o.kind === 'frame') {
    // an open frame: corner posts and a top ring of beams
    const rr = inset(ring, -0.1);
    for (const p of rr) M.G.box(mat, p[0], y + o.h / 2, p[1], 0.6, o.h, 0.6);
    for (const e of ringEdges(rr, 0.5)) M.G.beam(mat, [e.a[0], y + o.h - 0.4, e.a[1]], [e.b[0], y + o.h - 0.4, e.b[1]], 0.6, 0.8);
    return y + o.h;
  }
  if (o.kind === 'slope') {
    // a roof plane rising from the first edge across the ring (30 m to full height)
    const e0 = ringEdges(ring, 0.5)[0];
    const h = (p: V2) => y + o.h * Math.max(0, Math.min(1, ((p[0] - e0.a[0]) * -e0.n[0] + (p[1] - e0.a[1]) * -e0.n[1]) / 30));
    for (const [a, b, cc] of triangulate(ring)) M.G.triF(mat, [a[0], h(a), a[1]], [b[0], h(b), b[1]], [cc[0], h(cc), cc[1]], [0, 1, 0]);
    M.G.walls(mat, ring, y, (p) => h(p));
    return y + o.h;
  }
  // spire: a slender tapered mast from the centre
  const c = centreOf(ring);
  M.G.post(mat, c[0], c[1], y, y + o.h, 0.9, 0.12, 6);
  aviation(M, c[0], y + o.h, c[1]);
  return y + o.h;
}

export interface FinOpts { spacing: number; depth: number; width?: number; mat?: MKey; u0?: number; u1?: number; off?: number }

/** Vertical fins along an edge (instanced). */
export function fins(M: Modern, e: Edge, y0: number, y1: number, o: FinOpts) {
  const u0 = o.u0 ?? 0, u1 = o.u1 ?? e.len, n = Math.max(1, Math.round((u1 - u0) / o.spacing));
  const key = M.unit('fin', o.mat ?? 'white');
  for (let k = 0; k <= n; k++) {
    const p = at(e, u0 + ((u1 - u0) * k) / n, o.off ?? 0.02);
    M.onWall(key, p[0], y0, p[1], e.n, o.width ?? 0.25, y1 - y0, o.depth);
  }
}

export interface LouvreOpts { spacing: number; depth: number; mat?: MKey; u0?: number; u1?: number; off?: number; thick?: number }

/** Horizontal louvres along an edge (instanced, one bar per course). */
export function louvres(M: Modern, e: Edge, y0: number, y1: number, o: LouvreOpts) {
  const u0 = o.u0 ?? 0, u1 = o.u1 ?? e.len, n = Math.max(1, Math.floor((y1 - y0) / o.spacing));
  const key = M.unit('bar', o.mat ?? 'steel');
  const c = at(e, (u0 + u1) / 2, o.off ?? 0.02);
  for (let k = 0; k <= n; k++) M.onWall(key, c[0], y0 + (k * (y1 - y0)) / n, c[1], e.n, u1 - u0, o.thick ?? 0.1, o.depth);
}

export interface BalconyOpts { floor: number; bay: number; depth?: number; slab?: MKey; rail?: MKey; share?: number; u0?: number; u1?: number; from?: number }

/** Balconies (slab and railing) along an edge, in stacks of whole bays. */
export function balconies(M: Modern, e: Edge, y0: number, y1: number, o: BalconyOpts) {
  const u0 = o.u0 ?? 0.8, u1 = o.u1 ?? e.len - 0.8, nb = Math.max(1, Math.floor((u1 - u0) / o.bay)), bw = (u1 - u0) / nb;
  const fl = floorsOf(y0, y1, o.floor);
  const slab = M.unit('proud', o.slab ?? 'white'), rail = M.unit('fin', o.rail ?? 'steel');
  const d = o.depth ?? 1.4, share = o.share ?? 0.5;
  for (let j = 0; j < nb; j++) {
    if (M.rand() > share) continue;
    const uc = u0 + (j + 0.5) * bw, p = at(e, uc, 0), pf = at(e, uc, d - 0.05);
    for (let i = o.from ?? 1; i < fl.n; i++) {
      const y = y0 + i * fl.h;
      M.onWall(slab, p[0], y - 0.05, p[1], e.n, bw * 0.94, 0.2, d);
      M.onWall(rail, pf[0], y + 0.15, pf[1], e.n, bw * 0.94, 1.0, 0.05);
    }
  }
}

/** A lift and stair core above the roof: a box with a door and a vent band. */
export function core(M: Modern, x: number, z: number, w: number, d: number, y: number, h: number, o: { mat?: MKey; yaw?: number } = {}) {
  const mat = o.mat ?? 'concrete', yaw = o.yaw ?? 0;
  M.G.box(mat, x, y + h / 2, z, w, h, d, yaw);
  M.G.box('darkConcrete', x, y + h + 0.1, z, w + 0.3, 0.2, d + 0.3, yaw);
  const c = Math.cos(yaw), s = Math.sin(yaw);
  // door on the +z face (before turning)
  const dx = 0, dz = d / 2 + 0.03;
  M.G.box('darkSteel', x + dx * c + dz * s, y + 1.1, z - dx * s + dz * c, 1.2, 2.2, 0.06, yaw);
}

export interface PlantOpts {
  /** share of the ring's area covered by plant (0..1) */
  density?: number;
  /** circles (centre, radius) to keep clear */
  avoid?: [V2, number][];
  /** which kinds: AHU boxes, chillers with fans, cooling towers, water tanks */
  kinds?: ('ahu' | 'chiller' | 'tower' | 'tank')[];
  /** grid alignment angle (radians) */
  angle?: number;
}

/** Rooftop plant scattered on a jittered grid inside a ring (instanced). */
export function plant(M: Modern, ring: V2[], y: number, o: PlantOpts = {}) {
  if (ring.length < 3) return;
  const b = bbox(ring), dens = o.density ?? 0.3, kinds = o.kinds ?? ['ahu', 'chiller', 'ahu', 'tower', 'tank'];
  const step = 9, ang = o.angle ?? edgeAngle(ring);
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const c = centreOf(ring), R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2 + step;
  const box = M.unit('box', 'concrete'), boxW = M.unit('box', 'steel'), fan = M.unit('cyl', 'black'), dark = M.unit('box', 'darkSteel');
  const tank = M.unit('cyl', 'white');
  for (let u = -R; u <= R; u += step) {
    for (let v = -R; v <= R; v += step) {
      if (M.rand() > dens) continue;
      const ju = u + (M.rand() - 0.5) * 3, jv = v + (M.rand() - 0.5) * 3;
      const p: V2 = [c[0] + ju * ca - jv * sa, c[1] + ju * sa + jv * ca];
      if (!inside(p, ring)) continue;
      if (o.avoid?.some(([q, r]) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r)) continue;
      const kind = kinds[Math.floor(M.rand() * kinds.length)];
      const yaw = -ang;
      if (kind === 'ahu') {
        const L = 3 + M.rand() * 4, W = 1.8 + M.rand() * 1.2, H = 1.6 + M.rand() * 0.8;
        M.put(M.rand() < 0.5 ? box : boxW, p[0], y, p[1], yaw, L, H, W);
      } else if (kind === 'chiller') {
        const L = 5 + M.rand() * 3, W = 2.3, H = 2.2;
        M.put(boxW, p[0], y, p[1], yaw, L, H, W);
        for (const k of [-0.3, 0, 0.3]) M.put(fan, p[0] + k * L * ca, y + H, p[1] + k * L * sa, 0, 1.6, 0.25, 1.6);
      } else if (kind === 'tower') {
        const S = 3.2 + M.rand() * 1.5;
        M.put(box, p[0], y, p[1], yaw, S, 3.0, S);
        M.put(dark, p[0], y + 3.0, p[1], yaw, S * 0.85, 0.5, S * 0.85);
        M.put(fan, p[0], y + 3.5, p[1], 0, S * 0.6, 0.3, S * 0.6);
      } else {
        const r = 1.4 + M.rand() * 0.8;
        M.put(tank, p[0], y, p[1], 0, r * 2, 2.2 + M.rand(), r * 2);
      }
    }
  }
}

/** Dominant wall direction of a ring (its longest edge). */
export function edgeAngle(ring: V2[]): number {
  let best = 0, ang = 0;
  for (const e of ringEdges(ring, 0.5)) if (e.len > best) { best = e.len; ang = Math.atan2(e.t[1], e.t[0]); }
  return ang;
}

export interface SolarOpts { angle?: number; row?: number; tilt?: number; mat?: MKey; margin?: number; share?: number; seg?: number }

/**
 * Rows of tilted solar panels inside a ring (instanced). Each instance is one table of modules, seg metres long:
 * a tilted panel and its raised front edge (4 triangles), so a roof full of panels stays cheap.
 */
export function solar(M: Modern, ring: V2[], y: number, o: SolarOpts = {}) {
  const inner = inset(ring, o.margin ?? 2);
  if (inner.length < 3) return;
  const ang = o.angle ?? edgeAngle(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  const c = centreOf(inner), b = bbox(inner), R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
  const row = o.row ?? 3.4, tilt = o.tilt ?? 0.22, seg = o.seg ?? 8;
  const key = M.custom(`solar:${tilt}`, o.mat ?? 'boxBlue', () => {
    // unit table: x -0.5..0.5 along the row, z -0.5..0.5 across, the panel rising from the low edge (z = +0.5)
    const h = Math.tan(tilt), p: number[] = [];
    pq(p, [-0.5, 0.15, 0.5], [0.5, 0.15, 0.5], [0.5, 0.15 + h, -0.5], [-0.5, 0.15 + h, -0.5]);
    pq(p, [-0.5, 0.0, 0.5], [0.5, 0.0, 0.5], [0.5, 0.15, 0.5], [-0.5, 0.15, 0.5]);
    return geoFrom(p);
  });
  for (let v = -R; v <= R; v += row) {
    for (let u = -R; u <= R; u += seg) {
      if (o.share !== undefined && M.rand() > o.share) continue;
      const p: V2 = [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
      const pa: V2 = [p[0] - ca * seg * 0.45, p[1] - sa * seg * 0.45], pb: V2 = [p[0] + ca * seg * 0.45, p[1] + sa * seg * 0.45];
      if (!inside(p, inner) || !inside(pa, inner) || !inside(pb, inner)) continue;
      M.put(key, p[0], y, p[1], -ang, seg - 0.4, 1, 2.0);
    }
  }
}

/** Water tanks (black or white plastic) on a roof. */
export function tanks(M: Modern, pts: V2[], y: number, mat: MKey = 'black') {
  const key = M.unit('cyl', mat);
  for (const [x, z] of pts) M.put(key, x, y, z, 0, 1.6, 1.5, 1.6);
}

// ================================================================================================== parking

export interface DeckOpts {
  facade?: Facade;
  /** cars on the roof deck (share of bays) and on each level's visible edge */
  roofCars?: number;
  /** roof finish and its markings */
  roof?: MKey;
  /** lamp posts on the roof deck */
  lamps?: boolean;
  parapet?: number;
  base?: number;
  /** edges (by index) left blank (against another building) */
  blind?: number[];
}

/** An open-deck car park on a footprint: levels of slab bands and openings, a roof deck with markings and cars. */
export function parkingDeck(M: Modern, ring: V2[], y0: number, levels: number, fh: number, o: DeckOpts = {}) {
  const y1 = y0 + levels * fh, par = o.parapet ?? 1.1;
  const f: Facade = o.facade ?? { ...PRESETS.parking, floor: fh };
  const base = o.base ?? Math.min(y0, M.under(ring).lo) - 1.5;
  M.G.walls(f.wall ?? 'concrete', ring, base, y1 + par);
  for (const e of ringEdges(ring, 0.5)) {
    if (o.blind?.includes(e.i)) continue;
    facade(M, e, y0, y1, f);
  }
  roofParapet(M, ring, y1, par, { roof: o.roof ?? 'tarmac', wall: f.wall ?? 'concrete', coping: f.wall ?? 'concrete' });
  if (o.roofCars ?? 0.55) parkCars(M, inset(ring, 3), y1 + 0.02, { share: o.roofCars ?? 0.55, marks: true });
  if (o.lamps ?? true) {
    const inner = inset(ring, 2.2);
    for (const e of ringEdges(inner, 6)) {
      const n = Math.max(1, Math.floor(e.len / 24));
      for (let k = 0; k < n; k++) {
        const p = at(e, ((k + 0.5) * e.len) / n);
        M.G.post('darkSteel', p[0], p[1], y1, y1 + 6, 0.09, 0.07, 5);
        M.G.box('lamp', p[0] - e.n[0] * 0.5, y1 + 6, p[1] - e.n[1] * 0.5, 0.9, 0.22, 0.4, -Math.atan2(e.n[1], e.n[0]));
      }
    }
  }
}

export interface CarOpts { share?: number; marks?: boolean; angle?: number; aisle?: number; colours?: MKey[] }

/** Cars parked in rows (two rows back to back either side of an aisle) inside a ring, with bay markings. */
export function parkCars(M: Modern, ring: V2[], y: number, o: CarOpts = {}) {
  if (ring.length < 3) return;
  const ang = o.angle ?? edgeAngle(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  const c = centreOf(ring), b = bbox(ring), R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2;
  const share = o.share ?? 0.6, cols = o.colours ?? CAR_COLOURS;
  const mark = o.marks ? M.unit('box', 'marking', false) : '';
  // module: 5 m bay + 5 m bay + 6 m aisle = 16 m; bays 2.5 m wide
  for (let v = -R; v <= R; v += 16) {
    for (const side of [-1, 1]) {
      const vv = v + side * 2.5;
      for (let u = -R; u <= R; u += 2.5) {
        const p: V2 = [c[0] + u * ca - vv * sa, c[1] + u * sa + vv * ca];
        const pa: V2 = [c[0] + u * ca - (vv - 2.4) * sa, c[1] + u * sa + (vv - 2.4) * ca];
        const pb: V2 = [c[0] + u * ca - (vv + 2.4) * sa, c[1] + u * sa + (vv + 2.4) * ca];
        if (!inside(p, ring) || !inside(pa, ring) || !inside(pb, ring)) continue;
        if (mark) {
          const pm: V2 = [c[0] + (u + 1.25) * ca - vv * sa, c[1] + (u + 1.25) * sa + vv * ca];
          M.put(mark, pm[0], y, pm[1], -ang, 0.12, 0.03, 4.8);
        }
        if (M.rand() < share) {
          // nose towards the aisle
          const dx = -side * -sa, dz = -side * ca;
          M.fleet.car('car', p[0], y, p[1], dx, dz, cols[Math.floor(M.rand() * cols.length)]);
        }
      }
    }
  }
}

export interface RampOpts { mat?: MKey; wall?: MKey; t?: number; parapet?: number }

/** A straight vehicle ramp from a (at y0) to b (at y1), w wide, with parapet walls. */
export function ramp(M: Modern, a: V2, b: V2, y0: number, y1: number, w: number, o: RampOpts = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
  const nx = (-dz / L) * (w / 2), nz = (dx / L) * (w / 2), t = o.t ?? 0.45, ph = o.parapet ?? 1.0;
  const mat = o.mat ?? 'tarmac', wall = o.wall ?? 'concrete';
  const A0: V3 = [a[0] + nx, y0, a[1] + nz], A1: V3 = [a[0] - nx, y0, a[1] - nz], B0: V3 = [b[0] + nx, y1, b[1] + nz], B1: V3 = [b[0] - nx, y1, b[1] - nz];
  const dn = (p: V3, d: number): V3 => [p[0], p[1] - d, p[2]];
  M.G.quad(mat, A0, B0, B1, A1, [0, 1, 0]);
  M.G.quad(wall, dn(A0, t), dn(B0, t), dn(B1, t), dn(A1, t), [0, -1, 0]);
  for (const [p, q, s] of [[A0, B0, 1], [A1, B1, -1]] as [V3, V3, number][]) {
    M.G.quad(wall, dn(p, t), dn(q, t), [q[0], q[1] + ph, q[2]], [p[0], p[1] + ph, p[2]], [s * nx, 0, s * nz]);
    const ip: V3 = [p[0] - s * nx * 0.12 / (w / 2), p[1], p[2] - s * nz * 0.12 / (w / 2)], iq: V3 = [q[0] - s * nx * 0.12 / (w / 2), q[1], q[2] - s * nz * 0.12 / (w / 2)];
    M.G.quad(wall, ip, iq, [iq[0], iq[1] + ph, iq[2]], [ip[0], ip[1] + ph, ip[2]], [-s * nx, 0, -s * nz]);
    M.G.quad(wall, [p[0], p[1] + ph, p[2]], [q[0], q[1] + ph, q[2]], [iq[0], iq[1] + ph, iq[2]], [ip[0], ip[1] + ph, ip[2]], [0, 1, 0]);
  }
}

export interface HelixOpts { w?: number; mat?: MKey; wall?: MKey; seg?: number; core?: MKey }

/**
 * A helical ramp round a round core (a car-park spiral): a sloping deck between radii r - w and r, its outer parapet
 * and slab edge, wound `turns` times from y0 to y1, round a solid core.
 */
export function helix(M: Modern, c: V2, r: number, y0: number, y1: number, turns: number, o: HelixOpts = {}) {
  const w = o.w ?? 7, seg = o.seg ?? 20, mat = o.mat ?? 'tarmac', wall = o.wall ?? 'concrete';
  const n = Math.max(4, Math.round(seg * turns)), ri = Math.max(1, r - w);
  const P = (rad: number, t: number, y: number): V3 => [c[0] + Math.cos(t) * rad, y, c[1] + Math.sin(t) * rad];
  for (let k = 0; k < n; k++) {
    const t0 = (k / seg) * Math.PI * 2, t1 = ((k + 1) / seg) * Math.PI * 2;
    const ya = y0 + ((y1 - y0) * k) / n, yb = y0 + ((y1 - y0) * (k + 1)) / n;
    M.G.quad(mat, P(ri, t0, ya), P(r, t0, ya), P(r, t1, yb), P(ri, t1, yb), [0, 1, 0]);
    M.G.quad(wall, P(ri, t0, ya - 0.5), P(r, t0, ya - 0.5), P(r, t1, yb - 0.5), P(ri, t1, yb - 0.5), [0, -1, 0]);
    const mid = (t0 + t1) / 2;
    M.G.quad(wall, P(r, t0, ya - 0.5), P(r, t1, yb - 0.5), P(r, t1, yb + 1.1), P(r, t0, ya + 1.1), [Math.cos(mid), 0, Math.sin(mid)]);
  }
  // the core
  const coreR = Math.max(0.8, ri - 0.2);
  M.G.post(o.core ?? wall, c[0], c[1], y0 - 1.5, y1 + 1.2, coreR, coreR, 16);
}

// ================================================================================================== glazing

export interface SkylightOpts {
  kind?: 'flat' | 'pitched' | 'pyramid' | 'barrel';
  rise?: number;
  glass?: MKey; frame?: MKey;
  /** kerb height and material */
  kerb?: number; kerbMat?: MKey;
  /** rib spacing (frame bars) */
  rib?: number;
  /** barrel and pitched: the axis angle (default the ring's longest edge) */
  angle?: number;
}

/** A glazed rooflight on a ring (any outline for flat; its oriented bounding box for the pitched kinds). */
export function skylight(M: Modern, ring: V2[], y: number, o: SkylightOpts = {}) {
  const kind = o.kind ?? 'pitched', glass = o.glass ?? 'glass@0.35', frame = o.frame ?? 'steel';
  const kerb = o.kerb ?? 0.6;
  if (kerb > 0) M.G.walls(o.kerbMat ?? 'concrete', ring, y - 0.3, y + kerb);
  const yk = y + kerb;
  if (kind === 'flat') {
    M.G.cap(glass, ring, yk, 1);
    const b = bbox(ring), step = o.rib ?? 3;
    const bar = M.unit('box', frame);
    for (let x = b.x0 + step; x < b.x1; x += step) {
      const zs = crossings(ring, 0, x);
      for (let i = 0; i + 1 < zs.length; i += 2) M.put(bar, x, yk, (zs[i] + zs[i + 1]) / 2, 0, 0.12, 0.1, zs[i + 1] - zs[i]);
    }
    return;
  }
  // oriented box of the ring
  const ang = o.angle ?? edgeAngle(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const [x, z] of ring) { const u = x * ca + z * sa, v = -x * sa + z * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const W = (p: number, q: number): V2 => [p * ca - q * sa, p * sa + q * ca];
  const P = (u: number, v: number, yy: number): V3 => { const w = W(u, v); return [w[0], yy, w[1]]; };
  const rise = o.rise ?? Math.min(6, (v1 - v0) * 0.35);
  const vc = (v0 + v1) / 2, uc = (u0 + u1) / 2;
  if (kind === 'pyramid') {
    const apex = P(uc, vc, yk + rise);
    const cs = [P(u0, v0, yk), P(u1, v0, yk), P(u1, v1, yk), P(u0, v1, yk)];
    for (let i = 0; i < 4; i++) {
      const a = cs[i], b = cs[(i + 1) % 4];
      M.G.triF(glass, a, b, apex, [(a[0] + b[0]) / 2 - apex[0], 0.5, (a[2] + b[2]) / 2 - apex[2]]);
      M.G.beam(frame, a, apex, 0.15, 0.15);
    }
    return;
  }
  const rib = o.rib ?? 3;
  if (kind === 'pitched') {
    const r0 = P(u0, vc, yk + rise), r1 = P(u1, vc, yk + rise);
    M.G.quad(glass, P(u0, v0, yk), P(u1, v0, yk), r1, r0, [-sa * -1, 1, ca * -1]);
    M.G.quad(glass, P(u0, v1, yk), P(u1, v1, yk), r1, r0, [-sa, 1, ca]);
    M.G.triF(glass, P(u0, v0, yk), P(u0, v1, yk), r0, [-ca, 0, -sa]);
    M.G.triF(glass, P(u1, v0, yk), P(u1, v1, yk), r1, [ca, 0, sa]);
    M.G.beam(frame, r0, r1, 0.2, 0.2);
    for (let u = u0; u <= u1 + 0.01; u += rib) {
      M.G.beam(frame, P(u, v0, yk), P(u, vc, yk + rise), 0.1, 0.1);
      M.G.beam(frame, P(u, v1, yk), P(u, vc, yk + rise), 0.1, 0.1);
    }
    return;
  }
  // barrel: a segmental vault along u
  const segs = 8, R = (v1 - v0) / 2;
  const prof: [number, number][] = [];
  for (let k = 0; k <= segs; k++) { const t = Math.PI * (k / segs); prof.push([vc - Math.cos(t) * R, yk + Math.sin(t) * rise]); }
  for (let k = 0; k < segs; k++) {
    const [va, ya] = prof[k], [vb, yb] = prof[k + 1];
    const nv = -(yb - ya), ny = vb - va;
    M.G.quad(glass, P(u0, va, ya), P(u1, va, ya), P(u1, vb, yb), P(u0, vb, yb), [-sa * nv, Math.abs(ny) + 0.01, ca * nv]);
  }
  for (const [u, s] of [[u0, -1], [u1, 1]] as [number, number][]) {
    for (let k = 0; k < segs; k++) M.G.triF(glass, P(u, vc, yk), P(u, prof[k][0], prof[k][1]), P(u, prof[k + 1][0], prof[k + 1][1]), [ca * s, 0, sa * s]);
  }
  for (let u = u0; u <= u1 + 0.01; u += rib) {
    for (let k = 0; k < segs; k++) M.G.beam(frame, P(u, prof[k][0], prof[k][1] + 0.05), P(u, prof[k + 1][0], prof[k + 1][1] + 0.05), 0.12, 0.12);
  }
}

/** Where a ring crosses the line x = value (axis 0) or z = value (axis 1): the other coordinates, sorted. */
export function crossings(r: V2[], axis: 0 | 1, value: number): number[] {
  const o = axis === 0 ? 1 : 0, xs: number[] = [];
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length];
    if ((p[axis] > value) !== (q[axis] > value)) xs.push(p[o] + ((value - p[axis]) / (q[axis] - p[axis])) * (q[o] - p[o]));
  }
  return xs.sort((a, b) => a - b);
}

export interface VaultOpts { mat?: MKey; rib?: MKey; ribStep?: number; segs?: number; ends?: MKey | null; kerb?: MKey }

/**
 * A barrel vault swept along a polyline (a curving mall-street skylight): a half-ellipse profile w wide and rise
 * tall, springing from y, with ribs every ribStep metres and closed ends.
 */
export function vault(M: Modern, line: V2[], w: number, y: number, rise: number, o: VaultOpts = {}) {
  if (line.length < 2) return;
  const mat = o.mat ?? 'glass@0.35', segs = o.segs ?? 8, rib = o.rib ?? 'steel', step = o.ribStep ?? 3.5;
  // stations with normals
  const st: { p: V2; n: V2; s: number }[] = [];
  let s = 0;
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    if (i > 0) s += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    st.push({ p: line[i], n: [-dz / l, dx / l], s });
  }
  const pt = (k: number, j: number): V3 => {
    const t = Math.PI * (j / segs), q = st[k];
    const off = -Math.cos(t) * (w / 2), yy = y + Math.sin(t) * rise;
    return [q.p[0] + q.n[0] * off, yy, q.p[1] + q.n[1] * off];
  };
  for (let k = 0; k + 1 < st.length; k++) {
    for (let j = 0; j < segs; j++) {
      const t = Math.PI * ((j + 0.5) / segs), out = -Math.cos(t), up = Math.sin(t) * (w / 2 / Math.max(0.1, rise));
      const nn = st[k].n;
      M.G.quad(mat, pt(k, j), pt(k + 1, j), pt(k + 1, j + 1), pt(k, j + 1), [nn[0] * out, up + 0.05, nn[1] * out]);
    }
  }
  if (o.kerb) {
    for (const side of [-1, 1]) {
      for (let k = 0; k + 1 < st.length; k++) {
        const a = st[k], b = st[k + 1];
        const A: V2 = [a.p[0] + a.n[0] * side * w / 2, a.p[1] + a.n[1] * side * w / 2], B: V2 = [b.p[0] + b.n[0] * side * w / 2, b.p[1] + b.n[1] * side * w / 2];
        M.G.quad(o.kerb, [A[0], y - 0.4, A[1]], [B[0], y - 0.4, B[1]], [B[0], y, B[1]], [A[0], y, A[1]], [a.n[0] * side, 0, a.n[1] * side]);
      }
    }
  }
  if (o.ends !== null) {
    for (const k of [0, st.length - 1]) {
      const dir = k === 0 ? -1 : 1, q = st[k], hint: V3 = [q.n[1] * dir, 0, -q.n[0] * dir];
      const base: V3 = [q.p[0], y, q.p[1]];
      for (let j = 0; j < segs; j++) M.G.triF(o.ends ?? mat, base, pt(k, j), pt(k, j + 1), hint);
    }
  }
  // ribs at stations spaced along the line
  let next = 0;
  for (let k = 0; k < st.length; k++) {
    if (st[k].s + 1e-6 < next && k !== st.length - 1) continue;
    for (let j = 0; j < segs; j++) {
      const a = pt(k, j), b = pt(k, j + 1);
      M.G.beam(rib, [a[0], a[1] + 0.06, a[2]], [b[0], b[1] + 0.06, b[2]], 0.14, 0.14);
    }
    next = st[k].s + step;
  }
}

/** Resample a polyline at spacing ds (for vaults along curves). */
export function resample(line: V2[], ds: number): V2[] {
  const out: V2[] = [line[0]];
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / ds));
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

export interface DrumOpts {
  glass?: MKey; lit?: MKey; share?: number; frame?: MKey;
  /** mullion spacing (m) and floor height; cap: flat roof, a dome, or a barrel arch across */
  mullion?: number; floor?: number; cap?: 'flat' | 'dome' | 'none'; capMat?: MKey; seg?: number;
  /** arc of the drum (radians, start and length) for half-drums against a wall */
  t0?: number; tl?: number;
}

/** A round glazed drum (a rotunda, a lantern, a glass entrance tower) with mullions and floor bands. */
export function drum(M: Modern, c: V2, r: number, y0: number, y1: number, o: DrumOpts = {}) {
  const seg = o.seg ?? 24, t0 = o.t0 ?? 0, tl = o.tl ?? Math.PI * 2;
  const glass = o.glass ?? 'glass', lit = o.lit ?? litOf(glass), frame = o.frame ?? 'steel';
  const fl = floorsOf(y0, y1, o.floor ?? 4.5);
  const n = Math.max(3, Math.round((seg * tl) / (Math.PI * 2)));
  const grid = litGrid(M.rand, fl.n, n, o.share ?? 0.8, 'retail');
  const P = (t: number, y: number, rr = r): V3 => [c[0] + Math.cos(t) * rr, y, c[1] + Math.sin(t) * rr];
  for (let i = 0; i < fl.n; i++) {
    const ya = y0 + i * fl.h, yb = ya + fl.h;
    for (let k = 0; k < n; k++) {
      const a = t0 + (tl * k) / n, b = t0 + (tl * (k + 1)) / n, m = (a + b) / 2;
      M.G.quad(grid[i][k] ? lit : glass, P(a, ya + 0.5), P(b, ya + 0.5), P(b, yb), P(a, yb), [Math.cos(m), 0, Math.sin(m)]);
      M.G.quad(frame, P(a, ya), P(b, ya), P(b, ya + 0.5), P(a, ya + 0.5), [Math.cos(m), 0, Math.sin(m)]);
    }
  }
  const ms = o.mullion ?? 1.6, nm = Math.max(3, Math.round((r * tl) / ms));
  const key = M.unit('fin', frame);
  for (let k = 0; k <= nm; k++) {
    if (tl >= Math.PI * 2 - 1e-3 && k === nm) break;
    const t = t0 + (tl * k) / nm, p = P(t, y0, r + 0.02);
    M.onWall(key, p[0], y0, p[2], [Math.cos(t), Math.sin(t)], 0.1, y1 - y0, 0.2);
  }
  const cap = o.cap ?? 'flat', capMat = o.capMat ?? 'steel';
  if (cap === 'flat') {
    const ring: V2[] = [];
    for (let k = 0; k <= n; k++) { const t = t0 + (tl * k) / n; ring.push([c[0] + Math.cos(t) * (r + 0.3), c[1] + Math.sin(t) * (r + 0.3)]); }
    if (tl < Math.PI * 2 - 1e-3) ring.push(c);
    M.G.prism(capMat, ring, y1, y1 + 0.8);
  } else if (cap === 'dome') {
    const g = new THREE.SphereGeometry(r + 0.2, seg, 6, t0, tl, 0, Math.PI / 2).scale(1, 0.45, 1).translate(c[0], y1, c[1]);
    M.G.add(capMat, g);
    g.dispose();
  }
}

// ================================================================================================== canopies, tensile

export interface CanopyOpts {
  t?: number; mat?: MKey; soffit?: MKey; fascia?: MKey; fasciaH?: number;
  /** a glass roof on a steel frame instead of a slab */
  glass?: MKey;
  /** front posts, or tie rods back up to the wall */
  posts?: boolean; ties?: boolean; postMat?: MKey;
  /** slope down towards the front (m over the depth) */
  drop?: number;
}

/** An entrance canopy off a facade, from u0 to u1 along the edge, its top at y, projecting depth metres. */
export function canopy(M: Modern, e: Edge, u0: number, u1: number, y: number, depth: number, o: CanopyOpts = {}) {
  const t = o.t ?? 0.35, drop = o.drop ?? 0;
  const A = at(e, u0, 0.05), B = at(e, u1, 0.05), C = at(e, u1, depth), D = at(e, u0, depth);
  const top = o.glass ?? o.mat ?? 'white';
  const p3 = (p: V2, yy: number): V3 => [p[0], yy, p[1]];
  M.G.quad(top, p3(A, y), p3(B, y), p3(C, y - drop), p3(D, y - drop), [0, 1, 0]);
  M.G.quad(o.soffit ?? (o.glass ? o.glass : 'white@0.4'), p3(A, y - t), p3(B, y - t), p3(C, y - drop - t), p3(D, y - drop - t), [0, -1, 0]);
  const fasc = o.fascia ?? o.mat ?? 'white', fh = o.fasciaH ?? t;
  M.G.quad(fasc, p3(D, y - drop - fh), p3(C, y - drop - fh), p3(C, y - drop + 0.02), p3(D, y - drop + 0.02), [e.n[0], 0, e.n[1]]);
  M.G.quad(fasc, p3(A, y - t), p3(D, y - drop - fh), p3(D, y - drop), p3(A, y), [-e.t[0], 0, -e.t[1]]);
  M.G.quad(fasc, p3(B, y - t), p3(C, y - drop - fh), p3(C, y - drop), p3(B, y), [e.t[0], 0, e.t[1]]);
  if (o.glass) {
    const frame = o.postMat ?? 'steel';
    const n = Math.max(1, Math.round((u1 - u0) / 2.5));
    for (let k = 0; k <= n; k++) {
      const u = u0 + ((u1 - u0) * k) / n, a = at(e, u, 0.05), b = at(e, u, depth);
      M.G.beam(frame, [a[0], y + 0.05, a[1]], [b[0], y - drop + 0.05, b[1]], 0.12, 0.2);
    }
  }
  const pm = o.postMat ?? 'steel';
  if (o.posts) {
    const n = Math.max(1, Math.round((u1 - u0) / 7));
    for (let k = 0; k <= n; k++) {
      const p = at(e, u0 + 0.4 + ((u1 - u0 - 0.8) * k) / n, depth - 0.5);
      M.G.post(pm, p[0], p[1], M.g(p[0], p[1]) - 0.3, y - drop - t, 0.16, 0.16, 8);
    }
  }
  if (o.ties) {
    for (const u of [u0 + 0.6, u1 - 0.6, (u0 + u1) / 2]) {
      const p = at(e, u, depth - 0.3), q = at(e, u, 0.05);
      M.G.beam(pm, [p[0], y - drop, p[1]], [q[0], y + depth * 0.6, q[1]], 0.07, 0.07);
    }
  }
}

/**
 * An inverted tensile cone ("trumpet") canopy: a w x d membrane on a rectangular frame at y, pulled down to a point
 * `drop` below its centre, the frame turned by ang about +y. Both faces drawn.
 */
export function funnel(M: Modern, x: number, y: number, z: number, w: number, d: number, drop: number, ang: number, o: { mat?: MKey; frame?: MKey; seg?: number } = {}) {
  const mat = o.mat ?? 'membrane', frame = o.frame ?? 'steel', seg = o.seg ?? 4;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const W = (u: number, v: number, yy: number): V3 => [x + u * ca - v * sa, yy, z + u * sa + v * ca];
  const corners: [number, number][] = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  // each side of the frame: a curved panel from the frame edge down to the low point, in seg strips
  for (let i = 0; i < 4; i++) {
    const [ua, va] = corners[i], [ub, vb] = corners[(i + 1) % 4];
    for (let k = 0; k < seg; k++) {
      const s0 = k / seg, s1 = (k + 1) / seg;
      // a point on the panel: lerp along the edge (s) and towards the centre (r), with a sagging curve
      const Pp = (s: number, r: number): V3 => {
        const u = (ua + (ub - ua) * s) * (1 - r), v = (va + (vb - va) * s) * (1 - r);
        const yy = y - drop * Math.pow(r, 0.55) + 0.25 * (1 - r) * Math.sin(Math.PI * s);
        return W(u, v, yy);
      };
      for (let j = 0; j < 3; j++) {
        const r0 = j / 3, r1 = (j + 1) / 3;
        M.G.quad(mat, Pp(s0, r0), Pp(s1, r0), Pp(s1, r1), Pp(s0, r1), [0, 1, 0], true);
      }
    }
    M.G.beam(frame, W(ua, va, y + 0.1), W(ub, vb, y + 0.1), 0.18, 0.18);
  }
  // the downpipe at the low point
  const lo = W(0, 0, y - drop);
  M.G.post(frame, lo[0], lo[2], y - drop - 0.6, y - drop + 0.2, 0.16, 0.16, 6);
}

export interface MembraneOpts { mat?: MKey; oculus?: MKey | null; ribs?: MKey; masts?: number; sag?: number }

/**
 * A ribbed tensile roof between an outer ring at y and a raised inner (oculus) ring at yIn: the membrane rises in
 * ridges to `masts` high points round the edge and sags between them; the oculus is glazed.
 */
export function membrane(M: Modern, outer: V2[], y: number, inner: V2[], yIn: number, o: MembraneOpts = {}) {
  const n = outer.length, mat = o.mat ?? 'membrane', masts = o.masts ?? 12, sag = o.sag ?? 0.9;
  if (inner.length !== n) return;
  const rows = 4;
  const P = (i: number, r: number): V3 => {
    const a = outer[i % n], b = inner[i % n];
    // ridges over the masts: the outer edge rises between scallops
    const phase = ((i % n) / n) * masts;
    const ridge = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
    const yy = y + (yIn - y) * Math.pow(r, 0.8) + (1 - r) * ridge * 1.2 - Math.sin(Math.PI * r) * sag * (1 - ridge);
    return [a[0] + (b[0] - a[0]) * r, yy, a[1] + (b[1] - a[1]) * r];
  };
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < rows; k++) {
      const r0 = k / rows, r1 = (k + 1) / rows;
      M.G.quad(mat, P(i, r0), P(i + 1, r0), P(i + 1, r1), P(i, r1), [0, 1, 0], true);
    }
  }
  // the oculus ring and its glass
  const ribs = o.ribs ?? 'steel';
  for (let i = 0; i < n; i++) {
    const a = inner[i], b = inner[(i + 1) % n];
    M.G.beam(ribs, [a[0], yIn + 0.15, a[1]], [b[0], yIn + 0.15, b[1]], 0.35, 0.35);
  }
  if (o.oculus !== null) M.G.cap(o.oculus ?? 'glass@0.4', inner, yIn + 0.3, 1);
  // masts at the high points round the edge, with ties
  for (let m = 0; m < masts; m++) {
    const i = Math.round((m / masts) * n) % n, p = outer[i];
    M.G.post(ribs, p[0], p[1], y - 2, y + 3.2, 0.18, 0.14, 6);
  }
}

// ================================================================================================== signs

/** A 5 x 7 block alphabet (rows top to bottom, '#' filled). Narrow glyphs are 1 or 3 wide. */
export const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.###.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  J: ['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '&': ['.##..', '#..#.', '#.#..', '.#...', '#.#.#', '#..#.', '.##.#'],
  '-': ['...', '...', '...', '###', '...', '...', '...'],
  '.': ['.', '.', '.', '.', '.', '.', '#'],
  "'": ['#', '#', '.', '.', '.', '.', '.'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  ' ': ['...', '...', '...', '...', '...', '...', '...'],
};

/** Rectangles [col, row, w, h] (row 0 at the top) covering a glyph: horizontal runs merged down identical columns. */
const rectCache = new Map<string, [number, number, number, number][]>();
function glyphRects(ch: string): [number, number, number, number][] {
  const hit = rectCache.get(ch);
  if (hit) return hit;
  const rows = GLYPHS[ch] ?? GLYPHS[' '];
  // two decompositions (runs per row merged downwards, runs per column merged across); keep the one with fewer boxes
  const byRows = (): [number, number, number, number][] => {
    const out: [number, number, number, number][] = [];
    let open: [number, number, number, number][] = [];
    for (let r = 0; r < rows.length; r++) {
      const runs: [number, number][] = [];
      let c = 0;
      while (c < rows[r].length) {
        if (rows[r][c] !== '#') { c++; continue; }
        const s = c;
        while (c < rows[r].length && rows[r][c] === '#') c++;
        runs.push([s, c - s]);
      }
      const next: [number, number, number, number][] = [];
      for (const [s, w] of runs) {
        const o = open.find((q) => q[0] === s && q[2] === w);
        if (o) { o[3]++; next.push(o); } else { const q: [number, number, number, number] = [s, r, w, 1]; out.push(q); next.push(q); }
      }
      open = next;
    }
    return out;
  };
  const byCols = (): [number, number, number, number][] => {
    const out: [number, number, number, number][] = [];
    const W = rows[0].length;
    let open: [number, number, number, number][] = [];
    for (let c = 0; c < W; c++) {
      const runs: [number, number][] = [];
      let r = 0;
      while (r < rows.length) {
        if (rows[r][c] !== '#') { r++; continue; }
        const s = r;
        while (r < rows.length && rows[r][c] === '#') r++;
        runs.push([s, r - s]);
      }
      const next: [number, number, number, number][] = [];
      for (const [s, h] of runs) {
        const o = open.find((q) => q[1] === s && q[3] === h);
        if (o) { o[2]++; next.push(o); } else { const q: [number, number, number, number] = [c, s, 1, h]; out.push(q); next.push(q); }
      }
      open = next;
    }
    return out;
  };
  const a = byRows(), b = byCols();
  const best = b.length < a.length ? b : a;
  rectCache.set(ch, best);
  return best;
}

/** The width of one line of text at cap height h (letters 5 cells wide, a 1-cell gap, a 3-cell word space). */
export function textWidth(text: string, h: number, spacing = 1): number {
  const cell = h / 7;
  let w = 0;
  const chars = [...text.toUpperCase()];
  chars.forEach((ch, i) => { w += (GLYPHS[ch] ?? GLYPHS[' '])[0].length * cell; if (i < chars.length - 1) w += cell * spacing; });
  return w;
}

export interface SignOpts {
  /** centre of the text line's base on the wall, and the wall's outward normal */
  at: V2; y: number; n: V2;
  /** cap height, letter depth and material (lit copies glow in their own colour at night; 'sign' glows warm white) */
  h: number; depth?: number; mat?: MKey;
  /** a backing panel behind the letters, its padding and depth */
  panel?: MKey; pad?: number; panelDepth?: number;
  /** 'centre' (default), 'left' or 'right' of the at point */
  align?: 'centre' | 'left' | 'right';
  /** letter spacing in cells (default 1) and a lean of the letter strokes (0) */
  spacing?: number;
  /** fit the line into this width (shrinks h) */
  maxW?: number;
}

/**
 * The building's own name in plain block letters made of boxes (no textures, no logos), standing out of a wall.
 * Returns the width and height drawn.
 */
export function sign(M: Modern, text: string, o: SignOpts): { w: number; h: number } {
  let h = o.h;
  const sp = o.spacing ?? 1;
  let W = textWidth(text, h, sp);
  if (o.maxW && W > o.maxW) { h *= o.maxW / W; W = o.maxW; }
  const cell = h / 7, depth = o.depth ?? Math.max(0.12, cell * 0.9), mat = o.mat ?? 'sign';
  const [nx, nz] = o.n, tx = nz, tz = -nx; // along the wall, reading left to right as seen from outside
  const start = o.align === 'left' ? 0 : o.align === 'right' ? -W : -W / 2;
  const pd = o.panelDepth ?? 0.25;
  if (o.panel) {
    const pad = o.pad ?? cell * 2.2;
    const c: V2 = [o.at[0] + tx * (start + W / 2), o.at[1] + tz * (start + W / 2)];
    M.onWall(M.unit('proud', o.panel), c[0], o.y - pad, c[1], o.n, W + 2 * pad, h + 2 * pad, pd);
  }
  const base = o.panel ? pd : 0;
  let x = start;
  for (const ch of [...text.toUpperCase()]) {
    const rows = GLYPHS[ch] ?? GLYPHS[' '];
    const gw = rows[0].length;
    for (const [c, r, w, hh] of glyphRects(ch)) {
      const u = x + (c + w / 2) * cell;
      const y0 = o.y + (7 - r - hh) * cell;
      const p: V2 = [o.at[0] + tx * u + nx * base, o.at[1] + tz * u + nz * base];
      M.onWall(M.unit('proud', mat), p[0], y0, p[1], o.n, w * cell, hh * cell, depth);
    }
    x += gw * cell + cell * sp;
  }
  return { w: W, h };
}

export interface BandOpts { back?: MKey | null; mats?: MKey[]; off?: number; gap?: number; seed?: number }

/** Generic lit shop signs on a fascia from u0 to u1 at y, h tall: blocks of varying width and colour, no text. */
export function signBand(M: Modern, e: Edge, u0: number, u1: number, y: number, h: number, o: BandOpts = {}) {
  const off = o.off ?? 0.06;
  if (o.back !== null) M.wallQuad(o.back ?? 'darkSteel', e, u0, u1, y, y + h, off);
  const mats = o.mats ?? ['sign', 'sign', 'white@0.9', 'red@0.9', 'paintYellow@0.8', 'paintBlue@0.8', 'paintOrange@0.8'];
  let u = u0 + 0.6 + M.rand() * 2;
  while (u < u1 - 1.5) {
    const w = Math.min(u1 - 0.6 - u, 2.5 + M.rand() * 6), hh = h * (0.45 + M.rand() * 0.35);
    if (w < 1.2) break;
    const m = mats[Math.floor(M.rand() * mats.length)];
    M.wallBox(m, e, u, u + w, y + (h - hh) / 2, y + (h + hh) / 2, 0.12, off);
    u += w + (o.gap ?? 1.5) + M.rand() * 3;
  }
}

/** An LED screen (lit, in one of a few colours) in a dark frame, centred at u along the edge, its bottom at y. */
export function screen(M: Modern, e: Edge, u: number, y: number, w: number, h: number, o: { mat?: MKey; off?: number } = {}) {
  const off = o.off ?? 0.08;
  M.wallBox('black', e, u - w / 2 - 0.25, u + w / 2 + 0.25, y - 0.25, y + h + 0.25, 0.25, off);
  const mats: MKey[] = ['paintBlue@0.9', 'white@0.8', 'paintOrange@0.8', 'paintCyan@0.8', 'paintPink@0.8'];
  M.wallQuad(o.mat ?? mats[Math.floor(M.rand() * mats.length)], e, u - w / 2, u + w / 2, y, y + h, off + 0.27);
}

/** A lit strip between two points (LED outlines), w thick. */
export function ledLine(M: Modern, a: V3, b: V3, mat: MKey, w = 0.18) { M.G.beam(mat, a, b, w, w); }

/** Lit strips along every edge of a ring at height y (a lit roof edge). */
export function outline(M: Modern, ring: V2[], y: number, mat: MKey, w = 0.2, off = 0.1) {
  for (const e of ringEdges(ring, 0.3)) {
    const p = at(e, 0, off), q = at(e, e.len, off);
    M.G.beam(mat, [p[0], y, p[1]], [q[0], y, q[1]], w, w);
  }
}

/** Small uplights at the foot of a facade, every step metres from u0 to u1 (lamp material). */
export function uplights(M: Modern, e: Edge, u0: number, u1: number, y: number, step = 6) {
  const key = M.unit('box', 'lamp', false);
  for (let u = u0; u <= u1; u += step) { const p = at(e, u, 0.6); M.put(key, p[0], y, p[1], 0, 0.35, 0.25, 0.35); }
}

// ================================================================================================== lights

/** A red obstruction light on a short post. */
export function aviation(M: Modern, x: number, y: number, z: number) {
  M.G.post('darkSteel', x, z, y, y + 0.9, 0.05, 0.05, 4);
  M.G.box('aviationRed', x, y + 1.05, z, 0.45, 0.35, 0.45);
}

/** Aviation lights at the corners of a roof outline (every corner with a turn over 30 degrees, at most 8). */
export function aviationRoof(M: Modern, ring: V2[], y: number) {
  const es = ringEdges(ring, 1);
  let n = 0;
  for (let i = 0; i < es.length && n < 8; i++) {
    const a = es[i], b = es[(i + 1) % es.length];
    const turn = Math.abs(a.t[0] * b.t[1] - a.t[1] * b.t[0]);
    if (turn < 0.5) continue;
    const p = inset([a.b], 0)[0];
    aviation(M, p[0] - (a.n[0] + b.n[0]) * 0.4, y, p[1] - (a.n[1] + b.n[1]) * 0.4);
    n++;
  }
}

/** A helipad: a raised round pad with the H, its edge lights and a safety net ring. */
export function helipad(M: Modern, cx: number, y: number, cz: number, r: number) {
  M.G.post('darkConcrete', cx, cz, y, y + 1.2, r, r, 20);
  M.G.post('tarmac', cx, cz, y + 1.2, y + 1.25, r - 0.3, r - 0.3, 20);
  const ring: V2[] = ellipse([cx, cz], r - 1.2, r - 1.2, 20);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    if (i % 2 === 0) M.G.beam('marking', [a[0], y + 1.27, a[1]], [b[0], y + 1.27, b[1]], 0.35, 0.03);
    if (i % 4 === 0) M.G.box('lampGreen', a[0], y + 1.35, a[1], 0.25, 0.15, 0.25);
  }
  // the H, lying flat
  const hc = r * 0.5, cell = hc / 7;
  for (const [c, rr, w, hh] of glyphRects('H')) {
    const u = (c + w / 2) * cell - (5 * cell) / 2, v = (rr + hh / 2) * cell - 3.5 * cell;
    M.G.box('marking', cx + u, y + 1.28, cz + v, w * cell, 0.02, hh * cell);
  }
}

// ================================================================================================== generic blocks

export type BlockType = 'glassOffice' | 'darkGlass' | 'punchedOffice' | 'apartment' | 'retail' | 'parking' | 'plant' | 'house' | 'shed';

export interface BlockOpts {
  /** base level (default the ground at the ring's centre); the walls start 1.5 m below the lowest ground */
  y0?: number;
  /** storey height, facade colours */
  floor?: number; wall?: MKey; glass?: MKey; roof?: MKey;
  /** parapet height (default by type); rooftop plant (default for offices) */
  parapet?: number; plant?: boolean;
  /** override the facade spec entirely */
  facade?: Facade;
  /** apartment and house wall colours to pick from */
  palette?: MKey[];
}

const HOUSE_WASHES: MKey[] = ['offwhite', 'cream', 'white', 'pinkWash', 'sand', 'paintYellow', 'paintCyan', 'stone'];

/**
 * Any footprint at its measured height h with a facade type: the plain buildings of an "inside" site (an IT
 * campus, a mall compound, a residential complex). Small footprints get cheaper facades.
 */
export function block(M: Modern, ring: V2[], h: number, type: BlockType, o: BlockOpts = {}) {
  if (ring.length < 3 || h < 1) return;
  const g = M.under(ring), y0 = o.y0 ?? g.mid, base = g.lo - 1.5, top = y0 + h;
  const A = ringArea(ring), small = A < 250;
  const pick = <T,>(xs: T[]): T => xs[Math.floor(M.rand() * xs.length)];
  switch (type) {
    case 'glassOffice':
    case 'darkGlass': {
      const f = o.facade ?? { ...(type === 'darkGlass' ? PRESETS.darkGlass : PRESETS.glassOffice), ...(o.glass ? { glass: o.glass } : {}), floor: o.floor ?? 3.9, mullion: small ? 0 : 1.8 };
      // a ground storey in dark glass, the office floors above
      mass(M, ring, y0, top, { facade: f, facadeFrom: y0 + Math.min(1.2, h * 0.1), body: o.wall ?? f.wall, parapet: o.parapet ?? 1.2, base, roof: o.roof ?? 'concrete', coping: 'steel' });
      if ((o.plant ?? true) && A > 600) plant(M, inset(ring, 3), top, { density: 0.25 });
      if (A > 900) { const c = centreOf(ring); core(M, c[0], c[1], 7, 5, top, 4); }
      if (top > 60) aviationRoof(M, ring, top + 1.2);
      return;
    }
    case 'punchedOffice': {
      const f = o.facade ?? { ...PRESETS.punchedOffice, wall: o.wall ?? 'cladding', ...(o.glass ? { glass: o.glass } : {}), floor: o.floor ?? 3.7 };
      mass(M, ring, y0, top, { facade: small ? { ...f, kind: 'ribbon', band: 1.5 } : f, parapet: o.parapet ?? 1.0, base, roof: o.roof ?? 'concrete' });
      if ((o.plant ?? true) && A > 600) plant(M, inset(ring, 3), top, { density: 0.22 });
      if (top > 60) aviationRoof(M, ring, top + 1);
      return;
    }
    case 'apartment': {
      const wall = o.wall ?? pick(o.palette ?? ['offwhite', 'white', 'cream', 'offwhite']);
      const f = o.facade ?? { ...PRESETS.apartment, wall, floor: o.floor ?? 3.0, balcony: small ? 0 : 0.35 };
      mass(M, ring, y0, top, { facade: f, parapet: o.parapet ?? 1.1, base, roof: o.roof ?? 'concrete' });
      const c = centreOf(ring);
      if (A > 300) core(M, c[0], c[1], 4.5, 4, top, 3.2, { mat: wall });
      tanks(M, [[c[0] + 3.5, c[1] + 2], [c[0] - 3.5, c[1] - 2]], top, 'black');
      if (top > 60) aviationRoof(M, ring, top + 1.1);
      return;
    }
    case 'retail': {
      // a glazed ground storey with shop signs, and on taller blocks ribbon glazing on the floors above
      const wall = o.wall ?? 'cladding', gf = Math.min(5.2, h - 0.6);
      mass(M, ring, y0, top, { facade: null, parapet: o.parapet ?? 1.0, base, roof: o.roof ?? 'concrete', body: wall });
      for (const e of ringEdges(ring, 6)) {
        facade(M, e, y0, y0 + gf, { ...PRESETS.retail, wall });
        if (h > 8) facade(M, e, y0 + gf + 0.4, top - 0.4, { kind: 'ribbon', wall, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.6, mode: 'retail', floor: 4.5, band: 1.6, bay: 5 });
      }
      return;
    }
    case 'parking': {
      const fh = o.floor ?? 3.2, lv = Math.max(1, Math.round(h / fh));
      parkingDeck(M, ring, y0, lv, h / lv, { base });
      return;
    }
    case 'plant': {
      mass(M, ring, y0, top, { facade: { ...PRESETS.plant, wall: o.wall ?? 'darkConcrete' }, body: o.wall ?? 'concrete', parapet: o.parapet ?? 0.6, base, roof: o.roof ?? 'darkConcrete' });
      plant(M, inset(ring, 1.5), top, { density: 0.5, kinds: ['ahu', 'chiller', 'tower'] });
      return;
    }
    case 'house': {
      const wall = o.wall ?? pick(o.palette ?? HOUSE_WASHES);
      mass(M, ring, y0, top, { facade: { kind: 'ribbon', wall, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.45, mode: 'home', floor: 3.1, band: 1.6, bay: 3 }, parapet: o.parapet ?? 0.9, base, roof: o.roof ?? 'concrete' });
      const c = centreOf(ring);
      if (A > 40) tanks(M, [c], top, M.rand() < 0.6 ? 'black' : 'white');
      return;
    }
    case 'shed': {
      const wall = o.wall ?? 'cladding';
      M.G.walls(wall, ring, base, top - 1);
      const b = bbox(ring);
      const rise = Math.min(3, Math.min(b.x1 - b.x0, b.z1 - b.z0) * 0.12);
      skylightLikeRoof(M, ring, top - 1, rise, o.roof ?? 'roofBlue', wall);
      return;
    }
  }
}

/** A low ridge roof over a ring's oriented box (sheds). */
function skylightLikeRoof(M: Modern, ring: V2[], y: number, rise: number, roof: MKey, gable: MKey) {
  const ang = edgeAngle(ring), ca = Math.cos(ang), sa = Math.sin(ang);
  let v0 = Infinity, v1 = -Infinity;
  for (const [x, z] of ring) { const v = -x * sa + z * ca; v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const vc = (v0 + v1) / 2, half = (v1 - v0) / 2 || 1;
  const hAt = (p: V2) => y + rise * (1 - Math.abs((-p[0] * sa + p[1] * ca) - vc) / half);
  for (const [a, b, c] of triangulate(ring)) {
    // split each triangle at the ridge line so the roof follows the ridge exactly
    const pts = [a, b, c];
    const side = pts.map((p) => (-p[0] * sa + p[1] * ca) - vc);
    if (side.every((s) => s >= 0) || side.every((s) => s <= 0)) {
      M.G.triF(roof, [a[0], hAt(a), a[1]], [b[0], hAt(b), b[1]], [c[0], hAt(c), c[1]], [0, 1, 0]);
      continue;
    }
    // fan from the centroid as an approximation where a triangle straddles the ridge
    const m: V2 = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
    for (let i = 0; i < 3; i++) {
      const p = pts[i], q = pts[(i + 1) % 3];
      M.G.triF(roof, [p[0], hAt(p), p[1]], [q[0], hAt(q), q[1]], [m[0], hAt(m), m[1]], [0, 1, 0]);
    }
  }
  M.G.walls(gable, ring, y, (p) => hAt(p), 4);
}

/** The material name of an MKey (drops the '@k' of floodlit copies). */
export function baseMat(m: MKey): MatName { const i = m.indexOf('@'); return (i < 0 ? m : m.slice(0, i)) as MatName; }
