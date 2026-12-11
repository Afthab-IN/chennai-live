// Albert Theatres, 13/1 Whannels Road, Egmore: the two-screen cinema (Albert and Baby Albert) started by its managing
// director S. Albert, opened on 24 October 1984 with Hindi films and later a stronghold of Rajinikanth's releases. Sealed
// for a day over unpaid taxes on 31 March 2022. In November 2026 it still stands but is nearly silent: a 16 October
// 2026 feature found its gates closed and says it runs only occasionally, and no shows were listed on 12 November.
// The brief's 1963 opening is not borne out by any source found; the theatre's own site and the 2022 reports give 1984.
//
// MAPPED: the OSM building w1108157142 ("Albert Theatres", the record's footprint). Its east face is the front on
// Whannels Road (the April 2026 Street View from 18 Whannels Road looks straight at it); the step at its north end
// is the red and white striped stair tower.
// MEASURED: Google Open Buildings 2.5D 15.62 m (368 px); OSM building:levels 3.
// ILLUSTRATED (Google Street View April 2026; visitors' photos Jun 2024 and Nov 2024; satellite imagery 2026): the
// white front with two rows of twelve framed windows over a red band; ALBERT THEATRES in red over the wide portico,
// its soffit patterned with dark red chevrons, on two grey columns with red rings; the broad granite steps under it;
// the striped north tower; the dark grey sheet roof of the auditorium and the terrace with the projection room; the
// rooftop sign ஆல்பட் (Albert in Tamil) on a lattice frame at the south-east corner; the compound wall on Whannels
// Road with white piers, red railings and the red gate, shut in April 2026. At night only the name and the portico
// are lit, as a cinema that opens now and then.
// GUESSED: the auditorium's roof pitch and the plain back walls; the positions of Albert and Baby Albert inside.
// Sources: alberttheatre.com (24 Oct 1984, S. Albert); The News Minute and Silver Screen 31 Mar 2022; OneIndia Tamil
// 1 Apr 2022; chennaionline 16 Oct 2026; district.in (12 Nov 2026); Google Street View Apr 2026.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type Modern, type V2, at, clip, inset, mass, plant, ringEdges, warm } from './_modern';
import { SERIF, face, fromLeft, steps } from './_stores';
import { Cine, compound, sheetRoof, standBoard } from './_cinema';

const H = 15.6;
const RED = 'paintMaroon';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1984), S = C.S, M = C.M;
  let ring = S.ring('w1108157142');
  if (ring.length < 3) ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Albert Theatres: no footprint mapped.' };

  const E = face(ring, S.dir('E'));
  // the model frame's x runs west here: the front block is the 12 m strip behind the east face
  const ex = (E.a[0] + E.b[0]) / 2, sgn = Math.sign(S.dir('E')[0]) || -1;
  const xCut = ex - sgn * 12;
  const keepFront = sgn < 0; // east is -x: the front block is x < xCut
  const front = clip(ring, 0, xCut, !keepFront), rest = clip(ring, 0, xCut, keepFront);
  const nz = Math.sign(S.dir('N')[1]) || 1, zt = (E.a[1] + E.b[1]) / 2 + nz * (E.len / 2 - 0.2);
  const tower = clip(front, 1, zt, nz > 0), frontMain = clip(front, 1, zt, nz < 0);
  const zn = zt - nz * 0.3;
  const terrace = clip(rest, 1, zn, nz > 0), aud = clip(rest, 1, zn, nz < 0);

  mass(M, frontMain, 0, H, { body: 'white', parapet: 0.8, roof: 'concrete', coping: RED, facade: null });
  mass(M, tower, 0, 17.6, { body: 'white', parapet: 0.4, roof: 'concrete', coping: 'white', facade: null });
  mass(M, terrace, 0, 12.8, { body: 'offwhite', parapet: 0.9, roof: 'concrete', coping: 'offwhite', facade: null });
  mass(M, aud, 0, 12.4, { body: 'offwhite', parapet: 0, noRoof: true, facade: null });
  sheetRoof(M, inset(aud, 0.1), 12.4, 2.3, { mat: 'darkConcrete', rib: 'darkSteel', gable: 'offwhite', angle: 0, ribStep: 1.8 });

  // ---------------------------------------------------------------- the front on Whannels Road
  const L = E.len, U = (s: number) => fromLeft(E, s);
  const R = (s0: number, s1: number): [number, number] => { const a = U(s0), b = U(s1); return [Math.min(a, b), Math.max(a, b)]; };
  // two rows of twelve windows in proud white frames over the red band
  {
    const n = 12, a = 0.9, w = (L - 2 * a) / n;
    for (let k = 0; k < n; k++) {
      const [u0, u1] = R(a + k * w + 0.25, a + (k + 1) * w - 0.25);
      for (const [y0, y1] of [[9.7, 11.9], [12.5, 14.5]] as [number, number][]) {
        M.wallQuad(k % 4 === 1 ? warm('darkGlass') : 'darkGlass', E, u0, u1, y0, y1, 0.06);
        M.wallBox('white', E, u0 - 0.16, u0, y0 - 0.15, y1 + 0.15, 0.4, 0.02);
        M.wallBox('white', E, u1, u1 + 0.16, y0 - 0.15, y1 + 0.15, 0.4, 0.02);
        M.wallBox('white', E, u0 - 0.16, u1 + 0.16, y1, y1 + 0.18, 0.4, 0.02);
        M.wallBox('white', E, u0 - 0.16, u1 + 0.16, y0 - 0.2, y0, 0.45, 0.02);
        M.wallBox('steel', E, (u0 + u1) / 2 - 0.03, (u0 + u1) / 2 + 0.03, y0, y1, 0.08, 0.06);
      }
    }
    const [a0, b0] = R(0.1, L - 0.1);
    M.wallBox(RED, E, a0, b0, 8.6, 9.15, 0.35, 0.02);
    M.wallBox(RED, E, a0, b0, H - 0.1, H + 0.25, 0.3, 0.02);
  }
  // the portico: steps, two columns, the chevron soffit, the fascia and the name over it
  {
    const s0 = 3.0, s1 = L - 2.6, depth = 7.6, yTop = 6.75, t = 0.8;
    const [a, b] = R(s0, s1);
    M.wallQuad(warm('glass'), E, a + 1.5, b - 1.5, 1.7, 5.4, 0.06);
    for (let u = a + 2.5; u < b - 1.5; u += 2.2) M.wallBox('darkSteel', E, u - 0.05, u + 0.05, 1.7, 5.4, 0.1, 0.06);
    // the entrance landing under the portico, then eleven granite steps down to the forecourt
    M.wallBox('granite', E, a + 0.8, b - 0.8, -1.5, 1.7, 2.6, 0);
    steps(M, E, a + 0.8, b - 0.8, 1.7, { n: 11, tread: 0.42, mat: 'granite', rail: 'steel', rails: 3, off: 2.6 - 0.42 });
    portico(M, E, a, b, yTop, t, depth);
    for (const s of [8.0, L - 7.4]) {
      const p = at(E, U(s), depth - 0.7);
      M.G.post('darkSteel', p[0], p[1], -0.3, yTop - t, 0.42, 0.42, 14);
      for (const y of [1.2, 2.8, 4.4]) M.G.post(RED, p[0], p[1], y, y + 0.18, 0.45, 0.45, 14);
    }
    // the name band over the portico: cream, ALBERT THEATRES in red
    M.wallBox('cream', E, a, b, yTop, 8.6, 0.55, 0.02);
    C.text(E, U(L / 2), yTop + 0.08, 'ALBERT THEATRES', { h: 1.85, color: '#c42532', glow: 0.75, off: 0.62, font: SERIF, maxW: (b - a) * 0.8 });
  }

  // ---------------------------------------------------------------- the striped tower, the side and back walls
  for (const e of ringEdges(tower, 2)) {
    const out = e.n[0] * S.dir('E')[0] + e.n[1] * S.dir('E')[1] > 0.6 || e.n[0] * S.dir('N')[0] + e.n[1] * S.dir('N')[1] > 0.6;
    if (!out) continue;
    M.wallQuad('red', e, 0.15, e.len - 0.15, 0.6, 16.0, 0.06);
    const bar = M.unit('bar', 'white');
    const c = at(e, e.len / 2, 0.1);
    for (let y = 1.4; y < 16; y += 1.25) M.onWall(bar, c[0], y, c[1], e.n, e.len - 0.3, 0.14, 0.1);
    M.wallQuad(warm('darkGlass'), e, 0.8, e.len - 0.8, 16.2, 17.2, 0.06);
  }
  for (const e of ringEdges(frontMain, 4)) {
    if (e.i === E.i || e.n[0] * S.dir('S')[0] + e.n[1] * S.dir('S')[1] < 0.6) continue;
    for (let u = 2; u < e.len - 1.5; u += 3) for (const y of [9.9, 12.6]) M.wallQuad('darkGlass', e, u, u + 1.4, y, y + 1.8, 0.05);
  }
  // the terrace: the projection room and stair head, plant
  {
    const b = terrace.length >= 3 ? terrace : ring;
    const cx = b.reduce((s, p) => s + p[0], 0) / b.length, cz = b.reduce((s, p) => s + p[1], 0) / b.length;
    M.G.box('offwhite', cx - sgn * 3, 12.8 + 1.8, cz, 9, 3.6, 4.5);
    for (let k = -3; k <= 3; k += 2) M.G.box('darkGlass', cx - sgn * 3 + k, 12.8 + 2.2, cz - nz * 2.3, 0.6, 0.5, 0.05);
    plant(M, inset(b, 2), 12.8, { density: 0.25, kinds: ['ahu', 'tank'] });
  }

  // ---------------------------------------------------------------- the rooftop sign ஆல்பட் at the south-east corner
  {
    const se = S.dir(135), corner = at(E, U(2.5), -2.5);
    const e = standBoard(M, corner, se, 7.2, 2.4, H + 0.8, { lift: 1.8, mat: 'white', steel: 'darkSteel', legs: 3 });
    C.text(e, e.len / 2, H + 0.8 + 1.8 + 0.15, 'ஆல்பட்', { h: 2.1, color: '#b3262c', glow: 0, off: 0.04 });
  }

  // ---------------------------------------------------------------- the compound wall on Whannels Road, the gate shut
  {
    const off = 10.2, sS = -3.5, sN = L + 9.5;
    const pS = at(E, U(sS), off), pN = at(E, U(sN), off);
    const line: V2[] = [pS, pN];
    const gate0 = 3.5 + 9.0, gate1 = gate0 + 7.6;
    compound(M, line, { plinth: 0.8, plinthMat: 'cream', pier: 3.4, pierW: 0.55, pierH: 2.2, pierMat: 'white', rail: 1.15, railMat: RED, gaps: [[gate0, gate1]] });
    // the red gate, closed, with its spiked top
    const g0 = at(E, U(sS + gate0), off), g1 = at(E, U(sS + gate1), off);
    gateLeaves(M, g0, g1);
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1108157142 at the measured 15.6 m (Google 2.5D), the front on Whannels Road as in April 2026 '
      + 'Street View. The framed windows, the ALBERT THEATRES portico with its chevron soffit, the striped tower, the rooftop '
      + 'Tamil sign and the shut gate are illustrated from that view and dated photos; the cinema stands but runs only '
      + 'now and then (October 2026), so only the name and the portico are lit at night.',
  };
}

/** The portico canopy: a slab off the wall from u0 to u1, top at y, t thick, depth out; white fascia with red bands
 * and a white soffit set with dark red chevrons (rows of flat diamonds), downlights among them. */
function portico(M: Modern, e: Edge, u0: number, u1: number, y: number, t: number, depth: number) {
  M.wallBox('white', e, u0, u1, y - t, y, depth, 0.02);
  M.wallBox(RED, e, u0 - 0.02, u1 + 0.02, y - 0.32, y - 0.2, depth + 0.04, 0.0);
  M.wallBox(RED, e, u0 - 0.02, u1 + 0.02, y - t + 0.12, y - t + 0.22, depth + 0.04, 0.0);
  // chevrons: flat dark red diamonds on the soffit in staggered rows
  const dia = M.custom('chevronDia', RED, () => {
    const g = new (M.kit.THREE.PlaneGeometry)(1, 1).rotateX(Math.PI / 2).rotateY(Math.PI / 4);
    return g.toNonIndexed();
  }, false);
  const lamp = M.unit('box', 'lamp', false);
  const rows = 4, cols = Math.max(3, Math.round((u1 - u0) / 2.2));
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const u = u0 + ((k + 0.5 + (r % 2) * 0.5) * (u1 - u0)) / (cols + 0.5), d = 0.9 + ((r + 0.5) * (depth - 1.6)) / rows;
      const p = at(e, u, d);
      M.put(dia, p[0], y - t - 0.02, p[1], -Math.atan2(e.t[1], e.t[0]), 1.5, 1, 0.9);
      if ((k + r) % 2 === 0) M.put(lamp, p[0] + e.t[0] * 0.9, y - t - 0.06, p[1] + e.t[1] * 0.9, 0, 0.3, 0.06, 0.3);
    }
  }
}

/** Two closed gate leaves between g0 and g1: red-painted bars on a frame with a row of spikes on top. */
function gateLeaves(M: Modern, g0: V2, g1: V2) {
  const L = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]), t: V2 = [(g1[0] - g0[0]) / L, (g1[1] - g0[1]) / L];
  const yaw = Math.atan2(-t[1], t[0]), y0 = M.g((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2);
  const box = M.unit('box', RED), spike = M.unit('box', 'gold', false);
  const c: V2 = [(g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2];
  for (const y of [0.15, 1.0, 1.85]) M.put(box, c[0], y0 + y, c[1], yaw, L - 0.2, 0.1, 0.08);
  M.G.box('red', c[0], y0 + 1.05, c[1], L - 0.3, 1.5, 0.04, yaw);
  for (let s = 0.15; s < L - 0.1; s += 0.3) {
    const p: V2 = [g0[0] + t[0] * s, g0[1] + t[1] * s];
    M.put(box, p[0], y0 + 0.1, p[1], yaw, 0.05, 1.9, 0.05);
    M.put(spike, p[0], y0 + 2.0, p[1], yaw, 0.06, 0.22, 0.06);
  }
}
