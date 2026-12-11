// Appaswamy Platina, Porur: Appaswamy Real Estates' complex off Mount Poonamallee Road at Porur, seven towers of 12
// floors joined in three long blocks (OSM names them Block 1-2, Block 3-6 and Block 7-8). Ready to move: drawn complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w628762613 "Appaswamy Platina"; the
// blocks w587556319, w587555359 and w587555358 on OSM's outlines at their Google 2.5D heights (38 to 44 m); the mapped
// pool; every other footprint by size and height.
//
// HEIGHTS: 7 towers of 12 floors (jllhomes.co.in, quikr.com, nobroker.in). The 2.5D heights fit 11 to 12 storeys over
// the stilt with a crown: drawn at the floors each height allows, held to 11 to 12.
//
// ILLUSTRATED: colours (white with grey glass balconies and a champagne accent: a guess, no photograph checked),
// facades, lift rooms, the gates where the mapped roads cross the outline (the main one with APPASWAMY PLATINA in plain
// letters, no logo), the boundary wall, lamps, planting, lit windows.
//
// Sources: appaswamy.com/property/24/platina (completed; Mount Poonamallee Road); jllhomes.co.in; quikr.com; nobroker.in;
// OSM; Google Open Buildings 2.5D (2023); Esri
// World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2304,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'glass', recess: 'darkGlass', stilt: 3.3, floor: 3.1, bay: 5.4, share: 0.15,
      every: 3, accents: ['sand'], accentW: 1.4, accentStep: 26, crown: 'darkSteel', frameH: 2.4, liftEvery: 24, simplify: 1.8,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glass', stilt: 3.3, floor: 3.0, bay: 5.4, every: 3, crown: 'darkSteel' },
    towerMin: 30, blockMin: 9, minFloors: 11, maxFloors: 12, minArea: 250,
    name: 'APPASWAMY PLATINA', letters: 'gold@0.8', wall: 'offwhite', trees: 25, spacing: 10, palms: 0.4,
    note: 'Appaswamy Platina: three blocks of 12-floor towers on their OSM outlines at their Google 2.5D heights. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
