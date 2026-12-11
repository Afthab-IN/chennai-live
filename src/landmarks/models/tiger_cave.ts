// The Tiger Cave (Yali Mandapa) at Saluvankuppam, about 4.5 km north of Mamallapuram on the beach, 8th century (by its
// style, Rajasimha): an oblong granite boulder cut on three sides, facing east to the sea and half buried in the sand. A
// small shrine cell (about 6 x 4 ft, its floor about 6 ft up) is reached by four rock-cut steps between rough lion
// parapets, its front on two pillars of rearing lions with riders; round the cell and its two empty side niches an arch
// (torana) of eleven huge yali heads, the leonine beasts that give the cave its name. On the boulder's south end (the
// viewer's left) two elephant heads carry howdah cavities, each with a four-armed figure in it, a flagstaff between
// them and a rough horse beyond; on its north face a seated lion with an unfinished cavity in its chest. About 215 m to
// the north-north-east in the same fenced campus is the Atiranachanda cave, a Shiva cave cut down into a low sheet of
// rock and facing east: a hall about 28 x 6 x 6.5 ft behind two pillars (square ends, an octagonal middle) and two
// pilasters, a plain cornice, and a small projecting cell with a sixteen-faceted linga before a Somaskanda panel; a
// second linga and a Nandi stand outside, and a boulder in front carries a relief of Durga alighting from her lion.
//
// MAPPED (read from the record at build time): the fenced site w123059911 (suppression "inside"; its fence is drawn
// on the mapped line); the Atiranachanda cave at OSM's "Shiva Temple" point n2334799038 (it matches the ASI list's
// "Rock Cut Shiva Temple With Three Lingas" coordinates within 13 m); the satellite footprint o385031c9 inside the fence
// (7.2 x 5.5 m, 7.6 m), drawn as the big boulder it is; the four mapped paths (w224684384 down the site and round the
// cave, w224684386, w205437930, w205437934), laid as gravel walks a little proud of the terrain.
// ILLUSTRATED: the Tiger Cave itself is not mapped as its own feature, so it stands in the turn the mapped path
// w224684384 makes round it (the centroid of the turn's vertices, within 4 m of the ASI list's coordinate; without the
// path it falls back to 29 m inside the fence's south end); its boulder's size and shape (about 10 x 6 m and 5.5 m
// high: no published size), the yali heads' size and arrangement, the elephants and the lion; the Atiranachanda's rock,
// its cell and the Durga boulder's place; the sand round the boulder.
// Sources: puratattva.in "Mamallapuram, Yali Mandapa" (eleven yalis round the cell and two niches, four steps, rearing
// lion pillars with riders, the elephant heads with howdah figures, the flagstaff, the horse, the lion with a cavity,
// shrine 6 x 4 ft about 6 ft up, faces east); vikipandit.com "Tiger Cave" (oblong boulder cut on three sides facing the
// sea, partly buried in sand); kevinstandagephotography.wordpress.com (the elephant heads to the left); indiancolumbus
// heritage.com (Yali Mandapa; Atiranachanda); tamilnadu-favtourism.blogspot.com and puratattva.in "Atiranachanda cave
// temple" (faces east, cut below ground level, 28 x 6 x 6.5 ft, two pillars and two pilasters, a 3.5 ft cell, the
// sixteen-faceted linga, the Somaskanda panel, the Durga boulder); Wikipedia "Tiger Cave (India)" (4.8 km from
// Mahabalipuram, 8th century, a flight of steps, tigers round the entrance, cells with elephant heads); Wikipedia "List
// of Monuments of National Importance in Kanchipuram district" (the ASI names and coordinates).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { GB, Pal, type PMat, type V2, type V3, bounds, fence, inRing as inside, orient, place } from './_pallava';
import { Stones, cave, rockFace } from './_mamalla';

const SHIVA = 'n2334799038';
const BOULDER_FOOT = 'o385031c9-c3cb-42';
/** the footpath that runs down the site from the west gate and loops round the Tiger Cave at its south end */
const LOOP = 'w224684384';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Pal(kit, 7311);
  P.litStrength = 0.3;
  const ST = new Stones(kit, 31, 0.3);
  const gnd = (x: number, z: number) => kit.groundAt(lm, x, z);
  const east = kit.toLocal(lm, lm.x + 1, lm.z), north = kit.toLocal(lm, lm.x, lm.z - 1);
  const faceOf = (v: V2) => Math.atan2(v[0], v[1]);
  const ring = kit.ringLocal(lm);
  const notes: string[] = [];

  // ------------------------------------------------------------------ where the Tiger Cave stands
  // The cave is not mapped itself, but the footpath w224684384 runs down the site and turns round it at the south end:
  // the boulder stands in that hairpin (the centroid of the turn's four vertices, within 4 m of the ASI list's
  // coordinate). Without the path it falls back to 29 m in from the fence's south end on the long axis.
  let tc: V2 = [124, -2.7], placedBy = 'the fence (no path)';
  if (ring.length >= 3) {
    const sorted = [...ring].sort((a, b) => dot(b, south(north)) - dot(a, south(north)));
    const s0 = sorted[0], s1 = sorted[1];
    const mid: V2 = [(s0[0] + s1[0]) / 2, (s0[1] + s1[1]) / 2];
    const ax = axisOf(ring, north);
    tc = [mid[0] + ax[0] * 29.2 + east[0] * 2.7, mid[1] + ax[1] * 29.2 + east[1] * 2.7];
  }
  const loop = kit.feature(lm, LOOP)?.line;
  if (loop && loop.length >= 4) {
    // the turn: the path's southernmost vertex with the two before it and the one after
    let k = 0;
    for (let i = 1; i < loop.length; i++) if (dot(loop[i], south(north)) > dot(loop[k], south(north))) k = i;
    const turn = loop.slice(Math.max(0, k - 2), Math.min(loop.length, k + 2));
    const c: V2 = [turn.reduce((a, p) => a + p[0], 0) / turn.length, turn.reduce((a, p) => a + p[1], 0) / turn.length];
    // the cave's face stands about 2.8 m east of the boulder's middle, and the boulder must lie inside the fence
    const face: V2 = [c[0] + east[0] * 2.8, c[1] + east[1] * 2.8];
    if (ring.length < 3 || inside(c, ring)) { tc = face; placedBy = `the turn of its path ${LOOP}`; }
  }
  {
    const y0 = gnd(tc[0], tc[1]);
    const M = place(tc[0], y0, tc[1], faceOf(east));
    tigerCave(P, ST, M);
    notes.push(`the Tiger Cave (placed by ${placedBy})`);
  }

  // ------------------------------------------------------------------ the Atiranachanda cave and its boulders
  const sp = kit.feature(lm, SHIVA)?.pt;
  if (sp) {
    const y0 = gnd(sp[0], sp[1]);
    // the cave faces east, cut into the edge of a low sheet of rock (the point is on its front)
    const M = place(sp[0], y0 + 0.05, sp[1], faceOf(east));
    cave(P, M, { w: 8.5, h: 2.0, deep: 1.8, pillars: 2, kind: 'plain', cells: 1, side: 2.4, above: 0.5, back: 6.5,
      top: [0.2, 0.5, 0.7, 0.75, 0.6, 0.3], rock: 'boulder', face: 'weathered', trim: 'granite', seed: 5 });
    // the sheet of rock it is cut into, low and smooth, spreading back from the cave
    const g = new GB();
    g.ellipsoid(0, -0.7, -8.2, 10, 3.6, 8.0, 12, 4);
    P.gb('weathered', g, M);
    // the second linga and the Nandi outside, and the boulder in front with Durga on her lion
    const L = place(-3.0, 0, 4.5, 0).premultiply(M);
    P.box('granite', L, -0.6, -0.3, -0.6, 0.6, 0.35, 0.6);
    P.frustum('granite', L, 0, 0, 0.35, 1.2, 0.36, 0.36, 0.3, 0.3);
    P.put('nandi', 'granite', M, -1.0, 0, 5.5, Math.PI, 1.2);
    const B = place(4.0, 0, 7.5, Math.PI + 0.3).premultiply(M);
    ST.add(4, 'boulder', new THREE.Matrix4().multiplyMatrices(B, new THREE.Matrix4().compose(new THREE.Vector3(0, 0.9, 0),
      new THREE.Quaternion(), new THREE.Vector3(1.9, 1.5, 1.3))), 0.95);
    P.put('rBeast', 'weathered', B, -0.2, 0.55, 1.1, 0, 1.1, 0.75, 0.16);
    P.put('rStand', 'weathered', B, 0.25, 0.75, 1.15, 0, 0.55, 1.05, 0.16);
    notes.push('the Atiranachanda cave');
  }
  const bf = kit.feature(lm, BOULDER_FOOT);
  if (bf?.ring && bf.ring.length >= 3) {
    // the satellite "building" here is a boulder: one big rock on its footprint
    const o = orient(bf.ring), b = bounds(bf.ring), hh = Math.min(6, bf.bh ?? 5);
    ST.add(5, 'boulder', place(b.cx, gnd(b.cx, b.cz) + hh * 0.28, b.cz, -o.ang, o.len * 0.55, hh * 0.8, o.wid * 0.6), 0.93);
    notes.push('the boulder o385031c9');
  }

  // ------------------------------------------------------------------ the mapped paths, as laid gravel walks
  // laid a little proud of the terrain (with a skirt, so nothing shows under them where the ground dips): the loop
  // round the Tiger Cave, the path from the west gate, the link and the walk round the Atiranachanda
  let walk = 0;
  {
    const g = new GB();
    for (const f of kit.features(lm, 'path')) {
      const line = f.line;
      if (!line || line.length < 2) continue;
      const w = f.id === LOOP ? 1.9 : 1.5;
      const pts: V2[] = [];
      for (let i = 0; i + 1 < line.length; i++) {
        const a = line[i], b = line[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const n = Math.max(1, Math.ceil(len / 2.0));
        for (let j = 0; j < n; j++) pts.push([a[0] + (b[0] - a[0]) * (j / n), a[1] + (b[1] - a[1]) * (j / n)]);
      }
      pts.push(line[line.length - 1]);
      let prev: V3[] | null = null;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q0 = pts[Math.max(0, i - 1)], q1 = pts[Math.min(pts.length - 1, i + 1)];
        const dx = q1[0] - q0[0], dz = q1[1] - q0[1], l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l;
        const yl = gnd(p[0] + sx * w / 2, p[1] + sz * w / 2), yr = gnd(p[0] - sx * w / 2, p[1] - sz * w / 2);
        const cur: V3[] = [[p[0] + sx * w / 2, yl + 0.09, p[1] + sz * w / 2], [p[0] - sx * w / 2, yr + 0.09, p[1] - sz * w / 2],
          [p[0] + sx * w / 2, yl - 0.35, p[1] + sz * w / 2], [p[0] - sx * w / 2, yr - 0.35, p[1] - sz * w / 2]];
        if (prev) {
          g.quad(prev[0], prev[1], cur[1], cur[0], [0, 1, 0]);
          g.quad(prev[0], cur[0], cur[2], prev[2], [sx, 0, sz]);
          g.quad(prev[1], prev[3], cur[3], cur[1], [-sx, 0, -sz]);
          walk += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
        }
        prev = cur;
      }
    }
    P.gb('sand', g);
  }

  // ------------------------------------------------------------------ the fence on the mapped line
  if (ring.length >= 3) fence(P, ring, { closed: true, step: 4, h: 1.2, y: gnd });

  P.build(group);
  ST.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}, ${Math.round(walk)} m of the mapped paths and the site fence. The Atiranachanda cave stands on `
      + 'OSM\'s Shiva Temple point and the boulder on its satellite footprint; the Tiger Cave is not mapped itself, so it stands in '
      + 'the turn its mapped path makes round it; its boulder\'s size, the yali heads and the elephants are illustrated.',
  };
}

const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
const south = (n: V2): V2 => [-n[0], -n[1]];

/** the unit vector along the outline's long axis that points nearer north */
function axisOf(r: V2[], north: V2): V2 {
  const o = orient(r);
  let a: V2 = [Math.cos(o.ang), Math.sin(o.ang)];
  if (dot(a, north) < 0) a = [-a[0], -a[1]];
  return a;
}

/** A yali head looking out (+z), about 1 m: a maned head, the bulging eyes, a long open snout with its fangs, and the
 * curled horn on top, into g at (x, y) on the face, turned by `roll` in the face plane. */
function yaliHead(g: GB, x: number, y: number, z: number, s: number, roll: number) {
  const pts: GB = new GB();
  pts.ellipsoid(0, 0, 0, 0.5, 0.5, 0.36, 7, 3);                 // the maned head
  pts.frustum(0, 0.3, -0.12, 0.22, 0.44, 0.5, 0.3, 0.42, true);  // the snout
  pts.frustum(0, 0.32, -0.32, -0.14, 0.4, 0.46, 0.34, 0.4, true); // the open lower jaw
  for (const sx of [-1, 1]) {
    pts.ellipsoid(sx * 0.2, 0.2, 0.22, 0.11, 0.11, 0.1, 5, 2);   // eyes
    pts.seg([sx * 0.13, 0.32, 0.5], [sx * 0.13, 0.24, 0.56], 0.06, 0.01); // fangs
    pts.seg([sx * 0.16, 0.42, -0.02], [sx * 0.27, 0.6, -0.16], 0.16, 0.09); // the horns, short and curling back
    pts.ellipsoid(sx * 0.42, 0.05, -0.05, 0.14, 0.22, 0.16, 5, 2);             // the ears / mane curls
  }
  const M = new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationZ(roll))
    .multiply(new THREE.Matrix4().makeScale(s, s, s));
  const v = new THREE.Vector3();
  for (let i = 0; i < pts.p.length; i += 3) { v.set(pts.p[i], pts.p[i + 1], pts.p[i + 2]).applyMatrix4(M); g.p.push(v.x, v.y, v.z); }
}

/** The Tiger Cave in frame M (on the sand in front of the boulder, +z east to the sea, +x north). */
function tigerCave(P: Pal, ST: Stones, M: THREE.Matrix4) {
  const rock: PMat = 'weathered', carved: PMat = 'boulder';
  // the boulder: an oblong mass about 10 m long, rounded, its east face dressed nearly flat where the sculptors cut it
  const face = rockFace(P, rock, M, [[-5.4, 2.6], [-4.4, 4.2], [-2.6, 5.2], [0, 5.6], [2.6, 5.3], [4.2, 4.4], [5.4, 3.0]],
    [1.8, 1.6, 1.8, 1.7], 6.5, 'boulder', { lean: 0.03, foot: -1.6, step: 0.5, seed: 9 });
  const fz = (x: number, y: number) => face.z(x, y);
  const zc = fz(0, 2.5);
  // the dressed panel round the cell and niches, the cell's floor 1.8 m up, the two side niches
  const fg = new GB(), dk = new GB(), cg = new GB();
  fg.box(-2.4, 1.6, zc - 0.05, 2.4, 3.9, zc + 0.12, true);
  dk.box(-0.9, 1.8, zc + 0.1, 0.9, 3.4, zc + 0.14);
  for (const sx of [-1, 1]) dk.box(sx * 1.75 - 0.42, 2.0, zc + 0.1, sx * 1.75 + 0.42, 3.3, zc + 0.14);
  // a small porch in front of the cell on two rearing lions with riders, and its cornice
  cg.box(-1.25, 3.4, zc + 0.1, 1.25, 3.75, zc + 0.85, true, true);
  cg.box(-1.05, 1.62, zc + 0.1, 1.05, 1.8, zc + 0.85, true);
  P.gb(carved, fg, M);
  P.gb('darkGranite', dk, M);
  P.gb(carved, cg, M);
  for (const sx of [-1, 1]) {
    P.put('vyala', carved, M, sx * 1.05, 1.8, zc + 0.62, 0, 0.9, 1.6, 0.9);
    // the rider on the rearing lion
    P.put('figure', carved, M, sx * 1.05, 2.75, zc + 0.92, 0, 0.32, 0.55, 0.25);
  }
  // the torana: eleven yali heads in a half ring round the cell and the niches
  const yg = new GB();
  const R = 2.75, cy = 2.2;
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (0.02 + (0.96 * i) / 10);
    const x = Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.92;
    yaliHead(yg, x, y, zc + 0.35, 0.95, a - Math.PI / 2);
  }
  P.gb(carved, yg, M);
  // four rock-cut steps up to the cell, between two rough lion parapets
  const sg = new GB();
  for (let i = 0; i < 4; i++) sg.box(-0.75, -0.6, zc + 0.85 + (3 - i) * 0.42, 0.75, 0.45 * (i + 1) - 0.0, zc + 0.85 + (4 - i) * 0.42);
  P.gb('granite', sg, M);
  for (const sx of [-1, 1]) {
    P.box(rock, M, sx * 1.15 - 0.3, -0.6, zc + 0.85, sx * 1.15 + 0.3, 1.25, zc + 2.6);
    P.put('lion', carved, M, sx * 1.15, 1.25, zc + 2.2, 0, 0.75);
  }
  // the south end (local -x, the viewer's left): two elephant heads with howdah cavities and their four-armed figures,
  // a flagstaff between them, a rough horse beyond
  for (const [x, z] of [[-5.0, zc - 0.6], [-5.6, zc - 2.6]] as const) {
    const L = place(x, 0.3, z, -Math.PI / 2).premultiply(M);
    const eg = new GB();
    eg.ellipsoid(0, 1.5, 0.2, 0.75, 0.85, 0.6, 8, 4);        // the head
    eg.seg([0, 1.25, 0.6], [0, 0.35, 0.85], 0.42, 0.26);      // the trunk
    for (const sx of [-1, 1]) eg.frustum(sx * 0.72, 0.05, 1.0, 2.0, 0.12, 0.7, 0.1, 0.55, true); // ears
    eg.box(-0.55, 2.2, -0.45, 0.55, 2.9, 0.45, true);         // the howdah
    P.gb(carved, eg, L);
    P.box('darkGranite', L, -0.32, 2.3, 0.44, 0.32, 2.85, 0.47);
    P.put('figure', carved, L, 0, 2.32, 0.5, 0, 0.42, 0.5, 0.2);
  }
  P.box('granite', place(-5.7, 0, zc - 1.6, 0).premultiply(M), -0.07, 0, -0.07, 0.07, 3.6, 0.07);
  const hz = place(-7.4, 0, zc - 2.2, -Math.PI / 2).premultiply(M);
  const hg = new GB();
  hg.frustum(0, 0, 0.6, 1.35, 0.5, 1.5, 0.45, 1.3, true);
  hg.seg([0, 1.2, 0.6], [0, 1.9, 0.95], 0.4, 0.3);
  P.gb(rock, hg, hz);
  // the north end (+x): the seated lion with a cavity in its chest
  const lz = place(5.6, 0.2, zc - 1.8, Math.PI / 2).premultiply(M);
  P.put('lion', carved, lz, 0, 0, 0, 0, 2.2);
  P.box('darkGranite', lz, -0.28, 0.75, 0.42, 0.28, 1.35, 0.5);
  // sand drifted against the boulder's foot, and a few stones
  const sand = new GB();
  sand.ellipsoid(0, -1.25, zc - 2.4, 7.4, 1.65, 4.8, 14, 3);
  P.gb('sand', sand, M);
  for (const [x, z, r] of [[-7.8, -4.5, 1.2], [6.9, -5.6, 1.5], [7.6, 1.4, 0.8], [-3.2, -7.5, 1.1]] as const) {
    const v = new THREE.Vector3(x, 0, z).applyMatrix4(M);
    ST.rock(v.x, v.y, v.z, r, 'weathered', { sink: 0.35 });
  }
}
