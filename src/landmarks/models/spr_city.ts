// SPR City, Perambur: SPR India's 63.89-acre township on the old Binny (Buckingham and Carnatic) Mills land, with the
// SPR Highliving District towers, the Mall of Madras and the Market of India wholesale centre, between Cooks Road,
// Stephenson Road and the Otteri Nullah.
//
// MAPPED (read from the record at build time): the site joins SPR CITY HIGHLIVING w217723245 and MALL OF MADRAS &
// MARKET OF INDIA w217723246 (suppression "inside"); Tower A w1091003543, Tower B w1091003542, Tower H w1091003544 and
// the Phase 2 twin Tower C, D w1545997772 on their OSM footprints; the Market of India building w1074518593 (its outline
// is a U round a 1.1 ha court that opens to the towers, which matches the developer's "2 acre central plaza"); the
// domed hall w1074518592 and the octagonal hall w1188967271 (the banquet hall) on their footprints; every satellite
// footprint the tiles leave to the model at its measured height (site sheds and cabins in the mall's construction site).
// HEIGHTS: OSM gives Towers A and B 36 levels and 144 m, Tower H and Tower C, D 45 levels and 172 m. Wikipedia's SPR
// Highliving District Towers article (from The Times of India, 30 May 2019) gives A and B 36 floors and 144 m, Tower H
// 45 floors and 172 m (172.5 m in its text); its list of tallest buildings gives A and B 38 floors and H 47 floors, and
// SPR's own press release of October 2026 calls H 47 floors. Here: three podium storeys of 4.5 m (ground and two shop
// floors), 3.3 m homes above, A and B roofs at 122.4 m with their crown frames to 144 m, H's roof at 152.1 m and its
// crown to 172 m. Google 2.5D (June 2023) reads 92 to 98 m on A, B and H: the survey saturates near 99 m everywhere in
// the city, so it cannot check them. The 2.5D reads 49 m on the satellite footprint o4f3a2dca between H and B, but a
// photograph of August 2026 from the west entrance shows nothing that tall in front of Tower B, so that reading is
// layover from the towers and the block is built as a 12 m podium; the estimated 28.7 m of oaba93ed9 is built as 10 m.
// STATE IN NOVEMBER 2026: A, B and H complete and lived in since 2020 to 2022. Tower C, D (Phase 2, 45 floors, 161 m in
// Wikipedia's list, "structure around 42nd floor") stood bare and netted near its top in the photograph of 16 August
// 2026 (Wikimedia Commons "SPR City Highliving Tower H Chennai", by Manoharhd) with the first maroon crown beams cast;
// it is drawn topped out, its top six floors an open frame in safety nets, the crown frame half built and one tower
// crane. The Mall of Madras and Market of India were still "being built" on 6 November 2026 (chennaionline.com): the
// shell stands (Google imagery 2026 shows the roof decks, round atria and site sheds) and is drawn as an unfinished frame
// with part of its cladding and glass, site sheds on the roof and in the court, one tower crane and a crawler crane.
// FROM THE PHOTOGRAPH: Towers A and H in deep maroon with stacks of punched windows, a cream band of balconies and a white
// stripe, their walls rising two storeys above the roof as an open maroon frame of posts and beams; Tower B with maroon
// corner piers and two inner piers on each long face that rise above the roof into a giant open square frame, cream
// window bays and glass-railed balconies between them; the round white-roofed hall at B's foot; a small SPR CITY sign on
// a post at the west entrance; palms, rain trees and bougainvillea along the drive.
// ILLUSTRATED: the facade rhythm, window and balcony stacks, crown member sizes, the shop floors and their generic signs,
// the podium gardens and planting, the mall's cladding pattern, the cranes and plant, the site sheds' layout, the lit
// windows. No tower names are drawn (none seen on the crowns). The Shri Ram Universal School r14529413 lies outside the
// site and stays a tile building.
// Sources: en.wikipedia.org "SPR Highliving District Towers" and "List of tallest buildings in Chennai"; Wikimedia
// Commons photograph of 16 Aug 2026 (camera 13.1022 N, 80.2527 E, looking south-east); SPR press release on ANI and The
// Tribune, 12 Oct 2026 (Chennai's tallest residential tower, 47 floors, 63-acre township); chennaionline.com, 6 Nov 2026
// (Market of India and Mall of Madras under construction, about 30 lakh sq ft, a 9-screen PVR, 1 lakh sq ft plaza);
// indiaretailing.com (Mall of Madras, 1.2 million sq ft); Chennai Updates on X, 2024 to 2026 (five floors, 300 shops,
// three parking levels, mall works ahead of the Market of India); Google satellite imagery 2026 (Airbus, Maxar); Google
// Open Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type MKey, type V2, at, axes, centreOf, compoundWall, court, facade, inset, minor, nameSign, podium,
  ringArea, ringEdges, seat, subEdgeOf, warm,
} from './_campus';
import { PRESETS, block, core, drum, plant, roofParapet } from './_modern';
import { cabins, claimed, heap, hoarding, siteRings } from './_itparks';
import { inside } from './_airport';
import { aviationTop, bareFrame, crawlerCrane, homeFace, mixerTruck, nets, rebarYard, towerCrane } from './_towersres';

const ID = {
  A: 'w1091003543', B: 'w1091003542', H: 'w1091003544', CD: 'w1545997772', MALL: 'w1074518593', DOME: 'w1074518592',
  OCT: 'w1188967271', POD_H: 'oaba93ed9-2e33-40', POD_B: 'o4f3a2dca-f8f6-4d', HIGHLIVING: 'w217723245', MALL_SITE: 'w217723246',
};
const MAROON: MKey = 'paintMaroon', CREAM: MKey = 'offwhite';
/** three podium storeys (ground and two shop floors), then the homes */
const BASE_H = 13.5, FL = 3.3;

interface Spec { floors: number; top: number; crown: 'pergola' | 'frame'; stripe?: boolean; seed: number }
const SPEC: Record<string, Spec> = {
  [ID.A]: { floors: 33, top: 144, crown: 'pergola', seed: 1 },
  [ID.B]: { floors: 33, top: 144, crown: 'frame', seed: 2 },
  [ID.H]: { floors: 42, top: 172, crown: 'pergola', stripe: true, seed: 3 },
};

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2018);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const towers: V2[][] = [];

  // ---------------------------------------------------------------- Towers A, B and H (complete)
  for (const id of [ID.A, ID.B, ID.H]) {
    const r = ring(id);
    if (!r) { notes.push(`${id} not in the record.`); continue; }
    done.add(id);
    towers.push(r);
    sprTower(C, r, SPEC[id]);
  }

  // ---------------------------------------------------------------- Tower C, D (Phase 2, topped out, crown going up)
  const cd = ring(ID.CD);
  if (cd) { done.add(ID.CD); towers.push(cd); twinTower(C, cd); } else notes.push('Tower C, D w1545997772 not in the record.');

  // ---------------------------------------------------------------- the podium blocks between the towers
  for (const [id, h] of [[ID.POD_H, 10.0], [ID.POD_B, 12.0]] as [string, number][]) {
    const r = ring(id);
    if (!r) continue;
    done.add(id);
    const st = seat(M, r);
    podium(C, r, st.y, h, { facade: (e) => (e.len > 6 ? shops : null), body: MAROON, deck: 'stone', lawn: 0.55, trees: 0.5, palms: false });
  }

  // ---------------------------------------------------------------- the domed hall and the octagonal banquet hall
  const dome = ring(ID.DOME);
  if (dome) { done.add(ID.DOME); domedHall(C, dome, kit.feature(lm, ID.DOME)?.bh ?? 17.2); }
  const oct = ring(ID.OCT);
  if (oct) { done.add(ID.OCT); octagonHall(C, oct, kit.feature(lm, ID.OCT)?.bh ?? 9.9); }

  // ---------------------------------------------------------------- the Market of India and Mall of Madras (shell)
  const mallRing = ring(ID.MALL);
  const mallSite = ring(ID.MALL_SITE);
  if (mallRing) { done.add(ID.MALL); mall(C, mallRing, kit.feature(lm, ID.MALL)?.bh ?? 32.6); } else notes.push('Market of India w1074518593 not in the record.');

  // ---------------------------------------------------------------- every other footprint the tiles leave to the model
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    const h = f.bh ?? f.h ?? 4;
    const c = centreOf(f.ring);
    if (mallSite && inside(c, mallSite) && h < 10) {
      // the construction site's stores, cabins and labour sheds: sheet roofs
      block(M, f.ring, Math.max(2.6, h), 'shed', { roof: M.rand() < 0.5 ? 'roofBlue' : 'roofRed', wall: M.rand() < 0.5 ? 'white' : 'cladding' });
    } else minor(C, f.ring, h, { wall: 'offwhite' });
  }

  // ---------------------------------------------------------------- grounds: courts and planting round the towers
  const [ra, rb, rh] = [ring(ID.A), ring(ID.B), ring(ID.H)];
  if (ra && rb && rh) {
    // the garden court between the three towers (imagery: lawns, paths and trees between A, B and H)
    const ca = centreOf(ra), cb = centreOf(rb), ch = centreOf(rh);
    const mid: V2 = [(ca[0] + cb[0] + ch[0]) / 3, (ca[1] + cb[1] + ch[1]) / 3];
    const ax = axes(rb);
    const courtRing = [ax.P(-20, -18), ax.P(20, -18), ax.P(20, 18), ax.P(-20, 18)].map((p) => [p[0] - ax.c[0] + mid[0], p[1] - ax.c[1] + mid[1]] as V2);
    if (!towers.some((t) => courtRing.some((p) => inside(p, inset(t, -3))))) court(C, courtRing, { paths: 3, trees: 0.45, palms: 0.35, hedge: true });
  }
  // palms and rain trees round every tower, clear of the buildings
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r).map((x) => inset(x.ring!, -2.5));
  for (const t of towers) {
    for (const e of ringEdges(inset(t, -9), 6)) {
      for (let u = 4; u < e.len - 3; u += 15) {
        const p = at(e, u);
        if (blds.some((b) => inside(p, b)) || !sites.some((s) => inside(p, inset(s, 4)))) continue;
        if (mallRing && inside(p, inset(mallRing, -12))) continue;
        if (M.rand() < 0.4) C.grove.palm(p[0], p[1], 8 + M.rand() * 3); else C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.4);
      }
    }
  }

  // ---------------------------------------------------------------- boundary: the township wall, the mall hoarding, the sign
  const hl = ring(ID.HIGHLIVING);
  const shared = (other: V2[] | null) => (a: V2, b: V2) => !!other && [a, b].every((p) => other.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5));
  if (hl) {
    const sh = shared(mallSite);
    for (let i = 0; i < hl.length; i++) {
      const a = hl[i], b = hl[(i + 1) % hl.length];
      if (sh(a, b) || Math.hypot(b[0] - a[0], b[1] - a[1]) < 2) continue;
      compoundWall(C, [a, b], { h: 1.8, mat: 'cream', rail: false, step: 14 });
    }
  }
  if (mallSite) {
    const sh = shared(hl);
    for (let i = 0; i < mallSite.length; i++) {
      const a = mallSite[i], b = mallSite[(i + 1) % mallSite.length];
      if (sh(a, b) || Math.hypot(b[0] - a[0], b[1] - a[1]) < 2) continue;
      hoarding(C, [a, b], { h: 6.0, mat: 'paintBlue', band: 'white', panel: 14 });
    }
  }
  // the SPR CITY sign at the west entrance from Cooks Road (the photograph's viewpoint), facing the drive
  nameSign(C, 'SPR CITY', { kind: 'wall', at: [61, 177], n: [0, 1], h: 0.55, mat: 'white@0.8', wallMat: 'black', two: false });

  C.build(group);
  notes.unshift('SPR City: Towers A and B (36 floors, 144 m) and H (45 floors, 172 m) on their OSM footprints in maroon and cream with their open frame crowns, the Phase 2 twin Tower C, D topped out at 45 floors with its crown half built, nets and a tower crane, and the Market of India and Mall of Madras as an unfinished shell round its central court. Facade rhythm, crown members, cladding pattern, cranes, sheds and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== the Highliving towers

/** the shop floors: glazed fronts with generic lit signs (B block's supermarket, the podium shops) */
const shops = { ...PRESETS.retail, wall: MAROON, fasciaMat: 'darkSteel' as MKey, floor: 4.5, pier: 9 };

function sprTower(C: Campus, ring: V2[], o: Spec) {
  const M = C.M, st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const podTop = y0 + BASE_H, roof = podTop + o.floors * FL, top = y0 + o.top;
  M.G.walls(MAROON, ring, base, roof + 1.0);
  roofParapet(M, ring, roof, 1.0, { roof: 'concrete', wall: MAROON, coping: MAROON });
  const ax = axes(ring);
  for (const e of ringEdges(ring, 3)) {
    // podium: shop glass on the ground floor, two glazed shop floors above
    facade(M, e, y0, y0 + 4.5, shops);
    facade(M, e, y0 + 4.5, podTop, { kind: 'curtain', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.65, mode: 'retail', floor: 4.5, bay: 3.2,
      mullion: 3.2, frame: 'darkSteel', band: 0.7, spandrel: MAROON, wall: MAROON, off: 0.07 });
    const long = e.len > (ax.u1 - ax.u0) * 0.8;
    if (o.crown === 'frame') framedFace(M, e, podTop, roof, long, o.seed);
    else maroonFace(M, e, podTop, roof, long, !!o.stripe, o.seed);
  }
  if (o.crown === 'frame') frameCrown(M, ring, roof, top);
  else pergolaCrown(M, ring, roof, top);
  // lift machine rooms and tanks on the roof
  const c = centreOf(ring);
  core(M, c[0], c[1], Math.min(12, (ax.u1 - ax.u0) * 0.3), Math.min(7, (ax.v1 - ax.v0) * 0.3), roof, 5.5, { mat: CREAM, yaw: -ax.ang });
  plant(M, inset(ring, 5), roof, { density: 0.18, kinds: ['tank', 'ahu'], avoid: [[c, 8]] });
}

/**
 * Towers A and H: maroon walls with stacks of small punched windows, a cream band of balconies off the middle of each
 * face and, on H, a white stripe beside it running the full height.
 */
function maroonFace(M: C_M, e: Edge, y0: number, y1: number, long: boolean, stripe: boolean, seed: number) {
  const L = e.len;
  const b0 = L * (long ? 0.38 : 0.3), b1 = L * (long ? 0.72 : 0.7);
  // the maroon parts: windows in stacks
  const win = { kind: 'punched' as const, wall: MAROON, glass: 'darkGlass' as MKey, lit: warm('darkGlass'), share: 0.36, mode: 'home' as const, floor: FL, bay: 3.3, win: [1.1, 1.6] as [number, number], sillH: 0.8, margin: 0.6 };
  if (b0 > 3) facade(M, subEdgeOf(e, 0, b0), y0, y1, win);
  if (L - b1 > 3) facade(M, subEdgeOf(e, b1, L), y0, y1, win);
  // the cream balcony band
  M.wallQuad(CREAM, e, b0, b1, y0, y1, 0.03);
  homeFace(M, subEdgeOf(e, b0, b1), y0, y1, { wall: CREAM, floor: FL, bay: 3.3, win: [1.7, 1.7], balcony: 0.4, bdepth: 1.4, slab: CREAM, rail: 'glass', margin: 0.4, share: 0.42 });
  if (stripe) M.wallBox('white', e, b1 + 0.3, b1 + 1.9, y0 - 4.5, y1 + 1.0, 0.5);
  void seed;
}

/**
 * Tower B: maroon corner piers (and two inner piers on each long face) with cream window bays and glass-railed balconies
 * between them, the projecting bays as cream fins.
 */
function framedFace(M: C_M, e: Edge, y0: number, y1: number, long: boolean, seed: number) {
  const L = e.len, pw = Math.min(5, L * 0.14), iw = 3.8;
  const piers: [number, number][] = [[0, pw], [L - pw, L]];
  if (long) piers.push([L / 3 - iw / 2, L / 3 + iw / 2], [(2 * L) / 3 - iw / 2, (2 * L) / 3 + iw / 2]);
  piers.sort((a, b) => a[0] - b[0]);
  for (let k = 0; k + 1 < piers.length; k++) {
    const u0 = piers[k][1], u1 = piers[k + 1][0];
    if (u1 - u0 < 2) continue;
    M.wallQuad(CREAM, e, u0, u1, y0, y1, 0.03);
    homeFace(M, subEdgeOf(e, u0, u1), y0, y1, { wall: CREAM, floor: FL, bay: 3.1, win: [1.6, 1.7], balcony: k === 1 ? 0.45 : 0.18, bdepth: 1.5, slab: CREAM, rail: 'glass',
      fin: 0.65, finMat: CREAM, margin: 0.3, share: 0.42 });
  }
  // the piers stand proud of the bays, with a slot window per floor
  for (const [u0, u1] of piers) {
    M.wallBox(MAROON, e, u0, u1, y0 - 4.5, y1 + 0.5, 0.9);
    if (u1 - u0 > 3.2) for (let y = y0 + 0.9; y + 1.6 < y1; y += FL) M.wallQuad(M.rand() < 0.3 ? warm('darkGlass') : 'darkGlass', e, (u0 + u1) / 2 - 0.4, (u0 + u1) / 2 + 0.4, y, y + 1.5, 0.95);
  }
  void seed;
}

/**
 * H and A: the maroon walls continue above the roof as an open frame of thick piers (wider at the corners) and two tiers
 * of deep beams with a projecting slab, closed by a deeper top beam (the photograph of August 2026).
 */
function pergolaCrown(M: C_M, ring: V2[], roof: number, top: number) {
  const H = top - roof;
  for (const e of ringEdges(ring, 3)) {
    const n = Math.max(2, Math.round(e.len / 12));
    for (let k = 0; k <= n; k++) {
      const end = k === 0 || k === n, w = end ? 3.0 : 2.0;
      const u = Math.min(e.len - w / 2, Math.max(w / 2, (k * e.len) / n));
      M.wallBox(MAROON, e, u - w / 2, u + w / 2, roof, top - 1.8, 2.0, -1.1);
    }
    for (const f of [0.36, 0.7]) {
      const y = roof + H * f;
      M.wallBox(MAROON, e, 0, e.len, y - 0.8, y + 0.8, 2.0, -1.1);
      M.wallBox(MAROON, e, 0, e.len, y - 1.05, y - 0.8, 0.9, 0.9);
    }
    M.wallBox(MAROON, e, -0.2, e.len + 0.2, top - 1.8, top, 2.1, -1.1);
  }
  aviationTop(M, ring, top, 4);
}

/** B: the corner and inner piers rise above the roof into a giant open frame closed by a deep top beam (open to the sky). */
function frameCrown(M: C_M, ring: V2[], roof: number, top: number) {
  const bh = 3.2;
  const es = ringEdges(ring, 3);
  const L0 = Math.max(...es.map((e) => e.len));
  for (const e of es) {
    const L = e.len, pw = Math.min(5, L * 0.14), iw = 3.8, long = L > L0 * 0.8;
    const posts: [number, number][] = [[0, pw], [L - pw, L]];
    if (long) posts.push([L / 3 - iw / 2, L / 3 + iw / 2], [(2 * L) / 3 - iw / 2, (2 * L) / 3 + iw / 2]);
    // the piers continue the facade's proud maroon piers (0.9 m out) and are 2.5 m deep
    for (const [u0, u1] of posts) M.wallBox(MAROON, e, u0, u1, roof + 0.5, top - bh + 0.1, 2.5, -1.6);
    M.wallBox(MAROON, e, -0.9, L + 0.9, top - bh, top, 2.5, -1.6);
  }
  aviationTop(M, ring, top + 0.1, 4);
}

// ================================================================================================== Tower C, D

/**
 * The Phase 2 twin on its cruciform footprint: plastered grey and white with recessed balconies to the 39th floor, the
 * top six floors an open concrete frame in safety nets, the first maroon crown posts and beams on one wing, a tower
 * crane tied to its south face.
 */
function twinTower(C: Campus, ring: V2[]) {
  const M = C.M, st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const podTop = y0 + BASE_H, roof = podTop + 42 * FL, frameFrom = roof - 6 * FL;
  M.G.walls('concrete', ring, base, frameFrom);
  for (const e of ringEdges(ring, 2.5)) {
    facade(M, e, y0, podTop, { kind: 'parking', wall: 'concrete', floor: 4.5, bay: 6, glass: 'darkConcrete' });
    if (e.len < 4) { M.wallQuad('stone', e, 0, e.len, podTop, frameFrom, 0.03); continue; }
    stackFace(M, e, podTop, frameFrom, { floor: FL, bay: 3.4, stack: 'darkConcrete', band: 'concrete', w: 1.6 });
  }
  bareFrame(M, ring, frameFrom, roof, { floor: FL, bay: 4.5, netFloors: 0, recess: 1.4, walled: 0.45, wallMat: 'stone' });
  // the crown: maroon posts on the north wing (cast by August 2026), bare posts and nets on the south wing
  const ax = axes(ring);
  const cTop = roof + 12;
  for (const e of ringEdges(ring, 4)) {
    const mpt = at(e, e.len / 2);
    const northWing = ax.U(mpt)[0] < 0;
    for (const u of [0.6, e.len - 0.6]) {
      const p = at(e, u, -0.6);
      M.G.box(northWing ? MAROON : 'concrete', p[0], roof + (cTop - roof) / 2, p[1], 1.2, cTop - roof, 1.2, -Math.atan2(e.t[1], e.t[0]));
    }
    if (northWing) {
      const a = at(e, 0.2, -0.6), b = at(e, e.len - 0.2, -0.6);
      M.G.beam(MAROON, [a[0], cTop - 0.8, a[1]], [b[0], cTop - 0.8, b[1]], 1.2, 1.6);
    }
  }
  nets(M, ring, roof - FL, roof + 2.0, { mat: 'darkSteel', gaps: 0.3 });
  aviationTop(M, ring, cTop, 6);
  // the tower crane beside the south wing, tied to the building, its jib over the roof
  const sw = ax.P(ax.u1 + 9, 0);
  const toward: V2 = [ax.c[0] - sw[0], ax.c[1] - sw[1]];
  const d = Math.hypot(toward[0], toward[1]) || 1;
  towerCrane(M, sw, y0, roof + 14 - y0, { jib: 55, counter: 17, yaw: Math.atan2(toward[1], toward[0]) + 0.5, tieDir: [toward[0] / d, toward[1] / d], reach: 8.5, every: 26 });
}

/**
 * A cheap facade for a tower still being finished (no lights inside): dark window stacks the full height crossed by a
 * plastered band at every floor, so the windows read without one quad per window.
 */
function stackFace(M: C_M, e: Edge, y0: number, y1: number, o: { floor: number; bay: number; stack: MKey; band: MKey; w: number }) {
  const nb = Math.floor((e.len - 1.0) / o.bay);
  if (nb < 1) return;
  const bw = (e.len - 1.0) / nb;
  for (let j = 0; j < nb; j++) {
    const uc = 0.5 + (j + 0.5) * bw, hw = Math.min(o.w, bw * 0.8) / 2;
    M.wallQuad(o.stack, e, uc - hw, uc + hw, y0 + 0.9, y1 - 0.4, 0.04);
  }
  const n = Math.max(1, Math.round((y1 - y0) / o.floor)), fh = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const y = y0 + i * fh;
    // one band per floor: the spandrel over a window row and the sill zone of the next
    M.wallQuad(o.band, e, 0, e.len, y + 2.5, Math.min(y1, y + fh + 0.85), 0.07);
  }
}

// ================================================================================================== halls

/** The domed hall: a square white block of two storeys under a broad white dome on radial ribs (Google imagery). */
function domedHall(C: Campus, ring: V2[], h: number) {
  const M = C.M, st = seat(M, ring), y0 = st.y, wall = 9.0;
  mass(C, ring, y0, y0 + wall);
  const ax = axes(ring), c = ax.c;
  const a = Math.min(ax.u1 - ax.u0, ax.v1 - ax.v0) * 0.44, rise = Math.max(3, h - wall);
  const R = (a * a + rise * rise) / (2 * rise), th = Math.asin(Math.min(1, a / R));
  const T = C.kit.THREE;
  const g = new T.SphereGeometry(R, 32, 7, 0, Math.PI * 2, 0, th).translate(c[0], y0 + wall + 1.0 + rise - R, c[1]);
  M.G.add('white', g);
  g.dispose();
  M.G.post('steel', c[0], c[1], y0 + wall, y0 + wall + 1.0, a, a, 32);
  // sixteen ribs, each in three straight pieces over the dome
  for (let k = 0; k < 16; k++) {
    const t = (k / 16) * Math.PI * 2;
    const pts: [number, number, number][] = [];
    for (let j = 0; j <= 3; j++) {
      const phi = th * (1 - j / 3), r = R * Math.sin(phi), y = y0 + wall + 1.0 + rise - R + R * Math.cos(phi);
      pts.push([c[0] + Math.cos(t) * r, y + 0.08, c[1] + Math.sin(t) * r]);
    }
    for (let j = 0; j < 3; j++) M.G.beam('cladding', pts[j], pts[j + 1], 0.35, 0.25);
  }
  M.G.post('white', c[0], c[1], y0 + wall + 1.0 + rise - 0.2, y0 + wall + 1.0 + rise + 0.9, 2.2, 1.6, 12);
}

/** The octagonal banquet hall: white walls with a glazed band, a raised octagonal lantern in the middle of the roof. */
function octagonHall(C: Campus, ring: V2[], h: number) {
  const M = C.M, st = seat(M, ring), y0 = st.y, wall = Math.max(5, h - 2.4);
  mass(C, ring, y0, y0 + wall);
  const lan = inset(ring, Math.min(9, Math.sqrt(ringArea(ring)) * 0.3));
  M.G.walls(warm('glass'), lan, y0 + wall, y0 + h - 0.4);
  M.G.prism('white', inset(lan, -0.6), y0 + h - 0.4, y0 + h, 'white');
}

/** A plain white two-storey hall body with a glazed band and a parapet. */
function mass(C: Campus, ring: V2[], y0: number, y1: number) {
  const M = C.M, st = seat(M, ring);
  M.G.walls('white', ring, st.lo - 1.5, y1 + 0.8);
  roofParapet(M, ring, y1, 0.8, { roof: 'white', wall: 'white', coping: 'white' });
  for (const e of ringEdges(ring, 3)) {
    facade(M, e, y0, y0 + 4.4, { ...PRESETS.retail, wall: 'white', fasciaMat: 'white', share: 0.8, pier: 9 });
    if (y1 - y0 > 6) facade(M, e, y0 + 4.6, y1 - 0.4, { kind: 'ribbon', wall: 'white', spandrel: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.6, mode: 'retail', floor: y1 - y0 - 5, band: 0.8, bay: 4 });
  }
}

// ================================================================================================== the mall shell

/**
 * The Market of India and Mall of Madras as they stand: the U-shaped shell at its measured height round the central
 * court, six tall floors of slab edges and columns with part of the cladding and glass in place, glazed drums over the
 * two round atria (Google imagery), site sheds and plant on the roof, a tower crane on the east wing, a crawler crane and
 * a site yard in the court.
 */
function mall(C: Campus, ring: V2[], h: number) {
  const M = C.M, st = seat(M, ring), y0 = st.y, top = y0 + h;
  M.G.walls('darkConcrete', ring, st.lo - 1.5, top + 1.2);
  roofParapet(M, ring, top, 1.2, { roof: 'concrete', wall: 'concrete', coping: 'concrete' });
  const north = C.kit.toLocal(C.lm, C.lm.x, C.lm.z - 1), o0 = C.kit.toLocal(C.lm, C.lm.x, C.lm.z);
  const nv: V2 = [north[0] - o0[0], north[1] - o0[1]];
  const east = C.kit.toLocal(C.lm, C.lm.x + 1, C.lm.z), ev: V2 = [east[0] - o0[0], east[1] - o0[1]];
  for (const e of ringEdges(ring, 2)) {
    // the road faces (north on Stephenson Road, west towards Cooks Road) are furthest on
    const roadSide = e.n[0] * nv[0] + e.n[1] * nv[1] > 0.6 || -(e.n[0] * ev[0] + e.n[1] * ev[1]) > 0.6;
    shellFace(M, e, y0, top, roadSide ? 2.4 + M.rand() * 1.4 : 0.5 + M.rand() * 1.2);
  }
  // the wings: points well inside the roof, sorted by how far they lie west, east and north (the U opens to the south)
  const ax = axes(ring);
  const deep = inset(ring, 14), cand: V2[] = [];
  for (let u = ax.u0; u <= ax.u1; u += 6) for (let v = ax.v0; v <= ax.v1; v += 6) { const p = ax.P(u, v); if (inside(p, deep)) cand.push(p); }
  const wingAt = (d: V2, share: number): V2 | null => {
    if (!cand.length) return null;
    const by = [...cand].sort((a, b) => (b[0] * d[0] + b[1] * d[1]) - (a[0] * d[0] + a[1] * d[1]));
    const pick = by.slice(0, Math.max(1, Math.round(by.length * share)));
    return centreOf(pick.length >= 3 ? pick : [pick[0], pick[0], pick[0]]);
  };
  const west: V2 = [-ev[0], -ev[1]];
  // the two round atria: glazed drums on the roofs of the west and east wings (Google imagery 2026)
  const atria: V2[] = [];
  for (const d of [west, ev]) {
    const p = wingAt(d, 0.12);
    if (!p || !inside(p, inset(ring, 12))) continue;
    atria.push(p);
    drum(M, p, 11, top, top + 5.5, { glass: 'glass', lit: warm('glass'), share: 0.2, frame: 'steel', mullion: 2.2, floor: 5.5, cap: 'dome', capMat: 'glass@0.25' });
  }
  // site sheds with red and blue sheet roofs, stores and rebar on the roof deck (Google imagery 2026)
  const roofIn = inset(ring, 6);
  for (let k = 0; k < 14; k++) {
    const p = ax.P(ax.u0 + (ax.u1 - ax.u0) * M.rand(), ax.v0 + (ax.v1 - ax.v0) * M.rand());
    if (!inside(p, roofIn) || atria.some((a) => Math.hypot(a[0] - p[0], a[1] - p[1]) < 16)) continue;
    const w = 8 + M.rand() * 10, d = 5 + M.rand() * 4, yaw = -ax.ang;
    M.G.box(M.rand() < 0.6 ? 'white' : 'cladding', p[0], top + 1.4, p[1], w, 2.8, d, yaw);
    M.G.box(M.rand() < 0.6 ? 'roofRed' : 'roofBlue', p[0], top + 2.95, p[1], w + 0.6, 0.3, d + 0.6, yaw);
  }
  plant(M, inset(ring, 10), top, { density: 0.12, kinds: ['ahu', 'chiller', 'tank'], avoid: atria.map((a) => [a, 15] as [V2, number]) });
  // work lights along the roof edge
  for (const e of ringEdges(ring, 20)) for (let u = 10; u < e.len - 5; u += 30) {
    const p = at(e, u, -1.0);
    M.G.post('darkSteel', p[0], p[1], top + 1.2, top + 6, 0.08, 0.06, 4);
    M.G.box('lamp', p[0], top + 6.1, p[1], 0.8, 0.3, 0.5);
  }
  // the tower crane on the north wing's roof (on Stephenson Road), its jib over the court; then the court's site yard
  const nw = wingAt(nv, 0.1);
  if (nw && inside(nw, ring)) towerCrane(M, nw, top, 22, { jib: 52, counter: 16, yaw: Math.atan2(-nv[1], -nv[0]) + 0.35, mat: 'paintYellow' });
  // the court: the open plaza in the U (outside the outline but inside its bounding box)
  const courtPts: V2[] = [];
  for (let k = 0; k < 400 && courtPts.length < 6; k++) {
    const p = ax.P(ax.u0 + (ax.u1 - ax.u0) * M.rand(), ax.v0 + (ax.v1 - ax.v0) * M.rand());
    if (inside(p, inset(ring, -6))) continue;
    const box = [ax.P(ax.u0 + 8, ax.v0 + 8), ax.P(ax.u1 - 8, ax.v0 + 8), ax.P(ax.u1 - 8, ax.v1 - 8), ax.P(ax.u0 + 8, ax.v1 - 8)];
    if (!inside(p, box)) continue;
    if (courtPts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 18)) continue;
    courtPts.push(p);
  }
  const yaw = ax.ang;
  courtPts.forEach((p, i) => {
    if (i === 0) crawlerCrane(M, p[0], p[1], yaw + 0.6, { boom: 42, angle: 1.1 });
    else if (i === 1) rebarYard(M, p[0], p[1], yaw, { lx: 16, lz: 9 });
    else if (i === 2) cabins(C, p[0], p[1], -yaw, 4, { wall: 'white', roof: 'roofBlue' });
    else if (i === 3) { heap(C, p, 5, 2.2, { mat: 'sand' }); heap(C, [p[0] + 7, p[1] + 3], 3.5, 1.6, { mat: 'stone' }); }
    else mixerTruck(M, p[0], p[1], yaw + i);
  });
}

/**
 * One face of the shell, its cladding work rising floor by floor: the floors below the progress line clad in light
 * panels with runs of blue glass, the floor at the line clad part of the way along, the floors above an open frame
 * (slab edges, columns, the dark inside), green netting on part of the top floor.
 */
function shellFace(M: C_M, e: Edge, y0: number, top: number, progress: number) {
  const n = Math.max(1, Math.round((top - y0) / 5.5)), fh = (top - y0) / n;
  const nb = Math.max(1, Math.round(e.len / 8)), bw = e.len / nb;
  const col = M.unit('fin', 'concrete');
  const done = Math.floor(progress), frac = progress - done;
  // the glazed runs: groups of bays, the same on every clad floor (curtain-wall zones)
  const glazed: boolean[] = [];
  for (let j = 0; j < nb; j++) glazed.push(j > 0 && glazed[j - 1] ? M.rand() < 0.7 : M.rand() < 0.22);
  for (let i = 0; i < n; i++) {
    const ya = y0 + i * fh;
    const cladTo = i < done ? e.len : i === done ? e.len * frac : 0;
    if (cladTo > 0.5) {
      // clad and glazed bays up to cladTo
      for (let j = 0; j < nb; j++) {
        const u0 = j * bw, u1 = Math.min(cladTo, (j + 1) * bw);
        if (u1 - u0 < 0.5) break;
        const g = glazed[j];
        M.wallQuad(g ? (i === 0 ? 'darkGlass' : 'glassBlue') : j % 3 === 1 ? 'cladding' : CREAM, e, u0, u1, ya, ya + fh, 0.12);
      }
      if (!glazed.every((g) => g)) M.wallQuad('steel', e, 0, cladTo, ya + fh - 0.35, ya + fh - 0.05, 0.16);
    }
    if (cladTo < e.len - 0.5) {
      M.wallQuad('asphalt', e, cladTo, e.len, ya + 0.6, ya + fh, 0.06);
      M.wallBox('concrete', e, cladTo, e.len, ya - 0.05, ya + 0.65, 0.3);
    }
    if (i === n - 1 && e.len > 20 && cladTo < e.len) {
      const a = Math.max(cladTo, e.len * M.rand() * 0.5), b = Math.min(e.len, a + e.len * (0.25 + M.rand() * 0.3));
      if (b - a > 4) M.wallQuad('green', e, a, b, ya + 0.6, top + 1.2, 0.9);
    }
  }
  M.wallBox('concrete', e, 0, e.len, top - 0.1, top + 1.2, 0.35);
  // the columns show only on the open part
  for (let j = 0; j <= nb; j++) {
    const u = Math.min(e.len - 0.3, Math.max(0.3, j * bw));
    const from = u < e.len * (done < n ? 1 : 0) ? y0 + Math.min(n, done + (u < e.len * frac ? 1 : 0)) * fh : y0;
    if (top - from < 1) continue;
    const p = at(e, u, 0.05);
    M.onWall(col, p[0], from, p[1], e.n, 0.7, top - from + 1.1, 0.45);
  }
}

type C_M = Campus['M'];
