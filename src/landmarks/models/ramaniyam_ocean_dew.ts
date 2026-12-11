// Ramaniyam Ocean Dew, Pallikaranai: Ramaniyam Real Estates' apartment complex at Pallikaranai near Medavakkam (TN
// RERA TN/29/BUILDING/0274/2021), listed as one or two towers of 13 floors (11 in one listing); Ocean Dew 2 (13
// floors) is a separate phase next to it. Drawn as the 2023 footprints stand, complete for November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1354435856 "Ramaniyam Ocean Dew";
// the blocks on their satellite footprints (t413778_1431488, t413782_1431542, t413780_1431410, t413825_1431476 and
// smaller) at their Google 2.5D heights (33 to 60 m); every other footprint by size and height.
//
// HEIGHTS: 13 floors (houssed.com, 99acres.com, jllhomes.co.in for Ocean Dew 2). The 2.5D reads 58 to 60 m on the two
// largest footprints, above what 13 floors give: drawn with a 3.3 m stilt and 3.0 m storeys capped at 14, so those two
// are not drawn to their measured heights. Which footprint is phase 1 and which phase 2 was not resolved.
//
// ILLUSTRATED: colours (white with sea-blue accent strips: a guess, no photograph checked), facades, crowns, lift
// rooms, the gates where the mapped roads cross the outline (the main one with RAMANIYAM OCEAN DEW in plain letters,
// no logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use the cheap
// facade of this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no cars in the
// stilts.
//
// Sources: houssed.com, 99acres.com, jllhomes.co.in (Ocean Dew, Ocean Dew 2), addressofchoice.com, nobroker.in; OSM;
// Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2211,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'glass', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.6, share: 0.14,
      every: 4, accents: ['paintCyan'], accentW: 1.6, accentStep: 28, crown: 'paintBlue', frame: null, liftEvery: 26, simplify: 2.5,
    },
    block: { wall: 'white', trim: 'offwhite', balc: 'glass', stilt: 3.3, floor: 3.0, bay: 5.6, every: 4, crown: 'paintBlue' },
    towerMin: 30, blockMin: 9, minFloors: 9, maxFloors: 14, minArea: 250,
    name: 'RAMANIYAM OCEAN DEW', letters: 'white@0.8', wall: 'offwhite', trees: 30, spacing: 12, palms: 0.4,
    note: 'Ramaniyam Ocean Dew: the blocks on their satellite footprints, capped at the published 13 to 14 floors (two 2.5D readings near 60 m are not followed). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
