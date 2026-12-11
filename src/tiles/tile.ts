import * as THREE from 'three';
import { boxMaterial, buildingMaterial, decalMaterial, ribbonMaterial, seaMaterial, terrainMaterial, unitBox } from '../world/materials';
import type { GridInfo, MeshData, TileResult, TreeSet } from './worker';

/** Materials and geometries shared by every tile (one shader program each). */
class Shared {
  terrain = terrainMaterial();
  cover = decalMaterial(1);
  roads = decalMaterial(2);
  marks = decalMaterial(3);
  rail = decalMaterial(3);
  /** flyovers, bridges and viaducts: real lit geometry that casts shadows */
  decks = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  ribbons = ribbonMaterial(2);
  building = buildingMaterial();
  box = boxMaterial();
  boxGeo = unitBox();
  trunkMat = new THREE.MeshLambertMaterial({ color: 0x6b5644 });
  crownMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
  trunkGeo = new THREE.CylinderGeometry(0.12, 0.2, 1, 5, 1, true).translate(0, 0.5, 0);
  crowns = [crownBroad(), crownPalm(), crownColumn()];
  tankGeo = new THREE.CylinderGeometry(1, 1, 1, 7, 1, false).translate(0, 0.5, 0);
  tankMat = new THREE.MeshLambertMaterial({ color: 0x26282b });
  postGeo = mergeSimple([new THREE.CylinderGeometry(0.08, 0.12, 8, 5).translate(0, 4, 0), new THREE.BoxGeometry(1.7, 0.08, 0.08).translate(0.85, 7.9, 0)]);
  headGeo = new THREE.BoxGeometry(0.7, 0.2, 0.34).translate(1.6, 7.78, 0);
  postMat = new THREE.MeshLambertMaterial({ color: 0x8d9196 });
  headMat = new THREE.MeshLambertMaterial({ color: 0xd9d4c4, emissive: 0xffc06a, emissiveIntensity: 0 });
  poolGeo = new THREE.PlaneGeometry(15, 15).rotateX(-Math.PI / 2);
  poolMat = new THREE.ShaderMaterial({
    uniforms: { uNight: { value: 0 } },
    vertexShader: /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
uniform float uNight;
varying vec2 vUv;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.0, 1.0, d));
  a = a * a * uNight * 0.8;
  gl_FragColor = vec4(vec3(1.0, 0.72, 0.38) * a, a);
}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  /** open sea with no coast nearby: everything reads as deep water */
  farSea: THREE.DataTexture;
  gold = new THREE.Color(0xf2d14b);
  grey = new THREE.Color(0x8c918c);
  white = new THREE.Color(1, 1, 1);
  constructor() {
    this.farSea = new THREE.DataTexture(new Uint8Array([255]), 1, 1, THREE.RedFormat, THREE.UnsignedByteType);
    this.farSea.needsUpdate = true;
  }
}
let S: Shared | null = null;
export const shared3 = () => (S ??= new Shared());

function crownBroad() { return new THREE.IcosahedronGeometry(1, 0).scale(1, 0.82, 1); }
function crownPalm() {
  const fronds: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 7; i++) {
    const f = new THREE.ConeGeometry(0.22, 1.0, 3, 1, true);
    f.rotateZ(-Math.PI / 2 + 0.45);
    f.translate(0.5, -0.12, 0);
    f.rotateY((i / 7) * Math.PI * 2);
    fronds.push(f.toNonIndexed());
  }
  return merge(fronds);
}
function crownColumn() {
  const g = new THREE.CylinderGeometry(0.5, 1, 1, 6, 1, true);
  const top = new THREE.ConeGeometry(0.5, 0.35, 6, 1, true).translate(0, 0.675, 0);
  return merge([g.toNonIndexed(), top.toNonIndexed()]);
}
function merge(geos: THREE.BufferGeometry[]) {
  const pos: number[] = [];
  for (const g of geos) pos.push(...(g.getAttribute('position').array as Float32Array));
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.computeVertexNormals();
  return out;
}
function mergeSimple(geos: THREE.BufferGeometry[]) {
  const pos: number[] = [], nor: number[] = [];
  for (const g of geos) {
    const ng = g.index ? g.toNonIndexed() : g;
    pos.push(...(ng.getAttribute('position').array as Float32Array));
    nor.push(...(ng.getAttribute('normal').array as Float32Array));
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return out;
}

function geometry(d: MeshData): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(d.position, 3));
  if (d.normal) g.setAttribute('normal', new THREE.BufferAttribute(d.normal, 3, d.normal instanceof Int8Array));
  if (d.color) g.setAttribute('color', new THREE.BufferAttribute(d.color, 3));
  if (d.uv) g.setAttribute('aFac', new THREE.BufferAttribute(d.uv, 2));
  if (d.info) g.setAttribute('aInfo', new THREE.BufferAttribute(d.info, 4));
  if (d.height) g.setAttribute('aH', new THREE.BufferAttribute(d.height, 1));
  if (d.side) g.setAttribute('aSide', new THREE.BufferAttribute(d.side, 2));
  if (d.hw) g.setAttribute('aHW', new THREE.BufferAttribute(d.hw, 1));
  if (d.px) g.setAttribute('aPx', new THREE.BufferAttribute(d.px, 2));
  g.setIndex(new THREE.BufferAttribute(d.index, 1));
  if (!d.normal) {
    // ground layers face straight up; skip computing normals for them
    const n = new Int8Array((d.position.length / 3) * 3);
    for (let i = 1; i < n.length; i += 3) n[i] = 127;
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true));
  }
  g.computeBoundingSphere();
  return g;
}

function mesh(d: MeshData | undefined, mat: THREE.Material, order: number, cast = false, receive = true, name = '') {
  if (!d || !d.index.length) return null;
  const m = new THREE.Mesh(geometry(d), mat);
  m.renderOrder = order;
  m.castShadow = cast;
  m.receiveShadow = receive;
  m.name = name;
  m.matrixAutoUpdate = false;
  m.updateMatrix();
  return m;
}

function instanced(geo: THREE.BufferGeometry, mat: THREE.Material, matrices: Float32Array, count: number) {
  const m = new THREE.InstancedMesh(geo, mat, count);
  m.instanceMatrix = new THREE.InstancedBufferAttribute(matrices, 16);
  m.matrixAutoUpdate = false;
  m.updateMatrix();
  m.computeBoundingSphere();
  return m;
}

/** A sampler over the tile's terrain grid (tile-local coordinates). */
export class Heights {
  constructor(readonly info: GridInfo, readonly data: Float32Array) {}
  at(x: number, z: number): number {
    const { x0, z0, step, cols, rows } = this.info;
    const fx = Math.min(Math.max((x - x0) / step, 0), cols - 1.001), fz = Math.min(Math.max((z - z0) / step, 0), rows - 1.001);
    const ix = Math.floor(fx), iz = Math.floor(fz), ax = fx - ix, az = fz - iz, d = this.data, i = iz * cols + ix;
    return d[i] * (1 - ax) * (1 - az) + d[i + 1] * ax * (1 - az) + d[i + cols] * (1 - ax) * az + d[i + cols + 1] * ax * az;
  }
}

export interface TileParts {
  group: THREE.Group;
  heights: Heights;
  /** approximate GPU bytes, for the cache budget */
  bytes: number;
  trees: { crown: THREE.InstancedMesh; trunk: THREE.InstancedMesh | null; colors: Float32Array; source: Float32Array }[];
  lamps: { posts: THREE.InstancedMesh; heads: THREE.InstancedMesh; pools: THREE.InstancedMesh; mapped: Uint8Array } | null;
  tanks: THREE.InstancedMesh | null;
  sea: THREE.ShaderMaterial | null;
  coastTex: THREE.DataTexture | null;
  stats: TileResult['stats'];
}

/** tile parts whose CPU arrays are dropped after upload (never read or changed again) */
const FREE_AFTER_UPLOAD = new Set(['terrain', 'cover', 'roads', 'ribbons', 'marks', 'rail', 'decks', 'buildings', 'sea', 'boxes', 'tanks']);
function freeArray(this: THREE.BufferAttribute) {
  (this as unknown as { array: ArrayLike<number> | null }).array = null;
}

/** Turn a worker result into a group of meshes placed at the tile's origin. */
export function buildTile(r: TileResult, opts: { lite: boolean }): TileParts {
  const s = shared3();
  const g = new THREE.Group();
  g.position.set(r.origin[0], 0, r.origin[1]);
  g.matrixAutoUpdate = false;
  g.updateMatrix();
  g.name = `tile ${r.level}`;
  let bytes = 0;
  const add = (m: THREE.Object3D | null) => {
    if (!m) return;
    g.add(m);
    if ((m as THREE.Mesh).geometry) {
      for (const a of Object.values((m as THREE.Mesh).geometry.attributes)) bytes += (a as THREE.BufferAttribute).array.byteLength;
      const ix = (m as THREE.Mesh).geometry.index;
      if (ix) bytes += ix.array.byteLength;
    }
    if ((m as THREE.InstancedMesh).isInstancedMesh) bytes += (m as THREE.InstancedMesh).instanceMatrix.array.byteLength;
  };
  add(mesh(r.terrain, s.terrain, -10, false, true, 'terrain'));
  add(mesh(r.cover, s.cover, -9, false, true, 'cover'));
  add(mesh(r.roads, s.roads, -8, false, true, 'roads'));
  // after the buildings, depth-tested: city blocks far away would otherwise paint over the roads
  add(mesh(r.ribbons, s.ribbons, 0.5, false, true, 'ribbons'));
  add(mesh(r.marks, s.marks, -7, false, true, 'marks'));
  add(mesh(r.rail, s.rail, -6, false, true, 'rail'));
  add(mesh(r.decks, s.decks, 0, true, true, 'decks'));
  add(mesh(r.buildings, s.building, 0, true, true, 'buildings'));
  let sea: THREE.ShaderMaterial | null = null, coastTex: THREE.DataTexture | null = null;
  if (r.sea) {
    let box = new THREE.Vector4(-1e6, -1e6, 2e6, 2e6), scale = 1;
    let tex = s.farSea;
    if (r.coast) {
      const c = r.coast.info;
      coastTex = new THREE.DataTexture(r.coast.data, c.cols, c.rows, THREE.RedFormat, THREE.UnsignedByteType);
      coastTex.magFilter = coastTex.minFilter = THREE.LinearFilter;
      coastTex.needsUpdate = true;
      tex = coastTex;
      box = new THREE.Vector4(c.x0 - c.step / 2, c.z0 - c.step / 2, c.cols * c.step, c.rows * c.step);
      scale = c.scale!;
      bytes += r.coast.data.byteLength;
    }
    sea = seaMaterial(tex, box, scale);
    const m = mesh(r.sea, sea, 1, false, false, 'sea');
    add(m);
  }
  if (r.boxes && r.boxes.count) {
    const bm = instanced(s.boxGeo, s.box, r.boxes.matrices, r.boxes.count);
    bm.geometry = s.boxGeo.clone();
    bm.geometry.setAttribute('aBox', new THREE.InstancedBufferAttribute(r.boxes.info, 4));
    bm.castShadow = bm.receiveShadow = true;
    bm.name = 'boxes';
    bm.computeBoundingSphere();
    add(bm);
    bytes += r.boxes.info.byteLength;
  }
  let tanks: THREE.InstancedMesh | null = null;
  if (r.tanks && r.tanks.length) {
    tanks = instanced(s.tankGeo, s.tankMat, r.tanks, r.tanks.length / 16);
    tanks.castShadow = true;
    tanks.name = 'tanks';
    add(tanks);
  }
  const trees: TileParts['trees'] = [];
  for (const t of r.trees ?? []) {
    const crown = instanced(s.crowns[t.kind], s.crownMat, t.crown, t.count);
    crown.instanceColor = new THREE.InstancedBufferAttribute(t.colors.slice(), 3);
    crown.castShadow = !opts.lite;
    crown.receiveShadow = true;
    crown.name = 'trees';
    add(crown);
    let trunk: THREE.InstancedMesh | null = null;
    if (t.trunk) {
      trunk = instanced(s.trunkGeo, s.trunkMat, t.trunk, t.count);
      trunk.castShadow = !opts.lite;
      trunk.name = 'trunks';
      add(trunk);
    }
    trees.push({ crown, trunk, colors: t.colors, source: t.source });
  }
  let lamps: TileParts['lamps'] = null;
  if (r.lamps && r.lamps.count) {
    const posts = instanced(s.postGeo, s.postMat, r.lamps.posts, r.lamps.count);
    const heads = instanced(s.headGeo, s.headMat, r.lamps.posts.slice(), r.lamps.count);
    const pools = instanced(s.poolGeo, s.poolMat, r.lamps.pools, r.lamps.count);
    posts.castShadow = true;
    pools.renderOrder = 2;
    heads.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(r.lamps.count * 3).fill(1), 3);
    posts.name = 'lamp posts'; heads.name = 'lamp heads'; pools.name = 'lamp pools';
    add(posts); add(heads); add(pools);
    lamps = { posts, heads, pools, mapped: r.lamps.mapped };
  }
  // Nothing reads these arrays again on the CPU (only tree and lamp colours change, for the Sources
  // view), so drop the CPU copies once the GPU has them. Bounding spheres are computed first.
  for (const o of g.children) {
    if (!FREE_AFTER_UPLOAD.has(o.name)) continue;
    const m = o as THREE.Mesh;
    if (!m.geometry) continue;
    if ((m as THREE.InstancedMesh).isInstancedMesh) {
      // instanced parts share their shape with every tile: free only this tile's own instance data
      const im = m as THREE.InstancedMesh;
      if (!im.boundingSphere) im.computeBoundingSphere();
      im.instanceMatrix.onUpload(freeArray);
      for (const a of Object.values(m.geometry.attributes)) if ((a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute) (a as THREE.BufferAttribute).onUpload(freeArray);
      continue;
    }
    m.geometry.computeBoundingSphere();
    for (const a of Object.values(m.geometry.attributes)) (a as THREE.BufferAttribute).onUpload(freeArray);
    m.geometry.index?.onUpload(freeArray);
  }
  return { group: g, heights: new Heights(r.heights.info, r.heights.data), bytes, trees, lamps, tanks, sea, coastTex, stats: r.stats };
}

/** Free a tile's GPU memory (shared materials and geometries stay). */
export function disposeTile(t: TileParts) {
  const s = shared3();
  const keep = new Set<THREE.BufferGeometry>([s.boxGeo, s.trunkGeo, s.tankGeo, s.postGeo, s.headGeo, s.poolGeo, ...s.crowns]);
  t.group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry && !keep.has(m.geometry)) m.geometry.dispose();
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
  });
  t.sea?.dispose();
  t.coastTex?.dispose();
}

/** Sources view and night for one tile's trees and lamps. */
export function setTileSources(t: TileParts, on: boolean) {
  const s = shared3();
  for (const tr of t.trees) {
    (tr.crown.instanceColor!.array as Float32Array).set(on ? tr.source : tr.colors);
    tr.crown.instanceColor!.needsUpdate = true;
  }
  if (t.lamps) {
    const a = t.lamps.heads.instanceColor!.array as Float32Array;
    for (let i = 0; i < t.lamps.mapped.length; i++) {
      const c = !on ? s.white : t.lamps.mapped[i] ? s.gold : s.grey;
      a[3 * i] = c.r; a[3 * i + 1] = c.g; a[3 * i + 2] = c.b;
    }
    t.lamps.heads.instanceColor!.needsUpdate = true;
  }
}

export type { TreeSet };
