// The Victoria Technical Institute (VTI), 180 (old 765) Anna Salai, next to the head office of the Indian Overseas Bank.
// The Institute was founded in 1887 for Queen Victoria's Golden Jubilee and registered as a society on 26 October 1889
// to keep South India's crafts alive; its first home was the Victoria Memorial Hall at Egmore (now the National Art
// Gallery). It bought 14 grounds on Mount Road in 1952 and had built this showroom by 1956: a plain white modern block
// of three storeys, its front on Anna Salai a band of wide blue-glazed windows either side of a central tower bay that
// rises above the parapet with the letters VTI, the ground floor set back behind square piers as a shaded shopfront.
// Over the entrance the boards read HANDICRAFTS and VICTORIA TECHNICAL INSTITUTE in Tamil and English. Still the
// Institute's handicrafts showroom in November 2026.
//
// MAPPED (OSM, read from the record at build time): the footprint w1128509239 (3 levels, a 31.8 by 29.8 m rectangle).
// MEASURED: Google 2.5D 13.1 m (the parapet line).
// ILLUSTRATED (a July 2013 photo of the front, the 1956 showroom photo on sriramv.com, a 2008 photo of the boards,
// satellite view): the window layout (two windows a floor either side of the tower bay), the tower bay's width and
// height, the piers and shopfront, the boards and their colours, the stair and tank room on the roof (a raised block in
// the satellite view), the plain side and back walls.
// GUESSED: storey heights (4.6, 3.8, 3.8 m); the Tamil wording, too small to read in the photo (the institute's line
// uses its OSM name:ta, the handicrafts line is a plain translation); whether the boards are lit at night (shown
// unlit, the showroom closes in the evening); the 2013 boards still in place.
// Sources: Wikipedia "Victoria Technical Institute"; sriramv.com 14 Jan 2015 ("The Victoria Technical Institute, a
// landmark institution"); DT Next 11 Oct 2018; Flickr photos 27 Jul 2013 (aparnarathi94) and 2008 (local expert).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, Colonial, at } from './_colonial';
import { face, fromLeft } from './_stores';
import { sign, ringEdges } from './_modern';
import { rng } from './_towers';

const Y1 = 4.6, Y2 = 8.4, H = 13.1, HT = 15.6;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Colonial(kit, lm, 1956, 0.3);
  const M = C.M, G = M.G, S = C.S;
  const rand = rng(1887);
  const ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'VTI: no footprint mapped.' };
  const win = (): MKey => (rand() < 0.12 ? 'windowLit' : 'glassBlue');

  // ---------------------------------------------------------------- the block
  const F = face(ring, C.dir(139));                 // the front on Anna Salai
  const L = F.len, U = (s: number) => fromLeft(F, s);
  // the walls, but the front's ground floor, which is set back behind the piers
  const isFront = (a: [number, number], b: [number, number]) => Math.hypot((a[0] + b[0]) / 2 - (F.a[0] + F.b[0]) / 2, (a[1] + b[1]) / 2 - (F.a[1] + F.b[1]) / 2) < 0.5;
  G.walls((a, b) => (isFront(a, b) ? null : 'white'), ring, -1.5, H - 0.9);
  M.wallQuad('white', F, 0, L, Y1, H - 0.9, 0);
  // parapet with inner face and coping, roof terrace
  {
    const inner = ring.map(([x, z]) => {
      const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cz = ring.reduce((s, p) => s + p[1], 0) / ring.length;
      const d = Math.hypot(x - cx, z - cz);
      return [x + ((cx - x) / d) * 0.35, z + ((cz - z) / d) * 0.35] as [number, number];
    });
    G.walls('white', ring, H - 0.9, H);
    const rev = inner.slice().reverse();
    G.walls('offwhite', rev, H - 0.9, H);
    G.cap('concrete', inner, H - 0.85, 1);
    for (const e of ringEdges(ring)) M.wallBox('offwhite', e, -0.1, e.len + 0.1, H, H + 0.12, 0.08, -0.4);
  }
  // floor bands round every face
  for (const e of ringEdges(ring)) {
    for (const y of [Y1, Y2]) M.wallBox('offwhite', e, 0, e.len, y - 0.18, y + 0.12, 0.12, 0);
  }

  // ---------------------------------------------------------------- the front: shaded shopfront, windows, tower bay
  const b0 = 12.6 / 31.75 * L, b1 = 18.9 / 31.75 * L;    // the tower bay, from the 2013 photo's proportions
  {
    // ground floor: set back behind square piers, glazed shopfronts lit in the evening
    M.wallBox('darkConcrete', F, 0.15, L - 0.15, -0.2, 0.0, 0.6, 0);
    const [g0, g1] = [Math.min(U(0.3), U(L - 0.3)), Math.max(U(0.3), U(L - 0.3))];
    M.wallQuad('offwhite', F, 0, L, -1.5, Y1, -2.4);
    // the recess: its soffit, its paving and the returns at both ends
    const r0 = at(F, 0, 0), r1 = at(F, L, 0), q0 = at(F, 0, -2.4), q1 = at(F, L, -2.4);
    G.quad('white', [r0[0], Y1, r0[1]], [r1[0], Y1, r1[1]], [q1[0], Y1, q1[1]], [q0[0], Y1, q0[1]], [0, -1, 0]);
    G.quad('stone', [r0[0], 0.06, r0[1]], [r1[0], 0.06, r1[1]], [q1[0], 0.06, q1[1]], [q0[0], 0.06, q0[1]], [0, 1, 0]);
    G.quad('white', [r0[0], -1.5, r0[1]], [q0[0], -1.5, q0[1]], [q0[0], Y1, q0[1]], [r0[0], Y1, r0[1]], [F.t[0], 0, F.t[1]]);
    G.quad('white', [r1[0], -1.5, r1[1]], [q1[0], -1.5, q1[1]], [q1[0], Y1, q1[1]], [r1[0], Y1, r1[1]], [-F.t[0], 0, -F.t[1]]);
    for (let k = 0; k < 6; k++) {
      const a = g0 + 0.6 + (k * (g1 - g0 - 1.2)) / 6, b = a + (g1 - g0 - 1.2) / 6 - 0.4;
      M.wallQuad(rand() < 0.5 ? 'windowLit' : 'glass', F, a, b, 0.3, Y1 - 1.0, -2.3);
      M.wallBox('darkSteel', F, a - 0.08, b + 0.08, Y1 - 1.0, Y1 - 0.85, 0.06, -2.3);
    }
    // the recess: soffit and the shop wall behind the piers (drawn as a deep dark band)
    M.wallBox('darkConcrete', F, g0, g1, Y1 - 0.75, Y1 - 0.15, 0.05, -2.4);
    for (let k = 0; k <= 6; k++) {
      const u = g0 + (k * (g1 - g0)) / 6;
      M.wallBox('white', F, u - 0.32, u + 0.32, 0, Y1, 0.64, -0.62);
    }
    // the upper floors: two wide windows a floor either side of the tower bay, framed in white
    const wins = [[2.2, 5.3], [7.9, 10.9], [19.9, 22.9], [25.8, 28.9]].map(([a, b]) => [a / 31.75 * L, b / 31.75 * L]);
    for (const [s0, s1] of wins) {
      const [a, b] = [Math.min(U(s0), U(s1)), Math.max(U(s0), U(s1))];
      for (const [y0, y1] of [[Y1 + 1.3, Y1 + 2.8], [Y2 + 1.2, Y2 + 2.6]]) {
        M.wallQuad(win(), F, a, b, y0, y1, 0.05);
        M.wallBox('white', F, a - 0.25, b + 0.25, y1, y1 + 0.25, 0.3, 0);
        M.wallBox('white', F, a - 0.25, b + 0.25, y0 - 0.3, y0, 0.36, 0);
        M.wallBox('white', F, a - 0.25, a, y0, y1, 0.3, 0);
        M.wallBox('white', F, b, b + 0.25, y0, y1, 0.3, 0);
        for (const t of [0.25, 0.5, 0.75]) M.wallBox('steel', F, a + (b - a) * t - 0.03, a + (b - a) * t + 0.03, y0, y1, 0.08, 0);
      }
    }
    // the tower bay: proud of the front, rising above the parapet, VTI at the top
    const [t0, t1] = [Math.min(U(b0), U(b1)), Math.max(U(b0), U(b1))], tc = (t0 + t1) / 2;
    M.wallBox('white', F, t0, t1, Y1, HT, 0.7, 0);
    M.wallBox('white', F, t0 - 0.1, t1 + 0.1, HT, HT + 0.2, 0.9, -0.1);
    const back = at(F, tc, -2.2);
    G.box('white', back[0], (H + HT) / 2, back[1], t1 - t0, HT - H, 4.4, Math.atan2(-F.t[1], F.t[0]));
    M.wallQuad(win(), F, tc - 1.6, tc + 1.6, Y2 + 1.2, Y2 + 2.6, 0.72);
    M.wallBox('white', F, tc - 1.8, tc + 1.8, Y2 + 2.6, Y2 + 2.85, 0.85, 0);
    const n = F.n;
    sign(M, 'VTI', { at: at(F, tc, 0.72), y: H + 0.55, n, h: 1.35, depth: 0.14, mat: 'seatBlue' });
    sign(M, 'VTI', { at: at(F, tc, 0.72), y: Y1 + 2.95, n, h: 0.55, depth: 0.08, mat: 'seatBlue' });
    sign(M, 'HANDICRAFTS', { at: at(F, tc, 0.72), y: Y1 + 1.15, n, h: 0.5, depth: 0.08, mat: 'boxRed', maxW: t1 - t0 - 0.6 });
    S.text(F, tc, Y1 + 1.8, 'கைவினைப் பொருட்கள்', { h: 0.85, color: '#b3262c', off: 0.74, maxW: t1 - t0 - 0.8 });
    // the name boards over the shopfront: Tamil above English, dark blue on white
    M.wallBox('white', F, tc - 4.6, tc + 4.6, Y1 - 0.15, Y1 + 1.0, 0.75, 0);
    S.text(F, tc, Y1 + 0.42, 'விக்டோரியா தொழில்நுட்ப நிறுவனம்', { h: 0.6, color: '#1d3f8a', off: 0.78, maxW: 8.6 });
    S.text(F, tc, Y1 - 0.1, 'VICTORIA TECHNICAL INSTITUTE', { h: 0.55, color: '#1d3f8a', off: 0.78, maxW: 8.6 });
  }

  // ---------------------------------------------------------------- the sides and the back: plain walls, windows
  for (const e of ringEdges(ring)) {
    if (e.n[0] * F.n[0] + e.n[1] * F.n[1] > 0.9) continue;
    const nw = Math.max(2, Math.round(e.len / 4.2));
    for (let k = 0; k < nw; k++) {
      const u = ((k + 0.5) * e.len) / nw;
      for (const y of [1.2, Y1 + 1.2, Y2 + 1.1]) {
        M.wallQuad(y < 2 ? 'darkGlass' : win(), e, u - 0.9, u + 0.9, y, y + 1.6, 0.04);
        M.wallBox('offwhite', e, u - 1.0, u + 1.0, y - 0.12, y, 0.12, 0);
      }
    }
  }

  // ---------------------------------------------------------------- roof: the stair and tank room, tanks
  {
    const back = face(ring, [-F.n[0], -F.n[1]]);
    const c = at(back, back.len * 0.62, -9.0);
    G.box('offwhite', c[0], H - 0.85 + 1.5, c[1], 8.0, 3.0, 7.5, Math.atan2(-F.t[1], F.t[0]));
    G.box('concrete', c[0], H + 2.2, c[1], 8.4, 0.12, 7.9, Math.atan2(-F.t[1], F.t[0]));
    for (const k of [-1, 1]) {
      const p = at(back, back.len * 0.62 + k * 1.6, -10.5);
      G.post('black', p[0], p[1], H + 2.26, H + 3.6, 0.65, 0.65, 10);
    }
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'The 1956 showroom on its OSM footprint w1128509239 at the measured 13.1 m (Google 2.5D), three storeys. The window '
      + 'bands, the tower bay with VTI, the piers of the shopfront and the HANDICRAFTS and VICTORIA TECHNICAL INSTITUTE '
      + 'boards (Tamil and English) are illustrated from a July 2013 photo and the 1956 photograph; the stair room on the '
      + 'roof is placed from the satellite view. Unlit at night but for a few windows, as the showroom shuts in the evening.',
  };
}
