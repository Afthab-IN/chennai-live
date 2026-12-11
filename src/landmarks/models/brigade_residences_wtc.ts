// Brigade Residences at WTC, Perungudi: Brigade Group's twin 26-storey residential towers (2B+G+26, about 298 flats)
// in the World Trade Center Chennai compound on OMR at Perungudi, beside the WTC office towers (a separate landmark).
// Complete by November 2026 (Brigade lists it among delivered projects; one aggregator still says under construction,
// not resolved).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1115505195 "Brigade Residences at
// World Trade Center" (touching but not overlapping the brigade_wtc site); the two towers on their OSM footprints
// w1544080798 and w1544080799 at their Google 2.5D heights (102 m); the lower OSM building w1544080800 (46 m) and the
// satellite footprints at their measured heights; every other footprint by size and height.
//
// HEIGHTS: 26 storeys over the ground floor (brigadegroup.com; G+26 and 2B+G+26 in listings). The 2.5D reads 102 m, so
// the storeys are drawn at 3.5 m over a 5 m entrance storey with a 3 m crown frame: 26 floors to about 99 m. The 46 m
// block w1544080800 is drawn at its measured height as a mid-rise block; what it holds was not verified.
//
// ILLUSTRATED: colours (white with grey glass balconies and dark glass bands: a guess, no photograph checked),
// facades, crowns, lift rooms, the gates where the mapped roads cross the outline (the main one with BRIGADE
// RESIDENCES in plain letters, no logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m.
// Two towers only, so the facade keeps narrower 4.4 m bays.
//
// Sources: brigadegroup.com (Brigade Residences at WTC), homznspace.com, twofoldproperty.com (G+26, 298 units, TN RERA
// TN/01/BUILDING/0174/2019); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2203,
    tower: {
      wall: 'white', trim: 'glass', balc: 'glass', recess: 'darkGlass', stilt: 5.0, floor: 3.5, bay: 4.4, share: 0.2,
      every: 2, accents: ['darkGlass'], accentW: 2.4, accentStep: 22, crown: 'darkSteel', frame: 'white', frameH: 3.0, bandEvery: 5, liftEvery: 22, simplify: 1.8,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glass', stilt: 4.0, floor: 3.3, bay: 5.0, every: 3, crown: 'darkSteel' },
    towerMin: 60, blockMin: 9, minFloors: 20, maxFloors: 26,
    name: 'BRIGADE RESIDENCES', letters: 'white@0.8', wall: 'offwhite', trees: 30, spacing: 12, palms: 0.4,
    note: 'Brigade Residences at WTC: the twin 26-storey towers on their OSM footprints (Google 2.5D 102 m) and the lower block at its measured height. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
