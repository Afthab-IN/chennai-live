// Jains Alpine Meadows, Thiruneermalai: Jain Housing and Constructions' gated community of about 33 stilt + 4 blocks
// (936 flats on 17.25 acres) on Thiruneermalai Main Road by the 400-ft Outer Ring Road, in two long columns of blocks
// with a west cluster round the clubhouse and pool and a south-west cluster. Ready to occupy.
// (Not an Amarprakash complex: the owner's "Jains apartments" are taken to be this one; Jains Advait next door is
// modelled separately.)
//
// MAPPED (read from the record at build time): the site outline (ring_ll traced from Esri and Google imagery, suppression
// "inside"); the blocks on their OSM footprints (w354561xxx and w354537xxx, most tagged building=apartments, one named
// "Block 7") at their Google 2.5D heights, 15 to 23 m; the satellite footprints of the blocks by the clubhouse
// (o5bddfb32, o42b0c01f) and the south end (o51313c8f, o537f3713, oecd5369d); every other footprint the tiles leave to
// the model (the clubhouse, booths, sheds) by size and height. A check of the 2.5D raster found no block missing.
// HEIGHTS: listings give stilt + 4 floors (roofandfloor.com, connectionpoint.in); the 2.5D reads 15 to 23 m (lift rooms
// and tanks lift the 80th percentile). Drawn as stilt + 4 with a 3 m stilt and 3 m storeys, the parapet at
// 16.2 m (or the 2.5D height where it is lower), the lift rooms and tanks rising above it.
// STATE IN NOVEMBER 2026: complete and lived in.
// ILLUSTRATED: the wall colours (cream with terracotta balcony stacks and bands: a guess, no photograph was checked),
// facades, roof lift rooms and tanks, the pool (placed on the blue rectangle in the imagery beside the clubhouse), the
// gates (where the mapped roads cross the outline; the main one with ALPINE MEADOWS in plain letters, on the side towards
// Thiruneermalai Main Road), the boundary wall, lamps, planting, lit windows.
// Sources: jainhousing.com (Jains Alpine Meadows, Pallavaram); roofandfloor.com, chennaiproperties.in, houssed.com
// (936 units, 17.25 acres, 31 to 33 blocks, stilt + 4); Google Maps places (Blocks 25 and 31); Esri World Imagery and
// Google imagery 2026; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, centreOf, inset, ringArea } from './_campus';
import { claimed, siteRings } from './_itparks';
import { type AptStyle, anchored, aptBlock, boundary, grounds, pool, rest, roadLamps, siteGates } from './_amarprakash';

const STYLE: AptStyle = {
  wall: 'cream', trim: 'offwhite', balc: 'terracotta', recess: 'sand', stilt: 3.0, floor: 3.0, bay: 4.2, share: 0.18, simplify: 2.0,
  every: 4, crown: 'terracotta', parapet: 1.0, liftEvery: 26,
};
const POOL_ANCHOR = 'w354537178', POOL_AT0: V2 = [59.9, 116.2];
const POOL: V2[] = [[5.7, 149.9], [1.6, 136.0], [26.5, 128.2], [30.6, 142.2]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2014);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];
  let nb = 0;
  const all = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r);
  for (const f of all) {
    if (!f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    const h = f.bh ?? f.h ?? 0;
    if (h < 12 || ringArea(f.ring) < 120) continue;
    done.add(f.id);
    // stilt + 4 (listings): the 2.5D 80th percentile includes the lift rooms and tanks, so the parapet is capped at 16.2 m
    aptBlock(C, f.ring, Math.min(h, 16.2), STYLE, { cars: 0.15 });
    keep.push(inset(f.ring, -3.5));
    nb++;
  }
  // slivers of the blocks
  for (const f of all) if (!done.has(f.id) && f.ring && keep.some((k) => inside(centreOf(f.ring!), k))) done.add(f.id);
  const pr = anchored(kit, lm, POOL_ANCHOR, POOL_AT0, POOL);
  pool(C, pr, M.g(pr[0][0], pr[0][1]) + 0.35, { deck: 'sand', loungers: 6 });
  keep.push(inset(pr, -3));
  const n = rest(C, sites, done, keep);
  const gates = siteGates(C, sites, { name: 'ALPINE MEADOWS', main: [0, 400], mat: 'cream', trim: 'terracotta', letters: 'gold@0.8' });
  boundary(C, sites, gates, { mat: 'cream' });
  roadLamps(C, sites, keep);
  grounds(C, sites, keep, { n: 60, spacing: 13, palms: 0.3 });
  C.build(group);
  notes.unshift(`Jains Alpine Meadows: ${nb} stilt + 4 blocks on their OSM and satellite footprints (stilt + 4 as listed, capped under the Google 2.5D heights), the pool by the clubhouse, ${n} small buildings, gates and the boundary wall. Wall colours (a guess), facades, gates and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

function inside(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
