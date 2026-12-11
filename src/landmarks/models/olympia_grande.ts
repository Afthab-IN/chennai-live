// Olympia Grande, 328 GST Road, Issa Pallavaram (Olympia Group; developer KSM Nirman Pvt Ltd, now Olympia Tech Park
// (Chennai) Pvt Ltd): 16 residential towers (A1-A9, B1-B3, D, E, F1-F2) and the commercial block C, each basement +
// stilt + 11 storeys, 744 flats on 7.07 acres (amended environmental clearance and joint inspection, greentribunal.gov.in;
// final completion 6 December 2017, Madras High Court). Complete and occupied in 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1080350747 "Olympia Grande"
// (suppression "inside"), and the towers on the footprints the map has (12 tall ones, traced from the Google 2.5D raster,
// 30 to 42 m) at the published 11 residential floors. The map carries no footprint for four or so of the 17 blocks, so
// they are not drawn yet.
// ILLUSTRATED: off-white walls with rust-orange balcony accents from photos, balcony rhythm, crown, sign wording,
// planting. A first draft from ChatGPT (its imagery tracing of the 16 towers agreed with the map to within about 5 to
// 30 m, not exact enough to use without checking), edited here.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2134,
    tower: {
      wall: 'offwhite', trim: 'white', balc: 'terracotta', recess: 'darkGlass',
      stilt: 3.4, floor: 3.05, every: 3, crown: 'offwhite', frame: null,
    },
    towerMin: 28, minFloors: 11, maxFloors: 11,
    name: 'OLYMPIA GRANDE', letters: 'sign', wall: 'cream', trees: 20, spacing: 14, palms: 0.2,
    note: 'Olympia Grande: the towers the map has footprints for, at the published stilt plus 11 storeys. Colours, facades and sign are illustrated.',
  });
}
