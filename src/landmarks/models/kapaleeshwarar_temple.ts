// Kapaleeshwarar Temple, Mylapore (Shiva as Kapaleeshwarar, Parvati as Karpagambal).
//
// MAPPED (OpenStreetMap, read from the record at build time):
//   the complex outline w1548155931 (site ring); every OSM building and satellite footprint the tiles drop for
//   it (centroid inside the ring grown by 4 m), each standing on its own footprint at its Google 2.5D height
//   (bh): the main shrine block w208567700, the front mandapam w208567695, the Karpagambal shrine w208567696,
//   Sri Singaravelar Sannidhi w211277564, the east shrines w208567693, the corridor ranges w211277563,
//   w211277566, w211277562, w211277565, w208567685, the west range w211277567, the shops on North Mada Street
//   w211277743 and the satellite footprints. The east rajagopuram stands on its OSM base w208567697
//   (17.8 x 11.4 m). The temple tank w24270420 (Kapaleeshwara Koil Kulam, west of the temple) and its central
//   mandapam w208567688 are placed from their features.
// ILLUSTRATED:
//   the 37 m height of the rajagopuram (published 120 ft), its stucco figures and colours; the west gopuram's
//   size (it is mapped only as part of the west range; placed on the line of the west footway); the vimanas
//   (positions read from satellite imagery, heights estimated); the flagstaff, balipitha and Nandi spacing; the
//   compound wall and its stripes; the tank's 11 m stepped bank, walkway and parapet; roof finishes (terracotta where the
//   imagery shows them red: flat red-oxide terraces with low parapets, as on Tamil temple corridors).
// FACTS USED (sources):
//   rajagopuram on the east, 7 tiers, 9 kalasams, about 37 m / 120 ft, built about 1906 with stucco figures, bare
//   granite base and painted tiers: en.wikipedia.org/wiki/Kapaleeshwarar_Temple, tamilnadutourism.tn.gov.in,
//   temple.dinamalar.com (id 628), flickr.com/photos/kapaliadiyar, Wikimedia Commons photos of the gopuram.
//   west gopuram faces the tank, much smaller, 3 tiers with 7 kalasams: ishwarsharan.com (2013),
//   visittemples.com, Flickr "West Entrance Gopuram facing temple tank" (kapaliadiyar).
//   main sanctum faces west; Karpagambal faces south, north of it; the main flagstaff (gold plated) stands just
//   inside the west gopuram with the balipitham and Nandi; Singaravelar's shrine in the south corridor faces
//   west with its own flagstaff, its vimana a wagon roof with a row of kalasams, taller than the main one:
//   dinamalar, maalaimalar.com (2016), alayatra.com, sriramv.com (2009), Commons "Gopurams 3D view2East" photo.
//   main vimana round-domed with Nandis at the corners (Commons photos). Tank about 190 x 143 m with steps on all
//   sides (laid 1910 to 1925), a red-and-white striped parapet, and a 16-pillared granite mandapam with a small
//   painted tower at its centre: Wikipedia, tamilvu.org, sriramv.com (2015), Flickr photoram "Temple Tank with
//   Mandapam".
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, centroid, clipHalf, compass, covered, dhvajastambha, dirOf, gopuram, hall,
  insideRing, nandi, neerazhi, offsetRing, orientedRect, prakaram, slab, tank, vimana,
} from './_dravidian';

const ID = {
  eastGopuram: 'w208567697', westRange: 'w211277567', main: 'w208567700', front: 'w208567695', ambal: 'w208567696',
  murugan: 'w211277564', eastShrines: 'w208567693', shops: 'w211277743', water: 'w24270420', tankMandapam: 'w208567688',
};
/** ranges whose flat terraces read red (red oxide or clay tiles) in the satellite view */
const TILED = new Set(['w211277566', 'w211277562', 'w211277563', 'w208567696']);

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1906);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-45, -44], [45, -44], [45, 44], [-45, 44]];
  const C = compass(kit, lm, site);
  const E = dirOf(C.east), Nn = dirOf(C.north);
  const along = (p: V2) => p[0] * E[0] + p[1] * E[1], lat = (p: V2) => p[0] * Nn[0] + p[1] * Nn[1];
  const at = (s: number, l: number): V2 => [E[0] * s + Nn[0] * l, E[1] * s + Nn[1] * l];
  const F = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const mid = centroid(site);
  const done = new Set<string>();
  /** edges facing into the courtyard (pillared verandahs) */
  const inward = (a: V2, b: V2, n: V2) => {
    const m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const dx = mid[0] - m[0], dz = mid[1] - m[1], l = Math.hypot(dx, dz) || 1;
    return (n[0] * dx + n[1] * dz) / l > 0.55;
  };
  const faceNear = (v: V2, a: number) => {
    const f1 = angleOf(v), f2 = angleOf([-v[0], -v[1]]);
    return Math.cos(f1 - a) > Math.cos(f2 - a) ? f1 : f2;
  };

  // courtyard paving, raised a little above the street
  slab(T, offsetRing(site, -0.45), -0.4, 0.2, 'stone');

  // ---- east rajagopuram on its mapped base
  const fE = F(ID.eastGopuram);
  let eg = { c: at(Math.max(...site.map(along)) - 6.5, lat(mid)), w: 17.8, d: 11.4, face: C.east };
  if (fE?.ring) {
    const R = orientedRect(fE.ring);
    eg = { c: [R.cx, R.cz], w: R.len, d: R.wid, face: faceNear(R.v, C.east) };
    done.add(fE.id);
  }
  gopuram(T, { x: eg.c[0], z: eg.c[1], face: eg.face, y0: gy(fE), width: eg.w, depth: eg.d, height: 37, tiers: 7, kalasams: 9, finish: 'painted', detail: 3 });

  // ---- the temple axis (sanctum faces west towards the tank): halfway between the main block and the west range
  const fM = F(ID.main), fW = F(ID.westRange);
  const latAxis = fM?.ring && fW?.ring ? (lat(centroid(fM.ring)) + lat(centroid(fW.ring))) / 2 : lat(eg.c);

  // ---- west gopuram (3 tiers) in the west range, on the axis; the rest of the range either side
  const WG = { w: 12.5, h: 15.5 };
  let wg = { c: at(Math.min(...site.map(along)) + 4.4, latAxis), d: 8.6 };
  if (fW?.ring) {
    const R = orientedRect(fW.ring);
    wg = { c: at(along([R.cx, R.cz]), latAxis), d: R.wid + 0.7 };
    done.add(fW.id);
    const l0 = latAxis - WG.w / 2 - 0.2, l1 = latAxis + WG.w / 2 + 0.2;
    for (const part of [clipHalf(fW.ring, Nn[0], Nn[1], l0), clipHalf(fW.ring, -Nn[0], -Nn[1], -l1)]) {
      if (part.length) hall(T, part, { height: fW.bh ?? 5.5, y0: gy(fW), parapet: 'kavi', verandah: inward });
    }
  }
  gopuram(T, { x: wg.c[0], z: wg.c[1], face: C.west, y0: gy(fW), width: WG.w, depth: wg.d, height: WG.h, tiers: 3, kalasams: 7, finish: 'painted', detail: 2, baseHeight: 6.4 });

  // ---- main shrine: the block w208567700 with the round-domed vimana over the west-facing sanctum
  if (fM?.ring) {
    done.add(fM.id);
    const y0 = gy(fM);
    const roof = hall(T, fM.ring, { height: fM.bh ?? 6.5, y0, roof: 'darkConcrete', parapet: 'painted' });
    const c = centroid(fM.ring), p = at(along(c) + 2.2, lat(c));
    vimana(T, { x: p[0], z: p[1], face: C.west, y0, width: 7.6, height: 15.5, base: roof - y0, tiers: 2, sikhara: 'round', corners: 'nandi', finish: 'painted' });
  }
  // ---- front mandapam between the flagstaff and the sanctum
  const fF = F(ID.front);
  if (fF?.ring) {
    done.add(fF.id);
    hall(T, fF.ring, { height: fF.bh ?? 6.5, y0: gy(fF), roof: 'darkConcrete', parapet: 'painted', verandah: (_a, _b, n) => n[0] * E[0] + n[1] * E[1] < -0.7 });
  }
  // ---- Karpagambal shrine (faces south): vimana at the north end of its block
  const fA = F(ID.ambal);
  if (fA?.ring) {
    done.add(fA.id);
    const y0 = gy(fA);
    const roof = hall(T, fA.ring, { height: fA.bh ?? 6, y0, roof: 'terracotta', parapet: 'kavi', parapetH: 0.6 });
    const c = centroid(fA.ring), ext = Math.max(...fA.ring.map(lat)) - lat(c);
    const p = at(along(c), lat(c) + ext - 4.4);
    vimana(T, { x: p[0], z: p[1], face: C.south, y0, width: 6.8, height: 14, base: roof - y0, tiers: 2, sikhara: 'round', corners: 'lion', finish: 'painted' });
  }
  // ---- Sri Singaravelar Sannidhi (faces west): wagon-roofed vimana at its east end, flagstaff in front
  const fS = F(ID.murugan);
  if (fS?.ring) {
    done.add(fS.id);
    const y0 = gy(fS);
    const roof = hall(T, fS.ring, { height: Math.max(fS.bh ?? 4.2, 4.6), y0, parapet: 'painted' });
    const c = centroid(fS.ring), R = orientedRect(fS.ring), ext = Math.max(...fS.ring.map(along)) - along(c);
    const p = at(along(c) + ext - 3.3, lat(c));
    vimana(T, { x: p[0], z: p[1], face: C.west, y0, width: Math.min(7.4, R.wid + 0.4), depth: 5.4, height: 16.5, base: roof - y0, tiers: 2, sikhara: 'shala', kalasams: 9, finish: 'painted' });
    const q = at(along(c) - ext - 3.1, lat(c));
    dhvajastambha(T, { x: q[0], z: q[1], face: C.east, y0, height: 8.5, pedestal: 0.9 });
  }
  // ---- east shrines (Sundareswarar, Jagadeeswarar and others, facing east): three small vimanas
  const fX = F(ID.eastShrines);
  if (fX?.ring) {
    done.add(fX.id);
    const y0 = gy(fX);
    const roof = hall(T, fX.ring, { height: Math.max(fX.bh ?? 4.2, 4.6), y0, parapet: 'painted', verandah: (_a, _b, n) => n[0] * E[0] + n[1] * E[1] > 0.7 });
    const R = orientedRect(fX.ring);
    [-0.34, 0.02, 0.32].forEach((k, i) => {
      const p: V2 = [R.cx + R.u[0] * R.len * k, R.cz + R.u[1] * R.len * k];
      vimana(T, { x: p[0], z: p[1], face: C.east, y0, width: 4.4, height: i === 1 ? 11 : 9.5, base: roof - y0, tiers: 1, sikhara: i === 1 ? 'octagonal' : 'round', finish: 'painted', detail: 0 });
    });
  }

  // ---- flagstaff, balipitha and Nandi just inside the west gopuram, facing the sanctum
  const sIn = along(wg.c) + wg.d / 2;
  const pf = at(sIn + 1.6, latAxis), pb = at(sIn + 3.4, latAxis), pn = at(sIn + 5.15, latAxis);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.east, height: 12.5, pedestal: 1.0 });
  balipitha(T, { x: pb[0], z: pb[1], face: C.east, size: 1.2 });
  nandi(T, { x: pn[0], z: pn[1], face: C.east, scale: 0.85 });

  // ---- every other range, shrine and shop the tiles drop for this site
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const y0 = gy(f), ring = f.ring;
    const inSite = insideRing(centroid(ring), site);
    if (f.id === ID.shops || !inSite) {
      // shop rows and kiosks outside the compound wall
      const away = (a: V2, b: V2, n: V2) => !inward(a, b, n);
      hall(T, ring, { height: f.bh ?? 5, y0, wall: 'cream', roof: 'concrete', parapet: 'plain', parapetH: 0.5, shops: away });
      continue;
    }
    const small = Math.abs(ringArea(ring)) < 70;
    const red = TILED.has(f.id);
    const roof = hall(T, ring, { height: Math.max(f.bh ?? 5, 3.8), y0, roof: red ? 'terracotta' : 'concrete', parapet: small ? 'painted' : 'kavi', parapetH: red ? 0.6 : undefined, verandah: small ? undefined : inward });
    if (small && f.k === 'footprint') {
      const c = centroid(ring), R = orientedRect(ring);
      vimana(T, { x: c[0], z: c[1], face: C.east, y0, width: Math.min(3.6, R.wid * 0.8), height: roof - y0 + 3.4, base: roof - y0, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0 });
    }
  }

  // ---- compound wall with kavi stripes, open at both gopurams
  const gates = [{ c: eg.c, hw: eg.w / 2 + 0.6, hd: eg.d / 2 + 1.5 }, { c: wg.c, hw: WG.w / 2 + 0.4, hd: wg.d / 2 + 1.5 }];
  prakaram(T, site, {
    height: 5.0, skip: (p) => gates.some((g) => Math.abs(lat(p) - lat(g.c)) < g.hw && Math.abs(along(p) - along(g.c)) < g.hd),
  });

  // ---- the temple tank: ghats on the mapped water ring and the 16-pillared central mandapam
  const fT = F(ID.water), fN = F(ID.tankMandapam);
  if (fT?.ring) tank(T, { ring: fT.ring, y0: gy(fT), width: 11, rise: 1.7, walk: 2.4, flights: 4, lamps: 26 });
  const nm = fN?.ring ? orientedRect(fN.ring) : fT?.ring ? { ...orientedRect(fT.ring), len: 12, wid: 12 } : null;
  if (nm) {
    const cc: V2 = fN?.ring ? [nm.cx, nm.cz] : centroid(fT!.ring!);
    neerazhi(T, { x: cc[0], z: cc[1], face: angleOf(nm.v), y0: gy(fN ?? fT), size: Math.max(nm.len, nm.wid), pillars: 4, finish: 'whitewash', tower: 6, towerWidth: 2.8 });
  }

  T.build(group);
  return {
    group,
    notes: 'Compound, its 13 OSM buildings and satellite footprints (at their 2.5D heights), the rajagopuram base, the tank and '
      + 'its central mandapam are mapped (OSM w1548155931, w208567697, w24270420, w208567688). The 37 m seven-tier east gopuram '
      + 'with 9 kalasams and the three-tier west gopuram follow published accounts and photos; vimana positions come from '
      + 'satellite imagery, and their heights, the figures, colours, compound wall and tank ghats are illustrated.',
  };
}

function ringArea(r: V2[]) {
  let a = 0;
  for (let i = 0; i < r.length; i++) a += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  return a / 2;
}
