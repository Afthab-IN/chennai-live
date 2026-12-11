// Prince Jewellery, 13 Nageswaran Rao Road, Panagal Park, T. Nagar: the original Prince showroom (opened in 1983 as a
// 650 sq ft shop, about 10,000 sq ft today), a two-storey building on the Panagal Park road between Nic Nac and
// Kumaran Silks, with its bronze bell-topped crown rising over the roof balustrade.
//
// MAPPED: OSM way w1127416923 (14.5 m front, 12.2 m deep, building:levels 2). The front faces the park road to the
// north-north-east; it is found by the compass.
// MEASURED: Google Open Buildings 2.5D 11.5 m (80th percentile), which is the crown; OSM 2 levels. Read from the April
// 2026 Street View against the 14.5 m front: a 3.6 m ground storey, the sign band to 5.9 m, the first floor to the
// 10.1 m parapet and its balustrade, and the crown to 12.2 m.
// ILLUSTRATED (Google Street View, April 2026, pano at 50 Nageswaran Rao Road): the beige textured front; the long
// beige sign band with the gold letters "PRINCE" on the left and "பிரின்ஸ் ஜுவல்லரி" over "JEWELLERY" on the right
// (the gold star ornament before PRINCE is left out); the first floor with two framed square panels either side of
// the tall bronze panel with a round top, a small arched window and a ledge in it; the white roof balustrades either
// side of the crown; the festive string lights hanging down the front; the glazed ground storey with its doors.
// At night the letters, the strings and the shop glass glow and the crown is floodlit.
// GUESSED: the depth behind the front (a plain roof with a stair head); the offer banners of the day are left out.
// Sources: Google Street View (Apr 2026); princejewellery.com (address, 2026); livechennai.com, 30 Aug 2023
// (1983 origin, 10,000 sq ft).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, mass, ringEdges, warm } from './_modern';
import { SERIF, Shop, face, fromLeft, ledRun, shopGlass, strands } from './_stores';
import { arch, balusters, parapetLamps } from './_bazaar';

const G1 = 3.6, SIGN = 5.9, ROOF = 10.1, CROWN = 12.2;
const GOLD = '#d9b25a', BEIGE = 'sand', BRONZE = 'bronze@0.3';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1923), M = S.M;
  const ring = S.ring('w1127416923');
  if (ring.length < 3) return { group, notes: 'Prince Jewellery footprint (w1127416923) is not mapped.' };
  const front = face(ring, S.dir(15)), L = front.len, U = (s: number) => fromLeft(front, s);
  const uc = U(L / 2);

  // ---------------------------------------------------------------- the body: beige walls, a plain roof
  mass(M, ring, 0, ROOF, { body: 'offwhite', parapet: 0.3, roof: 'concrete', coping: 'offwhite', facade: null });
  M.wallQuad(BEIGE, front, 0, L, 0, ROOF + 0.3, 0.03);
  // a stair head on the roof towards the back
  {
    const back = ringEdges(ring, 3).sort((a, b) => (b.n[0] * -front.n[0] + b.n[1] * -front.n[1]) - (a.n[0] * -front.n[0] + a.n[1] * -front.n[1]))[0];
    const p = at(back, back.len * 0.3, -2.4);
    M.G.box('offwhite', p[0], ROOF + 1.4, p[1], 3.2, 2.8, 3.0, -Math.atan2(back.t[1], back.t[0]));
  }

  // ---------------------------------------------------------------- the ground storey and the sign band
  shopGlass(M, front, 0.3, L - 0.3, 0.25, G1 - 0.15, { bay: 3.6, pier: 'stone', frame: 'gold', glass: warm('glass'), transom: 0.6 });
  // the beige band, proud of the wall, with the gold letters (lit at night)
  M.wallBox('sand@0.35', front, 0.1, L - 0.1, G1, SIGN, 0.55, 0.02);
  M.wallBox('stone', front, 0.1, L - 0.1, G1 - 0.12, G1, 0.6, 0.02);
  S.text(front, U(L * 0.33), G1 + 0.45, 'PRINCE', { h: 2.1, color: GOLD, glow: 0.9, font: SERIF, maxW: L * 0.5, off: 0.6 });
  S.text(front, U(L * 0.77), G1 + 1.15, 'பிரின்ஸ் ஜுவல்லரி', { h: 0.95, color: GOLD, glow: 0.85, maxW: L * 0.4, off: 0.6 });
  S.text(front, U(L * 0.77), G1 + 0.35, 'JEWELLERY', { h: 0.95, color: GOLD, glow: 0.85, font: SERIF, maxW: L * 0.38, off: 0.6 });
  ledRun(M, front, 0.2, L - 0.2, SIGN - 0.08, 'gold@0.8', 0.62, 0.07);

  // ---------------------------------------------------------------- the first floor: framed panels and the crown
  const cw = Math.min(5.2, L * 0.36), side = (L - cw) / 2;
  for (const s of [side / 2 + 0.25, L - side / 2 - 0.25]) {
    const u = U(s), w = Math.min(3.0, side - 1.2);
    M.wallBox('stone', front, u - w / 2 - 0.22, u + w / 2 + 0.22, SIGN + 0.6, ROOF - 0.8, 0.22, 0.03);
    M.wallQuad('sand', front, u - w / 2, u + w / 2, SIGN + 0.82, ROOF - 1.02, 0.26);
    M.wallBox('stone', front, u - w / 2 + 0.3, u + w / 2 - 0.3, SIGN + 1.12, ROOF - 1.32, 0.05, 0.26);
  }
  // the bronze bell-topped crown: a tall panel with a round top rising over the parapet, its rim, window and ledge
  arch(M, front, uc, SIGN, CROWN, cw, { mat: BRONZE, depth: 0.4, off: 0.03, frame: 'sand', fw: 0.25, seg: 12 });
  arch(M, front, uc, SIGN + 1.45, SIGN + 3.4, 1.2, { mat: warm('darkGlass'), depth: 0.06, off: 0.45, frame: 'sand', fw: 0.12, seg: 8 });
  M.wallBox('sand', front, uc - 1.2, uc + 1.2, SIGN + 1.15, SIGN + 1.45, 0.75, 0.43);
  // the back of the crown above the roof (seen from behind and above)
  M.wallBox(BRONZE, front, uc - cw / 2, uc + cw / 2, ROOF, CROWN - cw / 2, 0.25, -0.25);

  // ---------------------------------------------------------------- the roof balustrades and the string lights
  for (const [s0, s1] of [[0.15, side - 0.1], [L - side + 0.1, L - 0.15]]) {
    const a = Math.min(U(s0), U(s1)), b = Math.max(U(s0), U(s1));
    balusters(M, front, a, b, ROOF + 0.3, { mat: 'white', h: 0.95, off: -0.2 });
  }
  strands(M, front, 0.4, L - 0.4, SIGN + 0.1, ROOF + 0.2, { step: 0.55, mat: 'lamp', off: 0.75 });
  // a soft floodlight on the crown at night
  parapetLamps(M, front, uc - 1.6, uc + 1.6, SIGN - 0.1, { step: 3.2, reach: 0.9, rise: 0.4 });

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1127416923; two storeys to a 10.1 m parapet and the bronze crown to 12.2 m (Google 2.5D 11.5 m). '
      + 'The beige front, the gold PRINCE and Tamil letters, the framed panels, the bell-topped crown, the balustrades and the '
      + 'string lights are illustrated from April 2026 Street View; the star ornament and the offer banners are left out.',
  };
}
