// Thirukazhukundram: the Bhaktavatsaleswarar temple in the town (the record's site) and the Vedagiriswarar temple on
// Vedagiri hill above it, joined by the long stairway; both belong to HR&CE temple TM001688 (Arulmigu Vedagireeswarar).
//
// MAPPED (OpenStreetMap and satellite data, read from the record at build time):
//   the town temple's outer compound w102597180 (site ring, about 168 x 149 m; OSM names it Vedhagiriswarar Temple and
//   tags it a building, so the tiles drop it and this model stands in for the whole compound); the Rishaba (Nandi)
//   Theertham inside it, OSM "Temple pond" w102597146 (2,027 m2, HR&CE 21,750 sq ft); the hill stairway w102597173 with
//   its per-vertex terrain heights; the hilltop shrine area w102597179; the shrine court at the foot of the steps
//   w102597183; the Sangu Theertham, OSM "Sangu Kulam" w102597175 (outside the temple, as HR&CE says). Everything on
//   the hill stands on the record's 20 m terrain grid (kit.groundAt): the stair treads, walls and the rock under the
//   hilltop temple follow it, nothing floats.
// ILLUSTRATED (placed from Bing imagery within 2 to 4 m, positions relative to the mapped outlines):
//   the four rajagopurams on the outer wall (east and west on the axis 24 m south of the centre, north 4.5 m west of
//   it, south 13 m east), the Rishi gopuram in the inner east wall, the inner compound wall (88 x 77 m), the shrine
//   ranges and the apsidal sanctum on the axis, flagstaff, Nandi, the two outer mandapams; on the hill the L-shaped
//   white temple 22 m south of the stair's top (the OSM area sits further north-east, on the bare summit), the rock it
//   stands on (the smoothed terrain peaks at 127 m; the real summit rock is higher), the visitor shelter, the eagle
//   rock, the rest mandapams at the stair's turns, all heights not in the data and the colours.
// FACTS USED (sources):
//   HR&CE TM001688 (hrce.tn.gov.in towers / tanks / structure / shrines, tid=1688): east rajagopuram 7 tiers, 33 x 18 x
//   14 m (height, width, depth), 9 kalasams; west 5 tiers, 28 x 16 x 13 m, 9 kalasams; south 7 tiers, 38 x 21 x 16 m,
//   11 kalasams; north 11 storeys (read as 9 tiers over the 2 granite storeys), 44 x 24 x 18 m, 11 kalasams; Rishi
//   gopuram 5 tiers, 22 x 12 x 9 m, 11 kalasams; all Chola, 12th century; Bhaktavatsaleswarar's vimana gajaprishta
//   (apsidal) over an apsidal sanctum; the rock-cut cave temple of Mahendravarman Pallava (7th century) on the hill;
//   Sangu Theertham 522,000 sq ft, 30 ft deep, outside the temple, walled, no central mandapam; Rishaba Theertham
//   inside. The hill temple of Vedagiriswarar reached by some 565 steps; the eagles once fed at noon beside the hilltop
//   shrine (Wikipedia "Vedagiriswarar Temple", thirukalukundram.in, tamilnadutourisminfo.com). Weathered grey stucco
//   gopurams, flagstaff, balipitha and Nandi mandapam, the white kavi-striped hill temple on its rock: Wikimedia
//   Commons "Thirukazhukundram (31)", "(33)", "(60)", "Vedhagireeswarar temple with the tank".
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, compass, dhvajastambha, dirOf, gopuram, hall, lathe, nandi, place,
  shalaRoof, stripes, sub, tank, vimana,
} from './_dravidian';
import { type Rect, planFrame } from './_templeplan';
import { outward } from './_towers';

const ID = { pond: 'w102597146', steps: 'w102597173', hill: 'w102597179', foot: 'w102597183', sangu: 'w102597175' };

/** HR&CE towers: height, width (across the gate), depth (through it), tiers, kalasams; plan centre (grid east, north
 *  from the record's centre, imagery) */
const GOP = {
  north: { h: 44, w: 24, d: 18, tiers: 9, kal: 11, at: [-4.5, 76.5] as V2 },
  south: { h: 38, w: 21, d: 16, tiers: 7, kal: 11, at: [13, -84.3] as V2 },
  east: { h: 33, w: 18, d: 14, tiers: 7, kal: 9, at: [73.4, -25] as V2 },
  west: { h: 28, w: 16, d: 13, tiers: 5, kal: 9, at: [-75.4, -24] as V2 },
  rishi: { h: 22, w: 12, d: 9, tiers: 5, kal: 11, at: [40.2, -24] as V2 },
};
/** inner compound and its ranges (grid rectangles [east0, north0, east1, north1], imagery) */
const INNER: Rect = [-46.5, -62, 41.6, 15];
const RANGES: { r: Rect; h: number; roof: MatName }[] = [
  { r: [-42, 0, 1, 10], h: 5.4, roof: 'terracotta' },
  { r: [23, -10, 36, 12], h: 5.2, roof: 'terracotta' },
  { r: [-18, -37, 27, -11], h: 6.0, roof: 'terracotta' },
  { r: [-29, -58, 14, -41], h: 5.2, roof: 'darkConcrete' },
];
const SANCTUM: V2 = [-7, -24.4];
/** the outer mandapams: the long one on the axis east of the Rishi gopuram, the square one south-east */
const MANDAPAMS: Rect[] = [[54, -36, 69, -13.7], [44.7, -55, 59.3, -41.7]];
/** hilltop temple relative to the stair's last vertex (east, north), imagery */
const HILL: { main: Rect; wing: Rect; shelter: Rect; eagle: V2 } = {
  main: [-20.3, -29.2, 12.4, -10.2], wing: [-27.1, -36.4, -12.1, -15.2], shelter: [-29.1, -15.2, -10.1, 1.8], eagle: [-31, -42],
};

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1688);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-80, -75], [80, -75], [80, 75], [-80, 75]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const G = planFrame([0, 0], C.trueEast, C.trueNorth);
  const gat = (p: V2) => kit.groundAt(lm, p[0], p[1]);
  const feat = (id: string) => kit.feature(lm, id);
  const rectAt = (r: Rect) => G.rect(r);

  // ======================================================================== the town temple (Bhaktavatsaleswarar)
  // ---- the outer compound wall, stepping with the ground, open at the four rajagopurams
  const gates: { c: V2; hw: number; hd: number; face: number }[] = [];
  const gop = (g: typeof GOP.north, face: number) => {
    const c = G.at(g.at[0], g.at[1]);
    gates.push({ c, hw: g.w / 2 + 0.3, hd: g.d / 2 + 2, face });
    return gopuram(T, {
      x: c[0], z: c[1], face, y0: gat(c), width: g.w, depth: g.d, height: g.h, tiers: g.tiers, kalasams: g.kal, finish: 'kanchi',
      stone: 'granite', detail: g.tiers >= 7 ? 1 : 0,
    });
  };
  gop(GOP.north, C.north);
  gop(GOP.south, C.south);
  gop(GOP.east, C.east);
  gop(GOP.west, C.west);
  const inGate = (p: V2) => gates.some((g) => {
    const d: V2 = [p[0] - g.c[0], p[1] - g.c[1]], f = dirOf(g.face), s: V2 = [f[1], -f[0]];
    return Math.abs(d[0] * s[0] + d[1] * s[1]) < g.hw && Math.abs(d[0] * f[0] + d[1] * f[1]) < g.hd;
  });
  terrainWall(T, kit, lm, site, { h: 4.8, thick: 0.75, skip: inGate, kavi: true, lamps: 24 });

  // ---- the inner compound: its wall with the Rishi gopuram on the east side
  const rc = G.at(GOP.rishi.at[0], GOP.rishi.at[1]);
  gopuram(T, { x: rc[0], z: rc[1], face: C.east, y0: gat(rc), width: GOP.rishi.w, depth: GOP.rishi.d, height: GOP.rishi.h, tiers: GOP.rishi.tiers, kalasams: GOP.rishi.kal, finish: 'kanchi', stone: 'granite', detail: 0 });
  const innerRing = rectAt(INNER);
  const rishiGap = (p: V2) => Math.abs(G.n(p) - GOP.rishi.at[1]) < GOP.rishi.w / 2 + 0.3 && Math.abs(G.e(p) - GOP.rishi.at[0]) < GOP.rishi.d / 2 + 1.5;
  terrainWall(T, kit, lm, innerRing, { h: 5.6, thick: 0.8, skip: rishiGap, kavi: true, inner: true, lamps: 18 });

  // ---- shrine ranges round the inner courts; the sanctum with its apsidal (gajaprishta) vimana facing east
  const sc0 = G.at(SANCTUM[0], SANCTUM[1]);
  for (const g of RANGES) {
    const ring = rectAt(g.r), y0 = gat(centroid(ring)), c = centroid(ring);
    const towards = (a: V2, b: V2, n: V2) => {
      const m: V2 = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], d: V2 = [sc0[0] - c[0], sc0[1] - c[1]];
      return n[0] * d[0] + n[1] * d[1] > 0.6 * Math.hypot(d[0], d[1]) && Math.hypot(d[0], d[1]) > 8 && m !== null;
    };
    hall(T, ring, { height: y0 + g.h, y0, wall: 'lime', roof: g.roof, parapet: 'kavi', parapetH: 0.55, trim: 'stone', verandah: towards, pillar: 'granite' });
  }
  gajaprishta(T, sc0, C.east, gat(sc0) + 6.0 - 0.55, { w: 7.2, l: 10.5, h: 9.2 });
  // flagstaff, balipitha and Nandi on the axis inside the Rishi gopuram, facing the sanctum
  for (const [e, kind] of [[33.8, 'flag'], [31.4, 'bali'], [29.3, 'nandi']] as [number, string][]) {
    const p = G.at(e, SANCTUM[1]), y0 = gat(p);
    if (kind === 'flag') dhvajastambha(T, { x: p[0], z: p[1], face: C.west, y0, height: 11.5, pedestal: 0.95 });
    else if (kind === 'bali') balipitha(T, { x: p[0], z: p[1], face: C.west, y0, size: 1.2 });
    else nandiMandapam(T, p, C.west, y0);
  }

  // ---- the two mandapams in the outer court (east of the Rishi gopuram on the axis, and south-east)
  MANDAPAMS.forEach((r, i) => {
    const ring = rectAt(r), y0 = gat(centroid(ring));
    hall(T, ring, { height: y0 + (i === 0 ? 5.6 : 5.0), y0, wall: 'lime', roof: i === 0 ? 'offwhite' : 'stone', parapet: i === 0 ? 'kavi' : 'plain', parapetH: 0.5, trim: 'stone', verandah: (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 14.2, pillar: 'granite' });
  });

  // ---- the Rishaba Theertham inside the compound: granite ghats and a low parapet
  const fP = feat(ID.pond);
  if (fP?.ring) tank(T, { ring: fP.ring, y0: gy(lm, fP), width: 5.6, rise: 1.5, walk: 1.8, parapet: 0.8, kavi: false, stone: 'granite', flights: 2, flightMat: 'stone', lamps: 0 });

  // ======================================================================== Vedagiri hill
  // ---- the stairway on its mapped line, treads on the terrain, side parapets, rest mandapams at the turns
  const fS = feat(ID.steps);
  let top: V2 | null = null;
  if (fS?.line && fS.line.length >= 2) {
    const pts = fS.line;
    top = pts[pts.length - 1];
    stairway(T, kit, lm, pts);
    for (const k of [3, 5]) if (pts[k + 1]) restMandapam(T, kit, lm, pts[k], dirOf(Math.atan2(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1])));
  }
  // ---- the shrine court at the foot of the steps: kavi wall, a small gopuram where the stair enters, a shrine
  const fF = feat(ID.foot);
  if (fF?.ring && fS?.line) footCourt(T, kit, lm, fF, fS.line, C);
  // ---- the hilltop temple on its rock, south of the stair's top
  if (top) {
    const H = planFrame(top, C.east, C.north);
    hilltop(T, kit, lm, H, C);
  }

  // ---- the Sangu Theertham outside the temple: broad ghats, painted flights, lamp posts
  const fK = feat(ID.sangu);
  if (fK?.ring) tank(T, { ring: fK.ring, y0: gy(lm, fK), width: 10, rise: 1.8, walk: 3, parapet: 0.9, kavi: true, stone: 'granite', flights: 6, flightMat: 'lime', lamps: 34 });

  T.build(group);
  return {
    group,
    notes: 'The record covers both temples of Thirukazhukundram: the town compound (OSM w102597180, the Bhaktavatsaleswarar temple '
      + 'at the foot of the hill) and Vedagiri hill with its mapped stairway, hilltop shrine area and foothill court, plus the mapped '
      + 'Rishaba and Sangu tanks. Gopuram heights, widths, tiers and kalasams are HR&CE\'s; their places, the inner court, the hilltop '
      + 'temple and its rock are read from imagery, and all hill parts follow the record\'s terrain grid.',
  };
}

const gy = (lm: Landmark, f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);

// ------------------------------------------------------------------------------------------------ helpers

/** A compound wall on a ring that steps with the terrain: pieces of about 6 m, each standing on the ground under its
 *  middle (from 1.5 m below it), with coping, kavi stripes on both faces and wall lamps. */
function terrainWall(T: Temple, kit: Kit, lm: Landmark, ringIn: V2[], o: { h: number; thick: number; skip?: (p: V2) => boolean; kavi: boolean; inner?: boolean; lamps?: number }) {
  const ring = ccw(ringIn);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = outward(a, b, 1);
    const k = Math.max(1, Math.round(len / 6));
    for (let j = 0; j < k; j++) {
      const s0 = (j * len) / k - (j === 0 ? o.thick : 0), s1 = ((j + 1) * len) / k + (j === k - 1 ? o.thick : 0), sm = (s0 + s1) / 2;
      const mid: V2 = [a[0] + t[0] * sm + n[0] * o.thick / 2, a[1] + t[1] * sm + n[1] * o.thick / 2];
      if (o.skip?.(mid)) continue;
      const y0 = kit.groundAt(lm, mid[0], mid[1]), L = s1 - s0;
      const M = place(mid[0] - n[0] * o.thick / 2, mid[1] - n[1] * o.thick / 2, Math.atan2(n[0], n[1]), y0);
      T.box('lime', M, -L / 2, -1.5, 0, L / 2, o.h, o.thick);
      T.box('offwhite', M, -L / 2 - 0.04, o.h, -0.08, L / 2 + 0.04, o.h + 0.2, o.thick + 0.08);
      if (o.kavi) {
        const pa: V2 = [a[0] + t[0] * Math.max(0, s0), a[1] + t[1] * Math.max(0, s0)], pb: V2 = [a[0] + t[0] * Math.min(len, s1), a[1] + t[1] * Math.min(len, s1)];
        const oa: V2 = [pa[0] + n[0] * o.thick, pa[1] + n[1] * o.thick], ob: V2 = [pb[0] + n[0] * o.thick, pb[1] + n[1] * o.thick];
        stripes(T, oa, ob, n, 0.02, y0 + 0.3, y0 + o.h - 0.25, 1.8, 0.8);
        if (o.inner) stripes(T, pb, pa, [-n[0], -n[1]], 0.02, y0 + 0.3, y0 + o.h - 0.25, 1.8, 0.8);
      }
      if (o.lamps && j % Math.max(1, Math.round(o.lamps / 6)) === 0) T.box('lamp', M, -0.22, o.h - 0.85, o.thick, 0.22, o.h - 0.58, o.thick + 0.28);
    }
  }
}

/** The apsidal (gajaprishta) vimana over the sanctum: storeyed apsidal body, a hara of kutas and an elephant-back
 *  vault ending in a half dome at the rear, kalasams on the ridge. Frame faces `face` (the front, flat end). */
function gajaprishta(T: Temple, c: V2, face: number, base: number, o: { w: number; l: number; h: number }) {
  const M = place(c[0], c[1], face, base);
  const prev = T.glow(0.45);
  const apse = (w: number, l: number, y0: number, y1: number, m: MatName, w1 = w, l1 = l) => {
    // apsidal prism: a rectangle in front (towards +z) and a half circle at the rear
    const prof = (ww: number, ll: number) => {
      const r = ww / 2, pts: V2[] = [[-r, ll / 2], [r, ll / 2]];
      for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI; pts.push([r * Math.cos(a), ll / 2 - (ll - r) - r * Math.sin(a) + 0]); }
      return pts;
    };
    const A = prof(w, l), B = prof(w1, l1);
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length;
      T.quad(m, M, [A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]], [(A[i][0] + A[j][0]) / 2, 0, (A[i][1] + A[j][1]) / 2 + 0.01]);
    }
    const tris = THREE.ShapeUtils.triangulateShape(B.map(([x, z]) => new THREE.Vector2(x, z)), []);
    for (const [a, b, cc] of tris) T.tri(m, M, [B[a][0], y1, B[a][1]], [B[b][0], y1, B[b][1]], [B[cc][0], y1, B[cc][1]], [0, 1, 0]);
  };
  const { w, l, h } = o;
  apse(w, l, 0, h * 0.24, 'cream');
  apse(w + 0.5, l + 0.5, h * 0.24, h * 0.3, 'stone');
  apse(w * 0.86, l * 0.86, h * 0.3, h * 0.48, 'weathered');
  apse(w * 0.92, l * 0.92, h * 0.48, h * 0.53, 'stone');
  for (const xs of [-1, 1]) for (const zz of [-0.3, 0.1]) T.inst('kuta', M, xs * w * 0.4, h * 0.53, zz * l, 0, 0.7, 0.8, 0.7, 'cream');
  // the elephant-back vault: a wagon roof over the front and a half dome over the apse
  const r = w * 0.4, front = l * 0.86 / 2, yv = h * 0.53;
  const straight = l * 0.86 - r * 2;
  if (straight > 0.2) shalaRoof(T, sub(M, 0, 0, front - straight / 2, Math.PI / 2), { y: yv, length: straight + 0.2, depth: r * 2, height: h * 0.38, mat: 'cream', edge: 'stone', gable: 'offwhite', horn: null, panel: 'weathered', niches: false, kalasams: 3, kalH: 0.9, kalMat: 'gold' });
  T.geo('cream', lathe([[r * 1.02, 0], [r * 1.02, h * 0.12], [r * 0.8, h * 0.28], [r * 0.4, h * 0.36], [0.02, h * 0.38]], 10), sub(M, 0, yv, front - straight - r * 0.0));
  T.glow(prev);
}

/** A small Nandi mandapam: four pillars, a flat roof with a stucco Nandi on top, the stone Nandi inside facing west. */
function nandiMandapam(T: Temple, c: V2, face: number, y0: number) {
  const M = place(c[0], c[1], face, y0), s = 3.6, h = 3.6;
  T.box('granite', M, -s / 2 - 0.3, -1.5, -s / 2 - 0.3, s / 2 + 0.3, 0.55, s / 2 + 0.3);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * (s / 2 - 0.3), 0.55, zs * (s / 2 - 0.3), 0, 0.4, h - 0.95, 0.4, 'granite');
  T.box('granite', M, -s / 2 - 0.15, h - 0.4, -s / 2 - 0.15, s / 2 + 0.15, h, s / 2 + 0.15);
  T.box('lime', M, -s / 2, h, -s / 2, s / 2, h + 0.4, s / 2);
  nandi(T, { M: sub(M, 0, 0.55, 0), scale: 0.85, mat: 'darkGranite', plinth: false });
  nandi(T, { M: sub(M, 0, h + 0.4, 0), scale: 0.9, mat: 'white', plinth: false });
}

/** The hill stairway along a mapped line: treads every 0.9 m on the terrain, low parapets on both sides in runs of
 *  four treads at the height of the highest of them, lamp posts every 36 m. */
function stairway(T: Temple, kit: Kit, lm: Landmark, pts: V2[]) {
  const w = 3.2, run = 0.9;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.3) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n: V2 = [t[1], -t[0]];
    const k = Math.max(1, Math.round(len / run)), face = Math.atan2(t[0], t[1]), L = len / k;
    // ground under each tread: highest (the tread top follows it) and lowest (the footing reaches it)
    const P: V2[] = [], hi: number[] = [], lo: number[] = [];
    for (let j = 0; j < k; j++) {
      const s = ((j + 0.5) * len) / k, p: V2 = [a[0] + t[0] * s, a[1] + t[1] * s];
      const gs = [-0.5, 0, 0.5].flatMap((u) => [-0.45, 0.45].map((v) => kit.groundAt(lm, p[0] + n[0] * w * u + t[0] * L * v, p[1] + n[1] * w * u + t[1] * L * v)));
      P.push(p); hi.push(Math.max(...gs)); lo.push(Math.min(...gs));
    }
    for (let j = 0; j < k; j++) {
      const M = place(P[j][0], P[j][1], face, 0), y = hi[j] + 0.22;
      T.box(j % 7 === 6 ? 'stone' : 'granite', M, -w / 2, lo[j] - 1.3, -L / 2 - 0.02, w / 2, y, L / 2 + 0.02);
      if (j % 4 === 0) {
        const m = Math.min(4, k - j), yTop = Math.max(...hi.slice(j, j + m)) + 0.22 + 0.75, yBot = Math.min(...lo.slice(j, j + m)) - 1.2;
        for (const xs of [-1, 1]) T.box('lime', M, xs * (w / 2 + 0.14) - 0.18, yBot, -L / 2, xs * (w / 2 + 0.14) + 0.18, yTop, -L / 2 + m * L);
      }
      if (j % 40 === 20) {
        const q = place(P[j][0] + n[0] * (w / 2 + 0.14), P[j][1] + n[1] * (w / 2 + 0.14), face, y + 0.75);
        T.box('darkSteel', q, -0.05, 0, -0.05, 0.05, 2.6, 0.05);
        T.box('lamp', q, -0.18, 2.6, -0.18, 0.18, 2.85, 0.18);
      }
    }
  }
}

/** A small open rest mandapam beside a turn of the stairway, on the terrain. */
function restMandapam(T: Temple, kit: Kit, lm: Landmark, p: V2, dir: V2) {
  const side: V2 = [dir[1], -dir[0]];
  const c: V2 = [p[0] + side[0] * 4.8, p[1] + side[1] * 4.8], s = 4.4, h = 3.4;
  let gMax = -Infinity, gMin = Infinity;
  for (const [dx, dz] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const g = kit.groundAt(lm, c[0] + dx * s / 2, c[1] + dz * s / 2);
    gMax = Math.max(gMax, g); gMin = Math.min(gMin, g);
  }
  const M = place(c[0], c[1], Math.atan2(-side[0], -side[1]), gMax);
  T.box('granite', M, -s / 2 - 0.3, gMin - gMax - 1.5, -s / 2 - 0.3, s / 2 + 0.3, 0.6, s / 2 + 0.3);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * (s / 2 - 0.3), 0.6, zs * (s / 2 - 0.3), 0, 0.38, h - 1.0, 0.38, 'granite');
  T.box('granite', M, -s / 2 - 0.2, h - 0.4, -s / 2 - 0.2, s / 2 + 0.2, h - 0.1, s / 2 + 0.2);
  T.box('lime', M, -s / 2 - 0.25, h - 0.1, -s / 2 - 0.25, s / 2 + 0.25, h + 0.35, s / 2 + 0.25);
  for (let k = 0; k < 4; k++) T.box('templeRed', sub(M, 0, 0, 0, (k * Math.PI) / 2), -0.5, h - 0.02, s / 2 + 0.25, 0.5, h + 0.28, s / 2 + 0.27);
}

/** The court at the foot of the steps on its mapped outline: a kavi wall, a small gopuram where the stairway enters
 *  and a shrine with a one-storey vimana beside the path. */
function footCourt(T: Temple, kit: Kit, lm: Landmark, f: LocalFeature, line: V2[], C: { south: number; east: number; north: number }) {
  const ring = ccw(f.ring!);
  // where the stairway crosses the court's wall, going in (south) and out (north)
  const cross: V2[] = [];
  for (let i = 0; i + 1 < line.length && cross.length < 2; i++) {
    const a = line[i], b = line[i + 1];
    for (let e = 0; e < ring.length; e++) {
      const p = ring[e], q = ring[(e + 1) % ring.length];
      const d1: V2 = [b[0] - a[0], b[1] - a[1]], d2: V2 = [q[0] - p[0], q[1] - p[1]], den = d1[0] * d2[1] - d1[1] * d2[0];
      if (Math.abs(den) < 1e-9) continue;
      const u = ((p[0] - a[0]) * d2[1] - (p[1] - a[1]) * d2[0]) / den, v = ((p[0] - a[0]) * d1[1] - (p[1] - a[1]) * d1[0]) / den;
      if (u >= 0 && u <= 1 && v >= 0 && v <= 1) cross.push([a[0] + d1[0] * u, a[1] + d1[1] * u]);
    }
  }
  const gate = (p: V2) => cross.some((c, i) => Math.hypot(p[0] - c[0], p[1] - c[1]) < (i === 0 ? 5.2 : 2.4));
  terrainWall(T, kit, lm, ring, { h: 3.6, thick: 0.6, skip: gate, kavi: true, lamps: 0 });
  if (cross[0]) {
    const y0 = kit.groundAt(lm, cross[0][0], cross[0][1]);
    gopuram(T, { x: cross[0][0], z: cross[0][1], face: C.south, y0, width: 9.6, depth: 6.6, height: 12.5, tiers: 3, kalasams: 5, finish: 'whitewash', stone: 'granite', baseHeight: 4.8, detail: 0 });
  }
  // the shrine beside the path, 9 m west of the court's centre
  const c = centroid(ring), E = dirOf(C.east), p: V2 = [c[0] - E[0] * 9, c[1] - E[1] * 9];
  const yp = Math.max(...[[0, 0], [3, 3.5], [-3, 3.5], [3, -3.5], [-3, -3.5]].map(([x, z]) => kit.groundAt(lm, p[0] + E[0] * x + E[1] * z, p[1] + E[1] * x - E[0] * z)));
  const ringS = ([[-3, -3.5], [3, -3.5], [3, 3.5], [-3, 3.5]] as V2[]).map(([x, z]) => [p[0] + E[0] * x + E[1] * z, p[1] + E[1] * x - E[0] * z] as V2);
  const top = hall(T, ringS, { height: yp + 3.8, y0: yp, wall: 'lime', roof: 'stone', parapet: 'plain', parapetH: 0.35, stripes: () => true });
  vimana(T, { x: p[0], z: p[1], face: C.east, y0: yp, width: 3.6, height: top - yp + 4.2, base: top - yp, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
}

/** The hilltop temple: the summit rock it stands on, white kavi-striped walls round an L-shaped plan, a small gopuram
 *  at the north entrance where the stairway arrives, the sanctum vimana, a sheet-roofed shelter and the eagle rock. */
function hilltop(T: Temple, kit: Kit, lm: Landmark, H: ReturnType<typeof planFrame>, C: { north: number; east: number; south: number }) {
  const gAt = (p: V2) => kit.groundAt(lm, p[0], p[1]);
  const maxG = (ring: V2[]) => {
    let m = -Infinity;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      for (let k = 0; k < 4; k++) m = Math.max(m, gAt([a[0] + (b[0] - a[0]) * k / 4, a[1] + (b[1] - a[1]) * k / 4]));
    }
    return Math.max(m, gAt(centroid(ring)));
  };
  const mainR = H.rect(HILL.main), wingR = H.rect(HILL.wing);
  const yMain = maxG(mainR) + 0.6, yWing = Math.min(yMain, maxG(wingR) + 0.6);
  // the summit rock under both terraces (faceted boulder masses down into the terrain)
  rockUnder(T, kit, lm, H, HILL.main, yMain, 1.6, 7);
  rockUnder(T, kit, lm, H, HILL.wing, yWing, 1.6, 11);
  // the temple terraces: white walls with kavi stripes, flat stone roofs
  const topMain = hall(T, mainR, { height: yMain + 5.4, y0: yMain, wall: 'lime', roof: 'stone', parapet: 'kavi', parapetH: 0.6, trim: 'stone', stripes: () => true });
  hall(T, wingR, { height: yWing + 4.6, y0: yWing, wall: 'lime', roof: 'stone', parapet: 'kavi', parapetH: 0.55, trim: 'stone', stripes: () => true });
  // the sanctum vimana near the east end of the main block, the entrance gopuram on its north side
  const vc = H.at((HILL.main[0] + HILL.main[2]) / 2 + 7, (HILL.main[1] + HILL.main[3]) / 2 - 1);
  vimana(T, { x: vc[0], z: vc[1], face: C.east, y0: yMain, width: 5.6, height: topMain - yMain + 7.4, base: topMain - yMain, tiers: 2, sikhara: 'round', finish: 'whitewash', detail: 1, corners: 'nandi' });
  const gc = H.at((HILL.main[0] + HILL.main[2]) / 2 - 4, HILL.main[3] + 2.6);
  gopuram(T, { x: gc[0], z: gc[1], face: C.north, y0: Math.max(yMain - 0.6, gAt(gc)), width: 8.6, depth: 5.6, height: 11.5, tiers: 3, kalasams: 5, finish: 'whitewash', stone: 'granite', baseHeight: 4.4, detail: 0 });
  // the visitor shelter: a light blue sheet roof on posts over the forecourt west of the gopuram
  const sh = HILL.shelter, yS = maxG(H.rect(sh)) + 3.2;
  const q = H.rect(sh);
  const tris = THREE.ShapeUtils.triangulateShape(q.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const [a, b, c] of tris) {
    T.soup.triFacing('glass', [q[a][0], yS, q[a][1]], [q[b][0], yS, q[b][1]], [q[c][0], yS, q[c][1]], [0, 1, 0]);
    T.soup.triFacing('darkSteel', [q[a][0], yS - 0.06, q[a][1]], [q[b][0], yS - 0.06, q[b][1]], [q[c][0], yS - 0.06, q[c][1]], [0, -1, 0]);
  }
  for (const e of [sh[0] + 0.4, (sh[0] + sh[2]) / 2, sh[2] - 0.4]) for (const n of [sh[1] + 0.4, sh[3] - 0.4]) {
    const p = H.at(e, n);
    T.soup.post('darkSteel', p[0], p[1], gAt(p) - 0.5, yS - 0.06, 0.07, 0.07, 4);
  }
  // the eagle rock south-west of the temple, with its small stone seat where the birds were fed
  const ep = H.at(HILL.eagle[0], HILL.eagle[1]), ye = gAt(ep);
  boulders(T, ep, ye, 4.2, 23);
  T.box('granite', place(ep[0], ep[1], C.south, ye + 3.6), -0.9, -0.6, -0.6, 0.9, 0.25, 0.6);
}

/** Faceted rock masses filling from the terrain up to a terrace level y under a plan rectangle (grown by pad). */
function rockUnder(T: Temple, kit: Kit, lm: Landmark, H: ReturnType<typeof planFrame>, r: Rect, y: number, pad: number, seed: number) {
  const [e0, n0, e1, n1] = r;
  const nx = Math.max(2, Math.round((e1 - e0) / 6)), nn = Math.max(2, Math.round((n1 - n0) / 6));
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nn; j++) {
    const ea = e0 - pad + ((e1 - e0 + 2 * pad) * i) / nx, eb = e0 - pad + ((e1 - e0 + 2 * pad) * (i + 1)) / nx;
    const na = n0 - pad + ((n1 - n0 + 2 * pad) * j) / nn, nb = n0 - pad + ((n1 - n0 + 2 * pad) * (j + 1)) / nn;
    const c = H.at((ea + eb) / 2, (na + nb) / 2);
    const g = Math.min(kit.groundAt(lm, c[0], c[1]), kit.groundAt(lm, ...H.at(ea, na)), kit.groundAt(lm, ...H.at(eb, nb)));
    if (y - g < 0.3) continue;
    const edge = i === 0 || j === 0 || i === nx - 1 || j === nn - 1;
    const wTop = (eb - ea) * (edge ? 0.86 : 1.02), dTop = (nb - na) * (edge ? 0.86 : 1.02);
    const M = place(c[0], c[1], Math.atan2(H.E[0], H.E[1]) - Math.PI / 2 + (rnd() - 0.5) * 0.25, 0);
    T.frustum(rnd() > 0.5 ? 'boulder' : 'weathered', M, 0, 0, g - 1.5, y - 0.05, (eb - ea) * 1.18, (nb - na) * 1.18, wTop, dTop, true);
  }
}

/** A cluster of faceted boulders (low-poly icosahedra) on the ground at c. */
function boulders(T: Temple, c: V2, y: number, r: number, seed: number) {
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const parts: [number, number, number, number][] = [[0, 0, 0, 1], [0.8, -0.3, 0.5, 0.65], [-0.7, -0.2, -0.6, 0.7], [0.2, -0.4, -1.0, 0.55]];
  for (const [dx, dy, dz, k] of parts) {
    const g = new THREE.IcosahedronGeometry(r * k, 0);
    g.scale(1 + rnd() * 0.3, 0.75 + rnd() * 0.25, 1 + rnd() * 0.3);
    g.rotateY(rnd() * Math.PI);
    T.geo(rnd() > 0.4 ? 'boulder' : 'weathered', g, new THREE.Matrix4().makeTranslation(c[0] + dx * r, y + r * (0.55 + dy), c[1] + dz * r));
  }
}
