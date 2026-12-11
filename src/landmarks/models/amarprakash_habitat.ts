// Amarprakash Habitat, plots 1 and 2, Nisha Avenue Extension 2 (Mullai Street corner), Rajakilpakkam (Sembakkam): a
// single small block of 1 and 2 BHK flats, a ground floor and three upper floors, on the corner of Nisha Avenue
// Extension 2 and the lane east of it. Possession March 2010; lived in (Street View, March 2026).
//
// MAPPED (read from the record at build time): the site outline (ring_ll drawn round the OSM footprint with a 1.5 m
// margin, 0.8 m on the road side, suppression "inside"); the block on its OSM footprint w355659315 (152 m2); every other
// footprint the tiles leave to the model, by size and height.
// WHICH BUILDING: Google Maps carries "Habitat apartment, 2, Nisha Ave Extension 2, Mullai St, Sembakkam, Rajakilpakkam"
// on this corner, and a rental listing gives "plot nos 1 and 2, Arul Neri Nagar (Nisha Avenue 2)" for Amarprakash
// Habitat; the place photo is this building. The Google imagery roof (about 13 x 13 m) matches the OSM footprint, which
// sits about 4 m west and 6 m south of it (the usual offset between the two here). Reasonably sure, not certain.
// HEIGHT: Street View (March 2026, from the lane corner) shows a ground floor with doors and windows and three floors
// above, with a stair room on the roof. Drawn 13 m to the parapet (four 3 m storeys and the parapet). The Google 2.5D
// raster reads 7.7 m, too low for four storeys (it reads low on The Lilac and Saffron Heights too), and is not used.
// STYLE (Street View): cream walls with khaki floor bands and khaki window hoods, a cream compound wall with a khaki
// coping.
// ILLUSTRATED: facades, bands, the roof stair room and tanks, the gate (on Nisha Avenue Extension 2, placed by guess;
// Street View shows no name board), the wall, a few trees, lit windows.
// Sources: commonfloor.com (Amarprakash Habitat, Rajakilpakkam, 1 and 2 BHK, possession March 2010); nobroker.in (one
// tower, Sri Rajarajeswari Nagar Road area, Sembakkam 600073; a rental listing at plots 1 and 2, Nisha Avenue 2);
// realestateindia.com; Google Maps place and Street View (March 2026); Google imagery; Google Open Buildings 2.5D.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, centreOf, inset, ringEdges, seat } from './_campus';
import { siteRings } from './_itparks';
import { inside } from './_airport';
import { type AptStyle, aptBlock, boundary, grounds, rest } from './_amarprakash';
import { bandRing, punchFace } from './_residential';
import { type LL, LonLat } from './_lonlat';

/** the record's ring_ll outline (keep in step with the record request) */
export const SITE: LL[] = [
  [80.1593676, 12.9189262], [80.1595085, 12.9189043], [80.1595297, 12.9190342], [80.1593888, 12.919056],
];
/** the OSM footprint w355659315, in case the record has lost it */
const BLOCK: LL[] = [[80.1593771, 12.9189385], [80.1594971, 12.9189198], [80.1595139, 12.9190229], [80.1593939, 12.9190415]];
const BLOCK_ID = 'w355659315';
/** the gate on the west wall (Nisha Avenue Extension 2), south half: a guess */
const GATE: [LL, LL] = [[80.159374, 12.9189651], [80.1593793, 12.9189975]];

const FLOOR = 3.0;
const H = 13.0;
const STYLE: AptStyle = {
  wall: 'cream', trim: 'cream', balc: 'ochre', recess: 'darkConcrete', stilt: 0.05, floor: FLOOR, bay: 3.0, share: 0.3,
  every: 3, crown: 'ochre', parapet: 1.0, liftEvery: 40,
};

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2010);
  const M = C.M;
  const ll = new LonLat(kit, lm, SITE);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];

  const f0 = kit.feature(lm, BLOCK_ID);
  let ring: V2[];
  if (f0?.ring && f0.ring.length >= 3) { ring = f0.ring; done.add(BLOCK_ID); } else { ring = ll.ring(BLOCK); notes.push(`${BLOCK_ID} is not in the record; the block is placed from its stored outline.`); }

  // the ground floor is flats, not stilt parking: a solid storey with punched windows, and aptBlock's three upper
  // floors start on top of it (its stilt is cut to almost nothing)
  const s = seat(M, ring), g0 = s.y, y0 = g0 + FLOOR;
  aptBlock(C, ring, H - FLOOR, STYLE, { y0, cars: 0 });
  for (const e of ringEdges(ring, 0.8)) {
    punchFace(M, e, g0, y0, { wall: 'cream', floor: FLOOR, bay: 3.0, win: [1.2, 1.35], sill: 0.9, share: 0.3, mode: 'home', minLen: 5, slitLen: 1.8, margin: 0.7 });
  }
  // khaki floor bands (Street View)
  for (let k = 1; k <= 3; k++) bandRing(M, ring, g0 + k * FLOOR - 0.3, 0.3, 0.12, 'ochre', { minLen: 2.5, soffit: false });
  keep.push(inset(ring, -1.2));
  for (const f of kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)) {
    if (f.ring && inside(centreOf(f.ring), inset(ring, -1))) done.add(f.id);
  }
  const n = rest(C, sites, done, keep);

  // the gate: two plastered pillars with khaki caps and two steel grille leaves, shut
  const a = ll.pt(GATE[0]), b = ll.pt(GATE[1]);
  const e: V2 = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(e[0], e[1]) || 1, yaw = Math.atan2(-e[1], e[0]);
  for (const p of [a, b]) {
    const y = M.g(p[0], p[1]);
    M.G.box('cream', p[0], y + 0.3, p[1], 0.5, 3.0, 0.5, yaw);
    M.G.box('ochre', p[0], y + 1.9, p[1], 0.62, 0.18, 0.62, yaw);
  }
  for (const t of [0.27, 0.73]) {
    const p: V2 = [a[0] + e[0] * t, a[1] + e[1] * t];
    M.G.box('darkSteel', p[0], M.g(p[0], p[1]) + 0.85, p[1], (L - 1.0) / 2, 1.7, 0.06, yaw);
  }
  boundary(C, sites, [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]], { mat: 'cream', h: 1.6, gap: 2.2 });
  grounds(C, sites, keep, { n: 3, spacing: 5, palms: 0.3, wallTrees: 0.7 });

  C.build(group);
  notes.unshift(`Habitat: the single block of 1 and 2 BHK flats on its OSM footprint, a ground floor and three floors, 13 m to the parapet (Street View; the 2.5D reads 7.7 m), ${n} small buildings, the gate and the wall. Facades, khaki bands, the gate position and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}
