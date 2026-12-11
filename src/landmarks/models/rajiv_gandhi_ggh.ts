// Rajiv Gandhi Government General Hospital, Park Town: founded in 1664 inside Fort St George for the Company's soldiers,
// on this site at the foot of Nari Medu since 1772 (John Sullivan's building opened on 5 October 1772). The H-shaped
// main building of 1842 and the expansions of 1859, 1893 and 1928 to 1938 were pulled down in 2002 for the twin Tower
// Blocks I and II (about 2005): framed structures on piles finished in structural glazing, aluminium composite panels and
// Novakote, the ground raised 1.4 m against flooding, three stairs and eight lifts in each. The only remnants of the 1930s
// complex are the two domed chhatris at the entrances, with the statues of Dr M. Guruswami Mudaliar and Dr S. Rangachari.
// The Bradfield Surgical Block, one of the century-old buildings, burnt on 27 April 2022.
//
// MAPPED (read from the record at build time): the site w27618339 and every building and satellite footprint whose centre
// lies in it, each on its own footprint at its Google 2.5D height (2023) or OSM levels: the twin towers w27618326 (one OSM
// outline, split into Tower I, Tower II and the link between them), the ten-level block w240461163 at the west end, the
// 35 m block w240461169, the 31 m chimney oe209f4cc, and the porch fronts on EVR Periyar Salai (od4597897 and o6356c96e,
// 7 to 8 m), which set where the two porte-cocheres stand; the service roads w1393747361/2 and w1335894765/w1335569432
// (road features), which set the two gates where they cross the frontage. Madras Medical College (r12135513) is another
// model: no building here lies in it.
// FROM PHOTOGRAPHS (Wikimedia Commons "GH Chennai" 2011, "Rajiv Gandhi General Hospital Chennai 142003" 2012, "Rajiv gandhi
// government Hospital" and "Rajiv Gandhi Government General Hospital in Chennai", 2017) AND ESRI IMAGERY: the towers off
// white with teal-green glazed bays at the corners and over the porches, windows under segmental arched hoods, cornice
// bands, white pyramid-roofed kiosks round the roofs and a larger pavilion over each north front, a green-roofed atrium in
// each tower; the porte-cocheres with paired white columns, a deep fascia carrying the green Tamil name board and a small
// dome; the Tamil name on a frame on Tower II's roof and the English name in red letters high on Tower I; the ornamental
// gateway (cream piers with domed caps, a curved crest and a gold medallion); the white octagonal chhatris on eight
// columns with low domes; the compound wall with green railings.
// ILLUSTRATED: storey counts (eight in the towers, from photographs; the 2.5D height is kept), facade rhythms, the window
// hoods, kiosk sizes, the atrium skylights, the positions of the gateway and the two chhatris along the frontage (placed
// from photographs, not surveyed), the statues' forms, and every other block's facade (cream washes, sunshades, maroon
// plinths). The 220-bed neuroscience block that replaced the Bradfield block (four storeys, 2024) is not in the mapped
// data and is not built.
// Sources: Wikipedia "Rajiv Gandhi Government General Hospital" (history, Tower Blocks I and II, the 1.4 m raised ground,
// the Bradfield fire); V. Sriram, "A brief history of the General Hospital" (sriramv.com, 2015: the chhatris and statues);
// Amarjothi et al., NMJI 33 (2020) (1772, 1842, 1928 Goschen block, 2002 demolition); Medical Buyer and DT Next (May 2024,
// the neuroscience block); OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, facade, ringArea, ringEdges, seat, warm,
} from './_campus';
import { roofParapet, subEdge } from './_modern';
import { enFrame, groundKit, label, yawFacing } from './_univ';
import { HospitalNight, chhatri, columnUnit, cool, frontWall, inSite, roadEntry, siteRings, tankUnit, ward } from './_hospital';
import { lathe, domeProf } from './_heritage';
import { ellipseArch } from './_saracenic';
import { inside } from './_airport';

const ID = { TOWERS: 'w27618326', WEST: 'w240461163', TALL: 'w240461169', CHIMNEY: 'oe209f4cc', PORCH2: 'od4597897', PORCH1: 'o6356c96e' };
const WALL: MKey = 'offwhite', TRIM: MKey = 'white', GLASS: MatName = 'glassGreen';
const NAME_TA = 'ராஜீவ் காந்தி அரசு பொது மருத்துவமனை';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = lm.grid ? kit0 : groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1772);
  const M = C.M;
  const night = new HospitalNight(kit0);
  const F = enFrame(kit, lm);
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const notes: string[] = [];
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const byId = (id: string) => kit.features(lm, (f) => f.id === id || f.id.startsWith(id))[0];
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && inSite(sites, f.ring!));
  const done = new Set<string>();

  // ================================================================ the twin towers
  const towers = byId(ID.TOWERS);
  const p1 = byId(ID.PORCH1), p2 = byId(ID.PORCH2);
  if (towers?.ring) {
    done.add(towers.id);
    const top = hOf(towers, 39);
    const A = axes(towers.ring, 0);
    // the OSM outline is both towers and the link between them: split it at the middle of its length (the link is the
    // narrow neck there, about 10 m wide)
    const mid = (A.u0 + A.u1) / 2, half = 5.2;
    const west = A.cut(mid + half, A.u1 + 1, A.v0 - 1, A.v1 + 1), east = A.cut(A.u0 - 1, mid - half, A.v0 - 1, A.v1 + 1);
    const link = A.cut(mid - half - 0.5, mid + half + 0.5, A.v0 - 1, A.v1 + 1);
    const tw = [{ ring: west, name: 'I', porch: p1 }, { ring: east, name: 'II', porch: p2 }];
    if (p1?.ring) done.add(p1.id);
    if (p2?.ring) done.add(p2.id);
    for (const t of tw) {
      if (t.ring.length < 3) continue;
      const r = towerBlock(C, t.ring, top, F, { floors: 8, roofSign: t.name === 'II', english: t.name === 'I' }, group);
      if (t.porch?.ring) porch(C, group, t.ring, t.porch.ring, r.y0 + 1.4, hOf(t.porch, 7.5), F, t.name === 'II');
    }
    if (link.length >= 3) ward(C, link, top - 6, { wall: WALL, trim: TRIM, shade: TRIM, plinth: 'stone', glass: GLASS, floor: 4.4, bay: 3.4, lit: 0.7 });
  } else notes.push('Tower blocks w27618326 not in the record.');

  // ================================================================ the west block (ten levels) in the towers' style
  const wblk = byId(ID.WEST);
  if (wblk?.ring) { done.add(wblk.id); towerBlock(C, wblk.ring, hOf(wblk, 31.6), F, { floors: 7 }, group); }

  // ================================================================ the chimney
  const chim = byId(ID.CHIMNEY);
  if (chim?.ring) {
    done.add(chim.id);
    const c = centreOf(chim.ring), g = M.g(c[0], c[1]), h = hOf(chim, 31);
    M.G.post('concrete', c[0], c[1], g - 1, g + h - 1.5, 1.6, 1.25, 10);
    M.G.post('darkConcrete', c[0], c[1], g + h - 1.5, g + h, 1.4, 1.4, 10);
    M.G.post('black', c[0], c[1], g + h - 0.02, g + h, 0.9, 0.9, 10);
    for (const y of [g + 8, g + 16, g + 24]) M.G.post('stripeRed', c[0], c[1], y, y + 1.2, 1.45, 1.42, 10);
  }

  // ================================================================ every other block
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    const h = hOf(f, 7), A = ringArea(f.ring!);
    if (h > 18 && A > 300) ward(C, f.ring!, h, { wall: WALL, trim: TRIM, shade: TRIM, plinth: 'stone', glass: 'darkGlass', floor: 4.1, bay: 3.4, lit: 0.62 });
    else ward(C, f.ring!, h, { wall: (hash(f.id) & 1) ? 'cream' : WALL, trim: TRIM, shade: TRIM, floor: 3.8, bay: A > 900 ? 3.6 : 0, lit: 0.5 });
    n++;
  }

  // ================================================================ the frontage: gateway, chhatris, compound wall
  const north = F.north;
  const front = (e: Edge) => e.n[0] * north[0] + e.n[1] * north[1] > 0.7;
  const fEdges = ringEdges(site, 4).filter(front);
  // the boundary point straight north of a point (the frontage line)
  const onFront = (p: V2): V2 | null => {
    let best: V2 | null = null, bd = Infinity;
    for (const e of fEdges) {
      const u = (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1];
      if (u < 0 || u > e.len) continue;
      const q = at(e, u), d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (d < bd) { bd = d; best = q; }
    }
    return best;
  };
  // the porch fronts stand on the boundary: the wall stops at them, and the drives pass under them from the sides
  const gaps: [V2, number][] = [];
  for (const pf of [p2, p1]) {
    if (!pf?.ring) continue;
    const g = onFront(centreOf(pf.ring));
    if (g) gaps.push([g, Math.max(...bboxSize(pf.ring)) / 2 + 0.6]);
  }
  // the gates, where the mapped service roads cross the frontage from EVR Periyar Salai (road features, by id): the
  // ornamental gateway on the pair w1393747361/2 east of Tower II, a plainer gate on w1335894765 and w1335569432 at the west
  // block; if the roads are missing, the old offsets from the mapped outlines (21.5 m east of Tower II, 2 m in from the west
  // block's east end). The two chhatris flank them, between each gate and the nearest tower (placed from photographs).
  if (towers?.ring) {
    const A = axes(towers.ring, 0);
    const tnorth = Math.max(...towers.ring.map((p) => p[0] * north[0] + p[1] * north[1]));
    const re = roadEntry(kit, lm, sites, ['w1393747361', 'w1393747362']);
    const gEast = re?.p ?? onFront(A.P(A.u0 - 21.5, 0));
    if (!re) notes.push('Roads w1393747361/2 not in the record: the gateway is placed by its old offset.');
    if (gEast) { gateway(C, gEast, re ? re.n : north, true); gaps.push([gEast, 7.0]); }
    const spots: V2[] = [A.P(A.u0 - 8.5, 0)];
    if (wblk?.ring) {
      const W = axes(wblk.ring, 0);
      const rw = roadEntry(kit, lm, sites, ['w1335894765', 'w1335569432']);
      const gWest = rw?.p ?? onFront(W.P(W.u0 + 2, 0));
      if (gWest) { gateway(C, gWest, rw ? rw.n : north, false); gaps.push([gWest, 6.0]); }
      spots.push(W.P(W.u0 - 14, 0));
    }
    for (const s0 of spots) {
      const q = onFront(s0);
      if (!q) continue;
      const dn = (q[0] * north[0] + q[1] * north[1]) - tnorth;
      // between the tower line and the wall, kept clear of both
      const back = Math.max(6.4, Math.min(9, dn * 0.5));
      const c: V2 = [q[0] - north[0] * back, q[1] - north[1] * back];
      chhatri(C, c, M.g(c[0], c[1]) + 0.3, { r: 3.6, colH: 4.4, body: 'white@0.35', dome: 'white@0.35', face: yawFacing(north) });
    }
  }
  if (site.length >= 3) frontWall(C, site, { front, gaps, mat: 'cream', cop: 'offwhite', railMat: 'paintGreen', low: 0.8, rail: 1.4, high: 2.4 });

  C.build(group);
  night.adopt(group);
  notes.unshift(`Rajiv Gandhi Government General Hospital: the twin Tower Blocks I and II (about 2005) on their mapped outline at the `
    + `2.5D height, eight storeys in off white with teal-green glazed bays, arched window hoods, roof kiosks and their porte-cocheres on `
    + `EVR Periyar Salai, the ten-level west block in the same style and ${n} other blocks on their mapped footprints at measured `
    + `heights; the gateway and the two domed chhatris of the 1930s complex are placed from photographs. The 2024 neuroscience block is `
    + `not in the mapped data and is not built.`);
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); night.animate(t, k); } };
}

// ================================================================================================== utilities

function bboxSize(r: V2[]): [number, number] {
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  return [Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)];
}
function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/** The edge of a ring that faces a direction most squarely (at least minLen long). */
function facing(ring: V2[], dir: V2, minLen = 8): Edge | undefined {
  let best: Edge | undefined, bd = -Infinity;
  for (const e of ringEdges(ring, minLen)) { const d = e.n[0] * dir[0] + e.n[1] * dir[1]; if (d > bd) { bd = d; best = e; } }
  return best;
}

// ================================================================================================== the towers

interface TowerOpts { floors: number; roofSign?: boolean; english?: boolean }

/**
 * A tower block in the style of Tower Blocks I and II: a stone plinth on the 1.4 m raised ground, off-white walls with
 * teal-green glazed bays at the corners (and over the middle of the north front), windows under segmental arched hoods,
 * a cornice every two storeys and a deep one under the parapet, and on the roof white pyramid-roofed kiosks at the corners,
 * a larger pavilion over the north front, lift rooms, tanks and a green atrium skylight.
 */
function towerBlock(C: Campus, ring: V2[], top: number, F: ReturnType<typeof enFrame>, o: TowerOpts, group: THREE.Group): { y0: number } {
  const M = C.M, st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const plinth = y0 + 1.4, par = 1.4, roof = y0 + top - par, yTop = y0 + top;
  const fl = o.floors, fh = (roof - plinth - 0.6) / fl;
  M.G.walls(WALL, ring, base, yTop);
  roofParapet(M, ring, roof, par, { roof: 'weathered', wall: WALL, coping: TRIM, t: 0.3 });
  const north = F.north;
  const glassF = { kind: 'curtain' as const, glass: GLASS, lit: warm(GLASS), share: 0.55, mode: 'office' as const, floor: fh, bay: 3.0, mullion: 3.0, frame: 'steel' as MKey, band: 0.7, spandrel: 'glassGreen' as MKey, wall: WALL };
  // the arched window and its hood: instanced units (glass, lit glass in two colours, the white hood)
  const winK = M.custom('ggh-win', 'darkGlass', archWin), winW = M.custom('ggh-win', warm('darkGlass'), archWin), winC = M.custom('ggh-win', cool('darkGlass'), archWin);
  const hoodK = M.custom('ggh-hood', TRIM, archHood);
  for (const e of ringEdges(ring, 0.5)) {
    M.wallBox('stone', e, -0.2, e.len + 0.2, base, plinth + 0.25, 0.25);
    if (e.len < 4) continue;
    // the glazed bays: both corners of long edges, and the middle of the north front
    const zones: [number, number][] = [];
    if (e.len > 24) { const gw = Math.min(9.5, e.len * 0.15); zones.push([0, gw], [e.len - gw, e.len]); }
    const isNorth = e.n[0] * north[0] + e.n[1] * north[1] > 0.8;
    if (isNorth && e.len > 40) zones.push([e.len / 2 - 6.5, e.len / 2 + 6.5]);
    zones.sort((a, b) => a[0] - b[0]);
    for (const [u0, u1] of zones) {
      const s = subEdge(e, u0, u1);
      M.wallBox(WALL, e, u0 - 0.35, u0 + 0.35, plinth, roof, 0.35);
      M.wallBox(WALL, e, u1 - 0.35, u1 + 0.35, plinth, roof, 0.35);
      facade(M, s, plinth + 0.6, roof - 0.9, glassF);
    }
    // the walled stretches between the glazed bays: arched windows a storey, the ground storey a dark band of doors
    let u = 0;
    const runs: [number, number][] = [];
    for (const [z0, z1] of zones) { if (z0 - u > 2.5) runs.push([u, z0]); u = Math.max(u, z1); }
    if (e.len - u > 2.5) runs.push([u, e.len]);
    for (const [r0, r1] of runs) {
      const L = r1 - r0, nb = Math.max(1, Math.floor((L - 1.2) / 4.0)), bw = (L - 1.2) / nb;
      for (let f = 0; f < fl; f++) {
        const ya = plinth + 0.6 + f * fh;
        if (f === 0) { M.wallQuad(M.rand() < 0.7 ? warm('darkGlass') : 'darkGlass', e, r0 + 0.8, r1 - 0.8, ya + 0.4, ya + fh * 0.72, 0.05); continue; }
        for (let b = 0; b < nb; b++) {
          const uc = r0 + 0.6 + (b + 0.5) * bw, p = at(e, uc, 0.06), q = at(e, uc, 0.09);
          const r = M.rand(), key = r < 0.34 ? winW : r < 0.6 ? winC : winK;
          M.onWall(key, p[0], ya + fh * 0.22, p[1], e.n, Math.min(1.9, bw * 0.55), fh * 0.6, 1);
          M.onWall(hoodK, q[0], ya + fh * 0.22, q[1], e.n, Math.min(1.9, bw * 0.55) + 0.5, fh * 0.6 + 0.35, 1);
        }
      }
      // cornices every two storeys and a deep one under the parapet
      for (let f = 1; f < fl; f += 2) M.wallBox(TRIM, e, r0, r1, plinth + 0.6 + f * fh - 0.14, plinth + 0.6 + f * fh + 0.14, 0.45);
    }
    M.wallBox(TRIM, e, -0.4, e.len + 0.4, roof - 0.9, roof - 0.2, 0.9);
    M.wallBox(TRIM, e, -0.4, e.len + 0.4, plinth + 0.6 + fh - 0.2, plinth + 0.6 + fh + 0.2, 0.7);
  }
  // ---------------------------------------------------------------- the roof
  const A = axes(ring);
  const kiosk = M.custom('ggh-kiosk', 'white@0.3', kioskGeo);
  const yaw = -A.ang;
  const kp: [number, number][] = [[A.u0 + 3.4, A.v0 + 3.4], [A.u1 - 3.4, A.v0 + 3.4], [A.u1 - 3.4, A.v1 - 3.4], [A.u0 + 3.4, A.v1 - 3.4]];
  for (const [u, v] of kp) { const p = A.P(u, v); if (inside(p, ring)) M.put(kiosk, p[0], roof, p[1], yaw, 5.6, 4.6, 5.6); }
  // the larger pavilion over the middle of the north front, and two smaller kiosks beside it
  const ne = facing(ring, north, 20);
  if (ne) {
    const pm = at(ne, ne.len / 2, -7.2);
    if (inside(pm, ring)) M.put(kiosk, pm[0], roof, pm[1], -Math.atan2(ne.t[1], ne.t[0]), 12.5, 7.0, 10.5);
    for (const s of [-1, 1]) {
      const q = at(ne, ne.len / 2 + s * Math.min(17, ne.len * 0.27), -3.6);
      if (inside(q, ring)) M.put(kiosk, q[0], roof, q[1], -Math.atan2(ne.t[1], ne.t[0]), 4.4, 3.8, 4.4);
    }
  }
  // the atrium skylight: a green glass pyramid over the light well, lift rooms and tanks beside it
  const W = Math.min(A.u1 - A.u0, A.v1 - A.v0);
  if (W > 30) {
    const s = W * 0.28, sky = A.box(-s / 2, s / 2, -s / 2, s / 2);
    M.G.walls('steel', sky, roof - 0.1, roof + 1.2);
    pyramid(M, 'glassGreen@0.35', sky, roof + 1.2, s * 0.32);
    for (const [du, dv] of [[s / 2 + 5, -s / 4], [-(s / 2 + 5), s / 4]]) {
      const p = A.P(du, dv);
      if (inside(p, ring)) { M.G.box(WALL, p[0], roof + 2.0, p[1], 7.5, 4.0, 5.5, yaw); M.G.box(TRIM, p[0], roof + 4.1, p[1], 8.0, 0.2, 6.0, yaw); }
    }
    const tank = tankUnit(M);
    for (let i = 0; i < 4; i++) { const p = A.P(-s / 2 - 2 + i * 2.6, s / 2 + 6); if (inside(p, ring)) M.put(tank, p[0], roof, p[1], 0, 2.0, 1.9, 2.0); }
  }
  // ---------------------------------------------------------------- the names
  if (ne && o.roofSign) {
    // the Tamil name in teal letters on a white frame along the roof edge over the north front (two lines)
    const p = at(ne, ne.len * 0.3, -1.2), y = yTop;
    M.G.box('steel', p[0], y + 2.3, p[1], Math.min(26, ne.len * 0.5), 4.6, 0.25, -Math.atan2(ne.t[1], ne.t[0]));
    label(C, group, 'ராஜீவ்காந்தி', at(ne, ne.len * 0.3, -1.0), y + 3.65, ne.n, { h: 1.5, color: '#16806e', maxW: 12, glow: 0.6 });
    label(C, group, 'அரசு பொது மருத்துவமனை', at(ne, ne.len * 0.3, -1.0), y + 1.55, ne.n, { h: 1.7, color: '#16806e', maxW: Math.min(25, ne.len * 0.48), glow: 0.6 });
  }
  if (ne && o.english) {
    // the English name in red letters high on the north front
    label(C, group, 'RAJIV GANDHI GOVERNMENT GENERAL HOSPITAL', at(ne, ne.len * 0.5, 0.95), roof - 1.9, ne.n, { h: 1.25, color: '#c0302a', maxW: Math.min(48, ne.len * 0.72), glow: 0.55, font: 'Arial, Helvetica, sans-serif' });
  }
  return { y0 };
}

/** A segmental arched window, 1 wide and 1 tall, in its own x/y plane facing +z (an instanced unit). */
function archWin(): THREE.BufferGeometry {
  const g = new THREE.ShapeGeometry(ellipseArch(1, 0.22, 4), 1);
  // stretch the straight part: the arch shape is a half-ellipse on a flat base; add the jambs below it
  const jamb = new THREE.PlaneGeometry(1, 0.78).translate(0, -0.39, 0);
  const merged = mergeFlat([g.translate(0, 0.78, 0), jamb]);
  merged.translate(0, 0, 0);
  return merged;
}
/** The hood over the window: a thin white band following the arch, its bottom open (an instanced unit). */
function archHood(): THREE.BufferGeometry {
  const pos: number[] = [];
  const n = 3, a = 0.5, rise = 0.24, y0 = 0.78, t = 0.1, d = 0.18;
  const P = (i: number, r: number): V3 => { const th = Math.PI * (1 - i / n); return [Math.cos(th) * (a + r), y0 + Math.sin(th) * (rise + r), 0]; };
  for (let i = 0; i < n; i++) {
    const a0 = P(i, 0), a1 = P(i + 1, 0), b0 = P(i, t), b1 = P(i + 1, t);
    const f = (p: V3): V3 => [p[0], p[1], d];
    // front face and the top face of the band (the hood stands d proud of the wall)
    pos.push(...f(a0), ...f(a1), ...f(b1), ...f(a0), ...f(b1), ...f(b0));
    pos.push(...b0, ...f(b0), ...f(b1), ...b0, ...f(b1), ...b1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
/** A square kiosk with a pyramid roof: four corner posts, an eaves slab, a pyramid and a finial; unit 1 x 1 x 1. */
function kioskGeo(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(new THREE.BoxGeometry(0.16, 0.5, 0.16).translate(sx * 0.4, 0.25, sz * 0.4));
  parts.push(new THREE.BoxGeometry(0.62, 0.42, 0.62).translate(0, 0.21, 0));
  parts.push(new THREE.BoxGeometry(1.06, 0.07, 1.06).translate(0, 0.535, 0));
  parts.push(new THREE.ConeGeometry(0.76, 0.44, 4, 1, true).rotateY(Math.PI / 4).translate(0, 0.79, 0));
  parts.push(new THREE.ConeGeometry(0.04, 0.12, 4, 1, true).translate(0, 1.04, 0));
  return mergeFlat(parts);
}
function mergeFlat(gs: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const g of gs) {
    const n = g.index ? g.toNonIndexed() : g;
    const a = n.getAttribute('position');
    for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i));
    if (n !== g) n.dispose();
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}
/** A pyramid over a ring from y up to an apex rise above the ring's centre. */
function pyramid(M: Campus['M'], m: MKey, ring: V2[], y: number, rise: number) {
  const c = centreOf(ring), apex: V3 = [c[0], y + rise, c[1]];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], mx = (a[0] + b[0]) / 2 - c[0], mz = (a[1] + b[1]) / 2 - c[1];
    M.G.triF(m, [a[0], y, a[1]], [b[0], y, b[1]], apex, [mx, Math.hypot(mx, mz), mz]);
  }
}

// ================================================================================================== the porte-cocheres

/**
 * A porte-cochere from a tower's north face out to the mapped porch front (its far edge and width): a flat roof on paired
 * white columns, a deep cream fascia with a cornice, the green Tamil name board on the main one, a small white dome with a
 * finial and urns at the corners, and lamps under the roof.
 */
function porch(C: Campus, group: THREE.Group, tower: V2[], front: V2[], y0: number, h: number, F: ReturnType<typeof enFrame>, main: boolean) {
  const M = C.M, north = F.north, east = F.east;
  const dn = (p: V2) => p[0] * north[0] + p[1] * north[1], de = (p: V2) => p[0] * east[0] + p[1] * east[1];
  const e0 = Math.min(...front.map(de)), e1 = Math.max(...front.map(de)), n1 = Math.max(...front.map(dn));
  // the tower face behind it: the northmost tower point within the porch's width
  const mid = (e0 + e1) / 2;
  let n0 = -Infinity;
  for (const e of ringEdges(tower, 1)) {
    for (let k = 0; k <= 8; k++) { const p = at(e, (e.len * k) / 8); if (Math.abs(de(p) - mid) < (e1 - e0) / 2) n0 = Math.max(n0, dn(p)); }
  }
  if (!isFinite(n0) || n1 - n0 < 4) n0 = n1 - 12;
  const P = (ee: number, nn: number): V2 => [east[0] * ee + north[0] * nn, east[1] * ee + north[1] * nn];
  const W = e1 - e0, D = n1 - n0, cx = mid, cn = (n0 + n1) / 2, yaw = -Math.atan2(east[1], east[0]);
  const roofY = y0 + Math.max(5.6, h - 1.8);
  const c = P(cx, cn);
  // the roof slab and the fascia round its three open sides
  M.G.box('white', c[0], roofY + 0.25, c[1], W, 0.5, D, yaw);
  M.G.box('cream', c[0], roofY - 0.3, c[1], W - 0.2, 0.6, D - 0.2, yaw);
  const fz = P(cx, n1 - 0.4);
  M.G.box('cream', fz[0], roofY + 0.9, fz[1], W + 0.4, 1.8, 0.8, yaw);
  M.G.box('white', fz[0], roofY + 1.9, fz[1], W + 0.9, 0.25, 1.2, yaw);
  for (const s of [-1, 1]) {
    const sp = P(cx + s * (W / 2 - 0.4), cn);
    M.G.box('cream', sp[0], roofY + 0.9, sp[1], 0.8, 1.8, D, yaw);
  }
  // paired columns: along the front, and down both sides
  const col = columnUnit(M, 'white'), cap = M.unit('box', 'white'), lamp = M.unit('box', 'lamp');
  const colAt = (ee: number, nn: number) => {
    for (const d of [-0.55, 0.55]) {
      const p = P(ee + d, nn);
      M.put(cap, p[0], y0 - 0.2, p[1], yaw, 0.9, 0.7, 0.9);
      M.put(col, p[0], y0 + 0.5, p[1], 0, 0.62, roofY - y0 - 1.1, 0.62);
      M.put(cap, p[0], roofY - 0.62, p[1], yaw, 0.95, 0.42, 0.95);
    }
  };
  const nf = Math.max(2, Math.round(W / 7.5));
  for (let i = 0; i <= nf; i++) colAt(e0 + 1.2 + ((W - 2.4) * i) / nf, n1 - 1.3);
  const ns = Math.max(1, Math.round(D / 8));
  for (let j = 1; j < ns; j++) for (const ee of [e0 + 1.2, e1 - 1.2]) colAt(ee, n1 - 1.3 - ((D - 2) * j) / ns);
  for (let i = 0; i < 4; i++) { const p = P(e0 + W * (0.2 + 0.2 * i), cn); M.put(lamp, p[0], roofY - 0.75, p[1], yaw, 0.8, 0.15, 0.8); }
  // urns at the corners, the small dome with its drum and finial in the middle
  const urn = tankUnit(M, 'white');
  for (const [ee, nn] of [[e0 + 0.6, n1 - 0.6], [e1 - 0.6, n1 - 0.6], [e0 + 0.6, n0 + 1], [e1 - 0.6, n0 + 1]] as [number, number][]) {
    const p = P(ee, nn);
    M.put(urn, p[0], roofY + 0.5, p[1], 0, 0.7, 0.7, 0.7);
    M.put(urn, p[0], roofY + 1.2, p[1], 0, 0.35, 0.45, 0.35);
  }
  const dc = P(cx, cn + D * 0.1);
  M.G.post('white', dc[0], dc[1], roofY + 0.5, roofY + 1.6, 2.5, 2.5, 12);
  M.G.add('white@0.3', lathe(domeProf(2.5, 2.4, 'bulb', 5), 12).translate(dc[0], roofY + 1.6, dc[1]));
  M.G.post('gold', dc[0], dc[1], roofY + 3.9, roofY + 5.0, 0.12, 0.03, 6);
  // the Tamil name board on the front fascia: white letters on a green panel
  const bp = P(cx, n1 + 0.02);
  if (main) {
    const m = C.kit.textPanel(NAME_TA, { height: 1.25, color: '#ffffff', bg: '#1d6b45', glow: 0.55 });
    const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
    if (w > W - 1.5) m.scale.setScalar((W - 1.5) / w);
    m.position.set(bp[0], roofY + 0.95, bp[1]);
    m.rotation.y = yawFacing(north);
    group.add(m);
  }
}

// ================================================================================================== the gateway

/**
 * The gateway on EVR Periyar Salai at p (the boundary), facing n (outwards): two tall cream piers with moulded caps and
 * small domes, a curved crest between them over the drive with a gold medallion, lower side piers for the wickets, and
 * the iron gates standing open. The plain gate is the piers and the gates only.
 */
function gateway(C: Campus, p: V2, n: V2, grand: boolean) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]);
  const span = 5.6, ph = grand ? 6.2 : 3.6;
  const Q = (u: number, v = 0): V2 => [p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v];
  for (const s of [-1, 1]) {
    const q = Q(s * (span / 2 + 0.8));
    M.G.box('stone', q[0], g - 0.2, q[1], 2.0, 0.8, 2.0, yaw);
    M.G.box('cream', q[0], g + ph / 2, q[1], 1.6, ph, 1.6, yaw);
    M.G.box('paintMaroon', q[0], g + ph * 0.55, q[1], 1.66, 0.3, 1.66, yaw);
    M.G.box('white', q[0], g + ph + 0.2, q[1], 2.0, 0.4, 2.0, yaw);
    if (grand) {
      M.G.post('cream', q[0], q[1], g + ph + 0.4, g + ph + 1.0, 0.75, 0.75, 8);
      M.G.add('white@0.3', lathe(domeProf(0.8, 1.0, 'bulb', 4), 8).translate(q[0], g + ph + 1.0, q[1]));
      M.G.post('gold', q[0], q[1], g + ph + 2.0, g + ph + 2.6, 0.07, 0.02, 4);
    }
    // the wicket piers and their lintels
    const w = Q(s * (span / 2 + 3.3));
    M.G.box('cream', w[0], g + 1.6, w[1], 0.8, 3.2, 0.8, yaw);
    M.G.box('white', w[0], g + 3.3, w[1], 1.05, 0.25, 1.05, yaw);
    const lm = Q(s * (span / 2 + 2.05));
    if (grand) M.G.box('cream', lm[0], g + 3.0, lm[1], 1.8, 0.5, 0.6, yaw);
    // the iron gates folded back against the inside of the piers
    const a = Q(s * (span / 2), -0.2), b = Q(s * (span / 2 - 0.4), -4.2);
    M.G.quad('black', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.3, b[1]], [a[0], g + 2.3, a[1]], [t[0] * s, 0, t[1] * s], true);
  }
  if (!grand) return;
  // the crest over the drive: a lintel and a curved pediment, the medallion in the middle, lamps on the piers
  M.G.box('cream', p[0], g + ph - 0.5, p[1], span + 0.2, 1.0, 1.0, yaw);
  M.G.box('paintMaroon', p[0], g + ph - 0.95, p[1], span + 0.25, 0.18, 1.05, yaw);
  const crest = new THREE.ShapeGeometry(ellipseArch(span - 0.6, 1.7, 8), 1);
  for (const sd of [1, -1]) {
    const nn: V2 = [n[0] * sd, n[1] * sd];
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(nn[1], 0, -nn[0]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nn[0], 0, nn[1]));
    m.setPosition(p[0] + nn[0] * 0.5, g + ph, p[1] + nn[1] * 0.5);
    M.G.add('cream', crest, m);
    const disc = new THREE.CircleGeometry(0.75, 14);
    const m2 = m.clone().setPosition(p[0] + nn[0] * 0.53, g + ph + 0.85, p[1] + nn[1] * 0.53);
    M.G.add('gold', disc, m2);
    disc.dispose();
  }
  crest.dispose();
  const lamp = M.unit('box', 'lamp');
  for (const s of [-1, 1]) { const q = Q(s * (span / 2 + 0.8), 0.9); M.put(lamp, q[0], g + ph * 0.7, q[1], yaw, 0.35, 0.5, 0.35); }
}

export { type V2, type V3 };
