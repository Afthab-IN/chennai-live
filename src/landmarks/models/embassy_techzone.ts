// Embassy Splendid TechZone (ESTZ), Velan Nagar, on the 200 Feet Radial Road at Zamin Pallavaram: an IT SEZ of about
// 26 acres begun in 2016 by Embassy Group with the landowners (SNP Infrastructure), in Embassy REIT since 2024. 5.1
// million sq ft in all: 3.1 completed and 2.0 under development (30 September 2026). Its blocks are three basements, a
// ground and nine floors: Block 2 "Beryl" and Block 3 "Coral" (2019), Block 9 "Sapphire" (LEED Gold, 2023) and Block 10
// (occupancy certificate late 2025) on the Radial Road, Block 4 (early 2026) and Block 1 (delivered July to September
// 2026, about 6.45 lakh sq ft for Cognizant); a food court and a utility block; Blocks 5 to 8 (2.0 million sq ft) under
// construction by B L Kashyap since December 2025, due by December 2029.
//
// MAPPED (read from the record at build time): the site w1409128291 (suppression "inside"); the six office blocks on
// their OSM footprints: w1063644586, w1063644587, w1063644590 and w1063644589 (complete by 2023), w1063644591 and
// w1546317205 (still rising in the 2023 survey, complete now); the food court w1063644588 and the utility block
// w354741368 at their 2.5D heights; the small buildings the tiles leave to the model. Which block number each footprint
// carries is inferred from areas, dates and the 2023 survey (see the notes); OSM names none.
// HEIGHT CORRECTION: the 2.5D reads 41.6 to 55.8 m over four identical ground-and-nine blocks and missed the two that
// were still rising, so all six are built from the published floors: a 6 m double-height lobby, nine floors of 4.4 m,
// the parapet and crown to 48.4 m.
// CONSTRUCTION (November 2026, the owner's rule: as it stands): Blocks 5 to 8 on the cleared east part of the site.
// Esri imagery of 20 February 2026 shows a regular grid of footing pits there; their state in November 2026 is not
// published, so the four footprints are illustrated at foundation and ground-floor stage with two tower cranes, a
// batching plant, site offices and hoarding. The 2023 satellite footprints in that area (sheds) are not built.
// FROM PHOTOGRAPHS (Wikimedia Commons, March 2020; Embassy REIT gallery, 2026; Google Street View on the Radial Road,
// April 2026) AND ESRI IMAGERY: blue reflective glass curtain walls with close vertical fins on the long faces, a white
// and dark grey service core with small windows on the ends, dark glass lobbies under slab canopies, solar panels on
// several roofs, landscaped courts; at the entrance on the Radial Road a dark grey wall with the park's name.
// ILLUSTRATED: the fin spacing, the core positions, the canopies, the courts and planting; the name wall follows the
// developer's 2026 entrance photograph (EMBASSY SPLENDID TECHZONE in white letters on dark grey), drawn as a low wall
// as the April 2026 Street View shows it, not the larger portal of that photograph. Tenant names are not drawn.
// Sources: embassyofficeparks.com ESTZ page (areas, dates, food court, solar); Embassy Group press release, June 2016;
// Embassy REIT FY26 management discussion (Blocks 10, 4, 1 and 5 to 8); webindia123.com, 30 December 2025 (B L
// Kashyap); BNY and Fiserv addresses (Coral, Beryl); GBIG (Sapphire, LEED Gold); properties.cityinfoservices.com and
// daftar.com listings (3B+G+9); environmentclearance.nic.in ToR, 2017 (utility block); Wikimedia Commons; Google Street
// View; Esri World Imagery; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, centreOf, compass, compoundWall, court, facade, inset, office, ringEdges, seat,
  sign, solar, warm,
} from './_campus';
import { canopy, plant } from './_modern';
import { cabins, claimed, excavator, heap, hoarding, rest, siteRings } from './_itparks';
import { bareFrame, batchingPlant, mixerTruck, rebarYard, towerCrane } from './_towersres';
import { clipBox } from './_airport';

const BLOCKS = ['w1063644586', 'w1063644587', 'w1063644590', 'w1063644589', 'w1063644591', 'w1546317205'];
const ID = { FOOD: 'w1063644588', UTILITY: 'w354741368' };
const LOBBY = 6.0, FL = 4.4, FLOORS = 9, TOP = 48.4;
/** the cleared east part where Blocks 5 to 8 are being built (model frame, from the imagery; clipped to the site) */
const WORKS: V2[] = [[45, -182], [170, -182], [170, 80], [12, 80], [12, -108], [45, -108]];

/** blue reflective glass, the close fins drawn separately */
const blue: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.45, mode: 'office', floor: FL, bay: 4.5, mullion: 0,
  band: 0.55, spandrel: 'darkGlass', wall: 'darkGlass' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2019);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
  const done = new Set<string>();
  const notes: string[] = [];
  const blocks: V2[][] = [];
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };

  // ---------------------------------------------------------------- the six office blocks
  BLOCKS.forEach((id, k) => {
    const r = ring(id);
    if (!r) { notes.push(`${id} not in the record.`); return; }
    done.add(id);
    blocks.push(r);
    estzBlock(C, r, k, north);
  });

  // ---------------------------------------------------------------- the food court and the utility block
  const rf = ring(ID.FOOD);
  if (rf) {
    done.add(ID.FOOD); blocks.push(rf);
    const h = kit.feature(lm, ID.FOOD)?.bh ?? 14.8;
    const r = office(C, rf, h, { skin: { kind: 'curtain', glass: warm('glass'), lit: warm('glass'), share: 0.8, mode: 'retail', floor: 4.6, bay: 3.5, mullion: 0, band: 0.9, spandrel: 'offwhite', wall: 'offwhite' },
      wall: 'offwhite', lobby: 0, parapet: 1.1, plant: 0.3, core: false });
    // a deep white canopy round the ground floor (the dining terraces)
    for (const e of ringEdges(rf, 15)) canopy(M, e, 1, e.len - 1, r.y0 + 4.2, 3.5, { mat: 'white', fascia: 'white', fasciaH: 0.5, posts: true, postMat: 'steel', t: 0.35 });
  }
  const ru = ring(ID.UTILITY);
  if (ru) {
    done.add(ID.UTILITY); blocks.push(ru);
    const h = kit.feature(lm, ID.UTILITY)?.bh ?? 21.1;
    const r = office(C, ru, h - 4.5, { skin: { kind: 'louvred', wall: 'darkConcrete', frame: 'steel', floor: 5 }, wall: 'concrete', lobby: 0, parapet: 1.0, plant: 0, core: false, roof: 'darkConcrete' });
    plant(M, inset(ru, 2.5), r.roof, { density: 0.8, kinds: ['tower', 'tower', 'chiller'] });
  }

  // ---------------------------------------------------------------- Blocks 5 to 8: the construction site
  const works = clipRing(WORKS, site);
  const isWorks = (p: V2) => works.length >= 3 && insideRing(p, works);
  if (works.length >= 3) constructionSite(C, works, north, east);

  // ---------------------------------------------------------------- every other building (not the sheds in the works)
  rest(C, kit, lm, done, (rg) => claimed(sites, rg) && !isWorks(centreOf(rg)), { wall: 'offwhite' });

  // ---------------------------------------------------------------- grounds: courts, the name wall, the wall, palms
  // landscaped courts between the finished blocks (the 2026 master plan upgrade): one between 586 and 587, one west of 590
  const r586 = ring('w1063644586'), r587 = ring('w1063644587'), r590 = ring('w1063644590');
  if (r586 && r587) {
    const a = centreOf(r586), b = centreOf(r587);
    const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    court(C, [[m[0] - 30, m[1] - 6], [m[0] + 26, m[1] - 6], [m[0] + 26, m[1] + 6], [m[0] - 30, m[1] + 6]], { paths: 2.5, trees: 0.4, palms: 0.3, hedge: true });
  }
  // the entrance on the Radial Road: the dark name wall beside the drive west of block 590
  const road = ringEdges(site, 60).filter((e) => dot(e.n, [-north[0], -north[1]]) > 0.8).sort((p, q) => q.len - p.len)[0];
  let gate: V2 | null = null;
  if (road && r590) {
    // the drive runs just west of block 590: the point of the road edge nearest 590's west side
    const c590 = centreOf(r590);
    let best = 0, bd = Infinity;
    for (let u = 0; u < road.len; u += 1) { const p = at(road, u); const d = Math.abs(dot([p[0] - c590[0], p[1] - c590[1]], east) + 42); if (d < bd) { bd = d; best = u; } }
    gate = at(road, best, -2);
    const wallAt = at(road, best - 32, -4);
    const yaw = -Math.atan2(road.t[1], road.t[0]), g = M.g(wallAt[0], wallAt[1]);
    M.G.box('darkSteel', wallAt[0] - road.n[0] * 0.5, g + 1.6, wallAt[1] - road.n[1] * 0.5, 22, 4.2, 1.0, yaw);
    M.G.box('black', wallAt[0] - road.n[0] * 0.5, g - 0.3, wallAt[1] - road.n[1] * 0.5, 23, 0.6, 1.8, yaw);
    sign(M, 'EMBASSY SPLENDID TECHZONE', { at: [wallAt[0] + road.n[0] * 0.02, wallAt[1] + road.n[1] * 0.02], y: g + 2.3, n: road.n, h: 0.9, mat: 'white@0.9', maxW: 20, depth: 0.08 });
    // booths and barriers on the drive
    for (const s of [-1, 1]) {
      const p = at(road, best + s * 5, -10), gp = M.g(p[0], p[1]);
      M.G.box('darkSteel', p[0], gp + 0.5, p[1], 0.3, 1.1, 0.3);
      const q = at(road, best + s * 1.4, -10);
      M.G.beam('stripeRed', [p[0], gp + 1.0, p[1]], [q[0], gp + 1.0, q[1]], 0.1, 0.1);
    }
  }
  compoundWall(C, site, { h: 2.0, mat: 'offwhite', closed: true, rail: false, step: 14, gaps: gate ? [[gate, 9]] : [] });
  // palms along the Radial Road, shade trees elsewhere inside the wall (not in the works)
  for (const e of ringEdges(site, 25)) {
    const front = dot(e.n, [-north[0], -north[1]]) > 0.8;
    for (let u = 8; u < e.len - 8; u += front ? 14 : 22) {
      const p = at(e, u, -4.5);
      if (isWorks(p) || blocks.some((r) => insideRing(p, inset(r, -4)))) continue;
      if (gate && Math.hypot(p[0] - gate[0], p[1] - gate[1]) < 14) continue;
      if (front) C.grove.palm(p[0], p[1], 7 + M.rand() * 2); else C.grove.tree(p[0], p[1], 3.2 + M.rand() * 1.4);
    }
  }

  C.build(group);
  notes.unshift('Embassy Splendid TechZone: the six finished office blocks on their OSM footprints at 48.4 m (a ground and nine floors; the 2.5D is uneven here) in blue reflective glass with close vertical fins, white and grey service cores and dark glass lobbies, the food court and the utility block, and Blocks 5 to 8 as a construction site at foundation stage (illustrated: the November 2026 stage is not published). The EMBASSY SPLENDID TECHZONE name wall at the Radial Road entrance, courts and planting. Fins, cores, canopies and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * An ESTZ block: blue glass with close vertical fins on the long faces, flat banded glass on the ends with a white and
 * dark grey service core standing proud on one of them, a double-height dark glass lobby under a slab canopy, a crown
 * band, plant and solar panels.
 */
function estzBlock(C: Campus, ring: V2[], k: number, north: V2) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y;
  const roofH = LOBBY + FLOORS * FL;
  const longest = ringEdges(ring, 10).sort((a, b) => b.len - a.len)[0];
  const fin = M.unit('fin', 'steel');
  const r = office(C, ring, roofH + 1.2, {
    skin: blue, wall: 'darkGlass', lobby: 0, parapet: 1.2, plant: 0.12, crown: { kind: 'band', h: TOP - roofH - 1.2, mat: 'steel' },
    core: { w: 9, d: 6, h: 3.6, mat: 'concrete' },
    compose: (e, ya, yb) => {
      // the double-height lobby in dark glass (lit at night), the office floors above it
      facade(M, e, ya, ya + LOBBY, { kind: 'curtain', glass: 'darkGlass', lit: warm('glass'), share: 0.7, mode: 'retail', floor: LOBBY, bay: 6, mullion: 0, band: 0.4, spandrel: 'black', wall: 'darkGlass' });
      ya += LOBBY;
      facade(M, e, ya, yb, blue);
      // fins every 1.2 m on the long faces (parallel to the longest edge)
      const along = Math.abs(e.t[0] * longest.t[0] + e.t[1] * longest.t[1]) > 0.8;
      if (along && e.len > 20) {
        const n = Math.round(e.len / 1.5);
        for (let j = 1; j < n; j++) { const p = at(e, (e.len * j) / n, 0.06); M.onWall(fin, p[0], ya, p[1], e.n, 0.1, yb - ya + 1.2, 0.45); }
      }
      return true;
    },
  });
  // the service core on one end face: a white strip and a dark grey strip, standing 1.5 m proud, with small windows
  const ends = ringEdges(ring, 10).filter((e) => Math.abs(e.t[0] * longest.t[0] + e.t[1] * longest.t[1]) < 0.4).sort((a, b) => b.len - a.len);
  const ef = ends[k % 2] ?? ends[0];
  if (ef) {
    const u = ef.len * (k % 3 === 0 ? 0.3 : 0.7);
    M.wallBox('white', ef, u - 5.5, u, y0, r.roof + 3.2, 1.6, 0);
    M.wallBox('darkSteel', ef, u, u + 4.5, y0, r.roof + 3.6, 1.6, 0);
    const win = M.unit('proud', 'darkGlass');
    for (let y = y0 + LOBBY + 1.0; y < r.roof - 1; y += FL) {
      for (const du of [-4.2, -1.6]) { const p = at(ef, u + du, 1.6); M.onWall(win, p[0], y, p[1], ef.n, 1.0, 1.4, 0.05); }
      const p = at(ef, u + 2.2, 1.6); M.onWall(win, p[0], y, p[1], ef.n, 0.6, 2.4, 0.05);
    }
  }
  // the lobby canopy on the longest face that looks most to the south (the drives run on the south sides)
  const lf = ringEdges(ring, 25).sort((a, b) => (b.n[0] * -north[0] + b.n[1] * -north[1]) - (a.n[0] * -north[0] + a.n[1] * -north[1]))[0];
  if (lf) canopy(M, lf, lf.len / 2 - 9, lf.len / 2 + 9, y0 + LOBBY + 0.3, 6.5, { mat: 'darkSteel', fascia: 'black', fasciaH: 0.8, posts: false, ties: true, postMat: 'steel', t: 0.45 });
  if (k % 2 === 0) solar(M, inset(ring, 6), r.roof + 0.15, { share: 0.55, margin: 1, seg: 8 });
}

/** Blocks 5 to 8 at foundation stage: four footprints, two with a ground storey of bare frame, cranes and the site. */
function constructionSite(C: Campus, works: V2[], north: V2, east: V2) {
  const M = C.M;
  hoarding(C, works, { h: 3.0, mat: 'boxBlue', band: 'white', closed: true });
  // the four blocks on a 2 x 2 grid in the works, aligned to the works' long side and spread over its extent
  const longE = ringEdges(works, 20).sort((a, b) => b.len - a.len)[0];
  const t = longE.t, n: V2 = [-t[1], t[0]];
  const c = centreOf(works);
  const P = (u: number, v: number): V2 => [c[0] + t[0] * u + n[0] * v, c[1] + t[1] * u + n[1] * v];
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const p of works) {
    const u = (p[0] - c[0]) * t[0] + (p[1] - c[1]) * t[1], v = (p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1];
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
  }
  const box = (a0: number, a1: number, b0: number, b1: number): V2[] => [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
  const du = (u1 - u0 - 36) / 2, dv = (v1 - v0 - 30) / 2;
  const fps: V2[][] = [];
  for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const a0 = u0 + 12 + a * (du + 12), b0 = v0 + 10 + b * (dv + 10);
    fps.push(box(a0, a0 + du, b0, b0 + dv));
  }
  fps.forEach((fp, k) => {
    // keep the part of the footprint inside the works (the works is not a rectangle)
    if (!fp.some((p) => insideRing(p, works))) return;
    const g = seat(M, fp).y;
    // the raft: a concrete slab; two blocks have the columns and first slab edge of their ground storey up, under
    // formwork, the other two show their starter bars
    M.G.prism('concrete', fp, g - 0.6, g + 0.5, 'concrete');
    if (k === 0 || k === 3) bareFrame(M, inset(fp, 0.5), g + 0.5, g + 0.5 + LOBBY, { floor: LOBBY, bay: 9, netFloors: 0, open: true, walled: 0 });
    else {
      const bars = M.unit('box', 'darkSteel');
      for (let a = 0.06; a < 0.97; a += 0.12) for (let b = 0.06; b < 0.97; b += 0.12) {
        const p: V2 = [fp[0][0] + (fp[1][0] - fp[0][0]) * a + (fp[3][0] - fp[0][0]) * b, fp[0][1] + (fp[1][1] - fp[0][1]) * a + (fp[3][1] - fp[0][1]) * b];
        M.put(bars, p[0], g + 0.5, p[1], 0, 0.6, 1.8, 0.6);
      }
    }
  });
  // two tower cranes between the blocks, a batching plant, site offices, a rebar yard, plant and trucks
  const yaw = Math.atan2(t[1], t[0]);
  const cr1 = P(u0 + 12 + du + 6, v0 + 10 + dv * 0.5), cr2 = P(u0 + 12 + du + 6, v0 + 20 + dv * 1.5);
  towerCrane(M, cr1, M.g(cr1[0], cr1[1]) + 0.5, 46, { jib: 50, counter: 14, yaw: yaw + 0.5, mat: 'paintYellow' });
  towerCrane(M, cr2, M.g(cr2[0], cr2[1]) + 0.5, 42, { jib: 45, counter: 13, yaw: yaw + 2.6, mat: 'paintYellow' });
  const bp = P(u1 - 10, v0 + 5);
  if (insideRing(bp, works)) batchingPlant(M, bp[0], bp[1], yaw);
  const so = P(u0 + 8, v1 - 6);
  if (insideRing(so, works)) cabins(C, so[0], so[1], -yaw, 6, { wall: 'white', roof: 'roofBlue' });
  const ry = P(u0 + 12 + du + 6, v0 + 15 + dv);
  rebarYard(M, ry[0], ry[1], yaw, { lx: 16, lz: 9 });
  for (const [a, b, s] of [[0.3, 0.5, 0.4], [0.75, 0.5, 2.2]] as [number, number, number][]) { const p = P(u0 + (u1 - u0) * a, v0 + 10 + dv + 5 * b); excavator(C, p[0], p[1], yaw + s, { reach: 5.5 }); }
  const mt = P(u0 + (u1 - u0) * 0.55, v0 + 15 + dv); mixerTruck(M, mt[0], mt[1], yaw);
  heap(C, P(u1 - 8, v1 - 10), 6, 3, { mat: 'sand' });
  void north; void east;
}

/** a ring clipped to another (both model frame), by clipping the first against the second's bounding box, then
 * keeping the points inside the second; good enough for the convex-ish works area */
function clipRing(a: V2[], b: V2[]): V2[] {
  if (b.length < 3) return a;
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of b) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const c = clipBox(a, x0, x1, z0, z1);
  const inner = inset(b, 3);
  return c.map((p) => (insideRing(p, inner) ? p : nearestInside(p, inner)));
}
function nearestInside(p: V2, ring: V2[]): V2 {
  let best = p, bd = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L));
    const q: V2 = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}

function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
