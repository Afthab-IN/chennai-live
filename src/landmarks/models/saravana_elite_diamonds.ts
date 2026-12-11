// Saravana Stores Elite Diamonds, 1 Doraiswamy Road, T. Nagar: the diamond showroom next to Elite Gold, a box clad in
// dark bronze three-dimensional diamond relief over a light-grey base, unchanged since about 2013.
//
// MAPPED: OSM way w1126048196 (35 x 18.5 m): its 18.5 m north front on Doraiswamy Road and the long east side are the
// two clad faces; the west side meets Elite Gold (a separate model). Faces are found by the compass.
// MEASURED: Google Open Buildings 2.5D 19.1 m (80th percentile). The brand's page lists sales floors I to III over the
// ground floor.
// ILLUSTRATED (Google Street View, April 2026; night photographs of October 2022 and the brand's own night render):
// the bronze-brown diamond relief in about 1 m modules on the front and the east side, starting 3 m up over a
// light-grey panelled base with potted palms and uplights; the cream stone portal in the middle of the front with
// rose-gold "SARAVANA" standing on top, blue script "Elite" and gold "DIAMONDS" on its face and the gold Tamil
// "சரவணா ஸ்டோர்ஸ்" over brass-framed glass doors (the leaf logo and the swoosh are left out); the warm-white LED edge
// of the portal and the warm-white light strings hanging down the front; at night the relief glows softly gold, as
// in the photographs.
// Sources: Google Street View (Apr 2026); Justdial photographs (Oct 2022); saravanastores.in store page and night
// render; OSM tags.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, inset, mass, plant, ringEdges, uplights, warm } from './_modern';
import { SCRIPT, Shop, diamonds, face, fromLeft, ledRect, ledRun, ledUp, steps } from './_stores';

const BASE = 3.0, ROOF = 18.0, PAR = 1.1;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1896), M = S.M;
  const ring = S.ring('w1126048196');
  if (ring.length < 3) return { group, notes: 'Elite Diamonds footprint (w1126048196) is not mapped.' };
  const N = S.dir('N'), E = S.dir('E');
  const front = face(ring, N), east = face(ring, E), L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the box: bronze diamond relief over a grey base
  mass(M, ring, 0, ROOF, { body: 'bronze', parapet: PAR, roof: 'concrete', coping: 'bronze', facade: null });
  for (const e of [front, east]) {
    M.wallQuad('cladding', e, 0, e.len, 0, BASE, 0.04);
    for (let u = 1.8; u < e.len - 0.5; u += 1.8) M.wallBox('stone', e, u - 0.03, u + 0.03, 0.1, BASE, 0.04, 0.04);
    M.wallQuad('darkSteel', e, 0, e.len, BASE, ROOF + PAR, 0.03);
    diamonds(M, e, 0.05, e.len - 0.05, BASE + 0.05, ROOF + PAR - 0.05, { mat: 'bronze@0.5', size: 1.05, depth: 0.32, off: 0.04 });
    uplights(M, e, 0.8, e.len - 0.8, 0, 2.6);
  }
  for (const e of ringEdges(ring, 2)) if (e !== front && e !== east) M.wallQuad('cladding', e, 0, e.len, 0, ROOF + PAR, 0.02);

  // ---------------------------------------------------------------- the portal
  const pw = Math.min(4.8, L * 0.26), ph = 7.6, u = U(L / 2);
  M.wallBox('cream', front, u - pw / 2, u + pw / 2, 0, ph, 0.8, 0);
  ledRect(M, front, u - pw / 2, u + pw / 2, 0.1, ph, 'lamp', 0.85, 0.12);
  M.wallBox('cream@0.6', front, u - pw / 2 + 0.3, u + pw / 2 - 0.3, 3.3, ph - 0.3, 0.05, 0.76);
  S.text(front, u, ph + 0.05, 'SARAVANA', { h: 1.5, color: '#d9a07a', glow: 1.7, maxW: pw + 1.2, off: 0.55 });
  S.text(front, u, 5.0, 'Elite', { h: 2.0, color: '#1f4fa3', font: SCRIPT, glow: 1.6, maxW: pw - 0.6, off: 0.83 });
  S.text(front, u, 4.3, 'DIAMONDS', { h: 0.85, color: '#d4a842', glow: 1.7, maxW: pw - 0.8, off: 0.83 });
  S.text(front, u, 3.25, 'சரவணா ஸ்டோர்ஸ்', { h: 1.0, color: '#d4a842', glow: 1.6, maxW: pw - 0.6, off: 0.83 });
  M.wallQuad(warm('glass'), front, u - pw / 2 + 0.5, u + pw / 2 - 0.5, 0.2, 3.1, 0.82);
  M.wallBox('bronze', front, u - 0.05, u + 0.05, 0.2, 3.1, 0.08, 0.82);
  M.wallBox('gold', front, u - pw / 2 + 0.45, u + pw / 2 - 0.45, 3.1, 3.22, 0.1, 0.82);
  steps(M, front, u - pw / 2 - 0.4, u + pw / 2 + 0.4, 0.35, { n: 2, tread: 0.45, mat: 'granite', off: 0.8 });
  // potted palms along the base
  for (const s of [1.6, L - 1.6]) {
    const p = at(front, U(s), 1.0);
    M.G.post('darkGranite', p[0], p[1], -0.2, 0.8, 0.42, 0.32, 8);
    S.grove.palm(p[0], p[1], 2.6, 1.0);
  }
  // the warm-white light strings down the front either side of the portal
  for (const [a, b] of [[0.6, u - pw / 2 - 0.6], [u + pw / 2 + 0.6, L - 0.6]]) {
    const n = Math.max(1, Math.round((b - a) / 1.05));
    for (let k = 0; k <= n; k++) ledUp(M, front, a + ((b - a) * k) / n, BASE + 0.4, ROOF + PAR - 0.3, 'lamp', 0.42, 0.07);
  }
  // warm LED lines along the parapet and the base on the two clad faces
  for (const e of [front, east]) {
    ledRun(M, e, 0.05, e.len - 0.05, ROOF + PAR - 0.1, 'lamp', 0.4, 0.12);
    ledRun(M, e, 0.05, e.len - 0.05, BASE + 0.02, 'lamp', 0.4, 0.12);
  }

  plant(M, inset(ring, 3), ROOF, { density: 0.35, kinds: ['ahu', 'chiller'] });

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1126048196; 19.1 m from Google 2.5D. The bronze diamond relief, the cream portal and its signs '
      + 'are illustrated from April 2026 Street View; the leaf logo and swoosh are left out.',
  };
}
