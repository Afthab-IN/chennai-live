// Alliance Orchid Springss, Korattur: Alliance Group's eight high-rise towers (2,026 flats on about 18 acres) on Water
// Canal Road on the south shore of Korattur Lake, TN RERA TN/11/BUILDING/0192/2018. Complete and lived in by November
// 2026 (sold as ready to move).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1288905114 "Alliance orchid
// springs" (suppression "inside"); the towers on their OSM footprints (w354218173, w354218177, w354218179, w354218189,
// w354218199, w354218211, w354798089, w363747619) at their Google 2.5D heights (56 to 74 m); the lower blocks and every
// other footprint by size and height; OSM's Orchid Springss Road for the gates.
// HEIGHTS: 2B+S+18 (regrob.com), G+17 and 17 floors (99acres.com, houssed.com), up to 16 (bookahome.in). Drawn with a
// 3.4 m stilt and 3.0 m storeys at the floors the 2.5D heights allow, capped at 18.
// ILLUSTRATED: colours (cream with maroon balcony stacks and accent strips: a guess, no photograph checked), facades,
// crowns, lift rooms, the gates (the main one with ORCHID SPRINGSS in plain letters on Orchid Springss Road), the
// boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: regrob.com, 99acres.com, houssed.com, bookahome.in, nobroker.in (8 towers, 2,026 units, 18 acres, RERA);
// OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2107,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'paintMaroon', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 4.0, share: 0.2,
      every: 4, accents: ['paintMaroon'], accentW: 1.8, accentStep: 26, crown: 'paintMaroon', frame: 'offwhite', frameH: 2.2, liftEvery: 24,
    },
    block: { wall: 'cream', trim: 'offwhite', balc: 'paintMaroon', stilt: 3.2, floor: 3.0, every: 4, crown: 'paintMaroon' },
    towerMin: 35, blockMin: 9, minFloors: 12, maxFloors: 18,
    name: 'ORCHID SPRINGSS', letters: 'gold@0.8', wall: 'cream', trees: 60, spacing: 16, palms: 0.25,
    note: 'Alliance Orchid Springss: the eight towers on their OSM footprints at the floors their Google 2.5D heights allow (capped at the listed 18), the lower blocks at their measured heights. Colours (a guess), facades, crowns, gates and planting are illustrated.',
  });
}
