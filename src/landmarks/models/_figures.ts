// Low-poly human figures for statues and sculpture groups (the Triumph of Labour's four labourers, standing leaders on
// pedestals), posed by their joints. Never loaded as a landmark.
//
//   figure(P, mat, body, o)   one figure from its joints: torso, neck and head, two arms and two legs as tapered tubes,
//                             feet, and dress ('bare', 'loin' for a tucked-up veshti, 'coat' for a long coat to the knees,
//                             'suit' for a jacket and trousers). The joints are in the figure's own frame (metres, +y up)
//                             and o.at places it (any THREE.Matrix4: turn, scale, move).
//   standing(pose, h)         ready-made joints for a standing statue facing +z, h tall: 'point' (right hand raised,
//                             pointing, a book in the left arm), 'akimbo' (right hand on the hip, left hand at the chest),
//                             'plain' (arms at the sides), 'namaste'.
//   boulder(P, mat, c, s, seed)  an irregular rock (a jittered icosahedron) of size s = [x, y, z] at c.
//
// A figure facing +z has its own left on +x. About 220 triangles each with the default 6-sided limbs.
import * as THREE from 'three';
import type { MatName } from '../kit';
import { Parts, flat, rng } from './_towers';
import { tube } from './_memorial';
import type { V3 } from './_saracenic';

export interface Body {
  /** pelvis centre and the base of the neck (centre of the shoulder line) */
  hip: V3; neck: V3;
  /** head centre (default: 0.2 m on along the spine from the neck) */
  head?: V3;
  /** unit vector to the figure's own left (default +x) */
  left?: V3;
  /** shoulder and hip half-widths (0.2, 0.11) */
  shoulder?: number; hipW?: number;
  /** elbow and hand, knee and foot */
  armL: [V3, V3]; armR: [V3, V3];
  legL: [V3, V3]; legR: [V3, V3];
  /** girth factor (1 = athletic) */
  bulk?: number;
}

export type Dress = 'bare' | 'loin' | 'coat' | 'suit';

const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul3 = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const norm3 = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** One posed figure. Every joint is transformed by o.at before it is built, so limbs keep their girth when moved. */
export function figure(P: Parts, mat: MatName, b: Body, o: { dress?: Dress; at?: THREE.Matrix4; cloth?: MatName; sides?: number } = {}) {
  const m = o.at ?? new THREE.Matrix4();
  const s = new THREE.Vector3().setFromMatrixScale(m).x;
  const T = (p: V3): V3 => new THREE.Vector3(...p).applyMatrix4(m).toArray() as V3;
  const k = (b.bulk ?? 1) * s, sides = o.sides ?? 6, cloth = o.cloth ?? mat, dress = o.dress ?? 'bare';
  const left = norm3(b.left ?? [1, 0, 0]);
  const spine = norm3(sub3(b.neck, b.hip));
  const head = b.head ?? add3(b.neck, mul3(spine, 0.2));
  const sh = b.shoulder ?? 0.2, hw = b.hipW ?? 0.11;
  const shL = add3(add3(b.neck, mul3(left, sh)), mul3(spine, -0.05)), shR = add3(add3(b.neck, mul3(left, -sh)), mul3(spine, -0.05));
  const hpL = add3(b.hip, mul3(left, hw)), hpR = add3(b.hip, mul3(left, -hw));
  const limb = (pts: V3[], r: number[], n = sides) => tube(P, mat, pts.map(T), r.map((x) => x * k), n);
  // torso: pelvis, waist, chest, shoulders
  const waist = lerp3(b.hip, b.neck, 0.35), chest = lerp3(b.hip, b.neck, 0.72);
  if (dress === 'suit' || dress === 'coat') tube(P, cloth, [b.hip, waist, chest, b.neck].map(T), [0.16, 0.16, 0.2, 0.13].map((x) => x * k), sides + 1);
  else limb([b.hip, waist, chest, b.neck], [0.15, 0.14, 0.19, 0.12], sides + 1);
  // neck and head
  limb([b.neck, lerp3(b.neck, head, 0.55)], [0.06, 0.055], 5);
  const hg = flat(new THREE.SphereGeometry(0.115, 7, 5)).scale(0.92, 1.08, 1.0);
  P.add(mat, hg.applyMatrix4(new THREE.Matrix4().makeTranslation(...head)).applyMatrix4(m));
  // arms (sleeves in the coat and suit)
  for (const [shp, arm] of [[shL, b.armL], [shR, b.armR]] as [V3, [V3, V3]][]) {
    if (dress === 'suit' || dress === 'coat') {
      tube(P, cloth, [shp, arm[0], lerp3(arm[0], arm[1], 0.85)].map(T), [0.07, 0.06, 0.055].map((x) => x * k), sides);
      limb([lerp3(arm[0], arm[1], 0.85), arm[1]], [0.04, 0.035], 4);
    } else limb([shp, arm[0], arm[1]], [0.065, 0.05, 0.04]);
  }
  // legs (trousers in the coat and suit) and feet; the figure's forward is left x up
  const f: V3 = norm3([-left[2], 0, left[0]]);
  for (const [hp, leg] of [[hpL, b.legL], [hpR, b.legR]] as [V3, [V3, V3]][]) {
    if (dress === 'suit' || dress === 'coat') tube(P, cloth, [hp, leg[0], leg[1]].map(T), [0.095, 0.075, 0.065].map((x) => x * k), sides);
    else limb([hp, leg[0], leg[1]], [0.09, 0.065, 0.05]);
    // the foot: a small block from the ankle forward, flat on the ground
    const toe = add3(leg[1], mul3(f, 0.17));
    const c = lerp3(leg[1], toe, 0.5);
    const g = new THREE.BoxGeometry(0.1, 0.07, 0.25);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(f[0], 0, f[2]).normalize());
    g.applyQuaternion(q).translate(c[0], leg[1][1] - 0.02, c[2]);
    P.add(mat, flat(g).applyMatrix4(m));
  }
  // dress
  if (dress === 'loin') {
    // a veshti tucked up: a short skirt round the hips, wider at its hem
    const top = add3(b.hip, mul3(spine, 0.06)), hem = add3(b.hip, mul3(spine, -0.24));
    tube(P, cloth, [top, hem].map(T), [0.17 * k, 0.2 * k], sides + 1);
  } else if (dress === 'coat') {
    // a long coat from the chest to the knees, flaring a little
    const knee = lerp3(lerp3(b.legL[0], b.legR[0], 0.5), b.hip, 0.1);
    tube(P, cloth, [chest, b.hip, knee].map(T), [0.205 * k, 0.215 * k, 0.25 * k], sides + 1);
  } else if (dress === 'suit') {
    // the jacket's skirt down over the hips
    tube(P, cloth, [chest, add3(b.hip, mul3(spine, -0.14))].map(T), [0.205 * k, 0.2 * k], sides + 1);
  }
}

/** Joints for a standing statue h metres tall, facing +z, feet on y = 0. */
export function standing(pose: 'point' | 'akimbo' | 'plain' | 'namaste', h = 1.8): Body {
  const s = h / 1.8;
  const S = (x: number, y: number, z: number): V3 => [x * s, y * s, z * s];
  const legs = { legL: [S(0.12, 0.5, 0.03), S(0.13, 0.06, 0)] as [V3, V3], legR: [S(-0.12, 0.5, 0.0), S(-0.13, 0.06, -0.03)] as [V3, V3] };
  const base = { hip: S(0, 0.95, 0), neck: S(0, 1.48, 0.01), head: S(0, 1.64, 0.02), ...legs };
  switch (pose) {
    case 'point':
      // the right arm raised forward and up, the index finger pointing; the left arm holds a book to the chest
      return { ...base, armR: [S(-0.27, 1.55, 0.12), S(-0.3, 1.82, 0.3)], armL: [S(0.26, 1.12, 0.06), S(0.12, 1.25, 0.18)] };
    case 'akimbo':
      // the right hand on the hip, the elbow out; the left hand at the chest
      return { ...base, armR: [S(-0.42, 1.12, -0.02), S(-0.17, 0.98, 0.04)], armL: [S(0.27, 1.12, 0.1), S(0.1, 1.3, 0.17)] };
    case 'namaste':
      return { ...base, armR: [S(-0.2, 1.15, 0.12), S(-0.02, 1.32, 0.2)], armL: [S(0.2, 1.15, 0.12), S(0.02, 1.32, 0.2)] };
    default:
      return { ...base, armR: [S(-0.25, 1.15, 0.0), S(-0.25, 0.85, 0.04)], armL: [S(0.25, 1.15, 0.0), S(0.25, 0.85, 0.04)] };
  }
}

/** An irregular boulder: a jittered icosahedron of size s = [x, y, z] centred at c (seeded, so stable). */
export function boulder(P: Parts, mat: MatName, c: V3, s: V3, seed = 3, detail = 1) {
  const g = new THREE.IcosahedronGeometry(0.5, detail);
  const R = rng(seed), pos = g.getAttribute('position') as THREE.BufferAttribute;
  // jitter shared vertices the same way: key by rounded position
  const seen = new Map<string, number>();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    let j = seen.get(key);
    if (j === undefined) { j = 0.82 + R() * 0.32; seen.set(key, j); }
    pos.setXYZ(i, pos.getX(i) * j, pos.getY(i) * j, pos.getZ(i) * j);
  }
  g.scale(s[0], s[1], s[2]).translate(c[0], c[1], c[2]);
  P.add(mat, flat(g));
}
