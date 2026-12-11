// Shared parts for the leisure and park models (semmozhi_poonga, kalaignar_centenary_park, tholkappia_poonga,
// periyar_science_centre), built on _modern.ts, _campus.ts, _zoo.ts and _planting.ts (never edited here). Never loaded
// as a landmark.
//
// PATHS
//   lampsAlong(M, lines, o)          park lamps (lantern, globe, solar or bollard heads) along footpaths, alternate sides
//   benchesAlong(M, lines, o)        timber or granite benches beside footpaths, facing the path
//   hedgeAlong(M, line, h, w, mat)   a clipped hedge along a line, following the ground
// WATER
//   Fountain                         water jets with their own material: white water by day, colour-cycling light at
//                                    night (a musical fountain); add its animate to the model's
//   cascade(M, c, dir, w, h, rand)   an artificial rock waterfall: boulders and falling sheets of water
//   rim(M, ring, h, o)               a low stone or tiled kerb round a mapped pond or basin (the water is the tiles')
// STRUCTURES
//   amphitheatre(M, c, toward, o)    stepped seating rings round a stage
//   footbridge(M, a, b, o)           a gently arched footbridge (timber, steel or concrete) with railings or lattice
//   watchTower(M, p, yaw, h, o)      a four-legged braced tower with landings, stairs and a roofed deck
//   hut(M, p, r, h, o)               a round or polygonal hut or kiosk with a conical roof (thatch, tile or sheet)
//   archTunnel(M, line, w, h, n, o)  a tunnel of hoops along a line (creeper tunnels, green caves)
//   pergola(M, a, b, w, h, o)        a timber pergola over a walk
// PLANTING
//   shrubs(M, pts, o)                low instanced shrub clumps (reeds, mangroves, beds of shrubs) on the ground
//   Mist                             a see-through white mist of puffs (fog gardens), kept out of the far version
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Modern } from './_modern';
import { type MKey, type V2, type V3, centreOf, ringEdges } from './_campus';
import { lineLength, pointAlong, resample, rock } from './_zoo';

// ================================================================================================== small utilities

/** Flat-shaded copy of a geometry with no uv (for instanced unit parts). */
export function flatGeo(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const n = g.index ? g.toNonIndexed() : g;
  if (n !== g) g.dispose();
  n.deleteAttribute('uv');
  n.deleteAttribute('normal');
  n.computeVertexNormals();
  return n;
}

/** Yaw (as Inst.at) that turns a unit's +x towards the direction (dx, dz). */
export const yawTo = (dx: number, dz: number) => Math.atan2(-dz, dx);

/** Points every step metres along a polyline with the tangent there (the first half a step in). */
export function stations(line: V2[], step: number, start = step / 2): { p: V2; t: V2; s: number }[] {
  const L = lineLength(line), out: { p: V2; t: V2; s: number }[] = [];
  for (let s = start; s < L; s += step) { const q = pointAlong(line, s); out.push({ p: q.p, t: q.t, s }); }
  return out;
}

/** Distance from a point to the nearest of several polylines. */
export function nearLines(p: V2, lines: V2[][]): number {
  let d = Infinity;
  for (const l of lines) for (let i = 0; i + 1 < l.length; i++) {
    const a = l[i], b = l[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
    const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0;
    d = Math.min(d, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz));
  }
  return d;
}

// ================================================================================================== paths

export interface LampOpts {
  /** post height, spacing along the line, offset to the side (alternating), head style, post material */
  h?: number; step?: number; off?: number; head?: 'lantern' | 'globe' | 'solar' | 'bollard'; post?: MKey;
  /** skip lamps where this returns true */
  avoid?: (p: V2) => boolean;
  /** both sides at every station instead of alternating */
  pairs?: boolean;
}

/** Park lamps along footpaths: a slim post and a lit head, on alternate sides. Returns the number placed. */
export function lampsAlong(M: Modern, lines: V2[][], o: LampOpts = {}): number {
  const head = o.head ?? 'lantern', h = head === 'bollard' ? 1.0 : (o.h ?? 4.2), step = o.step ?? 22, off = o.off ?? 1.8;
  const post = M.unit('box', o.post ?? 'darkSteel'), lamp = M.unit('box', 'lamp', false);
  const globe = M.custom('leisure:globe', 'lamp', () => flatGeo(new THREE.IcosahedronGeometry(0.26, 0)), false);
  const panel = M.custom('leisure:solar', 'boxBlue', () => flatGeo(new THREE.BoxGeometry(0.7, 0.05, 0.45).rotateZ(0.45)), false);
  let n = 0;
  for (const line of lines) {
    if (line.length < 2) continue;
    let side = 1;
    for (const { p, t } of stations(line, step)) {
      for (const sd of o.pairs ? [1, -1] : [side]) {
        const q: V2 = [p[0] - t[1] * off * sd, p[1] + t[0] * off * sd];
        if (o.avoid?.(q)) continue;
        const y = M.g(q[0], q[1]);
        if (head === 'bollard') {
          M.put(post, q[0], y - 0.3, q[1], 0, 0.22, 1.2, 0.22);
          M.put(lamp, q[0], y + 0.72, q[1], 0, 0.24, 0.2, 0.24);
        } else {
          M.put(post, q[0], y - 0.3, q[1], 0, 0.11, h + 0.3, 0.11);
          if (head === 'globe') M.put(globe, q[0], y + h + 0.2, q[1]);
          else if (head === 'solar') { M.put(lamp, q[0], y + h - 0.35, q[1], 0, 0.22, 0.3, 0.22); M.put(panel, q[0], y + h + 0.1, q[1], yawTo(t[0], t[1])); }
          else { M.put(lamp, q[0], y + h - 0.1, q[1], 0, 0.3, 0.42, 0.3); M.put(post, q[0], y + h + 0.32, q[1], 0, 0.42, 0.08, 0.42); }
        }
        n++;
      }
      side = -side;
    }
  }
  return n;
}

/** Benches beside footpaths every step metres (alternate sides), facing the path. */
export function benchesAlong(M: Modern, lines: V2[][], o: { step?: number; off?: number; mat?: MKey; avoid?: (p: V2) => boolean } = {}): number {
  const step = o.step ?? 30, off = o.off ?? 2.0, mat = o.mat ?? 'bronze';
  const unit = M.custom('leisure:bench', mat, () => {
    // seat along x (1.8 m), facing +z: seat, back and two end frames
    const parts = [
      new THREE.BoxGeometry(1.8, 0.08, 0.45).translate(0, 0.45, 0),
      new THREE.BoxGeometry(1.8, 0.4, 0.06).translate(0, 0.72, -0.22),
      new THREE.BoxGeometry(0.08, 0.45, 0.45).translate(-0.82, 0.22, 0),
      new THREE.BoxGeometry(0.08, 0.45, 0.45).translate(0.82, 0.22, 0),
    ].map(flatGeo);
    return M.kit.merge(parts);
  });
  let n = 0;
  for (const line of lines) {
    let side = 1;
    for (const { p, t } of stations(line, step, step * 0.7)) {
      const nrm: V2 = [-t[1] * side, t[0] * side];
      const q: V2 = [p[0] + nrm[0] * off, p[1] + nrm[1] * off];
      side = -side;
      if (o.avoid?.(q)) continue;
      // the bench faces back to the path: its +z towards -nrm
      M.put(unit, q[0], M.g(q[0], q[1]), q[1], Math.atan2(-nrm[0], -nrm[1]) + Math.PI);
      n++;
    }
  }
  return n;
}

/** A clipped hedge along a polyline, h tall and w wide, its foot below the ground. */
export function hedgeAlong(M: Modern, line: V2[], h = 1.0, w = 0.9, mat: MKey = 'green') {
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.2) continue;
    // the centre line sits half way between the sunk foot (0.4 m down) and the clipped top
    const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    M.G.beam(mat, [a[0], ya + (h - 0.4) / 2, a[1]], [b[0], yb + (h - 0.4) / 2, b[1]], w, h + 0.4);
  }
}

/**
 * A see-through railing (an iron grille) along a line: posts every step metres, top and bottom rails, and a faint dark
 * net between them so the grille reads as open (N is a _zoo Net built into the group by the caller). lift raises it
 * onto a low wall.
 */
export function grille(M: Modern, N: { quad(a: V3, b: V3, c: V3, d: V3): void }, line: V2[], h: number, o: { step?: number; mat?: MKey; lift?: number } = {}) {
  const step = o.step ?? 2.4, mat = o.mat ?? 'darkSteel', lift = o.lift ?? 0;
  // cheap three-sided bars for the posts; one top rail and one bottom rail per straight run
  const post = M.custom('leisure:bar', mat, () => flatGeo(new THREE.CylinderGeometry(0.5, 0.5, 1, 3, 1, true).translate(0, 0.5, 0)));
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.3) continue;
    const ya = M.g(a[0], a[1]) + lift, yb = M.g(b[0], b[1]) + lift;
    M.G.beam(mat, [a[0], ya + h - 0.05, a[1]], [b[0], yb + h - 0.05, b[1]], 0.06, 0.08);
    M.G.beam(mat, [a[0], ya + 0.12, a[1]], [b[0], yb + 0.12, b[1]], 0.06, 0.08);
    N.quad([a[0], ya + 0.12, a[1]], [b[0], yb + 0.12, b[1]], [b[0], yb + h - 0.05, b[1]], [a[0], ya + h - 0.05, a[1]]);
    const k = Math.max(1, Math.round(L / step));
    for (let j = 0; j <= k; j++) {
      const f = j / k, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f, y = ya + (yb - ya) * f;
      M.put(post, x, y - 0.05, z, 0, 0.09, h + 0.2, 0.09);
    }
  }
}

// ================================================================================================== water

/**
 * Water jets with their own material: white water by day; at night (a fountain show) they glow and cycle through
 * colours. Build it into the group and call its animate from the model's animate hook.
 */
export class Fountain {
  private mats: THREE.MeshLambertMaterial[] = [];
  private jets: { m: THREE.Matrix4; k: number }[] = [];
  private geo: THREE.BufferGeometry;
  constructor(readonly groups = 3, readonly cycle = 0.07) {
    // a unit jet one metre tall: a slender column widening into a crown of spray that falls back, and a splash at the foot
    const prof: [number, number][] = [[0.3, 0.0], [0.07, 0.1], [0.05, 0.6], [0.24, 0.9], [0.18, 0.97], [0.001, 1.01]];
    this.geo = flatGeo(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 6));
    for (let k = 0; k < groups; k++) {
      const m = new THREE.MeshLambertMaterial({ color: 0xe6f1f6, emissive: 0x000000, emissiveIntensity: 1 });
      m.name = `leisure:jet${k}`;
      this.mats.push(m);
    }
  }
  /** a jet at (x, y, z), h tall and s times the unit width, lit with colour group k */
  jet(x: number, y: number, z: number, h: number, s = 1, k = 0) {
    this.jets.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(s * Math.min(3, 0.6 + h * 0.12), h, s * Math.min(3, 0.6 + h * 0.12))), k: k % this.groups });
  }
  get count() { return this.jets.length; }
  build(group: THREE.Group) {
    for (let k = 0; k < this.groups; k++) {
      const js = this.jets.filter((j) => j.k === k);
      if (!js.length) continue;
      const mesh = new THREE.InstancedMesh(this.geo, this.mats[k], js.length);
      js.forEach((j, i) => mesh.setMatrixAt(i, j.m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.name = `fountain${k}`;
      group.add(mesh);
    }
  }
  private c = new THREE.Color();
  /** day: plain white water; night: each group glows in a colour that drifts round the wheel */
  animate = (t: number, night: number) => {
    for (let k = 0; k < this.mats.length; k++) {
      if (night < 0.05) { this.mats[k].emissive.setRGB(0, 0, 0); continue; }
      const hue = (t * this.cycle + k / this.mats.length) % 1;
      this.c.setHSL(hue, 0.85, 0.55).multiplyScalar(night * 1.25);
      this.mats[k].emissive.copy(this.c);
    }
  };
}

/** A low kerb round a mapped pond or basin (the tiles draw the water itself), its top h above the highest ground. */
export function rim(M: Modern, ring: V2[], h = 0.45, o: { mat?: MKey; top?: MKey; w?: number } = {}) {
  if (ring.length < 3) return;
  let hi = -Infinity, lo = Infinity;
  for (const [x, z] of ring) { const y = M.g(x, z); hi = Math.max(hi, y); lo = Math.min(lo, y); }
  const w = o.w ?? 0.45, mat = o.mat ?? 'granite';
  const pts = resample(ring, 4, true);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.05) continue;
    // one level top all round (a basin is level), the foot below the lowest ground
    const yc = (lo - 0.5 + hi + h) / 2, hh = hi + h - lo + 0.5;
    M.G.beam(mat, [a[0], yc, a[1]], [b[0], yc, b[1]], w, hh);
    if (o.top) M.G.beam(o.top, [a[0], hi + h + 0.04, a[1]], [b[0], hi + h + 0.04, b[1]], w + 0.12, 0.08);
  }
}

/**
 * An artificial rock waterfall at c whose water falls towards dir (a unit vector): a ridge of boulders w wide and h high
 * with two or three tiers, sheets of falling water (glowing faintly white under its lamps at night) and foam at the foot.
 */
export function cascade(M: Modern, c: V2, dir: V2, w: number, h: number, rand: () => number, o: { rockMat?: MKey } = {}) {
  const t: V2 = [-dir[1], dir[0]], y0 = M.g(c[0], c[1]);
  const P = (u: number, v: number): V2 => [c[0] + t[0] * u - dir[0] * v, c[1] + t[1] * u - dir[1] * v];
  // the boulder ridge: big rocks at the back rising to the lip, smaller ones flanking the falls
  for (let k = 0; k < 14; k++) {
    const u = (rand() - 0.5) * w * 1.2, v = 1.5 + rand() * 4.5, r = 1.0 + rand() * 1.4;
    const p = P(u, v), hh = Math.max(0.8, h * (1 - Math.abs(u) / (w * 0.8)) * (0.6 + rand() * 0.5));
    rock(M, p[0], p[1], r, hh, rand() * 6.3, o.rockMat ?? 'boulder');
  }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const p = P(s * (w * 0.32 + k * 0.9), 0.6 + k * 1.2); rock(M, p[0], p[1], 0.9 + rand() * 0.6, 0.9 + rand() * 0.8, rand() * 6.3, o.rockMat ?? 'boulder'); }
  // the falls: tiers of white sheets stepping down towards dir
  const tiers = h > 3.5 ? 3 : 2;
  for (let k = 0; k < tiers; k++) {
    const top = y0 + h * (1 - k / tiers), bot = y0 + h * (1 - (k + 1) / tiers) + (k === tiers - 1 ? 0.05 : 0.3);
    const v = 1.2 - k * 0.9, half = w * (0.18 - k * 0.03);
    const a = P(-half, v), b = P(half, v), a2 = P(-half * 1.1, v - 0.5), b2 = P(half * 1.1, v - 0.5);
    M.G.quad('white@0.35', [a[0], top, a[1]], [b[0], top, b[1]], [b2[0], bot, b2[1]], [a2[0], bot, a2[1]], [dir[0], 0.3, dir[1]], true);
    // the ledge each sheet falls from
    M.G.beam('darkGranite', [a[0], top - 0.12, a[1]], [b[0], top - 0.12, b[1]], 0.9, 0.25);
  }
  // foam where the water lands
  const f = P(0, -1.0);
  M.G.add('white@0.3', flatGeo(new THREE.IcosahedronGeometry(1, 0).scale(w * 0.3, 0.35, 1.2).rotateY(Math.atan2(t[0], t[1]) + Math.PI / 2).translate(f[0], y0 + 0.08, f[1])));
}

// ================================================================================================== structures

export interface AmphiOpts {
  /** inner and outer radius of the seating, number of rows, the arc it spans (radians) */
  r0: number; r1: number; rows: number; arc: number;
  /** each row's rise, the seating and riser materials, the stage radius and material (0: no stage) */
  rise?: number; seat?: MKey; riser?: MKey; stage?: number; stageMat?: MKey;
  /** level of the arena floor (default the ground at the centre) */
  y?: number;
  /** alternate seat colours by row (for painted seats) */
  seats?: MKey[];
}

/** Stepped seating rings round a stage at c, the seats spread round the direction toward (a unit vector). */
export function amphitheatre(M: Modern, c: V2, toward: V2, o: AmphiOpts) {
  const y = o.y ?? M.g(c[0], c[1]), rise = o.rise ?? 0.45, seg = Math.max(6, Math.round((o.arc * o.r1) / 2.2));
  const a0 = Math.atan2(toward[1], toward[0]) - o.arc / 2;
  const dr = (o.r1 - o.r0) / o.rows;
  for (let k = 0; k < o.rows; k++) {
    const ri = o.r0 + k * dr, ro = ri + dr, top = y + (k + 1) * rise;
    const mat = o.seats ? o.seats[k % o.seats.length] : (o.seat ?? 'concrete');
    for (let s = 0; s < seg; s++) {
      const t0 = a0 + (o.arc * s) / seg, t1 = a0 + (o.arc * (s + 1)) / seg;
      const P = (r: number, a: number, yy: number): V3 => [c[0] + Math.cos(a) * r, yy, c[1] + Math.sin(a) * r];
      // tread, riser facing the stage, and the back (only the last row's shows)
      M.G.quad(mat, P(ri, t0, top), P(ri, t1, top), P(ro, t1, top), P(ro, t0, top), [0, 1, 0]);
      M.G.quad(o.riser ?? 'concrete', P(ri, t0, y - 0.4), P(ri, t1, y - 0.4), P(ri, t1, top), P(ri, t0, top), [-Math.cos((t0 + t1) / 2), 0, -Math.sin((t0 + t1) / 2)]);
      if (k === o.rows - 1) M.G.quad(o.riser ?? 'concrete', P(ro, t0, y - 0.4), P(ro, t1, y - 0.4), P(ro, t1, top), P(ro, t0, top), [Math.cos((t0 + t1) / 2), 0, Math.sin((t0 + t1) / 2)]);
    }
    // the end walls of the row
    for (const a of [a0, a0 + o.arc]) {
      const p0: V3 = [c[0] + Math.cos(a) * ri, y - 0.4, c[1] + Math.sin(a) * ri], p1: V3 = [c[0] + Math.cos(a) * o.r1, y - 0.4, c[1] + Math.sin(a) * o.r1];
      const hint: V3 = [-Math.sin(a) * (a === a0 ? -1 : 1), 0, Math.cos(a) * (a === a0 ? -1 : 1)];
      M.G.quad(o.riser ?? 'concrete', p0, p1, [p1[0], top, p1[2]], [p0[0], top, p0[2]], hint, true);
    }
  }
  if (o.stage) {
    const st: V2[] = [];
    const sa = Math.atan2(-toward[1], -toward[0]);
    for (let k = 0; k <= 12; k++) { const a = sa - Math.PI / 2 + (Math.PI * k) / 12; st.push([c[0] + Math.cos(a) * o.stage, c[1] + Math.sin(a) * o.stage]); }
    M.G.prism(o.stageMat ?? 'stone', st, y - 0.5, y + 0.8);
  }
}

export interface BridgeOpts {
  w?: number; rise?: number; deck?: MKey; rail?: MKey; pier?: MKey;
  /** a trellis of diagonal laths between the rail posts instead of a plain rail */
  lattice?: boolean;
  /** deck level at the ends above the ground there */
  lift?: number;
  /** lamps on the rail posts every n posts (0 none) */
  lamps?: number;
}

/** A footbridge from a to b: a gently arched deck on piers, rail posts and rails (or a trellis). Returns its mid height. */
export function footbridge(M: Modern, a: V2, b: V2, o: BridgeOpts = {}): number {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 1) return 0;
  const w = o.w ?? 2.4, rise = o.rise ?? Math.min(1.6, L * 0.06), deck = o.deck ?? 'bronze', rail = o.rail ?? deck, pier = o.pier ?? 'darkConcrete';
  const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: V2 = [-t[1], t[0]];
  const ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]), lift = o.lift ?? 0.5;
  const Y = (s: number) => ga + (gb - ga) * (s / L) + lift + rise * 4 * (s / L) * (1 - s / L);
  const k = Math.max(2, Math.ceil(L / 4));
  const postK = M.unit('box', rail), pierK = M.unit('box', pier), lamp = M.unit('box', 'lamp', false);
  for (let i = 0; i < k; i++) {
    const s0 = (L * i) / k, s1 = (L * (i + 1)) / k;
    const p: V2 = [a[0] + t[0] * s0, a[1] + t[1] * s0], q: V2 = [a[0] + t[0] * s1, a[1] + t[1] * s1];
    M.G.beam(deck, [p[0], Y(s0) - 0.15, p[1]], [q[0], Y(s1) - 0.15, q[1]], w, 0.3);
    for (const sd of [1, -1]) {
      const pa: V2 = [p[0] + n[0] * sd * (w / 2 - 0.08), p[1] + n[1] * sd * (w / 2 - 0.08)], qa: V2 = [q[0] + n[0] * sd * (w / 2 - 0.08), q[1] + n[1] * sd * (w / 2 - 0.08)];
      M.G.beam(rail, [pa[0], Y(s0) + 1.0, pa[1]], [qa[0], Y(s1) + 1.0, qa[1]], 0.1, 0.1);
      M.put(postK, pa[0], Y(s0) - 0.05, pa[1], 0, 0.1, 1.1, 0.1);
      if (o.lattice) {
        M.G.beam(rail, [pa[0], Y(s0) + 0.05, pa[1]], [qa[0], Y(s1) + 0.95, qa[1]], 0.05, 0.05);
        M.G.beam(rail, [pa[0], Y(s0) + 0.95, pa[1]], [qa[0], Y(s1) + 0.05, qa[1]], 0.05, 0.05);
      } else M.G.beam(rail, [pa[0], Y(s0) + 0.5, pa[1]], [qa[0], Y(s1) + 0.5, qa[1]], 0.06, 0.06);
      if (o.lamps && i % o.lamps === 0) M.put(lamp, pa[0], Y(s0) + 1.1, pa[1], 0, 0.18, 0.22, 0.18);
    }
    if (i > 0) {
      const gp = M.g(p[0], p[1]);
      for (const sd of [1, -1]) M.put(pierK, p[0] + n[0] * sd * (w / 2 - 0.3), gp - 1.0, p[1] + n[1] * sd * (w / 2 - 0.3), 0, 0.3, Y(s0) - gp + 0.85, 0.3);
    }
  }
  return Y(L / 2);
}

export interface TowerOpts { w?: number; leg?: MKey; deck?: MKey; roof?: MKey; rail?: MKey; flights?: number; roofH?: number }

/**
 * A watch tower at p turned by yaw: four braced legs splaying slightly, landings with zigzag stair flights, a railed
 * deck at h and a hipped roof over it. Returns the deck level.
 */
export function watchTower(M: Modern, p: V2, yaw: number, h: number, o: TowerOpts = {}): number {
  const w = o.w ?? 4.5, leg = o.leg ?? 'bronze', deck = o.deck ?? 'bronze', roof = o.roof ?? 'roofGreen', rail = o.rail ?? leg;
  const g = M.g(p[0], p[1]), top = g + h;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const W = (u: number, v: number): V2 => [p[0] + u * c - v * s, p[1] + u * s + v * c];
  const half = (y: number) => (w / 2) * (1.18 - 0.18 * ((y - g) / h));
  const corner = (k: number, y: number): V3 => { const hw = half(y), q = W((k === 0 || k === 3 ? -1 : 1) * hw, (k < 2 ? -1 : 1) * hw); return [q[0], y, q[1]]; };
  for (let k = 0; k < 4; k++) M.G.beam(leg, corner(k, g - 0.6), corner(k, top + 0.1), 0.32, 0.32);
  const levels = Math.max(2, o.flights ?? Math.round(h / 3.6));
  for (let l = 1; l <= levels; l++) {
    const y0 = g + (h * (l - 1)) / levels, y1 = g + (h * l) / levels;
    // X braces on the four faces of this storey
    for (let k = 0; k < 4; k++) {
      const a0 = corner(k, y0 + 0.2), b1 = corner((k + 1) % 4, y1 - 0.2), b0 = corner((k + 1) % 4, y0 + 0.2), a1 = corner(k, y1 - 0.2);
      M.G.beam(leg, a0, b1, 0.1, 0.1);
      M.G.beam(leg, b0, a1, 0.1, 0.1);
      M.G.beam(leg, corner(k, y1), corner((k + 1) % 4, y1), 0.18, 0.22);
    }
    // a stair flight inside, alternating direction, landing on a small slab
    const hw = half(y1) * 0.6, dirn = l % 2 ? 1 : -1;
    const A = W(-hw * dirn, -hw * 0.3), B = W(hw * dirn, hw * 0.3);
    M.G.beam(deck, [A[0], y0 + 0.1, A[1]], [B[0], y1 - 0.1, B[1]], 1.0, 0.18);
    if (l < levels) { const q = W(hw * dirn, hw * 0.3); M.G.box(deck, q[0], y1 - 0.05, q[1], 1.6, 0.15, 1.6, -yaw); }
  }
  // the deck: a slab overhanging the legs, a railing round it, posts and a hipped roof
  const dh = half(top) + 0.7;
  M.G.box(deck, p[0], top - 0.1, p[1], dh * 2, 0.25, dh * 2, -yaw);
  const cs: V2[] = [W(-dh, -dh), W(dh, -dh), W(dh, dh), W(-dh, dh)];
  for (let k = 0; k < 4; k++) {
    const a = cs[k], b = cs[(k + 1) % 4];
    M.G.beam(rail, [a[0], top + 1.05, a[1]], [b[0], top + 1.05, b[1]], 0.1, 0.1);
    M.G.beam(rail, [a[0], top + 0.55, a[1]], [b[0], top + 0.55, b[1]], 0.06, 0.06);
    M.G.post(rail, a[0], a[1], top, top + 2.5, 0.12, 0.12, 4);
  }
  const rh = o.roofH ?? 1.6, ro = dh + 0.6;
  const roofG = new THREE.ConeGeometry(ro * Math.SQRT2, rh, 4, 1).rotateY(Math.PI / 4 - yaw).translate(p[0], top + 2.5 + rh / 2, p[1]);
  M.G.add(roof, flatGeo(roofG));
  return top;
}

/** A round or polygonal hut or kiosk: a low wall (or posts when open) and a conical roof with a finial. */
export function hut(M: Modern, p: V2, r: number, h: number, o: { wall?: MKey; roof?: MKey; open?: boolean; sides?: number; y?: number; finial?: MKey; rise?: number; plinth?: MKey } = {}) {
  const sides = o.sides ?? 8, y = o.y ?? M.g(p[0], p[1]), wall = o.wall ?? 'offwhite', roof = o.roof ?? 'roofRed';
  M.G.post(o.plinth ?? 'stone', p[0], p[1], y - 0.6, y + 0.3, r + 0.4, r + 0.5, sides);
  if (o.open) {
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      M.G.post(wall, p[0] + Math.cos(a) * (r - 0.2), p[1] + Math.sin(a) * (r - 0.2), y + 0.3, y + h, 0.12, 0.12, 5);
    }
    M.G.post(wall, p[0], p[1], y + h - 0.35, y + h, r, r, sides, true);
  } else M.G.post(wall, p[0], p[1], y + 0.3, y + h, r, r, sides);
  const rise = o.rise ?? r * 0.75;
  M.G.post(roof, p[0], p[1], y + h, y + h + rise, r + 0.8, 0.05, sides);
  M.G.post(o.finial ?? 'gold', p[0], p[1], y + h + rise - 0.1, y + h + rise + 0.5, 0.08, 0.02, 4);
}

/** A tunnel of n hoops along a polyline (w wide, h tall), clad with bands of creeper (green) between them. */
export function archTunnel(M: Modern, line: V2[], w: number, h: number, n: number, o: { hoop?: MKey; leaf?: MKey; cover?: number; seg?: number } = {}) {
  const L = lineLength(line), hoop = o.hoop ?? 'darkSteel', leaf = o.leaf ?? 'green', seg = o.seg ?? 7, cover = o.cover ?? 0.55;
  const arcPt = (p: V2, nrm: V2, y: number, k: number): V3 => {
    const a = Math.PI * (k / seg);
    return [p[0] + nrm[0] * Math.cos(a) * (w / 2), y + Math.min(h - w / 2, h * 0.45) + Math.sin(a) * (w / 2) * ((h - Math.min(h - w / 2, h * 0.45)) / (w / 2)), p[1] + nrm[1] * Math.cos(a) * (w / 2)];
  };
  const base = (p: V2, nrm: V2, y: number, k: number): V3 => (k === 0 || k === seg ? [p[0] + nrm[0] * (k === 0 ? 1 : -1) * (w / 2), y - 0.3, p[1] + nrm[1] * (k === 0 ? 1 : -1) * (w / 2)] : arcPt(p, nrm, y, k));
  const st = Array.from({ length: n }, (_, i) => pointAlong(line, (L * (i + 0.5)) / n));
  for (let i = 0; i < st.length; i++) {
    const { p, t } = st[i], nrm: V2 = [-t[1], t[0]], y = M.g(p[0], p[1]);
    // the hoop: two legs and the arch
    const pts: V3[] = [base(p, nrm, y, 0), ...Array.from({ length: seg + 1 }, (_, k) => arcPt(p, nrm, y, k)), base(p, nrm, y, seg)];
    for (let k = 0; k + 1 < pts.length; k++) M.G.beam(hoop, pts[k], pts[k + 1], 0.12, 0.12);
    // creeper cover from this hoop half way to the next
    if (i + 1 < st.length) {
      const q = st[i + 1].p, yq = M.g(q[0], q[1]);
      for (let k = 0; k < seg; k++) {
        const a0 = arcPt(p, nrm, y, k), a1 = arcPt(p, nrm, y, k + 1);
        const b0 = arcPt(q, nrm, yq, k), b1 = arcPt(q, nrm, yq, k + 1);
        const f = cover;
        const m0: V3 = [a0[0] + (b0[0] - a0[0]) * f, a0[1] + (b0[1] - a0[1]) * f, a0[2] + (b0[2] - a0[2]) * f];
        const m1: V3 = [a1[0] + (b1[0] - a1[0]) * f, a1[1] + (b1[1] - a1[1]) * f, a1[2] + (b1[2] - a1[2]) * f];
        const mid: V3 = [(a0[0] + a1[0]) / 2 - p[0], 0, (a0[2] + a1[2]) / 2 - p[1]];
        M.G.quad(leaf, a0, a1, m1, m0, [mid[0], (a0[1] + a1[1]) / 2 - y - h * 0.3, mid[2]], true);
      }
    }
  }
}

/** A timber pergola from a to b over a walk w wide and h tall: posts both sides, beams across and rafters along. */
export function pergola(M: Modern, a: V2, b: V2, w: number, h: number, o: { post?: MKey; beam?: MKey; step?: number; leaf?: MKey | null } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 1) return;
  const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: V2 = [-t[1], t[0]];
  const post = o.post ?? 'offwhite', beam = o.beam ?? 'bronze', step = o.step ?? 3;
  const k = Math.max(1, Math.round(L / step));
  for (let i = 0; i <= k; i++) {
    const p: V2 = [a[0] + t[0] * (L * i) / k, a[1] + t[1] * (L * i) / k], y = M.g(p[0], p[1]);
    for (const s of [1, -1]) M.G.box(post, p[0] + n[0] * s * w / 2, y + h / 2 - 0.2, p[1] + n[1] * s * w / 2, 0.3, h + 0.4, 0.3, -Math.atan2(t[1], t[0]));
    M.G.beam(beam, [p[0] + n[0] * (w / 2 + 0.5), y + h + 0.1, p[1] + n[1] * (w / 2 + 0.5)], [p[0] - n[0] * (w / 2 + 0.5), y + h + 0.1, p[1] - n[1] * (w / 2 + 0.5)], 0.14, 0.25);
  }
  const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
  for (const s of [-1, -0.33, 0.33, 1]) {
    const pa: V2 = [a[0] + n[0] * s * w / 2, a[1] + n[1] * s * w / 2], pb: V2 = [b[0] + n[0] * s * w / 2, b[1] + n[1] * s * w / 2];
    M.G.beam(beam, [pa[0], ya + h + 0.32, pa[1]], [pb[0], yb + h + 0.32, pb[1]], 0.12, 0.14);
  }
  if (o.leaf !== null) M.G.beam(o.leaf ?? 'green', [a[0], ya + h + 0.48, a[1]], [b[0], yb + h + 0.48, b[1]], w * 0.8, 0.18);
}

// ================================================================================================== planting

/** Low shrub clumps (reeds, mangroves, flowering shrubs) at points on the ground: instanced lumps in a few colours. */
export function shrubs(M: Modern, pts: V2[], rand: () => number, o: { r0?: number; r1?: number; h?: number; mats?: MKey[] } = {}): number {
  const mats = o.mats ?? ['green', 'roofGreen'], r0 = o.r0 ?? 0.8, r1 = o.r1 ?? 1.6, hk = o.h ?? 0.8;
  // a low eight-faced lump (cheap enough for hundreds along a creek's margins)
  const keys = mats.map((m) => M.custom('leisure:shrub', m, () => flatGeo(new THREE.OctahedronGeometry(1, 0).scale(1, 0.8, 1).rotateY(0.4).translate(0, 0.45, 0))));
  for (const [x, z] of pts) {
    const r = r0 + (r1 - r0) * rand();
    M.put(keys[Math.floor(rand() * keys.length)], x, M.g(x, z) - 0.2, z, rand() * 6.3, r, r * hk, r * (0.8 + rand() * 0.4));
  }
  return pts.length;
}

/** A see-through white mist (fog gardens): puffs as faceted blobs in their own faint material, out of the far version. */
export class Mist {
  private pos: number[] = [];
  puff(x: number, y: number, z: number, r: number, hk = 0.5) {
    const g = new THREE.IcosahedronGeometry(r, 0).scale(1, hk, 1).translate(x, y, z).toNonIndexed();
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i++) this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
    g.dispose();
  }
  build(group: THREE.Group) {
    if (!this.pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, depthWrite: false });
    m.name = 'leisure:mist';
    const mesh = new THREE.Mesh(g, m);
    mesh.name = 'mist';
    mesh.userData.keepUV = true;
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.renderOrder = 2;
    group.add(mesh);
  }
}

// ================================================================================================== rings

/** The edge of a ring whose outward normal best faces the direction d. */
export function edgeFacing(ring: V2[], d: V2, minLen = 3) {
  let best = null as ReturnType<typeof ringEdges>[number] | null, bd = -Infinity;
  for (const e of ringEdges(ring, minLen)) { const s = e.n[0] * d[0] + e.n[1] * d[1]; if (s > bd) { bd = s; best = e; } }
  return best;
}

/** A ring offset round a centre (a scaled copy, for planting bands inside an outline). */
export function scaleAbout(ring: V2[], k: number, c = centreOf(ring)): V2[] {
  return ring.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k] as V2);
}

export type { Kit, MKey, V2, V3 };
