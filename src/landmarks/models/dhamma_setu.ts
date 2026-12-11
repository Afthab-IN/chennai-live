// Dhamma Setu Vipassana Meditation Centre, 533 Pazhanthandalam Road, Thirumudivakkam (via Thiruneermalai). A Vipassana
// centre in the S. N. Goenka tradition on former paddy land, courses since 2005. Its signature is the circular, three
// tiered pagoda of meditation cells under a gilded bell stupa (inaugurated by Goenka in May 2006 while still being
// built); around it, in a dense grove, the dhamma halls, the dining hall and the residences, single and two storey
// blocks with red-tiled or flat roofs.
//
// MAPPED (read from the record at build time):
//   OSM w1331642714 (landuse religious, "Dhamma Setu Vipassana Meditation Centre") is the anchor and the site ring;
//   OSM paths w1363041508, w1363041507, w1365741849 (the paved walks; the tiles draw them; the gate is placed where
//   w1363041508 meets the east edge, and garden lamps line them); every Google satellite footprint inside the ring on
//   its own outline: o17f92ba6 (the pagoda, 2.5D 7.2 m: the cell tiers' roofs), oa556c1bf, oc1d13c95, o184769f0,
//   odead1351, of726a711, o58d03491, oac8f7282, o7dd1e6d7, o9cf59e46, odb9dcc89 and the small ones.
// TRACED (Esri World Imagery, z19, checked 5 Dec 2026; not survey data):
//   the pagoda's plan: an outer ring of cells about 46 m across whose flat grey roof is divided by radial walls, an inner
//   ring about 25 m across, the gilded bell about 15 m across at its base, a porch on the west; the roof of each
//   footprint: the courtyard block with a dark roof and a planted court (oa556c1bf), red-tiled hipped roofs (oc1d13c95,
//   o7dd1e6d7, odead1351), white flat roofs with red-tiled eaves (oac8f7282, o58d03491, o184769f0, of726a711), the long
//   white two-storey range (o9cf59e46, odb9dcc89), dark flat roofs (o3c9e8ff1, o5ff73934). The imagery sits about 8 m
//   east of the footprints; the footprints are used as they are.
// ILLUSTRATED:
//   every height (the 2.5D values inside this grove are 1 to 7 m and read the tree canopy and the roofs badly): the cell
//   tiers 4.2, 7.6 and 9.6 m, the bell and its hti to about 26 m (no published height); one storey of 4.2 m for the halls
//   and residences, two storeys for the long white range; the use of each block (the big red-tiled block as the main
//   dhamma hall, the courtyard block and the long ranges as residences, the eastern blocks as dining and office) is a
//   guess; the porch's form; the compound wall and the gate; the grove (the real grove is denser); all colours but the
//   gold, white and red tiles seen on imagery.
// FACTS USED (web sources, NOT checked on the ground):
//   circular three-tiered pagoda inaugurated May 2006; 108 cells (vridhamma.org directory; travel guides say 150 to 300);
//   main dhamma hall for 120, two halls for 75, a mini hall for 30; dining hall for over 200; rooms for 96 men and 48
//   women; 18 acres (vipassananepal.com/centres/india/dhamma-setu; vridhamma.org Center Search "Dhamma Setu";
//   somasundaramap.blogspot.com 2014/11). The 18 acres include the wooded land west of the mapped ring, which holds no
//   footprints and is left to the tiles.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type MKey, type V2, axes, centreOf, compass, inset, ringArea, ringEdges, seat } from './_campus';
import { claimed, siteRings } from './_itparks';
import { inside } from './_airport';
import { hipRoof } from './_residential';
import { lathe } from './_heritage';
import { longWall } from './_builders';

/** footprint roles read off imagery (id prefixes) */
const ROLE: Record<string, 'pagoda' | 'court' | 'hip' | 'tileEdge' | 'range' | 'dark'> = {
  o17f92ba6: 'pagoda',
  oa556c1bf: 'court',
  oc1d13c95: 'hip', o7dd1e6d7: 'hip', odead1351: 'hip', o2f1741cd: 'hip',
  oac8f7282: 'tileEdge', o58d03491: 'tileEdge', o184769f0: 'tileEdge', of726a711: 'tileEdge',
  o9cf59e46: 'range', odb9dcc89: 'range',
  o3c9e8ff1: 'dark', o5ff73934: 'dark',
};
/** the pagoda's tiers (radii as shares of the footprint radius, heights above its seat, metres) */
const PAG = { r2: 0.54, r3: 0.38, h1: 4.2, h2: 7.6, h3: 9.6, bell: 7.4 };
const STOREY = 4.2;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2006);
  const M = C.M, G = M.G;
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  if (!sites.length) return { group, notes: 'No site ring in the record.' };
  const { east, north } = compass(kit, lm);
  const keep: V2[][] = [];
  const win = M.unit('box', 'darkGlass'), lit = M.unit('box', 'windowLit', false);

  /** windows along the long faces of a block: dark glass, about a third lit at night */
  const windows = (ring: V2[], y0: number, floors: number, step = 3.2) => {
    for (const e of ringEdges(ring, 5)) {
      const n = Math.floor((e.len - 2) / step);
      for (let f = 0; f < floors; f++) {
        for (let k = 0; k < n; k++) {
          const u = (e.len - (n - 1) * step) / 2 + k * step;
          const p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.04, e.a[1] + e.t[1] * u + e.n[1] * 0.04];
          M.put(M.rand() < 0.32 ? lit : win, p[0], y0 + f * 3.4 + 1.0, p[1], -Math.atan2(e.t[1], e.t[0]), 1.1, 1.3, 0.08);
        }
      }
    }
  };

  /** white walls on a footprint (from below grade) and a plinth band */
  const body = (ring: V2[], y0: number, lo: number, top: number, wall: MKey = 'white') => {
    G.walls(wall, ring, lo - 1.5, top);
    G.walls('stone', inset(ring, -0.15), lo - 1.5, y0 + 0.45);
  };

  // ---------------------------------------------------------------- the pagoda
  let pagodaDone = false;
  const all = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r);
  const fp = all.find((f) => f.id.startsWith('o17f92ba6'));
  if (fp?.ring && fp.ring.length >= 3) {
    const c = centreOf(fp.ring);
    const R = fp.ring.reduce((s, p) => s + Math.hypot(p[0] - c[0], p[1] - c[1]), 0) / fp.ring.length;
    const s = seat(M, fp.ring), y = s.y;
    const cyl = (mat: MKey, r0: number, r1: number, ya: number, yb: number, seg: number, open = true) => {
      G.add(mat, new THREE.CylinderGeometry(r1, r0, yb - ya, seg, 1, open).translate(c[0], y + (ya + yb) / 2, c[1]));
    };
    const ann = (mat: MKey, r0: number, r1: number, yy: number, seg: number) => {
      G.add(mat, new THREE.RingGeometry(r0, r1, seg, 1).rotateX(-Math.PI / 2).translate(c[0], y + yy, c[1]));
    };
    const r1 = R, r2 = R * PAG.r2, r3 = R * PAG.r3;
    // tier 1: the outer ring of cells, white, a flat grey roof divided by radial walls, a parapet band
    cyl('white', r1, r1, s.lo - y - 1.5, PAG.h1, 40);
    cyl('stone', r1 + 0.2, r1 + 0.2, s.lo - y - 1.5, 0.5, 40);
    ann('concrete', r2, r1, PAG.h1, 40);
    cyl('offwhite', r1 + 0.15, r1 + 0.15, PAG.h1 - 0.1, PAG.h1 + 0.55, 40);
    const rib = M.unit('box', 'darkConcrete');
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2, rm = (r1 + r2) / 2;
      M.put(rib, c[0] + Math.cos(a) * rm, y + PAG.h1, c[1] + Math.sin(a) * rm, -a, r1 - r2, 0.45, 0.35);
    }
    // the cells' small ventilators round the outer wall (one per cell bay; 36 shown)
    const vent = M.unit('box', 'darkGlass');
    for (let k = 0; k < 36; k++) {
      const a = ((k + 0.5) / 36) * Math.PI * 2;
      M.put(vent, c[0] + Math.cos(a) * (r1 + 0.03), y + 2.9, c[1] + Math.sin(a) * (r1 + 0.03), -a + Math.PI / 2, 0.9, 0.5, 0.1);
    }
    // tier 2: the inner ring of cells
    cyl('white', r2, r2, PAG.h1, PAG.h2, 32);
    ann('concrete', r3, r2, PAG.h2, 32);
    cyl('offwhite', r2 + 0.12, r2 + 0.12, PAG.h2 - 0.1, PAG.h2 + 0.5, 32);
    // tier 3: the drum the bell stands on, with a gilded band
    cyl('white', r3, r3, PAG.h2, PAG.h3, 24);
    cyl('gold@0.5', r3 + 0.1, r3 + 0.1, PAG.h3 - 0.45, PAG.h3, 24);
    ann('offwhite', 0, r3, PAG.h3, 24);
    // the gilded bell stupa: base mouldings, bell, the inverted bowl, the lotus band, the banana bud, the hti
    const b = Math.min(PAG.bell, r3 - 0.6);
    const prof: [number, number][] = [
      [b * 1.02, 0], [b * 1.04, 0.5], [b * 0.96, 0.6], [b * 0.97, 1.1], [b * 0.92, 1.2],
      [b * 0.9, 2.2], [b * 0.84, 4.2], [b * 0.7, 6.4], [b * 0.5, 8.2], [b * 0.34, 9.2],
      [b * 0.3, 9.6], [b * 0.32, 10.0], [b * 0.24, 10.5], [b * 0.27, 11.0], [b * 0.19, 11.5],
      [b * 0.16, 12.6], [b * 0.09, 13.8], [0.05, 14.6],
    ];
    G.add('gold@0.5', lathe(prof, 24).translate(c[0], y + PAG.h3, c[1]));
    const hy = y + PAG.h3 + 14.4;
    G.add('gold@0.5', lathe([[0.06, 0], [0.9, 0.25], [0.7, 0.5], [0.08, 0.7]], 10).translate(c[0], hy, c[1]));
    G.add('gold@0.5', lathe([[0.05, 0], [0.55, 0.2], [0.4, 0.4], [0.06, 0.55]], 8).translate(c[0], hy + 0.6, c[1]));
    G.post('gold', c[0], c[1], hy, hy + 2.4, 0.07, 0.03, 4);
    G.add('lamp', new THREE.OctahedronGeometry(0.22, 0).translate(c[0], hy + 2.4, c[1]));
    // the porch on the west: a stair hall with a two-stage roof
    const W: V2 = [-east[0], -east[1]];
    const pc: V2 = [c[0] + W[0] * (r1 + 2.2), c[1] + W[1] * (r1 + 2.2)];
    const yaw = -Math.atan2(W[1], W[0]);
    G.box('white', pc[0], y + 1.6, pc[1], 5.0, 6.2, 6.0, yaw);
    G.box('darkGlass', pc[0] + W[0] * 2.52, y + 1.5, pc[1] + W[1] * 2.52, 0.06, 2.6, 2.0, yaw);
    hipRoof(M, pc, Math.atan2(W[1], W[0]) + Math.PI / 2, 6.2, 5.2, y + 4.7, 1.2, 'gold@0.4', { over: 0.4 });
    hipRoof(M, pc, Math.atan2(W[1], W[0]) + Math.PI / 2, 3.6, 3.0, y + 5.7, 1.0, 'gold@0.4', { over: 0.2 });
    // floodlights at the foot (the bell glows by its floodlit gold at night)
    keep.push(inset(fp.ring, -5));
    pagodaDone = true;
    notes.push('the three-tier pagoda of cells under the gilded bell');
  }

  // ---------------------------------------------------------------- the other buildings on their footprints
  let nb = 0;
  for (const f of all) {
    if (!f.ring || f.ring.length < 3 || f.id.startsWith('o17f92ba6') || !claimed(sites, f.ring)) continue;
    const role = Object.entries(ROLE).find(([k]) => f.id.startsWith(k))?.[1] ?? 'small';
    const ring = f.ring, A = ringArea(ring), s = seat(M, ring), y0 = s.y, ax = axes(ring);
    const L = ax.u1 - ax.u0, Wd = ax.v1 - ax.v0, cc = ax.P((ax.u0 + ax.u1) / 2, (ax.v0 + ax.v1) / 2);
    keep.push(inset(ring, -3));
    nb++;
    if (role === 'court') {
      // a single-storey quadrangle round a planted court, dark flat roof with skylights
      const d = Math.min(9, Wd / 3), h = y0 + STOREY;
      const wings = [ax.box(ax.u0, ax.u1, ax.v0, ax.v0 + d), ax.box(ax.u0, ax.u1, ax.v1 - d, ax.v1), ax.box(ax.u0, ax.u0 + d, ax.v0 + d, ax.v1 - d), ax.box(ax.u1 - d, ax.u1, ax.v0 + d, ax.v1 - d)];
      for (const w of wings) { G.prism('white', w, s.lo - 1.5, h, 'darkConcrete'); }
      G.walls('offwhite', ax.box(ax.u0 - 0.1, ax.u1 + 0.1, ax.v0 - 0.1, ax.v1 + 0.1), h - 0.1, h + 0.5);
      windows(ax.box(ax.u0, ax.u1, ax.v0, ax.v1), y0, 1, 3.4);
      const sky = M.unit('box', 'offwhite');
      for (let u = ax.u0 + 3; u < ax.u1 - 2; u += 6) for (const v of [ax.v0 + d / 2, ax.v1 - d / 2]) { const p = ax.P(u, v); M.put(sky, p[0], h, p[1], -ax.ang, 1.2, 0.6, 1.2); }
      const ctr = ax.P((ax.u0 + ax.u1) / 2, (ax.v0 + ax.v1) / 2);
      C.grove.tree(ctr[0], ctr[1], 3.2);
      continue;
    }
    if (role === 'hip') {
      // a hall under a red-tiled hipped roof on a deep eave (the big one is read as the main dhamma hall)
      const big = A > 400, eave = y0 + (big ? 5.6 : STOREY);
      const r = ax.box(ax.u0, ax.u1, ax.v0, ax.v1);
      body(r, y0, s.lo, eave);
      windows(r, y0, 1, big ? 4.0 : 3.2);
      hipRoof(M, cc, ax.ang, L, Wd, eave, Math.min(Wd * (big ? 0.17 : 0.28), 3.6), 'terracotta', { over: 1.0, soffit: 'offwhite' });
      continue;
    }
    if (role === 'tileEdge') {
      // white walls, a flat white roof and a sloping band of red tiles round its edge (the sunshade eave)
      const top = y0 + STOREY, r = ax.box(ax.u0, ax.u1, ax.v0, ax.v1);
      body(r, y0, s.lo, top + 0.6);
      windows(r, y0, 1);
      G.cap('offwhite', r, top + 0.6, 1);
      for (const e of ringEdges(r, 1)) {
        const o0 = 1.1, i0 = 0.0;
        const a0: V2 = [e.a[0] + e.n[0] * o0 - e.t[0] * o0, e.a[1] + e.n[1] * o0 - e.t[1] * o0];
        const b0: V2 = [e.b[0] + e.n[0] * o0 + e.t[0] * o0, e.b[1] + e.n[1] * o0 + e.t[1] * o0];
        const a1: V2 = [e.a[0] - e.n[0] * i0, e.a[1] - e.n[1] * i0], b1: V2 = [e.b[0] - e.n[0] * i0, e.b[1] - e.n[1] * i0];
        G.quad('terracotta', [a0[0], top, a0[1]], [b0[0], top, b0[1]], [b1[0], top + 0.65, b1[1]], [a1[0], top + 0.65, a1[1]], [e.n[0], 1, e.n[1]], true);
      }
      continue;
    }
    if (role === 'range') {
      // the long white two-storey range: flat roof with water tanks
      const top = y0 + 2 * 3.4 + 0.9;
      body(ring, y0, s.lo, top);
      G.cap('offwhite', ring, top, 1);
      G.walls('offwhite', inset(ring, -0.08), top - 0.1, top + 0.6);
      windows(ring, y0, 2);
      for (let u = ax.u0 + 3; u < ax.u1 - 2; u += 7) { const p = ax.P(u, (ax.v0 + ax.v1) / 2); G.post('black', p[0], p[1], top, top + 1.4, 0.6, 0.6, 8, false); }
      continue;
    }
    // dark-roofed and small blocks: plain plastered boxes with a parapet
    const top = y0 + (role === 'dark' ? STOREY : Math.max(3.2, Math.min(f.bh ?? 3.6, 6)));
    body(ring, y0, s.lo, top);
    G.cap(role === 'dark' ? 'darkConcrete' : 'concrete', ring, top - 0.4, 1);
    G.walls('offwhite', inset(ring, -0.06), top - 0.4, top + 0.2);
    if (A > 60) windows(ring, y0, 1);
  }
  notes.push(`${nb} halls, residences and service blocks on their footprints`);

  // ---------------------------------------------------------------- the gate, the wall, lamps and the grove
  const site = sites[0];
  let gate: V2 | null = null;
  const walk = kit.feature(lm, 'w1363041508');
  if (walk?.line?.length) gate = walk.line[0];
  if (!gate) {
    let best = -Infinity;
    for (const e of ringEdges(site, 8)) {
      const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2], d = m[0] * east[0] + m[1] * east[1];
      if (d > best) { best = d; gate = m; }
    }
  }
  if (gate) {
    // two white piers with lamps and a gilded cap, the gate opening facing the road
    const gy = M.g(gate[0], gate[1]);
    for (const sgn of [-1, 1]) {
      const p: V2 = [gate[0] + north[0] * 3.4 * sgn, gate[1] + north[1] * 3.4 * sgn];
      G.box('white', p[0], gy + 0.9, p[1], 0.9, 4.2, 0.9);
      G.box('gold@0.4', p[0], gy + 3.1, p[1], 1.1, 0.25, 1.1);
      G.add('lamp', new THREE.OctahedronGeometry(0.3, 0).translate(p[0], gy + 3.5, p[1]));
    }
    notes.push('the east gate where the paved walk meets the road');
  }
  longWall(C, sites, gate ? [gate] : [], 40, 'offwhite');
  // low garden lamps along the paved walks
  const bollard = M.unit('box', 'darkSteel'), glow = M.unit('box', 'lamp', false);
  for (const f of kit.features(lm, (x) => x.k === 'path' && !!x.l)) {
    const line = f.line!;
    let carry = 6;
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b2 = line[i + 1], len = Math.hypot(b2[0] - a[0], b2[1] - a[1]);
      if (len < 0.1) continue;
      const t: V2 = [(b2[0] - a[0]) / len, (b2[1] - a[1]) / len];
      for (let u = carry; u < len; u += 12) {
        const p: V2 = [a[0] + t[0] * u - t[1] * 1.8, a[1] + t[1] * u + t[0] * 1.8];
        if (keep.some((k) => inside(p, k))) continue;
        const y = M.g(p[0], p[1]);
        M.put(bollard, p[0], y - 0.3, p[1], 0, 0.14, 1.4, 0.14);
        M.put(glow, p[0], y + 1.1, p[1], 0, 0.3, 0.3, 0.3);
      }
      carry = ((carry - len) % 12 + 12) % 12;
    }
  }
  // the grove: broadleaf trees (neem, mango, rain trees) filling the compound, a few coconut palms
  const pts: V2[] = [];
  const inner = inset(site, 3);
  const [x0, x1] = [Math.min(...site.map((p) => p[0])), Math.max(...site.map((p) => p[0]))];
  const [z0, z1] = [Math.min(...site.map((p) => p[1])), Math.max(...site.map((p) => p[1]))];
  const paths = kit.features(lm, (x) => x.k === 'path' && !!x.l).map((x) => x.line!);
  const nearPath = (p: V2) => paths.some((l) => l.some((q, i) => {
    if (i + 1 >= l.length) return false;
    const r = l[i + 1], dx = r[0] - q[0], dz = r[1] - q[1], L2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dz) / L2));
    return Math.hypot(p[0] - q[0] - dx * t, p[1] - q[1] - dz * t) < 3;
  }));
  for (let x = x0 + 5; x < x1; x += 13) {
    for (let z = z0 + 5; z < z1; z += 13) {
      const p: V2 = [x + (M.rand() - 0.5) * 8, z + (M.rand() - 0.5) * 8];
      if (!inside(p, inner) || keep.some((k) => inside(p, k)) || nearPath(p)) continue;
      pts.push(p);
    }
  }
  for (const p of pts) {
    if (M.rand() < 0.1) C.grove.palm(p[0], p[1], 9 + M.rand() * 3);
    else C.grove.tree(p[0], p[1], 3.4 + M.rand() * 2.2);
  }
  notes.push(`${pts.length} trees`);

  C.build(group);
  return {
    group,
    animate: C.animate,
    notes: `Built ${notes.join(', ')}. Mapped: the site (OSM w1331642714), the paved walks and every satellite footprint on its outline; `
      + `traced on Esri imagery: the pagoda's rings and west porch and the roof type of each block; illustrated: all heights (the bell to about 26 m), `
      + `which block is which hall, the gate, the wall and the grove.${pagodaDone ? '' : ' The pagoda footprint o17f92ba6 is missing from the record.'}`,
  };
}
