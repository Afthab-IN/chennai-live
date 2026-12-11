// VIVIRA Mall, Old Mahabalipuram Road (OMR), Navalur: billed as the first operational mall on OMR (reportedly it
// opened as Coromandel Plaza and was renamed VIVIRA Mall in a makeover with a new facade; not confirmed). A long box of a lower ground floor
// (the hypermarket), a ground floor and four upper floors round a central atrium, the food court on the fourth floor
// and the 4-screen AGS Cinemas on the top floor; since 2024 a football and box-cricket turf (HotFut SPR) on the roof.
//
// MAPPED: this is an "inside" site (OSM area w634538011), so the model builds every building on it: the mall
// w355088515, the white shed tents w355088523 behind it, and the two Google footprints o2a09bcc6 (a 10 m service
// strip between them) and o753f01c0 (the 9.9 m entrance porch on the OMR front). Frame: +x west (away from OMR),
// -x east towards OMR (the front), +z north.
// MEASURED: Google Open Buildings 2.5D gives 36.1 m (80th percentile) for the mall: about 31 m over the turf half
// and 39 to 48 m over the cinema block at the middle of the south side; the sheds 8.1 m.
// ILLUSTRATED (from the 2015 leasing deck photograph, the floor plans in it and the Esri and Google satellite views):
// the cream facade framed in maroon with its maroon pilasters, the pale central panel with VIVIRA and MALL in the
// logo's blue and red, the VIVIRA MALL letters on the parapet, poster frames, the white wave canopy over the glazed
// entrance porch, the projecting stair towers on the long sides, the cinema block and rooftop plant, the turf with its
// nets and floodlight masts, the drop-off and parked cars on the OMR forecourt, the white tents at the back.
// Sources: Beyond Squarefeet leasing deck "VIVIRA Mall, the 1st operational mall on OMR" (Sept 2015: photograph,
// 3.5 lakh sq ft GLA, floor plans LG to fourth floor, multiplex); AGS Cinemas Navalur (4 screens on one floor, the
// 5th floor); HomeTown press release, 17 June 2024 ("a football / cricket turf on the rooftop"); Playo and TurfTown
// listings (HotFut SPR, Vivira Mall); Esri World Imagery (turf, plant and tents); Google 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Modern, type Edge, type MKey, type V2, type V3, at, block, clip, core, facade, inset, mass, plant, rect, ringEdges,
  screen, sign, signBand, subEdge, tanks, textWidth, uplights, warm,
} from './_modern';

const ROOF = 30.5, PAR = 1.3, FRAME_TOP = 25.4, SETBACK = 3.6;
const CREAM: MKey = 'offwhite', MAROON: MKey = 'paintMaroon', PANEL: MKey = 'cladding';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2015);
  const mall = kit.feature(lm, 'w355088515')?.ring;
  if (!mall || mall.length < 3) return { group, notes: 'VIVIRA Mall footprint missing.' };
  const es = ringEdges(mall, 1);
  const front = es.find((e) => e.n[0] < -0.9);      // OMR (east)
  const rear = es.find((e) => e.n[0] > 0.9);
  const north = es.find((e) => e.n[1] > 0.9);
  const south = es.find((e) => e.n[1] < -0.9);

  // ---------------------------------------------------------------- the box
  const xs = mall.map((p) => p[0]);
  const xF = Math.min(...xs), xR = Math.max(...xs);
  // the top storey (the cinema floor) is set back from the OMR front behind the maroon frame's top ledge
  const fstrip = clip(mall, 0, xF + SETBACK, false), main = clip(mall, 0, xF + SETBACK, true);
  if (fstrip.length >= 3) mass(M, fstrip, 0, FRAME_TOP, { body: CREAM, parapet: 0.6, roof: 'concrete', coping: MAROON, facade: null });
  mass(M, main.length >= 3 ? main : mall, 0, ROOF, { body: CREAM, parapet: PAR, roof: 'concrete', coping: MAROON, facade: null });
  if (front) frontFace(M, front);
  const setFront = ringEdges(main, 1).find((e) => e.n[0] < -0.9);
  if (setFront) topStorey(M, setFront);
  for (const e of [north, south]) if (e) longSide(M, e, xF);
  if (rear) {
    // the back: plain cream with a maroon frame, service doors and a few high windows
    M.wallBox(MAROON, rear, 0, 1.6, -0.5, ROOF + PAR, 0.3);
    M.wallBox(MAROON, rear, rear.len - 1.6, rear.len, -0.5, ROOF + PAR, 0.3);
    for (let u = 6; u < rear.len - 6; u += 11) M.wallQuad('darkSteel', rear, u, u + 4.5, 0, 4.4, 0.05);
    facade(M, subEdge(rear, 3, rear.len - 3), 20.5, 24.5, { kind: 'ribbon', wall: CREAM, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.5, mode: 'retail', floor: 4, band: 0.6, bay: 6 });
  }

  // ---------------------------------------------------------------- roof: cinema block, plant, the turf
  // the AGS cinema block over the middle of the south side (2.5D: 39 to 48 m there)
  const cin = clip(clip(clip(mall, 0, -4, true), 0, 25, false), 1, -1.5, false);
  if (cin.length >= 3) {
    const cr = inset(cin, 2.2);
    mass(M, cr, ROOF, 41.0, { body: 'cladding', parapet: 0.8, roof: 'concrete', coping: 'offwhite', base: ROOF - 0.3, facade: null });
    for (const e of ringEdges(cr, 2)) M.wallBox(MAROON, e, 0, e.len, 39.6, 40.4, 0.12);
    plant(M, inset(cr, 2), 41.05, { density: 0.45, kinds: ['ahu', 'chiller', 'tower'] });
    core(M, (xF + xR) / 2 + 2, -6, 6, 5, 41.0, 3.4);
  }
  // plant on the east part of the roof beside the cinema block, and the lift room
  const east = clip(clip(mall, 0, -2, true), 1, -1, true);
  if (east.length >= 3) plant(M, inset(east, 3), ROOF + 0.05, { density: 0.4, kinds: ['chiller', 'ahu', 'tank', 'tower'] });
  core(M, -3, -12, 7, 5, ROOF, 4.0);
  tanks(M, [[2, -9], [4, -9], [6, -9], [2, -15], [4, -15]], ROOF + 0.05, 'black');
  // the rooftop turf (HotFut SPR, football and box cricket) over the western two thirds of the roof
  const turf = clip(clip(inset(mall, 5.5), 0, -7, false), 0, xF + 6, true);
  if (turf.length >= 3) rooftopTurf(M, turf, ROOF + 0.05);

  // ---------------------------------------------------------------- the entrance porch on OMR (o753f01c0)
  const porch = byId(kit, lm, 'o753f01c0')?.ring;
  if (porch && porch.length >= 3) entrancePorch(M, porch);

  // ---------------------------------------------------------------- the rest of the site
  // the service strip between the mall and the tents (o2a09bcc6, 10 m)
  const strip = byId(kit, lm, 'o2a09bcc6');
  if (strip?.ring) block(M, strip.ring, strip.bh ?? 10, 'plant');
  // the white shed tents behind the mall (w355088523, 8.1 m): four gabled tensile bays side by side
  const sheds = byId(kit, lm, 'w355088523');
  if (sheds?.ring) tents(M, sheds.ring, sheds.bh ?? 8.1);
  // the forecourt on OMR: a drop-off lane and cars parked in front of the stores
  if (front) forecourt(M, front);

  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Every building on the mapped site (OSM w355088515 and w355088523, Google footprints o2a09bcc6 and o753f01c0) '
      + 'at its 2.5D height; the maroon-framed facade, the VIVIRA MALL signs, the cinema block and the rooftop turf are illustrated '
      + 'from the 2015 leasing photograph, a 2024 press release and the satellite views.',
  };
}

/** A mapped feature by id or id prefix (satellite footprint ids are stored truncated, e.g. 'o753f01c0-d9de-4c'). */
function byId(kit: Kit, lm: Landmark, id: string) {
  return kit.features(lm, (f) => f.id === id || f.id.startsWith(id + '-'))[0];
}

/** The OMR front: maroon frame, cream field, the pale central panel with the name, poster frames, the parapet sign. */
function frontFace(M: Modern, e: Edge) {
  const L = e.len, uc = L / 2;
  // the frame: maroon bands round the face (proud of the cream), its top a ledge in front of the set-back top storey
  M.wallBox(MAROON, e, 0, 2.2, -0.5, FRAME_TOP + 0.6, 0.55);
  M.wallBox(MAROON, e, L - 2.2, L, -0.5, FRAME_TOP + 0.6, 0.55);
  M.wallBox(MAROON, e, 0, L, FRAME_TOP - 1.6, FRAME_TOP + 0.6, 0.55);
  M.wallBox(MAROON, e, 0, L, 10.4, 11.2, 0.45);
  // the ground and first floors: glazed shopfronts either side of the entrance, under the maroon band
  for (const [u0, u1] of [[2.6, uc - 9.5], [uc + 9.5, L - 2.6]] as [number, number][]) {
    if (u1 - u0 < 3) continue;
    facade(M, subEdge(e, u0, u1), 0.2, 10.2, { kind: 'curtain', glass: 'glass', lit: warm('glass'), share: 0.9, mode: 'retail', floor: 5.0, bay: 4.2, mullion: 2.1, frame: 'steel', band: 0.6, spandrel: 'darkSteel' });
  }
  // the pale central panel rising the full height, with VIVIRA over MALL in the logo's blue and red
  M.wallBox(PANEL, e, uc - 6.5, uc + 6.5, 10.0, FRAME_TOP - 1.6, 0.35);
  for (let k = 0; k < 4; k++) M.wallBox('steel', e, uc - 6.5, uc + 6.5, 13 + k * 3.9, 13.25 + k * 3.9, 0.42);
  const pc = at(e, uc, 0.4);
  // the logo as four lit squares (a plain mark, no artwork) over the letters
  for (const [du, dy, m] of [[-1.1, 1.1, 'red@0.9'], [1.1, 1.1, 'paintBlue@0.9'], [-1.1, -1.1, 'paintGreen@0.9'], [1.1, -1.1, 'red@0.9']] as [number, number, MKey][]) {
    M.wallBox(m, e, uc + du - 0.9, uc + du + 0.9, 23.5 + dy - 0.9, 23.5 + dy + 0.9, 0.2, 0.42);
  }
  sign(M, 'VIVIRA', { at: pc, y: 17.8, n: e.n, h: 2.3, depth: 0.25, mat: 'boxBlue@0.9', maxW: 11.5 });
  sign(M, 'MALL', { at: pc, y: 15.6, n: e.n, h: 1.5, depth: 0.22, mat: 'red@0.9', maxW: 7 });
  // the cream field either side: two big lit poster frames on each half
  for (const s of [-1, 1]) {
    screen(M, e, uc + s * 15.5, 14.0, 6.2, 8.2, { mat: s < 0 ? 'white@0.8' : 'paintOrange@0.8' });
    if (L > 34) screen(M, e, uc + s * (L / 2 - 6.5), 18.5, 4.2, 5.4, { mat: s < 0 ? 'paintBlue@0.8' : 'paintPink@0.8' });
  }
  // at night the cream field is washed with light and the maroon frame glows softly
  M.wallQuad('offwhite@0.32', e, 2.3, L - 2.3, 11.3, FRAME_TOP - 1.7, 0.02);
  M.wallQuad('paintMaroon@0.4', e, 0, 2.2, 0, FRAME_TOP + 0.6, 0.56);
  M.wallQuad('paintMaroon@0.4', e, L - 2.2, L, 0, FRAME_TOP + 0.6, 0.56);
  M.wallQuad('paintMaroon@0.4', e, 0, L, FRAME_TOP - 1.6, FRAME_TOP + 0.6, 0.56);
  // generic shop signs on the maroon band over the glazing (no readable names)
  signBand(M, e, 3, uc - 10, 10.45, 0.7, { back: null, off: 0.47 });
  signBand(M, e, uc + 10, L - 3, 10.45, 0.7, { back: null, off: 0.47 });
  uplights(M, e, 3, L - 3, 0, 6);
}

/** The set-back top storey on the OMR side: pale grey, the VIVIRA MALL letters with the logo, a corner poster frame. */
function topStorey(M: Modern, e: Edge) {
  const L = e.len, uc = L / 2;
  M.wallQuad('cladding', e, 0, L, FRAME_TOP + 0.6, ROOF + PAR, 0.04);
  for (const y of [FRAME_TOP + 1.6, ROOF - 0.4]) M.wallBox('steel', e, 0, L, y - 0.08, y + 0.08, 0.1);
  const w = textWidth('VIVIRA MALL', 2.1);
  const p = at(e, uc + 1.6, 0.1);
  sign(M, 'VIVIRA MALL', { at: p, y: FRAME_TOP + 1.95, n: e.n, h: 2.1, depth: 0.25, mat: 'boxBlue@0.9' });
  // the logo to the left of the name: four lit squares
  const ul = uc + 1.6 - w / 2 - 2.6;
  for (const [du, dy, m] of [[-0.75, 0.75, 'red@0.9'], [0.75, 0.75, 'paintBlue@0.9'], [-0.75, -0.75, 'paintGreen@0.9'], [0.75, -0.75, 'red@0.9']] as [number, number, MKey][]) {
    M.wallBox(m, e, ul + du - 0.62, ul + du + 0.62, FRAME_TOP + 3.0 + dy - 0.62, FRAME_TOP + 3.0 + dy + 0.62, 0.18, 0.1);
  }
  // a big poster frame at the corner of the top storey, as in the photograph
  screen(M, e, L - 5.5, FRAME_TOP + 1.0, 6.0, 3.6, { mat: 'paintOrange@0.8' });
}

/** The long sides: maroon pilasters on cream, shopfront glass at the foot, the projecting stair towers, banners. */
function longSide(M: Modern, e: Edge, xF: number) {
  const L = e.len;
  // which end of the edge is the OMR front (the maroon corner returns there)
  const frontAtA = Math.abs(e.a[0] - xF) < Math.abs(e.b[0] - xF);
  const uF = frontAtA ? 0 : L;
  const piers: number[] = [];
  for (let u = 9; u < L - 6; u += 9.2) piers.push(u);
  // glazing bands between the pilasters on the upper floors (strip windows) and at the foot (shop glass near the front)
  for (let k = 0; k + 1 < piers.length; k++) {
    const u0 = piers[k] + 0.9, u1 = piers[k + 1] - 0.9;
    facade(M, subEdge(e, u0, u1), 11.0, ROOF - 2.0, { kind: 'ribbon', wall: 'offwhite', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.65, mode: 'retail', floor: 5.0, band: 1.6, bay: 4.2, margin: 0.2 });
    const nearFront = Math.abs((u0 + u1) / 2 - uF) < 30;
    if (nearFront) facade(M, subEdge(e, u0, u1), 0.2, 5.0, { kind: 'shopfront', wall: 'offwhite', glass: 'glass', lit: warm('glass'), share: 0.9, fascia: 0.9, fasciaMat: MAROON, pier: 4.5 });
    else if (k % 3 === 1) M.wallQuad('darkSteel', e, u0 + 1, u0 + 4.5, 0, 4.4, 0.05);
  }
  for (const u of piers) M.wallBox(MAROON, e, u - 0.8, u + 0.8, -0.5, ROOF + PAR, 0.4);
  // the front corner return of the frame
  M.wallBox(MAROON, e, frontAtA ? 0 : L - 2.4, frontAtA ? 2.4 : L, -0.5, ROOF + PAR + 0.6, 0.55);
  // two stair towers stand out of each long side (from the floor plans), in pale cladding with a slot window
  for (const f of [0.38, 0.62]) {
    const u = frontAtA ? L * f : L * (1 - f);
    M.wallBox('cladding', e, u - 3.2, u + 3.2, -0.5, ROOF + 2.6, 3.4);
    const p = at(e, u, 3.45);
    M.wallQuad(warm('darkGlass'), { ...e, a: at(e, 0, 3.45), b: at(e, L, 3.45) }, u - 0.6, u + 0.6, 2.5, ROOF - 1, 0.02);
    M.G.box(MAROON, p[0], ROOF + 2.8, p[1], 0.2, 0.4, 0.2);
  }
  // vertical banners on the pilasters near the front, lit at night
  const bm: MKey[] = ['paintBlue@0.7', 'red@0.7', 'paintYellow@0.7', 'white@0.7'];
  piers.slice(0, 4).forEach((u, k) => { const uu = frontAtA ? u : L - u; M.wallBox(bm[k % bm.length], e, uu - 0.6, uu + 0.6, 12, 20, 0.12, 0.42); });
}

/** The glazed entrance porch on OMR (o753f01c0) with the white wave canopy over the doors. */
function entrancePorch(M: Modern, ring: V2[]) {
  const top = 9.9;
  // a glass box between two maroon piers
  M.G.walls(warm('glass'), ring, -0.5, top - 1.2);
  M.G.prism('offwhite', inset(ring, -0.2), top - 1.2, top);
  const es = ringEdges(ring, 1).filter((e) => e.n[0] < -0.9).sort((a, b) => b.len - a.len);
  const e = es[0];
  if (!e) return;
  for (const u of [0.4, e.len - 0.4]) M.wallBox(MAROON, e, u - 0.6, u + 0.6, -0.5, top + 0.3, 0.5);
  // the mullion grid of the porch glass
  for (let u = 2; u < e.len - 1; u += 2.2) M.wallBox('steel', e, u - 0.05, u + 0.05, 0, top - 1.2, 0.08);
  for (const y of [4.6, 7.2]) M.wallBox('steel', e, 0, e.len, y - 0.06, y + 0.06, 0.08);
  // the doors
  M.wallQuad(warm('glass'), e, e.len / 2 - 3.5, e.len / 2 + 3.5, 0, 3.0, 0.1);
  // the white wave canopy: a sheet that rises and dips across the porch, reaching out about 5 m
  const n = 16, depth = 5.2, y0 = 5.0;
  const P = (u: number, d: number, y: number): V3 => { const p = at(e, u, d); return [p[0], y, p[1]]; };
  const yy = (u: number, d: number) => y0 + 0.9 * Math.sin((u / e.len) * Math.PI * 2.2) * (0.4 + 0.6 * d / depth) + 0.5 * d / depth;
  for (let k = 0; k < n; k++) {
    const ua = -1 + ((e.len + 2) * k) / n, ub = -1 + ((e.len + 2) * (k + 1)) / n;
    for (let j = 0; j < 3; j++) {
      const da = 0.1 + (depth * j) / 3, db = 0.1 + (depth * (j + 1)) / 3;
      M.G.quad('white', P(ua, da, yy(ua, da)), P(ub, da, yy(ub, da)), P(ub, db, yy(ub, db)), P(ua, db, yy(ua, db)), [0, 1, 0], true);
    }
    M.G.quad('white', P(ua, depth + 0.1, yy(ua, depth + 0.1) - 0.25), P(ub, depth + 0.1, yy(ub, depth + 0.1) - 0.25), P(ub, depth + 0.1, yy(ub, depth + 0.1)), P(ua, depth + 0.1, yy(ua, depth + 0.1)), [e.n[0], 0, e.n[1]], true);
  }
  // its slim posts and a lit soffit strip
  for (const u of [1.5, e.len / 2, e.len - 1.5]) { const p = at(e, u, depth - 0.4); M.G.post('steel', p[0], p[1], -0.3, yy(u, depth - 0.4), 0.12, 0.1, 6); }
  const a = at(e, 0, 0.6), b = at(e, e.len, 0.6);
  M.G.beam('lamp', [a[0], y0 - 0.15, a[1]], [b[0], y0 - 0.15, b[1]], 0.25, 0.12);
}

/** The rooftop turf: green synthetic grass, white lines, net posts and wires, floodlight masts, a box-cricket bay. */
function rooftopTurf(M: Modern, r: V2[], y: number) {
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  M.G.prism('pitch', rect(x0, z0, x1, z1), y, y + 0.12);
  // two pitches side by side (5-a-side football and box cricket), divided by a net
  const xm = x0 + (x1 - x0) * 0.56;
  for (const [a, b] of [[x0, xm], [xm, x1]] as [number, number][]) {
    const cx = (a + b) / 2, cz = (z0 + z1) / 2, w = b - a - 2, d = z1 - z0 - 2;
    for (const dz of [-d / 2, d / 2]) M.G.box('marking', cx, y + 0.14, cz + dz, w, 0.02, 0.12);
    for (const dx of [-w / 2, w / 2, 0]) M.G.box('marking', cx + dx, y + 0.14, cz, 0.12, 0.02, d);
    M.G.post('marking', cx, cz, y + 0.12, y + 0.15, 2.5, 2.5, 16, true);
    // a goal at each end (5-a-side, 3 m by 2 m)
    for (const gx of [a + 1.2, b - 1.2]) {
      for (const s of [-1.5, 1.5]) M.G.post('white', gx, cz + s, y + 0.12, y + 2.1, 0.06, 0.06, 4);
      M.G.beam('white', [gx, y + 2.1, cz - 1.5], [gx, y + 2.1, cz + 1.5], 0.1, 0.1);
      const back = gx < cx ? gx - 1.0 : gx + 1.0;
      M.G.beam('white', [back, y + 0.15, cz - 1.5], [back, y + 0.15, cz + 1.5], 0.06, 0.06);
      for (const s of [-1.5, 1.5]) M.G.beam('white', [gx, y + 2.1, cz + s], [back, y + 0.15, cz + s], 0.05, 0.05);
    }
  }
  // the changing rooms and the booking kiosk at the turf's east end, under a white roof
  M.G.prism('offwhite', rect(x1 + 0.8, z0 + 2, x1 + 6.5, z0 + 12), y, y + 3.0, 'white');
  // net posts round the edge and along the divider, with wires at mid height and the top
  const H = 7.5;
  const posts: V2[][] = [rect(x0, z0, x1, z1), [[xm, z0], [xm, z1]]];
  for (const line of posts) {
    const closed = line.length > 2;
    const n = line.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = line[i], b = line[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = Math.max(1, Math.round(L / 6));
      for (let j = 0; j <= k; j++) {
        const t = j / k, p: V2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        M.G.post('black', p[0], p[1], y, y + H, 0.07, 0.07, 4);
      }
      for (const h of [2.5, 5.0, H]) M.G.beam('darkSteel', [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.05, 0.05);
      // the net itself: a dark see-through look given by a thin dark sheet at the bottom (kick boards)
      M.G.quad('green', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 1.0, b[1]], [a[0], y + 1.0, a[1]], [0, 0, 1], true);
    }
  }
  // floodlight masts at the corners with lamp heads that glow at night
  for (const [px, pz, dx, dz] of [[x0, z0, 1, 1], [x1, z0, -1, 1], [x0, z1, 1, -1], [x1, z1, -1, -1], [xm, z0, 0, 1], [xm, z1, 0, -1]] as [number, number, number, number][]) {
    M.G.post('darkSteel', px, pz, y, y + 11, 0.14, 0.1, 6);
    M.G.box('lamp', px + dx * 0.5, y + 11, pz + dz * 0.5, 1.2, 0.35, 0.6, Math.atan2(dz, dx));
  }
}

/** Four white gabled tent bays side by side over the shed footprint. */
function tents(M: Modern, ring: V2[], h: number) {
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const n = 4, w = (x1 - x0) / n, eave = h - 2.6;
  for (let k = 0; k < n; k++) {
    const a = x0 + k * w, b = a + w, c = (a + b) / 2;
    // the gable ends and the two roof slopes, white membrane on a light frame
    for (const z of [z0, z1]) {
      M.G.quad('membrane', [a, -0.3, z], [b, -0.3, z], [b, eave, z], [a, eave, z], [0, 0, z === z0 ? -1 : 1], true);
      M.G.triF('membrane', [a, eave, z], [b, eave, z], [c, h, z], [0, 0, z === z0 ? -1 : 1], true);
    }
    M.G.quad('membrane', [a, eave, z0], [c, h, z0], [c, h, z1], [a, eave, z1], [-1, 2, 0], true);
    M.G.quad('membrane', [c, h, z0], [b, eave, z0], [b, eave, z1], [c, h, z1], [1, 2, 0], true);
    M.G.quad('membrane', [a, -0.3, z0], [a, -0.3, z1], [a, eave, z1], [a, eave, z0], [-1, 0, 0], true);
    M.G.beam('steel', [c, h + 0.05, z0], [c, h + 0.05, z1], 0.15, 0.15);
  }
  M.G.quad('membrane', [x1, -0.3, z0], [x1, -0.3, z1], [x1, eave, z1], [x1, eave, z0], [1, 0, 0], true);
}

/** The forecourt on OMR: a drop-off lane, bollards, cars parked in rows and a few autorickshaws. */
function forecourt(M: Modern, e: Edge) {
  // e is the OMR face (outward -x); the forecourt runs out to about 14 m from it
  for (let u = 4; u < e.len - 4; u += 2.7) {
    if (Math.abs(u - e.len / 2) < 12) continue;
    const p = at(e, u, 11.5);
    if (M.rand() < 0.75) M.fleet.car('car', p[0], 0, p[1], -e.n[0], -e.n[1], (['busWhite', 'steel', 'darkSteel', 'busRed', 'black', 'busWhite'] as MKey[])[Math.floor(M.rand() * 6)]);
  }
  for (let k = 0; k < 3; k++) {
    const p = at(e, e.len / 2 - 6 + k * 6, 7.0);
    M.fleet.car(k === 1 ? 'car' : 'auto', p[0], 0, p[1], e.t[0], e.t[1], 'busWhite');
  }
  // lamp posts along the forecourt edge and planters by the porch
  for (let u = 3; u < e.len; u += 12) {
    const p = at(e, u, 15.5);
    M.G.post('darkSteel', p[0], p[1], -0.3, 7.5, 0.1, 0.08, 6);
    M.G.box('lamp', p[0] + e.n[0] * 0.5, 7.5, p[1] + e.n[1] * 0.5, 0.8, 0.22, 0.4);
  }
  for (const du of [-11.5, 11.5]) {
    const p = at(e, e.len / 2 + du, 6.0);
    M.G.box('darkGranite', p[0], 0.35, p[1], 3.0, 0.9, 1.6);
    M.G.box('green', p[0], 0.95, p[1], 2.7, 0.5, 1.3);
  }
  // the security booth at the drive's gate on OMR
  const g = at(e, 3.5, 18.5);
  M.G.box('offwhite', g[0], 1.3, g[1], 2.2, 2.6, 2.2);
  M.G.box(MAROON, g[0], 2.75, g[1], 2.8, 0.3, 2.8);
}
