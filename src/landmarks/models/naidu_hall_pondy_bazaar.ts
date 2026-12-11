// Naidu Hall (VNH Naidu Hall The Family Store), 56 Sir Thyagaraya Road, Pondy Bazaar, T. Nagar: the family store
// founded by M. G. Naidu, at Pondy Bazaar since 1939, now in a narrow five-floor building on the pedestrianised
// Pondy Bazaar plaza.
//
// MAPPED: the point n2001081759 ("Naidu Hall") stands on OSM way w355626617, an 11.8 m wide and 28.8 m deep block
// whose south front faces Sir Thyagaraya Road; found by the compass. The April 2026 Street View from the plaza 12 m
// south of it confirms that this is the Naidu Hall front (the lower building to the east, w355626697, is a neighbour).
// MEASURED: Google Open Buildings 2.5D 17.2 m (80th percentile). Naidu Hall's own pages give five floors: a 4.6 m
// ground storey and four 3.0 m floors to a 16.6 m roof, the parapet to 17.4 m.
// ILLUSTRATED (Google Street View, April 2026, pano at 88 Sir Thyagaraya Road): the silver patterned metal screen
// over the lower front; the white fascia with "NAIDU HALL" and "THE FAMILY STORE" in red; the red square at its east
// end with "SINCE 1939" (the VNH monogram over it is left out); the grey ribbon windows of the floors above and the
// blue-glazed top floor; the shop glass and the green shutter of the ground storey; the plain side walls over the
// neighbours. At night the fascia and the red square are backlit and the windows glow.
// GUESSED: the floor heights; the back of the block.
// Sources: Google Street View (Apr 2026); vnhnaiduhall.com store locator (56 Sir Thyagaraya Road); Wikipedia
// "Naihaa" and Magzter "Naidu Hall Focused On Expansion" (1939, five floors); GST registration active Jul 2026.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { centreOf, mass, ringEdges, tanks, warm } from './_modern';
import { Shop, face, fromLeft, ledRect, ledRun, shopGlass, trellis } from './_stores';

const G1 = 4.6, FH = 3.0, ROOF = G1 + 4 * FH, PAR = 0.8;   // roof 16.6
const RED = '#d0202e';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 2617), M = S.M;
  const ring = S.ring('w355626617');
  if (ring.length < 3) return { group, notes: 'Naidu Hall footprint (w355626617) is not mapped.' };
  const front = face(ring, S.dir('S')), L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the white block
  mass(M, ring, 0, ROOF, { body: 'white', parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  for (const e of ringEdges(ring, 3)) {
    if (e.i === front.i) continue;
    // the side walls over the neighbours: plain, a few small windows high up at the back
    if (e.len > 20) for (let f = 2; f < 4; f++) for (let u = 6; u < e.len - 3; u += 7) M.wallQuad(warm('darkGlass'), e, u, u + 1.1, G1 + f * FH + 1.0, G1 + f * FH + 2.0, 0.04);
  }

  // ---------------------------------------------------------------- the ground storey
  const gl = U(0.4), gr = U(L - 0.4), a = Math.min(gl, gr), b = Math.max(gl, gr);
  shopGlass(M, front, a, b, 0.3, G1 - 0.4, { bay: 3.8, pier: 'offwhite', frame: 'steel', glass: warm('glass'), transom: 0.7 });
  // the green rolling shutter of the closed bay west of the doors
  {
    const s0 = U(L * 0.26), s1 = U(L * 0.5);
    M.wallQuad('green', front, Math.min(s0, s1), Math.max(s0, s1), 0.3, G1 - 0.6, 0.12);
  }
  M.wallBox('offwhite', front, a - 0.3, b + 0.3, G1 - 0.4, G1, 0.35, 0.02);

  // ---------------------------------------------------------------- the patterned screen, the fascia, the red square
  const y0 = G1, y1 = G1 + 2 * FH + 0.4;
  M.wallQuad('steel', front, a, b, y0, y1, 0.05);
  trellis(M, front, a + 0.1, b - 0.1, y0 + 0.05, y1 - 0.1, { mat: 'white', size: 0.8, off: 0.08 });
  const sqW = Math.min(2.8, L * 0.24), fl = U(0.9), fr = U(L - 1.1 - sqW - 0.2);
  const fa = Math.min(fl, fr), fb = Math.max(fl, fr), fc = (fa + fb) / 2;
  S.board(front, fc, y0 + 0.6, fb - fa, 3.0, { mat: 'white@0.55', depth: 0.3, off: 0.16, lines: [
    { text: 'NAIDU HALL', h: 1.55, color: RED, glow: 0.95 },
    { text: 'THE FAMILY STORE', h: 0.62, color: RED, glow: 0.85, gap: 0.12 },
  ] });
  ledRect(M, front, fa, fb, y0 + 0.6, y0 + 3.6, 'white@0.9', 0.5, 0.07);
  {
    const uq = U(L - 0.9 - sqW / 2);
    S.board(front, uq, y0 + 0.45, sqW, sqW + 0.35, { mat: 'red@0.6', depth: 0.35, off: 0.16, lines: [
      { text: ' ', h: sqW * 0.55 },
      { text: 'SINCE 1939', h: 0.42, color: '#ffffff', glow: 0.9, gap: 0.1 },
    ] });
  }

  // ---------------------------------------------------------------- the floors above: ribbon windows, the top floor
  const fy = y1 + 0.3;
  for (let f = 0; f < 2; f++) {
    const ya = fy + f * FH;
    M.wallBox('offwhite', front, a, b, ya - 0.3, ya + 0.25, 0.25, 0.02);
    M.wallQuad(f === 1 ? warm('glassBlue') : warm('darkGlass'), front, a + 0.4, b - 0.4, ya + 0.5, Math.min(ROOF - 0.3, ya + FH - 0.35), 0.06);
    for (let k = 1; k < 4; k++) { const u = a + ((b - a) * k) / 4; M.wallBox('white', front, u - 0.08, u + 0.08, ya + 0.5, Math.min(ROOF - 0.3, ya + FH - 0.35), 0.12, 0.05); }
  }
  ledRun(M, front, a, b, ROOF + PAR + 0.05, 'white@0.7', 0.05, 0.08);
  { const c = centreOf(ring); tanks(M, [[c[0] + 2, c[1]], [c[0] - 3, c[1] + 1.5]], ROOF, 'black'); }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w355626617 under the point n2001081759, checked against April 2026 Street View; five floors to a '
      + '16.6 m roof (Google 2.5D 17.2 m). The patterned screen, the NAIDU HALL fascia, the red SINCE 1939 square (monogram left '
      + 'out) and the ribbon windows are illustrated from that view.',
  };
}
