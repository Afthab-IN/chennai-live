import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Landmark } from '../data/types';
import { Kit, type LandmarkBuild } from './kit';
import { hasModel, loadBuilder } from './registry';

interface Slot {
  lm: Landmark;
  /** rough radius of the site (m), for deciding when to load */
  r: number;
  state: 'idle' | 'loading' | 'built' | 'failed';
  holder?: THREE.Group;
  build?: LandmarkBuild;
  /** bounding sphere of the built model (world), for deciding when to show it */
  sphere?: THREE.Sphere;
  /** last time (s) the model was on screen, for unloading models nobody is looking at */
  lastShown?: number;
  /** the full model, and its far version (one mesh, one draw call) shown when it is small on screen */
  detail?: THREE.Group;
  far?: THREE.Mesh;
}

/** The far version is shown beyond this zoom (metres per pixel at the site's nearest edge). */
const FAR_MIN_MPP = 1.4;

/** Keep at most this many built models; beyond it, models unseen for UNLOAD_AFTER seconds are unloaded. */
const KEEP_BUILT = 36;
const UNLOAD_AFTER = 45;

/** Fetch a landmark's mapped parts and terrain grid (data/lm/<key>.json) unless they are already in its record. */
export async function withDetail(lm: Landmark, dataBase: URL): Promise<void> {
  if (!lm.detail || lm.features) return;
  const res = await fetch(new URL(lm.detail, dataBase));
  if (!res.ok) throw new Error(`${lm.detail}: HTTP ${res.status}`);
  Object.assign(lm, await res.json());
}

/**
 * How far a landmark's model can reach from its record's centre: the footprint, and every mapped
 * part it builds from (a hill shrine 450 m up a stairway, terminals across an aerodrome), capped.
 */
function siteRadius(lm: Landmark): number {
  let r = lm.length ? 0.5 * Math.hypot(lm.length, lm.width ?? lm.length) : 40;
  if (lm.reach) r = Math.max(r, lm.reach);
  const reach = (pts?: number[]) => {
    if (!pts) return;
    for (let i = 0; i + 1 < pts.length; i += 2) r = Math.max(r, Math.hypot(pts[i] - lm.x, pts[i + 1] - lm.z));
  };
  for (const f of lm.features ?? []) { reach(f.r); reach(f.l); reach(f.p); }
  return Math.min(Math.max(15, r), 3500);
}

/** Models load when they are near enough to matter: on screen and at least this many pixels across. */
const LOAD_PX = 6;
const SHOW_PX = 3.5;
/** beyond this many metres per pixel no landmark detail is visible, whatever the site's size */
const MAX_MPP = 14;

/**
 * The hand-modelled landmarks across the whole region. A model's module is fetched and built only
 * when its site comes into view close enough to see, two at a time, so 41 models cost nothing at
 * the region view. Each built model is merged into one mesh per material, so the renderer culls
 * every landmark on its own.
 */
export class LandmarkManager {
  readonly kit = new Kit();
  readonly group = new THREE.Group();
  built: { lm: Landmark; build: LandmarkBuild; object: THREE.Group }[] = [];
  failed: string[] = [];
  drawCallsSaved = 0;
  private slots: Slot[] = [];
  private loading = 0;
  private frustum = new THREE.Frustum();
  private pm = new THREE.Matrix4();
  private tmp = new THREE.Sphere();
  private v = new THREE.Vector3();

  /** the data folder (for each landmark's detail file) */
  private dataBase: URL;

  /** far versions on (off with ?nofar, for comparing them with the full models) */
  private farOn = true;
  /** how many built models to keep, and after how long off screen (s) to unload one (phones keep fewer) */
  private keep: number;
  private unloadAfter: number;

  constructor(landmarks: Landmark[], parent: THREE.Object3D, dataBase = new URL('data/', document.baseURI),
    opts: { keep?: number; unloadAfter?: number; far?: boolean } = {}) {
    this.dataBase = dataBase;
    this.farOn = opts.far ?? true;
    this.keep = opts.keep ?? KEEP_BUILT;
    this.unloadAfter = opts.unloadAfter ?? UNLOAD_AFTER;
    this.group.name = 'landmarks';
    parent.add(this.group);
    for (const lm of landmarks) {
      if (!lm.model || !hasModel(lm.key)) continue;
      this.slots.push({ lm, r: siteRadius(lm), state: 'idle' });
    }
  }

  /** models still loading or building */
  get pending() { return this.loading; }
  get total() { return this.slots.length; }

  /**
   * Called every frame. mppAt(point) gives metres per screen pixel at a world point (uniform for
   * the iso camera, growing with distance for the orbit camera).
   */
  update(cam: THREE.Camera, mppAt: (p: THREE.Vector3) => number, t: number, night: number) {
    const now = performance.now() / 1000;
    this.kit.setNight(night);
    FAR_NIGHT.value = night;
    if (this.built.length > this.keep && now - this.lastSweep > 2) this.sweep(now);
    this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.pm);
    for (const s of this.slots) {
      if (s.state === 'failed') continue;
      if (s.state === 'built' && s.sphere) {
        const mpp = mppAt(s.sphere.center);
        const show = mpp < MAX_MPP * 1.2 && (2 * s.sphere.radius) / mpp > SHOW_PX && this.frustum.intersectsSphere(s.sphere);
        s.holder!.visible = show;
        if (show) {
          // the far version leaves out only parts under a pixel wide beyond FAR_MIN_MPP, so it is used by
          // zoom alone, judged at the site's nearest edge (a big site stays detailed when the camera is close)
          let near = mpp;
          if ((cam as THREE.PerspectiveCamera).isPerspectiveCamera) {
            const d = cam.position.distanceTo(s.sphere.center);
            near = mpp * Math.max(0.05, (d - s.sphere.radius) / Math.max(d, 1e-3));
          }
          const useFar = this.farOn && !!s.far && near > FAR_MIN_MPP;
          if (s.far) s.far.visible = useFar;
          if (s.detail) s.detail.visible = !useFar;
          if (!useFar) s.build!.animate?.(t, night);
          s.lastShown = now;
        }
        continue;
      }
      if (s.state !== 'idle' || this.loading >= 2) continue;
      this.tmp.center.set(s.lm.x, s.lm.ground, s.lm.z);
      this.tmp.radius = s.r;
      const mpp = mppAt(this.tmp.center);
      if (mpp < MAX_MPP && (2 * s.r) / mpp > LOAD_PX && this.frustum.intersectsSphere(this.tmp)) void this.load(s);
    }
  }

  private lastSweep = 0;

  /** Unload the models that have been off screen longest, down to KEEP_BUILT (shared kit materials stay). */
  private sweep(now: number) {
    this.lastSweep = now;
    const idle = this.slots.filter((s) => s.state === 'built' && !s.holder?.visible && now - (s.lastShown ?? 0) > this.unloadAfter)
      .sort((a, b) => (a.lastShown ?? 0) - (b.lastShown ?? 0));
    const kitMats = this.kit.materials();
    for (const s of idle) {
      if (this.built.length <= this.keep) break;
      const h = s.holder!;
      this.group.remove(h);
      h.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        for (const mat of Array.isArray(m.material) ? m.material : [m.material]) if (!kitMats.has(mat) && mat !== FAR_MAT) mat.dispose();
      });
      this.built = this.built.filter((b) => b.lm !== s.lm);
      s.holder = undefined; s.build = undefined; s.sphere = undefined; s.detail = undefined; s.far = undefined;
      s.state = 'idle';
      this.unloaded++;
    }
  }

  /** called when a model is built and placed (labels use it to sit on the model) */
  onBuilt?: (lm: Landmark, holder: THREE.Group) => void;

  /**
   * Height of a built model's top surface at a world point (null if the model is not there):
   * one downward ray against the full model.
   */
  static topAt(holder: THREE.Group, x: number, z: number): number | null {
    const detail = holder.getObjectByName('detail') ?? holder;
    const ray = new THREE.Raycaster(new THREE.Vector3(x, 5000, z), new THREE.Vector3(0, -1, 0), 0, 10000);
    const hits = ray.intersectObject(detail, true).filter((h) => (h.object as THREE.Mesh).isMesh && h.object.visible !== false
      && !((h.object as THREE.Mesh).material as THREE.Material).transparent);
    return hits.length ? hits[0].point.y : null;
  }

  /** models unloaded so far (for the stats overlay and tests) */
  unloaded = 0;

  private async load(s: Slot) {
    s.state = 'loading';
    this.loading++;
    const lm = s.lm;
    try {
      const fn = await loadBuilder(lm.key);
      if (!fn) throw new Error('no build()');
      await withDetail(lm, this.dataBase);
      const build = fn(lm, this.kit);
      // merge in the model frame (small coordinates), then place the holder
      const holder = new THREE.Group();
      holder.name = `landmark:${lm.key}`;
      holder.add(build.group);
      this.drawCallsSaved += mergeStatic(holder);
      // the full model goes in its own group; next to it, the far version
      const detail = new THREE.Group();
      detail.name = 'detail';
      for (const c of [...holder.children]) detail.add(c);
      holder.add(detail);
      s.detail = detail;
      const farGeo = buildFar(detail, this.kit);
      if (farGeo) {
        const far = new THREE.Mesh(farGeo, FAR_MAT);
        far.name = 'far';
        far.castShadow = true;
        far.receiveShadow = true;
        far.visible = false;
        far.matrixAutoUpdate = false;
        holder.add(far);
        s.far = far;
      }
      // the merged body and the far version are never touched again on the CPU: once they are on the
      // graphics card, let go of their arrays (bounding spheres are computed first, for culling)
      holder.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || (m.name !== 'landmarks:merged' && m.name !== 'far')) return;
        m.geometry.computeBoundingSphere();
        for (const a of Object.values(m.geometry.attributes)) (a as THREE.BufferAttribute).onUpload(freeArray);
      });
      holder.position.set(lm.x, lm.ground, lm.z);
      holder.rotation.y = -this.kit.frame(lm).angle;
      holder.updateMatrixWorld(true);
      holder.traverse((o) => { o.matrixAutoUpdate = o === holder || o.matrixAutoUpdate; });
      const box = new THREE.Box3().setFromObject(holder);
      s.sphere = box.isEmpty() ? new THREE.Sphere(this.v.set(lm.x, lm.ground, lm.z).clone(), s.r) : box.getBoundingSphere(new THREE.Sphere());
      this.group.add(holder);
      s.holder = holder;
      s.build = build;
      s.state = 'built';
      this.built.push({ lm, build, object: holder });
      this.onBuilt?.(lm, holder);
      if ((window as any).__dbgTiles) console.info(`[landmark] built ${lm.key}`);
    } catch (e) {
      console.error(`landmark ${lm.key} failed`, e);
      s.state = 'failed';
      this.failed.push(lm.key);
    } finally {
      this.loading--;
    }
  }
}

/** onUpload callback: drop the CPU copy of an attribute once the GPU has it */
function freeArray(this: THREE.BufferAttribute) {
  (this as unknown as { array: ArrayLike<number> | null }).array = null;
}

// ---------------------------------------------------------------- far versions
/** night factor for every far version (one shared uniform) */
const FAR_NIGHT = { value: 0 };
/** One material for every far version: colours and night glow come from the vertices. */
const FAR_MAT = (() => {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.name = 'landmark-far';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uFarNight = FAR_NIGHT;
    sh.vertexShader = 'attribute vec3 aEmis;\nvarying vec3 vEmis;\n'
      + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEmis = aEmis;');
    sh.fragmentShader = 'uniform float uFarNight;\nvarying vec3 vEmis;\n'
      + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vEmis * 2.0 * uFarNight;');
  };
  m.customProgramCacheKey = () => 'landmark-far-v1';
  return m;
})();
/** parts smaller than this are left out of the far version (metres), and so are thin parts like mullions */
const FAR_SMALL = 0.8, FAR_THIN = 0.3, FAR_MAX_VERTS = 500_000;

/**
 * One mesh standing in for a whole landmark when it is small on screen: every merged part, plus every
 * instanced part that is big enough to see, with its colour (and night glow) baked into the vertices.
 * Signs with text, light beams and hidden parts are left out.
 */
function buildFar(root: THREE.Object3D, kit: Kit): THREE.BufferGeometry | null {
  root.updateMatrixWorld(true);
  const base = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const pos: number[] = [], nrm: number[] = [], col: number[] = [], emi: number[] = [];
  const m4 = new THREE.Matrix4(), nm = new THREE.Matrix3(), inst = new THREE.Matrix4(), v = new THREE.Vector3(), n = new THREE.Vector3();
  const c = new THREE.Color(), e = new THREE.Color(), ic = new THREE.Color();
  const box = new THREE.Box3(), size = new THREE.Vector3(), sc = new THREE.Vector3();
  const usable = (mat: THREE.Material) => !(mat as THREE.MeshBasicMaterial).map && mat.blending !== THREE.AdditiveBlending && mat.visible;
  const add = (g: THREE.BufferGeometry, mtx: THREE.Matrix4, color: THREE.Color, emis: THREE.Color) => {
    const p = g.getAttribute('position'), q = g.getAttribute('normal');
    if (!p || pos.length / 3 + p.count > FAR_MAX_VERTS) return;
    nm.getNormalMatrix(mtx);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(mtx);
      pos.push(v.x, v.y, v.z);
      if (q) n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); else n.set(0, 1, 0);
      nrm.push(n.x, n.y, n.z);
      col.push(color.r, color.g, color.b);
      emi.push(emis.r, emis.g, emis.b);
    }
  };
  const visibleUp = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p && p !== root; p = p.parent) if (!p.visible) return false; return true; };
  const meshes: THREE.Mesh[] = [], instanced: THREE.InstancedMesh[] = [];
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || m.userData.keepUV || !visibleUp(m) || Array.isArray(m.material) || !usable(m.material)) return;
    for (let p: THREE.Object3D | null = m; p; p = p.parent) if (p.name === 'beamRotor') return;
    ((m as THREE.InstancedMesh).isInstancedMesh ? instanced : meshes).push(m as THREE.InstancedMesh);
  });
  const glowOf = (mat: THREE.Material, out: THREE.Color) => {
    const k = kit.nightGlow(mat), em = (mat as THREE.MeshLambertMaterial).emissive;
    if (!k || !em) return out.setRGB(0, 0, 0);
    return out.copy(em).multiplyScalar(Math.min(1, k / 2));
  };
  // the body first (merged per material), then the instanced parts big enough to see
  for (const m of meshes) {
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    m4.multiplyMatrices(base, m.matrixWorld);
    c.copy((m.material as THREE.MeshLambertMaterial).color ?? c.setRGB(1, 1, 1));
    add(g, m4, c, glowOf(m.material as THREE.Material, e));
    if (g !== m.geometry) g.dispose();
  }
  for (const im of instanced) {
    const g0 = im.geometry;
    if (!g0.boundingBox) g0.computeBoundingBox();
    g0.boundingBox!.getSize(size);
    const g = g0.index ? g0.toNonIndexed() : g0;
    const mat = im.material as THREE.MeshLambertMaterial;
    glowOf(mat, e);
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, inst);
      sc.setFromMatrixScale(inst);
      const d = [Math.abs(size.x * sc.x), Math.abs(size.y * sc.y), Math.abs(size.z * sc.z)].sort((a, b) => a - b);
      if (d[2] < FAR_SMALL || d[1] < FAR_THIN) continue;
      m4.multiplyMatrices(base, im.matrixWorld).multiply(inst);
      c.copy(mat.color ?? c.setRGB(1, 1, 1));
      if (im.instanceColor) { ic.fromBufferAttribute(im.instanceColor as THREE.BufferAttribute, i); c.multiply(ic); }
      add(g, m4, c, e);
    }
    if (g !== g0) g.dispose();
  }
  void box;
  if (!pos.length) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(Int8Array.from(nrm, (x) => Math.round(x * 127)), 3, true));
  geo.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(col, (x) => Math.round(Math.min(1, x) * 255)), 3, true));
  geo.setAttribute('aEmis', new THREE.BufferAttribute(Uint8Array.from(emi, (x) => Math.round(Math.min(1, x) * 255)), 3, true));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Merge every static mesh of one landmark into one mesh per material (and shadow setting), in the
 * holder's frame. Only the lighthouse beam rotor turns, so it stays a separate object.
 */
function mergeStatic(group: THREE.Group): number {
  group.updateMatrixWorld(true);
  const buckets = new Map<string, { mat: THREE.Material; cast: boolean; receive: boolean; geos: THREE.BufferGeometry[] }>();
  const done: THREE.Mesh[] = [];
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as THREE.InstancedMesh).isInstancedMesh || Array.isArray(m.material)) return;
    // text signs keep their own mesh and UVs (each has its own texture)
    if (m.userData.keepUV) return;
    for (let p: THREE.Object3D | null = m; p; p = p.parent) if (p.name === 'beamRotor') return;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    g.morphAttributes = {};
    g.applyMatrix4(m.matrixWorld);
    const key = `${m.material.uuid}:${m.castShadow ? 1 : 0}${m.receiveShadow ? 1 : 0}`;
    if (!buckets.has(key)) buckets.set(key, { mat: m.material, cast: m.castShadow, receive: m.receiveShadow, geos: [] });
    buckets.get(key)!.geos.push(g);
    done.push(m);
  });
  const shared = new Set<THREE.BufferGeometry>();
  for (const m of done) { m.parent?.remove(m); shared.add(m.geometry); }
  shared.forEach((g) => g.dispose());
  for (const b of buckets.values()) {
    const geo = mergeGeometries(b.geos, false);
    b.geos.forEach((g) => g.dispose());
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, b.mat);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    mesh.name = 'landmarks:merged';
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  }
  return done.length - buckets.size;
}
