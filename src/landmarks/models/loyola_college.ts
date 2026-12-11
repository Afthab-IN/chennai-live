// Loyola College, Nungambakkam: the Jesuit college founded in 1925 (foundation stone laid by Lord Willingdon on 10 March
// 1924, opened on 12 October 1925 by Sir A. P. Patro), built by the architect and builder S. A. Gnanapragasam Pillai,
// who also built its Gothic church of Christ the King (completed 1933) with its 157-foot spire.
//
// MAPPED (read from the record at build time): the site w24375417 (no terrain grid, so every part stands on the terrain
// heights its features carry); the main building w355671434 (16.7 m in the 2.5D), the Administrative Block of Google's
// map; Christ King Church w354759920 (the nave at 21.8 m in the 2.5D, its tower base the porch the outline maps at the
// south end); Bertram Hall & Library w354565571; LICET r5416333 and the LIBA hostel r5477437 round their courts (OSM
// inner rings); the Xaviar Britto Auditorium w1203864383; the hostel blocks and every other OSM building and satellite
// footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023, or OSM levels).
// TRACED (Esri World Imagery, as compass offsets from mapped outlines): the main gate where the drive from the main
// building's garden reaches the main road, and the avenue running from the church's front.
// FROM PHOTOGRAPHS (Indian Columbus Heritage, May 2026: "Loyola College, Chennai" and "Church of Christ the King"; Google
// Maps photographs): the main building's long cream front of three storeys of round-arched verandahs with white
// balustrades, the projecting porch with a balustraded terrace, the raised central bay with a stepped crest carrying a
// rayed sunburst and a cross, and a white statue on a pedestal in the garden in front; the church in pale grey-white
// with a central west tower: a deep pointed portal under a gablet, a tall traceried lancet, a rose window, an octagonal
// belfry with pinnacles and a tall octagonal spire with lucarnes, aisle fronts with pointed doors, corner pinnacles and
// pierced parapets, and the avenue of mast trees leading to it.
// ILLUSTRATED: storey heights (from the 2.5D height), the arcade and window rhythms, the central range's tiled roof
// (seen from above), the church's bay rhythm, buttresses, clerestory and the tower's stage heights (the total of
// 157 feet is published), the soft floodlighting of the tower, the colours of the plain blocks and the gate's form.
// Sources: Indian Columbus Heritage (dates, plaques, Gnanapragasam Pillai, the church's 150 by 60 feet); Madras Musings,
// "Loyola College turns hundred"; LBB and Flickr (the spire, 157 feet); Wikipedia "Loyola College, Chennai"; OSM; Esri
// World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, edgeOf, inset, ringArea, ringEdges, seat, suppressed, warm } from './_campus';
import { capHoles, wallsIn } from './_modern';
import { lean } from './_southit';
import { statue } from './_saracenic';
import { pin } from './_gothic';
import { type EN, arches, boundary, courtLean, enFrame, groundKit, rail, wallBasis } from './_univ';
import { hipRect, mastTrees, oldBlock, pyramid, wings } from './_colleges';
import { inside } from './_airport';

const ID = { MAIN: 'w355671434', CHURCH: 'w354759920', BERTRAM: 'w354565571', LICET: 'r5416333', LIBA: 'r5477437', AUDI: 'w1203864383' };
/** satellite footprints that are not buildings: o3b8e22c8 outlines the basketball and tennis courts south of the church */
const NOT_BUILDINGS = new Set(['o3b8e22c8-db8f-4d']);
/** traced [east, north] offsets: the main gate from the main building's centroid; the far end of the church avenue from the church's */
const GATE: [number, number] = [113.3, 25.4];
const AVENUE_END: [number, number] = [-25.9, -156.5];
const CREAM: MKey = 'cream', TILE: MKey = 'brick';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1925);
  const M = C.M;
  const F = enFrame(kit, lm);
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const feat = (id: string) => kit.feature(lm, id);
  const ringOf = (id: string) => { const f = feat(id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const done = new Set<string>(NOT_BUILDINGS);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!));
  const osmRings = blds.filter((f) => f.k === 'building').map((f) => f.ring!);

  // ================================================================ the main building (the Administrative Block)
  const main = ringOf(ID.MAIN);
  if (main) { done.add(ID.MAIN); mainBuilding(C, group, main, hOf(feat(ID.MAIN)!, 16.7)); } else notes.push('Main building w355671434 not in the record.');

  // ================================================================ the church of Christ the King and its avenue
  const church = ringOf(ID.CHURCH);
  if (church) {
    done.add(ID.CHURCH);
    const front = christKing(C, church, hOf(feat(ID.CHURCH)!, 21.8));
    if (front) {
      const end = F.off(centreOf(church), AVENUE_END[0], AVENUE_END[1]);
      const [p, n] = front, L = Math.hypot(end[0] - p[0], end[1] - p[1]), d: V2 = [(end[0] - p[0]) / L, (end[1] - p[1]) / L], s: V2 = [d[1], -d[0]];
      const pts: V2[] = [];
      for (let u = 14; u < L; u += 6) for (const side of [-1, 1]) {
        const q: V2 = [p[0] + d[0] * u + s[0] * side * 7.5, p[1] + d[1] * u + s[1] * side * 7.5];
        if (!osmRings.some((r) => inside(q, inset(r, -1.5)))) pts.push(q);
      }
      mastTrees(M, pts, { h: 15, r: 1.4 });
      void n;
    }
  } else notes.push('Church w354759920 not in the record.');

  // ================================================================ Bertram Hall, the courtyard blocks, the auditorium
  const bert = ringOf(ID.BERTRAM);
  if (bert) {
    done.add(ID.BERTRAM);
    oldBlock(C, bert, { wall: CREAM, trim: 'white', floors: 3, top: hOf(feat(ID.BERTRAM)!, 15), roof: 'hip', tile: 'weathered', pitch: 0.4, win: 'arch', bay: 3.4, lit: 0.35 });
  }
  for (const id of [ID.LICET, ID.LIBA]) {
    const f = feat(id);
    if (!f?.ring) continue;
    done.add(id);
    courtLean(C, f.ring, f.holes ?? [], hOf(f, 13), { wall: id === ID.LICET ? 'offwhite' : CREAM, roof: 'concrete', glass: 'darkGlass', floor: 3.4, mode: id === ID.LICET ? 'office' : 'home', share: 0.5, coping: 'white' });
  }
  const audi = ringOf(ID.AUDI);
  if (audi) { done.add(ID.AUDI); auditorium(C, audi, hOf(feat(ID.AUDI)!, 19.5)); }

  // ================================================================ every other building
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    const r = f.ring!, c = centreOf(r), h = hOf(f, 6), A = ringArea(r), k = hash(f.id);
    if (f.k === 'footprint' && osmRings.some((o) => inside(c, o))) continue;
    const holes = (f.holes ?? []).filter((q) => q.length >= 3);
    n++;
    if (holes.length) { courtLean(C, r, holes, h, { wall: CREAM, glass: 'darkGlass', floor: 3.3, mode: 'home', share: 0.5 }); continue; }
    if (A < 60 || h < 3.2) { lean(C, r, Math.max(2.8, h), { wall: pick<MKey>(['offwhite', 'cream', 'white'], k), roof: 'concrete', coping: null, mode: 'none' }); continue; }
    if (f.k === 'building' && h >= 15) {
      // the tall hostel blocks
      lean(C, r, h, { wall: pick<MKey>([CREAM, 'offwhite', 'white'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.2, band: 0.45, mode: 'home', share: 0.6, minEdge: 5, coping: 'white' });
      continue;
    }
    if (f.k === 'building' && A > 150 && (k % 4) === 0) {
      oldBlock(C, r, { wall: CREAM, trim: 'white', floors: h >= 8.5 ? 2 : 1, top: Math.max(h, 5), roof: 'hip', tile: TILE, win: 'rect', bay: 3.0, lit: 0.45 });
      continue;
    }
    lean(C, r, h, { wall: pick<MKey>([CREAM, 'offwhite', 'white', 'cream'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.2, band: 0.42, mode: 'home', share: 0.5, minEdge: 5, coping: 'white' });
  }

  // ================================================================ the main gate and the compound wall
  if (main) {
    const g = F.off(centreOf(main), GATE[0], GATE[1]);
    let best: Edge | null = null, bd = Infinity;
    for (const e of ringEdges(site, 3)) {
      const u = Math.max(0, Math.min(e.len, (g[0] - e.a[0]) * e.t[0] + (g[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(g[0] - q[0], g[1] - q[1]);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) {
      const u = Math.max(4, Math.min(best.len - 4, (g[0] - best.a[0]) * best.t[0] + (g[1] - best.a[1]) * best.t[1]));
      const q = at(best, u, -0.6);
      gate(C, q, best.n);
      boundary(M, site, 2.2, { mat: 'offwhite', cop: 'paintMaroon', closed: true, step: 25, gaps: [[q, 9]] });
    }
  }

  C.build(group);
  notes.unshift(`Loyola College: the main building (the Administrative Block) with its three storeys of arcades, porch and crested `
    + `central bay; the church of Christ the King with its 157-foot spire and the avenue of mast trees before it; Bertram Hall, LICET, `
    + `the LIBA hostel, the auditorium and ${n} other buildings on their mapped footprints at their 2.5D or OSM heights. The gate and the `
    + `avenue are traced from imagery; facades, the church's stages and the colours of the plain blocks are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== utilities

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];
const yawOf = (n: V2) => Math.atan2(n[0], n[1]);

// ================================================================================================== the main building

/**
 * The main building: a central range between two end wings, three storeys in cream with white trim; round-arched
 * verandahs with balustrades on the garden front (+z, the record's front), arched windows elsewhere, a flat terrace with
 * a parapet over the wings and a tiled roof over the central range (seen from above); in the middle of the front the
 * porch with a balustraded terrace and the raised central bay with its stepped crest, sunburst and cross; the statue on
 * its pedestal in the round garden in front.
 */
function mainBuilding(C: Campus, group: THREE.Group, r: V2[], h: number) {
  const M = C.M;
  const frontDir: V2 = [0, 1];
  const faces = (e: Edge) => e.n[0] * frontDir[0] + e.n[1] * frontDir[1] > 0.7;
  // the central range: the longest wing of the footprint, and its front edge
  const { A, rects } = wings(r, [], undefined, 1.2);
  // the central range runs between the two end wings (the two wings deepest across the range)
  let range = rects.slice().sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0];
  const ends = rects.filter((q) => q !== range).sort((a, b) => (b[3] - b[2]) - (a[3] - a[2])).slice(0, 2);
  if (range && ends.length === 2) {
    const [lo, hi] = ends.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
    if (hi[0] - lo[1] > 10) range = [lo[1], hi[0], range[2], range[3]];
  }
  const fronts = ringEdges(r, 20).filter(faces).sort((a, b) => b.len - a.len);
  const fe = fronts[0];
  const mid = fe ? fe.len / 2 : 0, bayW = 9.2;
  const skip = (e: Edge, u: number) => !!fe && e.i === fe.i && Math.abs(u - mid) < bayW / 2 + 0.6;
  const res = oldBlock(C, r, { wall: CREAM, trim: 'white', floors: 3, top: h, roof: 'flat', parapet: 1.1, parapetMat: 'white', win: 'arch', bay: 3.3, ww: 1.2,
    verandah: (e) => faces(e), arcade: true, lit: 0.3, skip });
  const y0 = res.y0, eaves = res.eaves, fh = (eaves - y0 - 0.6) / 3;
  // the central range's tiled roof, between the wings' terraces
  if (range) hipRect(M, A, [range[0] + 0.6, range[1] - 0.6, range[2] + 0.4, range[3] - 0.4], eaves + 0.2, { mat: TILE, over: 0.2, pitch: 0.42, gable: true, gableMat: CREAM, fascia: 'white', soffit: null });
  if (!fe) return;
  const n = fe.n, t = fe.t, yaw = yawOf(n);
  const P = (u: number, d: number): V2 => at(fe, u, d);
  // the raised central bay: proud of the front, through all three storeys and up into the crest
  const bay: Edge = edgeOf(P(mid - bayW / 2, 1.2), P(mid + bayW / 2, 1.2), P(mid, 6));
  M.wallBox(CREAM, fe, mid - bayW / 2, mid + bayW / 2, y0 - 1.0, eaves + 1.1, 1.2);
  for (let f = 0; f < 3; f++) {
    const ya = y0 + 0.6 + f * fh;
    arches(M, bay, { bay: bayW / 3, y: ya + 0.1, w: 2.0, h: fh - 0.7, frame: 'white', fw: 0.22, dark: 'darkConcrete', lit: 0.4, litMat: warm('darkConcrete'), u0: 0.3, u1: bayW - 0.3, seg: 4, off: 0.06 });
    if (f > 0) { M.wallQuad('white', bay, 0, bayW, ya - 0.15, ya + 0.12, 0.08); rail(M, bay, 0.4, bayW - 0.4, ya + 0.02, 0.9, { mat: 'white', step: 0.36, off: 0.14 }); }
  }
  // the stepped crest: two tiers over the parapet, white mouldings, the sunburst and the cross
  const cp = P(mid, 0.6), top0 = eaves + 1.1;
  M.G.box(CREAM, cp[0], top0 + 1.4, cp[1], bayW, 2.8, 1.4, yaw);
  M.G.box('white', cp[0], top0 + 2.9, cp[1], bayW + 0.4, 0.3, 1.6, yaw);
  M.G.box(CREAM, cp[0], top0 + 4.1, cp[1], bayW * 0.55, 2.2, 1.2, yaw);
  M.G.box('white', cp[0], top0 + 5.3, cp[1], bayW * 0.55 + 0.3, 0.25, 1.4, yaw);
  for (const s of [-1, 1]) {
    const q: V2 = [cp[0] + t[0] * s * (bayW / 2 - 0.3), cp[1] + t[1] * s * (bayW / 2 - 0.3)];
    M.G.post('white', q[0], q[1], top0 + 2.9, top0 + 4.0, 0.25, 0.1, 6);
  }
  const sun: V2 = [cp[0] + n[0] * 0.72, cp[1] + n[1] * 0.72], ys = top0 + 1.45;
  const disc = new THREE.CircleGeometry(0.62, 16);
  M.G.add('white', disc, wallBasis(n, sun[0], ys, sun[1]));
  disc.dispose();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, L = k % 2 ? 1.05 : 1.3;
    const ray = new THREE.PlaneGeometry(0.12, L - 0.62).translate(0, 0.62 + (L - 0.62) / 2, 0).rotateZ(a);
    M.G.add('white', ray, wallBasis(n, sun[0], ys, sun[1]));
    ray.dispose();
  }
  M.G.box('white', cp[0], top0 + 6.15, cp[1], 0.18, 1.5, 0.18, yaw);
  M.G.box('white', cp[0], top0 + 6.45, cp[1], 0.8, 0.16, 0.18, yaw);
  // the porch: three arches on its front, a balustraded terrace over it
  const pd = 5.2, pw = bayW + 1.0;
  const pf: Edge = edgeOf(P(mid - pw / 2, 1.2 + pd), P(mid + pw / 2, 1.2 + pd), P(mid, 20));
  M.wallBox(CREAM, fe, mid - pw / 2, mid + pw / 2, y0 - 1.0, y0 + 0.6 + fh, 1.2 + pd);
  arches(M, pf, { bay: pw / 3, y: y0 + 0.6, w: 2.2, h: fh - 0.8, frame: 'white', fw: 0.25, dark: 'darkConcrete', lit: 1, litMat: warm('darkConcrete'), u0: 0.2, u1: pw - 0.2, seg: 4, off: 0.06 });
  M.wallBox('white', fe, mid - pw / 2 - 0.2, mid + pw / 2 + 0.2, y0 + 0.6 + fh - 0.3, y0 + 0.6 + fh + 0.05, 1.2 + pd + 0.2);
  rail(M, pf, 0.2, pw - 0.2, y0 + 0.6 + fh + 0.05, 1.0, { mat: 'white', step: 0.38, off: -0.2 });
  for (let k = 0; k < 3; k++) M.wallBox('stone', fe, mid - 2.5 - k * 0.4, mid + 2.5 + k * 0.4, y0 - 0.3, y0 + 0.5 - k * 0.17, 1.2 + pd + 0.6 + k * 0.45);
  // the round garden in front: a low kerb and hedge ring, the statue on its pedestal over a fountain basin
  const gc = P(mid, 1.2 + pd + 16), g = M.g(gc[0], gc[1]);
  M.G.post('concrete', gc[0], gc[1], g - 0.3, g + 0.25, 11, 11, 28, true);
  M.G.post('green', gc[0], gc[1], g - 0.2, g + 0.7, 10.4, 10.4, 28, true);
  M.G.post('white', gc[0], gc[1], g - 0.3, g + 0.6, 2.6, 2.8, 16);
  M.G.post('water', gc[0], gc[1], g + 0.6, g + 0.62, 2.35, 2.35, 16);
  statue(C.P, gc[0], gc[1], g + 0.6, yawOf(n), { base: 0.9, die: 1.6, fig: 2.5, stone: 'white', body: 'white', pose: 'raised' });
  // the urns on the garden's piers either side of the path
  for (const s of [-1, 1]) for (const d of [4, 10]) {
    const q = P(mid + s * 2.6, 1.2 + pd + d), gq = M.g(q[0], q[1]);
    M.G.box('white', q[0], gq + 0.45, q[1], 0.7, 0.9, 0.7, yaw);
    M.G.post('white', q[0], q[1], gq + 0.9, gq + 1.5, 0.2, 0.35, 8);
  }
  void group;
}

// ================================================================================================== the church

/**
 * Christ the King (completed 1933): a Gothic church in pale grey-white, 150 by 60 feet, with a nave and aisles under red
 * tiled roofs, buttresses with pinnacles, lancet windows, and the central west tower: the deep pointed portal under a
 * gablet, a tall traceried lancet, a rose window, the octagonal belfry with corner pinnacles and the octagonal spire with
 * its lucarnes, 157 feet (47.9 m) to the cross. Returns the front's centre and its outward normal.
 */
function christKing(C: Campus, r: V2[], h: number): [V2, V2] | null {
  const M = C.M, P = C.P;
  const A = axes(r);
  // the tower stands on the narrow end (the mapped porch)
  const w0 = A.width(A.u0 + 2.5), w1 = A.width(A.u1 - 2.5);
  const s = w0 < w1 ? -1 : 1;                        // the tower at u0 when s = -1
  const uF = s < 0 ? A.u0 : A.u1;                    // the front line (the porch's face)
  const ax: V2 = [A.ca * -s, A.sa * -s];             // from the front into the nave
  const ac: V2 = [-ax[1], ax[0]];
  // the body: the wide part of the outline
  let uBodyF = uF;
  for (let k = 0; k < 30; k++) { const u = uF - s * k * 0.5; if (A.width(u) > Math.max(w0, w1) * 0.75) { uBodyF = u; break; } }
  const uB = s < 0 ? A.u1 : A.u0;
  const vm = (A.v0 + A.v1) / 2, W = A.v1 - A.v0;
  const L = Math.abs(uB - uBodyF), porch = Math.abs(uBodyF - uF);
  const O = A.P(uBodyF, vm);                          // the body's front centre
  const Q = (a: number, c: number): V2 => [O[0] + ax[0] * a + ac[0] * c, O[1] + ax[1] * a + ac[1] * c];
  const yaw = Math.atan2(-ax[1], ax[0]);
  const st = seat(M, r), y0 = st.y, base = st.lo - 1.5;
  const WALL: MKey = 'offwhite', TRIM: MKey = 'white', GLOW: MKey = 'offwhite@0.3';
  const nave = W * 0.48, aisle = (W - nave) / 2, hA = 9.0, hN = 15.0, ridge = Math.max(h, hN + 4.5);
  const box = (m: MKey, a0: number, a1: number, c0: number, c1: number, ya: number, yb: number) => {
    const c = Q((a0 + a1) / 2, (c0 + c1) / 2);
    M.G.box(m, c[0], (ya + yb) / 2, c[1], Math.abs(a1 - a0), yb - ya, Math.abs(c1 - c0), yaw);
  };
  // aisles and nave walls
  for (const sd of [-1, 1]) box(WALL, 0, L, sd * (nave / 2), sd * (W / 2), base, y0 + hA);
  box(WALL, 0, L, -nave / 2, nave / 2, base, y0 + hN);
  // roofs: the nave's gable and the aisles' lean-tos, red tiles
  for (const sd of [-1, 1]) {
    // the nave roof: eaves at the clerestory top, ridge on the axis
    const e0 = Q(-0.3, sd * (nave / 2 + 0.5)), e1 = Q(L + 0.3, sd * (nave / 2 + 0.5)), r0 = Q(-0.3, 0), r1 = Q(L + 0.3, 0);
    M.G.quad(TILE, [e0[0], y0 + hN, e0[1]], [e1[0], y0 + hN, e1[1]], [r1[0], y0 + ridge, r1[1]], [r0[0], y0 + ridge, r0[1]], [ac[0] * sd, 1.2, ac[1] * sd]);
    const a0 = Q(-0.2, sd * (W / 2 + 0.5)), a1 = Q(L + 0.2, sd * (W / 2 + 0.5)), b0 = Q(-0.2, sd * nave / 2), b1 = Q(L + 0.2, sd * nave / 2);
    M.G.quad(TILE, [a0[0], y0 + hA, a0[1]], [a1[0], y0 + hA, a1[1]], [b1[0], y0 + hA + 2.6, b1[1]], [b0[0], y0 + hA + 2.6, b0[1]], [ac[0] * sd, 1.5, ac[1] * sd]);
  }
  // the gable ends of the nave (front and east end)
  for (const a of [0, L]) {
    const p0 = Q(a, -nave / 2), p1 = Q(a, nave / 2), pr = Q(a, 0), d = a === 0 ? -1 : 1;
    M.G.triF(WALL, [p0[0], y0 + hN, p0[1]], [p1[0], y0 + hN, p1[1]], [pr[0], y0 + ridge, pr[1]], [ax[0] * d, 0, ax[1] * d]);
  }
  M.G.cap('darkConcrete', r, y0 + hA - 0.1, 1);
  // buttresses with pinnacles between the bays, lancets in the aisles and the clerestory
  const nb = Math.max(4, Math.round(L / 4.4)), bay = L / nb;
  for (const sd of [-1, 1]) {
    const e: Edge = edgeOf(Q(0, sd * W / 2), Q(L, sd * W / 2), Q(L / 2, sd * (W / 2 + 5)));
    const ec: Edge = edgeOf(Q(0, sd * nave / 2), Q(L, sd * nave / 2), Q(L / 2, sd * (nave / 2 + 5)));
    arches(M, e, { bay, y: y0 + 2.4, w: 1.3, h: 4.6, point: 1.7, frame: TRIM, fw: 0.18, lit: 0.6, u0: 0, u1: L, seg: 4 });
    arches(M, ec, { bay, y: y0 + hA + 2.9, w: 1.1, h: 2.4, point: 1.7, frame: TRIM, fw: 0.15, lit: 0.6, u0: 0, u1: L, seg: 4 });
    for (let k = 0; k <= nb; k++) {
      const q = Q(k * bay, sd * (W / 2 + 0.45));
      M.G.box(WALL, q[0], (base + y0 + hA - 0.6) / 2, q[1], 0.8, y0 + hA - 0.6 - base, 0.9, yaw);
      pin(P, 'offwhite', q[0], q[1], 0.32, y0 + hA - 0.6, y0 + hA + 0.9, 1.6, 'gold');
    }
  }
  // the west front: the aisles' pointed doors and lancets, corner turrets, sloping pierced parapets
  const front: Edge = edgeOf(Q(0, W / 2), Q(0, -W / 2), Q(-5, 0));
  for (const sd of [-1, 1]) {
    const uC = W / 2 + sd * (W / 2 - aisle / 2);
    const de: Edge = { ...front, a: at(front, uC - 2, 0), b: at(front, uC + 2, 0), len: 4 };
    arches(M, de, { bay: 4, y: y0 + 0.2, w: 1.8, h: 3.6, point: 1.6, frame: TRIM, fw: 0.3, dark: 'bronze', lit: 0, u0: 0, u1: 4, seg: 4, off: 0.08 });
    arches(M, de, { bay: 4, y: y0 + 4.6, w: 1.2, h: 3.2, point: 1.7, frame: TRIM, fw: 0.2, lit: 0.7, u0: 0, u1: 4, seg: 4, off: 0.08 });
    // the corner turret: octagonal, with a spirelet
    const tq = Q(-0.3, sd * (W / 2 + 0.2));
    M.G.post(WALL, tq[0], tq[1], base, y0 + hA + 3.5, 0.75, 0.7, 8);
    M.G.post(WALL, tq[0], tq[1], y0 + hA + 3.5, y0 + hA + 6.5, 0.7, 0.05, 8);
    M.G.post('gold', tq[0], tq[1], y0 + hA + 6.4, y0 + hA + 6.9, 0.06, 0.02, 4);
    // the pierced parapet sloping up from the turret to the tower
    const pa = Q(-0.15, sd * (W / 2)), pb = Q(-0.15, sd * 4.2);
    M.G.quad(TRIM, [pa[0], y0 + hA, pa[1]], [pb[0], y0 + hA + 2.8, pb[1]], [pb[0], y0 + hA + 3.6, pb[1]], [pa[0], y0 + hA + 0.8, pa[1]], [-ax[0], 0, -ax[1]], true);
  }
  // the tower: a square of 8 m on the porch, half proud of the front
  const T = 8.2, tc = Q(-porch * 0.55, 0), yT = y0 + 21.0, yB = y0 + 28.4, yS = y0 + 47.9;
  const tq = (a: number, c: number): V2 => [tc[0] + ax[0] * a + ac[0] * c, tc[1] + ax[1] * a + ac[1] * c];
  M.G.box(GLOW, tc[0], (base + yT) / 2, tc[1], T, yT - base, T, yaw);
  M.G.box(TRIM, tc[0], yT + 0.2, tc[1], T + 0.5, 0.4, T + 0.5, yaw);
  const tf: Edge = edgeOf(tq(-T / 2 - 0.02, T / 2), tq(-T / 2 - 0.02, -T / 2), tq(-T, 0));
  // the portal: a deep pointed arch with its orders, a gablet with a quatrefoil over it
  for (const [k, w, hh] of [[0, 4.6, 7.4], [1, 3.8, 6.8], [2, 3.0, 6.2]] as [number, number, number][]) {
    arches(M, tf, { bay: T, y: y0 + 0.2, w, h: hh, point: 1.6, dark: k === 2 ? 'black' : k === 1 ? 'stone' : 'white', lit: 0, u0: 0, u1: T, seg: 5, off: 0.08 + k * 0.02 });
  }
  const gp = at(tf, T / 2, 0.35);
  M.G.quad(TRIM, [at(tf, T / 2 - 2.8, 0.35)[0], y0 + 7.6, at(tf, T / 2 - 2.8, 0.35)[1]], [at(tf, T / 2 + 2.8, 0.35)[0], y0 + 7.6, at(tf, T / 2 + 2.8, 0.35)[1]],
    [gp[0], y0 + 10.4, gp[1]], [gp[0], y0 + 10.4, gp[1]], [tf.n[0], 0, tf.n[1]]);
  M.G.add('stone', new THREE.CircleGeometry(0.55, 4).rotateZ(Math.PI / 4), wallBasis(tf.n, gp[0] + tf.n[0] * 0.05, y0 + 8.7, gp[1] + tf.n[1] * 0.05));
  arches(M, tf, { bay: T, y: y0 + 10.6, w: 2.3, h: 6.6, point: 1.7, frame: TRIM, fw: 0.3, lit: 0.8, u0: 0, u1: T, seg: 5, off: 0.08 });
  // mullions in the great lancet
  for (const d of [-0.4, 0.4]) { const q = at(tf, T / 2 + d, 0.12); M.G.box(TRIM, q[0], y0 + 13.4, q[1], 0.12, 5.6, 0.08, yawOf(tf.n)); }
  const rose = at(tf, T / 2, 0.1);
  M.G.add(TRIM, new THREE.RingGeometry(1.15, 1.45, 16), wallBasis(tf.n, rose[0], y0 + 19.2, rose[1]));
  M.G.add(warm('darkGlass'), new THREE.CircleGeometry(1.15, 16), wallBasis(tf.n, rose[0] + tf.n[0] * 0.01, y0 + 19.2, rose[1] + tf.n[1] * 0.01));
  for (let k = 0; k < 4; k++) M.G.add(TRIM, new THREE.PlaneGeometry(0.1, 2.3).rotateZ((k * Math.PI) / 4), wallBasis(tf.n, rose[0] + tf.n[0] * 0.02, y0 + 19.2, rose[1] + tf.n[1] * 0.02));
  // corner buttresses of the tower rising into pinnacles at the belfry
  for (const [a, c] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const q = tq(a * (T / 2 + 0.1), c * (T / 2 + 0.1));
    M.G.box(GLOW, q[0], (base + yT) / 2, q[1], 1.0, yT - base, 1.0, yaw);
    pin(P, 'offwhite', q[0], q[1], 0.4, yT, yT + 3.2, 3.0, 'gold');
  }
  // the octagonal belfry with lancet openings, its cornice and parapet
  const R = T * 0.5;
  M.G.post(GLOW, tc[0], tc[1], yT, yB, R, R * 0.97, 8);
  for (let k = 0; k < 8; k++) {
    const a = yaw + (k + 0.5) * (Math.PI / 4), nn: V2 = [Math.cos(a), -Math.sin(a)], ap = R * Math.cos(Math.PI / 8);
    const e: Edge = { a: [tc[0] + nn[0] * ap - nn[1] * 1.0, tc[1] + nn[1] * ap + nn[0] * 1.0], b: [tc[0] + nn[0] * ap + nn[1] * 1.0, tc[1] + nn[1] * ap - nn[0] * 1.0], len: 2.0, t: [nn[1], -nn[0]], n: nn, i: k };
    arches(M, e, { bay: 2, y: yT + 1.4, w: 0.9, h: 4.2, point: 1.7, dark: 'black', lit: 0.3, u0: 0, u1: 2, seg: 4, off: 0.03 });
  }
  M.G.post(TRIM, tc[0], tc[1], yB, yB + 0.5, R + 0.3, R + 0.3, 8);
  // the spire with four lucarnes at its foot, a cross on the top
  pyramid(M, tc, 8, -yaw + Math.PI / 8, R * 0.92, yB + 0.5, yS - 1.4, GLOW);
  for (let k = 0; k < 4; k++) {
    const a = -yaw + (k * Math.PI) / 2, q: V2 = [tc[0] + Math.cos(a) * R * 0.62, tc[1] + Math.sin(a) * R * 0.62], qa = yaw - (k * Math.PI) / 2;
    M.G.box(WALL, q[0], yB + 2.1, q[1], 0.9, 2.2, 0.9, qa);
    pyramid(M, q, 4, -qa + Math.PI / 4, 0.75, yB + 3.2, yB + 4.4, WALL);
  }
  M.G.box('gold', tc[0], yS - 0.6, tc[1], 0.14, 1.4, 0.14, yaw);
  M.G.box('gold', tc[0], yS - 0.5, tc[1], 0.75, 0.12, 0.14, yaw);
  // steps before the portal
  for (let k = 0; k < 3; k++) { const q = tq(-T / 2 - 0.6 - k * 0.5, 0); M.G.box('stone', q[0], y0 - 0.2 + (2 - k) * 0.15, q[1], 1.2, 0.5, T + 6, yaw); }
  const fc = tq(-T / 2, 0);
  return [fc, [-ax[0], -ax[1]]];
}

// ================================================================================================== other buildings

/** The Xaviar Britto Auditorium (LIBA): a tall cream hall, a glazed lobby and bands of vertical fins. */
function auditorium(C: Campus, r: V2[], h: number) {
  const M = C.M, st = seat(M, r), y0 = st.y, top = y0 + h;
  M.G.walls(CREAM, r, st.lo - 1.5, top);
  M.G.cap('concrete', inset(r, 0.3), top - 0.4, 1);
  wallsIn(M, CREAM, inset(r, 0.3), top - 0.4, top);
  capHoles(M, 'white', r, [inset(r, 0.3)], top);
  for (const e of ringEdges(r, 6)) {
    M.wallQuad(warm('glass'), e, 1, e.len - 1, y0 + 0.3, y0 + 4.2, 0.05);
    M.wallBox('white', e, 0, e.len, y0 + 4.2, y0 + 4.8, 1.2);
    for (let u = 2; u < e.len - 1; u += 2.4) M.wallBox('white', e, u - 0.15, u + 0.15, y0 + 5.5, top - 1.2, 0.45);
    M.wallQuad('white', e, 0, e.len, top - 1.0, top - 0.6, 0.06);
  }
}

/** The main gate: cream piers with white caps and lamps, a maroon iron gate and a wicket gate. */
function gate(C: Campus, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = yawOf(n), span = 9;
  for (const s of [-span / 2 - 0.7, span / 2 + 0.7, span / 2 + 3.4]) {
    const q: V2 = [p[0] + t[0] * s, p[1] + t[1] * s], hh = Math.abs(s) > span / 2 + 2 ? 2.8 : 3.6;
    M.G.box(CREAM, q[0], g + hh / 2 - 0.3, q[1], 1.2, hh + 0.6, 1.2, yaw);
    M.G.box('white', q[0], g + hh + 0.12, q[1], 1.45, 0.25, 1.45, yaw);
    M.G.box('lamp', q[0], g + hh + 0.6, q[1], 0.4, 0.55, 0.4, yaw);
  }
  for (const [a0, a1] of [[-span / 2, span / 2], [span / 2 + 1.3, span / 2 + 2.8]]) {
    const a: V2 = [p[0] + t[0] * a0, p[1] + t[1] * a0], b: V2 = [p[0] + t[0] * a1, p[1] + t[1] * a1];
    M.G.quad('paintMaroon', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.1, b[1]], [a[0], g + 2.1, a[1]], [n[0], 0, n[1]], true);
  }
}

export { type V2, type V3, type EN };
