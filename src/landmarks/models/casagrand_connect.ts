// Casagrand Connect, Vanagaram-Ambattur Road (SH205) at 17th Avenue, Athipattu, Ambattur: Casagrand's first
// "mini format" mall, announced in March 2023 with a twin at Melakottaiyur: about 1.65 to 1.75 lakh sq ft on 1.74 acres,
// two basements, a ground floor and three upper floors, with a hypermarket, a food court, an entertainment zone and a
// six-screen multiplex. It stands in front of the Casagrand Athens towers.
//
// STATE (the owner's rule: as it stands today): the 2023 imagery behind Google's 2.5D shows an empty site; Esri shows
// the ground slab and column grid; Street View of April 2026 shows the building clad and glazed with scaffolding on one
// bay, a site hoarding and debris in front; a Chennai Updates post of 27 July 2026 says it is "in final stages of
// completion". Modelled as that: complete outside, finishing works (one scaffolded bay, the hoarding, a gravel heap),
// not yet trading. No opening had been reported by November 2026.
//
// MAPPED: the site is OSM area w1544754962 (landuse=construction, "inside" suppression). The building has no footprint
// in any dataset yet; it is drawn on the site outline, inset 2.5 m at the sides and back and held 7 m back from the road
// for the forecourt, as the 2026 Street View and satellite views show. The 18 small Google and Microsoft footprints
// inside the site (2.8 to 7.7 m) are sheds that stood before construction and are gone; they are not drawn (see the
// report). Frame: +x east, +z south towards Vanagaram High Road (the front).
// ILLUSTRATED (Google Street View, April 2026, from the road in front and from the east; the X post's video still of
// July 2026; Google satellite 2026 for the roof): the beige stone-look panels with fine joints, the glazed ground floor
// under the projecting upper floors, the framed dark window box on the upper floors, the full-height blue glass curtain
// wall wrapping the south-east corner with sunshade fins on its east face, the steel frame over that corner and the
// steel railing round the roof terrace, the raised multiplex block and the rooftop plant, the compound wall, the site
// hoarding (drawn as a plain board), the scaffolding on one bay.
// GUESSED: the exact outline and heights (no measurement exists yet: a 6 m ground floor and three 5.4 m floors give a
// 22.2 m roof, the multiplex block 27 m), the north and west faces, the roof layout.
// Sources: Chennai Updates on X (23 Mar 2023: two Casagrand Connect malls, Ambattur 175,000 sq ft; 27 Jul 2026: "final
// stages of completion", with a video); harshasagar.com (20 Aug 2026: 1.74 acres, 1.65 to 1.75 lakh sq ft);
// upcomingproperty.in and upcomingprop.com (2B + G + 3, hypermarket, food court, six-screen multiplex);
// Google Street View (Apr 2026); Google and Esri satellite views.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Modern, type Edge, type MKey, type V2, at, clip, core, facade, inset, mass, plant, rect, ringEdges, subEdge, tanks, warm,
} from './_modern';
import { lattice, poster, tiles } from './_stores';

const GF = 6.0, FH = 5.4, ROOF = GF + 3 * FH, PAR = 1.2, CINE = 27.0; // roof 22.2
const BEIGE: MKey = 'sand', STONE: MKey = 'cream';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2026);
  const site = kit.ringLocal(lm) as V2[];
  if (site.length < 3) return { group, notes: 'Casagrand Connect site (w1544754962) is not mapped.' };
  const zs = site.map((p) => p[1]);
  const zRoad = Math.max(...zs);
  const ring = clip(inset(site, 2.5), 1, zRoad - 7.0, false);
  if (ring.length < 3) return { group, notes: 'Casagrand Connect site outline too small.' };
  const es = ringEdges(ring, 2);
  const front = es.filter((e) => e.n[1] > 0.9).sort((a, b) => b.len - a.len)[0];
  const east = es.filter((e) => e.n[0] > 0.8).sort((a, b) => b.len - a.len)[0];
  const others = es.filter((e) => e !== front && e !== east);

  // ---------------------------------------------------------------- the body
  mass(M, ring, 0.3, ROOF, { body: STONE, parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  roofRail(M, ring, ROOF + PAR);
  if (front) southFront(M, front);
  if (east) eastFace(M, east);
  for (const e of others) {
    // the back and the west side: stone panels, a band of high windows, service doors
    tiles(M, e, 0.3, e.len - 0.3, 0.3, ROOF + PAR - 0.2, { step: 3.0, stepY: 1.5, mat: BEIGE, width: 0.05 });
    if (e.len > 20) facade(M, subEdge(e, 4, e.len - 4), GF + FH + 1.0, GF + FH + 2.6, { kind: 'ribbon', wall: STONE, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'office', floor: 1.6, band: 0.2, bay: 6 });
    for (let u = 8; u < e.len - 8; u += 22) M.wallQuad('darkSteel', e, u, u + 5, 0, 4.8, 0.05);
  }

  // ---------------------------------------------------------------- the roof: the multiplex block, plant, cores
  const xs = ring.map((p) => p[0]), rz = ring.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...rz), z1 = Math.max(...rz);
  const cine = clip(clip(clip(ring, 1, z0 + 30, false), 0, x0 + 12, true), 0, x1 - 30, false);
  if (cine.length >= 3) {
    const ci = inset(cine, 2);
    mass(M, ci, ROOF, CINE, { body: STONE, parapet: 0.6, roof: 'concrete', coping: 'offwhite', base: ROOF - 0.3, facade: null });
    for (const e of ringEdges(ci, 2)) tiles(M, e, 0.2, e.len - 0.2, ROOF + 0.2, CINE + 0.5, { step: 3.0, stepY: 1.5, mat: BEIGE, width: 0.05 });
    plant(M, inset(ci, 2), CINE + 0.05, { density: 0.35, kinds: ['ahu', 'chiller'] });
  }
  plant(M, rect(x1 - 28, z0 + 4, x1 - 6, z0 + 26), ROOF + 0.05, { density: 0.6, kinds: ['chiller', 'ahu', 'tower'], angle: 0 });
  tanks(M, [[x0 + 6, z1 - 8], [x0 + 8.5, z1 - 8], [x0 + 11, z1 - 8]], ROOF + 0.05, 'white');
  core(M, x0 + 20, z1 - 9, 7, 5, ROOF, 4.2);
  core(M, x1 - 18, z1 - 12, 7, 5, ROOF, 4.2);

  // ---------------------------------------------------------------- the forecourt: wall, hoarding, gravel
  forecourt(M, site, ring, zRoad);

  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Not yet in any footprint dataset: drawn on the OSM site w1544754962 (inset, set back for the forecourt) as it stood '
      + 'in April to July 2026, clad and glazed with finishing works; the stone panels, the glass corner, the roof frame and '
      + 'railing and the multiplex block are illustrated from Street View and the 2026 satellite view, heights estimated.',
  };
}

/** The south front on Vanagaram High Road: stone panels over a glazed ground floor, the framed window box, the glass corner. */
function southFront(M: Modern, e: Edge) {
  const L = e.len;
  // u from the west end (smaller x)
  const wEnd = e.a[0] < e.b[0] ? 0 : L;
  const U = (s: number) => (wEnd === 0 ? s : L - s);
  const span = (s0: number, s1: number): [number, number] => [Math.min(U(s0), U(s1)), Math.max(U(s0), U(s1))];
  const glassFrom = L - 22;
  // the stone part: the upper floors project 1.8 m over the glazed ground floor
  const [a0, a1] = span(0, glassFrom);
  M.wallBox(STONE, e, a0, a1, GF - 0.4, ROOF + PAR, 1.8);
  const fe = { ...subEdge(e, a0, a1), a: at(e, a0, 1.8), b: at(e, a1, 1.8) } as Edge;
  tiles(M, fe, 0.2, fe.len - 0.2, GF - 0.4, ROOF + PAR - 0.2, { step: 3.0, stepY: 1.5, mat: BEIGE, width: 0.05 });
  M.wallBox('darkSteel', e, a0, a1, GF - 0.7, GF - 0.4, 1.9);
  // the framed dark window box on the upper floors, near the west end
  const wb = span(10, 24);
  M.wallBox('darkSteel', e, wb[0], wb[1], GF + FH + 0.6, ROOF - 1.6, 2.4);
  M.wallQuad('darkGlass', e, wb[0] + 0.5, wb[1] - 0.5, GF + FH + 1.1, ROOF - 2.1, 2.42);
  for (let k = 1; k < 4; k++) { const u = wb[0] + ((wb[1] - wb[0]) * k) / 4; M.wallBox('darkSteel', e, u - 0.06, u + 0.06, GF + FH + 1.1, ROOF - 2.1, 2.5); }
  // a second, narrower window slot further east
  const wb2 = span(44, 50);
  M.wallQuad('darkGlass', e, wb2[0], wb2[1], GF + 1.0, ROOF - 1.6, 1.85);
  // the glazed ground floor under the projection
  facade(M, subEdge(e, a0 + 0.4, a1 - 0.2), 0.3, GF - 0.8, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.25, mode: 'office', floor: GF - 1.1, bay: 3.2, mullion: 1.6, frame: 'darkSteel', band: 0.2, spandrel: 'darkSteel' });
  // the glass corner: full height, blue glass in a fine grid, its steel frame over the roof
  const [g0, g1] = span(glassFrom, L);
  M.wallQuad('darkGlass', e, g0, g1, 0.3, ROOF + PAR, 0.04);
  facade(M, subEdge(e, g0, g1), 0.3, ROOF + PAR - 0.2, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.22, mode: 'office', floor: 4.6, bay: 2.2, mullion: 1.1, frame: 'steel', band: 0.25, spandrel: 'steel' });
  roofFrame(M, e, g0, g1);
  // scaffolding on one bay of the stone face (finishing works in 2026)
  scaffold(M, e, U(glassFrom - 9), 6.5, 2.4, ROOF + PAR);
}

/** The east face: the glass corner continues for 15 m with sunshade fins at each floor, then stone. */
function eastFace(M: Modern, e: Edge) {
  const L = e.len;
  // the south end of the east face is the end with the larger z
  const sEnd = e.a[1] > e.b[1] ? 0 : L;
  const U = (s: number) => (sEnd === 0 ? s : L - s);
  const [g0, g1] = [Math.min(U(0), U(15)), Math.max(U(0), U(15))];
  M.wallQuad('darkGlass', e, g0, g1, 0.3, ROOF + PAR, 0.04);
  facade(M, subEdge(e, g0, g1), 0.3, ROOF + PAR - 0.2, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.2, mode: 'office', floor: 4.6, bay: 2.2, mullion: 1.1, frame: 'steel', band: 0.25, spandrel: 'steel' });
  const bar = M.unit('bar', 'steel');
  for (let y = GF; y < ROOF; y += FH) { const c = at(e, (g0 + g1) / 2, 0.1); M.onWall(bar, c[0], y, c[1], e.n, g1 - g0 - 0.4, 0.18, 1.2); }
  roofFrame(M, e, g0, g1);
  const [s0, s1] = [Math.min(U(15), U(L)), Math.max(U(15), U(L))];
  tiles(M, subEdge(e, s0, s1), 0.2, s1 - s0 - 0.2, 0.3, ROOF + PAR - 0.2, { step: 3.0, stepY: 1.5, mat: BEIGE, width: 0.05 });
  if (s1 - s0 > 12) facade(M, subEdge(e, s0 + 3, s1 - 3), 0.3, GF - 0.6, { kind: 'shopfront', wall: STONE, glass: warm('glass'), share: 0.6, fascia: 0.8, fasciaMat: 'darkSteel', pier: 6 });
}

/** The steel frame standing over the glass corner on the roof (posts, a top ring and cross beams). */
function roofFrame(M: Modern, e: Edge, u0: number, u1: number) {
  const y0 = ROOF + PAR, h = 3.4;
  const n = Math.max(1, Math.round((u1 - u0) / 3.5));
  for (let k = 0; k <= n; k++) {
    const u = u0 + ((u1 - u0) * k) / n, p = at(e, u, -0.4), q = at(e, u, -6);
    M.G.post('steel', p[0], p[1], y0, y0 + h, 0.1, 0.1, 6);
    M.G.beam('steel', [p[0], y0 + h, p[1]], [q[0], y0 + h, q[1]], 0.14, 0.2);
    M.G.post('steel', q[0], q[1], ROOF, y0 + h, 0.1, 0.1, 6);
  }
  for (const off of [-0.4, -6]) {
    const a = at(e, u0, off), b = at(e, u1, off);
    M.G.beam('steel', [a[0], y0 + h, a[1]], [b[0], y0 + h, b[1]], 0.16, 0.24);
    M.G.beam('steel', [a[0], y0 + 1.1, a[1]], [b[0], y0 + 1.1, b[1]], 0.06, 0.06);
  }
}

/** A steel guard railing on the roof parapet all round (the roof terrace). */
function roofRail(M: Modern, ring: V2[], y: number) {
  const post = M.unit('fin', 'steel');
  for (const e of ringEdges(ring, 1)) {
    const n = Math.max(1, Math.round(e.len / 2.4));
    for (let k = 0; k <= n; k++) { const p = at(e, (k * e.len) / n, -0.2); M.onWall(post, p[0], y, p[1], e.n, 0.06, 1.1, 0.06); }
    const a = at(e, 0, -0.2), b = at(e, e.len, -0.2);
    M.G.beam('steel', [a[0], y + 1.1, a[1]], [b[0], y + 1.1, b[1]], 0.06, 0.06);
  }
}

/** Scaffolding: steel tubes in a grid out from a wall, centred at u, w wide, d deep, to height h, with boards. */
function scaffold(M: Modern, e: Edge, u: number, w: number, d: number, h: number) {
  const tube = M.unit('box', 'darkSteel');
  const nu = Math.max(1, Math.round(w / 2)), nh = Math.max(1, Math.round(h / 2));
  for (const off of [2.0, 2.0 + d]) {
    for (let k = 0; k <= nu; k++) { const p = at(e, u - w / 2 + (w * k) / nu, off); M.put(tube, p[0], -0.2, p[1], 0, 0.06, h + 0.2, 0.06); }
    for (let j = 1; j <= nh; j++) { const p = at(e, u, off); M.onWall(tube, p[0], (h * j) / nh, p[1], e.n, w, 0.06, 0.06); }
  }
  for (let j = 1; j <= nh; j++) { const p = at(e, u, 2.0 + d / 2); M.onWall(M.unit('box', 'bronze'), p[0], (h * j) / nh - 0.05, p[1], e.n, w, 0.05, d * 0.9); }
}

/** The forecourt: the compound wall on the road with a gate gap, the site hoarding at the east corner, a gravel heap. */
function forecourt(M: Modern, site: V2[], ring: V2[], zRoad: number) {
  const front = ringEdges(site, 4).filter((e) => e.n[1] > 0.9).sort((a, b) => b.len - a.len)[0];
  if (!front) return;
  const L = front.len;
  const wEnd = front.a[0] < front.b[0] ? 0 : L;
  const U = (s: number) => (wEnd === 0 ? s : L - s);
  // the compound wall: grey blocks, 2 m, with gaps for the two gates
  for (const [s0, s1] of [[1, 30], [40, 66], [76, L - 1]] as [number, number][]) {
    if (s1 <= s0) continue;
    const [u0, u1] = [Math.min(U(s0), U(s1)), Math.max(U(s0), U(s1))];
    M.wallBox('concrete', front, u0, u1, -0.5, 2.0, 0.25, -0.6);
  }
  // the hoarding near the east corner: a white board with a red panel (no text), on a steel lattice
  const hu = U(L - 14);
  lattice(M, front, hu, 11, 1.2, 0, 6.5, { mat: 'darkSteel', bay: 3.5, rail: 2.2, off: -2.2 });
  poster(M, front, hu, 2.6, 12, 4.8, { frame: 'white', mat: 'white@0.6', off: -1.0, depth: 0.25 });
  M.wallQuad('red@0.5', front, hu + 0.8, hu + 5.2, 3.0, 6.9, -0.7);
  // work lights on poles along the forecourt (the site is lit at night while the fit-out goes on)
  for (const s of [12, 40, 70]) { const p = at(front, U(s), -6); M.G.post('darkSteel', p[0], p[1], -0.3, 7.5, 0.08, 0.06, 6); M.G.box('floodlight', p[0], 7.6, p[1], 0.7, 0.3, 0.5); }
  // a gravel heap on the forecourt
  const g = at(front, U(L - 30), -4.5);
  M.G.post('stone', g[0], g[1], -0.3, 1.6, 0.4, 3.2, 9);
  void ring; void zRoad;
}
