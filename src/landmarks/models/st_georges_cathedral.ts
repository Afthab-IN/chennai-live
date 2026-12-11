// St George's Cathedral (Church of South India), Cathedral Road. Designed by Colonel James Lillyman Caldwell, the
// Company's senior engineer, after James Gibbs, and built by his assistant Major Thomas Fiott de Havilland; opened on
// 30 April 1815 and consecrated in January 1816, a cathedral from 1835. A long white (chunam) neo-classical temple
// front on a tier of steps: a deep west portico of 18 columns in three rows under a pediment, the steeple rising behind
// it to 139 ft (42.4 m) with its turret clocks (1828) on three faces and eight bells (1871) about 50 ft up, a nave of
// 100 ft with aisles lit by two tiers of windows behind a balustrade, a pedimented side porch of six columns and two
// pilasters on each side, and a rounded apse at the east end.
//
// MAPPED (read from the record at build time): the outline w952172166 (self suppression): the west portico block,
// the body with its two side porches and the apse are measured from its corners; the portico faces Cathedral Road (-x).
// ILLUSTRATED: every height except the spire (139 ft): walls 12.0 m to the cornice, balustrade 13.1 m, raised nave roof
// 14.5 m (the record's measured height), portico columns 9.5 m and pediment apex 14.8 m; the steeple's stages (a bell
// stage, the clock stage with coupled columns, an octagonal lantern, the spire); the window and pilaster rhythm; the
// steps. The south-east cemetery and the 1832 bell gateway are not modelled (their places are not mapped).
// Sources: Wikipedia "St. George's Cathedral, Chennai"; sriramv.com "St George's Cathedral turns 200" (Caldwell and de
// Havilland after Gibbs, 139 ft spire, white chunam); indiancolumbusheritage.com "St George's Cathedral" (18 pillars in
// three rows, side entrances of six pillars and two pilasters, turret clocks on three faces, nave 100 ft); Wikimedia
// Commons photographs (2007 side and front, 2014 steeple, 2022 side porch); Esri World Imagery (roof plan).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat } from './_towers';
import { clock, lathe } from './_heritage';
import { gable, lancet } from './_gothic';
import { Inst, balRun, colRow, column, entab, oct8, stage, stageOct, urn } from './_classical';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit), I = new Inst(kit);
  const ring = kit.ringLocal(lm);

  // ---------------------------------------------------------------- plan from the outline
  const xs = ring.map((p) => p[0]);
  const xW = ring.length ? Math.min(...xs) : -30.2, xE = ring.length ? Math.max(...xs) : 30.4;
  const west = ring.filter((p) => p[0] < xW + 2);                                     // the portico front corners
  const pz0 = west.length ? Math.min(...west.map((p) => p[1])) : -7.9, pz1 = west.length ? Math.max(...west.map((p) => p[1])) : 8.3;
  const wide = ring.filter((p) => Math.abs(p[1]) > 11);                                // the side porches' outer corners
  const sx0 = wide.length ? Math.min(...wide.map((p) => p[0])) : -2.1, sx1 = wide.length ? Math.max(...wide.map((p) => p[0])) : 11.4;
  const sN = wide.filter((p) => p[1] > 0), sS = wide.filter((p) => p[1] < 0);
  const szN = sN.length ? Math.max(...sN.map((p) => p[1])) : 14.0, szS = sS.length ? Math.min(...sS.map((p) => p[1])) : -14.6;
  const bodyPts = ring.filter((p) => Math.abs(p[1]) > Math.max(Math.abs(pz0), Math.abs(pz1)) + 0.4 && Math.abs(p[1]) < 11);
  const bz0 = bodyPts.length ? Math.min(...bodyPts.map((p) => p[1])) : -9.1, bz1 = bodyPts.length ? Math.max(...bodyPts.map((p) => p[1])) : 9.4;
  const bx0 = bodyPts.length ? Math.min(...bodyPts.map((p) => p[0])) : -18.8;          // the body's west wall
  const bx1 = bodyPts.length ? Math.max(...bodyPts.map((p) => p[0])) : 26.3;           // the body's east wall
  const zc = (bz0 + bz1) / 2;
  const apseR = Math.min(4.6, Math.max(2.5, xE - bx1 + 0.3)), apseX = xE - apseR;

  // ---------------------------------------------------------------- heights (illustrated)
  const PL = 1.0, COR = 12.0, BAL = 1.1, RIDGE = 14.5;
  const WALL: MatName = 'white', TR: MatName = 'offwhite', SLOT: MatName = 'weathered';
  const BALO = { mat: WALL, slot: SLOT, cop: TR, t: 0.28, pitch: 0.4, posts: 4.2 } as const;
  const lit = (m: MatName, k: number) => kit.lit(m, k);
  const colMat = lit('white', 0.5);

  // ---------------------------------------------------------------- the tier of steps and the body
  const steps = (x0: number, z0: number, x1: number, z1: number) => {
    for (let i = 0; i < 4; i++) {
      const d = (4 - i) * 0.4;
      P.box('stone', x0 - d, -1.5, z0 - d, x1 + d, PL * ((i + 1) / 4), z1 + d);
    }
  };
  steps(bx0, bz0, bx1, bz1);
  steps(sx0, szS, sx1, szN);
  P.box(WALL, bx0, PL, bz0, bx1, COR, bz1);
  P.box(TR, bx0 - 0.35, COR - 0.6, bz0 - 0.35, bx1 + 0.35, COR, bz1 + 0.35);          // cornice
  P.box(TR, bx0 - 0.12, PL, bz0 - 0.12, bx1 + 0.12, PL + 0.5, bz1 + 0.12);             // base course
  P.box(TR, bx0 - 0.06, 6.3, bz0 - 0.06, bx1 + 0.06, 6.6, bz1 + 0.06);                 // string course between the tiers
  P.box('offwhite', bx0, COR, bz0, bx1, COR + 0.05, bz1);
  // the raised roof over the nave: a low hipped roof between the aisle terraces
  {
    const rz0 = zc - 5.6, rz1 = zc + 5.6, x0 = bx0 + 2.5, x1 = bx1 - 0.6;
    P.box(WALL, x0, COR, rz0, x1, COR + 1.0, rz1);
    const T = new THREE.BufferGeometry();
    const v = (x: number, y: number, z: number) => [x, y, z];
    const a = v(x0, COR + 1.0, rz0), b = v(x1, COR + 1.0, rz0), c = v(x1, COR + 1.0, rz1), d = v(x0, COR + 1.0, rz1);
    const r0 = v(x0 + 3, RIDGE, zc), r1 = v(x1 - 3, RIDGE, zc);
    T.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...r0, ...b, ...b, ...r0, ...r1, ...d, ...c, ...r0, ...c, ...r1, ...r0, ...a, ...d, ...r0, ...b, ...r1, ...c], 3));
    T.computeVertexNormals();
    P.add('steel', flat(T.clone()));
    T.dispose();
  }
  // balustrade round the body, leaving the joins with the portico, the side porches and the apse
  {
    const t = 0.14;
    balRun(P, [bx0, bz0 + t], [sx0, bz0 + t], COR, BAL, BALO);
    balRun(P, [sx1, bz0 + t], [bx1, bz0 + t], COR, BAL, BALO);
    balRun(P, [bx0, bz1 - t], [sx0, bz1 - t], COR, BAL, BALO);
    balRun(P, [sx1, bz1 - t], [bx1, bz1 - t], COR, BAL, BALO);
    balRun(P, [bx1 - t, bz0], [bx1 - t, zc - apseR - 0.3], COR, BAL, BALO);
    balRun(P, [bx1 - t, zc + apseR + 0.3], [bx1 - t, bz1], COR, BAL, BALO);
    balRun(P, [bx0 + t, bz0], [bx0 + t, pz0], COR, BAL, BALO);
    balRun(P, [bx0 + t, pz1], [bx0 + t, bz1], COR, BAL, BALO);
  }
  // bays: pilasters, lower windows and round-headed upper windows on both long sides (doors in the porch bays)
  {
    const n = Math.max(6, Math.round((bx1 - bx0) / 4.4)), bw = (bx1 - bx0) / n;
    for (const [f, z] of [['z-', bz0], ['z+', bz1]] as const) {
      for (let i = 0; i <= n; i++) {
        const x = bx0 + i * bw;
        P.box(TR, x - 0.42, PL, z - (f === 'z-' ? 0.22 : 0), x + 0.42, COR - 0.6, z + (f === 'z+' ? 0.22 : 0));
      }
      for (let i = 0; i < n; i++) {
        const x = bx0 + (i + 0.5) * bw;
        const inPorch = x > sx0 + 0.5 && x < sx1 - 0.5;
        if (inPorch) {
          if (Math.abs(x - (sx0 + sx1) / 2) < bw * 0.6) lancet(P, 'brick', f, z, x, PL, 2.0, 4.0, { point: 1, frame: TR, fw: 0.25 });
        } else {
          P.box('darkGlass', x - 0.75, 2.3, z - (f === 'z-' ? 0.07 : -0.01), x + 0.75, 4.9, z + (f === 'z+' ? 0.07 : -0.01));
          P.box(TR, x - 0.95, 2.15, z - (f === 'z-' ? 0.05 : 0), x + 0.95, 2.3, z + (f === 'z+' ? 0.05 : 0));
        }
        lancet(P, 'darkGlass', f, z, x, 7.3, 1.5, 3.4, { point: 1, frame: TR, fw: 0.22 });
      }
    }
  }

  // ---------------------------------------------------------------- the apse
  {
    const ay0 = PL, ay1 = COR - 1.4;
    P.add(WALL, flat(new THREE.CylinderGeometry(apseR, apseR, ay1 - ay0, 16, 1, true, 0, Math.PI).translate(apseX - 0.05, (ay0 + ay1) / 2, zc)));
    P.add(TR, flat(new THREE.CylinderGeometry(apseR + 0.3, apseR + 0.3, 0.5, 16, 1, true, 0, Math.PI).translate(apseX - 0.05, ay1 - 0.25, zc)));
    P.add('stone', flat(new THREE.CylinderGeometry(apseR + 0.8, apseR + 1.0, PL + 1.5, 16, 1, false, 0, Math.PI).translate(apseX, PL / 2 - 0.75, zc)));
    P.add('offwhite', lathe([[apseR + 0.1, 0], [apseR * 0.85, apseR * 0.35], [apseR * 0.5, apseR * 0.62], [0.001, apseR * 0.72]], 16, 0).translate(apseX - 0.05, ay1, zc));
    for (let k = 0; k < 3; k++) {
      const a = (k + 1) * (Math.PI / 4), wx = apseX + Math.sin(a) * (apseR + 0.03), wz = zc + Math.cos(a) * (apseR + 0.03);
      lancet(P, 'windowLit', a > Math.PI / 2 ? 'z-' : 'z+', wz, wx, 3.2, 1.2, 4.0, { point: 1 });
    }
  }

  // ---------------------------------------------------------------- the side porches: six columns, two pilasters, a pediment
  for (const sgn of [1, -1]) {
    const zo = sgn > 0 ? szN : szS, zw = sgn > 0 ? bz1 : bz0, f = sgn > 0 ? 'z+' : 'z-';
    const cz = zo - sgn * 0.7, h = COR - 1.6 - PL;
    P.box('stone', sx0, PL - 0.05, Math.min(zw, zo), sx1, PL, Math.max(zw, zo));
    colRow(I, [sx0 + 0.9, cz], [sx1 - 0.9, cz], 6, PL, h, 0.46, { order: 'ionic', turn: sgn > 0 ? 0 : Math.PI, shaft: colMat });
    for (const x of [sx0 + 0.9, sx1 - 0.9]) P.box(TR, x - 0.45, PL, zw - 0.1 * sgn - 0.2, x + 0.45, PL + h, zw + 0.2);
    entab(P, [sx0 + 0.3, cz], [sx1 - 0.3, cz], PL + h, COR - PL - h, 1.0, { mat: TR, c: 0.3 });
    entab(P, [sx0 + 0.45, zw], [sx0 + 0.45, cz], PL + h, COR - PL - h, 0.9, { mat: TR, c: 0.25 });
    entab(P, [sx1 - 0.45, zw], [sx1 - 0.45, cz], PL + h, COR - PL - h, 0.9, { mat: TR, c: 0.25 });
    P.box('offwhite', sx0 + 0.4, COR - 0.35, Math.min(zw, cz), sx1 - 0.4, COR, Math.max(zw, cz));
    const ap = gable(P, WALL, f, zo - sgn * 0.15, sx0 + 0.1, sx1 - 0.1, COR, COR + 2.4, Math.abs(zo - zw) + 0.2, { cop: TR, copW: 1.0, copH: 0.38 });
    urn(I, ap[0], ap[1] - 0.05, ap[2], 0.8, colMat);
    // steps down to the ground in front of the porch
    for (let i = 0; i < 4; i++) {
      const z0 = zo + sgn * i * 0.4, z1 = zo + sgn * (i + 1) * 0.4;
      P.box('stone', sx0 + 1.5, -1.5, Math.min(z0, z1), sx1 - 1.5, PL - (i + 1) * (PL / 4), Math.max(z0, z1));
    }
  }

  // ---------------------------------------------------------------- the west portico: 18 columns in three rows
  const portBack = bx0;
  {
    const front = xW, h = COR - 1.7 - PL, r = 0.5;
    steps(xW, pz0, bx0, pz1);
    for (let i = 0; i < 5; i++) P.box('stone', front - (i + 1) * 0.38, -1.5, pz0 + 0.6, front - i * 0.38, PL - (i + 1) * (PL / 5), pz1 - 0.6);
    for (let row = 0; row < 3; row++) {
      const x = front + 0.75 + row * ((portBack - front - 1.8) / 2);
      colRow(I, [x, pz0 + 0.55], [x, pz1 - 0.55], 6, PL, h, r, { order: 'ionic', turn: -Math.PI / 2, shaft: colMat });
    }
    lancet(P, 'brick', 'x-', portBack, zc, PL, 2.6, 5.4, { point: 1, frame: TR, fw: 0.32 });
    for (const dz of [-4.6, 4.6]) lancet(P, 'brick', 'x-', portBack, zc + dz, PL, 1.6, 3.6, { point: 1, frame: TR, fw: 0.24 });
    const ey = PL + h;
    entab(P, [front + 0.25, pz0], [front + 0.25, pz1], ey, COR - ey, 1.1, { mat: TR, c: 0.32 });
    entab(P, [front + 0.25, pz0 + 0.45], [portBack, pz0 + 0.45], ey, COR - ey, 0.95, { mat: TR, c: 0.3 });
    entab(P, [front + 0.25, pz1 - 0.45], [portBack, pz1 - 0.45], ey, COR - ey, 0.95, { mat: TR, c: 0.3 });
    P.box('offwhite', front + 0.3, ey, pz0 + 0.45, portBack, COR - 0.3, pz1 - 0.45);
    P.box('offwhite', front, COR, pz0, portBack, COR + 0.15, pz1);
    const ap = gable(P, WALL, 'x-', front - 0.05, pz0 - 0.15, pz1 + 0.15, COR, COR + 2.8, 1.2, { cop: TR, copW: 1.4, copH: 0.42 });
    // the pediment's roof slopes back to the tower
    const half = (pz1 - pz0) / 2, ridge = ap[1] - 0.3, L = Math.hypot(half, ridge - COR);
    for (const s of [-1, 1]) {
      P.add('offwhite', new THREE.BoxGeometry(portBack - front + 0.2, 0.16, L).rotateX(s * Math.atan2(ridge - COR, half))
        .translate((front + portBack) / 2, (COR + ridge) / 2, zc + s * half / 2));
    }
    urn(I, ap[0], ap[1] - 0.05, ap[2], 0.95, colMat);
    for (const z of [pz0 + 0.3, pz1 - 0.3]) urn(I, front + 0.3, COR + 0.1, z, 0.9, colMat);
  }

  // ---------------------------------------------------------------- the steeple: 139 ft (42.4 m)
  {
    const tx = bx0 - 0.4, tz = zc, A1 = 3.4;
    // stage 1: the bell chamber, with louvred openings (the eight bells hang about 50 ft up)
    const y1 = COR + 4.8;
    stage(P, tx, tz, A1, COR, y1, { wall: WALL, trim: TR, pil: 0.55, cd: 0.3, ch: 0.45, open: { w: 1.3, h: 2.6, sill: 0.9, mat: 'darkConcrete', frame: TR } });
    // stage 2: the clock stage, coupled columns at the corners and the turret clocks on three faces (west, north, south)
    const A2 = 3.0, y2 = y1 + 6.0;
    stage(P, tx, tz, A2, y1, y2, { wall: WALL, trim: TR, cd: 0.32, ch: 0.5 });
    for (const sxs of [-1, 1]) for (const szs of [-1, 1]) {
      for (const [ox, oz] of [[0.75, 0.25], [0.25, 0.75]]) {
        column(I, tx + sxs * (A2 + ox - 0.3), y1, tz + szs * (A2 + oz - 0.3), y2 - 0.5 - y1, 0.24, { order: 'ionic', turn: 0, shaft: colMat });
      }
    }
    for (const [f, a] of [['x-', -Math.PI / 2], ['z+', 0], ['z-', Math.PI]] as const) {
      const nx = f === 'x-' ? -1 : 0, nz = f === 'z+' ? 1 : f === 'z-' ? -1 : 0;
      clock(P, tx + nx * (A2 + 0.04), y1 + 3.6, tz + nz * (A2 + 0.04), a, 1.05);
      lancet(P, 'darkGlass', f, f[0] === 'x' ? tx - A2 : tz + nz * A2, f[0] === 'x' ? tz : tx, y1 + 0.6, 0.8, 1.8, { point: 1 });
    }
    for (const sxs of [-1, 1]) for (const szs of [-1, 1]) urn(I, tx + sxs * (A2 + 0.2), y2, tz + szs * (A2 + 0.2), 0.95, colMat);
    // stage 3: an octagonal lantern ringed with columns
    const R3 = 2.35, y3 = y2 + 5.2;
    P.add(TR, oct8(A2 - 0.1, y2, y2 + 0.5, tx, tz));
    stageOct(P, tx, tz, R3, y2 + 0.5, y3, { wall: WALL, trim: TR, open: { w: 0.7, h: 2.6, sill: 0.9, mat: 'darkGlass' }, cols: { I, r: 0.18, mat: colMat, order: 'ionic' } });
    P.add(TR, oct8(R3 + 0.2, y3, y3 + 0.45, tx, tz));
    // the spire to 42.4 m with its ball and cross
    const yS = y3 + 0.45, top = 41.6;
    P.add(WALL, flat(new THREE.ConeGeometry(R3 * 0.72, top - yS, 8, 1, true, Math.PI / 8).translate(tx, (yS + top) / 2, tz)));
    for (const yb of [yS + 2.6, yS + 6.4]) {
      const t = (yb - yS) / (top - yS), rr = R3 * 0.72 * (1 - t);
      P.add(TR, oct8(rr + 0.08, yb, yb + 0.22, tx, tz, true, rr + 0.04));
    }
    P.add('gold', new THREE.SphereGeometry(0.2, 8, 6).translate(tx, top + 0.05, tz));
    P.box('gold', tx - 0.04, top + 0.2, tz - 0.04, tx + 0.04, 42.4, tz + 0.04);
    P.box('gold', tx - 0.04, 42.0, tz - 0.22, tx + 0.04, 42.08, tz + 0.22);
  }

  // night: lamp posts at the foot of the west steps
  for (const z of [pz0 + 0.8, pz1 - 0.8]) {
    P.add('darkSteel', new THREE.CylinderGeometry(0.06, 0.08, 3.6, 6).translate(xW - 3.6, 1.8, z));
    P.box('lamp', xW - 3.8, 3.6, z - 0.2, xW - 3.4, 4.0, z + 0.2);
  }

  const meshes = P.build(group);
  I.build(group);
  for (const [name, k] of [[WALL, 0.5], [TR, 0.45]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  return {
    group,
    notes: 'The outline w952172166 gives the west portico block, the body, the two side porches and the apse; the portico of '
      + '18 Ionic columns in three rows faces Cathedral Road and the steeple rises behind it to 139 ft (42.4 m). The other heights, '
      + 'the steeple stages, windows and steps are illustrated from photographs.',
  };
}
