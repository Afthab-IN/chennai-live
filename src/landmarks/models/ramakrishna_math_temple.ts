// Sri Ramakrishna Math, Chennai (Mylapore), and its Universal Temple of Sri Ramakrishna, consecrated in February 2000.
// The temple faces west to Ramakrishna Math Road across a forecourt with a central lawn; it blends styles from across
// India: a Vijayanagar-style entrance gateway on the road, Kalinga-style pavilions beside the grand stairway, a Latin-
// cross prayer hall whose nave has a ribbed, pointed-arch vault with gables after the rock-cut Bhima Ratha, Gothic
// gables and Buddhist chaityas, domed corner towers and a central dome over the entrance, and over the sanctum a
// three-storeyed (tritala) tower of Tamil Nadu vimanas with corner kutas and Bengal-style bhadrasala pavilions, crowned
// by a dome with a steel lantern and a gilded kalasa, 102 ft (31 m) high. The walls are washed a pale salmon pink.
//
// MAPPED (read from the record at build time):
//   the Math's campus w208572071 (suppression "inside"); every OSM building and satellite footprint the tiles drop
//   for it, at its 2.5D height: the Universal Temple w208572072 (its footprint, 48 x 25 m, sets the temple's frame;
//   the hall's 13.2 m height is its eaves and parapet), and the campus buildings (the old shrine of 1917, the
//   Ramakrishnananda Mandapam, library, dispensary, bookshop, offices and monks' quarters are among them, built as
//   plain buildings on their footprints with the rooftop solar arrays seen in the imagery).
// ILLUSTRATED:
//   the temple's parts are proportioned from the Math's published figures and placed on the mapped footprint; the
//   gateway's place on the road on the temple's axis; the forecourt's lawn and paths; the detail of the towers,
//   domes and pavilions after photos; which campus building is which is not identified (all are plain blocks).
// FACTS USED (sources):
//   60 ft wide gateway "in the west" on the temple's centre line, Vijayanagar style; forecourt with a 30 ft lawn and
//   15 ft paths; grand stairway 16 ft wide, 24 steps; Kalinga-style pavilions beside it; prayer hall 60 x 110 ft on a
//   Latin-cross plan, at 10 ft above the paths; nave ceiling 42 ft, ribbed pointed-arch vault; gables 28 x 22 ft after
//   the Bhima Ratha, Gothic gables and chaityas; Garbha Mandira 39 ft square; tritala vimana with corner Karnakootas and
//   Bhadrasala / Bengal chandi-mandap towers, 102 ft high, a 5 ft stainless steel lantern and a 3 ft 6 in gold-coated
//   copper kalasa: chennaimath.org/universal-temple; consecration 2000 and the old temple of 1917:
//   chennaimath.org/old-shrine, indiancolumbusheritage.com (2023). Look (salmon-pink wash, two domed corner towers,
//   the central dome and lantern, the porch's arch and medallion, the stepped Kalinga pavilions, the pink gateway with
//   a parapet of kutas and a round medallion, floodlit at night): Wikimedia Commons "Universal Temple, Mylapore,
//   Chennai" (10 January 2009) and "The-Universal-Temple-Ramakrishna-Math-Chennai-India" (2026).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import { type V2, Temple, angleOf, ccw, compass, dirOf, kuduShape, orientedRect, place, sub } from './_dravidian';
import { bulb, chhatri, pidha, tileDrops } from './_citytemples';
import { Modern, block, solar } from './_modern';
import { rayToRing } from './_stadium';

const ID = { temple: 'w208572072', solar: ['w355608950', 'w364280094', 'w355677893'] };
const FT = 0.3048;
/** floor of the prayer hall (10 ft above the paths) */
const FLOOR = 10 * FT;
const WASH: MatName = 'pinkWash', TRIM: MatName = 'pinkStone', DOME: MatName = 'pinkStone';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2000);
  const M = new Modern(kit, lm, 2000);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[70, 65], [61, -5], [105, -10], [98, -50], [-17, -53], [-95, -48], [-81, 45], [10, 66]];
  site = ccw(site);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const notes: string[] = [];
  const drops = tileDrops(kit, lm);
  const fT = drops.find((f) => f.id === ID.temple) ?? kit.feature(lm, ID.temple);

  // ------------------------------------------------------------------ the Universal Temple on its footprint
  if (fT?.ring) {
    const C = compass(kit, lm, fT.ring);
    const R = orientedRect(ccw(fT.ring));
    const W = dirOf(C.west);
    const fd: V2 = R.u[0] * W[0] + R.u[1] * W[1] >= 0 ? R.u : [-R.u[0], -R.u[1]];
    const face = angleOf(fd), y0 = gy(fT);
    const TF = place(R.cx, R.cz, face, y0);
    universalTemple(T, TF, R.len, R.wid);
    // the gateway on the road, on the temple's axis (where the axis leaves the campus outline)
    const tg = rayToRing(site, R.cx, R.cz, fd[0], fd[1]);
    const L = R.len;
    const reach = Number.isFinite(tg) ? tg : L / 2 + 50;
    gateway(T, sub(TF, 0, 0, reach - 2.2, 0));
    forecourt(T, TF, L, R.wid, reach - 4);
    notes.push('the Universal Temple with its gateway, forecourt, stairway and Kalinga pavilions');
  }

  // ------------------------------------------------------------------ the campus buildings
  // (the satellite footprints round the foot of the stairway are the Kalinga pavilions and the stair walls, built above)
  const front = fT?.ring ? (() => {
    const R = orientedRect(ccw(fT.ring!)), W = dirOf(compass(kit, lm, fT.ring!).west);
    const fd: V2 = R.u[0] * W[0] + R.u[1] * W[1] >= 0 ? R.u : [-R.u[0], -R.u[1]];
    return (p: V2) => {
      const dz = (p[0] - R.cx) * fd[0] + (p[1] - R.cz) * fd[1], dx = (p[0] - R.cx) * fd[1] - (p[1] - R.cz) * fd[0];
      return Math.abs(dx) < R.wid / 2 + 2 && dz > R.len / 2 - 1 && dz < R.len / 2 + 14;
    };
  })() : () => false;
  for (const f of drops) {
    if (!f.ring || f.id === ID.temple) continue;
    if (f.k === 'footprint' && front(centroidOf(f.ring))) continue;
    const h = Math.max(3, f.bh ?? 6);
    const A = Math.abs(ringAreaOf(f.ring));
    block(M, f.ring, h, A < 60 ? 'house' : 'punchedOffice', { y0: gy(f), wall: A < 60 ? 'offwhite' : 'cream', plant: false, floor: 3.4 });
    if (ID.solar.includes(f.id)) solar(M, f.ring, gy(f) + h, { margin: 1.2, share: 0.75 });
  }
  notes.push('the campus buildings at their mapped heights, with the rooftop solar arrays');

  T.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: `Built ${notes.join(', ')}. The campus (w208572071), the temple's footprint (w208572072) and every campus building (at its 2.5D `
      + 'height) are mapped; the temple\'s parts follow the Math\'s published dimensions (102 ft vimana, 60 x 110 ft hall, 10 ft floor, 60 ft gateway) '
      + 'and photos, and the campus buildings are plain blocks whose uses are not identified.',
  };
}

function centroidOf(r: V2[]): V2 {
  return [r.reduce((a, p) => a + p[0], 0) / r.length, r.reduce((a, p) => a + p[1], 0) / r.length];
}

function ringAreaOf(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) a += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  return a / 2;
}

/**
 * The Universal Temple in its frame TF (front, the west face, looking to +z; L long, Wd wide, origin at the footprint's
 * centre on the ground).
 */
function universalTemple(T: Temple, TF: THREE.Matrix4, L: number, Wd: number) {
  const zF = L / 2, zR = -L / 2;
  const hallW = Math.min(Wd - 2, 60 * FT), naveW = hallW * 0.56;
  const frontD = 6.4, sancD = 39 * FT + 0.6, transD = 6.6;
  const zFront0 = zF - frontD, zTr1 = zR + sancD + transD, zTr0 = zR + sancD;
  const eave = 10.6, ridge = FLOOR + 42 * FT + 1.6;
  const glow = T.glow(0.5);

  // ---- the plinth (the hall floor 10 ft up) and the grand stairway (16 ft wide, 24 steps) to the porch
  T.box(TRIM, TF, -hallW / 2 - 0.3, -1.5, zR, hallW / 2 + 0.3, FLOOR, zF);
  T.box(TRIM, TF, -Wd / 2, -1.5, zFront0, Wd / 2, FLOOR, zF);
  T.box(TRIM, TF, -Wd / 2, -1.5, zTr0, Wd / 2, FLOOR, zTr1);
  T.box('white', TF, -Wd / 2 - 0.1, FLOOR - 0.25, zFront0 - 0.1, Wd / 2 + 0.1, FLOOR + 0.05, zF + 0.1);
  const sw = 16 * FT, nSteps = 24, run = 0.29, rise = FLOOR / nSteps;
  for (let k = 0; k < nSteps; k++) T.box('white', TF, -sw / 2, -0.5, zF + (nSteps - 1 - k) * run, sw / 2, rise * (k + 1), zF + (nSteps - k) * run);
  for (const xs of [-1, 1]) T.box(TRIM, TF, xs * (sw / 2 + 0.25) - 0.25, -0.5, zF, xs * (sw / 2 + 0.25) + 0.25, FLOOR + 0.9, zF + nSteps * run);

  // ---- the prayer hall: aisles with flat roofs and parapets, the nave's pointed vault, the transept
  T.box(WASH, TF, -hallW / 2, FLOOR, zTr1, hallW / 2, eave, zFront0);
  T.box('white', TF, -hallW / 2 - 0.35, eave, zTr1, hallW / 2 + 0.35, eave + 0.3, zFront0 + 0.1);
  T.box(WASH, TF, -Wd / 2 + 0.2, FLOOR, zTr0, Wd / 2 - 0.2, eave + 0.6, zTr1);
  T.box('white', TF, -Wd / 2 - 0.15, eave + 0.6, zTr0, Wd / 2 + 0.15, eave + 0.9, zTr1);
  // windows along the aisles (large ones below, small clerestory ones above), lit at night
  for (const xs of [-1, 1]) {
    const n = 7;
    for (let k = 0; k < n; k++) {
      const z = zTr1 + 1.2 + ((k + 0.5) * (zFront0 - zTr1 - 2.4)) / n;
      archWindow(T, sub(TF, xs * (hallW / 2 + 0.02), FLOOR + 1.0, z, xs * Math.PI / 2), 0.95, 2.0);
    }
  }
  // the nave's ribbed pointed-arch vault (Anjali mudra) along the hall, with Bhima-ratha gable ends
  pointedVault(T, TF, naveW + 0.8, eave + 0.3, ridge, zTr1 - 0.2, zFront0 + 0.4);
  // the transept's cross vault
  const TV = sub(TF, 0, 0, (zTr0 + zTr1) / 2, Math.PI / 2);
  pointedVault(T, TV, transD - 0.6, eave + 0.9, ridge - 1.2, -Wd / 2 + 0.4, Wd / 2 - 0.4);

  // ---- the front block: the porch with its arch and medallion, the two domed corner towers, the central dome
  const towerW = 5.4;
  T.box(WASH, TF, -Wd / 2 + towerW, FLOOR, zFront0, Wd / 2 - towerW, eave + 2.2, zF - 1.4);
  T.box('white', TF, -Wd / 2 + towerW - 0.2, eave + 2.2, zFront0 - 0.1, Wd / 2 - towerW + 0.2, eave + 2.55, zF - 1.25);
  const porchW = 28 * FT;
  T.box(WASH, TF, -porchW / 2, FLOOR, zF - 1.6, porchW / 2, eave + 3.4, zF);
  T.box('white', TF, -porchW / 2 - 0.3, eave + 3.4, zF - 1.75, porchW / 2 + 0.3, eave + 3.75, zF + 0.25);
  for (const xs of [-1, 1]) T.box(TRIM, TF, xs * porchW / 2 - 0.45, FLOOR, zF - 0.2, xs * porchW / 2 + 0.45, eave + 3.4, zF + 0.35);
  // the pointed arch of the porch, its door and the round medallion over it
  const Ma = sub(TF, 0, FLOOR, zF + 0.02);
  T.geo('white', new THREE.ExtrudeGeometry(pointedArch(5.4, 8.2), { depth: 0.12, bevelEnabled: false, curveSegments: 1 }), Ma);
  T.geo('black', new THREE.ShapeGeometry(pointedArch(3.6, 6.4), 1), sub(Ma, 0, 0, 0.14));
  T.quad('windowLit', Ma, [-1.1, 0, 0.16], [1.1, 0, 0.16], [1.1, 3.4, 0.16], [-1.1, 3.4, 0.16], [0, 0, 1]);
  const med = new THREE.TorusGeometry(1.15, 0.22, 4, 18);
  T.geo(TRIM, med, sub(TF, 0, FLOOR + 6.9, zF + 0.2));
  T.geo('gold', new THREE.CircleGeometry(0.85, 12), sub(TF, 0, FLOOR + 6.9, zF + 0.16));
  // the gable over the porch (28 x 22 ft, after the Bhima Ratha): a horseshoe kudu face
  T.geo(WASH, new THREE.ExtrudeGeometry(kuduShape(porchW, 22 * FT * 0.75, 8), { depth: 0.5, bevelEnabled: false, curveSegments: 1 }), sub(TF, 0, eave + 3.75, zF - 1.2));
  T.geo('white', new THREE.ShapeGeometry(kuduShape(porchW * 0.62, 22 * FT * 0.5, 7), 1), sub(TF, 0, eave + 4.0, zF - 0.68));
  // the corner towers: three stages with arched openings and round medallions, then a drum and a bulb dome
  for (const xs of [-1, 1]) {
    const cx = xs * (Wd / 2 - towerW / 2), Tt = sub(TF, cx, 0, zF - 1.4 - towerW / 2);
    T.box(WASH, Tt, -towerW / 2, FLOOR, -towerW / 2, towerW / 2, eave + 3.0, towerW / 2);
    for (const [y, h] of [[FLOOR + 3.4, 0.35], [eave - 0.4, 0.35], [eave + 3.0, 0.45]] as [number, number][]) T.box('white', Tt, -towerW / 2 - 0.2, y, -towerW / 2 - 0.2, towerW / 2 + 0.2, y + h, towerW / 2 + 0.2);
    for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const Fc = sub(Tt, 0, 0, 0, turn);
      archWindow(T, sub(Fc, 0, FLOOR + 0.6, towerW / 2 + 0.02), 1.3, 2.4);
      T.geo(TRIM, new THREE.TorusGeometry(0.7, 0.14, 4, 14), sub(Fc, 0, eave - 1.8, towerW / 2 + 0.06));
      archWindow(T, sub(Fc, 0, eave + 0.3, towerW / 2 + 0.02), 0.9, 1.9);
    }
    const yT = eave + 3.45;
    T.box(WASH, Tt, -towerW * 0.36, yT, -towerW * 0.36, towerW * 0.36, yT + 1.6, towerW * 0.36);
    T.box('white', Tt, -towerW * 0.4, yT + 1.6, -towerW * 0.4, towerW * 0.4, yT + 1.85, towerW * 0.4);
    bulb(T, DOME, sub(Tt, 0, yT + 1.85, 0), 2.1, 3.0, { finial: 1.3, sides: 14 });
    for (const zs of [-1, 1]) for (const xs2 of [-1, 1]) chhatri(T, sub(Tt, xs2 * (towerW / 2 - 0.45), eave + 3.45, zs * (towerW / 2 - 0.45)), 0.75, { body: 'white', dome: DOME });
  }
  // the central dome over the entrance bay, on a drum with arched lights, with its lantern
  const yD = eave + 2.55, Dc = sub(TF, 0, yD, zFront0 + 0.4);
  T.geo(WASH, new THREE.CylinderGeometry(3.0, 3.1, 2.4, 16, 1, false).translate(0, 1.2, 0), Dc);
  T.geo('white', new THREE.CylinderGeometry(3.3, 3.3, 0.3, 16, 1, false).translate(0, 2.55, 0), Dc);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    T.quad('windowLit', sub(Dc, Math.sin(a) * 3.12, 0, Math.cos(a) * 3.12, a), [-0.45, 0.5, 0], [0.45, 0.5, 0], [0.45, 1.9, 0], [-0.45, 1.9, 0], [0, 0, 1]);
  }
  const yL = bulb(T, DOME, sub(Dc, 0, 2.7, 0), 3.1, 4.2, { kind: 'round', finial: 0, sides: 16 });
  lantern(T, sub(Dc, 0, 2.7 + yL - 0.1, 0), 0.9, 1.4);
  // small chhatris along the front parapet
  for (const x of [-Wd / 2 + towerW + 1.2, Wd / 2 - towerW - 1.2]) chhatri(T, sub(TF, x, eave + 2.55, zF - 2.4), 1.1, { body: 'white', dome: DOME });

  // ---- the two Kalinga-style pavilions beside the stairway (prasad counters)
  for (const xs of [-1, 1]) {
    const Pk = sub(TF, xs * (sw / 2 + 4.2), 0, zF + 3.0);
    T.box(TRIM, Pk, -2.0, -0.5, -2.0, 2.0, 0.6, 2.0);
    T.box(WASH, Pk, -1.6, 0.6, -1.6, 1.6, 3.1, 1.6);
    T.quad('windowLit', Pk, [-0.7, 0.8, 1.62], [0.7, 0.8, 1.62], [0.7, 2.4, 1.62], [-0.7, 2.4, 1.62], [0, 0, 1]);
    pidha(T, sub(Pk, 0, 3.1, 0), { w: 4.0, h: 4.4, tiers: 4, mat: WASH, trim: 'white' });
  }

  // ---- the sanctum (Garbha Mandira, 39 ft square) and its tritala vimana, 102 ft to the kalasa
  const sq = 39 * FT, zs = zR + sq / 2 + 0.3, Sv = sub(TF, 0, 0, zs);
  T.box(WASH, Sv, -sq / 2, FLOOR, -sq / 2, sq / 2, eave + 1.4, sq / 2);
  T.box('white', Sv, -sq / 2 - 0.3, eave + 1.4, -sq / 2 - 0.3, sq / 2 + 0.3, eave + 1.75, sq / 2 + 0.3);
  for (const turn of [Math.PI / 2, Math.PI, -Math.PI / 2]) {
    // deva koshtas: niches on the outer faces
    const Fc = sub(Sv, 0, 0, 0, turn);
    for (const x of [-sq * 0.28, 0, sq * 0.28]) archWindow(T, sub(Fc, x, FLOOR + 1.2, sq / 2 + 0.02), 1.1, 2.6, 'paintMaroon');
  }
  const top = 102 * FT;
  let y = eave + 1.75;
  const tiers = [{ w: sq * 0.86, h: 3.6 }, { w: sq * 0.68, h: 3.1 }, { w: sq * 0.52, h: 2.7 }];
  for (const t of tiers) {
    T.box(WASH, Sv, -t.w / 2, y, -t.w / 2, t.w / 2, y + t.h * 0.78, t.w / 2);
    T.frustum('white', Sv, 0, 0, y + t.h * 0.78, y + t.h, t.w, t.w, t.w + 0.7, t.w + 0.7, true);
    // corner karnakootas and the central bhadrasala (Bengal chandi-mandap) on each face
    const ks = Math.max(0.9, t.h * 0.42), yy = y + t.h;
    for (const xs of [-1, 1]) for (const zs2 of [-1, 1]) T.inst('kuta', Sv, xs * (t.w / 2 - ks * 0.3), yy, zs2 * (t.w / 2 - ks * 0.3), 0, ks, ks * 1.1, ks, TRIM);
    for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const Fc = sub(Sv, 0, 0, 0, turn);
      T.inst('shala', Fc, 0, yy, t.w / 2 - ks * 0.25, 0, t.w * 0.34, ks * 1.0, ks * 0.9, TRIM);
      archWindow(T, sub(Fc, 0, y + 0.4, t.w / 2 + 0.02), Math.min(1.4, t.w * 0.16), t.h * 0.5);
    }
    y += t.h;
  }
  // the drum, the ribbed dome, the steel lantern (5 ft) and the gilded kalasa (3 ft 6 in)
  const lanternH = 5 * FT, kalasaH = 3.5 * FT;
  const domeH = top - y - 1.6 - lanternH - kalasaH;
  const rD = tiers[2].w * 0.46;
  T.geo(WASH, new THREE.CylinderGeometry(rD * 0.92, rD * 0.96, 1.5, 16, 1, false).translate(0, 0.75, 0), sub(Sv, 0, y, 0));
  T.geo('white', new THREE.CylinderGeometry(rD * 1.04, rD * 1.04, 0.2, 16, 1, false).translate(0, 1.6, 0), sub(Sv, 0, y, 0));
  y += 1.7;
  const yl = bulb(T, DOME, sub(Sv, 0, y, 0), rD, domeH, { kind: 'round', finial: 0, sides: 16 });
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const rib = new THREE.TorusGeometry(rD * 0.985, 0.09, 3, 10, Math.PI / 2).rotateZ(0).rotateY(a);
    T.geo('white', rib, sub(Sv, 0, y + 0.02, 0).multiply(new THREE.Matrix4().makeScale(1, domeH / rD, 1)));
  }
  y += yl;
  lantern(T, sub(Sv, 0, y - 0.15, 0), 0.75, lanternH);
  T.inst('kalasam', Sv, 0, y - 0.15 + lanternH, 0, 0, kalasaH * 0.62, kalasaH, kalasaH * 0.62, 'gold');
  T.glow(glow);
}

/** A pointed (Anjali mudra) vault w wide from z0 to z1 in frame M, springing at y0 to the ridge y1, with ribs and
 *  horseshoe gable ends after the Bhima Ratha. */
function pointedVault(T: Temple, M: THREE.Matrix4, w: number, y0: number, y1: number, z0: number, z1: number) {
  const K = 6, h = y1 - y0;
  // the profile: a pointed arch from the springing to the ridge
  const P: [number, number][] = [];
  for (let k = 0; k <= K; k++) {
    const t = k / K;
    P.push([(w / 2) * (1 - t), h * Math.sin((t * Math.PI) / 2) * (0.82 + 0.18 * t)]);
  }
  for (const xs of [-1, 1]) {
    for (let k = 0; k < K; k++) {
      const [xa, ya] = P[k], [xb, yb] = P[k + 1];
      T.quad(TRIM, M, [xs * xa, y0 + ya, z0], [xs * xb, y0 + yb, z0], [xs * xb, y0 + yb, z1], [xs * xa, y0 + ya, z1], [xs * (yb - ya), xa - xb, 0]);
    }
  }
  // ribs across the vault every 2.4 m
  const n = Math.max(2, Math.round((z1 - z0) / 2.4));
  for (let i = 0; i <= n; i++) {
    const z = z0 + ((z1 - z0) * i) / n;
    for (const xs of [-1, 1]) for (let k = 0; k < K; k++) {
      const [xa, ya] = P[k], [xb, yb] = P[k + 1];
      T.segment('white', M, [xs * xa * 1.01, y0 + ya + 0.05, z], [xs * xb * 1.01, y0 + yb + 0.05, z], 0.22, 0.22);
    }
  }
  // the gable ends: a pointed face with a horseshoe window
  for (const [z, s] of [[z0, -1], [z1, 1]] as [number, number][]) {
    const sh = new THREE.Shape();
    sh.moveTo(-w / 2, 0);
    for (const [x, yv] of P) sh.lineTo(-x, yv);
    for (let k = P.length - 2; k >= 0; k--) sh.lineTo(P[k][0], P[k][1]);
    sh.closePath();
    T.geo(WASH, new THREE.ShapeGeometry(sh, 1), sub(M, 0, y0, z, s > 0 ? 0 : Math.PI));
    T.geo('windowLit', new THREE.ShapeGeometry(kuduShape(w * 0.36, h * 0.6, 7), 1), sub(M, 0, y0 + h * 0.08, z + s * 0.05, s > 0 ? 0 : Math.PI));
  }
}

/** A pointed arch outline w wide and h tall, base on y = 0 (xy plane). */
function pointedArch(w: number, h: number): THREE.Shape {
  const sh = new THREE.Shape(), a = w / 2, spring = h - w * 0.75;
  sh.moveTo(-a, 0);
  sh.lineTo(-a, spring);
  for (let k = 1; k <= 6; k++) { const t = k / 6, ang = (t * Math.PI) / 2; sh.lineTo(-a + a * (1 - Math.cos(ang)) * 1.0, spring + (h - spring) * Math.sin(ang)); }
  for (let k = 5; k >= 0; k--) { const t = k / 6, ang = (t * Math.PI) / 2; sh.lineTo(a - a * (1 - Math.cos(ang)), spring + (h - spring) * Math.sin(ang)); }
  sh.lineTo(a, 0);
  sh.closePath();
  return sh;
}

/** An arched window (or niche, in mat) w wide and h tall on a wall facing +z of frame M, base at y = 0. */
function archWindow(T: Temple, M: THREE.Matrix4, w: number, h: number, mat: MatName = 'windowLit') {
  T.geo('white', new THREE.ShapeGeometry(pointedArch(w + 0.36, h + 0.3), 1), sub(M, 0, -0.15, 0.01));
  T.geo(mat, new THREE.ShapeGeometry(pointedArch(w, h), 1), sub(M, 0, 0, 0.03));
}

/** The steel lantern: a small open drum of posts with a cap, lit at night (frame M, base on y = 0). */
function lantern(T: Temple, M: THREE.Matrix4, r: number, h: number) {
  T.geo('steel', new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.15, 10, 1, false).translate(0, 0.07, 0), M);
  T.geo('lamp', new THREE.CylinderGeometry(r * 0.8, r * 0.8, h * 0.62, 10, 1, false).translate(0, 0.15 + h * 0.31, 0), M);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    T.box('steel', M, Math.sin(a) * r * 0.92 - 0.04, 0.15, Math.cos(a) * r * 0.92 - 0.04, Math.sin(a) * r * 0.92 + 0.04, 0.15 + h * 0.62, Math.cos(a) * r * 0.92 + 0.04);
  }
  T.geo('steel', new THREE.ConeGeometry(r * 1.05, h * 0.3, 10).translate(0, 0.15 + h * 0.62 + h * 0.15, 0), M);
}

/** The Vijayanagar-style entrance gateway in frame M (on the road, on the temple's axis, +z towards the road): 60 ft
 *  wide, two massive piers of clustered pilasters, the lintel, a parapet of kutas and a round medallion. */
function gateway(T: Temple, M: THREE.Matrix4) {
  const W = 60 * FT, open = 20 * FT, ph = 6.6, pd = 2.6;
  const prev = T.glow(0.55);
  for (const xs of [-1, 1]) {
    const x0 = xs * open / 2, x1 = xs * W / 2;
    T.box(TRIM, M, Math.min(x0, x1), -1.5, -pd / 2, Math.max(x0, x1), 0.6, pd / 2);
    // clustered pilasters, with a pedestrian opening in the outer half
    const n = 5;
    for (let k = 0; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n;
      T.box(WASH, M, x - 0.38, 0.6, -pd / 2, x + 0.38, ph, pd / 2);
      for (const y of [1.2, 3.0, 4.8]) T.box('white', M, x - 0.46, y, -pd / 2 - 0.08, x + 0.46, y + 0.3, pd / 2 + 0.08);
    }
    T.box(WASH, M, Math.min(x0, x1) + 0.3, 3.4, -pd / 2 + 0.2, Math.max(x0, x1) - 0.3, ph, pd / 2 - 0.2);
  }
  // the beam and cornice over the whole width, the parapet of kutas and the round medallion
  T.box(WASH, M, -W / 2 - 0.2, ph, -pd / 2 - 0.2, W / 2 + 0.2, ph + 1.1, pd / 2 + 0.2);
  T.frustum('white', M, 0, 0, ph + 1.1, ph + 1.5, W + 0.4, pd + 0.4, W + 1.2, pd + 1.2, true);
  const n = 11;
  for (let k = 0; k <= n; k++) {
    const x = -W / 2 + 0.5 + ((W - 1) * k) / n;
    if (Math.abs(x) < 1.6) continue;
    T.inst(k % 2 ? 'shala' : 'kuta', M, x, ph + 1.5, 0, 0, k % 2 ? 1.4 : 1.0, 1.1, 1.0, k % 2 ? WASH : 'white');
  }
  T.geo(TRIM, new THREE.TorusGeometry(1.3, 0.3, 4, 18), sub(M, 0, ph + 3.0, 0));
  T.geo('gold', new THREE.CircleGeometry(1.0, 14), sub(M, 0, ph + 3.0, 0.05));
  T.geo('gold', new THREE.CircleGeometry(1.0, 14), sub(M, 0, ph + 3.0, -0.05, Math.PI));
  T.box(WASH, M, -1.1, ph + 1.5, -0.4, 1.1, ph + 1.8, 0.4);
  // gate lamps
  for (const xs of [-1, 1]) T.box('lamp', M, xs * (open / 2 + 0.1) - 0.2, ph - 1.4, -pd / 2 - 0.3, xs * (open / 2 + 0.1) + 0.2, ph - 0.9, -pd / 2);
  T.glow(prev);
}

/** The forecourt between the gateway and the stairway (frame TF, front +z): red paved paths, the central lawn
 *  (30 ft wide) in a low white parapet, and lamp pedestals along it. `reach` is the gateway's distance from the centre. */
function forecourt(T: Temple, TF: THREE.Matrix4, L: number, _Wd: number, reach: number) {
  const z0 = L / 2 + 7.3, z1 = reach;
  if (z1 - z0 < 6) return;
  const lw = 30 * FT, pw = 15 * FT;
  T.box('terracotta', TF, -lw / 2 - pw, -0.3, z0, lw / 2 + pw, 0.08, z1);
  T.box('grass', TF, -lw / 2, -0.3, z0 + 3, lw / 2, 0.22, z1 - 3);
  for (const xs of [-1, 1]) {
    T.box('white', TF, xs * lw / 2 - 0.12, 0, z0 + 3, xs * lw / 2 + 0.12, 0.55, z1 - 3);
    const n = Math.max(2, Math.round((z1 - z0) / 8));
    for (let k = 0; k <= n; k++) {
      const z = z0 + 3 + ((z1 - z0 - 6) * k) / n;
      T.box('white', TF, xs * (lw / 2 + pw + 0.3) - 0.25, 0, z - 0.25, xs * (lw / 2 + pw + 0.3) + 0.25, 1.0, z + 0.25);
      T.box('lamp', TF, xs * (lw / 2 + pw + 0.3) - 0.2, 1.0, z - 0.2, xs * (lw / 2 + pw + 0.3) + 0.2, 1.45, z + 0.2);
    }
  }
  for (const zz of [z0 + 3, z1 - 3]) T.box('white', TF, -lw / 2, 0, zz - 0.12, lw / 2, 0.55, zz + 0.12);
}
