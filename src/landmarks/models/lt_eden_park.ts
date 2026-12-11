// L&T Eden Park, Siruseri: L&T Realty's (L&T South City Projects) gated township west of OMR beside the SIPCOT IT Park,
// built in two phases: Phase I, eight towers of 1 stilt + 14 and 2 stilts + 18 storeys round the central lawns, and
// Phase II (TN RERA TN/01/Building/0058/2017) of larger, taller towers. Complete and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w641944096 "L&T Eden Park"
// (suppression "inside"); Phase I's eight towers on their OSM footprints (w355105444 to w355105473) and Phase II's towers
// on their Google satellite footprints, each at its Google 2.5D height (49 to 86 m); every other footprint in the site
// (clubhouse, substations, booths) by size and height.
// HEIGHTS: listings give 1S+14 and 2S+18 storeys for Phase I (sulekha.com, nobroker.in) and 14 to 18 floors overall;
// the 2.5D (June 2023) reads 49 to 63 m for Phase I and 72 to 86 m for Phase II. Drawn with a 3.4 m stilt and 3.0 m
// storeys, each tower at the whole floors its 2.5D height allows (14 to 26): Phase II's floor count is not published
// in a source checked, so its 26 floors are the measured height, not a listed figure.
// STATE IN NOVEMBER 2026: Phase I complete; Phase II drawn as its 2023 satellite footprints stand. Much of the OSM
// outline is open land in the 2023 data; whether later towers have risen there since was not verified.
// ILLUSTRATED: colours (cream with terracotta balcony stacks and accent strips: a guess, no photograph checked),
// facades, crowns, the gates where the mapped roads cross the outline (the main one, EDEN PARK in plain letters, on the
// side towards OMR), the boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: squareyards.com (L&T Eden Park, Siruseri); nobroker.in and sulekha.com (Phase II, TN RERA number, 2 stilts +
// 18, 1 stilt + 14); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const east = kit.toLocal(lm, lm.x + 1000, lm.z);
  return complex(kit, lm, {
    seed: 2102,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'terracotta', recess: 'darkGlass', stilt: 3.4, floor: 3.0, bay: 6.0, share: 0.12,
      every: 4, accents: ['terracotta'], accentW: 1.8, accentStep: 30, crown: 'terracotta', frame: 'offwhite', frameH: 2.2, liftEvery: 26, simplify: 3.5,
    },
    block: { wall: 'cream', trim: 'offwhite', balc: 'terracotta', stilt: 3.2, floor: 3.0, every: 4, crown: 'terracotta' },
    towerMin: 30, blockMin: 9, minFloors: 8, maxFloors: 26,
    name: 'EDEN PARK', main: [east[0], east[1]], letters: 'gold@0.8', wall: 'cream', trees: 70, spacing: 18, palms: 0.2,
    note: 'L&T Eden Park: Phase I\'s eight towers on their OSM footprints and Phase II\'s towers on their satellite footprints, each at its Google 2.5D height (14 to 26 floors). Colours (a guess), facades, crowns, gates and planting are illustrated.',
  });
}
