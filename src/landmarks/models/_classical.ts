// Shared helpers for the churches and mosques added from the November 2026 audit of famous places (Luz Church,
// St Andrew's Kirk, the Armenian Church, St George's Cathedral, the Thousand Lights and Wallajah mosques, the
// Velankanni shrine at Besant Nagar and St Thomas Mount). Never loaded as a landmark.
//
//  - Inst: instanced unit parts (one InstancedMesh per part and material), for columns, urns, bells, merlons.
//  - column(): a classical column (plinth, base, tapered shaft, Ionic, Corinthian or Tuscan capital), instanced.
//  - urn(), bell(): small turned finials and hanging bells, instanced.
//  - balRun(): a balustrade (base, coping and dark slots between balusters) along a straight run, cheap at any length.
//  - entab(): an entablature (architrave, frieze, projecting cornice) over a straight run.
//  - stage(): a square tower stage with corner pilasters, a cornice and arched openings on chosen faces.
//  - stageOct(): an octagonal tower stage with corner columns or pilasters and arched openings.
//  - ribDome(): a lathe dome with raised ribs.
//  - minaretStack(): a multi-stage minaret with balconies, a bulb top and a finial.
//  - stair(): stair flights following the ground along a polyline, with low side walls.
// Everything else comes from _towers (Parts, prism, archShape, flat), _heritage (domes, lathes, clocks, plans),
// _gothic (gable, pitch, lancet, cross, oct, bar) and _saracenic (Tris, cuspedArch, plainBlock).
import * as THREE from 'three';
import type { Kit, MatName } from '../kit';
import { Parts, archShape, flat, type V2 } from './_towers';
import { lathe } from './_heritage';
import { type Face, faceAng, fp } from './_gothic';
import type { V3 } from './_saracenic';

// ------------------------------------------------------------------------------------------- instancing

/** Instanced unit parts: register a unit geometry under a key once, then add instances by matrix. */
export class Inst {
  private b = new Map<string, { name: string; geo: THREE.BufferGeometry; mat: THREE.Material; m: number[] }>();
  constructor(readonly kit: Kit) {}
  add(key: string, make: () => THREE.BufferGeometry, mat: THREE.Material, m: THREE.Matrix4) {
    const k = `${key}|${mat.uuid}`;
    let e = this.b.get(k);
    if (!e) { e = { name: key, geo: make(), mat, m: [] }; this.b.set(k, e); }
    for (let i = 0; i < 16; i++) e.m.push(m.elements[i]);
  }
  /** a palette material, or its floodlit copy when k > 0 */
  m(name: MatName, k = 0): THREE.Material { return k > 0 ? this.kit.lit(name, k) : this.kit.mat(name); }
  get tris(): number {
    let n = 0;
    for (const e of this.b.values()) n += ((e.geo.index ? e.geo.index.count : e.geo.getAttribute('position').count) / 3) * (e.m.length / 16);
    return n;
  }
  build(group: THREE.Group) {
    for (const e of this.b.values()) {
      const n = e.m.length / 16;
      if (!n) continue;
      const mesh = new THREE.InstancedMesh(e.geo, e.mat, n);
      (mesh.instanceMatrix.array as Float32Array).set(e.m);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = `inst:${e.name}`;
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    this.b.clear();
  }
}

/** Translation, turn about +y (0 faces +z) and scale, as one matrix. */
export function tm(x: number, y: number, z: number, turn = 0, sx = 1, sy = sx, sz = sx): THREE.Matrix4 {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn),
    new THREE.Vector3(sx, sy, sz));
}

const merge = (gs: THREE.BufferGeometry[]): THREE.BufferGeometry => {
  const pos: number[] = [];
  for (const g of gs) {
    const n = g.index ? g.toNonIndexed() : g;
    const a = n.getAttribute('position');
    for (let i = 0; i < a.count; i++) pos.push(a.getX(i), a.getY(i), a.getZ(i));
    if (n !== g) n.dispose();
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
};
const cyl = (r0: number, r1: number, y0: number, y1: number, sides: number, open = true) =>
  flat(new THREE.CylinderGeometry(r1, r0, y1 - y0, sides, 1, open, Math.PI / sides).translate(0, (y0 + y1) / 2, 0));
const boxG = (w: number, y0: number, y1: number, d = w) => new THREE.BoxGeometry(w, y1 - y0, d).translate(0, (y0 + y1) / 2, 0);

// ------------------------------------------------------------------------------------------- columns

export type Order = 'ionic' | 'corinthian' | 'tuscan';
/** Unit column: shaft radius 1 at the foot, height 19 (a column of diameter about h / 9.5), front facing +z. */
const UNIT_H = 19;
function shaftGeo(): THREE.BufferGeometry { return cyl(1.0, 0.86, 1.5, 17.3, 12); }
function trimGeo(order: Order): THREE.BufferGeometry {
  const g: THREE.BufferGeometry[] = [boxG(2.6, 0, 0.7), cyl(1.3, 1.08, 0.7, 1.5, 12), cyl(0.95, 0.95, 17.3, 17.55, 12)];
  if (order === 'ionic') {
    g.push(cyl(0.98, 1.08, 17.55, 18.0, 12));
    // the pair of volutes: short cylinders along the facing axis, read as the two spirals from the front
    for (const sx of [-1, 1]) g.push(flat(new THREE.CylinderGeometry(0.46, 0.46, 1.9, 8, 1, false).rotateX(Math.PI / 2).translate(sx * 1.12, 17.95, 0)));
    g.push(boxG(2.45, 18.55, 19.0));
  } else if (order === 'corinthian') {
    g.push(cyl(0.92, 1.28, 17.55, 18.65, 12, false));
    g.push(cyl(1.08, 1.12, 17.55, 18.0, 12));
    g.push(boxG(2.75, 18.65, 19.0));
  } else {
    g.push(cyl(1.0, 1.3, 17.55, 18.2, 12));
    g.push(boxG(2.6, 18.2, 19.0));
  }
  return merge(g);
}
/**
 * A classical column standing at (x, y0, z), h tall to the top of its capital, shaft radius r, its capital turned to
 * face `turn` (0 faces +z). The shaft and the trims (base and capital) can take different materials.
 */
export function column(I: Inst, x: number, y0: number, z: number, h: number, r: number, o: { order?: Order; turn?: number; shaft: THREE.Material; trim?: THREE.Material }) {
  const order = o.order ?? 'ionic';
  const m = tm(x, y0, z, o.turn ?? 0, r, h / UNIT_H, r);
  I.add('colShaft', shaftGeo, o.shaft, m);
  I.add(`colTrim:${order}`, () => trimGeo(order), o.trim ?? o.shaft, m);
}
/** A row of n columns from a to b (inclusive ends). */
export function colRow(I: Inst, a: V2, b: V2, n: number, y0: number, h: number, r: number, o: { order?: Order; turn?: number; shaft: THREE.Material; trim?: THREE.Material }) {
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    column(I, a[0] + (b[0] - a[0]) * t, y0, a[1] + (b[1] - a[1]) * t, h, r, o);
  }
}

// ------------------------------------------------------------------------------------------- small turned parts

function urnGeo(): THREE.BufferGeometry {
  // unit urn 1 tall: square foot, bulb, neck, lid and knob
  const g = lathe([[0.001, 0], [0.26, 0], [0.26, 0.12], [0.14, 0.18], [0.3, 0.4], [0.32, 0.55], [0.2, 0.72], [0.12, 0.78], [0.2, 0.84], [0.08, 0.95], [0.001, 1.0]], 6);
  return g;
}
/** A turned urn finial h tall standing at (x, y, z). */
export function urn(I: Inst, x: number, y: number, z: number, h: number, mat: THREE.Material) {
  I.add('urn', urnGeo, mat, tm(x, y, z, 0, h));
}
function bellGeo(): THREE.BufferGeometry {
  return lathe([[0.001, 0], [0.5, 0], [0.46, 0.12], [0.34, 0.3], [0.3, 0.7], [0.22, 0.9], [0.08, 1.0], [0.001, 1.0]], 8);
}
/** A hanging bell, mouth down, h tall with its crown at (x, y, z). */
export function bell(I: Inst, x: number, y: number, z: number, h: number, mat: THREE.Material) {
  I.add('bell', bellGeo, mat, tm(x, y - h, z, 0, h));
}
function merlonGeo(): THREE.BufferGeometry {
  // a stepped merlon 1 wide, 1 tall, 0.3 deep, base at y = 0
  return merge([boxG(1, 0, 0.62, 0.3), boxG(0.56, 0.62, 1.0, 0.3)]);
}
/** A run of stepped merlons (battlement cresting) along a straight wall head from a to b at height y. */
export function merlons(I: Inst, a: V2, b: V2, y: number, h: number, pitch: number, mat: THREE.Material, w = pitch * 0.55, d = 0.3) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const k = Math.max(1, Math.floor(L / pitch)), pad = (L - k * pitch) / 2, turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let i = 0; i < k; i++) {
    const s = pad + (i + 0.5) * pitch, t = s / L;
    I.add('merlon', merlonGeo, mat, new THREE.Matrix4().compose(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -turn), new THREE.Vector3(w, h, d / 0.3)));
  }
}

// ------------------------------------------------------------------------------------------- balustrades and entablatures

/**
 * A balustrade along a straight run from a to b at height y: a base course, a coping rail and, between them on both
 * faces, dark slots for the spaces between the balusters (two triangles each). t is the thickness.
 */
export function balRun(P: Parts, a: V2, b: V2, y: number, h: number, o: { mat: MatName; slot: MatName; cop?: MatName; t?: number; pitch?: number; posts?: number }) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  if (L < 0.4) return;
  const t = o.t ?? 0.26, rot = -Math.atan2(dz, dx), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
  const ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
  P.add(o.mat, new THREE.BoxGeometry(L, 0.18, t + 0.06).rotateY(rot).translate(cx, y + 0.09, cz));
  P.add(o.cop ?? o.mat, new THREE.BoxGeometry(L + 0.08, 0.16, t + 0.12).rotateY(rot).translate(cx, y + h - 0.08, cz));
  // the baluster layer: a thinner core with slots on both faces
  P.add(o.mat, new THREE.BoxGeometry(L, h - 0.34, t * 0.45).rotateY(rot).translate(cx, y + h / 2 + 0.01, cz));
  const pitch = o.pitch ?? 0.36, k = Math.max(1, Math.floor(L / pitch)), pad = (L - k * pitch) / 2, sh = h - 0.42;
  const ang = Math.atan2(nx, nz);
  for (let i = 0; i < k; i++) {
    const s = pad + (i + 0.5) * pitch;
    for (const side of [1, -1]) {
      const g = new THREE.PlaneGeometry(pitch * 0.5, sh).rotateY(ang + (side < 0 ? Math.PI : 0));
      g.translate(a[0] + ux * s + nx * side * (t * 0.225 + 0.01), y + 0.18 + sh / 2 + 0.03, a[1] + uz * s + nz * side * (t * 0.225 + 0.01));
      P.add(o.slot, g);
    }
  }
  // pedestal posts every so many metres
  if (o.posts && L > o.posts * 1.2) {
    const n = Math.round(L / o.posts);
    for (let i = 0; i <= n; i++) {
      const s = (i * L) / n;
      P.add(o.mat, new THREE.BoxGeometry(0.42, h, t + 0.1).rotateY(rot).translate(a[0] + ux * s, y + h / 2, a[1] + uz * s));
    }
  }
}
/** Balustrades round a closed polygon (each edge pushed in by the half thickness), skipping edges where skip() says so. */
export function balRing(P: Parts, ring: V2[], y: number, h: number, o: { mat: MatName; slot: MatName; cop?: MatName; t?: number; pitch?: number; posts?: number },
  skip?: (a: V2, b: V2) => boolean) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    if (skip?.(a, b)) continue;
    balRun(P, a, b, y, h, o);
  }
}

/** An entablature over a straight run a to b at y: architrave and frieze (h, depth d) and a cornice that oversails by c. */
export function entab(P: Parts, a: V2, b: V2, y: number, h: number, d: number, o: { mat: MatName; cornice?: MatName; c?: number; ch?: number }) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), rot = -Math.atan2(dz, dx), cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
  const c = o.c ?? 0.35, ch = o.ch ?? Math.max(0.25, h * 0.3);
  P.add(o.mat, new THREE.BoxGeometry(L, h * 0.42, d).rotateY(rot).translate(cx, y + h * 0.21, cz));
  P.add(o.mat, new THREE.BoxGeometry(L + 0.1, h * 0.58 - ch, d + 0.1).rotateY(rot).translate(cx, y + h * 0.42 + (h * 0.58 - ch) / 2, cz));
  P.add(o.cornice ?? o.mat, new THREE.BoxGeometry(L + 2 * c, ch, d + 2 * c).rotateY(rot).translate(cx, y + h - ch / 2, cz));
}

// ------------------------------------------------------------------------------------------- arched openings

/** A round-headed (point 1) or pointed opening on a face, with an optional surround. Thin wrapper over archShape. */
export function arch(P: Parts, mat: MatName, f: Face, c: number, u: number, y: number, w: number, h: number, o: { point?: number; frame?: MatName; fw?: number; out?: number } = {}) {
  const out = o.out ?? 0.06, p = fp(f, c, u, y, out);
  P.add(mat, new THREE.ShapeGeometry(archShape(w, h, o.point ?? 1, 5), 1).rotateY(faceAng(f)).translate(p[0], p[1], p[2]));
  if (o.frame) {
    const fw = o.fw ?? 0.2, q = fp(f, c, u, y - fw * 0.3, out * 0.5);
    P.add(o.frame, new THREE.ShapeGeometry(archShape(w + 2 * fw, h + fw * 1.3, o.point ?? 1, 5), 1).rotateY(faceAng(f)).translate(q[0], q[1], q[2]));
  }
}

// ------------------------------------------------------------------------------------------- tower stages

export interface StageOpts {
  wall: MatName; trim: MatName;
  /** corner pilasters (width) or none */
  pil?: number;
  /** cornice depth and height at the top of the stage */
  cd?: number; ch?: number;
  /** arched openings: width, height, sill above the stage foot, material, faces (default all four) */
  open?: { w: number; h: number; sill: number; mat: MatName; faces?: Face[]; frame?: MatName };
}
/** A square tower stage of half width a centred on (x, z) from y0 to y1, with pilasters, cornice and openings. */
export function stage(P: Parts, x: number, z: number, a: number, y0: number, y1: number, o: StageOpts) {
  P.box(o.wall, x - a, y0, z - a, x + a, y1, z + a);
  const cd = o.cd ?? 0.25, ch = o.ch ?? 0.35;
  P.box(o.trim, x - a - cd, y1 - ch, z - a - cd, x + a + cd, y1, z + a + cd);
  if (o.pil) {
    const p = o.pil, e = 0.07;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const xa = x + sx * (a + e), xb = x + sx * (a - p), za = z + sz * (a + e), zb = z + sz * (a - p);
      P.box(o.trim, Math.min(xa, xb), y0, Math.min(za, zb), Math.max(xa, xb), y1 - ch, Math.max(za, zb));
    }
  }
  if (o.open) {
    const op = o.open;
    for (const f of op.faces ?? (['x+', 'x-', 'z+', 'z-'] as Face[])) {
      const c = f[0] === 'x' ? x + (f === 'x+' ? a : -a) : z + (f === 'z+' ? a : -a);
      const u = f[0] === 'x' ? z : x;
      arch(P, op.mat, f, c, u, y0 + op.sill, op.w, op.h, { frame: op.frame, fw: 0.18 });
    }
  }
}

/** Octagon prism (flat faces towards the axes) with radius r to the corners, from y0 to y1; open = no caps. */
export function oct8(r: number, y0: number, y1: number, x = 0, z = 0, open = false, rTop = r): THREE.BufferGeometry {
  return flat(new THREE.CylinderGeometry(rTop, r, y1 - y0, 8, 1, open, Math.PI / 8).translate(x, (y0 + y1) / 2, z));
}
/**
 * An octagonal stage (radius r to the corners) from y0 to y1 with a cornice, arched openings on every face (or every
 * other face) and columns or pilasters at the eight corners (instanced when I is given).
 */
export function stageOct(P: Parts, x: number, z: number, r: number, y0: number, y1: number, o: {
  wall: MatName; trim: MatName; open?: { w: number; h: number; sill: number; mat: MatName; every?: 1 | 2; frame?: MatName };
  cols?: { I: Inst; r: number; mat: THREE.Material; order?: Order };
}) {
  P.add(o.wall, oct8(r, y0, y1, x, z, true));
  P.add(o.trim, oct8(r + 0.22, y1 - 0.32, y1, x, z, false));
  P.add(o.trim, oct8(r + 0.12, y0, y0 + 0.22, x, z, true));
  const ap = r * Math.cos(Math.PI / 8);
  if (o.open) {
    const op = o.open;
    for (let k = 0; k < 8; k += op.every ?? 1) {
      const a = (k * Math.PI) / 4;
      P.add(op.mat, new THREE.ShapeGeometry(archShape(op.w, op.h, 1, 5), 1).rotateY(a).translate(x + Math.sin(a) * (ap + 0.03), y0 + op.sill, z + Math.cos(a) * (ap + 0.03)));
      if (op.frame) P.add(op.frame, new THREE.ShapeGeometry(archShape(op.w + 0.3, op.h + 0.2, 1, 5), 1).rotateY(a).translate(x + Math.sin(a) * (ap + 0.015), y0 + op.sill - 0.06, z + Math.cos(a) * (ap + 0.015)));
    }
  }
  if (o.cols) {
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      column(o.cols.I, x + Math.sin(a) * (r + o.cols.r * 0.4), y0 + 0.22, z + Math.cos(a) * (r + o.cols.r * 0.4), y1 - 0.32 - y0 - 0.22, o.cols.r,
        { order: o.cols.order ?? 'corinthian', turn: a, shaft: o.cols.mat });
    }
  }
}

// ------------------------------------------------------------------------------------------- domes and minarets

/** A lathe dome from (radius, height) pairs with seg sides, and raised ribs (bars) along every rib-th meridian. */
export function ribDome(P: Parts, mat: MatName, rib: MatName, x: number, y: number, z: number, prof: [number, number][], seg = 12, ribs = 12, rw = 0.12) {
  P.add(mat, lathe(prof, seg).translate(x, y, z));
  for (let k = 0; k < ribs; k++) {
    const a = (k / ribs) * Math.PI * 2;
    for (let i = 0; i + 1 < prof.length; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
      const A = new THREE.Vector3(x + Math.sin(a) * (r0 + 0.04), y + y0, z + Math.cos(a) * (r0 + 0.04));
      const B = new THREE.Vector3(x + Math.sin(a) * (r1 + 0.04), y + y1, z + Math.cos(a) * (r1 + 0.04));
      const d = B.clone().sub(A), L = d.length();
      if (L < 1e-3) continue;
      const g = new THREE.BoxGeometry(rw, rw, L);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()));
      g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
      P.add(rib, g);
    }
  }
}

export interface MinStage { h: number; r: number }
/**
 * A minaret: a stack of polygonal stages (bottom up), each topped by a balcony (a projecting ring with a low parapet,
 * with brackets under it when `brackets`), then a small pavilion drum, a bulb dome and a finial. Returns the top.
 */
export function minaretStack(P: Parts, x: number, z: number, y0: number, stages: MinStage[], o: {
  body: MatName; trim: MatName; sides?: number; balcony?: number; dome: MatName; domeH?: number; domeR?: number; drum?: number;
  finial?: MatName; finialH?: number; bands?: MatName;
}): number {
  const sides = o.sides ?? 8, bal = o.balcony ?? 0.45;
  let y = y0;
  for (let i = 0; i < stages.length; i++) {
    const s = stages[i];
    P.add(o.body, flat(new THREE.CylinderGeometry(s.r * 0.97, s.r, s.h, sides, 1, true, Math.PI / sides).translate(x, y + s.h / 2, z)));
    if (o.bands) P.add(o.bands, flat(new THREE.CylinderGeometry(s.r + 0.03, s.r + 0.03, 0.35, sides, 1, true, Math.PI / sides).translate(x, y + s.h * 0.55, z)));
    y += s.h;
    // balcony: a bracketed corbel (a frustum flaring out), the floor slab and a low open parapet
    P.add(o.trim, flat(new THREE.CylinderGeometry(s.r + bal, s.r * 0.98, 0.45, sides, 1, true, Math.PI / sides).translate(x, y + 0.02, z)));
    P.add(o.trim, flat(new THREE.CylinderGeometry(s.r + bal, s.r + bal, 0.16, sides, 1, false, Math.PI / sides).translate(x, y + 0.32, z)));
    P.add(o.trim, flat(new THREE.CylinderGeometry(s.r + bal - 0.04, s.r + bal - 0.04, 0.7, sides, 1, true, Math.PI / sides).translate(x, y + 0.75, z)));
    y += 0.4;
  }
  // a short drum (the pavilion of the muezzin) then the bulb and the finial
  const top = stages[stages.length - 1], dr = o.domeR ?? top.r * 0.9, drum = o.drum ?? top.r * 1.1;
  P.add(o.body, flat(new THREE.CylinderGeometry(top.r * 0.8, top.r * 0.85, drum, sides, 1, true, Math.PI / sides).translate(x, y + drum / 2, z)));
  y += drum;
  P.add(o.trim, flat(new THREE.CylinderGeometry(dr + 0.12, dr + 0.12, 0.18, sides, 1, false, Math.PI / sides).translate(x, y + 0.09, z)));
  y += 0.18;
  const dh = o.domeH ?? dr * 1.5;
  P.add(o.dome, lathe([[dr * 0.92, 0], [dr * 1.08, dh * 0.22], [dr * 1.02, dh * 0.45], [dr * 0.7, dh * 0.7], [dr * 0.32, dh * 0.88], [0.04, dh]], sides).translate(x, y, z));
  y += dh;
  if (o.finial) {
    const fh = o.finialH ?? Math.max(0.8, dr * 1.1);
    P.add(o.finial, lathe([[0.06, 0], [dr * 0.3, fh * 0.2], [dr * 0.34, fh * 0.38], [dr * 0.12, fh * 0.55], [dr * 0.2, fh * 0.68], [0.03, fh]], 6).translate(x, y - 0.05, z));
    y += fh;
  }
  return y;
}

// ------------------------------------------------------------------------------------------- stairs on the ground

/**
 * Stair flights along a polyline: a tread every `step` metres at the ground height there (plus `lift`), each tread a
 * slab reaching `sink` below its top so that it meets the ground, so a climb reads as a run of steps and level
 * stretches as landings. Low side walls follow every tread. ground(x, z) gives the height relative to the origin.
 */
export function stair(P: Parts, pts: V2[], ground: (x: number, z: number) => number, o: {
  width: number; step?: number; lift?: number; sink?: number; tread: MatName; wall?: MatName; wallH?: number; wallT?: number; riserMat?: MatName;
}) {
  const step = o.step ?? 2.4, lift = o.lift ?? 0.12, sink = o.sink ?? 1.6, w = o.width;
  // resample the line at equal spacing
  const samples: { p: V2; t: V2 }[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-3) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) samples.push({ p: [a[0] + (b[0] - a[0]) * ((j + 0.5) / k), a[1] + (b[1] - a[1]) * ((j + 0.5) / k)], t });
  }
  for (const { p, t } of samples) {
    const y = ground(p[0], p[1]) + lift, rot = -Math.atan2(t[1], t[0]);
    P.add(o.tread, new THREE.BoxGeometry(step * 1.04, sink, w).rotateY(rot).translate(p[0], y - sink / 2, p[1]));
    if (o.wall) {
      const wh = o.wallH ?? 0.6, wt = o.wallT ?? 0.3, nx = -t[1], nz = t[0];
      for (const s of [1, -1]) {
        P.add(o.wall, new THREE.BoxGeometry(step * 1.04, sink + wh, wt).rotateY(rot)
          .translate(p[0] + nx * s * (w / 2 + wt / 2), y - sink / 2 + wh / 2, p[1] + nz * s * (w / 2 + wt / 2)));
      }
    }
  }
  return samples.length;
}

/** Points along a polyline every `step` metres (for posts, lamps and stations along a path), with the direction there. */
export function along(pts: V2[], step: number, start = step / 2): { p: V2; t: V2 }[] {
  const out: { p: V2; t: V2 }[] = [];
  let carry = start;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-6) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    let s = carry;
    while (s <= L) { out.push({ p: [a[0] + t[0] * s, a[1] + t[1] * s], t }); s += step; }
    carry = s - L;
  }
  return out;
}

/** Length of a polyline. */
export function polyLen(pts: V2[]): number {
  let L = 0;
  for (let i = 0; i + 1 < pts.length; i++) L += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
  return L;
}

/** A Latin cross of bars h tall standing at (x, y, z), its arms across `turn` (0: arms along x). */
export function crossBar(P: Parts, mat: MatName, x: number, y: number, z: number, h: number, turn = 0, t = 0.14) {
  P.add(mat, new THREE.BoxGeometry(t, h, t).translate(x, y + h / 2, z));
  P.add(mat, new THREE.BoxGeometry(h * 0.58, t, t).rotateY(turn).translate(x, y + h * 0.7, z));
}

/** A point on the ground plane rotated by th about the origin (helper for buildings set at an angle). */
export function rot2(p: V2, th: number): V2 {
  const c = Math.cos(th), s = Math.sin(th);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
}

export type { V2, V3 };

// ------------------------------------------------------------------------------------------- surfaces on the ground

/**
 * A paved surface on the ground: the outline (with holes) triangulated, every triangle split until no edge is longer
 * than maxEdge, and each vertex set at ground(x, z) + lift, so the surface follows a hill. A skirt runs down from the
 * outer edge to ground + drop, so no gap shows where the ground falls away.
 */
export function drapeShape(P: Parts, mat: MatName, outer: V2[], holes: V2[][], ground: (x: number, z: number) => number,
  o: { lift?: number; maxEdge?: number; drop?: number; skirt?: MatName } = {}) {
  const lift = o.lift ?? 0.15, maxE = o.maxEdge ?? 4, drop = o.drop ?? -0.7;
  if (outer.length < 3) return;
  const pts = [...outer, ...holes.flat()];
  const tris = THREE.ShapeUtils.triangulateShape(outer.map(([x, z]) => new THREE.Vector2(x, z)), holes.map((h) => h.map(([x, z]) => new THREE.Vector2(x, z))));
  const pos: number[] = [];
  const emit = (a: V2, b: V2, c: V2) => {
    const A = [a[0], ground(a[0], a[1]) + lift, a[1]], B = [b[0], ground(b[0], b[1]) + lift, b[1]], C = [c[0], ground(c[0], c[1]) + lift, c[1]];
    // face up: wind so the normal points to +y
    const cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (cr < 0) pos.push(...A, ...B, ...C); else pos.push(...A, ...C, ...B);
  };
  const split = (a: V2, b: V2, c: V2, depth: number) => {
    const lab = Math.hypot(b[0] - a[0], b[1] - a[1]), lbc = Math.hypot(c[0] - b[0], c[1] - b[1]), lca = Math.hypot(a[0] - c[0], a[1] - c[1]);
    if (depth > 7 || Math.max(lab, lbc, lca) <= maxE) { emit(a, b, c); return; }
    // split the longest edge in two
    if (lab >= lbc && lab >= lca) { const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; split(a, m, c, depth + 1); split(m, b, c, depth + 1); }
    else if (lbc >= lca) { const m: V2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; split(a, b, m, depth + 1); split(a, m, c, depth + 1); }
    else { const m: V2 = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2]; split(a, b, m, depth + 1); split(m, b, c, depth + 1); }
  };
  for (const [i, j, k] of tris) split(pts[i], pts[j], pts[k], 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  P.add(mat, g);
  // the skirt round the outer edge, every edge broken into maxEdge pieces
  const sk: number[] = [];
  let ar = 0;
  for (let i = 0; i < outer.length; i++) { const [x0, z0] = outer[i], [x1, z1] = outer[(i + 1) % outer.length]; ar += x0 * z1 - x1 * z0; }
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i], b = outer[(i + 1) % outer.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / maxE));
    for (let k = 0; k < n; k++) {
      const p: V2 = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], q: V2 = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n];
      const yp = ground(p[0], p[1]), yq = ground(q[0], q[1]);
      const p0 = [p[0], yp + drop, p[1]], p1 = [p[0], yp + lift, p[1]], q0 = [q[0], yq + drop, q[1]], q1 = [q[0], yq + lift, q[1]];
      if (ar > 0) sk.push(...p0, ...p1, ...q1, ...p0, ...q1, ...q0); else sk.push(...p0, ...q1, ...p1, ...p0, ...q0, ...q1);
    }
  }
  const s = new THREE.BufferGeometry();
  s.setAttribute('position', new THREE.Float32BufferAttribute(sk, 3));
  s.computeVertexNormals();
  P.add(o.skirt ?? mat, s);
}

/**
 * A low wall along a polyline that follows the ground: one sloped slab per piece of at most `step` metres, h above the
 * ground and t thick, its foot sunk `sink` below. skip(p) leaves a gap where it returns true (an entrance).
 */
export function groundWall(P: Parts, mat: MatName, pts: V2[], ground: (x: number, z: number) => number,
  o: { h?: number; t?: number; step?: number; sink?: number; cop?: MatName; closed?: boolean; skip?: (p: V2) => boolean } = {}) {
  const h = o.h ?? 0.8, t = o.t ?? 0.28, step = o.step ?? 4, sink = o.sink ?? 0.6;
  const n = o.closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.2) continue;
    const k = Math.max(1, Math.ceil(L / step)), rot = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (let j = 0; j < k; j++) {
      const p: V2 = [a[0] + ((b[0] - a[0]) * j) / k, a[1] + ((b[1] - a[1]) * j) / k], q: V2 = [a[0] + ((b[0] - a[0]) * (j + 1)) / k, a[1] + ((b[1] - a[1]) * (j + 1)) / k];
      const m: V2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (o.skip?.(m)) continue;
      const yp = ground(p[0], p[1]), yq = ground(q[0], q[1]), len = L / k, slope = Math.atan2(yq - yp, len);
      const g = new THREE.BoxGeometry(len / Math.cos(slope) + 0.02, h + sink, t).translate(0, (h - sink) / 2, 0).rotateZ(slope).rotateY(rot)
        .translate(m[0], (yp + yq) / 2, m[1]);
      P.add(mat, g);
      if (o.cop) P.add(o.cop, new THREE.BoxGeometry(len / Math.cos(slope) + 0.04, 0.1, t + 0.1).translate(0, h + 0.05, 0).rotateZ(slope).rotateY(rot).translate(m[0], (yp + yq) / 2, m[1]));
    }
  }
}
