// Gandhi Mandapam, Guindy (Sardar Patel Road, beside Anna University and the Children's Park).
// Built as the city's memorial to Mahatma Gandhi with money raised by the writer Kalki Krishnamurthy (M. S.
// Subbulakshmi gave concerts across the Presidency for it) and opened by Chief Minister C. Rajagopalachari on
// 27 January 1956. Kalki first proposed a 79 ft column (a foot for each year of Gandhi's life); Rajaji preferred a
// hall for quiet reflection, and the revised design by Vaidyanathan Sthapathi was a granite hall in the South
// Indian temple manner with a gopuram-style entrance. A bust of Gandhi by the sculptor Dhanapal stands in front.
//
// Form, from the photographs and the satellite view: the hall is a half circle about 64 m across under a radially
// folded concrete roof, with a granite-pillared verandah round its curved side; its straight north side is a long
// low pillared front on a gentle curve with the gopuram at its middle (granite storeys under five stucco tiers and a
// barrel-vaulted crown with kalasams) and, at each end, an entrance pavilion of granite piers and carved pillars
// under a white stucco superstructure with corner kutas and a domed sikhara. A raised semicircle over the centre of
// the half circle marks the hall's focus. Grey granite below, white plaster and grey stucco above.
//
// MAPPED (OSM, read from the record at build time): the hall outline w28404794. Its curved south side is fitted with
// a circle at build time (about 32 m radius); the circle's chord is the hall's straight side, and the mapped
// north edge beyond the chord carries the pillared front. The 'Mahatma Gandhi' artwork point n11491422458 places
// the bust on its platform.
// ILLUSTRATED: every height (verandah 5.9 m, folded roof 6.3 to 9 m, gopuram 22 m, pavilions 10 m), the fold and
// pillar counts, the gopuram's tiers and the pavilions' superstructures, the bust's pool and platform.
// Sources: SpiritOfChennai "Gandhi Mandapam, Guindy: 1956 memorial and leaders' complex"; Wikipedia "Gandhi Mandapam
// (Chennai)"; Wikimedia Commons photographs (Long shot of Gandhi Mandapam tower, Gandhi Mandapam Chennai,
// Gandhi mandapam west side view, Gandhi Mandabam temple1); Google satellite view (the folded half-circle roof).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, type V2 } from './_towers';
import { Tris, fitCircle } from './_saracenic';
import { domeProf, lathe } from './_heritage';

const PL = 0.6;                 // plinth / floor height
const VER_H = 5.9;              // verandah eaves
const ROOF_OUT = [7.25, 6.15];  // ridge, valley heights at the eaves of the folded roof
const ROOF_IN = [9.2, 8.2];     // ridge, valley heights at the inner semicircle
const R_IN = 9.5;               // the raised semicircle over the hall's focus
const FOLDS = 18;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;

  // ------------------------------------------------------------ fit the hall to the mapped outline
  const ring = kit.ringLocal(lm);
  let C: V2 = [-1.26, 8.46], R = 32.2;
  let a0 = (14.5 * Math.PI) / 180, a1 = (-165.5 * Math.PI) / 180; // arc ends (angles about C)
  if (ring.length >= 8) {
    let pts = ring.filter((p) => p[1] < 9);
    for (let pass = 0; pass < 2 && pts.length >= 5; pass++) {
      const f = fitCircle(pts);
      C = f.c; R = f.r;
      pts = pts.filter((p) => Math.abs(Math.hypot(p[0] - C[0], p[1] - C[1]) - R) < 1.6);
    }
    const arc = ring.filter((p) => Math.abs(Math.hypot(p[0] - C[0], p[1] - C[1]) - R) < 2.6).map((p) => Math.atan2(p[1] - C[1], p[0] - C[0]));
    if (arc.length >= 4) { a0 = Math.max(...arc); a1 = Math.min(...arc); }
  }
  // the half circle's axis: the chord runs between the arc ends; the front (north) is across it from the arc
  const mid = (a0 + a1) / 2;               // pointing into the hall (south)
  const front = mid + Math.PI;             // pointing to the gopuram (north)
  const ux: V2 = [Math.cos(front - Math.PI / 2), Math.sin(front - Math.PI / 2)]; // along the chord, towards the a0 end
  const vx: V2 = [Math.cos(front), Math.sin(front)];
  const toL = (p: V2): V2 => [(p[0] - C[0]) * ux[0] + (p[1] - C[1]) * ux[1], (p[0] - C[0]) * vx[0] + (p[1] - C[1]) * vx[1]];
  const span = (a0 - a1) / 2;              // half the fan angle (about 90 degrees)
  // mapped north edge beyond the chord, in local (u along the chord, v towards the front)
  const north = ring.map(toL).filter((p) => p[1] > 0.4 && Math.abs(p[0]) < R + 1).sort((p, q) => p[0] - q[0]);
  const vNorth = (u: number) => {
    const pts: V2[] = [[-R * Math.sin(span), 0], ...north, [R * Math.sin(span), 0]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ua, va] = pts[i], [ub, vb] = pts[i + 1];
      if (u >= ua && u <= ub && ub > ua) return va + ((u - ua) / (ub - ua)) * (vb - va);
    }
    return 0;
  };

  // everything of the hall is built in the local frame and turned into place
  const P = new Parts(kit);
  const T = new Tris();
  const W: MatName = 'white', GR: MatName = 'granite', DG: MatName = 'darkGranite', ST: MatName = 'stone', CO: MatName = 'concrete';
  const box = (m: MatName, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => P.box(m, x0, y0, z0, x1, y1, z1);
  // local frame: x runs along the chord towards the a0 end, z towards the front. A point of the half circle sits at
  // local angle phi (0 at the +x end, -PI/2 in the middle of the hall, -PI at the far end).
  const at = (r: number, phi: number): V2 => [r * Math.cos(phi), r * Math.sin(phi)];
  const ang = (i: number, n: number) => span - Math.PI / 2 - (i / n) * 2 * span;
  const nrm = (phi: number): [number, number, number] => [Math.cos(phi), 0, Math.sin(phi)];
  const faceY = (phi: number) => Math.atan2(Math.cos(phi), Math.sin(phi));
  /** half cylinder (barrel vault), curved side up, its axis along local x (or z) */
  const barrel = (r: number, len: number, seg: number, alongX: boolean) => {
    const g = new THREE.CylinderGeometry(r, r, len, seg, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
    return flat(alongX ? g.rotateY(Math.PI / 2) : g);
  };

  // ------------------------------------------------------------ plinth under the hall and the front
  {
    const n = 36, sh = new THREE.Shape();
    for (let i = 0; i <= n; i++) {
      const [x, z] = at(R + 1.2, ang(i, n));
      if (i === 0) sh.moveTo(x, -z); else sh.lineTo(x, -z);
    }
    const uE = R * Math.sin(span) + 1.2;
    for (let u = uE; u >= -uE - 0.01; u -= 4) sh.lineTo(Math.max(-uE, u), Math.max(0, vNorth(Math.max(-uE + 1.2, Math.min(uE - 1.2, u)))) + 1.0);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: PL + 1.5, bevelEnabled: false, curveSegments: 1 });
    g.rotateX(-Math.PI / 2).translate(0, -1.5, 0);
    P.add(GR, g);
  }

  // ------------------------------------------------------------ the half-circle hall: verandah, wall, folded roof
  const NP = 30;                     // verandah pillars
  const rWall = R - 2.4, rCol = R - 0.15, rOut = R + 0.7;
  for (let k = 0; k < NP; k++) {
    const t = ang(k + 0.5, NP), [x, z] = at(rCol, t), ry2 = faceY(t);
    P.add(GR, new THREE.BoxGeometry(0.55, VER_H - PL - 0.55, 0.55).rotateY(ry2).translate(x, (PL + VER_H - 0.55) / 2, z));
    P.add(DG, new THREE.BoxGeometry(0.85, 0.5, 0.85).rotateY(ry2).translate(x, VER_H - 0.3, z));   // capital (potika)
    P.add(DG, new THREE.BoxGeometry(0.75, 0.3, 0.75).rotateY(ry2).translate(x, PL + 0.15, z));     // base
  }
  // the hall's curved wall: granite below, white above, with a window or door between each pair of pillars
  for (let k = 0; k < NP; k++) {
    const t0 = ang(k, NP), t1 = ang(k + 1, NP), [x0, z0] = at(rWall, t0), [x1, z1] = at(rWall, t1);
    const n = nrm((t0 + t1) / 2);
    T.quad(GR, [x0, PL, z0], [x1, PL, z1], [x1, 3.3, z1], [x0, 3.3, z0], n);
    T.quad(W, [x0, 3.3, z0], [x1, 3.3, z1], [x1, VER_H, z1], [x0, VER_H, z0], n);
    const tm = (t0 + t1) / 2, [xm, zm] = at(rWall + 0.06, tm), door = k % 5 === 2;
    const g = new THREE.PlaneGeometry(door ? 1.6 : 1.2, door ? 3.0 : 1.7).rotateY(Math.atan2(n[0], n[2])).translate(xm, door ? PL + 1.5 : 1.9, zm);
    P.add(door ? 'brick' : 'darkGlass', g);
    // a pierced lattice panel high in each bay
    P.add('darkGlass', new THREE.PlaneGeometry(1.5, 0.9).rotateY(Math.atan2(n[0], n[2])).translate(xm, 4.6, zm));
  }
  // verandah floor and ceiling band
  // folded plate roof: radial ridges and valleys from the inner semicircle out over the verandah
  const ry = (i: number, out: boolean) => (out ? ROOF_OUT : ROOF_IN)[i % 2];
  for (let i = 0; i < FOLDS; i++) {
    const t0 = ang(i, FOLDS), t1 = ang(i + 1, FOLDS);
    const [ax, az] = at(R_IN, t0), [bx, bz] = at(R_IN, t1), [cx, cz] = at(rOut, t1), [dx, dz] = at(rOut, t0);
    T.quad(CO, [ax, ry(i, false), az], [bx, ry(i + 1, false), bz], [cx, ry(i + 1, true), cz], [dx, ry(i, true), dz], [0, 1, 0], true);
    // the white fascia under the eaves, following the folds, with a line of lamps
    T.quad(W, [dx, VER_H, dz], [cx, VER_H, cz], [cx, ry(i + 1, true), cz], [dx, ry(i, true), dz], nrm((t0 + t1) / 2), true);
    const [lx0, lz0] = at(rOut + 0.05, t0), [lx1, lz1] = at(rOut + 0.05, t1);
    T.quad('lamp', [lx0, VER_H + 0.05, lz0], [lx1, VER_H + 0.05, lz1], [lx1, VER_H + 0.32, lz1], [lx0, VER_H + 0.32, lz0], nrm((t0 + t1) / 2));
  }
  // the verandah ceiling (under the folded plates) seen from outside
  for (let i = 0; i < FOLDS; i++) {
    const t0 = ang(i, FOLDS), t1 = ang(i + 1, FOLDS);
    const [ax, az] = at(rWall, t0), [bx, bz] = at(rWall, t1), [cx, cz] = at(rOut, t1), [dx, dz] = at(rOut, t0);
    T.quad(W, [ax, VER_H, az], [bx, VER_H, bz], [cx, VER_H, cz], [dx, VER_H, dz], [0, -1, 0]);
  }
  // the raised semicircle at the hall's focus: a drum with clerestory windows and a flat roof
  {
    const n = 12;
    for (let i = 0; i < n; i++) {
      const t0 = ang(i, n), t1 = ang(i + 1, n), [x0, z0] = at(R_IN, t0), [x1, z1] = at(R_IN, t1);
      const nn = nrm((t0 + t1) / 2);
      T.quad(W, [x0, 8.0, z0], [x1, 8.0, z1], [x1, 10.2, z1], [x0, 10.2, z0], nn);
      const tm = (t0 + t1) / 2, [xm, zm] = at(R_IN + 0.05, tm);
      P.add('darkGlass', new THREE.PlaneGeometry(1.4, 0.8).rotateY(Math.atan2(nn[0], nn[2])).translate(xm, 9.4, zm));
    }
    const sh = new THREE.Shape();
    for (let i = 0; i <= n; i++) { const [x, z] = at(R_IN + 0.15, ang(i, n)); if (i === 0) sh.moveTo(x, -z); else sh.lineTo(x, -z); }
    sh.closePath();
    const g = new THREE.ShapeGeometry(sh, 1).rotateX(-Math.PI / 2).translate(0, 10.2, 0);
    P.add(ST, g);
    const cop = new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false, curveSegments: 1 });
    cop.rotateX(-Math.PI / 2).translate(0, 10.2, 0);
    P.add(W, cop);
  }
  // the straight (north) wall of the half circle, rising to the focus drum in the middle
  {
    const uE = rOut * Math.sin(span);
    box(W, -uE, PL, -0.35, uE, VER_H + 0.4, 0.35);
    box(W, -R_IN - 0.15, VER_H, -0.3, R_IN + 0.15, 10.45, 0.3);
    for (let u = -R_IN + 2; u <= R_IN - 2 + 0.01; u += 3.4) P.add('darkGlass', new THREE.PlaneGeometry(1.6, 1.0).translate(u, 8.4, 0.36));
  }

  // ------------------------------------------------------------ the pillared front along the mapped north edge
  {
    const uE = R * Math.sin(span) - 3.0, n = Math.max(8, Math.round((2 * uE) / 3.1));
    const edge: V2[] = [];
    for (let i = 0; i <= n; i++) { const u = -uE + (i / n) * 2 * uE; edge.push([u, Math.max(1.2, vNorth(u) - 0.4)]); }
    // flat roof slab from the chord to the front edge, its fascia and a lamp line
    // (shapes are drawn as (x, -z) so that rotateX(-90 degrees) lays them flat at the right place)
    const sh = new THREE.Shape([new THREE.Vector2(uE + 1, 0), ...edge.slice().reverse().map(([u, v]) => new THREE.Vector2(u, -(v + 0.5))), new THREE.Vector2(-uE - 1, 0)]);
    const slab = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false, curveSegments: 1 });
    slab.rotateX(-Math.PI / 2).translate(0, VER_H - 0.1, 0);
    P.add(W, slab);
    for (let i = 0; i < n; i++) {
      const [ua, va] = edge[i], [ub, vb] = edge[i + 1];
      T.quad('lamp', [ua, VER_H + 0.02, va + 0.56], [ub, VER_H + 0.02, vb + 0.56], [ub, VER_H + 0.3, vb + 0.56], [ua, VER_H + 0.3, va + 0.56], [0, 0, 1]);
      // pillars on the front edge (granite, with corbel capitals)
      if (Math.abs(ua) > 5.6) {
        P.add(GR, new THREE.BoxGeometry(0.5, VER_H - PL - 0.5, 0.5).translate(ua, (PL + VER_H - 0.5) / 2, va));
        P.add(DG, new THREE.BoxGeometry(0.8, 0.45, 0.8).translate(ua, VER_H - 0.33, va));
      }
    }
    // a back wall behind the verandah (granite below, white above) with doors and windows, set behind the pillars
    for (let i = 0; i < n; i++) {
      const [ua, va] = edge[i], [ub, vb] = edge[i + 1], d = 2.4;
      if (Math.abs((ua + ub) / 2) < 5.2) continue;
      T.quad(GR, [ua, PL, va - d], [ub, PL, vb - d], [ub, 3.3, vb - d], [ua, 3.3, va - d], [0, 0, 1]);
      T.quad(W, [ua, 3.3, va - d], [ub, 3.3, vb - d], [ub, VER_H - 0.1, vb - d], [ua, VER_H - 0.1, va - d], [0, 0, 1]);
      P.add(i % 3 === 1 ? 'brick' : 'darkGlass', new THREE.PlaneGeometry(1.3, i % 3 === 1 ? 2.8 : 1.6).translate((ua + ub) / 2, i % 3 === 1 ? PL + 1.4 : 1.9, (va + vb) / 2 - d + 0.05));
    }
  }

  // ------------------------------------------------------------ the gopuram at the middle of the front
  {
    const vf = vNorth(0) + 2.2;          // front face of the gopuram base
    const D0 = 6.4, W0 = 10.0, zc = vf - D0 / 2;
    // granite base storeys with pilasters, a doorway and a cornice
    box(GR, -W0 / 2, PL, zc - D0 / 2, W0 / 2, 7.2, zc + D0 / 2);
    box(DG, -W0 / 2 - 0.15, PL, zc - D0 / 2 - 0.15, W0 / 2 + 0.15, PL + 0.6, zc + D0 / 2 + 0.15);
    box(DG, -W0 / 2 - 0.35, 6.75, zc - D0 / 2 - 0.35, W0 / 2 + 0.35, 7.2, zc + D0 / 2 + 0.35);
    for (const s of [-1, 1]) for (const u of [1.9, 3.7]) box(DG, s * u - 0.3, PL + 0.6, zc + D0 / 2, s * u + 0.3, 6.75, zc + D0 / 2 + 0.12);
    box('brick', -1.25, PL, zc + D0 / 2 + 0.01, 1.25, 5.0, zc + D0 / 2 + 0.06);
    box(DG, -1.6, 5.0, zc + D0 / 2, 1.6, 5.4, zc + D0 / 2 + 0.15);
    box('brick', -1.25, PL, zc - D0 / 2 - 0.06, 1.25, 5.0, zc - D0 / 2 - 0.01);
    // five tapering stucco tiers, each with a cornice and a parapet of kutas (corners) and salas (middles)
    let y = 7.2, w = W0 - 0.6, d = D0 - 0.6;
    const tiers = 5, th = 2.35;
    for (let k = 0; k < tiers; k++) {
      box(ST, -w / 2, y, zc - d / 2, w / 2, y + th - 0.45, zc + d / 2);
      for (const s of [-1, 1]) {
        box('darkGlass', s * w * 0.22 - 0.35, y + 0.35, zc + d / 2 + 0.01, s * w * 0.22 + 0.35, y + th - 0.9, zc + d / 2 + 0.03); // niches
        box('darkGlass', s * w * 0.22 - 0.35, y + 0.35, zc - d / 2 - 0.03, s * w * 0.22 + 0.35, y + th - 0.9, zc - d / 2 - 0.01);
      }
      box('darkGlass', -0.45, y + 0.3, zc + d / 2 + 0.01, 0.45, y + th - 0.8, zc + d / 2 + 0.03);
      box(W, -w / 2 - 0.25, y + th - 0.45, zc - d / 2 - 0.25, w / 2 + 0.25, y + th - 0.2, zc + d / 2 + 0.25); // cornice
      const yp = y + th - 0.2;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        box(ST, sx * (w / 2 - 0.3) - 0.3, yp, zc + sz * (d / 2 - 0.3) - 0.3, sx * (w / 2 - 0.3) + 0.3, yp + 0.4, zc + sz * (d / 2 - 0.3) + 0.3);
        P.add(W, flat(new THREE.ConeGeometry(0.42, 0.45, 4, 1).rotateY(Math.PI / 4)).translate(sx * (w / 2 - 0.3), yp + 0.62, zc + sz * (d / 2 - 0.3)));
      }
      for (const sz of [-1, 1]) {
        box(ST, -w * 0.18, yp, zc + sz * (d / 2 - 0.3) - 0.28, w * 0.18, yp + 0.4, zc + sz * (d / 2 - 0.3) + 0.28);
        P.add(W, barrel(0.3, w * 0.36, 6, true).translate(0, yp + 0.4, zc + sz * (d / 2 - 0.3)));
      }
      y += th; w -= 0.95; d -= 0.55;
    }
    // the barrel-vaulted crown (sala) with its gable ends and a row of kalasams
    const cw = w + 0.4, cr = Math.min(1.35, d / 2);
    box(ST, -cw / 2, y, zc - cr, cw / 2, y + 0.6, zc + cr);
    P.add(ST, barrel(cr, cw, 10, true).translate(0, y + 0.6, zc));
    for (const s of [-1, 1]) {
      // the horseshoe-shaped gable faces (kirtimukha) at both ends
      const ring = new THREE.RingGeometry(cr * 0.55, cr + 0.25, 10, 1, 0, Math.PI).rotateY(s * Math.PI / 2);
      P.add(W, ring.translate(s * (cw / 2 + 0.02), y + 0.6, zc));
    }
    const nK = 7;
    for (let i = 0; i < nK; i++) {
      const u = -cw / 2 + 0.45 + (i / (nK - 1)) * (cw - 0.9);
      P.add('gold', lathe([[0.001, 0], [0.24, 0.05], [0.3, 0.25], [0.18, 0.45], [0.08, 0.6], [0.12, 0.72], [0.02, 1.05]], 6)
        .translate(u, y + 0.6 + cr - 0.05, zc));
    }
  }

  // ------------------------------------------------------------ the two corner entrance pavilions
  for (const s of [-1, 1]) {
    const cu = s * (R * Math.sin(span) - 2.2), cv = 3.6, hw = 2.8;
    // four granite ashlar piers, two carved pillars in each opening, the roof slab with its eave
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {
      box(GR, cu + su * hw - 0.65, PL, cv + sv * hw - 0.65, cu + su * hw + 0.65, 5.1, cv + sv * hw + 0.65);
    }
    for (const sv of [-1, 1]) {
      const u = cu + s * hw;
      box(GR, u - 0.22, PL, cv + sv * 0.95 - 0.22, u + 0.22, 4.8, cv + sv * 0.95 + 0.22);
      box(DG, u - 0.4, 4.6, cv + sv * 0.95 - 0.4, u + 0.4, 5.1, cv + sv * 0.95 + 0.4);
    }
    box(DG, cu - hw - 0.95, 5.1, cv - hw - 0.95, cu + hw + 0.95, 5.45, cv + hw + 0.95);
    // the curved eave (kapotam): a sloping lip all round
    for (const [a, b, c2, dd] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]] as [number, number, number, number][]) {
      const e = hw + 1.25, i2 = hw + 0.95;
      T.quad(ST, [cu + a * i2, 5.45, cv + b * i2], [cu + c2 * i2, 5.45, cv + dd * i2], [cu + c2 * e, 5.0, cv + dd * e], [cu + a * e, 5.0, cv + b * e], [0, 1, 0], true);
    }
    // white stucco superstructure: a tier with corner kutas and side salas, the neck and the domed sikhara
    const t = hw + 0.1;
    box(W, cu - t, 5.45, cv - t, cu + t, 6.9, cv + t);
    box(W, cu - t - 0.2, 6.9, cv - t - 0.2, cu + t + 0.2, 7.15, cv + t + 0.2);
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {
      const kx = cu + su * (t - 0.45), kz = cv + sv * (t - 0.45);
      box(W, kx - 0.45, 7.15, kz - 0.45, kx + 0.45, 7.75, kz + 0.45);
      P.add(W, lathe(domeProf(0.55, 0.65, 'bulb', 4), 4, Math.PI / 4).translate(kx, 7.75, kz));
    }
    for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const kx = cu + du * (t - 0.45), kz = cv + dv * (t - 0.45), along = du === 0;
      box(W, kx - (along ? 0.8 : 0.4), 7.15, kz - (along ? 0.4 : 0.8), kx + (along ? 0.8 : 0.4), 7.65, kz + (along ? 0.4 : 0.8));
      P.add(W, barrel(0.4, 1.6, 6, along).translate(kx, 7.65, kz));
    }
    P.add(W, lathe([[1.55, 0], [1.55, 0.9], [1.75, 1.0], [1.9, 1.3], [1.8, 1.9], [1.35, 2.5], [0.6, 2.95], [0.001, 3.05]], 8, Math.PI / 8).translate(cu, 7.15, cv));
    P.add('gold', lathe([[0.001, 0], [0.2, 0.05], [0.26, 0.22], [0.14, 0.42], [0.06, 0.55], [0.1, 0.66], [0.02, 0.95]], 6).translate(cu, 10.2, cv));
  }

  T.flush(P);
  const hall = new THREE.Group();
  hall.name = 'mandapam';
  // local x runs along the chord (ux) and local z to the front (vx): a turn of PI/2 - front about +y
  const meshes = P.build(hall);
  hall.rotation.y = Math.PI / 2 - front;
  hall.position.set(C[0], 0, C[1]);
  group.add(hall);
  for (const [name, k] of [['white', 0.5], ['stone', 0.4], ['granite', 0.3]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  // ------------------------------------------------------------ the bust of Gandhi on its platform in the pool
  const Q = new Parts(kit);
  const st = kit.feature(lm, 'n11491422458');
  if (st?.pt) {
    const [sx, sz] = st.pt, y0 = kit.groundAt(lm, sx, sz);   // on the record's terrain, as the tiles draw it
    const n = 18;
    // pool rim and water, raised a little
    Q.add('stone', flat(new THREE.CylinderGeometry(6.2, 6.4, 1.1, n, 1, true)).translate(sx, y0 - 0.25, sz));
    Q.add('stone', new THREE.RingGeometry(5.8, 6.3, n).rotateX(-Math.PI / 2).translate(sx, y0 + 0.31, sz));
    Q.add('water', new THREE.CircleGeometry(5.85, n).rotateX(-Math.PI / 2).translate(sx, y0 + 0.18, sz));
    // the platform with steps up from the east and west sides, a railing, the pedestal and the bust
    Q.box('templeRed', sx - 2.0, y0 - 0.4, sz - 2.0, sx + 2.0, y0 + 2.2, sz + 2.0);
    Q.box('stone', sx - 2.15, y0 + 2.2, sz - 2.15, sx + 2.15, y0 + 2.32, sz + 2.15);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const x0 = sx + s * (2.0 + (6 - i) * 0.42);
        Q.box('templeRed', Math.min(x0, x0 + s * 0.42), y0 - 0.4, sz - 0.8, Math.max(x0, x0 + s * 0.42), y0 + 0.3 + i * 0.3, sz + 0.8);
      }
    }
    for (const [ax, az, bx, bz] of [[-2.05, -2.05, 2.05, -2.05], [-2.05, 2.05, 2.05, 2.05]] as [number, number, number, number][]) {
      Q.beam('steel', [sx + ax, sz + az], [sx + bx, sz + bz], y0 + 3.15, y0 + 3.22, 0.06);
      for (let x = ax; x <= bx + 0.01; x += 0.82) Q.box('steel', sx + x - 0.03, y0 + 2.32, sz + az - 0.03, sx + x + 0.03, y0 + 3.2, sz + az + 0.03);
    }
    Q.add('paintMaroon', flat(new THREE.CylinderGeometry(0.62, 0.75, 1.2, 8)).translate(sx, y0 + 2.92, sz));
    Q.add('white', flat(new THREE.SphereGeometry(1, 8, 5)).scale(0.62, 0.42, 0.36).translate(sx, y0 + 3.75, sz));   // shoulders
    Q.add('white', flat(new THREE.CylinderGeometry(0.15, 0.18, 0.3, 6)).translate(sx, y0 + 4.1, sz));              // neck
    Q.add('white', flat(new THREE.SphereGeometry(0.27, 8, 6)).scale(0.95, 1.12, 1.0).translate(sx, y0 + 4.48, sz)); // head
    Q.add('white', flat(new THREE.SphereGeometry(0.09, 5, 4)).translate(sx - 0.27, y0 + 4.45, sz));                 // ears
    Q.add('white', flat(new THREE.SphereGeometry(0.09, 5, 4)).translate(sx + 0.27, y0 + 4.45, sz));
    // his round spectacles
    for (const s of [-1, 1]) Q.add('black', new THREE.RingGeometry(0.055, 0.075, 8).translate(sx + s * 0.09, y0 + 4.5, sz + 0.27));
  }
  Q.build(group);

  return {
    group,
    notes: 'The half-circle hall is fitted at build time to the OSM outline w28404794 (its curved side), with the pillared front '
      + 'on the mapped north edge, the gopuram on the axis and an entrance pavilion at each end; the bust stands on the mapped '
      + 'artwork point n11491422458. Heights, the roof folds, the tiers and the pavilions are illustrated from photographs.',
  };
}
