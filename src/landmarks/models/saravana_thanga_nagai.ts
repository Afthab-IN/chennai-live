// Saravana Stores Thanga Nagai Maligai (the gold jewellery palace), 115 North Usman Road, T. Nagar: an eight-storey
// white tower on the west side of Usman Road, its front crossed by three rising gold bands, open parking lots on
// both sides of it.
//
// MAPPED: OSM way w1126048192 (36 x 23 m): the 22.9 m east front on Usman Road and the 36 m north wall, bare over the
// parking lot. Faces are found by the compass.
// MEASURED: Google Open Buildings 2.5D 37.0 m (80th percentile); OSM 8 levels. The store's page lists basement, ground
// and floors I to V for the shop. A 5 m ground floor, seven 4.2 m floors and a 1.2 m parapet reach 36.2 m, with the
// roof sign above.
// ILLUSTRATED (Google Street View, April 2026, and November 2022 close-ups of the signs): the front's white square
// tiles crossed by three beige-gold bands rising towards the north, with round porthole windows in them and small
// white three-fin ornaments at their north ends; the plain white north wall with a few windows; the white roof sign
// on its steel frame with red "SARAVANA STORES" and blue script "Elite" (the red logo, and a Tamil line too small to
// read, are left out); the main board over the entrance in a raised border, reading "உ", "SARAVANA STORES",
// "சரவணா ஸ்டோர்ஸ்" and "தங்க நகை மாளிகை"; the white entrance board with "SARAVANA STORES", "சரவணா ஸ்டோர்ஸ்",
// "Elite" and "DIAMOND • GOLD • PLATINUM • SILVER" between red pylons (their jewellery advertisements drawn plain);
// the steps to the glass doors. At night the signs, the portholes and the bands glow.
// GUESSED: the main board and the entrance board are placed as in the November 2022 photographs (the April 2026 views
// are too far away to read them); the band slope and porthole count are read from a low-resolution view.
// Sources: Google Street View (Apr 2026); Google Maps photographs (Nov 2022); saravanastores.in store list; OSM tags.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, at, inset, mass, plant, ringEdges, warm } from './_modern';
import { SCRIPT, Shop, face, freeEdge, fromLeft, lattice, ledRun, ledUp, poster, shopGlass, steps, tiles } from './_stores';

const G1 = 5.0, FH = 4.2, NF = 7, ROOF = G1 + NF * FH, PAR = 1.2;  // roof 34.4
const RUST = '#a8401f', BLUE = '#1f4fa3', RED = '#c8102e';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1892), M = S.M;
  const ring = S.ring('w1126048192');
  if (ring.length < 3) return { group, notes: 'Thanga Nagai Maligai footprint (w1126048192) is not mapped.' };
  const E = S.dir('E'), N = S.dir('N');
  const front = face(ring, E), north = face(ring, N), L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the white tower
  mass(M, ring, 0, ROOF, { body: 'white', parapet: PAR, roof: 'concrete', coping: 'white', facade: null });
  tiles(M, front, 0.1, L - 0.1, G1, ROOF + PAR - 0.1, { step: 1.15, mat: 'stone', width: 0.045 });
  // the plain north wall: a few windows, a stair slot near the back
  for (let f = 1; f < NF; f += 2) for (let u = 6; u < north.len - 6; u += 9) M.wallQuad(warm('darkGlass'), north, u, u + 1.3, G1 + f * FH + 1.3, G1 + f * FH + 2.6, 0.05);
  for (const e of ringEdges(ring, 3)) if (e !== front && e !== north) M.wallQuad('offwhite', e, 0, e.len, 0, ROOF + PAR, 0.02);

  // the three gold bands rising towards the north (right as seen from the street), portholes and fin ornaments
  const rise = 6.0, bandH = 2.6;
  for (let k = 0; k < 3; k++) {
    const y0 = G1 + 6.6 + k * 7.6;
    band(M, front, U(0.05), U(L - 0.05), y0, y0 + rise, bandH, 'sand@0.8');
    // warm LED lines along the band's edges
    for (const dy of [0, bandH]) {
      const a = at(front, U(0.05), 0.42), b = at(front, U(L - 0.05), 0.42);
      M.G.beam('lamp', [a[0], y0 + dy, a[1]], [b[0], y0 + rise + dy, b[1]], 0.13, 0.13);
    }
    for (let j = 0; j < 4; j++) {
      const s = 2.6 + j * ((L - 5.2) / 3), y = y0 + (rise * s) / L + bandH / 2;
      porthole(M, front, U(s), y, 0.75);
    }
    // the white three-fin ornament at the band's north end
    const yE = y0 + rise + bandH + 0.2;
    for (const ds of [-1.4, -0.9, -0.4]) {
      const u = U(L + ds);
      M.wallBox('white', front, u - 0.08, u + 0.08, yE, yE + 1.6 + ds * 0.4, 0.55, 0.05);
    }
  }

  // ---------------------------------------------------------------- the ground floor, the entrance and the main board
  shopGlass(M, front, 0.4, L - 0.4, 0.4, G1 - 0.3, { bay: 3.8, pier: 'red', frame: 'gold', glass: warm('glass') });
  const uc = U(L / 2);
  // the white entrance board between the red pylons, over the glass doors
  S.board(front, uc, 2.9, 7.6, 2.0, { mat: 'white@1.2', frame: 'gold@1.0', fw: 0.12, off: 0.5, depth: 0.25, lines: [
    { text: 'SARAVANA STORES  சரவணா ஸ்டோர்ஸ்', h: 0.75, color: RUST, glow: 1.3 },
    { text: 'Elite', h: 0.75, color: BLUE, font: SCRIPT, glow: 1.3 },
    { text: 'DIAMOND • GOLD • PLATINUM • SILVER', h: 0.45, color: '#8a6420', glow: 1.3 },
  ] });
  for (const s of [-1, 1]) {
    const u = uc + s * 4.6;
    M.wallBox('red@0.6', front, u - 0.8, u + 0.8, 0.4, G1 - 0.2, 0.7, 0.3);
    poster(M, front, u, 1.2, 1.2, 3.0, { frame: 'red', mat: 'sand@1.0', off: 1.0, depth: 0.05 });
  }
  M.wallQuad(warm('glass'), front, uc - 3.0, uc + 3.0, 0.5, 2.8, 0.55);
  steps(M, front, uc - 4.0, uc + 4.0, 0.5, { n: 3, tread: 0.38, mat: 'granite', rail: 'steel', rails: 2, off: 0.3 });
  // the main board in its raised border over the entrance
  S.board(front, uc, G1 + 0.4, 11.5, 5.4, { mat: 'white@1.2', frame: 'terracotta@0.6', fw: 0.35, off: 0.1, depth: 0.35, led: 'lamp', lines: [
    { text: 'உ', h: 0.75, color: RUST, glow: 1.4 },
    { text: 'SARAVANA STORES', h: 1.45, color: RUST, glow: 1.5 },
    { text: 'சரவணா ஸ்டோர்ஸ்', h: 1.55, color: BLUE, glow: 1.5 },
    { text: 'தங்க நகை மாளிகை', h: 1.45, color: RUST, glow: 1.5 },
  ] });

  // ---------------------------------------------------------------- the roof sign on its steel frame
  {
    const w = Math.min(20, L - 2), h = 4.4, y = ROOF + PAR, lift = 1.6;
    const c = at(front, uc, -1.6);
    const e = freeEdge(c, front.n, w);
    lattice(M, e, w / 2, w * 0.92, 1.4, ROOF, y + lift + h * 0.95, { mat: 'darkSteel', off: -1.5, bay: 3.4 });
    M.onWall(M.unit('box', 'white@1.2'), c[0], y + lift, c[1], e.n, w, h, 0.3);
    S.text(e, w * 0.4, y + lift + 1.0, 'SARAVANA STORES', { h: 2.6, color: RED, glow: 1.8, maxW: w * 0.68, off: 0.17 });
    S.text(e, w * 0.86, y + lift + 0.5, 'Elite', { h: 3.6, color: BLUE, font: SCRIPT, glow: 1.8, maxW: w * 0.24, off: 0.17 });
    ledRun(M, e, 0, w, y + lift + h + 0.1, 'white@1.6', 0.0, 0.14);
    ledRun(M, e, 0, w, y + lift - 0.1, 'white@1.6', 0.0, 0.14);
  }
  plant(M, inset(ring, 4), ROOF, { density: 0.3, kinds: ['ahu', 'tank', 'chiller'] });

  // night: white LED lines down the front corners and along the parapet, warm string lights over the shop floor
  for (const u of [0.2, L - 0.2]) ledUp(M, front, u, G1, ROOF + PAR, 'white@1.6', 0.3, 0.14);
  ledRun(M, front, 0, L, ROOF + PAR - 0.1, 'white@1.6', 0.3, 0.14);
  ledRun(M, north, 0, north.len, ROOF + PAR - 0.1, 'white@1.6', 0.2, 0.12);
  for (let k = 0; k <= 22; k++) {
    const sx = 0.5 + ((L - 1.0) * k) / 22;
    if (Math.abs(sx - L / 2) < 6.1) continue;   // not across the main board
    ledUp(M, front, U(sx), G1 + 0.1, G1 + 6.4, 'lamp', 0.5, 0.06);
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1126048192; about 36 m to the parapet with the roof sign above (Google 2.5D 37.0 m). The tiled front '
      + 'with its three rising gold bands and portholes, the roof sign and the boards are illustrated from April 2026 Street View '
      + 'and November 2022 photographs; the logo and the pylon advertisements are left plain.',
  };
}

/** A band rising along an edge: from (u0, y0) to (u1, y1) at its lower edge, h tall, proud of the wall with returns. */
function band(M: Shop['M'], e: Edge, u0: number, u1: number, y0: number, y1: number, h: number, mat: Parameters<Shop['M']['wallQuad']>[0]) {
  const d = 0.35;
  const P = (u: number, y: number, off: number): [number, number, number] => { const p = at(e, u, off); return [p[0], y, p[1]]; };
  const n: [number, number, number] = [e.n[0], 0, e.n[1]];
  M.G.quad(mat, P(u0, y0, d), P(u1, y1, d), P(u1, y1 + h, d), P(u0, y0 + h, d), n);
  M.G.quad(mat, P(u0, y0 + h, 0), P(u1, y1 + h, 0), P(u1, y1 + h, d), P(u0, y0 + h, d), [0, 1, 0]);
  M.G.quad(mat, P(u0, y0, 0), P(u1, y1, 0), P(u1, y1, d), P(u0, y0, d), [0, -1, 0]);
}

/** A round porthole window (dark glass, lit at night) with a white rim, at u, centre height y, radius r. */
function porthole(M: Shop['M'], e: Edge, u: number, y: number, r: number) {
  const n = 12, rim: [number, number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, p = at(e, u + Math.cos(a) * r, 0.4);
    rim.push([p[0], y + Math.sin(a) * r, p[1]]);
  }
  const c = at(e, u, 0.4);
  for (let k = 0; k < n; k++) M.G.triF(warm('darkGlass'), [c[0], y, c[1]], rim[k], rim[(k + 1) % n], [e.n[0], 0, e.n[1]]);
  for (let k = 0; k < n; k++) {
    const a = rim[k], b = rim[(k + 1) % n];
    M.G.beam('white', [a[0] + e.n[0] * 0.02, a[1], a[2] + e.n[1] * 0.02], [b[0] + e.n[0] * 0.02, b[1], b[2] + e.n[1] * 0.02], 0.12, 0.12);
  }
}

