// Jains Inseli Park, Padur: Jain Housing's gated high-rise complex on OMR at Padur, seven towers of a basement, a
// stilt and 17 floors with 808 flats on about 11 acres, a clubhouse and pools. Complete and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w642838219 "Jains Inseli Park"; the
// towers on their satellite footprints (t415949_1414679, t415893_1414639, t415887_1414718, t415769_1414601,
// t415863_1414591, t415759_1414704, t415821_1414559) at their Google 2.5D heights (48 to 73 m); the small tall slivers
// round them (lift cores and crowns, 55 to 80 m) fall inside the towers' rings; every other footprint by size and
// height.
//
// HEIGHTS: B+S+17 (jainhousing.com, houssed.com). The 2.5D reads 62 to 73 m on six towers and 48 m on one, above the
// about 58 m that 17 floors give: drawn with a 3.4 m stilt and 3.0 m storeys and a 3 m crown frame, capped at 17
// floors.
//
// ILLUSTRATED: colours (white with orange accent strips: a guess, no photograph checked), facades, crowns, lift rooms,
// the gates where the mapped roads cross the outline (the main one with JAINS INSELI PARK in plain letters, no logo),
// the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use the cheap facade of
// this batch: wide 6.2 m window bays, a balcony stack every fourth bay, one accent colour, no cars in the stilts.
//
// Sources: jainhousing.com (Jains Inseli Park, Padur), houssed.com, chennaiproperties.com (7 towers, 808 units); OSM;
// Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2206,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'paintOrange', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 6.2, share: 0.12,
      every: 4, accents: ['paintOrange'], accentW: 1.6, accentStep: 30, crown: 'paintOrange', frame: 'offwhite', frameH: 3.0, liftEvery: 30, simplify: 3.5,
    },
    block: { wall: 'white', trim: 'offwhite', balc: 'paintOrange', stilt: 3.3, floor: 3.0, bay: 5.6, every: 4, crown: 'paintOrange' },
    towerMin: 30, blockMin: 9, minFloors: 13, maxFloors: 17, minArea: 300,
    name: 'JAINS INSELI PARK', letters: 'gold@0.8', wall: 'offwhite', trees: 30, spacing: 16, palms: 0.3,
    note: 'Jains Inseli Park (Jain Housing): the seven B+S+17 towers on their satellite footprints, capped at the published 17 floors (Google 2.5D 48 to 73 m). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
