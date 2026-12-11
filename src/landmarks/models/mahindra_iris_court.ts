// Mahindra Iris Court, Mahindra World City: Mahindra Lifespaces' 702 flats on 18 acres in the residential zone of
// Mahindra World City near Chengalpattu: four point towers of 19 floors and four long slab blocks (one is OSM's
// "Mridul Block"). Ready to move: drawn complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline r17352163 "Mahindra Iris Court"
// (clear of Mahindra Aqualily and Mahindra Nova); the point towers w1263198291 to w1263198294 (65.7 m) and the slab
// blocks w1263198290, w1263198295, w1263198296 and w1263198297 (37.8 to 40.9 m) on OSM's outlines at their Google 2.5D
// heights; every other footprint by size and height.
//
// HEIGHTS: 19 floors (houssed.com, 99acres resale listings: 8 towers of 19 floors). The point towers' 65.7 m fits 19
// storeys over the stilt; the slabs' 38 to 41 m fits 11 to 12, so the slabs are drawn at the floors their height
// allows (the listings give one figure for the whole complex).
//
// LEFT OUT: the 2.5D footprints o7ba0b673, o1a68dc0c, o47f52cc2, o4d2c3476 and occ8fc311 are the white car-park sheds
// beside the slabs on Esri imagery, with heights the satellite read off the slab next to them; they are not drawn.
//
// ILLUSTRATED: colours (cream with terracotta accent strips and a brown crown: a guess, no photograph checked), facades,
// lift rooms, the gates where the mapped roads cross the outline (the main one with IRIS COURT in plain letters, no
// logo), the boundary wall, lamps, planting, lit windows, aviation lights on the point towers.
//
// Sources: mahindralifespaces.com (Mahindra World City, Iris Court); houssed.com; 99acres.com; OSM; Google Open
// Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2302,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'offwhite', recess: 'darkGlass', stilt: 3.3, floor: 3.1, bay: 5.6, share: 0.14,
      every: 4, accents: ['terracotta'], accentW: 1.4, accentStep: 30, crown: 'bronze', frame: null, liftEvery: 26, simplify: 2.0,
    },
    block: { wall: 'cream', trim: 'offwhite', balc: 'offwhite', stilt: 3.3, floor: 3.0, bay: 5.6, every: 4, crown: 'bronze' },
    towerMin: 30, blockMin: 9, minFloors: 10, maxFloors: 19, minArea: 250,
    skip: ['o7ba0b673-ccff-42', 'o1a68dc0c-d20b-45', 'o47f52cc2-6185-49', 'o4d2c3476-a1f2-42', 'occ8fc311-bc6a-46'],
    name: 'IRIS COURT', letters: 'gold@0.8', wall: 'offwhite', trees: 60, spacing: 12, palms: 0.3, wallRun: 40,
    note: 'Mahindra Iris Court: four 19-floor point towers and four slab blocks on their OSM outlines at their Google 2.5D heights. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
