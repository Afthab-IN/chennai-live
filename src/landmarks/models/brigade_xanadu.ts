// Brigade Xanadu, Mogappair West: Brigade Group's township of about 33 acres in four parts, Aspiro, Bonito, Celeste and
// Destino, of low and mid-rise blocks (basement + ground + 6 floors in most listings) round 60 per cent open space.
//
// MAPPED (read from the record at build time): the site, the union of OSM's four residential outlines w1548832002
// (Bonito, the anchor), w1548832000 (Aspiro), w1548832001 (Destino) and w1548832003 (Celeste), suppression "inside";
// every block on its OSM or satellite footprint at its Google 2.5D height (11 to 26 m; the record's group heights),
// every other footprint by size and height.
// HEIGHTS: B+G+6 for Bonito (nobroker.in, thebrigadegranadaa.in); one listing gives G+14 for Destino, which the 2.5D
// (at most 26 m) does not bear out in 2023. Drawn as stilt + storeys of 3.0 m at the measured heights.
// STATE IN NOVEMBER 2026: Aspiro, Bonito and Celeste complete; Destino was not verified beyond the 2023 2.5D.
// ILLUSTRATED: colours (white with grey and blue-grey balcony stacks: a guess), facades, lift rooms, the gates where the
// mapped roads cross the outline (the main one with BRIGADE XANADU in plain letters, no logo), the boundary wall, lamps,
// planting, lit windows.
// Sources: connectionpoint.in, gopropify.com, propeve.com (33 to 33.65 acres, four parts, 60 per cent open space);
// nobroker.in (Bonito: 7 towers, B+G+6); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2109,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'roofBlue', recess: 'darkGlass', stilt: 3.2, floor: 3.0, bay: 3.6, share: 0.25,
      every: 3, crown: 'darkSteel', frame: null, liftEvery: 24,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'roofBlue', recess: 'darkGlass', stilt: 3.2, floor: 3.0, bay: 3.6, every: 3, crown: 'darkSteel', share: 0.25 },
    towerMin: 40, blockMin: 9, maxBlock: 27,
    name: 'BRIGADE XANADU', letters: 'white@0.8', wall: 'offwhite', trees: 70, spacing: 18, palms: 0.2,
    note: 'Brigade Xanadu: the blocks of Aspiro, Bonito, Celeste and Destino on their OSM and satellite footprints at their Google 2.5D heights. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
