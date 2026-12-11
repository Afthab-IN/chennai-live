// Shared helpers for memorial parks (the Marina memorials of Anna, MGR, Jayalalithaa and Kalaignar), usable by any
// model: tapered tubes (tusks), arch bands extruded from half-annulus outlines, curved petal ribs, domed kiosks,
// plain pavilions on mapped footprints, canopies, sculpture (a winged horse, a seated lion, seated figures), and
// ground helpers on the record's terrain (kit.groundAt): the ground range under an outline and paving draped over it.
// Never loaded as a landmark.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LocalFeature, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { lathe, domeProf } from './_heritage';
import type { V3 } from './_saracenic';
import { centroid } from './_saracenic';

// ------------------------------------------------------------------------------------------- terrain

/** Is p inside the polygon (even-odd)? */
function inPoly(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/**
 * The ground under a ring from the record's terrain (kit.groundAt, relative to lm.ground): the lowest and highest
 * values over its corners and an interior sample grid, and the value at its centroid. Use lo for plinth bottoms (so
 * they reach below the ground where it dips) and mid or hi for floor levels.
 */
export function groundUnder(kit: Kit, lm: Landmark, ring: V2[], n = 6): { lo: number; hi: number; mid: number } {
  const c = centroid(ring), mid = kit.groundAt(lm, c[0], c[1]);
  let lo = mid, hi = mid;
  const take = (x: number, z: number) => { const y = kit.groundAt(lm, x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); };
  for (const [x, z] of ring) take(x, z);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) {
    const p: V2 = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * j) / n];
    if (inPoly(p, ring)) take(p[0], p[1]);
  }
  return { lo, hi, mid };
}

/** Insert points along every edge of a ring so no edge is longer than step. */
export function densify(ring: V2[], step: number): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.ceil(L / step));
    for (let t = 0; t < k; t++) out.push([a[0] + ((b[0] - a[0]) * t) / k, a[1] + ((b[1] - a[1]) * t) / k]);
  }
  return out;
}

/**
 * Paving that follows the terrain: the ring (densified every step metres) with its top at groundAt + top and side
 * skirts down to groundAt + bottom, so it never floats where the ground falls away nor sinks where it rises. For
 * level surfaces (plazas on plinths) use prism with groundUnder instead.
 */
export function drape(P: Parts, mat: MatName, kit: Kit, lm: Landmark, ring: V2[], top = 0.1, bottom = -0.5, step = 6) {
  const r = densify(ring, step);
  if (r.length < 3) return;
  const ys = r.map(([x, z]) => kit.groundAt(lm, x, z));
  const contour = r.map(([x, z]) => new THREE.Vector2(x, z));
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const pos: number[] = [];
  for (const [a, b, c] of tris) {
    const A = [r[a][0], ys[a] + top, r[a][1]], B = [r[b][0], ys[b] + top, r[b][1]], C = [r[c][0], ys[c] + top, r[c][1]];
    // face up: in (x, z) a clockwise triangle seen from above has a positive cross product here
    const cr = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]);
    if (cr < 0) pos.push(...A, ...B, ...C); else pos.push(...A, ...C, ...B);
  }
  // side skirts, wound to face out of the ring
  let area = 0;
  for (let i = 0; i < r.length; i++) { const [x0, z0] = r[i], [x1, z1] = r[(i + 1) % r.length]; area += x0 * z1 - x1 * z0; }
  for (let i = 0; i < r.length; i++) {
    const j = (i + 1) % r.length;
    const a0 = [r[i][0], ys[i] + bottom, r[i][1]], a1 = [r[i][0], ys[i] + top, r[i][1]];
    const b0 = [r[j][0], ys[j] + bottom, r[j][1]], b1 = [r[j][0], ys[j] + top, r[j][1]];
    if (area > 0) pos.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0); else pos.push(...a0, ...b1, ...a1, ...a0, ...b0, ...b1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  P.add(mat, g);
}

// ------------------------------------------------------------------------------------------- sweeps

/** A tube of n sides along a 3D polyline whose radius runs from radii[0] to radii[last] (tusks, horns, necks). */
export function tube(P: Parts, mat: MatName, pts: V3[], radii: number[], sides = 8, capEnd = true) {
  const n = pts.length;
  if (n < 2) return;
  const pos: number[] = [];
  const frames: { c: THREE.Vector3; u: THREE.Vector3; v: THREE.Vector3; r: number }[] = [];
  let prevU = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = new THREE.Vector3(...pts[Math.max(0, i - 1)]), b = new THREE.Vector3(...pts[Math.min(n - 1, i + 1)]);
    const t = b.sub(a).normalize();
    let u = prevU.clone().sub(t.clone().multiplyScalar(prevU.dot(t)));
    if (u.lengthSq() < 1e-6) u = new THREE.Vector3(1, 0, 0).sub(t.clone().multiplyScalar(t.x));
    u.normalize();
    const v = t.clone().cross(u).normalize();
    prevU = u;
    const r = radii.length === n ? radii[i] : radii[0] + ((radii[radii.length - 1] - radii[0]) * i) / (n - 1);
    frames.push({ c: new THREE.Vector3(...pts[i]), u, v, r });
  }
  const ringPt = (f: (typeof frames)[0], k: number) => {
    const a = (k / sides) * Math.PI * 2;
    return f.c.clone().addScaledVector(f.u, Math.cos(a) * f.r).addScaledVector(f.v, Math.sin(a) * f.r);
  };
  for (let i = 0; i + 1 < n; i++) {
    for (let k = 0; k < sides; k++) {
      const p0 = ringPt(frames[i], k), p1 = ringPt(frames[i], k + 1), q0 = ringPt(frames[i + 1], k), q1 = ringPt(frames[i + 1], k + 1);
      pos.push(...p0.toArray(), ...q0.toArray(), ...q1.toArray(), ...p0.toArray(), ...q1.toArray(), ...p1.toArray());
    }
  }
  if (capEnd) {
    const f = frames[n - 1];
    for (let k = 0; k < sides; k++) {
      const p0 = ringPt(f, k), p1 = ringPt(f, k + 1);
      pos.push(...f.c.toArray(), ...p0.toArray(), ...p1.toArray());
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // the winding depends on the frame handedness: make the side faces look outward
  const nrm = g.getAttribute('normal'), p = g.getAttribute('position');
  const c0 = frames[0].c, c1 = frames[1].c;
  const out = new THREE.Vector3(p.getX(0), p.getY(0), p.getZ(0)).sub(c0.clone().lerp(c1, 0.0));
  if (out.dot(new THREE.Vector3(nrm.getX(0), nrm.getY(0), nrm.getZ(0))) < 0) {
    const arr = p.array as Float32Array;
    for (let i = 0; i < arr.length; i += 9) {
      for (let j = 0; j < 3; j++) { const t = arr[i + 3 + j]; arr[i + 3 + j] = arr[i + 6 + j]; arr[i + 6 + j] = t; }
    }
    g.computeVertexNormals();
  }
  P.add(mat, g);
}

/** Points on a quadratic Bezier curve. */
export function bezier(a: V3, c: V3, b: V3, n: number): V3[] {
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1], s * s * a[2] + 2 * s * t * c[2] + t * t * b[2]]);
  }
  return out;
}

/**
 * An arch band: the half annulus between two half ellipses (outer semi-axes ax, ay; band width w) extruded d deep,
 * standing on the ground at (x, y, z) and facing ang (0 faces +z, PI/2 faces +x). shape 'para' gives a parabolic
 * (pointed-shouldered) arch instead of an elliptical one.
 */
export function archBand(P: Parts, mat: MatName, x: number, y: number, z: number, ang: number, ax: number, ay: number, w: number, d: number,
  o: { seg?: number; shape?: 'ellipse' | 'para' } = {}) {
  const seg = o.seg ?? 16;
  const pt = (sa: number, sy: number, t: number): [number, number] => o.shape === 'para'
    ? [sa * t, sy * (1 - t * t)]
    : [sa * Math.cos(Math.PI * (1 - (t + 1) / 2)), sy * Math.sin(Math.PI * (1 - (t + 1) / 2))];
  const s = new THREE.Shape();
  for (let i = 0; i <= seg; i++) {
    const t = -1 + (2 * i) / seg;
    const [px, py] = pt(ax, ay, t);
    if (i === 0) s.moveTo(px, py); else s.lineTo(px, py);
  }
  for (let i = seg; i >= 0; i--) {
    const t = -1 + (2 * i) / seg;
    const [px, py] = pt(ax - w, ay - w, t);
    s.lineTo(px, py);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -d / 2);
  g.rotateY(ang).translate(x, y, z);
  P.add(mat, flat(g));
}

/**
 * A curved rib in a vertical plane: a band w wide along a curve from its foot (distance r0 from the plane's origin,
 * on the ground) bowing out and up to its tip (r1, h), extruded t thick. Placed at origin (cx, y0, cz) in the
 * horizontal direction dir (radians in x-z, the rib runs from r0 to r1 along it). Used for lotus petals.
 */
export function petalRib(P: Parts, mat: MatName, cx: number, y0: number, cz: number, dir: number, r0: number, r1: number, h: number, w: number, t: number, bow = 0.35) {
  const n = 10, mid: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    // a quarter ellipse bulging outward: r from r0 to r1, height from 0 to h
    const a = (u * Math.PI) / 2;
    const r = r1 + (r0 - r1) * Math.cos(a) + (r0 - r1) * bow * Math.sin(2 * a) * 0.5;
    mid.push([r, h * Math.sin(a)]);
  }
  const left: [number, number][] = [], right: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const p = mid[i], q = mid[Math.min(n, i + 1)], o = mid[Math.max(0, i - 1)];
    const tx = q[0] - o[0], ty = q[1] - o[1], L = Math.hypot(tx, ty) || 1;
    const nx = -ty / L, ny = tx / L, k = (w / 2) * (1 - 0.45 * (i / n));
    left.push([p[0] + nx * k, p[1] + ny * k]);
    right.push([p[0] - nx * k, p[1] - ny * k]);
  }
  const s = new THREE.Shape();
  s.moveTo(left[0][0], Math.max(0, left[0][1]));
  for (const [a, b] of left.slice(1)) s.lineTo(a, b);
  for (const [a, b] of right.reverse()) s.lineTo(a, Math.max(0, b));
  s.closePath();
  // shape x = distance along dir, y = height; extrude across the rib, then turn x onto dir
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -t / 2);
  g.rotateY(-dir).translate(cx, y0, cz);
  P.add(mat, flat(g));
}

// ------------------------------------------------------------------------------------------- buildings

/** A plain white pavilion on a mapped footprint: walls, base course, cornice, parapet, flat roof and openings. */
export function pavilion(P: Parts, ring: V2[], y0: number, h: number, o: { wall?: MatName; trim?: MatName; roof?: MatName; glass?: MatName; open?: boolean; base?: number } = {}) {
  const wall = o.wall ?? 'white', trim = o.trim ?? 'offwhite', roofM = o.roof ?? 'concrete', glass = o.glass ?? 'darkGlass';
  if (ring.length < 3) return;
  const top = y0 + Math.max(2.4, h), base = Math.min(o.base ?? y0 - 1.0, y0 - 0.4);
  P.add(wall, prism(ring, base, top - 0.35));
  P.add(trim, prism(scaleRing(ring, 1.04), top - 0.35, top));
  P.add(roofM, prism(scaleRing(ring, 0.94), top, top + 0.04));
  P.add(trim, prism(scaleRing(ring, 1.02), base, y0 + 0.35));
  // openings: a door in the middle of the longest wall, small windows high on the others (a park building, not
  // an office block)
  const c = centroid(ring);
  let longest = 0, li = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L > longest) { longest = L; li = i; }
  }
  const storeys = Math.max(1, Math.round((top - y0 - 0.6) / 3.6));
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 2.4) continue;
    const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    let nx = uz, nz = -ux;
    if ((mx + nx - c[0]) ** 2 + (mz + nz - c[1]) ** 2 < (mx - c[0]) ** 2 + (mz - c[1]) ** 2) { nx = -nx; nz = -nz; }
    const ang = Math.atan2(nx, nz), k = Math.max(1, Math.floor(L / 4.5));
    for (let s = 0; s < storeys; s++) {
      const yw = y0 + 1.9 + s * 3.6;
      if (yw + 1.0 > top - 0.5) continue;
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k;
        if (i === li && s === 0 && j === Math.floor(k / 2)) continue; // the door's place
        P.add(glass, new THREE.PlaneGeometry(0.9, 0.9).rotateY(ang).translate(a[0] + ux * L * t + nx * 0.03, yw + 0.45, a[1] + uz * L * t + nz * 0.03));
      }
    }
    if (i === li) {
      const t = (Math.floor(k / 2) + 0.5) / k;
      P.add(o.open ? 'black' : 'brick', new THREE.PlaneGeometry(1.3, 2.3).rotateY(ang).translate(a[0] + ux * L * t + nx * 0.03, y0 + 1.15, a[1] + uz * L * t + nz * 0.03));
    }
  }
}

/** Scale a ring about its centroid (a rough inset or outset for convex-ish outlines). */
export function scaleRing(ring: V2[], k: number): V2[] {
  const c = centroid(ring);
  return ring.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k]);
}

/** Inset a ring by d metres: each vertex moves inward along its corner bisector (fine for gentle outlines). */
export function insetRing(ring: V2[], d: number): V2[] {
  const n = ring.length;
  let a = 0;
  for (let i = 0; i < n; i++) { const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % n]; a += x0 * z1 - x1 * z0; }
  const s = a > 0 ? 1 : -1;
  return ring.map((p, i) => {
    const p0 = ring[(i - 1 + n) % n], p2 = ring[(i + 1) % n];
    const e1x = p[0] - p0[0], e1z = p[1] - p0[1], e2x = p2[0] - p[0], e2z = p2[1] - p[1];
    const l1 = Math.hypot(e1x, e1z) || 1, l2 = Math.hypot(e2x, e2z) || 1;
    const n1x = (-e1z / l1) * s, n1z = (e1x / l1) * s, n2x = (-e2z / l2) * s, n2z = (e2x / l2) * s;
    let bx = n1x + n2x, bz = n1z + n2z;
    const bl = Math.hypot(bx, bz) || 1;
    bx /= bl; bz /= bl;
    const c = Math.max(0.35, bx * n1x + bz * n1z);
    return [p[0] + (bx * d) / c, p[1] + (bz * d) / c] as V2;
  });
}

/**
 * A canopy roof slab on a mapped outline, carried on columns inside its edge. With o.at (a ground function) each column
 * stands on its own ground, and with o.h the roof follows the ground at that height (a shelter over a sloping walk);
 * otherwise the roof is level with its top at top.
 */
export function canopy(P: Parts, ring: V2[], y0: number, top: number, o: { mat?: MatName; col?: MatName; t?: number; inset?: number; spacing?: number; round?: boolean;
  at?: (x: number, z: number) => number; h?: number } = {}) {
  const mat = o.mat ?? 'white', col = o.col ?? 'white', t = o.t ?? 0.55, sp = o.spacing ?? 5.5;
  const roofTop = (x: number, z: number) => (o.at && o.h !== undefined ? o.at(x, z) + o.h : top);
  if (o.at && o.h !== undefined) {
    // a slab whose top and underside follow the ground at the canopy height
    const r = densify(ring, 6), ys = r.map(([x, z]) => roofTop(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(r.map(([x, z]) => new THREE.Vector2(x, z)), []);
    const pos: number[] = [];
    const put = (k: number, dy: number) => [r[k][0], ys[k] + dy, r[k][1]];
    for (const [a, b, c] of tris) {
      const A = put(a, 0), B = put(b, 0), C = put(c, 0), cr = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]);
      if (cr < 0) pos.push(...A, ...B, ...C, ...put(a, -t), ...put(c, -t), ...put(b, -t));
      else pos.push(...A, ...C, ...B, ...put(a, -t), ...put(b, -t), ...put(c, -t));
    }
    let area = 0;
    for (let i = 0; i < r.length; i++) { const [x0, z0] = r[i], [x1, z1] = r[(i + 1) % r.length]; area += x0 * z1 - x1 * z0; }
    for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length, a0 = put(i, -t), a1 = put(i, 0), b0 = put(j, -t), b1 = put(j, 0);
      if (area > 0) pos.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0); else pos.push(...a0, ...b1, ...a1, ...a0, ...b0, ...b1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    P.add(mat, g);
  } else P.add(mat, prism(ring, top - t, top));
  const inner = insetRing(ring, o.inset ?? 1.1);
  let carry = 0;
  for (let i = 0; i < inner.length; i++) {
    const a = inner[i], b = inner[(i + 1) % inner.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let s = sp - carry;
    while (s < L) {
      const px = a[0] + ((b[0] - a[0]) * s) / L, pz = a[1] + ((b[1] - a[1]) * s) / L;
      const yb = (o.at ? o.at(px, pz) : y0) - 0.8, yt = roofTop(px, pz) - t;
      if (o.round ?? true) P.add(col, flat(new THREE.CylinderGeometry(0.2, 0.22, yt - yb, 8)).translate(px, (yb + yt) / 2, pz));
      else P.box(col, px - 0.2, yb, pz - 0.2, px + 0.2, yt, pz + 0.2);
      s += sp;
    }
    carry = L - (s - sp);
  }
}

/** An octagonal domed kiosk (open pavilion) of radius r on eight columns, its finial at top. */
export function domedKiosk(P: Parts, cx: number, y0: number, cz: number, r: number, top: number, o: { mat?: MatName; tip?: MatName } = {}) {
  const mat = o.mat ?? 'white', tip = o.tip ?? 'gold';
  const oct = (rr: number, a: number, b: number) => flat(new THREE.CylinderGeometry(rr, rr, b - a, 8, 1, false, Math.PI / 8).translate(cx, (a + b) / 2, cz));
  P.add(mat, oct(r + 0.2, y0 - 0.8, y0 + 0.45));                     // plinth with a step
  P.add(mat, oct(r + 0.55, y0 - 0.8, y0 + 0.2));
  const ch = Math.max(2.6, (top - y0) * 0.5);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + Math.PI / 8, px = cx + Math.sin(a) * (r - 0.3), pz = cz + Math.cos(a) * (r - 0.3);
    P.add(mat, flat(new THREE.CylinderGeometry(0.17, 0.2, ch, 8)).translate(px, y0 + 0.45 + ch / 2, pz));
  }
  const ye = y0 + 0.45 + ch;
  P.add(mat, oct(r + 0.3, ye, ye + 0.45));                            // entablature
  P.add(mat, oct(r + 0.6, ye + 0.45, ye + 0.62));                     // eave lip
  const rest = Math.max(1.2, top - ye - 0.62);
  P.add(mat, oct(r * 0.62, ye + 0.62, ye + 0.62 + rest * 0.22));     // drum
  P.add(mat, lathe(domeProf(r * 0.66, rest * 0.5, 'round', 4), 8, Math.PI / 8).translate(cx, ye + 0.62 + rest * 0.22, cz));
  P.add(tip, lathe([[0.001, 0], [0.16, 0.05], [0.2, 0.18], [0.1, 0.32], [0.05, 0.42], [0.08, 0.5], [0.015, rest * 0.25]], 6)
    .translate(cx, ye + 0.62 + rest * 0.72, cz));
}

// ------------------------------------------------------------------------------------------- sculpture

/** A rearing winged horse (Pegasus) about h tall, standing on its hind legs at (x, y0, z) and facing ang (0 = +z). */
export function pegasus(P: Parts, mat: MatName, x: number, y0: number, z: number, ang: number, h: number) {
  const s = h / 3.7;
  const m = new THREE.Matrix4().makeRotationY(ang).scale(new THREE.Vector3(s, s, s)).setPosition(x, y0, z);
  const tp = (p: V3): V3 => new THREE.Vector3(p[0], p[1], p[2]).applyMatrix4(m).toArray() as V3;
  const limb = (pts: V3[], radii: number[], sides = 6) => tube(P, mat, pts.map(tp), radii.map((r) => r * s), sides);
  const add = (g: THREE.BufferGeometry) => P.add(mat, flat(g).applyMatrix4(m));
  // hind legs planted, the body reared up at about 35 degrees, the neck arched and the head bowed
  for (const sx of [-0.2, 0.2]) {
    limb([[sx, 0, -0.55], [sx, 0.55, -0.35], [sx * 1.1, 1.05, -0.55], [sx * 1.2, 1.5, -0.42]], [0.07, 0.09, 0.13, 0.17]);
    // the raised forelegs, bent at the knee
    limb([[sx, 2.25, 0.8], [sx, 2.05, 1.2], [sx, 1.62, 1.12], [sx, 1.45, 1.3]], [0.11, 0.08, 0.07, 0.06]);
  }
  add(new THREE.SphereGeometry(1, 9, 6).scale(0.4, 0.46, 0.98).rotateX(-0.62).translate(0, 1.9, 0.12));
  limb([[0, 2.35, 0.72], [0, 2.85, 0.95], [0, 3.2, 1.0]], [0.3, 0.22, 0.17], 7);
  add(new THREE.BoxGeometry(0.24, 0.3, 0.68).rotateX(0.95).translate(0, 3.22, 1.27));
  for (const sx of [-0.08, 0.08]) add(new THREE.ConeGeometry(0.05, 0.18, 4).translate(sx, 3.5, 1.05));
  limb([[0, 1.55, -0.85], [0, 1.25, -1.25], [0, 0.75, -1.45], [0, 0.35, -1.35]], [0.12, 0.13, 0.1, 0.05]);
  // the wings: broad feathered fans raised high over the back and swept behind
  // (each wing is drawn in the horse's own vertical plane, shape x running back along the body, then leaned out)
  const pts = [[0, 0], [0.5, 0.25], [1.6, 0.9], [2.25, 1.75], [2.1, 2.05], [1.75, 1.75], [1.5, 1.95], [1.15, 1.6], [0.85, 1.7], [0.55, 1.25], [0.15, 0.7]];
  for (const sx of [-1, 1]) {
    const w = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(w, { depth: 0.08, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.04);
    g.rotateY(Math.PI / 2).rotateZ(-sx * 0.38).translate(sx * 0.24, 2.3, 0.45);
    add(g);
  }
}

/** A seated (sejant) lion on a pedestal, facing ang. h is the lion's height. */
export function lion(P: Parts, mat: MatName, base: MatName, x: number, y0: number, z: number, ang: number, h: number) {
  const s = h / 2.0;
  P.add(base, new THREE.BoxGeometry(1.4 * s, 0.9 * s, 2.1 * s).rotateY(ang).translate(x, y0 + 0.45 * s, z));
  const geos: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry) => geos.push(flat(g));
  add(new THREE.SphereGeometry(1, 7, 5).scale(0.45, 0.6, 0.75).translate(0, 1.25, -0.25));     // haunch and body
  add(new THREE.SphereGeometry(1, 7, 5).scale(0.5, 0.55, 0.45).translate(0, 1.75, 0.35));      // chest and mane
  add(new THREE.BoxGeometry(0.5, 0.45, 0.55).translate(0, 2.15, 0.6));                         // head
  add(new THREE.BoxGeometry(0.3, 0.22, 0.25).translate(0, 2.05, 0.95));                        // muzzle
  for (const sx of [-0.2, 0.2]) add(new THREE.BoxGeometry(0.16, 0.95, 0.2).translate(sx, 1.35, 0.55)); // forelegs
  const m = new THREE.Matrix4().makeRotationY(ang).scale(new THREE.Vector3(s, s, s)).setPosition(x, y0 + 0.25 * s, z);
  for (const g of geos) P.add(mat, g.applyMatrix4(m));
}

/** A seated figure (bronze or stone) on a chair, writing: body, head and a raised forearm with a pen. */
export function seatedFigure(P: Parts, mat: MatName, x: number, y0: number, z: number, ang: number, h: number) {
  const s = h / 2.2, geos: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry) => geos.push(flat(g));
  add(new THREE.BoxGeometry(1.0, 0.95, 0.95).translate(0, 0.48, -0.05));        // chair and lap
  add(new THREE.BoxGeometry(0.95, 1.2, 0.2).translate(0, 1.1, -0.55));          // chair back
  add(new THREE.CylinderGeometry(0.28, 0.33, 0.85, 8).translate(0, 1.4, -0.2)); // torso
  add(new THREE.SphereGeometry(0.2, 8, 6).translate(0, 2.0, -0.15));            // head
  add(new THREE.BoxGeometry(0.42, 0.14, 0.38).translate(0, 0.98, 0.42));        // writing pad on the knee
  add(new THREE.BoxGeometry(0.12, 0.12, 0.45).translate(0.25, 1.15, 0.2));      // forearm with the pen
  add(new THREE.BoxGeometry(0.03, 0.03, 0.22).rotateX(0.6).translate(0.25, 1.15, 0.48));
  for (const sx of [-0.2, 0.2]) add(new THREE.BoxGeometry(0.2, 0.55, 0.22).translate(sx, 0.28, 0.42)); // shins
  const m = new THREE.Matrix4().makeRotationY(ang).scale(new THREE.Vector3(s, s, s)).setPosition(x, y0, z);
  for (const g of geos) P.add(mat, g.applyMatrix4(m));
}

export type { LocalFeature };
