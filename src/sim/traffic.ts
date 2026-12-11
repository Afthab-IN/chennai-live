import * as THREE from 'three';

/**
 * Illustrated traffic on the main-road network (phase 4). The roads, their lanes (tagged or estimated), directions
 * and flyover decks come from scripts/prep_traffic.py (data/net/<ux>_<uz>.json.gz, 4 km units, loaded around the
 * camera). India keeps left: on a two-way road every lane sits to the left of the centre line for its direction of
 * travel. Vehicles follow the one ahead in their lane, turn at junctions (mostly straight on), and stop at the mapped
 * signals, whose cycles are estimated (90 s, two phases, offsets spread). Density follows the hour of the day.
 *
 * Vehicle mix and colours (illustrated, no logos or ads):
 * - MTC buses: ordinary sky blue with a yellow band, electric non-AC cyan with purple, electric AC red with white and
 *   black, deluxe AC deep blue (DavidRajPaul/Auto-Simulator-Game-GoDot PR 64; MTC Gold, superchennai.com, March 2026);
 * - autos mostly yellow with black hoods, a few green (chennaionline.in; DT Next);
 * - cars, two-wheelers, vans, lorries and water tankers in common colours.
 */

interface Kind {
  name: string; share: number; speed: number; len: number;
  colors: number[];
  geo: () => THREE.BufferGeometry;
}

type V3 = [number, number, number];

/** Boxes with baked vertex colours (white parts take the instance colour). */
function boxes(parts: [V3, V3, number][]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  for (const [c, s, hex] of parts) {
    const g = new THREE.BoxGeometry(s[0], s[1], s[2]).translate(c[0], c[1], c[2]).toNonIndexed();
    const p = g.getAttribute('position').array as Float32Array, n = g.getAttribute('normal').array as Float32Array;
    const cc = new THREE.Color(hex);
    for (let i = 0; i < p.length; i += 3) {
      pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(cc.r, cc.g, cc.b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

const W = 0xffffff, GLASS = 0x2a3038, TYRE = 0x1c1d1f;
const bus = (body: number, band: number, roof: number) => () => boxes([
  [[0, 1.05, 0], [11.6, 1.5, 2.55], body], [[0, 2.25, 0], [11.4, 0.9, 2.5], GLASS], [[0, 2.85, 0], [11.4, 0.3, 2.5], roof],
  [[0, 0.65, 0], [11.62, 0.35, 2.57], band], [[3.8, 0.42, 0], [1.0, 0.84, 2.62], TYRE], [[-3.6, 0.42, 0], [1.0, 0.84, 2.62], TYRE],
]);
const KINDS: Kind[] = [
  { name: 'car', share: 0.40, speed: 1.0, len: 4.3, colors: [0xf2f2f0, 0xc9ccd0, 0x8f979f, 0x2f3236, 0xa52a2a, 0x274a7a, 0xd8d0c0, 0xf2f2f0],
    geo: () => boxes([[[0, 0.62, 0], [4.3, 0.75, 1.75], W], [[-0.15, 1.25, 0], [2.3, 0.55, 1.6], GLASS], [[1.35, 0.32, 0], [0.7, 0.64, 1.8], TYRE], [[-1.35, 0.32, 0], [0.7, 0.64, 1.8], TYRE]]) },
  { name: 'two-wheeler', share: 0.28, speed: 1.05, len: 1.9, colors: [0x26292d, 0x6b1f1f, 0x1f3f6b, 0x444444, 0x8a8f96],
    geo: () => boxes([[[0, 0.55, 0], [1.8, 0.45, 0.4], W], [[-0.15, 1.2, 0], [0.45, 0.7, 0.42], 0x3a3f46], [[-0.1, 1.68, 0], [0.28, 0.28, 0.28], 0x1d1f22]]) },
  { name: 'auto', share: 0.14, speed: 0.75, len: 2.7, colors: [0xf0c419, 0xf0c419, 0xf0c419, 0xe8b818, 0x3e9b4f],
    geo: () => boxes([[[0, 0.62, 0], [2.6, 0.8, 1.35], W], [[-0.1, 1.45, 0], [2.3, 0.85, 1.4], 0x1d1e20], [[1.0, 0.3, 0], [0.5, 0.6, 0.6], TYRE], [[-0.9, 0.3, 0], [0.5, 0.6, 1.4], TYRE]]) },
  { name: 'bus-ordinary', share: 0.035, speed: 0.75, len: 11.6, colors: [W], geo: bus(0x6fb3e0, 0xf1c232, 0xe9eef2) },
  { name: 'bus-electric', share: 0.01, speed: 0.75, len: 11.6, colors: [W], geo: bus(0x2fc0d0, 0x6a3d9a, 0xe9eef2) },
  { name: 'bus-ac', share: 0.01, speed: 0.75, len: 11.6, colors: [W], geo: bus(0xc8323a, 0x1d1f22, 0xf2f2f0) },
  { name: 'bus-deluxe', share: 0.006, speed: 0.75, len: 11.6, colors: [W], geo: bus(0x1f4f9a, 0xe9eef2, 0xe9eef2) },
  { name: 'van', share: 0.05, speed: 0.9, len: 5.4, colors: [0xe9e6de, 0xd9d2c2, 0x6f7f8c, 0xf2f2f0],
    geo: () => boxes([[[0, 1.1, 0], [5.4, 1.7, 1.95], W], [[1.9, 1.55, 0], [1.3, 0.6, 1.9], GLASS], [[1.7, 0.36, 0], [0.75, 0.72, 2.0], TYRE], [[-1.7, 0.36, 0], [0.75, 0.72, 2.0], TYRE]]) },
  { name: 'lorry', share: 0.035, speed: 0.7, len: 8.5, colors: [0xd9682b, 0x2d6ea8, 0x3f8f56, 0xb8352c, 0xe0b53a],
    geo: () => boxes([[[3.2, 1.45, 0], [2.0, 2.1, 2.4], W], [[3.6, 1.95, 0], [1.2, 0.8, 2.35], GLASS], [[-1.0, 1.55, 0], [6.4, 2.3, 2.45], 0x8a7356], [[2.9, 0.48, 0], [1.0, 0.96, 2.5], TYRE], [[-2.6, 0.48, 0], [1.6, 0.96, 2.5], TYRE]]) },
  { name: 'tanker', share: 0.02, speed: 0.7, len: 8.0, colors: [0x2f6db5, 0x2f6db5, 0xe9eef2],
    geo: () => boxes([[[3.0, 1.4, 0], [1.9, 2.0, 2.35], 0xd8d4c8], [[3.4, 1.9, 0], [1.1, 0.75, 2.3], GLASS], [[-1.0, 1.75, 0], [5.8, 1.9, 2.2], W], [[2.8, 0.48, 0], [1.0, 0.96, 2.4], TYRE], [[-2.4, 0.48, 0], [1.6, 0.96, 2.4], TYRE]]) },
];

interface Edge {
  id: number; a: number; b: number; cls: number; lanes: number; oneway: number; speed: number; deck: number;
  pts: Float32Array; cum: Float32Array; len: number;
}
interface Node { id: number; x: number; z: number; signal: boolean; out: { e: Edge; dir: 1 | -1 }[]; axis: number | null }
interface Veh { e: Edge; dir: 1 | -1; lane: number; s: number; v: number; vmax: number; kind: number; color: THREE.Color }

const LANE_W = 3.1;
const CYCLE = 90; // seconds: phase A green 40, amber 3, all red 2; phase B the same

/** Share of the full traffic at each hour (Chennai: busy 8 to 11 and 17 to 21, quiet before dawn). */
function density(hour: number): number {
  const h = ((hour % 24) + 24) % 24;
  const pts: [number, number][] = [[0, 0.18], [5, 0.15], [6.5, 0.45], [8, 0.95], [10.5, 1], [12, 0.78], [16, 0.8], [18, 1], [20.5, 0.95],
    [22, 0.55], [24, 0.18]];
  for (let i = 0; i < pts.length - 1; i++) {
    if (h <= pts[i + 1][0]) {
      const f = (h - pts[i][0]) / (pts[i + 1][0] - pts[i][0]);
      return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
    }
  }
  return 0.18;
}

export class Traffic {
  readonly group = new THREE.Group();
  private base: URL;
  private max: number;
  private units = new Map<string, number[]>(); // unit key -> edge ids it brought
  private loading = new Set<string>();
  private available: Set<string> | null = null;
  private unitSize = 4000;
  private edges = new Map<number, Edge>();
  private nodes = new Map<number, Node>();
  private refs = new Map<number, number>(); // edge id -> number of loaded units holding it
  private vehicles: Veh[] = [];
  private meshes: THREE.InstancedMesh[] = [];
  private lights: THREE.InstancedMesh;
  private lightMat: THREE.MeshBasicMaterial;
  private clock = 0;
  private rng = 1;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e3 = new THREE.Euler();
  private sc = new THREE.Vector3(1, 1, 1);
  private p3 = new THREE.Vector3();
  enabled = true;
  /** signal heads: a post at the left kerb by each stop line, with red, amber and green lamps */
  private heads: { n: Node; x: number; y: number; z: number; dx: number; dz: number }[] = [];
  private headsDirty = true;
  private posts: THREE.InstancedMesh;
  private lamps: THREE.InstancedMesh[] = [];

  constructor(base: URL, opts: { lite: boolean }, private ground: (x: number, z: number) => number | null) {
    this.base = base;
    this.max = opts.lite ? 220 : 600;
    this.group.name = 'traffic';
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    for (const k of KINDS) {
      const cap = Math.max(8, Math.ceil(this.max * k.share * 1.8));
      const im = new THREE.InstancedMesh(k.geo(), mat, cap);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
      im.count = 0;
      im.frustumCulled = false;
      im.castShadow = !opts.lite;
      im.receiveShadow = true;
      this.meshes.push(im);
      this.group.add(im);
    }
    // head and tail lights at night: two small quads front and back per vehicle, warm white and red
    const lg = new THREE.BufferGeometry();
    const p: number[] = [], c: number[] = [];
    const quad = (x: number, y: number, z: number, s: number, r: number, g: number, b: number, back: boolean) => {
      const v: V3[] = [[x, y - s, z - s], [x, y - s, z + s], [x, y + s, z + s], [x, y - s, z - s], [x, y + s, z + s], [x, y + s, z - s]];
      if (back) v.reverse();
      for (const q of v) { p.push(...q); c.push(r, g, b); }
    };
    for (const z of [-0.6, 0.6]) { quad(0.5, 0.7, z, 0.3, 1, 0.92, 0.75, false); quad(-0.5, 0.75, z, 0.24, 1, 0.14, 0.08, true); }
    // the pool of light the headlamps throw on the road ahead: bright at the bumper, fading to nothing (additive blend)
    for (const [x0, w0, x1, w1] of [[0.52, 0.5, 2.0, 1.5]] as const) {
      const near = [0.34, 0.3, 0.18], far = [0, 0, 0];
      const vs: [number, number, number, number[]][] = [[x0, 0.06, -w0, near], [x0, 0.06, w0, near], [x1, 0.06, w1, far], [x0, 0.06, -w0, near], [x1, 0.06, w1, far], [x1, 0.06, -w1, far]];
      for (const [x, y, z, col] of vs) { p.push(x, y, z); c.push(col[0], col[1], col[2]); }
    }
    lg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    lg.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    this.lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, toneMapped: false });
    this.lights = new THREE.InstancedMesh(lg, this.lightMat, this.max + 64);
    this.lights.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.lights.count = 0;
    this.lights.frustumCulled = false;
    this.group.add(this.lights);
    // signal posts (grey pole, black head) and their three lamps
    const post = boxes([[[0, 2.6, 0], [0.16, 5.2, 0.16], 0x6d7277], [[0, 5.0, 0.0], [0.38, 1.1, 0.38], 0x15171a]]);
    this.posts = new THREE.InstancedMesh(post, new THREE.MeshLambertMaterial({ vertexColors: true }), 400);
    this.posts.count = 0;
    this.posts.frustumCulled = false;
    this.posts.castShadow = true;
    this.group.add(this.posts);
    const lampGeo = new THREE.PlaneGeometry(0.26, 0.26).rotateY(Math.PI / 2).translate(0.2, 0, 0);
    for (const [hex, y] of [[0xff3b2f, 5.36], [0xffb21e, 5.0], [0x2bdc6a, 4.64]] as [number, number][]) {
      const m = new THREE.InstancedMesh(lampGeo.clone().translate(0, y, 0), new THREE.MeshBasicMaterial({ color: hex, toneMapped: false }), 400);
      m.count = 0;
      m.frustumCulled = false;
      this.lamps.push(m);
      this.group.add(m);
    }
  }

  /** Rebuild the list of signal heads from the loaded roads: one per approach that arrives at a mapped signal. */
  private rebuildHeads() {
    this.heads = [];
    const pt = { x: 0, y: 0, z: 0, dx: 0, dz: 0, dy: 0 };
    for (const e of this.edges.values()) {
      for (const dir of [1, -1] as const) {
        if ((dir === 1 && e.oneway === -1) || (dir === -1 && e.oneway === 1)) continue;
        const n = this.nodes.get(dir === 1 ? e.b : e.a);
        if (!n?.signal || e.len < 15) continue;
        this.at(e, dir, e.len - 6.5, pt);
        const l = Math.hypot(pt.dx, pt.dz) || 1;
        const dx = pt.dx / l, dz = pt.dz / l;
        const off = (e.oneway === 0 ? e.lanes * LANE_W : (e.lanes / 2) * LANE_W) + 0.9;
        this.heads.push({ n, x: pt.x + dz * off, y: pt.y, z: pt.z - dx * off, dx, dz });
      }
    }
    this.headsDirty = false;
  }

  private rand() {
    // xorshift: deterministic per session, cheap
    let x = this.rng;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.rng = x >>> 0 || 1;
    return this.rng / 4294967296;
  }

  private async loadIndex() {
    if (this.available) return;
    this.available = new Set();
    try {
      const r = await fetch(new URL('net/index.json', this.base));
      const j = await r.json() as { unit: number; units: [number, number][] };
      this.unitSize = j.unit;
      for (const [x, z] of j.units) this.available.add(`${x}_${z}`);
    } catch { /* no traffic data: the layer stays empty */ }
  }

  private async loadUnit(key: string) {
    this.loading.add(key);
    try {
      const r = await fetch(new URL(`net/${key}.json.gz`, this.base));
      if (!r.ok) throw new Error(`${key}: ${r.status}`);
      // the dev server sends .gz files already unpacked (Content-Encoding: gzip); GitHub Pages sends the gzip bytes
      let bytes = new Uint8Array(await r.arrayBuffer());
      if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
        bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      }
      const j = JSON.parse(new TextDecoder().decode(bytes)) as {
        o: [number, number]; e: [number, number, number, number, number, number, number, number, number[]][]; n: [number, number, number, number][];
      };
      const [ox, oz] = j.o;
      for (const [id, x, z, sig] of j.n) {
        if (!this.nodes.has(id)) this.nodes.set(id, { id, x: ox + x, z: oz + z, signal: sig === 1, out: [], axis: null });
      }
      const ids: number[] = [];
      for (const [id, a, b, cls, lanes, oneway, speed, deck, flat] of j.e) {
        ids.push(id);
        this.refs.set(id, (this.refs.get(id) ?? 0) + 1);
        if (this.edges.has(id)) continue;
        const n = flat.length / 3;
        const pts = new Float32Array(flat.length), cum = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          pts[3 * i] = flat[3 * i] + ox; pts[3 * i + 1] = flat[3 * i + 1]; pts[3 * i + 2] = flat[3 * i + 2] + oz;
          if (i) cum[i] = cum[i - 1] + Math.hypot(pts[3 * i] - pts[3 * i - 3], pts[3 * i + 2] - pts[3 * i - 1]);
        }
        const e: Edge = { id, a, b, cls, lanes: Math.max(1, Math.min(4, lanes)), oneway, speed, deck, pts, cum, len: cum[n - 1] };
        if (e.len < 1) continue;
        this.edges.set(id, e);
        if (oneway >= 0) this.nodes.get(a)?.out.push({ e, dir: 1 });
        if (oneway <= 0) this.nodes.get(b)?.out.push({ e, dir: -1 });
      }
      this.units.set(key, ids);
      this.headsDirty = true;
    } catch { this.units.set(key, []); }
    this.loading.delete(key);
  }

  private unload(key: string) {
    for (const id of this.units.get(key) ?? []) {
      const r = (this.refs.get(id) ?? 1) - 1;
      if (r > 0) { this.refs.set(id, r); continue; }
      this.refs.delete(id);
      const e = this.edges.get(id);
      if (!e) continue;
      this.edges.delete(id);
      for (const nid of [e.a, e.b]) {
        const n = this.nodes.get(nid);
        if (n) n.out = n.out.filter((o) => o.e.id !== id);
      }
    }
    this.units.delete(key);
    this.headsDirty = true;
    this.vehicles = this.vehicles.filter((v) => this.edges.has(v.e.id));
  }

  /** Point at distance s along the edge in the travel direction, and the travel direction there. */
  private at(e: Edge, dir: 1 | -1, s: number, out: { x: number; y: number; z: number; dx: number; dz: number; dy: number }) {
    const d = dir === 1 ? s : e.len - s;
    const cum = e.cum;
    let lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= d) lo = mid; else hi = mid; }
    const seg = Math.max(1e-6, cum[hi] - cum[lo]), f = Math.min(1, Math.max(0, (d - cum[lo]) / seg));
    const p = e.pts, i = 3 * lo, j = 3 * hi;
    out.x = p[i] + (p[j] - p[i]) * f; out.y = p[i + 1] + (p[j + 1] - p[i + 1]) * f; out.z = p[i + 2] + (p[j + 2] - p[i + 2]) * f;
    out.dx = (p[j] - p[i]) * dir / seg; out.dz = (p[j + 2] - p[i + 2]) * dir / seg; out.dy = (p[j + 1] - p[i + 1]) * dir / seg;
  }

  /** The signal at this node for an approach with heading (dx, dz): 0 green, 1 amber, 2 red. Two phases (the node's
   *  first approach axis and the cross axis), 40 s green and 3 s amber each, 2 s all red, offsets spread by node. */
  private phase(n: Node, dx: number, dz: number): 0 | 1 | 2 {
    if (n.axis === null) n.axis = Math.atan2(dz, dx);
    let a = Math.abs(Math.atan2(dz, dx) - n.axis) % Math.PI;
    if (a > Math.PI / 2) a = Math.PI - a;
    const group = a < Math.PI / 4 ? 0 : 1;
    const t = (this.clock + (n.id % 997) * 0.37) % CYCLE;
    const u = group === 0 ? t : (t + 45) % CYCLE;
    return u < 40 ? 0 : u < 43 ? 1 : 2;
  }

  private red(n: Node, dx: number, dz: number): boolean { return this.phase(n, dx, dz) !== 0; }

  private pickKind(): number {
    let r = this.rand(), acc = 0;
    const total = KINDS.reduce((s, k) => s + k.share, 0);
    r *= total;
    for (let i = 0; i < KINDS.length; i++) { acc += KINDS[i].share; if (r <= acc) return i; }
    return 0;
  }

  /** Main-road edges near the camera with their spawn weights (length, lanes, class). */
  private candidates(cx: number, cz: number, radius: number) {
    const cand: Edge[] = [];
    let total = 0;
    for (const e of this.edges.values()) {
      const m = Math.floor(e.pts.length / 6) * 3;
      if (Math.hypot(e.pts[m] - cx, e.pts[m + 2] - cz) > radius) continue;
      cand.push(e);
      total += e.len * e.lanes * (e.cls <= 2 ? 1.4 : 1);
    }
    return { cand, total };
  }

  private spawn(cand: Edge[], total: number) {
    if (!cand.length) return;
    let r = this.rand() * total;
    let e = cand[cand.length - 1];
    for (const c of cand) { r -= c.len * c.lanes * (c.cls <= 2 ? 1.4 : 1); if (r <= 0) { e = c; break; } }
    const dir: 1 | -1 = e.oneway === 1 ? 1 : e.oneway === -1 ? -1 : this.rand() < 0.5 ? 1 : -1;
    const kind = this.pickKind(), k = KINDS[kind];
    const color = new THREE.Color(k.colors[Math.floor(this.rand() * k.colors.length)]);
    const vmax = e.speed * k.speed * (0.82 + this.rand() * 0.3);
    this.vehicles.push({ e, dir, lane: Math.floor(this.rand() * e.lanes), s: this.rand() * e.len, v: vmax * 0.7, vmax, kind, color });
  }

  /** At the end of an edge: the next one, mostly straight on; null at a dead end or the edge of the loaded roads. */
  private next(v: Veh, dx: number, dz: number): { e: Edge; dir: 1 | -1 } | null {
    const end = v.dir === 1 ? v.e.b : v.e.a;
    const n = this.nodes.get(end);
    if (!n) return null;
    const opts = n.out.filter((o) => !(o.e.id === v.e.id));
    if (!opts.length) return null;
    const pt = { x: 0, y: 0, z: 0, dx: 0, dz: 0, dy: 0 };
    let total = 0;
    const w = opts.map((o) => {
      this.at(o.e, o.dir, Math.min(5, o.e.len * 0.5), pt);
      const l = Math.hypot(pt.dx, pt.dz) || 1;
      const c = (dx * pt.dx + dz * pt.dz) / l;
      const ww = (0.15 + Math.max(0, c) ** 2 * 2.5) * (o.e.cls <= v.e.cls ? 1.2 : 0.8);
      total += ww;
      return ww;
    });
    let r = this.rand() * total;
    for (let i = 0; i < opts.length; i++) { r -= w[i]; if (r <= 0) return opts[i]; }
    return opts[opts.length - 1];
  }

  update(dt: number, target: THREE.Vector3, mpp: number, hour: number, night: number) {
    const show = this.enabled && mpp < 2.6;
    this.group.visible = show;
    if (!show) return;
    this.clock += dt;
    void this.loadIndex();
    // units around the camera: load within 2 km, drop beyond 4 km
    const s = this.unitSize;
    if (this.available) {
      for (let ux = Math.floor((target.x - 2000) / s); ux <= Math.floor((target.x + 2000) / s); ux++) {
        for (let uz = Math.floor((target.z - 2000) / s); uz <= Math.floor((target.z + 2000) / s); uz++) {
          const key = `${ux}_${uz}`;
          if (this.available.has(key) && !this.units.has(key) && !this.loading.has(key)) void this.loadUnit(key);
        }
      }
      for (const key of [...this.units.keys()]) {
        const [ux, uz] = key.split('_').map(Number);
        const cx = (ux + 0.5) * s, cz = (uz + 0.5) * s;
        if (Math.abs(cx - target.x) > s / 2 + 4000 || Math.abs(cz - target.z) > s / 2 + 4000) this.unload(key);
      }
    }
    // keep the count near the target for this hour, within 1.4 km of the camera
    const radius = Math.max(500, Math.min(1400, mpp * 900));
    const want = Math.round(this.max * density(hour));
    this.vehicles = this.vehicles.filter((v) => {
      const m = Math.floor(v.e.pts.length / 6) * 3;
      return Math.hypot(v.e.pts[m] - target.x, v.e.pts[m + 2] - target.z) < radius + 400;
    });
    if (this.vehicles.length < want) {
      const { cand, total } = this.candidates(target.x, target.z, radius);
      for (let i = 0; i < 12 && this.vehicles.length < want; i++) this.spawn(cand, total);
    }
    if (this.vehicles.length > want + 20) this.vehicles.length = want;

    // car following per lane: sort each lane by position
    const lanes = new Map<string, Veh[]>();
    for (const v of this.vehicles) {
      const key = `${v.e.id}:${v.dir}:${v.lane}`;
      let l = lanes.get(key);
      if (!l) lanes.set(key, (l = []));
      l.push(v);
    }
    for (const l of lanes.values()) l.sort((a, b) => a.s - b.s);
    const pt = { x: 0, y: 0, z: 0, dx: 0, dz: 0, dy: 0 };
    const drop = new Set<Veh>();
    for (const l of lanes.values()) {
      for (let i = 0; i < l.length; i++) {
        const v = l[i];
        let limit = v.vmax;
        if (i + 1 < l.length) {
          const gap = l[i + 1].s - v.s - (KINDS[l[i + 1].kind].len + KINDS[v.kind].len) / 2;
          if (gap < 4) limit = 0; else if (gap < 16) limit = Math.min(limit, l[i + 1].v * 0.9 + (gap - 4) * 0.4);
        }
        // a red light at the end of this edge: stop at the line, 6.5 m before the junction
        const end = this.nodes.get(v.dir === 1 ? v.e.b : v.e.a);
        if (end?.signal) {
          const toLine = v.e.len - 6.5 - v.s;
          if (toLine > -1 && toLine < 30) {
            this.at(v.e, v.dir, Math.max(0, v.e.len - 1), pt);
            if (this.red(end, pt.dx, pt.dz)) limit = Math.min(limit, Math.max(0, toLine * 0.6));
          }
        }
        if (limit > v.v) v.v = Math.min(limit, v.v + 2.2 * dt);
        else v.v = Math.max(0, Math.max(limit, v.v - 6 * dt));
        v.s += v.v * dt;
        if (v.s >= v.e.len) {
          this.at(v.e, v.dir, v.e.len, pt);
          const nx = this.next(v, pt.dx, pt.dz);
          if (!nx) { drop.add(v); continue; }
          v.s -= v.e.len;
          v.e = nx.e;
          v.dir = nx.dir;
          v.lane = Math.min(v.lane, v.e.lanes - 1);
          v.vmax = v.e.speed * KINDS[v.kind].speed * (0.82 + this.rand() * 0.3);
        }
      }
    }
    if (drop.size) this.vehicles = this.vehicles.filter((v) => !drop.has(v));

    // draw: one instanced mesh per kind, lights at night
    const counts = this.meshes.map(() => 0);
    let lc = 0;
    const lightsOn = night > 0.08;
    this.lightMat.opacity = Math.min(1, night * 1.5);
    for (const v of this.vehicles) {
      this.at(v.e, v.dir, v.s, pt);
      const l = Math.hypot(pt.dx, pt.dz) || 1;
      const dx = pt.dx / l, dz = pt.dz / l;
      // keep left: lanes to the left of the centre line on two-way roads, spread across one-way roads
      const off = v.e.oneway === 0 ? (v.lane + 0.5) * LANE_W + 0.3 : (v.lane + 0.5 - v.e.lanes / 2) * LANE_W;
      const x = pt.x + dz * off, z = pt.z - dx * off;
      let y = pt.y;
      if (!v.e.deck) { const g = this.ground(x, z); if (g !== null) y = g; }
      const k = v.kind, mesh = this.meshes[k];
      if (counts[k] >= mesh.instanceMatrix.count) continue;
      // heading about y (the vehicles are modelled along +x), then the pitch of a ramp about the vehicle's own z
      this.e3.set(0, Math.atan2(-dz, dx), Math.atan(pt.dy / l), 'YZX');
      this.q.setFromEuler(this.e3);
      this.p3.set(x, y + 0.04, z);
      this.m.compose(this.p3, this.q, this.sc);
      mesh.setMatrixAt(counts[k], this.m);
      mesh.setColorAt(counts[k], v.color);
      counts[k]++;
      if (lightsOn && lc < this.lights.instanceMatrix.count) {
        const half = KINDS[k].len / 2;
        this.sc.set(half * 2, 1, 1);
        this.m.compose(this.p3, this.q, this.sc);
        this.sc.set(1, 1, 1);
        this.lights.setMatrixAt(lc++, this.m);
      }
    }
    this.meshes.forEach((m, i) => {
      m.count = counts[i];
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    });
    this.lights.count = lightsOn ? lc : 0;
    this.lights.instanceMatrix.needsUpdate = true;

    // signal heads within 900 m, facing the traffic that arrives, lit by the same cycle the vehicles obey
    if (this.headsDirty) this.rebuildHeads();
    let hc = 0;
    const lc3 = [0, 0, 0];
    const showHeads = mpp < 1.6;
    if (showHeads) {
      for (const h of this.heads) {
        if (hc >= this.posts.instanceMatrix.count) break;
        if (Math.abs(h.x - target.x) > 900 || Math.abs(h.z - target.z) > 900) continue;
        const g = this.ground(h.x, h.z);
        this.e3.set(0, Math.atan2(h.dz, -h.dx), 0);
        this.q.setFromEuler(this.e3);
        this.p3.set(h.x, g ?? h.y, h.z);
        this.m.compose(this.p3, this.q, this.sc);
        this.posts.setMatrixAt(hc++, this.m);
        const ph = this.phase(h.n, h.dx, h.dz);
        const lamp = ph === 0 ? 2 : ph === 1 ? 1 : 0;
        this.lamps[lamp].setMatrixAt(lc3[lamp]++, this.m);
      }
    }
    this.posts.count = hc;
    this.posts.instanceMatrix.needsUpdate = true;
    this.lamps.forEach((m, i) => { m.count = lc3[i]; m.instanceMatrix.needsUpdate = true; });
  }

  get count() { return this.vehicles.length; }
}
