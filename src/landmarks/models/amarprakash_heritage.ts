// Amarprakash The Heritage, Thiruneermalai (listed under Chromepet): a single stilt + 4 courtyard block of 176 flats on
// the south bank of the Adyar off Thirumudivakkam High Road, finished in 2012, with a pool, gym, mini theatre and party
// hall inside.
//
// MAPPED (read from the record at build time): the site outline, OSM landuse w1408503141 (suppression "inside"); the
// three wings on their OSM footprints at their Google 2.5D heights: w354516569 (12.6 m), w364346650 (13.0 m) and
// w364346645 (14.1 m); the satellite sliver o83c26002-7684-46 (13.9 m) where the wings meet; every other footprint the
// tiles leave to the model (booths, sheds) by size and height.
// HEIGHTS: listings give stilt + 4 floors (commonfloor.com, truehomes24.com); the 2.5D reads 12.6 to 14.1 m. Drawn at
// those heights with a 2.8 m stilt and about 2.6 m storeys.
// STYLE (developer's render final-1.jpg, amarprakash.in/projects/the-heritage): off-white walls with tall green and
// yellow panel bays up the faces.
// STATE IN NOVEMBER 2026: complete, 100% booked, lived in since 2012.
// ILLUSTRATED: facades, balcony stacks and the green and yellow bays (from the render), roof lift rooms and tanks, the
// gate with THE HERITAGE in plain letters (placed where the mapped road meets the outline nearest the main road), the
// boundary wall, lamps, planting, lit windows. The pool inside is not drawn: it could not be placed on the imagery.
// Sources: amarprakash.in (The Heritage: completed, 100% booked, 300+ families, amenities); commonfloor.com,
// truehomes24.com, addressofchoice.com (176 units, stilt + 4, possession October 2012); Google Maps place "AMARPRAKASH
// THE HERITAGE"; Esri World Imagery and Google imagery 2026; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, inset } from './_campus';
import { siteRings } from './_itparks';
import { type AptStyle, aptBlock, boundary, grounds, rest, roadLamps, siteGates } from './_amarprakash';

const STYLE: AptStyle = {
  wall: 'offwhite', trim: 'white', balc: 'paintYellow', recess: 'cream', stilt: 2.8, floor: 2.6, bay: 3.4, share: 0.3,
  every: 4, accents: ['paintGreen', 'paintYellow'], accentW: 3.0, accentStep: 12, crown: 'paintGreen', parapet: 1.0,
};
const WINGS = ['w354516569', 'w364346650', 'w364346645', 'o83c26002-7684-46'];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2012);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];
  for (const id of WINGS) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 3) { notes.push(`${id} is not in the record.`); continue; }
    done.add(id);
    aptBlock(C, f.ring, f.bh ?? 13, STYLE, { cars: 0.2 });
    keep.push(inset(f.ring, -3));
  }
  const n = rest(C, sites, done, keep);
  const gates = siteGates(C, sites, { name: 'THE HERITAGE', main: [0, 300], mat: 'offwhite', trim: 'paintGreen', letters: 'gold@0.8', w: 7.5, h: 5.5 });
  boundary(C, sites, gates, { mat: 'offwhite' });
  roadLamps(C, sites, keep, { step: 20 });
  grounds(C, sites, keep, { n: 26, spacing: 8, palms: 0.4 });
  C.build(group);
  notes.unshift(`The Heritage: the stilt + 4 courtyard block of three wings on its OSM footprints at the Google 2.5D heights (12.6 to 14.1 m), ${n} small buildings, the gate and the boundary wall. Facades, the green and yellow bays (from the developer's render), gate and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}
