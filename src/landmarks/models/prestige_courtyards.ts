// Prestige Courtyards, Perumbakkam (listed as Sholinganallur): Prestige Group's low-rise community of 11 blocks of a
// basement, a ground floor and three floors (548 flats on about 11.3 acres) round landscaped courtyards.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1373996228 "Prestige Courtyards"
// (suppression "inside"); the blocks on their satellite footprints at the record's Google 2.5D heights (about 14 to 20
// m), every other footprint by size and height. OSM maps none of the buildings.
// HEIGHTS: B+G+3 (homznspace.com, connectionpoint.in, fullbasketproperty.com). Drawn as a 3.4 m ground storey and 3.1 m
// storeys to the parapet at about 14.5 m, with the lift rooms and tanks above it (the 2.5D's higher readings).
// STATE IN NOVEMBER 2026: complete and sold out.
// ILLUSTRATED: colours (cream with terracotta balcony stacks: a guess), facades, lift rooms, the gates where the mapped
// roads cross the outline (the main one with PRESTIGE COURTYARDS in plain letters, no logo), the boundary wall, lamps,
// planting, lit windows.
// Sources: homznspace.com, connectionpoint.in, squareyards.com, fullbasketproperty.com (11 towers, B+G+3, 548 units,
// 11.3 acres); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2111,
    tower: { wall: 'cream', trim: 'offwhite', balc: 'terracotta', stilt: 3.4, floor: 3.1, every: 3, crown: 'terracotta', frame: null },
    block: { wall: 'cream', trim: 'offwhite', balc: 'terracotta', recess: 'sand', stilt: 3.4, floor: 3.1, bay: 3.6, every: 3, crown: 'terracotta', share: 0.3 },
    towerMin: 99, blockMin: 9, maxBlock: 14.5,
    name: 'PRESTIGE COURTYARDS', letters: 'gold@0.8', wall: 'cream', trees: 60, spacing: 14, palms: 0.25,
    note: 'Prestige Courtyards: the B+G+3 blocks on their satellite footprints (OSM maps none) to the published four storeys. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
