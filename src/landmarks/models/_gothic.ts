// Shared helpers for Gothic Revival churches (San Thome Basilica) and other models built from axis-aligned walls.
// Never loaded as a landmark.
//
// Everything works on axis-aligned wall faces in the model frame: a face is named by its outward normal
// ('x+', 'x-', 'z+', 'z-'), its plane coordinate c (x for x faces, z for z faces) and a position u along the wall
// (z for x faces, x for z faces). Geometry lands in a Parts collector (one merged mesh per material) or a Tris batch.
import * as THREE from 'three';
import type { MatName } from '../kit';
import { Parts, archShape, flat, type V2 } from './_towers';
import type { Tris, V3 } from './_saracenic';

export type Face = 'x+' | 'x-' | 'z+' | 'z-';

/** Facade angle for Parts.quad / Parts.shape (0 faces +z, PI/2 faces +x). */
export function faceAng(f: Face): number {
  return f === 'z+' ? 0 : f === 'x+' ? Math.PI / 2 : f === 'z-' ? Math.PI : -Math.PI / 2;
}
/** Outward unit normal (x, z) of a face. */
export function faceN(f: Face): V2 {
  return f === 'z+' ? [0, 1] : f === 'x+' ? [1, 0] : f === 'z-' ? [0, -1] : [-1, 0];
}
/** A point on a face: u along the wall, height y, d metres out from the wall plane c. */
export function fp(f: Face, c: number, u: number, y: number, d = 0): V3 {
  const n = faceN(f);
  return f[0] === 'x' ? [c + n[0] * d, y, u] : [u, y, c + n[1] * d];
}

/** A box between two 3D points, w wide (kept horizontal) and h deep across it: copings, rails, raking members. */
export function bar(P: Parts, mat: MatName, a: V3, b: V3, w: number, h: number) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  if (len < 1e-4) return;
  const z = d.clone().normalize();
  let x = new THREE.Vector3(0, 1, 0).cross(z);
  if (x.lengthSq() < 1e-8) x = new THREE.Vector3(1, 0, 0);
  x.normalize();
  const y = z.clone().cross(x).normalize();
  const g = new THREE.BoxGeometry(w, h, len);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2));
  P.add(mat, g);
}

export interface LancetOpts {
  /** 1 = round head, about 1.4 to 1.8 = Gothic lancet */
  point?: number;
  /** hood mould / surround drawn just behind the glass */
  frame?: MatName;
  fw?: number;
  out?: number;
  seg?: number;
}
/** A pointed window (or doorway) on a face: centred at u, sill at y, w wide, h tall to the point. */
export function lancet(P: Parts, mat: MatName, f: Face, c: number, u: number, y: number, w: number, h: number, o: LancetOpts = {}) {
  const point = o.point ?? 1.55, out = o.out ?? 0.07, seg = o.seg ?? 4;
  const p = fp(f, c, u, y, out);
  P.add(mat, new THREE.ShapeGeometry(archShape(w, h, point, seg), 1).rotateY(faceAng(f)).translate(p[0], p[1], p[2]));
  if (o.frame) {
    const fw = o.fw ?? 0.22;
    const q = fp(f, c, u, y - fw * 0.4, out * 0.5);
    P.add(o.frame, new THREE.ShapeGeometry(archShape(w + 2 * fw, h + fw * 1.4, point, seg), 1).rotateY(faceAng(f)).translate(q[0], q[1], q[2]));
  }
}

/** A row of n lancets centred at u with spacing s (a lancet group, as in a gable or a tower stage). */
export function lancets(P: Parts, mat: MatName, f: Face, c: number, u: number, y: number, w: number, h: number, n: number, s: number, o: LancetOpts = {}) {
  for (let i = 0; i < n; i++) lancet(P, mat, f, c, u + (i - (n - 1) / 2) * s, y, w, h, o);
}

/** Rose window: a disc of glass, a frame ring and spokes (tracery), centred at (u, y). */
export function rose(P: Parts, f: Face, c: number, u: number, y: number, r: number, o: { glass: MatName; frame: MatName; spokes?: number; out?: number }) {
  const out = o.out ?? 0.08, ang = faceAng(f);
  const p = fp(f, c, u, y, out), q = fp(f, c, u, y, out + 0.04);
  P.add(o.glass, new THREE.CircleGeometry(r, 16).rotateY(ang).translate(p[0], p[1], p[2]));
  P.add(o.frame, new THREE.RingGeometry(r, r + Math.max(0.12, r * 0.14), 16).rotateY(ang).translate(q[0], q[1], q[2]));
  P.add(o.frame, new THREE.RingGeometry(r * 0.28, r * 0.4, 8).rotateY(ang).translate(q[0], q[1], q[2]));
  const k = o.spokes ?? 8;
  for (let i = 0; i < k; i++) {
    const t = (i / k) * Math.PI, g = new THREE.PlaneGeometry(0.07 + r * 0.05, 2 * r);
    g.rotateZ(t).rotateY(ang).translate(q[0], q[1], q[2]);
    P.add(o.frame, g);
  }
}

/** A square pinnacle: shaft of half width a from y0 to y1, a cap moulding and a pointed four-sided spirelet of height ht. */
export function pin(P: Parts, mat: MatName, x: number, z: number, a: number, y0: number, y1: number, ht: number, tip?: MatName) {
  if (y1 > y0) P.add(mat, new THREE.BoxGeometry(2 * a, y1 - y0, 2 * a).translate(x, (y0 + y1) / 2, z));
  P.add(mat, new THREE.BoxGeometry(2.5 * a, 0.12 + a * 0.3, 2.5 * a).translate(x, y1 + 0.06 + a * 0.15, z));
  const top = flat(new THREE.ConeGeometry(a * 1.25 * Math.SQRT2, ht, 4, 1).rotateY(Math.PI / 4).translate(x, y1 + ht / 2 + 0.1, z));
  P.add(mat, top);
  if (tip) P.add(tip, flat(new THREE.OctahedronGeometry(a * 0.35, 0)).translate(x, y1 + ht + 0.1, z));
}

/** Octagon prism (flat faces towards the axes) from y0 to y1, radius r to the corners; open = no caps. */
export function oct(r: number, y0: number, y1: number, x = 0, z = 0, open = false, rTop = r): THREE.BufferGeometry {
  return flat(new THREE.CylinderGeometry(rTop, r, y1 - y0, 8, 1, open, Math.PI / 8).translate(x, (y0 + y1) / 2, z));
}

/** Octagonal turret with bands, a cornice and a pointed octagonal spirelet; returns the tip height. */
export function turret8(P: Parts, mat: MatName, x: number, z: number, y0: number, y1: number, r: number, spireH: number,
  o: { bands?: number[]; trim?: MatName; slits?: MatName; tip?: MatName } = {}): number {
  P.add(mat, oct(r, y0, y1, x, z, true));
  const trim = o.trim ?? mat;
  for (const y of o.bands ?? []) P.add(trim, oct(r + 0.08, y, y + 0.22, x, z, true));
  P.add(trim, oct(r + 0.16, y1, y1 + 0.3, x, z));
  if (o.slits) {
    // narrow lancet slits on the cardinal faces of the top stage
    const ap = r * Math.cos(Math.PI / 8) + 0.03, sh = Math.min(1.6, (y1 - y0) * 0.22);
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      P.add(o.slits, new THREE.ShapeGeometry(archShape(r * 0.4, sh, 1.6, 3), 1).rotateY(a)
        .translate(x + Math.sin(a) * ap, y1 - sh - 0.5, z + Math.cos(a) * ap));
    }
  }
  P.add(mat, flat(new THREE.ConeGeometry(r * 0.98, spireH, 8, 1, true, Math.PI / 8).translate(x, y1 + 0.3 + spireH / 2, z)));
  const top = y1 + 0.3 + spireH;
  if (o.tip) P.add(o.tip, flat(new THREE.OctahedronGeometry(Math.max(0.09, r * 0.12), 0)).translate(x, top, z));
  return top;
}

/** A Latin cross standing at (x, y, z), h tall, facing ang (its arms run across the facade). */
export function cross(P: Parts, mat: MatName, x: number, y: number, z: number, h: number, ang = 0, t = 0.12) {
  P.add(mat, new THREE.BoxGeometry(t, h, t).translate(x, y + h / 2, z));
  P.add(mat, new THREE.BoxGeometry(h * 0.56, t, t).rotateY(ang).translate(x, y + h * 0.68, z));
}

export interface GableOpts {
  /** coping (raking moulding) material and size */
  cop?: MatName; copW?: number; copH?: number;
  /** crocket knobs along each rake */
  crockets?: number; crocketMat?: MatName;
}
/**
 * A gable wall on a face: the triangle (u0, y0) - (u1, y0) - apex (middle, y1), t thick, standing just inside the
 * face plane, with raking copings that stand proud of the roof and optional crockets. Returns the apex point.
 */
export function gable(P: Parts, mat: MatName, f: Face, c: number, u0: number, u1: number, y0: number, y1: number, t: number, o: GableOpts = {}): V3 {
  const um = (u0 + u1) / 2;
  const s = new THREE.Shape([new THREE.Vector2(u0 - um, 0), new THREE.Vector2(u1 - um, 0), new THREE.Vector2(0, y1 - y0)]);
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 });
  // the extrusion runs along +z from 0 to t: shift so the outer face sits on the plane, then turn to the face
  g.translate(0, 0, -t);
  g.rotateY(faceAng(f));
  const base = fp(f, c, um, y0, 0);
  g.translate(base[0], base[1], base[2]);
  P.add(mat, flat(g));
  const cop = o.cop ?? mat, cw = o.copW ?? t + 0.2, ch = o.copH ?? 0.32;
  const apex = fp(f, c, um, y1 + ch * 0.5, -t / 2 + 0.06);
  for (const ue of [u0, u1]) {
    const foot = fp(f, c, ue, y0 + ch * 0.5, -t / 2 + 0.06);
    bar(P, cop, foot, apex, cw, ch);
    const k = o.crockets ?? 0;
    for (let i = 1; i <= k; i++) {
      const q = i / (k + 1);
      const px = foot[0] + (apex[0] - foot[0]) * q, py = foot[1] + (apex[1] - foot[1]) * q + ch * 0.5, pz = foot[2] + (apex[2] - foot[2]) * q;
      P.add(o.crocketMat ?? cop, flat(new THREE.ConeGeometry(0.16, 0.42, 4, 1).translate(px, py + 0.2, pz)));
    }
  }
  return fp(f, c, um, y1 + ch, -t / 2 + 0.06);
}

/**
 * A pitched roof over an axis-aligned rectangle with the ridge along `axis` through the middle: two slopes from the
 * eaves (y0) up to the ridge (y1), as single surfaces. ends adds the vertical triangles at each end (in endMat).
 */
export function pitch(T: Tris, mat: MatName, x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, axis: 'x' | 'z',
  o: { ends?: boolean; endMat?: MatName; two?: boolean } = {}) {
  const two = o.two ?? false;
  if (axis === 'x') {
    const zm = (z0 + z1) / 2;
    T.quad(mat, [x0, y0, z0], [x1, y0, z0], [x1, y1, zm], [x0, y1, zm], [0, 1, -(y1 - y0) / (zm - z0)], two);
    T.quad(mat, [x0, y0, z1], [x1, y0, z1], [x1, y1, zm], [x0, y1, zm], [0, 1, (y1 - y0) / (z1 - zm)], two);
    if (o.ends) {
      T.triF(o.endMat ?? mat, [x0, y0, z0], [x0, y0, z1], [x0, y1, zm], [-1, 0, 0], two);
      T.triF(o.endMat ?? mat, [x1, y0, z0], [x1, y0, z1], [x1, y1, zm], [1, 0, 0], two);
    }
  } else {
    const xm = (x0 + x1) / 2;
    T.quad(mat, [x0, y0, z0], [x0, y0, z1], [xm, y1, z1], [xm, y1, z0], [-(y1 - y0) / (xm - x0), 1, 0], two);
    T.quad(mat, [x1, y0, z0], [x1, y0, z1], [xm, y1, z1], [xm, y1, z0], [(y1 - y0) / (x1 - xm), 1, 0], two);
    if (o.ends) {
      T.triF(o.endMat ?? mat, [x0, y0, z0], [x1, y0, z0], [xm, y1, z0], [0, 0, -1], two);
      T.triF(o.endMat ?? mat, [x0, y0, z1], [x1, y0, z1], [xm, y1, z1], [0, 0, 1], two);
    }
  }
}

/** A hipped (fan) roof from an apex down to a ring of eaves points at height y: polygonal apse roofs, spire bases. */
export function hipFan(T: Tris, mat: MatName, ring: V2[], y: number, apex: V3, two = false) {
  for (let i = 0; i + 1 < ring.length; i++) {
    const a = ring[i], b = ring[i + 1];
    const mx = (a[0] + b[0]) / 2 - apex[0], mz = (a[1] + b[1]) / 2 - apex[2];
    T.triF(mat, [a[0], y, a[1]], [b[0], y, b[1]], apex, [mx, Math.hypot(mx, mz) * 0.6 + 0.01, mz], two);
  }
}

/**
 * A pierced (quatrefoil) balustrade along a straight wall head from a to b at height y: a panel h tall, a coping and
 * a row of dark openings on both faces. n is the outward normal of the wall it stands on.
 */
export function balustrade(P: Parts, a: V2, b: V2, y: number, h: number, o: { mat: MatName; cop?: MatName; hole: MatName; pitch?: number; t?: number }) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  if (L < 0.3) return;
  const t = o.t ?? 0.24, ang = Math.atan2(dx, dz) + Math.PI / 2; // facing across the run
  const ux = dx / L, uz = dz / L, nx = uz, nz = -ux;
  P.add(o.mat, new THREE.BoxGeometry(L, h, t).rotateY(-Math.atan2(dz, dx)).translate((a[0] + b[0]) / 2, y + h / 2, (a[1] + b[1]) / 2));
  P.add(o.cop ?? o.mat, new THREE.BoxGeometry(L + 0.1, 0.14, t + 0.14).rotateY(-Math.atan2(dz, dx)).translate((a[0] + b[0]) / 2, y + h + 0.07, (a[1] + b[1]) / 2));
  const pitchU = o.pitch ?? 0.62, k = Math.max(1, Math.floor((L - 0.2) / pitchU)), pad = (L - k * pitchU) / 2;
  const hs = Math.min(h * 0.5, pitchU * 0.62);
  for (let i = 0; i < k; i++) {
    const s = pad + (i + 0.5) * pitchU, cx = a[0] + ux * s, cz = a[1] + uz * s;
    for (const side of [1, -1]) {
      const g = new THREE.PlaneGeometry(hs, hs).rotateZ(Math.PI / 4).rotateY(ang + (side < 0 ? Math.PI : 0));
      g.translate(cx + nx * side * (t / 2 + 0.01), y + h * 0.52, cz + nz * side * (t / 2 + 0.01));
      P.add(o.hole, g);
    }
  }
}

/** Balustrades round a closed axis-aligned rectangle (a wall head), skipping sides listed in skip ('x-' etc.). */
export function balustradeRect(P: Parts, x0: number, z0: number, x1: number, z1: number, y: number, h: number,
  o: { mat: MatName; cop?: MatName; hole: MatName; pitch?: number; t?: number }, skip: Face[] = []) {
  const t = (o.t ?? 0.24) / 2;
  if (!skip.includes('z-')) balustrade(P, [x0, z0 + t], [x1, z0 + t], y, h, o);
  if (!skip.includes('z+')) balustrade(P, [x0, z1 - t], [x1, z1 - t], y, h, o);
  if (!skip.includes('x-')) balustrade(P, [x0 + t, z0], [x0 + t, z1], y, h, o);
  if (!skip.includes('x+')) balustrade(P, [x1 - t, z0], [x1 - t, z1], y, h, o);
}

/**
 * Octagonal spire with gablets (lucarnes) on its faces at the foot: an octagonal drum from y0 to yd (radius r to the
 * corners), gablets gh tall on every face (or every other face), small pinnacles at the drum corners and the
 * spire from yd to the apex y1. Returns the apex height.
 */
export function spire8(P: Parts, mat: MatName, x: number, z: number, y0: number, yd: number, y1: number, r: number,
  o: { gh?: number; every?: 1 | 2; bands?: number[]; trim?: MatName; openings?: MatName; oculi?: MatName; cornerPins?: boolean } = {}): number {
  const trim = o.trim ?? mat, gh = o.gh ?? 2.6;
  if (yd > y0) P.add(mat, oct(r, y0, yd, x, z, true));
  const ap = r * Math.cos(Math.PI / 8), side = 2 * r * Math.sin(Math.PI / 8);
  // tall lancet openings and oculi in the drum faces
  if (o.openings && yd - y0 > 2.5) {
    const oh = (yd - y0) * 0.55;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      P.add(o.openings, new THREE.ShapeGeometry(archShape(side * 0.42, oh, 1.6, 3), 1).rotateY(a)
        .translate(x + Math.sin(a) * (ap + 0.03), y0 + (yd - y0) * 0.12, z + Math.cos(a) * (ap + 0.03)));
      if (o.oculi && k % 2 === 0) {
        P.add(o.oculi, new THREE.CircleGeometry(side * 0.2, 10).rotateY(a)
          .translate(x + Math.sin(a) * (ap + 0.04), y0 + (yd - y0) * 0.12 + oh + side * 0.32, z + Math.cos(a) * (ap + 0.04)));
      }
    }
  }
  P.add(trim, oct(r + 0.1, yd - 0.25, yd, x, z, true));
  // gablets: a triangle on each face at the spire's foot
  for (let k = 0; k < 8; k += o.every ?? 1) {
    const a = (k * Math.PI) / 4;
    const s = new THREE.Shape([new THREE.Vector2(-side / 2, 0), new THREE.Vector2(side / 2, 0), new THREE.Vector2(0, gh)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.3);
    g.rotateY(a).translate(x + Math.sin(a) * (ap + 0.02), yd, z + Math.cos(a) * (ap + 0.02));
    P.add(mat, flat(g));
    // a tiny finial on the gablet's apex
    P.add(trim, flat(new THREE.ConeGeometry(0.1, 0.5, 4, 1)).translate(x + Math.sin(a) * (ap - 0.1), yd + gh + 0.2, z + Math.cos(a) * (ap - 0.1)));
  }
  if (o.cornerPins !== false) {
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
      P.add(trim, flat(new THREE.ConeGeometry(0.16, gh * 0.75, 4, 1)).translate(px, yd + gh * 0.375, pz));
    }
  }
  P.add(mat, flat(new THREE.ConeGeometry(r * 0.92, y1 - yd, 8, 1, true, Math.PI / 8).translate(x, (yd + y1) / 2, z)));
  for (const y of o.bands ?? []) {
    const t = (y - yd) / (y1 - yd), rr = r * 0.92 * (1 - t) + 0.06;
    P.add(trim, oct(rr + 0.05, y, y + 0.22, x, z, true, rr + 0.03));
  }
  return y1;
}
