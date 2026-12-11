// Planting for memorial parks and gardens, every part standing on the record's terrain (kit.groundAt): palms and
// broadleaf shade trees, instanced and drawn in the city's own tree style and colours (src/world/trees.ts: arching
// fronds on a slender trunk, or a lumpy low-poly crown on a short trunk), clipped hedges along lines, topiary balls,
// and raised beds of shrubs, lawn or flowers. Plus small outline helpers (arcs, curves, bands, annular sectors).
// Never loaded as a landmark.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { Parts, rng, type V2 } from './_towers';
import type { Tris, V3 } from './_saracenic';
import { drape } from './_memorial';

// the city's palettes (src/world/trees.ts), so planting in a model matches the illustrated trees round it
const BROAD = [0x4f7f3a, 0x5d8c3f, 0x6a9a47, 0x47723a, 0x76a24c];
const PALM = [0x5e8e3c, 0x6b9a44];
const TRUNK = 0x6b5644, PALM_TRUNK = 0x8a7f6e;
/** the crowns are tinted copies of the kit's grass colour, the trunks of its weathered stone */
const GRASS = 0x6fa34f, WEATHERED = 0xa99b88;

function tint(hex: number, base: number, shade = 1): THREE.Color {
  const a = new THREE.Color(hex), b = new THREE.Color(base);
  return new THREE.Color((a.r / b.r) * shade, (a.g / b.g) * shade, (a.b / b.b) * shade);
}

function geo(pos: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
const flatPos = (g: THREE.BufferGeometry) => Array.from((g.index ? g.toNonIndexed() : g).getAttribute('position').array as Float32Array);

/** A palm crown of unit radius round the top of the trunk: nine fronds in two tiers (the upper ones arching up, the
 * lower ones drooping), both faces, over a short green crownshaft with the spear of the new leaf at the top. */
function palmCrown(): THREE.BufferGeometry {
  const pos: number[] = [];
  const two = (a: V3, b: V3, c: V3) => pos.push(...a, ...b, ...c, ...a, ...c, ...b);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const upper = i % 2 === 0;
    const th = (i / n) * Math.PI * 2 + (upper ? 0 : 0.17);
    const dx = Math.cos(th), dz = Math.sin(th), sx = -dz, sz = dx;
    // (out, up, half width) along the midrib
    const prof: [number, number, number][] = upper
      ? [[0.04, 0.1, 0.03], [0.4, 0.3, 0.14], [0.75, 0.22, 0.12], [1.0, -0.02, 0]]
      : [[0.04, 0.02, 0.03], [0.38, 0.12, 0.13], [0.7, -0.05, 0.11], [0.94, -0.38, 0]];
    const L = prof.map(([r, y, w]) => [dx * r + sx * w, y, dz * r + sz * w] as V3);
    const R = prof.map(([r, y, w]) => [dx * r - sx * w, y, dz * r - sz * w] as V3);
    for (let k = 0; k < 2; k++) { two(L[k], R[k], R[k + 1]); two(L[k], R[k + 1], L[k + 1]); }
    two(L[2], R[2], [dx * prof[3][0], prof[3][1], dz * prof[3][0]]);
  }
  pos.push(...flatPos(new THREE.CylinderGeometry(0.1, 0.13, 0.5, 6, 1, true).translate(0, -0.22, 0)));
  pos.push(...flatPos(new THREE.ConeGeometry(0.045, 0.42, 4, 1, true).translate(0, 0.24, 0)));
  return geo(pos);
}

/** A broadleaf crown of unit radius: three overlapping low-poly lumps, wider than tall (rain tree, neem, copper pod). */
function treeCrown(): THREE.BufferGeometry {
  const pos: number[] = [];
  for (const [x, y, z, r] of [[0, 0, 0, 1], [0.5, -0.18, 0.28, 0.66], [-0.42, -0.12, -0.36, 0.62]] as [number, number, number, number][]) {
    pos.push(...flatPos(new THREE.IcosahedronGeometry(r, 0).translate(x, y, z)));
  }
  return geo(pos).scale(1, 0.72, 1);
}

/** Unit-height trunks (open: the ends are never seen), base at y = 0. */
const trunkGeo = (r0: number, r1: number) => geo(flatPos(new THREE.CylinderGeometry(r1, r0, 1, 6, 1, true).translate(0, 0.5, 0)));

/** A palm: x, z in the model frame; h the height of the crown above the ground, r the crown radius. */
export interface Palm { x: number; z: number; h?: number; r?: number }
/** A broadleaf shade tree: r the crown radius, h the overall height. */
export interface Tree { x: number; z: number; r: number; h?: number }

/**
 * Collects palms and shade trees on the terrain and builds them as four instanced meshes (trunks and crowns), with
 * small seeded variations of height, lean, turn and shade so rows do not look stamped.
 */
export class Grove {
  private palms: { m: THREE.Matrix4; t: THREE.Matrix4; c: THREE.Color }[] = [];
  private trees: { m: THREE.Matrix4; t: THREE.Matrix4; c: THREE.Color; tc: THREE.Color }[] = [];
  private rand: () => number;
  constructor(readonly kit: Kit, readonly lm: Landmark, seed = 11) { this.rand = rng(seed); }

  get count() { return { palms: this.palms.length, trees: this.trees.length }; }

  palm(x: number, z: number, h?: number, r?: number): this {
    const R = this.rand, y = this.kit.groundAt(this.lm, x, z);
    const H = h ?? 8.5 + R() * 4.0, cr = r ?? 3.0 + R() * 0.8;
    // a slight lean (up to 4 degrees) in a random direction; the crown sits on the leaning trunk's top
    const lean = R() * 0.07, dir = R() * Math.PI * 2;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(Math.cos(dir), 0, Math.sin(dir)), lean);
    const base = new THREE.Vector3(x, y - 0.3, z), len = H + 0.3;
    const t = new THREE.Matrix4().compose(base, q, new THREE.Vector3(1, len, 1));
    const top = new THREE.Vector3(0, len, 0).applyQuaternion(q).add(base);
    const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * Math.PI * 2);
    const m = new THREE.Matrix4().compose(top, q.clone().multiply(spin), new THREE.Vector3(cr, cr, cr));
    this.palms.push({ m, t, c: tint(PALM[Math.floor(R() * PALM.length)], GRASS, 0.92 + R() * 0.16) });
    return this;
  }

  tree(x: number, z: number, r: number, h?: number): this {
    const R = this.rand, y = this.kit.groundAt(this.lm, x, z);
    const H = h ?? 2.2 + r * 1.45, cy = H - r * 0.72;
    const w = THREE.MathUtils.clamp(r / 5, 0.8, 1.7);
    const t = new THREE.Matrix4().compose(new THREE.Vector3(x, y - 0.3, z), new THREE.Quaternion(), new THREE.Vector3(w, cy + 0.3, w));
    const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * Math.PI * 2);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y + cy, z), spin, new THREE.Vector3(r, r, r));
    this.trees.push({ m, t, c: tint(BROAD[Math.floor(R() * BROAD.length)], GRASS, 0.92 + R() * 0.16), tc: tint(TRUNK, WEATHERED) });
    return this;
  }

  /** Add the instanced trunks and crowns to the group. */
  build(group: THREE.Group) {
    const add = (g: THREE.BufferGeometry, mat: MatName, ms: THREE.Matrix4[], cs: THREE.Color[], name: string) => {
      if (!ms.length) return;
      const mesh = new THREE.InstancedMesh(g, this.kit.mat(mat), ms.length);
      ms.forEach((m, i) => mesh.setMatrixAt(i, m));
      cs.forEach((c, i) => mesh.setColorAt(i, c));
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = `inst:${name}`;
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      group.add(mesh);
    };
    const pt = tint(PALM_TRUNK, WEATHERED);
    add(trunkGeo(0.24, 0.17), 'weathered', this.palms.map((p) => p.t), this.palms.map(() => pt), 'palmTrunk');
    add(palmCrown(), 'grass', this.palms.map((p) => p.m), this.palms.map((p) => p.c), 'palmCrown');
    add(trunkGeo(0.34, 0.22), 'weathered', this.trees.map((p) => p.t), this.trees.map((p) => p.tc), 'treeTrunk');
    add(treeCrown(), 'grass', this.trees.map((p) => p.m), this.trees.map((p) => p.c), 'treeCrown');
  }
}

/** A clipped hedge along a line (closed: back to the start), h tall and w wide, its foot sunk 0.35 m into the ground. */
export function hedge(T: Tris, mat: MatName, kit: Kit, lm: Landmark, line: V2[], h = 1.0, w = 1.1, closed = false) {
  const n = closed ? line.length : line.length - 1;
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.05) continue;
    T.slab(mat, a, b, kit.groundAt(lm, a[0], a[1]) - 0.35, kit.groundAt(lm, b[0], b[1]) - 0.35, w, h + 0.35);
  }
}

/** Clipped topiary balls (radius r) standing on the ground at each point. */
export function topiary(P: Parts, mat: MatName, kit: Kit, lm: Landmark, pts: V2[], r = 0.7) {
  for (const [x, z] of pts) {
    P.add(mat, new THREE.IcosahedronGeometry(r, 0).scale(1, 0.9, 1).translate(x, kit.groundAt(lm, x, z) + r * 0.75, z));
  }
}

/** A raised bed (shrubs, lawn or flowers) on the outline, its top following the ground top metres above it. */
export function bed(P: Parts, mat: MatName, kit: Kit, lm: Landmark, ring: V2[], top = 0.35) {
  drape(P, mat, kit, lm, ring, top, -0.4, 4);
}

/** Is p inside the polygon (even-odd)? */
export function inside(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/**
 * Points spread through a polygon at least spacing apart (sampled on a 1 m grid and thinned in order), always at
 * least one: where a strip or a blob of tree crowns should become a row or a clump of trees.
 */
export function scatter(ring: V2[], spacing: number): V2[] {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const cand: V2[] = [];
  for (let x = x0 + 0.5; x < x1; x += 1) for (let z = z0 + 0.5; z < z1; z += 1) if (inside([x, z], ring)) cand.push([x, z]);
  // start from the point nearest a corner of the box so rows begin at an end
  cand.sort((p, q) => (p[0] - x0) + (p[1] - z0) - ((q[0] - x0) + (q[1] - z0)));
  const out: V2[] = [];
  for (const p of cand) if (out.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= spacing)) out.push(p);
  if (!out.length) {
    let cx = 0, cz = 0;
    for (const [x, z] of ring) { cx += x; cz += z; }
    out.push([cx / ring.length, cz / ring.length]);
  }
  return out;
}

/** Points on a circular arc round c from angle a0 to a1 (radians, x towards +x, z towards +z). */
export function arc(c: V2, r: number, a0: number, a1: number, n: number): V2[] {
  return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r] as V2; });
}

/** Points on a quadratic curve from a to b pulled towards c. */
export function curve(a: V2, c: V2, b: V2, n: number): V2[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as V2;
  });
}

/** The outline of an annular sector round c, between radii r0 and r1, from angle a0 to a1. */
export function sector(c: V2, r0: number, r1: number, a0: number, a1: number, n = 12): V2[] {
  return [...arc(c, r1, a0, a1, n), ...arc(c, r0, a1, a0, n)];
}

/** The outline of a strip of width w along a line (for beds that follow a curve). */
export function band(line: V2[], w: number): V2[] {
  const L: V2[] = [], R: V2[] = [];
  for (let i = 0; i < line.length; i++) {
    const p = line[Math.max(0, i - 1)], q = line[Math.min(line.length - 1, i + 1)];
    const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz) || 1;
    const nx = (-dz / l) * (w / 2), nz = (dx / l) * (w / 2);
    L.push([line[i][0] + nx, line[i][1] + nz]);
    R.push([line[i][0] - nx, line[i][1] - nz]);
  }
  return [...L, ...R.reverse()];
}
