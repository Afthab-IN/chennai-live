// Bollineni Hillside, Perumbakkam: BSCPL's large township off the Sholinganallur to Medavakkam road at Perumbakkam
// (RERA TN/01/Building/0183/2017 and TN/01/Building/0191/2017): apartment blocks of ground and four floors in rows, with
// villas and row houses. Drawn complete, as the blocks stand on the imagery.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1410836420 "Bollineni Hillside";
// four blocks on OSM's outlines w1342087437 to w1342087440; every other block on its satellite footprint (the 2.5D
// data maps most blocks in two to four pieces, 12 to 21 m); small footprints as plain boxes at their height.
//
// HEIGHTS: G+4 (quikr.com, jllhomes.co.in, the phase 1 summary). The 2.5D heights (15 to 21 m) fit five storeys with a
// lift room; blocks are drawn at their measured height held to 17.5 m.
//
// ILLUSTRATED: colours (white with grey trim and terracotta accents: a guess from the roof tones, no photograph
// checked), facades, lift rooms, the gates where the mapped roads cross the outline (the main one with BOLLINENI
// HILLSIDE in plain letters, no logo), the boundary wall, lamps, planting, lit windows.
//
// Sources: quikr.com (BSCPL Bollineni Hillside); jllhomes.co.in (Bollineni Hillside 2); nobroker.in; OSM; Google Open
// Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type HiStyle, complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const st: HiStyle = { wall: 'white', trim: 'cladding', balc: 'offwhite', recess: 'darkGlass', stilt: 3.0, floor: 3.0, bay: 5.0, every: 3, accents: ['terracotta'], accentW: 1.0, accentStep: 18, crown: 'terracotta', liftEvery: 30, simplify: 1.4 };
  return complex(kit, lm, {
    seed: 2310,
    tower: { ...st, share: 0.15, frame: null },
    block: { ...st },
    towerMin: 99, blockMin: 9, minArea: 140, maxBlock: 17.5,
    name: 'BOLLINENI HILLSIDE', letters: 'gold@0.8', wall: 'offwhite', trees: 50, spacing: 10, palms: 0.3, wallRun: 30,
    note: 'Bollineni Hillside: the G+4 blocks on their OSM and satellite footprints at their Google 2.5D heights, held to 17.5 m. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
