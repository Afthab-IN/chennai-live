// Pothys, Padi: the Pothys store on the old TVS land beside the Madras-Thiruvallur High Road (NH716) at the Padi
// flyover, opened on 14 December 2025 and billed as India's largest retail showroom: about 5 lakh sq ft of textiles,
// furniture, groceries, electronics and, on the ground floor at the front, the Pothys Swarna Mahal jewellery hall.
// A white palace of a store: a front of white scale-patterned panels between pilasters under a stepped cornice, a beige
// sign band with the names in gold, the green roundel, and a rounded corner bay with curved glass facing the highway.
//
// MAPPED: OSM way w1534023217 ("Pothys Padi", 6 levels) is the store; OSM way w1534023218 ("Pothys Swarna Mahal")
// lies inside its outline at the front: it is the jewellery hall on the ground floor behind the front, not a separate
// low building, so it is drawn as part of the store and its name goes on the front band over it (see the report). The
// site joins both (self suppression). Frame: -x faces south-east to the highway (the front), +z north-east, +x
// north-west, -z south-west to the car park. Faces are found from the outline by their outward normals.
// MEASURED: none since opening (the 2023 2.5D raster predates the building); OSM says 6 levels and the store is said to
// have 8 floors in one listing (5 lakh sq ft over a 9,076 m2 footprint is about 5.1 full floors, so 6 floors above ground
// with basements fits). Drawn: a 0.6 m plinth, a 6.4 m ground floor and five 4.8 m floors, the roof at 30.0 m, the
// stepped cornice to 32.6 m and the corner bay to 34.8 m.
// ILLUSTRATED (Google Street View, April 2026, from the highway and the forecourt; Google satellite 2026 for the roof):
// the white scale relief in panels between fluted pilasters; the beige sign band with "POTHYS" over "SWARNA MAHAL" in
// gold on the right, "போத்தீஸ் ஸ்வர்ண மஹால்" in gold on the left and a gold kalasam between them; the dark green
// roundel with its gold rim (drawn plain, without the P monogram) and the maroon plaque with "போத்தீஸ்" under it; the
// classical beige pilasters and tall glazing of the ground floor; the rounded corner bay with its curved glass and
// stacked cornices; the recessed front towards the highway with the red "போத்தீஸ்" and "POTHYS" on its band and a
// portico of big columns; the black ornamental lamp posts and yellow barriers on the forecourt with parked cars; the
// blue water tanks, plant and lift rooms on the roof. The festive castle arch and statues at the jewellery entrance in
// April 2026 were temporary and are left out.
// GUESSED: the side and back faces (plain white with pilasters and the band), the floor heights, the roof layout.
// Sources: Images Business of Fashion, 18 Dec 2025 (5 lakh sq ft, categories, Swarna Mahal); pothys.com about page
// (Padi, 2025); ourcities.in listing (14 Dec 2025, 8 floors, Swarna Mahal on the ground floor); Google Street View
// (Apr 2026); Google satellite view (2026).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type Edge, type MKey, type V2, at, centreOf, clip, core, drum, inset, mass, parkCars, plant, rect, ringEdges, subEdge,
  tanks, uplights, warm,
} from './_modern';
import { SERIF, Shop, barriers, flutes, fromLeft, shopGlass } from './_stores';
import { medallion } from './_bazaar';

const PLINTH = 0.6, GF = 7.0, FH = 4.6, ROOF = GF + 5 * FH, PAR = 1.2; // roof 30.0
const BAND0 = GF - 0.4, BAND1 = GF + 3.6;                            // the sign band
const WHITE: MKey = 'white', BEIGE: MKey = 'sand', GOLD = '#d9b45a', RED = '#c8102e';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1214), M = S.M;
  const ring = S.ring('w1534023217');
  if (ring.length < 3) return { group, notes: 'Pothys Padi footprint (w1534023217) is not mapped.' };
  const es = ringEdges(ring, 2);
  const front = es.filter((e) => e.n[0] < -0.9).sort((a, b) => b.len - a.len)[0];
  const front2 = es.filter((e) => e.n[0] < -0.9 && e !== front).sort((a, b) => b.len - a.len)[0];
  const corner = es.filter((e) => e.n[0] < -0.5 && e.n[1] > 0.5).sort((a, b) => b.len - a.len)[0];
  const step = es.filter((e) => e.n[1] > 0.9 && e.len < 25)[0];
  const sides = es.filter((e) => e !== front && e !== front2 && e !== corner && e !== step);

  // ---------------------------------------------------------------- the body, the band and the cornice all round
  mass(M, ring, PLINTH, ROOF, { body: WHITE, parapet: PAR, roof: 'concrete', coping: 'white', facade: null });
  for (const e of es) {
    M.wallBox(BEIGE, e, 0, e.len, BAND0, BAND1, 0.8);
    M.wallBox('offwhite', e, 0, e.len, BAND1, BAND1 + 0.35, 1.0);
    cornice(M, e, 0, e.len);
  }
  // ---------------------------------------------------------------- the main front over the jewellery hall
  if (front) mainFront(S, front);
  if (front2) secondFront(S, front2);
  if (step) { pilasters(M, step, 0, step.len, 6.5); scales(M, step, 0.6, step.len - 0.6, BAND1 + 0.6, ROOF - 0.8); }
  if (corner) cornerBay(M, corner);
  for (const e of sides) sideFace(M, e);

  // ---------------------------------------------------------------- the roof
  roof(M, ring);

  // ---------------------------------------------------------------- the forecourt: lamp posts, barriers, cars
  if (front) forecourt(S, front);

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprints from OSM w1534023217 (the store) and w1534023218 (the jewellery hall inside it, drawn as part of the store); '
      + 'six floors to a 30 m roof from the OSM levels (no measurement since it opened in December 2025). The scale-patterned front, '
      + 'the gold names, the roundel (plain), the corner bay and the forecourt are illustrated from April 2026 Street View.',
  };
}

/** Fluted pilasters every step metres along an edge (proud piers with a few flutes and a capital). */
function pilasters(M: Shop['M'], e: Edge, u0: number, u1: number, stepM: number) {
  const n = Math.max(1, Math.round((u1 - u0) / stepM));
  for (let k = 0; k <= n; k++) {
    const u = u0 + ((u1 - u0) * k) / n;
    M.wallBox(WHITE, e, u - 0.7, u + 0.7, BAND1 + 0.35, ROOF + PAR - 0.6, 0.5);
    flutes(M, e, u - 0.5, u + 0.5, BAND1 + 0.6, ROOF - 0.4, { mat: 'offwhite', step: 0.33, depth: 0.1, width: 0.12, off: 0.5 });
    M.wallBox('offwhite', e, u - 0.9, u + 0.9, ROOF - 0.6, ROOF - 0.1, 0.7);
  }
}

/** The scale relief: rows of shallow arched scoops, staggered (instanced, six triangles each). */
function scales(M: Shop['M'], e: Edge, u0: number, u1: number, y0: number, y1: number) {
  const key = M.custom('scale', 'offwhite', () => {
    const T = M.kit.THREE, p: number[] = [], seg = 6;
    for (let k = 0; k < seg; k++) {
      const a = Math.PI * (k / seg), b = Math.PI * ((k + 1) / seg);
      // a fan from the scoop's low centre (out from the wall) to the arch rim on the wall
      p.push(0, 0, 0.32, Math.cos(b) * 0.5, Math.sin(b) * 0.9, 0, Math.cos(a) * 0.5, Math.sin(a) * 0.9, 0);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
  }, false);
  const w = 1.5, h = 1.1;
  let row = 0;
  for (let y = y0; y + 0.9 <= y1; y += h, row++) {
    const shift = row % 2 ? w / 2 : 0;
    for (let u = u0 + w / 2 + shift; u <= u1 - w / 2; u += w) {
      const p = at(e, u, 0.05);
      M.onWall(key, p[0], y, p[1], e.n, w * 0.98, 1, 1);
    }
  }
}

/** The stepped cornice: three bands over the top floor and a coping, all along an edge. */
function cornice(M: Shop['M'], e: Edge, u0: number, u1: number) {
  M.wallBox('offwhite', e, u0, u1, ROOF - 1.0, ROOF - 0.4, 0.6);
  M.wallBox(WHITE, e, u0, u1, ROOF - 0.4, ROOF + 0.6, 1.0);
  M.wallBox('offwhite', e, u0, u1, ROOF + 0.6, ROOF + 1.1, 1.3);
  M.wallBox(WHITE, e, u0, u1, ROOF + 1.1, ROOF + 2.6, 0.6);
  M.wallBox('offwhite', e, u0, u1, ROOF + 2.6, ROOF + 2.9, 0.8);
}

/** The main front: classical ground floor, the gold names on the band, scales and pilasters, the roundel and plaque. */
function mainFront(S: Shop, e: Edge) {
  const M = S.M, L = e.len, U = (s: number) => fromLeft(e, s);
  // the ground floor: tall glazing between beige pilasters with capitals
  shopGlass(M, e, 0.6, L - 0.6, PLINTH, BAND0, { bay: 6.5, pierW: 1.3, pier: BEIGE, glass: warm('glass'), frame: 'gold', transom: 1.6, riser: 0.4, riserMat: 'darkGranite' });
  for (let k = 0; k <= Math.round((L - 1.2) / 6.5); k++) {
    const u = 0.6 + ((L - 1.2) * k) / Math.round((L - 1.2) / 6.5);
    M.wallBox(BEIGE, e, u - 1.0, u + 1.0, BAND0 - 1.0, BAND0, 0.55);
  }
  // the band: Tamil on the left, the gold kalasam, POTHYS over SWARNA MAHAL on the right (gold letters, lit at night)
  S.text(e, U(L * 0.27), BAND0 + 0.5, 'போத்தீஸ் ஸ்வர்ண மஹால்', { h: 3.0, color: GOLD, glow: 1.1, maxW: L * 0.42, off: 0.9 });
  S.text(e, U(L * 0.72), BAND0 + 2.45, 'POTHYS', { h: 1.5, color: GOLD, font: SERIF, glow: 1.1, off: 0.9 });
  S.text(e, U(L * 0.72), BAND0 + 0.15, 'SWARNA MAHAL', { h: 2.9, color: GOLD, font: SERIF, glow: 1.1, maxW: L * 0.42, off: 0.9 });
  kalasam(M, at(e, U(L * 0.5), 0.9), BAND0 + 0.4, 1.0);
  // above: pilasters and the scale relief, the roundel and the maroon plaque at the middle
  pilasters(M, e, 0.8, L - 0.8, 7.2);
  scales(M, e, 1.6, L - 1.6, BAND1 + 0.6, ROOF - 0.9);
  const uc = U(L * 0.5);
  M.wallBox(WHITE, e, uc - 4.2, uc + 4.2, BAND1 + 0.4, ROOF - 0.8, 0.45);
  medallion(M, e, uc, 22.5, 2.7, { rim: 'gold@0.8', face: 'green@0.5', depth: 0.4, off: 0.45 });
  S.board(e, uc, 16.4, 7.2, 2.2, { mat: 'paintMaroon@0.4', depth: 0.25, off: 0.5, frame: 'gold@0.6', fw: 0.12, lines: [{ text: 'போத்தீஸ்', h: 1.6, color: '#ffffff', glow: 1.0 }] });
  // night: the white face washed with light, uplights at the foot
  M.wallQuad('white@0.28', e, 0.6, L - 0.6, BAND1 + 0.4, ROOF - 0.8, 0.04);
  uplights(M, e, 1, L - 1, 0, 4.5);
}

/** The recessed front towards the highway: the red names on the band, a portico of big columns, pilasters above. */
function secondFront(S: Shop, e: Edge) {
  const M = S.M, L = e.len, U = (s: number) => fromLeft(e, s);
  M.wallQuad(warm('glass'), e, 0.6, L - 0.6, PLINTH, BAND0, 0.06);
  for (let k = 0; k <= 3; k++) {
    const p = at(e, 0.8 + ((L - 1.6) * k) / 3, 3.2);
    M.G.post(BEIGE, p[0], p[1], -0.3, BAND0, 0.75, 0.75, 12);
    M.G.box('offwhite', p[0], BAND0 - 0.3, p[1], 2.0, 0.6, 2.0);
  }
  M.wallBox(BEIGE, e, 0, L, BAND0 - 0.2, BAND1, 4.0);
  S.text(e, U(L * 0.38), BAND0 + 0.9, 'போத்தீஸ்', { h: 2.2, color: RED, glow: 1.2, maxW: L * 0.45, off: 4.1 });
  S.text(e, U(L * 0.8), BAND0 + 1.2, 'POTHYS', { h: 1.6, color: RED, glow: 1.2, maxW: L * 0.3, off: 4.1 });
  flutesFace(M, e);
}

function flutesFace(M: Shop['M'], e: Edge) {
  // vertical flutes over the whole upper face (the plainer, ribbed white wall)
  flutes(M, e, 0.6, e.len - 0.6, BAND1 + 0.5, ROOF - 0.9, { mat: 'offwhite', step: 0.9, depth: 0.18, width: 0.3 });
  M.wallQuad('white@0.28', e, 0.6, e.len - 0.6, BAND1 + 0.4, ROOF - 0.8, 0.03);
}

/** The rounded corner bay: a white drum with a curved glass panel facing out and stacked cornice rings on top. */
function cornerBay(M: Shop['M'], e: Edge) {
  const mid = at(e, e.len / 2, 0), R = Math.min(9, e.len * 0.45);
  const c: V2 = [mid[0] - e.n[0] * R * 0.55, mid[1] - e.n[1] * R * 0.55];
  M.G.post(WHITE, c[0], c[1], -1.2, ROOF + 2.6, R, R, 28);
  const t0 = Math.atan2(e.n[1], e.n[0]) - 0.75;
  drum(M, [c[0], c[1]], R + 0.08, BAND1 + 0.6, ROOF - 0.6, { glass: 'darkGlass', lit: warm('darkGlass'), share: 0.6, frame: 'steel', mullion: 1.2, floor: FH, cap: 'none', t0, tl: 1.5, seg: 28 });
  M.G.post('offwhite', c[0], c[1], BAND0, BAND1, R + 0.8, R + 0.8, 28);
  M.G.post('offwhite', c[0], c[1], ROOF - 0.6, ROOF + 0.4, R + 0.7, R + 0.7, 28);
  M.G.post(WHITE, c[0], c[1], ROOF + 0.4, ROOF + 2.6, R + 0.3, R + 0.3, 28);
  M.G.post('offwhite', c[0], c[1], ROOF + 2.6, ROOF + 3.1, R + 0.9, R + 0.9, 28);
  M.G.post(WHITE, c[0], c[1], ROOF + 3.1, ROOF + 4.6, R - 0.6, R - 0.6, 28);
  M.G.post('offwhite', c[0], c[1], ROOF + 4.6, ROOF + 4.9, R - 0.1, R - 0.1, 28);
  // a warm LED line under the top cornice ring, lit at night
  M.G.post('lamp', c[0], c[1], ROOF - 0.75, ROOF - 0.6, R + 0.75, R + 0.75, 28, true);
}

/** The side and back faces: the band continues, pilasters, the scale relief on the upper floors, few windows. */
function sideFace(M: Shop['M'], e: Edge) {
  if (e.len < 6) return;
  pilasters(M, e, 0.8, e.len - 0.8, 9);
  M.wallQuad(warm('glass'), e, 2, e.len - 2, PLINTH + 0.5, BAND0 - 0.8, 0.06);
  for (let u = 5; u < e.len - 5; u += 9) M.wallBox('darkGranite', e, u - 0.5, u + 0.5, PLINTH, BAND0, 0.3);
  // the plain upper wall with a few narrow windows, and the scale relief on the long south-west face to the car park
  if (e.n[1] < -0.9) scales(M, e, 1.6, e.len - 1.6, BAND1 + 0.6, ROOF - 0.9);
  else for (let f = 1; f < 5; f += 2) for (let u = 4.5; u < e.len - 4; u += 9) M.wallQuad(warm('darkGlass'), e, u - 0.7, u + 0.7, BAND1 + f * FH - 2.6, BAND1 + f * FH - 0.8, 0.06);
  M.wallQuad('white@0.2', e, 0.6, e.len - 0.6, BAND1 + 0.4, ROOF - 0.8, 0.03);
}

/** The roof: blue water tanks in rows, plant, lift rooms and a sheet roof over the service deck. */
function roof(M: Shop['M'], r: V2[]) {
  const y = ROOF + 0.05, c = centreOf(r);
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const blue: V2[] = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) blue.push([c[0] - 2 + i * 3.0, c[1] + 6 + j * 3.0]);
  tanks(M, blue, y, 'boxBlue');
  plant(M, rect(c[0] - 30, z0 + 6, c[0] - 6, z1 - 8), y, { density: 0.45, kinds: ['chiller', 'ahu', 'tower'], angle: 0 });
  plant(M, rect(c[0] + 18, z0 + 6, x1 - 8, z1 - 10), y, { density: 0.35, kinds: ['ahu', 'chiller'], angle: 0 });
  core(M, c[0] - 4, c[1] - 12, 8, 6, ROOF, 4.5, { mat: WHITE });
  core(M, x1 - 12, z1 - 9, 7, 6, ROOF, 4.5, { mat: WHITE });
  // the grey sheet roof over the service deck at the north-west corner (from the 2026 satellite view)
  const deck = clip(clip(inset(r, 2.5), 0, x1 - 26, true), 1, z1 - 24, true);
  if (deck.length >= 3) {
    for (const e of ringEdges(deck, 3)) { const n = Math.max(1, Math.round(e.len / 6)); for (let k = 0; k < n; k++) { const p = at(e, (k * e.len) / n); M.G.post('steel', p[0], p[1], ROOF, ROOF + 4.0, 0.15, 0.15, 6); } }
    M.G.cap('roofBlue', deck, ROOF + 4.0, 1);
    M.G.cap('roofBlue', deck, ROOF + 3.95, -1);
  }
}

/** A gold kalasam (a pot-shaped finial) standing on the band's top edge at p, h tall. */
function kalasam(M: Shop['M'], p: V2, y: number, h: number) {
  M.G.post('gold@0.8', p[0], p[1], y, y + h * 0.25, h * 0.35, h * 0.45, 10);
  M.G.post('gold@0.8', p[0], p[1], y + h * 0.25, y + h * 0.75, h * 0.45, h * 0.18, 10);
  M.G.post('gold@0.8', p[0], p[1], y + h * 0.75, y + h * 1.6, h * 0.16, 0.02, 8);
}

/** The forecourt in front of the main front: black ornamental lamp posts, yellow barriers, parked cars. */
function forecourt(S: Shop, e: Edge) {
  const M = S.M, L = e.len;
  for (const s of [4, L * 0.3, L * 0.5, L * 0.7, L - 4]) {
    const p = at(e, s, 9);
    M.G.post('black', p[0], p[1], -0.3, 6.2, 0.16, 0.1, 8);
    M.G.post('black', p[0], p[1], -0.3, 0.9, 0.35, 0.3, 8);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.4, q: V2 = [p[0] + Math.cos(a) * 0.9, p[1] + Math.sin(a) * 0.9];
      M.G.beam('black', [p[0], 5.6, p[1]], [q[0], 5.4, q[1]], 0.06, 0.06);
      M.G.box('lamp', q[0], 5.05, q[1], 0.32, 0.55, 0.32);
    }
    M.G.box('lamp', p[0], 6.4, p[1], 0.38, 0.6, 0.38);
  }
  barriers(M, at(e, 3, 14), at(e, L - 3, 14), { mat: 'paintYellow', stripe: 'paintYellow' });
  const lotRing = [at(e, 2, 16), at(e, L - 2, 16), at(e, L - 2, 34), at(e, 2, 34)];
  parkCars(M, lotRing, 0.02, { share: 0.6, marks: false, angle: Math.atan2(e.t[1], e.t[0]) });
  void subEdge;
}
