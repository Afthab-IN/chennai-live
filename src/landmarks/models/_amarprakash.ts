// Parts for the mid-rise gated apartment complexes of south-west Chennai (Amarprakash's The Royal Castle, Palm Riviera,
// Temple Waves and The Heritage; Jain Housing's Alpine Meadows and Advait), built on _modern.ts, _campus.ts and
// _residential.ts (never edited here). Never loaded as a landmark.
//
//   aptBlock(C, ring, h, st, o)      a stilt-parking apartment block on a footprint at its measured height: an open stilt
//                                    storey (dark bays and cars), punched windows with stacks of coloured balcony recesses,
//                                    accent strips, a floor band over the stilt, a parapet, lift rooms and black tanks on
//                                    the roof; returns { y0, roof }
//   siteGates(C, sites, o)           gates where the mapped internal roads cross the site outline: the main one a portal
//                                    with the complex's name in plain letters, the others pillars with lamps; returns the
//                                    gate points (for gaps in the boundary wall)
//   boundary(C, sites, gates, o)     the compound wall along the outline with gaps at the gates
//   roadLamps(C, lines, sites, o)    lamp posts along the internal roads (instanced)
//   grounds(C, sites, keep, o)       shade trees, palms and avenue trees in the open ground, clear of the blocks
//   pool(C, ring, y, o)              a raised pool with its deck and coping (water as a slab above the ground decals)
//   rest(C, kit, lm, sites, done, keep)  every other footprint the tiles leave to the model, by size and height
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import type { Landmark } from '../../data/types';
import type { Kit } from '../kit';
import { type Campus, type MKey, type V2, at, centreOf, gatehouse, inset, ringArea, ringEdges, seat } from './_campus';
import { block, parkCars, roofParapet, tanks, warm } from './_modern';
import { claimed } from './_itparks';
import { inside, ringDist } from './_airport';
import { bandRing, punchFace, simplifyRing } from './_residential';

export interface AptStyle {
  /** body wall, a second wall colour for the floor bands and returns, trim (parapet, stilt band) */
  wall: MKey; trim: MKey;
  /** balcony recess frames and the recess back wall (null: no balcony stacks) */
  balc?: MKey | null; recess?: MKey;
  /** stilt storey and typical storey heights, window bay */
  stilt: number; floor: number; bay?: number; win?: [number, number];
  /** night share of lit windows */
  share?: number;
  /** vertical accent strips on the long faces (colours cycled), their width and spacing */
  accents?: MKey[]; accentW?: number; accentStep?: number;
  /** balcony stack spacing in bays */
  every?: number;
  /** parapet height and the band along its top */
  parapet?: number; crown?: MKey;
  /** lift rooms on the roof: one per this many metres of the longest edge */
  liftEvery?: number;
  /** edges shorter than this are merged away before the facades are drawn (ragged traced outlines) */
  simplify?: number;
}

/**
 * A stilt-parking apartment block of the 2005 to 2020 Chennai suburban kind on a footprint, at its measured height h
 * (top of the parapet). The stilt storey is open: its faces are dark bays with cars parked inside; above it the walls
 * carry punched windows and stacks of balcony recesses in the complex's accent colour.
 */
export function aptBlock(C: Campus, ring: V2[], h: number, st: AptStyle, o: { y0?: number; cars?: number } = {}): { y0: number; roof: number } {
  const M = C.M, s = seat(M, ring), y0 = o.y0 ?? s.y, base = s.lo - 1.5;
  const par = st.parapet ?? 1.1, top = y0 + Math.max(st.stilt + st.floor * 2, h), roof = top - par;
  const plan = simplifyRing(ring, st.simplify ?? 1.2);
  const nf = Math.max(1, Math.round((roof - y0 - st.stilt) / st.floor)), fl = (roof - y0 - st.stilt) / nf;
  const stiltTop = y0 + st.stilt;
  // the stilt: a dark core set back under the floors, the slab soffit, the floor band
  const core = inset(plan, 1.6);
  M.G.walls(st.trim, plan, base, y0 + 0.25);
  if (core.length >= 3 && ringArea(core) > 30) {
    M.G.walls('darkConcrete', core, y0, stiltTop);
  }
  M.G.walls(st.wall, plan, stiltTop, roof);
  M.G.cap(st.trim, plan, stiltTop, -1);
  // stilt columns: flat piers on the outer face line every 6 m (2 triangles each), in front of the dark core
  for (const e of ringEdges(plan, 0.5)) {
    const n = Math.max(1, Math.round(e.len / 6));
    for (let k = 0; k <= n; k++) {
      const u = Math.min(e.len - 0.25, Math.max(0.25, (k * e.len) / n));
      M.wallQuad(st.trim, e, u - 0.28, u + 0.28, y0, stiltTop, -0.05);
    }
  }
  if ((o.cars ?? 0.12) > 0 && core.length >= 3) parkCars(M, inset(plan, 2.4), y0 + 0.02, { share: o.cars ?? 0.12 });
  bandRing(M, plan, stiltTop - 0.35, 0.5, 0.25, st.trim, { minLen: 2.5, soffit: false });
  // the faces
  const bal = st.balc === null ? null : { every: st.every ?? 3, first: 1, depth: 0.9, slab: st.balc ?? st.trim, gap: st.recess ?? 'darkGlass', minLen: 10, wFrac: 0.85 };
  const accents = st.accents ?? [];
  let ai = 0;
  for (const e of ringEdges(plan, 0.8)) {
    punchFace(M, e, stiltTop, roof, {
      wall: st.wall, floor: fl, bay: st.bay ?? 3.3, win: st.win ?? [1.3, 1.45], sill: 0.9, share: st.share ?? 0.32, mode: 'home',
      minLen: 5, slitLen: 1.8, margin: 0.7, balc: e.len >= 10 ? bal : null,
    });
    if (accents.length && e.len >= 14) {
      const step = st.accentStep ?? 16, w = st.accentW ?? 2.2;
      const n = Math.max(1, Math.round(e.len / step));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * e.len) / n;
        M.wallBox(accents[ai++ % accents.length], e, u - w / 2, u + w / 2, stiltTop, roof + par * 0.6, 0.35);
      }
    }
  }
  // parapet, crown band, roof
  M.G.walls(st.trim, plan, roof, top);
  roofParapet(M, plan, roof, par, { roof: 'concrete', wall: st.wall, coping: st.crown ?? st.trim });
  if (st.crown) bandRing(M, plan, top - 0.45, 0.45, 0.12, st.crown, { minLen: 2.5, soffit: false });
  roofKit(C, plan, roof, st);
  return { y0, roof };
}

/** Lift and stair rooms with black water tanks on them, one per tower module along the longest edge. */
function roofKit(C: Campus, plan: V2[], roof: number, st: AptStyle) {
  const M = C.M, es = ringEdges(plan, 1).sort((a, b) => b.len - a.len), e0 = es[0];
  if (!e0) return;
  let depth = 0;
  for (const p of plan) depth = Math.max(depth, -((p[0] - e0.a[0]) * e0.n[0] + (p[1] - e0.a[1]) * e0.n[1]));
  depth = Math.min(depth, 18);
  const n = Math.max(1, Math.round(e0.len / (st.liftEvery ?? 22))), yaw = -Math.atan2(e0.t[1], e0.t[0]);
  const tk: V2[] = [];
  for (let k = 0; k < n; k++) {
    const u = ((k + 0.5) * e0.len) / n;
    const p = at(e0, u, -Math.min(depth / 2, 7));
    if (!inside(p, inset(plan, 2))) continue;
    M.G.box(st.wall, p[0], roof + 1.6, p[1], 5.2, 3.2, 4.0, yaw);
    M.G.box(st.trim, p[0], roof + 3.35, p[1], 5.8, 0.3, 4.6, yaw);
    tk.push(at(e0, u + (k % 2 ? 1.3 : -1.3), -Math.min(depth / 2, 7)));
  }
  // the tanks stand on the lift rooms
  tanks(M, tk, roof + 3.5, 'black');
}

// ================================================================================================== gates and wall

export interface GatesOpts {
  /** the main gate's name in plain letters (placed at the crossing nearest `main`) */
  name?: string; main?: V2;
  /** portal and pillar colours, the letters' material */
  mat?: MKey; trim?: MKey; letters?: MKey;
  /** gateway width */
  w?: number; h?: number;
  /** an arched crown over the main gate's beam (stepped half-round in the trim colour) */
  arch?: boolean;
  /** extra gate points the map has no road for */
  extra?: V2[];
}

/** Gates where the record's internal roads cross the site outline (clustered within 18 m). */
export function siteGates(C: Campus, sites: V2[][], o: GatesOpts = {}): V2[] {
  const kit = C.kit, lm = C.lm, M = C.M;
  const pts: { p: V2; d: V2 }[] = [];
  for (const f of kit.features(lm, (x) => x.k === 'road' && !!x.l)) {
    const line = f.line!;
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1];
      for (const site of sites) {
        for (const e of ringEdges(site, 0.5)) {
          const x = segX(a, b, e.a, e.b);
          if (!x) continue;
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          pts.push({ p: x, d: [(b[0] - a[0]) / len, (b[1] - a[1]) / len] });
        }
      }
    }
  }
  for (const p of o.extra ?? []) pts.push({ p, d: [1, 0] });
  const gates: { p: V2; d: V2 }[] = [];
  for (const q of pts) if (!gates.some((g) => Math.hypot(g.p[0] - q.p[0], g.p[1] - q.p[1]) < 18)) gates.push(q);
  let mainI = -1;
  if (o.name && gates.length) {
    const m = o.main ?? [0, 1e4];
    let best = Infinity;
    gates.forEach((g, i) => { const d = Math.hypot(g.p[0] - m[0], g.p[1] - m[1]); if (d < best) { best = d; mainI = i; } });
  }
  const w = o.w ?? 9, mat = o.mat ?? 'offwhite', trim = o.trim ?? 'white';
  const lamp = M.unit('box', 'lamp', false);
  gates.forEach((g, i) => {
    // the gateway runs across the road: pillars either side of it
    const n: V2 = [-g.d[1], g.d[0]];
    const a: V2 = [g.p[0] - n[0] * w / 2, g.p[1] - n[1] * w / 2], b: V2 = [g.p[0] + n[0] * w / 2, g.p[1] + n[1] * w / 2];
    if (i === mainI) {
      gatehouse(C, a, b, { kind: 'portal', h: o.h ?? 6.5, mat, pylon: 1.6, beamH: 1.7, text: o.name, two: false, textMat: o.letters ?? 'sign', textH: 0.85, booth: 'right', barriers: 2 });
      for (const p of [a, b]) { const y = M.g(p[0], p[1]); M.put(lamp, p[0], y + (o.h ?? 6.5) + 0.1, p[1], 0, 0.6, 0.6, 0.6); }
      if (o.arch) {
        // a stepped half-round arch standing on the beam, as wide as the gateway
        const rot = Math.atan2(-n[1], n[0]), R = w / 2, n_ = 14, base = M.g(g.p[0], g.p[1]) + (o.h ?? 6.5);
        for (let k = 0; k < n_; k++) {
          const t = ((k + 0.5) / n_) * 2 - 1, hh = Math.sqrt(Math.max(0, 1 - t * t)) * R * 0.75 + 0.15;
          const cx = g.p[0] + n[0] * t * R, cz = g.p[1] + n[1] * t * R;
          M.G.box(trim, cx, base + hh / 2, cz, (2 * R) / n_ + 0.02, hh, 1.0, rot);
        }
      }
    } else {
      const rot = Math.atan2(-n[1], n[0]);
      for (const p of [a, b]) {
        const y = M.g(p[0], p[1]);
        M.G.box(mat, p[0], y + 1.2, p[1], 1.2, 3.4, 1.2, rot);
        M.G.box(trim, p[0], y + 3.0, p[1], 1.5, 0.3, 1.5, rot);
        M.put(lamp, p[0], y + 3.15, p[1], 0, 0.55, 0.55, 0.55);
      }
    }
  });
  return gates.map((g) => g.p);
}

function segX(a: V2, b: V2, c: V2, d: V2): V2 | null {
  const r: V2 = [b[0] - a[0], b[1] - a[1]], s: V2 = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + t * r[0], a[1] + t * r[1]] : null;
}

/** The compound wall along the site outline: a plastered wall with a coping, gaps at the gates. */
export function boundary(C: Campus, sites: V2[][], gates: V2[], o: { h?: number; mat?: MKey; gap?: number; skip?: (p: V2) => boolean } = {}) {
  const M = C.M, h = o.h ?? 2.1, mat = o.mat ?? 'offwhite', gap = o.gap ?? 7;
  for (const site of sites) {
    for (const e of ringEdges(site, 0.5)) {
      const n = Math.max(1, Math.ceil(e.len / 8));
      for (let k = 0; k < n; k++) {
        const p = at(e, (e.len * k) / n, -0.3), q = at(e, (e.len * (k + 1)) / n, -0.3), m: V2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        if (gates.some((g) => Math.hypot(g[0] - m[0], g[1] - m[1]) < gap) || o.skip?.(m)) continue;
        const gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
        M.G.beam(mat, [p[0], gp + h / 2 - 0.6, p[1]], [q[0], gq + h / 2 - 0.6, q[1]], 0.23, h + 1.2);
        M.G.beam('concrete', [p[0], gp + h + 0.05, p[1]], [q[0], gq + h + 0.05, q[1]], 0.34, 0.1);
      }
    }
  }
}

/** Lamp posts every `step` metres along the internal roads inside the site. */
export function roadLamps(C: Campus, sites: V2[][], keep: V2[][], o: { step?: number; h?: number } = {}) {
  const M = C.M, step = o.step ?? 26, h = o.h ?? 6;
  const pole = M.unit('cyl', 'darkSteel'), head = M.unit('box', 'lamp', false);
  for (const f of C.kit.features(C.lm, (x) => (x.k === 'road' || x.k === 'path') && !!x.l)) {
    const line = f.line!;
    let carry = step / 2;
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.1) continue;
      const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: V2 = [-t[1], t[0]];
      for (let u = carry; u < L; u += step) {
        const p: V2 = [a[0] + t[0] * u + n[0] * 3.6, a[1] + t[1] * u + n[1] * 3.6];
        if (!sites.some((s) => inside(p, inset(s, 2))) || keep.some((k) => inside(p, k))) continue;
        const y = M.g(p[0], p[1]);
        M.put(pole, p[0], y, p[1], 0, 0.09, h, 0.09);
        M.put(head, p[0] - n[0] * 0.45, y + h, p[1] - n[1] * 0.45, 0, 0.8, 0.2, 0.35);
      }
      carry = ((carry - L) % step + step) % step;
    }
  }
}

/** Shade trees and palms on a loose grid in the open ground of the site, and avenue trees inside the wall. */
export function grounds(C: Campus, sites: V2[][], keep: V2[][], o: { n?: number; spacing?: number; palms?: number; wallTrees?: number; seedOffset?: number } = {}) {
  const M = C.M, sp = o.spacing ?? 13, max = o.n ?? 120, palms = o.palms ?? 0.3;
  const roads = C.kit.features(C.lm, (x) => x.k === 'road' && !!x.l).map((x) => x.line!);
  const nearRoad = (p: V2) => roads.some((l) => { for (let i = 0; i + 1 < l.length; i++) if (segD(p, l[i], l[i + 1]) < 4.5) return true; return false; });
  const ok = (p: V2) => sites.some((s) => inside(p, inset(s, 2.5))) && !keep.some((k) => inside(p, k)) && !nearRoad(p);
  let n = 0;
  for (const site of sites) {
    for (const e of ringEdges(inset(site, 4), 10)) {
      for (let u = 5; u < e.len - 4 && n < max * (o.wallTrees ?? 0.4); u += 11) {
        const p = at(e, u);
        if (!ok(p)) continue;
        if (M.rand() < 0.25) C.grove.palm(p[0], p[1], 7 + M.rand() * 3); else C.grove.tree(p[0], p[1], 2.4 + M.rand() * 1.5);
        n++;
      }
    }
  }
  for (const site of sites) {
    const xs = site.map((p) => p[0]), zs = site.map((p) => p[1]);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += sp) {
      for (let z = Math.min(...zs); z < Math.max(...zs); z += sp) {
        if (n >= max) return;
        const p: V2 = [x + (M.rand() - 0.5) * sp * 0.7, z + (M.rand() - 0.5) * sp * 0.7];
        if (!ok(p) || M.rand() < 0.35) continue;
        if (M.rand() < palms) C.grove.palm(p[0], p[1], 6.5 + M.rand() * 3); else C.grove.tree(p[0], p[1], 2.4 + M.rand() * 1.8);
        n++;
      }
    }
  }
}

function segD(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}

/** A pool on a deck: coping, water and deck slab at y (raised above the tiles' ground), with sun loungers. */
export function pool(C: Campus, ring: V2[], y: number, o: { deck?: MKey; coping?: MKey; loungers?: number } = {}) {
  const M = C.M;
  const deck = inset(ring, -2.5);
  M.G.prism(o.deck ?? 'sand', deck, y - 0.5, y, o.deck ?? 'sand');
  M.G.prism(o.coping ?? 'white', ring, y, y + 0.12, null);
  M.G.cap(o.coping ?? 'white', inset(ring, -0.4), y + 0.12, 1);
  M.G.cap('water', ring, y + 0.14, 1);
  const lg = M.unit('box', 'white');
  const es = ringEdges(deck, 3).sort((a, b) => b.len - a.len);
  if (es[0]) {
    const e = es[0], n = Math.min(o.loungers ?? 6, Math.floor(e.len / 2.4));
    for (let k = 0; k < n; k++) {
      const p = at(e, 1.5 + k * 2.4, -1.2);
      M.put(lg, p[0], y, p[1], -Math.atan2(e.n[1], e.n[0]), 1.9, 0.35, 0.7);
    }
  }
}

/** Every other footprint in the site the tiles leave to the model: sheds, booths, small blocks, by size and height. */
export function rest(C: Campus, sites: V2[][], done: Set<string>, keep: V2[][], o: { wall?: MKey } = {}): number {
  const M = C.M;
  let n = 0;
  for (const f of C.kit.features(C.lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    const c = centreOf(f.ring);
    if (keep.some((k) => inside(c, k) || ringDist(c, k) < 1.0)) continue;
    const h = f.bh ?? f.h ?? 4, A = ringArea(f.ring);
    if (h < 5.5) block(M, f.ring, Math.max(2.6, h), A < 60 ? 'house' : 'shed', { roof: 'concrete', wall: o.wall ?? 'offwhite' });
    else if (h < 10) block(M, f.ring, h, 'house', { wall: o.wall ?? 'offwhite', floor: 3.2 });
    else block(M, f.ring, h, 'apartment', { wall: o.wall ?? 'offwhite' });
    n++;
  }
  return n;
}

/** The record's mapped footprints by id, in the model frame (missing ones are skipped and reported). */
export function rings(kit: Kit, lm: Landmark, ids: string[], notes: string[]): { id: string; ring: V2[]; bh: number }[] {
  const out: { id: string; ring: V2[]; bh: number }[] = [];
  for (const id of ids) {
    const f = kit.feature(lm, id);
    if (f?.ring && f.ring.length >= 3) out.push({ id, ring: f.ring, bh: f.bh ?? f.h ?? 0 });
    else notes.push(`${id} is not in the record.`);
  }
  return out;
}

/** Shift a traced outline (model frame at trace time) by the move of its anchor footprint's centre since then. */
export function anchored(kit: Kit, lm: Landmark, anchor: string, at0: V2, pts: V2[]): V2[] {
  const f = kit.feature(lm, anchor);
  const c = f?.ring ? centreOf(f.ring) : at0;
  const dx = c[0] - at0[0], dz = c[1] - at0[1];
  return pts.map(([x, z]) => [x + dx, z + dz] as V2);
}

export { warm };
