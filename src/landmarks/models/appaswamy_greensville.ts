// Appaswamy Greensville, 189 Old Mahabalipuram Road, Sholinganallur (Appaswamy Real Estates).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1544073577 "Appaswamy Greensville"
// (suppression "inside"), and the buildings on their footprints with the Google 2.5D heights, capped to the published
// 11 to 13 residential floors (the 2.5D reads 52 to 61 m; the environmental appraisal of January 2018 gives 53.11 m as the
// maximum, and a 2017 filing 48.84 m).
// FLOORS: blocks 1 to 3 and 5 to 6 stilt + 11, block 4 stilt + 13 (environmental appraisal, January 2018; Appaswamy's
// six-block schedule; Housing.com, April 2026). 323 flats on 3.63 acres (survey parcel 494/1A2A).
// STATE IN 2026: complete and occupied, sold out (appaswamy.com).
// ILLUSTRATED: white and off-white walls with dark vertical accents from photos; stilt and storey heights, balcony
// rhythm, crown, sign wording, planting. A first draft from ChatGPT, checked and edited here.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2132,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'white', recess: 'darkGlass',
      stilt: 3.7, floor: 3.5, every: 3, crown: 'offwhite', frame: null,
    },
    block: {
      wall: 'white', trim: 'offwhite', balc: 'white', recess: 'darkGlass',
      stilt: 3.7, floor: 3.5, bay: 3.6, every: 3, crown: 'offwhite', share: 0.3,
    },
    towerMin: 30, blockMin: 12, maxBlock: 46,
    minFloors: 11, maxFloors: 13,
    name: 'APPASWAMY GREENSVILLE', letters: 'sign', wall: 'offwhite', trees: 30, spacing: 14, palms: 0.2,
    note: 'Appaswamy Greensville: the apartment blocks on their footprints at the published 11 to 13 residential floors (2.5D heights capped). Colours, facades and sign are illustrated.',
  });
}
