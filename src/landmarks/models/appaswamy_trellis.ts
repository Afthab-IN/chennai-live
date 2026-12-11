// Appaswamy Trellis, Vadapalani: Appaswamy Real Estates' 384 flats in five towers of 18 floors (North and South
// phases, 2018 and 2019) behind Nexus Vijaya Mall, beside the Vadapalani metro station. Ready to move: drawn complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w30890465 "Appaswamy Trellis" (clear
// of Nexus Vijaya Mall); the two phases on OSM's outlines w355411603 (North, 83.6 m in the 2.5D data) and w355105380
// (South, 76.3 m), each three wings round a core; every other footprint by size and height.
//
// HEIGHTS: 18 floors (99acres, homebazaar.com). The 2.5D heights (76 and 84 m) are well over what 18 storeys give with
// any usual storey height; the published count is followed: 18 storeys over the stilt at 3.2 m with a crown frame, about
// 64 m. If the owner trusts the satellite instead, raise maxFloors.
//
// ILLUSTRATED: colours (white with grey glass balconies and orange accent strips: a guess, no photograph checked),
// facades, lift rooms, the crown frame, the gates where the mapped roads cross the outline (the main one with TRELLIS in
// plain letters, no logo), the boundary wall, lamps, planting, lit windows, aviation lights.
//
// Sources: appaswamy.com/property/37/trellis (384 flats in five blocks, RERA TN/29/Building/0007/2017, built, handovers
// under way); 99acres.com; homebazaar.com; jllhomes.co.in; nobroker.in; OSM; Google Open
// Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2305,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'glass', recess: 'darkGlass', stilt: 3.3, floor: 3.2, bay: 5.4, share: 0.16,
      every: 3, accents: ['paintOrange'], accentW: 1.2, accentStep: 22, crown: 'darkSteel', frame: 'cladding', frameH: 3.0, liftEvery: 22, simplify: 1.6,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glass', stilt: 3.3, floor: 3.0, bay: 5.4, every: 3, crown: 'darkSteel' },
    towerMin: 30, blockMin: 9, minFloors: 18, maxFloors: 18, minArea: 250,
    name: 'TRELLIS', letters: 'gold@0.8', wall: 'offwhite', trees: 14, spacing: 9, palms: 0.4,
    note: 'Appaswamy Trellis: the North and South towers of 18 floors on their OSM outlines (the 2.5D heights read taller). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
