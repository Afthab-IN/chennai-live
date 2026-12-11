// Kumaran Silks, 12 Nageswaran Rao Road, T. Nagar: the silk house facing Panagal Park, its symmetrical cream
// neo-classical front of five bays with gold trees of life, gold louvres and a round gold clock, under grey hipped
// roofs.
//
// MAPPED: OSM way w1127416922 (67 x 29 m, OSM's Tamil name "குமரன் பட்டு கடை"): the 20.5 m north front on
// Nageswaran Rao Road (the road round Panagal Park), a narrower part set 14.5 m back at its east end, and the long
// west side facing Pothys. Faces are found by the compass.
// MEASURED: OSM 5 levels (16.1 m estimated); Google Open Buildings 2.5D only 11.2 m (80th percentile over the whole
// 67 m footprint). The photographs show five storeys and roofs on the front, so the front block (15 m deep) has its
// eaves at 18.9 m and roof ridges to 20.9 m, and the long rear part stays at the measured 11.2 m.
// ILLUSTRATED (photographs of June 2023 and December 2025, Street View February 2022; no visible change between
// them): the cream front of five bays between pilasters; the dark recessed shopfront with the white box sign
// "குமரன் சில்க்ஸ்" in gold over the central door, the steps and brass rail; the ornate cornices; the first-floor
// display windows (lit; their mannequins not modelled) with "KUMARAN SILKS" in large brass letters across the
// centre; the double-height second and third floors with gold trees of life in the outer bays, gold louvres in the
// inner bays and the white filigree centre panel with its round gold clock; the fourth floor's three and three
// windows; the grey hipped roofs over the outer bays and the centre.
// GUESSED: the height split between the front block and the rear; the tree reliefs are simplified to a trunk and a
// crown of gold leaves.
// Sources: Google Maps photographs (Jun 2023, Dec 2025); Google Street View (Feb 2022); OSM tags.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, inset, mass, plant, ringEdges, warm } from './_modern';
import { Shop, face, fromLeft, hipRoof, ledRun, ledUp, slice, steps, trellis } from './_stores';

const G1 = 4.4, F1 = 5.2, F2 = 9.0, F4 = 16.0, EAVE = 18.9;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1922), M = S.M;
  const ring = S.ring('w1127416922');
  if (ring.length < 3) return { group, notes: 'Kumaran Silks footprint (w1127416922) is not mapped.' };
  const N = S.dir('N');
  const front = face(ring, N), L = front.len, U = (s: number) => fromLeft(front, s);
  const fb = slice(ring, front, -0.5, 15), rear = slice(ring, front, 15, 300);

  // ---------------------------------------------------------------- the blocks
  if (rear.length) {
    mass(M, rear, 0, 11.2, { body: 'offwhite', parapet: 0.9, roof: 'concrete', coping: 'white', facade: null });
    plant(M, inset(rear, 2.5), 11.2, { density: 0.25, kinds: ['ahu', 'tank'] });
    for (const e of ringEdges(rear, 6)) for (let y = 4.4; y < 10; y += 3.4) for (let u = 3; u < e.len - 3; u += 6) M.wallQuad(warm('darkGlass'), e, u, u + 1.4, y, y + 1.4, 0.04);
  }
  mass(M, fb.length ? fb : ring, 0, EAVE, { body: 'cream', parapet: 0.0, roof: 'concrete', coping: 'cream', facade: null });

  // ---------------------------------------------------------------- the five-bay front
  const nb = 5, bw = L / nb, pil = 0.55;
  const bayU = (k: number): [number, number] => { const a = U(k * bw + pil / 2), b = U((k + 1) * bw - pil / 2); return [Math.min(a, b), Math.max(a, b)]; };
  // pilasters and cornices
  for (let k = 0; k <= nb; k++) { const u = U(Math.min(L - 0.3, Math.max(0.3, k * bw))); M.wallBox('white', front, u - pil / 2, u + pil / 2, G1, EAVE, 0.3, 0); }
  for (const [y, h, d] of [[G1, F1 - G1, 0.7], [8.4, 0.6, 0.55], [15.4, 0.6, 0.55], [EAVE - 0.5, 0.75, 0.9]] as [number, number, number][]) {
    M.wallBox('white', front, -0.2, L + 0.2, y, y + h, d, 0);
    M.wallBox('offwhite', front, -0.2, L + 0.2, y + h * 0.35, y + h * 0.65, d + 0.08, 0);
  }
  // the ground floor: the dark recessed shopfront, the central door with its sign, steps and a brass rail
  // (the upper floors stand 0.9 m proud of the shopfront on cream piers, so the ground floor reads as recessed)
  M.wallQuad('black', front, 0.0, L, 0.6, G1, 0.02);
  M.wallQuad(warm('darkGlass'), front, 0.4, L - 0.4, 0.9, G1 - 0.3, 0.04);
  M.wallBox('darkSteel', front, 0, L, 0, 0.6, 0.12, 0.02);
  for (let k = 0; k <= nb; k++) { const u = U(Math.min(L - 0.35, Math.max(0.35, k * bw))); M.wallBox('cream', front, u - 0.35, u + 0.35, 0, G1, 0.9, 0); }
  {
    const [a, b] = bayU(2), u = (a + b) / 2;
    S.board(front, u, 3.0, b - a - 0.4, 1.2, { mat: 'white@1.25', depth: 0.25, off: 0.55, led: 'lamp', lines: [{ text: 'குமரன் சில்க்ஸ்', h: 1.1, color: '#c9982e', glow: 1.6 }] });
    M.wallQuad(warm('glass'), front, a + 0.6, b - 0.6, 0.6, 2.9, 0.06);
    steps(M, front, 0.5, L - 0.5, 0.6, { n: 3, tread: 0.4, mat: 'granite', rail: 'bronze', rails: 3, off: 0.0 });
  }
  // the first floor: lit display windows and the brass letters across the centre
  for (let k = 0; k < nb; k++) {
    const [a, b] = bayU(k);
    M.wallQuad(warm('glass'), front, a + 0.15, b - 0.15, F1 + 0.3, 8.3, 0.06);
    M.wallBox('white', front, a, b, F1, F1 + 0.3, 0.2, 0.0);
  }
  M.wallBox('white', front, U(bw * 0.9), U(bw * 4.1), F1 + 0.25, F1 + 1.25, 0.25, 0.02);
  S.text(front, U(L / 2), F1 + 0.2, 'KUMARAN SILKS', { h: 1.9, color: '#cdb27a', glow: 1.8, maxW: bw * 3.3, off: 0.35 });
  // the double-height second and third floors
  for (const k of [0, 4]) tree(M, front, bayU(k), F2, 15.4);
  for (const k of [1, 3]) {
    const [a, b] = bayU(k);
    M.wallBox('gold@0.8', front, a + 0.1, b - 0.1, F2 + 0.1, F2 + 1.6, 0.12, 0.05);
    const bar = M.unit('bar', 'gold@0.75'), c = at(front, (a + b) / 2, 0.05);
    for (let y = F2 + 1.9; y < 15.2; y += 0.32) M.onWall(bar, c[0], y, c[1], front.n, b - a - 0.3, 0.12, 0.2);
  }
  {
    const [a, b] = bayU(2);
    M.wallQuad('white@0.45', front, a, b, F2, 15.4, 0.06);
    trellis(M, front, a + 0.2, b - 0.2, F2 + 0.2, 15.2, { mat: 'offwhite', size: 0.8, off: 0.1 });
    clock(M, front, (a + b) / 2, 13.2, 1.25);
  }
  // the fourth floor: three and three windows, a plain centre
  for (const [s0, s1] of [[0.6, bw * 2 - 0.3], [bw * 3 + 0.3, L - 0.6]]) {
    for (let j = 0; j < 3; j++) {
      const s = s0 + ((s1 - s0) * (j + 0.5)) / 3, u = U(s);
      M.wallQuad(warm('glass'), front, u - 0.8, u + 0.8, F4 + 0.5, F4 + 2.1, 0.06);
      M.wallBox('white', front, u - 0.95, u + 0.95, F4 + 0.35, F4 + 0.5, 0.15, 0.03);
    }
  }
  // the grey hipped roofs: the outer bays and the higher centre
  {
    const back: V2 = [-front.n[0], -front.n[1]], tt: V2 = [front.t[0], front.t[1]];
    const roofAt = (s0: number, s1: number, d: number, rise: number, y: number) => {
      const p = at(front, U((s0 + s1) / 2), -d / 2 + 0.3);
      hipRoof(M, p, tt, Math.abs(s1 - s0), d, y, rise, 'darkSteel');
      void back;
    };
    roofAt(0, bw * 2, 8, 1.8, EAVE + 0.25);
    roofAt(bw * 3, L, 8, 1.8, EAVE + 0.25);
    roofAt(bw * 1.6, bw * 3.4, 9.5, 2.3, EAVE + 0.45);
  }
  ledRun(M, front, 0, L, EAVE + 0.3, 'lamp', 0.95, 0.12);
  // night: warm-white festive string lights hanging down the front (December 2025 photograph) and warm LED lines
  // along the cornices; the front washed softly by uplights at the first-floor cornice
  for (let k = 0; k <= 26; k++) ledUp(M, front, 0.3 + ((L - 0.6) * k) / 26, F1 + 1.4, EAVE - 0.55, 'lamp', 0.98, 0.06);
  for (const y of [G1 + 0.05, 8.45, 15.45]) ledRun(M, front, -0.2, L + 0.2, y, 'lamp', 0.75, 0.12);
  M.wallQuad('cream@0.32', front, 0, L, G1, EAVE, 0.04);

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1127416922; the front block to 18.9 m eaves (five storeys in the photographs) and the long rear at '
      + 'the Google 2.5D 11.2 m. The five-bay cream front, its gold reliefs, clock, signs and grey roofs are illustrated from '
      + 'June 2023 and December 2025 photographs.',
  };
}

/** A gold tree of life in a bay: a cream panel, a trunk and a crown of gold leaves. */
function tree(M: Shop['M'], e: Parameters<typeof at>[0], [a, b]: [number, number], y0: number, y1: number) {
  M.wallQuad('cream@0.3', e, a, b, y0, y1, 0.05);
  const uc = (a + b) / 2, w = b - a, H = y1 - y0;
  M.wallBox('gold@0.9', e, uc - 0.18, uc + 0.18, y0 + 0.3, y0 + H * 0.55, 0.14, 0.06);
  const leaf = M.unit('proud', 'gold@1.0');
  for (let k = 0; k < 26; k++) {
    const t = (k / 26) * Math.PI * 2, rr = 0.25 + ((k * 7) % 10) / 10 * 0.75;
    const u = uc + Math.cos(t) * rr * w * 0.42, y = y0 + H * 0.62 + Math.sin(t) * rr * H * 0.3;
    const p = at(e, u, 0.06);
    M.onWall(leaf, p[0], y, p[1], e.n, 0.42, 0.42, 0.12);
  }
}

/** The round gold clock: a gold ring, a white face, two hands. */
function clock(M: Shop['M'], e: Parameters<typeof at>[0], u: number, y: number, r: number) {
  const n = 18, P = (a: number, rr: number, off: number): [number, number, number] => { const p = at(e, u + Math.cos(a) * rr, off); return [p[0], y + Math.sin(a) * rr, p[1]]; };
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, b = ((k + 1) / n) * Math.PI * 2;
    M.G.quad('gold@1.3', P(a, r * 0.78, 0.3), P(b, r * 0.78, 0.3), P(b, r, 0.3), P(a, r, 0.3), [e.n[0], 0, e.n[1]]);
    M.G.triF('clockFace', P(0, 0, 0.28), P(a, r * 0.8, 0.28), P(b, r * 0.8, 0.28), [e.n[0], 0, e.n[1]]);
  }
  M.G.beam('black', P(0, 0, 0.33), P(Math.PI * 0.55, r * 0.5, 0.33), 0.08, 0.04);
  M.G.beam('black', P(0, 0, 0.33), P(Math.PI * 0.1, r * 0.68, 0.33), 0.06, 0.04);
}
