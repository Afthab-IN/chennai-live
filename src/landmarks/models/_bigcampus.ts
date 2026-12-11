// Shared parts for the big college campuses of batch CB (Indian Maritime University, SSN, VIT Chennai, Sathyabama,
// Hindustan, Crescent, Jeppiaar, St. Joseph's, Saveetha, SVCE, Panimalar, Rajalakshmi, Velammal, CMI). Built on
// _campus.ts, _modern.ts, _southit.ts and _univ.ts (never edited here). Never loaded as a landmark.
//
// ONE CONTEXT
//   const S = bigSite(kit0, lm, seed, { notBuildings });   ...signature buildings...;   rest(S, style);   finish(S, group)
//   S.C, S.M, S.F (compass frame), S.site (the main ring), S.parts (every part of the site, model frame)
//   S.claim(id)          the ring of a mapped building, marked as built (null when the record lacks it)
//   S.hOf(f, d)          a feature's measured height (2.5D, OSM height, levels x 3.1 + 0.6) or d
//   S.inSite(p)          whether a point lies in any part of the site
//
// THE PLAIN BUILDINGS
//   rest(S, style)       every building and satellite footprint whose centre lies in the site and that no signature
//                        part built, at its measured height: hostels as residential blocks (more windows lit at night),
//                        academic blocks with window bands and a coloured parapet, workshops and big low roofs as sheds,
//                        carports as roofs on posts, huts and booths as plain boxes. Duplicates (an OSM way and a
//                        relation on the same outline, or a satellite footprint inside an OSM building) are built once.
//
// GROUNDS
//   pitches(S)           goalposts, cricket squares and sight screens, hoops and nets on the mapped pitches, by name or
//                        shape (the turf itself is the tiles' decal)
//   trees(S, n, o)       shade trees scattered on open ground in the site, clear of buildings, roads, pitches and water
//   avenue(S, line, o)   palms or shade trees along both sides of a line
//   gateWhere(S, ...)    where a mapped campus road crosses the site outline, nearest a named outer road or a point
//   archGate(S, g, o)    the entrance arch of a Tamil Nadu college: two pylons, a deep beam with the name in lit
//                        block letters, a Tamil line on a board where photos show one, booths and a barrier
//   wall(S, gaps)        the compound wall round every part of the site, with gaps for the gates
//   tank(S, p, o)        an overhead water tank on a frame of columns (most of these campuses have one or more)
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, at, centreOf, edgeOf, inset, ringArea, ringEdges, seat, suppressed } from './_campus';
import { sign } from './_modern';
import { lean } from './_southit';
import { type EN, boundary, courtLean, enFrame, groundKit, hipRoof, label } from './_univ';
import { inside } from './_airport';

export interface BigSite {
  kit: Kit; lm: Landmark; C: Campus; M: Campus['M']; F: EN;
  site: V2[]; parts: V2[][];
  blds: LocalFeature[];
  done: Set<string>;
  /** rings already built (for duplicate checks) */
  built: V2[][];
  notes: string[];
  feat(id: string): LocalFeature | undefined;
  claim(id: string): V2[] | null;
  hOf(f: LocalFeature | undefined, d: number): number;
  inSite(p: V2): boolean;
  roads: LocalFeature[];
}

/**
 * o.trustLevels: where OSM gives levels and the 2.5D height is far above them (more than levels x 4.2 + 10 m, as on
 * sloping ground where the 2.5D measures from the lowest point), build from the levels instead (3.2 m a storey for
 * hostels, 4.2 m for academic blocks, plus 3 m of parapet and roof structures). Each correction is listed in the notes.
 */
export function bigSite(kit0: Kit, lm: Landmark, seed: number, o: { notBuildings?: string[]; trustLevels?: boolean } = {}): BigSite {
  const kit = groundKit(kit0, lm);
  const C = new Campus(kit, lm, seed);
  const site = kit.ringLocal(lm);
  const parts: V2[][] = (lm.parts && lm.parts.length ? (lm.parts as number[][]).map((p) => kit.lineLocal(lm, p) as V2[]) : [site]);
  const inSite = (p: V2) => parts.some((r) => r.length >= 3 && inside(p, r));
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && parts.some((r) => r.length >= 3 && suppressed(r, f.ring!)));
  const done = new Set<string>(o.notBuildings ?? []);
  const built: V2[][] = [];
  const corrected = new Set<string>();
  const feat = (id: string) => kit.feature(lm, id);
  const S: BigSite = {
    kit, lm, C, M: C.M, F: enFrame(kit, lm), site, parts, blds, done, built, notes: [],
    feat,
    claim(id: string) {
      const f = feat(id);
      if (!f?.ring || f.ring.length < 3) { S.notes.push(`${id} is not in the record.`); return null; }
      done.add(id); built.push(f.ring);
      return f.ring;
    },
    hOf(f, d) {
      if (!f) return d;
      const h = f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
      if (o.trustLevels && f.lv && f.bh && !f.h && f.bh > f.lv * 4.2 + 10) {
        const home = /dormitory|hostel|residential|apartments/i.test((f.t?.building ?? '') + ' ' + (f.n ?? ''));
        const lv = Math.round(f.lv * (home ? 3.2 : 4.2) + 3);
        if (!corrected.has(f.id)) { corrected.add(f.id); S.notes.push(`${f.n ?? f.id}: ${f.lv} levels, built ${lv} m (2.5D ${f.bh} m).`); }
        return lv;
      }
      return h;
    },
    inSite,
    roads: kit.features(lm, (x) => (x.k === 'road' || x.k === 'path') && !!x.l),
  };
  return S;
}

// ================================================================================================== utilities

export function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
export const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];
export const yawOf = (n: V2) => Math.atan2(n[0], n[1]);
export function segDist(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
}
export function lineDist(p: V2, line: V2[]): number {
  let d = Infinity;
  for (let i = 0; i + 1 < line.length; i++) d = Math.min(d, segDist(p, line[i], line[i + 1]));
  return d;
}
/** the longest edge of a ring whose outward normal points most along dir */
export function faceTowards(ring: V2[], dir: V2, minLen = 4): Edge | null {
  let best: Edge | null = null, bs = -Infinity;
  for (const e of ringEdges(ring, minLen)) {
    const s = (e.n[0] * dir[0] + e.n[1] * dir[1]) * 2 + Math.min(1, e.len / 40);
    if (s > bs) { bs = s; best = e; }
  }
  return best;
}
/** unit vector from a to b */
export function dirTo(a: V2, b: V2): V2 { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [dx / L, dz / L]; }

// ================================================================================================== plain buildings

export interface Style {
  /** wall colours picked per building, trim (parapet band and coping), glass */
  walls: MKey[]; trim: MKey; glass?: MKey;
  /** hostel wall colours (default walls) */
  hostel?: MKey[];
  /** storey height of academic blocks (default 3.6) */
  floor?: number;
  /** share of lit floors: academic, hostel */
  litAcad?: number; litHostel?: number;
  /** names (lower case) that mark a residential block besides hostel and quarters */
  homes?: RegExp;
  /** small houses (60 to 400 m2, under 11 m) get a hipped roof in this material */
  villaRoof?: MKey;
  /** roof finishes picked per building (default concrete): weathering-tile roofs read terracotta from above */
  roofs?: MKey[];
  /** rectangular academic blocks get a low hipped tiled roof over the parapet in this material (share of blocks 0..1) */
  pitched?: MKey; pitchedShare?: number;
  /** mapped hostel points: a building holding one (or within 12 m of it) is built as a residential block */
  homeAt?: V2[];
}

const HOME = /hostel|dormitor|quarter|resid|staff|guest|apartment|house|block [a-e]\b|men|ladies|girls|boys/i;

/** Build every building the signature parts left, on its footprint at its measured height. Returns how many. */
export function rest(S: BigSite, st: Style, skip?: (f: LocalFeature) => boolean): number {
  const { C, M } = S;
  let n = 0;
  const osm = S.blds.filter((f) => f.k === 'building');
  for (const f of S.blds) {
    if (S.done.has(f.id) || skip?.(f)) continue;
    S.done.add(f.id);
    const r = f.ring!, c = centreOf(r), A = ringArea(r), k = hash(f.id);
    let h = S.hOf(f, 6);
    // a satellite footprint inside an OSM building, or a second outline of a building already built
    if (f.k === 'footprint' && osm.some((o) => o.id !== f.id && inside(c, o.ring!) && !(o.holes ?? []).some((q) => q.length >= 3 && inside(c, q)))) continue;
    if (S.built.some((b) => inside(c, b) && ringArea(b) > A * 0.55 && ringArea(b) < A * 1.8)) continue;
    S.built.push(r);
    n++;
    const tags = f.t ?? {}, name = (f.n ?? '') + ' ' + (tags.building ?? '');
    if (h > 90) h = 90;
    const holes = (f.holes ?? []).filter((q) => q.length >= 3);
    const home = (st.homeAt ?? []).some((q) => inside(q, inset(r, -12))) || HOME.test(name) || /dormitory|residential|apartments|house/.test(tags.building ?? '') || (st.homes?.test(name) ?? false);
    const wall = home ? pick(st.hostel ?? st.walls, k) : pick(st.walls, k);
    if (tags.building === 'carport' || /carport|parking|shelter|bus bay/i.test(name)) { carport(S, r, Math.min(h, 6)); continue; }
    if (tags.building === 'roof') { carport(S, r, Math.min(h, 7)); continue; }
    if (holes.length) {
      courtLean(C, r, holes, h, { wall, glass: st.glass ?? 'darkGlass', floor: home ? 3.1 : st.floor ?? 3.6, mode: home ? 'home' : 'office', share: home ? st.litHostel ?? 0.5 : st.litAcad ?? 0.15, coping: st.trim });
      continue;
    }
    if (st.villaRoof && A >= 60 && A < 400 && h < 11 && h >= 4) {
      const res = lean(C, r, h - 1.6, { wall, roof: 'concrete', glass: st.glass ?? 'darkGlass', floor: 3.1, band: 0.4, mode: 'home', share: 0.5, minEdge: 4, coping: null, plant: false });
      if (!hipRoof(M, r, res.top, 1.6, { mat: st.villaRoof, over: 0.5 })) { M.G.walls(wall, r, res.top - 0.1, res.top + 1.6); M.G.cap('concrete', r, res.top + 1.6, 1); }
      continue;
    }
    if (A < 60 || h < 3.2) { lean(C, r, Math.max(2.8, h), { wall: pick<MKey>(['offwhite', 'cream', 'white'], k), roof: 'concrete', coping: null, mode: 'none' }); continue; }
    if (tags.building === 'industrial' || tags.building === 'warehouse' || (/workshop|shed|hangar|industr|warehouse|garage/i.test(name) && h < 12) || (h < 6.5 && A > 1200 && r.length <= 6 && !home)) {
      shed(S, r, h, wall);
      continue;
    }
    lean(C, r, h, {
      wall, roof: st.roofs ? pick(st.roofs, k >>> 5) : 'concrete', glass: st.glass ?? 'darkGlass', floor: home ? 3.1 : st.floor ?? 3.6, band: home ? 0.4 : 0.46,
      mode: home ? 'home' : 'office', share: home ? st.litHostel ?? 0.5 : st.litAcad ?? 0.15, minEdge: 5, coping: st.trim,
      plant: !home && !st.pitched,
    });
    if (st.pitched && r.length <= 6 && A < 4000 && (k % 100) < (st.pitchedShare ?? 1) * 100) {
      const top = seat(M, r, 12).y + h;
      if (hipRoof(M, r, top - 0.3, Math.min(3, Math.sqrt(A) * 0.12), { mat: st.pitched, over: 0.6 })) continue;
    }
    // stair and lift heads and water tanks on the roofs of the taller blocks
    if (h >= 9 && A > 300) {
      const top = seat(M, r, 12).y + h;
      const e = ringEdges(r, 6).sort((a, b) => b.len - a.len)[0];
      if (e) {
        const q = at(e, e.len * (0.2 + (k % 5) * 0.12), -3.5);
        if (inside(q, r)) {
          M.G.box(pick<MKey>([wall, 'concrete'], k >>> 3), q[0], top + 1.4, q[1], 3.2, 2.8, 4.2, yawOf(e.n));
          if (A > 600) M.G.post('black', q[0], q[1], top + 2.8, top + 4.4, 1.0, 1.0, 8);
        }
      }
    }
  }
  return n;
}

/** a carport or open shelter: a thin roof on posts */
export function carport(S: BigSite, r: V2[], h: number, roof: MKey = 'roofBlue') {
  const M = S.M, st = seat(M, r, 12), top = st.y + Math.max(3, Math.min(h, 6));
  M.G.prism(roof, r, top - 0.25, top, roof, roof);
  for (const e of ringEdges(r, 2)) {
    const k = Math.max(1, Math.round(e.len / 6));
    for (let i = 0; i <= k; i++) {
      const q = at(e, (e.len * i) / k, -0.3);
      M.put(M.unit('box', 'steel'), q[0], st.lo - 0.5, q[1], 0, 0.22, top - 0.25 - st.lo + 0.5, 0.22);
    }
  }
}

/** a workshop or low hall: walls, a band of high windows and a low pitched sheet roof along its long axis */
export function shed(S: BigSite, r: V2[], h: number, wall: MKey, roof: MKey = 'roofBlue') {
  const M = S.M, st = seat(M, r, 12), top = st.y + h;
  M.G.walls(wall, r, st.lo - 1.5, top - 0.8);
  M.G.cap(roof, r, top - 0.8, 1);
  for (const e of ringEdges(r, 10)) M.wallQuad('darkGlass', e, 1.5, e.len - 1.5, top - 3.0, top - 1.8, 0.05);
  // a ridge: a low triangular prism along the longest edge, over the middle of the footprint
  const e = ringEdges(r, 4).sort((a, b) => b.len - a.len)[0];
  if (!e) return;
  const c = centreOf(r);
  let wid = 0;
  for (const p of r) wid = Math.max(wid, Math.abs((p[0] - c[0]) * e.n[0] + (p[1] - c[1]) * e.n[1]));
  const L = e.len * 0.9, W = Math.min(wid, 18), rise = Math.min(2.2, W * 0.18);
  const a0: V2 = [c[0] - e.t[0] * L / 2, c[1] - e.t[1] * L / 2], a1: V2 = [c[0] + e.t[0] * L / 2, c[1] + e.t[1] * L / 2];
  for (const s of [-1, 1]) {
    const b0: V2 = [a0[0] + e.n[0] * s * W * 0.9, a0[1] + e.n[1] * s * W * 0.9], b1: V2 = [a1[0] + e.n[0] * s * W * 0.9, a1[1] + e.n[1] * s * W * 0.9];
    if (!inside(b0, inset(r, -1)) || !inside(b1, inset(r, -1))) return;
    M.G.quad(roof, [b0[0], top - 0.8, b0[1]], [b1[0], top - 0.8, b1[1]], [a1[0], top - 0.8 + rise, a1[1]], [a0[0], top - 0.8 + rise, a0[1]], [e.n[0] * s, 2, e.n[1] * s]);
  }
}

// ================================================================================================== grounds

/** Equipment on the mapped pitches, by name or shape: goals, a cricket square and sight screens, hoops, nets. */
export function pitches(S: BigSite, o: { flood?: boolean } = {}): number {
  const M = S.M;
  let n = 0;
  for (const f of S.kit.features(S.lm, 'pitch')) {
    const r = f.ring;
    if (!r || r.length < 3 || !S.inSite(centreOf(r))) continue;
    const A = ringArea(r), c = centreOf(r), name = (f.n ?? '').toLowerCase(), g = M.g(c[0], c[1]);
    const es = ringEdges(r, 2).sort((a, b) => b.len - a.len);
    const e = es[0];
    if (!e) continue;
    // round grounds (area close to the circle on the longest span) are cricket grounds
    let span = 0;
    for (const p of r) span = Math.max(span, Math.hypot(p[0] - c[0], p[1] - c[1]));
    const roundness = A / (Math.PI * span * span);
    const yaw = Math.atan2(-e.t[1], e.t[0]);
    n++;
    if (/cricket/.test(name) || (!/foot|basket|volley|tennis|hand|hockey|ball/.test(name) && A > 7000 && roundness > 0.55)) {
      // the square: a strip of rolled clay, stumps, two sight screens at the ends of the long axis
      M.G.box('sand', c[0], g + 0.05, c[1], 20.1, 0.1, 3.0, yaw);
      for (const s of [-1, 1]) {
        const q: V2 = [c[0] + e.t[0] * s * 10.06, c[1] + e.t[1] * s * 10.06];
        M.G.box('white', q[0], g + 0.45, q[1], 0.05, 0.7, 0.23, yaw);
        const sc: V2 = [c[0] + e.t[0] * s * (span - 6), c[1] + e.t[1] * s * (span - 6)];
        M.G.box('white', sc[0], g + 2.2, sc[1], 0.3, 4.0, 9, yaw);
      }
      continue;
    }
    if (/basket/.test(name) || (A < 700 && A > 380 && !/volley|tennis/.test(name))) {
      for (const s of [-1, 1]) {
        const q: V2 = [c[0] + e.t[0] * s * (e.len / 2 - 0.6), c[1] + e.t[1] * s * (e.len / 2 - 0.6)];
        M.G.post('darkSteel', q[0], q[1], g - 0.3, g + 3.3, 0.09, 0.09, 6);
        M.G.box('white', q[0] - e.t[0] * s * 0.5, g + 3.3, q[1] - e.t[1] * s * 0.5, 0.06, 1.05, 1.8, yaw);
      }
      continue;
    }
    if (/volley|tennis|badminton|hand/.test(name) || A < 1700) {
      // a net across the middle of the court
      const w = es.find((x) => Math.abs(x.t[0] * e.t[0] + x.t[1] * e.t[1]) < 0.4)?.len ?? 10;
      for (const s of [-1, 1]) {
        const q: V2 = [c[0] + e.n[0] * s * (w / 2 + 0.3), c[1] + e.n[1] * s * (w / 2 + 0.3)];
        M.G.post('darkSteel', q[0], q[1], g - 0.3, g + 2.3, 0.05, 0.05, 6);
      }
      M.G.box('white', c[0], g + 1.9, c[1], 0.04, 0.9, w, yaw);
      continue;
    }
    // football and hockey: a goal at each end of the long axis
    for (const s of [-1, 1]) {
      const q: V2 = [c[0] + e.t[0] * s * (e.len / 2 - 1.5), c[1] + e.t[1] * s * (e.len / 2 - 1.5)];
      const t: V2 = [e.n[0], e.n[1]], gw = A > 3500 ? 7.3 : 3.7, gh = A > 3500 ? 2.44 : 2.0;
      for (const d of [-1, 1]) M.G.post('white', q[0] + t[0] * d * gw / 2, q[1] + t[1] * d * gw / 2, g - 0.3, g + gh, 0.07, 0.07, 6);
      M.G.box('white', q[0], g + gh, q[1], 0.12, 0.12, gw, yaw);
    }
    if (o.flood && A > 5000) for (const s of [-1, 1]) for (const d of [-1, 1]) {
      const q: V2 = [c[0] + e.t[0] * s * (e.len / 2 - 4) + e.n[0] * d * 4, c[1] + e.t[1] * s * (e.len / 2 - 4) + e.n[1] * d * 4];
      if (!inside(q, inset(r, -8))) continue;
      M.G.post('steel', q[0], q[1], g - 0.3, g + 16, 0.25, 0.18, 6);
      M.G.box('floodlight', q[0], g + 16.5, q[1], 2.4, 1.2, 0.4, yaw);
    }
  }
  return n;
}

/** Shade trees scattered on open ground inside the site: clear of buildings, roads, pitches and water. Returns the count. */
export function trees(S: BigSite, n: number, o: { minGap?: number; roadGap?: number; palms?: number; seed?: number; within?: V2[] } = {}): number {
  const { C } = S;
  const rnd = mulberry(o.seed ?? 5);
  const avoid = S.kit.features(S.lm, (x) => !!x.r && ['building', 'footprint', 'pitch', 'water', 'construction', 'hangar', 'monument', 'shrine', 'platform'].includes(x.k))
    .map((f) => inset(f.ring!, -(f.k === 'building' || f.k === 'footprint' ? 4 : 2)));
  const lines = S.roads.map((f) => f.line!).filter((l) => l.length >= 2);
  const area = o.within ?? S.site;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of area) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const placed: V2[] = [];
  const gap = o.minGap ?? 9, rg = o.roadGap ?? 4.5;
  let tries = 0, k = 0;
  while (k < n && tries < n * 40) {
    tries++;
    const p: V2 = [x0 + rnd() * (x1 - x0), z0 + rnd() * (z1 - z0)];
    if (!inside(p, area) || !S.inSite(p)) continue;
    if (avoid.some((r) => inside(p, r))) continue;
    if (lines.some((l) => lineDist(p, l) < rg)) continue;
    if (placed.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < gap)) continue;
    if (S.parts.some((r) => ringEdges(r, 0.5).some((e) => segDist(p, e.a, e.b) < 2))) continue;
    placed.push(p);
    k++;
    if (rnd() < (o.palms ?? 0.15)) C.grove.palm(p[0], p[1], 8 + rnd() * 5);
    else C.grove.tree(p[0], p[1], 3 + rnd() * 3);
  }
  return k;
}

/** Trees or palms along both sides of a line, step metres apart, off metres out, clear of buildings. */
export function avenue(S: BigSite, line: V2[], o: { step?: number; off?: number; palm?: boolean; h?: number; r?: number; from?: number; to?: number } = {}) {
  const step = o.step ?? 12, off = o.off ?? 6;
  const blds = S.blds.map((f) => inset(f.ring!, -1.5));
  let s0 = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.5) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], nn: V2 = [-t[1], t[0]];
    for (let u = (step - (s0 % step)) % step; u < L; u += step) {
      const s = s0 + u;
      if (o.from !== undefined && s < o.from) continue;
      if (o.to !== undefined && s > o.to) continue;
      for (const sd of [-1, 1]) {
        const p: V2 = [a[0] + t[0] * u + nn[0] * off * sd, a[1] + t[1] * u + nn[1] * off * sd];
        if (!S.inSite(p) || blds.some((r) => inside(p, r))) continue;
        if (o.palm) S.C.grove.palm(p[0], p[1], o.h ?? 9 + ((s * 7) % 3));
        else S.C.grove.tree(p[0], p[1], o.r ?? 3.4, o.h);
      }
    }
    s0 += L;
  }
}

export interface GateAt { p: V2; n: V2; t: V2; road?: LocalFeature }

/**
 * Where a mapped campus road crosses the site outline, nearest a target: a point, or the nearest point of an outer road
 * found by name. n points out of the site.
 */
export function gateWhere(S: BigSite, target: V2 | RegExp, o: { ids?: string[]; ring?: V2[] } = {}): GateAt | null {
  const ring = o.ring ?? S.site;
  let tgt: V2[] = [];
  if (target instanceof RegExp) {
    for (const f of S.kit.features(S.lm, 'road')) if (f.line && target.test(f.n ?? '')) tgt.push(...f.line);
    if (!tgt.length) return null;
  } else tgt = [target];
  const dist = (p: V2) => (tgt.length === 1 ? Math.hypot(p[0] - tgt[0][0], p[1] - tgt[0][1]) : lineDist(p, tgt));
  let best: GateAt | null = null, bd = Infinity;
  const es = ringEdges(ring, 0.3);
  for (const f of S.roads) {
    if (target instanceof RegExp && target.test(f.n ?? '')) continue;
    if (o.ids && !o.ids.includes(f.id)) continue;
    const l = f.line!;
    for (let i = 0; i + 1 < l.length; i++) {
      for (const e of es) {
        const x = segX(l[i], l[i + 1], e.a, e.b);
        if (!x) continue;
        const d = dist(x);
        if (d < bd) { bd = d; best = { p: x, n: e.n, t: e.t, road: f }; }
      }
    }
  }
  return best;
}

/** The point of the site outline nearest p (a mapped gate node or a traced point), n out of the site. */
export function gateNear(S: BigSite, p: V2, ring: V2[] = S.site): GateAt | null {
  let best: GateAt | null = null, bd = Infinity;
  for (const e of ringEdges(ring, 0.3)) {
    const u = Math.max(0, Math.min(e.len, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1])), q = at(e, u);
    const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < bd) { bd = d; best = { p: at(e, Math.max(Math.min(u, e.len - 1), 1)), n: e.n, t: e.t }; }
  }
  return best;
}

function segX(a: V2, b: V2, c: V2, d: V2): V2 | null {
  const r: V2 = [b[0] - a[0], b[1] - a[1]], s: V2 = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null;
}

export interface ArchOpts {
  /** the name on the beam (block letters), a smaller second line under it, a Tamil line on a board over the beam */
  name: string; sub?: string; ta?: string;
  /** clear span of the drive, pylon width, overall height, beam depth */
  span?: number; pylon?: number; h?: number; beam?: number;
  /** body, trim and letter materials */
  mat?: MKey; trim?: MKey; letters?: MKey; taColor?: string;
  /** 'beam': a flat lintel; 'arch': a segmental arch under the lintel; 'roof': a sloped tiled cap */
  kind?: 'beam' | 'arch' | 'roof'; roof?: MKey;
  /** wicket gates beside the pylons, security booth on the inner side */
  wickets?: boolean; booth?: boolean;
}

/** A college entrance arch across the drive at g (n out of the site): pylons, a beam with the name, gates and a booth. */
export function archGate(S: BigSite, group: THREE.Group, g: GateAt, o: ArchOpts) {
  const M = S.M, n = g.n, t: V2 = [-n[1], n[0]], p = g.p;
  const span = o.span ?? 12, pw = o.pylon ?? 1.8, H = o.h ?? 8.5, bh = o.beam ?? 2.4, mat = o.mat ?? 'offwhite', trim = o.trim ?? 'paintMaroon';
  const y = M.g(p[0], p[1]), yaw = yawOf(n);
  const Q = (u: number, d = 0): V2 => [p[0] + t[0] * u + n[0] * d, p[1] + t[1] * u + n[1] * d];
  for (const s of [-1, 1]) {
    const q = Q(s * (span / 2 + pw / 2));
    M.G.box(mat, q[0], y + H / 2 - 0.5, q[1], pw, H + 1, pw + 0.6, yaw);
    M.G.box(trim, q[0], y + 0.6, q[1], pw + 0.3, 1.2, pw + 0.9, yaw);
    M.G.box(trim, q[0], y + H + 0.2, q[1], pw + 0.4, 0.4, pw + 1.0, yaw);
    M.G.box('lamp', q[0], y + H + 0.7, q[1], 0.5, 0.6, 0.5, yaw);
    if (o.wickets !== false) {
      const w = Q(s * (span / 2 + pw + 2.2));
      M.G.box(mat, w[0], y + 1.6, w[1], 0.9, 3.4, 0.9, yaw);
      const a = Q(s * (span / 2 + pw), 0), b = Q(s * (span / 2 + pw + 1.75), 0);
      M.G.quad('darkSteel', [a[0], y + 0.1, a[1]], [b[0], y + 0.1, b[1]], [b[0], y + 2.0, b[1]], [a[0], y + 2.0, a[1]], [n[0], 0, n[1]], true);
    }
  }
  // the beam
  const W = span + 2 * pw;
  M.G.box(mat, p[0], y + H - bh / 2, p[1], W, bh, pw * 0.8, yaw);
  M.G.box(trim, p[0], y + H - bh - 0.15, p[1], W + 0.2, 0.3, pw * 0.8 + 0.2, yaw);
  if (o.kind === 'arch') {
    // a segmental arch under the beam: a ring of short boxes
    const R = span / 2, rise = Math.min(2.2, H - bh - 4.6), cy = y + H - bh - rise - Math.sqrt(Math.max(0, R * R - 0)) + R;
    const k = 9;
    for (let i = 0; i < k; i++) {
      const a0 = (i / k) * Math.PI, a1 = ((i + 1) / k) * Math.PI;
      const u0 = -Math.cos(a0) * R, u1 = -Math.cos(a1) * R, v0 = Math.sin(a0) * rise, v1 = Math.sin(a1) * rise;
      const A = Q(u0), B = Q(u1);
      const yb = y + H - bh - rise;
      M.G.beam(mat, [A[0], yb + v0, A[1]], [B[0], yb + v1, B[1]], pw * 0.6, 0.5);
      void cy;
    }
  }
  if (o.kind === 'roof') {
    const rf = o.roof ?? 'roofRed', yR = y + H, d = pw * 0.8 / 2 + 0.8;
    const A0 = Q(-W / 2 - 0.6, -d), A1 = Q(W / 2 + 0.6, -d), B0 = Q(-W / 2 - 0.6, d), B1 = Q(W / 2 + 0.6, d), R0 = Q(-W / 2 + 0.6, 0), R1 = Q(W / 2 - 0.6, 0);
    M.G.quad(rf, [B0[0], yR, B0[1]], [B1[0], yR, B1[1]], [R1[0], yR + 1.3, R1[1]], [R0[0], yR + 1.3, R0[1]], [n[0], 1, n[1]]);
    M.G.quad(rf, [A0[0], yR, A0[1]], [A1[0], yR, A1[1]], [R1[0], yR + 1.3, R1[1]], [R0[0], yR + 1.3, R0[1]], [-n[0], 1, -n[1]]);
    M.G.triF(rf, [A1[0], yR, A1[1]], [B1[0], yR, B1[1]], [R1[0], yR + 1.3, R1[1]], [t[0], 1, t[1]]);
    M.G.triF(rf, [A0[0], yR, A0[1]], [B0[0], yR, B0[1]], [R0[0], yR + 1.3, R0[1]], [-t[0], 1, -t[1]]);
  }
  // the name on both faces of the beam
  const letters = o.letters ?? 'sign';
  for (const s of [1, -1]) {
    const nn: V2 = [n[0] * s, n[1] * s];
    const f = Q(0, s * (pw * 0.4 + 0.02));
    const h1 = o.sub ? bh * 0.4 : bh * 0.5;
    if (s > 0 || !o.sub) sign(M, o.name, { at: f, y: y + H - bh + (o.sub ? bh * 0.45 : bh * 0.25), n: nn, h: h1, mat: letters, maxW: W - 0.8, depth: 0.12 });
    else sign(M, o.name, { at: f, y: y + H - bh + bh * 0.3, n: nn, h: h1, mat: letters, maxW: W - 0.8, depth: 0.12 });
    if (o.sub && s > 0) sign(M, o.sub, { at: f, y: y + H - bh + bh * 0.1, n: nn, h: bh * 0.2, mat: letters, maxW: W - 1.2, depth: 0.08 });
  }
  if (o.ta) {
    // a board over the beam with the Tamil name
    const f = Q(0, 0);
    M.G.box(trim, f[0], y + H + 0.9, f[1], W * 0.7, 1.3, 0.3, yaw);
    for (const s of [1, -1]) {
      const nn: V2 = [n[0] * s, n[1] * s];
      label(S.C, group, o.ta, Q(0, s * 0.17), y + H + 0.9, nn, { h: 0.75, color: o.taColor ?? '#fff3c8', maxW: W * 0.66, glow: 0.6, off: 0.02 });
    }
  }
  if (o.booth !== false) {
    const b = Q(span / 2 + pw + 4.5, -6);
    M.G.box('offwhite', b[0], y + 1.3, b[1], 2.4, 2.6, 2.4, yaw);
    M.G.box('roofBlue', b[0], y + 2.75, b[1], 3.0, 0.3, 3.0, yaw);
    M.G.box('windowLit', b[0] + n[0] * 1.21, y + 1.6, b[1] + n[1] * 1.21, 1.6, 0.9, 0.02, yaw);
  }
}

/** The compound wall round every part of the site, with gaps (point and radius) at the gates. */
export function wall(S: BigSite, gaps: [V2, number][], o: { h?: number; mat?: MKey; cop?: MKey; minArea?: number } = {}) {
  for (const r of S.parts) {
    if (r.length < 3 || ringArea(r) < (o.minArea ?? 2000)) continue;
    boundary(S.M, r, o.h ?? 2.1, { mat: o.mat ?? 'offwhite', cop: o.cop ?? 'concrete', closed: true, step: 30, gaps });
  }
}

/** An overhead water tank: a cylindrical or square tank on a frame of columns, h to the top. */
export function tank(S: BigSite, p: V2, o: { h?: number; r?: number; mat?: MKey; square?: boolean } = {}) {
  const M = S.M, y = M.g(p[0], p[1]), h = o.h ?? 18, r = o.r ?? 4.5, mat = o.mat ?? 'concrete', th = Math.min(5, h * 0.3);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2, q: V2 = [p[0] + Math.cos(a) * r * 0.75, p[1] + Math.sin(a) * r * 0.75];
    M.G.post(mat, q[0], q[1], y - 0.5, y + h - th, 0.3, 0.3, 6);
  }
  for (const f of [0.35, 0.7]) M.G.post(mat, p[0], p[1], y + (h - th) * f - 0.2, y + (h - th) * f + 0.2, r * 0.8, r * 0.8, 6);
  if (o.square) M.G.box(mat, p[0], y + h - th / 2, p[1], r * 2, th, r * 2, 0);
  else { M.G.post(mat, p[0], p[1], y + h - th, y + h, r * 0.85, r, 12); M.G.post(mat, p[0], p[1], y + h, y + h + 0.8, r, 0.6, 12); }
}

/** flush and return */
export function finish(S: BigSite, group: THREE.Group) { S.C.build(group); }

export function mulberry(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export { type Edge, type MKey, type V2, at, centreOf, edgeOf, inset, ringArea, ringEdges, seat, inside, lean, label };
