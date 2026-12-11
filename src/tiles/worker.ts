// Tile worker: fetches one tile, unpacks it and builds every vertex buffer off the main thread.
// Level 0 tiles get Marina, Live's full detail; levels 1 to 3 get boxes, ribbons and simplified cover.
import earcut from 'earcut';

export type Typed = Int8Array | Uint8Array | Int16Array | Uint16Array | Int32Array | Uint32Array | Float32Array;
export interface GridInfo { x0: number; z0: number; step: number; cols: number; rows: number; scale?: number }
export interface TileMeta {
  level: number; tx: number; tz: number; origin: [number, number]; quant: number; hq: number;
  ter: GridInfo; ter_mode: number; sea_mode: number; coast?: GridInfo & { scale: number };
}
export interface MeshData {
  position: Float32Array; normal?: Float32Array | Int8Array; color?: Float32Array; uv?: Float32Array;
  info?: Uint8Array; height?: Float32Array; side?: Float32Array; hw?: Float32Array; px?: Float32Array; index: Uint32Array;
}
export interface TreeSet { kind: number; crown: Float32Array; trunk: Float32Array | null; colors: Float32Array; source: Float32Array; count: number }
export interface TileResult {
  id: number; ok: boolean; error?: string; level: number; origin: [number, number]; bytes: number;
  terrain?: MeshData; sea?: MeshData; cover?: MeshData; roads?: MeshData; marks?: MeshData; rail?: MeshData; decks?: MeshData;
  buildings?: MeshData; ribbons?: MeshData;
  boxes?: { matrices: Float32Array; info: Float32Array; count: number };
  trees?: TreeSet[];
  lamps?: { posts: Float32Array; pools: Float32Array; mapped: Uint8Array; count: number };
  tanks?: Float32Array;
  coast?: { data: Uint8Array; info: GridInfo & { scale: number } };
  /** terrain heights for sampling on the main thread (labels, landmarks) */
  heights: { data: Float32Array; info: GridInfo };
  stats: { buildings: number; boxes: number; trees: number; lamps: number; tris: number; ms: number };
}
export interface TileRequest { id: number; url: string; level: number; lite: boolean; cover: Record<string, number>; coverClasses: string[]; ribbonClasses: string[] }

const CTORS = { i8: Int8Array, u8: Uint8Array, i16: Int16Array, u16: Uint16Array, i32: Int32Array, u32: Uint32Array, f32: Float32Array } as const;

async function gunzip(bytes: Uint8Array): Promise<ArrayBuffer> {
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes.slice().buffer;
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
}

function unpack(buf: ArrayBuffer): { a: Record<string, Typed>; m: TileMeta } {
  const n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const base = 4 + n;
  const a: Record<string, Typed> = {};
  for (const k in head.a) {
    const [t, off, len] = head.a[k] as [keyof typeof CTORS, number, number];
    a[k] = new CTORS[t](buf, base + off, len);
  }
  return { a, m: head.m };
}

const srgb = (hex: number): [number, number, number] => {
  const f = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return [f(((hex >> 16) & 255) / 255), f(((hex >> 8) & 255) / 255), f((hex & 255) / 255)];
};

/** Bilinear sampler over a regular grid stored row-major (rows along +z). */
class Grid {
  constructor(readonly info: GridInfo, readonly data: ArrayLike<number>, readonly scale: number, readonly bias = 0) {}
  at(x: number, z: number): number {
    const { x0, z0, step, cols, rows } = this.info;
    const fx = Math.min(Math.max((x - x0) / step, 0), cols - 1.001);
    const fz = Math.min(Math.max((z - z0) / step, 0), rows - 1.001);
    const ix = Math.floor(fx), iz = Math.floor(fz), ax = fx - ix, az = fz - iz;
    const d = this.data, i = iz * cols + ix;
    const v = d[i] * (1 - ax) * (1 - az) + d[i + 1] * ax * (1 - az) + d[i + cols] * (1 - ax) * az + d[i + cols + 1] * ax * az;
    return (v - this.bias) * this.scale;
  }
}

class Builder {
  pos: number[] = []; col: number[] = []; idx: number[] = [];
  vert(x: number, y: number, z: number, c: readonly number[]) {
    this.pos.push(x, y, z); this.col.push(c[0], c[1], c[2]);
    return this.pos.length / 3 - 1;
  }
  get empty() { return this.idx.length === 0; }
  out(): MeshData { return { position: new Float32Array(this.pos), color: new Float32Array(this.col), index: new Uint32Array(this.idx) }; }
}

/**
 * Slope normals for ground layers draped on the terrain (terrain, land cover, roads): from the height grid, with the
 * slope exaggerated for shading only (the geometry stays true), so hills and ridges read instead of looking flat-lit.
 * Packed as 8-bit signed normals (3 bytes a vertex).
 */
const RELIEF = 3.2;
const ROCK = srgb(0x9a8f7e);
function slopeNormals(b: Builder, ter: Grid, rock = false, step = 7): MeshData {
  const out = b.out();
  const p = out.position, n = new Int8Array(p.length), col = out.color!;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], z = p[i + 2];
    const tx = (ter.at(x + step, z) - ter.at(x - step, z)) / (2 * step), tz = (ter.at(x, z + step) - ter.at(x, z - step)) / (2 * step);
    const gx = tx * RELIEF, gz = tz * RELIEF;
    const l = Math.hypot(gx, 1, gz);
    n[i] = Math.round((-gx / l) * 127); n[i + 1] = Math.round((1 / l) * 127); n[i + 2] = Math.round((-gz / l) * 127);
    if (rock) {
      // steep ground shows bare rock (the true slope, 14 degrees and up, fully rocky from about 30)
      const g = Math.hypot(tx, tz), t = Math.min(1, Math.max(0, (g - 0.25) / 0.35)) * 0.65;
      if (t > 0) for (let c = 0; c < 3; c++) col[i + c] += (ROCK[c] - col[i + c]) * t;
    }
  }
  out.normal = n;
  return out;
}

// major, minor, service, path, raised footpath, rail ballast
const ROAD_HEX = [0x54575d, 0x6b6d71, 0x84858a, 0xb8b0a3, 0xc5bdb1, 0x8a7f73];
const ROAD_Y = [0.07, 0.065, 0.06, 0.05, 0.16, 0.045];
// ribbons: major, minor, service, path, rail, runway
const RIB_HEX = [0x5b5e64, 0x76787c, 0x8c8d91, 0xb8b0a3, 0x7d7166, 0x5d6066];
const LAND = srgb(0xd6cebd), SEABED = srgb(0xb9a77e), DEEP = srgb(0x3f6f78);

function polygons(a: Record<string, Typed>, prefix: string, q: number, fn: (flat: number[], holes: number[], p: number) => void) {
  const fr = a[`${prefix}_first_ring`], rs = a[`${prefix}_ring_start`], xz = a[`${prefix}_xz`];
  if (!fr) return;
  for (let p = 0; p < fr.length - 1; p++) {
    const flat: number[] = [], holes: number[] = [];
    for (let r = fr[p]; r < fr[p + 1]; r++) {
      if (r > fr[p]) holes.push(flat.length / 2);
      for (let v = rs[r]; v < rs[r + 1]; v++) flat.push(xz[2 * v] * q, xz[2 * v + 1] * q);
    }
    fn(flat, holes, p);
  }
}

/** Earcut a polygon and lay it on the terrain; on hilly tiles long triangles are split so they follow the slope. */
type Tint = ((x: number, z: number, c: readonly number[]) => readonly number[]) | null;

function overlay(b: Builder, flat: number[], holes: number[], ter: Grid, dy: number, c: readonly number[], split: number, tint: Tint = null) {
  const tri = earcut(flat, holes, 2);
  if (!tri.length) return;
  const base = b.pos.length / 3;
  for (let i = 0; i < flat.length; i += 2) b.vert(flat[i], ter.at(flat[i], flat[i + 1]) + dy, flat[i + 1], tint ? tint(flat[i], flat[i + 1], c) : c);
  const up = (p0: number, p1: number, p2: number) => {
    const P = b.pos;
    const cross = (P[3 * p1 + 2] - P[3 * p0 + 2]) * (P[3 * p2] - P[3 * p0]) - (P[3 * p1] - P[3 * p0]) * (P[3 * p2 + 2] - P[3 * p0 + 2]);
    return cross >= 0 ? [p0, p1, p2] : [p0, p2, p1];
  };
  const emit = (p0: number, p1: number, p2: number, depth: number) => {
    if (split > 0 && depth < 6) {
      const P = b.pos;
      const d01 = Math.hypot(P[3 * p0] - P[3 * p1], P[3 * p0 + 2] - P[3 * p1 + 2]);
      const d12 = Math.hypot(P[3 * p1] - P[3 * p2], P[3 * p1 + 2] - P[3 * p2 + 2]);
      const d20 = Math.hypot(P[3 * p2] - P[3 * p0], P[3 * p2 + 2] - P[3 * p0 + 2]);
      const m = Math.max(d01, d12, d20);
      if (m > split) {
        // split the longest edge at its midpoint
        let a0 = p0, a1 = p1, a2 = p2;
        if (m === d12) { a0 = p1; a1 = p2; a2 = p0; } else if (m === d20) { a0 = p2; a1 = p0; a2 = p1; }
        const mx = (P[3 * a0] + P[3 * a1]) / 2, mz = (P[3 * a0 + 2] + P[3 * a1 + 2]) / 2;
        const mid = b.vert(mx, ter.at(mx, mz) + dy, mz, tint ? tint(mx, mz, c) : c);
        emit(a0, mid, a2, depth + 1);
        emit(mid, a1, a2, depth + 1);
        return;
      }
    }
    const [x, y, z] = up(p0, p1, p2);
    b.idx.push(x, y, z);
  };
  for (let i = 0; i < tri.length; i += 3) emit(base + tri[i], base + tri[i + 1], base + tri[i + 2], 0);
}

/** Terrain: the full grid, the grid cut to the model's outline, or nothing. */
const URBAN = srgb(0xa69b8c);
/** cover classes that take the built-up tint far away (the ground between the blocks) */
const URBAN_CLASSES = new Set(['land', 'residential', 'commercial', 'industrial', 'institution', 'military', 'railway', 'construction', 'plaza', 'parking']);
const mixC = (a: readonly number[], b: readonly number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function buildTerrain(a: Record<string, Typed>, m: TileMeta, ter: Grid, coast: Grid | null): MeshData | undefined {
  if (m.ter_mode === 2) return undefined;
  const b = new Builder();
  const urban = a.ter_u ? new Grid(m.ter, a.ter_u, 1 / 255) : null;
  // 4 km tiles already show every building, so their tint stays light
  const k = m.level === 1 ? 0.45 : 0.9;
  const land = (x: number, z: number) => (urban ? mixC(LAND, URBAN, Math.min(1, urban.at(x, z)) * k) : LAND);
  const colour = (x: number, z: number) => {
    if (!coast) return land(x, z);
    const d = coast.at(x, z);
    if (d < 0) return land(x, z);
    const t = Math.min(1, d / 120);
    return [SEABED[0] + (DEEP[0] - SEABED[0]) * t, SEABED[1] + (DEEP[1] - SEABED[1]) * t, SEABED[2] + (DEEP[2] - SEABED[2]) * t];
  };
  if (m.ter_mode === 0) {
    const { x0, z0, step, cols, rows } = m.ter;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x = x0 + i * step, z = z0 + j * step;
      b.vert(x, ter.at(x, z), z, colour(x, z));
    }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const p = j * cols + i, c = p + cols;
      b.idx.push(p, c, p + 1, p + 1, c, c + 1);
    }
  } else {
    const v = a.ter_vxz, t = a.ter_idx, q = m.quant;
    for (let i = 0; i < v.length; i += 2) {
      const x = v[i] * q, z = v[i + 1] * q;
      b.vert(x, ter.at(x, z), z, colour(x, z));
    }
    for (let i = 0; i < t.length; i++) b.idx.push(t[i]);
  }
  return slopeNormals(b, ter, true);
}

function buildSea(a: Record<string, Typed>, m: TileMeta): MeshData | undefined {
  if (m.sea_mode === 0) return undefined;
  const pos: number[] = [], idx: number[] = [];
  if (m.sea_mode === 1) {
    const { x0, z0, step, cols, rows } = m.ter;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) pos.push(x0 + i * step, 0, z0 + j * step);
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const p = j * cols + i, c = p + cols;
      idx.push(p, c, p + 1, p + 1, c, c + 1);
    }
  } else {
    const v = a.sea_vxz, t = a.sea_idx, q = m.quant;
    for (let i = 0; i < v.length; i += 2) pos.push(v[i] * q, 0, v[i + 1] * q);
    for (let i = 0; i < t.length; i++) idx.push(t[i]);
  }
  return { position: new Float32Array(pos), index: new Uint32Array(idx) };
}

function buildMarks(a: Record<string, Typed>, q: number, ter: Grid): MeshData {
  const b = new Builder();
  const white = srgb(0xeeebe2);
  const quad = (cx: number, cz: number, ux: number, uz: number, hl: number, hw: number) => {
    const vx = -uz, vz = ux;
    const y = ter.at(cx, cz) + 0.09;
    const i0 = b.vert(cx - ux * hl - vx * hw, y, cz - uz * hl - vz * hw, white);
    const i1 = b.vert(cx + ux * hl - vx * hw, y, cz + uz * hl - vz * hw, white);
    const i2 = b.vert(cx + ux * hl + vx * hw, y, cz + uz * hl + vz * hw, white);
    const i3 = b.vert(cx - ux * hl + vx * hw, y, cz - uz * hl + vz * hw, white);
    b.idx.push(i0, i2, i1, i0, i3, i2);
  };
  const ms = a.mark_start, mxz = a.mark_xz, mk = a.mark_kind;
  for (let l = 0; l < ms.length - 1; l++) {
    // kind 2: a solid edge line; 0 and 1: dashes 3 m on, 5 m off
    const solid = mk && mk[l] === 2;
    let carry = 0;
    for (let v = ms[l]; v < ms[l + 1] - 1; v++) {
      const ax = mxz[2 * v] * q, az = mxz[2 * v + 1] * q, bx = mxz[2 * v + 2] * q, bz = mxz[2 * v + 3] * q;
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.01) continue;
      const ux = (bx - ax) / len, uz = (bz - az) / len;
      if (solid) {
        quad((ax + bx) / 2, (az + bz) / 2, ux, uz, len / 2 + 0.05, 0.08);
        continue;
      }
      for (let s = carry; s < len; s += 8) {
        const e = Math.min(len, s + 3);
        if (e - s > 0.6) quad(ax + ux * (s + e) / 2, az + uz * (s + e) / 2, ux, uz, (e - s) / 2, 0.08);
      }
      carry = ((carry - len) % 8 + 8) % 8;
    }
  }
  // stop lines at signals: a bar 0.4 m deep across the arriving lanes
  const stop = a.stop;
  if (stop) {
    for (let i = 0; i + 3 < stop.length; i += 4) {
      const x = stop[i] * q, z = stop[i + 1] * q, ang = (stop[i + 2] / 32767) * Math.PI, w = stop[i + 3] / 8;
      quad(x, z, Math.cos(ang), Math.sin(ang), w / 2, 0.2);
    }
  }
  const xing = a.xing;
  for (let i = 0; i + 3 < xing.length; i += 4) {
    const x = xing[i] * q, z = xing[i + 1] * q, ang = (xing[i + 2] / 32767) * Math.PI, w = xing[i + 3] / 8;
    const ux = Math.cos(ang), uz = Math.sin(ang);
    for (let s = -w / 2 + 0.6; s <= w / 2 - 0.5; s += 1.1) quad(x - uz * s, z + ux * s, ux, uz, 1.5, 0.27);
  }
  return b.out();
}

/** Ground rails: two thin steel strips per track (viaducts come with the city-scale details). */
function buildRail(a: Record<string, Typed>, q: number, ter: Grid): MeshData | undefined {
  const st = a.rail_start, rxz = a.rail_xz;
  if (!st || st.length < 2) return undefined;
  const b = new Builder();
  const steel = srgb(0x3c3b3a);
  for (let l = 0; l < st.length - 1; l++) {
    for (let v = st[l]; v < st[l + 1] - 1; v++) {
      const x0 = rxz[2 * v] * q, z0 = rxz[2 * v + 1] * q, x1 = rxz[2 * v + 2] * q, z1 = rxz[2 * v + 3] * q;
      const len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 0.05) continue;
      const nx = -(z1 - z0) / len, nz = (x1 - x0) / len;
      const y0 = ter.at(x0, z0) + 0.13, y1 = ter.at(x1, z1) + 0.13;
      for (const off of [-0.76, 0.76]) {
        const w = 0.09;
        const i0 = b.vert(x0 + nx * (off - w), y0, z0 + nz * (off - w), steel);
        const i1 = b.vert(x1 + nx * (off - w), y1, z1 + nz * (off - w), steel);
        const i2 = b.vert(x1 + nx * (off + w), y1, z1 + nz * (off + w), steel);
        const i3 = b.vert(x0 + nx * (off + w), y0, z0 + nz * (off + w), steel);
        b.idx.push(i0, i2, i1, i0, i3, i2);
      }
    }
  }
  return b.empty ? undefined : b.out();
}

type V3 = [number, number, number];

/** Lit geometry with flat normals: each face gets its own vertices. */
class LitBuilder {
  pos: number[] = []; nor: number[] = []; col: number[] = []; idx: number[] = [];
  /** A quad a-b-c-d; when `out` is given the face is turned to face that way. */
  quad(a: V3, b: V3, c: V3, d: V3, c3: readonly number[], out?: V3) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) return;
    nx /= l; ny /= l; nz /= l;
    let pts = [a, b, c, d];
    if (out && nx * out[0] + ny * out[1] + nz * out[2] < 0) { pts = [a, d, c, b]; nx = -nx; ny = -ny; nz = -nz; }
    const i = this.pos.length / 3;
    for (const p of pts) { this.pos.push(p[0], p[1], p[2]); this.nor.push(nx, ny, nz); this.col.push(c3[0], c3[1], c3[2]); }
    this.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  /** An upright box: centre x, z, axis (ux, uz), half length hl along it, half width hw across, from y0 to y1. */
  box(x: number, z: number, ux: number, uz: number, hl: number, hw: number, y0: number, y1: number, c3: readonly number[]) {
    const vx = -uz, vz = ux;
    const P = (a: number, b: number, y: number): V3 => [x + ux * a + vx * b, y, z + uz * a + vz * b];
    this.quad(P(-hl, -hw, y1), P(hl, -hw, y1), P(hl, hw, y1), P(-hl, hw, y1), c3, [0, 1, 0]);
    this.quad(P(hl, -hw, y0), P(hl, hw, y0), P(hl, hw, y1), P(hl, -hw, y1), c3, [ux, 0, uz]);
    this.quad(P(-hl, -hw, y0), P(-hl, hw, y0), P(-hl, hw, y1), P(-hl, -hw, y1), c3, [-ux, 0, -uz]);
    this.quad(P(-hl, hw, y0), P(hl, hw, y0), P(hl, hw, y1), P(-hl, hw, y1), c3, [vx, 0, vz]);
    this.quad(P(-hl, -hw, y0), P(hl, -hw, y0), P(hl, -hw, y1), P(-hl, -hw, y1), c3, [-vx, 0, -vz]);
  }
  get empty() { return this.idx.length === 0; }
  out(): MeshData {
    return { position: new Float32Array(this.pos), normal: new Float32Array(this.nor), color: new Float32Array(this.col), index: new Uint32Array(this.idx) };
  }
}

const DECK_C = {
  asphalt: srgb(0x55585e), parapet: srgb(0xd3cec3), side: srgb(0xb9b3a8), under: srgb(0x8c8780), pier: srgb(0xc4beb2),
  ballast: srgb(0x8b8378), steel: srgb(0x3c3b3a), paint: srgb(0xe9e7e0), girder: srgb(0xcbc7be),
};

/**
 * Flyovers, bridges and viaducts from the network (scripts/prep_network.py): a deck slab with parapets, lane marks or
 * tracks on top, and piers with caps underneath (twin columns under wide road decks). Works under construction show
 * only their piers and caps. Kinds: 1 road flyover, 2 road bridge over water, 3 rail over a road, 4 rail bridge
 * over water, 5 MRTS, 6 Metro.
 */
function buildDecks(a: Record<string, Typed>, q: number, ter: Grid): MeshData | undefined {
  const st = a.deck_start;
  if (!st || st.length < 2) return undefined;
  const xz = a.deck_xz, yy = a.deck_y, oo = a.deck_off, at = a.deck_attr;
  const b = new LitBuilder();
  const C = DECK_C;
  for (let p = 0; p < st.length - 1; p++) {
    const s0 = st[p], n = st[p + 1] - s0;
    if (n < 2) continue;
    // construction: 1 piers only, 2 spans up but no lane marks or track yet
    const kind = at[4 * p], cons = at[4 * p + 1] === 1, bare = at[4 * p + 1] === 2, width = Math.max(3, at[4 * p + 2] / 4);
    const metro = kind === 6, rail = kind >= 3 && kind <= 5, road = kind <= 2;
    const hw = metro ? 2.6 : rail ? Math.max(2.8, width / 2 + 0.6) : width / 2 + 0.45;
    const th = metro ? 2.2 : rail ? 1.6 : 1.3;
    const X: number[] = [], Z: number[] = [], Y: number[] = [], O: number[] = [];
    for (let i = 0; i < n; i++) {
      X.push(xz[2 * (s0 + i)] * q); Z.push(xz[2 * (s0 + i) + 1] * q);
      Y.push(yy[s0 + i] * 0.05 + 0.12); O.push(oo[s0 + i] * 0.1);
    }
    // mitred side vectors at each vertex, so the deck edges run on without gaps at bends
    const SX: number[] = [], SZ: number[] = [], S: number[] = [0];
    for (let i = 0; i < n; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1);
      let ax = X[i] - X[i0], az = Z[i] - Z[i0], bx = X[i1] - X[i], bz = Z[i1] - Z[i];
      const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
      if (la > 1e-6) { ax /= la; az /= la; } else { ax = az = 0; }
      if (lb > 1e-6) { bx /= lb; bz /= lb; } else { bx = bz = 0; }
      let tx = ax + bx, tz = az + bz;
      const lt = Math.hypot(tx, tz) || 1; tx /= lt; tz /= lt;
      const rx = lb > 1e-6 ? -bz : -az, rz = lb > 1e-6 ? bx : ax;
      const cos = Math.max(0.5, -tz * rx + tx * rz);
      SX.push(-tz / cos); SZ.push(tx / cos);
      if (i > 0) S.push(S[i - 1] + la);
    }
    const P = (i: number, s: number, y: number): V3 => [X[i] + SX[i] * s, y, Z[i] + SZ[i] * s];
    if (!cons) {
      for (let i = 0; i < n - 1; i++) {
        const j = i + 1;
        const up: V3 = [0, 1, 0], dn: V3 = [0, -1, 0];
        const L: V3 = [SX[i], 0, SZ[i]], R: V3 = [-SX[i], 0, -SZ[i]];
        b.quad(P(i, -hw, Y[i]), P(i, hw, Y[i]), P(j, hw, Y[j]), P(j, -hw, Y[j]), road ? C.asphalt : rail ? C.ballast : C.girder, up);
        b.quad(P(i, hw, Y[i] - th), P(j, hw, Y[j] - th), P(j, hw, Y[j]), P(i, hw, Y[i]), C.side, L);
        b.quad(P(i, -hw, Y[i] - th), P(j, -hw, Y[j] - th), P(j, -hw, Y[j]), P(i, -hw, Y[i]), C.side, R);
        b.quad(P(i, -hw, Y[i] - th), P(i, hw, Y[i] - th), P(j, hw, Y[j] - th), P(j, -hw, Y[j] - th), C.under, dn);
        // parapets (the Metro's U-girder lips are taller)
        const ph = metro ? 1.35 : 0.9, pw = metro ? 0.35 : 0.28;
        for (const sgn of [1, -1]) {
          const o = sgn * hw, ii = sgn * (hw - pw);
          const out: V3 = sgn > 0 ? L : R, inn: V3 = sgn > 0 ? R : L;
          b.quad(P(i, o, Y[i]), P(j, o, Y[j]), P(j, o, Y[j] + ph), P(i, o, Y[i] + ph), C.parapet, out);
          b.quad(P(i, ii, Y[i]), P(j, ii, Y[j]), P(j, ii, Y[j] + ph), P(i, ii, Y[i] + ph), C.parapet, inn);
          b.quad(P(i, o, Y[i] + ph), P(j, o, Y[j] + ph), P(j, ii, Y[j] + ph), P(i, ii, Y[i] + ph), C.parapet, up);
        }
        if (bare) continue;
        if (road) {
          // lane marks: solid edge lines, dashed dividers (3 m on, 6 m off)
          const usable = 2 * hw - 1.2, lanes = Math.max(1, Math.round(usable / 3.3));
          const lines: [number, boolean][] = [[hw - 0.75, true], [-(hw - 0.75), true]];
          for (let k = 1; k < lanes; k++) lines.push([-hw + 0.6 + (k * usable) / lanes, false]);
          for (const [o, solid] of lines) {
            const segLen = S[j] - S[i];
            const marks: [number, number][] = [];
            if (solid) marks.push([0, 1]);
            else {
              for (let d = Math.ceil(S[i] / 9) * 9; d < S[j]; d += 9) {
                const a0 = (d - S[i]) / segLen, a1 = Math.min(1, (d + 3 - S[i]) / segLen);
                marks.push([a0, a1]);
              }
            }
            for (const [f0, f1] of marks) {
              const lerp = (f: number, s: number): V3 => {
                const pa = P(i, s, Y[i] + 0.03), pb = P(j, s, Y[j] + 0.03);
                return [pa[0] + (pb[0] - pa[0]) * f, pa[1] + (pb[1] - pa[1]) * f, pa[2] + (pb[2] - pa[2]) * f];
              };
              b.quad(lerp(f0, o - 0.08), lerp(f0, o + 0.08), lerp(f1, o + 0.08), lerp(f1, o - 0.08), C.paint, up);
            }
          }
        } else {
          // tracks: the Metro has two, rail viaducts one per 4.5 m of width
          const tracks = metro ? 1 : Math.max(1, Math.round((2 * hw - 1.2) / 4.5));
          for (let k = 0; k < tracks; k++) {
            const c0 = (k - (tracks - 1) / 2) * (metro ? 3.8 : 4.5);
            for (const r of [-0.76, 0.76]) {
              const o = c0 + r;
              b.quad(P(i, o - 0.07, Y[i] + 0.22), P(i, o + 0.07, Y[i] + 0.22), P(j, o + 0.07, Y[j] + 0.22), P(j, o - 0.07, Y[j] + 0.22), C.steel, up);
            }
          }
        }
      }
    }
    // piers every 30 m (Metro 28 m, rail 25 m) where the deck stands at least 2.2 m clear of the ground
    const step = metro ? 28 : rail ? 25 : 30, total = S[n - 1];
    for (let d = step / 2; d < total; d += step) {
      let i = 0;
      while (i < n - 2 && S[i + 1] < d) i++;
      const seg = Math.max(1e-6, S[i + 1] - S[i]), f = Math.min(1, Math.max(0, (d - S[i]) / seg));
      const x = X[i] + (X[i + 1] - X[i]) * f, z = Z[i] + (Z[i + 1] - Z[i]) * f;
      const y = Y[i] + (Y[i + 1] - Y[i]) * f, off = O[i] + (O[i + 1] - O[i]) * f;
      if (off < 2.2) continue;
      let ux = X[i + 1] - X[i], uz = Z[i + 1] - Z[i];
      const lu = Math.hypot(ux, uz) || 1; ux /= lu; uz /= lu;
      const g = ter.at(x, z), top = y - th, capH = metro ? 1.4 : 1.1;
      b.box(x, z, ux, uz, metro ? 1.0 : 0.8, hw * (metro ? 0.95 : 0.82), top - capH, top, C.side);
      const twin = road && 2 * hw >= 13;
      for (const c of twin ? [-hw * 0.42, hw * 0.42] : [0]) {
        const px = x - uz * c, pz = z + ux * c;
        const r = metro ? 0.95 : twin ? 0.62 : 0.8;
        b.box(px, pz, ux, uz, r, r, g - 0.3, top - capH, C.pier);
      }
    }
  }
  return b.empty ? undefined : b.out();
}

/** Point in polygon (first `len` numbers of a flat x, z ring). */
function inside(flat: number[], len: number, x: number, z: number) {
  let c = false;
  for (let i = 0, j = len - 2; i < len; j = i, i += 2) {
    const xi = flat[i], zi = flat[i + 1], xj = flat[j], zj = flat[j + 1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

function buildBuildings(a: Record<string, Typed>, m: TileMeta) {
  const q = m.quant, hq = m.hq;
  const fr = a.bld_first_ring, rs = a.bld_ring_start, xz = a.bld_xz;
  const H = a.bld_h, MH = a.bld_minh, B = a.bld_base, CLS = a.bld_cls, SEED = a.bld_seed, HS = a.bld_hsrc, FS = a.bld_fsrc;
  const n = fr ? fr.length - 1 : 0;
  let nv = 0, ni = 0;
  for (let i = 0; i < n; i++) {
    const v = rs[fr[i + 1]] - rs[fr[i]];
    nv += v * 5;
    ni += v * 6 + (v + 2 * (fr[i + 1] - fr[i] - 1) - 2) * 3;
  }
  const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 3), uv = new Float32Array(nv * 2), info = new Uint8Array(nv * 4), hh = new Float32Array(nv);
  const idx = new Uint32Array(Math.max(0, ni));
  let V = 0, I = 0;
  const tanks: number[] = [];
  for (let i = 0; i < n; i++) {
    const h = H[i] / 10, minh = MH[i] / 10, base = B[i] * hq;
    const y0 = base + minh - (minh > 0 ? 0 : 0.4), y1 = base + h;
    const cls = CLS[i], seed = SEED[i], hs = HS[i], fs = FS[i];
    const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, vv: number, roof: number) => {
      const k = V++;
      pos[3 * k] = x; pos[3 * k + 1] = y; pos[3 * k + 2] = z;
      nor[3 * k] = Math.round(nx * 127); nor[3 * k + 1] = Math.round(ny * 127); nor[3 * k + 2] = Math.round(nz * 127);
      uv[2 * k] = u; uv[2 * k + 1] = vv;
      info[4 * k] = cls; info[4 * k + 1] = seed; info[4 * k + 2] = hs | (fs << 4); info[4 * k + 3] = roof;
      hh[k] = h;
      return k;
    };
    const flat: number[] = [], holes: number[] = [];
    for (let r = fr[i]; r < fr[i + 1]; r++) {
      if (r > fr[i]) holes.push(flat.length / 2);
      const v0 = rs[r], v1 = rs[r + 1];
      let u = 0;
      for (let v = v0; v < v1; v++) {
        const w = v + 1 < v1 ? v + 1 : v0;
        const ax = xz[2 * v] * q, az = xz[2 * v + 1] * q, bx = xz[2 * w] * q, bz = xz[2 * w + 1] * q;
        flat.push(ax, az);
        const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz) || 1e-6;
        const nx = dz / len, nz = -dx / len;
        const a0 = put(ax, y0, az, nx, 0, nz, u, y0 - base, 0);
        const b0 = put(bx, y0, bz, nx, 0, nz, u + len, y0 - base, 0);
        const b1 = put(bx, y1, bz, nx, 0, nz, u + len, h, 0);
        const a1 = put(ax, y1, az, nx, 0, nz, u, h, 0);
        idx[I++] = a0; idx[I++] = b1; idx[I++] = b0;
        idx[I++] = a0; idx[I++] = a1; idx[I++] = b1;
        u += len;
      }
    }
    const roofBase = V;
    for (let k = 0; k < flat.length; k += 2) put(flat[k], y1, flat[k + 1], 0, 1, 0, flat[k], flat[k + 1], 1);
    if ((cls <= 2 || cls === 3) && h < 32 && minh === 0) {
      const ext = holes.length ? holes[0] * 2 : flat.length;
      let area = 0, cx = 0, cz = 0;
      for (let k = 0; k < ext; k += 2) {
        const j = (k + 2) % ext;
        const cr = flat[k] * flat[j + 1] - flat[j] * flat[k + 1];
        area += cr; cx += (flat[k] + flat[j]) * cr; cz += (flat[k + 1] + flat[j + 1]) * cr;
      }
      area /= 2;
      const r01 = ((seed * 2654435761) >>> 0) / 4294967296;
      if (Math.abs(area) > 35 && Math.abs(area) < 1200 && r01 < 0.62) {
        cx /= 6 * area; cz /= 6 * area;
        if (inside(flat, ext, cx, cz)) {
          const rad = Math.abs(area) > 300 ? 1.1 : 0.8;
          tanks.push(cx + (r01 - 0.3) * 2, y1, cz + (0.5 - r01) * 2, rad);
          if (Math.abs(area) > 260 && r01 < 0.3) tanks.push(cx - 2.6, y1, cz + 1.2, rad);
        }
      }
    }
    const tri = earcut(flat, holes, 2);
    for (let k = 0; k < tri.length; k += 3) {
      const p0 = tri[k], p1 = tri[k + 1], p2 = tri[k + 2];
      const cross = (flat[2 * p1 + 1] - flat[2 * p0 + 1]) * (flat[2 * p2] - flat[2 * p0]) - (flat[2 * p1] - flat[2 * p0]) * (flat[2 * p2 + 1] - flat[2 * p0 + 1]);
      idx[I++] = roofBase + p0;
      if (cross >= 0) { idx[I++] = roofBase + p1; idx[I++] = roofBase + p2; }
      else { idx[I++] = roofBase + p2; idx[I++] = roofBase + p1; }
    }
  }
  const mesh: MeshData = { position: pos.subarray(0, V * 3), normal: nor.subarray(0, V * 3), uv: uv.subarray(0, V * 2), info: info.subarray(0, V * 4),
    height: hh.subarray(0, V), index: idx.slice(0, I) };
  // tanks: one matrix each (cylinder of radius r, height 1.5 r)
  const tm = new Float32Array((tanks.length / 4) * 16);
  for (let t = 0; t < tanks.length / 4; t++) {
    const r = tanks[4 * t + 3];
    tm.set([r, 0, 0, 0, 0, r * 1.5, 0, 0, 0, 0, r, 0, tanks[4 * t], tanks[4 * t + 1], tanks[4 * t + 2], 1], t * 16);
  }
  return { mesh, n, tris: I / 3, tanks: tm };
}

/** Ribbons: a strip along each line; the vertex shader widens it to stay at least a pixel or two wide. */
function buildRibbons(a: Record<string, Typed>, m: TileMeta, ter: Grid): MeshData | undefined {
  const st = a.rib_start, rxz = a.rib_xz, rc = a.rib_cls, rhw = a.rib_hw;
  if (!st || st.length < 2) return undefined;
  const q = m.quant;
  const pos: number[] = [], col: number[] = [], side: number[] = [], hw: number[] = [], px: number[] = [], idx: number[] = [];
  const colors = RIB_HEX.map(srgb);
  const lift = [0.08, 0.07, 0.06, 0.05, 0.1, 0.075];
  // minimum half-width on screen (pixels) and street-light glow at night, per ribbon class
  const MIN_PX = [1.15, 0.6, 0.45, 0.35, 0.8, 1.0], GLOW = [1.0, 0.45, 0.15, 0, 0, 0.2];
  // far away the city blocks would hide the roads: lift them over the blocks
  const up = m.level >= 3 ? 18 : m.level === 2 ? 9 : 0;
  for (let l = 0; l < st.length - 1; l++) {
    const v0 = st[l], v1 = st[l + 1], n = v1 - v0;
    if (n < 2) continue;
    const c = colors[rc[l]] ?? colors[1], w = rhw[l] / 4, dy = lift[rc[l]] ?? 0.06;
    const base = pos.length / 3;
    for (let k = 0; k < n; k++) {
      const v = v0 + k;
      const x = rxz[2 * v] * q, z = rxz[2 * v + 1] * q;
      const pv = Math.max(v0, v - 1), nv = Math.min(v1 - 1, v + 1);
      // unit normals of the segments before and after, averaged (a capped miter)
      let ax = rxz[2 * v] * q - rxz[2 * pv] * q, az = rxz[2 * v + 1] * q - rxz[2 * pv + 1] * q;
      let bx = rxz[2 * nv] * q - rxz[2 * v] * q, bz = rxz[2 * nv + 1] * q - rxz[2 * v + 1] * q;
      const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
      if (la < 1e-6) { ax = bx; az = bz; } else { ax /= la; az /= la; }
      if (lb < 1e-6) { bx = ax; bz = az; } else { bx /= lb; bz /= lb; }
      if (la < 1e-6) { ax = bx; az = bz; }
      let nx = -(az + bz), nz = ax + bx;
      const ln = Math.hypot(nx, nz) || 1;
      nx /= ln; nz /= ln;
      const miter = Math.min(2, 1 / Math.max(0.5, nx * -az + nz * ax));
      const y = ter.at(x, z) + dy + up;
      const cls = rc[l];
      for (const s of [-1, 1]) {
        pos.push(x, y, z); col.push(c[0], c[1], c[2]);
        side.push(nx * miter * s, nz * miter * s); hw.push(w); px.push(MIN_PX[cls] ?? 0.6, GLOW[cls] ?? 0);
      }
      if (k > 0) {
        // counter-clockwise seen from above, so the strip faces up (+y)
        const i = base + 2 * k;
        idx.push(i - 2, i - 1, i, i - 1, i + 1, i);
      }
    }
  }
  if (!idx.length) return undefined;
  return { position: new Float32Array(pos), color: new Float32Array(col), side: new Float32Array(side), hw: new Float32Array(hw),
    px: new Float32Array(px), index: new Uint32Array(idx) };
}

/** Level 1 to 3 buildings: an instance matrix per box (unit box scaled, turned and lifted) and its facade info. */
function buildBoxes(a: Record<string, Typed>, m: TileMeta) {
  const xz = a.box_xz;
  if (!xz) return undefined;
  const n = xz.length / 2, q = m.quant, hq = m.hq;
  const lw = a.box_lw, ang = a.box_a, H = a.box_h, MH = a.box_mh, B = a.box_b, info = a.box_info;
  const mat = new Float32Array(n * 16), inf = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const L = lw[2 * i] / 10, W = lw[2 * i + 1] / 10, t = (ang[i] / 65535) * Math.PI;
    const h = H[i] / 10, mh = Math.min(MH[i] / 10, h - 0.5), base = B[i] * hq;
    const hs = h - mh + (mh > 0 ? 0 : 0.4);
    const c = Math.cos(t), s = Math.sin(t);
    mat.set([c * L, 0, s * L, 0, 0, hs, 0, 0, -s * W, 0, c * W, 0, xz[2 * i] * q, base + mh - (mh > 0 ? 0 : 0.4), xz[2 * i + 1] * q, 1], i * 16);
    inf[4 * i] = info[3 * i]; inf[4 * i + 1] = info[3 * i + 1]; inf[4 * i + 2] = info[3 * i + 2]; inf[4 * i + 3] = h;
  }
  return { matrices: mat, info: inf, count: n };
}

// trees: tree_attr = kind, mapped, height dm, crown radius in 1/20 m; tree_y in hq units
const BROAD = [0x4f7f3a, 0x5d8c3f, 0x6a9a47, 0x47723a, 0x76a24c].map(srgb);
const PALM = [0x5e8e3c, 0x6b9a44].map(srgb);
const COLUMN = [0x3d6a35, 0x46753b].map(srgb);
const GOLD = srgb(0xf2d14b), GREY = srgb(0x9aa39a);

function buildTrees(a: Record<string, Typed>, m: TileMeta, lite: boolean, withTrunks: boolean): TreeSet[] {
  const xz = a.tree_xz, attr = a.tree_attr, ys = a.tree_y;
  if (!ys || !ys.length) return [];
  const q = m.quant, hq = m.hq;
  const by: number[][] = [[], [], []];
  for (let i = 0; i < ys.length; i++) {
    // phones keep half the illustrated trees; the 4 km tiles (mid views, where a tree is a couple of pixels) keep a
    // third of them, since the land-cover forests put up to 24,000 in one tile
    if (attr[4 * i + 1] === 0 && ((lite && i % 2 === 1) || (m.level === 1 && i % 3 !== 0))) continue;
    by[Math.min(2, attr[4 * i])].push(i);
  }
  let seed = (m.tx * 73856093) ^ (m.tz * 19349663) ^ (m.level * 83492791);
  seed = (Math.abs(seed) % 2147483646) + 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out: TreeSet[] = [];
  const pal = [BROAD, PALM, COLUMN];
  for (let k = 0; k < 3; k++) {
    const ids = by[k];
    if (!ids.length) continue;
    const crown = new Float32Array(ids.length * 16), trunk = withTrunks ? new Float32Array(ids.length * 16) : null;
    const colors = new Float32Array(ids.length * 3), source = new Float32Array(ids.length * 3);
    ids.forEach((i, j) => {
      const x = xz[2 * i] * q, z = xz[2 * i + 1] * q, y = ys[i] * hq;
      const h = attr[4 * i + 2] / 10, r = attr[4 * i + 3] / 20, mapped = attr[4 * i + 1] === 1;
      const t = rnd() * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
      const trunkH = k === 1 ? h * 0.92 : k === 2 ? h * 0.18 : h * 0.42;
      if (trunk) {
        const tw = k === 1 ? 0.9 : 1.2;
        trunk.set([c * tw, 0, -s * tw, 0, 0, trunkH, 0, 0, s * tw, 0, c * tw, 0, x, y, z, 1], j * 16);
      }
      let py: number, sx: number, sy: number;
      if (k === 0) { py = y + trunkH + r * 0.62; sx = r; sy = r; }
      else if (k === 1) { py = y + h * 0.92; sx = r * 1.25; sy = r * 1.1; }
      else { py = y + trunkH + (h - trunkH) / 2; sx = r; sy = h - trunkH; }
      crown.set([c * sx, 0, -s * sx, 0, 0, sy, 0, 0, s * sx, 0, c * sx, 0, x, py, z, 1], j * 16);
      const cc = pal[k][Math.floor(rnd() * pal[k].length)], shade = 0.9 + rnd() * 0.2;
      colors.set([cc[0] * shade, cc[1] * shade, cc[2] * shade], j * 3);
      source.set(mapped ? GOLD : GREY, j * 3);
    });
    out.push({ kind: k, crown, trunk, colors, source, count: ids.length });
  }
  return out;
}

function buildLamps(a: Record<string, Typed>, m: TileMeta) {
  const xz = a.lamp_xz, attr = a.lamp_attr, ys = a.lamp_y;
  if (!ys || !ys.length) return undefined;
  const n = ys.length, q = m.quant, hq = m.hq;
  const posts = new Float32Array(n * 16), pools = new Float32Array(n * 16), mapped = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const x = xz[2 * i] * q, z = xz[2 * i + 1] * q, y = ys[i] * hq;
    const ang = (attr[2 * i] / 255) * Math.PI * 2;
    mapped[i] = attr[2 * i + 1];
    // rotation about +y by -ang: the arm (+x) points along (cos ang, sin ang)
    const c = Math.cos(ang), s = Math.sin(ang);
    posts.set([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, x, y, z, 1], i * 16);
    pools.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x + c * 3.2, y + 0.25, z + s * 3.2, 1], i * 16);
  }
  return { posts, pools, mapped, count: n };
}

export async function handle(req: TileRequest): Promise<{ res: TileResult; transfer: ArrayBuffer[] }> {
  const t0 = performance.now();
  const resp = await fetch(req.url);
  if (!resp.ok) throw new Error(`${req.url} ${resp.status}`);
  const bytes = new Uint8Array(await resp.arrayBuffer());
  const buf = await gunzip(bytes);
  const { a, m } = unpack(buf);
  const ter = new Grid(m.ter, a.ter_h, m.hq);
  const coast = m.coast ? new Grid(m.coast, a.coast, m.coast.scale, 128) : null;
  const heights = new Float32Array(a.ter_h.length);
  for (let i = 0; i < heights.length; i++) heights[i] = a.ter_h[i] * m.hq;
  let relief = 0;
  { let lo = Infinity, hi = -Infinity; for (let i = 0; i < heights.length; i++) { lo = Math.min(lo, heights[i]); hi = Math.max(hi, heights[i]); } relief = hi - lo; }
  const split = relief > 2 ? m.ter.step * 0.8 : 0;
  const res: TileResult = { id: req.id, ok: true, level: m.level, origin: m.origin, bytes: bytes.length,
    heights: { data: heights, info: m.ter }, stats: { buildings: 0, boxes: 0, trees: 0, lamps: 0, tris: 0, ms: 0 } };
  res.terrain = buildTerrain(a, m, ter, coast);
  res.sea = buildSea(a, m);
  if (m.coast) res.coast = { data: new Uint8Array(a.coast as Uint8Array), info: m.coast };
  const coverHex = req.coverClasses.map((name) => srgb(req.cover[name] ?? 0xd0d0d0));
  if (a.cover_cls && a.cover_cls.length) {
    const cover = new Builder();
    const cls = a.cover_cls;
    // far away, built-up ground darkens with the share of it covered by buildings
    const urban = a.ter_u ? new Grid(m.ter, a.ter_u, 1 / 255) : null;
    const tints = req.coverClasses.map((name) => URBAN_CLASSES.has(name));
    const k = m.level === 1 ? 0.45 : 0.9;
    const tint: Tint = urban ? (x, z, c) => mixC(c, URBAN, Math.min(1, urban.at(x, z)) * k) : null;
    // phones skip the estimated (WorldCover) cover in the 16 and 64 km views to stay inside their memory budget
    const skip = req.lite && m.level >= 2 ? req.coverClasses.map((name) => name.startsWith('wc_')) : null;
    polygons(a, 'cover', m.quant, (flat, holes, p) => {
      if (skip && skip[cls[p]]) return;
      overlay(cover, flat, holes, ter, 0.03, coverHex[cls[p]], split, tints[cls[p]] ? tint : null);
    });
    if (!cover.empty) res.cover = slopeNormals(cover, ter, true);
  }
  if (m.level === 0) {
    if (a.road_cls && a.road_cls.length) {
      const roads = new Builder();
      const rc = a.road_cls;
      const roadC = ROAD_HEX.map(srgb);
      polygons(a, 'road', m.quant, (flat, holes, p) => overlay(roads, flat, holes, ter, ROAD_Y[rc[p]] ?? 0.06, roadC[rc[p]] ?? roadC[1], split));
      if (!roads.empty) res.roads = slopeNormals(roads, ter);
    }
    if (a.mark_start) {
      const marks = buildMarks(a, m.quant, ter);
      if (marks.index.length) res.marks = marks;
    }
    res.rail = buildRail(a, m.quant, ter);
    res.decks = buildDecks(a, m.quant, ter);
    if (a.bld_first_ring && a.bld_first_ring.length > 1) {
      const bl = buildBuildings(a, m);
      res.buildings = bl.mesh;
      res.tanks = bl.tanks;
      res.stats.buildings = bl.n;
      res.stats.tris += bl.tris;
    }
    res.trees = buildTrees(a, m, req.lite, true);
    res.lamps = buildLamps(a, m);
  } else {
    res.ribbons = buildRibbons(a, m, ter);
    res.boxes = buildBoxes(a, m);
    res.stats.boxes = res.boxes?.count ?? 0;
    res.trees = buildTrees(a, m, req.lite, false);
  }
  res.stats.trees = (res.trees ?? []).reduce((s, t) => s + t.count, 0);
  res.stats.lamps = res.lamps?.count ?? 0;
  res.stats.ms = Math.round(performance.now() - t0);
  const transfer: ArrayBuffer[] = [];
  const add = (o: unknown) => {
    if (!o) return;
    if (ArrayBuffer.isView(o)) { transfer.push((o as Typed).buffer as ArrayBuffer); return; }
    if (Array.isArray(o)) { o.forEach(add); return; }
    if (typeof o === 'object') for (const v of Object.values(o as object)) add(v);
  };
  add([res.terrain, res.sea, res.cover, res.roads, res.marks, res.rail, res.buildings, res.ribbons, res.boxes, res.trees, res.lamps, res.tanks, res.coast?.data, res.heights.data]);
  return { res, transfer: [...new Set(transfer)] };
}

if (typeof self !== "undefined") self.onmessage = (ev: MessageEvent<TileRequest>) => {
  handle(ev.data).then(({ res, transfer }) => (self as unknown as Worker).postMessage(res, transfer)).catch((err: Error) => {
    const res = { id: ev.data.id, ok: false, error: String(err?.message ?? err), level: ev.data.level } as TileResult;
    (self as unknown as Worker).postMessage(res);
  });
};
