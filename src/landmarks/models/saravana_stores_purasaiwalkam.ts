// Super Saravana Stores, Purasaiwalkam, 10 Purasaiwalkam High Road: the Super Saravana family's second store, opened
// in 2010 after T. Nagar, a green-blue glass tower with a brown-clad top beside the Purasaiwalkam flyover, white
// tensile cones over its forecourt.
//
// MAPPED: OSM way w354292720 ("Saravana stores", building=commercial; 33.2 m front on Purasaiwalkam High Road facing
// north-north-west, 31 m deep), found by the compass. Super Saravana's separate Super Jewellery building at 280-281
// Purasaiwalkam High Road is not part of this record.
// MEASURED: SR Builders, who built it in twelve months in 2010, give basement, ground and eight floors, 34.14 m and
// 95,000 sq ft; Super Saravana's floor list runs to a ninth floor, read here as the roof-top floor of the brown top.
// Google Open Buildings 2.5D 36.7 m (80th percentile): a 5.0 m ground storey and eight 3.7 m floors to a 34.6 m roof,
// the parapet to 35.8 m and the name box to about 38.5 m.
// ILLUSTRATED (Google Street View, April 2026, from the flyover): the green-blue curtain glass of the front with its
// horizontal mullions and the sales floors seen through it; the top two floors clad in brown panels over a bronze
// canted cornice; the square name box over the middle of the top (its emblem and lettering drawn plain); the white
// tensile cone canopies on posts over the forecourt; the plain side walls over the neighbours. At night the floors
// glow through the glass, the cones are lit from below and the name box is backlit.
// GUESSED: the floor heights; the side walls; the number of cones (read as six).
// Sources: Google Street View (Apr 2026); srbuilders.co project 22 (B+G+8, 34.14 m, 2010); supersaravanastores.com
// Purasaiwalkam floor list and 2026 voucher campaign; Fibre2Fashion interview with Sabapathy Rajaratnam (2010, the
// second store); Asianet Tamil, 18 Mar 2020 (sealed for opening during the Covid closure); Dinakaran, 6 Dec 2024.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, facade, inset, mass, plant, ringEdges, warm } from './_modern';
import { Shop, face, fromLeft, ledRect, ledRun, shopGlass, umbrella } from './_stores';

const G1 = 5.0, FH = 3.7, NF = 8, ROOF = G1 + NF * FH, PAR = 1.2;   // roof 34.6
const TOP = ROOF - 2 * FH;                                          // the brown top starts two floors down

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 2720), M = S.M;
  const ring = S.ring('w354292720');
  if (ring.length < 3) return { group, notes: 'The Purasaiwalkam store footprint (w354292720) is not mapped.' };
  const front = face(ring, S.dir(346)), L = front.len, U = (s: number) => fromLeft(front, s), uc = U(L / 2);

  // ---------------------------------------------------------------- the block: glass front, brown top
  mass(M, ring, 0, ROOF, { body: 'cladding', parapet: PAR, roof: 'concrete', coping: 'bronze', facade: null });
  facade(M, front, G1, TOP, { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.85, mode: 'retail', floor: FH, bay: 3.3,
    mullion: 1.65, frame: 'steel', band: 0.5, spandrel: 'darkGlass', md: 0.14 });
  for (const e of ringEdges(ring, 3)) {
    // the brown-clad top two floors on every side, over a bronze canted cornice
    M.wallBox('bronze', e, -0.15, e.len + 0.15, TOP + 0.6, ROOF + PAR, 0.3, 0);
    M.wallBox('bronze', e, -0.4, e.len + 0.4, TOP, TOP + 0.6, 0.65, 0);
    if (e.i === front.i) continue;
    // the side walls over the neighbours: grey with a few windows
    for (let f = 0; f < NF - 2; f += 2) for (let u = 4; u < e.len - 4; u += 7) M.wallQuad(warm('darkGlass'), e, u, u + 1.6, G1 + f * FH + 1.0, G1 + f * FH + 2.4, 0.05);
  }
  // the brown panel joints
  for (let y = TOP + 1.8; y < ROOF + PAR - 0.3; y += 1.2) M.wallBox('brick', front, 0, L, y, y + 0.05, 0.33, 0);
  // the name box over the middle of the top (plain: the emblem and its lettering are left out)
  {
    const w = 6.0, h = 6.4, y = ROOF - 2.2;
    M.wallBox('steel@0.45', front, uc - w / 2, uc + w / 2, y, y + h, 0.6, 0.2);
    M.wallBox('glassBlue@0.5', front, uc - w / 2 + 0.4, uc + w / 2 - 0.4, y + 0.4, y + h - 0.4, 0.05, 0.8);
    ledRect(M, front, uc - w / 2, uc + w / 2, y, y + h, 'white@0.9', 0.85, 0.08);
    const p = at(front, uc, -0.6);
    M.G.post('darkSteel', p[0], p[1], ROOF, y + h - 0.5, 0.12, 0.12, 6);
  }

  // ---------------------------------------------------------------- the ground storey and the tensile cones over the forecourt
  shopGlass(M, front, 0.8, L - 0.8, 0.5, G1 - 0.3, { bay: 4.1, pier: 'steel', frame: 'darkSteel', glass: warm('glass'), transom: 0.8 });
  ledRun(M, front, 0.3, L - 0.3, G1 + 0.05, 'white@0.8', 0.2, 0.08);
  {
    const n = 6, w = (L - 1) / n;
    for (let k = 0; k < n; k++) {
      const p = at(front, 0.5 + (k + 0.5) * w, 4.4);
      umbrella(M, p[0], p[1], 4.2, w / 2 + 0.3, { post: 'white', rise: 1.5 });
    }
  }

  plant(M, inset(ring, 3), ROOF, { density: 0.3, kinds: ['ahu', 'tank', 'chiller'] });

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w354292720; basement, ground and eight floors to a 34.6 m roof (SR Builders 34.14 m; Google 2.5D 36.7 m). '
      + 'The green-blue curtain glass, the brown top over its bronze cornice, the plain name box and the tensile cones are illustrated '
      + 'from April 2026 Street View.',
  };
}
