// St Thomas Mount (Parangimalai): the Church of Our Lady of Expectation on the top of the hill where, by tradition, the
// apostle Thomas was martyred. The Portuguese built the church in 1523 (rebuilt in 1547, when the "bleeding" St Thomas
// cross was found); in 1726 the Armenian merchant Coja Petrus Uscan built the long flight of steps up the hill. The
// shrine was made a national shrine on 8 January 2011 and a basilica since; its front was renovated in 2025. A small
// white church: a nave with a crenellated parapet, entered from the hilltop terrace on the east through a renovated front
// of three gables (a tall middle gable over the main door with the board ST. THOMAS MOUNT NATIONAL SHRINE BASILICA, and
// a lower gable over a door either side, each with a red cross). Beside it, the Blessed Sacrament Adoration Chapel faces
// the terrace with a stepped gable, a cross, a bronze relief and an arched door. On the terrace: the Calvary (a tall
// chequered pyramid with the crucified Christ and gilded figures), the "Doubting Thomas" group before the church,
// statues of Mother Teresa and Pope John Paul II, and the mark of the Great Trigonometrical Survey's baseline.
//
// MAPPED (read from the record at build time; self suppression with the three buildings beside the church):
//  - the church outline w353687583 (its front block, 14 m wide, is the east end; the nave runs west);
//  - the three buildings beside it at their true size and measured heights: w353687584 (the Adoration Chapel, its long
//    straight north front facing the terrace where the stairway arrives), w353687587 and w353687585;
//  - the stairway w32553814 (319 m from the foot of the hill to the terrace), every tread on the record's 10 m terrain
//    grid (kit.groundAt, the same terrain the tiles draw);
//  - the hilltop terrace r5282280 (the pedestrian area, with the church complex as its hole), paved over the terrain;
//  - the points of the cross (the Calvary, n11491541464), the monument n11491541466, the Mother Teresa n11491541465 and
//    Pope John Paul II n11491541463 statues and the survey mark n3999000672.
// The stairway and the points are also embedded below, as a fallback for a record without them.
// ILLUSTRATED: every height (walls 6.0 m, middle gable 10.2 m, crosses to 12 m), the windows and parapets, the chapel
// front's details (its gable, relief and door, from a 2022 photograph; which building it belongs to follows its long
// north front), the step size (risers about 0.16 m, so the 40 m climb reads as flights and landings), the side walls and
// lamps of the stairway, the terrace's paving colour and low parapet, and the forms of the statues and the Calvary.
// Sources: Wikipedia "St. Thomas Mount" (1523 church, 1547 cross, 1726 steps by Coja Petrus Uscan); GCatholic
// (national shrine basilica); Wikimedia Commons photographs (main entrance and side 2022, Adoration Chapel north front
// 2022, front 2024, renovated front view 24 July 2025, Calvary 2009 and 2022, Mother Teresa statue 2022, aerial 2025);
// Esri World Imagery (roof plan).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { clean, edgesOf, gridAngle, rotPts } from './_heritage';
import { lineDist, statue } from './_saracenic';
import { gable, lancet, pin } from './_gothic';
import { Inst, crossBar, drapeShape, groundWall, merlons, rot2 } from './_classical';

/** Fallback copy of the stairway w32553814 in the model frame, foot to top, every 4 m: x, z, ground height relative to lm.ground. */
const STEPS: [number, number, number][] = [[-234.0, 196.7, -42.03], [-230.2, 195.6, -41.82], [-226.4, 194.5, -41.62], [-222.5, 193.4, -41.42], [-218.7, 192.2, -41.21], [-214.9, 191.1, -41.01], [-211.1, 189.8, -40.7], [-207.4, 188.3, -40.37], [-203.7, 186.9, -40.03], [-200.0, 185.4, -39.69], [-196.3, 183.9, -39.34], [-192.7, 182.4, -38.99], [-189.1, 180.7, -38.63], [-185.5, 179.0, -38.17], [-181.9, 177.2, -37.68], [-178.4, 175.3, -37.19], [-175.6, 172.5, -36.76], [-172.7, 169.7, -36.33], [-169.9, 166.9, -35.88], [-167.0, 164.1, -35.43], [-164.2, 161.4, -34.97], [-161.3, 158.6, -34.48], [-158.6, 155.7, -33.95], [-156.3, 152.4, -33.47], [-153.9, 149.2, -32.98], [-151.6, 146.0, -32.48], [-149.3, 142.7, -31.98], [-147.0, 139.5, -31.47], [-144.5, 136.4, -30.92], [-141.2, 134.1, -30.25], [-138.0, 131.8, -29.56], [-134.7, 129.6, -28.86], [-131.4, 127.3, -28.11], [-128.2, 125.0, -27.34], [-124.9, 122.7, -26.56], [-121.6, 120.4, -25.76], [-118.4, 118.2, -24.96], [-116.6, 114.7, -24.4], [-115.3, 110.9, -23.91], [-114.1, 107.2, -23.41], [-112.8, 103.4, -22.91], [-111.5, 99.6, -22.4], [-109.9, 96.0, -21.84], [-107.7, 92.7, -21.14], [-105.4, 89.4, -20.44], [-103.2, 86.1, -19.73], [-100.9, 82.8, -19.0], [-98.7, 79.5, -18.27], [-96.4, 76.2, -17.58], [-93.5, 74.1, -16.79], [-89.6, 74.1, -15.85], [-85.6, 74.1, -14.9], [-81.6, 74.1, -14.01], [-77.6, 74.1, -13.27], [-73.6, 74.1, -12.53], [-69.6, 74.0, -11.78], [-65.6, 74.0, -11.04], [-61.7, 74.0, -10.3], [-57.7, 74.0, -9.55], [-53.7, 74.0, -9.1], [-49.7, 74.0, -8.66], [-45.7, 73.9, -8.22], [-41.7, 73.8, -7.77], [-37.8, 73.7, -7.31], [-33.8, 73.6, -6.86], [-29.8, 73.5, -6.66], [-25.8, 73.4, -6.57], [-21.8, 73.4, -6.49], [-17.8, 73.3, -6.4], [-13.8, 73.2, -6.3], [-12.3, 70.8, -5.97], [-12.6, 66.8, -5.46], [-12.8, 62.8, -4.96], [-13.0, 58.8, -4.46], [-13.2, 54.9, -4.07], [-13.4, 50.9, -3.68], [-13.6, 46.9, -3.3], [-13.9, 42.9, -2.91], [-14.0, 38.9, -2.53], [-13.8, 35.0, -2.13], [-13.6, 31.0, -1.85]];
/** Fallback copies of the terrace points: x, z, ground height relative to lm.ground */
const PTS: Record<string, [number, number, number]> = {
  n11491541464: [-37.6, 19.9, -3.67], n11491541466: [-34.8, 28.3, -3.46], n11491541465: [-44.9, 18.8, -4.82], n11491541463: [-46.4, 29.3, -5.22], n3999000672: [19.1, -26.1, -1.18],
};
const IDS = {
  church: 'w353687583', chapel: 'w353687584', west: 'w353687587', south: 'w353687585', steps: 'w32553814', terrace: 'r5282280',
  calvary: 'n11491541464', monument: 'n11491541466', teresa: 'n11491541465', pope: 'n11491541463', gts: 'n3999000672',
};

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit), I = new Inst(kit);
  const W: MatName = 'white', TR: MatName = 'offwhite', RED: MatName = 'roofRed';
  const litW = kit.lit('white', 0.5);
  const g = lm.grid;
  /** is a model-frame point covered by the record's terrain grid? */
  const onGrid = (x: number, z: number) => {
    if (!g) return false;
    const [wx, wz] = kit.toWorld(lm, x, z);
    return wx >= g.x0 && wx <= g.x0 + (g.nx - 1) * g.step && wz >= g.z0 && wz <= g.z0 + (g.nz - 1) * g.step;
  };
  /** the ground height at a model-frame point: the record's grid, or else the nearest point of the embedded stairway */
  const G = (x: number, z: number) => {
    if (onGrid(x, z)) return kit.groundAt(lm, x, z);
    let best = Infinity, y = 0;
    for (const [sx, sz, sy] of STEPS) { const d = (sx - x) ** 2 + (sz - z) ** 2; if (d < best) { best = d; y = sy; } }
    return best < 30 * 30 ? y : kit.groundAt(lm, x, z);
  };
  let notes = '';

  // ================================================================ the church, in the nave's own frame
  const ch = kit.feature(lm, IDS.church) ?? { ring: kit.ringLocal(lm) } as { ring: V2[] };
  if (ch.ring && ch.ring.length >= 6) {
    const ring = clean(ch.ring);
    const th = gridAngle([ring]);
    const R = rotPts(ring, th);
    const inner = new THREE.Group();
    inner.name = 'church';
    inner.rotation.y = -th;
    const us = R.map((p) => p[0]);
    const u0 = Math.min(...us), u1 = Math.max(...us);
    // the front block: the corners within 7 m of the east end (min u, as +x is west here)
    const fb = R.filter((p) => p[0] < u0 + 7);
    const fv0 = Math.min(...fb.map((p) => p[1])), fv1 = Math.max(...fb.map((p) => p[1]));
    const fu1 = Math.max(...fb.filter((p) => p[1] < (fv0 + fv1) / 2 - 2).map((p) => p[0]), u0 + 5.3);
    // the nave: the corners in the west half
    const nv = R.filter((p) => p[0] > (u0 + u1) / 2);
    const nv0 = Math.min(...nv.map((p) => p[1])), nv1 = Math.max(...nv.map((p) => p[1]));
    const PI = new Parts(kit), II = new Inst(kit);
    const H = 6.0, FLOOR = 0.15;
    // walls on the mapped outline, from below the ground to the parapet
    const loU = Math.min(...ring.map(([x, z]) => kit.groundAt(lm, x, z))) - 1.5;
    PI.add('stone', prism(R.map(([u, v]) => [u, v] as V2), loU, FLOOR));
    PI.add(W, prism(R.map(([u, v]) => [u, v] as V2), FLOOR, H));
    PI.add('offwhite', prism(R.map(([u, v]) => [u, v] as V2), H, H + 0.08));
    for (let i = 0; i < R.length; i++) {
      const a = R[i], b = R[(i + 1) % R.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.8) continue;
      const rot = -Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      PI.add(W, new THREE.BoxGeometry(L, 0.75, 0.3).rotateY(rot).translate(mx, H + 0.35, mz));
      PI.add(TR, new THREE.BoxGeometry(L + 0.1, 0.18, 0.45).rotateY(rot).translate(mx, H - 0.1, mz));
      if (L > 3) merlons(II, a, b, H + 0.72, 0.42, 0.9, litW, 0.45, 0.3);
    }
    // nave windows (round-headed) and buttress-pilasters on both sides of the nave
    const nb = Math.max(3, Math.round((u1 - fu1) / 4.2));
    for (let i = 0; i < nb; i++) {
      const u = fu1 + ((i + 0.5) * (u1 - fu1)) / nb;
      lancet(PI, 'darkGlass', 'z-', nv0, u, 2.0, 1.1, 2.4, { point: 1, frame: TR, fw: 0.15 });
      lancet(PI, 'darkGlass', 'z+', nv1, u, 2.0, 1.1, 2.4, { point: 1, frame: TR, fw: 0.15 });
    }
    for (let i = 0; i <= nb; i++) {
      const u = fu1 + (i * (u1 - fu1)) / nb;
      for (const [v, s] of [[nv0, -1], [nv1, 1]] as [number, number][]) PI.box(W, u - 0.35, FLOOR, Math.min(v, v + s * 0.5), u + 0.35, H + 0.4, Math.max(v, v + s * 0.5));
    }
    // the west (altar) end: a plain gable over the parapet
    gable(PI, W, 'x+', u1, nv0 + 0.2, nv1 - 0.2, H, H + 2.0, 0.4, { cop: TR, copW: 0.55, copH: 0.22 });

    // ---------------------------------------------------------------- the renovated front of three gables (east, -u)
    const vc = (fv0 + fv1) / 2, wMid = Math.min(7.2, (fv1 - fv0) * 0.5);
    const sideW = ((fv1 - fv0) - wMid) / 2;
    const bays: { v: number; w: number; apex: number; cross: number; door: [number, number] }[] = [
      { v: vc, w: wMid, apex: 10.2, cross: 1.8, door: [2.2, 3.4] },
      { v: fv0 + sideW / 2, w: sideW, apex: 7.9, cross: 1.2, door: [1.4, 2.6] },
      { v: fv1 - sideW / 2, w: sideW, apex: 7.9, cross: 1.2, door: [1.4, 2.6] },
    ];
    for (const b of bays) {
      const ap = gable(PI, W, 'x-', u0 - 0.05, b.v - b.w / 2, b.v + b.w / 2, H + 0.3, b.apex, 0.5, { cop: TR, copW: 0.65, copH: 0.26 });
      PI.box(RED, ap[0] - 0.08, ap[1], ap[2] - 0.08, ap[0] + 0.08, ap[1] + b.cross, ap[2] + 0.08);
      PI.box(RED, ap[0] - 0.08, ap[1] + b.cross * 0.6, ap[2] - b.cross * 0.32, ap[0] + 0.08, ap[1] + b.cross * 0.6 + 0.15, ap[2] + b.cross * 0.32);
      lancet(PI, 'brick', 'x-', u0, b.v, FLOOR, b.door[0], b.door[1], { point: 1, frame: TR, fw: 0.22 });
      // pilasters at the bay's edges, rising to small pinnacles
      for (const s of [-1, 1]) {
        const v = b.v + s * (b.w / 2 - 0.3);
        PI.box(TR, u0 - 0.3, FLOOR, v - 0.3, u0 + 0.05, H + 0.3, v + 0.3);
        pin(PI, W, u0 - 0.1, v, 0.25, H + 0.3, H + 0.9, 1.0);
      }
    }
    // the small niche in the middle gable and the name board over the main door
    PI.box('darkGlass', u0 - 0.1, 7.4, vc - 0.35, u0 - 0.05, 8.3, vc + 0.35);
    const lines = ['ST. THOMAS MOUNT', 'NATIONAL SHRINE BASILICA'];
    lines.forEach((t, i) => {
      const m = kit.textPanel(t, { height: 0.34, color: '#7a2a20', bg: null, glow: 0.4, weight: 'bold' });
      m.rotation.y = -Math.PI / 2;
      m.position.set(u0 - 0.12, 4.75 - i * 0.42, vc);
      m.scale.setScalar(Math.min(1, (wMid - 1.6) / (m.geometry as THREE.PlaneGeometry).parameters.width));
      inner.add(m);
    });
    // the plinth and a broad step before the front
    PI.box('stone', u0 - 2.6, loU, fv0 - 0.4, u0, FLOOR, fv1 + 0.4);
    PI.box('stone', u0 - 3.6, loU, vc - 4.5, u0 - 2.6, FLOOR - 0.2, vc + 4.5);
    // lamps either side of the front
    for (const s of [-1, 1]) {
      const v = vc + s * (fv1 - fv0) * 0.62;
      PI.add('darkSteel', new THREE.CylinderGeometry(0.07, 0.09, 4.0, 6).translate(u0 - 3.0, FLOOR + 2.0, v));
      PI.add('lamp', new THREE.SphereGeometry(0.26, 8, 6).translate(u0 - 3.0, FLOOR + 4.1, v));
    }
    const meshes = PI.build(inner);
    II.build(inner);
    if (meshes[W]) meshes[W].material = kit.lit(W, 0.55);
    if (meshes[TR]) meshes[TR].material = kit.lit(TR, 0.45);
    group.add(inner);
    // the "Doubting Thomas" group on its red pedestal before the front, on the axis
    const front = rot2([u0 - 15, vc], -th);
    {
      const [x, z] = front, y = G(x, z);
      P.box('templeRed', x - 1.1, y - 1.0, z - 1.1, x + 1.1, y + 1.6, z + 1.1);
      P.box('stone', x - 1.4, y - 1.0, z - 1.4, x + 1.4, y + 0.3, z + 1.4);
      statue(P, x - 0.35, z, y + 1.6, -Math.PI / 2 - th, { base: 0.35, die: 0.05, fig: 2.4, stone: 'templeRed', body: 'bronze' });
      statue(P, x + 0.35, z, y + 1.6, -Math.PI / 2 - th, { base: 0.35, die: 0.05, fig: 2.3, stone: 'templeRed', body: 'bronze' });
    }
    notes += 'The church on the outline w353687583 with its renovated front of three gables facing east onto the terrace; ';
  }

  // ================================================================ the three buildings beside the church, at their true size
  for (const id of [IDS.chapel, IDS.west, IDS.south]) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 3) continue;
    const r = clean(f.ring, 0.3);
    const H = f.bh ?? 6.2, FLOOR = 0.15;
    const lo = Math.min(...r.map(([x, z]) => G(x, z))) - 1.5;
    P.add('stone', prism(r, lo, FLOOR));
    P.add(W, prism(r, FLOOR, H));
    P.add('offwhite', prism(r, H, H + 0.06));
    const es = edgesOf(r);
    for (const e of es) {
      if (e.len < 0.8) continue;
      const rot = -Math.atan2(e.t[1], e.t[0]), mx = (e.a[0] + e.b[0]) / 2, mz = (e.a[1] + e.b[1]) / 2;
      P.add(W, new THREE.BoxGeometry(e.len, 0.75, 0.3).rotateY(rot).translate(mx - e.n[0] * 0.15, H + 0.35, mz - e.n[1] * 0.15));
      P.add(TR, new THREE.BoxGeometry(e.len + 0.1, 0.18, 0.4).rotateY(rot).translate(mx, H - 0.1, mz));
      if (e.len > 3) merlons(I, [e.a[0] - e.n[0] * 0.15, e.a[1] - e.n[1] * 0.15], [e.b[0] - e.n[0] * 0.15, e.b[1] - e.n[1] * 0.15], H + 0.72, 0.42, 0.9, litW, 0.45, 0.3);
    }
    // the Adoration Chapel's front: its longest edge facing north (+z here), onto the terrace where the stairway arrives
    const front = id === IDS.chapel ? es.filter((e) => e.n[1] > 0.7).sort((a, b) => b.len - a.len)[0] : undefined;
    for (const e of es) {
      if (e.len < 3.5 || e === front) continue;
      const k = Math.max(1, Math.floor(e.len / 3.6));
      for (let j = 0; j < k; j++) {
        const sAt = ((j + 0.5) * e.len) / k, x = e.a[0] + e.t[0] * sAt + e.n[0] * 0.05, z = e.a[1] + e.t[1] * sAt + e.n[1] * 0.05;
        const geo = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.5, 0), new THREE.Vector2(0.5, 0), new THREE.Vector2(0.5, 1.6),
          new THREE.Vector2(0.35, 1.95), new THREE.Vector2(0, 2.1), new THREE.Vector2(-0.35, 1.95), new THREE.Vector2(-0.5, 1.6)]));
        P.add('darkGlass', geo.rotateY(e.ang).translate(x, 2.0, z));
      }
    }
    if (front) {
      const e = front, c: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], at = (u: number, d = 0): V2 => [c[0] + e.t[0] * u + e.n[0] * d, c[1] + e.t[1] * u + e.n[1] * d];
      // a stepped gable rising over the parapet, with a round top and a red cross
      const sh = new THREE.Shape();
      const prof: [number, number][] = [[3.1, 0], [3.1, 0.9], [2.3, 0.9], [2.3, 1.7], [1.4, 1.7], [1.4, 2.4]];
      sh.moveTo(-3.1, 0);
      for (const [u, y] of prof) sh.lineTo(u, y);
      for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI; sh.lineTo(1.4 * Math.cos(a), 2.4 + 1.0 * Math.sin(a)); }
      for (const [u, y] of prof.slice(0, -1).reverse()) sh.lineTo(-u, y);
      sh.closePath();
      const [gx, gz] = at(0, -0.2);
      P.add(W, new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.1).rotateY(e.ang).translate(gx, H + 0.3, gz));
      const [cx, cz] = at(0, 0);
      P.add(RED, new THREE.BoxGeometry(0.16, 1.6, 0.16).translate(cx, H + 3.7 + 0.8, cz));
      P.add(RED, new THREE.BoxGeometry(0.9, 0.14, 0.16).rotateY(e.ang + Math.PI / 2).translate(cx, H + 3.7 + 1.05, cz));
      // the bronze relief over the middle of the front, the arched door to its side, pinnacles at the corners
      const [rx, rz] = at(0, 0.06);
      P.add('bronze', new THREE.PlaneGeometry(Math.min(6.4, e.len - 4), 2.0).rotateY(e.ang).translate(rx, 3.3, rz));
      P.add(TR, new THREE.PlaneGeometry(Math.min(6.4, e.len - 4) + 0.4, 2.4).rotateY(e.ang).translate(c[0] + e.n[0] * 0.04, 3.3, c[1] + e.n[1] * 0.04));
      const [dx, dz] = at(Math.min(5.0, e.len / 2 - 1.6), 0.06);
      P.add('brick', new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.8, 0), new THREE.Vector2(0.8, 0), new THREE.Vector2(0.8, 2.0),
        new THREE.Vector2(0.55, 2.45), new THREE.Vector2(0, 2.65), new THREE.Vector2(-0.55, 2.45), new THREE.Vector2(-0.8, 2.0)])).rotateY(e.ang).translate(dx, FLOOR, dz));
      for (const u of [-e.len / 2 + 0.3, e.len / 2 - 0.3]) { const [px, pz] = at(u, -0.15); pin(P, W, px, pz, 0.26, H + 0.3, H + 1.0, 1.2); }
      notes += 'the Adoration Chapel front on w353687584; ';
    }
  }

  // ================================================================ the stairway up the hill (w32553814)
  const stF = kit.feature(lm, IDS.steps);
  const line: V2[] = stF?.line && stF.line.length >= 2 ? stF.line : STEPS.map(([x, z]) => [x, z] as V2);
  {
    const width = 3.2, rise = 0.16, maxRun = 3.0, lift = 0.3;
    // walk up the line in small steps; a tread ends when the ground has risen (or fallen) by a riser, or after maxRun
    const pts: { p: V2; y: number }[] = [];
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.5));
      for (let k = i === 0 ? 0 : 1; k <= n; k++) {
        const p: V2 = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
        pts.push({ p, y: G(p[0], p[1]) });
      }
    }
    let treads = 0, s0 = 0, run = 0;
    for (let i = 1; i < pts.length; i++) {
      run += Math.hypot(pts[i].p[0] - pts[i - 1].p[0], pts[i].p[1] - pts[i - 1].p[1]);
      const dy = Math.abs(pts[i].y - pts[s0].y);
      if (dy < rise && run < maxRun && i < pts.length - 1) continue;
      const a = pts[s0].p, b = pts[i].p, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L > 0.05) {
        const y = pts[i].y + lift, rot = -Math.atan2(b[1] - a[1], b[0] - a[0]);
        P.add('stone', new THREE.BoxGeometry(L + 0.04, 1.3, width).rotateY(rot).translate((a[0] + b[0]) / 2, y - 0.65, (a[1] + b[1]) / 2));
        P.add(TR, new THREE.BoxGeometry(0.12, 0.06, width).rotateY(rot).translate(b[0], y + 0.01, b[1]));   // the nosing of the step
        treads++;
      }
      s0 = i; run = 0;
    }
    // low white side walls following the ground, both sides (mitred offsets of the line)
    const side = (sd: number): V2[] => line.map((p, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n: V2 = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
      return [p[0] + n[0] * sd * (width / 2 + 0.15), p[1] + n[1] * sd * (width / 2 + 0.15)];
    });
    for (const sd of [-1, 1]) groundWall(P, W, side(sd), G, { h: 0.85, t: 0.3, step: 3, sink: 0.8, cop: TR });
    // lamp posts on the left wall every 24 m
    let acc = 0, next = 12;
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (next <= acc + L) {
        const t = (next - acc) / L, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
        const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, px = x + nx * (width / 2 + 0.15), pz = z + nz * (width / 2 + 0.15), y = G(px, pz);
        P.add('darkSteel', new THREE.CylinderGeometry(0.06, 0.08, 3.6, 6).translate(px, y + 0.85 + 1.8, pz));
        P.add('lamp', new THREE.SphereGeometry(0.22, 8, 6).translate(px, y + 0.85 + 3.7, pz));
        next += 24;
      }
      acc += L;
    }
    const y0 = G(line[0][0], line[0][1]), y1 = G(line[line.length - 1][0], line[line.length - 1][1]);
    notes += `the stairway${stF ? ' w32553814' : ' (embedded copy)'} (${Math.round(acc)} m, ${treads} treads) climbs ${Math.round(y1 - y0)} m on the terrain; `;
  }

  // ================================================================ the hilltop terrace (r5282280): paving and a low parapet
  const ter = kit.feature(lm, IDS.terrace);
  if (ter?.ring && ter.ring.length >= 3) {
    const outer = clean(ter.ring, 0.3), holes = (ter.holes ?? []).map((h) => clean(h, 0.3)).filter((h) => h.length >= 3);
    drapeShape(P, 'weathered', outer, holes, G, { lift: 0.16, maxEdge: 4, drop: -0.9, skirt: 'stone' });
    // the parapet round the outer edge, open where the stairway comes up onto the terrace
    groundWall(P, W, outer, G, { h: 0.8, t: 0.28, step: 4, sink: 0.9, cop: TR, closed: true, skip: (p) => lineDist(p, [line]) < 3.2 });
    notes += 'the terrace r5282280 is paved over the terrain with a low parapet; ';
  }

  // ================================================================ the Calvary, statues and the survey mark (mapped points)
  const ptOf = (id: string): [number, number, number] => {
    const f = kit.feature(lm, id);
    if (f?.pt) return [f.pt[0], f.pt[1], G(f.pt[0], f.pt[1])];
    const [x, z, y] = PTS[id];
    return [x, z, onGrid(x, z) ? kit.groundAt(lm, x, z) : y];
  };
  {
    const [cx, cz, cy] = ptOf(IDS.calvary);
    // a stepped base with white pinnacles at its corners, the tall chequered pyramid and the crucifix with gilded figures
    P.box('stone', cx - 2.6, cy - 1.2, cz - 2.6, cx + 2.6, cy + 0.5, cz + 2.6);
    P.box(W, cx - 2.0, cy + 0.5, cz - 2.0, cx + 2.0, cy + 1.3, cz + 2.0);
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) pin(P, W, cx + sx * 1.8, cz + sz * 1.8, 0.22, cy + 1.3, cy + 2.2, 1.0);
    const H = 8.5, bands = 10;
    for (let k = 0; k < bands; k++) {
      const y0 = cy + 1.3 + (k * H) / bands, y1 = cy + 1.3 + ((k + 1) * H) / bands;
      const r0 = 1.4 * (1 - (k / bands) * 0.8), r1 = 1.4 * (1 - ((k + 1) / bands) * 0.8);
      P.add(k % 2 ? W : 'templeRed', flat(new THREE.CylinderGeometry(r1, r0, y1 - y0, 4, 1, true, Math.PI / 4).translate(cx, (y0 + y1) / 2, cz)));
    }
    crossBar(P, 'darkGranite', cx + 0.5, cy + 1.3 + H - 0.2, cz, 3.4, 0, 0.22);
    P.add('gold', new THREE.BoxGeometry(0.3, 1.5, 0.25).translate(cx + 0.68, cy + 1.3 + H + 1.6, cz));
    for (const dz of [-1.2, 1.2]) statue(P, cx + 1.5, cz + dz, cy + 1.3, Math.PI / 2, { base: 0.3, die: 0.1, fig: 1.6, stone: 'gold', body: 'gold' });
    const [mx, mz, my] = ptOf(IDS.monument);
    statue(P, mx, mz, my, Math.PI / 2, { base: 0.8, die: 1.2, fig: 2.0, stone: 'offwhite', body: 'white' });
    const [tx, tz, ty] = ptOf(IDS.teresa);
    statue(P, tx, tz, ty, Math.PI / 2, { base: 0.7, die: 0.9, fig: 1.8, stone: 'offwhite', body: 'white', head: 'white' });
    P.box('paintBlue', tx - 0.25, ty + 1.7 + 1.2, tz - 0.3, tx + 0.25, ty + 1.7 + 1.32, tz + 0.3);   // the blue border of her sari
    const [px, pz, py] = ptOf(IDS.pope);
    statue(P, px, pz, py, Math.PI / 2, { base: 0.8, die: 1.1, fig: 2.1, stone: 'offwhite', body: 'white', pose: 'raised' });
    const [gx, gz, gy] = ptOf(IDS.gts);
    P.box('granite', gx - 0.5, gy - 0.8, gz - 0.5, gx + 0.5, gy + 0.9, gz + 0.5);
    P.box('darkGranite', gx - 0.62, gy + 0.9, gz - 0.62, gx + 0.62, gy + 1.05, gz + 0.62);
  }

  const meshes = P.build(group);
  I.build(group);
  if (meshes[W]) meshes[W].material = kit.lit(W, 0.45);
  return {
    group,
    notes: notes + 'all from the record. Heights, the front and chapel details, the step size, walls, lamps, paving and the statues\' '
      + 'forms are illustrated from 2022 to 2025 photographs.',
  };
}
