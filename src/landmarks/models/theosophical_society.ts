// The Theosophical Society, Adyar (OSM way w28281733, mapped as a wood): the international headquarters on about 260
// acres of woodland on the south bank of the Adyar river, from the Adyar bridge to the river mouth. The founders, H. P.
// Blavatsky and H. S. Olcott, moved here on 19 December 1882 to Huddleston Gardens, a riverside colonial house of brick
// plastered white with a porte-cochere; the Headquarters Hall followed within four years, then the wing whose front
// carries eight sculptured elephant heads (the library first, now the museum). Annie Besant enlarged the estate to 253
// acres by 1911 (Blavatsky Gardens, Olcott Gardens, Besant Gardens, Damodar Gardens). The Adyar Library moved to its own
// building by the Besant Avenue gate in 1967-68. The shrines of the world's religions stand in the woods: the Buddhist
// shrine of 1925 by the river, the Bharata Samaj Temple of Light (1925), the church of St Michael and All Angels
// (Liberal Catholic), the Zoroastrian temple, the Sikh shrine (1978) and the mosque (1937, after the Pearl Mosque),
// further on towards the sea among casuarinas. The Great Banyan, about 450 years old, lost its main trunk in a storm in
// 1989; its subsidiary trunks still hold a crown of some 3,700 to 4,700 square metres.
//
// MAPPED (read from the record at build time): the site w28281733, its edges on the river (r27943) and on the roads
// (Besant Avenue Road w1501772677 and its neighbours); the gates where the drive w164608366 (the Main Gate on the
// Adyar bridge road), the Green Gate road w379698272 and the camp road w32146948 cross the outline; the HQ building
// w379698232 (its porte-cochere is the mapped projection on its south face, the elephant wing its east block) with Raja
// House w379698248 and the riverside annexes o1c3795d4, w379698252, o72fbf49b; the Adyar Library w379698267; Leadbeater
// Chambers w379698233; the Blavatsky Bungalow w379698226; the Bhojanasala w379698257 and the Quadrangle w379698231; the
// Temple of Light w379698268 (facing the avenue on its west, the small projection there taken as its porch and steps), the Zoroastrian temple w379698240,
// the Sikh shrine w379699517, the church w1132168077 and the mosque w354490069; the lotus pond w379699515; the banyan
// node n10556664154; the roundabout w379698271; every other OSM building and satellite footprint whose centre lies in
// the site, at its measured height (Google 2.5D), including the plain buildings at the south-east corner where the wood's
// outline takes in the scout camp and part of Besant Nagar.
// IDENTIFIED from the TS convention campus map (2022, "not to scale"): which footprint is the HQ, Raja House, the
// Bhojanasala, the New Quadrangle, the Adyar Library (beside the Green Gate), the Blavatsky Bungalow (the banyan just
// south-east of it), Leadbeater Chambers (east end of Blavatsky Avenue) and the shrines near the church; the octagonal
// River Bungalow is taken to be the cluster of three satellite footprints east of Raja House (oa03c8d28, o05a989b5,
// of40c515d). The mosque is not on that map: it is taken to be w354490069, the only small hall near the sea whose long
// side faces east. TRACED (not mapped): the Buddhist shrine, which the campus map draws just east of the lotus pond
// (placed by a compass offset from the pond, facing it), and four of the five Vijayanagar trilithons (west and east of
// the HQ, beside the drive, on the roundabout island).
// FROM PHOTOGRAPHS AND DESCRIPTIONS: the HQ's white and cream walls, white balustrades, river colonnade, roof rooms and
// flagstaff (1890 and later photographs); the elephant wing's maroon ground floor, cream pilasters and eight white
// elephant heads under a shuttered upper storey; Raja House's three storeys over the river; the Library's pale yellow
// front with black lettering and a concrete lattice; the Green Gate's whitewashed piers with caps, white wall, blue
// board with THE THEOSOPHICAL SOCIETY in white and the guard hut with a tiled roof; the Buddhist shrine (white, raised
// on seven steps with elephant heads, rounded arches and pillars, tiered cornices, a dome and a lotus-bud finial, a lily
// pond facing it); the Temple of Light (an open hall of grey granite pillars on a platform, stone elephants at the
// steps, a white parapet with small domes, a small sanctum at the back); the Zoroastrian temple (white, flat roof, a
// porch of stone columns with kneeling-horse capitals, a winged figure over the door); the church (white, Gothic, a
// red tiled roof, pointed windows, a front gable with a cross, maroon doors); the mosque (white, three scalloped arches,
// three domes, the middle one ribbed, slim corner turrets, a low wall round it); the banyan's paving, railing and the
// rust-red pipes that guide its new aerial roots. Night: the TS warns that illumination at night is limited, so only
// the gates, a few avenue lamps and the windows of the guest houses and quarters light up.
// ILLUSTRATED: storey heights and window rhythms; which plain buildings carry tiled roofs (by size, not surveyed); the
// porch, roof rooms, river terrace and steps; the River Bungalow's size; the Library's upper storey and the wording of
// its lettering; the Main Gate's board (copied from the Green Gate's); the banyan's crown outline (only its node is
// mapped) and the number of its trunks; the Sikh shrine's form (not found); the trilithons' exact places.
// Sources: ts-adyar.org (visitor FAQ, headquarters, temples and shrines, banyan tree, getting here, Adyar Library);
// convention.ts-adyar.org (campus map 2022, accommodation); theosophy.world encyclopedia (Adyar International
// Headquarters, Adyar Library); Madras Musings vol. 35 no. 23; Theosophy Forward (Temple of Light, 2021; 2015, 2020);
// The Path (April 1890); Wikimedia Commons photographs (November 2011); Flickr Chennai photostream (historic photographs
// and 2014); Wikipedia "Theosophical Society Adyar"; OSM; Google Open Buildings 2.5D.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, type V3, at, axes, centreOf, ringArea, ringEdges, seat, warm } from './_campus';
import { medSite, signText } from './_medcampus';
import { boundary } from './_univ';
import { roadEntry } from './_hospital';
import { oldBlock } from './_colleges';
import { ribDome } from './_classical';
import { zooHouse, lineDist, pointAlong, lineLength } from './_zoo';
import { lean } from './_southit';
import { flatGeo, lampsAlong, rim } from './_leisure';
import { lathe, domeProf, gridAngle } from './_heritage';
import { inside } from './_airport';

const ID = {
  HQ: 'w379698232', RAJA: 'w379698248', HQ_RIVER: 'o1c3795d4-6f75-4c', HQ_NE: 'w379698252', HQ_E: 'o72fbf49b-fc59-4b',
  RIVER_BUNGALOW: ['oa03c8d28-c566-49', 'o05a989b5-675a-40', 'of40c515d-1898-4d'],
  LIBRARY: 'w379698267', LBC: 'w379698233', BLAVATSKY: 'w379698226', BHOJANASALA: 'w379698257', QUAD: 'w379698231',
  LIGHT: 'w379698268', ZOROASTRIAN: 'w379698240', SIKH: 'w379699517', CHURCH: 'w1132168077', MOSQUE: 'w354490069',
  POND: 'w379699515', BANYAN: 'n10556664154', RIVER: 'r27943', ROUNDABOUT: 'w379698271',
  DRIVE: 'w164608366', GREEN: 'w379698272', CAMP: 'w32146948', HQ_PATH: 'w379699527',
  AVENUES: ['w164608366', 'w379699526', 'w379699525', 'w379698230', 'w32146929', 'w379698270', 'w32146961', 'w164608363', 'w1191360591', 'w1267606506'],
};
/** traced [east, north] offsets: the Buddhist shrine from the lotus pond's centre (TS campus map, not to scale) */
const BUDDHA_FROM_POND: [number, number] = [33, 6];
const SANS = 'Arial, Helvetica, sans-serif';
const WALL: MKey = 'cream', TRIM: MKey = 'white', TILE: MKey = 'terracotta';

type Site = ReturnType<typeof medSite>;

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1882);
  const { group, C, M, F } = S;
  const notes: string[] = [];
  const site = S.site;
  const ringOf = (id: string) => { const f = S.byId(id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const lineOf = (id: string) => { const f = S.byId(id); return f?.line && f.line.length >= 2 ? f.line : null; };
  const taken: V2[][] = [];
  const avenues = ID.AVENUES.map(lineOf).filter((l): l is V2[] => !!l);

  // ================================================================ the compound wall and the gates
  const river = ringOf(ID.RIVER);
  const gate = (id: string) => roadEntry(S.kit, lm, S.sites, [id]);
  const gMain = gate(ID.DRIVE), gGreen = gate(ID.GREEN), gCamp = gate(ID.CAMP);
  const gaps: [V2, number][] = [];
  if (gMain) gaps.push([gMain.p, 6.5]);
  if (gGreen) gaps.push([gGreen.p, 4.5]);
  if (gCamp) gaps.push([gCamp.p, 4]);
  const hq = ringOf(ID.HQ), hqC = hq ? centreOf(hq) : null;
  let wallM = 0;
  for (const e of ringEdges(site, 0.5)) {
    const mid = at(e, e.len / 2);
    const wet = river ? lineDist(mid, [...river, river[0]]) < 30 : false;
    if (wet) {
      // the river bank: open, except the embanked terrace behind the HQ
      if (hqC && Math.hypot(mid[0] - hqC[0], mid[1] - hqC[1]) < 75) embankment(S, e);
      continue;
    }
    boundary(M, [e.a, e.b], 2.3, { mat: 'lime', cop: 'stone', t: 0.3, gaps, step: 22 });
    wallM += e.len;
  }
  if (gMain) tsGate(S, gMain.p, gMain.n, { span: 9, board: true, hut: 1 });
  if (gGreen) tsGate(S, gGreen.p, gGreen.n, { span: 6, board: true, hut: -1 });
  if (gCamp) tsGate(S, gCamp.p, gCamp.n, { span: 5.5, board: false, hut: 0 });
  notes.push(`${Math.round(wallM)} m of whitewashed compound wall on the landward edges (the river bank stays open); the Main Gate on the Adyar bridge road, the Green Gate on Besant Avenue with its blue board THE THEOSOPHICAL SOCIETY and guard hut, and the camp gate.`);

  // ================================================================ the Headquarters, Raja House and the riverside annexes
  if (hq) {
    S.done.add(ID.HQ);
    headquarters(S, hq, S.hOf(S.byId(ID.HQ)!, 8.3));
    taken.push(hq);
    for (const [id, floors] of [[ID.RAJA, 3], [ID.HQ_RIVER, 2], [ID.HQ_NE, 2], [ID.HQ_E, 2]] as [string, number][]) {
      const r = ringOf(id);
      if (!r || !S.blds.some((b) => b.id === id)) continue;
      S.done.add(id);
      taken.push(r);
      const h = S.hOf(S.byId(id)!, floors * 3.4);
      const res = oldBlock(C, r, { wall: WALL, trim: TRIM, floors, top: Math.max(h, floors * 3.2 + 1), roof: 'flat', parapet: 0.9, win: id === ID.RAJA ? 'tall' : 'rect',
        bay: 3.0, ww: id === ID.RAJA ? 1.5 : 1.2, lit: 0.3, cornice: true });
      balustrade(M, r, res.eaves + 0.15, 0.75);
    }
    notes.push('The HQ on the river: two storeys in cream and white with balustraded terraces, the porte-cochere on the drive, the river colonnade and terrace with its embankment and steps, roof rooms and a flagstaff; the elephant wing with eight white elephant heads on its maroon ground floor; Raja House three storeys high over the water.');
  } else notes.push('HQ building w379698232 not in the record.');

  // ================================================================ the octagonal River Bungalow east of Raja House
  const rb = ID.RIVER_BUNGALOW.map(ringOf).filter((r): r is V2[] => !!r);
  if (rb.length) {
    const pts = rb.flat(), c = centreOf(pts);
    let rad = 0;
    for (const p of pts) rad = Math.max(rad, Math.hypot(p[0] - c[0], p[1] - c[1]));
    riverBungalow(S, c, Math.min(9, Math.max(6.5, rad * 0.85)));
    for (const id of ID.RIVER_BUNGALOW) S.done.add(id);
    taken.push(octRing(c, rad + 1));
  }

  // ================================================================ the Adyar Library by the Green Gate
  const lib = ringOf(ID.LIBRARY);
  if (lib) {
    S.done.add(ID.LIBRARY);
    taken.push(lib);
    library(S, lib, gGreen?.p ?? null, avenues);
    notes.push('The Adyar Library and Research Centre (1967-68) by the Green Gate: pale yellow, its upper storey over the middle, a concrete lattice and the name in black letters on the front; Colonel Olcott\'s white bust in a round garden to the north.');
  }

  // ================================================================ Leadbeater Chambers, the Blavatsky Bungalow, the Bhojanasala and the Quadrangle
  const lbc = ringOf(ID.LBC);
  if (lbc) {
    S.done.add(ID.LBC);
    taken.push(lbc);
    leadbeater(S, lbc, S.hOf(S.byId(ID.LBC)!, 12.4), F.north);
  }
  const bb = ringOf(ID.BLAVATSKY);
  if (bb) {
    S.done.add(ID.BLAVATSKY);
    taken.push(bb);
    // the OSM outline is a rough trace under the trees: the house is squared to a rectangle of the same area
    const A = axes(bb, gridAngle([bb])), L = A.u1 - A.u0, W = A.v1 - A.v0, k = Math.sqrt(ringArea(bb) / (L * W));
    const uc = (A.u0 + A.u1) / 2, vc = (A.v0 + A.v1) / 2, r = A.box(uc - (L * k) / 2, uc + (L * k) / 2, vc - (W * k) / 2, vc + (W * k) / 2);
    const res = oldBlock(C, r, { wall: 'lime', trim: TRIM, floors: 2, top: S.hOf(S.byId(ID.BLAVATSKY)!, 7), roof: 'flat', parapet: 0.8,
      win: 'tall', bay: 3.0, ww: 1.1, lit: 0.3, verandah: (e) => e.len > 6 && e.n[0] * -F.north[0] + e.n[1] * -F.north[1] > 0.6, pier: TRIM });
    balustrade(M, r, res.eaves + 0.12, 0.7);
  }
  for (const id of [ID.BHOJANASALA, ID.QUAD]) {
    const r = ringOf(id);
    if (!r) continue;
    S.done.add(id);
    taken.push(r);
    const A = axes(r);
    // the Bhojanasala's ground floor rings an inner court (its OSM outline has none: the court is illustrated)
    const holes = id === ID.BHOJANASALA && (A.u1 - A.u0) > 16 && (A.v1 - A.v0) > 16 ? [A.box(A.u0 + 7, A.u1 - 7, A.v0 + 7, A.v1 - 7)] : [];
    oldBlock(C, r, { wall: WALL, trim: TRIM, floors: 2, top: S.hOf(S.byId(id)!, 6.5) + 0.6, roof: 'hip', tile: TILE, pitch: 0.45, over: 0.9, holes,
      win: 'rect', bay: 3.0, lit: 0.45, verandah: (_e, court) => court, pier: 'bronze' });
  }

  // ================================================================ the shrines
  const light = ringOf(ID.LIGHT);
  if (light) { S.done.add(ID.LIGHT); taken.push(light); templeOfLight(S, light); }
  const zo = ringOf(ID.ZOROASTRIAN);
  if (zo) { S.done.add(ID.ZOROASTRIAN); taken.push(zo); zoroastrian(S, zo, avenues); }
  const sikh = ringOf(ID.SIKH);
  if (sikh) { S.done.add(ID.SIKH); taken.push(sikh); sikhShrine(S, sikh, avenues); }
  const church = ringOf(ID.CHURCH);
  if (church) { S.done.add(ID.CHURCH); taken.push(church); stMichael(S, church); }
  const mosque = ringOf(ID.MOSQUE);
  if (mosque) { S.done.add(ID.MOSQUE); taken.push(mosque); pearlMosque(S, mosque); }
  const pond = ringOf(ID.POND);
  if (pond) {
    rim(M, pond, 0.35, { mat: 'granite', top: 'stone', w: 0.5 });
    lotus(S, pond);
    const bc = F.off(centreOf(pond), BUDDHA_FROM_POND[0], BUDDHA_FROM_POND[1]);
    if (inside(bc, site)) { buddhistShrine(S, bc, pond); taken.push(octRing(bc, 9)); }
  }
  notes.push('The shrines: the Buddhist shrine of 1925 facing the lotus pond (placed from the campus map), the Temple of Light, the Zoroastrian temple, the Sikh shrine, the church of St Michael and All Angels near Founders Avenue, and the mosque towards the sea among casuarinas.');

  // ================================================================ the Great Banyan
  const tree = S.byId(ID.BANYAN)?.pt;
  if (tree) {
    const avoid = [bb, ringOf('o686c4a41-532a-47')].filter((r): r is V2[] => !!r);
    const n = greatBanyan(S, tree, avoid, avenues);
    notes.push(`The Great Banyan on its mapped node: no main trunk (it fell in 1989), ${n} subsidiary trunks under a low crown about 70 by 55 m, hanging aerial roots, rust-red pipes guiding new ones, a low railing round the paved core.`);
  }

  // ================================================================ trilithons and busts
  const tri: [V2, number][] = [];
  if (hq) {
    const A = axes(hq);
    const w = A.P(A.u0 - 16, (A.v0 + A.v1) / 2), e = A.P(A.u1 + 13, (A.v0 + A.v1) / 2);
    tri.push([w, A.ang + Math.PI / 2], [e, A.ang + Math.PI / 2]);
  }
  const drive = lineOf(ID.DRIVE);
  if (drive) { const q = pointAlong(drive, lineLength(drive) * 0.55); tri.push([[q.p[0] - q.t[1] * 7, q.p[1] + q.t[0] * 7], Math.atan2(q.t[1], q.t[0])]); }
  const rbt = S.byId(ID.ROUNDABOUT)?.line;
  if (rbt && rbt.length > 3) { const c = centreOf(rbt); tri.push([c, Math.atan2(F.east[1], F.east[0])]); }
  for (const [p, a] of tri) if (inside(p, site)) trilithon(M, p, a);

  // ================================================================ every other building in the site
  let nGen = 0, nTown = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    const r = b.ring!, A = ringArea(r), h = S.hOf(b, 5), c = centreOf(r), k = hash(b.id);
    taken.push(r);
    // the plain buildings at the south-east corner, where the wood outline takes in the scout camp and part of Besant Nagar
    if (c[0] > 200 && c[1] > 200) {
      if (h > 9) lean(C, r, h, { wall: pick<MKey>(['offwhite', 'cream', 'pinkWash'], k), roof: 'concrete', mode: 'home', share: 0.45, floor: 3.1 });
      else zooHouse(M, r, Math.max(3, h), { wall: pick<MKey>(['offwhite', 'paintYellow', 'cream'], k), roof: 'flat', lit: 0.5 });
      nTown++;
      continue;
    }
    generic(S, r, A, h, k);
    nGen++;
  }
  notes.push(`${nGen} other campus buildings (quarters, guest houses, offices) on their footprints at their measured heights, in cream and lime with white trim, flat balustraded terraces or red tiled roofs; ${nTown} plain buildings at the south-east corner, where the wood's outline takes in the scout camp and part of Besant Nagar.`);

  // ================================================================ lamps along the main avenues (illumination is limited)
  const free = (p: V2) => inside(p, site) && !taken.some((r) => inside(p, r) || lineDist(p, [...r, r[0]]) < 1.5);
  const nl = lampsAlong(M, avenues, { step: 55, off: 2.2, head: 'lantern', h: 4.2, post: 'darkSteel', avoid: (p) => !free(p) });
  notes.push(`${nl} lamps along the avenues, far apart: the TS warns visitors that illumination at night is limited.`);

  C.build(group);
  notes.unshift('The Theosophical Society\'s international headquarters at Adyar: the white HQ on the river with its elephant wing, the Great Banyan, the Adyar Library by the Green Gate, Leadbeater Chambers, and the shrines of the world\'s religions in the woods; the woods themselves are the city\'s trees.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ==================================================================================================== the headquarters

/** The HQ on its mapped outline: walls, windows, the porch, the river colonnade, the elephant wing, roof and terrace. */
function headquarters(S: Site, ring: V2[], h: number) {
  const { M, C } = S;
  const north = S.F.north, east = S.F.east, south: V2 = [-north[0], -north[1]], c = centreOf(ring);
  const sv = (p: V2) => (p[0] - c[0]) * south[0] + (p[1] - c[1]) * south[1];
  const es = ringEdges(ring, 0.5);
  // the elephant wing's front: the longest edge facing south, east of the middle
  const ew = es.filter((e) => e.n[0] * south[0] + e.n[1] * south[1] > 0.8 && ((e.a[0] + e.b[0]) / 2 - c[0]) * east[0] + ((e.a[1] + e.b[1]) / 2 - c[1]) * east[1] > 0)
    .sort((a, b) => b.len - a.len)[0];
  // forward of the elephant front's own line (the building is turned about 13 degrees off the compass)
  const fwd = (q: V2) => (ew ? (q[0] - ew.a[0]) * ew.n[0] + (q[1] - ew.a[1]) * ew.n[1] : sv(q));
  // the porte-cochere: the mapped projection standing well forward of that front line; the main mass is built without
  // it (its two side walls meet the front again) and the porch stands on its own as a one-storey portico
  const porchPts = ring.filter((p) => fwd(p) > 3);
  const body = porchPts.length >= 2 && porchPts.length <= 4 ? ring.filter((p) => !porchPts.includes(p)) : ring;
  const res = oldBlock(C, body, {
    wall: WALL, trim: TRIM, floors: 2, top: h, roof: 'flat', parapet: 0.5, win: 'tall', bay: 3.4, ww: 1.2, lit: 0.18, cornice: true,
    verandah: (e) => e.len > 8 && e.n[0] * north[0] + e.n[1] * north[1] > 0.8, pier: TRIM,
    skip: (e) => ew !== undefined && e.a === ew.a && e.b === ew.b,
  });
  if (body !== ring) porch(S, ring, porchPts, res.y0, res.y0 + 0.6 + (res.eaves - res.y0 - 0.6) / 2);
  balustrade(M, body, res.eaves + 0.12, 0.85, 3.0);
  // the elephant wing: a maroon ground floor with cream pilasters and a white elephant head in each of eight bays,
  // a cream upper storey with shuttered windows
  if (ew) {
    const y0 = res.y0 + 0.6, y1 = y0 + (res.eaves - y0) / 2, bays = 8, bw = ew.len / bays;
    M.wallQuad('paintMaroon', ew, 0, ew.len, y0 - 0.6, y1, 0.06);
    const head = M.custom('ts:elephantHead', 'white', elephantHead);
    for (let k = 0; k <= bays; k++) M.wallBox('cream', ew, k * bw - 0.28, k * bw + 0.28, y0 - 0.6, y1 + 0.1, 0.22);
    for (let k = 0; k < bays; k++) {
      const p = at(ew, (k + 0.5) * bw, 0.06);
      M.onWall(head, p[0], y0 + 2.3, p[1], ew.n, 1, 1, 1);
    }
    M.wallBox('cream', ew, -0.1, ew.len + 0.1, y1 - 0.05, y1 + 0.3, 0.3);
    for (let k = 0; k < bays; k++) {
      const u = (k + 0.5) * bw;
      M.wallQuad('roofGreen', ew, u - 0.75, u + 0.75, y1 + 0.7, y1 + 2.9, 0.07);
      M.wallQuad(M.rand() < 0.2 ? warm('darkGlass') : 'darkGlass', ew, u - 0.08, u + 0.08, y1 + 0.7, y1 + 2.9, 0.08);
    }
  }
  // roof rooms and the flagstaff
  const A = axes(ring);
  const rc = A.P(A.u0 + (A.u1 - A.u0) * 0.3, (A.v0 + A.v1) / 2 - 0.5);
  M.G.box(WALL, rc[0], res.eaves + 1.6, rc[1], 6.5, 3.2, 4.6, -A.ang);
  M.G.box(TRIM, rc[0], res.eaves + 3.3, rc[1], 7.1, 0.25, 5.2, -A.ang);
  for (const s of [-1, 1]) {
    const q = A.P(A.u0 + (A.u1 - A.u0) * 0.3 + s * 1.6, (A.v0 + A.v1) / 2 - 0.5 + 2.32);
    M.G.box(M.rand() < 0.5 ? warm('darkGlass') : 'darkGlass', q[0], res.eaves + 1.5, q[1], 1.0, 1.8, 0.1, -A.ang);
  }
  const fp = A.P(A.u0 + (A.u1 - A.u0) * 0.55, (A.v0 + A.v1) / 2);
  M.G.post(TRIM, fp[0], fp[1], res.eaves, res.eaves + 9, 0.09, 0.05, 6);
  M.G.post('gold', fp[0], fp[1], res.eaves + 9, res.eaves + 9.3, 0.12, 0.02, 6);
  // the river terrace (the "piazza" the river once washed): a raised stone terrace along the north face
  const nf = ringEdges(body, 6).filter((e) => e.n[0] * north[0] + e.n[1] * north[1] > 0.8);
  for (const e of nf) {
    const a = at(e, -1, 0.6), b = at(e, e.len + 1, 0.6), a2 = at(e, -1, 4.2), b2 = at(e, e.len + 1, 4.2);
    const T: V2[] = [a, b, b2, a2], lo = Math.min(...T.map(([x, z]) => M.g(x, z)));
    M.G.walls('granite', T, lo - 1.2, res.y0 + 0.25);
    M.G.cap('stone', T, res.y0 + 0.25, 1);
  }
}

/** A low-poly elephant head for a wall (local +z out of the wall, about 1.2 m tall): head, ears, trunk, tusks. */
function elephantHead(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  parts.push(new THREE.BoxGeometry(0.78, 0.72, 0.5).translate(0, 0.1, 0.25));
  parts.push(new THREE.IcosahedronGeometry(0.42, 0).scale(1, 0.85, 0.75).translate(0, 0.3, 0.42));
  for (const s of [-1, 1]) parts.push(new THREE.BoxGeometry(0.5, 0.66, 0.07).rotateY(s * 0.45).translate(s * 0.58, 0.08, 0.22));
  parts.push(new THREE.CylinderGeometry(0.1, 0.17, 0.95, 5).rotateX(0.32).translate(0, -0.52, 0.66));
  parts.push(new THREE.CylinderGeometry(0.06, 0.11, 0.3, 5).rotateX(-0.9).translate(0, -1.0, 0.86));
  for (const s of [-1, 1]) parts.push(new THREE.ConeGeometry(0.05, 0.42, 4).rotateX(Math.PI * 0.62).translate(s * 0.2, -0.32, 0.72));
  return mergeFlat(parts);
}

/** The porte-cochere on the mapped projection: square white piers at its corners and along its open sides, a flat roof
 * at the first floor with a balustraded terrace, a raised floor and steps to the drive. */
function porch(S: Site, ring: V2[], pts: V2[], y0: number, yTop: number) {
  const M = S.M;
  // the projection's outline: the porch points and their neighbours on the ring
  const i0 = ring.indexOf(pts[0]), i1 = ring.indexOf(pts[pts.length - 1]);
  const a = ring[(i0 - 1 + ring.length) % ring.length], b = ring[(i1 + 1) % ring.length];
  const out: V2[] = [a, ...pts, b];
  M.G.walls('stone', out, y0 - 1.0, y0 + 0.55);
  M.G.cap('stone', out, y0 + 0.55, 1);
  const pier = M.unit('box', TRIM);
  for (let k = 1; k < out.length - 1; k++) M.put(pier, out[k][0], y0 + 0.55, out[k][1], 0, 0.7, yTop - y0 - 0.55, 0.7);
  for (const e of ringEdges(out, 3)) {
    const n = Math.max(1, Math.round(e.len / 3.2));
    for (let k = 1; k < n; k++) { const q = at(e, (e.len * k) / n); M.put(pier, q[0], y0 + 0.55, q[1], -Math.atan2(e.t[1], e.t[0]), 0.55, yTop - y0 - 0.55, 0.55); }
  }
  M.G.prism(WALL, out, yTop, yTop + 0.55);
  balustrade(M, out, yTop + 0.55, 0.8, 2.2);
}

/** The granite embankment along a river edge behind the HQ: a revetment with a white parapet and steps to the water. */
function embankment(S: Site, e: Edge) {
  const M = S.M;
  const k = Math.max(1, Math.ceil(e.len / 8));
  for (let j = 0; j < k; j++) {
    const p = at(e, (e.len * j) / k), q = at(e, (e.len * (j + 1)) / k), gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
    M.G.beam('granite', [p[0], gp - 0.3, p[1]], [q[0], gq - 0.3, q[1]], 0.9, 3.0);
    M.G.beam('lime', [p[0], gp + 1.65, p[1]], [q[0], gq + 1.65, q[1]], 0.35, 0.9);
    M.G.beam('stone', [p[0], gp + 2.14, p[1]], [q[0], gq + 2.14, q[1]], 0.5, 0.1);
  }
  // river steps (a ghat) down the middle of the longest stretch
  if (e.len > 20) {
    const m = at(e, e.len / 2), g = M.g(m[0], m[1]), yaw = -Math.atan2(e.t[1], e.t[0]);
    for (let s = 0; s < 7; s++) {
      const q = at(e, e.len / 2, 0.6 + s * 0.45);
      M.G.box('granite', q[0], g + 1.1 - s * 0.32 - 0.6, q[1], 5.5, 1.2, 0.5, yaw);
    }
  }
}

// ==================================================================================================== gates

/** A TS gate: whitewashed square piers with caps, iron gates, a stretch of white wall each side with the blue name board
 * (white letters) on one wing, a guard hut with a tiled roof inside (hut side +1/-1 along the wall, 0 none). */
function tsGate(S: Site, p: V2, n: V2, o: { span: number; board: boolean; hut: number }) {
  const { M, C, group } = S;
  const t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]), g = M.g(p[0], p[1]);
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (o.span / 2 + 0.6), p[1] + t[1] * s * (o.span / 2 + 0.6)];
    M.G.box('lime', q[0], g + 1.25, q[1], 1.2, 3.7, 1.2, yaw);
    M.G.box(TRIM, q[0], g + 3.2, q[1], 1.5, 0.3, 1.5, yaw);
    M.G.box('lime', q[0], g + 3.55, q[1], 0.9, 0.4, 0.9, yaw);
    M.put(M.unit('box', 'lamp', false), q[0], g + 3.75, q[1], yaw, 0.5, 0.45, 0.5);
    // a gate leaf of iron bars, folded back inside
    const hinge: V2 = [p[0] + t[0] * s * (o.span / 2), p[1] + t[1] * s * (o.span / 2)];
    const leaf: V2 = [hinge[0] - n[0] * (o.span / 2) * 0.95, hinge[1] - n[1] * (o.span / 2) * 0.95];
    M.G.beam('darkSteel', [hinge[0], g + 2.1, hinge[1]], [leaf[0], g + 2.1, leaf[1]], 0.06, 0.08);
    M.G.beam('darkSteel', [hinge[0], g + 0.2, hinge[1]], [leaf[0], g + 0.2, leaf[1]], 0.06, 0.08);
    for (let k = 1; k <= 6; k++) {
      const f = k / 6, x = hinge[0] + (leaf[0] - hinge[0]) * f, z = hinge[1] + (leaf[1] - hinge[1]) * f;
      M.G.beam('darkSteel', [x, g + 0.1, z], [x, g + 2.2, z], 0.04, 0.04);
    }
  }
  if (o.board) {
    // the blue board with white letters on the wall to the right of the gate, seen from the road
    const bp: V2 = [p[0] + t[0] * (o.span / 2 + 4.2) + n[0] * 0.2, p[1] + t[1] * (o.span / 2 + 4.2) + n[1] * 0.2];
    M.G.box('boxBlue', bp[0], g + 2.75, bp[1], 4.6, 0.95, 0.12, yaw);
    signText(C, group, 'THE THEOSOPHICAL SOCIETY', [bp[0] + n[0] * 0.07, bp[1] + n[1] * 0.07], g + 2.75, n, { h: 0.55, color: '#ffffff', maxW: 4.3, glow: 0.5, font: SANS });
  }
  if (o.hut) {
    const hc: V2 = [p[0] + t[0] * o.hut * (o.span / 2 + 3.4) - n[0] * 3.2, p[1] + t[1] * o.hut * (o.span / 2 + 3.4) - n[1] * 3.2];
    const hr: V2[] = [[-1.6, -1.3], [1.6, -1.3], [1.6, 1.3], [-1.6, 1.3]].map(([u, v]) => [hc[0] + t[0] * u + n[0] * v, hc[1] + t[1] * u + n[1] * v] as V2);
    zooHouse(M, hr, 3.1, { wall: 'lime', roof: 'tile', roofMat: TILE, lit: 1, rise: 0.9 });
  }
}

// ==================================================================================================== other buildings

function riverBungalow(S: Site, c: V2, r: number) {
  const M = S.M, g = M.g(c[0], c[1]), y0 = g + 0.7;
  M.G.post('granite', c[0], c[1], g - 1.0, y0, r + 0.6, r + 0.7, 8);
  // the house within a verandah of thin columns all round
  M.G.post('lime', c[0], c[1], y0, y0 + 3.9, r - 2.0, r - 2.0, 8);
  const col = M.unit('cyl', TRIM);
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + Math.PI / 8;
    M.put(col, c[0] + Math.cos(a) * (r - 0.3), y0, c[1] + Math.sin(a) * (r - 0.3), 0, 0.26, 3.9, 0.26);
  }
  for (let k = 0; k < 8; k++) {
    // a tall window on each face of the octagon (the faces of an eight-sided post face pi/8 + k pi/4)
    const a = Math.PI / 8 + (k * Math.PI) / 4, d = (r - 2.0) * Math.cos(Math.PI / 8) + 0.03;
    const p: V2 = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
    M.G.box(M.rand() < 0.35 ? warm('darkGlass') : 'darkGlass', p[0], y0 + 1.7, p[1], 1.1, 2.3, 0.1, Math.PI / 2 - a);
  }
  // the roof terrace with its balustrade, and the grey dome on a drum
  M.G.post(TRIM, c[0], c[1], y0 + 3.9, y0 + 4.35, r + 0.25, r + 0.25, 8);
  M.G.post('lime', c[0], c[1], y0 + 4.35, y0 + 5.1, r, r, 8, true);
  M.G.post('darkConcrete', c[0], c[1], y0 + 4.5, y0 + 4.95, r + 0.03, r + 0.03, 8, true);
  M.G.post(TRIM, c[0], c[1], y0 + 5.05, y0 + 5.2, r + 0.1, r + 0.1, 8);
  M.G.post('lime', c[0], c[1], y0 + 4.35, y0 + 5.6, 2.4, 2.4, 8);
  M.G.add('concrete', lathe(domeProf(2.5, 2.4, 'round', 4), 10).translate(c[0], y0 + 5.6, c[1]));
  M.G.post('gold', c[0], c[1], y0 + 8.0, y0 + 8.6, 0.1, 0.02, 4);
}

function library(S: Site, ring: V2[], gate: V2 | null, avenues: V2[][]) {
  const { M, C, group } = S;
  const st = seat(M, ring), y0 = st.y;
  const low = oldBlock(C, ring, { wall: WALL, trim: TRIM, floors: 1, fh: 4.6, roof: 'flat', parapet: 0.7, win: 'rect', bay: 3.6, ww: 1.6, wh: 2.0, lit: 0.25, cornice: false });
  // the upper storey over the middle (about 385 square metres of the 980 below)
  const A = axes(ring), uc = (A.u0 + A.u1) / 2, vc = (A.v0 + A.v1) / 2;
  const up = A.box(uc - 10, uc + 10, vc - 9.5, vc + 9.5);
  oldBlock(C, up, { wall: WALL, trim: TRIM, floors: 1, fh: 3.4, y0: low.eaves - 0.5, plinth: 0.5, roof: 'flat', parapet: 0.6, win: 'rect', bay: 3.4, ww: 1.4, lit: 0.2, cornice: false });
  const top = low.eaves + 0.5 + 3.4 + 0.6;
  // the front faces the Green Gate: the lattice stair tower and the name in black letters
  const es = ringEdges(ring, 6);
  const to: V2 = gate ? [gate[0] - A.c[0], gate[1] - A.c[1]] : [-1, 0];
  const tl = Math.hypot(to[0], to[1]) || 1;
  const fr = es.reduce((b, e) => (e.n[0] * to[0] + e.n[1] * to[1]) / tl > (b.n[0] * to[0] + b.n[1] * to[1]) / tl ? e : b, es[0]);
  if (fr) {
    const u = fr.len * 0.7;
    // the stair tower with its concrete lattice: a light grid with dark openings
    M.wallBox('concrete', fr, u - 2.4, u + 2.4, y0 - 0.5, top - 0.2, 1.2);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) {
      const uu = u - 1.75 + i * 0.7;
      M.wallQuad(M.rand() < 0.15 ? warm('darkConcrete') : 'darkConcrete', fr, uu - 0.24, uu + 0.24, y0 + 1.0 + j * 0.62, y0 + 1.46 + j * 0.62, 1.22);
    }
    signText(C, group, 'ADYAR LIBRARY AND RESEARCH CENTRE', at(fr, fr.len * 0.33, 0.1), low.eaves + 0.2, fr.n, { h: 0.55, color: '#1d1d1d', maxW: fr.len * 0.55, glow: 0, font: SANS });
    // the steps up to the door
    const d = at(fr, fr.len * 0.33, 1.4);
    M.G.box('granite', d[0], y0 - 0.1, d[1], 4.5, 0.9, 2.4, -Math.atan2(fr.t[1], fr.t[0]));
  }
  // Olcott's white bust in a round garden to the north, between the library and the avenue
  const north = S.F.north;
  let bp: V2 = A.P(uc, vc);
  for (let d = 16; d < 40; d += 2) { const q: V2 = [A.c[0] + north[0] * d, A.c[1] + north[1] * d]; if (!inside(q, ring) && avenues.every((l) => lineDist(q, l) > 7)) { bp = q; break; } }
  const g = M.g(bp[0], bp[1]);
  M.G.post('green', bp[0], bp[1], g - 0.3, g + 0.45, 4.2, 4.4, 14);
  M.G.post('stone', bp[0], bp[1], g + 0.45, g + 0.6, 1.1, 1.1, 8);
  M.G.box('granite', bp[0], g + 1.3, bp[1], 0.7, 1.4, 0.7);
  M.G.box('white', bp[0], g + 2.25, bp[1], 0.85, 0.5, 0.42);
  M.G.add('white', new THREE.IcosahedronGeometry(0.27, 0).scale(1, 1.18, 1).translate(bp[0], g + 2.75, bp[1]));
}

function leadbeater(S: Site, ring: V2[], h: number, north: V2) {
  const { M, C } = S;
  const res = oldBlock(C, ring, { wall: WALL, trim: TRIM, floors: 3, top: h, roof: 'flat', parapet: 0.9, win: 'tall', bay: 3.3, ww: 1.0, lit: 0.5,
    verandah: (e) => e.len > 9 && e.n[0] * north[0] + e.n[1] * north[1] > 0.8, pier: TRIM });
  balustrade(M, ring, res.eaves + 0.15, 0.75);
  // solar water heaters on the roof: tilted panels facing south with their tanks
  const A = axes(ring), panel = M.custom('ts:solar', 'boxBlue', () => flatGeo(new THREE.BoxGeometry(2.0, 0.06, 1.1).rotateX(0.32)));
  const tank = M.custom('ts:tank', 'white', () => flatGeo(new THREE.CylinderGeometry(0.28, 0.28, 2.0, 6).rotateZ(Math.PI / 2)));
  const n = Math.floor((A.u1 - A.u0 - 8) / 5);
  for (let k = 0; k < n; k++) {
    const p = A.P(A.u0 + 4 + k * 5, (A.v0 + A.v1) / 2 + 2.5);
    M.put(panel, p[0], res.eaves + 0.75, p[1], -A.ang);
    M.put(tank, p[0] - Math.sin(A.ang) * -0.7, res.eaves + 1.15, p[1] + Math.cos(A.ang) * -0.7, -A.ang);
  }
}

/** Any other campus building, by size: huts and kiosks, one-storey bungalows with tiled roofs, two-storey terraced blocks. */
function generic(S: Site, r: V2[], A: number, h: number, k: number) {
  const { M, C } = S;
  const wall = pick<MKey>([WALL, 'lime', WALL, 'offwhite'], k);
  if (A < 30) { zooHouse(M, r, Math.min(Math.max(h, 2.8), 4.2), { wall, roof: 'tile', roofMat: TILE, lit: 0.2, rise: 1.0 }); return; }
  if (A < 90) {
    zooHouse(M, r, Math.min(Math.max(h, 3.2), 6.5), { wall, roof: (k & 3) === 0 ? 'flat' : 'tile', roofMat: pick<MKey>([TILE, 'roofRed'], k >> 3), lit: 0.35, rise: 1.4, trim: TRIM });
    return;
  }
  const floors = h >= 6.6 ? 2 : 1;
  const flat = (k % 5) < 2 || h >= 9;
  const res = oldBlock(C, r, { wall, trim: TRIM, floors, top: Math.max(h, floors * 3.4 + 0.8), roof: flat ? 'flat' : 'hip', tile: pick<MKey>([TILE, 'roofRed', TILE], k >> 4),
    pitch: 0.5, over: 0.9, parapet: 0.8, win: (k & 8) ? 'tall' : 'rect', bay: 3.6, ww: 1.1, lit: 0.4, cornice: flat,
    verandah: (e) => e.len > 9 && ((k >> 2) & 3) === 0 && e.i === 0, pier: 'bronze' });
  if (flat && A > 150) balustrade(M, r, res.eaves + 0.12, 0.7);
}

// ==================================================================================================== shrines

/** The Bharata Samaj Temple of Light: an open hall of grey granite pillars on a platform, a white parapet with small
 * domes, the small sanctum at the back of the hall with its dark lattice door, steps between stone elephants. It faces
 * west, to the avenue running past it: the small mapped projection on that side is taken as its steps and porch, and
 * another building stands close behind it on the east. */
function templeOfLight(S: Site, ring: V2[]) {
  const M = S.M, west: V2 = [-S.F.east[0], -S.F.east[1]];
  const st = seat(M, ring), y0 = st.y + 1.0;
  const A = axes(ring);
  // the compass axis of the footprint frame that runs east-west, and which end is west (the front)
  const wu = west[0] * A.ca + west[1] * A.sa, wv = -west[0] * A.sa + west[1] * A.ca;
  const alongU = Math.abs(wu) > Math.abs(wv), sgn = Math.sign(alongU ? wu : wv) || 1;
  const dP = 3.0, um = (A.u0 + A.u1) / 2, vm = (A.v0 + A.v1) / 2;
  // the hall is the body behind the projection; the projection is the porch with the steps
  const hall = alongU ? (sgn > 0 ? A.box(A.u0, A.u1 - dP, A.v0, A.v1) : A.box(A.u0 + dP, A.u1, A.v0, A.v1))
    : (sgn > 0 ? A.box(A.u0, A.u1, A.v0, A.v1 - dP) : A.box(A.u0, A.u1, A.v0 + dP, A.v1));
  const porch = alongU ? (sgn > 0 ? A.box(A.u1 - dP - 0.2, A.u1, vm - 1.9, vm + 1.9) : A.box(A.u0, A.u0 + dP + 0.2, vm - 1.9, vm + 1.9))
    : (sgn > 0 ? A.box(um - 1.9, um + 1.9, A.v1 - dP - 0.2, A.v1) : A.box(um - 1.9, um + 1.9, A.v0, A.v0 + dP + 0.2));
  const back = alongU ? (sgn > 0 ? A.box(A.u0, A.u0 + 3.2, vm - 1.6, vm + 1.6) : A.box(A.u1 - 3.2, A.u1, vm - 1.6, vm + 1.6))
    : (sgn > 0 ? A.box(um - 1.6, um + 1.6, A.v0, A.v0 + 3.2) : A.box(um - 1.6, um + 1.6, A.v1 - 3.2, A.v1));
  // the platform
  M.G.walls('granite', hall, st.lo - 1.2, y0);
  M.G.cap('stone', hall, y0, 1);
  // the pillars in a grid, the roof slab, the white parapet with a red line and small domes
  const ha = axes(hall);
  const pil = M.unit('box', 'granite');
  const nu = Math.max(2, Math.round((ha.u1 - ha.u0) / 2.4)), nv = Math.max(2, Math.round((ha.v1 - ha.v0) / 2.4));
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const p = ha.P(ha.u0 + 0.5 + ((ha.u1 - ha.u0 - 1) * i) / nu, ha.v0 + 0.5 + ((ha.v1 - ha.v0 - 1) * j) / nv);
    if (inside(p, back)) continue;
    M.put(pil, p[0], y0, p[1], -ha.ang, 0.42, 3.6, 0.42);
  }
  const yr = y0 + 3.6;
  M.G.prism('stone', hall, yr, yr + 0.45);
  M.G.walls('lime', hall, yr + 0.45, yr + 1.25);
  M.G.cap('lime', hall, yr + 1.25, 1);
  for (const e of ringEdges(hall, 1)) M.wallQuad('templeRed', e, 0, e.len, yr + 0.62, yr + 0.74, 0.03);
  const smallDome = (p: V2, y: number, s: number) => {
    M.G.post('lime', p[0], p[1], y, y + 0.7 * s, 0.55 * s, 0.55 * s, 8);
    M.G.add('lime', lathe(domeProf(0.62 * s, 0.75 * s, 'bulb', 4), 8).translate(p[0], y + 0.7 * s, p[1]));
    M.G.post('gold', p[0], p[1], y + 1.42 * s, y + 1.75 * s, 0.06, 0.02, 4);
  };
  for (const p of hall) smallDome(p, yr + 1.25, 1);
  // the sanctum at the back of the hall: walls to the roof, its dark lattice door towards the hall, a dome over it
  M.G.walls('lime', back, y0, yr);
  const fe = ringEdges(hall, 1).reduce((b, e) => (e.n[0] * west[0] + e.n[1] * west[1] > b.n[0] * west[0] + b.n[1] * west[1] ? e : b));
  const be = ringEdges(back, 1).reduce((b, e) => (e.n[0] * west[0] + e.n[1] * west[1] > b.n[0] * west[0] + b.n[1] * west[1] ? e : b));
  M.wallQuad('black', be, be.len / 2 - 0.6, be.len / 2 + 0.6, y0, y0 + 2.2, 0.05);
  smallDome(centreOf(back), yr + 1.25, 1.3);
  // the porch: a lower landing, steps down to the avenue between two stone elephants
  M.G.walls('granite', porch, st.lo - 1.2, y0 - 0.25);
  M.G.cap('stone', porch, y0 - 0.25, 1);
  const pe = ringEdges(porch, 1).reduce((b, e) => (e.n[0] * west[0] + e.n[1] * west[1] > b.n[0] * west[0] + b.n[1] * west[1] ? e : b));
  const yaw = -Math.atan2(pe.t[1], pe.t[0]);
  for (let k = 0; k < 3; k++) {
    const top = y0 - 0.25 - (k + 1) * 0.25, q = at(pe, pe.len / 2, 0.21 + k * 0.42);
    M.G.box('granite', q[0], top - 0.65, q[1], 3.0, 1.3, 0.42, yaw);
  }
  const ele = M.custom('ts:stoneElephant', 'granite', stoneElephant);
  for (const s of [-1, 1]) {
    const q = at(pe, pe.len / 2 + s * 2.6, 0.9);
    M.put(ele, q[0], M.g(q[0], q[1]), q[1], Math.atan2(-pe.n[1], pe.n[0]), 0.9, 0.9, 0.9);
  }
  smallDome(at(fe, fe.len / 2, -0.3), yr + 1.25, 1.35);
}

/** A small stone elephant standing, about 1.6 m tall, facing +x. */
function stoneElephant(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  parts.push(new THREE.BoxGeometry(1.7, 0.9, 0.9).translate(0, 1.05, 0));
  parts.push(new THREE.BoxGeometry(0.6, 0.65, 0.7).translate(1.05, 1.25, 0));
  parts.push(new THREE.CylinderGeometry(0.1, 0.16, 0.95, 5).translate(1.3, 0.7, 0));
  for (const [x, z] of [[-0.55, -0.3], [-0.55, 0.3], [0.55, -0.3], [0.55, 0.3]]) parts.push(new THREE.BoxGeometry(0.32, 0.65, 0.32).translate(x, 0.33, z));
  parts.push(new THREE.BoxGeometry(2.0, 0.2, 1.1).translate(0.1, -0.1, 0));
  return mergeFlat(parts);
}

/** The Zoroastrian temple: white, flat roofed, a porch of two stone columns with kneeling-horse capitals and the winged
 * figure over the door, on the side towards the nearest avenue. */
function zoroastrian(S: Site, ring: V2[], avenues: V2[][]) {
  const { M } = S;
  const st = seat(M, ring), y0 = st.y + 0.6;
  M.G.walls('lime', ring, st.lo - 1.2, y0 + 4.2);
  M.G.cap('concrete', ring, y0 + 4.2, 1);
  for (const e of ringEdges(ring, 1)) {
    M.wallQuad('stone', e, 0, e.len, st.lo - 1.2, y0, 0.05);
    M.wallBox(TRIM, e, -0.2, e.len + 0.2, y0 + 3.9, y0 + 4.45, 0.3);
  }
  const fe = facingAvenue(ring, avenues);
  if (!fe) return;
  const u = fe.len / 2, yaw = -Math.atan2(fe.t[1], fe.t[0]);
  M.wallQuad('bronze', fe, u - 0.8, u + 0.8, y0, y0 + 2.6, 0.06);
  // the winged figure (faravahar) over the door
  const wp = at(fe, u, 0.1);
  M.G.box('stone', wp[0], y0 + 3.25, wp[1], 2.6, 0.22, 0.08, yaw);
  M.G.box('stone', wp[0], y0 + 3.05, wp[1], 1.5, 0.2, 0.08, yaw);
  M.G.post('stone', wp[0] + fe.n[0] * 0.05, wp[1] + fe.n[1] * 0.05, y0 + 3.3, y0 + 3.75, 0.2, 0.2, 8);
  // the porch: two stone columns with double-horse capitals carrying a slab, steps
  for (const s of [-1, 1]) {
    const q = at(fe, u + s * 1.5, 2.4);
    M.G.post('stone', q[0], q[1], y0, y0 + 3.2, 0.2, 0.17, 8);
    M.G.box('stone', q[0], y0 + 3.35, q[1], 1.0, 0.3, 0.45, yaw);
    for (const d of [-1, 1]) M.G.box('stone', q[0] + fe.t[0] * d * 0.45, y0 + 3.55, q[1] + fe.t[1] * d * 0.45, 0.32, 0.3, 0.3, yaw);
  }
  const pc = at(fe, u, 1.5);
  M.G.box(TRIM, pc[0], y0 + 3.7, pc[1], 4.2, 0.3, 3.2, yaw);
  M.G.box('stone', pc[0], y0 - 0.35, pc[1], 4.4, 0.7, 3.4, yaw);
}

/** The Sikh shrine (1978): a small, simple white prayer hall; its form is not recorded, so it is kept plain, with a
 * porch towards the avenue and a Nishan Sahib flagstaff. */
function sikhShrine(S: Site, ring: V2[], avenues: V2[][]) {
  const { M } = S;
  const st = seat(M, ring), y0 = st.y + 0.5;
  M.G.walls('lime', ring, st.lo - 1.2, y0 + 3.9);
  M.G.cap('concrete', ring, y0 + 3.9, 1);
  for (const e of ringEdges(ring, 1)) {
    M.wallBox(TRIM, e, -0.15, e.len + 0.15, y0 + 3.6, y0 + 4.5, 0.12);
    M.wallQuad('stone', e, 0, e.len, st.lo - 1.2, y0, 0.05);
    if (e.len > 4) for (const f of [0.25, 0.75]) M.wallQuad(M.rand() < 0.3 ? warm('darkGlass') : 'darkGlass', e, e.len * f - 0.45, e.len * f + 0.45, y0 + 1.1, y0 + 2.6, 0.06);
  }
  const fe = facingAvenue(ring, avenues);
  if (!fe) return;
  M.wallQuad('paintBlue', fe, fe.len / 2 - 0.7, fe.len / 2 + 0.7, y0, y0 + 2.4, 0.07);
  const fp = at(fe, fe.len + 2.5, 3.5), g = M.g(fp[0], fp[1]);
  M.G.post('stone', fp[0], fp[1], g - 0.3, g + 0.6, 0.6, 0.7, 6);
  M.G.post('paintOrange', fp[0], fp[1], g + 0.6, g + 9.5, 0.09, 0.05, 6);
  const t: V2 = [fe.t[0], fe.t[1]];
  M.G.triF('paintOrange', [fp[0], g + 9.4, fp[1]], [fp[0], g + 8.0, fp[1]], [fp[0] + t[0] * 1.8, g + 8.9, fp[1] + t[1] * 1.8], [fe.n[0], 0, fe.n[1]], true);
}

/** The church of St Michael and All Angels: white, Gothic, a steep red tiled roof, pointed windows, the west gable
 * with a cross and maroon doors. */
function stMichael(S: Site, ring: V2[]) {
  const { M } = S;
  const A = axes(ring), st = seat(M, ring), y0 = st.y + 0.45, eave = y0 + 4.4, W = A.v1 - A.v0;
  M.G.walls('white', ring, st.lo - 1.2, eave);
  // the roof: a steep gabled tile roof along the long axis
  const ridge = eave + W * 0.62, ov = 0.5;
  const P = (u: number, v: number, y: number): V3 => { const q = A.P(u, v); return [q[0], y, q[1]]; };
  const vm = (A.v0 + A.v1) / 2;
  const up = (s: number): V3 => [-A.sa * s, 1.2, A.ca * s];
  M.G.quad(TILE, P(A.u0 - ov, A.v0 - ov, eave - 0.3), P(A.u1 + ov, A.v0 - ov, eave - 0.3), P(A.u1 + ov, vm, ridge), P(A.u0 - ov, vm, ridge), up(-1));
  M.G.quad(TILE, P(A.u0 - ov, A.v1 + ov, eave - 0.3), P(A.u1 + ov, A.v1 + ov, eave - 0.3), P(A.u1 + ov, vm, ridge), P(A.u0 - ov, vm, ridge), up(1));
  for (const u of [A.u0, A.u1]) {
    const s = u === A.u0 ? -1 : 1, hint: V3 = [A.ca * s, 0, A.sa * s];
    M.G.triF('white', P(u, A.v0, eave), P(u, A.v1, eave), P(u, vm, ridge - 0.1), hint);
  }
  // pointed windows along both sides, a rose of dark glass over the door
  const wp = M.unit('proud', 'darkGlass');
  for (const e of ringEdges(ring, 3)) {
    const isSide = Math.abs(e.t[0] * A.ca + e.t[1] * A.sa) > 0.8;
    if (!isSide) continue;
    const n = Math.max(2, Math.floor(e.len / 3.2));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n) * e.len, p = at(e, u, 0.02);
      M.onWall(wp, p[0], y0 + 1.1, p[1], e.n, 0.8, 2.2, 0.06);
      const tip = at(e, u, 0.07);
      M.G.triF('darkGlass', [tip[0] - e.t[0] * 0.4, y0 + 3.3, tip[1] - e.t[1] * 0.4], [tip[0] + e.t[0] * 0.4, y0 + 3.3, tip[1] + e.t[1] * 0.4],
        [tip[0], y0 + 3.85, tip[1]], [e.n[0], 0, e.n[1]]);
    }
  }
  // the west front: maroon doors, a pointed window and the cross on the gable
  const west: V2 = [-S.F.east[0], -S.F.east[1]];
  const fu = A.ca * west[0] + A.sa * west[1] > 0 ? A.u1 : A.u0, fs = fu === A.u1 ? 1 : -1;
  const door = P(fu + fs * 0.06, vm, 0);
  const yaw = -A.ang + Math.PI / 2;
  M.G.box('paintMaroon', door[0], y0 + 1.25, door[2], 0.12, 2.5, 1.7, -A.ang);
  M.G.box('darkGlass', door[0], eave + 0.6, door[2], 0.1, 1.6, 0.7, -A.ang);
  const ct = P(fu + fs * 0.15, vm, ridge);
  M.G.box(TRIM, ct[0], ridge + 0.75, ct[2], 0.14, 1.5, 0.14, yaw);
  M.G.box(TRIM, ct[0], ridge + 1.05, ct[2], 0.14, 0.14, 0.85, -A.ang);
  const pc = P(fu + fs * 1.4, vm, 0);
  M.G.box('stone', pc[0], y0 - 0.5, pc[2], 2.4, 1.0, 3.2, -A.ang);
}

/** The mosque (1937), after the Pearl Mosque: a small white hall on a raised base facing east, three scalloped arches,
 * three domes (the middle one larger and ribbed), slim turrets at the corners, a low wall round its court. */
function pearlMosque(S: Site, ring: V2[]) {
  const { M, C } = S;
  const E = S.F.east, N = S.F.north, A = axes(ring), st = seat(M, ring), y0 = st.y + 1.0, c = A.c;
  // the hall's half sizes along the compass (east to its front, north across)
  const eu = Math.abs(E[0] * A.ca + E[1] * A.sa) > 0.7;
  const hx = eu ? (A.u1 - A.u0) / 2 : (A.v1 - A.v0) / 2, hz = eu ? (A.v1 - A.v0) / 2 : (A.u1 - A.u0) / 2;
  const X = (e: number, n: number): V2 => [c[0] + E[0] * e + N[0] * n, c[1] + E[1] * e + N[1] * n];
  const rect = (e0: number, e1: number, n0: number, n1: number): V2[] => [X(e0, n0), X(e1, n0), X(e1, n1), X(e0, n1)];
  // the raised base with the forecourt before the arches, and the low wall round the court
  const base = rect(-hx - 0.6, hx + 6, -hz - 0.6, hz + 0.6);
  M.G.walls('lime', base, st.lo - 1.2, y0);
  M.G.cap('stone', base, y0, 1);
  for (let k = 0; k < 4; k++) { const q = X(hx + 6.2 + k * 0.4, 0); M.G.box('stone', q[0], y0 - (k + 1) * 0.25 - 0.5, q[1], 0.4, 1.0, 3.0, Math.atan2(-E[1], E[0])); }
  const court = rect(-hx - 4, hx + 11, -hz - 4, hz + 4);
  boundary(M, court, 1.1, { mat: 'lime', cop: TRIM, t: 0.3, closed: true, gaps: [[X(hx + 11, 0), 1.6]], step: 12 });
  // the hall
  const hall = rect(-hx, hx, -hz, hz), top = y0 + 5.2;
  M.G.walls('white', hall, y0, top);
  M.G.cap('concrete', hall, top, 1);
  for (const e of ringEdges(hall, 1)) {
    M.wallBox(TRIM, e, -0.2, e.len + 0.2, top - 0.1, top + 0.55, 0.25);
    M.wallQuad('white', e, 0, e.len, top + 0.55, top + 1.0, 0.18);
  }
  // three scalloped arches on the east front
  const fe = ringEdges(hall, 1).reduce((b, e) => (e.n[0] * E[0] + e.n[1] * E[1] > b.n[0] * E[0] + b.n[1] * E[1] ? e : b));
  const hint: V3 = [fe.n[0], 0, fe.n[1]];
  for (let k = 0; k < 3; k++) {
    const u = (fe.len * (k + 0.5)) / 3, w = Math.min(2.6, fe.len / 3 - 0.9), ys = y0 + 2.9;
    M.wallQuad('darkConcrete', fe, u - w / 2, u + w / 2, y0, ys, 0.05);
    // the cusped head: five lobes round a half circle
    for (let j = 0; j < 5; j++) {
      const a0 = Math.PI * (j / 5), a1 = Math.PI * ((j + 1) / 5), am = (a0 + a1) / 2;
      const p0 = at(fe, u + (Math.cos(a0) * w) / 2, 0.06), p1 = at(fe, u + (Math.cos(a1) * w) / 2, 0.06), pm = at(fe, u + (Math.cos(am) * w) / 2 * 0.86, 0.06), pc = at(fe, u, 0.06);
      const ya = ys + Math.sin(a0) * 1.0, yb = ys + Math.sin(a1) * 1.0, ym = ys + Math.sin(am) * 0.86;
      M.G.triF('darkConcrete', [pc[0], ys, pc[1]], [p0[0], ya, p0[1]], [pm[0], ym, pm[1]], hint);
      M.G.triF('darkConcrete', [pc[0], ys, pc[1]], [pm[0], ym, pm[1]], [p1[0], yb, p1[1]], hint);
    }
  }
  // three domes on drums along the roof (the middle one larger and ribbed), slim turrets at the four corners
  for (const s of [-1, 0, 1]) {
    const big = s === 0, r = big ? Math.min(2.3, hz * 0.4) : Math.min(1.6, hz * 0.28), dy = big ? 1.4 : 0.9;
    const p = X(-hx * 0.15, s * hz * 0.62);
    M.G.post('white', p[0], p[1], top, top + dy, r * 0.92, r * 0.92, 10);
    const prof = domeProf(r, r * 1.35, 'bulb', 5);
    if (big) ribDome(C.P, 'white', 'offwhite', p[0], top + dy, p[1], prof, 12, 12, 0.09);
    else M.G.add('white', lathe(prof, 12).translate(p[0], top + dy, p[1]));
    M.G.post('gold', p[0], p[1], top + dy + r * 1.3, top + dy + r * 1.3 + 0.7, 0.08, 0.02, 4);
  }
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const p = X(sx * hx, sz * hz);
    M.G.post('white', p[0], p[1], y0, top + 2.2, 0.38, 0.32, 8);
    M.G.post(TRIM, p[0], p[1], top + 2.2, top + 2.45, 0.5, 0.5, 8);
    M.G.post('white', p[0], p[1], top + 2.45, top + 3.0, 0.3, 0.3, 6, true);
    M.G.add('white', lathe(domeProf(0.36, 0.5, 'bulb', 3), 6).translate(p[0], top + 3.0, p[1]));
  }
  // casuarinas round the court
  const cas = M.custom('ts:casuarina', 'roofGreen', () => flatGeo(new THREE.ConeGeometry(1, 1, 6, 1).translate(0, 0.5, 0)));
  const trunk = M.custom('ts:casTrunk', 'weathered', () => flatGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 5, 1, true).translate(0, 0.5, 0)));
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2 + 0.3, d = Math.max(hx, hz) + 12 + (k % 3) * 3;
    const p: V2 = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d], g = M.g(p[0], p[1]), hh = 14 + (k % 4) * 2.5;
    M.put(trunk, p[0], g - 0.3, p[1], 0, 0.3, hh * 0.35, 0.3);
    M.put(cas, p[0], g + hh * 0.3, p[1], k, 1.5 + (k % 3) * 0.3, hh * 0.72, 1.5 + (k % 2) * 0.3);
  }
}

/** The Buddhist shrine (1925): a white square shrine raised on seven steps, rounded arches and pillars, tiered cornices,
 * a dome on a drum and a lotus-bud finial, facing the lotus pond, with a bodhi tree in front. */
function buddhistShrine(S: Site, c: V2, pond: V2[]) {
  const { M, C } = S;
  const pc = centreOf(pond), d: V2 = [pc[0] - c[0], pc[1] - c[1]], dl = Math.hypot(d[0], d[1]) || 1;
  const f: V2 = [d[0] / dl, d[1] / dl], t: V2 = [-f[1], f[0]], yaw = Math.atan2(-t[1], t[0]);
  const g = M.g(c[0], c[1]), y0 = g + 1.6, s = 7.6;
  const sq = (h: number, o: V2 = [0, 0]): V2[] => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([u, v]) => [c[0] + o[0] + t[0] * u + f[0] * v, c[1] + o[1] + t[1] * u + f[1] * v] as V2);
  // the raised base
  M.G.walls('lime', sq(s / 2 + 1.2), g - 1.2, y0);
  M.G.cap('stone', sq(s / 2 + 1.2), y0, 1);
  // seven steps towards the pond, elephant heads on the side walls at the foot
  for (let k = 0; k < 7; k++) {
    const top = y0 - (k + 1) * 0.2, q: V2 = [c[0] + f[0] * (s / 2 + 1.38 + k * 0.32), c[1] + f[1] * (s / 2 + 1.38 + k * 0.32)];
    M.G.box('lime', q[0], top - 0.5, q[1], 2.6, 1.0, 0.34, yaw);
  }
  const head = M.custom('ts:elephantHead', 'white', elephantHead);
  for (const sd of [-1, 1]) {
    const a: V2 = [c[0] + f[0] * (s / 2 + 1.2) + t[0] * sd * 1.55, c[1] + f[1] * (s / 2 + 1.2) + t[1] * sd * 1.55];
    const b: V2 = [c[0] + f[0] * (s / 2 + 3.6) + t[0] * sd * 1.55, c[1] + f[1] * (s / 2 + 3.6) + t[1] * sd * 1.55];
    M.G.beam('lime', [a[0], y0 + 0.1, a[1]], [b[0], g + 0.5, b[1]], 0.35, 0.8);
    M.onWall(head, b[0], g + 0.75, b[1], f, 0.55, 0.55, 0.55);
  }
  // the body: white walls, an arched opening between pillars on each face
  const body = sq(s / 2);
  M.G.walls('white', body, y0, y0 + 4.2);
  for (const e of ringEdges(body, 1)) {
    const u = e.len / 2;
    M.wallQuad('darkConcrete', e, u - 1.0, u + 1.0, y0, y0 + 2.4, 0.05);
    M.G.add('darkConcrete', archTop(at(e, u, 0.05), e, 1.0, y0 + 2.4));
    for (const k of [-1, 1]) M.wallBox(TRIM, e, u + k * 1.55 - 0.22, u + k * 1.55 + 0.22, y0, y0 + 3.4, 0.22);
    for (const k of [0.12, 0.88]) M.wallBox(TRIM, e, e.len * k - 0.3, e.len * k + 0.3, y0, y0 + 4.2, 0.18);
  }
  // tiered cornices, the drum, the dome and the lotus-bud finial
  let y = y0 + 4.2;
  for (const [w, hh] of [[s / 2 + 0.5, 0.4], [s / 2 + 0.1, 0.5], [s / 2 - 0.5, 0.45], [s / 2 - 1.0, 0.4]] as [number, number][]) {
    M.G.prism(y === y0 + 4.2 ? TRIM : 'white', sq(w), y, y + hh);
    y += hh;
  }
  M.G.post('white', c[0], c[1], y, y + 1.0, 1.8, 1.8, 12);
  M.G.post(TRIM, c[0], c[1], y + 1.0, y + 1.2, 2.0, 2.0, 12);
  M.G.add('white', lathe(domeProf(2.0, 2.3, 'round', 5), 12).translate(c[0], y + 1.2, c[1]));
  M.G.add('gold', lathe([[0.001, 0], [0.32, 0.12], [0.36, 0.42], [0.18, 0.86], [0.001, 1.2]], 6).translate(c[0], y + 3.45, c[1]));
  // the bodhi tree in front, beside the steps
  const bt: V2 = [c[0] + f[0] * (s / 2 + 3) + t[0] * 11, c[1] + f[1] * (s / 2 + 3) + t[1] * 11];
  if (!inside(bt, pond)) C.grove.tree(bt[0], bt[1], 7.5, 15);
  // Colonel Olcott's bust on the riverside path to the north (the campus map)
  const bp = S.F.off(c, 0, 24), bg = M.g(bp[0], bp[1]);
  M.G.box('granite', bp[0], bg + 0.65, bp[1], 0.6, 1.5, 0.6);
  M.G.box('white', bp[0], bg + 1.6, bp[1], 0.75, 0.45, 0.38);
  M.G.add('white', new THREE.IcosahedronGeometry(0.24, 0).scale(1, 1.18, 1).translate(bp[0], bg + 2.05, bp[1]));
  // coconut palms of the grove by the river
  for (let k = 0; k < 7; k++) {
    const p = S.F.off(c, -14 + k * 5.5 + (k % 2) * 1.5, 14 + (k % 3) * 4);
    if (!inside(p, pond)) C.grove.palm(p[0], p[1], 11 + (k % 3) * 2);
  }
}

/** The pointed head of an arched opening: a fan of triangles over a w-wide opening on edge e at height y. */
function archTop(p: V2, e: Edge, hw: number, y: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const n = 6;
  for (let k = 0; k < n; k++) {
    const a0 = Math.PI * (k / n), a1 = Math.PI * ((k + 1) / n);
    const q0: V3 = [p[0] + e.t[0] * Math.cos(a0) * hw, y + Math.sin(a0) * hw, p[1] + e.t[1] * Math.cos(a0) * hw];
    const q1: V3 = [p[0] + e.t[0] * Math.cos(a1) * hw, y + Math.sin(a1) * hw, p[1] + e.t[1] * Math.cos(a1) * hw];
    pos.push(p[0], y, p[1], ...q1, ...q0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // wind every triangle to face out along the wall's normal
  const nn = g.getAttribute('normal');
  if (nn.count && nn.getX(0) * e.n[0] + nn.getZ(0) * e.n[1] < 0) {
    const a = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i += 3) { const x = a.getX(i + 1), yy = a.getY(i + 1), z = a.getZ(i + 1); a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, yy, z); }
    g.computeVertexNormals();
  }
  return g;
}

/** Lotus leaves and a few flowers floating on the mapped pond (just above the tiles' water). */
function lotus(S: Site, pond: V2[]) {
  const M = S.M, c = centreOf(pond);
  const leaf = M.custom('ts:lotusLeaf', 'green', () => flatGeo(new THREE.CircleGeometry(1, 7).rotateX(-Math.PI / 2)), false);
  const flower = M.custom('ts:lotusFlower', 'paintPink', () => flatGeo(new THREE.ConeGeometry(0.22, 0.3, 5).rotateX(Math.PI).translate(0, 0.15, 0)), false);
  let lo = Infinity;
  for (const [x, z] of pond) lo = Math.min(lo, M.g(x, z));
  for (let k = 0; k < 26; k++) {
    const p: V2 = [c[0] + (M.rand() - 0.5) * 22, c[1] + (M.rand() - 0.5) * 20];
    if (!inside(p, pond) || lineDist(p, [...pond, pond[0]]) < 1.2) continue;
    const s = 0.45 + M.rand() * 0.45;
    M.put(leaf, p[0], lo + 0.06, p[1], M.rand() * 6.3, s, 1, s);
    if (k % 4 === 0) M.put(flower, p[0] + 0.3, lo + 0.08, p[1], 0, 1, 1, 1);
  }
}

// ==================================================================================================== the Great Banyan

/**
 * The Great Banyan after the loss of its main trunk: a grove of subsidiary trunks (prop roots grown thick) under one low
 * crown of many masses, no trunk at the old centre, aerial roots hanging and, where new ones are trained, rust-red pipes,
 * a raised paved core among the trunks and a low railing. Returns the trunk count.
 */
function greatBanyan(S: Site, c0: V2, avoid: V2[][], avenues: V2[][]): number {
  const M = S.M, rand = mulberry(1989), F = S.F;
  // the crown is kept clear of the Blavatsky Bungalow to the north: its middle sits a little south of the node
  const c = F.off(c0, 4, -7);
  const RX = 35, RZ = 27, H = 13.5;
  const E = F.east, N = F.north;
  const P = (e: number, n: number): V2 => [c[0] + E[0] * e + N[0] * n, c[1] + E[1] * e + N[1] * n];
  const lump = (a: number) => 1 + 0.16 * Math.sin(a * 3 + 0.7) + 0.1 * Math.sin(a * 5 + 2.1);
  const inCrown = (e: number, n: number, k = 1) => { const a = Math.atan2(n, e); return (e / (RX * lump(a))) ** 2 + (n / (RZ * lump(a))) ** 2 < k * k; };
  const clear = (p: V2, pad: number) => !avoid.some((r) => inside(p, r) || lineDist(p, [...r, r[0]]) < pad);
  const bark = M.custom('ts:bark', 'weathered', () => flatGeo(new THREE.CylinderGeometry(0.5, 0.62, 1, 7, 1, true).translate(0, 0.5, 0)));
  const root = M.custom('ts:aerial', 'weathered', () => flatGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 4, 1, true).translate(0, 0.5, 0)));
  const pipe = M.custom('ts:rootPipe', 'brick', () => flatGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true).translate(0, 0.5, 0)));
  const massA = M.custom('ts:banyanA', 'green', () => flatGeo(new THREE.IcosahedronGeometry(1, 1)));
  const massB = M.custom('ts:banyanB', 'grass', () => flatGeo(new THREE.IcosahedronGeometry(1, 1)));
  // the trunks: thick ones in a broken ring round the open centre where the main trunk stood, thinner ones further out
  const trunks: V2[] = [];
  for (let tries = 0; tries < 400 && trunks.length < 34; tries++) {
    const e = (rand() * 2 - 1) * RX * 0.86, n = (rand() * 2 - 1) * RZ * 0.86;
    const r = Math.hypot(e / RX, n / RZ);
    if (r < 0.2 || !inCrown(e, n, 0.86)) continue;
    const p = P(e, n);
    if (!clear(p, 3) || avenues.some((l) => lineDist(p, l) < 3) || trunks.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 4.5)) continue;
    trunks.push(p);
    const w = (r < 0.5 ? 1.0 + rand() * 0.8 : 0.45 + rand() * 0.6);
    const g = M.g(p[0], p[1]), th = H * (0.5 + rand() * 0.12);
    M.put(bark, p[0], g - 0.3, p[1], rand() * 6.3, w, th, w * (0.8 + rand() * 0.4));
    // a limb from the top of the trunk out towards the crown's edge
    const a = Math.atan2(n, e) + (rand() - 0.5) * 1.2, d = 5 + rand() * 6;
    const tip: V2 = [p[0] + (E[0] * Math.cos(a) + N[0] * Math.sin(a)) * d, p[1] + (E[1] * Math.cos(a) + N[1] * Math.sin(a)) * d];
    M.G.beam('weathered', [p[0], g + th * 0.85, p[1]], [tip[0], g + th * 1.02, tip[1]], w * 0.45, w * 0.4);
  }
  // hanging aerial roots, most stopping short of the ground; new ones trained down rust-red pipes near the paths
  let pipes = 0;
  for (let k = 0; k < 70; k++) {
    const e = (rand() * 2 - 1) * RX, n = (rand() * 2 - 1) * RZ;
    if (!inCrown(e, n, 0.95)) continue;
    const p = P(e, n);
    if (!clear(p, 1)) continue;
    const g = M.g(p[0], p[1]), full = rand() < 0.35, len = full ? H * 0.55 : H * (0.18 + rand() * 0.25);
    M.put(root, p[0], g + H * 0.56 - len, p[1], rand() * 3, 0.1 + rand() * 0.08, len, 0.1 + rand() * 0.08);
    if (full && pipes < 12 && avenues.some((l) => lineDist(p, l) < 9)) { M.put(pipe, p[0], g - 0.2, p[1], 0, 0.32, 3.2, 0.32); pipes++; }
  }
  // the crown: a low, wide canopy in two layers of flattened masses (a darker underside, a lighter undulating top), with a
  // gap over the old centre where the main trunk stood
  for (const [layer, rows, cols, yk, rk, flat] of [[0, 4, 6, 0.55, 1.15, 0.24], [1, 3, 5, 0.78, 0.95, 0.3]] as [number, number, number, number, number, number][]) {
    for (let i = -cols; i <= cols; i++) for (let j = -rows; j <= rows; j++) {
      const e = (i / cols) * RX * 0.92 + (rand() - 0.5) * 5, n = (j / rows) * RZ * 0.9 + (rand() - 0.5) * 5;
      const edge = Math.hypot(e / RX, n / RZ);
      if (!inCrown(e, n, layer ? 0.86 : 0.97) || edge < 0.16) continue;
      if (layer === 0 && (i + j) % 2) continue;
      const p = P(e, n);
      if (!clear(p, 2.5)) continue;
      const r = (7 + rand() * 2.5) * rk * (1 - edge * 0.25);
      M.put(layer ? (rand() < 0.65 ? massB : massA) : massA, p[0], M.g(p[0], p[1]) + H * yk - edge * 1.4, p[1], rand() * 6.3, r * (1 + rand() * 0.25), r * flat, r);
    }
  }
  // the paved core among the trunks and a low railing round it, open where the paths come in
  const core: V2[] = [];
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; core.push(P(Math.cos(a) * RX * 0.5, Math.sin(a) * RZ * 0.5)); }
  const yC = Math.max(...core.map(([x, z]) => M.g(x, z)));
  M.G.walls('stone', core, yC - 0.8, yC + 0.12);
  M.G.cap('concrete', core, yC + 0.12, 1);
  const ring2: V2[] = [];
  for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; ring2.push(P(Math.cos(a) * RX * 0.8, Math.sin(a) * RZ * 0.8)); }
  const post = M.unit('box', 'darkSteel');
  for (let k = 0; k < ring2.length; k++) {
    const a = ring2[k], b = ring2[(k + 1) % ring2.length], m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (!clear(m, 1) || avenues.some((l) => lineDist(m, l) < 3)) continue;
    const ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    M.put(post, a[0], ga - 0.2, a[1], 0, 0.07, 1.1, 0.07);
    M.G.beam('darkSteel', [a[0], ga + 0.85, a[1]], [b[0], gb + 0.85, b[1]], 0.05, 0.05);
    M.G.beam('darkSteel', [a[0], ga + 0.4, a[1]], [b[0], gb + 0.4, b[1]], 0.04, 0.04);
  }
  return trunks.length;
}

/** A Vijayanagar trilithon: two carved granite pillars and a lintel, turned by ang (its opening across that direction). */
function trilithon(M: Site['M'], p: V2, ang: number) {
  const g = M.g(p[0], p[1]), t: V2 = [Math.cos(ang), Math.sin(ang)], yaw = -ang;
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * 1.45, p[1] + t[1] * s * 1.45];
    M.G.box('granite', q[0], g + 0.1, q[1], 0.9, 0.6, 0.9, yaw);
    M.G.box('granite', q[0], g + 2.1, q[1], 0.55, 3.4, 0.55, yaw);
    M.G.box('darkGranite', q[0], g + 1.2, q[1], 0.6, 0.5, 0.6, yaw);
    M.G.box('darkGranite', q[0], g + 2.6, q[1], 0.6, 0.5, 0.6, yaw);
  }
  M.G.box('granite', p[0], g + 4.05, p[1], 3.9, 0.5, 0.65, yaw);
}

// ==================================================================================================== helpers

/** A cheap balustrade on top of a parapet: a dark slot band on the outer face, white posts every step and a coping. */
function balustrade(M: Site['M'], ring: V2[], y: number, h: number, step = 2.6) {
  for (const e of ringEdges(ring, 1.5)) {
    M.wallQuad('darkConcrete', e, 0.15, e.len - 0.15, y + 0.12, y + h - 0.12, 0.09);
    const n = Math.max(1, Math.round(e.len / step));
    for (let k = 0; k <= n; k++) { const u = (e.len * k) / n; M.wallQuad(TRIM, e, Math.max(0, u - 0.18), Math.min(e.len, u + 0.18), y + 0.1, y + h - 0.1, 0.1); }
    M.wallBox(TRIM, e, -0.15, e.len + 0.15, y + h - 0.12, y + h + 0.06, 0.16);
  }
}

/** The edge of a ring whose outward normal points most towards the nearest avenue. */
function facingAvenue(ring: V2[], avenues: V2[][]): Edge | undefined {
  const c = centreOf(ring);
  let best: V2 | null = null, bd = Infinity;
  for (const l of avenues) for (let i = 0; i + 1 < l.length; i++) {
    const a = l[i], b = l[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    const t = L2 > 0 ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / L2)) : 0;
    const q: V2 = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(q[0] - c[0], q[1] - c[1]);
    if (d < bd) { bd = d; best = q; }
  }
  const es = ringEdges(ring, 1);
  if (!best || !es.length) return es[0];
  const to: V2 = [best[0] - c[0], best[1] - c[1]];
  return es.reduce((b, e) => (e.n[0] * to[0] + e.n[1] * to[1] > b.n[0] * to[0] + b.n[1] * to[1] ? e : b));
}

function octRing(c: V2, r: number): V2[] { return Array.from({ length: 8 }, (_, k) => [c[0] + Math.cos((k / 8) * Math.PI * 2) * r, c[1] + Math.sin((k / 8) * Math.PI * 2) * r] as V2); }

function mergeFlat(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const p of parts) {
    const g = p.index ? p.toNonIndexed() : p;
    const a = g.getAttribute('position');
    for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i));
    if (g !== p) g.dispose();
    p.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function pick<T>(xs: T[], k: number): T { return xs[k % xs.length]; }
function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
