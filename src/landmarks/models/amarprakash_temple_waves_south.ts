// Amarprakash Temple Waves, the south block (Kundrathur): a stepped block of linked stilt-parking towers across the
// colony road south of the main south cluster, of the same white, stilt + 7 design. Its phase is not named anywhere;
// it is most likely a block of phase III or IV (TN RERA lists phases 1 to 3 as TN/01/Building/0118 to 0120/2018 and
// listings give 2,356 homes against the 998 of phases 1 and 2). Complete in the 2023 2.5D raster and the 2026 Google
// imagery; drawn as built and lived in (November 2026).
//
// MAPPED (read from the record at build time): the site outline (ring_ll traced on Esri imagery round the block,
// suppression "inside", kept clear of the main Temple Waves record to the north); every footprint the tiles leave to
// the model (the stair strips obbb61d75 and ofb5c6ce3 are covered by the block).
// TRACED (lon/lat, placed with _lonlat.ts): the block outline from Esri World Imagery, shifted onto the satellite
// footprint o0b0eeda0 (936 m2, which covers its west part) to undo the imagery's few-metre offset.
// HEIGHT: the Google 2.5D raster reads 30.3 m on o0b0eeda0 (the main clusters read 21 to 31 m); drawn at that height
// with the main model's 3.2 m stilt and 2.9 m storeys, as in amarprakash_temple_waves.ts.
// STYLE: as the main clusters (developer's renders): white walls with stripes of red, orange and blue window frames.
// ILLUSTRATED: facades, colour stripes, balcony stacks, lift rooms and tanks, the gate (on the north side facing the
// colony road, placed by guess), the boundary wall, planting, lit windows.
// Sources: amarprakash.in/projects/templewaves (998 homes of phases 1 and 2 handed over 11 October 2016);
// realestateindia.com (phases 1 to 3 with RERA numbers, 2,356 units, 18.5 acres); nobroker.in (a phase 3 listing);
// Esri World Imagery; Google imagery 2026; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, centreOf, gatehouse, inset } from './_campus';
import { siteRings } from './_itparks';
import { inside } from './_airport';
import { type AptStyle, aptBlock, boundary, grounds, rest } from './_amarprakash';
import { type LL, LonLat } from './_lonlat';

/** the record's ring_ll outline (keep in step with the record request) */
export const SITE: LL[] = [[80.10816, 12.9741], [80.10868, 12.9741], [80.10868, 12.97352], [80.10816, 12.97352]];

const STYLE: AptStyle = {
  wall: 'white', trim: 'offwhite', balc: 'offwhite', recess: 'sand', stilt: 3.2, floor: 2.9, bay: 4.2, share: 0.18, simplify: 1.5,
  every: 3, accents: ['templeRed', 'paintOrange', 'paintBlue'], accentW: 1.3, accentStep: 17, crown: 'stone', parapet: 1.1,
};
const BLOCK: LL[] = [
  [80.10827, 12.974061], [80.108525, 12.974075], [80.10856, 12.973957], [80.108552, 12.973604], [80.108511, 12.973591],
  [80.108243, 12.97363], [80.10823, 12.9738], [80.108377, 12.973826], [80.108391, 12.973931], [80.108275, 12.973957],
];
const GATE: [LL, LL] = [[80.10836, 12.9741], [80.10844, 12.9741]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2018);
  const ll = new LonLat(kit, lm, SITE);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];

  const f0 = kit.feature(lm, 'o0b0eeda0-8f82-40');
  const h = f0?.bh && f0.bh > 20 ? f0.bh : 30.3;
  const ring = ll.ring(BLOCK);
  aptBlock(C, ring, h, STYLE);
  keep.push(inset(ring, -3));
  for (const f of kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)) {
    if (f.ring && inside(centreOf(f.ring), inset(ring, -5))) done.add(f.id);
  }
  const n = rest(C, sites, done, keep);

  const a = ll.pt(GATE[0]), b = ll.pt(GATE[1]);
  gatehouse(C, a, b, { kind: 'portal', h: 5.0, mat: 'white', pylon: 1.1, beamH: 1.0, booth: 'right', barriers: 1 });
  boundary(C, sites, [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]], { mat: 'offwhite', gap: 5 });
  grounds(C, sites, keep, { n: 18, spacing: 10, palms: 0.35 });

  C.build(group);
  notes.unshift(`Temple Waves south block: the stepped stilt + 7 block across the road from the south cluster, traced on imagery and drawn at its 2.5D height (${h.toFixed(1)} m), ${n} small buildings, a gate and the wall. Its phase (probably III or IV) is inferred from its design and the RERA phase list; facades, stripes, gate and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}
