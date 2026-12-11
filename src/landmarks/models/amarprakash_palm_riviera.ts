// Amarprakash Venezian Palm Riviera, Thirumudivakkam: Amarprakash's riverside complex on the south bank of the Adyar,
// rows of T-shaped stilt-parking blocks laced by serpentine walks between landscaped islands, a pool court in the
// middle, and the triangular block on the river side. Phase II (the south-east blocks) stands in the same compound.
//
// MAPPED (read from the record at build time): the site outline (ring_ll traced from Esri and Google imagery, suppression
// "inside"); the blocks on their OSM footprints at their Google 2.5D heights (21 to 32 m): w596878247, 249, 250, 251
// (tagged building:levels 8), 252, 253, 254, 255, 257, 258, 259, 260, 261, 262; every other footprint the tiles leave
// to the model (the clubhouse pavilions, booths, sheds) by size and height.
// NOT IN ANY DATASET, TRACED FROM THE GOOGLE 2.5D RASTER (Open Buildings 2.5D Temporal, June 2023): the small 18 m
// block in the south-east corner (no footprint in OSM, Google, Microsoft or Overture), anchored on w596878258.
// TRACED FROM IMAGERY (Esri World Imagery, kept in the model frame, anchored on w596878252): the two serpentine walks
// (brown pavers between planted islands; the developer calls the scheme "Venezian", with island apartments reached by
// bridges, but the 2026 imagery shows paving, not water, so they are drawn paved) and the pool beside the 32 m block.
// HEIGHTS: OSM tags four blocks with 8 levels; listings say 7 to 8 floors over the stilt (squareyards.com, 99acres.com).
// Drawn at the 2.5D heights with a 3.2 m stilt and about 2.9 m storeys.
// STYLE (developer's riverview render, amarprakash.in/projects/palmriviera): cream walls with sand-coloured bands and
// white balcony frames; the 2026 imagery shows solar arrays on many roofs.
// STATE IN NOVEMBER 2026: complete and lived in (ready to move in since about 2015); the developer still lists it.
// ILLUSTRATED: facades, balcony stacks, roof lift rooms, tanks and solar arrays, the walks' kerbs and hedges, the pool
// deck, the gates (where the mapped roads cross the outline; the main one, with PALM RIVIERA in plain letters, on the
// south road), the boundary wall, planting and lamps, lit windows.
// Sources: amarprakash.in (Venezian Palm Riviera: 1,200 ft of river frontage, island apartments, 2, 3 and 4 BHK);
// squareyards.com, 99acres.com, nobroker.in (9 towers, 16 acres); Google Maps places (Towers B, E, I, M, N; Phase II);
// Esri World Imagery and Google imagery 2026; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, inset } from './_campus';
import { solar } from './_modern';
import { siteRings } from './_itparks';
import { type AptStyle, anchored, aptBlock, boundary, grounds, pool, rest, roadLamps, siteGates } from './_amarprakash';

const STYLE: AptStyle = {
  wall: 'offwhite', trim: 'white', balc: 'white', recess: 'sand', stilt: 3.2, floor: 2.9, bay: 3.8, share: 0.22,
  every: 3, accents: ['sand'], accentW: 1.6, accentStep: 18, crown: 'sand', parapet: 1.1,
};
const BLOCKS = ['w596878247', 'w596878249', 'w596878250', 'w596878251', 'w596878252', 'w596878253', 'w596878254', 'w596878255',
  'w596878257', 'w596878258', 'w596878259', 'w596878260', 'w596878261', 'w596878262'];
/** blocks with solar arrays on the roof in the 2026 imagery */
const SOLAR = new Set(['w596878247', 'w596878249', 'w596878250', 'w596878251', 'w596878252', 'w596878253', 'w596878255', 'w596878260']);
const R16 = { anchor: 'w596878258', at0: [96.3, -79.5] as V2, h: 18.0,
  ring: [[58.4, -101.5], [77.5, -100.1], [79.9, -109.6], [75.9, -111.6], [62.4, -112.5], [59.4, -109.5]] as V2[] };
const WALK_ANCHOR = 'w596878252', WALK_AT0: V2 = [-49.7, -4.4];
const WALKS: V2[][] = [
  [[-56.4, 58.2], [-43.4, 53.8], [-38.2, 40.7], [-35.3, 27.6], [-26.0, 20.4], [-17.3, 14.5], [-13.0, -1.5], [-15.9, -18.9], [-24.6, -24.7], [-37.6, -23.3]],
  [[60.7, 87.3], [44.8, 81.5], [41.9, 66.9], [46.3, 53.8], [60.7, 46.6], [70.8, 39.3], [73.7, 26.2], [66.5, 16.0], [54.9, 10.2], [47.7, -1.5], [49.1, -14.5], [57.8, -23.3], [69.4, -29.1], [75.2, -34.9]],
];
const POOL: V2[] = [[-28.3, 11.6], [-28.3, -20.4], [-19.7, -20.4], [-19.7, 11.6]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2015);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];

  for (const id of BLOCKS) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 3) { notes.push(`${id} is not in the record.`); continue; }
    done.add(id);
    const b = aptBlock(C, f.ring, f.bh ?? 25, STYLE);
    if (SOLAR.has(id)) solar(M, inset(f.ring, 2.5), b.roof + 0.1, { share: 0.35, row: 2.4, tilt: 0.2 });
    keep.push(inset(f.ring, -4));
  }
  const r16 = anchored(kit, lm, R16.anchor, R16.at0, R16.ring);
  aptBlock(C, r16, R16.h, STYLE);
  keep.push(inset(r16, -3));

  // the serpentine walks: brown pavers raised a little between kerbs, hedges along the islands
  const walks = WALKS.map((w) => anchored(kit, lm, WALK_ANCHOR, WALK_AT0, w));
  for (const w of walks) serpentine(C, w, 6.5);
  const pr = anchored(kit, lm, WALK_ANCHOR, WALK_AT0, POOL);
  pool(C, pr, M.g(pr[0][0], pr[0][1]) + 0.35, { deck: 'sand', loungers: 6 });
  keep.push(inset(pr, -3));

  const n = rest(C, sites, done, keep);
  const gates = siteGates(C, sites, { name: 'PALM RIVIERA', main: [0, 400], mat: 'cream', trim: 'sand', letters: 'gold@0.8' });
  boundary(C, sites, gates, { mat: 'cream' });
  const walkZones = walks.map((w) => band(w, 5));
  roadLamps(C, sites, keep);
  grounds(C, sites, [...keep, ...walkZones], { n: 80, spacing: 11, palms: 0.45 });

  C.build(group);
  notes.unshift(`Venezian Palm Riviera: the 14 mapped T-shaped stilt blocks and one traced from the 2.5D raster at their Google 2.5D heights, solar arrays on the roofs, the serpentine walks and the pool court, ${n} small buildings, gates and the boundary wall. Facades, walks, gates and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

/** A paved serpentine walk w wide: a raised paver strip with low kerbs and clipped hedges along both sides. */
function serpentine(C: Campus, line: V2[], w: number) {
  const M = C.M;
  const pts = smooth(line, 4);
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1], ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    M.G.beam('pinkStone', [a[0], ga + 0.06, a[1]], [b[0], gb + 0.06, b[1]], w, 0.24);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: V2 = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    for (const s of [-1, 1]) {
      const o = s * (w / 2 + 0.6);
      M.G.beam('green', [a[0] + n[0] * o, ga + 0.35, a[1] + n[1] * o], [b[0] + n[0] * o, gb + 0.35, b[1] + n[1] * o], 0.9, 0.9);
    }
  }
}

/** A Catmull-Rom smoothing of a polyline, n samples per segment. */
function smooth(p: V2[], n: number): V2[] {
  const out: V2[] = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

/** A polygon round a polyline, d metres each side (to keep trees off the walks). */
function band(line: V2[], d: number): V2[] {
  const L: V2[] = [], R: V2[] = [];
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: V2 = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    L.push([line[i][0] + n[0] * d, line[i][1] + n[1] * d]);
    R.push([line[i][0] - n[0] * d, line[i][1] - n[1] * d]);
  }
  return [...L, ...R.reverse()];
}
