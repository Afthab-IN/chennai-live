// The Marina Mall, Rajiv Gandhi Salai (OMR), Egattur: opened on 15 February 2019 (OMR Mall Developers, on land of
// Syed Abdul Kader and family), about 5.5 lakh sq ft of shops over three basement parking floors, six shopping and
// entertainment floors and an office floor, with the 8-screen INOX, a food court and a trampoline park on the fifth
// floor terrace. The in-mall hotel (opened in 2019 as Regenta Central RS, now Hotel RS) is a slab of about 120 rooms
// that rises out of the south side of the mall.
//
// MAPPED: OSM way w1040126396 is the whole complex (mall and hotel) and its outline is used as is ("self"
// suppression: only that building is dropped from the tiles). Frame: +x east, +z south; OMR runs north-south about
// 60 m west of the front (-x), across the lawn.
// MEASURED (Google Open Buildings 2.5D, 2023, sampled on a 2 m grid): the hotel slab about 60 to 70 m at its west end
// falling to about 45 m at its east end (drawn 64 m, with the rooftop lounge to 68.5 m, and 54 m); the mall's front
// block and middle 27 to 30 m; the north part 15 to 16 m and the north-east 9 m; the south-east part 20 m. OSM's ten
// levels (31.6 m) is not used for the hotel.
// ILLUSTRATED (from the Wikimedia Commons photograph "Marina Mall Chennai", the developer's rendering and the satellite
// views): the white rounded mall front with its stacked tenant sign panels, the full-height glass atrium entrance under
// the cantilevered diamond-grid glass canopy on two tall branching steel columns, THE MARINA MALL letters over the
// doors, the long diamond-grid glass skylight over the mall street, solar panels and plant on the roofs, the white
// hotel slab with blue glass window bands, its rooftop lounge and aviation lights, the drop-off and palms on the lawn.
// The hotel's own sign is left off (it has been renamed and the new sign is not confirmed).
// Sources: Wikipedia "The Marina Mall Chennai" (opening, floors, anchors, INOX, Regenta Central RS); SCAI portfolio
// page (GLA 5,32,680 sq ft, three basements, rendering); hotel listings (120 rooms over 10 floors, rooftop restaurant);
// Deccan Chronicle, 23 Nov 2017 ("a unique wavy glass facade" at the atrium); Google 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type MKey, type V2, type V3, at, aviationRoof, clip, core, edgeOf, facade, inset, mass, plant,
  rect, ringEdges, sign, solar, subEdge, uplights, warm,
} from './_modern';

const FRONT_TOP = 27.5, MID_TOP = 28.2, NORTH_TOP = 16.0, NE_TOP = 9.5, SE_TOP = 20.0, REAR_TOP = 14.0;
const HOTEL_W = 64.0, HOTEL_E = 54.0;
const WHITE: MKey = 'white';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2019);
  const ring = kit.feature(lm, 'w1040126396')?.ring ?? kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Marina Mall footprint missing.' };
  const box = (x0: number, x1: number, z0: number, z1: number) => clip(clip(clip(clip(ring, 0, x0, true), 0, x1, false), 1, z0, true), 1, z1, false);
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const xW = Math.min(...xs), xE = Math.max(...xs), zN = Math.min(...zs), zS = Math.max(...zs);

  // ---------------------------------------------------------------- the podium, zone by zone (2.5D heights)
  const XF = -46, ZA = -21, ZB = 13, XH = 2, XR = 50, XNE = 12;
  const zones: { r: V2[]; top: number; body: MKey }[] = [
    { r: box(XF, XR, ZA, ZB), top: MID_TOP, body: WHITE },
    { r: box(XF, XNE, -1e3, ZA), top: NORTH_TOP, body: WHITE },
    { r: box(XNE, 1e3, -1e3, ZA), top: NE_TOP, body: 'offwhite' },
    { r: box(XF, XH, ZB, 1e3), top: MID_TOP, body: WHITE },
    { r: box(XH, 1e3, ZB, 1e3), top: SE_TOP, body: WHITE },
    { r: box(XR, 1e3, ZA, ZB), top: REAR_TOP, body: 'offwhite' },
  ];
  for (const z of zones) {
    if (z.r.length < 3) continue;
    mass(M, z.r, 0, z.top, { body: z.body, parapet: 1.1, roof: 'concrete', coping: 'white', facade: null });
    for (const e of ringEdges(z.r, 3)) {
      // only the outer faces (on the mapped outline) get windows and bands
      if (!onOutline(e, ring)) continue;
      sideFace(M, e, z.top);
    }
  }
  // the white front block with its rounded north-west corner
  const front = frontBlock(ring, XF);
  if (front.length >= 3) {
    mass(M, front, 0, FRONT_TOP, { body: WHITE, parapet: 1.4, roof: 'concrete', coping: 'white', facade: null });
    frontFaces(M, front, ring);
  }

  // ---------------------------------------------------------------- the entrance atrium and its canopy
  // the entrance sits in the notch of the west face, a little north of the middle (the 2.5D high spot)
  const ent = entranceEdge(ring);
  if (ent) entrance(M, ent);

  // ---------------------------------------------------------------- the hotel slab
  const hotel = rect(XF - 4, 22, XH, Math.min(zS - 1.5, 49));
  hotelSlab(M, hotel);

  // ---------------------------------------------------------------- roofs: the diamond-grid skylight, solar, plant
  diamondSkylight(M, [[XF + 2, -10], [XR - 6, -10]], 13, MID_TOP + 0.9, 3.4);
  const north = box(XF + 3, XNE - 3, zN + 3, ZA - 3);
  if (north.length >= 3) solar(M, north, NORTH_TOP + 0.05, { share: 0.9 });
  const ne = box(XNE + 3, xE - 4, zN + 3, ZA - 3);
  if (ne.length >= 3) solar(M, ne, NE_TOP + 0.05, { share: 0.8 });
  const se = box(XH + 4, xE - 4, ZB + 4, 1e3);
  if (se.length >= 3) plant(M, inset(se, 2), SE_TOP + 0.05, { density: 0.45, kinds: ['chiller', 'ahu', 'tower'] });
  plant(M, rect(10, ZA + 4, XR - 4, -14), MID_TOP + 0.05, { density: 0.35, kinds: ['ahu', 'ahu', 'chiller'] });
  plant(M, rect(10, -4, XR - 4, ZB - 3), MID_TOP + 0.05, { density: 0.45, kinds: ['chiller', 'tower', 'ahu'] });
  const rear = box(XR + 2, 1e3, ZA + 2, ZB - 2);
  if (rear.length >= 3) plant(M, rear, REAR_TOP + 0.05, { density: 0.5, kinds: ['tower', 'tank', 'ahu'] });
  core(M, -20, -6, 8, 6, MID_TOP, 4.2);
  core(M, 30, 4, 7, 6, MID_TOP, 4.2);

  // ---------------------------------------------------------------- the lawn side: drop-off and palms
  const grove = new Grove(kit, lm, 19);
  for (let z = zN + 4; z < zS - 2; z += 9) {
    if (Math.abs(z - 3) < 16) continue;
    grove.palm(xW - 6.5 - (Math.round(z) % 2) * 1.5, z, 8 + M.rand() * 3);
  }
  for (let k = 0; k < 6; k++) {
    const z = -14 + k * 5.5;
    M.fleet.car(k % 3 === 1 ? 'auto' : 'car', xW - 15, 0, z, 0, 1, (['busWhite', 'steel', 'black', 'busRed'] as MKey[])[k % 4]);
  }
  grove.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Outline from OSM w1040126396; heights from Google 2.5D (hotel slab about 64 m falling to 54 m, mall 27 to 28 m, '
      + 'north and south-east parts 16 and 20 m). The white front, the glass atrium and canopy, the skylight, the hotel slab and the signs are illustrated from photographs, the rendering and satellite views.',
  };
}

/** Is an edge of a clipped zone part of the mapped outline (not a cut through the inside)? */
function onOutline(e: Edge, ring: V2[]): boolean {
  const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dz) / (L2 || 1)));
    if (Math.hypot(a[0] + dx * t - m[0], a[1] + dz * t - m[1]) < 0.6) return true;
  }
  return false;
}

/** The front block: the west strip of the outline with its north-west corner rounded off. */
function frontBlock(ring: V2[], xf: number): V2[] {
  const strip = clip(ring, 0, xf, false);
  if (strip.length < 3) return strip;
  // round the north-west corner: the run of points inside the corner square is replaced by an arc of radius R
  const xs = strip.map((p) => p[0]), zs = strip.map((p) => p[1]);
  const R = 11, c: V2 = [Math.min(...xs) + R, Math.min(...zs) + R];
  const inCorner = (p: V2) => p[0] < c[0] - 0.01 && p[1] < c[1] - 0.01;
  const n = strip.length;
  let start = -1;
  for (let i = 0; i < n; i++) if (inCorner(strip[i]) && !inCorner(strip[(i - 1 + n) % n])) { start = i; break; }
  if (start < 0) return strip;
  const out: V2[] = [];
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    if (inCorner(strip[i])) continue;
    out.push(strip[i]);
  }
  // out runs from the first point after the corner round to the last point before it; the arc closes the gap
  const prev = out[out.length - 1];
  const arc: V2[] = [];
  for (let k = 0; k <= 8; k++) { const a = Math.PI + (k / 8) * (Math.PI / 2); arc.push([c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R]); }
  // the arc runs from the west point to the north point; reverse it if the outline arrives from the north side
  const dWest = Math.hypot(prev[0] - arc[0][0], prev[1] - arc[0][1]), dNorth = Math.hypot(prev[0] - arc[8][0], prev[1] - arc[8][1]);
  if (dNorth < dWest) arc.reverse();
  return [...out, ...arc];
}

/** The west entrance edge: the notch in the middle of the west face (the shortest west-facing edge near z = 0). */
function entranceEdge(ring: V2[]): Edge | null {
  const es = ringEdges(ring, 2).filter((e) => e.n[0] < -0.7 && Math.abs((e.a[1] + e.b[1]) / 2) < 25);
  if (!es.length) return null;
  const e = es.sort((a, b) => Math.abs((a.a[1] + a.b[1]) / 2 - 2) - Math.abs((b.a[1] + b.b[1]) / 2 - 2))[0];
  // a straight entrance face 26 m wide centred on the notch, facing west
  const zc = (e.a[1] + e.b[1]) / 2 + 2, x = Math.min(e.a[0], e.b[0]) - 1.2;
  return edgeOf([x, zc + 13], [x, zc - 13], [x - 10, zc]);
}

/** Plain outer faces of the podium: white with a horizontal band per floor, glazing on the upper floors, doors. */
function sideFace(M: Modern, e: Edge, top: number) {
  if (e.len < 4) return;
  const L = e.len;
  // floor bands
  for (let y = 5.5; y < top - 1; y += 5.5) M.wallBox('offwhite', e, 0, L, y - 0.25, y + 0.25, 0.18);
  // a long glass band on the upper floors and shop doors on the south and east sides
  if (top > 18 && L > 16) facade(M, subEdge(e, 4, L - 4), top - 9.5, top - 2.5, { kind: 'ribbon', wall: WHITE, glass: 'glassBlue', lit: warm('glassBlue'), share: 0.6, mode: 'retail', floor: 3.5, band: 0.5, bay: 6, margin: 0.3 });
  for (let u = 8; u < L - 8; u += 24) M.wallQuad('darkSteel', e, u, u + 5, 0, 4.6, 0.05);
}

/** The west faces of the front block: stacked tenant sign panels on white, glass at the foot, uplights. */
function frontFaces(M: Modern, r: V2[], ring: V2[]) {
  for (const e of ringEdges(r, 1.5)) {
    // the west faces and the rounded north-west corner (the cut along x = -46 faces east and is skipped)
    if (e.n[0] > -0.3 && !(e.n[1] < -0.6 && onOutline(e, ring)) && !(e.n[1] < -0.6 && e.len < 3)) continue;
    const L = e.len;
    // shop glass at the foot
    facade(M, subEdge(e, 0.8, L - 0.8), 0.3, 5.6, { kind: 'shopfront', wall: WHITE, glass: 'glass', lit: warm('glass'), share: 0.9, fascia: 1.0, fasciaMat: 'white', pier: 6 });
    // the stacked tenant sign panels (generic lit boxes, no names) on the floors above, as in the photograph
    if (L > 1.8) {
      const cols = Math.max(1, Math.floor((L - 2) / 6.5));
      const w = L > 6 ? (L - 2) / cols : L - 0.6;
      const m0 = L > 6 ? 1 : 0.3;
      const mats: MKey[] = ['red@0.8', 'white@0.8', 'paintYellow@0.8', 'paintBlue@0.8', 'paintGreen@0.8', 'sign', 'paintOrange@0.8', 'boxBlue@0.8'];
      for (let row = 0; row < 4; row++) {
        for (let c = 0; c < cols; c++) {
          if (M.rand() < 0.22) continue;
          const u0 = m0 + c * w + (L > 6 ? 0.6 : 0.1), u1 = m0 + (c + 1) * w - (L > 6 ? 0.6 : 0.1), y0 = 7.5 + row * 4.6;
          M.wallBox('darkSteel', e, u0 - 0.15, u1 + 0.15, y0 - 0.15, y0 + 2.75, 0.18);
          M.wallBox(mats[Math.floor(M.rand() * mats.length)], e, u0, u1, y0, y0 + 2.6, 0.12, 0.2);
        }
      }
    }
    M.wallQuad('white@0.3', e, 0, L, 5.8, FRONT_TOP + 1.4, 0.03);
    uplights(M, e, 1, L - 1, 0, 6);
  }
}

/**
 * The entrance: a full-height glass atrium face, the entrance canopy over the doors with THE MARINA MALL on it, and the
 * big cantilevered roof at the top: a shallow wave of diamond glass panels on a steel grid held by two tall branching
 * columns that stand in front.
 */
function entrance(M: Modern, e: Edge) {
  const L = e.len, uc = L / 2;
  // the atrium box behind the glass, rising a little above the front block
  const back = at(e, 0, -16), back2 = at(e, L, -16);
  const atr: V2[] = [e.a, e.b, back2, back];
  mass(M, atr, 0, 33.0, { body: 'white', parapet: 0.6, roof: 'concrete', coping: 'white', facade: null, base: -1.5 });
  facade(M, subEdge(e, 2.5, L - 2.5), 0.3, 32.5, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.95, mode: 'retail', floor: 5.4, bay: 3.2, mullion: 1.6, frame: 'steel', band: 0.35, spandrel: 'steel', off: 0.08 });
  // the white side jambs of the atrium
  M.wallBox('white', e, 0, 2.6, -0.5, 33.6, 0.9);
  M.wallBox('white', e, L - 2.6, L, -0.5, 33.6, 0.9);
  // the entrance canopy over the doors and the name on its fascia (gold letters, lit warm at night)
  const ce = { ...e, a: at(e, 0, 0.1), b: at(e, L, 0.1) };
  M.wallBox('darkSteel', ce, uc - 9.5, uc + 9.5, 5.6, 6.6, 4.0);
  M.wallBox('lamp', ce, uc - 9.3, uc + 9.3, 5.5, 5.62, 3.8);
  sign(M, 'THE MARINA MALL', { at: at(e, uc, 4.12), y: 5.75, n: e.n, h: 0.75, depth: 0.12, mat: 'gold@0.85', maxW: 17 });
  M.wallQuad(warm('glass'), e, uc - 7, uc + 7, 0.2, 5.4, 0.12);
  // the big wave roof: a grid of diamond glass panels on a steel frame, 42 m wide, reaching 13 m out at 31 m
  const W = 42, D = 13, y0 = 31.2;
  const P = (u: number, d: number): V3 => {
    const p = at(e, uc + u, d);
    const wave = 1.3 * Math.cos((u / W) * Math.PI * 2) * (d / D) + 1.6 * (d / D);
    return [p[0], y0 + wave, p[1]];
  };
  const nu = 12, nd = 4;
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nd; j++) {
      const u0 = -W / 2 + (W * i) / nu, u1 = -W / 2 + (W * (i + 1)) / nu, d0 = -2 + ((D + 2) * j) / nd, d1 = -2 + ((D + 2) * (j + 1)) / nd;
      const um = (u0 + u1) / 2, dm = (d0 + d1) / 2;
      // each cell is two diamond facets in glass round a steel cross
      M.G.quad((i + j) % 2 ? 'glass@0.4' : 'glassBlue@0.35', P(um, d0), P(u1, dm), P(um, d1), P(u0, dm), [0, 1, 0], true);
      for (const [a, b] of [[P(u0, dm), P(um, d0)], [P(um, d0), P(u1, dm)], [P(u1, dm), P(um, d1)], [P(um, d1), P(u0, dm)]] as [V3, V3][]) M.G.beam('white', a, b, 0.22, 0.22);
      M.G.triF('white', P(u0, d0), P(um, d0), P(u0, dm), [0, 1, 0], true);
      M.G.triF('white', P(um, d0), P(u1, d0), P(u1, dm), [0, 1, 0], true);
      M.G.triF('white', P(u1, dm), P(u1, d1), P(um, d1), [0, 1, 0], true);
      M.G.triF('white', P(u0, dm), P(um, d1), P(u0, d1), [0, 1, 0], true);
    }
  }
  // the roof's white edge beam
  for (let i = 0; i < nu; i++) {
    const u0 = -W / 2 + (W * i) / nu, u1 = -W / 2 + (W * (i + 1)) / nu;
    const a = P(u0, D), b = P(u1, D);
    M.G.beam('white', [a[0], a[1] - 0.4, a[2]], [b[0], b[1] - 0.4, b[2]], 0.5, 0.9);
  }
  // the two tall columns in front of the atrium and their branching struts up to the roof
  for (const s of [-1, 1]) {
    const base = at(e, uc + s * 8.5, 7.5);
    const top: V3 = [base[0], 22.5, base[1]];
    M.G.post('steel', base[0], base[1], -0.3, 22.5, 0.75, 0.55, 12);
    for (const [du, dd] of [[-6, 3], [6, 3], [0, 6.5], [-4, -4], [4, -4]] as [number, number][]) {
      const q = P(s * 8.5 + du, 7.5 + dd);
      M.G.beam('steel', top, [q[0], q[1] - 0.3, q[2]], 0.3, 0.3);
    }
    // the ring brackets on the column, as in the photograph
    for (const y of [9, 13, 17]) M.G.post('white', base[0], base[1], y, y + 0.3, 1.1, 1.1, 10);
  }
  // glass edge strips on the atrium sides that glow at night
  for (const u of [2.6, L - 2.6]) { const p = at(e, u, 0.95); M.G.beam('white@0.9', [p[0], 0.2, p[1]], [p[0], 33.0, p[1]], 0.18, 0.18); }
}

/** The hotel slab: white with blue glass window bands, lit rooms at night, a crown band, the rooftop lounge. */
function hotelSlab(M: Modern, r: V2[]) {
  const xs = r.map((p) => p[0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), zs = r.map((p) => p[1]), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const xm = x0 + (x1 - x0) * 0.52;
  const west = rect(x0, z0, xm, z1), east = rect(xm, z0 + 1.5, x1, z1);
  const room = { kind: 'ribbon' as const, wall: WHITE, glass: 'glassBlue' as MKey, lit: warm('glassBlue'), share: 0.5, mode: 'home' as const, floor: 3.4, band: 1.25, bay: 4.2, margin: 1.4, spandrel: WHITE };
  for (const [rr, top] of [[west, HOTEL_W], [east, HOTEL_E]] as [V2[], number][]) {
    mass(M, rr, MID_TOP - 1, top, { body: WHITE, parapet: 1.3, roof: 'concrete', coping: 'white', facade: null, base: MID_TOP - 1.5 });
    for (const e of ringEdges(rr, 2)) {
      facade(M, e, MID_TOP + 1.2, top - 1.0, room);
      // white vertical fins at the corners
      M.wallBox('white', e, 0, 1.2, MID_TOP, top + 1.3, 0.5);
      M.wallBox('white', e, e.len - 1.2, e.len, MID_TOP, top + 1.3, 0.5);
    }
    plant(M, inset(rr, 3), top + 0.05, { density: 0.25, kinds: ['ahu', 'tank', 'chiller'] });
  }
  // the rooftop lounge on the west half: a glass pavilion under a white flat roof
  const lounge = rect(x0 + 3, z0 + 4, xm - 8, z1 - 4);
  M.G.walls(warm('glass'), lounge, HOTEL_W + 0.1, HOTEL_W + 3.6);
  M.G.prism('white', inset(lounge, -1.2), HOTEL_W + 3.6, HOTEL_W + 4.3);
  for (const p of lounge) M.G.post('white', p[0], p[1], HOTEL_W, HOTEL_W + 3.6, 0.2, 0.2, 6);
  // the lift core above the east half and the aviation lights at the top corners
  core(M, (xm + x1) / 2, (z0 + z1) / 2, 8, 6, HOTEL_E, 4.5, { mat: 'white' });
  aviationRoof(M, west, HOTEL_W + 4.3);
  // a lit band under the west roof line
  for (const e of ringEdges(west, 2)) {
    const a = at(e, 0, 0.55), b = at(e, e.len, 0.55);
    M.G.beam('paintBlue@0.9', [a[0], HOTEL_W - 0.4, a[1]], [b[0], HOTEL_W - 0.4, b[1]], 0.2, 0.2);
  }
}

/** A long glass skylight over the mall street: a low vault of diamond panels on white ribs. */
function diamondSkylight(M: Modern, line: V2[], w: number, y: number, rise: number) {
  const [a, b] = line;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, nx = -tz, nz = tx;
  const P = (s: number, v: number): V3 => {
    const off = (v - 0.5) * w, yy = y + rise * Math.sin(Math.PI * v);
    return [a[0] + tx * s + nx * off, yy, a[1] + tz * s + nz * off];
  };
  // the kerb
  const k0 = P(0, 0), k1 = P(L, 0), k2 = P(L, 1), k3 = P(0, 1);
  M.G.walls('white', [[k0[0], k0[2]], [k1[0], k1[2]], [k2[0], k2[2]], [k3[0], k3[2]]], y - 1.0, y + 0.1);
  const ns = Math.round(L / 5), nv = 4;
  for (let i = 0; i < ns; i++) {
    for (let j = 0; j < nv; j++) {
      const s0 = (L * i) / ns, s1 = (L * (i + 1)) / ns, v0 = j / nv, v1 = (j + 1) / nv, sm = (s0 + s1) / 2, vm = (v0 + v1) / 2;
      M.G.quad('glassBlue@0.35', P(sm, v0), P(s1, vm), P(sm, v1), P(s0, vm), [0, 1, 0], true);
      M.G.triF('glass@0.3', P(s0, v0), P(sm, v0), P(s0, vm), [0, 1, 0], true);
      M.G.triF('glass@0.3', P(sm, v0), P(s1, v0), P(s1, vm), [0, 1, 0], true);
      M.G.triF('glass@0.3', P(s1, vm), P(s1, v1), P(sm, v1), [0, 1, 0], true);
      M.G.triF('glass@0.3', P(s0, vm), P(sm, v1), P(s0, v1), [0, 1, 0], true);
      for (const [p, q] of [[P(s0, vm), P(sm, v0)], [P(sm, v0), P(s1, vm)], [P(s1, vm), P(sm, v1)], [P(sm, v1), P(s0, vm)]] as [V3, V3][]) {
        M.G.beam('white', [p[0], p[1] + 0.06, p[2]], [q[0], q[1] + 0.06, q[2]], 0.14, 0.14);
      }
    }
  }
  // the gable ends
  for (const s of [0, L]) {
    for (let j = 0; j < 8; j++) M.G.triF('glass@0.3', P(s, 0.5), P(s, j / 8), P(s, (j + 1) / 8), [tx * (s ? 1 : -1), 0, tz * (s ? 1 : -1)]);
  }
}
