// Hiranandani Parks, Oragadam, Chennai (Hiranandani Communities; not the Egattur Hiranandani Parks).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1212023957 "Hiranandani Parks
// Oragadam" (suppression "inside"), and the buildings on their footprints with the Google 2.5D heights.
// HEIGHTS: the named pairs are stilt + 15 (Warwick, Chartwell), stilt + 26 (Chatsworth, Clarendon) and stilt + 27
// (Wilton, Windsor); the architect publishes 104 m for the tallest (hafeezcontractor.com; Hiranandani brochures at
// hiranandani-chennai.com and apartments.hiranandaniparks.com). The original low-rise blocks are ground + 3
// (Hirco 2010 annual report). Parkville (stilt + 13, TNRERA/1/BLG/0397/2025) is under construction in 2026 and is
// drawn as built because the map data carries no construction state for it.
// STATE IN 2026: the named pairs ready to move in (developer pages).
// ILLUSTRATED: colours (cream walls and pale trim from photos; crown and balcony colours a guess), facades, gate sign
// wording, planting. A first draft from ChatGPT, checked and edited here.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2127,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'offwhite', recess: 'darkGlass',
      stilt: 4.1, floor: 3.7, every: 4, crown: 'darkGlass', frame: null,
    },
    block: {
      wall: 'cream', trim: 'offwhite', balc: 'offwhite', recess: 'sand',
      stilt: 3.6, floor: 3.2, bay: 3.6, every: 3, crown: 'darkGlass', share: 0.3,
    },
    towerMin: 45, blockMin: 9, maxBlock: 15,
    minFloors: 13, maxFloors: 27,
    name: 'HIRANANDANI PARKS ORAGADAM', letters: 'sign', wall: 'cream',
    trees: 60, spacing: 16, palms: 0.25,
    note: 'Hiranandani Parks, Oragadam: tall footprints as towers at their 2.5D heights (13 to 27 floors), mid-rise footprints as ground + 3 blocks. Colours, facades, sign and planting are illustrated.',
  });
}
