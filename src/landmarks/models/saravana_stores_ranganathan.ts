// Saravana Stores on Ranganathan Street, T. Nagar: the street where the Saravana name began (the founders' vessel
// shop of 1969 and 1970), today three buildings of the bazaar: Super Saravana Stores at 45 Ranganathan Street (textiles
// and jewellery, with Super Jewellery), Super Saravana's furniture and home appliances store behind it at 7 and 9
// Ramanathan Street, and the Shanmuga Stores building on the south side of Ranganathan Street, 70 m west.
//
// THE RECORD joins the footprints under three mapped things, and each was checked against Street View:
//  - the point n365359627 ("Saravana Stores", shop=appliance) stands on the Google footprint o77fbf55f (no OSM
//    building there), the Super Saravana Stores front at 45 Ranganathan Street: right;
//  - the point n4681428855 ("Saravana Stores Super Market") stands on OSM way w354985448 on Ramanathan Street, whose
//    board reads "SARAVANA STORES / FURNITURE & HOME APPLIANCES" (January 2025): the right building, the wrong tag;
//  - the OSM area w234525655 ("Saravana selvarathim textiles", shop=department_store) covers the front of the building
//    whose board reads "SHANMUGA STORES" (February 2022); it has no building footprint of its own in the data.
// MEASURED: Google Open Buildings 2.5D 15.5 m over 45 Ranganathan Street and 11.2 m over the Ramanathan Street store
// (its builder gives basement, ground and two floors, 10.36 m, built in 2016-17). Super Saravana's own floor list gives
// basement, ground and five floors at 45 Ranganathan Street; the street front measures 15.5 m, so the model keeps the
// measured height (the upper floors may lie in the buildings behind). The Shanmuga Stores building has no measured
// height: 14.5 m is read from the Street View against its neighbours (a guess).
// ILLUSTRATED (Google Street View: February 2022 on Ranganathan Street, the only official imagery of the pedestrian
// street; January 2025 on Ramanathan Street): at 45 Ranganathan Street the copper-brown banded cladding, the glazed
// ground storey with its mannequins, the grey band with silver "SARAVANA STORES" and "சரவணா ஸ்டோர்ஸ்", the blue strip
// with "TEXTILES & JEWELLERY" and "டெக்ஸ்டைல்ஸ் & ஜுவல்லரி", the copper band above with gold "சூப்பர் ஜுவல்லரி" and
// "Super Jewellery" (the Super Store emblems between them are left out), the jewellery poster above (a plain lit
// panel); on Ramanathan Street the whitewashed block, the sloping sheet canopy and the long white board with red
// "சரவணா ஸ்டோர்ஸ்", "SARAVANA STORES" and blue "FURNITURE & HOME APPLIANCES"; on the Shanmuga building the beige
// banded cladding, the white-framed diamond glazing and the white band with red "SHANMUGA STORES" and "சண்முகா
// ஸ்டோர்ஸ்" (its emblem left out), a tenant's red board drawn plain. The bazaar in front: hawkers' stalls under
// tarpaulins and umbrellas along both edges of the street, as the views show. At night the boards are backlit and
// the shop glass glows.
// GUESSED: the floors behind the fronts; the Shanmuga height; the stalls are placed, not mapped.
// Sources: Google Street View (Feb 2022, Jan 2025); supersaravanastores.com T. Nagar floor list (2026); SR Builders
// project list (Ramanathan Street showroom); News7 Tamil, 28 Jul 2022 (Shanmuga Stores, 4 Sep 1970); Wikipedia
// "Saravana Stores" (2008 fire and partial demolition).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type V2, at, centreOf, mass, ringEdges, tanks, warm } from './_modern';
import { Shop, awning, bands, face, fromLeft, ledRun, outer, poster, shopGlass, stalls, umbrella } from './_stores';
import { lattice2 } from './_bazaar';

const WHITE = '#ffffff', RED = '#c8102e', BLUE = '#1f4fa3', GOLD = '#e3b553', SILVER = '#e6e6e6';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 5627), M = S.M;
  const main = S.ring('o77fbf55f-fc3a-4b'), back = S.ring('w354985448');
  // the Shanmuga part: the record part that is neither of the two footprints
  const parts = (lm.parts ?? []).map((p) => kit.lineLocal(lm, p) as V2[]).filter((r) => r.length >= 3);
  const near = (r: V2[], q: V2[]) => q.length >= 3 && Math.hypot(centreOf(r)[0] - centreOf(q)[0], centreOf(r)[1] - centreOf(q)[1]) < 3;
  const shan = parts.find((r) => !near(r, main) && !near(r, back)) ?? [];
  const notes: string[] = [];

  // ---------------------------------------------------------------- 45 Ranganathan Street: Super Saravana Stores
  if (main.length >= 3) {
    const H = 15.5;
    const st = outer(main, S.dir(199)), L = st.len, U = (s: number) => fromLeft(st, s);
    mass(M, main, 0, H - 0.8, { body: 'cladding', parapet: 0.8, roof: 'concrete', coping: 'offwhite', facade: null });
    M.wallQuad('terracotta', st, 0, L, 0, H, 0.025);
    // the copper-brown banded cladding: grooves every 0.8 m on the street front
    const ys: number[] = [];
    for (let y = 8.6; y < H - 0.4; y += 0.8) ys.push(y);
    bands(M, st, 0, L, ys, 0.06, 'brick', 0.03, 0.02);
    // the glazed ground storey with its display windows
    shopGlass(M, st, 0.3, L - 0.3, 0.2, 3.7, { bay: 3.0, pier: 'terracotta', frame: 'darkSteel', glass: warm('glass'), transom: 0.5 });
    // the grey band: SARAVANA STORES and the Tamil name in silver letters, the blue strip under it
    M.wallBox('stone@0.4', st, 0, L, 4.6, 6.0, 0.45, 0.02);
    S.text(st, U(L * 0.27), 4.75, 'SARAVANA STORES', { h: 1.3, color: SILVER, glow: 0.9, maxW: L * 0.46, off: 0.5 });
    S.text(st, U(L * 0.76), 4.72, 'சரவணா ஸ்டோர்ஸ்', { h: 1.3, color: SILVER, glow: 0.9, maxW: L * 0.4, off: 0.5 });
    M.wallBox('boxBlue@0.5', st, 0, L, 3.85, 4.6, 0.4, 0.02);
    S.text(st, U(L * 0.27), 3.92, 'TEXTILES & JEWELLERY', { h: 0.62, color: WHITE, glow: 0.85, maxW: L * 0.44, off: 0.45 });
    S.text(st, U(L * 0.76), 3.9, 'டெக்ஸ்டைல்ஸ் & ஜுவல்லரி', { h: 0.62, color: WHITE, glow: 0.85, maxW: L * 0.4, off: 0.45 });
    // the copper band above with Super Jewellery in gold, and the jewellery poster over it
    M.wallBox('terracotta@0.35', st, 0, L, 6.3, 7.9, 0.4, 0.02);
    S.text(st, U(L * 0.3), 6.42, 'சூப்பர் ஜுவல்லரி', { h: 1.3, color: GOLD, glow: 0.9, maxW: L * 0.44, off: 0.45 });
    S.text(st, U(L * 0.76), 6.42, 'Super Jewellery', { h: 1.35, color: GOLD, glow: 0.9, maxW: L * 0.4, off: 0.45 });
    ledRun(M, st, 0, L, 7.95, 'gold@0.8', 0.44, 0.07);
    poster(M, st, U(L * 0.58), 8.3, Math.min(9.0, L * 0.5), 3.4, { frame: 'darkSteel', off: 0.08, depth: 0.15 });
    // the plain emblem box near the top, as a framed panel
    M.wallBox('cladding', st, U(L * 0.5) - 1.1, U(L * 0.5) + 1.1, 12.2, 14.4, 0.3, 0.02);
    // the side walls over the lanes: a few windows
    for (const e of ringEdges(main, 6)) if (e.i !== st.i) for (let u = 4; u < e.len - 3; u += 6) M.wallQuad(warm('darkGlass'), e, u, u + 1.2, 9.5, 10.8, 0.04);
    tanks(M, [centreOf(main)], H - 0.8, 'black');
    bazaar(M, st, 0.2, L - 0.2, 1);
  } else notes.push('the 45 Ranganathan Street footprint is not in the record');

  // ---------------------------------------------------------------- 7 and 9 Ramanathan Street: furniture and appliances
  if (back.length >= 3) {
    const H = 11.2;
    const rd = face(back, S.dir(15)), L = rd.len, U = (s: number) => fromLeft(rd, s);
    mass(M, back, 0, H - 0.7, { body: 'offwhite', parapet: 0.7, roof: 'concrete', coping: 'offwhite', facade: null });
    // the weathered whitewash above, the shop fronts and the sloping sheet canopy over the pavement
    M.wallQuad('cladding', rd, 0, L, 4.6, H, 0.03);
    shopGlass(M, rd, 0.4, L - 0.4, 0.2, 3.4, { bay: 4.4, pier: 'offwhite', frame: 'darkSteel', glass: warm('glass'), transom: 0.6 });
    S.board(rd, U(L * 0.52), 3.55, L * 0.86, 1.45, { mat: 'white@0.55', depth: 0.25, off: 0.05, lines: [
      { text: 'சரவணா ஸ்டோர்ஸ்       SARAVANA STORES', h: 0.9, color: RED, glow: 0.9 },
      { text: 'FURNITURE & HOME APPLIANCES', h: 0.36, color: BLUE, glow: 0.8, gap: 0.05 },
    ] });
    sheetCanopy(M, rd, 0.2, L - 0.2, 6.2, 2.4);
    for (const e of ringEdges(back, 6)) if (e.i !== rd.i) for (let u = 3; u < e.len - 3; u += 5.5) M.wallQuad(warm('darkGlass'), e, u, u + 1.4, 6.2, 7.6, 0.04);
    tanks(M, [centreOf(back)], H - 0.7, 'white');
    // a fruit-juice stall at the door
    stalls(M, rd, U(L * 0.62) - 1.3, U(L * 0.62) + 1.3, 0.6, { w: 2.4, depth: 1.4 });
  } else notes.push('the Ramanathan Street building (w354985448) is not in the record');

  // ---------------------------------------------------------------- the Shanmuga Stores building, south side, 70 m west
  if (shan.length >= 3) {
    const H = 14.5;
    const st = outer(shan, S.dir(17)), L = st.len, U = (s: number) => fromLeft(st, s);
    mass(M, shan, 0, H - 0.8, { body: 'sand', parapet: 0.8, roof: 'concrete', coping: 'offwhite', facade: null });
    const ys: number[] = [];
    for (let y = 5.0; y < H; y += 0.55) ys.push(y);
    bands(M, st, 0, L, ys, 0.08, 'gold', 0.03, 0.02);
    // the white-framed diamond glazing high on the front
    M.wallQuad('glass@0.25', st, 1.0, L - 1.0, 9.0, H - 1.4, 0.06);
    lattice2(M, st, 1.0, L - 1.0, 9.0, H - 1.4, { w: 1.6, h: 1.6, mat: 'white', bar: 0.1, off: 0.06 });
    M.wallBox('white', st, 0.8, L - 0.8, 8.8, 9.0, 0.15, 0.02);
    // the white band with the red names, the tenant's red board under it, an awning over the shutters
    M.wallBox('white@0.5', st, 0, L, 6.2, 8.0, 0.4, 0.02);
    S.text(st, U(L * 0.62), 6.45, 'SHANMUGA STORES', { h: 1.2, color: RED, glow: 0.9, maxW: L * 0.6, off: 0.45 });
    S.text(st, U(L * 0.16), 6.5, 'சண்முகா ஸ்டோர்ஸ்', { h: 0.9, color: RED, glow: 0.85, maxW: L * 0.27, off: 0.45 });
    M.wallBox('red@0.5', st, U(L * 0.2) - 1.6, U(L * 0.2) + 1.6, 4.2, 5.9, 0.3, 0.02);
    M.wallQuad('steel', st, 0.3, L - 0.3, 0.2, 3.6, 0.06);
    awning(M, st, 0.2, L - 0.2, 4.0, 1.3, 0.45, { mat: 'white@0.3', stripe: 'red@0.3', stripeW: 0.9 });
    for (const e of ringEdges(shan, 6)) if (e.i !== st.i) for (let u = 3; u < e.len - 3; u += 6) M.wallQuad(warm('darkGlass'), e, u, u + 1.1, 9.5, 10.6, 0.04);
    bazaar(M, st, 0.3, L - 0.3, 2);
  } else notes.push('the Shanmuga Stores part (w234525655) is not in the record');

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Three buildings joined by the record: Super Saravana Stores at 45 Ranganathan Street (Google footprint o77fbf55f under '
      + 'n365359627, 15.5 m measured), its furniture and home appliances store at 7 and 9 Ramanathan Street (OSM w354985448, 11.2 m) and '
      + 'the Shanmuga Stores building (OSM area w234525655, height guessed). Boards, cladding and the stalls are illustrated from '
      + 'February 2022 and January 2025 Street View.' + (notes.length ? ' Missing: ' + notes.join('; ') + '.' : ''),
  };
}

/** The bazaar in front of a shop front: hawkers' stalls under tarpaulins along the wall and a pair of umbrellas. */
function bazaar(M: Shop['M'], e: Edge, u0: number, u1: number, seed: number) {
  stalls(M, e, u0, u1, 0.4, { depth: 1.5, w: 2.2, gap: 0.4 });
  for (const s of [0.25, 0.7]) {
    const p = at(e, u0 + (u1 - u0) * (s + 0.05 * seed), 2.6);
    umbrella(M, p[0], p[1], 2.3, 1.3, { mat: seed % 2 ? 'paintBlue@0.4' : 'red@0.4', post: 'darkSteel', rise: 0.45 });
  }
}

/** A sloping corrugated sheet canopy off a wall, from u0 to u1, its back at y, depth out, on thin posts. */
function sheetCanopy(M: Shop['M'], e: Edge, u0: number, u1: number, y: number, depth: number) {
  const A = at(e, u0, 0.05), B = at(e, u1, 0.05), C = at(e, u1, depth), D = at(e, u0, depth);
  M.G.quad('steel', [A[0], y, A[1]], [B[0], y, B[1]], [C[0], y - 0.9, C[1]], [D[0], y - 0.9, D[1]], [e.n[0], 1, e.n[1]], true);
  for (let u = u0; u <= u1 + 1e-6; u += 0.5) {
    const p = at(e, u, 0.05), q = at(e, u, depth);
    M.G.beam('cladding', [p[0], y + 0.04, p[1]], [q[0], y - 0.86, q[1]], 0.05, 0.05);
  }
  for (const u of [u0 + 0.3, (u0 + u1) / 2, u1 - 0.3]) {
    const p = at(e, u, depth - 0.2);
    M.G.post('darkSteel', p[0], p[1], -0.3, y - 0.95, 0.05, 0.05, 5);
  }
}
