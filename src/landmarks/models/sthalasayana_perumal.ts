// Sthalasayana Perumal Temple (Thirukadalmallai), Mamallapuram: one of the 108 Divya Desams, sung by the Alvars, the
// birthplace of Bhoothathazhwar. Vishnu lies here on the bare ground ("sthala sayana"), not on the serpent, four-armed,
// facing east, in a rectangular sanctum under a two-tiered sala (wagon-vaulted) vimana. The Vijayanagara king Parankusa
// built the temple in the town in the 14th century after the sea took the shore shrine (HR&CE); an inscription on its
// north wall dates to the 1570s. It faces east, slightly south of due east as its walls run, towards the bus stand and
// East Raja Street, behind a five-tier rajagopuram with seven kalasams (rebuilt from the ground after 1997 and consecrated
// in 1998; last kumbhabhishekam 1 February 2024); beyond it to the east stands an unfinished outer gopuram that rose
// only to its granite base. Inside: the flagstaff, the bali peetam, a lamp pillar and the Garuda mandapam on the axis,
// then the temple's roofed ranges (two prakarams) round the sanctum, Nilamangai Thayar's own shrine beside it, and the
// shrines of Andal, Rama, Narasimha and the Alvars in the mandapas. A granite compound wall encloses it; West Raja
// Street runs along the west wall, with the Krishna Mandapam and Arjuna's Penance just across it.
//
// MAPPED (read from the record at build time): the walled compound w98366356 (the site, suppression "inside"; the
// wall itself); the temple r8171518 (its outer outline, 50 x 36 m, at the Google 2.5D height 3.9 m: the flat-roofed
// ranges) and its mapped inner court (the relation's inner ring, left open to the sky, the sanctum standing free in it);
// the temple axis, at right angles to the temple's mapped east face and through the court's middle, and where that axis
// meets the compound's east wall (the rajagopuram); the building w575464762 in the
// outer court and the satellite footprints o11b8958d and obd664741 at the east wall (the tiles drop them; drawn at
// their 2.5D heights, the square one as a tall four-pillared mandapam).
// ILLUSTRATED: the rajagopuram's size and height (no published figure: 14.5 x 9.5 m and 21 m for a five-tier tower of
// this kind), its painted finish; the positions of the flagstaff, bali peetam, lamp pillar and Garuda mandapam on the
// axis; the sanctum's place in the court, the sala vimana's size (8 x 5.5 m, 12.5 m) and its ardha-mandapa, the
// Thayar and Bhoothathazhwar shrines' places and sizes; the wall's height (4.5 m) and its plain granite finish; the
// court paving; the night lighting. The unfinished outer gopuram stands outside the mapped compound and is not built.
// Sources: HR&CE temple 1718 pages (towers: five-tier rajagopuram with seven kalasams; history: Parankusa, 14th
// century, the seaside temple lost to the sea; consecrations 13 May 1998 and 1 February 2024; the Bhoothathazhwar
// shrine); Wikipedia "Thirukadalmallai" (Divya Desam, the deity on the ground facing east, the Gaganakriti vimana,
// Nilamangai Thayar's east-facing shrine, two prakarams, the flagstaff, bali peetam, lamp pillar and Garuda mandapam in
// line with the sanctum, Pundarika Pushkarini outside); indiancolumbusheritage.com (2025: the unfinished outer gopuram
// east of the five-tier tower, the two-tiered rectangular sala vimana, the 1570s inscription, the shrines inside);
// Tamil Wikipedia and Oneindia (the gopuram demolished in 1997 and rebuilt from the ground); thentamil.com (January
// 2024 renovation of the prakarams); AstroVed (granite compound wall); Dinamalar (August 2026: no tall tower on the
// unfinished base, so close to Arjuna's Penance).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, compass, covered, dhvajastambha, dirOf, gopuram, hall, mandapam, offsetRing,
  orientedRect, place, prakaram, slab, vimana,
} from './_dravidian';
import { rayToRing } from './_stadium';
import { planFrame } from './_templeplan';

const ID = { temple: 'r8171518', court: 'w575464762', mandapa: 'o11b8958d-bd88-42', range: 'obd664741-6317-49' };
/** the rajagopuram: five tiers and seven kalasams (HR&CE); its size and height are illustrated */
const GOP = { w: 14.5, d: 9.5, h: 21, tiers: 5, kal: 7, base: 6.2 };
const WALL = { h: 4.5, thick: 0.9 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1998);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-56, -34], [56, -34], [56, 34], [-56, 34]];
  site = ccw(site);
  const C = compass(kit, lm, site);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const along = (p: V2) => p[0] * E[0] + p[1] * E[1], lat = (p: V2) => p[0] * Nn[0] + p[1] * Nn[1];
  const at = (s: number, l: number): V2 => [E[0] * s + Nn[0] * l, E[1] * s + Nn[1] * l];
  const F = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const done = new Set<string>();
  const notes: string[] = [];

  // the paved courts, a little proud of the street
  slab(T, offsetRing(site, -0.5), -0.4, 0.15, 'stone');

  // ------------------------------------------------------------------ the temple and its axis
  const fT = F(ID.temple);
  let axisL = lat(centroid(site)), templeE = along(centroid(site)) - 10, templeW = templeE - 50;
  let ty0 = 0, roofTop = 4.2;
  /** the open inner court (the mapped hole in the temple, r8171518's inner ring), as plan extents */
  let court: { e0: number; e1: number; l0: number; l1: number } | null = null;
  if (fT?.ring) {
    done.add(fT.id);
    const es = fT.ring.map(along), ls = fT.ring.map(lat);
    templeE = Math.max(...es); templeW = Math.min(...es);
    const hole = fT.holes?.find((h) => h.length >= 3);
    if (hole) {
      court = { e0: Math.min(...hole.map(along)), e1: Math.max(...hole.map(along)), l0: Math.min(...hole.map(lat)), l1: Math.max(...hole.map(lat)) };
      // the sanctum stands in the court, so the axis runs through the court's middle
      axisL = (court.l0 + court.l1) / 2;
    } else {
      // the middle of the temple's east face
      const eastPts = fT.ring.filter((p) => along(p) > templeE - 8);
      axisL = eastPts.length ? (Math.min(...eastPts.map(lat)) + Math.max(...eastPts.map(lat))) / 2 : (Math.min(...ls) + Math.max(...ls)) / 2;
    }
    ty0 = gy(fT);
    // the roofed ranges round the court (the court itself left open to the sky), pillared verandahs facing the court
    // and the outer court to the east
    const PF = planFrame([0, 0], C.east, C.north);
    const parts = court ? PF.carve(fT.ring, [[court.e0, court.l0, court.e1, court.l1]], 6) : [fT.ring];
    const cc = court;
    const intoCourt = (a: V2, b: V2, n: V2) => {
      if (!cc) return false;
      const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], me = along(m), ml = lat(m);
      if (me < cc.e0 - 1 || me > cc.e1 + 1 || ml < cc.l0 - 1 || ml > cc.l1 + 1) return false;
      const ce = (cc.e0 + cc.e1) / 2 - me, cl = (cc.l0 + cc.l1) / 2 - ml;
      return n[0] * (E[0] * ce + Nn[0] * cl) + n[1] * (E[1] * ce + Nn[1] * cl) > 0;
    };
    for (const part of parts) {
      roofTop = hall(T, part, { height: ty0 + Math.max(4.2, fT.bh ?? 3.9), y0: ty0, wall: 'granite', roof: 'concrete', parapet: 'kavi', parapetH: 0.6, trim: 'stone',
        verandah: (a, b, n) => intoCourt(a, b, n) || n[0] * E[0] + n[1] * E[1] > 0.8 });
    }
    notes.push(court ? 'the temple ranges round their open inner court' : 'the temple ranges');
  }
  // the axis meets the east wall: the rajagopuram stands in the wall there
  const o = at(templeE + 1, axisL);
  const tE = rayToRing(site, o[0], o[1], E[0], E[1]);
  const sEast = Number.isFinite(tE) ? templeE + 1 + tE : along(centroid(site)) + 50;
  const gc = at(sEast - GOP.d / 2 + 1.2, axisL);
  gopuram(T, { x: gc[0], z: gc[1], face: C.east, y0: 0, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: GOP.tiers, kalasams: GOP.kal,
    finish: 'painted', detail: 2, baseHeight: GOP.base, namam: true, stone: 'granite', doorWidth: 3.0, doorHeight: 4.6 });
  notes.push('the five-tier rajagopuram');

  // ------------------------------------------------------------------ on the axis in the outer court
  const sIn = sEast - GOP.d - 1;
  const pf = at(sIn - 2.5, axisL), pb = at(sIn - 4.8, axisL), pl = at(sIn - 7.5, axisL);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.east, height: 12, pedestal: 1.1, gilded: true });
  balipitha(T, { x: pb[0], z: pb[1], face: C.east, size: 1.4 });
  // the stone lamp pillar
  {
    const M = place(pl[0], pl[1], C.east, 0);
    T.box('granite', M, -0.55, -0.5, -0.55, 0.55, 0.6, 0.55);
    T.box('granite', M, -0.22, 0.6, -0.22, 0.22, 6.2, 0.22);
    T.box('lamp', M, -0.5, 6.2, -0.5, 0.5, 6.45, 0.5);
    T.box('granite', M, -0.3, 6.45, -0.3, 0.3, 6.9, 0.3);
  }
  // the Garuda mandapam facing the sanctum (west), just before the temple's east face
  const gm = at(templeE + 5.5, axisL);
  const gmTop = mandapam(T, { x: gm[0], z: gm[1], face: C.west, width: 4.2, depth: 4.2, height: 4.8, open: true, cols: 2, rows: 2, plinth: 0.8, parapet: 'kavi', steps: false });
  {
    const M = place(gm[0], gm[1], C.west, 0.8);
    T.box('granite', M, -0.5, 0, -0.4, 0.5, 0.5, 0.4);
    T.box('paintBlue', M, -0.35, 0.5, -0.3, 0.35, 1.5, 0.3);
    T.box('gold', M, -0.25, 1.5, -0.25, 0.25, 1.85, 0.25);
    void gmTop;
  }
  // a small vimana over the Garuda mandapam's roof
  vimana(T, { x: gm[0], z: gm[1], face: C.west, y0: 0, width: 3.0, height: 8.2, base: 5.4, tiers: 1, sikhara: 'square', finish: 'painted', detail: 0, namam: true });
  notes.push('the flagstaff, bali peetam, lamp pillar and Garuda mandapam');

  // ------------------------------------------------------------------ the sanctum and the shrines inside the ranges
  const roofY = roofTop - 0.6;
  if (court) {
    // the sanctum stands free in the open court: walls from the ground and its two-tiered sala vimana over them, an
    // ardha-mandapa joining its front to the east range
    const ce = (court.e0 + court.e1) / 2, cw = court.e1 - court.e0, cl = court.l1 - court.l0;
    const sd = Math.min(5.5, cw * 0.36), sw = Math.min(8, cl - 2.4);
    const se = ce - cw * 0.08;
    const sc = at(se, axisL);
    vimana(T, { x: sc[0], z: sc[1], face: C.east, y0: ty0, width: sw, depth: sd, height: 12.5, walls: true, wallTop: 4.4, tiers: 2, sikhara: 'shala',
      kalasams: 3, finish: 'painted', namam: true, detail: 1 });
    const mEast = court.e1, mWest = se + sd / 2;
    if (mEast - mWest > 1.2) {
      const mc = at((mEast + mWest) / 2, axisL);
      mandapam(T, { x: mc[0], z: mc[1], face: C.east, y0: ty0, width: Math.min(4.6, sw * 0.6), depth: mEast - mWest, height: 4.0, open: false, cols: 2, rows: 2,
        plinth: 0.8, wall: 'lime', parapet: 'kavi', steps: false });
    }
  } else {
    const sc = at(templeW + 14, axisL);
    vimana(T, { x: sc[0], z: sc[1], face: C.east, y0: ty0, width: 8, depth: 5.5, height: roofY - ty0 + 8.3, base: roofY - ty0, tiers: 2, sikhara: 'shala',
      kalasams: 3, finish: 'painted', namam: true, detail: 1 });
  }
  const th = at(templeW + 14, (court ? court.l0 : axisL) - 6.5);
  vimana(T, { x: th[0], z: th[1], face: C.east, y0: ty0, width: 4.6, height: roofY - ty0 + 5.6, base: roofY - ty0, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0 });
  const bh = at(templeE - 10, axisL + 12);
  vimana(T, { x: bh[0], z: bh[1], face: C.east, y0: ty0, width: 3.6, height: roofY - ty0 + 4.4, base: roofY - ty0, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0 });
  notes.push('the sanctum vimana and the Thayar and Bhoothathazhwar shrines');

  // ------------------------------------------------------------------ the other buildings the tiles leave to the model
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const y0 = gy(f);
    if (f.id === ID.mandapa) {
      // a tall four-pillared mandapam (the swing festival's kind) on the square footprint at the east wall
      const R = orientedRect(f.ring);
      mandapam(T, { x: R.cx, z: R.cz, face: C.east, y0, width: Math.min(R.len, R.wid), depth: Math.min(R.len, R.wid), height: Math.max(4.5, f.bh ?? 5.2),
        open: true, cols: 2, rows: 2, plinth: 0.9, parapet: 'kavi', steps: false });
      continue;
    }
    hall(T, f.ring, { height: y0 + Math.max(3.6, f.bh ?? 4.1), y0, wall: f.id === ID.court ? 'lime' : 'cream', roof: 'concrete', parapet: 'kavi', parapetH: 0.55 });
  }
  notes.push('the court buildings');

  // ------------------------------------------------------------------ the granite compound wall, open at the gopuram
  prakaram(T, site, {
    height: WALL.h, thick: WALL.thick, kavi: false, wall: 'granite', coping: 'stone', lamps: 14,
    skip: (p) => Math.abs(lat(p) - axisL) < GOP.w / 2 + 0.3 && Math.abs(along(p) - (sEast - GOP.d / 2 + 1.2)) < GOP.d / 2 + 1.5,
  });

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')} and the compound wall. The compound (w98366356), the temple ranges (r8171518, at their 2.5D height) `
      + 'and the court buildings are mapped, and the axis runs from the temple\'s mapped east face to the east wall; the five tiers '
      + 'and seven kalasams are HR&CE\'s, while the gopuram\'s size and height, the sanctum and shrine towers, the axis items\' '
      + 'spacing and the colours are illustrated.',
  };
}
