// Kosmo One, Ambattur Industrial Estate (Plot 14, 3rd Main Road, beside the Chennai Bypass flyover): the office campus
// built by India Land and Properties (Americorp) as India Land Tech Park from 2006, opened in phases from 2007 to 2010,
// bought by Indiabulls in November 2014 and renamed One Indiabulls Park, and now Kosmo One (Kosmo One Business Park,
// Blackstone; KOSMO ONE on its gate since at least October 2022). Three towers on about 10 acres, 2.4 million sq ft
// built: Tower A about 4.2 lakh sq ft, Tower B about 6.5 lakh sq ft and Tower C about 9.5 to 11 lakh sq ft on floors of
// about 72,000 to 76,000 sq ft, each over three basements. In November 2026 it is open and occupied.
//
// THIS RECORD IS TOWER C (the "3" on the gate wall), the western and largest tower: w363860550 "Kosmo One IT Park" is
// its OSM footprint (6,462 m2, the size of Tower C's floor plate) and the site's suppression is "self", so only this
// tower is replaced. Towers A and B stand joined in one long block 5 m to its east (OSM w363860542), which the tiles keep
// as a plain building; see the report for the data change that would let this model build the whole campus.
//
// MAPPED (read from the record at build time): the tower on its OSM footprint, its corners rounded to the large radius
// the photographs show (the footprint's own vertices already trace the south-east curve).
// HEIGHTS: the floor counts disagree (three basements, a ground and twelve floors in the listings; 16 or 17 floors in
// Wikipedia; "17 floors including three basements" elsewhere). Google's 2.5D model reads a median of 60 m over the
// footprint (2023). The model takes a 5.0 m ground floor and thirteen floors of 4.1 m: the roof at 58.3 m, the glass
// balustrade to 59.8 m.
// FROM PHOTOGRAPHS (Wikimedia Commons "India Land Tech Park, Ambattur", January 2014; Google Maps photos of April 2018,
// July 2019, October 2022 and July 2023) AND ESRI IMAGERY (Vantor WV03, 4 March 2026): a long block with rounded ends in
// blue reflective glass on a fine square grid; the glass carried up past the roof as a parapet whose top rises and falls
// (the 2014 photograph); a vertical stack of deep open terraces, one per floor, in the middle of a long face (2014); the
// curved glass ends, a white sweeping canopy over the entrance at one of them (2023); on the 3rd Main Road under the
// flyover the long dark granite wall with KOSMO ONE in steel letters, lit from below, and "3" by the gate (2022); a light
// roof with plant (2026 imagery).
// ILLUSTRATED: the grid and band rhythm; which long face carries the terrace stack (the 2014 photograph does not say which
// face it shows: the south face is assumed) and its width; the parapet wave's amplitude; the canopies' shapes; plant;
// the roof sign (the 2019 photograph shows a sign box on the roof's west end; KOSMO ONE, the name on the gate since the
// rebranding, is assumed for it).
// Sources: Wikipedia "One Indiabulls Park" (India Land and Properties, 2006 to 2010, 2.4 million sq ft, three towers,
// the 2014 sale); cityinfoservices listings for Kosmo One Blocks A, B and C (3 basements, ground and 12 floors; floor
// plates; Blackstone); CARE Ratings press releases for Kosmo One Business Park (three towers, 1.90 million sq ft
// leasable, 8.84 acres); Google Maps photos; Wikimedia Commons; Esri World Imagery; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type Edge, type Facade, type V2, at, centreOf, compass, facade, inset, ringEdges, seat, sign, subEdgeOf, warm } from './_campus';
import { aviation, plant } from './_modern';

const GF = 5.0, FL = 4.1, FLOORS = 13;
const ROOF = GF + FLOORS * FL;

/** blue reflective glass on a fine square grid: two panels to a floor, mullions every 1.5 m */
const GLASS: Facade = { kind: 'curtain', glass: 'roofBlue', lit: warm('roofBlue'), share: 0.45, mode: 'office', floor: FL, bay: 3.0, mullion: 1.5,
  mw: 0.07, md: 0.12, frame: 'steel', band: 0.28, spandrel: 'glassBlue', wall: 'roofBlue' };
const LOBBY: Facade = { kind: 'curtain', glass: 'darkGlass', lit: warm('glass'), share: 0.8, mode: 'retail', floor: GF, bay: 4, mullion: 2,
  mw: 0.1, md: 0.16, frame: 'darkSteel', band: 0.5, spandrel: 'darkGranite', wall: 'darkGranite' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2009);
  const M = C.M;
  const { east } = compass(kit, lm);
  const west: V2 = [-east[0], -east[1]];
  const notes: string[] = [];

  const f = kit.feature(lm, 'w363860550');
  const raw = f?.ring && f.ring.length >= 3 ? f.ring : kit.ringLocal(lm);
  // round the corners to the photographs' large radius (vertices closer than 4 m are merged first)
  const ring = fillet(simplify(raw, 4), 9.5);
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;

  // ---------------------------------------------------------------- the glass block
  M.G.walls('roofBlue', ring, base, y0 + ROOF);
  const edges = ringEdges(ring, 0.4);
  const c = centreOf(ring);
  const ax = longAxis(ring);
  const south: V2 = [east[1], -east[0]];
  const southSide = (p: V2) => dot(sub(p, c), south) > 0;
  // the terrace stack: the middle 22 m of the long south face
  const stackAt = (e: Edge): [number, number] | null => {
    if (e.len < 40 || dot(e.n, south) < 0.9) return null;
    return [e.len / 2 - 11, e.len / 2 + 11];
  };
  for (const e of edges) {
    facade(M, e, y0, y0 + GF, LOBBY);
    const st2 = stackAt(e);
    if (!st2) { facade(M, e, y0 + GF, y0 + ROOF, GLASS); continue; }
    facade(M, subEdgeOf(e, 0, st2[0]), y0 + GF, y0 + ROOF, GLASS);
    facade(M, subEdgeOf(e, st2[1], e.len), y0 + GF, y0 + ROOF, GLASS);
    terraces(C, subEdgeOf(e, st2[0], st2[1]), y0);
  }
  void southSide;
  // the roof, and the glass carried up as a parapet whose top rises and falls along the block (both faces drawn)
  M.G.cap('concrete', inset(ring, 0.3), y0 + ROOF, 1);
  const s0 = Math.min(...ring.map((p) => dot(p, ax.t))), s1 = Math.max(...ring.map((p) => dot(p, ax.t)));
  const wave = (p: V2) => y0 + ROOF + 3.0 + 2.0 * Math.sin(((dot(p, ax.t) - s0) / (s1 - s0)) * Math.PI * 2 - 0.6);
  for (const e of edges) {
    const k = Math.max(1, Math.ceil(e.len / 4));
    for (let j = 0; j < k; j++) {
      const a = at(e, (e.len * j) / k), b = at(e, (e.len * (j + 1)) / k);
      M.G.quad('glassBlue', [a[0], y0 + ROOF, a[1]], [b[0], y0 + ROOF, b[1]], [b[0], wave(b), b[1]], [a[0], wave(a), a[1]], [e.n[0], 0, e.n[1]], true);
      M.G.beam('steel', [a[0], wave(a), a[1]], [b[0], wave(b), b[1]], 0.3, 0.15);
    }
    // mullions on the parapet every 1.5 m
    const nm = Math.max(1, Math.round(e.len / 1.5));
    const mull = M.unit('fin', 'steel');
    for (let j = 0; j <= nm; j++) { const p = at(e, (e.len * j) / nm, 0.06); M.onWall(mull, p[0], y0 + ROOF, p[1], e.n, 0.07, wave(p) - y0 - ROOF, 0.12); }
  }
  // the plinth: a dark granite base course round the lobby
  for (const e of edges) M.wallBox('darkGranite', e, 0, e.len, y0 - 0.4, y0 + 0.6, 0.25);
  // the curved west end (for the entrance and the roof sign)
  const westEnd = (e: Edge) => dot(e.n, west) > 0.25 && dot(sub(at(e, e.len / 2), c), west) > 30;

  // ---------------------------------------------------------------- the roof: plant, lift cores, the sign
  plant(M, inset(ring, 7), y0 + ROOF, { density: 0.32, avoid: [[c, 6]] });
  for (const s of [-0.25, 0.25]) {
    const p: V2 = [c[0] + ax.t[0] * ax.len * s, c[1] + ax.t[1] * ax.len * s];
    M.G.box('concrete', p[0], y0 + ROOF + 2.4, p[1], 9, 4.8, 7, -Math.atan2(ax.t[1], ax.t[0]));
    M.G.box('darkConcrete', p[0], y0 + ROOF + 4.9, p[1], 9.4, 0.25, 7.4, -Math.atan2(ax.t[1], ax.t[0]));
  }
  // the roof sign at the west end, facing the expressway: steel letters on a dark frame
  const wEdge = edges.filter(westEnd).sort((a, b) => dot(b.n, west) - dot(a.n, west))[0];
  if (wEdge) {
    const p = at(wEdge, wEdge.len / 2, -9);
    // a frame square to the west, on the roof
    const n: V2 = west;
    const L = 26, t: V2 = [n[1], -n[0]];
    for (const s of [-1, -0.33, 0.33, 1]) {
      const q: V2 = [p[0] + t[0] * s * L / 2, p[1] + t[1] * s * L / 2];
      M.G.beam('darkSteel', [q[0], y0 + ROOF, q[1]], [q[0], y0 + ROOF + 6.2, q[1]], 0.25, 0.25);
      M.G.beam('darkSteel', [q[0] - n[0] * 2, y0 + ROOF, q[1] - n[1] * 2], [q[0], y0 + ROOF + 5.0, q[1]], 0.15, 0.15);
    }
    M.G.beam('darkSteel', [p[0] - t[0] * L / 2, y0 + ROOF + 1.6, p[1] - t[1] * L / 2], [p[0] + t[0] * L / 2, y0 + ROOF + 1.6, p[1] + t[1] * L / 2], 0.2, 0.2);
    sign(M, 'KOSMO ONE', { at: [p[0] + n[0] * 0.2, p[1] + n[1] * 0.2], y: y0 + ROOF + 1.9, n, h: 3.6, mat: 'steel@0.85', depth: 0.3, maxW: L - 1 });
  }
  // aviation lights on the roof corners of the rounded block
  for (const s of [-0.48, 0.48]) for (const v of [-1, 1]) {
    const p: V2 = [c[0] + ax.t[0] * ax.len * s - ax.t[1] * v * 18, c[1] + ax.t[1] * ax.len * s + ax.t[0] * v * 18];
    if (insideRing(p, ring)) aviation(M, p[0], wave(p) + 0.2, p[1]);
  }

  // ---------------------------------------------------------------- the entrances: white sweeping canopies, the gate wall
  if (wEdge) {
    // the west entrance under the flyover: the canopy curving out from the round end
    wing(C, at(wEdge, wEdge.len / 2, 0), wEdge.n, y0 + 6.0, 16, 11);
    // the KOSMO ONE wall in front of it, beside the 3rd Main Road
    const wp = at(wEdge, wEdge.len / 2, 17);
    const tn: V2 = [wEdge.n[1], -wEdge.n[0]];
    const g = M.g(wp[0], wp[1]), rot = -Math.atan2(tn[1], tn[0]);
    M.G.box('darkGranite', wp[0], g + 1.4, wp[1], 22, 3.6, 1.1, rot);
    M.G.box('concrete', wp[0], g - 0.1, wp[1], 23, 0.6, 2.0, rot);
    sign(M, 'KOSMO ONE', { at: [wp[0] + wEdge.n[0] * 0.56, wp[1] + wEdge.n[1] * 0.56], y: g + 1.55, n: wEdge.n, h: 1.15, mat: 'steel@0.7', depth: 0.1 });
    // the tower number on the wall's end pier
    const np: V2 = [wp[0] + tn[0] * 12.5, wp[1] + tn[1] * 12.5];
    M.G.box('darkGranite', np[0], g + 2.0, np[1], 2.2, 4.8, 1.1, rot);
    sign(M, '3', { at: [np[0] + wEdge.n[0] * 0.56, np[1] + wEdge.n[1] * 0.56], y: g + 2.8, n: wEdge.n, h: 1.2, mat: 'white@0.7', depth: 0.08 });
    // uplights along the foot of the wall and a planter strip in front
    const up = M.unit('box', 'lamp', false);
    for (let s = -10; s <= 10; s += 2) { const q: V2 = [wp[0] + tn[0] * s + wEdge.n[0] * 1.3, wp[1] + tn[1] * s + wEdge.n[1] * 1.3]; M.put(up, q[0], g, q[1], 0, 0.3, 0.2, 0.3); }
    M.G.box('grass', wp[0] + wEdge.n[0] * 2.2, g + 0.25, wp[1] + wEdge.n[1] * 2.2, 21, 0.5, 1.4, rot);
  }
  // the east entrance towards the plaza between the towers
  const eEdge = edges.filter((e) => dot(e.n, east) > 0.25 && dot(sub(at(e, e.len / 2), c), east) > 30).sort((a, b) => dot(b.n, east) - dot(a.n, east))[0];
  if (eEdge) wing(C, at(eEdge, eEdge.len / 2, 0), eEdge.n, y0 + 5.6, 13, 7);

  // ---------------------------------------------------------------- the forecourt planting along the long faces
  for (const e of edges) {
    if (e.len < 12 || westEnd(e)) continue;
    for (let u = 6; u < e.len - 6; u += 14) {
      const p = at(e, u, 7);
      if (M.rand() < 0.5) C.grove.palm(p[0], p[1], 7 + M.rand() * 2); else C.grove.tree(p[0], p[1], 2.4 + M.rand());
    }
  }

  C.build(group);
  notes.unshift('Kosmo One (formerly India Land Tech Park and One Indiabulls Park): Tower C, the western and largest of the three towers, on its OSM footprint with the photographs\' rounded ends, in blue reflective glass on a fine grid over a dark granite lobby, the glass parapet whose top rises and falls, the stack of deep white-edged terraces in the middle of the south face (the face is assumed), the white sweeping canopies, the KOSMO ONE gate wall with the "3" on the 3rd Main Road, plant, cores and a roof sign. Fourteen storeys to a 58.3 m roof (the published counts disagree; the 2.5D median is 60 m). Towers A and B next door stay as the tiles\' plain block (suppression "self").');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== parts

/** The stack of deep open terraces: per floor a dark recess under a white slab edge, a glass balustrade. */
function terraces(C: Campus, e: Edge, y0: number) {
  const M = C.M;
  const lit = warm('darkGlass');
  for (let k = 0; k < FLOORS; k++) {
    const y = y0 + GF + k * FL;
    M.wallQuad(M.rand() < 0.5 ? lit : 'black', e, 0, e.len, y + 0.35, y + FL - 0.45, -0.9);
    M.wallBox('white@0.3', e, -0.05, e.len + 0.05, y, y + 0.35, 1.0, -0.6);
    M.wallBox('white', e, -0.05, e.len + 0.05, y + FL - 0.45, y + FL, 0.4, -0.6);
    // a glass balustrade on the slab edge
    M.wallQuad('glass@0.25', e, 0, e.len, y + 0.35, y + 1.4, 0.38);
  }
}

/** A white sweeping canopy off an entrance: a thin wing, wider at its root, rising a little towards its tip, on two posts. */
function wing(C: Campus, root: V2, n: V2, y: number, w: number, reach: number) {
  const M = C.M;
  const t: V2 = [n[1], -n[0]];
  const P = (u: number, d: number, yy: number): [number, number, number] => [root[0] + t[0] * u + n[0] * d, yy, root[1] + t[1] * u + n[1] * d];
  const steps = 6;
  for (let k = 0; k < steps; k++) {
    // the plan narrows towards the tip (a lens), the soffit glows at night
    const d0 = (reach * k) / steps, d1 = (reach * (k + 1)) / steps;
    const h0 = (w / 2) * (1 - 0.55 * (k / steps) ** 1.5), h1 = (w / 2) * (1 - 0.55 * ((k + 1) / steps) ** 1.5);
    const r0 = 0.5 * (k / steps), r1 = 0.5 * ((k + 1) / steps);
    M.G.quad('white', P(-h0, d0, y + r0), P(h0, d0, y + r0), P(h1, d1, y + r1), P(-h1, d1, y + r1), [0, 1, 0]);
    M.G.quad('white@0.45', P(-h0, d0, y + r0 - 0.35), P(h0, d0, y + r0 - 0.35), P(h1, d1, y + r1 - 0.35), P(-h1, d1, y + r1 - 0.35), [0, -1, 0]);
    for (const s of [-1, 1]) M.G.quad('white', P(s * h0, d0, y + r0 - 0.35), P(s * h1, d1, y + r1 - 0.35), P(s * h1, d1, y + r1), P(s * h0, d0, y + r0), [t[0] * s, 0, t[1] * s]);
  }
  const hT = (w / 2) * 0.45;
  M.G.quad('white', P(-hT, reach, y + 0.15), P(hT, reach, y + 0.15), P(hT, reach, y + 0.5), P(-hT, reach, y + 0.5), [n[0], 0, n[1]]);
  for (const s of [-1, 1]) { const p = P(s * w * 0.18, reach * 0.72, 0); M.G.post('white', p[0], p[2], M.g(p[0], p[2]) - 0.3, y - 0.2, 0.22, 0.22, 8); }
}

// ================================================================================================== outline tools

function dot(a: V2, b: V2) { return a[0] * b[0] + a[1] * b[1]; }
function sub(a: V2, b: V2): V2 { return [a[0] - b[0], a[1] - b[1]]; }
function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/** Drop vertices closer than d to the previous kept one (the traced curve's small steps). */
function simplify(r: V2[], d: number): V2[] {
  const out: V2[] = [];
  for (const p of r) if (!out.length || Math.hypot(p[0] - out[out.length - 1][0], p[1] - out[out.length - 1][1]) >= d) out.push(p);
  if (out.length > 3 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < d) out.pop();
  return out.length >= 3 ? out : r;
}
/** A ring with its convex corners rounded (radius r, four segments each). */
function fillet(ring: V2[], r: number): V2[] {
  const out: V2[] = [];
  const n = ring.length;
  let area = 0;
  for (let i = 0; i < n; i++) { const a = ring[i], b = ring[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const s = Math.sign(area) || 1;
  for (let i = 0; i < n; i++) {
    const p = ring[(i + n - 1) % n], q = ring[i], w = ring[(i + 1) % n];
    const a: V2 = [p[0] - q[0], p[1] - q[1]], b: V2 = [w[0] - q[0], w[1] - q[1]];
    const la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]);
    const cross = (q[0] - p[0]) * (w[1] - q[1]) - (q[1] - p[1]) * (w[0] - q[0]);
    const convex = cross * s > 0;
    const turn = Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (la * lb))));
    const d = Math.min(r * Math.tan((Math.PI - turn) / 2), la * 0.45, lb * 0.45);
    if (!convex || d < 0.8 || turn > Math.PI * 0.85) { out.push(q); continue; }
    const A: V2 = [q[0] + (a[0] / la) * d, q[1] + (a[1] / la) * d], B: V2 = [q[0] + (b[0] / lb) * d, q[1] + (b[1] / lb) * d];
    for (let k = 0; k <= 4; k++) {
      const t = k / 4, u = 1 - t;
      out.push([u * u * A[0] + 2 * u * t * q[0] + t * t * B[0], u * u * A[1] + 2 * u * t * q[1] + t * t * B[1]]);
    }
  }
  return out;
}
/** The ring's long axis: unit direction and length (from its farthest pair of vertices). */
function longAxis(r: V2[]): { t: V2; len: number } {
  let best = 0, t: V2 = [1, 0];
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const d = Math.hypot(r[j][0] - r[i][0], r[j][1] - r[i][1]);
    if (d > best) { best = d; t = [(r[j][0] - r[i][0]) / d, (r[j][1] - r[i][1]) / d]; }
  }
  return { t, len: best };
}
