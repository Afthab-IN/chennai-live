// Children's Park, Guindy (OSM way 28404811), run by the Tamil Nadu Forest Department inside Guindy National Park, beside
// the Chennai Snake Park. Closed from June 2023 and reopened in August 2024 after a Rs 30 crore renovation as the
// "Children's Nature Park" (22 acres): a 30,000 sq ft double-dome aviary over the birds' pond, new enclosures for deer and
// blackbuck, LED boards, a library, a wildlife awareness centre and two cafeterias.
//
// MAPPED (read from the record at build time): the outline; every OSM building and satellite footprint the tiles leave to
//   the model, on its footprint at its measured height, among them the Ticket counter w376657531, the Dining hall
//   w364295577, the round Rest sheds w376661377 and w376660674, the Fountain w376660678, the Peacock enclosure w376657526
//   (a walk-in aviary at its 2.5D height), the restaurant w376657533 and the keepers' sheds; the enclosure walls of the
//   Chittal enclosure w376657523, the Sambar enclosure w376657528 and the Otter enclosure w376660680; the round Emu and
//   Ostrich enclosure w376660675; the Birds Enclosure pond w376635749; the Children Play area w376657519; the entrance
//   footway w376635750 (its start fixes the gate on the east side, by the ticket counter and the shared car park).
// TRACED (Esri World Imagery, after 2024): the double-dome aviary, about 70 x 45 m, round the birds' pond, placed by
//   offsets from the pond's mapped centre.
// ILLUSTRATED: the gate and its board (the 2024 name in plain letters; the real board was not seen), the aviary's height
//   (over 30 ft, News Today 5 Aug 2024) and its two domes' shape, the fences, pools, play equipment, lamps and every
//   animal (numbers, places and poses are not data).
// The Tyrannosaurus statue at the entrance is from visitor guides (kupi.com, wanderboat); its pose and colour are illustrated.
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery; News Today (5 Aug 2024); The Local Brief (Aug 2024).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, at, centreOf, ringArea, ringEdges } from './_campus';
import { medSite, signText, type MedSite } from './_medcampus';
import { herd } from './_univ';
import { inside } from './_airport';
import { insetRing } from './_memorial';
import { fauna } from './_zoofauna';
import { Net, avenue, fenceAlong, lampPost, lineDist, meshCage, meshDome, playground, pool, railAlong, resample, rockPile, shadeTrees, shelterHouse, slabWall, zooHouse, postUnit } from './_zoo';

const ID = {
  POND: 'w376635749', PEACOCK: 'w376657526', TICKET: 'w376657531', DINING: 'w364295577', FOUNTAIN: 'w376660678',
  EMU: 'w376660675', PLAY: 'w376657519', ENTRY: 'w376635750', CHITTAL: 'w376657523', SAMBAR: 'w376657528', OTTER: 'w376660680',
  SNAKE_SITE: 'n335983002', REST: ['w376661377', 'w376660674'],
};
/** the traced aviary corners as offsets from the pond's mapped centre (model frame, metres) */
const AVIARY: V2[] = [[39.7, 32.3], [-30.9, 25.4], [-23.2, -19.1], [43.2, -11.6]];
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1982);
  const { group, C, M } = S;
  const N = new Net();
  const Fa = fauna(M);
  const rand = M.rand;
  const notes: string[] = [];
  const occ: V2[][] = S.blds.map((b) => b.ring!);

  // ================================================================ the double-dome aviary round the birds' pond
  const pond = S.byId(ID.POND);
  if (pond?.ring) {
    const pc = centreOf(pond.ring);
    const r = AVIARY.map(([dx, dz]) => [pc[0] + dx, pc[1] + dz] as V2);
    aviary(S, N, r);
    occ.push(r);
    // the birds' pond itself is the tiles' water: a stone kerb round it, the storks and pelicans
    slabWall(M, resample([...pond.ring, pond.ring[0]], 3), 0.35, 0.4, 'stone', 'stone');
    for (let k = 0; k < 6; k++) Fa.put(k % 2 ? 'stork' : 'pelican', pc[0] + (rand() - 0.5) * 18, M.g(pc[0], pc[1]) + (k % 2 ? 0 : -0.25), pc[1] + (rand() - 0.5) * 12, rand() * 6.3);
    notes.push('The double-dome aviary (about 70 x 45 m) is traced from imagery round the mapped birds\' pond.');
  } else notes.push('The birds\' pond w376635749 is not in the record: the aviary is left out.');

  // ================================================================ the deer and otter enclosures (mapped walls)
  for (const [id, sp, n] of [[ID.CHITTAL, 'chital', 9], [ID.SAMBAR, 'sambar', 4]] as [string, string, number][]) {
    const f = S.byId(id);
    const ring = f?.ring ?? (f?.line && f.line.length >= 4 ? f.line.slice(0, -1) : null);
    if (!ring) continue;
    occ.push(ring);
    // a low wall with a mesh fence above it, a feeding shed at the back, a water trough
    slabWall(M, resample([...ring, ring[0]], 8), 0.8, 0.35, 'granite', 'stone');
    fenceAlong(M, N, ring, { h: 2.4, step: 8, closed: true });
    const c = centreOf(ring), A = ringArea(ring);
    const e = ringEdges(ring, 4).reduce((b, x) => (x.len > b.len ? x : b));
    const sh: V2[] = [at(e, e.len * 0.4, -2), at(e, e.len * 0.4 + 9, -2), at(e, e.len * 0.4 + 9, -7), at(e, e.len * 0.4, -7)];
    if (sh.every((p) => inside(p, ring))) shelterHouse(M, sh, 3.2, { door: [c[0] - centreOf(sh)[0], c[1] - centreOf(sh)[1]] });
    if (sp === 'chital') herd(C, 'chital', c, n, Math.sqrt(A) * 0.4, { within: insetRing(ring, 2.5), avoid: [sh], males: 0.35 });
    else for (let k = 0; k < n; k++) { const p: V2 = [c[0] + (rand() - 0.5) * 30, c[1] + (rand() - 0.5) * 12]; if (inside(p, ring)) Fa.facing('sambar', p[0], p[1], rand() - 0.5, rand() - 0.5); }
  }
  const otter = S.byId(ID.OTTER);
  const otterRing = otter?.ring ?? (otter?.line && otter.line.length >= 4 ? otter.line.slice(0, -1) : null);
  if (otterRing) {
    occ.push(otterRing);
    slabWall(M, resample([...otterRing, otterRing[0]], 4), 1.1, 0.3, 'granite', 'stone');
    railAlong(M, otterRing, { h: 1.0, lift: 1.1, step: 4, closed: true });
    const c = centreOf(otterRing);
    const wy = pool(M, ellipse([c[0], c[1]], 5, 2.8, 10, 0), { rim: 'granite', lift: 0.2 });
    rockPile(M, [c[0] + 5, c[1] + 2], 2, 1.5, rand, { r0: 0.5, r1: 0.9 });
    for (let k = 0; k < 3; k++) Fa.put('otter', c[0] + (k - 1) * 2.2, wy + (k === 1 ? -0.1 : 0.05), c[1] + (k % 2) * 1.2, rand() * 6.3);
  }

  // ================================================================ the emu and ostrich ring, the peacock aviary
  const emu = S.byId(ID.EMU);
  const emuRing = emu?.ring ?? (emu?.line && emu.line.length >= 4 ? emu.line.slice(0, -1) : null);
  if (emuRing) {
    occ.push(emuRing);
    if (emu) S.done.add(emu.id);
    slabWall(M, resample([...emuRing, emuRing[0]], 6), 1.0, 0.35, 'granite', 'stone');
    fenceAlong(M, N, emuRing, { h: 2.6, step: 8, closed: true });
    const c = centreOf(emuRing);
    const sh: V2[] = ellipse([c[0] + 10, c[1] - 8], 3.5, 2.5, 6, 0.4);
    shelterHouse(M, sh, 3.0, { door: [-1, 1] });
    for (let k = 0; k < 3; k++) Fa.facing('emu', c[0] - 8 + k * 5, c[1] + 4 - k * 3, rand() - 0.5, rand() - 0.5);
    for (let k = 0; k < 2; k++) Fa.facing('ostrich', c[0] + 2 - k * 7, c[1] + 10 - k * 2, rand() - 0.5, rand() - 0.5);
  }
  const peacock = S.byId(ID.PEACOCK);
  if (peacock?.ring && S.blds.some((b) => b.id === peacock.id)) {
    S.done.add(peacock.id);
    meshCage(M, N, peacock.ring, { h: Math.min(7.4, S.hOf(peacock, 6)), perches: 3, step: 4 });
    const c = centreOf(peacock.ring);
    for (let k = 0; k < 4; k++) Fa.put('peacock', c[0] + (k - 1.5) * 4, M.g(c[0], c[1]), c[1] + (k % 2 ? 2.5 : -2.5), rand() * 6.3);
  }

  // ================================================================ the play area and the fountain
  const play = S.byId(ID.PLAY);
  if (play?.ring) {
    occ.push(play.ring);
    playground(M, play.ring, rand, 8);
    railAlong(M, play.ring, { h: 0.9, step: 6, closed: true, mat: 'paintGreen' });
  }
  const fountain = S.byId(ID.FOUNTAIN);
  if (fountain?.ring && S.blds.some((b) => b.id === fountain.id)) {
    S.done.add(fountain.id);
    const c = centreOf(fountain.ring);
    const wy = pool(M, fountain.ring, { rim: 'offwhite', lift: 0.45 });
    M.G.post('offwhite', c[0], c[1], wy - 0.2, wy + 1.4, 0.6, 0.35, 8);
    M.G.post('offwhite', c[0], c[1], wy + 1.4, wy + 1.6, 1.3, 1.3, 8);
    M.G.post('water@0.35', c[0], c[1], wy + 1.6, wy + 3.4, 0.25, 0.06, 6);
  }

  // ================================================================ every other building
  const restIds = new Set(ID.REST);
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    nb++;
    const ring = b.ring!, h = S.hOf(b, 4);
    if (restIds.has(b.id)) { roundShed(S, ring, Math.min(h, 4.2)); continue; }
    if (b.id === ID.TICKET) { zooHouse(M, ring, Math.min(h, 4.8), { wall: 'paintGreen', roof: 'tile', roofMat: 'roofRed', lit: 0.8 }); continue; }
    if (b.id === ID.DINING) { zooHouse(M, ring, h, { wall: 'cream', roof: 'tile', roofMat: 'roofGreen', lit: 0.7 }); continue; }
    const tall = h >= 6.5 && ringArea(ring) > 60;
    zooHouse(M, ring, tall ? h : Math.min(h, 4.6), { wall: (['cream', 'offwhite', 'sand'] as MKey[])[nb % 3], roof: tall ? 'flat' : 'tile', roofMat: nb % 4 === 0 ? 'roofGreen' : 'roofRed', lit: 0.3 });
  }
  notes.push(`${nb} other mapped buildings and footprints on their own outlines at their measured heights (sheds and kiosks kept under 4.6 m where the 2.5D height reads the trees over them).`);

  // ================================================================ the gate by the ticket counter
  gate(S, notes);

  // ================================================================ shade trees along the footways and between the enclosures
  // (the tiles draw the national park's forest round the site but none inside it)
  const paths = S.kit.features(lm, (f) => f.k === 'path' && !!f.l).map((f) => f.line!);
  const cand: V2[] = paths.flatMap((l) => avenue(l, 15, 5.5));
  const c0 = centreOf(S.site);
  cand.sort(() => rand() - 0.5);
  for (let k = 0; k < 140; k++) cand.push([c0[0] + (rand() - 0.5) * 600, c0[1] + (rand() - 0.5) * 320]);
  const snake = S.kit.features(lm, (f) => f.id === ID.SNAKE_SITE)[0]?.pt;
  const okTree = (p: V2) => paths.every((l) => lineDist(p, l) > 3);
  const nt = shadeTrees(C.grove, cand.filter(okTree), snake ? [...occ, ellipse(snake, 115, 115, 16, 0)] : occ, S.site, rand, { max: 75, r0: 3.5, r1: 6 });
  notes.push(`${nt} illustrated shade trees along the footways and between the enclosures (the tiles leave the site bare).`);

  C.build(group);
  N.build(group);
  notes.unshift('Children\'s Park, Guindy (the Children\'s Nature Park since August 2024): the double-dome aviary over the birds\' pond, the walled chital, sambar and otter enclosures, the round emu and ostrich enclosure, the peacock aviary, the play area and fountain, the gate by the ticket counter.');
  notes.push('Animals are illustrated.');
  return { group, notes: notes.join(' '), animate: (t, k) => C.animate(t, k) };
}

function ellipse(c: V2, rx: number, rz: number, n: number, rot: number): V2[] {
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, z = Math.sin(a) * rz; return [c[0] + x * Math.cos(rot) - z * Math.sin(rot), c[1] + x * Math.sin(rot) + z * Math.cos(rot)] as V2; });
}

/**
 * The aviary on its traced outline (a quadrilateral): a mesh wall 6 m high on a kerb, and two shallow domes side by side
 * along its long axis rising to about 11 m, on steel ribs, with a mast under each crown.
 */
function aviary(S: MedSite, N: Net, r: V2[]) {
  const M = S.M;
  const c = centreOf(r);
  // the long axis from the longer pair of opposite sides
  const mid = (a: V2, b: V2): V2 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m01 = mid(r[0], r[1]), m23 = mid(r[2], r[3]), m12 = mid(r[1], r[2]), m30 = mid(r[3], r[0]);
  const La = Math.hypot(m12[0] - m30[0], m12[1] - m30[1]), Lb = Math.hypot(m01[0] - m23[0], m01[1] - m23[1]);
  const [u0, u1, W] = La >= Lb ? [m30, m12, Lb] : [m23, m01, La];
  const L = Math.max(La, Lb), t: V2 = [(u1[0] - u0[0]) / L, (u1[1] - u0[1]) / L], rot = Math.atan2(t[1], t[0]);
  for (const s of [-1, 1]) {
    const dc: V2 = [c[0] + t[0] * s * L * 0.25, c[1] + t[1] * s * L * 0.25];
    meshDome(M, N, dc, L * 0.27, W * 0.52, 11, { ribs: 14, rings: 4, wall: 5.5, masts: 1, rib: 'steel' }, rot);
  }
  // the long mesh walls between the domes' feet and the corners (the rectangle's sides)
  const post = postUnit(M, 'darkSteel');
  const pts = resample(r, 6, true);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    N.quad([a[0], ga, a[1]], [b[0], gb, b[1]], [b[0], ga + 5.5, b[1]], [a[0], ga + 5.5, a[1]]);
    M.put(post, a[0], ga - 0.4, a[1], 0, 0.16, 5.9, 0.16);
  }
  // the entrance lobby (double doors) on the side towards the path from the gate
  const e = ringEdges(r, 5).reduce((b, x) => (x.n[0] * t[0] + x.n[1] * t[1] < b.n[0] * t[0] + b.n[1] * t[1] ? x : b));
  const p = at(e, e.len / 2, 2), y = M.g(p[0], p[1]);
  M.G.box('darkSteel', p[0], y + 1.4, p[1], 4, 2.8, 3.5, -Math.atan2(e.t[1], e.t[0]));
  M.G.box('roofGreen', p[0], y + 2.95, p[1], 4.8, 0.3, 4.3, -Math.atan2(e.t[1], e.t[0]));
}

/** A round rest shed: a ring of posts under a conical tiled roof with a finial. */
function roundShed(S: MedSite, ring: V2[], h: number) {
  const M = S.M, c = centreOf(ring), r = Math.sqrt(ringArea(ring) / Math.PI), y = M.g(c[0], c[1]);
  M.G.post('concrete', c[0], c[1], y - 0.4, y + 0.3, r + 0.3, r + 0.3, 10);
  const post = postUnit(M, 'offwhite');
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; M.put(post, c[0] + Math.cos(a) * (r - 0.4), y + 0.3, c[1] + Math.sin(a) * (r - 0.4), 0, 0.3, h - 1.2, 0.3); }
  M.G.post('roofRed', c[0], c[1], y + h - 1.0, y + h + 1.2, r + 0.8, 0.25, 10);
  M.G.post('bronze', c[0], c[1], y + 0.8, y + 0.9, r - 0.6, r - 0.6, 10);
}

/**
 * The entrance where the mapped footway starts, on the east side by the ticket counter: two pillars, a beam with the
 * name board facing the car park, the gate leaves, lamps; lamps along the footway inside.
 */
function gate(S: MedSite, notes: string[]) {
  const { M, C, group } = S;
  const entry = S.byId(ID.ENTRY)?.line;
  if (!entry || S.site.length < 3) { notes.push('The entrance footway is not in the record: the gate is left out.'); return; }
  const p0 = entry[0];
  let best = ringEdges(S.site, 3)[0], bu = 0, bd = Infinity;
  for (const e of ringEdges(S.site, 3)) {
    const u = Math.max(2, Math.min(e.len - 2, (p0[0] - e.a[0]) * e.t[0] + (p0[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(q[0] - p0[0], q[1] - p0[1]);
    if (d < bd) { bd = d; best = e; bu = u; }
  }
  if (bd > 25) { notes.push('The entrance footway does not reach the outline: the gate is left out.'); return; }
  const e = best, n = e.n, t = e.t, g = at(e, bu, -1), y = M.g(g[0], g[1]), yaw = -Math.atan2(t[1], t[0]);
  const Q = (u: number, v = 0): V2 => [g[0] + t[0] * u + n[0] * v, g[1] + t[1] * u + n[1] * v];
  for (const s of [-1, 1]) {
    const p = Q(s * 4.2);
    M.G.box('stone', p[0], y + 2.4, p[1], 1.4, 5.6, 1.4, yaw);
    M.G.box('roofGreen', p[0], y + 5.4, p[1], 1.8, 0.4, 1.8, yaw);
    M.put(M.unit('box', 'lamp'), p[0], y + 5.6, p[1], 0, 0.5, 0.5, 0.5);
  }
  M.G.box('roofGreen', g[0], y + 4.6, g[1], 10.2, 1.3, 0.6, yaw);
  for (const s of [1, -1]) {
    const nn: [number, number] = [n[0] * s, n[1] * s], b = Q(0, s * 0.32);
    signText(C, group, "CHILDREN'S NATURE PARK", b, y + 4.75, nn, { h: 0.62, color: '#ffffff', maxW: 9, font: SANS, glow: 0.6 });
    signText(C, group, 'GUINDY', b, y + 4.15, nn, { h: 0.3, color: '#f4e7b0', maxW: 4, font: SANS, glow: 0.6 });
  }
  for (const s of [-1, 1]) { const p = Q(s * 1.8, -0.4); M.G.box('darkSteel', p[0], y + 1.0, p[1], 3.2, 2.0, 0.08, yaw + s * 1.1); }
  // the Tyrannosaurus statue just inside the gate, facing the visitors coming in (a photo spot; pose illustrated)
  const tr = Q(-9, -10);
  if (inside(tr, S.site)) { M.G.box('stone', tr[0], M.g(tr[0], tr[1]) + 0.2, tr[1], 9.5, 0.7, 3.4, yaw); fauna(M).put('trex', tr[0], M.g(tr[0], tr[1]) + 0.55, tr[1], Math.atan2(-n[1], n[0])); }
  // lamps along the footway
  const L = entry.length;
  for (let i = 1; i < L; i += 2) { const p = entry[i]; if (lineDist(p, [g, entry[0]]) > 3) lampPost(M, p[0] + 2, p[1] + 2, 4); }
  notes.push('The gate stands where the mapped entrance footway leaves the east side of the outline; its board shows the 2024 name in plain letters (design illustrated).');
}
