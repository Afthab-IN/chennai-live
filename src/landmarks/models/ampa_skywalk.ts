// Ampa Skywalk (relaunched as Ampa Skyone in 2023), Nelson Manickam Road at Poonamallee High Road, Aminjikarai: opened
// on 28 September 2009 by Ampa Housing Development on a three-acre plot on the bank of the Cooum, about 6.5 lakh sq ft
// in all (3.15 lakh sq ft of shops), a seven-screen multiplex whose 25 m "skywalk" joins the ticket counters to the
// screens (the bridge the mall was named for; it is inside the building and is not drawn), the F3 food court, a small
// boutique hotel and an eight-level car park. Renovated through 2023 and relaunched as Ampa Skyone (soft launch
// September 2023): the colourful tiled front of 2009 became a dark box with a screen of vertical fins.
//
// MAPPED: this is an "inside" site (OSM w355458015, the mall building, with the mall area w393560243), so the model
// builds every building on it: the mall box and the Google footprints behind it o6d14dd56, o70ba0a3a, o21752ac5 (the
// 28 to 31 m service and car-park block on the river side) and o4c33e91c (an 8 m block). Frame: +z west towards Nelson
// Manickam Road (the front), -x north towards Poonamallee High Road and the Anna Arch flyover, -z east to the river.
// MEASURED (Google Open Buildings 2.5D, 2023): the main roof about 39 to 42 m, the oval skylight to about 48 m and a
// raised corner at the road junction to about 50 m; the rear block 28 to 31 m.
// ILLUSTRATED: the 2023 front from the developer's rendering on ampaskyone.com (a charcoal box with a full-height screen
// of metal fins over dark glass, framed display panels and a glazed corner entrance) and a Justdial photograph of the
// ground floor (the purple SKYONE panel over the KFC corner, charcoal cladding, red fascia); the raised corner with the
// AMPA letters; the roof (the white oval skylight, two large solar arrays, a round drum and plant) from the Google and
// Esri satellite views; the river-side block as plain concrete with open parking decks.
// Sources: Wikipedia "Ampa Skywalk" (opening, developer, areas, 25 m skywalk, seven screens, eight-level parking,
// hotel); ampaskyone.com (relaunch, rendering, tenants in 2026); Chennai Updates and Tamil Nadu Infra posts on X (under
// renovation January 2023, "complete overhaul" November 2023); Wikimedia Commons "Hampa Mall" (the 2009 front);
// Justdial photo gallery (old and new fronts); Google 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Modern, type Edge, type MKey, type V2, at, block, canopy, centreOf, clip, core, ellipse, facade, inset, mass, plant,
  rect, ringEdges, screen, sign, signBand, solar, subEdge, uplights, warm,
} from './_modern';

const ROOF = 39.5, PAR = 2.4, CORNER_TOP = 49.5;
const SKIN: MKey = 'black', FIN: MKey = 'darkSteel', PURPLE: MKey = 'purple';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2023);
  const mall = kit.feature(lm, 'w355458015')?.ring;
  if (!mall || mall.length < 3) return { group, notes: 'Ampa Skywalk footprint missing.' };
  const es = ringEdges(mall, 2);
  const front = es.find((e) => e.n[1] > 0.9);     // Nelson Manickam Road (west)
  const north = es.find((e) => e.n[0] < -0.9);    // Poonamallee High Road (north)
  const south = es.find((e) => e.n[0] > 0.9);
  const rear = es.find((e) => e.n[1] < -0.9);     // the river side (east)

  // ---------------------------------------------------------------- the dark box
  mass(M, mall, 0, ROOF, { body: SKIN, parapet: PAR, roof: 'concrete', coping: FIN, facade: null });
  if (front) finFace(M, front, true);
  if (north) finFace(M, north, true);
  if (south) finFace(M, south, false);
  if (rear) plainFace(M, rear);

  // ---------------------------------------------------------------- the raised corner at the road junction
  // the corner where the two street faces meet (the most north-west point: -x, +z)
  const corner = mall.reduce((b, p) => (p[1] - p[0] > b[1] - b[0] ? p : b), mall[0]);
  if (front && north) cornerTower(M, corner, front, north);

  // ---------------------------------------------------------------- the roof
  const c = centreOf(mall);
  const sky: V2 = [c[0] - 2, c[1] - 4];
  ovalSkylight(M, sky, 13.5, 10.0, ROOF + 0.05);
  // the two solar arrays either side of the skylight, as in the satellite views
  for (const r of [rect(-46, -26, -22, 30), rect(8, -16, 40, 34)]) {
    const rr = clip(clip(clip(clip(inset(mall, 4), 0, Math.min(r[0][0], r[2][0]), true), 0, Math.max(r[0][0], r[2][0]), false), 1, Math.min(r[0][1], r[2][1]), true), 1, Math.max(r[0][1], r[2][1]), false);
    if (rr.length >= 3) solar(M, rr, ROOF + 0.05, { share: 0.95, angle: Math.PI / 2 - 0.1 });
  }
  // a round drum over the south-west of the roof and plant along the river side
  drumCap(M, [30, 30], 6.5, ROOF);
  plant(M, rect(-40, -28, 40, -18), ROOF + 0.05, { density: 0.55, kinds: ['chiller', 'tower', 'ahu'], angle: 0 });
  core(M, -30, 26, 8, 6, ROOF, 4.5, { mat: 'darkConcrete' });
  core(M, 20, -12, 7, 6, ROOF, 4.5, { mat: 'darkConcrete' });

  // ---------------------------------------------------------------- the river-side block and the small block behind
  const rearIds = ['o6d14dd56', 'o70ba0a3a', 'o21752ac5'];
  for (const id of rearIds) {
    const f = byId(kit, lm, id);
    if (!f?.ring) continue;
    riverBlock(M, f.ring, f.bh ?? 29);
  }
  const small = byId(kit, lm, 'o4c33e91c');
  if (small?.ring) block(M, small.ring, small.bh ?? 8.1, 'plant');

  // ---------------------------------------------------------------- the main entrance on Nelson Manickam Road
  // (in the middle of the front, where the 2009 entrance was): a glass canopy on steel posts with a lit soffit
  if (front) {
    const um = front.len * 0.55;
    M.wallQuad(warm('glass'), front, um - 8, um + 8, 0.2, 9.8, 0.65);
    canopy(M, { ...front, a: at(front, 0, 0.6), b: at(front, front.len, 0.6) }, um - 9, um + 9, 6.2, 6.5, { glass: 'glass@0.4', posts: true, t: 0.3, drop: 0.4 });
    M.wallBox('lamp', front, um - 8.8, um + 8.8, 5.75, 5.85, 6.4, 0.6);
    // planters and bollards along the frontage
    for (let u = 6; u < front.len - 4; u += 9) {
      if (Math.abs(u - um) < 11) continue;
      const p = at(front, u, 2.6);
      M.G.box('darkGranite', p[0], 0.3, p[1], 2.4, 0.8, 1.2);
      M.G.box('green', p[0], 0.85, p[1], 2.1, 0.4, 0.9);
    }
    for (let u = 4; u < front.len - 2; u += 3.2) { const p = at(front, u, 5.2); M.G.post('darkSteel', p[0], p[1], -0.2, 0.9, 0.11, 0.11, 6); }
  }

  // ---------------------------------------------------------------- the drop-off on Nelson Manickam Road
  if (front) {
    for (let k = 0; k < 7; k++) {
      const p = at(front, 12 + k * 6.5, 7.5);
      M.fleet.car(k % 2 ? 'auto' : 'car', p[0], 0, p[1], front.t[0], front.t[1], (['busWhite', 'steel', 'black', 'busRed'] as MKey[])[k % 4]);
    }
  }
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Every building on the mapped site (OSM w355458015 and the Google footprints behind it) at its 2.5D height; '
      + 'the 2023 Skyone front of charcoal and metal fins, the SKYONE and AMPA signs and the roof are illustrated from the developer\'s rendering, a street photograph and satellite views. The skywalk itself is inside and not drawn.',
  };
}

/** A mapped feature by id or id prefix (satellite footprint ids are stored truncated). */
function byId(kit: Kit, lm: Landmark, id: string) {
  return kit.features(lm, (f) => f.id === id || f.id.startsWith(id + '-'))[0];
}

/**
 * A street face of the 2023 front: a black base with glazed shopfronts and framed display panels, then a full-height
 * screen of metal fins over dark glass (lit in bands at night) up to the parapet. full: the two street faces.
 */
function finFace(M: Modern, e: Edge, full: boolean) {
  const L = e.len;
  // the base: two floors of glazed shopfronts with a dark fascia
  facade(M, subEdge(e, 2, L - 2), 0.2, 5.4, { kind: 'shopfront', wall: SKIN, glass: 'glass', lit: warm('glass'), share: 0.9, fascia: 0.9, fasciaMat: 'black', pier: 6.5 });
  facade(M, subEdge(e, 2, L - 2), 5.8, 10.6, { kind: 'curtain', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.8, mode: 'retail', floor: 4.8, bay: 6, mullion: 2, frame: 'black', band: 0.5, spandrel: 'black' });
  M.wallBox('black', e, 0, L, 10.6, 12.0, 0.6);
  // the upper floors: dark glass behind the fin screen
  facade(M, subEdge(e, 1.5, L - 1.5), 12.0, ROOF, { kind: 'curtain', glass: 'darkGlass', lit: warm('darkGlass'), share: full ? 0.42 : 0.3, mode: 'retail', floor: 5.5, bay: 7, mullion: 0, band: 1.0, spandrel: 'black' });
  // the fins: deep vertical blades every 1.2 m, a little lighter than the skin (they catch the light by day and glow faintly at night)
  const finMat: MKey = full ? 'darkSteel@0.3' : FIN;
  const n = Math.round((L - 3) / (full ? 1.6 : 2.6));
  const key = M.unit('fin', finMat);
  for (let k = 0; k <= n; k++) {
    const u = 1.5 + ((L - 3) * k) / n;
    const p = at(e, u, 0.05);
    M.onWall(key, p[0], 12.0, p[1], e.n, 0.22, ROOF + PAR - 12.0 + 0.4, 0.9);
  }
  // framed display panels on the base (lit posters) and a generic sign band at the first floor
  if (full) {
    for (let u = 16; u < L - 12; u += 22) screen(M, e, u, 6.0, 6.5, 4.2, { mat: (['white@0.8', 'paintPink@0.8', 'paintOrange@0.8'] as MKey[])[Math.floor(u / 22) % 3], off: 0.62 });
    signBand(M, e, 3, L - 3, 4.6, 0.8, { back: null, off: 0.62 });
    uplights(M, e, 2, L - 2, 0, 3.6);
  }
}

/** The river-side (east) face: black cladding with a few windows and service doors. */
function plainFace(M: Modern, e: Edge) {
  const L = e.len;
  for (let u = 6; u < L - 6; u += 18) M.wallQuad('darkSteel', e, u, u + 5, 0, 4.6, 0.05);
  facade(M, subEdge(e, 4, L - 4), 14, ROOF - 3, { kind: 'ribbon', wall: SKIN, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.35, mode: 'office', floor: 5.5, band: 1.6, bay: 8 });
}

/**
 * The raised corner at the junction of the two roads: a black box rising above the parapet with AMPA in gold letters
 * on both street faces, and the glazed corner entrance at its foot with the purple SKYONE panel over it.
 */
function cornerTower(M: Modern, c: V2, fr: Edge, no: Edge) {
  // the corner box: 16 m along the front, 11 m along the north face, from the roof up
  const ua = Math.hypot(c[0] - fr.a[0], c[1] - fr.a[1]) < 1 ? 0 : fr.len;
  const ub = Math.hypot(c[0] - no.a[0], c[1] - no.a[1]) < 1 ? 0 : no.len;
  const along = (e: Edge, u0: number, d: number): V2 => at(e, u0 === 0 ? d : e.len - d, 0);
  const p1 = along(fr, ua, 16), p2 = along(no, ub, 11);
  const p3: V2 = [p1[0] + (p2[0] - c[0]), p1[1] + (p2[1] - c[1])];
  const box: V2[] = [c, p1, p3, p2];
  mass(M, box, ROOF - 3, CORNER_TOP, { body: 'black', parapet: 0.6, roof: 'concrete', coping: FIN, base: ROOF - 3.5, facade: null });
  // AMPA on both street faces of the box, in gold, lit warm at night
  for (const [e, u0] of [[fr, ua], [no, ub]] as [Edge, number][]) {
    const d = e === fr ? 8 : 5.5;
    const um = u0 === 0 ? d : e.len - d;
    sign(M, 'AMPA', { at: at(e, um, 0.05), y: ROOF + 2.6, n: e.n, h: 3.2, depth: 0.3, mat: 'gold@0.85', spacing: 1.4 });
  }
  // the glazed corner entrance and the purple SKYONE panel over it (as photographed on the ground floor)
  const ue = ua === 0 ? 9 : fr.len - 9;
  M.wallQuad(warm('glass'), fr, ue - 6, ue + 6, 0.2, 5.2, 0.7);
  M.wallBox('red', fr, ue - 7, ue + 7, 5.4, 6.6, 1.6, 0.6);
  M.wallBox(PURPLE, fr, ue - 6.5, ue + 6.5, 7.0, 11.2, 0.4, 0.62);
  sign(M, 'SKYONE', { at: at(fr, ue + 0.6, 1.02), y: 7.7, n: fr.n, h: 2.0, depth: 0.2, mat: 'white@0.95' });
  sign(M, 'AMPA', { at: at(fr, ue + 0.6, 1.02), y: 10.0, n: fr.n, h: 0.75, depth: 0.15, mat: 'white@0.95' });
  // its lit soffit
  M.wallBox('lamp', fr, ue - 6.8, ue + 6.8, 5.3, 5.42, 1.5, 0.62);
}

/** The white oval skylight over the atrium: a low drum and a ribbed white dome with a glass crown. */
function ovalSkylight(M: Modern, c: V2, rx: number, rz: number, y: number) {
  const n = 28;
  M.G.walls('offwhite', ellipse(c, rx, rz, n), y - 0.3, y + 1.6);
  const rings = 5, h = 6.0;
  for (let k = 0; k < rings; k++) {
    const t0 = k / rings, t1 = (k + 1) / rings;
    const r0 = Math.cos((t0 * Math.PI) / 2), r1 = Math.cos((t1 * Math.PI) / 2);
    const y0 = y + 1.6 + Math.sin((t0 * Math.PI) / 2) * h, y1 = y + 1.6 + Math.sin((t1 * Math.PI) / 2) * h;
    const A = ellipse(c, rx * r0, rz * r0, n), B = ellipse(c, rx * Math.max(0.03, r1), rz * Math.max(0.03, r1), n);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      M.G.quad(k >= rings - 2 ? 'glass@0.45' : 'white@0.35', [A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]], [A[i][0] - c[0], 1.5, A[i][1] - c[1]]);
    }
  }
  // ribs
  const base = ellipse(c, rx, rz, 14);
  for (const p of base) M.G.beam('steel', [p[0], y + 1.65, p[1]], [c[0] + (p[0] - c[0]) * 0.2, y + 1.6 + h * 0.95, c[1] + (p[1] - c[1]) * 0.2], 0.18, 0.18);
}

/** A low round drum with a flat cap on the roof. */
function drumCap(M: Modern, c: V2, r: number, y: number) {
  M.G.walls('offwhite', ellipse(c, r, r, 18), y - 0.3, y + 3.2);
  M.G.prism('steel', ellipse(c, r + 0.3, r + 0.3, 18), y + 3.2, y + 3.6);
}

/** The river-side block: plain concrete with open parking decks (the eight-level car park). */
function riverBlock(M: Modern, r: V2[], h: number) {
  const g = M.under(r);
  mass(M, r, g.mid, g.mid + h, { body: 'darkConcrete', parapet: 1.1, roof: 'concrete', coping: 'concrete', facade: { kind: 'parking', wall: 'concrete', floor: 3.4, bay: 7 } });
  plant(M, inset(r, 1.5), g.mid + h + 0.05, { density: 0.3, kinds: ['tank', 'ahu'] });
}
