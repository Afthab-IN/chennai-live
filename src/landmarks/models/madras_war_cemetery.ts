// The Madras War Cemetery at Nandambakkam, on the Mount-Poonamallee Road: made by the Imperial (now Commonwealth) War
// Graves Commission in 1952 to receive Second World War graves from civil and cantonment cemeteries in the south and
// east of India; 856 burials of 1939 to 1945 on 2.75 acres, kept by the CWGC with the Government of India. The Madras
// 1914-1918 War Memorial, which names more than 1,000 men of the First World War whose graves in India could not be
// kept, stands at the rear.
//
// What stands, from photographs (Wikimedia Commons: panoramio 2011 to 2014, "Madras War Cemetery Chennai", "War
// Memorial Madras") and the satellite view (Google and Esri, read on a 5 m grid in the model frame; the headstone rows
// measured from the image's brightness across x at 0.25 m steps):
//  - the entrance from the main road on the west: gate piers and iron gates in the boundary wall, a paved forecourt and
//    a round entrance building ("cupola") of coursed buff stone with smooth pilasters at its four openings, a curved
//    stone bench round the inside and a pebble floor, the register box by its east opening;
//  - on the main axis eastwards the Stone of Remembrance on three steps, then the Cross of Sacrifice (bronze sword on
//    its face) on an octagonal stepped base in a square bed, then the 1914-1918 memorial at the rear: a long screen wall
//    of buff stone with piers and name panels facing a round-ended paved court;
//  - two timber pergolas on piers north and south of the Cross, on its cross axis;
//  - the lawn with rows of white upright headstones running north-south, each row with a flower border on its west
//    side, in three bands: north, middle (either side of the axis) and south; two big shade trees in the lawn;
//  - tall narrow mast trees (Polyalthia) round the edges; a single-storey office with a green roof at the north-east
//    corner and a service building at the south-east.
//
// MAPPED (OSM, read at build time): the cemetery outline w32426899 and its wall w1395450787 (the wall stands on it);
// the Cross of Sacrifice n12917009799 (the Cross and its square bed stand on the node, and the main axis runs through
// it); the buildings w1395450788 (north-east office) and w1395450789 (south-east building) on their outlines; the
// satellite footprint o0ee0d7db (a store at the south-west corner). "Inside": every footprint in the outline is dropped by
// the tiles; the others are the Stone (o244427b9), the Cross (oaad7ce86), the memorial (o57193f83) and the entrance
// (oa1cca87a), all rebuilt here.
// ILLUSTRATED (positions from the satellite view, about 1 m): the entrance building, the Stone, the memorial and the
// pergolas; every height (the Cross 7.3 m, the 24 ft CWGC type, estimated from photographs; the memorial wall 2.3 m;
// the entrance building 4.4 m to the cornice); the headstones, one per burial (856, the CWGC count), on the 2.75 m row
// spacing measured from the imagery; the trees.
// Sources: CWGC (cemetery details, via search summaries; the site itself refuses automated reading); Wikipedia "Madras
// War Cemetery"; destinationinfinity.org (2012); Wikimedia Commons photographs; Google and Esri satellite views. The
// 1914-1918 memorial is said (unverified) to have been moved here in 1952 from the Memorial Gardens in Madras.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, rng, type V2 } from './_towers';
import { lathe, domeProf } from './_heritage';
import { centroid } from './_saracenic';
import { pavilion, insetRing } from './_memorial';
import { Inst, tm } from './_classical';
import { stadium } from './_tributes';
import { Grove } from './_planting';
import { Clumps, Local, Spires, ringWall } from './_graves';

const WALL = 'w1395450787', CROSS = 'n12917009799', OFFICE = 'w1395450788', SERVICE = 'w1395450789', STORE = 'o0ee0d7db';
const unit = (v: V2): V2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/** Headstone, CWGC pattern: 0.38 m wide, 0.81 m high above ground with a low curved head, 0.08 m thick; face along +z. */
function headstoneGeo(): THREE.BufferGeometry {
  const w = 0.19, h = 0.76, t = 0.04, top = 0.82, sink = -0.15;
  const prof: V2[] = [[-w, sink], [w, sink], [w, h], [0, top], [-w, h]];
  const pos: number[] = [];
  const v = (p: V2, z: number) => [p[0], p[1], z];
  // front (+z) and back faces
  pos.push(...v(prof[0], t), ...v(prof[1], t), ...v(prof[2], t), ...v(prof[0], t), ...v(prof[2], t), ...v(prof[4], t), ...v(prof[4], t), ...v(prof[2], t), ...v(prof[3], t));
  pos.push(...v(prof[0], -t), ...v(prof[2], -t), ...v(prof[1], -t), ...v(prof[0], -t), ...v(prof[4], -t), ...v(prof[2], -t), ...v(prof[4], -t), ...v(prof[3], -t), ...v(prof[2], -t));
  // sides (no bottom)
  for (let i = 1; i < 5; i++) {
    const a = prof[i], b = prof[(i + 1) % 5];
    pos.push(...v(a, t), ...v(a, -t), ...v(b, -t), ...v(a, t), ...v(b, -t), ...v(b, t));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** A hipped roof over a four-cornered outline: ridge along the long axis, eaves `over` beyond the walls. */
function hipRoof4(P: Parts, mat: MatName, quad: V2[], y: number, rise: number, over = 0.5) {
  if (quad.length !== 4) return;
  const c = centroid(quad);
  const e0: V2 = [quad[1][0] - quad[0][0], quad[1][1] - quad[0][1]], e1: V2 = [quad[2][0] - quad[1][0], quad[2][1] - quad[1][1]];
  const l0 = Math.hypot(...e0), l1 = Math.hypot(...e1);
  const [ax, la, lb] = l0 >= l1 ? [unit(e0), l0, l1] : [unit(e1), l1, l0];
  const bx: V2 = [-ax[1], ax[0]];
  const ha = la / 2 + over, hb = lb / 2 + over, r = Math.max(0, ha - hb);
  const P3 = (u: number, v: number, yy: number): [number, number, number] => [c[0] + ax[0] * u + bx[0] * v, yy, c[1] + ax[1] * u + bx[1] * v];
  const A = P3(-ha, -hb, y), B = P3(ha, -hb, y), Cc = P3(ha, hb, y), D = P3(-ha, hb, y), R0 = P3(-r, 0, y + rise), R1 = P3(r, 0, y + rise);
  const pos: number[] = [];
  const tri = (a: number[], b: number[], d: number[]) => {
    // wind each face upwards
    const n = (b[0] - a[0]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[0] - a[0]);
    if (n < 0) pos.push(...a, ...b, ...d); else pos.push(...a, ...d, ...b);
  };
  tri(A, B, R1); tri(A, R1, R0); tri(Cc, D, R0); tri(Cc, R0, R1); tri(B, Cc, R1); tri(D, A, R0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  P.add(mat, g);
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const I = new Inst(kit);
  const R = rng(1952);
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const ring = kit.ringLocal(lm);
  const C = ring.length >= 3 ? centroid(ring) : ([0, 0] as V2);
  // the Cross is mapped: the main axis (entrance, Stone, Cross, memorial) runs through it along x
  const cf = kit.feature(lm, CROSS);
  const X: V2 = cf?.pt ?? [C[0] + 8.1, C[1] - 2.6];
  const zA = X[1] - 1.0;                                         // the axis line (the entrance and the Stone lie 1 m north of the Cross)
  const at = (dx: number, dz: number): V2 => [C[0] + dx, C[1] + dz];

  // ---------------------------------------------------------------- the boundary wall and the entrance on the main road
  const wf = kit.feature(lm, WALL);
  let wall: V2[] = wf?.line ?? ring;
  if (wall.length > 3 && Math.hypot(wall[0][0] - wall[wall.length - 1][0], wall[0][1] - wall[wall.length - 1][1]) < 0.5) wall = wall.slice(0, -1);
  const xW = Math.min(...wall.map((p) => p[0]));
  const gateP: V2 = [xW, zA];
  ringWall(P, wall, gy, { h: 1.9, t: 0.42, mat: 'sandstone', cop: 'stone', gaps: [{ p: gateP, w: 6.2 }], step: 6, pier: 6, pierMat: 'sandstone', pierW: 0.7, pierH: 2.05 });
  {
    // gate piers, iron gates (open), lamps; the name carved on the wall beside the gate
    const G = new Local(gateP, gy(gateP[0], gateP[1]), [0, 1], [-1, 0]);
    for (const s of [-1, 1]) {
      G.box(P, 'sandstone', s * 2.55 - 0.5, -0.8, -0.5, s * 2.55 + 0.5, 2.7, 0.5);
      G.box(P, 'stone', s * 2.55 - 0.62, 2.7, -0.62, s * 2.55 + 0.62, 2.9, 0.62);
      G.add(P, 'darkSteel', flat(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6)).translate(s * 2.55, 3.15, 0));
      G.add(P, 'lamp', flat(new THREE.IcosahedronGeometry(0.2, 1)).translate(s * 2.55, 3.5, 0));
      // a gate leaf swung open against the inside of the wall
      for (let i = 0; i <= 10; i++) G.box(P, 'black', s * (2.0 - 0.0) - 0.02, 0.05, -0.55 - i * 0.2 - 0.02, s * 2.0 + 0.02, 1.85, -0.55 - i * 0.2 + 0.02);
      for (const y of [0.15, 1.8]) G.box(P, 'black', s * 2.0 - 0.03, y - 0.04, -2.6, s * 2.0 + 0.03, y + 0.04, -0.55);
    }
    const name = kit.textPanel('MADRAS WAR CEMETERY', { height: 0.42, color: '#3b3226', bg: null, font: '"Times New Roman", Georgia, serif', weight: 'normal' });
    const np = G.at(-7.6, 0.23);
    name.rotation.y = Math.atan2(G.n[0], G.n[1]);
    name.position.set(np[0], G.y0 + 1.25, np[1]);
    group.add(name);
  }

  // ---------------------------------------------------------------- the forecourt and the round entrance building
  const rot: V2 = [xW + 9.6, zA - 0.2];
  {
    const y = gy(rot[0], rot[1]);
    P.add('stone', prism([[xW + 0.4, zA - 13.5], [xW + 15.2, zA - 13.5], [xW + 15.2, zA + 13.8], [xW + 0.4, zA + 13.8]], y - 0.4, y + 0.12));
    const r0 = 2.6, r1 = 3.05, H = 4.4, n = 28;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      // openings face the four points of the axis (W, E) and across it (N, S)
      const near = Math.min(...[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((q) => Math.abs(Math.atan2(Math.sin(a - q), Math.cos(a - q)))));
      const open = near < 0.27;
      const g = new THREE.BoxGeometry(r1 - r0, open ? 1.2 : H + 0.4, (2 * Math.PI * r1) / n + 0.04)
        .translate((r0 + r1) / 2, open ? H - 0.6 : (H + 0.4) / 2 - 0.4, 0).rotateY(-a).translate(rot[0], y, rot[1]);
      P.add('sandstone', g);
    }
    for (const q of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
      for (const s of [-1, 1]) {
        const a = q + s * 0.3;
        P.add('offwhite', new THREE.BoxGeometry(0.62, H - 0.6, 0.5).translate(r1 - 0.05, (H - 0.6) / 2, 0).rotateY(-a).translate(rot[0], y, rot[1]));
      }
    }
    P.add('weathered', new THREE.CircleGeometry(r0, 20).rotateX(-Math.PI / 2).translate(rot[0], y + 0.14, rot[1]));
    P.add('stone', lathe([[r0 - 0.5, 0], [r0, 0], [r0, 0.45], [r0 - 0.5, 0.45]], 20).translate(rot[0], y, rot[1]));
    P.add('stone', flat(new THREE.CylinderGeometry(r1 + 0.28, r1 + 0.2, 0.32, 24)).translate(rot[0], y + H + 0.16, rot[1]));
    P.add('darkConcrete', lathe(domeProf(r1 + 0.15, 1.35, 'round', 4), 20).translate(rot[0], y + H + 0.32, rot[1]));
    P.add('stone', flat(new THREE.CylinderGeometry(0.3, 0.38, 0.32, 8)).translate(rot[0], y + H + 1.82, rot[1]));
    // the register box on its pier, by the east opening
    const rb: V2 = [rot[0] + 4.0, rot[1] - 2.2];
    P.box('sandstone', rb[0] - 0.3, y - 0.3, rb[1] - 0.4, rb[0] + 0.3, y + 1.25, rb[1] + 0.4);
    P.box('bronze', rb[0] + 0.3, y + 0.6, rb[1] - 0.25, rb[0] + 0.33, y + 1.1, rb[1] + 0.25);
    // shrub beds in the forecourt corners
    const sh = new Clumps(kit, 3);
    for (const [dx, dz] of [[2.2, -11.6], [3.6, -10.8], [13.2, -12.0], [2.4, 12.0], [3.8, 12.6], [13.0, 12.2], [14.2, 4.5], [14.0, -5.6]]) {
      sh.add(xW + dx, y + 0.1, zA + dz, 1.1, 1.0);
    }
    sh.build(group, 'forecourtShrub');
  }

  // ---------------------------------------------------------------- the Stone of Remembrance
  {
    const s: V2 = [xW + 24.0, zA - 0.1], y = gy(s[0], s[1]);
    P.add('stone', prism([[s[0] - 2.5, s[1] - 3.5], [s[0] + 2.5, s[1] - 3.5], [s[0] + 2.5, s[1] + 3.5], [s[0] - 2.5, s[1] + 3.5]], y - 0.4, y + 0.1));
    for (const [hx, hz, y0] of [[1.55, 2.7, 0.1], [1.25, 2.35, 0.27], [0.95, 2.05, 0.44]]) {
      P.box('offwhite', s[0] - hx, y + y0 - 0.02, s[1] - hz, s[0] + hx, y + y0 + 0.17, s[1] + hz);
    }
    P.box('lime', s[0] - 0.5, y + 0.6, s[1] - 1.78, s[0] + 0.5, y + 1.72, s[1] + 1.78);
    const ins = kit.textPanel('THEIR NAME LIVETH FOR EVERMORE', { height: 0.12, color: '#6d6352', bg: null, font: '"Times New Roman", Georgia, serif', weight: 'normal' });
    ins.rotation.y = -Math.PI / 2;
    ins.position.set(s[0] - 0.515, y + 1.28, s[1]);
    group.add(ins);
  }

  // ---------------------------------------------------------------- the Cross of Sacrifice in its square bed (on the mapped node)
  {
    const y = gy(X[0], X[1]);
    const hb = 3.8;
    P.add('stone', prism([[X[0] - hb, X[1] - hb], [X[0] + hb, X[1] - hb], [X[0] + hb, X[1] + hb], [X[0] - hb, X[1] + hb]], y - 0.4, y + 0.1));
    const beds = new Clumps(kit, 21, [0x3f6b34, 0x4a7a3a, 0x8a5a4a]);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      P.add('green', prism(insetRing([[X[0] + sx * 0.9, X[1] + sz * 0.9], [X[0] + sx * 3.3, X[1] + sz * 0.9], [X[0] + sx * 3.3, X[1] + sz * 3.3], [X[0] + sx * 0.9, X[1] + sz * 3.3]], 0.05), y + 0.1, y + 0.3));
      beds.add(X[0] + sx * 3.25, y + 0.1, X[1] + sz * 3.25, 0.75, 1.3, 0x3f6b34);
    }
    beds.build(group, 'crossBeds');
    const oct = (r: number, y0: number, y1: number) => flat(new THREE.CylinderGeometry(r, r, y1 - y0, 8, 1, false, Math.PI / 8).translate(X[0], (y0 + y1) / 2, X[1]));
    P.add('offwhite', oct(1.75, y + 0.1, y + 0.42));
    P.add('offwhite', oct(1.42, y + 0.42, y + 0.74));
    P.add('offwhite', oct(1.1, y + 0.74, y + 1.06));
    P.add('lime', oct(0.66, y + 1.06, y + 2.1));
    P.add('lime', flat(new THREE.CylinderGeometry(0.15, 0.2, 5.25, 4, 1, false, Math.PI / 4)).scale(1.15, 1, 1.15).translate(X[0], y + 2.1 + 2.62, X[1]));
    P.box('lime', X[0] - 0.14, y + 5.62, X[1] - 0.86, X[0] + 0.14, y + 5.9, X[1] + 0.86);
    // the bronze sword on the west face, point down
    P.box('bronze', X[0] - 0.2, y + 2.6, X[1] - 0.035, X[0] - 0.16, y + 5.55, X[1] + 0.035);
    P.box('bronze', X[0] - 0.21, y + 5.15, X[1] - 0.24, X[0] - 0.15, y + 5.23, X[1] + 0.24);
    P.box('bronze', X[0] - 0.2, y + 5.23, X[1] - 0.04, X[0] - 0.16, y + 5.55, X[1] + 0.04);
  }

  // ---------------------------------------------------------------- the Madras 1914-1918 War Memorial at the rear
  {
    const m: V2 = [X[0] + 29.5, zA - 0.3], y = gy(m[0], m[1]);
    const court = stadium(8.2, 28.4, 8).map(([x, z]) => [m[0] + x, m[1] + z] as V2);
    const inner = stadium(5.0, 25.2, 8).map(([x, z]) => [m[0] + x, m[1] + z] as V2);
    // the paved surround (a raised band) round a lawn
    const shape = new THREE.Shape(court.map(([x, z]) => new THREE.Vector2(x, -z)));
    shape.holes.push(new THREE.Path(inner.map(([x, z]) => new THREE.Vector2(x, -z))));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.52, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2).translate(0, y - 0.4, 0);
    P.add('stone', g);
    // the screen wall along the west side of the court, its back to the Cross, its face (with the names) to the court
    const xw = m[0] - 4.45, z0 = m[1] - 10.2, z1 = m[1] + 10.2, H = 2.3;
    P.box('sandstone', xw - 0.35, y - 0.6, z0, xw + 0.35, y + H, z1);
    P.box('stone', xw - 0.48, y + H, z0 - 0.1, xw + 0.48, y + H + 0.18, z1 + 0.1);
    const bays = 5;
    for (let k = 0; k <= bays; k++) {
      const z = z0 + ((z1 - z0) * k) / bays;
      P.box('sandstone', xw - 0.5, y - 0.6, z - 0.5, xw + 0.5, y + H + 0.38, z + 0.5);
      P.box('stone', xw - 0.6, y + H + 0.38, z - 0.6, xw + 0.6, y + H + 0.52, z + 0.6);
      if (k < bays) {
        const zc = z + (z1 - z0) / bays / 2;
        P.box('offwhite', xw + 0.35, y + 0.45, zc - 1.25, xw + 0.39, y + 2.05, zc + 1.25);
      }
    }
  }

  // ---------------------------------------------------------------- the two pergolas on the Cross's cross axis
  {
    const creeper = new Clumps(kit, 31, [0x3d6a33, 0x4f7d3c, 0x5a8a40]);
    for (const [z0, z1] of [[-36.4, -18.4], [15.6, 33.6]] as [number, number][]) {
      const xc = X[0] - 2.6;
      for (let z = z0; z <= z1 + 0.01; z += 3.0) {
        for (const s of [-1, 1]) {
          const x = xc + s * 1.45, y = gy(x, X[1] + z);
          P.box('sandstone', x - 0.22, y - 0.4, X[1] + z - 0.22, x + 0.22, y + 2.75, X[1] + z + 0.22);
        }
      }
      const y = gy(xc, X[1] + (z0 + z1) / 2);
      for (const s of [-1, 1]) P.box('bronze', xc + s * 1.45 - 0.14, y + 2.75, X[1] + z0 - 0.4, xc + s * 1.45 + 0.14, y + 3.05, X[1] + z1 + 0.4);
      for (let z = z0 - 0.2; z <= z1 + 0.21; z += 0.9) P.box('bronze', xc - 1.95, y + 3.05, X[1] + z - 0.07, xc + 1.95, y + 3.2, X[1] + z + 0.07);
      for (let z = z0; z <= z1; z += 2.2) creeper.add(xc + (R() - 0.5) * 1.2, y + 3.0, X[1] + z + R() * 1.4, 1.5, 0.75);
    }
    creeper.build(group, 'pergolaCreeper');
  }

  // ---------------------------------------------------------------- the headstone rows (instanced, one per burial)
  {
    const hs = headstoneGeo, mat = kit.mat('offwhite');
    const rows: { x: number; z0: number; z1: number }[] = [];
    const west = (k: number) => X[0] - 9.0 - 2.75 * k;           // the west lattice (row at x = -0.9 in the record's frame)
    const east = (k: number) => X[0] + 6.2 + 2.75 * k;            // the east lattice (row at x = 14.3)
    // north band
    for (let k = -1; k <= 15; k++) rows.push({ x: west(k), z0: X[1] - 35.4 + (k >= 11 ? 2.0 : 0), z1: X[1] - 19.6 });
    for (let k = -2; k <= 5; k++) rows.push({ x: east(k), z0: X[1] - 35.4, z1: X[1] - 19.6 });
    // middle band, either side of the Cross
    for (let k = 0; k <= 10; k++) rows.push({ x: west(k), z0: X[1] - 9.8, z1: X[1] + 6.8 });
    for (let k = 0; k <= 5; k++) rows.push({ x: east(k), z0: X[1] - 9.8, z1: X[1] + 6.8 });
    // south band
    for (let k = -1; k <= 12; k++) rows.push({ x: west(k), z0: X[1] + 17.0, z1: X[1] + 33.2 });
    for (let k = -2; k <= 5; k++) rows.push({ x: east(k), z0: X[1] + 17.0, z1: X[1] + 33.2 });
    const step = 1.22;
    let placed = 0;
    const target = 856;
    const counts = rows.map((r) => Math.floor((r.z1 - r.z0) / step) + 1);
    let total = counts.reduce((a, b) => a + b, 0);
    // trim the surplus from the ends of the longest rows so the count matches the burials
    for (let i = 0; total > target; i = (i + 7) % rows.length) { if (counts[i] > 6) { counts[i]--; total--; } }
    rows.forEach((r, i) => {
      const n = counts[i], len = (n - 1) * step, zs = (r.z0 + r.z1) / 2 - len / 2;
      // the flower border along the row's west side, in front of the headstones' faces
      const yb = gy(r.x, (r.z0 + r.z1) / 2);
      P.box('green', r.x - 0.62, yb - 0.2, zs - 0.45, r.x - 0.18, yb + 0.16, zs + len + 0.45);
      for (let j = 0; j < n; j++) {
        const z = zs + j * step, y = gy(r.x, z);
        I.add('headstone', hs, mat, tm(r.x, y, z, -Math.PI / 2 + (R() - 0.5) * 0.02));
        placed++;
      }
    });
    void placed;
  }

  // ---------------------------------------------------------------- the office (green roof), the service building and the store
  for (const [id, wall2, roof] of [[OFFICE, 'cream', 'roofGreen'], [SERVICE, 'offwhite', 'roofBlue']] as [string, MatName, MatName][]) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 4) continue;
    const q = f.ring.slice(0, 4), y = gy(...centroid(q));
    P.add(wall2, prism(q, y - 0.6, y + 3.1));
    P.add('weathered', prism(insetRing(q, -0.06), y - 0.6, y + 0.35));
    hipRoof4(P, roof, q, y + 3.1, 1.6, 0.55);
    // a row of windows on each long side
    const c = centroid(q);
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 6) continue;
      const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
      let nx = uz, nz = -ux;
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      if ((mx + nx - c[0]) ** 2 + (mz + nz - c[1]) ** 2 < (mx - c[0]) ** 2 + (mz - c[1]) ** 2) { nx = -nx; nz = -nz; }
      const k = Math.floor(L / 3.2);
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k;
        P.quad('darkGlass', a[0] + ux * L * t + nx * 0.03, y + 1.7, a[1] + uz * L * t + nz * 0.03, 1.1, 1.2, Math.atan2(nx, nz));
      }
    }
  }
  {
    const f = kit.features(lm, (q) => q.id === STORE || q.id.startsWith(`${STORE}-`))[0];
    if (f?.ring && f.ring.length >= 3) pavilion(P, f.ring, gy(...centroid(f.ring)), 3.2, { wall: 'offwhite', trim: 'stone', roof: 'concrete' });
  }

  // ---------------------------------------------------------------- trees: mast trees round the edges, shade trees in the lawn
  const sp = new Spires(kit, lm, 52);
  const grove = new Grove(kit, lm, 53);
  if (ring.length >= 3) {
    const zN = Math.min(...ring.map((p) => p[1])), zS = Math.max(...ring.map((p) => p[1]));
    for (let x = xW + 8; x <= C[0] + 40; x += 4.6) sp.add(x + (R() - 0.5), zN + 2.6 + R() * 0.8, 12.5, 1.7);
    for (let x = xW + 12.5; x <= C[0] + 40; x += 4.6) sp.add(x + (R() - 0.5), zS - 2.6 - R() * 0.8, 12.5, 1.7);
    for (let z = X[1] + 12; z <= zS - 10; z += 3.6) sp.add(X[0] + 36.8 + (R() - 0.5) * 0.6, z, 11.5, 1.6);
    for (let z = X[1] - 7; z <= X[1] + 9; z += 3.6) sp.add(X[0] + 35.4 + (R() - 0.5) * 0.6, z, 11.5, 1.6);
  }
  grove.tree(...at(14.0, -19.0), 7.5, 15).tree(...at(20.2, 10.0), 7.0, 14);
  for (const [dx, dz, r] of [[-37, -44.5, 5.5], [-50, -43, 4.5], [-20, -46.5, 4.0], [-46, 42.5, 5.0], [-28, 46, 4.2], [-6, 46.5, 4.5], [27, 46, 4.8], [-55, 30, 3.8], [-55, -28, 3.6], [40, -43, 4.6]] as [number, number, number][]) {
    grove.tree(...at(dx, dz), r);
  }

  P.build(group);
  I.build(group);
  sp.build(group);
  grove.build(group);
  return {
    group,
    notes: 'The 1952 CWGC cemetery on its mapped outline and wall: the round entrance building on the main road, the Stone of Remembrance, the Cross of Sacrifice on its mapped node, the 1914-1918 memorial wall at the rear, two pergolas and 856 headstones in rows measured from the satellite view. '
      + 'Heights and the entrance building, Stone, memorial and pergola forms are from photographs; tree positions are illustrated.',
  };
}
