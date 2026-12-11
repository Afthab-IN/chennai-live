// The former Saravana Stores The Crown Mall, No. 2 (old 29) Rajiv Gandhi Salai (OMR), Karapakkam, opposite PayPal:
// the silver-clad store of Saravana Stores Gold Palace, launched on 25 September 2017 (2,50,000 sq ft over six sales
// floors, with jewellery, silver and a Chettinad-style silk floor), shut since its company went into insolvency
// (admitted 4 October 2021, liquidation ordered 28 November 2022, land and building auctioned from June 2024). As it
// stands in 2026: closed, its names taken down, the gate shut.
//
// MAPPED: OSM way w355635133 ("Saravana Stores"; 28.5 m front on the OMR facing west, 91 m deep), found by the
// compass.
// MEASURED: Google Open Buildings 2.5D 30.7 m (80th percentile); the liquidation sale lists basement, ground and
// seven floors on a 1.28-acre plot: a 5.5 m ground storey and seven 3.4 m floors to a 29.3 m roof, the parapet with
// its gold coping to 30.7 m.
// ILLUSTRATED (Google Street View, April 2026, from the OMR): the box clad in light silver-grey panels; the bare front
// with the faint marks where the name boards were (drawn as slightly darker patches); the gold-brown coping line along
// the roof; the open steel lattice of the fire stair at the north end of the front; the shut steel gate and fence
// along the road and the trees inside it. At night it stands dark but for the gate lamps and a few security lights.
// GUESSED: the panel pattern of the long sides and the back; the stair's exact height.
// Sources: Google Street View (Apr 2026); Newsvoir release, 25 Sep 2017 (launch, 2,50,000 sq ft, six floors); IBBI
// orders and auction notices for Saravana Stores Gold Palace Pvt Ltd (CIN U52609TN2017PTC116518); eauctionsindia
// listing (B+G+7, 1.28 acres); Tofler (in liquidation, 21 Sep 2026); The News Minute, 3 Jul 2022 (ED attachment).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, mass, plant, inset, ringEdges } from './_modern';
import { Shop, face, freeEdge, fromLeft, lattice, tiles } from './_stores';

const G1 = 5.5, FH = 3.4, NF = 7, ROOF = G1 + NF * FH, PAR = 1.4;   // roof 29.3

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 5133), M = S.M;
  const ring = S.ring('w355635133');
  if (ring.length < 3) return { group, notes: 'The Crown Mall footprint (w355635133) is not mapped.' };
  const front = face(ring, S.dir('W')), L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the silver-grey box, closed
  mass(M, ring, 0, ROOF, { body: 'cladding', parapet: PAR, roof: 'concrete', coping: 'bronze', facade: null });
  for (const e of ringEdges(ring, 3)) {
    tiles(M, e, 0.2, e.len - 0.2, 0.4, ROOF + PAR - 0.3, { step: 1.5, stepY: 1.1, mat: 'stone', width: 0.05 });
    M.wallBox('bronze', e, -0.1, e.len + 0.1, ROOF + PAR - 0.35, ROOF + PAR, 0.18, 0);
    if (e.i !== front.i && e.len > 15) {
      // a few dark window strips on the long sides
      for (let f = 1; f < NF; f += 2) M.wallQuad('darkGlass', e, 3, e.len - 3, G1 + f * FH + 1.2, G1 + f * FH + 2.0, 0.05);
    }
  }
  // the front: closed glass doors at the foot, the ghost marks of the removed names
  M.wallQuad('darkGlass', front, U(L / 2) - 6, U(L / 2) + 6, 0.3, 3.6, 0.06);
  M.wallQuad('steel', front, U(L / 2) - 6.6, U(L / 2) + 6.6, 3.6, 4.0, 0.06);
  M.wallQuad('stone', front, U(L / 2) - 7.5, U(L / 2) + 7.5, 5.6, 7.4, 0.06);
  {
    // the round mark where the emblem was
    const c = U(L / 2), y = 9.4, r = 1.6, n = 16, p = at(front, c, 0.07);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2;
      const A = at(front, c + Math.cos(a) * r, 0.07), B = at(front, c + Math.cos(b) * r, 0.07);
      M.G.triF('stone', [p[0], y, p[1]], [A[0], y + Math.sin(a) * r, A[1]], [B[0], y + Math.sin(b) * r, B[1]], [front.n[0], 0, front.n[1]]);
    }
  }

  // ---------------------------------------------------------------- the open steel fire stair at the north end of the front
  {
    // the left end of the front as seen from the road is its north end
    const s = 2.4, p = at(front, U(s), 2.6);
    const e = freeEdge(p, front.n, 4.6);
    lattice(M, e, 2.3, 4.4, 4.2, -0.3, ROOF + PAR + 1.0, { mat: 'steel', bay: 2.2, rail: FH, off: -2.3, size: 0.18 });
    for (let y = G1; y < ROOF; y += FH) {
      const a = at(e, 0.4, -0.4), b = at(e, 4.2, -2.0);
      M.G.beam('steel', [a[0], y, a[1]], [b[0], y + FH * 0.5, b[1]], 1.0, 0.12);
      M.G.box('steel', p[0], y + FH * 0.5, p[1], 1.2, 0.1, 1.2, -Math.atan2(front.t[1], front.t[0]));
    }
  }

  // ---------------------------------------------------------------- the shut gate and fence along the road, lamps
  {
    const g = 7.5, a = at(front, -6, g), b = at(front, L + 6, g);
    const n = Math.max(2, Math.round((L + 12) / 2.5));
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      M.G.post('darkSteel', x, z, -0.3, 2.1, 0.05, 0.05, 4);
    }
    for (const y of [0.25, 1.1, 2.0]) M.G.beam('darkSteel', [a[0], y, a[1]], [b[0], y, b[1]], 0.06, 0.06);
    for (let k = 0; k <= 10; k++) { const t = k / 10, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; M.G.post('steel', x, z, 0.2, 2.0, 0.025, 0.025, 4); }
    for (const s of [L * 0.3, L * 0.7]) {
      const p = at(front, s, g - 0.3);
      M.G.post('darkSteel', p[0], p[1], -0.3, 3.2, 0.12, 0.12, 6);
      M.G.box('lamp', p[0], 3.35, p[1], 0.4, 0.3, 0.4);
    }
    // two trees inside the gate
    for (const s of [L * 0.15, L * 0.85]) { const p = at(front, s, 4.0); S.grove.tree(p[0], p[1], 3.2, 7.5); }
  }

  // ---------------------------------------------------------------- the roof: plant and tanks, a few security lights
  plant(M, inset(ring, 3), ROOF, { density: 0.2, kinds: ['ahu', 'tank', 'chiller'] });
  for (const e of ringEdges(ring, 20)) { const p = at(e, e.len / 2, 0.3); M.G.box('lamp', p[0], ROOF - 0.5, p[1], 0.3, 0.25, 0.3); }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w355635133; basement, ground and seven floors to a 29.3 m roof and 30.7 m parapet (Google 2.5D). The store '
      + 'of Saravana Stores Gold Palace is shown as it stands in 2026, closed in liquidation with its names removed: silver cladding, '
      + 'the marks of the old boards, the open fire stair and the shut gate, illustrated from April 2026 Street View.',
  };
}
