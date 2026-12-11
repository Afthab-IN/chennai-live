// The Marina memorials, Kamarajar Salai: the Anna Memorial (C. N. Annadurai, 1969), the M.G.R. Memorial
// (M. G. Ramachandran, opened May 1990) with the Puratchi Thalaivi Amma Dr. J. Jayalalithaa Memorial (the Phoenix,
// opened 27 January 2021) behind it, and the Muthamizh Arignar Kalaignar M. Karunanidhi Memorial behind the Anna
// Memorial (opened by Chief Minister M. K. Stalin on 26 February 2024, with the underground museum Kalaignar Ulagam).
//
// What stands here, from the photographs and the satellite view (north is -z, the sea is +x):
//  - ANNA: the triumphal Anna Arch on the road (a great round arch between two small ones, paired columns, an attic
//    carrying "Perarignar Anna Ninaividam"); a long forecourt with a central lawn, four octagonal domed kiosks and the
//    white elephant-tusk arch; the memorial itself is a circle of two facing semicircular canopies on white columns
//    (the "two-semicircle" platform) round a marble floor, with Anna's black marble tomb, the eternal flame and the
//    tall black sword pillar topped by a spherical lamp.
//  - KALAIGNAR: a great circular precinct east of it: the seated statue of Kalaignar writing, two fans of white arch
//    ribs with teardrop pools either side of the axis, and the raised circular tomb court where the pair of white
//    semicircular arches (the Rising Sun, Vietnam marble) stands before a semicircular wall carved with his
//    silhouette, his black tomb in front; curved glass roofs light the museum below.
//  - M.G.R.: the entrance on the road, two tall white leaves (the AIADMK Two Leaves) on a stem between two columns
//    (15.9 m, the leaves 10.2 m long) over a bronze Pegasus (12 ft, on a 4.5 m pedestal); a paved plaza round a
//    square pond with statues of M.G.R. and Jayalalithaa, then the long pond between two walks lined with clipped
//    topiary and small open shelters, the M.G.R. museum, two long canopy shelters, and the lotus enclosure: ten white
//    petal ribs round the black tomb and a sword pillar with a lamp, ringed by four planted crescents.
//  - JAYALALITHAA: the Phoenix, two tall pointed fins rising over her tomb with long tapering wings pierced by
//    openings, two granite lions at the approach, crescent lawns either side of it, and the flat wing-shaped roofs of
//    the Amma Museum (north) and the Knowledge Park (south) with oval skylights.
//
// MAPPED (OSM, read from the record at build time): the three parks w31726931, w31726933 and w1080616303 (site ring);
// the Anna canopies w217954814 and w217954812 (the ring is fitted to them), Anna's tomb w217954815, the four kiosks
// w217954826, w217954827, w217954829, w217954830 (the forecourt axis runs through the ring centre and the midpoints of
// the two kiosk pairs, about 4 degrees off the frame), the Anna museum w364085014; the ten lotus ribs w211423257 to
// w211423269 (each on its own footprint and bearing; all at one height, the upper quartile of their Google 2.5D
// values, which scatter from 4.6 to 10 m), the Phoenix w1085965488, the Amma Museum w1137581557, the Knowledge Park
// w1137581560, the M.G.R. museum w1137581558 with its porch roof w1137581559, the shelters w1137581561 and
// w1137581563, the other buildings w1080616296, w364109479, w1137581562; the ponds w1137581556 and w1137581564 (water
// from the tiles, rims here); the memorial points n5849458088, n5694124024, n9904715181; the statues n10603959171
// (M.G.R.), n10603959170 (Jayalalithaa), n10316007542 and n10316007543 (the pair on the plaza by the Anna Arch); and
// the satellite footprints, each at its Google 2.5D height (the 12.2 m one is the Rising Sun arches), checked one by
// one against today's satellite view: those that are open lawn or paving there are not built (OPEN), those that are
// tree crowns are planted as trees (CROWNS), and the three by the long pond are built as open shelters, as they are.
// The satellite imagery and the OSM outlines do not agree everywhere: the kiosks and the ponds match it to about 2 m,
// while the Anna canopies, the lotus ribs, the Phoenix and the museums sit 5 to 7 m west of where it shows them. So
// every part placed from the satellite view is measured against the nearest mapped feature, not one global offset.
// PLACED FROM THE SATELLITE VIEW: the Anna forecourt (paved 40 m wide at the east kiosks and 56 m from the west
// kiosks to the arch, round a wedge-shaped lawn 16 to 28 m wide), the tusk arch on the axis 25.8 m west of the west
// kiosks, the Anna Arch (on the axis at the road edge); the Kalaignar court (centre 9.4 m west of the arches'
// footprint, 16 m radius), the two fans (28 m west of the court centre, 31.7 m either side of its axis, ribs from 12.5
// to 20 m out), the seated statue (31.1 m east of the Anna ring's centre) and the glass pavilion of the museum entry
// south of the court; the M.G.R. entrance (the Two Leaves on the ponds' axis 3.2 m inside the park outline), the plaza
// (56 by 45 m round the square pond), the 10.3 m walks either side of the long pond and the paved rings round the
// lotus out to 30.5 m; the Phoenix's paved oval.
// ILLUSTRATED: all heights not given by OSM or Google 2.5D, the arches' and Phoenix's proportions, the sculpture, the
// glass roofs and the glass pavilion's form, the paving's finish, the lamps and the forecourt lawn lights, and all the
// PLANTING: the palms, the broadleaf shade trees, the clipped hedges and topiary and the beds of shrubs and flowers.
// Each palm and tree stands where the satellite view shows one (sparse: the groves on the Anna lawns, the row along the
// promenade south of the forecourt, the palms beside the long pond and in the lotus crescents, the great trees behind
// the tusks and round the M.G.R. plaza); the hedges, topiary rows, crescents and lawns follow the satellite view too;
// the species, heights and flower colours are illustrated, and none of it is mapped.
// Sources: Wikipedia "MGR Memorial" and "Anna Memorial"; DT Next (February 2024) on the Kalaignar memorial; The News
// Minute and IIT Madras on the Phoenix; Wikimedia Commons photographs (Jayalalithaa memorial at Marina beach,
// Karunanidhi memorial aerial view, Illuminated images of Anna Memorial in Chennai, taken after February 2024, Anna
// Memorial Arch, MGRMemorial PegasusEntrance Full, Jayalalitha Memorial); Google satellite view (imagery 2026, Airbus
// and Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { Tris, bounds, centroid, fitCircle, statue, type V3 } from './_saracenic';
import { lathe } from './_heritage';
import { balustrade } from './_gothic';
import {
  archBand, bezier, canopy, domedKiosk, drape, groundUnder, insetRing, lion, pavilion, pegasus, petalRib, scaleRing,
  seatedFigure, tube,
} from './_memorial';
import { Grove, arc, band, bed, curve, hedge, scatter, sector, topiary } from './_planting';

const ANNA_RING = ['w217954814', 'w217954812'];
const ANNA_TOMB = 'w217954815';
const KIOSKS = ['w217954826', 'w217954827', 'w217954829', 'w217954830'];
const LOTUS = ['w211423257', 'w211423259', 'w211423260', 'w211423262', 'w211423263', 'w211423264', 'w211423265', 'w211423266',
  'w211423268', 'w211423269'];
const PHOENIX = 'w1085965488';
const AMMA_MUSEUM = 'w1137581557';
const KNOWLEDGE_PARK = 'w1137581560';
const MGR_MUSEUM = 'w1137581558';
const MGR_PORCH = 'w1137581559';
const SHELTERS = ['w1137581561', 'w1137581563'];
const SUN_ARCHES = 'o4ccc5b5e-5cff-41';
const KAL_STATUE = 'oc6c92232-c658-48';
const MUSEUM_ENTRY = 'ob4fdc701-6f4d-42'; // the glass pavilion over the stair down to Kalaignar Ulagam (placed from the satellite view)
// satellite footprints that today's imagery shows to be open lawn or paving (not built): a strip on the Anna north lawn, an
// L and a block on the lawn south of the forecourt, two on the long pond's north walk (where clipped topiary stands),
// one on the plaza west of the Kalaignar south fan and one on its pool
const OPEN = ['o6d24c7fa-a3e8-4a', 'o6ac2fb0a-582e-45', 'o8a2d0ad3-de14-44', 'o1e57b329-187f-4b', 'o0fec7e91-6451-45', 'odb80257f-df03-48',
  'oabcf855b-4d6f-4e'];
// satellite footprints that are tree crowns in the imagery (planted as trees): by the Anna north-west kiosk, on the
// M.G.R. south-west lawn and north of its plaza, east of the Amma Museum, and along the Kalaignar precinct's east edge
const CROWNS = ['o02c01fbe-a618-46', 'o719f176d-995d-48', 'ode783909-12ee-44', 'of71a7d9a-1dc2-43', 'o331f7b57-7f41-43', 'oc2923a75-ec62-48',
  'ob4f78fec-456c-4a', 'o07a70cf2-f3a6-46', 'o1d958c75-f74e-4a', 'o0f8f1857-a063-4e'];
// the small open shelters by the long pond: flat white roofs on posts in the satellite view
const POND_SHELTERS = ['o36c24389-a3a3-45', 'o4dcdea2a-e8a6-4a', 'o3b2c88c5-e0c1-40'];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const T = new Tris();
  const W: MatName = 'white', TR: MatName = 'offwhite', BK: MatName = 'black', GR: MatName = 'granite', DG: MatName = 'darkGranite';
  const box = (m: MatName, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => P.box(m, x0, y0, z0, x1, y1, z1);
  // the ground (relative to lm.ground) from the record's terrain grid, the same terrain the tiles draw; the site falls
  // about 3.5 m from the road to the beach, so every part takes its own ground
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  /** the ground at a mapped feature: at its point, or under its outline's centroid */
  const fy = (f?: LocalFeature, x = 0, z = 0) => {
    const p = f?.pt ?? (f?.ring && f.ring.length >= 3 ? centroid(f.ring) : undefined);
    return p ? gy(p[0], p[1]) : gy(x, z);
  };
  const under = (ring: V2[]) => groundUnder(kit, lm, ring);
  const circle = (x: number, z: number, r: number, n = 24): V2[] => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * r, z + Math.sin((i / n) * Math.PI * 2) * r] as V2);
  const F = (id: string) => kit.feature(lm, id);
  const used = new Set<string>();
  const use = (id: string) => { used.add(id); return F(id); };
  /** paving that follows the terrain 0.1 m above it (never at ground level, so it does not fight the tiles' decals) */
  const pave = (m: MatName, ring: V2[], t = 0.1) => drape(P, m, kit, lm, ring, t, -0.5, 6);
  /** a level round plaza with its top at y + t, its drum reaching below the lowest ground under it */
  const disc = (m: MatName, x: number, z: number, r: number, y: number, t = 0.12, n = 32) => {
    const lo = Math.min(under(circle(x, z, r, 16)).lo - 0.4, y - 0.6), h = y + t - lo;
    P.add(m, flat(new THREE.CylinderGeometry(r, r, h, n)).translate(x, lo + h / 2, z));
  };
  const lamp = (x: number, z: number, y: number, h = 0.9) => {
    box(DG, x - 0.1, y - 0.3, z - 0.1, x + 0.1, y + h, z + 0.1);
    box('lamp', x - 0.14, y + h, z - 0.14, x + 0.14, y + h + 0.22, z + 0.14);
  };

  // =================================================================================== ANNA MEMORIAL
  // the ring: a circle fitted to the two mapped semicircular canopies
  const ringFs = ANNA_RING.map(use).filter((f): f is LocalFeature => !!f?.ring);
  let AC: V2 = [25.5, -59.5], rIn = 14.6, rOut = 22.4;
  if (ringFs.length) {
    const pts = ringFs.flatMap((f) => f.ring!);
    AC = fitCircle(pts).c;
    const ds = pts.map((p) => Math.hypot(p[0] - AC[0], p[1] - AC[1])).sort((a, b) => a - b);
    rIn = ds[Math.floor(ds.length * 0.1)]; rOut = ds[Math.floor(ds.length * 0.9)];
  }
  const yA = under(circle(AC[0], AC[1], rOut)).hi;   // the ring's level floor stands on the highest ground under it
  {
    // marble floor of the circle, with darker rings in its pattern
    disc(TR, AC[0], AC[1], rOut - 0.2, yA + 0.12, 0.18, 40);
    for (const r of [rIn - 2.5, rIn - 6.0]) P.add('stone', new THREE.RingGeometry(r - 0.35, r, 40).rotateX(-Math.PI / 2).translate(AC[0], yA + 0.31, AC[1]));
    // the two canopies on their mapped outlines, carried on round white columns at both edges
    for (const f of ringFs) {
      const top = yA + Math.max(5.0, f.bh ?? 5.5);
      P.add(W, prism(f.ring!, top - 0.7, top));
      P.add(TR, prism(scaleRing(f.ring!, 1.0), top - 0.85, top - 0.7));
      const angs = f.ring!.map((p) => Math.atan2(p[1] - AC[1], p[0] - AC[0]));
      // the canopy's angular extent (unwrapped round its middle)
      const mid = Math.atan2(centroid(f.ring!)[1] - AC[1], centroid(f.ring!)[0] - AC[0]);
      const rel = angs.map((a) => Math.atan2(Math.sin(a - mid), Math.cos(a - mid)));
      const a0 = Math.min(...rel) + 0.06, a1 = Math.max(...rel) - 0.06;
      for (const [r, step] of [[rIn + 0.9, 3.4], [rOut - 0.9, 4.0]] as [number, number][]) {
        const n = Math.max(3, Math.round(((a1 - a0) * r) / step));
        for (let i = 0; i <= n; i++) {
          const a = mid + a0 + ((a1 - a0) * i) / n, px = AC[0] + Math.cos(a) * r, pz = AC[1] + Math.sin(a) * r;
          P.add(W, flat(new THREE.CylinderGeometry(0.22, 0.25, top - 0.85 - yA, 8)).translate(px, yA + (top - 0.85 - yA) / 2 + 0.1, pz));
        }
      }
      // a low white balustrade along the outer edge between the columns
      const outer = f.ring!.filter((p) => Math.hypot(p[0] - AC[0], p[1] - AC[1]) > (rIn + rOut) / 2)
        .sort((p, q) => Math.atan2(Math.sin(Math.atan2(p[1] - AC[1], p[0] - AC[0]) - mid), Math.cos(Math.atan2(p[1] - AC[1], p[0] - AC[0]) - mid))
          - Math.atan2(Math.sin(Math.atan2(q[1] - AC[1], q[0] - AC[0]) - mid), Math.cos(Math.atan2(q[1] - AC[1], q[0] - AC[0]) - mid)));
      for (let i = 0; i + 1 < outer.length; i++) {
        const shrink = (p: V2): V2 => [AC[0] + (p[0] - AC[0]) * 0.96, AC[1] + (p[1] - AC[1]) * 0.96];
        balustrade(P, shrink(outer[i]), shrink(outer[i + 1]), yA + 0.3, 0.85, { mat: W, cop: TR, hole: 'stone', pitch: 0.5, t: 0.18 });
      }
    }
    // Anna's black marble tomb (mapped), its gold emblem, railing, the eternal flame and the sword pillar
    const tf = use(ANNA_TOMB);
    const tc: V2 = tf?.ring ? centroid(tf.ring) : [AC[0] + 7, AC[1]];
    const tb = tf?.ring ? bounds(tf.ring) : { x0: tc[0] - 1.6, x1: tc[0] + 1.6, z0: tc[1] - 2.2, z1: tc[1] + 2.2 };
    const ty = yA + 0.3;
    box(BK, tb.x0 + 0.2, ty, tb.z0 + 0.4, tb.x1 - 0.2, ty + 0.85, tb.z1 - 0.4);
    box('gold', tc[0] - 0.8, ty + 0.85, tc[1] - 0.8, tc[0] + 0.8, ty + 0.88, tc[1] + 0.8);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI;
      P.add('gold', new THREE.BoxGeometry(0.08, 0.03, 1.1).rotateY(a).translate(tc[0], ty + 0.9, tc[1]));
    }
    for (const [ax, az, bx, bz] of [[tb.x0 - 0.8, tb.z0 - 0.8, tb.x1 + 0.8, tb.z0 - 0.8], [tb.x0 - 0.8, tb.z1 + 0.8, tb.x1 + 0.8, tb.z1 + 0.8],
      [tb.x0 - 0.8, tb.z0 - 0.8, tb.x0 - 0.8, tb.z1 + 0.8], [tb.x1 + 0.8, tb.z0 - 0.8, tb.x1 + 0.8, tb.z1 + 0.8]] as [number, number, number, number][]) {
      P.beam('gold', [ax, az], [bx, bz], ty + 0.95, ty + 1.02, 0.06);
      const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 0.7));
      for (let i = 0; i <= n; i++) box('gold', ax + ((bx - ax) * i) / n - 0.03, ty, az + ((bz - az) * i) / n - 0.03, ax + ((bx - ax) * i) / n + 0.03, ty + 1.0, az + ((bz - az) * i) / n + 0.03);
    }
    // the eternal flame at the west end of the tomb, on a brass lamp stand
    const fx = tb.x0 - 2.3;
    P.add('gold', lathe([[0.001, 0], [0.55, 0], [0.55, 0.25], [0.2, 0.35], [0.14, 1.0], [0.5, 1.15], [0.55, 1.3], [0.001, 1.3]], 8).translate(fx, ty, tc[1]));
    P.add('lamp', flat(new THREE.ConeGeometry(0.28, 0.75, 6)).translate(fx, ty + 1.68, tc[1]));
    // the black sword pillar with its spherical lamp, just east of the tomb
    const px = tb.x1 + 1.6, ph = 18.0;
    P.add(DG, flat(new THREE.CylinderGeometry(0.9, 1.15, 1.2, 4, 1, false, Math.PI / 4)).translate(px, ty + 0.6, tc[1]));
    P.add(BK, flat(new THREE.CylinderGeometry(0.42, 0.72, ph, 4, 1, false, Math.PI / 4)).translate(px, ty + 1.2 + ph / 2, tc[1]));
    P.add('gold', flat(new THREE.CylinderGeometry(0.5, 0.42, 0.3, 8)).translate(px, ty + 1.35 + ph, tc[1]));
    P.add('lamp', new THREE.SphereGeometry(0.75, 10, 7).translate(px, ty + 2.1 + ph, tc[1]));
  }
  // the four octagonal domed kiosks (mapped)
  for (const id of KIOSKS) {
    const f = use(id);
    if (!f?.ring) continue;
    const c = centroid(f.ring), b = bounds(f.ring), r = Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2 - 0.2;
    const y0 = fy(f, c[0], c[1]);
    domedKiosk(P, c[0], y0 + 0.1, c[1], r, y0 + Math.max(6.0, f.bh ?? 6.5));
  }
  // the forecourt axis: the line through the ring centre and the midpoints of the two kiosk pairs (it runs about
  // 4 degrees off the model frame; extended to the road it meets the Anna Arch where the satellite view shows it)
  const kc = KIOSKS.map((id) => F(id)?.ring).filter((r): r is V2[] => !!r).map((r) => centroid(r)).sort((a, b) => a[0] - b[0]);
  let axA = Math.PI; // direction from the ring towards the road (angle in x-z)
  if (kc.length === 4) {
    const m1: V2 = [(kc[0][0] + kc[1][0]) / 2, (kc[0][1] + kc[1][1]) / 2], m2: V2 = [(kc[2][0] + kc[3][0]) / 2, (kc[2][1] + kc[3][1]) / 2];
    const a1 = Math.atan2(m1[1] - AC[1], m1[0] - AC[0]), a2 = Math.atan2(m2[1] - AC[1], m2[0] - AC[0]);
    axA = Math.atan2(Math.sin(a1) + Math.sin(a2), Math.cos(a1) + Math.cos(a2));
  }
  const ux = Math.cos(axA), uz = Math.sin(axA), vx = -uz, vz = ux;     // along the axis (to the road), across it
  const AP = (u: number, v: number): V2 => [AC[0] + ux * u + vx * v, AC[1] + uz * u + vz * v];
  const roadU = (() => {
    // distance along the axis from the ring centre to the park's west edge
    const ring = kit.ringLocal(lm);
    let best = 160;
    for (let i = 0; i < ring.length; i++) {
      const [ax0, az0] = ring[i], [bx0, bz0] = ring[(i + 1) % ring.length];
      const ex = bx0 - ax0, ez = bz0 - az0, den = ux * ez - uz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((ax0 - AC[0]) * ez - (az0 - AC[1]) * ex) / den, w = ((ax0 - AC[0]) * uz - (az0 - AC[1]) * ux) / den;
      if (t > 60 && w >= 0 && w <= 1) best = Math.min(best, t);
    }
    return best;
  })();
  // distance along the axis of a point, and of the two kiosk pairs
  const uOf = (p: V2) => (p[0] - AC[0]) * ux + (p[1] - AC[1]) * uz;
  const uKw = kc.length === 4 ? (uOf(kc[0]) + uOf(kc[1])) / 2 : 87.3, uKe = kc.length === 4 ? (uOf(kc[2]) + uOf(kc[3])) / 2 : 33.8;
  // the tusk arch stands on the axis 25.8 m west of the west kiosk pair (satellite view)
  const tu = uKw + 25.8;
  {
    const uIn = rOut + 1.5, uOut = roadU - 4.0;
    // the paved forecourt as the satellite view shows it against the kiosks: 40 m wide at the east kiosks, widening to
    // 56 m at the west kiosks and on to the arch, round a wedge-shaped central lawn that runs from 7 m west of the east
    // kiosks to the tusk arch (16 m wide at its east tip, 28 m at its west end); a plaza fills the rest to the arch
    const uE = uKe + 7.0, uW = tu - 2.0;
    const hw = (u: number) => (u <= uKe ? 20 : u >= uKw ? 28 : 20 + ((u - uKe) / (uKw - uKe)) * 8);
    const lw = (u: number) => 8 + ((u - uE) / (uW - uE)) * 6;
    for (const s of [-1, 1]) pave('stone', [AP(uE, s * lw(uE)), AP(uW, s * lw(uW)), AP(uW, s * 28), AP(uKw, s * 28), AP(uE, s * hw(uE))]);
    pave('stone', [AP(uW, -28), AP(uOut, -28), AP(uOut, 28), AP(uW, 28)]);
    pave('stone', [AP(uIn, -hw(uIn)), AP(uE, -hw(uE)), AP(uE, hw(uE)), AP(uIn, hw(uIn))]);
    for (let u = uE + 4; u < uW - 3; u += 6) { const [lx, lz] = AP(u, 0); lamp(lx, lz, gy(lx, lz) + 0.05, 0.75); }
    // the Anna Arch on the road edge, across the axis
    const [gx, gz] = AP(roadU - 2.2, 0);
    annaArch(P, gx, gy(gx, gz), gz, axA);
    // the elephant-tusk arch across the axis at the lawn's west end
    const [tx, tz] = AP(tu, 0), y0 = gy(tx, tz) + 0.2;
    const TP = (du: number, h: number, dv: number): V3 => { const [px, pz] = AP(tu + du, dv); return [px, y0 + h, pz]; };
    P.add(TR, new THREE.BoxGeometry(4.0, 0.95, 19.6).rotateY(-axA).translate(tx, y0 - 0.125, tz));
    for (const sgn of [-1, 1]) {
      // a great tusk springing from the outer end and curving in towards the axis, a smaller one inside it
      tube(P, 'white', bezier(TP(0, 0.3, sgn * 8.6), TP(0, 7.8, sgn * 7.9), TP(0, 9.2, sgn * 1.0), 12), [0.55, 0.12], 10);
      tube(P, 'white', bezier(TP(0, 0.3, sgn * 5.6), TP(0, 4.8, sgn * 6.4), TP(0, 5.4, sgn * 8.3), 9), [0.36, 0.09], 8);
      const [bx1, bz1] = AP(tu, sgn * 8.6);
      P.add(TR, new THREE.BoxGeometry(1.8, 0.55, 1.8).rotateY(-axA).translate(bx1, y0 + 0.62, bz1));
    }
  }
  // the two mapped statues flanking the axis on the plaza by the arch: figures on pedestals
  for (const id of ['n10316007542', 'n10316007543']) {
    const a = use(id);
    if (a?.pt) statue(P, a.pt[0], a.pt[1], fy(a, a.pt[0], a.pt[1]), Math.PI / 2, { base: 0.9, die: 1.6, fig: 2.6, stone: 'offwhite', body: 'gold', pose: 'plain' });
  }

  // =================================================================================== KALAIGNAR MEMORIAL
  {
    const sunF = use(SUN_ARCHES);
    const sc: V2 = sunF?.ring ? centroid(sunF.ring) : [96.7, -64.9];
    // the tomb court's centre lies 9.4 m west of the arches' footprint (measured on the satellite view against the
    // OSM frame); the front (larger) arch stands 3 m east of the centre, the smaller one 3.8 m behind it
    const zK = sc[1];
    const KC: V2 = [sc[0] - 9.4, zK];
    const ax = KC[0] + 3.0;
    const RC = 16.0;
    const yK = under(circle(KC[0], KC[1], RC)).hi;   // the level court stands on the highest ground under it
    // the great circle of the precinct: a paved ring path round lawns, and radial walks to the court
    // the great curve of the precinct's eastern side: a paved walk (raised a little) with its outer kerb
    {
      const n = 28, a0 = -1.75, a1 = 1.75, pts: V2[] = [];
      for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([KC[0] + Math.cos(a) * 46.5, KC[1] + Math.sin(a) * 46.5]); }
      for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; pts.push([KC[0] + Math.cos(a) * 41.5, KC[1] + Math.sin(a) * 41.5]); }
      pave('stone', pts);
      for (let i = 0; i < n; i++) {
        const a = a0 + ((a1 - a0) * (i + 0.5)) / n, bx = KC[0] + Math.cos(a) * 44, bz = KC[1] + Math.sin(a) * 44, yb = gy(bx, bz);
        if (i % 2 === 0) box(GR, bx - 0.6, yb - 0.4, bz - 0.6, bx + 0.6, yb + 0.55, bz + 0.6);
      }
    }
    for (const a of [0, Math.PI * 0.25, Math.PI * 1.75, Math.PI * 0.5, Math.PI * 1.5]) {
      const p0: V2 = [KC[0] + Math.cos(a) * (RC + 1), KC[1] + Math.sin(a) * (RC + 1)], p1: V2 = [KC[0] + Math.cos(a) * 41.5, KC[1] + Math.sin(a) * 41.5];
      const w = 4;
      const nx = -Math.sin(a) * (w / 2), nz = Math.cos(a) * (w / 2);
      pave('stone', [[p0[0] + nx, p0[1] + nz], [p1[0] + nx, p1[1] + nz], [p1[0] - nx, p1[1] - nz], [p0[0] - nx, p0[1] - nz]]);
    }
    // the raised circular tomb court: a granite drum, a marble top, a low balustrade and steps on the west
    disc(GR, KC[0], KC[1], RC, yK + 0.9, 0.0, 40);
    disc(TR, KC[0], KC[1], RC - 0.25, yK + 0.9, 0.12, 40);
    P.add('stone', new THREE.RingGeometry(6.5, 7.0, 32).rotateX(-Math.PI / 2).translate(KC[0], yK + 1.04, KC[1]));
    for (let i = 0; i < 28; i++) {
      const a0 = (i / 28) * Math.PI * 2, a1 = ((i + 1) / 28) * Math.PI * 2, am = (a0 + a1) / 2;
      if (Math.cos(am) < -0.93) continue; // the opening for the steps on the west
      const r = RC - 0.4;
      balustrade(P, [KC[0] + Math.cos(a0) * r, KC[1] + Math.sin(a0) * r], [KC[0] + Math.cos(a1) * r, KC[1] + Math.sin(a1) * r], yK + 1.02, 0.8, { mat: W, cop: TR, hole: 'stone', pitch: 0.5, t: 0.18 });
    }
    {
      // steps up to the court on the west, from the ground at their foot to the court's top
      const ys = gy(KC[0] - RC - 2.0, KC[1]), rise = (yK + 0.9 - ys) / 5;
      for (let i = 0; i < 5; i++) box(GR, KC[0] - RC - 0.45 * (5 - i), ys - 0.5, KC[1] - 4.5, KC[0] - RC + 1.5, ys + rise * (i + 1), KC[1] + 4.5);
    }
    // the pair of semicircular arches (the Rising Sun) on their mapped footprint, the front one the larger
    const yc = yK + 1.02;
    archBand(P, W, ax, yc, zK, Math.PI / 2, 14.8, 12.4, 1.6, 1.7, { seg: 22 });
    archBand(P, W, ax + 3.8, yc, zK, Math.PI / 2, 10.0, 8.6, 1.3, 1.4, { seg: 18 });
    // the semicircular marble wall behind them, carved with his silhouette (it glows at night)
    {
      const n = 14, rW = 6.2, h = 5.2;
      for (let i = 0; i < n; i++) {
        const a0 = -Math.PI / 2 + (i / n) * Math.PI, a1 = -Math.PI / 2 + ((i + 1) / n) * Math.PI;
        const c: V2 = [ax + 3.0, zK];
        const p0: V3 = [c[0] + Math.cos(a0) * rW, yc, c[1] + Math.sin(a0) * rW], p1: V3 = [c[0] + Math.cos(a1) * rW, yc, c[1] + Math.sin(a1) * rW];
        T.quad(TR, p0, p1, [p1[0], yc + h, p1[2]], [p0[0], yc + h, p0[2]], [-Math.cos((a0 + a1) / 2), 0, -Math.sin((a0 + a1) / 2)], true);
      }
      // the silhouette panel: a lit relief on the wall's inner face, on the axis
      const s = new THREE.Shape([[-1.1, 0], [1.1, 0], [1.0, 1.6], [0.55, 2.1], [0.6, 2.9], [0.3, 3.4], [-0.3, 3.4], [-0.6, 2.9], [-0.55, 2.1], [-1.0, 1.6]].map(([a, b]) => new THREE.Vector2(a, b)));
      P.add('sign', new THREE.ShapeGeometry(s, 1).rotateY(-Math.PI / 2).translate(ax + 3.0 + 6.2 - 0.25, yc + 0.8, zK));
    }
    // his black tomb in front of the arches, with a gold pattern and a railing
    box(BK, ax - 7.6, yc, zK - 1.3, ax - 4.8, yc + 0.7, zK + 1.3);
    box('gold', ax - 7.3, yc + 0.7, zK - 1.0, ax - 5.1, yc + 0.73, zK + 1.0);
    P.add('stone', new THREE.RingGeometry(3.2, 3.6, 24).rotateX(-Math.PI / 2).scale(1.4, 1, 1).translate(ax - 6.2, yc + 0.02, zK));
    // curved glass roofs of the museum below, round the court's eastern side
    for (const s of [-1, 1]) {
      const n = 10, a0 = s * 0.42, a1 = s * 1.38, r0 = RC + 0.5, r1 = RC + 3.6;
      for (let i = 0; i < n; i++) {
        const t0 = a0 + ((a1 - a0) * i) / n, t1 = a0 + ((a1 - a0) * (i + 1)) / n;
        const A: V3 = [KC[0] + Math.cos(t0) * r0, yK + 2.6, KC[1] + Math.sin(t0) * r0], B: V3 = [KC[0] + Math.cos(t1) * r0, yK + 2.6, KC[1] + Math.sin(t1) * r0];
        const C: V3 = [KC[0] + Math.cos(t1) * r1, yK + 1.1, KC[1] + Math.sin(t1) * r1], D: V3 = [KC[0] + Math.cos(t0) * r1, yK + 1.1, KC[1] + Math.sin(t0) * r1];
        T.quad('glassBlue', A, B, C, D, [Math.cos((t0 + t1) / 2), 1.5, Math.sin((t0 + t1) / 2)], true);
        P.add(W, new THREE.BoxGeometry(0.12, 0.12, Math.hypot(C[0] - B[0], C[2] - B[2]) + 0.2).rotateX(Math.atan2(1.5, r1 - r0))
          .rotateY(-t1 + Math.PI / 2).translate((B[0] + C[0]) / 2, (B[1] + C[1]) / 2 + 0.05, (B[2] + C[2]) / 2));
      }
      // low white curbs carrying the glass
      for (const r of [RC + 0.4, RC + 3.7]) {
        const n2 = 10;
        for (let i = 0; i < n2; i++) {
          const t0 = a0 + ((a1 - a0) * i) / n2, t1 = a0 + ((a1 - a0) * (i + 1)) / n2;
          const q0: V2 = [KC[0] + Math.cos(t0) * r, KC[1] + Math.sin(t0) * r], q1: V2 = [KC[0] + Math.cos(t1) * r, KC[1] + Math.sin(t1) * r];
          P.beam(W, q0, q1, Math.min(gy(...q0), gy(...q1)) - 0.5, yK + (r < RC + 1 ? 2.6 : 1.1), 0.3);
        }
      }
    }
    // the two fans of white arch ribs with their teardrop pools, either side of the axis (illustrated)
    for (const s of [-1, 1]) {
      // (fan centres and radii measured on the satellite view: 28 m west of the court centre, 31.7 m off the axis)
      const fc: V2 = [KC[0] - 28.0, zK + s * 31.7];
      const n = 13, rr0 = 12.5, rr1 = 20.0;
      for (let i = 0; i < n; i++) {
        // the ribs stand round the half circle away from the axis, each a tall arch in its radial plane
        const a = (s > 0 ? 0 : Math.PI) + ((i + 0.5) / n) * Math.PI;
        const dx = Math.cos(a), dz = Math.sin(a), rm = (rr0 + rr1) / 2;
        const rx = fc[0] + dx * rm, rz = fc[1] + dz * rm;
        archBand(P, W, rx, Math.min(gy(fc[0] + dx * rr0, fc[1] + dz * rr0), gy(fc[0] + dx * rr1, fc[1] + dz * rr1)) + 0.05, rz,
          Math.atan2(-dz, dx) + Math.PI / 2, (rr1 - rr0) / 2, 7.0, 0.55, 0.6, { shape: 'para', seg: 12 });
      }
      // the paved half circle under the ribs
      {
        const pts2: V2[] = [];
        for (let i = 0; i <= 16; i++) { const a = (s > 0 ? 0 : Math.PI) + (i / 16) * Math.PI; pts2.push([fc[0] + Math.cos(a) * (rr1 + 1.0), fc[1] + Math.sin(a) * (rr1 + 1.0)]); }
        pave('stone', pts2);
      }
      // the teardrop pool in the fan's lap, towards the axis: a rim with water inside, raised a little
      const pc: V2 = [fc[0] - 5.0, fc[1] - s * 2.5], pts: V2[] = [];
      for (let i = 0; i < 20; i++) {
        // round at the west end, drawn out to a point towards the east
        const t = (i / 20) * Math.PI * 2, r = 3.0 + 3.4 * (0.5 - 0.5 * Math.cos(t)) ** 1.5;
        pts.push([pc[0] - Math.cos(t) * r * 1.25 + 2.5, pc[1] + Math.sin(t) * (3.4 - 1.8 * (0.5 - 0.5 * Math.cos(t)))]);
      }
      const gp = under(pts), yF = gp.hi;
      P.add('stone', prism(pts, gp.lo - 0.5, yF + 0.45));
      P.add('water', prism(scaleRing(pts, 0.9), yF + 0.45, yF + 0.47));
      P.add(W, flat(new THREE.ConeGeometry(0.25, 1.6, 6)).translate(pc[0] - 2.0, yF + 1.25, pc[1]));
    }
    // the seated Kalaignar, writing, between the Anna ring and the court: where the satellite view shows him, 31.1 m
    // along +x and 2.4 m along -z from the ring's centre (the satellite footprint KAL_STATUE lies 5 m west of him and nothing
    // stands on it in today's imagery, so it is not built)
    use(KAL_STATUE);
    {
      const c: V2 = [AC[0] + 31.1, AC[1] - 2.4], y0 = gy(c[0], c[1]);
      box(GR, c[0] - 2.6, y0 - 0.5, c[1] - 2.6, c[0] + 2.6, y0 + 0.45, c[1] + 2.6);
      box(TR, c[0] - 1.4, y0 + 0.45, c[1] - 1.4, c[0] + 1.4, y0 + 1.75, c[1] + 1.4);
      seatedFigure(P, 'copper', c[0], y0 + 1.75, c[1], -Math.PI / 2, 2.4);
    }
    // the glass pavilion over the stair down to Kalaignar Ulagam, south of the court, where the satellite view shows
    // its glass roof, 5 by 9.5 m (72.7 m along +x and 30.4 m along +z from the Anna ring's centre; the footprint
    // MUSEUM_ENTRY, about 20 m west of it, is open paving today and is not built)
    use(MUSEUM_ENTRY);
    {
      const c: V2 = [AC[0] + 72.7, AC[1] + 30.4];
      const ring: V2[] = [[c[0] - 2.6, c[1] - 4.8], [c[0] + 2.6, c[1] - 4.8], [c[0] + 2.6, c[1] + 4.8], [c[0] - 2.6, c[1] + 4.8]], g = under(ring);
      glassPavilion(P, T, ring, g.mid, 3.6, g.lo - 0.8);
    }
    // clipped hedges curving round the lawns between the ring, the statue and the court, with beds of flowers inside the
    // two long ones (placed from the satellite view relative to the ring; kept clear of the court)
    {
      const R = (x: number, z: number): V2 => [AC[0] + x, AC[1] + z];
      const clear = (l: V2[]) => l.filter(([x, z]) => Math.hypot(x - KC[0], z - KC[1]) > RC + 1.5);
      const long1 = curve(R(30.1, -17.9), R(35.0, -27.5), R(42.0, -30.0), 6), long2 = curve(R(32.3, 16.8), R(35.4, 21.5), R(39.9, 23.1), 5);
      for (const l of [long1, long2, [R(42.5, -16.6), R(50.4, -11.9)], [R(44.4, 11.4), R(49.5, 4.9)], [R(32.4, 11.5), R(39.3, 9.0)]]) {
        const k = clear(l);
        if (k.length >= 2) hedge(T, 'green', kit, lm, k, 0.9, 1.4);
      }
      bed(P, 'templeRed', kit, lm, band(curve(R(31.2, -16.4), R(35.8, -25.4), R(42.3, -28.2), 6), 1.4), 0.42);
      bed(P, 'paintPink', kit, lm, band(curve(R(33.4, 15.2), R(36.0, 19.5), R(40.4, 21.2), 5), 1.4), 0.42);
    }
  }

  // =================================================================================== M.G.R. MEMORIAL
  const lotus = LOTUS.map(use).filter((f): f is LocalFeature => !!f?.ring);
  const mp = F('n5694124024')?.pt ?? [35.4, 76.1];
  let LC: V2 = [mp[0], mp[1]];
  if (lotus.length >= 5) {
    // the lotus centre: where the ribs' radial lines meet, near the memorial point
    const cs = lotus.map((f) => centroid(f.ring!));
    LC = fitCircle(cs).c;
  }
  const gM = under(circle(LC[0], LC[1], 17.2)), yM = gM.hi;   // the level lotus floor on the highest ground under it
  {
    // patterned granite floor, the tomb, the flame and the sword pillar with its lamp
    // the checkered granite floor of the lotus enclosure (about 17 m across, as on the satellite view)
    disc(DG, LC[0], LC[1], 16.8, yM + 0.1, 0.15, 40);
    for (const r of [5.0, 10.0, 15.0]) P.add('stone', new THREE.RingGeometry(r - 0.8, r, 40).rotateX(-Math.PI / 2).translate(LC[0], yM + 0.26, LC[1]));
    P.add(GR, flat(new THREE.CylinderGeometry(17.2, 17.2, yM + 0.28 - (gM.lo - 0.4), 40, 1, true)).translate(LC[0], (yM + 0.28 + gM.lo - 0.4) / 2, LC[1]));
    box(BK, LC[0] - 1.9, yM + 0.25, LC[1] - 1.3, LC[0] + 1.9, yM + 1.05, LC[1] + 1.3);
    box('gold', LC[0] - 1.5, yM + 1.05, LC[1] - 0.9, LC[0] + 1.5, yM + 1.08, LC[1] + 0.9);
    P.add('gold', lathe([[0.001, 0], [0.5, 0], [0.5, 0.22], [0.18, 0.32], [0.13, 0.9], [0.45, 1.05], [0.5, 1.2], [0.001, 1.2]], 8).translate(LC[0] - 3.6, yM + 0.25, LC[1]));
    P.add('lamp', flat(new THREE.ConeGeometry(0.26, 0.7, 6)).translate(LC[0] - 3.6, yM + 1.8, LC[1]));
    const px = LC[0] + 3.4, ph = 15.0;
    P.add(DG, flat(new THREE.CylinderGeometry(0.85, 1.05, 1.0, 4, 1, false, Math.PI / 4)).translate(px, yM + 0.75, LC[1]));
    P.add(BK, flat(new THREE.CylinderGeometry(0.38, 0.62, ph, 4, 1, false, Math.PI / 4)).translate(px, yM + 1.25 + ph / 2, LC[1]));
    P.add('lamp', new THREE.SphereGeometry(0.65, 10, 7).translate(px, yM + 1.25 + ph + 0.6, LC[1]));
    // the ten white petal ribs, each on its mapped footprint and to its mapped height
    // the ten petals are equal; their Google 2.5D heights scatter (4.6 to 10 m), so they all take the upper quartile
    const hs = lotus.map((f) => f.bh ?? 8).sort((a, b) => a - b), hP = Math.max(6.5, hs[Math.floor(hs.length * 0.75)]);
    for (const f of lotus) {
      const c = centroid(f.ring!), b = f.ring!;
      const dist = b.map((p) => Math.hypot(p[0] - LC[0], p[1] - LC[1]));
      const r0 = Math.max(...dist) - 0.3, r1 = Math.max(2.5, Math.min(...dist) - 1.5);
      const dir = Math.atan2(c[1] - LC[1], c[0] - LC[0]);
      petalRib(P, W, LC[0], yM + 0.2, LC[1], dir, r0, r1, hP, 1.25, 0.55, 0.4);
    }
  }
  // the long pond and the square pond (water from the tiles): granite rims, fountain jets
  const ponds = ['w1137581564', 'w1137581556'].map(use).filter((f): f is LocalFeature => !!f?.ring);
  for (const f of ponds) {
    const r = f.ring!, y0 = fy(f, centroid(r)[0], centroid(r)[1]);
    // granite rims standing 0.4 m above the ground at each corner (the pond sits on the slope)
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      T.slab(GR, a, b, gy(...a) - 0.6, gy(...b) - 0.6, 0.6, 1.0);
    }
    const b = bounds(r), long = b.x1 - b.x0 > 2 * (b.z1 - b.z0);
    const jets = long ? 9 : 1;
    for (let k = 0; k < jets; k++) {
      const jx = long ? b.x0 + ((k + 0.5) / jets) * (b.x1 - b.x0) : (b.x0 + b.x1) / 2, jz = (b.z0 + b.z1) / 2;
      P.add(W, flat(new THREE.ConeGeometry(long ? 0.16 : 0.5, long ? 1.4 : 3.2, 6)).translate(jx, gy(jx, jz) + (long ? 0.7 : 1.6), jz));
    }
    if (!long) {
      // a small central fountain bowl in the square pond
      P.add(TR, lathe([[0.001, 0], [0.6, 0], [0.35, 0.9], [1.8, 1.2], [1.9, 1.45], [0.001, 1.4]], 12).translate((b.x0 + b.x1) / 2, y0 - 0.2, (b.z0 + b.z1) / 2));
    }
  }
  // the statues of M.G.R. and Jayalalithaa beside the square pond
  for (const [id, pose] of [['n10603959171', 'raised'], ['n10603959170', 'plain']] as [string, 'raised' | 'plain'][]) {
    const f = use(id);
    if (f?.pt) statue(P, f.pt[0], f.pt[1], fy(f, f.pt[0], f.pt[1]), -Math.PI / 2, { base: 1.0, die: 1.8, fig: 3.0, stone: 'offwhite', body: 'gold', pose });
  }
  // the M.G.R. axis, measured on the satellite view against the two mapped ponds (whose water is the tiles'): the paved
  // entrance and the plaza round the square pond, the walks either side of the long pond with a row of clipped
  // topiary along each outer edge, and the paved rings round the lotus, raised a step so they never meet the walks
  const sqF = F('w1137581556'), lgF = F('w1137581564');
  const sqB = sqF?.ring ? bounds(sqF.ring) : { x0: -91.4, x1: -76.7, z0: 65.5, z1: 84.1 };
  const lgB = lgF?.ring ? bounds(lgF.ring) : { x0: -54.4, x1: 9.3, z0: 72.8, z1: 76.9 };
  const zP = (lgB.z0 + lgB.z1) / 2;   // the ponds' axis
  {
    const x0 = Math.min(...kit.ringLocal(lm).filter((p) => p[1] > 0).map((p) => p[0])) + 3.0;
    const rim = 0.3, wz = 10.6;
    const px0 = sqB.x0 - 20.6, px1 = sqB.x1 + 20.7, pz0 = zP - 22.5, pz1 = zP + 22.5;
    const a = sqB.x0 - rim, b = sqB.x1 + rim, c = sqB.z0 - rim, d = sqB.z1 + rim;
    // the entrance, 23 m wide, from the arch to the plaza; the plaza (56 by 45 m) in four parts round the pond, its
    // west corners cut back to the lawns
    pave('stone', [[x0 + 1.0, zP - 11.5], [px0, zP - 11.5], [px0, zP + 11.5], [x0 + 1.0, zP + 11.5]]);
    pave('stone', [[px0, zP - 15], [px0 + 10.6, pz0], [a, pz0], [a, pz1], [px0 + 14.6, pz1], [px0, zP + 11.5]]);
    pave('stone', [[b, pz0], [px1, pz0], [px1, pz1], [b, pz1]]);
    pave('stone', [[a, pz0], [b, pz0], [b, c], [a, c]]);
    pave('stone', [[a, d], [b, d], [b, pz1], [a, pz1]]);
    // the walks either side of the long pond (10.3 m wide), and its paved west end
    pave('stone', [[px1, lgB.z0 - wz], [lgB.x1 + rim, lgB.z0 - wz], [lgB.x1 + rim, lgB.z0 - rim], [px1, lgB.z0 - rim]]);
    pave('stone', [[px1, lgB.z1 + rim], [lgB.x1 + rim, lgB.z1 + rim], [lgB.x1 + rim, lgB.z1 + wz], [px1, lgB.z1 + wz]]);
    pave('stone', [[px1, lgB.z0 - rim], [lgB.x0 - rim, lgB.z0 - rim], [lgB.x0 - rim, lgB.z1 + rim], [px1, lgB.z1 + rim]]);
    // the rings round the lotus, from its floor out to 30.5 m, 8 cm above the walks
    for (let k = 0; k < 8; k++) pave('stone', sector(LC, 16.9, 30.5, (k / 8) * Math.PI * 2, ((k + 1) / 8) * Math.PI * 2, 6), 0.18);
    // the topiary rows, about every 5 m
    const tp: V2[] = [];
    for (let x = lgB.x0 + 2.5; x <= lgB.x1 - 2; x += 5.2) tp.push([x, lgB.z0 - 9.8], [x, lgB.z1 + 9.8]);
    topiary(P, 'green', kit, lm, tp, 0.75);
    // lamp posts along both walks by the pond, and round the lotus
    for (let x = lgB.x0 + 3; x < lgB.x1 - 2; x += 9) for (const z of [lgB.z0 - 1.6, lgB.z1 + 1.6]) lamp(x, z, gy(x, z) + 0.05, 2.6);
    for (let k = 0; k < 12; k++) {
      const an = (k / 12) * Math.PI * 2 + Math.PI / 12;
      const lx = LC[0] + Math.cos(an) * 18.2, lz = LC[1] + Math.sin(an) * 18.2;
      lamp(lx, lz, gy(lx, lz) + 0.05, 2.6);
    }
    // the Two Leaves arch and the Pegasus at the entrance, on the ponds' axis 3.2 m inside the mapped park outline
    // (satellite view, measured against the square pond)
    twoLeaves(P, x0 + 3.2, gy(x0 + 3.2, zP), zP);
  }
  // the M.G.R. museum and its porch roof
  const mm = use(MGR_MUSEUM);
  if (mm?.ring) { const g = under(mm.ring); pavilion(P, mm.ring, g.mid, Math.max(3.7, mm.bh ?? 3.7), { open: true, base: g.lo - 0.8 }); }
  const porch = use(MGR_PORCH);
  if (porch?.ring) canopy(P, porch.ring, fy(porch), fy(porch) + (porch.bh ?? 4.4), { inset: 0.4, spacing: 2.5 });
  // the two long shelters: white canopies on columns along their mapped outlines
  for (const id of SHELTERS) {
    const f = use(id);
    // (the roofs follow the ground along their 110 m, which falls about 1.5 m towards the sea)
    if (f?.ring) canopy(P, f.ring, fy(f), 0, { inset: 1.2, spacing: 6.0, at: gy, h: Math.max(4.2, f.bh ?? 5) });
  }

  // =================================================================================== THE PHOENIX
  {
    const pf = use(PHOENIX);
    const pp = F('n9904715181')?.pt ?? (pf?.ring ? centroid(pf.ring) : [86.7, 76.0]);
    const c: V2 = [pp[0], pp[1]];
    const H = Math.max(14.5, (pf?.bh ?? 12.9) + 2.0);
    // the paved oval it stands in, between the two museums (satellite view), with two crescent lawns on the approach
    // side, each raised a little, edged by a clipped hedge and lined with flowers on the side towards the bird
    {
      const pl: V2[] = [];
      for (let i = 0; i < 36; i++) { const t = (i / 36) * Math.PI * 2; pl.push([c[0] - 2 + Math.cos(t) * 25, c[1] + Math.sin(t) * 29.5]); }
      pave('stone', pl);
      // (the crescents lie 20 to 29.5 m from the memorial point, from 207 to 265 degrees and their mirror across the
      // approach, 95 to 153 degrees, measured on the satellite view)
      const d = Math.PI / 180;
      for (const [a0, a1, flower] of [[207 * d, 265 * d, 'paintPink'], [95 * d, 153 * d, 'paintYellow']] as [number, number, MatName][]) {
        const ring = sector(c, 20.0, 29.5, a0, a1, 12);
        bed(P, 'grass', kit, lm, ring, 0.22);
        hedge(T, 'green', kit, lm, ring, 0.55, 0.6, true);
        bed(P, flower, kit, lm, sector(c, 20.8, 22.1, a0 + 0.04, a1 - 0.04, 12), 0.36);
      }
    }
    // the raised oval platform and steps on the approach (west), a dark granite enclosure wall round the tomb
    const ov: V2[] = [];
    for (let i = 0; i < 28; i++) { const t = (i / 28) * Math.PI * 2; ov.push([c[0] + Math.cos(t) * 10.5, c[1] + Math.sin(t) * 7.5]); }
    const gP = under(ov), y0 = gP.hi;   // the level platform on the highest ground under it
    P.add(GR, prism(ov, gP.lo - 0.6, y0 + 0.9));
    P.add(TR, prism(scaleRing(ov, 0.97), y0 + 0.9, y0 + 1.0));
    {
      const ys = gy(c[0] - 12.0, c[1]), rise = (y0 + 0.9 - ys) / 4;
      for (let i = 0; i < 4; i++) box(GR, c[0] - 10.5 - 0.45 * (4 - i), ys - 0.5, c[1] - 3.0, c[0] - 9.5, ys + rise * (i + 1), c[1] + 3.0);
    }
    const encl: V2[] = scaleRing(ov, 0.62);
    for (let i = 0; i < encl.length; i++) if (encl[i][0] > c[0] - 4) P.beam(DG, encl[i], encl[(i + 1) % encl.length], y0 + 1.0, y0 + 1.9, 0.35);
    box(BK, c[0] - 1.6, y0 + 1.0, c[1] - 1.0, c[0] + 1.4, y0 + 1.6, c[1] + 1.0);
    // each half of the bird is one blade: the fin rising to a sharp point beside the central slit over the tomb, its
    // outer edge falling into the long wing, which tapers to a point and is pierced by three openings
    for (const s of [-1, 1]) {
      const prof: [number, number][] = [[0.45, 0], [0.75, H - 2.4], [1.35, H - 1.0], [3.0, H - 2.8], [5.2, H - 4.4], [8.0, H - 5.1],
        [12.0, H - 5.4], [16.5, H - 5.6], [20.2, H - 5.0], [17.8, H - 6.1], [13.0, H - 7.6], [8.6, H - 9.6], [5.2, H - 11.8],
        [2.6, H - 13.6], [1.3, 0.3]];
      const blade = new THREE.Shape(prof.map(([u, v]) => new THREE.Vector2(u, v)));
      for (const [u0, u1, v0, v1] of [[3.6, 6.4, H - 9.0, H - 5.6], [8.8, 11.3, H - 8.0, H - 5.9], [13.0, 15.0, H - 7.0, H - 5.9]]) {
        const hp = new THREE.Path();
        hp.moveTo(u0, v0 + 0.5); hp.lineTo(u1 - 0.4, v0); hp.lineTo(u1, v1 - 0.4); hp.lineTo(u0 + 0.5, v1); hp.closePath();
        blade.holes.push(hp);
      }
      const g = new THREE.ExtrudeGeometry(blade, { depth: 1.5, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.75);
      // shape u runs out along the span (+-z), v is up; the wing is swept back towards the sea
      g.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2);
      g.rotateY(s * 0.28);
      g.translate(c[0], y0 + 1.0, c[1]);
      P.add(W, flat(g));
      // the fin's depth: a narrow wedge behind the blade's inner part, so the fins read as solid from the side
      const A: V3 = [c[0] - 0.7, y0 + 1.0, c[1] + s * 0.5], B: V3 = [c[0] + 2.6, y0 + 1.0, c[1] + s * 0.5], C: V3 = [c[0] + 2.2, y0 + 1.0, c[1] + s * 3.6];
      const Pk: V3 = [c[0] + 0.25, y0 + 1.0 + H - 1.6, c[1] + s * 1.3];
      T.triF(W, A, B, Pk, [0, 0.1, -s], true);
      T.triF(W, B, C, Pk, [1, 0.3, 0.2 * s], true);
    }
    // two granite lions guarding the approach
    for (const s of [-1, 1]) lion(P, GR, GR, c[0] - 13.5, gy(c[0] - 13.5, c[1] + s * 4.2), c[1] + s * 4.2, Math.PI / 2, 2.2);
  }
  // the Amma Museum and the Knowledge Park: flat wing-shaped roofs with oval skylights over glass walls
  for (const id of [AMMA_MUSEUM, KNOWLEDGE_PARK]) {
    const f = use(id);
    if (!f?.ring) continue;
    const r = f.ring, c = centroid(r), gB = under(r), y0 = gB.mid, top = y0 + Math.max(6.5, f.bh ?? 8);
    const edge = Math.min(top, y0 + 7.4);
    // one thick white roof slab on the mapped outline, its edge rounded by a slightly smaller upper layer
    P.add(W, prism(r, edge - 1.3, edge - 0.25));
    P.add(W, prism(insetRing(r, 0.45), edge - 0.25, edge));
    // glass walls set back under the roof, and the skylights
    P.add('windowLit', prism(insetRing(r, 3.2), gB.lo - 0.5, edge - 1.3));
    const b = bounds(r), n = 5;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, sx = b.x0 + (b.x1 - b.x0) * (0.18 + 0.64 * t), sz = c[1] + Math.sin(i * 1.7) * (b.z1 - b.z0) * 0.12;
      const ring: V2[] = [];
      for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; ring.push([sx + Math.cos(a) * 2.4, sz + Math.sin(a) * 1.3]); }
      P.add('glass', prism(ring, edge, edge + 0.06));
    }
  }

  // =================================================================================== everything else mapped
  const G = new Grove(kit, lm, 23);
  for (const f of kit.features(lm, ['building', 'footprint', 'roof'])) {
    if (used.has(f.id) || !f.ring || f.ring.length < 3 || OPEN.includes(f.id)) continue;
    const b = bounds(f.ring), gB = under(f.ring), y0 = gB.mid;
    const h = Math.max(2.6, f.bh ?? (f.lv ? f.lv * 3.4 : 4));
    if (CROWNS.includes(f.id)) {
      // a row of trees along a strip of crowns, one or two on a compact one, to the crowns' 2.5D height
      const w = Math.min(b.x1 - b.x0, b.z1 - b.z0), r = THREE.MathUtils.clamp(w / 2 + 1.2, 3, 4.5);
      for (const [x, z] of scatter(f.ring, r * 3)) G.tree(x, z, r, THREE.MathUtils.clamp(f.bh ?? 7, 5, 11));
      continue;
    }
    if (POND_SHELTERS.includes(f.id)) {
      // flat white roofs on posts; the south-west one also stands for its unmapped twin across the ponds' axis
      canopy(P, f.ring, y0, y0 + 3.6, { inset: 0.35, spacing: 2.6, at: gy });
      if (f.id === POND_SHELTERS[2]) {
        const m = f.ring.map(([x, z]) => [x, 2 * zP - z] as V2).reverse(), g = under(m);
        canopy(P, m, g.mid, g.mid + 3.6, { inset: 0.35, spacing: 2.6, at: gy });
      }
      continue;
    }
    pavilion(P, f.ring, y0, h, { base: gB.lo - 0.8 });
  }

  // =================================================================================== PLANTING (illustrated)
  // The real planting, kept sparse: every palm and tree placed one by one from the satellite view (measured against
  // the nearest mapped kiosks, ponds and outlines), the hedges, topiary and beds from it and from photographs. None of
  // it is mapped, and the species, heights and flowers are illustrated.
  // Anna: palm groves on the lawns north of the forecourt, and the row along the promenade south of it
  for (const [x, z] of [[-84.9, -101.2], [-81.8, -92.2], [-76.4, -94.4], [-72.3, -103.8], [-53.0, -99.6], [-49.4, -94.5],
    [-28.3, -95.8], [-23.6, -94.8], [-18.7, -99.1], [-10.3, -96.0], [-5.6, -97.9], [0.0, -99.4], [-0.6, -104.5], [-15.0, -85.0],
    [-3.6, -87.2], [0.5, -83.0], [5.2, -90.9], [9.3, -92.7], [15.4, -101.1], [17.5, -92.6],
    [-44.7, -14.3], [-35.1, -15.3], [-26.8, -15.1], [-18.0, -15.9], [-7.6, -16.3], [1.2, -17.1]] as V2[]) G.palm(x, z);
  // Anna: the two great trees on the lawn's west end behind the tusks, one in the plaza by the arch, four on the north lawn
  for (const [x, z, r] of [[-75, -59, 8], [-65, -47, 7], [-103.5, -31, 6.5], [-78.8, -115.5, 6], [-71.4, -109.9, 5],
    [-114.6, -108.6, 7], [-105.3, -98.9, 6]] as [number, number, number][]) G.tree(x, z, r);
  // M.G.R.: the grove north of the entrance plaza, trees on the lawns south-west of it and at both ends of the long pond
  for (const [x, z, r] of [[-109.3, 31.7, 8], [-89.6, 32.6, 8], [-78.0, 37.0, 7], [-94.4, 48.9, 7], [-114.0, 57.0, 6],
    [-110.7, 90.6, 6], [-97.2, 108.1, 6], [-78.5, 110.8, 5], [-50.2, 105.1, 6], [3.0, 53.9, 6], [8.0, 92.0, 6], [53.1, 12.5, 4]] as [number, number, number][]) G.tree(x, z, r);
  // M.G.R.: palms on the lawns either side of the long pond and round the museum
  for (const [x, z] of [[-56.3, 45.1], [-45.7, 45.4], [-34.4, 48.5], [-20.7, 49.4], [6.9, 40.8], [15.7, 43.1], [24.9, 43.7],
    [-47.5, 102.9], [-38.0, 98.9], [-30.1, 111.9], [-21.4, 99.2], [-11.2, 98.0], [12.8, 97.9], [-27.9, 15.3], [-17.0, 17.0], [27.4, 8.5]] as V2[]) G.palm(x, z);
  // the lotus: four planted crescents round it (gaps on the axis and across it), each with a clipped hedge on its
  // inner edge, a bed of shrubs, a border of flowers on its outer edge and five palms
  for (let q = 0; q < 4; q++) {
    const a0 = (q * Math.PI) / 2 + 0.2, a1 = ((q + 1) * Math.PI) / 2 - 0.2;
    bed(P, 'green', kit, lm, sector(LC, 19.8, 26.3, a0, a1, 10), 0.5);
    hedge(T, 'green', kit, lm, arc(LC, 19.4, a0, a1, 10), 0.85, 0.8);
    bed(P, q % 2 ? 'paintYellow' : 'paintPink', kit, lm, sector(LC, 26.4, 27.5, a0, a1, 10), 0.4);
    for (let i = 0; i < 5; i++) {
      const an = a0 + ((i + 0.5) / 5) * (a1 - a0), r = i % 2 ? 24.4 : 21.8;
      G.palm(LC[0] + Math.cos(an) * r, LC[1] + Math.sin(an) * r, 6.5 + (i % 3) * 1.2, 2.5);
    }
  }
  // the Phoenix: small trees between it and the two museums
  {
    const pp = F('n9904715181')?.pt ?? [86.7, 76.0];
    for (const [x, z] of [[-8.4, -30.5], [2.2, -28.6], [-7.7, 27.2], [1.2, 26.4]]) G.tree(pp[0] + x, pp[1] + z, 3.2, 6.8);
  }

  T.flush(P);
  const meshes = P.build(group);
  for (const [name, k] of [['white', 0.5], ['offwhite', 0.42], ['gold', 0.35], ['copper', 0.3]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);
  G.build(group);

  return {
    group,
    notes: 'The Anna ring canopies, kiosks, lotus ribs, Phoenix, museums, shelters, ponds and statues stand on their OSM outlines, and '
      + 'the satellite footprints at their Google 2.5D heights where today\'s imagery shows them built (the 12.2 m one carries the Rising Sun '
      + 'arches). The forecourt, the tusk and Anna arches, the Two Leaves, the M.G.R. plaza and walks, the Kalaignar court, fans, statue '
      + 'and museum entry are placed from the satellite view; the sculpture, paving finish and most proportions are illustrated. The '
      + 'planting (palms, shade trees, hedges, topiary and flower beds) is illustrated, each tree placed where the satellite view shows one.',
  };
}

/** The Anna Arch: a triumphal arch across the axis (whose direction to the road is ang), centred at (cx, cz). */
function annaArch(P0: Parts, cx: number, y0: number, cz: number, ang: number) {
  // built in a local frame (x towards the road side face, z across) and turned into place
  const P = new Parts(P0.kit);
  const x = -2.1, zc = 0;
  const C: MatName = 'cream', TR: MatName = 'offwhite', d = 4.2, W2 = 12.2, H = 13.2;
  const box = (m: MatName, x0: number, y00: number, z0: number, x1: number, y1: number, z1: number) => P.box(m, x0, y00, z0, x1, y1, z1);
  // the piers and spandrels: a solid block with the three openings cut as separate parts
  const piers: [number, number][] = [[-W2, -7.4], [-5.9, -4.1], [4.1, 5.9], [7.4, W2]];
  for (const [z0, z1] of piers) box(C, x, y0 - 1.0, zc + z0, x + d, y0 + 9.2, zc + z1);
  // the side arches (2.6 m wide, springing at 4.4 m) and the great arch (8.2 m, springing at 5.2 m)
  for (const [za, zb, spring] of [[-7.4, -5.9, 4.4], [5.9, 7.4, 4.4], [-4.1, 4.1, 5.2]] as [number, number, number][]) {
    const hw = (zb - za) / 2, zm = zc + (za + zb) / 2;
    const s = new THREE.Shape();
    s.moveTo(-hw, spring);
    for (let i = 0; i <= 12; i++) { const t = Math.PI - (i / 12) * Math.PI; s.lineTo(hw * Math.cos(t), spring + hw * Math.sin(t)); }
    s.lineTo(hw, 9.2); s.lineTo(-hw, 9.2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 }).rotateY(Math.PI / 2).translate(x, y0, zm);
    P.add(C, flat(g));
    // archivolt rings on both faces
    for (const xf of [x - 0.06, x + d + 0.06]) {
      const ring = new THREE.RingGeometry(hw, hw + 0.35, 12, 1, 0, Math.PI).rotateY(Math.PI / 2).translate(xf, y0 + spring, zm);
      P.add(TR, ring);
    }
  }
  // paired engaged columns on pedestals either side of the great arch and at the ends, both faces
  for (const xf of [x - 0.35, x + d + 0.35]) {
    for (const zz of [-9.6, -8.2, -5.0, 5.0, 8.2, 9.6]) {
      box(TR, xf - 0.45, y0 - 1.0, zc + zz - 0.6, xf + 0.45, y0 + 2.4, zc + zz + 0.6);        // pedestal
      P.add(TR, flat(new THREE.CylinderGeometry(0.42, 0.46, 6.0, 10)).translate(xf, y0 + 5.4, zc + zz));
      box(TR, xf - 0.5, y0 + 8.4, zc + zz - 0.6, xf + 0.5, y0 + 9.0, zc + zz + 0.6);          // capital
    }
  }
  // entablature, cornice and the attic with the inscription
  box(TR, x - 0.7, y0 + 9.2, zc - W2 - 0.6, x + d + 0.7, y0 + 10.3, zc + W2 + 0.6);
  box(C, x - 0.2, y0 + 10.3, zc - W2 + 0.6, x + d + 0.2, y0 + H - 0.45, zc + W2 - 0.6);
  box(TR, x - 0.45, y0 + H - 0.45, zc - W2 + 0.3, x + d + 0.45, y0 + H, zc + W2 - 0.3);
  for (const xf of [x - 0.23, x + d + 0.23]) box('darkGranite', xf - 0.02, y0 + 10.85, zc - 7.5, xf + 0.02, y0 + 11.85, zc + 7.5);
  // the attic's stepped end blocks
  for (const s of [-1, 1]) box(C, x - 0.3, y0 + 10.3, zc + s * (W2 - 1.6) - 1.0, x + d + 0.3, y0 + H + 0.5, zc + s * (W2 - 1.6) + 1.0);
  // turn the local frame (local -x looks along ang, to the road) into place
  const m = new THREE.Matrix4().makeRotationY(Math.PI - ang).setPosition(cx, 0, cz);
  const tmp = new THREE.Group();
  for (const mesh of Object.values(P.build(tmp))) {
    P0.add(mesh.name as MatName, mesh.geometry.clone().applyMatrix4(m));
    mesh.geometry.dispose();
  }
}

/** The Two Leaves arch over the Pegasus: two columns, a stem from the pedestal, two pierced white leaves. */
function twoLeaves(P: Parts, x: number, y0: number, zc: number) {
  const W: MatName = 'white', TR: MatName = 'offwhite';
  // the flanking columns, 15.9 m with capitals
  for (const s of [-1, 1]) {
    P.box(W, x - 0.75, y0 - 1.0, zc + s * 10.3 - 0.75, x + 0.75, y0 + 15.2, zc + s * 10.3 + 0.75);
    P.box(TR, x - 1.0, y0 + 15.2, zc + s * 10.3 - 1.0, x + 1.0, y0 + 15.9, zc + s * 10.3 + 1.0);
    P.box(TR, x - 1.0, y0 - 1.0, zc + s * 10.3 - 1.0, x + 1.0, y0 + 0.8, zc + s * 10.3 + 1.0);
  }
  // the Pegasus pedestal (4.5 m), the stem rising behind the horse to the leaves
  P.box(W, x - 2.0, y0 - 1.0, zc - 2.0, x + 2.0, y0 + 4.5, zc + 2.0);
  P.box(TR, x - 2.15, y0 + 4.5, zc - 2.15, x + 2.15, y0 + 4.7, zc + 2.15);
  P.box('darkGranite', x - 2.03, y0 + 1.6, zc - 1.1, x - 2.0, y0 + 2.6, zc + 1.1);
  P.box(W, x + 0.8, y0 + 4.5, zc - 0.45, x + 1.7, y0 + 16.8, zc + 0.45);
  // each leaf: a pointed oval 10.2 m long, tilted up and out from the stem, with a pierced honeycomb band
  for (const s of [-1, 1]) {
    const L = 10.2, Wd = 4.0, n = 14, pts: THREE.Vector2[] = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector2(t * L, Math.sin(t * Math.PI) ** 0.8 * Wd * 0.5)); }
    for (let i = n - 1; i > 0; i--) { const t = i / n; pts.push(new THREE.Vector2(t * L, -(Math.sin(t * Math.PI) ** 0.8) * Wd * 0.5 * 0.7)); }
    const leaf = new THREE.Shape(pts);
    // the pierced honeycomb band along the leaf's upper edge: two rows of small hexagonal openings
    for (let i = 2; i <= 12; i++) {
      const t = i / 14, v = Math.sin(t * Math.PI) ** 0.8 * Wd * 0.5;
      for (const [row, off] of [[0.6, 0], [0.78, 0.5]] as [number, number][]) {
        const hx = (t + off / 14) * L, hy = v * row, r = 0.17;
        if (hy + r > v - 0.12 || hx > L * 0.88) continue;
        const hp = new THREE.Path();
        for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const px = hx + Math.cos(a) * r, py = hy + Math.sin(a) * r; if (k === 0) hp.moveTo(px, py); else hp.lineTo(px, py); }
        hp.closePath();
        leaf.holes.push(hp);
      }
    }
    const g = new THREE.ExtrudeGeometry(leaf, { depth: 0.45, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.22);
    // shape x runs out along the leaf: tilt it up 35 degrees, then turn its run onto +-z
    g.rotateZ(0.62);
    g.rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2);
    g.translate(x + 1.25, y0 + 10.6, zc + s * 0.3);
    P.add(W, flat(g));
  }
  // the bronze Pegasus, rearing, in profile to the road
  pegasus(P, 'gold', x - 0.3, y0 + 4.7, zc, Math.PI, 3.7);
}

/** A glass pavilion on a footprint: white corner posts and frame, glass walls and a glass roof sloping to one side. */
function glassPavilion(P: Parts, T: Tris, ring: V2[], y0: number, h: number, base: number) {
  const top = y0 + Math.max(3.5, h);
  P.add('windowLit', prism(insetRing(ring, 0.15), base, top - 0.6));
  P.add('white', prism(ring, base, y0 + 0.25));
  for (const [x, z] of ring) P.box('white', x - 0.18, base, z - 0.18, x + 0.18, top - 0.3, z + 0.18);
  for (let i = 0; i < ring.length; i++) P.beam('white', ring[i], ring[(i + 1) % ring.length], top - 0.6, top - 0.3, 0.3);
  const b = bounds(ring);
  const A: V3 = [b.x0, top - 0.3, b.z0], B: V3 = [b.x1, top - 0.3, b.z0], C: V3 = [b.x1, top + 0.9, b.z1], D: V3 = [b.x0, top + 0.9, b.z1];
  T.quad('glassBlue', A, B, C, D, [0, 1, -0.3], true);
  for (let k = 0; k <= 4; k++) {
    const x = b.x0 + ((b.x1 - b.x0) * k) / 4;
    P.add('white', new THREE.BoxGeometry(0.14, 0.14, Math.hypot(b.z1 - b.z0, 1.2)).rotateX(-Math.atan2(1.2, b.z1 - b.z0)).translate(x, top + 0.35, (b.z0 + b.z1) / 2));
  }
}
