// TVH Ouranya Bay, Padur: True Value Homes' six 30-storey condominium towers on OMR at Padur, designed by Surbana
// International Consultants (principal designer Jayakrishnan G Nair), built from 2008 and finished in 2013; about 108 m
// to the roof, among the tallest residential towers in Chennai. The towers stand in pairs with curved faces round a
// central court and pool (Esri World Imagery).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w636473592 "TVH OURANYA BAY"
// (suppression "inside"); the towers on their OSM footprints w355661756, w355661762, w355674851 (two linked towers)
// and w355689560, with the satellite footprints the tiles leave to the model; every other footprint by size and height.
// HEIGHTS: 30 floors and 108 m (Wikipedia, TVH Ouranya Bay Towers; the List of tallest buildings in Chennai gives 111 m).
// The Google 2.5D reads 88 to 97 m on three footprints and 49 m on w355689560, which the imagery shows partly hidden
// by the towers' shadows; all towers are drawn at the published 30 floors (a 3.6 m ground storey and 29 storeys of
// 3.4 m), about 108 m to the roof and 110 m to the crown frame.
// STATE IN NOVEMBER 2026: complete and lived in.
// ILLUSTRATED: colours (white with blue glass balcony stacks and grey accent strips: a guess, no photograph checked),
// facades, the crown frames, lift rooms, the gates where the mapped roads cross the outline (the main one with OURANYA BAY
// in plain letters on the OMR side), the boundary wall, lamps, planting, lit windows, aviation lights.
// Sources: en.wikipedia.org (TVH Ouranya Bay Towers; List of tallest buildings in Chennai); houssed.com (6 towers);
// Esri World Imagery; OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const east = kit.toLocal(lm, lm.x + 1000, lm.z);
  return complex(kit, lm, {
    seed: 2103,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'glassBlue', recess: 'darkGlass', stilt: 3.6, floor: 3.4, bay: 3.6, share: 0.2,
      every: 3, accents: ['cladding'], accentW: 2.0, accentStep: 18, crown: 'glassBlue', frame: 'white', frameH: 2.4, liftEvery: 22,
    },
    towerMin: 30, floors: () => 29,
    name: 'OURANYA BAY', main: [east[0], east[1]], letters: 'gold@0.8', wall: 'offwhite', trees: 60, spacing: 12, palms: 0.5,
    note: 'TVH Ouranya Bay: the six 30-storey towers on their OSM footprints at the published 108 m (Wikipedia). Colours (a guess), facades, crowns, gates and planting are illustrated.',
  });
}
