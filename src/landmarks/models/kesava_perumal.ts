// Sri Adi Kesava Perumal and Peyalvar Temple, Mylapore (Vishnu as Adi Kesava, with Mayuravalli Thayar): the
// birthplace of Peyalvar, one of the first three Alvars. A rectangular walled compound behind a five-tier
// rajagopuram that faces east, down Kesava Perumal Sannadhi Street; the Chitrakulam tank lies outside, to the north.
//
// MAPPED (read from the record at build time):
//   the site w208570708 (suppression "inside"): an L-shaped outline. Its main block is the Adi Kesava temple; the arm
//   along the south side of Sannadhi Street is the adjoining Sri Vedanta Desikar Devasthanam (Srinivasa Perumal
//   temple, 4 K.P. Sannidhi Street), which OSM includes in the same outline. The two are split at the outline's notch.
//   Every OSM building and satellite footprint the tiles drop for the site, at its 2.5D height (bh): the main shrine
//   range w240869122, the Desikar temple's hall w354476012, and the rest; they are cut where the gopurams, the open
//   court on the axis and the Thayar shrine stand. The Chitrakulam tank (w24270487) is built when the record carries
//   it (it does not yet; see the report).
// ILLUSTRATED:
//   the rajagopuram's size (12 x 9 m base) and height (22 m; no published figure), its place in the east wall on the
//   middle line of the main block, its pale pastel stucco, namam and red name board; the balipitha, gilded flagstaff
//   and Garuda shrine on the axis; the sanctum's two-tier round "Mayura" vimana at the west end of the shrine range,
//   Peyalvar's south-facing shrine in its front mandapam, the Mayuravalli Thayar and Andal shrines; the Desikar
//   temple's small three-tier gopuram facing north on the street (opposite the lane from the tank) and its two
//   vimanas; roof finishes (red-oxide terraces, as in the imagery); the compound walls.
// FACTS USED (sources):
//   five-tier gopuram in a rectangular compound with 10 ft (3 m) walls, two precincts, faces east; the sanctum faces
//   east; bali peetha, flagstaff and the Garuda shrine on the axis facing the sanctum; Peyalvar's shrine in the front
//   mandapam facing south; Mayuravalli Thayar on the western side of the second precinct facing east; Andal facing
//   east; the "Mayura" vimana; Raja Gopuram built in the 1950s; Kalyana mandapam 1938; the tank Chitra Kulam outside:
//   en.wikipedia.org/wiki/Adikesava_Perumal_temple,_Mylapore; tamilnadu-favtourism.blogspot.com (2017);
//   indiancolumbusheritage.com (2011). Kumbhabhishekam 20 November 2024 after months of repairs, the tank mandapam
//   repainted white: mylaporetimes.com (November 2024, March 2025). The gopuram's look (pale stucco, coloured
//   figures, namam on the second tier, red board "ஸ்ரீ ஆதிகேசவப் பெருமாள் / பேயாழ்வார் திருக்கோயில்", seven
//   kalasams, granite base) and the court (gilded flagstaff, Garuda pavilion, flat-roofed pillared mandapam):
//   Wikimedia Commons "Adikesava Perumal1" and "Adikesava Perumal4" (24 September 2015). The Desikar temple's
//   north-facing gopuram with a namam, seen down the lane from the tank: Commons "Vedanta Desikar" (2015);
//   tamilnadu-favtourism.blogspot.com ("Raja Gopuram ... facing North").
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, compass, dhvajastambha, dirOf, gopuram, hall, insideRing, mandapam,
  namam, neerazhi, offsetRing, orientedRect, place, prakaram, slab, sub, tank, vimana,
} from './_dravidian';
import { board, gopuramEnvelope, splitAtNotch, tileDrops } from './_citytemples';
import { rayToRing } from './_stadium';
import { type Rect, planFrame, ringArea } from './_templeplan';

const ID = { shrine: 'w240869122', desikar: 'w354476012', tank: 'w24270487' };
/** the rajagopuram (five tiers, seven kalasams from photos; size and height illustrated) */
const GOP = { w: 12, d: 9, h: 22, base: 6.6 };
/** the Desikar temple's north gopuram (three tiers; illustrated) and its place along the arm's street edge (share
 *  of the edge from its west end, opposite the lane that comes down from the tank) */
const DGOP = { w: 8.4, d: 6, h: 13, base: 4.6, at: 0.3 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1950);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[44, -18], [-66, -18], [-64, 4], [-8, 1], [-6, 28], [47, 23]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const along = (p: V2) => p[0] * E[0] + p[1] * E[1], lat = (p: V2) => p[0] * Nn[0] + p[1] * Nn[1];
  const at = (s: number, l: number): V2 => [E[0] * s + Nn[0] * l, E[1] * s + Nn[1] * l];
  const F = planFrame([0, 0], C.east, C.north);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const span = (r: V2[], fn: (p: V2) => number) => [Math.min(...r.map(fn)), Math.max(...r.map(fn))];
  const notes: string[] = [];

  // the main block (Adi Kesava) and the arm along the street (the Vedanta Desikar Devasthanam)
  const split = splitAtNotch(site, Nn);
  const main = split ? split[0] : site, arm = split ? split[1] : null;
  slab(T, offsetRing(main, -0.45), -0.4, 0.2, 'stone');
  if (arm) slab(T, offsetRing(arm, -0.45), -0.4, 0.2, 'stone');

  // ------------------------------------------------------------------ the east rajagopuram on the axis
  const [l0, l1] = span(main, lat), latA = (l0 + l1) / 2;
  const cm = at(along(centroid(main)), latA);
  const tE = rayToRing(main, cm[0], cm[1], E[0], E[1]);
  const sEast = along(cm) + (Number.isFinite(tE) ? tE : 25);
  const gc = at(sEast - GOP.d / 2 + 0.6, latA);
  const g = gopuram(T, {
    x: gc[0], z: gc[1], face: C.east, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 5, kalasams: 7, finish: 'pastel',
    namam: true, detail: 3, baseHeight: GOP.base, doorWidth: 2.8, doorHeight: 4.2,
  });
  const env = gopuramEnvelope({ width: GOP.w, depth: GOP.d, height: GOP.h, baseHeight: GOP.base });
  {
    // the namam on the second tier over the door, and the red name board on the second stone storey
    const zone = env.tTop - env.B, yN = env.B + zone * 0.27;
    namam(T, sub(g.M, 0, yN, env.dAt(yN + 1) / 2 + 0.45), 1.7, 2.4);
    const yb = env.B1 + 1.25, zb = GOP.d / 2 - 0.25 + 0.06;
    board(kit, group, T, g.M, 'ஸ்ரீ ஆதிகேசவப் பெருமாள்', { y: yb + 0.42, z: zb + 0.14, h: 0.62, color: '#ffffff', bg: '#b3221d', glow: 0.7, frame: 'templeRed' });
    board(kit, group, null, g.M, 'பேயாழ்வார் திருக்கோயில்', { y: yb - 0.3, z: zb + 0.14, h: 0.5, color: '#ffffff', bg: '#b3221d', glow: 0.7 });
  }
  notes.push('the five-tier rajagopuram');

  // ------------------------------------------------------------------ on the axis: balipitha, flagstaff, Garuda
  const sIn = sEast - GOP.d + 0.6;
  const fS = kit.feature(lm, ID.shrine);
  const shrineE = fS?.ring ? span(fS.ring, along)[1] : sIn - 9.5;
  const pb = at(sIn - 1.5, latA), pf = at(sIn - 3.4, latA), pg = at(sIn - 5.9, latA);
  balipitha(T, { x: pb[0], z: pb[1], face: C.east, size: 1.2, gilded: true });
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, height: 12, pedestal: 0.95 });
  garudaShrine(T, place(pg[0], pg[1], C.west, 0));
  // the flat-roofed pillared mandapam from the Garuda shrine to the shrine range (2015 photo)
  if (shrineE < sIn - 7.2) {
    const mc = at((sIn - 7.2 + shrineE) / 2, latA);
    mandapam(T, { x: mc[0], z: mc[1], face: C.east, width: 7.2, depth: sIn - 7.2 - shrineE + 0.4, height: 6.2, open: true, cols: 4, rows: 2, plinth: 0.5, parapet: 'plain', steps: true });
  }
  notes.push('the balipitha, flagstaff and Garuda shrine');

  // ------------------------------------------------------------------ the shrine range, sanctum vimana and Peyalvar
  const reserved: Rect[] = [
    [sEast - GOP.d - 0.6, latA - GOP.w / 2 - 0.5, sEast + 2, latA + GOP.w / 2 + 0.5],
    [shrineE + 0.2, latA - 2.6, sIn + 0.2, latA + 2.6],
  ];
  // Mayuravalli Thayar (west side, facing east) and Andal (facing east): small shrines in the second precinct
  const [s0] = span(main, along);
  const thayar = at(s0 + 8.5, latA - 9.5), andal = at(s0 + 8.5, latA + 10);
  reserved.push([s0 + 5.2, latA - 12.8, s0 + 11.8, latA - 6.2], [s0 + 6, latA + 7.5, s0 + 11, latA + 12.5]);
  let rangeTop = 5.6;
  if (fS?.ring) {
    const y0 = gy(fS), R = orientedRect(fS.ring);
    rangeTop = hall(T, fS.ring, { height: y0 + Math.max(5.2, fS.bh ?? 5), y0, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6 });
    const [a0] = span(fS.ring, along), lc = lat(centroid(fS.ring));
    const sc = at(a0 + 3.4, lc);
    vimana(T, { x: sc[0], z: sc[1], face: C.east, y0, width: Math.min(6.2, R.wid + 0.6), height: rangeTop - y0 + 8.6, base: rangeTop - y0, tiers: 2, sikhara: 'round', corners: 'garuda', finish: 'pastel', detail: 1, namam: true });
    const pc = at(span(fS.ring, along)[1] - 4.2, lc - Math.min(2.4, R.wid / 2 - 1.5));
    vimana(T, { x: pc[0], z: pc[1], face: C.south, y0, width: 3.2, height: rangeTop - y0 + 4.2, base: rangeTop - y0, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
    notes.push('the shrine range with the Mayura vimana and Peyalvar\'s shrine');
  }
  vimana(T, { x: thayar[0], z: thayar[1], face: C.east, width: 4.6, height: 10.5, walls: true, wallTop: 4.4, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  vimana(T, { x: andal[0], z: andal[1], face: C.east, width: 3.8, height: 8.8, walls: true, wallTop: 3.9, tiers: 1, sikhara: 'square', finish: 'pastel', detail: 0 });
  notes.push('the Thayar and Andal shrines');

  // ------------------------------------------------------------------ the Vedanta Desikar Devasthanam in the arm
  let dg: { c: V2; face: number } | null = null;
  if (arm) {
    // its street edge: the arm's edge whose outward normal looks most nearly north
    const r = ccw(arm);
    let best = -2, ea: V2 = r[0], eb: V2 = r[1];
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 6) continue;
      const nrm: V2 = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
      const k = nrm[0] * Nn[0] + nrm[1] * Nn[1];
      if (k > best) { best = k; ea = a; eb = b; }
    }
    const [west, east] = along(ea) < along(eb) ? [ea, eb] : [eb, ea];
    const p: V2 = [west[0] + (east[0] - west[0]) * (1 - DGOP.at), west[1] + (east[1] - west[1]) * (1 - DGOP.at)];
    const c: V2 = [p[0] - Nn[0] * (DGOP.d / 2 - 0.4), p[1] - Nn[1] * (DGOP.d / 2 - 0.4)];
    dg = { c, face: C.north };
    const dgo = gopuram(T, { x: c[0], z: c[1], face: C.north, width: DGOP.w, depth: DGOP.d, height: DGOP.h, tiers: 3, kalasams: 5, finish: 'painted', namam: true, detail: 2, baseHeight: DGOP.base, doorWidth: 2.2 });
    const denv = gopuramEnvelope({ width: DGOP.w, depth: DGOP.d, height: DGOP.h, baseHeight: DGOP.base });
    const yN = denv.B + (denv.tTop - denv.B) * 0.3;
    namam(T, sub(dgo.M, 0, yN, denv.dAt(yN + 1) / 2 + 0.42), 1.5, 2.1);
    reserved.push([along(c) - DGOP.w / 2 - 0.5, lat(c) - DGOP.d / 2 - 1.2, along(c) + DGOP.w / 2 + 0.5, lat(c) + DGOP.d / 2 + 2]);
    // Srinivasa Perumal's and Vedanta Desikar's shrines on the Desikar hall
    const fD = kit.feature(lm, ID.desikar);
    if (fD?.ring && insideRing(centroid(fD.ring), offsetRing(arm, 4))) {
      const y0 = gy(fD), top = hall(T, fD.ring, { height: y0 + Math.max(5, fD.bh ?? 6.3), y0, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6 });
      const R = orientedRect(fD.ring), cc = centroid(fD.ring);
      const [d0, d1] = span(fD.ring, along);
      const v1 = at(d0 + 3.2, lat(cc)), v2 = at(d1 - 4.2, lat(cc) + Math.min(3, R.wid / 4));
      vimana(T, { x: v1[0], z: v1[1], face: C.east, y0, width: Math.min(5.2, R.wid * 0.6), height: top - y0 + 6.8, base: top - y0, tiers: 2, sikhara: 'round', finish: 'painted', detail: 1, namam: true });
      vimana(T, { x: v2[0], z: v2[1], face: C.north, y0, width: 3.4, height: top - y0 + 4.4, base: top - y0, tiers: 1, sikhara: 'square', finish: 'painted', detail: 0 });
    }
    notes.push('the Vedanta Desikar temple with its north gopuram');
  }

  // ------------------------------------------------------------------ every other building the tiles drop
  for (const f of tileDrops(kit, lm)) {
    if (!f.ring || f.id === ID.shrine || (f.id === ID.desikar && arm)) continue;
    const y0 = gy(f);
    for (const part of F.carve(f.ring, reserved, 3)) {
      const small = ringArea(part) < 40, inArm = arm ? insideRing(centroid(part), arm) : false;
      const inward = (a: V2, b: V2, n: V2) => {
        const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = centroid(main);
        const dx = c[0] - m[0], dz = c[1] - m[1], l = Math.hypot(dx, dz) || 1;
        return !inArm && (n[0] * dx + n[1] * dz) / l > 0.6;
      };
      hall(T, part, { height: y0 + Math.max(3.6, f.bh ?? 5), y0, roof: 'terracotta', parapet: small ? 'painted' : 'kavi', parapetH: small ? 0.45 : 0.6, verandah: small ? undefined : inward });
    }
  }
  notes.push('the ranges and halls on every dropped footprint');

  // ------------------------------------------------------------------ compound walls (10 ft), open at the gopurams
  const notch = (p: V2) => (arm ? insideRing(p, offsetRing(arm, 0.9)) && insideRing(p, offsetRing(main, 0.9)) : false);
  prakaram(T, main, {
    height: 3.05, thick: 0.6, lamps: 12,
    skip: (p) => (Math.abs(lat(p) - latA) < GOP.w / 2 + 0.2 && Math.abs(along(p) - (sEast - GOP.d / 2)) < GOP.d / 2 + 2) || notch(p),
  });
  if (arm && dg) {
    const d = dg;
    prakaram(T, arm, {
      height: 3.05, thick: 0.6, lamps: 12,
      skip: (p) => (Math.abs(along(p) - along(d.c)) < DGOP.w / 2 + 0.2 && Math.abs(lat(p) - lat(d.c)) < DGOP.d / 2 + 2) || notch(p),
    });
  }

  // ------------------------------------------------------------------ the Chitrakulam tank, when the record carries it
  const fT = kit.feature(lm, ID.tank);
  if (fT?.ring) {
    tank(T, { ring: fT.ring, y0: gy(fT), width: 8, rise: 1.6, walk: 2.2, flights: 3, flightMat: 'lime', lamps: 24 });
    const R = orientedRect(fT.ring), c = centroid(fT.ring);
    neerazhi(T, { x: c[0], z: c[1], face: angleOf(R.v), y0: gy(fT), size: 9, pillars: 4, finish: 'whitewash', tower: 2.6, towerWidth: 2.2, namam: true, bands: ['lime', 'offwhite'] });
    notes.push('the Chitrakulam tank');
  }

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The L-shaped site (w208570708, Adi Kesava's compound and the adjoining Vedanta Desikar `
      + 'temple), the shrine range and every dropped footprint (at its 2.5D height) are mapped; the five-tier east rajagopuram '
      + 'with its namam and name board follows 2015 photos, while its size and height, the vimanas, shrine positions and colours are illustrated.',
  };
}

/** The Garuda shrine on the axis facing the sanctum: a small pillared pavilion with Garuda kneeling under a tiered top. */
function garudaShrine(T: Temple, M: THREE.Matrix4) {
  T.box('granite', M, -1.3, -1.5, -1.3, 1.3, 0.7, 1.3);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.box('granite', M, xs * 1.0 - 0.16, 0.7, zs * 1.0 - 0.16, xs * 1.0 + 0.16, 3.1, zs * 1.0 + 0.16);
  T.box('granite', M, -1.35, 3.1, -1.35, 1.35, 3.4, 1.35);
  T.frustum('lime', M, 0, 0, 3.4, 4.0, 2.5, 2.5, 1.8, 1.8, true);
  T.frustum('paintBlue', M, 0, 0, 4.0, 4.6, 1.6, 1.6, 1.0, 1.0, true);
  T.inst('kalasam', M, 0, 4.6, 0, 0, 0.45, 0.75, 0.45, 'gold');
  // Garuda, kneeling with folded hands, facing the sanctum (+z of the frame)
  T.box('paintBlue', M, -0.3, 0.7, -0.25, 0.3, 1.5, 0.25);
  T.box('gold', M, -0.22, 1.5, -0.18, 0.22, 1.85, 0.18);
  for (const xs of [-1, 1]) T.quad('paintGreen', M, [xs * 0.28, 1.0, -0.1], [xs * 0.72, 1.45, -0.2], [xs * 0.62, 1.75, -0.2], [xs * 0.28, 1.55, -0.1], [xs, 0, 0]);
}
