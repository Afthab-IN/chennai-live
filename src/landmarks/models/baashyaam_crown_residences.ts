// Baashyaam Crown Residences, Koyambedu: Baashyaam Constructions' high-rise township on Poonamallee High Road at
// Koyambedu, 2,078 flats in towers rising to the 27th to 29th floors and a sixth block to the 23rd (TN RERA
// TN/29/Building/0184/2020), the tallest residential skyline in west Chennai. Topped out in 2023; drawn complete for
// November 2026 (handover state not verified).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1158393675 "BAASHYAAM Crown
// Residences"; the tower wings on their OSM footprints w1510447369 to w1510447379 at their Google 2.5D heights (46 to
// 85 m in June 2023, some still rising then); the long 24 m podium w1510447380; every other footprint by size and
// height.
//
// HEIGHTS: RERA filing (via verified.realestate): towers 1 and 2 to the 29th floor, 3 and 4 to the 28th, 5 to the
// 27th, block 6 to the 23rd. The 2023 2.5D reads 66 to 85 m on ten wings and 46 m on one, which was below its final
// height then. Drawn with a 3.6 m stilt and 2.95 m storeys: each wing at the floors its height allows but never under
// 22, capped at 29. Which wing belongs to which tower was not matched.
//
// ILLUSTRATED: colours (white with grey bands and accent strips: a guess, no photograph checked), facades, crowns,
// lift rooms, the gates where the mapped roads cross the outline (the main one with CROWN RESIDENCES in plain letters,
// no logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use the cheap
// facade of this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no cars in the
// stilts.
//
// Sources: verified.realestate (TN RERA TN/29/Building/0184/2020), houssed.com, bashyamprojects.com, Chennai Updates
// on X (2023 status); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2204,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'glass', recess: 'darkGlass', stilt: 3.6, floor: 2.95, bay: 5.6, share: 0.12,
      every: 4, accents: ['darkSteel'], accentW: 1.6, accentStep: 32, crown: 'darkSteel', frame: 'white', frameH: 2.6, bandEvery: 0, liftEvery: 26, simplify: 2.5,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glass', stilt: 3.6, floor: 3.0, bay: 5.6, every: 4, crown: 'darkSteel' },
    towerMin: 40, blockMin: 9, minFloors: 22, maxFloors: 29,
    name: 'CROWN RESIDENCES', letters: 'gold@0.8', wall: 'offwhite', trees: 30, spacing: 15, palms: 0.3,
    note: 'Baashyaam Crown Residences: the tower wings on their OSM footprints at their Google 2.5D heights (22 to 29 floors, the RERA range), the podium at its measured height. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
