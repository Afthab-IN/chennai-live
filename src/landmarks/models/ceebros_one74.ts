// Ceebros One 74, MRC Nagar: Ceebros' luxury apartment complex by the Adyar estuary at MRC Nagar, seven towers of 3
// and 4 BHK flats (225 units on 5.6 acres), completed about 2018 and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w208597930 "Ceebros One 74"; the
// seven towers on their OSM footprints (w1115405255 to w1115405258, w1115405261 to w1115405263, building:levels 18)
// and the two 8-level OSM blocks w1115405259 and w1115405260 at their Google 2.5D heights; every other footprint by
// size and height.
//
// HEIGHTS: 17 floors (jllhomes.co.in, houssed.com), 18 (quikr.com) and OSM's 18 levels. The 2.5D reads 56 m on four
// towers, which fits, but 80 to 86 m on the three others, which no source supports: all seven are drawn at 18 storeys
// (3.4 m stilt, 3.0 m storeys, 3 m crown frame, about 62 m), so the three 80 m readings are not followed. A data note:
// the 2.5D on w1115405261 to w1115405263 should be checked against a photograph.
//
// ILLUSTRATED: colours (sand with white trim and glass balconies: a guess, no photograph checked), facades, crowns,
// lift rooms, the gates where the mapped roads cross the outline (the main one with CEEBROS ONE 74 in plain letters,
// no logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Seven towers, so the cheap
// facade of this batch.
//
// Sources: jllhomes.co.in, houssed.com (7 towers, 17 floors, 225 units), quikr.com (completed January 2018),
// 99acres.com; OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2208,
    tower: {
      wall: 'sand', trim: 'white', balc: 'glass', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 5.2, share: 0.15,
      every: 3, accents: ['white'], accentW: 1.6, accentStep: 26, crown: 'white', frame: 'white', frameH: 3.0, liftEvery: 24, simplify: 2.0,
    },
    block: { wall: 'sand', trim: 'white', balc: 'glass', stilt: 3.4, floor: 3.0, bay: 5.2, every: 3, crown: 'white' },
    towerMin: 45, blockMin: 9, maxBlock: 28,
    floors: () => 18,
    name: 'CEEBROS ONE 74', letters: 'gold@0.8', wall: 'sand', trees: 40, spacing: 11, palms: 0.4,
    note: 'Ceebros One 74: the seven towers on their OSM footprints at OSM\'s 18 levels (the published 17 to 18 floors; three 2.5D readings of 80 m are not followed) and the low blocks at their measured heights. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
