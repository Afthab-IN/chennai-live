// Purva Windermere, Pallikaranai (Puravankara Limited): the original township of 48 towers in 22 blocks, stilt + 7
// storeys, 2,044 homes, complete (TNPCB operating consent; Puravankara's completed-project photo report).
//
// MAPPED (read from the record at build time): the site, OSM's residential outline w715543613 "Purva Windermere"
// (suppression "inside"), and the small footprints in it. Lakevista, Phase IV (4A, 4B, 4C: stilt + 10 to 12, under
// construction in October 2026, Puravankara's October 2026 report; the tall white blocks on the west side and the long
// one south of the clubhouse, none of them in the 2023 height data), is not drawn; neither are the proposed P5 and EWS
// blocks of the September 2026 amendment.
//
// TRACED (5 Dec 2026): the map data has footprints for only part of the township, most of them fragments of a block.
// Every original block was traced instead (BLOCKS below): each outline is the minimum rectangle of the Google Open
// Buildings 2.5D raster (June 2023, 2 m overview) over 15 m (10 m for the two low-reading south-west rows), checked on
// Esri World Imagery, with depths over 30 m (a smear of the raster into the shadow) trimmed to 30 m about the middle.
// The footprints centred inside a traced block are left out. The 16 m satellite footprint ocea228aa by the pool (solar
// panels on its roof in the imagery) is drawn as the clubhouse. 23 rectangles: the two short blocks R2a and R2b, W2 and W3
// may each be one block of the brochure's 22. Each block is split along its length into towers of about 36 m (49 in all
// against the published 48; the imagery shows the light wells but not where one tower ends), with a V notch between
// neighbours. The raster reads 17 to 28 m (80th percentile, listed per block); all are drawn at the published stilt + 7.
// HEIGHTS: stilt + 7 (3.4 m stilt, 3.1 m storeys, about 25 m to the roof slab, 26.3 m to the parapet).
// ILLUSTRATED: white and beige walls with warm accents from the photo report, balcony rhythm, crown trim, sign
// wording, planting. A first draft from ChatGPT, checked and edited here.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type ExtraBlock, complex } from './_builders';
import type { LL } from './_lonlat';

/** the record's outline (OSM w715543613) in lon/lat: ties the traced blocks to the model frame */
const SITE: LL[] = [
  [80.191391, 12.934174], [80.191431, 12.933411], [80.192567, 12.93339], [80.192583, 12.933289], [80.192583, 12.930773],
  [80.192338, 12.93076], [80.192307, 12.929936], [80.19161, 12.929934], [80.191575, 12.929068], [80.192466, 12.929074],
  [80.192468, 12.929503], [80.192709, 12.929496], [80.192715, 12.92906], [80.193723, 12.929088], [80.194623, 12.929081],
  [80.19522, 12.928977], [80.195238, 12.929178], [80.19467, 12.929367], [80.194677, 12.929906], [80.193829, 12.929908],
  [80.193867, 12.930752], [80.194046, 12.930764], [80.194042, 12.930863], [80.194317, 12.930883], [80.194316, 12.930775],
  [80.194723, 12.930746], [80.194714, 12.930137], [80.195469, 12.93009], [80.195776, 12.930894], [80.196465, 12.930872],
  [80.196772, 12.930733], [80.196742, 12.930224], [80.196839, 12.930251], [80.196898, 12.930939], [80.197135, 12.930924],
  [80.197832, 12.930941], [80.19783, 12.931246], [80.198055, 12.931273], [80.19803, 12.931554], [80.198081, 12.931572],
  [80.198052, 12.932091], [80.196884, 12.932104], [80.196836, 12.931912], [80.196711, 12.931901], [80.196676, 12.931581],
  [80.196598, 12.931587], [80.196612, 12.931531], [80.195665, 12.931569], [80.195696, 12.932445], [80.194523, 12.932474],
  [80.194537, 12.933225], [80.194647, 12.933228], [80.194678, 12.934126], [80.193847, 12.934303], [80.192568, 12.934767],
  [80.192459, 12.93408],
];

/** traced blocks: id, west, south, east, north (lon/lat), towers along the length, 2.5D height read (m, 80th pct) */
type Blk = [string, number, number, number, number, number, number];
const BLOCKS: Blk[] = [
  // north group by the lake: two east-west rows and two north-south blocks
  ['N1', 80.193036, 12.933756, 80.193737, 12.933993, 2, 21.5],
  ['N2', 80.193037, 12.933448, 80.193738, 12.933685, 2, 26.4],
  ['N3', 80.19381, 12.933432, 80.194051, 12.93412, 2, 27.1],
  ['N4', 80.194142, 12.933415, 80.194383, 12.934103, 2, 24.8],
  // middle column, four rows
  ['M1', 80.193702, 12.932962, 80.194348, 12.933181, 2, 21.6],
  ['M2', 80.193574, 12.9326, 80.194386, 12.932837, 2, 19.7],
  ['M3', 80.193557, 12.93222, 80.19435, 12.932476, 2, 20.9],
  ['M4', 80.193551, 12.931818, 80.194359, 12.932106, 2, 21.8],
  // east column by the lake, three rows (the middle one two blocks)
  ['R1', 80.194441, 12.932116, 80.1955, 12.932403, 3, 22.5],
  ['R2a', 80.194443, 12.931807, 80.194923, 12.932043, 1, 23.0],
  ['R2b', 80.194941, 12.93179, 80.195476, 12.932027, 2, 20.0],
  ['R3', 80.194426, 12.931391, 80.195533, 12.931684, 3, 22.6],
  // south pair
  ['S1', 80.194797, 12.930723, 80.195517, 12.931033, 2, 26.0],
  ['S2', 80.194798, 12.930325, 80.195463, 12.930616, 2, 22.7],
  // east arm
  ['E1', 80.195607, 12.931123, 80.196474, 12.931397, 3, 26.6],
  ['E2', 80.196725, 12.931056, 80.197661, 12.931425, 3, 22.9],
  ['NE', 80.196944, 12.931671, 80.197893, 12.932046, 3, 28.0],
  // south-west: two east-west rows and a short block
  ['W1', 80.192755, 12.929378, 80.19364, 12.929562, 3, 17.2],
  ['W2', 80.19277, 12.929152, 80.193626, 12.92933, 3, 19.3],
  ['W3', 80.1937, 12.929138, 80.194004, 12.929334, 1, 18.3],
  // south-west corner: three north-south blocks
  ['C1', 80.191667, 12.929176, 80.191853, 12.929755, 2, 23.6],
  ['C2', 80.191907, 12.929177, 80.192074, 12.929449, 1, 27.0],
  ['C3', 80.192147, 12.929178, 80.192314, 12.929449, 1, 26.9],
];

const FLOORS = 7, MAX_DEPTH = 30, NOTCH_D = 5, NOTCH_W = 3.5;

/**
 * A traced block as one outline in lon/lat: the rectangle (depth trimmed to MAX_DEPTH about its middle) with a V notch
 * on the north face (the east face of a north-south block) where one tower meets the next. One outline per block keeps
 * the shared walls between towers out of the triangle count; the straight south (west) face carries the lift rooms.
 */
function block(b: Blk): ExtraBlock {
  const [id, w, s, e, n, count] = b;
  const lat = ((s + n) / 2) * (Math.PI / 180);
  const kx = 111412.84 * Math.cos(lat), kz = 110574;
  const W = (e - w) * kx, D = (n - s) * kz, ew = W >= D;
  // local metres: u along the length, v across it (north, or east), from the block's middle
  const len = ew ? W : D, h = Math.min(ew ? D : W, MAX_DEPTH) / 2;
  const cx = (w + e) / 2, cy = (s + n) / 2;
  const ll = (u: number, v: number): LL => {
    const x = ew ? u : v, y = ew ? v : u;
    return [+(cx + x / kx).toFixed(6), +(cy + y / kz).toFixed(6)];
  };
  const pts: [number, number][] = [[-len / 2, -h], [len / 2, -h], [len / 2, h]];
  for (let k = count - 1; k >= 1; k--) {
    const u = -len / 2 + (k * len) / count;
    pts.push([u + NOTCH_W, h], [u, h - NOTCH_D], [u - NOTCH_W, h]);
  }
  pts.push([-len / 2, h]);
  return { id: `${id} (${count} tower${count > 1 ? 's' : ''})`, floors: FLOORS, ring: pts.map(([u, v]) => ll(u, v)) };
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2133,
    tower: {
      wall: 'offwhite', trim: 'white', balc: 'sand', recess: 'darkGlass',
      stilt: 3.4, floor: 3.1, every: 3, crown: 'offwhite', frame: null,
    },
    // the cheap repeated facade of the builder batch: wide window bays, a balcony stack every fourth bay
    block: {
      wall: 'offwhite', trim: 'white', balc: 'sand', recess: 'darkGlass',
      stilt: 3.4, floor: 3.1, bay: 8.0, every: 5, crown: 'offwhite', share: 0.3, liftEvery: 40, simplify: 2.0,
    },
    towerMin: 99, blockMin: 14, maxBlock: 27, club: ['ocea228aa-aca3-45'],
    extra: BLOCKS.map(block), extraSite: SITE,
    name: 'PURVA WINDERMERE', letters: 'sign', wall: 'sand', trees: 30, spacing: 14, palms: 0.25, lampStep: 50, wallRun: 40,
    note: 'Purva Windermere: the original township, 23 blocks traced on the 2.5D raster and imagery and split into 49 towers of stilt plus seven (published: 48 towers in 22 blocks); the footprints inside them are left out. Lakevista, under construction in 2026, is not drawn. Colours, facades, tower splits and sign are illustrated.',
  });
}
