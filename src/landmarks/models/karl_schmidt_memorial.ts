// The Kaj (Karl) Schmidt Memorial, Elliot's Beach, Besant Nagar: the only heritage structure on the beach.
// Kaj Schmidt, a Danish sailor, drowned near this spot on 30 December 1930 while helping to save a woman caught in
// the surf; the memorial was completed in 1931 (the inscription reads "To commemorate the gallantry of Kaj Schmidt
// who was drowned near this spot on December 30, 1930"). A brick and plaster structure, it was restored from 2014 by
// IIT Madras and the REACH Foundation for the Chennai Corporation, which also fenced it in.
//
// Form, from the photographs (2009 to 2024): a plain white podium about a man's height above the sand with a flight
// of steps up the middle of its landward (west) face; on it an Art Deco screen: a central pylon pierced by a round
// headed arch, "KAJ SCHMIDT" in raised letters over the arch between two round medallions and a cross in a square
// panel on the stepped crest; the bronze-framed inscription plaque on the side wall inside the arch; to either side a
// lower wing whose upper half is a pierced lattice of square openings, ending in a slightly taller pier. Bright white.
//
// MAPPED (OSM, from the record at build time): the footprint w379696345 (13.6 x 5.9 m, taken as the podium; its long
// side runs north and south, the steps face the land), and the enclosure fence w1074214460.
// ILLUSTRATED: the podium height (1.5 m), the step count, the pylon (4.4 m wide, 5.3 m over the podium) and wing
// (3.3 m) heights and widths, the lattice grid (9 by 7 openings), the plaque, the fence's low wall, railings and
// gate, two lamp posts and the shrubs inside the enclosure.
// Sources: Wikipedia "Kaj Schmidt Memorial"; The Hindu reports on the 2013 to 2018 restoration; Wikimedia Commons
// photographs (Schmidt-Memorial-1 to 3, Karl Schmidt Memorial at Elliot Beach); Google satellite view.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { bar } from './_gothic';
import { groundUnder } from './_memorial';

const PODIUM_H = 1.5;
const PY = { hw: 2.2, d: 1.1, top: 6.55 };   // pylon half width, half depth, wall head above the beach
const ARCH = { hw: 1.0, spring: 4.35 };      // arch half width and springing height
const WING = { top: 4.8, t: 0.4 };           // wing wall head, half thickness
const LAT = { x0: 2.6, x1: 5.0, y0: 2.55, y1: 4.25, cols: 9, rows: 7 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const W: MatName = 'white', TR: MatName = 'offwhite';
  const box = (m: MatName, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => P.box(m, x0, y0, z0, x1, y1, z1);
  /** a box and its mirror across x = 0 */
  const boxM = (m: MatName, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => P.boxMX(m, x0, y0, z0, x1, y1, z1);

  // the mapped footprint, read at build time: the podium is its bounding rectangle in the model frame
  const ring = kit.ringLocal(lm);
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const X0 = xs.length ? Math.min(...xs) : -6.8, X1 = xs.length ? Math.max(...xs) : 6.8;
  const Z0 = zs.length ? Math.min(...zs) : -3.0, Z1 = zs.length ? Math.max(...zs) : 2.9;
  const ZC = (Z0 + Z1) / 2;
  const wingEnd = Math.min(X1, -X0) - 0.45;

  // ------------------------------------------------------------------ podium and steps (front = +z, the land side)
  box(W, X0, -1.2, Z0, X1, PODIUM_H - 0.14, Z1);
  box(TR, X0 - 0.08, PODIUM_H - 0.14, Z0 - 0.08, X1 + 0.08, PODIUM_H, Z1 + 0.08);   // coping
  box(TR, X0 - 0.06, -1.2, Z0 - 0.06, X1 + 0.06, 0.25, Z1 + 0.06);                 // base course
  box('stone', X0 + 0.3, PODIUM_H, Z0 + 0.3, X1 - 0.3, PODIUM_H + 0.03, Z1 - 0.3); // paved top
  const SW = 3.4, nSteps = 6, rise = PODIUM_H / nSteps, tread = 0.33;
  for (let i = 0; i < nSteps; i++) {
    const zf = Z1 + (nSteps - i) * tread;
    box('stone', -SW / 2, -1.2, Z1 - 0.1, SW / 2, (i + 1) * rise, zf);
  }
  for (const s of [-1, 1]) {
    // cheek walls stepping down beside the flight
    const x = s * (SW / 2 + 0.2);
    box(W, x - 0.2, -1.2, Z1 - 0.1, x + 0.2, PODIUM_H + 0.25, Z1 + 0.9);
    box(W, x - 0.2, -1.2, Z1 + 0.9, x + 0.2, 0.95, Z1 + nSteps * tread);
    box(TR, x - 0.24, PODIUM_H + 0.25, Z1 - 0.12, x + 0.24, PODIUM_H + 0.37, Z1 + 0.92);
    box(TR, x - 0.24, 0.95, Z1 + 0.9, x + 0.24, 1.07, Z1 + nSteps * tread + 0.04);
  }

  // ------------------------------------------------------------------ the pylon and its arch
  const y0 = PODIUM_H, zc = ZC;
  // two piers either side of the passage
  boxM(W, ARCH.hw, y0, zc - PY.d, PY.hw, PY.top, zc + PY.d);
  // the spandrel over the arch, extruded through the passage (its underside is the arch soffit)
  {
    const s = new THREE.Shape();
    s.moveTo(-ARCH.hw, ARCH.spring);
    for (let i = 0; i <= 12; i++) {
      const t = Math.PI - (i / 12) * Math.PI;
      s.lineTo(ARCH.hw * Math.cos(t), ARCH.spring + ARCH.hw * Math.sin(t));
    }
    s.lineTo(ARCH.hw, PY.top);
    s.lineTo(-ARCH.hw, PY.top);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2 * PY.d, bevelEnabled: false, curveSegments: 1 });
    g.translate(0, 0, zc - PY.d);
    P.add(W, flat(g));
  }
  // impost mouldings at the springing, inside the passage
  boxM(TR, ARCH.hw - 0.08, ARCH.spring - 0.14, zc - PY.d, ARCH.hw, ARCH.spring, zc + PY.d);
  for (const f of [1, -1]) {
    const zf = zc + f * PY.d, o = f * 0.05;
    // the rectangular moulded frame round the arch on both faces
    boxM(TR, ARCH.hw + 0.28, y0 + 0.25, zf, ARCH.hw + 0.44, 5.62, zf + o);
    box(TR, -(ARCH.hw + 0.44), 5.48, zf, ARCH.hw + 0.44, 5.64, zf + o);
    // archivolt: a ring round the arch head
    const ring2 = new THREE.RingGeometry(ARCH.hw, ARCH.hw + 0.16, 12, 1, 0, Math.PI);
    if (f < 0) ring2.rotateY(Math.PI);
    P.add(TR, ring2.translate(0, ARCH.spring, zf + o * 1.4));
    // the inscription band, the two round medallions, a cornice
    box('stone', -1.62, 5.78, zf, 1.62, 6.12, zf + o * 0.6);
    for (const s of [-1, 1]) {
      const disc = new THREE.CircleGeometry(0.21, 12);
      if (f < 0) disc.rotateY(Math.PI);
      P.add(TR, disc.translate(s * 1.88, 5.95, zf + o * 1.3));
    }
    box(TR, -PY.hw - 0.08, PY.top - 0.22, zf - (f > 0 ? 0.08 : -0.08), PY.hw + 0.08, PY.top, zf + o * 1.6);
  }
  // KAJ SCHMIDT in raised letters on the band (front face), drawn with a simple stroke font
  {
    const zf = zc + PY.d + 0.07, h = 0.24, w = 0.16, adv = 0.275, yb = 5.83, text = 'KAJ SCHMIDT';
    const x0 = -((text.length - 1) * adv) / 2 - w / 2;
    for (let i = 0; i < text.length; i++) {
      for (const [ax, ay, bx, by] of GLYPHS[text[i]] ?? []) {
        const cx = x0 + i * adv;
        bar(P, TR, [cx + ax * w, yb + ay * h, zf], [cx + bx * w, yb + by * h, zf], 0.035, 0.035);
      }
    }
  }
  // the stepped crest: shoulders, the raised centre and its cross in a square panel
  box(W, -PY.hw + 0.25, PY.top, zc - PY.d + 0.1, PY.hw - 0.25, PY.top + 0.32, zc + PY.d - 0.1);
  box(W, -1.0, PY.top + 0.32, zc - PY.d + 0.1, 1.0, PY.top + 0.62, zc + PY.d - 0.1);
  box(TR, -1.06, PY.top + 0.62, zc - PY.d + 0.04, 1.06, PY.top + 0.7, zc + PY.d - 0.04);
  for (const f of [1, -1]) {
    const zf = zc + f * (PY.d - 0.1) + f * 0.03;
    box(TR, -0.32, PY.top + 0.02, zf, 0.32, PY.top + 0.6, zf + f * 0.04);
    box('stone', -0.05, PY.top + 0.08, zf, 0.05, PY.top + 0.54, zf + f * 0.07);
    box('stone', -0.2, PY.top + 0.33, zf, 0.2, PY.top + 0.41, zf + f * 0.07);
  }
  // the bronze-framed inscription plaque on the passage's south side wall
  box('gold', ARCH.hw - 0.05, 2.25, zc - 0.42, ARCH.hw + 0.001, 3.15, zc + 0.42);
  box('darkGranite', ARCH.hw - 0.08, 2.32, zc - 0.35, ARCH.hw - 0.03, 3.08, zc + 0.35);
  // a plinth course round the pylon
  boxM(TR, ARCH.hw, y0, zc - PY.d - 0.06, PY.hw + 0.06, y0 + 0.32, zc + PY.d + 0.06);

  // ------------------------------------------------------------------ the two lattice wings and their end piers
  const t = WING.t;
  // solid parts of the wall round the lattice
  boxM(W, PY.hw, y0, zc - t, wingEnd - 1.0, LAT.y0, zc + t);                    // below the lattice
  boxM(W, PY.hw, LAT.y1, zc - t, wingEnd - 1.0, WING.top - 0.18, zc + t);      // above it
  boxM(W, PY.hw, LAT.y0, zc - t, LAT.x0, LAT.y1, zc + t);                      // beside the pylon
  boxM(W, LAT.x1, LAT.y0, zc - t, wingEnd - 1.0, LAT.y1, zc + t);              // beside the pier
  boxM(TR, PY.hw, WING.top - 0.18, zc - t - 0.07, wingEnd - 1.0, WING.top, zc + t + 0.07); // coping
  boxM(TR, PY.hw, y0, zc - t - 0.05, wingEnd - 1.0, y0 + 0.3, zc + t + 0.05);              // plinth
  // the lattice: a grid of bars leaving square openings you can see through
  {
    const cw = (LAT.x1 - LAT.x0) / LAT.cols, rh = (LAT.y1 - LAT.y0) / LAT.rows, bar = 0.1;
    for (let i = 1; i < LAT.cols; i++) {
      const x = LAT.x0 + i * cw;
      boxM(W, x - bar / 2, LAT.y0, zc - t + 0.04, x + bar / 2, LAT.y1, zc + t - 0.04);
    }
    for (let j = 1; j < LAT.rows; j++) {
      const y = LAT.y0 + j * rh;
      boxM(W, LAT.x0, y - bar / 2, zc - t + 0.04, LAT.x1, y + bar / 2, zc + t - 0.04);
    }
  }
  // end piers, a little taller and deeper than the wings, with a cap
  boxM(W, wingEnd - 1.0, y0, zc - t - 0.12, wingEnd, WING.top + 0.32, zc + t + 0.12);
  boxM(TR, wingEnd - 1.06, WING.top + 0.32, zc - t - 0.18, wingEnd + 0.06, WING.top + 0.46, zc + t + 0.18);
  boxM(TR, wingEnd - 1.04, y0, zc - t - 0.17, wingEnd + 0.04, y0 + 0.32, zc + t + 0.17);
  boxM(TR, wingEnd - 0.85, 3.1, zc + t + 0.12, wingEnd - 0.15, 3.16, zc + t + 0.14);       // recessed panel line
  boxM(TR, wingEnd - 0.85, 3.1, zc - t - 0.14, wingEnd - 0.15, 3.16, zc - t - 0.12);
  // floodlights at the foot of the pylon (lit at night)
  for (const s of [-1, 1]) box('lamp', s * 1.55 - 0.15, PODIUM_H + 0.03, zc + PY.d + 0.5, s * 1.55 + 0.15, PODIUM_H + 0.25, zc + PY.d + 0.7);

  // ------------------------------------------------------------------ the enclosure (mapped fence line)
  const fence = kit.feature(lm, 'w1074214460');
  const fl = fence?.line ?? [];
  // the fence, lamps, shrubs and paving stand on the record's terrain (kit.groundAt, the ground the tiles draw)
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  if (fl.length >= 2) {
    // the gate: the gap in the fence's land-side run opposite the steps
    for (let i = 0; i + 1 < fl.length; i++) {
      const a = fl[i], b = fl[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.5) continue;
      const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, ya = gy(a[0], a[1]), yb = gy(b[0], b[1]);
      const frontRun = Math.abs(uz) < 0.3 && (a[1] + b[1]) / 2 > ZC;
      const sA = frontRun ? (ux > 0 ? (-1.4 - a[0]) / ux : (1.4 - a[0]) / ux) : -1, sB = frontRun ? sA + 2.8 : -1;
      const piers = Math.max(1, Math.round(L / 2.6));
      for (let k = 0; k <= piers; k++) {
        const s = (k / piers) * L, px = a[0] + ux * s, pz = a[1] + uz * s, y = ya + (yb - ya) * (s / L);
        box(W, px - 0.22, y - 0.6, pz - 0.22, px + 0.22, y + 1.35, pz + 0.22);
        box(TR, px - 0.26, y + 1.35, pz - 0.26, px + 0.26, y + 1.45, pz + 0.26);
      }
      /** railing bars as open triangular prisms (6 triangles each) */
      const rails = (s0: number, s1: number, yb0: number, yb1: number) => {
        const nb = Math.floor((s1 - s0) / 0.22);
        for (let q = 1; q < nb; q++) {
          const ss = s0 + q * ((s1 - s0) / nb), bx = a[0] + ux * ss, bz = a[1] + uz * ss;
          P.add('black', new THREE.CylinderGeometry(0.02, 0.02, yb1 - yb0, 3, 1, true).translate(bx, (yb0 + yb1) / 2, bz));
        }
      };
      const seg = (s0: number, s1: number) => {
        if (s1 - s0 < 0.2) return;
        const p0: V2 = [a[0] + ux * s0, a[1] + uz * s0], p1: V2 = [a[0] + ux * s1, a[1] + uz * s1];
        const y = ya + (yb - ya) * ((s0 + s1) / 2 / L);
        P.beam(W, p0, p1, y - 0.6, y + 0.45, 0.24);           // low wall
        P.beam(TR, p0, p1, y + 0.45, y + 0.53, 0.3);           // its coping
        P.beam('black', p0, p1, y + 1.12, y + 1.17, 0.05);     // top rail
        P.beam('black', p0, p1, y + 0.6, y + 0.64, 0.04);       // bottom rail
        rails(s0, s1, y + 0.53, y + 1.12);
      };
      if (sA > 0 && sB < L) {
        seg(0, sA); seg(sB, L);
        // the gate: two barred leaves standing closed between the piers
        const g0: V2 = [a[0] + ux * sA, a[1] + uz * sA], g1: V2 = [a[0] + ux * sB, a[1] + uz * sB];
        for (const yy of [ya + 0.12, ya + 0.62, ya + 1.2]) P.beam('black', g0, g1, yy, yy + 0.05, 0.05);
        rails(sA, sB, ya + 0.1, ya + 1.25);
        for (const sg of [sA, sB]) {
          const px = a[0] + ux * sg, pz = a[1] + uz * sg;
          box(W, px - 0.24, ya - 0.6, pz - 0.24, px + 0.24, ya + 1.55, pz + 0.24);
          box(TR, px - 0.28, ya + 1.55, pz - 0.28, px + 0.28, ya + 1.66, pz + 0.28);
        }
      } else seg(0, L);
    }
    // two lamp posts at the land-side corners
    const front = fl.slice(0, -1).filter((p) => p[1] > ZC).sort((p, q) => p[0] - q[0]);
    for (const p of [front[0], front[front.length - 1]]) {
      if (!p) continue;
      const lx = p[0] + (p[0] < 0 ? 0.9 : -0.9), lz = p[1] - 0.9, ly = gy(lx, lz);
      box('darkSteel', lx - 0.09, ly - 0.5, lz - 0.09, lx + 0.09, ly + 8.5, lz + 0.09);
      box('darkSteel', lx - 0.06, ly + 8.3, lz - 0.6, lx + 0.06, ly + 8.4, lz + 0.06);
      box('lamp', lx - 0.2, ly + 8.05, lz - 0.85, lx + 0.2, ly + 8.3, lz - 0.45);
    }
    // the paved enclosure floor, raised a little above the sand
    // (level paving: its top just above the highest sand inside the fence, its edge reaching below the lowest)
    const pts = fl.slice(0, -1);
    if (pts.length >= 3) { const g = groundUnder(kit, lm, pts); P.add('concrete', prism(pts, g.lo - 0.45, g.hi + 0.1)); }
    // shrubs inside the enclosure (illustrated, as in the photographs)
    const shrubs: V2[] = [[-8.2, 4.8], [-8.4, -2.0], [9.6, 5.0], [9.8, -6.4], [-8.0, -6.2], [9.4, 1.2]];
    for (const [sx, sz] of shrubs) {
      P.add('green', flat(new THREE.IcosahedronGeometry(0.75, 0)).scale(1.0, 0.75, 1.0).translate(sx, gy(sx, sz) + 0.62, sz));
    }
  }

  const meshes = P.build(group);
  for (const [name, k] of [['white', 0.55], ['offwhite', 0.45]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);
  return {
    group,
    notes: 'Podium on the OSM footprint w379696345 and the enclosure on the mapped fence w1074214460; the arched pylon with '
      + 'KAJ SCHMIDT, the medallions and the cross panel, the lattice wings and the steps follow photographs, with heights, the '
      + 'lattice grid, the gate, the lamps and the shrubs illustrated.',
  };
}

/** Stroke glyphs in a unit cell (x 0..1 across, y 0..1 up): segments [x0, y0, x1, y1]. */
const GLYPHS: Record<string, [number, number, number, number][]> = {
  K: [[0, 0, 0, 1], [0, 0.45, 1, 1], [0.3, 0.6, 1, 0]],
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.42, 0.78, 0.42]],
  J: [[1, 1, 1, 0.12], [1, 0.12, 0.85, 0], [0.85, 0, 0.15, 0], [0.15, 0, 0, 0.25]],
  S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]],
  C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  M: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1]],
  I: [[0.5, 0, 0.5, 1], [0.2, 1, 0.8, 1], [0.2, 0, 0.8, 0]],
  D: [[0, 0, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 1, 0.72], [1, 0.72, 1, 0.28], [1, 0.28, 0.6, 0], [0.6, 0, 0, 0]],
  T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
};
