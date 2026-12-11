// TVS Emerald Peninsula, Manapakkam: TVS Emerald's 392 flats on 6.2 acres at Manapakkam, ten blocks of basement, stilt
// and 7 floors: eight in two rows of four either side of the pool, and two in a long row along the south side. Drawn
// complete, as the blocks stand on the imagery (some listings still give possession in 2026).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1339057066 "TVS Emerald Peninsula";
// every footprint the blocks do not cover, by size and height.
//
// TRACED ON IMAGERY (Esri World Imagery, about 3 m accuracy): the ten blocks, which OSM leaves blank and the 2.5D data
// maps only in fragments (22 to 28 m: they confirm the height). Each is drawn as a plain bar on its traced rectangle at
// 7 floors over the stilt; the courtyards and setbacks inside each pair are not traced.
//
// HEIGHTS: B+S+7 (tvsemerald.com, squareyards.com, regrob.com).
//
// ILLUSTRATED: colours (white with green glass accents, a nod to the developer's green: a guess, no photograph
// checked), facades, lift rooms, the gates where the mapped roads cross the outline (the main one with TVS EMERALD
// PENINSULA in plain letters, no logo), the boundary wall, lamps, planting, lit windows.
//
// Sources: tvsemerald.com (TVS Emerald Peninsula); squareyards.com; regrob.com; houssed.com; OSM; Google Open Buildings
// 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';
import type { LL } from './_lonlat';

const BLOCKS: LL[][] = [
  [[80.160806, 13.013457], [80.161189, 13.013457], [80.161189, 13.013243], [80.160806, 13.013243]],
  [[80.160806, 13.013222], [80.161189, 13.013222], [80.161189, 13.013018], [80.160806, 13.013018]],
  [[80.161203, 13.013457], [80.161645, 13.013457], [80.161645, 13.013243], [80.161203, 13.013243]],
  [[80.161203, 13.013222], [80.161645, 13.013222], [80.161645, 13.013018], [80.161203, 13.013018]],
  [[80.161787, 13.013457], [80.162195, 13.013457], [80.162195, 13.013243], [80.161787, 13.013243]],
  [[80.161787, 13.013222], [80.162195, 13.013222], [80.162195, 13.013018], [80.161787, 13.013018]],
  [[80.162208, 13.013457], [80.162651, 13.013457], [80.162651, 13.013243], [80.162208, 13.013243]],
  [[80.162208, 13.013222], [80.162651, 13.013222], [80.162651, 13.013018], [80.162208, 13.013018]],
  [[80.160867, 13.012921], [80.161766, 13.012921], [80.161766, 13.012725], [80.160867, 13.012725]],
  [[80.161771, 13.012921], [80.162678, 13.012921], [80.162678, 13.012725], [80.161771, 13.012725]],
];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2308,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'glassGreen', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.2, share: 0.15,
      every: 3, accents: ['glassGreen'], accentW: 1.2, accentStep: 22, crown: 'glassGreen', frame: null, liftEvery: 22, simplify: 1.4,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glassGreen', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.2, every: 3, accents: ['glassGreen'], accentW: 1.2, accentStep: 22, crown: 'glassGreen', liftEvery: 22 },
    towerMin: 30, blockMin: 9, minFloors: 7, maxFloors: 7, minArea: 250, maxBlock: 26,
    extraSite: [[80.160782, 13.013572], [80.160903, 13.012594], [80.162698, 13.012576], [80.162739, 13.012901], [80.162663, 13.012891], [80.162682, 13.013089], [80.162863, 13.013099], [80.162839, 13.013289], [80.16272, 13.013266], [80.162682, 13.013627]],
    extra: BLOCKS.map((ring, i) => ({ ring, floors: 7, id: `block ${i + 1}` })),
    name: 'TVS EMERALD PENINSULA', letters: 'gold@0.8', wall: 'offwhite', trees: 30, spacing: 9, palms: 0.4,
    note: 'TVS Emerald Peninsula: ten blocks of 7 floors over the stilt, traced on imagery. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
