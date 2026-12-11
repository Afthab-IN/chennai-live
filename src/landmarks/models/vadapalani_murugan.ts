// Arulmigu Vadapalani Andavar (Murugan) Temple, Vadapalani.
//
// MAPPED (OpenStreetMap and satellite footprints, read from the record at build time):
//   the temple complex outline w27771427 (site ring, about 69 x 77 m); every OSM building and satellite footprint
//   the tiles drop for it, at its Google 2.5D height: o9b99c91a (the north mandapam and utsavar shrine block),
//   o97673079 (the south-east block: waiting hall, meditation hall, stores, temple kitchen), o781e0ac4 and ofc486c74
//   (round the south rajagopuram: they are clipped where the gopuram base stands), o75007cc2, o96e7b561, od7b94a68
//   (just inside the west gopuram), o846c21bc, and w217754267 on the north wall; the temple pond w27771449 east of
//   the temple, with its central mandapam placed from satellite imagery (about 2.6 m east and 2.1 m south of the
//   pond's centroid).
// FROM THE OFFICIAL LAYOUT PLAN (HR&CE "Vadapalani Temple Layout", structure 3451, registered to the OSM ring, fit
// about 1 to 2 m, checked against Esri World Imagery): the positions and base sizes of the four gopurams (the south
// rajagopuram 6 m inside the south wall with the gate in the wall before it; the west and east gopurams in the wall
// on the east-west axis; the north gopuram in the north wall), the east-facing sanctum inside its walled enclosure,
// the big pillared mandapam round it with an open court on its north-east holding the Meenakshi, hexagonal
// Shanmugar and Angaraka shrines, the Valli Devasena Subramaniyar and Sokkanathar shrines, the peacock, balipitha
// and flagstaff at the east end of the middle path, the marriage hall block (its roof carries solar panels in the
// imagery), the galvalume-roofed store, the Yaga salai, the Angala Parameswari, Arunagirinathar, Anjaneyar and
// Varasakthi Vinayagar shrines, the golden car shed, offices and the south-west mandapam.
// ILLUSTRATED:
//   every height not in the data (the mandapam and hall roofs at 5 to 6 m, like the mapped footprints round them;
//   the vimanas; the flagstaff), the stucco figures and colours, the compound wall height, the pond's 5 m stepped
//   bank, walkway and parapet.
// FACTS USED (sources):
//   rajagopuram on the south, 72 ft, 5 tiers, 7 kalasams (gold-plated, fitted 21 Jan 2022); east and west gopurams
//   42 ft with 3 tiers, north gopuram 3 tiers (42 ft in the text, 36 in the data field; 42 used): HR&CE tower records,
//   vadapalaniandavar.hrce.tn.gov.in/hrcehome/towers.php?tid=6; kumbabishekam 23 Jan 2022 (HR&CE consecrations,
//   temple.dinamalar.com news 120457). Murugan faces east; gold-plated flagstaff at the east entrance (divinetraveller
//   .net 2024, veludharan.blogspot.com 2015). Chokkanathar, Valli Deivanai Subramaniar and Shanmugar shrines have
//   two-tier vimanas, Angaraka one tier (HR&CE shrines). Pond east of the temple opposite the east gopuram, 50,965
//   sq ft, with a central neerazhi mandapam (HR&CE tanks). Painted rajagopuram with the red vel on its axis, the
//   Om Muruga sign and the blue name board; kavi-striped compound wall beside the south entrance; kavi-striped pond
//   parapet and the four-pillared pond mandapam: Wikimedia Commons "Gopuram of Vadapalani Andavar Temple, Chennai,
//   2024", "Vadapalani1", "Sri Dhandayudhapani temple, Vadapalani", "Vadapalani murugan temple tank",
//   "Vadapalani2". A red vel also shows on the gopuram facing the pond in the tank photos (read from a distance).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type V2, Temple, balipitha, centroid, clamp, compass, covered, dhvajastambha, dirOf, gopuram, hall, lathe, neerazhi,
  offsetRing, place, prakaram, slab, sub, tank, vimana,
} from './_dravidian';
import { rayToRing } from './_stadium';
import { type Rect, clipToRing, planFrame, ringArea } from './_templeplan';

/** Plan rectangles [east0, north0, east1, north1], metres from the site ring's centroid (HR&CE plan, registered). */
const PLAN: Record<string, Rect> = {
  gopS: [-5.35, -32.5, 8.07, -22.67], gopW: [-35.61, -13.23, -30.88, -7.18], gopE: [26.72, -14.16, 32.26, -6.52],
  gopN: [-1.72, 34.08, 4.42, 39.59], gateS: [-0.43, -39.6, 3.29, -37.5],
  sanctum: [-12.46, -12.17, -6.61, -8.38], garbha: [-12.33, -12.03, -9.47, -8.51], inner: [-17.55, -17.35, -0.61, -3.4],
  kodi: [19.57, -11.04, 20.96, -9.71], bali: [18.14, -11.04, 19.43, -9.76], peacock: [17.21, -10.77, 18.09, -10.02],
  meenakshi: [8.98, -1.94, 12.23, 3.61], sanmugar: [13.85, -2.17, 18.57, 2.45], angaraka: [5.79, -2.53, 8.05, 0.32],
  valli: [-24.42, -0.05, -18.92, 3.61], sokkanathar: [-23.92, -23.83, -18.44, -20.61], vinayagar: [-9.47, -36.35, -7.21, -34.23],
  arunagiri: [25.18, -2.6, 27.51, -1.27], anjaneyar: [25.18, -19.08, 27.51, -17.02], angala: [29.12, 4.51, 33.4, 12.42],
  yaga: [22.16, 9.76, 27.59, 15.07],
  // halls not in the mapped data
  nwBlock: [-33.1, 9.63, -3.4, 38.2], store: [15.3, 19.3, 32.8, 38.6], car: [-35.28, -21.2, -28.43, -16.59],
  offices: [-36.78, -38.55, -27.48, -21.27], mandSW: [-27.49, -38.28, -15.25, -25.66],
  // the big pillared mandapam round the sanctum enclosure (its north-east corner is an open court)
  mandapam: [-24.29, -20.61, 19.17, 3.85], court: [5.6, -3.33, 19.6, 4.2],
  solar: [-25.7, 9.9, -10.4, 33.6],
};
/** pond mandapam relative to the pond's centroid (satellite imagery), east and north metres */
const POND_MANDAPAM: [number, number] = [2.6, -2.1];

const ID = { pond: 'w27771449' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1890);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-35, -38], [34, -38], [34, 39], [-32, 39]];
  const C = compass(kit, lm, site);
  const F = planFrame(centroid(site), C.east, C.north);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const R = (k: keyof typeof PLAN) => PLAN[k];

  // courtyard paving, raised a little above the street
  slab(T, offsetRing(site, -0.45), -0.4, 0.2, 'stone');

  // ---- the four gopurams (positions and bases from the plan, heights from HR&CE)
  /** a gopuram on its plan base; wall gopurams are slid (at most 2.5 m) so the mapped wall line meets them */
  const gop = (r: Rect, face: number, o: { height: number; tiers: number; kalasams: number; detail: number }, wall: boolean) => {
    let c = F.centre(r);
    const [se, sn] = F.size(r), ns = Math.abs(Math.cos(face - C.north)) > 0.7;
    const width = ns ? se : sn, depth = ns ? sn : se;
    if (wall) {
      const d = dirOf(face), t = rayToRing(site, c[0], c[1], d[0], d[1]);
      const shift = t - depth / 2 + 0.8;
      if (Number.isFinite(t) && shift > 0 && shift < 2.5) c = [c[0] + d[0] * shift, c[1] + d[1] * shift];
    }
    return gopuram(T, { x: c[0], z: c[1], face, width, depth, finish: 'painted', ...o });
  };
  const gS = gop(R('gopS'), C.south, { height: 22, tiers: 5, kalasams: 7, detail: 3 }, false);
  vel(T, gS.M, { W: 13.42, D: 9.83, H: 22, board: true });
  // the arched canopy over the path from the south gate to the rajagopuram (2024 photo)
  const gateN = R('gateS')[3], gopSouth = R('gopS')[1];
  canopy(T, F.at((R('gateS')[0] + R('gateS')[2]) / 2, (gateN + gopSouth) / 2), C.south, 3.6, gopSouth - gateN + 0.6, 3.4);
  const gE = gop(R('gopE'), C.east, { height: 12.8, tiers: 3, kalasams: 5, detail: 1 }, true);
  vel(T, gE.M, { W: 7.64, D: 5.54, H: 12.8, board: false });
  gop(R('gopW'), C.west, { height: 12.8, tiers: 3, kalasams: 5, detail: 1 }, true);
  gop(R('gopN'), C.north, { height: 12.8, tiers: 3, kalasams: 5, detail: 1 }, true);

  // ---- the big pillared mandapam round the sanctum enclosure; its north-east corner is the open shrine court
  const mR = R('mandapam'), cR = R('court');
  const mandRing: V2[] = [F.at(mR[0], mR[1]), F.at(mR[2], mR[1]), F.at(mR[2], cR[1]), F.at(cR[0], cR[1]), F.at(cR[0], mR[3]), F.at(mR[0], mR[3])];
  const mandTop = hall(T, mandRing, { height: 5.5, roof: 'concrete', parapet: 'plain', parapetH: 0.55, pillar: 'granite',
    verandah: (_a, _b, n) => n[0] * F.E[0] + n[1] * F.E[1] > 0.7 || n[0] * F.N[0] + n[1] * F.N[1] > 0.7 });
  // the sanctum enclosure rises a little above the mandapam roof
  const inner = hall(T, F.rect(R('inner')), { height: 6.6, roof: 'concrete', parapet: 'painted', parapetH: 0.45 });

  // ---- main vimana over the east-facing sanctum, with peacocks (Murugan's vahana) at the corners of its griva
  const sc = F.centre(R('garbha')), VW = 4.4, VH = 12.6;
  vimana(T, { x: sc[0], z: sc[1], face: C.east, width: VW, height: VH, base: inner, tiers: 2, sikhara: 'round', corners: 'none', finish: 'painted', detail: 1 });
  const gM = place(sc[0], sc[1], C.east, 0), yg = grivaY(inner, VH), cg = VW * 0.6 / 2 - 0.15;
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) peacock(T, sub(gM, xs * cg, yg + 0.1, zs * cg, Math.atan2(xs, zs)), 0.4);

  // ---- the open court: Meenakshi, the hexagonal Shanmugar shrine (six faces for the six-faced god) and Angaraka
  /** a small shrine: its walls on the plan footprint, the vimana over the rear square (the sanctum) */
  const shrine = (r: Rect, face: number, wall: number, o: { tiers: number; h: number; sik?: 'round' | 'octagonal' | 'square' | 'shala'; w?: number }) => {
    const ring = F.rect(r), top = hall(T, ring, { height: wall, roof: 'concrete', parapet: 'painted', parapetH: 0.4, stripes: () => true });
    const [se, sn] = F.size(r), ns = Math.abs(Math.cos(face - C.north)) > 0.7;
    const across = ns ? se : sn, deep = ns ? sn : se, w = o.w ?? Math.min(across, deep) * 0.86;
    const back = dirOf(face + Math.PI), sh = Math.max(0, (deep - across) / 2), c0 = F.centre(r);
    const c: V2 = [c0[0] + back[0] * sh, c0[1] + back[1] * sh];
    return vimana(T, { x: c[0], z: c[1], face, width: w, depth: Math.min(w, deep * 0.86), height: o.h, base: top, tiers: o.tiers, sikhara: o.sik ?? 'round', finish: 'painted', detail: o.tiers > 1 ? 1 : 0 });
  };
  shrine(R('meenakshi'), C.south, 4.4, { tiers: 1, h: 9.2, sik: 'shala' });
  hexShrine(T, F.centre(R('sanmugar')), C.south, 2.3, 4.6, 10.6);
  shrine(R('angaraka'), C.south, 3.9, { tiers: 1, h: 7.4 });
  // Valli Devasena Subramaniyar (north-west, facing east) and Sokkanathar (south-west, facing east): two tiers
  const vc = F.centre(R('valli'));
  vimana(T, { x: vc[0], z: vc[1], face: C.east, width: 3.4, height: 10.2, base: mandTop, tiers: 2, sikhara: 'round', finish: 'painted', detail: 1 });
  shrine(R('sokkanathar'), C.east, 4.6, { tiers: 2, h: 10.4, sik: 'square' });
  // the small shrines: Varasakthi Vinayagar (south), Arunagirinathar and Anjaneyar (east, facing west), Angala
  // Parameswari against the east wall
  shrine(R('vinayagar'), C.east, 3.6, { tiers: 1, h: 6.4 });
  shrine(R('arunagiri'), C.west, 3.4, { tiers: 1, h: 5.8, w: 2.0 });
  shrine(R('anjaneyar'), C.west, 3.4, { tiers: 1, h: 6.0, w: 2.0 });
  shrine(R('angala'), C.west, 4.6, { tiers: 1, h: 8.4, sik: 'shala' });
  // Yaga salai: open pavilion with a flat roof
  hall(T, F.rect(R('yaga')), { height: 4.4, roof: 'concrete', parapet: 'kavi', parapetH: 0.45, verandah: () => true });

  // ---- peacock, balipitha and the gold-plated flagstaff at the east end of the middle path, facing the sanctum
  const pk = F.centre(R('peacock')), pb = F.centre(R('bali')), pf = F.centre(R('kodi'));
  T.box('granite', place(pk[0], pk[1], C.west, 0), -0.45, -1.5, -0.45, 0.45, 0.9, 0.45);
  peacock(T, sub(place(pk[0], pk[1], C.west, 0), 0, 0.9, 0, 0), 1.05);
  balipitha(T, { x: pb[0], z: pb[1], face: C.west, size: 1.15, gilded: true });
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, height: 11.5, pedestal: 0.95 });

  // ---- halls that the data does not map (plan positions; heights like the mapped footprints round them)
  const inSite = (poly: V2[]) => clipToRing(poly, site, 0.7);
  const [w0, wn0, w1, wn1] = R('nwBlock');
  hall(T, inSite([F.at(w0, wn0), F.at(w1, wn0), F.at(w1, wn1), F.at(w0 + 1.6, wn1)]), { height: 6.0, roof: 'concrete', parapet: 'kavi', parapetH: 0.6 });
  solarPanels(T, F, R('solar'), 6.0 - 0.6 + 0.02);
  hall(T, inSite(F.rect(R('store'))), { height: 7.2, roof: 'sandstone', wall: 'offwhite', hip: true });
  hall(T, inSite(F.rect(R('car'))), { height: 6.2, roof: 'concrete', parapet: 'plain' });
  hall(T, inSite(F.rect(R('offices'))), { height: 5.4, roof: 'concrete', parapet: 'kavi', parapetH: 0.5 });
  hall(T, inSite(F.rect(R('mandSW'))), { height: 5.2, roof: 'concrete', parapet: 'kavi', parapetH: 0.5, verandah: () => true });

  // ---- every building and footprint the tiles drop, clipped where a gopuram base, the mandapam or a plan hall stands
  const keep: Rect[] = [R('gopS'), R('gopW'), R('gopE'), R('gopN'), R('mandapam'), R('nwBlock'), R('store')];
  for (const f of covered(kit, lm)) {
    if (!f.ring) continue;
    for (const part of F.carve(f.ring, keep, 3)) {
      const small = ringArea(part) < 40;
      hall(T, part, { height: Math.max(f.bh ?? 5, 3.4), y0: gy(f), roof: 'concrete', parapet: small ? 'painted' : 'kavi', parapetH: small ? 0.4 : 0.55, verandah: small ? undefined : () => false });
    }
  }

  // ---- compound wall with kavi stripes, open at the west, east and north gopurams and the south gate
  const [aW, aE, aN, aS] = [R('gopW'), R('gopE'), R('gopN'), R('gateS')];
  const gaps: Rect[] = [[aW[0] - 4, aW[1] - 0.6, aW[2] + 0.4, aW[3] + 0.6], [aE[0] - 0.4, aE[1] - 0.6, aE[2] + 4, aE[3] + 0.6],
    [aN[0] - 0.6, aN[1] - 0.4, aN[2] + 0.6, aN[3] + 4], [aS[0] - 0.3, aS[1] - 4, aS[2] + 0.3, aS[3] + 2]];
  prakaram(T, site, {
    height: 4.6, lamps: 16,
    skip: (p) => gaps.some(([e0, n0, e1, n1]) => { const e = F.e(p), n = F.n(p); return e > e0 && e < e1 && n > n0 && n < n1; }),
  });

  // ---- the temple pond: ghats on the mapped water ring and the four-pillared central mandapam
  const fP = kit.feature(lm, ID.pond);
  if (fP?.ring) {
    tank(T, { ring: fP.ring, y0: gy(fP), width: 5, rise: 1.6, walk: 1.8, flights: 3, flightMat: 'lime', lamps: 26 });
    const c0 = centroid(fP.ring), P0 = planFrame(c0, C.east, C.north), mc = P0.at(POND_MANDAPAM[0], POND_MANDAPAM[1]);
    neerazhi(T, { x: mc[0], z: mc[1], face: C.east, y0: gy(fP), size: 8.2, pillars: 2, finish: 'painted', tower: 3.6, towerWidth: 2.4, bands: ['granite', 'stone'] });
  }

  T.build(group);
  return {
    group,
    notes: 'Complex outline, its satellite footprints at their 2.5D heights and the pond are mapped; the four gopurams, the '
      + 'sanctum, shrines, mandapams and halls are placed from the HR&CE layout plan registered to the outline. Gopuram '
      + 'heights and tiers are from HR&CE; the other heights, the figures, colours, the red vel and the pond ghats are illustrated.',
  };
}

/** Height of a vimana's griva (where the corner vahanas sit), as computed in vimana() for a round sikhara. */
function grivaY(base: number, H: number): number {
  const kalH = clamp((H - base) * 0.09, 0.45, 1.6), rem = Math.max(2, H - base - kalH);
  return base + (rem - rem * 0.34 - rem * 0.11);
}

/** The red vel (Murugan's spear) up the axis of a gopuram's front face, lit along its rim at night; optionally the
 *  blue name board and the white emblem plaque below it (south rajagopuram). W, D, H as passed to gopuram(). */
function vel(T: Temple, M: THREE.Matrix4, o: { W: number; D: number; H: number; board: boolean }) {
  // the gopuram's envelope, as computed in gopuram() (_dravidian.ts)
  const B = Math.min(15, Math.max(4.5, o.H * 0.28)), kalH = Math.min(2.4, Math.max(0.8, o.H * 0.05));
  const Wt = Math.max(1.6, o.W * 0.42), hv = Math.min(5.5, Math.max(1.2, 0.34 * Wt)), cb = 0.14 * hv;
  const tTop = o.H - kalH - 0.06 - hv - cb;
  const D0 = o.D * 0.9, Dt = Math.max(1.3, o.D * 0.36), W0 = o.W * 0.94;
  const dAt = (y: number) => D0 + (Dt - D0) * (y - B) / (tTop - B), wAt = (y: number) => W0 + (Wt - W0) * (y - B) / (tTop - B);
  const z = (y: number) => dAt(y) / 2 + 0.42;
  const slope = Math.atan2((D0 - Dt) / 2, tTop - B);
  const zone = tTop - B, s = o.W / 13.4;
  const y0 = B + zone * (o.board ? 0.34 : 0.12), yh = tTop - 2.6 * s, y1 = tTop + 0.2;
  // shaft: red, with a pale rim (lamp material: cream by day, glowing at night)
  T.segment('lamp', M, [0, y0, z(y0) - 0.2], [0, yh + 0.2, z(yh + 0.2) - 0.2], 1.15 * s, 1.15 * s);
  T.segment('red', M, [0, y0 - 0.02, z(y0) + 0.28], [0, yh + 0.25, z(yh + 0.25) + 0.28], 0.78 * s, 0.78 * s);
  // the leaf-shaped head and the ring below it
  const leaf = (w: number, h: number) => {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.quadraticCurveTo(w * 0.95, h * 0.28, 0, h);
    sh.quadraticCurveTo(-w * 0.95, h * 0.28, 0, 0);
    return sh;
  };
  const head = (w: number, h: number, t: number, m: MatName, dz: number) => {
    const g = new THREE.ExtrudeGeometry(leaf(w, h), { depth: t, bevelEnabled: false, curveSegments: 6 });
    const yb = yh - (h - (y1 - yh)) * 0.15;
    T.geo(m, g, sub(M, 0, yb, z(yb) + dz).multiply(new THREE.Matrix4().makeRotationX(-slope)));
  };
  head(2.7 * s, 3.7 * s, 0.14, 'lamp', 0.3);
  head(2.3 * s, 3.25 * s, 0.18, 'red', 0.46);
  T.box('gold', M, -0.62 * s, yh - 0.25, z(yh) + 0.1, 0.62 * s, yh + 0.1, z(yh) + 0.75);
  if (o.board) {
    // white plaque with the blue emblem below the vel, the blue name board across the first storey
    const yp = y0 - 1.7, zp = z(yp + 0.8) + 0.05;
    T.box('white', M, -0.75, yp, zp - 0.12, 0.75, yp + 1.5, zp + 0.04);
    T.box('paintBlue', M, -0.32, yp + 0.3, zp + 0.04, 0.32, yp + 1.2, zp + 0.1);
    const yb = B + 0.35, wb = wAt(yb + 0.7) * 0.72, zb = z(yb + 0.7) + 0.1;
    T.box('paintBlue', M, -wb / 2, yb, zb - 0.2, wb / 2, yb + 1.45, zb + 0.05);
    for (let k = 0; k < 2; k++) {
      const yt = yb + 0.3 + k * 0.55, wt = wb * (k === 0 ? 0.82 : 0.4);
      T.box('white', M, -wt / 2, yt, zb + 0.05, wt / 2, yt + 0.26, zb + 0.1);
    }
  }
}

/** A shallow barrel-vault canopy on posts, centred at c, running along `face` for `len` m, `w` wide, springing at `h`. */
function canopy(T: Temple, c: V2, face: number, w: number, len: number, h: number) {
  const M = place(c[0], c[1], face, 0), K = 6, rise = w * 0.32;
  for (let k = 0; k < K; k++) {
    const a0 = Math.PI * (k / K), a1 = Math.PI * ((k + 1) / K);
    const p0: [number, number] = [Math.cos(a0) * w / 2, h + Math.sin(a0) * rise], p1: [number, number] = [Math.cos(a1) * w / 2, h + Math.sin(a1) * rise];
    T.quad('membrane', M, [p0[0], p0[1], -len / 2], [p1[0], p1[1], -len / 2], [p1[0], p1[1], len / 2], [p0[0], p0[1], len / 2], [(p0[0] + p1[0]) / 2, 1, 0], true);
  }
  for (const xs of [-1, 1]) for (let j = 0; j <= 2; j++) {
    const zz = -len / 2 + 0.2 + (j * (len - 0.4)) / 2;
    T.box('steel', M, xs * w / 2 - 0.06, 0, zz - 0.06, xs * w / 2 + 0.06, h, zz + 0.06);
  }
}

/** A peacock (mayil) standing in frame M, about 1.2 m tall at scale 1, its fan towards -z. */
function peacock(T: Temple, M: THREE.Matrix4, s: number) {
  T.frustum('paintBlue', M, 0, 0.05 * s, 0.18 * s, 0.62 * s, 0.34 * s, 0.5 * s, 0.26 * s, 0.36 * s, true, true);
  T.segment('paintBlue', M, [0, 0.55 * s, 0.18 * s], [0, 1.0 * s, 0.24 * s], 0.13 * s, 0.09 * s);
  T.box('paintBlue', M, -0.07 * s, 0.98 * s, 0.16 * s, 0.07 * s, 1.12 * s, 0.36 * s);
  T.box('gold', M, -0.02 * s, 1.12 * s, 0.2 * s, 0.02 * s, 1.24 * s, 0.26 * s);
  T.box('gold', M, -0.12 * s, 0, -0.05 * s, 0.12 * s, 0.2 * s, 0.12 * s);
  // the raised fan of the tail
  const n = 7, r = 0.78 * s, c: [number, number, number] = [0, 0.42 * s, -0.22 * s];
  for (let k = 0; k < n; k++) {
    const a0 = -1.25 + (2.5 * k) / n, a1 = -1.25 + (2.5 * (k + 1)) / n;
    const p0: [number, number, number] = [Math.sin(a0) * r, c[1] + Math.cos(a0) * r, c[2] - 0.12 * s];
    const p1: [number, number, number] = [Math.sin(a1) * r, c[1] + Math.cos(a1) * r, c[2] - 0.12 * s];
    T.tri(k % 2 ? 'paintGreen' : 'paintCyan', M, c, p0, p1, [0, 0, -1]);
    T.tri(k % 2 ? 'paintGreen' : 'paintCyan', M, c, p1, p0, [0, 0, 1]);
  }
}

/** The hexagonal Shanmugar shrine: six-sided plinth, walls with a door on the front, two stepped hexagonal storeys
 *  with kutas at the corners, a six-sided dome and the kalasam. R = circumradius of the walls. */
function hexShrine(T: Temple, c: V2, face: number, R: number, wall: number, H: number) {
  const M = place(c[0], c[1], face, 0);
  const ring = (r: number, y0: number, y1: number, m: MatName, r1 = r) => T.geo(m, lathe([[r, 0], [r1, y1 - y0]], 6), sub(M, 0, y0, 0));
  ring(R + 0.35, -1.5, 0.55, 'granite');
  ring(R + 0.12, 0.55, 0.75, 'darkGranite');
  ring(R + 0.28, 0.75, 0.95, 'granite');
  ring(R, 0.95, wall - 0.35, 'paintPink');
  ring(R + 0.02, wall - 0.35, wall, 'paintYellow', R + 0.42);
  T.geo('paintGreen', lathe([[R + 0.42, 0], [R + 0.42, 0.12], [0.01, 0.13]], 6), sub(M, 0, wall, 0));
  // door on the front face, niches on the other five
  const ap = R * Math.cos(Math.PI / 6) + 0.025;
  for (let k = 0; k < 6; k++) {
    const Mf = sub(M, 0, 0, 0, (k * Math.PI) / 3);
    const w = k === 0 ? 0.95 : 0.55, h = k === 0 ? 2.1 : 1.3, yb = k === 0 ? 0.95 : 1.5;
    T.quad(k === 0 ? 'black' : 'paintMaroon', Mf, [-w / 2, yb, ap], [w / 2, yb, ap], [w / 2, yb + h, ap], [-w / 2, yb + h, ap], [0, 0, 1]);
  }
  // two stepped hexagonal storeys with corner kutas, the griva and the dome
  let y = wall + 0.13;
  const rem = H - y, th = rem * 0.26;
  const radii = [R * 0.8, R * 0.6];
  const cols: MatName[][] = [['paintBlue', 'paintPink'], ['paintGreen', 'paintOrange']];
  radii.forEach((r, i) => {
    ring(r, y, y + th * 0.72, cols[i][0]);
    ring(r, y + th * 0.72, y + th * 0.86, cols[i][1], r + 0.3);
    T.geo('lamp', lathe([[r + 0.31, 0], [r + 0.31, 0.05]], 6), sub(M, 0, y + th * 0.86 - 0.05, 0));
    const ks = Math.max(0.35, th * 0.32);
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      T.inst('kuta', M, Math.sin(a) * (r + 0.1), y + th * 0.86, Math.cos(a) * (r + 0.1), a, ks, ks, ks, k % 2 ? 'paintYellow' : 'paintCyan');
    }
    y += th;
  });
  const rg = R * 0.36;
  ring(rg, y, y + rem * 0.08, 'paintYellow');
  y += rem * 0.08;
  const dh = H - y - 0.9;
  T.geo('paintPink', lathe([[rg * 1.35, 0], [rg * 1.5, dh * 0.2], [rg * 1.4, dh * 0.5], [rg * 0.9, dh * 0.82], [0.02, dh]], 6), sub(M, 0, y, 0));
  T.inst('kalasam', M, 0, y + dh - 0.05, 0, 0, 0.7, 0.95, 0.7, 'gold');
}

/** Rows of solar panels on a flat roof at height y, inside a plan rectangle (the marriage hall block). */
function solarPanels(T: Temple, F: ReturnType<typeof planFrame>, r: Rect, y: number) {
  const [e0, n0, e1, n1] = r, rows = 7, cols = 2;
  const gap = 1.1, w = (e1 - e0 - gap * (cols + 1)) / cols, d = (n1 - n0 - gap * (rows + 1)) / rows;
  const M = place(F.o[0], F.o[1], Math.atan2(F.E[0], F.E[1]) - Math.PI / 2, 0);
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const a = e0 + gap + i * (w + gap), b = n0 + gap + j * (d + gap);
    // in M: x = east, z = -north (face +z is south)
    T.quad('darkGlass', M, [a, y + 0.9, -(b + d)], [a + w, y + 0.9, -(b + d)], [a + w, y + 0.25, -b], [a, y + 0.25, -b], [0, 1, 0.35]);
    T.box('darkSteel', M, a + 0.2, y, -(b + d * 0.7), a + w - 0.2, y + 0.3, -(b + d * 0.3));
  }
}
