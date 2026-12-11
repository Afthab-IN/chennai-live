// Nexus Vijaya Mall (formerly Forum Vijaya Mall), NSK Salai (Arcot Road), Vadapalani: built by the Prestige Group with
// Vijaya Productions and opened in 2013 (launched 1 May 2013 per Homes247); renamed Nexus Vijaya after Nexus Malls took
// it over. About 650,000 sq ft of shops on four levels (1.68 million sq ft super built-up with the car park), the
// PVR Palazzo multiplex with an IMAX screen, and parking in the basement and a multi-level car park.
//
// MAPPED: the footprint is OSM way w355637768 (with its two notches where the middle of the building is narrower);
// the record's ground and frame (+x north, +z east). Arcot Road and the elevated Line 4 viaduct run past the south
// end; the Vadapalani Line 4 station (w1558764581) is south-east of the mall and the Line 2 station (w355105889) about
// 200 m east, joined to each other by a skywalk (w1558764580). Neither is joined to the mall: OSM and visitors' reports
// show only a street-level entrance on Arcot Road towards the stations, so no bridge is drawn.
// MEASURED: Google Open Buildings 2.5D gives 47.8 m as the 80th-percentile roof height; the tall north block (about 40%
// of the footprint) carries it. OSM's five levels (16.1 m) are too low and are not used.
// ILLUSTRATED (from photographs and the Esri satellite view): the lower south block (roof 25 m) with blue-green glass
// on Arcot Road under the wide curved canopy on two tall white columns, the purple NEXUS VIJAYA panel over the main
// entrance and the two purple banners; the oval glass drum in the middle (30 m) with its purple banner; the tall cream
// north block (the car park and services, 47 m) with its horizontal window slots and the red strip with blue glass;
// solar panels and plant on the roofs; the night colours (purple-lit soffit, warm glass, lit signs).
// Sources: Wikipedia "Nexus Vijaya Mall" (developer, 650,000 sq ft, four retail floors, PVR Palazzo with IMAX, basement
// and MLCP parking); Live Chennai (2013 launch, 16,75,264 sq ft super built-up); Nexus Select Trust photographs of the
// facade and entrances; Wikimedia Commons "FVM JN ROAD VIEW" (the three parts of the building); Esri World Imagery for
// the roof; Google 2.5D for the height.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Modern, type Edge, type Facade, type MKey, type V2, type V3, at, clip, ellipse, facade, inset, mass, plant, ringEdges,
  sign, solar, subEdge, uplights, warm, core,
} from './_modern';

const S_ROOF = 25.0, D_TOP = 30.0, N_ROOF = 46.6;
const CREAM: MKey = 'cream', PURPLE: MKey = 'paintViolet';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2013);
  const ring = kit.feature(lm, 'w355637768')?.ring ?? kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Nexus Vijaya footprint missing.' };
  // the narrow middle (the drum) between the notches; the south block towards Arcot Road (-x), the tall north block (+x)
  const mid = notchSpan(ring) ?? [2.6, 23.9];
  const south = clip(ring, 0, mid[0], false), north = clip(ring, 0, mid[1], true);

  // ---------------------------------------------------------------- south block (the mall floors)
  const glass: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.85, mode: 'retail', floor: 5.2, bay: 4.6, mullion: 1.55, frame: 'steel', band: 0.7, spandrel: 'steel' };
  if (south.length >= 3) {
    mass(M, south, 0, S_ROOF, { body: 'cladding', parapet: 1.2, roof: 'concrete', coping: 'steel', facade: null });
    for (const e of ringEdges(south, 2)) {
      if (e.n[0] < -0.9 && e.len > 30) {
        arcotFront(M, e, glass);
      } else if (e.n[1] > 0.9 && e.len > 18 && e.len <= 30) {
        // the shorter east face next to the drum: glass bays between cladding piers, a door at the foot
        for (let u = 3; u + 9 < e.len - 1; u += 12) facade(M, subEdge(e, u, u + 9), 0.3, S_ROOF - 0.8, { ...glass, share: 0.75 });
        for (let u = 0; u < e.len; u += 12) M.wallBox('cladding', e, u, Math.min(e.len, u + 3), -0.2, S_ROOF + 0.2, 0.4);
      } else if (e.n[1] > 0.9 && e.len > 30) {
        // the east side: glass for the first bays from the corner on Arcot Road, then cladding with a glass strip
        facade(M, subEdge(e, 0, Math.min(e.len, 42)), 0.3, S_ROOF - 0.8, glass);
        // then glass bays between cladding piers, with shop doors at the foot
        for (let u = 48; u + 12 < e.len - 2; u += 18) facade(M, subEdge(e, u, u + 12), 0.3, S_ROOF - 0.8, { ...glass, share: 0.75 });
        for (let u = 45; u < e.len - 2; u += 18) M.wallBox('cladding', e, u, u + 3, -0.2, S_ROOF + 0.2, 0.4);
        uplights(M, e, 3, 42, 0, 6);
      } else if (e.n[1] < -0.9 && e.len > 30) {
        // the west side towards the Green Park hotel: cladding, a high window band, service doors
        facade(M, subEdge(e, 6, e.len - 6), S_ROOF - 7, S_ROOF - 3, { kind: 'ribbon', wall: 'cladding', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, floor: 4, band: 0.5, bay: 8 });
        for (let u = 14; u < e.len - 10; u += 30) M.wallQuad('darkSteel', e, u, u + 6, 0, 4.6, 0.05);
      }
    }
    solar(M, inset(south, 3), S_ROOF + 0.05, { share: 0.75 });
    plant(M, inset(south, 6), S_ROOF + 0.05, { density: 0.25, kinds: ['ahu', 'chiller'] });
    // two white boxes on the roof (the cinema's projection and plant rooms)
    M.G.box('offwhite', -62, S_ROOF + 2, -12, 14, 4, 9);
    M.G.box('offwhite', -38, S_ROOF + 2, -10, 22, 4, 9);
  }

  // ---------------------------------------------------------------- the oval glass drum in the middle
  const dc: V2 = [(mid[0] + mid[1]) / 2, notchCentreZ(ring, mid)];
  const rx = (mid[1] - mid[0]) / 2 + 0.6, rz = notchHalfZ(ring, mid) + 1.0;
  drumOval(M, dc, rx, rz, D_TOP);

  // ---------------------------------------------------------------- north block (car park and services)
  if (north.length >= 3) {
    mass(M, north, 0, N_ROOF, { body: CREAM, parapet: 1.4, roof: 'concrete', coping: 'offwhite', facade: null });
    const slots: Facade = { kind: 'punched', wall: CREAM, glass: 'darkConcrete@0.3', lit: warm('darkGlass'), share: 0.25, mode: 'office', floor: 3.5, bay: 7.5, win: [5.8, 1.15], sillH: 1.4 };
    for (const e of ringEdges(north, 2)) {
      if (e.len < 8) continue;
      // retail glass on the two lowest floors where the block meets the street
      facade(M, e, 0.3, 9.6, { ...glass, floor: 4.6, share: 0.7 });
      facade(M, e, 10.2, N_ROOF - 0.8, slots);
      if (e.n[1] > 0.9) {
        // the red strip with blue glass up the east face
        const u = e.len * 0.36;
        M.wallBox('paintMaroon', e, u - 2.6, u + 2.6, 9.6, N_ROOF + 1.2, 0.35);
        M.wallQuad(warm('glassBlue'), e, u - 1.3, u + 1.3, 10.4, N_ROOF - 1.0, 0.42);
        sign(M, 'NEXUS', { at: at(e, e.len * 0.7, 0.05), y: N_ROOF - 7, n: e.n, h: 3.0, depth: 0.25, mat: 'white@0.9', panel: PURPLE, pad: 1.0 });
      }
    }
    const c = centre(north);
    core(M, c[0] - 18, c[1], 10, 7, N_ROOF, 5);
    core(M, c[0] + 22, c[1] - 6, 8, 6, N_ROOF, 4.5);
    solar(M, inset(north, 3), N_ROOF + 0.05, { share: 0.8 });
  }

  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w355637768 and the tall north block from Google 2.5D (47.8 m, 80th percentile); the lower '
      + 'south block, the oval drum, the Arcot Road canopy and the signs are illustrated from photographs. No metro bridge is mapped or drawn.',
  };
}

function centre(r: V2[]): V2 {
  let x = 0, z = 0;
  for (const p of r) { x += p[0]; z += p[1]; }
  return [x / r.length, z / r.length];
}

/** The x range of the narrow middle: between the notch corners on the two long sides (null if not found). */
function notchSpan(ring: V2[]): [number, number] | null {
  // the notch corners are the vertices that lie well inside the outline's z range on both sides
  const zs = ring.map((p) => p[1]);
  const zMin = Math.min(...zs), zMax = Math.max(...zs);
  const inner = ring.filter((p) => p[1] > zMin + 6 && p[1] < zMax - 6 && Math.abs(p[0]) < 60);
  if (inner.length < 2) return null;
  const xs = inner.map((p) => p[0]);
  return [Math.min(...xs) + 0.0, Math.max(...xs)];
}
function notchCentreZ(ring: V2[], mid: [number, number]): number {
  const [a, b] = notchZ(ring, mid);
  return (a + b) / 2;
}
function notchHalfZ(ring: V2[], mid: [number, number]): number {
  const [a, b] = notchZ(ring, mid);
  return (b - a) / 2;
}
function notchZ(ring: V2[], mid: [number, number]): [number, number] {
  const inner = ring.filter((p) => p[0] >= mid[0] - 0.5 && p[0] <= mid[1] + 0.5);
  const zs = ring.map((p) => p[1]);
  const zMin = Math.min(...zs), zMax = Math.max(...zs);
  const lo = inner.filter((p) => p[1] < 0 && p[1] > zMin + 4).map((p) => p[1]);
  const hi = inner.filter((p) => p[1] > 0 && p[1] < zMax - 4).map((p) => p[1]);
  return [lo.length ? Math.max(...lo) : -21, hi.length ? Math.min(...hi) : 22.5];
}

/**
 * The Arcot Road front of the south block: blue-green glass, the two tall white columns, the purple NEXUS VIJAYA
 * panel over the entrance with the two purple banners, the bridge between the columns, and the wide curved canopy.
 */
function arcotFront(M: Modern, e: Edge, glass: Facade) {
  const L = e.len, uc = L / 2;
  facade(M, e, 0.3, S_ROOF - 0.6, glass);
  // the recessed entrance portal between the columns, with its doors (lit) and the purple panel above
  M.wallQuad(warm('glass'), e, uc - 7.5, uc + 7.5, 0.2, 5.0, 0.4);
  M.wallBox('steel', e, uc - 8.5, uc + 8.5, 5.0, 5.6, 1.2, 0.1);
  const pan = at(e, uc, 0.3);
  M.wallBox(PURPLE, e, uc - 8.2, uc + 8.2, 8.0, 15.5, 0.35, 0.1);
  sign(M, 'NEXUS', { at: pan, y: 11.4, n: e.n, h: 3.6, depth: 0.28, mat: 'white@0.95' });
  sign(M, 'VIJAYA', { at: pan, y: 9.0, n: e.n, h: 1.3, depth: 0.2, mat: 'white@0.95' });
  // the two purple banners on the glass bays either side (flower banners: plain panels here)
  for (const s of [-1, 1]) M.wallBox(PURPLE, e, uc + s * 21 - 6, uc + s * 21 + 6, 7.0, 19.5, 0.25, 0.35);
  // the bridge across the portal at mid height, and the two tall white columns in front
  M.wallBox('steel', e, uc - 9, uc + 9, 17.6, 19.0, 3.5, 0.1);
  M.wallQuad(warm('glass'), e, uc - 9, uc + 9, 17.0, 17.6, 3.55);
  for (const s of [-1, 1]) {
    const p = at(e, uc + s * 9.2, 6.2);
    M.G.post('white', p[0], p[1], -0.3, S_ROOF + 3.4, 0.62, 0.48, 12);
  }
  // the canopy: a wide wing over the whole front that rises to the middle and reaches out about 8 m
  wing(M, e, -4, L + 4, 9.0, (u) => S_ROOF + 1.3 + 2.4 * Math.sin(Math.PI * Math.max(0, Math.min(1, (u + 4) / (L + 8)))));
  // the grey stone sign pylons at the foot of the facade
  for (const u of [6, 14, L - 14, L - 6]) M.wallBox('darkGranite', e, u - 1.2, u + 1.2, -0.2, 6.5, 1.4, 0.5);
  uplights(M, e, 2, L - 2, 0, 5);
}

/**
 * A wing canopy along an edge from u0 to u1, reaching depth out, its edge height y(u): the top surface slopes up
 * from the wall to the leading edge, the soffit glows purple at night (the mall's lighting).
 */
function wing(M: Modern, e: Edge, u0: number, u1: number, depth: number, y: (u: number) => number) {
  const n = 18, top: MKey = 'steel', soffit: MKey = 'paintViolet@0.75', edgeM: MKey = 'white';
  const P = (u: number, d: number, yy: number): V3 => { const p = at(e, u, d); return [p[0], yy, p[1]]; };
  for (let k = 0; k < n; k++) {
    const ua = u0 + ((u1 - u0) * k) / n, ub = u0 + ((u1 - u0) * (k + 1)) / n;
    const ya = y(ua), yb = y(ub);
    // the top rises from the wall (1.2 m below the edge) to the leading edge
    M.G.quad(top, P(ua, -2, ya - 1.6), P(ub, -2, yb - 1.6), P(ub, depth, yb), P(ua, depth, ya), [e.n[0] * 0.2, 1, e.n[1] * 0.2]);
    M.G.quad(soffit, P(ua, -2, ya - 2.4), P(ub, -2, yb - 2.4), P(ub, depth, yb - 0.6), P(ua, depth, ya - 0.6), [0, -1, 0]);
    M.G.quad(edgeM, P(ua, depth, ya - 0.6), P(ub, depth, yb - 0.6), P(ub, depth, yb), P(ua, depth, ya), [e.n[0], 0, e.n[1]]);
  }
  for (const [u, s] of [[u0, -1], [u1, 1]] as [number, number][]) {
    const yy = y(u);
    M.G.quad(edgeM, P(u, -2, yy - 2.4), P(u, depth, yy - 0.6), P(u, depth, yy), P(u, -2, yy - 1.6), [e.t[0] * s, 0, e.t[1] * s]);
  }
}

/**
 * The oval drum in the middle of the building: a grid of light panels and glass round an oval plan, a curved metal
 * roof, and the purple NEXUS VIJAYA banner on its east face.
 */
function drumOval(M: Modern, c: V2, rx: number, rz: number, top: number) {
  const n = 28, ring = ellipse(c, rx, rz, n);
  M.G.walls('cladding', ring, -1.5, top);
  const es = ringEdges(ring, 0.2);
  for (const e of es) {
    // alternate columns of glass and light panels, in a floor grid
    facade(M, e, 0.3, top - 0.8, { kind: 'curtain', glass: 'glass', lit: warm('glass'), share: 0.85, mode: 'retail', floor: 4.6, bay: e.len, mullion: 0, band: 1.3, spandrel: 'cladding' });
  }
  // the curved metal roof: rings rising to a low crown
  for (let k = 0; k < 4; k++) {
    const s0 = 1 - k / 4, s1 = 1 - (k + 1) / 4;
    const A = ellipse(c, rx * s0 + 0.4, rz * s0 + 0.4, n), B = ellipse(c, Math.max(0.3, rx * s1), Math.max(0.3, rz * s1), n);
    const y0 = top + 3.2 * Math.sin(((k / 4) * Math.PI) / 2), y1 = top + 3.2 * Math.sin((((k + 1) / 4) * Math.PI) / 2);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      M.G.quad('steel', [A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]], [A[i][0] - c[0], 2, A[i][1] - c[1]]);
    }
  }
  // the purple banner on the east face with the name, and a small panel near the top
  const east = es.filter((e) => e.n[1] > 0.8).sort((a, b) => b.len - a.len);
  const e = east[Math.floor(east.length / 2)];
  if (e) {
    const p = at(e, e.len / 2, 0.35);
    M.onWall(M.unit('proud', PURPLE), p[0], 7.5, p[1], e.n, 15, 12, 0.3);
    sign(M, 'NEXUS', { at: at(e, e.len / 2, 0.65), y: 13.2, n: e.n, h: 2.6, depth: 0.22, mat: 'white@0.95' });
    sign(M, 'VIJAYA', { at: at(e, e.len / 2, 0.65), y: 11.2, n: e.n, h: 1.1, depth: 0.18, mat: 'white@0.95' });
    M.onWall(M.unit('proud', PURPLE), p[0], top - 6, p[1], e.n, 6, 4.5, 0.3);
  }
}
