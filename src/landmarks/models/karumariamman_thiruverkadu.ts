// Sri Devi Karumariamman Temple, Thiruverkadu (HR&CE temple TM001646): the goddess faces east and the temple is entered
// from the east through a five-tier rajagopuram behind a wide pillared front mandapam, the temple tank lying across
// Perumal Koil Street before it. Since June 2022 the temple has been under its biggest renovation: the sanctum is being
// rebuilt in granite (the goddess moved to a temporary shrine in February 2024; the sanctum's door frame was set on
// 2 May 2025, when the foundations of three new gopurams and two front mandapams were laid), and new halls have gone
// up north and south of the old compound. This model shows it as it stands in November 2026, mid-works.
//
// MAPPED (read from the record at build time):
//   the site w102574432 (mapped as one 2 ha "building"; the tiles drop it and everything inside, so the model stands in
//   for all of it): its outline carries the compound wall, open where the mapped roads and paths meet it; the old
//   corridor ranges w354746657 (6.0 m) on their footprint; w354746642, w354746472 and w354746645 at their measured
//   heights; the other dropped OSM buildings where the March 2026 imagery still shows them. The tank w102574453 (its
//   outline is the outer edge of the tank's enclosure: the steps and parapet stand inside it, the mandapam at its centre).
// ILLUSTRATED (traced from Esri World Imagery of 4 March 2026, WorldView-3, within about 2 m):
//   the rajagopuram's place (on its axis with the front mandapam, as the older Bing imagery shows its crown), its size
//   and height (no published figure; 21 m); the scaffolding and green shade net round it (the tower's place shows as a
//   dark shrouded mass in the March 2026 imagery); the front mandapam's size and its sculpted parapet (from a 6 Feb 2022
//   photo); the walled works yard with the new granite sanctum rising in it; the sheet-roofed queue corridors round the
//   yard; the new west rajagopuram's granite base, netted (a netted block stands there in March 2026); the four new
//   buildings north and south (outlines traced, heights estimated from their shadows); colours and lamps. At the tank:
//   the steps' width (water about 30 x 30 m inside the 40 m outline in the March 2026 imagery) and rise, the rails' and
//   posts' spacing, the gate's place on the gopuram's axis, the mandapam's size (a 9 m platform; the imagery shows it at
//   the tank's centre, a Google footprint o4e803afa sits 4 m east of it), its tower and the lamp posts.
// FACTS USED (sources):
//   rajagopuram five tiers on the east, the goddess facing east, a gold vimana over the old sanctum, the tank
//   Thiruchambal Poigai (HR&CE history.php, towers.php, tanks.php, tid=1646; thiruverkadukarumari.hrce.tn.gov.in).
//   Last kumbhabhishekam 2006; works on the rajagopuram, marriage hall, lodge, a mandapam and a wider prakaram begun
//   24 to 25 Jun 2022, about Rs 18 crore (Daily Thanthi; Maalaimalar). Annadhanam block of three floors, tonsuring and
//   ear-piercing halls on the north side, a 200-seat wedding hall and 40 cottages planned (The Hindu, 22 Aug 2023, via
//   hindupad.com, updated 20 Aug 2024). The goddess moved to a temporary shrine, the sanctum to be rebuilt in granite
//   about 4 ft taller (Dinakaran, Feb 2024). Foundation of the west five-tier rajagopuram, north and south three-tier
//   gopurams and two front mandapams, sanctum door frame set (tiruvallur.nic.in press release 340, 2 May 2025, with
//   its photographs). No kumbhabhishekam reported up to November 2026. The old rajagopuram's weathered grey-green
//   stucco and the front mandapam's parapet of deities with a central Lakshmi and lions at its ends (Wikimedia Commons
//   "Main gopuram of Tiruverkadu Temple", 6 Feb 2022).
//   The tank: HR&CE lists one, "திருச்சாம்பல் பொய்கை" (Thiruchambal Poigai, tanks.php; "Thiruneetru Poigai" in history.php,
//   both the sacred-ash tank); Dinamalar's temple page puts the Thiruchambal Poigai outside the temple (and names the
//   theertham Velayutha Theertham); the tank lies in front of the gopuram with a small neerazhi mandapam in the middle
//   (tamilnadu-favtourism, 3 Aug 2018). The mapped pond is that tank: Wikimedia Commons "Devikarumari Amman temple
//   Thiruverkadu3" (20 Mar 2016) looks across it, west, to the rajagopuram and the sheet-roofed front mandapam: granite
//   steps on all four sides with steel handrails, a red-and-white kavi parapet with white posts, a red iron gate facing
//   the gopuram, and the mandapam of sixteen cream pillars on a stepped white platform, with a painted parapet of figures
//   and a round pastel tower. Full of green water with the mandapam in the 4 March 2026 imagery; no works on this tank
//   reported (the HR&CE foundation stones of 27 Nov 2025 for tank renovations in the Thiruverkadu area name no temple:
//   DT Next, 28 Nov 2025), so it is shown intact.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type V2, Temple, angleOf, ccw, centroid, compass, gopuram, hall, mandapam, neerazhi, offsetRing, orientedRect, place, prakaram,
  tank,
} from './_dravidian';
import { gopuramEnvelope, scaffold } from './_citytemples';
import { crossings, enFrame, insideDrops, netScaffold, parapetPosts, recolour, shed, stepRails } from './_regiontemples';
import { outward } from './_towers';

const ID = {
  site: 'w102574432', corridors: 'w354746657', east: 'w354746642', southEast: 'w354746472', southWest: 'w354746645',
  tank: 'w102574453',
};
/** the old rajagopuram (five tiers): size and height illustrated; its centre, metres east and north of the site centre */
const GOP = { w: 13, d: 9.5, h: 21, base: 6.8, at: [76, 4] as V2 };
/** the front mandapam before it (2022 photo): depth east of the gopuram, width along the street, height */
const FRONT = { d: 9, w: 24, h: 7.2 };
/** plan rectangles [east0, north0, east1, north1] and heights, traced from the 4 March 2026 imagery */
const YARD: [number, number, number, number] = [2, -3.6, 70, 24];
const SANCTUM = { at: [42, 5.5] as V2, w: 7.4, wall: 5.6, top: 11.5 };
const SHEDS: { r: [number, number, number, number]; h: number }[] = [
  { r: [-33, 31, 70, 41], h: 6.4 }, { r: [-33, 24, 70, 31], h: 5.6 }, { r: [-33, -12, -10.5, 24], h: 6.2 },
];
const NEW: { pts: V2[]; h: number; floors: number }[] = [
  // north: the long two-part block (the annadhanam and tonsuring halls of the plan, by their place on the north side)
  { pts: [[-48.6, 50.7], [-20, 50.7], [-20, 62.9], [-48.6, 62.9]], h: 7.2, floors: 2 },
  { pts: [[-20, 50.7], [12, 50.7], [12, 71.8], [-20, 71.8]], h: 11, floors: 3 },
  // north-east: the hall with the bowed south front
  { pts: [[11, 81], [45, 81], [45, 70], [41, 67.2], [34, 65.6], [26, 65.2], [18, 66], [11, 68]], h: 9, floors: 2 },
  // south: the L-shaped range and the block south-east of it
  { pts: [[-50, -50], [4, -50], [4, -71.4], [17, -71.4], [17, -40], [-50, -40]], h: 7.6, floors: 2 },
  { pts: [[23, -89], [48.6, -89], [48.6, -45], [23, -45]], h: 10.4, floors: 3 },
];
/** the new west rajagopuram's granite base under construction (centre, base width along the wall and depth) */
const WEST = { at: [-36.5, 5] as V2, w: 12, d: 9, h: 6.4 };
const WALL = { h: 3.4, thick: 0.5 };
/** Thiruchambal Poigai: the bank inside the mapped outline (March 2026 imagery: water about 30 x 30 m inside the 40 m
 *  outline), the steps' rise, the landing and parapet; the central mandapam's offset from the outline's centroid */
const POND = { width: 5, rise: 2.0, walk: 1.0, parapet: 1.3, mandapam: [-1.0, 0.3] as V2 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2022);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-75, -75], [75, -75], [75, 75], [-75, 75]];
  site = ccw(site);
  const C = compass(kit, lm);
  const F = enFrame(kit, lm, { p: centroid(site), e: 0, n: 0 });
  const rect = ([e0, n0, e1, n1]: [number, number, number, number]): V2[] => [F.at(e0, n0), F.at(e1, n0), F.at(e1, n1), F.at(e0, n1)];
  const notes: string[] = [];
  const done = new Set<string>([ID.site]);
  const drops = insideDrops(kit, lm);

  // ---- the old east rajagopuram, under renovation: scaffolding wrapped in green shade net up to the crown
  const gc = F.at(GOP.at[0], GOP.at[1]);
  gopuram(T, {
    x: gc[0], z: gc[1], face: C.east, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 5, kalasams: 7, finish: 'kanchi',
    baseHeight: GOP.base, detail: 2, doorWidth: 3.0, doorHeight: 4.6,
  });
  {
    const env = gopuramEnvelope({ width: GOP.w, depth: GOP.d, height: GOP.h, baseHeight: GOP.base });
    const M = place(gc[0], gc[1], C.east, 0);
    netScaffold(T, M, { w0: GOP.w * 0.98, d0: GOP.d * 0.94, w1: env.Wt, d1: env.Dt, y0: env.B - 0.2, y1: env.tTop - 0.2, gap: 0.9 });
    // the stone base's scaffold, open (the net covers the stucco storeys only)
    scaffold(T, M, { w0: GOP.w, d0: GOP.d, w1: GOP.w, d1: GOP.d, y0: 0, y1: env.B - 0.4, gap: 0.8, bay: 2.2, lift: 2.2 });
  }
  notes.push('the five-tier east rajagopuram wrapped in scaffolding and shade net');

  // ---- the front mandapam before it: a deep pillared hall with a sculpted parapet, a central Lakshmi, lions at the ends
  {
    const fc = F.at(GOP.at[0] + GOP.d / 2 + FRONT.d / 2 + 0.2, GOP.at[1]);
    const top = mandapam(T, { x: fc[0], z: fc[1], face: C.east, width: FRONT.w, depth: FRONT.d, height: FRONT.h, open: true, cols: 7, rows: 3, parapet: 'none', steps: true, stone: 'stone', roof: 'weathered' });
    const M = place(fc[0], fc[1], C.east, 0);
    const y = top, zf = FRONT.d / 2 + 0.2;
    T.box('weathered', M, -FRONT.w / 2 - 0.4, y, zf - 0.6, FRONT.w / 2 + 0.4, y + 0.5, zf);
    for (let k = -5; k <= 5; k++) {
      const x = k * 2.0;
      if (k === 0) {
        T.box('paintCyan', M, -1.5, y + 0.5, zf - 1.0, 1.5, y + 3.6, zf - 0.2);
        T.inst('figure', M, 0, y + 0.6, zf - 0.1, 0, 1.0, 2.1, 0.6, 'paintPink');
        T.inst('shala', M, 0, y + 3.6, zf - 0.6, 0, 3.2, 0.9, 0.8, 'paintGreen');
        continue;
      }
      T.inst('kuta', M, x, y + 0.5, zf - 0.6, 0, 1.5, 1.7, 0.9, k % 2 ? 'stone' : 'weathered');
      T.inst('figure', M, x, y + 0.55, zf - 0.05, 0, 0.6, 1.2, 0.4, (['white', 'paintYellow', 'offwhite', 'paintPink'] as const)[(k + 5) % 4]);
    }
    for (const xs of [-1, 1]) T.inst('figure', M, xs * (FRONT.w / 2 - 0.4), y + 0.5, zf - 0.6, xs * 0.6, 1.4, 1.5, 1.8, 'offwhite');
    notes.push('the pillared front mandapam with its sculpted parapet');
  }

  // ---- the compound wall on the outline (kavi striped), open before the gopuram and where streets and paths come in
  const roads = kit.features(lm, ['road', 'path']).filter((f) => f.line && f.line.length >= 2).map((f) => f.line!);
  const gates = crossings(site, roads);
  const front = F.at(GOP.at[0] + GOP.d / 2 + FRONT.d + 2, GOP.at[1]);
  prakaram(T, site, {
    height: WALL.h, thick: WALL.thick, period: 2.2, stripe: 1.0, lamps: 16,
    skip: (p) => gates.some((c) => Math.hypot(p[0] - c.p[0], p[1] - c.p[1]) < 3.4)
      || Math.hypot(p[0] - front[0], p[1] - front[1]) < FRONT.w / 2 + 1,
  });
  notes.push(`the kavi-striped compound wall with ${gates.length} gates where the streets meet it`);

  // ---- the works yard: a walled enclosure where the old sanctum and halls stood, the new granite sanctum rising in it
  {
    const yard = rect(YARD);
    prakaram(T, offsetRing(yard, -0.4), { height: 2.6, thick: 0.35, kavi: false, wall: 'offwhite', coping: 'white' });
    const sc = F.at(SANCTUM.at[0], SANCTUM.at[1]);
    const M = place(sc[0], sc[1], C.east, 0), w = SANCTUM.w;
    // moulded granite plinth and walls with pilasters, the bare brick and concrete superstructure begun above them
    T.box('granite', M, -w / 2 - 0.5, -1.5, -w / 2 - 0.5, w / 2 + 0.5, 0.9, w / 2 + 0.5);
    T.box('darkGranite', M, -w / 2 - 0.2, 0.9, -w / 2 - 0.2, w / 2 + 0.2, 1.15, w / 2 + 0.2);
    T.box('granite', M, -w / 2, 1.15, -w / 2, w / 2, SANCTUM.wall, w / 2);
    for (let k = -2; k <= 2; k++) for (const [ax, az, nx, nz] of [[1, 0, 0, 1], [1, 0, 0, -1], [0, 1, 1, 0], [0, 1, -1, 0]] as number[][]) {
      const px = ax * k * w / 4.6 + nx * (w / 2 + 0.08), pz = az * k * w / 4.6 + nz * (w / 2 + 0.08);
      T.box('stone', M, px - 0.22, 1.15, pz - 0.22, px + 0.22, SANCTUM.wall - 0.3, pz + 0.22);
    }
    T.frustum('granite', M, 0, 0, SANCTUM.wall, SANCTUM.wall + 0.5, w, w, w + 0.9, w + 0.9, true);
    T.frustum('concrete', M, 0, 0, SANCTUM.wall + 0.5, SANCTUM.top - 2.2, w * 0.82, w * 0.82, w * 0.62, w * 0.62, true);
    T.frustum('brick', M, 0, 0, SANCTUM.top - 2.2, SANCTUM.top, w * 0.5, w * 0.5, w * 0.36, w * 0.36, true);
    scaffold(T, M, { w0: w + 0.6, d0: w + 0.6, w1: w * 0.5, d1: w * 0.5, y0: 0, y1: SANCTUM.top, gap: 0.8, bay: 1.9, lift: 2.0 });
    // the ardha and maha mandapams before it: granite pillars standing, beams on top, no roof yet
    const mc = F.at(SANCTUM.at[0] + w / 2 + 6.5, SANCTUM.at[1]);
    const Mm = place(mc[0], mc[1], C.east, 0);
    T.box('granite', Mm, -6, -1.5, -5, 6, 0.9, 5);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) T.inst('pillar', Mm, -5 + i * 2.5, 0.9, -3.75 + j * 2.5, 0, 0.55, 3.6, 0.55, 'granite');
    for (let j = 0; j < 4; j++) T.box('granite', Mm, -5.4, 4.5, -3.75 + j * 2.5 - 0.25, 5.4, 4.9, -3.75 + j * 2.5 + 0.25);
    // dressed granite blocks stacked in the yard
    for (const [e, n, l, h] of [[16, 15, 6, 1.2], [24, -0.5, 4, 0.9], [60, 17, 5, 1.4], [58, 0, 3, 0.8], [12, 3, 3.5, 1.0]] as number[][]) {
      const q = F.at(e, n);
      T.box('granite', place(q[0], q[1], C.east, 0), -l / 2, -0.4, -1.2, l / 2, h, 1.2);
    }
    notes.push('the walled works yard with the new granite sanctum rising in scaffolding');
  }

  // ---- the old corridor ranges (mapped) and the sheet-roofed queue corridors round the yard
  const fC = feat(ID.corridors);
  if (fC?.ring) {
    done.add(fC.id);
    hall(T, fC.ring, { height: gy(fC) + (fC.bh ?? 6), y0: gy(fC), wall: 'lime', roof: 'steel', parapet: 'none', trim: 'stone',
      verandah: () => true, pillar: 'stone' });
  }
  for (const s of SHEDS) {
    const [e0, n0, e1, n1] = s.r;
    const c = F.at((e0 + e1) / 2, (n0 + n1) / 2);
    shed(T, place(c[0], c[1], C.south, 0), e1 - e0, n1 - n0, s.h, { roof: 'steel', fall: 0.8 });
  }
  notes.push('the old corridor ranges and the sheet-roofed queue corridors');

  // ---- the new west rajagopuram: its granite base, netted, rising on the inner compound's west side
  {
    const c = F.at(WEST.at[0], WEST.at[1]);
    const M = place(c[0], c[1], C.west, 0);
    T.box('granite', M, -WEST.w / 2 - 0.4, -1.5, -WEST.d / 2 - 0.4, WEST.w / 2 + 0.4, 1.2, WEST.d / 2 + 0.4);
    for (const xs of [-1, 1]) T.box('granite', M, xs * 1.7, 1.2, -WEST.d / 2, xs * WEST.w / 2, WEST.h, WEST.d / 2);
    T.box('granite', M, -1.7, WEST.h - 1.2, -WEST.d / 2, 1.7, WEST.h, WEST.d / 2);
    netScaffold(T, M, { w0: WEST.w, d0: WEST.d, w1: WEST.w, d1: WEST.d, y0: 0.4, y1: WEST.h + 1.2, gap: 0.8 });
    notes.push('the new west rajagopuram\'s granite base under construction');
  }

  // ---- the new buildings north and south of the old compound (traced), with rows of windows
  for (const b of NEW) {
    const ring = b.pts.map(([e, n]) => F.at(e, n));
    const top = hall(T, ring, { height: b.h, wall: 'offwhite', roof: 'concrete', parapet: 'plain', parapetH: 0.9, trim: 'white' });
    windows(T, ring, top, b.floors);
  }
  notes.push('the four new halls and blocks north and south');

  // ---- the other buildings the tiles drop that still stand (the March 2026 imagery shows the rest replaced)
  const keep = new Set([ID.east, ID.southEast, ID.southWest]);
  for (const f of drops) {
    if (done.has(f.id) || !f.ring || !keep.has(f.id)) continue;
    const y0 = gy(f);
    hall(T, f.ring, { height: y0 + Math.max(3.6, f.bh ?? 4.5), y0, wall: 'lime', roof: 'concrete', parapet: 'kavi', parapetH: 0.5, trim: 'stone' });
  }

  // ---- Thiruchambal Poigai, the tank across Perumal Koil Street before the gopuram: granite steps on all four sides inside
  //      the mapped outline, steel handrails down the flights, the kavi-striped parapet with its white posts and the red
  //      iron gate facing the gopuram, and the cream central mandapam with its painted tower
  const fK = feat(ID.tank);
  if (fK?.ring) {
    const y0 = gy(fK), ring = ccw(fK.ring);
    const bank = { y0, width: POND.width, rise: POND.rise, walk: POND.walk, parapet: POND.parapet };
    tank(T, { ring, ...bank, kavi: true, stone: 'granite', steps: 13, flights: 0, lamps: 13 });
    stepRails(T, ring, { ...bank, at: [0.3, 0.5, 0.7] });
    // the gate in the west parapet, where the gopuram's axis meets it
    let wi = 0, wd = -2;
    for (let i = 0; i < ring.length; i++) {
      const n = outward(ring[i], ring[(i + 1) % ring.length], 1), d = -(n[0] * F.E[0] + n[1] * F.E[1]);
      if (d > wd) { wd = d; wi = i; }
    }
    {
      const a = ring[wi], b = ring[(wi + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = outward(a, b, 1), g = F.at(GOP.at[0], GOP.at[1]);
      const s = Math.max(4, Math.min(L - 4, (g[0] - a[0]) * t[0] + (g[1] - a[1]) * t[1]));
      const p: V2 = [a[0] + t[0] * s - n[0] * 0.14, a[1] + t[1] * s - n[1] * 0.14];
      const M = place(p[0], p[1], angleOf(n), y0 + 0.03 + POND.rise);
      for (const xs of [-1, 1]) {
        T.box('white', M, xs * 1.75 - 0.32, -0.1, -0.32, xs * 1.75 + 0.32, POND.parapet + 1.0, 0.32);
        T.box('white', M, xs * 1.75 - 0.4, POND.parapet + 1.0, -0.4, xs * 1.75 + 0.4, POND.parapet + 1.14, 0.4);
        T.box('lamp', M, xs * 1.75 - 0.14, POND.parapet + 1.14, -0.14, xs * 1.75 + 0.14, POND.parapet + 1.4, 0.14);
      }
      T.box('templeRed', M, -1.43, 0.02, -0.24, 1.43, POND.parapet + 0.55, 0.24);
      parapetPosts(T, ring, { ...bank, every: 2.8, skip: (q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2.3 });
    }
    // the central mandapam, built apart and painted cream as in the photo (pillars, platform and roof)
    const N = new Temple(kit, 2016);
    const c = centroid(ring), m: V2 = [c[0] + F.E[0] * POND.mandapam[0] + F.N[0] * POND.mandapam[1], c[1] + F.E[1] * POND.mandapam[0] + F.N[1] * POND.mandapam[1]];
    neerazhi(N, { x: m[0], z: m[1], face: C.east, y0, size: 9, pavilion: 6.2, pillars: 4, roof: 5.0, finish: 'pastel', tower: 4.2, towerWidth: 3.0, bands: ['offwhite', 'lime'] });
    const ng = new THREE.Group();
    N.build(ng);
    recolour(kit, ng, { granite: 'cream' });
    for (const o of [...ng.children]) group.add(o);
    notes.push('Thiruchambal Poigai with its granite steps, rails, kavi parapet, gate and central mandapam');
  }

  T.build(group);
  void orientedRect; void angleOf;
  return {
    group,
    notes: `Built ${notes.join(', ')}. The outline, the old corridor ranges and three standing buildings are mapped; the gopuram, the front `
      + 'mandapam, the works yard, the queue corridors and the new buildings are traced from 4 March 2026 imagery, and the works (scaffolding, '
      + 'net, the rising sanctum) are illustrated from the 2022 to 2025 reports; the old OSM buildings the imagery shows demolished are left out. '
      + 'The tank (OSM w102574453, Thiruchambal Poigai) gets its granite steps, kavi parapet, gate and central mandapam from a 2016 photo '
      + 'and the March 2026 imagery.',
  };
}

/** Rows of windows on every edge of a ring, one row per floor, dark glass by day and some lit at night. */
function windows(T: Temple, ringIn: V2[], top: number, floors: number) {
  const ring = ccw(ringIn), fh = (top - 0.6) / floors;
  let k = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 3) continue;
    const n = outward(a, b, 1), t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const nw = Math.max(1, Math.floor(L / 3.2));
    for (let f = 0; f < floors; f++) {
      const y0 = 0.9 + f * fh, y1 = y0 + Math.min(1.5, fh * 0.45);
      for (let j = 0; j < nw; j++) {
        const s = ((j + 0.5) * L) / nw, c: V2 = [a[0] + t[0] * s + n[0] * 0.03, a[1] + t[1] * s + n[1] * 0.03];
        const m: MatName = (k++ * 7) % 5 === 0 ? 'windowLit' : 'darkGlass';
        T.soup.quad(m, [c[0] - t[0] * 0.7, y0, c[1] - t[1] * 0.7], [c[0] + t[0] * 0.7, y0, c[1] + t[1] * 0.7], [c[0] + t[0] * 0.7, y1, c[1] + t[1] * 0.7], [c[0] - t[0] * 0.7, y1, c[1] - t[1] * 0.7], [n[0], 0, n[1]]);
      }
    }
  }
}
