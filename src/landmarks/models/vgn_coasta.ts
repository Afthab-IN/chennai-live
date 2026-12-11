// VGN Coasta, Muttukadu: VGN Property Developers' sea-facing tower pair on East Coast Road at Muttukadu, 119 flats in two
// wings of 15 floors joined round a core. Drawn complete, as it stands on the imagery.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1051956674 "VGN Coasta"; the tower
// on OSM's outline w1051956673 at its Google 2.5D height (65.5 m); every other footprint by size and height.
//
// HEIGHTS: 15 floors (the developer's site vgn.in, houssed.com, 99acres); 16 floors in a CRISIL note and the 2015 launch
// report, for an earlier plan. The 2.5D 65.5 m is taller than 15 storeys give; the published count is followed: 15
// storeys over the stilt at 3.2 m with a crown frame, about 55 m.
//
// ILLUSTRATED: colours (white with sea-blue glass balconies: a guess, no photograph checked), facades, lift rooms, the
// crown frame, the gate on ECR (VGN COASTA in plain letters, no logo), the boundary wall, lamps, planting, lit windows,
// aviation lights.
//
// Sources: vgn.in; houssed.com (VGN Coasta, Muttukadu); 99acres.com; crisil.com (VGN Property Developers rating note);
// constructionworld.in; OSM; Google Open Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2306,
    tower: {
      wall: 'white', trim: 'offwhite', balc: 'glassBlue', recess: 'darkGlass', stilt: 3.3, floor: 3.2, bay: 5.0, share: 0.16,
      every: 2, accents: ['glassBlue'], accentW: 1.6, accentStep: 20, crown: 'glassBlue', frame: 'white', frameH: 3.0, liftEvery: 22, simplify: 1.4,
    },
    towerMin: 30, blockMin: 9, minFloors: 15, maxFloors: 15, minArea: 250, frontGate: true,
    name: 'VGN COASTA', letters: 'gold@0.8', wall: 'offwhite', trees: 14, spacing: 9, palms: 0.6,
    note: 'VGN Coasta: the 15-floor tower on its OSM outline (the 2.5D height reads taller). Colours (a guess), facades, gate and planting are illustrated.',
  });
}
