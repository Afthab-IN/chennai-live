// St Andrew's Church (the Kirk), Egmore: the Church of Scotland's church in Madras, designed and built by Major Thomas
// de Havilland with Colonel James Caldwell of the Madras Engineers (begun 6 April 1818, consecrated 1821), after James
// Gibbs's St Martin-in-the-Fields. A circular body 81.5 ft across under a shallow masonry dome (51.5 ft inside, painted
// deep blue with gold stars inside and carried on 16 fluted Corinthian columns), rectangular compartments to the east and
// west, and at the west end a portico of 12 fluted columns whose capitals are an enriched (Roman) Ionic, under a pediment
// with the name of God in Hebrew in the tympanum and the church's name and date on the frieze. The steeple rises from
// behind the pediment to 166.5 ft (50.75 m), the tallest in the city: a square stage with a door on each face, a
// larger square stage with a Venetian opening in a recess on each face under a pediment on projecting columns, an
// octagonal clock stage, a smaller octagonal stage and the spire. All white chunam; the steeple is floodlit at night.
//
// MAPPED (read from the record at build time): the outline w27768993 (self suppression). The circular body's centre and
// radius are fitted to the outline's arc corners (radius about 14.7 m to the outer step; the wall is set 1.1 m inside,
// 27 m across), the west and east compartments are the outline's two rectangles, and the north and south porches are
// its two small projections. The portico faces west (+x in the model frame), the main road (north) is +z.
// ILLUSTRATED: every height except the steeple (166.5 ft): body 12.6 m to the cornice and 13.7 m to the balustrade
// top, dome top 17.8 m (the record's measured 17.4 m), portico columns 9.8 m, pediment apex 15.9 m; the stage heights,
// the portico's depth and its two rows of six columns, the window and pilaster counts, and the steps.
// Sources: Wikipedia "St Andrew's Church, Chennai"; legacy.thekirk.in (roots page: order "after a Roman pattern with
// elaborate ornamentation"); indiancolumbusheritage.com "The Kirk" (west portico of 12 columns, steeple tiers, 166.5 ft,
// 81.5 ft body, 51.5 ft dome on 16 columns); Wikimedia Commons photographs (facade 2008 and 2009, aerial 2011 showing the
// shallow dome, balustrade and steeple stages, night 2007 with the floodlit steeple); Esri World Imagery (roof plan).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, archShape, flat, type V2 } from './_towers';
import { clock, lathe } from './_heritage';
import { fitCircle } from './_saracenic';
import { gable, lancet } from './_gothic';
import { Inst, balRun, colRow, column, entab, oct8, stage, stageOct, urn } from './_classical';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit), I = new Inst(kit);
  const ring = kit.ringLocal(lm);

  // ---------------------------------------------------------------- plan from the outline
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const xMax = ring.length ? Math.max(...xs) : 23.9, xMin = ring.length ? Math.min(...xs) : -22.8;
  const zMax = ring.length ? Math.max(...zs) : 16.4, zMin = ring.length ? Math.min(...zs) : -15.8;
  // the two rectangles: corners within 10 m of the axis at either end
  const westPts = ring.filter((p) => p[0] > xMax - 16 && Math.abs(p[1]) < 10.5);
  const eastPts = ring.filter((p) => p[0] < xMin + 11 && Math.abs(p[1]) < 10.5);
  const wz0 = westPts.length ? Math.min(...westPts.map((p) => p[1])) : -9.5, wz1 = westPts.length ? Math.max(...westPts.map((p) => p[1])) : 8.7;
  const ez0 = eastPts.length ? Math.min(...eastPts.map((p) => p[1])) : -8.9, ez1 = eastPts.length ? Math.max(...eastPts.map((p) => p[1])) : 9.1;
  const wx0 = westPts.length ? Math.min(...westPts.map((p) => p[0])) : 8.9;   // where the west block meets the drum
  const ex1 = eastPts.length ? Math.max(...eastPts.map((p) => p[0])) : -13.2;
  // the drum: fit a circle to the corners that are neither on the rectangles nor the porches' outer corners
  const arcPts = ring.filter((p) => p[0] < wx0 + 0.2 && p[0] > ex1 - 0.2 && Math.abs(p[1]) < Math.max(Math.abs(zMax), Math.abs(zMin)) - 1.2);
  const fit = arcPts.length >= 5 ? fitCircle(arcPts) : { c: [-2.37, 0.23] as V2, r: 14.7 };
  const [cx, cz] = fit.c, R0 = fit.r, RW = R0 - 1.1;                // outer step and wall face
  const zc = (wz0 + wz1) / 2;                                        // the church's axis
  // porches: the outline's corners beyond the drum to the north and south
  const porch = (sgn: number) => {
    const pts = ring.filter((p) => sgn * (p[1] - cz) > RW - 0.5 && p[0] < wx0 && p[0] > ex1);
    if (pts.length < 2) return null;
    const px0 = Math.min(...pts.map((p) => p[0])), px1 = Math.max(...pts.map((p) => p[0]));
    const zOut = sgn > 0 ? Math.max(...pts.map((p) => p[1])) : Math.min(...pts.map((p) => p[1]));
    return { x0: px0, x1: px1, zOut };
  };

  // ---------------------------------------------------------------- heights (illustrated)
  const PL = 1.2, COR = 12.6, BAL = 1.1, WALL: MatName = 'offwhite', TR: MatName = 'white', SLOT: MatName = 'weathered';
  const BALO = { mat: TR, slot: SLOT, t: 0.28, pitch: 0.4 } as const;
  const portFront = xMax, portBack = xMax - 7.0;                     // the portico's depth (two rows of six)
  const tx = (wx0 + portBack) / 2, tz = zc;                         // the steeple over the west compartment
  const lit = (m: MatName, k: number) => kit.lit(m, k);

  // ---------------------------------------------------------------- podium and the circular body
  const SEG = 48;
  P.add('stone', flat(new THREE.CylinderGeometry(R0, R0 + 0.2, PL + 1.5, SEG, 1, false).translate(cx, PL / 2 - 0.75, cz)));
  P.add(WALL, flat(new THREE.CylinderGeometry(RW, RW, COR - PL, SEG, 1, true).translate(cx, (PL + COR) / 2, cz)));
  P.add(TR, flat(new THREE.CylinderGeometry(RW + 0.32, RW + 0.32, 0.55, SEG, 1, true).translate(cx, COR - 0.28, cz)));   // cornice
  P.add(TR, flat(new THREE.CylinderGeometry(RW + 0.12, RW + 0.12, 0.4, SEG, 1, true).translate(cx, PL + 0.2, cz)));     // base course
  P.add(TR, flat(new THREE.CylinderGeometry(RW + 0.06, RW + 0.06, 0.25, SEG, 1, true).translate(cx, 6.6, cz)));         // string course
  P.add('offwhite', flat(new THREE.CylinderGeometry(RW + 0.3, RW + 0.3, 0.1, SEG, 1, false).translate(cx, COR + 0.02, cz)));   // the roof terrace
  // the balustrade round the drum, segment by segment, leaving the joins with the compartments
  const nb = 40;
  for (let k = 0; k < nb; k++) {
    const a0 = (k / nb) * Math.PI * 2, a1 = ((k + 1) / nb) * Math.PI * 2, am = (a0 + a1) / 2;
    const mx = cx + Math.cos(am) * RW, mz = cz + Math.sin(am) * RW;
    if ((mx > wx0 - 0.6 && Math.abs(mz - zc) < (wz1 - wz0) / 2 + 0.3) || (mx < ex1 + 0.6 && Math.abs(mz - zc) < (ez1 - ez0) / 2 + 0.3)) continue;
    const r = RW + 0.05;
    balRun(P, [cx + Math.cos(a0) * r, cz + Math.sin(a0) * r], [cx + Math.cos(a1) * r, cz + Math.sin(a1) * r], COR, BAL, BALO);
  }
  // sixteen bays of Ionic pilasters with two tiers of round-headed windows (doors in the porches)
  const bays = 16;
  for (let k = 0; k < bays; k++) {
    const a = (k / bays) * Math.PI * 2 + Math.PI / bays;
    const px = cx + Math.cos(a) * RW, pz = cz + Math.sin(a) * RW, turn = Math.atan2(Math.cos(a), Math.sin(a));
    if ((px > wx0 - 1.0 && Math.abs(pz - zc) < (wz1 - wz0) / 2 + 1) || (px < ex1 + 1.0 && Math.abs(pz - zc) < (ez1 - ez0) / 2 + 1)) continue;
    P.add(TR, new THREE.BoxGeometry(0.75, COR - PL - 0.9, 0.3).rotateY(turn).translate(px + Math.cos(a) * 0.1, (PL + COR - 0.9) / 2 + 0.25, pz + Math.sin(a) * 0.1));
    const wa = a + Math.PI / bays, wx = cx + Math.cos(wa) * (RW + 0.06), wz = cz + Math.sin(wa) * (RW + 0.06), wt = Math.atan2(Math.cos(wa), Math.sin(wa));
    if ((wx > wx0 - 1.2 && Math.abs(wz - zc) < (wz1 - wz0) / 2 + 1.5) || (wx < ex1 + 1.2 && Math.abs(wz - zc) < (ez1 - ez0) / 2 + 1.5)) continue;
    for (const [y, w, h] of [[2.3, 1.5, 3.4], [7.4, 1.4, 3.3]] as [number, number, number][]) {
      P.add('darkGlass', new THREE.ShapeGeometry(archShape(w, h, 1, 5), 1).rotateY(wt).translate(wx, y, wz));
      P.add(TR, new THREE.ShapeGeometry(archShape(w + 0.4, h + 0.25, 1, 5), 1).rotateY(wt).translate(cx + Math.cos(wa) * (RW + 0.03), y - 0.1, cz + Math.sin(wa) * (RW + 0.03)));
    }
  }
  // the north and south porches: projecting bays with a round-headed doorway between pilasters, under the balustrade
  for (const sgn of [1, -1]) {
    const p = porch(sgn);
    if (!p) continue;
    const zIn = cz + sgn * (RW - 1.2), zOut = p.zOut - sgn * 0.3, xm = (p.x0 + p.x1) / 2;
    P.box('stone', p.x0 - 0.2, -1.5, Math.min(zIn, p.zOut), p.x1 + 0.2, PL, Math.max(zIn, p.zOut));
    P.box(WALL, p.x0 + 0.3, PL, Math.min(zIn, zOut), p.x1 - 0.3, COR, Math.max(zIn, zOut));
    P.box(TR, p.x0, COR - 0.55, Math.min(zIn, zOut) - 0.3, p.x1, COR, Math.max(zIn, zOut) + 0.3);
    const f = sgn > 0 ? 'z+' : 'z-';
    lancet(P, 'brick', f, zOut, xm, PL, 2.3, 4.6, { point: 1, frame: TR, fw: 0.3 });
    lancet(P, 'darkGlass', f, zOut, xm, 7.4, 1.6, 3.3, { point: 1, frame: TR, fw: 0.2 });
    for (const dx of [-2.0, 2.0]) P.box(TR, xm + dx - 0.35, PL, zOut - (sgn > 0 ? 0 : 0.25), xm + dx + 0.35, COR - 0.55, zOut + (sgn > 0 ? 0.25 : 0));
    balRun(P, [p.x0, zOut], [p.x1, zOut], COR, BAL, BALO);
    // steps down to the ground
    for (let i = 0; i < 5; i++) P.box('stone', xm - 2.2, -1.5, sgn > 0 ? zOut + i * 0.34 : zOut - (i + 1) * 0.34, xm + 2.2, PL - (i + 1) * (PL / 5), sgn > 0 ? zOut + (i + 1) * 0.34 : zOut - i * 0.34);
  }

  // ---------------------------------------------------------------- the shallow dome
  {
    const rd = 8.6, y0 = COR + 0.1;
    P.add('offwhite', flat(new THREE.CylinderGeometry(rd + 0.6, rd + 0.6, 0.5, SEG, 1, false).translate(cx, y0 + 0.25, cz)));    // stepped ring
    P.add(TR, flat(new THREE.CylinderGeometry(rd + 0.1, rd + 0.1, 0.7, SEG, 1, true).translate(cx, y0 + 0.85, cz)));             // drum
    P.add(TR, lathe([[rd + 0.1, 0], [rd * 0.93, 0.95], [rd * 0.78, 1.95], [rd * 0.55, 2.85], [rd * 0.28, 3.45], [0.5, 3.7], [0.001, 3.72]], 32).translate(cx, y0 + 1.2, cz));
    P.add(TR, flat(new THREE.CylinderGeometry(0.42, 0.5, 0.55, 8, 1, false).translate(cx, y0 + 1.2 + 3.95, cz)));                // the little cap
  }

  // ---------------------------------------------------------------- the west and east compartments
  const block = (x0: number, x1: number, z0: number, z1: number, skipFace: 'x+' | 'x-') => {
    P.box('stone', x0 - 0.3, -1.5, z0 - 0.3, x1 + 0.3, PL, z1 + 0.3);
    P.box(WALL, x0, PL, z0, x1, COR, z1);
    P.box(TR, x0 - 0.3, COR - 0.55, z0 - 0.3, x1 + 0.3, COR, z1 + 0.3);
    P.box(TR, x0 - 0.12, PL, z0 - 0.12, x1 + 0.12, PL + 0.4, z1 + 0.12);
    P.box('offwhite', x0, COR, z0, x1, COR + 0.05, z1);
    const t = 0.14;
    balRun(P, [x0, z0 + t], [x1, z0 + t], COR, BAL, BALO);
    balRun(P, [x0, z1 - t], [x1, z1 - t], COR, BAL, BALO);
    if (skipFace !== 'x-') balRun(P, [x0 + t, z0], [x0 + t, z1], COR, BAL, BALO);
    if (skipFace !== 'x+') balRun(P, [x1 - t, z0], [x1 - t, z1], COR, BAL, BALO);
    // corner pilasters and windows on the long sides
    for (const z of [z0, z1]) for (const x of [x0 + 0.4, x1 - 0.4]) P.box(TR, x - 0.4, PL, z - 0.2, x + 0.4, COR - 0.55, z + 0.2);
    const xm = (x0 + x1) / 2;
    for (const [f, zz] of [['z-', z0], ['z+', z1]] as const) {
      lancet(P, 'darkGlass', f, zz, xm, 2.3, 1.5, 3.4, { point: 1, frame: TR, fw: 0.2 });
      lancet(P, 'darkGlass', f, zz, xm, 7.4, 1.4, 3.3, { point: 1, frame: TR, fw: 0.2 });
    }
  };
  block(wx0 - 1.0, portBack, wz0, wz1, 'x+');
  block(xMin, ex1 + 1.0, ez0, ez1, 'x-');
  // the east wall: the two tall stained-glass windows behind the altar and a Venetian window over them
  for (const dz of [-2.4, 2.4]) lancet(P, 'windowLit', 'x-', xMin, zc + dz, 2.6, 1.8, 6.2, { point: 1, frame: TR, fw: 0.26 });
  P.box(TR, xMin - 0.25, PL, ez0 + 0.2, xMin, COR - 0.55, ez0 + 1.2);
  P.box(TR, xMin - 0.25, PL, ez1 - 1.2, xMin, COR - 0.55, ez1 - 0.2);

  // ---------------------------------------------------------------- the west portico: two rows of six columns
  {
    const pz0 = wz0 + 0.55, pz1 = wz1 - 0.55, colH = COR - 1.6 - PL, rCol = 0.55;
    // podium under the portico and the steps up to it from the west
    P.box('stone', portBack, -1.5, wz0, portFront, PL, wz1);
    for (let i = 0; i < 6; i++) P.box('stone', portFront + i * 0.36, -1.5, pz0 - 0.4, portFront + (i + 1) * 0.36, PL - (i + 1) * (PL / 6), pz1 + 0.4);
    const shaft = lit('white', 0.5), trim = lit('white', 0.5);
    colRow(I, [portFront - 0.8, pz0], [portFront - 0.8, pz1], 6, PL, colH, rCol, { order: 'ionic', turn: Math.PI / 2, shaft, trim });
    colRow(I, [portFront - 4.4, pz0], [portFront - 4.4, pz1], 6, PL, colH, rCol, { order: 'ionic', turn: Math.PI / 2, shaft, trim });
    // antae (pilasters) on the wall behind
    for (const z of [pz0, pz1]) P.box(TR, portBack - 0.1, PL, z - 0.45, portBack + 0.35, PL + colH, z + 0.45);
    // the great west doors and the side doors in the back wall of the portico
    lancet(P, 'brick', 'x+', portBack, zc, PL, 2.4, 5.2, { point: 1, frame: TR, fw: 0.3 });
    for (const dz of [-5.0, 5.0]) lancet(P, 'brick', 'x+', portBack, zc + dz, PL, 1.6, 3.6, { point: 1, frame: TR, fw: 0.24 });
    // entablature round three sides, the frieze inscription and the pediment
    const ey = PL + colH;
    entab(P, [portFront - 0.25, wz0 + 0.05], [portFront - 0.25, wz1 - 0.05], ey, COR - ey, 1.1, { mat: TR, c: 0.32 });
    entab(P, [portBack, wz0 + 0.5], [portFront - 0.25, wz0 + 0.5], ey, COR - ey, 1.0, { mat: TR, c: 0.32 });
    entab(P, [portBack, wz1 - 0.5], [portFront - 0.25, wz1 - 0.5], ey, COR - ey, 1.0, { mat: TR, c: 0.32 });
    P.box('offwhite', portBack, ey, wz0 + 0.5, portFront - 0.3, COR - 0.3, wz1 - 0.5);       // portico ceiling
    const name = kit.textPanel('ST ANDREW A.D. MDCCCXX.', { height: 0.42, color: '#6b6250', bg: null, glow: 0.25, weight: 'bold', font: 'Georgia, "Times New Roman", serif' });
    name.rotation.y = Math.PI / 2;
    name.position.set(portFront + 0.43, ey + (COR - ey) * 0.52, zc);
    name.scale.setScalar(Math.min(1, (wz1 - wz0 - 3) / ((name.geometry as THREE.PlaneGeometry).parameters.width)));
    group.add(name);
    const ap = gable(P, TR, 'x+', portFront + 0.05, wz0 - 0.15, wz1 + 0.15, COR, COR + 3.3, 1.2, { cop: TR, copW: 1.5, copH: 0.42 });
    // the moulded triangle in the tympanum with the name of God in Hebrew (from the 2008 photograph)
    const tw = 1.7, th = 1.45, ty = COR + 0.75, txp = portFront + 0.1;
    for (const [a, b] of [[[-tw / 2, 0], [tw / 2, 0]], [[tw / 2, 0], [0, th]], [[0, th], [-tw / 2, 0]]] as [V2, V2][]) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      P.add(TR, new THREE.BoxGeometry(0.1, 0.12, L).rotateX(-Math.atan2(b[1] - a[1], b[0] - a[0])).translate(txp, ty + (a[1] + b[1]) / 2, zc + (a[0] + b[0]) / 2));
    }
    const yhwh = kit.textPanel('\u05D9\u05D4\u05D5\u05D4', { height: 0.42, color: '#3d3830', bg: null, glow: 0.2, weight: 'bold', font: '"Times New Roman", "Arial Hebrew", serif' });
    yhwh.rotation.y = Math.PI / 2;
    yhwh.position.set(txp + 0.02, ty + 0.42, zc);
    group.add(yhwh);
    // the pediment roof running back to the tower
    P.add('offwhite', new THREE.BoxGeometry(portFront - portBack + 0.4, 0.2, wz1 - wz0).translate((portFront + portBack) / 2, COR + 0.05, zc));
    const ridgeY = ap[1] - 0.25;
    for (const s of [-1, 1]) {
      const zz = zc + s * (wz1 - wz0) / 4, L = Math.hypot((wz1 - wz0) / 2, ridgeY - COR);
      P.add('offwhite', new THREE.BoxGeometry(portFront - portBack + 0.3, 0.16, L).rotateX(s * Math.atan2(ridgeY - COR, (wz1 - wz0) / 2)).translate((portFront + portBack) / 2 + 0.1, (COR + ridgeY) / 2, zz));
    }
    urn(I, ap[0], ap[1] - 0.1, ap[2], 1.0, lit('white', 0.5));
    for (const z of [wz0 + 0.3, wz1 - 0.3]) urn(I, portFront - 0.3, COR + 0.05, z, 0.95, lit('white', 0.5));
  }

  // ---------------------------------------------------------------- the steeple (166.5 ft)
  {
    const W1 = 3.7, y1 = COR + 4.8;   // stage 1: square, a round-headed door on each face
    stage(P, tx, tz, W1, COR, y1, { wall: WALL, trim: TR, pil: 0.6, cd: 0.3, ch: 0.45, open: { w: 1.5, h: 3.0, sill: 0.4, mat: 'darkGlass', frame: TR } });
    // stage 2: the Venetian stage, an arched recess on each face between paired columns, a pediment on each face
    const W2 = 3.35, y2 = y1 + 6.0;
    P.box(WALL, tx - W2 + 0.6, y1, tz - W2 + 0.6, tx + W2 - 0.6, y2, tz + W2 - 0.6);
    P.box(TR, tx - W2 - 0.25, y2 - 0.5, tz - W2 - 0.25, tx + W2 + 0.25, y2, tz + W2 + 0.25);
    P.box(TR, tx - W2, y1, tz - W2, tx + W2, y1 + 0.5, tz + W2);
    const cm = lit('white', 0.55);
    for (const f of ['x+', 'x-', 'z+', 'z-'] as const) {
      const n = f[0] === 'x' ? [f === 'x+' ? 1 : -1, 0] : [0, f === 'z+' ? 1 : -1];
      const ux = n[1] !== 0 ? 1 : 0, uz = n[0] !== 0 ? 1 : 0;   // along the face
      const fx = tx + n[0] * (W2 - 0.6), fz = tz + n[1] * (W2 - 0.6);
      lancet(P, 'darkGlass', f, f[0] === 'x' ? fx : fz, f[0] === 'x' ? tz : tx, y1 + 0.9, 1.6, 3.6, { point: 1, frame: TR, fw: 0.22 });
      for (const s of [-1, 1]) for (const d of [1.4, 2.4]) {
        column(I, fx + n[0] * 0.45 + ux * s * d, y1 + 0.5, fz + n[1] * 0.45 + uz * s * d, y2 - 0.5 - y1 - 0.5, 0.26,
          { order: 'ionic', turn: Math.atan2(n[0], n[1]), shaft: cm });
      }
      gable(P, TR, f, f[0] === 'x' ? tx + n[0] * W2 : tz + n[1] * W2, (f[0] === 'x' ? tz : tx) - W2, (f[0] === 'x' ? tz : tx) + W2, y2, y2 + 1.25, 0.5, { cop: TR, copW: 0.7, copH: 0.25 });
    }
    P.box(WALL, tx - W2 + 0.3, y2, tz - W2 + 0.3, tx + W2 - 0.3, y2 + 1.0, tz + W2 - 0.3);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) urn(I, tx + sx * (W2 - 0.1), y2, tz + sz * (W2 - 0.1), 0.9, cm);
    // stage 3: octagonal, with clocks on the four main faces
    const R3 = 3.05, y3a = y2 + 1.0, y3 = y3a + 5.4;
    stageOct(P, tx, tz, R3, y3a, y3, { wall: WALL, trim: TR, open: { w: 0.9, h: 2.0, sill: 2.95, mat: 'darkGlass', every: 2 } });
    const ap3 = R3 * Math.cos(Math.PI / 8);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      clock(P, tx + Math.sin(a) * (ap3 + 0.02), y3a + 1.6, tz + Math.cos(a) * (ap3 + 0.02), a, 0.95);
    }
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      P.box(TR, tx + Math.sin(a) * R3 - 0.22, y3a, tz + Math.cos(a) * R3 - 0.22, tx + Math.sin(a) * R3 + 0.22, y3 - 0.3, tz + Math.cos(a) * R3 + 0.22);
    }
    // stage 4: a smaller octagon with tall arched openings and columns at its corners
    const R4 = 2.3, y4 = y3 + 4.6;
    stageOct(P, tx, tz, R4, y3, y4, { wall: WALL, trim: TR, open: { w: 0.7, h: 2.7, sill: 0.9, mat: 'darkGlass' }, cols: { I, r: 0.17, mat: cm, order: 'ionic' } });
    P.add(TR, oct8(R4 + 0.2, y4, y4 + 0.5, tx, tz));
    // the spire, banded, with the ball, rod and vane at 50.75 m
    const yS = y4 + 0.5, top = 50.0;
    P.add(TR, flat(new THREE.ConeGeometry(R4 * 0.72, top - yS, 8, 1, true, Math.PI / 8).translate(tx, (yS + top) / 2, tz)));
    for (const yb of [yS + 3.2, yS + 7.6]) {
      const t = (yb - yS) / (top - yS), rr = R4 * 0.72 * (1 - t);
      P.add(TR, oct8(rr + 0.08, yb, yb + 0.25, tx, tz, true, rr + 0.04));
    }
    P.add('gold', new THREE.SphereGeometry(0.22, 8, 6).translate(tx, top + 0.1, tz));
    P.add('gold', new THREE.CylinderGeometry(0.04, 0.04, 0.7, 4).translate(tx, top + 0.45, tz));
    P.add('gold', new THREE.BoxGeometry(0.04, 0.16, 0.55).translate(tx, top + 0.62, tz));
  }

  // night: a few lamps along the portico steps
  for (const z of [wz0 + 1.0, wz1 - 1.0]) {
    P.add('darkSteel', new THREE.CylinderGeometry(0.06, 0.08, 3.6, 6).translate(xMax + 3.4, 1.8, z));
    P.box('lamp', xMax + 3.2, 3.6, z - 0.2, xMax + 3.6, 4.0, z + 0.2);
  }

  const meshes = P.build(group);
  I.build(group);
  for (const [name, k] of [[WALL, 0.45], [TR, 0.5]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  return {
    group,
    notes: 'The outline w27768993 gives the circular body (centre and radius fitted to its arc), the west and east compartments '
      + 'and the north and south porches; the portico of 12 Ionic columns, the pediment and the 166.5 ft (50.75 m) steeple face '
      + 'west. Other heights (body 12.6 m to the cornice, dome top 17.8 m) and the stage details are illustrated from photographs.',
  };
}
