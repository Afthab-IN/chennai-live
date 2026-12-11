// SRM Tech Park, on the SRM Institute of Science and Technology campus at Kattankulathur (Potheri), by GST Road: the
// university's fifteen-storey teaching and research tower (G+15, about 34,000 m2), completed about 2010, the tallest
// building on the campus. Its south face is the campus's best-known sight: a bright yellow centre with a great grid of
// blue glass carrying "SRM Tech Park" in white, a glazed entrance under a red canopy at the head of a wide flight of steps,
// flanked by white sections striped in dark blue, pink-red pilasters and blue glass ends.
//
// MAPPED (read from the record at build time): the building w188582618 (suppression "self": only this building is the
// model's; Tech Park 2 w676318049 and Vendhar Square w1447067897 stay with the tiles), its entrance recess on the south
// face, and the steps w188582613 ("TP Stairs") that set where the stair flight and the entrance stand.
// HEIGHT: Google 2.5D (2023) reads 79.8 m over the tower (73 to 83 m across its roof). Emporis's 56.4 m was only an
// estimate (15 storeys at 3.8 m); the photographs show tall storeys over a raised plinth and a deep roof canopy, so the
// measured height is kept: a 3 m plinth, a 6.5 m entrance storey, fifteen floors of 4.2 m and the roof canopy.
// FROM PHOTOGRAPHS (Wikimedia Commons "Tech Park.jpg", 19 May 2015; "SRM Tech Park Chennai.jpg", 11 August 2026): the
// colours and layout of the south face as above; the sign in white serif letters ("SRM" over "Tech Park" in italics) on
// the blue glass; dark glass and punched windows on the side faces; a thin flat roof canopy oversailing the top; the
// "#SRM" letters in dark serif type on the steps (2026).
// ILLUSTRATED: the side and rear faces (banded blue glass in white, as the photographs show at the corners), the exact
// stripe count and window grid, rooftop plant.
// Sources: Wikimedia Commons (both photographs above); webstor.srmist.edu.in "KTR campus building area details" (G+15,
// about 34,018 m2); Emporis (15 floors, completed 2010); OSM; Google Open Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type Edge, type MKey, type V2, at, centreOf, ringEdges, seat, warm } from './_campus';
import { aviationRoof, plant } from './_modern';
import { bandFace } from './_southit';

const ID = { MAIN: 'w188582618', STEPS: 'w188582613' };
const PLINTH = 3.0, ENTRY = 6.5, FL = 4.2, FLOORS = 15;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2010);
  const M = C.M;
  const f = kit.feature(lm, ID.MAIN);
  const ring = f?.ring && f.ring.length >= 3 ? f.ring : kit.ringLocal(lm);
  const notes: string[] = [];
  const st = seat(M, ring), g = st.y, base = st.lo - 1.5;
  const h = f?.bh ?? 79.8;
  const y1 = g + PLINTH, roof = Math.min(g + h - 2.5, y1 + ENTRY + FLOORS * FL);
  const c = centreOf(ring);
  // the south face: the edge nearest the mapped steps is its recessed middle (default: the longest edge facing -z)
  const stepsF = kit.feature(lm, ID.STEPS);
  const sl = stepsF?.line && stepsF.line.length >= 2 ? stepsF.line : null;
  const sm: V2 = sl ? [(sl[0][0] + sl[sl.length - 1][0]) / 2, (sl[0][1] + sl[sl.length - 1][1]) / 2] : [c[0], c[1] - 40];
  const segD = (e: Edge) => {
    const t = Math.max(0, Math.min(e.len, (sm[0] - e.a[0]) * e.t[0] + (sm[1] - e.a[1]) * e.t[1]));
    const q = at(e, t);
    const facingSteps = e.n[0] * (sm[0] - q[0]) + e.n[1] * (sm[1] - q[1]) > 0;
    return Math.hypot(sm[0] - q[0], sm[1] - q[1]) + (facingSteps ? 0 : 50);
  };
  const mid = ringEdges(ring, 8).sort((a, b) => segD(a) - segD(b))[0];
  const dir: V2 = mid ? mid.n : [0, -1];
  const front = (e: Edge) => e.n[0] * dir[0] + e.n[1] * dir[1] > 0.9;
  const fronts = ringEdges(ring, 4).filter(front);

  // ---------------------------------------------------------------- the plinth and the body
  M.G.walls('granite', ring, base, y1);
  M.G.walls('white', ring, y1, roof);
  M.G.cap('concrete', ring, roof, 1);

  // ---------------------------------------------------------------- the faces
  const blueBand = { floor: FL, spandrel: 'white' as MKey, glass: 'seatBlue' as MKey, band: 1.0, share: 0.4, rail: null, proud: 0.12 };
  for (const e of ringEdges(ring, 1.5)) {
    if (front(e)) continue;
    // side and rear faces: the entrance storey in dark glass, then banded blue glass in white
    M.wallQuad(warm('darkGlass'), e, 0.5, e.len - 0.5, y1 + 0.4, y1 + ENTRY - 0.6, 0.05);
    bandFace(C, e, y1 + ENTRY, roof - 0.4, blueBand);
  }
  for (const e of fronts) southFace(C, e, y1, roof, !!mid && e.i === mid.i);

  // ---------------------------------------------------------------- the roof canopy, plant, lights
  const cv = ring.map(([x, z]) => [c[0] + (x - c[0]) * 1.045, c[1] + (z - c[1]) * 1.045] as V2);
  M.G.walls('white@0.3', cv, roof + 3.6, roof + 4.4);
  M.G.cap('white', cv, roof + 4.4, 1);
  M.G.cap('darkSteel', cv, roof + 3.6, -1);
  const post = M.unit('box', 'white');
  for (const e of ringEdges(ring, 6)) for (let u = 3; u < e.len - 1; u += 9) { const p = at(e, u, -0.6); M.put(post, p[0], roof, p[1], 0, 0.5, 3.6, 0.5); }
  plant(M, ring.map(([x, z]) => [c[0] + (x - c[0]) * 0.7, c[1] + (z - c[1]) * 0.7] as V2), roof, { density: 0.35 });
  aviationRoof(M, cv, roof + 4.4);

  // ---------------------------------------------------------------- the stair flight and the #SRM letters
  if (mid) {
    const n: V2 = mid.n, t: V2 = mid.t, yaw = -Math.atan2(t[1], t[0]);
    const m0 = at(mid, mid.len / 2, 0);
    const steps = 10, run = 0.9;
    for (let k = 0; k < steps; k++) {
      const p: V2 = [m0[0] + n[0] * (run * (k + 0.5)), m0[1] + n[1] * (run * (k + 0.5))];
      const top = y1 - (PLINTH / steps) * k;
      M.G.box('granite', p[0], (top + g - 0.5) / 2, p[1], Math.min(mid.len - 2, 30), top - g + 0.5, run, yaw);
    }
    const foot: V2 = [m0[0] + n[0] * (run * steps + 3), m0[1] + n[1] * (run * steps + 3)];
    const sign = kit.textPanel('#SRM', { height: 2.4, color: '#1d1f22', font: 'Georgia, "Times New Roman", serif', pad: 0.05 });
    sign.position.set(foot[0], g + 1.6, foot[1]);
    sign.rotation.y = Math.atan2(n[0], n[1]);
    group.add(sign);
    M.G.box('white', foot[0] - n[0] * 0.4, g + 0.2, foot[1] - n[1] * 0.4, 9, 0.6, 1.2, yaw);
  } else notes.push('No south face found.');

  C.build(group);
  // the sign on the blue glass: "SRM" over "Tech Park" in white serif letters, lit at night
  if (mid) {
    const n: V2 = mid.n;
    const p = at(mid, mid.len / 2, 1.45);
    const y = y1 + ENTRY + FL * 9.3;
    const a = kit.textPanel('SRM', { height: 2.6, color: '#ffffff', font: 'Georgia, "Times New Roman", serif', glow: 0.9, pad: 0.05 });
    a.position.set(p[0], y + 2.6, p[1]);
    a.rotation.y = Math.atan2(n[0], n[1]);
    const b = kit.textPanel('Tech Park', { height: 2.2, color: '#ffffff', font: 'italic Georgia, "Times New Roman", serif', glow: 0.9, pad: 0.05 });
    b.position.set(p[0], y, p[1]);
    b.rotation.y = Math.atan2(n[0], n[1]);
    group.add(a, b);
  }
  notes.unshift('SRM Tech Park: the fifteen-storey tower on its OSM footprint at its 2.5D height (79.8 m) on a granite plinth, the south face in its yellow, white, pink and blue bands with the great blue glass grid, the SRM Tech Park sign in white serif letters, the glazed entrance under its red canopy, the stair flight with the #SRM letters, banded blue glass on the other faces and the oversailing roof canopy. Side and rear faces, window counts and plant are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * One edge of the south face. The recessed middle (mid) carries the yellow centre: punched blue windows in yellow, the
 * great blue glass grid over the upper floors, the glazed entrance under the red canopy. The wings carry the white
 * sections striped in dark blue, a pink-red pilaster and blue glass at the outer end.
 */
function southFace(C: Campus, e: Edge, y1: number, roof: number, mid: boolean) {
  const M = C.M;
  const yE = y1 + ENTRY;
  if (mid) {
    const L = e.len, cw = Math.min(L - 4, 24), u0 = (L - cw) / 2, u1 = u0 + cw;
    // white returns either side of the yellow centre, striped
    stripes(C, e, 0, u0, yE, roof);
    stripes(C, e, u1, L, yE, roof);
    // the yellow centre, standing 1.2 m proud, floodlit at night
    M.wallBox('paintYellow@0.35', e, u0, u1, y1, roof + 1.2, 1.2);
    // punched blue windows in the yellow side strips, two per floor
    const win = M.unit('proud', 'seatBlue'), winL = M.unit('proud', warm('seatBlue'));
    for (let y = yE + 1.0; y < roof - 2; y += FL) for (const du of [1.6, 4.2, cw - 4.2, cw - 1.6]) {
      const p = at(e, u0 + du, 1.22);
      M.onWall(M.rand() < 0.35 ? winL : win, p[0], y, p[1], e.n, 1.6, 1.7, 0.06);
    }
    // the great blue grid: three bays by eight floors, from floor 6 to the top, in a yellow frame
    const g0 = yE + FL * 5, g1 = roof - 1.5, gu0 = u0 + 6.5, gu1 = u1 - 6.5;
    M.wallQuad('seatBlue', e, gu0, gu1, g0, g1, 1.24);
    const bar = M.unit('box', 'paintYellow@0.35');
    for (let k = 0; k <= 3; k++) { const p = at(e, gu0 + ((gu1 - gu0) * k) / 3, 1.3); M.put(bar, p[0], g0, p[1], -Math.atan2(e.t[1], e.t[0]), 0.7, g1 - g0, 0.25); }
    for (let y = g0; y <= g1 + 0.01; y += (g1 - g0) / 4) {
      const p = at(e, (gu0 + gu1) / 2, 1.3);
      M.put(bar, p[0], y - 0.35, p[1], -Math.atan2(e.t[1], e.t[0]), gu1 - gu0, 0.7, 0.25);
    }
    // a row of punched windows over the entrance, the glazed entrance and its red canopy
    for (let k = 0; k < 6; k++) { const p = at(e, u0 + 3.2 + (k * (cw - 6.4)) / 5, 1.22); M.onWall(win, p[0], yE + FL * 3 + 1.0, p[1], e.n, 1.5, 1.5, 0.06); }
    M.wallQuad(warm('glass'), e, u0 + 5, u1 - 5, y1 + 0.2, yE + FL * 1.6, 1.25);
    const cn = at(e, L / 2, 1.2 + 2.2);
    M.G.box('red', cn[0], yE + FL * 1.6 + 0.4, cn[1], cw - 8, 0.8, 4.4, -Math.atan2(e.t[1], e.t[0]));
    return;
  }
  // a wing face: white striped section, the pink-red pilaster near the outer end, blue glass at the very end
  const L = e.len;
  if (L < 12) { stripes(C, e, 0, L, yE, roof); return; }
  const glassW = Math.min(8, L * 0.3), pink = 3.2;
  stripes(C, e, 0, L - glassW - pink, yE, roof);
  M.wallBox('paintPink@0.25', e, L - glassW - pink, L - glassW, y1, roof + 0.6, 0.5);
  const win = M.unit('proud', 'seatBlue');
  for (let y = yE + 1.0; y < roof - 2; y += FL) { const p = at(e, L - glassW - pink / 2, 0.52); M.onWall(win, p[0], y, p[1], e.n, 1.3, 1.6, 0.05); }
  bandFace(C, { ...e, a: at(e, L - glassW), len: glassW }, yE, roof - 0.4, { floor: FL, spandrel: 'seatBlue', glass: 'seatBlue', band: 0.3, share: 0.45, rail: null, proud: 0.05 });
  M.wallQuad(warm('darkGlass'), e, 0.5, L - 0.5, y1 + 0.4, yE - 0.6, 0.05);
}

/** The white sections striped in dark blue: one dark blue strip per floor, falling slightly towards the centre. */
function stripes(C: Campus, e: Edge, u0: number, u1: number, y0: number, y1: number) {
  const M = C.M;
  if (u1 - u0 < 1) return;
  for (let y = y0 + 1.2; y < y1 - 1.2; y += FL) {
    const lit = M.rand() < 0.38;
    const p = at(e, u0 + 0.6, 0.06), q = at(e, u1 - 0.6, 0.06);
    const k = 0.9, mat = lit ? warm('seatBlue') : 'seatBlue';
    M.G.quad(mat, [p[0], y + k, p[1]], [q[0], y, q[1]], [q[0], y + 1.5, q[1]], [p[0], y + 1.5 + k, p[1]], [e.n[0], 0, e.n[1]]);
  }
}
