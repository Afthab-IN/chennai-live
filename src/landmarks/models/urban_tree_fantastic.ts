// Urban Tree Fantastic, Vanagaram: Urban Tree Infrastructure's 300 flats at Vanagaram (RERA TN/02/Building/0118/2017
// and TN/01/Building/0059/2018), eight towers of stilt and 4 floors and a clubhouse, next to Prestige Windsor Park.
// Drawn complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1382598500 "Urban Tree Fantastic"
// (clear of Prestige Windsor Park); the blocks on OSM's outlines w1382598495 to w1382598499, w354307610 and w354267342,
// and the south blocks on their satellite footprints; every other footprint by size and height.
//
// HEIGHTS: stilt and 4 floors (regrob.com, 99acres, houssed.com). OSM's and the 2.5D heights (9 to 13 m) read low for
// that, so every block is drawn at the published count: a 3.3 m stilt and four 3.0 m storeys, about 16.5 m.
//
// ILLUSTRATED: colours (white with green accents: a guess, no photograph checked), facades, lift rooms, the gates where
// the mapped roads cross the outline (the main one with URBAN TREE FANTASTIC in plain letters, no logo), the boundary
// wall, lamps, planting, lit windows.
//
// Sources: regrob.com (Urban Tree Fantastic, Vanagaram); 99acres.com; houssed.com; jllhomes.co.in; OSM; Google Open
// Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2311,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'offwhite', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.0, share: 0.15,
      every: 3, accents: ['paintGreen'], accentW: 1.0, accentStep: 18, crown: 'paintGreen', frame: null, liftEvery: 30, simplify: 1.4,
    },
    towerMin: 8, blockMin: 8, minArea: 250, floors: () => 4,
    name: 'URBAN TREE FANTASTIC', letters: 'gold@0.8', wall: 'offwhite', trees: 30, spacing: 9, palms: 0.4,
    note: 'Urban Tree Fantastic: eight blocks of stilt and 4 floors on their OSM and satellite footprints. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
