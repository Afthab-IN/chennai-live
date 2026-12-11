// Saravana Selvarathnam (Saravana Selvarathinam Stores), 75 South Usman Road at Mothilal Street (OSM: "Mothilol
// street"), T. Nagar: the tall silver tower of the late S. Selvarathnam's family business, facing the mouth of
// Ranganathan Street across Usman Road and its flyover, its front laced with a diagonal diamond grid and its fascia
// carrying the name in Tamil and English under the founder's round portrait.
//
// MAPPED: the point n13513795801 stands on OSM way w354803472 (23.4 m on Usman Road, 31.8 m on Mothilal Street),
// found by the compass; the April 2026 Street View confirms the building.
// MEASURED: Google Open Buildings 2.5D 32.2 m (80th percentile). A listing gives seven storeys with a cafe on the
// seventh: a 7.2 m double-height ground storey and six 4.0 m floors to a 31.2 m roof, the parapet to 32.2 m.
// ILLUSTRATED (Google Street View, April 2026: panos at 103 North Usman Road, 75 South Usman Road and 229 North Usman
// Road; a visitor's 360 photograph of April 2018 for the whole west front): the white-silver panel cladding with the
// grey diagonal diamond grid over the west front and the western part of the north side, the plain white east part
// of the north side; the double-height glass shopfront with its steps on Usman Road; the white fascia with the
// maroon letters "சரவணா செல்வரத்தினம்" on the left and "SARAVANA SELVARATHNAM" on the right; the founder's round
// portrait medallions in gold rims (drawn plain) over the fascia and high on the north-west corner; the red banner
// on Mothilal Street with the name in white, its medallion and the tall red vertical banner beside it. At night the
// fascia letters, the medallions, the banners and the shop glass glow and the cladding is washed softly.
// GUESSED: the floor heights behind the blind cladding; the diamond module (read as about 2.6 m wide and 3.4 m tall).
// Sources: Google Street View (Apr 2026, Apr 2018 visitor photograph); magicpin and yappe listings (75 South Usman
// Road; seven storeys, updated Jul 2025); CRISIL rating, 29 Mar 2018 (founded by the late Mr. Selvarathnam).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, at, mass, plant, inset, ringEdges, warm } from './_modern';
import { Shop, face, fromLeft, ledRun, poster, shopGlass, steps } from './_stores';
import { lattice2, medallion } from './_bazaar';

const G1 = 7.2, FH = 4.0, ROOF = G1 + 6 * FH, PAR = 1.0;   // roof 31.2
const MAROON = '#7d1a22';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 3472), M = S.M;
  const ring = S.ring('w354803472');
  if (ring.length < 3) return { group, notes: 'The Saravana Selvarathnam footprint (w354803472) is not mapped.' };
  const west = face(ring, S.dir('W')), north = face(ring, S.dir('N'));
  const L = west.len, U = (s: number) => fromLeft(west, s);

  // ---------------------------------------------------------------- the tower: silver-white panels
  mass(M, ring, 0, ROOF, { body: 'white@0.18', parapet: PAR, roof: 'concrete', coping: 'steel', facade: null });
  for (const e of ringEdges(ring, 3)) {
    if (e.i === west.i || e.i === north.i) continue;
    // the plain back and south walls over the neighbours, with service windows
    for (let f = 1; f < 6; f += 2) for (let u = 4; u < e.len - 4; u += 7) M.wallQuad(warm('darkGlass'), e, u, u + 1.2, G1 + f * FH + 1.2, G1 + f * FH + 2.4, 0.05);
  }
  // the diamond grid: on the whole west front above the fascia, and the western 60% of the north side
  const grid = (e: Edge, u0: number, u1: number, y0: number) => {
    M.wallQuad('offwhite@0.2', e, u0, u1, y0, ROOF + PAR - 0.05, 0.04);
    lattice2(M, e, u0, u1, y0, ROOF + PAR - 0.05, { w: 2.6, h: 3.4, mat: 'darkConcrete', bar: 0.13, off: 0.05, depth: 0.1 });
    // small square studs at the crossings catch the light (the gold dots of the real cladding)
  };
  grid(west, 0.1, L - 0.1, G1 + 1.6);
  {
    const NL = north.len, nw = fromLeft(north, NL);       // the west end of the north side is its right end
    const a = Math.min(nw, fromLeft(north, NL * 0.4)), b = Math.max(nw, fromLeft(north, NL * 0.4));
    grid(north, a, b, 9.0);
    // the plain white east part, its parapet a storey lower behind a dark band
    const c = Math.min(fromLeft(north, 0), fromLeft(north, NL * 0.4)), d = Math.max(fromLeft(north, 0), fromLeft(north, NL * 0.4));
    M.wallQuad('white', north, c, d, 0, ROOF - 3.0, 0.03);
    M.wallQuad('darkSteel', north, c, d, ROOF - 3.0, ROOF + PAR, 0.03);
  }
  // the vertical corner trim
  for (const s of [0.05, L - 0.05]) { const u = U(s); M.wallBox('steel', west, u - 0.25, u + 0.25, G1, ROOF + PAR, 0.2, 0); }

  // ---------------------------------------------------------------- Usman Road: glass, steps, fascia, medallions
  shopGlass(M, west, 0.6, L - 0.6, 0.9, G1 - 0.2, { bay: 3.9, pier: 'steel', frame: 'darkSteel', glass: warm('glass'), transom: 3.2, riser: 0.2 });
  steps(M, west, 0.8, L - 0.8, 0.9, { n: 5, tread: 0.34, mat: 'granite', rail: 'steel', rails: 3, off: 0.05 });
  // posters at both ends of the shopfront (plain lit panels where the boards show models)
  poster(M, west, U(1.8), 1.6, 2.6, 4.6, { frame: 'darkSteel', off: 0.2, depth: 0.12 });
  poster(M, west, U(L - 1.8), 1.6, 2.6, 4.6, { frame: 'darkSteel', off: 0.2, depth: 0.12 });
  // the white fascia with the maroon letters, Tamil on the left and English on the right
  M.wallBox('white@0.45', west, -0.2, L + 0.2, G1, G1 + 1.6, 0.9, 0);
  M.wallBox('steel', west, -0.25, L + 0.25, G1 - 0.15, G1, 1.0, 0);
  S.text(west, U(L * 0.27), G1 + 0.2, 'சரவணா செல்வரத்தினம்', { h: 1.25, color: MAROON, glow: 0.9, maxW: L * 0.42, off: 0.95 });
  S.text(west, U(L * 0.74), G1 + 0.22, 'SARAVANA SELVARATHNAM', { h: 1.25, color: MAROON, glow: 0.9, maxW: L * 0.46, off: 0.95 });
  ledRun(M, west, -0.2, L + 0.2, G1 + 1.62, 'white@0.8', 0.92, 0.07);
  medallion(M, west, U(L / 2), G1 + 3.3, 1.7, { depth: 0.4, off: 0.1, plate: { w: 3.2, h: 0.45, mat: 'red@0.5' } });
  medallion(M, west, U(L / 2), 24.6, 2.1, { depth: 0.45, off: 0.12 });

  // ---------------------------------------------------------------- Mothilal Street: the red banners
  {
    const e = north, NL = e.len, V = (s: number) => fromLeft(e, s);
    // from the west corner eastwards: the red banner, its medallion, the tall vertical banner
    const b0 = V(NL - 0.4), b1 = V(NL - 11.4);
    S.board(e, (b0 + b1) / 2, 3.0, 11.0, 4.4, { mat: 'red@0.55', depth: 0.3, off: 0.05, lines: [
      { text: 'சரவணா செல்வரத்னம்', h: 1.6, color: '#ffffff', glow: 0.9 },
      { text: 'SARAVANA SELVARATHNAM', h: 1.2, color: '#ffffff', glow: 0.9, gap: 0.3 },
    ] });
    medallion(M, e, V(NL - 13.6), 5.2, 1.9, { depth: 0.35, off: 0.08 });
    const uv = V(NL - 16.6);
    S.board(e, uv, 1.0, 1.8, 7.6, { mat: 'red@0.55', depth: 0.25, off: 0.05 });
    S.vertical(e, uv, 8.3, 'சரவணா', { h: 1.15, color: '#ffffff', glow: 0.85, off: 0.38, step: 1.25 });
    // the shop windows along the street
    shopGlass(M, e, Math.min(V(1), V(NL - 18.2)), Math.max(V(1), V(NL - 18.2)), 0.3, 4.2, { bay: 3.5, pier: 'white', frame: 'darkSteel', glass: warm('glass') });
  }

  // ---------------------------------------------------------------- the roof: the cafe's lift and stair heads, plant
  {
    const p = at(west, U(L * 0.3), -9);
    M.G.box('white', p[0], ROOF + 1.8, p[1], 6.0, 3.6, 5.0, -Math.atan2(west.t[1], west.t[0]));
    plant(M, inset(ring, 3), ROOF, { density: 0.25, kinds: ['ahu', 'tank', 'chiller'], avoid: [[p, 5]] });
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w354803472 under the point n13513795801; 31.2 m to the roof and 32.2 m to the parapet (Google 2.5D). '
      + 'The diamond-grid cladding, the glass shopfront and steps, the Tamil and English fascia, the founder\'s medallions (plain) and '
      + 'the red banners on Mothilal Street are illustrated from April 2026 Street View.',
  };
}
