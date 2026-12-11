// Mahindra Nova, Mahindra World City: Mahindra Lifespaces' 726 compact flats on about 8 acres in Mahindra World City,
// clusters of seven-storey towers set on diagonals. Completed in 2017 (QuikrHomes) and sold out: drawn complete.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w563278865 "Mahindra Lifespace Nova"
// (clear of Mahindra Iris Court); the two cross-shaped clusters in the north half on OSM's outlines w1263245486 and
// w1474322509 at their Google 2.5D heights (24 m); every other footprint by size and height.
//
// TRACED ON IMAGERY (Esri World Imagery, about 3 m accuracy): the south half, which OSM leaves blank and the 2.5D data
// maps only in fragments: two diagonal strings of towers (about 82 m by 20 m each) and one tower at the east side,
// drawn at 7 floors over the stilt. The 2.5D fragments inside them (21 to 26 m) confirm the height.
//
// HEIGHTS: 7 floors (CommonFloor, QuikrHomes); the 2.5D 24 m fits a stilt and 7 storeys.
//
// ILLUSTRATED: colours (white with terracotta accents: a guess, no photograph checked), facades, lift rooms, the gates
// where the mapped roads cross the outline (the main one with MAHINDRA NOVA in plain letters, no logo), the boundary
// wall, lamps, planting, lit windows.
//
// Sources: Mahindra Lifespace Developers annual report 2013-14 (first phase of Nova launched, 360 units); commonfloor.com
// and quikr.com (Mahindra Nova Apartment, Mahindra World City); nobroker.in; OSM; Google Open
// Buildings 2.5D (2023); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type HiStyle, complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const st: HiStyle = { wall: 'white', trim: 'offwhite', balc: 'offwhite', recess: 'darkGlass', stilt: 3.3, floor: 2.95, bay: 5.2, every: 3, accents: ['terracotta'], accentW: 1.2, accentStep: 22, crown: 'terracotta', liftEvery: 24, simplify: 1.6 };
  return complex(kit, lm, {
    seed: 2303,
    tower: { ...st, share: 0.14, frame: null },
    block: { ...st },
    towerMin: 30, blockMin: 9, minFloors: 7, maxFloors: 7, minArea: 200, maxBlock: 25,
    extraSite: [[79.983666, 12.725397], [79.984787, 12.725297], [79.985011, 12.72731], [79.983937, 12.727456]],
    extra: [
      { id: 'south-west string', floors: 7, ring: [[79.983902, 12.725953], [79.984358, 12.725351], [79.984509, 12.72546], [79.984053, 12.726061]] },
      { id: 'south-middle string', floors: 7, ring: [[79.984169, 12.72619], [79.984625, 12.725562], [79.984778, 12.725668], [79.984322, 12.726295]] },
      { id: 'east tower', floors: 7, ring: [[79.984661, 12.72636], [79.984849, 12.72636], [79.984849, 12.726177], [79.984661, 12.726177]] },
    ],
    name: 'MAHINDRA NOVA', letters: 'gold@0.8', wall: 'offwhite', trees: 30, spacing: 10, palms: 0.3,
    note: 'Mahindra Nova: the seven-storey tower clusters, two on their OSM outlines at their Google 2.5D height and three traced on imagery. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
