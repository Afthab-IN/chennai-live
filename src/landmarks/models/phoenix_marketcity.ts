// Phoenix Marketcity and Palladium, Velachery Main Road. Phoenix Marketcity (The Phoenix Mills with Crest Ventures,
// architect Benoy) opened in January 2013: about a million sq ft, a lower ground and four upper levels, the food court
// and the 11-screen Luxe multiplex with IMAX on the third floor, basement parking and an 11-level car park. The
// Palladium, the luxury mall beside it, opened on 17 February 2018: about 2.5 lakh sq ft on three levels, its facade
// "inspired by the tufting on the Chanel bag" (Benoy master plan, Urban Studio design).
//
// MAPPED: the site is the union of the two OSM footprints, Phoenix Marketcity r15321422 and Palladium w1132414645;
// the car park w1132412543 (its own building) and the roundabout planter w1541290590 between the two malls. The
// record's frame: +x north-north-east, +z east-south-east towards Velachery Main Road. The Crest residential towers
// A, B and C (w1132412537, w1132412538, w1132412542) stand against the mall and stay city tile buildings.
// MEASURED (Google Open Buildings 2.5D, 80th-percentile roof heights): Palladium 31.8 m; car park 38.5 m (eleven
// levels); Phoenix Marketcity 13.8 m, which says most of the mall is a low podium (drawn at 14 m, under the residents'
// garden deck and the atrium skylights) and only the front block on the forecourt is tall (drawn at 22 m, the red
// block 27.5 m). OSM's four levels (13.0 m) are not used.
// ILLUSTRATED (from photographs and the Esri satellite view): the rose sandstone front with the silver-grey anchor
// boxes, the full-height glass entrance and its glass canopy, the red block with the gold PHOENIX MARKETCITY plate
// (the bird logo is left out: names only), the glass pavilion and the LED screens; the shopfronts and palms along the
// curving drive; the long glass vault and the white atrium skylights over the mall street, the garden deck with its
// lawns, pool and round pavilion; the cinema box and plant; the Palladium's quilted bronze skin of diamond panels with
// its sweeping top edge, the dark reveal band, the glass shopfronts and the PALLADIUM letters over the entrance, its
// LED screens and roof; the car park's open decks and the tennis courts on its roof; the roundabout's planter and glass
// dome; the night lighting (red-washed sandstone with white LED edges, the glowing quilt).
// Sources: Wikipedia "Phoenix Marketcity (Chennai)" (2013, architect, area, floors, 11 screens with IMAX, basement and
// MLCP); LBB and Cafe Chennai (Palladium opening February 2018, 2.5 lakh sq ft, three levels, the Chanel-tufting
// facade); spiritofchennai and the mall's dining page (floors, third-floor food court and cinema); TripAdvisor and the
// Scribd case study (an 11-level car park); Crest Ventures photographs (2023: the front, the Palladium, a night drone
// view); Esri World Imagery for the roofs; Google 2.5D for the heights.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type Facade, type MKey, type V2, type V3, at, canopy, clip, edgeOf, ellipse, facade, inset, inside,
  mass, parkingDeck, plant, rect, ringEdges, screen, sign, signBand, skylight, solar, subEdge, uplights, vault,
  warm, centreOf, core,
} from './_modern';

const PODIUM = 14.0, FRONT = 22.0, RED = 27.5;
const STONE: MKey = 'pinkStone', GREY: MKey = 'stone';
const PALL = 31.8, PALL_ROOF = 27.4;
/** the quilt's two tones: the upper facets catch the light, the lower ones fall in shade; both glow at night */
const QUILT_UP: MKey = 'weathered@0.55', QUILT_DN: MKey = 'darkGranite@0.62';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2013);
  const grove = new Grove(kit, lm, 13);
  const mall = kit.feature(lm, 'r15321422')?.ring;
  const pall = kit.feature(lm, 'w1132414645')?.ring;
  const park = kit.feature(lm, 'w1132412543')?.ring;
  const round = kit.feature(lm, 'w1541290590')?.ring;
  if (mall && mall.length >= 3) phoenix(M, mall, grove);
  if (pall && pall.length >= 3) palladium(M, pall, round ? centreOf(round) : null);
  if (park && park.length >= 3) carPark(M, park);
  if (round && round.length >= 3) roundabout(M, round);
  grove.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprints from OSM (r15321422, w1132414645, the car park w1132412543); heights from Google 2.5D (Palladium 31.8 m, '
      + 'car park 38.5 m, the mall mostly a 14 m podium with a taller front block). Facades, the quilted Palladium skin, '
      + 'signs, skylights and the garden deck are illustrated from photographs and the satellite view.',
  };
}

// ====================================================================================================== Phoenix

/** the mall's open faces: the curving front on the drive, the tip at the south-south-west and the end by the roundabout */
function openFace(e: Edge): boolean {
  if (e.len < 3) return false;
  const mx = (e.a[0] + e.b[0]) / 2, mz = (e.a[1] + e.b[1]) / 2;
  // the front: faces east-south-east (+z) on the drive, from the tip near Tower A to the roundabout
  if (e.n[1] > 0.45 && mz > -2 && mx > -90) return true;
  // the end by the roundabout and the Palladium
  if (e.n[0] > 0.6 && mx > 70) return true;
  // the south tip beside Tower A
  if (e.n[1] > 0.9 && mx < -120) return true;
  return false;
}

function phoenix(M: Modern, ring: V2[], grove: Grove) {
  // the whole footprint as the podium; party walls against the towers and the car park stay plain
  mass(M, ring, 0, PODIUM, { body: STONE, parapet: 1.2, roof: 'concrete', coping: 'offwhite', facade: null });
  const front = clip(clip(ring, 1, -16, true), 0, -14, true);
  const red = clip(clip(clip(ring, 0, 4, true), 0, 46, false), 1, -12, true);
  if (front.length >= 3) mass(M, front, PODIUM, FRONT, { body: STONE, parapet: 1.5, roof: 'concrete', coping: 'offwhite', base: PODIUM - 0.4, facade: null });
  if (red.length >= 3) mass(M, inset(red, -0.25), FRONT, RED, { body: 'roofRed', parapet: 1.0, roof: 'concrete', coping: 'offwhite', base: FRONT - 0.5, facade: null });

  const shop: Facade = { kind: 'shopfront', wall: STONE, glass: 'glass', lit: warm('glass'), share: 0.9, fascia: 1.3, fasciaMat: 'darkSteel', pier: 7 };
  const upper: Facade = { kind: 'ribbon', wall: STONE, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.75, mode: 'retail', floor: 4.6, band: 0.8, bay: 7, margin: 2 };
  for (const e of ringEdges(ring, 0.5)) {
    if (!openFace(e)) continue;
    const inFront = (e.a[1] + e.b[1]) / 2 > -16 && (e.a[0] + e.b[0]) / 2 > -14;
    const top = inFront ? FRONT : PODIUM;
    facade(M, e, 0.15, 6.0, shop);
    if (top - 7 > 3) facade(M, e, 7.0, top - 1.2, upper);
    // night: the sandstone is washed red and the top edge is drawn in white light
    M.wallQuad(`${STONE}@0.5` as MKey, e, 0, e.len, 6.2, top + (inFront ? 1.5 : 1.2), 0.03);
    const a = at(e, 0, 0.12), b = at(e, e.len, 0.12), yE = top + (inFront ? 1.5 : 1.2) - 0.15;
    M.G.beam('white@1.0', [a[0], yE, a[1]], [b[0], yE, b[1]], 0.16, 0.16);
    uplights(M, e, 1.5, e.len - 1.5, 0, 7);
  }

  // ---------------------------------------------------------------- the front on the forecourt
  const fr = ringEdges(ring, 0.5).filter((e) => e.n[1] > 0.8 && e.len > 30 && Math.min(e.a[0], e.b[0]) > -10)
    .sort((a, b) => b.len - a.len)[0];
  if (fr) frontage(M, fr);
  // the red block's front: two ribbon windows and the gold plate with the name
  const redFront = red.length >= 3 ? ringEdges(inset(red, -0.25), 1).filter((e) => e.n[1] > 0.8).sort((a, b) => b.len - a.len)[0] : null;
  if (redFront) {
    for (const [y0, y1] of [[FRONT + 0.9, FRONT + 2.3], [FRONT + 3.2, FRONT + 4.3]]) {
      facade(M, subEdge(redFront, 14, redFront.len - 2), y0, y1, { kind: 'ribbon', wall: 'roofRed', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.9, mode: 'retail', floor: y1 - y0 + 0.2, band: 0.1, bay: 5, margin: 0.5 });
    }
    // the plate stands on the block's top at its south-south-west end, as in the photographs
    const u = Math.max(7, redFront.len - 8.5), p = at(redFront, u, 0.3);
    M.onWall(M.unit('proud', 'gold@0.6'), p[0], FRONT + 0.6, p[1], redFront.n, 12.5, 7.4, 0.5);
    sign(M, 'PHOENIX', { at: at(redFront, u, 0.82), y: FRONT + 3.5, n: redFront.n, h: 2.3, depth: 0.25, mat: 'white@0.95', maxW: 11 });
    sign(M, 'MARKETCITY', { at: at(redFront, u, 0.82), y: FRONT + 1.3, n: redFront.n, h: 1.15, depth: 0.2, mat: 'white@0.95', maxW: 11 });
    const a = at(redFront, 0, 0.12), b = at(redFront, redFront.len, 0.12);
    M.G.beam('white@1.0', [a[0], RED + 0.85, a[1]], [b[0], RED + 0.85, b[1]], 0.16, 0.16);
  }

  // ---------------------------------------------------------------- the roofs
  // the cinema box (Luxe, 11 screens with IMAX) behind the front's north-north-east end, and plant on the front block
  const cin = clip(clip(clip(ring, 0, 50, true), 0, 78, false), 1, -15, true);
  if (cin.length >= 3) {
    const cr = clip(inset(cin, 3), 1, 0, false);
    if (cr.length >= 3) mass(M, cr, FRONT, FRONT + 7.5, { body: 'cladding', parapet: 0.6, roof: 'steel', coping: 'offwhite', base: FRONT - 0.5, facade: null });
  }
  if (front.length >= 3) plant(M, clip(clip(inset(front, 3), 0, -12, true), 0, 2, false), FRONT + 0.05, { density: 0.6, kinds: ['chiller', 'ahu', 'tower'] });
  // the mall street: a long glass vault over the curving street, then white skylights over the atria along the towers
  vault(M, [[-104, 22], [-90, 13.5], [-75, 4.5], [-59, -5], [-43, -13]], 11, PODIUM + 1.0, 4.2, { mat: 'glass@0.4', rib: 'white', ribStep: 3.2, kerb: STONE });
  for (let k = 0; k < 6; k++) {
    const x0 = -41 + k * 13.5, r = rect(x0, -26, x0 + 11, -18.5);
    if (!r.every((p) => inside(p, ring))) continue;
    skylight(M, r, PODIUM + 0.05, { kind: 'barrel', glass: 'membrane', frame: 'white', kerb: 0.9, kerbMat: STONE, rise: 2.6, rib: 2.75 });
  }
  gardenDeck(M, ring, grove);
}

/**
 * The front on the forecourt by the roundabout, laid out along the main front edge (u along it from its start, v out
 * of it): the tower of shop signs, the silver-grey anchor box on the first zig of the mapped outline, the full-height
 * glass entrance in the recess with its glass canopy, the second grey box with LED screens on the next zig, and the
 * low glass pavilion at the corner by the roundabout.
 */
function frontage(M: Modern, e: Edge) {
  const P = (u: number, v: number): V2 => [e.a[0] + e.t[0] * u + e.n[0] * v, e.a[1] + e.t[1] * u + e.n[1] * v];
  const box = (u0: number, u1: number, v0: number, v1: number): V2[] => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
  const L = e.len;
  // the tower of shop signs just left of the anchor box
  const ts = L - 4.5;
  M.wallBox('darkSteel', e, ts - 1.5, ts + 1.5, 3.0, 20.5, 1.2);
  const mats: MKey[] = ['white@0.9', 'red@0.9', 'paintYellow@0.8', 'paintGreen@0.8', 'paintBlue@0.8', 'paintOrange@0.8', 'white@0.9'];
  for (let k = 0; k < 8; k++) M.wallBox(mats[k % mats.length], e, ts - 1.25, ts + 1.25, 3.5 + k * 2.1, 3.5 + k * 2.1 + 1.6, 0.12, 1.2);
  // the anchor box: silver-grey granite with a white sign panel (no name) and an LED screen
  const anchor = box(L - 0.5, L + 8.6, -3, 3.2);
  mass(M, anchor, 0, 18.5, { body: GREY, parapet: 0.4, roof: 'concrete', coping: GREY, facade: null });
  const ae = edgeOf(P(L - 0.5, 3.2), P(L + 8.6, 3.2), P(L + 4, 20));
  M.wallBox('white@0.6', ae, 1.0, ae.len - 1.0, 14.6, 17.2, 0.2);
  screen(M, ae, ae.len / 2, 6.0, 6.4, 4.4, { mat: 'paintCyan@0.8' });
  // the glass entrance in the recess: full height, with a sloping glass canopy on steel posts
  // (it stands forward of the mapped V between the two boxes, which it hides)
  const ge = edgeOf(P(L + 8.6, 1.2), P(L + 14.4, 1.2), P(L + 11, 20));
  M.G.walls(STONE, box(L + 8.6, L + 14.4, -3.4, 1.1), -1.5, FRONT + 1.5);
  M.G.cap('concrete', box(L + 8.6, L + 14.4, -3.4, 1.1), FRONT + 1.5, 1);
  facade(M, ge, 0.2, FRONT - 0.2, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.95, mode: 'retail', floor: 5.4, bay: 2.9, mullion: 1.45, frame: 'steel', band: 0.3, spandrel: 'steel', off: 0.1 });
  canopy(M, ge, -1.0, ge.len + 1.0, 6.6, 7.0, { glass: 'glass@0.4', drop: 0.8, posts: true, t: 0.25 });
  // the second grey box with LED screens
  const b2 = box(L + 14.4, L + 24.0, -3.4, 2.7);
  mass(M, b2, 0, 15.5, { body: GREY, parapet: 0.4, roof: 'concrete', coping: GREY, facade: null });
  const be = edgeOf(P(L + 14.4, 2.7), P(L + 24.0, 2.7), P(L + 19, 20));
  screen(M, be, be.len / 2, 6.0, 5.6, 4.2, { mat: 'paintPink@0.8' });
  M.wallQuad(warm('glass'), be, 2.0, be.len - 2.0, 0.2, 3.6, 0.05);
  // LED screens on the sandstone above it
  const se = edgeOf(P(L + 14.4, -3.6), P(L + 26, -3.6), P(L + 20, 20));
  screen(M, se, se.len * 0.3, 16.6, 5.6, 3.4, { mat: 'paintBlue@0.8' });
  screen(M, se, se.len * 0.78, 16.6, 5.0, 3.4, { mat: 'paintOrange@0.8' });
  // the low glass pavilion at the corner by the roundabout, with its white roof
  const pv = box(L + 24.5, L + 32.0, -10.5, -3.6);
  M.G.walls(warm('glass'), pv, -0.3, 5.2);
  M.G.prism('white', inset(pv, -0.6), 5.2, 5.9);
}

/** The residents' garden deck on the podium west of the mall street: lawns, paths, a pool and a round pavilion. */
function gardenDeck(M: Modern, ring: V2[], grove: Grove) {
  const y = PODIUM + 0.05;
  const deck = clip(inset(ring, 1.4), 0, -44, false);
  if (deck.length < 3) return;
  M.G.cap('offwhite', deck, y + 0.15, 1);
  const yd = y + 0.2;
  // lawns in raised beds between paths
  for (const [x0, z0, x1, z1] of [[-136, -48, -110, -22], [-106, -48, -78, -24], [-74, -44, -50, -26], [-138, -16, -118, 8], [-114, -18, -96, 4], [-92, -20, -70, -8]]) {
    const r = rect(x0, z0, x1, z1);
    if (!r.every((p) => inside(p, deck))) continue;
    M.G.prism('grass', inset(r, 0.6), yd, yd + 0.4);
    M.G.walls('darkGranite', inset(r, 0.4), yd, yd + 0.45);
    for (let k = 0; k < 2; k++) grove.tree(x0 + 4 + M.rand() * (x1 - x0 - 8), z0 + 4 + M.rand() * (z1 - z0 - 8), 2.6 + M.rand(), 6.0);
  }
  // the pool on its deck
  const pool = rect(-131, 12, -119, 32);
  if (pool.every((p) => inside(p, deck))) {
    M.G.prism('offwhite', inset(pool, -2), yd, yd + 0.9);
    M.G.cap('water', inset(pool, 0.3), yd + 0.94, 1);
    for (let k = 0; k < 5; k++) M.G.box('white', -116.2, yd + 1.15, 15 + k * 3.8, 1.8, 0.45, 0.8);
  }
  // the round pavilion (the residents' club) with its white roof
  const pc: V2 = [-104, 30];
  if (inside(pc, deck)) {
    M.G.walls(warm('glass'), ellipse(pc, 7.5, 7.5, 16), yd, yd + 4.2);
    M.G.prism('white', ellipse(pc, 9.5, 9.5, 18), yd + 4.2, yd + 4.9);
    M.G.prism('offwhite', ellipse(pc, 6, 6, 16), yd + 4.9, yd + 5.6);
  }
  // palms along the deck's edge
  for (const e of ringEdges(inset(deck, 2.2), 10)) {
    for (let u = 6; u < e.len - 4; u += 11) { const p = at(e, u); grove.palm(p[0], p[1], 6 + M.rand() * 2, 2.6); }
  }
}

// ====================================================================================================== Palladium

/** the open sides of the Palladium: towards the roundabout, the gate and Velachery Main Road (not the back) */
function pallFace(e: Edge): boolean { return e.n[1] > -0.6 || e.n[0] < -0.5; }

function palladium(M: Modern, ring: V2[], rc: V2 | null) {
  const es = ringEdges(ring, 0.3);
  // the face towards the roundabout runs between the sharp west corner and the rounded south corner
  const ssw = es.filter((e) => e.n[0] < -0.5);
  const zA = Math.min(...ssw.map((e) => Math.min(e.a[1], e.b[1]))), zB = Math.max(...ssw.map((e) => Math.max(e.a[1], e.b[1])));
  // the sweeping top edge: high at the sharp corner, dipping over the middle of the roundabout face, level elsewhere
  const top = (p: V2): number => {
    const s = (p[1] - zA) / Math.max(1, zB - zA);
    if (p[0] < 118 && s > 0 && s < 1) return PALL - 3.1 * Math.pow(Math.sin(Math.PI * s), 1.4);
    return PALL;
  };
  // the body: walls following the top edge, the roof and an inner parapet face
  M.G.walls('darkGranite', ring, -1.5, (p) => top(p), 3);
  const inner = inset(ring, 0.45);
  M.G.cap('concrete', inner, PALL_ROOF, 1);
  for (const e of ringEdges(inner, 0.3)) {
    const ya = top(e.a), yb = top(e.b);
    M.G.quad('darkGranite', [e.a[0], PALL_ROOF, e.a[1]], [e.b[0], PALL_ROOF, e.b[1]], [e.b[0], yb, e.b[1]], [e.a[0], ya, e.a[1]], [-e.n[0], 0, -e.n[1]]);
  }
  // the coping following the top edge
  for (const e of es) {
    const p = at(e, 0, 0.12), q = at(e, e.len, 0.12);
    M.G.beam('darkSteel', [p[0], top(e.a) + 0.1, p[1]], [q[0], top(e.b) + 0.1, q[1]], 0.5, 0.25);
  }

  // ---------------------------------------------------------------- the quilted skin and the ground floor
  const diaUp = M.custom('diamond:up', QUILT_UP, () => diamondGeo(true)), diaDn = M.custom('diamond:dn', QUILT_DN, () => diamondGeo(false));
  const W = 2.5, H = 2.9, D = 0.42, yQ = 8.0;
  for (const e of es) {
    if (!pallFace(e)) {
      // the back: plain cladding with a service door or two
      if (e.len > 20) for (let u = 10; u < e.len - 8; u += 30) M.wallQuad('darkSteel', e, u, u + 5, 0, 4.6, 0.05);
      continue;
    }
    // the reveal band: a dark recessed strip about two thirds of the way up, following the top edge
    const band = (u: number) => { const p = at(e, u); const t = top(p); return [t - 7.4, t - 6.3]; };
    const nU = Math.max(1, Math.round(e.len / 3));
    for (let k = 0; k < nU; k++) {
      const u0 = (k * e.len) / nU, u1 = ((k + 1) * e.len) / nU, [a0, a1] = band(u0), [b0, b1] = band(u1);
      const p = at(e, u0, 0.05), q = at(e, u1, 0.05);
      M.G.quad('black', [p[0], a0, p[1]], [q[0], b0, q[1]], [q[0], b1, q[1]], [p[0], a1, p[1]], [e.n[0], 0, e.n[1]]);
    }
    // diamonds in staggered rows from the canopy line to the top edge, skipping the reveal band
    for (let row = 0; ; row++) {
      const yb = yQ + (row * H) / 2;
      if (yb > PALL + 1) break;
      const shift = (row % 2) * (W / 2);
      for (let u = W / 2 + shift; u <= e.len - W / 2 + 0.01; u += W) {
        const [r0, r1] = band(u), t = top(at(e, u));
        if (yb + H > t - 0.3) continue;
        if (yb + H > r0 - 0.1 && yb < r1 + 0.1) continue;
        const p = at(e, u, 0.06);
        M.onWall(diaUp, p[0], yb, p[1], e.n, W, H, D);
        M.onWall(diaDn, p[0], yb, p[1], e.n, W, H, D);
      }
    }
    // the ground floor: glass shopfronts between dark piers, the dark canopy band with generic shop signs
    facade(M, e, 0.15, 6.4, { kind: 'shopfront', wall: 'darkGranite', glass: 'glass', lit: warm('glass'), share: 0.95, fascia: 0.01, pier: 7.5 });
    if (e.len > 3) {
      M.wallBox('black', e, 0, e.len, 6.4, 7.7, 1.6);
      if (e.len > 14) signBand(M, { ...e, a: at(e, 0, 1.6), b: at(e, e.len, 1.6) }, 1, e.len - 1, 6.6, 0.9, { back: null, mats: ['white@0.9', 'sign', 'gold@0.8'] });
      M.wallBox('lamp', e, 0.2, e.len - 0.2, 7.72, 7.85, 0.25, 1.4);
    }
  }
  // LED screens: two on the roundabout face, one on the face towards the gate
  const big = (pred: (e: Edge) => boolean) => es.filter(pred).sort((a, b) => b.len - a.len)[0];
  const sA = big((e) => e.n[0] < -0.9 && e.len > 20), sB = big((e) => e.n[1] > 0.7 && e.n[0] < -0.3 && e.len > 30);
  if (sA) screen(M, sA, sA.len * 0.45, 13.5, 7.2, 5.0, { mat: 'paintBlue@0.85', off: 0.5 });
  if (sB) screen(M, sB, sB.len * 0.55, 13.5, 8.0, 5.4, { mat: 'white@0.85', off: 0.5 });
  // the entrance on the roundabout face: a canopy and PALLADIUM in silver letters on the canopy band
  if (rc) {
    // the face point nearest the roundabout
    let bestE: Edge | null = null, bestU = 0, bestD = Infinity;
    for (const e of es) {
      if (!(e.n[0] < -0.5)) continue;
      for (let u = 0; u <= e.len; u += 1) { const p = at(e, u), d = Math.hypot(p[0] - rc[0], p[1] - rc[1]); if (d < bestD) { bestD = d; bestE = e; bestU = u; } }
    }
    if (bestE) {
      const c = at(bestE, bestU, 0), t: V2 = [bestE.t[0], bestE.t[1]];
      const ent = edgeOf([c[0] - t[0] * 8, c[1] - t[1] * 8], [c[0] + t[0] * 8, c[1] + t[1] * 8], rc);
      canopy(M, { ...ent, a: at(ent, 0, 1.6), b: at(ent, ent.len, 1.6) }, 2, ent.len - 2, 6.0, 4.5, { mat: 'black', soffit: 'lamp', fascia: 'darkSteel', t: 0.4 });
      sign(M, 'PALLADIUM', { at: at(ent, ent.len / 2, 1.62), y: 6.75, n: ent.n, h: 0.7, depth: 0.12, mat: 'steel@0.9' });
    }
  }
  // the roof: solar panels, plant and the lift cores
  solar(M, inset(ring, 4), PALL_ROOF + 0.05, { share: 0.85 });
  plant(M, inset(ring, 8), PALL_ROOF + 0.05, { density: 0.22, kinds: ['ahu', 'chiller'] });
  const c = centreOf(ring);
  core(M, c[0] + 18, c[1] - 6, 8, 6, PALL_ROOF, 4.2);
  core(M, c[0] - 16, c[1] + 10, 7, 6, PALL_ROOF, 4.2);
}

/**
 * A tufted diamond: a lozenge in the wall plane (x -0.5..0.5, y 0..1) rising to a point at z = 1. upper: its two
 * upper facets, else its two lower ones (2 triangles each), so the two halves can take two tones.
 */
function diamondGeo(upper: boolean): THREE.BufferGeometry {
  const T: V3 = [0, 1, 0], R: V3 = [0.5, 0.5, 0], B: V3 = [0, 0, 0], L: V3 = [-0.5, 0.5, 0], A: V3 = [0, 0.5, 1];
  const pos: number[] = [];
  // each facet wound counter-clockwise seen from outside (+z)
  const facets: [V3, V3][] = upper ? [[L, T], [T, R]] : [[R, B], [B, L]];
  for (const [p, q] of facets) pos.push(...p, ...A, ...q);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const n = g.getAttribute('normal');
  if (n.getZ(0) < 0) {
    const p = g.getAttribute('position').array as Float32Array;
    for (let i = 0; i < p.length; i += 9) for (let j = 0; j < 3; j++) { const t = p[i + 3 + j]; p[i + 3 + j] = p[i + 6 + j]; p[i + 6 + j] = t; }
    g.computeVertexNormals();
  }
  return g;
}

// ====================================================================================================== car park

/**
 * The eleven-level car park (w1132412543, 38.5 m by Google 2.5D): open decks in concrete bands, the residents'
 * tennis courts on the roof and a curved white roof over the west ramp. It is its own building in the city tiles,
 * so its walls stand 0.35 m outside the mapped outline and hide the tile block until the tiles leave it to this model.
 */
function carPark(M: Modern, ring: V2[]) {
  const r = inset(ring, -0.35);
  const levels = 11, fh = 3.35, top = levels * fh;
  // the side against the mall (its longest edge facing the mall) is blind
  const es = ringEdges(r, 0.3);
  const blind = es.filter((e) => e.len > 60 && e.n[1] > 0.6).map((e) => e.i);
  parkingDeck(M, r, 0, levels, fh, { roofCars: 0, blind, lamps: false, parapet: 1.2 });
  const y = top + 0.05;
  // two tennis courts in the middle of the roof (blue courts in green surrounds) with their fences
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2 - 8;
  for (const k of [-1, 1]) {
    const c: V2 = [cx + k * 20, (Math.min(...zs) + Math.max(...zs)) / 2 + 1];
    const sur = rect(c[0] - 18.5, c[1] - 9.5, c[0] + 18.5, c[1] + 9.5);
    if (!sur.every((p) => inside(p, r))) continue;
    M.G.prism('paintGreen', sur, y, y + 0.08);
    M.G.prism('boxBlue', rect(c[0] - 11.9, c[1] - 5.5, c[0] + 11.9, c[1] + 5.5), y + 0.08, y + 0.12);
    for (const dz of [-5.48, 5.48, -4.11, 4.11]) M.G.box('marking', c[0], y + 0.13, c[1] + dz, 23.8, 0.02, 0.06);
    for (const dx of [-11.88, 11.88, -6.4, 6.4]) M.G.box('marking', c[0] + dx, y + 0.13, c[1], 0.06, 0.02, Math.abs(dx) > 10 ? 11 : 8.2);
    M.G.box('marking', c[0], y + 0.13, c[1], 12.8, 0.02, 0.06);
    M.G.box('white', c[0], y + 0.6, c[1], 0.05, 0.95, 12.8);
    for (const e of ringEdges(sur, 1)) {
      const n = Math.max(1, Math.round(e.len / 3.5));
      for (let j = 0; j <= n; j++) { const p = at(e, (e.len * j) / n); M.G.post('darkSteel', p[0], p[1], y, y + 3.6, 0.05, 0.05, 4); }
      const a = at(e, 0), b = at(e, e.len);
      M.G.beam('darkSteel', [a[0], y + 3.6, a[1]], [b[0], y + 3.6, b[1]], 0.06, 0.06);
    }
  }
  // the curved white roof over the ramps at the west end, and plant at the east end
  const w0 = Math.min(...xs);
  vault(M, [[w0 + 4, (Math.min(...zs) + Math.max(...zs)) / 2], [w0 + 20, (Math.min(...zs) + Math.max(...zs)) / 2]], 22, y + 0.8, 3.2, { mat: 'white', rib: 'offwhite', ribStep: 4, ends: 'white' });
  plant(M, clip(inset(r, 3), 0, Math.max(...xs) - 26, true), y, { density: 0.5, kinds: ['ahu', 'chiller'] });
}

// ====================================================================================================== roundabout

/** The roundabout planter between the two malls: a raised round bed of shrubs and flowers round a glass dome. */
function roundabout(M: Modern, ring: V2[]) {
  const c = centreOf(ring);
  let r = 0;
  for (const p of ring) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1]));
  r = Math.max(4, r);
  const y = M.g(c[0], c[1]);
  M.G.prism('darkGranite', ellipse(c, r, r, 20), y - 0.5, y + 0.55);
  M.G.prism('grass', ellipse(c, r - 0.4, r - 0.4, 20), y + 0.55, y + 0.75);
  // a ring of flowering shrubs
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2, p: V2 = [c[0] + Math.cos(a) * (r - 1.6), c[1] + Math.sin(a) * (r - 1.6)];
    M.G.add(k % 3 ? 'grass' : 'paintPink', new THREE.IcosahedronGeometry(0.8, 0).scale(1, 0.7, 1).translate(p[0], y + 1.1, p[1]));
  }
  // the glass dome in the middle (a rooflight for the level below), on a low granite drum
  M.G.prism('darkGranite', ellipse(c, r * 0.5, r * 0.5, 16), y + 0.55, y + 1.0);
  const g = new THREE.SphereGeometry(r * 0.46, 16, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).translate(c[0], y + 1.0, c[1]);
  M.G.add('glass@0.5', g);
  g.dispose();
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    M.G.beam('steel', [c[0] + Math.cos(a) * r * 0.46, y + 1.0, c[1] + Math.sin(a) * r * 0.46], [c[0], y + 1.0 + r * 0.25, c[1]], 0.08, 0.08);
  }
}
