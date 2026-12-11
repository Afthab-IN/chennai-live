// International Tech Park Chennai, Radial Road (ITPC Radial Road), renamed One Radial in 2026: 200 Feet Radial Road,
// Zamin Pallavaram. Built by CapitaLand as "India's first net-zero business park" (IGBC Net Zero for energy, water and
// waste; IGBC Platinum), designed by Morphogenesis, built by L&W Construction. Two identical towers of about 1.3
// million sq ft leasable each on 12.6 to 12.9 acres: three basements, a ground and ten office floors, 45 m, floor plates
// of about 100,000 sq ft round daylit central atria. Tower 1 (south) was completed in August 2023 and opened on 31
// October 2023 by Chief Minister M.K. Stalin; Tower 2 (north) was completed in September 2025. Mindspace REIT bought
// 51 per cent on 8 June 2026 (360 ONE funds hold the rest) and calls the campus One Radial.
//
// MAPPED (read from the record at build time): the site w1063644572 (suppression "inside"), a long strip running north
// from the Radial Road with the drive in its southern tail; the small footprints at the gate on the Radial Road, built
// at their measured heights as the dark gate blocks.
// TRACED (not mapped in OSM): both towers, from Esri imagery (Vantor WV03, 20 February 2026, 0.3 m) checked against the
// Google 2.5D survey of 2023 (which caught Tower 1 nearly finished), as hard-coded model-frame outlines: Tower 1 about
// 92 by 126 m, Tower 2 about 105 by 129 m, each in two offset halves (they are turned copies of one plan), with a lower
// terrace on the east side and the atrium skylight in the middle; 7 m apart. The covered walkway along the east edge
// (the architect's "shaded pedestrian spine") is traced from the same imagery.
// NOT BUILT: the 2023 satellite footprints of the construction years (sheds and the labour camp where Tower 2 now
// stands); the February 2026 imagery shows the tower and open ground in their place.
// HEIGHTS: 45 m (Morphogenesis): a 5.2 m ground floor and ten floors of 3.9 m to a 44.2 m roof, a 1.2 m parapet, plant,
// cores and the rooftop wellness terraces above.
// FROM PHOTOGRAPHS (Google Street View on the Radial Road, April 2026) AND THE ARCHITECT'S TEXT: blue-green glass curtain
// walls with laminated glass fins ("tonal variations" of the brand colours), each long face split by a recessed slot,
// landscaped refuge balconies, rooftop solar panels (imagery), at the gate two tall beige stone pylons, dark grey gate
// blocks and a dark sign wall beside a green wall, flower beds and palms along the drive.
// ILLUSTRATED: the fin rhythm and tones, the slots, the positions of the refuge balconies, rooftop plant and terraces,
// the planting. The gate wall carried CapitaLand's name in April 2026; after Mindspace's purchase it is drawn blank.
// Tenant names and logos are not drawn.
// Sources: capitaland.com news releases (July 2020 construction start; 31 October 2023 opening, net zero); morphogenesis
// .org project page (12.6 acres, 3.43 million sq ft, 45 m, ten office floors, three basements, atria, fins, refuge
// balconies, the plaza, the east spine and west service edge); daibiru.co.jp (completion dates, contractor); mindspacereit
// .com (acquisition, One Radial); properties.cityinfoservices.com (3B+G+10); Google Street View; Esri World Imagery;
// Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type MKey, type V2, at, compass, compoundWall, facade, inset, mass, ringEdges, seat,
  solar, subEdgeOf, walkway, warm,
} from './_campus';
import { core, plant, skylight } from './_modern';
import { claimed, siteRings } from './_itparks';

/** traced outlines (model frame): the two towers, their lower east terraces and their atrium skylights */
const T1: V2[] = [[-5.0, 60.8], [-17.6, -20.2], [106.9, -39.6], [121.0, 51.3], [56.8, 61.3], [55.3, 51.4]];
const T2: V2[] = [[-144.0, 52.1], [-158.6, -41.8], [-92.4, -52.1], [-88.6, -27.4], [-27.3, -36.9], [-15.0, 42.1], [-76.2, 51.7], [-77.8, 41.8]];
const T1_TERRACE: V2[] = [[36.7, -28.7], [35.0, -39.6], [59.7, -43.4], [61.4, -32.6]];
const T2_TERRACE: V2[] = [[-92.5, -26.8], [-96.4, -51.5], [-75.6, -54.7], [-71.8, -30.0]];
const T1_SKY: V2[] = [[40.3, 33.5], [33.3, -12.0], [61.9, -16.4], [69.0, 29.0]];
const T2_SKY: V2[] = [[-94.4, 26.2], [-101.8, -21.3], [-72.2, -25.9], [-64.8, 21.5]];
/** the shaded spine: from Tower 1's terrace along the east edge to the gate (model frame, imagery) */
const SPINE: V2[] = [[48, -44], [52, -59.5], [203, -59.5], [214, -45], [232, -34]];

const GF = 5.2, FL = 3.9, FLOORS = 10, PAR = 1.2;

/** the blue-green glass between the fins */
const glass: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.45, mode: 'office', floor: FL, bay: 3.0, mullion: 0,
  band: 0.5, spandrel: 'darkGlass', wall: 'darkGlass' };
const FIN_TONES: MKey[] = ['glassGreen', 'glass', 'paintCyan', 'glassGreen', 'glass'];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2023);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];

  // ---------------------------------------------------------------- the two towers
  const towers: [V2[], V2[], V2[]][] = [[T1, T1_TERRACE, T1_SKY], [T2, T2_TERRACE, T2_SKY]];
  towers.forEach(([ring, terrace, sky], k) => radialTower(C, ring, terrace, sky, k, north, east));

  // the strip between the towers: planters and trees (the plaza of the architect's plan)
  // (the centre line of the 7 m gap, between Tower 2's south face and Tower 1's north face)
  for (let t = 0.1; t < 0.95; t += 0.2) {
    const p: V2 = [-21.6 + 9.6 * t, -18 + 58 * t];
    const g = M.g(p[0], p[1]);
    M.G.box('concrete', p[0], g + 0.3, p[1], 2.8, 0.9, 6, 0.164);
    C.grove.tree(p[0], p[1], 1.8 + M.rand() * 0.5);
  }

  // ---------------------------------------------------------------- the shaded spine along the east edge
  walkway(C, SPINE, { w: 3.6, h: 3.6, roof: 'white', post: 'steel', step: 6 });

  // ---------------------------------------------------------------- the gate on the Radial Road
  const done = new Set<string>();
  const gateBlocks: V2[][] = [];
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (!f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    const c = centre(f.ring);
    // only the gate cluster in the southern tail still stands; the rest were construction sheds (see the header)
    if (c[0] < 180) continue;
    done.add(f.id);
    gateBlocks.push(f.ring);
    // the dark grey gate blocks (Street View): flat boxes with a thin coping
    const st = seat(M, f.ring), h = Math.max(2.6, f.bh ?? 4.2);
    M.G.prism('darkSteel', f.ring, st.lo - 1.0, st.y + h, 'darkConcrete');
    for (const e of ringEdges(f.ring, 0.5)) M.G.beam('steel', [e.a[0], st.y + h + 0.05, e.a[1]], [e.b[0], st.y + h + 0.05, e.b[1]], 0.25, 0.1);
  }
  // the drive's mouth: the tail's southern edge; two beige stone pylons either side of the drive, the dark sign wall
  // and the green wall on the east side, flower beds and palms along the drive
  const south: V2 = [-north[0], -north[1]];
  const tail = ringEdges(site, 20).filter((e) => dot(e.n, south) > 0.7).sort((a, b) => dot(at(b, b.len / 2), south) - dot(at(a, a.len / 2), south))[0];
  let gateMid: V2 | null = null;
  if (tail) {
    const u = tail.len / 2;
    gateMid = at(tail, u, -3);
    for (const du of [-8.5, 8.5]) {
      const p = at(tail, u + du, -5), g = M.g(p[0], p[1]);
      M.G.box('sandstone', p[0], g + 4.6, p[1], 2.4, 9.8, 2.4, -Math.atan2(tail.t[1], tail.t[0]));
      M.G.box('stone', p[0], g + 9.6, p[1], 2.7, 0.3, 2.7, -Math.atan2(tail.t[1], tail.t[0]));
    }
    // the green wall beside the dark gate block on the east side (the gate blocks are the mapped footprints)
    const eastSide = dot(tail.t, east) > 0 ? 1 : -1;
    const gw = subEdgeOf(tail, u + eastSide * 10 - 3, u + eastSide * 10 + 3);
    const gy = M.g(gw.a[0], gw.a[1]);
    M.wallBox('green', gw, 0, gw.len, gy - 0.3, gy + 4.4, 0.5, -1.2);
    // flower beds with palms along the drive up the tail
    for (let d = 14; d < 110; d += 12) {
      for (const s of [-1, 1]) {
        const p: V2 = [gateMid[0] + tail.n[0] * -d + tail.t[0] * s * 9, gateMid[1] + tail.n[1] * -d + tail.t[1] * s * 9];
        if (!insideRing(p, site)) continue;
        const g = M.g(p[0], p[1]);
        if ((d / 12) % 2 >= 1) { M.G.post('darkSteel', p[0] + tail.t[0] * s * 2, p[1] + tail.t[1] * s * 2, g - 0.3, g + 7.5, 0.1, 0.08, 5); M.G.box('lamp', p[0] + tail.t[0] * s * 1.2, g + 7.5, p[1] + tail.t[1] * s * 1.2, 1.4, 0.2, 0.4, -Math.atan2(tail.t[1], tail.t[0])); }
        M.G.box('green', p[0], g + 0.35, p[1], 2.4, 0.7, 7, -Math.atan2(tail.n[1], tail.n[0]));
        M.G.box('paintPink', p[0], g + 0.75, p[1], 1.6, 0.12, 5.6, -Math.atan2(tail.n[1], tail.n[0]));
        if ((d / 12) % 2 < 1) C.grove.palm(p[0], p[1], 6.5 + M.rand() * 2);
      }
    }
  }
  // the boundary wall, open at the gate
  compoundWall(C, site, { h: 1.8, mat: 'offwhite', closed: true, rail: true, gaps: gateMid ? [[gateMid, 9]] : [] });
  // shade trees inside the wall on the west side and round the north end
  for (const e of ringEdges(site, 30)) {
    if (dot(e.n, east) > 0.7) continue;
    for (let u = 8; u < e.len - 8; u += 16) {
      const p = at(e, u, -5);
      if (insideRing(p, inset(T1, -6)) || insideRing(p, inset(T2, -6)) || gateBlocks.some((r) => insideRing(p, inset(r, -3)))) continue;
      C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.4);
    }
  }

  C.build(group);
  const notes = 'One Radial (International Tech Park Chennai, Radial Road): both towers traced from February 2026 imagery (they are not in OSM) at 45 m, in blue-green glass behind laminated glass fins in three tones, with their atrium skylights, lower east terraces, refuge balconies, rooftop solar, plant and wellness terraces; the shaded spine along the east edge; the gate on the Radial Road with its stone pylons, dark gate blocks and the blank sign wall (CapitaLand\'s name until the 2026 sale). The 2023 construction-era footprints are not built. Fin tones, slots, balconies, plant and planting are illustrated.';
  return { group, notes, animate: C.animate };
}

/** One tower: the curtain wall behind its fins, the recessed slots and refuge balconies, the roof, terrace and atrium. */
function radialTower(C: Campus, ring: V2[], terrace: V2[], sky: V2[], k: number, north: V2, east: V2) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const roof = y0 + GF + FL * FLOORS;
  mass(M, ring, y0, roof, { facade: null, body: 'darkGlass', parapet: PAR, base, roof: 'concrete', coping: 'steel' });
  const finK = FIN_TONES.map((m) => M.unit('fin', m));
  for (const e of ringEdges(ring, 4)) {
    // the lobby storey: clear glass, lit at night, behind slim columns
    facade(M, e, y0, y0 + GF, { kind: 'curtain', glass: warm('glass'), lit: warm('glass'), share: 0.8, mode: 'retail', floor: GF, bay: 6, mullion: 0, band: 0.4, spandrel: 'steel', wall: 'darkGlass' });
    // the office floors, split on the long faces by a recessed slot with refuge balconies in it
    if (e.len > 70) {
      const m = e.len / 2;
      facade(M, subEdgeOf(e, 0, m - 2.5), y0 + GF, roof, glass);
      facade(M, subEdgeOf(e, m + 2.5, e.len), y0 + GF, roof, glass);
      M.wallQuad('black', e, m - 2.5, m + 2.5, y0 + GF, roof + PAR, -1.6);
      for (const s of [-1, 1]) M.wallBox('steel', e, m + s * 2.5 - 0.15, m + s * 2.5 + 0.15, y0 + GF, roof + PAR, 0.3, -1.6);
      // the refuge balconies: green planters across the slot on two floors
      for (const fl of [4, 8]) {
        const y = y0 + GF + fl * FL;
        M.wallBox('concrete', e, m - 2.6, m + 2.6, y - 0.2, y + 0.15, 1.5, -1.6);
        M.wallBox('grass', e, m - 2.4, m + 2.4, y + 0.15, y + 0.9, 0.9, -1.5);
      }
    } else facade(M, e, y0 + GF, roof, glass);
    // the laminated glass fins, every 1.5 m, in three tones
    const n = Math.max(1, Math.round(e.len / 1.5));
    for (let j = 1; j < n; j++) {
      const u = (e.len * j) / n;
      if (e.len > 70 && Math.abs(u - e.len / 2) < 3.2) continue;
      const p = at(e, u, 0.06);
      M.onWall(finK[(j * 7 + k * 3) % finK.length], p[0], y0 + GF, p[1], e.n, 0.06, roof - y0 - GF + PAR, 0.55);
    }
    // a projecting mass on the long faces: a two-storey box of darker glass standing a metre out
    if (e.len > 70) {
      const u0 = e.len * (k % 2 ? 0.18 : 0.68), u1 = u0 + 12, y = y0 + GF + FL * (k % 2 ? 5 : 2);
      M.wallBox('darkGlass@0.25', e, u0, u1, y, y + 2 * FL, 1.4, 0);
      M.wallBox('steel', e, u0 - 0.2, u1 + 0.2, y + 2 * FL - 0.05, y + 2 * FL + 0.35, 1.6, 0);
    }
  }
  // the lower terrace on the east side: two floors below the roof, planters and a pergola on it
  const tY = roof - 2 * FL;
  mass(M, terrace, y0, tY, { facade: null, body: 'darkGlass', parapet: 1.1, base, roof: 'concrete', coping: 'steel' });
  for (const e of ringEdges(terrace, 4)) facade(M, e, y0 + GF, tY, glass);
  for (const e of ringEdges(inset(terrace, 1.5), 6)) M.wallBox('grass', e, 0.5, e.len - 0.5, tY, tY + 0.8, 0.9, -1.0);
  // the atrium skylight
  skylight(M, sky, roof, { kind: 'pitched', rise: 2.4, glass: 'glassGreen@0.35', frame: 'steel', kerb: 0.8, kerbMat: 'concrete', rib: 3 });
  // rooftop plant on the middle third, solar panels on the end away from the other tower, a wellness terrace pergola
  const solarEnd = clipEnd(ring, k === 0 ? 1 : -1, 0.28);
  if (solarEnd.length >= 3) solar(M, inset(solarEnd, 2.5), roof + 0.15, { share: 0.9, margin: 0.5, seg: 8, row: 3.0 });
  const plantZone = clipEnd(ring, k === 0 ? -1 : 1, 0.45);
  if (plantZone.length >= 3) plant(M, inset(plantZone, 4), roof, { density: 0.45, avoid: [[centre(sky), 22]] });
  const cc = centre(ring);
  core(M, cc[0] + (k === 0 ? 34 : -34), cc[1] - 30, 9, 7, roof, 4.8, { mat: 'concrete' });
  core(M, cc[0] - (k === 0 ? 30 : -30), cc[1] + 30, 9, 7, roof, 4.8, { mat: 'concrete' });
  // the wellness terrace: a white pergola over decking on the west side of the roof
  const pg = edgesWest(ring, east);
  if (pg) {
    const u0 = pg.len * 0.3, u1 = pg.len * 0.7;
    for (let u = u0; u <= u1; u += 3) {
      const a = at(pg, u, -2), b = at(pg, u, -12);
      M.G.beam('white', [a[0], roof + 3.4, a[1]], [b[0], roof + 3.4, b[1]], 0.18, 0.4);
    }
    for (const u of [u0, (u0 + u1) / 2, u1]) for (const off of [-2, -12]) { const p = at(pg, u, off); M.G.post('white', p[0], p[1], roof, roof + 3.4, 0.15, 0.15, 6); }
    M.wallBox('sand', pg, u0, u1, roof, roof + 0.25, 12, -12.5);
  }
  void north;
}

/** the part of a ring past a fraction of its extent along the model x axis, at its +x end (s = 1) or -x end (s = -1) */
function clipEnd(ring: V2[], s: number, frac: number): V2[] {
  const xs = ring.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const cut = s > 0 ? x1 - (x1 - x0) * frac : x0 + (x1 - x0) * frac;
  const out: V2[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const ia = s > 0 ? a[0] >= cut : a[0] <= cut, ib = s > 0 ? b[0] >= cut : b[0] <= cut;
    if (ia) out.push(a);
    if (ia !== ib) { const t = (cut - a[0]) / (b[0] - a[0]); out.push([cut, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

/** the tower's longest face looking west */
function edgesWest(ring: V2[], east: V2): Edge | undefined {
  return ringEdges(ring, 30).filter((e) => e.n[0] * -east[0] + e.n[1] * -east[1] > 0.7).sort((a, b) => b.len - a.len)[0];
}

function centre(r: V2[]): V2 { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; }

function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
