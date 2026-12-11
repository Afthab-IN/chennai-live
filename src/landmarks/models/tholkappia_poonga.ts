// Tholkappia Poonga, the Adyar Eco Park (OSM way 32256323, "Tholkappiar Ecological Park"): the restored Adyar Creek
// wetland on about 58 acres between Dr D. G. S. Dhinakaran Salai (Greenways Road), TP Scheme Road, South Canal Bank Road
// and Santhome High Road, opened in 2011 by the Chennai Rivers Restoration Trust (CRRT) and renamed Tholkappia Poonga in
// July 2021. Closed for a Rs 42.45 crore renovation from 2023 and reopened on 24 October 2025 with a new entrance arch,
// compound wall with arches, watch tower, viewing decks, visitor centre, cafeteria, toilets, amphitheatre and children's
// area; visits are by booked, escorted tours and walkers' passes, and it closes at 6 pm.
//
// MAPPED (read from the record at build time):
//   - the outline w32256323: on Greenways Road the 2025 wall with large lit arches, on the other roads a grille, by the
//     houses of Karpagam Avenue a plain wall; the gates where the drive w211638792 meets Greenways Road (the welcome arch
//     at its east end, a side gate at its west end);
//   - the two creek lakes the tiles draw (w211638794 in the west lung, w111749099 along South Canal Bank Road): reeds and
//     mangroves along their margins;
//   - the footpaths w211638790, w211638786, w211638789, w211638783 (solar lamps, interpretation huts along the trail) and
//     a timber footbridge wherever a mapped path crosses mapped water; the Karpagam Avenue footbridge w24339597 (concrete
//     deck, timber trellis rails, solar lamps) and the small footway bridge w1251580717;
//   - every building and satellite footprint the tiles leave to the model: the Amphi Theatre w1371040972 (an open
//     amphitheatre), the Temple w1371040974 (a small shrine facing east on its peninsula), the cafeteria, visitor centre and
//     toilet block by the gate (oa9134879, od10c1c22, ob57dbf23), the education centre buildings in the north-west
//     (o2a5d29e0, odc887d8a, oc981b3a5), the huts along Greenways Road and the sheds elsewhere, at their measured heights;
//   - from OSM but not in the record (placed by model-frame position): the viewpoint w1371040975 by the west lake (built as
//     the watch tower), the viewpoint node n12698047381 (a viewing deck over the water) and the Children Playground
//     w1371040973.
// FROM REFERENCES: the 2025 works list and the reopening (CRRT redevelopment page; DT Next 25 Oct 2025; Mylapore Times
//   Apr-Oct 2025: "massive new boundary wall with large arches and mod lighting", "huge welcome arch with lit signs"); the
//   Tamil name board of July 2021 (Malaimurasu, Webdunia); the education centre's red-headed vulture weather vane and the
//   themed interpretation huts (Madras Musings 2010); the 3.2 km trail, mangroves and reeds (CRRT, Wikipedia).
// ILLUSTRATED: the forms of the arch, wall, tower (its 14 m height), decks, huts and buildings; which footprint is which
//   building; the lamps, reeds and mangroves. The watch tower's real height and material were not found. The park's
//   trees are the city's illustrated trees; the GCC skywalk at the Pattinapakkam end is not modelled (its place and form
//   were not found).
// Sources: OSM (including the 25 Mar 2025 mapper's edits); Google Open Buildings 2.5D; Esri World Imagery; CRRT pages
//   (Phase I, Phase II, redevelopment, visitor and walker instructions); Wikipedia "Tholkappia Poonga" (Sep 2026); DT Next
//   (25 Oct 2025); Mylapore Times (2025-2026); Dinakaran (2024-2025); Madras Musings (2010).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, type V3, at, centreOf, ringArea, ringEdges } from './_campus';
import { medSite, gateOn, signText } from './_medcampus';
import { boundary, shrine } from './_univ';
import { archBand } from './_memorial';
import { inside } from './_airport';
import { Net, lineDist, playground, resample, zooHouse } from './_zoo';
import { amphitheatre, footbridge, grille, hut, lampsAlong, shrubs, stations, watchTower } from './_leisure';

const ID = {
  WEST: 'w211638794', NORTH: 'w111749099', GATE_ROAD: 'w211638792', GREENWAYS: 'w23895867', KARPAGAM: 'w24339597', SMALLBRIDGE: 'w1251580717',
  AMPHI: 'w1371040972', TEMPLE: 'w1371040974',
  CAFE: 'oa9134879-a521-42', VISITOR: 'od10c1c22-bf78-4f', TOILET: 'ob57dbf23-d721-49',
  EDU: ['o2a5d29e0-9003-4d', 'odc887d8a-4071-49', 'oc981b3a5-8ee9-44'],
  TRAIL: ['w211638790', 'w211638786', 'w211638789', 'w211638783'],
  PUBLIC: ['w23895867', 'w24339580', 'w211649514', 'w208361476', 'w1270299695', 'w30137300', 'w724220829', 'w724220828', 'w1270299696'],
};
/** OSM parts not in the record, in the model frame (metres) */
const TOWER: V2 = [-250, 132];
const DECK: V2 = [-349.6, 12.5];
const PLAY: V2[] = [[-267.5, 171.7], [-279.4, 188.1], [-265.2, 198.5], [-253.2, 182.0]];
const NAME_TA = 'தொல்காப்பியப் பூங்கா';
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 2011);
  const { group, C, M } = S;
  const rand = M.rand, notes: string[] = [];
  const site = S.site;
  const N = new Net(0x1d2a22, 0.3);
  const waters = [S.byId(ID.WEST)?.ring, S.byId(ID.NORTH)?.ring].filter((r): r is V2[] => !!r && r.length >= 4);
  const inWater = (p: V2) => waters.some((w) => inside(p, w));
  const trail = ID.TRAIL.map((id) => S.byId(id)?.line).filter((l): l is V2[] => !!l && l.length >= 2);
  const taken: V2[][] = [];
  const free = (p: V2, pad = 1.5) => inside(p, site) && !inWater(p) && !taken.some((r) => inside(p, r) || lineDist(p, [...r, r[0]]) < pad);

  // ================================================================ the compound: the arched wall on Greenways Road, grilles, plain walls
  const greenways = S.byId(ID.GREENWAYS)?.line;
  const publics = ID.PUBLIC.map((id) => S.byId(id)?.line).filter((l): l is V2[] => !!l && l.length >= 2);
  const gMain = gateOn(S, [ID.GATE_ROAD], null, 0.4);
  const gaps: [V2, number][] = [];
  // the drive meets Greenways Road at both its ends: the welcome arch at the east end, a side gate at the west end
  const ends = crossings(S.byId(ID.GATE_ROAD)?.line, site);
  const archP = ends.length ? ends.reduce((b, p) => (p[0] > b[0] ? p : b), ends[0]) : gMain?.p;
  const sideP = ends.length > 1 ? ends.reduce((b, p) => (p[0] < b[0] ? p : b), ends[0]) : undefined;
  if (archP) gaps.push([archP, 7.5]);
  if (sideP) gaps.push([sideP, 4]);
  const inGap = (p: V2) => gaps.some(([g, r]) => Math.hypot(p[0] - g[0], p[1] - g[1]) < r + 0.3);
  let arches = 0;
  for (const e of ringEdges(site, 0.5)) {
    const mid = at(e, e.len / 2);
    const onGreenways = !!greenways && lineDist(mid, greenways) < 22;
    const onRoad = publics.some((l) => lineDist(mid, l) < 26);
    if (onGreenways) arches += archWall(S, e, gaps);
    else if (onRoad) {
      boundary(M, [e.a, e.b], 0.7, { mat: 'cream', cop: 'stone', t: 0.35, gaps, step: 25 });
      const k = Math.max(1, Math.ceil(e.len / 1.5)), runs: V2[][] = [];
      let cur: V2[] = [];
      for (let j = 0; j <= k; j++) { const p = at(e, (e.len * j) / k); if (inGap(p)) { if (cur.length > 1) runs.push(cur); cur = []; } else cur.push(p); }
      if (cur.length > 1) runs.push(cur);
      for (const r of runs) grille(M, N, [r[0], r[r.length - 1]], 1.5, { lift: 0.7, step: 3, mat: 'darkSteel' });
    } else boundary(M, [e.a, e.b], 2.2, { mat: 'cream', cop: 'stone', t: 0.3, gaps, step: 25 });
  }
  if (archP) welcomeArch(S, archP, nearestEdge(site, archP)?.n ?? [0, 1]);
  if (sideP) {
    const e = nearestEdge(site, sideP);
    if (e) for (const s of [-1, 1]) { const q = at(e, (sideP[0] - e.a[0]) * e.t[0] + (sideP[1] - e.a[1]) * e.t[1] + s * 4.4, 0), y = M.g(q[0], q[1]); M.G.box('terracotta', q[0], y + 1.3, q[1], 1.2, 3.8, 1.2, -Math.atan2(e.t[1], e.t[0])); }
  }
  notes.push(`The 2025 compound wall on Greenways Road with ${arches} large arches lit at night, the welcome arch with the name in Tamil and English where the drive w211638792 meets the road (its form and lettering illustrated), grilles on the other roads and a plain wall by the houses.`);

  // ================================================================ the buildings
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    const ring = b.ring!, h = S.hOf(b, 4);
    taken.push(ring);
    nb++;
    if (b.id === ID.AMPHI) { amphi(S, ring); continue; }
    if (b.id === ID.TEMPLE) { temple(S, ring); continue; }
    if (b.id === ID.CAFE) { zooHouse(M, ring, Math.min(h, 4.6), { wall: 'terracotta', roof: 'tile', roofMat: 'roofRed', rise: 1.8, lit: 0.8, door: 'darkGlass', trim: 'bronze' }); continue; }
    if (b.id === ID.VISITOR) { zooHouse(M, ring, Math.min(h, 4.6), { wall: 'terracotta', roof: 'tile', roofMat: 'roofRed', rise: 2.2, lit: 0.8, door: 'bronze', trim: 'cream' }); continue; }
    if (ID.EDU.includes(b.id)) {
      const r = zooHouse(M, ring, Math.min(h, 5.2), { wall: 'brick', roof: 'tile', roofMat: 'roofRed', rise: 2.0, lit: 0.6, trim: 'cream' });
      if (b.id === ID.EDU[0]) vane(S, centreOf(ring), r.top);
      continue;
    }
    zooHouse(M, ring, Math.min(h, 4.0), { wall: 'cream', roof: 'tile', roofMat: 'roofRed', lit: 0.4 });
  }
  notes.push(`${nb} mapped buildings and footprints on their outlines (kept low where the 2.5D height reads the trees over a hut): the amphitheatre, the shrine on its peninsula, the cafeteria, visitor centre and toilets by the gate, the education centre with its vulture weather vane.`);

  // ================================================================ the watch tower, the viewing deck, the children's area
  if (inside(TOWER, site)) {
    const yawT = Math.atan2(-0.6, 0.8);
    watchTower(M, TOWER, yawT, 14, { w: 5.2, leg: 'bronze', deck: 'bronze', roof: 'roofRed', rail: 'bronze', flights: 4 });
    taken.push(circle(TOWER, 5));
  }
  if (inside(DECK, site)) {
    // a timber deck on piles reaching out over the water from the bank, with a shade roof at its end
    const w = waters[0], c = w ? centreOf(w) : DECK, d = norm([c[0] - DECK[0], c[1] - DECK[1]]);
    const a: V2 = [DECK[0] - d[0] * 4, DECK[1] - d[1] * 4], b: V2 = [DECK[0] + d[0] * 9, DECK[1] + d[1] * 9];
    footbridge(M, a, b, { w: 3.0, rise: 0, deck: 'bronze', rail: 'bronze', pier: 'darkConcrete', lift: 0.9 });
    hut(M, b, 2.6, 2.8, { open: true, wall: 'bronze', roof: 'roofRed', y: M.g(b[0], b[1]) + 0.9, sides: 6, plinth: 'bronze' });
  }
  if (PLAY.every((p) => inside(p, site))) { playground(M, PLAY, rand, 5); taken.push(PLAY); }

  // ================================================================ bridges: the Karpagam Avenue footbridge, the small bridge, every path over water
  const kb = S.byId(ID.KARPAGAM)?.line;
  if (kb && kb.length >= 2) {
    const pts = kb.filter((_, i) => i === 0 || i === kb.length - 1 || inWater(kb[i]));
    for (let i = 0; i + 1 < pts.length; i++) footbridge(M, pts[i], pts[i + 1], { w: 2.6, rise: 0.8, deck: 'concrete', rail: 'bronze', pier: 'darkConcrete', lattice: true, lift: 0.6, lamps: 4 });
    notes.push('The Karpagam Avenue footbridge on its mapped line: a concrete deck with timber trellis rails and solar lamps.');
  }
  const sb = S.byId(ID.SMALLBRIDGE)?.line;
  if (sb && sb.length >= 2) footbridge(M, sb[0], sb[sb.length - 1], { w: 2.2, rise: 0.4, deck: 'bronze', rail: 'bronze', lift: 0.5 });
  let nbr = 0;
  for (const l of trail) {
    for (const [a, b] of waterSpans(l, waters)) {
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 60) continue;
      footbridge(M, a, b, { w: 2.4, rise: 0.7, deck: 'bronze', rail: 'bronze', lift: 0.5 });
      nbr++;
    }
  }
  if (nbr) notes.push(`${nbr} timber footbridges where the mapped trail crosses the mapped water.`);

  // ================================================================ reeds and mangroves along the water, interpretation huts, lamps
  const edge: V2[] = [];
  for (const w of waters) for (const p of resample([...w, w[0]], 9)) {
    const c = centreOf(w), d = norm([c[0] - p[0], c[1] - p[1]]);
    edge.push([p[0] + d[0] * 1.6 + (rand() - 0.5) * 2, p[1] + d[1] * 1.6 + (rand() - 0.5) * 2]);
  }
  const nshr = shrubs(M, edge.filter((p) => !taken.some((r) => inside(p, r))), rand, { r0: 1.1, r1: 2.2, h: 0.7, mats: ['copper', 'green', 'roofGreen'] });
  let nh = 0;
  for (const l of trail) for (const { p, t } of stations(l, 190, 80)) {
    const q: V2 = [p[0] - t[1] * 5, p[1] + t[0] * 5];
    if (!free(q, 3)) continue;
    hut(M, q, 2.4, 2.4, { open: true, wall: 'bronze', roof: 'sand', sides: 6, finial: 'bronze', plinth: 'stone' });
    taken.push(circle(q, 3.5));
    nh++;
  }
  const nl = lampsAlong(M, trail, { step: 36, off: 1.6, head: 'solar', h: 3.6, post: 'darkSteel', avoid: (p) => !free(p, 0.6) });
  notes.push(`Reeds and mangroves (${nshr} clumps) along the creek margins, ${nh} thatched interpretation huts on the trail and ${nl} solar lamps (all illustrated).`);

  C.build(group);
  N.build(group);
  notes.unshift('Tholkappia Poonga (Adyar Eco Park), the restored creek wetland as reopened in October 2025: the welcome arch and arched wall on Greenways Road, the watch tower by the west lake, the amphitheatre, the timber bridges and the Karpagam Avenue footbridge over the mapped creek, among the city\'s trees.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ==================================================================================================== parts

type Site = ReturnType<typeof medSite>;

/** The Greenways Road wall: piers every 7.5 m with lamps, an arched opening with a grille in every bay, lit coping. */
function archWall(S: Site, e: ReturnType<typeof ringEdges>[number], gaps: [V2, number][]): number {
  const M = S.M, bay = 8.5, n = Math.max(1, Math.round(e.len / bay)), bw = e.len / n;
  const yaw = -Math.atan2(e.t[1], e.t[0]);
  const lamp = M.unit('box', 'lamp', false);
  let count = 0;
  for (let k = 0; k < n; k++) {
    const u0 = k * bw, u1 = (k + 1) * bw, um = (u0 + u1) / 2;
    const pm = at(e, um), p0 = at(e, u0);
    if (gaps.some(([g, r]) => Math.hypot(pm[0] - g[0], pm[1] - g[1]) < r + bw / 2)) continue;
    const y = M.g(pm[0], pm[1]);
    // the pier at the bay's start, with a lantern
    const yp = M.g(p0[0], p0[1]);
    M.G.box('terracotta', p0[0], yp + 1.7, p0[1], 1.0, 5.0, 1.0, yaw);
    M.G.box('cream', p0[0], yp + 4.3, p0[1], 1.2, 0.25, 1.2, yaw);
    M.put(lamp, p0[0], yp + 4.42, p0[1], 0, 0.45, 0.5, 0.45);
    // the wall either side of the arch, the arch band over the opening and the grille in it
    const span = bw - 1.0, aw = Math.min(5.6, span - 1.4);
    const ua = um - aw / 2, ub = um + aw / 2;
    for (const [a, b] of [[u0 + 0.45, ua], [ub, u1 - 0.45]] as [number, number][]) {
      if (b - a < 0.2) continue;
      const pa = at(e, a), pb = at(e, b);
      M.G.beam('cream', [pa[0], y + 1.2, pa[1]], [pb[0], y + 1.2, pb[1]], 0.45, 3.6);
    }
    archBand(S.C.P, 'terracotta', pm[0], y + 0.4, pm[1], Math.atan2(e.n[0], e.n[1]), aw / 2 + 0.4, 3.9, 0.5, 0.55, { seg: 8 });
    const gl = at(e, ua + 0.1), gr = at(e, ub - 0.1);
    M.G.beam('cream', [gl[0], y - 0.3, gl[1]], [gr[0], y - 0.3, gr[1]], 0.4, 1.4);
    // the opening: dark bars in the arch (cheap: three vertical bars and a cross bar)
    for (let j = 1; j <= 3; j++) {
      const q = at(e, ua + (aw * j) / 4);
      M.G.beam('darkSteel', [q[0], y + 0.4, q[1]], [q[0], y + 3.5, q[1]], 0.06, 0.06);
    }
    M.G.beam('darkSteel', [gl[0], y + 2.0, gl[1]], [gr[0], y + 2.0, gr[1]], 0.05, 0.05);
    // the lit coping strip
    const ca = at(e, u0 + 0.45, 0.22), cb = at(e, u1 - 0.45, 0.22);
    M.G.beam('white@0.55', [ca[0], y + 3.06, ca[1]], [cb[0], y + 3.06, cb[1]], 0.06, 0.08);
    // the arch's lit outline (the 'mod lighting'): a strip just inside the arch band
    litArc(M, pm, y + 0.4, e.n, aw / 2 - 0.05, 3.42, 0.3);
    count++;
  }
  return count;
}

/** The welcome arch over the drive: two broad laterite pylons and a granite-faced arch band with the name, lit at night. */
function welcomeArch(S: Site, p: V2, n: V2) {
  const { M, C, group } = S;
  const t: V2 = [n[1], -n[0]], y = M.g(p[0], p[1]), yaw = -Math.atan2(t[1], t[0]);
  const span = 12, ang = Math.atan2(n[0], n[1]);
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (span / 2 + 1.3), p[1] + t[1] * s * (span / 2 + 1.3)];
    M.G.box('darkGranite', q[0], y - 0.1, q[1], 3.4, 1.0, 2.8, yaw);
    M.G.box('terracotta', q[0], y + 4.4, q[1], 2.8, 8.4, 2.2, yaw);
    M.G.box('cream', q[0], y + 8.75, q[1], 3.2, 0.35, 2.6, yaw);
    M.put(M.unit('box', 'lamp', false), q[0], y + 8.95, q[1], 0, 0.7, 0.6, 0.7);
  }
  // the arch band springing from the pylons, the name band across it
  archBand(C.P, 'cream', p[0], y + 8.5, p[1], ang, span / 2 + 2.8, 3.8, 1.2, 2.0, { seg: 14 });
  for (const s of [1, -1]) litArc(M, p, y + 8.5, [n[0] * s, n[1] * s], span / 2 + 2.85, 3.85, 1.05);
  const b0: V3 = [p[0] - t[0] * (span / 2 + 0.2), y + 9.4, p[1] - t[1] * (span / 2 + 0.2)], b1: V3 = [p[0] + t[0] * (span / 2 + 0.2), y + 9.4, p[1] + t[1] * (span / 2 + 0.2)];
  M.G.beam('darkGranite', b0, b1, 1.5, 2.7);
  for (const s of [1, -1]) {
    const nn: V2 = [n[0] * s, n[1] * s], q: V2 = [p[0] + nn[0] * 0.77, p[1] + nn[1] * 0.77];
    signText(C, group, NAME_TA, q, y + 10.1, nn, { h: 1.55, color: '#f6d36a', maxW: span - 0.4, glow: 0.85 });
    signText(C, group, 'THOLKAPPIA POONGA', q, y + 8.75, nn, { h: 0.95, color: '#fff7e0', maxW: span - 0.8, glow: 0.75, font: SANS });
  }
  // planting either side of the drive inside the arch
  const pts: V2[] = [];
  for (const s of [-1, 1]) for (let k = 1; k <= 4; k++) pts.push([p[0] - n[0] * k * 3.5 + t[0] * s * 6.5, p[1] - n[1] * k * 3.5 + t[1] * s * 6.5]);
  shrubs(M, pts, M.rand, { r0: 0.8, r1: 1.1, h: 0.9, mats: ['paintPink', 'green', 'paintYellow'] });
}

/** The amphitheatre on its round footprint: stepped granite seats round a stage, a sail over the stage. */
function amphi(S: Site, ring: V2[]) {
  const M = S.M, c = centreOf(ring), r = Math.sqrt(ringArea(ring) / Math.PI);
  // the stage on the side towards the drive (south, towards Greenways Road): seats face it
  const toward: V2 = [-S.F.north[0], -S.F.north[1]];
  const seatsDir: V2 = [-toward[0], -toward[1]];
  const stage: V2 = [c[0] + toward[0] * r * 0.45, c[1] + toward[1] * r * 0.45];
  amphitheatre(M, stage, seatsDir, { r0: r * 0.35, r1: r * 0.98, rows: 6, arc: Math.PI * 1.05, rise: 0.4, seat: 'granite', riser: 'darkGranite', stage: r * 0.3, stageMat: 'stone' });
  // a tensile sail over the stage on two masts
  const tt: V2 = [-toward[1], toward[0]], y = M.g(stage[0], stage[1]);
  const m0: V2 = [stage[0] + tt[0] * 5 + toward[0] * 2, stage[1] + tt[1] * 5 + toward[1] * 2], m1: V2 = [stage[0] - tt[0] * 5 + toward[0] * 2, stage[1] - tt[1] * 5 + toward[1] * 2];
  for (const m of [m0, m1]) M.G.post('steel', m[0], m[1], y - 0.3, y + 6.5, 0.14, 0.11, 6);
  const f0: V3 = [stage[0] + tt[0] * 4.5 - toward[0] * 3, y + 4.2, stage[1] + tt[1] * 4.5 - toward[1] * 3], f1: V3 = [stage[0] - tt[0] * 4.5 - toward[0] * 3, y + 4.2, stage[1] - tt[1] * 4.5 - toward[1] * 3];
  M.G.quad('membrane', [m0[0], y + 6.3, m0[1]], [m1[0], y + 6.3, m1[1]], f1, f0, [0, 1, 0], true);
}

/** The small shrine on its footprint, facing east: the kit's wayside temple scaled to the footprint, a porch in front. */
function temple(S: Site, ring: V2[]) {
  const M = S.M, c = centreOf(ring), y = Math.max(...ring.map(([x, z]) => M.g(x, z)));
  const east = S.F.east, yaw = Math.atan2(-east[1], east[0]);
  const back: V2 = [c[0] - east[0] * 2.2, c[1] - east[1] * 2.2];
  shrine(M, back, y, yaw, 1.25, { wall: 'lime', tower: 'lime', band: 'templeRed' });
  const fr: V2 = [c[0] + east[0] * 3.0, c[1] + east[1] * 3.0];
  M.G.box('granite', fr[0], y - 0.15, fr[1], 4.4, 0.9, 4.6, yaw);
  for (const [u, v] of [[-1.7, -1.8], [1.7, -1.8], [-1.7, 1.8], [1.7, 1.8]]) M.G.post('lime', fr[0] + east[0] * u - east[1] * v, fr[1] + east[1] * u + east[0] * v, y + 0.3, y + 3.0, 0.16, 0.16, 6);
  M.G.box('lime', fr[0], y + 3.15, fr[1], 4.6, 0.3, 4.8, yaw);
  M.G.box('templeRed', fr[0], y + 3.35, fr[1], 4.7, 0.12, 4.9, yaw);
}

/** A weather vane (the education centre's red-headed vulture) on a roof ridge. */
function vane(S: Site, c: V2, top: number) {
  const M = S.M;
  M.G.post('darkSteel', c[0], c[1], top - 0.2, top + 2.0, 0.04, 0.04, 4);
  M.G.box('black', c[0], top + 2.05, c[1], 0.9, 0.35, 0.2);
  M.G.box('busRed', c[0] + 0.5, top + 2.25, c[1], 0.22, 0.2, 0.16);
  M.G.box('black', c[0] - 0.1, top + 2.15, c[1], 0.5, 0.08, 1.4);
}

/** A lit strip along a half-ellipse arch (semi-axes ax across, ay up) standing at c, y, on the face off metres along n. */
function litArc(M: Site['M'], c: V2, y: number, n: V2, ax: number, ay: number, off: number, seg = 7) {
  const t: V2 = [n[1], -n[0]], w = 0.12;
  const P = (k: number, r: number): V3 => {
    const a = Math.PI * (k / seg);
    return [c[0] + t[0] * Math.cos(a) * (ax - r) + n[0] * off, y + Math.sin(a) * (ay - r), c[1] + t[1] * Math.cos(a) * (ax - r) + n[1] * off];
  };
  for (let k = 0; k < seg; k++) M.G.quad('white@0.6', P(k, 0), P(k + 1, 0), P(k + 1, w), P(k, w), [n[0], 0, n[1]]);
}

// ==================================================================================================== geometry

function norm(v: V2): V2 { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
function circle(c: V2, r: number, n = 12): V2[] { return Array.from({ length: n }, (_, i) => [c[0] + Math.cos((i / n) * Math.PI * 2) * r, c[1] + Math.sin((i / n) * Math.PI * 2) * r] as V2); }
function nearestEdge(ring: V2[], p: V2) {
  let best = null as ReturnType<typeof ringEdges>[number] | null, bd = Infinity;
  for (const e of ringEdges(ring, 0.5)) { const d = lineDist(p, [e.a, e.b]); if (d < bd) { bd = d; best = e; } }
  return best;
}
/** Every point where a mapped line crosses a ring. */
function crossings(line: V2[] | undefined, ring: V2[]): V2[] {
  const hits: V2[] = [];
  if (!line) return hits;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    if (inside(a, ring) === inside(b, ring)) continue;
    for (const e of ringEdges(ring, 0.05)) {
      const r: V2 = [b[0] - a[0], b[1] - a[1]], q: V2 = [e.b[0] - e.a[0], e.b[1] - e.a[1]];
      const den = r[0] * q[1] - r[1] * q[0];
      if (Math.abs(den) < 1e-9) continue;
      const t = ((e.a[0] - a[0]) * q[1] - (e.a[1] - a[1]) * q[0]) / den, u = ((e.a[0] - a[0]) * r[1] - (e.a[1] - a[1]) * r[0]) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { hits.push([a[0] + r[0] * t, a[1] + r[1] * t]); break; }
    }
  }
  return hits;
}
/** The stretches of a polyline that run over water: pairs of bank points (each stretch lengthened 2 m onto the banks). */
function waterSpans(line: V2[], waters: V2[][]): [V2, V2][] {
  const pts = resample(line, 1.5), out: [V2, V2][] = [];
  const wet = (p: V2) => waters.some((w) => inside(p, w));
  let start = -1;
  for (let i = 0; i < pts.length; i++) {
    const w = wet(pts[i]);
    if (w && start < 0) start = Math.max(0, i - 1);
    if ((!w || i === pts.length - 1) && start >= 0) {
      const a = pts[start], b = pts[i];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 3) {
        const d = norm([b[0] - a[0], b[1] - a[1]]);
        out.push([[a[0] - d[0] * 2, a[1] - d[1] * 2], [b[0] + d[0] * 2, b[1] + d[1] * 2]]);
      }
      start = -1;
    }
  }
  return out;
}
export type { MKey };
