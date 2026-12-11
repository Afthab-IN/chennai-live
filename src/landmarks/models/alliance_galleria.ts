// Alliance Galleria Residences, Pallavaram: Alliance Group's gated complex on the Pallavaram to Thoraipakkam Radial
// Road at Pallavaram, 1,086 flats in five or six blocks of a basement, a stilt and 14 floors on about 9 acres (TN RERA
// TN/01/Building/0089/2019). Complete by November 2026 (listed as sold out).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1408500765 "Alliance Galleria"
// (clear of the ITPC Radial Road and Embassy TechZone sites); the blocks on their OSM footprints w1063644581 to
// w1063644584 and w1546615781 at their Google 2.5D heights (51 to 59 m); every other footprint by size and height.
//
// HEIGHTS: B+S+14 (houssed.com, homznspace.com, regrob.com). The 2.5D reads 51 to 59 m, a little above 14 floors,
// likely the crowns: drawn with a 3.4 m stilt and 3.0 m storeys and a 3 m crown frame, capped at 14 floors. The two
// large footprints (3,300 and 3,550 m2) are linked wings drawn as one block each.
//
// ILLUSTRATED: colours (white with brown balcony stacks: a guess, no photograph checked), facades, crowns, lift rooms,
// the gates where the mapped roads cross the outline (the main one with ALLIANCE GALLERIA in plain letters, no logo),
// the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use the cheap facade of
// this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no cars in the stilts.
//
// Sources: houssed.com, homznspace.com, galleriaresidences.in, propjunction.in (B+S+14, 1,086 units); OSM; Google Open
// Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2209,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'bronze', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 5.6, share: 0.12,
      every: 4, accents: ['bronze'], accentW: 1.6, accentStep: 30, crown: 'bronze', frame: 'offwhite', frameH: 3.0, liftEvery: 28, simplify: 2.5,
    },
    block: { wall: 'white', trim: 'offwhite', balc: 'bronze', stilt: 3.4, floor: 3.0, bay: 5.6, every: 4, crown: 'bronze' },
    towerMin: 30, blockMin: 9, minFloors: 12, maxFloors: 14,
    name: 'ALLIANCE GALLERIA', letters: 'gold@0.8', wall: 'offwhite', trees: 50, spacing: 13, palms: 0.3,
    note: 'Alliance Galleria Residences: the B+S+14 blocks on their OSM footprints, capped at 14 floors (Google 2.5D 51 to 59 m). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
