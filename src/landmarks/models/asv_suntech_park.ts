// ASV Suntech Park, Okkiyam Thoraipakkam, at 148 Rajiv Gandhi Salai (OMR): an office block of a basement, a ground and
// eight floors (about 4.5 lakh sq ft) built by ASV Constructions in 2006; tenants have included Cognizant, UST Global,
// Capgemini and Cisco.
//
// MAPPED (read from the record at build time): the site w35457760 (suppression "inside"); the office block w442464189
// on its OSM footprint at its Google 2.5D height (50.5 m, to the top of its glass drum; the parapet is taken at 46 m);
// the block o316f107b (15.7 m) at the back of the plot; the cabins by the gates; the service loop round the block is the
// tiles' road.
// HEIGHT: a ground and eight floors of 4.2 m make 37.8 m; the photographs show a ninth, fully glazed floor under a deep
// white cornice on top of them, and the block stands on a raised plinth, which together reach the 2.5D's 46 to 51 m.
// FROM PHOTOGRAPHS (property listing, 2025) AND ESRI IMAGERY (February 2026): a white grid of deep-set square windows in
// blue glass; full-height bays of blue reflective glass at the corners and in the middle of the faces, a rounded one
// rising above the roof; the top floor glazed all round under a white louvred cornice; a stone plinth wall and a white
// compound wall with piers on the road.
// ILLUSTRATED: which faces carry the rounded bay, the bay widths and window grid, plant, the gates, parking and trees.
// No sign is drawn: no photograph of one was found.
// Sources: properties.cityinfoservices.com listing (ASV Constructions, 148 OMR, B+G+8, 4.5 lakh sq ft, 2006, tenants);
// Wikipedia "List of tech parks in Chennai" (tenants); office.addressadvisors.com listing photographs; Esri World Imagery
// Wayback; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, compass, compoundWall, facade, facing, gatehouse, inset, office, parkRows, ringEdges, seat,
  subEdgeOf, warm,
} from './_campus';
import { drum, louvres } from './_modern';
import { alignedNE, claimed, rest, siteRings } from './_itparks';

const ID = { MAIN: 'w442464189' };
const PARAPET = 46.0, PLINTH = 1.4;

/** the white grid of deep-set square windows in blue glass */
const grid: Facade = { kind: 'punched', wall: 'white', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.42, mode: 'office', floor: 4.2,
  bay: 2.7, win: [1.7, 1.7], sillH: 1.1, sill: true, frame: 'offwhite' };
/** the bays of blue reflective glass */
const blue: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.45, mode: 'office', floor: 4.2, bay: 3.0,
  mullion: 1.5, mw: 0.08, md: 0.14, frame: 'steel', band: 0.35, spandrel: 'roofBlue', wall: 'white', off: 0.25 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2006);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();

  // ---------------------------------------------------------------- the office block on its plinth
  const main = kit.feature(lm, ID.MAIN);
  if (main?.ring && main.ring.length >= 3) {
    done.add(ID.MAIN);
    const rg = main.ring, st = seat(M, rg);
    // the stone plinth the block stands on
    M.G.prism('stone', inset(rg, -3), st.lo - 1.0, st.y + PLINTH, 'stone');
    const y0 = st.y + PLINTH, topFloor = 4.4;
    const r = office(C, rg, PARAPET - PLINTH, { skin: grid, wall: 'white', lobby: 4.6, lobbyGlass: 'darkGlass', parapet: 1.0, plant: 0.25, y0,
      core: { w: 8, d: 6, h: 3.8, mat: 'white' },
      compose: (e, a, b) => {
        // white grid with blue glass bays at both ends and in the middle; the top floor glazed all round
        const cw = Math.min(6.5, e.len * 0.16), mw = Math.min(9, e.len * 0.18), mid = e.len / 2;
        const top = b - topFloor;
        if (e.len > 3 * cw + mw) {
          facade(M, subEdgeOf(e, cw, mid - mw / 2), a, top, grid);
          facade(M, subEdgeOf(e, mid + mw / 2, e.len - cw), a, top, grid);
          for (const [u0, u1] of [[0, cw], [mid - mw / 2, mid + mw / 2], [e.len - cw, e.len]]) {
            M.wallBox('white', e, u0 - 0.05, u0 + 0.35, a, b, 0.5, 0);
            M.wallBox('white', e, u1 - 0.35, u1 + 0.05, a, b, 0.5, 0);
            facade(M, subEdgeOf(e, u0 + 0.35, u1 - 0.35), a, top, blue);
          }
        } else facade(M, e, a, top, grid);
        facade(M, e, top, b, { ...blue, share: 0.55, floor: topFloor });
        return true;
      } });
    // the deep white louvred cornice over the glazed top floor
    const cor = inset(rg, -1.6);
    M.G.prism('white', cor, r.roof - 0.2, r.roof + 1.0, 'white', 'white');
    for (const e of ringEdges(cor, 2)) louvres(M, e, r.roof + 1.0, r.roof + 2.2, { spacing: 0.4, depth: 0.25, mat: 'white' });
    // the rounded bay of blue glass rising above the roof, in the middle of the front (east) face
    const ef = facing(rg, east, 20);
    if (ef) {
      const c = at(ef, ef.len / 2, 0.2);
      const t0 = Math.atan2(ef.n[1], ef.n[0]) - Math.PI / 2;
      drum(M, c, 5.2, y0 + 4.6, r.roof + 5.2, { glass: 'glassBlue', lit: warm('glassBlue'), frame: 'steel', share: 0.5, floor: 4.2, cap: 'flat', capMat: 'white',
        t0, tl: Math.PI, seg: 16, mullion: 1.6 });
      // the entrance canopy at its foot
      M.wallBox('white', ef, ef.len / 2 - 9, ef.len / 2 + 9, y0 + 4.4, y0 + 5.0, 6.5, 0);
    }
  } else notes.push('Office block w442464189 not in the record.');

  // ---------------------------------------------------------------- the block at the back and the cabins
  rest(C, kit, lm, done, (rg) => claimed(sites, rg), { wall: 'white' });

  // ---------------------------------------------------------------- the road frontage: compound wall, two gates, parking, palms
  const front = facing(site, east, 30);
  if (front) {
    const gates = [8, front.len - 8];
    for (const u of gates) gatehouse(C, at(front, u - 5, -2), at(front, u + 5, -2), { kind: 'none', booth: null, barriers: 1 });
    compoundWall(C, [at(front, 0.5, -0.6), at(front, front.len - 0.5, -0.6)], { h: 1.9, mat: 'white', rail: false, gaps: gates.map((u) => [at(front, u, -0.6), 6] as [V2, number]) });
    // piers along the wall (photograph)
    for (let u = 4; u < front.len - 4; u += 6) {
      if (gates.some((g) => Math.abs(g - u) < 7)) continue;
      const p = at(front, u, -0.6);
      M.G.box('white', p[0], M.g(p[0], p[1]) + 1.2, p[1], 0.7, 2.4, 0.7, -Math.atan2(front.t[1], front.t[0]));
    }
    for (let u = 12; u < front.len - 12; u += 9) { const p = at(front, u, -3.5); C.grove.palm(p[0], p[1], 8 + M.rand() * 3); }
  }
  // parking in the forecourt between the block and the road, square to the block
  if (main?.ring) {
    const F = alignedNE(main.ring, east, north);
    const e0 = Math.max(...main.ring.map((p) => F.N(p)[1])) + 9;
    const e1 = Math.max(...site.map((p) => F.N(p)[1])) - 8;
    const n0 = Math.min(...main.ring.map((p) => F.N(p)[0])) + 4, n1 = Math.max(...main.ring.map((p) => F.N(p)[0])) - 4;
    const a0 = F.P(0, 0), a1 = F.P(1, 0);
    if (e1 - e0 > 10) parkRows(C, F.box(n0, n1, e0, e1), { angle: Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), share: 0.7 });
  }

  C.build(group);
  notes.unshift('ASV Suntech Park: the office block on its OSM footprint, a ground and eight floors with the glazed top floor under a white louvred cornice (parapet 46 m, the glass drum to about 51 m as the 2.5D measures), white grid with blue glass bays, the stone plinth, the walled road frontage with two gates. Bay widths, the drum\'s face, parking and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}
