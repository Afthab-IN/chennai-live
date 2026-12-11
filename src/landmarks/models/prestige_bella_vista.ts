// Prestige Bella Vista, Iyyappanthangal: Prestige Group's township of about 2,613 flats on some 25 acres off the Mount
// Poonamallee Road at Iyyappanthangal near Porur, about 20 towers of two basements, a ground floor and up to 17 floors
// along a curving spine road. Complete and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, a ring_ll outline (the concave hull of the 24 tall satellite and
// OSM footprints of the cluster, padded 14 m; OSM maps only Tower 1-A w606141661, the record's anchor, and no complex
// outline), suppression "inside"; the towers on their OSM footprints (w606141661, w1091137367 to w1091137385) and the
// satellite footprints at their Google 2.5D heights (33 to 66 m); the mapped pool and pitch; every other footprint in
// the hull (including the few houses the hull takes in) by size and height.
// HEIGHTS: 2B+G+17 (morelife.in, prestige partner pages), G+15 and 16 floors in other listings. Drawn with a 4.0 m
// ground storey and 3.0 m storeys at the floors the 2.5D heights allow, capped at 17.
// THE HULL is about 7.7 ha against the published 25 acres (10.2 ha): the clubhouse and grounds outside the tower hull
// stay with the tiles.
// ILLUSTRATED: colours (cream with terracotta balcony stacks and accent strips: a guess, no photograph checked),
// facades, crowns, lift rooms, the gates where the mapped roads cross the hull (the main one with PRESTIGE BELLA VISTA in
// plain letters, no logo), the boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: morelife.in, nobroker.in, prestigepalmcourts.com (2,613 units, 25.18 acres, about 20 towers, 2B+G+17); OSM
// (Tower 1-A, Prestige Bella Vista Road); Esri World Imagery; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2108,
    tower: {
      wall: 'cream', trim: 'white', balc: 'terracotta', recess: 'darkGlass', stilt: 4.0, floor: 3.0, bay: 4.6, share: 0.18,
      every: 4, accents: ['terracotta'], accentW: 1.6, accentStep: 32, crown: 'terracotta', frame: null, liftEvery: 26, simplify: 2.4,
    },
    towerMin: 30, minFloors: 9, maxFloors: 17,
    name: 'PRESTIGE BELLA VISTA', arch: true, letters: 'gold@0.8', wall: 'cream', trees: 60, spacing: 16, palms: 0.2,
    note: 'Prestige Bella Vista: the towers on their OSM and satellite footprints at the floors their Google 2.5D heights allow (capped at the listed 17), inside the hull of the tower cluster (OSM maps no outline). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
