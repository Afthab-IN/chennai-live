// Armenian Church of the Virgin Mary (Holy Virgin Mary Church), Armenian Street, George Town. The Armenian merchants'
// church: first built in 1712 and rebuilt in 1772 on the chapel grounds of Aga Shawmier, both dates set in the front of
// the church. A low white building with flat terraced roofs behind balustrades, a colonnaded verandah on the courtyard
// side (with the Shawmier corner in its alcove), a front bay with the dates 1712 and 1772 under a round gable with a
// gold cross and urns, wooden pent hoods over the doors and windows, and a small lantern over the roof. Across the
// courtyard stands the separate white belfry with its six bells (1754 recast 1808, 1778, two in memory of Eliazar
// Shawmier and two cast at Whitechapel in 1837), rung on Sunday mornings: a square tower with a tall arched doorway, a
// bell stage with gold crosses, a round drum, a ribbed dome, a lantern and a cross. The courtyard, shaded by frangipani,
// is paved with about 350 Armenian gravestones.
//
// MAPPED (read from the record at build time; self suppression of the church outline w1076727642):
//  - the church on its outline; the 1.3 m recess of its south side marks the verandah, whose colonnade stands on it
//    (the verandah's back wall is set 3 m inside);
//  - the belfry on the mapped bell tower w1076727641 (man_made=tower, tower:type=bell_tower), dropped from the tiles with
//    the church: its ground stage is the mapped outline (8.6 by 7.7 m) in the outline's own frame, and the bell stage,
//    drum, dome and lantern stand square and centred on it;
//  - the Virgin Mary statue n9873524649 in the school grounds to the north.
// ILLUSTRATED: every height (church 6.2 m with a 1 m balustrade, belfry 17.3 m to its cross, scaled from a 2010
// photograph against the 7.7 m mapped base: ground stage 6.6 m, bell stage to 10.1 m), the verandah's seven columns, the front bay's place (the south face of the
// west block, from the 2010 photograph), the lantern, the windows and hoods, the courtyard's brick paving, the grave
// slabs, tombs and frangipani trees (their number and places are illustrative), the bells.
// Sources: Wikipedia "Armenian Church, Chennai" (1712, 1772, six bells with dates and weights, about 350 graves);
// horizonweekly.ca; Lonely Planet (courtyard of gravestones, frangipani); Wikimedia Commons photographs (belfry and
// front 2010, courtyard, verandah and interior 2011 and 2013, gravestones 2015 and 2022); Esri World Imagery (roofs).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, prism, rng, type V2 } from './_towers';
import { clean, edgesOf, gridAngle, lathe, rotPts } from './_heritage';
import { statue } from './_saracenic';
import { lancet } from './_gothic';
import { Inst, balRun, bell, column, oct8, ribDome, stage, tm, urn } from './_classical';
import { Grove } from './_planting';

const ID_BELFRY = 'w1076727641', ID_MARY = 'n9873524649';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit), I = new Inst(kit);
  const rand = rng(1772);
  const W: MatName = 'white', TR: MatName = 'offwhite', SL: MatName = 'weathered';
  const litW = kit.lit('white', 0.5);
  const BAL = { mat: W, slot: SL, cop: TR, t: 0.24, pitch: 0.36 } as const;
  const ring = clean(kit.ringLocal(lm).length >= 8 ? kit.ringLocal(lm) : [[-16.3, 8.6], [-8.4, 8.7], [-8.5, 7.1], [10.1, 7.4], [10.1, 8.4], [15.7, 8.5], [15.9, -9.0], [2.8, -9.2], [2.7, -4.7], [-8.3, -4.7], [-8.3, -9.1], [-16.1, -9.2]]);
  const H = 6.2, PL = 0.45;

  // ---------------------------------------------------------------- plan: the verandah recess on the south side
  const zMax = Math.max(...ring.map((p) => p[1]));
  const rec = ring.filter((p) => p[1] < zMax - 0.8 && p[1] > zMax - 2.5);          // the recess corners (south side, +z)
  const vx0 = rec.length >= 2 ? Math.min(...rec.map((p) => p[0])) : -8.5, vx1 = rec.length >= 2 ? Math.max(...rec.map((p) => p[0])) : 10.1;
  const vzO = rec.length >= 2 ? Math.max(...rec.map((p) => p[1])) : 7.4;          // the colonnade line
  const vzI = vzO - 3.0;                                                             // the verandah's back wall
  const body: V2[] = ring.map(([x, z]) => (x > vx0 - 0.3 && x < vx1 + 0.3 && z > zMax - 2.5 && z < zMax - 0.8 ? [x, vzI] : [x, z]) as V2);
  const xs = ring.map((p) => p[0]), xW = Math.min(...xs), xE = Math.max(...xs);

  // ---------------------------------------------------------------- the church body
  P.add('stone', prism(ring, -1.5, PL));
  P.add(W, prism(body, PL, H));
  P.add(TR, prism(body.map(([x, z]) => [x, z] as V2), H - 0.3, H));
  P.add('weathered', prism(body, H, H + 0.04));                  // the terrace roof
  for (const e of edgesOf(body)) {
    if (e.len < 0.6) continue;
    // cornice and balustrade along every edge of the roof (the balustrade pushed in by its half thickness)
    const c: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], rot = -Math.atan2(e.t[1], e.t[0]);
    P.add(TR, new THREE.BoxGeometry(e.len + 0.3, 0.32, 0.45).rotateY(rot).translate(c[0] + e.n[0] * 0.1, H - 0.12, c[1] + e.n[1] * 0.1));
    balRun(P, [e.a[0] - e.n[0] * 0.13, e.a[1] - e.n[1] * 0.13], [e.b[0] - e.n[0] * 0.13, e.b[1] - e.n[1] * 0.13], H, 1.0, BAL);
  }
  // the verandah: seven round columns on the recess line, entablature, flat roof with a balustrade, timber ceiling
  {
    const n = 7, yR = H - 0.3;
    for (let i = 0; i < n; i++) {
      const x = vx0 + 0.6 + (i * (vx1 - vx0 - 1.2)) / (n - 1);
      column(I, x, PL, vzO - 0.35, yR - 0.55 - PL, 0.28, { order: 'tuscan', shaft: litW });
    }
    P.box(TR, vx0, yR - 0.55, vzO - 0.75, vx1, yR, vzO + 0.05);
    P.box('weathered', vx0, yR, vzI, vx1, yR + 0.05, vzO);
    P.box('brick', vx0, yR - 0.62, vzI, vx1, yR - 0.55, vzO - 0.7);              // the beamed timber ceiling
    P.box('stone', vx0, -1.5, vzI, vx1, PL, vzO + 0.2);
    balRun(P, [vx0, vzO - 0.1], [vx1, vzO - 0.1], yR, 1.0, BAL);
    // doors and windows on the verandah's back wall
    for (let i = 0; i < 4; i++) {
      const x = vx0 + 2.2 + (i * (vx1 - vx0 - 4.4)) / 3;
      lancet(P, i % 3 === 0 ? 'brick' : 'darkGlass', 'z+', vzI, x, i % 3 === 0 ? PL : 1.4, 1.5, i % 3 === 0 ? 3.0 : 2.0, { point: 1, frame: TR, fw: 0.16 });
    }
  }
  // tall shuttered windows on the other faces, with wooden pent hoods
  const hood = (x: number, z: number, nx: number, nz: number, w: number, y: number) => {
    const g = new THREE.BoxGeometry(w + 0.5, 0.08, 0.9).rotateX(0.5).translate(0, 0, 0.4);
    g.rotateY(Math.atan2(nx, nz)).translate(x + nx * 0.05, y, z + nz * 0.05);
    P.add('black', g);
  };
  for (const e of edgesOf(body)) {
    if (e.len < 4 || (Math.abs(e.a[1] - vzI) < 0.01 && Math.abs(e.b[1] - vzI) < 0.01)) continue;
    const k = Math.max(1, Math.floor(e.len / 3.4));
    for (let j = 0; j < k; j++) {
      const s = ((j + 0.5) * e.len) / k, x = e.a[0] + e.t[0] * s + e.n[0] * 0.06, z = e.a[1] + e.t[1] * s + e.n[1] * 0.06;
      P.add('darkGlass', new THREE.PlaneGeometry(1.1, 2.4).rotateY(e.ang).translate(x, PL + 1.6, z));
      P.add(TR, new THREE.PlaneGeometry(1.4, 2.7).rotateY(e.ang).translate(x - e.n[0] * 0.02, PL + 1.6, z - e.n[1] * 0.02));
      hood(x, z, e.n[0], e.n[1], 1.1, PL + 3.05);
    }
  }

  // ---------------------------------------------------------------- the front bay: 1712, 1772, the gold cross, urns
  {
    const xc = (xW + vx0) / 2, zf = zMax, bw = Math.min(6.4, vx0 - xW - 0.8);
    P.box(W, xc - bw / 2, PL, zf - 0.3, xc + bw / 2, H + 0.9, zf + 0.35);
    for (const s of [-1, 1]) P.box(TR, xc + s * (bw / 2) - 0.35, PL, zf, xc + s * (bw / 2) + 0.35, H + 0.9, zf + 0.5);
    P.box(TR, xc - bw / 2 - 0.3, H + 0.6, zf - 0.3, xc + bw / 2 + 0.3, H + 1.0, zf + 0.55);
    // the round (segmental) gable with the gold cross and the date
    const R = bw / 2 - 0.4;
    const sh = new THREE.Shape();
    sh.moveTo(-R, 0); sh.lineTo(R, 0);
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI; sh.lineTo(R * Math.cos(a), R * 0.62 * Math.sin(a)); }
    sh.closePath();
    P.add(W, new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 1 }).translate(xc, H + 1.0, zf - 0.2));
    const rim = new THREE.Shape();
    rim.moveTo(-R - 0.2, 0); rim.lineTo(R + 0.2, 0);
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI; rim.lineTo((R + 0.2) * Math.cos(a), (R * 0.62 + 0.2) * Math.sin(a)); }
    rim.closePath();
    P.add(TR, new THREE.ExtrudeGeometry(rim, { depth: 0.3, bevelEnabled: false, curveSegments: 1 }).translate(xc, H + 1.0, zf - 0.35));
    P.box('gold', xc - 0.09, H + 1.5, zf + 0.31, xc + 0.09, H + 2.6, zf + 0.34);
    P.box('gold', xc - 0.38, H + 2.1, zf + 0.31, xc + 0.38, H + 2.27, zf + 0.34);
    for (const [txt, y] of [['1772', H + 1.18], ['1712', H - 1.1]] as [string, number][]) {
      const m = kit.textPanel(txt, { height: 0.36, color: '#2c2a26', bg: '#f4f1ea', glow: 0.25, weight: 'bold' });
      m.position.set(xc, y, zf + 0.37);
      group.add(m);
    }
    for (const s of [-1, 1]) urn(I, xc + s * (bw / 2 + 0.05), H + 1.0, zf + 0.1, 0.95, litW);
    // the door and two windows with their wooden hoods
    lancet(P, 'black', 'z+', zf + 0.35, xc, PL, 1.3, 2.6, { point: 1, frame: TR, fw: 0.12 });
    for (const s of [-1, 1]) {
      P.box('darkGlass', xc + s * 1.9 - 0.5, PL + 1.0, zf + 0.36, xc + s * 1.9 + 0.5, PL + 3.2, zf + 0.38);
      hood(xc + s * 1.9, zf + 0.36, 0, 1, 1.0, PL + 3.45);
    }
    // the lantern over the roof behind the gable
    const lx = xc, lz = zf - 4.0;
    P.add(W, oct8(1.0, H, H + 2.0, lx, lz, true));
    for (let k = 0; k < 8; k += 2) {
      const a = (k * Math.PI) / 4;
      P.add('darkGlass', new THREE.PlaneGeometry(0.5, 1.1).rotateY(a).translate(lx + Math.sin(a) * 0.94, H + 1.0, lz + Math.cos(a) * 0.94));
    }
    P.add(TR, oct8(1.2, H + 2.0, H + 2.25, lx, lz));
    P.add(W, lathe([[1.05, 0], [0.9, 0.55], [0.55, 0.95], [0.001, 1.15]], 8).translate(lx, H + 2.25, lz));
    P.box('gold', lx - 0.05, H + 3.4, lz - 0.05, lx + 0.05, H + 4.2, lz + 0.05);
    P.box('gold', lx - 0.28, H + 3.85, lz - 0.05, lx + 0.28, H + 3.97, lz + 0.05);
  }

  // ---------------------------------------------------------------- the belfry, on its own footprint (w1076727641)
  // built in the footprint's own frame (its walls are a degree or two off the church's): the ground stage is the mapped
  // outline itself; the bell stage, drum, dome and lantern stand square and centred on it
  const bf = kit.feature(lm, ID_BELFRY);
  if (bf?.ring && bf.ring.length >= 4) {
    const r = clean(bf.ring);
    const th = gridAngle([r]);
    const c = r.reduce((acc, p) => [acc[0] + p[0] / r.length, acc[1] + p[1] / r.length] as V2, [0, 0] as V2);
    const R = rotPts(r.map(([x, z]) => [x - c[0], z - c[1]] as V2), th);
    const us = R.map((p) => p[0]), vs = R.map((p) => p[1]);
    const hx = (Math.max(...us) - Math.min(...us)) / 2, hz = (Math.max(...vs) - Math.min(...vs)) / 2;
    const ou = (Math.max(...us) + Math.min(...us)) / 2, ov = (Math.max(...vs) + Math.min(...vs)) / 2;
    const B = new THREE.Group();
    B.name = 'belfry';
    B.position.set(c[0], 0, c[1]);
    B.rotation.y = -th;
    const PB = new Parts(kit), IB = new Inst(kit);
    const y1 = 6.6, ch = 0.45;
    // ground stage: the mapped outline, corner pilasters, a cornice and a tall arched doorway on each face
    PB.add('stone', prism(R.map(([u, v]) => [u * 1.03, v * 1.03] as V2), -1.5, PL));
    PB.add(W, prism(R, PL, y1));
    PB.box(TR, ou - hx - 0.3, y1 - ch, ov - hz - 0.3, ou + hx + 0.3, y1, ov + hz + 0.3);
    PB.box(TR, ou - hx - 0.1, PL, ov - hz - 0.1, ou + hx + 0.1, PL + 0.4, ov + hz + 0.1);
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {
      const u0 = ou + su * hx, v0 = ov + sv * hz;
      PB.box(TR, Math.min(u0 + su * 0.07, u0 - su * 0.75), PL, Math.min(v0 + sv * 0.07, v0 - sv * 0.75), Math.max(u0 + su * 0.07, u0 - su * 0.75), y1 - ch, Math.max(v0 + sv * 0.07, v0 - sv * 0.75));
    }
    for (const [f, cc, u] of [['x+', ou + hx, ov], ['x-', ou - hx, ov], ['z+', ov + hz, ou], ['z-', ov - hz, ou]] as const) {
      lancet(PB, 'darkGlass', f, cc, u, PL, 2.0, 4.1, { point: 1, frame: TR, fw: 0.22 });
    }
    // the bell stage: narrower and square, an arched opening with a railing on each face, gold crosses either side
    const h2 = Math.min(hx, hz) - 0.55, y2 = y1 + 3.5;
    stage(PB, ou, ov, h2, y1, y2, { wall: W, trim: TR, pil: 0.45, cd: 0.25, ch: 0.4, open: { w: 1.4, h: 2.3, sill: 0.6, mat: 'black', frame: TR } });
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      for (const sd of [-1, 1]) {
        const ux = nz !== 0 ? sd * 1.6 : 0, uz = nx !== 0 ? sd * 1.6 : 0;
        const x = ou + nx * (h2 + 0.03) + ux, z = ov + nz * (h2 + 0.03) + uz, ang = Math.atan2(nx, nz);
        PB.add('gold', new THREE.PlaneGeometry(0.16, 0.9).rotateY(ang).translate(x, y1 + 2.0, z));
        PB.add('gold', new THREE.PlaneGeometry(0.6, 0.16).rotateY(ang).translate(x, y1 + 2.15, z));
      }
      PB.box('darkSteel', ou + nx * h2 - (nz !== 0 ? 0.7 : 0.04), y1 + 0.6, ov + nz * h2 - (nx !== 0 ? 0.7 : 0.04), ou + nx * h2 + (nz !== 0 ? 0.7 : 0.04), y1 + 0.65, ov + nz * h2 + (nx !== 0 ? 0.7 : 0.04));
    }
    // the six bells hanging in the bell stage
    const bm = kit.mat('bronze');
    for (let k = 0; k < 6; k++) bell(IB, ou + (k % 3 - 1) * 1.1, y1 + 2.5 - (k < 3 ? 0 : 0.2), ov + (k < 3 ? -0.6 : 0.6), 0.75, bm);
    // urns on the corners, the round drum with its openings, the ribbed dome, lantern and cross
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) urn(IB, ou + sx * (h2 - 0.2), y2, ov + sz * (h2 - 0.2), 1.05, litW);
    const rd = h2 * 0.78, y3 = y2 + 1.9;
    PB.add(W, new THREE.CylinderGeometry(rd, rd, y3 - y2, 16, 1, true).translate(ou, (y2 + y3) / 2, ov));
    PB.add(TR, new THREE.CylinderGeometry(rd + 0.18, rd + 0.18, 0.25, 16).translate(ou, y3, ov));
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      PB.add('darkGlass', new THREE.PlaneGeometry(0.7, 1.2).rotateY(a).translate(ou + Math.sin(a) * (rd + 0.02), y2 + 0.9, ov + Math.cos(a) * (rd + 0.02)));
    }
    ribDome(PB, W, TR, ou, y3 + 0.12, ov, [[rd, 0], [rd * 0.96, rd * 0.35], [rd * 0.8, rd * 0.7], [rd * 0.5, rd * 0.95], [0.4, rd * 1.05]], 16, 12, 0.1);
    const y4 = y3 + 0.12 + rd * 1.05;
    PB.add(W, new THREE.CylinderGeometry(0.42, 0.46, 1.1, 8).translate(ou, y4 + 0.55, ov));
    PB.add('darkGlass', new THREE.PlaneGeometry(0.3, 0.6).translate(ou, y4 + 0.55, ov + 0.45));
    PB.add(W, lathe([[0.55, 0], [0.4, 0.3], [0.001, 0.5]], 8).translate(ou, y4 + 1.1, ov));
    PB.box(W, ou - 0.05, y4 + 1.6, ov - 0.05, ou + 0.05, y4 + 2.4, ov + 0.05);
    PB.box(W, ou - 0.28, y4 + 2.05, ov - 0.05, ou + 0.28, y4 + 2.15, ov + 0.05);
    const bmeshes = PB.build(B);
    IB.build(B);
    for (const [name, k] of [[W, 0.5], [TR, 0.4]] as [MatName, number][]) if (bmeshes[name]) bmeshes[name].material = kit.lit(name, k);
    group.add(B);
  }

  // ---------------------------------------------------------------- the courtyard: brick paving, grave slabs, tombs, frangipani
  {
    const zS = zMax + 0.4, zFar = zMax + 21, xA = xW - 18, xB = xE + 9.2;
    const pave = (x0: number, z0: number, x1: number, z1: number) => P.box('brick', x0, -0.3, z0, x1, 0.1, z1);
    pave(xA, zS, xB, zFar);
    pave(xE + 0.3, -11.5, xB, zS);
    // rows of grave slabs set in the paving, a few raised tombs with headstones
    const slabs: [number, number][] = [];
    for (let row = 0; row < 5; row++) for (let i = 0; i < 12; i++) {
      const x = xA + 3 + i * ((xB - xA - 6) / 11) + (rand() - 0.5) * 0.8, z = zS + 2.2 + row * 3.6 + (rand() - 0.5) * 0.5;
      if (bf?.ring && Math.abs(x - bf.ring.reduce((s, p) => s + p[0], 0) / bf.ring.length) < 6 && z < zS + 9.5) continue;
      if (rand() < 0.22) continue;
      slabs.push([x, z]);
    }
    const slabGeo = () => new THREE.BoxGeometry(1.0, 0.06, 2.0).translate(0, 0.03, 0);
    for (const [x, z] of slabs) I.add('graveSlab', slabGeo, kit.mat(rand() < 0.5 ? 'darkGranite' : 'granite'), tm(x, 0.1, z, (rand() - 0.5) * 0.06));
    const tombs = [[xA + 6, zS + 6.5], [xA + 9.5, zS + 13], [xE + 4.8, zS + 7], [xE + 5.2, -6], [xA + 15, zS + 16.5], [xW + 3, zS + 11]];
    for (const [x, z] of tombs) {
      P.box('granite', x - 0.7, 0.1, z - 1.2, x + 0.7, 0.75, z + 1.2);
      P.box('darkGranite', x - 0.8, 0.75, z - 1.3, x + 0.8, 0.85, z + 1.3);
      P.box('darkGranite', x - 0.55, 0.85, z - 1.3, x + 0.55, 2.1, z - 1.05);
      P.box('white', x - 0.08, 1.2, z - 1.32, x + 0.08, 1.85, z - 1.31);
      P.box('white', x - 0.28, 1.5, z - 1.32, x + 0.28, 1.6, z - 1.31);
    }
    const grove = new Grove(kit, lm, 1772);
    for (const [x, z, r] of [[xA + 3, zS + 3.5, 2.6], [xE + 6, zS + 3, 2.8], [xE + 6.5, -8, 2.4], [xA + 12, zS + 9.5, 2.5], [xW + 9, zS + 17, 2.3], [xE - 4, zS + 15, 2.6]]) grove.tree(x, z, r, 5.2 + r * 0.6);
    grove.build(group);
  }

  // ---------------------------------------------------------------- the Virgin Mary statue in the school grounds (mapped point)
  const mary = kit.feature(lm, ID_MARY);
  if (mary?.pt) statue(P, mary.pt[0], mary.pt[1], 0, Math.PI, { base: 0.7, die: 1.2, fig: 1.8, stone: 'offwhite', body: 'white' });

  const meshes = P.build(group);
  I.build(group);
  for (const [name, k] of [[W, 0.5], [TR, 0.4]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);
  return {
    group,
    notes: 'The church on its outline w1076727642 (white, terraced, balustraded, with the south verandah on the outline\'s recess and '
      + 'the 1712/1772 front bay), the belfry on the mapped bell tower w1076727641 and the Virgin Mary statue on its point are mapped; '
      + 'heights, the six bells, the courtyard paving, gravestones, tombs and frangipani trees are illustrated.',
  };
}
