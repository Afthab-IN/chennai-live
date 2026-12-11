// Kalaignar Centenary Park (Kalaignar Noottrandu Poonga, OSM way 23954915), Cathedral Road, opened by Chief Minister
// M. K. Stalin on 7 October 2024 on 6.09 acres of the old Agri-Horticultural Society garden (Rs 45.99 crore, built by the
// Department of Horticulture through TANHODA). The gate is on Cathedral Road facing Semmozhi Poonga; St George's Cathedral
// (its own model) lies over the north-west wall and Avvai Shanmugam Salai (Lloyds Road) on the north-east.
//
// MAPPED (read from the record at build time):
//   - the outline w23954915 (compound walls; the main gate where the drive w1321929233 meets Cathedral Road, a service
//     gate where w1321929230 reaches Lloyds Road, a side gate at w1188874207); the entrance loop w1321929234 (its island)
//     and the drives w1321929230 and w1321929233 (lamps);
//   - every building and satellite footprint the tiles leave to the model, on its footprint: the red-roofed hall by the
//     entrance w1321929231 (Google Maps labels it "Kalaignar Memorial Hall"), the white house w364145176 next to the glass
//     house (taken as the orchid house), the small pavilions o1840f709, o89122512, oa98b80a7 and o2e4159e3, the sheds
//     o20fe2d53 and o12e84be8, and the D.A.V. Girls Higher Secondary School w354797025, whose block stands on the park's
//     east line (centre inside it), at its 2.5D height;
//   - the fountain basin w1321929236 (the musical fountain, its gallery of seats on its north-west side) and the round pond
//     w1321929235 (its rim and the artificial waterfall).
// TRACED (Esri World Imagery after October 2024; Google Maps imagery and labels): the glass house, about 42 x 13 m, placed
//   by its offset from the white house w364145176 and parallel to it; the white round structure about 13 m across on a
//   red paved ring beside the round pond (built here as the walk-in aviary); the round sandy plaza north-east of the glass
//   house; the tree houses near the "Tree House" label.
// FROM REFERENCES: the glass house is 16 m tall, about 10,000 sq ft on two floors, air-conditioned (TN press release
//   7 Oct 2024; Minnambalam Mar 2024: 40 x 13 m); the orchid house 2,600 sq ft; the 120 ft mist path; the 500 m gravity
//   zip line; the aviary where visitors feed parakeets and macaws; the musical fountain with lasers and a water screen,
//   shows at 6.30 and 7.10 pm for 160 people (vendor pages); the green cave of 23 arches; two tree houses for children;
//   the granite slabs on the farm schemes flanking the entrance (DT Next 6 Oct 2024); the Super Tree tower, 30 m and nine
//   storeys with a glass deck and an open deck, two lifts and stairs, opened 4 March 2026 (Dinamalar, DT Next, The Federal;
//   News Today May 2025 design); the kids' toy train and giant wheel (CGSN Dec 2024).
// ILLUSTRATED (not verified, placed by the modeller): the Super Tree's place (on the round plaza) and its form beyond the
//   published decks; the zip line's towers and route; the mist path, the green cave, the kids' rides and the vegetable
//   beds' places; the aviary's identity; every gate, wall and sign form (the real gate lettering was not seen); the jets,
//   lamps, seats and planting. The garden's trees are the city's illustrated trees.
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery; Google Maps imagery and labels (2026); TN government press
//   release via Oneindia Tamil and Nakkheeran (Oct 2024); DT Next (Oct 2024, Feb and Mar 2026); Dinamalar (5 Mar 2026);
//   News Today (19 May 2025); Minnambalam (15 Mar 2024); Live Chennai (2024, 2026); syncdconnect.com (fountain).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, type V3, at, centreOf, ringEdges, warm } from './_campus';
import { medSite, gateOn, signText } from './_medcampus';
import { block, PRESETS } from './_modern';
import { boundary } from './_univ';
import { topiary } from './_planting';
import { inside } from './_airport';
import { Net, lineDist, meshDome, lineLength, zooHouse, rock } from './_zoo';
import {
  Fountain, Mist, archTunnel, benchesAlong, cascade, flatGeo, grille, lampsAlong, rim, shrubs, stations,
} from './_leisure';

const ID = {
  BASIN: 'w1321929236', POND: 'w1321929235', LOOP: 'w1321929234', DRIVE: 'w1321929233', SERVICE: 'w1321929230', SIDE: 'w1188874207',
  HALL: 'w1321929231', ORCHID: 'w364145176', SCHOOL: 'w354797025', SHED_N: 'o20fe2d53-38e7-4a', SHED_S: 'o12e84be8-1877-4d',
  PAV: ['o1840f709-cba9-4f', 'o89122512-6db1-42', 'oa98b80a7-b976-49', 'o2e4159e3-636a-4a'],
};
/** traced from imagery, in the frame of the orchid house's longest edge (t along it, n towards the cathedral): metres */
const GLASS = { t: 5.4, n: 21.5, L: 42, W: 13, H: 16 };
/** traced or placed in the model frame (metres) */
const AVIARY: V2 = [90, -15];
const PLAZA: V2 = [-60, 22];
const TREEHOUSES: V2[] = [[54, 5], [45, 15]];
const ZIP: [V2, V2] = [[-110, 86], [58, -44]];
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 2024);
  const { group, C, M } = S;
  const rand = M.rand, notes: string[] = [];
  const site = S.site;
  const N = new Net(0x1f2a24, 0.3);
  const mist = new Mist();
  const show = new Fountain(3, 0.09);
  const taken: V2[][] = [];
  const free = (p: V2, pad = 1.5) => inside(p, site) && !taken.some((r) => inside(p, r) || lineDist(p, [...r, r[0]]) < pad);
  const basin = S.byId(ID.BASIN)?.ring, pond = S.byId(ID.POND)?.ring;

  // ================================================================ walls and gates
  const main = gateOn(S, [ID.DRIVE], null, 0.4);
  const service = gateOn(S, [ID.SERVICE], null, 0.4);
  const side = gateOn(S, [ID.SIDE], null, 0.4);
  const gaps: [V2, number][] = [];
  if (main) gaps.push([main.p, 5.5]);
  if (service) gaps.push([service.p, 3.5]);
  if (side) gaps.push([side.p, 3.0]);
  const inGap = (p: V2) => gaps.some(([g, r]) => Math.hypot(p[0] - g[0], p[1] - g[1]) < r + 0.3);
  for (const e of ringEdges(site, 0.5)) {
    const line: V2[] = [e.a, e.b];
    // Cathedral Road (+x) and Lloyds Road (-x) get a granite plinth wall and a black grille; the cathedral and the houses a plain wall
    if (Math.abs(e.n[0]) > 0.6) {
      boundary(M, line, 0.9, { mat: 'granite', cop: 'stone', t: 0.4, gaps, step: 20 });
      const k = Math.max(1, Math.ceil(e.len / 1.2)), runs: V2[][] = [];
      let cur: V2[] = [];
      for (let j = 0; j <= k; j++) { const p = at(e, (e.len * j) / k); if (inGap(p)) { if (cur.length > 1) runs.push(cur); cur = []; } else cur.push(p); }
      if (cur.length > 1) runs.push(cur);
      for (const r of runs) grille(M, N, [r[0], r[r.length - 1]], 1.4, { lift: 0.9, step: 2.6, mat: 'black' });
    } else boundary(M, line, 2.4, { mat: 'cream', cop: 'stone', t: 0.3, gaps, step: 25 });
  }
  if (main) entrance(S, main.p, main.n, notes);
  for (const g of [service, side]) if (g) {
    const t: V2 = [g.n[1], -g.n[0]];
    for (const s of [-1, 1]) {
      const q: V2 = [g.p[0] + t[0] * s * 3.4, g.p[1] + t[1] * s * 3.4], y = M.g(q[0], q[1]);
      M.G.box('granite', q[0], y + 0.9, q[1], 0.9, 3.0, 0.9, Math.atan2(t[0], t[1]));
    }
  }

  // ================================================================ the entrance loop, the drives
  const loop = S.byId(ID.LOOP)?.line;
  if (loop && loop.length >= 6) {
    const c = centreOf(loop), r = Math.max(4, lineLength(loop) / (2 * Math.PI) - 3.2), y = M.g(c[0], c[1]);
    M.G.post('granite', c[0], c[1], y - 0.6, y + 0.35, r, r, 24);
    M.G.post('grass', c[0], c[1], y + 0.35, y + 0.45, r - 0.3, r - 0.3, 24);
    const ring: V2[] = Array.from({ length: 16 }, (_, k) => [c[0] + Math.cos((k / 16) * Math.PI * 2) * (r - 1.2), c[1] + Math.sin((k / 16) * Math.PI * 2) * (r - 1.2)] as V2);
    shrubs(M, ring, rand, { r0: 0.6, r1: 0.8, h: 0.8, mats: ['paintPink', 'paintYellow', 'paintOrange'] });
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 + 0.3; C.grove.palm(c[0] + Math.cos(a) * r * 0.45, c[1] + Math.sin(a) * r * 0.45, 7 + rand() * 2); }
    taken.push(ring);
  }
  const drives = S.kit.features(lm, (f) => f.k === 'road' && !!f.l && [ID.SERVICE, ID.DRIVE, ID.LOOP].includes(f.id)).map((f) => f.line!.filter((p) => inside(p, site)));

  // ================================================================ the mapped buildings
  let nb = 0;
  const orchid = S.byId(ID.ORCHID);
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    const ring = b.ring!, h = S.hOf(b, 4);
    taken.push(ring);
    nb++;
    if (b.id === ID.SCHOOL) { block(M, ring, h, 'punchedOffice', { wall: 'cream', facade: { ...PRESETS.punchedOffice, wall: 'cream', floor: 3.1, bay: 3.4, win: [1.8, 1.5] } }); continue; }
    if (b.id === ID.HALL) { memorialHall(S, ring); continue; }
    if (b.id === ID.ORCHID) { orchidHouse(S, ring); continue; }
    if (ID.PAV.includes(b.id)) { zooHouse(M, ring, Math.min(h, 4.6), { wall: 'offwhite', roof: 'sheet', roofMat: 'glassBlue', lit: 0.8, door: 'darkGlass' }); continue; }
    if (b.id === ID.SHED_N) { zooHouse(M, ring, Math.min(h, 4.2), { wall: 'cream', roof: 'sheet', roofMat: 'roofBlue', lit: 0.2 }); continue; }
    zooHouse(M, ring, Math.min(h, 4.7), { wall: 'cream', roof: 'tile', roofMat: 'roofRed', lit: 0.6 });
  }
  notes.push(`${nb} mapped buildings and footprints on their outlines (the D.A.V. Girls school block on the east line at its 2.5D height, as the tiles leave it to this model).`);

  // ================================================================ the glass house
  if (orchid?.ring) {
    const es = ringEdges(orchid.ring, 1).sort((a, b) => b.len - a.len);
    const e = es[0], c0 = centreOf(orchid.ring);
    // the normal of the long edge that points towards the cathedral (+z)
    const n: V2 = e.n[1] > 0 ? e.n : [-e.n[0], -e.n[1]];
    const t: V2 = [e.t[0], e.t[1]];
    const c: V2 = [c0[0] + t[0] * GLASS.t + n[0] * GLASS.n, c0[1] + t[1] * GLASS.t + n[1] * GLASS.n];
    glassHouse(S, c, t, n);
    taken.push(rectRing(c, t, n, GLASS.L / 2 + 2, GLASS.W / 2 + 2));
    notes.push('The glass house (traced, 42 x 13 m) at its published 16 m on two floors, glazed on a white steel frame, lit inside at night.');
  }

  // ================================================================ the musical fountain and its gallery
  if (basin && basin.length >= 5) {
    rim(M, basin, 0.5, { mat: 'white', top: 'paintCyan', w: 0.9 });
    musicalFountain(S, basin, show, taken);
    notes.push('The musical fountain in the mapped basin: rows of jets that glow in changing colours at night (the shows run at 6.30 and 7.10 pm) and a stepped gallery of red seats for 160 on its north-west side.');
  }

  // ================================================================ the round pond, its waterfall, the aviary
  if (pond && pond.length >= 5) {
    rim(M, pond, 0.4, { mat: 'boulder', w: 0.7 });
    const pc = centreOf(pond);
    const far: V2 = norm([pc[0] - AVIARY[0], pc[1] - AVIARY[1]]);
    // the waterfall on the bank away from the aviary, falling into the pond
    const r = Math.max(...pond.map((p) => Math.hypot(p[0] - pc[0], p[1] - pc[1])));
    const wc: V2 = [pc[0] + far[0] * (r + 1.5), pc[1] + far[1] * (r + 1.5)];
    cascade(M, wc, [-far[0], -far[1]], 8, 4.2, rand);
    taken.push(circle(wc, 6));
  }
  if (inside(AVIARY, site)) {
    const y = M.g(AVIARY[0], AVIARY[1]);
    M.G.post('brick', AVIARY[0], AVIARY[1], y - 0.4, y + 0.15, 10, 10, 28);
    meshDome(M, N, AVIARY, 6.6, 6.6, 9.5, { ribs: 16, rings: 6, rib: 'white', kerb: 'white', wall: 3.0, masts: 1, mast: 'white' });
    // perches and a few birds inside (parakeets and macaws are fed here)
    const birds = M.custom('leisure:bird', 'paintGreen', () => flatGeo(new THREE.IcosahedronGeometry(0.22, 0).scale(1.6, 1, 1)));
    const macaw = M.custom('leisure:bird', 'busRed', () => flatGeo(new THREE.IcosahedronGeometry(0.3, 0).scale(1.6, 1, 1)));
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.4, p: V2 = [AVIARY[0] + Math.cos(a) * 3.2, AVIARY[1] + Math.sin(a) * 3.2];
      M.G.post('bronze', p[0], p[1], y, y + 3.2, 0.08, 0.08, 4);
      M.G.beam('bronze', [p[0] - Math.sin(a) * 1.2, y + 3.0, p[1] + Math.cos(a) * 1.2], [p[0] + Math.sin(a) * 1.2, y + 3.0, p[1] - Math.cos(a) * 1.2], 0.08, 0.08);
      M.put(k % 2 ? macaw : birds, p[0], y + 3.2, p[1], a);
    }
    taken.push(circle(AVIARY, 10.5));
    notes.push('The white round structure on a red paved ring beside the round pond is built as the walk-in aviary (a white-ribbed mesh dome, 13 m across); that it is the aviary is the modeller\'s reading of the imagery.');
  }

  // ================================================================ the Super Tree on the round plaza
  if (inside(PLAZA, site)) {
    superTree(S, PLAZA);
    taken.push(circle(PLAZA, 13));
    notes.push('The Super Tree (opened 4 March 2026): a 30 m green-clad trunk with two lifts and stairs, a glass deck and an open deck in its steel canopy, lit at night. Its place on the round plaza and its form beyond the published figures are illustrated.');
  }

  // ================================================================ the zip line
  zipLine(S, ZIP[0], ZIP[1]);
  notes.push('The 500 m gravity zip line is shown as two parallel 210 m lines from a launch tower in the north corner to a landing deck by the round pond; its route and towers are illustrated.');

  // ================================================================ the green cave, the mist path, the tree houses, the kids' zone, the vegetable beds
  archTunnel(M, [[88, 40], [58, 30]], 3.2, 3.6, 23, { hoop: 'darkSteel', leaf: 'green', cover: 0.75, seg: 5 });
  taken.push(rectRing([73, 35], norm([-30, -10]), norm([10, -30]), 17, 3));
  mistPath(S, mist, [[52, -50], [38, -62], [22, -70]]);
  for (const p of TREEHOUSES) if (free(p, 2)) treeHouse(S, p);
  kidsZone(S, [100, -52], taken);
  vegBeds(S, [-112, 2], taken);
  notes.push('The green cave of 23 arches, the 120 ft mist path, the two tree houses, the toy train and giant wheel and the traditional vegetable beds are placed from descriptions (their places are not mapped).');

  // ================================================================ lamps, benches, entrance planting
  const nl = lampsAlong(M, drives.filter((l) => l.length >= 2), { step: 18, off: 3.0, head: 'globe', h: 4.0, post: 'black', avoid: (p) => !free(p, 0.8) });
  if (basin) {
    const bc = centreOf(basin), br = Math.max(...basin.map((p) => Math.hypot(p[0] - bc[0], p[1] - bc[1])));
    lampsAlong(M, [Array.from({ length: 25 }, (_, k) => [bc[0] + Math.cos((k / 24) * Math.PI * 2) * (br + 4), bc[1] + Math.sin((k / 24) * Math.PI * 2) * (br + 4)] as V2)], { step: 9, off: 0, head: 'bollard', avoid: (p) => !inside(p, site) });
  }
  benchesAlong(M, drives.filter((l) => l.length >= 2), { step: 26, off: 3.2, mat: 'paintMaroon', avoid: (p) => !free(p, 1) });
  notes.push(`${nl} lamps along the drives and bollards round the fountain, lit at night.`);

  C.build(group);
  N.build(group);
  mist.build(group);
  show.build(group);
  notes.unshift('Kalaignar Centenary Park on Cathedral Road (opened 2024): the green arch gate with the name, the 16 m glass house, the musical fountain and its gallery, the 30 m Super Tree, the aviary dome by the waterfall pond, the zip line, the green cave, the mist path and the tree houses.');
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); show.animate(t, k); } };
}

// ==================================================================================================== parts

type Site = ReturnType<typeof medSite>;

/** The gate on Cathedral Road: two granite pylons, a planted green arch over the drive with the name, granite slabs inside. */
function entrance(S: Site, p: V2, n: V2, notes: string[]) {
  const { M, C, group, lm } = S;
  const t: V2 = [n[1], -n[0]], span = 9, y = M.g(p[0], p[1]);
  const yaw = -Math.atan2(t[1], t[0]);
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (span / 2 + 0.9), p[1] + t[1] * s * (span / 2 + 0.9)];
    M.G.box('darkGranite', q[0], y + 0.2, q[1], 2.2, 1.2, 2.2, yaw);
    M.G.box('granite', q[0], y + 4.2, q[1], 1.7, 7.2, 1.7, yaw);
    M.G.box('stone', q[0], y + 7.95, q[1], 2.0, 0.3, 2.0, yaw);
    M.put(M.unit('box', 'lamp', false), q[0], y + 8.1, q[1], 0, 0.6, 0.6, 0.6);
  }
  // the green arch: a planted band rising from the pylon tops over the drive, on a steel frame
  const seg = 14, rise = 3.2, half = span / 2 + 0.9;
  const P = (k: number, off: number): V3 => {
    const u = -half + (2 * half * k) / seg, f = 1 - (u / half) ** 2;
    return [p[0] + t[0] * u + n[0] * off, y + 7.0 + rise * f, p[1] + t[1] * u + n[1] * off];
  };
  for (let k = 0; k < seg; k++) {
    M.G.beam('paintGreen', P(k, 0), P(k + 1, 0), 1.3, 1.1);
    M.G.beam('green', P(k, 0.5), P(k + 1, 0.5), 0.6, 1.35);
    M.G.beam('darkSteel', P(k, -0.72), P(k + 1, -0.72), 0.12, 0.12);
  }
  // flowers along the arch's face
  for (let k = 1; k < seg; k += 2) { const q = P(k, 0.68); M.G.box((['paintPink', 'paintYellow', 'paintOrange'] as MKey[])[k % 3], q[0], q[1], q[2], 0.8, 0.6, 0.1, yaw); }
  // the lintel band with the name, both faces: Tamil above, English below
  const b0: V3 = [p[0] - t[0] * half, y + 6.3, p[1] - t[1] * half], b1: V3 = [p[0] + t[0] * half, y + 6.3, p[1] + t[1] * half];
  M.G.beam('darkGranite', b0, b1, 0.6, 1.9);
  for (const s of [1, -1]) {
    const nn: V2 = [n[0] * s, n[1] * s], q: V2 = [p[0] + nn[0] * 0.32, p[1] + nn[1] * 0.32];
    signText(C, group, lm.name_ta || 'கலைஞர் நூற்றாண்டு பூங்கா', q, y + 6.78, nn, { h: 1.2, color: '#f3c74f', maxW: span + 1.4, glow: 0.8 });
    signText(C, group, 'KALAIGNAR CENTENARY PARK', q, y + 5.82, nn, { h: 0.72, color: '#fff6dc', maxW: span + 1.2, glow: 0.7, font: SANS });
  }
  // the granite slabs on the farm schemes flanking the walk in (1.2 x 2.4 m): polished black with gilt lines of text
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
    const q: V2 = [p[0] - n[0] * (5 + k * 2.2) + t[0] * s * 6.2, p[1] - n[1] * (5 + k * 2.2) + t[1] * s * 6.2], g = M.g(q[0], q[1]);
    const face: V2 = [-t[0] * s, -t[1] * s], fy = Math.atan2(face[0], face[1]);
    M.G.box('granite', q[0], g + 0.15, q[1], 1.6, 0.5, 0.8, fy);
    M.G.box('black', q[0], g + 1.6, q[1], 1.2, 2.4, 0.22, fy);
    for (let l = 0; l < 6; l++) M.G.box('gold', q[0] + face[0] * 0.12, g + 2.35 - l * 0.24, q[1] + face[1] * 0.12, l === 0 ? 0.8 : 0.95, 0.05, 0.02, fy);
  }
  // flower beds and topiary at the walk in
  const beds: V2[] = [];
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) beds.push([p[0] - n[0] * (4 + k * 3.2) + t[0] * s * 8.6, p[1] - n[1] * (4 + k * 3.2) + t[1] * s * 8.6]);
  topiary(C.P, 'green', S.kit, lm, beds, 0.6);
  notes.push('The gate on Cathedral Road: granite pylons and a planted green arch with the name in Tamil and English (the real lettering was not seen), eight granite slabs on the farm schemes flanking the walk in.');
}

/** The red-roofed hall by the entrance: white walls, a verandah of pillars, a hipped Mangalore-tiled roof. */
function memorialHall(S: Site, ring: V2[]) {
  const M = S.M;
  const { top } = zooHouse(M, ring, 4.6, { wall: 'white', roof: 'tile', roofMat: 'roofRed', rise: 2.4, lit: 0.6, trim: 'cream', door: 'bronze' });
  const es = ringEdges(ring, 1).sort((a, b) => b.len - a.len);
  // a verandah of pillars along the long side facing the entrance loop (west, +x)
  const e = es[0].n[0] > es[1].n[0] ? es[0] : es[1];
  const y = Math.max(...ring.map(([x, z]) => M.g(x, z)));
  const k = Math.max(3, Math.round(e.len / 2.6));
  for (let i = 0; i <= k; i++) { const q = at(e, (e.len * i) / k, 2.2); M.G.post('white', q[0], q[1], y - 0.4, top - 2.4, 0.2, 0.2, 8); }
  const a = at(e, -0.3, 1.1), b = at(e, e.len + 0.3, 1.1);
  M.G.beam('roofRed', [a[0], top - 2.25, a[1]], [b[0], top - 2.25, b[1]], 3.0, 0.25);
  M.G.beam('stone', [a[0], y + 0.15, a[1]], [b[0], y + 0.15, b[1]], 2.8, 0.5);
}

/** The orchid house on its mapped footprint: shade-net walls and a white translucent gabled roof. */
function orchidHouse(S: Site, ring: V2[]) {
  zooHouse(S.M, ring, 7.0, { wall: 'offwhite', roof: 'sheet', roofMat: 'white', rise: 2.2, lit: 0.5, glass: 'glassGreen', trim: 'steel' });
}

/** The glass house: 42 x 13 m, two floors, glazed walls on a white steel frame and a glass gable to 16 m. */
function glassHouse(S: Site, c: V2, t: V2, n: V2) {
  const M = S.M, L = GLASS.L, W = GLASS.W, H = GLASS.H, eave = 11.0;
  const ring = rectRing(c, t, n, L / 2, W / 2);
  const y0 = Math.max(...ring.map(([x, z]) => M.g(x, z))), lo = Math.min(...ring.map(([x, z]) => M.g(x, z)));
  M.G.prism('granite', insetOut(ring, 1.2), lo - 0.8, y0 + 0.45);
  const es = ringEdges(ring, 1);
  const fin = M.unit('fin', 'white');
  for (const e of es) {
    // glazed walls, a share of panes lit warm at night (the air-conditioned halls are open till evening)
    const bays = Math.max(2, Math.round(e.len / 2.6)), bw = e.len / bays;
    for (let f = 0; f < 3; f++) {
      const ya = y0 + 0.45 + f * ((eave - 0.45) / 3), yb = ya + (eave - 0.45) / 3;
      for (let k = 0; k < bays; k++) M.wallQuad(M.rand() < 0.5 ? warm('glass') : 'glass', e, k * bw + 0.06, (k + 1) * bw - 0.06, ya + 0.06, yb - 0.06, 0.02);
      M.wallBox('white', e, 0, e.len, yb - 0.12, yb + 0.12, 0.25);
    }
    for (let k = 0; k <= bays; k++) { const q = at(e, k * bw); M.onWall(fin, q[0], y0 + 0.45, q[1], e.n, 0.22, eave - 0.45, 0.3); }
  }
  // the gable roof of glass from the eaves to the ridge at H, white rafters, a ridge beam
  const P = (u: number, v: number, yy: number): V3 => [c[0] + t[0] * u + n[0] * v, yy, c[1] + t[1] * u + n[1] * v];
  for (const s of [-1, 1]) {
    M.G.quad('glass', P(-L / 2 - 0.4, s * (W / 2 + 0.4), y0 + eave), P(L / 2 + 0.4, s * (W / 2 + 0.4), y0 + eave), P(L / 2 + 0.4, 0, y0 + H), P(-L / 2 - 0.4, 0, y0 + H), [n[0] * s, 1.2, n[1] * s]);
    // the gable ends
    M.G.triF('glass', P(s * L / 2, -W / 2, y0 + eave), P(s * L / 2, W / 2, y0 + eave), P(s * L / 2, 0, y0 + H), [t[0] * s, 0, t[1] * s]);
  }
  const rk = Math.round(L / 3);
  for (let k = 0; k <= rk; k++) {
    const u = -L / 2 + (L * k) / rk;
    for (const s of [-1, 1]) M.G.beam('white', P(u, s * (W / 2 + 0.4), y0 + eave + 0.08), P(u, 0, y0 + H + 0.08), 0.18, 0.18);
  }
  M.G.beam('white', P(-L / 2 - 0.5, 0, y0 + H + 0.12), P(L / 2 + 0.5, 0, y0 + H + 0.12), 0.35, 0.35);
  // the mezzanine floor seen through the glass at the ends, and an entrance canopy on the side facing the garden (-n)
  const e0 = rectRing(c, t, n, L / 2 - 0.3, W / 2 - 0.3);
  M.G.prism('white', e0, y0 + 6.0, y0 + 6.35, null);
  const d0 = P(-3, -W / 2 - 3.2, 0), d1 = P(3, -W / 2 - 3.2, 0);
  M.G.beam('white', [d0[0], y0 + 3.6, d0[2]], [d1[0], y0 + 3.6, d1[2]], 3.6, 0.3);
  for (const s of [-1, 1]) { const q = P(s * 3, -W / 2 - 4.6, 0); M.G.post('white', q[0], q[2], y0, y0 + 3.5, 0.12, 0.12, 6); }
  // palms by the doors
  for (const s of [-1, 1]) { const q = P(s * 8, -W / 2 - 3.5, 0); S.C.grove.palm(q[0], q[2], 7.5 + M.rand() * 2); }
}

/** The musical fountain: jets in rows along the basin's long axis and arcs, low ripple jets, and the seat gallery. */
function musicalFountain(S: Site, basin: V2[], show: Fountain, taken: V2[][]) {
  const M = S.M, c = centreOf(basin);
  // the basin's long axis: the farthest pair of points
  let a = basin[0], b = basin[1], best = 0;
  for (const p of basin) for (const q of basin) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d > best) { best = d; a = p; b = q; } }
  const t = norm([b[0] - a[0], b[1] - a[1]]), n: V2 = [-t[1], t[0]];
  let hi = -Infinity;
  for (const [x, z] of basin) hi = Math.max(hi, M.g(x, z));
  const wy = hi + 0.1;
  // the nozzle line (a low steel pipe frame under the water)
  M.G.beam('darkSteel', [c[0] - t[0] * best * 0.32, wy + 0.12, c[1] - t[1] * best * 0.32], [c[0] + t[0] * best * 0.32, wy + 0.12, c[1] + t[1] * best * 0.32], 0.5, 0.25);
  show.jet(c[0], wy, c[1], 14, 1.2, 0);
  for (let k = 1; k <= 4; k++) for (const s of [-1, 1]) { const u = s * k * best * 0.075; show.jet(c[0] + t[0] * u, wy, c[1] + t[1] * u, 10 - k * 1.5, 0.9, k % 3); }
  for (let k = 0; k < 14; k++) {
    const f = -0.42 + (0.84 * k) / 13;
    for (const s of [-1, 1]) show.jet(c[0] + t[0] * best * f + n[0] * s * 4.5, wy, c[1] + t[1] * best * f + n[1] * s * 4.5, 2.6 + 1.8 * Math.cos(f * Math.PI * 2.5) ** 2, 0.5, (k + (s > 0 ? 1 : 2)) % 3);
  }
  // the gallery: on the side of the basin facing the north-west (+z)
  const side: V2 = n[1] > 0 ? n : [-n[0], -n[1]];
  const edge = basin.reduce((m, p) => Math.max(m, (p[0] - c[0]) * side[0] + (p[1] - c[1]) * side[1]), -Infinity);
  const gc: V2 = [c[0] + side[0] * (edge + 2.5), c[1] + side[1] * (edge + 2.5)];
  const rows = 6, rowD = 0.9, rise = 0.42, gw = 26;
  const tt: V2 = [-side[1], side[0]], g0 = M.g(gc[0], gc[1]);
  for (let r = 0; r < rows; r++) {
    const off = r * rowD, top = g0 + (r + 1) * rise;
    const A: V2 = [gc[0] + side[0] * off - tt[0] * (gw / 2 - r * 0.5), gc[1] + side[1] * off - tt[1] * (gw / 2 - r * 0.5)];
    const B: V2 = [gc[0] + side[0] * off + tt[0] * (gw / 2 - r * 0.5), gc[1] + side[1] * off + tt[1] * (gw / 2 - r * 0.5)];
    const mid: V2 = [(A[0] + B[0]) / 2 + side[0] * rowD / 2, (A[1] + B[1]) / 2 + side[1] * rowD / 2];
    M.G.box(r % 2 ? 'paintMaroon' : 'paintPink', mid[0], (g0 - 0.5 + top) / 2, mid[1], Math.hypot(B[0] - A[0], B[1] - A[1]), top - g0 + 0.5, rowD, -Math.atan2(tt[1], tt[0]));
  }
  // the control and projection booth behind the top row
  const bq: V2 = [gc[0] + side[0] * (rows * rowD + 3), gc[1] + side[1] * (rows * rowD + 3)];
  M.G.box('cream', bq[0], g0 + 1.4, bq[1], 4.5, 3.6, 3.2, -Math.atan2(tt[1], tt[0]));
  M.G.box('darkGlass', bq[0] - side[0] * 1.62, g0 + 2.2, bq[1] - side[1] * 1.62, 3.4, 1.0, 0.05, -Math.atan2(tt[1], tt[0]));
  taken.push(rectRing([gc[0] + side[0] * 4, gc[1] + side[1] * 4], tt, side, gw / 2 + 1, 6));
}

/**
 * The Super Tree: a tapering trunk wrapped in a vertical garden carrying two glass lift shafts, a crown of steel branches
 * flaring out like an inverted cone with planted panels between them, the glass deck inside the crown and the open deck on
 * top at 30 m, its branches lit at night.
 */
function superTree(S: Site, c: V2) {
  const M = S.M, y = M.g(c[0], c[1]);
  const crown0 = y + 15, top = y + 29.5, r0 = 2.7, rTop = 10.5, nb = 16;
  // the plaza and the lobby round the base
  M.G.post('granite', c[0], c[1], y - 0.6, y + 0.3, 11.5, 11.5, 20);
  M.G.post(warm('glass'), c[0], c[1], y + 0.3, y + 3.6, 5.0, 5.0, 12);
  M.G.post('white', c[0], c[1], y + 3.6, y + 4.0, 5.8, 5.8, 12);
  // the trunk, tapering from the lobby to the crown, in bands of planted green
  for (let k = 0; k < 4; k++) {
    const ya = y + 4.0 + k * 2.75, yb = ya + 2.75, ra = 3.6 - k * 0.22, rb = 3.6 - (k + 1) * 0.22;
    M.G.post(k % 2 ? 'green' : 'paintGreen', c[0], c[1], ya, yb, ra, rb, 10);
  }
  // two glass lift shafts on opposite sides, up into the crown
  for (const s of [0, Math.PI]) { const p: V2 = [c[0] + Math.cos(s) * 3.0, c[1] + Math.sin(s) * 3.0]; M.G.box(warm('glass'), p[0], y + 13.5, p[1], 1.5, 19, 1.5, -s); }
  // the crown: ribs from the trunk top flaring to the rim; planted panels on alternate cells, open cells between
  const R = (f: number) => r0 + (rTop - r0) * Math.pow(f, 0.8), Y = (f: number) => crown0 + (top - crown0) * f;
  const P = (k: number, f: number): V3 => { const a = (k / nb) * Math.PI * 2; return [c[0] + Math.cos(a) * R(f), Y(f), c[1] + Math.sin(a) * R(f)]; };
  const tiers = [0, 0.34, 0.67, 1];
  for (let k = 0; k < nb; k++) {
    for (let j = 0; j + 1 < tiers.length; j++) {
      M.G.beam('darkSteel', P(k, tiers[j]), P(k, tiers[j + 1]), 0.3, 0.3);
      if ((k + j) % 2 === 0) {
        const a = P(k, tiers[j]), b = P(k + 1, tiers[j]), cc = P(k + 1, tiers[j + 1]), d = P(k, tiers[j + 1]);
        const m = (k + 0.5) / nb * Math.PI * 2;
        M.G.quad(j === 1 ? 'green' : 'paintGreen', a, b, cc, d, [Math.cos(m), -0.6, Math.sin(m)], true);
      }
    }
    M.G.beam('white@0.6', P(k, 0.05), [P(k, 1)[0], P(k, 1)[1] + 0.2, P(k, 1)[2]], 0.07, 0.07);
    M.G.beam('darkSteel', P(k, 0.67), P(k + 1, 0.67), 0.18, 0.18);
  }
  // the glass deck inside the crown, and the open deck on top: a white rim, a railing and planters
  const deckY = Y(0.67) - 0.2;
  M.G.post('white', c[0], c[1], deckY - 0.4, deckY, R(0.67) - 0.6, R(0.67) - 1.2, 16);
  M.G.post(warm('glassBlue'), c[0], c[1], deckY, deckY + 3.0, R(0.67) - 1.4, R(0.67) - 1.4, 16);
  // the open deck: a white walkway ring round a planted centre, the branch tips rising past its rail
  M.G.post('white', c[0], c[1], top - 0.45, top + 0.1, rTop + 0.4, rTop - 0.2, 24);
  M.G.post('green', c[0], c[1], top + 0.1, top + 0.45, rTop - 2.6, rTop - 2.8, 16);
  for (let k = 0; k < nb; k++) {
    const a = (k / nb) * Math.PI * 2, p1 = P(k, 1);
    M.G.beam('darkSteel', [p1[0], p1[1], p1[2]], [c[0] + Math.cos(a) * (rTop + 1.6), top + 2.6, c[1] + Math.sin(a) * (rTop + 1.6)], 0.16, 0.16);
  }
  const ring: V2[] = Array.from({ length: 16 }, (_, k) => [c[0] + Math.cos((k / 16) * Math.PI * 2) * (rTop + 0.2), c[1] + Math.sin((k / 16) * Math.PI * 2) * (rTop + 0.2)] as V2);
  for (let k = 0; k < ring.length; k++) {
    const a = ring[k], b = ring[(k + 1) % ring.length];
    M.G.beam('steel', [a[0], top + 1.15, a[1]], [b[0], top + 1.15, b[1]], 0.08, 0.08);
    M.G.post('steel', a[0], a[1], top + 0.1, top + 1.2, 0.05, 0.05, 3);
  }
  M.G.post('white@0.6', c[0], c[1], top - 0.6, top - 0.45, rTop + 0.42, rTop + 0.42, 24, true);
  const planter = M.custom('leisure:planter', 'green', () => flatGeo(new THREE.IcosahedronGeometry(1, 0).scale(1, 0.6, 1)));
  for (let k = 0; k < ring.length; k += 2) { const [x, z] = ring[k]; M.put(planter, c[0] + (x - c[0]) * 0.86, top + 0.4, c[1] + (z - c[1]) * 0.86, k, 0.8, 0.8, 0.8); }
}

/** The zip line: a launch tower with a roofed platform, two parallel cables sagging to a landing deck. */
function zipLine(S: Site, a: V2, b: V2) {
  const M = S.M, L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = norm([b[0] - a[0], b[1] - a[1]]), n: V2 = [-t[1], t[0]];
  const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]), H = 16, Hb = 4.5;
  // the launch tower: four steel legs, cross braces, a stair and a roofed platform
  const legs: V2[] = [[-2.2, -2.2], [2.2, -2.2], [2.2, 2.2], [-2.2, 2.2]].map(([u, v]) => [a[0] + t[0] * u + n[0] * v, a[1] + t[1] * u + n[1] * v] as V2);
  for (const q of legs) M.G.post('craneRed', q[0], q[1], ya - 0.5, ya + H + 2.8, 0.2, 0.18, 6);
  for (let l = 0; l < 4; l++) for (let k = 0; k < 4; k++) {
    const p = legs[k], q = legs[(k + 1) % 4], y0 = ya + l * (H / 4), y1 = ya + (l + 1) * (H / 4);
    M.G.beam('darkSteel', [p[0], y0, p[1]], [q[0], y1, q[1]], 0.08, 0.08);
  }
  M.G.box('bronze', a[0], ya + H, a[1], 5.6, 0.3, 5.6, -Math.atan2(t[1], t[0]));
  M.G.post('roofRed', a[0], a[1], ya + H + 2.8, ya + H + 4.2, 4.6, 0.2, 4);
  for (let k = 0; k < 6; k++) { const y0 = ya + (H * k) / 6, y1 = ya + (H * (k + 1)) / 6, s = k % 2 ? 1 : -1; M.G.beam('darkSteel', [a[0] - t[0] * 3.4 + n[0] * s * 1.4, y0, a[1] - t[1] * 3.4 + n[1] * s * 1.4], [a[0] - t[0] * 3.4 - n[0] * s * 1.4, y1, a[1] - t[1] * 3.4 - n[1] * s * 1.4], 1.0, 0.12); }
  // the landing deck
  M.G.box('bronze', b[0], yb + Hb, b[1], 5, 0.3, 5, -Math.atan2(t[1], t[0]));
  for (const [u, v] of [[-2, -2], [2, -2], [2, 2], [-2, 2]]) { const q: V2 = [b[0] + t[0] * u + n[0] * v, b[1] + t[1] * u + n[1] * v]; M.G.post('darkSteel', q[0], q[1], yb - 0.4, yb + Hb + 2.2, 0.15, 0.15, 6); }
  M.G.beam('darkSteel', [b[0] - n[0] * 2.4, yb + Hb + 2.2, b[1] - n[1] * 2.4], [b[0] + n[0] * 2.4, yb + Hb + 2.2, b[1] + n[1] * 2.4], 0.2, 0.2);
  // two cables with a gentle sag, and a rider half way down one of them
  const k = 16;
  for (const s of [-0.9, 0.9]) {
    for (let i = 0; i < k; i++) {
      const f0 = i / k, f1 = (i + 1) / k;
      const Y = (f: number) => ya + H + 2.2 + (yb + Hb + 2.0 - ya - H - 2.2) * f - 3.2 * 4 * f * (1 - f);
      const P0: V3 = [a[0] + t[0] * L * f0 + n[0] * s, Y(f0), a[1] + t[1] * L * f0 + n[1] * s];
      const P1: V3 = [a[0] + t[0] * L * f1 + n[0] * s, Y(f1), a[1] + t[1] * L * f1 + n[1] * s];
      M.G.beam('darkSteel', P0, P1, 0.05, 0.05);
      if (s > 0 && i === 9) {
        M.G.beam('black', P0, [P0[0], P0[1] - 1.4, P0[2]], 0.04, 0.04);
        M.G.box('paintOrange', P0[0], P0[1] - 1.8, P0[2], 0.5, 0.8, 0.45);
      }
    }
  }
}

/** The mist path: a paved walk lined with rocks and fog posts, wrapped in see-through mist. */
function mistPath(S: Site, mist: Mist, line: V2[]) {
  const M = S.M;
  for (const { p, t } of stations(line, 2.4)) {
    for (const s of [-1, 1]) {
      const q: V2 = [p[0] - t[1] * s * 2.0, p[1] + t[0] * s * 2.0], y = M.g(q[0], q[1]);
      if (M.rand() < 0.5) rock(M, q[0], q[1], 0.5 + M.rand() * 0.4, 0.6, M.rand() * 6.3, 'granite');
      else M.G.post('darkSteel', q[0], q[1], y - 0.2, y + 1.2, 0.05, 0.05, 4);
      mist.puff(q[0] - t[1] * s * -0.8, y + 0.6, q[1] + t[0] * s * -0.8, 1.6 + M.rand() * 0.8, 0.45);
    }
  }
}

/** A tree house: a broad shade tree with a timber hut on a railed platform among its lower boughs, and a ladder. */
function treeHouse(S: Site, p: V2) {
  const M = S.M, y = M.g(p[0], p[1]);
  S.C.grove.tree(p[0], p[1], 7.5, 15);
  const h = 4.2, q: V2 = [p[0] + 1.2, p[1] + 0.8];
  M.G.box('bronze', q[0], y + h, q[1], 4.2, 0.25, 4.2);
  for (const [u, v] of [[-1.9, -1.9], [1.9, -1.9], [1.9, 1.9], [-1.9, 1.9]]) M.G.post('bronze', q[0] + u, q[1] + v, y - 0.3, y + h, 0.12, 0.12, 5);
  M.G.box('sand', q[0], y + h + 1.2, q[1], 2.6, 2.2, 2.6);
  M.G.post('roofRed', q[0], q[1], y + h + 2.3, y + h + 3.6, 2.4, 0.15, 4);
  M.G.beam('bronze', [q[0] + 2.1, y, q[1] + 1.0], [q[0] + 2.1, y + h, q[1] + 0.2], 0.6, 0.08);
}

/** The kids' zone: a toy train on an oval track, a small giant wheel and a trampoline, on a soft-floored yard. */
function kidsZone(S: Site, c: V2, taken: V2[][]) {
  const M = S.M, y = M.g(c[0], c[1]);
  // the train track: an oval of rails
  const oval: V2[] = Array.from({ length: 24 }, (_, k) => [c[0] + Math.cos((k / 24) * Math.PI * 2) * 11, c[1] + Math.sin((k / 24) * Math.PI * 2) * 6] as V2);
  for (let k = 0; k < oval.length; k++) {
    const a = oval[k], b = oval[(k + 1) % oval.length];
    M.G.beam('darkSteel', [a[0], M.g(a[0], a[1]) + 0.12, a[1]], [b[0], M.g(b[0], b[1]) + 0.12, b[1]], 0.9, 0.12);
  }
  // the train: an engine and three open cars
  for (let k = 0; k < 4; k++) {
    const a = (k / 24) * Math.PI * 2 + 0.5, p: V2 = [c[0] + Math.cos(a) * 11, c[1] + Math.sin(a) * 6];
    const tg = Math.atan2(Math.cos(a) * 6, -Math.sin(a) * 11);
    M.G.box(k === 0 ? 'busRed' : 'paintBlue', p[0], y + 0.8, p[1], 2.0, k === 0 ? 1.4 : 0.9, 1.1, -tg);
    if (k === 0) M.G.post('black', p[0], p[1], y + 1.5, y + 2.1, 0.2, 0.25, 6);
  }
  // the giant wheel at the oval's end
  const w: V2 = [c[0] + 15, c[1] + 2], wy = M.g(w[0], w[1]);
  for (const s of [-1, 1]) { M.G.beam('steel', [w[0] - 2.2, wy, w[1] + s * 1.0], [w[0], wy + 5.2, w[1] + s * 1.0], 0.15, 0.15); M.G.beam('steel', [w[0] + 2.2, wy, w[1] + s * 1.0], [w[0], wy + 5.2, w[1] + s * 1.0], 0.15, 0.15); }
  const R = 4.2;
  for (let k = 0; k < 12; k++) {
    const a0 = (k / 12) * Math.PI * 2, a1 = ((k + 1) / 12) * Math.PI * 2;
    for (const s of [-1, 1]) M.G.beam('paintYellow', [w[0] + Math.cos(a0) * R, wy + 5.2 + Math.sin(a0) * R, w[1] + s * 0.9], [w[0] + Math.cos(a1) * R, wy + 5.2 + Math.sin(a1) * R, w[1] + s * 0.9], 0.1, 0.1);
    if (k % 2 === 0) {
      M.G.beam('paintYellow', [w[0], wy + 5.2, w[1]], [w[0] + Math.cos(a0) * R, wy + 5.2 + Math.sin(a0) * R, w[1]], 0.08, 0.08);
      M.G.box((['busRed', 'paintBlue', 'paintGreen'] as MKey[])[(k / 2) % 3], w[0] + Math.cos(a0) * R, wy + 5.2 + Math.sin(a0) * R - 0.7, w[1], 0.9, 0.9, 1.0);
    }
  }
  // a trampoline
  const tr: V2 = [c[0] - 15, c[1] - 1], ty = M.g(tr[0], tr[1]);
  M.G.post('black', tr[0], tr[1], ty + 0.6, ty + 0.75, 2.4, 2.4, 12);
  M.G.post('paintBlue', tr[0], tr[1], ty, ty + 0.62, 2.5, 2.5, 12, true);
  taken.push(oval);
}

/** The traditional vegetable garden: rows of raised beds with greens, a trellis of gourds, a scarecrow. */
function vegBeds(S: Site, c: V2, taken: V2[][]) {
  const M = S.M;
  const rows = 6, L = 14;
  for (let r = 0; r < rows; r++) {
    const a: V2 = [c[0] - L / 2, c[1] + (r - rows / 2) * 2.2], b: V2 = [c[0] + L / 2, a[1]];
    if (!inside(a, S.site) || !inside(b, S.site)) continue;
    const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    M.G.beam('brick', [a[0], ya + 0.1, a[1]], [b[0], yb + 0.1, b[1]], 1.3, 0.6);
    M.G.beam(r % 2 ? 'paintGreen' : 'grass', [a[0], ya + 0.45, a[1]], [b[0], yb + 0.45, b[1]], 1.1, 0.2);
  }
  const p: V2 = [c[0] + L / 2 + 2, c[1]], y = M.g(p[0], p[1]);
  M.G.post('bronze', p[0], p[1], y, y + 2.2, 0.06, 0.06, 4);
  M.G.beam('bronze', [p[0], y + 1.7, p[1] - 0.8], [p[0], y + 1.7, p[1] + 0.8], 0.08, 0.08);
  M.G.box('paintOrange', p[0], y + 1.6, p[1], 0.35, 0.6, 0.3);
  taken.push([[c[0] - L / 2, c[1] - 7], [c[0] + L / 2, c[1] - 7], [c[0] + L / 2, c[1] + 7], [c[0] - L / 2, c[1] + 7]]);
}

// ==================================================================================================== geometry

function norm(v: V2): V2 { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }
function circle(c: V2, r: number, n = 14): V2[] { return Array.from({ length: n }, (_, i) => [c[0] + Math.cos((i / n) * Math.PI * 2) * r, c[1] + Math.sin((i / n) * Math.PI * 2) * r] as V2); }
function rectRing(c: V2, t: V2, n: V2, hu: number, hv: number): V2[] {
  return [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [c[0] + t[0] * u + n[0] * v, c[1] + t[1] * u + n[1] * v] as V2);
}
/** A ring grown outwards by d (rectangles and gentle outlines). */
function insetOut(ring: V2[], d: number): V2[] {
  const c = centreOf(ring);
  return ring.map(([x, z]) => { const dx = x - c[0], dz = z - c[1], l = Math.hypot(dx, dz) || 1; return [x + (dx / l) * d * 1.2, z + (dz / l) * d * 1.2] as V2; });
}
