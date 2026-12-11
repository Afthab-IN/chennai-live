// Kamala Cinemas, 156 Arcot Road, Vadapalani: opened in 1972 (inaugurated by Chief Minister M. Karunanidhi, first film
// Sange Muzhangu) by V. N. Chidambaram, who named it after his wife Kamala; renovated and reopened in June 2009, now two
// screens (606 and 304 seats) billed as 4K RGB Laser with Dolby, both screening in November 2026 (shows listed for 12
// to 15 Nov 2026).
//
// MAPPED: the record sits on the OSM building w354738745 under the cinema point n577376035; the April 2026 Street View
// from Arcot Road confirms it is the cinema, set back behind its parking forecourt, its front facing north to the road.
// MEASURED: Google Open Buildings 2.5D 13.47 m (255 px).
// ILLUSTRATED (a visitor's photo of May 2021; Google Street View April 2026 from 159 Arcot Road): the white front with a
// raised attic in the middle and a pylon at each end crowned by a gilt medallion; கமலா and KAMALA in red across it (the
// lotus emblem between them left out); the row of film posters under the name, the big poster in the attic and the
// vertical banners on the pylons, all plain lit panels; the dark glazed entrance under a slim canopy; the flat roof of
// the two auditoria behind with its plant.
// GUESSED: the side and back walls; the roof plant.
// Sources: krishmall blogspot 17 Jun 2009 (the 1972 opening, the 2009 reopening); Kollyinsider 25 Nov 2012 (V. N.
// Chidambaram, Kamala); TheatresDB (two screens, 606 and 304 seats, verified 21 Oct 2026); district.in (12 Nov 2026).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { inset, mass, plant, ringEdges, warm } from './_modern';
import { SERIF, face, fromLeft } from './_stores';
import { medallion } from './_bazaar';
import { Cine, POSTER, poster1, posters } from './_cinema';

const H = 13.47;
const PY = 3.4; // pylon width

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1972), S = C.S, M = C.M;
  let ring = S.ring('w354738745');
  if (ring.length < 3) ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Kamala Cinemas: no footprint mapped.' };

  mass(M, ring, 0, H, { body: 'white', parapet: 0.8, roof: 'concrete', coping: 'offwhite', facade: null });
  const F = face(ring, S.dir('N')), L = F.len, U = (s: number) => fromLeft(F, s);
  const R = (s0: number, s1: number): [number, number] => { const a = U(s0), b = U(s1); return [Math.min(a, b), Math.max(a, b)]; };

  // ---------------------------------------------------------------- the two pylons, a little proud and taller
  for (const [s0, s1] of [[0, PY], [L - PY, L]] as [number, number][]) {
    const [a, b] = R(s0, s1);
    M.wallBox('white', F, a, b, -1.5, H + 2.3, 0.7, 0);
    M.wallBox('offwhite', F, a - 0.1, b + 0.1, H + 2.3, H + 2.6, 0.9, -0.1);
    M.wallBox('offwhite', F, a - 0.08, b + 0.08, H - 0.2, H + 0.15, 0.85, 0);
    medallion(M, F, (a + b) / 2, H + 1.15, 0.72, { rim: 'gold@0.5', face: 'gold@0.35', depth: 0.25, off: 0.7 });
  }
  // the left pylon (east end) carries one tall banner, the right one three stacked
  { const [a, b] = R(0.45, PY - 0.45); poster1(M, F, a, b, 4.8, 12.6, { off: 0.72, mat: POSTER[5] }); }
  for (const [y0, y1, m] of [[4.8, 7.2, POSTER[1]], [7.5, 9.9, POSTER[3]], [10.2, 12.6, POSTER[0]]] as [number, number, typeof POSTER[0]][]) {
    const [a, b] = R(L - PY + 0.45, L - 0.45);
    poster1(M, F, a, b, y0, y1, { off: 0.72, mat: m });
  }

  // ---------------------------------------------------------------- the middle: entrance, posters, the name, the attic
  const m0 = PY + 0.3, m1 = L - PY - 0.3;
  {
    const [a, b] = R(m0 + 0.4, m1 - 0.4);
    M.wallQuad(warm('darkGlass'), F, a, b, 0.2, 4.2, 0.05);
    for (let u = a + 2.4; u < b - 1; u += 2.4) M.wallBox('darkSteel', F, u - 0.06, u + 0.06, 0.2, 4.2, 0.1, 0.05);
    M.wallBox('white', F, a - 0.4, b + 0.4, 4.25, 4.55, 1.6, 0);
    const lamp = M.unit('box', 'lamp', false);
    for (let u = a + 1; u < b; u += 2.6) { const p = [F.a[0] + F.t[0] * u + F.n[0] * 1.0, F.a[1] + F.t[1] * u + F.n[1] * 1.0]; M.put(lamp, p[0], 4.18, p[1], 0, 0.3, 0.06, 0.3); }
  }
  {
    const [a, b] = R(m0, m1);
    posters(M, F, a, b, 4.9, 3.0, 6, { off: 0.08, gap: 0.3, frame: 'darkSteel', mats: [POSTER[2], POSTER[4], POSTER[9], POSTER[6], POSTER[0], POSTER[11]] });
    // the name band, framed by mouldings: Tamil on the left, English on the right, as the forecourt reads them
    M.wallBox('offwhite', F, a, b, 8.05, 8.25, 0.28, 0.02);
    M.wallBox('offwhite', F, a, b, 10.25, 10.5, 0.32, 0.02);
    C.text(F, U(L * 0.375), 8.15, 'கமலா', { h: 2.15, color: '#b01e2c', glow: 0.9, off: 0.14, font: SERIF });
    C.text(F, U(L * 0.615), 8.25, 'KAMALA', { h: 1.95, color: '#b01e2c', glow: 0.9, off: 0.14, font: SERIF });
    // the cornice along the parapet of the middle part and slim pilasters between the poster bays
    M.wallBox('offwhite', F, a, b, H - 0.15, H + 0.2, 0.45, 0);
    for (const s of [m0 + 0.1, m1 - 0.1]) { const u = U(s); M.wallBox('offwhite', F, u - 0.18, u + 0.18, 4.5, H, 0.3, 0); }
  }
  // the raised attic in the middle with its moulded frame and the big poster
  {
    const s0 = L * 0.33, s1 = L * 0.67, [a, b] = R(s0, s1);
    M.wallBox('white', F, a, b, H, H + 1.6, 0.5, -0.5);
    M.wallBox('offwhite', F, a - 0.15, b + 0.15, H + 1.6, H + 1.85, 0.7, -0.6);
    for (const [p, q] of [[a, a + 0.3], [b - 0.3, b]] as [number, number][]) M.wallBox('offwhite', F, p, q, 10.5, H + 1.6, 0.35, 0);
    poster1(M, F, a + 0.6, b - 0.6, 10.95, 13.95, { off: 0.12, mat: POSTER[7] });
  }

  // ---------------------------------------------------------------- the plain side and back walls, the roof
  for (const e of ringEdges(ring, 4)) {
    if (e.i === F.i) continue;
    for (let u = 3; u < e.len - 2; u += 6) M.wallQuad(M.rand() < 0.4 ? warm('darkGlass') : 'darkGlass', e, u, u + 1.2, 9.5, 10.6, 0.04);
    if (e.len > 20) M.wallQuad('darkSteel', e, e.len / 2 - 1, e.len / 2 + 1, 0.1, 2.4, 0.04);
  }
  // the roof over the two auditoria: air-handling units, chillers and water tanks, and a lift and stair head
  plant(M, inset(ring, 3), H, { density: 0.6, kinds: ['ahu', 'chiller', 'ahu', 'tank'], avoid: [[[F.a[0] - F.n[0] * 4, F.a[1] - F.n[1] * 4], 4]] });
  { const p = [F.a[0] + F.t[0] * L * 0.5 - F.n[0] * 9, F.a[1] + F.t[1] * L * 0.5 - F.n[1] * 9]; M.G.box('white', p[0], H + 1.6, p[1], 4.5, 3.2, 4.0, -Math.atan2(F.t[1], F.t[0])); }
  // a cornice round the plain side and back walls
  for (const e of ringEdges(ring, 4)) if (e.i !== F.i) M.wallBox('offwhite', e, 0, e.len, H - 0.1, H + 0.25, 0.3, 0);

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w354738745 under the cinema point n577376035 (confirmed by April 2026 Street View) at the '
      + 'measured 13.47 m (Google 2.5D). The white front with its attic, the medallioned pylons, the red கமலா KAMALA name and '
      + 'the posters (plain lit panels) are illustrated from a May 2021 photo and the April 2026 view.',
  };
}
