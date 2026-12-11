import * as THREE from 'three';

/**
 * Illustrated trains on every line (phase 4). Routes, stations, rolling stock and typical headways come from
 * scripts/prep_trains.py (data/trains.json); its docstring lists the dated sources. These are not timetables: each line
 * runs at a typical frequency for the hour (phase 8 replaces them with the real timetables), and the Sources view says so.
 *
 * - Deterministic: a train is a function of the time of day. Departures from each terminal follow the line's headway by
 *   hour; the simulated time is the app's hour (the time slider) plus the seconds since the page opened, so moving the
 *   slider moves every train to where it would be at that hour.
 * - Each train dwells at its stops, accelerates and brakes (rolling stock figures in the data), and rides the mapped
 *   tracks and viaduct decks, tilting on ramps. Underground Metro sections are not drawn.
 * - Cars are instanced meshes per stock type (Metro, suburban EMU, MRTS EMU, LHB and ICF coaches, WAP-7), with generic
 *   liveries and no logos or text. At night the windows glow and the front lights shine.
 * - Only trains near the camera target are placed each frame; far out, none are drawn. Phones get fewer (opts.lite).
 */

interface StockJ {
  name: string; cars?: number; car: number; gap: number; w: number; h: number;
  body: number; band: number; roof: number; glass: number; skirt: number; cab: number; doors: number;
  accel: number; brake: number; vmax: number; loco?: string; kinds?: string[];
}
interface StopJ { n: string; s: number; skip: number }
interface RouteJ {
  dir: 'up' | 'down'; from: string; to: string; len: number; hide: [number, number][]; deck: [number, number][];
  stops: StopJ[]; x: number[]; z: number[]; y: number[];
}
interface LineJ {
  id: string; name: string; kind: 'metro' | 'suburban' | 'mrts' | 'long'; stock: string; cars: number; vmax: number;
  hw: [number, number][]; first: number; last: number; dwell: number; phase: number; routes: RouteJ[];
}
interface TrainsJ { version: number; stock: Record<string, StockJ>; lines: LineJ[] }

type V3 = [number, number, number];
const DAY = 86400;
/** the rail plane above the ground, and above a deck top (the tile worker draws steel 0.13 and 0.34 m up) */
const PLANE_GROUND = 0.14, PLANE_DECK = 0.34;
/** nothing is placed when one pixel covers more than this many metres (a train is then a few pixels long) */
const MPP_MAX = 16;

// ---------------------------------------------------------------- geometry
/** Boxes and wedges with baked vertex colours; aGlow marks the parts that light up (1 window, 2 head light, 3 tail light). */
class Builder {
  pos: number[] = []; nor: number[] = []; col: number[] = []; glow: number[] = [];
  private c = new THREE.Color();
  box(cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, hex: number, g = 0) {
    const geo = new THREE.BoxGeometry(sx, sy, sz).translate(cx, cy, cz).toNonIndexed();
    const p = geo.getAttribute('position').array as Float32Array, n = geo.getAttribute('normal').array as Float32Array;
    this.c.setHex(hex);
    for (let i = 0; i < p.length; i += 3) {
      this.pos.push(p[i], p[i + 1], p[i + 2]); this.nor.push(n[i], n[i + 1], n[i + 2]);
      this.col.push(this.c.r, this.c.g, this.c.b); this.glow.push(g);
    }
    geo.dispose();
  }
  /** A solid from 8 vertices: back face 0 to 3, front face 4 to 7 (each ring in order), faces turned outwards. */
  hexa(v: V3[], hex: number, g = 0) {
    const centre = v.reduce((a, b) => [a[0] + b[0] / 8, a[1] + b[1] / 8, a[2] + b[2] / 8], [0, 0, 0]);
    const faces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
    this.c.setHex(hex);
    for (const f of faces) {
      let [a, b, c, d] = f.map((i) => v[i]);
      let n: V3 = cross(sub(b, a), sub(c, a));
      const fc: V3 = [(a[0] + b[0] + c[0] + d[0]) / 4, (a[1] + b[1] + c[1] + d[1]) / 4, (a[2] + b[2] + c[2] + d[2]) / 4];
      if (dot(n, sub(fc, centre as V3)) < 0) { [b, d] = [d, b]; n = cross(sub(b, a), sub(c, a)); }
      const l = Math.hypot(...n) || 1;
      for (const q of [a, b, c, a, c, d]) {
        this.pos.push(q[0], q[1], q[2]); this.nor.push(n[0] / l, n[1] / l, n[2] / l);
        this.col.push(this.c.r, this.c.g, this.c.b); this.glow.push(g);
      }
    }
  }
  build() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('aGlow', new THREE.Float32BufferAttribute(this.glow, 1));
    return geo;
  }
}
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

type Variant = 'mid' | 'head' | 'tail' | 'loco';
const DARK = 0x1c1e21;

/** One car, +x forward, the rail plane at y = 0. A head car has a nose with head lights at +x, a tail car has the same
 *  nose with red lights (it is turned round to close the train); coaches have a plain end with a red lamp. */
function carGeometry(s: StockJ, kind: string, variant: Variant) {
  const L = s.car, W = s.w, H = s.h, hw = W / 2;
  const coach = kind === 'lhb' || kind === 'icf';
  const noseL = variant === 'mid' || (coach && variant !== 'loco') ? 0 : Math.min(3.4, L * 0.17);
  const both = variant === 'loco'; // a locomotive has a nose at each end
  const yb = 0.8, yt = H - 0.3, bodyL = L - noseL * (both ? 2 : 1), bx = both ? 0 : -noseL / 2;
  const b = new Builder();
  // under-frame and bogies
  b.box(0, yb - 0.15, 0, L * 0.96, 0.3, W * 0.9, s.skirt);
  for (const x of [-0.3 * L, 0.3 * L - noseL * 0.4]) b.box(x, 0.38, 0, 2.6, 0.76, W * 0.84, DARK);
  // body, livery band, windows, doors, roof
  b.box(bx, (yb + yt) / 2, 0, bodyL, yt - yb, W, s.body);
  b.box(bx, yb + 0.32, 0, bodyL + 0.02, 0.5, W + 0.03, s.band);
  const wy = yb + (coach ? 1.5 : 1.6), wh = coach ? 0.8 : 0.95;
  b.box(bx, wy, 0, bodyL - 1.4, wh, W + 0.05, s.glass, 1);
  const doors = coach ? 2 : kind === 'emu' || kind === 'mrts' ? 3 : 4;
  for (let i = 0; i < doors; i++) {
    const x = bx + (-0.5 + (i + 0.5) / doors) * (bodyL - 1.6);
    b.box(x, (yb + yt) / 2 - 0.1, 0, coach ? 1.0 : 1.4, yt - yb - 0.55, W + 0.07, s.doors);
  }
  b.box(bx, yt + 0.15, 0, bodyL - 0.2, 0.3, W * 0.82, s.roof);
  if (kind === 'emu' || kind === 'mrts') b.box(bx, yt + 0.42, 0, 1.6, 0.25, W * 0.4, s.roof); // roof gear
  if (noseL > 0) {
    // the nose: a tapered block with a dark windscreen and two lamps
    const x0 = L / 2 - noseL, x1 = L / 2, yb2 = yb + 0.35, yt2 = yt - 0.5, w2 = hw * 0.78;
    b.hexa([[x0, yb, -hw], [x0, yb, hw], [x0, yt, hw], [x0, yt, -hw], [x1, yb2, -w2], [x1, yb2, w2], [x1, yt2, w2], [x1, yt2, -w2]], s.cab);
    b.box(x1 - 0.55, yt - 0.85, 0, 0.1, 0.85, W * 0.62, s.glass, 1);
    const lamp = variant === 'tail' ? 3 : 2;
    for (const z of [-0.5 * w2, 0.5 * w2]) b.box(x1 + 0.03, yb2 + 0.45, z, 0.07, 0.2, 0.34, 0xffffff, lamp);
  }
  if (variant === 'tail' && noseL === 0) for (const z of [-0.8, 0.8]) b.box(L / 2 + 0.03, yb + 0.6, z, 0.07, 0.22, 0.3, 0xffffff, 3);
  if (variant === 'loco') {
    // WAP-7: a nose at each end, two pantographs
    const x0 = -L / 2 + noseL, yb2 = yb + 0.35, yt2 = yt - 0.5, w2 = hw * 0.78;
    b.hexa([[x0, yb, -hw], [x0, yb, hw], [x0, yt, hw], [x0, yt, -hw], [-L / 2, yb2, -w2], [-L / 2, yb2, w2], [-L / 2, yt2, w2], [-L / 2, yt2, -w2]], s.cab);
    b.box(-L / 2 + 0.55, yt - 0.85, 0, 0.1, 0.85, W * 0.62, s.glass, 1);
    for (const z of [-0.5 * w2, 0.5 * w2]) b.box(-L / 2 - 0.03, yb2 + 0.45, z, 0.07, 0.2, 0.34, 0xffffff, 2);
    for (const x of [-4.2, 4.2]) { b.box(x, yt + 0.5, 0, 1.8, 0.14, 1.7, 0x25282b); b.box(x, yt + 0.28, 0, 0.18, 0.5, 0.18, 0x25282b); }
  }
  return b.build();
}

function trainMaterial(night: { value: number }) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uNight = night;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float win = step(0.5, vGlow) * step(vGlow, 1.5);
      float head = step(1.5, vGlow) * step(vGlow, 2.5);
      float tail = step(2.5, vGlow);
      totalEmissiveRadiance += win * uNight * vec3(1.0, 0.86, 0.62) * 1.9
        + head * (0.3 + uNight * 2.6) * vec3(1.0, 0.95, 0.8) + tail * (0.2 + uNight * 1.3) * vec3(1.0, 0.1, 0.06);`);
  };
  m.customProgramCacheKey = () => 'train-v2';
  return m;
}

// ---------------------------------------------------------------- motion
interface Profile { t0: Float64Array; s0: Float64Array; v0: Float64Array; a: Float64Array; dur: number; scAt0: number }

/** A leg of distance D from speed v0 to speed v1: accelerate, cruise, brake. Appends phases and returns the new time. */
function leg(ph: { t: number; s: number; rows: number[][] }, D: number, v0: number, v1: number, vmax: number, a: number, b: number) {
  if (D <= 0.01) return;
  const vm = Math.max(vmax, v0, v1);
  const da = (vm * vm - v0 * v0) / (2 * a), db = (vm * vm - v1 * v1) / (2 * b);
  let vp = vm, dc = 0;
  if (da + db <= D) dc = D - da - db;
  else vp = Math.sqrt((D + (v0 * v0) / (2 * a) + (v1 * v1) / (2 * b)) / (1 / (2 * a) + 1 / (2 * b)));
  const push = (v: number, acc: number, dt: number) => {
    ph.rows.push([ph.t, ph.s, v, acc]);
    ph.s += v * dt + 0.5 * acc * dt * dt; ph.t += dt;
  };
  if (vp < Math.max(v0, v1) - 1e-6) {
    // too short to change speed that much: one steady change
    const acc = (v1 * v1 - v0 * v0) / (2 * D);
    push(v0, acc, acc === 0 ? D / Math.max(v0, 0.1) : (v1 - v0) / acc);
    return;
  }
  if (vp > v0 + 1e-6) push(v0, a, (vp - v0) / a);
  if (dc > 0.01) push(vp, 0, dc / vp);
  if (vp > v1 + 1e-6) push(vp, -b, (vp - v1) / b);
}

class Route {
  readonly x: Float32Array; readonly y: Float32Array; readonly z: Float32Array; readonly s: Float64Array;
  readonly len: number;
  readonly bbox: [number, number, number, number];
  profile!: Profile;
  deps: Float64Array<ArrayBufferLike> = new Float64Array(0);
  cars = 0; pitch = 0; trainLen = 0;
  constructor(readonly line: LineJ, readonly j: RouteJ, readonly idx: number) {
    const n = j.x.length;
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.z = new Float32Array(n); this.s = new Float64Array(n);
    let x = 0, y = 0, z = 0, x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (let i = 0; i < n; i++) {
      x += j.x[i]; y += j.y[i]; z += j.z[i];
      this.x[i] = x / 10; this.y[i] = y / 10; this.z[i] = z / 10;
      if (i) this.s[i] = this.s[i - 1] + Math.hypot(this.x[i] - this.x[i - 1], this.z[i] - this.z[i - 1]);
      x0 = Math.min(x0, this.x[i]); x1 = Math.max(x1, this.x[i]); z0 = Math.min(z0, this.z[i]); z1 = Math.max(z1, this.z[i]);
    }
    this.len = this.s[n - 1];
    this.bbox = [x0, z0, x1, z1];
  }
  /** Point on the route at distance d (clamped); returns the segment index. */
  sample(d: number, out: THREE.Vector3): number {
    const { s } = this;
    d = Math.min(Math.max(d, 0), this.len);
    let lo = 0, hi = s.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= d) lo = m; else hi = m; }
    const t = (d - s[lo]) / Math.max(1e-6, s[hi] - s[lo]);
    out.set(this.x[lo] + (this.x[hi] - this.x[lo]) * t, this.y[lo] + (this.y[hi] - this.y[lo]) * t, this.z[lo] + (this.z[hi] - this.z[lo]) * t);
    return lo;
  }
  inSpan(spans: [number, number][], d: number) {
    for (const [a, b] of spans) if (d >= a && d <= b) return true;
    return false;
  }
}

/** Where the centre of a train is, from the time since its departure, and whether it has finished. */
function centreAt(p: Profile, tau: number): number {
  const { t0 } = p;
  let lo = 0, hi = t0.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t0[m] <= tau) lo = m; else hi = m; }
  const dt = tau - t0[lo];
  return p.s0[lo] + p.v0[lo] * dt + 0.5 * p.a[lo] * dt * dt;
}

function buildProfile(r: Route, L: number, st: StockJ, line: LineJ): Profile {
  const R = r.len, vmax = Math.min(st.vmax, line.vmax), a = st.accel, b = st.brake;
  const ph = { t: 0, s: 0, rows: [] as number[][] };
  const dwell = (sec: number) => { ph.rows.push([ph.t, ph.s, 0, 0]); ph.t += sec; };
  let scAt0: number;
  if (line.kind === 'long') {
    const out = r.j.dir === 'up'; // the Central or Egmore stop is at the start of an up route and the end of a down route
    if (out) {
      ph.s = scAt0 = L / 2;
      dwell(line.dwell);
      leg(ph, R + L / 2 - ph.s, 0, vmax, vmax, a, b);
    } else {
      ph.s = scAt0 = -L / 2;
      const stop = R - L / 2;
      leg(ph, stop - ph.s, vmax, 0, vmax, a, b);
      dwell(line.dwell);
    }
  } else {
    // every stop that is served, the two terminals with the train's end at the buffers
    const stops = r.j.stops.filter((s) => !s.skip);
    const sc: number[] = [];
    for (const s of stops) {
      const c = Math.min(Math.max(s.s, L / 2), R - L / 2);
      if (!sc.length || c > sc[sc.length - 1] + 40) sc.push(c);
    }
    if (sc.length < 2) sc.push(R - L / 2);
    ph.s = scAt0 = sc[0];
    dwell(line.dwell);
    for (let i = 1; i < sc.length; i++) {
      leg(ph, sc[i] - sc[i - 1], 0, 0, vmax, a, b);
      dwell(line.dwell);
    }
  }
  ph.rows.push([ph.t, ph.s, 0, 0]); // sentinel: the end of the run
  const n = ph.rows.length;
  const p: Profile = { t0: new Float64Array(n), s0: new Float64Array(n), v0: new Float64Array(n), a: new Float64Array(n), dur: ph.t, scAt0 };
  ph.rows.forEach((row, i) => { p.t0[i] = row[0]; p.s0[i] = row[1]; p.v0[i] = row[2]; p.a[i] = row[3]; });
  return p;
}

/** Departure times (seconds of the day) from the first stop: the line's headway at each hour, within its service hours. */
function departures(line: LineJ, down: boolean): Float64Array<ArrayBufferLike> {
  const hwAt = (h: number) => {
    let m = line.hw[0][1];
    for (const [from, v] of line.hw) if (h >= from) m = v;
    return m;
  };
  const out: number[] = [];
  let t = line.first * 3600 + (line.phase + (down ? hwAt(line.first) / 2 : 0)) * 60;
  while (t <= line.last * 3600 && out.length < 2000) { out.push(t); t += hwAt(t / 3600) * 60; }
  return Float64Array.from(out);
}

// ---------------------------------------------------------------- the layer
interface Fleet { mesh: THREE.InstancedMesh; cap: number }

export class Trains {
  readonly group = new THREE.Group();
  enabled = true;
  private ready = false;
  private routes: Route[] = [];
  private stock: Record<string, StockJ> = {};
  private fleet = new Map<string, Fleet>();
  private night = { value: 0 };
  private clock = 0;
  private lite: boolean;
  private m = new THREE.Matrix4();
  private v = { f: new THREE.Vector3(), b: new THREE.Vector3(), x: new THREE.Vector3(), y: new THREE.Vector3(), z: new THREE.Vector3(), s: new THREE.Vector3() };
  /** trains and cars placed in the last frame, for the stats line and the checks */
  stats = { trains: 0, cars: 0 };
  /** where the first few trains of the last frame are (x, z, line), for the checks */
  seen: { x: number; z: number; y: number; line: string }[] = [];

  constructor(base: URL, opts: { lite: boolean }) {
    this.lite = opts.lite;
    this.group.name = 'trains';
    fetch(new URL('trains.json', base)).then((r) => (r.ok ? r.json() : null)).then((d: TrainsJ | null) => { if (d) this.init(d); }).catch(() => { /* no trains */ });
  }

  private init(d: TrainsJ) {
    this.stock = d.stock;
    const mat = trainMaterial(this.night);
    const cap = this.lite ? 0.5 : 1;
    const add = (key: string, kind: string, variant: Variant, n: number) => {
      const st = this.stock[kind === 'loco' ? 'loco' : kind];
      const capN = Math.max(8, Math.round(n * cap));
      const mesh = new THREE.InstancedMesh(carGeometry(st, kind, variant), mat, capN);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.receiveShadow = true;
      this.group.add(mesh);
      this.fleet.set(key, { mesh, cap: capN });
    };
    for (const k of ['metro1', 'metro4', 'emu', 'mrts']) {
      add(`${k}.mid`, k, 'mid', k === 'emu' ? 700 : k === 'mrts' ? 260 : 220);
      add(`${k}.head`, k, 'head', 90); add(`${k}.tail`, k, 'tail', 90);
    }
    for (const k of ['lhb', 'icf']) { add(`${k}.mid`, k, 'mid', 360); add(`${k}.tail`, k, 'tail', 24); }
    add('loco.loco', 'loco', 'loco', 24);
    // routes, with the length of each train and its motion profile
    for (const line of d.lines) {
      const st = this.stock[line.stock];
      for (const rj of line.routes) {
        const r = new Route(line, rj, this.routes.length);
        if (line.kind === 'long') {
          const coach = this.stock.lhb, loco = this.stock.loco;
          r.pitch = coach.car + coach.gap;
          r.cars = line.cars;
          r.trainLen = loco.car + loco.gap + line.cars * r.pitch - coach.gap;
        } else {
          r.pitch = st.car + st.gap; r.cars = st.cars ?? line.cars; r.trainLen = r.cars * r.pitch - st.gap;
        }
        r.profile = buildProfile(r, r.trainLen, st, line);
        r.deps = departures(line, rj.dir === 'down');
        this.routes.push(r);
      }
    }
    this.ready = true;
  }

  /** Seconds of the day for the simulated clock: the app's hour plus real time since the page opened. */
  private tod(hour: number) { return (((hour * 3600 + this.clock) % DAY) + DAY) % DAY; }

  /** Departure indices of the trains of a route that are on it at `tod`, with their seconds since departure. */
  private alive(r: Route, tod: number, out: [number, number][]) {
    out.length = 0;
    const deps = r.deps, dur = r.profile.dur;
    let lo = 0, hi = deps.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (deps[m] <= tod) lo = m + 1; else hi = m; }
    for (let i = lo - 1; i >= 0 && tod - deps[i] < dur; i--) out.push([i, tod - deps[i]]);
    // trains that left late the day before
    for (let i = deps.length - 1; i >= 0 && tod + DAY - deps[i] < dur; i--) if (deps[i] > tod) out.push([i + 100000, tod + DAY - deps[i]]);
  }

  update(dt: number, target: THREE.Vector3, mpp: number, hour: number, night: number) {
    this.night.value = night;
    this.clock += Math.min(dt, 0.1);
    for (const f of this.fleet.values()) f.mesh.count = 0;
    this.stats.trains = this.stats.cars = 0;
    this.seen.length = 0;
    if (!this.ready) return;
    this.group.visible = this.enabled;
    if (!this.enabled || mpp > MPP_MAX) return;
    const tod = this.tod(hour), R = Math.max(900, mpp * 900) * (this.lite ? 0.75 : 1);
    const shadows = !this.lite && mpp < 3.5;
    for (const f of this.fleet.values()) f.mesh.castShadow = shadows;
    const list: [number, number][] = [];
    for (const r of this.routes) {
      const [x0, z0, x1, z1] = r.bbox;
      if (target.x < x0 - R || target.x > x1 + R || target.z < z0 - R || target.z > z1 + R) continue;
      this.alive(r, tod, list);
      for (const [key, tau] of list) {
        if (this.lite && (key + r.idx) % 2) continue;
        this.place(r, key, tau, target, R);
      }
    }
    for (const fl of this.fleet.values()) fl.mesh.instanceMatrix.needsUpdate = true;
  }

  private place(r: Route, key: number, tau: number, target: THREE.Vector3, R: number) {
    const { f, b, x, y, z, s } = this.v;
    const p = r.profile, L = r.trainLen;
    if (tau < 0 || tau >= p.dur) return;
    const sc = centreAt(p, tau);
    r.sample(sc, s);
    const cx = s.x, cy = s.y, cz = s.z;
    if (Math.hypot(cx - target.x, cz - target.z) > R + L / 2) return;
    // the train grows out of the track when it appears or leaves, so nothing pops
    const grow = Math.min(1, tau / 2.5, (p.dur - tau) / 2.5);
    const gs = grow * grow * (3 - 2 * grow);
    if (gs <= 0.01) return;
    const line = r.line, long = line.kind === 'long';
    const kind = long ? ((key % 100000) * 7 + r.idx) % 3 === 0 ? 'icf' : 'lhb' : line.stock;
    // an ICF rake of the same length has two more coaches
    const n = long ? (kind === 'icf' ? Math.round((line.cars * 24) / 22.2) : line.cars) : r.cars;
    const total = long ? n + 1 : n;
    const st = long ? this.stock[kind] : this.stock[line.stock];
    const loco = this.stock.loco;
    let head = sc + L / 2;
    let placed = 0;
    for (let k = 0; k < total; k++) {
      const isLoco = long && k === 0;
      const cs = isLoco ? loco : st;
      const len = cs.car, gap = cs.gap;
      const centre = head - len / 2;
      head -= len + gap;
      const half = len * 0.35;
      if (centre - half < 0 || centre + half > r.len) continue;
      if (r.inSpan(r.j.hide, centre)) continue;
      r.sample(centre + half, f); r.sample(centre - half, b);
      x.subVectors(f, b);
      if (x.lengthSq() < 1e-6) continue;
      x.normalize();
      y.set(0, 1, 0).addScaledVector(x, -x.y).normalize();
      z.crossVectors(x, y);
      const last = k === total - 1;
      const variant: Variant = isLoco ? 'loco' : last ? 'tail' : (!long && k === 0) ? 'head' : 'mid';
      const fk = isLoco ? 'loco.loco' : `${long ? kind : line.stock}.${variant}`;
      const fl = this.fleet.get(fk);
      if (!fl || fl.mesh.count >= fl.cap) continue;
      if (last && !isLoco) { x.negate(); z.negate(); } // the tail car faces backwards, so its red lamps face back
      this.m.makeBasis(x, y, z).scale(this.v.s.set(gs, gs, gs));
      const plane = r.inSpan(r.j.deck, centre) ? PLANE_DECK : PLANE_GROUND;
      this.m.setPosition((f.x + b.x) / 2, (f.y + b.y) / 2 + plane * gs, (f.z + b.z) / 2);
      fl.mesh.setMatrixAt(fl.mesh.count++, this.m);
      placed++;
    }
    if (placed) {
      this.stats.trains++; this.stats.cars += placed;
      if (this.seen.length < 12) this.seen.push({ x: cx, y: cy, z: cz, line: r.line.id });
    }
  }

  /** What the layer holds, for the checks and the report. */
  info() {
    return this.routes.map((r) => ({
      line: r.line.id, dir: r.j.dir, km: +(r.len / 1000).toFixed(1), stops: r.j.stops.filter((s) => !s.skip).length,
      minutes: +(r.profile.dur / 60).toFixed(1), trains: r.deps.length, cars: r.cars,
    }));
  }

  /** Move the clock so a train of `lineId` stands (or runs) nearest to (x, z); returns what it found. For checks. */
  warpTo(x: number, z: number, hour: number, lineId?: string, wantStopped = false) {
    let best: { r: Route; i: number; d: number } | null = null;
    for (const r of this.routes) {
      if (lineId && r.line.id !== lineId) continue;
      for (let i = 0; i < r.x.length; i++) {
        const d = Math.hypot(r.x[i] - x, r.z[i] - z);
        if (!best || d < best.d) best = { r, i, d };
      }
    }
    if (!best) return null;
    const { r, i } = best, p = r.profile, target = r.s[i];
    // the time in the profile at which the centre passes the target (or the dwell nearest to it)
    let tau = -1, bestErr = 1e9;
    for (let k = 0; k < p.t0.length - 1; k++) {
      const moving = p.v0[k] > 0.5 || p.a[k] !== 0;
      if (wantStopped && moving) continue;
      for (let q = 0; q <= 40; q++) {
        const t = p.t0[k] + ((p.t0[k + 1] - p.t0[k]) * q) / 40;
        const err = Math.abs(centreAt(p, t) - target);
        if (err < bestErr) { bestErr = err; tau = t; }
      }
    }
    if (tau < 0 || !r.deps.length) return null;
    // a departure around midday, or the first one if the line only runs at other times
    const want = hour * 3600 - tau;
    let dep = r.deps[0];
    for (const d of r.deps) if (Math.abs(d - want) < Math.abs(dep - want)) dep = d;
    this.clock = dep + tau - hour * 3600;
    return { line: r.line.id, dir: r.j.dir, s: +target.toFixed(0), err: +bestErr.toFixed(1), tau: +tau.toFixed(0), dep: +dep.toFixed(0) };
  }
}
