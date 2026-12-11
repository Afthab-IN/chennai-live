// Casagrand ECR14, Kanathur: Casagrand's gated complex on the East Coast Road at Kanathur Reddykuppam, 573 flats on
// about 7 acres in blocks of a stilt and 14 floors (TN RERA TN/01/Building/0030/2017), with a clubhouse and pool.
// Ready to move and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1378836939 "Casagrand ECR14"
// (clear of Mayajaal next door); the blocks on their OSM footprints w1185552564 (a 6,300 m2 run of linked wings) and
// w1185552565 at their Google 2.5D heights (52 and 58 m); every other footprint by size and height.
//
// HEIGHTS: S+14 (regrob.com, jllhomes.co.in). The 2.5D (52 to 58 m) is a little above that, likely the crowns: drawn
// with a 3.4 m stilt and 3.0 m storeys and a 3 m crown frame, capped at 14. The linked wings of w1185552564 are drawn
// as one block on the mapped outline.
//
// ILLUSTRATED: colours (white with grey and terracotta accent strips: a guess, no photograph checked), facades,
// crowns, lift rooms, the gates where the mapped roads cross the outline (the main one with CASAGRAND ECR14 in plain
// letters, no logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use
// the cheap facade of this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no cars
// in the stilts.
//
// Sources: regrob.com and blog.regrob.com, squareyards.com, jllhomes.co.in (Phase I and II, Signature); OSM; Google
// Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2212,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'glass', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 5.6, share: 0.12,
      every: 4, accents: ['terracotta'], accentW: 1.6, accentStep: 30, crown: 'darkSteel', frame: 'white', frameH: 3.0, liftEvery: 28, simplify: 2.5,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glass', stilt: 3.4, floor: 3.0, bay: 5.6, every: 4, crown: 'darkSteel' },
    towerMin: 30, blockMin: 9, minFloors: 12, maxFloors: 14,
    name: 'CASAGRAND ECR14', letters: 'gold@0.8', wall: 'offwhite', trees: 60, spacing: 13, palms: 0.5,
    note: 'Casagrand ECR14: the S+14 blocks on their OSM footprints, capped at 14 floors (Google 2.5D 52 to 58 m). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
