import * as THREE from 'three';
import { seaMaterial } from '../world/materials';
import { buildTile, disposeTile, setTileSources, shared3, type TileParts } from './tile';
import type { TileRequest, TileResult } from './worker';

export interface IndexLevel { level: number; size: number; quant: number; tiles: [number, number, number, number][] }
export interface CityIndex {
  version: number; built: string; title: string; bounds: [number, number, number, number];
  levels: IndexLevel[]; hq: number;
  outline: { xz: number[]; y: number[]; sea: number[] }[];
  landmarks: import('../data/types').Landmark[];
  counts: { buildings: number; heights: Record<string, number>; trees_mapped: number; trees_illustrated: number;
    lamps_mapped: number; lamps_illustrated: number; tile_bytes: number };
  cover_classes: string[]; ribbon_classes: string[]; sources: string[];
}

/** File bit, sea-only (no file, drawn as open sea) bit, has-land bit. */
const FILE = 1, SEA = 2;
/** A tile is split into its children when the screen shows finer than this many metres per pixel. */
const REFINE: Record<number, number> = { 1: 2.6, 2: 7, 3: 40 };
const RATIO = 4;

interface Entry {
  key: string; level: number; tx: number; tz: number; flags: number; size: number;
  state: 'idle' | 'loading' | 'ready' | 'failed';
  parts?: TileParts; virtual?: THREE.Mesh; lastUsed: number; box: THREE.Box3; tries: number;
}

const COVER_HEX: Record<string, number> = {
  land: 0xd6cebd, farmland: 0xc8cf9b, orchard: 0xa9c486, residential: 0xdcd2c2, commercial: 0xdfd1c4, industrial: 0xd2ced2,
  institution: 0xdbd3b9, military: 0xc9c7b0, railway: 0xc8beb1, construction: 0xcdbf9e, quarry: 0xc2b6a3, cemetery: 0xb7c6a3,
  airfield: 0xb9cb94, green: 0xa6c27f, wetland: 0x9fbea9, forest: 0x7aa463, park: 0x8cb86a, salt: 0xe6e2da, parking: 0xc8c6c1,
  plaza: 0xd8d2c7, apron: 0xb4b3b0, pitch: 0x6aa84f, track: 0xb3563c, platform: 0xc1bbb2, runway: 0x5d6066, rock: 0xb5aa98,
  sand: 0xedd8a8, water: 0x6a9ea6,
  // estimated from ESA WorldCover 2021 where OSM maps no cover: groves, scrub, grass, paddy, bare ground, marsh, mangroves
  wc_trees: 0x86a865, wc_shrub: 0xa3a374, wc_grass: 0xc4d4a0, wc_crop: 0xaac77a, wc_bare: 0xd2bf98, wc_wetland: 0x9aae9c,
  wc_mangrove: 0x557f5a,
};

class Pool {
  private workers: Worker[] = [];
  private idle: Worker[] = [];
  private queue: { req: TileRequest; resolve: (r: TileResult) => void }[] = [];
  private waiting = new Map<number, (r: TileResult) => void>();
  constructor(n: number) {
    for (let i = 0; i < n; i++) {
      const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = (e: MessageEvent<TileResult>) => {
        const done = this.waiting.get(e.data.id);
        this.waiting.delete(e.data.id);
        this.idle.push(w);
        done?.(e.data);
        this.pump();
      };
      this.workers.push(w);
      this.idle.push(w);
    }
  }
  get busy() { return this.workers.length - this.idle.length + this.queue.length; }
  run(req: TileRequest): Promise<TileResult> {
    return new Promise((resolve) => { this.queue.push({ req, resolve }); this.pump(); });
  }
  private pump() {
    while (this.idle.length && this.queue.length) {
      const w = this.idle.pop()!, job = this.queue.shift()!;
      this.waiting.set(job.req.id, job.resolve);
      w.postMessage(job.req);
    }
  }
}

export class TileStore {
  readonly world = new THREE.Group();
  private entries = new Map<string, Entry>();
  private pool: Pool;
  private nextId = 1;
  private frame = 0;
  private gpuBytes = 0;
  private frustum = new THREE.Frustum();
  private projView = new THREE.Matrix4();
  private tmp = new THREE.Vector3();
  private inFlight = 0;
  private sources = false;
  private seaGeo: THREE.PlaneGeometry;
  private farSea: THREE.ShaderMaterial | null = null;
  /** tiles drawn this frame */
  drawn: Entry[] = [];
  stats = { drawn: 0, loading: 0, ready: 0, bytes: 0, buildings: 0, boxes: 0, failed: 0 };
  onTileReady: ((level: number) => void) | null = null;

  constructor(readonly index: CityIndex, readonly base: URL, readonly opts: { lite: boolean; budget: number; workers: number }) {
    this.world.name = 'tiles';
    this.pool = new Pool(opts.workers);
    for (const lv of index.levels) {
      for (const [tx, tz, , flags] of lv.tiles) {
        const s = lv.size;
        const box = new THREE.Box3(new THREE.Vector3(tx * s, -40, tz * s), new THREE.Vector3((tx + 1) * s, 700, (tz + 1) * s));
        this.entries.set(`${lv.level}/${tx}/${tz}`, { key: `${lv.level}/${tx}/${tz}`, level: lv.level, tx, tz, flags, size: s,
          state: 'idle', lastUsed: 0, box, tries: 0 });
      }
    }
    this.seaGeo = new THREE.PlaneGeometry(1000, 1000, 8, 8).rotateX(-Math.PI / 2);
  }

  /** The coarsest tiles cover everything; load them first so there is always something to draw. */
  async preload(onProgress: (f: number) => void) {
    const roots = [...this.entries.values()].filter((e) => e.level === 3 && e.flags & FILE);
    let done = 0;
    await Promise.all(roots.map((e) => this.load(e).then(() => onProgress(++done / roots.length))));
  }

  private get(level: number, tx: number, tz: number) { return this.entries.get(`${level}/${tx}/${tz}`); }

  private children(e: Entry): Entry[] {
    const out: Entry[] = [];
    if (e.level === 0) return out;
    for (let j = 0; j < RATIO; j++) for (let i = 0; i < RATIO; i++) {
      const c = this.get(e.level - 1, e.tx * RATIO + i, e.tz * RATIO + j);
      if (c) out.push(c);
    }
    return out;
  }

  private ready(e: Entry) { return e.state === 'ready' || (e.flags & SEA) !== 0; }

  private load(e: Entry): Promise<void> {
    if (e.state !== 'idle' || !(e.flags & FILE)) return Promise.resolve();
    e.state = 'loading';
    this.inFlight++;
    const req: TileRequest = { id: this.nextId++, url: new URL(`t/${e.level}/${e.tx}_${e.tz}.bin`, this.base).href, level: e.level,
      lite: this.opts.lite, cover: COVER_HEX, coverClasses: this.index.cover_classes, ribbonClasses: this.index.ribbon_classes };
    return this.pool.run(req).then((r) => {
      this.inFlight--;
      if (!r.ok) {
        e.tries++;
        e.state = e.tries < 3 ? 'idle' : 'failed';
        if (e.state === 'failed') this.stats.failed++;
        console.warn(`tile ${e.key}: ${r.error}`);
        return;
      }
      const tb = performance.now();
      e.parts = buildTile(r, { lite: this.opts.lite });
      if ((window as any).__dbgTiles) console.info(`[tile] ${e.key} built in ${Math.round(performance.now() - tb)} ms, worker ${r.stats.ms} ms`);
      e.parts.group.visible = false;
      if (this.sources) setTileSources(e.parts, true);
      this.world.add(e.parts.group);
      this.gpuBytes += e.parts.bytes;
      e.state = 'ready';
      this.onTileReady?.(e.level);
    });
  }

  /** Open sea far from the coast: no file, one shared material. */
  private seaTile(e: Entry) {
    if (!e.virtual) {
      this.farSea ??= seaMaterial(shared3().farSea, new THREE.Vector4(-1e6, -1e6, 2e6, 2e6), 1);
      const m = new THREE.Mesh(this.seaGeo, this.farSea);
      m.position.set((e.tx + 0.5) * e.size, 0, (e.tz + 0.5) * e.size);
      m.scale.setScalar(e.size / 1000);
      m.renderOrder = 1;
      m.matrixAutoUpdate = false;
      m.updateMatrix();
      m.visible = false;
      this.world.add(m);
      e.virtual = m;
    }
    return e.virtual;
  }

  /** metres per pixel at a world point for the current camera */
  private mppAt(cam: THREE.Camera, e: Entry, viewH: number, isoMpp: number) {
    if ((cam as THREE.OrthographicCamera).isOrthographicCamera) return isoMpp;
    const p = cam.position;
    const d = Math.max(1, e.box.distanceToPoint(p));
    const fov = THREE.MathUtils.degToRad((cam as THREE.PerspectiveCamera).fov);
    return (2 * d * Math.tan(fov / 2)) / viewH;
  }

  /**
   * Choose the tiles to draw: walk down from the 64 km tiles, splitting a tile while the screen
   * shows finer detail than it carries. A tile whose children are not all loaded yet is drawn
   * in their place, so the city never has holes while it streams in.
   */
  update(cam: THREE.Camera, viewH: number, isoMpp: number) {
    this.frame++;
    this.projView.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.projView);
    const want: Entry[] = [];
    const draw: Entry[] = [];
    const visible = (e: Entry) => this.frustum.intersectsBox(e.box);
    const resolve = (e: Entry): Entry[] | null => {
      const refine = e.level > 0 && this.mppAt(cam, e, viewH, isoMpp) < REFINE[e.level];
      if (!refine) {
        want.push(e);
        if (this.ready(e)) return [e];
        // zooming out: children already loaded can stand in
        const kids = this.children(e).filter(visible);
        if (kids.length && kids.every((k) => this.ready(k))) return kids;
        return null;
      }
      const out: Entry[] = [];
      let missing = false;
      for (const c of this.children(e)) {
        if (!visible(c)) continue;
        const r = resolve(c);
        if (r) out.push(...r); else missing = true;
      }
      if (!missing) return out;
      want.push(e);
      return this.ready(e) ? [e] : null;
    };
    for (const e of this.entries.values()) {
      if (e.level !== 3 || !visible(e)) continue;
      const r = resolve(e);
      if (r) draw.push(...r);
    }
    // visibility
    for (const e of this.drawn) {
      if (e.parts) e.parts.group.visible = false;
      if (e.virtual) e.virtual.visible = false;
    }
    for (const e of draw) {
      e.lastUsed = this.frame;
      if (e.flags & SEA) this.seaTile(e).visible = true;
      else if (e.parts) e.parts.group.visible = true;
    }
    this.drawn = draw;
    // loads: nearest to the camera's target first, coarse levels before fine ones
    const target = this.tmp;
    (cam as THREE.Camera).getWorldDirection(target);
    const pending = want.filter((e) => e.state === 'idle' && e.flags & FILE);
    for (const e of want) e.lastUsed = this.frame;
    if (pending.length && this.inFlight < 8) {
      const cx = cam.position.x, cz = cam.position.z;
      pending.sort((a, b) => b.level - a.level || dist2(a, cx, cz) - dist2(b, cx, cz));
      for (const e of pending.slice(0, 8 - this.inFlight)) this.load(e);
    }
    this.evict();
    let buildings = 0, boxes = 0;
    for (const e of draw) { buildings += e.parts?.stats.buildings ?? 0; boxes += e.parts?.stats.boxes ?? 0; }
    this.stats = { drawn: draw.length, loading: this.inFlight, ready: [...this.entries.values()].filter((e) => e.state === 'ready').length,
      bytes: this.gpuBytes, buildings, boxes, failed: this.stats.failed };
  }

  private evict() {
    if (this.gpuBytes <= this.opts.budget) return;
    const cands = [...this.entries.values()].filter((e) => e.state === 'ready' && e.level < 3 && e.lastUsed < this.frame)
      .sort((a, b) => a.lastUsed - b.lastUsed);
    for (const e of cands) {
      if (this.gpuBytes <= this.opts.budget * 0.85) break;
      this.world.remove(e.parts!.group);
      disposeTile(e.parts!);
      this.gpuBytes -= e.parts!.bytes;
      e.parts = undefined;
      e.state = 'idle';
    }
  }

  /** Every tile drawn this frame, for per-frame updates (night lights, detail by zoom). */
  forDrawn(fn: (p: TileParts, level: number) => void) {
    for (const e of this.drawn) if (e.parts) fn(e.parts, e.level);
  }

  setSources(on: boolean) {
    this.sources = on;
    for (const e of this.entries.values()) if (e.parts) setTileSources(e.parts, on);
  }

  /** Ground height at a world point from the finest loaded tile covering it (null if none). */
  groundAt(x: number, z: number): number | null {
    for (let lv = 0; lv <= 3; lv++) {
      const s = this.index.levels[lv].size;
      const e = this.get(lv, Math.floor(x / s), Math.floor(z / s));
      if (e?.parts) {
        const g = e.parts.group.position;
        return e.parts.heights.at(x - g.x, z - g.z);
      }
    }
    return null;
  }
}

function dist2(e: Entry, x: number, z: number) {
  const cx = (e.tx + 0.5) * e.size, cz = (e.tz + 0.5) * e.size;
  return (cx - x) ** 2 + (cz - z) ** 2;
}
