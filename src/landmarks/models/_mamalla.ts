// Shared helpers for Mamallapuram's granite: the hill of the Group of Monuments (mamallapuram_hill), Arjuna's Penance
// (arjunas_penance) and the Tiger Cave at Saluvankuppam (tiger_cave). The Pallava sculptors worked the rock where they
// found it: smooth whaleback sheet rock, rounded boulders, and near-vertical scarps that they dressed flat and cut cave
// temples into. Never loaded as a landmark (files starting with "_" are helpers).
//
// ------------------------------------------------------------------------------------------------ API
//   rockFace(P, m, M, knots, ends, deep, back, o)   a rock face swept along x in frame M (+z out of the face): a carved
//                                    near-vertical face leaning back, a ragged top edge rolling over into a rounded
//                                    crown, the back sinking into the hill. o.y0 makes a lintel (the face starts at y0
//                                    and the underside is closed flat), for the rock over a cave's opening. The Penance
//                                    relief, the Krishna Mandapam's Govardhana rock and every cave front use it.
//   faceLine(kit, lm, pt, rockIds)   where the Penance face runs: the nearest long edge of the mapped bare rock to the
//                                    relief point, turned to run northwards; both arjunas_penance and the hill use it,
//                                    so the hill's rock stops exactly at the relief.
//   Stones                           smooth-shaded instanced boulders (seven unit shapes, small and big), tinted per
//                                    instance; add(kind, mat, matrix, tint); build(group).
//   sheet(kit, group, o)             smooth sheet rock: a height field on a grid, drawn where o.use(x, z) says, its
//                                    triangles split between materials by o.mat(x, z, normal); returns the triangle count.
//   cave(P, M, o)                    a rock-cut cave temple front in frame M (origin on the floor at the middle of the
//                                    facade, +z out of the rock): the rock round it in three pieces (left, right and the
//                                    lintel over the opening), the dressed facade, the hall behind (floor, back wall,
//                                    ceiling), the shrine cells in the back wall, pillars (on seated lions, or plain
//                                    square with an octagonal middle), the cornice with kudu arches and a row of shalas,
//                                    a porch and steps. Returns the heights it used.
//   smoothstep, lerp                 small utilities
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Landmark } from '../../data/types';
import type { Kit, MatName } from '../kit';
import { GB, Pal, type PMat, type V2, type V3, noise2, place } from './_pallava';
import { rng } from './_towers';

export const smoothstep = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * (3 - 2 * u); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ------------------------------------------------------------------------------------- the rock face

/** Piecewise straight outline through knots, roughened so the top edge reads as broken rock. */
export function outline(k: V2[], x: number): number {
  let y = k[k.length - 1][1];
  if (x <= k[0][0]) y = k[0][1];
  else for (let i = 0; i + 1 < k.length; i++) {
    if (x <= k[i + 1][0]) { const t = (x - k[i][0]) / (k[i + 1][0] - k[i][0]); y = k[i][1] + (k[i + 1][1] - k[i][1]) * t; break; }
  }
  return y + 0.22 * Math.sin(x * 1.9 + 1.3) + 0.12 * Math.sin(x * 4.3 + 0.4) + 0.06 * Math.sin(x * 9.1);
}

/** How far the face bends back near a block's ends (rounded outer ends, a narrow V at a cleft). */
function bend(x: number, x0: number, x1: number, e0: number, b0: number, e1: number, b1: number): number {
  let z = 0;
  if (e0 > 0 && x < x0 + e0) { const s = Math.min(1, (x0 + e0 - x) / e0); z -= b0 * (1 - Math.sqrt(1 - s * s)); }
  if (e1 > 0 && x > x1 - e1) { const s = Math.min(1, (x - (x1 - e1)) / e1); z -= b1 * (1 - Math.sqrt(1 - s * s)); }
  return z;
}

export interface Rock { h: (x: number) => number; z: (x: number, y: number) => number; x0: number; x1: number }

/**
 * A rock face in frame M (x along the face, y up, +z out of it), swept from sections: the face near vertical and nearly
 * flat (leaning back `lean` per metre, with a slight ripple), its ragged top edge (the knots) rolling over into a
 * rounded crown, and the long back sinking `deep` metres into the hill behind. ends = [e0, b0, e1, b1]: over e metres
 * at each end the face bends back b metres. With o.y0 the face starts at y0 instead of below the ground and the
 * underside is closed flat (the rock over a cave's opening). Both end caps are closed.
 */
export function rockFace(P: Pal, m: PMat, M: THREE.Matrix4, k: V2[], ends: [number, number, number, number], deep: number,
  back: PMat = m, o: { lean?: number; y0?: number; foot?: number; rough?: number; seed?: number; step?: number } = {}): Rock {
  const x0 = k[0][0], x1 = k[k.length - 1][0];
  const [e0, b0, e1, b1] = ends;
  const lean = o.lean ?? 0.07, foot = o.foot ?? -1.6, rough = o.rough ?? 0.05, sd = o.seed ?? 4;
  const h = (x: number) => outline(k, x);
  const zb = (x: number) => bend(x, x0, x1, e0, b0, e1, b1);
  const fz = (x: number, y: number) => zb(x) - lean * y + rough * noise2(x * 1.7, y * 1.3, sd);
  const n = Math.max(o.y0 !== undefined ? 4 : 10, Math.round((x1 - x0) / (o.step ?? 0.45)));
  const secs: V3[][] = [];
  const lintel = o.y0 !== undefined, y0 = o.y0 ?? 0;
  for (let i = 0; i <= n; i++) {
    const x = x0 + (i / n) * (x1 - x0), hh = h(x), ze = zb(x), zt = fz(x, hh);
    let s: V3[];
    if (!lintel) {
      s = [[x, foot, ze + 0.15], [x, 0, fz(x, 0)]];
      for (const t of [0.25, 0.5, 0.75]) s.push([x, t * hh, fz(x, t * hh)]);
      // (blocks shallower than 9 m keep the crown's back inside their depth, so the profile never folds over)
      const cb = deep >= 9 ? 4.5 : deep * 0.42;
      s.push([x, hh, zt], [x, hh + 0.18, zt - Math.min(0.7, cb * 0.2)], [x, hh + 0.24, zt - Math.min(2.2, cb * 0.55)], [x, hh + 0.1, ze - cb], [x, hh * 0.82, ze - deep * 0.5],
        [x, hh * 0.5, ze - deep * 0.75], [x, hh * 0.18, ze - deep * 0.92], [x, foot, ze - deep]);
    } else {
      const hy = Math.max(hh, y0 + 0.4);
      s = [[x, y0, fz(x, y0)], [x, (y0 + hy) / 2, fz(x, (y0 + hy) / 2)], [x, hy, fz(x, hy)], [x, hy + 0.16, fz(x, hy) - 0.6],
        [x, hy + 0.2, ze - Math.min(2.0, deep * 0.3)], [x, lerp(y0, hy, 0.75), ze - deep * 0.7], [x, y0, ze - deep]];
    }
    secs.push(s);
  }
  const faceTop = lintel ? 2 : 5;
  const g = new GB(), gb = new GB();
  for (let i = 0; i < n; i++) {
    for (let j = 0; j + 1 < secs[i].length; j++) {
      const a = secs[i][j], b = secs[i + 1][j], c = secs[i + 1][j + 1], d = secs[i][j + 1];
      (j < faceTop ? g : gb).quad(a, b, c, d, [0, -(d[2] - a[2]), d[1] - a[1]]);
    }
    if (lintel) {
      // the flat underside (the hall's ceiling)
      const a = secs[i][0], b = secs[i + 1][0], c = secs[i + 1][secs[i + 1].length - 1], d = secs[i][secs[i].length - 1];
      gb.quad(a, b, c, d, [0, -1, 0]);
    }
  }
  for (const [i, sx] of [[0, -1], [n, 1]] as const) {
    const s = secs[i];
    let cy = 0, cz = 0;
    for (const p of s) { cy += p[1]; cz += p[2]; }
    const c: V3 = [s[0][0], cy / s.length, cz / s.length];
    for (let j = 0; j < s.length; j++) {
      if (!lintel && j + 1 >= s.length) break;
      gb.tri(c, s[j], s[(j + 1) % s.length], [sx, 0, 0]);
    }
  }
  P.gb(m, g, M);
  P.gb(back, gb, M);
  return { h, z: fz, x0, x1 };
}

/**
 * Where the Penance face runs, in the model frame of `lm`: the long edge (10 m or more) of the mapped bare rock nearest
 * the relief point that runs within about 26 degrees of north, turned to run northwards; `nrm` points out of the face
 * (towards the street, east) and `c` is the frame origin 1.2 m behind the foot. The same answer in any model frame.
 */
export function faceLine(kit: Kit, lm: Landmark, pt: V2, rockIds: string[]): { foot: V2; dir: V2; nrm: V2; c: V2 } {
  const east = kit.toLocal(lm, lm.x + 1, lm.z), north = kit.toLocal(lm, lm.x, lm.z - 1);
  const c0 = Math.cos(0.26), s0 = Math.sin(0.26);
  let dir: V2 = [north[0] * c0 + east[0] * s0, north[1] * c0 + east[1] * s0];
  let foot: V2 = [pt[0] - 0.3 * north[0] + 3.5 * east[0], pt[1] - 0.3 * north[1] + 3.5 * east[1]];
  let best = 15;
  for (const id of rockIds) {
    const r = kit.feature(lm, id)?.ring;
    if (!r) continue;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
      if (l2 < 100) continue;
      const t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dz) / l2));
      const q: V2 = [a[0] + dx * t, a[1] + dz * t];
      const d = Math.hypot(q[0] - pt[0], q[1] - pt[1]);
      let u: V2 = [dx / Math.sqrt(l2), dz / Math.sqrt(l2)];
      if (u[0] * east[1] - u[1] * east[0] < 0) u = [-u[0], -u[1]];
      const ang = Math.atan2(u[1], u[0]) - Math.atan2(-east[0], east[1]);
      if (d < best && Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang))) < 0.45) { best = d; dir = u; foot = q; }
    }
  }
  let nrm: V2 = [-dir[1], dir[0]];
  if (nrm[0] * east[0] + nrm[1] * east[1] < 0) nrm = [-nrm[0], -nrm[1]];
  return { foot, dir, nrm, c: [foot[0] - nrm[0] * 1.2, foot[1] - nrm[1] * 1.2] };
}

// ------------------------------------------------------------------------------------- boulders

/**
 * A smooth rounded rock of radius about 1 with a flattened underside: an icosphere pushed about by noise (a little
 * squashed, lumpier on the big ones), indexed so its normals are smooth. Detail 1 is 80 triangles, 2 is 320.
 */
export function smoothRock(seed: number, detail: number, o: { flat?: number; lump?: number; squash?: number } = {}): THREE.BufferGeometry {
  const ico = new THREE.IcosahedronGeometry(1, detail);
  ico.deleteAttribute('normal');
  ico.deleteAttribute('uv');
  const g = mergeVertices(ico, 1e-4);
  ico.dispose();
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const lump = o.lump ?? 0.14, flat = o.flat ?? -0.5, squash = o.squash ?? 0.82;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = 1 + lump * noise2(x * 7 + seed, z * 7 - seed, seed) + 0.6 * lump * Math.sin(y * 5 + seed * 1.3) * Math.cos(x * 3 - seed);
    p.setXYZ(i, x * k, Math.max(flat, y * k * squash), z * k);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** Smooth-shaded instanced boulders: kinds 0..3 small (80 triangles), 4..6 big (320). Tinted per instance. */
export class Stones {
  private sets = new Map<string, { kind: number; mat: PMat; m: number[]; c: number[] }>();
  private units: THREE.BufferGeometry[] = [];
  readonly rand: () => number;
  constructor(readonly kit: Kit, seed = 5, readonly litStrength = 0.4) {
    this.rand = rng(seed);
    for (const [s, d] of [[3, 1], [11, 1], [19, 1], [27, 1], [7, 2], [13, 2], [29, 2]] as const) {
      this.units.push(smoothRock(s, d, { lump: d === 2 ? 0.16 : 0.13 }));
    }
  }
  /** one instance; matrix is the rock's frame (it is radius 1 in it); tint multiplies the material colour */
  add(kind: number, mat: PMat, matrix: THREE.Matrix4, tint = 1) {
    const key = `${kind}|${mat}`;
    let s = this.sets.get(key);
    if (!s) { s = { kind, mat, m: [], c: [] }; this.sets.set(key, s); }
    for (let i = 0; i < 16; i++) s.m.push(matrix.elements[i]);
    s.c.push(tint, tint, tint * (0.98 + 0.04 * this.rand()));
  }
  /** a boulder of radius r (metres) sitting on y (sunk `sink` of its radius), turned at random */
  rock(x: number, y: number, z: number, r: number, mat: PMat, o: { big?: boolean; sink?: number; flat?: number; stretch?: number; tint?: number; turn?: number } = {}) {
    const R = this.rand;
    const kind = o.big ? 4 + Math.floor(R() * 3) : Math.floor(R() * 4);
    const st = o.stretch ?? (0.85 + R() * 0.4);
    const M = place(x, y - r * (o.sink ?? 0.3), z, o.turn ?? R() * Math.PI * 2, r * st, r * (o.flat ?? (0.75 + R() * 0.2)), r * (2 - st) * (0.9 + R() * 0.2));
    this.add(kind, mat, M, o.tint ?? (0.9 + R() * 0.16));
  }
  triangles(): number {
    let n = 0;
    for (const s of this.sets.values()) n += ((this.units[s.kind].index?.count ?? 0) / 3) * (s.m.length / 16);
    return n;
  }
  build(group: THREE.Group) {
    for (const [key, s] of this.sets) {
      const n = s.m.length / 16;
      if (!n) continue;
      const mat = s.mat.endsWith('*') ? this.kit.lit(s.mat.slice(0, -1) as MatName, this.litStrength) : this.kit.mat(s.mat as MatName);
      const mesh = new THREE.InstancedMesh(this.units[s.kind], mat, n);
      (mesh.instanceMatrix.array as Float32Array).set(s.m);
      mesh.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < n; i++) mesh.setColorAt(i, new THREE.Color(s.c[i * 3], s.c[i * 3 + 1], s.c[i * 3 + 2]));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = `inst:stone:${key}`;
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    this.sets.clear();
  }
}

// ------------------------------------------------------------------------------------- sheet rock

export interface SheetOpts {
  /** grid origin, cell size and cell counts (model frame) */
  x0: number; z0: number; cell: number; nx: number; nz: number;
  /** surface height (relative to the model origin) */
  H: (x: number, z: number) => number;
  /** whether the cell with this centre is drawn */
  use: (x: number, z: number) => boolean;
  /** material of a triangle from its centre and normal */
  mat: (x: number, z: number, n: THREE.Vector3) => MatName;
}

/**
 * Smooth sheet rock over a height field: one shared vertex grid (so the normals are smooth across the rock), the
 * cells that pass `use` split along their flatter diagonal, then one mesh per material. Returns the triangle count.
 */
export function sheet(kit: Kit, group: THREE.Group, o: SheetOpts): number {
  const { x0, z0, cell, nx, nz } = o;
  const W = nx + 1;
  const pos = new Float32Array(W * (nz + 1) * 3);
  const have = new Uint8Array(W * (nz + 1));
  const vid = (i: number, j: number) => {
    const k = j * W + i;
    if (!have[k]) {
      const x = x0 + i * cell, z = z0 + j * cell;
      pos[k * 3] = x; pos[k * 3 + 1] = o.H(x, z); pos[k * 3 + 2] = z;
      have[k] = 1;
    }
    return k;
  };
  const tris: number[] = [];
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const cx = x0 + (i + 0.5) * cell, cz = z0 + (j + 0.5) * cell;
      if (!o.use(cx, cz)) continue;
      const a = vid(i, j), b = vid(i + 1, j), c = vid(i, j + 1), d = vid(i + 1, j + 1);
      // triangles wound so they face up (+y): a(i,j) -> c(i,j+1) -> b(i+1,j)
      if (Math.abs(pos[a * 3 + 1] - pos[d * 3 + 1]) < Math.abs(pos[b * 3 + 1] - pos[c * 3 + 1])) tris.push(a, c, d, a, d, b);
      else tris.push(a, c, b, b, c, d);
    }
  }
  // area-weighted vertex normals over the whole sheet
  const nrm = new Float32Array(pos.length);
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const fn: THREE.Vector3[] = [];
  for (let t = 0; t < tris.length; t += 3) {
    va.fromArray(pos, tris[t] * 3); vb.fromArray(pos, tris[t + 1] * 3); vc.fromArray(pos, tris[t + 2] * 3);
    e1.subVectors(vb, va); e2.subVectors(vc, va);
    const n = new THREE.Vector3().crossVectors(e1, e2);
    if (n.y < 0) n.negate();
    fn.push(n.clone().normalize());
    for (const v of [tris[t], tris[t + 1], tris[t + 2]]) { nrm[v * 3] += n.x; nrm[v * 3 + 1] += n.y; nrm[v * 3 + 2] += n.z; }
  }
  const byMat = new Map<MatName, { p: number[]; n: number[] }>();
  for (let t = 0, f = 0; t < tris.length; t += 3, f++) {
    const cx = (pos[tris[t] * 3] + pos[tris[t + 1] * 3] + pos[tris[t + 2] * 3]) / 3;
    const cz = (pos[tris[t] * 3 + 2] + pos[tris[t + 1] * 3 + 2] + pos[tris[t + 2] * 3 + 2]) / 3;
    const m = o.mat(cx, cz, fn[f]);
    let b = byMat.get(m);
    if (!b) { b = { p: [], n: [] }; byMat.set(m, b); }
    for (const v of [tris[t], tris[t + 1], tris[t + 2]]) {
      b.p.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]);
      const l = Math.hypot(nrm[v * 3], nrm[v * 3 + 1], nrm[v * 3 + 2]) || 1;
      b.n.push(nrm[v * 3] / l, nrm[v * 3 + 1] / l, nrm[v * 3 + 2] / l);
    }
  }
  for (const [m, b] of byMat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
    g.computeBoundingSphere();
    group.add(kit.mesh(g, m));
  }
  return tris.length / 3;
}

// ------------------------------------------------------------------------------------- rock-cut caves

export interface CaveOpts {
  /** the opening between the end pilasters, its height from the floor to the architrave, and the hall's depth */
  w: number; h: number; deep: number;
  /** free pillars across the front row; a second row inside (Koneri, Dharmaraja); pillar style */
  pillars: number; rows?: number; kind: 'lion' | 'plain';
  /** the pillars stand this far back from the rock face (the Varaha front is recessed 46 cm) */
  recess?: number;
  /** shrine cells in the back wall, and the one in the middle projecting (a porch on two lion pillars: Mahishasuramardini) */
  cells?: number; porch?: boolean;
  /** cornice ornament: kudu arches along the kapota and shalas above it */
  kudus?: number; shalas?: number;
  /** floor height above the rock at the front, reached by this many steps */
  plinth?: number; steps?: number;
  /** the rock round the opening: how far it runs on beyond each end, how high over the opening, how deep behind */
  side?: number; above?: number; back?: number;
  /** a ragged top for the rock (relative heights over the opening top, from left to right), else a dome */
  top?: number[];
  rock: PMat; face?: PMat; trim?: PMat; dark?: PMat; seed?: number;
}

/**
 * A rock-cut cave temple front in frame M: origin on the hall floor at the middle of the facade, +z out of the rock.
 * Returns { top } the rock's crown height over the facade (relative to the floor) and the rock's outline knots.
 */
export function cave(P: Pal, M: THREE.Matrix4, o: CaveOpts): { top: number; width: number } {
  const w = o.w, h = o.h, deep = o.deep;
  const rock = o.rock, face = o.face ?? rock, trim = o.trim ?? face, dark = o.dark ?? 'darkGranite';
  const side = o.side ?? 2.5, above = o.above ?? 2.6, back = o.back ?? Math.max(6, deep + 3);
  const kap = Math.max(0.45, h * 0.15);
  const yTop = h + kap + above;
  // the rock's top edge across the whole front, from the left end to the right
  const xl = -w / 2 - side, xr = w / 2 + side;
  const tops = o.top ?? [0.45, 0.85, 1.0, 1.0, 0.85, 0.5];
  const knots: V2[] = tops.map((t, i) => [xl + (i / (tops.length - 1)) * (xr - xl), h + kap + 0.3 + (yTop - h - kap - 0.3) * t]);
  const sub = (a: number, b: number): V2[] => {
    const out: V2[] = [[a, outline(knots, a) - 0.3]];
    for (const k of knots) if (k[0] > a + 0.2 && k[0] < b - 0.2) out.push(k);
    out.push([b, outline(knots, b) - 0.3]);
    return out;
  };
  const sd = o.seed ?? 7;
  const fy = Math.max(0, o.plinth ?? 0);
  // the rock: left and right of the opening down to below the ground, and the lintel over it
  rockFace(P, rock, M, sub(xl, -w / 2), [Math.min(side * 0.8, 2.2), Math.min(side * 0.6, 1.6), 0, 0], back, rock, { lean: 0.02, seed: sd, foot: -1.6 - fy });
  rockFace(P, rock, M, sub(w / 2, xr), [0, 0, Math.min(side * 0.8, 2.2), Math.min(side * 0.6, 1.6)], back, rock, { lean: 0.02, seed: sd + 1, foot: -1.6 - fy });
  rockFace(P, rock, M, sub(-w / 2, w / 2), [0, 0, 0, 0], back, rock, { lean: 0.02, seed: sd + 2, y0: h, step: 0.8 });
  // the dressed facade: a flat panel round the opening, the end pilasters and the cornice band
  const fg = new GB(), tg = new GB(), dk = new GB();
  const pw = Math.max(0.4, w * 0.045);
  fg.box(-w / 2 - 0.9, -0.05, -0.02, -w / 2, h + kap + 0.5, 0.1, true);
  fg.box(w / 2, -0.05, -0.02, w / 2 + 0.9, h + kap + 0.5, 0.1, true);
  fg.box(-w / 2 - 0.9, h, -0.02, w / 2 + 0.9, h + kap + 0.5, 0.1, true, true);
  for (const sx of [-1, 1]) tg.box(sx * (w / 2) - (sx > 0 ? 0 : pw), 0, 0.06, sx * (w / 2) + (sx > 0 ? pw : 0), h, 0.24, false);
  // kapota: a roll cornice standing out over the front
  tg.frustum(0, 0.12, h + 0.05, h + kap * 0.55, w + 1.2, 0.3, w + 1.4, 0.75, false, true);
  tg.frustum(0, 0.22, h + kap * 0.55, h + kap, w + 1.4, 0.75, w + 1.3, 0.55, true, false);
  const kn = o.kudus ?? 0;
  for (let i = 0; i < kn; i++) {
    // a kudu: a horseshoe arch on the kapota's face
    const x = -w / 2 + ((i + 0.5) * w) / kn, kw = Math.min(0.55, (w / kn) * 0.6);
    tg.frustum(x, 0.48, h + kap * 0.3, h + kap * 0.85, kw, 0.12, kw * 0.75, 0.1, true);
    tg.frustum(x, 0.48, h + kap * 0.85, h + kap * 1.12, kw * 0.75, 0.1, 0.04, 0.06, false);
  }
  P.gb(face, fg, M);
  P.gb(trim, tg, M);
  const sn = o.shalas ?? 0;
  for (let i = 0; i < sn; i++) {
    const x = -w / 2 + ((i + 0.5) * w) / sn;
    const big = i % 2 === Math.floor(sn / 2) % 2;
    P.put(big ? 'shala' : 'kuta', trim, M, x, h + kap, -0.05, 0, big ? Math.min(1.3, (w / sn) * 0.8) : 0.65, big ? 0.75 : 0.65, 0.75);
  }
  // the hall: floor, back wall and the inner faces of the rock round it (the jambs are the rock's end caps)
  const fl = new GB();
  fl.box(-w / 2 - 0.02, -0.4, -deep, w / 2 + 0.02, 0, 0.25, true);
  P.gb(face, fl, M);
  dk.quad([-w / 2, 0, -deep], [w / 2, 0, -deep], [w / 2, h, -deep], [-w / 2, h, -deep], [0, 0, 1]);
  // shrine cells in the back wall: dark doorways in a dressed frame, the middle one projecting
  const nc = o.cells ?? 1;
  if (nc > 0) {
    const cw = Math.min(1.5, (w / nc) * 0.5);
    const cg = new GB();
    for (let i = 0; i < nc; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / nc;
      const mid = i === Math.floor(nc / 2) && nc % 2 === 1;
      const zf = -deep + (mid ? 0.6 : 0.25);
      if (mid) cg.box(x - cw * 0.9, 0, -deep, x + cw * 0.9, h * 0.92, zf, true);
      const blk = new GB();
      blk.box(x - cw / 2, 0.25, zf, x + cw / 2, h * 0.72, zf + 0.03);
      P.gb('black', blk, M);
      // the steps up to the cell
      const st = new GB();
      st.box(x - cw / 2 - 0.1, 0, zf, x + cw / 2 + 0.1, 0.25, zf + 0.35);
      P.gb(face, st, M);
    }
    P.gb(face, cg, M);
  }
  P.gb(dark, dk, M);
  // pillars: the front row just behind the face, a second row inside
  const np = o.pillars, rows = o.rows ?? 1, rec = o.recess ?? 0.25;
  const ph = h - 0.02;
  for (let r = 0; r < rows; r++) {
    const zr = -rec - r * Math.min(1.6, deep * 0.4);
    for (let i = 0; i < np; i++) {
      const x = -w / 2 + ((i + 1) * w) / (np + 1);
      if (o.kind === 'lion' && r === 0) P.put('pillar', trim, M, x, 0, zr, 0, ph * 0.36, ph, ph * 0.36);
      else plainPillar(P, trim, M, x, zr, ph, Math.max(0.42, Math.min(0.7, w / (np + 1) * 0.3)));
    }
  }
  // a porch before the middle cell on two lion pillars (Mahishasuramardini)
  if (o.porch) {
    const pz = -deep + 1.9, pwid = Math.min(3.2, w * 0.34);
    const pg = new GB();
    pg.box(-pwid / 2 - 0.2, h * 0.86, pz - 0.2, pwid / 2 + 0.2, h * 0.94, -deep + 0.3, true, true);
    P.gb(trim, pg, M);
    for (const sx of [-1, 1]) P.put('pillar', trim, M, sx * pwid / 2, 0, pz, 0, h * 0.3, h * 0.86, h * 0.3);
  }
  // steps up to a raised floor
  const ns = o.steps ?? 0;
  if (fy > 0.05 && ns > 0) {
    const sg = new GB(), sw = Math.min(2.4, w * 0.4);
    for (let i = 0; i < ns; i++) {
      const y1 = -fy + ((i + 1) * fy) / ns;
      sg.box(-sw / 2, -fy - 0.6, 0.25 + (ns - 1 - i) * 0.32, sw / 2, y1, 0.25 + (ns - i) * 0.32, true);
    }
    P.gb(face, sg, M);
  }
  return { top: yTop, width: w + 2 * side };
}

/** A plain Pallava pillar: square base block, octagonal middle, square top block and a bracket capital (potika). */
export function plainPillar(P: Pal, m: PMat, M: THREE.Matrix4, x: number, z: number, h: number, s: number) {
  const g = new GB();
  g.box(x - s / 2, 0, z - s / 2, x + s / 2, h * 0.3, z + s / 2, true);
  const k = (s * 0.48) / Math.cos(Math.PI / 8);
  g.lathe([[k, h * 0.3], [k, h * 0.62]], 8, x, z);
  g.box(x - s / 2, h * 0.62, z - s / 2, x + s / 2, h * 0.86, z + s / 2, true, true);
  g.frustum(x, z, h * 0.86, h, s * 1.05, s, s * 1.7, s, true);
  P.gb(m, g, M);
}
