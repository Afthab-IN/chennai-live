// Madras Medical College, Park Town: founded in 1835, beside the Rajiv Gandhi Government General Hospital (its own
// landmark, w27618339, whose buildings are not built here). OSM maps the college as a relation r12135513 of two parts:
// the western part, between the Cooum and the suburban platforms at Central, is the site of the old Central Prison,
// where the college's multi-storeyed blocks and hostels now stand; the eastern part, beyond the hospital by the Sir T.
// Muthuswami Iyer bridge, holds the old Anatomy Block of 1897, the "Red Fort", a Grade I heritage building, empty since
// its departments moved out (2024).
//
// MAPPED (read from the record at build time): both parts of the site (lm.parts; no terrain grid, so every part stands
// on the terrain heights its features carry); the Red Fort w27618328 (14.7 m in the 2.5D), Google's place pin for
// "Anatomy Block (Red Fort)" (plus code 37JH+6R4) falling inside it; the older blocks w27618325, w27618323 and w27618324;
// the seven-storey block r4658542 round its court (OSM: 7 levels, 2.5D 35.6 m) and the men's and women's hostels
// r12822000 and r12822001 (7 levels); every other OSM building and satellite footprint whose centre lies in either
// part, at its measured height. The satellite footprint oebe4b0c4 lies inside the hospital's site and is left to it.
// FROM PHOTOGRAPHS (V. Sriram, "An Anatomy Block Mystery at Madras Medical College", July 2024): the Red Fort is two
// tall storeys of red brick with cream dressings, big round-arched windows with fanlights on the first floor and
// arcaded openings below, square corner towers rising above a crenellated roofline under deep dark cornices, with tiny
// domes on pinnacles at their corners.
// ILLUSTRATED: the Red Fort's bay rhythm and tower heights (from the photograph and the 2.5D height), the facades and
// colours of the newer blocks and hostels (white with the college's red accents), and the compound wall.
// Sources: Wikipedia "Heritage structures in Chennai" (Red Fort building at the Madras Medical College, 1897, Park
// Town); sriramv.com (2024, the crenellations and corner domes, the empty building, the 2016 museum plan); Medical
// NEETPG (the planned museum); OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, ringArea, ringEdges, seat, suppressed, warm } from './_campus';
import { lean } from './_southit';
import { boundary, courtLean, dome, groundKit } from './_univ';
import { oldBlock } from './_colleges';
import { inside } from './_airport';

const ID = { RED_FORT: 'w27618328', OLD1: 'w27618325', OLD2: 'w27618324', OLD3: 'w27618323', ACAD: 'r4658542', MEN: 'r12822000', WOMEN: 'r12822001' };
/** inside the Rajiv Gandhi Government General Hospital's site (w27618339): its model builds it */
const OTHER_SITES = new Set(['oebe4b0c4-bdb2-4a']);
const RED: MKey = 'roofRed', CREAM: MKey = 'cream';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1835);
  const M = C.M;
  const parts = (lm.parts && lm.parts.length ? lm.parts : [lm.ring ?? []]).map((p) => kit.lineLocal(lm, p)).filter((r) => r.length >= 3);
  const notes: string[] = [];
  const feat = (id: string) => kit.feature(lm, id);
  const ringOf = (id: string) => { const f = feat(id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const done = new Set<string>(OTHER_SITES);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && parts.some((p) => suppressed(p, f.ring!)));
  const osmRings = blds.filter((f) => f.k === 'building').map((f) => f.ring!);

  // ================================================================ the Red Fort
  const fort = ringOf(ID.RED_FORT);
  if (fort) { done.add(ID.RED_FORT); redFort(C, fort, hOf(feat(ID.RED_FORT)!, 14.7)); } else notes.push('Red Fort w27618328 not in the record.');

  // ================================================================ the older blocks beside it
  for (const id of [ID.OLD1, ID.OLD2, ID.OLD3]) {
    const f = feat(id);
    if (!f?.ring) continue;
    done.add(id);
    const h = hOf(f, 12);
    oldBlock(C, f.ring, { wall: id === ID.OLD1 ? RED : CREAM, trim: id === ID.OLD1 ? CREAM : 'white', floors: Math.max(2, Math.round((h - 1.5) / 4.4)), top: h, roof: 'flat',
      parapet: 1.0, win: id === ID.OLD1 ? 'arch' : 'rect', bay: 3.4, lit: 0.3, holes: f.holes ?? [] });
  }

  // ================================================================ the seven-storey block and the hostels
  for (const id of [ID.ACAD, ID.MEN, ID.WOMEN]) {
    const f = feat(id);
    if (!f?.ring) continue;
    done.add(id);
    tallBlock(C, f.ring, f.holes ?? [], hOf(f, 33), id === ID.ACAD ? 'office' : 'home');
  }

  // ================================================================ every other building
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    const r = f.ring!, c = centreOf(r), h = hOf(f, 6), A = ringArea(r), k = hash(f.id);
    if (f.k === 'footprint' && osmRings.some((o) => inside(c, o))) continue;
    n++;
    if (h > 15) {
      // wings and stair towers of the tall blocks the satellite maps apart from OSM's outlines
      lean(C, r, h, { wall: 'offwhite', roof: 'concrete', glass: 'darkGlass', floor: 3.6, band: 0.45, mode: 'office', share: 0.45, minEdge: 4, coping: 'red' });
      continue;
    }
    if (A < 60 || h < 3.5) { lean(C, r, Math.max(2.8, h), { wall: pick<MKey>(['offwhite', 'cream', 'stone'], k), roof: pick<MKey>(['concrete', 'roofBlue', 'darkConcrete'], k >> 2), coping: null, mode: 'none' }); continue; }
    lean(C, r, h, { wall: pick<MKey>(['offwhite', CREAM, 'white'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.4, band: 0.42, mode: 'office', share: 0.35, minEdge: 5, coping: 'white' });
  }

  // ================================================================ compound walls round both parts
  for (const p of parts) boundary(M, p, 2.2, { mat: 'offwhite', cop: 'red', closed: true, step: 25 });

  C.build(group);
  notes.unshift(`Madras Medical College: the Red Fort (the 1897 Anatomy Block) with its corner towers, crenellations and corner domes, `
    + `shown empty as it stands; the older blocks beside it; the seven-storey block and the two hostels on the old Central Prison site; and `
    + `${n} other buildings in both parts of the site at their 2.5D or OSM heights. The General Hospital is its own landmark. Facades, `
    + `tower heights and colours are illustrated from photographs.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];

// ================================================================================================== the Red Fort

/**
 * The Red Fort (1897): two tall storeys in red brick with cream dressings; round-arched first-floor windows with
 * fanlights, arched openings below, a cream string course and plinth; a crenellated parapet; square towers at the
 * corners rising above it under deep dark cornices, crenellated, with a pinnacle and a tiny dome at each corner. The
 * building is empty, so its windows stay dark at night.
 */
function redFort(C: Campus, r: V2[], h: number) {
  const M = C.M;
  const fh = Math.max(4.6, (h - 3.6) / 2);
  const res = oldBlock(C, r, { wall: RED, trim: CREAM, plinthMat: CREAM, floors: 2, fh, plinth: 0.9, roof: 'flat', parapet: 1.3, parapetMat: CREAM,
    win: 'arch', bay: 3.8, ww: 1.9, wh: fh - 1.5, lit: 0, glass: 'darkGlass', frames: true });
  const y0 = res.y0, top = res.top;
  // crenellations along the parapet
  const merlon = M.unit('box', CREAM);
  for (const e of ringEdges(r, 2)) {
    const n = Math.max(1, Math.floor(e.len / 1.25));
    for (let k = 0; k < n; k++) { const p = at(e, ((k + 0.5) * e.len) / n, -0.18); M.put(merlon, p[0], top, p[1], -Math.atan2(e.t[1], e.t[0]), 0.62, 0.62, 0.36); }
  }
  // the corner towers
  const A = axes(r), T = Math.min(7, Math.max(4.5, (A.v1 - A.v0) * 0.24)), yT = top + 2.6;
  for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const u = su < 0 ? A.u0 + T / 2 - 0.6 : A.u1 - T / 2 + 0.6, v = sv < 0 ? A.v0 + T / 2 - 0.6 : A.v1 - T / 2 + 0.6;
    const c = A.P(u, v), yaw = -A.ang;
    M.G.box(RED, c[0], (y0 - 1.5 + yT) / 2, c[1], T, yT - y0 + 1.5, T, yaw);
    // the deep dark cornice and the crenellated top
    M.G.box('darkConcrete', c[0], yT - 0.35, c[1], T + 1.3, 0.5, T + 1.3, yaw);
    M.G.box(RED, c[0], yT + 0.35, c[1], T + 0.4, 0.9, T + 0.4, yaw);
    const sq: V2[] = [A.P(u - T / 2 - 0.2, v - T / 2 - 0.2), A.P(u + T / 2 + 0.2, v - T / 2 - 0.2), A.P(u + T / 2 + 0.2, v + T / 2 + 0.2), A.P(u - T / 2 - 0.2, v + T / 2 + 0.2)];
    for (const e of ringEdges(sq, 1)) {
      const k = Math.max(2, Math.floor(e.len / 1.2));
      for (let i = 0; i < k; i++) { const p = at(e, ((i + 0.5) * e.len) / k, -0.15); M.put(merlon, p[0], yT + 0.8, p[1], -Math.atan2(e.t[1], e.t[0]), 0.55, 0.55, 0.3); }
      // a tall arched window on each face of the tower, its upper part above the parapet
      M.wallQuad(CREAM, e, e.len / 2 - 0.95, e.len / 2 + 0.95, top - 1.0, top + 1.6, 0.05);
      M.wallQuad('darkGlass', e, e.len / 2 - 0.7, e.len / 2 + 0.7, top - 0.8, top + 1.3, 0.07);
    }
    // pinnacles with tiny domes at the tower's corners
    for (const p of sq) {
      M.G.post(CREAM, p[0], p[1], yT + 0.8, yT + 2.3, 0.22, 0.2, 8);
      dome(M, CREAM, p, yT + 2.3, 0.32, 0.55, 'bulb', 8, 3);
      M.G.post(CREAM, p[0], p[1], yT + 2.8, yT + 3.2, 0.04, 0.02, 4);
    }
  }
  // the middle of each long front: a raised parapet with a cream pediment edge
  for (const e of ringEdges(r, 30)) {
    const m = e.len / 2;
    M.wallBox(RED, e, m - 5, m + 5, top - 0.2, top + 1.6, 0.3);
    M.wallBox(CREAM, e, m - 5.3, m + 5.3, top + 1.6, top + 1.85, 0.5);
    M.wallQuad(CREAM, e, m - 1.4, m + 1.4, top + 0.1, top + 1.3, 0.34);
  }
}

// ================================================================================================== the tall blocks

/** A seven-storey block round its court: white walls, window bands with red sunshades at each floor, a red coping. */
function tallBlock(C: Campus, r: V2[], holes: V2[][], h: number, mode: 'office' | 'home') {
  const M = C.M;
  const res = courtLean(C, r, holes.filter((q) => q.length >= 3), h, { wall: 'offwhite', roof: 'concrete', glass: 'darkGlass', floor: 3.4, band: 0.5, mode, share: mode === 'home' ? 0.6 : 0.45, coping: 'red' });
  const shade = M.unit('bar', 'red');
  const faces: Edge[] = ringEdges(r, 8);
  for (const e of faces) {
    for (let y = res.y0 + 3.4; y < res.top - 1.5; y += 3.4) {
      const p = at(e, e.len / 2, 0.05);
      M.onWall(shade, p[0], y + 0.1, p[1], e.n, e.len - 1.2, 0.16, 0.7);
    }
  }
  // the stair and lift cores above the roof
  const c = centreOf(r), st = seat(M, r);
  void st;
  M.G.box('offwhite', c[0], res.top + 1.6, c[1], 6, 3.2, 5, -axes(r).ang);
  M.G.box('red', c[0], res.top + 3.3, c[1], 6.3, 0.25, 5.3, -axes(r).ang);
  void warm;
}

export { type V2, type V3 };
