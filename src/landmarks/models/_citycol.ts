// Shared parts for batch CA, the fourteen city colleges (clri, stella_maris_college, dg_vaishnav_college,
// womens_christian_college, madras_veterinary_college, govt_arts_college_nandanam, the_new_college, ethiraj_college,
// am_jain_college, quaid_e_millath_college, tn_mgr_medical_university, alagappa_college_of_technology,
// srm_easwari_college, mnm_jain_engineering_college). Built on _campus.ts, _univ.ts and _colleges.ts (never edited
// here). Never loaded as a landmark.
//
// ONE SITE
//   const S = colSite(kit, lm, seed)   S.C the Campus, S.M its Modern context, S.F the compass frame (enFrame), S.site the
//                                      outline, S.blds every OSM building and satellite footprint the tiles leave to the
//                                      model, S.feat(id), S.ringOf(id), S.hOf(f, d) (2.5D, OSM height or levels), S.done
//   finish(S, group, lead)             flush everything, put the lead sentence before the notes, return the build
//
// BUILDINGS
//   restBlocks(S, st)                  every building not yet done, plainly at its measured height: load-bearing blocks with
//                                      sunshades for the big OSM ones, plain lean blocks for the rest, sheds and booths for
//                                      the small; footprints that only repeat an OSM building are skipped. Returns the count
//   sunshades(M, ring, y0, h, floors, mat)  concrete chhajjas over the windows of every floor (the Chennai government look)
//   flatBlock(S, ring, h, o)           a plain institutional block: floors of windows with sunshades, a parapet, a stair
//                                      tower on the roof; the usual 1960s to 2000s college block
//
// GATES AND GROUNDS
//   edgeNear(site, p)                  the site edge nearest p, the distance along it and the point on it
//   gateAt(S, group, p, o)             the main gate on the site edge nearest p: piers, an arch or a lintel carrying the name
//                                      in plain letters (English and an optional Tamil line), iron gates standing open,
//                                      lamps; returns the gap for the compound wall
//   wallAround(S, gaps, o)             the compound wall round the whole site with its gates left open
//   plantTrees(S, n, o)                shade trees and a few palms in the open ground, clear of buildings, roads and pitches
//   flagpole(S, p, h)                  a white flagpole on a stepped base with a flag
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import { Campus, type Edge, type MKey, type V2, at, centreOf, inset, ringArea, ringEdges, seat, suppressed, warm } from './_campus';
import { type EN, boundary, enFrame, groundKit, label } from './_univ';
import { lean } from './_southit';
import { oldBlock } from './_colleges';
import { capHoles, wallsIn } from './_modern';
import { inside } from './_airport';

export interface ColSite {
  kit: Kit; lm: Landmark; C: Campus; M: Campus['M']; F: EN; site: V2[];
  blds: LocalFeature[]; osm: V2[][]; done: Set<string>; notes: string[];
  feat(id: string): LocalFeature | undefined;
  ringOf(id: string): V2[] | null;
  hOf(f: LocalFeature | undefined, d: number): number;
}

export function colSite(kit0: Kit, lm: Landmark, seed: number, notBuildings: string[] = []): ColSite {
  const kit = groundKit(kit0, lm);
  const C = new Campus(kit, lm, seed);
  const site = kit.ringLocal(lm);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!));
  const S: ColSite = {
    kit, lm, C, M: C.M, F: enFrame(kit, lm), site, blds,
    osm: blds.filter((f) => f.k === 'building').map((f) => f.ring!),
    done: new Set(notBuildings), notes: [],
    feat: (id) => kit.feature(lm, id),
    ringOf: (id) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; },
    hOf: (f, d) => (f ? f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d) : d),
  };
  return S;
}

export function finish(S: ColSite, group: THREE.Group, lead: string): LandmarkBuild {
  S.C.build(group);
  return { group, notes: [lead, ...S.notes].join(' '), animate: S.C.animate };
}

export function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
export const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];
export const yawOf = (n: V2) => Math.atan2(n[0], n[1]);

// ================================================================================================== blocks

/** Concrete sunshades (chhajjas) over the windows of every floor, as one instanced bar per edge and floor. */
export function sunshades(M: Campus['M'], ring: V2[], y0: number, h: number, floors: number, mat: MKey = 'concrete', minLen = 5) {
  const key = M.unit('bar', mat), fh = Math.max(3, (h - 1.0) / floors);
  for (const e of ringEdges(ring, minLen)) {
    for (let f = 0; f < floors; f++) {
      const p = at(e, e.len / 2, 0.05);
      M.onWall(key, p[0], y0 + 0.6 + f * fh + fh - 0.7, p[1], e.n, e.len - 0.8, 0.12, 0.65);
    }
  }
}

export interface FlatOpts {
  wall: MKey; trim?: MKey; shade?: MKey | null; glass?: MKey; lit?: number;
  /** storey height (default from h, about 3.4 m), window bay and width */
  fh?: number; bay?: number; ww?: number;
  /** a stair-and-lift head on the roof */
  head?: boolean;
  /** a band of a second colour along the parapet and at the floor lines */
  band?: MKey | null;
  y0?: number;
}

/** A plain institutional block at its measured height h: windows per floor and bay, sunshades, parapet, a stair head. */
export function flatBlock(S: ColSite, ring: V2[], h: number, o: FlatOpts): { y0: number; top: number; floors: number } {
  const M = S.M, st = seat(M, ring, 10), y0 = o.y0 ?? st.y, base = Math.min(y0, st.lo) - 1.5;
  const par = 0.9, top = y0 + h, eaves = top - par;
  const floors = Math.max(1, Math.round((eaves - y0 - 0.5) / (o.fh ?? 3.45)));
  const fh = (eaves - y0 - 0.5) / floors;
  M.G.walls(o.wall, ring, base, top);
  const inner = inset(ring, 0.3);
  if (inner.length >= 3 && ringArea(inner) > 4) {
    M.G.cap('concrete', inner, eaves, 1);
    wallsIn(M, o.wall, inner, eaves, top);
    capHoles(M, o.trim ?? 'white', ring, [inner], top);
  } else M.G.cap('concrete', ring, top, 1);
  const glass = o.glass ?? 'darkGlass', lit = warm(glass.split('@')[0] as MatName), share = o.lit ?? 0.3;
  const bay = o.bay ?? 3.3, ww = o.ww ?? 1.5;
  const band = o.band === undefined ? o.trim ?? 'white' : o.band;
  for (const e of ringEdges(ring, 0.5)) {
    if (e.len < 2.5) continue;
    if (band) M.wallQuad(band, e, 0, e.len, top - 0.5, top, 0.06);
    M.wallQuad('stone', e, 0, e.len, y0 - 1.5, y0 + 0.5, 0.04);
    if (e.len < 4) continue;
    const n = Math.max(1, Math.round((e.len - 1.4) / bay));
    for (let f = 0; f < floors; f++) {
      const ya = y0 + 0.5 + f * fh;
      if (f > 0 && band) M.wallQuad(band, e, 0, e.len, ya - 0.12, ya + 0.12, 0.06);
      const on = M.rand() < share * 1.6;
      for (let k = 0; k < n; k++) {
        const u = 0.7 + ((e.len - 1.4) * (k + 0.5)) / n;
        M.wallQuad(on && M.rand() < 0.6 ? lit : glass, e, u - ww / 2, u + ww / 2, ya + 0.9, ya + Math.min(fh - 0.6, 2.4), 0.06);
      }
    }
  }
  if (o.shade !== null) sunshades(M, ring, y0, eaves - y0, floors, o.shade ?? 'concrete');
  if (o.head ?? ringArea(ring) > 250) {
    const c = centreOf(ring), A = ringArea(ring), s = Math.min(6, Math.sqrt(A) * 0.25);
    if (inside(c, ring)) M.G.box(o.wall, c[0], eaves + 1.5, c[1], s, 3.0, s * 0.8, M.rand() * 0.1);
  }
  return { y0, top, floors };
}

export interface RestStyle {
  /** wall colours to choose from (by footprint id), the trim and sunshade colours */
  walls: MKey[]; trim?: MKey; shade?: MKey | null;
  /** share of the big OSM buildings drawn as old load-bearing blocks (tiled roofs or terraces), their roof */
  old?: number; oldRoof?: 'hip' | 'flat'; tile?: MKey; oldWall?: MKey;
  /** a lit pattern for tall buildings (hostels 'home', labs 'office'), their share */
  mode?: 'home' | 'office'; share?: number;
  /** buildings to treat as homes (staff quarters, hostels) */
  homes?: (f: LocalFeature) => boolean;
}

/** Every building not yet done, plainly at its measured height. Returns how many were built. */
export function restBlocks(S: ColSite, st: RestStyle): number {
  let n = 0;
  for (const f of S.blds) {
    if (S.done.has(f.id)) continue;
    S.done.add(f.id);
    const r = f.ring!, c = centreOf(r), h = S.hOf(f, 6), A = ringArea(r), k = hash(f.id);
    if (f.k === 'footprint' && S.osm.some((o) => inside(c, o))) continue;
    n++;
    const wall = pick(st.walls, k), holes = (f.holes ?? []).filter((q) => q.length >= 3 && ringArea(q) > 6);
    if (A < 60 || h < 3.4) { lean(S.C, r, Math.max(2.8, h), { wall, roof: 'concrete', coping: null, mode: 'none' }); continue; }
    const home = st.homes?.(f) ?? false;
    if (holes.length || (f.k === 'building' && A > 180 && ((k >>> 3) % 100) / 100 < (st.old ?? 0))) {
      const floors = Math.max(1, Math.min(4, Math.round((h - 1.2) / 3.8)));
      oldBlock(S.C, r, { wall: st.oldWall ?? wall, trim: st.trim ?? 'white', floors, top: Math.max(h, 4.5), roof: holes.length ? 'flat' : st.oldRoof ?? 'flat',
        tile: st.tile ?? 'terracotta', parapet: 0.9, parapetMat: st.trim ?? 'white', win: 'rect', bay: 3.2, lit: home ? 0.4 : 0.3, holes,
        verandah: (_e, court) => court });
      continue;
    }
    if (A < 140 || h < 4.2 || (h < 6.5 && A > 400 && f.k === 'footprint')) { lean(S.C, r, h, { wall, roof: 'concrete', coping: st.trim ?? 'white', mode: 'none' }); continue; }
    if (A >= 200 && h >= 5) { flatBlock(S, r, h, { wall, trim: st.trim, shade: st.shade, lit: home ? 0.4 : st.share ?? 0.3 }); continue; }
    lean(S.C, r, h, { wall, roof: 'concrete', glass: 'darkGlass', floor: 3.3, band: 0.4, mode: home ? 'home' : st.mode ?? 'office', share: st.share ?? 0.35, minEdge: 5, coping: st.trim ?? 'white' });
  }
  return n;
}

// ================================================================================================== gates and grounds

/** The site edge nearest p: the edge, the distance along it (kept u0 from the corners) and the point on it. */
export function edgeNear(site: V2[], p: V2, keep = 5): { e: Edge; u: number; q: V2 } | null {
  let best: Edge | null = null, bd = Infinity;
  for (const e of ringEdges(site, 2)) {
    const u = Math.max(0, Math.min(e.len, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < bd) { bd = d; best = e; }
  }
  if (!best) return null;
  const u = Math.max(Math.min(keep, best.len / 2), Math.min(best.len - Math.min(keep, best.len / 2), (p[0] - best.a[0]) * best.t[0] + (p[1] - best.a[1]) * best.t[1]));
  return { e: best, u, q: at(best, u) };
}

export interface GateOpts {
  /** the name on the gate in plain letters, an optional Tamil line under or over it */
  name: string; ta?: string; taFirst?: boolean;
  /** 'arch' a name arch on two pylons over the drive, 'piers' two piers and a board beside the gate, 'lintel' a flat beam */
  kind?: 'arch' | 'piers' | 'lintel';
  /** carriageway width, pier and trim materials, letter colour, board colour (null for letters on the beam itself) */
  span?: number; pier?: MKey; trim?: MKey; color?: string; board?: MKey | null;
  /** a wicket gate on one side, lamps on the piers, the gates' colour */
  wicket?: boolean; lamps?: boolean; gates?: MKey;
  /** height of the arch beam's underside */
  clear?: number;
  /** set back from the outline (m, inwards) */
  back?: number;
}

/** The main gate on the site edge nearest p (see GateOpts). Returns the gap [centre, width] for the compound wall and the gate's frame. */
export function gateAt(S: ColSite, group: THREE.Group, p: V2, o: GateOpts): { gap: [V2, number]; q: V2; n: V2 } | null {
  const hit = edgeNear(S.site, p, 8);
  if (!hit) return null;
  const M = S.M, e = hit.e, n = e.n, t = e.t, q = at(e, hit.u, -(o.back ?? 0.8)), g = M.g(q[0], q[1]), yaw = yawOf(n);
  const fl = (m: MKey): MKey => (m.includes('@') ? m : (`${m}@0.45` as MKey));
  const span = o.span ?? 8, pier = fl(o.pier ?? 'cream'), trim = fl(o.trim ?? 'white'), kind = o.kind ?? 'arch';
  const P = (s: number, d = 0): V2 => [q[0] + t[0] * s + n[0] * d, q[1] + t[1] * s + n[1] * d];
  const ph = kind === 'arch' ? (o.clear ?? 5.6) : 2.8;
  const pw = kind === 'arch' ? 1.2 : 0.9;
  // the piers (or pylons), capped, with lamps
  for (const s of [-1, 1]) {
    const c = P(s * (span / 2 + pw / 2));
    M.G.box(pier, c[0], g + ph / 2 - 0.4, c[1], pw, ph + 0.8, pw, yaw);
    M.G.box(trim, c[0], g + ph + 0.1, c[1], pw + 0.25, 0.25, pw + 0.25, yaw);
    if (kind !== 'arch' && (o.lamps ?? true)) M.G.box('lamp', c[0], g + ph + 0.55, c[1], 0.35, 0.6, 0.35, yaw);
  }
  // the gates standing open inside the gap, and a wicket gate
  const gm = o.gates ?? 'darkSteel';
  for (const s of [-1, 1]) {
    const a = P(s * span / 2, -0.2), b = P(s * span / 2 * 0.15, -0.2 - span * 0.42);
    M.G.quad(gm, [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.0, b[1]], [a[0], g + 2.0, a[1]], [t[0], 0, t[1]], true);
  }
  let wid = span + 2 * pw;
  if (o.wicket ?? true) {
    const c = P(span / 2 + pw + 1.0 + 0.45);
    M.G.box(pier, c[0], g + 1.0, c[1], 0.7, 2.8, 0.7, yaw);
    M.G.box(trim, c[0], g + 2.45, c[1], 0.9, 0.2, 0.9, yaw);
    wid += 2.6;
  }
  // the name
  const lines = o.ta ? (o.taFirst ? [o.ta, o.name] : [o.name, o.ta]) : [o.name];
  const color = o.color ?? '#f3e6b0';
  if (kind === 'arch') {
    const yb = g + ph, bh = lines.length > 1 ? 2.6 : 1.7, W = span + 2 * pw + 0.6;
    M.G.box(o.board ? fl(o.board) : pier, q[0], yb + bh / 2, q[1], W, bh, 0.9, yaw);
    M.G.box(trim, q[0], yb + bh + 0.12, q[1], W + 0.4, 0.24, 1.1, yaw);
    M.G.box(trim, q[0], yb - 0.1, q[1], W + 0.2, 0.2, 1.0, yaw);
    lines.forEach((txt, i) => {
      const lh = lines.length > 1 ? (i === 0 ? 0.95 : 0.8) : 1.05, y = yb + bh - (lines.length > 1 ? (i === 0 ? 0.68 : 1.75) : bh / 2);
      for (const sg of [1, -1]) label(S.C, group, txt, P(0, 0.46 * sg), y, [n[0] * sg, n[1] * sg], { h: lh, color, maxW: W - 0.8, glow: 0.6, off: 0.02 });
    });
  } else {
    // a board on two posts beside the gate (piers), or a flat beam over the gap with the name on it (lintel)
    if (kind === 'lintel') {
      const yb = g + 4.6, W = span + 2 * pw;
      for (const s of [-1, 1]) { const c = P(s * (span / 2 + pw / 2)); M.G.box(pier, c[0], g + 3.9, c[1], 0.6, 1.6, 0.6, yaw); }
      M.G.box(o.board ?? pier, q[0], yb + 0.7, q[1], W, 1.4 + (lines.length - 1) * 0.9, 0.6, yaw);
      lines.forEach((txt, i) => label(S.C, group, txt, P(0, 0.32), yb + 0.7 + (lines.length - 1) * 0.45 - i * 0.95, n, { h: 0.75, color, maxW: W - 0.6, glow: 0.6, off: 0.02 }));
    } else {
      const bc = P(-(span / 2 + pw + 5.5), 0.5), W = 7.5, H = lines.length > 1 ? 2.4 : 1.6, bg = M.g(bc[0], bc[1]);
      for (const s of [-1, 1]) { const c: V2 = [bc[0] + t[0] * s * (W / 2 - 0.3), bc[1] + t[1] * s * (W / 2 - 0.3)]; M.G.box('darkSteel', c[0], bg + 1.6, c[1], 0.18, 3.6, 0.18, yaw); }
      M.G.box(o.board ?? 'paintBlue', bc[0], bg + 2.2 + H / 2, bc[1], W, H, 0.15, yaw);
      lines.forEach((txt, i) => label(S.C, group, txt, [bc[0] + n[0] * 0.08, bc[1] + n[1] * 0.08], bg + 2.2 + H - 0.65 - i * 1.0, n, { h: lines.length > 1 ? 0.7 : 0.85, color, maxW: W - 0.4, glow: 0.6, off: 0.02 }));
    }
  }
  // a guard booth just inside
  const bt = P(span / 2 + pw + 3.2, -4.5), bgy = M.g(bt[0], bt[1]);
  M.G.box('offwhite', bt[0], bgy + 1.0, bt[1], 2.2, 2.6, 2.2, yaw);
  M.G.box('concrete', bt[0], bgy + 2.4, bt[1], 2.8, 0.2, 2.8, yaw);
  M.wallQuad(warm('glass'), { ...e, a: P(span / 2 + pw + 2.2, -3.38), b: P(span / 2 + pw + 4.2, -3.38), len: 2 }, 0.3, 1.7, bgy + 1.0, bgy + 1.9, 0.02);
  return { gap: [q, wid / 2 + 0.6], q, n };
}

/** The compound wall round the whole site with its gates left open. */
export function wallAround(S: ColSite, gaps: [V2, number][], o: { h?: number; mat?: MKey; cop?: MKey; rail?: MKey | null } = {}) {
  boundary(S.M, S.site, o.h ?? 2.2, { mat: o.mat ?? 'offwhite', cop: o.cop ?? 'concrete', closed: true, step: 25, gaps, rail: o.rail ?? null });
}

/**
 * Shade trees and a few palms scattered over the open ground: never on or within clear metres of a building, a road
 * (mapped lines), a pitch or the outline. avoid adds rings to keep clear (lawns, courts, parking).
 */
export function plantTrees(S: ColSite, n: number, o: { clear?: number; palms?: number; r0?: number; r1?: number; avoid?: V2[][]; seed?: number; within?: V2[] } = {}) {
  const M = S.M, rand = M.rand, clear = o.clear ?? 3.5;
  const bb = S.site.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [Infinity, Infinity, -Infinity, -Infinity]);
  const rings = S.blds.map((f) => f.ring!).filter((r) => r.length >= 3);
  const lines = S.kit.features(S.lm, (f) => (f.k === 'road' || f.k === 'path') && !!f.l).map((f) => f.line!);
  const pitches = S.kit.features(S.lm, (f) => (f.k === 'pitch' || f.k === 'water' || f.k === 'steps') && !!f.r).map((f) => f.ring!);
  const avoid = [...pitches, ...(o.avoid ?? [])];
  const segDist = (p: V2, l: V2[]) => {
    let d = Infinity;
    for (let i = 0; i + 1 < l.length; i++) {
      const a = l[i], b = l[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
      const s = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
      d = Math.min(d, Math.hypot(p[0] - a[0] - dx * s, p[1] - a[1] - dz * s));
    }
    return d;
  };
  const ringNear = (p: V2, r: V2[], d: number, fill = true) => {
    if (fill && inside(p, r)) return true;
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length]; if (segDist(p, [a, b]) < d) return true; }
    return false;
  };
  const area = o.within ?? S.site;
  const placed: V2[] = [];
  let tries = 0, palms = o.palms ?? 0.15;
  while (placed.length < n && tries < n * 40) {
    tries++;
    const p: V2 = [bb[0] + rand() * (bb[2] - bb[0]), bb[1] + rand() * (bb[3] - bb[1])];
    if (!inside(p, area) || ringNear(p, S.site, 4, false)) continue;
    if (rings.some((r) => ringNear(p, r, clear))) continue;
    if (lines.some((l) => segDist(p, l) < 4.5)) continue;
    if (avoid.some((r) => inside(p, r))) continue;
    if (placed.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 6)) continue;
    placed.push(p);
    if (rand() < palms) S.C.grove.palm(p[0], p[1]);
    else S.C.grove.tree(p[0], p[1], (o.r0 ?? 3.2) + rand() * ((o.r1 ?? 6.0) - (o.r0 ?? 3.2)));
  }
  return placed.length;
}

/** A white flagpole on a stepped base with a flag (the tricolour's three bands). */
export function flagpole(S: ColSite, p: V2, h = 12) {
  const M = S.M, g = M.g(p[0], p[1]);
  for (let k = 0; k < 3; k++) M.G.box('white', p[0], g + 0.15 + k * 0.25, p[1], 3.2 - k * 0.9, 0.5, 3.2 - k * 0.9);
  M.G.post('white', p[0], p[1], g + 0.8, g + h, 0.09, 0.06, 6);
  const fy = g + h - 1.6;
  for (const [m, dy] of [['paintOrange', 0.66], ['white', 0], ['paintGreen', -0.66]] as [MKey, number][]) M.G.box(m, p[0] + 1.25, fy + dy, p[1], 2.3, 0.66, 0.04);
}

export { type V2, type Edge, type MKey, at, centreOf, ringArea, ringEdges, inset, seat, warm, inside };
export { oldBlock };
