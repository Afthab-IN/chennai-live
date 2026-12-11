// Saravana Stores The Legend (The Legend Saravana Stores, Legend Saravanan's chain), 128 and 129 North Usman Road,
// T. Nagar: a basement, ground and seven sales floors, 34.5 m to the roof, built in 2009 and re-clad in 2025, with its
// three-level car park across Lakshmi Narasimhan Street.
//
// MAPPED: the store is OSM way w1127413858 (an L: the south-east corner is cut out for the separate two-storey
// Jeyachandran Textiles building, which the tiles keep) and its car park w1127413856, joined to the site. The faces
// are found by the real compass: the 27 m east front on North Usman Road (under the J Anbazhagan flyover), the 52 m
// blank north wall and the south wall over Jeyachandran's roof.
// MEASURED: Google Open Buildings 2.5D gives 37.5 m (80th percentile) over the store, OSM 7 levels; SR Builders, who
// built it in 2009, give basement, ground and 7 floors, 34.5 m and 1,30,000 sq ft. The roof here is 34.4 m with a 1.2 m parapet, and the roof
// sign frame and a sheet-roofed terrace rise above it, which the 37.5 m reading includes. The car park: OSM 3 levels,
// Google 9.1 m: two open decks and a third under a light ribbed sheet roof, as the satellite view shows.
// ILLUSTRATED (Google Street View, April 2026, after the 2025 re-cladding; January 2025 for the entrance): the front's
// ivory grid with three frameless glass bays per floor (narrow, wide, narrow), the light-grey fluted strips down both
// edges and the fluted parapet band, thin gold corner lines; the white band over the ground floor with the gold
// letters "சரவணா ஸ்டோர்ஸ்" and "SARAVANA STORES" (the round emblem between them is left out) and the small "The
// Legend" plaque; the full-width granite steps with steel handrails and the red crowd barrier; the grey lattice roof
// frame with the gold "SARAVANA STORES" letters (lit at night); the light-grey panel grid of the side walls with Legend
// Saravanan's gold-framed portrait drawn as a plain panel and "The Legend" in gold script under it; the tall dark
// poster frame at the north-east corner (its film posters drawn plain); the roof plant, tanks and small red-tiled
// roofs seen from the satellite. Not modelled: the guards, the emblem and the portraits themselves.
// Sources: Google Street View (Apr 2026 and Jan 2025); srbuilders.co project page (B+G+7, 34.5 m, 2009); DT Next,
// 1 Sep 2026 (T Nagar store of 1.5 lakh sq ft, trading); Esri and Google satellite views for the roofs.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type V2, at, inset, mass, plant, ringEdges, skylight, warm } from './_modern';
import { SCRIPT, Shop, barriers, booth, carPark, face, flutes, freeEdge, fromLeft, lattice, ledRun, ledUp, poster, steps, tiles } from './_stores';

const G0 = 1.0;                       // the ground floor, six granite steps above the pavement
const F1 = 6.4, FH = 4.0, NF = 7;     // floor 1 and the storey height of floors 1 to 7
const ROOF = F1 + NF * FH;            // 34.4
const PAR = 1.2;
const IVORY = 'offwhite', GREY = 'cladding', FLUTE = 'stone';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1858), M = S.M;
  const ring = S.ring('w1127413858');
  if (ring.length < 3) return { group, notes: 'The Legend footprint (w1127413858) is not mapped.' };
  const E = S.dir('E'), N = S.dir('N'), SO = S.dir('S'), W = S.dir('W');
  const front = face(ring, E), north = face(ring, N), back = face(ring, W);
  // the south wall above Jeyachandran Textiles' roof (the one nearest the front)
  const south = ringEdges(ring, 3).filter((e) => e.n[0] * SO[0] + e.n[1] * SO[1] > 0.8)
    .sort((a, b) => (b.a[0] + b.b[0]) * E[0] + (b.a[1] + b.b[1]) * E[1] - ((a.a[0] + a.b[0]) * E[0] + (a.a[1] + a.b[1]) * E[1]))[0];

  // ---------------------------------------------------------------- the body: light-grey panels, roof, parapet
  mass(M, ring, 0, ROOF, { body: GREY, parapet: PAR, roof: 'concrete', coping: 'steel', facade: null });
  for (const e of ringEdges(ring, 3)) {
    if (e.i === front.i) continue;
    // side and back walls: a grid of large light-grey panels
    tiles(M, e, 0.3, e.len - 0.3, 6.0, ROOF + PAR - 0.2, { step: 1.8, stepY: 1.35, mat: 'stone', width: 0.06 });
  }

  // ---------------------------------------------------------------- the east front on Usman Road
  const L = front.len, strip = Math.min(3.4, L / 8);
  const U = (s: number) => fromLeft(front, s);
  // fluted light-grey strips down both edges, wrapping round the corners, and the fluted parapet band
  for (const [s0, s1] of [[0, strip], [L - strip, L]]) {
    const u0 = Math.min(U(s0), U(s1)), u1 = Math.max(U(s0), U(s1));
    M.wallQuad(GREY, front, u0, u1, 0, ROOF + PAR, 0.04);
    flutes(M, front, u0 + 0.15, u1 - 0.15, F1 - 0.6, ROOF + PAR - 0.1, { step: 0.42, mat: FLUTE, depth: 0.14 });
  }
  for (const e of [north, south]) {
    if (!e) continue;
    const [u0, u1] = nearEnd(e, front, strip);
    flutes(M, e, u0 + 0.15, u1 - 0.15, F1 - 0.6, ROOF + PAR - 0.1, { step: 0.42, mat: FLUTE, depth: 0.14 });
  }
  {
    // the fluted parapet band across the top of the grid
    const a = Math.min(U(strip), U(L - strip)), b = Math.max(U(strip), U(L - strip));
    M.wallQuad(GREY, front, a, b, ROOF - 0.5, ROOF + PAR, 0.07);
    flutes(M, front, a + 0.1, b - 0.1, ROOF - 0.5, ROOF + PAR - 0.05, { step: 0.42, mat: FLUTE, depth: 0.14, off: 0.08 });
  }
  // thin gold lines down both front corners
  for (const u of [0.05, L - 0.05]) ledUp(M, front, u, F1 - 0.6, ROOF + PAR, 'gold@1.0', 0.2, 0.12);

  // the ivory grid: per floor a spandrel band and three glass bays, narrow, wide, narrow (1:3:1)
  const g0 = strip, g1 = L - strip, pier = 0.9, bayW = (g1 - g0 - 4 * pier) / 5;
  const bays: [number, number][] = [[g0 + pier, g0 + pier + bayW], [g0 + 2 * pier + bayW, g0 + 2 * pier + 4 * bayW], [g0 + 3 * pier + 4 * bayW, g1 - pier]];
  M.wallQuad(IVORY, front, Math.min(U(g0), U(g1)), Math.max(U(g0), U(g1)), F1 - 0.6, ROOF - 0.5, 0.06);
  for (let f = 0; f < NF; f++) {
    const y0 = F1 + f * FH, y1 = y0 + FH;
    for (const [s0, s1] of bays) {
      const u0 = Math.min(U(s0), U(s1)), u1 = Math.max(U(s0), U(s1));
      // frameless clear glass with the lit sales floor behind it (most floors lit at night)
      M.wallQuad(warm('glass'), front, u0, u1, y0 + 1.05, y1 - 0.15, 0.1);
      M.wallBox(IVORY, front, u0 - 0.05, u1 + 0.05, y1 - 0.15, y1 + 0.05, 0.25, 0.08);
    }
    // the slab band between floors stands a little proud of the piers
    M.wallBox(IVORY, front, Math.min(U(g0), U(g1)), Math.max(U(g0), U(g1)), y0 - 0.05, y0 + 1.05, 0.18, 0.08);
  }
  for (const s of [g0, g0 + pier + bayW, g0 + 2 * pier + 4 * bayW, g1 - pier]) {
    const u = U(s + pier / 2);
    M.wallBox(IVORY, front, u - pier / 2, u + pier / 2, F1 - 0.6, ROOF - 0.5, 0.3, 0.08);
  }

  // the ground floor: shop glass behind the full-width steps, the central glass entrance, the white sign band
  const gl = Math.min(U(g0), U(g1)), gr = Math.max(U(g0), U(g1));
  M.wallQuad(warm('glass'), front, gl, gr, G0, F1 - 2.3, 0.1);
  for (let k = 0; k <= 6; k++) { const u = gl + ((gr - gl) * k) / 6; M.wallBox('steel', front, u - 0.08, u + 0.08, G0, F1 - 2.3, 0.12, 0.1); }
  const mid = (gl + gr) / 2;
  M.wallBox('darkSteel', front, mid - 3.2, mid + 3.2, G0, G0 + 2.9, 0.35, 0.1);
  M.wallQuad(warm('glass'), front, mid - 3.0, mid + 3.0, G0, G0 + 2.75, 0.47);
  // the white band with the gold letters: Tamil on the left, English on the right (the emblem between is left out)
  M.wallBox('white@0.35', front, gl - 0.2, gr + 0.2, F1 - 2.3, F1 - 0.6, 0.35, 0.08);
  const bandW = gr - gl;
  S.text(front, U(g0 + bandW * 0.24), F1 - 2.3, 'சரவணா ஸ்டோர்ஸ்', { h: 2.1, color: '#d9ad45', glow: 1.7, maxW: bandW * 0.45, off: 0.46 });
  S.text(front, U(g0 + bandW * 0.76), F1 - 2.25, 'SARAVANA STORES', { h: 2.0, color: '#d9ad45', glow: 1.7, maxW: bandW * 0.42, off: 0.46 });
  S.text(front, mid, F1 - 0.72, 'The Legend', { h: 1.0, color: '#d9ad45', font: SCRIPT, glow: 1.5, off: 0.3 });
  ledRun(M, front, gl, gr, F1 - 2.32, 'gold@1.5', 0.45, 0.1);
  ledRun(M, front, gl, gr, F1 - 0.58, 'gold@1.5', 0.45, 0.1);
  // six granite steps across the front, steel handrails, the red crowd barrier on the pavement
  steps(M, front, gl - 1.5, gr + 1.5, G0, { n: 6, tread: 0.34, rail: 'steel', rails: 4, off: 0.05 });
  barriers(M, at(front, U(g0 + 2), 4.2), at(front, U(g1 - 2), 4.2), { mat: 'red', stripe: 'red' });

  // ---------------------------------------------------------------- side walls: the portrait panels and "The Legend"
  for (const [e, frameLine] of [[north, false], [south, true]] as [Edge | undefined, boolean][]) {
    if (!e || e.len < 14) continue;
    const [u0, u1] = nearEnd(e, front, 14);
    const uc = (u0 + u1) / 2 + (u0 < 1 ? 3.5 : -3.5);
    poster(M, e, uc, 20.5, 6.0, 8.2, { frame: 'gold@1.0', mat: 'sand@1.0', depth: 0.2 });
    S.text(e, uc, 17.2, 'The Legend', { h: 2.6, color: '#d4a94a', font: SCRIPT, glow: 1.5, off: 0.12 });
    if (frameLine) {
      // the thin gold line round a large rectangle about the portrait
      const a = uc - 7.5, b = uc + 7.5;
      for (const y of [15.8, 31.5]) ledRun(M, e, a, b, y, 'gold@1.3', 0.08, 0.1);
      for (const u of [a, b]) ledUp(M, e, u, 15.8, 31.5, 'gold@1.3', 0.08, 0.1);
    }
  }
  // the back: a few service windows and doors on the west wall, over the open yard
  for (let u = 4; u < back.len - 4; u += 8) {
    for (let f = 1; f < NF; f += 2) M.wallQuad(warm('darkGlass'), back, u, u + 1.6, F1 + f * FH + 1.2, F1 + f * FH + 2.6, 0.08);
  }
  M.wallQuad('darkSteel', back, back.len / 2 - 2.5, back.len / 2 + 2.5, 0, 3.6, 0.08);

  // ---------------------------------------------------------------- the tall poster frame at the north-east corner
  {
    const sN = nearEndS(front, north);
    const c = at(front, U(sN), 4.4);
    const n = SO;
    const e = freeEdge([c[0] - n[0] * 0.6, c[1] - n[1] * 0.6], n, 6.4);
    lattice(M, e, 3.2, 6.0, 1.2, -0.3, 20.0, { mat: 'darkSteel', off: -1.2, bay: 3 });
    poster(M, e, 3.2, 7.5, 6.0, 12.0, { frame: 'black', mat: 'sand@1.0', off: 0.05 });
  }

  // ---------------------------------------------------------------- the roof: the lattice sign, the sheet roof, plant
  const yR = ROOF + PAR;
  {
    const w = Math.min(18.5, L * 0.68), uc = U(L / 2);
    const fe = { ...front };
    // the open grey lattice on the front edge of the roof, the gold letters on its face (lit at night)
    lattice(M, fe, uc, w, 1.6, ROOF, yR + 4.6, { mat: 'steel', off: -2.0, bay: 3.1, rail: 1.8 });
    S.text(fe, uc, yR + 0.55, 'SARAVANA STORES', { h: 3.9, color: '#e8bd5c', glow: 1.9, maxW: w - 1.0, squeeze: true, off: -0.25 });
    ledRun(M, fe, uc - w / 2, uc + w / 2, yR + 4.75, 'gold@1.5', -0.35, 0.12);
    ledRun(M, fe, uc - w / 2, uc + w / 2, yR + 0.35, 'gold@1.5', -0.35, 0.12);
  }
  // a light ribbed sheet roof over the front part of the roof terrace (the satellite's light-grey ribs)
  {
    const r = inset(ring, 4.0).map((p): V2 => p);
    const cut = clipToward(r, front, 20);
    if (cut.length >= 3) {
      for (const e of ringEdges(cut, 4)) {
        const n = Math.max(1, Math.round(e.len / 6));
        for (let k = 0; k < n; k++) { const p = at(e, (k * e.len) / n); M.G.post('steel', p[0], p[1], ROOF, yR + 1.4, 0.15, 0.15, 6); }
      }
      skylight(M, cut, yR + 1.4, { kind: 'pitched', glass: 'steel', frame: 'stone', kerb: 0.15, kerbMat: 'steel', rise: 1.2, rib: 4 });
    }
    // the west part: cooling towers, round tanks and small red-tiled roofs over the stair and lift heads
    const westPart = clipToward(inset(ring, 3), back, 22);
    if (westPart.length >= 3) plant(M, westPart, ROOF, { density: 0.5, kinds: ['tower', 'tank', 'tank', 'ahu'] });
    for (const s of [0.25, 0.6]) {
      const p = at(back, back.len * s, -6.5);
      M.G.box(IVORY, p[0], ROOF + 1.6, p[1], 5.2, 3.2, 4.4, -Math.atan2(back.t[1], back.t[0]));
      redRoof(M, p, back, ROOF + 3.2);
    }
  }

  // ---------------------------------------------------------------- the car park across Lakshmi Narasimhan Street
  const park = S.ring('w1127413856');
  if (park.length >= 3) {
    const pe = face(park, E);
    carPark(M, park, 2, 3.0, { roof: 'sheet', roofMat: 'steel', sheetH: 2.6, rise: 1.1, wall: 'offwhite', entry: { e: pe, u: pe.len * 0.5, w: 6.5 } });
    // the attendant's booth by the entry
    booth(M, at(pe, pe.len * 0.5 + 5.2, 2.2), pe.n, { w: 1.4, d: 1.4, roof: 'red' });
    S.text(pe, pe.len * 0.5 - 6, 3.6, 'SARAVANA STORES', { h: 1.1, color: '#c8102e', bg: '#ffffff', glow: 0.6, off: 0.3 });
  }

  // ---------------------------------------------------------------- night: the LED dressing of the front
  // (November 2026 photographs: white LED dot lines along every pier and floor band of the grid and down the fluted
  // strips, blue along the crown and the outer corners, the gold letters and the lit sales floors behind the glass)
  {
    const WHITE = 'white@1.6', BLUE = 'paintBlue@1.7';
    for (const s0 of [g0 + pier / 2, g0 + 1.5 * pier + bayW, g0 + 2.5 * pier + 4 * bayW, g1 - pier / 2]) ledUp(M, front, U(s0), F1 - 0.5, ROOF - 0.6, WHITE, 0.42, 0.1);
    for (let f = 0; f <= NF; f++) ledRun(M, front, gl, gr, F1 + f * FH + 0.5, WHITE, 0.3, 0.1);
    for (const [s0, s1] of [[0, strip], [L - strip, L]]) {
      for (let k = 1; k <= 3; k++) ledUp(M, front, U(s0 + ((s1 - s0) * k) / 4), F1 - 0.5, ROOF + PAR - 0.2, WHITE, 0.3, 0.09);
    }
    ledRun(M, front, 0, L, ROOF + PAR - 0.1, BLUE, 0.3, 0.16);
    ledRun(M, front, 0, L, ROOF - 0.55, BLUE, 0.3, 0.12);
    for (const u of [0.25, L - 0.25]) ledUp(M, front, u, F1 - 0.6, ROOF + PAR, BLUE, 0.32, 0.14);
    for (const e of [north, south]) {
      if (!e) continue;
      const [u0, u1] = nearEnd(e, front, strip);
      for (let k = 1; k <= 3; k++) ledUp(M, e, u0 + ((u1 - u0) * k) / 4, F1 - 0.5, ROOF + PAR - 0.2, WHITE, 0.3, 0.09);
      ledRun(M, e, 0, e.len, ROOF + PAR - 0.1, BLUE, 0.2, 0.14);
    }
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprints from OSM w1127413858 (the store, notched round Jeyachandran Textiles) and w1127413856 (its car park); '
      + 'heights from SR Builders (B+G+7, 34.5 m) and Google 2.5D (37.5 m with the roof sign and terrace roof). The re-clad '
      + 'front, the signs, the steps, the poster frame and the roof are illustrated from April 2026 Street View; the portraits '
      + 'and film posters are plain panels and the emblem is left out.',
  };
}

/** u range [u0, u1] of the w-wide strip at the end of edge e nearest to edge f. */
function nearEnd(e: Edge, f: Edge, w: number): [number, number] {
  const d = (p: V2) => Math.min(Math.hypot(p[0] - f.a[0], p[1] - f.a[1]), Math.hypot(p[0] - f.b[0], p[1] - f.b[1]));
  return d(e.a) <= d(e.b) ? [0, Math.min(w, e.len)] : [Math.max(0, e.len - w), e.len];
}

/** s from the left of the front edge to a point 2.5 m in from its end next to the north wall. */
function nearEndS(front: Edge, north: Edge): number {
  const d = (p: V2) => Math.min(Math.hypot(p[0] - north.a[0], p[1] - north.a[1]), Math.hypot(p[0] - north.b[0], p[1] - north.b[1]));
  const leftEnd = at(front, fromLeft(front, 0));
  const rightEnd = at(front, fromLeft(front, front.len));
  return d(leftEnd) < d(rightEnd) ? 2.5 : front.len - 2.5;
}

/** The part of a ring within d metres of an edge's line, inwards (a simple half-plane clip). */
function clipToward(r: V2[], e: Edge, d: number): V2[] {
  // keep points p with (p - e.a) . (-n) <= d
  const out: V2[] = [];
  const f = (p: V2) => d - ((p[0] - e.a[0]) * -e.n[0] + (p[1] - e.a[1]) * -e.n[1]);
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], fp = f(p), fq = f(q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}

/** A small hipped red-tiled roof over a stair or lift head at p. */
function redRoof(M: Shop['M'], p: V2, e: Edge, y: number) {
  const t = e.t, n: V2 = [-e.n[0], -e.n[1]], hw = 3.0, hd = 2.6, rise = 1.5;
  const P = (a: number, b: number, yy: number): [number, number, number] => [p[0] + t[0] * a + n[0] * b, yy, p[1] + t[1] * a + n[1] * b];
  const c0 = P(-hw, -hd, y), c1 = P(hw, -hd, y), c2 = P(hw, hd, y), c3 = P(-hw, hd, y), r0 = P(-hw * 0.4, 0, y + rise), r1 = P(hw * 0.4, 0, y + rise);
  M.G.quad('roofRed', c0, c1, r1, r0, [0, 1, 0]);
  M.G.quad('roofRed', c2, c3, r0, r1, [0, 1, 0]);
  M.G.triF('roofRed', c1, c2, r1, [0, 1, 0]);
  M.G.triF('roofRed', c3, c0, r0, [0, 1, 0]);
}
