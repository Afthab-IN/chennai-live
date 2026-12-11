// Godrej Azure, Padur: Godrej Properties' high-rise flats on OMR at Padur by the Kelambakkam Bypass, towers of a
// basement, a stilt and 18 floors with six flats a floor, built in phases.
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w1409185604 "Godrej Azure"
// (suppression "inside"); the towers on their OSM footprints w1185636448 to w1185636452 and the satellite footprints the
// tiles leave to the model, at their Google 2.5D heights; every other footprint by size and height.
// HEIGHTS: B+S+18 floors (Godrej's Chennai project page, housiey.com, proplaunch360.com). The 2.5D (June 2023) reads 48
// to 77 m on the towers and 18 m on the long footprint w1185636452. Drawn with a 3.3 m stilt and 3.0 m storeys: each
// tower at the whole floors its 2.5D height allows, capped at the published 18 (about 61 m to the roof).
// STATE IN NOVEMBER 2026: the towers standing in 2023 are drawn complete. The long 18 m block w1185636452 is drawn at its
// measured height as a mid-rise block; whether later phases have risen since 2023 was not verified.
// ILLUSTRATED: colours (white with grey bands and glass balconies: a guess), facades, crowns, lift rooms, the gates (the
// main one with GODREJ AZURE in plain letters on the OMR side, no logo), the boundary wall, lamps, planting, lit windows,
// aviation lights.
// Sources: godrejproperties.com via search (Godrej Azure, Padur); housiey.com and proplaunch360.com (B+S+18, 6 flats a
// floor); 99acres.com (11 towers in four phases); OSM; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const east = kit.toLocal(lm, lm.x + 1000, lm.z);
  return complex(kit, lm, {
    seed: 2104,
    tower: {
      wall: 'white', trim: 'cladding', balc: 'glass', recess: 'darkGlass', stilt: 3.3, floor: 3.0, bay: 3.6, share: 0.2,
      every: 2, accents: ['darkSteel'], accentW: 1.4, accentStep: 18, crown: 'darkSteel', frame: 'white', frameH: 2.6, bandEvery: 6, liftEvery: 24,
    },
    block: { wall: 'white', trim: 'cladding', balc: 'glass', stilt: 3.3, floor: 3.0, every: 3, crown: 'darkSteel' },
    towerMin: 30, blockMin: 9, minFloors: 10, maxFloors: 18,
    name: 'GODREJ AZURE', main: [east[0], east[1]], letters: 'white@0.8', wall: 'offwhite', trees: 50, spacing: 11,
    note: 'Godrej Azure: the B+S+18 towers on their OSM and satellite footprints at their Google 2.5D heights (capped at 18 floors) and the long low block at its measured height. Colours (a guess), facades, crowns, gates and planting are illustrated.',
  });
}
