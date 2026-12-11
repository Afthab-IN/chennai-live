// The Metrozone, Anna Nagar: Ozone Group's gated high-rise township on Jawaharlal Nehru Road (the 100 Feet Road) at
// Anna Nagar West by Koyambedu, 29 towers of a stilt and 16 to 20 floors grouped in linked clusters round a central
// lawn, with a clubhouse; the VR Chennai mall stands on the east side of the same block. Complete and lived in by
// November 2026.
//
// MAPPED (read from the record at build time): the site, a ring_ll outline: OSM's residential outline w219521471
// "Metrozone" less the VR Chennai mall (w634144271, its own landmark) and its forecourt; the tower clusters on their
// OSM footprints w634676072 to w634676077 at their Google 2.5D heights (55 to 64 m); the low 15 m satellite footprint
// o14b8c635 drawn as the clubhouse; the mapped pool; every other footprint by size and height.
//
// HEIGHTS: listings give stilt + 16 floors (roofandfloor.com, propspedia.com, chennaiproperties.com) and 20 floors
// (houssed.com, gopropify.com, RERA TN/29/Building/0095/2019 quoted there). The 2.5D reads 55 to 64 m: drawn with a
// 3.3 m stilt and 3.0 m storeys at the whole floors each height allows (17 to 19), capped at 20.
//
// ILLUSTRATED: colours (white with grey bands and dark glass balconies: a guess, no photograph checked), facades,
// crowns, lift rooms, the gates where the mapped roads cross the outline (the main one with THE METROZONE in plain
// letters, no logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use
// the cheap facade of this batch: wide 8 m window bays (these clusters are long), a balcony stack every fifth bay, one accent colour, no cars
// in the stilts.
//
// Sources: squareyards brochure (29 towers), roofandfloor.com, houssed.com, gopropify.com, nobroker.in; OSM; Google
// Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2201,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'darkGlass', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 8.0, share: 0.14,
      every: 5, accents: ['darkSteel'], accentW: 1.6, accentStep: 48, crown: 'darkSteel', frame: null, bandEvery: 0, liftEvery: 40, simplify: 6.0,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.6, every: 4, crown: 'darkSteel' },
    towerMin: 30, blockMin: 9, minFloors: 12, maxFloors: 20, club: ['o14b8c635-8760-44'],
    name: 'THE METROZONE', letters: 'white@0.8', wall: 'offwhite', trees: 18, spacing: 18, palms: 0.3,
    note: 'The Metrozone (Ozone Group): the six tower clusters on their OSM footprints at their Google 2.5D heights (17 to 19 floors over the stilt), inside OSM\'s outline less the VR Chennai mall. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
