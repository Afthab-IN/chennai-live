// Pothys (Pothys Traditional), 15 Nageswaran Rao Road at North Usman Road, T. Nagar: the big Pothys silk and
// textile store facing Panagal Park junction, with its tall grey drum on the north-west corner, and the Pothys
// parking lot across Usman Road.
//
// MAPPED: the store is OSM way w1127416926 (53 x 43 m), whose rounded north-west corner is the drum; it wraps round
// the separate three-storey building with Khazana Jewellery that stands in front of it on Usman Road (a tile
// building). The parking lot w1126048194 (an open lot, no building) is joined to the site across the road. Faces are
// found by the compass.
// MEASURED: Google Open Buildings 2.5D 33.6 m (80th percentile); OSM 7 levels. The main roof is at 32 m with a 1.2 m
// parapet, the drum's cornice ring at about the same height and the roof tower above it.
// ILLUSTRATED (Google Street View, April 2026; photographs of December 2025 and November 2026 at the entrance): the
// light-grey drum with darker grey pilasters and its white overhanging cornice ring; the white-tiled main block; the
// dark green roundels with gold rims on the drum and high on the west face (drawn plain, without the P monogram); the
// green steel fire stair between the drum and the block; the white box tower with a cantilevered cap on the roof and
// the green lattice frame on top of it; the entrance at the drum's foot: full-width steps with steel rails, glass
// doors, the white fascia with the red "POTHYS" and "TRADITIONAL", the lightbox above it (its saree models drawn
// plain) and the white half-barrel canopy with the red "போத்தீஸ்" over "ட்ரெடிஷனல்", and a red "போத்தீஸ்" board
// at the drum's foot; the parking lot's cars, its row of green-roofed stack-parking units along the Nalli side and a
// booth. The hawkers' stalls are left out: the pavement in front of the drum is too narrow to place them reliably.
// GUESSED: the window pattern of the tiled walls; what the lot's green-roofed units are (they read as stack parking
// in the satellite view); the floor heights.
// Sources: Google Street View (Apr 2026); Google Maps photographs (Dec 2025, Nov 2026); Pothys' own post (9 Oct 2026,
// trading); Esri satellite view for the roofs and the lot.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type V2, at, centreOf, inset, mass, plant, ringEdges, vault, warm } from './_modern';
import { Shop, face, freeEdge, lattice, ledRun, lot, outer, poster, steps, tiles } from './_stores';

const ROOF = 32.0, PAR = 1.2, DRUM = 31.4, R = 8.6;
const RED = '#c8102e';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1926), M = S.M;
  const ring0 = S.ring('w1127416926');
  if (ring0.length < 3) return { group, notes: 'Pothys footprint (w1127416926) is not mapped.' };
  const N = S.dir('N'), W = S.dir('W');

  // ---------------------------------------------------------------- the drum on the rounded north-west corner
  const north = face(ring0, N), west = outer(ring0, W);
  const { c, ring } = drumCorner(ring0, north, west, R);

  // ---------------------------------------------------------------- the main block: white tiles, few windows
  mass(M, ring, 0, ROOF, { body: 'white', parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  for (const e of ringEdges(ring, 4)) {
    if (e.len < 5) continue;
    tiles(M, e, 0.2, e.len - 0.2, 0.6, ROOF + PAR - 0.2, { step: 1.5, stepY: 1.5, mat: 'stone', width: 0.05 });
    // narrow window strips on the tiled walls, every other storey
    for (let f = 1; f < 7; f += 2) for (let u = 4; u < e.len - 4; u += 7.5) M.wallQuad(warm('darkGlass'), e, u, u + 1.2, 4.6 * f + 1.4, 4.6 * f + 3.0, 0.05);
  }
  // a top cornice band
  for (const e of ringEdges(ring, 4)) M.wallBox('offwhite', e, 0, e.len, ROOF - 0.9, ROOF - 0.2, 0.45, 0);

  // the drum: light grey with darker grey pilasters, a white overhanging cornice ring, the green roundel
  M.G.post('cladding@0.3', c[0], c[1], -1.5, DRUM, R, R, 40, true);
  M.G.post('cladding', c[0], c[1], DRUM - 0.01, DRUM, R, R, 40);
  const pil = M.unit('fin', 'steel');
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * Math.PI * 2, n: V2 = [Math.cos(a), Math.sin(a)];
    if (n[0] * (N[0] + W[0]) + n[1] * (N[1] + W[1]) < -0.2) continue;
    M.onWall(pil, c[0] + n[0] * R, 3.0, c[1] + n[1] * R, n, 0.42, DRUM - 4.4, 0.32);
  }
  M.G.post('white@0.45', c[0], c[1], DRUM - 1.4, DRUM + 0.2, R + 1.1, R + 1.1, 40);
  M.G.post('offwhite', c[0], c[1], DRUM + 0.2, DRUM + 1.1, R - 0.4, R - 0.4, 40);
  // a warm LED line under the cornice ring, lit at night
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2, b = ((k + 1) / 24) * Math.PI * 2, m: V2 = [Math.cos((a + b) / 2), Math.sin((a + b) / 2)];
    if (m[0] * (N[0] + W[0]) + m[1] * (N[1] + W[1]) < -0.4) continue;
    M.G.beam('lamp', [c[0] + Math.cos(a) * (R + 1.15), DRUM - 1.45, c[1] + Math.sin(a) * (R + 1.15)], [c[0] + Math.cos(b) * (R + 1.15), DRUM - 1.45, c[1] + Math.sin(b) * (R + 1.15)], 0.12, 0.12);
  }
  // the green roundel facing the junction, and a second one high on the west face behind Khazana
  const nw: V2 = norm([N[0] + W[0], N[1] + W[1]]);
  roundel(M, [c[0] + nw[0] * (R + 0.1), c[1] + nw[1] * (R + 0.1)], nw, 21.5, 3.0);
  const behind = ringEdges(ring, 6).filter((e) => e.n[0] * W[0] + e.n[1] * W[1] > 0.8 && e !== west).sort((a, b) => b.len - a.len)[0];
  if (behind) {
    const p = at(behind, behind.len * 0.5, 0.4);
    roundel(M, p, behind.n, 25.5, 3.0);
  }

  // the lower beige stone part between the drum and the Khazana building, and the green steel fire stair above it
  {
    const flat = ringEdges(ring, 3).filter((e) => e.n[0] * W[0] + e.n[1] * W[1] > 0.9).sort((a, b) => ((b.a[0] + b.b[0]) * W[0] + (b.a[1] + b.b[1]) * W[1]) - ((a.a[0] + a.b[0]) * W[0] + (a.a[1] + a.b[1]) * W[1]))[0];
    if (flat) M.wallBox('sand', flat, 0.2, flat.len - 0.2, 0, 11.2, 0.5, 0.0);
  }
  {
    const p = at(west, west.len - 1.6, 1.8);
    const t = west.t, n = west.n;
    for (const [a, b] of [[-1.6, -0.2], [1.6, -0.2], [-1.6, 2.6], [1.6, 2.6]]) {
      const q: V2 = [p[0] + t[0] * a + n[0] * b, p[1] + t[1] * a + n[1] * b];
      M.G.post('green', q[0], q[1], 11.2, ROOF - 1, 0.1, 0.1, 4);
    }
    for (let y = 14.4; y < ROOF - 1; y += 3.2) {
      const q: V2 = [p[0] + n[0] * 1.2, p[1] + n[1] * 1.2];
      M.G.box('green', q[0], y, q[1], 3.4, 0.15, 2.9, -Math.atan2(t[1], t[0]));
      const a = [q[0] - t[0] * 1.5, y - 3.1, q[1] - t[1] * 1.5] as [number, number, number], b = [q[0] + t[0] * 1.5, y, q[1] + t[1] * 1.5] as [number, number, number];
      M.G.beam('green', a, b, 0.9, 0.12);
    }
  }

  // ---------------------------------------------------------------- the entrance at the drum's foot, facing Usman Road
  {
    const p: V2 = [c[0] + W[0] * (R + 0.2), c[1] + W[1] * (R + 0.2)];
    const e = freeEdge(p, W, 9.0);
    // full-width steps up to the glass doors, the white fascia with the red letters
    steps(M, e, 0.3, 8.7, 1.0, { n: 6, tread: 0.34, mat: 'granite', rail: 'steel', rails: 3, off: 0.0 });
    M.wallBox('offwhite', e, 0, 9.0, -0.5, 11.4, 0.6, -0.6);
    M.wallQuad(warm('glass'), e, 0.6, 8.4, 1.0, 4.1, 0.05);
    for (let k = 0; k <= 4; k++) M.wallBox('steel', e, 0.6 + k * 1.95 - 0.05, 0.6 + k * 1.95 + 0.05, 1.0, 4.1, 0.08, 0.05);
    S.board(e, 4.5, 4.2, 9.0, 2.4, { mat: 'white@1.3', depth: 0.3, off: 0.05, led: 'lamp', lines: [
      { text: 'POTHYS', h: 1.65, color: RED, glow: 1.6 },
      { text: 'TRADITIONAL', h: 0.6, color: RED, glow: 1.5 },
    ] });
    poster(M, e, 4.5, 6.9, 8.4, 2.6, { frame: 'white@0.8', mat: 'paintPink@1.1', off: 0.1 });
    // the white half-barrel canopy with the Tamil name on it
    const a = at(e, 0.0, 1.0), b = at(e, 9.0, 1.0);
    vault(M, [a, b], 2.0, 9.9, 1.0, { mat: 'white@1.0', rib: 'lamp', ribStep: 3, ends: 'white@1.0' });
    S.text(e, 4.5, 9.65, 'போத்தீஸ்', { h: 1.4, color: RED, glow: 1.6, maxW: 7.5, off: 2.05 });
    S.text(e, 4.5, 9.05, 'ட்ரெடிஷனல்', { h: 0.7, color: RED, glow: 1.6, maxW: 7.5, off: 2.05 });
    M.wallBox('white@1.0', e, 0.2, 8.8, 9.0, 9.95, 1.95, 0.1);
    // a red "போத்தீஸ்" band round the drum's foot, seen from the flyover
    const e2 = freeEdge([c[0] + nw[0] * (R + 0.05), c[1] + nw[1] * (R + 0.05)], nw, 7.0);
    S.board(e2, 3.5, 4.4, 7.0, 1.4, { mat: 'white@1.2', depth: 0.25, led: 'lamp', lines: [{ text: 'போத்தீஸ்', h: 1.3, color: RED, glow: 1.6 }] });
  }

  // ---------------------------------------------------------------- the roof: the box tower with its cap, the lattice
  {
    const t0 = centreOf(ring);
    const p: V2 = [t0[0] * 0.5 + c[0] * 0.5, t0[1] * 0.5 + c[1] * 0.5];
    const rot = -Math.atan2(west.t[1], west.t[0]);
    M.G.box('white@0.35', p[0], ROOF + 2.6, p[1], 7.0, 5.2, 7.0, rot);
    M.G.box('offwhite', p[0], ROOF + 5.45, p[1], 8.6, 0.5, 8.6, rot);
    const e = freeEdge([p[0] + nw[0] * 1.0, p[1] + nw[1] * 1.0], nw, 5.0);
    lattice(M, e, 2.5, 4.4, 1.0, ROOF + 5.7, ROOF + 10.2, { mat: 'green@0.6', bay: 2.2, rail: 1.5, off: -0.5 });
    roundel(M, at(e, 2.5, 0.6), nw, ROOF + 8.0, 2.0);
    plant(M, inset(ring, 5), ROOF, { density: 0.3, kinds: ['ahu', 'tank', 'chiller'], avoid: [[p, 7]] });
  }

  // ---------------------------------------------------------------- night: the drum draped in warm string lights
  // (the Diwali photographs: vertical strands of warm lights round the drum's whole face, the roundel lit, white LED
  // lines on the main block's cornice)
  {
    const nwd: V2 = nw, gap = 3.6 / R;
    for (let k = 0; k < 76; k++) {
      const a = ((k + 0.5) / 76) * Math.PI * 2, n: V2 = [Math.cos(a), Math.sin(a)];
      if (n[0] * (N[0] + W[0]) + n[1] * (N[1] + W[1]) < -0.15) continue;
      const p: V2 = [c[0] + n[0] * (R + 0.45), c[1] + n[1] * (R + 0.45)];
      const da = Math.acos(Math.max(-1, Math.min(1, n[0] * nwd[0] + n[1] * nwd[1])));
      const spans: [number, number][] = da < gap ? [[11.6, 21.5 - 3.4], [21.5 + 3.4, DRUM - 1.5]] : [[11.6, DRUM - 1.5]];
      for (const [y0, y1] of spans) M.G.beam('lamp', [p[0], y0, p[1]], [p[0], y1, p[1]], 0.13, 0.13);
    }
    for (const e of ringEdges(ring, 4)) ledRun(M, e, 0, e.len, ROOF - 0.55, 'white@1.5', 0.5, 0.12);
  }

  // ---------------------------------------------------------------- the Pothys parking lot across Usman Road
  const lotRing = lotPart(kit, lm, ring0);
  if (lotRing.length >= 3) {
    const ln = face(lotRing, N), le = face(lotRing, S.dir('E'));
    lot(M, inset(lotRing, 0.5), { share: 0.55, sheds: { e: ln, n: 6, mat: 'green' }, booth: { p: at(le, le.len * 0.3, -1.6), n: le.n } });
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprints from OSM w1127416926 (the store, its rounded corner built as the drum) and w1126048194 (the parking lot, '
      + 'joined); roof at 32 m from Google 2.5D 33.6 m. The drum, roundels (plain, no monogram), fire stair, roof tower, entrance '
      + 'signs and the lot are illustrated from April 2026 Street View and later photographs.',
  };
}

function norm(v: V2): V2 { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

/**
 * The drum on a rounded corner between two faces: the circle of radius r tangent to both face lines (inside the
 * block), and the footprint with the corner's vertices replaced by points on that circle.
 */
function drumCorner(ring: V2[], a: Edge, b: Edge, r: number): { c: V2; ring: V2[] } {
  // centre: r in from both lines (solve n_a . (c - a.a) = -r and n_b . (c - b.a) = -r)
  const [n1, n2] = [a.n, b.n];
  const k1 = n1[0] * a.a[0] + n1[1] * a.a[1] - r, k2 = n2[0] * b.a[0] + n2[1] * b.a[1] - r;
  const det = n1[0] * n2[1] - n1[1] * n2[0] || 1e-6;
  const c: V2 = [(k1 * n2[1] - n1[1] * k2) / det, (n1[0] * k2 - k1 * n2[0]) / det];
  // the corner's vertices: from the end of edge a to the start of edge b (ring order)
  const n = ring.length, out: V2[] = [];
  const i0 = (a.i + 1) % n, i1 = b.i;
  const inCorner = (i: number) => (i0 <= i1 ? i >= i0 && i <= i1 : i >= i0 || i <= i1);
  const ta = Math.atan2(n1[1], n1[0]), tb = Math.atan2(n2[1], n2[0]);
  let d = tb - ta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  for (let i = 0; i < n; i++) {
    if (!inCorner(i)) { out.push(ring[i]); continue; }
    if (i !== i0) continue;
    for (let k = 0; k <= 8; k++) { const t = ta + (d * k) / 8; out.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]); }
  }
  return { c, ring: out.length >= 3 ? out : ring };
}

/** A dark green roundel with a gold rim (the store's roundel, drawn without its monogram), centre height y. */
function roundel(M: Shop['M'], p: V2, n: V2, y: number, r: number) {
  const t: V2 = [n[1], -n[0]], seg = 20;
  const P = (a: number, rr: number, off: number): [number, number, number] => [p[0] + t[0] * Math.cos(a) * rr + n[0] * off, y + Math.sin(a) * rr, p[1] + t[1] * Math.cos(a) * rr + n[1] * off];
  for (let k = 0; k < seg; k++) {
    const a = (k / seg) * Math.PI * 2, b = ((k + 1) / seg) * Math.PI * 2;
    M.G.triF('green@1.2', P(0, 0, 0.32), P(a, r * 0.86, 0.32), P(b, r * 0.86, 0.32), [n[0], 0, n[1]]);
    M.G.quad('gold@1.5', P(a, r * 0.86, 0.34), P(b, r * 0.86, 0.34), P(b, r, 0.34), P(a, r, 0.34), [n[0], 0, n[1]]);
    M.G.quad('green@0.5', P(a, r, 0.0), P(b, r, 0.0), P(b, r, 0.34), P(a, r, 0.34), [Math.cos((a + b) / 2) * t[0], Math.sin((a + b) / 2), Math.cos((a + b) / 2) * t[1]]);
  }
}

/** The parking lot part of the site: the record's part whose centre is away from the store. */
function lotPart(kit: Kit, lm: Landmark, store: V2[]): V2[] {
  const sc = centreOf(store);
  for (const p of lm.parts ?? []) {
    const r = kit.lineLocal(lm, p) as V2[];
    if (r.length < 3) continue;
    const c = centreOf(r);
    if (Math.hypot(c[0] - sc[0], c[1] - sc[1]) > 25) return r;
  }
  return [];
}
