// Masilamaneeswarar Temple, Thirumullaivoyal (Vada Thirumullaivoyal), HR&CE temple TM000015: a Paadal Petra Sthalam with
// Chola-era fabric (inscriptions from Uttama Chola, 985 CE, to Vijayanagara). Shiva faces east under an apsidal
// (gajaprishta) vimana, with Kodiyidai Amman's shrine beside him to the north, also facing east. The walled compound is
// entered from the south through a five-tier rajagopuram (a sheet-roofed canopy before it); the east gate on the
// shrine's axis, a painted gateway in the wall, stays locked, with the flagstaff, balipitha and Nandi inside it (the
// Nandi faces east, away from the sanctum). The tank (Kalyana Theertham, Manasa Pushkarani) lies outside to the east.
//
// MAPPED (read from the record at build time):
//   the site r21439944, two parts: the compound (its wall w1330391723, a closed line, carries the wall and sets the
//   compass) and the tank w1235139133 (the record's main ring); the temple building w1562204840 (the plan's anchor, at
//   its 6 m height). No other mapped building stands inside the site.
// ILLUSTRATED (read from Esri World Imagery of 4 March 2026, WorldView-3, within about 2 m):
//   the rajagopuram's place on the south wall (the canopy's pale roof shows before it), its size and height (no
//   published figure; 21 m); the sixteen-pillar mandapam inside it; the east gateway's place on the shrine's axis; the
//   main vimana's and the Amman vimana's places (over the temple building, where its weathered top and a pale tower
//   show); the tiled building in the south-west corner; the tank's banks; colours, boards and lamps.
// FACTS USED (sources):
//   five-tier rajagopuram facing south, the main entrance (Tamil Wiki "திருமுல்லைவாசல்"; Maalaimalar 9 May 2018;
//   tamilnadutemples.org 21 Sep 2024), endowed by Muniyappa Mudaliar in the 19th century, a sixteen-pillar stone mandapam
//   with it (sriramv.com 15 Dec 2025); HR&CE towers.php?tid=15: rajagopuram, gajaprishta and a rectangular vimana;
//   gajaprishta vimana in brick, three tiers on a stone base (veludharan.blogspot.com 1 Aug 2020); Shiva and the Amman
//   facing east, the Amman to the north (Daily Thanthi 8 Sep 2023; tamilnadutemples.org); east gate locked, flagstaff,
//   balipitha and Nandi on the east side, the Nandi facing east (veludharan 2020); tank outside (Wikipedia; Commons,
//   31 Jan 2024). Kumbhabhishekam of the rajagopuram and all vimanas on 6 Jul 2023 (Maalaimalar 15 Jun 2023), earlier
//   15 Sep 1997 and 30 Nov 2007 (HR&CE consecrated.php); nothing reported for 2024 to 2026, so no scaffolding. Look, from
//   Wikimedia Commons photos of 31 Jan 2024: the gopuram freshly painted in many colours with "சிவ சிவ" on its top tier,
//   the sheet-roofed canopy with a yellow fascia board "அருள்மிகு கொடியிடைநாயகி உடனுறை அருள்மிகு மாசிலாமணீஸ்வரர்
//   திருக்கோயில்" and an iron gate ("Main Entrance", "Main Entrance Side view"); the wall of granite blocks under a
//   yellow plastered band with a dentil cornice and the painted east gateway with a small shrine on top ("Eastern
//   Entrance"); the tank with white walls and earthen, tree-lined banks ("Manasa Pushkarini").
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, compass, dhvajastambha, gopuram, hall, mandapam, nandi, place, prakaram,
  stripes, tank, vimana,
} from './_dravidian';
import { board, gopuramEnvelope } from './_citytemples';
import { canopy, enFrame, gajaprishta, gateway, insideDrops } from './_regiontemples';
import { outward } from './_towers';

const ID = { wall: 'w1330391723', main: 'w1562204840', tank: 'w1235139133' };
/** the temple building's centroid, metres east and north of the record centre (the plan's anchor) */
const ANCHOR = { e: -47.3, n: 26.3 };
/** five-tier south rajagopuram: base width along the wall, depth, height (illustrated) and its centre (plan) */
const GOP = { w: 10.5, d: 7.6, h: 21, base: 6.4, at: [-44, -4.4] as V2 };
/** plan positions (metres east, north of the record centre) read off the 4 March 2026 imagery */
const AT = {
  vimana: [-53, 22.5] as V2, amman: [-55.5, 38] as V2, axisN: 24, flag: [-17.5, 24] as V2,
  pillared: [-46, 1.8] as V2, tiled: [-70.6, -4.6, -60, 5.6] as [number, number, number, number],
};
const WALL = { h: 3.9, band: 2.7, thick: 0.7 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2023);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const fW = feat(ID.wall), fM = feat(ID.main);
  // the compound: the closed wall line, else the second part of the site
  let wall: V2[] = fW?.line && fW.line.length >= 3 ? fW.line.slice() : [];
  if (wall.length > 3 && Math.hypot(wall[0][0] - wall[wall.length - 1][0], wall[0][1] - wall[wall.length - 1][1]) < 0.5) wall.pop();
  if (wall.length < 3 && lm.parts && lm.parts.length > 1) wall = kit.lineLocal(lm, lm.parts[1]);
  const compound = wall.length >= 3 ? ccw(wall) : ccw([[-40, -30], [40, -30], [40, 30], [-40, 30]]);
  const C = compass(kit, lm, compound);
  const F = enFrame(kit, lm, fM?.ring ? { p: centroid(fM.ring), ...ANCHOR } : undefined);
  const notes: string[] = [];
  const done = new Set<string>();

  // ---- the south rajagopuram, freshly painted (2023), "சிவ சிவ" on its top tier
  const gc = F.at(GOP.at[0], GOP.at[1]);
  const g = gopuram(T, {
    x: gc[0], z: gc[1], face: C.south, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 5, kalasams: 7, finish: 'painted',
    baseHeight: GOP.base, detail: 3, doorWidth: 2.6, doorHeight: 4.2, topWidth: 0.44, topDepth: 0.4,
  });
  {
    const env = gopuramEnvelope({ width: GOP.w, depth: GOP.d, height: GOP.h, baseHeight: GOP.base, topWidth: 0.44, topDepth: 0.4 });
    const yS = env.B + (env.tTop - env.B) * 0.86;
    board(kit, group, T, g.M, 'சிவ சிவ', { y: yS, z: env.dAt(yS) / 2 + 0.5, h: 0.8, color: '#3a1d12', bg: '#ffffff', glow: 0.6, frame: 'white', margin: 0.08 });
  }
  // the canopy before it with its yellow fascia board, a low wall and an iron gate
  {
    const cc = F.at(GOP.at[0], GOP.at[1] - GOP.d / 2 - 5.4);
    const M = place(cc[0], cc[1], C.south, 0);
    const fb = canopy(T, M, { w: 11, d: 10.4, h: 4.6, rise: 1.0, roof: 'steel', fascia: 'paintYellow' });
    board(kit, group, null, M, 'அருள்மிகு கொடியிடைநாயகி உடனுறை', { y: fb.y + 0.17, z: fb.z, h: 0.28, color: '#b3261e' });
    board(kit, group, null, M, 'அருள்மிகு மாசிலாமணீஸ்வரர் திருக்கோயில்', { y: fb.y - 0.15, z: fb.z, h: 0.34, color: '#b3261e' });
  }
  notes.push('the painted five-tier south rajagopuram with its canopy and board');

  // ---- the compound wall: granite blocks under a yellow plastered band, open at the gopuram and the east gate
  const gate = F.at(-12.2, AT.axisN);
  const inGop = (p: V2) => Math.hypot(p[0] - gc[0], p[1] - gc[1]) < GOP.w / 2 + 0.8;
  const inGate = (p: V2) => Math.hypot(p[0] - gate[0], p[1] - gate[1]) < 3.2;
  prakaram(T, compound, { height: WALL.h, thick: WALL.thick, kavi: false, wall: 'granite', coping: 'white', lamps: 14, skip: (p) => inGop(p) || inGate(p) });
  // the yellow band on both faces of each stretch (granite below it)
  for (let i = 0; i < compound.length; i++) {
    const a = compound[i], b = compound[(i + 1) % compound.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1) continue;
    const n = outward(a, b, 1), t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    // split each stretch where the gates cut it
    const cuts: number[] = [0];
    for (let s = 0.6; s < L; s += 1.2) {
      const p: V2 = [a[0] + t[0] * s + n[0] * 0.3, a[1] + t[1] * s + n[1] * 0.3];
      const open = inGop(p) || inGate(p);
      if (open !== (cuts.length % 2 === 0)) cuts.push(s);
    }
    if (cuts.length % 2 === 1) cuts.push(L);
    for (let k = 0; k + 1 < cuts.length; k += 2) {
      const s0 = cuts[k], s1 = cuts[k + 1], l = s1 - s0;
      if (l < 0.8) continue;
      const pa: V2 = [a[0] + t[0] * s0, a[1] + t[1] * s0], pb: V2 = [a[0] + t[0] * s1, a[1] + t[1] * s1];
      const oa: V2 = [pa[0] + n[0] * WALL.thick, pa[1] + n[1] * WALL.thick], ob: V2 = [pb[0] + n[0] * WALL.thick, pb[1] + n[1] * WALL.thick];
      stripes(T, oa, ob, n, 0.02, WALL.band, WALL.h - 0.05, l, l, 'paintYellow');
      stripes(T, pb, pa, [-n[0], -n[1]], 0.02, WALL.band, WALL.h - 0.05, l, l, 'paintYellow');
      stripes(T, oa, ob, n, 0.04, WALL.band + 0.35, WALL.band + 0.5, l, l, 'white');
    }
  }
  notes.push('the granite compound wall with its yellow band');

  // ---- the east gateway on the shrine's axis, locked; inside it the flagstaff, balipitha and Nandi (facing east)
  gateway(T, place(gate[0], gate[1], C.east, 0), { w: 3.4, h: 4.6, pier: 1.3, thick: WALL.thick + 0.6, top: 8.2 });
  {
    const pf = F.at(AT.flag[0] - 2, AT.flag[1]), pb = F.at(AT.flag[0] - 5, AT.flag[1]), pn = F.at(AT.flag[0] - 8.5, AT.flag[1]);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, height: 12, pedestal: 1.0 });
    balipitha(T, { x: pb[0], z: pb[1], face: C.west, size: 1.2 });
    nandi(T, { x: pn[0], z: pn[1], face: C.east, scale: 0.9 });
  }
  notes.push('the painted east gateway with the flagstaff, balipitha and the east-facing Nandi');

  // ---- the temple: granite ranges, the apsidal brick vimana over Shiva, the Amman's oblong vimana beside it
  let roof = 5.4, y0 = 0;
  if (fM?.ring) {
    done.add(fM.id);
    y0 = gy(fM);
    roof = hall(T, fM.ring, { height: y0 + Math.max(5, fM.bh ?? 6), y0, wall: 'granite', roof: 'stone', parapet: 'plain', parapetH: 0.6, trim: 'stone',
      verandah: (_a, _b, n) => n[0] * F.E[0] + n[1] * F.E[1] > 0.7 }) - y0;
  }
  const vc = F.at(AT.vimana[0], AT.vimana[1]);
  gajaprishta(T, { x: vc[0], z: vc[1], face: C.east, y0, width: 7.2, length: 10.4, height: roof + 9.4, base: roof - 0.1, tiers: 3, finish: 'painted', kalasams: 5, detail: 1 });
  const ac = F.at(AT.amman[0], AT.amman[1]);
  vimana(T, { x: ac[0], z: ac[1], face: C.east, y0, width: 5.6, depth: 4.4, height: roof + 6.8, base: roof - 0.1, tiers: 2, sikhara: 'shala', finish: 'painted', kalasams: 5, detail: 1 });
  notes.push('the temple ranges with the apsidal vimana and the Amman\'s oblong vimana');

  // ---- the sixteen-pillar mandapam inside the gopuram, the tiled range in the south-west corner
  {
    const pc = F.at(AT.pillared[0], AT.pillared[1]);
    mandapam(T, { x: pc[0], z: pc[1], face: C.south, width: 8.6, depth: 6, height: 5.2, open: true, cols: 4, rows: 4, parapet: 'plain', steps: false, stone: 'granite' });
    const [e0, n0, e1, n1] = AT.tiled;
    hall(T, [F.at(e0, n0), F.at(e1, n0), F.at(e1, n1), F.at(e0, n1)], { height: 4.4, wall: 'paintYellow', roof: 'terracotta', hip: true, trim: 'stone' });
  }

  // ---- anything else the tiles drop on the site
  for (const f of insideDrops(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    hall(T, f.ring, { height: gy(f) + Math.max(3.6, f.bh ?? 4.5), y0: gy(f), wall: 'lime', roof: 'concrete', parapet: 'kavi', parapetH: 0.5 });
  }

  // ---- the tank outside to the east: white walls round earthen, tree-lined banks with a few granite flights
  const fT = feat(ID.tank);
  if (fT?.ring) {
    tank(T, { ring: fT.ring, y0: gy(fT), width: 4.4, rise: 1.3, walk: 1.6, parapet: 1.1, kavi: false, stone: 'weathered', flights: 2, flightMat: 'granite', lamps: 22 });
    notes.push('the tank');
  }

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The compound wall, the temple building and the tank are mapped; the gopuram (five tiers, facing south) `
      + 'and the gateway are placed from March 2026 imagery and 2024 photos, while their sizes, the vimanas\' places, the mandapam and the colours '
      + 'are illustrated.',
  };
}
