// Anna Centenary Library, Kotturpuram, on Gandhi Mandapam Road: the state's flagship public library, built by the Public
// Works Department to the design of C. R. Narayana Rao (Architects and Engineers). Foundation stone 16 August 2008,
// inaugurated by Chief Minister M. Karunanidhi on 15 September 2010 (Anna's 102nd birth anniversary), open to the public
// from 20 September 2010. Ground plus eight floors, 3.75 lakh sq ft (37,165 m2 gross) on a 3.23 ha site; reading floors
// face north and east behind fully glazed walls; the service cores and an eight-floor atrium with an outward sloping glass
// wall on the south-west side, under a deep white pergola roof; a separate auditorium block to the south (about 1,200
// seats) whose roof is a crescent-shaped open-air amphitheatre; green roofs; IGBC LEED Gold (2010). Roofs and glass were
// repaired by the PWD from January 2022; a children's science park was added in 2025.
//
// MAPPED (read from the record at build time): the building w1128434720 (suppression "self"), its main library block (the
// 71 x 72 m square, read by clipping the outline) and the lower auditorium wing (the rest of the outline, with its curved
// west side); the statue of C. N. Annadurai n10316679521, on the roundabout in front of the entrance; the flagpole
// n10316681217. Height: the record's 39.6 m (Google 2.5D), which a 5.5 m ground floor and eight floors of 4.2 m match.
// MEASURED: Google 2.5D read over the outline: the library block 30 to 50 m (the pergola corner the highest), the wing
// 11 to 18 m.
// FROM PHOTOGRAPHS (Wikimedia Commons: "Anna Century library", "\"Anna centenary library\"", "Anna centenary library,
// evening time"): light blue glass in a grid of white square aluminium panels; a broad white band over the entrance
// colonnade; the corner atrium whose glass floors step outwards as they rise, under a white lattice pergola of diamond
// coffers carried by a tall grey pier at the corner; ANNA CENTENARY LIBRARY in dark letters on the pergola's fascia (the
// Tamil name on the other face is not drawn: the block alphabet has no Tamil letters); the gateway of pink stone with
// two beams carrying the Tamil and English names; Anna seated, in bronze, on a pedestal in the forecourt.
// ILLUSTRATED: the gateway's position (it is not mapped; placed on the axis of the statue and the entrance), the exact
// bay rhythm, the amphitheatre's steps and stage, the green roofs, the planting and fountain round the statue, the lit
// pattern of the reading floors at night.
// Sources: annacentenarylibrary.org (About us: dates, floors, area, parking); Construction World, October 2010 (architect,
// layout, atrium, auditorium, amphitheatre, glass); Wikipedia "Anna Centenary Library" (cost, auditorium, LEED Gold);
// Dinamalar, 12 September 2010 (light blue glass, the bronze statue); Vikatan, 2022, and Maalaimalar, 18 January 2022
// (repairs); DT Next, 2025 (science park); RobAid 2012 (green roofs); Google Open Buildings 2.5D; Esri imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, centreOf, edgeOf, facade, facing, gatehouse, inset, nameSign, ringEdges,
  roundabout, seat, subEdgeOf, warm,
} from './_campus';
import { clipBox } from './_airport';
import { mass, plant } from './_modern';
import { seatedFigure } from './_memorial';

const ID = { LIB: 'w1128434720', STATUE: 'n10316679521', FLAG: 'n10316681217' };
const GF = 5.5, FL = 4.2, FLOORS = 8;
/** light blue glass in a grid of white square panels (photographs) */
const glassGrid: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.55, mode: 'office', floor: FL, bay: 3.6, mullion: 1.8, mw: 0.16, md: 0.2, frame: 'white', band: 0.9, spandrel: 'white', wall: 'white' };
const whitePanels: Facade = { kind: 'punched', wall: 'white', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.4, mode: 'office', floor: FL, bay: 3.0, win: [0.8, 3.0], sillH: 0.6 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2010);
  const M = C.M;
  const ring = kit.feature(lm, ID.LIB)?.ring ?? kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Anna Centenary Library outline missing.' };

  // the library block: the square part of the outline (its faces run along the model axes), the wing the rest
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const x1 = Math.max(...xs), z1 = Math.max(...zs);
  // the block's west face is the outline's longest edge parallel to z on the inside; its south face the longest along x
  const xW = pickLine(ring, x1 - 85, x1 - 50), zS = pickLine(ring, z1 - 85, z1 - 55, true);
  const lib = clipBox(ring, xW - 0.3, x1 + 1, zS - 0.3, z1 + 1);
  const wingW = clipBox(ring, -1e4, xW - 0.3, -1e4, 1e4), wingS = clipBox(ring, xW - 0.3, 1e4, -1e4, zS - 0.3);
  const st = seat(M, ring), y0 = st.y;
  const top = y0 + GF + FLOORS * FL;
  const notes: string[] = [];

  // ---------------------------------------------------------------- the auditorium wing: pink stone, few openings
  for (const w of [wingW, wingS]) {
    if (w.length < 3) continue;
    const ws = seat(M, w);
    mass(M, w, ws.y, ws.y + 13.5, { body: 'pinkStone', facade: { kind: 'blank', wall: 'pinkStone', band: 0.4, spandrel: 'stone', floor: 4.5 }, parapet: 1.1, roof: 'grass', coping: 'stone' });
  }
  // the crescent amphitheatre on the wing's roof: stepped arcs facing a small stage
  if (wingW.length >= 3) {
    const ws = seat(M, wingW);
    const c = centreOf(wingW);
    const R0 = 6, steps = 8;
    for (let k = 0; k < steps; k++) {
      const r0 = R0 + k * 1.6, r1 = r0 + 1.6, y = ws.y + 13.5 + 0.35 * (k + 1);
      const arcPts: V2[] = [];
      for (let i = 0; i <= 12; i++) { const t = Math.PI * 0.55 + (Math.PI * 0.9 * i) / 12; arcPts.push([c[0] + Math.cos(t) * r1, c[1] + Math.sin(t) * r1]); }
      for (let i = 12; i >= 0; i--) { const t = Math.PI * 0.55 + (Math.PI * 0.9 * i) / 12; arcPts.push([c[0] + Math.cos(t) * r0, c[1] + Math.sin(t) * r0]); }
      M.G.prism(k % 2 ? 'stone' : 'granite', arcPts, ws.y + 13.4, y, k % 2 ? 'stone' : 'granite');
    }
    M.G.prism('granite', [[c[0] + 3, c[1] - 6], [c[0] + 9, c[1] - 6], [c[0] + 9, c[1] + 6], [c[0] + 3, c[1] + 6]], ws.y + 13.4, ws.y + 14.4, 'granite');
  }

  // ---------------------------------------------------------------- the library block
  if (lib.length >= 3) {
    // the pergola corner: the block's corner nearest the front and the wing (the outline's south-west corner of the
    // square in the model's frame), where the atrium and the canopy are
    const corner: V2 = [xW, z1];
    const AX = 26, AZ = 30; // the atrium's extent along the two faces
    // the block minus the corner where the atrium is: the part east of the atrium, and the part behind it
    const partA = clipBox(lib, xW + AX, 1e4, -1e4, 1e4), partB = clipBox(lib, -1e4, xW + AX, -1e4, z1 - AZ);
    for (const part of [partA, partB]) {
      if (part.length < 3) continue;
      mass(M, part, y0, top, { body: 'white', facade: null, parapet: 1.4, roof: 'concrete', coping: 'white', base: st.lo - 1.5 });
      for (const e of ringEdges(part, 1)) {
        const mid: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
        // faces inside the block (between the two parts) are skipped
        if (Math.abs(mid[0] - (xW + AX)) < 0.5 && mid[1] < z1 - AZ - 0.5) continue;
        if (Math.abs(mid[1] - (z1 - AZ)) < 0.5 && mid[0] > xW + AX + 0.5) continue;
        const toFront = e.n[1] > 0.7, toWest = e.n[0] < -0.7;
        const recess = (Math.abs(mid[0] - (xW + AX)) < 0.5 && toWest) || (Math.abs(mid[1] - (z1 - AZ)) < 0.5 && toFront);
        const g0 = y0 + GF;
        // the entrance colonnade and the broad white band over it
        facade(M, e, y0, g0, { ...glassGrid, glass: 'darkGlass', lit: warm('glass'), share: 0.8, mode: 'retail', floor: GF, band: 0.4, mullion: 2.4 });
        M.wallBox('white', e, 0, e.len, g0, g0 + 2.4, recess ? 0.3 : 0.9, 0);
        if (recess) facade(M, e, g0 + 2.4, top, { ...glassGrid, share: 0.7 });
        else if (toWest) {
          // the south-west face: white panels with tall strips of blue glass (photographs)
          facade(M, e, g0 + 2.4, top, whitePanels);
          for (const f of [0.22, 0.5, 0.78]) facade(M, subEdgeOf(e, e.len * f - 2.2, e.len * f + 2.2), g0 + 2.4, top - 0.4, { ...glassGrid, off: 0.09 });
        } else facade(M, e, g0 + 2.4, top, glassGrid);
      }
    }
    // the stepped glass atrium in the corner: each floor plate reaches further out into the corner than the one below
    // (the outward sloping glass wall), white slab edges and blue glass
    for (let k = 0; k < FLOORS; k++) {
      const f = 0.42 + 0.075 * k;
      const ya = y0 + GF + 2.4 + k * FL, yb = ya + FL;
      const plate: V2[] = [[xW + AX * (1 - f), z1 - AZ], [xW + AX, z1 - AZ], [xW + AX, z1 - AZ + AZ * f], [xW + AX * (1 - f), z1 - AZ + AZ * f]];
      M.G.prism('white', plate, ya, ya + 0.7, 'white', 'white');
      for (const e of ringEdges(plate, 1)) {
        if (!(e.n[0] < -0.7 || e.n[1] > 0.7)) continue;
        M.wallQuad(k % 3 === 1 ? 'glassBlue' : warm('glassBlue'), e, 0.1, e.len - 0.1, ya + 0.7, yb, 0.02);
      }
    }
    // the atrium floor at the bottom of the corner
    M.G.prism('stone', [[xW, z1 - AZ], [xW + AX, z1 - AZ], [xW + AX, z1], [xW, z1]], st.lo - 1.0, y0 + 0.4, 'stone');
    // the white lattice pergola over the corner, with its deep fascia and the name, carried by the tall grey pier
    const py = top + 1.4, ph = 2.6;
    const pc: V2[] = [[corner[0] - 7, z1 + 6], [corner[0] + AX + 4, z1 + 6], [corner[0] + AX + 4, z1 - AZ - 4], [corner[0] - 7, z1 - AZ - 4]];
    latticeRoof(C, pc, py, ph);
    M.G.box('darkConcrete', corner[0] - 4.5, (st.lo - 1.5 + py + ph) / 2, z1 + 3.5, 2.2, py + ph - st.lo + 1.5, 2.2);
    const ff = edgeOf(pc[0], pc[1], [corner[0] + 5, z1 + 20]);
    nameSign(C, 'ANNA CENTENARY LIBRARY', { kind: 'facade', at: at(ff, ff.len / 2, 0.36), n: ff.n, y: py + 0.55, h: 1.45, mat: 'black', maxW: ff.len - 2 });
    // green roof terraces and plant on the main roof
    plant(M, inset(lib, 6), top, { density: 0.22 });
  }

  // ---------------------------------------------------------------- the statue of Anna, the forecourt and the gateway
  const sf = kit.feature(lm, ID.STATUE);
  if (sf?.pt) {
    const [sx, sz] = sf.pt;
    const g = M.g(sx, sz);
    roundabout(C, [sx, sz], 7.5, { feature: null, kerb: 'granite' });
    // the pedestal and the seated bronze figure, facing the entrance road (away from the building)
    M.G.box('granite', sx, g + 0.4 + 0.9, sz, 2.6, 1.8, 2.6);
    M.G.box('darkGranite', sx, g + 2.25, sz, 3.0, 0.3, 3.0);
    const away = Math.atan2(sx - centreOf(lib.length ? lib : ring)[0], sz - centreOf(lib.length ? lib : ring)[1]);
    seatedFigure(C.P, 'gold', sx, g + 2.4, sz, away, 2.0);
    // the lit fountain ring round the pedestal (one source)
    M.G.post('water', sx, sz, g + 0.42, g + 0.46, 4.2, 4.2, 20);
    M.G.post('granite', sx, sz, g + 0.3, g + 0.75, 4.6, 4.6, 20);
    for (let k = 0; k < 4; k++) { const t = (k / 4) * Math.PI * 2 + Math.PI / 4; C.grove.palm(sx + Math.cos(t) * 6.6, sz + Math.sin(t) * 6.6, 7.5); }
    // the gateway of pink stone on the axis from the building through the statue, 30 m beyond it
    const dx = Math.sin(away), dz = Math.cos(away);
    const gc: V2 = [sx + dx * 32, sz + dz * 32];
    const tx = dz, tz = -dx;
    gatehouse(C, [gc[0] - tx * 9, gc[1] - tz * 9], [gc[0] + tx * 9, gc[1] + tz * 9], { kind: 'portal', h: 11.5, mat: 'pinkStone@0.3', beamH: 2.4, pylon: 2.2, text: 'ANNA CENTENARY LIBRARY', textMat: 'black', textH: 1.0, two: true, booth: 'right', barriers: 2 });
    // the upper beam (the Tamil name is not drawn)
    const gg = M.g(gc[0], gc[1]);
    M.G.box('pinkStone@0.3', gc[0], gg + 15.2, gc[1], 22, 2.2, 1.4, Math.atan2(-tz, tx));
    for (const s of [-1, 1]) M.G.box('darkGranite', gc[0] + tx * s * 9, gg + 13.0, gc[1] + tz * s * 9, 2.0, 4.6, 2.0, Math.atan2(-tz, tx));
  } else notes.push('The statue of Anna is not in the record.');
  const ff = kit.feature(lm, ID.FLAG);
  if (ff?.pt) { const g = M.g(ff.pt[0], ff.pt[1]); M.G.post('steel', ff.pt[0], ff.pt[1], g, g + 18, 0.13, 0.08, 8); M.G.box('paintOrange', ff.pt[0] + 1.0, g + 16.8, ff.pt[1], 2.0, 0.45, 0.04); M.G.box('white', ff.pt[0] + 1.0, g + 16.35, ff.pt[1], 2.0, 0.45, 0.04); M.G.box('busGreen', ff.pt[0] + 1.0, g + 15.9, ff.pt[1], 2.0, 0.45, 0.04); }

  // trees round the forecourt lawn on the front (imagery)
  const fr = facing(ring, [0, 1], 20);
  const sp = kit.feature(lm, ID.STATUE)?.pt;
  if (fr) for (let u = 4; u < fr.len - 4; u += 9) {
    const p = at(fr, u, 14 + (M.rand() - 0.5) * 3);
    if (sp && Math.hypot(p[0] - sp[0], p[1] - sp[1]) < 16) continue; // keep the statue in view
    C.grove.tree(p[0], p[1], 3.6 + M.rand() * 1.4);
  }

  C.build(group);
  notes.unshift('Anna Centenary Library on its OSM outline at its measured 39.6 m: the white-panel and light blue glass library block, the corner atrium stepping out under the white lattice pergola with ANNA CENTENARY LIBRARY on its fascia, the pink stone auditorium wing with the crescent amphitheatre on its roof, the seated bronze Anna on the roundabout in front and the pink stone gateway (placed on the entrance axis; not mapped). The Tamil name is not drawn.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * The coordinate of the outline's longest straight edge between lo and hi: the x of the longest edge parallel to z, or
 * (alongX) the z of the longest edge parallel to x.
 */
function pickLine(ring: V2[], lo: number, hi: number, alongX = false): number {
  let best = -1, val = (lo + hi) / 2;
  for (const e of ringEdges(ring, 3)) {
    const par = alongX ? Math.abs(e.t[0]) > 0.97 : Math.abs(e.t[1]) > 0.97;
    if (!par) continue;
    const c = alongX ? (e.a[1] + e.b[1]) / 2 : (e.a[0] + e.b[0]) / 2;
    if (c < lo || c > hi) continue;
    if (e.len > best) { best = e.len; val = c; }
  }
  return val;
}

/** A white lattice pergola over a ring: a deep fascia round the edge and a grid of diamond coffers (beams both ways). */
function latticeRoof(C: Campus, ring: V2[], y: number, h: number) {
  const M = C.M;
  for (const e of ringEdges(ring, 0.5)) {
    const p = at(e, 0, 0), q = at(e, e.len, 0);
    M.G.beam('white@0.2', [p[0], y + h / 2, p[1]], [q[0], y + h / 2, q[1]], 0.6, h);
  }
  // diagonal beams at 45 degrees, 3.4 m apart, clipped to the ring's box
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const xa = Math.min(...xs), xb = Math.max(...xs), za = Math.min(...zs), zb = Math.max(...zs);
  const span = (xb - xa) + (zb - za), step = 3.4;
  for (let s = -span; s <= span; s += step) {
    for (const sg of [1, -1]) {
      // the line z - za = sg * (x - xa) + s, clipped to the box
      const pts: V2[] = [];
      for (const x of [xa, xb]) { const z = za + sg * (x - xa) + s; if (z >= za - 1e-6 && z <= zb + 1e-6) pts.push([x, z]); }
      for (const z of [za, zb]) { const x = xa + (z - za - s) / sg; if (x >= xa - 1e-6 && x <= xb + 1e-6) pts.push([x, z]); }
      if (pts.length < 2) continue;
      pts.sort((a, b) => a[0] - b[0]);
      const a = pts[0], b = pts[pts.length - 1];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) continue;
      M.G.beam('white@0.2', [a[0], y + h * 0.55, a[1]], [b[0], y + h * 0.55, b[1]], 0.35, h * 0.7);
    }
  }
}

export type { Edge };
