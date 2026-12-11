// Shared helpers for South Indian (Dravidian) temples: gopurams, vimanas, mandapams, temple ranges on mapped
// footprints, prakaram (compound) walls with kavi stripes, flagstaffs, balipithas, Nandis and stepped temple
// tanks with their central mandapam. Never loaded as a landmark (files starting with "_" are helpers).
//
// ------------------------------------------------------------------------------------------------ API
//   const T = new Temple(kit, seed)   collects every part of one landmark; T.build(group) at the end makes one
//                                     flat-shaded mesh per palette material plus one InstancedMesh per repeated
//                                     part (figures, kalasams, kutas, shalas, pillars), coloured per instance
//                                     from the kit palette (one draw call per part kind). T.triangles() and
//                                     T.report() help with the budget. T.glow(k) floodlights what is added
//                                     next: built with kit.lit(colour, k), the same colour by day and glowing
//                                     softly in its own colour at night, bucketed apart from the plain parts.
//   compass(kit, lm, ring?)           face angles of east / west / north / south in the model frame. With a ring
//                                     they are snapped to the dominant wall direction of that ring, so gateways
//                                     line up with the mapped compound while still facing the right way.
//
//   gopuram(T, o)      tiered gateway tower. A moulded plinth (adhishthana), two pilastered stone storeys with the
//                      tall passage and door frames, then `tiers` tapering brick-and-stucco storeys (tala): each has
//                      a kapota cornice with a coloured lip, a hara parapet (kutas at the corners, shalas at the
//                      middle of each face, small panjaras between), a projecting central bay with a window on the
//                      passage axis, corner piers and rows of figures. On top sits the barrel-vaulted shala
//                      crown with horned gable ends, arched niches on both long faces (or the Vaishnava namam)
//                      and a row of kalasams. The silhouette is a straight-sided trapezoid.
//                      o: x, z, face, y0, width (along the front), depth (through the passage), height (to the
//                      kalasam tips), tiers, baseHeight, finish ('painted' many colours as in Chennai, 'pastel',
//                      'whitewash', 'granite' bare granite and grey stucco, 'stucco' cream wash with grey-white
//                      sculpture and dark kalasams, 'kanchi' weathered grey with cream patches), kalasams (5, 7, 9,
//                      11...), detail (0 none to 3 dense figures), topWidth / topDepth (top storey as a fraction of
//                      the base), namam, wings (extra stone base each side that carries no tower), baseHara,
//                      doorWidth, doorHeight, lights (bulb strings on the edges and door lamps at night),
//                      floodlit (night glow of the tower in its own colours, default FLOODLIT = 0.45, the stone
//                      base at 0.6 of it, 0 = off; floodlight fixtures stand on the ground before both faces).
//   vimana(T, o)       tower over a sanctum: optional sanctum walls with niches and a door, `tiers` stepped square
//                      storeys with a hara, a griva (neck) with vahanas at its corners (nandi, lion, garuda), the
//                      sikhara ('round', 'octagonal', 'square' or 'shala' for oblong sanctums) and the kalasam(s).
//                      finish 'gilded' covers the superstructure in gold. base = height it starts from (a roof).
//                      Floodlit at night like the gopuram (floodlit option, sanctum walls dimmer). dome scales a
//                      round / octagonal / square sikhara and its griva (default 1), giving the height to the storeys.
//   shalaRoof(T, M, o) the wagon-vault crown on its own (used by gopurams, shala vimanas, pavilions).
//   mandapam(T, o)     rectangular pillared hall with a flat granite roof, kapota eave and parapet; open (pillars
//                      only) or closed (walls, pillared front row).
//   hall(T, ring, o)   any mapped footprint as a temple range: plinth, walls, cornice, a flat terrace (roof
//                      finish: 'concrete', 'terracotta' for red-oxide or clay-tile terraces...) and a parapet
//                      ('kavi' red-and-white stripes, 'painted', 'plain', 'none'), a pillared verandah on chosen
//                      edges; hip: true gives a pitched tile roof instead (four-sided footprints).
//   prakaram(T, ring, o)  compound wall with red-and-white vertical kavi stripes (kavi: false for a plain wall);
//                      gaps where skip(p) is true.
//   dhvajastambha(T, o), balipitha(T, o), nandi(T, o)
//   tank(T, o)         temple tank on a mapped water ring. The water stays the tiles' flat water; a broad stepped
//                      bank (o.width, from the water's edge to the parapet) fills the inner margin of the ring,
//                      many shallow steps rising to a walkway and a striped parapet about 1.2 to 2 m above the
//                      street, with painted flights of steps and lamp posts.
//   neerazhi(T, o)     the central tank mandapam: platform, striped stepped plinth (bands sets its two colours),
//                      pillars, granite roof and a small painted tower (optionally a closed core that hides anything
//                      inside it).
//
//   Ring helpers: ccw, centroid, offsetRing, insideRing, clipHalf, orientedRect, covered (the record's mapped
//   buildings that the tiles drop for a site, so the model must stand in for them).
//
// FRAMES: each element is built in its own frame (width along x, the front looking towards +z) and placed with
// (x, z, face, y0): face is the direction its front looks, radians about +y (0 = model +z, PI/2 = model +x,
// the same convention as faceAngle() in _towers.ts); y0 is the ground under it relative to the landmark origin
// (feature.y - lm.ground). Plinths and walls start 1.5 m below y0 so nothing floats where the terrain dips.
//
// EXAMPLE
//   const T = new Temple(kit, 1906);
//   const C = compass(kit, lm, kit.ringLocal(lm));
//   gopuram(T, { x: -5, z: 39, face: C.east, width: 17.8, depth: 11.4, height: 37, tiers: 7, kalasams: 9 });
//   vimana(T, { x: -3, z: 2, face: C.west, width: 7.5, height: 15, base: 5.7, sikhara: 'round', corners: 'nandi' });
//   dhvajastambha(T, { x: -1, z: -34, face: C.east, height: 12 });
//   tank(T, { ring: water.ring!, y0: water.y! - lm.ground, rise: 1.7 });
//   T.build(group);
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LocalFeature, MatName } from '../kit';
import { Soup, type V3 } from './_stadium';
import { area, outward, rng } from './_towers';

export type V2 = [number, number];
export type Finish = 'painted' | 'pastel' | 'whitewash' | 'granite' | 'gilded' | 'stucco' | 'kanchi';

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ------------------------------------------------------------------------------------------- frames

/** Placement matrix: the element's own frame (width along x, front looking to +z) into the model frame. */
export function place(x: number, z: number, face = 0, y = 0): THREE.Matrix4 {
  return new THREE.Matrix4().makeRotationY(face).setPosition(x, y, z);
}
/** A child frame of M: offset (x, y, z) in M, turned by `turn` about +y. */
export function sub(M: THREE.Matrix4, x: number, y: number, z: number, turn = 0): THREE.Matrix4 {
  return M.clone().multiply(new THREE.Matrix4().makeRotationY(turn).setPosition(x, y, z));
}
/** Unit ground vector (x, z) of a face angle. */
export const dirOf = (a: number): V2 => [Math.sin(a), Math.cos(a)];
/** Face angle of a ground vector. */
export const angleOf = (v: V2) => Math.atan2(v[0], v[1]);

/** Dominant wall direction of a ring, modulo 90 degrees (radians, as a face angle). */
function dominant(ring: V2[]): number {
  let c = 0, s = 0;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    const a = angleOf([q[0] - p[0], q[1] - p[1]]), l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    c += l * Math.cos(4 * a); s += l * Math.sin(4 * a);
  }
  return Math.atan2(s, c) / 4;
}

export interface Compass { east: number; west: number; north: number; south: number; trueEast: number; trueNorth: number }
/**
 * Face angles of the real compass directions in the model frame. With a ring, each is snapped to the nearest
 * direction of the ring's dominant walls (temples follow their compound, which is rarely exactly true east).
 */
export function compass(kit: Kit, lm: Landmark, ring?: V2[]): Compass {
  const o = kit.toLocal(lm, lm.x, lm.z), e = kit.toLocal(lm, lm.x + 1, lm.z), n = kit.toLocal(lm, lm.x, lm.z - 1);
  const trueEast = angleOf([e[0] - o[0], e[1] - o[1]]), trueNorth = angleOf([n[0] - o[0], n[1] - o[1]]);
  let east = trueEast, north = trueNorth;
  if (ring && ring.length >= 3) {
    const d = dominant(ring);
    const snap = (a: number) => {
      const k = Math.round((a - d) / (Math.PI / 2));
      return d + k * (Math.PI / 2);
    };
    east = snap(trueEast); north = snap(trueNorth);
  }
  return { east, west: east + Math.PI, north, south: north + Math.PI, trueEast, trueNorth };
}

// --------------------------------------------------------------------------------------------- rings

/** The ring without a repeated closing point, turned counter-clockwise (positive area, see _towers.area). */
export function ccw(ring: V2[]): V2[] {
  const r = ring.slice();
  if (r.length > 2 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) < 1e-6) r.pop();
  const out: V2[] = [];
  for (const p of r) if (!out.length || Math.hypot(p[0] - out[out.length - 1][0], p[1] - out[out.length - 1][1]) > 0.05) out.push(p);
  if (out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 0.05) out.pop();
  return area(out) < 0 ? out.reverse() : out;
}
/** Area-weighted centroid of a ring. */
export function centroid(ring: V2[]): V2 {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % ring.length];
    const k = x0 * z1 - x1 * z0;
    a += k; cx += (x0 + x1) * k; cz += (z0 + z1) * k;
  }
  if (Math.abs(a) < 1e-9) {
    const n = ring.length || 1;
    return [ring.reduce((s, p) => s + p[0], 0) / n, ring.reduce((s, p) => s + p[1], 0) / n];
  }
  return [cx / (3 * a), cz / (3 * a)];
}
/** Mitred offset of a ring (positive grows a counter-clockwise ring); mitres are capped at 3x. */
export function offsetRing(ringIn: V2[], d: number): V2[] {
  const ring = ccw(ringIn), n = ring.length;
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = ring[(i - 1 + n) % n], p1 = ring[i], p2 = ring[(i + 1) % n];
    const na = outward(p0, p1, 1), nb = outward(p1, p2, 1);
    let k = 1 / Math.max(0.12, 1 + na[0] * nb[0] + na[1] * nb[1]);
    const mx = (na[0] + nb[0]) * k, mz = (na[1] + nb[1]) * k;
    const ml = Math.hypot(mx, mz);
    k = ml > 3 ? 3 / ml : 1;
    out.push([p1[0] + mx * k * d, p1[1] + mz * k * d]);
  }
  return out;
}
/** Point in polygon (even-odd). */
export function insideRing(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/** Keep the part of a ring where nx * x + nz * z <= c (Sutherland-Hodgman). */
export function clipHalf(ring: V2[], nx: number, nz: number, c: number): V2[] {
  const out: V2[] = [];
  const f = (p: V2) => nx * p[0] + nz * p[1] - c;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const fa = f(a), fb = f(b);
    if (fa <= 0) out.push(a);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out.length >= 3 ? out : [];
}
/** Minimum-area rectangle around a ring: centre, length along u (long side), width along v, unit u. */
export interface ORect { cx: number; cz: number; len: number; wid: number; u: V2; v: V2 }
export function orientedRect(ring: V2[]): ORect {
  let best: ORect | null = null, bestA = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 1e-6) continue;
    const u: V2 = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], v: V2 = [-u[1], u[0]];
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const r of ring) {
      const a = r[0] * u[0] + r[1] * u[1], b = r[0] * v[0] + r[1] * v[1];
      a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b);
    }
    const A = (a1 - a0) * (b1 - b0);
    if (A < bestA) {
      bestA = A;
      const ca = (a0 + a1) / 2, cb = (b0 + b1) / 2;
      const r: ORect = { cx: u[0] * ca + v[0] * cb, cz: u[1] * ca + v[1] * cb, len: a1 - a0, wid: b1 - b0, u, v };
      if (r.wid > r.len) { r.len = b1 - b0; r.wid = a1 - a0; r.u = v; r.v = [-v[1], v[0]]; }
      best = r;
    }
  }
  return best ?? { cx: 0, cz: 0, len: 1, wid: 1, u: [1, 0], v: [0, 1] };
}
/**
 * The record's mapped buildings and satellite footprints that the city tiles drop for this site: those whose
 * centroid lies inside the site ring grown by `buffer` metres (the tile builder's "inside" rule).
 */
export function covered(kit: Kit, lm: Landmark, buffer = 4): LocalFeature[] {
  const ring = kit.ringLocal(lm);
  if (ring.length < 3) return [];
  const grown = offsetRing(ring, buffer);
  return kit.features(lm, (f) => f.bh !== undefined && !!f.r).filter((f) => f.ring && f.ring.length >= 3 && insideRing(centroid(f.ring), grown));
}

// ------------------------------------------------------------------------------------------ geometry

type QuadFn = (a: V3, b: V3, c: V3, d: V3, n: V3) => void;

/** Tapered box: bottom w0 x d0 at y0, top w1 x d1 at y1 centred on (cx, cz) (top shifted by tx, tz). */
function frustumQ(q: QuadFn, cx: number, cz: number, y0: number, y1: number, w0: number, d0: number, w1: number, d1: number,
  top = true, bottom = false, tx = 0, tz = 0) {
  const b: V3[] = [[cx - w0 / 2, y0, cz - d0 / 2], [cx + w0 / 2, y0, cz - d0 / 2], [cx + w0 / 2, y0, cz + d0 / 2], [cx - w0 / 2, y0, cz + d0 / 2]];
  const X = cx + tx, Z = cz + tz;
  const t: V3[] = [[X - w1 / 2, y1, Z - d1 / 2], [X + w1 / 2, y1, Z - d1 / 2], [X + w1 / 2, y1, Z + d1 / 2], [X - w1 / 2, y1, Z + d1 / 2]];
  const ns: V3[] = [[0, 0, -1], [1, 0, 0], [0, 0, 1], [-1, 0, 0]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(b[i], b[j], t[j], t[i], ns[i]); }
  if (top && (w1 > 1e-4 || d1 > 1e-4)) q(t[0], t[1], t[2], t[3], [0, 1, 0]);
  if (bottom) q(b[0], b[1], b[2], b[3], [0, -1, 0]);
}

/** Small geometry builder for the unit parts that get instanced. */
class GB {
  private p: number[] = [];
  tri(a: V3, b: V3, c: V3, n: V3) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    if (Math.hypot(cx, cy, cz) < 1e-9) return;
    if (cx * n[0] + cy * n[1] + cz * n[2] < 0) this.p.push(...a, ...c, ...b); else this.p.push(...a, ...b, ...c);
  }
  quad(a: V3, b: V3, c: V3, d: V3, n: V3) { this.tri(a, b, c, n); this.tri(a, c, d, n); }
  frustum(cx: number, cz: number, y0: number, y1: number, w0: number, d0: number, w1: number, d1: number, top = true, bottom = false) {
    frustumQ((a, b, c, d, n) => this.quad(a, b, c, d, n), cx, cz, y0, y1, w0, d0, w1, d1, top, bottom);
  }
  geo(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
}

/** Flat-shaded lathe from (radius, height) pairs. */
export function lathe(prof: [number, number][], seg: number, phase = Math.PI / seg): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y)), seg, phase);
  const n = g.toNonIndexed();
  g.dispose();
  n.deleteAttribute('normal');
  n.deleteAttribute('uv');
  n.computeVertexNormals();
  return n;
}

/** Unit parts (instanced). Each stands on y = 0 and faces +z. */
const PARTS: Record<string, () => THREE.BufferGeometry> = {
  /** a standing sculpted figure, 1 m tall: tapered body and a crowned head (18 triangles) */
  figure: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.72, 0.52, 0.32, 0.4, 0.25, false);
    g.frustum(0, 0.01, 0.7, 1.0, 0.3, 0.24, 0.13, 0.12, true);
    return g.geo();
  },
  /** square kuta pavilion of the hara: 1 m wide, cube body with a pyramidal cap (12 triangles) */
  kuta: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.62, 1, 1, 1, 1, false);
    g.frustum(0, 0, 0.62, 1.12, 1.18, 1.18, 0, 0, false);
    return g.geo();
  },
  /** oblong shala pavilion with a barrel roof, 1 m long along x (20 triangles) */
  shala: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.5, 1, 0.5, 1, 0.5, false);
    const P: [number, number][] = [[-0.31, 0.5], [-0.17, 0.74], [0.17, 0.74], [0.31, 0.5]];
    for (let k = 0; k < 3; k++) {
      const [z0, y0] = P[k], [z1, y1] = P[k + 1];
      g.quad([-0.56, y0, z0], [0.56, y0, z0], [0.56, y1, z1], [-0.56, y1, z1], [0, (y0 + y1) / 2 - 0.5, (z0 + z1) / 2]);
    }
    for (const sx of [-0.56, 0.56]) for (let k = 0; k < 3; k++) g.tri([sx, 0.5, 0], [sx, P[k][1], P[k][0]], [sx, P[k + 1][1], P[k + 1][0]], [Math.sign(sx), 0, 0]);
    return g.geo();
  },
  /** square pillar with a flared bracket capital, 1 m tall, 1 m shaft (16 triangles) */
  pillar: () => {
    const g = new GB();
    g.frustum(0, 0, 0, 0.84, 1, 1, 1, 1, false);
    g.frustum(0, 0, 0.84, 1.0, 1, 1, 1.75, 1.75, false);
    return g.geo();
  },
  /** kalasam finial, 1 m tall, 0.26 m radius */
  kalasam: () => lathe([[0.001, 0], [0.17, 0], [0.26, 0.28], [0.08, 0.54], [0.16, 0.62], [0.001, 1]], 6),
};

// ------------------------------------------------------------------------------------------- palette

const PAINT: MatName[] = ['paintPink', 'paintBlue', 'paintYellow', 'paintGreen', 'paintOrange', 'paintMaroon', 'paintCyan', 'paintViolet'];

interface Scheme {
  stone: MatName; dark: MatName; core: MatName[]; cornice: MatName[]; lip: MatName[]; bay: MatName[]; pier: MatName[];
  kuta: MatName[]; fig: MatName[]; crown: MatName; edge: MatName; gable: MatName; horn: MatName; panel: MatName;
  wall: MatName; kalasam: MatName;
}
/** Colours of each finish. Painted gopurams carry many colours; Kanchi ones bare granite and grey stucco. */
export function scheme(f: Finish = 'painted'): Scheme {
  switch (f) {
    case 'pastel':
      return {
        stone: 'granite', dark: 'darkGranite', core: ['paintCyan', 'lime', 'paintCyan', 'paintBlue'], cornice: ['paintPink', 'lime', 'paintPink'],
        lip: ['paintCyan', 'paintGreen'], bay: ['lime', 'paintYellow', 'lime'], pier: ['lime', 'paintPink', 'paintYellow', 'lime', 'paintCyan', 'paintGreen'],
        kuta: ['paintCyan', 'paintPink', 'lime', 'paintYellow', 'paintGreen', 'paintBlue'],
        fig: ['lime', 'lime', 'paintPink', 'paintPink', 'paintCyan', 'paintBlue', 'paintYellow', 'paintGreen', 'gold', 'paintOrange', 'white'],
        crown: 'paintPink', edge: 'paintGreen', gable: 'paintCyan', horn: 'paintBlue', panel: 'paintMaroon', wall: 'lime', kalasam: 'gold',
      };
    case 'whitewash':
      return {
        stone: 'granite', dark: 'darkGranite', core: ['lime'], cornice: ['offwhite'], lip: ['white'], bay: ['white'], pier: ['offwhite'],
        kuta: ['lime', 'white'], fig: ['white', 'lime', 'offwhite'], crown: 'lime', edge: 'offwhite', gable: 'white', horn: 'lime',
        panel: 'offwhite', wall: 'lime', kalasam: 'gold',
      };
    case 'granite':
      return {
        stone: 'granite', dark: 'darkGranite', core: ['weathered', 'stone'], cornice: ['stone', 'weathered'], lip: ['stone'], bay: ['weathered'],
        pier: ['stone'], kuta: ['weathered', 'stone', 'sandstone'], fig: ['weathered', 'stone', 'sandstone', 'weathered', 'granite'],
        crown: 'weathered', edge: 'stone', gable: 'stone', horn: 'weathered', panel: 'darkGranite', wall: 'granite', kalasam: 'gold',
      };
    case 'stucco':
      // cream-washed stucco with grey-white sculpture (Kancheepuram rajagopurams, e.g. Ekambareswarar), dark kalasams
      return {
        stone: 'darkGranite', dark: 'black', core: ['cream', 'sand', 'cream', 'offwhite'], cornice: ['offwhite', 'stone', 'offwhite'],
        lip: ['white', 'offwhite'], bay: ['cream', 'offwhite', 'sand'], pier: ['cream', 'offwhite', 'sand', 'cream', 'lime'],
        kuta: ['offwhite', 'stone', 'white', 'cream', 'weathered'], fig: ['white', 'offwhite', 'stone', 'lime', 'weathered', 'offwhite'],
        crown: 'offwhite', edge: 'stone', gable: 'white', horn: 'stone', panel: 'weathered', wall: 'lime', kalasam: 'darkSteel',
      };
    case 'kanchi':
      // weathered grey stucco with patches of cream wash (the older Kancheepuram gopurams)
      return {
        stone: 'granite', dark: 'darkGranite', core: ['weathered', 'cream', 'stone', 'cream'], cornice: ['stone', 'weathered'],
        lip: ['offwhite', 'stone'], bay: ['cream', 'weathered'], pier: ['cream', 'weathered', 'stone', 'cream'],
        kuta: ['weathered', 'stone', 'cream', 'granite'], fig: ['weathered', 'stone', 'offwhite', 'granite', 'cream'],
        crown: 'stone', edge: 'weathered', gable: 'offwhite', horn: 'weathered', panel: 'darkGranite', wall: 'granite', kalasam: 'gold',
      };
    case 'gilded':
      return {
        stone: 'granite', dark: 'darkGranite', core: ['gold'], cornice: ['gold'], lip: ['gold'], bay: ['gold'], pier: ['gold'], kuta: ['gold'],
        fig: ['gold'], crown: 'gold', edge: 'gold', gable: 'gold', horn: 'gold', panel: 'gold', wall: 'granite', kalasam: 'gold',
      };
    default:
      return {
        stone: 'granite', dark: 'darkGranite', core: ['paintBlue', 'paintCyan', 'paintBlue', 'paintGreen'],
        cornice: ['paintPink', 'paintPink', 'paintOrange'], lip: ['paintGreen', 'paintYellow', 'paintGreen'], bay: ['paintYellow', 'paintPink', 'paintCyan', 'lime'],
        pier: ['paintYellow', 'paintPink', 'paintGreen', 'paintOrange', 'lime', 'paintCyan'], kuta: ['paintGreen', 'paintBlue', 'paintOrange', 'paintYellow', 'paintPink', 'paintCyan', 'paintViolet'],
        fig: [...PAINT, 'lime', 'gold', 'paintPink', 'paintBlue', 'paintGreen'], crown: 'paintPink', edge: 'paintGreen', gable: 'paintBlue',
        horn: 'paintViolet', panel: 'paintMaroon', wall: 'lime', kalasam: 'gold',
      };
  }
}

// ------------------------------------------------------------------------------------------- builder

interface Batch { geo: THREE.BufferGeometry; m: number[]; c: number[]; k: number }

/** Default night glow of floodlit towers (gopurams, vimanas), as a share of their day colour (see Kit.lit). */
export const FLOODLIT = 0.45;
/** Stone bases and sanctum walls glow at this share of their tower's strength. */
const BASE_GLOW = 0.6;
/** Materials that light themselves (or carry no colour worth lighting): never put in a floodlit bucket. */
const SELF_LIT = new Set<MatName>(['lamp', 'windowLit', 'floodlight', 'clockFace', 'sign', 'aviationRed', 'beam', 'black']);
const roundK = (k: number) => Math.round(k * 100) / 100;

/**
 * The floodlit copy of the instanced parts' white material: like kit.lit('white', k), but its night glow takes each
 * instance's own colour (three.js leaves emissive untouched by instance colours). Its strength follows the kit's
 * lit material, copied just before each draw. One per kit and strength.
 */
const LIT_INST = new WeakMap<Kit, Map<number, THREE.MeshLambertMaterial>>();
function litInstanced(kit: Kit, k: number): THREE.MeshLambertMaterial {
  let byK = LIT_INST.get(kit);
  if (!byK) { byK = new Map(); LIT_INST.set(kit, byK); }
  let m = byK.get(k);
  if (m) return m;
  const src = kit.lit('white', k) as THREE.MeshLambertMaterial;
  m = src.clone();
  m.name = `${src.name}:inst`;
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )\n\ttotalEmissiveRadiance *= vColor.rgb;\n#endif');
  };
  m.customProgramCacheKey = () => 'dravidian-lit-instance';
  byK.set(k, m);
  return m;
}

/** Collects the parts of one temple: a triangle soup per material and instanced repeated parts. */
export class Temple {
  readonly soup = new Soup();
  readonly rand: () => number;
  private batches = new Map<string, Batch>();
  /** floodlit surfaces: one soup per night-glow strength, built with kit.lit() */
  private litSoups = new Map<number, Soup>();
  /** the floodlight strength for everything added now (0 = plain) */
  private k = 0;
  private base: THREE.Color;
  private v = new THREE.Vector3();
  private n3 = new THREE.Matrix3();
  private mI = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private s = new THREE.Vector3();
  private t = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);

  constructor(readonly kit: Kit, seed = 1) {
    this.rand = rng(seed);
    this.base = (kit.mat('white') as THREE.MeshLambertMaterial).color.clone();
  }
  pick<X>(a: readonly X[]): X { return a[Math.floor(this.rand() * a.length) % a.length]; }
  /** random number in [a, b) */
  r(a: number, b: number) { return a + (b - a) * this.rand(); }

  /**
   * Floodlight strength for the surfaces and instanced parts added from now on (0 = plain). They are built with
   * kit.lit(colour, k): the same colour by day, glowing softly in their own colour at night. Self-lit materials
   * (lamps, lit windows, floodlights, beams) are never affected. Returns the previous strength, to restore it.
   */
  glow(k: number): number {
    const prev = this.k;
    this.k = k > 0 ? roundK(k) : 0;
    return prev;
  }
  /** the soup a material goes into under the current floodlight strength */
  private bucket(m: MatName): Soup {
    if (this.k <= 0 || SELF_LIT.has(m)) return this.soup;
    let s = this.litSoups.get(this.k);
    if (!s) { s = new Soup(); this.litSoups.set(this.k, s); }
    return s;
  }

  pt(M: THREE.Matrix4, p: V3): V3 {
    const v = this.v.set(p[0], p[1], p[2]).applyMatrix4(M);
    return [v.x, v.y, v.z];
  }
  dir(M: THREE.Matrix4, n: V3): V3 {
    this.n3.setFromMatrix4(M);
    const v = this.v.set(n[0], n[1], n[2]).applyMatrix3(this.n3);
    return [v.x, v.y, v.z];
  }
  /** Quad a-b-c-d (local to M) turned to face the local normal n. */
  quad(m: MatName, M: THREE.Matrix4, a: V3, b: V3, c: V3, d: V3, n: V3, two = false) {
    const A = this.pt(M, a), B = this.pt(M, b), C = this.pt(M, c), D = this.pt(M, d), N = this.dir(M, n);
    const s = this.bucket(m);
    s.triFacing(m, A, B, C, N, two);
    s.triFacing(m, A, C, D, N, two);
  }
  tri(m: MatName, M: THREE.Matrix4, a: V3, b: V3, c: V3, n: V3) {
    this.bucket(m).triFacing(m, this.pt(M, a), this.pt(M, b), this.pt(M, c), this.dir(M, n));
  }
  /** Axis-aligned box in the frame of M (bottom face only on request). */
  box(m: MatName, M: THREE.Matrix4, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, bottom = false) {
    frustumQ((a, b, c, d, n) => this.quad(m, M, a, b, c, d, n), (x0 + x1) / 2, (z0 + z1) / 2, Math.min(y0, y1), Math.max(y0, y1),
      Math.abs(x1 - x0), Math.abs(z1 - z0), Math.abs(x1 - x0), Math.abs(z1 - z0), true, bottom);
  }
  frustum(m: MatName, M: THREE.Matrix4, cx: number, cz: number, y0: number, y1: number, w0: number, d0: number, w1: number, d1: number,
    top = true, bottom = false) {
    frustumQ((a, b, c, d, n) => this.quad(m, M, a, b, c, d, n), cx, cz, y0, y1, w0, d0, w1, d1, top, bottom);
  }
  /** Tapered square beam from a to b (local to M), w0 wide at a and w1 at b, capped at b. */
  segment(m: MatName, M: THREE.Matrix4, a: V3, b: V3, w0: number, w1 = w0) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (d.length() < 1e-4) return;
    d.normalize();
    const ref = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : this.up;
    const s = new THREE.Vector3().crossVectors(d, ref).normalize(), u = new THREE.Vector3().crossVectors(s, d).normalize();
    const corner = (p: V3, w: number, i: number): V3 => {
      const a2 = (i === 0 || i === 3 ? -1 : 1) * w / 2, b2 = (i < 2 ? -1 : 1) * w / 2;
      return [p[0] + s.x * a2 + u.x * b2, p[1] + s.y * a2 + u.y * b2, p[2] + s.z * a2 + u.z * b2];
    };
    const A = [0, 1, 2, 3].map((i) => corner(a, w0, i)), B = [0, 1, 2, 3].map((i) => corner(b, w1, i));
    const ns: V3[] = [[-u.x, -u.y, -u.z], [s.x, s.y, s.z], [u.x, u.y, u.z], [-s.x, -s.y, -s.z]];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(m, M, A[i], A[j], B[j], B[i], ns[i]); }
    if (w1 > 1e-3) this.quad(m, M, B[0], B[1], B[2], B[3], [d.x, d.y, d.z]);
  }
  /** Add a three.js geometry (in the frame of M) and dispose it. */
  geo(m: MatName, g: THREE.BufferGeometry, M?: THREE.Matrix4) {
    this.bucket(m).add(m, g, M);
    g.dispose();
  }
  /** One instance of a unit part at (x, y, z) in M, turned by `turn`, scaled (sx, sy, sz), in palette colour c. */
  inst(kind: string, M: THREE.Matrix4, x: number, y: number, z: number, turn: number, sx: number, sy: number, sz: number, c: MatName) {
    const k = SELF_LIT.has(c) ? 0 : this.k;
    const key = k > 0 ? `${kind}@${k}` : kind;
    let b = this.batches.get(key);
    if (!b) {
      const make = PARTS[kind];
      if (!make) throw new Error(`no part ${kind}`);
      b = { geo: make(), m: [], c: [], k };
      this.batches.set(key, b);
    }
    this.q.setFromAxisAngle(this.up, turn);
    this.mI.compose(this.t.set(x, y, z), this.q, this.s.set(sx, sy, sz)).premultiply(M);
    for (let i = 0; i < 16; i++) b.m.push(this.mI.elements[i]);
    const col = (this.kit.mat(c) as THREE.MeshLambertMaterial).color ?? this.base;
    b.c.push(col.r / this.base.r, col.g / this.base.g, col.b / this.base.b);
  }
  triangles(): number {
    let n = this.soup.triangles();
    for (const s of this.litSoups.values()) n += s.triangles();
    for (const b of this.batches.values()) n += (b.geo.getAttribute('position').count / 3) * (b.m.length / 16);
    return Math.round(n);
  }
  /** Triangles per part kind and per material (for checking the budget). */
  report(): string {
    const out: string[] = [];
    for (const [k, b] of this.batches) out.push(`${k}:${Math.round((b.geo.getAttribute('position').count / 3) * (b.m.length / 16))}`);
    return out.join(' ');
  }
  /**
   * Flush everything into the group: one mesh per material, one InstancedMesh per part kind. Floodlit surfaces and
   * parts are bucketed apart from the plain ones: one mesh per (material, strength), one InstancedMesh per
   * (kind, strength).
   */
  build(group: THREE.Group) {
    this.soup.build(this.kit, group);
    for (const [k, s] of this.litSoups) {
      const tmp = new THREE.Group();
      s.build(this.kit, tmp);
      for (const o of [...tmp.children]) {
        const mesh = o as THREE.Mesh;
        mesh.material = this.kit.lit(mesh.name as MatName, k);
        mesh.name = `lit:${mesh.name}:${k}`;
        group.add(mesh);
      }
    }
    this.litSoups.clear();
    for (const [key, b] of this.batches) {
      const n = b.m.length / 16;
      if (!n) continue;
      const mat = b.k > 0 ? litInstanced(this.kit, b.k) : this.kit.mat('white');
      const mesh = new THREE.InstancedMesh(b.geo, mat, n);
      (mesh.instanceMatrix.array as Float32Array).set(b.m);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(b.c), 3);
      if (b.k > 0) {
        const src = this.kit.lit('white', b.k) as THREE.MeshLambertMaterial, dst = mat as THREE.MeshLambertMaterial;
        mesh.onBeforeRender = () => { dst.emissiveIntensity = src.emissiveIntensity; };
      }
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.name = `inst:${key}`;
      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
    this.batches.clear();
  }
}

// ------------------------------------------------------------------------------------- small shapes

/** Horseshoe arch (kudu / nasi) outline: w wide, h tall, base on y = 0, drawn in the xy plane. */
export function kuduShape(w: number, h: number, seg = 8): THREE.Shape {
  const a = w / 2, rv = Math.min(a * 1.05, h * 0.62), c = h - rv;
  const sh = new THREE.Shape();
  sh.moveTo(-a * 0.82, 0);
  sh.lineTo(a * 0.82, 0);
  for (let i = 0; i <= seg; i++) {
    const t = -0.32 + ((Math.PI + 0.64) * i) / seg;
    sh.lineTo(a * Math.cos(t), c + rv * Math.sin(t));
  }
  sh.closePath();
  return sh;
}
/** An extruded kudu slab in frame M: arch in the xy plane, thickness t along +z from z = 0. */
function kudu(T: Temple, m: MatName, M: THREE.Matrix4, w: number, h: number, t: number, panel?: MatName) {
  T.geo(m, new THREE.ExtrudeGeometry(kuduShape(w, h, 7), { depth: t, bevelEnabled: false, curveSegments: 1 }), M);
  if (panel) T.geo(panel, new THREE.ShapeGeometry(kuduShape(w * 0.58, h * 0.6, 5), 1), sub(M, 0, h * 0.1, t + 0.02));
}
/** Vaishnava namam (tiruman): white U with a red centre line on a blue panel, w x h, facing +z on z = 0. */
export function namam(T: Temple, M: THREE.Matrix4, w: number, h: number) {
  T.box('paintBlue', M, -w / 2, 0, -0.04, w / 2, h, 0.1);
  const t = w * 0.13;
  T.box('white', M, -w * 0.33, h * 0.22, 0.1, -w * 0.33 + t, h * 0.88, 0.17);
  T.box('white', M, w * 0.33 - t, h * 0.22, 0.1, w * 0.33, h * 0.88, 0.17);
  T.box('white', M, -w * 0.33, h * 0.14, 0.1, w * 0.33, h * 0.14 + t * 0.9, 0.17);
  T.box('templeRed', M, -t * 0.38, h * 0.24, 0.1, t * 0.38, h * 0.84, 0.2);
}

// -------------------------------------------------------------------------------------- shala crown

export interface ShalaOpts {
  /** bottom of the vault, length along x, depth along z, height of the vault */
  y: number; length: number; depth: number; height: number;
  mat: MatName; edge?: MatName; gable?: MatName; horn?: MatName | null; panel?: MatName;
  /** Vaishnava namam in the niches of the long faces */
  namam?: boolean;
  /** arched niches on the long faces (default true) */
  niches?: boolean;
  kalasams?: number; kalH?: number; kalMat?: MatName;
}
/** Barrel-vaulted wagon roof with horned gable ends and a row of kalasams. Returns the kalasam tip height. */
export function shalaRoof(T: Temple, M: THREE.Matrix4, o: ShalaOpts): number {
  const L = o.length, r = o.depth / 2, hv = o.height, y0 = o.y;
  const prof: [number, number][] = [[-r * 0.93, y0]];
  const K = 8;
  for (let k = 0; k <= K; k++) {
    const a = Math.PI - (k / K) * Math.PI, s = Math.sin(a);
    prof.push([r * Math.cos(a) * (1 + 0.14 * s), y0 + hv * (0.18 + 0.82 * Math.pow(s, 0.75))]);
  }
  prof.push([r * 0.93, y0]);
  const yc = y0 + hv * 0.42;
  for (let k = 0; k + 1 < prof.length; k++) {
    const [za, ya] = prof[k], [zb, yb] = prof[k + 1];
    const m = k === 0 || k === prof.length - 2 ? (o.edge ?? o.mat) : o.mat;
    T.quad(m, M, [-L / 2, ya, za], [L / 2, ya, za], [L / 2, yb, zb], [-L / 2, yb, zb], [0, (ya + yb) / 2 - yc, (za + zb) / 2]);
  }
  const tris = THREE.ShapeUtils.triangulateShape(prof.map(([z, y]) => new THREE.Vector2(z, y)), []);
  for (const sx of [-1, 1]) {
    for (const [a, b, c] of tris) {
      T.tri(o.mat, M, [sx * L / 2, prof[a][1], prof[a][0]], [sx * L / 2, prof[b][1], prof[b][0]], [sx * L / 2, prof[c][1], prof[c][0]], [sx, 0, 0]);
    }
  }
  // horned gable ends (nasi) rising above the ridge
  const gw = 2 * r * 1.22, gh = hv * 1.24, gt = clamp(L * 0.06, 0.16, 0.5);
  for (const sx of [-1, 1]) {
    const Mg = M.clone().multiply(new THREE.Matrix4().makeRotationY((sx * Math.PI) / 2).setPosition(sx * (L / 2 - gt / 2), y0 - 0.04, 0));
    kudu(T, o.gable ?? o.mat, Mg, gw, gh, gt, o.panel);
    if (o.horn !== null) {
      const hm = o.horn ?? o.gable ?? o.mat;
      const hs = clamp(gh * 0.34, 0.25, 1.8), hx = sx * (L / 2 + gt * 0.2), hy = y0 + gh * 0.92;
      const p0: V3 = [hx, hy - hs * 0.25, 0], p1: V3 = [hx + sx * hs * 0.3, hy + hs * 0.55, 0], p2: V3 = [hx + sx * hs * 0.8, hy + hs * 0.7, 0];
      T.segment(hm, M, p0, p1, hs * 0.42, hs * 0.3);
      T.segment(hm, M, p1, p2, hs * 0.3, hs * 0.1);
    }
  }
  // arched niches (or the namam) in the middle of both long faces
  if (o.niches !== false) {
    const nw = clamp(L * 0.26, 0.5, 3.2), nh = hv * 0.84;
    for (const zs of [-1, 1]) {
      const Mn = sub(M, 0, y0 + 0.02, zs * r * 0.96, zs > 0 ? 0 : Math.PI);
      kudu(T, o.gable ?? o.mat, Mn, nw, nh, 0.22, o.namam ? undefined : (o.panel ?? 'paintMaroon'));
      if (o.namam) namam(T, sub(Mn, 0, nh * 0.18, 0.24), nw * 0.5, nh * 0.6);
    }
  }
  // ridge and kalasams
  const apex = y0 + hv;
  T.box(o.edge ?? o.mat, M, -L * 0.47, apex - 0.14, -0.2, L * 0.47, apex + 0.08, 0.2);
  const K2 = Math.max(1, Math.round(o.kalasams ?? 5));
  const kh = o.kalH ?? clamp(hv * 0.45, 0.4, 2.2);
  const span = L * 0.82, step = K2 > 1 ? span / (K2 - 1) : span;
  const kr = Math.min(1, (0.6 * step) / (0.52 * kh));
  for (let k = 0; k < K2; k++) {
    const x = K2 > 1 ? -span / 2 + k * step : 0;
    T.inst('kalasam', M, x, apex + 0.06, 0, 0, kh * kr, kh, kh * kr, o.kalMat ?? 'gold');
  }
  return apex + 0.06 + kh;
}

// ----------------------------------------------------------------------------------------- gopuram

export interface GopuramOpts {
  x: number; z: number; face: number; y0?: number;
  /** stone base footprint: width along the front face, depth through the passage (m) */
  width: number; depth: number;
  /** total height to the kalasam tips (m) */
  height: number;
  /** storeys above the stone base */
  tiers: number;
  /** height of the two-storey stone base (default 0.26 x height) */
  baseHeight?: number;
  finish?: Finish;
  /** kalasams on the crown (usually 5, 7, 9 or 11) */
  kalasams?: number;
  /** sculpture: 0 none, 1 sparse, 2 normal, 3 dense */
  detail?: number;
  /** top storey as a fraction of the base width (default 0.42) and depth (default 0.36) */
  topWidth?: number; topDepth?: number;
  /** the Vaishnava namam in the crown's niches */
  namam?: boolean;
  /** extra stone base on each side that carries no tower (m); its cornice gets a parapet of kutas */
  wings?: number;
  /** a parapet of kutas on the stone base cornice (default true when there are wings) */
  baseHara?: boolean;
  doorWidth?: number; doorHeight?: number;
  /** bulb strings on the edges and lamps at the door, lit at night (default true) */
  lights?: boolean;
  /**
   * floodlit at night: the storeys, figures and crown glow softly in their own colours with this strength (share of
   * the day colour, see Kit.lit), the stone base a little dimmer, with floodlight fixtures on the ground before both
   * faces (default FLOODLIT, 0 = off)
   */
  floodlit?: number;
  stone?: MatName;
}
export interface GopuramInfo { top: number; baseTop: number; M: THREE.Matrix4 }

/** A gopuram (see the header). Returns its top and the top of the stone base. */
export function gopuram(T: Temple, o: GopuramOpts): GopuramInfo {
  const y0 = o.y0 ?? 0;
  const M = place(o.x, o.z, o.face, y0);
  const S = scheme(o.finish ?? 'painted');
  const W = o.width, D = o.depth, H = o.height, N = Math.max(1, Math.round(o.tiers));
  const det = clamp(Math.round(o.detail ?? 2), 0, 3);
  const lit = o.lights !== false;
  const B = o.baseHeight ?? clamp(H * 0.28, 4.5, 15);
  // the crown: a wagon vault about a third as tall as it is long, then the kalasams
  const Wt = Math.max(1.6, W * (o.topWidth ?? 0.42)), Dt = Math.max(1.3, D * (o.topDepth ?? 0.36));
  const kalH = clamp(H * 0.05, 0.8, 2.4), hv = clamp(0.34 * Wt, 1.2, 5.5), cb = 0.14 * hv;
  const tTop = H - kalH - 0.06 - hv - cb;
  const wing = o.wings ?? 0;
  const doorW = o.doorWidth ?? clamp(W * 0.2, 2, 5);
  const flood = Math.max(0, o.floodlit ?? FLOODLIT);
  const prevGlow = T.glow(flood * BASE_GLOW);
  stoneBase(T, M, S, {
    W: W + 2 * wing, W2: W, D, B, doorW, doorH: o.doorHeight, stone: o.stone ?? S.stone, lit, hara: o.baseHara ?? wing > 0.5, det,
  });
  T.glow(flood);

  // the tapering storeys: one straight envelope from the stone base to the crown
  const W0 = W * 0.94, D0 = D * 0.9;
  const zone = tTop - B;
  const wAt = (y: number) => lerp(W0, Wt, (y - B) / zone), dAt = (y: number) => lerp(D0, Dt, (y - B) / zone);
  const wts = Array.from({ length: N }, (_, i) => 1 - 0.24 * (N > 1 ? i / (N - 1) : 0));
  const sw = wts.reduce((a, b) => a + b, 0);
  let y = B, floor = B;
  for (let i = 0; i < N; i++) {
    const h = (zone * wts[i]) / sw;
    floor = tala(T, M, S, i, y, y + h, floor, wAt, dAt, det, lit);
    y += h;
  }
  // top storey and the shala crown
  T.frustum(S.core[N % S.core.length], M, 0, 0, tTop - 0.4, tTop + cb, Wt - 0.55, Dt - 0.45, Wt - 0.6, Dt - 0.5, true);
  const top = shalaRoof(T, M, {
    y: tTop + cb, length: Wt * 1.02, depth: Dt * 1.02, height: hv, mat: S.crown, edge: S.edge, gable: S.gable,
    horn: S.horn, panel: S.panel, namam: o.namam, kalasams: o.kalasams ?? (N >= 9 ? 11 : N >= 7 ? 9 : N >= 5 ? 7 : 5), kalH, kalMat: S.kalasam,
  });
  T.glow(prevGlow);
  if (flood > 0) {
    // the floodlight fixtures on the ground before both faces (the tower itself carries the glow, no beam cones)
    for (const zs of [-1, 1]) for (const xs of [-1, 1]) {
      const fx = xs * W * 0.32, fz = zs * (D / 2 + 3.2);
      T.box('floodlight', M, fx - 0.3, 0, fz - 0.25, fx + 0.3, 0.45, fz + 0.25);
    }
  }
  return { top, baseTop: B, M };
}

interface BaseOpts { W: number; W2: number; D: number; B: number; doorW: number; doorH?: number; stone: MatName; lit: boolean; hara: boolean; det: number }

/** Plinth, two pilastered stone storeys and the passage of a gopuram (frame M, front at +z). */
function stoneBase(T: Temple, M: THREE.Matrix4, S: Scheme, o: BaseOpts) {
  const { W, W2, D, B, doorW, stone } = o;
  const dark = S.dark;
  const pT = clamp(B * 0.15, 0.8, 1.8), B1 = B * 0.6;
  const doorH = Math.min(o.doorH ?? B1 - Math.max(0.6, B * 0.1), B1 - 0.4);
  const dw = doorW / 2, fw = clamp(doorW * 0.14, 0.3, 0.6);
  const halves = (m: MatName, ex: number, ya: number, yb: number) => {
    T.box(m, M, -W / 2 - ex, ya, -D / 2 - ex, -dw, yb, D / 2 + ex);
    T.box(m, M, dw, ya, -D / 2 - ex, W / 2 + ex, yb, D / 2 + ex);
  };
  // adhishthana mouldings: base, kumuda, recessed kantha, pattika (the passage cuts through)
  halves(stone, 0.45, -1.5, pT * 0.35);
  halves(stone, 0.3, pT * 0.35, pT * 0.68);
  halves(dark, 0.06, pT * 0.68, pT * 0.84);
  halves(stone, 0.22, pT * 0.84, pT);
  // first storey walls with the passage between them
  halves(stone, 0, pT, B1);
  T.box(stone, M, -dw, doorH, -D / 2, dw, B1, D / 2, true);
  T.box(dark, M, -dw, -1.5, -D / 2 - 0.3, dw, 0.15, D / 2 + 0.3);
  for (const zs of [-1, 1]) {
    const za = zs * D / 2, zb = zs * (D / 2 + 0.16);
    const z0 = Math.min(za, zb), z1 = Math.max(za, zb);
    T.box(dark, M, -dw - fw, 0.15, z0, -dw, doorH + fw, z1);
    T.box(dark, M, dw, 0.15, z0, dw + fw, doorH + fw, z1);
    T.box(dark, M, -dw, doorH, z0, dw, doorH + fw, z1);
  }
  // pilasters and niches on every face
  const pil = (ya: number, yb: number, hw: number, hd: number, door: boolean) => {
    const step = clamp((yb - ya) * 0.5, 1.4, 2.6), pw = 0.42, pp = 0.13;
    const face = (len: number, at: (s: number, out: number) => [number, number], n: V3, skip: (s: number) => boolean, turn: number) => {
      const k = Math.max(2, Math.round(len / step));
      for (let i = 0; i <= k; i++) {
        const s = -len / 2 + (i * len) / k;
        if (!skip(s)) {
          const [x, z] = at(s, pp / 2);
          T.box(stone, sub(M, x, 0, z, turn), -pw / 2, ya, -pp / 2, pw / 2, yb, pp / 2);
        }
        if (i < k && o.det > 0) {
          const sm = s + len / (2 * k);
          if (skip(sm) || (i % 2 === 1 && o.det < 2)) continue;
          const [x, z] = at(sm, 0.02);
          const nw = Math.min(0.9, (len / k) * 0.46), nh = (yb - ya) * 0.5, yc = (ya + yb) / 2;
          T.quad(dark, sub(M, x, 0, z, turn), [-nw / 2, yc - nh / 2, 0], [nw / 2, yc - nh / 2, 0], [nw / 2, yc + nh / 2, 0], [-nw / 2, yc + nh / 2, 0], n);
        }
      }
    };
    const doorSkip = (s: number) => door && Math.abs(s) < dw + fw + 0.35;
    face(2 * hw, (s, out) => [s, hd + out], [0, 0, 1], doorSkip, 0);
    face(2 * hw, (s, out) => [-s, -hd - out], [0, 0, 1], doorSkip, Math.PI);
    face(2 * hd, (s, out) => [hw + out, -s], [0, 0, 1], () => false, Math.PI / 2);
    face(2 * hd, (s, out) => [-hw - out, s], [0, 0, 1], () => false, -Math.PI / 2);
  };
  pil(pT, B1 - 0.05, W / 2, D / 2, true);
  // kapota cornice of the first storey
  T.frustum(stone, M, 0, 0, B1, B1 + 0.45, W + 0.04, D + 0.04, W + 0.9, D + 0.9, false);
  T.box(stone, M, -W / 2 - 0.45, B1 + 0.45, -D / 2 - 0.45, W / 2 + 0.45, B1 + 0.62, D / 2 + 0.45);
  // second stone storey (only under the tower when there are wings)
  const s2 = B1 + 0.62;
  T.box(stone, M, -W2 / 2 + 0.25, s2, -D / 2 + 0.25, W2 / 2 - 0.25, B - 0.48, D / 2 - 0.25);
  pil(s2, B - 0.5, W2 / 2 - 0.25, D / 2 - 0.25, false);
  for (const zs of [-1, 1]) {
    const z = zs * (D / 2 - 0.25 + 0.03), ww = clamp(doorW * 0.5, 0.8, 2.2), wy = s2 + (B - 0.48 - s2) * 0.25, wh = (B - 0.48 - s2) * 0.5;
    T.quad('windowLit', M, [-ww / 2, wy, z], [ww / 2, wy, z], [ww / 2, wy + wh, z], [-ww / 2, wy + wh, z], [0, 0, zs]);
  }
  T.frustum(stone, M, 0, 0, B - 0.48, B - 0.15, W2 - 0.46, D - 0.46, W2 + 0.45, D + 0.45, false);
  T.box(stone, M, -W2 / 2 - 0.23, B - 0.15, -D / 2 - 0.23, W2 / 2 + 0.23, B, D / 2 + 0.23);
  // a parapet of kutas along the first cornice over the wings
  if (o.hara) {
    const ks = clamp(B * 0.13, 0.7, 1.4), y = B1 + 0.62;
    const hw = W / 2 + 0.2, hd = D / 2 + 0.2;
    const runs: [number, number][] = W2 < W - 1 ? [[-hw, -W2 / 2 - 0.3], [W2 / 2 + 0.3, hw]] : [[-hw, hw]];
    for (const [a, b] of runs) {
      const n = Math.max(1, Math.round((b - a) / (ks * 1.5)));
      for (let i = 0; i <= n; i++) {
        const x = a + ((b - a) * i) / n;
        for (const zs of [-1, 1]) {
          const corner = i === 0 || i === n;
          T.inst(corner ? 'kuta' : 'shala', M, x, y, zs * (hd - ks * 0.4), 0, corner ? ks : ks * 1.2, ks * (corner ? 1.1 : 0.9), ks * 0.8, T.pick(S.kuta));
        }
      }
    }
  }
  if (o.lit) {
    for (const zs of [-1, 1]) for (const xs of [-1, 1]) {
      const x = xs * (dw + fw + 0.5), z = zs * (D / 2 + 0.25);
      T.box('lamp', M, x - 0.16, 2.3, z - 0.1, x + 0.16, 2.8, z + 0.1);
    }
    T.box('lamp', M, -0.3, doorH - 0.12, -0.3, 0.3, doorH - 0.02, 0.3, true);
  }
}

/** One storey (tala) of a gopuram. Returns the height of its ledge (where the next storey's figures stand). */
function tala(T: Temple, M: THREE.Matrix4, S: Scheme, i: number, y0: number, y1: number, floor: number,
  wAt: (y: number) => number, dAt: (y: number) => number, det: number, lit: boolean): number {
  const h = y1 - y0;
  const ci = 0.26 + 0.05 * h;
  const yc0 = y0 + 0.6 * h, yc1 = y0 + 0.76 * h, yc2 = yc1 + 0.06 * h;
  const core = S.core[i % S.core.length], corn = S.cornice[i % S.cornice.length];
  const cw = (y: number) => wAt(y) - 2 * ci, cd = (y: number) => dAt(y) - 2 * ci;
  T.frustum(core, M, 0, 0, y0, y1, cw(y0), cd(y0), cw(y1), cd(y1), false);
  // kapota cornice with a coloured lip; its top is the ledge carrying the hara
  const ow = wAt(yc1) + 0.3, od = dAt(yc1) + 0.3;
  T.frustum(corn, M, 0, 0, yc0, yc1, cw(yc0) + 0.04, cd(yc0) + 0.04, ow, od, false);
  T.frustum(T.pick(S.lip), M, 0, 0, yc1, yc2, ow, od, ow - 0.06, od - 0.06, true);
  const wl = ow - 0.06, dl = od - 0.06;
  if (lit) {
    for (const zs of [-1, 1]) {
      const z = zs * (od / 2 + 0.02);
      T.quad('lamp', M, [-ow / 2, yc1 - 0.07, z], [ow / 2, yc1 - 0.07, z], [ow / 2, yc1, z], [-ow / 2, yc1, z], [0, 0, zs]);
    }
    for (const xs of [-1, 1]) {
      const x = xs * (ow / 2 + 0.02);
      T.quad('lamp', M, [x, yc1 - 0.07, -od / 2], [x, yc1 - 0.07, od / 2], [x, yc1, od / 2], [x, yc1, -od / 2], [xs, 0, 0]);
    }
  }
  const fh = clamp(0.66 * (yc0 - floor), 0.55, 3), sp = fh * [0.9, 1.5, 0.85, 0.68][det];
  const ks = clamp(0.24 * h, 0.4, 1.3);
  const bay = T.pick(S.bay);
  // each face in its own frame: the face looks along +z, runs along x
  for (const [turn, main] of [[0, true], [Math.PI, true], [Math.PI / 2, false], [-Math.PI / 2, false]] as [number, boolean][]) {
    const Mf = turn ? sub(M, 0, 0, 0, turn) : M;
    const along = main ? wAt : dAt, thru = main ? dAt : wAt;
    const hw = (y: number) => along(y) / 2 - ci, hd = (y: number) => thru(y) / 2 - ci;
    const bw = main ? clamp(0.2 * along(y0), 1.1, 4.4) : clamp(0.28 * along(y0), 0.8, 3);
    // central bay: a shallow projection, with a window on the passage axis
    const z0 = hd(y0) - 0.3, z1 = hd(yc0) + 0.26;
    T.box(bay, Mf, -bw / 2, y0, z0, bw / 2, yc0, z1);
    if (main) {
      const ww = clamp(bw * 0.36, 0.5, 1.5), wy = y0 + 0.12 * h, wh = (yc0 - y0) * 0.56, z = z1 + 0.02;
      T.quad(lit ? 'windowLit' : 'black', Mf, [-ww / 2, wy, z], [ww / 2, wy, z], [ww / 2, wy + wh, z], [-ww / 2, wy + wh, z], [0, 0, 1]);
    }
    // niche panels in alternating colours between the bay and the corner, a figure in front of each
    const xa = bw / 2 + 0.06, xb = hw(yc0) - 0.04;
    if (xb - xa > 0.3) {
      const np = Math.max(1, Math.round((xb - xa) / Math.max(0.42, sp)));
      for (let k = 0; k < np; k++) {
        const s0 = xa + ((k + 0.1) * (xb - xa)) / np, s1 = xa + ((k + 0.9) * (xb - xa)) / np, m = T.pick(S.pier);
        for (const sg of [-1, 1]) {
          T.quad(m, Mf, [sg * s0, y0, hd(y0) + 0.02], [sg * s1, y0, hd(y0) + 0.02], [sg * s1, yc0, hd(yc0) + 0.02], [sg * s0, yc0, hd(yc0) + 0.02], [0, 0.1, 1]);
          if (det > 0 && (main || det >= 2 || k % 2 === 0)) {
            const f = fh * T.r(0.84, 1.05);
            T.inst('figure', Mf, sg * (s0 + s1) / 2, floor, hd(floor + f * 0.5) + f * 0.1, 0, f * 0.62, f, f * 0.5, T.pick(S.fig));
          }
        }
      }
    }
    if (det > 0) {
      for (const sg of [-1, 1]) T.inst('figure', Mf, sg * (bw / 2 + fh * 0.18), floor, hd(floor + fh * 0.6) + fh * 0.12, 0, fh * 0.7, fh * 1.16, fh * 0.55, T.pick(S.fig));
      if (!main) T.inst('figure', Mf, 0, y0 + 0.04, z1 + fh * 0.1, 0, fh * 0.8, fh * 1.0, fh * 0.5, T.pick(S.fig));
    }
    // hara on the ledge: corner kutas (from the main faces), a shala in the middle, panjaras between
    const hl = (main ? wl : dl) / 2, hdl = (main ? dl : wl) / 2;
    if (main) for (const sg of [-1, 1]) T.inst('kuta', Mf, sg * (hl - ks / 2), yc2, hdl - ks / 2, 0, ks, ks, ks, T.pick(S.kuta));
    const ls = main ? clamp(0.24 * 2 * hl, 1, 4.4) : clamp(0.3 * 2 * hl, 0.8, 3.2);
    T.inst('shala', Mf, 0, yc2, hdl - ks * 0.3, 0, ls, ks * 0.95, ks * 0.9, T.pick(S.kuta));
    const a = ls / 2 + ks * 0.3, b = hl - ks * 1.2;
    if (b - a > ks * 0.7) {
      const n = Math.max(1, Math.floor((b - a) / (ks * 1.45)));
      for (let k = 0; k < n; k++) {
        const s = a + ((k + 0.5) * (b - a)) / n;
        for (const sg of [-1, 1]) T.inst('kuta', Mf, sg * s, yc2, hdl - ks * 0.36, 0, ks * 0.7, ks * 0.78, ks * 0.7, T.pick(S.kuta));
      }
    }
  }
  return yc2;
}

// ------------------------------------------------------------------------------------------ vimana

export interface VimanaOpts {
  x: number; z: number; face: number; y0?: number;
  /** sanctum outer width (across the front) and depth (default square) */
  width: number; depth?: number;
  /** total height to the kalasam tip, above y0 */
  height: number;
  /** draw the sanctum walls (adhishthana, walls with niches and a door, cornice) up to wallTop */
  walls?: boolean; wallTop?: number;
  /** height the superstructure starts from when there are no walls (a roof) */
  base?: number;
  /** stepped storeys of the superstructure (1 to 5) */
  tiers?: number;
  sikhara?: 'round' | 'octagonal' | 'square' | 'shala';
  finish?: Finish;
  /** vahanas at the corners of the griva */
  corners?: 'nandi' | 'lion' | 'garuda' | 'none';
  kalasams?: number;
  detail?: number;
  namam?: boolean;
  /** bulb strings on the storey edges, lit at night (default true) */
  lights?: boolean;
  /** floodlit at night: the tower glows softly in its own colours (default FLOODLIT, 0 = off); sanctum walls dimmer */
  floodlit?: number;
  /** size of a round, octagonal or square sikhara and its griva relative to the default (default 1); the height it
   *  gives up goes to the storeys */
  dome?: number;
}
/** Tower over a sanctum (see the header). Returns the kalasam tip height. */
export function vimana(T: Temple, o: VimanaOpts): number {
  const flood = Math.max(0, o.floodlit ?? FLOODLIT);
  const prevGlow = T.glow(flood * BASE_GLOW);
  const top = vimanaParts(T, o, () => T.glow(flood));
  T.glow(prevGlow);
  return top;
}
function vimanaParts(T: Temple, o: VimanaOpts, tower: () => void): number {
  const y0 = o.y0 ?? 0;
  const M = place(o.x, o.z, o.face, y0);
  const S = scheme(o.finish ?? 'painted');
  const w = o.width, d = o.depth ?? o.width, H = o.height;
  const n = clamp(Math.round(o.tiers ?? 2), 1, 5);
  const sik = o.sikhara ?? 'round';
  const det = o.detail ?? 1;
  let y = o.base ?? 0;
  if (o.walls) {
    const wt = o.wallTop ?? clamp(H * 0.3, 2.4, 6.5);
    T.box(S.stone, M, -w / 2 - 0.35, -1.5, -d / 2 - 0.35, w / 2 + 0.35, 0.55, d / 2 + 0.35);
    T.box(S.dark, M, -w / 2 - 0.1, 0.55, -d / 2 - 0.1, w / 2 + 0.1, 0.75, d / 2 + 0.1);
    T.box(S.stone, M, -w / 2 - 0.25, 0.75, -d / 2 - 0.25, w / 2 + 0.25, 0.95, d / 2 + 0.25);
    T.box(S.wall, M, -w / 2, 0.95, -d / 2, w / 2, wt - 0.35, d / 2);
    const nh = (wt - 1.3) * 0.62, ny = 0.95 + (wt - 1.3) * 0.2;
    for (const [x, z, a, l] of [[0, -d / 2, Math.PI, w], [w / 2, 0, Math.PI / 2, d], [-w / 2, 0, -Math.PI / 2, d]] as [number, number, number, number][]) {
      const Mn = sub(M, x, 0, z, a);
      T.box(S.stone, Mn, -l * 0.17, ny - 0.15, 0, l * 0.17, ny + nh + 0.25, 0.18);
      T.quad(S.dark, Mn, [-l * 0.12, ny, 0.2], [l * 0.12, ny, 0.2], [l * 0.12, ny + nh, 0.2], [-l * 0.12, ny + nh, 0.2], [0, 0, 1]);
    }
    const dwid = Math.min(1.6, w * 0.3), dh = Math.min(2.6, wt - 1.6);
    T.quad('black', M, [-dwid / 2, 0.95, d / 2 + 0.02], [dwid / 2, 0.95, d / 2 + 0.02], [dwid / 2, 0.95 + dh, d / 2 + 0.02], [-dwid / 2, 0.95 + dh, d / 2 + 0.02], [0, 0, 1]);
    T.frustum(S.stone, M, 0, 0, wt - 0.35, wt, w + 0.02, d + 0.02, w + 0.6, d + 0.6, true);
    y = wt;
  }
  tower();
  const kalH = clamp((H - y) * 0.09, 0.45, 1.6);
  const rem = Math.max(2, H - y - kalH);
  const ds = sik === 'shala' ? 1 : clamp(o.dome ?? 1, 0.3, 1.5);
  const sikH = rem * (sik === 'shala' ? 0.38 : 0.34 * ds), gH = rem * (sik === 'shala' ? 0.06 : 0.11 * ds);
  const th = (rem - sikH - gH) / n;
  for (let i = 0; i < n; i++) {
    const f = lerp(0.9, 0.6, n > 1 ? i / (n - 1) : 0.4);
    const tw = w * f, td = d * f, ya = y + i * th, ks = clamp(th * 0.34, 0.35, 1.2);
    const core = S.core[(i + 1) % S.core.length], corn = S.cornice[i % S.cornice.length];
    T.box(core, M, -tw / 2, ya, -td / 2, tw / 2, ya + th * 0.7, td / 2);
    T.frustum(corn, M, 0, 0, ya + th * 0.7, ya + th * 0.86, tw, td, tw + 0.5, td + 0.5, true);
    if (o.lights !== false) T.frustum('lamp', M, 0, 0, ya + th * 0.86 - 0.05, ya + th * 0.86 + 0.01, tw + 0.53, td + 0.53, tw + 0.53, td + 0.53, false);
    const yh = ya + th * 0.86, hw = tw / 2 + 0.2, hd = td / 2 + 0.2;
    for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('kuta', M, xs * (hw - ks / 2), yh, zs * (hd - ks / 2), 0, ks, ks, ks, T.pick(S.kuta));
    for (const zs of [-1, 1]) T.inst('shala', M, 0, yh, zs * (hd - ks * 0.3), 0, clamp(tw * 0.32, 0.6, 3), ks * 0.9, ks * 0.85, T.pick(S.kuta));
    for (const xs of [-1, 1]) T.inst('shala', M, xs * (hw - ks * 0.3), yh, 0, Math.PI / 2, clamp(td * 0.32, 0.6, 3), ks * 0.9, ks * 0.85, T.pick(S.kuta));
    // niche panels and figures on the four faces of the storey
    for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const side = turn === 0 || turn === Math.PI;
      const Mf = sub(M, 0, 0, 0, turn), fw = (side ? tw : td) / 2, fd = (side ? td : tw) / 2;
      const np = Math.max(2, Math.round((2 * fw) / 1.15)), y1 = ya + th * 0.7;
      for (let k = 0; k < np; k++) {
        const s0 = -fw + ((k + 0.12) * 2 * fw) / np, s1 = -fw + ((k + 0.88) * 2 * fw) / np;
        T.quad(T.pick(S.pier), Mf, [s0, ya + 0.05, fd + 0.02], [s1, ya + 0.05, fd + 0.02], [s1, y1, fd + 0.02], [s0, y1, fd + 0.02], [0, 0, 1]);
        if (det > 0 && k > 0 && k < np - 1 && k % 2 === 1) {
          const fh = th * 0.58;
          T.inst('figure', Mf, (s0 + s1) / 2, ya, fd + fh * 0.12, 0, fh * 0.6, fh, fh * 0.5, T.pick(S.fig));
        }
      }
    }
  }
  // griva with the corner vahanas, then the sikhara
  const yg = y + n * th, last = lerp(0.9, 0.6, n > 1 ? 1 : 0.4);

  const gw = Math.min(w, d) * last;
  T.box(S.cornice[0], M, -gw / 2 - 0.1, yg - 0.05, -gw / 2 - 0.1, gw / 2 + 0.1, yg + 0.1, gw / 2 + 0.1);
  let top: number;
  if (sik === 'shala') {
    top = shalaRoof(T, M, {
      y: yg + gH, length: w * last * 0.96, depth: d * last * 0.8, height: sikH, mat: S.crown, edge: S.edge, gable: S.gable, horn: S.horn,
      panel: S.panel, namam: o.namam, kalasams: o.kalasams ?? 3, kalH, kalMat: S.kalasam,
    });
    T.box(S.core[0], M, -w * last * 0.46, yg, -d * last * 0.38, w * last * 0.46, yg + gH, d * last * 0.38);
  } else {
    const sides = sik === 'square' ? 4 : sik === 'octagonal' ? 8 : 12, phase = sik === 'square' ? Math.PI / 4 : Math.PI / sides;
    const rg = gw * 0.34 * ds, rs = gw * 0.46 * ds;
    T.geo(S.core[2 % S.core.length], lathe([[rg, 0], [rg, gH]], sides, phase), sub(M, 0, yg + 0.1, 0));
    const prof: [number, number][] = sik === 'square'
      ? [[rs * 1.25, 0], [rs * 1.32, sikH * 0.12], [rs * 1.18, sikH * 0.42], [rs * 0.8, sikH * 0.72], [rs * 0.3, sikH * 0.94], [0.02, sikH]]
      : [[rs * 0.92, 0], [rs * 1.04, sikH * 0.1], [rs * 1.07, sikH * 0.32], [rs * 0.97, sikH * 0.56], [rs * 0.72, sikH * 0.78], [rs * 0.38, sikH * 0.93], [0.02, sikH]];
    const ys = yg + 0.1 + gH;
    T.geo(S.crown, lathe(prof, sides, phase), sub(M, 0, ys, 0));
    // kudu niches on the four faces of the dome
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2, rr = rs * 1.02;
      kudu(T, S.gable, sub(M, Math.sin(a) * rr, ys + 0.02, Math.cos(a) * rr, a), rs * 0.62, sikH * 0.5, 0.16, S.panel);
    }
    if (o.corners && o.corners !== 'none') {
      const c = gw / 2 - 0.15;
      for (const xs of [-1, 1]) for (const zs of [-1, 1]) {
        const cx = xs * c, cz = zs * c, turn = Math.atan2(-cx, -cz) + Math.PI;
        if (o.corners === 'nandi') nandi(T, { M: sub(M, cx, yg + 0.1, cz, turn), scale: clamp(gw * 0.12, 0.25, 0.7), mat: 'white', plinth: false });
        else T.inst('figure', M, cx, yg + 0.1, cz, turn, gw * 0.12, gw * 0.2, gw * 0.12, o.corners === 'lion' ? 'paintYellow' : 'paintGreen');
      }
    }
    T.inst('kalasam', M, 0, ys + sikH - 0.08, 0, 0, kalH * 0.75, kalH, kalH * 0.75, S.kalasam);
    top = ys + sikH + kalH;
  }
  return top;
}

// ---------------------------------------------------------------------------------------- mandapam

export interface MandapamOpts {
  x: number; z: number; face?: number; y0?: number;
  width: number; depth: number;
  /** top of the roof slab */
  height: number;
  /** pillars only (true) or walls with a pillared front row (false) */
  open?: boolean;
  cols?: number; rows?: number;
  plinth?: number;
  stone?: MatName; wall?: MatName; roof?: MatName;
  parapet?: 'kavi' | 'painted' | 'plain' | 'none';
  /** steps in front (+z) */
  steps?: boolean;
}
/** Rectangular pillared hall. Returns the top of its parapet. */
export function mandapam(T: Temple, o: MandapamOpts): number {
  const y0 = o.y0 ?? 0;
  const M = place(o.x, o.z, o.face ?? 0, y0);
  const w = o.width, d = o.depth, H = o.height, st = o.stone ?? 'granite';
  const pl = o.plinth ?? 0.7;
  T.box(st, M, -w / 2 - 0.3, -1.5, -d / 2 - 0.3, w / 2 + 0.3, pl, d / 2 + 0.3);
  if (o.steps !== false) {
    for (let s = 0; s < 3; s++) T.box(st, M, -1.3, -1.5, d / 2 + 0.3 + s * 0.34, 1.3, pl * (1 - (s + 1) / 4), d / 2 + 0.3 + (s + 1) * 0.34);
  }
  const slab = clamp(H * 0.08, 0.3, 0.5), roofY = H - slab, beam = 0.32;
  const cols = o.cols ?? Math.max(2, Math.round(w / 2.6) + 1), rows = o.rows ?? Math.max(2, Math.round(d / 2.6) + 1);
  const pw = clamp(Math.min(w / cols, d / rows) * 0.2, 0.3, 0.75), ph = roofY - beam - pl;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    if (!o.open && j !== rows - 1) continue;
    const x = -w / 2 + pw + (i * (w - 2 * pw)) / (cols - 1), z = -d / 2 + pw + (j * (d - 2 * pw)) / (rows - 1);
    T.inst('pillar', M, x, pl, z, 0, pw, ph, pw, st);
  }
  if (!o.open) {
    const zb = d / 2 - pw * 2 - 0.6;
    T.box(o.wall ?? 'lime', M, -w / 2 + 0.05, pl, -d / 2 + 0.05, w / 2 - 0.05, roofY - beam, zb);
    T.quad('darkGranite', M, [-w / 2 + 0.3, pl, zb + 0.02], [w / 2 - 0.3, pl, zb + 0.02], [w / 2 - 0.3, roofY - beam, zb + 0.02], [-w / 2 + 0.3, roofY - beam, zb + 0.02], [0, 0, 1]);
  }
  // beams, the kapota eave and the roof slab (its underside shows between the pillars)
  T.box(st, M, -w / 2, roofY - beam, -d / 2, w / 2, roofY, d / 2, true);
  T.frustum(st, M, 0, 0, roofY - 0.28, roofY + 0.04, w + 0.05, d + 0.05, w + 0.8, d + 0.8, false);
  T.box(o.roof ?? st, M, -w / 2 - 0.4, roofY + 0.04, -d / 2 - 0.4, w / 2 + 0.4, H, d / 2 + 0.4);
  const style = o.parapet ?? 'kavi';
  if (style === 'none') return H;
  const ring: V2[] = [[-w / 2 - 0.4, -d / 2 - 0.4], [w / 2 + 0.4, -d / 2 - 0.4], [w / 2 + 0.4, d / 2 + 0.4], [-w / 2 - 0.4, d / 2 + 0.4]];
  const ph2 = clamp(H * 0.12, 0.5, 0.9);
  parapetRing(T, ring.map((p) => T.pt(M, [p[0], 0, p[1]])).map((p) => [p[0], p[2]] as V2), y0 + H, ph2, style);
  return H + ph2;
}

// -------------------------------------------------------------------------------- ranges on footprints

export interface HallOpts {
  /** top of the parapet (the mapped building height), above the model origin */
  height: number;
  /** ground under the footprint (feature.y - lm.ground) */
  y0?: number;
  wall?: MatName; roof?: MatName; trim?: MatName;
  parapet?: 'kavi' | 'painted' | 'plain' | 'none';
  parapetH?: number;
  /** a pitched, hipped tile roof (four-sided footprints only) instead of the flat terrace */
  hip?: boolean;
  /** edges that get a pillared verandah (dark recess behind a row of pillars) */
  verandah?: (a: V2, b: V2, n: V2) => boolean;
  pillar?: MatName;
  /** red-and-white kavi stripes on the walls of edges for which this returns true */
  stripes?: (a: V2, b: V2, n: V2) => boolean;
  /** dark shop shutters on edges for which this returns true */
  shops?: (a: V2, b: V2, n: V2) => boolean;
}
/** A mapped footprint as a temple range (see the header). Returns the roof height. */
export function hall(T: Temple, ringIn: V2[], o: HallOpts): number {
  const ring = ccw(ringIn);
  if (ring.length < 3 || Math.abs(area(ring)) < 1) return 0;
  const y0 = o.y0 ?? 0;
  const top = Math.max(y0 + 2.6, o.height);
  const style = o.parapet ?? 'plain';
  const hip = !!o.hip && ring.length === 4;
  const parH = hip || style === 'none' ? 0 : (o.parapetH ?? clamp((top - y0) * 0.13, 0.45, 0.95));
  const rise = hip ? clamp(Math.sqrt(Math.abs(area(ring))) * 0.075, 0.7, 1.7) : 0;
  const roofY = top - parH - rise;
  const wall = o.wall ?? 'lime';
  const I = new THREE.Matrix4();
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const n = outward(a, b, 1), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const ver = !!o.verandah?.(a, b, n) && len > 4;
    const shop = !!o.shops?.(a, b, n) && len > 3;
    T.soup.quad(ver ? 'darkGranite' : wall, [a[0], y0 - 1.5, a[1]], [b[0], y0 - 1.5, b[1]], [b[0], roofY, b[1]], [a[0], roofY, a[1]], [n[0], 0, n[1]]);
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    if (ver) {
      const k = Math.max(1, Math.round(len / 2.8));
      for (let j = 0; j <= k; j++) {
        const s = 0.4 + ((len - 0.8) * j) / k;
        T.inst('pillar', I, a[0] + t[0] * s + n[0] * 0.32, y0 + 0.4, a[1] + t[1] * s + n[1] * 0.32, angleOf(n), 0.42, roofY - 0.3 - y0 - 0.4, 0.42, o.pillar ?? 'granite');
      }
      for (let j = 0; j < k; j += 2) {
        const s = 0.4 + ((len - 0.8) * (j + 0.5)) / k;
        const p: V3 = [a[0] + t[0] * s + n[0] * 0.03, roofY - 0.62, a[1] + t[1] * s + n[1] * 0.03];
        T.soup.quad('lamp', [p[0] - t[0] * 0.5, p[1], p[2] - t[1] * 0.5], [p[0] + t[0] * 0.5, p[1], p[2] + t[1] * 0.5], [p[0] + t[0] * 0.5, p[1] + 0.14, p[2] + t[1] * 0.5], [p[0] - t[0] * 0.5, p[1] + 0.14, p[2] - t[1] * 0.5], [n[0], 0, n[1]]);
      }
    }
    if (shop) {
      const k = Math.max(1, Math.round(len / 3.6));
      for (let j = 0; j < k; j++) {
        const s0 = (len * j) / k + 0.35, s1 = (len * (j + 1)) / k - 0.35;
        const p0: V2 = [a[0] + t[0] * s0 + n[0] * 0.03, a[1] + t[1] * s0 + n[1] * 0.03], p1: V2 = [a[0] + t[0] * s1 + n[0] * 0.03, a[1] + t[1] * s1 + n[1] * 0.03];
        T.soup.quad(j % 3 === 1 ? 'windowLit' : 'darkSteel', [p0[0], y0 + 0.4, p0[1]], [p1[0], y0 + 0.4, p1[1]], [p1[0], y0 + 2.9, p1[1]], [p0[0], y0 + 2.9, p0[1]], [n[0], 0, n[1]]);
      }
    }
    if (o.stripes?.(a, b, n)) stripes(T, a, b, n, 0.04, y0 + 0.55, roofY - 0.5, 1.8, 0.75);
  }
  band(T, ring, 'granite', y0 - 1.5, y0 + 0.45, 0.22);
  band(T, ring, o.trim ?? 'stone', roofY - 0.3, roofY, 0.38, true);
  if (hip) {
    hipRoof(T, ring, roofY, rise, o.roof ?? 'terracotta');
  } else {
    flatRoof(T, ring, roofY + 0.02, o.roof ?? 'concrete');
    if (parH > 0) parapetRing(T, ring, roofY, parH, style);
  }
  return roofY;
}

/** Vertical red stripes on a wall face a-b (normal n), d in front of it, from y0 to y1, every `per` metres. */
export function stripes(T: Temple, a: V2, b: V2, n: V2, d: number, y0: number, y1: number, per = 1.8, w = 0.8, m: MatName = 'templeRed') {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (len < per * 0.8 || y1 - y0 < 0.2) return;
  const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const k = Math.max(1, Math.round(len / per));
  for (let j = 0; j < k; j++) {
    const s = ((j + 0.5) * len) / k;
    const cx = a[0] + t[0] * s + n[0] * d, cz = a[1] + t[1] * s + n[1] * d;
    T.soup.quad(m, [cx - t[0] * w / 2, y0, cz - t[1] * w / 2], [cx + t[0] * w / 2, y0, cz + t[1] * w / 2],
      [cx + t[0] * w / 2, y1, cz + t[1] * w / 2], [cx - t[0] * w / 2, y1, cz - t[1] * w / 2], [n[0], 0, n[1]]);
  }
}
/** A band standing d proud of a ring between y0 and y1, with its top (and optionally underside). */
export function band(T: Temple, ringIn: V2[], m: MatName, y0: number, y1: number, d: number, under = false) {
  const ring = ccw(ringIn), o = offsetRing(ring, d);
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, n = outward(o[i], o[j], 1);
    T.soup.quad(m, [o[i][0], y0, o[i][1]], [o[j][0], y0, o[j][1]], [o[j][0], y1, o[j][1]], [o[i][0], y1, o[i][1]], [n[0], 0, n[1]]);
    T.soup.quad(m, [ring[i][0], y1, ring[i][1]], [ring[j][0], y1, ring[j][1]], [o[j][0], y1, o[j][1]], [o[i][0], y1, o[i][1]], [0, 1, 0]);
    if (under) T.soup.quad(m, [ring[i][0], y0, ring[i][1]], [ring[j][0], y0, ring[j][1]], [o[j][0], y0, o[j][1]], [o[i][0], y0, o[i][1]], [0, -1, 0]);
  }
}
/** Flat polygon at height y facing up. */
export function flatRoof(T: Temple, ringIn: V2[], y: number, m: MatName, down = false) {
  const ring = ccw(ringIn);
  const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const [a, b, c] of tris) {
    T.soup.triFacing(m, [ring[a][0], y, ring[a][1]], [ring[b][0], y, ring[b][1]], [ring[c][0], y, ring[c][1]], [0, down ? -1 : 1, 0]);
  }
}
/** Raised slab (paving, platform) on a ring from y0 to y1: top and sides. */
export function slab(T: Temple, ringIn: V2[], y0: number, y1: number, m: MatName, side: MatName = m) {
  const ring = ccw(ringIn);
  flatRoof(T, ring, y1, m);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], n = outward(a, b, 1);
    T.soup.quad(side, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
  }
}
/** Hipped tiled roof over a four-sided footprint: eaves 0.45 m out at y, ridge `rise` higher. */
function hipRoof(T: Temple, ring: V2[], y: number, rise: number, m: MatName) {
  const R = orientedRect(ring);
  const L = R.len + 0.9, Wd = R.wid + 0.9, ridge = Math.max(0, L - Wd * 0.9);
  const face = angleOf(R.v);
  const M = place(R.cx, R.cz, face, y);
  // in M: x runs along -u... use local x = long side (u maps to local x when face = angle of v)
  const e: V3[] = [[-L / 2, 0, -Wd / 2], [L / 2, 0, -Wd / 2], [L / 2, 0, Wd / 2], [-L / 2, 0, Wd / 2]];
  const r0: V3 = [-ridge / 2, rise, 0], r1: V3 = [ridge / 2, rise, 0];
  T.quad(m, M, e[3], e[2], r1, r0, [0, 0.6, 1]);
  T.quad(m, M, e[1], e[0], r0, r1, [0, 0.6, -1]);
  T.tri(m, M, e[2], e[1], r1, [1, 0.6, 0]);
  T.tri(m, M, e[0], e[3], r0, [-1, 0.6, 0]);
  T.quad('stone', M, e[0], e[1], e[2], e[3], [0, -1, 0]);
}
/** Parapet on a ring at height y: outer and inner faces, coping; 'kavi' adds red stripes, 'painted' coloured panels. */
export function parapetRing(T: Temple, ringIn: V2[], y: number, h: number, style: 'kavi' | 'painted' | 'plain' | 'none' = 'plain') {
  if (style === 'none') return;
  const ring = ccw(ringIn), out = offsetRing(ring, 0.05), inn = offsetRing(ring, -0.26);
  const body: MatName = style === 'painted' ? 'paintPink' : 'lime';
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, n = outward(out[i], out[j], 1);
    T.soup.quad(body, [out[i][0], y, out[i][1]], [out[j][0], y, out[j][1]], [out[j][0], y + h, out[j][1]], [out[i][0], y + h, out[i][1]], [n[0], 0, n[1]]);
    T.soup.quad(body, [inn[i][0], y, inn[i][1]], [inn[j][0], y, inn[j][1]], [inn[j][0], y + h, inn[j][1]], [inn[i][0], y + h, inn[i][1]], [-n[0], 0, -n[1]]);
    T.soup.quad(style === 'painted' ? 'paintGreen' : 'offwhite', [inn[i][0], y + h, inn[i][1]], [inn[j][0], y + h, inn[j][1]], [out[j][0], y + h, out[j][1]], [out[i][0], y + h, out[i][1]], [0, 1, 0]);
    if (style === 'kavi') stripes(T, out[i], out[j], n, 0.02, y + 0.06, y + h - 0.08, 2.2, 0.8);
    if (style === 'painted') stripes(T, out[i], out[j], n, 0.02, y + 0.1, y + h - 0.12, 2.4, 1.2, 'paintBlue');
  }
}

// ------------------------------------------------------------------------------------ compound wall

export interface PrakaramOpts {
  height: number; y0?: number; thick?: number;
  /** leave the wall out where this is true (gopurams, gates) */
  skip?: (p: V2) => boolean;
  /** stripe period and width (m) */
  period?: number; stripe?: number;
  /** stripes on the inner face too */
  inner?: boolean;
  wall?: MatName;
  /** wall lamps on the outer face every so many metres (0 = none) */
  lamps?: number;
  /** the red kavi stripes (default true); false gives a plain wall, coping in `coping` */
  kavi?: boolean;
  coping?: MatName;
}
/** Compound wall standing just outside a ring, with red-and-white vertical kavi stripes. */
export function prakaram(T: Temple, ringIn: V2[], o: PrakaramOpts) {
  const ring = ccw(ringIn), y0 = o.y0 ?? 0, h = o.height, th = o.thick ?? 0.6, per = o.period ?? 1.8, sw = o.stripe ?? 0.8;
  const wall = o.wall ?? 'lime';
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = outward(a, b, 1);
    const k = Math.max(1, Math.round(len / per));
    const keep: boolean[] = [];
    for (let j = 0; j < k; j++) {
      const s = ((j + 0.5) * len) / k;
      keep.push(!o.skip?.([a[0] + t[0] * s + n[0] * th / 2, a[1] + t[1] * s + n[1] * th / 2]));
    }
    let j = 0;
    while (j < k) {
      if (!keep[j]) { j++; continue; }
      let e = j;
      while (e + 1 < k && keep[e + 1]) e++;
      const s0 = (j * len) / k - (j === 0 ? th : 0), s1 = ((e + 1) * len) / k + (e === k - 1 ? th : 0);
      const mid = (s0 + s1) / 2, L = s1 - s0;
      const M = place(a[0] + t[0] * mid, a[1] + t[1] * mid, angleOf(n), y0);
      T.box(wall, M, -L / 2, -1.5, 0, L / 2, h, th);
      T.box(o.coping ?? 'offwhite', M, -L / 2 - 0.05, h, -0.1, L / 2 + 0.05, h + 0.22, th + 0.1);
      const pa: V2 = [a[0] + t[0] * Math.max(0, s0), a[1] + t[1] * Math.max(0, s0)], pb: V2 = [a[0] + t[0] * Math.min(len, s1), a[1] + t[1] * Math.min(len, s1)];
      if (o.kavi !== false) {
        stripes(T, [pa[0] + n[0] * th, pa[1] + n[1] * th], [pb[0] + n[0] * th, pb[1] + n[1] * th], n, 0.02, y0 + 0.35, y0 + h - 0.25, per, sw);
        if (o.inner) stripes(T, pb, pa, [-n[0], -n[1]], 0.02, y0 + 0.35, y0 + h - 0.25, per, sw);
      }
      if (o.lamps && L > o.lamps * 0.6) {
        const nl = Math.max(1, Math.round(L / o.lamps));
        for (let q = 0; q < nl; q++) {
          const x = -L / 2 + ((q + 0.5) * L) / nl;
          T.box('lamp', M, x - 0.25, h - 0.9, th, x + 0.25, h - 0.6, th + 0.3);
        }
      }
      j = e + 1;
    }
  }
}

// -------------------------------------------------------------------------- flagstaff, balipitha, Nandi

export interface PostOpts { x: number; z: number; face?: number; y0?: number }
/** Dhvajastambha: stepped granite pedestal, lotus base, banded shaft and the three-armed crown. */
export function dhvajastambha(T: Temple, o: PostOpts & { height?: number; gilded?: boolean; stone?: MatName; pedestal?: number }) {
  const M = place(o.x, o.z, o.face ?? 0, o.y0 ?? 0);
  const H = o.height ?? 12, g: MatName = o.gilded === false ? 'copper' : 'gold', st = o.stone ?? 'granite';
  const p = o.pedestal ?? 1.4;
  T.box(st, M, -p, -1.5, -p, p, 0.45, p);
  T.box(st, M, -p * 0.75, 0.45, -p * 0.75, p * 0.75, 0.95, p * 0.75);
  T.box(st, M, -Math.max(0.75, p * 0.53), 0.95, -Math.max(0.75, p * 0.53), Math.max(0.75, p * 0.53), 1.5, Math.max(0.75, p * 0.53));
  T.geo(g, lathe([[0.64, 0], [0.72, 0.14], [0.52, 0.42], [0.36, 0.62], [0.3, 0.78]], 8), sub(M, 0, 1.5, 0));
  const y0 = 2.25, y1 = H - 1.45;
  T.geo(g, new THREE.CylinderGeometry(0.2, 0.27, y1 - y0, 8, 1, true).translate(0, (y0 + y1) / 2, 0), M);
  for (let y = y0 + 0.5; y < y1 - 0.3; y += 1.15) T.geo(g, new THREE.CylinderGeometry(0.31, 0.31, 0.13, 8, 1, true).translate(0, y, 0), M);
  T.box(g, M, -0.72, y1, -0.2, 0.72, y1 + 0.16, 0.26, true);
  for (const x of [-0.56, 0, 0.56]) {
    T.box(g, M, x - 0.08, y1 + 0.16, -0.1, x + 0.08, y1 + 0.78, 0.1);
    T.geo(g, new THREE.ConeGeometry(0.17, 0.36, 6, 1, false).translate(x, y1 - 0.18, 0.32), M);
  }
  T.geo(g, new THREE.ConeGeometry(0.13, 0.75, 6, 1, false).translate(0, y1 + 1.15, 0), M);
  const pl = Math.max(0.75, p * 0.53);
  T.box('lamp', M, -0.3, 1.5, pl + 0.01, 0.3, 1.75, pl + 0.11);
}
/** Balipitha: square base and a gilded or stone lotus pedestal. */
export function balipitha(T: Temple, o: PostOpts & { size?: number; gilded?: boolean }) {
  const M = place(o.x, o.z, o.face ?? 0, o.y0 ?? 0);
  const s = o.size ?? 1.6, m: MatName = o.gilded ? 'gold' : 'granite';
  T.box('granite', M, -s * 0.55, -1.5, -s * 0.55, s * 0.55, 0.35, s * 0.55);
  T.geo(m, lathe([[s * 0.42, 0], [s * 0.47, 0.15 * s], [s * 0.3, 0.45 * s], [s * 0.26, 0.62 * s], [s * 0.4, 0.8 * s], [s * 0.44, 0.95 * s], [0.001, s]], 8), sub(M, 0, 0.35, 0));
}
/** A seated Nandi on a pedestal, looking towards +z of its frame (place it facing the sanctum). */
export function nandi(T: Temple, o: (PostOpts | { M: THREE.Matrix4 }) & { scale?: number; mat?: MatName; plinth?: boolean }) {
  const M = 'M' in o ? o.M : place(o.x, o.z, o.face ?? 0, o.y0 ?? 0);
  const s = o.scale ?? 1, m = o.mat ?? 'darkGranite';
  let y = 0;
  if (o.plinth !== false) {
    T.box('granite', M, -0.75 * s, -1.5, -1.25 * s, 0.75 * s, 0.6 * s, 1.25 * s);
    y = 0.6 * s;
  }
  T.box(m, M, -0.55 * s, y, -0.95 * s, 0.55 * s, y + 0.3 * s, 0.75 * s);
  T.box(m, M, -0.42 * s, y + 0.3 * s, -0.85 * s, 0.42 * s, y + 0.95 * s, 0.55 * s);
  T.box(m, M, -0.28 * s, y + 0.95 * s, 0.15 * s, 0.28 * s, y + 1.18 * s, 0.5 * s);
  T.frustum(m, M, 0, 0.82 * s, y + 0.75 * s, y + 1.4 * s, 0.42 * s, 0.5 * s, 0.34 * s, 0.4 * s, true, true);
  for (const xs of [-1, 1]) T.segment(m, M, [xs * 0.12 * s, y + 1.38 * s, 0.78 * s], [xs * 0.28 * s, y + 1.62 * s, 0.72 * s], 0.08 * s, 0.03 * s);
  T.box('gold', M, -0.3 * s, y + 0.62 * s, 0.5 * s, 0.3 * s, y + 0.7 * s, 0.6 * s);
}

// ------------------------------------------------------------------------------------------- tanks

export interface TankOpts {
  /** mapped water edge (model frame) */
  ring: V2[];
  /** the water level relative to the origin (feature.y - lm.ground) */
  y0?: number;
  steps?: number;
  /** height of the walkway above the water's edge (1.2 to 2 m) */
  rise?: number;
  /** width of the whole bank from the water's edge to the outside of the parapet (m); sets the run of the steps */
  width?: number;
  /** horizontal depth of the steps (when no width), the walkway width, parapet height and thickness (m) */
  run?: number; walk?: number; parapet?: number; thick?: number;
  stone?: MatName;
  /** painted flights of steps per side and their colour */
  flights?: number; flightMat?: MatName;
  /** kavi stripes on the parapet (default true) */
  kavi?: boolean;
  /** lamp posts on the walkway every so many metres (0 = none) */
  lamps?: number;
}
/** Stepped ghats on the inner margin of a mapped tank ring (see the header). */
export function tank(T: Temple, o: TankOpts) {
  const ring = ccw(o.ring), N = ring.length;
  if (N < 3) return;
  const walk = o.walk ?? 2, pt = o.thick ?? 0.32, ph = o.parapet ?? 0.9, st = o.stone ?? 'granite';
  const run = o.width ? Math.max(1, o.width - walk - pt) : (o.run ?? 5);
  const yw = (o.y0 ?? 0) + 0.03, n = o.steps ?? Math.max(4, Math.round(run / 0.6)), rise = o.rise ?? 1.6;
  // profile from the water's edge (d < 0, inside the ring) outwards: steps, walkway, parapet, outer face
  const d0 = -(run + walk + pt);
  const prof: { d: number; y: number; m: MatName }[] = [{ d: d0, y: yw, m: st }];
  for (let k = 0; k < n; k++) {
    const dB = d0 + ((k + 1) * run) / n, yB = yw + ((k + 1) * rise) / n;
    prof.push({ d: d0 + (k * run) / n, y: yB, m: st });
    prof.push({ d: dB, y: yB, m: st });
  }
  prof.push({ d: -pt, y: yw + rise, m: 'stone' });
  prof.push({ d: -pt, y: yw + rise + ph, m: 'lime' });
  prof.push({ d: 0.04, y: yw + rise + ph, m: 'offwhite' });
  prof.push({ d: 0.04, y: yw + rise, m: 'lime' });
  prof.push({ d: 0.04, y: yw - 1.5, m: st });
  // mitre vectors at the corners
  const mit: V2[] = [];
  for (let i = 0; i < N; i++) {
    const na = outward(ring[(i - 1 + N) % N], ring[i], 1), nb = outward(ring[i], ring[(i + 1) % N], 1);
    const k = 1 / Math.max(0.2, 1 + na[0] * nb[0] + na[1] * nb[1]);
    mit.push([(na[0] + nb[0]) * k, (na[1] + nb[1]) * k]);
  }
  const at = (i: number, d: number, y: number): V3 => [ring[i][0] + mit[i][0] * d, y, ring[i][1] + mit[i][1] * d];
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, en = outward(ring[i], ring[j], 1);
    for (let k = 0; k + 1 < prof.length; k++) {
      const p = prof[k], q = prof[k + 1];
      const dd = q.d - p.d, dy = q.y - p.y;
      const hint: V3 = [-dy * en[0], dd, -dy * en[1]];
      T.soup.quad(q.m, at(i, p.d, p.y), at(j, p.d, p.y), at(j, q.d, q.y), at(i, q.d, q.y), hint);
    }
    // kavi stripes on both faces of the parapet
    const a = ring[i], b = ring[j], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (o.kavi !== false) {
      const ia = at(i, -pt, 0), ja = at(j, -pt, 0), oa = at(i, 0.04, 0), oj = at(j, 0.04, 0);
      stripes(T, [ja[0], ja[2]], [ia[0], ia[2]], [-en[0], -en[1]], 0.02, yw + rise + 0.08, yw + rise + ph - 0.1, 2.8, 1.2);
      stripes(T, [oa[0], oa[2]], [oj[0], oj[2]], en, 0.02, yw + 0.3, yw + rise + ph - 0.1, 2.8, 1.2);
    }
    // painted flights of steps
    const nf = o.flights ?? 0;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    for (let f = 0; f < nf; f++) {
      const s = ((f + 0.5) * len) / nf, hw = 1.3;
      if (s < run + 3 || s > len - run - 3) continue;
      // one painted strip laid over the nosings of the flight
      const da = d0 - 0.02, db = d0 + run - run / n, ya = yw + rise / n + 0.02, yb = yw + rise + 0.02;
      const c0: V2 = [a[0] + t[0] * s + en[0] * da, a[1] + t[1] * s + en[1] * da], c1: V2 = [a[0] + t[0] * s + en[0] * db, a[1] + t[1] * s + en[1] * db];
      T.soup.quad(o.flightMat ?? 'templeRed', [c0[0] - t[0] * hw, ya, c0[1] - t[1] * hw], [c0[0] + t[0] * hw, ya, c0[1] + t[1] * hw],
        [c1[0] + t[0] * hw, yb, c1[1] + t[1] * hw], [c1[0] - t[0] * hw, yb, c1[1] - t[1] * hw], [-en[0] * 0.3, 1, -en[1] * 0.3]);
    }
    // lamp posts along the walkway
    if (o.lamps && o.lamps > 0) {
      const k = Math.max(1, Math.round(len / o.lamps));
      for (let q = 0; q < k; q++) {
        const s = ((q + 0.5) * len) / k, d = -pt - walk * 0.35;
        const x = a[0] + t[0] * s + en[0] * d, z = a[1] + t[1] * s + en[1] * d;
        T.soup.post('darkSteel', x, z, yw + rise, yw + rise + 4.6, 0.08, 0.06, 4);
        T.soup.box('lamp', x - en[0] * 0.35, yw + rise + 4.5, z - en[1] * 0.35, 0.36, 0.22, 0.36);
      }
    }
  }
}

export interface NeerazhiOpts {
  x: number; z: number; face?: number; y0?: number;
  /** side of the square platform in the water */
  size: number;
  /** pavilion side and the roof height above the water (defaults from size) */
  pavilion?: number; roof?: number;
  /** pillars per side (4 gives 16 pillars, 2 gives 4) */
  pillars?: number;
  /** a closed dark core of this side inside the pillars (hides anything inside, such as a tile building) */
  core?: number;
  finish?: Finish;
  /** height and width of the painted tower above the roof */
  tower?: number; towerWidth?: number;
  namam?: boolean;
  /** colours of the alternating bands of the stepped plinth (default red and white) */
  bands?: [MatName, MatName];
}
/** Central tank mandapam (neerazhi mandapam). Returns its top. */
export function neerazhi(T: Temple, o: NeerazhiOpts): number {
  const y0 = o.y0 ?? 0;
  const M = place(o.x, o.z, o.face ?? 0, y0);
  const s = o.size;
  const np = Math.max(2, Math.round(o.pillars ?? 4));
  const pw = clamp((o.pavilion ?? s * 0.55) * 0.07, 0.35, 0.62);
  // with a closed core the pillars stand outside it
  const pv = o.core ? Math.max(o.pavilion ?? 0, o.core + 2 * pw + 0.5) : (o.pavilion ?? s * 0.55);
  T.box('granite', M, -s / 2, -1.5, -s / 2, s / 2, 0.45, s / 2);
  // stepped plinth with red-and-white bands
  let y = 0.45;
  const steps = 3, sh = 0.42;
  for (let k = 0; k < steps; k++) {
    const w = pv + 1.2 + (steps - 1 - k) * 0.7;
    T.box((o.bands ?? ['templeRed', 'lime'])[k % 2], M, -w / 2, y, -w / 2, w / 2, y + sh, w / 2);
    y += sh;
  }
  const roofY = Math.max(y + 3.2, o.roof ?? y + clamp(pv * 0.55, 3, 4.4));
  for (let i = 0; i < np; i++) for (let j = 0; j < np; j++) {
    if (o.core && i > 0 && j > 0 && i < np - 1 && j < np - 1) continue;
    const px = -pv / 2 + pw + (i * (pv - 2 * pw)) / (np - 1), pz = -pv / 2 + pw + (j * (pv - 2 * pw)) / (np - 1);
    T.inst('pillar', M, px, y, pz, 0, pw, roofY - 0.3 - y, pw, 'granite');
  }
  if (o.core) {
    const c = o.core / 2;
    T.box('darkGranite', M, -c, y, -c, c, roofY - 0.3, c);
  }
  T.box('granite', M, -pv / 2 - 0.1, roofY - 0.3, -pv / 2 - 0.1, pv / 2 + 0.1, roofY, pv / 2 + 0.1, true);
  T.frustum('granite', M, 0, 0, roofY - 0.05, roofY + 0.3, pv + 0.2, pv + 0.2, pv + 0.9, pv + 0.9, true);
  // painted hara round the roof: corner kutas, a shala on each side, panjaras between
  const S = scheme(o.finish ?? 'pastel');
  const yh = roofY + 0.3, ks = clamp(pv * 0.1, 0.5, 0.9), hw = pv / 2 + 0.3;
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const Mf = sub(M, 0, 0, 0, turn);
    T.inst('kuta', Mf, hw - ks / 2, yh, hw - ks / 2, 0, ks, ks, ks, T.pick(S.kuta));
    const ls = pv * 0.26;
    T.inst('shala', Mf, 0, yh, hw - ks * 0.3, 0, ls, ks * 0.9, ks * 0.85, T.pick(S.kuta));
    const a = ls / 2 + ks * 0.4, b = hw - ks * 1.2, n = Math.max(1, Math.floor((b - a) / (ks * 1.4)));
    for (let k = 0; k < n; k++) {
      const x = a + ((k + 0.5) * (b - a)) / n;
      for (const sg of [-1, 1]) T.inst('kuta', Mf, sg * x, yh, hw - ks * 0.38, 0, ks * 0.7, ks * 0.75, ks * 0.7, T.pick(S.kuta));
    }
  }
  const tw = o.towerWidth ?? clamp(pv * 0.5, 1.6, 5);
  const tower = o.tower ?? clamp(pv * 0.8, 3, 6.5);
  return vimana(T, {
    x: o.x, z: o.z, face: o.face ?? 0, y0, width: tw, height: yh + tower, base: yh, tiers: 3, sikhara: 'round',
    finish: o.finish ?? 'pastel', detail: 0, namam: o.namam,
  });
}
