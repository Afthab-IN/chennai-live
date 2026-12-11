// Shared helpers for the two mofussil bus termini (cmbt, kilambakkam_terminus). Never loaded as a landmark.
//
//  - Fleet: parked buses as instanced unit parts, one set per livery, at the real size of a 12 m single-decker
//    (12.0 by 2.6 by 3.2 m), with no logos. Unit frame: nose towards +x, wheels on y = 0.
//  - Liveries of the state and city fleets in the kit's palette. The colours follow the service lists in the
//    Wikipedia articles on MTC (Chennai), TNSTC and SETC (Tamil Nadu): MTC ordinary buses brown and cream, the
//    "pink" ordinary buses brown and cream with pink fronts and backs, MTC deluxe red; TNSTC mofussil buses in the new
//    blue-grey or the old green-cream livery; SETC sleepers and AC buses white, the Classic green; private omni buses
//    (contract carriages) in their own colours, drawn here white with a coloured skirt.
//  - Saw-tooth bus bays along a platform edge: the teeth of the kerb and the parked-bus poses.
//  - High-mast lights, street lamps, parked cars and autorickshaws, footprint buildings and sheds, and the tiles'
//    suppression test.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { Geo, Inst, type MKey, type V2, type V3, inside, ringDist } from './_airport';

// ------------------------------------------------------------------------------------------------ liveries

export type Livery = 'mtc' | 'mtcPink' | 'mtcDeluxe' | 'tnstc' | 'tnstcOld' | 'setc' | 'setcClassic' | 'omni' | 'omniBlue' | 'interstate';

interface LiverySpec {
  /** upper body (round the window line and above), lower skirt, a thin waist stripe, roof, front and back */
  body: MKey; skirt: MKey; stripe: MKey; roof: MKey; ends?: MKey; endsUpper?: MKey;
}

const LIVERIES: Record<Livery, LiverySpec> = {
  // MTC ordinary city service: brown and cream ("brown-cream" in the MTC service list): brown roof and roof band,
  // cream-yellow lower body with a brown waist stripe (as the Commons photographs at Koyambedu show)
  mtc: { body: 'paintMaroon', skirt: 'ochre', stripe: 'paintMaroon', roof: 'paintMaroon' },
  // MTC ordinary "pink" service, free for women: brown and cream with the front and back in pink
  mtcPink: { body: 'paintMaroon', skirt: 'ochre', stripe: 'paintMaroon', roof: 'paintMaroon', ends: 'paintPink', endsUpper: 'paintPink' },
  // MTC deluxe: red
  mtcDeluxe: { body: 'busRed', skirt: 'busRed', stripe: 'busWhite', roof: 'busWhite' },
  // TNSTC mofussil, new livery: blue and grey
  tnstc: { body: 'busBlue', skirt: 'steel', stripe: 'busWhite', roof: 'busWhite' },
  // TNSTC mofussil, old livery: green and cream
  tnstcOld: { body: 'cream', skirt: 'busGreen', stripe: 'busGreen', roof: 'cream' },
  // SETC sleepers and AC seaters: white, with the corporation's green low on the body
  setc: { body: 'busWhite', skirt: 'busGreen', stripe: 'busWhite', roof: 'busWhite' },
  // SETC Classic: green
  setcClassic: { body: 'busGreen', skirt: 'busGreen', stripe: 'busWhite', roof: 'busWhite' },
  // private omni buses (contract carriages): illustrated, white with a coloured skirt
  omni: { body: 'busWhite', skirt: 'paintMaroon', stripe: 'paintOrange', roof: 'busWhite' },
  omniBlue: { body: 'busWhite', skirt: 'boxBlue', stripe: 'busWhite', roof: 'busWhite' },
  // buses from the neighbouring states (illustrated): red and white
  interstate: { body: 'busWhite', skirt: 'busRed', stripe: 'busRed', roof: 'busWhite' },
};

export const BUS_L = 12.0, BUS_W = 2.6, BUS_H = 3.2;

/** An open band round the bus body from y0 to y1: two sides, and the ends in their own material (null skips). */
function band(G: Geo, side: MKey | null, ends: MKey | null, y0: number, y1: number, L: number, W: number) {
  const x0 = -L / 2, x1 = L / 2, z0 = -W / 2, z1 = W / 2;
  if (side) {
    G.quad(side, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    G.quad(side, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]);
  }
  if (ends) {
    G.quad(ends, [x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]);
    G.quad(ends, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
  }
}

/** The unit parts of one livery (about 40 triangles a bus). */
function busUnit(kit: Kit, lv: LiverySpec, glass: MKey): { m: MKey; geo: THREE.BufferGeometry }[] {
  const G = new Geo(kit);
  const L = BUS_L, W = BUS_W;
  band(G, 'black', 'black', 0.12, 0.62, L - 0.9, W - 0.22); // running gear and the shadow under the body
  band(G, lv.skirt, lv.ends ?? lv.skirt, 0.62, 1.42, L, W);
  band(G, lv.stripe, null, 0.98, 1.12, L + 0.04, W + 0.04);
  band(G, glass, glass, 1.42, 2.42, L - 0.04, W - 0.04);
  band(G, lv.body, lv.endsUpper ?? lv.body, 2.42, BUS_H - 0.12, L, W);
  // roof, slightly inset, and a low roof pod
  G.quad(lv.roof, [-L / 2, BUS_H - 0.12, -W / 2], [L / 2, BUS_H - 0.12, -W / 2], [L / 2, BUS_H - 0.12, W / 2], [-L / 2, BUS_H - 0.12, W / 2], [0, 1, 0]);
  G.box(lv.roof, -1.2, BUS_H - 0.02, 0, 3.2, 0.2, 1.7);
  const out: { m: MKey; geo: THREE.BufferGeometry }[] = [];
  for (const m of new Set<MKey>(['black', lv.skirt, lv.ends ?? lv.skirt, lv.stripe, glass, lv.body, lv.endsUpper ?? lv.body, lv.roof])) {
    const g = G.take(m);
    if (g) out.push({ m, geo: g });
  }
  return out;
}

/**
 * Parked buses, instanced per livery and part. add() takes the bus centre on the ground and the heading of its nose.
 * A share of them have their saloon lights on at night (windowLit glass); the rest have dark glass.
 */
export class Fleet {
  private I: Inst;
  private keys = new Map<string, string[]>();
  count = 0;
  constructor(readonly kit: Kit) { this.I = new Inst(kit); }
  private ensure(lv: Livery, lit: boolean): string[] {
    const k = `${lv}:${lit ? 'lit' : 'dark'}`;
    let ks = this.keys.get(k);
    if (ks) return ks;
    ks = [];
    for (const { m, geo } of busUnit(this.kit, LIVERIES[lv], lit ? 'windowLit' : 'darkGlass')) {
      const key = `bus:${lv}:${m}`;
      this.I.unit(key, geo, m);
      ks.push(key);
    }
    this.keys.set(k, ks);
    return ks;
  }
  add(lv: Livery, x: number, y: number, z: number, dx: number, dz: number, lit = false) {
    const yaw = Math.atan2(-dz, dx);
    for (const key of this.ensure(lv, lit)) this.I.at(key, x, y, z, yaw);
    this.count++;
  }
  /**
   * A parked car (4.4 by 1.8 m, its body in one of a few common colours) or an autorickshaw (2.7 by 1.4 m, yellow
   * with the black hood of Chennai's autos), nose towards (dx, dz).
   */
  car(kind: 'car' | 'auto', x: number, y: number, z: number, dx: number, dz: number, colour: MKey = 'busWhite') {
    const key = `${kind}:${colour}`;
    if (!this.keys.has(key)) {
      const G = new Geo(this.kit);
      if (kind === 'car') {
        G.box(colour, 0, 0.62, 0, 4.4, 0.72, 1.8);
        G.box('darkGlass', -0.25, 1.22, 0, 2.3, 0.5, 1.66);
        G.box(colour, -0.25, 1.5, 0, 2.1, 0.06, 1.6);
        G.box('black', 0, 0.2, 0, 3.8, 0.4, 1.6);
      } else {
        G.box('paintYellow', 0.1, 0.62, 0, 2.6, 0.75, 1.36);
        G.box('black', -0.25, 1.32, 0, 1.9, 0.7, 1.4);
        G.box('black', 0, 0.16, 0, 2.2, 0.32, 1.1);
      }
      const ks: string[] = [];
      for (const m of [colour, 'darkGlass', 'black', 'paintYellow'] as MKey[]) {
        const geo = G.take(m);
        if (!geo) continue;
        const k = `${kind}:${colour}:${m}`;
        this.I.unit(k, geo, m);
        ks.push(k);
      }
      this.keys.set(key, ks);
    }
    const yaw = Math.atan2(-dz, dx);
    for (const k of this.keys.get(key)!) this.I.at(k, x, y, z, yaw);
  }
  build(group: THREE.Object3D) { this.I.build(group); }
}

/** Car body colours (illustrated), mostly white and silver as in Chennai's car parks. */
export const CAR_COLOURS: MKey[] = ['busWhite', 'busWhite', 'steel', 'steel', 'darkSteel', 'busRed', 'boxBlue', 'black'];

/** A weighted pick from a mix of liveries. */
export function pickLivery(r: () => number, mix: [Livery, number][]): Livery {
  let s = 0;
  for (const [, w] of mix) s += w;
  let t = r() * s;
  for (const [lv, w] of mix) { t -= w; if (t <= 0) return lv; }
  return mix[mix.length - 1][0];
}

// ------------------------------------------------------------------------------------------------ bays

export interface Bay {
  /** middle of the kerb face the nose stops at, and the heading of the parked bus (towards the platform) */
  nose: V2; dir: V2;
  /** centre of the parked bus */
  at: V2;
}

/**
 * Saw-tooth bays along a straight platform edge from a to b, the driving direction along the lane, with out the unit
 * normal from the platform into the lane. Each bay's kerb face stands square to the bus, which pulls in at theta
 * (radians from the edge) with its nose to the platform. Returns the kerb teeth (plan triangles) and the bays.
 */
export function sawtooth(a: V2, b: V2, out: V2, n: number, theta: number, pad = 0): { teeth: [V2, V2, V2][]; bays: Bay[] } {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const p = (len - 2 * pad) / n, s = Math.sin(theta), c = Math.cos(theta);
  const g: V2 = [s * t[0] + c * out[0], s * t[1] + c * out[1]];
  const f: V2 = [c * t[0] - s * out[0], c * t[1] - s * out[1]];
  const teeth: [V2, V2, V2][] = [], bays: Bay[] = [];
  for (let i = 0; i < n; i++) {
    const A: V2 = [a[0] + t[0] * (pad + i * p), a[1] + t[1] * (pad + i * p)];
    const B: V2 = [A[0] + g[0] * p * s, A[1] + g[1] * p * s];
    const C: V2 = [A[0] + t[0] * p, A[1] + t[1] * p];
    teeth.push([A, B, C]);
    const nose: V2 = [A[0] + g[0] * p * s * 0.5, A[1] + g[1] * p * s * 0.5];
    const k = BUS_L / 2 + 0.45;
    bays.push({ nose, dir: f, at: [nose[0] - f[0] * k, nose[1] - f[1] * k] });
  }
  return { teeth, bays };
}

/** Kerb teeth as low prisms from y0 to y1 (top faces up, the two open faces outwards). */
export function teethGeo(G: Geo, m: MKey, teeth: [V2, V2, V2][], y0: number, y1: number | ((p: V2) => number)) {
  const Y = (p: V2) => (typeof y1 === 'number' ? y1 : y1(p));
  for (const [A, B, C] of teeth) {
    G.triF(m, [A[0], Y(A), A[1]], [B[0], Y(B), B[1]], [C[0], Y(C), C[1]], [0, 1, 0]);
    const mid: V2 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    for (const [p, q] of [[A, B], [B, C]] as [V2, V2][]) {
      const e: V2 = [(p[0] + q[0]) / 2 - mid[0], (p[1] + q[1]) / 2 - mid[1]];
      G.quad(m, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], Y(q), q[1]], [p[0], Y(p), p[1]], [e[0], 0, e[1]]);
    }
  }
}

// ------------------------------------------------------------------------------------------------ lights

/**
 * High-mast floodlights for the bus aprons: a tapered steel pole and a ring of lamps (lit at night), instanced.
 * The heads are drawn a little larger than life, as the city's street lamps are, so they read at night.
 */
export class Masts {
  private I: Inst;
  constructor(readonly kit: Kit) {
    this.I = new Inst(kit);
    this.I.unit('mast:pole', new THREE.CylinderGeometry(0.16, 0.34, 1, 6, 1, true).translate(0, 0.5, 0), 'steel');
    const head = new THREE.CylinderGeometry(1.5, 1.2, 0.7, 8, 1, false).translate(0, 0.1, 0);
    this.I.unit('mast:head', head, 'lamp');
    this.I.unit('mast:base', new THREE.CylinderGeometry(0.55, 0.65, 1.6, 6, 1, false).translate(0, -0.3, 0), 'concrete');
    // the pool of light under the head at night (an additive cone, no shadow)
    this.I.unit('mast:beam', new THREE.CylinderGeometry(0.04, 1, 1, 14, 1, true).translate(0, 0.5, 0), 'beam', false);
    this.I.unit('pole:pole', new THREE.CylinderGeometry(0.07, 0.11, 1, 5, 1, true).translate(0, 0.5, 0), 'darkSteel');
    this.I.unit('pole:head', new THREE.BoxGeometry(1.4, 0.28, 0.55).translate(0.55, 0, 0), 'lamp');
  }
  /** A high mast h metres tall standing on ground y. */
  mast(x: number, y: number, z: number, h = 24, pool = 0) {
    this.I.at('mast:pole', x, y, z, 0, 1, h, 1);
    this.I.at('mast:head', x, y + h, z);
    this.I.at('mast:base', x, y, z);
    if (pool > 0) this.I.at('mast:beam', x, y + 0.2, z, 0, pool, h - 0.4, pool);
  }
  /** A street lamp, its arm reaching towards yaw. */
  pole(x: number, y: number, z: number, yaw: number, h = 9) {
    this.I.at('pole:pole', x, y - 0.3, z, 0, 1, h + 0.3, 1);
    this.I.at('pole:head', x, y + h, z, yaw);
  }
  build(group: THREE.Object3D) { this.I.build(group); }
}

// ------------------------------------------------------------------------------------------------ buildings

/** Area-weighted centroid of a ring. */
export function centre(r: V2[]): V2 {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], k = p[0] * q[1] - q[0] * p[1];
    a += k; cx += (p[0] + q[0]) * k; cz += (p[1] + q[1]) * k;
  }
  if (Math.abs(a) < 1e-6) { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; }
  return [cx / (3 * a), cz / (3 * a)];
}

/**
 * Whether the city tiles leave this footprint to the model: suppression "inside" drops every building whose centroid
 * lies inside the site outline grown by 4 m (scripts/build_tiles.py). Footprints outside stay in the tiles.
 */
export function suppressed(site: V2[], ring: V2[], grow = 4): boolean {
  const c = centre(ring);
  return inside(c, site) || ringDist(c, site) <= grow;
}

export interface BoxStyle {
  wall: MKey; roof: MKey;
  /** window strips per floor (null for none), floor height */
  win?: MKey | null; floor?: number;
  /** a parapet band at the top in this material */
  cap?: MKey;
}

/**
 * A plain building on a footprint: walls from y0 (below ground) to the roof at top, a flat roof, a coping band and
 * window strips on each floor of the longer walls.
 */
export function footprintBox(G: Geo, ring: V2[], y0: number, base: number, top: number, st: BoxStyle) {
  G.walls(st.wall, ring, y0, top);
  G.cap(st.roof, ring, top, 1);
  if (st.cap) {
    // a thin coping band just proud of the walls
    const s = Math.sign(ringArea(ring)) || 1;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.5) continue;
      const n = outN(a, b, s), o = 0.06;
      G.quad(st.cap, [a[0] + n[0] * o, top - 0.45, a[1] + n[1] * o], [b[0] + n[0] * o, top - 0.45, b[1] + n[1] * o],
        [b[0] + n[0] * o, top + 0.05, b[1] + n[1] * o], [a[0] + n[0] * o, top + 0.05, a[1] + n[1] * o], [n[0], 0, n[1]]);
    }
  }
  if (st.win && top - base > 3.2) {
    const fh = st.floor ?? 3.4;
    const floors = Math.max(1, Math.floor((top - base - 0.8) / fh));
    const s = Math.sign(ringArea(ring)) || 1;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 4) continue;
      const n = outN(a, b, s), o = 0.05, k = Math.min(0.6, 1.2 / len);
      const p: V2 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], q: V2 = [b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k];
      for (let f = 0; f < floors; f++) {
        const ya = base + f * fh + 1.0, yb = ya + Math.min(1.5, fh - 1.6);
        G.quad(st.win, [p[0] + n[0] * o, ya, p[1] + n[1] * o], [q[0] + n[0] * o, ya, q[1] + n[1] * o],
          [q[0] + n[0] * o, yb, q[1] + n[1] * o], [p[0] + n[0] * o, yb, p[1] + n[1] * o], [n[0], 0, n[1]]);
      }
    }
  }
}

export function ringArea(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}
export function outN(a: V2, b: V2, s: number): V2 {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  return s > 0 ? [dz / l, -dx / l] : [-dz / l, dx / l];
}

/** A shed with a low ridge roof along its longer side (oriented box fit to a four-cornered footprint). */
export function shed(G: Geo, ring: V2[], y0: number, eave: number, rise: number, wall: MKey, roof: MKey) {
  if (ring.length !== 4) { footprintBox(G, ring, y0, eave - 3, eave, { wall, roof }); return; }
  const [a, b, c, d] = ring;
  const lab = Math.hypot(b[0] - a[0], b[1] - a[1]), lbc = Math.hypot(c[0] - b[0], c[1] - b[1]);
  // ridge along the longer pair of sides
  const [p, q, r, s] = lab >= lbc ? [a, b, c, d] : [b, c, d, a];
  const m1: V2 = [(s[0] + p[0]) / 2, (s[1] + p[1]) / 2], m2: V2 = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2];
  G.walls(wall, ring, y0, eave);
  const top = eave + rise, ctr: V3 = [(a[0] + c[0]) / 2, eave, (a[1] + c[1]) / 2];
  const up = (u: V2, y: number): V3 => [u[0], y, u[1]];
  const hint = (pts: V3[]): V3 => { let x = 0, z = 0; for (const t of pts) { x += t[0] / pts.length; z += t[2] / pts.length; } return [x - ctr[0], 1.5, z - ctr[2]]; };
  const s1 = [up(p, eave), up(q, eave), up(m2, top), up(m1, top)];
  const s2 = [up(r, eave), up(s, eave), up(m1, top), up(m2, top)];
  G.quad(roof, s1[0], s1[1], s1[2], s1[3], hint(s1));
  G.quad(roof, s2[0], s2[1], s2[2], s2[3], hint(s2));
  G.triF(wall, up(q, eave), up(r, eave), up(m2, top), hint([up(q, eave), up(r, eave)]));
  G.triF(wall, up(s, eave), up(p, eave), up(m1, top), hint([up(s, eave), up(p, eave)]));
}
