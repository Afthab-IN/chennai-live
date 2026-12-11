// Ambit IT Park, No. 32 A and B, Ambit Park Road, Ambattur Industrial Estate: the IT park of Ambattur Clothing Ltd
// (ACL), completed in 2008: one sculpted office building of a basement, a ground and ten floors on about 5 acres, floors of
// about 92,300 sq ft and 8 to 11 lakh sq ft built (the listings disagree), let to CSS Corp, NTT Data, Movate, iOPEX and
// others. The mapped site also takes in the north side of Ambit Park Road, where Prince Foundations' Prince Info Park
// (No. 81B, 2nd Main Road; Blocks A and B of a stilt and six floors with a terrace cafeteria, about 24,100 sq ft floors,
// 2006) stands with a third block of the same build that OSM leaves unnamed. All of it is in use in November 2026.
//
// MAPPED (read from the record at build time): the site w1558781672 (suppression "inside": every building in it is built
// here), across Ambit Park Road; the Ambit building w363860738 on its OSM footprint, its acute north-east corner the
// prow, its west end (west of the footprint's step) the lower service wing; Prince Info Park I w354280578, Prince Info
// Park II w354279961 and the third block w354280018; every other footprint the tiles leave to the model (gate cabins,
// sheds and plant along the boundaries) at its measured height.
// HEIGHTS: Ambit at Google's 2.5D height of 46.1 m, which a 5 m ground floor and ten floors of 4 m reach (the published
// ground and ten floors); the service wing at 17 m (the 2.5D reads 15 to 20 m there); the Prince blocks at a 4 m stilt
// and six floors of 3.9 m with the terrace cafeteria's roof at about 32 m (2.5D 33.5 to 34.4 m).
// FROM PHOTOGRAPHS (Wikimedia Commons "The Ambit IT Park, Ambattur" and "Ambit IT Park, Chennai", 2012; Google Maps
// aerial photograph, July 2024) AND ESRI IMAGERY (Vantor WV03, 4 March 2026): Ambit in layered bands, from the ground up:
// sandstone-coloured stone with dark glass shopfronts, a curved ribbon of blue glass, a band of horizontally ribbed
// metal, and above it a silver panel grid with long slot windows; a full-height blue glass section in the middle of the
// north front and a white grid of square windows towards the west; grey perforated metal cylinders (stair and lift
// cores) rising through the front; at the north-east the prow, whose upper floors cantilever over a curved soffit;
// green-painted roofs. Prince Info Park in white and grey with dark glass between white fins, the cafeteria under blue
// roof sheets. A tenant's red sign on the front cylinder is drawn as a plain lit panel with no words; no permanent
// building name sign shows in the photographs, so none is drawn.
// ILLUSTRATED: the exact widths of Ambit's facade zones and the bands' floors, the cylinders' positions and the prow's
// cut-back, the service wing's use, the Prince blocks' fin rhythm, plant, the parked cars, trees and the boundary wall.
// Sources: ambitpark.com (Ambattur Clothing Ltd); properties.cityinfoservices.com "Ambit IT Park" (basement, ground and
// 10 floors, ~92,300 sq ft floors, 2008, ~5 acres, CSS Corp and NTT Data) and "Prince Info Park Block A/B" (stilt and
// 6 floors, ~24,100 sq ft floors, 2006, Prince Foundations, terrace cafeteria); JLL listing "AMBIT IT Park"; Wikimedia
// Commons; Google Maps; Esri World Imagery; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, centreOf, compass, compoundWall, facade, inset, mass, ringEdges, seat,
  subEdgeOf, warm,
} from './_campus';
import { louvres, plant, tanks } from './_modern';
import { alignedNE, claimed, rest, siteRings } from './_itparks';

const ID = { AMBIT: 'w363860738', PRINCE1: 'w354280578', PRINCE2: 'w354279961', THIRD: 'w354280018' };
/** Ambit: a 5 m ground floor and ten floors of 4 m; the bands: ground (stone), floors 1-2 (blue glass), 3-4 (ribbed), 5-10 */
const A_GF = 5.0, A_FL = 4.0, A_ROOF = A_GF + 10 * A_FL, A_PAR = 1.1;
const yBand = (k: number) => A_GF + (k - 1) * A_FL; // the floor level of floor k (k >= 1)
/** Prince Info Park: a 4 m stilt and six floors of 3.9 m, the terrace cafeteria */
const P_ST = 4.0, P_FL = 3.9, P_ROOF = P_ST + 6 * P_FL, P_PAR = 1.2;

const BLUE: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: A_FL, bay: 3.0, mullion: 1.5,
  mw: 0.08, md: 0.14, frame: 'steel', band: 0.45, spandrel: 'roofBlue', wall: 'roofBlue' };
/** the silver panel grid with long slot windows */
const SILVER: Facade = { kind: 'ribbon', wall: 'steel', spandrel: 'steel', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.45, mode: 'office',
  floor: A_FL, band: 2.6, bay: 6, margin: 1.5 };
/** the white grid of square windows towards the east */
const WHITE: Facade = { kind: 'punched', wall: 'white', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.45, mode: 'office', floor: A_FL, bay: 3.2,
  win: [2.2, 2.2], sillH: 0.9 };
const SHOP: Facade = { kind: 'curtain', glass: 'darkGlass', lit: warm('glass'), share: 0.85, mode: 'retail', floor: A_GF, bay: 4.5, mullion: 2.25,
  mw: 0.1, md: 0.16, frame: 'darkSteel', band: 1.2, spandrel: 'sand', wall: 'sand' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2008);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const done = new Set<string>();
  const notes: string[] = [];
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const blocks: V2[][] = [];

  // ---------------------------------------------------------------- Ambit
  const ar = ring(ID.AMBIT);
  if (ar) { done.add(ID.AMBIT); blocks.push(ar); ambit(C, ar, east, north); } else notes.push('The Ambit building w363860738 is not in the record.');

  // ---------------------------------------------------------------- Prince Info Park and the third block
  for (const [id, k] of [[ID.PRINCE1, 0], [ID.PRINCE2, 1], [ID.THIRD, 2]] as [string, number][]) {
    const r = ring(id);
    if (!r) continue;
    done.add(id); blocks.push(r);
    prince(C, r, north, k);
  }

  // ---------------------------------------------------------------- every other footprint the tiles leave to the model
  rest(C, kit, lm, done, (rg) => claimed(sites, rg), { wall: 'offwhite' });

  // ---------------------------------------------------------------- parking between the Prince blocks, trees, the wall
  const north3 = [ID.THIRD, ID.PRINCE2, ID.PRINCE1].map(ring).filter((r): r is V2[] => !!r);
  if (north3.length >= 2) {
    // the yards between neighbouring blocks: a double row of cars in each, square to the blocks
    for (let i = 0; i + 1 < north3.length; i++) {
      const a = north3[i], b = north3[i + 1];
      const ne = alignedNE(a, east, north);
      const qa = a.map((p) => ne.N(p)), qb = b.map((p) => ne.N(p));
      const eA = Math.max(...qa.map((x) => x[1])), eB = Math.min(...qb.map((x) => x[1]));
      const n0 = Math.max(Math.min(...qa.map((x) => x[0])), Math.min(...qb.map((x) => x[0]))) + 3;
      const n1 = Math.min(Math.max(...qa.map((x) => x[0])), Math.max(...qb.map((x) => x[0]))) - 3;
      if (eB - eA < 12 || n1 - n0 < 10) continue;
      carRows(C, ne, n0, n1, (eA + eB) / 2, east);
    }
  }
  // shade trees along Ambit Park Road and the site boundary
  const lampPost = M.unit('box', 'darkSteel'), lampHead = M.unit('box', 'lamp', false);
  for (const b of blocks) {
    for (const e of ringEdges(inset(b, -6), 12)) {
      for (let u = 6; u < e.len - 4; u += 16) {
        const p = at(e, u, 0);
        if (!insideRing(p, site) || blocks.some((o) => insideRing(p, inset(o, -2)))) continue;
        if ((Math.round(u / 16) + Math.round(e.len)) % 3 === 0) {
          M.put(lampPost, p[0], M.g(p[0], p[1]) - 0.3, p[1], 0, 0.16, 8.3, 0.16);
          M.put(lampHead, p[0], M.g(p[0], p[1]) + 7.9, p[1], -Math.atan2(e.t[1], e.t[0]), 1.4, 0.2, 0.45);
        } else C.grove.tree(p[0], p[1], 2.6 + M.rand() * 1.4);
      }
    }
  }
  // the boundary wall, open where Ambit Park Road crosses the site and at the gates
  const gaps: [V2, number][] = [];
  for (const e of ringEdges(site, 1)) {
    // the road runs east-west through the site: open the wall where a boundary edge crosses the road's line
    const roadAt = roadCross(e, north, site);
    if (roadAt) gaps.push([roadAt, 16]);
  }
  compoundWall(C, site, { closed: true, h: 1.8, step: 8, rail: false, gaps });

  C.build(group);
  notes.unshift('Ambit IT Park (Ambattur Clothing Ltd, 2008) and, across Ambit Park Road inside the mapped site, Prince Info Park I and II and a third block of the same build: Ambit on its OSM footprint at the 2.5D 46.1 m in its layered bands (stone and shopfronts, blue glass, ribbed metal, a silver slot-window grid; blue glass and a white window grid on the front), the grey mesh cylinders, the cantilevered prow over a curved soffit and the lower service wing; the Prince blocks on stilts with white fins and the blue-roofed terrace cafeterias; gate cabins and sheds at their measured heights. Facade zones, cylinder positions, cars, trees and the wall are illustrated; no name sign shows in the photographs.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== Ambit

function ambit(C: Campus, ring: V2[], east: V2, north: V2) {
  const M = C.M;
  const ne = alignedNE(ring, east, north);
  const q = ring.map((p) => ne.N(p));
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  // the service wing: the footprint west of its step (the vertices at the step have the same e, within 0.5 m)
  const es = q.map((x) => x[1]).sort((a, b) => a - b);
  const e0 = es[0];
  let eStep = e0;
  for (let i = 1; i < es.length; i++) if (es[i] - es[i - 1] > 8 && es[i] - e0 < 45) { eStep = es[i]; break; }
  const n0 = Math.min(...q.map((x) => x[0])), n1 = Math.max(...q.map((x) => x[0]));
  const wing = eStep > e0 + 5 ? clipE(ring, ne, -Infinity, eStep) : [];
  const main = eStep > e0 + 5 ? clipE(ring, ne, eStep, Infinity) : ring;
  if (wing.length >= 3) serviceWing(C, wing, y0, base);

  // the prow: the acute corner at the north-east; the lower four floors are cut back round it
  const prowIdx = acuteCorner(main);
  const lower = prowIdx >= 0 ? cutCorner(main, prowIdx, 16) : main;
  const yUp = y0 + yBand(5); // the cantilever starts at the 5th floor

  // ---------------------------------------------------------------- the body: lower floors on the cut-back outline, upper on the full one
  M.G.walls('sand', lower, base, yUp);
  M.G.walls('steel', main, yUp, y0 + A_ROOF + A_PAR);
  if (prowIdx >= 0) {
    // the soffit under the cantilever: the full outline less the cut-back one, facing down, in a slope (the hull)
    const tip = main[prowIdx];
    const cut = lower.filter((p) => !main.some((m) => Math.hypot(m[0] - p[0], m[1] - p[1]) < 0.01));
    if (cut.length >= 2) {
      // a fan from the cut line up to the tip: the underside rises 6 m towards the point
      for (let i = 0; i + 1 < cut.length; i++) {
        M.G.triF('white@0.35', [cut[i][0], yUp, cut[i][1]], [cut[i + 1][0], yUp, cut[i + 1][1]], [tip[0], yUp + 6, tip[1]], [0, -1, 0], true);
      }
      M.G.triF('steel', [cut[0][0], yUp, cut[0][1]], [tip[0], yUp + 6, tip[1]], [tip[0], yUp, tip[1]], [0, 0, 1], true);
      M.G.triF('steel', [cut[cut.length - 1][0], yUp, cut[cut.length - 1][1]], [tip[0], yUp + 6, tip[1]], [tip[0], yUp, tip[1]], [0, 0, 1], true);
    }
  }
  // the bands on the lower outline: shopfronts in stone, blue glass, ribbed metal
  for (const e of ringEdges(lower, 1)) {
    facade(M, e, y0, y0 + A_GF, SHOP);
    facade(M, e, y0 + A_GF, y0 + yBand(3), { ...BLUE, share: 0.55 });
    ribbed(C, e, y0 + yBand(3), y0 + yBand(5));
    M.wallBox('white', e, 0, e.len, y0 + yBand(3) - 0.3, y0 + yBand(3) + 0.15, 0.9);
  }
  // the upper floors on the full outline: the north front in three zones, the slanted east face in glass, the rest silver
  const frontE = ringEdges(main, 10).filter((e) => dot(e.n, north) > 0.7).sort((a, b) => b.len - a.len)[0];
  for (const e of ringEdges(main, 1)) {
    if (e === frontE || (frontE && e.i === frontE.i)) {
      const L = e.len, westAtStart = dot(e.t, east) > 0;
      const zone = (a: number, b: number) => (westAtStart ? subEdgeOf(e, a * L, b * L) : subEdgeOf(e, (1 - b) * L, (1 - a) * L));
      // from the west: the white window grid, the blue glass middle, and the silver slot-window box over the prow
      facade(M, zone(0, 0.3), y0 + yBand(5), y0 + A_ROOF, WHITE);
      facade(M, zone(0.3, 0.58), y0 + yBand(5), y0 + A_ROOF, BLUE);
      facade(M, zone(0.58, 1), y0 + yBand(5), y0 + A_ROOF, SILVER);
      continue;
    }
    const slanted = Math.abs(dot(e.n, north)) < 0.85 && Math.abs(dot(e.n, east)) < 0.85;
    facade(M, e, y0 + yBand(5), y0 + A_ROOF, slanted ? { ...BLUE, mullion: 1.2, frame: 'white' } : SILVER);
  }
  // the roof (green-painted) and a white coping on the parapet (drawn edge by edge: the prow's acute corner defeats an inset)
  M.G.cap('roofGreen', main, y0 + A_ROOF, 1);
  for (const e of ringEdges(main, 0.5)) {
    const a = at(e, 0, -0.2), b = at(e, e.len, -0.2);
    M.G.beam('white', [a[0], y0 + A_ROOF + A_PAR, a[1]], [b[0], y0 + A_ROOF + A_PAR, b[1]], 0.45, 0.25);
    M.G.quad('steel', [a[0], y0 + A_ROOF, a[1]], [b[0], y0 + A_ROOF, b[1]], [b[0], y0 + A_ROOF + A_PAR, b[1]], [a[0], y0 + A_ROOF + A_PAR, a[1]], [-e.n[0], 0, -e.n[1]]);
  }
  // a grey roof terrace in the middle and plant
  const mid = ne.box(n0 + 18, n1 - 6, eStep + 40, eStep + 95);
  M.G.prism('concrete', mid, y0 + A_ROOF, y0 + A_ROOF + 0.12, 'concrete');
  plant(M, inset(main, 6), y0 + A_ROOF, { density: 0.22, avoid: [[centreOf(mid), 20]] });

  // ---------------------------------------------------------------- the grey mesh cylinders (stair and lift cores)
  const cyl = (p: V2, top: number) => {
    const r = 4.6;
    M.G.post('darkSteel', p[0], p[1], base, top, r, r, 18);
    for (let y = y0 + 3; y < top - 1; y += 2.0) M.G.post('steel', p[0], p[1], y, y + 0.18, r + 0.12, r + 0.12, 18, true);
    M.G.post('concrete', p[0], p[1], top, top + 0.4, r + 0.2, r + 0.2, 18);
  };
  if (frontE) {
    const L = frontE.len, westAtStart = dot(frontE.t, east) > 0;
    const pAt = (f: number) => at(frontE, westAtStart ? f * L : (1 - f) * L, 1.8);
    const c1 = pAt(0.58);
    cyl(c1, y0 + A_ROOF + 4.5);
    // the tenant's red sign on it, a plain lit panel
    const nF = frontE.n;
    M.G.box('red@0.7', c1[0] + nF[0] * 4.75, y0 + yBand(8), c1[1] + nF[1] * 4.75, 5.2, 1.6, 0.2, -Math.atan2(frontE.t[1], frontE.t[0]));
    cyl(pAt(0.04), y0 + A_ROOF + 3.0);
  }
  // one more where the prow meets the south face
  const southE = ringEdges(main, 10).filter((e) => dot(e.n, north) < -0.7).sort((a, b) => b.len - a.len)[0];
  if (southE) {
    const eastEnd = dot(southE.t, east) > 0 ? southE.len - 7 : 7;
    cyl(at(southE, eastEnd, 1.5), y0 + A_ROOF + 3.5);
  }
}

/** The lower service wing west of the step: stone and louvres, plant on the roof. */
function serviceWing(C: Campus, ring: V2[], y0: number, base: number) {
  const M = C.M, top = y0 + 17.0;
  mass(M, ring, y0, top, { facade: { kind: 'louvred', wall: 'sand', frame: 'steel', floor: 4.2 }, body: 'sand', parapet: 1.0, base, roof: 'roofGreen', coping: 'white' });
  plant(M, inset(ring, 3), top, { density: 0.45, kinds: ['chiller', 'ahu', 'tower'] });
}

/** A band of horizontally ribbed metal (beige) between y0 and y1 on an edge. */
function ribbed(C: Campus, e: Edge, y0: number, y1: number) {
  const M = C.M;
  M.wallQuad('sand', e, 0, e.len, y0, y1, 0.06);
  louvres(M, e, y0 + 0.2, y1 - 0.2, { spacing: 0.32, depth: 0.12, mat: 'stone', off: 0.08, thick: 0.08 });
}

// ================================================================================================== Prince Info Park

/** A Prince Info Park block: open stilt parking, six floors in white and grey with dark glass between white fins, a
 * terrace cafeteria under blue roof sheets at the north end of the roof, plant and tanks. */
function prince(C: Campus, ring: V2[], north: V2, k: number) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const roof = y0 + P_ROOF;
  // the stilt: columns and the dark parking floor behind them
  M.G.walls('darkConcrete', inset(ring, 1.2), base, y0 + P_ST);
  const col = M.unit('box', 'concrete');
  for (const e of ringEdges(ring, 4)) {
    const n = Math.max(1, Math.round(e.len / 7.5));
    for (let j = 0; j <= n; j++) { const p = at(e, Math.min(e.len - 0.4, Math.max(0.4, (e.len * j) / n)), -0.4); M.put(col, p[0], base, p[1], 0, 0.7, y0 + P_ST - base, 0.7); }
  }
  M.G.cap('concrete', ring, y0 + P_ST, -1);
  // the office floors
  const glass = k === 0 ? 'glassGreen' : 'darkGlass';
  mass(M, ring, y0 + P_ST, roof, {
    facade: { kind: 'curtain', glass, lit: warm(glass), share: 0.45, mode: 'office', floor: P_FL, bay: 3.0, mullion: 0, band: 1.1, spandrel: 'offwhite', wall: 'offwhite' },
    body: 'offwhite', parapet: P_PAR, base: y0 + P_ST, roof: 'concrete', coping: 'white',
  });
  for (const e of ringEdges(ring, 4)) {
    // white fins every 3 m and a grey frame at the corners
    const n = Math.max(1, Math.round(e.len / 3));
    const fin = M.unit('fin', 'white');
    for (let j = 1; j < n; j++) { const p = at(e, (e.len * j) / n, 0.05); M.onWall(fin, p[0], y0 + P_ST, p[1], e.n, 0.3, P_ROOF - P_ST + P_PAR, 0.55); }
    M.wallBox('cladding', e, 0, 1.6, y0 + P_ST, roof + P_PAR, 0.3);
    M.wallBox('cladding', e, e.len - 1.6, e.len, y0 + P_ST, roof + P_PAR, 0.3);
  }
  // the terrace cafeteria under blue sheets at the north end, plant and tanks on the rest
  const ax = alignedNE(ring, [north[1], -north[0]], north);
  const qq = ring.map((p) => ax.N(p));
  const n0 = Math.min(...qq.map((x) => x[0])), n1 = Math.max(...qq.map((x) => x[0]));
  const e0 = Math.min(...qq.map((x) => x[1])), e1 = Math.max(...qq.map((x) => x[1]));
  const caf = ax.box(n1 - 20, n1 - 1.5, e0 + 1.5, e1 - 1.5);
  const cy = roof + 4.2;
  M.G.prism('roofBlue', caf, cy, cy + 0.3, 'roofBlue', 'steel');
  M.G.walls(warm('glass'), inset(caf, 1.5), roof, cy - 1.6);
  const post = M.unit('box', 'steel');
  for (const p of caf) M.put(post, p[0], roof, p[1], 0, 0.3, cy - roof, 0.3);
  plant(M, ax.box(n0 + 3, n1 - 22, e0 + 3, e1 - 3), roof, { density: 0.4, kinds: ['ahu', 'chiller', 'tank'] });
  tanks(M, [ax.P(n0 + 4, e0 + 4), ax.P(n0 + 4, e0 + 7.5), ax.P(n0 + 4, e1 - 4)], roof, 'black');
}

/** A double row of parked cars down a yard between two blocks, along n at e = ec. */
function carRows(C: Campus, ne: ReturnType<typeof alignedNE>, n0: number, n1: number, ec: number, east: V2) {
  const M = C.M;
  const cols = ['busWhite', 'busWhite', 'steel', 'darkSteel', 'busRed', 'boxBlue', 'black', 'steel'] as const;
  for (const side of [-1, 1]) {
    for (let n = n0; n < n1; n += 2.6) {
      if (M.rand() > 0.62) continue;
      const p = ne.P(n, ec + side * 3.2);
      M.fleet.car('car', p[0], M.g(p[0], p[1]), p[1], -east[0] * side, -east[1] * side, cols[Math.floor(M.rand() * cols.length)]);
    }
  }
}

// ================================================================================================== outline tools

function dot(a: V2, b: V2) { return a[0] * b[0] + a[1] * b[1]; }
function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/** The part of a ring between e = a and e = b in a footprint frame (Sutherland-Hodgman on the two half-planes). */
function clipE(ring: V2[], ne: ReturnType<typeof alignedNE>, a: number, b: number): V2[] {
  let pts = ring.map((p) => ne.N(p));
  const clip = (keep: (q: [number, number]) => number) => {
    const out: [number, number][] = [];
    for (let i = 0; i < pts.length; i++) {
      const P = pts[i], Q = pts[(i + 1) % pts.length];
      const fp = keep(P), fq = keep(Q);
      if (fp >= 0) out.push(P);
      if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]); }
    }
    pts = out;
  };
  if (isFinite(a)) clip((q) => q[1] - a);
  if (isFinite(b)) clip((q) => b - q[1]);
  return pts.length >= 3 ? pts.map(([n, e]) => ne.P(n, e)) : [];
}
/** The index of the ring's most acute corner (the prow), or -1 when no corner is sharper than 70 degrees. */
function acuteCorner(r: V2[]): number {
  let best = -1, bestA = Math.PI * (70 / 180);
  for (let i = 0; i < r.length; i++) {
    const p = r[(i + r.length - 1) % r.length], q = r[i], s = r[(i + 1) % r.length];
    const a: V2 = [p[0] - q[0], p[1] - q[1]], b: V2 = [s[0] - q[0], s[1] - q[1]];
    const ang = Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(a[0], a[1]) * Math.hypot(b[0], b[1])))));
    if (ang < bestA) { bestA = ang; best = i; }
  }
  return best;
}
/** A ring with corner i cut back d metres along both edges and rounded (the lower floors under the prow). */
function cutCorner(r: V2[], i: number, d: number): V2[] {
  const n = r.length, p = r[(i + n - 1) % n], q = r[i], s = r[(i + 1) % n];
  const la = Math.hypot(p[0] - q[0], p[1] - q[1]), lb = Math.hypot(s[0] - q[0], s[1] - q[1]);
  const A: V2 = [q[0] + ((p[0] - q[0]) / la) * Math.min(d, la * 0.5), q[1] + ((p[1] - q[1]) / la) * Math.min(d, la * 0.5)];
  const B: V2 = [q[0] + ((s[0] - q[0]) / lb) * Math.min(d, lb * 0.5), q[1] + ((s[1] - q[1]) / lb) * Math.min(d, lb * 0.5)];
  // a curve bowing away from the tip (the curved glass under the prow)
  const mid: V2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const ctl: V2 = [mid[0] + (mid[0] - q[0]) * 0.35, mid[1] + (mid[1] - q[1]) * 0.35];
  const curve: V2[] = [];
  for (let k = 0; k <= 5; k++) {
    const t = k / 5, u = 1 - t;
    curve.push([u * u * A[0] + 2 * u * t * ctl[0] + t * t * B[0], u * u * A[1] + 2 * u * t * ctl[1] + t * t * B[1]]);
  }
  return [...r.slice(0, i), ...curve, ...r.slice(i + 1)];
}
/** Where a boundary edge crosses the line of Ambit Park Road (the east-west line through the site's middle), if it does. */
function roadCross(e: Edge, north: V2, site: V2[]): V2 | null {
  // the road runs east-west about 13 m north of the site's middle (it splits the two halves): use the site's centre
  const c = centreOf(site);
  const k = (p: V2) => (p[0] - c[0]) * north[0] + (p[1] - c[1]) * north[1] - 13;
  const fa = k(e.a), fb = k(e.b);
  if ((fa >= 0) === (fb >= 0)) return null;
  const t = fa / (fa - fb);
  return [e.a[0] + (e.b[0] - e.a[0]) * t, e.a[1] + (e.b[1] - e.a[1]) * t];
}
