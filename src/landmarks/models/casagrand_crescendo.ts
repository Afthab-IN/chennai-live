// Casagrand Crescendo, Mogappair (Nolambur, off the Chennai Bypass): Casagrand Builder's 513 flats on 3.88 acres in
// linked high-rise blocks of two basements, a stilt and 21 floors. Complete and sold out (resale only) in November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1563199421 "Casagrand Crescendo
// Towers" (suppression "inside"); the tower blocks on their OSM footprints w1563199422 to w1563199425 (the record gives
// them one Google 2.5D height, 68.8 m); every other footprint in the site by size and height.
// HEIGHTS: 2B+S+21 floors (casagrand.co.in, regrob.com, houssed.com). Drawn with a 3.4 m stilt and 3.0 m storeys, every
// block at 21 floors (about 71 m to the crown, against 65 to 73 m in the 2.5D).
// STATE IN NOVEMBER 2026: complete and lived in.
// ILLUSTRATED: colours (white with grey balcony stacks and warm brown accent strips: a guess, not checked on a photograph), facades, the crown frames, lift rooms, the gate with CASAGRAND CRESCENDO in plain letters
// where the mapped road meets the site, the boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: casagrand.co.in (Casagrand Crescendo, Mogappair, ready to move); regrob.com (6 blocks, 2B+S+21, 513 units,
// 3.88 acres); houssed.com (21 floors); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2101,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'concrete', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 3.4, share: 0.22,
      every: 3, accents: ['bronze'], accentW: 1.6, accentStep: 22, crown: 'bronze', frame: 'offwhite', frameH: 2.4, liftEvery: 24,
    },
    towerMin: 30, minFloors: 10, maxFloors: 21,
    name: 'CASAGRAND CRESCENDO', frontGate: true, letters: 'gold@0.8', wall: 'offwhite', trees: 30, spacing: 10,
    note: 'Casagrand Crescendo: the linked 2B+S+21 blocks on their OSM footprints at the published 21 floors. Colours (a guess), facades, crowns, gate and planting are illustrated.',
  });
}
