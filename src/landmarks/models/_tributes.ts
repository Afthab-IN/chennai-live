// Small shared parts for the memorial grounds of phase 3 (Victory War Memorial, Rajiv Gandhi Memorial, the Guindy
// memorials, the Ambedkar and Sivaji Ganesan manimandapams, Anna Nagar Tower Park). Never loaded as a landmark.
//
//   flag(P, x, y, z, w, h, dir)        the national flag (saffron, white and green bands, the navy chakra) flying from a
//                                       pole top at (x, y, z) towards the horizontal direction dir (radians in x-z)
//   flagpole(P, x, y0, z, h, o)         a tapering steel pole on a stepped plinth, with the flag at its head
//   railing(P, a, b, y0, h, o)          a steel railing between two ground points: posts, top and mid rails
//   fenceOn(P, line, gy, o)             a low stone wall with a railing along a polyline, each post on its own ground
//   globeLamp(P, x, y, z, h, o)         a lamp post (dark post, a lit globe or a lantern)
//   strip(P, mat, line, w, gy, top)     a raised paved strip of width w along a polyline, following the ground
//   stadium(w, l, n)                    a round-ended outline w across (x) and l along (z)
//   squareRing(c, u, half)              a square outline centred at c, turned to the unit vector u
import * as THREE from 'three';
import type { MatName } from '../kit';
import { Parts, flat, type V2 } from './_towers';

/** The national flag, w long and h tall, flying from the pole top (x, y, z) towards the direction dir (both faces). */
export function flag(P: Parts, x: number, y: number, z: number, w: number, h: number, dir: number) {
  // turn the flag's +x (its run from the pole) onto dir
  const ang = Math.atan2(-Math.sin(dir), Math.cos(dir));
  const ripple = (u: number) => Math.sin((u / w) * Math.PI * 2) * w * 0.035;
  const piece = (mat: MatName, y0: number, y1: number) => {
    // a rippled strip, both faces (front triangles and the same ones reversed)
    const n = 6, pos: number[] = [];
    for (let i = 0; i < n; i++) {
      const u0 = (i / n) * w, u1 = ((i + 1) / n) * w;
      const a = [u0, y0, ripple(u0)], b = [u1, y0, ripple(u1)], c = [u1, y1, ripple(u1)], d = [u0, y1, ripple(u0)];
      pos.push(...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    g.rotateY(ang).translate(x, 0, z);
    P.add(mat, g);
  };
  piece('paintOrange', y - h / 3, y);
  piece('white', y - (2 * h) / 3, y - h / 3);
  piece('green', y - h, y - (2 * h) / 3);
  // the chakra in the middle of the white band, on both faces (the ripple is zero at mid-length)
  for (const s of [1, -1]) {
    const g = new THREE.RingGeometry(h * 0.11, h * 0.15, 16);
    if (s < 0) g.rotateY(Math.PI);
    g.translate(w / 2, y - h / 2, s * 0.02).rotateY(ang).translate(x, 0, z);
    P.add('boxBlue', g);
  }
}

/** A tapering steel flagpole h tall on a stepped plinth, with the flag at its head. */
export function flagpole(P: Parts, x: number, y0: number, z: number, h: number, o: { fw?: number; fh?: number; dir?: number; base?: MatName } = {}) {
  const base = o.base ?? 'granite';
  P.add(base, flat(new THREE.CylinderGeometry(1.6, 1.8, 0.9, 8)).translate(x, y0 - 0.15, z));
  P.add(base, flat(new THREE.CylinderGeometry(1.0, 1.1, 0.6, 8)).translate(x, y0 + 0.6, z));
  P.add('steel', flat(new THREE.CylinderGeometry(h * 0.0045, h * 0.009, h, 8)).translate(x, y0 + 0.9 + h / 2, z));
  P.add('gold', flat(new THREE.SphereGeometry(h * 0.011, 8, 6)).translate(x, y0 + 0.9 + h + h * 0.01, z));
  const fw = o.fw ?? h * 0.2, fh = o.fh ?? fw * (2 / 3);
  flag(P, x, y0 + 0.9 + h - 0.3, z, fw, fh, o.dir ?? 0);
}

/** A steel railing between two ground points: posts every step metres, a top rail and a mid rail. */
export function railing(P: Parts, a: V2, b: V2, ya: number, yb: number, h: number, o: { mat?: MatName; step?: number; post?: number } = {}) {
  const mat = o.mat ?? 'darkSteel', step = o.step ?? 1.6, pw = o.post ?? 0.07;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.2) return;
  const n = Math.max(1, Math.round(L / step));
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = ya + (yb - ya) * t;
    P.box(mat, x - pw / 2, y - 0.2, z - pw / 2, x + pw / 2, y + h, z + pw / 2);
  }
  for (const [f, th] of [[1, 0.06], [0.45, 0.04], [0.08, 0.04]] as [number, number][]) P.beam(mat, a, b, Math.min(ya, yb) + h * f - th / 2, Math.max(ya, yb) + h * f + th / 2, th);
}

/** A low stone wall with a railing on it along a polyline, following the ground (gy). */
export function fenceOn(P: Parts, line: V2[], gy: (x: number, z: number) => number, o: { wall?: MatName; cop?: MatName; rail?: MatName; wh?: number; rh?: number; t?: number } = {}) {
  const wall = o.wall ?? 'stone', cop = o.cop ?? 'offwhite', wh = o.wh ?? 0.6, rh = o.rh ?? 1.0, t = o.t ?? 0.3;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], ya = gy(a[0], a[1]), yb = gy(b[0], b[1]), y = Math.min(ya, yb);
    P.beam(wall, a, b, y - 0.6, Math.max(ya, yb) + wh, t);
    P.beam(cop, a, b, Math.max(ya, yb) + wh, Math.max(ya, yb) + wh + 0.08, t + 0.1);
    railing(P, a, b, Math.max(ya, yb) + wh + 0.08, Math.max(ya, yb) + wh + 0.08, rh, { mat: o.rail ?? 'darkSteel', step: 2.0, post: 0.06 });
  }
}

/** A lamp post: a dark post h tall with a lit globe (or a lantern) on top. */
export function globeLamp(P: Parts, x: number, y: number, z: number, h = 3.6, o: { post?: MatName; head?: 'globe' | 'lantern'; r?: number } = {}) {
  const post = o.post ?? 'darkSteel', r = o.r ?? 0.22;
  P.add(post, flat(new THREE.CylinderGeometry(0.06, 0.1, h, 6)).translate(x, y + h / 2 - 0.2, z));
  P.add(post, flat(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 6)).translate(x, y + 0.05, z));
  if ((o.head ?? 'globe') === 'globe') P.add('lamp', flat(new THREE.IcosahedronGeometry(r, 1)).translate(x, y + h - 0.2 + r, z));
  else {
    P.add('lamp', flat(new THREE.CylinderGeometry(r * 0.8, r * 0.6, r * 2, 6)).translate(x, y + h - 0.2 + r, z));
    P.add(post, flat(new THREE.ConeGeometry(r * 1.15, r * 0.9, 6)).translate(x, y + h - 0.2 + r * 2.4, z));
  }
}

/** A raised paved strip w wide along a polyline, its top `top` above the ground at each vertex (gy), skirts to below it. */
export function strip(P: Parts, mat: MatName, line: V2[], w: number, gy: (x: number, z: number) => number, top = 0.12, side?: MatName) {
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.05) continue;
    const nx = (-dz / L) * (w / 2), nz = (dx / L) * (w / 2);
    // extend each piece a little so the joints at bends close
    const ex = (dx / L) * (w / 2) * 0.6, ez = (dz / L) * (w / 2) * 0.6;
    const A: V2 = [a[0] - (i > 0 ? ex : 0), a[1] - (i > 0 ? ez : 0)], B: V2 = [b[0] + (i + 2 < line.length ? ex : 0), b[1] + (i + 2 < line.length ? ez : 0)];
    const ya = gy(A[0], A[1]) + top, yb = gy(B[0], B[1]) + top;
    const pos = [
      A[0] + nx, ya, A[1] + nz, B[0] + nx, yb, B[1] + nz, B[0] - nx, yb, B[1] - nz,
      A[0] + nx, ya, A[1] + nz, B[0] - nx, yb, B[1] - nz, A[0] - nx, ya, A[1] - nz,
    ];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    if ((g.getAttribute('normal') as THREE.BufferAttribute).getY(0) < 0) {
      const p = g.getAttribute('position') as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k += 3) { const t = [p.getX(k + 1), p.getY(k + 1), p.getZ(k + 1)]; p.setXYZ(k + 1, p.getX(k + 2), p.getY(k + 2), p.getZ(k + 2)); p.setXYZ(k + 2, t[0], t[1], t[2]); }
      g.computeVertexNormals();
    }
    P.add(mat, g);
    // the two long sides
    P.beam(side ?? mat, [A[0] + nx, A[1] + nz], [B[0] + nx, B[1] + nz], Math.min(ya, yb) - top - 0.4, Math.max(ya, yb) - 0.01, 0.04);
    P.beam(side ?? mat, [A[0] - nx, A[1] - nz], [B[0] - nx, B[1] - nz], Math.min(ya, yb) - top - 0.4, Math.max(ya, yb) - 0.01, 0.04);
  }
}

/** A round-ended outline w across (x) and l along (z), centred on the origin. */
export function stadium(w: number, l: number, n = 10): V2[] {
  const r = w / 2, h = Math.max(0, l / 2 - r), out: V2[] = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; out.push([r * Math.cos(a), -h + r * Math.sin(a)]); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; out.push([r * Math.cos(a), h + r * Math.sin(a)]); }
  return out;
}

/** A square outline of half-size `half` centred at c, its sides along the unit vector u and its normal. */
export function squareRing(c: V2, u: V2, half: number, half2 = half): V2[] {
  const v: V2 = [-u[1], u[0]];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + u[0] * a * half + v[0] * b * half2, c[1] + u[1] * a * half + v[1] * b * half2] as V2);
}
