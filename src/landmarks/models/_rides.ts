// Shared ride parts for the theme parks (mgm_dizzee_world, vgp_universal_kingdom, wonderla_chennai), built on
// _modern.ts, _airport.ts, _zoo.ts and _leisure.ts (never edited here). Never loaded as a landmark.
//
// TRACKS
//   Track                            a coaster or slide centreline built piece by piece: smooth runs through control
//                                    points (banked into turns), vertical loops, corkscrews and zero-g rolls
//   sweep(M, mat, F, prof, o)        a profile (side, up offsets) swept along a track's frames (rails, spines, tubes)
//   coaster(M, F, o)                 a whole coaster on a track: 'inverted' (box spine over the rails, trains hanging,
//                                    side columns with arms) or 'sitdown' (two tube rails on a spine, columns below)
// WHEELS (the one moving part: the spokes turn in a 'beamRotor' group, the cabins stay level)
//   Wheel                            a giant wheel on A-frame legs or on a structure, lit rims, cabins; .animate
// FLAT AND TOWER RIDES (still, at rest)
//   waveSwinger, carousel, pirateShip, dropTower, booster (the windmill thrill ride), frisbee (giant pendulum),
//   kamikaze (two arms), spinner (cups, cars or balloons on arms round a hub), chairlift, monorail, kiddieTrain
// WATER
//   slideTube (closed or open slide along a 3D path, striped), slideTower, funnel (a slide's funnel or bowl),
//   racer (multi-lane mat racer), playStructure (a splash pad's play tower), lagoon (a raised play pool)
// ROOFS AND SMALL PARTS
//   tensile(M, ring, h, o)           a membrane roof draped over an outline along a height field
//   tent(M, c, r, h, o)              a peaked tent or umbrella on posts;  tents(M, pts, ...)  many of them
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import { Geo, material } from './_airport';
import { type Modern, type MKey, type V2, type V3, ringEdges, centreOf, inside } from './_modern';
import { drape } from './_airport';
import { flatGeo } from './_leisure';
import { zooHouse } from './_zoo';

// ================================================================================================== vectors

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const Y: V3 = [0, 1, 0];
export { add as v3add, sub as v3sub, mul as v3mul, norm as v3norm, cross as v3cross };

/** A unit horizontal vector at angle a (x towards cos a, z towards sin a). */
export const dirOf = (a: number): V2 => [Math.cos(a), Math.sin(a)];
/** The angle of a horizontal direction. */
export const angOf = (d: V2) => Math.atan2(d[1], d[0]);

// ================================================================================================== tracks

/** A point of a swept path: position, unit tangent, track up (towards the riders' heads), track side (t x u). */
export interface Frame { p: V3; t: V3; u: V3; s: V3 }

function lerpT(a: V3, b: V3, ta: number, tb: number, t: number): V3 {
  const d = tb - ta || 1e-6, f = (t - ta) / d;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}
/** Centripetal Catmull-Rom between p1 and p2 at t in 0..1 (no cusps or overshoot at uneven spacing). */
function catmull(p0: V3, p1: V3, p2: V3, p3: V3, t: number): V3 {
  const k = (a: V3, b: V3) => Math.max(1e-3, Math.sqrt(len(sub(b, a))));
  const t0 = 0, t1 = t0 + k(p0, p1), t2 = t1 + k(p1, p2), t3 = t2 + k(p2, p3);
  const tt = t1 + (t2 - t1) * t;
  const A1 = lerpT(p0, p1, t0, t1, tt), A2 = lerpT(p1, p2, t1, t2, tt), A3 = lerpT(p2, p3, t2, t3, tt);
  const B1 = lerpT(A1, A2, t0, t2, tt), B2 = lerpT(A2, A3, t1, t3, tt);
  return lerpT(B1, B2, t1, t2, tt);
}

/**
 * A coaster (or slide) centreline built piece by piece from a start point and heading. Runs pass smoothly through
 * control points and bank into turns; elements (loop, twist) add their own up vectors, so the track turns over.
 */
export class Track {
  readonly pts: V3[] = [];
  /** explicit up vectors (null: banked automatically) */
  readonly ups: (V3 | null)[] = [];
  private head: V3;
  constructor(start: V3, heading: V2, readonly bankK = 5) {
    this.pts.push(start);
    this.ups.push(null);
    this.head = norm([heading[0], 0, heading[1]]);
  }
  get end(): V3 { return this.pts[this.pts.length - 1]; }
  /** the current direction of travel */
  get dir(): V3 {
    const n = this.pts.length;
    if (n < 2) return this.head;
    return norm(sub(this.pts[n - 1], this.pts[n - 2]));
  }
  /** horizontal heading of the current direction */
  get flat(): V3 { const d = this.dir; const h = norm([d[0], 0, d[2]]); return len([d[0], 0, d[2]]) < 1e-3 ? this.head : h; }
  /** a smooth run through control points, a point every step metres */
  run(ctrl: V3[], step = 2.5): this {
    if (!ctrl.length) return this;
    const P0 = this.end, T = this.dir;
    const pts: V3[] = [sub(P0, mul(T, Math.max(3, len(sub(ctrl[0], P0)) * 0.6))), P0, ...ctrl];
    const n = pts.length;
    pts.push(add(pts[n - 1], sub(pts[n - 1], pts[n - 2])));
    for (let i = 1; i + 2 < pts.length; i++) {
      const L = len(sub(pts[i + 1], pts[i])), k = Math.max(1, Math.ceil(L / step));
      for (let j = 1; j <= k; j++) { this.pts.push(catmull(pts[i - 1], pts[i], pts[i + 1], pts[i + 2], j / k)); this.ups.push(null); }
    }
    return this;
  }
  /** a straight run to a point */
  line(to: V3, step = 4): this {
    const P0 = this.end, L = len(sub(to, P0)), k = Math.max(1, Math.ceil(L / step));
    for (let j = 1; j <= k; j++) { this.pts.push(lerpT(P0, to, 0, 1, j / k)); this.ups.push(null); }
    return this;
  }
  /**
   * A vertical loop r high (a teardrop a little narrower than tall) from the current point and heading, its exit
   * shifted sideways by lat metres (positive to the right of travel).
   */
  loop(r: number, lat = 2.5, n = 22): this {
    const P0 = this.end, d = this.flat, sR: V3 = norm(cross(d, Y));
    const a = r * 0.72, b = r;
    for (let k = 1; k <= n; k++) {
      const th = (k / n) * Math.PI * 2;
      const p = add(add(add(P0, mul(d, a * Math.sin(th))), mul(Y, b * (1 - Math.cos(th)))), mul(sR, lat * (k / n)));
      // inward normal of the ellipse in the (d, up) plane
      const up = norm(add(mul(d, -b * Math.sin(th)), mul(Y, a * Math.cos(th))));
      this.pts.push(p);
      this.ups.push(k === n ? null : up);
    }
    return this;
  }
  /**
   * A roll through turns x 360 degrees over L metres of travel: r > 0 a corkscrew round an axis r above the track
   * (the train rises over the top and comes down beside its entry), r = 0 an inline twist; hump lifts the middle
   * (zero-g roll). side = 1 rolls to the right, -1 to the left.
   */
  twist(L: number, o: { r?: number; hump?: number; turns?: number; side?: 1 | -1; n?: number } = {}): this {
    const P0 = this.end, d = this.flat, sR: V3 = norm(cross(d, Y));
    const r = o.r ?? 0, hump = o.hump ?? 0, turns = o.turns ?? 1, sd = o.side ?? 1, n = o.n ?? Math.max(10, Math.round(14 * turns));
    const lat = mul(sR, sd);
    for (let k = 1; k <= n; k++) {
      const f = k / n, ph = f * turns * Math.PI * 2;
      const axis = add(add(P0, mul(d, L * f)), mul(Y, r + hump * Math.sin(Math.PI * f)));
      const p = add(axis, add(mul(Y, -r * Math.cos(ph)), mul(lat, r * Math.sin(ph))));
      const up = norm(add(mul(Y, Math.cos(ph)), mul(lat, -Math.sin(ph))));
      this.pts.push(p);
      this.ups.push(k === n ? null : up);
    }
    return this;
  }
  /** the frames along the track, banked into turns where no up is given */
  frames(): Frame[] {
    const P = this.pts, n = P.length, out: Frame[] = [];
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
      const t = norm(sub(b, a));
      let u: V3;
      const e = this.ups[i];
      if (e) u = e;
      else {
        // bank towards the centre of the turn: the change in direction across this point
        let lean: V3 = [0, 0, 0];
        if (i > 0 && i < n - 1) {
          const t0 = norm(sub(P[i], P[i - 1])), t1 = norm(sub(P[i + 1], P[i]));
          const ds = (len(sub(P[i], P[i - 1])) + len(sub(P[i + 1], P[i]))) / 2 || 1;
          const kv = mul(sub(t1, t0), 1 / ds);
          lean = mul([kv[0], 0, kv[2]], this.bankK);
          const l = len(lean);
          if (l > 1.4) lean = mul(lean, 1.4 / l);
        }
        u = norm(add(Y, lean));
      }
      // orthogonalise the up against the tangent
      u = sub(u, mul(t, dot(u, t)));
      if (len(u) < 1e-4) u = norm(cross(t, [t[2], 0, -t[0]]));
      u = norm(u);
      out.push({ p: P[i], t, u, s: norm(cross(t, u)) });
    }
    return out;
  }
  get length(): number { let s = 0; for (let i = 1; i < this.pts.length; i++) s += len(sub(this.pts[i], this.pts[i - 1])); return s; }
}

/** A point on a frame: side offset x, up offset y. */
const at3 = (f: Frame, x: number, y: number): V3 => add(add(f.p, mul(f.s, x)), mul(f.u, y));

/**
 * Sweep a profile (points as [side, up] offsets) along frames: a closed tube, or an open profile drawn two-sided
 * (a half-pipe slide). Frames i0..i1 (default all).
 */
export function sweep(M: Modern, mat: MKey, F: Frame[], prof: V2[], o: { closed?: boolean; two?: boolean; i0?: number; i1?: number; mats?: MKey[]; band?: number } = {}) {
  const closed = o.closed ?? true, i0 = o.i0 ?? 0, i1 = Math.min(F.length - 1, o.i1 ?? F.length - 1);
  let cx = 0, cy = 0;
  for (const [x, y] of prof) { cx += x; cy += y; }
  cx /= prof.length; cy /= prof.length;
  const m = prof.length, ne = closed ? m : m - 1;
  for (let i = i0; i < i1; i++) {
    const A = F[i], B = F[i + 1];
    if (len(sub(B.p, A.p)) < 1e-3) continue;
    const mm = o.mats ? o.mats[Math.floor(i / (o.band ?? 1)) % o.mats.length] : mat;
    for (let j = 0; j < ne; j++) {
      const a = prof[j], b = prof[(j + 1) % m];
      const hint = add(mul(A.s, (a[0] + b[0]) / 2 - cx), mul(A.u, (a[1] + b[1]) / 2 - cy));
      M.G.quad(mm, at3(A, a[0], a[1]), at3(A, b[0], b[1]), at3(B, b[0], b[1]), at3(B, a[0], a[1]), hint, o.two);
    }
  }
}

/** A regular polygon profile of radius r (n sides) centred at (x, y). */
export function ringProfile(r: number, n = 6, x = 0, y = 0): V2[] {
  return Array.from({ length: n }, (_, k) => [x + Math.cos((k / n) * Math.PI * 2 + Math.PI / n) * r, y + Math.sin((k / n) * Math.PI * 2 + Math.PI / n) * r] as V2);
}

// ================================================================================================== coasters

export interface CoasterOpts {
  style: 'inverted' | 'sitdown';
  rail: MKey; spine?: MKey; support: MKey;
  /** ground height function */
  g: (x: number, z: number) => number;
  /** support spacing along the track (m), the lowest track height that gets a support */
  every?: number; minH?: number;
  /** frames that get no support (station, inside elements); places that must stay clear (kept 3 m away) */
  noSupport?: (i: number, f: Frame) => boolean;
  /** trains: frame indices where a train's first car sits, cars per train, car colours */
  trains?: number[]; cars?: number; car?: MKey; seat?: MKey;
  /** lit strips along the rails at night (null for none) */
  lit?: MKey | null;
}

/** Build a coaster's track, supports and trains along frames. Returns the number of supports. */
export function coaster(M: Modern, F: Frame[], o: CoasterOpts): number {
  const inv = o.style === 'inverted';
  if (inv) {
    // a box spine above two rails; the riders hang below
    sweep(M, o.spine ?? o.rail, F, [[-0.42, 0.25], [0.42, 0.25], [0.42, 1.05], [-0.42, 1.05]]);
    for (const sd of [-1, 1]) sweep(M, o.rail, F, ringProfile(0.16, 3, sd * 0.55, 0.05));
  } else {
    // two tube rails on cross ties and a spine tube below
    for (const sd of [-1, 1]) sweep(M, o.rail, F, ringProfile(0.14, 3, sd * 0.6, 0));
    sweep(M, o.spine ?? o.rail, F, ringProfile(0.3, 4, 0, -0.55));
  }
  if (o.lit) for (const sd of [-1, 1]) sweep(M, o.lit, F, [[sd * 0.7, inv ? 0.6 : -0.2], [sd * 0.72, inv ? 0.7 : -0.1]], { closed: false, two: true });
  // supports
  const every = o.every ?? 9, minH = o.minH ?? 2.4;
  const col = M.custom('rides:col', o.support, () => flatGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true).translate(0, 0.5, 0)));
  let acc = every * 0.5, ns = 0;
  for (let i = 1; i < F.length; i++) {
    acc += len(sub(F[i].p, F[i - 1].p));
    if (acc < every) continue;
    const f = F[i];
    if (o.noSupport?.(i, f)) continue;
    if (f.u[1] < 0.55) continue;
    const g = o.g(f.p[0], f.p[2]), h = f.p[1] - g;
    if (h < minH) continue;
    acc = 0;
    ns++;
    if (inv) {
      // a column beside the track rising past the spine, and an arm across to the spine's top
      const side: V3 = norm([f.s[0], 0, f.s[2]]);
      const off = 2.2, cp = add(f.p, mul(side, off)), top = f.p[1] + 1.6;
      M.put(col, cp[0], g - 0.6, cp[2], 0, 0.9, top - g + 0.6, 0.9);
      M.G.beam(o.support, [cp[0], top - 0.2, cp[2]], [f.p[0] + f.u[0] * 1.05, top - 0.2, f.p[2] + f.u[2] * 1.05], 0.6, 0.7);
      M.G.beam(o.support, [f.p[0] + f.u[0] * 1.05, top - 0.2, f.p[2] + f.u[2] * 1.05], at3(f, 0, 1.05), 0.45, 0.45);
    } else {
      const under = at3(f, 0, -0.7);
      if (h > 9) {
        // a pair of columns splayed across the track with a cross tie (Arrow's trestle legs)
        const side: V3 = norm([f.s[0], 0, f.s[2]]), spread = Math.min(3.2, 0.9 + h * 0.12);
        for (const sd of [-1, 1]) {
          const base = add([under[0], g - 0.6, under[2]], mul(side, sd * spread));
          M.G.beam(o.support, base, under, 0.42, 0.42);
        }
        const mid = g + (under[1] - g) * 0.5;
        M.G.beam(o.support, add([under[0], mid, under[2]], mul(side, -spread * 0.5)), add([under[0], mid, under[2]], mul(side, spread * 0.5)), 0.22, 0.22);
      } else M.put(col, under[0], g - 0.6, under[2], 0, 0.55, under[1] - g + 0.6, 0.55);
    }
  }
  // trains: cars set on the track frames
  if (o.trains?.length) {
    const car = M.custom(`rides:car:${o.style}`, o.car ?? 'paintYellow', () => {
      const g = inv ? new THREE.BoxGeometry(1.7, 1.25, 2.2).translate(0, -1.55, 0) : new THREE.BoxGeometry(1.7, 0.85, 2.0).translate(0, 0.65, 0);
      return flatGeo(g);
    });
    const seats = M.custom(`rides:seat:${o.style}`, o.seat ?? 'black', () => flatGeo(inv ? new THREE.BoxGeometry(1.8, 0.7, 0.5).translate(0, -0.8, -0.6) : new THREE.BoxGeometry(1.5, 0.6, 0.4).translate(0, 1.25, -0.7)));
    const mtx = new THREE.Matrix4();
    for (const start of o.trains) {
      let i = Math.max(1, Math.min(F.length - 2, start)), d = 0;
      for (let c = 0; c < (o.cars ?? 6); c++) {
        const f = F[i];
        // (side, up, back) is right-handed since side = t x u; the car is symmetric along its length
        mtx.makeBasis(new THREE.Vector3(...f.s), new THREE.Vector3(...f.u), new THREE.Vector3(-f.t[0], -f.t[1], -f.t[2])).setPosition(f.p[0], f.p[1], f.p[2]);
        M.I.put(car, mtx);
        M.I.put(seats, mtx);
        // step back about 2.6 m along the track for the next car
        d = 0;
        while (i > 1 && d < 2.6) { d += len(sub(F[i].p, F[i - 1].p)); i--; }
      }
    }
  }
  return ns;
}

// ================================================================================================== giant wheels

export interface WheelOpts {
  /** wheel radius and hub height above the ground at the centre (or an absolute hub level with base) */
  R: number; hub: number;
  /** number of cabins, rim width between the two rings */
  n?: number; w?: number;
  /** 'A': A-frame legs from the ground; 'none': mounted on a structure the caller builds */
  legs?: 'A' | 'none';
  rim?: MKey; spoke?: MKey; leg?: MKey; cabin?: MKey[];
  /** enclosed cabins (observation wheel) or open gondolas */
  closed?: boolean;
  /** lit LED rim at night */
  lit?: MKey | null;
  /** revolutions per minute (the wheel turns slowly) */
  rpm?: number;
  /** the cabins' material (tinted per cabin): 'glass@0.7' lights air-conditioned cabins at night */
  cabinMat?: MKey;
  /** ground under the wheel (absolute base level of the legs) */
  base?: number;
}

/**
 * A giant wheel standing at c with its face along the horizontal direction a (yaw: the angle of a), axle across it.
 * Static legs, hub and rims go into M; the spokes turn in a 'beamRotor' group and the cabins (one InstancedMesh,
 * kept level) ride round with them. Call attach(group) after M.build(group), and call animate every frame.
 */
export class Wheel {
  private rotor = new THREE.Group();
  private cabins: THREE.InstancedMesh | null = null;
  private a: V3; private b: V3; private hub: V3;
  private n: number; private w: number;
  private q = new THREE.Quaternion(); private axis: THREE.Vector3;
  private mtx = new THREE.Matrix4(); private v = new THREE.Vector3(); private one = new THREE.Vector3(1, 1, 1); private id = new THREE.Quaternion();
  private cabinDrop: number;
  constructor(private M: Modern, c: V2, yaw: number, readonly o: WheelOpts) {
    this.a = [Math.cos(yaw), 0, Math.sin(yaw)];
    this.b = [-Math.sin(yaw), 0, Math.cos(yaw)];
    const g0 = o.base ?? M.g(c[0], c[1]);
    this.hub = [c[0], g0 + o.hub, c[1]];
    this.n = o.n ?? 16;
    this.w = o.w ?? Math.max(1.6, o.R * 0.12);
    this.axis = new THREE.Vector3(...this.b);
    this.cabinDrop = o.closed ? 1.7 : 1.3;
    const R = o.R, w = this.w, rim0 = o.rim ?? 'white', rim: MKey = rim0.includes('@') ? rim0 : `${rim0}@0.3` as MKey, leg = o.leg ?? 'white';
    // the two rims (a circle turning about its own axis looks still, so the rims are static) and an LED ring
    const P = (th: number, r: number, side: number): V3 => add(add(add(this.hub, mul(this.a, Math.cos(th) * r)), mul(Y, Math.sin(th) * r)), mul(this.b, side));
    const seg = Math.max(16, Math.round(R * 1.4));
    for (let k = 0; k < seg; k++) {
      const t0 = (k / seg) * Math.PI * 2, t1 = ((k + 1) / seg) * Math.PI * 2;
      for (const sd of [-w / 2, w / 2]) {
        M.G.beam(rim, P(t0, R, sd), P(t1, R, sd), 0.32, 0.32);
        if (o.lit) M.G.beam(o.lit, P(t0, R + 0.3, sd), P(t1, R + 0.3, sd), 0.26, 0.26);
      }
      M.G.beam(rim, P(t0, R * 0.62, 0), P(t1, R * 0.62, 0), 0.18, 0.18);
    }
    // the hub drum and axle
    M.G.beam(o.spoke ?? 'steel', add(this.hub, mul(this.b, -w * 0.9)), add(this.hub, mul(this.b, w * 0.9)), 1.4, 1.4);
    if ((o.legs ?? 'A') === 'A') {
      // two A-frames, one each side of the wheel, with a tie across at mid height
      const gb = o.base ?? M.g(c[0], c[1]);
      const spread = R * 0.62, out = w / 2 + 0.9 + R * 0.08;
      for (const sd of [-1, 1]) {
        const top = add(this.hub, mul(this.b, sd * (w / 2 + 0.5)));
        for (const s2 of [-1, 1]) {
          const foot = add([c[0], gb - 0.6, c[1]], add(mul(this.a, s2 * spread), mul(this.b, sd * out)));
          M.G.beam(leg, foot, top, 0.55, 0.55);
        }
        const mid = (gb + this.hub[1]) * 0.5;
        M.G.beam(leg, add([c[0], mid, c[1]], add(mul(this.a, -spread * 0.5), mul(this.b, sd * (out + w / 2 + 0.5) / 2))),
          add([c[0], mid, c[1]], add(mul(this.a, spread * 0.5), mul(this.b, sd * (out + w / 2 + 0.5) / 2))), 0.3, 0.3);
      }
    }
  }
  /** Add the turning spokes and the cabins to the group (after M.build). */
  attach(group: THREE.Group, kitMat: (m: MKey) => THREE.Material) {
    const o = this.o, R = this.o.R, w = this.w;
    const G = new Geo(this.M.kit);
    // spokes from the hub to both rims (in the rotor's frame: x along a, y up, z along b)
    const ns = this.n;
    for (let k = 0; k < ns; k++) {
      const th = (k / ns) * Math.PI * 2;
      for (const sd of [-w / 2, w / 2]) G.beam(o.spoke ?? 'steel', [0, 0, sd * 0.6], [Math.cos(th) * R, Math.sin(th) * R, sd], 0.16, 0.16);
      // a cross brace between the rims at the cabin hanger
      G.beam(o.spoke ?? 'steel', [Math.cos(th) * R, Math.sin(th) * R, -w / 2], [Math.cos(th) * R, Math.sin(th) * R, w / 2], 0.2, 0.2);
    }
    // the rotor's own frame: its x along a, z along b
    const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(...this.a), new THREE.Vector3(0, 1, 0), new THREE.Vector3(...this.b));
    const inner = new THREE.Group();
    inner.quaternion.setFromRotationMatrix(basis);
    G.build(inner, { cast: true, receive: false });
    this.rotor.name = 'beamRotor';
    this.rotor.position.set(...this.hub);
    this.rotor.add(inner);
    group.add(this.rotor);
    // the cabins: one instanced unit kept level, coloured per cabin
    const cab = o.closed
      ? flatGeo(new THREE.CylinderGeometry(1.15, 1.15, 2.3, 8).translate(0, -this.cabinDrop, 0))
      : (() => { const parts = [new THREE.BoxGeometry(1.5, 1.0, 1.4).translate(0, -this.cabinDrop - 0.3, 0), new THREE.ConeGeometry(1.05, 0.6, 4).rotateY(Math.PI / 4).translate(0, -this.cabinDrop + 0.85, 0),
        new THREE.BoxGeometry(0.08, 1.4, 0.08).translate(0, -this.cabinDrop + 0.5, 0)].map(flatGeo); return this.M.kit.merge(parts); })();
    const mat = kitMat(o.cabinMat ?? (o.closed ? 'glass' : 'white'));
    const inst = new THREE.InstancedMesh(cab, mat, ns);
    const cols = (o.cabin ?? ['busRed', 'paintYellow', 'paintBlue', 'paintGreen']).map((m) => (kitMat(m) as THREE.MeshLambertMaterial).color);
    for (let k = 0; k < ns; k++) inst.setColorAt(k, o.closed ? new THREE.Color(1, 1, 1).lerp(cols[k % cols.length], 0.55) : cols[k % cols.length]);
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.castShadow = true;
    inst.receiveShadow = false;
    inst.name = 'wheelCabins';
    this.cabins = inst;
    this.place(0);
    inst.computeBoundingSphere();
    // the far version and the frustum test see a sphere round the whole wheel
    inst.boundingSphere = new THREE.Sphere(new THREE.Vector3(...this.hub), R + 3);
    group.add(inst);
  }
  private place(ang: number) {
    const inst = this.cabins;
    if (!inst) return;
    const R = this.o.R;
    for (let k = 0; k < this.n; k++) {
      const th = (k / this.n) * Math.PI * 2 + ang;
      const p = add(add(this.hub, mul(this.a, Math.cos(th) * R)), mul(Y, Math.sin(th) * R));
      this.mtx.compose(this.v.set(p[0], p[1], p[2]), this.id, this.one);
      inst.setMatrixAt(k, this.mtx);
    }
    inst.instanceMatrix.needsUpdate = true;
  }
  /** turn the wheel: rpm revolutions a minute */
  animate = (t: number) => {
    const ang = (t * (this.o.rpm ?? 0.8) * Math.PI * 2) / 60;
    this.q.setFromAxisAngle(this.axis, ang);
    this.rotor.quaternion.copy(this.q);
    // turning about b by ang carries a towards b x a (the up when a, up, b are right-handed): angles grow by ang
    const s = Math.sign(dot(cross(this.b, this.a), Y)) || 1;
    this.place(ang * s);
  };
}

// ================================================================================================== flat and tower rides

/** A round base platform with a step: r radius, top at y + h. */
export function platform(M: Modern, c: V2, r: number, h: number, mat: MKey = 'concrete', sides = 16, y?: number) {
  const g = y ?? M.g(c[0], c[1]);
  M.G.post(mat, c[0], c[1], g - 0.6, g + h, r, r, sides);
}

/** A coloured cone roof in alternating sectors (carousels, swing rides), base radius r at y, rising rise. */
export function stripedCone(M: Modern, c: V2, y: number, r: number, rise: number, mats0: MKey[], n = 16, valance?: MKey) {
  // fairground canopies glow softly in their own colours at night (strings of bulbs)
  const mats = mats0.map((m) => (m.includes('@') ? m : (`${m}@0.35` as MKey)));
  const top: V3 = [c[0], y + rise, c[1]];
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2;
    const p0: V3 = [c[0] + Math.cos(a0) * r, y, c[1] + Math.sin(a0) * r], p1: V3 = [c[0] + Math.cos(a1) * r, y, c[1] + Math.sin(a1) * r];
    M.G.triF(mats[k % mats.length], p0, p1, top, [Math.cos((a0 + a1) / 2), 1.2, Math.sin((a0 + a1) / 2)]);
    M.G.triF(mats[k % mats.length], p0, p1, top, [0, -1, 0]);
    if (valance) M.G.quad(valance, [p0[0], y - 0.7, p0[2]], [p1[0], y - 0.7, p1[2]], p1, p0, [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)], true);
  }
}

/** A wave swinger: a tower with a striped canopy and chairs hanging on chains round it (at rest). */
export function waveSwinger(M: Modern, c: V2, o: { h?: number; R?: number; n?: number; canopy?: MKey[]; pole?: MKey; seat?: MKey; lit?: MKey | null } = {}) {
  const g = M.g(c[0], c[1]), h = o.h ?? 9.5, R = o.R ?? 6.5, n = o.n ?? 24;
  platform(M, c, R + 2.5, 0.5, 'concrete', 20);
  M.G.post(o.pole ?? 'steel', c[0], c[1], g, g + h, 1.1, 0.7, 8);
  stripedCone(M, c, g + h, R, 2.2, o.canopy ?? ['paintBlue', 'white'], 16, o.lit ?? 'sign');
  M.G.post('gold', c[0], c[1], g + h + 2.1, g + h + 3.2, 0.25, 0.05, 6);
  const chain = M.unit('box', 'darkSteel'), seat = M.unit('box', o.seat ?? 'paintYellow');
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, x = c[0] + Math.cos(a) * R * 0.9, z = c[1] + Math.sin(a) * R * 0.9;
    M.put(chain, x, g + 2.6, z, 0, 0.05, h - 2.7, 0.05);
    M.put(seat, x, g + 2.0, z, -a, 0.55, 0.6, 0.55);
  }
}

/** A carousel: a round platform, a centre column, a striped cone roof with a lit valance, horses on poles. */
export function carousel(M: Modern, c: V2, r: number, o: { roof?: MKey[]; floor?: MKey; post?: MKey; horses?: number; h?: number; lit?: MKey } = {}) {
  const g = M.g(c[0], c[1]), h = o.h ?? 4.2;
  platform(M, c, r, 0.7, o.floor ?? 'bronze', 20);
  M.G.post(o.post ?? 'gold', c[0], c[1], g + 0.7, g + h, r * 0.22, r * 0.22, 10);
  stripedCone(M, c, g + h, r + 0.4, r * 0.45, o.roof ?? ['red', 'gold'], 20, o.lit ?? 'sign');
  M.G.post('gold', c[0], c[1], g + h + r * 0.45 - 0.2, g + h + r * 0.45 + 0.9, 0.2, 0.05, 6);
  const pole = M.unit('box', 'gold'), horse = M.unit('box', 'white');
  const nh = o.horses ?? Math.round(r * 2.5);
  for (let k = 0; k < nh; k++) {
    const a = (k / nh) * Math.PI * 2, rr = r * (k % 2 ? 0.62 : 0.82), x = c[0] + Math.cos(a) * rr, z = c[1] + Math.sin(a) * rr;
    M.put(pole, x, g + 0.7, z, 0, 0.06, h - 0.7, 0.06);
    M.put(horse, x, g + 1.4 + (k % 3) * 0.2, z, -a + Math.PI / 2, 1.3, 0.7, 0.35);
  }
}

/** A pirate ship: two A-frames carrying the pivot, hanger arms and a boat hull with a mast, hanging at rest. */
export function pirateShip(M: Modern, c: V2, yaw: number, o: { L?: number; h?: number; hull?: MKey; trim?: MKey; frame?: MKey; swing?: number } = {}) {
  const g = M.g(c[0], c[1]), L = o.L ?? 15, h = o.h ?? 13, W = 4.2;
  const a: V3 = [Math.cos(yaw), 0, Math.sin(yaw)], b: V3 = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const C: V3 = [c[0], g, c[1]], piv = add(C, mul(Y, h));
  const frame = o.frame ?? 'darkSteel';
  for (const sd of [-1, 1]) {
    const top = add(piv, mul(b, sd * (W / 2 + 0.8)));
    for (const s2 of [-1, 1]) M.G.beam(frame, add(C, add(mul(a, s2 * h * 0.55), mul(b, sd * (W / 2 + 2.2)))), top, 0.6, 0.6);
  }
  M.G.beam(frame, add(piv, mul(b, -(W / 2 + 1))), add(piv, mul(b, W / 2 + 1)), 0.7, 0.7);
  // the swing: rotate everything below the pivot about b
  const sw = o.swing ?? 0;
  const rot = (v: V3): V3 => { const along = dot(v, a), up = v[1]; return add(add(mul(a, along * Math.cos(sw) - up * Math.sin(sw)), mul(Y, along * Math.sin(sw) + up * Math.cos(sw))), mul(b, dot(v, b))); };
  const hullY = -h + 3.2;
  for (const sd of [-1, 1]) for (const s2 of [-0.3, 0.3]) M.G.beam(frame, piv, add(piv, rot(add(mul(a, s2 * L), add(mul(Y, hullY + 1.6), mul(b, sd * (W / 2 - 0.3)))))), 0.35, 0.35);
  // the hull: a pointed boat in plan, raised at bow and stern
  const N = 8, ring: V3[] = [], top: V3[] = [];
  for (let k = 0; k <= N; k++) {
    const f = -1 + (2 * k) / N, half = (W / 2) * Math.sqrt(Math.max(0, 1 - f ** 6)), rise = 1.2 * f * f;
    ring.push(add(mul(a, f * L / 2), add(mul(Y, hullY - 0.4 + rise * 0.6), mul(b, half))));
    top.push(add(mul(a, f * L / 2), add(mul(Y, hullY + 1.2 + rise), mul(b, half))));
  }
  const hull = o.hull ?? 'brick', trim = o.trim ?? 'gold';
  for (const sd of [1, -1]) for (let k = 0; k < N; k++) {
    const p0 = add(piv, rot(mirror(ring[k], b, sd))), p1 = add(piv, rot(mirror(ring[k + 1], b, sd)));
    const q0 = add(piv, rot(mirror(top[k], b, sd))), q1 = add(piv, rot(mirror(top[k + 1], b, sd)));
    M.G.quad(hull, p0, p1, q1, q0, mul(b, sd), true);
    M.G.beam(trim, q0, q1, 0.25, 0.25);
  }
  // the deck and the mast with a flag
  const d0 = add(piv, rot(add(mul(Y, hullY + 0.9), mul(a, -L * 0.45)))), d1 = add(piv, rot(add(mul(Y, hullY + 0.9), mul(a, L * 0.45))));
  M.G.beam('bronze', d0, d1, W * 0.85, 0.3);
  const m0 = add(piv, rot(mul(Y, hullY + 1))), m1 = add(piv, rot(mul(Y, hullY + 1 + 5.5)));
  M.G.beam('bronze', m0, m1, 0.3, 0.3);
  M.G.quad('black', m1, add(m1, add(mul(a, 1.6), mul(Y, -0.2))), add(m1, add(mul(a, 1.6), mul(Y, -1.2))), add(m1, mul(Y, -1.0)), b, true);
  M.G.post('concrete', c[0], c[1], g - 0.5, g + 0.3, L * 0.45, L * 0.45, 12);
}
function mirror(v: V3, b: V3, sd: number): V3 { if (sd > 0) return v; const k = dot(v, b); return sub(v, mul(b, 2 * k)); }

/** A drop tower: a square mast in coloured bands, the seat ring at rest at the foot, a cap. */
export function dropTower(M: Modern, c: V2, h: number, o: { mats?: MKey[]; ring?: MKey; side?: number; lit?: MKey | null } = {}) {
  const g = M.g(c[0], c[1]), s = o.side ?? 2.6, mats = o.mats ?? ['white', 'busRed'];
  const bands = Math.max(2, Math.round(h / 7));
  for (let k = 0; k < bands; k++) {
    const y0 = g - (k === 0 ? 0.8 : 0) + (h * k) / bands, y1 = g + (h * (k + 1)) / bands;
    M.G.box(mats[k % mats.length], c[0], (y0 + y1) / 2, c[1], s, y1 - y0, s);
  }
  M.G.post(o.ring ?? 'paintYellow', c[0], c[1], g + 1.4, g + 3.0, s * 1.6, s * 1.6, 8);
  M.G.post('darkSteel', c[0], c[1], g + 3.0, g + 3.4, s * 1.3, s * 1.0, 8);
  M.G.box('darkSteel', c[0], g + h + 1.0, c[1], s * 1.5, 2.0, s * 1.5);
  if (o.lit !== null) M.G.box(o.lit ?? 'sign', c[0], g + h + 2.2, c[1], s * 1.2, 0.4, s * 1.2);
  M.G.post('concrete', c[0], c[1], g - 0.5, g + 0.4, s * 2.6, s * 2.6, 8);
}

/** The windmill thrill ride (a Booster-type ride): a tapered mast, a long arm turning in the vertical plane at a,
 * a four-seat gondola at each end. angle is the arm's tilt from horizontal. */
export function booster(M: Modern, c: V2, yaw: number, o: { mast: number; arm: number; angle: number; mat?: MKey; arm2?: MKey; gond?: MKey; lit?: MKey | null }) {
  const g = M.g(c[0], c[1]), a: V3 = [Math.cos(yaw), 0, Math.sin(yaw)], b: V3 = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const hub: V3 = [c[0], g + o.mast, c[1]], mat = o.mat ?? 'paintYellow';
  // four legs splayed into a mast
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.G.beam(mat, add([c[0], g - 0.6, c[1]], add(mul(a, u * 4.5), mul(b, v * 4.5))), add([c[0], g + o.mast * 0.3, c[1]], add(mul(a, u * 0.9), mul(b, v * 0.9))), 0.55, 0.55);
  M.G.post(mat, c[0], c[1], g + o.mast * 0.3 - 0.5, g + o.mast, 1.15, 0.8, 8);
  M.G.beam('darkSteel', add(hub, mul(b, -0.5)), add(hub, mul(b, 2.3)), 1.8, 1.8);
  const dir = add(mul(a, Math.cos(o.angle)), mul(Y, Math.sin(o.angle))), off = mul(b, 1.6);
  const e0 = add(add(hub, off), mul(dir, -o.arm / 2)), e1 = add(add(hub, off), mul(dir, o.arm / 2));
  M.G.beam(o.arm2 ?? 'busRed', e0, e1, 1.0, 1.3);
  if (o.lit) M.G.beam(o.lit, add(e0, mul(b, 0.55)), add(e1, mul(b, 0.55)), 0.12, 0.12);
  for (const e of [e0, e1]) {
    const q = add(e, mul(b, 1.6));
    M.G.beam('darkSteel', e, q, 0.5, 0.5);
    // a cross of four seats round a short axle
    for (const k of [0, 1]) M.G.beam(o.gond ?? 'paintBlue', add(q, mul(k ? Y : a, -1.5)), add(q, mul(k ? Y : a, 1.5)), 1.0, 1.0);
  }
  M.G.post('concrete', c[0], c[1], g - 0.4, g + 0.5, 7, 7, 8);
}

/**
 * A long arm turning in a vertical plane on a mast (a Space Roller type ride): a seat ring at one end that spins on
 * its own axis, a counterweight at the other. The arm is posed at `angle` from horizontal (the ring end `ringEnd`:
 * +1 the end towards a, -1 the other), seen as the imagery caught it.
 */
export function armRing(M: Modern, c: V2, yaw: number, o: { mast: number; arm: number; angle: number; ringEnd?: 1 | -1; mast2?: MKey; arm2?: MKey; ring?: MKey; seat?: MKey; seats?: number; lit?: MKey | null }) {
  const g = M.g(c[0], c[1]), a: V3 = [Math.cos(yaw), 0, Math.sin(yaw)], b: V3 = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const mast = o.mast2 ?? 'offwhite', hub: V3 = [c[0], g + o.mast, c[1]];
  // an A-frame mast across the arm's plane, braced, on a round base
  for (const sd of [-1, 1]) {
    M.G.beam(mast, add([c[0], g - 0.6, c[1]], mul(b, sd * 6.5)), add(hub, mul(b, sd * 1.6)), 1.1, 1.1);
    M.G.beam(mast, add([c[0], g - 0.6, c[1]], add(mul(b, sd * 3.5), mul(a, 4))), add(hub, mul(b, sd * 1.4)), 0.6, 0.6);
  }
  M.G.beam('darkSteel', add(hub, mul(b, -2.2)), add(hub, mul(b, 2.2)), 1.6, 1.6);
  const re = o.ringEnd ?? 1, d = add(mul(a, Math.cos(o.angle) * re), mul(Y, -Math.sin(o.angle)));
  const ringP = add(hub, mul(d, o.arm / 2)), cw = add(hub, mul(d, -o.arm / 2));
  M.G.beam(o.arm2 ?? 'busRed', cw, ringP, 1.1, 1.5);
  if (o.lit) M.G.beam(o.lit, add(cw, mul(b, 0.6)), add(ringP, mul(b, 0.6)), 0.14, 0.14);
  M.G.box('darkSteel', cw[0], cw[1], cw[2], 2.6, 2.6, 2.6, -yaw);
  // the seat ring: a hub disc across the arm and seats round its rim, facing out
  const rn = norm(cross(d, b)), rr = 2.7, ns = o.seats ?? 20;
  const ringMat = o.ring ?? 'darkSteel';
  for (let k = 0; k < 12; k++) {
    const t0 = (k / 12) * Math.PI * 2, t1 = ((k + 1) / 12) * Math.PI * 2;
    M.G.beam(ringMat, add(ringP, add(mul(b, Math.cos(t0) * rr), mul(d, Math.sin(t0) * rr))), add(ringP, add(mul(b, Math.cos(t1) * rr), mul(d, Math.sin(t1) * rr))), 0.35, 0.5);
  }
  const seat = M.unit('box', o.seat ?? 'paintYellow');
  for (let k = 0; k < ns; k++) {
    const t = (k / ns) * Math.PI * 2, p = add(ringP, add(mul(b, Math.cos(t) * rr), mul(d, Math.sin(t) * rr)));
    M.put(seat, p[0] + rn[0] * 0.3, p[1] - 0.5, p[2] + rn[2] * 0.3, -yaw, 0.55, 1.0, 0.55);
  }
  M.G.post('concrete', c[0], c[1], g - 0.5, g + 0.5, 9, 9, 10);
}

/** A giant pendulum (frisbee): four legs to a pivot at h, an arm hanging to a round seat disc (at rest). */
export function frisbee(M: Modern, c: V2, yaw: number, o: { h?: number; spread?: number; legs?: MKey; arm?: MKey; disc?: MKey; seats?: number; seat?: MKey; lit?: MKey | null } = {}) {
  const g = M.g(c[0], c[1]), h = o.h ?? 20, sp = o.spread ?? 12;
  const a: V3 = [Math.cos(yaw), 0, Math.sin(yaw)], b: V3 = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const piv: V3 = [c[0], g + h, c[1]], legs = o.legs ?? 'busRed';
  for (const sd of [-1, 1]) {
    const top = add(piv, mul(b, sd * 1.4));
    for (const s2 of [-1, 1]) M.G.beam(legs, add([c[0], g - 0.6, c[1]], add(mul(a, s2 * sp * 0.75), mul(b, sd * sp * 0.55))), top, 0.9, 0.9);
  }
  M.G.beam('darkSteel', add(piv, mul(b, -1.8)), add(piv, mul(b, 1.8)), 1.4, 1.4);
  const discY = g + 3.0;
  M.G.beam(o.arm ?? legs, piv, [c[0], discY + 1.5, c[1]], 1.2, 1.2);
  if (o.lit) M.G.beam(o.lit, add(piv, mul(b, 0.65)), [c[0] + b[0] * 0.65, discY + 1.5, c[1] + b[2] * 0.65], 0.12, 0.12);
  M.G.post(o.disc ?? 'darkSteel', c[0], c[1], discY - 0.6, discY + 0.4, 4.6, 4.6, 16);
  const seat = M.unit('box', o.seat ?? 'paintYellow'), ns = o.seats ?? 24;
  for (let k = 0; k < ns; k++) {
    const t = (k / ns) * Math.PI * 2;
    M.put(seat, c[0] + Math.cos(t) * 4.2, discY + 0.4, c[1] + Math.sin(t) * 4.2, -t, 0.6, 1.1, 0.5);
  }
  M.G.post('concrete', c[0], c[1], g - 0.5, g + 0.6, 7.5, 7.5, 12);
}

/** A two-armed swinging ride (Kamikaze, Ranger): an A-shaped tower, two arms with gondolas, still at angles. */
export function kamikaze(M: Modern, c: V2, yaw: number, o: { h?: number; L?: number; mat?: MKey; arm?: MKey; gond?: MKey; angles?: [number, number]; lit?: MKey | null } = {}) {
  const g = M.g(c[0], c[1]), h = o.h ?? 14, L = o.L ?? 22;
  const a: V3 = [Math.cos(yaw), 0, Math.sin(yaw)], b: V3 = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const piv: V3 = [c[0], g + h, c[1]], mat = o.mat ?? 'paintBlue';
  for (const s2 of [-1, 1]) M.G.beam(mat, add([c[0], g - 0.6, c[1]], mul(a, s2 * h * 0.45)), piv, 1.0, 1.4);
  const angs = o.angles ?? [1.1, -0.6];
  for (const [k, sd] of [[0, -1], [1, 1]] as const) {
    const off = mul(b, sd * 1.4), d = add(mul(a, Math.cos(angs[k])), mul(Y, Math.sin(angs[k])));
    const e0 = add(add(piv, off), mul(d, -L / 2)), e1 = add(add(piv, off), mul(d, L / 2));
    M.G.beam(o.arm ?? 'paintYellow', e0, e1, 0.9, 1.1);
    if (o.lit) M.G.beam(o.lit, add(e0, mul(b, sd * 0.5)), add(e1, mul(b, sd * 0.5)), 0.12, 0.12);
    // the gondola at the long end, a counterweight at the other
    M.G.box(o.gond ?? 'busRed', e1[0] + b[0] * sd * 0.6, e1[1], e1[2] + b[2] * sd * 0.6, 2.4, 2.4, 3.4, -yaw);
    M.G.box('darkSteel', e0[0], e0[1], e0[2], 1.6, 1.6, 1.6, -yaw);
  }
  M.G.post('concrete', c[0], c[1], g - 0.5, g + 0.5, 8, 8, 10);
}

/**
 * A spinning ride on a round base: n arms from a hub carrying cars ('cup' tea cups, 'box' cars, 'balloon' gondolas,
 * 'swing' seats), optionally under a canopy. h is the arm height, tilt lifts the outer ends.
 */
export function spinner(M: Modern, c: V2, o: { r: number; n?: number; car?: 'cup' | 'box' | 'balloon'; cars?: MKey[]; hub?: MKey; base?: MKey; h?: number; tilt?: number; canopy?: MKey[] | null; lit?: MKey | null; rot?: number }) {
  const g = M.g(c[0], c[1]), r = o.r, n = o.n ?? 8, h = o.h ?? 1.2, rot = o.rot ?? 0;
  platform(M, c, r + 1.2, 0.5, o.base ?? 'concrete', 18);
  M.G.post(o.hub ?? 'gold', c[0], c[1], g + 0.5, g + h + 1.8, 0.9, 0.6, 8);
  const cars = o.cars ?? ['busRed', 'paintBlue', 'paintYellow', 'paintGreen'];
  const keys = cars.map((m) => M.custom(`rides:${o.car ?? 'cup'}`, m, () => {
    if (o.car === 'balloon') return flatGeo(new THREE.IcosahedronGeometry(1.1, 0).scale(1, 1.25, 1).translate(0, 2.3, 0).toNonIndexed());
    if (o.car === 'box') return flatGeo(new THREE.BoxGeometry(2.0, 1.0, 1.4).translate(0, 0.5, 0));
    return flatGeo(new THREE.CylinderGeometry(0.95, 0.7, 1.0, 8).translate(0, 0.5, 0));
  }));
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 + rot, x = c[0] + Math.cos(a) * r, z = c[1] + Math.sin(a) * r, y = g + h + (o.tilt ?? 0) * r;
    M.G.beam(o.hub ?? 'gold', [c[0], g + h + 1.2, c[1]], [x, y + (o.car === 'balloon' ? 3.6 : 1.0), z], 0.25, 0.25);
    M.put(keys[k % keys.length], x, o.car === 'balloon' ? y - 1.0 : y - 0.6, z, -a);
    if (o.lit) M.G.box(o.lit, (c[0] + x) / 2, (g + h + 1.2 + y + 1) / 2 + 0.2, (c[1] + z) / 2, 0.15, 0.15, 0.15);
  }
  if (o.canopy) stripedCone(M, c, g + h + 3.2, r + 1.0, 1.8, o.canopy, 12, o.lit ?? undefined);
}

/** A chair lift (sky glider): lattice towers along a line, a cable loop and chairs on it. */
export function chairlift(M: Modern, line: V2[], h: number, o: { tower?: MKey; chair?: MKey[]; every?: number } = {}) {
  const pts: V3[] = [];
  let L = 0;
  for (let i = 0; i + 1 < line.length; i++) L += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
  const every = o.every ?? 30, n = Math.max(2, Math.round(L / every) + 1);
  for (let k = 0; k < n; k++) {
    const p = alongLine(line, (L * k) / (n - 1));
    pts.push([p[0], M.g(p[0], p[1]) + h, p[1]]);
  }
  const tower = o.tower ?? 'darkSteel';
  for (let k = 0; k < n; k++) {
    const p = pts[k], d = k + 1 < n ? sub(pts[k + 1], p) : sub(p, pts[k - 1]), side = norm([-d[2], 0, d[0]]);
    M.G.post(tower, p[0], p[2], M.g(p[0], p[2]) - 0.6, p[1] + 0.6, 0.4, 0.3, 6);
    M.G.beam(tower, add(p, add(mul(side, -1.6), [0, 0.6, 0])), add(p, add(mul(side, 1.6), [0, 0.6, 0])), 0.3, 0.3);
  }
  const chair = (o.chair ?? ['busRed', 'paintBlue']).map((m) => M.unit('box', m));
  const hang = M.unit('box', 'darkSteel');
  for (const sd of [-1.4, 1.4]) {
    for (let k = 0; k + 1 < n; k++) {
      const a = pts[k], b = pts[k + 1], side = norm([-(b[2] - a[2]), 0, b[0] - a[0]]);
      const A = add(a, mul(side, sd)), B = add(b, mul(side, sd));
      M.G.beam('darkSteel', [A[0], A[1] + 0.5, A[2]], [B[0], B[1] + 0.5, B[2]], 0.05, 0.05);
      const seg = len(sub(B, A)), nc = Math.max(1, Math.floor(seg / 10));
      for (let j = 0; j < nc; j++) {
        const q = lerpT(A, B, 0, 1, (j + 0.5) / nc);
        M.put(hang, q[0], q[1] - 1.6, q[2], 0, 0.06, 2.1, 0.06);
        M.put(chair[(j + k) % chair.length], q[0], q[1] - 2.2, q[2], -Math.atan2(b[2] - a[2], b[0] - a[0]), 1.2, 0.8, 0.8);
      }
    }
  }
}

/** The point s metres along a polyline. */
export function alongLine(line: V2[], s: number): V2 {
  let left = s;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= L || i === line.length - 2) { const f = L > 0 ? Math.min(1, left / L) : 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    left -= L;
  }
  return line[0];
}

/**
 * An elevated monorail on a closed loop at deck height h: T columns every `every` metres, a box beam, and trains of
 * small cars riding on top (count and cars per train). Frames at cars returned for the caller's own car shapes.
 */
export function monorail(M: Modern, loop: V2[], h: number, o: { col?: MKey; beam?: MKey; every?: number; trains?: number; cars?: number; car?: MKey; trim?: MKey; skip?: (p: V2) => boolean; lit?: MKey | null } = {}) {
  const T = new Track([loop[0][0], M.g(loop[0][0], loop[0][1]) + h, loop[0][1]], [loop[1][0] - loop[0][0], loop[1][1] - loop[0][1]], 0);
  const ctrl: V3[] = [...loop.slice(1), loop[0], loop[1]].map(([x, z]) => [x, 0, z] as V3);
  // the deck stays level at the highest ground plus h (ground under a 12 m deck varies little)
  let gmax = -Infinity;
  for (const [x, z] of loop) gmax = Math.max(gmax, M.g(x, z));
  const yd = gmax + h;
  T.pts[0] = [loop[0][0], yd, loop[0][1]];
  T.run(ctrl.slice(0, -1).map(([x, , z]) => [x, yd, z] as V3), 3);
  const F = T.frames();
  sweep(M, o.beam ?? 'concrete', F, [[-0.45, -1.3], [0.45, -1.3], [0.45, 0], [-0.45, 0]]);
  if (o.lit) sweep(M, o.lit, F, [[0.47, -0.5], [0.47, -0.35]], { closed: false, two: true });
  const col = o.col ?? 'concrete';
  let acc = 0;
  for (let i = 1; i < F.length; i++) {
    acc += len(sub(F[i].p, F[i - 1].p));
    if (acc < (o.every ?? 16)) continue;
    const f = F[i], g = M.g(f.p[0], f.p[2]);
    if (o.skip?.([f.p[0], f.p[2]])) continue;
    acc = 0;
    M.G.post(col, f.p[0], f.p[2], g - 0.6, f.p[1] - 2.0, 0.55, 0.55, 8);
    M.G.beam(col, add(f.p, add(mul(f.s, -1.1), [0, -1.7, 0])), add(f.p, add(mul(f.s, 1.1), [0, -1.7, 0])), 1.0, 0.7);
  }
  const out: Frame[] = [];
  const nt = o.trains ?? 2, nc = o.cars ?? 4;
  for (let t = 0; t < nt; t++) {
    let i = Math.floor((F.length * t) / nt) + 2;
    for (let c = 0; c < nc && i < F.length - 1; c++) {
      out.push(F[i]);
      let d = 0;
      while (i < F.length - 1 && d < 3.4) { d += len(sub(F[i + 1].p, F[i].p)); i++; }
    }
  }
  return { frames: F, cars: out, deck: yd };
}

/** A small train of n cars along a polyline at ground level (toy trains, kiddie rides). */
export function kiddieTrain(M: Modern, line: V2[], s0: number, n: number, mats: MKey[], o: { carL?: number; h?: number } = {}) {
  const L = o.carL ?? 2.0;
  for (let k = 0; k < n; k++) {
    const p = alongLine(line, s0 + k * (L + 0.4)), q = alongLine(line, s0 + k * (L + 0.4) + 0.5);
    const yaw = -Math.atan2(q[1] - p[1], q[0] - p[0]), y = M.g(p[0], p[1]);
    M.G.box(mats[k % mats.length], p[0], y + 0.6, p[1], L, k === 0 ? 1.5 : 0.9, 1.2, yaw);
  }
}

// ================================================================================================== water

/**
 * A water slide along a 3D path (control points, smoothed): a closed tube or an open flume, in stripes of the given
 * colours (band frames each), on slim columns where it is above 2.5 m. Returns its frames.
 */
export function slideTube(M: Modern, ctrl: V3[], o: { r?: number; open?: boolean; mats: MKey[]; band?: number; col?: MKey; step?: number; every?: number; lit?: MKey | null }): Frame[] {
  if (ctrl.length < 2) return [];
  const d: V2 = [ctrl[1][0] - ctrl[0][0], ctrl[1][2] - ctrl[0][2]];
  const T = new Track(ctrl[0], d, 0).run(ctrl.slice(1), o.step ?? 2.2);
  const F = T.frames(), r = o.r ?? 0.75;
  if (o.open) {
    const prof: V2[] = [[-r * 1.15, r * 0.6], [-r, -r * 0.3], [-r * 0.45, -r * 0.85], [r * 0.45, -r * 0.85], [r, -r * 0.3], [r * 1.15, r * 0.6]];
    sweep(M, o.mats[0], F, prof, { closed: false, two: true, mats: o.mats, band: o.band ?? 2 });
  } else sweep(M, o.mats[0], F, ringProfile(r, 6), { mats: o.mats, band: o.band ?? 2 });
  const col = M.custom('rides:col', o.col ?? 'offwhite', () => flatGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true).translate(0, 0.5, 0)));
  let acc = 0;
  for (let i = 1; i < F.length; i++) {
    acc += len(sub(F[i].p, F[i - 1].p));
    if (acc < (o.every ?? 7)) continue;
    const f = F[i], g = M.g(f.p[0], f.p[2]);
    if (f.p[1] - g < 2.5) continue;
    acc = 0;
    M.put(col, f.p[0], g - 0.5, f.p[2], 0, 0.32, f.p[1] - r - g + 0.5, 0.32);
  }
  return F;
}

/** A spiral of control points (helix) round c from y0 down to y1, turns, radius r, starting at angle a0. */
export function spiral(c: V2, r: number, y0: number, y1: number, turns: number, a0 = 0, dir = 1, n = 0): V3[] {
  const k = n || Math.max(6, Math.round(turns * 8));
  return Array.from({ length: k + 1 }, (_, i) => {
    const f = i / k, a = a0 + dir * f * turns * Math.PI * 2;
    return [c[0] + Math.cos(a) * r, y0 + (y1 - y0) * f, c[1] + Math.sin(a) * r] as V3;
  });
}

/** A slide tower: a stepped steel frame of landings at the given levels, stair flights, a roofed top deck. */
export function slideTower(M: Modern, c: V2, w: number, d: number, h: number, o: { yaw?: number; frame?: MKey; deck?: MKey; roof?: MKey | null; levels?: number } = {}) {
  const g = M.g(c[0], c[1]), yaw = o.yaw ?? 0, frame = o.frame ?? 'paintBlue', deck = o.deck ?? 'paintYellow';
  const ca = Math.cos(yaw), sa = Math.sin(yaw);
  const P = (u: number, v: number): V2 => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  for (const [u, v] of [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]) { const q = P(u, v); M.G.post(frame, q[0], q[1], g - 0.6, g + h + 2.6, 0.3, 0.3, 6); }
  const lv = o.levels ?? Math.max(2, Math.round(h / 4));
  for (let k = 1; k <= lv; k++) {
    const y = g + (h * k) / lv;
    M.G.box(deck, c[0], y - 0.15, c[1], w, 0.3, d, -yaw);
    // a stair flight up to this landing along one side
    const a = P(-w / 2 + 0.8, (k % 2 ? -1 : 1) * (d / 2 - 0.7)), b = P(w / 2 - 0.8, (k % 2 ? -1 : 1) * (d / 2 - 0.7));
    M.G.beam(frame, [k % 2 ? a[0] : b[0], y - h / lv, k % 2 ? a[1] : b[1]], [k % 2 ? b[0] : a[0], y, k % 2 ? b[1] : a[1]], 1.2, 0.25);
  }
  if (o.roof !== null) {
    const top = g + h + 2.6;
    M.G.add(o.roof ?? 'paintYellow', flatGeo(new THREE.ConeGeometry(Math.hypot(w, d) * 0.62, 1.8, 4, 1).rotateY(Math.PI / 4 - yaw).translate(c[0], top + 0.9, c[1])));
  }
}

/** A funnel or bowl slide element: a cone r wide and depth deep whose axis points along dir (tilted), striped. */
export function funnel(M: Modern, c: V3, axis: V3, r: number, depth: number, mats: MKey[], n = 14) {
  const ax = norm(axis), side = norm(Math.abs(ax[1]) > 0.9 ? cross(ax, [1, 0, 0]) : cross(ax, Y)), up2 = norm(cross(side, ax));
  const tip = add(c, mul(ax, depth));
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2;
    const p0 = add(c, add(mul(side, Math.cos(a0) * r), mul(up2, Math.sin(a0) * r))), p1 = add(c, add(mul(side, Math.cos(a1) * r), mul(up2, Math.sin(a1) * r)));
    M.G.triF(mats[k % mats.length], p0, p1, tip, mul(ax, -1), true);
  }
}

/** A multi-lane mat racer from a start deck at `top` (x, y, z) to a run-out at `foot` (x, z): wavy lanes side by side. */
export function racer(M: Modern, top: V3, foot: V2, lanes: number, o: { lane?: number; mats?: MKey[]; humps?: number } = {}) {
  const lw = o.lane ?? 1.4, mats = o.mats ?? ['paintBlue', 'white', 'paintYellow', 'busRed'];
  const d: V2 = [foot[0] - top[0], foot[1] - top[2]], L = Math.hypot(d[0], d[1]), t: V2 = [d[0] / L, d[1] / L], n: V2 = [-t[1], t[0]];
  const g1 = M.g(foot[0], foot[1]), N = 18, humps = o.humps ?? 3;
  for (let l = 0; l < lanes; l++) {
    const off = (l - (lanes - 1) / 2) * lw;
    for (let k = 0; k < N; k++) {
      const f0 = k / N, f1 = (k + 1) / N;
      const Yf = (f: number) => top[1] + (g1 + 0.6 - top[1]) * Math.pow(f, 0.85) + Math.sin(f * Math.PI * humps * 2) * 0.9 * Math.min(1, (1 - f) * 3) * Math.min(1, f * 6);
      const A: V3 = [top[0] + d[0] * f0 + n[0] * (off - lw / 2), Yf(f0), top[2] + d[1] * f0 + n[1] * (off - lw / 2)];
      const B: V3 = [top[0] + d[0] * f1 + n[0] * (off - lw / 2), Yf(f1), top[2] + d[1] * f1 + n[1] * (off - lw / 2)];
      const C: V3 = [B[0] + n[0] * lw, B[1], B[2] + n[1] * lw], D: V3 = [A[0] + n[0] * lw, A[1], A[2] + n[1] * lw];
      M.G.quad(mats[l % mats.length], A, B, C, D, [0, 1, 0], true);
    }
  }
  // the slab and columns under the lanes
  const W = lanes * lw + 0.6;
  for (let k = 1; k < 6; k++) {
    const f = k / 6, p: V2 = [top[0] + d[0] * f, top[2] + d[1] * f], y = top[1] + (g1 + 0.6 - top[1]) * Math.pow(f, 0.85) - 0.6;
    if (y - M.g(p[0], p[1]) < 1.5) continue;
    for (const s of [-1, 1]) M.G.post('offwhite', p[0] + n[0] * s * (W / 2 - 0.3), p[1] + n[1] * s * (W / 2 - 0.3), M.g(p[0], p[1]) - 0.5, y, 0.25, 0.25, 6);
  }
}

/** A splash pad's play structure: stacked decks on posts, coloured roofs, slides, and a tipping bucket on top. */
export function playStructure(M: Modern, c: V2, s: number, o: { mats?: MKey[]; bucket?: MKey; yaw?: number } = {}) {
  const g = M.g(c[0], c[1]), mats = o.mats ?? ['paintYellow', 'paintBlue', 'busRed', 'paintGreen'], yaw = o.yaw ?? 0;
  const ca = Math.cos(yaw), sa = Math.sin(yaw), P = (u: number, v: number): V2 => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  const post = M.unit('box', 'paintBlue');
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]]) { const q = P(u * s * 0.5, v * s * 0.4); M.put(post, q[0], g - 0.3, q[1], -yaw, 0.25, 6.5, 0.25); }
  M.G.box(mats[0], c[0], g + 2.2, c[1], s, 0.3, s * 0.8, -yaw);
  M.G.box(mats[1], c[0], g + 4.4, c[1], s * 0.7, 0.3, s * 0.6, -yaw);
  for (const [u, k] of [[-s * 0.3, 2], [s * 0.3, 3]]) {
    const q = P(u, 0);
    M.G.add(mats[k % mats.length], flatGeo(new THREE.ConeGeometry(s * 0.32, 1.6, 4).rotateY(Math.PI / 4 - yaw).translate(q[0], g + 7.2, q[1])));
  }
  // the bucket on a frame at the top, and two slides down to the pad
  M.G.post(o.bucket ?? 'paintOrange', c[0], c[1], g + 7.6, g + 9.0, 1.4, 1.0, 8);
  for (const sd of [-1, 1]) {
    const a = P(sd * s * 0.5, 0), b = P(sd * (s * 0.5 + 4.5), sd * 1.5);
    M.G.beam(mats[(sd + 3) % mats.length], [a[0], g + 4.4, a[1]], [b[0], g + 0.4, b[1]], 0.9, 0.25);
  }
}

/** A raised splash pool on a ring: a low kerb and a shallow blue floor slightly above the ground (no tile water). */
export function lagoon(M: Modern, ring: V2[], o: { floor?: MKey; kerb?: MKey; h?: number } = {}) {
  let lo = Infinity, hi = -Infinity;
  for (const [x, z] of ring) { const y = M.g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const top = hi + (o.h ?? 0.3);
  M.G.walls(o.kerb ?? 'offwhite', ring, lo - 0.6, top + 0.15);
  M.G.cap(o.floor ?? 'paintCyan', ring, top, 1);
}

// ================================================================================================== roofs and small parts

/**
 * A membrane roof over an outline, draped along a height field h(x, z) (relative heights already including the
 * ground), with a white fascia and masts at the given points rising past the surface.
 */
export function tensile(M: Modern, ring: V2[], h: (x: number, z: number) => number, o: { mat?: MKey; grid?: number; masts?: V2[]; mast?: MKey; under?: MKey; lit?: MKey | null } = {}) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const gs = o.grid ?? 5, xs: number[] = [], zs: number[] = [];
  for (let x = x0 + gs; x < x1; x += gs) xs.push(x);
  for (let z = z0 + gs; z < z1; z += gs) zs.push(z);
  drape(M.G, ring, h, xs, zs, { top: o.mat ?? 'membrane', under: o.under ?? o.mat ?? 'membrane', t: 0.15, fascia: o.lit ?? 'white' });
  for (const p of o.masts ?? []) {
    const g = M.g(p[0], p[1]);
    M.G.post(o.mast ?? 'white', p[0], p[1], g - 0.5, h(p[0], p[1]) + 2.5, 0.35, 0.25, 6);
  }
}

/** A peaked tent or umbrella (kiosks, food court shades): posts, a pyramid or cone roof of r radius at h. */
export function tent(M: Modern, c: V2, r: number, h: number, o: { roof?: MKey; post?: MKey; sides?: number; rise?: number; yaw?: number; walls?: MKey | null } = {}) {
  const g = M.g(c[0], c[1]), sides = o.sides ?? 4, rise = o.rise ?? r * 0.5;
  const geo = new THREE.ConeGeometry(r, rise, sides, 1, false).rotateY((o.yaw ?? 0) + (sides === 4 ? Math.PI / 4 : 0)).translate(c[0], g + h + rise / 2, c[1]);
  M.G.add(o.roof ?? 'white', flatGeo(geo));
  if (o.walls) M.G.post(o.walls, c[0], c[1], g - 0.5, g + h, r * 0.8, r * 0.8, sides);
  else { const post = M.unit('box', o.post ?? 'darkSteel'); for (let k = 0; k < sides; k++) { const a = (k / sides) * Math.PI * 2 + (o.yaw ?? 0) + (sides === 4 ? Math.PI / 4 : 0); M.put(post, c[0] + Math.cos(a) * r * 0.7, g - 0.3, c[1] + Math.sin(a) * r * 0.7, 0, 0.12, h + 0.3, 0.12); } }
}

/**
 * A tent roof round a courtyard (a ring roof): between an outer and an inner outline, both resampled by angle round
 * their centre, a ridge half way between them that peaks over masts (bays bays) and dips between them.
 */
export function ringRoof(M: Modern, outer: V2[], inner: V2[], o: { edge: number; peak: number; dip?: number; bays?: number; mat?: MKey; mast?: MKey; n?: number; lit?: MKey | null }) {
  const c = centreOf(outer), n = o.n ?? 48, bays = o.bays ?? 8, mat = o.mat ?? 'membrane';
  const hit = (ring: V2[], ang: number): V2 => {
    // the far crossing of a ray from c at ang with the ring
    const d: V2 = [Math.cos(ang), Math.sin(ang)];
    let best = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length];
      const ex = b[0] - a[0], ez = b[1] - a[1], den = d[0] * ez - d[1] * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((a[0] - c[0]) * ez - (a[1] - c[1]) * ex) / den, u = ((a[0] - c[0]) * d[1] - (a[1] - c[1]) * d[0]) / den;
      if (t > 0 && u >= 0 && u <= 1) best = Math.max(best, t);
    }
    return [c[0] + d[0] * best, c[1] + d[1] * best];
  };
  const gy = M.g(c[0], c[1]);
  const pts = Array.from({ length: n }, (_, k) => {
    const ang = (k / n) * Math.PI * 2, po = hit(outer, ang), pi = hit(inner, ang);
    const ridge = o.peak - (o.dip ?? 2.2) * (0.5 - 0.5 * Math.cos(((k * bays) / n) * Math.PI * 2));
    const pm: V2 = [(po[0] + pi[0]) / 2, (po[1] + pi[1]) / 2];
    return { po, pi, pm, ridge, mast: k % Math.round(n / bays) === 0 };
  });
  for (let k = 0; k < n; k++) {
    const A = pts[k], B = pts[(k + 1) % n];
    const Ao: V3 = [A.po[0], gy + o.edge, A.po[1]], Bo: V3 = [B.po[0], gy + o.edge, B.po[1]];
    const Am: V3 = [A.pm[0], gy + A.ridge, A.pm[1]], Bm: V3 = [B.pm[0], gy + B.ridge, B.pm[1]];
    const Ai: V3 = [A.pi[0], gy + o.edge, A.pi[1]], Bi: V3 = [B.pi[0], gy + o.edge, B.pi[1]];
    M.G.quad(mat, Ao, Bo, Bm, Am, [0, 1, 0], true);
    M.G.quad(mat, Am, Bm, Bi, Ai, [0, 1, 0], true);
    if (o.lit) { M.G.beam(o.lit, Ao, Bo, 0.18, 0.18); M.G.beam(o.lit, Ai, Bi, 0.18, 0.18); }
    if (A.mast) M.G.post(o.mast ?? 'white', A.pm[0], A.pm[1], M.g(A.pm[0], A.pm[1]) - 0.5, gy + A.ridge + 2.2, 0.3, 0.22, 6);
  }
  // slim columns under the outer and inner edges
  const col = M.unit('box', 'white');
  for (let k = 0; k < n; k += 3) for (const p of [pts[k].po, pts[k].pi]) M.put(col, p[0], M.g(p[0], p[1]) - 0.4, p[1], 0, 0.3, gy + o.edge - M.g(p[0], p[1]) + 0.4, 0.3);
}

/** Kiosks and small sheds as instanced boxes: walls and a roof slab, each (x, z, length, width, angle) at height h. */
export function kiosks(M: Modern, list: [number, number, number, number, number][], o: { h?: number; wall?: MKey; roof?: MKey; skip?: (p: V2) => boolean } = {}): number {
  const wall = M.unit('box', o.wall ?? 'cream'), roof = M.unit('box', o.roof ?? 'white');
  let n = 0;
  for (const [x, z, L, W, ang] of list) {
    if (o.skip?.([x, z])) continue;
    const y = M.g(x, z), h = o.h ?? (L * W > 60 ? 4.2 : 3.2);
    M.put(wall, x, y - 0.5, z, -ang, Math.max(1.5, L - 0.6), h + 0.5, Math.max(1.2, W - 0.6));
    M.put(roof, x, y + h, z, -ang, L, 0.35, W);
    n++;
  }
  return n;
}

/** A small boat car (Viking gondola, log boat): pointed ends, raised prow, length L, as an instanced unit key. */
export function boatUnit(M: Modern, mat: MKey, L = 3.6, W = 1.6): string {
  return M.custom(`rides:boat:${L}`, mat, () => {
    const s = new THREE.Shape();
    s.moveTo(-L / 2, 0); s.lineTo(-L * 0.3, -W / 2); s.lineTo(L * 0.3, -W / 2); s.lineTo(L / 2, 0); s.lineTo(L * 0.3, W / 2); s.lineTo(-L * 0.3, W / 2); s.closePath();
    const hull = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false }).rotateX(-Math.PI / 2);
    const prow = new THREE.BoxGeometry(0.25, 1.3, 0.25).translate(L / 2 - 0.15, 1.2, 0);
    const stern = new THREE.BoxGeometry(0.25, 1.0, 0.25).translate(-L / 2 + 0.15, 1.05, 0);
    return M.kit.merge([hull, prow, stern].map(flatGeo));
  });
}

/** Put a unit on a frame (x along the tangent, y up, z along the side), lifted by dy along the frame's up. */
export function onFrame(M: Modern, key: string, f: Frame, dy = 0) {
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.t), new THREE.Vector3(...f.u), new THREE.Vector3(...f.s));
  m.setPosition(f.p[0] + f.u[0] * dy, f.p[1] + f.u[1] * dy, f.p[2] + f.u[2] * dy);
  M.I.put(key, m);
}

/**
 * The many small buildings of a park on their footprints, by a roof colour code read from the imagery (r red tile,
 * t terracotta tile, w white, c concrete, d dark sheet, b blue sheet, p maroon tile, s sand): huts under 45 sq m are two
 * instanced parts (walls and a hipped roof, about 16 triangles), bigger ones zooHouse (40 to 90 triangles).
 */
export function parkHouse(M: Modern, ring: V2[], h: number, code: string, o: { wall?: MKey } = {}) {
  const A = Math.abs(ringArea2(ring));
  const roofMat: MKey = ({ r: 'roofRed', t: 'terracotta', w: 'white', c: 'concrete', d: 'darkSteel', b: 'roofBlue', p: 'paintMaroon', s: 'sand' } as Record<string, MKey>)[code] ?? 'concrete';
  const tiled = code === 'r' || code === 't' || code === 'p';
  const wall: MKey = o.wall ?? (code === 'd' || code === 'b' ? 'offwhite' : 'cream');
  if (A < 45) {
    // the footprint's oriented box
    let best = 0, ang = 0;
    for (const e of ringEdges(ring, 0.3)) if (e.len > best) { best = e.len; ang = Math.atan2(e.t[1], e.t[0]); }
    const c = centreOf(ring), ca = Math.cos(ang), sa = Math.sin(ang);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of ring) { const dx = x - c[0], dz = z - c[1], u = dx * ca + dz * sa, v = -dx * sa + dz * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const L = Math.max(1.2, u1 - u0), W = Math.max(1.2, v1 - v0), cx = c[0] + ((u0 + u1) / 2) * ca - ((v0 + v1) / 2) * sa, cz = c[1] + ((u0 + u1) / 2) * sa + ((v0 + v1) / 2) * ca;
    const y = M.g(cx, cz), hh = Math.max(2.4, Math.min(h, 5)), rise = tiled ? Math.min(1.4, W * 0.35) : 0.3;
    M.put(M.unit('box', wall), cx, y - 0.6, cz, -ang, L, hh - rise + 0.6, W);
    if (tiled) M.put(M.custom('rides:hip', roofMat, () => flatGeo(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0))), cx, y + hh - rise, cz, -ang, L + 0.6, rise, W + 0.6);
    else M.put(M.unit('box', roofMat), cx, y + hh - 0.3, cz, -ang, L + 0.3, 0.3, W + 0.3);
    return;
  }
  zooHouse(M, ring, h, { wall, roof: tiled ? 'tile' : code === 'd' || code === 'b' ? 'sheet' : 'flat', roofMat, lit: 0.35 });
}
function ringArea2(r: V2[]): number { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }

/** A decoded table of footprint codes 'id:c,id:c' (roof colours read from imagery). */
export function codeTable(s: string): Map<string, string> {
  const m = new Map<string, string>();
  for (const kv of s.split(',')) { const i = kv.lastIndexOf(':'); if (i > 0) m.set(kv.slice(0, i), kv.slice(i + 1)); }
  return m;
}

/** The point of a ring's outline nearest to p, with the outward normal of the edge it lies on. */
export function nearestOnRing(ring: V2[], p: V2): { p: V2; n: V2 } {
  let best: { p: V2; n: V2 } = { p, n: [1, 0] }, bd = Infinity;
  for (const e of ringEdges(ring, 0.5)) {
    const u = Math.max(0, Math.min(e.len, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]));
    const q: V2 = [e.a[0] + e.t[0] * u, e.a[1] + e.t[1] * u], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = { p: q, n: e.n }; }
  }
  return best;
}

/** The ring's area-weighted centre and a radius that encloses it. */
export function ringCircle(ring: V2[]): { c: V2; r: number } {
  const c = centreOf(ring);
  let r = 0;
  for (const p of ring) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1]));
  return { c, r };
}

/** Whether p lies inside any of the rings or within d metres of one (for keeping parts apart). */
export function nearAny(p: V2, rings: V2[][], d = 0): boolean {
  for (const r of rings) {
    if (inside(p, r)) return true;
    if (d > 0) for (const e of ringEdges(r, 0.01)) {
      const dx = e.b[0] - e.a[0], dz = e.b[1] - e.a[1], L = dx * dx + dz * dz;
      const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - e.a[0]) * dx + (p[1] - e.a[1]) * dz) / L)) : 0;
      if (Math.hypot(p[0] - e.a[0] - t * dx, p[1] - e.a[1] - t * dz) < d) return true;
    }
  }
  return false;
}

export { material };
export type { MKey, V2, V3 };
