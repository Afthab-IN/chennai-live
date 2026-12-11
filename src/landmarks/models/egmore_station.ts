// Chennai Egmore, the South Indian Railway terminus on Gandhi Irwin Road. The heritage station building was designed
// by Henry Irwin and E. C. Bird and built by T. Samynada Pillai of Bangalore: work began in September 1905 and it
// opened on 11 June 1908 (Rs 17 lakh). Indo-Saracenic with Dravidian details (an early Madras use of concrete),
// extended in 1930 and 1980. Today it is painted brick red with white dressings: two storeys of arcades with cusped
// window heads, a white sunshade on brackets between the floors, a white cornice and crested parapet, square towers
// with white domes, and a great arched gable with a white half dome over the entrance porch (the SIR crest is on it).
// Behind it the train shed is three spans of pitched roofs with arched, glazed lunettes on the gable ends, with a row
// of red brick piers along its north side.
//
// MAPPED (OSM, read from the record at build time):
//  - the station building w209558519 (building=train_station) with its two porch projections and the set-back east
//    wing, its west wing w209558528 (the west end of the same facade) and the train shed roof w209558533
//    (building=roof); together they are the site ring, and the building is the part on the road side of the shed;
//  - the platforms (railway=platform lines) the canopies stand on, paired into islands: 1 and 2 (w604135756,
//    w1534811834), 3 and 4 (w1534811833, w1534811828), 5 and 6 (w209558520, w1534822090), 7 and 8 (w209558522,
//    w1534822088), 9 and 10 (w209558524, w1534822091), 12 and its unnamed face (w1534822092, w1534811831);
//  - the west foot overbridge w209558529 (man_made=bridge) and the east covered overbridge w209558523
//    (building=concourse, bridge=yes), with the 12 mapped stair flights (highway=steps) that drop from them;
//  - the rails (16 lines) only keep columns, piers and trestles clear of the tracks; the tiles draw the track.
// ILLUSTRATED: storey heights (13 m to the parapet, Google 2.5D gives 13.5 m), bay rhythm, the tower and dome
// positions (from the Google satellite view: a tower pair about 5 m east of where the west wing meets the 1908
// block, a pair beside the east porch and one at the east step, the half dome behind the central porch; the west
// wing's own end is a plain quoined corner, as in the photographs), tower and dome heights, the shed's span widths,
// eaves and ridge (Google 2.5D: 11 m), canopy lengths and heights, the footbridge deck height, roofs and colours.
// Sources: Wikipedia "Chennai Egmore railway station"; S. Muthiah / V. Sriram, "Chennai landmark: the Egmore
// station" (sriramv.com, 2014); Wikimedia Commons photographs of the facade, shed and platforms (2008 to 2025).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Parts, archShape, rng, type V2 } from './_towers';
import {
  type Edge, type Plan, band, chhatri, clean, domeProf, edgesOf, finial, lathe, parapet, pilasters, rect, roof, shaft,
} from './_heritage';
import {
  Tris, bounds, clipAxis, cresting, cuspedArch, despike, ellipseArch, halfDome, lineDist, openingsBy, wallsBy, zAt,
} from './_saracenic';

const SHED = 'w209558533';
const WEST_WING = 'w209558528'; // the west end of the same facade, joined to the site ring
const FOB_WEST = 'w209558529';
const FOB_EAST = 'w209558523';
// platform faces paired into islands (OSM ids); the main platform 4 is bounded by the building inside the shed
const ISLANDS: [string, string][] = [
  ['w1534811828', 'w1534811833'], // 4 and 3 (west of the shed)
  ['w209558520', 'w1534822090'],  // 5 and 6
  ['w209558522', 'w1534822088'],  // 7 and 8
  ['w209558524', 'w1534822091'],  // 9 and 10
  ['w1534811831', 'w1534822092'], // the suburban island: 12 and its unnamed face
  ['w1534811834', 'w604135756'],  // bay platforms 2 and 1
];
const CANOPY_X: [number, number] = [-240, 225]; // illustrated canopy reach along the platforms (model x)

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = 'egmore_station';
  const P = new Parts(kit);
  const T = new Tris();
  const rand = rng(1908);
  const g0 = lm.ground;
  const yOf = (f?: LocalFeature) => (f?.y !== undefined ? f.y - g0 : 0);

  // ------------------------------------------------------------------ mapped outlines
  const shedF = kit.feature(lm, SHED);
  const sb = shedF?.ring?.length ? bounds(shedF.ring) : { x0: -88.1, x1: 96.3, z0: -34.2, z1: 15.0, cx: 4, cz: -9.6 };
  const ZB = sb.z1; // the building's platform-side wall is the shed's road-side edge
  // the station building with its west wing: the site ring clipped to the road side of the shed (the shed's own
  // strip along the cut line doubles back on itself and is dropped)
  const union = clean(kit.ringLocal(lm));
  let bld: V2[] = rect(-88, ZB, 68, ZB + 20.5);
  if (union.length >= 3) {
    const r = despike(clean(clipAxis(union, 1, ZB - 0.05, true)));
    if (r.length >= 4 && bounds(r).z1 - bounds(r).z0 > 10) bld = r;
  }
  // facade lines: edges facing the road, grouped by depth; the longest group is the main facade
  const fronts: { z: number; x0: number; x1: number }[] = [];
  for (let i = 0; i < bld.length; i++) {
    const a = bld[i], b = bld[(i + 1) % bld.length];
    if (Math.abs(a[1] - b[1]) < 0.8 && Math.min(a[1], b[1]) > ZB + 3) fronts.push({ z: (a[1] + b[1]) / 2, x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]) });
  }
  let ZF = ZB + 20.7, best = 0;
  for (const f of fronts) {
    const grp = fronts.filter((g) => Math.abs(g.z - f.z) < 1);
    const L = grp.reduce((s, g) => s + g.x1 - g.x0, 0);
    if (L > best) { best = L; ZF = grp.reduce((s, g) => s + g.z * (g.x1 - g.x0), 0) / L; }
  }
  const porches = fronts.filter((f) => f.z > ZF + 3).sort((a, b) => a.x0 - b.x0);
  const cp = porches[0] ?? { x0: -22.6, x1: -8.0, z: ZF + 8.3 };    // the central (main) entrance porch
  const ep = porches[1] ?? { x0: 25.7, x1: 40.1, z: ZF + 8.3 };     // the east porch
  const X0 = Math.min(...bld.map((p) => p[0])), X1 = Math.max(...bld.map((p) => p[0]));
  const eastWing = fronts.filter((f) => f.z < ZF - 3).sort((a, b) => b.x1 - b.x0 - (a.x1 - a.x0))[0];
  const XS = eastWing ? eastWing.x0 : X1 - 20;                         // where the east wing steps back
  // the west wing ends where the 1908 block begins; its own west end is a plain corner (no tower in the photographs)
  const wingF = kit.feature(lm, WEST_WING);
  const XJ = wingF?.ring?.length ? Math.min(X0 + 60, Math.max(X0, Math.max(...wingF.ring.map((p) => p[0])))) : X0;
  // main block: the ring with the porches cut back to the facade line
  const plan: Plan = { outer: clean(bld.map((p): V2 => (p[1] > ZF + 3 ? [p[0], ZF] : p)), 0.5), holes: [] };
  const GX = (cp.x0 + cp.x1) / 2;

  // the rails (only to keep supports clear of the tracks)
  const rails = kit.features(lm, 'rail').map((f) => f.line ?? []).filter((l) => l.length >= 2);
  const clear = (p: V2, d = 2.6) => lineDist(p, rails) >= d;

  // ------------------------------------------------------------------ the station building
  const H = 12.0, F1 = 6.0;
  const back = (e: Edge) => e.n[1] < -0.7;          // the platform side (towards the shed)
  wallsBy(T, plan, -1.5, H, (e) => (back(e) ? 'cream' : 'red'));
  band(P, 'stone', plan, -1.5, 0.6, 0.25);
  band(P, 'white', plan, F1, F1 + 0.35, 1.0, true);  // the sunshade on its brackets
  band(P, 'red', plan, F1 + 0.35, F1 + 0.9, 0.3);
  band(P, 'white', plan, F1 + 1.25, F1 + 1.4, 0.12); // sill course
  band(P, 'white', plan, H - 0.5, H, 0.45);
  parapet(P, 'white', 'white', plan, H, 0.9, 0.35);
  roof(P, 'sand', plan, H + 0.05, 0.3);
  const es = edgesOf(plan.outer);
  const towers: { x: number; z: number; a: number; top: number; r: number; dh: number }[] = [
    { x: XJ + 5.0, z: ZF - 1.8, a: 3.3, top: 17.0, r: 2.9, dh: 3.5 },  // the west pair, the 1908 block's end towers
    { x: XJ + 5.0, z: ZB + 3.6, a: 3.3, top: 17.0, r: 2.9, dh: 3.5 },
    { x: ep.x0 - 6.2, z: ZF - 2.0, a: 3.3, top: 16.6, r: 2.9, dh: 3.4 }, // beside the east porch
    { x: ep.x0 - 6.2, z: ZB + 2.3, a: 3.3, top: 16.6, r: 2.9, dh: 3.4 },
    { x: XS - 2.6, z: ZF - 2.8, a: 3.2, top: 14.8, r: 2.7, dh: 3.0 },   // at the east step
    { x: XS - 2.6, z: ZB + 2.6, a: 3.2, top: 14.8, r: 2.7, dh: 3.0 },
  ];
  const inTower = (p: V2, pad = 0.6) => towers.some((t) => Math.abs(p[0] - t.x) < t.a + pad && Math.abs(p[1] - t.z) < t.a + pad);
  const behind = (p: V2, q: { x0: number; x1: number }, pad = 0.8) => p[0] > q.x0 - pad && p[0] < q.x1 + pad && Math.abs(p[1] - ZF) < 1.5;
  const gableZone = (p: V2) => Math.abs(p[0] - GX) < 8.6 && Math.abs(p[1] - ZF) < 1.5;
  // ground floor arcade (cusped arches in white surrounds), first floor windows in threes
  const arc = cuspedArch(3.0, 4.4, 5, 1.2), arcF = cuspedArch(3.6, 4.75, 5, 1.2);
  openingsBy(P, rand, es, arc, { y: 0.7, bay: 5.6, w: 3.0, lit: 0.6, frame: arcF, fy: 0.6, skip: (p) => inTower(p) || behind(p, cp) || behind(p, ep) });
  const win = cuspedArch(1.25, 3.3, 3, 1.25), winF = cuspedArch(1.6, 3.55, 3, 1.25);
  openingsBy(P, rand, es, win, { y: F1 + 1.25, bay: 5.6, w: 1.25, group: 3, gap: 1.65, lit: 0.35, frame: winF, fy: F1 + 1.12, skip: (p) => inTower(p) || gableZone(p) });
  pilasters(P, 'brick', es.filter((e) => !back(e)), { y0: 0.6, y1: H - 0.5, w: 0.7, bay: 5.6, minLen: 6, skip: (p) => inTower(p, 0.2) });
  cresting(T, 'white', es, H + 1.1, { h: 0.55, w: 0.42, pitch: 0.9, out: 0.1, skip: (p) => inTower(p, 0.3) || gableZone(p) });

  // the west wing: its weathered brown terrace (as in the satellite view) and white quoins on the plain west corners
  if (XJ - X0 > 6) {
    const wp: Plan = { outer: rect(X0 + 0.35, ZB + 0.35, XJ - 0.3, ZF - 0.35), holes: [] };
    roof(P, 'weathered', wp, H + 0.1);
    for (const z of [ZF, ZB]) {
      const c = bld.reduce((m, q) => (Math.hypot(q[0] - X0, q[1] - z) < Math.hypot(m[0] - X0, m[1] - z) ? q : m), bld[0]);
      if (Math.hypot(c[0] - X0, c[1] - z) < 3) P.box('white', c[0] - 0.4, 0.6, c[1] - 0.4, c[0] + 0.4, H - 0.5, c[1] + 0.4);
    }
  }

  // the central hall roof (grey sheeting between the west towers and the towers by the east porch)
  {
    const xa = XJ + 8.6, xb = ep.x0 - 9.8, za = ZB + 0.6, zb = ZF - 0.6, zm = (za + zb) / 2;
    if (xb - xa > 6) {
      T.quad('steel', [xa, H + 0.2, za], [xb, H + 0.2, za], [xb, H + 1.9, zm], [xa, H + 1.9, zm], [0, 1, -1]);
      T.quad('steel', [xa, H + 0.2, zb], [xb, H + 0.2, zb], [xb, H + 1.9, zm], [xa, H + 1.9, zm], [0, 1, 1]);
      T.triF('steel', [xa, H + 0.2, za], [xa, H + 0.2, zb], [xa, H + 1.9, zm], [-1, 0, 0]);
      T.triF('steel', [xb, H + 0.2, za], [xb, H + 0.2, zb], [xb, H + 1.9, zm], [1, 0, 0]);
    }
  }

  // porches: one tall storey of arches with a balustraded terrace on top
  const porch = (q: { x0: number; x1: number; z: number }, main: boolean) => {
    const pp: Plan = { outer: rect(q.x0, ZF - 0.2, q.x1, q.z), holes: [] };
    const ph = main ? 7.4 : 7.0;
    const pe = edgesOf(pp.outer).filter((e) => e.n[1] > -0.7);
    wallsBy(T, pp, -1.5, ph, (e) => (e.n[1] < -0.7 ? null : 'red'));
    band(P, 'stone', pp, -1.5, 0.5, 0.2);
    band(P, 'white', pp, ph - 0.6, ph, 0.35);
    parapet(P, 'white', 'white', pp, ph, 1.0, 0.3);
    roof(P, 'sand', pp, ph + 0.05, 0.25);
    const big = cuspedArch(3.3, 5.3, 5, 1.2), bigF = cuspedArch(4.0, 5.7, 5, 1.2);
    openingsBy(P, rand, pe, big, { y: 0.5, bay: 4.6, w: 3.3, lit: 0.8, frame: bigF, fy: 0.4, margin: 0.5, minLen: 3.5 });
    pilasters(P, 'white', pe, { y0: 0.5, y1: ph - 0.6, w: 0.35, bay: 4.6, out: 0.12, margin: 0.5, minLen: 4, ends: true });
    // the balustrade's corner posts
    for (const [x, z] of [[q.x0, q.z], [q.x1, q.z]] as const) P.box('white', x - 0.45, ph, z - 0.45, x + 0.45, ph + 1.6, z + 0.45);
  };
  porch(cp, true);
  porch(ep, false);

  // the great gable over the central porch, its flanking piers with chhatris, and the white half dome behind it
  {
    const gz = ZF + 0.35, gw = 7.6, gs = H + 1.0;
    const g = new THREE.Shape();
    g.moveTo(-gw / 2, 0); g.lineTo(gw / 2, 0); g.lineTo(gw / 2, gs - H);
    for (let i = 1; i < 12; i++) { const t = (i / 12) * Math.PI; g.lineTo((gw / 2) * Math.cos(t), gs - H + (gw / 2) * Math.sin(t)); }
    g.lineTo(-gw / 2, gs - H); g.closePath();
    P.shape('white', g, GX, H, gz, 0, 1);
    P.shape('white', g, GX, H, gz - 0.6, Math.PI, 1);
    P.box('white', GX - gw / 2, H, gz - 0.6, GX - gw / 2 + 0.05, gs, gz);
    P.box('white', GX + gw / 2 - 0.05, H, gz - 0.6, GX + gw / 2, gs, gz);
    // recessed inner arch, the crest medallion and a loggia of three lights below it
    P.shape('offwhite', archShape(gw - 1.6, gs - H + (gw - 1.6) / 2 - 0.2, 1, 8), GX, H + 0.2, gz + 0.05, 0, 1);
    P.add('red', new THREE.CircleGeometry(1.15, 14).translate(GX, gs + 1.2, gz + 0.1));
    P.add('gold', new THREE.RingGeometry(1.15, 1.35, 14).translate(GX, gs + 1.2, gz + 0.11));
    for (const o of [-4.8, -2.4, 0, 2.4, 4.8]) P.shape(rand() < 0.6 ? 'windowLit' : 'darkGlass', cuspedArch(1.5, 3.4, 3, 1.25), GX + o, F1 + 1.4, ZF + 0.08, 0);
    // the half dome on a low drum, its face closed behind the gable, and the lotus crown at its apex
    const R = 7.2, dh = 6.6, db = H + 0.9, dz = gz - 0.25;
    P.add('white', new THREE.CylinderGeometry(R + 0.15, R + 0.15, db - H, 14, 1, true, Math.PI / 2, Math.PI).translate(GX, (H + db) / 2, dz));
    P.add('offwhite', new THREE.CylinderGeometry(R + 0.35, R + 0.35, 0.45, 14, 1, true, Math.PI / 2, Math.PI).translate(GX, db - 0.1, dz));
    halfDome(P, 'white', GX, db, dz, R, dh, 0, 'round', 14);
    P.add('white', new THREE.CircleGeometry(R, 14, 0, Math.PI).translate(GX, db, dz));
    P.add('white', lathe([[1.1, 0], [0.9, 0.5], [0.45, 1.1], [0.1, 1.6], [0, 1.7]], 8).translate(GX, db + dh - 0.25, dz - 0.6));
    finial(P, 'gold', GX, db + dh + 1.3, dz - 0.6, 1.1);
    // the two red piers that frame the gable, each with a white chhatri
    for (const s of [-1, 1]) {
      const px = GX + s * (R + 0.9);
      P.box('red', px - 0.85, -1.5, gz - 1.2, px + 0.85, H + 3.6, gz + 0.5);
      P.box('white', px - 1.0, H - 0.5, gz - 1.35, px + 1.0, H, gz + 0.65);
      P.box('white', px - 1.05, H + 3.6, gz - 1.4, px + 1.05, H + 3.9, gz + 0.7);
      chhatri(P, px, gz - 0.35, H + 3.9, 0.85, 1.5, 'white', 'white', 'gold');
    }
  }

  // the towers: red shafts with white bands, tall arched panels above the roofs, a deep cornice, drum and dome
  for (const t of towers) {
    const { x, z, a, top } = t;
    P.box('red', x - a, -1.5, z - a, x + a, top, z + a);
    P.box('stone', x - a - 0.25, -1.5, z - a - 0.25, x + a + 0.25, 0.6, z + a + 0.25);
    for (const [y0, y1, d] of [[F1, F1 + 0.35, 1.0], [F1 + 0.35, F1 + 0.9, 0.3], [H - 0.5, H, 0.45], [top - 0.7, top - 0.4, 0.15]] as const) {
      P.box(y0 === F1 ? 'white' : y0 === F1 + 0.35 ? 'red' : 'white', x - a - d, y0, z - a - d, x + a + d, y1, z + a + d);
    }
    // corner quoins in white and the cornice on brackets
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.box('white', x + sx * a - 0.3, H, z + sz * a - 0.3, x + sx * a + 0.3, top - 0.7, z + sz * a + 0.3);
    P.box('white', x - a - 0.8, top, z - a - 0.8, x + a + 0.8, top + 0.45, z + a + 0.8);
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 2, nx = Math.sin(ang), nz = Math.cos(ang);
      // tall arched panel above the roofline with a lit window, and a balconied window lower down
      P.shape('white', cuspedArch(2.5, top - H - 1.6, 5, 1.2), x + nx * (a + 0.04), H + 0.5, z + nz * (a + 0.04), ang);
      P.shape(rand() < 0.55 ? 'windowLit' : 'darkGlass', cuspedArch(1.8, top - H - 2.2, 5, 1.2), x + nx * (a + 0.08), H + 0.75, z + nz * (a + 0.08), ang);
      P.shape('white', cuspedArch(1.9, 3.4, 3, 1.25), x + nx * (a + 0.04), F1 + 1.3, z + nz * (a + 0.04), ang);
      P.shape(rand() < 0.4 ? 'windowLit' : 'darkGlass', cuspedArch(1.4, 3.0, 3, 1.25), x + nx * (a + 0.08), F1 + 1.45, z + nz * (a + 0.08), ang);
    }
    // drum with a lotus band, the white dome and a gold finial
    const d0 = top + 0.45, d1 = d0 + 1.1;
    P.add('white', shaft(t.r * 0.95, d0, d1, 12, x, z));
    P.add('offwhite', lathe([[t.r * 1.08, 0], [t.r * 1.12, 0.25], [t.r * 0.98, 0.5]], 12).translate(x, d1 - 0.1, z));
    P.add('white', lathe(domeProf(t.r, t.dh, 'bulb', 6), 12).translate(x, d1 + 0.35, z));
    finial(P, 'gold', x, d1 + 0.35 + t.dh - 0.15, z, 1.3);
  }

  // signs on the parapet: Tamil over the west wing, Hindi west of the gable, English east of it
  const signs: [number, number][] = [[(XJ + 8.6 + cp.x0) / 2, 7.0], [(cp.x1 + ep.x0 - 9.8) / 2 + 2, 8.5]];
  if (XJ - X0 > 15) signs.push([X0 + 0.52 * (XJ + 5 - X0), 8.0]);
  for (const [x, w] of signs) {
    P.quad('sign', x, H + 1.75, ZF + 0.25, w, 1.0, 0);
    P.box('darkSteel', x - w / 2, H + 1.2, ZF + 0.05, x + w / 2, H + 2.3, ZF + 0.2);
  }

  // ------------------------------------------------------------------ the train shed
  {
    const NS = 3, He = 8.2, Hr = 12.6, W = (sb.z1 - sb.z0) / NS;
    const xa = sb.x0 - 0.5, xb = sb.x1 + 0.5;
    for (let i = 0; i < NS; i++) {
      const za = sb.z1 - i * W, zb = za - W, zm = (za + zb) / 2;
      T.quad('steel', [xa, He, za], [xb, He, za], [xb, Hr, zm], [xa, Hr, zm], [0, 1, za - zm], true);
      T.quad('steel', [xa, He, zb], [xb, He, zb], [xb, Hr, zm], [xa, Hr, zm], [0, 1, zb - zm], true);
      P.box('darkSteel', xa + 3, Hr - 0.2, zm - 0.8, xb - 3, Hr + 0.5, zm + 0.8); // ridge ventilator
      for (const [x, s] of [[sb.x0, -1], [sb.x1, 1]] as const) {
        T.triF('steel', [x, He, za], [x, He, zb], [x, Hr, zm], [s, 0, 0], true);
        const lw = W - 1.0, rise = Hr - 0.55 - 6.0, ang = s > 0 ? Math.PI / 2 : -Math.PI / 2;
        P.shape('windowLit', ellipseArch(lw, rise, 14), x + s * 0.06, 6.0, zm, ang, 1);
        P.shape('glass', ellipseArch(lw, rise, 14), x + s * 0.02, 6.0, zm, ang + Math.PI, 1);
        // mullion grid and the girder under the lunette
        for (let u = -lw / 2 + 1.6; u < lw / 2 - 0.4; u += 1.6) {
          const hh = rise * Math.sqrt(Math.max(0, 1 - (u / (lw / 2)) ** 2));
          P.box('steel', x + s * 0.02, 6.0, zm + u - 0.07, x + s * 0.14, 6.0 + hh, zm + u + 0.07);
        }
        for (let v = 1.4; v < rise - 0.4; v += 1.4) {
          const hw = (lw / 2) * Math.sqrt(Math.max(0, 1 - (v / rise) ** 2));
          P.box('steel', x + s * 0.02, 6.0 + v - 0.07, zm - hw, x + s * 0.14, 6.0 + v + 0.07, zm + hw);
        }
        P.box('darkSteel', x - 0.3, 5.5, zb + 0.2, x + 0.3, 6.05, za - 0.2);
      }
    }
    // cast-iron columns under the valleys, nudged onto the platforms clear of the tracks
    const lamps: V2[] = [];
    for (let i = 1; i < NS; i++) {
      const z0 = sb.z1 - i * W;
      for (let x = sb.x0 + 6; x <= sb.x1 - 5; x += 12) {
        let zc: number | null = null;
        for (let k = 0; k <= 16 && zc === null; k++) for (const s of [1, -1]) { const z = z0 + s * k * 0.5; if (zc === null && clear([x, z], 2.5)) zc = z; }
        if (zc === null) continue;
        P.box('steel', x - 0.25, -1.0, zc - 0.25, x + 0.25, He, zc + 0.25);
        P.box('steel', x - 0.45, He - 0.5, zc - 0.45, x + 0.45, He, zc + 0.45);
        lamps.push([x, zc]);
      }
    }
    // the red brick pier screen along the north side, set in clear of the outer track
    let zn = sb.z0 + 0.6;
    for (let k = 0; k < 20 && !clear([0, zn], 2.6); k++) zn += 0.5;
    for (let x = sb.x0 + 1.0; x <= sb.x1 - 0.9; x += 4.6) {
      if (!clear([x, zn], 2.3)) continue;
      P.box('red', x - 0.8, -1.5, zn - 0.6, x + 0.8, He - 1.2, zn + 0.6);
      P.box('white', x - 0.95, He - 1.6, zn - 0.75, x + 0.95, He - 1.2, zn + 0.75);
    }
    P.box('red', sb.x0, He - 1.2, zn - 0.45, sb.x1, He, zn + 0.45);
    // hanging lamps along the platforms under the shed
    for (const [x, z] of lamps) P.box('lamp', x - 0.3, 5.0, z - 1.6, x + 0.3, 5.25, z + 1.6);
  }

  // ------------------------------------------------------------------ foot overbridges and their stairs
  const deckH = 7.0;
  const steps = kit.features(lm, 'steps').filter((f) => (f.line?.length ?? 0) >= 2);
  const stairs: { a: V2; b: V2 }[] = [];
  const decks: { x0: number; x1: number; z0: number; z1: number; y: number }[] = [];
  const fw = kit.feature(lm, FOB_WEST);
  if (fw?.ring?.length) { const b = bounds(fw.ring); decks.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y: yOf(fw) + deckH }); }
  const fe = kit.feature(lm, FOB_EAST);
  if (fe?.ring?.length) {
    // the covered east bridge: its spine is the long run of the outline (the side arms hold the stair heads)
    const mx = Math.max(...fe.ring.map((p) => p[0]));
    const spine = fe.ring.filter((p) => p[0] > mx - 6);
    if (spine.length >= 3) { const b = bounds(spine); decks.push({ x0: b.x0, x1: b.x1, z0: b.z0, z1: b.z1, y: yOf(fe) + deckH }); }
  }
  for (const d of decks) {
    const long = d.z1 - d.z0 > d.x1 - d.x0;
    const w = long ? d.x1 - d.x0 : d.z1 - d.z0;
    const a: V2 = long ? [(d.x0 + d.x1) / 2, d.z0] : [d.x0, (d.z0 + d.z1) / 2];
    const b: V2 = long ? [(d.x0 + d.x1) / 2, d.z1] : [d.x1, (d.z0 + d.z1) / 2];
    deck(T, P, a, b, d.y, w, true);
    // trestles on the platforms, clear of the tracks, about every 12 m
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let last = -99;
    for (let s = 1.5; s <= L - 1.5; s += 0.5) {
      const p: V2 = [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L];
      if (s - last < 11 || !clear(p, 2.8)) continue;
      last = s;
      for (const o of [-1, 1]) {
        const q: V2 = long ? [p[0] + o * (w / 2 - 0.3), p[1]] : [p[0], p[1] + o * (w / 2 - 0.3)];
        P.box('concrete', q[0] - 0.3, -1.5, q[1] - 0.3, q[0] + 0.3, d.y - 0.5, q[1] + 0.3);
      }
    }
  }
  type Deck = (typeof decks)[0];
  const dist = (v: V2, d: Deck) => Math.hypot(Math.max(d.x0 - v[0], 0, v[0] - d.x1), Math.max(d.z0 - v[1], 0, v[1] - d.z1));
  const near = (v: V2) => decks.reduce((m, d) => Math.min(m, dist(v, d)), Infinity);
  for (const f of steps) {
    const l = f.line!;
    const p = l[0], q = l[l.length - 1];
    // the head of the flight is the end nearest a deck
    const [top, foot] = near(p) <= near(q) ? [p, q] : [q, p];
    let dk: Deck | null = null;
    for (const d of decks) if (!dk || dist(top, d) < dist(top, dk)) dk = d;
    if (!dk || dist(top, dk) > 14) continue;
    const dx = foot[0] - top[0], dz = foot[1] - top[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    // start at the deck's edge, landing level
    let head: V2 = top;
    for (let s = 0; s < 6 && head[0] > dk.x0 - 0.01 && head[0] < dk.x1 + 0.01 && head[1] > dk.z0 - 0.01 && head[1] < dk.z1 + 0.01; s += 0.25) head = [top[0] + ux * s, top[1] + uz * s];
    // a landing from the deck to the head of the flight when the head stands off the deck
    const gap = near(head);
    if (gap > 0.3) {
      const c: V2 = [Math.max(dk.x0, Math.min(dk.x1, head[0])), Math.max(dk.z0, Math.min(dk.z1, head[1]))];
      deck(T, P, c, head, dk.y, 3.0, false);
    }
    const yb = yOf(f) + 0.8, run = Math.min(13.5, Math.max(8, L));
    const end: V2 = [head[0] + ux * run, head[1] + uz * run];
    T.slab('concrete', head, end, dk.y - 0.4, yb - 0.4, 2.4, 0.4);
    for (const o of [-1.2, 1.2]) {
      const A: V2 = [head[0] - uz * o, head[1] + ux * o], B: V2 = [end[0] - uz * o, end[1] + ux * o];
      T.quad('white', [A[0], dk.y, A[1]], [B[0], yb, B[1]], [B[0], yb + 1.1, B[1]], [A[0], dk.y + 1.1, A[1]], [-uz * o, 0, ux * o], true);
    }
    // a light roof over the flight
    T.slab('roofBlue', [head[0], head[1]], [end[0], end[1]], dk.y + 2.7, yb + 2.9, 3.0, 0.12, 'steel');
    stairs.push({ a: head, b: end });
  }

  // ------------------------------------------------------------------ platform canopies
  const inStair = (p: V2) => stairs.some((s) => lineDist(p, [[s.a, s.b]]) < 2.2);
  for (const [ia, ib] of ISLANDS) {
    const A = kit.feature(lm, ia), B = kit.feature(lm, ib);
    if (!A?.line || !B?.line || A.line.length < 2 || B.line.length < 2) continue;
    const ra = bounds(A.line), rb = bounds(B.line);
    const x0 = Math.max(ra.x0, rb.x0, CANOPY_X[0]), x1 = Math.min(ra.x1, rb.x1, CANOPY_X[1]);
    if (x1 - x0 < 10) continue;
    const yb = (yOf(A) + yOf(B)) / 2 + 0.8;
    const ch = 4.6;
    let prev: { x: number; zc: number; hw: number } | null = null;
    for (let x = x0 + 2; x <= x1 - 2 + 1e-6; x += 8) {
      const za = zAt(A.line, x), zb = zAt(B.line, x);
      if (za === null || zb === null) { prev = null; continue; }
      const zc = (za + zb) / 2, w = Math.abs(za - zb);
      const underShed = x > sb.x0 - 1 && x < sb.x1 + 1 && zc > sb.z0 - 1 && zc < sb.z1 + 1;
      if (w < 4 || w > 15 || underShed || inStair([x, zc]) || !clear([x, zc], 1.9)) { prev = null; continue; }
      const hw = Math.min(w - 1.4, 8.5) / 2;
      if (prev) {
        const e0 = [prev.x, prev.zc] as V2, e1 = [x, zc] as V2;
        for (const s of [-1, 1]) {
          T.quad('roofBlue', [e0[0], yb + ch, e0[1] + s * prev.hw], [e1[0], yb + ch, e1[1] + s * hw], [e1[0], yb + ch + 0.75, e1[1]], [e0[0], yb + ch + 0.75, e0[1]], [0, 1, s * 0.4], true);
        }
      }
      // a post every 8 m with its cross arm, and a lamp under the ridge
      P.box('steel', x - 0.15, yb - 1.5, zc - 0.15, x + 0.15, yb + ch + 0.6, zc + 0.15);
      P.box('steel', x - 0.1, yb + ch - 0.35, zc - hw + 0.4, x + 0.1, yb + ch - 0.15, zc + hw - 0.4);
      P.box('lamp', x - 0.2, yb + ch - 0.75, zc - 0.7, x + 0.2, yb + ch - 0.45, zc + 0.7);
      prev = { x, zc, hw };
    }
  }

  T.flush(P);
  P.build(group);
  return {
    group,
    notes: 'Station building w209558519 (with its two porches and the set-back east wing), its west wing w209558528 and '
      + 'the train shed roof w209558533 from OSM; canopies follow the mapped platform faces, and the two overbridges and '
      + 'their 12 stair flights follow w209558529, w209558523 and the mapped steps. Tower and dome positions come from the '
      + 'satellite view; storey, tower, dome, shed and canopy heights, canopy reach and the red with white dressings are illustrated.',
  };
}

/** A footbridge deck from a to b (centre line) at walking level y, w wide: slab, white girder sides and a light roof. */
function deck(T: Tris, P: Parts, a: V2, b: V2, y: number, w: number, roofed: boolean) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  if (L < 0.3) return;
  const ux = dx / L, uz = dz / L, nx = -uz, nz = ux;
  T.slab('concrete', a, b, y - 0.55, y - 0.55, w, 0.55);
  for (const o of [-1, 1]) {
    const ox = nx * o * (w / 2 - 0.05), oz = nz * o * (w / 2 - 0.05);
    T.quad('white', [a[0] + ox, y - 0.6, a[1] + oz], [b[0] + ox, y - 0.6, b[1] + oz], [b[0] + ox, y + 1.25, b[1] + oz], [a[0] + ox, y + 1.25, a[1] + oz], [nx * o, 0, nz * o], true);
    // posts for the roof
    if (roofed) for (let s = 0; s <= L + 1e-6; s += 6) {
      const px = a[0] + ux * Math.min(s, L) + ox, pz = a[1] + uz * Math.min(s, L) + oz;
      P.box('white', px - 0.1, y + 1.2, pz - 0.1, px + 0.1, y + 2.9, pz + 0.1);
    }
  }
  if (roofed) {
    const ext: V2 = [a[0] - ux * 0.4, a[1] - uz * 0.4], ext2: V2 = [b[0] + ux * 0.4, b[1] + uz * 0.4];
    T.slab('roofBlue', ext, ext2, y + 2.9, y + 2.9, w + 0.8, 0.15, 'steel');
  }
}

