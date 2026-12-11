// The Shore Temple, Mamallapuram (c. 700 to 728, Narasimhavarman II Rajasimha): a structural temple of dressed
// granite blocks on the beach, three shrines in a row on one axis. The larger Kshatriyasimhesvara shrine faces the
// sea (east) under a slender chatustala (four-storey) vimana, about 18 m (60 ft) tall, with an incipient gopura in
// its enclosure wall on the sea side. The smaller Rajasimhesvara shrine faces west under a tritala (three-storey)
// vimana. Between them, built against both, is the older oblong flat-roofed Vishnu shrine (Narapatisimha Pallava
// Vishnugriha) with the reclining Anantashayana Vishnu cut in the bedrock. Both towers end in an octagonal griva and
// sikhara with a stupi (the west one is broken at the top). On the east tower the hara of pavilions is left out of
// the first and fourth storeys (sejant lions at the corners of the first, bhuta dwarfs at the fourth); on the west
// tower only the second storey has one. Two prakara walls enclose the shrines, and the walls carry rows of seated
// Nandi bulls (local tradition counts 101, about 80 survive). Salt wind has worn every surface soft.
//
// MAPPED (read from the record at build time): the temple footprint w370135158 (the outer wall line, the gopura
// projection on the sea side and the notch at the north-east corner are followed); the rock breakwater (groyne)
// w370135155, modelled as a rubble mound; the fenced archaeological site w390473765 and the fence w576404007.
// The temple axis follows the mapped footprint (about 15 degrees off true east-west, as both OSM and the satellite
// footprint draw it); the main shrine faces the end of the footprint towards the sea.
// ILLUSTRATED: the positions of the shrines, walls, gates and bali-pithas inside the footprint (no plan with
// dimensions was found, so the layout follows the published descriptions in order along the axis), the west tower's
// height (about 12.6 m; only the main tower's 18 m is published), wall heights, the Nandi spacing, the lion
// monolith's spot, ground lights at night.
// Sources: Wikipedia "Shore Temple" (18 m, five-tier popular count, 15 m platform, granite, groynes); ASI World
// Heritage page "Group of Monuments at Mahabalipuram" (Rajasimhesvara a small tritala vimana facing west; the
// east-facing oblong flat-roofed Vishnu mandapa shrine; two prakara walls); the ASI site plaque as quoted online
// (chatustala Kshatriyasimhesvara with an incipient gopura); puratattva.in "Mahabalipuram, the workshop of Pallavas"
// part V (storey and hara pattern, octagonal griva and sikhara, Nandis on the outer wall); rangandatta.wordpress.com
// (101 Nandis, 80 survive); A. Rea, Pallava Architecture (1909, floor 12 ft under the sand before clearing).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  GB, Pal, type V2, adhishthana, fence, floodlight, kapota, orient, place, rockDome, row, scatterBoulders,
  shalaRoof, slab, vimana, inRing, bounds, lionFigure, ringDist,
} from './_pallava';

const TEMPLE = 'w370135158';
const SITE = 'w390473765';
const BREAKWATER = 'w370135155';
const FENCE = 'w576404007';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Pal(kit, 728);
  // the ground under any point, from the record's terrain grid (the same terrain the tiles draw)
  const gnd = (x: number, z: number) => kit.groundAt(lm, x, z);

  // ------------------------------------------------------------------ the temple frame from the footprint
  const tf = kit.feature(lm, TEMPLE);
  let ring: V2[] = tf?.ring && tf.ring.length >= 3 ? tf.ring : kit.ringLocal(lm);
  if (ring.length < 3) ring = [[22, -10.8], [-21, -10.8], [-21, 10.8], [22, 10.8]];
  const o = orient(ring);
  const east = kit.toLocal(lm, lm.x + 1, lm.z);
  let W: V2 = [Math.cos(o.ang), Math.sin(o.ang)];
  if (W[0] * east[0] + W[1] * east[1] > 0) W = [-W[0], -W[1]];
  const N: V2 = [-W[1], W[0]];
  // temple frame: local x runs west along the axis, local z north
  const Mt = place(o.c[0], 0, o.c[1], Math.atan2(N[0], N[1]));
  const loc = (p: V2): V2 => [(p[0] - o.c[0]) * W[0] + (p[1] - o.c[1]) * W[1], (p[0] - o.c[0]) * N[0] + (p[1] - o.c[1]) * N[1]];
  const R = ring.map(loc);
  const b = bounds(R);
  const xE = b.x0, xW = b.x1;
  // the gopura projection on the sea side: the ring points at the very east end
  const gp = R.filter((p) => p[0] < xE + 1.2);
  const zA = gp.length >= 2 ? (Math.min(...gp.map((p) => p[1])) + Math.max(...gp.map((p) => p[1]))) / 2 : (b.z0 + b.z1) / 2;
  const gz0 = gp.length >= 2 ? Math.min(...gp.map((p) => p[1])) : zA - 4.9, gz1 = gp.length >= 2 ? Math.max(...gp.map((p) => p[1])) : zA + 4.9;
  const near = R.filter((p) => p[0] >= xE + 1.2 && p[0] < xE + 6);
  const xe1 = near.length ? near.reduce((s, p) => s + p[0], 0) / near.length : xE + 3;
  const gopD = Math.max(2.2, xe1 - xE);

  const stone = 'weathered', base = 'granite', dark = 'darkGranite';
  const WALL = 1.6, INNER = 2.6;

  // stone paving of the courts, a little above the lawn
  {
    const g = new GB();
    g.prism(R, -1.2, 0.2, true);
    P.gb('stone', g, Mt);
  }

  // ------------------------------------------------------------------ outer wall with its Nandi row
  // the footprint outline, except the gopura projection
  for (let i = 0; i < R.length; i++) {
    const a = R[i], c = R[(i + 1) % R.length];
    if (a[0] < xE + 1.5 || c[0] < xE + 1.5) continue;
    slab(P, base, Mt, a, c, -1.5, WALL - 0.35, 0.95);
    slab(P, stone, Mt, a, c, WALL - 0.35, WALL, 1.05);
    // the Nandis sit on the coping facing into the court (towards the shrines)
    const mid: V2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
    let n: V2 = [-(c[1] - a[1]) / len, (c[0] - a[0]) / len];
    if (inRing([mid[0] + n[0] * 2, mid[1] + n[1] * 2], R) === false) n = [-n[0], -n[1]];
    // leave the west gateway open on the axis
    if (Math.abs(a[0] - xW) < 1.5 && Math.abs(c[0] - xW) < 1.5) {
      const zg0 = zA - 1.7, zg1 = zA + 1.7;
      const s = a[1] < c[1] ? [a, c] : [c, a];
      row(P, 'nandi', stone, Mt, s[0], [s[0][0], zg0 - 0.6], WALL, 1.2, n, { size: 0.95, drop: 0.2 });
      row(P, 'nandi', stone, Mt, [s[1][0], zg1 + 0.6], s[1], WALL, 1.2, n, { size: 0.95, drop: 0.2 });
    } else row(P, 'nandi', stone, Mt, a, c, WALL, 1.2, n, { size: 0.95, drop: 0.2 });
  }
  // the west gateway: the gap with dvarapala pedestals either side (its gopura is lost)
  {
    const xg = xW - 0.5;
    P.box(dark, Mt, xg - 0.6, 0.2, zA - 1.7, xg + 0.6, 0.25, zA + 1.7);
    for (const s of [-1, 1]) {
      P.box(base, Mt, xg - 0.7, -1.2, zA + s * 2.3 - 0.6, xg + 0.7, 1.0, zA + s * 2.3 + 0.6);
      P.put('figure', stone, Mt, xg + 0.4, 1.0, zA + s * 2.3, Math.PI / 2, 0.9, 1.6, 0.9);
    }
  }

  // ------------------------------------------------------------------ the east gopura (incipient gateway on the sea side)
  {
    // the mapped projection: a small gateway in its middle, flanked by the enclosure wall carried out to meet it
    const x0 = xE, x1 = xE + gopD + 0.4, h = 3.4;
    const gw = Math.min(6.2, (gz1 - gz0) * 0.64), g0 = zA - gw / 2, g1 = zA + gw / 2;
    const g = new GB(), d = new GB();
    g.box(x0, -1.6, g0, x1, h, g1);
    for (const [a, c] of [[gz0, g0], [g1, gz1]] as const) if (c - a > 0.3) g.box(x0 + 0.2, -1.6, a, x1, INNER - 0.3, c);
    d.box(x0 - 0.03, 0.2, zA - 0.8, x0 + 0.02, 2.5, zA + 0.8);
    P.gb(stone, g, Mt);
    P.gb(dark, d, Mt);
    for (const s of [-1, 1]) P.put('figure', stone, Mt, x0 - 0.05, 0.2, zA + s * 1.5, -Math.PI / 2, 0.8, 1.9, 0.6);
    kapota(P, stone, Mt.clone().multiply(place((x0 + x1) / 2, 0, zA, 0)), x1 - x0, gw, h, 0.4, 0.22);
    // its barrel-roofed top runs across the axis
    shalaRoof(P, stone, Mt.clone().multiply(place((x0 + x1) / 2, 0, zA, Math.PI / 2)), gw * 0.8, (x1 - x0) * 0.72, h + 0.4, 1.4,
      { stupis: 3, dark });
  }

  // ------------------------------------------------------------------ the three shrines on the axis
  const wE = 6.8, wW = 5.2;
  const xVS0 = xe1 + 0.5 + 1.7 + wE + 1.5;  // east face of the Vishnu shrine
  const xVS1 = xVS0 + 3.6;                 // its west face: the back of the west shrine
  const cE = xe1 + 0.5 + 1.7 + wE / 2;      // east shrine centre
  const cW = xVS1 + wW / 2;
  // Kshatriyasimhesvara: chatustala, facing the sea; no hara on the first and fourth storeys
  const vE = vimana(P, {
    parent: Mt, x: cE, z: zA, face: -Math.PI / 2, w: wE, plinth: 1.0, wall: 3.4, talas: 4, upper: 2.2, shrink: 0.88, inset: 0.12,
    haras: [false, true, true, false], corners: ['lion', 'kuta', 'kuta', 'bhuta'], top: 'bhuta', crown: 'oct',
    grivaH: 1.5, crownR: 1.2, crownH: 2.7, stupi: 2.0, mat: stone, trim: base, dark, fig: stone, vyala: true, bays: 3, wash: 2,
  });
  // Rajasimhesvara: tritala, facing west; mini shrines only on the second storey, a tall griva, the stupi broken
  const vW = vimana(P, {
    parent: Mt, x: cW, z: zA, face: Math.PI / 2, w: wW, plinth: 0.9, wall: 3.0, talas: 3, upper: 1.8, shrink: 0.88, inset: 0.12,
    haras: [false, true, false], corners: ['bhuta', 'kuta', 'bhuta'], top: 'bhuta', crown: 'oct',
    grivaH: 1.7, crownR: 0.95, crownH: 2.0, stupi: 0.75, mat: stone, trim: base, dark, fig: stone, vyala: true, bays: 3, wash: 2,
  });
  // the Vishnu shrine between them: oblong, flat-roofed, never given a tower
  {
    const z0 = zA - 4.7, z1 = zA + 4.7, h = 3.7;
    const M = Mt.clone().multiply(place((xVS0 + xVS1) / 2, 0, zA, -Math.PI / 2));
    adhishthana(P, base, M, z1 - z0, xVS1 - xVS0, -1.5, 0.9, stone);
    const g = new GB();
    g.box(-(z1 - z0) / 2, 0.9, -(xVS1 - xVS0) / 2, (z1 - z0) / 2, h, (xVS1 - xVS0) / 2, false);
    for (const f of [-0.5, -0.25, 0.25, 0.5]) g.box(f * (z1 - z0 - 0.4) - 0.15, 0.9, (xVS1 - xVS0) / 2, f * (z1 - z0 - 0.4) + 0.15, h - 0.1, (xVS1 - xVS0) / 2 + 0.08, false);
    P.gb(stone, g, M);
    P.box(dark, M, -0.8, 0.9, (xVS1 - xVS0) / 2, 0.8, 2.9, (xVS1 - xVS0) / 2 + 0.04);
    const top = kapota(P, base, M, z1 - z0, xVS1 - xVS0, h, 0.42, 0.22);
    P.box(stone, M, -(z1 - z0) / 2 + 0.1, top, -(xVS1 - xVS0) / 2 + 0.1, (z1 - z0) / 2 - 0.1, top + 0.5, (xVS1 - xVS0) / 2 - 0.1);
  }
  // the west shrine's porch (ardhamandapa) and its inner enclosure with the west gate
  const xP1 = cW + wW / 2 + 2.6;
  {
    const M = Mt.clone().multiply(place((cW + wW / 2 + xP1) / 2, 0, zA, Math.PI / 2));
    const pw = 4.6, pd = xP1 - (cW + wW / 2);
    adhishthana(P, base, M, pw, pd, -1.5, 0.8, stone);
    for (const sx of [-1, 1]) {
      P.put('pillar', stone, M, sx * (pw / 2 - 0.4), 0.8, pd / 2 - 0.35, 0, 1.1, 2.4, 1.1);
      P.box(stone, M, sx * pw / 2 - 0.25, 0.8, -pd / 2, sx * pw / 2 + 0.25, 3.2, pd / 2 - 0.9);
    }
    P.box(dark, M, -pw / 2 + 0.3, 0.8, -pd / 2 + 0.1, pw / 2 - 0.3, 3.0, -pd / 2 + 0.5);
    kapota(P, stone, M, pw, pd, 3.2, 0.4, 0.2);
    P.box(stone, M, -pw / 2 + 0.1, 3.6, -pd / 2 + 0.1, pw / 2 - 0.1, 3.85, pd / 2 - 0.1);
  }
  const xG = xP1 + 5.2; // inner west gate
  const zi0 = zA - 6.6, zi1 = zA + 6.6;
  const zp0 = zA - 5.6, zp1 = zA + 5.6;
  // inner prakara round the east shrine (its east side is the outer wall), then on round the west shrine
  const innerWalls: [V2, V2][] = [
    [[xe1 + 0.4, zp0], [xVS0, zp0]], [[xe1 + 0.4, zp1], [xVS0, zp1]],
    [[xVS0, zp0], [xVS0, zA - 4.7]], [[xVS0, zA + 4.7], [xVS0, zp1]],
    [[xVS1, zi0], [xG, zi0]], [[xVS1, zi1], [xG, zi1]], [[xVS1, zi0], [xVS1, zA - 4.7]], [[xVS1, zA + 4.7], [xVS1, zi1]],
    [[xG, zi0], [xG, zA - 2.4]], [[xG, zA + 2.4], [xG, zi1]],
  ];
  for (const [a, c] of innerWalls) {
    slab(P, base, Mt, a, c, -1.5, INNER - 0.3, 0.8);
    slab(P, stone, Mt, a, c, INNER - 0.3, INNER, 0.9);
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (len < 2) continue;
    // Nandis face the shrines: towards the axis on the side walls, east on the cross walls
    const n: V2 = Math.abs(c[1] - a[1]) < 0.1 ? [0, a[1] > zA ? -1 : 1] : [-1, 0];
    row(P, 'nandi', stone, Mt, a, c, INNER, 1.2, n, { size: 0.9, drop: 0.2 });
  }
  // the inner west gate: a small gateway with a barrel-roofed top
  {
    const M = Mt.clone().multiply(place(xG, 0, zA, Math.PI / 2));
    const gw = 4.8, gd = 2.2, h = 3.8;
    const g = new GB();
    g.box(-gw / 2, -1.5, -gd / 2, -0.9, h, gd / 2);
    g.box(0.9, -1.5, -gd / 2, gw / 2, h, gd / 2);
    g.box(-gw / 2, 2.8, -gd / 2, gw / 2, h, gd / 2);
    P.gb(stone, g, M);
    kapota(P, base, M, gw, gd, h, 0.4, 0.2);
    shalaRoof(P, stone, M.clone().multiply(place(0, 0, 0, 0)), gw * 0.8, gd * 0.8, h + 0.4, 1.3, { stupis: 3 });
    for (const s of [-1, 1]) P.put('figure', stone, M, s * 1.4, 0.2, gd / 2 + 0.05, 0, 0.9, 1.9, 0.9);
  }
  // three bali-pithas in the outer court, west of the inner gate
  for (const dz of [-2.6, 0, 2.6]) {
    const M = Mt.clone().multiply(place(xG + 3.6, 0, zA + dz, Math.PI / 2));
    adhishthana(P, base, M, 1.3, 1.3, -1.0, 0.75, stone);
    const g = new GB();
    g.lathe([[0.001, 0.75], [0.62, 0.75], [0.5, 0.95], [0.3, 1.05], [0.001, 1.1]], 8);
    P.gb(stone, g, M);
  }

  // ------------------------------------------------------------------ the lion monolith with the Durga niche in its chest
  {
    const M = Mt.clone().multiply(place(xP1 - 1, 0, b.z0 - 7.5, Math.PI / 2));
    const g = new GB();
    g.box(-1.2, -1.0, -1.6, 1.2, 0.35, 1.6);
    lionFigure(g, 2.6);
    P.gb(stone, g, M.clone().multiply(place(0, 0.35, 0, 0)));
    P.box(dark, M, -0.32, 1.0, 0.62, 0.32, 1.6, 0.72);
  }

  // ------------------------------------------------------------------ the breakwater: a granite rubble groyne
  const bw = kit.feature(lm, BREAKWATER);
  if (bw?.ring && bw.ring.length >= 3) {
    // the crest stands about 2.5 m above the beach
    // a rubble mound on the beach: from 1.6 m under the sand to a crest about 2.6 m above it
    const H = 4.2, fall = 4.5, foot = -1.6;
    rockDome(P, 'boulder', bw.ring, { h: H, fall, base: foot, cell: 3, seed: 7, rough: 0.3, lift: gnd });
    const br = bw.ring;
    const bb = bounds(br);
    const pts: V2[] = [];
    for (let k = 0; k < 1500 && pts.length < 90; k++) {
      const p: V2 = [bb.x0 + P.rand() * bb.w, bb.z0 + P.rand() * bb.d];
      if (inRing(p, br)) pts.push(p);
    }
    const seat = (x: number, z: number) => {
      const t = Math.min(1, ringDist([x, z], br) / fall);
      return gnd(x, z) + foot + H * t * t * (3 - 2 * t) * 0.85;
    };
    scatterBoulders(P, 'granite', pts, { size: [0.9, 1.8], y: seat, sink: 0.3, flat: 0.75, kinds: ['rubble0', 'rubble1'] });
  }

  // ------------------------------------------------------------------ fences
  const site = kit.feature(lm, SITE);
  if (site?.ring && site.ring.length >= 3) fence(P, site.ring, { closed: true, step: 6, h: 1.2, y: (x, z) => gnd(x, z) });
  const fl = kit.feature(lm, FENCE);
  if (fl?.line && fl.line.length >= 2) fence(P, fl.line, { step: 6, h: 1.2, y: (x, z) => gnd(x, z) });

  // ------------------------------------------------------------------ night: ground floodlights on the two towers
  const toM = (x: number, y: number, z: number): [number, number, number] => {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(Mt);
    return [v.x, v.y, v.z];
  };
  const tE = vE.tip, tW = vW.tip;
  for (const [fx, fz, tx, ty, tz, r] of [
    [xE - 5, zA - 6, cE, tE * 0.55, zA, 2.4], [xE - 5, zA + 6, cE, tE * 0.55, zA, 2.4],
    [cE + 2, b.z0 - 4, cE, tE * 0.45, zA, 2.6], [cW, b.z1 + 4, cW, tW * 0.5, zA, 2.2],
    [xG + 2, zA - 3, cW, tW * 0.6, zA, 2.0],
  ] as const) {
    floodlight(P, toM(fx, 0.05, fz), toM(tx, ty, tz), r, 14, false);
  }
  // lamps at the west gate
  for (const s of [-1, 1]) {
    const M = Mt.clone().multiply(place(xW + 1.2, 0, zA + s * 2.6, 0));
    P.box('darkSteel', M, -0.06, 0, -0.06, 0.06, 2.4, 0.06);
    P.box('lamp', M, -0.2, 2.4, -0.2, 0.2, 2.8, 0.2);
  }

  P.build(group);
  return {
    group,
    notes: 'Footprint (w370135158), breakwater (w370135155), site fence (w390473765) and fence (w576404007) from OSM. '
      + 'Chatustala east tower about 18 m and tritala west tower about 12.6 m (illustrated), with the Vishnu shrine between; '
      + 'layout inside the footprint, walls, Nandi rows and lights are illustrated.',
  };
}
