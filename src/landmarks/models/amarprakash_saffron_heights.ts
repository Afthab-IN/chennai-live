// Amarprakash Saffron Heights, Thiruthani Nagar, Old Pallavaram (off the 200 ft Pallavaram to Thoraipakkam radial road):
// 152 flats in fourteen low-rise G + 3 blocks in two rows of seven either side of a paved internal street, on 1.56 acres.
// Launched in May 2011, handed over in 2013; complete, sold out and lived in (November 2026).
//
// MAPPED (read from the record at build time): the site outline (ring_ll traced on Esri imagery round the two rows,
// suppression "inside"); the internal street (OSM w390202453) and so the main gate where it meets the east road; ten
// blocks on their OSM footprints: north row w354741375, w354741351, w354741387, w354738257, w354737463, w354737866;
// south row w354738344, w354737903, w354738432 (and w354741369, w354741415, w354741250, w354741280, see below); every
// other footprint the tiles leave to the model, by size and height.
// TRACED (lon/lat boxes, placed with _lonlat.ts): the fourth north block, which the map has only as two satellite pieces
// (oa751b94b, oc668e7e8), and the four west blocks of the south row, whose OSM footprints cover only their red-roofed
// front halves (the rear halves are satellite pieces o960b96c9, o6a70aa0c, o24d7a508 at the same height). Traced from
// the blocks' own extents on Esri World Imagery.
// HEIGHTS: the developer gives G + 3 and a resident's rooftop photo (Google Maps, August 2025) shows four storeys over
// the street, so every block is drawn 13 m to the parapet (3 m ground storey, three 3 m floors, parapet). The Google
// 2.5D raster reads only 6 to 8 m on these blocks, too low for four storeys, and is not used.
// STYLE (rooftop and street photos, Google Maps place "Saffron Heights Apt Office", August 2025; Esri and Google
// imagery): off-white walls with salmon-red panels and slate-blue window strips up the corners, red tiled roof
// terraces, a paved grey street between the rows.
// ILLUSTRATED: facades, the red and slate strips, balcony stacks, lift rooms and tanks, the pool on the roof of the
// north-row block w354738257 (a blue pool with a red deck shows there on the imagery; whether it is on the roof or in a
// courtyard is a guess), the gate portal with SAFFRON HEIGHTS in plain letters (photos show no arch), the boundary
// wall, lamps, planting, lit windows.
// Sources: amarprakash.in/projects/saffron-heights (G + 3, 1 to 3 BHK, clubhouse with pool, gym and mini theatre,
// completed and sold out); realestateindia.com (152 units, 1.56 acres, launched May 2011, possession February 2013);
// apartmentadda.com (Pallava Garden 3rd Main Road, Thiruthani Nagar, Zamin Pallavaram); Google Maps places "Saffron
// Heights by Amarprakash Builders", "Saffron Heights Apt Office", "A Block saffron heights"; Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, centreOf, inset } from './_campus';
import { siteRings } from './_itparks';
import { inside } from './_airport';
import { type AptStyle, aptBlock, boundary, grounds, pool, rest, roadLamps, siteGates } from './_amarprakash';
import { type LL, LonLat } from './_lonlat';

/** the record's ring_ll outline (keep in step with the record request) */
export const SITE: LL[] = [[80.17012, 12.95676], [80.17138, 12.95676], [80.17138, 12.95609], [80.17012, 12.95609]];

const STYLE: AptStyle = {
  wall: 'offwhite', trim: 'white', balc: 'terracotta', recess: 'hull', stilt: 3.0, floor: 3.0, bay: 3.2, share: 0.3,
  every: 3, accents: ['terracotta', 'hull'], accentW: 2.4, accentStep: 9, crown: 'terracotta', parapet: 1.0, liftEvery: 30,
};
const H = 13.0;
const OSM = ['w354741375', 'w354741351', 'w354741387', 'w354738257', 'w354737463', 'w354737866', 'w354738344', 'w354737903', 'w354738432'];
/** west, south, east, north */
const TRACED: [number, number, number, number][] = [
  [80.170702, 12.956437, 80.170809, 12.95673], // north row, fourth block
  [80.170144, 12.95614, 80.170283, 12.956386], // south row, west four
  [80.170293, 12.95614, 80.17046, 12.956382],
  [80.170477, 12.95614, 80.17063, 12.956378],
  [80.170635, 12.95614, 80.170789, 12.95638],
];
const CLUB = 'w354738257';
/** the blocks whose roof terraces are white on the imagery (the rest are red tiled) */
const WHITE_ROOF = new Set(['w354737463', 'w354737866', 'w354738432']);
const POOL: [number, number, number, number] = [80.170856, 12.956612, 80.170928, 12.956664];
const STREET_EAST: LL = [80.17138, 12.95637];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2013);
  const M = C.M;
  const ll = new LonLat(kit, lm, SITE);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];
  const blocks: V2[][] = [];
  let clubRoof = -1, clubRing: V2[] | null = null;

  const tile = (ring: V2[], red = true) => {
    const r = aptBlock(C, ring, H, STYLE, { cars: 0.25 });
    // the red tiled roof terrace inside the parapet
    const t = inset(ring, 0.45);
    if (red && t.length >= 3) M.G.cap('terracotta', t, r.roof + 0.03, 1);
    blocks.push(ring);
    keep.push(inset(ring, -2.5));
    return r;
  };
  for (const id of OSM) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 3) { notes.push(`${id} is not in the record.`); continue; }
    done.add(id);
    const r = tile(f.ring, !WHITE_ROOF.has(id));
    if (id === CLUB) { clubRoof = r.roof; clubRing = f.ring; }
  }
  for (const b of TRACED) tile(ll.box(...b));
  // the satellite pieces and the front halves the traced blocks cover
  for (const f of kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)) {
    if (f.ring && blocks.some((b) => inside(centreOf(f.ring!), inset(b, -2)))) done.add(f.id);
  }
  // the pool on the club block's roof
  if (clubRing && clubRoof > 0) {
    const pr = ll.box(...POOL);
    pool(C, pr, clubRoof + 0.6, { deck: 'terracotta', loungers: 3 });
  }

  const n = rest(C, sites, done, keep);
  const gates = siteGates(C, sites, { name: 'SAFFRON HEIGHTS', main: ll.pt(STREET_EAST), mat: 'offwhite', trim: 'terracotta', letters: 'sign', w: 7.5, h: 5.6 });
  boundary(C, sites, gates, { mat: 'offwhite', h: 2.0 });
  roadLamps(C, sites, keep, { step: 18, h: 5.5 });
  grounds(C, sites, keep, { n: 14, spacing: 9, palms: 0.4, wallTrees: 0.6 });

  C.build(group);
  notes.unshift(`Saffron Heights: the fourteen G + 3 blocks in two rows either side of the internal street, ten on their OSM footprints and four traced on imagery, all 13 m to the parapet (developer and photos; the 2.5D reading of 6 to 8 m is too low), ${n} small buildings, the gate on the east road and the boundary wall. Facades, the red and slate strips, the roof pool and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}
