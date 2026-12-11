// Shared helpers for the city temples round (Adi Kesava Perumal, the Ramakrishna Math, Marundeeswarar, Kalikambal,
// Kachaleeswarar, Madhya Kailash, ISKCON). Never loaded as a landmark (files starting with "_" are helpers).
//
//   siteMode(kit, lm)          the suppression the tile builder applies to the site: the record's own, else its
//                              "auto" rule (a mapped building drops itself, any other outline drops what stands inside)
//   tileDrops(kit, lm)         the record's mapped buildings and satellite footprints the tiles drop for the site
//                              ("inside": centroid inside the ring grown by 4 m; "self": more than half of the smaller
//                              of the two overlaps the site), so the model stands in for exactly those
//   overlapShare(a, b)         share of ring a lying inside ring b (sampled)
//   wallLine(T, line, o)       a compound wall along an open mapped polyline (barrier=wall), kavi striped or plain,
//                              with gaps where skip(p) is true
//   scaffold(T, M, o)          casuarina-pole scaffolding round a tapering tower under repair (poles, ledgers, braces)
//   board(kit, group, M, text, o)  a painted board with real text (kit.textPanel) on a face, facing +z of frame M
//   bulb(T, m, M, r, h, o)     a bulbous dome (Bengal / Rajput chhatri dome) on a drum, with an optional finial
//   chhatri(T, M, s, o)        a small open pavilion: four posts, a square chajja and a bulb dome
//   pidha(T, M, o)             a Kalinga pidha deul roof: stepped, receding square tiers, a bell (ghanta), amalaka
//                              and kalasam (the stepped pavilion roofs of Odisha temples)
//   rekha(T, M, o)             a Kalinga rekha deul tower: a tall curvilinear spire on a square plan with ribbed
//                              offsets (pagas), an amalaka, kalasa and an optional disc (Sudarshana chakra)
//
// Frames follow _dravidian.ts: build each part in its own frame (front looking to +z) and place it with place().
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LocalFeature, MatName } from '../kit';
import { type V2, Temple, angleOf, ccw, centroid, clamp, insideRing, lathe, offsetRing, place, stripes, sub } from './_dravidian';
import { area, outward } from './_towers';

// ---------------------------------------------------------------------------------------------- tile rules

/** The tile builder's suppression for this site (see build_tiles.py: "auto" = self for a mapped building). */
export function siteMode(kit: Kit, lm: Landmark): 'self' | 'inside' {
  const s = (lm as { suppress?: string }).suppress;
  if (s === 'self' || s === 'inside') return s;
  const own = lm.osm ? kit.feature(lm, lm.osm) : undefined;
  return own?.t?.building ? 'self' : 'inside';
}

/** Share of ring a that lies inside ring b, sampled on a grid of about `n` x `n` points over a's bounds. */
export function overlapShare(a: V2[], b: V2[], n = 14): number {
  if (a.length < 3 || b.length < 3) return 0;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of a) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  let ina = 0, both = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const p: V2 = [x0 + ((i + 0.5) * (x1 - x0)) / n, z0 + ((j + 0.5) * (z1 - z0)) / n];
    if (!insideRing(p, a)) continue;
    ina++;
    if (insideRing(p, b)) both++;
  }
  return ina ? both / ina : 0;
}

/** The record's mapped buildings and satellite footprints (features with a height and a ring) the tiles drop. */
export function tileDrops(kit: Kit, lm: Landmark, buffer = 4): LocalFeature[] {
  const ring = kit.ringLocal(lm);
  if (ring.length < 3) return [];
  const all = kit.features(lm, (f) => f.bh !== undefined && !!f.r).filter((f) => f.ring && f.ring.length >= 3);
  if (siteMode(kit, lm) === 'inside') {
    const grown = offsetRing(ring, buffer);
    return all.filter((f) => insideRing(centroid(f.ring!), grown));
  }
  const As = Math.abs(area(ring));
  return all.filter((f) => {
    const Af = Math.abs(area(f.ring!));
    return overlapShare(f.ring!, ring) * Af > 0.5 * Math.min(Af, As);
  });
}

// ------------------------------------------------------------------------------------------- walls on lines

export interface WallLineOpts {
  height: number; thick?: number; y0?: number;
  /** leave the wall out where this is true (gates, gopurams) */
  skip?: (p: V2) => boolean;
  /** red-and-white kavi stripes on both faces (default true) */
  kavi?: boolean;
  period?: number; stripe?: number;
  wall?: MatName; coping?: MatName;
  /** lamps on both faces every so many metres (0 = none) */
  lamps?: number;
}
/** A compound wall centred on an open polyline (a mapped barrier=wall), with kavi stripes on both faces. */
export function wallLine(T: Temple, line: V2[], o: WallLineOpts) {
  const th = o.thick ?? 0.55, h = o.height, y0 = o.y0 ?? 0, per = o.period ?? 1.8, sw = o.stripe ?? 0.8;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.4) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n: V2 = [-t[1], t[0]];
    const k = Math.max(1, Math.round(len / 1.2));
    const keep: boolean[] = [];
    for (let j = 0; j < k; j++) {
      const s = ((j + 0.5) * len) / k;
      keep.push(!o.skip?.([a[0] + t[0] * s, a[1] + t[1] * s]));
    }
    let j = 0;
    while (j < k) {
      if (!keep[j]) { j++; continue; }
      let e = j;
      while (e + 1 < k && keep[e + 1]) e++;
      const s0 = (j * len) / k - (j === 0 && i > 0 ? th / 2 : 0), s1 = ((e + 1) * len) / k + (e === k - 1 && i + 2 < line.length ? th / 2 : 0);
      const mid = (s0 + s1) / 2, L = s1 - s0;
      const M = place(a[0] + t[0] * mid, a[1] + t[1] * mid, angleOf(n), y0);
      T.box(o.wall ?? 'lime', M, -L / 2, -1.5, -th / 2, L / 2, h, th / 2);
      T.box(o.coping ?? 'offwhite', M, -L / 2 - 0.04, h, -th / 2 - 0.08, L / 2 + 0.04, h + 0.2, th / 2 + 0.08);
      const pa: V2 = [a[0] + t[0] * Math.max(0, s0), a[1] + t[1] * Math.max(0, s0)], pb: V2 = [a[0] + t[0] * Math.min(len, s1), a[1] + t[1] * Math.min(len, s1)];
      if (o.kavi !== false && L > per * 0.8) {
        const hn = th / 2;
        stripes(T, [pa[0] + n[0] * hn, pa[1] + n[1] * hn], [pb[0] + n[0] * hn, pb[1] + n[1] * hn], n, 0.02, y0 + 0.3, y0 + h - 0.22, per, sw);
        stripes(T, [pb[0] - n[0] * hn, pb[1] - n[1] * hn], [pa[0] - n[0] * hn, pa[1] - n[1] * hn], [-n[0], -n[1]], 0.02, y0 + 0.3, y0 + h - 0.22, per, sw);
      }
      if (o.lamps && L > o.lamps * 0.6) {
        const nl = Math.max(1, Math.round(L / o.lamps));
        for (let q = 0; q < nl; q++) {
          const x = -L / 2 + ((q + 0.5) * L) / nl;
          for (const zs of [-1, 1]) T.box('lamp', M, x - 0.22, h - 0.85, zs * th / 2, x + 0.22, h - 0.6, zs * (th / 2 + 0.26));
        }
      }
      j = e + 1;
    }
  }
}

// ---------------------------------------------------------------------------------------------- scaffolding

export interface ScaffoldOpts {
  /** the tower's width (along x) and depth at the bottom (y0) and top (y1) of the cage */
  w0: number; d0: number; w1: number; d1: number; y0: number; y1: number;
  /** clearance from the tower face, pole spacing and lift height (m) */
  gap?: number; bay?: number; lift?: number;
  mat?: MatName;
}
/** Casuarina-pole scaffolding round a tapering tower (frame M, the tower's axis at x = z = 0). */
export function scaffold(T: Temple, M: THREE.Matrix4, o: ScaffoldOpts) {
  const gap = o.gap ?? 0.7, bay = o.bay ?? 1.8, lift = o.lift ?? 2.0, m = o.mat ?? 'weathered', pr = 0.07;
  const hw = (y: number) => (o.w0 + (o.w1 - o.w0) * ((y - o.y0) / (o.y1 - o.y0))) / 2 + gap;
  const hd = (y: number) => (o.d0 + (o.d1 - o.d0) * ((y - o.y0) / (o.y1 - o.y0))) / 2 + gap;
  // the poles lean with the taper: each runs from its foot to its head on the face
  const faces: [number, boolean][] = [[0, true], [Math.PI, true], [Math.PI / 2, false], [-Math.PI / 2, false]];
  for (const [turn, main] of faces) {
    const F = sub(M, 0, 0, 0, turn);
    const half = (y: number) => (main ? hw(y) : hd(y)), out = (y: number) => (main ? hd(y) : hw(y));
    const n = Math.max(2, Math.round((2 * half(o.y0)) / bay));
    for (let i = 0; i <= n; i++) {
      const u = -1 + (2 * i) / n;
      T.segment(m, F, [u * half(o.y0), o.y0 - 0.3, out(o.y0)], [u * half(o.y1), o.y1 + 0.6, out(o.y1)], pr * 2, pr * 1.6);
    }
    for (let y = o.y0 + lift; y < o.y1 + 0.3; y += lift) {
      T.segment(m, F, [-half(y) - 0.2, y, out(y)], [half(y) + 0.2, y, out(y)], pr * 1.6, pr * 1.6);
      // a plank walk on every second lift
      if (Math.round((y - o.y0) / lift) % 2 === 0) T.box('sandstone', F, -half(y), y + 0.06, out(y) - 0.45, half(y), y + 0.1, out(y) - 0.05);
    }
    // one diagonal brace per face
    T.segment(m, F, [-half(o.y0), o.y0, out(o.y0)], [half(o.y1) * 0.6, o.y1 - 1, out(o.y1 - 1)], pr * 1.4, pr * 1.2);
  }
}

// ------------------------------------------------------------------------------------------------ text boards

export interface BoardOpts {
  /** centre of the board in frame M (the board faces +z of M) */
  x?: number; y: number; z: number;
  h: number; color?: string; bg?: string | null; glow?: number; style?: string; weight?: string; font?: string;
  /** a frame (backing box) around the text in this colour, and its margin */
  frame?: MatName; margin?: number;
}
/** A painted board with real text on a face (kit.textPanel). Returns the board's width. */
export function board(kit: Kit, group: THREE.Group, T: Temple | null, M: THREE.Matrix4, text: string, o: BoardOpts): number {
  const p = kit.textPanel(text, { height: o.h, color: o.color, bg: o.bg, glow: o.glow, style: o.style, weight: o.weight, font: o.font });
  const w = (p.geometry as THREE.PlaneGeometry).parameters.width;
  p.applyMatrix4(M.clone().multiply(new THREE.Matrix4().makeTranslation(o.x ?? 0, o.y, o.z + 0.03)));
  p.castShadow = false;
  p.receiveShadow = true;
  group.add(p);
  if (T && o.frame) {
    const mg = o.margin ?? o.h * 0.12;
    T.box(o.frame, M, (o.x ?? 0) - w / 2 - mg, o.y - o.h / 2 - mg, o.z - 0.12, (o.x ?? 0) + w / 2 + mg, o.y + o.h / 2 + mg, o.z);
  }
  return w;
}

// ----------------------------------------------------------------------------------------- domes and pavilions

export interface BulbOpts {
  /** drum height under the dome (0 = none), number of sides, finial height and colour */
  drum?: number; sides?: number; finial?: number; finialMat?: MatName;
  /** 'bulb' Bengal / Rajput onion-shouldered dome, 'round' hemispherical, 'pot' amalaka-like squat */
  kind?: 'bulb' | 'round' | 'pot';
}
/** A dome of radius r and height h standing on y = 0 of frame M (on its drum, if any). Returns its top. */
export function bulb(T: Temple, m: MatName, M: THREE.Matrix4, r: number, h: number, o: BulbOpts = {}): number {
  const sides = o.sides ?? 12, dr = o.drum ?? 0;
  let y = 0;
  if (dr > 0) {
    T.geo(m, lathe([[r * 0.92, 0], [r * 0.92, dr], [r * 1.02, dr], [r * 1.02, dr + 0.08 * h]], sides), M);
    y = dr + 0.08 * h;
  }
  const prof: [number, number][] = o.kind === 'round'
    ? [[r, 0], [r * 0.97, h * 0.25], [r * 0.87, h * 0.5], [r * 0.66, h * 0.75], [r * 0.36, h * 0.93], [0.02, h]]
    : o.kind === 'pot'
      ? [[r * 0.8, 0], [r, h * 0.28], [r * 0.98, h * 0.55], [r * 0.7, h * 0.82], [r * 0.3, h * 0.95], [0.02, h]]
      : [[r * 0.86, 0], [r * 1.02, h * 0.16], [r * 1.06, h * 0.34], [r * 0.92, h * 0.55], [r * 0.6, h * 0.74], [r * 0.26, h * 0.88], [r * 0.12, h * 0.95], [0.02, h]];
  T.geo(m, lathe(prof, sides), sub(M, 0, y, 0));
  y += h;
  const f = o.finial ?? h * 0.35;
  if (f > 0) {
    const fm = o.finialMat ?? 'gold';
    T.geo(fm, lathe([[r * 0.16, 0], [r * 0.2, f * 0.18], [r * 0.08, f * 0.32], [r * 0.14, f * 0.5], [r * 0.05, f * 0.62], [r * 0.03, f]], 6), sub(M, 0, y - h * 0.03, 0));
    y += f;
  }
  return y;
}

/** A small open pavilion (chhatri) of side s on y = 0 of frame M: four posts, a chajja and a bulb dome. Returns its top. */
export function chhatri(T: Temple, M: THREE.Matrix4, s: number, o: { body?: MatName; dome?: MatName; h?: number } = {}): number {
  const b = o.body ?? 'offwhite', h = o.h ?? s * 1.1, p = s * 0.12;
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.box(b, M, xs * s / 2 - (xs > 0 ? p : 0), 0, zs * s / 2 - (zs > 0 ? p : 0), xs * s / 2 + (xs < 0 ? p : 0), h * 0.55, zs * s / 2 + (zs < 0 ? p : 0));
  T.frustum(b, M, 0, 0, h * 0.55, h * 0.64, s, s, s * 1.3, s * 1.3, true, true);
  return bulb(T, o.dome ?? b, sub(M, 0, h * 0.64, 0), s * 0.42, s * 0.5, { finial: s * 0.25 }) + h * 0.64;
}

export interface PidhaOpts { w: number; d?: number; h: number; tiers?: number; mat?: MatName; trim?: MatName; kalasam?: MatName }
/**
 * A Kalinga pidha roof (stepped, receding tiers) of width w (x) and depth d (z) on y = 0 of frame M, rising h to the
 * kalasam tip: `tiers` cornice slabs, a bell-shaped ghanta, the ribbed amalaka and the kalasam. Returns its top.
 */
export function pidha(T: Temple, M: THREE.Matrix4, o: PidhaOpts): number {
  const n = o.tiers ?? 4, w = o.w, d = o.d ?? o.w, m = o.mat ?? 'white', tr = o.trim ?? m;
  const stack = o.h * 0.62, step = stack / n;
  for (let i = 0; i < n; i++) {
    const f0 = 1 - 0.62 * (i / n), f1 = 1 - 0.62 * ((i + 0.55) / n);
    const y = i * step;
    T.frustum(m, M, 0, 0, y, y + step * 0.45, w * f0 * 0.86, d * f0 * 0.86, w * f0 * 0.82, d * f0 * 0.82, false);
    T.frustum(tr, M, 0, 0, y + step * 0.45, y + step, w * f0 * 1.02, d * f0 * 1.02, w * f1 * 0.9, d * f1 * 0.9, true);
  }
  const r = Math.min(w, d) * 0.2, yb = stack;
  T.geo(m, lathe([[r * 1.25, 0], [r * 1.3, o.h * 0.05], [r * 0.95, o.h * 0.12], [r * 0.7, o.h * 0.16]], 12), sub(M, 0, yb, 0));
  // the ribbed amalaka
  T.geo(tr, lathe([[r * 0.55, 0], [r * 0.95, o.h * 0.03], [r * 1.0, o.h * 0.06], [r * 0.9, o.h * 0.09], [r * 0.5, o.h * 0.11]], 16), sub(M, 0, yb + o.h * 0.16, 0));
  const yk = yb + o.h * 0.27, kh = o.h - (yk - 0) ;
  T.inst('kalasam', M, 0, yk, 0, 0, Math.max(0.3, kh * 0.55), Math.max(0.4, kh), Math.max(0.3, kh * 0.55), o.kalasam ?? 'gold');
  return o.h;
}

export interface RekhaOpts {
  /** base width (square plan), height of the curved spire (the gandi) and of the crown above it */
  w: number; h: number; crown?: number;
  mat?: MatName; rib?: MatName; amalaka?: MatName; kalasam?: MatName;
  /** a disc on a short mast above the kalasam (the Sudarshana chakra), its radius */
  chakra?: number;
}
/** A Kalinga rekha deul spire on y = 0 of frame M: square in plan with offset ribs, curving in to the neck, then the
 *  amalaka, the kalasa and an optional chakra. Returns its top. */
export function rekha(T: Temple, M: THREE.Matrix4, o: RekhaOpts): number {
  const w = o.w, H = o.h, m = o.mat ?? 'white', rib = o.rib ?? m, K = 7;
  const half = (t: number) => (w / 2) * (1 - 0.58 * Math.pow(t, 1.7));
  for (let k = 0; k < K; k++) {
    const t0 = k / K, t1 = (k + 1) / K;
    const y0 = H * t0, y1 = H * t1;
    T.frustum(m, M, 0, 0, y0, y1, 2 * half(t0), 2 * half(t0), 2 * half(t1), 2 * half(t1), k === K - 1);
    // the central offset rib (raha paga) on every face and the horizontal bhumi bands
    for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const F = sub(M, 0, 0, 0, turn);
      T.quad(rib, F, [-half(t0) * 0.32, y0, half(t0) + 0.06], [half(t0) * 0.32, y0, half(t0) + 0.06], [half(t1) * 0.32, y1, half(t1) + 0.06], [-half(t1) * 0.32, y1, half(t1) + 0.06], [0, 0.2, 1]);
    }
    if (k > 0) T.frustum(rib, M, 0, 0, y0 - 0.12, y0 + 0.12, 2 * half(t0) + 0.25, 2 * half(t0) + 0.25, 2 * half(t0) + 0.25, 2 * half(t0) + 0.25, false);
  }
  const r = half(1) * 1.05, c = o.crown ?? w * 0.75;
  let y = H;
  T.geo(m, lathe([[r * 0.7, 0], [r * 0.6, c * 0.1]], 12), sub(M, 0, y, 0));
  y += c * 0.1;
  T.geo(o.amalaka ?? rib, lathe([[r * 0.65, 0], [r * 1.15, c * 0.08], [r * 1.2, c * 0.16], [r * 1.05, c * 0.24], [r * 0.5, c * 0.3]], 16), sub(M, 0, y, 0));
  y += c * 0.3;
  const kh = c * 0.45;
  T.inst('kalasam', M, 0, y, 0, 0, kh * 0.6, kh, kh * 0.6, o.kalasam ?? 'gold');
  y += kh;
  if (o.chakra) {
    T.box(o.kalasam ?? 'gold', M, -0.05, y - 0.1, -0.05, 0.05, y + o.chakra * 1.3, 0.05);
    T.geo(o.kalasam ?? 'gold', new THREE.TorusGeometry(o.chakra, o.chakra * 0.12, 4, 14), sub(M, 0, y + o.chakra * 1.2, 0));
    y += o.chakra * 2.3;
  }
  return y;
}

/**
 * The tapering envelope of a gopuram() as _dravidian.ts builds it: B the top of the stone base, B1 the top of its
 * first storey, tTop the top of the storeys, and the storeys' width and depth at a height (wAt, dAt), so boards,
 * emblems and scaffolding can be fixed to its faces. Pass the same options as to gopuram().
 */
export function gopuramEnvelope(o: { width: number; depth: number; height: number; baseHeight?: number; topWidth?: number; topDepth?: number }) {
  const W = o.width, D = o.depth, H = o.height;
  const B = o.baseHeight ?? clamp(H * 0.28, 4.5, 15);
  const Wt = Math.max(1.6, W * (o.topWidth ?? 0.42)), Dt = Math.max(1.3, D * (o.topDepth ?? 0.36));
  const kalH = clamp(H * 0.05, 0.8, 2.4), hv = clamp(0.34 * Wt, 1.2, 5.5), cb = 0.14 * hv;
  const tTop = H - kalH - 0.06 - hv - cb;
  const W0 = W * 0.94, D0 = D * 0.9;
  const wAt = (y: number) => W0 + ((Wt - W0) * (y - B)) / (tTop - B), dAt = (y: number) => D0 + ((Dt - D0) * (y - B)) / (tTop - B);
  return { B, B1: B * 0.6, tTop, Wt, Dt, W0, D0, wAt, dAt, crownTop: tTop + cb + hv };
}

/** Split a ring at its single reflex corner into two parts, along the edge at that corner that runs most nearly along
 *  `dir` (a unit ground vector); returns null when the ring has no single reflex corner. */
export function splitAtNotch(ringIn: V2[], dir: V2): [V2[], V2[]] | null {
  const r = ccw(ringIn), n = r.length;
  const reflex: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = r[(i - 1 + n) % n], c = r[i], q = r[(i + 1) % n];
    const cr = (c[0] - p[0]) * (q[1] - c[1]) - (c[1] - p[1]) * (q[0] - c[0]);
    if (cr < -1e-6) reflex.push(i);
  }
  if (reflex.length !== 1) return null;
  const i = reflex[0], c = r[i], p = r[(i - 1 + n) % n], q = r[(i + 1) % n];
  const u1: V2 = [q[0] - c[0], q[1] - c[1]], u2: V2 = [c[0] - p[0], c[1] - p[1]];
  const l1 = Math.hypot(...u1), l2 = Math.hypot(...u2);
  const a1 = Math.abs((u1[0] * dir[0] + u1[1] * dir[1]) / l1), a2 = Math.abs((u2[0] * dir[0] + u2[1] * dir[1]) / l2);
  const u = a1 >= a2 ? [u1[0] / l1, u1[1] / l1] : [u2[0] / l2, u2[1] / l2];
  const nx = -u[1], nz = u[0], k = nx * c[0] + nz * c[1];
  const A = clipHalfLocal(r, nx, nz, k), B = clipHalfLocal(r, -nx, -nz, -k);
  if (A.length < 3 || B.length < 3) return null;
  return Math.abs(area(A)) >= Math.abs(area(B)) ? [A, B] : [B, A];
}
/** Keep the part of a ring where nx * x + nz * z <= c; vertices within 5 cm of the line count as on it, and the
 *  zero-width spikes that leaves along the cut are removed. */
function clipHalfLocal(ring: V2[], nx: number, nz: number, c: number): V2[] {
  const out: V2[] = [];
  const f = (p: V2) => { const v = nx * p[0] + nz * p[1] - c; return Math.abs(v) < 0.05 ? 0 : v; };
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], fa = f(a), fb = f(b);
    if (fa <= 0) out.push(a);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  // drop vertices that sit on a straight line between their neighbours (spikes and collinear points)
  let changed = true;
  while (changed && out.length > 3) {
    changed = false;
    for (let i = 0; i < out.length; i++) {
      const p = out[(i - 1 + out.length) % out.length], q = out[i], r = out[(i + 1) % out.length];
      const ux = q[0] - p[0], uz = q[1] - p[1], vx = r[0] - q[0], vz = r[1] - q[1];
      const cr = ux * vz - uz * vx, lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz);
      if (lu < 0.02 || lv < 0.02 || Math.abs(cr) < 0.004 * lu * lv) { out.splice(i, 1); changed = true; break; }
    }
  }
  return out;
}

/**
 * The band just inside a ring, `depth` deep, as one quad per edge (edge, then the matching edge of the ring shrunk
 * by depth): the ranges (corridors) that line a temple's outer wall. Edges shorter than minLen and quads that fold
 * over (narrow parts of the ring) are left out.
 */
export function rangeStrips(ringIn: V2[], depth: number, minLen = 2.5): V2[][] {
  const r = ccw(ringIn), inner = offsetRing(r, -depth), out: V2[][] = [];
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length, a = r[i], b = r[j];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < minLen) continue;
    const q: V2[] = [a, b, inner[j], inner[i]];
    if (area(q) < depth * minLen * 0.5) continue;
    out.push(q);
  }
  return out;
}

/**
 * A roof parapet along a closed ring at height y (h tall, t thick), its outer face `out` metres outside the ring
 * (side = 1 for the ring's outside, -1 to face inwards, as round a court); kavi stripes on its outer face when
 * `kavi`; segments whose middle passes skip(p) are left out.
 */
export function parapetLine(T: Temple, ringIn: V2[], y: number, h: number, o: { t?: number; out?: number; side?: 1 | -1; kavi?: boolean; skip?: (p: V2) => boolean; mat?: MatName } = {}) {
  const r = ccw(ringIn), t = o.t ?? 0.28, out = o.out ?? 0.06, sd = o.side ?? 1;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.3) continue;
    const n0 = outward(a, b, 1), n: V2 = [n0[0] * sd, n0[1] * sd];
    const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (o.skip?.(m)) continue;
    const M = place(m[0] + n[0] * (out - t / 2), m[1] + n[1] * (out - t / 2), angleOf(n), y);
    T.box(o.mat ?? 'lime', M, -len / 2 - t / 2, -0.02, -t / 2, len / 2 + t / 2, h, t / 2);
    T.box('offwhite', M, -len / 2 - t / 2 - 0.03, h, -t / 2 - 0.04, len / 2 + t / 2 + 0.03, h + 0.08, t / 2 + 0.04);
    if (o.kavi) {
      const pa: V2 = [a[0] + n[0] * out, a[1] + n[1] * out], pb: V2 = [b[0] + n[0] * out, b[1] + n[1] * out];
      if (sd > 0) stripes(T, pa, pb, n, 0.02, y + 0.06, y + h - 0.06, 2.2, 0.8);
      else stripes(T, pb, pa, n, 0.02, y + 0.06, y + h - 0.06, 2.2, 0.8);
    }
  }
}

/** Point-in-ring with a clearance: true when p is inside the ring shrunk by d (d < 0 grows it). */
export function insideBy(p: V2, ring: V2[], d: number): boolean {
  return insideRing(p, offsetRing(ccw(ring), -d));
}

/** The longest edge of a ring as [a, b, outward normal]. */
export function longestEdge(ring: V2[]): [V2, V2, V2] {
  const r = ccw(ring);
  let best = 0, bi = 0;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l > best) { best = l; bi = i; }
  }
  const a = r[bi], b = r[(bi + 1) % r.length];
  return [a, b, outward(a, b, 1)];
}

export { clamp };
