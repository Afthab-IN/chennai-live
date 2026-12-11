// Veeraraghava Swamy Temple, Tiruvallur (Thiruevvul), a Divya Desam run by the Ahobila Mutt: Vishnu reclining on the
// serpent as Vaidya Veeraraghava, facing east, his head to the south, under the Vijayakoti vimana, with Kanakavalli
// Thayar. A walled rectangle of red-oxide terraced ranges and courts, entered from the east through a five-tier painted
// rajagopuram; the great Hrudhayathabha Nasini tank lies across the road to the south, with its central mandapam.
//
// MAPPED (read from the record at build time):
//   the site w910297560 (OSM maps the whole walled compound, 113 x 57 m, as one building; the tiles drop it, so this
//   model stands in for everything inside): the compound wall runs on its outline and the temple axes follow it; the
//   entrance mandapam before the gopuram, the satellite footprint o43d61c40 east of the road, sets the line of the
//   gopuram and the axis. The Hrudhayathabha Nasini tank (OSM w174970717, 2.4 ha, directly south across the road) is
//   built when the record carries it (it does not yet; see the report): ghats on its outline and the central mandapam.
// ILLUSTRATED:
//   the ranges inside (six red-oxide terraced blocks read from Esri imagery, within about 2 m), the rajagopuram's size
//   and height (26 m; no published figure was found) and its place on the east wall, the sanctum and its oblong vimana,
//   the Thayar shrine, the small white shrines seen in the courts, the flagstaff, balipitha and Garuda shrine on the axis,
//   the wall height and stripes, the mesh cage over the gopuram's kalasams, colours and lamps.
// FACTS USED (sources):
//   five-tier rajagopuram on the east, the main entrance; two four-pillared mandapams and a sixteen-pillared one before
//   it, joined to it by a concrete mandapam; the deity reclining, head to the south, facing east; the Vijayakoti vimana;
//   tank 7 acres (veludharan.blogspot.com, November 2019; ta.wikipedia.org; en.wikipedia.org/wiki/Veeraraghava_Swamy_Temple).
//   Samprokshanam 7 June 2015, including the tank, the previous in 1998; run by the Ahobila Mutt (Deccan Chronicle
//   31 May 2015). The temple on the tank's north bank, a central mandapam in the tank (tiruvallur.nic.in, 2018). Look:
//   the rajagopuram densely painted in red, blue, green, pink and gold with a large white and red namam on its top tier and
//   a wire-mesh cage over the kalasams (Wikimedia Commons "TNT16-904 Gopuram Veeraraghava Swamy temple Tiruvallur",
//   4 Sep 2016); the tank full of water with a pale stone pillared mandapam and its small tower in the middle (Commons
//   "Tiruvallur9", 21 May 2016). No works are reported for 2025 or 2026, so no scaffolding is shown.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, compass, dhvajastambha, gopuram, hall, namam, neerazhi, place,
  prakaram, sub, tank, vimana,
} from './_dravidian';
import { gopuramEnvelope } from './_citytemples';
import { type Rect, planFrame } from './_templeplan';
import { paving } from './_templesite';

const ID = { site: 'w910297560', mandapam: 'o43d61c40-048d-46', tank: 'w174970717' };
/** five tiers; size and height illustrated (no published figure) */
const GOP = { w: 16, d: 11, h: 26, base: 7.6 };
const WALL = { h: 5.2, thick: 0.8 };
/** the red-oxide terraced ranges inside, as plan rectangles [east0, north0, east1, north1] (metres from the compound's
 *  centroid along its own east and north), read from Esri imagery; the height of each */
const RANGES: { r: Rect; h: number }[] = [
  { r: [-55.4, -9.4, -39.4, 6.2], h: 6.2 },
  { r: [-39.4, -12.6, -16.4, 8.0], h: 7.4 },
  { r: [-35.2, 8.0, -21.1, 19.6], h: 6.4 },
  { r: [-16.4, 3.4, 18.4, 10.6], h: 6.6 },
  { r: [18.4, -25.7, 41.0, 7.6], h: 6.4 },
  { r: [2.5, -27.2, 18.4, -17.0], h: 5.6 },
];
/** the sanctum (on the axis in the big western block), the Thayar shrine, small white shrines seen in the courts */
const AT = { sanctum: -29, thayar: [-28.2, 14.6] as V2, shrines: [[-52, -21], [-23.7, -23.7], [27.9, -9.6]] as V2[] };
/** the tank's central mandapam: offset from the tank's centroid along the compound's east and north (Esri imagery) */
const TANK_MANDAPAM: V2 = [-15.3, 10.2];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2015);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-56, -28], [56, -28], [56, 28], [-56, 28]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const o = centroid(site);
  const F = planFrame(o, C.east, C.north);
  const es = site.map(F.e), eE = Math.max(...es);
  const notes: string[] = [];

  // ---- the axis: the line of the entrance mandapam before the gopuram (mapped footprint), else the middle
  const fM = feat(ID.mandapam);
  const vAxis = fM?.ring ? Math.max(-15, Math.min(15, F.n(centroid(fM.ring)))) : 0;

  // ---- the five-tier painted rajagopuram on the east wall, the namam on its top tier, a mesh cage over the kalasams
  const gc = F.at(eE - GOP.d / 2 + 1.2, vAxis);
  const g = gopuram(T, {
    x: gc[0], z: gc[1], face: C.east, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 5, kalasams: 7, finish: 'painted',
    baseHeight: GOP.base, detail: 3, namam: true, doorWidth: 3.0, doorHeight: 4.8,
  });
  {
    const env = gopuramEnvelope({ width: GOP.w, depth: GOP.d, height: GOP.h, baseHeight: GOP.base });
    const yN = env.B + (env.tTop - env.B) * 0.86;
    for (const zs of [-1, 1]) namam(T, sub(g.M, 0, yN - 1.0, zs * (env.dAt(yN) / 2 + 0.5), zs > 0 ? 0 : Math.PI), 2.4, 2.9);
    cage(T, g.M, env.Wt * 1.02, env.Dt * 1.02 + 0.6, env.crownTop, GOP.h + 0.4);
  }
  notes.push('the painted five-tier rajagopuram with its namam');

  // ---- the compound wall on the site outline, kavi stripes, open at the gopuram; the paved courts inside
  prakaram(T, site, {
    height: WALL.h, thick: WALL.thick, period: 2.0, stripe: 0.9, lamps: 14,
    skip: (p) => Math.abs(F.n(p) - vAxis) < GOP.w / 2 + 0.2 && F.e(p) > eE - GOP.d - 2,
  });
  paving(T, site, [], -0.4, 0.14);

  // ---- the red-oxide terraced ranges, white walls, verandahs on the faces that look into the courts
  const nearWall = (m: V2) => site.some((a, i) => {
    const b = site[(i + 1) % site.length], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dz) / L2));
    return Math.hypot(m[0] - a[0] - dx * t, m[1] - a[1] - dz * t) < 2.5;
  });
  const roofs = RANGES.map(({ r, h }) => hall(T, F.rect(r), {
    height: h, wall: 'lime', roof: 'terracotta', parapet: 'kavi', parapetH: 0.55, trim: 'stone', pillar: 'granite',
    verandah: (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 6 && !nearWall([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]),
  }));
  const roofAt = (e: number, n: number) => {
    const i = RANGES.findIndex(({ r }) => e > r[0] && e < r[2] && n > r[1] && n < r[3]);
    return i >= 0 ? roofs[i] : null;
  };
  notes.push('six red-oxide terraced ranges');

  // ---- the sanctum on the axis: the oblong Vijayakoti vimana over the reclining Lord (head to the south), the Thayar shrine
  const sc = F.at(AT.sanctum, vAxis);
  const sb = roofAt(AT.sanctum, vAxis) ?? 6.8;
  vimana(T, { x: sc[0], z: sc[1], face: C.east, width: 10.6, depth: 7.2, height: sb + 10.2, base: sb - 0.05, tiers: 2, sikhara: 'shala', finish: 'pastel', kalasams: 5, namam: true, detail: 2 });
  const th = F.at(AT.thayar[0], AT.thayar[1]);
  const tb = roofAt(AT.thayar[0], AT.thayar[1]) ?? 5.8;
  vimana(T, { x: th[0], z: th[1], face: C.east, width: 4.6, height: tb + 6.2, base: tb - 0.05, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 1 });
  for (const p of AT.shrines) {
    const c = F.at(p[0], p[1]);
    const base = roofAt(p[0], p[1]) ?? smallShrine(T, c, C.east);
    vimana(T, { x: c[0], z: c[1], face: C.east, width: 3.2, height: base + 3.8, base: base - 0.05, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
  }
  notes.push('the oblong Vijayakoti vimana, the Thayar shrine and the small shrines in the courts');

  // ---- on the axis inside the gopuram: the gilded flagstaff, balipitha and Garuda's shrine facing the sanctum
  {
    const pf = F.at(-5.5, vAxis), pb = F.at(-2.6, vAxis), pg = F.at(-9.4, vAxis);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, height: 12.5, pedestal: 1.0 });
    balipitha(T, { x: pb[0], z: pb[1], face: C.west, size: 1.3, gilded: true });
    garuda(T, place(pg[0], pg[1], C.west, 0));
  }

  // ---- the Hrudhayathabha Nasini tank south of the road, when the record carries it
  const fT = feat(ID.tank);
  if (fT?.ring) {
    const y0 = gy(fT);
    tank(T, { ring: fT.ring, y0, width: 9, rise: 1.8, walk: 3, parapet: 1.0, kavi: true, stone: 'granite', flights: 6, flightMat: 'lime', lamps: 30 });
    const c = centroid(fT.ring), m: V2 = [c[0] + F.E[0] * TANK_MANDAPAM[0] + F.N[0] * TANK_MANDAPAM[1], c[1] + F.E[1] * TANK_MANDAPAM[0] + F.N[1] * TANK_MANDAPAM[1]];
    neerazhi(T, { x: m[0], z: m[1], face: C.north, y0, size: 9, pavilion: 6.4, pillars: 4, finish: 'stucco', tower: 4.6, towerWidth: 2.8, bands: ['stone', 'sandstone'] });
    notes.push('the Hrudhayathabha Nasini tank and its central mandapam');
  }

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The compound outline (OSM maps it as one building) and the line of the entrance mandapam are `
      + 'mapped; the ranges inside are read from Esri imagery, and the gopuram\'s size, the vimanas and the shrines are illustrated. '
      + 'The Hrudhayathabha Nasini tank south of the road is built once the record carries OSM w174970717.',
  };
}

/** A wire-mesh cage over a gopuram crown (thin dark posts and rails), frame M of the gopuram, from y0 to y1. */
function cage(T: Temple, M: THREE.Matrix4, L: number, D: number, y0: number, y1: number) {
  const w = 0.06;
  for (const xs of [-1, 0, 1]) for (const zs of [-1, 1]) T.box('darkSteel', M, xs * L / 2 - w, y0 - 0.2, zs * D / 2 - w, xs * L / 2 + w, y1, zs * D / 2 + w);
  for (const y of [y0 + 0.4, (y0 + y1) / 2, y1]) {
    for (const zs of [-1, 1]) T.box('darkSteel', M, -L / 2, y - w, zs * D / 2 - w, L / 2, y + w, zs * D / 2 + w);
    for (const xs of [-1, 1]) T.box('darkSteel', M, xs * L / 2 - w, y - w, -D / 2, xs * L / 2 + w, y + w, D / 2);
  }
}

/** A small free-standing white shrine; returns the roof height its tower starts from. */
function smallShrine(T: Temple, c: V2, face: number): number {
  const M = place(c[0], c[1], face, 0), w = 3.6;
  const ring = ([[-w / 2, -w / 2], [w / 2, -w / 2], [w / 2, w / 2], [-w / 2, w / 2]] as V2[]).map(([x, z]) => {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(M);
    return [p.x, p.z] as V2;
  });
  return hall(T, ring, { height: 3.6, wall: 'lime', roof: 'stone', parapet: 'plain', parapetH: 0.35, trim: 'stone', stripes: () => true });
}

/** Garuda's shrine on the axis facing the sanctum: a small pillared pavilion, Garuda kneeling under a stepped top. */
function garuda(T: Temple, M: THREE.Matrix4) {
  T.box('granite', M, -1.4, -1.5, -1.4, 1.4, 0.7, 1.4);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.box('granite', M, xs * 1.05 - 0.16, 0.7, zs * 1.05 - 0.16, xs * 1.05 + 0.16, 3.2, zs * 1.05 + 0.16);
  T.box('granite', M, -1.45, 3.2, -1.45, 1.45, 3.5, 1.45);
  T.frustum('lime', M, 0, 0, 3.5, 4.1, 2.6, 2.6, 1.9, 1.9, true);
  T.frustum('paintBlue', M, 0, 0, 4.1, 4.7, 1.7, 1.7, 1.0, 1.0, true);
  T.inst('kalasam', M, 0, 4.7, 0, 0, 0.45, 0.75, 0.45, 'gold');
  T.box('paintGreen', M, -0.32, 0.7, -0.26, 0.32, 1.55, 0.26);
  T.box('gold', M, -0.22, 1.55, -0.18, 0.22, 1.9, 0.18);
  for (const xs of [-1, 1]) T.quad('paintGreen', M, [xs * 0.3, 1.0, -0.1], [xs * 0.76, 1.48, -0.2], [xs * 0.66, 1.8, -0.2], [xs * 0.3, 1.6, -0.1], [xs, 0, 0]);
}
