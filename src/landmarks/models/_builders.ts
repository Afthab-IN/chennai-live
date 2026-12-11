// Parts and a driver for the famous-builder apartment complexes (batch FB: L&T, TVH, Godrej, Sobha, Radiance, Alliance,
// Casagrand, Prestige, Brigade, Mahindra), built on _amarprakash.ts, _modern.ts, _campus.ts, _residential.ts and
// _towersres.ts (never edited here). Never loaded as a landmark.
//
//   hiTower(C, ring, floors, st)   a high-rise apartment tower on a footprint: an open stilt storey, punched windows with
//                                  balcony stacks, full-height accent strips, a crown frame over the roof, lift rooms and
//                                  tanks, red aviation lights at the corners when it rises over 45 m
//   clubhouse(C, ring, h, o)       a low clubhouse: plastered walls over a glazed ground floor, a roof pergola
//   complex(kit, lm, spec)         the whole site from its record: every tower and block on its footprint at its measured
//                                  height (floors capped by the published count), the clubhouse, the mapped pools, every
//                                  other footprint, gates with the complex's name, the compound wall, lamps and planting;
//                                  optionally blocks traced on imagery that no footprint maps (spec.extra, in lon/lat)
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type MKey, type V2, at, centreOf, inset, ringArea, ringEdges, seat } from './_campus';
import { claimed, siteRings } from './_itparks';
import { inside } from './_airport';
import { aviationTop } from './_towersres';
import { bandRing, punchFace, simplifyRing } from './_residential';
import { type AptStyle, aptBlock, boundary, grounds, pool, siteGates } from './_amarprakash';
import { type LL, LonLat } from './_lonlat';

export interface HiStyle extends AptStyle {
  /** the crown: a frame of beams standing over the roof edge (its colour and height); null for none */
  frame?: MKey | null; frameH?: number;
  /** a floor band in the trim colour every this many floors (0: none) */
  bandEvery?: number;
  /** share of stilt bays with a parked car (cars cost triangles) */
  cars?: number;
}

/**
 * A high-rise apartment tower on a footprint with `floors` storeys over the stilt. The body is aptBlock's (stilt, punched
 * windows, balcony stacks, accent strips, parapet, lift rooms and tanks) at the height the floor count gives; on top of
 * it a crown frame and, over 45 m, red aviation lights.
 */
export function hiTower(C: Campus, ring: V2[], floors: number, st: HiStyle): { y0: number; top: number } {
  const M = C.M, par = st.parapet ?? 1.2;
  const h = st.stilt + floors * st.floor + par;
  const { y0, roof } = aptBlock(C, ring, h, st, { cars: st.cars ?? 0 });
  const plan = simplifyRing(ring, st.simplify ?? 1.6);
  const every = st.bandEvery ?? 0;
  if (every > 0) {
    for (let k = every; k < floors - 1; k += every) bandRing(M, plan, y0 + st.stilt + k * st.floor - 0.15, 0.3, 0.18, st.trim, { minLen: 4, soffit: false });
  }
  let top = roof + par;
  if (st.frame !== null) {
    // a frame of thin beams standing proud of the parapet (the headroom crown most of these towers carry)
    const fh = st.frameH ?? 2.6, fr = inset(plan, 0.4), mat = st.frame ?? st.crown ?? st.trim;
    for (const e of ringEdges(fr, 4)) {
      M.G.beam(mat, [e.a[0], top + fh - 0.2, e.a[1]], [e.b[0], top + fh - 0.2, e.b[1]], 0.35, 0.4);
      const n = Math.max(1, Math.round(e.len / 12));
      for (let k = 0; k < n; k++) {
        const u = (k * e.len) / n, p: V2 = [e.a[0] + e.t[0] * u, e.a[1] + e.t[1] * u];
        M.G.box(mat, p[0], top + fh / 2, p[1], 0.3, fh, 0.3, -Math.atan2(e.t[1], e.t[0]));
      }
    }
    top += fh;
  }
  if (top - y0 > 45) aviationTop(M, plan, top + 0.2, 4);
  return { y0, top };
}

/** A low clubhouse: a glazed ground floor under plastered walls, a parapet and a pergola on part of the roof. */
export function clubhouse(C: Campus, ring: V2[], h: number, o: { wall?: MKey; trim?: MKey } = {}) {
  const M = C.M, s = seat(M, ring), y0 = s.y, wall = o.wall ?? 'white', trim = o.trim ?? 'offwhite';
  const plan = simplifyRing(ring, 1.5), hh = Math.max(5, Math.min(h, 14)), gf = 4.2;
  M.G.walls(trim, plan, s.lo - 1.5, y0 + 0.4);
  M.G.walls('darkGlass@0.35', inset(plan, 0.6), y0, y0 + gf);
  M.G.walls(wall, plan, y0 + gf, y0 + hh);
  M.G.cap(wall, plan, y0 + gf, -1);
  bandRing(M, plan, y0 + gf - 0.2, 0.45, 0.4, trim, { minLen: 2, soffit: false });
  for (const e of ringEdges(plan, 4)) {
    if (hh - gf > 3) punchFace(M, e, y0 + gf, y0 + hh - 0.9, { wall, floor: hh - gf - 0.9, bay: 4.5, win: [2.6, 1.8], sill: 0.9, share: 0.5, mode: 'retail', minLen: 6, margin: 1 });
  }
  M.G.walls(trim, plan, y0 + hh, y0 + hh + 1.0);
  M.G.cap('concrete', plan, y0 + hh + 0.1, 1);
  // pergola over the middle of the roof
  const inner = inset(plan, Math.min(6, Math.sqrt(ringArea(plan)) / 4));
  if (inner.length >= 3 && ringArea(inner) > 30) {
    const es = ringEdges(inner, 2).sort((a, b) => b.len - a.len), e = es[0];
    if (e) {
      const yaw = -Math.atan2(e.t[1], e.t[0]);
      for (let u = 1; u < e.len - 1; u += 1.6) {
        const p: V2 = [e.a[0] + e.t[0] * u - e.n[0] * 3, e.a[1] + e.t[1] * u - e.n[1] * 3];
        if (inside(p, plan)) M.G.box('bronze', p[0], y0 + hh + 3.0, p[1], 0.2, 0.25, 6, yaw);
      }
    }
  }
}

// ================================================================================================== the driver

export interface ComplexSpec {
  seed: number;
  /** tower style (tall footprints) and the block style (mid-rise footprints) */
  tower: HiStyle; block?: AptStyle;
  /** a footprint at least this tall (Google 2.5D or OSM) is a tower; lower ones from blockMin up are blocks */
  towerMin?: number; blockMin?: number; minArea?: number;
  /** floor count of a tower from its measured height h and footprint id (default: the whole floors that fit, clamped) */
  floors?: (h: number, id: string) => number;
  /** published floor range over the stilt */
  minFloors?: number; maxFloors?: number;
  /** a mid-rise block's parapet height from its measured height (default: as measured, under maxBlock) */
  maxBlock?: number;
  /** footprints to leave out (not buildings, or a neighbour's), and footprints known to be the clubhouse */
  skip?: string[]; club?: string[];
  /** the main gate name in plain letters and the direction it lies in (model frame point) */
  name?: string; main?: V2; frontGate?: boolean; arch?: boolean; gateMat?: MKey; gateTrim?: MKey; letters?: MKey;
  /** the compound wall colour; trees */
  wall?: MKey; trees?: number; spacing?: number; palms?: number; lampStep?: number;
  /** the note opening the notes string */
  note: string;
  /**
   * Blocks traced on imagery that no footprint maps, as lon/lat rings, drawn first in the block style (the tower style
   * when there is no block style) at `floors` over the stilt (default minFloors, else 4). Footprints centred inside one
   * are left out, so fragmentary footprints of a traced block are not drawn twice. Needs `extraSite`, the lon/lat outline
   * the record's ring was built from (see _lonlat.ts). Default: none, and nothing else changes.
   */
  extra?: ExtraBlock[]; extraSite?: LL[];
  /** the compound wall in runs up to this long (default: boundary()'s 8 m panels); long runs cost far fewer triangles */
  wallRun?: number;
}

/** A traced block: its outline in lon/lat (6 decimals), its storeys over the stilt, an id for the notes. */
export interface ExtraBlock { ring: LL[]; floors?: number; id?: string }

/** Build a complex from its record: see the header. */
export function complex(kit: Kit, lm: Landmark, spec: ComplexSpec): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, spec.seed);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const done = new Set<string>(spec.skip ?? []);
  const keep: V2[][] = [];
  const notes: string[] = [];
  const tMin = spec.towerMin ?? 30, bMin = spec.blockMin ?? 9, aMin = spec.minArea ?? 140;
  const st = spec.tower;
  const nFloors = (h: number, id: string) => {
    if (spec.floors) return spec.floors(h, id);
    const f = Math.round((h - st.stilt - (st.parapet ?? 1.2) - (st.frame === null ? 0 : (st.frameH ?? 2.6) * 0.5)) / st.floor);
    return Math.max(spec.minFloors ?? 4, Math.min(spec.maxFloors ?? 40, f));
  };
  let nt = 0, nb = 0, nx = 0;
  // the traced blocks first, so the footprints centred inside them fall inside their keep rings
  if (spec.extra?.length && spec.extraSite && spec.extraSite.length >= 3) {
    const ll = new LonLat(kit, lm, spec.extraSite);
    for (const e of spec.extra) {
      if (e.ring.length < 3) continue;
      const ring = ll.ring(e.ring), fl = e.floors ?? spec.minFloors ?? 4;
      if (spec.block) aptBlock(C, ring, spec.block.stilt + fl * spec.block.floor + (spec.block.parapet ?? 1.1), spec.block, { cars: 0 });
      else hiTower(C, ring, fl, st);
      keep.push(inset(ring, -2.5));
      nx++;
    }
  }
  const all = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r);
  // biggest first, so a tower's slivers fall inside its keep ring
  const order = all.filter((f) => f.ring && f.ring.length >= 3).sort((a, b) => ringArea(b.ring!) - ringArea(a.ring!));
  for (const f of order) {
    if (done.has(f.id) || !claimed(sites, f.ring!)) continue;
    const c = centreOf(f.ring!);
    if (keep.some((k) => inside(c, k))) { done.add(f.id); continue; }
    const h = f.bh ?? f.h ?? 0, A = ringArea(f.ring!);
    if ((spec.club ?? []).includes(f.id)) {
      done.add(f.id);
      clubhouse(C, f.ring!, h || 8, { wall: st.wall, trim: st.trim });
      keep.push(inset(f.ring!, -2));
      continue;
    }
    if (A < aMin) continue;
    if (h >= tMin) {
      done.add(f.id);
      hiTower(C, f.ring!, nFloors(h, f.id), st);
      keep.push(inset(f.ring!, -3));
      nt++;
    } else if (h >= bMin && spec.block) {
      done.add(f.id);
      aptBlock(C, f.ring!, Math.min(h, spec.maxBlock ?? 99), spec.block, { cars: 0.15 });
      keep.push(inset(f.ring!, -2.5));
      nb++;
    }
  }
  // the mapped pools
  for (const f of kit.features(lm, (x) => x.k === 'pool' && !!x.r)) {
    if (!f.ring || f.ring.length < 3 || !sites.some((s) => inside(centreOf(f.ring!), s))) continue;
    if (keep.some((k) => inside(centreOf(f.ring!), k))) continue;
    pool(C, f.ring, M.g(f.ring[0][0], f.ring[0][1]) + 0.35, { deck: 'sand', loungers: 6 });
    keep.push(inset(f.ring, -3));
  }
  const n = restLite(C, sites, done, keep, st.wall === 'white' ? 'offwhite' : st.wall, spec.block ?? null);
  // gates where the mapped roads cross the outline; with none, one in the middle of the front (+z) edge
  const roads = kit.features(lm, (x) => x.k === 'road' && !!x.l);
  let extra: V2[] | undefined;
  if (!roads.length || spec.frontGate) {
    let best: V2 | null = null, bz = -Infinity;
    for (const e of ringEdges(sites[0] ?? [], 8)) {
      const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
      if (m[1] > bz) { bz = m[1]; best = m; }
    }
    if (best) extra = [best];
  }
  const gates = siteGates(C, sites, {
    name: spec.name, main: spec.main ?? [0, 1e4], mat: spec.gateMat ?? st.wall, trim: spec.gateTrim ?? st.trim,
    letters: spec.letters ?? 'gold@0.8', extra, arch: spec.arch,
  });
  if (spec.wallRun) longWall(C, sites, gates, spec.wallRun, spec.wall ?? st.wall);
  else boundary(C, sites, gates, { mat: spec.wall ?? st.wall });
  lamps(C, sites, keep, spec.lampStep ?? 34);
  grounds(C, sites, keep, { n: spec.trees ?? 80, spacing: spec.spacing ?? 14, palms: spec.palms ?? 0.3 });
  C.build(group);
  notes.push(`${spec.note} Model: ${nt} towers and ${nb} blocks on their footprints${nx ? `, ${nx} traced on imagery` : ''}, ${n} small buildings.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * The compound wall as boundary() draws it (2.1 m, a concrete coping, gaps at the gates) but in runs up to `run` metres
 * along each edge instead of 8 m panels: a long site's wall then costs a tenth of the triangles.
 */
export function longWall(C: Campus, sites: V2[][], gates: V2[], run: number, mat: MKey, h = 2.1, gap = 7) {
  const M = C.M;
  for (const site of sites) {
    for (const e of ringEdges(site, 0.5)) {
      // cut the edge at the gates, then into runs
      const cuts: [number, number][] = [];
      let u0 = 0;
      const gs = gates.map((g) => (g[0] - e.a[0]) * e.t[0] + (g[1] - e.a[1]) * e.t[1])
        .filter((u, i) => u > -gap && u < e.len + gap && Math.abs((gates[i][0] - e.a[0]) * e.n[0] + (gates[i][1] - e.a[1]) * e.n[1]) < gap)
        .sort((a, b) => a - b);
      for (const g of gs) { if (g - gap > u0) cuts.push([u0, g - gap]); u0 = Math.max(u0, g + gap); }
      if (e.len > u0) cuts.push([u0, e.len]);
      for (const [a, b] of cuts) {
        const n = Math.max(1, Math.ceil((b - a) / run));
        for (let k = 0; k < n; k++) {
          const p = at(e, a + ((b - a) * k) / n, -0.3), q = at(e, a + ((b - a) * (k + 1)) / n, -0.3);
          if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5) continue;
          const gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
          M.G.beam(mat, [p[0], gp + h / 2 - 0.6, p[1]], [q[0], gq + h / 2 - 0.6, q[1]], 0.23, h + 1.2);
          M.G.beam('concrete', [p[0], gp + h + 0.05, p[1]], [q[0], gq + h + 0.05, q[1]], 0.34, 0.1);
        }
      }
    }
  }
}

/** Lamp posts every `step` metres along the internal roads (square posts: a third of the triangles of round ones). */
export function lamps(C: Campus, sites: V2[][], keep: V2[][], step = 34, h = 6) {
  const M = C.M;
  const pole = M.unit('box', 'darkSteel'), head = M.unit('box', 'lamp', false);
  for (const f of C.kit.features(C.lm, (x) => x.k === 'road' && !!x.l)) {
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
        M.put(pole, p[0], y, p[1], 0, 0.16, h, 0.16);
        M.put(head, p[0] - n[0] * 0.45, y + h, p[1] - n[1] * 0.45, 0, 0.8, 0.2, 0.35);
      }
      carry = ((carry - L) % step + step) % step;
    }
  }
}

/**
 * Every other footprint in the site the tiles leave to the model, cheaply: villas, clubrooms, booths and sheds as plain
 * plastered boxes with a parapet and a dark band per storey (about 20 triangles each); a mid-rise footprint (10 m and
 * over, 300 m2 and over) as an apartment block in the complex's block style.
 */
export function restLite(C: Campus, sites: V2[][], done: Set<string>, keep: V2[][], wall: MKey, blockSt: AptStyle | null): number {
  const M = C.M;
  let n = 0;
  for (const f of C.kit.features(C.lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    const c = centreOf(f.ring);
    if (keep.some((k) => inside(c, k))) continue;
    const h = Math.max(2.6, f.bh ?? f.h ?? 4), A = ringArea(f.ring);
    if (h >= 10 && A >= 300 && blockSt) { aptBlock(C, f.ring, Math.min(h, 40), blockSt, { cars: 0 }); n++; continue; }
    const plan = simplifyRing(f.ring, 1.2), s = seat(M, plan), y0 = s.y, hh = Math.min(h, 14);
    const top = y0 + hh;
    M.G.walls(wall, plan, s.lo - 1, top);
    M.G.cap('concrete', plan, top - 0.6, 1);
    M.G.walls('offwhite', inset(plan, -0.08), top - 0.6, top);
    const floors = Math.floor((hh - 1) / 3.1);
    for (let k = 0; k < floors && A > 40; k++) bandRing(M, plan, y0 + k * 3.1 + 1.0, 1.3, 0.04, 'darkGlass@0.25', { minLen: 3, soffit: false });
    n++;
  }
  return n;
}
