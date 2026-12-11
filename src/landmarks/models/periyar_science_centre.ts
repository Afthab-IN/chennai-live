// Periyar Science and Technology Centre and the B. M. Birla Planetarium (OSM way 35015788; the planetarium is the OSM
// point n410718772), Gandhi Mandapam Road, Kotturpuram, run by the Tamil Nadu Science and Technology Centre on about
// 22 acres. The planetarium opened on 11 May 1988 (President R. Venkataraman) and reopened in November 2019 with a Zeiss
// hybrid system under a 15 m perforated aluminium dome; the galleries ring a cluster of tiled-roof halls behind it, and
// the outdoor parks (science, traffic, energy and eco or "evolution" park with life-size dinosaurs) lie round them. The
// gate is on Gandhi Mandapam Road at the west end of a 250 m approach strip.
//
// MAPPED (read from the record at build time):
//   - the outline w35015788 (compound walls; the approach strip's walls painted with science murals); the gate where the
//     drive w24775597 and w1188573812 meet Gandhi Mandapam Road, and the drive itself (lamps, parked cars along it);
//   - every building and satellite footprint the tiles leave to the model, on its footprint at its measured height: the
//     main building w211900037, split into the planetarium hall (its southern block, where the planetarium point lies)
//     and the galleries (its neck and northern block); the round pavilion w372004565; the halls and offices to the north
//     (w354504412, w354504417, w354504488, w355094824); the gate office o998751fa; the café kiosk o3e3c1f56 (by the OSM
//     café point); the small exhibit shelters and sheds round the parks;
//   - the parks: Science Park w371874548 (the rocket and the simple machines), Traffic Park w371874549 (a road loop with
//     signals and children's cars), Energy park w371874547 (solar tables and a wind turbine), Eco park w371874546 with its
//     loop path w371874553 (the dinosaurs of the Evolution Park), and the playground w371874545 (OSM, not in the record,
//     placed by its model-frame position) with the HF-24 Marut on its stilts.
// TRACED (Esri World Imagery): the planetarium's faceted white dome, about 23 m across, centred on the mapped point; the
//   brown tiled roofs and the two glazed roofs of the galleries.
// FROM REFERENCES: the planetarium (Wikipedia; planetariums-database.org, Aug 2025; News Today 4 Dec 2019); the old GOTO
//   GM-II projector shown outside the entrance since May 2017 as "The Resting Giant" (planetariums-database); the
//   galleries (TNSTC pages); the HF-24 Marut 1T BD888 on stilts (warbirds.in 2008, AirHistory Feb 2025); the life-size
//   dinosaurs ending with modern man (TNSTC); the rocket model and simple machines (Wikipedia caption, Commons 2023);
//   the bronze Aryabhata statue (blog 2011); the Yuri Gagarin bust unveiled about 4 Nov 2026 (Dinamalar, ETV Bharat).
// ILLUSTRATED: the dome's height and drum, the portico, the galleries' roof forms, every exhibit's form and place, the
//   statues' places, the gate and its boards (the real board's wording was not verified: the names are written as the
//   centre uses them), the murals, lamps and cars. The grounds' trees are the city's illustrated trees.
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery; Wikipedia "Birla Planetarium, Chennai"; planetariums-
//   database.org; TNSTC pages; News Today (2019); DT Next (2018, 2025); warbirds.in; Dinamalar and ETV Bharat (Nov 2026).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, type V3, at, centreOf, ringArea, ringEdges, warm, solar } from './_campus';
import { medSite, gateOn, signText, carRow } from './_medcampus';
import { block, clip, PRESETS } from './_modern';
import { boundary, jet } from './_univ';
import { seatedFigure, tube } from './_memorial';
import { inside } from './_airport';
import { lineDist, zooHouse } from './_zoo';
import { fauna } from './_zoofauna';
import { flatGeo, hut, lampsAlong, stations, yawTo } from './_leisure';

const ID = {
  MAIN: 'w211900037', ROUND: 'w372004565', GATE_OFFICE: 'o998751fa-749b-43', CAFE: 'o3e3c1f56-3c20-42',
  DRIVE: 'w24775597', GATE_ROAD: 'w1188573812', PLANET: 'n410718772',
  SCIENCE: 'w371874548', TRAFFIC: 'w371874549', ENERGY: 'w371874547', ECO: 'w371874546', ECO_LOOP: 'w371874553',
  NORTH: ['w354504412', 'w354504417', 'w354504488'],
};
/** the playground w371874545 (OSM, not in the record), in the model frame */
const PLAY: V2[] = [[53.5, -66.4], [52.8, -117.3], [30.0, -116.9], [30.7, -65.9]];
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1988);
  const { group, C, M } = S;
  const notes: string[] = [];
  const site = S.site;
  const taken: V2[][] = [];
  const free = (p: V2, pad = 1.5) => inside(p, site) && !taken.some((r) => inside(p, r) || lineDist(p, [...r, r[0]]) < pad);
  const planet = S.byId(ID.PLANET)?.pt;

  // ================================================================ walls, the gate, the approach strip
  const gate = gateOn(S, [ID.GATE_ROAD, ID.DRIVE], null, 0.4);
  const gaps: [V2, number][] = gate ? [[gate.p, 5]] : [];
  for (const e of ringEdges(site, 0.5)) {
    const road = e.n[0] > 0.7 && e.a[0] > 300;
    boundary(M, [e.a, e.b], road ? 1.0 : 2.3, { mat: road ? 'stone' : 'cream', cop: 'stone', t: 0.3, gaps, step: 20, rail: road ? 'darkSteel' : null, railH: 1.2 });
  }
  // murals on the inner faces of the strip's walls (bands of colour every few metres)
  const murals: MKey[] = ['paintBlue', 'paintYellow', 'paintOrange', 'paintGreen', 'paintViolet', 'paintCyan', 'paintPink'];
  let nm = 0;
  for (const e of ringEdges(site, 40)) {
    if (Math.min(e.a[0], e.b[0]) < 90 || Math.abs(e.t[1]) > 0.3) continue;
    const inward: V2 = [-e.n[0], -e.n[1]];
    const f = { ...e, n: inward };
    for (let u = 4; u + 3.2 < e.len - 4; u += 4.2, nm++) {
      const p = at(e, u + 1.6), y = M.g(p[0], p[1]);
      M.wallQuad(murals[nm % murals.length], f, u, u + 3.2, y + 0.4, y + 2.0, 0.17);
      M.wallQuad('white', f, u + 0.7, u + 2.5, y + 0.9, y + 1.5, 0.18);
    }
  }
  if (gate) gateBoards(S, gate.p, gate.n);
  notes.push(`The gate on Gandhi Mandapam Road with its name boards (wording as the centre writes its names; the real boards were not verified) and the approach strip's walls painted with ${nm} science murals (illustrated).`);

  // ================================================================ the main building: the planetarium hall and the galleries
  const main = S.byId(ID.MAIN);
  if (main?.ring) {
    S.done.add(main.id);
    taken.push(main.ring);
    // the southern block (where the planetarium point lies) and the rest, cut at the neck's south end
    const cutZ = planet ? planet[1] + 17 : -48;
    const south = clip(main.ring, 1, cutZ, false), north = clip(main.ring, 1, cutZ, true);
    if (south.length >= 3) planetarium(S, south, planet ?? centreOf(south));
    if (north.length >= 3) galleries(S, north);
    notes.push('The main building split at the neck: the planetarium hall with its faceted white dome (traced, about 23 m across, its height and drum illustrated) and the galleries under brown tiled roofs with two glazed roofs (traced).');
  }

  // ================================================================ the other buildings
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    const ring = b.ring!, h = S.hOf(b, 4);
    taken.push(ring);
    nb++;
    if (b.id === ID.ROUND) { roundPavilion(S, ring, Math.max(4.3, h)); continue; }
    if (ID.NORTH.includes(b.id)) { block(M, ring, Math.max(h, 4.5), 'punchedOffice', { wall: 'cream', facade: { ...PRESETS.punchedOffice, wall: 'cream', floor: 3.6, bay: 3.4, win: [1.8, 1.4] } }); continue; }
    if (b.id === ID.GATE_OFFICE) { zooHouse(M, ring, 4.2, { wall: 'cream', roof: 'flat', lit: 0.8, door: 'darkGlass' }); continue; }
    if (b.id === ID.CAFE) { zooHouse(M, ring, 3.4, { wall: 'paintYellow', roof: 'sheet', roofMat: 'roofGreen', lit: 0.8, door: 'darkGlass' }); continue; }
    if (inside(centreOf(ring), PLAY) || ringArea(ring) < 80) { shelter(S, ring, Math.min(h, 5.0)); continue; }
    zooHouse(M, ring, Math.min(h, 5.0), { wall: 'cream', roof: 'tile', roofMat: 'roofRed', lit: 0.4 });
  }
  notes.push(`${nb} other mapped buildings and footprints on their outlines (the small ones round the parks as open exhibit shelters).`);

  // ================================================================ the outdoor parks
  const sci = S.byId(ID.SCIENCE)?.ring, traf = S.byId(ID.TRAFFIC)?.ring, energy = S.byId(ID.ENERGY)?.ring, eco = S.byId(ID.ECO)?.ring;
  if (sci) scienceParkExhibits(S, sci, free);
  if (traf) trafficPark(S, traf);
  if (energy) energyPark(S, energy, free);
  const loop = S.byId(ID.ECO_LOOP)?.line;
  if (eco) evolutionPark(S, eco, loop, free);
  if (PLAY.every((p) => inside(p, site))) {
    // the HF-24 Marut on its stilts in the playground, nose to the west
    const c = centreOf(PLAY), y = M.g(c[0], c[1]);
    for (const [u, v] of [[2, 0], [-3, -1.2], [-3, 1.2]]) M.G.post('darkSteel', c[0] + u, c[1] + v, y - 0.3, y + 3.0, 0.14, 0.14, 6);
    jet(M, c, y + 1.4, yawTo(-S.F.east[0], -S.F.east[1]), { skin: 'steel', s: 1.35 });
    notes.push('The HF-24 Marut 1T (BD888) on stilts in the playground (its pose illustrated).');
  }
  notes.push('The rocket and simple machines in the Science Park, the road loop with signals in the Traffic Park, solar tables and a wind turbine in the Energy park and the life-size dinosaurs along the Eco park loop are illustrated in form and place.');

  // ================================================================ lamps and cars along the drive
  const drive = S.byId(ID.DRIVE)?.line?.filter((p) => inside(p, site));
  if (drive && drive.length >= 2) {
    lampsAlong(M, [drive], { step: 26, off: 4.2, head: 'lantern', h: 5.5, post: 'darkSteel', avoid: (p) => !free(p, 0.5) });
    for (let i = 0; i + 1 < drive.length; i++) {
      const a = drive[i], b = drive[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 40 || Math.abs(b[1] - a[1]) > L * 0.3) continue;
      // parked cars along the strip, on the south side of the drive
      const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      const nn: V2 = t[0] > 0 ? [t[1], -t[0]] : [-t[1], t[0]];
      carRow(M, [a[0] + nn[0] * 6 + t[0] * 20, a[1] + nn[1] * 6 + t[1] * 20], [b[0] + nn[0] * 6 - t[0] * 30, b[1] + nn[1] * 6 - t[1] * 30], [-nn[0], -nn[1]], { share: 0.5 });
    }
  }

  C.build(group);
  notes.unshift('Periyar Science and Technology Centre and the B. M. Birla Planetarium: the faceted white planetarium dome over its hall with the old Goto projector at the door, the tiled galleries, the science, traffic, energy and evolution parks with the rocket, the Marut and the dinosaurs, and the long approach from Gandhi Mandapam Road.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ==================================================================================================== parts

type Site = ReturnType<typeof medSite>;

/** Name boards at the gate: a frame on the forecourt facing the road, and the planetarium's board beside it. */
function gateBoards(S: Site, p: V2, n: V2) {
  const { M, C, group } = S;
  const t: V2 = [n[1], -n[0]], yaw = Math.atan2(n[0], n[1]);
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * 5.6, p[1] + t[1] * s * 5.6], y = M.g(q[0], q[1]);
    M.G.box('stone', q[0], y + 1.2, q[1], 1.2, 3.4, 1.2, yaw);
    M.put(M.unit('box', 'lamp', false), q[0], y + 2.95, q[1], 0, 0.55, 0.5, 0.55);
  }
  // the board on two posts just inside the gate, to one side
  const b: V2 = [p[0] - n[0] * 4.5 + t[0] * 10, p[1] - n[1] * 4.5 + t[1] * 10], y = M.g(b[0], b[1]);
  for (const s of [-1, 1]) M.G.post('darkSteel', b[0] + t[0] * s * 3.6, b[1] + t[1] * s * 3.6, y - 0.3, y + 3.6, 0.12, 0.12, 6);
  M.G.box('paintBlue', b[0], y + 3.0, b[1], 7.8, 1.9, 0.25, yaw);
  const face: V2 = [n[0], n[1]];
  signText(C, group, 'பெரியார் அறிவியல் தொழில்நுட்ப மையம்', [b[0] + face[0] * 0.14, b[1] + face[1] * 0.14], y + 3.45, face, { h: 0.55, color: '#ffffff', maxW: 7.4, glow: 0.6 });
  signText(C, group, 'PERIYAR SCIENCE AND TECHNOLOGY CENTRE', [b[0] + face[0] * 0.14, b[1] + face[1] * 0.14], y + 2.75, face, { h: 0.45, color: '#ffe9a8', maxW: 7.4, glow: 0.6, font: SANS });
  const b2: V2 = [p[0] - n[0] * 4.5 - t[0] * 10, p[1] - n[1] * 4.5 - t[1] * 10], y2 = M.g(b2[0], b2[1]);
  for (const s of [-1, 1]) M.G.post('darkSteel', b2[0] + t[0] * s * 3.2, b2[1] + t[1] * s * 3.2, y2 - 0.3, y2 + 3.6, 0.12, 0.12, 6);
  M.G.box('black', b2[0], y2 + 3.0, b2[1], 7.0, 1.9, 0.25, yaw);
  signText(C, group, 'பி.எம். பிர்லா கோளரங்கம்', [b2[0] + face[0] * 0.14, b2[1] + face[1] * 0.14], y2 + 3.45, face, { h: 0.55, color: '#ffffff', maxW: 6.6, glow: 0.6 });
  signText(C, group, 'B.M. BIRLA PLANETARIUM', [b2[0] + face[0] * 0.14, b2[1] + face[1] * 0.14], y2 + 2.75, face, { h: 0.5, color: '#9fd3ff', maxW: 6.6, glow: 0.6, font: SANS });
}

/**
 * The planetarium hall on the southern block: a flat-roofed hall round a ten-sided drum, the faceted white dome with
 * ribs and a finial, a portico on the west side and the old Goto projector on a plinth before it.
 */
function planetarium(S: Site, ring: V2[], c: V2) {
  const M = S.M, y0 = Math.max(...ring.map(([x, z]) => M.g(x, z))), lo = Math.min(...ring.map(([x, z]) => M.g(x, z)));
  const hallTop = y0 + 6.5;
  M.G.walls('cream', ring, lo - 1.5, hallTop);
  M.G.cap('concrete', ring, hallTop, 1);
  for (const e of ringEdges(ring, 1)) {
    M.wallQuad('offwhite', e, -0.05, e.len + 0.05, hallTop - 0.6, hallTop + 0.15, 0.08);
    M.wallQuad('darkConcrete', e, 0, e.len, lo - 0.5, y0 + 0.5, 0.04);
    // a band of high windows and a few doors
    const k = Math.floor(e.len / 4.5);
    for (let j = 0; j < k; j++) { const u = (j + 0.5) * (e.len / k); M.wallQuad(M.rand() < 0.3 ? warm('darkGlass') : 'darkGlass', e, u - 0.9, u + 0.9, y0 + 3.6, y0 + 4.8, 0.06); }
  }
  // the drum and the dome: ten facets, radius 11.5 m, rising to 18 m, white with raised ribs
  const R = 11.5, sides = 10, drumTop = hallTop + 2.6, rise = 8.5, rot = Math.PI / sides;
  M.G.post('white', c[0], c[1], hallTop - 0.2, drumTop, R + 0.2, R + 0.2, sides);
  M.G.post('offwhite', c[0], c[1], drumTop, drumTop + 0.35, R + 0.6, R + 0.6, sides);
  const prof: [number, number][] = [];
  for (let k = 0; k <= 6; k++) { const a = (k / 6) * (Math.PI / 2); prof.push([Math.max(0.001, R * Math.cos(a)), drumTop + 0.35 + rise * Math.sin(a)]); }
  const dome = new THREE.LatheGeometry(prof.map(([r, yy]) => new THREE.Vector2(r, yy)), sides, rot).translate(c[0], 0, c[1]);
  M.G.add('white', flatGeo(dome));
  for (let k = 0; k < sides; k++) {
    const a = rot + (k / sides) * Math.PI * 2;
    const pts: V3[] = prof.map(([r, yy]) => [c[0] + Math.sin(a) * (r + 0.12), yy + 0.06, c[1] + Math.cos(a) * (r + 0.12)]);
    for (let j = 0; j + 1 < pts.length; j++) M.G.beam('offwhite', pts[j], pts[j + 1], 0.35, 0.25);
  }
  M.G.post('steel', c[0], c[1], drumTop + 0.35 + rise - 0.2, drumTop + rise + 1.6, 0.6, 0.05, 8);
  // the portico on the west face (towards the drive), with the old projector and the statues before it
  const west: V2 = [-S.F.east[0], -S.F.east[1]];
  const e = ringEdges(ring, 3).reduce((b, x) => (x.n[0] * west[0] + x.n[1] * west[1] > b.n[0] * west[0] + b.n[1] * west[1] ? x : b));
  const yaw = -Math.atan2(e.t[1], e.t[0]);
  for (const u of [-5, -1.7, 1.7, 5]) { const q = at(e, e.len / 2 + u, 5.2); M.G.post('white', q[0], q[1], y0 - 0.3, y0 + 4.6, 0.32, 0.32, 10); }
  const pk = at(e, e.len / 2, 2.9);
  M.G.box('white', pk[0], y0 + 4.85, pk[1], 12.6, 0.5, 6.4, yaw);
  M.G.box('granite', pk[0], y0 - 0.3, pk[1], 12, 0.7, 6, yaw);
  M.wallQuad('darkGlass', e, e.len / 2 - 3, e.len / 2 + 3, y0, y0 + 3.4, 0.07);
  // "The Resting Giant": the Goto GM-II star projector, a dumbbell of two star spheres on a truss, on a plinth
  const g = at(e, e.len / 2 + 9, 11), gy = M.g(g[0], g[1]);
  M.G.box('granite', g[0], gy + 0.4, g[1], 3.2, 1.4, 2.0, yaw);
  M.G.beam('darkSteel', [g[0] - e.t[0] * 1.6, gy + 2.3, g[1] - e.t[1] * 1.6], [g[0] + e.t[0] * 1.6, gy + 2.3, g[1] + e.t[1] * 1.6], 0.5, 0.5);
  for (const s of [-1, 1]) M.G.add('darkGranite', flatGeo(new THREE.IcosahedronGeometry(0.85, 1).translate(g[0] + e.t[0] * s * 2.1, gy + 2.3, g[1] + e.t[1] * s * 2.1)));
  M.G.post('darkSteel', g[0], g[1], gy + 1.1, gy + 2.1, 0.25, 0.4, 8);
  // the bronze Aryabhata, seated, and the Gagarin bust (unveiled November 2026) by the forecourt
  const ar = at(e, e.len / 2 - 9, 11), ay = M.g(ar[0], ar[1]);
  M.G.box('granite', ar[0], ay + 0.6, ar[1], 2.2, 1.6, 2.2, yaw);
  seatedFigure(S.C.P, 'bronze', ar[0], ay + 1.4, ar[1], Math.atan2(e.n[0], e.n[1]), 2.0);
  const gb = at(e, e.len / 2 + 15, 8), gyb = M.g(gb[0], gb[1]);
  M.G.box('granite', gb[0], gyb + 0.8, gb[1], 0.9, 1.9, 0.9, yaw);
  M.G.add('bronze', flatGeo(new THREE.IcosahedronGeometry(0.32, 1).translate(gb[0], gyb + 2.15, gb[1])));
  M.G.add('bronze', flatGeo(new THREE.CylinderGeometry(0.28, 0.45, 0.5, 8).translate(gb[0], gyb + 1.95, gb[1])));
}

/** The galleries on the northern block: walls with window bands, a hipped tiled roof (stepped), two glazed roofs. */
function galleries(S: Site, ring: V2[]) {
  const M = S.M, y0 = Math.max(...ring.map(([x, z]) => M.g(x, z))), lo = Math.min(...ring.map(([x, z]) => M.g(x, z)));
  const eave = y0 + 5.6;
  M.G.walls('cream', ring, lo - 1.5, eave);
  for (const e of ringEdges(ring, 1)) {
    M.wallQuad('darkConcrete', e, 0, e.len, lo - 0.5, y0 + 0.5, 0.04);
    const k = Math.floor(e.len / 3.6);
    for (let j = 0; j < k; j++) { const u = (j + 0.5) * (e.len / k); M.wallQuad(M.rand() < 0.25 ? warm('darkGlass') : 'darkGlass', e, u - 0.8, u + 0.8, y0 + 1.6, y0 + 3.4, 0.05); }
    M.wallBox('roofRed', e, -0.4, e.len + 0.4, eave - 0.15, eave + 0.1, 0.8);
  }
  // the tiled roof: two stepped tiers of the footprint, the upper one a low hip
  M.G.cap('terracotta', ring, eave + 0.1, 1);
  const inner = scaleRing(ring, 0.82), inner2 = scaleRing(ring, 0.6);
  M.G.walls('terracotta', inner, eave + 0.1, eave + 1.3);
  M.G.cap('roofRed', inner, eave + 1.3, 1);
  M.G.walls('roofRed', inner2, eave + 1.3, eave + 2.2);
  M.G.cap('terracotta', inner2, eave + 2.2, 1);
  // the two glazed roofs (traced), raised over the courts, relative to the planetarium point
  const pp = S.byId(ID.PLANET)?.pt;
  if (pp) {
    for (const [dx, dz, w, d] of [[5, 113, 12, 11], [4, 92, 11.5, 14]] as [number, number, number, number][]) {
      const c: V2 = [pp[0] + dx, pp[1] + dz];
      if (!inside(c, ring)) continue;
      M.G.prism('glassBlue', [[c[0] - w / 2, c[1] - d / 2], [c[0] + w / 2, c[1] - d / 2], [c[0] + w / 2, c[1] + d / 2], [c[0] - w / 2, c[1] + d / 2]], eave, eave + 2.6);
    }
  }
}

/** The round pavilion: a ten-sided hall with a conical roof. */
function roundPavilion(S: Site, ring: V2[], h: number) {
  const c = centreOf(ring), r = Math.sqrt(ringArea(ring) / Math.PI);
  hut(S.M, c, r - 0.4, h, { wall: 'cream', roof: 'darkGranite', sides: 10, rise: r * 0.45, finial: 'steel', plinth: 'stone' });
}

/** An open exhibit shelter on a small footprint: posts and a hipped roof. */
function shelter(S: Site, ring: V2[], h: number) {
  const M = S.M, c = centreOf(ring), y = Math.max(...ring.map(([x, z]) => M.g(x, z))), top = y + Math.max(3.2, h - 1.2);
  for (const [x, z] of ring.slice(0, 6)) M.G.post('cream', x + (c[0] - x) * 0.08, z + (c[1] - z) * 0.08, y - 0.3, top, 0.13, 0.13, 6);
  const rr = Math.sqrt(ringArea(ring) / 2) * 1.05;
  const roof = new THREE.ConeGeometry(rr, 1.4, 4).rotateY(Math.PI / 4 - Math.atan2(ring[1][1] - ring[0][1], ring[1][0] - ring[0][0])).translate(c[0], top + 0.7, c[1]);
  M.G.add('roofRed', flatGeo(roof));
  M.G.box('stone', c[0], y + 0.05, c[1], rr * 1.1, 0.3, rr * 1.1);
}

/** The Science Park: a rocket on its pad and a row of simple machines (gear wheels, a lever, a pulley frame). */
function scienceParkExhibits(S: Site, ring: V2[], free: (p: V2, pad?: number) => boolean) {
  const M = S.M, c = centreOf(ring);
  const rp: V2 = [c[0] - 6, c[1] - 6];
  if (free(rp, 4)) {
    const y = M.g(rp[0], rp[1]);
    M.G.post('darkConcrete', rp[0], rp[1], y - 0.3, y + 0.8, 4.2, 4.2, 8);
    M.G.post('white', rp[0], rp[1], y + 0.8, y + 13.5, 0.95, 0.95, 12);
    M.G.post('white', rp[0], rp[1], y + 13.5, y + 16.0, 0.95, 0.12, 12);
    M.G.post('busRed', rp[0], rp[1], y + 10.2, y + 10.8, 0.97, 0.97, 12);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.4, q: V2 = [rp[0] + Math.cos(a) * 1.5, rp[1] + Math.sin(a) * 1.5];
      M.G.post('offwhite', q[0], q[1], y + 0.8, y + 7.0, 0.5, 0.5, 8);
      M.G.post('offwhite', q[0], q[1], y + 7.0, y + 8.3, 0.5, 0.06, 8);
    }
    M.G.box('paintOrange', rp[0], y + 6.5, rp[1] + 0.96, 0.6, 2.2, 0.05);
  }
  // simple machines along the park's paths: big painted gear wheels on frames, a see-saw lever, a pulley gantry
  const cols: MKey[] = ['paintYellow', 'paintBlue', 'busRed', 'paintGreen'];
  for (let k = 0; k < 5; k++) {
    const p: V2 = [c[0] + 14 + k * 6.5, c[1] + 8 - (k % 2) * 6];
    if (!free(p, 2)) continue;
    const y = M.g(p[0], p[1]);
    M.G.box('darkSteel', p[0], y + 1.0, p[1], 0.25, 2.2, 1.6);
    const gear = new THREE.CylinderGeometry(1.1, 1.1, 0.25, 12).rotateZ(Math.PI / 2).translate(p[0] + 0.25, y + 2.0, p[1]);
    M.G.add(cols[k % cols.length], flatGeo(gear));
    for (let j = 0; j < 12; j += 2) { const a = (j / 12) * Math.PI * 2; M.G.box(cols[k % cols.length], p[0] + 0.25, y + 2.0 + Math.sin(a) * 1.25, p[1] + Math.cos(a) * 1.25, 0.25, 0.3, 0.3); }
  }
}

/** The Traffic Park: a looped road with kerbs and markings, signals and a few children's cars. */
function trafficPark(S: Site, ring: V2[]) {
  const M = S.M, c = centreOf(ring);
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const loop: V2[] = [[x0 + 3, z0 + 3], [x1 - 3, z0 + 3], [x1 - 3, z1 - 3], [x0 + 3, z1 - 3]];
  for (let k = 0; k < 4; k++) {
    const a = loop[k], b = loop[(k + 1) % 4], ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    M.G.beam('tarmac', [a[0], ya + 0.05, a[1]], [b[0], yb + 0.05, b[1]], 4.0, 0.12);
    M.G.beam('marking', [a[0], ya + 0.12, a[1]], [b[0], yb + 0.12, b[1]], 0.15, 0.02);
    // a signal at each corner
    const y = M.g(a[0], a[1]);
    M.G.post('darkSteel', a[0] + 2.4, a[1] + 2.4, y, y + 3.0, 0.07, 0.07, 6);
    M.G.box('black', a[0] + 2.4, y + 3.2, a[1] + 2.4, 0.35, 0.95, 0.3);
    M.put(M.unit('box', k % 2 ? 'lampGreen' : 'aviationRed', false), a[0] + 2.4, y + 3.35, a[1] + 2.55, 0, 0.2, 0.2, 0.1);
  }
  const cols: MKey[] = ['busRed', 'paintBlue', 'paintYellow'];
  for (let k = 0; k < 3; k++) {
    const p: V2 = k === 0 ? [(x0 + x1) / 2, z0 + 3] : k === 1 ? [x1 - 3, (z0 + z1) / 2] : [x0 + 3, (z0 + z1) / 2 + 8];
    const y = M.g(p[0], p[1]);
    M.G.box(cols[k], p[0], y + 0.5, p[1], k === 0 ? 1.6 : 0.9, 0.6, k === 0 ? 0.9 : 1.6);
  }
  void c;
}

/** The Energy park: tables of solar panels and a small wind turbine. */
function energyPark(S: Site, ring: V2[], free: (p: V2, pad?: number) => boolean) {
  const M = S.M, c = centreOf(ring);
  const sub = scaleRing(ring, 0.45).map(([x, z]) => [x - 6, z] as V2);
  solar(M, sub, M.g(c[0], c[1]) + 0.8, { tilt: 0.22, row: 4.5, mat: 'boxBlue' });
  const p: V2 = [c[0] + 18, c[1] + 10];
  if (free(p, 3)) {
    const y = M.g(p[0], p[1]), h = 13;
    M.G.post('white', p[0], p[1], y - 0.3, y + h, 0.45, 0.25, 8);
    M.G.box('white', p[0], y + h, p[1] + 0.3, 0.7, 0.7, 1.6);
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2 + 0.3;
      M.G.beam('white', [p[0], y + h, p[1] + 1.15], [p[0] + Math.cos(a) * 5.5, y + h + Math.sin(a) * 5.5, p[1] + 1.15], 0.35, 0.12);
    }
  }
}

/** The Evolution Park in the Eco park: dinosaurs along the loop path, a sauropod by the loop's middle. */
function evolutionPark(S: Site, ring: V2[], loop: V2[] | undefined, free: (p: V2, pad?: number) => boolean) {
  const M = S.M, F = fauna(M), c = loop && loop.length > 3 ? centreOf(loop) : centreOf(ring);
  // the sauropod in the loop's middle, a tall long-necked statue
  if (free(c, 3)) sauropod(S, c, M.g(c[0], c[1]), 0.6);
  // tyrannosaurs and smaller ones along the path, facing it
  if (loop) {
    let k = 0;
    for (const { p, t } of stations(loop, 22, 6)) {
      const q: V2 = [p[0] - t[1] * 4.5 * (k % 2 ? 1 : -1), p[1] + t[0] * 4.5 * (k % 2 ? 1 : -1)];
      if (!free(q, 2)) { k++; continue; }
      F.facing('trex', q[0], q[1], t[1] * (k % 2 ? 1 : -1), -t[0] * (k % 2 ? 1 : -1), k % 3 === 0 ? 1.6 : 1.1);
      k++;
    }
  }
}

/** A long-necked sauropod statue (about 12 m tall) facing yaw. */
function sauropod(S: Site, c: V2, y: number, yaw: number) {
  const M = S.M, ca = Math.cos(yaw), sa = Math.sin(yaw);
  const P = (u: number, h: number, v: number): V3 => [c[0] + u * ca - v * sa, y + h, c[1] + u * sa + v * ca];
  const parts = new THREE.IcosahedronGeometry(1, 1).scale(4.2, 2.2, 2.0);
  const body = parts.clone().rotateY(-yaw).translate(c[0], y + 4.6, c[1]);
  M.G.add('paintGreen', flatGeo(body));
  parts.dispose();
  for (const [u, v] of [[2.4, 1.2], [2.4, -1.2], [-2.4, 1.2], [-2.4, -1.2]]) { const a = P(u, 0, v), b = P(u, 4.0, v); M.G.beam('green', [a[0], a[1], a[2]], [b[0], b[1], b[2]], 0.9, 0.9); }
  // neck and tail as tapered tubes
  tube(S.C.P, 'paintGreen', [P(3.4, 5.4, 0), P(5.6, 8.0, 0), P(6.6, 10.6, 0), P(7.0, 12.0, 0)], [1.0, 0.75, 0.5, 0.4], 6);
  M.G.add('paintGreen', flatGeo(new THREE.IcosahedronGeometry(0.75, 0).scale(1.4, 0.8, 0.8).rotateY(-yaw).translate(...P(7.6, 12.2, 0))));
  tube(S.C.P, 'paintGreen', [P(-3.6, 5.0, 0), P(-6.4, 3.6, 0), P(-9.0, 2.0, 0), P(-11.0, 1.2, 0)], [1.0, 0.7, 0.4, 0.1], 6);
}

function scaleRing(ring: V2[], k: number): V2[] {
  const c = centreOf(ring);
  return ring.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k] as V2);
}
