// Varadharaja Perumal (Devarajaswamy, Athi Varadar) Temple, Little Kancheepuram: Vishnu as Varadaraja on Hastigiri.
//
// MAPPED (OpenStreetMap and satellite footprints, read from the record at build time):
//   the compound wall w102270134 (site ring, about 377 x 239 m); the east rajagopuram stands on the ring's east-wall
//   vertex (the OSM node "East Tower" n3633756152 lies on it); the west rajagopuram where the temple axis from it meets
//   the west wall (OSM's "West Tower" n3633756128 lies there, within 0.5 m); the inner temple r5337750 (the roofed
//   ranges round the inner courts) and Hastigiri r5337749 (the raised sanctum block) at their Google 2.5D heights; the
//   hundred-pillared hall w358458049 (its place south of the Anantasaras matches every account); the Chakkarathazhvar
//   shrine w358458050 on the tank's east side; the sannidhis of Swami Desikan w358458063 and Ramanuja w966048473; the
//   shrine points of Perundevi Thayar, Yoganarasimha, Anjaneyar and Bhuvaraha; every other building and satellite
//   footprint the tiles drop, at their 2.5D heights; the tanks Anantasaras w105026203 and Potramarai Kulam w105026201.
// ILLUSTRATED (placed from Bing and Esri imagery, about 1 to 3 m; the axis items from the wall nodes):
//   the base depths of both rajagopurams (17 and 18 m; widths are HR&CE's); the inner gopuram on the axis 82 m inside the
//   west gate; the tall four-pillared mandapam with its gilded crown just inside the west gate; the flagstaff and
//   balipitha; the court round Hastigiri, its white upper prakaram, the 24 steps and the sanctum; the light blue sheet
//   roof over the outer circumambulation path round r5337750; the tank's central mandapam (4 m north of the tank's
//   centroid), the gilded shrine 13 m south-west of it and the small pavilion on the west steps; all heights not in the
//   data, the hall's chains and the colours.
// FACTS USED (sources):
//   HR&CE temple TM001864 (kanchivaradarajar.hrce.tn.gov.in, towers / tanks / structure / shrines pages, tid=1864):
//   west rajagopuram the main entrance because Devarajar faces west, Vijayanagara, 7 tiers, 9 kalasams, 96 ft high
//   and 92.5 ft wide on a granite base; east rajagopuram 11 storeys (9 brick tiers over the 2 granite storeys, counted
//   on the Commons photo "Varadharaja Perumal Temple 11"), 9 kalasams, 125 ft high, 99 ft wide; five prakarams; inside
//   the west gate the flagstaff, then the Thondaradippodi gate; the tank in the north-west corner; Devaraja reached
//   over 24 steps on Athigiri past the Azhagiya Singar (Narasimha) shrine; main vimana of three storeys; Perundevi
//   Thayar under the Kalyana Koti vimana; Chakkarathazhvar on the north side before the Anantasaras; Anantasaras
//   43,503 sq ft, 20 ft deep, walled, holds Athi Varadar (last raised 1 July to 18 August 2019); Potramarai Kulam
//   17,360 sq ft near the east gopuram, no mandapam. Wikipedia quotes 55 m and 49 m for the towers: the west gopuram's
//   photographed proportions (as tall as it is wide) fit HR&CE's 96 x 92.5 ft, so HR&CE is used.
//   Hundred-pillared hall left of the west gate overlooking the tank, 96 pillars in 8 rows of 12 round a raised
//   4-pillared centre, high carved plinth, yali balustrades, a single-stone chain at each corner (inditales.com,
//   pragyata.com, Wikipedia). Central tank mandapam with four pillars (dinamalar.com 2019, maalaimalar.com 2020),
//   Athi Varadar lying beneath it head to the west. Gilded Punyakoti vimana: kirtankar.com; the satellite view shows it
//   pale, so the gilt may be weathered. Whitewashed west gopuram with gold kalasams and namam panels, weathered ochre
//   and grey east gopuram, tall granite compound wall with a red and white kavi band at its foot, the gilded and blue
//   pillared tank mandapam, the gilded shrine in the tank and the gold-domed pavilions: Wikimedia Commons ("Varadharaja
//   Perumal Temple, Kanchipuram (50065842567)", "... 11", "Varadaraja Perumal Temple Kanchipuram (2)" and "(29)",
//   "... theertham Tank 2K22TNKAN (15)", "... outside 2K22TNKAN (8)", "... stone chain hall").
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, centroid, ccw, compass, covered, dhvajastambha, dirOf, gopuram, hall, insideRing,
  lathe, orientedRect, place, prakaram, shalaRoof, stripes, sub, tank, vimana,
} from './_dravidian';
import { rayToRing } from './_stadium';
import { type PlanFrame, type Rect, planFrame, ringArea } from './_templeplan';
import { outward } from './_towers';

const ID = {
  inner: 'r5337750', hasti: 'r5337749', hall100: 'w358458049', chakra: 'w358458050', desikan: 'w358458063',
  ramanuja: 'w966048473', ananta: 'w105026203', potramarai: 'w105026201',
  thayar: 'n12741805701', narasimha: 'n12741741901', anjaneyar: 'n12836882911', varaha: 'n12741700767',
};

/** HR&CE: west 96 x 92.5 ft, east 125 x 99 ft (height x width); depths read from imagery. */
const WEST = { h: 29.3, w: 28.2, d: 17, tiers: 7, kal: 9, base: 8.6 };
const EAST = { h: 38.1, w: 30.2, d: 18, tiers: 9, kal: 9, base: 10.8 };
/** compound wall height and its kavi band */
const WALL = { h: 7.4, thick: 1.1, band: 2.2 };
/** along the axis, metres east of the west gopuram's centre (imagery) */
const AX = { pavilion: 13, flag: 27.5, bali: 31, innerGop: 81.6 };
/** grid offsets (east, north) from mapped centroids, read from imagery */
const TANK = { mandapam: [-1.0, 4.0] as V2, shrine: [-6.7, -11.6] as V2, bank: [-26.0, 5.2] as V2 };
const HASTI = { court: [3.8, -0.6] as V2, courtSize: [39.3, 38.5] as V2, sanctum: [0.2, -1.6] as V2, terrace: 4.6 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1053);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-188, -119], [188, -119], [188, 119], [-188, 119]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  // G: grid east / north from the record's centre (imagery offsets); F: along the compound from the east gopuram
  const G = planFrame([0, 0], C.trueEast, C.trueNorth);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const off = (c: V2, d: V2): V2 => [c[0] + G.E[0] * d[0] + G.N[0] * d[1], c[1] + G.E[1] * d[0] + G.N[1] * d[1]];
  const done = new Set<string>();

  // ---- the temple axis: from the east-wall node of the compound ring (the east rajagopuram) west to the west wall
  const eastNode = straightVertex(site, (p) => G.e(p) > 60) ?? G.at(187.6, -30.1);
  const dW = dirOf(C.west);
  const L = rayToRing(site, eastNode[0] + dW[0] * 2, eastNode[1] + dW[1] * 2, dW[0], dW[1]) + 2;
  const westNode: V2 = Number.isFinite(L) ? [eastNode[0] + dW[0] * L, eastNode[1] + dW[1] * L] : G.at(-189.2, -19.7);
  const F = planFrame(eastNode, C.east, C.north);
  const xW = F.e(westNode);
  const ax = (e: number, n = 0) => F.at(xW + e, n);

  // ---- the two rajagopurams straddling the compound wall
  const gW = gopuram(T, {
    x: westNode[0], z: westNode[1], face: C.west, width: WEST.w, depth: WEST.d, height: WEST.h, tiers: WEST.tiers, kalasams: WEST.kal,
    finish: 'whitewash', stone: 'darkGranite', baseHeight: WEST.base, detail: 3, topWidth: 0.43, topDepth: 0.4, namam: true,
    doorWidth: 4.4, doorHeight: 6.2,
  });
  namamPanels(T, gW.M, WEST);
  gopuram(T, {
    x: eastNode[0], z: eastNode[1], face: C.east, width: EAST.w, depth: EAST.d, height: EAST.h, tiers: EAST.tiers, kalasams: EAST.kal,
    finish: 'kanchi', stone: 'granite', baseHeight: EAST.base, detail: 2, topWidth: 0.36, topDepth: 0.34, namam: true,
    doorWidth: 4.6, doorHeight: 7,
  });

  // ---- inside the west gate: the tall four-pillared mandapam with its gilded crown, the flagstaff and balipitha
  pavilion(T, ax(AX.pavilion, -4.5), C.west, 0, { size: 5.4, height: 7.4, crown: 'shala', crownH: 4.2, stone: 'granite' });
  const pf = ax(AX.flag), pb = ax(AX.bali);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.east, height: 15.5, pedestal: 1.25 });
  balipitha(T, { x: pb[0], z: pb[1], face: C.east, size: 1.6, gilded: true });
  // the inner (Thondaradippodi) gopuram on the axis, whitewashed, in the wall of the inner enclosure
  const ig = ax(AX.innerGop);
  gopuram(T, { x: ig[0], z: ig[1], face: C.west, width: 12.6, depth: 8.4, height: 16.5, tiers: 3, kalasams: 5, finish: 'whitewash', stone: 'granite', baseHeight: 6.2, detail: 1, namam: true });

  // ---- the hundred-pillared hall on its carved plinth, chains at the corners
  const fH = feat(ID.hall100);
  if (fH?.ring) {
    done.add(fH.id);
    hundredPillarHall(T, fH.ring, gy(fH), fH.bh ?? 7.6, C);
  }

  // ---- the inner temple: roofed ranges of r5337750 round the open court that holds Hastigiri
  const fI = feat(ID.inner), fA = feat(ID.hasti);
  let court: Rect | null = null;
  if (fA?.ring) {
    const es = fA.ring.map(F.e), ns = fA.ring.map(F.n);
    court = [Math.min(...es) - 4.5, Math.min(...ns) - 4.5, Math.max(...es) + 4.5, Math.max(...ns) + 4.5];
  }
  if (fI?.ring) {
    done.add(fI.id);
    const parts = court ? F.carve(fI.ring, [court], 12) : [fI.ring];
    for (const part of parts) hall(T, part, { height: gy(fI) + (fI.bh ?? 7.4), y0: gy(fI), wall: 'granite', roof: 'darkConcrete', parapet: 'kavi', parapetH: 0.6, trim: 'stone' });
    sheetRoof(T, F, fI.ring, gy(fI));
  }

  // ---- Hastigiri: the granite lower storey (Yoganarasimha within), the 24 steps, the white upper prakaram, the sanctum
  if (fA?.ring) {
    done.add(fA.id);
    hastigiri(T, F, fA, gy(fA), C, off);
  }
  const fN = feat(ID.narasimha);
  if (fN?.pt && fA?.ring && insideRing(fN.pt, fA.ring)) {
    vimana(T, { x: fN.pt[0], z: fN.pt[1], face: C.west, y0: gy(fA), width: 4.2, height: HASTI.terrace + 6.2, base: HASTI.terrace, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
  }
  // ---- Perundevi Thayar under the gilded Kalyana Koti vimana, rising from the roof of the inner ranges
  const fT = feat(ID.thayar);
  if (fT?.pt) {
    const base = fI?.ring && insideRing(fT.pt, fI.ring) ? (fI.bh ?? 7.4) - 0.6 : 4.6;
    vimana(T, { x: fT.pt[0], z: fT.pt[1], face: C.east, y0: gy(fT), width: 6.4, height: base + 9.2, base, tiers: 2, sikhara: 'round', finish: 'gilded', detail: 1, corners: 'lion', dome: 1.15 });
  }

  // ---- Chakkarathazhvar (Sudarshana) before the tank: its hall and a gilded vimana
  const fC = feat(ID.chakra);
  if (fC?.ring) {
    done.add(fC.id);
    const top = hall(T, fC.ring, { height: gy(fC) + (fC.bh ?? 8.3) - 2.6, y0: gy(fC), wall: 'lime', roof: 'stone', parapet: 'kavi', parapetH: 0.5, trim: 'stone' });
    const c = centroid(fC.ring);
    vimana(T, { x: c[0], z: c[1], face: C.west, y0: gy(fC), width: 4.8, height: top - gy(fC) + 6.4, base: top - gy(fC), tiers: 1, sikhara: 'octagonal', finish: 'gilded', detail: 0 });
  }
  // ---- the sannidhis of Swami Desikan and Ramanuja: halls with a small white vimana over the shrine end
  for (const [id, face] of [[ID.desikan, C.east], [ID.ramanuja, C.north]] as [string, number][]) {
    const f = feat(id);
    if (!f?.ring) continue;
    done.add(f.id);
    const y0 = gy(f), top = hall(T, f.ring, { height: y0 + Math.max(4.4, (f.bh ?? 5) - 1.8), y0, wall: 'lime', roof: 'stone', parapet: 'kavi', parapetH: 0.45, trim: 'stone', stripes: () => true });
    const R = orientedRect(f.ring), back = dirOf(face + Math.PI), dot = back[0] * R.u[0] + back[1] * R.u[1];
    const sh = Math.abs(dot) > 0.5 ? Math.sign(dot) * Math.max(0, R.len / 2 - 3) : 0;
    const c: V2 = [R.cx + R.u[0] * sh, R.cz + R.u[1] * sh];
    vimana(T, { x: c[0], z: c[1], face, y0, width: Math.min(4.4, R.wid * 0.6), height: top - y0 + 4.6, base: top - y0, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
  }
  // ---- small free shrines at the Anjaneyar and Bhuvaraha points (unless a mapped building already carries them)
  const roofs = covered(kit, lm).filter((f) => f.ring).map((f) => f.ring!);
  for (const id of [ID.anjaneyar, ID.varaha]) {
    const f = feat(id);
    if (!f?.pt || roofs.some((r) => insideRing(f.pt!, r))) continue;
    smallShrine(T, f.pt, C.east, gy(f));
  }

  // ---- every other building and footprint the tiles drop
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const small = ringArea(f.ring) < 60;
    hall(T, f.ring, { height: gy(f) + Math.max(f.bh ?? 4.5, 3.4), y0: gy(f), wall: small ? 'lime' : 'granite', roof: small ? 'stone' : 'darkConcrete', parapet: small ? 'kavi' : 'plain', parapetH: 0.45, trim: 'stone' });
  }

  // ---- the Anantasaras: walled ghats, the four-pillared central mandapam, the gilded shrine and the bank pavilion
  const fAn = feat(ID.ananta);
  if (fAn?.ring) {
    const y0 = gy(fAn), c = centroid(fAn.ring);
    tank(T, { ring: fAn.ring, y0, width: 7.5, rise: 1.7, walk: 2.6, parapet: 1.0, kavi: true, stone: 'granite', flights: 0, lamps: 18 });
    tankMandapam(T, off(c, TANK.mandapam), C.west, y0);
    tankShrine(T, off(c, TANK.shrine), C.north, y0);
    pavilion(T, off(c, TANK.bank), C.east, y0 + 1.7, { size: 3.2, height: 3.6, crown: 'dome', crownH: 2.2, stone: 'granite', lift: 0 });
  }
  // ---- the Potramarai Kulam near the east gopuram: plain granite ghats, no mandapam
  const fP = feat(ID.potramarai);
  if (fP?.ring) tank(T, { ring: fP.ring, y0: gy(fP), width: 4.6, rise: 1.5, walk: 1.8, parapet: 0.8, kavi: false, stone: 'granite', flights: 0, lamps: 0 });

  // ---- the tall granite compound wall with its red and white kavi band, open at both rajagopurams
  const gates = [{ c: westNode, hw: WEST.w / 2 + 0.3, hd: WEST.d / 2 + 2.5 }, { c: eastNode, hw: EAST.w / 2 + 0.3, hd: EAST.d / 2 + 2.5 }];
  const inGate = (p: V2) => gates.some((g) => Math.abs(F.n(p) - F.n(g.c)) < g.hw && Math.abs(F.e(p) - F.e(g.c)) < g.hd);
  prakaram(T, site, { height: WALL.h, thick: WALL.thick, kavi: false, wall: 'granite', coping: 'stone', lamps: 38, skip: inGate });
  kaviBand(T, site, WALL.thick, WALL.band, inGate);

  T.build(group);
  return {
    group,
    notes: 'Compound wall, inner ranges, Hastigiri block, hundred-pillared hall, shrines, both tanks and every covered footprint are mapped '
      + '(OSM, Google heights); the rajagopurams stand on the mapped wall nodes with HR&CE heights, tiers and kalasams (west 7 tiers, '
      + '29.3 m; east 9 tiers over its granite storeys, 38.1 m). The inner gopuram, flagstaff, Hastigiri court, gilded vimanas, tank '
      + 'mandapam and shrine, the blue sheet roof and all other heights are illustrated from imagery and photos.',
  };
}

// ---------------------------------------------------------------------------------------------- helpers

/** The ring vertex where the wall runs on nearly straight (a node such as a gopuram on the wall), among those passing want(). */
function straightVertex(ring: V2[], want: (p: V2) => boolean): V2 | null {
  let best: V2 | null = null, bestTurn = 0.2;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[(i - 1 + ring.length) % ring.length], p = ring[i], b = ring[(i + 1) % ring.length];
    if (!want(p)) continue;
    const u: V2 = [p[0] - a[0], p[1] - a[1]], v: V2 = [b[0] - p[0], b[1] - p[1]];
    const turn = Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]));
    if (turn < bestTurn) { bestTurn = turn; best = p; }
  }
  return best;
}

/** The blue Vaishnava namam panels on the axis of the west gopuram's tiers (photo 50065842567), both faces. */
function namamPanels(T: Temple, M: THREE.Matrix4, g: { h: number; w: number; d: number; tiers: number; base: number }) {
  const kalH = Math.min(2.4, Math.max(0.8, g.h * 0.05)), Wt = Math.max(1.6, g.w * 0.43), hv = Math.min(5.5, Math.max(1.2, 0.34 * Wt));
  const tTop = g.h - kalH - 0.06 - hv - 0.14 * hv, zone = tTop - g.base;
  const D0 = g.d * 0.9, Dt = Math.max(1.3, g.d * 0.4);
  const dAt = (y: number) => D0 + (Dt - D0) * (y - g.base) / zone;
  for (const zs of [-1, 1]) {
    for (const f of [0.83, 0.67]) {
      const y = g.base + zone * f, z = zs * (dAt(y) / 2 + 0.36);
      const Mf = sub(M, 0, y, z, zs > 0 ? 0 : Math.PI);
      const w = f > 0.8 ? 1.5 : 1.2, h = f > 0.8 ? 2.3 : 1.5;
      T.box('paintBlue', Mf, -w / 2, 0, -0.06, w / 2, h, 0.08);
      T.box('white', Mf, -w * 0.32, h * 0.22, 0.08, -w * 0.18, h * 0.86, 0.14);
      T.box('white', Mf, w * 0.18, h * 0.22, 0.08, w * 0.32, h * 0.86, 0.14);
      T.box('white', Mf, -w * 0.32, h * 0.14, 0.08, w * 0.32, h * 0.24, 0.14);
      T.box('templeRed', Mf, -0.06, h * 0.26, 0.08, 0.06, h * 0.8, 0.16);
    }
  }
}

/** A tall pillared pavilion on a plinth with a crown (gilded shala or dome), frame at c facing `face`. */
function pavilion(T: Temple, c: V2, face: number, y0: number, o: { size: number; height: number; crown: 'shala' | 'dome'; crownH: number; stone: MatName; lift?: number }) {
  const M = place(c[0], c[1], face, y0), s = o.size, h = o.height, pl = o.lift ?? 0.9;
  T.box(o.stone, M, -s / 2 - 0.5, -1.5, -s / 2 - 0.5, s / 2 + 0.5, pl, s / 2 + 0.5);
  if (pl > 0.4) for (let k = 0; k < 3; k++) T.box(o.stone, M, -1, -1.5, s / 2 + 0.5 + k * 0.32, 1, pl * (1 - (k + 1) / 4), s / 2 + 0.5 + (k + 1) * 0.32);
  const pw = Math.max(0.4, s * 0.09);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * (s / 2 - pw), pl, zs * (s / 2 - pw), 0, pw, h - pl - 0.55, pw, o.stone);
  T.box(o.stone, M, -s / 2, h - 0.6, -s / 2, s / 2, h - 0.25, s / 2, true);
  T.frustum('stone', M, 0, 0, h - 0.35, h + 0.05, s + 0.05, s + 0.05, s + 1.1, s + 1.1, false);
  T.box('stone', M, -s / 2 - 0.55, h + 0.05, -s / 2 - 0.55, s / 2 + 0.55, h + 0.3, s / 2 + 0.55);
  T.box('lamp', M, -0.3, h - 0.72, -0.3, 0.3, h - 0.6, 0.3, true);
  const prev = T.glow(0.5);
  if (o.crown === 'shala') {
    T.box('gold', M, -s * 0.42, h + 0.3, -s * 0.3, s * 0.42, h + 0.3 + o.crownH * 0.34, s * 0.3);
    for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('kuta', M, xs * s * 0.36, h + 0.3 + o.crownH * 0.34, zs * s * 0.24, 0, 0.6, 0.65, 0.6, 'gold');
    shalaRoof(T, sub(M, 0, 0, 0), { y: h + 0.3 + o.crownH * 0.34, length: s * 0.66, depth: s * 0.5, height: o.crownH * 0.5, mat: 'gold', edge: 'gold', gable: 'gold', horn: 'gold', panel: 'paintMaroon', kalasams: 3, kalMat: 'gold' });
  } else {
    T.geo('gold', lathe([[s * 0.36, 0], [s * 0.4, o.crownH * 0.2], [s * 0.34, o.crownH * 0.5], [s * 0.2, o.crownH * 0.78], [0.02, o.crownH]], 10), sub(M, 0, h + 0.3, 0));
    T.inst('kalasam', M, 0, h + 0.3 + o.crownH - 0.05, 0, 0, 0.4, 0.6, 0.4, 'gold');
  }
  T.glow(prev);
}

/** The hundred-pillared hall: carved plinth, 8 x 12 pillars round a raised four-pillared centre, a curved stone eave
 *  and a flat roof with a raised central crown, the single-stone chains hanging from the four corners. */
function hundredPillarHall(T: Temple, ring: V2[], y0: number, bh: number, C: { north: number; south: number; east: number; west: number }) {
  const R = orientedRect(ring);
  // frame: z along the long side (north-south here), +z towards the axis path; the short ends carry the steps
  const sv = dirOf(C.south), s1 = R.u[0] * sv[0] + R.u[1] * sv[1] >= 0 ? 1 : -1;
  const M = place(R.cx, R.cz, angleOf([R.u[0] * s1, R.u[1] * s1]), y0);
  const Lz = R.len, Lx = R.wid, pl = 1.7, roofY = bh - 1.6, eave = 0.9;
  // plinth with mouldings (upana, jagati, kumuda, kantha with a frieze, pattika)
  T.box('granite', M, -Lx / 2 - 0.35, -1.5, -Lz / 2 - 0.35, Lx / 2 + 0.35, 0.35, Lz / 2 + 0.35);
  T.box('weathered', M, -Lx / 2 - 0.15, 0.35, -Lz / 2 - 0.15, Lx / 2 + 0.15, 0.75, Lz / 2 + 0.15);
  T.box('darkGranite', M, -Lx / 2 + 0.05, 0.75, -Lz / 2 + 0.05, Lx / 2 - 0.05, 1.25, Lz / 2 - 0.05);
  T.box('granite', M, -Lx / 2 - 0.2, 1.25, -Lz / 2 - 0.2, Lx / 2 + 0.2, pl, Lz / 2 + 0.2);
  // steps with yali balustrades at both ends (to the axis path and to the tank)
  for (const side of [-1, 1]) {
    for (let k = 0; k < 6; k++) {
      const z0 = side * (Lz / 2 + 0.35 + k * 0.32), z1 = side * (Lz / 2 + 0.35 + (k + 1) * 0.32);
      T.box('granite', M, -2.2, -1.5, Math.min(z0, z1), 2.2, pl * (1 - (k + 1) / 7), Math.max(z0, z1));
    }
    for (const xs of [-1, 1]) {
      const x = xs * 2.45, zA = side * (Lz / 2 + 0.3), zB = side * (Lz / 2 + 2.3);
      T.segment('weathered', M, [x, pl + 0.9, zA], [x, 0.5, zB], 0.42, 0.34);
      T.box('weathered', M, x - 0.25, pl, Math.min(zA, zA - 0.5 * side), x + 0.25, pl + 1.6, Math.max(zA, zA - 0.5 * side));
      T.segment('weathered', M, [x, pl + 1.6, zA], [x, pl + 2.1, zA + side * 0.4], 0.32, 0.18);
    }
  }
  // 8 x 12 pillars with bracket capitals; the raised centre on four double pillars
  const nx = 8, nz = 12, ph = roofY - pl - 0.35, pw = 0.55;
  const ci = Lx * 0.18, cj = Lz * 0.11;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = -Lx / 2 + 0.9 + (i * (Lx - 1.8)) / (nx - 1), z = -Lz / 2 + 0.9 + (j * (Lz - 1.8)) / (nz - 1);
    if (Math.abs(x) < ci + 0.6 && Math.abs(z) < cj + 0.6) continue;
    T.inst('pillar', M, x, pl, z, 0, pw, ph, pw, 'weathered');
  }
  T.box('granite', M, -ci - 0.6, pl, -cj - 0.6, ci + 0.6, pl + 0.9, cj + 0.6);
  for (const xs of [-1, 1]) for (const zz of [-1, 1]) T.inst('pillar', M, xs * ci, pl + 0.9, zz * cj, 0, 0.75, ph + 1.1, 0.75, 'weathered');
  // dark recess so the colonnade reads, beams, the curved kapota eave, the roof slab
  T.box('darkGranite', M, -Lx / 2 + 2.4, pl, -Lz / 2 + 2.4, Lx / 2 - 2.4, roofY - 0.4, Lz / 2 - 2.4);
  T.box('granite', M, -Lx / 2 + 0.3, roofY - 0.4, -Lz / 2 + 0.3, Lx / 2 - 0.3, roofY, Lz / 2 - 0.3, true);
  const prof: [number, number][] = [[0, 0], [0.35, -0.08], [0.65, -0.28], [0.85, -0.52], [eave, -0.7]];
  for (let k = 0; k + 1 < prof.length; k++) {
    const [d0, h0] = prof[k], [d1, h1] = prof[k + 1];
    const ring4: [number, number][] = [[-Lx / 2, -Lz / 2], [Lx / 2, -Lz / 2], [Lx / 2, Lz / 2], [-Lx / 2, Lz / 2]];
    for (let e = 0; e < 4; e++) {
      const a = ring4[e], b = ring4[(e + 1) % 4], n = outward(a, b, 1);
      const p = (q: [number, number], d: number, hh: number): [number, number, number] => {
        const cx = Math.sign(q[0]) * (Lx / 2 + d) , cz = Math.sign(q[1]) * (Lz / 2 + d);
        return [cx, roofY + 0.3 + hh, cz];
      };
      T.quad('granite', M, p(a, d0, h0), p(b, d0, h0), p(b, d1, h1), p(a, d1, h1), [n[0], 0.6, n[1]]);
    }
  }
  T.box('granite', M, -Lx / 2 - 0.05, roofY, -Lz / 2 - 0.05, Lx / 2 + 0.05, roofY + 0.32, Lz / 2 + 0.05);
  T.box('stone', M, -Lx / 2 + 0.4, roofY + 0.32, -Lz / 2 + 0.4, Lx / 2 - 0.4, roofY + 0.6, Lz / 2 - 0.4);
  // raised roof over the centre with a small shala and kalasams
  T.box('granite', M, -ci - 1.1, roofY + 0.6, -cj - 1.1, ci + 1.1, bh - 0.3, cj + 1.1);
  T.frustum('stone', M, 0, 0, bh - 0.35, bh, ci * 2 + 2.3, cj * 2 + 2.3, ci * 2 + 3.2, cj * 2 + 3.2, true);
  shalaRoof(T, M, { y: bh, length: ci * 2 + 1.2, depth: Math.min(2.6, cj * 2), height: 1.3, mat: 'weathered', edge: 'stone', gable: 'weathered', horn: 'stone', panel: 'darkGranite', kalasams: 3, kalMat: 'gold' });
  // the chains: twelve links from each corner of the eave, a bell at the foot
  const link = new THREE.TorusGeometry(0.13, 0.035, 3, 5);
  for (const xs of [-1, 1]) for (const zz of [-1, 1]) {
    const x = xs * (Lx / 2 + eave - 0.12), z = zz * (Lz / 2 + eave - 0.12), yTop = roofY + 0.3 - 0.72;
    for (let k = 0; k < 11; k++) {
      const g = link.clone();
      if (k % 2) g.rotateY(Math.PI / 2);
      T.geo('darkGranite', g, sub(M, x, yTop - 0.1 - k * 0.2, z));
    }
    T.geo('darkGranite', lathe([[0.02, 0], [0.16, 0.05], [0.13, 0.22], [0.05, 0.3]], 6), sub(M, x, yTop - 2.62, z));
  }
  link.dispose();
}

/** The roofed ranges are flanked by a light blue sheet roof over the outer circumambulation path (imagery): bands
 *  outside the north, east and south sides of r5337750 and its west side south of the axis. */
function sheetRoof(T: Temple, F: PlanFrame, ring: V2[], y0: number) {
  const es = ring.map(F.e), ns = ring.map(F.n);
  const e0 = Math.min(...es), e1 = Math.max(...es), n0 = Math.min(...ns), n1 = Math.max(...ns), w = 8.5, g = 0.6;
  // each band with the side its posts stand on (the outer edge): 0 = north, 1 = south, 2 = east, 3 = west
  const bands: [Rect, number][] = [
    [[e0 - g - w, n1 + g, e1 + g + w, n1 + g + w], 0], [[e0 - g - w, n0 - g - w, e1 + g + w, n0 - g], 1],
    [[e1 + g, n0 - g, e1 + g + w, n1 + g], 2], [[e0 - g - w, n0 - g, e0 - g, Math.min(n1, -4.5)], 3],
  ];
  const yR = y0 + 4.8;
  for (const [r, side] of bands) {
    const q = F.rect(r);
    const tris = THREE.ShapeUtils.triangulateShape(q.map(([x, z]) => new THREE.Vector2(x, z)), []);
    for (const [a, b, c] of tris) {
      T.soup.triFacing('glass', [q[a][0], yR, q[a][1]], [q[b][0], yR, q[b][1]], [q[c][0], yR, q[c][1]], [0, 1, 0]);
      T.soup.triFacing('darkSteel', [q[a][0], yR - 0.08, q[a][1]], [q[b][0], yR - 0.08, q[b][1]], [q[c][0], yR - 0.08, q[c][1]], [0, -1, 0]);
    }
    // slender posts every 6 m along the outer edge
    const [ea, na, eb, nb] = r, ns = side < 2;
    const len = ns ? eb - ea : nb - na, k = Math.max(1, Math.round(len / 6));
    for (let i = 0; i <= k; i++) {
      const t = i / k;
      const p = ns ? F.at(ea + (eb - ea) * t, side === 0 ? nb - 0.4 : na + 0.4) : F.at(side === 2 ? eb - 0.4 : ea + 0.4, na + (nb - na) * t);
      T.soup.post('darkSteel', p[0], p[1], y0, yR - 0.08, 0.07, 0.07, 4);
    }
  }
}

/** Hastigiri on its mapped block: granite lower storey to the terrace (24 steps up), the white upper prakaram round
 *  the court, the sanctum and the gilded Punyakoti vimana (three storeys, HR&CE), facing west. */
function hastigiri(T: Temple, F: PlanFrame, f: LocalFeature, y0: number, C: { west: number; north: number; east: number },
  off: (c: V2, d: V2) => V2) {
  const ring = f.ring!, c0 = centroid(ring), bh = f.bh ?? 9.6, ter = HASTI.terrace;
  hall(T, ring, { height: y0 + ter + 0.6, y0, wall: 'granite', roof: 'stone', parapet: 'plain', parapetH: 0.6, trim: 'weathered', verandah: (_a, _b, n) => n[0] * F.E[0] + n[1] * F.E[1] < -0.7 });
  // the upper prakaram: a white-walled roofed corridor round a square court (imagery), its foot banded red
  const cc = off(c0, HASTI.court), ce = F.e(cc), cn = F.n(cc), [sw, sn] = HASTI.courtSize, wd = 5.2;
  const outer: Rect = [ce - sw / 2, cn - sn / 2, ce + sw / 2, cn + sn / 2], inner: Rect = [outer[0] + wd, outer[1] + wd, outer[2] - wd, outer[3] - wd];
  for (const part of F.carve(F.rect(outer), [inner], 6)) {
    hall(T, part, { height: y0 + bh, y0: y0 + ter, wall: 'lime', roof: 'stone', parapet: 'kavi', parapetH: 0.55, trim: 'stone', stripes: () => true });
  }
  slab(T, F.rect(inner), y0 + ter - 0.2, y0 + ter + 0.12, 'stone');
  // the sanctum and the gilded vimana over it
  const sc = off(c0, HASTI.sanctum);
  const sRing = F.rect([F.e(sc) - 6.6, F.n(sc) - 6.4, F.e(sc) + 6.6, F.n(sc) + 6.4]);
  const sTop = hall(T, sRing, { height: y0 + bh - 0.4, y0: y0 + ter, wall: 'lime', roof: 'stone', parapet: 'plain', parapetH: 0.4, trim: 'stone', stripes: () => true });
  vimana(T, { x: sc[0], z: sc[1], face: C.west, y0, width: 8.4, height: bh + 11.6, base: sTop - y0, tiers: 3, sikhara: 'round', finish: 'gilded', detail: 1, corners: 'garuda', dome: 1.1 });
  // the 24 steps up the west face, north of the west porch, under a small roof
  const eW = Math.min(...ring.map(F.e)), nC = F.n(c0);
  const nPorchN = nC + 5.5, run = 7.2, wdt = 2.8, eS = eW + 5.6;
  for (let k = 0; k < 24; k++) {
    const n0 = nPorchN + (k * run) / 24, n1 = nPorchN + ((k + 1) * run) / 24;
    const q = F.rect([eS - wdt, n0, eS, n1]);
    slabQuad(T, q, y0 - 1.5, y0 + ((k + 1) * ter) / 24, 'granite');
  }
  const q2 = F.rect([eS - wdt - 0.3, nPorchN, eS + 0.1, nPorchN + run]);
  for (const [e, n] of [[eS - wdt - 0.2, nPorchN + 0.2], [eS - 0.1, nPorchN + 0.2], [eS - wdt - 0.2, nPorchN + run - 0.2], [eS - 0.1, nPorchN + run - 0.2]] as [number, number][]) {
    const p = F.at(e, n);
    T.inst('pillar', place(p[0], p[1], C.north, y0), 0, n - nPorchN < 1 ? 0.3 : ter, 0, 0, 0.35, n - nPorchN < 1 ? ter + 1.9 : 2.2, 0.35, 'granite');
  }
  slab(T, q2, y0 + ter + 2.4, y0 + ter + 2.75, 'stone');
}

function slab(T: Temple, ring: V2[], y0: number, y1: number, m: MatName) { slabQuad(T, ring, y0, y1, m); }
/** A raised slab on a convex ring: top and sides. */
function slabQuad(T: Temple, ringIn: V2[], y0: number, y1: number, m: MatName) {
  const ring = ccw(ringIn);
  const tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []);
  for (const [a, b, c] of tris) T.soup.triFacing(m, [ring[a][0], y1, ring[a][1]], [ring[b][0], y1, ring[b][1]], [ring[c][0], y1, ring[c][1]], [0, 1, 0]);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], n = outward(a, b, 1);
    T.soup.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]]);
  }
}

/** The four-pillared central mandapam of the Anantasaras: granite footing at the water, pale blue pillars, a white
 *  roof with gilded corner figures and a gilded two-storey vimana; Athi Varadar lies in the chamber beneath. */
function tankMandapam(T: Temple, c: V2, face: number, y0: number) {
  const M = place(c[0], c[1], face, y0), s = 8.6, h = 4.6;
  T.box('darkGranite', M, -s / 2, -1.5, -s / 2, s / 2, 0.35, s / 2);
  T.box('granite', M, -s / 2 + 0.4, 0.35, -s / 2 + 0.4, s / 2 - 0.4, 0.6, s / 2 - 0.4);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    if (i > 0 && i < 3 && j > 0 && j < 3) continue;
    T.inst('pillar', M, -s / 2 + 0.9 + (i * (s - 1.8)) / 3, 0.6, -s / 2 + 0.9 + (j * (s - 1.8)) / 3, 0, 0.42, h - 1.0, 0.42, 'paintBlue');
  }
  T.box('darkGranite', M, -1.3, 0.6, -1.3, 1.3, h - 0.4, 1.3);
  T.box('white', M, -s / 2 + 0.3, h - 0.42, -s / 2 + 0.3, s / 2 - 0.3, h - 0.1, s / 2 - 0.3, true);
  T.frustum('white', M, 0, 0, h - 0.15, h + 0.2, s - 0.4, s - 0.4, s + 0.6, s + 0.6, false);
  T.box('paintBlue', M, -s / 2 - 0.3, h + 0.2, -s / 2 - 0.3, s / 2 + 0.3, h + 0.55, s / 2 + 0.3);
  T.box('white', M, -s / 2 - 0.35, h + 0.55, -s / 2 - 0.35, s / 2 + 0.35, h + 0.7, s / 2 + 0.35);
  const prev = T.glow(0.5);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('figure', M, xs * (s / 2 - 0.4), h + 0.7, zs * (s / 2 - 0.4), Math.atan2(xs, zs), 0.55, 0.9, 0.45, 'gold');
  T.glow(prev);
  vimana(T, { x: c[0], z: c[1], face, y0, width: 3.6, height: h + 0.7 + 5.6, base: h + 0.7, tiers: 2, sikhara: 'octagonal', finish: 'gilded', detail: 0, lights: true });
  T.box('lamp', M, -0.3, h - 0.55, -0.3, 0.3, h - 0.43, 0.3, true);
}

/** The gilded shrine standing in the tank south of the central mandapam: a stone footing, gilded walls with niches,
 *  a storey and a wagon-vault crown facing north across the water. */
function tankShrine(T: Temple, c: V2, face: number, y0: number) {
  const M = place(c[0], c[1], face, y0), w = 4.4, d = 3.4;
  T.box('darkGranite', M, -w / 2 - 0.7, -1.5, -d / 2 - 0.7, w / 2 + 0.7, 0.45, d / 2 + 0.7);
  const prev = T.glow(0.5);
  T.box('gold', M, -w / 2, 0.45, -d / 2, w / 2, 2.3, d / 2);
  for (const xs of [-1, 0, 1]) T.box('paintMaroon', M, xs * 1.3 - 0.35, 0.8, d / 2, xs * 1.3 + 0.35, 1.9, d / 2 + 0.04);
  T.frustum('gold', M, 0, 0, 2.3, 2.6, w, d, w + 0.5, d + 0.5, true);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('kuta', M, xs * (w / 2 - 0.2), 2.6, zs * (d / 2 - 0.2), 0, 0.55, 0.6, 0.55, 'gold');
  T.box('gold', M, -w * 0.36, 2.6, -d * 0.36, w * 0.36, 3.4, d * 0.36);
  shalaRoof(T, M, { y: 3.4, length: w * 0.7, depth: d * 0.62, height: 1.5, mat: 'gold', edge: 'gold', gable: 'gold', horn: 'gold', panel: 'paintMaroon', kalasams: 3, kalMat: 'gold' });
  T.glow(prev);
}

/** A small free-standing white shrine with a one-storey vimana. */
function smallShrine(T: Temple, c: V2, face: number, y0: number) {
  const M = place(c[0], c[1], face, y0), w = 3.6;
  const ring = ([[-w / 2, -w / 2], [w / 2, -w / 2], [w / 2, w / 2], [-w / 2, w / 2]] as V2[]).map(([x, z]) => {
    const p = new THREE.Vector3(x, 0, z).applyMatrix4(M);
    return [p.x, p.z] as V2;
  });
  const top = hall(T, ring, { height: y0 + 3.4, y0, wall: 'lime', roof: 'stone', parapet: 'plain', parapetH: 0.35, trim: 'stone', stripes: () => true });
  vimana(T, { x: c[0], z: c[1], face, y0, width: 2.8, height: top - y0 + 3.4, base: top - y0, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
}

/** Red and white kavi stripes in a band at the foot of the compound wall's outer face, skipping the gates. */
function kaviBand(T: Temple, ringIn: V2[], thick: number, h: number, skip: (p: V2) => boolean) {
  const ring = ccw(ringIn);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 4) continue;
    const n = outward(a, b, 1), t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const step = 2.2, k = Math.max(1, Math.round(len / step));
    let s0 = -1;
    for (let j = 0; j <= k; j++) {
      const s = (j * len) / k, p: V2 = [a[0] + t[0] * s + n[0] * thick, a[1] + t[1] * s + n[1] * thick];
      const blocked = j === k || skip(p);
      if (!blocked && s0 < 0) s0 = s;
      if (blocked && s0 >= 0) {
        const pa: V2 = [a[0] + t[0] * s0 + n[0] * thick, a[1] + t[1] * s0 + n[1] * thick], pb: V2 = [a[0] + t[0] * s + n[0] * thick, a[1] + t[1] * s + n[1] * thick];
        T.soup.quad('lime', [pa[0] + n[0] * 0.015, 0.05, pa[1] + n[1] * 0.015], [pb[0] + n[0] * 0.015, 0.05, pb[1] + n[1] * 0.015], [pb[0] + n[0] * 0.015, h, pb[1] + n[1] * 0.015], [pa[0] + n[0] * 0.015, h, pa[1] + n[1] * 0.015], [n[0], 0, n[1]]);
        stripes(T, pa, pb, n, 0.03, 0.05, h, 1.8, 0.8);
        s0 = -1;
      }
    }
  }
}
