// TIDEL Park, Pattabiram: the third TIDEL Park in Tamil Nadu, built by TIDEL Park Ltd (TIDCO and ELCOT) on the Chennai to
// Tiruvallur High Road (CTH Road, NH 716) at Pattabiram, Avadi. A Grade A, IGBC Platinum office tower of 5.57 lakh sq ft on
// an 11.41 acre plot, built from 2020 for about Rs 330 crore and opened by Chief Minister M. K. Stalin on 22 November 2024
// for about 6,000 IT professionals, with a food court in a separate block, 927 car parks and 2,280 two-wheeler parks. In
// November 2026 it is open and leasing (warm-shell floors of about 25,000 sq ft).
//
// MAPPED (read from the record at build time): the site w1539684772 (suppression "inside": every building in it is built
// here); the tower w1539684773 on its OSM footprint, whose two small bumps at the north corners are the white service core
// band standing proud of the glass box; the canteen w1539684774 (TIDEL Park canteen, the food court block) with the
// pergola on its notch; the plant building w1539684775; the long 2.5D footprint o8735bcef.
// HEIGHTS: OSM and Wikipedia give 22 floors (a ground and 21) and Wikipedia a 60 m roof, but 22 levels do not fit in
// 60 m. Google's 2.5D model read 70 m (median) and 77.5 m (80th percentile) over the tower's footprint in June 2023. The
// model takes a 4.8 m ground floor and 3.3 m office floors: the main roof at 70.8 m (floors 1 to 20), the 21st floor as
// a penthouse to 75.5 m, the core to 77 m.
// THE SKY GARDEN: Wikipedia puts the hanging garden on the 15th to 19th floors; the photographs show about four floors of
// glass above the frame and the frame about five floors tall, so the model cuts floors 12 to 16 back behind the frame.
// FROM PHOTOGRAPHS (Google Maps photos of October and November 2024 and June 2025) AND ESRI IMAGERY (Vantor WV03, 4 March
// 2026): deep blue glass on a fine grid; the sky garden behind a white box frame with V-shaped diagonals, two bays across
// the front and one bay down each side, its void lit at night; vertical warm LED lines up the glass at night; the white
// service core along the north side with its stacked ledges and small windows, rising above the glass, plant on its top;
// a roof garden round a central penthouse carrying solar panels; on the east face near the south-east corner the
// entrance porch on grey piers with TIDEL in letters on a grey stone wall beside it; a white totem north of the porch
// with TIDEL near its top (the logo above the letters is not drawn); the food court block in white with solar panels
// and a white pergola on its north-west corner; rows of cooling units on the plant building; the car park north of the
// tower in rows between planted strips.
// ILLUSTRATED: the frame's exact member sizes, the porch's size, plant, the two-wheeler shed (o8735bcef is 41 by 14 m at
// 4.2 m in the 2.5D: a shed is a guess), the parked cars (the March 2026 imagery shows the car park mostly empty; the
// model fills about a fifth of it), the compound wall, the gate booth on the highway, lamps and planting. The small 2.5D
// footprints in the car park and the lawn strips (o46edaac3, oe748cf69, o27dd2e6e, o89d47bf0, o85decbb0, o0bf2fd28,
// o06a0d626, ob05fd473, o10c0d0e6, oab107cd3, oca470e8c, o0e23d661, o092754ca, od6e49ae6, od77ff9e7) are bare paving,
// debris or planting in the March 2026 imagery and are not built.
// Sources: DT Next, 22 November 2024 (21 storeys, Rs 330 crore, 5.57 lakh sq ft, 11.41 acres, 6,000 professionals, 927
// cars and 2,280 bikes); Wikipedia "TIDEL Park Pattabiram" (2020 to 2024, opened 22 November 2024, 22 floors, 60 m,
// hanging garden on the 15th to 19th floors, gym on the 12th, food court block); TIDEL's licensing RFP on tidelpark.com
// as quoted in search results (Grade A, IGBC Platinum); properties.cityinfoservices.com listing (Ground + 21, ~25,000 sq ft
// floors, warm shell); Google Maps photos; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type MKey, type V2, type V3, at, axes, centreOf, compass, compoundWall, facade, facing,
  gatehouse, inset, mass, ringArea, ringEdges, seat, sign, solar, subEdgeOf, warm,
} from './_campus';
import { aviation, plant, roofParapet, tanks } from './_modern';
import { alignedNE, shedRoof } from './_itparks';

const ID = { TOWER: 'w1539684773', CANTEEN: 'w1539684774', PLANT: 'w1539684775', BIKES: 'o8735bcef-d9b1-42' };
/** storeys: a 4.8 m ground floor, twenty office floors of 3.3 m, the penthouse */
const GF = 4.8, FL = 3.3;
const level = (k: number) => GF + (k - 1) * FL;
const L12 = level(12), L17 = level(17), ROOF = level(21), PAR = 1.2, PENT = 3.9, CORE_TOP = 77.0;
/** the service core band along the north side, and the sky garden cut-out: 8.5 m deep on the front, 20 m along the sides */
const CORE = 16.5, VOID_S = 8.5, VOID_T = 20, VOID_SIDE = 7.5;

/** TIDEL's deep blue glass in fine silver mullions, a faint line at each floor */
const BLUE: Facade = { kind: 'curtain', glass: 'seatBlue', lit: warm('seatBlue'), share: 0.42, mode: 'office', floor: FL, bay: 3.6, mullion: 1.25,
  mw: 0.07, md: 0.16, frame: 'steel', band: 0.22, spandrel: 'boxBlue', wall: 'boxBlue' };
/** the recessed glass behind the sky garden, darker and lit more at night */
const INNER: Facade = { ...BLUE, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.6, mullion: 2.4, band: 0.3, spandrel: 'black', wall: 'black' };
/** the ground floor: dark glass between grey stone piers */
const LOBBY: Facade = { kind: 'curtain', glass: 'darkGlass', lit: warm('glass'), share: 0.85, mode: 'retail', floor: GF, bay: 4.2, mullion: 2.1,
  mw: 0.1, md: 0.18, frame: 'darkSteel', band: 0.7, spandrel: 'stone', wall: 'stone' };
/** the white frame of the sky garden, glowing softly at night (its members are lined with lights) */
const FRAME: MKey = 'white@0.75';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2024);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const { east, north } = compass(kit, lm);
  const south: V2 = [-north[0], -north[1]];
  const notes: string[] = [];
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const blocks: V2[][] = [];

  // ---------------------------------------------------------------- the tower
  const tr = ring(ID.TOWER);
  if (tr) { tower(C, tr, east, north); blocks.push(inset(tr, -3)); } else notes.push('The tower w1539684773 is not in the record.');

  // ---------------------------------------------------------------- the canteen (restaurant building)
  const cr = ring(ID.CANTEEN);
  if (cr) { canteen(C, cr, kit.feature(lm, ID.CANTEEN)?.bh ?? 12.2); blocks.push(inset(cr, -3)); }

  // ---------------------------------------------------------------- the plant building
  const pr = ring(ID.PLANT);
  if (pr) { plantBuilding(C, pr, kit.feature(lm, ID.PLANT)?.bh ?? 14.8, north); blocks.push(inset(pr, -3)); }

  // ---------------------------------------------------------------- the two-wheeler shed
  const br = ring(ID.BIKES);
  if (br) { shedRoof(C, br, 4.2, { roof: 'roofBlue', step: 5 }); bikes(C, br); blocks.push(inset(br, -2)); }

  // ---------------------------------------------------------------- the car park north of the tower
  // rows run north to south between planted strips 17.5 m apart (the March 2026 imagery), from the tower's north drive
  // to about 115 m north, and from the west boundary to about 60 m east of the tower
  if (tr) {
    const ax = alignedNE(tr, east, north);
    const q = tr.map((p) => ax.N(p));
    const n1t = Math.max(...q.map((x) => x[0])), e0t = Math.min(...q.map((x) => x[1])), e1t = Math.max(...q.map((x) => x[1]));
    const nA = n1t + 7, nB = n1t + 117, eA = e0t - 18, eB = e1t + 60;
    const ok = (p: V2) => insideRing(p, site) && !blocks.some((b) => insideRing(p, b));
    const cols: MKey[] = ['busWhite', 'busWhite', 'steel', 'darkSteel', 'busRed', 'boxBlue', 'black', 'steel'];
    const post = M.unit('box', 'darkSteel'), head = M.unit('box', 'lamp', false);
    const yawN = Math.atan2(north[1], north[0]);
    for (let e = eA + 8.75; e < eB - 3; e += 17.5) {
      // the planted strip and its small trees
      const s0 = ax.P(nA, e), s1 = ax.P(nB, e);
      if (ok(s0) || ok(s1)) {
        M.G.beam('grass', [s0[0], 0.12, s0[1]], [s1[0], 0.12, s1[1]], 1.4, 0.3);
        for (let n = nA + 5; n < nB - 3; n += 14) { const p = ax.P(n, e); if (ok(p)) C.grove.tree(p[0], p[1], 1.5 + M.rand() * 0.6, 3.0); }
      }
      // a row of bays on each side of the strip, cars nosed to the strip
      for (const side of [-1, 1]) {
        for (let n = nA + 1.5; n < nB - 1.5; n += 2.5) {
          const p = ax.P(n, e + side * 3.25);
          if (!ok(p) || M.rand() > 0.2) continue;
          M.fleet.car('car', p[0], M.g(p[0], p[1]), p[1], -east[0] * side, -east[1] * side, cols[Math.floor(M.rand() * cols.length)]);
        }
      }
      // lamp posts down the aisle beyond the rows
      for (let n = nA + 12; n < nB - 6; n += 32) {
        const p = ax.P(n, e + 8.75);
        if (!ok(p)) continue;
        M.put(post, p[0], M.g(p[0], p[1]) - 0.3, p[1], 0, 0.16, 9.3, 0.16);
        M.put(head, p[0], M.g(p[0], p[1]) + 8.9, p[1], -yawN, 1.8, 0.22, 0.5);
      }
    }
  }

  // ---------------------------------------------------------------- the gate on the highway, the drive and the wall
  // the entrance is the end of the site's long arm on the Chennai to Tiruttani highway: the edge of the site ring that
  // lies furthest south
  const gateE = ringEdges(site, 15).sort((p, q) => dot(at(p, p.len / 2), south) - dot(at(q, q.len / 2), south)).pop();
  let gateMid: V2 | null = null;
  if (gateE) {
    gateMid = at(gateE, gateE.len / 2, -4);
    const a = at(gateE, gateE.len / 2 - 9, -4), b = at(gateE, gateE.len / 2 + 9, -4);
    gatehouse(C, a, b, { kind: 'none', booth: 'median', barriers: 2 });
    // palms along the drive from the gate to the tower
    if (tr) {
      const tc = centreOf(tr);
      const d: V2 = [tc[0] - gateMid[0], tc[1] - gateMid[1]];
      const L = Math.hypot(d[0], d[1]), t: V2 = [d[0] / L, d[1] / L], nrm: V2 = [-t[1], t[0]];
      for (let s = 14; s < L - 40; s += 11) {
        for (const side of [-1, 1]) {
          const p: V2 = [gateMid[0] + t[0] * s + nrm[0] * side * 9, gateMid[1] + t[1] * s + nrm[1] * side * 9];
          if (!insideRing(p, site) || blocks.some((b) => insideRing(p, b))) continue;
          C.grove.palm(p[0], p[1], 6.5 + M.rand() * 2);
        }
      }
    }
  }
  compoundWall(C, site, { closed: true, h: 2.0, step: 10, rail: false, gaps: gateMid ? [[gateMid, 14]] : [] });
  // trees along the boundary inside the wall
  for (const e of ringEdges(site, 25)) {
    for (let u = 10; u < e.len - 10; u += 22) {
      const p = at(e, u, -5);
      if (blocks.some((b) => insideRing(p, b))) continue;
      if (M.rand() < 0.6) C.grove.tree(p[0], p[1], 2.6 + M.rand() * 1.5);
    }
  }

  C.build(group);
  notes.unshift('TIDEL Park, Pattabiram (opened 22 November 2024): the tower on its OSM footprint in deep blue glass, the white box frame with V diagonals round the five-floor sky garden cut-out (floors 12 to 16 from the photographs; Wikipedia says 15 to 19), the warm LED lines up the glass at night, the white service core along the north side rising above the glass, the roof garden round the solar-topped penthouse; the porch on the east face with TIDEL on its stone wall and the white TIDEL totem; the food court block with its pergola, the plant building, a two-wheeler shed (a guess), the car park and the gate on the highway. Storeys of 3.3 m give a 70.8 m roof (the 2.5D reads 70 to 77.5 m; the quoted 60 m cannot hold 22 levels). Parked cars, planting, lamps and the wall are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== the tower

function tower(C: Campus, tr: V2[], east: V2, north: V2) {
  const M = C.M;
  const ne = alignedNE(tr, east, north);
  const q = tr.map((p) => ne.N(p));
  const n0 = Math.min(...q.map((x) => x[0])), n1 = Math.max(...q.map((x) => x[0]));
  const nC = n1 - CORE;
  const ec0 = Math.min(...q.map((x) => x[1])), ec1 = Math.max(...q.map((x) => x[1]));
  const boxPts = q.filter((x) => x[0] < nC - 2);
  const eb0 = boxPts.length ? Math.min(...boxPts.map((x) => x[1])) : ec0 + 3;
  const eb1 = boxPts.length ? Math.max(...boxPts.map((x) => x[1])) : ec1 - 3;
  const B = (a: number, b: number, c: number, d: number) => ne.box(a, b, c, d);
  const box = B(n0, nC, eb0, eb1);
  const coreR = B(nC, n1, ec0, ec1);
  const y0 = seat(M, tr).y, base = seat(M, tr).lo - 1.5;
  const south: V2 = [-north[0], -north[1]];
  const glassFace = (e: Edge) => dot(e.n, north) < 0.7; // every face of the box but the one against the core

  // ---------------------------------------------------------------- the glass box: below the sky garden, and above it
  M.G.walls('boxBlue', box, base, y0 + L12);
  for (const e of ringEdges(box, 1)) {
    if (!glassFace(e)) continue;
    facade(M, e, y0, y0 + GF, LOBBY);
    facade(M, e, y0 + GF, y0 + L12, BLUE);
    // the stone band over the ground floor
    M.wallBox('stone', e, 0, e.len, y0 + GF - 0.9, y0 + GF + 0.15, 0.35);
  }
  M.G.walls('boxBlue', box, y0 + L17, y0 + ROOF + PAR);
  for (const e of ringEdges(box, 1)) if (glassFace(e)) facade(M, e, y0 + L17, y0 + ROOF, BLUE);
  roofParapet(M, box, y0 + ROOF, PAR, { roof: 'concrete', wall: 'white', coping: 'white', t: 0.4 });

  // ---------------------------------------------------------------- the sky garden: floors 13 to 16 cut back behind the frame
  const tPlan: V2[] = [
    ne.P(n0 + VOID_S, eb0 + VOID_SIDE), ne.P(n0 + VOID_S, eb1 - VOID_SIDE), ne.P(n0 + VOID_T, eb1 - VOID_SIDE), ne.P(n0 + VOID_T, eb1),
    ne.P(nC, eb1), ne.P(nC, eb0), ne.P(n0 + VOID_T, eb0), ne.P(n0 + VOID_T, eb0 + VOID_SIDE),
  ];
  M.G.walls('black', tPlan, y0 + L12, y0 + L17);
  for (const e of ringEdges(tPlan, 1)) {
    if (dot(e.n, north) > 0.7) continue;
    // the stretches of the side faces beyond the frame stay in the tower's blue glass; the rest is the recessed glass
    const m = ne.N(at(e, e.len / 2));
    const onOutline = Math.abs(m[1] - eb0) < 0.5 || Math.abs(m[1] - eb1) < 0.5;
    facade(M, e, y0 + L12, y0 + L17, onOutline ? BLUE : INNER);
    if (onOutline) M.G.walls('boxBlue', [e.a, e.b, at(e, e.len, -0.3), at(e, 0, -0.3)], y0 + L12, y0 + L17);
  }
  // the 13th floor balcony deck (with planters and small trees: the hanging garden) and the soffit of the 17th floor
  const voidRects = [B(n0, n0 + VOID_S, eb0, eb1), B(n0 + VOID_S, n0 + VOID_T, eb0, eb0 + VOID_SIDE), B(n0 + VOID_S, n0 + VOID_T, eb1 - VOID_SIDE, eb1)];
  for (const r of voidRects) {
    M.G.cap('concrete', r, y0 + L12, 1);
    M.G.cap('white', r, y0 + L17, -1);
  }
  const deck = C.deck(y0 + L12, y0);
  // planter beds along the inner face, small trees and shrubs in them
  for (const [a, b, c, d] of [[n0 + VOID_S - 1.6, n0 + VOID_S - 0.2, eb0 + VOID_SIDE, eb1 - VOID_SIDE], [n0 + 2, n0 + VOID_T, eb0 + VOID_SIDE - 1.6, eb0 + VOID_SIDE - 0.2],
    [n0 + 2, n0 + VOID_T, eb1 - VOID_SIDE + 0.2, eb1 - VOID_SIDE + 1.6]] as [number, number, number, number][]) {
    M.G.prism('grass', B(a, b, c, d), y0 + L12, y0 + L12 + 0.7, 'grass');
  }
  for (let e = eb0 + VOID_SIDE + 3; e < eb1 - VOID_SIDE - 2; e += 6.5) { const p = ne.P(n0 + VOID_S - 0.9, e); deck.tree(p[0], p[1], 1.5, 2.6); }
  for (const e of [eb0 + VOID_SIDE - 0.9, eb1 - VOID_SIDE + 0.9]) for (let n = n0 + 5; n < n0 + VOID_T - 2; n += 6) { const p = ne.P(n, e); deck.tree(p[0], p[1], 1.3, 2.4); }
  // glass balustrade along the deck's outer edge
  const outerLine: V2[] = [ne.P(n0 + VOID_T, eb0), ne.P(n0, eb0), ne.P(n0, eb1), ne.P(n0 + VOID_T, eb1)];
  for (let i = 0; i + 1 < outerLine.length; i++) {
    const a = outerLine[i], b = outerLine[i + 1];
    M.G.quad('glass@0.3', [a[0], y0 + L12, a[1]], [b[0], y0 + L12, b[1]], [b[0], y0 + L12 + 1.15, b[1]], [a[0], y0 + L12 + 1.15, a[1]], [0, 0, 1], true);
  }

  // ---------------------------------------------------------------- the white Warren frame round the sky garden
  const out = 0.55; // the frame stands a little proud of the glass line
  const corner = (n: number, e: number, dn: number, de: number): V2 => ne.P(n - dn * out, e + de * out);
  const SW = corner(n0, eb0, 1, -1), SE = corner(n0, eb1, 1, 1);
  const WN = corner(n0 + VOID_T, eb0, 0, -1), EN = corner(n0 + VOID_T, eb1, 0, 1);
  const yb = y0 + L12, yt = y0 + L17;
  const chord = (a: V2, b: V2) => {
    M.G.beam(FRAME, [a[0], yb + 0.1, a[1]], [b[0], yb + 0.1, b[1]], 1.0, 1.5);
    M.G.beam(FRAME, [a[0], yt + 0.55, a[1]], [b[0], yt + 0.55, b[1]], 1.0, 1.9);
  };
  const post = (p: V2) => M.G.beam(FRAME, [p[0], yb, p[1]], [p[0], yt + 1.4, p[1]], 1.1, 1.1);
  const truss = (a: V2, b: V2, bays: number) => {
    const d: V2 = [(b[0] - a[0]) / bays, (b[1] - a[1]) / bays];
    for (let k = 0; k <= bays; k++) post([a[0] + d[0] * k, a[1] + d[1] * k]);
    for (let k = 0; k < bays; k++) {
      // a V in each bay: from the top corners down to the middle of the bottom chord
      const p0: V2 = [a[0] + d[0] * k, a[1] + d[1] * k], pm: V2 = [a[0] + d[0] * (k + 0.5), a[1] + d[1] * (k + 0.5)], p1: V2 = [a[0] + d[0] * (k + 1), a[1] + d[1] * (k + 1)];
      M.G.beam(FRAME, [p0[0], yt - 0.4, p0[1]], [pm[0], yb + 0.8, pm[1]], 0.85, 0.85);
      M.G.beam(FRAME, [pm[0], yb + 0.8, pm[1]], [p1[0], yt - 0.4, p1[1]], 0.85, 0.85);
    }
  };
  chord(SW, SE); chord(SW, WN); chord(SE, EN);
  truss(SW, SE, 2); truss(SW, WN, 1); truss(SE, EN, 1);

  // ---------------------------------------------------------------- the vertical LED lines up the glass (lit at night)
  // warm lines on the mullions every 3.6 m on the three glass faces, from the lobby to the roof, broken by the frame
  const led = M.unit('fin', 'sign');
  for (const e of ringEdges(box, 2)) {
    if (!glassFace(e)) continue;
    const n = Math.max(1, Math.round(e.len / 3.6));
    for (let k = 1; k < n; k++) {
      const u = (e.len * k) / n, p = at(e, u, 0.12);
      const nn = ne.N(p);
      const inFrame = nn[0] < n0 + VOID_T + 0.5;
      M.onWall(led, p[0], y0 + GF + 0.3, p[1], e.n, 0.1, (inFrame ? L12 : ROOF) - GF - 0.3, 0.08);
      if (inFrame) M.onWall(led, p[0], y0 + L17 + 1.6, p[1], e.n, 0.1, ROOF - L17 - 1.6, 0.08);
    }
  }

  // ---------------------------------------------------------------- the service core: white, a column of small windows and ledges
  M.G.walls('white', coreR, base, y0 + CORE_TOP);
  roofParapet(M, coreR, y0 + CORE_TOP, 0.9, { roof: 'concrete', wall: 'white', coping: 'offwhite' });
  for (const e of ringEdges(coreR, 2)) {
    const along = Math.abs(dot(e.n, north));
    if (along > 0.7 && dot(e.n, north) < 0) {
      // the south face of the core shows only above the glass box roof: a band of louvres at the plant level
      M.wallQuad('darkSteel', e, 2, e.len - 2, y0 + ROOF + PAR + 0.6, y0 + CORE_TOP - 1.2, 0.05);
      continue;
    }
    if (along > 0.7) {
      // the long north face: windows grouped at the stairs and toilets
      facade(M, e, y0 + GF, y0 + CORE_TOP - 1.5, { kind: 'punched', wall: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.3, mode: 'office',
        floor: FL, bay: 7.5, win: [1.4, 1.5], sillH: 0.9 });
      continue;
    }
    // the short ends: two columns of small windows and a stack of ledges at every floor
    const lit = warm('darkGlass');
    for (let k = 1; k <= 21; k++) {
      const y = y0 + level(k);
      for (const u of [e.len * 0.3, e.len * 0.62]) M.wallQuad(M.rand() < 0.35 ? lit : 'darkGlass', e, u - 0.55, u + 0.55, y + 0.9, y + 2.3, 0.05);
      M.wallBox('white', e, e.len * 0.78, e.len - 0.6, y + 0.05, y + 0.3, 1.1);
    }
  }
  plant(M, inset(B(nC + 1.5, n1 - 1.5, ec0 + 2, ec0 + 26), 0), y0 + CORE_TOP, { density: 0.7, kinds: ['tower', 'chiller', 'tower'] });
  tanks(M, [ne.P(nC + 5, ec1 - 8), ne.P(nC + 5, ec1 - 12), ne.P(n1 - 5, ec1 - 8)], y0 + CORE_TOP, 'white');

  // ---------------------------------------------------------------- the roof: a lawn ring round the penthouse and its solar panels
  const eMid = (eb0 + eb1) / 2;
  const pn0 = n0 + 10, pn1 = nC - 0.2, pe0 = eMid - 14.5, pe1 = eMid + 14.5;
  const pent = B(pn0, pn1, pe0, pe1);
  for (const [a, b, c, d] of [[n0 + 0.5, pn0, eb0 + 0.5, eb1 - 0.5], [pn0, pn1, eb0 + 0.5, pe0], [pn0, pn1, pe1, eb1 - 0.5]] as [number, number, number, number][]) {
    M.G.prism('grass', B(a, b, c, d), y0 + ROOF, y0 + ROOF + 0.35, 'grass');
  }
  mass(M, pent, y0 + ROOF, y0 + ROOF + PENT, { facade: { ...BLUE, mullion: 1.8 }, body: 'boxBlue', parapet: 0.8, base: y0 + ROOF, roof: 'concrete', coping: 'white' });
  solar(M, inset(pent, 1.2), y0 + ROOF + PENT + 0.05, { margin: 0.6, seg: 6, row: 4.2, share: 0.95 });
  // lamps round the roof garden
  const lamp = M.unit('box', 'lamp', false);
  for (const e of ringEdges(inset(box, 2.6), 4)) {
    if (dot(e.n, north) > 0.7) continue;
    for (let u = 4; u < e.len - 2; u += 9) { const p = at(e, u); M.put(lamp, p[0], y0 + ROOF + 0.35, p[1], 0, 0.3, 0.3, 0.3); }
  }
  // aviation lights on the core and the penthouse
  for (const p of [ne.P(nC + 0.6, ec0 + 0.6), ne.P(nC + 0.6, ec1 - 0.6), ne.P(n1 - 0.6, ec0 + 0.6), ne.P(n1 - 0.6, ec1 - 0.6)]) aviation(M, p[0], y0 + CORE_TOP + 0.9, p[1]);
  aviation(M, ne.P(n0 + 10.6, eMid)[0], y0 + ROOF + PENT + 0.8, ne.P(n0 + 10.6, eMid)[1]);

  // ---------------------------------------------------------------- the porch on the east face, the stone wall and the totem
  // the drop-off is on the east face by the car park, near the south-east corner (the June 2025 photograph and the March
  // 2026 imagery); TIDEL in letters on the grey stone wall at the porch's corner end; the totem north of the porch
  const eastF = facing(box, east);
  if (eastF) {
    const fwd = dot(eastF.t, south) > 0 ? 1 : -1; // +1 when the edge runs towards the front (south)
    const span = (a: number, b: number): [number, number] => (fwd > 0 ? [eastF.len - b, eastF.len - a] : [a, b]);
    const [s0, s1] = span(1.0, 9.0), [p0, p1] = span(9.5, 27.5);
    // the stone wall with TIDEL, standing out from the corner
    M.wallBox('stone', eastF, s0, s1, y0 - 0.3, y0 + GF + 2.4, 1.6);
    sign(M, 'TIDEL', { at: at(eastF, (s0 + s1) / 2, 1.62), y: y0 + 3.0, n: eastF.n, h: 1.0, mat: 'white@0.6', depth: 0.08 });
    // the porch: a deep grey box canopy on grey piers, its soffit lit
    const ef: Edge = subEdgeOf(eastF, p0, p1);
    const yC = y0 + 7.4, depth = 9.0;
    M.wallBox('cladding', ef, 0, ef.len, yC, yC + 1.5, depth);
    M.wallBox('white@0.45', ef, 0.3, ef.len - 0.3, yC - 0.06, yC, depth - 0.3);
    const col = M.unit('box', 'concrete');
    for (const u of [0.8, ef.len / 2, ef.len - 0.8]) { const p = at(ef, u, depth - 0.9); M.put(col, p[0], y0 - 0.3, p[1], 0, 1.0, yC + 0.3 - y0, 1.0); }
    // the totem by the drive: white, TIDEL near its head on both faces
    const [t0] = span(48, 48);
    const tp = at(eastF, t0, depth + 5);
    const g = M.g(tp[0], tp[1]), rot = -Math.atan2(eastF.t[1], eastF.t[0]);
    M.G.box('white', tp[0], g + 4.3, tp[1], 1.7, 9.2, 0.7, rot);
    M.G.box('stone', tp[0], g + 0.2, tp[1], 2.2, 0.8, 1.2, rot);
    for (const sg of [1, -1]) {
      const nn: V2 = [eastF.n[0] * sg, eastF.n[1] * sg];
      sign(M, 'TIDEL', { at: [tp[0] + nn[0] * 0.36, tp[1] + nn[1] * 0.36], y: g + 7.0, n: nn, h: 0.36, mat: 'boxBlue@0.4', depth: 0.04 });
    }
  }
}

// ================================================================================================== the other buildings

/** The food court block: three floors in white with rows of windows, solar panels; the pergola on its notch. */
function canteen(C: Campus, ring: V2[], h: number) {
  const M = C.M;
  const ax = axes(ring);
  // the main block is the band about 24 m deep along the footprint's longest edge (imagery); the rest is the pergola wing
  const le = ringEdges(ring, 1).sort((a, b) => b.len - a.len)[0];
  const vL = ax.U(at(le, le.len / 2))[1];
  const nearMax = Math.abs(vL - ax.v1) < Math.abs(vL - ax.v0);
  const main = nearMax ? ax.cut(ax.u0 - 1, ax.u1 + 1, ax.v1 - 23.7, ax.v1 + 1) : ax.cut(ax.u0 - 1, ax.u1 + 1, ax.v0 - 1, ax.v0 + 23.7);
  const wing = nearMax ? ax.cut(ax.u0 - 1, ax.u1 + 1, ax.v0 - 1, ax.v1 - 23.7) : ax.cut(ax.u0 - 1, ax.u1 + 1, ax.v0 + 23.7, ax.v1 + 1);
  const body = main.length >= 3 ? main : ring;
  const st = seat(M, body), y0 = st.y, top = y0 + Math.max(9, h - 1.0);
  mass(M, body, y0, top, {
    facade: { kind: 'punched', wall: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.7, mode: 'retail', floor: (top - y0) / 3, bay: 3.4, win: [2.2, 1.8], sillH: 0.9 },
    body: 'white', parapet: 1.0, base: st.lo - 1.5, roof: 'concrete', coping: 'offwhite',
  });
  solar(M, inset(body, 3.5), top + 0.05, { share: 0.5, seg: 5, row: 4.5, margin: 1 });
  const c = centreOf(body);
  M.G.box('white', c[0], top + 1.6, c[1], 6, 3.2, 5, -ax.ang);
  if (wing.length >= 3 && ringArea(wing) > 30) {
    // the pergola: white beams in a grid over the terrace on slender posts, one storey up
    const wy = y0 + 5.6;
    M.G.prism('concrete', wing, y0 - 0.5, y0 + 0.3, 'concrete');
    const wa = axes(wing);
    for (let u = wa.u0 + 0.4; u <= wa.u1 - 0.3; u += 1.6) M.G.beam('white', [...p3(wa.P(u, wa.v0), wy)], [...p3(wa.P(u, wa.v1), wy)], 0.25, 0.5);
    for (let v = wa.v0 + 0.4; v <= wa.v1 - 0.3; v += 3.2) M.G.beam('white', [...p3(wa.P(wa.u0, v), wy + 0.4)], [...p3(wa.P(wa.u1, v), wy + 0.4)], 0.3, 0.4);
    const pst = M.unit('box', 'white');
    for (const [u, v] of [[wa.u0 + 0.5, wa.v0 + 0.5], [wa.u1 - 0.5, wa.v0 + 0.5], [wa.u0 + 0.5, wa.v1 - 0.5], [wa.u1 - 0.5, wa.v1 - 0.5]] as V2[]) {
      const p = wa.P(u, v); M.put(pst, p[0], y0, p[1], 0, 0.4, wy - y0 + 0.6, 0.4);
    }
  }
}

/** The plant building: white walls, louvres, five rows of cooling units on the roof, generator radiators on one side. */
function plantBuilding(C: Campus, ring: V2[], h: number, north: V2) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, top = y0 + Math.max(8, h - 3.0);
  mass(M, ring, y0, top, { facade: (e) => (dot(e.n, north) > 0.5 ? null : { kind: 'louvred', wall: 'offwhite', frame: 'steel', floor: 4 }), body: 'offwhite', parapet: 0.9, base: st.lo - 1.5,
    roof: 'concrete', coping: 'white' });
  const ax = axes(ring);
  const unitK = M.unit('box', 'white'), fan = M.unit('cyl', 'black');
  const rows = 5;
  for (let k = 0; k < rows; k++) {
    const v = ax.v0 + 4 + ((ax.v1 - ax.v0 - 8) * (k + 0.5)) / rows;
    for (let u = ax.u0 + 4; u < ax.u1 - 4; u += 4.2) {
      const p = ax.P(u, v);
      M.put(unitK, p[0], top, p[1], -ax.ang, 3.8, 2.4, 2.6);
      M.put(fan, p[0], top + 2.4, p[1], 0, 1.7, 0.3, 1.7);
    }
  }
}

/** Two-wheelers in rows under the shed (a few hundred of the 2,280 bike parks). */
function bikes(C: Campus, ring: V2[]) {
  const M = C.M;
  const ax = axes(ring);
  const k = M.unit('box', 'black');
  for (const v of [ax.v0 + 2.5, ax.v1 - 2.5]) {
    for (let u = ax.u0 + 1; u < ax.u1 - 1; u += 0.9) {
      if (M.rand() < 0.35) continue;
      const p = ax.P(u, v);
      M.put(k, p[0], M.g(p[0], p[1]), p[1], -ax.ang + Math.PI / 2, 1.8, 1.05, 0.5);
    }
  }
}

// ================================================================================================== small utilities

function dot(a: V2, b: V2) { return a[0] * b[0] + a[1] * b[1]; }
function p3(p: V2, y: number): V3 { return [p[0], y, p[1]]; }
function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
