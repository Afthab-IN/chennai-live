// College of Engineering, Guindy (CEG), the main campus of Anna University, on Sardar Patel Road: the college began as
// the School of Survey in 1794 and moved here, "amidst lush thickets", in 1920 (about 223 acres today). Its red main
// building, with white dressings and its domed clock tower over the entrance, is on Chennai's list of heritage buildings;
// "Brick Red" is the college colour, and the campus keeps it on most of its blocks.
//
// MAPPED (read from the record at build time): the site w24831558; the main building r2451721 ("College of Engineering",
// 9.7 m in the 2.5D) and its courtyard (OSM inner ring); the Vivekananda Auditorium w151679750, the University Library
// w151677123, the VC office w152173693, the Examination Center w151677122, the hostels and department blocks, and every
// other OSM building and satellite footprint whose centre lies in the site, at its measured height (Google 2.5D, 2023,
// or OSM levels); the Anna statue n1645214331 on the avenue and the Thiruvalluvar statue n1962285673. Every part
// stands on the record's 20 m terrain grid (kit.groundAt: the campus falls about 6 m to the Adyar); a record without a
// grid falls back to the terrain heights its features carry (_univ groundKit).
// TRACED (placed from the mapped outline and OSM roads): the clock tower and porch on the protrusion of the main
// building's south front facing the statue and the avenue; the main gate where the avenue's two carriageways cross the
// boundary to Sardar Patel Road; gaps in the compound wall where mapped roads cross it (offsets from the Anna statue).
// FROM PHOTOGRAPHS (press and campus photographs of the main building, the gate monument and the auditorium): the main
// building in bright red with white quoins, bands and cornice, round-arched windows in white surrounds, red and white
// striped voussoirs on the entrance arch and the front arcade; the projecting entrance bay with the big striped arch, a
// loggia of three arches with a balustrade, COLLEGE OF ENGINEERING GUINDY in white letters above it, the narrower clock
// stage with a round dial, a deep white cornice and a white dome on a short drum; the gate monument a tall maroon slab
// with a cream panel lettered in Tamil and English (அண்ணா பல்கலைக்கழகம், ANNA UNIVERSITY) and the emblem; the
// Vivekananda Auditorium red with a white grid of sunbreakers across its front, a cantilevered white canopy and its
// name in Tamil and English along the top.
// ILLUSTRATED: tower heights (from photo proportions; no published figure found: about 23 m to the dome), the tiled
// pitched roofs over the main building's ranges (seen from above), the auditorium's roof and the library's porch, every
// other facade and colour (red with white bands for the academic blocks, cream for hostels), the statues' forms and the
// compound wall.
// Sources: Wikipedia "College of Engineering, Guindy" (1794, 1920, 223 acres, "Brick Red"); Wikipedia "Heritage
// structures in Chennai" (the CEG main building); Madras Musings / madrasmagazine "The notable history of the Red
// Building" (architect W. A. James, Mughal and Dravidian styles); AACEG "CEG History" (the clock tower listed as heritage);
// New Indian Express, 28 December 2024 (the gate monument); OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, inset, ringArea, ringEdges, seat, solar, suppressed,
} from './_campus';
import { capHoles, crossings, plant, sign, wallsIn } from './_modern';
import { lean } from './_southit';
import { Parts } from './_towers';
import { statue } from './_saracenic';
import { arches, board, boundary, clockFaces, courtLean, dome, enFrame, groundKit, hipRoof, label, quoins, rail, wallBasis } from './_univ';
import { inside } from './_airport';

const ID = {
  MAIN: 'r2451721', VIVEK: 'w151679750', LIB: 'w151677123', VC: 'w152173693', EXAM: 'w151677122',
  ANNA: 'n1645214331', VALLUVAR: 'n1962285673',
};
/** satellite footprints that are not buildings (checked against Esri imagery): o24854525 lies on the gate drive, on the
 * mapped road w151676370, over a bare path between trees */
const NOT_BUILDINGS = ['o24854525'];
const RED: MKey = 'red@0.32', WHITE: MKey = 'white@0.4';
const HOSTEL = /hostel|block \d|Malligai|GANGAI|Thamarai|kaveri|Lavendar|Flora|mess/i;
/** where mapped roads cross the boundary, [east, north] from the Anna statue, and the gap radius */
const ROAD_GAPS: [number, number, number][] = [
  [-23.6, -255.0, 7], [-53.8, -249.1, 7], [311.4, 866.6, 8], [225.8, -154.3, 6], [-419.5, -14.2, 6], [-430.3, -58.3, 6],
  [-317.8, -17.4, 6], [-307.1, -19.8, 6], [-237.2, -104.2, 6], [484.5, 11.4, 6], [541.6, 99.3, 6], [541.7, 209.2, 6],
  [-58.5, 571.4, 6], [-52.5, 573.7, 6], [300.2, 840.5, 6]];
/** the two carriageways of the main gate, from the statue */
const GATE: [number, number][] = [[-23.6, -255.0], [-53.8, -249.1]];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  // the record's terrain grid where it has one (it does since the 12 Nov 2026 rebuild), else the features' heights
  const kit = lm.grid ? kit0 : groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1794);
  const M = C.M;
  const P = new Parts(kit);
  const F = enFrame(kit, lm);
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const feat = (id: string) => kit.feature(lm, id);
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const parks = kit.features(lm, 'park').filter((f) => f.ring && f.ring.length >= 3).map((f) => f.ring!);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!))
    .filter((f) => f.k !== 'footprint' || !parks.some((pk) => inside(centreOf(f.ring!), pk)))
    .filter((f) => !NOT_BUILDINGS.some((id) => f.id.startsWith(id)));
  const annaF = feat(ID.ANNA);
  const anna = annaF?.pt ?? null;

  // ================================================================ the main building and its clock tower
  const main = feat(ID.MAIN);
  if (main?.ring) {
    done.add(ID.MAIN);
    mainBuilding(C, group, main.ring, main.holes ?? [], anna);
  } else notes.push('Main building r2451721 not in the record.');

  // ================================================================ Vivekananda Auditorium, the library, the offices
  const viv = feat(ID.VIVEK);
  if (viv?.ring) {
    done.add(ID.VIVEK);
    // the porch: the small satellite footprints standing against the front (east) face are its entrance porch (Esri
    // imagery shows a roof there, not a building), built open on posts at their measured heights; the largest one stands
    // for the pair where two overlap
    const front = ringEdges(viv.ring, 10).sort((a, b) => (b.n[0] * F.east[0] + b.n[1] * F.east[1]) - (a.n[0] * F.east[0] + a.n[1] * F.east[1]))[0];
    const porch = front ? blds.filter((f) => f.k === 'footprint' && ringArea(f.ring!) < 150 && (() => {
      const c = centreOf(f.ring!), d = (c[0] - front.a[0]) * front.n[0] + (c[1] - front.a[1]) * front.n[1];
      const u = (c[0] - front.a[0]) * front.t[0] + (c[1] - front.a[1]) * front.t[1];
      return d > 0 && d < 12 && u > -2 && u < front.len + 2;
    })()).sort((a, b) => ringArea(b.ring!) - ringArea(a.ring!)) : [];
    const kept: LocalFeature[] = [];
    for (const f of porch) {
      done.add(f.id);
      const c = centreOf(f.ring!);
      if (kept.some((k) => Math.hypot(centreOf(k.ring!)[0] - c[0], centreOf(k.ring!)[1] - c[1]) < 6)) continue;
      kept.push(f);
    }
    auditorium(C, group, viv.ring, hOf(viv, 8.5), F, kept.map((f) => ({ ring: f.ring!, h: hOf(f, 7) })));
  }
  const lib = feat(ID.LIB);
  if (lib?.ring) { done.add(ID.LIB); redBlock(C, lib.ring, Math.max(hOf(lib, 7.5), 8.5), { storeys: 2, porch: main?.ring ? centreOf(main.ring) : null }); }
  for (const id of [ID.VC, ID.EXAM]) {
    const f = feat(id);
    if (f?.ring) { done.add(id); redBlock(C, f.ring, Math.max(hOf(f, 8), 7.5), { storeys: 2, porch: anna }); }
  }

  // ================================================================ statues
  if (anna) statue(P, anna[0], anna[1], M.g(anna[0], anna[1]) + 0.3, Math.atan2(F.dir(0, -1)[0], F.dir(0, -1)[1]), { base: 1.6, die: 2.6, fig: 3.2, stone: 'granite', body: 'bronze', pose: 'raised' });
  const val = feat(ID.VALLUVAR)?.pt;
  if (val) statue(P, val[0], val[1], M.g(val[0], val[1]) + 0.3, Math.atan2(F.dir(0, -1)[0], F.dir(0, -1)[1]), { base: 1.4, die: 2.0, fig: 2.8, stone: 'granite', body: 'stone', pose: 'plain' });
  // the oval lawn round the Anna statue: a low kerb and hedge (the lawn is the tiles' park)
  if (anna) {
    const g = M.g(anna[0], anna[1]);
    M.G.post('concrete', anna[0], anna[1], g - 0.3, g + 0.25, 4.2, 4.2, 20, true);
    M.G.post('green', anna[0], anna[1], g, g + 0.9, 3.9, 3.9, 20, true);
  }

  // ================================================================ the main gate on Sardar Patel Road
  if (anna) mainGate(C, group, F, GATE.map(([e, n]) => F.off(anna, e, n)), anna);

  // ================================================================ the compound wall
  if (anna) {
    const gaps = ROAD_GAPS.map(([e, n, r]) => [F.off(anna, e, n), r] as [V2, number]);
    boundary(M, site, 2.1, { mat: 'red', cop: 'white', closed: true, step: 30, gaps });
  }

  // ================================================================ every other building
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    plainBuilding(C, f, hOf(f, 6));
    n++;
  }

  C.build(group);
  P.build(group);
  notes.unshift(`College of Engineering, Guindy: the red main building round its courtyard with the domed clock tower over the `
    + `entrance, the Vivekananda Auditorium, the University Library, the offices and ${n} other buildings on their mapped footprints `
    + `at their 2.5D or OSM heights on the record's terrain grid; the Anna and Thiruvalluvar statues on their mapped `
    + `points; the gate monument and the tower are placed from the outline and the roads; facades, roofs and the tower's height `
    + `are illustrated from photographs.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== utilities

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];

/** Is a ring simple (no two non-adjacent edges cross)? */
function simple(r: V2[]): boolean {
  const n = r.length;
  const cross = (a: V2, b: V2, c: V2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const a = r[i], b = r[(i + 1) % n], c = r[j], d = r[(j + 1) % n];
    if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) return false;
  }
  return true;
}
const flip = (e: Edge): Edge => ({ ...e, n: [-e.n[0], -e.n[1]] });

/** The campus's own style for its plain buildings: red with white bands for the academic and office blocks, cream for the
 * hostels, metal sheds for the workshops, small huts as they are. */
function plainBuilding(C: Campus, f: LocalFeature, h: number) {
  const M = C.M, r = f.ring!, A = ringArea(r), nm = f.n ?? '', k = hash(f.id);
  const holes = (f.holes ?? []).filter((q) => q.length >= 3);
  const hostel = HOSTEL.test(nm);
  if (holes.length) {
    courtLean(C, r, holes, h, { wall: hostel ? 'cream' : RED, glass: 'darkGlass', floor: 3.4, mode: hostel ? 'home' : 'office', share: 0.5, coping: hostel ? 'steel' : 'white' });
    return;
  }
  if (hostel) {
    const res = lean(C, r, h, { wall: pick<MKey>(['cream', 'offwhite', 'cream'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.2, band: 0.44, mode: 'home', share: 0.55, minEdge: 5 });
    const c = centreOf(r);
    if (A > 200) M.put(M.unit('cyl', 'black'), c[0], res.top, c[1], 0, 1.6, 1.5, 1.6);
    return;
  }
  if (h < 7.5 && A > 450 && /workshop|lab|shed|central/i.test(nm)) {
    lean(C, r, h, { wall: RED, roof: pick<MKey>(['darkConcrete', 'steel', 'terracotta'], k), shedUnder: 7.5 });
    return;
  }
  if (A < 150 || h < 4.5) {
    const res = lean(C, r, Math.max(3, h), { wall: pick<MKey>(['offwhite', 'cream', 'red'], k), roof: 'concrete', coping: null, mode: 'none' });
    if (A > 40 && (k & 1)) hipRoof(M, r, res.top, 1.4, { over: 0.4 });
    return;
  }
  // academic and office blocks: red walls, white bands at each floor and at the top, dark windows; the older ones under
  // tiled hipped roofs (seen from above), the rest flat
  const tiled = (k % 3) !== 0 && h < 13;
  const res = lean(C, r, h, { wall: k % 5 === 0 ? 'cream' : RED, roof: 'concrete', glass: 'darkGlass', floor: 3.6, band: 0.42, share: 0.38, minEdge: 6, coping: tiled ? null : 'white' });
  const fl = 3.6;
  for (const e of ringEdges(r, 6)) for (let y = res.y0 + fl; y < res.top - 1; y += fl) M.wallQuad(WHITE, e, 0, e.len, y - 0.18, y + 0.05, 0.08);
  if (tiled && hipRoof(M, r, res.top, Math.min(3.2, 1.2 + Math.sqrt(A) * 0.06), { over: 0.7 })) return;
  if (A > 700 && (k & 3) === 0) solar(M, r, res.top + 0.05, { share: 0.45, margin: 2.5, mat: 'darkGlass' });
}

/** A two-storey block in the campus style: red walls, white bands and quoins, round-arched windows in white surrounds, a
 * flat roof behind a parapet, a white porch on the face towards `porch` and an optional name over it. */
function redBlock(C: Campus, r: V2[], h: number, o: { storeys: number; porch: V2 | null; name?: string }) {
  const M = C.M, st = seat(M, r), y0 = st.y, top = y0 + h;
  M.G.walls(RED, r, st.lo - 1.5, top);
  M.G.cap('concrete', inset(r, 0.3), top - 0.5, 1);
  wallsIn(M, 'red', inset(r, 0.3), top - 0.5, top);
  capHoles(M, 'white', r, [inset(r, 0.3)], top);
  const fl = (h - 1.0) / o.storeys;
  for (const e of ringEdges(r, 3)) {
    quoins(M, e, y0, top - 0.6, { mat: WHITE });
    M.wallQuad(WHITE, e, 0, e.len, top - 1.0, top - 0.55, 0.12);
    for (let s = 0; s < o.storeys; s++) {
      if (s) M.wallQuad(WHITE, e, 0, e.len, y0 + s * fl - 0.15, y0 + s * fl + 0.15, 0.1);
      arches(M, e, { bay: 3.6, y: y0 + s * fl + 0.9, w: 1.4, h: Math.min(2.6, fl - 1.4), frame: WHITE, fw: 0.22, lit: 0.35, u0: 1.2, u1: e.len - 1.2, seg: 3 });
    }
  }
  if (o.porch) {
    const front = ringEdges(r, 8).map((e) => ({ e, d: Math.hypot((e.a[0] + e.b[0]) / 2 - o.porch![0], (e.a[1] + e.b[1]) / 2 - o.porch![1]) })).sort((a, b) => a.d - b.d)[0]?.e;
    if (front) {
      const m = at(front, front.len / 2, 3.0), yaw = -Math.atan2(front.t[1], front.t[0]);
      M.G.box(WHITE, m[0], y0 + 4.0, m[1], 7.0, 0.45, 6.0, yaw);
      for (const s of [-1, 1]) for (const d of [5.6]) { const p = at(front, front.len / 2 + s * 3.0, d); M.G.post('white', p[0], p[1], y0 - 0.3, y0 + 3.8, 0.22, 0.22, 8); }
      if (o.name) sign(M, o.name, { at: at(front, front.len / 2, 6.05), y: y0 + 3.85, n: front.n, h: 0.32, mat: 'red@0.6', depth: 0.06, maxW: 6.4 });
    }
  }
  plant(M, inset(r, 2.5), top - 0.5, { density: 0.06, kinds: ['tank', 'ahu'] });
}

// ================================================================================================== the main building

/**
 * The main building (1920): two storeys in red round a courtyard, white quoins and string course, a deep white cornice
 * and a red parapet with a white coping, round-arched windows in white surrounds outside and arcaded verandas on both
 * floors round the court, tiled pitched roofs over the ranges behind the parapet; the entrance bay projecting from the
 * south front towards the avenue, with the striped entrance arch, a three-arch loggia and balustrade, the name in white
 * letters, the narrower clock stage with its dials, the white cornice, drum and dome.
 */
function mainBuilding(C: Campus, group: THREE.Group, outer: V2[], holes0: V2[][], anna: V2 | null) {
  const M = C.M, st = seat(M, outer), y0 = st.y;
  const holes = holes0.filter((r) => r.length >= 3 && ringArea(r) > 20);
  const F1 = 5.2, H = 10.0, eaves = H + 0.6, par = 1.0;
  const yH = y0 + H, yE = y0 + eaves, yP = yE + par;
  M.G.walls(RED, outer, st.lo - 1.5, yP);
  for (const h of holes) wallsIn(M, RED, h, st.lo - 1.5, yE);
  // the entrance bay: the edge nearest the statue (the porch front), and the tower behind it
  const es = ringEdges(outer, 0.5);
  let porchE: Edge | null = null;
  if (anna) porchE = es.map((e) => ({ e, d: Math.hypot((e.a[0] + e.b[0]) / 2 - anna[0], (e.a[1] + e.b[1]) / 2 - anna[1]) })).sort((a, b) => a.d - b.d)[0]?.e ?? null;
  // the porch front itself carries the entrance (see entranceTower): no plain windows there
  const inBay = (p: V2) => !!porchE && Math.abs((p[0] - porchE.a[0]) * porchE.n[0] + (p[1] - porchE.a[1]) * porchE.n[1]) < 1.0
    && Math.abs((p[0] - (porchE.a[0] + porchE.b[0]) / 2) * porchE.t[0] + (p[1] - (porchE.a[1] + porchE.b[1]) / 2) * porchE.t[1]) < porchE.len / 2 + 0.5;
  // outer faces: quoins, bands, windows (the front arcade striped)
  for (const e of es) {
    if (e.len < 1.5) continue;
    quoins(M, e, y0 - 0.2, yE - 0.2, { mat: WHITE, long: 1.0, short: 0.55, course: 0.6 });
    M.wallQuad(WHITE, e, 0, e.len, y0 - 1.5, y0 + 0.6, 0.06);                 // plinth
    M.wallQuad(WHITE, e, 0, e.len, y0 + F1 - 0.2, y0 + F1 + 0.15, 0.1);       // string course
    M.wallQuad(WHITE, e, 0, e.len, yH - 0.1, yE, 0.25);                       // cornice
    M.wallQuad(WHITE, e, 0, e.len, yP - 0.2, yP + 0.05, 0.08);                // coping
    if (e.len < 3.2) continue;
    const front = porchE && e.n[0] * porchE.n[0] + e.n[1] * porchE.n[1] > 0.9;
    const skip = (u: number) => inBay(at(e, u));
    arches(M, e, { bay: 3.8, y: y0 + 0.9, w: front ? 2.2 : 1.6, h: front ? 3.6 : 3.0, frame: WHITE, fw: 0.25, stripe: front ? [RED, WHITE] : undefined, vt: 0.4, vk: 9, lit: 0.3, u0: 1.4, u1: e.len - 1.4, skip, seg: 3 });
    arches(M, e, { bay: 3.8, y: y0 + F1 + 0.7, w: 1.5, h: 2.7, frame: WHITE, fw: 0.22, lit: 0.35, u0: 1.4, u1: e.len - 1.4, skip, seg: 3 });
  }
  // the court: arcaded verandas on both floors (dark), white bands
  for (const h of holes) for (const e0 of ringEdges(h, 2.5)) {
    const e = flip(e0);
    M.wallQuad(WHITE, e, 0, e.len, y0 + F1 - 0.2, y0 + F1 + 0.15, 0.08);
    M.wallQuad(WHITE, e, 0, e.len, yH - 0.1, yE, 0.2);
    arches(M, e, { bay: 3.2, y: y0 + 0.3, w: 2.4, h: 4.0, dark: 'darkConcrete', lit: 0.25, frame: WHITE, fw: 0.2, u0: 0.8, u1: e.len - 0.8, seg: 3 });
    arches(M, e, { bay: 3.2, y: y0 + F1 + 0.35, w: 2.2, h: 3.5, dark: 'darkConcrete', lit: 0.3, u0: 0.8, u1: e.len - 0.8, seg: 3 });
  }
  // the roof: tiles rising from behind the parapet to a tiled terrace 2 m in (the court ring has too many notches for a
  // true ridge), the court walls carried up to it
  const yT = yP + 1.1, crown = inset(outer, 2.0);
  if (simple(crown)) {
    slope(M, 'terracotta', inset(outer, 0.35), crown, yP - 0.1, yT);
    capHoles(M, 'roofRed', crown, holes, yT);
    for (const h of holes) wallsIn(M, RED, h, yE, yT);
  } else {
    capHoles(M, 'terracotta', inset(outer, 0.3), holes, yP - 0.2);
  }
  wallsIn(M, 'red', inset(outer, 0.35), yE, yP);
  // the entrance bay and the clock tower
  if (porchE) entranceTower(C, group, porchE, outer, y0, eaves, par);
}

/** A tiled slope between an outer ring at y0 and an inner ring (same vertex count) at y1. */
function slope(M: Campus['M'], m: MKey, a: V2[], b: V2[], y0: number, y1: number) {
  if (a.length !== b.length) return;
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const nx = (a[i][0] + a[j][0] - b[i][0] - b[j][0]) / 2, nz = (a[i][1] + a[j][1] - b[i][1] - b[j][1]) / 2;
    M.G.quad(m, [a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], [nx, 2.5, nz]);
  }
}

/** The projecting entrance bay on the porch edge and the clock tower above it (see mainBuilding). */
function entranceTower(C: Campus, group: THREE.Group, e: Edge, outer: V2[], y0: number, eaves: number, par: number) {
  const M = C.M;
  const n = e.n, t = e.t, mid = at(e, e.len / 2);
  const P = (u: number, v: number): V2 => [mid[0] + t[0] * u - n[0] * v, mid[1] + t[1] * u - n[1] * v];
  const yaw = -Math.atan2(t[1], t[0]);
  // the protrusion's depth: walk back from the porch front until the outline is wider than 16 m (the main range)
  const local = outer.map((p): V2 => { const dx = p[0] - mid[0], dz = p[1] - mid[1]; return [dx * t[0] + dz * t[1], -(dx * n[0] + dz * n[1])]; });
  let D = 15;
  for (let v = 1; v < 40; v += 0.5) {
    const xs = crossings(local, 1, v);
    let w = 0;
    for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i] <= 0 && xs[i + 1] >= 0) w = xs[i + 1] - xs[i];
    if (w > 16) { D = v; break; }
  }
  const W = Math.max(5.5, e.len);
  const front: Edge = { a: P(-W / 2, 0), b: P(W / 2, 0), len: W, t, n, i: 0 };
  // the porch front rises a little above the ranges, quoins at its corners
  const yB = y0 + eaves + par + 0.8;
  M.wallBox(RED, front, -0.25, W + 0.25, y0 - 1.5, yB, 0.25);
  M.G.cap('concrete', [P(-W / 2, 0), P(W / 2, 0), P(W / 2, D), P(-W / 2, D)], yB, 1);
  quoins(M, front, y0 - 0.2, yB - 0.2, { mat: WHITE, long: 0.8, short: 0.45, course: 0.6 });
  // the entrance arch with striped voussoirs, steps before it
  arches(M, front, { bay: W, y: y0 + 0.2, w: Math.min(3.6, W - 1.6), h: 5.8, frame: WHITE, fw: 0.3, stripe: [RED, WHITE], vt: 0.6, vk: 11, dark: 'darkGlass', lit: 1, u0: 0, u1: W, seg: 5, off: 0.3 });
  for (let k = 0; k < 3; k++) M.G.box('granite', mid[0] + n[0] * (0.9 - k * 0.3), y0 - 0.15 + k * 0.18, mid[1] + n[1] * (0.9 - k * 0.3), W + 0.8 + k * 0.4, 0.3, 1.0, yaw);
  // the loggia: three round arches over a balustrade, under the cornice
  const lw = (W - 1.2) / 3;
  arches(M, front, { bay: lw, y: y0 + 6.4, w: lw - 0.45, h: 2.9, frame: WHITE, fw: 0.16, lit: 0.6, u0: 0.6, u1: W - 0.6, seg: 4, off: 0.32 });
  rail(M, front, 0.5, W - 0.5, y0 + 6.3, 0.95, { mat: WHITE, off: 0.95, step: 0.4 });
  M.wallBox(WHITE, front, -0.4, W + 0.4, y0 + 6.05, y0 + 6.3, 1.2);
  M.wallBox(WHITE, front, -0.4, W + 0.4, y0 + 9.85, y0 + 10.6, 0.6);
  // the name panel over the porch, white letters on red, white bands above and below
  const yN = y0 + eaves + 0.15;
  for (const yy of [yN - 0.15, yN + 1.3]) M.wallBox(WHITE, front, -0.3, W + 0.3, yy, yy + 0.18, 0.5);
  sign(M, 'COLLEGE OF ENGINEERING', { at: at(front, W / 2, 0.3), y: yN + 0.72, n, h: 0.3, mat: 'white@0.7', depth: 0.05, maxW: W - 0.5 });
  sign(M, 'GUINDY', { at: at(front, W / 2, 0.3), y: yN + 0.25, n, h: 0.3, mat: 'white@0.7', depth: 0.05, maxW: W - 0.5 });
  // the clock tower: a square shaft standing over the back of the protrusion, where it meets the main range (the white
  // dome is seen there from above), white corner pilasters, a dial on every face
  const vt = Math.max(3, D - 2.4), a = 2.9;
  const tc = P(0, vt);
  const yS0 = y0 + eaves + par, yS1 = yS0 + 7.2;
  const sq = [P(-a, vt - a), P(a, vt - a), P(a, vt + a), P(-a, vt + a)];
  M.G.walls(RED, sq, y0 + 2, yS1);
  for (const ed of ringEdges(sq, 1)) {
    M.wallBox(WHITE, ed, -0.15, 0.6, yS0, yS1, 0.22);
    M.wallBox(WHITE, ed, ed.len - 0.6, ed.len + 0.15, yS0, yS1, 0.22);
    M.wallBox(WHITE, ed, -0.25, ed.len + 0.25, yS0 + 0.8, yS0 + 1.15, 0.28);
    arches(M, ed, { bay: ed.len, y: yS0 + 1.5, w: 1.0, h: 2.1, frame: WHITE, fw: 0.16, lit: 0.5, u0: 0, u1: ed.len, seg: 3 });
  }
  clockFaces(M, tc, yS0 + 5.3, a + 0.05, 0.95, n);
  // the deep white cornice, the drum and the dome with its finial
  M.G.box(WHITE, tc[0], yS1 + 0.25, tc[1], 2 * a + 1.4, 0.5, 2 * a + 1.4, yaw);
  M.G.box(WHITE, tc[0], yS1 + 0.62, tc[1], 2 * a + 0.7, 0.25, 2 * a + 0.7, yaw);
  M.G.post(WHITE, tc[0], tc[1], yS1 + 0.74, yS1 + 1.8, 2.45, 2.45, 16);
  dome(M, WHITE, tc, yS1 + 1.8, 2.5, 2.6, 'round', 16, 5);
  M.G.post('gold', tc[0], tc[1], yS1 + 4.3, yS1 + 5.4, 0.08, 0.03, 6);
  const ball = new THREE.IcosahedronGeometry(0.2, 0).translate(tc[0], yS1 + 4.5, tc[1]);
  M.G.add('gold', ball); ball.dispose();
  // corner finials on the porch's parapet, lamps either side of the arch
  for (const p of [P(-W / 2, 0), P(W / 2, 0)]) M.G.post(WHITE, p[0] + n[0] * 0.25, p[1] + n[1] * 0.25, yB, yB + 0.9, 0.25, 0.12, 6);
  for (const s of [-1, 1]) { const p = at(front, W / 2 + s * (W / 2 - 0.5), 0.6); M.G.box('lamp', p[0], y0 + 3.2, p[1], 0.3, 0.6, 0.3, yaw); }
  void group;
}

// ================================================================================================== Vivekananda Auditorium

/** The Vivekananda Auditorium: red walls, a hipped roof over the hall, and on its front (the east face, towards the
 * road) a white grid of sunbreakers, a cantilevered white canopy and the name in Tamil and English along the top. */
function auditorium(C: Campus, group: THREE.Group, r: V2[], h: number, F: ReturnType<typeof enFrame>, porches: { ring: V2[]; h: number }[] = []) {
  const M = C.M, st = seat(M, r), y0 = st.y, top = y0 + Math.max(h, 9.5);
  M.G.walls(RED, r, st.lo - 1.5, top);
  for (const e of ringEdges(r, 3)) { quoins(M, e, y0, top - 0.5, { mat: WHITE }); M.wallQuad(WHITE, e, 0, e.len, top - 0.6, top, 0.12); }
  // the hall under a tiled hipped roof along its long axis, the foyer strip on the east end under a flat roof (both as
  // seen from above)
  M.G.cap('concrete', r, top, 1);
  const A = axes(r), ue: V2 = [Math.cos(A.ang), Math.sin(A.ang)];
  const eastEnd = ue[0] * F.east[0] + ue[1] * F.east[1] > 0;
  const hall = eastEnd ? A.cut(A.u0 - 0.5, A.u1 - 9.5, A.v0 - 0.5, A.v1 + 0.5) : A.cut(A.u0 + 9.5, A.u1 + 0.5, A.v0 - 0.5, A.v1 + 0.5);
  if (hall.length >= 3) hipRoof(M, hall, top, 4.2, { over: 0.4, fit: 0.6 });
  // the front: the edge facing east
  const front = ringEdges(r, 10).sort((a, b) => (b.n[0] * F.east[0] + b.n[1] * F.east[1]) - (a.n[0] * F.east[0] + a.n[1] * F.east[1]))[0];
  if (!front) return;
  const yaw = -Math.atan2(front.t[1], front.t[0]);
  // the sunbreaker grid: white frames over red panels on the upper front
  const fin = M.unit('fin', 'white'), bar = M.unit('bar', 'white');
  const u0 = 1.2, u1 = front.len - 1.2, ya = y0 + 3.6, yb = top - 1.4;
  for (let u = u0; u <= u1 + 0.01; u += 1.5) { const p = at(front, u, 0.05); M.onWall(fin, p[0], ya, p[1], front.n, 0.2, yb - ya, 0.6); }
  for (let y = ya; y <= yb + 0.01; y += 1.4) { const p = at(front, front.len / 2, 0.05); M.onWall(bar, p[0], y, p[1], front.n, u1 - u0, 0.2, 0.6); }
  M.wallQuad('darkGlass', front, u0, u1, y0 + 0.4, y0 + 3.2, 0.05);
  // the canopy, cantilevered out over the steps on a slanted strut (when no porch is mapped), or the mapped porch: a white
  // roof slab at its measured height on four slim posts, open below
  if (!porches.length) {
    const cm = at(front, front.len / 2, 3.2);
    M.G.box('white', cm[0], y0 + 3.5, cm[1], 9.0, 0.35, 6.4, yaw);
    const s0 = at(front, front.len / 2 + 2.5, 5.8), s1 = at(front, front.len / 2 + 2.5, 0.5);
    M.G.beam('white', [s0[0], y0 - 0.2, s0[1]], [s1[0], y0 + 3.4, s1[1]], 0.35, 0.35);
  }
  for (const pc of porches) {
    const st2 = seat(M, pc.ring), top = st2.y + pc.h;
    M.G.prism('white', inset(pc.ring, -0.3), top - 0.5, top, 'white', 'offwhite');
    for (const q of inset(pc.ring, 0.4)) M.G.post('white', q[0], q[1], st2.lo - 0.3, top - 0.5, 0.16, 0.16, 8);
  }
  // the name along the top band: Tamil then English
  const nb = at(front, front.len / 2, 0.2);
  M.wallQuad('offwhite', front, 0.4, front.len - 0.4, top - 1.35, top - 0.65, 0.15);
  label(C, group, 'விவேகானந்தா அரங்கம்    VIVEKANANDA AUDITORIUM', nb, top - 1.0, front.n, { h: 0.55, color: '#7a1f1a', maxW: front.len - 1.4, glow: 0.4, off: 0.06 });
  void yaw;
}

// ================================================================================================== main gate

/** The main gate on Sardar Patel Road: red and white pillars either side of the avenue's two carriageways, a median, and
 * inside it the gate monument (a tall maroon slab with a cream panel, the name in Tamil and English and the emblem) in a
 * lawn with fountains. */
function mainGate(C: Campus, group: THREE.Group, F: ReturnType<typeof enFrame>, lanes: V2[], anna: V2) {
  const M = C.M;
  const n = F.dir(0, -1), t: V2 = [n[1], -n[0]], yaw = Math.atan2(n[0], n[1]);
  const c: V2 = [(lanes[0][0] + lanes[1][0]) / 2, (lanes[0][1] + lanes[1][1]) / 2];
  // pillars: outside each carriageway and on the median
  for (const p of [F.off(lanes[0], 6.5, 0), F.off(c, 0, 0), F.off(lanes[1], -6.5, 0)]) {
    const g = M.g(p[0], p[1]);
    M.G.box('red', p[0], g + 1.4, p[1], 1.3, 3.8, 1.3, yaw);
    M.G.box('white', p[0], g + 3.4, p[1], 1.6, 0.35, 1.6, yaw);
    M.G.post('lamp', p[0], p[1], g + 3.55, g + 4.2, 0.35, 0.35, 8);
    for (const yy of [0.8, 1.8, 2.8]) M.G.box('white', p[0], g + yy, p[1], 1.34, 0.18, 1.34, yaw);
  }
  // the monument: 14 m inside the gate, east of the avenue, facing the road; a lawn with two fountains in front
  const mp = F.off(c, 26, 12), g = M.g(mp[0], mp[1]);
  board(C, group, mp, n, {
    w: 4.2, h: 4.8, d: 0.9, foot: 0.8, slab: 'paintMaroon', plinth: 'granite',
    lines: [
      { text: 'அண்ணா', h: 0.5, y: 3.2, color: '#5a1418', maxW: 3.0 },
      { text: 'பல்கலைக்கழகம்', h: 0.42, y: 2.55, color: '#5a1418', maxW: 3.2 },
      { text: 'ANNA', h: 0.5, y: 1.8, color: '#5a1418', maxW: 3.0, font: 'Arial, sans-serif' },
      { text: 'UNIVERSITY', h: 0.5, y: 1.15, color: '#5a1418', maxW: 3.2, font: 'Arial, sans-serif' },
    ],
    glow: 0.5,
  });
  // the cream panel behind the letters and the slanted top with the emblem
  M.G.box('offwhite', mp[0] + n[0] * 0.47, g + 0.8 + 2.25, mp[1] + n[1] * 0.47, 3.6, 3.4, 0.06, yaw);
  M.G.box('paintMaroon', mp[0], g + 0.8 + 4.8 + 0.45, mp[1], 4.2, 0.9, 0.9, yaw);
  const crest = new THREE.CircleGeometry(0.42, 12);
  M.G.add('gold', crest, wallBasis(n, mp[0] + n[0] * 0.47, g + 0.8 + 4.25, mp[1] + n[1] * 0.47));
  crest.dispose();
  for (const s of [-1, 1]) {
    const fp: V2 = [mp[0] + n[0] * 4.0 + t[0] * s * 2.2, mp[1] + n[1] * 4.0 + t[1] * s * 2.2], fg = M.g(fp[0], fp[1]);
    M.G.post('granite', fp[0], fp[1], fg - 0.2, fg + 0.5, 1.4, 1.4, 14, true);
    M.G.post('paintCyan@0.2', fp[0], fp[1], fg + 0.4, fg + 0.42, 1.3, 1.3, 14);
    M.G.post('white@0.5', fp[0], fp[1], fg + 0.4, fg + 2.4, 0.05, 0.3, 8);
  }
  void anna;
}

export { type V2, type V3 };
