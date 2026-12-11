// Amarprakash The Lilac, Sri Rajarajeswari Nagar Road, Rajakilpakkam (Sembakkam): a single block of 44 flats (1, 2 and
// 3 BHK) over stilt parking, an L of two wings round a small garden, entered by a grilled gate at its north-west corner.
// Completed in 2012 and 2013; lived in (November 2026).
//
// MAPPED (read from the record at build time): the site outline (ring_ll traced on Esri imagery: the plot between the
// lanes OSM w1481280846 to the north, w1481280847 to the west and w834690244 to the south, suppression "inside"); every
// other footprint the tiles leave to the model, by size and height.
// TRACED (lon/lat, placed with _lonlat.ts): the L of the block, from the satellite footprints o05cd10d5, o95ba9fc1 and
// o42c3074c (which cover its west half) and the grey roof on Esri imagery for the rest.
// HEIGHTS: Street View (March 2025, from the north-west gate) shows stilt parking and three floors; the Google 2.5D
// raster reads 9.8 to 10.9 m on the footprints. Drawn 12 m to the parapet (2.8 m stilt, three 2.8 m floors, parapet).
// Listings disagree (CommonFloor two floors, Gharpe four).
// STYLE (Street View, March 2025): pale cream and pale yellow walls with yellow floor bands, grey steel grilles on the
// balconies, a plain plastered compound wall with a steel grille gate.
// WHICH BUILDING: Google Maps carries "Lilac - Amarprakash Apartments" (plus code W594+J9) on this block and two
// "Amarprakash - The Lilac" pins on the lane just west of it; the Street View from the north-west corner looks through
// the gate into this block. Reasonably sure, not certain.
// ILLUSTRATED: facades, balcony stacks and yellow bands, lift room and tanks, the gate (placed from the Street View) with
// THE LILAC in plain letters (no name board is visible in the photos), the wall, planting, lit windows.
// Sources: amarprakash.in (The Lilac, Rajakilpakkam, completed); commonfloor.com, gharpe.com, nobroker.in,
// realestateindia.com (44 units, one block, possession 2012 to 2013); Google Maps places and Street View; Esri World
// Imagery; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, centreOf, gatehouse, inset } from './_campus';
import { siteRings } from './_itparks';
import { inside } from './_airport';
import { type AptStyle, aptBlock, boundary, grounds, rest } from './_amarprakash';
import { type LL, LonLat } from './_lonlat';

/** the record's ring_ll outline (keep in step with the record request) */
export const SITE: LL[] = [[80.15597, 12.9192], [80.15644, 12.9192], [80.15644, 12.9189], [80.15597, 12.9189]];

const STYLE: AptStyle = {
  wall: 'cream', trim: 'white', balc: 'paintYellow', recess: 'darkConcrete', stilt: 2.8, floor: 2.8, bay: 3.2, share: 0.32,
  every: 3, accents: ['paintYellow'], accentW: 1.6, accentStep: 14, crown: 'paintYellow', parapet: 1.0, liftEvery: 24,
};
const H = 12.0;
const BLOCK: LL[] = [
  [80.15598, 12.91916], [80.15643, 12.91916], [80.15643, 12.91907], [80.15624, 12.91907], [80.15624, 12.91897], [80.15598, 12.91897],
];
/** the gate posts on the west wall, north end (Street View) */
const GATE: [LL, LL] = [[80.15597, 12.919085], [80.15597, 12.919135]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2012);
  const ll = new LonLat(kit, lm, SITE);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];

  const ring = ll.ring(BLOCK);
  aptBlock(C, ring, H, STYLE, { cars: 0.3 });
  keep.push(inset(ring, -2));
  for (const f of kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)) {
    if (f.ring && inside(centreOf(f.ring), inset(ring, -1.5))) done.add(f.id);
  }
  const n = rest(C, sites, done, keep);

  const a = ll.pt(GATE[0]), b = ll.pt(GATE[1]);
  gatehouse(C, a, b, { kind: 'portal', h: 3.6, mat: 'cream', pylon: 0.7, beamH: 0.7, text: 'THE LILAC', textMat: 'sign', textH: 0.42, two: false, booth: null, barriers: 0 });
  // the two steel grille leaves, shut
  const e: V2 = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(e[0], e[1]) || 1, yaw = Math.atan2(-e[1], e[0]);
  for (const s of [0.25, 0.75]) {
    const p: V2 = [a[0] + (e[0] * s), a[1] + (e[1] * s)];
    C.M.G.box('darkSteel', p[0], C.M.g(p[0], p[1]) + 0.95, p[1], (L - 1.4) / 2, 1.9, 0.06, yaw);
  }
  const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  boundary(C, sites, [mid], { mat: 'cream', h: 1.9, gap: 3.5 });
  grounds(C, sites, keep, { n: 8, spacing: 7, palms: 0.5, wallTrees: 0.6 });

  C.build(group);
  notes.unshift(`The Lilac: the single stilt + 3 block of 44 flats traced as an L on imagery and the satellite footprints, 12 m to the parapet (Street View; the 2.5D reads about 10.5 m), ${n} small buildings, the north-west gate and the wall. Facades, yellow bands, the name on the gate and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}
