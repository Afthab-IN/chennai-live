// Kumarakottam (Subramanya Swamy) Temple, Kancheepuram: Murugan as Brahma Sastha, between the Ekambareswarar and
// Kamakshi temples; Kachiappa Sivachariyar composed and first recited the Kanda Puranam here. The rajagopuram stands on
// the west side, on the Chengalpattu - Kancheepuram road, and a mandapam leads in from it to the inner temple, whose
// long axis (and the deity's gaze) runs to the north-west. The Saravana Poigai tank lies outside, to the south-east.
//
// MAPPED (read from the record at build time):
//   the inner temple w358469833 (the anchor and the temple axis, at Google's 4.5 m); the rajagopuram's base, the
//   satellite footprint o021d3cca (11.3 x 9.0 m on the road, which matches HR&CE's 40 x 30 ft base); the shrine points
//   Subramaniya swamy Kovil n7115769885 (the sanctum and its vimana), Thevasenapatheeswarar n12741115790 and
//   Urugumulla Perumal n12741183214 (their towers); the pond w102225099 (Saravana Poigai, by its size against HR&CE's
//   11,325 sq ft); every other building and footprint the tiles drop (w358469834, w358469835, o7ebb424a, o359f756c,
//   oc30e15b7, o10825ca5) at their 2.5D heights.
// ILLUSTRATED:
//   the two red-oxide roofed mandapams behind the rajagopuram (read from Bing imagery; not in OSM or the footprints),
//   the Rishi gopuram at the inner temple's north-west entrance, the flagstaff, balipitha and peacock on the axis, the
//   tower sizes other than the rajagopuram's, the peacocks on the parapet, colours and lamps.
// FACTS USED (sources):
//   rajagopuram 80 ft (24.4 m) high, 40 x 30 ft, 7 kalasams, described as 5 tiers (its tier field says 7; 5 used, as
//   photos show), a Rishi gopuram and a rear gopuram in brick and cement; Saravana Poigai 11,325 sq ft outside the
//   compound, no central mandapam, renovated 25 Feb 2020; last kumbhabhishekam 27 Jan 2008 (HR&CE temple 1701:
//   towers.php, structure.php, tanks.php, consecrated.php, tid=1701). The rajagopuram on the west side
//   (veludharan.blogspot.com, January 2025, "WEST SIDE RAJAGOPURAM"); Murugan faces west (temple.dinamalar.com id 240;
//   ta.wikipedia.org). Renovation: balalayam 26 Feb 2024, 16 works for Rs 66.48 lakh including the rajagopuram, the
//   Rishi gopuram and the Kanda Purana mandapam, 80% done on 13 Oct 2026 (temple.dinamalar.com news 165546),
//   kumbhabhishekam fixed for 22 Nov 2026 (dinamalar.com 1 Nov 2026; maalaimalar.com). Look: the rajagopuram in
//   faded multicolour (Wikimedia Commons "Kanchi subramaniar temple1", 25 Dec 2019), repainted in the renovation, so it
//   is drawn freshly painted; the inner towers, a wagon-roofed tower and a round domed vimana, pale cream-yellow with
//   peacocks on the parapet (Commons "Kumarakottam Temple towers", 29 Aug 2009). A January 2026 photo shows a gopuram
//   in green shade net and bamboo scaffolding, but no dated source shows scaffolding in November 2026, so none is drawn.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, compass, dhvajastambha, dirOf, gopuram, hall, orientedRect, place, tank, vimana,
} from './_dravidian';
import { tileDrops } from './_citytemples';
import { type Rect, planFrame } from './_templeplan';
import { gild, peacock, ringArea, templeAxes } from './_templesite';

const ID = {
  inner: 'w358469833', raja: 'o021d3cca-0fca-4a', sanctum: 'n7115769885', siva: 'n12741115790', perumal: 'n12741183214',
  tank: 'w102225099', tall: 'o7ebb424a-6d71-44', lshape: 'w358469835',
};
/** HR&CE: 80 ft high, 40 x 30 ft */
const RAJA = { w: 12.2, d: 9.1, h: 24.4, base: 7.2 };
const RISHI = { w: 9.4, d: 6.6, h: 13.8, base: 4.8 };
/** the red-oxide roofed mandapams behind the rajagopuram, as rectangles [inwards from the gopuram's centre, to the left
 *  of its axis looking in (true north), metres] (Bing imagery) */
const HALLS: Rect[] = [[4.6, -2.2, 16.9, 9.5], [9.4, -14.8, 16.9, -1.4]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2026);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-47, -38], [47, -38], [47, 38], [-47, 38]];
  site = ccw(site);
  const C = compass(kit, lm);
  const fI = feat(ID.inner);
  const o: V2 = fI?.ring ? centroid(fI.ring) : centroid(site);
  const notes: string[] = [];

  // ---- temple axes along the inner temple's length; its west end is the one nearer the true west
  let out = dirOf(C.trueEast + Math.PI);
  if (fI?.ring) {
    const R = orientedRect(fI.ring), w = dirOf(C.trueEast + Math.PI);
    out = R.u[0] * w[0] + R.u[1] * w[1] >= 0 ? R.u : [-R.u[0], -R.u[1]];
  }
  const A = templeAxes(out, 'west');
  const F = planFrame(o, A.east, A.north);
  const done = new Set<string>();

  // ---- the rajagopuram on its footprint by the road, facing out (true west), freshly painted for the 2026 consecration
  const fR = feat(ID.raja);
  let gc: V2, gOut: V2;
  if (fR?.ring) {
    done.add(fR.id);
    const R = orientedRect(fR.ring);
    gc = [R.cx, R.cz];
    gOut = R.v[0] * (R.cx - o[0]) + R.v[1] * (R.cz - o[1]) >= 0 ? R.v : [-R.v[0], -R.v[1]];
  } else {
    gc = F.at(-38, 29);
    gOut = dirOf(C.trueEast + Math.PI);
  }
  const gy0 = gy(fR);
  gopuram(T, {
    x: gc[0], z: gc[1], face: angleOf(gOut), y0: gy0, width: RAJA.w, depth: RAJA.d, height: RAJA.h, tiers: 5, kalasams: 7, finish: 'painted',
    baseHeight: RAJA.base, detail: 3, doorWidth: 2.8, doorHeight: 4.4, topWidth: 0.44, topDepth: 0.38,
  });
  notes.push('the five-tier rajagopuram on the road');

  // ---- the mandapams behind it (red-oxide terraces in the imagery), in the gopuram's own axes
  const inward: V2 = [-gOut[0], -gOut[1]];
  const G = planFrame(gc, angleOf(inward), angleOf([inward[1], -inward[0]]));
  for (const r of HALLS) {
    hall(T, G.rect(r), { height: gy0 + 5.2, y0: gy0, wall: 'lime', roof: 'terracotta', parapet: 'kavi', parapetH: 0.55, trim: 'stone',
      verandah: (_a, _b, n) => Math.abs(n[0] * inward[0] + n[1] * inward[1]) < 0.5, pillar: 'granite' });
  }
  notes.push('the mandapams behind it');

  // ---- the inner temple: white walls with kavi stripes, a kavi parapet with peacocks at its corners
  let roof = 4.0, yI = 0;
  if (fI?.ring) {
    done.add(fI.id);
    yI = gy(fI);
    roof = hall(T, fI.ring, {
      height: yI + Math.max(4.5, fI.bh ?? 4.5), y0: yI, wall: 'lime', roof: 'concrete', parapet: 'kavi', parapetH: 0.6, trim: 'stone',
      stripes: (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 6,
    }) - yI;
    const ring = ccw(fI.ring);
    for (const p of ring) T.inst('figure', place(p[0], p[1], 0, yI), 0, roof + 0.6, 0, angleOf([o[0] - p[0], o[1] - p[1]]), 0.55, 0.9, 0.5, 'paintBlue');
  }
  // the sanctum's round vimana (cream, gold kalasam) at the mapped shrine point, facing the temple's west
  const fSa = feat(ID.sanctum);
  const sc = fSa?.pt ?? F.at(-3.7, 4.0);
  vimana(T, { x: sc[0], z: sc[1], face: A.west, y0: yI, width: 6.0, height: roof + 8.6, base: roof - 0.1, tiers: 2, sikhara: 'round', finish: 'stucco', detail: 1, corners: 'lion' });
  // Thevasenapatheeswarar (Shiva, Nandis at the corners) and Urugumulla Perumal (namam) at their mapped points
  const fSv = feat(ID.siva), fP = feat(ID.perumal);
  if (fSv?.pt) vimana(T, { x: fSv.pt[0], z: fSv.pt[1], face: A.west, y0: yI, width: 4.0, height: roof + 5.4, base: roof - 0.1, tiers: 1, sikhara: 'round', finish: 'stucco', detail: 0, corners: 'nandi' });
  if (fP?.pt) vimana(T, { x: fP.pt[0], z: fP.pt[1], face: A.west, y0: yI, width: 3.6, height: roof + 4.8, base: roof - 0.1, tiers: 1, sikhara: 'square', finish: 'stucco', detail: 0, namam: true });
  notes.push('the inner temple with the sanctum vimana and the towers of Thevasenapatheeswarar and Urugumulla Perumal');

  // ---- the Rishi gopuram at the inner temple's north-west entrance, the flagstaff, balipitha and peacock before it
  {
    const ring = fI?.ring ? ccw(fI.ring) : site;
    const eW = Math.min(...ring.map(F.e));
    const nA = fSa?.pt ? F.n(fSa.pt) : 0;
    const rc = F.at(eW + RISHI.d / 2 - 0.6, nA);
    gopuram(T, {
      x: rc[0], z: rc[1], face: A.west, y0: yI, width: RISHI.w, depth: RISHI.d, height: RISHI.h, tiers: 3, kalasams: 5, finish: 'stucco',
      baseHeight: RISHI.base, detail: 2, doorWidth: 2.2, doorHeight: 3.2,
    });
    const pf = F.at(eW - 4.2, nA), pb = F.at(eW - 6.4, nA), pm = F.at(eW - 8.2, nA);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: A.east, y0: yI, height: 10.5, pedestal: 0.9 });
    balipitha(T, { x: pb[0], z: pb[1], face: A.east, y0: yI, size: 1.1, gilded: true });
    peacock(T, place(pm[0], pm[1], A.east, yI));
    notes.push('the Rishi gopuram, flagstaff and peacock on the axis');
  }

  // ---- every other building and footprint the tiles drop
  for (const f of tileDrops(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const y0 = gy(f), h = Math.max(3.6, f.bh ?? 5), small = Math.abs(ringArea(f.ring)) < 50;
    if (h > 9) {
      // the tall building on the north edge (three storeys): plain walls with window bands
      storeys(T, f.ring, y0, h);
      continue;
    }
    hall(T, f.ring, { height: y0 + h, y0, wall: 'lime', roof: f.id === ID.lshape ? 'glassBlue' : small ? 'stone' : 'concrete', parapet: small ? 'plain' : 'kavi', parapetH: 0.5, trim: 'stone' });
  }
  notes.push('the buildings on every dropped footprint');

  // ---- the Saravana Poigai south-east of the temple: granite steps, no central mandapam
  const fT = feat(ID.tank);
  if (fT?.ring) {
    tank(T, { ring: fT.ring, y0: gy(fT), width: 5.4, rise: 1.5, walk: 1.8, parapet: 0.9, kavi: true, stone: 'granite', flights: 2, flightMat: 'lime', lamps: 16 });
    notes.push('the Saravana Poigai');
  }

  T.build(group);
  gild(kit, group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The inner temple, the rajagopuram's footprint, the three shrine points, the Saravana Poigai and every `
      + 'dropped footprint are mapped; the rajagopuram follows HR&CE (24.4 m, 7 kalasams) and is drawn freshly painted for the '
      + '22 Nov 2026 consecration, while the mandapams behind it, the Rishi gopuram and the other tower sizes are illustrated.',
  };
}

/** A plain building of several storeys: walls, floor bands and dark window strips on its long faces, flat roof. */
function storeys(T: Temple, ring: V2[], y0: number, h: number) {
  const r = ccw(ring);
  hall(T, r, { height: y0 + h, y0, wall: 'offwhite', roof: 'concrete', parapet: 'plain', parapetH: 0.9, trim: 'stone' });
  const floors = Math.max(1, Math.floor((h - 1) / 3.2));
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 6) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n: V2 = [t[1], -t[0]];
    for (let k = 0; k < floors; k++) {
      const yb = y0 + 1.0 + k * 3.2, yt = yb + 1.4;
      const pa: V2 = [a[0] + t[0] * 0.8 + n[0] * 0.04, a[1] + t[1] * 0.8 + n[1] * 0.04], pb: V2 = [b[0] - t[0] * 0.8 + n[0] * 0.04, b[1] - t[1] * 0.8 + n[1] * 0.04];
      T.soup.quad(k % 2 ? 'windowLit' : 'darkGlass', [pa[0], yb, pa[1]], [pb[0], yb, pb[1]], [pb[0], yt, pb[1]], [pa[0], yt, pa[1]], [n[0], 0, n[1]]);
    }
  }
}
