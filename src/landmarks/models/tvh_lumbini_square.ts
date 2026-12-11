// TVH Lumbini Square, Purasaiwalkam: True Value Homes' gated high-rise complex off Konnur High Road at Purasaiwalkam,
// nine towers of 18 floors (some listings 19) with 435 flats, a clubhouse and a pool. Complete and lived in by
// November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w217722051 "TVH Lumbini Square";
// the towers on their OSM footprints (w217722028 to w217722038) and satellite footprints at their Google 2.5D heights
// (61 to 78 m); every other footprint by size and height.
//
// HEIGHTS: 18 floors on the developer's page (tvh.in), 99acres.com and justdial.com; 19 on houssed.com. The 2.5D reads
// 61 to 78 m (the higher figures likely include the crown frames). Drawn with a 3.4 m stilt and 3.0 m storeys and a 3
// m crown frame, capped at 18 floors.
//
// ILLUSTRATED: colours (cream with brown balcony stacks: a guess, no photograph checked), facades, crowns, lift rooms,
// the gates where the mapped roads cross the outline (the main one with TVH LUMBINI SQUARE in plain letters, no logo),
// the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use the cheap facade of
// this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no cars in the stilts.
//
// Sources: tvh.in (TVH Lumbini Square), 99acres.com, houssed.com, justdial.com (9 towers, 435 units); OSM; Google Open
// Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2202,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'bronze', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 5.6, share: 0.15,
      every: 4, accents: ['bronze'], accentW: 1.6, accentStep: 30, crown: 'bronze', frame: 'offwhite', frameH: 3.0, liftEvery: 26, simplify: 2.5,
    },
    block: { wall: 'cream', trim: 'offwhite', balc: 'bronze', stilt: 3.4, floor: 3.0, bay: 5.6, every: 4, crown: 'bronze' },
    towerMin: 30, blockMin: 9, minFloors: 14, maxFloors: 18,
    name: 'TVH LUMBINI SQUARE', letters: 'gold@0.8', wall: 'cream', trees: 30, spacing: 12, palms: 0.3,
    note: 'TVH Lumbini Square (True Value Homes): the nine towers on their OSM and satellite footprints at the published 18 floors (Google 2.5D 61 to 78 m with crowns). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
