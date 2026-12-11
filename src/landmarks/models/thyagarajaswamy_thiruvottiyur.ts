// Thyagarajaswamy (Adhipureeswarar, Padampakkanathar) Temple, Thiruvottiyur: a Paadal Petra Sthalam in north Chennai,
// HR&CE temple TM000081. A walled compound entered from the east through a five-tier rajagopuram; the main sanctum,
// Adhipureeswarar's anthill linga, faces east under an apsidal (gajaprishta) vimana; Thyagaraja has his own shrine; the
// Vadivudai Amman shrine stands to the right (north) on entering and faces south; Brahma Theertham is the walled pond
// inside, and the big Adisesha Theertham with its central mandapam lies across the street to the north-east.
//
// MAPPED (read from the record at build time):
//   the compound w33071134 (its outline carries the granite wall, gates where the mapped roads and paths meet it); the
//   main temple block w218205238 (the plan's anchor, at its 8.3 m measured height); the inner pond w661094634
//   (Vadivudaiyamman Koil Kulam) and the big tank w33071135 (Thyagarajaswami Koil Tank); the shrine points n4864012121
//   (Thyagaraja) and n4864012222 (Vadivudai Amman); every other building and satellite footprint the tiles drop for the
//   site, each on its footprint at its Google 2.5D or Microsoft height (obc504d5a under the Amman shrine's front, the
//   ranges along the walls and the buildings in the south of the compound).
// ILLUSTRATED (read from Esri World Imagery of 4 March 2026, WorldView-3, within about 2 m):
//   the rajagopuram's place on the east wall and its base (18.5 x 12.5 m); the main vimana's place on the main block
//   (12 x 8 m, its form from a 7 Sep 2025 photo); the Amman shrine's hall (14 x 21.5 m, not mapped), its south-facing
//   portico and the sheet-roofed court before it; the flagstaffs, balipitha and Nandi on the gopuram's axis; the tank's
//   central mandapam (offset from the tank's centroid as the imagery shows it); wall heights, colours and lamps.
// FACTS USED (sources):
//   one rajagopuram, five tiers (HR&CE towers.php?tid=81, thiruvottiyurvadivudaiamman.hrce.tn.gov.in, reviewed 12 Nov
//   2026); about 120 ft (thechennai.wordpress.com, 16 Mar 2011; Google's 2.5D (2023) peak of 19 m there reads like
//   Kapaleeshwarar's 19.5 m for its 37 m tower, so 36 m is used); seven dark kalasams and a tall granite base (Commons
//   "Thyagaraswamy2.jpg", before Apr 2009, and "Thiruvotriyur, Sri Padampakkanathar Temple 4", 7 Sep 2025); stucco once
//   painted in many colours, faded to white, cream and pale blue by Sep 2025 (same photos); a yellow board
//   "அருள்மிகு தியாகராஜ சுவாமி திருக்கோயில்" over the east door and "சிவ சிவ" on the upper tier (2009 photo).
//   Kumbhabhishekams 6 Jul 1998 and 22 Feb 2015 (HR&CE consecrated.php; Dinamalar 23 Feb 2015); nothing reported for
//   2024 to 2026, so no scaffolding. Tanks Brahma Theertham and Adisesha Theertham (HR&CE tanks.php); the outer tank
//   with its central neerazhi mandapam and float festival (Maalaimalar 5 Nov 2022 and 7 Feb 2023; Dinamalar 3 Feb 2026);
//   its parapet white with red "சிவ சிவ" panels, a stepped white plinth under the mandapam (Commons "Thirovotriyur
//   panorama (2)", 14 Oct 2023). Main sanctum apsidal, facing east (Balasubrahmanyam, Middle Chola Temples, 1975); its
//   barrel crown with dark kalasams and Nandis (Commons "... Temple 3", 7 Sep 2025). Vadivudai Amman's shrine on the right
//   (north) on entering, facing south, with its own flagstaff (kamakoti.org tirumurai23; tiruvallur.nic.in, 2018), its
//   pillared portico with a painted parapet and the blue board "வடிவுடை அம்மன் சன்னதி / ARULMIGU VADIVUDAI AMMAN
//   SANNATHI" (Commons "Thiuvotriyur3.jpg", 13 Jun 2015). The Thyagaraja Sannathi's board "தியாகராஜ சுவாமி சன்னதி /
//   ARULMIGU THIYAGARAJASWAMY SANNATHI" and slate-blue painted shrine walls (Commons "Thirovotriyur panorama (1)", 2023).
//   Compound wall of bare granite blocks (2009 and 2025 photos).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, centroid, compass, dhvajastambha, gopuram, hall, mandapam, nandi, neerazhi,
  orientedRect, place, prakaram, sub, tank, vimana,
} from './_dravidian';
import { board, gopuramEnvelope } from './_citytemples';
import { crossings, enFrame, gajaprishta, insideDrops, recolour, tintInstances } from './_regiontemples';

const ID = {
  site: 'w33071134', main: 'w218205238', pond: 'w661094634', tank: 'w33071135',
  thyagaraja: 'n4864012121', amman: 'n4864012222', ammanFront: 'obc504d5a-d1a6-4c',
};
/** the main block's centroid, metres east and north of the record centre (the plan's anchor) */
const ANCHOR = { e: -3.2, n: -15.0 };
/** rajagopuram: base width along the wall, depth through the gate, height to the kalasam tips, granite base */
const GOP = { w: 18.5, d: 12.5, h: 36, base: 9.6, door: 3.6, doorH: 6.2, axisN: -12 };
/** plan positions (metres east, north of the record centre) read off the 4 March 2026 imagery */
const AT = {
  vimana: [-16, -9.5] as V2, flag: [40, -15.5] as V2, ammanFlag: [55, -3] as V2,
  ammanHall: [52, 26.5, 66, 48] as [number, number, number, number],
  ammanCourt: [42, 2, 67, 26.5] as [number, number, number, number],
  tankMandapam: [1.3, -3.8] as V2,
};
const WALL = { h: 5.6, thick: 0.9 };
/** the faded paint of 2025: the painted scheme washed out to white, cream and pale blue-grey */
const FADE = {
  paintPink: 'offwhite', paintYellow: 'cream', paintGreen: 'lime', paintOrange: 'sand', paintMaroon: 'weathered',
  paintViolet: 'glass', paintBlue: 'glass', paintCyan: 'lime', gold: 'cream',
} as const;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2015);
  // the towers (gopuram and vimanas) go in their own batch so their paint can be faded after the build
  const G = new Temple(kit, 1998);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-70, -65], [70, -65], [70, 65], [-70, 65]];
  const C = compass(kit, lm, site);
  const fMain = feat(ID.main);
  const F = enFrame(kit, lm, fMain?.ring ? { p: centroid(fMain.ring), ...ANCHOR } : undefined);
  const notes: string[] = [];
  const done = new Set<string>();
  const drops = insideDrops(kit, lm);

  // ---- the east wall: the site edge whose outward normal is closest to true east
  let best = -2, eA: V2 = [0, 0], eB: V2 = [1, 0], eN: V2 = F.E;
  {
    let A = 0;
    for (let i = 0; i < site.length; i++) A += site[i][0] * site[(i + 1) % site.length][1] - site[(i + 1) % site.length][0] * site[i][1];
    for (let i = 0; i < site.length; i++) {
      const a = site[i], b = site[(i + 1) % site.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 1) continue;
      const n: V2 = A > 0 ? [(b[1] - a[1]) / L, -(b[0] - a[0]) / L] : [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
      const d = n[0] * F.E[0] + n[1] * F.E[1];
      if (d > best) { best = d; eA = a; eB = b; eN = n; }
    }
  }

  // ---- the rajagopuram, straddling the east wall on its axis, 1.6 m in from the wall line
  const want = F.at(67.5, GOP.axisN);
  const ab: V2 = [eB[0] - eA[0], eB[1] - eA[1]], abl = Math.hypot(ab[0], ab[1]) || 1;
  const s = Math.max(0, Math.min(abl, ((want[0] - eA[0]) * ab[0] + (want[1] - eA[1]) * ab[1]) / abl));
  const onWall: V2 = [eA[0] + (ab[0] * s) / abl, eA[1] + (ab[1] * s) / abl];
  const gc: V2 = [onWall[0] - eN[0] * 1.6, onWall[1] - eN[1] * 1.6];
  const gFace = angleOf(eN);
  const g = gopuram(G, {
    x: gc[0], z: gc[1], face: gFace, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 5, kalasams: 7, finish: 'pastel',
    stone: 'granite', baseHeight: GOP.base, detail: 3, doorWidth: GOP.door, doorHeight: GOP.doorH, topWidth: 0.4, topDepth: 0.36,
  });
  {
    // the yellow name board over the east door and "சிவ சிவ" on the upper tier (2009 photo)
    const env = gopuramEnvelope({ width: GOP.w, depth: GOP.d, height: GOP.h, baseHeight: GOP.base, topWidth: 0.4, topDepth: 0.36 });
    board(kit, group, T, g.M, 'அருள்மிகு தியாகராஜ சுவாமி திருக்கோயில்', {
      y: GOP.doorH + 0.75, z: GOP.d / 2 + 0.2, h: 0.8, color: '#b3261e', bg: '#f1c40f', glow: 0.5, frame: 'paintYellow', margin: 0.08,
    });
    const yS = env.B + (env.tTop - env.B) * 0.84;
    board(kit, group, T, g.M, 'சிவ சிவ', { y: yS, z: env.dAt(yS) / 2 + 0.55, h: 1.0, color: '#a01818', bg: '#ffffff', glow: 0.6, frame: 'white', margin: 0.1 });
  }
  notes.push('the five-tier east rajagopuram (36 m, faded paint, dark kalasams) with its boards');

  // ---- the granite compound wall on the outline, open at the gopuram and where the roads and paths come in
  const roads = kit.features(lm, ['road', 'path']).filter((f) => f.line && f.line.length >= 2).map((f) => f.line!);
  const gates = crossings(site, roads).filter((c) => Math.hypot(c.p[0] - onWall[0], c.p[1] - onWall[1]) > GOP.w);
  const gu: V2 = [Math.cos(gFace), -Math.sin(gFace)];
  prakaram(T, site, {
    height: WALL.h, thick: WALL.thick, kavi: false, wall: 'granite', coping: 'stone', lamps: 18,
    skip: (p) => {
      const dx = p[0] - gc[0], dz = p[1] - gc[1];
      if (Math.abs(dx * gu[0] + dz * gu[1]) < GOP.w / 2 + 0.3 && Math.abs(dx * eN[0] + dz * eN[1]) < GOP.d / 2 + 2) return true;
      return gates.some((c) => Math.hypot(p[0] - c.p[0], p[1] - c.p[1]) < 2.6);
    },
  });
  // plain gate pillars at the side entrances
  for (const c of gates) {
    for (const k of [-1, 1]) {
      const q: V2 = [c.p[0] + c.t[0] * k * 2.9, c.p[1] + c.t[1] * k * 2.9];
      T.box('granite', place(q[0], q[1], angleOf(c.n), 0), -0.6, -1.5, 0, 0.6, WALL.h + 0.9, WALL.thick);
    }
  }
  notes.push(`the granite compound wall with ${gates.length} side entrances where the streets meet it`);

  // ---- the main temple block: granite ranges with a white terrace, the apsidal main vimana, the Thyagaraja shrine
  let roof = 7.6, yM = 0;
  if (fMain?.ring) {
    done.add(fMain.id);
    yM = gy(fMain);
    roof = hall(T, fMain.ring, {
      height: yM + Math.max(6.5, fMain.bh ?? 8.3), y0: yM, wall: 'granite', roof: 'offwhite', parapet: 'plain', parapetH: 0.8, trim: 'stone',
      verandah: (_a, _b, n) => n[0] * F.E[0] + n[1] * F.E[1] > 0.6, pillar: 'granite',
    }) - yM;
    notes.push('the granite main block');
  }
  const vc = F.at(AT.vimana[0], AT.vimana[1]);
  gajaprishta(G, { x: vc[0], z: vc[1], face: C.east, y0: yM, width: 9, length: 13, height: roof + 10.5, base: roof - 0.1, tiers: 2, finish: 'pastel', kalasams: 5, detail: 1 });
  const fT = feat(ID.thyagaraja);
  const tc = fT?.pt ?? F.at(1.8, -12);
  vimana(G, { x: tc[0], z: tc[1], face: C.east, y0: yM, width: 5.4, height: roof + 6.2, base: roof - 0.1, tiers: 2, sikhara: 'square', corners: 'nandi', finish: 'pastel', detail: 1 });
  if (fMain?.ring) {
    // the Thyagaraja Sannathi's sculpted front on the main block's east face, with its board (2023 panorama)
    const R = orientedRect(fMain.ring);
    const eastward = Math.abs(R.u[0] * F.E[0] + R.u[1] * F.E[1]) > Math.abs(R.v[0] * F.E[0] + R.v[1] * F.E[1]) ? R.u : R.v;
    const sgn = eastward[0] * F.E[0] + eastward[1] * F.E[1] >= 0 ? 1 : -1, ex: V2 = [eastward[0] * sgn, eastward[1] * sgn];
    const half = (Math.abs(ex[0] * R.u[0] + ex[1] * R.u[1]) > 0.7 ? R.len : R.wid) / 2;
    const fc: V2 = [R.cx + ex[0] * (half + 0.3), R.cz + ex[1] * (half + 0.3)];
    const M = place(fc[0], fc[1], angleOf(ex), yM);
    // a parapet of painted niches on the front's roof edge
    for (let k = -4; k <= 4; k++) {
      T.inst('kuta', M, k * 2.2, roof - 0.1, 0.1, 0, 1.4, 1.6, 0.9, k % 2 ? 'paintBlue' : 'paintCyan');
      T.inst('figure', M, k * 2.2, roof + 0.1, 0.6, 0, 0.6, 1.0, 0.4, k % 3 === 0 ? 'paintPink' : 'lime');
    }
    board(kit, group, T, M, 'தியாகராஜ சுவாமி சன்னதி', { y: roof - 1.15, z: 0.75, h: 0.42, color: '#ffffff', bg: '#20262c', glow: 0.5, frame: 'black', margin: 0.06 });
    board(kit, group, T, M, 'ARULMIGU THIYAGARAJASWAMY SANNATHI', { y: roof - 1.62, z: 0.75, h: 0.36, color: '#ffffff', bg: '#20262c', glow: 0.5 });
    notes.push('the apsidal main vimana and the Thyagaraja shrine with its board');
  }

  // ---- on the gopuram's axis inside: balipitha, the brass flagstaff and Nandi, all facing the main shrine
  {
    const pf = F.at(AT.flag[0], AT.flag[1]), pb = F.at(AT.flag[0] + 4.5, AT.flag[1] + 0.6), pn = F.at(AT.flag[0] - 4, AT.flag[1] + 0.8);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, height: 13, pedestal: 1.1 });
    balipitha(T, { x: pb[0], z: pb[1], face: C.west, size: 1.3, gilded: true });
    nandi(T, { x: pn[0], z: pn[1], face: C.west, scale: 0.9 });
    // the raised stone path from the gopuram to the main block
    const a = F.at(18, -11.5), b: V2 = [gc[0] - eN[0] * (GOP.d / 2), gc[1] - eN[1] * (GOP.d / 2)];
    const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    T.box('stone', place(mid[0], mid[1], angleOf([b[0] - a[0], b[1] - a[1]]), 0), -2.2, -0.4, -len / 2, 2.2, 0.14, len / 2);
  }

  // ---- the Vadivudai Amman shrine: its hall (traced), the vimana over the sanctum at the north end, the south-facing
  //      portico with the painted parapet and board, the sheet-roofed court before it and her own flagstaff
  {
    const [e0, n0, e1, n1] = AT.ammanHall;
    const ring: V2[] = [F.at(e0, n0), F.at(e1, n0), F.at(e1, n1), F.at(e0, n1)];
    const top = hall(T, ring, { height: 6.6, wall: 'granite', roof: 'offwhite', parapet: 'plain', parapetH: 0.6, trim: 'stone' });
    const fA = feat(ID.amman);
    const av = F.at((e0 + e1) / 2, n1 - 5.5);
    vimana(G, { x: av[0], z: av[1], face: C.south, width: 6.2, height: top + 7.4, base: top - 0.1, tiers: 2, sikhara: 'round', corners: 'lion', finish: 'pastel', detail: 1 });
    void fA;
    const [c0, d0, c1, d1] = AT.ammanCourt;
    // the sheet roof over the court
    const cc = F.at((c0 + c1) / 2, (d0 + 5 + d1) / 2);
    const Mc = place(cc[0], cc[1], C.south, 0);
    const cw = c1 - c0, cd = d1 - d0 - 5;
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 3; j++) T.box('darkSteel', Mc, -cw / 2 + (cw * i) / 6 - 0.08, -0.5, -cd / 2 + (cd * j) / 3 - 0.08, -cw / 2 + (cw * i) / 6 + 0.08, 6.4, -cd / 2 + (cd * j) / 3 + 0.08);
    T.quad('steel', Mc, [-cw / 2 - 0.3, 6.4, -cd / 2 - 0.3], [cw / 2 + 0.3, 6.4, -cd / 2 - 0.3], [cw / 2 + 0.3, 7.2, cd / 2 + 0.3], [-cw / 2 - 0.3, 7.2, cd / 2 + 0.3], [0, 1, 0], true);
    // the portico: a pillared front with a flat stone roof, the painted parapet of niches and a central crown
    const pc = F.at((c0 + c1) / 2, d0 + 2.5);
    const Mp = place(pc[0], pc[1], C.south, 0);
    mandapam(T, { x: pc[0], z: pc[1], face: C.south, width: cw - 2, depth: 4.6, height: 5.2, open: true, cols: 8, rows: 2, parapet: 'none', steps: true });
    for (let k = -5; k <= 5; k++) {
      if (k === 0) continue;
      T.inst('kuta', Mp, k * 1.9, 5.2, 1.6, 0, 1.4, 1.5, 0.8, k % 2 ? 'paintPink' : 'paintBlue');
      T.inst('figure', Mp, k * 1.9, 5.25, 2.1, 0, 0.55, 1.0, 0.35, (['lime', 'paintGreen', 'gold', 'paintPink'] as const)[(k + 5) % 4]);
    }
    vimana(T, { x: pc[0], z: pc[1], face: C.south, y0: 0, width: 3.4, height: 9.6, base: 5.2, tiers: 1, sikhara: 'shala', finish: 'painted', kalasams: 7, detail: 1 });
    board(kit, group, T, Mp, 'வடிவுடை அம்மன் சன்னதி', { y: 4.25, z: 2.75, h: 0.42, color: '#ffffff', bg: '#1f3f9a', glow: 0.6, frame: 'paintBlue', margin: 0.06 });
    board(kit, group, T, Mp, 'ARULMIGU VADIVUDAI AMMAN SANNATHI', { y: 3.78, z: 2.75, h: 0.36, color: '#ffffff', bg: '#1f3f9a', glow: 0.6 });
    const pf = F.at(AT.ammanFlag[0], AT.ammanFlag[1]);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: C.north, height: 11, pedestal: 0.9 });
    notes.push('the Vadivudai Amman shrine (hall, vimana, painted portico with its board, the covered court and her flagstaff)');
  }

  // ---- Brahma Theertham, the walled pond inside the compound
  const fP = feat(ID.pond);
  if (fP?.ring) {
    tank(T, { ring: fP.ring, y0: gy(fP), width: 4.2, rise: 1.4, walk: 1.2, parapet: 1.0, kavi: false, stone: 'granite', flights: 2, flightMat: 'stone', lamps: 0 });
    notes.push('the inner pond');
  }

  // ---- every other building the tiles drop: plain ranges on their footprints at their measured heights
  if (fMain) done.add(fMain.id);
  for (const f of drops) {
    if (done.has(f.id) || !f.ring) continue;
    const y0 = gy(f), h = Math.max(3.4, f.bh ?? 4.5);
    const amman = f.id === ID.ammanFront;
    hall(T, f.ring, { height: y0 + h, y0, wall: amman ? 'granite' : 'lime', roof: amman ? 'offwhite' : 'concrete', parapet: amman ? 'plain' : 'kavi', parapetH: 0.5, trim: 'stone' });
  }
  notes.push('the other dropped buildings on their footprints');

  // ---- Adisesha Theertham, the big tank across the street: granite ghats, white parapet with red "சிவ சிவ" panels,
  //      the central mandapam on its stepped white plinth with a weathered stucco tower
  const fK = feat(ID.tank);
  if (fK?.ring) {
    const y0 = gy(fK);
    tank(T, { ring: fK.ring, y0, width: 8.5, rise: 1.8, walk: 2.4, parapet: 1.05, kavi: false, stone: 'granite', flights: 0, lamps: 26 });
    const c = centroid(fK.ring), off = AT.tankMandapam;
    const m: V2 = [c[0] + F.E[0] * off[0] + F.N[0] * off[1], c[1] + F.E[1] * off[0] + F.N[1] * off[1]];
    neerazhi(T, { x: m[0], z: m[1], face: C.east, y0, size: 13, pavilion: 5.4, pillars: 2, finish: 'kanchi', tower: 4.4, towerWidth: 3.0, bands: ['lime', 'offwhite'], roof: 6.4 });
    // the red panels on the parapet's inner face, every 12 m
    const ring = fK.ring;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 10) continue;
      const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      const toC: V2 = [c[0] - (a[0] + b[0]) / 2, c[1] - (a[1] + b[1]) / 2];
      const inw: V2 = (-t[1] * toC[0] + t[0] * toC[1]) > 0 ? [-t[1], t[0]] : [t[1], -t[0]];
      const k = Math.floor(L / 12);
      for (let j = 1; j < k; j++) {
        const q: V2 = [a[0] + t[0] * (L * j) / k + inw[0] * 0.38, a[1] + t[1] * (L * j) / k + inw[1] * 0.38];
        const M = place(q[0], q[1], angleOf(inw), y0 + 0.03 + 1.8);
        board(kit, group, null, M, 'சிவ சிவ', { y: 0.5, z: 0, h: 0.5, color: '#ffffff', bg: '#b3261e' });
      }
    }
    notes.push('the Adisesha Theertham tank with its central mandapam');
  }

  T.build(group);
  const towers = new THREE.Group();
  G.build(towers);
  recolour(kit, towers, FADE);
  for (const o of [...towers.children]) group.add(o);
  // every kalasam here is dark (the 2009 and 2025 photos), the flagstaffs stay brass
  tintInstances(kit, group, 'kalasam', () => true, 'black');
  void sub; void mandapam;
  return {
    group,
    notes: `Built ${notes.join(', ')}. The compound, the main block, both tanks, the shrine points and every dropped footprint are mapped; `
      + 'the gopuram (HR&CE: one rajagopuram, five tiers; about 120 ft) and the vimanas are placed from March 2026 imagery and dated '
      + 'photos, and the Amman shrine\'s hall, the tank mandapam, colours and lamps are illustrated.',
  };
}
