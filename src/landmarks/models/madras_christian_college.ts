// Madras Christian College, East Tambaram: founded by the Rev. John Anderson in 1837 in George Town, moved on 30 January
// 1937 to the Selaiyur scrub forest at Tambaram (about 365 acres, "the second-largest scrub jungle in Asia"), where the
// Swiss architect Henry Schaetti designed the main buildings. The campus hosted the 1938 Tambaram World Missionary
// Conference, for which Anderson Hall, the college's largest auditorium, was built.
//
// MAPPED (read from the record at build time): the site w28260605 and its 40 m terrain grid; the Main Building
// w1019657152 (13.2 m in the 2.5D), the Arts Block w1019657153 and the Science Block w1019657154; the halls of residence
// as OSM maps them: the hall grounds of Selaiyur Hall w1019657147, St. Thomas' Hall w1019657136 and Bishop Heber Hall
// w1019657145 (tagged building=dormitory but drawn round each hall's compound, so they are not built as buildings) and
// every hall block inside them; Bishop Heber Chapel, the cruciform building w375214121 under the chapel point
// n9439466837; Martin Hall r5420011 and Margaret Hall r5421170 round their courts (OSM inner rings), Barnes Hall,
// the Miller Memorial Library, the Pavilion, the Bell Tower point n9404372906, the Botany and Zoology water towers (the
// satellite footprints o7c110435 and ode0f24e6 under the OSM water_tower areas w1019657133 and w1019657134), the indoor
// sports hall (footprint oe30f7c80, 16.6 m) and every other OSM building and satellite footprint whose centre lies in
// the site, each at its measured height (Google 2.5D, 2023) on the terrain grid.
// TRACED (OSM points that are not in the record, and Esri World Imagery, as compass offsets from the Main Building's
// centroid): the Main Gate n5246751623 on the Velachery to Tambaram road, the Selaiyur Gate n9404372925 and the Bishop
// Heber Gate n9404372907; the row of mast trees along the far side of the quadrangle (w1019657146) in front of the Main
// Building; the cricket grounds the Pavilion faces. Anderson Hall's place is Google's place pin for it (plus code
// W4CC+FWM), on the eastern half of the mapped Main Building; the Main Building's roof sections follow the imagery.
// FROM PHOTOGRAPHS (Wikimedia Commons "Madras Christian College.jpg" (the main gate), "Heber Chapel.JPG", "Hebeer
// Chapel.jpg", "Mcc aerialview2.jpg", "DEPARTMENT OF BOTANY, MADRAS CHRISTIAN COLLEGE.jpg", the 1987 India stamp; The
// Hindu's 1937 aerial photograph; Google Maps photographs of Anderson Hall, March 2023): long two-storey ranges with
// hipped Mangalore-tile roofs, cream and ochre-yellow walls with white trim; Anderson Hall's front of white square
// piers rising through both storeys with a balustraded first-floor gallery and a red band; the chapel's white gable
// with a dark cross over a balustraded bridge; the main gate of rubble granite walls with red copings, square piers
// with lamps, black iron gates, MADRAS CHRISTIAN COLLEGE and FOUNDED 1837 in gold on a black panel with the crest, and
// the Tamil name on a second black panel.
// ILLUSTRATED: storey heights and roof pitches (from the 2.5D heights and photographs), every window rhythm, which
// plain buildings carry tiled roofs (picked by size and kind, not surveyed one by one), the Bell Tower's form (no
// photograph found), the water towers' form, the chapel's apse roof and bridge, the compound wall, the deer and where
// they graze.
// Sources: Wikipedia "Madras Christian College" (1837, 1937, 365 acres, Schaetti, Anderson Hall and the 1938
// conference, Bishop Heber Chapel's tiles and altar, the Bell Tower in the rose garden, the halls and their dates); MCC
// College Calendar 2025-26 ("A brief history", Schaetti "designed the majestic main buildings", 2015 indoor stadium,
// 2018 QSC Building); OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, edgeOf, inset, ringArea, ringEdges, seat, suppressed, warm } from './_campus';
import { capHoles, wallsIn } from './_modern';
import { lean } from './_southit';
import { type EN, boundary, dome, enFrame, herd, label, rail, wallBasis } from './_univ';
import { hipRect, mastTrees, oldBlock, piers, pyramid, tiledRoof, wings } from './_colleges';
import { inside } from './_airport';

const ID = {
  MAIN: 'w1019657152', ARTS: 'w1019657153', SCI: 'w1019657154', CHAPEL: 'w375214121', CHAPEL_PT: 'n9439466837',
  BELL: 'n9404372906', SELAIYUR: 'w1019657147', HEBER: 'w1019657145', THOMAS: 'w1019657136', MARTIN: 'r5420011',
  MARGARET: 'r5421170', BARNES: 'w1019657144', LIBRARY: 'w1019657143', PAVILION: 'w1019657140',
  BOTANY: 'o7c110435-9028-40', ZOOLOGY: 'ode0f24e6-00e1-4c', INDOOR: 'oe30f7c80-a431-4b',
};
/** [east, north] metres from the Main Building's centroid (see TRACED) */
const MAIN_GATE: [number, number] = [-164.4, 214.6];
const SELAIYUR_GATE: [number, number] = [210.8, 196.8];
const HEBER_GATE: [number, number] = [555.4, -217.0];
const MAST_ROW: [[number, number], [number, number]] = [[-48.0, 98.6], [81.6, 87.9]];
/** the middle of the two cricket grounds, from the Pavilion's centroid */
const GROUNDS: [number, number] = [-48, -132];
/** deer grazing spots, from the Main Building's centroid: [east, north, head count, spread] */
const HERDS: [number, number, number, number][] = [[-40, -470, 7, 30], [-150, -330, 5, 22], [420, -190, 6, 28], [260, 90, 4, 16]];

const CREAM: MKey = 'cream', OCHRE: MKey = 'ochre', TILE: MKey = 'brick';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 1837);
  const M = C.M;
  const F = enFrame(kit, lm);
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const feat = (id: string) => kit.feature(lm, id);
  const ringOf = (id: string) => { const f = feat(id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const halls = [ID.SELAIYUR, ID.HEBER, ID.THOMAS].map(ringOf).filter((r): r is V2[] => !!r);
  const done = new Set<string>([ID.SELAIYUR, ID.HEBER, ID.THOMAS]);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!));
  const osmRings = blds.filter((f) => f.k === 'building' && !done.has(f.id)).map((f) => f.ring!);

  // ================================================================ the Main Building and Anderson Hall
  const main = ringOf(ID.MAIN);
  const mc = main ? centreOf(main) : null;
  if (main) { done.add(ID.MAIN); mainBuilding(C, group, main, hOf(feat(ID.MAIN)!, 13.2), F); } else notes.push('Main Building w1019657152 not in the record.');

  // ================================================================ the Arts and Science blocks
  for (const id of [ID.ARTS, ID.SCI]) {
    const r = ringOf(id);
    if (!r) continue;
    done.add(id);
    oldBlock(C, r, { wall: CREAM, trim: 'white', floors: 2, top: hOf(feat(id)!, 9), roof: 'hip', tile: TILE, win: 'rect', bay: 3.0,
      verandah: (e) => concave(r, e), pier: 'white', lit: 0.3 });
  }
  // the cloister: a covered way along the quadrangle face of the Main Building, on to the Arts and Science blocks
  if (main) cloister(C, main, [ringOf(ID.ARTS), ringOf(ID.SCI)].filter((r): r is V2[] => !!r), F);

  // ================================================================ Bishop Heber Chapel
  const chapel = ringOf(ID.CHAPEL);
  if (chapel) { done.add(ID.CHAPEL); heberChapel(C, chapel, hOf(feat(ID.CHAPEL)!, 7), F); }
  else {
    const pt = feat(ID.CHAPEL_PT)?.pt;
    if (pt) notes.push('Chapel building w375214121 not in the record; the chapel point stands alone.');
  }

  // ================================================================ the Bell Tower, the water towers, the sports hall, the Pavilion
  const bell = feat(ID.BELL)?.pt;
  if (bell) bellTower(C, bell, F);
  for (const id of [ID.BOTANY, ID.ZOOLOGY]) {
    const r = ringOf(id);
    if (r) { done.add(id); waterTower(C, r, hOf(feat(id)!, 10)); }
  }
  const indoor = ringOf(ID.INDOOR);
  if (indoor) { done.add(ID.INDOOR); sportsHall(C, indoor, hOf(feat(ID.INDOOR)!, 16.6)); }
  const pav = ringOf(ID.PAVILION);
  if (pav) { done.add(ID.PAVILION); pavilion(C, pav, hOf(feat(ID.PAVILION)!, 7.7), F.off(centreOf(pav), GROUNDS[0], GROUNDS[1])); }

  // ================================================================ every other building
  let nHall = 0, nOld = 0, nOther = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    const r = f.ring!, c = centreOf(r), h = hOf(f, 6);
    // satellite footprints that only repeat a mapped OSM building
    if (f.k === 'footprint' && osmRings.some((o) => inside(c, o))) { done.add(f.id); continue; }
    done.add(f.id);
    const inHall = halls.some((hr) => inside(c, hr));
    const k = hash(f.id), A = ringArea(r), nm = f.n ?? '', holes = (f.holes ?? []).filter((q) => q.length >= 3);
    if (f.id === ID.MARTIN || f.id === ID.MARGARET || f.id === ID.BARNES) {
      // the women's halls of 1968, 2009 and 2016: flat-roofed, round their courts
      oldBlock(C, r, { wall: CREAM, trim: 'white', floors: h > 6.5 ? 2 : 1, top: Math.max(h, 6), roof: 'flat', parapet: 0.9, holes, win: 'rect', bay: 3.0, lit: 0.55 });
      nOther++;
    } else if (f.id === ID.LIBRARY) {
      // the Miller Memorial Library (1987): square pavilions under pyramid roofs
      oldBlock(C, r, { wall: 'offwhite', trim: 'white', floors: 1, top: Math.max(h, 6.5), roof: 'hip', tile: 'stone', pitch: 0.75, win: 'tall', bay: 2.6, lit: 0.4 });
      nOld++;
    } else if (inHall && A > 120) {
      // a hall block: ochre walls, verandahs on the inner faces, tiled hipped roofs
      oldBlock(C, r, { wall: OCHRE, trim: 'white', floors: h >= 8.5 ? 2 : 1, top: Math.max(h, 6.5), roof: 'hip', tile: TILE, win: 'rect', bay: 3.0,
        verandah: (e) => concave(r, e), pier: 'white', lit: 0.55, holes });
      nHall++;
    } else if (f.k === 'building' && A > 140 && (holes.length || (k % 20) < 13 || /Block|Center|Centre|Studies|Institute|Art|Lounge/.test(nm))
      && !/Quartoseptcentennial|Principal|Stationery|Bank/.test(nm)) {
      // the college's own blocks: cream under tiled hipped roofs
      oldBlock(C, r, { wall: (k & 3) === 0 ? OCHRE : CREAM, trim: 'white', floors: h >= 8.5 ? 2 : 1, top: Math.max(h, 6), roof: 'hip', tile: TILE, win: 'rect', bay: 3.2,
        verandah: (e) => concave(r, e), lit: 0.35, holes });
      nOld++;
    } else if (A < 45 || h < 3.2) {
      lean(C, r, Math.max(2.6, h), { wall: pick<MKey>(['offwhite', 'cream', 'weathered'], k), roof: pick<MKey>(['concrete', 'terracotta', 'darkConcrete'], k >> 3), coping: null, mode: 'none' });
      nOther++;
    } else if (f.k === 'footprint' && (k % 3) === 0) {
      // staff quarters and small houses in the woods, some under tiles
      oldBlock(C, r, { wall: pick<MKey>(['cream', 'offwhite', OCHRE], k >> 2), trim: 'white', floors: h >= 7 ? 2 : 1, top: Math.max(h, 4.5), roof: 'hip', tile: 'terracotta',
        win: 'rect', bay: 3.4, lit: 0.45, cornice: false });
      nOther++;
    } else {
      lean(C, r, h, { wall: pick<MKey>(['offwhite', 'cream', 'white', 'sand'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.3, band: 0.42, mode: 'home', share: 0.4, minEdge: 5, coping: 'white' });
      nOther++;
    }
  }

  // ================================================================ gates, the compound wall, the quadrangle's mast trees
  if (mc) {
    const gates: [V2, number][] = [];
    for (const [g, kind] of [[MAIN_GATE, 'main'], [SELAIYUR_GATE, 'side'], [HEBER_GATE, 'side']] as [[number, number], string][]) {
      const p = F.off(mc, g[0], g[1]);
      const e = nearestEdge(site, p);
      if (!e) continue;
      // stand the gate on the boundary line, facing out to the road
      const u = Math.max(0, Math.min(e.len, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]));
      const q = at(e, u, -0.5);
      if (kind === 'main') mainGate(C, group, q, e.n); else sideGate(C, q, e.n);
      gates.push([q, kind === 'main' ? 17 : 6]);
    }
    boundary(M, site, 2.0, { mat: 'weathered', cop: 'stone', closed: true, step: 25, gaps: gates });
    const a = F.off(mc, MAST_ROW[0][0], MAST_ROW[0][1]), b = F.off(mc, MAST_ROW[1][0], MAST_ROW[1][1]);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 5.2), pts: V2[] = [];
    for (let i = 0; i <= n; i++) pts.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
    mastTrees(M, pts, { h: 16, r: 1.6 });
    // trees in the hall grounds: OSM tags the three grounds as buildings, so the tiles leave them bare (see the report)
    const allR = blds.filter((f) => ![ID.SELAIYUR, ID.HEBER, ID.THOMAS].includes(f.id)).map((f) => f.ring!);
    const trand = mulberry(53);
    for (const hr of halls) {
      for (const p of scatterIn(hr, 24)) {
        const q: V2 = [p[0] + (trand() - 0.5) * 7, p[1] + (trand() - 0.5) * 7];
        if (!inside(q, hr) || allR.some((r) => inside(q, inset(r, -4)))) continue;
        C.grove.tree(q[0], q[1], 3.2 + trand() * 2.4);
      }
    }
    // spotted deer in the scrub forest
    const rand = mulberry(37);
    const avoid = blds.map((f) => f.ring!);
    for (const [e, nn, cnt, spread] of HERDS) herd(C, 'chital', F.off(mc, e, nn), cnt, spread, { avoid, within: site, rand, males: 0.3 });
  }

  C.build(group);
  notes.unshift(`Madras Christian College: the Main Building with Anderson Hall's colonnade and the cloister to the Arts and Science `
    + `blocks, Bishop Heber Chapel, ${nHall} hall blocks in Selaiyur, St Thomas's and Bishop Heber halls, ${nOld} more tiled college `
    + `blocks and ${nOther} other buildings on their mapped footprints at their 2.5D heights on the terrain grid; the hall polygons, `
    + `which OSM tags as buildings, are hall grounds and are not built. The three gates, the quadrangle's mast trees and Anderson Hall's `
    + `place are traced from OSM, imagery and Google; facades, roof pitches, the Bell Tower's form and the deer are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== utilities

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];
function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Grid points every step metres inside a ring. */
function scatterIn(r: V2[], step: number): V2[] {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const out: V2[] = [];
  for (let x = x0 + step / 2; x < x1; x += step) for (let z = z0 + step / 2; z < z1; z += step) if (inside([x, z], r)) out.push([x, z]);
  return out;
}

/** Does an edge face into a concavity of its footprint (the inner side of an I, T, U or L wing: a verandah face)? */
function concave(r: V2[], e: Edge): boolean {
  if (e.len < 6) return false;
  const A = axes(r), p = at(e, e.len / 2, 4), [u, v] = A.U(p);
  return u > A.u0 + 1 && u < A.u1 - 1 && v > A.v0 + 1 && v < A.v1 - 1 && !inside(p, r);
}

function nearestEdge(ring: V2[], p: V2): Edge | null {
  let best: Edge | null = null, bd = Infinity;
  for (const e of ringEdges(ring, 2)) {
    const u = Math.max(0, Math.min(e.len, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]));
    const q = at(e, u), d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}

// ================================================================================================== the Main Building

/**
 * The Main Building: two storeys in cream with white bands and cornice under hipped tiled roofs, the sections the
 * imagery shows (a flat-roofed annex at the west end, the office range, the entrance block with its gable to the
 * quadrangle, and Anderson Hall at the east end), and along the quadrangle front a two-storey verandah of white square
 * piers with a balustraded gallery and a red band at the floor, as Anderson Hall's photographs show.
 */
function mainBuilding(C: Campus, group: THREE.Group, r: V2[], h: number, F: EN) {
  const M = C.M, A = axes(r);
  const ue: V2 = [A.ca, A.sa], ve: V2 = [-A.sa, A.ca];
  const east = ue[0] * F.east[0] + ue[1] * F.east[1] > 0 ? 1 : -1;
  const front = ve[0] * F.north[0] + ve[1] * F.north[1] > 0 ? 1 : -1;
  const L = A.u1 - A.u0, uAt = (f: number) => (east > 0 ? A.u0 + f * L : A.u1 - f * L);
  const vF = front > 0 ? A.v1 : A.v0, vB = front > 0 ? A.v0 : A.v1;
  // the sections, as fractions of the length from the west end (imagery)
  const fAnnex = 0.092, fEnt0 = 0.339, fEnt1 = 0.559;
  const uSpan = (f0: number, f1: number): [number, number] => { const a = uAt(f0), b = uAt(f1); return [Math.min(a, b), Math.max(a, b)]; };
  const res = oldBlock(C, r, { wall: CREAM, trim: 'white', floors: 2, top: h, roof: 'none', win: 'rect', bay: 3.0, lit: 0.4 });
  const y0 = res.y0, eaves = res.eaves;
  // roofs: a terrace over the annex, tiles over the rest, the entrance block's cross gable
  const [a0, a1] = uSpan(0, fAnnex);
  const annex = east > 0 ? A.cut(A.u0 - 1, a1, A.v0 - 1, A.v1 + 1) : A.cut(a0, A.u1 + 1, A.v0 - 1, A.v1 + 1);
  const rest = east > 0 ? A.cut(a1, A.u1 + 1, A.v0 - 1, A.v1 + 1) : A.cut(A.u0 - 1, a0, A.v0 - 1, A.v1 + 1);
  if (annex.length >= 3) {
    const inner = inset(annex, 0.3);
    M.G.cap('concrete', inner, eaves, 1);
    wallsIn(M, CREAM, inner, eaves, eaves + 0.9);
    capHoles(M, 'white', annex, [inner], eaves + 0.9);
    M.G.walls(CREAM, annex, eaves, eaves + 0.9);
  }
  if (rest.length >= 3) tiledRoof(M, rest, eaves, { mat: TILE, over: 0.8, pitch: 0.55, maxTop: y0 + h + 0.3 });
  const [e0, e1] = uSpan(fEnt0 + 0.05, fEnt1 - 0.06);
  const vMin = Math.min(vF, vB), vMax = Math.max(vF, vB);
  hipRect(M, A, [e0, e1, vMin - (front < 0 ? 1.5 : 0), vMax + (front > 0 ? 1.5 : 0)], eaves + 0.35, { mat: TILE, over: 0.9, pitch: 0.62, gable: true, gableMat: 'white', maxTop: y0 + h + 0.8 });
  // the crest on the entrance gable: a gold disc with a dark rim
  const gc = A.P((e0 + e1) / 2, vF + front * 1.56), nF: V2 = [ve[0] * front, ve[1] * front];
  const disc = new THREE.CircleGeometry(0.75, 16), ring = new THREE.RingGeometry(0.75, 0.9, 16);
  M.G.add('gold', disc, wallBasis(nF, gc[0], eaves + 2.2, gc[1]));
  M.G.add('black', ring, wallBasis(nF, gc[0] + nF[0] * 0.01, eaves + 2.2, gc[1] + nF[1] * 0.01));
  disc.dispose(); ring.dispose();
  // the verandah along the quadrangle front: from the annex to the east end, 4.6 m deep
  const [va, vb] = uSpan(fAnnex + 0.01, 1);
  const P = (u: number, v: number): V2 => A.P(u, v);
  const fe: Edge = (() => {
    const p = P(va, vF + front * 0.2), q = P(vb, vF + front * 0.2);
    return edgeOf(p, q, P((va + vb) / 2, vF + front * 10));
  })();
  const dep = 4.6, fl = (eaves - y0 - 0.6) / 2;
  // the gallery floor and the roof slab of the verandah, a red band on the floor edge
  M.wallBox('white', fe, 0, fe.len, y0 + 0.6 + fl - 0.25, y0 + 0.6 + fl + 0.1, dep);
  M.wallBox('red', fe, 0, fe.len, y0 + 0.6 + fl - 0.25, y0 + 0.6 + fl, dep + 0.04, 0);
  M.wallBox('white', fe, -0.2, fe.len + 0.2, eaves - 0.45, eaves + 0.05, dep + 0.3);
  M.wallBox('concrete', fe, 0, fe.len, eaves + 0.05, eaves + 0.15, dep + 0.1);
  // piers through both storeys at the front and at the wall, the gallery balustrade between the front piers
  piers(M, fe, 0.3, fe.len - 0.3, y0 + 0.3, eaves - 0.4, { bay: 3.6, w: 0.62, mat: 'white', off: dep - 0.35 });
  const outer: Edge = { ...fe, a: at(fe, 0, dep - 0.35), b: at(fe, fe.len, dep - 0.35) };
  rail(M, outer, 0.5, fe.len - 0.5, y0 + 0.6 + fl + 0.1, 1.0, { mat: 'white', step: 0.42, off: 0 });
  // a raised step along the verandah, lamps under the gallery and the roof slab
  M.wallBox('stone', fe, 0, fe.len, y0 - 0.3, y0 + 0.35, dep + 0.8);
  const lampK = M.unit('box', 'lamp', false), nl = Math.max(1, Math.round(fe.len / 7.2));
  for (let k = 0; k < nl; k++) {
    const p = at(fe, (fe.len * (k + 0.5)) / nl, dep * 0.5), yaw = -Math.atan2(fe.t[1], fe.t[0]);
    M.put(lampK, p[0], y0 + 0.6 + fl - 0.55, p[1], yaw, 0.4, 0.22, 0.4);
    M.put(lampK, p[0], eaves - 0.75, p[1], yaw, 0.4, 0.22, 0.4);
  }
  // Anderson Hall's entrance at the east end: a white surround, the big doors open on a lit foyer
  const endE = ringEdges(r, 8).sort((p, q) => (q.n[0] * F.east[0] + q.n[1] * F.east[1]) - (p.n[0] * F.east[0] + p.n[1] * F.east[1]))[0];
  if (endE) {
    const m = endE.len / 2;
    M.wallBox('white', endE, m - 2.4, m + 2.4, y0 + 0.3, y0 + 5.2, 0.35);
    M.wallQuad(warm('darkGlass'), endE, m - 1.7, m + 1.7, y0 + 0.6, y0 + 4.4, 0.38);
    M.wallBox('white', endE, m - 3.0, m + 3.0, y0 + 5.2, y0 + 5.6, 1.6);
    for (const s of [-1, 1]) { const p = at(endE, m + s * 2.9, 1.3); M.G.post('white', p[0], p[1], y0, y0 + 5.2, 0.22, 0.22, 8); }
    void group;
  }
}

/** The covered way from the Main Building's verandah to the Arts and Science blocks: white piers under a flat slab. */
function cloister(C: Campus, main: V2[], blocks: V2[][], F: EN) {
  const M = C.M, A = axes(main), ve: V2 = [-A.sa, A.ca];
  const front = ve[0] * F.north[0] + ve[1] * F.north[1] > 0 ? 1 : -1;
  const vF = (front > 0 ? A.v1 : A.v0) + front * 2.6;
  const y = seat(M, main).y;
  for (const b of blocks) {
    // walk along the line from the main building's end until the block is reached
    const bc = centreOf(b), [ub] = A.U(bc), dir = ub > (A.u0 + A.u1) / 2 ? 1 : -1;
    const uStart = dir > 0 ? A.u1 : A.u0;
    let uEnd = uStart;
    for (let s = 1; s < 120; s += 1) { const p = A.P(uStart + dir * s, vF); if (inside(p, inset(b, -1.2))) { uEnd = uStart + dir * s; break; } }
    if (Math.abs(uEnd - uStart) < 3) continue;
    const p = A.P(uStart, vF), q = A.P(uEnd, vF), e = edgeOf(p, q, A.P((uStart + uEnd) / 2, vF + front * 10));
    const k = Math.max(1, Math.round(e.len / 3.6));
    for (let i = 0; i <= k; i++) for (const off of [-2.2, 2.2]) {
      const pt = at(e, (e.len * i) / k, off);
      M.G.box('white', pt[0], M.g(pt[0], pt[1]) + 1.6, pt[1], 0.4, 3.8, 0.4, -Math.atan2(e.t[1], e.t[0]));
    }
    M.G.beam('white', [p[0], y + 3.75, p[1]], [q[0], y + 3.75, q[1]], 5.4, 0.35);
    const lampK = M.unit('box', 'lamp', false), nl = Math.max(1, Math.round(e.len / 7));
    for (let i = 0; i < nl; i++) { const pt = at(e, (e.len * (i + 0.5)) / nl, 0); M.put(lampK, pt[0], y + 3.3, pt[1], 0, 0.35, 0.2, 0.35); }
    M.G.beam('red', [p[0], y + 3.5, p[1]], [q[0], y + 3.5, q[1]], 5.46, 0.14);
  }
}

// ================================================================================================== Bishop Heber Chapel

/**
 * Bishop Heber Chapel: a cruciform chapel with an apse, under steep gabled tiled roofs; the white gable front with a dark
 * cross faces the hall's court, with a balustraded bridge across it at the first floor between the hall blocks.
 */
function heberChapel(C: Campus, r: V2[], h: number, F: EN) {
  const M = C.M, st = seat(M, r), y0 = st.y, eaves = y0 + 5.2;
  const { A, rects } = wings(r, [], undefined, 1.2);
  M.G.walls('white', r, st.lo - 1.5, eaves);
  for (const e of ringEdges(r, 2.5)) {
    M.wallQuad('ochre', e, 0, e.len, y0 - 1.5, y0 + 0.8, 0.05);
    M.wallBox('white', e, -0.2, e.len + 0.2, eaves - 0.3, eaves, 0.35);
    // tall round-headed windows
    const n = Math.max(1, Math.round(e.len / 3.4));
    for (let k = 0; k < n; k++) {
      const u = (e.len * (k + 0.5)) / n;
      if (e.len < 4) continue;
      M.wallQuad(M.rand() < 0.4 ? warm('darkGlass') : 'darkGlass', e, u - 0.45, u + 0.45, y0 + 1.6, y0 + 4.0, 0.06);
    }
  }
  // the gabled roofs: the nave (the longest wing) and the transept, steeper than the halls'
  const big = rects.map((q, i) => ({ q, i, a: (q[1] - q[0]) * (q[3] - q[2]) })).sort((a, b) => b.a - a.a);
  // the nave and the transept under gables, the apse and the porches under hips (maxTop: the 2.5D height is a p80 of
  // the roof, below its ridge)
  big.forEach(({ q }, i) => {
    if (Math.min(q[1] - q[0], q[3] - q[2]) < 1.2) return;
    hipRect(M, A, q, eaves, { mat: TILE, over: 0.6, pitch: 0.78, gable: i < 2, gableMat: 'white', maxTop: y0 + Math.max(h, 7) + (i < 2 ? 2.2 : 0.8) });
  });
  capHoles(M, 'darkConcrete', r, [], eaves - 0.05);
  // the front: the end of the nave facing north, with its cross, a lamp over the door and the bridge
  const nave = big[0]?.q;
  if (!nave) return;
  const alongU = nave[1] - nave[0] >= nave[3] - nave[2];
  const ends: [V2, V2][] = alongU
    ? [[A.P(nave[0] - 0.6, (nave[2] + nave[3]) / 2), [-A.ca, -A.sa]], [A.P(nave[1] + 0.6, (nave[2] + nave[3]) / 2), [A.ca, A.sa]]]
    : [[A.P((nave[0] + nave[1]) / 2, nave[2] - 0.6), [A.sa, -A.ca]], [A.P((nave[0] + nave[1]) / 2, nave[3] + 0.6), [-A.sa, A.ca]]];
  const [fp, fn] = ends.sort((a, b) => (b[1][0] * F.north[0] + b[1][1] * F.north[1]) - (a[1][0] * F.north[0] + a[1][1] * F.north[1]))[0];
  const [bp] = ends.find((x) => x[0] !== fp)!;
  const W = alongU ? nave[3] - nave[2] : nave[1] - nave[0];
  const crossY = eaves + (W / 2) * 0.78 * 0.55;
  M.G.box('black', fp[0] + fn[0] * 0.05, crossY, fp[1] + fn[1] * 0.05, ...rot(fn, 0.22, 1.7, 0.08));
  M.G.box('black', fp[0] + fn[0] * 0.05, crossY + 0.25, fp[1] + fn[1] * 0.05, ...rot(fn, 1.1, 0.22, 0.08));
  const door: V2 = [fp[0] + fn[0] * 0.06, fp[1] + fn[1] * 0.06];
  M.G.box(warm('darkGlass'), door[0], y0 + 1.6, door[1], ...rot(fn, 1.8, 3.0, 0.05));
  M.G.box('lamp', door[0] + fn[0] * 0.2, y0 + 3.5, door[1] + fn[1] * 0.2, 0.3, 0.3, 0.3);
  // the bridge across the facade at the first floor: a slab on ochre piers with a white balustrade
  const t: V2 = [fn[1], -fn[0]], bw = W + 6, bc: V2 = [fp[0] + fn[0] * 2.4, fp[1] + fn[1] * 2.4], yaw = Math.atan2(-t[1], t[0]);
  M.G.box('white', bc[0], y0 + 3.6, bc[1], bw, 0.35, 2.4, yaw);
  for (const s of [-1, 1]) for (const d of [-0.9, 0.9]) {
    const p: V2 = [bc[0] + t[0] * s * (bw / 2 - 0.4) + fn[0] * d, bc[1] + t[1] * s * (bw / 2 - 0.4) + fn[1] * d];
    M.G.box(OCHRE, p[0], y0 + 1.7, p[1], 0.45, 3.8, 0.45, yaw);
  }
  const re: Edge = edgeOf([bc[0] - t[0] * bw / 2 + fn[0] * 1.1, bc[1] - t[1] * bw / 2 + fn[1] * 1.1], [bc[0] + t[0] * bw / 2 + fn[0] * 1.1, bc[1] + t[1] * bw / 2 + fn[1] * 1.1], [bc[0] + fn[0] * 5, bc[1] + fn[1] * 5]);
  rail(M, re, 0.2, re.len - 0.2, y0 + 3.75, 0.95, { mat: 'white', step: 0.4, off: 0 });
  void bp;
}

const rot = (n: V2, w: number, h: number, d: number): [number, number, number, number] => [w, h, d, Math.atan2(n[0], n[1])];

// ================================================================================================== small structures

/** The Bell Tower: a white square shaft, an open arched belfry with its bell, a cornice and a tiled pyramid cap. */
function bellTower(C: Campus, p: V2, F: EN) {
  const M = C.M, g = M.g(p[0], p[1]), a = 1.5, yaw = -Math.atan2(F.east[1], F.east[0]);
  M.G.box('granite', p[0], g + 0.2, p[1], 2 * a + 1.2, 1.0, 2 * a + 1.2, yaw);
  M.G.box('white', p[0], g + 3.3, p[1], 2 * a, 5.2, 2 * a, yaw);
  M.G.box('white', p[0], g + 6.0, p[1], 2 * a + 0.3, 0.3, 2 * a + 0.3, yaw);
  // the belfry: corner piers round an open stage, the bell hanging in it
  for (const [e, n] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const q: V2 = [p[0] + F.east[0] * e * (a - 0.25) + F.north[0] * n * (a - 0.25), p[1] + F.east[1] * e * (a - 0.25) + F.north[1] * n * (a - 0.25)];
    M.G.box('white', q[0], g + 7.3, q[1], 0.5, 2.4, 0.5, yaw);
  }
  M.G.add('bronze', new THREE.CylinderGeometry(0.25, 0.55, 0.8, 10, 1, true).translate(p[0], g + 7.5, p[1]));
  M.G.box('white', p[0], g + 8.65, p[1], 2 * a + 0.5, 0.35, 2 * a + 0.5, yaw);
  pyramid(M, p, 4, -yaw + Math.PI / 4, (a + 0.45) * Math.SQRT2, g + 8.8, g + 10.6, TILE, 'white');
  M.G.post('gold', p[0], p[1], g + 10.6, g + 11.4, 0.05, 0.02, 4);
}

/** An elevated water tank: six concrete columns with ring beams, the cylindrical tank and its domed lid. */
function waterTower(C: Campus, r: V2[], h: number) {
  const M = C.M, c = centreOf(r), g = M.g(c[0], c[1]);
  const R = Math.max(2.5, Math.min(5.5, Math.sqrt(ringArea(r) / Math.PI))), yT = g + h - 3.6;
  for (let k = 0; k < 6; k++) {
    const t = (k / 6) * Math.PI * 2;
    M.G.post('concrete', c[0] + Math.cos(t) * R * 0.78, c[1] + Math.sin(t) * R * 0.78, g - 0.5, yT, 0.28, 0.28, 6);
  }
  for (const y of [g + (yT - g) * 0.5, yT - 0.2]) M.G.post('concrete', c[0], c[1], y - 0.2, y + 0.2, R * 0.82, R * 0.82, 12, true);
  M.G.post('concrete', c[0], c[1], yT, yT + 3.0, R, R, 16);
  M.G.post('darkConcrete', c[0], c[1], yT + 1.4, yT + 1.6, R + 0.05, R + 0.05, 16, true);
  dome(M, 'concrete', c, yT + 3.0, R, 0.7, 'round', 16, 3);
}

/** The indoor sports hall (2015): cream walls with a band of high windows, a shallow pitched metal roof. */
function sportsHall(C: Campus, r: V2[], h: number) {
  const M = C.M, st = seat(M, r), y0 = st.y, eaves = y0 + Math.max(6, h - 4.5);
  M.G.walls(CREAM, r, st.lo - 1.5, eaves);
  for (const e of ringEdges(r, 6)) {
    M.wallQuad(warm('darkGlass'), e, 1.2, e.len - 1.2, eaves - 3.2, eaves - 1.6, 0.05);
    M.wallBox('white', e, 0, e.len, eaves - 0.4, eaves, 0.3);
  }
  const { A, rects } = wings(r);
  for (const q of rects.slice(0, 2)) hipRect(M, A, q, eaves, { mat: 'offwhite', over: 0.8, pitch: 0.32, gable: true, gableMat: CREAM, maxTop: y0 + h, fascia: 'steel' });
}

/** The C.A. Abraham Pavilion: a two-storey pavilion with a deep cantilevered roof and a terrace facing the grounds. */
function pavilion(C: Campus, r: V2[], h: number, ground: V2) {
  const M = C.M;
  const res = oldBlock(C, r, { wall: 'white', trim: 'paintMaroon', floors: 2, top: h, roof: 'flat', parapet: 0.3, win: 'tall', bay: 2.6, lit: 0.3, cornice: false });
  const e = ringEdges(r, 4).sort((a, b) => {
    const da = (ground[0] - (a.a[0] + a.b[0]) / 2) * a.n[0] + (ground[1] - (a.a[1] + a.b[1]) / 2) * a.n[1];
    const db = (ground[0] - (b.a[0] + b.b[0]) / 2) * b.n[0] + (ground[1] - (b.a[1] + b.b[1]) / 2) * b.n[1];
    return db / b.len ** 0.2 - da / a.len ** 0.2;
  })[0];
  if (!e) return;
  M.wallBox('white', e, -1, e.len + 1, res.eaves + 0.3, res.eaves + 0.75, 4.2);
  M.wallBox('paintMaroon', e, -1, e.len + 1, res.eaves + 0.3, res.eaves + 0.5, 4.25);
  piers(M, e, 0, e.len, res.y0, res.eaves + 0.3, { bay: 4.5, w: 0.3, mat: 'steel', off: 3.8 });
  // three tiers of seats stepping down to the ground in front
  for (let k = 0; k < 3; k++) M.wallBox('concrete', e, 0, e.len, res.y0 - 0.5, res.y0 + 0.45 * (3 - k), 1.2 * (k + 1) + 0.5);
}

// ================================================================================================== gates

/**
 * The main gate on the Velachery to Tambaram road, as photographed: rubble granite wing walls with red copings, the
 * English panel (MADRAS CHRISTIAN COLLEGE, FOUNDED 1837, the crest in gold on black) on the left and the Tamil panel on
 * the right seen from the road, square rubble piers with red caps and lamps, black iron gates across the drive and a
 * wicket gate, red and grey paving before it.
 */
function mainGate(C: Campus, group: THREE.Group, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]);
  const t: V2 = [n[1], -n[0]], yaw = Math.atan2(n[0], n[1]);
  const Q = (s: number, d = 0): V2 => [p[0] + t[0] * s + n[0] * d, p[1] + t[1] * s + n[1] * d];
  const span = 7.5;
  // piers: either side of the drive and beyond the wicket gate
  const pier = (s: number, hh: number) => {
    const q = Q(s);
    M.G.box('granite', q[0], g + hh / 2 - 0.3, q[1], 1.4, hh + 0.6, 1.4, yaw);
    M.G.box('red', q[0], g + hh + 0.12, q[1], 1.6, 0.25, 1.6, yaw);
    M.G.post('darkSteel', q[0], q[1], g + hh + 0.25, g + hh + 0.55, 0.12, 0.12, 6);
    M.G.box('lamp', q[0], g + hh + 0.85, q[1], 0.45, 0.6, 0.45, yaw);
    M.G.box('black', q[0], g + hh + 1.2, q[1], 0.6, 0.12, 0.6, yaw);
  };
  for (const s of [-span / 2 - 0.7, span / 2 + 0.7]) pier(s, 4.2);
  pier(span / 2 + 3.6, 3.4);
  // the iron gates, standing open inwards, and the wicket gate
  for (const s of [-1, 1]) {
    const a = Q(s * span / 2), b: V2 = [a[0] - n[0] * 3.2 - t[0] * s * 0.6, a[1] - n[1] * 3.2 - t[1] * s * 0.6];
    M.G.beam('black', [a[0], g + 2.4, a[1]], [b[0], g + 2.4, b[1]], 0.08, 0.12);
    M.G.beam('black', [a[0], g + 0.15, a[1]], [b[0], g + 0.15, b[1]], 0.08, 0.12);
    const k = 9;
    for (let i = 0; i <= k; i++) { const q: V2 = [a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]; M.G.post('black', q[0], q[1], g + 0.1, g + 2.55 + (i % 2) * 0.15, 0.03, 0.03, 4); }
  }
  {
    const a = Q(span / 2 + 1.4), b = Q(span / 2 + 2.9), y1 = g + 2.2;
    M.G.quad('black', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]], true);
  }
  // the wing walls with their name panels
  const wing = (s0: number, s1: number, hh: number) => {
    const a = Q(s0, -0.6), b = Q(s1, -0.6), e = edgeOf(a, b, Q((s0 + s1) / 2, 5));
    const L = e.len, m = at(e, L / 2, -0.45);
    M.G.box('granite', m[0], g + hh / 2 - 0.4, m[1], L, hh + 0.8, 0.9, yaw);
    M.G.box('red', m[0], g + hh + 0.1, m[1], L + 0.2, 0.2, 1.05, yaw);
    // a planted bed in front of the wall, raised in a red-edged kerb
    const bedc = at(e, L / 2, 1.2);
    M.G.box('red', bedc[0], g + 0.25, bedc[1], L - 0.6, 0.5, 1.6, yaw);
    M.G.box('green', bedc[0], g + 0.6, bedc[1], L - 0.9, 0.35, 1.3, yaw);
    return { e, m };
  };
  const left = wing(-span / 2 - 1.4, -span / 2 - 9.4, 2.7), right = wing(span / 2 + 4.3, span / 2 + 10.5, 2.4);
  const panel = (w: { e: Edge; m: V2 }, pw: number, ph: number, y: number) => {
    const c: V2 = [w.m[0] + n[0] * 0.48, w.m[1] + n[1] * 0.48];
    M.G.box('black', c[0], g + y, c[1], pw, ph, 0.08, yaw);
    return c;
  };
  const lc = panel(left, 5.6, 1.8, 1.55), rc = panel(right, 3.6, 1.2, 1.4);
  const crest = new THREE.CircleGeometry(0.42, 14);
  M.G.add('gold', crest, wallBasis(n, lc[0] - t[0] * 2.05 + n[0] * 0.05, g + 1.6, lc[1] - t[1] * 2.05 + n[1] * 0.05));
  M.G.add('gold', crest, wallBasis(n, rc[0] - t[0] * 1.3 + n[0] * 0.05, g + 1.4, rc[1] - t[1] * 1.3 + n[1] * 0.05));
  crest.dispose();
  const gold = '#d8b45a', serif = '"Times New Roman", Georgia, serif';
  const at2 = (c: V2, dx: number): V2 => [c[0] + t[0] * dx + n[0] * 0.05, c[1] + t[1] * dx + n[1] * 0.05];
  label(C, group, 'MADRAS', at2(lc, 0.55), g + 2.1, n, { h: 0.4, color: gold, maxW: 3.6, glow: 0.45, font: serif, off: 0.01 });
  label(C, group, 'CHRISTIAN', at2(lc, 0.55), g + 1.68, n, { h: 0.4, color: gold, maxW: 3.6, glow: 0.45, font: serif, off: 0.01 });
  label(C, group, 'COLLEGE', at2(lc, 0.55), g + 1.26, n, { h: 0.4, color: gold, maxW: 3.6, glow: 0.45, font: serif, off: 0.01 });
  label(C, group, 'FOUNDED 1837', at2(lc, 0.55), g + 0.88, n, { h: 0.2, color: gold, maxW: 2.4, glow: 0.4, font: serif, off: 0.01, weight: 'normal' });
  label(C, group, 'சென்னை கிறித்துவக்', at2(rc, 0.45), g + 1.6, n, { h: 0.3, color: gold, maxW: 2.4, glow: 0.45, off: 0.01 });
  label(C, group, 'கல்லூரி', at2(rc, 0.45), g + 1.22, n, { h: 0.3, color: gold, maxW: 2.4, glow: 0.45, off: 0.01 });
  // the paving before the gate: grey with red bands, raised a little
  const pv = Q(0, 4.5);
  M.G.box('concrete', pv[0], g + 0.06, pv[1], span + 6, 0.12, 8.5, yaw);
  for (let k = -5; k <= 5; k++) { const q: V2 = [pv[0] + t[0] * k * 1.3, pv[1] + t[1] * k * 1.3]; M.G.box('brick', q[0], g + 0.13, q[1], 0.6, 0.03, 8.3, yaw); }
}

/** A side gate: two rubble piers with red caps and a black iron gate. */
function sideGate(C: Campus, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = Math.atan2(n[0], n[1]), span = 6;
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (span / 2 + 0.6), p[1] + t[1] * s * (span / 2 + 0.6)];
    M.G.box('granite', q[0], g + 1.5, q[1], 1.1, 3.6, 1.1, yaw);
    M.G.box('red', q[0], g + 3.4, q[1], 1.3, 0.2, 1.3, yaw);
    M.G.box('lamp', q[0], g + 3.75, q[1], 0.35, 0.5, 0.35, yaw);
  }
  const a: V2 = [p[0] - t[0] * span / 2, p[1] - t[1] * span / 2], b: V2 = [p[0] + t[0] * span / 2, p[1] + t[1] * span / 2];
  const v: V3 = [n[0], 0, n[1]];
  M.G.quad('black', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.2, b[1]], [a[0], g + 2.2, a[1]], v, true);
}

export { type V2, type V3 };
