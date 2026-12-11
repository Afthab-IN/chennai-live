// VR Chennai, Jawaharlal Nehru Road, Anna Nagar West (Thirumangalam): Virtuous Retail's mall, opened 18 June 2018,
// six levels, about 1 million sq ft of retail in 1.84 million sq ft built, with the 10-screen PVR ICON, The Hive
// co-working floor, and a landscaped terrace with an open-air amphitheatre and a swimming pool.
//
// MAPPED: the footprint is OSM way w634144271 (the box and its long wing towards JN Road); the PVR area w1552400417
// inside it. The record's frame: +x towards the west-north-west, +z north-north-east; the main entrance plaza is the
// open corner between the wing and the box, facing JN Road's side of the site.
// MEASURED: Google Open Buildings 2.5D gives 27.5 m (80th percentile) for the footprint. The box is drawn with its roof
// at 24 m (parapet 25.5 m), the higher white roof sheds over the east half at 29 m and the coloured tower at 34 m.
// ILLUSTRATED (from photographs and the Esri satellite view): the white box and its top-floor glass band; the facade's
// signature, a tall tapering "gopuram" of coloured glass squares in the Madras-check colours over the carved stone
// entrance portal with VR CHENNAI on it, a second coloured block over the second entrance, and the free-standing
// coloured cube in the plaza; the VR letters on the white wall; coloured shop awnings; the roof decks (the open-air
// amphitheatre and lawns, the hall with the dark pyramid roof, the pool, the football turf, the white tensile vault,
// the round garden) and the roof sheds, the oval dome and plant over the east half; the plaza's planters, water channel
// and palms.
// Sources: Wikipedia "VR Chennai" (opening date, six levels, areas, PVR ICON, facade inspired by gopurams and Madras
// checks, amphitheatre, Hive); Everwood WPC project page (terrace amphitheatre, swimming pool and recreation space);
// photographs on vrchennai.com, WhatsHot (2020) and Society of Green Makers (the plaza and entrance); Esri World Imagery
// for the roof; Google 2.5D for the height.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type MKey, type V2, type V3, at, canopy, clip, edgeOf, ellipse, facade, inset, mass, plant, rect,
  ringEdges, sign, signBand, solar, uplights, vault, warm, inside,
} from './_modern';

const ROOF = 24.0, PAR = 1.5, TOWER = 34.0;
/** the Madras-check colours of the coloured glass (lit copies: they glow in their own colour at night) */
const CHECK: MKey[] = ['red@0.95', 'paintOrange@0.95', 'paintYellow@0.95', 'paintGreen@0.95', 'paintBlue@0.95', 'paintYellow@0.95', 'boxBlue@0.95', 'paintCyan@0.9', 'red@0.95', 'paintGreen@0.95'];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2018);
  const ring = kit.feature(lm, 'w634144271')?.ring ?? kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'VR Chennai footprint missing.' };
  const edges = ringEdges(ring, 0.5);
  // the plaza corner: the sharpest reflex (inward) corner of the outline, where the wing meets the box
  let ci = 0, best = -Infinity;
  const sgn = Math.sign(signedArea(ring)) || 1;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], a = ring[(i - 1 + ring.length) % ring.length], b = ring[(i + 1) % ring.length];
    const ux = p[0] - a[0], uz = p[1] - a[1], vx = b[0] - p[0], vz = b[1] - p[1];
    const cross = ux * vz - uz * vx;
    if (cross * sgn > 0) continue; // convex corner
    const turn = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uz * vz) / ((Math.hypot(ux, uz) * Math.hypot(vx, vz)) || 1))));
    if (turn > best) { best = turn; ci = i; }
  }
  const corner = ring[ci];
  // the two facades that meet at the plaza corner: the wing's long face and the box's entrance face
  const eWing = edges.find((e) => e.b === corner) ?? edges[0];
  const eBox = edges.find((e) => e.a === corner) ?? edges[1];

  // ---------------------------------------------------------------- the white box
  const white: MKey = 'white';
  mass(M, ring, 0, ROOF, { body: white, parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  for (const e of edges) {
    if (e.len < 4) continue;
    // a top-floor glass band (restaurants and The Hive) on the long faces, glass shopfronts on the plaza faces
    if (e.len > 25) facade(M, e, ROOF - 5.4, ROOF - 1.2, { kind: 'ribbon', wall: white, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.85, mode: 'retail', floor: 4.2, band: 0.6, bay: 5, margin: 6 });
    if (e === eWing || e === eBox) {
      facade(M, e, 0.2, 5.6, { kind: 'shopfront', wall: white, glass: 'glass', lit: warm('glass'), share: 0.9, fascia: 0.9, fasciaMat: 'white', pier: 7 });
      uplights(M, e, 3, e.len - 3, 0, 9);
    }
  }
  // the coloured shop awnings along the wing's plaza face (yellow, blue, orange)
  {
    const e = eWing, cols: MKey[] = ['paintYellow', 'paintBlue', 'paintYellow', 'paintOrange', 'boxBlue', 'paintYellow'];
    for (let k = 0, u = e.len - 30; u > 20 && k < 9; u -= 12, k++) awning(M, e, u - 4.5, u + 4.5, 4.6, 2.2, cols[k % cols.length]);
  }

  // ---------------------------------------------------------------- the coloured "gopuram" over the main entrance
  // it stands at the plaza corner, facing out along the bisector of the two facades
  const bis: V2 = norm([eWing.n[0] + eBox.n[0], eWing.n[1] + eBox.n[1]]);
  const tBase: V2 = [corner[0] + bis[0] * 4.5, corner[1] + bis[1] * 4.5];
  gopuram(M, tBase, bis, 15.5, 12.4, 9.5, 0.4, TOWER, 7, 14);
  // the carved portal stands in front of the tower's foot
  portal(M, [tBase[0] + bis[0] * 4.75, tBase[1] + bis[1] * 4.75], bis);
  // at night the plaza faces are washed with light and the parapet edge glows warm
  for (const e of [eWing, eBox]) {
    M.wallQuad('white@0.28', e, 0, e.len, 5.6, ROOF + PAR - 0.05, 0.03);
    const a = at(e, 0, 0.15), b = at(e, e.len, 0.15);
    M.G.beam('paintYellow@0.9', [a[0], ROOF + PAR - 0.2, a[1]], [b[0], ROOF + PAR - 0.2, b[1]], 0.25, 0.25);
  }
  // the second coloured block over the second entrance, along the box's plaza face
  if (eBox.len > 40) {
    const u = eBox.len * 0.55, p = at(eBox, u, 3.4);
    gopuram(M, p, eBox.n, 13.5, 13.5, 7.5, 0.4, ROOF - 0.5, 6, 9, true);
    // its sign band (the Tamil VR சென்னை, drawn as a plain lit band: the block letters are Latin only)
    signBand(M, eBox, u - 6, u + 6, 5.8, 1.3, { back: 'offwhite', mats: ['gold@0.8'] });
    canopy(M, eBox, u - 5, u + 5, 5.4, 4.2, { glass: 'glass@0.4', ties: true });
  }
  // the VR letters on the white wall beside the tower (bronze-gold, lit at night)
  sign(M, 'VR', { at: at(eWing, eWing.len - 17, 0.05), y: ROOF - 7.6, n: eWing.n, h: 6.4, depth: 0.45, mat: 'gold@0.7', spacing: 1.2 });
  // tenant panels on the wing face high up (generic lit bands, no names)
  signBand(M, eWing, eWing.len - 46, eWing.len - 24, ROOF - 9.5, 2.6, { back: null, mats: ['sign', 'gold@0.8', 'black'] });

  // ---------------------------------------------------------------- roof: decks over the west half and the wing
  const yR = ROOF + 0.05;
  const xSplit = 15;
  const east = clip(ring, 0, xSplit, true), west = clip(ring, 0, xSplit, false);
  // east half: the white roof sheds, the oval dome over the central atrium, plant and solar panels
  if (east.length >= 3) {
    for (const r of [clip(clip(east, 1, -12, true), 0, xSplit + 6, true), clip(clip(east, 1, -14, false), 0, 28, true)]) {
      if (r.length < 3) continue;
      const rr = inset(r, 3.5);
      if (rr.length < 3) continue;
      mass(M, rr, ROOF, ROOF + 4.6, { body: 'offwhite', parapet: 0.3, roof: 'white', coping: 'white', base: ROOF - 0.3, facade: null });
      shedRidges(M, rr, ROOF + 4.95);
    }
    ovalDome(M, [60, -26], 22, 14, yR, 6.5);
    plant(M, rect(40, -66, 95, -44), yR, { density: 0.7, kinds: ['chiller', 'ahu', 'tower'] });
    solar(M, rect(60, -64, 98, -46), yR + 0.1, { share: 0.9 });
  }
  if (west.length >= 3) decks(M, west, yR);

  // ---------------------------------------------------------------- the plaza
  const grove = new Grove(kit, lm, 7);
  // the free-standing coloured cube near the drive
  const cube: V2 = [corner[0] + bis[0] * 38 - eBox.t[0] * 4, corner[1] + bis[1] * 38 - eBox.t[1] * 4];
  gopuram(M, cube, bis, 7.5, 7.5, 7.5, 0.9, 9.2, 5, 6, true, true);
  M.G.box('offwhite', cube[0], 0.45, cube[1], 8.6, 0.9, 8.6, -Math.atan2(bis[1], bis[0]));
  // the square tree planters with red flowers, and the long water channel with lilies along the entrance
  for (const [du, dv] of [[-10, 14], [4, 14], [-10, 26], [4, 26]] as [number, number][]) {
    const p: V2 = [corner[0] + bis[0] * dv + eBox.t[0] * du, corner[1] + bis[1] * dv + eBox.t[1] * du];
    M.G.box('darkGranite', p[0], 0.25, p[1], 3.2, 0.9, 3.2, -Math.atan2(bis[1], bis[0]));
    M.G.box('red', p[0], 0.75, p[1], 2.8, 0.12, 2.8, -Math.atan2(bis[1], bis[0]));
    grove.tree(p[0], p[1], 2.8, 6.5);
  }
  const ch0: V2 = [tBase[0] + bis[0] * 9 - eWing.t[0] * 6, tBase[1] + bis[1] * 9 - eWing.t[1] * 6];
  const ch1: V2 = [ch0[0] - eWing.t[0] * 30, ch0[1] - eWing.t[1] * 30];
  basin(M, ch0, ch1, 2.4);
  // banana plants and palms along the far edge of the plaza (the garden strip)
  for (let k = 0; k < 7; k++) {
    const p: V2 = [corner[0] + bis[0] * 44 + eWing.t[0] * (k * 7 - 26), corner[1] + bis[1] * 44 + eWing.t[1] * (k * 7 - 26)];
    if (inside(p, ring)) continue;
    grove.palm(p[0], p[1], 6 + M.rand() * 2.5, 2.6);
  }
  grove.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w634144271, roof height from Google 2.5D (27.5 m, 80th percentile); the coloured gopuram '
      + 'tower, entrances, signs, roof decks and plaza are illustrated from photographs and the satellite view.',
  };
}

function signedArea(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}
const norm = (v: V2): V2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/**
 * A tapering block of coloured glass squares on a dark frame (the VR "gopuram"): base centre c, facing n, bottom
 * width w0 and top width w1 across, depth d, from y0 to y1, cols x rows squares on the front (fewer on the sides).
 * full: squares on all four sides and the top (the free-standing cube).
 */
function gopuram(M: Modern, c: V2, n: V2, w0: number, w1: number, d: number, y0: number, y1: number, cols: number, rows: number,
  full = false, top = false) {
  const t: V2 = [n[1], -n[0]];
  const P = (u: number, v: number, y: number): V3 => {
    // u across (scaled by the taper at height y), v back from the front face
    const k = (y - y0) / (y1 - y0), w = w0 + (w1 - w0) * k, dd = d * (1 - 0.12 * k);
    const uu = u * w / 2, vv = v * dd;
    return [c[0] + t[0] * uu - n[0] * (vv - dd / 2) , y, c[1] + t[1] * uu - n[1] * (vv - dd / 2)];
  };
  const frame: MKey = 'black';
  // the frame body: four faces and the top
  const corners = [[-1, 0], [1, 0], [1, 1], [-1, 1]];
  for (let i = 0; i < 4; i++) {
    const [ua, va] = corners[i], [ub, vb] = corners[(i + 1) % 4];
    const A = P(ua, va, y0 - 0.4), B = P(ub, vb, y0 - 0.4), C = P(ub, vb, y1), D = P(ua, va, y1);
    const mid: V3 = [(A[0] + B[0]) / 2 - c[0], 0, (A[2] + B[2]) / 2 - c[1]];
    M.G.quad(frame, A, B, C, D, mid);
  }
  M.G.quad(frame, P(-1, 0, y1), P(1, 0, y1), P(1, 1, y1), P(-1, 1, y1), [0, 1, 0]);
  // the squares: front face always; the sides when full, else the outer half of each side
  const faces: { a: [number, number]; b: [number, number]; n: number }[] = [
    { a: [-1, 0], b: [1, 0], n: cols },
    { a: [1, 0], b: [1, 1], n: Math.max(2, Math.round((cols * d) / w0)) },
    { a: [-1, 1], b: [-1, 0], n: Math.max(2, Math.round((cols * d) / w0)) },
  ];
  if (full) faces.push({ a: [1, 1], b: [-1, 1], n: cols });
  const gap = 0.09, off = 0.08;
  let seed = Math.floor(Math.abs(c[0] * 7 + c[1] * 13)) % 97;
  const pick = () => { seed = (seed * 37 + 11) % 101; return CHECK[(seed + Math.floor(M.rand() * 3)) % CHECK.length]; };
  for (const f of faces) {
    for (let r = 0; r < rows; r++) {
      const ya = y0 + ((y1 - y0) * r) / rows + gap, yb = y0 + ((y1 - y0) * (r + 1)) / rows - gap;
      for (let k = 0; k < f.n; k++) {
        const s0 = k / f.n + gap / 10, s1 = (k + 1) / f.n - gap / 10;
        const L = (s: number, y: number): V3 => {
          const ua = f.a[0] + (f.b[0] - f.a[0]) * s, va = f.a[1] + (f.b[1] - f.a[1]) * s;
          const p = P(ua, va, y);
          // push out along the face normal (turned away from the block's axis)
          const fa = P(f.a[0], f.a[1], y), fb = P(f.b[0], f.b[1], y), cc = P(0, 0.5, y);
          const ex = fb[0] - fa[0], ez = fb[2] - fa[2], el = Math.hypot(ex, ez) || 1;
          let nx = ez / el, nz = -ex / el;
          if (nx * ((fa[0] + fb[0]) / 2 - cc[0]) + nz * ((fa[2] + fb[2]) / 2 - cc[2]) < 0) { nx = -nx; nz = -nz; }
          return [p[0] + nx * off, p[1], p[2] + nz * off];
        };
        const A = L(s0, ya), B = L(s1, ya), C = L(s1, yb), D = L(s0, yb);
        const cc = P(0, 0.5, (ya + yb) / 2);
        M.G.quad(pick(), A, B, C, D, [(A[0] + B[0]) / 2 - cc[0], 0, (A[2] + B[2]) / 2 - cc[2]]);
      }
    }
  }
  if (top) {
    // squares on the top of the cube
    const m = Math.max(2, cols - 1);
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
      const u0 = -1 + (2 * i) / m + 0.04, u1 = -1 + (2 * (i + 1)) / m - 0.04, v0 = j / m + 0.02, v1 = (j + 1) / m - 0.02;
      const y = y1 + 0.05;
      M.G.quad(pick(), P(u0, v0, y), P(u1, v0, y), P(u1, v1, y), P(u0, v1, y), [0, 1, 0]);
    }
  }
}

/** The carved stone portal at the foot of the tower: a stone frame with relief panels, a glass canopy, VR CHENNAI. */
function portal(M: Modern, c: V2, n: V2) {
  const t: V2 = [n[1], -n[0]];
  const e = edgeOf([c[0] - t[0] * 9, c[1] - t[1] * 9], [c[0] + t[0] * 9, c[1] + t[1] * 9], [c[0] + n[0] * 10, c[1] + n[1] * 10]);
  // the portal stands proud of the tower's foot
  const off = 0.5;
  M.wallBox('offwhite', e, 0, e.len, 0, 9.2, 1.4, off);
  // relief: a grid of carved panels in the darker stone, and the band over the doors
  for (let k = 0; k < 6; k++) {
    for (let r = 0; r < 2; r++) M.wallBox('stone', e, 0.6 + k * 2.9, 0.6 + k * 2.9 + 2.4, 5.4 + r * 1.75, 5.4 + r * 1.75 + 1.45, 0.12, off + 1.4);
  }
  M.wallBox('stone', e, 0.6, e.len - 0.6, 8.6, 9.0, 0.2, off + 1.4);
  // the doors (glass, lit at night) and their frame
  M.wallQuad(warm('glass'), e, 3.2, e.len - 3.2, 0.2, 4.6, off + 1.45);
  M.wallBox('stone', e, 2.6, 3.2, 0, 4.9, 0.3, off + 1.4);
  M.wallBox('stone', e, e.len - 3.2, e.len - 2.6, 0, 4.9, 0.3, off + 1.4);
  // VR CHENNAI over the doors, in gold letters
  sign(M, 'VR CHENNAI', { at: at(e, e.len / 2, off + 1.45), y: 4.95, n: e.n, h: 0.95, depth: 0.15, mat: 'gold@0.8', maxW: e.len - 3 });
  // the sloping glass canopy over the entrance
  canopy(M, subEdge0(e, off + 1.4), 2.4, e.len - 2.4, 5.0, 4.5, { glass: 'glassBlue@0.35', drop: 0.6, ties: true, t: 0.2 });
}

function subEdge0(e: Edge, off: number): Edge {
  return { ...e, a: [e.a[0] + e.n[0] * off, e.a[1] + e.n[1] * off], b: [e.b[0] + e.n[0] * off, e.b[1] + e.n[1] * off] };
}

/** A sloping fabric awning over a shopfront, from u0 to u1, its top edge at y, projecting d. */
function awning(M: Modern, e: Edge, u0: number, u1: number, y: number, d: number, m: MKey) {
  const A = at(e, u0, 0.1), B = at(e, u1, 0.1), C = at(e, u1, d), D = at(e, u0, d);
  M.G.quad(m, [A[0], y, A[1]], [B[0], y, B[1]], [C[0], y - 1.0, C[1]], [D[0], y - 1.0, D[1]], [e.n[0], 1, e.n[1]]);
  M.G.quad(m, [D[0], y - 1.0, D[1]], [C[0], y - 1.0, C[1]], [C[0], y - 1.4, C[1]], [D[0], y - 1.4, D[1]], [e.n[0], 0, e.n[1]]);
}

/** Low ridges over a white roof shed (its metal roof panels). */
function shedRidges(M: Modern, r: V2[], y: number) {
  const b = { x0: Math.min(...r.map((p) => p[0])), x1: Math.max(...r.map((p) => p[0])) };
  const bar = M.unit('box', 'offwhite');
  for (let x = b.x0 + 6; x < b.x1 - 3; x += 12) {
    const zs: number[] = [];
    for (let i = 0; i < r.length; i++) {
      const p = r[i], q = r[(i + 1) % r.length];
      if ((p[0] > x) !== (q[0] > x)) zs.push(p[1] + ((x - p[0]) / (q[0] - p[0])) * (q[1] - p[1]));
    }
    zs.sort((a, c) => a - c);
    for (let i = 0; i + 1 < zs.length; i += 2) M.put(bar, x, y - 0.1, (zs[i] + zs[i + 1]) / 2, 0, 0.5, 0.35, zs[i + 1] - zs[i]);
  }
}

/** An oval metal dome over the central atrium, with a glazed crown ring. */
function ovalDome(M: Modern, c: V2, rx: number, rz: number, y: number, h: number) {
  M.G.walls('offwhite', ellipse(c, rx, rz, 28), y - 0.2, y + 1.2);
  const rings = 6;
  for (let k = 0; k < rings; k++) {
    const t0 = k / rings, t1 = (k + 1) / rings;
    const r0 = Math.cos((t0 * Math.PI) / 2), r1 = Math.cos((t1 * Math.PI) / 2);
    const y0 = y + 1.2 + Math.sin((t0 * Math.PI) / 2) * h, y1 = y + 1.2 + Math.sin((t1 * Math.PI) / 2) * h;
    const A = ellipse(c, rx * r0, rz * r0, 28), B = ellipse(c, rx * Math.max(0.02, r1), rz * Math.max(0.02, r1), 28);
    for (let i = 0; i < 28; i++) {
      const j = (i + 1) % 28;
      M.G.quad(k === rings - 2 ? 'glass@0.4' : 'steel', [A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]],
        [A[i][0] - c[0], 1.5, A[i][1] - c[1]]);
    }
  }
}

/** A raised water basin (the lily channel, a pool), its rim a little above the paving. */
function basin(M: Modern, a: V2, b: V2, w: number) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = (-dz / L) * (w / 2), nz = (dx / L) * (w / 2);
  const r: V2[] = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]];
  M.G.walls('darkGranite', r, -0.5, 0.45);
  M.G.cap('water', inset(r, 0.25), 0.35, 1);
  M.G.prism('darkGranite', r, 0.35, 0.45, null);
  for (let k = 0; k < 8; k++) {
    const s = (k + 0.5) / 8, p: V2 = [a[0] + dx * s + nx * 0.3 * Math.sin(k), a[1] + dz * s + nz * 0.3 * Math.sin(k)];
    M.G.box('white', p[0], 0.42, p[1], 0.6, 0.12, 0.6);
  }
}

/**
 * The roof decks over the west half and the wing: the open-air amphitheatre and its lawns, the hall with the dark
 * pyramid roof, the pool, the football turf, the white tensile vault and the round garden, with trees along the edge.
 */
function decks(M: Modern, west: V2[], y: number) {
  const inWest = (p: V2) => inside(p, west);
  // deck paving over the whole terrace (a little above the roof)
  M.G.cap('offwhite', inset(west, 1.2), y + 0.15, 1);
  const yd = y + 0.2;
  // amphitheatre: stepped arcs round a round stage, opening towards the north-west
  const ac: V2 = [-127, 30];
  if (inWest(ac)) {
    const face = Math.atan2(-0.6, 1);
    for (let s = 0; s < 8; s++) {
      const r0 = 6 + s * 1.05, r1 = r0 + 1.05, h = 0.45 * (s + 1);
      const pts: V2[] = [];
      const a0 = face + Math.PI * 0.5, a1 = face + Math.PI * 1.5;
      for (let k = 0; k <= 12; k++) { const a = a0 + ((a1 - a0) * k) / 12; pts.push([ac[0] + Math.cos(a) * r1, ac[1] + Math.sin(a) * r1]); }
      for (let k = 12; k >= 0; k--) { const a = a0 + ((a1 - a0) * k) / 12; pts.push([ac[0] + Math.cos(a) * r0, ac[1] + Math.sin(a) * r0]); }
      M.G.prism(s % 2 ? 'stone' : 'offwhite', pts, yd, yd + h);
    }
    M.G.prism('sandstone', ellipse(ac, 5.6, 5.6, 16), yd, yd + 0.6);
    // the lawn round it
    M.G.prism('grass', ellipse([ac[0] - 2, ac[1] + 4], 16, 12, 18).filter(inWest), yd, yd + 0.35);
  }
  // the hall with the dark pyramid roof
  const hc: V2 = [-95, 22];
  if (inWest(hc)) {
    const ang = Math.atan2(0.38, 0.92);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const W = (u: number, v: number): V2 => [hc[0] + u * ca - v * sa, hc[1] + u * sa + v * ca];
    const r = [W(-15, -11), W(15, -11), W(15, 11), W(-15, 11)];
    M.G.walls('offwhite', r, yd, yd + 5.2);
    for (const e of ringEdges(r, 2)) facade(M, e, yd + 0.4, yd + 4.6, { kind: 'ribbon', wall: 'offwhite', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.7, mode: 'retail', floor: 4.2, band: 0.5, bay: 4 });
    const apex1: V3 = [W(-6, 0)[0], yd + 10.5, W(-6, 0)[1]], apex2: V3 = [W(6, 0)[0], yd + 10.5, W(6, 0)[1]];
    const R = (u: number, v: number): V3 => { const p = W(u, v); return [p[0], yd + 5.2, p[1]]; };
    M.G.quad('darkGranite', R(-16, -12), R(16, -12), apex2, apex1, [-sa * -1, 1, ca * -1]);
    M.G.quad('darkGranite', R(16, 12), R(-16, 12), apex1, apex2, [-sa, 1, ca]);
    M.G.triF('darkGranite', R(-16, 12), R(-16, -12), apex1, [-ca, 1, -sa]);
    M.G.triF('darkGranite', R(16, -12), R(16, 12), apex2, [ca, 1, sa]);
  }
  // the pool on its raised deck
  const pc: V2 = [-44, 0];
  if (inWest(pc)) {
    const pr = rect(pc[0] - 10, pc[1] - 12, pc[0] + 10, pc[1] + 12);
    M.G.prism('offwhite', inset(pr, -2.5), yd, yd + 1.0);
    M.G.cap('water', inset(pr, 0.4), yd + 1.04, 1);
    for (let k = 0; k < 6; k++) M.G.box('white', pc[0] + 12.2, yd + 1.3, pc[1] - 9 + k * 3.6, 1.8, 0.5, 0.8);
  }
  // the football turf with its lines and a net fence on posts
  const tc: V2 = [4, -19];
  if (inWest(tc)) {
    const tr = rect(tc[0] - 14, tc[1] - 17, tc[0] + 14, tc[1] + 17);
    M.G.prism('pitch', tr, yd, yd + 0.15);
    for (const v of [-16.4, 0, 16.4]) M.G.box('marking', tc[0], yd + 0.18, tc[1] + v, 26, 0.03, 0.15);
    for (const u of [-13.4, 13.4]) M.G.box('marking', tc[0] + u, yd + 0.18, tc[1], 0.15, 0.03, 33);
    for (const e of ringEdges(tr, 1)) {
      const n = Math.max(1, Math.round(e.len / 4));
      for (let k = 0; k <= n; k++) { const p = at(e, (e.len * k) / n, 0.2); M.G.post('darkSteel', p[0], p[1], yd, yd + 6, 0.06, 0.06, 4); }
      const a = at(e, 0, 0.2), b = at(e, e.len, 0.2);
      M.G.beam('darkSteel', [a[0], yd + 6, a[1]], [b[0], yd + 6, b[1]], 0.08, 0.08);
      M.G.beam('darkSteel', [a[0], yd + 3, a[1]], [b[0], yd + 3, b[1]], 0.05, 0.05);
    }
  }
  // the white tensile vault over the events terrace
  const vc: V2 = [-20, -9];
  if (inWest(vc)) {
    vault(M, [[vc[0] - 13, vc[1]], [vc[0] + 13, vc[1]]], 22, yd + 2.2, 7.0, { mat: 'membrane', rib: 'white', ribStep: 4.3, ends: null });
    for (const u of [-13, -4.3, 4.3, 13]) for (const s of [-1, 1]) M.G.post('white', vc[0] + u, vc[1] + s * 11, yd, yd + 2.4, 0.22, 0.22, 6);
  }
  // the round garden with radial paths
  const gc: V2 = [-22, -55];
  if (inWest(gc)) {
    M.G.prism('sandstone', ellipse(gc, 12, 12, 20), yd, yd + 0.2);
    for (let k = 0; k < 8; k++) {
      const a0 = (k / 8) * Math.PI * 2 + 0.12, a1 = ((k + 1) / 8) * Math.PI * 2 - 0.12;
      const pts: V2[] = [];
      for (let j = 0; j <= 4; j++) { const a = a0 + ((a1 - a0) * j) / 4; pts.push([gc[0] + Math.cos(a) * 11.2, gc[1] + Math.sin(a) * 11.2]); }
      for (let j = 4; j >= 0; j--) { const a = a0 + ((a1 - a0) * j) / 4; pts.push([gc[0] + Math.cos(a) * 3.5, gc[1] + Math.sin(a) * 3.5]); }
      M.G.prism('grass', pts, yd + 0.2, yd + 0.5);
    }
    M.G.post('white', gc[0], gc[1], yd + 0.2, yd + 1.4, 1.6, 1.4, 10);
  }
  // planters with small trees along the terrace's edges
  for (const e of ringEdges(inset(west, 2.5), 8)) {
    const n = Math.floor(e.len / 9);
    for (let k = 1; k < n; k++) {
      const p = at(e, (e.len * k) / n);
      if ([ac, hc, pc, tc, vc, gc].some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 18)) continue;
      M.G.box('darkGranite', p[0], yd + 0.45, p[1], 1.6, 0.9, 1.6);
      M.G.add('grass', icos(p[0], yd + 2.4, p[1], 1.3 + M.rand() * 0.4));
    }
  }
}

/** A small low-poly tree crown for the roof planters. */
function icos(x: number, y: number, z: number, r: number) { return new THREE.IcosahedronGeometry(r, 0).scale(1, 0.8, 1).translate(x, y, z); }
