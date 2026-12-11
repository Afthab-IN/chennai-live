// Spencer Plaza, 769 Anna Salai (Mount Road), next to the Taj Connemara: one of India's first shopping malls. Spencer
// and Co. began on Mount Road in 1863-64 and opened India's first department store in 1895; its Indo-Saracenic store by
// W. N. Pogson burned down in 1983. The present Spencer Plaza (architects C. R. Narayana Rao and Co., contractor
// Tarapore and Co., developer Mangal Tirth Estate) opened in 1991 and was built in three phases: Phase I (about 3 lakh
// sq ft), Phase II (4 lakh sq ft, with basement parking for 600 cars) and Phase III (3 lakh sq ft, a colonnaded
// recreation of the old Spencer's round a full-height atrium under a glass roof). About 10.7 lakh sq ft on eight
// storeys in all: shops on the ground to second floors, offices on the fourth to seventh, car parks in the basements
// and on decks. It stands in November 2026, ageing and partly empty; a redevelopment has been talked about but has not
// started.
//
// MAPPED: OSM way w1128509238 is the whole complex ("self" suppression) and every block below is cut from its outline;
// the amenity=clock node n10320115181 on the Anna Salai front places the clock (the node is not in the record's
// features yet, so its model-frame position is the fallback). Frame: +z south-east to Anna Salai,
// +x north-east towards Binny Road; the Taj Connemara lies behind the eastern block.
// MEASURED (Google Open Buildings 2.5D, 2023, sampled on a 2 m grid): the compass-set office tower at the west end 55 to
// 60 m (drawn 57 m with its machine room); the blocks behind it stepping down to 46 to 47 m and 35 to 36 m at the back;
// the domed Phase III block 39 m with the dome to about 49 m; the Anna Salai front and the east block 26 to 28 m with the
// entrance tower 34 to 36 m; the oval car park at the back 12 to 16 m; the two courts inside the outline are open. OSM's
// seven levels (22.3 m) is far too low for most of it and is not used.
// ILLUSTRATED (from the Wikimedia Commons photographs of 2007 to 2013 and the near-vertical Google satellite view): the
// rose granite cladding with deep-set windows and stepped bays, the entrance tower with its dark glass slot, the crest
// panel and the SPENCER PLAZA plate on top, the clock, the tall dark green glass bay with the recessed portal and the red
// SPENCER PLAZA sign, banner frames, shopfronts and signs, the glass dome over the Phase III atrium, the long glass roof
// over the mall street, the hipped glass atrium roof of the east block, the oval deck car park with its rooftop court,
// rooftop water tanks, plant and telecom masts, the forecourt palms, lamp posts and parked cars. The developer's crest is
// a plain raised panel (logos are left out); the Tamil name sign seen on one front is not drawn (the letters are Latin
// only and its position is not known).
// Sources: Wikipedia "Spencer Plaza" (history, architects, phases, floors, parking); The News Minute, 22 Aug 2016 (state
// and occupancy); spencerplaza.co.in (access from Mount Road, the service road and Binny Road); Wikimedia Commons
// category "Spencer Plaza" (exterior photographs, the Phase III atrium and glass roof); Google satellite view (roofs);
// Google 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type Facade, type MKey, type V2, type V3, at, clip, core, edgeOf, ellipse, facade, inset, inside, mass,
  parkCars, plant, rect, ringEdges, screen, sign, signBand, skylight, subEdge, tanks, uplights, warm,
} from './_modern';

const GRANITE: MKey = 'pinkStone', PALE: MKey = 'sandstone', TRIM: MKey = 'offwhite';
const T_TOWER = 57.0, T_MID = 47.0, T_REAR = 36.0, T_DOME = 39.0, T_LINK = 27.0, T_POD = 19.0, T_FRONT = 27.5, T_ENT = 35.0,
  T_EAST = 27.5, T_STRIP = 13.5, T_PARK = 15.0;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 1991);
  const ring = kit.feature(lm, 'w1128509238')?.ring ?? kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Spencer Plaza footprint missing.' };
  const box = (x0: number, x1: number, z0: number, z1: number) => clip(clip(clip(clip(ring, 0, x0, true), 0, x1, false), 1, z0, true), 1, z1, false);
  const clockPt = kit.feature(lm, 'n10320115181')?.pt ?? [14.5, 67.7];

  // ---------------------------------------------------------------- the blocks, cut from the mapped outline
  const zones: { r: V2[]; top: number; f: Facade | null; body?: MKey }[] = [
    { r: box(-1e3, -44, -1e3, -50), top: T_REAR, f: OFFICE },
    { r: box(-1e3, -50, -50, -14), top: T_MID, f: OFFICE },
    { r: box(-44, -36, -76, -42), top: T_LINK, f: OFFICE },
    { r: box(-50, -18, -42, -2), top: T_DOME, f: OFFICE },
    { r: box(-44, -21, -2, 1e3), top: T_POD, f: SHOPS },
    { r: box(-21, 16, -8, 1e3), top: T_FRONT, f: OFFICE },
    { r: box(16, 48, 28, 1e3), top: T_FRONT, f: OFFICE },
    { r: box(48, 1e3, -1e3, 52), top: T_EAST, f: OFFICE },
    { r: box(48, 1e3, 52, 1e3), top: T_STRIP, f: SHOPS },
  ];
  // the height of whatever stands just outside a point (another block, the tower, or 0 for the open courts)
  const towerZone = box(-1e3, -44, -14, 1e3);
  const topAt = (p: V2): number => {
    let t = 0;
    for (const z of zones) if (z.r.length >= 3 && inside(p, z.r)) t = Math.max(t, z.top);
    if (towerZone.length >= 3 && inside(p, towerZone)) t = Math.max(t, 24);
    return t;
  };
  for (const z of zones) {
    if (z.r.length < 3) continue;
    mass(M, z.r, 0, z.top, { body: z.body ?? GRANITE, parapet: 1.2, roof: 'concrete', coping: TRIM, facade: null });
    for (const e of ringEdges(z.r, 2.5)) {
      if (onOutline(e, ring)) { graniteFace(M, e, z.top, z.f, 0); continue; }
      // a cut between two blocks: the face shows above the lower neighbour
      const nb = topAt(at(e, e.len / 2, 1.0));
      if (z.top - nb > 4) graniteFace(M, e, z.top, z.f, nb);
    }
  }
  // the front-west office tower, set on the compass at 45 degrees to the street, stepped at its corners
  const towerBase = box(-1e3, -44, -14, 1e3);
  if (towerBase.length >= 3) officeTower(M, towerBase, ring);

  // ---------------------------------------------------------------- the Phase III dome and the long glass roof
  dome(M, [-31, -19], 13.5, T_DOME);
  ridgeGlass(M, [-27, 37], [10, 2], 7.5, T_POD + 0.6, 2.8);
  // the oval deck car park at the back with its rounded ends and the court on its roof
  carPark(M, [-29.5, -69.0], [-6.0, -68.5], 7.6, T_PARK);
  // the two open courts inside the outline: cars parked on the ground
  parkCars(M, rect(-17, -58, 6, -22), 0.05, { share: 0.7, angle: Math.PI / 2 });
  parkCars(M, rect(20, -8, 46, 26), 0.05, { share: 0.6, angle: 0 });

  // ---------------------------------------------------------------- the Anna Salai front and the main entrance
  const fronts = ringEdges(ring, 3).filter((e) => e.n[1] > 0.9 && Math.min(e.a[1], e.b[1]) > 50);
  const main = fronts.find((e) => Math.min(e.a[0], e.b[0]) < 5 && Math.max(e.a[0], e.b[0]) > 25);
  if (main) entrance(M, main, clockPt);
  // the entrance tower over the left half of the projection, with the crest panel and the plate on top
  const et = box(-13, 6, 44, 1e3);
  if (et.length >= 3) entranceTower(M, et);
  // the east block: the hipped glass atrium roof, plant, tanks, lift rooms, telecom masts
  skylight(M, rect(60, 30, 86, 50), T_EAST + 0.05, { kind: 'pyramid', glass: 'glass@0.45', frame: 'white', kerb: 0.9, kerbMat: TRIM, rise: 4.5 });
  plant(M, rect(54, -4, 104, 24), T_EAST + 0.05, { density: 0.45, kinds: ['chiller', 'ahu', 'tank', 'tower'] });
  tanks(M, [[96, 46], [99, 46], [92, 26]], T_EAST + 0.05, 'white');
  // a big blue sheet over part of the east roof, as in the satellite view
  M.G.prism('boxBlue', rect(66, 12, 82, 26), T_EAST + 0.05, T_EAST + 0.25);
  // the front-centre roof: plant and water tanks
  plant(M, rect(-16, 0, 12, 38), T_FRONT + 0.05, { density: 0.4, kinds: ['ahu', 'tank', 'chiller'] });
  tanks(M, [[-10, 6], [-7, 6], [-4, 6], [20, 34], [23, 34]], T_FRONT + 0.05, 'black');
  // the west blocks' roofs: lift rooms, plant and the telecom masts seen in the photographs
  plant(M, rect(-86, -76, -50, -54), T_REAR + 0.05, { density: 0.35, kinds: ['ahu', 'tank', 'chiller'] });
  plant(M, rect(-86, -46, -56, -18), T_MID + 0.05, { density: 0.3, kinds: ['ahu', 'tank'] });
  core(M, -70, -62, 7, 6, T_REAR, 4.0, { mat: GRANITE });
  core(M, -72, -30, 8, 6, T_MID, 4.2, { mat: GRANITE });
  for (const [x, z, y, h] of [[-82, -74, T_REAR, 14], [-60, -56, T_REAR, 11], [-84, -20, T_MID, 12], [70, -2, T_EAST, 15]] as [number, number, number, number][]) mast(M, [x, z], y, h);

  // ---------------------------------------------------------------- the forecourt along Anna Salai
  const grove = new Grove(kit, lm, 1895);
  forecourt(M, grove, ring);
  grove.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Outline from OSM w1128509238 and the clock from node n10320115181; heights from Google 2.5D (the west office tower 57 m, '
      + 'the blocks behind it 47 and 36 m, the domed Phase III block 39 m, the Anna Salai front and east block 27.5 m, the entrance tower 35 m). '
      + 'Facades, the entrance with its signs, the dome, glass roofs and the car park are illustrated from photographs and the satellite view.',
  };
}

/** Office floors: rose granite with deep-set blue-grey windows in a grid, sills, every storey. */
const OFFICE: Facade = { kind: 'punched', wall: GRANITE, glass: 'glassBlue', lit: warm('glassBlue'), share: 0.36, mode: 'office', floor: 3.6, bay: 3.3, win: [2.0, 1.55], sillH: 0.95, sill: true, frame: TRIM };
/** Shop floors: glazed bays between granite piers. */
const SHOPS: Facade = { kind: 'shopfront', wall: GRANITE, glass: 'glass', lit: warm('glass'), share: 0.85, fascia: 1.1, fasciaMat: 'darkSteel', pier: 5.5 };

/** Is an edge of a cut block part of the mapped outline? */
function onOutline(e: Edge, ring: V2[]): boolean {
  const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dz) / (L2 || 1)));
    if (Math.hypot(a[0] + dx * t - m[0], a[1] + dz * t - m[1]) < 0.6) return true;
  }
  return false;
}

/**
 * A granite face: shopfronts on the two lowest storeys where the face is on the street side, the office grid above, a
 * floodlit wash on the street faces at night and a projecting granite pier every 13 m or so (the stepped bays).
 */
function graniteFace(M: Modern, e: Edge, top: number, f: Facade | null, from = 0) {
  const L = e.len;
  const street = e.n[1] > 0.5 && from < 1;
  const shopTop = street ? 9.6 : from;
  if (street && L > 4) facade(M, subEdge(e, 0.6, L - 0.6), 0.2, shopTop, { ...SHOPS, floor: 4.8 });
  if (f && f.kind !== 'shopfront' && top - shopTop > 4) facade(M, subEdge(e, 0.6, L - 0.6), shopTop + 0.6, top - 0.6, f);
  else if (f && f.kind === 'shopfront' && !street && from < 1) facade(M, subEdge(e, 0.6, L - 0.6), 0.2, Math.min(top - 0.5, 5.2), f);
  else if (f && f.kind === 'shopfront' && from >= 1 && top - from > 4) facade(M, subEdge(e, 0.6, L - 0.6), from + 0.6, top - 0.6, OFFICE);
  // granite piers standing proud of the face
  if (L > 16) {
    const n = Math.max(1, Math.round(L / 13));
    for (let k = 1; k < n; k++) M.wallBox(GRANITE, e, (L * k) / n - 0.9, (L * k) / n + 0.9, from > 0 ? from : -0.5, top + 1.2, 0.55);
  }
  // a pale band at each floor slab every second storey, and the floodlit wash on the street faces
  if (street) {
    M.wallBox(PALE, e, 0, L, shopTop - 0.5, shopTop + 0.2, 0.3);
    M.wallQuad('pinkStone@0.3', e, 0, L, shopTop + 0.3, top + 1.2, 0.02);
    signBand(M, e, 1, L - 1, shopTop - 1.6, 1.0, { back: null, off: 0.32 });
    uplights(M, e, 1, L - 1, 0, 6.5);
  }
}

/**
 * The west office tower: its ground floors fill the mapped outline (with the stepped corners on the south side), the
 * floors above rise in two set-back tiers to 57 m, faced in rose granite with a dark glass slot up each long face,
 * a machine room on top and the aviation light pair the height asks for.
 */
function officeTower(M: Modern, base: V2[], ring: V2[]) {
  mass(M, base, 0, 24.0, { body: GRANITE, parapet: 1.0, roof: 'concrete', coping: TRIM, facade: null });
  for (const e of ringEdges(base, 2.5)) if (onOutline(e, ring)) graniteFace(M, e, 24.0, OFFICE);
  // the upper tower: a square set on the compass (45 degrees in this frame), centred where the 2.5D peak is
  const c: V2 = [-65, 5], h = 21;
  const dia: V2[] = [[c[0] - h, c[1]], [c[0], c[1] - h], [c[0] + h, c[1]], [c[0], c[1] + h]];
  // clip the square's corners off (the stepped corners of the photographs)
  const cut = (r: V2[], k: number): V2[] => {
    const out: V2[] = [];
    for (let i = 0; i < r.length; i++) {
      const p = r[i], a = r[(i - 1 + r.length) % r.length], b = r[(i + 1) % r.length];
      const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]);
      out.push([p[0] + ((a[0] - p[0]) * k) / da, p[1] + ((a[1] - p[1]) * k) / da]);
      out.push([p[0] + ((b[0] - p[0]) * k) / db, p[1] + ((b[1] - p[1]) * k) / db]);
    }
    return out;
  };
  const t1 = cut(dia, 5.5), t2 = cut(inset(dia, 2.2), 6.5);
  mass(M, t1, 24.0, 46.0, { body: GRANITE, parapet: 1.0, roof: 'concrete', coping: TRIM, facade: OFFICE, base: 23.5 });
  mass(M, t2, 46.0, T_TOWER - 3.5, { body: GRANITE, parapet: 1.4, roof: 'concrete', coping: TRIM, facade: OFFICE, base: 45.5 });
  // dark glass slots up the middle of the four main faces
  for (const e of ringEdges(t1, 8)) {
    M.wallBox('darkGlass', e, e.len / 2 - 1.4, e.len / 2 + 1.4, 24.5, 45.5, 0.15);
  }
  for (const e of ringEdges(t2, 8)) M.wallBox('darkGlass', e, e.len / 2 - 1.4, e.len / 2 + 1.4, 46.2, T_TOWER - 4.0, 0.15);
  // the machine room and the water tanks on top, a circular emblem panel on one face (left plain, no logo)
  core(M, c[0] - 2, c[1] + 1, 10, 8, T_TOWER - 3.5, 3.5, { mat: GRANITE });
  tanks(M, [[c[0] + 7, c[1] - 3], [c[0] + 7, c[1] + 3]], T_TOWER - 3.5, 'black');
  for (const p of [[c[0] - 12, c[1]], [c[0] + 12, c[1]]] as V2[]) {
    M.G.post('darkSteel', p[0], p[1], T_TOWER - 3.5, T_TOWER - 2.3, 0.05, 0.05, 4);
    M.G.box('aviationRed', p[0], T_TOWER - 2.1, p[1], 0.45, 0.35, 0.45);
  }
}

/** The glass dome over the Phase III atrium: a granite drum, a ribbed glass dome and a small lantern. */
function dome(M: Modern, c: V2, r: number, y: number) {
  const n = 32;
  M.G.walls(GRANITE, ellipse(c, r + 0.8, r + 0.8, n), y - 0.5, y + 2.4);
  M.G.prism(TRIM, ellipse(c, r + 1.1, r + 1.1, n), y + 2.4, y + 2.9);
  const rings = 6, h = 7.5;
  for (let k = 0; k < rings; k++) {
    const t0 = k / rings, t1 = (k + 1) / rings;
    const r0 = Math.cos((t0 * Math.PI) / 2) * r, r1 = Math.max(0.6, Math.cos((t1 * Math.PI) / 2) * r);
    const y0 = y + 2.9 + Math.sin((t0 * Math.PI) / 2) * h, y1 = y + 2.9 + Math.sin((t1 * Math.PI) / 2) * h;
    const A = ellipse(c, r0, r0, n), B = ellipse(c, r1, r1, n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      M.G.quad('glass@0.42', [A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]], [A[i][0] - c[0], 1.4, A[i][1] - c[1]]);
    }
    // a ring rib at each course
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; M.G.beam('darkSteel', [A[i][0], y0 + 0.05, A[i][1]], [A[j][0], y0 + 0.05, A[j][1]], 0.16, 0.16); }
  }
  // the radial ribs
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    let prev: V3 | null = null;
    for (let k = 0; k <= 6; k++) {
      const t = k / 6, rr = Math.cos((t * Math.PI) / 2) * r, yy = y + 2.9 + Math.sin((t * Math.PI) / 2) * h + 0.08;
      const p: V3 = [c[0] + Math.cos(a) * rr, yy, c[1] + Math.sin(a) * rr];
      if (prev) M.G.beam('darkSteel', prev, p, 0.18, 0.18);
      prev = p;
    }
  }
  // the lantern
  M.G.post('glass@0.5', c[0], c[1], y + 2.9 + h - 0.3, y + 2.9 + h + 1.6, 1.4, 1.4, 12);
  M.G.post(TRIM, c[0], c[1], y + 2.9 + h + 1.6, y + 2.9 + h + 2.1, 1.7, 1.2, 12);
}

/** A long pitched glass roof over the mall street, running between two points, with its white ribs. */
function ridgeGlass(M: Modern, a: V2, b: V2, w: number, y: number, rise: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, nx = -tz, nz = tx;
  const P = (s: number, v: number, yy: number): V3 => [a[0] + tx * s + nx * v, yy, a[1] + tz * s + nz * v];
  M.G.walls(TRIM, [[P(0, -w / 2, 0)[0], P(0, -w / 2, 0)[2]], [P(L, -w / 2, 0)[0], P(L, -w / 2, 0)[2]], [P(L, w / 2, 0)[0], P(L, w / 2, 0)[2]], [P(0, w / 2, 0)[0], P(0, w / 2, 0)[2]]], y - 1.2, y);
  for (const s of [-1, 1]) M.G.quad('glass@0.45', P(0, s * w / 2, y), P(L, s * w / 2, y), P(L, 0, y + rise), P(0, 0, y + rise), [nx * s, 1, nz * s]);
  for (const s of [0, L]) M.G.triF('glass@0.45', P(s, -w / 2, y), P(s, w / 2, y), P(s, 0, y + rise), [s ? tx : -tx, 0, s ? tz : -tz]);
  for (let s = 0; s <= L + 0.01; s += 2.6) {
    M.G.beam('white', P(s, -w / 2, y + 0.05), P(s, 0, y + rise + 0.05), 0.12, 0.12);
    M.G.beam('white', P(s, w / 2, y + 0.05), P(s, 0, y + rise + 0.05), 0.12, 0.12);
  }
  M.G.beam('white', P(0, 0, y + rise + 0.1), P(L, 0, y + rise + 0.1), 0.2, 0.2);
}

/**
 * The deck car park at the back: an oblong with half-round ends between two centres, open decks behind concrete bands,
 * and on its roof an oval court with a low wall.
 */
function carPark(M: Modern, c0: V2, c1: V2, r: number, top: number) {
  const L = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]), tx = (c1[0] - c0[0]) / L, tz = (c1[1] - c0[1]) / L;
  const ang = Math.atan2(tz, tx), outline: V2[] = [];
  for (let k = 0; k <= 10; k++) { const a = ang + Math.PI / 2 + (k / 10) * Math.PI; outline.push([c0[0] + Math.cos(a) * r, c0[1] + Math.sin(a) * r]); }
  for (let k = 0; k <= 10; k++) { const a = ang - Math.PI / 2 + (k / 10) * Math.PI; outline.push([c1[0] + Math.cos(a) * r, c1[1] + Math.sin(a) * r]); }
  const lv = 4, fh = top / lv;
  M.G.walls('darkConcrete', outline, -1.5, top + 1.1);
  for (let i = 0; i < lv; i++) {
    const y = i * fh;
    M.G.walls('concrete', inset(outline, -0.05), y, y + 1.1);
    M.G.walls('darkConcrete@0.3', inset(outline, -0.02), y + 1.1, y + fh);
  }
  M.G.walls('concrete', inset(outline, -0.05), top, top + 1.1);
  M.G.cap('tarmac', outline, top, 1);
  // the oval court on the roof
  const mid: V2 = [(c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2];
  const court = ellipse(mid, L / 2 + 2, r - 3, 24, ang);
  M.G.prism('paintViolet', court, top + 0.02, top + 0.12);
  M.G.walls(TRIM, inset(court, -0.3), top, top + 0.9);
  // columns at the deck edge
  for (let k = 0; k < outline.length; k += 2) { const p = outline[k]; M.G.box('concrete', p[0], top / 2, p[1], 0.6, top, 0.6); }
}

/**
 * The main entrance on the projection: the tall dark green glass bay between granite piers with white banner frames,
 * the recessed portal with its steps and the red SPENCER PLAZA sign over it, and the clock high on the face.
 */
function entrance(M: Modern, e: Edge, clock: V2) {
  // u along the edge for a model-frame x (the edge runs roughly along x)
  const uOf = (x: number) => Math.max(0, Math.min(e.len, (x - e.a[0]) / (e.t[0] || 1)));
  const u0 = uOf(7), u1 = uOf(30), uc = uOf(clock[0]);
  const lo = Math.min(u0, u1), hi = Math.max(u0, u1);
  // the glass bay, about six storeys of dark green glass in a grid
  M.wallBox(GRANITE, e, lo - 0.3, hi + 0.3, -0.5, 22.6, 0.35);
  facade(M, subEdge(e, lo + 2.6, hi - 2.6), 0.3, 21.5, { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.8, mode: 'retail', floor: 3.6, bay: 3.0, mullion: 1.5, frame: 'darkSteel', band: 0.25, spandrel: 'darkSteel', off: 0.42 });
  // the granite piers either side with the big white banner frames
  for (const s of [lo + 1.3, hi - 1.3]) {
    M.wallBox(GRANITE, e, s - 1.3, s + 1.3, -0.5, 24.0, 0.9);
    M.wallBox('white@0.5', e, s - 1.1, s + 1.1, 9.0, 19.0, 0.12, 0.9);
  }
  // the recessed portal: a granite frame round dark glass, steps up to it
  M.wallBox(GRANITE, e, uc - 6.2, uc + 6.2, -0.5, 14.2, 1.2);
  M.wallQuad(warm('darkGlass'), e, uc - 4.6, uc + 4.6, 0.6, 12.4, 1.22);
  for (let k = 0; k < 4; k++) M.wallQuad('steel', e, uc - 4.6 + k * 3.07, uc - 4.6 + k * 3.07 + 0.08, 0.6, 12.4, 1.25);
  // the red sign: raised red letters on a dark red panel with a red frame
  const sp = at(e, uc, 1.25);
  M.wallBox('paintMaroon', e, uc - 7.4, uc + 7.4, 14.6, 17.6, 0.35, 1.2);
  M.wallBox('red@0.8', e, uc - 7.6, uc + 7.6, 14.4, 14.6, 0.4, 1.2);
  M.wallBox('red@0.8', e, uc - 7.6, uc + 7.6, 17.6, 17.8, 0.4, 1.2);
  sign(M, 'SPENCER PLAZA', { at: [sp[0] + e.n[0] * 0.35, sp[1] + e.n[1] * 0.35], y: 15.3, n: e.n, h: 1.5, depth: 0.22, mat: 'red@0.95', maxW: 13.6 });
  for (let k = 0; k < 4; k++) {
    const a = at(e, uc - 6.5, 1.6 + 0.6 * (4 - k)), b = at(e, uc + 6.5, 1.6 + 0.6 * (4 - k));
    M.G.beam('granite', [a[0], -0.3 + k * 0.18, a[1]], [b[0], -0.3 + k * 0.18, b[1]], 0.62, 0.36);
  }
  // the clock: a dark round face in a granite surround high on the face, lit at night
  const cu = uc, cy = 25.4;
  M.wallBox(GRANITE, e, cu - 3.2, cu + 3.2, 22.0, 27.6, 0.6);
  const c3 = at(e, cu, 0.65);
  const T = M.kit.THREE;
  const disc = new T.CircleGeometry(2.1, 20).applyMatrix4(new T.Matrix4().makeBasis(new T.Vector3(e.t[0], 0, e.t[1]), new T.Vector3(0, 1, 0), new T.Vector3(e.n[0], 0, e.n[1])).setPosition(c3[0], cy, c3[1]));
  M.G.add('clockFace', disc);
  disc.dispose();
  const rim = ellipse([0, 0], 2.25, 2.25, 20);
  for (let i = 0; i < rim.length; i++) {
    const p = rim[i], q = rim[(i + 1) % rim.length];
    M.G.beam('black', [c3[0] + e.t[0] * p[0], cy + p[1], c3[1] + e.t[1] * p[0]], [c3[0] + e.t[0] * q[0], cy + q[1], c3[1] + e.t[1] * q[0]], 0.28, 0.2);
  }
  for (const [ang, len] of [[-0.9, 1.2], [1.2, 1.7]] as [number, number][]) {
    const d: V2 = [Math.sin(ang) * len, Math.cos(ang) * len];
    M.G.beam('black', [c3[0] + e.n[0] * 0.08, cy, c3[1] + e.n[1] * 0.08], [c3[0] + e.n[0] * 0.08 + e.t[0] * d[0], cy + d[1], c3[1] + e.n[1] * 0.08 + e.t[1] * d[0]], 0.14, 0.06);
  }
  // two LED screens on the projection's west part (the shop sign boards)
  screen(M, e, uOf(1.5), 11.5, 2.6, 4.2, { mat: 'white@0.7', off: 0.4 });
}

/**
 * The entrance tower on the left of the projection: rose granite with a dark glass slot up its face, the crest panel
 * on top (a plain raised panel: the developer's crest is left out) with the small SPENCER PLAZA plate under it.
 */
function entranceTower(M: Modern, r: V2[]) {
  const rr = inset(r, -0.3);
  mass(M, rr, 0, T_ENT, { body: GRANITE, parapet: 1.0, roof: 'concrete', coping: TRIM, facade: null });
  for (const e of ringEdges(rr, 3)) {
    if (e.n[1] < -0.5) continue;
    facade(M, subEdge(e, 1, e.len - 1), T_FRONT + 0.8, T_ENT - 0.6, { ...OFFICE, share: 0.3 });
    if (e.n[1] > 0.5) M.wallQuad('pinkStone@0.32', e, 0, e.len, T_FRONT, T_ENT + 1.0, 0.02);
  }
  // one front plane across the tower (its front is stepped on the mapped outline): the dark glass slot up the middle,
  // the crest panel standing above the parapet and the plate with the name under it
  const xs = rr.map((p) => p[0]), zs = rr.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), zf = Math.max(...zs) - 3.2;
  const fe = edgeOf([x0 + 1, zf], [x1 - 1, zf], [0, zf + 10]);
  const um = fe.len / 2;
  M.wallBox('darkGlass', fe, um - 1.3, um + 1.3, 3, T_ENT - 0.5, 3.4);
  M.wallQuad(warm('darkGlass'), fe, um - 1.0, um + 1.0, 3.2, T_ENT - 0.8, 3.42);
  M.wallBox(GRANITE, fe, um - 4.4, um + 4.4, T_ENT, T_ENT + 5.8, 3.4);
  M.wallBox('bronze', fe, um - 2.4, um + 2.4, T_ENT + 1.5, T_ENT + 5.1, 0.2, 3.4);
  M.wallBox('bronze', fe, um - 1.2, um + 1.2, T_ENT + 5.1, T_ENT + 6.0, 0.2, 3.4);
  M.wallBox('offwhite', fe, um - 4.0, um + 4.0, T_ENT - 1.5, T_ENT + 0.7, 0.2, 3.4);
  sign(M, 'SPENCER PLAZA', { at: at(fe, um, 3.61), y: T_ENT - 1.15, n: fe.n, h: 0.95, depth: 0.12, mat: 'red@0.9', maxW: 7.6 });
}

/** A telecom mast on a roof: a lattice suggested by a slim post, two platforms and a few antennas. */
function mast(M: Modern, p: V2, y: number, h: number) {
  M.G.post('steel', p[0], p[1], y, y + h, 0.35, 0.12, 4);
  for (const k of [0.6, 0.9]) {
    M.G.box('steel', p[0], y + h * k, p[1], 1.6, 0.12, 1.6);
    for (const s of [-1, 1]) M.G.box('white', p[0] + s * 0.7, y + h * k + 0.6, p[1], 0.18, 1.2, 0.35);
  }
  M.G.box('aviationRed', p[0], y + h + 0.2, p[1], 0.3, 0.3, 0.3);
}

/** The forecourt between the building and Anna Salai: palms, the palm-shaped lamp posts, cars and autorickshaws. */
function forecourt(M: Modern, grove: Grove, ring: V2[]) {
  const zMax = Math.max(...ring.map((p) => p[1]));
  // the strip in front of the east blocks and the projection, and the open forecourt west of the entrance
  for (let x = -14; x < 104; x += 11) {
    const z = x > 48 ? 66 : x > 30 ? 66.5 : zMax + 3.5;
    if (x > -4 && x < 33) continue;
    grove.palm(x, z, 7 + M.rand() * 3);
  }
  // the palm-tree lamp posts at the entrance (blue trunks with lamp fronds)
  for (const x of [3, 27]) {
    M.G.post('paintBlue', x, 71.5, -0.3, 6.5, 0.18, 0.12, 6);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      M.G.beam('paintGreen', [x, 6.5, 71.5], [x + Math.cos(a) * 1.6, 5.8, 71.5 + Math.sin(a) * 1.6], 0.35, 0.08);
    }
    M.G.box('lamp', x, 6.7, 71.5, 0.5, 0.4, 0.5);
  }
  // cars and autorickshaws waiting along the service road in front and parked in the west forecourt
  for (let k = 0; k < 10; k++) {
    const x = -6 + k * 11;
    if (x > 0 && x < 34) continue;
    M.fleet.car(k % 3 === 1 ? 'auto' : 'car', x, 0, 75, 1, 0, (['busWhite', 'steel', 'black', 'busRed'] as MKey[])[k % 4]);
  }
  parkCars(M, rect(-86, 40, -24, 70), 0.05, { share: 0.55, angle: 0 });
}
