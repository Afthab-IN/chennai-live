// RR Skyline, Plots 18, 19 and 20, Ambattur Industrial Estate (on Ambit Park Road and the 1st Cross Road): the IT park of
// R R Infopark Private Limited (formerly R.R. Financiers and Industries; R.R. Infotech), begun in the late 2000s on 9.09
// acres as two towers of about 15 lakh sq ft: a North Tower of a ground and 17 floors (7,98,608 sq ft) and a South
// Tower of a ground and 12 floors (6,37,965 sq ft), a ramp structure (79,795 sq ft) and a service block of a ground and
// two floors. A few floors of the North Tower were in use around 2009 to 2015 (TCS's "RR Skyline" office, now closed;
// firms registered at "IInd Floor, North Tower"), but the work stalled: the company went to a provisional liquidator in
// 2014 and into insolvency resolution in 2019 (IBA/930/CHE/2019; public announcement 14 December 2023), and the bank
// e-auction notice of March 2023 describes the property as "partially completed and stalled". A revival is listed as a
// Chettinad Group project with an AAI height clearance of January 2026, but the March 2026 imagery shows no new works.
// In November 2026 the model shows the towers as they stand: bare concrete shells.
//
// MAPPED (read from the record at build time): the site w1561802703 (suppression "inside": every building in it is built
// here); Tower 2 w1561802702 (the North Tower, OSM "Tower 2") and Tower 1 w1561802700 (the South Tower, OSM "Tower 1") on
// their OSM footprints, which include their podiums; the L-shaped low structure w1561802701 round the South Tower's east
// end as the stalled ramp and podium deck; every other footprint the tiles leave to the model (gate cabins, a small
// three-storey block, sheds) at its measured height.
// HEIGHTS: from the published storeys at 4.2 m with a 5 m ground floor: the North Tower to 76.4 m and the South Tower to
// 55.4 m, their top two floors set back; Google's 2.5D model read 77.5 m (median) over the North Tower and 55.5 m over
// the South Tower in 2023.
// FROM STREET VIEW (Google, Ambattur Industrial Estate 1st Cross Road) AND ESRI IMAGERY (Vantor WV03, 4 March 2026):
// bare concrete frames with deep slab edges and columns, the lower floors walled in grey blockwork with small square
// openings and no glass, the upper floors open and dark inside, the top floors stepping back, reinforcement bars standing
// up from the column heads; the curved faces show their slab edges as arcs from above; dark stained roofs with patches
// of vegetation; an overgrown site; a weathered compound wall and trees all round.
// ILLUSTRATED: which floors are walled (the lower six of the South Tower and eight of the North Tower), the set-back
// floors' outline, the ramp, the vegetation, the trees and the wall. There are no signs: none shows on the shells.
// Sources: chennaibankauction.com notice for the IT park on Plots 18, 19 and 20 (North Tower G+17, South Tower G+12,
// areas, 165 grounds, "partially completed and stalled", auction 3 March 2023); indiankanoon.org (Madras High Court,
// 14 December 2017: RR Infopark under the provisional liquidator); IBBI and BSE filings (CIRP, resolution professional);
// zaubacorp and Justdial (RR Skyline, North Tower addresses); Google Maps ("Rr Skyline Tcs", permanently closed);
// Wikipedia "List of tallest buildings in Chennai" (RR Skyline revival, Chettinad Group, 75 m, AAI NOC January 2026);
// Google Street View; Esri World Imagery; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type Facade, type V2, at, centreOf, compass, compoundWall, facades, inset, ringArea, ringEdges, seat } from './_campus';
import { bareFrame } from './_towersres';
import { claimed, rest, siteRings } from './_itparks';

const ID = { NORTH: 'w1561802702', SOUTH: 'w1561802700', RAMP: 'w1561802701' };
const GF = 5.0, FL = 4.2;

/** the walled lower floors: grey blockwork with small square openings, no glass, dark at night */
const BLOCKWORK: Facade = { kind: 'punched', wall: 'stone', glass: 'black', lit: 'black', share: 0, mode: 'none', floor: FL, bay: 3.8, win: [1.5, 1.5],
  sillH: 1.2, margin: 1.0 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2014);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const done = new Set<string>();
  const notes: string[] = [];
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const blocks: V2[][] = [];

  const nr = ring(ID.NORTH);
  if (nr) { done.add(ID.NORTH); blocks.push(nr); shell(C, nr, 18, 8); } else notes.push('The North Tower w1561802702 is not in the record.');
  const sr = ring(ID.SOUTH);
  if (sr) { done.add(ID.SOUTH); blocks.push(sr); shell(C, sr, 13, 6); } else notes.push('The South Tower w1561802700 is not in the record.');
  const rr = ring(ID.RAMP);
  if (rr) { done.add(ID.RAMP); blocks.push(rr); rampDeck(C, rr, kit.feature(lm, ID.RAMP)?.bh ?? 6.5, sr); }

  // every other footprint the tiles leave to the model
  rest(C, kit, lm, done, (rg) => claimed(sites, rg), { wall: 'weathered' });

  // ---------------------------------------------------------------- the overgrown grounds and the wall
  const c = centreOf(site);
  for (let x = -160; x <= 160; x += 12) {
    for (let z = -100; z <= 100; z += 12) {
      const p: V2 = [c[0] + x + (M.rand() - 0.5) * 6, c[1] + z + (M.rand() - 0.5) * 6];
      if (!insideRing(p, inset(site, 3)) || blocks.some((b) => insideRing(p, inset(b, -5)))) continue;
      if (M.rand() < 0.42) C.grove.tree(p[0], p[1], 2.2 + M.rand() * 2.2);
    }
  }
  // the gate on the west road: the edge of the site facing west, near its middle
  const west: V2 = [-east[0], -east[1]];
  const gateE = ringEdges(site, 20).sort((a, b) => dot(b.n, west) - dot(a.n, west))[0];
  const gaps: [V2, number][] = gateE ? [[at(gateE, gateE.len * 0.45), 7]] : [];
  compoundWall(C, site, { closed: true, h: 2.4, mat: 'weathered', step: 9, rail: false, gaps });
  void north;

  C.build(group);
  notes.unshift('RR Skyline: the stalled North Tower (ground and 17 floors, 76.4 m) and South Tower (ground and 12 floors, 55.4 m) on their OSM footprints as bare concrete shells, the lower floors walled in grey blockwork with open square holes, the upper floors open frames with dark insides, the top floors set back, rebar at the column heads and plants on the roofs; the low stalled ramp deck round the South Tower; gate cabins and sheds; trees and the weathered wall. Partly occupied around 2009 to 2015, stalled and in insolvency since; a revival (Chettinad Group, AAI clearance January 2026) had not started on site by March 2026. The walled floors and the set-backs are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/** A stalled tower: blockwork on the lower floors, an open frame above, the top two floors set back, rebar and plants on top. */
function shell(C: Campus, ring: V2[], levels: number, walled: number) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const lv = (k: number) => y0 + (k === 0 ? 0 : GF + (k - 1) * FL); // the floor level of level k (0 = ground)
  const yW = lv(walled), yS = lv(levels - 2), yTop = lv(levels);
  // walled lower floors
  M.G.walls('stone', ring, base, yW);
  facades(M, ring, y0 + GF, yW, BLOCKWORK);
  // the ground floor: open bays between the columns, dark behind
  for (const e of ringEdges(ring, 2)) M.wallQuad('black', e, 0.6, e.len - 0.6, y0 + 0.2, y0 + GF - 0.6, 0.02);
  const col = M.unit('box', 'weathered');
  for (const e of ringEdges(ring, 3)) {
    const n = Math.max(1, Math.round(e.len / 6));
    for (let j = 0; j <= n; j++) { const p = at(e, Math.min(e.len - 0.35, Math.max(0.35, (e.len * j) / n)), 0.05); M.put(col, p[0], base, p[1], 0, 0.7, y0 + GF - base, 0.7); }
  }
  // the open frame above, on the full outline to the set-back, then on the inset outline
  bareFrame(M, ring, yW, yS, { floor: FL, bay: 6, slab: 'weathered', col: 'weathered', inner: 'black', recess: 1.1 });
  const top = inset(ring, 7);
  const upper = top.length >= 3 && ringArea(top) > 300 ? top : ring;
  bareFrame(M, upper, yS, yTop, { floor: FL, bay: 6, slab: 'weathered', col: 'weathered', inner: 'black', recess: 1.1 });
  // the roofs are dark and stained after years in the open (March 2026 imagery)
  M.G.cap('darkGranite', inset(upper, 0.4), yTop + 0.04, 1);
  M.G.cap('darkGranite', inset(ring, 0.4), yS + 0.04, 1);
  // rebar standing up from the column heads of the top slab and the set-back terrace
  const bar = M.unit('box', 'darkSteel');
  for (const [r, y] of [[upper, yTop], [ring, yS]] as [V2[], number][]) {
    for (const e of ringEdges(r, 3)) {
      const n = Math.max(1, Math.round(e.len / 6));
      for (let j = 0; j <= n; j++) {
        const p = at(e, Math.min(e.len - 0.35, Math.max(0.35, (e.len * j) / n)), -0.35);
        for (const d of [-0.18, 0.18]) M.put(bar, p[0] + e.t[0] * d, y, p[1] + e.t[1] * d, 0, 0.05, 1.2 + M.rand() * 0.8, 0.05);
      }
    }
  }
  // plants on the roof and the set-back terrace: weeds in patches and a few saplings
  const deck = C.deck(yTop, y0), terrace = C.deck(yS, y0);
  const c = centreOf(upper);
  for (let k = 0; k < 9; k++) {
    const p: V2 = [c[0] + (M.rand() - 0.5) * 40, c[1] + (M.rand() - 0.5) * 30];
    if (!insideRing(p, inset(upper, 2))) continue;
    M.G.box('grass', p[0], yTop + 0.1, p[1], 3 + M.rand() * 5, 0.2, 2 + M.rand() * 4, M.rand() * 3);
    if (M.rand() < 0.5) deck.tree(p[0], p[1], 0.9 + M.rand() * 0.7, 1.8);
  }
  for (const e of ringEdges(ring, 10)) {
    if (M.rand() < 0.5) continue;
    const p = at(e, e.len * (0.2 + M.rand() * 0.6), -3.5);
    terrace.tree(p[0], p[1], 0.8 + M.rand() * 0.6, 1.6);
  }
}

/** The stalled ramp and podium deck round the South Tower's east end: two bare levels and a ramp, weeds on top. */
function rampDeck(C: Campus, ring: V2[], h: number, tower: V2[] | null) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y;
  const top = y0 + Math.max(4.5, h - 1.0);
  bareFrame(M, ring, y0, top, { floor: top - y0, bay: 7.5, slab: 'weathered', col: 'weathered', inner: 'darkConcrete', recess: 2.0 });
  // weeds on the deck, clear of the tower
  const c = centreOf(ring);
  for (let k = 0; k < 6; k++) {
    const p: V2 = [c[0] + (M.rand() - 0.5) * 25, c[1] + (M.rand() - 0.5) * 80];
    if (!insideRing(p, ring) || (tower && insideRing(p, tower))) continue;
    M.G.box('grass', p[0], top + 0.1, p[1], 4 + M.rand() * 4, 0.2, 3 + M.rand() * 5, M.rand() * 3);
  }
}

function dot(a: V2, b: V2) { return a[0] * b[0] + a[1] * b[1]; }
function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
