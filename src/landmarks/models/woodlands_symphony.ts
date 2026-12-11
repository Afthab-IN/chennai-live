// Woodlands Symphony (Woodlands Cinemas), 25 Westcott Road, Royapettah: the two-screen cinema, Woodlands (the larger)
// and Symphony, about 1,000 seats in all, built in the gardens of the old Woodlands Hotel estate (the Rajah of Ramnad's
// grounds, bought by Muni Venkatappa in 1937 and leased to K. Krishna Rao's Woodlands Hotel in 1938); the theatre and
// the hotel are now under separate managements. Open in November 2026 (shows listed for 12 to 18 Nov 2026).
//
// MAPPED: the OSM building w1237662345 ("Woodlands Symphony", the record's footprint); its long west face is the front
// on the forecourt off Westcott Road.
// MEASURED: Google Open Buildings 2.5D 13.51 m (495 px); OSM building:levels 3.
// ILLUSTRATED (a visitor's photo of March 2021 from Westcott Road; a 360 photo inside the forecourt; satellite imagery
// 2026): the long low white front under its thick overhanging roof slab, WOODLANDS and SYMPHONY in small dark letters on
// the slab; the glazed foyer floor under it, two storeys tall at the north end; the floor band, the posters along the
// ground storey (plain lit panels) and the doors; behind the front block a lower link and the two auditoria side by
// side under ribbed grey sheet roofs.
// GUESSED: the opening years (not found); the heights of the link and the auditoria roofs (only the 13.51 m mean is
// measured); the back walls.
// Sources: woodlandscinemas.com (two screens, about 1,000 seats, 25 Westcott Road); Madras Musings Jul 2010 and Sriram V
// 21 Jul 2014 (the estate); district.in (12 Nov 2026); Google Street View; satellite imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, clip, inset, mass, plant, ringEdges, warm } from './_modern';
import { face, fromLeft } from './_stores';
import { Cine, eave, posters, sheetRoof } from './_cinema';

const H = 13.51;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1938), S = C.S, M = C.M;
  let ring = S.ring('w1237662345');
  if (ring.length < 3) ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Woodlands Symphony: no footprint mapped.' };

  const Wf = face(ring, S.dir('W')), L = Wf.len, U = (s: number) => fromLeft(Wf, s);
  const R = (s0: number, s1: number): [number, number] => { const a = U(s0), b = U(s1); return [Math.min(a, b), Math.max(a, b)]; };
  // zones by depth behind the west front (the frame's x runs west here)
  const wx = (Wf.a[0] + Wf.b[0]) / 2, sx = Math.sign(S.dir('W')[0]) || 1;
  const front = clip(ring, 0, wx - sx * 10, sx > 0), restA = clip(ring, 0, wx - sx * 10, sx < 0);
  const link = clip(restA, 0, wx - sx * 17, sx > 0), halls = clip(restA, 0, wx - sx * 17, sx < 0);
  const nz = Math.sign(S.dir('N')[1]) || 1;
  const zs = halls.map((p) => p[1]), zc = (Math.min(...zs) + Math.max(...zs)) / 2;
  const hallN = clip(halls, 1, zc, nz > 0), hallS = clip(halls, 1, zc, nz < 0);

  mass(M, front, 0, H - 0.5, { body: 'white', parapet: 0.5, roof: 'concrete', coping: 'white', facade: null });
  mass(M, link, 0, 9.8, { body: 'offwhite', parapet: 0.6, roof: 'terracotta', coping: 'offwhite', facade: null });
  for (const h of [hallN, hallS]) {
    if (h.length < 3) continue;
    mass(M, h, 0, 10.6, { body: 'offwhite', parapet: 0, noRoof: true, facade: null });
    sheetRoof(M, inset(h, 0.1), 10.6, 2.6, { mat: 'steel', rib: 'darkSteel', gable: 'offwhite', angle: 0, ribStep: 1.3 });
  }

  // ---------------------------------------------------------------- the west front
  // the thick roof slab, overhanging the foyer glass and wrapping the corners
  eave(M, Wf, -1.2, L + 1.2, H, 3.0, { t: 1.55, mat: 'white', soffit: 'white@0.25', edge: 'white' });
  C.text(Wf, U(L * 0.42), H - 1.3, 'WOODLANDS', { h: 1.05, color: '#2b2b2b', glow: 0.3, off: 3.04, weight: '700', font: 'Arial, "Helvetica Neue", sans-serif' });
  C.text(Wf, U(L * 0.7), H - 1.3, 'SYMPHONY', { h: 1.05, color: '#2b2b2b', glow: 0.3, off: 3.04, weight: '700', font: 'Arial, "Helvetica Neue", sans-serif' });
  // the glazed foyer floor: tall glass with thin mullions; two storeys at the north end
  {
    const fin = M.unit('fin', 'steel');
    const glaze = (s0: number, s1: number, y0: number, y1: number) => {
      const [a, b] = R(s0, s1);
      M.wallQuad(warm('darkGlass'), Wf, a, b, y0, y1, 0.05);
      const n = Math.max(1, Math.round((b - a) / 1.7));
      for (let k = 0; k <= n; k++) { const p = at(Wf, a + ((b - a) * k) / n, 0.05); M.onWall(fin, p[0], y0, p[1], Wf.n, 0.1, y1 - y0, 0.14); }
      M.wallBox('steel', Wf, a, b, y0 + (y1 - y0) * 0.62, y0 + (y1 - y0) * 0.62 + 0.1, 0.12, 0.05);
    };
    glaze(0.6, 9.5, 0.6, H - 1.5);
    glaze(10.3, L - 0.6, 6.9, H - 1.5);
    // the floor band under the foyer glass
    const [a, b] = R(9.6, L);
    M.wallBox('white', Wf, a, b, 6.2, 6.85, 0.6, 0);
  }
  // the ground storey: the doors and a long row of film posters
  {
    const [a, b] = R(10.3, L - 1.0);
    const doors = R(10.6, 16.5);
    M.wallQuad(warm('glass'), Wf, doors[0], doors[1], 0.3, 3.0, 0.05);
    posters(M, Wf, Math.max(a, doors[1] + 0.8), b, 1.6, 2.9, Math.max(1, Math.round((b - doors[1]) / 3.6)), { off: 0.1, gap: 0.3, frame: 'darkSteel' });
  }
  // the side and back walls: exits and small vents; the foyer glass turns the north corner
  for (const e of ringEdges(ring, 4)) {
    if (e.i === Wf.i) continue;
    for (let u = 5; u < e.len - 3; u += 8) M.wallQuad('darkConcrete', e, u, u + 1.4, 8.2, 9.0, 0.04);
    if (e.len > 20) for (const u of [4, e.len - 6]) M.wallQuad('darkSteel', e, u, u + 1.8, 0.1, 2.4, 0.04);
  }
  plant(M, inset(front, 2.5), H - 0.5, { density: 0.45, kinds: ['ahu', 'chiller', 'tank'] });

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1237662345 at the measured 13.51 m (Google 2.5D). The low white front under its thick roof slab '
      + 'with WOODLANDS and SYMPHONY, the glazed foyer, the posters and the two sheet-roofed auditoria behind are illustrated '
      + 'from a March 2021 photo and satellite imagery; the link and hall roof heights are estimates.',
  };
}
