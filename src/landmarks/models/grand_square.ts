// Grand Square, 137 Velachery-Tambaram Main Road (Major Mukund Varadharajan Salai), Velachery: the first mall in
// Velachery, opened in 2013 on land of the Zarook Shah family with PS Srijan Realty (about 3.5 lakh sq ft). A long box
// of a ground floor and four upper floors (DMart, the PVR multiplex on the third floor, a food street, Moore Market
// bookstore) whose narrow west end on the main road is a taller entrance block clad in white panels with big grey
// triangles; the roof (the "5th floor rooftop") carries the PickleChase pickleball courts, the Dugout turf and a
// box-cricket cage.
//
// MAPPED: the footprint is OSM way w396824231 ("Grand Square", self suppression); the record's frame has +x WEST
// (towards the main road), +z NORTH (Seetaram Nagar Main Road), so the long south face is at z = -12.5. Faces are found
// from the ring by their outward normals: the 15 m west front, the 31 m north-west diagonal, the north panel face, the
// shallow concave curve of the north face and the long north-east part, the east end and the south side.
// MEASURED: Google Open Buildings 2.5D (2023, read per pixel on a 1 m grid over the footprint): p50 24.0 m, p80 27.0 m,
// max 31 m; the east half 20 to 24 m, the west half 27 to 30 m (with the court fences). Drawn: the main roof at 24.4 m
// (a 0.9 m plinth, a 5.1 m ground floor and four 4.6 m floors, so the roof is the fifth level as the court operators
// say), the parapet to 25.6 m, the west entrance block to 30 m with its overhanging canopy at 30.6 m.
// ILLUSTRATED (Google Street View: the west front March 2026, the north side January 2025, the north-east part March
// 2022; Google and Esri satellite views for the roof): the white panels with the big grey triangles on the west front
// and the diagonal face; the red frame round the glazed first floor; the tenant boards (DMart, Barbeque Nation, the
// brand boards on the corner pier, PVR) drawn as generic lit boards with no text; the slanted white frame along the top
// of the diagonal; the north face in off-white panels with a red border; the concave green glass curtain wall with the
// north entrance (red portal, glass hood, steps); the cream ribbed cladding with tall slot windows on the north-east
// part; the shipping-container food kiosks along Seetaram Nagar Main Road; the stone-clad gate wall on the main road
// with GRAND SQUARE in raised grey letters (the pin mark above them left out); the white tent kiosk at the gate; the
// rooftop pickleball courts, the turf and the box-cricket cage with nets and floodlights, and the plant at the east end.
// GUESSED: the south and east faces (hidden by trees and houses), the floor heights, the courts' exact places.
// Sources: grandsquare.in (opened 2013, 137 Velachery-Tambaram Main Rd, PS Srijan Realty, anchors); picklechase.com and
// TurfTown (three courts on the 5th floor rooftop); Dugout and Playo (rooftop turf and cricket at Grand Square);
// Tripadvisor and wanderlog reviews (PVR on the third floor, DMart, Max, Croma); Google Street View (Mar 2026,
// Jan 2025, Mar 2022); Google and Esri satellite views; Google Open Buildings 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type Facade, type MKey, type V2, type V3, at, clip, facade, inset, mass, plant, rect,
  ringEdges, sign, subEdge, textWidth, uplights, warm,
} from './_modern';
import { ribs } from './_bazaar';
import { steps, tiles } from './_stores';

const PLINTH = 0.9, GF = 6.0, FH = 4.6, ROOF = GF + 4 * FH - 0.2, PAR = 1.2; // roof 24.2
const TOWER = 30.0;
const WHITE: MKey = 'white', RED: MKey = 'red', CREAM: MKey = 'cream', PANEL: MKey = 'offwhite';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2013);
  const ring = (kit.feature(lm, 'w396824231')?.ring ?? kit.ringLocal(lm)) as V2[];
  if (ring.length < 3) return { group, notes: 'Grand Square footprint (w396824231) is not mapped.' };
  const es = ringEdges(ring, 0.5);
  const xs = ring.map((p) => p[0]);
  const xW = Math.max(...xs), xE = Math.min(...xs);
  const mid = (e: Edge): V2 => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  const west = es.filter((e) => e.n[0] > 0.95).sort((a, b) => mid(b)[0] - mid(a)[0])[0];
  const diag = es.filter((e) => e.n[0] > 0.2 && e.n[1] > 0.7 && e.len > 15).sort((a, b) => b.len - a.len)[0];
  const north = es.filter((e) => e.n[1] > 0.9);
  const panelFace = north.filter((e) => e !== diag && e.n[0] < 0.2 && mid(e)[0] > 18 && e.len > 10).sort((a, b) => b.len - a.len)[0];
  const curve = north.concat(es.filter((e) => e.n[1] > 0.6 && e.n[1] <= 0.9)).filter((e) => mid(e)[0] > -20 && mid(e)[0] < 24 && e !== panelFace && e !== diag);
  const neFace = north.filter((e) => mid(e)[0] < -17).sort((a, b) => b.len - a.len)[0];
  const east = es.filter((e) => e.n[0] < -0.95).sort((a, b) => mid(a)[0] - mid(b)[0])[0];
  const south = es.filter((e) => e.n[1] < -0.95).sort((a, b) => b.len - a.len)[0];

  // ---------------------------------------------------------------- the long body: walls, roof, parapet
  mass(M, ring, PLINTH, ROOF, { body: CREAM, parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });

  // the west entrance block: the westmost 12.5 m of the footprint rises to 30 m
  const towerRing = clip(ring, 0, xW - 12.5, true);
  if (towerRing.length >= 3) {
    mass(M, towerRing, ROOF, TOWER, { body: WHITE, parapet: 0.4, roof: 'concrete', coping: 'white', base: ROOF - 0.4, facade: null });
    canopyTop(M, towerRing, TOWER + 0.4);
  }

  // ---------------------------------------------------------------- the west front on the main road
  if (west) westFront(M, west);
  // ---------------------------------------------------------------- the north-west diagonal
  if (diag) diagonalFace(M, diag, towerRing);
  // ---------------------------------------------------------------- the north panel face with its red border
  if (panelFace) {
    const e = panelFace;
    M.wallQuad(PANEL, e, 0, e.len, PLINTH, ROOF + PAR, 0.04);
    tiles(M, e, 0.6, e.len - 0.6, GF, ROOF + PAR - 0.3, { step: 2.4, stepY: 1.53, mat: 'stone', width: 0.05 });
    // the red border: both ends and the top
    M.wallBox(RED, e, 0, 1.0, PLINTH, ROOF + PAR, 0.3);
    M.wallBox(RED, e, e.len - 1.0, e.len, PLINTH, ROOF + PAR, 0.3);
    M.wallBox(RED, e, 0, e.len, ROOF + PAR - 1.0, ROOF + PAR, 0.3);
    // a few small windows high up and shopfronts at the foot
    for (let f = 1; f < 4; f++) for (const u of [e.len * 0.3, e.len * 0.62]) M.wallQuad(warm('darkGlass'), e, u - 0.8, u + 0.8, GF + f * FH + 1.2, GF + f * FH + 2.4, 0.06);
    facade(M, subEdge(e, 1.6, e.len - 1.6), PLINTH, GF, { kind: 'shopfront', wall: PANEL, glass: warm('glass'), share: 0.9, fascia: 1.1, fasciaMat: 'darkSteel', pier: 5 });
  }
  // ---------------------------------------------------------------- the concave glass wall and the north entrance
  const glassWall: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.8, mode: 'retail', floor: FH, bay: 2.6, mullion: 1.3, frame: 'steel', band: 0.35, spandrel: 'darkGlass' };
  for (const e of curve) {
    M.wallQuad('darkGlass', e, 0, e.len, PLINTH, ROOF + PAR, 0.03);
    facade(M, e, PLINTH + 5.2, ROOF + PAR - 0.4, glassWall);
  }
  if (curve.length) northEntrance(M, curve);
  // ---------------------------------------------------------------- the north-east part: cream ribbed cladding, slots
  if (neFace) {
    const e = neFace;
    ribs(M, e, 0.4, e.len - 0.4, GF, ROOF + PAR - 0.2, { mat: 'sand', step: 0.6, w: 0.05, depth: 0.04 });
    // horizontal grooves (the cladding reads as horizontal boards)
    tiles(M, e, 0.3, e.len - 0.3, GF, ROOF + PAR - 0.3, { step: 99, stepY: 0.6, mat: 'sand', width: 0.06 });
    for (const f of [0.18, 0.4, 0.62, 0.84]) {
      const u = e.len * f;
      M.wallBox('darkSteel', e, u - 1.3, u + 1.3, GF + 0.8, ROOF - 1.2, 0.12);
      M.wallQuad(warm('darkGlass'), e, u - 1.1, u + 1.1, GF + 1.0, ROOF - 1.4, 0.14);
      for (let y = GF + 3; y < ROOF - 2; y += 3.2) M.wallBox('steel', e, u - 1.1, u + 1.1, y, y + 0.1, 0.16);
    }
    // the ground floor: service door with a green awning, shopfront glass, the raised walkway with its railing
    M.wallQuad('darkSteel', e, e.len * 0.7, e.len * 0.7 + 4.5, PLINTH, PLINTH + 4.0, 0.06);
    M.wallBox('green', e, e.len * 0.7 - 0.3, e.len * 0.7 + 4.8, PLINTH + 4.1, PLINTH + 4.5, 1.1);
    facade(M, subEdge(e, 2, e.len * 0.62), PLINTH, GF, { kind: 'shopfront', wall: CREAM, glass: warm('glass'), share: 0.8, fascia: 0.9, fasciaMat: 'darkSteel', pier: 6 });
    terrace(M, e, 0, e.len, 2.6);
  }
  // ---------------------------------------------------------------- the east end and the south side (plain)
  if (east) {
    facade(M, subEdge(east, 2, east.len - 2), GF, ROOF - 0.5, { kind: 'punched', wall: CREAM, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.35, mode: 'office', floor: FH, bay: 4.5, win: [1.6, 1.4], sillH: 1.6 });
    M.wallBox(RED, east, 0, east.len, ROOF + PAR - 0.8, ROOF + PAR, 0.2);
  }
  if (south) {
    const e = south;
    // a white band at each floor and small windows: the south side faces houses and is mostly blank
    for (let f = 1; f <= 4; f++) M.wallBox('offwhite', e, 0, e.len, GF + (f - 1) * FH - 0.2, GF + (f - 1) * FH + 0.2, 0.12);
    facade(M, subEdge(e, 4, e.len - 16), GF + 0.4, ROOF - 0.4, { kind: 'punched', wall: CREAM, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.3, mode: 'office', floor: FH, bay: 9, win: [1.4, 1.2], sillH: 1.8 });
    M.wallBox(RED, e, 0, e.len, ROOF + PAR - 0.8, ROOF + PAR, 0.2);
    // the corner pier of the west block, with the stacked brand boards that face the main road (generic, no text)
    M.wallBox(WHITE, e, 0, 1.2, PLINTH, TOWER + 0.4, 0.3);
  }

  // ---------------------------------------------------------------- the roof: courts, turf, cricket cage, plant
  rooftop(M, ring, xW, xE);

  // ---------------------------------------------------------------- the site: gate wall, tent kiosk, food containers
  const grove = new Grove(kit, lm, 13);
  if (west) gate(M, west, xW);
  if (diag) containers(M, diag);
  if (panelFace) for (const u of [3, panelFace.len - 3]) { const p = at(panelFace, u, 5.5); grove.tree(p[0], p[1], 3.2, 7.5); }

  grove.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w396824231 at the Google 2.5D heights (roof 24.2 m, the west entrance block to 30 m); the '
      + 'triangle cladding, the curved glass wall, the north entrance, the GRAND SQUARE gate wall and the rooftop courts are '
      + 'illustrated from 2022 to 2026 Street View and satellite views; tenant boards are generic.',
  };
}

const P3 = (e: Edge, u: number, y: number, off: number): V3 => { const p = at(e, u, off); return [p[0], y, p[1]]; };

/** A white panel with grey triangles: n modules of an hourglass (a downward triangle over an upward one), steel X lines. */
function triangles(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, n: number, off = 0.2) {
  M.wallBox(WHITE, e, u0, u1, y0, y1, off);
  const w = (u1 - u0) / n, ym = (y0 + y1) / 2, o = off + 0.03, nn: V3 = [e.n[0], 0, e.n[1]];
  const grey: MKey = 'stone';
  for (let k = 0; k < n; k++) {
    const a = u0 + k * w, b = a + w, c = (a + b) / 2;
    M.G.triF(grey, P3(e, a + w * 0.08, y1 - 0.4, o), P3(e, b - w * 0.08, y1 - 0.4, o), P3(e, c, ym + 0.2, o), nn);
    M.G.triF(grey, P3(e, a + w * 0.08, y0 + 0.4, o), P3(e, b - w * 0.08, y0 + 0.4, o), P3(e, c, ym - 0.2, o), nn);
    // the side triangles (half diamonds) at the module joints
    M.G.triF(grey, P3(e, a + 0.15, ym + (y1 - y0) * 0.18, o), P3(e, a + 0.15, ym - (y1 - y0) * 0.18, o), P3(e, a + w * 0.22, ym, o), nn);
    M.G.triF(grey, P3(e, b - 0.15, ym + (y1 - y0) * 0.18, o), P3(e, b - 0.15, ym - (y1 - y0) * 0.18, o), P3(e, b - w * 0.22, ym, o), nn);
    // thin steel lines corner to corner
    M.G.beam('steel', P3(e, a + 0.2, y0 + 0.3, o + 0.02), P3(e, b - 0.2, y1 - 0.3, o + 0.02), 0.12, 0.05);
    M.G.beam('steel', P3(e, b - 0.2, y0 + 0.3, o + 0.02), P3(e, a + 0.2, y1 - 0.3, o + 0.02), 0.12, 0.05);
  }
  // at night the white panel is washed with light
  M.wallQuad('white@0.3', e, u0, u1, y0, y1, off + 0.01);
}

/** A generic tenant board: a lit box with a few bars of colour on it (no readable name, no logo). */
function board(M: Modern, e: Edge, u: number, y: number, w: number, h: number, back: MKey, bars: MKey, off = 0.25) {
  M.wallBox(back, e, u - w / 2, u + w / 2, y, y + h, 0.25, off);
  let x = u - w / 2 + w * 0.12;
  for (const k of [0.22, 0.14, 0.3]) {
    const bw = w * k;
    if (x + bw > u + w / 2 - w * 0.08) break;
    M.wallBox(bars, e, x, x + bw, y + h * 0.3, y + h * 0.7, 0.06, off + 0.25);
    x += bw + w * 0.05;
  }
}

/** The west front: glass and red frame low down, the triangle panel above, the pier with brand boards. */
function westFront(M: Modern, e: Edge) {
  const L = e.len;
  // which way is north along this edge: the diagonal side is at the end with the larger z
  const nEnd = e.a[1] > e.b[1] ? 0 : L;
  const U = (s: number) => (nEnd === 0 ? s : L - s);         // s metres from the north end
  const pierW = 4.6;
  // the corner pier on the south end, off-white with the stacked generic brand boards
  M.wallBox('offwhite', e, Math.min(U(L - pierW), U(L)), Math.max(U(L - pierW), U(L)), PLINTH, TOWER + 0.4, 0.5);
  const pc = U(L - pierW / 2);
  board(M, e, pc, 9.2, 4.0, 2.2, 'boxBlue@0.8', 'white@0.9', 0.55);
  board(M, e, pc, 12.2, 4.0, 3.0, 'black@0.4', 'red@0.9', 0.55);
  board(M, e, pc, 16.0, 4.0, 2.6, 'darkGlass@0.5', 'white@0.9', 0.55);
  for (const dy of [0, 1]) board(M, e, pc + (dy ? 1.0 : -1.0), TOWER - 2.6, 1.8, 1.0, 'white@0.8', 'black', 0.55);
  // the main panel: red frame round the glazed first floor, the white lightbox (DMart, generic) and the red band
  const u0 = Math.min(U(0.2), U(L - pierW)), u1 = Math.max(U(0.2), U(L - pierW));
  M.wallQuad(warm('glass'), e, u0 + 0.3, u1 - 0.3, GF + 0.3, GF + 3.6, 0.06);
  for (let k = 1; k < 5; k++) M.wallBox('steel', e, u0 + ((u1 - u0) * k) / 5 - 0.05, u0 + ((u1 - u0) * k) / 5 + 0.05, GF + 0.3, GF + 3.6, 0.1);
  M.wallBox(RED, e, u0, u0 + 0.8, GF, GF + 4.6, 0.35);
  M.wallBox(RED, e, u1 - 0.8, u1, GF, GF + 4.6, 0.35);
  M.wallBox(RED, e, u0, u1, GF + 3.6, GF + 4.6, 0.35);
  M.wallBox('red@0.9', e, u0 + 0.6, u1 - 0.6, GF + 4.6, GF + 5.4, 0.3);
  board(M, e, (u0 + u1) / 2, GF + 5.5, u1 - u0 - 1.2, 2.6, 'white@1.0', 'green@0.9', 0.25);
  triangles(M, e, u0, u1, GF + 8.4, TOWER - 0.6, 1, 0.3);
  // the ground floor: the entrance with its black portal and a lit tenant board, glass either side
  M.wallQuad(warm('glass'), e, u0 + 0.4, u1 - 0.4, PLINTH, GF - 0.4, 0.05);
  M.wallBox('black', e, (u0 + u1) / 2 - 3.0, (u0 + u1) / 2 + 3.0, PLINTH, GF - 0.2, 0.5);
  M.wallQuad(warm('glass'), e, (u0 + u1) / 2 - 2.4, (u0 + u1) / 2 + 2.4, PLINTH, GF - 1.6, 0.56);
  board(M, e, (u0 + u1) / 2, GF - 1.4, 4.4, 1.0, 'black', 'paintCyan@0.9', 0.5);
  uplights(M, e, u0 + 1, u1 - 1, 0, 3.0);
}

/** The north-west diagonal: glass low down, the generic signs, a row of triangle modules above, the slanted top frame. */
function diagonalFace(M: Modern, e: Edge, towerRing: V2[]) {
  const L = e.len;
  // the west end of the diagonal is the end with the larger x
  const wEnd = e.a[0] > e.b[0] ? 0 : L;
  const U = (s: number) => (wEnd === 0 ? s : L - s);        // s metres from the west end
  M.wallQuad(PANEL, e, 0, L, PLINTH, ROOF + PAR, 0.03);
  // the red vertical band at the east end of the diagonal (the corner with the north face)
  M.wallBox(RED, e, Math.min(U(L - 1.4), U(L)), Math.max(U(L - 1.4), U(L)), PLINTH, ROOF + PAR + 0.4, 0.4);
  // shopfronts and the food court glazing low down
  facade(M, subEdge(e, Math.min(U(1), U(L - 2)), Math.max(U(1), U(L - 2))), PLINTH, GF, { kind: 'shopfront', wall: PANEL, glass: warm('glass'), share: 0.9, fascia: 1.0, fasciaMat: 'darkSteel', pier: 5.5 });
  facade(M, subEdge(e, Math.min(U(1), U(L - 2)), Math.max(U(1), U(L - 2))), GF + 0.2, GF + FH, { kind: 'ribbon', wall: PANEL, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.7, mode: 'retail', floor: FH, band: 1.2, bay: 5 });
  // the generic signs: the white lightbox with a green bar (DMart in Tamil), the red band under it (Barbeque Nation)
  const sc = U(L * 0.42);
  board(M, e, sc, GF + FH + 1.2, 12, 2.6, 'white@1.0', 'green@0.9', 0.1);
  M.wallBox('red@0.9', e, sc - 6.5, sc + 6.5, GF + FH, GF + FH + 1.0, 0.3, 0.1);
  // the vertical cinema board high near the west end (PVR, generic)
  M.wallBox('black@0.3', e, U(3.2) - 1.2, U(3.2) + 1.2, ROOF - 9.5, ROOF - 1.0, 0.3, 0.1);
  M.wallBox('paintYellow@0.9', e, U(3.2) - 0.8, U(3.2) + 0.8, ROOF - 8.6, ROOF - 2.0, 0.08, 0.4);
  // the triangle cladding: a row of modules over the upper floors, up to the tower top at the west end
  triangles(M, e, Math.min(U(6), U(L - 2)), Math.max(U(6), U(L - 2)), GF + FH * 2 + 0.4, ROOF + PAR - 0.2, 3, 0.25);
  // the slanted white frame along the top of the diagonal, rising towards the west block
  const yA = ROOF + PAR + 0.2, yB = TOWER + 0.4;
  for (let s = 2; s <= L - 1; s += 3.2) {
    const k = s / L, y = yB - (yB - yA) * k;
    const p = at(e, U(s), 0.2), q = at(e, U(s), -2.2);
    M.G.beam('white', [p[0], ROOF + PAR, p[1]], [p[0], y, p[1]], 0.2, 0.2);
    M.G.beam('white', [p[0], y, p[1]], [q[0], y + 0.4, q[1]], 0.18, 0.18);
  }
  M.G.beam('white', P3(e, U(0.3), yB, 0.25), P3(e, U(L - 1), yA, 0.25), 0.35, 0.35);
  void towerRing;
}

/** The overhanging canopy on top of the west block: a thin slab with round cut-outs (rings of lamps) and a pergola. */
function canopyTop(M: Modern, r: V2[], y: number) {
  const big = inset(r, -1.0);
  M.G.prism('white', big, y, y + 0.55, 'concrete', 'white');
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  // the downlights in the soffit (the round openings seen from the street), lit at night
  for (let x = x0 + 1.5; x < x1; x += 4) for (const z of [z0 - 0.6, z1 + 0.6]) M.G.post('lamp', x, z, y - 0.05, y + 0.02, 0.45, 0.45, 10);
  // a pergola of slats on the roof
  for (let z = z0 + 1.2; z < z1 - 0.8; z += 2.4) M.G.box('white', (x0 + x1) / 2, y + 1.6, z, x1 - x0 - 1.5, 0.16, 0.16);
  for (const x of [x0 + 0.8, x1 - 0.8]) M.G.box('white', x, y + 1.45, (z0 + z1) / 2, 0.2, 0.2, z1 - z0 - 1.4);
  for (const x of [x0 + 0.8, x1 - 0.8]) for (const z of [z0 + 0.8, z1 - 0.8]) M.G.post('white', x, z, y + 0.55, y + 1.5, 0.15, 0.15, 6);
}

/** The north entrance at the foot of the curved glass: a red portal, a glazed hood on steel arms, steps up the plinth. */
function northEntrance(M: Modern, curve: Edge[]) {
  // the longest edge of the curve, near its middle
  const e = [...curve].sort((a, b) => b.len - a.len)[0];
  const uc = e.len / 2, w = 9.5;
  M.wallBox(RED, e, uc - w / 2 - 1.2, uc - w / 2, PLINTH, PLINTH + 9.8, 0.8);
  M.wallBox(RED, e, uc + w / 2, uc + w / 2 + 1.2, PLINTH, PLINTH + 9.8, 0.8);
  M.wallBox(RED, e, uc - w / 2 - 1.2, uc + w / 2 + 1.2, PLINTH + 8.4, PLINTH + 9.8, 0.8);
  M.wallQuad(warm('glass'), e, uc - w / 2, uc + w / 2, PLINTH, PLINTH + 8.4, 0.12);
  for (let k = 1; k < 4; k++) M.wallBox('steel', e, uc - w / 2 + (w * k) / 4 - 0.05, uc - w / 2 + (w * k) / 4 + 0.05, PLINTH, PLINTH + 8.4, 0.18);
  M.wallBox('steel', e, uc - w / 2, uc + w / 2, PLINTH + 4.2, PLINTH + 4.35, 0.18);
  // the glazed hood on raking steel arms
  const y = PLINTH + 7.2, d = 4.2;
  const A = P3(e, uc - w / 2 - 0.5, y, 0.9), B = P3(e, uc + w / 2 + 0.5, y, 0.9), C = P3(e, uc + w / 2 + 0.5, y - 0.8, d), D = P3(e, uc - w / 2 - 0.5, y - 0.8, d);
  M.G.quad('glass@0.4', A, B, C, D, [0, 1, 0], true);
  for (let k = 0; k <= 4; k++) {
    const u = uc - w / 2 - 0.5 + ((w + 1) * k) / 4;
    M.G.beam('white', P3(e, u, y, 0.9), P3(e, u, y - 0.8, d), 0.14, 0.2);
    M.G.beam('white', P3(e, u, y + 2.2, 0.85), P3(e, u, y - 0.75, d - 0.2), 0.06, 0.06);
  }
  // steps from the street up to the plinth, with steel rails
  steps(M, e, uc - w / 2 - 1, uc + w / 2 + 1, PLINTH, { n: 6, tread: 0.32, mat: 'granite', rail: 'steel', rails: 3, off: 0.0 });
}

/** A raised walkway along a wall (the plinth terrace) with a steel railing on a low wall. */
function terrace(M: Modern, e: Edge, u0: number, u1: number, d: number) {
  M.wallBox('concrete', e, u0, u1, -1.2, PLINTH, d);
  M.wallBox('paintYellow', e, u0, u1, PLINTH, PLINTH + 0.6, 0.2, d - 0.2);
  const post = M.unit('fin', 'darkSteel');
  for (let u = u0 + 0.5; u < u1; u += 2.5) { const p = at(e, u, d - 0.1); M.onWall(post, p[0], PLINTH + 0.6, p[1], e.n, 0.06, 0.6, 0.06); }
  const a = P3(e, u0, PLINTH + 1.2, d - 0.1), b = P3(e, u1, PLINTH + 1.2, d - 0.1);
  M.G.beam('darkSteel', a, b, 0.06, 0.06);
}

/** The roof: three pickleball courts at the west end, the turf and the cricket cage in the middle, plant at the east. */
function rooftop(M: Modern, ring: V2[], xW: number, xE: number) {
  const y = ROOF + 0.05;
  const inner = inset(ring, 1.2);
  const zs = inner.map((p) => p[1]);
  const zS = Math.min(...zs) + 0.6;
  // pickleball: 13.4 x 6.1 m courts with run-off, blue in a green surround (PickleChase, three courts)
  for (const [cx, cz] of [[xW - 26, zS + 5.2], [xW - 41, zS + 5.2], [xW - 58, zS + 5.2]] as [number, number][]) court(M, cx, cz, y);
  // the Dugout turf (futsal) and the box-cricket cage: green turf with black nets on posts and floodlights
  cage(M, rect(xE + 52, zS + 0.5, xE + 82, zS + 21), y, 'pitch');
  cage(M, rect(xE + 14, zS + 0.5, xE + 48, zS + 20), y, 'grass');
  // plant at the east end and a red roof box
  plant(M, rect(xE + 1.5, zS, xE + 12, zS + 22), y, { density: 0.75, kinds: ['chiller', 'ahu', 'tower'], angle: 0 });
  M.G.prism('roofRed', rect(xE + 13, zS + 9, xE + 20, zS + 15), y, y + 3.0, 'roofRed');
  // the lift and stair rooms beside the courts
  M.G.prism('cream', rect(xW - 50, zS + 13, xW - 44, zS + 19), y, y + 3.4, 'concrete');
  M.G.prism('cream', rect(xE + 86, zS + 13, xE + 92, zS + 20), y, y + 3.4, 'concrete');
}

function court(M: Modern, cx: number, cz: number, y: number) {
  M.G.prism('green', rect(cx - 8.6, cz - 4.6, cx + 8.6, cz + 4.6), y, y + 0.08);
  M.G.prism('boxBlue', rect(cx - 6.7, cz - 3.05, cx + 6.7, cz + 3.05), y + 0.08, y + 0.12);
  // lines: the outline, the kitchen lines 2.13 m each side of the net, the centre lines, and the net
  for (const dz of [-3.05, 3.05]) M.G.box('marking', cx, y + 0.13, cz + dz, 13.4, 0.01, 0.08);
  for (const dx of [-6.7, 6.7, -2.13, 2.13]) M.G.box('marking', cx + dx, y + 0.13, cz, 0.08, 0.01, 6.1);
  for (const s of [-1, 1]) M.G.box('marking', cx + s * 4.4, y + 0.13, cz, 4.6, 0.01, 0.06);
  M.G.box('black', cx, y + 0.5, cz, 0.04, 0.85, 6.6);
  // the perimeter fence and two lamp masts
  for (const [x, z] of [[cx - 8.6, cz - 4.6], [cx + 8.6, cz - 4.6], [cx + 8.6, cz + 4.6], [cx - 8.6, cz + 4.6]]) M.G.post('darkSteel', x, z, y, y + 3.2, 0.05, 0.05, 4);
  for (const z of [cz - 4.6, cz + 4.6]) M.G.beam('darkSteel', [cx - 8.6, y + 3.1, z], [cx + 8.6, y + 3.1, z], 0.05, 0.05);
  for (const x of [cx - 8.6, cx + 8.6]) M.G.beam('darkSteel', [x, y + 3.1, cz - 4.6], [x, y + 3.1, cz + 4.6], 0.05, 0.05);
  for (const s of [-1, 1]) { M.G.post('darkSteel', cx + s * 8.6, cz + 4.6, y, y + 6.5, 0.08, 0.07, 6); M.G.box('lamp', cx + s * 8.2, y + 6.5, cz + 4.2, 0.9, 0.25, 0.5); }
}

/** A turf in a net cage: turf, white lines, black net posts and wires, dark kick boards, corner floodlights. */
function cage(M: Modern, r: V2[], y: number, turf: MKey) {
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  M.G.prism(turf, r, y, y + 0.1);
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const dz of [z0 + 1, z1 - 1]) M.G.box('marking', cx, y + 0.11, dz, x1 - x0 - 2, 0.01, 0.1);
  for (const dx of [x0 + 1, x1 - 1, cx]) M.G.box('marking', dx, y + 0.11, cz, 0.1, 0.01, z1 - z0 - 2);
  const H = 7.0;
  for (let i = 0; i < 4; i++) {
    const a = r[i], b = r[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 5));
    for (let j = 0; j <= k; j++) { const t = j / k; M.G.post('black', a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, y, y + H, 0.06, 0.06, 4); }
    for (const h of [2.4, 4.8, H]) M.G.beam('darkSteel', [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.04, 0.04);
    M.G.quad('black', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 1.0, b[1]], [a[0], y + 1.0, a[1]], [0, 0, 1], true);
  }
  // a roof net: wires across the top
  for (let x = x0 + 3; x < x1; x += 3) M.G.beam('darkSteel', [x, y + H, z0], [x, y + H, z1], 0.03, 0.03);
  for (const [px, pz, dx, dz] of [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1]] as [number, number, number, number][]) {
    M.G.post('darkSteel', px, pz, y, y + H + 2.5, 0.1, 0.08, 6);
    M.G.box('lamp', px + dx * 0.4, y + H + 2.5, pz + dz * 0.4, 1.0, 0.3, 0.6);
  }
}

/** The gate on the main road: the stone-clad wall with GRAND SQUARE in raised grey letters, and the tent kiosk. */
function gate(M: Modern, e: Edge, xW: number) {
  const L = e.len;
  const sEnd = e.a[1] < e.b[1] ? 0 : L;                       // the south end of the west front
  const us = sEnd === 0 ? 1.5 : L - 1.5;
  // the wall stands 7 m out from the front at its south end, facing the road
  const c = at(e, us, 7.5);
  const n = e.n, t: V2 = [n[1], -n[0]];
  const W = 13, H = 2.6, D = 0.9;
  const rot = -Math.atan2(t[1], t[0]);
  M.G.box('granite', c[0], H / 2 - 0.4, c[1], W, H + 0.8, D, rot);
  M.G.box('darkGranite', c[0], H + 0.05, c[1], W + 0.3, 0.2, D + 0.3, rot);
  // the stone joints and the name in raised letters, washed by uplights at night
  const face = { a: [c[0] - t[0] * W / 2 + n[0] * D / 2, c[1] - t[1] * W / 2 + n[1] * D / 2] as V2, b: [c[0] + t[0] * W / 2 + n[0] * D / 2, c[1] + t[1] * W / 2 + n[1] * D / 2] as V2, len: W, t, n, i: 0 };
  tiles(M, face, 0.1, W - 0.1, -0.4, H, { step: 1.2, stepY: 0.6, mat: 'darkGranite', width: 0.04 });
  const hTxt = 1.05;
  sign(M, 'GRAND SQUARE', { at: at(face, W / 2, 0.02), y: 0.55, n, h: hTxt, depth: 0.16, mat: 'stone@0.55', maxW: Math.min(W - 1.2, textWidth('GRAND SQUARE', hTxt) * 1.05) });
  for (let u = 1; u < W; u += 2) { const p = at(face, u, 0.7); M.G.box('lamp', p[0], -0.05, p[1], 0.3, 0.2, 0.3); }
  // the white tent kiosk at the gate, beside the wall
  const k = at(e, sEnd === 0 ? 7 : L - 7, 6.5);
  M.G.post('white', k[0], k[1], -0.3, 2.6, 2.4, 2.4, 8, true);
  M.G.post('membrane', k[0], k[1], 2.6, 5.4, 2.9, 0.15, 8);
  M.G.post('lamp', k[0], k[1], 0.4, 2.4, 2.25, 2.25, 8, true);
  void xW;
}

/** Shipping-container food kiosks along the diagonal face, on the street side: grey, yellow and red boxes. */
function containers(M: Modern, e: Edge) {
  const cols: MKey[] = ['steel', 'paintYellow', 'darkSteel', 'paintYellow', 'red'];
  const n = Math.min(cols.length, Math.floor((e.len - 4) / 6.6));
  for (let k = 0; k < n; k++) {
    const u = 3 + k * 6.6 + 3.0;
    const p = at(e, u, 4.6), rot = -Math.atan2(e.t[1], e.t[0]);
    M.G.box(cols[k], p[0], 1.85, p[1], 6.0, 2.6, 2.4, rot);
    const ce = { a: at(e, u - 3.0, 5.81), b: at(e, u + 3.0, 5.81), len: 6.0, t: e.t, n: e.n, i: 0 };
    ribs(M, ce, 0.1, 5.9, 0.6, 3.1, { mat: cols[k] === 'steel' ? 'darkSteel' : 'sand', step: 0.35, w: 0.06, depth: 0.05 });
    // the lit counter opening and a sign band on the street side
    M.wallQuad(warm('glass'), ce, 1.2, 4.8, 1.3, 2.6, 0.08);
    M.wallBox(k % 2 ? 'red@0.9' : 'paintYellow@0.9', ce, 0.6, 5.4, 3.15, 3.75, 0.1, 0.0);
    M.G.box('darkSteel', p[0], 0.25, p[1], 6.0, 0.5, 2.3, rot);
  }

}
