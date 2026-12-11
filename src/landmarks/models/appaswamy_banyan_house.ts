// Appaswamy Banyan House, Alandur: Appaswamy Real Estates' 170 flats off GST Road at Alandur. The developer's brochure
// gives four blocks: Block 1 the clubhouse (G+2), Block 2 basement, stilt and 7 floors, Block 3 basement, stilt and 9
// floors, Block 4 stilt and 6 floors. Drawn complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1232373753 "Appaswamy Banyan House";
// Blocks 2A and 2B (w1232373750), 3A and 3B (w1232373751) and Block 4 (w1232373752) on OSM's outlines; every other
// footprint by size and height.
//
// HEIGHTS: the brochure's storey counts are followed (7, 9 and 6 over the stilt). OSM tags Blocks 2 and 3 with 10 levels
// and the 2.5D data reads both at 31.6 m, which fits 9 storeys over a raised stilt: Block 2 may be drawn a storey or two
// low if the brochure's plan changed.
//
// ILLUSTRATED: colours (white with brown balcony frames: a guess, no photograph checked), facades, lift rooms, the gates
// where the mapped roads cross the outline (the main one with BANYAN HOUSE in plain letters, no logo), the boundary
// wall, lamps, planting, lit windows.
//
// Sources: Appaswamy brochure (imgcdn.houssed.com, appaswamy-banyan-house brochure PDF); 99acres.com; houssed.com;
// quikr.com; OSM; Google Open Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

const FLOORS: Record<string, number> = { w1232373750: 7, w1232373751: 9, w1232373752: 6 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2309,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'bronze', recess: 'darkGlass', stilt: 3.3, floor: 3.1, bay: 5.0, share: 0.16,
      every: 3, accents: ['sand'], accentW: 1.2, accentStep: 22, crown: 'bronze', frame: null, liftEvery: 22, simplify: 1.4,
    },
    towerMin: 18, blockMin: 9, minFloors: 6, maxFloors: 9, minArea: 250,
    floors: (h, id) => FLOORS[id] ?? Math.max(6, Math.min(9, Math.round((h - 4.5) / 3.1))),
    name: 'BANYAN HOUSE', letters: 'gold@0.8', wall: 'offwhite', trees: 12, spacing: 8, palms: 0.4,
    note: 'Appaswamy Banyan House: Blocks 2, 3 and 4 on their OSM outlines at the brochure storey counts (7, 9 and 6). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
