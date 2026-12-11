// Arulmigu Parthasarathy Swamy Temple, Triplicane (Vishnu as Venkatakrishna / Parthasarathy, with Yoga Narasimha).
//
// MAPPED (OpenStreetMap and satellite footprints, read from the record at build time):
//   the compound outline w1080608337 (site ring, about 146 x 43 m) with the projection at its east end, which is
//   drawn here as the outer mandapam; r5492630 (building=temple) as the Vedavalli Thayar shrine range; every
//   satellite footprint the tiles drop for the compound, at its Google 2.5D height; the two mandapams on the
//   temple axis (footprints oae87439d, the Garuda mandapam, and o2c7ba6c5, the Narasimha mandapam), which also
//   fix the line of the axis; the two "Stone inscriptions" points n3954647646 and n3954647647 (drawn as granite
//   slabs; they fall inside the illustrated front mandapam); the Kairavini pond w1551717158 east of the temple.
// ILLUSTRATED:
//   both gopurams' sizes (the east one placed from satellite imagery about 1 m inside the east wall, the west
//   one on the west wall), heights (29 m and 23 m; no published figure found), figures and colours; the sanctum vimanas (positions from satellite imagery);
//   the enclosure, front mandapam, north and south ranges where nothing is mapped; flagstaffs, balipithas, the
//   compound wall and stripes; the pond ghats; the pond's central mandapam (OSM w211763576 is not in the record,
//   so it is placed 2.3 m south of the pond's centroid, where OSM has it, and given a closed core because the
//   city tiles draw that OSM building as a plain block).
// FACTS USED (sources):
//   the main shrine faces east and the Yoga Narasimha shrine faces west, back to back, each with its own
//   entrance, gopuram and flagstaff: en.wikipedia.org/wiki/Parthasarathy_Temple,_Chennai, sriramv.com (2008),
//   koyil.com, dinakaran.com. East rajagopuram of 5 tiers with 7 kalasams (gold-plated at the 2015
//   samprokshanam), painted in pastel colours with the namam on its crown: tamilnadu-favtourism, velpu.com,
//   maalaimalar.com, deccanchronicle.com (13 June 2015), Wikimedia Commons photos (2007, 2012, 2017). West
//   (Narasimha) gopuram: granite base with namam panels, wide parapet with corner kutas, a narrower tower
//   (Commons "PARTHASARATHY TEMPLE - panoramio (5)", 2012). Gilded Ananda vimana over the main sanctum:
//   divinetraveller.net and Commons "Parthasarathy Temple during Shri Vaikunda Ekaadasi festival" (2017).
//   Main flagstaff gold coated (2009, mantragoldcoatings.com). Order from the east: Garuda mandapam, the
//   flagstaff court, the mandapams with the Ranganatha and Rama shrines, the sanctum; Vedavalli Thayar south of
//   it, Gajendra Varadar behind her, Andal to the north-west (sriramv.com, koyil.com, maalaimalar.com).
//   Kairavini tank east of the temple with a Neerazhi Mandapam at its centre (Wikipedia, divyadesam.com).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, centroid, clipHalf, compass, covered, dhvajastambha, dirOf, gopuram, hall,
  mandapam, neerazhi, offsetRing, orientedRect, prakaram, slab, tank, vimana,
} from './_dravidian';

const ID = {
  garuda: 'oae87439d-511e-49', narasimha: 'o2c7ba6c5-90a9-40', vedavalli: 'r5492630', pond: 'w1551717158',
  pondMandapam: 'w211763576', inscriptions: ['n3954647646', 'n3954647647'], nw: 'o067465da-2969-43', sw: 'o7f72b1e6-2bbc-40',
};
/** OSM w211763576 (the pond mandapam) relative to the pond's centroid, model frame: used while it is not in the record */
const POND_MANDAPAM_OFFSET: V2 = [-0.5, 2.28];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1564);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-65, -20], [62, -20], [62, 20], [-65, 20]];
  const C = compass(kit, lm, site);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const along = (p: V2) => p[0] * E[0] + p[1] * E[1], lat = (p: V2) => p[0] * Nn[0] + p[1] * Nn[1];
  const at = (s: number, l: number): V2 => [E[0] * s + Nn[0] * l, E[1] * s + Nn[1] * l];
  const F = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const span = (r: V2[], fn: (p: V2) => number) => [Math.min(...r.map(fn)), Math.max(...r.map(fn))];
  /** a rectangle in axis coordinates as a model-frame ring */
  const box = (s0: number, s1: number, l0: number, l1: number): V2[] => [at(s0, l0), at(s1, l0), at(s1, l1), at(s0, l1)];
  /** the parts of a ring outside an axis rectangle (unchanged when they do not overlap) */
  const outside = (r: V2[], a0: number, a1: number, l0: number, l1: number): V2[][] => {
    const [ra0, ra1] = span(r, along), [rl0, rl1] = span(r, lat);
    if (ra1 <= a0 || ra0 >= a1 || rl1 <= l0 || rl0 >= l1) return [r];
    const out: V2[][] = [clipHalf(r, E[0], E[1], a0), clipHalf(r, -E[0], -E[1], -a1)];
    const mid = clipHalf(r, -E[0], -E[1], -a0);
    const m2 = mid.length ? clipHalf(mid, E[0], E[1], a1) : [];
    if (m2.length) out.push(clipHalf(m2, Nn[0], Nn[1], l0), clipHalf(m2, -Nn[0], -Nn[1], -l1));
    return out.filter((p) => p.length >= 3);
  };

  slab(T, offsetRing(site, -0.45), -0.4, 0.2, 'stone');

  // ---- the temple axis: through the two mandapams on it (Garuda east, Narasimha west)
  const [sMin, sMax] = span(site, along);
  const east = site.filter((p) => along(p) > sMax - 22);
  const sE = Math.min(...east.map(along));                       // east wall, where the outer mandapam starts
  const proj = site.filter((p) => along(p) > sE + 0.8);          // the outer mandapam's far corners
  const fG = F(ID.garuda), fN = F(ID.narasimha);
  let latA = proj.length ? proj.reduce((a, p) => a + lat(p), 0) / proj.length : lat(centroid(site));
  let s0 = (sMin + sMax) / 2;
  if (fG?.ring && fN?.ring) {
    latA = (lat(centroid(fG.ring)) + lat(centroid(fN.ring))) / 2;
    s0 = (along(centroid(fG.ring)) + along(centroid(fN.ring))) / 2;
  }
  // positions along the axis (illustrated, the sanctums from satellite imagery)
  const SAN = s0 - 18.8, NAR = SAN - 6.6;
  const sGw = fG?.ring ? span(fG.ring, along)[0] : sE - 25;      // west end of the Garuda mandapam
  const sF = sGw - 3.4;                                          // main flagstaff
  const encE = sF - 4.2, encW = NAR - 4.6;                       // the enclosure around the sanctums
  const nW = fN?.ring ? span(fN.ring, along) : [NAR - 18, NAR - 9];
  const WG = { d: 10, w: 12, wings: 4.5 }, EG = { d: 10.5, w: 16 };

  // ---- east gopuram (5 tiers, 7 kalasams, pastel, the namam on its crown) and the outer mandapam
  const eg = at(sE - 0.6 - EG.d / 2, latA);
  gopuram(T, { x: eg[0], z: eg[1], face: C.east, width: EG.w, depth: EG.d, height: 29, tiers: 5, kalasams: 7, finish: 'pastel', namam: true, detail: 2 });
  const hw = proj.length ? Math.max(...proj.map((p) => Math.abs(lat(p) - latA))) : 9;
  const om = at((sE + sMax) / 2, latA);
  mandapam(T, { x: om[0], z: om[1], face: C.east, width: 2 * hw, depth: sMax - sE - 0.6, height: 6.4, open: true, cols: 7, rows: 6, parapet: 'kavi' });

  // ---- west (Yoga Narasimha) gopuram: granite base with wings, narrower tower
  const wg = at(sMin + WG.d / 2, latA);
  gopuram(T, {
    x: wg[0], z: wg[1], face: C.west, width: WG.w, depth: WG.d, height: 23, tiers: 5, kalasams: 5, finish: 'pastel', namam: true,
    detail: 2, wings: WG.wings, baseHeight: 7.2,
  });

  // ---- Garuda mandapam on its footprint, with Garuda's small vimana facing the sanctum
  if (fG?.ring) {
    const y0 = gy(fG), roof = hall(T, fG.ring, { height: 7.2, y0, parapet: 'painted', verandah: (_a, _b, n) => Math.abs(n[0] * E[0] + n[1] * E[1]) > 0.7 });
    const c = centroid(fG.ring);
    vimana(T, { x: c[0], z: c[1], face: C.west, y0, width: 3.8, height: Math.max(fG.bh ?? 10.2, roof - y0 + 3), base: roof - y0, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  }
  // ---- the flagstaff court: gilded dhvajastambha and balipitha facing the sanctum
  const pf = at(sF, latA), pb = at(sF - 2.4, latA);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, height: 13.5, pedestal: 1.2 });
  balipitha(T, { x: pb[0], z: pb[1], face: C.west, size: 1.4, gilded: true });

  // ---- the enclosure: front mandapams (Ranganatha, Rama), the back-to-back sanctums under a red terrace
  const enc = box(encW, encE, latA - 6.4, latA + 6.4);
  const encRoof = hall(T, enc, { height: 7.6, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6, verandah: (_a, _b, n) => n[0] * E[0] + n[1] * E[1] > 0.7 });
  const ps = at(SAN, latA), pn = at(NAR, latA);
  vimana(T, { x: ps[0], z: ps[1], face: C.east, width: 8.2, depth: 7, height: 15.5, base: encRoof, tiers: 2, sikhara: 'shala', kalasams: 5, finish: 'gilded', detail: 1 });
  vimana(T, { x: pn[0], z: pn[1], face: C.west, width: 6.6, depth: 5.6, height: 13, base: encRoof, tiers: 2, sikhara: 'shala', kalasams: 5, finish: 'pastel', namam: true });
  const pr = at(SAN + 13, latA + 3.4), pm = at(SAN + 13, latA - 3.6);
  vimana(T, { x: pr[0], z: pr[1], face: C.east, width: 6.4, depth: 4.2, height: 11, base: encRoof, tiers: 1, sikhara: 'shala', kalasams: 3, finish: 'pastel', detail: 0 });
  vimana(T, { x: pm[0], z: pm[1], face: C.south, width: 4.2, height: 10, base: encRoof, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  // the stone inscriptions (mapped points)
  for (const id of ID.inscriptions) {
    const f = F(id);
    if (f?.pt) T.box('darkGranite', new THREE.Matrix4().makeRotationY(C.east).setPosition(f.pt[0], gy(f), f.pt[1]), -0.6, -0.5, -0.12, 0.6, 1.5, 0.12);
  }

  // ---- Narasimha mandapam (mapped) and the link to the enclosure, Narasimha's flagstaff
  if (fN?.ring) hall(T, fN.ring, { height: Math.max(fN.bh ?? 5.3, 6), y0: gy(fN), roof: 'terracotta', parapet: 'kavi', parapetH: 0.6 });
  hall(T, box(nW[1] + 0.2, encW - 0.1, latA - 4.6, latA + 4.6), { height: 6.2, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6 });
  const pq = at(nW[0] - 2.8, latA);
  dhvajastambha(T, { x: pq[0], z: pq[1], face: C.east, height: 10.5, pedestal: 1.0 });

  // ---- north range with Andal's shrine (north-west), south range with Gajendra Varadar; Vedavalli Thayar
  const fNW = F(ID.nw), fSW = F(ID.sw), fV = F(ID.vedavalli);
  const northWall = Math.max(...site.map(lat));
  const nr0 = fNW?.ring ? span(fNW.ring, along)[1] + 0.3 : sMin + 12;
  const nrRoof = hall(T, box(nr0, encE, latA + 8.6, northWall - 0.6), { height: 6.4, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6, verandah: (_a, _b, n) => n[0] * Nn[0] + n[1] * Nn[1] < -0.7 });
  const pa = at(NAR - 13, latA + 12.4);
  vimana(T, { x: pa[0], z: pa[1], face: C.east, width: 4.6, height: 10.5, base: nrRoof, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  const vL = fV?.ring ? span(fV.ring, lat) : [latA - 18.6, latA - 7.8];
  const sr0 = fSW?.ring ? span(fSW.ring, along)[1] + 0.3 : sMin + 27, sr1 = fV?.ring ? span(fV.ring, along)[0] - 0.4 : SAN + 18;
  const srRoof = hall(T, box(sr0, sr1, vL[0], Math.min(vL[1], latA - 7.6)), { height: 6.2, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6, verandah: (_a, _b, n) => n[0] * Nn[0] + n[1] * Nn[1] > 0.7 });
  const pg = at(sr1 - 6, (vL[0] + vL[1]) / 2);
  vimana(T, { x: pg[0], z: pg[1], face: C.east, width: 4.2, height: 9.5, base: srRoof, tiers: 1, sikhara: 'octagonal', finish: 'pastel', detail: 0 });
  if (fV?.ring) {
    const y0 = gy(fV), roof = hall(T, fV.ring, { height: fV.bh ?? 6.7, y0, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6, verandah: (_a, _b, n) => n[0] * Nn[0] + n[1] * Nn[1] > 0.7 });
    const [a0] = span(fV.ring, along), c = centroid(fV.ring), p = at(a0 + 3.8, lat(c));
    vimana(T, { x: p[0], z: p[1], face: C.east, width: 5, height: 11.5, base: roof - y0, y0, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  }

  // ---- every other footprint the tiles drop, minus the parts the illustrated buildings stand on
  const reserved: [number, number, number, number][] = [
    [sMin - 2, sMin + WG.d + 0.3, latA - WG.w / 2 - WG.wings - 0.3, latA + WG.w / 2 + WG.wings + 0.3],
    [encW - 0.2, sGw, latA - 6.6, latA + 6.6],
    [nW[1], encW, latA - 4.8, latA + 4.8],
    [sE - EG.d - 1.2, sE + 0.2, latA - EG.w / 2 - 0.4, latA + EG.w / 2 + 0.4],
    [sE - 0.6, sMax + 2, latA - hw - 0.3, latA + hw + 0.3],
  ];
  const special = new Set([fG?.id, fN?.id, fV?.id]);
  for (const f of covered(kit, lm)) {
    if (special.has(f.id) || !f.ring) continue;
    let parts: V2[][] = [f.ring];
    for (const [a0, a1, l0, l1] of reserved) parts = parts.flatMap((r) => outside(r, a0, a1, l0, l1));
    for (const r of parts) if (ringArea(r) > 6) hall(T, r, { height: Math.max(f.bh ?? 5.5, 4), y0: gy(f), roof: 'terracotta', parapet: 'kavi', parapetH: 0.6 });
  }

  // ---- compound wall with kavi stripes, open at the west gopuram and the outer mandapam
  prakaram(T, site, {
    height: 5.2, lamps: 14,
    skip: (p) => (along(p) > sE - 0.4 && Math.abs(lat(p) - latA) < hw + 0.6) || (along(p) < sMin + WG.d + 0.6 && Math.abs(lat(p) - latA) < WG.w / 2 + WG.wings + 0.4),
  });

  // ---- Kairavini pond: ghats on the mapped water ring and the Neerazhi mandapam
  const fP = F(ID.pond);
  if (fP?.ring) {
    tank(T, { ring: fP.ring, y0: gy(fP), width: 8, rise: 1.5, walk: 2, flights: 3, flightMat: 'lime', lamps: 22 });
    const R = orientedRect(fP.ring), fM = F(ID.pondMandapam);
    const c0 = centroid(fP.ring);
    const c: V2 = fM?.ring ? centroid(fM.ring) : [c0[0] + POND_MANDAPAM_OFFSET[0], c0[1] + POND_MANDAPAM_OFFSET[1]];
    neerazhi(T, { x: c[0], z: c[1], face: angleOf(R.v), y0: gy(fP), size: 14.5, core: 8.7, roof: 6.6, pillars: 4, finish: 'pastel', tower: 5, namam: true });
  }

  T.build(group);
  return {
    group,
    notes: 'Compound outline, satellite footprints, the Vedavalli shrine range (r5492630), the two mandapams on the axis, the stone '
      + 'inscription points and the Kairavini pond are mapped. The five-tier east gopuram (7 kalasams, namam) and the west Narasimha '
      + 'gopuram follow photos, with estimated heights; the gilded Ananda vimana, enclosure, ranges, colours and pond ghats are illustrated.',
  };
}

function ringArea(r: V2[]) {
  let a = 0;
  for (let i = 0; i < r.length; i++) a += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  return Math.abs(a / 2);
}
