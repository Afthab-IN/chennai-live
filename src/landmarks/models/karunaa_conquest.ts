// Karuna Conquest IT Park (OSM spells it Karunaa), No. 7 Chennai Tiruvallur High Road, Sai Nagar, Ambattur Industrial
// Estate: a standalone IT office block by Karuna Construction Company (client Mr U. Karunaa Sesh; project management by
// Wisma Projects), completed in 2009: about 4 to 4.9 lakh sq ft on floors of about 44,500 sq ft. Tenants have included
// Tata Communications Transformation Services (8th floor). In November 2026 it is in use.
//
// MAPPED (read from the record at build time): the block on its OSM footprint w354280710 (suppression "self": only this
// building is replaced), with the small wing at its south-west corner as mapped.
// HEIGHTS: OSM tags 6 levels, which is wrong: the listings give a stilt and ten floors ("an 11 storey building") and the
// project manager two levels of parking garage and ten floors of offices. Google's 2.5D model reads 54 m (median) and
// 62.4 m (80th percentile) over the footprint in 2023, its highest values at the ends where the roof frames and the
// white blade rise. The model takes two parking levels of 4.0 m and ten office floors of 4.2 m: the roof at 50.0 m, the
// roof frames to 55 m and the blade to 57 m.
// FROM PHOTOGRAPHS (Google Maps photos, December 2019 and January 2020) AND ESRI IMAGERY (Vantor WV03, 4 March 2026):
// on each long face two solid wings in warm grey cladding with small square windows in a regular grid and, between them,
// a recessed bay of blue glass with white curved balcony slabs; a tall white blade with a rounded top and a curved white
// grille rising above the roof beside the glass bay; white flat-roofed pergola frames on slender posts over the wings'
// roofs; a podium of two louvred parking levels behind a projecting concrete frame; a row of plant along the roof's
// west side and brown terrace tiles in the corners. A tenant's lit sign stands on the glass bay; it is drawn as a plain
// lit panel with no words. No sign with the building's own name shows in the photographs, so none is drawn.
// ILLUSTRATED: the window grid's exact count, the balcony levels, the blade's width and the pergola grids, plant.
// Sources: properties.cityinfoservices.com "Karuna Conquest IT Park" (stilt and 10 floors, ~4,89,500 sq ft, ~44,500 sq ft
// floors, 2009, Karuna Construction Company, No. 7 Chennai Tiruvallur High Road); wismaprojects.in "Karuna Conquest" (2
// parking levels and 10 floors of IT space, 400,000 sq ft); tatacommunications-ts.com contact page (8th floor); Google
// Maps photos; Esri World Imagery; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type Edge, type Facade, type V2, at, compass, facade, inset, ringEdges, seat, subEdgeOf, warm } from './_campus';
import { aviationRoof, louvres, plant, roofParapet } from './_modern';
import { alignedNE } from './_itparks';

const PK = 4.0, FL = 4.2, FLOORS = 10, PODIUM = 2 * PK, ROOF = PODIUM + FLOORS * FL, PAR = 1.2;

/** the solid wings: warm grey cladding with small square windows */
const WING: Facade = { kind: 'punched', wall: 'stone', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'office', floor: FL, bay: 3.1,
  win: [1.2, 1.5], sillH: 1.2, sill: false, margin: 1.2 };
/** the recessed glass bays */
const BAY: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: FL, bay: 3.6, mullion: 1.8,
  mw: 0.08, md: 0.14, frame: 'steel', band: 0.5, spandrel: 'roofBlue', wall: 'roofBlue' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2009);
  const M = C.M;
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const f = kit.feature(lm, 'w354280710');
  const ring = f?.ring && f.ring.length >= 3 ? f.ring : kit.ringLocal(lm);
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const ne = alignedNE(ring, east, north);
  const q = ring.map((p) => ne.N(p));
  const n0 = Math.min(...q.map((x) => x[0])), n1 = Math.max(...q.map((x) => x[0]));
  const e0 = Math.min(...q.map((x) => x[1])), e1 = Math.max(...q.map((x) => x[1]));
  const len = n1 - n0;
  // the glass bay in the middle of each long face: 36 m wide, recessed 1.6 m
  const bayN0 = n0 + len / 2 - 18 + 2.5, bayN1 = bayN0 + 36;

  // ---------------------------------------------------------------- the body
  // the podium stands on the full outline; above it the long faces are notched 1.6 m deep for the glass bays
  const edges = ringEdges(ring, 1);
  const isLong = (e: Edge) => Math.abs(dot(e.n, east)) > 0.7 && e.len > 40;
  const bayOf = (e: Edge): [number, number] => {
    const ua = projAlong(e, ne.P(bayN0, (e0 + e1) / 2)), ub = projAlong(e, ne.P(bayN1, (e0 + e1) / 2));
    return [Math.max(4, Math.min(ua, ub)), Math.min(e.len - 4, Math.max(ua, ub))];
  };
  const notched: V2[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    notched.push(a);
    const e = edges.find((x) => x.a === a && x.b === b);
    if (!e || !isLong(e)) continue;
    const [u0, u1] = bayOf(e);
    notched.push(at(e, u0, 0), at(e, u0, -1.6), at(e, u1, -1.6), at(e, u1, 0));
  }
  M.G.walls('stone', ring, base, y0 + PODIUM);
  M.G.walls('stone', notched, y0 + PODIUM, y0 + ROOF + PAR);
  for (const e of edges) {
    podium(C, e, y0);
    if (!isLong(e)) { facade(M, e, y0 + PODIUM, y0 + ROOF, WING); continue; }
    const [u0, u1] = bayOf(e);
    facade(M, subEdgeOf(e, 0, u0), y0 + PODIUM, y0 + ROOF, WING);
    facade(M, subEdgeOf(e, u1, e.len), y0 + PODIUM, y0 + ROOF, WING);
    // the podium's top in front of the bay
    M.G.cap('concrete', [at(e, u0, 0), at(e, u1, 0), at(e, u1, -1.6), at(e, u0, -1.6)], y0 + PODIUM + 0.05, 1);
    glassBay(C, subEdgeOf(e, u0, u1), y0, dot(e.n, east) > 0);
  }
  roofParapet(M, notched, y0 + ROOF, PAR, { roof: 'concrete', wall: 'stone', coping: 'offwhite' });

  // ---------------------------------------------------------------- the roof: terraces, plant, pergolas
  // brown terrace tiles in the corners, a row of plant along the west side
  for (const [a, b, c, d] of [[n0 + 3, n0 + 17, e0 + 4, e0 + 14], [n1 - 17, n1 - 3, e0 + 4, e0 + 14], [n0 + 3, n0 + 17, e1 - 14, e1 - 4], [n1 - 17, n1 - 3, e1 - 14, e1 - 4]] as [number, number, number, number][]) {
    M.G.prism('terracotta', ne.box(a, b, c, d), y0 + ROOF, y0 + ROOF + 0.15, 'terracotta');
  }
  plant(M, ne.box(n0 + 20, n1 - 20, e0 + 2, e0 + 9), y0 + ROOF, { density: 0.9, kinds: ['chiller', 'ahu', 'chiller'] });
  plant(M, ne.box(n0 + 22, n1 - 22, e0 + 16, e1 - 16), y0 + ROOF, { density: 0.12, kinds: ['tank', 'ahu'] });
  // lift and stair cores
  for (const n of [n0 + 22, n1 - 22]) { const p = ne.P(n, (e0 + e1) / 2); M.G.box('stone', p[0], y0 + ROOF + 2.2, p[1], 8, 4.4, 9, -Math.atan2(north[1], north[0])); }
  // the white pergola frames over the wings' roof terraces: posts and a flat grid at 4.5 m
  for (const [a, b] of [[n0 + 2, n0 + 19], [n1 - 19, n1 - 2]] as [number, number][]) pergola(C, ne, a, b, e0 + 11, e1 - 2, y0 + ROOF);

  // ---------------------------------------------------------------- the white blade beside the east glass bay
  const eastE = edges.filter((e) => isLong(e) && dot(e.n, east) > 0)[0];
  if (eastE) {
    const ub = projAlong(eastE, ne.P(bayN1, e1));
    blade(C, eastE, Math.min(eastE.len - 4, Math.max(4, ub + 4)), y0);
  }

  // ---------------------------------------------------------------- the entrance on the high road (north) and surface parking
  const front = edges.filter((e) => dot(e.n, north) > 0.7).sort((a, b) => b.len - a.len)[0];
  if (front) {
    const u = front.len / 2;
    M.wallBox('white', front, u - 9, u + 9, y0 + PK + 0.2, y0 + PK + 0.8, 6.5);
    for (const s of [-1, 1]) { const p = at(front, u + s * 8.2, 6.0); M.G.post('steel', p[0], p[1], M.g(p[0], p[1]) - 0.3, y0 + PK + 0.2, 0.18, 0.18, 8); }
    M.wallQuad('white@0.4', front, u - 8.8, u + 8.8, y0 + PK + 0.19, y0 + PK + 0.2, 0.2);
    // palms by the entrance
    for (const s of [-1, 1]) for (const d of [3, 9]) { const p = at(front, u + s * (12 + d * 0.3), d + 1); C.grove.palm(p[0], p[1], 7 + M.rand() * 2); }
  }
  aviationRoof(M, inset(ring, 1), y0 + ROOF + PAR);

  C.build(group);
  notes.unshift('Karuna Conquest IT Park (OSM: Karunaa): the block on its OSM footprint with two louvred parking levels and ten office floors (the listings\' stilt and ten floors; OSM\'s 6 levels is wrong), the warm grey wings with small square windows, the recessed blue glass bays with white curved balconies, the tall white blade with its curved grille, the white pergola frames over the roof terraces, plant, and the entrance canopy on the high road. Roof 50 m against the 2.5D\'s 54 to 62 m, which include the blade and frames. The tenant sign on the glass is a plain lit panel; no name sign is drawn.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== parts

/** The two parking levels: a projecting concrete frame with louvred openings, the entrance bays glazed. */
function podium(C: Campus, e: Edge, y0: number) {
  const M = C.M;
  // the frame: a band at each parking floor and posts every 8 m, standing 0.6 m proud
  const nb = Math.max(1, Math.round(e.len / 8));
  for (let k = 0; k <= nb; k++) {
    const u = Math.min(e.len - 0.4, Math.max(0.4, (e.len * k) / nb));
    M.wallBox('concrete', e, u - 0.4, u + 0.4, y0 - 0.3, y0 + PODIUM, 0.6);
  }
  for (const y of [PK, PODIUM]) M.wallBox('concrete', e, 0, e.len, y0 + y - 0.5, y0 + y + 0.1, 0.65);
  // louvres in the openings of both levels (the parking), dimly lit behind at night
  for (const [ya, yb] of [[0.4, PK - 0.6], [PK + 0.4, PODIUM - 0.6]] as [number, number][]) {
    M.wallQuad('darkConcrete@0.3', e, 0.5, e.len - 0.5, y0 + ya, y0 + yb, 0.04);
    louvres(M, e, y0 + ya, y0 + yb, { spacing: 0.5, depth: 0.2, mat: 'steel', u0: 0.5, u1: e.len - 0.5, off: 0.08 });
  }
}

/** A recessed bay of blue glass between the wings, white curved balcony slabs at two levels, a tenant's lit panel. */
function glassBay(C: Campus, e: Edge, y0: number, tenant: boolean) {
  const M = C.M;
  const rec: Edge = { ...e, a: at(e, 0, -1.6), b: at(e, e.len, -1.6) };
  facade(M, rec, y0 + PODIUM, y0 + ROOF, BAY);
  // white curved balcony slabs: a shallow arc bulging 2.4 m out at mid-bay, at the 4th and 8th floors
  for (const k of [3, 7]) {
    const y = y0 + PODIUM + k * FL;
    const segs = 8;
    for (let s = 0; s < segs; s++) {
      const ua = (e.len * s) / segs, ub = (e.len * (s + 1)) / segs;
      const bulge = (u: number) => 2.4 * Math.sin((Math.PI * u) / e.len);
      const d = (bulge(ua) + bulge(ub)) / 2 + 1.6;
      M.wallBox('white', e, ua, ub, y - 0.1, y + 0.45, d, -1.6);
      M.wallBox('glass@0.25', e, ua, ub, y + 0.45, y + 1.5, 0.06, -1.6 + d - 0.06);
    }
  }
  if (tenant) M.wallBox('paintBlue@0.6', e, e.len / 2 - 6, e.len / 2 + 6, y0 + ROOF - 2.6, y0 + ROOF - 0.9, 0.25, -1.4);
}

/** The tall white blade with a rounded top and a curved white grille, standing out of the facade at u. */
function blade(C: Campus, e: Edge, u: number, y0: number) {
  const M = C.M;
  const w = 7.5, top = y0 + ROOF + 7.0, d = 1.2;
  // the slab, its top stepped round towards the bay side
  const steps = 5, R = 4.5;
  M.wallBox('white', e, u - w / 2, u + w / 2, y0 + PODIUM, top - R, d, 0.3);
  for (let k = 0; k < steps; k++) {
    const a = ((k + 1) / steps) * (Math.PI / 2);
    const cut = R * (1 - Math.cos(a));
    M.wallBox('white', e, u - w / 2 + cut, u + w / 2, top - R + (R * k) / steps, top - R + (R * (k + 1)) / steps, d, 0.3);
  }
  // the curved grille: an arc of white bars beside the rounded top
  const arcC: V2 = at(e, u - w / 2, 0.9);
  for (let k = 0; k < 7; k++) {
    const a0 = (k / 7) * (Math.PI / 2), a1 = ((k + 1) / 7) * (Math.PI / 2);
    const P = (a: number): [number, number, number] => [arcC[0] - e.t[0] * (6 * Math.cos(a)), top - 6 + 6 * Math.sin(a), arcC[1] - e.t[1] * (6 * Math.cos(a))];
    M.G.beam('white', P(a0), P(a1), 0.3, 0.3);
    const r0 = P(a0);
    M.G.beam('white', r0, [r0[0], r0[1] - 1.6, r0[2]], 0.18, 0.18);
  }
}

/** A white flat pergola frame over a roof terrace: posts and a grid of beams 4.5 m up. */
function pergola(C: Campus, ne: ReturnType<typeof alignedNE>, n0: number, n1: number, e0: number, e1: number, y: number) {
  const M = C.M, h = 4.5;
  const post = M.unit('box', 'white');
  for (const n of [n0, (n0 + n1) / 2, n1]) for (const e of [e0, (e0 + e1) / 2, e1]) { const p = ne.P(n, e); M.put(post, p[0], y, p[1], 0, 0.4, h, 0.4); }
  for (const n of [n0, n1]) { const a = ne.P(n, e0), b = ne.P(n, e1); M.G.beam('white', [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.5, 0.7); }
  for (const e of [e0, e1]) { const a = ne.P(n0, e), b = ne.P(n1, e); M.G.beam('white', [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.5, 0.7); }
  for (let n = n0 + 2; n < n1 - 1; n += 2) { const a = ne.P(n, e0), b = ne.P(n, e1); M.G.beam('white', [a[0], y + h + 0.3, a[1]], [b[0], y + h + 0.3, b[1]], 0.2, 0.35); }
}

function dot(a: V2, b: V2) { return a[0] * b[0] + a[1] * b[1]; }
/** The distance along an edge of the foot of a point. */
function projAlong(e: Edge, p: V2) { return (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]; }
