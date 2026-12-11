// RmKV Wedding Silks, 125 to 127 North Usman Road, T. Nagar: a long narrow silk store between The Legend Saravana
// Stores and Lalithaa Jewellery, its short end on Usman Road a windowless white screen with a grey lattice pattern.
//
// MAPPED: OSM way w1127413861 (49 x 12 m). The east face on North Usman Road is found by the compass; the long north
// wall rises above the two-storey Jeyachandran Textiles building (a tile building) at its east end.
// MEASURED: OSM 6 levels (19.2 m estimated); Google Open Buildings 2.5D 17.5 m (80th percentile). The main roof is at
// 17.5 m and the front screen parapet stands above it to 19.6 m, as in the photographs.
// ILLUSTRATED (Google Street View, April 2026): the front clad in white panels with a grey Moroccan trellis (drawn as
// interlocking diamond rings) and a plain light-grey pier at the north corner; the tall portrait billboard in a thin
// silver frame on the upper half (its saree model drawn as a plain panel); the raised, recessed porch with two flights
// of steps and brass handrails; the white band over the entrance with maroon "RmKV Silks Private Limited"; the two
// angled boxes beside the entrance (yellow with "RmKV" and Tamil "ஆர்எம்கேவி" over red bands with "Wedding Silks" and
// "ஆடையகம்"); the angled yellow and red box on the roof's north-east corner; the weathered off-white plaster side walls
// with small windows; the solar panels on the roof (satellite); the maroon slatted enclosure on the pavement.
// GUESSED: the Tamil lines on the left box were unreadable in the photographs, so they follow OSM's Tamil name
// ("ஆர்எம்கேவி ஆடையகம்"); the floor count behind the windowless front.
// Sources: Google Street View (Apr 2026, Jan 2025); OSM tags (name:ta); Esri satellite view for the roof.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, inset, mass, ringEdges, solar, uplights, warm } from './_modern';
import { SCRIPT, Shop, face, fromLeft, ledRun, ledUp, poster, steps, trellis } from './_stores';

const ROOF = 17.5, SCREEN = 19.6, PORCH = 1.6;
const YELLOW = 'paintYellow@1.3', RED = 'red@1.2';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1861), M = S.M;
  const ring = S.ring('w1127413861');
  if (ring.length < 3) return { group, notes: 'RmKV footprint (w1127413861) is not mapped.' };
  const E = S.dir('E'), N = S.dir('N');
  const front = face(ring, E), north = face(ring, N);
  const L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the body: off-white plaster, a few windows
  mass(M, ring, 0, ROOF, { body: 'offwhite', parapet: 1.0, roof: 'concrete', coping: 'white', facade: null });
  for (const e of ringEdges(ring, 3)) {
    if (e === front) continue;
    const long = e.len > 20;
    for (let f = 0; f < 5; f++) {
      const y = 4.6 + f * 2.6;
      for (let u = 3; u < e.len - 3; u += long ? 7.5 : 4) {
        if (e === north && u > e.len * 0.45 && y < 7.4) continue;
        M.wallQuad(M.rand() < 0.4 ? warm('darkGlass') : 'darkGlass', e, u, u + 1.2, y + 0.9, y + 2.1, 0.06);
      }
    }
    if (e !== north) M.wallQuad('stone', e, 0, e.len, 0, 0.6, 0.04);
  }

  // ---------------------------------------------------------------- the front screen on Usman Road
  // the screen stands proud of the front and rises above the roof; a plain light-grey pier at its north (right) end
  const pierW = 1.3;
  const sPier0 = L - pierW;
  const uL = Math.min(U(0), U(sPier0)), uR = Math.max(U(0), U(sPier0));
  M.wallBox('white@0.3', front, uL, uR, 6.4, SCREEN, 0.4, 0.0);
  {
    const a = Math.min(U(sPier0), U(L)), b = Math.max(U(sPier0), U(L));
    M.wallBox('cladding@0.35', front, a, b, 0, SCREEN + 0.2, 0.55, 0.0);
  }
  trellis(M, front, uL + 0.1, uR - 0.1, 6.5, SCREEN - 0.1, { mat: 'stone', size: 1.15, off: 0.43 });
  // the screen's back and top above the roof
  M.wallBox('white', front, uL, Math.max(U(0), U(L)), ROOF + 1.0, SCREEN, 1.2, -1.2);
  // the tall portrait billboard in a thin silver frame on the upper half (its model drawn plain)
  const mid = U((L - pierW) / 2);
  poster(M, front, mid, 8.6, (L - pierW) * 0.62, 9.6, { frame: 'steel', mat: 'pinkWash@1.05', off: 0.42, depth: 0.15 });

  // the raised, recessed porch: the ground storey set back 2 m behind the screen line, two flights of steps
  M.wallBox('stone', front, uL, uR, 4.6, 6.5, 0.45, 0.0);
  M.wallQuad(warm('glass'), front, uL + 0.6, uR - 0.6, PORCH, 4.5, -1.9);
  M.wallBox('cladding', front, uL, uL + 0.6, 0, 4.6, 0.4, -2.0);
  M.wallBox('darkGranite', front, uL + 0.6, uR - 0.2, -1.5, PORCH, 1.8, -2.0);
  const half = (uR - uL) / 2;
  steps(M, front, uL + 0.3, uL + half - 0.15, PORCH, { n: 9, tread: 0.3, rail: 'bronze', rails: 2, off: -0.2 });
  steps(M, front, uL + half + 0.15, uR - 0.3, PORCH, { n: 9, tread: 0.3, rail: 'bronze', rails: 2, off: -0.2 });
  // the white band over the entrance
  S.board(front, mid, 5.0, (L - pierW) * 0.68, 1.15, { mat: 'white@1.2', depth: 0.2, off: 0.45,
    lines: [{ text: 'RmKV Silks Private Limited', h: 1.15, color: '#6e1e45', glow: 1.2 }] });

  // the angled boxes beside the entrance: English to the north (right), Tamil to the south (left)
  for (const side of [1, -1]) {
    const s = side > 0 ? L - pierW - 1.6 : 1.6;
    const c = at(front, U(s), 2.6);
    // each box turns about 35 degrees from the front towards its own end of the road
    const k = side > 0 ? 0.7 : -0.7, v: [number, number] = [front.n[0] + N[0] * k, front.n[1] + N[1] * k], lv = Math.hypot(v[0], v[1]);
    const n: [number, number] = [v[0] / lv, v[1] / lv];
    const top = side > 0 ? 'RmKV' : 'ஆர்எம்கேவி', bottom = side > 0 ? 'Wedding Silks' : 'ஆடையகம்';
    S.signBox(c, n, 4.7, 2.8, [
      { h: 1.6, mat: YELLOW, lines: [{ text: top, h: 1.5, color: side > 0 ? '#6b1d50' : '#c8102e', glow: 1.3, font: side > 0 ? SCRIPT : undefined }] },
      { h: 0.85, mat: RED, lines: [{ text: bottom, h: 0.8, color: '#ffffff', glow: 1.6 }] },
    ], { depth: 0.45 });
    M.G.post('darkSteel', c[0], c[1], -0.3, 2.3, 0.08, 0.08, 6);
  }

  // ---------------------------------------------------------------- the angled box on the roof's north-east corner
  {
    const sN = L - 2.0, c0 = at(front, U(sN), -2.2);
    const n = [(front.n[0] + N[0]) / Math.SQRT2, (front.n[1] + N[1]) / Math.SQRT2] as [number, number];
    S.signBox(c0, n, SCREEN + 3.6, 5.2, [
      { h: 2.3, mat: YELLOW, lines: [{ text: 'RmKV', h: 2.2, color: '#6b1d50', glow: 1.3, font: SCRIPT }] },
      { h: 1.2, mat: RED, lines: [{ text: 'Wedding Silks', h: 1.1, color: '#ffffff', glow: 1.6 }] },
    ], { depth: 0.6 });
    for (const k of [-1.8, 1.8]) {
      const p: [number, number] = [c0[0] - n[1] * k, c0[1] + n[0] * k];
      M.G.post('darkSteel', p[0], p[1], ROOF, SCREEN + 0.1, 0.1, 0.1, 6);
    }
  }

  // ---------------------------------------------------------------- the roof: solar panels, water tanks
  solar(M, inset(ring, 2.5), ROOF + 0.05, { tilt: 0.2, margin: 1.5, share: 0.85 });

  // the maroon slatted enclosure on the pavement south of the steps
  {
    const c = at(front, U(-1.6), 3.6);
    M.G.box('paintMaroon', c[0], 1.05, c[1], 1.8, 2.3, 1.4, -Math.atan2(front.t[1], front.t[0]));
  }
  // night: LED lines along the screen's top and edges and under the band, uplights washing the trellis screen
  ledRun(M, front, uL, uR, SCREEN + 0.05, 'white@1.6', 0.45, 0.14);
  ledRun(M, front, uL, uR, 6.45, 'white@1.6', 0.45, 0.12);
  ledRun(M, front, uL, uR, 4.55, 'paintYellow@1.4', 0.5, 0.12);
  for (const u of [uL + 0.08, uR - 0.08]) ledUp(M, front, u, 6.4, SCREEN, 'white@1.6', 0.45, 0.12);
  uplights(M, front, uL + 0.5, uR - 0.5, 6.5, 1.5);

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1127413861; roof at 17.5 m from Google 2.5D with the front screen to 19.6 m. The trellis screen, '
      + 'billboard (plain), porch, steps and the yellow and red boxes are illustrated from April 2026 Street View; the Tamil '
      + 'lines on the left box follow OSM\'s Tamil name.',
  };
}
