// Akshaya Tango, Thoraipakkam: Akshaya's apartment complex off OMR at Thoraipakkam, about 250 flats in four towers of
// 13 floors (the developer's plans name towers A, B, D and E). Listings disagree on its state (ready to move, or
// completion June 2026): drawn as the 2023 footprints stand, complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1373636358 "Akshaya Tango" (clear
// of BSR Mall and Radiance Mandarin); the towers on their satellite footprints t417582_1431878, t417589_1431770,
// t417574_1431839 and t417543_1431786 at their Google 2.5D heights (42 to 51 m); every other footprint by size and
// height.
//
// HEIGHTS: 13 floors (houssed.com, propjunction.in, jllhomes.co.in); an earlier plan of 2B+S+14 (newsonprojects.com).
// The 2.5D fits 13 to 14 floors: drawn with a 3.3 m stilt and 3.0 m storeys at the floors each height allows, capped
// at 14.
//
// ILLUSTRATED: colours (white with blue glass balconies and yellow accent strips: a guess, no photograph checked),
// facades, crowns, lift rooms, the gates where the mapped roads cross the outline (the main one with AKSHAYA TANGO in
// plain letters, no logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers
// use the cheap facade of this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no
// cars in the stilts.
//
// Sources: akshaya.com (Akshaya Tango, OMR Thoraipakkam), houssed.com, propjunction.in, jllhomes.co.in,
// newsonprojects.com; OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2210,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'glassBlue', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.2, share: 0.14,
      every: 3, accents: ['paintYellow'], accentW: 1.4, accentStep: 26, crown: 'glassBlue', frame: null, liftEvery: 24, simplify: 2.0,
    },
    block: { wall: 'white', trim: 'offwhite', balc: 'glassBlue', stilt: 3.3, floor: 3.0, bay: 5.2, every: 3, crown: 'glassBlue' },
    towerMin: 30, blockMin: 9, minFloors: 11, maxFloors: 14, minArea: 250,
    name: 'AKSHAYA TANGO', letters: 'white@0.8', wall: 'offwhite', trees: 20, spacing: 10, palms: 0.4,
    note: 'Akshaya Tango: the towers on their satellite footprints at their Google 2.5D heights (13 to 14 floors). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
