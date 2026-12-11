// Arulmigu Kachaleeswarar Temple, Armenian Street, George Town (Shiva as Kachaleeswarar, with Soundarambigai): built in
// 1725 by the East India Company's dubash Kalavai Chetty, first consecrated in 1728. It faces east across a tree-lined
// forecourt (Kachali Pagoda Lane) towards Armenian Street and has no rajagopuram: its front is a pillared entrance
// mandapam crowned by a painted stucco parapet with three niches, a small central tower and two domed pavilions.
// Inside: the outer prakaram with the gilded flagstaff, balipitha and Nandi, the sanctum under a three-tier stucco
// vimana, Ambal's south-facing shrine, and a large tank behind the temple to the west.
//
// MAPPED (read from the record at build time):
//   the temple w217849587 (a 26-sided outline, its 2.5D height 5.2 m; suppression "self", so the tiles drop only it):
//   its recessed east front sets the entrance and the axis, its edges carry the prakaram ranges; the tank
//   w47109361 ("Kachaleeswara Temple Reservoir", behind the temple) gets its stepped bank at its mapped water level.
// ILLUSTRATED:
//   the depth of the perimeter ranges and the open courts inside them; the positions and sizes of the sanctum,
//   its mandapams and vimana, Ambal's shrine, the flagstaff group and the sub-shrines; the entrance mandapam's size and
//   its stucco crown; the colours; the tank bank's width.
// FACTS USED (sources):
//   built 1725 by Kalavai Chetty, consecrations 1728, 8 July 1962 and 9 July 1989 (renovation from 20 February 1984):
//   en.wikipedia.org/wiki/Kachchaleswarar_Temple; faces east with a mandapam in front, no rajagopuram, a three-tier
//   stucco Dravida vimana, Ambal standing and facing south, the flagstaff, balipitha and Nandi in the outer prakaram,
//   a large tank to the rear, houses on three sides, the floor a little below the street: wanderingheritager.blogspot.com
//   (December 2022). The entrance's look (dark pillars, a yellow cornice band, the painted stucco parapet with Ganesha,
//   Shiva-Parvati on Nandi and Murugan in three arches, a small towered crown with seven kalasams between two pink
//   domes, the "சிவ சிவ" board with the Om, the gilded flagstaff behind it) and the forecourt of trees: Wikimedia
//   Commons "Facade of Kacchaaleeshwarar Koil, Chennai" and "Front view of Kacchaaleeshwarar Koil, Chennai" (21 June 2014).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, compass, dhvajastambha, dirOf, hall, insideRing, kuduShape, mandapam, nandi, offsetRing,
  place, slab, sub, tank, vimana,
} from './_dravidian';
import { board, parapetLine, rangeStrips, tileDrops } from './_citytemples';
import { type Rect, planFrame, ringArea } from './_templeplan';

const ID = { tank: 'w47109361' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1725);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-33, 22], [22, 22], [21, 4], [20, -16], [27, -16], [27, -28], [-29, -11]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const along = (p: V2) => p[0] * E[0] + p[1] * E[1], lat = (p: V2) => p[0] * Nn[0] + p[1] * Nn[1];
  const at = (s: number, l: number): V2 => [E[0] * s + Nn[0] * l, E[1] * s + Nn[1] * l];
  const F = planFrame([0, 0], C.east, C.north);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const span = (r: V2[], fn: (p: V2) => number) => [Math.min(...r.map(fn)), Math.max(...r.map(fn))];
  const notes: string[] = [];
  const own = tileDrops(kit, lm).find((f) => f.id === lm.osm);
  const y0 = gy(own);

  // ------------------------------------------------------------------ the east front: the recessed middle of the east side
  // the east-facing edges of the outline; the entrance is on the one set furthest back (the recess between two wings)
  const eastEdges: { a: V2; b: V2; s: number; len: number }[] = [];
  for (let i = 0; i < site.length; i++) {
    const a = site[i], b = site[(i + 1) % site.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    if (n[0] * E[0] + n[1] * E[1] > 0.9 && l > 6) eastEdges.push({ a, b, s: (along(a) + along(b)) / 2, len: l });
  }
  const sMax = span(site, along)[1];
  // the longest of the long east-facing edges set furthest back (the outline has two recesses; the street on the
  // temple's axis, Kachaleeswarar Koil Street, meets the long one)
  const longE = eastEdges.filter((e) => e.len > 10), sBack = Math.min(...longE.map((e) => e.s));
  const front = longE.length
    ? longE.filter((e) => e.s < sBack + 1.5).sort((p, q) => q.len - p.len)[0]
    : eastEdges.length ? eastEdges.sort((p, q) => q.len - p.len)[0] : { a: at(sMax, -10) as V2, b: at(sMax, 5) as V2, s: sMax, len: 15 };
  const sF = front.s, latA = (lat(front.a) + lat(front.b)) / 2, half = Math.abs(lat(front.a) - lat(front.b)) / 2;

  // paved courts a little proud of the street (the temple floor is said to be slightly lower; drawn level)
  slab(T, offsetRing(site, -0.45), y0 - 0.4, y0 + 0.15, 'stone');

  // ------------------------------------------------------------------ the entrance mandapam and its stucco crown
  const EW = Math.min(12.5, 2 * half - 1), ED = 5.2, EH = 5.0;
  const ec = at(sF - ED / 2 + 0.4, latA);
  const eTop = mandapam(T, { x: ec[0], z: ec[1], face: C.east, y0, width: EW, depth: ED, height: EH, open: false, cols: 4, rows: 2, plinth: 0.45,
    stone: 'darkGranite', wall: 'lime', roof: 'concrete', parapet: 'none', steps: true });
  crown(T, ec, C.east, y0, EW, ED, eTop);
  board(kit, group, T, place(ec[0], ec[1], C.east, y0), 'சிவ ௐ சிவ', { y: eTop + 0.65, z: ED / 2 + 0.75, h: 0.62, color: '#ffffff', bg: '#3a3f46', glow: 0.6, frame: 'black' });
  notes.push('the entrance mandapam with its stucco crown (no rajagopuram)');

  // ------------------------------------------------------------------ the axis: flagstaff, balipitha, Nandi; the sanctum
  const sIn = sF - ED + 0.4;
  const pf = at(sIn - 3.0, latA), pb = at(sIn - 5.0, latA), pn = at(sIn - 6.8, latA);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, y0, height: 11.5, pedestal: 0.95 });
  balipitha(T, { x: pb[0], z: pb[1], face: C.west, y0, size: 1.1 });
  nandi(T, { x: pn[0], z: pn[1], face: C.west, y0, scale: 0.8 });
  // the maha and ardha mandapams and the sanctum, on the axis towards the tank
  const mE = sIn - 8.6, mW = mE - 12, gW = mW - 6.2;
  const mm = at((mE + mW) / 2, latA);
  const mTop = mandapam(T, { x: mm[0], z: mm[1], face: C.east, y0, width: 9, depth: mE - mW, height: 5.2, open: false, cols: 4, rows: 3, plinth: 0.6,
    wall: 'lime', roof: 'concrete', parapet: 'kavi', steps: true });
  const sc = at((mW + gW) / 2, latA);
  vimana(T, { x: sc[0], z: sc[1], face: C.east, y0, width: 6.2, height: 14.2, walls: true, wallTop: 5.0, tiers: 3, sikhara: 'square', corners: 'nandi', finish: 'painted', detail: 1 });
  // Ambal (Soundarambigai) facing south, north of the sanctum
  const am = at((mE + mW) / 2 - 2, latA + 10.5);
  vimana(T, { x: am[0], z: am[1], face: C.south, y0, width: 4.8, height: 10.2, walls: true, wallTop: 4.2, tiers: 1, sikhara: 'round', corners: 'lion', finish: 'painted', detail: 0 });
  void mTop;
  notes.push('the flagstaff, balipitha and Nandi, the sanctum with its three-tier vimana and Ambal\'s shrine');

  // ------------------------------------------------------------------ the prakaram ranges round the open courts
  // the ranges follow the outline (about 5 m deep); the courts inside are open, the entrance front stays clear
  const entry: Rect = [sF - ED - 0.6, latA - EW / 2 - 0.3, sMax + 1, latA + EW / 2 + 0.3];
  const mid = centroid(site), RD = 5.2, rangeH = y0 + Math.max(4.4, own?.bh ?? 5.2) - 0.55;
  const inEntry = (p: V2) => { const e = F.e(p), n = F.n(p); return e > entry[0] && e < entry[2] && n > entry[1] && n < entry[3]; };
  for (const strip of rangeStrips(site, RD)) {
    for (const part of F.carve(strip, [entry], 6)) {
      hall(T, part, { height: rangeH, y0, roof: 'concrete', parapet: 'none', trim: 'stone',
        verandah: (a, b, n) => {
          const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          return n[0] * (mid[0] - m[0]) + n[1] * (mid[1] - m[1]) > 0 && insideRing(m, offsetRing(site, -2));
        } });
    }
  }
  // one continuous parapet round the outside (kavi stripes) and a plain one round the court
  parapetLine(T, site, rangeH, 0.6, { kavi: true, skip: inEntry });
  parapetLine(T, offsetRing(site, -RD), rangeH, 0.45, { side: -1, skip: inEntry });
  // sub-shrines round the inner court: Ganapathy, Subramaniar, the Navagrahas, Ayyappan
  const subs: [number, number, number][] = [[mW - 2, latA - 9.5, C.north], [mE + 1.5, latA - 9.5, C.north], [mE + 1.5, latA + 9.5, C.south]];
  for (const [s, l, face] of subs) {
    const p = at(s, l);
    vimana(T, { x: p[0], z: p[1], face, y0, width: 3.0, height: 7.0, walls: true, wallTop: 3.4, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0 });
  }
  notes.push('the prakaram ranges and sub-shrines');

  // ------------------------------------------------------------------ the tank behind the temple
  const fT = kit.feature(lm, ID.tank);
  if (fT?.ring) {
    tank(T, { ring: fT.ring, y0: gy(fT), width: 6, rise: 1.6, walk: 2, flights: 3, flightMat: 'lime', lamps: 20 });
    notes.push('the tank\'s stepped bank');
  }
  void ringArea; void sub; void centroid; void kuduShape;

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The temple's outline (w217849587, at its 2.5D height) and the tank behind it are mapped; the `
      + 'entrance mandapam and its crown follow 2014 photos, and the ranges, sanctum, vimana, shrines and their colours are illustrated.',
  };
}

/** The painted stucco crown over the entrance: a yellow cornice band, a parapet with three arched niches holding
 *  figure groups, corner figures, a small towered centre with seven kalasams and two domed pavilions (frame M, front +z). */
function crown(T: Temple, c: V2, face: number, y0: number, W: number, D: number, y: number) {
  const M = place(c[0], c[1], face, y0);
  const prev = T.glow(0.4);
  T.box('paintYellow', M, -W / 2 - 0.45, y - 0.55, D / 2 - 0.2, W / 2 + 0.45, y, D / 2 + 0.5);
  T.box('paintCyan', M, -W / 2 - 0.35, y, D / 2 - 0.4, W / 2 + 0.35, y + 0.5, D / 2 + 0.38);
  const ph = 2.6, y1 = y + 0.5;
  T.box('paintGreen', M, -W / 2 + 0.3, y1, D / 2 - 0.5, W / 2 - 0.3, y1 + ph * 0.42, D / 2 + 0.1);
  // three niches: the big centre one (Shiva and Parvati on Nandi), Ganesha left, Murugan right
  for (const [x, w, h] of [[0, 3.2, 2.6], [-W * 0.3, 2.2, 2.0], [W * 0.3, 2.2, 2.0]] as [number, number, number][]) {
    const Mn = sub(M, x, y1, D / 2 + 0.12);
    T.geo('paintPink', new THREE.ExtrudeGeometry(kuduShape(w, h, 7), { depth: 0.25, bevelEnabled: false, curveSegments: 1 }), Mn);
    T.geo('paintMaroon', new THREE.ShapeGeometry(kuduShape(w * 0.72, h * 0.72, 6), 1), sub(Mn, 0, h * 0.08, 0.27));
    const n = x === 0 ? 3 : 1;
    for (let k = 0; k < n; k++) {
      const fx = (k - (n - 1) / 2) * 0.8, fh = x === 0 && k === 1 ? 1.5 : 1.2;
      T.inst('figure', Mn, fx, 0.1, 0.42, 0, fh * 0.6, fh, fh * 0.45, k === 1 ? 'paintBlue' : 'paintOrange');
    }
  }
  for (const xs of [-1, 1]) T.inst('figure', M, xs * (W / 2 - 0.4), y1, D / 2 + 0.2, 0, 0.8, 1.4, 0.6, 'lime');
  // the towered centre: two receding storeys and a wagon-vault crown with seven kalasams, between two pink domes
  vimana(T, { x: c[0], z: c[1], face, y0, width: 4.4, depth: 2.6, height: y1 + 5.6, base: y1 + 0.2, tiers: 2, sikhara: 'shala', kalasams: 7,
    finish: 'painted', detail: 1, floodlit: 0.4 });
  const R: V2 = [Math.cos(face), -Math.sin(face)];
  for (const xs of [-1, 1]) {
    const x = xs * W * 0.33;
    vimana(T, { x: c[0] + R[0] * x, z: c[1] + R[1] * x, face, y0, width: 1.9, height: y1 + 3.9, base: y1 + 1.1, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0, floodlit: 0.4 });
  }
  T.glow(prev);
}
