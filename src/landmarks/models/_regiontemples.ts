// Shared helpers for the regional temples round (Thyagarajaswamy at Thiruvottiyur, Devi Karumariamman at
// Thiruverkadu, Masilamaneeswarar at Thirumullaivoyal, Vadaranyeswarar at Thiruvalangadu). Never loaded as a landmark
// (files starting with "_" are helpers).
//
//   insideDrops(kit, lm, buffer)  the record's mapped buildings and satellite footprints that the tiles drop under
//                              "inside" suppression, tested against every part of the site (a temple and its tank),
//                              whatever the record's own suppression field says before it is marked as modelled
//   enFrame(kit, lm, anchor?)  plan offsets in metres east and north of a mapped anchor (default: the record centre)
//                              turned into model-frame points: F.at(e, n); positions read off north-up imagery
//   gajaprishta(T, o)          an apsidal (elephant-back, gajaprishta) vimana: stepped storeys on an apsidal plan with
//                              a hara, a griva with Nandis, and the apsidal wagon-vault crown with its kudu front gable
//                              and a row of kalasams along the ridge; floodlit at night like vimana()
//   recolour(kit, group, map)  remap palette colours in a built group (meshes, floodlit meshes and instance colours):
//                              a faded or repainted finish built from a standard one
//   tintInstances(kit, group, kind, test, m)  recolour the instances of one part kind whose position passes a test
//   netScaffold(T, M, o)       casuarina scaffolding round a tapering tower, wrapped in green shade net up to y1
//   ribVault(T, M, o)          a metal-sheathed wagon-vault roof with raised ribs and kalasams (the Ratna Sabha)
//   canopy(T, M, o)            a steel-post canopy with a shallow gabled sheet roof and a painted fascia
//   gateway(T, M, o)           a painted gateway (torana) in a compound wall: piers, lintel and a stucco shrine parapet
//   pillarGrid(T, M, o)        a granite pillared hall on a rectangle; with `fallen` its middle bays lie collapsed
//   shed(T, M, L, W, h, o)     a sloped sheet roof on steel posts (queue corridors, work sheds)
//   stepRails(T, ring, o)      steel handrails down the steps of a tank built by tank() with the same options
//   parapetPosts(T, ring, o)   white posts standing in a tank's parapet (pillared kavi parapets)
//   tankPavilion(T, o)         a flat-roofed pillared pavilion on a plain platform in a tank (no tower), pillars with a
//                              painted lower band
//   bund(T, ring, o)           an earthen bund sloping down outside a tank's parapet
//   terrainBank(T, kit, lm, water, o)  stepped banks round a mapped water ring that follow the record's terrain grid:
//                              the steps' foot on the water line, the walkway over the ground, a kavi parapet and an
//                              earthen slope; returns the walkway's height at a point
//   crossings(ring, lines)     where mapped roads and paths cross a ring's edges (gates go there)
//
// Frames follow _dravidian.ts: each part is built in its own frame (front looking to +z) and placed with place().
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LocalFeature, MatName } from '../kit';
import {
  type Finish, type V2, Temple, ccw, centroid, clamp, insideRing, kuduShape, nandi, offsetRing, scheme, sub,
} from './_dravidian';
import { scaffold } from './_citytemples';
import type { V3 } from './_stadium';
import { outward } from './_towers';

// --------------------------------------------------------------------------------------------- tile rules

/**
 * The buildings and satellite footprints of the record (features with a height and a ring) whose centroid lies inside
 * any part of the site grown by `buffer` metres: what the tile builder drops for a site with "inside" suppression.
 */
export function insideDrops(kit: Kit, lm: Landmark, buffer = 4): LocalFeature[] {
  const parts = (lm.parts?.length ? lm.parts : lm.ring ? [lm.ring] : []).map((p) => kit.lineLocal(lm, p)).filter((r) => r.length >= 3);
  if (!parts.length) return [];
  const grown = parts.map((r) => offsetRing(r, buffer));
  return kit.features(lm, (f) => f.bh !== undefined && !!f.r)
    .filter((f) => f.ring && f.ring.length >= 3 && grown.some((g) => insideRing(centroid(f.ring!), g)));
}

// --------------------------------------------------------------------------------------------- plan frame

export interface ENFrame {
  /** model-frame point of a plan offset (metres east, north of the anchor) */
  at(e: number, n: number): V2;
  /** plan offsets of a model-frame point */
  en(p: V2): V2;
  /** unit model-frame vectors of true east and north */
  E: V2; N: V2;
}
/**
 * Plan offsets east and north (true compass, as read off north-up imagery) from an anchor. The anchor is a model-frame
 * point (the centroid of a mapped part) together with its own offsets from the record centre, so the plan follows the
 * mapped part if the record is rebuilt; without one the record centre is the anchor.
 */
export function enFrame(kit: Kit, lm: Landmark, anchor?: { p: V2; e: number; n: number }): ENFrame {
  const o = kit.toLocal(lm, lm.x, lm.z), ex = kit.toLocal(lm, lm.x + 1, lm.z), no = kit.toLocal(lm, lm.x, lm.z - 1);
  const E: V2 = [ex[0] - o[0], ex[1] - o[1]], N: V2 = [no[0] - o[0], no[1] - o[1]];
  const base: V2 = anchor ? [anchor.p[0] - E[0] * anchor.e - N[0] * anchor.n, anchor.p[1] - E[1] * anchor.e - N[1] * anchor.n] : o;
  return {
    E, N,
    at: (e, n) => [base[0] + E[0] * e + N[0] * n, base[1] + E[1] * e + N[1] * n],
    en: (p) => [(p[0] - base[0]) * E[0] + (p[1] - base[1]) * E[1], (p[0] - base[0]) * N[0] + (p[1] - base[1]) * N[1]],
  };
}

// --------------------------------------------------------------------------------------------- apsidal vimana

/** An apsidal plan: width w (x), length L (z, front at +L/2), the apse round the back. */
function apseRing(w: number, L: number, seg = 10): V2[] {
  const r = w / 2, zc = -L / 2 + r;
  const pts: V2[] = [[-r, L / 2], [r, L / 2], [r, zc]];
  for (let i = 1; i < seg; i++) {
    const t = (i / seg) * Math.PI;
    pts.push([r * Math.cos(t), zc - r * Math.sin(t)]);
  }
  pts.push([-r, zc]);
  return pts;
}

/** An apsidal prism (sides and top) in frame M from y0 to y1, growing from (w0, L0) at the bottom to (w1, L1) at the top. */
function apsePrism(T: Temple, m: MatName, M: THREE.Matrix4, w0: number, L0: number, w1: number, L1: number, y0: number, y1: number, top = true, seg = 10) {
  const a = apseRing(w0, L0, seg), b = apseRing(w1, L1, seg), n = a.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ex = b[j][0] - b[i][0], ez = b[j][1] - b[i][1];
    // the ring runs counter-clockwise seen from above with +z towards the viewer: outward is (ez, -ex) turned
    const nx = -ez, nz = ex;
    T.quad(m, M, [a[i][0], y0, a[i][1]], [a[j][0], y0, a[j][1]], [b[j][0], y1, b[j][1]], [b[i][0], y1, b[i][1]], [nx, 0, nz]);
  }
  if (top) {
    const c: V3 = [0, y1, (b.reduce((s, p) => s + p[1], 0)) / n];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      T.tri(m, M, c, [b[i][0], y1, b[i][1]], [b[j][0], y1, b[j][1]], [0, 1, 0]);
    }
  }
}

export interface GajaOpts {
  x: number; z: number; face: number; y0?: number;
  /** width across the front, length from the front to the back of the apse */
  width: number; length: number;
  /** total height to the kalasam tips above y0, and the height the superstructure starts from (a roof) */
  height: number; base: number;
  tiers?: number;
  finish?: Finish;
  kalasams?: number;
  /** Nandis on the griva (default true) */
  nandis?: boolean;
  detail?: number;
  lights?: boolean;
  floodlit?: number;
}
/** An apsidal (gajaprishta) vimana. Returns the kalasam tip height. */
export function gajaprishta(T: Temple, o: GajaOpts): number {
  const S = scheme(o.finish ?? 'painted');
  const M = new THREE.Matrix4().makeRotationY(o.face).setPosition(o.x, o.y0 ?? 0, o.z);
  const flood = Math.max(0, o.floodlit ?? 0.45);
  const prev = T.glow(flood);
  const w = o.width, L = o.length, H = o.height, n = clamp(Math.round(o.tiers ?? 2), 1, 4);
  const kalH = clamp((H - o.base) * 0.09, 0.5, 1.5);
  const rem = Math.max(2, H - o.base - kalH);
  const sikH = rem * 0.4, gH = rem * 0.08, th = (rem - sikH - gH) / n;
  let y = o.base;
  for (let i = 0; i < n; i++) {
    const f = 0.92 - (0.3 * i) / Math.max(1, n);
    const tw = w * f, tl = L * (f + 0.04);
    apsePrism(T, S.core[(i + 1) % S.core.length], M, tw, tl, tw, tl, y, y + th * 0.7, false);
    apsePrism(T, S.cornice[i % S.cornice.length], M, tw, tl, tw + 0.5, tl + 0.5, y + th * 0.7, y + th * 0.86, true);
    if (o.lights !== false) apsePrism(T, 'lamp', M, tw + 0.53, tl + 0.53, tw + 0.53, tl + 0.53, y + th * 0.86 - 0.05, y + th * 0.86 + 0.01, false);
    // hara: corner kutas at the front, shalas along the long sides, a kuta at the apse's end
    const yh = y + th * 0.86, ks = clamp(th * 0.34, 0.35, 1.1), hw = tw / 2 + 0.2, zf = tl / 2 + 0.2, zc = -tl / 2 + tw / 2;
    for (const xs of [-1, 1]) T.inst('kuta', M, xs * (hw - ks / 2), yh, zf - ks / 2, 0, ks, ks, ks, T.pick(S.kuta));
    for (const xs of [-1, 1]) T.inst('shala', M, xs * (hw - ks * 0.3), yh, (zf + zc) / 2, Math.PI / 2, clamp((zf - zc) * 0.5, 0.6, 3), ks * 0.9, ks * 0.85, T.pick(S.kuta));
    T.inst('shala', M, 0, yh, zf - ks * 0.3, 0, clamp(tw * 0.32, 0.6, 2.6), ks * 0.9, ks * 0.85, T.pick(S.kuta));
    T.inst('kuta', M, 0, yh, -tl / 2 - 0.2 + ks / 2, 0, ks, ks, ks, T.pick(S.kuta));
    // niche panels and figures round the storey
    if ((o.detail ?? 1) > 0) {
      for (const xs of [-1, 1]) {
        const Mf = sub(M, xs * tw / 2, 0, (tl / 2 + zc) / 2, xs * Math.PI / 2), len = tl / 2 - zc;
        const np = Math.max(2, Math.round(len / 1.3));
        for (let k = 0; k < np; k++) {
          const s0 = -len / 2 + ((k + 0.12) * len) / np, s1 = -len / 2 + ((k + 0.88) * len) / np;
          T.quad(T.pick(S.pier), Mf, [s0, y + 0.05, 0.03], [s1, y + 0.05, 0.03], [s1, y + th * 0.7, 0.03], [s0, y + th * 0.7, 0.03], [0, 0, 1]);
          if (k % 2 === 1) T.inst('figure', Mf, (s0 + s1) / 2, y, 0.08, 0, th * 0.35, th * 0.58, th * 0.3, T.pick(S.fig));
        }
      }
      T.quad(T.pick(S.bay), M, [-tw * 0.3, y + 0.05, tl / 2 + 0.03], [tw * 0.3, y + 0.05, tl / 2 + 0.03], [tw * 0.3, y + th * 0.7, tl / 2 + 0.03], [-tw * 0.3, y + th * 0.7, tl / 2 + 0.03], [0, 0, 1]);
    }
    y += th;
  }
  // griva (apsidal neck) with Nandis at its front corners and at the start of the apse
  const f = 0.92 - 0.3 * ((n - 1) / Math.max(1, n)) - 0.06, gw = w * f * 0.86, gl = L * (f + 0.04) * 0.86;
  apsePrism(T, S.core[0], M, gw, gl, gw, gl, y, y + gH, false);
  if (o.nandis !== false) {
    const zc = -gl / 2 + gw / 2;
    for (const [px, pz, turn] of [[-gw / 2, gl / 2, 0], [gw / 2, gl / 2, 0], [-gw / 2, zc, -Math.PI / 2], [gw / 2, zc, Math.PI / 2]] as [number, number, number][]) {
      nandi(T, { M: sub(M, px * 0.92, y + gH, pz - 0.1, turn), scale: clamp(gw * 0.11, 0.25, 0.6), mat: 'white', plinth: false });
    }
  }
  // the apsidal wagon vault: a barrel over the straight part, a half dome round the apse, a kudu gable at the front
  const vw = gw * 1.08, vl = gl * 1.04, r = vw / 2, zc = -vl / 2 + r, zf = vl / 2, yv = y + gH, hv = sikH;
  const prof: [number, number][] = [];
  const K = 8;
  for (let k = 0; k <= K; k++) {
    const t = k / K, a = Math.PI * (1 - t), s = Math.sin(a);
    prof.push([r * Math.cos(a) * (1 + 0.12 * s), yv + hv * (0.16 + 0.84 * Math.pow(s, 0.75))]);
  }
  prof.unshift([-r * 0.95, yv]);
  prof.push([r * 0.95, yv]);
  const crown = S.crown, edge = S.edge;
  // barrel: profile in x, swept from the apse centre zc to the front zf
  for (let k = 0; k + 1 < prof.length; k++) {
    const [xa, ya] = prof[k], [xb, yb] = prof[k + 1];
    const m = k === 0 || k === prof.length - 2 ? edge : crown;
    T.quad(m, M, [xa, ya, zc], [xb, yb, zc], [xb, yb, zf], [xa, ya, zf], [(xa + xb) / 2, (ya + yb) / 2 - yv - hv * 0.4, 0]);
  }
  // half dome: the right half of the profile (x >= 0) turned about the vertical through (0, zc) over the back
  const half = prof.filter((p) => p[0] >= -1e-6).sort((p, q) => q[0] - p[0]);
  const AS = 8;
  for (let i = 0; i < AS; i++) {
    const t0 = (i / AS) * Math.PI, t1 = ((i + 1) / AS) * Math.PI;
    for (let k = 0; k + 1 < half.length; k++) {
      const [ra, ya] = half[k], [rb, yb] = half[k + 1];
      const P = (rr: number, yy: number, t: number): V3 => [rr * Math.cos(t), yy, zc - rr * Math.sin(t)];
      const tm = (t0 + t1) / 2;
      T.quad(k === 0 ? edge : crown, M, P(ra, ya, t0), P(ra, ya, t1), P(rb, yb, t1), P(rb, yb, t0), [Math.cos(tm), 0.6, -Math.sin(tm)]);
    }
  }
  // the front gable: a horseshoe kudu standing a little proud of the barrel's end, with a coloured panel in it
  const gwid = vw * 1.12, gh = hv * 1.18;
  T.geo(S.gable, new THREE.ExtrudeGeometry(kuduShape(gwid, gh, 7), { depth: 0.3, bevelEnabled: false, curveSegments: 1 }), sub(M, 0, yv - 0.04, zf - 0.15));
  T.geo(S.panel, new THREE.ShapeGeometry(kuduShape(gwid * 0.58, gh * 0.6, 5), 1), sub(M, 0, yv + gh * 0.1, zf + 0.17));
  // ridge and the kalasams along it
  const apex = yv + hv;
  T.box(edge, M, -0.18, apex - 0.12, zc - r * 0.6, 0.18, apex + 0.08, zf - 0.2);
  const nk = Math.max(1, Math.round(o.kalasams ?? 3));
  const span = (zf - 0.5) - (zc - r * 0.35), z0 = zc - r * 0.35;
  const kr = Math.min(1, (0.62 * (nk > 1 ? span / (nk - 1) : span)) / (0.52 * kalH));
  for (let k = 0; k < nk; k++) {
    const z = nk > 1 ? z0 + (k * span) / (nk - 1) : (z0 + zf) / 2;
    T.inst('kalasam', M, 0, apex + 0.05, z, 0, kalH * kr, kalH, kalH * kr, S.kalasam);
  }
  T.glow(prev);
  return apex + 0.05 + kalH;
}

// --------------------------------------------------------------------------------------------- recolouring

/** Remap palette colours in a built group: plain meshes (named by material), floodlit meshes (lit:name:k) and the
 *  instance colours of instanced parts. */
export function recolour(kit: Kit, group: THREE.Group, map: Partial<Record<MatName, MatName>>) {
  const base = (kit.mat('white') as THREE.MeshLambertMaterial).color;
  const pairs: [THREE.Color, THREE.Color][] = [];
  for (const [from, to] of Object.entries(map) as [MatName, MatName][]) {
    const a = (kit.mat(from) as THREE.MeshLambertMaterial).color, b = (kit.mat(to) as THREE.MeshLambertMaterial).color;
    pairs.push([new THREE.Color(a.r / base.r, a.g / base.g, a.b / base.b), new THREE.Color(b.r / base.r, b.g / base.g, b.b / base.b)]);
  }
  for (const o of group.children) {
    const mesh = o as THREE.Mesh;
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) {
      const im = mesh as THREE.InstancedMesh;
      if (!im.instanceColor) continue;
      const c = im.instanceColor.array as Float32Array;
      for (let i = 0; i < c.length; i += 3) {
        for (const [a, b] of pairs) {
          if (Math.abs(c[i] - a.r) + Math.abs(c[i + 1] - a.g) + Math.abs(c[i + 2] - a.b) < 2e-3) { c[i] = b.r; c[i + 1] = b.g; c[i + 2] = b.b; break; }
        }
      }
      im.instanceColor.needsUpdate = true;
      continue;
    }
    if (!mesh.isMesh) continue;
    const lit = /^lit:([A-Za-z]+):([0-9.]+)$/.exec(mesh.name);
    const name = (lit ? lit[1] : mesh.name) as MatName;
    const to = map[name];
    if (!to) continue;
    if (lit) { mesh.material = kit.lit(to, Number(lit[2])); mesh.name = `lit:${to}:${lit[2]}`; } else { mesh.material = kit.mat(to); mesh.name = to; }
  }
}

/** Recolour the instances of one part kind (e.g. 'kalasam') whose world position (in the group's frame) passes a test. */
export function tintInstances(kit: Kit, group: THREE.Group, kind: string, test: (x: number, y: number, z: number) => boolean, m: MatName) {
  const base = (kit.mat('white') as THREE.MeshLambertMaterial).color, c = (kit.mat(m) as THREE.MeshLambertMaterial).color;
  const M = new THREE.Matrix4(), p = new THREE.Vector3();
  for (const o of group.children) {
    const im = o as THREE.InstancedMesh;
    if (!im.isInstancedMesh || !im.instanceColor || !im.name.startsWith(`inst:${kind}`)) continue;
    const a = im.instanceColor.array as Float32Array;
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, M);
      p.setFromMatrixPosition(M);
      if (!test(p.x, p.y, p.z)) continue;
      a[i * 3] = c.r / base.r; a[i * 3 + 1] = c.g / base.g; a[i * 3 + 2] = c.b / base.b;
    }
    im.instanceColor.needsUpdate = true;
  }
}

// --------------------------------------------------------------------------------------------- works

export interface NetOpts {
  /** the tower's width (x) and depth (z) at y0 and y1, the bottom and top of the wrap */
  w0: number; d0: number; w1: number; d1: number; y0: number; y1: number;
  /** clearance of the scaffold from the tower face (default 0.8) */
  gap?: number;
  net?: MatName;
}
/** Scaffolding round a tapering tower in frame M (axis at x = z = 0), wrapped in shade net from y0 to y1 on all faces. */
export function netScaffold(T: Temple, M: THREE.Matrix4, o: NetOpts) {
  const gap = o.gap ?? 0.8;
  scaffold(T, M, { w0: o.w0, d0: o.d0, w1: o.w1, d1: o.d1, y0: o.y0, y1: o.y1 + 0.8, gap, bay: 2.2, lift: 2.2 });
  const net = o.net ?? 'green';
  const g = gap + 0.12;
  const hw = (y: number) => (o.w0 + (o.w1 - o.w0) * ((y - o.y0) / (o.y1 - o.y0))) / 2 + g;
  const hd = (y: number) => (o.d0 + (o.d1 - o.d0) * ((y - o.y0) / (o.y1 - o.y0))) / 2 + g;
  // the net hangs in bands (one per two lifts) with a darker seam between them
  const bands = Math.max(2, Math.round((o.y1 - o.y0) / 4.4));
  for (let b = 0; b < bands; b++) {
    const ya = o.y0 + 0.4 + ((o.y1 - o.y0 - 0.4) * b) / bands, yb = o.y0 + 0.4 + ((o.y1 - o.y0 - 0.4) * (b + 1)) / bands - 0.12;
    for (const zs of [-1, 1]) T.quad(net, M, [-hw(ya), ya, zs * hd(ya)], [hw(ya), ya, zs * hd(ya)], [hw(yb), yb, zs * hd(yb)], [-hw(yb), yb, zs * hd(yb)], [0, 0, zs], true);
    for (const xs of [-1, 1]) T.quad(net, M, [xs * hw(ya), ya, -hd(ya)], [xs * hw(ya), ya, hd(ya)], [xs * hw(yb), yb, hd(yb)], [xs * hw(yb), yb, -hd(yb)], [xs, 0, 0], true);
  }
}

export interface VaultOpts {
  /** bottom of the vault, length along x, depth along z, rise of the vault */
  y: number; length: number; depth: number; height: number;
  mat?: MatName; rib?: MatName; gable?: MatName;
  ribs?: number; kalasams?: number; kalH?: number;
}
/** A wagon-vault roof sheathed in metal sheets with raised ribs across it, plain gable ends and a row of kalasams. */
export function ribVault(T: Temple, M: THREE.Matrix4, o: VaultOpts): number {
  const L = o.length, r = o.depth / 2, hv = o.height, y0 = o.y, m = o.mat ?? 'roofRed', rib = o.rib ?? 'bronze';
  const prof: [number, number][] = [[-r * 0.98, y0]];
  const K = 9;
  for (let k = 0; k <= K; k++) {
    const a = Math.PI - (k / K) * Math.PI, s = Math.sin(a);
    prof.push([r * Math.cos(a) * (1 + 0.1 * s), y0 + hv * (0.12 + 0.88 * Math.pow(s, 0.8))]);
  }
  prof.push([r * 0.98, y0]);
  for (let k = 0; k + 1 < prof.length; k++) {
    const [za, ya] = prof[k], [zb, yb] = prof[k + 1];
    T.quad(m, M, [-L / 2, ya, za], [L / 2, ya, za], [L / 2, yb, zb], [-L / 2, yb, zb], [0, (ya + yb) / 2 - y0 - hv * 0.4, (za + zb) / 2]);
  }
  const tris = THREE.ShapeUtils.triangulateShape(prof.map(([z, y]) => new THREE.Vector2(z, y)), []);
  for (const sx of [-1, 1]) for (const [a, b, c] of tris) {
    T.tri(o.gable ?? m, M, [sx * L / 2, prof[a][1], prof[a][0]], [sx * L / 2, prof[b][1], prof[b][0]], [sx * L / 2, prof[c][1], prof[c][0]], [sx, 0, 0]);
  }
  // raised ribs over the vault
  const nr = o.ribs ?? Math.max(3, Math.round(L / 1.1));
  for (let i = 0; i <= nr; i++) {
    const x = -L / 2 + 0.06 + ((L - 0.12) * i) / nr;
    for (let k = 1; k + 2 < prof.length; k++) {
      const [za, ya] = prof[k], [zb, yb] = prof[k + 1];
      const nz = (za + zb) / 2 / Math.max(0.01, r), ny = ((ya + yb) / 2 - y0) / Math.max(0.01, hv);
      const lift = 0.07;
      T.quad(rib, M, [x - 0.07, ya + ny * lift, za + nz * lift], [x + 0.07, ya + ny * lift, za + nz * lift], [x + 0.07, yb + ny * lift, zb + nz * lift], [x - 0.07, yb + ny * lift, zb + nz * lift], [0, ny, nz]);
    }
  }
  const apex = y0 + hv, nk = Math.max(1, o.kalasams ?? 5), kh = o.kalH ?? clamp(hv * 0.5, 0.5, 1.4);
  T.box(rib, M, -L * 0.48, apex - 0.05, -0.12, L * 0.48, apex + 0.1, 0.12);
  for (let k = 0; k < nk; k++) {
    const x = nk > 1 ? -L * 0.38 + (k * L * 0.76) / (nk - 1) : 0;
    T.inst('kalasam', M, x, apex + 0.08, 0, 0, kh * 0.62, kh, kh * 0.62, 'gold');
  }
  return apex + 0.08 + kh;
}

export interface CanopyOpts {
  /** width (x, across the front), depth (z), eave height, ridge rise */
  w: number; d: number; h: number; rise?: number;
  roof?: MatName; fascia?: MatName; post?: MatName;
  /** a low fence and gate across the front (default true) */
  fence?: boolean;
}
/** A steel-post canopy over an entrance (frame M, front to +z): posts, a shallow gabled sheet roof (ridge along z) and
 *  a deep painted fascia on the front gable. Returns the fascia's centre height and front z, for a board. */
export function canopy(T: Temple, M: THREE.Matrix4, o: CanopyOpts): { y: number; z: number } {
  const { w, d, h } = o, rise = o.rise ?? 1.1, post = o.post ?? 'darkSteel', roof = o.roof ?? 'steel';
  const nx = Math.max(2, Math.round(w / 3.4)), nz = Math.max(2, Math.round(d / 3.6));
  for (let i = 0; i <= nx; i++) for (const zs of [-1, 1]) {
    const x = -w / 2 + (w * i) / nx;
    T.box(post, M, x - 0.07, -0.5, zs * d / 2 - 0.07, x + 0.07, h, zs * d / 2 + 0.07);
  }
  for (let j = 1; j < nz; j++) for (const xs of [-1, 1]) {
    const z = -d / 2 + (d * j) / nz;
    T.box(post, M, xs * w / 2 - 0.07, -0.5, z - 0.07, xs * w / 2 + 0.07, h, z + 0.07);
  }
  // the roof: two slopes falling to the sides, eaves 0.5 m out
  const e = 0.5;
  for (const xs of [-1, 1]) {
    T.quad(roof, M, [xs * (w / 2 + e), h - 0.15, -d / 2 - e], [0, h + rise, -d / 2 - e], [0, h + rise, d / 2 + e], [xs * (w / 2 + e), h - 0.15, d / 2 + e], [xs * 0.4, 1, 0], true);
  }
  // the front fascia: a triangle-topped board on the gable
  const fz = d / 2 + e + 0.02, fm = o.fascia ?? 'paintYellow';
  T.quad(fm, M, [-w / 2 - e, h - 0.9, fz], [w / 2 + e, h - 0.9, fz], [w / 2 + e, h - 0.15, fz], [-w / 2 - e, h - 0.15, fz], [0, 0, 1], true);
  T.tri(fm, M, [-w / 2 - e, h - 0.15, fz], [w / 2 + e, h - 0.15, fz], [0, h + rise, fz], [0, 0, 1]);
  T.box('lamp', M, -w * 0.3, h - 0.98, fz - 0.1, w * 0.3, h - 0.9, fz);
  if (o.fence !== false) {
    // a low wall with an iron fence along the front, a gate in the middle
    for (const xs of [-1, 1]) {
      T.box('granite', M, xs * 1.8, -0.5, d / 2 - 0.15, xs * (w / 2), 0.9, d / 2 + 0.15);
      T.box('black', M, xs * 1.8, 0.9, d / 2 - 0.03, xs * (w / 2), 2.0, d / 2 + 0.03);
    }
    T.box('black', M, -1.8, 0, d / 2 - 0.03, 1.8, 2.3, d / 2 + 0.03);
  }
  return { y: h - 0.52, z: fz + 0.03 };
}

export interface GatewayOpts {
  /** opening width and height, pier width, wall thickness, total height to the parapet's top */
  w: number; h: number; pier?: number; thick?: number; top?: number;
  body?: MatName; trim?: MatName;
}
/** A painted gateway (torana) in a wall (frame M, front to +z): two piers with painted pilasters, a lintel, a cornice and
 *  a stucco parapet with a small shrine in the middle, painted figures at its corners and an iron gate. */
export function gateway(T: Temple, M: THREE.Matrix4, o: GatewayOpts) {
  const p = o.pier ?? 1.4, t = o.thick ?? 1.2, body = o.body ?? 'paintBlue', trim = o.trim ?? 'paintPink';
  const top = o.top ?? o.h + 3.2, x1 = o.w / 2 + p;
  for (const xs of [-1, 1]) {
    T.box(body, M, xs * o.w / 2, -1.5, -t / 2, xs * x1, o.h + 0.6, t / 2);
    T.box(trim, M, xs * (o.w / 2 + 0.15), 1.2, t / 2, xs * (o.w / 2 + 0.55), o.h, t / 2 + 0.06);
    T.box('paintGreen', M, xs * (o.w / 2 + 0.15), 0.3, t / 2, xs * (o.w / 2 + 0.55), 1.2, t / 2 + 0.06);
  }
  T.box(body, M, -o.w / 2, o.h, -t / 2, o.w / 2, o.h + 0.6, t / 2);
  T.frustum('paintYellow', M, 0, 0, o.h + 0.6, o.h + 1.0, 2 * x1, t, 2 * x1 + 0.6, t + 0.6, true);
  T.box('paintPink', M, -x1 - 0.3, o.h + 1.0, -t / 2 - 0.3, x1 + 0.3, o.h + 1.25, t / 2 + 0.3);
  // the parapet: a central shrine niche with a small wagon top, corner pavilions with figures
  const yb = o.h + 1.25, sh = top - yb;
  T.box('paintCyan', M, -1.3, yb, -0.35, 1.3, yb + sh * 0.62, 0.35);
  T.quad('paintBlue', M, [-0.9, yb + 0.2, 0.37], [0.9, yb + 0.2, 0.37], [0.9, yb + sh * 0.55, 0.37], [-0.9, yb + sh * 0.55, 0.37], [0, 0, 1]);
  T.inst('figure', M, -0.35, yb + 0.2, 0.42, 0, 0.42, 0.85, 0.3, 'paintGreen');
  T.inst('figure', M, 0.35, yb + 0.2, 0.42, 0, 0.42, 0.75, 0.3, 'darkGranite');
  T.inst('shala', M, 0, yb + sh * 0.62, 0, 0, 2.8, sh * 0.32, 0.8, 'paintPink');
  for (let k = -2; k <= 2; k++) T.inst('kalasam', M, k * 0.45, yb + sh * 0.62 + sh * 0.3, 0, 0, 0.16, 0.32, 0.16, 'gold');
  for (const xs of [-1, 1]) {
    T.inst('kuta', M, xs * (x1 - 0.5), yb, 0, 0, 0.9, 1.1, 0.8, 'paintPink');
    T.inst('figure', M, xs * (x1 - 1.5), yb, 0.2, 0, 0.55, 0.7, 0.4, 'white');
    T.inst('figure', M, xs * (x1 + 0.05), yb, 0.3, 0, 0.55, 0.9, 0.4, xs < 0 ? 'paintOrange' : 'paintBlue');
  }
  // the iron gate in the opening
  T.box('black', M, -o.w / 2, 0, -0.05, o.w / 2, o.h - 0.4, 0.05);
  T.box('lamp', M, -0.3, o.h - 0.35, t / 2 + 0.02, 0.3, o.h - 0.15, t / 2 + 0.2);
}

export interface GridOpts {
  /** length (x), width (z), floor height, roof top height */
  L: number; W: number; floor?: number; h: number;
  cols?: number; rows?: number;
  stone?: MatName; roof?: MatName;
  /** the middle of the roof has fallen in: the fraction of bays (in each direction) left open, with fallen slabs */
  fallen?: number;
  /** soot on what is left (a fire) */
  burnt?: boolean;
}
/** A granite pillared hall (frame M): plinth, a grid of pillars, beams, a kapota eave and a flat roof; with `fallen` the
 *  middle bays are open to the sky, their slabs lying broken among the pillars. */
export function pillarGrid(T: Temple, M: THREE.Matrix4, o: GridOpts) {
  const { L, W, h } = o, pl = o.floor ?? 0.9, st = o.stone ?? 'granite', roof = o.roof ?? 'stone';
  const nx = o.cols ?? Math.max(3, Math.round(L / 2.6)), nz = o.rows ?? Math.max(3, Math.round(W / 2.6));
  const roofY = h - 0.5;
  T.box(st, M, -L / 2, -1.5, -W / 2, L / 2, pl, W / 2);
  const fx = o.fallen ?? 0, gx = (L / 2) * fx, gz = (W / 2) * fx;
  const open = (x: number, z: number) => fx > 0 && Math.abs(x) < gx && Math.abs(z) < gz;
  const pm: MatName = o.burnt ? 'darkGranite' : st;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = -L / 2 + 0.7 + (i * (L - 1.4)) / (nx - 1), z = -W / 2 + 0.7 + (j * (W - 1.4)) / (nz - 1);
    // in the collapsed bays every third pillar has gone down with the roof
    if (open(x, z) && (i + 2 * j) % 3 === 0) continue;
    T.inst('pillar', M, x, pl, z, 0, 0.55, (open(x, z) ? 0.8 : 1) * (roofY - pl - 0.35), 0.55, open(x, z) ? 'darkGranite' : pm);
  }
  // the roof in one slab per bay; with `fallen`, the bays inside a ragged ellipse are gone, their slabs lying broken
  // and tilted among the pillars on a soot-black floor
  const bx = (L - 1.4) / (nx - 1), bz = (W - 1.4) / (nz - 1);
  const holes: [number, number][] = [];
  for (let i = -1; i < nx; i++) for (let j = -1; j < nz; j++) {
    const x0 = i < 0 ? -L / 2 : -L / 2 + 0.7 + i * bx, x1 = i === nx - 1 ? L / 2 : -L / 2 + 0.7 + (i + 1) * bx;
    const z0 = j < 0 ? -W / 2 : -W / 2 + 0.7 + j * bz, z1 = j === nz - 1 ? W / 2 : -W / 2 + 0.7 + (j + 1) * bz;
    if (x1 - x0 < 0.05 || z1 - z0 < 0.05) continue;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const r = fx > 0 ? Math.hypot(cx / Math.max(1, gx), cz / Math.max(1, gz)) : 9;
    if (r < 0.75 + 0.45 * T.rand()) { holes.push([cx, cz]); continue; }
    T.box(o.burnt && r < 1.4 ? 'darkGranite' : 'granite', M, x0, roofY - 0.35, z0, x1, roofY, z1, true);
    T.box(o.burnt && r < 1.25 ? 'darkGranite' : roof, M, x0, roofY, z0, x1, h, z1);
  }
  if (holes.length) {
    for (const [cx, cz] of holes) {
      if (T.rand() < 0.35) continue;
      const a = T.rand() * Math.PI, tilt = 0.2 + 0.5 * T.rand();
      const S = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationZ(tilt)).setPosition(cx, pl + 0.5 + T.rand() * 0.6, cz);
      T.box(T.rand() < 0.4 ? 'darkGranite' : 'stone', M.clone().multiply(S), -bx * 0.45, -0.18, -bz * 0.4, bx * 0.45, 0.18, bz * 0.4);
    }
    T.box('black', M, -gx, pl, -gz, gx, pl + 0.05, gz);
  }
  T.frustum(st, M, 0, 0, roofY - 0.3, roofY + 0.02, L + 0.05, W + 0.05, L + 0.8, W + 0.8, false);
}

/** A sloped sheet roof on posts (a long covered queue or work shed) over a rectangle in frame M, falling to -z. */
export function shed(T: Temple, M: THREE.Matrix4, L: number, W: number, h: number, o: { roof?: MatName; post?: MatName; fall?: number } = {}) {
  const post = o.post ?? 'darkSteel', roof = o.roof ?? 'steel', fall = o.fall ?? 0.9;
  const nx = Math.max(2, Math.round(L / 4)), nz = Math.max(1, Math.round(W / 6));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const x = -L / 2 + (L * i) / nx, z = -W / 2 + (W * j) / nz;
    T.box(post, M, x - 0.08, -0.5, z - 0.08, x + 0.08, h - (fall * (W / 2 - z)) / W, z + 0.08);
  }
  T.quad(roof, M, [-L / 2 - 0.3, h - fall, -W / 2 - 0.4], [L / 2 + 0.3, h - fall, -W / 2 - 0.4], [L / 2 + 0.3, h, W / 2 + 0.4], [-L / 2 - 0.3, h, W / 2 + 0.4], [0, 1, 0.1], true);
}

// --------------------------------------------------------------------------------------------- gates

export interface Crossing { p: V2; n: V2; t: V2; edge: number }
/** Where mapped lines (roads, paths) cross the edges of a ring: the point, the edge's outward normal and direction. */
export function crossings(ringIn: V2[], lines: V2[][]): Crossing[] {
  const out: Crossing[] = [];
  const r = ringIn.length > 2 && Math.hypot(ringIn[0][0] - ringIn[ringIn.length - 1][0], ringIn[0][1] - ringIn[ringIn.length - 1][1]) < 1e-6 ? ringIn.slice(0, -1) : ringIn;
  // orientation of the ring (sign of its area) gives the outward side of each edge
  let A = 0;
  for (let i = 0; i < r.length; i++) A += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  const s = A > 0 ? 1 : -1;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez);
    if (L < 1e-6) continue;
    const t: V2 = [ex / L, ez / L], n: V2 = s > 0 ? [t[1], -t[0]] : [-t[1], t[0]];
    for (const line of lines) for (let k = 0; k + 1 < line.length; k++) {
      const c = line[k], d = line[k + 1], fx = d[0] - c[0], fz = d[1] - c[1];
      const den = ex * fz - ez * fx;
      if (Math.abs(den) < 1e-9) continue;
      const u = ((c[0] - a[0]) * fz - (c[1] - a[1]) * fx) / den, v = ((c[0] - a[0]) * ez - (c[1] - a[1]) * ex) / den;
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      out.push({ p: [a[0] + ex * u, a[1] + ez * u], n, t, edge: i });
    }
  }
  return out;
}

// --------------------------------------------------------------------------------------------- tank fittings

/** The bank profile tank() in _dravidian.ts builds on a ring: water's edge d0 (inside the ring), the top of the steps
 *  dw (where the walkway starts), the parapet's inner face -pt; heights from the water level yw. */
export interface BankOpts { y0?: number; width: number; walk?: number; thick?: number; rise?: number; parapet?: number }
function bankProfile(o: BankOpts) {
  const walk = o.walk ?? 2, pt = o.thick ?? 0.32, run = Math.max(1, o.width - walk - pt);
  return { yw: (o.y0 ?? 0) + 0.03, rise: o.rise ?? 1.6, pt, walk, run, d0: -(run + walk + pt), dw: -(walk + pt), ph: o.parapet ?? 0.9 };
}

/** Steel handrails down the steps of a tank built by tank() with the same options: on every edge whose outward normal
 *  passes `want`, one rail at each fraction `at` of the edge's length (posts at both ends and the middle). */
export function stepRails(T: Temple, ringIn: V2[], o: BankOpts & { at?: number[]; want?: (n: V2) => boolean; mat?: MatName }) {
  const ring = ccw(ringIn), b = bankProfile(o), m = o.mat ?? 'darkSteel', I = new THREE.Matrix4();
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], c = ring[(i + 1) % ring.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (L < b.run * 2 + 6) continue;
    const n = outward(a, c, 1);
    if (o.want && !o.want(n)) continue;
    const t: V2 = [(c[0] - a[0]) / L, (c[1] - a[1]) / L];
    for (const f of o.at ?? [0.5]) {
      const s = L * f;
      if (s < b.run + 2 || s > L - b.run - 2) continue;
      const P = (d: number, y: number): V3 => [a[0] + t[0] * s + n[0] * d, y, a[1] + t[1] * s + n[1] * d];
      const da = b.d0 + 0.25, db = b.dw - 0.15;
      const ya = b.yw + (b.rise * (da - b.d0)) / b.run, yb = b.yw + b.rise;
      T.segment(m, I, P(da, ya + 0.9), P(db, yb + 0.9), 0.06);
      for (const k of [0, 0.5, 1]) {
        const d = da + (db - da) * k, y = ya + (yb - ya) * k, q = P(d, y);
        T.box(m, I, q[0] - 0.04, y - 0.05, q[2] - 0.04, q[0] + 0.04, y + 0.9, q[2] + 0.04);
      }
    }
  }
}

/** White posts standing in the parapet of a tank built by tank() with the same options, every `every` metres and at
 *  the corners, a little taller than the parapet (the pillared kavi parapets of Chennai's temple tanks); none where
 *  skip(p) is true (a gate). */
export function parapetPosts(T: Temple, ringIn: V2[], o: BankOpts & { every?: number; mat?: MatName; skip?: (p: V2) => boolean }) {
  const ring = ccw(ringIn), b = bankProfile(o), m = o.mat ?? 'white', I = new THREE.Matrix4();
  const d = -b.pt / 2 + 0.02, y0 = b.yw + b.rise - 0.05, y1 = b.yw + b.rise + b.ph + 0.28;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], c = ring[(i + 1) % ring.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (L < 1) continue;
    const n = outward(a, c, 1), t: V2 = [(c[0] - a[0]) / L, (c[1] - a[1]) / L];
    const k = Math.max(1, Math.round(L / (o.every ?? 4.5)));
    for (let j = 0; j < k; j++) {
      const s = (L * j) / k, x = a[0] + t[0] * s + n[0] * d, z = a[1] + t[1] * s + n[1] * d;
      if (o.skip?.([x, z])) continue;
      T.box(m, I, x - 0.24, y0, z - 0.24, x + 0.24, y1, z + 0.24);
      T.box(m, I, x - 0.3, y1, z - 0.3, x + 0.3, y1 + 0.1, z + 0.3);
    }
  }
}

export interface PavilionOpts {
  x: number; z: number; face: number;
  /** the water level (feature.y - lm.ground) */
  y0?: number;
  /** platform side, pavilion width (x) and depth (z), platform top and roof top above the water */
  size: number; w: number; d: number; base?: number; top?: number;
  cols?: number; rows?: number;
  /** pillar colour and the colour of the band painted round their lower part (null: none) */
  pillar?: MatName; band?: MatName | null;
  platform?: MatName; roof?: MatName; parapet?: MatName;
}
/** A flat-roofed pillared pavilion on a plain platform in a tank (a central mandapam without a tower): the platform,
 *  a grid of pillars with a painted lower band, beams, a flat roof with a cornice and a low parapet, a lamp inside.
 *  Returns its top. */
export function tankPavilion(T: Temple, o: PavilionOpts): number {
  const M = new THREE.Matrix4().makeRotationY(o.face).setPosition(o.x, o.y0 ?? 0, o.z);
  const s = o.size, w = o.w, d = o.d, base = o.base ?? 1.4, top = o.top ?? base + 3.6;
  const cols = o.cols ?? 5, rows = o.rows ?? 5, pw = 0.38, roofY = top - 0.55;
  T.box(o.platform ?? 'weathered', M, -s / 2, -1.5, -s / 2, s / 2, base, s / 2);
  T.box('stone', M, -s / 2 - 0.08, base - 0.18, -s / 2 - 0.08, s / 2 + 0.08, base, s / 2 + 0.08);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const x = -w / 2 + pw / 2 + (i * (w - pw)) / (cols - 1), z = -d / 2 + pw / 2 + (j * (d - pw)) / (rows - 1);
    T.inst('pillar', M, x, base, z, 0, pw, roofY - base - 0.3, pw, o.pillar ?? 'lime');
    if (o.band !== null) T.box(o.band ?? 'templeRed', M, x - pw / 2 - 0.03, base, z - pw / 2 - 0.03, x + pw / 2 + 0.03, base + (roofY - base) * 0.42, z + pw / 2 + 0.03);
  }
  T.box(o.roof ?? 'stone', M, -w / 2 - 0.1, roofY - 0.3, -d / 2 - 0.1, w / 2 + 0.1, roofY, d / 2 + 0.1, true);
  T.frustum(o.roof ?? 'stone', M, 0, 0, roofY - 0.05, roofY + 0.22, w + 0.2, d + 0.2, w + 0.75, d + 0.75, true);
  const pr = o.parapet ?? 'offwhite', e = (w + 0.75) / 2, f = (d + 0.75) / 2, h = top - roofY - 0.22;
  for (const zs of [-1, 1]) T.box(pr, M, -e, roofY + 0.22, zs * f - (zs > 0 ? 0.22 : 0), e, roofY + 0.22 + h, zs * f + (zs < 0 ? 0.22 : 0));
  for (const xs of [-1, 1]) T.box(pr, M, xs * e - (xs > 0 ? 0.22 : 0), roofY + 0.22, -f, xs * e + (xs < 0 ? 0.22 : 0), roofY + 0.22 + h, f);
  T.box('lamp', M, -0.3, roofY - 0.42, -0.3, 0.3, roofY - 0.3, 0.3, true);
  return top;
}

/** An earthen bund sloping down outside a tank's parapet (tank() on the same ring): from the walkway's level y just
 *  outside the parapet, down by `drop` over `width` metres. On low ground it hides the bank's outer wall below the
 *  parapet, as the earth of a real tank bund does; on high ground it sinks into the terrain. */
export function bund(T: Temple, ringIn: V2[], o: { y: number; drop: number; width: number; mat?: MatName }) {
  const ring = ccw(ringIn), a = offsetRing(ring, 0.06), b = offsetRing(ring, 0.06 + o.width), m = o.mat ?? 'boulder';
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length, n = outward(ring[i], ring[j], 1);
    T.soup.quad(m, [a[i][0], o.y, a[i][1]], [a[j][0], o.y, a[j][1]], [b[j][0], o.y - o.drop, b[j][1]], [b[i][0], o.y - o.drop, b[i][1]], [n[0] * 0.5, 1, n[1] * 0.5]);
  }
}

// --------------------------------------------------------------------------------------------- terrain banks

export interface TerrainBankOpts {
  /** the bank's width outside the water's edge (steps, walkway and parapet), the walkway's width, the parapet's height
   *  and thickness (m) */
  width: number; walk?: number; parapet?: number; thick?: number;
  /** steps from the water line to the walkway; the walkway's least rise over the water line and its height over the
   *  ground just outside the bank (it takes the larger) */
  steps?: number; minRise?: number; above?: number;
  /** spacing of the profile stations along the edges (m) */
  station?: number;
  /** width of the earthen slope outside the parapet (0 = none) */
  slope?: number;
  stone?: MatName; kavi?: boolean;
  /** lamp posts on the walkway every so many metres (0 = none) */
  lamps?: number;
  /** leave the parapet out where this is true (a building on the bank) */
  skip?: (p: V2) => boolean;
}
/**
 * Stepped banks round a mapped water ring that follow the record's terrain grid (kit.groundAt). The steps' foot sits on
 * the water line where the tiles draw it (the ground at the water's edge), the walkway takes the larger of a least rise
 * over the water and a height over the ground just outside, the parapet (kavi striped) rides on the walkway and an
 * earthen slope falls from it to the ground. Profiles are taken at stations along each edge, so everything bends with
 * the terrain. Returns the walkway's height at a point (from the nearest edge).
 */
export function terrainBank(T: Temple, kit: Kit, lm: Landmark, waterIn: V2[], o: TerrainBankOpts): (p: V2) => number {
  const ring = ccw(waterIn), N = ring.length;
  const W = o.width, wk = o.walk ?? 2, pt = o.thick ?? 0.32, ph = o.parapet ?? 1.0, n = o.steps ?? 14;
  const run = Math.max(1, W - wk - pt), minRise = o.minRise ?? 1.8, above = o.above ?? 1.2, st = o.stone ?? 'granite';
  const slope = o.slope ?? 9, station = o.station ?? 12;
  const g = (p: V2) => kit.groundAt(lm, p[0], p[1]);
  const mit: V2[] = [];
  for (let i = 0; i < N; i++) {
    const na = outward(ring[(i - 1 + N) % N], ring[i], 1), nb = outward(ring[i], ring[(i + 1) % N], 1);
    const k = 1 / Math.max(0.2, 1 + na[0] * nb[0] + na[1] * nb[1]);
    mit.push([(na[0] + nb[0]) * k, (na[1] + nb[1]) * k]);
  }
  const at = (i: number, u: number, d: number): V2 => {
    const j = (i + 1) % N;
    const ax = ring[i][0] + mit[i][0] * d, az = ring[i][1] + mit[i][1] * d;
    const bx = ring[j][0] + mit[j][0] * d, bz = ring[j][1] + mit[j][1] * d;
    return [ax + (bx - ax) * u, az + (bz - az) * u];
  };
  const heights = (i: number, u: number) => {
    const foot = g(at(i, u, 0)) + 0.03, out = g(at(i, u, W + 1.5));
    return { foot, walk: Math.max(foot + minRise, out + above) };
  };
  type P = { d: number; y: number; m: MatName };
  const profile = (i: number, u: number, open: boolean): P[] => {
    const { foot, walk } = heights(i, u), rise = walk - foot;
    const p: P[] = [{ d: 0, y: foot, m: st }];
    for (let k = 0; k < n; k++) {
      const y = foot + (rise * (k + 1)) / n;
      p.push({ d: (run * k) / n, y, m: st }, { d: (run * (k + 1)) / n, y, m: st });
    }
    if (open) {
      p.push({ d: W + 0.06, y: walk, m: 'stone' });
    } else {
      p.push({ d: W - pt, y: walk, m: 'stone' }, { d: W - pt, y: walk + ph, m: 'lime' }, { d: W + 0.04, y: walk + ph, m: 'offwhite' },
        { d: W + 0.04, y: walk - 0.05, m: 'lime' }, { d: W + 0.06, y: walk - 0.05, m: 'boulder' });
    }
    if (slope > 0) p.push({ d: W + 0.06 + slope, y: g(at(i, u, W + 0.06 + slope)) - 0.4, m: 'boulder' });
    return p;
  };
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, L = Math.hypot(ring[j][0] - ring[i][0], ring[j][1] - ring[i][1]);
    if (L < 0.5) continue;
    const en = outward(ring[i], ring[j], 1), t: V2 = [(ring[j][0] - ring[i][0]) / L, (ring[j][1] - ring[i][1]) / L];
    const k = Math.max(1, Math.ceil(L / station));
    for (let s = 0; s < k; s++) {
      const u0 = s / k, u1 = (s + 1) / k;
      const open = !!o.skip?.(at(i, (u0 + u1) / 2, W - pt / 2));
      const A = profile(i, u0, open), B = profile(i, u1, open);
      for (let q = 0; q + 1 < A.length; q++) {
        const a0 = at(i, u0, A[q].d), a1 = at(i, u0, A[q + 1].d), b0 = at(i, u1, B[q].d), b1 = at(i, u1, B[q + 1].d);
        const dd = A[q + 1].d - A[q].d, dy = A[q + 1].y - A[q].y;
        T.soup.quad(A[q + 1].m, [a0[0], A[q].y, a0[1]], [b0[0], B[q].y, b0[1]], [b1[0], B[q + 1].y, b1[1]], [a1[0], A[q + 1].y, a1[1]],
          [-dy * en[0], dd, -dy * en[1]]);
      }
    }
    // red kavi stripes on both faces of the parapet, every 2.8 m
    if (o.kavi !== false) {
      const ks = Math.max(1, Math.round(L / 2.8));
      for (let q = 0; q < ks; q++) {
        const u = (q + 0.5) / ks, du = 0.6 / L;
        if (o.skip?.(at(i, u, W - pt / 2))) continue;
        const ya = heights(i, u - du).walk, yb = heights(i, u + du).walk;
        for (const [d, sg] of [[W - pt - 0.02, -1], [W + 0.06, 1]] as [number, number][]) {
          const p0 = at(i, u - du, d), p1 = at(i, u + du, d);
          T.soup.quad('templeRed', [p0[0], ya + 0.08, p0[1]], [p1[0], yb + 0.08, p1[1]], [p1[0], yb + ph - 0.1, p1[1]], [p0[0], ya + ph - 0.1, p0[1]], [sg * en[0], 0, sg * en[1]]);
        }
      }
    }
    // lamp posts on the walkway
    if (o.lamps && o.lamps > 0) {
      const kl = Math.max(1, Math.round(L / o.lamps));
      for (let q = 0; q < kl; q++) {
        const u = (q + 0.5) / kl, p = at(i, u, W - pt - wk * 0.35), y = heights(i, u).walk;
        if (o.skip?.(p)) continue;
        T.soup.post('darkSteel', p[0], p[1], y, y + 4.6, 0.08, 0.06, 4);
        T.soup.box('lamp', p[0] - en[0] * 0.35, y + 4.5, p[1] - en[1] * 0.35, 0.36, 0.22, 0.36);
      }
    }
    void t;
  }
  return (p: V2) => {
    let best = Infinity, bi = 0, bu = 0;
    for (let i = 0; i < N; i++) {
      const a = ring[i], b = ring[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
      const u = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
      const dist = Math.hypot(p[0] - a[0] - dx * u, p[1] - a[1] - dz * u);
      if (dist < best) { best = dist; bi = i; bu = u; }
    }
    return heights(bi, bu).walk;
  };
}
