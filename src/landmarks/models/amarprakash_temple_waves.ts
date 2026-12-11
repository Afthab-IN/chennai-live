// Amarprakash Temple Waves, Kundrathur (listed under Chromepet too): Amarprakash's township of linked stilt-parking
// blocks in two clusters either side of an open green, the north cluster (Towers A to G, Google Maps) round a paved
// court and the larger south cluster (I and M blocks) a meander of linked blocks round two courts, with a play park and
// pool on its west side. 998 homes of phases 1 and 2 handed over on 11 October 2016; ready to occupy.
//
// MAPPED (read from the record at build time): the two site outlines (ring_ll traced from Esri and Google imagery,
// suppression "inside"); every footprint the tiles leave to the model. OSM maps no building here, and the satellite
// footprints are pieces of the blocks (t403333, t403287, t403221, o333cf4a3, o63af0b0e and others, 17 to 31 m).
// TRACED FROM THE GOOGLE 2.5D RASTER (Open Buildings 2.5D Temporal, June 2023, 0.5 m): the full outline of each of the 15
// block masses (pixels over 12 m, opened and simplified to 1.5 m), each at its 80th percentile height, 17 to 31 m. They
// match the 2026 imagery block for block. Kept in the model frame, anchored on t403333_1434732.
// HEIGHTS: listings give stilt + 7 floors and 14 towers on 18.5 acres (chennaiproperties.com, squareyards.com); the
// 2.5D reads 21 to 31 m on the linked blocks and 17 m on the three low west blocks. Drawn at the 2.5D heights with a
// 3.2 m stilt and about 2.9 m storeys.
// STYLE (developer's block and entrance renders, amarprakash.in/projects/templewaves): white walls with vertical stripes of
// coloured window frames (red, orange, blue) up the faces, an arched entrance on the approach road.
// STATE IN NOVEMBER 2026: complete and lived in.
// ILLUSTRATED: facades, balcony stacks and the colour stripes (from the renders, not checked on site), roof lift rooms and
// tanks, the pool (placed on the blue rectangle in the imagery west of the south cluster), the gates (where the mapped
// roads cross the outlines; the main one with TEMPLE WAVES in plain letters), the boundary walls, lamps, planting, lit
// windows.
// Sources: amarprakash.in (Temple Waves: 998 homes handed over 11 Oct 2016, 66 amenities, two clubhouses, 70% open
// space; renders); chennaiproperties.com, squareyards.com, commonfloor.com (18.5 acres, 14 towers, stilt + 7); Google Maps
// places (Towers A, B, C, E, F, G, I and M blocks); Esri World Imagery and Google imagery 2026; Google Open Buildings 2.5D.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, centreOf, inset } from './_campus';
import { siteRings } from './_itparks';
import { type AptStyle, anchored, aptBlock, boundary, grounds, pool, rest, roadLamps, siteGates } from './_amarprakash';

const STYLE: AptStyle = {
  wall: 'white', trim: 'offwhite', balc: 'offwhite', recess: 'sand', stilt: 3.2, floor: 2.9, bay: 4.2, share: 0.18, simplify: 2.2,
  every: 3, accents: ['templeRed', 'paintOrange', 'paintBlue'], accentW: 1.3, accentStep: 17, crown: 'stone', parapet: 1.1,
};
const ANCHOR = 't403333_1434732', AT0: V2 = [71.5, 76.9];
/** the block masses from the 2.5D raster: 80th percentile height and outline (model frame at trace time) */
const BLOCKS: { h: number; ring: V2[] }[] = [
  { h: 17.0, ring: [[200.6, -100.0], [199.7, -105.3], [196.9, -106.6], [173.2, -101.2], [170.4, -99.7], [167.5, -89.5], [172.4, -85.7], [191.6, -90.9], [197.1, -93.4]] },
  { h: 23.0, ring: [[102.5, 93.3], [102.0, 87.1], [106.5, 83.1], [101.2, 55.6], [96.6, 49.7], [88.4, 51.0], [85.1, 56.1], [93.3, 92.0], [97.7, 96.7]] },
  { h: 26.0, ring: [[118.1, 35.7], [119.5, 27.6], [116.8, 26.4], [92.0, 32.9], [89.6, 37.3], [83.2, 39.4], [83.3, 47.7], [89.7, 49.4], [110.9, 43.5], [113.1, 37.3]] },
  { h: 21.0, ring: [[180.0, -57.2], [177.1, -61.7], [120.5, -47.4], [132.4, 14.7], [140.0, 14.8], [140.4, 4.0], [145.8, 0.4], [139.4, -30.9], [135.5, -38.1], [142.2, -37.3], [167.0, -43.8], [171.0, -49.1], [176.9, -51.4]] },
  { h: 27.5, ring: [[124.8, 15.7], [120.4, 2.3], [119.3, -10.2], [113.5, -24.3], [114.4, -29.9], [109.7, -47.8], [96.4, -44.9], [95.2, -42.2], [104.5, -2.6], [106.5, 2.7], [111.1, 4.7], [106.1, 8.5], [78.3, 13.2], [80.2, 27.7]] },
  { h: 21.5, ring: [[186.5, -75.6], [184.0, -86.0], [180.4, -86.5], [162.4, -80.3], [132.6, -74.9], [130.0, -73.8], [128.7, -68.4], [121.2, -93.6], [110.3, -92.4], [107.8, -89.1], [114.4, -62.1], [118.2, -57.2], [175.2, -69.7]] },
  { h: 17.0, ring: [[88.2, -20.2], [82.4, -44.1], [61.5, -40.2], [61.8, -33.5], [67.7, -33.1], [63.7, -27.7], [66.3, -14.0], [83.5, -15.7]] },
  { h: 27.0, ring: [[87.9, 1.6], [85.4, -8.8], [82.2, -10.2], [69.5, -7.6], [61.7, -2.3], [59.4, -3.3], [49.9, -44.8], [100.6, -55.7], [106.9, -55.1], [107.5, -61.4], [100.9, -78.5], [89.8, -75.7], [89.4, -66.1], [76.4, -66.4], [45.8, -59.1], [41.2, -57.3], [34.7, -47.6], [50.5, 6.9], [56.9, 9.8], [85.3, 4.8]] },
  { h: 28.5, ring: [[92.9, 117.5], [77.4, 53.8], [68.8, 52.2], [47.3, 57.4], [42.1, 55.7], [48.1, 49.6], [45.4, 32.0], [35.4, -5.8], [32.6, -25.6], [31.9, -27.6], [26.7, -28.2], [25.1, -19.6], [18.9, -18.0], [17.9, -14.6], [26.6, 17.7], [33.7, 30.1], [29.1, 31.9], [28.4, 37.1], [36.6, 71.8], [40.9, 73.2], [49.9, 69.0], [56.2, 70.7], [67.3, 67.9], [78.0, 120.2], [83.7, 122.2]] },
  { h: 23.0, ring: [[-32.3, 22.3], [-37.3, 15.1], [-29.4, -1.6], [-27.7, -10.2], [-30.6, -13.6], [-35.4, -11.4], [-53.9, 19.2], [-47.6, 24.8], [-37.5, 29.2]] },
  { h: 30.5, ring: [[-4.8, -17.5], [-5.0, -20.9], [-35.4, -39.8], [-39.2, -39.9], [-68.2, 4.7], [-69.7, 10.6], [-59.9, 15.5], [-37.7, -22.3], [-28.9, -20.0], [-10.0, -9.5]] },
  { h: 27.5, ring: [[-48.5, 33.1], [-81.5, 12.5], [-49.5, -40.1], [-57.5, -46.8], [-85.6, -3.0], [-94.8, 16.5], [-63.1, 37.6], [-108.2, 110.0], [-108.6, 115.9], [-100.9, 119.3], [-98.0, 117.8], [-69.3, 72.6]] },
  { h: 31.0, ring: [[-106.1, 50.8], [-116.6, 42.4], [-124.7, 41.0], [-145.4, 25.8], [-155.0, 40.1], [-156.4, 47.2], [-154.3, 54.7], [-132.4, 67.1], [-128.6, 63.3], [-127.0, 54.7], [-144.1, 47.7], [-146.7, 44.9], [-145.9, 42.0], [-112.7, 58.3]] },
  { h: 29.5, ring: [[-86.9, 60.4], [-95.8, 55.9], [-113.8, 87.9], [-167.5, 53.7], [-172.6, 51.5], [-176.5, 54.1], [-155.7, 19.6], [-164.1, 13.7], [-192.4, 59.1], [-186.1, 64.7], [-180.6, 61.1], [-122.4, 95.0], [-124.5, 103.4], [-116.4, 107.5]] },
  { h: 26.5, ring: [[-90.0, -10.4], [-93.3, -14.0], [-93.0, -18.3], [-115.6, -30.4], [-111.7, -39.1], [-156.4, -66.6], [-161.0, -62.5], [-192.4, -12.5], [-164.0, 6.1], [-149.5, -15.4], [-148.0, -21.3], [-157.2, -25.3], [-167.7, -10.3], [-173.3, -15.0], [-176.8, -13.2], [-179.3, -14.9], [-172.4, -20.6], [-155.4, -49.2], [-152.3, -50.0], [-127.4, -34.6], [-154.4, 10.3], [-119.9, 33.8], [-114.8, 27.3], [-114.0, 21.6], [-138.5, 5.3], [-122.5, -20.9], [-104.6, -10.8], [-115.3, 8.5], [-107.0, 14.4]] },
];
const POOL: V2[] = [[-1.3, -82.1], [-21.3, -44.5], [-29.8, -49.6], [-10.8, -86.4]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2016);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];

  const rings = BLOCKS.map((b) => anchored(kit, lm, ANCHOR, AT0, b.ring));
  BLOCKS.forEach((b, i) => { aptBlock(C, rings[i], b.h, STYLE); keep.push(inset(rings[i], -4)); });
  // the satellite pieces of the blocks are covered by the traced masses
  for (const f of kit.features(lm, (x) => x.k === 'footprint' && !!x.r)) {
    if (f.ring && rings.some((r) => inside(centreOf(f.ring!), inset(r, -3)))) done.add(f.id);
  }
  const pr = anchored(kit, lm, ANCHOR, AT0, POOL);
  pool(C, pr, M.g(pr[0][0], pr[0][1]) + 0.35, { deck: 'sand', loungers: 6 });
  keep.push(inset(pr, -3));

  const n = rest(C, sites, done, keep);
  const south = centreOf(rings[13]);
  const gates = siteGates(C, sites, { name: 'TEMPLE WAVES', main: south, mat: 'white', trim: 'templeRed', letters: 'templeRed@0.6' });
  boundary(C, sites, gates, { mat: 'offwhite' });
  roadLamps(C, sites, keep);
  grounds(C, sites, keep, { n: 70, spacing: 12, palms: 0.35 });

  C.build(group);
  notes.unshift(`Temple Waves: the 15 linked block masses of both clusters traced from the Google 2.5D raster (OSM maps none) at their measured heights, 17 to 31 m, the pool by the play park, ${n} small buildings, gates and the boundary walls. Facades, colour stripes, gates and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

function inside(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
  }
  return c;
}
