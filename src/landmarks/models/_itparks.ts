// Shared parts for the OMR IT parks of Perungudi and Thoraipakkam (brigade_wtc, varalakshmi_tech_park, global_infocity,
// chennai_one_sez, asv_suntech_park, futura_it_park, bagmane_viva), built on _campus.ts and _modern.ts (never edited
// here). Never loaded as a landmark.
//
// SITE AND SUPPRESSION (what the tiles leave to the model, scripts/build_tiles.py and tiles_l0.py)
//   siteRings(kit, lm)            every part of the site outline in the model frame (lm.parts, else the ring)
//   claimed(sites, ring)          "inside": the footprint's centre lies inside a part or within 4 m of one
//   dropsSelf(site, ring)         "self": the footprint overlaps the site by more than half of the smaller area
//
// FRAMES
//   alignedNE(ring, east, north)  a footprint's own axes named by the compass: N(p) gives (n, e) metres along the axis
//                                 nearer north and the one nearer east; P(n, e) back to the model frame; box(n0, n1, e0, e1)
//                                 a rectangle square to the footprint (yards, plazas and car parks that line up with it)
//
// GENERIC BUILDINGS
//   rest(C, kit, lm, done, test, o)   every other mapped building the model owns (test), by size: booths, sheds,
//                                     small offices and plant blocks at their measured heights; mapped roofs (building
//                                     = roof) as canopies on posts
//   shedRoof(C, ring, h, o)           a flat canopy roof on steel posts over a footprint
//
// CONSTRUCTION SITES
//   hoarding(C, line, o)          painted sheet hoarding on posts along a line (gaps for gates), following the ground
//   excavator(C, x, z, yaw, o)    a tracked excavator: tracks, house, cab, boom, stick and bucket
//   heap(C, c, r, h, o)           a rubble or earth heap (a low irregular cone)
//   cabins(C, x, z, yaw, n, o)    a row of porta cabins (site office), stacked two high when n > 3
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import type { Landmark } from '../../data/types';
import type { Kit } from '../kit';
import {
  type Campus, type MKey, type Skin, type V2, at, axes, centreOf, edgeOf, inset, minor, ringArea, ringEdges, seat,
} from './_campus';
import { inside, ringDist } from './_airport';

// ================================================================================================== site

/** Every part of the site outline in the model frame: the parts of a multi-part site, else the ring. */
export function siteRings(kit: Kit, lm: Landmark): V2[][] {
  const parts = lm.parts ?? [];
  if (parts.length > 1) return parts.map((p) => kit.lineLocal(lm, p)).filter((r) => r.length >= 3);
  const r = kit.ringLocal(lm);
  return r.length >= 3 ? [r] : [];
}

/** "inside" suppression as the tiles apply it: the footprint's centre lies inside a part, or within grow metres. */
export function claimed(sites: V2[][], ring: V2[], grow = 4): boolean {
  const c = centreOf(ring);
  return sites.some((s) => inside(c, s) || ringDist(c, s) <= grow);
}

/** Share of a footprint's area inside a site outline (sampled on a grid about 1 m apart). */
export function shareInside(site: V2[], ring: V2[]): number {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const step = Math.max(0.5, Math.min(2, Math.sqrt(ringArea(ring)) / 12));
  let n = 0, k = 0;
  for (let x = x0 + step / 2; x < x1; x += step) {
    for (let z = z0 + step / 2; z < z1; z += step) {
      if (!inside([x, z], ring)) continue;
      n++;
      if (inside([x, z], site)) k++;
    }
  }
  return n ? k / n : 0;
}

/** "self" suppression as the tiles apply it: the overlap is more than half of the smaller of the two areas. */
export function dropsSelf(site: V2[], ring: V2[]): boolean {
  const a = ringArea(ring), s = ringArea(site);
  return shareInside(site, ring) * a > 0.5 * Math.min(a, s);
}

// ================================================================================================== frames

export interface NE {
  /** model frame to (n, e): metres along the footprint's axis nearer north, and along the one nearer east */
  N(p: V2): [number, number];
  /** (n, e) back to the model frame */
  P(n: number, e: number): V2;
  /** a rectangle square to the footprint, as a model-frame ring */
  box(n0: number, n1: number, e0: number, e1: number): V2[];
}

/** A footprint's own axes, named by the compass (so yards and plazas built in it line up with the buildings). */
export function alignedNE(ring: V2[], east: V2, north: V2): NE {
  const ax = axes(ring);
  const un = ax.ca * north[0] + ax.sa * north[1], vn = -ax.sa * north[0] + ax.ca * north[1];
  const useU = Math.abs(un) >= Math.abs(vn);
  const sn = (useU ? un : vn) >= 0 ? 1 : -1;
  const ue = ax.ca * east[0] + ax.sa * east[1], ve = -ax.sa * east[0] + ax.ca * east[1];
  const se = (useU ? ve : ue) >= 0 ? 1 : -1;
  const N = (p: V2): [number, number] => { const [u, v] = ax.U(p); return useU ? [sn * u, se * v] : [sn * v, se * u]; };
  const P = (n: number, e: number): V2 => (useU ? ax.P(sn * n, se * e) : ax.P(se * e, sn * n));
  return { N, P, box: (n0, n1, e0, e1) => [P(n0, e0), P(n0, e1), P(n1, e1), P(n1, e0)] };
}

// ================================================================================================== generic buildings

export interface RestOpts {
  /** facade of the taller small blocks, wall colour */
  tall?: Skin;
  wall?: MKey;
  /** ids another model builds (footprints on a shared boundary) */
  skip?: Set<string>;
  /** a per-feature height override (data corrections) */
  height?: (id: string, h: number) => number;
}

/** Every other mapped building the model owns, as small campus buildings at their measured heights. Returns the count. */
export function rest(C: Campus, kit: Kit, lm: Landmark, done: Set<string>, test: (ring: V2[]) => boolean, o: RestOpts = {}): number {
  let n = 0;
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint' || x.k === 'roof' || x.k === 'shrine')) {
    if (done.has(f.id) || o.skip?.has(f.id) || !f.ring || f.ring.length < 3 || !test(f.ring)) continue;
    done.add(f.id);
    let h = f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : 4);
    if (o.height) h = o.height(f.id, h);
    if (f.k === 'roof' || f.t?.building === 'roof') shedRoof(C, f.ring, h);
    else minor(C, f.ring, h, { tall: o.tall, wall: o.wall });
    n++;
  }
  return n;
}

/** A flat canopy roof on steel posts over a footprint (a mapped building = roof: a parking or loading canopy). */
export function shedRoof(C: Campus, ring: V2[], h: number, o: { roof?: MKey; post?: MKey; step?: number } = {}) {
  const M = C.M, st = seat(M, ring), top = st.y + Math.max(3, h);
  M.G.prism(o.roof ?? 'roofBlue', ring, top - 0.35, top, o.roof ?? 'roofBlue', 'steel');
  const post = M.unit('box', o.post ?? 'steel');
  for (const e of ringEdges(inset(ring, 0.6), 2)) {
    const k = Math.max(1, Math.round(e.len / (o.step ?? 6)));
    for (let j = 0; j < k; j++) {
      const p = at(e, (e.len * j) / k);
      M.put(post, p[0], M.g(p[0], p[1]) - 0.3, p[1], 0, 0.2, top - 0.35 - M.g(p[0], p[1]) + 0.3, 0.2);
    }
  }
}

// ================================================================================================== construction sites

/** Painted sheet hoarding on posts along a line (open or closed), following the ground, with gaps at gates. */
export function hoarding(C: Campus, line: V2[], o: { h?: number; mat?: MKey; band?: MKey; closed?: boolean; gaps?: [V2, number][]; panel?: number } = {}) {
  const M = C.M, h = o.h ?? 3.0, mat = o.mat ?? 'boxBlue', band = o.band ?? 'white', pw = o.panel ?? 6;
  const n = o.closed ? line.length : line.length - 1;
  const post = M.unit('box', 'darkSteel');
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length], e = edgeOf(a, b);
    if (e.len < 0.5) continue;
    const k = Math.max(1, Math.ceil(e.len / pw));
    for (let j = 0; j < k; j++) {
      const p = at(e, (e.len * j) / k), q = at(e, (e.len * (j + 1)) / k);
      const m: V2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (o.gaps?.some(([gp, r]) => Math.hypot(m[0] - gp[0], m[1] - gp[1]) < r)) continue;
      const gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
      // the sheets (both faces), a white top band, a post at each panel joint
      M.G.beam(mat, [p[0], gp + h / 2 - 0.3, p[1]], [q[0], gq + h / 2 - 0.3, q[1]], 0.08, h + 0.6);
      M.G.beam(band, [p[0], gp + h - 0.2, p[1]], [q[0], gq + h - 0.2, q[1]], 0.1, 0.4);
      M.put(post, p[0], gp - 0.3, p[1], 0, 0.12, h + 0.3, 0.12);
    }
  }
}

/** A tracked excavator turned by yaw (its arm reaching along +x before turning), standing on the ground. */
export function excavator(C: Campus, x: number, z: number, yaw: number, o: { body?: MKey; reach?: number; slew?: number } = {}) {
  const M = C.M, g = M.g(x, z), body = o.body ?? 'paintYellow', ca = Math.cos(yaw), sa = Math.sin(yaw);
  const W = (u: number, v: number): V2 => [x + u * ca + v * sa, z - u * sa + v * ca];
  // tracks
  for (const s of [-1.2, 1.2]) { const p = W(0, s); M.G.box('black', p[0], g + 0.45, p[1], 4.6, 0.9, 0.8, yaw); }
  // the house (turned by slew on the tracks), counterweight, cab
  const sl = yaw + (o.slew ?? 0), cs = Math.cos(sl), ss = Math.sin(sl);
  const H = (u: number, v: number): V2 => [x + u * cs + v * ss, z - u * ss + v * cs];
  const c = H(-0.4, 0);
  M.G.box(body, c[0], g + 1.55, c[1], 3.6, 1.3, 2.6, sl);
  const cw = H(-2.0, 0);
  M.G.box('darkSteel', cw[0], g + 1.6, cw[1], 0.6, 1.1, 2.5, sl);
  const cab = H(0.6, 0.75);
  M.G.box(body, cab[0], g + 2.75, cab[1], 1.4, 1.5, 1.0, sl);
  M.G.box('darkGlass', cab[0] + cs * 0.71, g + 2.95, cab[1] - ss * 0.71, 0.05, 0.9, 0.9, sl);
  // boom up and out, stick down, bucket
  const reach = o.reach ?? 5.2;
  const b0 = H(1.0, -0.4), b1 = H(1.0 + reach * 0.62, -0.4), b2 = H(1.0 + reach, -0.4);
  M.G.beam(body, [b0[0], g + 2.1, b0[1]], [b1[0], g + 4.6, b1[1]], 0.45, 0.6);
  M.G.beam(body, [b1[0], g + 4.6, b1[1]], [b2[0], g + 1.2, b2[1]], 0.35, 0.45);
  M.G.box('darkSteel', b2[0], g + 0.75, b2[1], 0.9, 0.9, 1.1, sl);
}

/** A rubble or earth heap: a low irregular cone of radius r and height h (seven sides, turned at random). */
export function heap(C: Campus, c: V2, r: number, h: number, o: { mat?: MKey; sides?: number } = {}) {
  const M = C.M, g = M.g(c[0], c[1]);
  M.G.post(o.mat ?? 'sand', c[0], c[1], g - 0.4, g + h, r, r * 0.12, o.sides ?? 7);
}

/** A row of porta cabins (a site office), 6 by 2.5 m each, two high when n > 3, with a stair and a walkway rail. */
export function cabins(C: Campus, x: number, z: number, yaw: number, n: number, o: { wall?: MKey; roof?: MKey } = {}) {
  const M = C.M, wall = o.wall ?? 'white', ca = Math.cos(yaw), sa = Math.sin(yaw);
  const W = (u: number, v: number): V2 => [x + u * ca + v * sa, z - u * sa + v * ca];
  const per = n > 3 ? Math.ceil(n / 2) : n, levels = n > 3 ? 2 : 1;
  const g = M.g(x, z);
  for (let lv = 0; lv < levels; lv++) {
    for (let k = 0; k < per; k++) {
      if (lv * per + k >= n) break;
      const p = W((k - (per - 1) / 2) * 6.2, 0), y = g + lv * 2.8;
      M.G.box(wall, p[0], y + 1.3, p[1], 6.0, 2.6, 2.5, yaw);
      M.G.box(o.roof ?? 'steel', p[0], y + 2.66, p[1], 6.1, 0.12, 2.6, yaw);
      // two windows and a door on the front (v = -1.25)
      for (const du of [-1.8, 1.8]) {
        const q = W((k - (per - 1) / 2) * 6.2 + du, -1.27);
        M.G.box(lv === 0 && du > 0 ? 'darkSteel' : M.rand() < 0.5 ? 'windowLit' : 'darkGlass', q[0], y + (lv === 0 && du > 0 ? 1.05 : 1.5), q[1], 1.0, lv === 0 && du > 0 ? 2.0 : 0.9, 0.05, yaw);
      }
    }
  }
  if (levels > 1) {
    // the upper walkway rail and an end stair
    const a = W(-(per / 2) * 6.2, -1.6), b = W((per / 2) * 6.2, -1.6);
    M.G.beam('steel', [a[0], g + 3.9, a[1]], [b[0], g + 3.9, b[1]], 0.06, 0.06);
    const s0 = W((per / 2) * 6.2 + 0.8, -0.5), s1 = W((per / 2) * 6.2 + 4.0, -0.5);
    M.G.beam('darkSteel', [s1[0], g + 0.1, s1[1]], [s0[0], g + 2.8, s0[1]], 1.0, 0.15);
  }
}
