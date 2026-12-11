// Madras Crocodile Bank (OSM way 224684383), Vadanemmeli on the East Coast Road near Mamallapuram: founded in 1976 by
// Romulus Whitaker with one pond and 20 mugger crocodiles, now the Madras Crocodile Bank Trust and Centre for Herpetology,
// a casuarina and neem grove between the ECR and the beach holding about 1,800 crocodilians of 17 species, the gharials
// with an underwater view, turtles and tortoises, Komodo dragons since 2018 and the Irula snake catchers' co-operative.
//
// MAPPED (read from the record at build time): the outline; every satellite footprint the tiles leave to the model, on
//   its footprint at its measured height (the ticket office and shop by the gate, toilets, the keepers' and research
//   buildings at the beach end); the footways w390482642 (the loop round the big mugger pond), w390482752, w390482644 and
//   the entrance footway w224684385 from the ECR, which fixes the gate.
// FROM PHOTOGRAPHS (Wikimedia Commons, Madras Crocodile Bank Trust category; 2018 to 2019): the gate, a white steel arch
//   with a sunburst over red posts with CROCODILE BANK in red letters along it, the beige board MADRAS CROCODILE BANK /
//   CENTRE FOR HERPETOLOGY on the terracotta wall beside it, the ticket office under a red tiled roof; the pens, round and
//   oval, walled in rubble stone about a metre high with a black railing on top, on white sand with green ponds under the
//   trees; red-brick buildings with tiled roofs.
// ILLUSTRATED: the pens' number, sizes and places (set along the mapped footways and round the loop), the big mugger
//   pond, the gharial pool and its underwater gallery, the turtle pond, tortoise yard, Komodo enclosure and the Irula
//   co-operative's snake pit with its earthenware pots, the boundary wall, and every animal (numbers and poses are not data).
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery (tree cover); Wikimedia Commons photographs; The News Minute
//   (6 Feb 2018); A Social Nomad (2015).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, at, centreOf, ringArea, ringEdges } from './_campus';
import { medSite, signText, type MedSite } from './_medcampus';
import { board } from './_univ';
import { inside } from './_airport';
import { fauna, type Species } from './_zoofauna';
import { avenue, lampPost, lineDist, lineLength, pointAlong, pool, railAlong, resample, rockPile, rod, shadeTrees, slabWall, zooHouse, postUnit } from './_zoo';

const ID = { ENTRY: 'w224684385', LOOP: 'w390482642', WEST: 'w390482752', LINK: 'w390482644' };
const SANS = 'Arial, Helvetica, sans-serif';
const POND: MKey = 'glassGreen';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1976);
  const { group, C, M } = S;
  const Fa = fauna(M);
  const rand = M.rand;
  const notes: string[] = [];
  const site = S.site;
  if (site.length < 3) return { group, notes: 'No outline in the record.' };
  const paths = [ID.LOOP, ID.WEST, ID.LINK, ID.ENTRY].map((id) => S.byId(id)?.line).filter((l): l is V2[] => !!l && l.length >= 2);
  const nearPath = (p: V2) => Math.min(...paths.map((l) => lineDist(p, l)));
  const blds = S.blds.map((b) => b.ring!);
  const free = (ring: V2[], pad = 2) => ring.every((p) => inside(p, site)) && !blds.some((b) => b.some((q) => inside(q, ring)) || inside(centreOf(b), ring))
    && ring.every((p) => nearPath(p) > pad);
  const placed: V2[][] = [];
  const clear = (ring: V2[]) => !placed.some((r) => r.some((q) => inside(q, ring)) || ring.some((q) => inside(q, r)));

  // ================================================================ the big mugger pond inside the footway loop
  const loop = S.byId(ID.LOOP)?.line;
  if (loop && loop.length >= 6) {
    const inner = loop.slice(2, 8);
    const c = centreOf(inner);
    const big = blob(c, 26, 9, 12, angleOf(loop[2], loop[4]));
    if (big.every((p) => inside(p, site))) {
      placed.push(big);
      const wall = blob(c, 31, 13, 14, angleOf(loop[2], loop[4]));
      penWall(S, wall);
      sandFloor(S, wall);
      const wy = pool(M, big, { rim: 'weathered', water: POND, lift: 0.2, island: 0.35, islandMat: 'sand' });
      // the muggers: basking on the banks and the island, a few in the water
      for (let k = 0; k < 22; k++) {
        const a = rand() * Math.PI * 2, f = k < 14 ? 1.12 + rand() * 0.15 : k < 18 ? 0.2 + rand() * 0.12 : 0.6 + rand() * 0.3;
        const p: V2 = [c[0] + Math.cos(a) * 26 * f * 0.95, c[1] + Math.sin(a) * 9 * f * 0.95];
        const y = k < 14 ? M.g(p[0], p[1]) + 0.05 : k < 18 ? wy + 0.35 : wy - 0.25;
        Fa.put('croc', p[0], y, p[1], rand() * 6.3, 0.75 + rand() * 0.4);
      }
    }
  }

  // ================================================================ round and oval pens along the footways
  const kinds: { sp: Species; n: number; r: [number, number]; wall?: number }[] = [
    { sp: 'croc', n: 6, r: [8, 6] }, { sp: 'saltie', n: 2, r: [9, 7], wall: 1.6 }, { sp: 'croc', n: 5, r: [7, 5] },
    { sp: 'gharial', n: 3, r: [12, 4.5] }, { sp: 'croc', n: 4, r: [6.5, 5] }, { sp: 'saltie', n: 2, r: [8, 6], wall: 1.6 },
    { sp: 'croc', n: 5, r: [7.5, 6] }, { sp: 'croc', n: 3, r: [6, 4.5] }, { sp: 'komodo', n: 1, r: [6, 5], wall: 1.8 },
    { sp: 'croc', n: 4, r: [7, 5] }, { sp: 'croc', n: 4, r: [6, 5] }, { sp: 'gharial', n: 2, r: [10, 4] },
  ];
  let ki = 0, npen = 0;
  for (const line of paths.slice(0, 3)) {
    const L = lineLength(line);
    for (let s0 = 10; s0 < L - 6 && ki < kinds.length * 2; s0 += 19) {
      const { p, t } = pointAlong(line, s0);
      for (const side of [1, -1]) {
        const k = kinds[ki % kinds.length];
        const off = k.r[1] + 4.5;
        const c: V2 = [p[0] - t[1] * side * off, p[1] + t[0] * side * off];
        const ring = blob(c, k.r[0], k.r[1], 12, Math.atan2(t[1], t[0]));
        const wallR = blob(c, k.r[0] + 1.5, k.r[1] + 1.5, 12, Math.atan2(t[1], t[0]));
        if (!free(wallR, 1.5) || !clear(wallR)) continue;
        placed.push(wallR);
        pen(S, ring, wallR, k.sp, k.n, k.wall ?? 1.0, [-(-t[1] * side), -(t[0] * side)]);
        ki++; npen++;
        break;
      }
    }
  }
  notes.push(`${npen} walled pens and the big mugger pond are set along the mapped footways (illustrated).`);

  // ================================================================ by the entrance: turtles, tortoises, the snake pit
  const west = S.byId(ID.WEST)?.line;
  if (west && west.length >= 3) {
    const c = centreOf(west.slice(0, 4));
    const tp = blob([c[0] + 10, c[1] - 6], 6, 4, 10, 0.3);
    if (tp.every((p) => inside(p, site)) && clear(tp)) {
      placed.push(tp);
      slabWall(M, resample([...blob([c[0] + 10, c[1] - 6], 8, 6, 12, 0.3), blob([c[0] + 10, c[1] - 6], 8, 6, 12, 0.3)[0]], 3), 0.7, 0.35, 'weathered', 'stone');
      const wy = pool(M, tp, { rim: 'weathered', water: POND, lift: 0.15, island: 0.3, islandMat: 'stone' });
      for (let k = 0; k < 6; k++) Fa.put('turtle', c[0] + 10 + (rand() - 0.5) * 7, wy + (k < 2 ? 0.45 : -0.05), c[1] - 6 + (rand() - 0.5) * 5, rand() * 6.3);
    }
    const ty = blob([c[0] - 4, c[1] + 8], 6, 5, 10, 0);
    if (ty.every((p) => inside(p, site)) && clear(ty)) {
      placed.push(ty);
      slabWall(M, resample([...ty, ty[0]], 3), 0.6, 0.35, 'weathered', 'stone');
      sandFloor(S, ty);
      for (let k = 0; k < 5; k++) Fa.put('tortoise', c[0] - 4 + (rand() - 0.5) * 7, M.g(c[0], c[1]) + 0.1, c[1] + 8 + (rand() - 0.5) * 6, rand() * 6.3);
    }
  }
  // the Irula snake catchers' pit by the entrance: a low round wall, rows of earthenware pots, a thatched shed
  const entry = S.byId(ID.ENTRY)?.line;
  if (entry && entry.length >= 2) {
    const e1 = entry[entry.length - 1], d = dirOf(entry[0], e1);
    const c: V2 = [e1[0] + d[0] * 8 - d[1] * 14, e1[1] + d[1] * 8 + d[0] * 14];
    const ring = blob(c, 6, 6, 12, 0);
    if (ring.every((p) => inside(p, site)) && clear(ring)) {
      placed.push(ring);
      slabWall(M, resample([...ring, ring[0]], 3), 0.9, 0.3, 'brick', 'stone');
      const y = M.g(c[0], c[1]);
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; M.G.post('terracotta', c[0] + Math.cos(a) * 3.6, c[1] + Math.sin(a) * 3.6, y, y + 0.6, 0.32, 0.2, 6); }
      Fa.put('python', c[0], y, c[1], 0, 0.8);
      const sh: V2[] = [[c[0] + 6.5, c[1] - 3], [c[0] + 11, c[1] - 3], [c[0] + 11, c[1] + 3], [c[0] + 6.5, c[1] + 3]];
      if (sh.every((p) => inside(p, site))) zooHouse(M, sh, 3.2, { wall: 'brick', roof: 'tile', roofMat: 'sand', lit: 0.2 });
    }
  }

  // ================================================================ the buildings
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    nb++;
    const h = S.hOf(b, 4), A = ringArea(b.ring!);
    // brick and washed walls under red tiles, as in the photographs; small sheds keep under 4.5 m (the 2.5D heights
    // of the smallest read the canopy over them)
    zooHouse(M, b.ring!, A < 60 ? Math.min(h, 4.4) : h, { wall: nb % 2 ? 'brick' : 'cream', roof: 'tile', roofMat: 'roofRed', lit: 0.4 });
  }
  notes.push(`${nb} mapped footprints as brick and washed buildings under red tiles at their measured heights.`);

  // ================================================================ the boundary and the gate on the ECR
  gate(S, notes);

  // ================================================================ the grove: a neem in each pen, avenues, and trees across the site
  // (the croc bank stands in a dense grove in the imagery; the tiles draw no trees here)
  for (const r of placed) { const c = centreOf(r), rr = Math.sqrt(ringArea(r) / Math.PI); if (rr > 7) C.grove.tree(c[0] + rr * 0.45, c[1] - rr * 0.3, 4 + rand() * 1.5, 9); }
  const cand: V2[] = paths.flatMap((l) => avenue(l, 12, 4.5));
  const grid: V2[] = [];
  for (let x = -170; x < 170; x += 11) for (let z = -55; z < 60; z += 11) grid.push([x + (rand() - 0.5) * 6, z + (rand() - 0.5) * 6]);
  grid.sort(() => rand() - 0.5);
  const entryPt = S.byId(ID.ENTRY)?.line?.[0];
  const okTree = (p: V2) => nearPath(p) > 3.2 && (!entryPt || Math.hypot(p[0] - entryPt[0], p[1] - entryPt[1]) > 22);
  const nt = shadeTrees(C.grove, [...cand.filter((_, i) => i % 2 === 0), ...grid].filter(okTree), [...placed, ...blds], site, rand, { max: 85, r0: 3.2, r1: 5.5, gap: 0.5 });
  notes.push(`${nt} illustrated shade trees in and round the pens.`);
  for (let i = 0; i < paths.length; i++) for (let s0 = 8; s0 < lineLength(paths[i]); s0 += 26) { const { p, t } = pointAlong(paths[i], s0); const q: V2 = [p[0] - t[1] * 2.2, p[1] + t[0] * 2.2]; if (inside(q, site)) lampPost(M, q[0], q[1], 3.6); }

  C.build(group);
  notes.unshift('Madras Crocodile Bank (1976): the arched gate with CROCODILE BANK in red letters on the ECR, the big mugger pond in the loop of the mapped footway, rubble-walled pens with railings, green ponds and white sand along the footways, the gharial and saltwater crocodile pens, the turtle pond, tortoise yard, Komodo enclosure and the Irula co-operative\'s snake pit.');
  notes.push('Crocodilians and other animals are illustrated.');
  return { group, notes: notes.join(' '), animate: (t, k) => C.animate(t, k) };
}

function dirOf(a: V2, b: V2): V2 { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }
function angleOf(a: V2, b: V2): number { return Math.atan2(b[1] - a[1], b[0] - a[0]); }
/** A smooth irregular oval (a pen or pond outline) of half axes rx, rz round c, turned by rot. */
function blob(c: V2, rx: number, rz: number, n: number, rot: number): V2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = 1 + 0.06 * Math.sin(a * 3 + rx);
    const x = Math.cos(a) * rx * k, z = Math.sin(a) * rz * k;
    return [c[0] + x * Math.cos(rot) - z * Math.sin(rot), c[1] + x * Math.sin(rot) + z * Math.cos(rot)] as V2;
  });
}

/** The pen wall: rubble stone about a metre high (wall metres) with a black railing on top. */
function penWall(S: MedSite, ring: V2[], wall = 1.0) {
  slabWall(S.M, resample([...ring, ring[0]], 3.5), wall, 0.45, 'weathered', 'stone');
  railAlong(S.M, ring, { h: 1.0, lift: wall, step: 4, closed: true, mat: 'black' });
}

/** A white sand floor inside a pen, a hand's breadth above the ground (the ground itself is the tiles'). */
function sandFloor(S: MedSite, ring: V2[]) {
  const M = S.M;
  let lo = Infinity, hi = -Infinity;
  for (const [x, z] of ring) { const y = M.g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  M.G.walls('sand', ring, lo - 0.3, hi + 0.08);
  M.G.cap('sand', ring, hi + 0.08, 1);
}

/** One pen: its wall and railing, white sand, a green pond towards the visitors, a neem stump, the animals basking. */
function pen(S: MedSite, ring: V2[], wallR: V2[], sp: Species, n: number, wall: number, towardPath: V2) {
  const M = S.M, Fa = fauna(M), rand = M.rand;
  penWall(S, wallR, wall);
  sandFloor(S, ring);
  const c = centreOf(ring);
  const pc: V2 = [c[0] + towardPath[0] * 1.8, c[1] + towardPath[1] * 1.8];
  const rr = Math.sqrt(ringArea(ring) / Math.PI);
  const pr = blob(pc, sp === 'gharial' ? rr * 1.1 : rr * 0.55, sp === 'gharial' ? rr * 0.35 : rr * 0.38, 10, Math.atan2(towardPath[0], -towardPath[1]));
  const wy = pr.every((p) => inside(p, ring)) ? pool(M, pr, { rim: 'weathered', water: POND, lift: 0.22 }) : M.g(c[0], c[1]);
  const back: V2 = [c[0] - towardPath[0] * rr * 0.5, c[1] - towardPath[1] * rr * 0.5];
  if (sp === 'komodo') { rockPile(M, back, 3, 2, rand, { r0: 0.6, r1: 1.1 }); }
  const s = sp === 'croc' ? 0.85 : 1;
  for (let k = 0; k < n; k++) {
    const inWater = k === n - 1 && n > 2;
    const a = rand() * Math.PI * 2, d = rr * (0.25 + rand() * 0.3);
    const p: V2 = inWater ? pc : [back[0] + Math.cos(a) * d * 0.6, back[1] + Math.sin(a) * d * 0.6];
    Fa.put(sp, p[0], inWater ? wy - 0.25 : M.g(p[0], p[1]) + 0.1, p[1], rand() * 6.3, s * (0.85 + rand() * 0.25));
  }
}

/**
 * The gate where the entrance footway meets the outline on the ECR: two red posts, a white steel arch with a sunburst and
 * CROCODILE BANK in red letters along it, the IN and OUT leaves, the beige board on the terracotta wall to the left,
 * the boundary wall along the whole outline.
 */
function gate(S: MedSite, notes: string[]) {
  const { M, C, group } = S;
  const site = S.site, entry = S.byId(ID.ENTRY)?.line;
  let gp: V2 | null = null, n: V2 = [-1, 0], t: V2 = [0, 1];
  if (entry) {
    const p0 = entry[0];
    let bd = Infinity;
    for (const e of ringEdges(site, 3)) {
      const u = Math.max(3, Math.min(e.len - 3, (p0[0] - e.a[0]) * e.t[0] + (p0[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(q[0] - p0[0], q[1] - p0[1]);
      if (d < bd) { bd = d; gp = at(e, u, -0.5); n = e.n; t = e.t; }
    }
    if (bd > 20) gp = null;
  }
  // the boundary wall, open at the gate: terracotta-washed on the ECR side, plain elsewhere
  const front = (a: V2, b: V2) => { const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; return gp ? Math.hypot(mx - gp[0], mz - gp[1]) < 70 : false; };
  const ring = [...site, site[0]];
  for (let i = 0; i + 1 < ring.length; i++) {
    const pts = resample([ring[i], ring[i + 1]], 10).filter((p) => !gp || Math.hypot(p[0] - gp[0], p[1] - gp[1]) > 5.2);
    // split where the gate gap removed points
    let run: V2[] = [];
    for (let k = 0; k < pts.length; k++) {
      if (k > 0 && Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) > 10.5) { if (run.length > 1) slabWall(M, run, 2.2, 0.3, front(ring[i], ring[i + 1]) ? 'terracotta' : 'cream', 'stone'); run = []; }
      run.push(pts[k]);
    }
    if (run.length > 1) slabWall(M, run, 2.2, 0.3, front(ring[i], ring[i + 1]) ? 'terracotta' : 'cream', 'stone');
  }
  if (!gp) { notes.push('The entrance footway is not in the record: the gate is left out.'); return; }
  const y = M.g(gp[0], gp[1]), yaw = -Math.atan2(t[1], t[0]);
  const Q = (u: number, v = 0): V2 => [gp![0] + t[0] * u + n[0] * v, gp![1] + t[1] * u + n[1] * v];
  // the red posts and the white arch with its sunburst
  const R = 2.3, hp = 2.6;
  for (const s of [-1, 1]) { const p = Q(s * R); M.G.box('paintMaroon', p[0], y + hp / 2 - 0.2, p[1], 0.5, hp + 0.4, 0.5, yaw); }
  const arc: [number, number, number][] = [];
  for (let k = 0; k <= 12; k++) { const a = Math.PI - (k / 12) * Math.PI, p = Q(Math.cos(a) * R); arc.push([p[0], y + hp + Math.sin(a) * R * 0.85, p[1]]); }
  for (let k = 0; k < 12; k++) rod(M, 'white', arc[k], arc[k + 1], 0.12);
  const hub = Q(0);
  for (let k = 1; k < 12; k += 2) rod(M, 'white', [hub[0], y + hp + 0.1, hub[1]], arc[k], 0.05);
  rod(M, 'white', [Q(-R)[0], y + hp, Q(-R)[1]], [Q(R)[0], y + hp, Q(R)[1]], 0.1);
  for (const s of [1, -1]) {
    const nn: V2 = [n[0] * s, n[1] * s], b = Q(0, s * 0.12);
    signText(C, group, 'CROCODILE BANK', b, y + hp + R * 0.85 + 0.45, nn, { h: 0.55, color: '#9b2a20', maxW: 5.2, font: SANS, glow: 0.5 });
  }
  // the leaves, folded in; IN on a small plate
  for (const s of [-1, 1]) { const p = Q(s * 1.2, -0.7); M.G.box('darkSteel', p[0], y + 1.0, p[1], 2.2, 1.9, 0.06, yaw + s * 1.2); }
  // the board on the wall to the left (seen from the road) and the ticket window under a red tiled lean-to on the right
  const bp = Q(-7.5, 0.4);
  board(C, group, bp, n, { w: 4.2, h: 1.5, d: 0.2, foot: 1.0, slab: 'sand', plinth: null, glow: 0.4, two: false, lines: [
    { text: 'MADRAS CROCODILE BANK', h: 0.32, y: 1.1, color: '#3a2a1a', font: SANS },
    { text: 'CENTRE FOR HERPETOLOGY', h: 0.24, y: 0.62, color: '#3a2a1a', font: SANS },
  ] });
  const tp = Q(7.5, -2.5);
  M.G.box('cream', tp[0], y + 1.3, tp[1], 4.5, 2.6, 2.6, yaw);
  M.G.box('roofRed', tp[0], y + 2.75, tp[1], 5.2, 0.25, 3.4, yaw);
  M.put(M.unit('box', 'lamp'), hub[0], y + hp + R * 0.85 + 0.1, hub[1], 0, 0.4, 0.2, 0.4);
  const post = postUnit(M, 'darkSteel');
  for (const s of [-1, 1]) { const p = Q(s * 4.0, 1.5); M.put(post, p[0], y, p[1], 0, 0.12, 4, 0.12); M.put(M.unit('box', 'lamp'), p[0], y + 4, p[1], 0, 0.35, 0.35, 0.35); }
  notes.push('The gate stands where the mapped entrance footway from the ECR meets the outline.');
}
