// Prestige Windsor Park, Vanagaram: Prestige Group's six towers of a basement, a stilt and 13 floors (637 flats on about
// 5.8 acres) at Vanagaram, west Chennai.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1382598503 "Prestige Windsor Park"
// (suppression "inside"); the towers on their OSM and satellite footprints (Google 2.5D 44 to 56 m); the mapped pool;
// every other footprint by size and height.
// HEIGHTS: B+S+13 (99acres.com, connectionpoint.in, houssed.com). Drawn with a 3.4 m stilt and 3.1 m storeys at the
// published 13 floors (about 45 m to the roof and 48 m to the crown frame).
// STATE IN NOVEMBER 2026: listings disagree (completed; possession from December 2026). The 2.5D shows all six towers at
// full height in June 2023, so they are drawn finished.
// ILLUSTRATED: colours (white with grey bands and bronze accents: a guess), facades, crowns, lift rooms, the gate with
// PRESTIGE WINDSOR PARK in plain letters (no logo), the boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: 99acres.com, connectionpoint.in, houssed.com (6 towers, B+S+13, 637 units, 5.77 acres); OSM; Google Open
// Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2110,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'cladding', recess: 'darkGlass', stilt: 3.4, floor: 3.1, bay: 3.5, share: 0.22,
      every: 3, accents: ['bronze'], accentW: 1.4, accentStep: 20, crown: 'bronze', frame: 'white', frameH: 2.4, bandEvery: 4, liftEvery: 22,
    },
    block: { wall: 'white', trim: 'cladding', stilt: 3.2, floor: 3.0, every: 3, crown: 'bronze' },
    towerMin: 35, blockMin: 9, floors: () => 13,
    name: 'PRESTIGE WINDSOR PARK', letters: 'gold@0.8', wall: 'offwhite', trees: 40, spacing: 11,
    note: 'Prestige Windsor Park: the six B+S+13 towers on their footprints at the published 13 floors. Colours (a guess), facades, crowns, the gate and planting are illustrated.',
  });
}
