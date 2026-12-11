// Rajaji Hall, the old Banqueting Hall of Government House, in the Omandurar Government Estate on Anna Salai. Built in
// 1800 to 1802 to the designs of John Goldingham (astronomer and the Government's architect) for Lord Clive's
// government, to mark the victories over Tipu Sultan; opened with a ball on 7 October 1802; renamed Rajaji Hall by a
// Government Order in 1948. A Greek temple on a high basement of arched cellars: the hall (about 120 by 65 ft and 40 ft
// high) sits on the upper level behind a colonnade and under a pediment at each end; the arcaded verandah round it was
// added in the later nineteenth century (1875, the Prince of Wales's visit, and 1895). A grand flight of steps climbs to
// the arcade on the north-north-east end, under the pediment with the state emblem. Pink with white dressings since at
// least 2011. Restoration by the PWD's Building Centre and Conservation Division began on 22 June 2023 (Rs 17 crore:
// lime plaster, roof and Madras terrace work, floors), due December 2024 and still in progress in August 2025; its
// state in November 2026 and the final colour are not confirmed, so the hall is shown restored, in its pink and white.
//
// MAPPED (OSM, read from the record at build time): the hall w1137590796, whose 52 by 34.5 m rectangle is the arcade's
// outer face, and the small block on its north-west side (the step in the ring), built as a plain annex; the Google
// footprint o83b09d68 (22 by 11 m) at the north-north-east end is the grand stair, whose width and depth are taken from
// it (centred on the end, as the satellite view shows), and the Google footprint o116372a2 (7.4 m in 2.5D) is the
// pedestal with the globe at the stair's north-west side, which the model's pedestal matches.
// MEASURED: Google 2.5D 17.1 m (the roof terrace).
// ILLUSTRATED (photos 2011, 2013 and November 2023, the 1905 photograph, satellite view): seven arches on each end and
// eleven on each side, with white archivolts, keystones and imposts and balustrades between the piers; the terrace
// balustrade; the upper colonnade (eight Tuscan columns on the ends, fourteen on the sides) before the pink upper walls
// and their windows; the entablature with its frieze of white roundels; the pediments with the state emblem on the
// front one; the stair's pink side walls and white globes; heights (basement 4.4 m, arcade cornice 10.6 m, upper
// entablature 18 m, pediment apex about 21.8 m), which are estimates fitted to the photographs and the 2.5D height.
// GUESSED: the column count on the long sides; the annex's form; that the restoration kept the pink.
// Sources: Wikipedia "Rajaji Hall"; sriramv.com 23 Jun 2023; Madras Musings vol. 33 no. 5 (June 2023); DT Next 27 Nov
// 2023 (photo of the works); The Local Brief 28 Nov 2023; Chennai Online 17 Feb 2024; Flickr photos (Dec 2011 and
// 2013); "The Banqueting Hall, Government House" (c. 1905, Wikimedia Commons).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, Colonial, archRing, colKeys, column, lathe8, pediment, pierced, ringEdges, at } from './_colonial';
import { face } from './_stores';
import { balRun } from './_classical';
import { clip } from './_modern';

const STAIR = 'o83b09d68';
const PINK: MKey = 'pinkWash', WHITE: MKey = 'white';
const YB = 4.4, YI = 7.7, YT = 10.6, YC = 16.0, YE = 18.0;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Colonial(kit, lm, 1802, 0.3);
  const M = C.M, G = M.G;
  const ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Rajaji Hall: no footprint mapped.' };

  // ---------------------------------------------------------------- the rectangle of the arcade (the ring's main body)
  const front = C.dir(33);                      // the stair end faces north-north-east
  const eF = face(ring, front), eB = face(ring, [-front[0], -front[1]]);
  const side = C.dir(304);
  const eL = face(ring, side), eR = face(ring, [-side[0], -side[1]]);
  // the model frame's x runs along the hall here: the ends are the edges facing +-x
  const xF = (eF.a[0] + eF.b[0]) / 2, xB = (eB.a[0] + eB.b[0]) / 2;
  const zL = (eL.a[1] + eL.b[1]) / 2, zR = (eR.a[1] + eR.b[1]) / 2;
  const X0 = Math.min(xF, xB), X1 = Math.max(xF, xB), Z0 = Math.min(zL, zR), Z1 = Math.max(zL, zR);
  const fx = Math.sign(xF - xB) || -1;          // -1: the front is at X0
  const sz = Math.sign(zL - zR) || 1;           // the side with the annex
  const rect: V2[] = [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]];
  const E = ringEdges(rect);
  const isEnd = (e: Edge) => Math.abs(e.n[0]) > 0.9;
  const frontEdge = E.find((e) => e.n[0] * fx > 0.9)!;

  // the grand stair: width and depth from the satellite footprint, centred on the front
  const sf = kit.feature(lm, STAIR);
  let stW = 22.2, stD = 11.0;
  if (sf?.ring && sf.ring.length >= 3) {
    const xs = sf.ring.map((p) => p[0]), zs = sf.ring.map((p) => p[1]);
    stD = Math.max(8, Math.min(13, Math.max(...xs) - Math.min(...xs)));
    stW = Math.max(16, Math.min(26, Math.max(...zs) - Math.min(...zs)));
  }
  const zc = (Z0 + Z1) / 2;
  const stair0 = zc - stW / 2, stair1 = zc + stW / 2;

  // ---------------------------------------------------------------- basement storey (arched cellars behind small vents)
  for (const e of E) {
    M.wallQuad(PINK, e, 0, e.len, -1.5, YB, 0);
    M.wallBox('stone', e, 0, e.len, -1.5, 0.5, 0.2, 0);
    M.wallBox(WHITE, e, 0, e.len, YB - 0.35, YB + 0.05, 0.28, 0);
    const n = isEnd(e) ? 7 : 11, bay = e.len / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * bay;
      const p = at(e, u, 0);
      if (e === frontEdge && p[1] > stair0 - 1 && p[1] < stair1 + 1) continue;
      M.wallQuad('darkGranite', e, u - 0.5, u + 0.5, 1.4, 2.6, 0.04);
      M.wallBox(WHITE, e, u - 0.62, u + 0.62, 1.28, 1.4, 0.14, 0);
    }
  }

  // ---------------------------------------------------------------- the arcade: piers and arches round the verandah
  const aw = (e: Edge) => (isEnd(e) ? 3.7 : 3.45);
  const crown = (e: Edge) => YI + aw(e) / 2;
  for (const e of E) {
    const n = isEnd(e) ? 7 : 11, bay = e.len / n;
    const inner = isEnd(e) ? 0.8 : 0;            // the end plates sit between the side plates at the corners
    const holes = [];
    for (let i = 0; i < n; i++) holes.push({ u: (i + 0.5) * bay, y: YB, w: aw(e), h: crown(e) - YB, point: 1 });
    pierced(M, `${PINK}${e === frontEdge ? '@0.3' : ''}` as MKey, e, inner, e.len - inner, YB, YT - 0.7, 0.8, holes, 0);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * bay;
      archRing(M, WHITE, e, u, YB, aw(e), crown(e) - YB, 0.32, 0.0, 0.1);
      const kp = at(e, u, 0.08);
      G.box(WHITE, kp[0], crown(e) + 0.22, kp[1], 0.5, 0.62, 0.2, Math.atan2(-e.t[1], e.t[0]));
      // impost bands on the piers either side, and a balustrade across the opening unless the stair comes up here
      for (const sd of [-1, 1]) M.wallBox(WHITE, e, u + sd * (aw(e) / 2) - 0.32 + (sd > 0 ? 0.32 : 0), u + sd * (aw(e) / 2) + (sd > 0 ? 0.32 : 0), YI - 0.25, YI, 0.12, 0);
      const p = at(e, u, 0);
      const onStair = e === frontEdge && p[1] > stair0 + 0.5 && p[1] < stair1 - 0.5;
      if (!onStair) balRun(C.P, at(e, u - aw(e) / 2, -0.4), at(e, u + aw(e) / 2, -0.4), YB, 1.0, { mat: 'white', slot: 'darkGranite', t: 0.22, pitch: 0.34 });
    }
    // the cornice and the terrace balustrade over the arcade (pink pedestals over the piers)
    M.wallBox(WHITE, e, -0.3, e.len + 0.3, YT - 0.7, YT - 0.45, 0.25, 0);
    M.wallBox(e === frontEdge ? 'pinkWash@0.3' : PINK, e, 0, e.len, YT - 0.45, YT - 0.2, 0.05, 0);
    M.wallBox(WHITE, e, -0.4, e.len + 0.4, YT - 0.2, YT, 0.4, 0);
    balRun(C.P, at(e, 0.3, -0.25), at(e, e.len - 0.3, -0.25), YT, 1.05, { mat: 'white', slot: 'darkGranite', cop: 'white', t: 0.26, pitch: 0.36 });
    for (let i = 0; i <= n; i++) {
      const p = at(e, Math.min(e.len - 0.4, Math.max(0.4, i * bay)), -0.25);
      G.box(PINK, p[0], YT + 0.55, p[1], 0.62, 1.1, 0.62);
      G.box(WHITE, p[0], YT + 1.15, p[1], 0.74, 0.12, 0.74);
    }
  }
  // the verandah behind the arcade: the inner wall with its doors, the floor and the ceiling
  {
    const vd = 3.6;
    const inn: V2[] = [[X0 + vd, Z0 + vd], [X1 - vd, Z0 + vd], [X1 - vd, Z1 - vd], [X0 + vd, Z1 - vd]];
    for (const e of ringEdges(inn)) {
      M.wallQuad(WHITE, e, 0, e.len, YB, YT - 0.7, 0);
      const n = Math.max(2, Math.round(e.len / 4.8));
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * e.len) / n;
        M.wallQuad('bronze', e, u - 0.75, u + 0.75, YB, YB + 3.4, 0.03);
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = rect[i], b = rect[(i + 1) % 4], c = inn[(i + 1) % 4], d = inn[i];
      G.quad('stone', [a[0], YB + 0.02, a[1]], [b[0], YB + 0.02, b[1]], [c[0], YB + 0.02, c[1]], [d[0], YB + 0.02, d[1]], [0, 1, 0]);
      G.quad(WHITE, [a[0], YT - 0.7, a[1]], [b[0], YT - 0.7, b[1]], [c[0], YT - 0.7, c[1]], [d[0], YT - 0.7, d[1]], [0, -1, 0]);
    }
  }

  // ---------------------------------------------------------------- the upper temple: colonnade, walls, entablature
  const ins = 5.0;
  const UB: V2[] = [[X0 + ins, Z0 + ins], [X1 - ins, Z0 + ins], [X1 - ins, Z1 - ins], [X0 + ins, Z1 - ins]];
  const UW: V2[] = [[X0 + ins + 2.2, Z0 + ins + 2.2], [X1 - ins - 2.2, Z0 + ins + 2.2], [X1 - ins - 2.2, Z1 - ins - 2.2], [X0 + ins + 2.2, Z1 - ins - 2.2]];
  // terrace surface from the balustrade back to the upper wall (red Madras-terrace tiles)
  for (let i = 0; i < 4; i++) {
    const a = rect[i], b = rect[(i + 1) % 4], c = UW[(i + 1) % 4], d = UW[i];
    G.quad('terracotta', [a[0], YT + 0.01, a[1]], [b[0], YT + 0.01, b[1]], [c[0], YT + 0.01, c[1]], [d[0], YT + 0.01, d[1]], [0, 1, 0]);
  }
  const ck = colKeys(M, WHITE, WHITE, 10);
  const ckF = colKeys(M, 'white@0.3', 'white@0.3', 10);
  for (const e of ringEdges(UB)) {
    const end = isEnd(e);
    const n = end ? 8 : 14;
    const lit = e.n[0] * fx > 0.9;
    for (let i = 0; i < n - 1; i++) {                // the last one is the next side's first
      const p = at(e, 0.6 + (i * (e.len - 1.2)) / (n - 1), -0.6);
      column(M, lit ? ckF : ck, p[0], YT, p[1], YC - YT, 0.36);
    }
  }
  for (const e of ringEdges(UW)) {
    const lit = e.n[0] * fx > 0.9;
    M.wallQuad(lit ? 'pinkWash@0.3' : PINK, e, 0, e.len, YT, YC, 0);
    const n = Math.max(2, Math.round(e.len / 3.3) - 1);
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * e.len) / n;
      M.wallQuad('darkGlass', e, u - 0.7, u + 0.7, YT + 1.2, YT + 3.8, 0.05);
      M.wallBox(WHITE, e, u - 0.86, u + 0.86, YT + 3.8, YT + 4.05, 0.12, 0);
      M.wallBox(WHITE, e, u - 0.86, u - 0.7, YT + 1.1, YT + 3.8, 0.1, 0);
      M.wallBox(WHITE, e, u + 0.7, u + 0.86, YT + 1.1, YT + 3.8, 0.1, 0);
      M.wallBox(WHITE, e, u - 0.9, u + 0.9, YT + 1.0, YT + 1.15, 0.16, 0);
    }
  }
  // the loggia ceiling between the colonnade and the wall
  for (let i = 0; i < 4; i++) {
    const a = UB[i], b = UB[(i + 1) % 4], c = UW[(i + 1) % 4], d = UW[i];
    G.quad(WHITE, [a[0], YC, a[1]], [b[0], YC, b[1]], [c[0], YC, c[1]], [d[0], YC, d[1]], [0, -1, 0]);
  }
  // entablature: architrave, frieze (pink, white roundels), cornice; a parapet on the long sides; the roof terrace
  const roundel = M.custom('roundel5', WHITE, () => new THREE.CylinderGeometry(0.34, 0.34, 0.12, 8).rotateX(Math.PI / 2).toNonIndexed());
  const roundelF = M.custom('roundel5', 'white@0.3', () => new THREE.CylinderGeometry(0.34, 0.34, 0.12, 8).rotateX(Math.PI / 2).toNonIndexed());
  for (const e of ringEdges(UB)) {
    const lit = e.n[0] * fx > 0.9;
    const pk: MKey = lit ? 'pinkWash@0.3' : PINK, wt: MKey = lit ? 'white@0.3' : WHITE;
    // the ends stop short of the corners, where the sides' boxes turn them
    const c0 = isEnd(e) ? 0.95 : -0.05, c1 = isEnd(e) ? e.len - 0.95 : e.len + 0.05;
    M.wallBox(wt, e, c0, c1, YC, YC + 0.62, 0.95, -0.95);
    M.wallBox(pk, e, c0, c1, YC + 0.62, YC + 1.45, 0.95, -0.95);
    M.wallBox(wt, e, isEnd(e) ? c0 : -0.4, isEnd(e) ? c1 : e.len + 0.4, YC + 1.45, YE, 1.35, -0.95);
    const n = Math.round(e.len / 1.65);
    for (let i = 0; i < n; i++) {
      const p = at(e, ((i + 0.5) * e.len) / n, 0.02);
      if (i % 2 === 0) M.onWall(lit ? roundelF : roundel, p[0], YC + 1.03, p[1], e.n, 1, 1, 1);
      else M.wallBox(wt, e, ((i + 0.5) * e.len) / n - 0.16, ((i + 0.5) * e.len) / n + 0.16, YC + 0.66, YC + 1.42, 0.08, 0);
    }
    if (!isEnd(e)) M.wallBox(pk, e, 0, e.len, YE, YE + 0.65, 0.35, -0.35);
  }
  // the roof: a flat Madras terrace inside the cornice
  {
    const rIn: V2[] = UB.map(([x, z]) => [x + Math.sign((X0 + X1) / 2 - x) * 0.3, z + Math.sign(zc - z) * 0.3]);
    G.cap('roofRed', rIn, YE - 0.05, 1);
  }
  // the pediments over both ends, the state emblem on the front one
  for (const e of ringEdges(UB)) {
    if (!isEnd(e)) continue;
    const lit = e.n[0] * fx > 0.9;
    const w = e.len + 0.6, rise = (e.len / 2) * Math.tan((17 * Math.PI) / 180);
    pediment(M, e, e.len / 2, w, YE, rise, { wall: lit ? 'pinkWash@0.3' : PINK, trim: lit ? 'white@0.3' : WHITE, depth: 1.2, off: 0.0, corn: 0.5 });
    if (lit) {
      // the Tamil Nadu emblem: a dark roundel with the white temple tower in it
      const p = at(e, e.len / 2, 0.08), yE = YE + rise * 0.42;
      const disc = new THREE.CircleGeometry(0.95, 14).rotateY(Math.atan2(e.n[0], e.n[1])).translate(p[0], yE, p[1]);
      G.add('roofBlue', disc);
      disc.dispose();
      const tw = new THREE.Shape();
      tw.moveTo(-0.42, -0.62); tw.lineTo(0.42, -0.62); tw.lineTo(0.28, 0.3); tw.lineTo(0.12, 0.52); tw.lineTo(-0.12, 0.52); tw.lineTo(-0.28, 0.3); tw.closePath();
      const q = at(e, e.len / 2, 0.1);
      const gt = new THREE.ShapeGeometry(tw).rotateY(Math.atan2(e.n[0], e.n[1])).translate(q[0], yE, q[1]);
      G.add('white@0.3', gt);
      gt.dispose();
      const sc = at(e, e.len / 2, 0.06);
      G.box('white', sc[0], yE - 1.1, sc[1], 1.5, 0.2, 0.12, Math.atan2(-e.t[1], e.t[0]));
    }
  }

  // ---------------------------------------------------------------- the grand stair and its side walls with globes
  {
    const e = frontEdge;
    // u along the front edge for a given z
    const uOf = (z: number) => {
      const t = (z - e.a[1]) / (e.b[1] - e.a[1]);
      return t * e.len;
    };
    const ua = uOf(stair0), ub = uOf(stair1);
    const u0 = Math.min(ua, ub), u1 = Math.max(ua, ub);
    const nSteps = 28, rise = YB / nSteps, tread = stD / nSteps;
    // the flight as one extruded step profile across the width
    const prof = new THREE.Shape();
    prof.moveTo(0, -1.5);
    prof.lineTo(stD + 0.4, -1.5);
    prof.lineTo(stD + 0.4, 0);
    for (let i = 0; i < nSteps; i++) {
      const d = stD - i * tread;
      prof.lineTo(d, (i + 1) * rise);
      if (i < nSteps - 1) prof.lineTo(d - tread, (i + 1) * rise);
    }
    prof.lineTo(0, YB);
    prof.closePath();
    const wW = 1.5;
    const g = new THREE.ExtrudeGeometry(prof, { depth: u1 - u0 - 2 * wW, bevelEnabled: false });
    // shape x runs out from the wall (along n), y up, extrusion along the edge
    const X = new THREE.Vector3(e.n[0], 0, e.n[1]), Z = new THREE.Vector3(e.t[0], 0, e.t[1]);
    const Yv = new THREE.Vector3().crossVectors(Z, X);
    const flip = Yv.y < 0;
    const o = at(e, flip ? u1 - wW : u0 + wW, 0);
    const m = new THREE.Matrix4().makeBasis(X, new THREE.Vector3(0, 1, 0), flip ? Z.clone().negate() : Z).setPosition(o[0], 0, o[1]);
    g.applyMatrix4(m);
    G.add('granite', g);
    g.dispose();
    // side walls: sloping pink walls with white copings, a tall pedestal and globe at the top, a lower one at the foot
    for (const u of [u0 + wW / 2, u1 - wW / 2]) {
      const top = at(e, u, 0.9), foot = at(e, u, stD - 0.6);
      const yaw = Math.atan2(-e.n[1], e.n[0]);
      // the sloping wall: its top runs from 1.25 m above the landing down to 1.25 m above the foot, its base buried
      const L = stD - 1.5, sl = Math.atan2(YB, L), H = 7;
      const mid = at(e, u, 0.9 + L / 2), yTop = (YB + 1.25 + 1.25) / 2;
      const wall = new THREE.BoxGeometry(L / Math.cos(sl) + 0.3, H, wW).rotateZ(-sl).rotateY(yaw).translate(mid[0], yTop - H / 2, mid[1]);
      G.add(PINK, wall);
      wall.dispose();
      const cop = new THREE.BoxGeometry(L / Math.cos(sl) + 0.3, 0.16, wW + 0.16).rotateZ(-sl).rotateY(yaw).translate(mid[0], yTop + 0.08, mid[1]);
      G.add(WHITE, cop);
      cop.dispose();
      G.box('pinkWash@0.3', top[0], (YB + 1.6 - 1.5) / 2, top[1], 2.3, YB + 1.6 + 1.5, 2.3);
      G.box('white@0.3', top[0], YB + 1.6 + 0.08, top[1], 2.55, 0.16, 2.55);
      G.box(PINK, foot[0], 0.3, foot[1], 2.0, 3.6, 2.0);
      G.box(WHITE, foot[0], 2.16, foot[1], 2.2, 0.14, 2.2);
      const globe = lathe8([[0.001, 0], [0.32, 0], [0.18, 0.25], [0.42, 0.55], [0.48, 0.85], [0.36, 1.15], [0.001, 1.28]], 8);
      const gt = globe.clone().translate(top[0], YB + 1.68, top[1]);
      G.add('white@0.5', gt);
      gt.dispose();
      globe.dispose();
    }
  }

  // ---------------------------------------------------------------- the annex on the north-west side (the ring's step)
  {
    const zCut = sz > 0 ? Z1 + 0.05 : Z0 - 0.05;
    const ann = clip(ring, 1, zCut, sz > 0);
    if (ann.length >= 3) {
      G.walls(PINK, ann, -1.5, 8.2);
      G.cap('concrete', ann, 8.2, 1);
      for (const e of ringEdges(ann)) {
        if (e.len < 3) continue;
        M.wallBox(WHITE, e, 0, e.len, 7.7, 8.2, 0.2, 0);
        M.wallBox(WHITE, e, 0, e.len, 8.2, 8.9, 0.12, -0.12);
        const n = Math.max(1, Math.round(e.len / 3.4));
        for (let i = 0; i < n; i++) {
          const u = ((i + 0.5) * e.len) / n;
          for (const y of [1.0, 4.6]) M.wallQuad('darkGlass', e, u - 0.6, u + 0.6, y, y + 1.9, 0.04);
        }
      }
    }
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Stands on its OSM rectangle w1137590796 (the arcade face) with the grand stair on the satellite footprint o83b09d68 at '
      + 'the north-north-east end; the arcade, colonnade, pediments, emblem and heights are illustrated from 2011 to 2023 '
      + 'photos and the 1905 photograph, fitted to the 17.1 m 2.5D height. Shown restored and pink with white trim; the PWD '
      + 'restoration begun in June 2023 was still under way in August 2025 and its finish is unconfirmed.',
  };
}
