// Ceebros Shyamala Gardens, Saligramam: Ceebros' gated complex on Arcot Road at Saligramam (136 Arcot Road), finished in
// December 2010: four tall blocks round a central garden and lower blocks, 344 flats. Drawn complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w35070074 "Shyamala Gardens -
// Ceebros"; the tall blocks w354304240, w354304256, w354304203 and w354304225 on OSM's outlines at their Google 2.5D
// heights (30 to 40 m); every other footprint by size and height (the lower blocks at their measured heights).
//
// HEIGHTS: listings give 9 or 11 floors (quikr.com, commonfloor.com). The 2.5D heights fit 9 to 11 storeys over the
// stilt: drawn at the floors each height allows, held to 9 to 11.
//
// ILLUSTRATED: colours (cream with brown balcony frames: a guess, no photograph checked), facades, lift rooms, the gates
// where the mapped roads cross the outline (the main one with SHYAMALA GARDENS in plain letters, no logo), the boundary
// wall, lamps, planting, lit windows.
//
// Sources: quikr.com (Ceebros Shyamala Gardens, Saligramam); commonfloor.com; nobroker.in; zaubacorp.com (addresses
// naming the blocks); OSM; Google Open Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2307,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'bronze', recess: 'darkGlass', stilt: 3.0, floor: 3.0, bay: 5.0, share: 0.16,
      every: 3, accents: ['brick'], accentW: 1.2, accentStep: 24, crown: 'brick', frame: null, liftEvery: 24, simplify: 1.6,
    },
    block: { wall: 'cream', trim: 'offwhite', balc: 'bronze', stilt: 3.0, floor: 3.0, bay: 5.0, every: 3, crown: 'brick' },
    towerMin: 28, blockMin: 9, minFloors: 9, maxFloors: 11, minArea: 250,
    name: 'SHYAMALA GARDENS', letters: 'gold@0.8', wall: 'offwhite', trees: 20, spacing: 9, palms: 0.4,
    note: 'Ceebros Shyamala Gardens: four blocks of 9 to 11 floors on their OSM outlines at their Google 2.5D heights, and the lower blocks. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
