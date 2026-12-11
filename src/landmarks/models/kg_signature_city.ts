// KG Signature City, Mogappair: KG Builders' (KG Foundations) gated complex on the 200 Feet Road at Mogappair, Phase I
// of four towers A to D (A and B stilt + 13, C and D stilt + 16) and Phase II of two towers of stilt + 14, with the KG
// Club House. Complete and lived in by November 2026.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1395443521 "KG Signature City";
// blocks A to D on their OSM footprints (w354738620 A, w354738160 B, w354738384 C, r5477218 D, levels 13, 13, 16, 16)
// and Phase II on the satellite footprints t408898_1445197 and t408846_1445192 (55 and 45 m); the clubhouse w354738732
// "KG Club House"; every other footprint by size and height.
//
// HEIGHTS: the floors are OSM's building:levels and the listings' S+13, S+16 (regrob.com) and S+14 (roofandfloor.com,
// chennaiproperties.in). The 2.5D (41 to 57 m) agrees within a few metres. Drawn with a 3.3 m stilt and 3.0 m storeys.
//
// ILLUSTRATED: colours (cream with maroon balcony stacks: a guess, no photograph checked), facades, crowns, lift
// rooms, the gates where the mapped roads cross the outline (the main one with KG SIGNATURE CITY in plain letters, no
// logo), the boundary wall, lamps, planting, lit windows, aviation lights over 45 m. Repeated towers use the cheap
// facade of this batch: wide 5.6 m window bays, a balcony stack every fourth bay, one accent colour, no cars in the
// stilts.
//
// Sources: regrob.com, housivity.com, roofandfloor.com (Phase I and II), chennaiproperties.in; OSM; Google Open
// Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const floors: Record<string, number> = { w354738620: 13, w354738160: 13, w354738384: 16, r5477218: 16 };
  return complex(kit, lm, {
    seed: 2205,
    tower: {
      wall: 'cream', trim: 'offwhite', balc: 'paintMaroon', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 5.6, share: 0.15,
      every: 4, accents: ['paintMaroon'], accentW: 1.6, accentStep: 30, crown: 'paintMaroon', frame: null, liftEvery: 26, simplify: 2.5,
    },
    block: { wall: 'cream', trim: 'offwhite', balc: 'paintMaroon', stilt: 3.3, floor: 3.0, bay: 5.6, every: 4, crown: 'paintMaroon' },
    towerMin: 30, blockMin: 9, club: ['w354738732'],
    floors: (_h, id) => floors[id] ?? 14,
    name: 'KG SIGNATURE CITY', letters: 'gold@0.8', wall: 'cream', trees: 40, spacing: 12, palms: 0.3,
    note: 'KG Signature City (KG Builders): blocks A to D on their OSM footprints at OSM\'s 13 and 16 levels and the two Phase II towers on their satellite footprints at 14 floors, with the mapped clubhouse. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
