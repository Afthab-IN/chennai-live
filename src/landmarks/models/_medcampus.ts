// Shared parts for the private hospital campuses (apollo_greams_road, sankara_nethralaya, sri_ramachandra,
// gleneagles_global), built on _hospital.ts, _campus.ts, _modern.ts and _univ.ts (never edited here). Never loaded as a
// landmark.
//
// THE SITE
//   medSite(kit0, lm, seed)          the usual context: kit (groundKit when the record has no terrain grid), Campus,
//                                    HospitalNight, compass frame, site rings, every building and satellite footprint the
//                                    tiles leave to the model (the "inside" test), lookups by id, a done set and notes
//   gateOn(S, ids, fallback)         where the mapped roads (road features, by OSM id) cross into the site, from _hospital's
//                                    roadEntry; else the outline point nearest a fallback compass offset from the site's
//                                    centre (with a note); null when neither works
//   crossN(ring, S, c, n, side)      where the line n metres north of c meets a ring, its west or east end (for traced
//                                    parts that hug a mapped outline)
//   enRing(S, c, pts)                a ring given as [east, north] offsets from c (traced parts, in compass terms)
//
// FACADES
//   slots(M, e, u0, u1, y0, y1, o)   vertical window slots in framed strips, a window a storey (lit at night in warm and
//                                    cool white), the Apollo main block's maroon-framed windows
//   bands(M, e, y0, y1, o)           horizontal bands a storey: a solid band (brick, paint) and a window band with
//                                    punched windows (Sri Ramachandra's red and white striped towers)
//
// SIGNS AND SMALL PARTS
//   gantry(C, group, p, n, o)        a name board on two posts spanning a drive, lines of real text (kit.textPanel) on
//                                    its face, an optional second face, lamps under it
//   twoFaced(C, group, text, ...)    one line of text on both faces of a board
//   kiosk(M, x, z, y, s, o)          a small white pavilion: plinth, four posts, cornice and a small dome
//   carRow(M, a, b, o)               cars parked side by side along a kerb line, nose to it, each on the terrain
//   roundCorner(ring, i, r, seg)     a ring with corner i rounded to radius r
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LocalFeature, MatName } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, centreOf, ringEdges, warm } from './_campus';
import { type Modern } from './_modern';
import { enFrame, groundKit, label, yawFacing, type EN } from './_univ';
import { HospitalNight, columnUnit, cool, inSite, ringDist, roadEntry, siteRings } from './_hospital';
import { lathe, domeProf } from './_heritage';

// ================================================================================================== the site

export interface MedSite {
  group: THREE.Group;
  kit: Kit; kit0: Kit; lm: Landmark;
  C: Campus; M: Modern;
  night: HospitalNight;
  F: EN;
  sites: V2[][]; site: V2[];
  /** every building and satellite footprint whose centre the tiles leave to the model */
  blds: LocalFeature[];
  hOf(f: LocalFeature, d: number): number;
  byId(id: string): LocalFeature | undefined;
  done: Set<string>;
  notes: string[];
}

export function medSite(kit0: Kit, lm: Landmark, seed: number): MedSite {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = lm.grid ? kit0 : groundKit(kit0, lm);
  const C = new Campus(kit, lm, seed);
  const sites = siteRings(kit, lm);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && inSite(sites, f.ring!));
  return {
    group, kit, kit0, lm, C, M: C.M, night: new HospitalNight(kit0), F: enFrame(kit, lm), sites, site: sites[0] ?? [], blds,
    hOf: (f, d) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d),
    byId: (id) => kit.features(lm, (f) => f.id === id)[0],
    done: new Set<string>(), notes: [],
  };
}

/** A ring given as [east, north] offsets (metres) from c, in the model frame. */
export function enRing(S: MedSite, c: V2, pts: [number, number][]): V2[] { return S.F.en(c, pts); }

/** Compass coordinates (east, north) of a model point relative to c. */
export function enOf(S: MedSite, c: V2, p: V2): [number, number] {
  const dx = p[0] - c[0], dz = p[1] - c[1];
  return [dx * S.F.east[0] + dz * S.F.east[1], dx * S.F.north[0] + dz * S.F.north[1]];
}

/** Where the line n metres north of c crosses a ring: its west end or its east end (null when it misses). */
export function crossN(ring: V2[], S: MedSite, c: V2, n: number, side: 'west' | 'east'): V2 | null {
  let best: V2 | null = null, be = side === 'west' ? Infinity : -Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const [ea, na] = enOf(S, c, a), [eb, nb] = enOf(S, c, b);
    if ((na - n) * (nb - n) > 0 || na === nb) continue;
    const t = (n - na) / (nb - na), e = ea + (eb - ea) * t;
    if (side === 'west' ? e < be : e > be) { be = e; best = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  }
  return best;
}

/**
 * A gate position where the mapped roads (by id) cross into the site, set back `inset` metres, with the outward normal
 * there. If none of them is in the record or crosses the outline, the outline point nearest the fallback (an east/north
 * offset from the site's centre) is used instead and a note is added; null when even that is far from the outline.
 */
export function gateOn(S: MedSite, ids: string[], fallback: [number, number] | null, inset = 0.4, rings = S.sites): { p: V2; n: V2; mapped: boolean } | null {
  const re = roadEntry(S.kit, S.lm, rings, ids);
  if (re) return { p: [re.p[0] - re.n[0] * inset, re.p[1] - re.n[1] * inset], n: re.n, mapped: true };
  if (!fallback) return null;
  const q = S.F.off([0, 0], fallback[0], fallback[1]);
  let best: { p: V2; n: V2 } | null = null, bd = Infinity;
  for (const r of rings) for (const e of ringEdges(r, 3)) {
    const u = Math.max(2, Math.min(e.len - 2, (q[0] - e.a[0]) * e.t[0] + (q[1] - e.a[1]) * e.t[1]));
    const p = at(e, u, -inset), d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < bd) { bd = d; best = { p, n: e.n }; }
  }
  S.notes.push(`Roads ${ids.join(', ')} not in the record: a gate is placed by its compass offset.`);
  return best && bd < 40 ? { ...best, mapped: false } : null;
}

/** Whether a point lies within d metres of any site outline (to keep illustrated parts off the boundary). */
export function nearOutline(S: MedSite, p: V2, d: number): boolean { return S.sites.some((r) => ringDist(p, r) < d); }

// ================================================================================================== facades

export interface SlotOpts {
  /** storey height; slot width; spacing of the slots; frame width and depth */
  floor?: number; w?: number; bay?: number; fw?: number; fd?: number;
  /** the frame round each slot, the panel between its windows (null: the wall shows), the unlit glass */
  frame?: MKey; spandrel?: MKey | null; glass?: MatName;
  /** share of windows lit at night, and the share of those in cool tube light */
  lit?: number; coolShare?: number;
}

/** Vertical window slots in proud frames along an edge from u0 to u1, y0 to y1: a window a storey in each slot. */
export function slots(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: SlotOpts = {}) {
  const span = u1 - u0;
  if (span < 2 || y1 - y0 < 2) return;
  const bay = o.bay ?? 3.6, w = Math.min(o.w ?? 1.2, bay * 0.6), fw = o.fw ?? 0.22, fd = o.fd ?? 0.14, frame = o.frame ?? 'paintMaroon';
  const n = Math.max(1, Math.floor(span / bay)), b = span / n;
  const fl = Math.max(1, Math.round((y1 - y0) / (o.floor ?? 3.6))), fh = (y1 - y0) / fl;
  const glass = o.glass ?? 'darkGlass', lit = o.lit ?? 0.55, cs = o.coolShare ?? 0.5;
  for (let i = 0; i < n; i++) {
    const uc = u0 + (i + 0.5) * b;
    M.wallBox(frame, e, uc - w / 2 - fw, uc - w / 2, y0, y1, fd);
    M.wallBox(frame, e, uc + w / 2, uc + w / 2 + fw, y0, y1, fd);
    M.wallBox(frame, e, uc - w / 2 - fw, uc + w / 2 + fw, y1, y1 + fw, fd);
    M.wallBox(frame, e, uc - w / 2 - fw, uc + w / 2 + fw, y0 - fw, y0, fd);
    if (o.spandrel !== null) M.wallQuad(o.spandrel ?? 'darkConcrete', e, uc - w / 2, uc + w / 2, y0, y1, 0.03);
    for (let f = 0; f < fl; f++) {
      const ya = y0 + f * fh + fh * 0.16, yb = y0 + f * fh + fh * 0.86;
      const r = M.rand(), g: MKey = r < lit ? (M.rand() < cs ? cool(glass) : warm(glass)) : glass;
      M.wallQuad(g, e, uc - w / 2, uc + w / 2, ya, yb, 0.05);
    }
  }
}

export interface BandOpts {
  /** storey height; the solid band's share of a storey; window width and spacing */
  floor?: number; solid?: number; win?: number; bay?: number;
  /** materials: the solid band (brick), the window band's wall, unlit glass */
  band?: MKey; wall?: MKey; glass?: MatName;
  lit?: number; coolShare?: number;
  /** a thin coping line at the top of each solid band */
  line?: MKey | null;
  /** the band stands this far proud of the wall */
  off?: number;
}

/**
 * Horizontal storey bands on an edge from y0 to y1: in each storey a solid band (brick red by default) under a window
 * band in the wall colour with punched windows, lit at night in a ward pattern.
 */
export function bands(M: Modern, e: Edge, y0: number, y1: number, o: BandOpts = {}) {
  if (e.len < 1.2 || y1 - y0 < 2) return;
  const fl = Math.max(1, Math.round((y1 - y0) / (o.floor ?? 3.9))), fh = (y1 - y0) / fl;
  const solid = fh * (o.solid ?? 0.42), off = o.off ?? 0.06, band = o.band ?? 'brick', wall = o.wall ?? 'white';
  const glass = o.glass ?? 'darkGlass', lit = o.lit ?? 0.6, cs = o.coolShare ?? 0.55;
  const bay = o.bay ?? 2.6, ww = Math.min(o.win ?? 1.5, bay * 0.75);
  const nb = Math.max(1, Math.floor((e.len - 0.6) / bay)), bw = (e.len - 0.6) / nb;
  for (let f = 0; f < fl; f++) {
    const ya = y0 + f * fh;
    M.wallQuad(band, e, 0, e.len, ya, ya + solid, off);
    if (o.line !== null) M.wallQuad(o.line ?? 'offwhite', e, 0, e.len, ya + solid - 0.12, ya + solid, off + 0.01);
    M.wallQuad(wall, e, 0, e.len, ya + solid, ya + fh, off);
    const wy0 = ya + solid + (fh - solid) * 0.16, wy1 = ya + fh - (fh - solid) * 0.14;
    for (let b = 0; b < nb; b++) {
      const uc = 0.3 + (b + 0.5) * bw, r = M.rand();
      const g: MKey = r < lit ? (M.rand() < cs ? cool(glass) : warm(glass)) : glass;
      M.wallQuad(g, e, uc - ww / 2, uc + ww / 2, wy0, wy1, off + 0.02);
    }
  }
}

// ================================================================================================== signs and small parts

export interface GantryLine {
  text: string;
  /** letter height (m), and the line's centre below the board's top (m) */
  h: number; y: number;
  color?: string; font?: string; style?: string; weight?: string;
}

export interface GantryOpts {
  /** clear span between the posts, the board's top above the drive, the board's height and depth */
  span: number; top: number; boardH: number; depth?: number;
  post?: MKey; board?: MKey; postW?: number;
  lines: GantryLine[];
  /** the same lines on the back face */
  two?: boolean;
  glow?: number;
  /** lamps under the board */
  lamps?: boolean;
}

/** A name board on two posts spanning a drive at p, its face towards n (outwards), with real text on it. */
export function gantry(C: Campus, group: THREE.Group, p: V2, n: V2, o: GantryOpts) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]);
  const pw = o.postW ?? 0.55, d = o.depth ?? 0.4, post = o.post ?? 'paintBlue', board = o.board ?? 'paintBlue';
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (o.span / 2 + pw / 2), p[1] + t[1] * s * (o.span / 2 + pw / 2)];
    const gq = M.g(q[0], q[1]);
    M.G.box('concrete', q[0], gq - 0.2, q[1], pw + 0.5, 0.6, pw + 0.5, yaw);
    M.G.box(post, q[0], (gq - 0.5 + g + o.top) / 2, q[1], pw, g + o.top - gq + 0.5, pw, yaw);
  }
  const W = o.span + pw * 2;
  M.G.box(board, p[0], g + o.top - o.boardH / 2, p[1], W, o.boardH, d, yaw);
  M.G.box('darkSteel', p[0], g + o.top + 0.06, p[1], W + 0.1, 0.12, d + 0.1, yaw);
  for (const sd of o.two ? [1, -1] : [1]) {
    const nn: V2 = [n[0] * sd, n[1] * sd];
    for (const L of o.lines) {
      label(C, group, L.text, [p[0] + nn[0] * (d / 2), p[1] + nn[1] * (d / 2)], g + o.top - L.y, nn,
        { h: L.h, color: L.color ?? '#ffffff', maxW: W - 0.8, glow: o.glow ?? 0.6, font: L.font, style: L.style, weight: L.weight, off: 0.03 });
    }
  }
  if (o.lamps ?? true) {
    const lamp = M.unit('box', 'lamp');
    for (const f of [-0.3, 0, 0.3]) {
      const q: V2 = [p[0] + t[0] * W * f + n[0] * (d / 2 + 0.2), p[1] + t[1] * W * f + n[1] * (d / 2 + 0.2)];
      M.put(lamp, q[0], g + o.top - o.boardH - 0.12, q[1], yaw, 0.5, 0.1, 0.3);
    }
  }
}

/** One line of text on both faces of a board d thick centred at p (its front facing n), centred at height y. */
export function twoFaced(C: Campus, group: THREE.Group, text: string, p: V2, y: number, n: V2, d: number,
  o: { h: number; color?: string; maxW?: number; glow?: number; font?: string; weight?: string; style?: string; back?: boolean }) {
  for (const sd of o.back === false ? [1] : [1, -1]) {
    const nn: V2 = [n[0] * sd, n[1] * sd];
    label(C, group, text, [p[0] + nn[0] * (d / 2), p[1] + nn[1] * (d / 2)], y, nn,
      { h: o.h, color: o.color ?? '#ffffff', maxW: o.maxW, glow: o.glow ?? 0.6, font: o.font, weight: o.weight, style: o.style, off: 0.03 });
  }
}

/** A small white pavilion (s metres square): plinth, four posts, a cornice, a drum and a small dome with a finial. */
export function kiosk(M: Modern, x: number, z: number, y: number, s: number, o: { mat?: MKey; dome?: MKey; yaw?: number; h?: number } = {}) {
  const mat = o.mat ?? 'white', yaw = o.yaw ?? 0, h = o.h ?? s * 1.6;
  M.G.box(mat, x, y + 0.25, z, s, 0.5, s, yaw);
  const col = columnUnit(M, mat), c = Math.cos(yaw), sn = Math.sin(yaw);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const dx = (a * s * 0.36), dz = (b * s * 0.36);
    M.put(col, x + dx * c + dz * sn, y + 0.5, z - dx * sn + dz * c, 0, s * 0.16, h - 0.5, s * 0.16);
  }
  M.G.box(mat, x, y + h + 0.12, z, s * 1.08, 0.25, s * 1.08, yaw);
  M.G.box(mat, x, y + h + 0.36, z, s * 0.9, 0.22, s * 0.9, yaw);
  M.G.post(mat, x, z, y + h + 0.47, y + h + 0.75, s * 0.36, s * 0.36, 8);
  M.G.add(o.dome ?? mat, lathe(domeProf(s * 0.38, s * 0.46, 'bulb', 4), 8).translate(x, y + h + 0.75, z));
  M.G.post('gold', x, z, y + h + 0.75 + s * 0.46, y + h + 0.95 + s * 0.46, 0.05, 0.02, 4);
}

/** Cars parked side by side along the kerb line a-b (noses towards `nose`, a unit vector), every `step` metres. */
export function carRow(M: Modern, a: V2, b: V2, nose: V2, o: { step?: number; share?: number } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), step = o.step ?? 2.7;
  const cols: MKey[] = ['busWhite', 'busWhite', 'steel', 'steel', 'darkSteel', 'busRed', 'boxBlue', 'black', 'busWhite', 'paintMaroon'];
  for (let s = step / 2; s < L; s += step) {
    if (M.rand() > (o.share ?? 0.75)) continue;
    const p: V2 = [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L];
    M.fleet.car('car', p[0], M.g(p[0], p[1]), p[1], nose[0], nose[1], cols[Math.floor(M.rand() * cols.length)]);
  }
}

/** A ring with corner i rounded to radius r (seg segments on the arc); the corner is left as it is when r does not fit. */
export function roundCorner(ring: V2[], i: number, r: number, seg = 6): V2[] {
  const n = ring.length, p = ring[i], a = ring[(i - 1 + n) % n], b = ring[(i + 1) % n];
  const da: V2 = [a[0] - p[0], a[1] - p[1]], db: V2 = [b[0] - p[0], b[1] - p[1]];
  const la = Math.hypot(da[0], da[1]), lb = Math.hypot(db[0], db[1]);
  const ua: V2 = [da[0] / la, da[1] / la], ub: V2 = [db[0] / lb, db[1] / lb];
  const cosT = ua[0] * ub[0] + ua[1] * ub[1], th = Math.acos(Math.max(-1, Math.min(1, cosT)));
  const tl = r / Math.tan(th / 2);
  if (!(tl < la * 0.9 && tl < lb * 0.9)) return ring.slice();
  const s: V2 = [p[0] + ua[0] * tl, p[1] + ua[1] * tl], e: V2 = [p[0] + ub[0] * tl, p[1] + ub[1] * tl];
  const bis: V2 = [ua[0] + ub[0], ua[1] + ub[1]], bl = Math.hypot(bis[0], bis[1]);
  const cd = r / Math.sin(th / 2), c: V2 = [p[0] + (bis[0] / bl) * cd, p[1] + (bis[1] / bl) * cd];
  const a0 = Math.atan2(s[1] - c[1], s[0] - c[0]);
  let a1 = Math.atan2(e[1] - c[1], e[0] - c[0]);
  let dA = a1 - a0;
  while (dA > Math.PI) dA -= Math.PI * 2;
  while (dA < -Math.PI) dA += Math.PI * 2;
  a1 = a0 + dA;
  const arc: V2[] = [];
  for (let k = 0; k <= seg; k++) { const t = a0 + ((a1 - a0) * k) / seg; arc.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); }
  return [...ring.slice(0, i), ...arc, ...ring.slice(i + 1)];
}

/** A flat panel of real text facing n at p (its centre at height y), fitted into maxW: thin wrapper for sign boards. */
export function signText(C: Campus, group: THREE.Group, text: string, p: V2, y: number, n: V2, o: { h: number; color?: string; maxW?: number; glow?: number; font?: string; weight?: string; style?: string; off?: number }) {
  return label(C, group, text, p, y, n, { h: o.h, color: o.color ?? '#ffffff', maxW: o.maxW, glow: o.glow ?? 0.6, font: o.font, weight: o.weight, style: o.style, off: o.off ?? 0.04 });
}

export { centreOf, yawFacing };
export type { Edge, MKey, V2, V3 };
