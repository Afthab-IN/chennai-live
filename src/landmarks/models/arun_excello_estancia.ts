// Arun Excello Estancia, Potheri: Arun Excello's township of 3 BHK flats on GST Road at Potheri, beside the Estancia IT
// park that holds the Zoho campus. The developer planned 17 towers of 17 levels in three phases; five towers stand in
// the residential outline OSM maps (listing sites give 14 towers of 16 floors for the whole plan). Drawn complete, as the
// five towers stand on the imagery.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w297501602 "Estancia - Arun Excello"
// (clear of zoho_campus: the two touch over 6 m2); the five towers on OSM's outlines w628760978 to w628760982 at their
// Google 2.5D heights (61 to 65 m); every other footprint by size and height.
//
// HEIGHTS: 17 levels (the developer's company profile, arunexcello.wordpress.com); 16 floors (99acres). The 2.5D heights
// fit 17 storeys over the stilt at 3.15 m with a parapet: drawn at the floors each height allows, held to 16 to 17.
//
// ILLUSTRATED: colours (cream walls, offwhite trim, terracotta accent strips: a guess from the roof tones on Esri
// imagery, no facade photograph checked), facades, lift rooms, the gates where the mapped roads cross the outline (the
// main one with ESTANCIA in plain letters, no logo), the boundary wall, lamps, planting, lit windows, aviation lights.
//
// Sources: arunexcello.wordpress.com (company profile, Estancia); 99acres.com (Arun Excello Estancia, Potheri);
// nobroker.in; OSM; Google Open Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2301,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'offwhite', recess: 'darkGlass', stilt: 3.3, floor: 3.15, bay: 5.6, share: 0.14,
      every: 4, accents: ['terracotta'], accentW: 1.6, accentStep: 24, crown: 'terracotta', frame: null, liftEvery: 22, simplify: 2.0,
    },
    block: { wall: 'cream', trim: 'offwhite', balc: 'offwhite', stilt: 3.3, floor: 3.0, bay: 5.6, every: 4, crown: 'terracotta' },
    towerMin: 30, blockMin: 9, minFloors: 16, maxFloors: 17, minArea: 250,
    // o0f9f3285: a 2.5D sliver on the oblique facade of the fourth tower, not a building of its own
    skip: ['o0f9f3285-4a29-42'],
    name: 'ESTANCIA', letters: 'gold@0.8', wall: 'offwhite', trees: 50, spacing: 12, palms: 0.4, wallRun: 40,
    note: 'Arun Excello Estancia: five towers of 16 to 17 floors on their OSM outlines at their Google 2.5D heights. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
