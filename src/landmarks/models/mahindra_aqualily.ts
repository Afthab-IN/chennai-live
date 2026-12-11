// Mahindra Aqualily, Mahindra World City: Mahindra Lifespaces' gated community of about 55 acres in Mahindra World City
// near Chengalpattu, with duplex apartments (3, 3.5 and 4 BHK) in mid-rise blocks and a large share of villas.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1026900588 "Mahindra Aqualily"
// (suppression "inside"); every block, villa and outbuilding on its OSM or satellite footprint at its Google 2.5D height
// (the record's group heights: villas about 7 to 10 m, the apartment blocks 25 to 41 m), OSM's 4th Avenue for the gates.
// HEIGHTS: listings disagree (G+3 to "8 floors" and B+S+13); the 2.5D is followed: footprints over 24 m are drawn as
// apartment towers at the floors their heights allow (a 3.2 m stilt and 3.1 m storeys), lower ones as blocks and villas
// at their measured heights.
// STATE IN NOVEMBER 2026: the parts standing in 2023 are drawn complete; any later phase was not verified.
// ILLUSTRATED: colours (white with timber-brown accents: a guess), facades, lift rooms, the gates where the mapped roads
// cross the outline (the main one with AQUALILY in plain letters, no logo), the boundary wall, lamps, planting, lit
// windows.
// Sources: mahindralifespaces.com (Mahindra Aqualily, 55 acres, 3 to 4 BHK duplex apartments); roofandfloor.com,
// housing4all.in (apartments and villas); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2112,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'bronze', recess: 'darkGlass', stilt: 3.2, floor: 3.1, bay: 4.2, share: 0.22,
      every: 3, accents: ['bronze'], accentW: 1.4, accentStep: 24, crown: 'bronze', frame: null, liftEvery: 24,
    },
    block: { wall: 'white', trim: 'offwhite', balc: 'bronze', stilt: 3.2, floor: 3.1, every: 3, crown: 'bronze' },
    towerMin: 24, blockMin: 11, minFloors: 6, maxFloors: 13,
    name: 'AQUALILY', letters: 'gold@0.8', wall: 'offwhite', trees: 70, spacing: 20, palms: 0.2,
    note: 'Mahindra Aqualily: the apartment blocks, villas and outbuildings on their OSM and satellite footprints at their Google 2.5D heights. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
