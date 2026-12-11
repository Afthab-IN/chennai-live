// Chennai Snake Park, Guindy (OSM way 344477101): India's first reptile park, founded by Romulus Whitaker in 1972 and run
// by the Chennai Snake Park Trust (formerly the Madras Snake Park Trust), beside the Children's Park inside Guindy National
// Park. Visitors see snakes in glass-fronted vivaria, open snake pits, crocodile and gharial pools behind parapet walls with
// mesh, turtles and monitor lizards, and the venom extraction show; a hall with films is passed on the way out.
//
// MAPPED (read from the record at build time): the outline; the Guindy Park Service Road w28404789 along its east side (the
//   gate faces it and the car park beyond it); no building or satellite footprint is mapped inside (the site is under a
//   dense canopy in the imagery), so every structure here is illustrated.
// ILLUSTRATED (placed relative to the mapped outline, from visitor descriptions and photographs on Wikimedia Commons and
//   Tripadvisor): the gate with the park's name in plain letters, the ticket booth, the serpentarium with its glass-fronted
//   vivaria in a shaded veranda, three round snake pits with moats and earthen pots, the crocodile and gharial pools with
//   parapet walls and mesh, the turtle pond, the monitor lizard yard, the demonstration pit with tiered seats, the exit hall
//   and the office; the reptiles themselves (numbers and poses are not data).
// Sources: OSM; Esri World Imagery (canopy); Wikimedia Commons "Guindy snake park" photographs; Tripadvisor reviews
//   (2014-2026); Wikipedia "Chennai Snake Park".
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, centreOf, ringEdges, warm } from './_campus';
import { medSite, signText, type MedSite } from './_medcampus';
import { inside } from './_airport';
import { fauna } from './_zoofauna';
import { Net, lampPost, meshCage, pool, railAlong, resample, rockPile, shadeTrees, slabWall, zooHouse, postUnit, fenceAlong } from './_zoo';

const SERVICE_ROAD = 'w28404789';
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1972);
  const { group, C, M } = S;
  const N = new Net();
  const Fa = fauna(M);
  const rand = M.rand;
  const notes: string[] = [];
  const site = S.site;
  if (site.length < 3) return { group, notes: 'No outline in the record.' };

  // the layout is placed by compass offsets (metres west and south) from the outline's north-east corner, by the gate
  const east = S.F.east, north = S.F.north, west: V2 = [-east[0], -east[1]], south: V2 = [-north[0], -north[1]];
  const ne = site.reduce((b, p) => (p[0] * (east[0] + north[0]) + p[1] * (east[1] + north[1]) > b[0] * (east[0] + north[0]) + b[1] * (east[1] + north[1]) ? p : b));
  const P = (w: number, s0: number): V2 => [ne[0] + west[0] * w + south[0] * s0, ne[1] + west[1] * w + south[1] * s0];
  const ok = (p: V2) => inside(p, site);
  const t = west, inw = west;
  const occ: V2[][] = [];
  // the front edge: the outline edge facing the service road (east), for the gate
  const road = S.byId(SERVICE_ROAD)?.line;
  const es = ringEdges(site, 10);
  const front = road
    ? es.reduce((b, e) => (dist(at(e, e.len / 2), road) < dist(at(b, b.len / 2), road) ? e : b))
    : es.reduce((b, e) => (e.n[0] * east[0] + e.n[1] * east[1] > b.n[0] * east[0] + b.n[1] * east[1] ? e : b));
  // the gate 12 m south of the corner on the front edge
  const gp0 = P(0, 12), gu = Math.max(3, Math.min(front.len - 3, (gp0[0] - front.a[0]) * front.t[0] + (gp0[1] - front.a[1]) * front.t[1]));

  // ---------------------------------------------------------------- the boundary: a low wall with railings on the road side
  const wallLine = resample([...site, site[0]], 8);
  slabWall(M, wallLine, 1.2, 0.3, 'cream', 'paintGreen');
  // ---------------------------------------------------------------- the gate and ticket booth
  gate(S, at(front, gu, -0.5), front.n, front.t);
  const tb = P(5, 5);
  if (ok(tb)) zooHouse(M, square(tb, t, 4, 3), 3.2, { wall: 'paintGreen', roof: 'tile', lit: 0.8 });

  // ---------------------------------------------------------------- the serpentarium: a long low hall with a veranda of vivaria
  const sv = [P(12, 4), P(42, 4), P(42, 12), P(12, 12)];
  if (sv.every(ok)) {
    occ.push(sv);
    const r = zooHouse(M, sv, 4.4, { wall: 'sandstone', roof: 'tile', roofMat: 'roofGreen', lit: 0.5 });
    const e = ringEdges(sv, 4).reduce((b, x) => (x.n[0] * south[0] + x.n[1] * south[1] > b.n[0] * south[0] + b.n[1] * south[1] ? x : b));
    // the glass fronts of the vivaria along the veranda, the veranda roof on posts
    for (let u = 1.2; u < e.len - 1.5; u += 2.6) M.wallQuad(warm('glassGreen'), e, u, u + 2.0, r.y0 + 0.7, r.y0 + 2.3, 0.07);
    M.wallBox('roofGreen', e, -0.5, e.len + 0.5, r.y0 + 2.9, r.y0 + 3.1, 2.6);
    const post = postUnit(M, 'offwhite');
    for (let u = 0; u <= e.len; u += 4.2) { const q = at(e, u, 2.4); M.put(post, q[0], M.g(q[0], q[1]) - 0.2, q[1], 0, 0.25, 3.2, 0.25); }
  }
  // ---------------------------------------------------------------- three snake pits: a wall, a dry moat, a mound with pots
  const pits: [V2, number][] = [[P(54, 14), 6.5], [P(71, 12), 5.5], [P(88, 10), 5.5]];
  for (const [c, r] of pits) {
    if (!ok(c)) continue;
    const ring = circle(c, r, 14);
    occ.push(ring);
    slabWall(M, resample([...ring, ring[0]], 3), 1.0, 0.35, 'granite', 'stone');
    railAlong(M, ring, { h: 0.9, lift: 1.0, step: 3, closed: true });
    pool(M, circle(c, r - 0.6, 14), { rim: 'darkGranite', lift: 0.05, island: 0.62, islandMat: 'sand' });
    // earthen pots on the mound, a dead tree to climb
    const y = M.g(c[0], c[1]) + 0.45;
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; M.G.post('terracotta', c[0] + Math.cos(a) * r * 0.32, c[1] + Math.sin(a) * r * 0.32, y, y + 0.55, 0.32, 0.22, 6); }
    M.G.beam('bronze', [c[0], y, c[1]], [c[0] + 0.4, y + 2.6, c[1] + 0.3], 0.18, 0.18);
    Fa.put('python', c[0] + 0.8, y, c[1] - 0.6, rand() * 6.3, 0.9);
  }
  // ---------------------------------------------------------------- the crocodile and gharial pools behind a parapet and mesh
  const crocs: [V2, number, number, 'croc' | 'gharial'][] = [[P(60, 36), 6, 4, 'croc'], [P(78, 25), 8, 3.5, 'gharial'], [P(93, 12), 5, 3.5, 'croc']];
  for (const [c, rx, rz, sp] of crocs) {
    if (!ok(c)) continue;
    const ang = Math.atan2(t[1], t[0]);
    const outer = ellipse(c, rx + 3, rz + 3.5, 12, ang);
    if (!outer.every(ok)) continue;
    occ.push(outer);
    slabWall(M, resample([...outer, outer[0]], 4), 1.1, 0.35, 'granite', 'stone');
    fenceAlong(M, N, outer, { h: 1.8, step: 5, closed: true });
    const wy = pool(M, ellipse(c, rx, rz, 12, ang), { rim: 'granite', lift: 0.15 });
    const bank: V2 = [c[0] + south[0] * (rz + 1.6), c[1] + south[1] * (rz + 1.6)];
    for (let k = 0; k < 2; k++) Fa.put(sp, bank[0] + t[0] * (k - 0.5) * rx * 0.8, M.g(bank[0], bank[1]), bank[1] + t[1] * (k - 0.5) * rx * 0.8, Math.atan2(inw[1], -inw[0]) + (rand() - 0.5) * 0.6);
    Fa.put(sp, c[0], wy - 0.25, c[1], Math.atan2(-t[1], t[0]));
  }
  // ---------------------------------------------------------------- the turtle pond and the monitor lizard yard
  const tp = P(24, 52);
  if (ok(tp)) {
    occ.push(ellipse(tp, 6, 4.5, 10, 0.4));
    const wy = pool(M, ellipse(tp, 5, 3.5, 10, 0.4), { rim: 'granite', lift: 0.15, island: 0.3, islandMat: 'stone' });
    for (let k = 0; k < 5; k++) Fa.put('turtle', tp[0] + (rand() - 0.5) * 6, wy + (k < 2 ? 0.45 : -0.05), tp[1] + (rand() - 0.5) * 4, rand() * 6.3);
  }
  const my = P(44, 57);
  if (ok(my)) {
    const r = square(my, t, 9, 7);
    occ.push(r);
    slabWall(M, resample([...r, r[0]], 3), 1.4, 0.3, 'granite', 'stone');
    rockPile(M, my, 3, 2.5, rand, { r0: 0.6, r1: 1.0 });
    Fa.put('monitor', my[0] + 1, M.g(my[0], my[1]), my[1], rand() * 6.3);
    Fa.put('monitor', my[0] - 2, M.g(my[0], my[1]), my[1] + 1.5, rand() * 6.3);
  }
  // ---------------------------------------------------------------- the demonstration pit with tiered seats
  const dp = P(39, 34);
  if (ok(dp)) {
    occ.push(circle(dp, 9.5, 12));
    const y = M.g(dp[0], dp[1]);
    // three rings of seats rising outwards round the sand pit
    for (let k = 0; k < 3; k++) {
      const a = circle(dp, 4.6 + k * 1.3, 16), b = circle(dp, 5.9 + k * 1.3, 16), top = y + 0.45 * (k + 1);
      if (k === 2) M.G.walls('stone', b, y - 0.5, top);
      for (let i = 0; i < 16; i++) {
        const j = (i + 1) % 16;
        M.G.quad(k % 2 ? 'concrete' : 'stone', [a[i][0], top, a[i][1]], [a[j][0], top, a[j][1]], [b[j][0], top, b[j][1]], [b[i][0], top, b[i][1]], [0, 1, 0]);
        M.G.quad('darkConcrete', [a[i][0], top - 0.45, a[i][1]], [a[j][0], top - 0.45, a[j][1]], [a[j][0], top, a[j][1]], [a[i][0], top, a[i][1]], [dp[0] - a[i][0], 0, dp[1] - a[i][1]]);
      }
    }
    M.G.prism('sand', circle(dp, 4.6, 16), y + 0.02, y + 0.12);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; M.G.post('terracotta', dp[0] + Math.cos(a) * 2.6, dp[1] + Math.sin(a) * 2.6, y + 0.1, y + 0.6, 0.28, 0.2, 6); }
    M.G.box('bronze', dp[0], y + 0.5, dp[1], 1.4, 0.8, 0.7);
    meshCage(M, N, square(dp, t, 4.6, 4.6), { h: 1.0, roof: false, step: 2.3 });
  }
  // ---------------------------------------------------------------- the exit hall (films) and the office and library by the gate
  const ex = square(P(11, 62), t, 12, 8);
  if (ex.every(ok)) zooHouse(M, ex, 5, { wall: 'cream', roof: 'tile', roofMat: 'roofRed', lit: 0.6 });
  const of = square(P(18, 21), t, 9, 7);
  occ.push(ex, of, square(tb, t, 6, 5), circle(at(front, gu, -0.5), 7, 8));
  if (of.every(ok)) zooHouse(M, of, 4.5, { wall: 'offwhite', roof: 'tile', roofMat: 'roofRed', lit: 0.6 });
  // lamps along the inner path
  for (const [u, v] of [[8, 16], [30, 16], [50, 24], [70, 22], [52, 46], [26, 40], [10, 50]] as [number, number][]) { const p = P(u, v); if (ok(p)) lampPost(M, p[0], p[1], 3.8); }

  // shade trees between the exhibits (the park is under a canopy in the imagery; the tiles leave the site bare)
  const cand: V2[] = [];
  for (let w = 4; w < 135; w += 9) for (let s0 = 3; s0 < 80; s0 += 9) cand.push(P(w + (rand() - 0.5) * 4, s0 + (rand() - 0.5) * 4));
  cand.sort(() => rand() - 0.5);
  const nt = shadeTrees(C.grove, cand, occ, site, rand, { max: 30, r0: 3.5, r1: 6, gap: 0.8 });
  C.build(group);
  N.build(group);
  notes.push(`${nt} illustrated shade trees stand between the exhibits.`);
  notes.push('Chennai Snake Park (1972): no building is mapped inside its outline, so the gate on the service road, the serpentarium with its glass vivaria, the three snake pits, the crocodile and gharial pools, the turtle pond, the monitor yard, the demonstration pit, the exit hall and the office are illustrated within the mapped outline; reptiles are illustrated.');
  void notes;
  return { group, notes: notes.join(' '), animate: (tt, k) => C.animate(tt, k) };
}

function dist(p: V2, line: V2[]): number {
  let d = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
    const s = L > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0;
    d = Math.min(d, Math.hypot(p[0] - a[0] - s * dx, p[1] - a[1] - s * dz));
  }
  return d;
}
function circle(c: V2, r: number, n: number): V2[] { return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r] as V2; }); }
function ellipse(c: V2, rx: number, rz: number, n: number, rot: number): V2[] {
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, z = Math.sin(a) * rz; return [c[0] + x * Math.cos(rot) - z * Math.sin(rot), c[1] + x * Math.sin(rot) + z * Math.cos(rot)] as V2; });
}
/** A rectangle w along t and d across, centred on c. */
function square(c: V2, t: V2, w: number, d: number): V2[] {
  const n: V2 = [-t[1], t[0]];
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + t[0] * a * w / 2 + n[0] * b * d / 2, c[1] + t[1] * a * w / 2 + n[1] * b * d / 2] as V2);
}

/** The gate on the front edge at p (n outwards): two pillars and a green beam with the park's name, gate leaves, lamps. */
function gate(S: MedSite, p: V2, n: V2, t: V2) {
  const { M, C, group } = S;
  const y = M.g(p[0], p[1]), yaw = -Math.atan2(t[1], t[0]);
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * 3.2, p[1] + t[1] * s * 3.2];
    M.G.box('cream', q[0], y + 2.0, q[1], 1.0, 4.8, 1.0, yaw);
    M.put(M.unit('box', 'lamp'), q[0], y + 4.45, q[1], 0, 0.45, 0.45, 0.45);
  }
  M.G.box('paintGreen', p[0], y + 3.85, p[1], 7.6, 1.0, 0.5, yaw);
  for (const s of [1, -1]) {
    const nn: V2 = [n[0] * s, n[1] * s];
    signText(C, group, 'CHENNAI SNAKE PARK', [p[0] + nn[0] * 0.27, p[1] + nn[1] * 0.27], y + 3.85, nn, { h: 0.5, color: '#fff6d0', maxW: 7, font: SANS, glow: 0.6 });
  }
  for (const s of [-1, 1]) { const q: V2 = [p[0] + t[0] * s * 1.4 - n[0] * 0.6, p[1] + t[1] * s * 1.4 - n[1] * 0.6]; M.G.box('darkSteel', q[0], y + 0.9, q[1], 2.6, 1.8, 0.08, yaw + s * 1.0); }
  void centreOf;
}
