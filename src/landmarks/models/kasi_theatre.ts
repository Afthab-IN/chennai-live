// Kasi Theatre, 91/92 Jawaharlal Nehru Salai (the Inner Ring Road), Ashok Nagar: a single-screen 70 mm cinema built in
// the early 1980s on Kasi Estate land and named after its founder's father (1984-85 in his own court statement, 1982 in
// directory listings); the land and building were sold to Palson Enterprises in 2002. Now billed as Kasi RGB Laser
// Dolby Atmos, 4K with push-back seats, and open in November 2026 (shows listed for 12 Nov 2026).
//
// MAPPED: the OSM building w35126443 ("Kasi Theatre", 35 x 17 m) with the cinema point n364367391 inside it; its short
// east face is the front on the Inner Ring Road.
// MEASURED: Google Open Buildings 2.5D 18.84 m (133 px).
// ILLUSTRATED (Google Street View February 2026 from 92 Chennai-Theni Highway; visitors' photos Dec 2018 and later):
// the light grey pebble-dash front with its two-floor glazed curtain wall, the ribbon window band and the projecting
// top band with three dark panels; the charcoal box over the entrance with KASI and காசி in red lit letters and the two
// red lit emblem boxes beside them (their Dolby and 4K marks left out); the glass doors over a short flight of steps;
// the railing on the road with its banner boards (plain); the condensers on the roof. In February 2026 the front was
// under bamboo scaffolding for upkeep; it is drawn without it.
// GUESSED: the side and back walls and the auditorium roof.
// Sources: kasitheatre.com and Cinema Treasures (single screen, 70 mm, Atmos); Deccan Chronicle 14 Jun 2019 (the 1984-85
// founding and the 2002 sale, one side of a court case); district.in (12 Nov 2026); Google Street View Feb 2026.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, inset, mass, plant, ringEdges, warm } from './_modern';
import { face, fromLeft, steps } from './_stores';
import { Cine, poster1, railing } from './_cinema';

const H = 18.84;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1982), S = C.S, M = C.M;
  let ring = S.ring('w35126443');
  if (ring.length < 3) ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Kasi Theatre: no footprint mapped.' };

  const body = 'concrete';
  mass(M, ring, 0, H, { body, parapet: 0.7, roof: 'concrete', coping: 'stone', facade: null });
  const E = face(ring, S.dir('E')), L = E.len, U = (s: number) => fromLeft(E, s);
  const R = (s0: number, s1: number): [number, number] => { const a = U(s0), b = U(s1); return [Math.min(a, b), Math.max(a, b)]; };

  // ---------------------------------------------------------------- the front on the Inner Ring Road
  // the entrance: glass doors over a short flight of steps
  {
    const [a, b] = R(1.2, L - 1.2);
    M.wallQuad(warm('glass'), E, a, b, 0.9, 4.4, 0.06);
    for (let u = a + 1.6; u < b - 0.5; u += 1.6) M.wallBox('darkSteel', E, u - 0.05, u + 0.05, 0.9, 4.4, 0.1, 0.06);
    steps(M, E, a - 0.4, b + 0.4, 0.9, { n: 5, tread: 0.4, mat: 'granite', rail: 'steel', rails: 2 });
  }
  // the charcoal box over the entrance with the red KASI காசி letters and the two red emblem boxes
  {
    const [a, b] = R(0.0, L), y0 = 4.5, y1 = 7.6, d = 2.0;
    M.wallBox('darkSteel', E, a - 0.3, b + 0.3, y0, y1, d, 0);
    M.wallBox('black', E, a - 0.25, b + 0.25, y0 - 0.12, y0, d - 0.1, 0);
    const lamp = M.unit('box', 'lamp', false);
    for (let u = a + 1; u < b; u += 2.2) { const p = at(E, u, d * 0.6); M.put(lamp, p[0], y0 - 0.2, p[1], 0, 0.35, 0.06, 0.35); }
    const fo = d + 0.04;
    C.text(E, U(L * 0.3), y0 + 1.15, 'KASI', { h: 2.2, color: '#ff3b30', glow: 1.2, off: fo, weight: '800', font: 'Arial, "Helvetica Neue", sans-serif' });
    C.text(E, U(L * 0.3), y0 - 0.05, 'காசி', { h: 1.95, color: '#ff3b30', glow: 1.2, off: fo, weight: '800' });
    // the two emblem boxes to the right, lit red, their marks left out
    for (const [s, w] of [[L * 0.6, 1.5], [L * 0.76, 2.0]] as [number, number][]) {
      const [p, q] = R(s - w / 2, s + w / 2);
      M.wallBox('red@0.9', E, p, q, y0 + 0.6, y0 + 0.6 + w * 1.05, 0.12, fo);
    }
  }
  // the glazed curtain wall of the two floors above, set a little back in the grey frame
  {
    const [a, b] = R(1.3, L - 1.3), y0 = 7.9, y1 = 13.3;
    M.wallBox(body, E, a - 1.3, a, y0, y1, 0.25, 0);
    M.wallBox(body, E, b, b + 1.3, y0, y1, 0.25, 0);
    // the glass in cells, lit at night where the foyer and the stairs are
    const n = 6, rows = [y0, 9.9, 11.6, y1];
    for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) {
      M.wallQuad(r === 0 || M.rand() < 0.45 ? warm('darkGlass') : 'darkGlass', E, a + ((b - a) * k) / n, a + ((b - a) * (k + 1)) / n, rows[r], rows[r + 1], 0.04);
    }
    const fin = M.unit('fin', 'steel'), bar = M.unit('bar', 'steel');
    for (let k = 0; k <= n; k++) { const p = at(E, a + ((b - a) * k) / n, 0.04); M.onWall(fin, p[0], y0, p[1], E.n, 0.12, y1 - y0, 0.18); }
    const c = at(E, (a + b) / 2, 0.04);
    for (const y of [y0, 9.9, 11.6, y1 - 0.08]) M.onWall(bar, c[0], y, c[1], E.n, b - a, 0.14, 0.16);
  }
  // the ribbon window band and the projecting top band with three dark panels
  {
    const [a, b] = R(1.0, L - 1.0);
    M.wallQuad('darkGlass', E, a + 0.4, b - 0.4, 13.8, 15.1, 0.05);
    const fin = M.unit('fin', 'stone');
    for (let k = 0; k <= 8; k++) { const p = at(E, a + 0.4 + ((b - a - 0.8) * k) / 8, 0.05); M.onWall(fin, p[0], 13.8, p[1], E.n, 0.12, 1.3, 0.1); }
    { const [ta, tb] = R(0, L); M.wallBox(body, E, ta - 0.4, tb + 0.4, 15.4, H + 0.7, 0.7, 0); }
    for (let k = 0; k < 3; k++) {
      const [p, q] = R(1.2 + (k * (L - 2.4)) / 3 + 0.25, 1.2 + ((k + 1) * (L - 2.4)) / 3 - 0.25);
      M.wallQuad(k === 1 ? warm('darkGlass') : 'darkGlass', E, p, q, 16.1, 17.9, 0.74);
      M.wallBox('darkSteel', E, p - 0.08, q + 0.08, 17.9, 18.05, 0.1, 0.7);
    }
  }
  // the side walls: plain grey with a few vents and exit doors
  for (const e of ringEdges(ring, 4)) {
    if (e.i === E.i) continue;
    for (let u = 4; u < e.len - 3; u += 7) M.wallQuad('darkConcrete', e, u, u + 1.6, 11, 12.2, 0.04);
    if (e.len > 25) for (const u of [6, e.len - 8]) M.wallQuad('darkSteel', e, u, u + 1.8, 0.1, 2.4, 0.04);
  }
  // the roof: a row of condensers along the front, plant over the auditorium
  {
    const box = M.unit('box', 'steel'), fan = M.unit('cyl', 'black');
    for (let k = 0; k < 4; k++) {
      const p = at(E, U(2.5 + k * ((L - 5) / 3)), -2.6);
      M.put(box, p[0], H, p[1], -Math.atan2(E.t[1], E.t[0]), 1.6, 1.3, 1.0);
      M.put(fan, p[0], H + 1.3, p[1], 0, 0.8, 0.1, 0.8);
    }
    plant(M, inset(ring, 3.5), H, { density: 0.3, kinds: ['ahu', 'chiller', 'ahu'] });
  }

  // ---------------------------------------------------------------- the railing on the road with its banner boards
  {
    const off = 6.4, a: V2 = at(E, U(-1.5), off), b: V2 = at(E, U(L + 1.5), off), g = M.g((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    const mid: V2 = at(E, U(L * 0.72), off), mid2: V2 = at(E, U(L * 0.72 + 4.2), off);
    railing(M, a, mid, g, 1.3, { mat: 'darkSteel', bar: 0.22 });
    railing(M, mid2, b, g, 1.3, { mat: 'darkSteel', bar: 0.22 });
    M.G.box('concrete', (a[0] + b[0]) / 2, g - 0.2, (a[1] + b[1]) / 2, L + 3, 0.8, 0.3, Math.atan2(-E.t[1], E.t[0]));
    // banner boards hung on the railing (plain blue, their sponsors' words left out)
    const frontE = { ...E, a: at(E, 0, off - 0.1), b: at(E, L, off - 0.1) };
    for (const s of [1.0, 5.2]) { const [p, q] = R(s, s + 3.6); poster1(M, frontE, p, q, 0.4, 1.6, { mat: 'boxBlue@0.4', off: 0.02, depth: 0.04, fw: 0.04, plain: true }); }
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w35126443 at the measured 18.84 m (Google 2.5D). The east front on the Inner Ring Road, its '
      + 'glazed curtain wall, the charcoal entrance box with KASI and காசி in red lit letters and the railing are illustrated '
      + 'from February 2026 Street View (drawn without that month\'s scaffolding) and dated photos.',
  };
}
