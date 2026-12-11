// Radiance Mandarin, Thoraipakkam: Radiance Realty's three towers (about 360 flats) off OMR at Thoraipakkam, stepped in
// height: Tower 1 the tallest, Tower 2 lower and Tower 3 a mid-rise block. Complete and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1547559404 "Radiance Mandarin"
// (suppression "inside"); the towers on their OSM footprints w355053008 and w1373935492 (Google 2.5D 59 and 53 m) and
// the third block w355053083 (29 m); every other footprint by size and height.
// HEIGHTS: PropTiger's cluster plans run to the 15th, 12th and 9th floors; a 2012 forum post gives 2B+S+17, 2B+S+16 and
// G+11; houssed.com gives 15 floors. Drawn with a 3.4 m stilt and 3.1 m storeys at the whole floors the 2.5D heights
// allow (capped at 17): this follows the measured heights, not either listing exactly.
// ILLUSTRATED: colours (white with orange accent strips and balcony stacks: a guess), facades, crowns, lift rooms, the
// gate with RADIANCE MANDARIN in plain letters, the boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: proptiger.com (cluster plans), indianrealestateforum.com (2012), houssed.com (3 towers, 360 units); OSM;
// Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2106,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'paintOrange', recess: 'darkGlass', stilt: 3.4, floor: 3.1, bay: 3.4, share: 0.24,
      every: 3, accents: ['paintOrange'], accentW: 1.5, accentStep: 18, crown: 'paintOrange', frame: 'white', frameH: 2.2, liftEvery: 22,
    },
    towerMin: 24, minFloors: 6, maxFloors: 17,
    name: 'RADIANCE MANDARIN', frontGate: true, letters: 'gold@0.8', wall: 'offwhite', trees: 25, spacing: 10, palms: 0.5,
    note: 'Radiance Mandarin: the two towers and the mid-rise block on their OSM footprints at the floors their Google 2.5D heights allow. Colours (a guess), facades, crowns, the gate and planting are illustrated.',
  });
}
