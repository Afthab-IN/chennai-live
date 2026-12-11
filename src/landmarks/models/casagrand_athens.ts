// Casagrand Athens, Mogappair: Casagrand's gated complex at Mogappair West near Padi, about 953 flats in blocks of a
// basement, a stilt and 14 floors (listings say three or four blocks; the footprints show linked wings), with a
// clubhouse. Drawn complete for November 2026 (listings disagree on handover).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1528413079 "Casagrand Athens"
// (touching the Casagrand Connect mall site, not overlapping); the wings on their OSM footprints w1427542217 and
// w1427542218 and the satellite footprints at their Google 2.5D heights (41 to 54 m); every other footprint by size
// and height.
//
// HEIGHTS: B+S+14 (regrob.com, homznspace.com, bookahome.in). The 2.5D (41 to 54 m) fits 14 floors with the crown.
// Drawn with a 3.3 m stilt and 3.0 m storeys, each wing at the floors its height allows, capped at 14.
//
// ILLUSTRATED: colours (white with grey and gold accent strips: a guess, no photograph checked), facades, crowns, lift
// rooms, the gates where the mapped roads cross the outline (the main one with CASAGRAND ATHENS in plain letters, no
// logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use the cheap
// facade of this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no cars in the
// stilts.
//
// Sources: regrob.com and blog.regrob.com, bookahome.in, houssed.com, housivity.com (B+S+14, 953 units); OSM; Google
// Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2207,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'glass', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.6, share: 0.14,
      every: 4, accents: ['gold'], accentW: 1.4, accentStep: 30, crown: 'darkSteel', frame: null, liftEvery: 26, simplify: 2.5,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glass', stilt: 3.3, floor: 3.0, bay: 5.6, every: 4, crown: 'darkSteel' },
    towerMin: 30, blockMin: 9, minFloors: 10, maxFloors: 14,
    name: 'CASAGRAND ATHENS', letters: 'gold@0.8', wall: 'offwhite', trees: 40, spacing: 12, palms: 0.3,
    note: 'Casagrand Athens: the B+S+14 wings on their OSM and satellite footprints at their Google 2.5D heights, capped at 14 floors. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
