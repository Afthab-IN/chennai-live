// Ekambareswarar (Ekambaranathar) Temple, Kancheepuram: Shiva as the earth lingam under the sacred mango tree.
//
// MAPPED (OpenStreetMap and satellite footprints, read from the record at build time):
//   the outer compound wall w368571847 (site ring, closed across the 34 m gap where the south rajagopuram
//   stands); the south rajagopuram on its base w368571848 (34 x 21 m, height=59); the two inner 7-tier gopurams on
//   w368571850 (the west rajagopuram, 273 m2) and w368571849 (the Pallava gopuram at the north-east corner of the
//   thousand-pillared hall), at their Google 2.5D heights (36.6 and 34.8 m); the inner temple r5476742 (its main
//   block and the long east wing, the corridor on the temple axis); the thousand-pillared hall w368571851; the
//   gateway halls w368572279, w368572280, w368572281 and w368572515 on the path in from the rajagopuram; every
//   other building and footprint the tiles drop (w368572278, w368572285, w368572516, w368572282, w368572283,
//   w368572284 and five satellite footprints), at their 2.5D heights; the Sivaganga Theertham w104068439 and the
//   Kampa Nadhi tank w104068440; the shrine points of Kachi Mayanam, Valeeswarar, Idabeswarar, Agatheeswarar and
//   Elavarkuzhali (n12738997255, n12741217167, n12723401127, n12559131691, n12741872280), which carry their vimanas.
// ILLUSTRATED:
//   inside r5476742 nothing is mapped: the sanctum vimana, the mango tree court behind it, the inner east gopuram
//   on the axis and the small white towers are placed from satellite imagery (Bing, Esri; within about 3 m); the
//   temple axis runs through them and along the east wing; the flagstaff and balipitha stand in the wing near the
//   Kachi Mayanam point, the gilded Nandi mandapam at the wing's east end. The third prakaram wall (through the west
//   and Pallava gopurams and the gateway halls), the north enclosure, the tank colonnades, the four-pillared
//   mandapam before the rajagopuram, all heights not in the data, the stucco figures and the colours.
// FACTS USED (sources):
//   south rajagopuram built by Krishnadevaraya, 192 ft high, 9 tiers (nilai), 11 kalasams, 116 stucco figures,
//   granite base, faces south; Pallava gopuram and west rajagopuram 7 tiers and 7 kalasams each, "35 x 14 x 19"
//   (read as metres: it matches w368571850's 273 m2 and Google's 34.8 / 36.6 m), the Pallava gopuram the entrance to
//   the thousand-pillared hall (built 1423), the west rajagopuram the way from the third prakaram to the fourth;
//   Sivaganga tank 24,784 sq ft in the third prakaram with a neerazhi mandapam; Kampa Nadhi tank 8,625 sq ft in the
//   fourth prakaram left of the rajagopuram, in front of the thousand-pillared hall, walled, no mandapam (HR&CE
//   temple TM001816: towers.php, structure.php, tanks.php, shrines.php, tid=1816). Nine tiers counted on the HR&CE
//   photo of the rajagopuram (window openings on its axis): the "11 storeys" of en.wikipedia.org/wiki/
//   Ekambareswarar_Temple_(Kanchipuram) count the two granite storeys too. Sanctum faces east; flagstaff axial to
//   the sanctum, Kachi Mayanam close to it; Nandi mandapam and balipitha facing the sanctum; a second gopuram leads
//   to the sanctum; four- and sixteen-pillared mandapams before the rajagopuram; mango tree behind the sanctum
//   (tamilnadu-favtourism.blogspot.com 2016, inditales.com, Wikipedia). Cream stucco and grey-white figures on a
//   dark granite base, 11 dark kalasams; weathered grey and cream inner gopurams; gilded dome on the Nandi
//   mandapam; long granite-pillared corridor with a white stucco parapet; white domed vimanas; the tank's white
//   central pavilion and flat-roofed colonnades: HR&CE photos, Wikimedia Commons ("Ekambaranathar Temple,
//   Kanchipuram" Flickr set, "Kanchi ekambaranathar temple" 1 to 8, "Ekambareswarar Temple ... temple tank 2K22TNKAN",
//   "Ekambareswarar Temple at night in Kanchipuram" 01 to 06).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type GopuramInfo, type V2, Temple, balipitha, centroid, clipHalf, compass, covered, dhvajastambha, gopuram, hall,
  lathe, nandi, neerazhi, orientedRect, place, prakaram, scheme, sub, tank, vimana,
} from './_dravidian';
import { type Rect, planFrame } from './_templeplan';

const ID = {
  south: 'w368571848', west: 'w368571850', pallava: 'w368571849', inner: 'r5476742', hall1000: 'w368571851',
  siva: 'w104068439', kampa: 'w104068440', north: 'w368572516',
  kachi: 'n12738997255', valee: 'n12741217167', idaba: 'n12723401127', agathi: 'n12559131691', elavar: 'n12741872280',
};

// Plan offsets (metres) along the compound's east and north from the centroid of the inner temple r5476742,
// read from satellite imagery (illustrated):
/** the temple axis (sanctum, inner east gopuram, corridor, flagstaff, Nandi) */
const AXIS_N = -1.5;
/** where the main block ends and the east wing (the corridor) begins */
const WING_E = 43.5;
const SANCTUM_E = -18.8;
const MANGO: Rect = [-50, -8.5, -34, 7.5];
const COURT: Rect = [-33, -12, 11, 9.4];
const INNER_GOP: Rect = [34.5, -8.5, 43.5, 5.5];
/** small white towers seen in the imagery on the main block */
const TOWERS: V2[] = [[-53.2, 15.0], [-52.5, -17.8], [24.1, 22.5]];
/** the third prakaram wall (west through the west rajagopuram, south through the Pallava gopuram and gateway) */
const PRAKARAM3: V2[] = [[-84.3, -71.2], [128, -71.2], [128, 66], [58, 57], [42, 88], [-84.3, 88]];
/** the north enclosure behind the inner temple */
const NORTH_ENC: Rect = [-65.4, 35.5, 40, 84];
/** HR&CE base of the two 7-tier gopurams (19 x 14 m) */
const GOP7 = { w: 19, d: 14 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1509);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-170, -140], [180, -140], [180, 140], [-170, 140]];
  const C = compass(kit, lm, site);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const fI = feat(ID.inner);
  const F = planFrame(fI?.ring ? centroid(fI.ring) : centroid(site), C.east, C.north);
  const done = new Set<string>();
  const faceNear = (v: V2, a: number) => {
    const f1 = Math.atan2(v[0], v[1]), f2 = Math.atan2(-v[0], -v[1]);
    return Math.cos(f1 - a) > Math.cos(f2 - a) ? f1 : f2;
  };

  // ---- the south rajagopuram on its mapped base: 59 m, 9 tiers, 11 kalasams, dark granite base, cream stucco
  const fS = feat(ID.south);
  let gS: GopuramInfo | null = null;
  let gSdims = { w: 34.3, d: 21.4 };
  if (fS?.ring) {
    done.add(fS.id);
    const R = orientedRect(fS.ring);
    gSdims = { w: R.len, d: R.wid };
    gS = gopuram(T, {
      x: R.cx, z: R.cz, face: faceNear(R.v, C.south), y0: gy(fS), width: R.len, depth: R.wid, height: fS.h ?? fS.bh ?? 59, tiers: 9,
      kalasams: 11, finish: 'stucco', stone: 'darkGranite', baseHeight: 16.5, detail: 3, topWidth: 0.4, doorWidth: 4.6, doorHeight: 9,
    });
    crownLights(T, gS.M, gSdims.w, gSdims.d, fS.h ?? fS.bh ?? 59, 16.5, 0.4);
    // the shrines of Rajagopura Vinayakar and Arumugar either side of the gate, the tall four-pillared mandapam before it
    for (const xs of [-1, 1]) {
      const M = sub(gS.M, xs * (R.len / 2 - 4.2), 0, R.wid / 2 + 2.4);
      T.box('granite', M, -3.2, -1.5, -2.2, 3.2, 0.6, 2.2);
      T.box('lime', M, -3.0, 0.6, -2.0, 3.0, 3.8, 2.0);
      T.quad('darkSteel', M, [-1.2, 0.7, 2.02], [1.2, 0.7, 2.02], [1.2, 3.0, 2.02], [-1.2, 3.0, 2.02], [0, 0, 1]);
      T.box('offwhite', M, -3.3, 3.8, -2.3, 3.3, 4.25, 2.3);
      for (const k of [-2, 0, 2]) T.inst('kuta', M, k, 4.25, 1.8, 0, 0.8, 0.9, 0.8, 'offwhite');
    }
    fourPillarMandapam(T, sub(gS.M, 0, 0, R.wid / 2 + 7.2));
  }

  // ---- the inner 7-tier gopurams on their mapped bases (weathered grey and cream, 7 kalasams)
  const gop7 = (id: string, face: number) => {
    const f = feat(id);
    if (!f?.ring) return;
    done.add(f.id);
    const R = orientedRect(f.ring);
    const fc = faceNear(R.v, face);
    const w = Math.max(R.len, GOP7.w), d = Math.max(R.wid, GOP7.d);
    gopuram(T, { x: R.cx, z: R.cz, face: fc, y0: gy(f), width: w, depth: d, height: f.bh ?? 35, tiers: 7, kalasams: 7, finish: 'kanchi', stone: 'granite', baseHeight: 9.5, detail: 1 });
  };
  gop7(ID.west, C.west);
  gop7(ID.pallava, C.south);

  // ---- the inner temple: the main block with its courts, the east wing (the corridor on the axis)
  if (fI?.ring) {
    done.add(fI.id);
    const y0 = gy(fI);
    const main = clipHalf(fI.ring, F.E[0], F.E[1], WING_E + F.E[0] * F.o[0] + F.E[1] * F.o[1]);
    const wing = clipHalf(fI.ring, -F.E[0], -F.E[1], -(WING_E + F.E[0] * F.o[0] + F.E[1] * F.o[1]));
    // the roofed prakarams round the courts: plain granite walls, flat terraces, a parapet of white stucco kutas
    for (const part of F.carve(main, [MANGO, COURT, INNER_GOP], 6)) {
      hall(T, part, { height: 8.2, y0, wall: 'granite', roof: 'darkConcrete', parapet: 'plain', parapetH: 0.55, trim: 'stone' });
    }
    hara(T, main, y0 + 8.2, 3.6, 0.8);
    // the sanctum court: a lower mandapam roof, the east-facing sanctum vimana rising from it (white, round dome)
    const ct = hall(T, F.rect(COURT), { height: 6.4, y0, wall: 'granite', roof: 'darkConcrete', parapet: 'plain', parapetH: 0.5 });
    const sc = F.at(SANCTUM_E, AXIS_N);
    vimana(T, { x: sc[0], z: sc[1], face: C.east, y0, width: 8.6, height: 17, base: ct - y0, tiers: 3, sikhara: 'round', corners: 'nandi', finish: 'whitewash', detail: 2 });
    // the mango tree court behind the sanctum: a raised platform with the tree and its little shrine
    const mc = F.centre(MANGO);
    mangoTree(T, mc, C.east, y0);
    // the inner east gopuram ("a second gopuram leads to the sanctum"), on the axis where the corridor joins
    const ig = F.centre(INNER_GOP);
    gopuram(T, { x: ig[0], z: ig[1], face: C.east, y0, width: 14, depth: 9, height: 21, tiers: 5, kalasams: 7, finish: 'whitewash', detail: 2, baseHeight: 6.8 });
    // the small white towers on the main block
    for (const p of TOWERS) {
      const c = F.at(p[0], p[1]);
      vimana(T, { x: c[0], z: c[1], face: C.east, y0, width: 4.2, height: 14.2, base: 8.2 - 0.55, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
    }
    // the long corridor on the axis (the flagstaff hall): granite pillars, red-oxide terrace, white stucco parapet
    if (wing.length >= 3) {
      hall(T, wing, { height: 7.4, y0, wall: 'granite', roof: 'terracotta', parapet: 'plain', parapetH: 0.5, verandah: () => true, pillar: 'granite', trim: 'stone' });
      hara(T, wing, y0 + 7.4, 3.0, 0.75);
      const wE = Math.max(...wing.map(F.e));
      // flagstaff and balipitha near the Kachi Mayanam shrine, the gilded Nandi mandapam at the corridor's east end
      const fK = feat(ID.kachi);
      const sF = fK?.pt ? F.e(fK.pt) - 1.5 : wE - 23;
      const pf = F.at(sF, AXIS_N), pb = F.at(sF - 2.6, AXIS_N);
      dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, y0, height: 16.5, pedestal: 1.2 });
      balipitha(T, { x: pb[0], z: pb[1], face: C.west, y0, size: 1.5 });
      nandiMandapam(T, F.at(wE + 5.2, AXIS_N), C.west, y0);
    }
  }

  // ---- shrines at the mapped points: Kachi Mayanam on the corridor, Agatheeswarar in the sanctum court,
  // Elavarkuzhali (the goddess) on the main block, Idabeswarar and Valeeswarar standing free in the third prakaram
  const onRoof = (id: string, base: number, h: number, w = 4.4) => {
    const f = feat(id);
    if (!f?.pt) return;
    vimana(T, { x: f.pt[0], z: f.pt[1], face: C.east, y0: gy(f), width: w, height: base + h, base, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
  };
  onRoof(ID.kachi, 7.4 - 0.5, 6.2);
  onRoof(ID.agathi, 6.4 - 0.5, 5.4, 3.6);
  onRoof(ID.elavar, 8.2 - 0.55, 7.6, 5.4);
  for (const [id, face] of [[ID.idaba, C.east], [ID.valee, C.west]] as [string, number][]) {
    const f = feat(id);
    if (!f?.pt) continue;
    freeShrine(T, f.pt, face, gy(f));
  }

  // ---- the Sivaganga tank: plain granite ghats, flat-roofed colonnades on three sides, the white central pavilion
  const fT = feat(ID.siva);
  if (fT?.ring) {
    tank(T, { ring: fT.ring, y0: gy(fT), width: 6.5, rise: 1.6, walk: 2.6, kavi: false, stone: 'granite', flights: 0, lamps: 0 });
    colonnades(T, fT.ring, gy(fT), (n) => n[0] * F.N[0] + n[1] * F.N[1] > -0.6);
    const c = centroid(fT.ring);
    neerazhi(T, { x: c[0], z: c[1], face: C.east, y0: gy(fT), size: 7, pillars: 2, finish: 'whitewash', tower: 4.6, towerWidth: 2.8, bands: ['granite', 'stone'] });
  }
  // ---- the Kampa Nadhi tank: walled, with a railing and no mandapam
  const fK2 = feat(ID.kampa);
  if (fK2?.ring) tank(T, { ring: fK2.ring, y0: gy(fK2), width: 4.2, rise: 1.4, walk: 1.6, parapet: 1.0, kavi: false, stone: 'granite', flights: 0, lamps: 0 });

  // ---- the thousand-pillared hall (Vijayanagara, 1423): granite walls with windows, flat terrace
  const fH = feat(ID.hall1000);
  if (fH?.ring) {
    done.add(fH.id);
    hall(T, fH.ring, { height: fH.bh ?? 6, y0: gy(fH), wall: 'granite', roof: 'brick', parapet: 'plain', parapetH: 0.5, trim: 'stone', shops: () => true });
  }
  // ---- w368572516 in the north enclosure carries a small white vimana (a white tower there in the imagery)
  const fN = feat(ID.north);
  if (fN?.ring) {
    done.add(fN.id);
    const top = hall(T, fN.ring, { height: fN.bh ?? 7.6, y0: gy(fN), wall: 'granite', roof: 'darkConcrete', parapet: 'plain' });
    const c = centroid(fN.ring);
    vimana(T, { x: c[0], z: c[1], face: C.east, y0: gy(fN), width: 4.6, height: top - gy(fN) + 6.5, base: top - gy(fN), tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
  }

  // ---- every other building and footprint the tiles drop
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const red = f.id === 'w368572278' || f.id === 'w368572285';
    hall(T, f.ring, { height: Math.max(f.bh ?? 5, 3.6), y0: gy(f), wall: red ? 'lime' : 'granite', roof: red ? 'terracotta' : 'darkConcrete', parapet: 'plain', parapetH: 0.45, trim: 'stone' });
  }

  // ---- the north enclosure: walls with colonnades along its north and west sides
  const ne = NORTH_ENC;
  prakaram(T, F.rect(ne), { height: 5.2, kavi: false, wall: 'granite', coping: 'stone', skip: (p) => F.n(p) < ne[1] + 1 });
  hall(T, F.rect([ne[0], ne[3] - 6, ne[2], ne[3]]), { height: 5.6, wall: 'granite', roof: 'darkConcrete', parapet: 'plain', verandah: (_a, _b, n) => n[0] * F.N[0] + n[1] * F.N[1] < -0.7 });
  hall(T, F.rect([ne[0], ne[1] + 1, ne[0] + 6, ne[3] - 6]), { height: 5.6, wall: 'granite', roof: 'darkConcrete', parapet: 'plain', verandah: (_a, _b, n) => n[0] * F.E[0] + n[1] * F.E[1] > 0.7 });

  // ---- the third prakaram wall, open at the two inner gopurams and the gateway on the path from the rajagopuram
  const p3 = PRAKARAM3.map(([e, n]) => F.at(e, n));
  const gates: [V2, number][] = [];
  for (const id of [ID.west, ID.pallava]) { const f = feat(id); if (f?.ring) gates.push([centroid(f.ring), GOP7.w / 2 + 0.6]); }
  for (const id of ['w368572281']) { const f = feat(id); if (f?.ring) gates.push([centroid(f.ring), 15]); }
  prakaram(T, p3, {
    height: 5.6, kavi: false, wall: 'granite', coping: 'stone', lamps: 0,
    skip: (p) => gates.some(([c, r]) => Math.hypot(p[0] - c[0], p[1] - c[1]) < r) || (F.e(p) > 56 && F.n(p) > 54),
  });

  // ---- the outer compound wall (plain granite), open where the rajagopuram stands
  const sR = fS?.ring ? orientedRect(fS.ring) : null;
  prakaram(T, site, {
    height: 6.2, kavi: false, wall: 'granite', coping: 'stone', lamps: 45,
    skip: (p) => !!sR && Math.abs((p[0] - sR.cx) * sR.u[0] + (p[1] - sR.cz) * sR.u[1]) < sR.len / 2 + 0.3 && Math.abs((p[0] - sR.cx) * sR.v[0] + (p[1] - sR.cz) * sR.v[1]) < sR.wid / 2 + 3,
  });

  T.build(group);
  return {
    group,
    notes: 'The outer wall, the three gopuram bases, the inner temple outline with its east corridor, the thousand-pillared hall, '
      + 'both tanks, the shrine points and every covered building are mapped (OSM, Google heights; the rajagopuram 59 m per OSM and '
      + 'HR&CE). Tiers and kalasams follow HR&CE; the sanctum vimana, mango tree court, inner gopuram, Nandi mandapam, prakaram walls '
      + 'and colonnades are placed from satellite imagery and photos and are illustrated.',
  };
}

/** A parapet of white stucco kutas and shalas along a ring's edges at height y (Kancheepuram terraces). */
function hara(T: Temple, ring: V2[], y: number, step: number, s: number) {
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 3) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], turn = Math.atan2(t[0], t[1]) - Math.PI / 2;
    const k = Math.max(1, Math.floor(len / step));
    for (let j = 0; j <= k; j++) {
      const p: V2 = [a[0] + t[0] * (j * len) / k, a[1] + t[1] * (j * len) / k];
      const M = place(p[0], p[1], turn, 0);
      if (j % 2 === 0) T.inst('kuta', M, 0, y, 0, 0, s, s * 1.05, s, j % 4 === 0 ? 'offwhite' : 'white');
      else T.inst('shala', M, 0, y, 0, 0, s * 1.5, s * 0.9, s * 0.8, 'stone');
    }
  }
}

/** Bright white bulbs along the crown of a gopuram (the night photos of the rajagopuram), frame M from gopuram(). */
function crownLights(T: Temple, M: THREE.Matrix4, W: number, D: number, H: number, B: number, topW: number) {
  const kalH = Math.min(2.4, Math.max(0.8, H * 0.05));
  const Wt = Math.max(1.6, W * topW), Dt = Math.max(1.3, D * 0.36), hv = Math.min(5.5, Math.max(1.2, 0.34 * Wt)), cb = 0.14 * hv;
  const tTop = H - kalH - 0.06 - hv - cb;
  void B;
  for (const zs of [-1, 1]) {
    const z = zs * (Dt * 1.02 / 2 + 0.06);
    T.box('floodlight', M, -Wt * 0.5, tTop + cb + 0.02, z - 0.05, Wt * 0.5, tTop + cb + 0.14, z + 0.05);
  }
  T.box('floodlight', M, -Wt * 0.47, tTop + cb + hv + 0.02, -0.08, Wt * 0.47, tTop + cb + hv + 0.12, 0.08);
}

/** The tall four-pillared mandapam before the rajagopuram (frame M: centred, facing out of the gate). */
function fourPillarMandapam(T: Temple, M: THREE.Matrix4) {
  const w = 9.6, d = 8.4, h = 9.2;
  T.box('granite', M, -w / 2 - 0.4, -1.5, -d / 2 - 0.4, w / 2 + 0.4, 0.45, d / 2 + 0.4);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * (w / 2 - 0.6), 0.45, zs * (d / 2 - 0.6), 0, 1.1, h - 1.3, 1.1, 'granite');
  T.box('granite', M, -w / 2, h - 0.85, -d / 2, w / 2, h - 0.35, d / 2, true);
  T.frustum('stone', M, 0, 0, h - 0.6, h - 0.05, w + 0.1, d + 0.1, w + 1.8, d + 1.8, false);
  T.box('stone', M, -w / 2 - 0.9, h - 0.05, -d / 2 - 0.9, w / 2 + 0.9, h + 0.35, d / 2 + 0.9);
  T.box('lamp', M, -0.4, h - 1.0, -0.4, 0.4, h - 0.86, 0.4, true);
}

/** The gilded Nandi mandapam: moulded granite plinth, four pillars, a flat slab and a gold dome, Nandi inside. */
function nandiMandapam(T: Temple, c: V2, face: number, y0: number) {
  const M = place(c[0], c[1], face, y0), s = 4.8, h = 4.6;
  T.box('granite', M, -s / 2 - 0.4, -1.5, -s / 2 - 0.4, s / 2 + 0.4, 0.6, s / 2 + 0.4);
  T.box('darkGranite', M, -s / 2 - 0.15, 0.6, -s / 2 - 0.15, s / 2 + 0.15, 0.85, s / 2 + 0.15);
  T.box('granite', M, -s / 2 - 0.3, 0.85, -s / 2 - 0.3, s / 2 + 0.3, 1.15, s / 2 + 0.3);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * (s / 2 - 0.35), 1.15, zs * (s / 2 - 0.35), 0, 0.5, h - 1.6, 0.5, 'darkGranite');
  T.box('granite', M, -s / 2 - 0.1, h - 0.45, -s / 2 - 0.1, s / 2 + 0.1, h - 0.15, s / 2 + 0.1, true);
  T.frustum('lime', M, 0, 0, h - 0.2, h + 0.15, s + 0.2, s + 0.2, s + 1.2, s + 1.2, false);
  nandi(T, { M: sub(M, 0, 1.15, 0.2), scale: 1.05, mat: 'white', plinth: false });
  const prev = T.glow(0.5);
  T.box('gold', M, -s / 2 + 0.2, h + 0.15, -s / 2 + 0.2, s / 2 - 0.2, h + 0.55, s / 2 - 0.2);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('kuta', M, xs * (s / 2 - 0.55), h + 0.55, zs * (s / 2 - 0.55), 0, 0.6, 0.7, 0.6, 'gold');
  T.geo('gold', lathe([[1.45, 0], [1.62, 0.5], [1.55, 1.15], [1.15, 1.75], [0.55, 2.2], [0.02, 2.4]], 12), sub(M, 0, h + 0.55, 0));
  T.inst('kalasam', M, 0, h + 2.9, 0, 0, 0.55, 0.8, 0.55, 'gold');
  T.glow(prev);
}

/** The sacred mango tree on its raised platform in the court behind the sanctum, with a small shrine beside it. */
function mangoTree(T: Temple, c: V2, face: number, y0: number) {
  const M = place(c[0], c[1], face, y0);
  T.box('granite', M, -4.8, -1.5, -4.8, 4.8, 0.35, 4.8);
  T.box('stone', M, -3.6, 0.35, -3.6, 3.6, 1.25, 3.6);
  T.box('granite', M, -3.8, 1.25, -3.8, 3.8, 1.45, 3.8);
  for (let k = 0; k < 3; k++) T.box('granite', M, -1.2, -1.5, 3.6 + k * 0.4, 1.2, 1.25 * (1 - (k + 1) / 4), 4.0 + k * 0.4);
  T.geo('brick', new THREE.CylinderGeometry(0.42, 0.62, 5.2, 7, 1, false).translate(0, 1.45 + 2.6, -0.6), M);
  const blobs: [number, number, number, number][] = [[0, 8.6, -0.6, 3.8], [-2.6, 7.4, 0.6, 2.8], [2.5, 7.7, -1.4, 2.9], [0.8, 7.0, 2.2, 2.5], [-1.4, 9.8, -1.6, 2.4]];
  blobs.forEach(([x, y, z, r], i) => T.geo(i % 2 ? 'green' : 'grass', new THREE.IcosahedronGeometry(r, 0).translate(x, y, z), M));
  // the shrine of Shiva and Kamakshi under the tree (a little white vimana)
  const p = new THREE.Vector3(2.4, 0, 2.2).applyMatrix4(M);
  vimana(T, { x: p.x, z: p.z, face, y0, width: 2.2, height: 1.45 + 3.6, base: 1.45, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0, lights: false });
}

/** A free-standing small shrine: granite plinth, whitewashed walls, a one-storey vimana with a round dome. */
function freeShrine(T: Temple, c: V2, face: number, y0: number) {
  const M = place(c[0], c[1], face, y0), w = 4.6;
  const ring: V2[] = ([[-w / 2, -w / 2], [w / 2, -w / 2], [w / 2, w / 2], [-w / 2, w / 2]] as V2[]).map(([x, z]) => {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(M);
    return [p.x, p.z] as V2;
  });
  const top = hall(T, ring, { height: y0 + 4.2, y0, wall: 'lime', roof: 'stone', parapet: 'plain', parapetH: 0.4, trim: 'stone' });
  vimana(T, { x: c[0], z: c[1], face, y0, width: 3.6, height: top - y0 + 5.2, base: top - y0, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
}

/** Flat-roofed granite colonnades round a tank, on the edges for which want(outward normal) is true. */
function colonnades(T: Temple, ringIn: V2[], y0: number, want: (n: V2) => boolean) {
  const S = scheme('granite');
  const r = ringIn.slice();
  let a2 = 0;
  for (let i = 0; i < r.length; i++) a2 += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  if (a2 < 0) r.reverse();
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 8) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n: V2 = [t[1], -t[0]];
    if (!want(n)) continue;
    const d0 = 1.2, d1 = 7.4, inset = 3;
    const q: V2[] = [
      [a[0] + t[0] * inset + n[0] * d0, a[1] + t[1] * inset + n[1] * d0], [b[0] - t[0] * inset + n[0] * d0, b[1] - t[1] * inset + n[1] * d0],
      [b[0] - t[0] * inset + n[0] * d1, b[1] - t[1] * inset + n[1] * d1], [a[0] + t[0] * inset + n[0] * d1, a[1] + t[1] * inset + n[1] * d1],
    ];
    hall(T, q, { height: y0 + 5.4, y0, wall: S.wall as MatName, roof: 'stone', parapet: 'plain', parapetH: 0.45, trim: 'stone', verandah: (_p, _q, m) => m[0] * n[0] + m[1] * n[1] < -0.7, pillar: 'granite' });
  }
}

