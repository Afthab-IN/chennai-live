// Voora Tech Edge (OSM: Voora IT Park), Plot 4-C/1, abutting the 3rd Main Road under the Chennai Bypass flyover, Ambattur
// Industrial Estate: a high-rise IT/ITES office block by Voora Property Developers (contractor Voora Shreeram
// Constructions, architect Paul K Jacob): an extended basement, a ground and stilt floor with three-level stack parking,
// and seven office floors (B+G+7), 12,614 m2 of FSI area (about 1.5 lakh sq ft saleable) on a 4,047 m2 plot, IGBC Gold;
// 154 covered and 28 open car parks. CMDA planning permission 15 April 2025, building permit 28 April 2025, TN RERA
// TN/29/Building/0228/2025 (registered 28 June 2025, completion date 31 December 2030), "Under Construction" in the RERA
// record updated in November 2026. In November 2026 it is UNDER CONSTRUCTION.
//
// MAPPED (read from the record at build time): the plot as OSM draws it, w1558383945 (8 levels, which is the finished
// B+G+7's ground and seven floors; its 3,997 m2 is the plot, not the building); suppression "self".
// WHAT STANDS: the Esri imagery of 4 March 2026 shows the works over the eastern 108 m of the plot (the western 20 m is
// still trees): in the west of the works a pit of footings and grade beams with reinforcement and formwork, in the east a
// cast slab with column starters. No later photograph was found, so the November 2026 stage is ESTIMATED from that and a
// usual pace of work: the basement roof cast over the works, the stilt and the first floor slab cast, the second floor's
// columns rising under props and formwork, a few bays of blockwork, one tower crane (illustrated: none shows in March),
// the site's hoarding, cabins, a rebar yard and a mixer truck. The finished block's footprint is ILLUSTRATED from the
// permit's numbers: the plot less high-rise setbacks (about 96 by 16.4 m, 1,577 m2 a floor for the FSI over its eight
// levels), with a 6 m stilt for the stack parking and 3.9 m floors.
// Sources: verified.realestate copy of TN RERA TN/29/Building/0228/2025 (plot, configuration, FSI, parking, approvals,
// architect, contractor, completion date, stage); voora.co.in (B+G+7, 1,50,472 sq ft, 17.41 grounds, IGBC Gold);
// Infomerics rating note, 6 June 2025 (the project); Esri World Imagery (Vantor WV03, 4 March 2026); Google Open
// Buildings 2.5D (2023: the plot nearly empty).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, at, compass, inset, ringEdges, seat } from './_campus';
import { alignedNE, cabins, hoarding } from './_itparks';
import { bareFrame, mixerTruck, rebarYard, towerCrane } from './_towersres';

/** the finished block (illustrated): a 6 m stilt and seven floors of 3.9 m */
const ST = 6.0, FL = 3.9;
/** the stage in November 2026 (estimated): the first floor slab cast over the stilt, the next floor's columns rising */
const CAST = 2;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2025);
  const M = C.M;
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const f = kit.feature(lm, 'w1558383945');
  const plot = f?.ring && f.ring.length >= 3 ? f.ring : kit.ringLocal(lm);
  const ne = alignedNE(plot, east, north);
  const q = plot.map((p) => ne.N(p));
  const n0 = Math.min(...q.map((x) => x[0])), n1 = Math.max(...q.map((x) => x[0]));
  const e0 = Math.min(...q.map((x) => x[1])), e1 = Math.max(...q.map((x) => x[1]));
  const nm = (n0 + n1) / 2, em = (e0 + e1) / 2;
  const longE = e1 - e0 >= n1 - n0; // the plot runs east-west
  const st = seat(M, plot), y0 = st.y;

  // ---------------------------------------------------------------- the basement roof over most of the plot
  // the works cover the eastern 108 m of the plot (March 2026 imagery); the western 20 m is trees
  const podium = longE ? ne.box(n0 + 1.5, n1 - 1.5, e0 + 20, e1 - 8) : ne.box(n0 + 20, n1 - 8, e0 + 1.5, e1 - 1.5);
  M.G.prism('concrete', podium, y0 - 1.2, y0 + 0.35, 'concrete');
  // the block's frame on its footprint (the plot less setbacks)
  const bc = em + 6; // the middle of the works
  const block = longE ? ne.box(nm - 8.2, nm + 8.2, bc - 48, bc + 48) : ne.box(bc - 48, bc + 48, em - 8.2, em + 8.2);
  const lv = (k: number) => y0 + 0.35 + (k === 0 ? 0 : ST + (k - 1) * FL);
  const yCast = lv(CAST);
  // the 6 m stilt (open, for the stack parking) and the office floors above it, blockwork begun on the lowest of them
  bareFrame(M, block, y0 + 0.35, lv(1), { floor: ST, bay: 6, slab: 'concrete', col: 'concrete', inner: 'darkConcrete', recess: 1.0, open: true });
  if (CAST > 1) bareFrame(M, block, lv(1), yCast, { floor: FL, bay: 6, slab: 'concrete', col: 'concrete', inner: 'darkConcrete', recess: 1.0, walled: 0.3, wallMat: 'brick' });
  // the next floor: columns with their bars, props and formwork panels going up over part of the slab
  const colK = M.unit('box', 'concrete'), bar = M.unit('box', 'darkSteel'), prop = M.unit('box', 'steel');
  for (const e of ringEdges(block, 3)) {
    const n = Math.max(1, Math.round(e.len / 6));
    for (let j = 0; j <= n; j++) {
      const p = at(e, Math.min(e.len - 0.35, Math.max(0.35, (e.len * j) / n)), -0.35);
      const done = j < n * 0.55;
      M.put(colK, p[0], yCast, p[1], 0, 0.5, done ? FL - 0.4 : 1.2, 0.5);
      for (const d of [-0.15, 0.15]) M.put(bar, p[0] + e.t[0] * d, yCast + (done ? FL - 0.4 : 1.2), p[1] + e.t[1] * d, 0, 0.05, 1.4, 0.05);
    }
  }
  // the formwork deck for the sixth floor slab over the first half of the block, on props
  const half = longE ? ne.box(nm - 8.2, nm + 8.2, bc - 48, bc - 2) : ne.box(bc - 48, bc - 2, em - 8.2, em + 8.2);
  M.G.prism('bronze', half, yCast + FL - 0.45, yCast + FL - 0.3, 'bronze', 'bronze');
  for (let a = -46; a <= -4; a += 3) for (let b = -7; b <= 7; b += 3) {
    const p = longE ? ne.P(nm + b, bc + a) : ne.P(bc + a, em + b);
    M.put(prop, p[0], yCast, p[1], 0, 0.08, FL - 0.45, 0.08);
  }
  // lights on the deck for night work
  for (const s of [-30, -12]) { const p = longE ? ne.P(nm, bc + s) : ne.P(bc + s, em); M.G.box('floodlight', p[0], yCast + FL + 0.6, p[1], 0.8, 0.4, 0.6); }

  // ---------------------------------------------------------------- the crane, the yard, the hoarding
  // a tower crane on the north side of the block, its jib over the frame
  const cp = longE ? ne.P(nm + 11.5, bc - 6) : ne.P(bc - 6, nm + 11.5);
  towerCrane(M, cp, y0, 34, { jib: 45, counter: 13, yaw: Math.atan2(east[1], east[0]) + 0.35, mat: 'paintYellow', drop: 14, trolley: 0.55 });
  // the yard: cabins and a mixer truck at the east end by the gate, the rebar yard between the trees and the works
  const yard = (a: number, b: number): V2 => (longE ? ne.P(nm + b, e0 + a) : ne.P(n0 + a, em + b));
  const yawE = -Math.atan2(east[1], east[0]);
  cabins(C, ...yard(e1 - e0 - 4, 8), yawE + Math.PI / 2, 2, { wall: 'white', roof: 'roofBlue' });
  rebarYard(M, ...yard(14, 0), yawE + Math.PI / 2, { lx: 10, lz: 6 });
  mixerTruck(M, ...yard(e1 - e0 - 5, -6), yawE);
  // the hoarding round the plot, the gate on the 3rd Main Road (the front)
  const frontP: V2 = longE ? ne.P(nm, e1) : ne.P(n1, em);
  hoarding(C, inset(plot, 0.6), { h: 3.0, mat: 'boxBlue', band: 'white', closed: true, gaps: [[frontP, 6]] });
  // the western 20 m of the plot is still trees (March 2026)
  for (let a = 3; a < 18; a += 4.5) for (const b of [-9, -3, 3, 9]) {
    if (M.rand() < 0.35) continue;
    const p = yard(a + (M.rand() - 0.5) * 2, b + (M.rand() - 0.5) * 2);
    C.grove.tree(p[0], p[1], 2.2 + M.rand() * 1.6);
  }
  // the site lights on the hoarding
  const lamp = M.unit('box', 'lamp', false);
  for (const e of ringEdges(inset(plot, 1.2), 10)) for (let u = 6; u < e.len - 4; u += 18) { const p = at(e, u); M.put(lamp, p[0], y0 + 3.2, p[1], 0, 0.4, 0.3, 0.4); }

  C.build(group);
  notes.unshift('Voora Tech Edge (OSM: Voora IT Park), under construction in November 2026: the basement roof over the works, the open stilt and the first floor slab of the B+G+7 block\'s concrete frame, the next floor\'s columns, props and formwork going up, one tower crane, cabins, a rebar yard, a mixer truck and the blue hoarding. The stage is ESTIMATED from the March 2026 imagery (footings in the west of the works, a cast slab with column starters in the east) and the RERA timetable (completion due December 2030); the block\'s 96 by 16.4 m footprint is illustrated from the permit\'s area and setbacks (OSM\'s outline is the plot).');
  return { group, notes: notes.join(' '), animate: C.animate };
}
