// Semmozhi Poonga (OSM way 25808365), the botanical garden at the Gemini junction on Cathedral Road, opened by Chief
// Minister M. Karunanidhi on 24 November 2010 on the old Drive-In Woodlands site (7.92 acres; Rs 8 crore; consultant
// Rajendra Associates). A triangle of garden under a dense canopy: Cathedral Road on the north-east side, the Anna
// (Gemini) Flyover and its U-turn ramp on the west, the houses of Ellaiamman Colony on the south. The entrance and the
// car park are at the south-east tip on Cathedral Road; the cascade and the far end of the walks lie to the north-west.
//
// MAPPED (read from the record at build time):
//   - the outline w25808365 (compound wall with a grille on the road sides, a plain wall on the houses' side); the gates
//     where the drive w211752320 and the forecourt path w459808178 meet the outline;
//   - every building and satellite footprint the tiles leave to the model, on its footprint at its measured height: the
//     Ticket Counter w459736098, the cafe w459808175, the hall w459809125, the long arcade o4ba01b6f (built as the bonsai
//     court's brick arcade), the kiosks o52378d44 and oeea66263, the two-wheeler shed ob7e819ef in the car park;
//   - the two ponds the tiles draw: the long pond w459809120 along the flyover (its rim, and the cascade at its north tip)
//     and the lobed duck pond w459809124 at the north end (its rim and a footbridge over its waist);
//   - the footpaths w459808177, w459808176, w459808178, w459809121, w459809122, w459809123 (lamps and benches along
//     them) and the small ring path w459810756, taken as the walk round the main fountain.
// FROM REFERENCES: the vertical-garden arch at the entrance forecourt, 22 ft long and 14 ft high, and a 10 ft green wall
//   (Wikipedia, gopal.e.news 2011); the bamboo entrance with the name on top (varunl 2010, Madras Inherited); the official
//   Tamil name (OSM name:ta, Tamil Wikipedia); the waterfall styled on Courtallam, the duck pond and the stream (Tamil
//   Wikipedia); a large fountain with smaller ones round it, coloured lights at night (Destination Infinity 2011, Tamil
//   Wikipedia); exposed-brick rectangular arches round the bonsai seating, about 90 bonsai (Wikipedia, Madras Inherited);
//   the butterfly-shaped butterfly garden beside the cascade, fenced (Wikipedia); the amphitheatre at the rear with
//   concrete benches (Wikipedia); a children's play area (OSM point n2296751330, placed by its model-frame position).
// ILLUSTRATED: the gate, wall and name-board forms (the real board's lettering and colours were not verified), the arch's
//   frame, the cascade rocks, the fountain's jets, the amphitheatre's place and size, the butterfly beds, the planting
//   beds, palms and topiary at the entrance, lamps, benches, geese and cars. The garden's trees are the city's illustrated
//   trees, not this model's.
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery (canopy, clearings); Wikipedia "Semmozhi Poonga" (rev. Sep
//   2026); Tamil Wikipedia; blogs 2010-2011 (varunl, gopal.e.news, Destination Infinity, Red Ripe Tomatoes); Madras
//   Inherited; DT Next 2023-2025 (renovation, flower shows); LiveChennai Jan 2025 (hours).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { type MKey, type V2, at, centreOf, ringArea, ringEdges } from './_campus';
import { medSite, gateOn, signText, carRow } from './_medcampus';
import { boundary } from './_univ';
import { bed, topiary } from './_planting';
import { inside } from './_airport';
import { Net, canopyWalk, lineDist, playground, pointAlong, lineLength, zooHouse } from './_zoo';
import { fauna } from './_zoofauna';
import { Fountain, amphitheatre, archTunnel, benchesAlong, cascade, flatGeo, footbridge, grille, hedgeAlong, lampsAlong, nearLines, rim, shrubs } from './_leisure';

const ID = {
  LONG: 'w459809120', DUCK: 'w459809124', LOOP: 'w459810756', DRIVE: 'w211752320', FORE: 'w459808178', MAIN: 'w459808177',
  TICKET: 'w459736098', CAFE: 'w459808175', HALL: 'w459809125',
  ARCADE: 'o4ba01b6f-64cb-46', KIOSK: 'o52378d44-135a-4d', SHED: 'ob7e819ef-c09e-4a', HUT: 'oeea66263-a926-43',
};
/** the children's play area, OSM node n2296751330 (not in the record), in the model frame */
const PLAY: V2 = [-0.6, 31.5];
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 2010);
  const { group, C, M } = S;
  const rand = M.rand, notes: string[] = [];
  const site = S.site;
  const paths = S.kit.features(lm, (f) => f.k === 'path' && !!f.l && f.id !== ID.LOOP).map((f) => f.line!).filter((l) => l.length >= 2);
  const loop = S.byId(ID.LOOP)?.line;
  const longPond = S.byId(ID.LONG)?.ring, duck = S.byId(ID.DUCK)?.ring;
  const waters = [longPond, duck].filter((r): r is V2[] => !!r);
  const inWater = (p: V2, pad = 0) => waters.some((w) => inside(p, w) || (pad > 0 && lineDist(p, [...w, w[0]]) < pad));
  const taken: V2[][] = [];
  const free = (p: V2, pad = 2) => !inWater(p, pad) && !taken.some((r) => inside(p, r)) && inside(p, site);

  // ================================================================ the compound and the gates
  const drive = gateOn(S, [ID.DRIVE], null, 0.4);
  const fore = S.byId(ID.FORE)?.line;
  const gaps: [V2, number][] = [];
  if (drive) gaps.push([drive.p, 4.5]);
  // the drive leaves again 12 m along the road (its exit lane), and the forecourt path meets the road twice
  const exitP = crossOut(S.byId(ID.DRIVE)?.line, site, true);
  if (exitP) gaps.push([exitP, 4]);
  const foreGates: V2[] = [];
  if (fore && fore.length >= 2) for (const end of [fore[0], fore[fore.length - 1]]) {
    const e = nearestEdge(site, end);
    if (e) { const q = projectOn(e.a, e.b, end); foreGates.push(q); gaps.push([q, 2.6]); }
  }
  // road sides get a low wall and a grille, the houses' side a plain wall
  const roadSide = (n: V2) => n[1] > 0.45 || n[0] > 0.55;
  const N = new Net(0x1f3326, 0.32);
  const inGap = (p: V2) => gaps.some(([g, r]) => Math.hypot(p[0] - g[0], p[1] - g[1]) < r + 0.3);
  for (const e of ringEdges(site, 0.5)) {
    const line: V2[] = [e.a, e.b];
    if (roadSide(e.n)) {
      boundary(M, line, 0.75, { mat: 'cream', cop: 'stone', t: 0.35, gaps, step: 20 });
      // the iron grille on the low wall, broken at the gates
      const runs: V2[][] = [];
      let cur: V2[] = [];
      const k = Math.max(1, Math.ceil(e.len / 1.2));
      for (let j = 0; j <= k; j++) {
        const p = at(e, (e.len * j) / k);
        if (inGap(p)) { if (cur.length > 1) runs.push(cur); cur = []; } else cur.push(p);
      }
      if (cur.length > 1) runs.push(cur);
      for (const r of runs) grille(M, N, [r[0], r[r.length - 1]], 1.3, { lift: 0.75, step: 2.4, mat: 'paintGreen' });
    } else boundary(M, line, 2.1, { mat: 'cream', cop: 'stone', t: 0.3, gaps, step: 25 });
  }
  // gate piers at every opening
  for (const [p, r] of gaps) {
    const e = nearestEdge(site, p);
    if (!e) continue;
    for (const s of [-1, 1]) {
      const q = at(e, Math.max(0, Math.min(e.len, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1] + s * r)), 0);
      const y = M.g(q[0], q[1]);
      M.G.box('granite', q[0], y + 0.8, q[1], 0.9, 2.8, 0.9, -Math.atan2(e.t[1], e.t[0]));
      M.G.box('stone', q[0], y + 2.3, q[1], 1.1, 0.25, 1.1, -Math.atan2(e.t[1], e.t[0]));
      M.put(M.unit('box', 'lamp', false), q[0], y + 2.42, q[1], 0, 0.45, 0.5, 0.45);
    }
  }

  // ================================================================ the entrance: green wall with the name, the arch, the forecourt
  let nameDone = false;
  if (foreGates.length === 2) {
    const [g0, g1] = foreGates[0][0] < foreGates[1][0] ? foreGates : [foreGates[1], foreGates[0]];
    const e = nearestEdge(site, g0)!;
    const L = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]);
    if (L > 14) {
      // a planted green wall 3 m high on the frontage between the two pedestrian gates, in a bamboo frame
      const a: V2 = [g0[0] + e.t[0] * 3.6 - e.n[0] * 1.1, g0[1] + e.t[1] * 3.6 - e.n[1] * 1.1];
      const b: V2 = [g1[0] - e.t[0] * 3.6 - e.n[0] * 1.1, g1[1] - e.t[1] * 3.6 - e.n[1] * 1.1];
      const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
      M.G.beam('green', [a[0], ya + 1.3, a[1]], [b[0], yb + 1.3, b[1]], 0.9, 3.4);
      // flowering pockets on both faces
      const LL = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let k = 0; k < Math.floor(LL / 1.2); k++) for (const s of [1, -1]) {
        const u = 0.6 + k * 1.2, p: V2 = [a[0] + e.t[0] * u + e.n[0] * s * 0.47, a[1] + e.t[1] * u + e.n[1] * s * 0.47];
        const col: MKey = (['paintPink', 'paintYellow', 'paintOrange', 'white'] as MKey[])[(k + (s > 0 ? 0 : 2)) % 4];
        M.G.box(col, p[0], ya + 0.6 + ((k * 7) % 5) * 0.45, p[1], 0.7, 0.35, 0.08, -Math.atan2(e.t[1], e.t[0]));
      }
      for (const u of [0, LL]) { const p: V2 = [a[0] + e.t[0] * u, a[1] + e.t[1] * u]; M.G.post('bronze', p[0], p[1], ya - 0.4, ya + 4.6, 0.18, 0.18, 6); }
      M.G.beam('bronze', [a[0], ya + 3.15, a[1]], [b[0], yb + 3.15, b[1]], 1.1, 0.22);
      // the name in letters standing on the wall's bamboo coping (both faces): Tamil on top, English on the green below
      const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], ym = M.g(mid[0], mid[1]);
      M.G.beam('bronze', [a[0] + e.t[0] * 2.5, ym + 3.32, a[1] + e.t[1] * 2.5], [b[0] - e.t[0] * 2.5, ym + 3.32, b[1] - e.t[1] * 2.5], 0.16, 0.12);
      for (const s of [1, -1]) {
        const n: V2 = [e.n[0] * s, e.n[1] * s];
        signText(C, group, lm.name_ta || 'செம்மொழிப் பூங்கா', [mid[0] + n[0] * 0.02, mid[1] + n[1] * 0.02], ym + 4.15, n, { h: 1.9, color: '#f2c14e', maxW: LL - 3, glow: 0.75 });
        signText(C, group, 'SEMMOZHI POONGA', [mid[0] + n[0] * 0.47, mid[1] + n[1] * 0.47], ym + 2.35, n, { h: 0.85, color: '#fff6dc', maxW: LL - 5, glow: 0.6, font: SANS });
      }
      nameDone = true;
    }
  }
  // the vertical-garden arch over the first stretch of the walk in (22 ft long, 14 ft high), and a stone name pillar
  const main = S.byId(ID.MAIN)?.line;
  if (main && main.length >= 3) {
    const L = lineLength(main);
    const s0 = Math.min(5, L * 0.05);
    const p0 = pointAlong(main, s0).p, p1 = pointAlong(main, s0 + 6.7).p;
    archTunnel(M, [p0, p1], 3.6, 4.3, 5, { hoop: 'bronze', leaf: 'green', cover: 0.85 });
    const pm = pointAlong(main, s0 + 3.35);
    taken.push(circle(pm.p, 4));
    // the pillar beside the walk, with the Tamil name cut in
    const side: V2 = [-pm.t[1], pm.t[0]];
    const pp: V2 = [pm.p[0] + side[0] * 4.5 + pm.t[0] * 6, pm.p[1] + side[1] * 4.5 + pm.t[1] * 6], yp = M.g(pp[0], pp[1]);
    const face: V2 = [-pm.t[0], -pm.t[1]];
    M.G.box('granite', pp[0], yp - 0.1, pp[1], 2.0, 0.8, 1.4, Math.atan2(face[0], face[1]));
    M.G.box('darkGranite', pp[0], yp + 1.75, pp[1], 1.2, 3.0, 0.7, Math.atan2(face[0], face[1]));
    signText(C, group, lm.name_ta || 'செம்மொழிப் பூங்கா', [pp[0] + face[0] * 0.36, pp[1] + face[1] * 0.36], yp + 2.0, face, { h: 0.3, color: '#e8c35a', maxW: 1.1, glow: 0.4 });
    // palms along the walk in, topiary and flower beds on the forecourt (the palm court and the entrance beds)
    for (let s = s0 + 9; s < Math.min(L, s0 + 46); s += 7.5) {
      const q = pointAlong(main, s), nn: V2 = [-q.t[1], q.t[0]];
      for (const sd of [1, -1]) { const p: V2 = [q.p[0] + nn[0] * sd * 3.2, q.p[1] + nn[1] * sd * 3.2]; if (free(p)) C.grove.palm(p[0], p[1], 7.5 + rand() * 2.5); }
    }
    const tops: V2[] = [];
    for (let s = s0 + 8; s < Math.min(L, s0 + 30); s += 3.75) {
      const q = pointAlong(main, s), nn: V2 = [-q.t[1], q.t[0]];
      for (const sd of [1, -1]) tops.push([q.p[0] + nn[0] * sd * 1.9, q.p[1] + nn[1] * sd * 1.9]);
    }
    topiary(C.P, 'green', S.kit, lm, tops.filter((p) => free(p, 1)), 0.55);
    for (let s = s0 + 8; s < Math.min(L, s0 + 30); s += 9) {
      const q = pointAlong(main, s), nn: V2 = [-q.t[1], q.t[0]];
      for (const sd of [1, -1]) {
        const c: V2 = [q.p[0] + nn[0] * sd * 5.6, q.p[1] + nn[1] * sd * 5.6];
        if (!free(c, 3)) continue;
        const r = ellipse(c, 2.6, 1.3, 10, Math.atan2(q.t[1], q.t[0]));
        bed(C.P, (['paintPink', 'paintYellow', 'paintOrange', 'paintViolet'] as MatName[])[Math.floor(rand() * 4)], S.kit, lm, r, 0.35);
      }
    }
  }
  if (nameDone) notes.push('The name in Tamil and English on a bamboo-framed board over the green wall on the Cathedral Road frontage (its lettering and colours are illustrated), the vertical-garden arch and a granite name pillar at the forecourt.');

  // ================================================================ the mapped buildings
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    const ring = b.ring!, h = S.hOf(b, 4);
    taken.push(ring);
    nb++;
    if (b.id === ID.TICKET) { zooHouse(M, ring, Math.min(h, 3.4), { wall: 'cream', roof: 'tile', roofMat: 'roofGreen', lit: 0.9, door: 'darkGlass' }); continue; }
    if (b.id === ID.CAFE) { cafe(S, ring, Math.min(h, 4.8)); continue; }
    if (b.id === ID.ARCADE) { brickArcade(S, ring); continue; }
    if (b.id === ID.SHED) { canopyWalk(M, ring, 3.2, { roof: 'roofBlue', col: 'darkSteel', step: 4.5 }); continue; }
    if (b.id === ID.HALL) { zooHouse(M, ring, Math.min(h, 5.5), { wall: 'cream', roof: 'tile', roofMat: 'terracotta', lit: 0.5 }); continue; }
    zooHouse(M, ring, Math.min(h, 4.2), { wall: 'cream', roof: 'tile', roofMat: 'roofRed', lit: 0.4 });
  }
  notes.push(`${nb} mapped buildings and footprints on their outlines at their measured heights (kept low where the 2.5D height reads the canopy over a kiosk).`);

  // ================================================================ water: the long pond and its cascade, the duck pond
  if (longPond && longPond.length >= 4) {
    rim(M, longPond, 0.4, { mat: 'boulder', w: 0.6 });
    // the cascade at the pond's north tip, the water falling back along the pond
    const tip = longPond.reduce((b, p) => (p[0] > b[0] ? p : b), longPond[0]);
    const next = longPond.reduce((b, p) => (Math.hypot(p[0] - tip[0], p[1] - tip[1]) > 15 && Math.hypot(p[0] - tip[0], p[1] - tip[1]) < 35 && p[0] < b[0] + 100 ? p : b), tip);
    const dl = Math.hypot(next[0] - tip[0], next[1] - tip[1]) || 1;
    const dir: V2 = [(next[0] - tip[0]) / dl, (next[1] - tip[1]) / dl];
    const c: V2 = [tip[0] - dir[0] * 1.5, tip[1] - dir[1] * 1.5];
    cascade(M, c, dir, 9, 4.8, rand);
    taken.push(circle(c, 7));
    notes.push('The rock cascade (styled on Courtallam) at the north tip of the long pond along the flyover; its rocks and falls are illustrated.');
    // reeds and lilies along the pond's inner edge
    const reeds: V2[] = [];
    for (let i = 0; i < longPond.length; i += 2) { const p = longPond[i], q = centreOf(longPond); reeds.push([p[0] + (q[0] - p[0]) * 0.08, p[1] + (q[1] - p[1]) * 0.08]); }
    shrubs(M, reeds, rand, { r0: 0.5, r1: 0.9, h: 0.9, mats: ['grass', 'paintGreen'] });
  }
  if (duck && duck.length >= 6) {
    rim(M, duck, 0.35, { mat: 'granite', top: 'stone' });
    // a footbridge over the waist between the two lobes (where the pond is narrowest across its middle)
    const w = waist(duck);
    if (w) footbridge(M, w[0], w[1], { w: 2.0, rise: 0.9, deck: 'bronze', rail: 'paintMaroon', lift: 0.4 });
    // geese on the water
    const F = fauna(M), c = centreOf(duck);
    for (let k = 0; k < 7; k++) {
      const p: V2 = [c[0] + (rand() - 0.5) * 30, c[1] + (rand() - 0.5) * 14];
      if (inside(p, duck)) F.put('pelican', p[0], M.g(p[0], p[1]) - 0.12, p[1], rand() * 6.3, 0.42);
    }
  }

  // ================================================================ the fountain in its ring path
  const show = new Fountain(3, 0.06);
  if (loop && loop.length >= 5) {
    const c = centreOf(loop), r = Math.max(2.5, Math.min(6, lineLength(loop) / (2 * Math.PI) - 1.6)), y = M.g(c[0], c[1]);
    M.G.post('granite', c[0], c[1], y - 0.5, y + 0.55, r, r + 0.15, 20);
    M.G.post('water', c[0], c[1], y + 0.55, y + 0.57, r - 0.35, r - 0.35, 20);
    M.G.post('stone', c[0], c[1], y + 0.55, y + 1.4, 0.9, 1.1, 10);
    show.jet(c[0], y + 1.4, c[1], 7.5, 0.9, 0);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; show.jet(c[0] + Math.cos(a) * r * 0.62, y + 0.57, c[1] + Math.sin(a) * r * 0.62, 2.6, 0.6, 1 + (k % 2)); }
    taken.push(circle(c, r + 2));
    notes.push('The main fountain on the ring path w459810756: a granite basin, a 7.5 m central jet and eight small jets that light up in changing colours at night (jets illustrated).');
  }

  // ================================================================ the amphitheatre, the butterfly garden, the bonsai court, play area
  const amphiC: V2 = [40, 22];
  if (inside(amphiC, site) && nearLines(amphiC, paths) > 8) {
    amphitheatre(M, amphiC, norm([1, 0.55]), { r0: 4.5, r1: 11, rows: 6, arc: (150 * Math.PI) / 180, rise: 0.42, seat: 'concrete', riser: 'stone', stage: 4.2, stageMat: 'stone' });
    // ferns along the top row
    const fern: V2[] = [];
    for (let k = 0; k <= 12; k++) { const a = Math.atan2(0.55, 1) - (75 * Math.PI) / 180 + ((150 * Math.PI) / 180) * (k / 12); fern.push([amphiC[0] + Math.cos(a) * 12, amphiC[1] + Math.sin(a) * 12]); }
    shrubs(M, fern, rand, { r0: 0.7, r1: 1.0, h: 0.7, mats: ['paintGreen', 'grass'] });
    taken.push(circle(amphiC, 12.5));
  }
  const bfly: V2 = [78, -1];
  if (inside(bfly, site) && !inWater(bfly, 5)) {
    butterflyBed(S, bfly, 0.6, 11);
    taken.push(circle(bfly, 7));
  }
  if (inside(PLAY, site)) {
    const pr = ellipse(PLAY, 9, 7, 10, 0.3);
    playground(M, pr, rand, 6);
    taken.push(pr);
  }
  notes.push('The amphitheatre at the rear, the butterfly-shaped butterfly garden by the cascade and the play area are placed from descriptions (their exact places and sizes are not mapped).');

  // ================================================================ lamps, benches, the car park
  const nl = lampsAlong(M, paths, { step: 24, off: 1.6, head: 'lantern', h: 3.8, post: 'darkSteel', avoid: (p) => !free(p, 1.2) });
  benchesAlong(M, paths, { step: 34, off: 1.9, mat: 'bronze', avoid: (p) => !free(p, 1.5) });
  const dl = S.byId(ID.DRIVE)?.line;
  if (dl && dl.length >= 3) {
    const inner = dl.filter((p) => inside(p, site));
    for (let i = 0; i + 1 < inner.length; i++) {
      const a = inner[i], b = inner[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 12) continue;
      const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], nn: V2 = [-t[1], t[0]];
      for (const s of [1, -1]) {
        const off = 5.2 * s;
        carRow(M, [a[0] + nn[0] * off + t[0] * 6, a[1] + nn[1] * off + t[1] * 6], [b[0] + nn[0] * off - t[0] * 6, b[1] + nn[1] * off - t[1] * 6], [-nn[0] * s, -nn[1] * s], { share: 0.55 });
      }
    }
  }
  notes.push(`${nl} park lamps along the mapped footpaths, lit at night; the garden closes at 7.30 pm.`);

  C.build(group);
  N.build(group);
  show.build(group);
  notes.unshift('Semmozhi Poonga, the botanical garden at the Gemini junction: the green-wall entrance with the name on Cathedral Road, the vertical-garden arch, the ponds with the Courtallam-style cascade and the duck pond, the fountain, the bonsai arcade, the amphitheatre and the butterfly garden under the city\'s trees.');
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); show.animate(t, k); } };
}

// ==================================================================================================== parts

type Site = ReturnType<typeof medSite>;

function cafe(S: Site, ring: V2[], h: number) {
  const M = S.M;
  zooHouse(M, ring, h, { wall: 'sand', roof: 'tile', roofMat: 'terracotta', lit: 0.85, door: 'darkGlass', trim: 'bronze' });
  // umbrellas and tables on the long side facing the garden
  const es = ringEdges(ring, 2).sort((a, b) => b.len - a.len);
  const e = es[0];
  if (!e) return;
  for (let k = 0; k < 3; k++) {
    const p = at(e, e.len * (0.2 + k * 0.3), 3.2), y = M.g(p[0], p[1]);
    M.G.post('darkSteel', p[0], p[1], y, y + 2.3, 0.05, 0.05, 4);
    M.G.post(k % 2 ? 'paintMaroon' : 'cream', p[0], p[1], y + 2.0, y + 2.55, 1.5, 0.05, 8);
    M.G.post('bronze', p[0], p[1], y, y + 0.75, 0.55, 0.55, 8);
  }
}

/** The bonsai court: an arcade of exposed-brick rectangular arches on the mapped footprint, bonsai on plinths before it. */
function brickArcade(S: Site, ring: V2[]) {
  const M = S.M;
  const es = ringEdges(ring, 0.5).sort((a, b) => b.len - a.len);
  const e = es[0];
  if (!e) return;
  const depth = Math.min(4.2, ringArea(ring) / e.len), y = Math.max(...ring.map(([x, z]) => M.g(x, z))), top = y + 3.6;
  const n = Math.max(3, Math.round(e.len / 2.6));
  const pier = M.unit('box', 'brick');
  for (let k = 0; k <= n; k++) for (const v of [-0.25, -depth + 0.25]) {
    const p = at(e, (e.len * k) / n, v);
    M.put(pier, p[0], y - 0.5, p[1], -Math.atan2(e.t[1], e.t[0]), 0.55, top - y + 0.5, 0.45);
  }
  for (const v of [-0.25, -depth + 0.25]) {
    const a = at(e, -0.2, v), b = at(e, e.len + 0.2, v);
    M.G.beam('brick', [a[0], top - 0.35, a[1]], [b[0], top - 0.35, b[1]], 0.5, 0.7);
  }
  const mid0 = at(e, -0.3, -depth / 2), mid1 = at(e, e.len + 0.3, -depth / 2);
  M.G.beam('concrete', [mid0[0], top + 0.1, mid0[1]], [mid1[0], top + 0.1, mid1[1]], depth + 0.6, 0.22);
  M.G.beam('green', [mid0[0], top + 0.32, mid0[1]], [mid1[0], top + 0.32, mid1[1]], depth - 0.4, 0.25);
  // bonsai on low plinths along the front (the outward side of the longest edge)
  const pot = M.unit('box', 'terracotta');
  const crown = M.custom('leisure:bonsai', 'green', () => flatGeo(new THREE.IcosahedronGeometry(1, 0).scale(1, 0.55, 1)));
  for (let k = 0; k < Math.floor(e.len / 1.6); k++) {
    const p = at(e, 0.8 + k * 1.6, 1.6), g = M.g(p[0], p[1]);
    M.G.box('stone', p[0], g + 0.3, p[1], 1.0, 0.8, 0.8, -Math.atan2(e.t[1], e.t[0]));
    M.put(pot, p[0], g + 0.7, p[1], 0, 0.5, 0.3, 0.5);
    M.put(crown, p[0], g + 1.35, p[1], k * 1.3, 0.45 + (k % 3) * 0.12, 0.45, 0.45 + ((k + 1) % 3) * 0.1);
  }
}

/** A butterfly-shaped flower garden: four wing beds in bright colours round a stone body, a low fence round it. */
function butterflyBed(S: Site, c: V2, ang: number, span: number) {
  const M = S.M, ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u: number, v: number): V2 => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  const wing = (sx: number, sy: number, big: number) => {
    const pts: V2[] = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      pts.push(P(sx * (span * 0.27 * big + Math.cos(a) * span * 0.22 * big), sy * (span * 0.16 * big + Math.sin(a) * span * 0.14 * big)));
    }
    return pts;
  };
  bed(S.C.P, 'paintOrange', S.kit, S.lm, wing(1, 1, 1), 0.4);
  bed(S.C.P, 'paintOrange', S.kit, S.lm, wing(-1, 1, 1), 0.4);
  bed(S.C.P, 'paintYellow', S.kit, S.lm, wing(1, -1, 0.78), 0.4);
  bed(S.C.P, 'paintYellow', S.kit, S.lm, wing(-1, -1, 0.78), 0.4);
  const y = M.g(c[0], c[1]);
  M.G.beam('darkGranite', [P(0, -span * 0.3)[0], y + 0.4, P(0, -span * 0.3)[1]], [P(0, span * 0.32)[0], y + 0.4, P(0, span * 0.32)[1]], 0.7, 0.9);
  // the stone butterfly sculpture at the head of the garden
  const h = P(0, span * 0.42);
  M.G.box('sandstone', h[0], y + 0.9, h[1], 0.5, 1.8, 0.5, -ang);
  for (const s of [-1, 1]) M.G.add('sandstone', flatGeo(new THREE.IcosahedronGeometry(0.8, 0).scale(1.2, 0.9, 0.15).rotateZ(s * 0.5).rotateY(-ang).translate(h[0] + ca * s * 0.8, y + 1.9, h[1] + sa * s * 0.8)));
  // a low fence round it
  const ringF = ellipse(c, span * 0.62, span * 0.48, 18, ang);
  for (let k = 0; k < ringF.length; k++) {
    const a = ringF[k], b = ringF[(k + 1) % ringF.length];
    M.G.beam('paintGreen', [a[0], M.g(a[0], a[1]) + 0.8, a[1]], [b[0], M.g(b[0], b[1]) + 0.8, b[1]], 0.06, 0.06);
    M.G.post('paintGreen', a[0], a[1], M.g(a[0], a[1]) - 0.2, M.g(a[0], a[1]) + 0.9, 0.05, 0.05, 4);
  }
  hedgeAlong(M, [P(-span * 0.62, -span * 0.48), P(span * 0.62, -span * 0.48)], 0.7, 0.6, 'green');
}

// ==================================================================================================== geometry

function norm(v: V2): V2 { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
function circle(c: V2, r: number, n = 12): V2[] { return ellipse(c, r, r, n, 0); }
function ellipse(c: V2, rx: number, rz: number, n: number, rot: number): V2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, z = Math.sin(a) * rz;
    return [c[0] + x * Math.cos(rot) - z * Math.sin(rot), c[1] + x * Math.sin(rot) + z * Math.cos(rot)] as V2;
  });
}
function projectOn(a: V2, b: V2, p: V2): V2 {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L));
  return [a[0] + dx * t, a[1] + dz * t];
}
function nearestEdge(ring: V2[], p: V2) {
  let best = null as ReturnType<typeof ringEdges>[number] | null, bd = Infinity;
  for (const e of ringEdges(ring, 0.5)) { const d = lineDist(p, [e.a, e.b]); if (d < bd) { bd = d; best = e; } }
  return best;
}
/** Where a mapped line crosses the ring on its way out (the last crossing when last), or null. */
function crossOut(line: V2[] | undefined, ring: V2[], last: boolean): V2 | null {
  if (!line || line.length < 2) return null;
  const hits: V2[] = [];
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    if (inside(a, ring) === inside(b, ring)) continue;
    for (const e of ringEdges(ring, 0.05)) {
      const r: V2 = [b[0] - a[0], b[1] - a[1]], q: V2 = [e.b[0] - e.a[0], e.b[1] - e.a[1]];
      const den = r[0] * q[1] - r[1] * q[0];
      if (Math.abs(den) < 1e-9) continue;
      const t = ((e.a[0] - a[0]) * q[1] - (e.a[1] - a[1]) * q[0]) / den, u = ((e.a[0] - a[0]) * r[1] - (e.a[1] - a[1]) * r[0]) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) { hits.push([a[0] + r[0] * t, a[1] + r[1] * t]); break; }
    }
  }
  if (hits.length < 2) return null;
  return last ? hits[hits.length - 1] : hits[0];
}
/** The narrowest crossing of a lobed pond near its middle: two points on opposite banks, or null. */
function waist(ring: V2[]): [V2, V2] | null {
  const c = centreOf(ring);
  let best: [V2, V2] | null = null, bd = Infinity;
  for (let i = 0; i < ring.length; i++) for (let j = i + 3; j < ring.length; j++) {
    if (j - i > ring.length - 3) continue;
    const a = ring[i], b = ring[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (d < 4 || Math.hypot(m[0] - c[0], m[1] - c[1]) > 9 || !inside(m, ring)) continue;
    if (d < bd) { bd = d; best = [a, b]; }
  }
  if (!best) return null;
  const [a, b] = best, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  return [[a[0] - t[0] * 1.5, a[1] - t[1] * 1.5], [b[0] + t[0] * 1.5, b[1] + t[1] * 1.5]];
}
