// Brigade Tech Boulevard, 200 Feet Radial Road, Zamin Pallavaram (Tambaram corporation zone 2): Brigade Enterprises'
// office campus under a joint development with Agni Estates and Foundations, announced in April 2024 (about Rs 400
// crore, 8.36 lakh sq ft leasable). RERA TN/35/Building/0317/2024 (20 March 2024): Blocks 1 and 2, each a ground floor
// of shops and a cafeteria and twelve floors of offices (floor plates of 32,000 to 36,000 sq ft), and Block 3, a
// multi-level car park of a basement, six levels and a terrace, over a shared double basement; registered completion
// 29 December 2029. The formwork is ULMA's.
//
// AS IT STANDS (November 2026, the owner's rule): Esri imagery of 20 February 2026 shows the north tower's concrete
// frame well up with a tower crane on it, the car park's structure finished to its roof deck, and the south tower at
// foundation level; Google Street View of April 2026 on the Radial Road shows the north tower at about ten floors in
// green safety nets under its crane, the hoarding and the site gate with TECH BOULEVARD on it; later Google imagery
// shows the north tower's top floor being cast and the south tower's first floors under formwork. From that pace (a
// floor every three weeks or so) the north tower is built here topped out at its thirteen levels with glazing going on
// over its lower floors, the south tower's frame at five floors under nets and a crane, and the car park finished in
// bare concrete. These November 2026 stages are estimates, not published facts.
//
// MAPPED (read from the record at build time): the site w1548832006 (landuse construction, suppression "inside"); the
// small footprints inside it (site offices and sheds) at their measured heights.
// TRACED (not mapped): the two towers and the car park, from the February 2026 imagery, as hard-coded model-frame
// outlines (the north tower about 50 by 71 m; the car park about 88 by 52 m; the south tower fills the site's southern
// tail, where the imagery shows its foundation, less a 6 m margin).
// HEIGHTS: the towers from the RERA floors: a 5.5 m ground floor and twelve floors of 4.0 m (53.5 m roof); the car park
// seven levels of 3.2 m (22.4 m) under its terrace.
// ILLUSTRATED: everything about the construction stage (heights reached, glazing, nets, cranes, hoists), the plant on
// the site, the hoarding. The gate's name follows the April 2026 Street View (its logo is not drawn).
// Sources: verified.realestate copy of the TN RERA record (blocks, floors, dates, Zamin Pallavaram); Business Standard,
// 15 April 2024 (investment, area); brigadegroup.com project page (2 towers, G + 12, plates, IGBC Gold); ulmaconstruction
// .com project page (formwork); Esri World Imagery (Vantor, 20 February 2026); Google imagery and Street View (April
// 2026).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, centreOf, compass, facade, inset, mass, minor, ringEdges, seat, sign, warm,
} from './_campus';
import { parkCars } from './_modern';
import { cabins, claimed, heap, hoarding, siteRings } from './_itparks';
import { bareFrame, batchingPlant, mixerTruck, rebarYard, towerCrane } from './_towersres';
import { clipBox } from './_airport';

/** traced outlines (model frame) */
const NORTH_TOWER: V2[] = [[24.0, 37.1], [-13.6, 69.8], [-60.2, 16.1], [-22.6, -16.6]];
const CAR_PARK: V2[] = [[93.0, -50.5], [26.1, 7.5], [-7.9, -31.7], [58.9, -89.7]];
/** the south tower: the foundation the imagery shows, grown to fill the site's southern tail less a 6 m margin */
const SOUTH_TAIL: V2[] = [[-15.9, -29.5], [-51.3, -91.5], [-97.8, -59.2], [-55.1, -2.4]];
const GF = 5.5, FL = 4.0, FLOORS = 12;

const blue: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.35, mode: 'office', floor: FL, bay: 3.0, mullion: 1.5,
  mw: 0.08, md: 0.14, frame: 'steel', band: 0.5, spandrel: 'darkGlass', wall: 'darkGlass' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2026);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
  const clipToSite = (r: V2[]) => clipRing(r, site);

  // ---------------------------------------------------------------- the north tower: topped out, glazing going on
  const nt = clipToSite(NORTH_TOWER);
  if (nt.length >= 3) {
    const st = seat(M, nt), y0 = st.y, roof = y0 + GF + FL * FLOORS;
    const glazedTo = y0 + GF + FL * 6;
    // the finished glass on the lower floors, the bare frame above with nets on its top two floors
    mass(M, nt, y0, glazedTo, { facade: null, body: 'darkGlass', parapet: 0, base: st.lo - 1.5, noRoof: true });
    for (const e of ringEdges(nt, 2)) {
      facade(M, e, y0, y0 + GF, { ...blue, glass: 'darkGlass', lit: 'darkGlass', mullion: 3, floor: GF });
      facade(M, e, y0 + GF, glazedTo, blue);
    }
    bareFrame(M, nt, glazedTo, roof, { floor: FL, bay: 6.5, netFloors: 2, net: 'green', walled: 0.25, wallMat: 'stone' });
    // the roof: the lift overrun and stair cores going up, the climbing hoist on the east face
    const c = centreOf(nt);
    M.G.box('concrete', c[0], roof + 2.2, c[1], 10, 4.4, 7, 0.7);
    const ef = ringEdges(nt, 20).filter((e) => dot(e.n, east) > 0.5).sort((a, b) => b.len - a.len)[0];
    if (ef) {
      const p = at(ef, ef.len * 0.3, 1.8);
      M.G.box('paintOrange', p[0], (y0 + roof + 4) / 2, p[1], 1.6, roof + 4 - y0, 1.6);
      M.G.box('paintYellow', p[0], y0 + GF + FL * 4, p[1], 2.6, 2.8, 2.6);
    }
    const cr = at(ringEdges(nt, 20)[0], 6, 7);
    towerCrane(M, cr, M.g(cr[0], cr[1]) + 0.5, roof - y0 + 12, { jib: 50, counter: 15, yaw: 0.9, mat: 'paintOrange', tieDir: ringEdges(nt, 20)[0].n.map((v) => -v) as V2, reach: 6.5, every: 16 });
  }

  // ---------------------------------------------------------------- the car park: bare concrete decks, finished
  const cp = clipToSite(CAR_PARK);
  if (cp.length >= 3) {
    const st = seat(M, cp), y0 = st.y, levels = 7, fh = 3.2, top = y0 + levels * fh;
    mass(M, cp, y0, top, { facade: null, body: 'concrete', parapet: 1.2, base: st.lo - 1.5, roof: 'concrete', coping: 'concrete' });
    for (const e of ringEdges(cp, 2)) facade(M, e, y0, top, { kind: 'parking', wall: 'concrete', floor: fh, bay: 8, glass: 'darkConcrete@0.3' });
    parkCars(M, inset(cp, 4), top + 0.02, { share: 0.12, marks: true });
    // the stair and lift cores at two corners
    for (const p of [cp[0], cp[2]]) { const q: V2 = [p[0] + (centreOf(cp)[0] - p[0]) * 0.08, p[1] + (centreOf(cp)[1] - p[1]) * 0.08]; M.G.box('concrete', q[0], (y0 + top + 4) / 2, q[1], 6, top + 4 - y0, 6, 0.7); }
  }

  // ---------------------------------------------------------------- the south tower: a frame of five floors under nets
  const stw = inset(SOUTH_TAIL, 6);
  if (stw.length >= 3) {
    const st = seat(M, stw), y0 = st.y, top = y0 + GF + FL * 4;
    M.G.prism('concrete', inset(stw, -1.5), st.lo - 0.8, y0 + 0.4, 'concrete');
    bareFrame(M, stw, y0 + 0.4, top, { floor: FL, bay: 6.5, netFloors: 2, net: 'green', walled: 0 });
    // starter bars of the next floor, the crane
    const bars = M.unit('box', 'darkSteel');
    for (const e of ringEdges(stw, 8)) { const n = Math.round(e.len / 6.5); for (let j = 0; j <= n; j++) { const p = at(e, (e.len * j) / n, -0.35); M.put(bars, p[0], top, p[1], 0, 0.5, 1.6, 0.5); } }
    const cr = centreOf(stw);
    towerCrane(M, cr, y0 + 0.4, 42, { jib: 45, counter: 13, yaw: 2.4, mat: 'paintYellow' });
  }

  // ---------------------------------------------------------------- the site: offices, plant, materials, hoarding, gate
  const done = new Set<string>();
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (!f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    const cc = centreOf(f.ring);
    if ([NORTH_TOWER, CAR_PARK, SOUTH_TAIL].some((r) => insideRing(cc, inset(r, -3)))) continue;
    done.add(f.id);
    minor(C, f.ring, f.bh ?? 4, { wall: 'white' });
  }
  // the yard between the car park and the towers: batching plant, rebar, a mixer, spoil, site cabins
  const yard = (u: number, v: number): V2 => [-30 + u * east[0] + v * north[0], 5 + u * east[1] + v * north[1]];
  const by = yard(-25, -60);
  if (insideRing(by, site)) batchingPlant(M, by[0], by[1], Math.atan2(east[1], east[0]));
  const ry = yard(5, -40);
  if (insideRing(ry, site)) rebarYard(M, ry[0], ry[1], Math.atan2(east[1], east[0]), { lx: 14, lz: 8 });
  const mt = yard(-5, -22);
  if (insideRing(mt, site)) mixerTruck(M, mt[0], mt[1], Math.atan2(north[1], north[0]));
  const hp = yard(-35, -85);
  if (insideRing(hp, site)) heap(C, hp, 6, 2.6, { mat: 'sand' });
  // the hoarding round the site, grey sheet on the Radial Road front, and the gate with the project's name
  const road = ringEdges(site, 20).filter((e) => dot(e.n, north) > 0.6).sort((a, b) => b.len - a.len)[0];
  let gateP: V2 | null = null;
  if (road) {
    gateP = at(road, road.len * 0.5, -1.2);
    const yaw = -Math.atan2(road.t[1], road.t[0]), g = M.g(gateP[0], gateP[1]);
    // the gate: two beige piers and a deep beam carrying TECH BOULEVARD in teal
    for (const s of [-1, 1]) { const p = at(road, road.len * 0.5 + s * 8, -2); M.G.box('sand', p[0], g + 3.6, p[1], 1.4, 7.2, 1.4, yaw); }
    const m = at(road, road.len * 0.5, -2);
    M.G.box('sand', m[0], g + 6.6, m[1], 17.4, 1.6, 1.6, yaw);
    sign(M, 'TECH BOULEVARD', { at: at(road, road.len * 0.5, -1.18), y: g + 6.05, n: road.n, h: 0.95, mat: 'paintCyan@0.7', maxW: 15, depth: 0.08 });
    const so = at(road, road.len * 0.5 + 18, -12);
    cabins(C, so[0], so[1], yaw, 6, { wall: 'white', roof: 'roofBlue' });
  }
  hoarding(C, site, { h: 3.2, mat: 'steel', band: 'boxBlue', closed: true, gaps: gateP ? [[gateP, 8]] : [] });

  C.build(group);
  const notes = 'Brigade Tech Boulevard as it stands in November 2026 (estimated from February 2026 imagery and April 2026 Street View): the north tower topped out at thirteen levels (55 m) with blue glazing on its lower floors and nets above, its crane and hoist; the multi-level car park finished in bare concrete; the south tower\'s frame at five floors under nets and a crane; site offices, a batching plant, materials, grey hoarding and the gate with TECH BOULEVARD. The towers and car park are traced from imagery; the construction stages are estimates.';
  return { group, notes, animate: C.animate };
}

/** a ring clipped to the site by its bounding box and pulled inside it */
function clipRing(a: V2[], b: V2[]): V2[] {
  if (b.length < 3) return a;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of b) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return clipBox(a, x0, x1, z0, z1);
}

function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
