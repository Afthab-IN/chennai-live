// Ramanujan IT City, Taramani, on Rajiv Gandhi Salai (OMR) at MGR Film City Road: Tata Realty and Infrastructure's SEZ,
// now marketed as Intellion Park Chennai. Designed by SOM with Edifice; built by Leighton (Phase I) from about 2010. Six
// office towers named for Ramanujan's Cambridge circle and the university: Neville, Carr, Hardy and Littlewood (Phase I)
// and Infinity and Cambridge (Phase II); a utility block; the 112 Taj Wellington Mews serviced apartments (IHCL, opened
// 2021) by OMR; a 2.5-acre Central Park on a landscaped podium; courtyards at ground and podium level.
//
// MAPPED (read from the record at build time): the site w102580578 "Ramanujam SEZ" (suppression "inside"); the towers on
// their OSM footprints, identified by floor area against TRIL's tower areas and Google's map labels: Neville w634579472
// (the largest, 1.4 million sq ft), Littlewood w634579474 (label), Hardy w386899083 (label), Carr w386899084, Infinity
// w634579477 (0.45 million sq ft, the north-east block by OMR), Cambridge w634579476 (0.8 million sq ft); the utility block
// w634579479; Taj Wellington Mews w1001881540; TRIL Central Park w682034795; every satellite footprint the tiles leave to
// the model (the low pavilions along the central road, the sliver beside Neville).
// HEIGHTS: Leighton gives the Phase I towers as straight extrusions about 60 m above grade (12 office levels and an amenity
// level, three basements); Wikipedia gives a 60 m roof, 13 floors of 3.75 m and 8 m entrance lobbies; the environmental
// clearance gives the amenity (podium) level at +11.82 m against ground at +5.52 m (6.3 m up) and the same 13 floors for
// Phase II. Google 2.5D reads 52.8 to 64.2 m for Phase I, 52.3 m (Cambridge) and 69.6 m (Infinity). All six are built
// with a 60 m roof; Infinity's glass box rises to 64 m. Taj Wellington Mews: 2.5D reads 84.6 m, but the architect's
// rendering shows four podium levels and twelve residential floors under a roof frame, built at 62 m (see notes).
// FROM PHOTOGRAPHS (Wikimedia Commons "Ramanujan IT City" 2018 and "Ramanujan IT park, Chennai"; Edifice; Street View
// March 2026): long faces of continuous window strips between aluminium composite bands (light grey on Phase I, dark on
// Phase II); end walls in sand-coloured cladding with tall punched windows and recessed sky-garden slots; Infinity's green
// glass box at the top of its OMR end; the Taj block's thin white grid, glass lift shaft and roof frame.
// ILLUSTRATED: the podium deck's planting, the Central Park's paths, fountain and courts, the pavilions, walkways, kerbs,
// gate, cars and trees, plant on the roofs, the lit-window pattern. No campus sign is drawn: no photograph of one was found.
// Sources: Wikipedia "Ramanujan IT City"; leightonasia.com project page; TRIL environmental clearance amendment deck (blocks
// A to F, levels); sriramv.com "Four towers for Srinivasa Ramanujan" (2025); intellion.in (25.75 acres, Central Park);
// besconsultants.net (punched windows and strip glazing with ACP panels on Carr and Littlewood); aluplexindia.com (Phase II
// curtain wall, ACP, louvres); hospitalitynet.org and tata.com (Taj Wellington Mews, 112 residences, 2021); edifice.co.in
// (Taj Wellington Mews rendering); Google Open Buildings 2.5D Temporal; Esri and Google imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, axes, centreOf, compass, coreTower, court, facade, facing, gatehouse, subEdgeOf,
  inset, kerbs, minor, office, podium, ringArea, roundabout, seat, suppressed, walkway, warm,
} from './_campus';
import { PRESETS, solar } from './_modern';

const ID = {
  NEVILLE: 'w634579472', LITTLEWOOD: 'w634579474', HARDY: 'w386899083', CARR: 'w386899084',
  INFINITY: 'w634579477', CAMBRIDGE: 'w634579476', UTILITY: 'w634579479', TAJ: 'w1001881540', PARK: 'w682034795',
};
const ROOF = 60.0, PODIUM = 6.3, FL = 3.75;

/** Phase I: window strips between light grey ACP bands; Phase II: dark bands and darker glass */
const bands1: Facade = { kind: 'ribbon', wall: 'cladding', spandrel: 'cladding', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.4, mode: 'office', floor: FL, band: 1.45, bay: 4.5 };
const bands2: Facade = { kind: 'ribbon', wall: 'darkSteel', spandrel: 'darkSteel', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.4, mode: 'office', floor: FL, band: 1.3, bay: 4.5 };
/** sand-coloured end walls with tall punched windows */
const ends: Facade = { kind: 'punched', wall: 'sand', glass: 'glass', lit: warm('glass'), share: 0.4, mode: 'office', floor: FL, bay: 2.4, win: [0.9, 2.6], sillH: 0.5 };
const ends1: Facade = { ...ends, wall: 'stone' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2012);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };

  // ---------------------------------------------------------------- the six office towers
  const tower = (id: string, phase: 1 | 2, extra?: (r: { y0: number; roof: number }, rg: V2[]) => void) => {
    const rg = ring(id);
    if (!rg) { notes.push(`${id} not in the record.`); return; }
    done.add(id);
    const long = phase === 1 ? bands1 : bands2, end = phase === 1 ? ends1 : ends;
    const r = office(C, rg, ROOF, {
      skin: end, wall: phase === 1 ? 'cladding' : 'darkSteel', lobby: PODIUM + 1.7, lobbyGlass: 'darkGlass', parapet: 1.4, plant: 0.22,
      core: { w: 10, d: 7, h: 4.5, mat: phase === 1 ? 'cladding' : 'darkSteel' },
      compose: (e, y0, y1) => {
        const endWall = (u0: number, u1: number) => {
          M.wallQuad(end.wall!, e, u0, u1, y0 - 0.2, y1 + 1.4, 0.03);
          facade(M, subEdgeOf(e, u0, u1), y0, y1, { ...end, off: 0.07 });
        };
        if (e.len >= 60) {
          facade(M, subEdgeOf(e, 7, e.len - 7), y0, y1, long);
          endWall(0, 7); endWall(e.len - 7, e.len);
          return true;
        }
        // the end walls: punched sand cladding with two recessed sky-garden slots (photographs)
        endWall(0, e.len);
        if (e.len > 25) for (const k of [3, 8]) M.wallBox('black', e, e.len * 0.18, e.len * 0.82, y0 + k * FL, y0 + k * FL + FL * 0.9, 0.12, 0.0);
        return true;
      },
    });
    solar(M, inset(rg, 6), r.roof, { share: 0.3, margin: 2, seg: 12 });
    extra?.(r, rg);
  };
  tower(ID.NEVILLE, 1);
  tower(ID.LITTLEWOOD, 1);
  tower(ID.HARDY, 1);
  tower(ID.CARR, 1);
  tower(ID.CAMBRIDGE, 2);
  tower(ID.INFINITY, 2, (r, rg) => {
    // the green glass box cantilevered at the top of the OMR end (photographs; its graphic is not drawn)
    const ef = facing(rg, east, 15);
    if (!ef) return;
    const nu = (ef.t[0] * north[0] + ef.t[1] * north[1]) > 0 ? 1 : -1;
    const u0 = nu > 0 ? ef.len * 0.35 : 0.5, u1 = nu > 0 ? ef.len - 0.5 : ef.len * 0.65;
    const yb = r.y0 + ROOF - 12, yt = r.y0 + ROOF + 4.0;
    M.wallBox('glassGreen@0.35', ef, u0, u1, yb, yt, 3.2, 0);
    M.wallBox('darkSteel', ef, u0 - 0.3, u1 + 0.3, yb - 0.6, yb, 3.5, 0);
  });

  // ---------------------------------------------------------------- the utility block
  const util = ring(ID.UTILITY);
  if (util) {
    done.add(ID.UTILITY);
    const h = kit.feature(lm, ID.UTILITY)?.bh ?? 36.4;
    office(C, util, h, { skin: PRESETS.plant, wall: 'darkConcrete', lobby: 0, parapet: 1.2, plant: 0.5, core: false, floor: 4.5 });
  }

  // ---------------------------------------------------------------- Taj Wellington Mews
  const taj = ring(ID.TAJ);
  if (taj) {
    done.add(ID.TAJ);
    const st = seat(M, taj);
    const podH = 18.0, top = 58.0;
    const glassBay: Facade = { kind: 'curtain', glass: 'glass', lit: warm('glass'), share: 0.75, mode: 'retail', floor: 4.5, bay: 6.0, mullion: 1.5, frame: 'white', band: 0.7, spandrel: 'white', wall: 'white' };
    const grid: Facade = { kind: 'punched', wall: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.45, mode: 'home', floor: (top - podH) / 12, bay: 3.6, win: [3.0, 2.7], sillH: 0.2 };
    office(C, taj, podH + 0.6, { skin: glassBay, wall: 'white', lobby: 0, parapet: 0.6, plant: 0, core: false });
    const tw = inset(taj, 1.5);
    office(C, tw, top - podH, { skin: grid, wall: 'white', lobby: 0, y0: st.y + podH, base: st.y + podH - 0.5, parapet: 1.0, plant: 0.2, core: false,
      crown: { kind: 'frame', h: 3.6, mat: 'white' } });
    // the glass lift shaft on the OMR face
    const ef = facing(taj, east, 10);
    if (ef) M.wallBox('glass@0.45', ef, ef.len * 0.8, ef.len * 0.95, st.y, st.y + top + 2.5, 2.2, 0);
  }

  // ---------------------------------------------------------------- the other buildings: pavilions, the sliver by Neville
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !suppressed(site, f.ring)) continue;
    const h = f.bh ?? f.h ?? 6;
    const A = ringArea(f.ring);
    if (h > 40 && A < 600) {
      const st = seat(M, f.ring);
      coreTower(C, f.ring, st.y, st.y + h, { mat: 'cladding' });
    } else if (h >= 9 && h < 17 && A < 900) {
      // the low glass pavilions along the central road
      office(C, f.ring, h, { skin: { kind: 'ribbon', wall: 'white', spandrel: 'white', glass: 'glass', lit: warm('glass'), share: 0.7, mode: 'retail', floor: 4.5, band: 1.2, bay: 4 }, wall: 'white', lobby: 0, parapet: 0.8, plant: 0.3, core: false });
    } else minor(C, f.ring, h);
  }

  // ---------------------------------------------------------------- the podium deck between Littlewood and the south row
  const lw = ring(ID.LITTLEWOOD), carr = ring(ID.CARR), nev = ring(ID.NEVILLE);
  if (lw && carr && nev) {
    const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];
    const lwS = Math.min(...lw.map((p) => dot(p, north))), carrN = Math.max(...carr.map((p) => dot(p, north)));
    const nevE = Math.max(...nev.map((p) => dot(p, east)));
    const lwE = Math.max(...lw.map((p) => dot(p, east)));
    const n0 = carrN + 10, n1 = lwS;
    if (n1 - n0 > 8) {
      const deck = [[lwE, n0], [nevE, n0], [nevE, n1], [lwE, n1]].map(([e, n]) => [east[0] * e + north[0] * n, east[1] * e + north[1] * n] as V2);
      const st = seat(M, deck);
      podium(C, deck, st.y, PODIUM, { facade: { kind: 'curtain', glass: 'darkGlass', lit: warm('glass'), share: 0.6, mode: 'retail', floor: PODIUM, bay: 4, mullion: 0, frame: 'steel', band: 0.8, spandrel: 'cladding' }, lawn: 0.7, trees: 0.45, palms: true });
    }
  }

  // ---------------------------------------------------------------- TRIL Central Park on its low podium
  const park = ring(ID.PARK);
  if (park) {
    const st = seat(M, park);
    const yP = st.y + 1.2;
    M.G.walls('granite', park, st.lo - 1.0, yP);
    M.G.cap('stone', inset(park, 0.2), yP - 0.05, 1);
    court(C, inset(park, 3), { y: yP, gy: st.y, paths: 4, trees: 0.28, palms: 0.18, hedge: false });
    // the round fountain plaza towards the east end (OSM "Central park fountain")
    const pa = axes(park);
    const eu = east[0] * pa.ca + east[1] * pa.sa > 0 ? 1 : -1;
    const fc = pa.P(eu > 0 ? pa.u1 - 18 : pa.u0 + 18, (pa.v0 + pa.v1) / 2);
    roundabout(C, fc, 7, { feature: 'fountain', kerb: 'granite' });
  }

  // ---------------------------------------------------------------- the central road, walkways, gate on OMR, trees
  const omr = facing(site, east, 60);
  const southRow = [ring(ID.CAMBRIDGE), ring(ID.HARDY), carr].filter((r): r is V2[] => !!r);
  const northRow = [ring(ID.INFINITY), park, lw].filter((r): r is V2[] => !!r);
  if (southRow.length && northRow.length && omr) {
    const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];
    const sN = Math.max(...southRow.flat().map((p) => dot(p, north)));
    const nS = Math.min(...northRow.flat().map((p) => dot(p, north)));
    const nMid = (sN + nS) / 2;
    const eOMR = dot(centreOf([omr.a, omr.b]), east), wEnd = nev ? Math.max(...nev.map((p) => dot(p, east))) : eOMR - 450;
    const P = (e: number, n: number): V2 => [east[0] * e + north[0] * n, east[1] * e + north[1] * n];
    kerbs(C, [P(eOMR - 6, nMid), P(wEnd + 4, nMid)], 12, { median: 2.0, lamps: 30 });
    // covered walkways along both sides of the road, linking the tower lobbies
    walkway(C, [P(eOMR - 40, sN + 3.5), P(wEnd + 4, sN + 3.5)], { w: 3.2, h: 3.4, roof: 'white', step: 7 });
    walkway(C, [P(eOMR - 40, nS - 3.5), P(wEnd + 4, nS - 3.5)], { w: 3.2, h: 3.4, roof: 'white', step: 7 });
    // the gate on OMR on the road's line
    const ga = P(eOMR - 3, nMid - 7), gb = P(eOMR - 3, nMid + 7);
    gatehouse(C, ga, gb, { kind: 'none', booth: 'median', barriers: 2 });
  }
  // trees along OMR and MGR Film City Road (imagery)
  if (omr) for (let u = 8; u < omr.len - 8; u += 12) { const p = at(omr, u, -5); C.grove.tree(p[0], p[1], 4 + M.rand() * 1.5); }
  const nEdge = facing(site, north, 60);
  if (nEdge) for (let u = 8; u < nEdge.len - 8; u += 14) { const p = at(nEdge, u, -4); C.grove.tree(p[0], p[1], 3.8 + M.rand() * 1.5); }

  C.build(group);
  notes.unshift('Ramanujan IT City: the six towers on their OSM footprints at the published 60 m (Infinity with its green glass box), the utility block and Taj Wellington Mews (62 m from the rendering; 2.5D reads 84.6 m), the podium garden, TRIL Central Park, the central road with covered walkways. Facade rhythm, planting, pavilions, gate and trees are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

