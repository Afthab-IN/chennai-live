// Sobha Winchester, Kovilambakkam: Sobha Limited's four towers of three basements, a ground floor and 19 floors (344
// flats on about 4.3 acres) off the Medavakkam to Kovilambakkam road. Complete and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1409528319 "Sobha Winchester"
// (suppression "inside"); the four towers on their OSM footprints w1120016076, w1546917952, w1546917953 and w1546917954
// at their Google 2.5D heights (57 to 75 m); every other footprint (the clubhouse, booths) by size and height.
// HEIGHTS: 3B+G+19 (sobhahomesltd.com via search, homznspace.com, houssed.com; one listing says G+18). Drawn with a 4.2 m
// ground storey and 3.1 m storeys, every tower at the published 19 floors over the ground floor (about 64 m to the roof
// and 67 m to the crown frame); the 2.5D's 57 to 75 m brackets it.
// ILLUSTRATED: colours (Sobha's usual white and beige with bronze accent strips: a guess, no photograph checked),
// facades, crowns, lift rooms, the gate with SOBHA WINCHESTER in plain letters (no logo) where the mapped road meets the
// outline, the boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: sobhahomesltd.com and houssed.com (4 towers, 344 units, 3B+G+19); homznspace.com; nobroker.in; OSM; Google
// Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2105,
    tower: {
      wall: 'offwhite', trim: 'white', balc: 'sand', recess: 'darkGlass', stilt: 4.2, floor: 3.1, bay: 3.5, share: 0.22,
      every: 3, accents: ['bronze'], accentW: 1.6, accentStep: 16, crown: 'bronze', frame: 'white', frameH: 2.6, bandEvery: 5, liftEvery: 22,
    },
    towerMin: 40, floors: () => 19,
    name: 'SOBHA WINCHESTER', letters: 'gold@0.8', wall: 'offwhite', trees: 40, spacing: 10, palms: 0.4,
    note: 'Sobha Winchester: the four 3B+G+19 towers on their OSM footprints at the published 19 floors (the Google 2.5D reads 57 to 75 m). Colours (a guess), facades, crowns, the gate and planting are illustrated.',
  });
}
