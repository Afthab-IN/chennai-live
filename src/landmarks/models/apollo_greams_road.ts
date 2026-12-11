// Apollo Hospitals, Greams Road (21 Greams Lane, off Greams Road, Thousand Lights): the first hospital of the Apollo group,
// founded by Dr Prathap C. Reddy and opened in 1983 (the group's first Chennai hospital was inaugurated by President Zail
// Singh), still its flagship. A dense compound of blocks of three to six storeys round the main hospital block, entered
// from the end of Greams Lane under the teal gateway arch.
//
// MAPPED (read from the record at build time): the site w211260239 and every building and satellite footprint whose centre
// lies in it, each on its own footprint at its Google 2.5D height (2023): the main block w28152151 (its 2.5D height, 19.1 m,
// kept for the body), the 20.7 m footprint w1236451107 in the east range (built as part of the Sindoori Block at its
// height), the small blocks of the north range and the west side; the drive w24375568 (Greams Lane, a road feature) sets
// where the gateway stands, where it crosses the outline.
// TRACED (Esri World Imagery, against a compass grid laid from the main block's centre): the west range (white roofs at the
// north end, the two red-roofed pavilions in the middle) and the east range (white roofs, the Sindoori Block at its south
// end) that fill the compound outside the mapped main block; on the main block the dark grey sheet roof over its centre,
// the light grey roof of the spine along its east side and the red terraces at its south-west.
// FROM PHOTOGRAPHS (Google Maps photos dated January 2020, July 2021 and December 2025; globalhealthtrip.com, 2022): the
// gateway, two teal beams on slim teal posts, APOLLO HOSPITALS on the left beam and the Tamil name அப்போலோ ஆஸ்பிட்டல்ஸ்
// on the right beam, a tall white pylon edged in teal between them, and two small white domed kiosks on red planters at its
// foot; cream walls with maroon-framed vertical window strips on the old block; the blue glass curved corner of the block
// north of the drive by the gate; the Sindoori Block's teal name board and external steel stair; the teal MAIN BLOCK board
// over the entrance porch.
// ILLUSTRATED: the traced ranges' heights (three storeys in the west, four in the east, from the nearby footprints'
// 2.5D heights), every facade rhythm, the porch, the roof sign (a steel frame is seen on the roof by the gate; its letters
// here are the hospital's name in plain block letters), the Apollo logo on the pylon (left plain: no logos), the parked
// cars and the compound wall.
// Sources: Wikipedia "Apollo Hospitals" (1983, Zail Singh); apollohospitals.com (address); Google Maps place photos (Jan
// 2020, Jul 2021, Dec 2025); OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type Edge, type MKey, type V2, at, centreOf, facade, nameSign, ringArea, ringEdges, seat, warm } from './_campus';
import { canopy, plant, roofParapet, subEdge } from './_modern';
import { cool, frontWall, tankUnit, tiledRoof, ward } from './_hospital';
import { carRow, crossN, enRing, gateOn, kiosk, medSite, roundCorner, signText, slots, type MedSite } from './_medcampus';
import { inside } from './_airport';

const ID = { MAIN: 'w28152151', SINDOORI: 'w1236451107', LANE: 'w24375568' };
const CREAM: MKey = 'cream', MAROON: MKey = 'paintMaroon', TEAL: MKey = 'paintCyan', WHITE: MKey = 'offwhite';
const NAME_TA = 'அப்போலோ ஆஸ்பிட்டல்ஸ்';
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1983);
  const { group, C, F } = S;

  // ================================================================ the main block, and the ranges traced round it
  const main = S.byId(ID.MAIN);
  let C0: V2 = [0, 0];
  if (main?.ring && main.ring.length >= 4) {
    S.done.add(main.id);
    C0 = centreOf(main.ring);
    const top = S.hOf(main, 19.1);
    mainBlock(S, main.ring, C0, top);
    ranges(S, main.ring, C0);
  } else S.notes.push('The main block w28152151 is not in the record: the traced ranges round it are not built.');

  // ================================================================ every other building in the compound
  let n = 0;
  for (const f of S.blds) {
    if (S.done.has(f.id)) continue;
    S.done.add(f.id);
    n++;
    const h = S.hOf(f, 6), A = ringArea(f.ring!);
    // the 20.7 m footprint in the east range is the Sindoori Block's body, built with the range
    if (f.id === ID.SINDOORI && main?.ring) continue;
    const wall: MKey = (hash(f.id) & 1) ? 'offwhite' : 'cream';
    ward(C, f.ring!, h, { wall, trim: 'white', shade: 'white', plinth: 'darkConcrete', floor: 3.5, bay: A > 120 ? 3.0 : 0, lit: 0.55, coolShare: 0.6 });
  }

  // ================================================================ the gateway at the end of Greams Lane, the compound wall
  const gaps: [V2, number][] = [];
  const gate = gateOn(S, [ID.LANE], [59, -41], 1.2);
  if (gate) { gateway(S, gate.p, gate.n); gaps.push([gate.p, 9.5]); }
  if (S.site.length >= 3) {
    const east = F.east;
    frontWall(C, S.site, { front: (e: Edge) => e.n[0] * east[0] + e.n[1] * east[1] > 0.45, gaps, mat: 'cream', cop: 'offwhite', railMat: 'darkSteel', low: 0.9, rail: 1.2, high: 2.4 });
  }

  C.build(group);
  S.night.adopt(group);
  S.notes.unshift(`Apollo Hospitals, Greams Road (1983), the group's flagship: the mapped main block at its 2.5D height in cream with `
    + `maroon-framed window strips, blue glass on its south face and the teal MAIN BLOCK porch, its dark sheet roof over the centre; `
    + `the west and east ranges traced from imagery round it, with the Sindoori Block and its blue glass curved corner by the gate; `
    + `${n} other buildings on their mapped footprints; the teal gateway arch with APOLLO HOSPITALS and the Tamil name where Greams Lane `
    + `enters (from photographs). Range heights and facades are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: (t, k) => { C.animate(t, k); S.night.animate(t, k); } };
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/** The edge of a ring whose outward normal is closest to dir. */
function facingEdge(ring: V2[], dir: V2, minLen = 4): Edge | undefined {
  let best: Edge | undefined, bd = -Infinity;
  for (const e of ringEdges(ring, minLen)) { const d = e.n[0] * dir[0] + e.n[1] * dir[1]; if (d > bd) { bd = d; best = e; } }
  return best;
}

// ================================================================================================== the main block

/**
 * The main block on its mapped outline at its 2.5D height: cream walls with vertical window strips framed in maroon above
 * a ground storey of shopfront glass and doors, a cornice and a plain parapet; on the south face (towards the drive) a
 * blue glass curtain wall over its eastern third and the entrance porch with the teal MAIN BLOCK board. On the roof the
 * dark grey sheet roof over the centre, the light grey roof of the spine along the east side, red terraces at the
 * south-west, lift rooms, tanks and plant.
 */
function mainBlock(S: MedSite, ring: V2[], C0: V2, top: number) {
  const { M, F } = S;
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5, par = 1.1, roof = y0 + top - par, gf = 4.6;
  M.G.walls(CREAM, ring, base, y0 + top);
  roofParapet(M, ring, roof, par, { roof: 'concrete', wall: CREAM, coping: 'white', t: 0.3 });
  const south = facingEdge(ring, [-F.north[0], -F.north[1]]);
  for (const e of ringEdges(ring, 1)) {
    // plinth, the ground storey, the cornice under the parapet
    M.wallQuad('darkConcrete', e, 0, e.len, y0 - 1.2, y0 + 0.5, 0.04);
    M.wallBox('white', e, -0.3, e.len + 0.3, roof - 0.7, roof - 0.1, 0.55);
    M.wallBox('white', e, -0.2, e.len + 0.2, y0 + gf - 0.25, y0 + gf + 0.15, 0.45);
    const isS = !!south && e.i === south.i;
    if (isS) {
      // the blue glass curtain wall over the eastern third (the end towards the gate), framed by cream piers
      const g0 = e.len * 0.64, g1 = e.len - 1.6;
      const east = (e.t[0] * F.east[0] + e.t[1] * F.east[1]) > 0;
      const [a0, a1] = east ? [g0, g1] : [e.len - g1, e.len - g0];
      slots(M, e, 1.0, a0 - 1.2, y0 + gf + 0.6, roof - 1.0, { bay: 3.4, w: 1.15, frame: MAROON, spandrel: 'darkConcrete', floor: 3.6, lit: 0.62 });
      if (a1 < e.len - 1) slots(M, e, a1 + 1.2, e.len - 1.0, y0 + gf + 0.6, roof - 1.0, { bay: 3.4, w: 1.15, frame: MAROON, spandrel: 'darkConcrete', floor: 3.6, lit: 0.62 });
      facade(M, subEdge(e, a0, a1), y0 + gf + 0.3, roof - 0.4, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.55, mode: 'office', floor: 3.6, bay: 2.2, mullion: 1.5, frame: 'steel', band: 0.55, spandrel: 'glassBlue', wall: CREAM, off: 0.12 });
      M.wallBox(CREAM, e, a0 - 1.2, a0, y0 + gf, roof + par, 0.6);
      M.wallBox(CREAM, e, a1, a1 + 1.2, y0 + gf, roof + par, 0.6);
      // shopfronts and doors along the ground storey, the porch near the middle
      M.wallQuad(warm('glass'), e, 1.2, e.len - 1.2, y0 + 0.5, y0 + gf - 0.6, 0.08);
      const pu = east ? e.len * 0.44 : e.len * 0.56;
      porch(S, e, pu, y0);
      // cars parked nose in along the face, either side of the porch
      const nose: V2 = [-e.n[0], -e.n[1]];
      carRow(M, at(e, 2, 3.4), at(e, pu - 7, 3.4), nose, { step: 2.7, share: 0.7 });
      carRow(M, at(e, pu + 7, 3.4), at(e, e.len - 2, 3.4), nose, { step: 2.7, share: 0.7 });
    } else {
      slots(M, e, 1.0, e.len - 1.0, y0 + gf + 0.6, roof - 1.0, { bay: 3.4, w: 1.15, frame: MAROON, spandrel: 'darkConcrete', floor: 3.6, lit: 0.55 });
      for (let u = 6; u < e.len - 4; u += 14) M.wallQuad(M.rand() < 0.6 ? warm('darkGlass') : 'darkGlass', e, u, u + 3.2, y0 + 0.5, y0 + 3.6, 0.06);
    }
  }
  // ---------------------------------------------------------------- the roof
  const P = (e: number, n: number) => F.off(C0, e, n);
  const box = (e0: number, e1: number, n0: number, n1: number): V2[] => enRing(S, C0, [[e0, n0], [e1, n0], [e1, n1], [e0, n1]]);
  // the dark grey sheet roof over the centre (a low hipped roof on a short upstand)
  const sheet = box(-20, 10, -12, 18);
  M.G.walls('darkConcrete', sheet, roof - 0.2, roof + 1.2);
  tiledRoof(M, sheet, roof + 1.2, 2.0, { mat: 'darkSteel', over: 0.5, fit: 0.8, fascia: 'darkConcrete' });
  // the spine along the east side: a long light grey roof
  const spine = box(10.5, 19.5, -34, 30);
  M.G.walls('offwhite', spine, roof - 0.2, roof + 1.8);
  tiledRoof(M, spine, roof + 1.8, 1.1, { mat: 'steel', over: 0.4, fit: 0.8, fascia: 'concrete' });
  // the red terraces at the south-west, and a white roof over the hall south of the centre
  M.G.prism('brick', box(-31, -11, -35, -15), roof - 0.1, roof + 0.18);
  M.G.prism('white', box(-9.5, 6, -35, -15), roof - 0.1, roof + 0.22);
  // lift rooms and stair heads, tanks, plant
  for (const [e, n, w, d] of [[-27, 10, 7, 5], [-4, 24, 9, 6], [24, 22, 6, 5], [26, -24, 6, 5]] as [number, number, number, number][]) {
    const p = P(e, n);
    if (!inside(p, ring)) continue;
    const yaw = -Math.atan2(F.east[1], F.east[0]);
    M.G.box(WHITE, p[0], roof + 1.6, p[1], w, 3.2, d, yaw);
    M.G.box('concrete', p[0], roof + 3.3, p[1], w + 0.4, 0.2, d + 0.4, yaw);
  }
  const tank = tankUnit(M);
  for (let i = 0; i < 6; i++) { const p = P(-28 + i * 2.6, 26); if (inside(p, ring)) M.put(tank, p[0], roof, p[1], 0, 2.0, 1.9, 2.0); }
  plant(M, box(-31, -11, 18, 33), roof, { density: 0.35, angle: Math.atan2(F.east[1], F.east[0]) });
  plant(M, box(21, 32, -10, 14), roof, { density: 0.3, angle: Math.atan2(F.east[1], F.east[0]) });
}

/** The entrance porch on the south face at u: a flat canopy on steel posts with a teal fascia and the MAIN BLOCK board. */
function porch(S: MedSite, e: Edge, u: number, y0: number) {
  const { C, M, group } = S;
  const w = 11, d = 7, y = y0 + 4.6;
  canopy(M, e, u - w / 2, u + w / 2, y, d, { mat: 'white', fascia: TEAL, fasciaH: 1.0, posts: true, postMat: 'steel', t: 0.4 });
  const p = at(e, u, d + 0.03);
  signText(C, group, 'MAIN BLOCK', p, y - 0.45, e.n, { h: 0.62, color: '#ffffff', maxW: w - 2, font: SANS, glow: 0.65 });
  M.wallQuad('glass@0.5', e, u - 3.5, u + 3.5, y0 + 0.2, y0 + 3.9, 0.12);
  const lamp = M.unit('box', 'lamp');
  for (const f of [-0.3, 0.3]) { const q = at(e, u + w * f, d / 2); M.put(lamp, q[0], y - 0.55, q[1], -Math.atan2(e.t[1], e.t[0]), 0.9, 0.1, 0.9); }
}

// ================================================================================================== the traced ranges

/**
 * The ranges that fill the compound outside the mapped main block, traced from imagery as compass offsets from its centre
 * and hugging its west and east walls: the west range (a white three-storey block at the north end, a lower block with
 * the two red-roofed pavilions in the middle and south) and the east range (a white four-storey block, and at its south
 * end by the gate the Sindoori Block at the 2.5D height of the footprint inside it, with its blue glass curved corner).
 */
function ranges(S: MedSite, ring: V2[], C0: V2) {
  const { C, M, F } = S;
  const W = (n: number) => crossN(ring, S, C0, n, 'west'), E = (n: number) => crossN(ring, S, C0, n, 'east');
  const P = (e: number, n: number) => F.off(C0, e, n);
  // ---------------------------------------------------------------- west range
  const wN0 = W(16), wN1 = W(33), wS0 = W(-32), wS1 = W(16);
  if (wN0 && wN1) {
    const r: V2[] = [P(-51, 16), wN0, wN1, P(-51, 33)];
    ward(C, r, 13.5, { wall: WHITE, trim: 'white', shade: 'white', plinth: 'darkConcrete', floor: 4.1, bay: 3.2, lit: 0.6 });
  }
  if (wS0 && wS1) {
    const r: V2[] = [P(-47.5, -32), wS0, wS1, P(-47.5, 16)];
    const res = ward(C, r, 10.5, { wall: CREAM, trim: 'white', shade: 'offwhite', plinth: 'darkConcrete', floor: 3.4, bay: 3.0, lit: 0.6, tanks: false, stair: false });
    // the two red-roofed pavilions
    for (const [e0, e1] of [[-46.4, -40], [-40, -33.8]] as [number, number][]) {
      const pr = enRing(S, C0, [[e0, -13], [e1, -13], [e1, 15.5], [e0, 15.5]]);
      tiledRoof(M, pr, res.top - 0.2, 2.2, { mat: 'roofRed', over: 0.35, fit: 0.8, fascia: 'darkConcrete' });
    }
  }
  // ---------------------------------------------------------------- east range
  const eN0 = E(-1), eN1 = E(36), eS0 = E(-35.5), eS1 = E(-1);
  if (eN0 && eN1) {
    const r: V2[] = [eN0, P(46, -1), P(46, 36), eN1];
    ward(C, r, 15.2, { wall: 'white', trim: 'offwhite', shade: 'concrete', plinth: 'darkConcrete', floor: 3.7, bay: 3.2, lit: 0.62, coolShare: 0.6 });
  }
  if (eS0 && eS1) {
    const sd = S.byId(ID.SINDOORI), h = sd ? S.hOf(sd, 20.7) : 20.7;
    if (sd) S.done.add(sd.id);
    // the outline: west side on the main block, the south-east corner rounded towards the gate
    let r: V2[] = [eS0, P(47.5, -35.5), P(47.5, -1), eS1];
    r = roundCorner(r, 1, 9.5, 8);
    sindoori(S, r, h);
  }
}

/**
 * The Sindoori Block: beige walls, a curved south-east corner and south face in blue glass bands (the curved glass seen
 * from the gate), banded windows on the west, the teal name board over the ground-floor entrance on the south face, an
 * external steel stair, and on the roof a steel frame with the hospital's name facing Greams Lane.
 */
function sindoori(S: MedSite, r: V2[], h: number) {
  const { C, M, F, group } = S;
  const st = seat(M, r), y0 = st.y, par = 1.0, roof = y0 + h - par;
  M.G.walls('sand', r, st.lo - 1.5, y0 + h);
  roofParapet(M, r, roof, par, { roof: 'concrete', wall: 'sand', coping: 'white', t: 0.3 });
  const southish = (e: Edge) => -(e.n[0] * F.north[0] + e.n[1] * F.north[1]);
  const eastish = (e: Edge) => e.n[0] * F.east[0] + e.n[1] * F.east[1];
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad('darkConcrete', e, 0, e.len, y0 - 1.2, y0 + 0.5, 0.04);
    M.wallBox('white', e, -0.2, e.len + 0.2, roof - 0.6, roof - 0.1, 0.4);
    const s = southish(e), ea = eastish(e);
    if (s > 0.35 || (s > -0.2 && ea > 0.35 && e.len < 5)) {
      // the blue glass bands round the curve and along the south face, a cream band at each floor
      facade(M, e, y0 + 4.4, roof - 0.5, { kind: 'ribbon', wall: 'sand', spandrel: 'offwhite', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.6, mode: 'office', floor: 3.6, band: 0.9, bay: 2.4 });
      if (e.len > 5) M.wallQuad(warm('glass'), e, 0.8, e.len - 0.8, y0 + 0.5, y0 + 3.6, 0.08);
    } else if (ea > 0.5) {
      // the cream east wall on Greams Lane: few windows
      for (let y = y0 + 5; y < roof - 3; y += 3.6) for (let u = 4; u < e.len - 3; u += 9) M.wallQuad(M.rand() < 0.5 ? cool('darkGlass') : 'darkGlass', e, u, u + 1.4, y, y + 1.6, 0.05);
    } else if (e.len > 3) {
      facade(M, e, y0 + 4.4, roof - 0.5, { kind: 'ribbon', wall: 'sand', spandrel: 'sand', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.6, mode: 'office', floor: 3.6, band: 1.4, bay: 3 });
    }
  }
  const se = ringEdges(r, 6).filter((e) => southish(e) > 0.7).sort((a, b) => b.len - a.len)[0];
  if (se) {
    // the teal name board over the entrance, and the external steel stair at the west end of the south face
    const u = se.len * 0.42, p = at(se, u, 0.35);
    M.wallBox(TEAL, se, u - 4.2, u + 4.2, y0 + 3.6, y0 + 4.5, 0.3);
    signText(C, group, 'Sindoori Block', p, y0 + 4.05, se.n, { h: 0.6, color: '#ffffff', maxW: 7.6, font: SANS, weight: 'bold', glow: 0.65 });
    stair(S, se, Math.min(se.len - 3, se.len * 0.85), y0, roof);
  }
  // the roof frame with the hospital's name, facing south-east towards the gate and Greams Lane
  const c = centreOf(r), dir = S.F.dir(1, -1);
  const fp = S.F.off(c, 2.5, -4);
  if (inside(fp, r)) {
    nameSign(C, 'APOLLO HOSPITALS', { kind: 'roof', at: fp, n: dir, y: roof + par, h: 1.5, mat: 'paintCyan@0.85', wallMat: 'darkSteel', maxW: 14 });
  }
}

/** An external steel stair up a face: a dog-leg of flights and landings in a light steel cage. */
function stair(S: MedSite, e: Edge, u: number, y0: number, roof: number) {
  const M = S.M, w = 2.6, out = 2.8;
  const fl = Math.max(2, Math.floor((roof - y0) / 3.6));
  for (let i = 0; i < fl; i++) {
    const ya = y0 + i * 3.6, yb = ya + 3.6, dir = i % 2 === 0 ? 1 : -1;
    const a = at(e, u - dir * 2.2, out * 0.5), b = at(e, u + dir * 2.2, out * 0.5);
    M.G.beam('darkSteel', [a[0], ya + 0.1, a[1]], [b[0], ya + 1.9, b[1]], 1.2, 0.22);
    const l = at(e, u + dir * 2.6, out * 0.5);
    M.G.box('steel', l[0], yb - 1.75, l[1], 1.6, 0.15, w, -Math.atan2(e.t[1], e.t[0]));
  }
  const post = M.unit('box', 'steel');
  for (const du of [-3.2, 3.2]) for (const off of [0.2, out]) { const p = at(e, u + du, off); M.put(post, p[0], y0 - 0.2, p[1], 0, 0.14, roof - y0 + 1.2, 0.14); }
  M.wallQuad('steel@0.3', { ...e, a: at(e, 0, out), b: at(e, e.len, out) }, u - 3.2, u + 3.2, y0 + 1.0, roof + 1.0, 0.0);
}

// ================================================================================================== the gateway

/**
 * The gateway where Greams Lane enters (p on the outline, n outwards): a tall white pylon edged in teal in the middle of
 * the drive, a teal beam to each side on slim teal posts (APOLLO HOSPITALS on the left beam seen from the lane, the Tamil
 * name on the right one, white letters), two small white domed kiosks on red planters at the pylon's foot, and the IN and
 * OUT lanes either side.
 */
function gateway(S: MedSite, p: V2, n: V2) {
  const { C, M, group } = S;
  const g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]);
  const Q = (u: number, v = 0): V2 => [p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v];
  const lane = 6.4, pw = 2.1, pd = 1.2, ph = 9.6, by0 = g + 5.0, bh = 1.45, bd = 0.9;
  // the pylon: a white face on both sides framed in teal, a teal cap
  M.G.box(TEAL, p[0], g + ph / 2 - 0.3, p[1], pw, ph + 0.6, pd, yaw);
  for (const sd of [1, -1]) {
    const q = Q(0, sd * (pd / 2 + 0.02)), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(t[0] * sd, 0, t[1] * sd), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0] * sd, 0, n[1] * sd));
    const panel = new THREE.PlaneGeometry(pw - 0.5, ph - 1.6);
    m.setPosition(q[0], g + 0.4 + (ph - 1.6) / 2, q[1]);
    M.G.add('white@0.35', panel, m);
    panel.dispose();
  }
  M.G.box(TEAL, p[0], g + ph + 0.4, p[1], pw + 0.3, 0.3, pd + 0.3, yaw);
  // the beams and their outer posts (the outer posts lean in slightly at the top, as in the photographs)
  for (const s of [-1, 1]) {
    const u0 = s * (pw / 2), u1 = s * (pw / 2 + lane + 0.8), mid = Q((u0 + u1) / 2);
    M.G.box(TEAL, mid[0], by0 + bh / 2, mid[1], Math.abs(u1 - u0), bh, bd, yaw);
    M.G.box('white', mid[0], by0 + bh + 0.08, mid[1], Math.abs(u1 - u0) + 0.2, 0.16, bd + 0.15, yaw);
    const fb = Q(u1 + s * 0.25), ft = Q(u1 - s * 0.05);
    M.G.beam(TEAL, [fb[0], g - 0.4, fb[1]], [ft[0], by0 + bh + 0.1, ft[1]], 0.55, 0.6);
    // lane marks: IN on the left lane seen from the lane, a small board on the post
    const lb = Q(u1 - s * 0.2, 0.42);
    if (s < 0) signText(C, group, 'IN', lb, g + 2.6, n, { h: 0.42, color: '#ffffff', font: SANS, glow: 0.5 });
  }
  // the names on the lane side: English on the left beam, Tamil on the right one (seen from Greams Lane)
  const bw = lane + 0.8 - 0.5;
  signText(C, group, 'Apollo Hospitals', Q(-(pw / 2 + (lane + 0.8) / 2), bd / 2 + 0.02), by0 + bh / 2, n, { h: 1.05, color: '#ffffff', maxW: bw, font: SANS, weight: 'bold', glow: 0.7 });
  signText(C, group, NAME_TA, Q(pw / 2 + (lane + 0.8) / 2, bd / 2 + 0.02), by0 + bh / 2, n, { h: 1.0, color: '#ffffff', maxW: bw, glow: 0.7 });
  signText(C, group, 'ENTRY', Q(-(pw / 2 + lane + 0.2), bd / 2 + 0.03), by0 + 0.25, n, { h: 0.22, color: '#ffffff', font: SANS, glow: 0.5 });
  // the two white kiosks on a red planter at the pylon's foot (on the lane side)
  const pl = Q(0, pd / 2 + 1.2);
  M.G.box('terracotta', pl[0], g + 0.3, pl[1], 6.4, 0.9, 1.9, yaw);
  M.G.box('green', pl[0], g + 0.8, pl[1], 2.0, 0.3, 1.5, yaw);
  for (const s of [-1, 1]) { const k = Q(s * 2.3, pd / 2 + 1.2); kiosk(M, k[0], k[1], g + 0.75, 1.35, { yaw, h: 2.2 }); }
  // lamps on the beams' undersides
  const lamp = M.unit('box', 'lamp');
  for (const u of [-5.5, -2.8, 2.8, 5.5]) { const q = Q(u); M.put(lamp, q[0], by0 - 0.1, q[1], yaw, 0.8, 0.1, 0.5); }
  // the cars queued in the lanes, and two palms beside the gate inside
  carRow(M, Q(-pw / 2 - lane * 0.5, -6), Q(-pw / 2 - lane * 0.5, -16), [-n[0], -n[1]], { step: 5.6, share: 0.6 });
  const pa = Q(lane + 4, -4), pb = Q(-(lane + 4.5), -6);
  if (S.site.length && inside(pa, S.site)) C.grove.palm(pa[0], pa[1], 11);
  if (S.site.length && inside(pb, S.site)) C.grove.palm(pb[0], pb[1], 10);
}

export type { LocalFeature };
