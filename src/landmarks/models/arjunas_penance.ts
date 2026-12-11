// Arjuna's Penance (the Descent of the Ganges), Mamallapuram, 7th century (Mamalla Pallava): the giant open-air
// relief cut across the east face of two huge granite boulders, about 29 m long and 13 m high at its highest. The face
// is a near-vertical, fairly flat wall, leaning back a little, with a ragged top edge, split by a natural vertical
// cleft that the sculptors made the river Ganga (a cistern on top once sent water down it). Over a hundred figures,
// many life size, converge on the cleft in horizontal registers: gods and celestial couples flying in from both
// sides above; the Nagas and Naginis swimming up the cleft; ascetics, hunters and animals; at the lower left of the
// cleft a small Vishnu shrine with sages, and above it the emaciated ascetic (Arjuna or Bhagiratha) standing on one
// leg with his arms raised, Shiva beside him; at the lower right the almost life-size elephant family, the tusker
// leading with calves under him, and the cat standing on its hind legs in mock penance beside them. It faces east onto
// the street. Next to it on the street: the Krishna Mandapam (a Vijayanagara pillared hall built against the
// Govardhana relief) to the south, and the Panchapandava Mandapam cave front between them.
//
// WHAT THIS FILE OWNS (12 Nov): the relief, the Krishna Mandapam and the Panchapandava cave front, with their own rock
// faces, and the relief's kerb floodlights. The hill behind them (every mapped bare-rock outcrop), Krishna's Butter
// Ball, the Ganesha Ratha, the Rayala Gopuram and every other monument inside the fence are built by
// mamallapuram_hill.ts, which stops its rock at this relief's face (both files find the face with faceLine() in
// _mamalla.ts, from the same mapped data). Nothing is built twice.
//
// MAPPED (read from the record at build time): the relief's OSM point n353978523 (the face is centred on it and laid
// along the nearest edge of the mapped bare rock w443083328 / w443083317 / w443083333, which runs parallel to the street,
// about 19 degrees off due north); the Krishna Mandapam on its footprint w596118069 (the tiles drop it); the
// Panchapandava Mandapam cave front at its point n5679713257.
// ILLUSTRATED: the face's top outline and depth, the cleft's place along it (about 40 percent from the south end),
// the arrangement of the registers (the figures are low-relief stand-ins, not portraits), the elephants' sizes, the
// Mandapam's pillar rows and Govardhana panel, the cave's six pillars, and the night lighting.
// Sources: Wikipedia "Descent of the Ganges (Mahabalipuram)" (96 x 43 ft, two boulders, the cleft and cistern, the
// figures, the elephants with calves, the shrine, the cat, east facing); imp-art.org as quoted (29.26 m by 13.1 m at
// its highest); culturalsamvaad.com (almost life-size elephants); Wikipedia "Group of Monuments at Mahabalipuram"
// (Panchapandava cave: six pillars and two pilasters; Krishna Mandapa facade); puratattva.in "Krishna Mandapa" (late
// Vijayanagara pillared hall before the 29 x 12 ft relief, facing east).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { GB, Pal, type PMat, type UnitKind, type V2, type V3, faceFrame, hutRoof, place } from './_pallava';
import { faceLine, rockFace } from './_mamalla';

const RELIEF = 'n353978523';
const KRISHNA = 'w596118069';
const PANCHAPANDAVA = 'n5679713257';
/** the bare rock whose street edge the face follows */
const ROCKS = ['w443083328', 'w443083317', 'w443083333'];

/** the face's top edge from the south end (x along the face in metres, height): two boulders split by the cleft */
const SOUTH: V2[] = [[-14.6, 6.2], [-13.6, 8.4], [-12.4, 9.5], [-11.0, 10.2], [-9.6, 10.9], [-8.2, 11.0], [-6.8, 11.4],
  [-5.4, 11.1], [-4.4, 10.6], [-3.6, 10.2]];
const NORTH: V2[] = [[-2.3, 11.5], [-1.2, 12.2], [0.4, 12.6], [2.0, 13.0], [3.6, 13.1], [5.2, 12.8], [6.8, 12.9], [8.4, 12.3],
  [9.8, 11.6], [11.2, 10.6], [12.5, 9.3], [13.6, 7.8], [14.6, 6.0]];
const CLEFT: V2 = [-3.6, -2.3];
/** the face leans back about 4 degrees */
const LEAN = 0.07;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Pal(kit, 640);
  P.litStrength = 0.32;
  const gnd = (x: number, z: number) => kit.groundAt(lm, x, z);
  const east = kit.toLocal(lm, lm.x + 1, lm.z);
  // the relief is floodlit at night: its stone uses the kit's floodlit copies ("*")
  const rockMat = 'boulder', wall: PMat = 'weathered*', carved: PMat = 'boulder*', dark = 'darkGranite';

  // ------------------------------------------------------------------ where the face runs
  // the relief point, and the nearest edge of the mapped bare rock (it follows the street in front): the face's frame,
  // x along the face (north), +z out of it towards the street
  const pt = kit.feature(lm, RELIEF)?.pt ?? [0, 0];
  const { nrm, c } = faceLine(kit, lm, pt, ROCKS);
  const base0 = gnd(c[0], c[1]);
  const Mr = place(c[0], base0, c[1], Math.atan2(nrm[0], nrm[1]));

  // ------------------------------------------------------------------ the two boulders and the cleft
  const S = rockFace(P, wall, Mr, SOUTH, [1.8, 1.6, 0.7, 0.6], 15, 'weathered');
  const N = rockFace(P, wall, Mr, NORTH, [0.7, 0.6, 1.8, 1.8], 16, 'weathered');
  const rockAt = (x: number) => (x <= CLEFT[0] ? S : x >= CLEFT[1] ? N : null);
  const hAt = (x: number) => rockAt(x)?.h(x) ?? 0;
  const zAt = (x: number, y: number) => rockAt(x)?.z(x, y) ?? -0.7;
  const tilt = new THREE.Matrix4().makeRotationX(-Math.atan(LEAN));
  /** a low-relief figure block of height h standing d proud of the face; mirror faces it the other way */
  const fig = (kind: UnitKind, x: number, y: number, h: number, o: { mirror?: boolean; roll?: number; d?: number; w?: number; mat?: PMat; z?: number } = {}) => {
    const d = o.d ?? 0.34;
    const L = Mr.clone().multiply(place(x, y, zAt(x, y + h * 0.5) + d / 2 - 0.03 + (o.z ?? 0), o.mirror ? Math.PI : 0)).multiply(tilt);
    if (o.roll) L.multiply(new THREE.Matrix4().makeRotationZ(o.mirror ? -o.roll : o.roll));
    P.put(kind, o.mat ?? carved, L, 0, 0, 0, 0, h * (o.w ?? 1), h, d);
  };
  {
    // the dark fissure, the Nagas swimming up it with their hoods spread, the pool at its foot
    const xm = (CLEFT[0] + CLEFT[1]) / 2;
    P.box(dark, Mr, CLEFT[0] + 0.05, -0.5, -3.5, CLEFT[1] - 0.05, Math.min(S.h(CLEFT[0]), N.h(CLEFT[1])) - 0.4, -1.0);
    for (const [y, h] of [[1.7, 1.8], [3.9, 2.4], [6.6, 1.9], [8.6, 1.4]] as const) {
      const L = Mr.clone().multiply(place(xm, y, -0.78, 0));
      P.put('rNaga', carved, L, 0, 0, 0, 0, h * 0.9, h, 0.34);
    }
    const pool = new GB();
    pool.box(CLEFT[0] - 0.9, -0.6, -0.3, CLEFT[1] + 0.9, 0.45, 1.7);
    P.gb('granite', pool, Mr);
  }

  // ------------------------------------------------------------------ the elephant family at the lower right
  // carved deep, walking towards the cleft: the tusker leading, his mate behind, calves under them, a young one last
  const herd: { x: number; L: number; d: number; dz?: number }[] = [
    { x: 3.0, L: 5.6, d: 1.3 }, { x: 8.5, L: 5.0, d: 1.15 }, { x: 12.6, L: 2.8, d: 0.7 },
    { x: 2.2, L: 1.9, d: 0.6, dz: 1.0 }, { x: 4.3, L: 1.8, d: 0.6, dz: 1.0 }, { x: 8.0, L: 1.9, d: 0.6, dz: 0.9 },
  ];
  for (const e of herd) fig('rElephant', e.x, 0.02, e.L, { mirror: true, d: e.d, z: e.dz });
  // the cat on its hind legs in mock penance by the tusker's trunk, the mice about it
  fig('rCat', -1.55, 0.05, 1.3, { d: 0.4 });
  for (const [x, flip] of [[-1.95, false], [-1.15, true], [-0.85, true]] as const) fig('rBeast', x, 0.05, 0.28, { mirror: flip, d: 0.25 });

  // ------------------------------------------------------------------ the shrine with its sages, the ascetic above
  {
    const x = -6.0, z = zAt(x, 1.0) + 0.45;
    const M = Mr.clone().multiply(place(x, 0, z, 0));
    const g = new GB();
    g.box(-1.2, -0.3, -0.5, 1.2, 1.9, 0.45);
    P.gb(carved, g, M);
    hutRoof(P, carved, M, 2.4, 1.0, 1.9, 1.1, carved);
    P.box(dark, M, -0.55, 0.15, 0.44, 0.55, 1.45, 0.47);
    P.put('rSit', carved, M, 0, 0.2, 0.5, 0, 0.9, 1.05, 0.2);
    // sages seated by the river, a deer near them
    for (const sx of [-10.7, -9.6, -8.5, -4.3]) fig('rSit', sx, 0.08, 1.25);
    for (const sx of [-12.9, -11.8]) fig('rBeast', sx, 0.08, 0.95);
    // the ascetic standing on one leg with his arms raised, and Shiva beside him with a gana
    fig('rAscetic', -6.4, 3.4, 2.7, { d: 0.36 });
    fig('rStand', -4.8, 3.3, 2.9, { d: 0.36 });
    const arms = new GB();
    const sz = zAt(-4.8, 4.9) + 0.3;
    arms.seg([-5.05, 5.0, sz], [-5.6, 4.6, sz], 0.14, 0.11);
    arms.seg([-4.55, 5.0, sz], [-4.0, 5.5, sz], 0.14, 0.11);
    P.gb(carved, arms, Mr);
    fig('rSit', -3.95, 3.3, 0.95);
  }

  // ------------------------------------------------------------------ the registers converging on the cleft
  {
    /** a row of figures from x0 to x1 at height y: kinds cycle; flyers lean in towards the cleft */
    const row = (x0: number, x1: number, y: number, h: number, pitch: number, kinds: UnitKind[], keep?: (x: number) => boolean) => {
      let k = 0;
      for (let x = x0; x <= x1 + 1e-6; x += pitch) {
        const xx = x + P.r(-0.12, 0.12);
        if (xx > CLEFT[0] - 0.35 && xx < CLEFT[1] + 0.35) continue;
        if (y + h > hAt(xx) - 0.35 || (keep && !keep(xx))) continue;
        const kind = kinds[k++ % kinds.length];
        const toward = xx < CLEFT[0]; // left of the cleft: moving +x (native); right: mirrored
        const hh = h * P.r(0.88, 1.06);
        if (kind === 'rFly') {
          fig('rFly', xx, y + P.r(-0.1, 0.12), hh * 0.8, { mirror: !toward, roll: P.r(-0.12, 0.08), w: 1.25 });
          // celestial couples: a smaller partner behind and above
          if (P.rand() < 0.6) fig('rFly', xx + (toward ? -0.5 : 0.5), y + hh * 0.42, hh * 0.6, { mirror: !toward, roll: P.r(-0.1, 0.1), w: 1.2, d: 0.26 });
        } else if (kind === 'rBeast') fig('rBeast', xx, y, hh * 0.62, { mirror: !toward, w: 1.7 });
        else fig(kind, xx, y, hh);
      }
    };
    // left of the cleft: hunters and ascetics, then two bands of flying couples
    row(-13.8, -8.6, 3.35, 1.9, 1.1, ['rStand', 'rStand', 'rBeast', 'rStand']);
    row(-13.2, -4.1, 6.55, 1.75, 1.3, ['rFly']);
    row(-12.4, -4.2, 8.45, 1.65, 1.3, ['rFly']);
    row(-10.6, -4.4, 9.95, 1.1, 1.25, ['rFly']);
    // right of the cleft, above the herd: kinnaras, couples, ascetics and beasts, then gods and celestials in flight
    row(-1.7, 14.0, 5.0, 1.85, 1.1, ['rStand', 'rStand', 'rBeast', 'rStand', 'rSit']);
    row(-1.4, 13.4, 7.05, 1.75, 1.3, ['rFly']);
    row(-1.2, 12.6, 9.0, 1.7, 1.3, ['rFly']);
    row(-1.0, 10.6, 10.9, 1.5, 1.3, ['rFly']);
    // the sun at the top left
    const sun = new GB();
    sun.lathe([[0.001, 0], [0.6, 0], [0.6, 0.16], [0.001, 0.2]], 10);
    P.gb(carved, sun, Mr.clone().multiply(place(-13.0, 7.3, zAt(-13.0, 7.3), 0)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2)));
  }

  // ------------------------------------------------------------------ the Krishna Mandapam (late Vijayanagara hall)
  {
    const f = kit.feature(lm, KRISHNA);
    const F = faceFrame(f?.ring, east);
    if (F && f) {
      const y0 = gnd(F.x, F.z);
      const M = place(F.x, y0, F.z, F.face);
      const w = F.across, d = F.deep, h = 4.2;
      const g = new GB();
      g.box(-w / 2, -1.6, -d / 2, w / 2, 0.55, d / 2);           // plinth
      g.box(-w / 2 + 0.1, h - 0.45, -d / 2, w / 2 - 0.1, h, d / 2, true, true); // roof slab
      g.box(-w / 2 - 0.25, h - 0.6, -d / 2 - 0.1, w / 2 + 0.25, h - 0.42, d / 2 + 0.25, true, true); // eave
      g.box(-w / 2 + 0.15, h, -d / 2 + 0.15, w / 2 - 0.15, h + 0.45, -d / 2 + 0.45); // parapet at the back
      for (const sx of [-1, 1]) g.box(sx * w / 2 - 0.25, h, -d / 2 + 0.15, sx * w / 2 + 0.25, h + 0.45, d / 2 - 0.15);
      // three rows of square pillars with bracket capitals, the front row on rearing yalis
      for (const [rz, k] of [[d / 2 - 0.45, 6], [d / 2 - 2.7, 6], [d / 2 - 4.9, 4]] as const) {
        for (let i = 0; i < k; i++) {
          const x = -w / 2 + 0.5 + (i * (w - 1.0)) / (k - 1);
          g.box(x - 0.22, 0.55, rz - 0.22, x + 0.22, h - 0.75, rz + 0.22, false);
          g.frustum(x, rz, h - 0.75, h - 0.6, 0.44, 0.44, 0.9, 0.5, false);
        }
      }
      P.gb('granite', g, M);
      for (let i = 0; i < 6; i++) {
        const x = -w / 2 + 0.5 + (i * (w - 1.0)) / 5;
        P.put('vyala', 'weathered', M, x, 0.55, d / 2 - 0.22, 0, 0.55, 2.0, 0.7);
      }
      // the rock wall at the back with the Govardhana panel: Krishna holding up the hill over the herdsfolk and cattle
      rockFace(P, rockMat, M.clone().multiply(place(0, 0, -d / 2 + 0.05, 0)),
        [[-w / 2 - 2.5, 2.6], [-w / 4, 5.6], [w / 4, 6.2], [w / 2 + 2.5, 3.0]], [2.0, 2.2, 2.0, 2.2], 9);
      P.box(dark, M, -w / 2 + 0.3, 0.55, -d / 2 + 0.05, w / 2 - 0.3, h - 0.5, -d / 2 + 0.1);
      for (let i = 0; i < 9; i++) {
        const x = -w / 2 + 0.9 + (i * (w - 1.8)) / 8;
        const tall = i === 4;
        P.put(i % 3 === 1 ? 'rBeast' : 'rStand', 'weathered', M, x, 0.6, -d / 2 + 0.3, 0, tall ? 1.0 : i % 3 === 1 ? 1.3 : 0.8, tall ? 2.9 : i % 3 === 1 ? 0.8 : 1.6, 0.3);
      }
    }
  }

  // ------------------------------------------------------------------ the Panchapandava cave front, cut into the rock
  {
    const p = kit.feature(lm, PANCHAPANDAVA)?.pt;
    if (p) {
      // facing the street like the relief, on its own rock face
      const L = place(p[0] - nrm[0] * 1.0, gnd(p[0], p[1]), p[1] - nrm[1] * 1.0, Math.atan2(nrm[0], nrm[1]));
      const cave = rockFace(P, rockMat, L, [[-8.5, 3.5], [-5, 6.0], [0, 6.8], [5, 6.2], [8.5, 3.8]], [2.2, 2.2, 2.2, 2.2], 10);
      const zf = cave.z(0, 1.5);
      P.box(dark, L, -5.6, 0.2, zf - 2.5, 5.6, 3.6, zf + 0.04);
      P.box('granite', L, -6.0, 3.6, zf - 0.4, 6.0, 4.1, zf + 0.35);
      for (let i = 0; i < 6; i++) {
        const x = -4.6 + (i * 9.2) / 5;
        P.put('pillar', 'weathered', L, x, 0.2, zf + 0.05, 0, 0.75, 3.4, 0.75);
      }
      for (const sx of [-1, 1]) P.box('granite', L, sx * 5.75 - 0.25, 0.2, zf - 0.2, sx * 5.75 + 0.25, 3.6, zf + 0.3);
    }
  }

  // ------------------------------------------------------------------ floodlights at the kerb for the night
  {
    const toModel = (x: number, y: number, z: number): V3 => {
      const v = new THREE.Vector3(x, y, z).applyMatrix4(Mr);
      return [v.x, v.y, v.z];
    };
    for (const x of [-10, -1, 9]) {
      const q = toModel(x, 0, 6.0);
      const L = place(q[0], gnd(q[0], q[2]), q[2], Math.atan2(-nrm[0], -nrm[1]));
      P.box('darkSteel', L, -0.3, 0, -0.3, 0.3, 0.4, 0.2);
      P.box('floodlight', L, -0.26, 0.06, 0.2, 0.26, 0.36, 0.24);
    }
  }

  P.build(group);
  return {
    group,
    notes: 'Relief on the OSM point n353978523, laid along the mapped bare-rock edge facing the street; the Krishna Mandapam '
      + '(w596118069) and the Panchapandava cave point from OSM. The face outline, the registers of figures, the elephants and '
      + 'the Mandapam pillars are illustrated. The hill behind, the Butter Ball, the Ganesha Ratha and the Rayala Gopuram are '
      + 'built by the mamallapuram_hill model.',
  };
}
