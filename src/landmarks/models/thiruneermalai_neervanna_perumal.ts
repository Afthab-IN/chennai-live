// Thiruneermalai (திருநீர்மலை), a Divya Desam of Vishnu at the foot and on the top of a small rock hill west of
// Pallavaram. One record holds the whole site: the LOWER temple of Neervanna Perumal (standing, facing east) in its
// walled compound at the foot of the hill, entered through an east gopuram; the covered stairway up the hill's south
// face; the UPPER temple of Ranganatha (reclining), with Narasimha (seated) and Trivikrama (walking), in a long walled
// compound on the hilltop entered through a south gopuram; and the big temple tank 110 m west of the lower temple with
// its central neerazhi mandapam. The temple car, wrapped in yellow sheeting, stands in the street by the lower temple.
//
// MAPPED (read from the record at build time):
//   the lower temple's compound wall w369823070 (OSM, closed; the record's first ring); the Neervanna Perumal shrine
//   w369823071 (OSM, the cross-shaped block; it is the plan anchor, its centroid the origin of every plan offset below)
//   and the other OSM blocks in the compound (w369823072 the south-west range, w369823073/74/75/77) at their Google 2.5D
//   heights; the mandapam at the foot of the stairs w335568728; the Sri Anjaneya Swamy Sannidhanam w335568737; the tank
//   w175799902 (its ring sets the stepped banks); the neerazhi mandapam on the satellite footprint o80de2a53 (7.2 m);
//   the temple car on the satellite footprint oe4a8af5a; every other footprint the tiles drop, at its 2.5D height; the
//   terrain from the record's 10 m grid (kit.groundAt).
// TRACED (Esri World Imagery, December 2026 check, about 0.29 m/px; not survey data):
//   the upper compound (the record's ring; OSM's w335568735, w369823782 and w369823783 sit about 9 m west of the
//   imagery, which the satellite footprints follow, so they are not used for placing); the line of the covered stairway
//   along its red sheet roof (OSM w335568733 follows it within 5 to 8 m); the east gopuram's place on the east wall
//   (plan north -10.2 m, the dark tower top in the imagery and OSM's "Tower" node n3735725566); inside the upper
//   compound, the red-roofed main block in the north half, the tower over the sanctum (a blue sheet at 75 percent of the
//   length, 4 m west of the axis), the red-roofed west hall and the open court.
// ILLUSTRATED:
//   every height not in the data (lower gopuram 19 m on a 7.2 m granite base, upper gopuram 13.5 m, the vimanas, halls,
//   walls); the vimana places and forms; the court furniture (flagstaffs, balipithas, Garuda, the Kalki and Adisesha
//   mandapams, the floodlight mast); the tread heights of the stair (the smoothed terrain under it rises only about
//   9 m, against roughly 230 to 250 real steps, so the flights follow the record's terrain, see the notes); the tank's
//   banks, the island's size and the Dhumakethu Vinayagar shrine's place (its NE corner, a guess); the car's form; all colours.
// FACTS USED (sources; web descriptions and photos, NOT checked on the ground):
//   lower temple about 0.5 acre, east-facing rajagopuram renovated early 19th century, the sanctum east-facing but to the
//   true right of the tower so tower, flagstaff and sanctum are not in line, the sanctum and its mandapas on a high
//   platform, the Toyagiri vimana; three shrines with a shared mukha mandapa in the south-west (Animamalar Mangai Thayar
//   south, kitchen, Rama north, in line with the tower); Andal in the north-west corner. Upper temple about 0.3 acre,
//   facing south, a three-tier south gopuram, the four-pillared Kalki mandapam before it (1962), the Ranga vimana,
//   Ranganayaki facing east, Trivikrama and Shanta Narasimha facing east on the east side, the flagstaff and balipitha
//   in the open outer court facing the main shrine, Garuda facing Ranganatha, an Adisesha mandapa in the south-west
//   corner; about 230 to 250 steps; a four-pillared mandapa at the foot of the stairs; Hanuman after 50 to 60 steps
//   (indiancolumbusheritage.com, March 2021). Lower gopuram tiers: sources disagree (two in indiancolumbusheritage.com,
//   three in most temple sites, five in the brief); the Commons photos ("Neervannaperumal Temple, Thiruneermalai",
//   "Thiruneermalai (6)") show a tall dark granite base under about three painted tiers, so three are built. Look:
//   the white compound wall with namams over a red-and-white striped dado (Commons "Neervannaperumal Temple"), the
//   painted lower gopuram ("Thiruneermalai Temple Gopuram"), the round pastel vimana ("Thiruneermalai (1)"), the blue
//   arch with the reclining Ranganatha at the foot of the stairs and the yali-pillared mandapam ("Thiruneermalai Hill
//   Entrance", "Thiruneermalai temple"), the hilltop's long white walls, two towers and floodlight mast ("Thiruneermalai1",
//   "Thiruneermalai Temple"), the tank's ghats and two-level central mandapam, and the temple car wrapped in yellow
//   ("Thiruneermalai Temple", Commons). Wikipedia "Thiruneermalai (temple complex)" for the shrines and tanks.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, dhvajastambha, gopuram, hall, insideRing, mandapam, namam, neerazhi,
  offsetRing, orientedRect, place, slab, stripes, sub, tank, vimana,
} from './_dravidian';
import { type ENFrame, enFrame, insideDrops } from './_regiontemples';
import { planFrame } from './_templeplan';
import { outward } from './_towers';

const ID = {
  shrine: 'w369823071', sw: 'w369823072', andal: 'w369823077', wall: 'w369823070', foot: 'w335568728', hanuman: 'w335568737',
  tank: 'w175799902', neer: 'o80de2a53', car: 'oe4a8af5a', upperShrine: 'w335568735',
};
/** plan offsets (metres east, north of the Neervanna shrine's centroid) read off Esri imagery */
const PLAN = {
  /** the east gopuram's place along the east wall */
  gopN: -10.2,
  /** the covered stairway's centreline from its foot (the mandapam) to the hilltop, along its red sheet roof */
  stair: [[17.6, 14.4], [42.1, 14.7], [62.4, 16.9], [72.6, 21.2], [81.2, 31.3], [79.1, 41.5], [75.4, 51.6], [81.2, 55.9],
    [91.4, 61.0], [92.1, 70.4]] as V2[],
  /** where the red roof begins (metres along the line) */
  roofFrom: 22,
  car: [-35.5, 8.4] as V2,
};
const GOP = { w: 11, d: 7.5, h: 19, base: 7.2 };
const UGOP = { w: 8.6, d: 6.0, h: 13.5, base: 4.6 };
const WALL = { h: 3.8, th: 0.6 };
const STAIR = { w: 4.0, run: 0.3, rise: 0.16, roof: 2.8 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1800);
  const notes: string[] = [];
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const gat = (p: V2) => kit.groundAt(lm, p[0], p[1]);
  const byId = (id: string) => kit.features(lm, (f) => f.id === id || f.id.startsWith(id))[0];

  // ---- the plan anchor (the Neervanna shrine) and the record's rings: lower compound, upper compound, tank
  const fS = byId(ID.shrine), fT = byId(ID.tank), fW = byId(ID.wall);
  const parts = (lm.parts?.length ? lm.parts : lm.ring ? [lm.ring] : []).map((p) => ccw(kit.lineLocal(lm, p))).filter((r) => r.length >= 3);
  const anchor: V2 = fS?.ring ? centroid(fS.ring) : parts[0] ? centroid(parts[0]) : [0, 0];
  const F = enFrame(kit, lm, { p: anchor, e: 0, n: 0 });
  const tankC = fT?.ring ? centroid(fT.ring) : null;
  let lower = parts.find((r) => insideRing(anchor, r)) ?? (fW?.line ? ccw(fW.line) : null);
  if (!lower && fW?.ring) lower = ccw(fW.ring);
  const tankRing = fT?.ring ? ccw(fT.ring) : parts.find((r) => tankC && insideRing(tankC, r)) ?? null;
  const upper = parts.find((r) => r !== lower && !(tankC && insideRing(tankC, r)) && !insideRing(anchor, r)) ?? null;

  // ================================================================ the lower temple: Neervanna Perumal
  let gate: { c: V2; n: V2 } | null = null;
  if (lower) {
    gate = edgeAt(lower, F, F.E, PLAN.gopN);
    // the compound wall: white over a red-and-white striped dado, namams on the street faces, open at the gopuram
    terrainWall(T, kit, lm, lower, { h: WALL.h, th: WALL.th, skip: (p) => !!gate && Math.hypot(p[0] - gate.c[0], p[1] - gate.c[1]) < GOP.w / 2 + 0.1 });
    notes.push('the striped compound wall with namams');
  }
  if (gate) {
    const y0 = gat(gate.c);
    const g = gopuram(T, {
      x: gate.c[0], z: gate.c[1], face: angleOf(gate.n), y0, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 3, kalasams: 5,
      finish: 'painted', namam: true, detail: 2, baseHeight: GOP.base, doorWidth: 2.6, doorHeight: 4.6,
    });
    void g;
    // on the axis inside the gate: balipitha, then the gilded flagstaff (the sanctum stands off this axis, to the north)
    const inE = F.en(gate.c)[0] - GOP.d / 2;
    const pb = F.at(inE - 2.4, PLAN.gopN), pf = F.at(inE - 4.6, PLAN.gopN);
    balipitha(T, { x: pb[0], z: pb[1], face: angleOf(F.E), y0: gat(pb), size: 1.2, gilded: true });
    dhvajastambha(T, { x: pf[0], z: pf[1], face: angleOf(F.E), y0: gat(pf), height: 11, pedestal: 0.95 });
    notes.push('the three-tier east gopuram with its flagstaff and balipitha');
  }

  // the Neervanna Perumal shrine on its high platform, the Toyagiri vimana over the sanctum at its west end
  if (fS?.ring) {
    const y0 = gy(fS), P = 1.4, ring = ccw(fS.ring);
    slab(T, offsetRing(ring, 1.3), y0 - 1.5, y0 + P, 'granite', 'weathered');
    const top = hall(T, ring, { y0: y0 + P, height: y0 + P + Math.max(3.6, fS.bh ?? 3.9), wall: 'lime', roof: 'terracotta', parapet: 'kavi', parapetH: 0.5, trim: 'granite' });
    const es = ring.map((p) => F.en(p)[0]), ns = ring.map((p) => F.en(p)[1]);
    const e0 = Math.min(...es), nc = F.en(centroid(ring))[1];
    const sc = F.at(e0 + 3.1, nc);
    vimana(T, { x: sc[0], z: sc[1], face: angleOf(F.E), y0, base: top - y0, width: 5.0, height: top - y0 + 7.2, tiers: 2, sikhara: 'round', corners: 'garuda', finish: 'pastel', detail: 1, namam: true });
    // the steps up the platform on its east side
    const e1 = Math.max(...es), M = place(...F.at(e1 + 1.3, nc), angleOf(F.E), y0);
    for (let k = 0; k < 4; k++) T.box('granite', M, -1.4, -1.5, k * 0.35, 1.4, P - k * 0.35, (k + 1) * 0.35);
    void ns;
    notes.push('the Neervanna Perumal shrine on its high platform with the round Toyagiri vimana');
  }

  // every block the tiles drop inside the lower compound: the south-west range (Thayar, kitchen, Rama), Andal's shrine
  // in the north-west corner, the other ranges
  const drops = insideDrops(kit, lm);
  for (const f of drops) {
    if (!f.ring || f.id === ID.shrine) continue;
    const c = centroid(f.ring), y0 = gy(f), ht = Math.max(3.2, f.bh ?? 4);
    const inLower = !!lower && insideRing(c, offsetRing(lower, 4));
    const inUpper = !!upper && insideRing(c, offsetRing(upper, 4));
    const inTank = !!tankRing && insideRing(c, offsetRing(tankRing, 4));
    if (inUpper || f.id.startsWith(ID.neer) || f.id.startsWith(ID.car)) continue;
    if (inLower) {
      const top = hall(T, f.ring, { y0, height: y0 + ht, wall: 'lime', roof: 'terracotta', parapet: 'kavi', parapetH: 0.45, trim: 'granite' });
      const es = f.ring.map((p) => F.en(p)[0]), ns = f.ring.map((p) => F.en(p)[1]);
      const e0 = Math.min(...es), n0 = Math.min(...ns), n1 = Math.max(...ns);
      if (f.id === ID.sw) {
        // Animamalar Mangai Thayar (south) and Rama (north, in line with the gopuram) under small vimanas, facing east
        const pt = F.at(e0 + 3.4, n0 + 4.0), pr = F.at(e0 + 3.4, Math.min(PLAN.gopN, n1 - 2.0));
        vimana(T, { x: pt[0], z: pt[1], face: angleOf(F.E), y0, base: top - y0, width: 3.8, height: top - y0 + 4.6, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0, namam: true });
        vimana(T, { x: pr[0], z: pr[1], face: angleOf(F.E), y0, base: top - y0, width: 3.4, height: top - y0 + 4.0, tiers: 1, sikhara: 'square', finish: 'pastel', detail: 0 });
        notes.push('the south-west range with the Thayar and Rama shrines');
      } else if (f.id === ID.andal) {
        const pa = centroid(f.ring);
        vimana(T, { x: pa[0], z: pa[1], face: angleOf(F.E), y0, base: top - y0, width: 3.0, height: top - y0 + 3.6, tiers: 1, sikhara: 'square', finish: 'pastel', detail: 0 });
        notes.push('Andal\'s shrine in the north-west corner');
      }
    } else if (inTank) {
      hall(T, f.ring, { y0, height: y0 + ht, wall: 'offwhite', roof: 'concrete', parapet: 'plain', parapetH: 0.6 });
    } else {
      // houses along the street outside the wall
      const paint: MatName[] = ['offwhite', 'pinkWash', 'cream', 'lime'];
      hall(T, f.ring, { y0, height: y0 + ht, wall: paint[Math.abs(hashId(f.id)) % paint.length], roof: 'concrete', parapet: 'plain', parapetH: 0.6, trim: 'stone' });
    }
  }

  // the temple car in the street by the north-west corner, wrapped in yellow sheeting
  {
    const fC = byId(ID.car);
    const c = fC?.ring ? centroid(fC.ring) : F.at(...PLAN.car);
    car(T, place(c[0], c[1], angleOf(F.E), fC ? gy(fC) : gat(c)));
    notes.push('the yellow-wrapped temple car');
  }

  // ================================================================ the stairway up the hill
  const stairLine = PLAN.stair.map(([e, n]) => F.at(e, n));
  let U: UpperFrame | null = null;
  if (upper) U = upperFrame(kit, lm, upper, F);
  if (U) stairLine.push(U.P.at(0, -U.kalki - 2.4)); // the last flight ends at the Kalki mandapam before the south gopuram
  // the mandapam at the foot of the stairs, under the blue arch with the reclining Ranganatha
  const fFoot = byId(ID.foot);
  const footC = fFoot?.ring ? centroid(fFoot.ring) : stairLine[0];
  const downhill: V2 = norm([stairLine[0][0] - stairLine[1][0], stairLine[0][1] - stairLine[1][1]]);
  footMandapam(T, place(footC[0], footC[1], angleOf(downhill), fFoot ? gy(fFoot) : gat(footC)));
  const yTop = U ? U.yP : undefined;
  const nTreads = stairs(T, kit, lm, stairLine, { from: 3.0, yTop });
  notes.push(`the covered stairway (${nTreads} treads on the record's terrain) with the foot mandapam`);
  const fH = byId(ID.hanuman);
  if (fH?.ring) {
    const c = centroid(fH.ring);
    // faces the stair
    const q = nearestOn(stairLine, c);
    smallShrine(T, place(c[0], c[1], angleOf(norm([q[0] - c[0], q[1] - c[1]])), gy(fH)), { w: 3.0, d: 3.0, h: 3.2, door: 0.9 });
    notes.push('the Anjaneya shrine by the stair');
  }

  // ================================================================ the upper temple: Ranganatha
  if (U && upper) {
    upperTemple(T, kit, lm, upper, U);
    notes.push('the hilltop Ranganatha temple with its three-tier south gopuram, Ranga vimana, Narasimha and Trivikrama shrines');
  }

  // ================================================================ the tank and its neerazhi mandapam
  if (tankRing) {
    const y0 = fT ? gy(fT) : gat(centroid(tankRing));
    tank(T, { ring: tankRing, y0, width: 11, rise: 1.7, walk: 2.4, flights: 3, flightMat: 'lime', lamps: 26 });
    const fN = byId(ID.neer), nc = fN?.ring ? centroid(fN.ring) : centroid(tankRing);
    const R = orientedRect(tankRing);
    neerazhi(T, { x: nc[0], z: nc[1], face: angleOf(R.v), y0, size: 17, pavilion: 8, pillars: 4, finish: 'pastel', tower: 3.2, towerWidth: 3.2, namam: true, bands: ['templeRed', 'lime'] });
    // the Dhumakethu Vinayagar shrine on the bank at the corner nearest the temple (its place is a guess)
    let best = tankRing[0], bk = -Infinity;
    for (const p of tankRing) { const [e, n] = F.en(p); if (e + n > bk) { bk = e + n; best = p; } }
    const c = centroid(tankRing), dir = norm([c[0] - best[0], c[1] - best[1]]);
    const vp: V2 = [best[0] + dir[0] * 3.4, best[1] + dir[1] * 3.4];
    smallShrine(T, place(vp[0], vp[1], angleOf(dir), y0 + 1.7), { w: 2.6, d: 2.6, h: 3.0, door: 0.8 });
    notes.push('the tank with its stepped banks, the central neerazhi mandapam and the Vinayagar shrine');
  }

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. Mapped: the lower compound wall, the Neervanna shrine and the other OSM blocks, the foot `
      + 'mandapam, the Anjaneya shrine, the tank, the neerazhi and car footprints and the terrain; traced on Esri imagery: the upper '
      + 'compound, the stair line and the gopurams\' places; tier counts, heights, vimana forms, court furniture and colours are '
      + 'illustrated from web sources and Commons photos. The record\'s smoothed terrain puts the hilltop only about 12 m above the '
      + 'lower temple, much less than the real hill.',
  };
}

// ---------------------------------------------------------------------------------------------- helpers

function norm(v: V2): V2 { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

function hashId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** The point on the edge of a ring whose outward normal looks most nearly along dir, at plan north n. */
function edgeAt(ring: V2[], F: ENFrame, dir: V2, n: number): { c: V2; n: V2 } | null {
  let best: { c: V2; n: V2 } | null = null, bestK = 0.5;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], nv = outward(a, b, 1);
    const k = nv[0] * dir[0] + nv[1] * dir[1];
    if (k <= bestK) continue;
    const na = F.en(a)[1], nb = F.en(b)[1];
    if ((na - n) * (nb - n) > 0 || na === nb) continue;
    const t = (n - na) / (nb - na);
    best = { c: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: nv };
    bestK = k;
  }
  return best;
}

function nearestOn(line: V2[], p: V2): V2 {
  let best: V2 = line[0], bd = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
    const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
    const q: V2 = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}

/**
 * A compound wall just outside a ring that follows the terrain: pieces of at most 4 m, each on the ground under it,
 * whitewashed with a red-and-white striped dado (kavi) and a namam every 14 m on the outer face; gaps where skip(p).
 */
function terrainWall(T: Temple, kit: Kit, lm: Landmark, ringIn: V2[], o: { h: number; th: number; skip?: (p: V2) => boolean }) {
  const ring = ccw(ringIn);
  let run = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = outward(a, b, 1);
    const k = Math.max(1, Math.ceil(len / 4));
    for (let j = 0; j < k; j++) {
      const s0 = (j * len) / k, s1 = ((j + 1) * len) / k, mid = (s0 + s1) / 2, L = s1 - s0;
      const c: V2 = [a[0] + t[0] * mid + n[0] * o.th / 2, a[1] + t[1] * mid + n[1] * o.th / 2];
      run += L;
      if (o.skip?.(c)) continue;
      const y = kit.groundAt(lm, c[0], c[1]);
      const M = place(a[0] + t[0] * mid, a[1] + t[1] * mid, angleOf(n), y);
      const ext = j === k - 1 ? o.th : 0;
      T.box('lime', M, -L / 2, -1.5, 0, L / 2 + ext, o.h, o.th);
      T.box('offwhite', M, -L / 2 - 0.05, o.h, -0.1, L / 2 + ext + 0.05, o.h + 0.22, o.th + 0.1);
      const pa: V2 = [a[0] + t[0] * s0 + n[0] * o.th, a[1] + t[1] * s0 + n[1] * o.th], pb: V2 = [a[0] + t[0] * s1 + n[0] * o.th, a[1] + t[1] * s1 + n[1] * o.th];
      stripes(T, pa, pb, n, 0.02, y + 0.15, y + 1.5, 1.2, 0.55);
      if (run % 14 < L && L > 2.4) namam(T, sub(M, 0, 1.9, o.th + 0.02), 1.0, 1.4);
      if ((run + 7) % 14 < L) T.box('lamp', M, -0.25, o.h - 0.9, o.th, 0.25, o.h - 0.6, o.th + 0.3);
    }
  }
}

/** The temple car wrapped in yellow sheeting: a timber base on four wheels and the tall tapering shrouded body. */
function car(T: Temple, M: THREE.Matrix4) {
  T.box('granite', M, -3.2, -1.5, -3.2, 3.2, 0.15, 3.2);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) {
    T.geo('darkGranite', new THREE.CylinderGeometry(0.95, 0.95, 0.45, 10).rotateZ(Math.PI / 2).translate(xs * 2.35, 1.1, zs * 1.7), M);
  }
  T.box('bronze', M, -2.1, 0.7, -2.4, 2.1, 2.3, 2.4);
  T.box('weathered', M, -2.5, 2.3, -2.7, 2.5, 2.6, 2.7);
  // the shroud: an octagonal yellow body tapering up to a conical cap, with a red band
  T.geo('paintYellow', new THREE.CylinderGeometry(2.0, 2.6, 4.8, 8, 1, true).translate(0, 5.0, 0), M);
  T.geo('paintYellow', new THREE.CylinderGeometry(0.8, 2.0, 2.6, 8, 1, true).translate(0, 8.7, 0), M);
  T.geo('templeRed', new THREE.CylinderGeometry(2.05, 2.1, 0.35, 8, 1, true).translate(0, 6.3, 0), M);
  T.geo('paintYellow', new THREE.ConeGeometry(0.8, 1.6, 8).translate(0, 10.8, 0), M);
  T.inst('kalasam', M, 0, 11.6, 0, 0, 0.45, 0.7, 0.45, 'gold');
}

/** The mandapam at the foot of the stairs, facing +z of M (downhill): a striped plinth, four pillars with blue yalis,
 *  a flat roof and over the front the blue arch with Ranganatha reclining on the serpent, and kalasams. */
function footMandapam(T: Temple, M: THREE.Matrix4) {
  const w = 2.4, d = 2.3;
  T.box('granite', M, -w - 0.3, -1.5, -d - 0.3, w + 0.3, 0.6, d + 0.3);
  for (let k = 0; k < 3; k++) T.box(k % 2 ? 'lime' : 'templeRed', M, -w - 0.31, 0.0 + k * 0.2, d + 0.3, w + 0.31, 0.2 + k * 0.2, d + 0.32);
  for (let k = 0; k < 3; k++) T.box('granite', M, -1.3, -1.5, d + 0.3 + k * 0.34, 1.3, 0.6 * (1 - (k + 1) / 4), d + 0.3 + (k + 1) * 0.34);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) {
    T.inst('pillar', M, xs * (w - 0.3), 0.6, zs * (d - 0.3), 0, 0.5, 3.4, 0.5, 'lime');
    if (zs > 0) T.inst('figure', M, xs * (w - 0.3), 1.6, zs * (d - 0.3) + 0.4, 0, 0.45, 1.4, 0.5, 'paintBlue');
  }
  T.box('granite', M, -w, 4.0, -d, w, 4.35, d, true);
  T.frustum('lime', M, 0, 0, 4.3, 4.6, 2 * w, 2 * d, 2 * w + 0.8, 2 * d + 0.8, true);
  // the arch panel over the front: blue frame, the reclining Ranganatha on Adisesha
  const A = sub(M, 0, 4.6, d - 0.2);
  T.box('paintBlue', A, -w + 0.2, 0, -0.3, w - 0.2, 2.6, 0.2);
  T.box('lime', A, -w + 0.5, 0.25, 0.2, w - 0.5, 2.1, 0.25);
  T.segment('paintGreen', A, [-1.6, 0.55, 0.35], [1.6, 0.55, 0.35], 0.5, 0.5);
  T.segment('paintBlue', A, [-1.3, 0.95, 0.4], [1.3, 0.95, 0.4], 0.42, 0.3);
  T.box('gold', A, -1.55, 0.85, 0.3, -1.15, 1.35, 0.6);
  for (let i = -2; i <= 2; i++) T.inst('figure', A, -1.9 + i * 0.16, 0.6, 0.3, 0, 0.22, 1.25, 0.25, 'paintGreen');
  for (const x of [-1.6, 0, 1.6]) T.inst('kalasam', A, x, 2.6, 0, 0, 0.4, 0.6, 0.4, 'gold');
  namam(T, sub(A, 0, 1.6, 0.28), 0.6, 0.5);
  T.box('lamp', M, -0.3, 3.75, d - 0.2, 0.3, 3.95, d + 0.05);
}

/** A small flat-roofed shrine facing +z of M: granite base, lime cella, dark door, cornice, a small domed top. */
function smallShrine(T: Temple, M: THREE.Matrix4, o: { w: number; d: number; h: number; door: number }) {
  const w = o.w / 2, d = o.d / 2, H = o.h;
  T.box('granite', M, -w - 0.15, -1.5, -d - 0.15, w + 0.15, 0.5, d + 0.15);
  T.box('lime', M, -w, 0.5, -d, w, H - 0.45, d);
  T.quad('darkGranite', M, [-o.door / 2, 0.5, d + 0.01], [o.door / 2, 0.5, d + 0.01], [o.door / 2, 0.5 + o.door * 1.7, d + 0.01], [-o.door / 2, 0.5 + o.door * 1.7, d + 0.01], [0, 0, 1]);
  T.frustum('stone', M, 0, 0, H - 0.45, H - 0.2, o.w, o.d, o.w + 0.5, o.d + 0.5, false, true);
  T.box('lime', M, -w - 0.25, H - 0.2, -d - 0.25, w + 0.25, H, d + 0.25);
  T.box('templeRed', M, -w - 0.27, H, -d - 0.27, w + 0.27, H + 0.12, d + 0.27);
  T.frustum('paintOrange', M, 0, 0, H + 0.12, H + 0.9, o.w * 0.6, o.d * 0.6, o.w * 0.25, o.d * 0.25, true);
  T.inst('kalasam', M, 0, H + 0.9, 0, 0, 0.35, 0.5, 0.35, 'gold');
  T.box('lamp', M, -0.2, 0.5 + o.door * 1.7 + 0.1, d, 0.2, 0.5 + o.door * 1.7 + 0.3, d + 0.15);
}

/**
 * The stairway along a polyline from its foot (first point) to the top: treads STAIR.run deep and 4 m wide, each on or
 * just above the highest ground under it and never lower than the one below; where the ground rises a tread steps up
 * by STAIR.rise (several in a row make a flight), where it is level they run on as a landing. The last stretch climbs
 * to yTop (the hilltop platform). Whitewashed side walls in chunks of six treads; from roofFrom on, a red sheet roof on
 * steel posts follows the treads, with lamps under it. Returns the number of treads.
 */
function stairs(T: Temple, kit: Kit, lm: Landmark, line: V2[], o: { from: number; yTop?: number }): number {
  // resample
  const pts: { p: V2; t: V2; s: number }[] = [];
  let s0 = 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-6) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (let s = Math.ceil(s0 / STAIR.run) * STAIR.run - s0; s < L; s += STAIR.run) {
      if (s0 + s >= o.from) pts.push({ p: [a[0] + t[0] * (s + STAIR.run / 2), a[1] + t[1] * (s + STAIR.run / 2)], t, s: s0 + s });
    }
    s0 += L;
  }
  const total = s0, n = pts.length, w = STAIR.w;
  if (!n) return 0;
  const g = pts.map(({ p, t }) => {
    const nr: V2 = [t[1], -t[0]];
    return Math.max(...[-0.5, 0, 0.5].map((u) => kit.groundAt(lm, p[0] + nr[0] * w * u, p[1] + nr[1] * w * u)));
  });
  const y: number[] = [];
  for (let j = 0; j < n; j++) {
    // the height wanted here: on the ground, and on a line rising at most 1 in 2.2 to the top platform
    let want = g[j] + 0.12;
    if (o.yTop !== undefined) want = Math.max(want, o.yTop - (total - pts[j].s) / 2.2);
    const prev = j ? y[j - 1] : g[0] + 0.12;
    y.push(want > prev + 0.04 ? prev + STAIR.rise : prev);
  }
  // catch up any shortfall at the top with a closing flight
  if (o.yTop !== undefined) {
    for (let j = n - 1; j >= 0; j--) y[j] = Math.max(y[j], o.yTop - (n - 1 - j) * STAIR.rise);
  }
  for (let j = 0; j < n; j++) {
    const { p, t } = pts[j], face = angleOf(t), M = place(p[0], p[1], face, 0);
    const lo = j ? Math.min(y[j - 1], y[j]) : y[j];
    // tread top, riser, and a thin footing hidden by the side walls
    T.quad(j % 10 === 9 ? 'stone' : 'granite', M, [-w / 2, y[j], -STAIR.run / 2], [w / 2, y[j], -STAIR.run / 2], [w / 2, y[j], STAIR.run / 2 + 0.02], [-w / 2, y[j], STAIR.run / 2 + 0.02], [0, 1, 0]);
    if (y[j] > lo + 0.01) T.quad('granite', M, [-w / 2, lo, -STAIR.run / 2], [w / 2, lo, -STAIR.run / 2], [w / 2, y[j], -STAIR.run / 2], [-w / 2, y[j], -STAIR.run / 2], [0, 0, -1]);
    if (j % 6 === 0) {
      const m = Math.min(6, n - j), yTop = Math.max(...y.slice(j, j + m)) + 0.95, yBot = Math.min(...g.slice(j, j + m), y[j]) - 1.2;
      for (const xs of [-1, 1]) T.box('lime', M, xs * (w / 2 + 0.12) - 0.13, yBot, -STAIR.run / 2, xs * (w / 2 + 0.12) + 0.13, yTop, -STAIR.run / 2 + m * STAIR.run);
      // the infill under the treads, so the flight reads solid from below
      T.quad('weathered', M, [-w / 2, yBot, -STAIR.run / 2], [w / 2, yBot, -STAIR.run / 2], [w / 2, y[j] - 0.02, -STAIR.run / 2], [-w / 2, y[j] - 0.02, -STAIR.run / 2], [0, 0, -1]);
      // the roof: posts both sides, a sloped red sheet panel over the chunk, lamps under it
      if (pts[j].s >= PLAN.roofFrom) {
        const j1 = Math.min(n - 1, j + m), H = STAIR.roof, rw = w / 2 + 0.55;
        const ya = y[j] + 0.95 + H, yb = y[j1] + 0.95 + H, len = m * STAIR.run;
        for (const xs of [-1, 1]) T.inst('pillar', M, xs * (w / 2 + 0.12), y[j] + 0.95, -STAIR.run / 2 + 0.1, 0, 0.12, H, 0.12, 'darkSteel');
        T.quad('roofRed', M, [-rw, ya + 0.35, -STAIR.run / 2], [rw, ya + 0.35, -STAIR.run / 2], [rw, yb + 0.35, -STAIR.run / 2 + len + 0.05], [-rw, yb + 0.35, -STAIR.run / 2 + len + 0.05], [0, 1, 0], true);
        for (const xs of [-1, 1]) T.quad('terracotta', M, [xs * rw, ya + 0.1, -STAIR.run / 2], [xs * rw, yb + 0.1, -STAIR.run / 2 + len + 0.05], [xs * rw, yb + 0.35, -STAIR.run / 2 + len + 0.05], [xs * rw, ya + 0.35, -STAIR.run / 2], [xs, 0, 0], true);
        if (j % 12 === 0) T.box('lamp', M, -0.25, ya + 0.1, 0, 0.25, ya + 0.25, 0.4);
      }
    }
  }
  return n;
}

interface UpperFrame {
  /** plan frame: n along the compound's long axis from the middle of its south end, e across (temple east) */
  P: ReturnType<typeof planFrame>;
  L: number; W: number; yP: number; kalki: number;
  east: number; north: number; south: number; west: number;
}
function upperFrame(kit: Kit, lm: Landmark, ring: V2[], F: ENFrame): UpperFrame {
  const R = orientedRect(ring);
  // temple north: the end of the long axis nearer true north; temple east a quarter turn clockwise from it on the map
  const Nt: V2 = R.u[0] * F.N[0] + R.u[1] * F.N[1] >= 0 ? R.u : [-R.u[0], -R.u[1]];
  const sgn = (F.E[0] * -Nt[1] + F.E[1] * Nt[0]) >= 0 ? 1 : -1;
  const Et: V2 = [-Nt[1] * sgn, Nt[0] * sgn];
  const o: V2 = [R.cx - Nt[0] * R.len / 2, R.cz - Nt[1] * R.len / 2];
  const P = planFrame(o, angleOf(Et), angleOf(Nt));
  let hi = -Infinity;
  for (const p of offsetRing(ring, 1)) hi = Math.max(hi, kit.groundAt(lm, p[0], p[1]));
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 3; j++) {
    const p = P.at(-R.wid / 2 + (j * R.wid) / 3, (i * R.len) / 6);
    hi = Math.max(hi, kit.groundAt(lm, p[0], p[1]));
  }
  const north = angleOf(Nt), east = angleOf(Et);
  return { P, L: R.len, W: R.wid, yP: hi + 0.4, kalki: 5.6, north, east, south: north + Math.PI, west: east + Math.PI };
}

/** The hilltop Ranganatha temple on a levelled platform within the traced compound (see the header). */
function upperTemple(T: Temple, kit: Kit, lm: Landmark, ring: V2[], U: UpperFrame) {
  const { P, L, W, yP } = U;
  let lo = Infinity;
  for (const p of offsetRing(ring, 1)) lo = Math.min(lo, kit.groundAt(lm, p[0], p[1]));
  // the platform with retaining walls down to the hillside, paved on top
  slab(T, offsetRing(ring, 0.8), lo - 1.6, yP, 'stone', 'weathered');
  // the compound wall: kavi stripes, open at the south gopuram
  const gc = P.at(0, 0);
  hilltopWall(T, ring, yP, (p) => Math.hypot(p[0] - gc[0], p[1] - gc[1]) < UGOP.w / 2 + 0.1);
  // the south gopuram, three tiers, on the wall line
  gopuram(T, { x: gc[0], z: gc[1], face: U.south, y0: yP, width: UGOP.w, depth: UGOP.d, height: UGOP.h, tiers: 3, kalasams: 5, finish: 'pastel', namam: true, detail: 2, baseHeight: UGOP.base, doorWidth: 2.2, doorHeight: 3.6 });
  // the four-pillared Kalki mandapam before it, where the stairway arrives
  const km = P.at(0, -U.kalki);
  mandapam(T, { x: km[0], z: km[1], face: U.south, y0: yP, width: 5.0, depth: 4.4, height: 4.2, open: true, cols: 2, rows: 2, plinth: 0.35, parapet: 'kavi', steps: false });
  {
    // its platform out over the slope
    const r: V2[] = [P.at(-3.2, -U.kalki - 2.8), P.at(3.2, -U.kalki - 2.8), P.at(3.2, -0.5), P.at(-3.2, -0.5)];
    slab(T, r, lo - 1.6, yP, 'stone', 'weathered');
  }
  // the main block in the north half: maha mandapa, sanctum, Ranganayaki, Trivikrama and Narasimha under one red roof,
  // a pillared front to the court
  const n0 = L * 0.47, n1 = L - 1.2, e0 = -W / 2 + 1.4, e1 = W / 2 - 1.2;
  const main = [P.at(e0, n0), P.at(e1, n0), P.at(e1, n1), P.at(e0, n1)];
  const S = U.south, front = (_a: V2, _b: V2, n: V2) => { const d: V2 = [Math.sin(S), Math.cos(S)]; return n[0] * d[0] + n[1] * d[1] > 0.8; };
  const top = hall(T, main, { y0: yP, height: yP + 5.6, wall: 'lime', roof: 'terracotta', parapet: 'kavi', parapetH: 0.55, trim: 'granite', verandah: front, pillar: 'granite' });
  const rel = top - yP;
  // the Ranga vimana over the reclining Ranganatha: oblong, wagon-vault crown, facing south
  const rv = P.at(-4, L * 0.75);
  vimana(T, { x: rv[0], z: rv[1], face: S, y0: yP, base: rel, width: 7.0, depth: 4.4, height: rel + 7.0, tiers: 2, sikhara: 'shala', kalasams: 3, corners: 'garuda', finish: 'pastel', detail: 1, namam: true });
  // Shanta Narasimha and Trivikrama on the east side, facing east; Ranganayaki on the west side of the maha mandapa
  const pn = P.at(e1 - 3.0, L * 0.62), pt = P.at(e1 - 3.0, L * 0.86), pr = P.at(e0 + 3.0, L * 0.58);
  vimana(T, { x: pn[0], z: pn[1], face: U.east, y0: yP, base: rel, width: 3.6, height: rel + 4.8, tiers: 1, sikhara: 'round', corners: 'lion', finish: 'pastel', detail: 0 });
  vimana(T, { x: pt[0], z: pt[1], face: U.east, y0: yP, base: rel, width: 3.6, height: rel + 4.6, tiers: 1, sikhara: 'square', finish: 'pastel', detail: 0, namam: true });
  vimana(T, { x: pr[0], z: pr[1], face: U.east, y0: yP, base: rel, width: 3.2, height: rel + 4.0, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  // the west hall (red roof) along the court, its pillared side to the court
  const wh = [P.at(-W / 2 + 0.8, L * 0.18), P.at(-W / 2 + 6.6, L * 0.18), P.at(-W / 2 + 6.6, L * 0.4), P.at(-W / 2 + 0.8, L * 0.4)];
  const E = U.east, east = (_a: V2, _b: V2, n: V2) => n[0] * Math.sin(E) + n[1] * Math.cos(E) > 0.8;
  hall(T, wh, { y0: yP, height: yP + 4.4, wall: 'lime', roof: 'terracotta', parapet: 'kavi', parapetH: 0.45, verandah: east, pillar: 'granite' });
  // the open court on the axis: balipitha, gilded flagstaff, Garuda facing Ranganatha before the pillared front
  const pb = P.at(0, L * 0.26), pf = P.at(0, L * 0.32), pg = P.at(0, L * 0.4);
  balipitha(T, { x: pb[0], z: pb[1], face: U.north, y0: yP, size: 1.2, gilded: true });
  dhvajastambha(T, { x: pf[0], z: pf[1], face: U.south, y0: yP, height: 11, pedestal: 0.95 });
  garuda(T, place(pg[0], pg[1], U.north, yP));
  // the Adisesha mandapa in the south-west corner
  const pa = P.at(-W / 2 + 3.2, 4.0);
  mandapam(T, { x: pa[0], z: pa[1], face: U.east, y0: yP, width: 3.4, depth: 3.4, height: 3.4, open: true, cols: 2, rows: 2, plinth: 0.5, parapet: 'plain', steps: false });
  T.inst('figure', place(pa[0], pa[1], U.east, yP), 0, 0.5, 0, 0, 0.9, 1.1, 0.9, 'paintGreen');
  // the floodlight mast seen in every photo of the hilltop
  const pm = P.at(W / 2 - 2.2, L * 0.3);
  T.soup.post('darkSteel', pm[0], pm[1], yP - 0.5, yP + 19, 0.28, 0.12, 6);
  const mM = place(pm[0], pm[1], U.south, yP + 19);
  T.box('darkSteel', mM, -1.3, -0.1, -0.2, 1.3, 0.1, 0.2);
  for (const x of [-0.9, -0.3, 0.3, 0.9]) T.box('floodlight', mM, x - 0.22, 0.1, -0.15, x + 0.22, 0.5, 0.25);
  // bulb strings along the wall top are left to the gopuram; wall lamps on the outer faces
}

/** The hilltop compound wall standing on the platform just inside the ring: kavi stripes, coping, wall lamps. */
function hilltopWall(T: Temple, ringIn: V2[], y0: number, skip: (p: V2) => boolean) {
  const ring = ccw(ringIn), h = 3.0, th = 0.5;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = outward(a, b, 1);
    const k = Math.max(1, Math.ceil(len / 2));
    let j = 0;
    while (j < k) {
      const mid0 = ((j + 0.5) * len) / k;
      if (skip([a[0] + t[0] * mid0, a[1] + t[1] * mid0])) { j++; continue; }
      let e = j;
      while (e + 1 < k && !skip([a[0] + t[0] * ((e + 1.5) * len) / k, a[1] + t[1] * ((e + 1.5) * len) / k])) e++;
      const s0 = (j * len) / k, s1 = ((e + 1) * len) / k, L = s1 - s0, mid = (s0 + s1) / 2;
      const M = place(a[0] + t[0] * mid, a[1] + t[1] * mid, angleOf(n), y0);
      T.box('lime', M, -L / 2, -0.3, -th, L / 2 + (e === k - 1 ? th : 0), h, 0);
      T.box('offwhite', M, -L / 2 - 0.05, h, -th - 0.08, L / 2 + 0.05, h + 0.2, 0.08);
      const pa: V2 = [a[0] + t[0] * s0 + n[0] * 0.01, a[1] + t[1] * s0 + n[1] * 0.01], pb: V2 = [a[0] + t[0] * s1 + n[0] * 0.01, a[1] + t[1] * s1 + n[1] * 0.01];
      stripes(T, pa, pb, n, 0.02, y0 + 0.3, y0 + h - 0.2, 1.8, 0.8);
      const nl = Math.max(1, Math.round(L / 8));
      for (let q = 0; q < nl; q++) { const x = -L / 2 + ((q + 0.5) * L) / nl; T.box('lamp', M, x - 0.2, h - 0.8, 0, x + 0.2, h - 0.55, 0.25); }
      j = e + 1;
    }
  }
}

/** Garuda kneeling with folded hands under a four-pillared canopy, facing +z of M. */
function garuda(T: Temple, M: THREE.Matrix4) {
  T.box('granite', M, -1.4, -1.5, -1.4, 1.4, 0.6, 1.4);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * 1.1, 0.6, zs * 1.1, 0, 0.3, 2.4, 0.3, 'granite');
  T.box('granite', M, -1.45, 3.0, -1.45, 1.45, 3.3, 1.45, true);
  T.frustum('lime', M, 0, 0, 3.3, 3.9, 2.6, 2.6, 1.8, 1.8, true);
  T.inst('kalasam', M, 0, 3.9, 0, 0, 0.45, 0.7, 0.45, 'gold');
  T.box('paintBlue', M, -0.3, 0.6, -0.25, 0.3, 1.4, 0.25);
  T.box('gold', M, -0.22, 1.4, -0.18, 0.22, 1.75, 0.18);
  for (const xs of [-1, 1]) T.quad('paintGreen', M, [xs * 0.28, 0.9, -0.1], [xs * 0.72, 1.35, -0.2], [xs * 0.62, 1.65, -0.2], [xs * 0.28, 1.45, -0.1], [xs, 0, 0]);
}
