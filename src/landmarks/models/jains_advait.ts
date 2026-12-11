// Jains Advait, Thiruneermalai: Jain Housing and Constructions' small complex of three five-storey blocks (80 flats) on
// the road along the north-east side of Jains Alpine Meadows.
//
// MAPPED (read from the record at build time): the site, the hull of the three blocks (suppression "inside"); the blocks
// on their OSM footprints at their Google 2.5D heights: r5296145 (12.6 m), w354561587 (14.2 m), w354561590 (13.5 m);
// any other footprint inside the hull by size and height.
// HEIGHTS: listings give 3 towers of 5 floors (99acres.com, nobroker.in); the 2.5D reads 12.6 to 14.2 m. Drawn at those
// heights with a 2.9 m ground storey of parking and about 2.8 m storeys.
// STATE IN NOVEMBER 2026: built and lived in (listings disagree on its status; the 2026 imagery shows the three blocks
// finished).
// ILLUSTRATED: wall colours (cream with terracotta balcony stacks, a guess in the style of Alpine Meadows next door),
// facades, roof lift rooms and tanks, the gate with ADVAIT in plain letters where the mapped road meets the site, the
// boundary wall, planting and lamps, lit windows.
// Sources: jainhousing.com (Jains Advait, Pallavaram); 99acres.com, nobroker.in (3 towers, 5 floors, 80 units); Google
// Maps place "Jains Advait"; Esri World Imagery and Google imagery 2026; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, inset } from './_campus';
import { siteRings } from './_itparks';
import { type AptStyle, aptBlock, boundary, grounds, rest, siteGates } from './_amarprakash';

const STYLE: AptStyle = {
  wall: 'cream', trim: 'offwhite', balc: 'terracotta', recess: 'sand', stilt: 2.9, floor: 2.8, bay: 3.6, share: 0.28,
  every: 3, crown: 'terracotta', parapet: 1.0,
};
const BLOCKS = ['r5296145', 'w354561587', 'w354561590'];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2017);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];
  for (const id of BLOCKS) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 3) { notes.push(`${id} is not in the record.`); continue; }
    done.add(id);
    aptBlock(C, f.ring, f.bh ?? 14, STYLE, { cars: 0.2 });
    keep.push(inset(f.ring, -2.5));
  }
  const n = rest(C, sites, done, keep);
  const gates = siteGates(C, sites, { name: 'ADVAIT', main: [0, 300], mat: 'cream', trim: 'terracotta', letters: 'gold@0.8', w: 7, h: 5.2 });
  boundary(C, sites, gates, { mat: 'cream' });
  grounds(C, sites, keep, { n: 14, spacing: 8, palms: 0.4 });
  C.build(group);
  notes.unshift(`Jains Advait: the three five-storey blocks on their OSM footprints at the Google 2.5D heights, ${n} small buildings, the gate and the boundary wall. Wall colours (a guess), facades and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}
