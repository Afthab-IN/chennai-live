// Vivekanandar Illam, the Ice House on Kamarajar Salai facing the Marina. Frederic Tudor built it in 1842 to store
// ice shipped from New England: a round storage drum about 40 ft high with walls about 1.3 m thick and a square
// block attached behind it. When the ice trade failed it was sold (1880) to Biligiri Iyengar, an advocate of the High
// Court, who remodelled it and named it Castle Kernan; Swami Vivekananda stayed here from 6 to 14 February 1897. The
// Government of Tamil Nadu has leased it to the Ramakrishna Math since 1997, and it houses an exhibition on his life.
// It is painted pink with white dressings: big round arched windows with fan lights on the ground floor, arches
// grouped in threes on white columns above, a white cornice and a parapet of small merlons on each level, and the
// top of the old ice drum rising above the terrace.
//
// MAPPED (OSM, read from the record at build time): the site w211772507; the museum w1021331582 (3 levels), whose ring
// traces the round front (the drum is fitted to it) and the block behind; the Vivekananda Cultural Centre w1021331581
// (3 levels); the other buildings and the satellite footprints in the site (heights from OSM levels or Google 2.5D),
// including the footprint of the entrance portico; the statue of Swami Vivekananda and the four other artworks in
// Vivekananda Park on their mapped points (the satellite footprint round the main statue is its raised platform).
// ILLUSTRATED: storey heights (OSM gives 3 levels), the height and width of the drum top, the bay rhythm, the merlons,
// the portico's columns, the poses and sizes of the statues (the main one is gilded, right arm raised, inside an
// arched frame), the cultural centre's gable and all colours.
// Sources: Wikipedia "Vivekanandar Illam"; a heritage documentation study of Vivekanandar Illam (slideshare, 2021);
// Wikimedia Commons photographs of the building by day and by night.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Parts, archShape, rng, type V2 } from './_towers';
import { type Plan, band, clean, edgesOf, inside, openings, parapet, pilasters, roof, walls } from './_heritage';
import {
  Tris, bounds, centroid, clipAxis, cresting, despike, fitCircle, openingsBy, plainBlock, ringDist, statue,
} from './_saracenic';

const MUSEUM = 'w1021331582';
const CENTRE = 'w1021331581';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = 'vivekanandar_illam';
  const P = new Parts(kit);
  const T = new Tris();
  const rand = rng(1842);
  const site = clean(kit.ringLocal(lm));
  const inSite = (p: V2) => site.length < 3 || inside(p, site) || ringDist(p, site) < 4;
  const done = new Set<string>();
  const g0 = lm.ground;
  const yOf = (f?: LocalFeature) => (f?.y !== undefined ? f.y - g0 : 0);
  const statues = kit.features(lm, 'statue').filter((f) => f.pt);

  // ---------------------------------------------------------------- the Ice House
  const mu = kit.feature(lm, MUSEUM);
  if (mu?.ring && mu.ring.length >= 3) {
    done.add(mu.id);
    const r = clean(mu.ring);
    const b = bounds(r);
    // the drum: a circle fitted to the round front of the ring (the points on the road side)
    const arc = r.filter((p) => p[1] > b.z1 - 7);
    const fit = arc.length >= 4 ? fitCircle(arc) : { c: [b.cx, b.cz + 4] as V2, r: 10 };
    const C = fit.c, R = Math.min(13, Math.max(7, fit.r));
    const G = 4.9, H = 9.4; // ground floor and the main parapet line
    // the block behind the drum (the square house of 1842 and its later wing)
    const rear = despike(clean(clipAxis(r, 1, C[1] + 1.2, false)));
    if (rear.length >= 3) {
      const pr: Plan = { outer: rear, holes: [] };
      const HR = 11.2;
      walls(P, 'pinkWash', pr, -1.5, HR);
      band(P, 'stone', pr, -1.5, 0.5, 0.2);
      band(P, 'white', pr, G - 0.15, G + 0.2, 0.2);
      band(P, 'white', pr, 8.2, 8.5, 0.15);
      band(P, 'white', pr, HR - 0.4, HR, 0.3);
      parapet(P, 'white', 'white', pr, HR, 0.8, 0.3);
      roof(P, 'offwhite', pr, HR + 0.05, 0.3);
      const re = edgesOf(rear).filter((e) => Math.hypot((e.a[0] + e.b[0]) / 2 - C[0], (e.a[1] + e.b[1]) / 2 - C[1]) > R - 0.5);
      for (const y of [1.2, 5.6, 8.9]) openings(P, rand, re, { y, h: y > 8 ? 1.6 : 2.4, w: 1.2, bay: 3.2, lit: 0.35, frame: 'white', fw: 0.15, minLen: 2.4 });
      cresting(T, 'white', re, HR + 1.0, { h: 0.45, w: 0.4, pitch: 1.1, out: 0.1 });
    }
    // the drum and its two storeys of verandahs
    const N = 22;
    const ring: V2[] = [];
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; ring.push([C[0] + Math.sin(a) * R, C[1] + Math.cos(a) * R]); }
    const pd: Plan = { outer: ring, holes: [] };
    walls(P, 'pinkWash', pd, -1.5, H);
    band(P, 'stone', pd, -1.5, 0.6, 0.2);
    band(P, 'white', pd, G - 0.2, G + 0.25, 0.32);
    band(P, 'white', pd, H - 0.4, H, 0.4);
    parapet(P, 'white', 'white', pd, H, 0.75, 0.3);
    roof(P, 'offwhite', pd, H + 0.05, 0.3);
    const de = edgesOf(ring).filter((e) => (e.a[1] + e.b[1]) / 2 > C[1] - R * 0.35); // the back half is inside the block
    cresting(T, 'white', de, H + 0.95, { h: 0.45, w: 0.4, pitch: 1.0, out: 0.1 });
    // ground floor: round arches with fan lights; first floor: arches in threes on white columns under a relieving arch
    openingsBy(P, rand, de, archShape(2.2, 3.3, 1, 6), { y: 0.9, bay: 3.0, w: 2.2, lit: 0.55, frame: archShape(2.7, 3.55, 1, 6), frameMat: 'white', fy: 0.8, margin: 0.2, minLen: 2.5 });
    openingsBy(P, rand, de, archShape(0.62, 2.2, 1, 4), { y: G + 0.75, bay: 3.0, w: 0.62, group: 3, gap: 0.8, lit: 0.45, margin: 0.2, minLen: 2.5 });
    openingsBy(P, rand, de, archShape(2.8, 3.4, 1, 6), { y: G + 0.45, bay: 3.0, w: 2.8, dark: 'white', margin: 0.2, minLen: 2.5, out: 0.03 });
    pilasters(P, 'white', de, { y0: 0.6, y1: H - 0.4, w: 0.32, bay: 3.0, margin: 0.0, minLen: 2.5, ends: true, out: 0.1 });
    // the top of the old ice drum above the terrace, with its own parapet
    const RD = R * 0.62, HD = H + 3.3;
    const ring2: V2[] = [];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; ring2.push([C[0] + Math.sin(a) * RD, C[1] + Math.cos(a) * RD]); }
    const pt: Plan = { outer: ring2, holes: [] };
    walls(P, 'pinkWash', pt, H, HD);
    band(P, 'white', pt, HD - 0.35, HD, 0.3);
    parapet(P, 'white', 'white', pt, HD, 0.7, 0.25);
    roof(P, 'offwhite', pt, HD + 0.05, 0.25);
    openings(P, rand, edgesOf(ring2), { y: H + 1.1, h: 1.6, w: 0.9, bay: 2.6, point: 1, seg: 3, lit: 0.5, frame: 'white', fw: 0.12, margin: 0.2, minLen: 2.0 });
    cresting(T, 'white', edgesOf(ring2), HD + 0.9, { h: 0.4, w: 0.36, pitch: 1.0, out: 0.08 });
    // flagpole on the drum top
    P.box('steel', C[0] - 0.06, HD, C[1] - 0.06, C[0] + 0.06, HD + 5, C[1] + 0.06);
    P.quad('paintOrange', C[0] + 0.7, HD + 4.4, C[1], 1.3, 0.8, Math.PI / 2);
  }

  // ---------------------------------------------------------------- the Vivekananda Cultural Centre
  const cc = kit.feature(lm, CENTRE);
  if (cc?.ring && cc.ring.length >= 3) {
    done.add(cc.id);
    const r = clean(cc.ring);
    const h = cc.bh ?? (cc.lv ? cc.lv * 3.1 + 0.6 : 9.9);
    plainBlock(P, rand, r, { h, wall: 'offwhite', trim: 'white', roof: 'concrete', storeys: 3, par: 0.8, arched: true, win: 1.4, lit: 0.4 });
    // the curved gable over the middle of the road front
    const e = edgesOf(r).filter((q) => q.n[1] > 0.7).sort((p, q) => q.len - p.len)[0];
    if (e) {
      const mx = (e.a[0] + e.b[0]) / 2, mz = (e.a[1] + e.b[1]) / 2, w = Math.min(10, e.len * 0.6);
      const g = new THREE.Shape();
      g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2, 1.0);
      for (let i = 1; i < 10; i++) { const t = i / 10; g.lineTo(w / 2 - t * w, 1.0 + Math.sin(t * Math.PI) * 2.2); }
      g.lineTo(-w / 2, 1.0); g.closePath();
      P.shape('offwhite', g, mx + e.n[0] * 0.1, h, mz + e.n[1] * 0.1, e.ang, 1);
      P.shape('offwhite', g, mx - e.n[0] * 0.3, h, mz - e.n[1] * 0.3, e.ang + Math.PI, 1);
      P.quad('sign', mx + e.n[0] * 0.16, h + 1.2, mz + e.n[1] * 0.16, w * 0.6, 0.8, e.ang);
    }
  }

  // ---------------------------------------------------------------- the entrance portico and the statue platform
  const footprints = kit.features(lm, ['building', 'footprint']).filter((f) => f.ring && f.ring.length >= 3 && !done.has(f.id));
  const main = statues.find((f) => /vivekananda/i.test(f.n ?? ''));
  for (const f of footprints) {
    const r = clean(f.ring!);
    if (r.length < 3) continue;
    const c = centroid(r);
    if (!inSite(c)) continue;
    const holdsStatue = statues.some((s) => inside(s.pt!, r));
    if (holdsStatue) {
      // the raised granite platform round the main statue (the footprint the satellite picked up)
      done.add(f.id);
      walls(P, 'granite', { outer: r, holes: [] }, -1.5, 0.45);
      roof(P, 'granite', { outer: r, holes: [] }, 0.45);
      continue;
    }
    const near = mu?.ring ? Math.min(...mu.ring.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1]))) : 99;
    if (f.k === 'footprint' && near < 8 && (f.bh ?? 6) < 7) {
      // the white columned portico at the side of the drum
      done.add(f.id);
      const pb = bounds(r), ph = 5.2;
      for (const x of [pb.x0 + 0.5, pb.x1 - 0.5]) for (const z of [pb.z0 + 0.5, pb.z1 - 0.5]) {
        for (const o of [-0.35, 0.35]) P.add('white', new THREE.CylinderGeometry(0.22, 0.26, ph, 8).translate(x + o, ph / 2 - 0.2, z));
      }
      const top: Plan = { outer: r, holes: [] };
      walls(P, 'white', top, ph - 0.2, ph + 0.5);
      band(P, 'white', top, ph + 0.3, ph + 0.55, 0.25);
      roof(P, 'offwhite', top, ph + 0.5);
      cresting(T, 'white', edgesOf(r), ph + 0.55, { h: 0.45, w: 0.4, pitch: 0.9, out: 0.05 });
      P.box('stone', pb.x0, -1.5, pb.z0, pb.x1, 0.5, pb.z1);
      continue;
    }
  }

  // ---------------------------------------------------------------- the other buildings on the site
  for (const f of footprints) {
    if (done.has(f.id)) continue;
    const r = clean(f.ring!);
    if (r.length < 3 || !inSite(centroid(r))) continue;
    const h = Math.max(3, f.bh ?? (f.lv ? f.lv * 3.1 + 0.6 : 5));
    plainBlock(P, rand, r, { h, wall: 'offwhite', trim: 'white', roof: 'offwhite', storeys: h > 6.5 ? 2 : 1, par: h > 4 ? 0.6 : 0, arched: true, win: 1.1, lit: 0.35 });
  }

  // ---------------------------------------------------------------- statues in Vivekananda Park
  for (const f of statues) {
    const y = yOf(f) + (main && f.id === main.id ? 0.45 : 0);
    if (main && f.id === main.id) {
      // the gilded Vivekananda on a tall granite pedestal, inside an arched frame, facing the beach
      statue(P, f.pt![0], f.pt![1], y, 0, { base: 1.5, die: 3.0, fig: 3.2, stone: 'granite', body: 'gold', pose: 'raised', turban: 'gold' });
      const fy = y + 0.8 + 3.0;
      const arch = new THREE.Shape();
      arch.absarc(0, 2.0, 1.25, 0, Math.PI, false);
      arch.lineTo(-1.25, 0); arch.lineTo(-1.05, 0);
      arch.absarc(0, 2.0, 1.05, Math.PI, 0, true);
      arch.lineTo(1.05, 0); arch.lineTo(1.25, 0);
      for (const s of [1, -1]) P.add('white', new THREE.ShapeGeometry(arch, 8).rotateY(s > 0 ? 0 : Math.PI).translate(f.pt![0], fy, f.pt![1] - 0.45 + (s > 0 ? 0 : -0.02)));
      // floodlights on the platform that light the statue at night
      for (const [dx, dz] of [[-2.6, 2.6], [2.6, 2.6], [0, 3.4]] as const) P.box('floodlight', f.pt![0] + dx - 0.2, y, f.pt![1] + dz - 0.2, f.pt![0] + dx + 0.2, y + 0.35, f.pt![1] + dz + 0.2);
    } else {
      statue(P, f.pt![0], f.pt![1], y, 0, { base: 0.8, die: 1.3, fig: 1.9, stone: 'granite', body: 'white', pose: 'plain' });
    }
  }

  T.flush(P);
  P.build(group);
  return {
    group,
    notes: 'The museum w1021331582 stands on its OSM ring with the drum fitted to its round front; the cultural centre, the '
      + 'other buildings and the satellite footprints (the portico, the statue platform) follow their mapped outlines and '
      + 'heights, and the five statues stand on their mapped points. Storey heights, the drum top, the arcade rhythm, the '
      + 'statue poses and the pink with white colouring are illustrated.',
  };
}
