// Arulmigu Subramaniya Swamy Temple, Thiruttani: the fifth of Murugan's six abodes, on the hilltop above the town,
// facing east. A walled block of red-oxide terraced ranges round the inner court of the sanctum, whose three-tier Ananda
// vimana is clad in gold; a blue sheet roof shelters the queue along its east side. East of it, at the edge of the
// hill, stands the new nine-tier rajagopuram, finished but still without its kalasams, and below it the pilgrims' path
// of 365 steps (one for each day of the year) goes down the east face to the Saravana Poigai tank at the foot. Cars
// and buses come up the ghat road to the parking south of the temple.
//
// MAPPED (read from the record at build time):
//   the temple w830928034 (OSM maps the walled block as one building; the tiles drop it and this model stands in for
//   everything inside it); the hilltop road w830928032 (the last stretch of the ghat road, from the parking up to the
//   temple's south-east), which gets its black-and-white parapets where the hill falls away, and street lamps. All of
//   it stands on the record's 10 m terrain grid (kit.groundAt). Built when the record carries them (it does not yet; see
//   the report): the steps path OSM w830928027 and the Tiruttani temple tank (Saravana Poigai) w372780748.
// ILLUSTRATED:
//   the levelled platform the block stands on (at the highest smoothed ground under it, retaining walls below);
//   the plan inside the block (from Bing imagery: the inner court, the gold vimana 6.7 m west and 2.9 m north of the
//   block's centroid, a second tower 20 m east of it, the red-oxide ranges and the blue east shelter); the old three-tier
//   east gopuram and the west gopuram on the axis (HR&CE lists a Vijayanagara west gopuram without its tiers); the new
//   rajagopuram's place (imagery: its pink top 103 m east of the centroid, at the hill's edge), its 7.6 m foundation and
//   the raised approach from the temple; the stairway's line (straight, along OSM w830928027, which the record does not
//   carry), its width and parapets, rest mandapams and lamps; all heights not in the data and the colours.
// FACTS USED (sources):
//   east rajagopuram 9 tiers, 123 x 40 x 60 ft (height, depth, width), 20th to 21st century, kalasam field blank; a west
//   gopuram of the Vijayanagara period; deity faces east; kumbhabhishekams 7 Feb 2011, 2003, 1986; Saravana Poigai
//   (Kumara Theertham) at the foot of the hill, square, granite steps, 58,696 sq ft; the steps festival on 31 Dec and
//   1 Jan (HR&CE temple 1506, tiruttanimurugan.hrce.tn.gov.in: towers.php, tanks.php, consecrated.php, structure.php,
//   speciality.php, tid=1506). The rajagopuram begun 18 Nov 2009 on a 25 ft foundation and finished in Nov 2017
//   (temple.dinamalar.com 14 Dec 2017); repainting under way and steps from it to the car street being built
//   (dinamalar.com 30 Jan 2026); its consecration was aimed at Feb 2026 but no report says it has happened; the east
//   side closed for works since 11 Oct 2026, devotees entering by the west gopuram (dinakaran.com 12 Oct 2026). The new
//   tower built in front of the old three-tier east gopuram; the Ananda vimana of three tiers, gold-plated in 2010
//   (veludharan.blogspot.com, July 2022 visit). Look: the rajagopuram painted pink, teal, blue and red on a slate-blue
//   base, no kalasams on its crown, the plains seen through its gate (Wikimedia Commons "Thiruttani Temple Rajagopuram",
//   17 May 2025, and "திருத்தணி", 28 Dec 2022); the ghat road with black-and-white parapets and tall street lamps
//   (Commons "Thiruttani Temple from the Road leading up to it", 17 May 2025); open steps with whitewashed parapets and
//   a red-and-white striped wall (Commons "Thiruthani Murugan Temple", 2 Feb 2020).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, clipHalf, compass, dhvajastambha, gopuram, hall, insideRing, neerazhi, offsetRing, place, stripes, tank,
  vimana,
} from './_dravidian';
import { type Rect, planFrame } from './_templeplan';
import { dropInstances, lampPosts, lineLength, paving, peacock, stripedParapet, terrainStairs } from './_templesite';

const ID = { temple: 'w830928034', road: 'w830928032', steps: 'w830928027', tank: 'w372780748' };
/** HR&CE: 123 ft high, 60 ft wide (across the gate), 40 ft deep; a 25 ft (7.6 m) foundation where it stands on the slope */
const RAJA = { w: 18.3, d: 12.2, h: 37.5, base: 10.4, found: 7.6, at: [103, 5] as V2 };
const OLD_EAST = { w: 10, d: 7.6, h: 14.5, base: 5.2 };
const WEST = { w: 10.6, d: 8, h: 15.5, base: 5.6 };
/** plan rectangles [east0, north0, east1, north1] from the block's centroid (Bing imagery) */
const COURT: Rect = [-20, -12.5, 23, 11];
const EAST_STRIP = 23;
const SANCTUM: Rect = [-12, -2.6, -1.4, 8.4];
const MAHAMANDAPAM: Rect = [-1.4, -4.2, 12, 10];
const AXIS_N = 2.9;
const AT = { vimana: [-6.7, 2.9] as V2, second: [20.2, 4.4] as V2 };
/** the stairway: from the rajagopuram's east face, straight down the east face towards the tank (illustrated line) */
const STEPS_END: V2 = [476.5, 32];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2011);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const gat = (p: V2) => kit.groundAt(lm, p[0], p[1]);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-45, -33], [47, -33], [47, 33], [-45, 33]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const o = centroid(site);
  const F = planFrame(o, C.east, C.north);
  const notes: string[] = [];
  // the terrain grid's reach (model frame test), so nothing is built where the ground is no longer known
  const g = lm.grid;
  const inGrid = (p: V2) => {
    if (!g) return Math.hypot(p[0], p[1]) < 150;
    const [wx, wz] = kit.toWorld(lm, p[0], p[1]);
    return wx > g.x0 + 4 && wx < g.x0 + (g.nx - 1) * g.step - 4 && wz > g.z0 + 4 && wz < g.z0 + (g.nz - 1) * g.step - 4;
  };
  // the levelled summit: the block stands on one platform at the highest ground under it (the smoothed terrain
  // rises 2.6 m to the west and falls 2.6 m to the north-east), with granite retaining walls down to the slope
  let hiG = -Infinity, loG = Infinity;
  {
    const es = site.map(F.e), ns = site.map(F.n);
    for (let e = Math.min(...es); e <= Math.max(...es); e += 6) for (let n = Math.min(...ns); n <= Math.max(...ns); n += 6) {
      const p = F.at(e, n);
      if (!insideRing(p, site)) continue;
      hiG = Math.max(hiG, gat(p)); loG = Math.min(loG, gat(p));
    }
    for (const p of site) { hiG = Math.max(hiG, gat(p)); loG = Math.min(loG, gat(p)); }
  }
  const yT = Number.isFinite(hiG) ? hiG + 0.3 : gy(feat(ID.temple));
  paving(T, offsetRing(site, 1.2), [], (Number.isFinite(loG) ? loG : yT) - 1.6, yT - 0.02, 'granite');

  // ---- the temple block: red-oxide ranges round the inner court, the blue queue shelter along the east side
  const eastGop = F.at(Math.max(...site.map(F.e)) - OLD_EAST.d / 2 + 0.8, AXIS_N);
  const westGop = F.at(Math.min(...site.map(F.e)) + WEST.d / 2 - 0.8, AXIS_N);
  const gapE: Rect = [F.e(eastGop) - OLD_EAST.d / 2 - 0.4, AXIS_N - OLD_EAST.w / 2 - 0.4, F.e(eastGop) + 10, AXIS_N + OLD_EAST.w / 2 + 0.4];
  const gapW: Rect = [F.e(westGop) - 10, AXIS_N - WEST.w / 2 - 0.4, F.e(westGop) + WEST.d / 2 + 0.4, AXIS_N + WEST.w / 2 + 0.4];
  const west = clipHalf(site, F.E[0], F.E[1], EAST_STRIP + F.E[0] * o[0] + F.E[1] * o[1]);
  const eastStrip = clipHalf(site, -F.E[0], -F.E[1], -(EAST_STRIP + F.E[0] * o[0] + F.E[1] * o[1]));
  const towardsCourt = (a: V2, b: V2, n: V2) => {
    const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = F.centre(COURT), d: V2 = [c[0] - m[0], c[1] - m[1]];
    return Math.hypot(b[0] - a[0], b[1] - a[1]) > 8 && n[0] * d[0] + n[1] * d[1] > 0.5 * Math.hypot(d[0], d[1]);
  };
  for (const part of F.carve(west, [COURT, gapW], 8)) {
    hall(T, part, { height: yT + 7.6, y0: yT, wall: 'lime', roof: 'terracotta', parapet: 'kavi', parapetH: 0.6, trim: 'stone', verandah: towardsCourt, pillar: 'granite', stripes: (a, b, n) => !towardsCourt(a, b, n) });
  }
  for (const part of F.carve(eastStrip, [gapE], 8)) {
    hall(T, part, { height: yT + 6.4, y0: yT, wall: 'offwhite', roof: 'roofBlue', parapet: 'none', trim: 'stone', verandah: (_a, _b, n) => n[0] * F.E[0] + n[1] * F.E[1] > 0.3, pillar: 'paintYellow' });
  }
  paving(T, F.rect(COURT), [], yT - 0.1, yT + 0.16);
  // bulb strings along the ranges' outer parapets (the temple is lit up at night)
  {
    const o2 = offsetRing(site, 0.1);
    for (let i = 0; i < o2.length; i++) {
      const a = o2[i], b = o2[(i + 1) % o2.length], m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (F.e(m) > EAST_STRIP || Math.hypot(b[0] - a[0], b[1] - a[1]) < 2) continue;
      const n: V2 = [(b[1] - a[1]), -(b[0] - a[0])];
      T.soup.quad('lamp', [a[0], yT + 7.42, a[1]], [b[0], yT + 7.42, b[1]], [b[0], yT + 7.54, b[1]], [a[0], yT + 7.54, a[1]], [n[0], 0, n[1]]);
    }
  }
  notes.push('the red-oxide ranges, the blue east shelter and the inner court');

  // ---- the inner court: the sanctum with the gold Ananda vimana, the mahamandapam, a second tower, flagstaff and peacock
  const sTop = hall(T, F.rect(SANCTUM), { height: yT + 6.6, y0: yT, wall: 'granite', roof: 'stone', parapet: 'plain', parapetH: 0.45, trim: 'stone' });
  const vc = F.at(AT.vimana[0], AT.vimana[1]);
  vimana(T, { x: vc[0], z: vc[1], face: C.east, y0: yT, width: 6.4, height: sTop - yT + 10.8, base: sTop - yT - 0.05, tiers: 3, sikhara: 'square', finish: 'gilded', kalasams: 1, detail: 2, corners: 'lion', floodlit: 0.6 });
  hall(T, F.rect(MAHAMANDAPAM), { height: yT + 6.0, y0: yT, wall: 'granite', roof: 'stone', parapet: 'kavi', parapetH: 0.5, trim: 'stone', verandah: (_a, _b, n) => n[0] * F.E[0] + n[1] * F.E[1] > 0.7, pillar: 'granite' });
  const sc = F.at(AT.second[0], AT.second[1]);
  const s2 = hall(T, F.rect([AT.second[0] - 2.6, AT.second[1] - 2.6, AT.second[0] + 2.6, AT.second[1] + 2.6]), { height: yT + 4.4, y0: yT, wall: 'lime', roof: 'stone', parapet: 'plain', parapetH: 0.35, trim: 'stone', stripes: () => true });
  vimana(T, { x: sc[0], z: sc[1], face: C.east, y0: yT, width: 4.2, height: s2 - yT + 5.2, base: s2 - yT - 0.05, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  {
    const pf = F.at(15.6, AXIS_N), pb = F.at(17.6, AXIS_N), pm = F.at(13.8, AXIS_N);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, y0: yT, height: 11, pedestal: 0.9 });
    balipitha(T, { x: pb[0], z: pb[1], face: C.west, y0: yT, size: 1.1, gilded: true });
    peacock(T, place(pm[0], pm[1], C.west, yT));
  }
  notes.push('the gold Ananda vimana over the sanctum');

  // ---- the old three-tier east gopuram and the west gopuram on the axis
  gopuram(T, { x: eastGop[0], z: eastGop[1], face: C.east, y0: yT, width: OLD_EAST.w, depth: OLD_EAST.d, height: OLD_EAST.h, tiers: 3, kalasams: 5, finish: 'painted', baseHeight: OLD_EAST.base, detail: 1, doorWidth: 2.4, doorHeight: 3.4 });
  gopuram(T, { x: westGop[0], z: westGop[1], face: C.west, y0: yT, width: WEST.w, depth: WEST.d, height: WEST.h, tiers: 3, kalasams: 5, finish: 'painted', baseHeight: WEST.base, detail: 1, doorWidth: 2.6, doorHeight: 3.6 });
  notes.push('the old east gopuram and the west gopuram');

  // ---- the new nine-tier rajagopuram at the edge of the hill, on its foundation; its crown still without kalasams
  const rc = F.at(RAJA.at[0], RAJA.at[1]);
  const R = new Temple(kit, 2017);
  let low = Infinity;
  for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [0, 0]]) low = Math.min(low, gat(F.at(RAJA.at[0] + a * RAJA.d, RAJA.at[1] + b * RAJA.w)));
  const yR = Math.min(yT, gat(rc) + RAJA.found);
  {
    const M = place(rc[0], rc[1], C.east, 0);
    R.box('granite', M, -RAJA.w / 2 - 2.2, low - 1.5, -RAJA.d / 2 - 2.2, RAJA.w / 2 + 2.2, yR + 0.2, RAJA.d / 2 + 2.2);
    R.box('stone', M, -RAJA.w / 2 - 2.4, yR + 0.2, -RAJA.d / 2 - 2.4, RAJA.w / 2 + 2.4, yR + 0.55, RAJA.d / 2 + 2.4);
  }
  gopuram(R, {
    x: rc[0], z: rc[1], face: C.east, y0: yR + 0.55, width: RAJA.w, depth: RAJA.d, height: RAJA.h, tiers: 9, finish: 'painted', stone: 'roofBlue',
    baseHeight: RAJA.base, detail: 2, topWidth: 0.44, topDepth: 0.4, doorWidth: 3.6, doorHeight: 6.4,
  });
  // the lightning arrester on the crown
  R.box('darkSteel', place(rc[0], rc[1], C.east, 0), -0.05, yR + 0.55 + RAJA.h - 3.4, -0.05, 0.05, yR + 0.55 + RAJA.h + 2.6, 0.05);
  // the raised approach from the temple's east gate to the tower (the link to the car street being built in 2026)
  approach(T, F, gat, [F.e(eastGop) + OLD_EAST.d / 2, RAJA.at[0] - RAJA.d / 2 - 2.4], AXIS_N, 9, yT, yR + 0.55);
  notes.push('the new nine-tier rajagopuram on its foundation, still without kalasams');

  // ---- the 365 steps down the east face, from the tower towards the tank (the mapped path when the record carries it)
  const top = F.at(RAJA.at[0] + RAJA.d / 2 + 2.4, RAJA.at[1]);
  const fSt = feat(ID.steps);
  let line: V2[] = [top, F.at(STEPS_END[0], STEPS_END[1])];
  if (fSt?.line && fSt.line.length >= 2) {
    const l = fSt.line.slice();
    const d0 = Math.hypot(l[0][0] - top[0], l[0][1] - top[1]), d1 = Math.hypot(l[l.length - 1][0] - top[0], l[l.length - 1][1] - top[1]);
    line = [top, ...(d0 <= d1 ? l : l.reverse())];
  }
  const built = terrainStairs(T, kit, lm, line, { width: 4.6, treads: 365, parapet: 0.95, lampEvery: 30, stop: (p) => !inGrid(p) });
  // rest mandapams beside the stairway every hundred treads
  {
    const L = lineLength(line);
    for (let k = 1; k * 100 < built; k++) restMandapam(T, kit, lm, line, (L * k * 100) / 365);
  }
  notes.push(`${built} of the 365 steps (to the edge of the terrain grid)`);

  // ---- the hilltop road: parapets where the hill falls away, street lamps
  const fR = feat(ID.road);
  if (fR?.line && fR.line.length >= 2) {
    const l = fR.line;
    for (const side of [-1, 1]) {
      const off = side * 4.4;
      // a parapet only along the stretches where the ground drops away on that side
      let run: V2[] = [];
      const flush = () => { if (run.length >= 2) stripedParapet(T, kit, lm, run, { offsets: [0], stop: (p) => !inGrid(p) }); run = []; };
      for (let i = 0; i + 1 < l.length; i++) {
        const a = l[i], b = l[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.5) continue;
        const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: V2 = [t[1], -t[0]];
        for (let s = 0; s < L; s += 6) {
          const p: V2 = [a[0] + t[0] * s, a[1] + t[1] * s], q: V2 = [p[0] + n[0] * off, p[1] + n[1] * off];
          const drop = gat(p) - gat([p[0] + n[0] * side * 14, p[1] + n[1] * side * 14]);
          if (drop > 1.2) run.push(q); else flush();
        }
      }
      flush();
    }
    lampPosts(T, kit, lm, l, { every: 28, off: 4.8, height: 8.5, stop: (p) => !inGrid(p) });
    notes.push('the hilltop road\'s parapets and lamps');
  }

  // ---- the Saravana Poigai at the foot of the steps, when the record carries it
  const fT = feat(ID.tank);
  if (fT?.ring) {
    const y0 = gy(fT);
    tank(T, { ring: fT.ring, y0, width: 7, rise: 1.7, walk: 2.6, parapet: 1.0, kavi: true, stone: 'granite', flights: 4, flightMat: 'lime', lamps: 22 });
    const c = centroid(fT.ring);
    neerazhi(T, { x: c[0], z: c[1], face: C.east, y0, size: 8, pavilion: 5.6, pillars: 4, finish: 'granite', tower: 3.2, towerWidth: 2.4, bands: ['granite', 'stone'] });
    notes.push('the Saravana Poigai');
  }

  T.build(group);
  // the rajagopuram's kalasams have not been fixed yet (May 2025 photo; no consecration reported): built apart, then
  // its kalasams are taken off
  const rg = new THREE.Group();
  R.build(rg);
  dropInstances(rg, 'kalasam');
  for (const c of [...rg.children]) group.add(c);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The temple block, the hilltop road and the terrain are mapped; the rajagopuram follows HR&CE `
      + '(9 tiers, 123 ft) and 2022 to 2026 photos, while its place, the plan inside the block, the old east and west gopurams and the '
      + 'stairway\'s line are illustrated. The steps path and the Saravana Poigai are built once the record carries them.',
  };
}

/** A raised paved approach along the axis (east0..east1 in plan metres) at north n, w wide, its level running from y0
 *  to y1, with retaining walls down to the terrain and low white parapets. */
function approach(T: Temple, F: ReturnType<typeof planFrame>, gat: (p: V2) => number, [e0, e1]: [number, number], n: number, w: number, y0: number, y1: number) {
  const k = Math.max(2, Math.round((e1 - e0) / 4));
  for (let i = 0; i < k; i++) {
    const a = e0 + ((e1 - e0) * i) / k, b = e0 + ((e1 - e0) * (i + 1)) / k, y = y0 + ((y1 - y0) * (i + 0.5)) / k;
    const ring = F.rect([a, n - w / 2, b, n + w / 2]);
    const low = Math.min(...ring.map(gat));
    const c = F.at((a + b) / 2, n), M = place(c[0], c[1], Math.atan2(F.E[0], F.E[1]), 0);
    T.box('granite', M, -w / 2, low - 1.2, -(b - a) / 2 - 0.02, w / 2, y - 0.1, (b - a) / 2 + 0.02);
    T.box('stone', M, -w / 2 + 0.2, y - 0.1, -(b - a) / 2 - 0.02, w / 2 - 0.2, y + 0.05, (b - a) / 2 + 0.02);
    for (const xs of [-1, 1]) T.box('lime', M, xs * (w / 2 - 0.15) - 0.15, y - 0.1, -(b - a) / 2, xs * (w / 2 - 0.15) + 0.15, y + 0.9, (b - a) / 2);
  }
}

/** A small open rest mandapam beside the stairway at distance s along it: four pillars, a kavi-striped parapet. */
function restMandapam(T: Temple, kit: Kit, lm: Landmark, line: V2[], s: number) {
  let acc = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + L < s) { acc += L; continue; }
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: V2 = [t[1], -t[0]], u = s - acc;
    const c: V2 = [a[0] + t[0] * u + n[0] * 5.6, a[1] + t[1] * u + n[1] * 5.6], sz = 4.2, h = 3.4;
    const gs = [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => kit.groundAt(lm, c[0] + x * sz / 2, c[1] + z * sz / 2));
    const y = Math.max(...gs), M = place(c[0], c[1], Math.atan2(-n[0], -n[1]), y);
    T.box('granite', M, -sz / 2 - 0.3, Math.min(...gs) - y - 1.5, -sz / 2 - 0.3, sz / 2 + 0.3, 0.6, sz / 2 + 0.3);
    for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * (sz / 2 - 0.3), 0.6, zs * (sz / 2 - 0.3), 0, 0.38, h - 1.0, 0.38, 'granite');
    T.box('granite', M, -sz / 2 - 0.2, h - 0.4, -sz / 2 - 0.2, sz / 2 + 0.2, h - 0.1, sz / 2 + 0.2);
    T.box('lime', M, -sz / 2 - 0.25, h - 0.1, -sz / 2 - 0.25, sz / 2 + 0.25, h + 0.4, sz / 2 + 0.25);
    const ring: V2[] = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as V2[]).map(([x, z]) => {
      const p = new THREE.Vector3(x * (sz / 2 + 0.25), 0, z * (sz / 2 + 0.25)).applyMatrix4(M);
      return [p.x, p.z] as V2;
    });
    for (let k = 0; k < 4; k++) {
      const p = ring[k], q = ring[(k + 1) % 4], nn: V2 = [(q[1] - p[1]) / sz, -(q[0] - p[0]) / sz];
      stripes(T, p, q, nn, 0.03, y + h - 0.05, y + h + 0.35, 0.9, 0.42);
    }
    return;
  }
}
