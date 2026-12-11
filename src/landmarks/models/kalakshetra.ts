// Kalakshetra, Thiruvanmiyur: the arts academy Rukmini Devi Arundale founded in 1936 under the banyan at the Theosophical
// Society in Adyar, on its own wooded campus of about 100 acres here since the 1960s. Classes are held in cottages and in
// the open under the trees; a sapling of the great Adyar banyan was planted here in 1951, and staff and students meet
// under the banyan at the centre of the campus, with a Pillayar (Ganesha) shrine beneath it, for the morning prayer.
// The Bharata Kalakshetra auditorium (1982 to 1985) is a koothambalam, a Kerala temple theatre in timber and tile, first
// created by Appukuttan Nair; the Rukmini Arangam is the main auditorium, re-roofed by Benny Kuriakose & Associates.
//
// MAPPED (read from the record at build time): the site w29046944 (no terrain grid, so every part stands on the terrain
// heights its features carry); the koothambalam w364452479 (15.1 m in the 2.5D: its octagonal front hall, the rear
// hall and its rounded end, as the outline maps them) with OSM's theatre point n340891549 beside it and Google's place
// pin for the Bharata Kalakshetra Auditorium (plus code X7Q7+8XJ) at its north tip, where the satellite footprint
// o45676345 is its entrance porch; the Rukmini Arangam w364452661 (Google's pin X7P7+VM9 beside it, and the college's
// X7P7+RQ4); the cottages and classrooms, every other OSM building and satellite footprint whose centre lies in the
// site, at its measured height (Google 2.5D, 2023).
// TRACED (as compass offsets from mapped outlines): the main entrance on Kalakshetra Road (Google's "Kalakshetra Campus
// Main Entrance", plus code X7Q6+FW4) from the koothambalam; the banyan beside the small round shrine o538107de, taken to
// be the Pillayar shrine under it.
// FROM PHOTOGRAPHS AND DESCRIPTIONS (Google Maps photographs; Andal.io and RTF descriptions): steep tiled roofs on low
// walls, timber screens, cottage classrooms with verandahs and red-oxide floors, a historic thatched classroom; the
// koothambalam's tiered tiled roofs with a brass finial over the octagonal hall, as seen from above.
// ILLUSTRATED: the koothambalam's roof tiers, gables, screens and porch; which cottages are thatched and which tiled (by
// size, not surveyed); wall colours; the banyan's form and spread; the gatehouse's form.
// Sources: Andal.io "Kalakshetra Foundation" (the koothambalam, the Rukmini Arangam's roof, the 1951 banyan sapling, the
// Rukmini Devi Museum, the craft centre); Kalakshetra Foundation's own history pages; visitor pages (morning prayer under
// the banyan, the Pillayar beneath it, the 1985 inauguration); OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, inset, ringArea, ringEdges, seat, suppressed } from './_campus';
import { capHoles } from './_modern';
import { lean } from './_southit';
import { type EN, boundary, enFrame, groundKit, shrine } from './_univ';
import { banyan, hipRect, oldBlock, tiledRoof, wings } from './_colleges';
import { inside } from './_airport';

const ID = { KOOTH: 'w364452479', PORCH: 'o45676345-eb24-49', ARANGAM: 'w364452661', SHRINE: 'o538107de-703c-41', EXHIBIT: 'o0840edfe-73da-4b' };
/** traced [east, north] offsets: the main entrance from the koothambalam's centroid, the banyan's trunk from the shrine's */
const ENTRANCE: [number, number] = [-278.6, 58.1];
const BANYAN: [number, number] = [-10.1, -1.7];
const LATERITE: MKey = 'brick', TILE: MKey = 'terracotta', WOOD: MKey = 'bronze', LIME: MKey = 'lime', THATCH: MKey = 'sand';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1936);
  const M = C.M;
  const F = enFrame(kit, lm);
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const feat = (id: string) => kit.feature(lm, id);
  const ringOf = (id: string) => { const f = feat(id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const done = new Set<string>();
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!));
  const osmRings = blds.filter((f) => f.k === 'building').map((f) => f.ring!);

  // ================================================================ the koothambalam
  const k = ringOf(ID.KOOTH);
  if (k) {
    done.add(ID.KOOTH);
    const porch = ringOf(ID.PORCH);
    if (porch) done.add(ID.PORCH);
    koothambalam(C, k, hOf(feat(ID.KOOTH)!, 15.1), porch);
  } else notes.push('Koothambalam w364452479 not in the record.');

  // ================================================================ the Rukmini Arangam
  const ar = ringOf(ID.ARANGAM);
  if (ar) {
    done.add(ID.ARANGAM);
    oldBlock(C, ar, { wall: LIME, trim: LATERITE, plinthMat: LATERITE, floors: 1, fh: 4.8, roof: 'hip', tile: TILE, pitch: 0.5, over: 1.2, top: hOf(feat(ID.ARANGAM)!, 7.7), win: 'tall', bay: 3.0, lit: 0.5, cornice: false });
  }

  // ================================================================ the banyan and the Pillayar shrine beneath it
  const sh = ringOf(ID.SHRINE);
  if (sh) {
    done.add(ID.SHRINE);
    const c = centreOf(sh), g = M.g(c[0], c[1]);
    // a raised platform round the shrine, then the shrine facing east
    M.G.post('granite', c[0], c[1], g - 0.4, g + 0.35, 4.2, 4.4, 16);
    shrine(M, c, g + 0.35, -Math.atan2(F.east[1], F.east[0]), 0.75, { wall: LIME, tower: LIME, band: 'templeRed' });
    const bc = F.off(c, BANYAN[0], BANYAN[1]);
    banyan(M, bc, M.g(bc[0], bc[1]), { r: 17, h: 16, trunks: 10 });
    // the raised round platform under the tree where the assembly gathers
    M.G.post('stone', bc[0], bc[1], M.g(bc[0], bc[1]) - 0.4, M.g(bc[0], bc[1]) + 0.3, 3.2, 3.4, 14);
  }

  // ================================================================ the exhibition ground's hall
  const ex = ringOf(ID.EXHIBIT);
  if (ex) {
    done.add(ID.EXHIBIT);
    const st = seat(M, ex), eaves = st.y + Math.max(3.5, hOf(feat(ID.EXHIBIT)!, 6.9) - 2.2);
    M.G.walls('offwhite', ex, st.lo - 1.5, eaves);
    const { A, rects } = wings(ex);
    for (const q of rects.slice(0, 2)) hipRect(M, A, q, eaves, { mat: 'steel', over: 0.5, pitch: 0.28, gable: true, gableMat: 'offwhite', maxTop: st.y + hOf(feat(ID.EXHIBIT)!, 6.9) + 0.3, fascia: 'steel' });
  }

  // ================================================================ cottages, classrooms and every other building
  let nT = 0, nC = 0, nO = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    const r = f.ring!, c = centreOf(r), h = hOf(f, 5), A = ringArea(r), kk = hash(f.id);
    if (f.k === 'footprint' && osmRings.some((o) => inside(c, o))) continue;
    if (A < 22) { lean(C, r, Math.max(2.6, h), { wall: LIME, roof: TILE, coping: null, mode: 'none' }); nO++; continue; }
    if (A < 260 && h < 7.5 && (kk % 4) === 0) { thatched(C, r, h); nT++; continue; }
    if (A < 900 && h < 9) {
      oldBlock(C, r, { wall: pick<MKey>([LIME, 'cream', LIME, 'offwhite'], kk), trim: LATERITE, plinthMat: LATERITE, floors: h >= 7 ? 2 : 1, top: Math.max(h, 4.2), roof: 'hip', tile: pick<MKey>([TILE, 'brick', TILE], kk >> 3),
        pitch: 0.58, over: 1.1, win: 'rect', bay: 2.8, ww: 1.0, lit: 0.4, cornice: false, verandah: (e) => e.len > 7 && (kk % 3) === 0 && e.n[0] * F.east[0] + e.n[1] * F.east[1] > 0.5, pier: WOOD });
      nC++;
      continue;
    }
    lean(C, r, h, { wall: pick<MKey>([LIME, 'cream', 'offwhite'], kk), roof: 'concrete', glass: 'darkGlass', floor: 3.3, band: 0.42, mode: 'home', share: 0.4, minEdge: 5, coping: LATERITE });
    nO++;
  }

  // ================================================================ the woods: the campus is wooded west of the open exhibition
  // ground, more densely than the city's own tree layer shows here (illustrated: positions jittered on a grid)
  {
    const rand = mulberry(1951), allR = blds.map((f) => f.ring!);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const [x, z] of site) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const ex0 = ex ? centreOf(ex) : null;
    for (let x = x0 + 12; x < x1; x += 25) for (let z = z0 + 12; z < z1; z += 25) {
      const q: V2 = [x + (rand() - 0.5) * 14, z + (rand() - 0.5) * 14];
      if (!inside(q, inset(site, 6)) || allR.some((r) => inside(q, inset(r, -3.5)))) continue;
      // the open exhibition ground to the east stays open
      if (ex0 && Math.hypot(q[0] - ex0[0], q[1] - ex0[1]) < 130) continue;
      if (rand() < 0.15) C.grove.palm(q[0], q[1]); else C.grove.tree(q[0], q[1], 3.6 + rand() * 3.2);
    }
  }

  // ================================================================ the main entrance and the compound wall
  if (k) {
    const g0 = F.off(centreOf(k), ENTRANCE[0], ENTRANCE[1]);
    let best: Edge | null = null, bd = Infinity;
    for (const e of ringEdges(site, 3)) {
      const u = Math.max(0, Math.min(e.len, (g0[0] - e.a[0]) * e.t[0] + (g0[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(g0[0] - q[0], g0[1] - q[1]);
      if (d < bd) { bd = d; best = e; }
    }
    const gaps: [V2, number][] = [];
    if (best) {
      const u = Math.max(5, Math.min(best.len - 5, (g0[0] - best.a[0]) * best.t[0] + (g0[1] - best.a[1]) * best.t[1]));
      const gp = at(best, u, -2.4);
      padippura(C, gp, best.n);
      gaps.push([gp, 6.5]);
    }
    boundary(M, site, 2.0, { mat: LATERITE, cop: TILE, closed: true, step: 25, gaps });
  }

  C.build(group);
  notes.unshift(`Kalakshetra: the koothambalam (the Bharata Kalakshetra auditorium) with its tiered tiled roofs over the octagonal hall, `
    + `the rear hall and the porch on its mapped outline; the Rukmini Arangam; the banyan with the Pillayar shrine beneath it; ${nC} tiled `
    + `cottages and classrooms, ${nT} thatched open classrooms and ${nO} other buildings on their mapped footprints at their 2.5D heights; `
    + `the gatehouse on Kalakshetra Road. Roof tiers, which classrooms are thatched, the banyan's spread and colours are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];
const yawOf = (n: V2) => Math.atan2(n[0], n[1]);

// ================================================================================================== the koothambalam

/**
 * The koothambalam: on the mapped outline, low laterite walls with a band of timber screens; over the octagonal front
 * hall (the widest part of the outline) a deep skirt of tiles, a clerestory of screens and a steep octagonal pyramid
 * with a brass finial; over the rear hall a steep gabled roof with timber gable screens and a hipped end; the entrance
 * porch at the front with its own gable on timber posts and brass lamps.
 */
function koothambalam(C: Campus, r: V2[], h: number, porch: V2[] | null) {
  const M = C.M, A = axes(r);
  const st = seat(M, r), y0 = st.y, base = st.lo - 1.5, wallTop = y0 + 4.2;
  // the octagon: where the outline is widest
  let um = (A.u0 + A.u1) / 2, wm = 0;
  for (let u = A.u0 + 1; u < A.u1 - 1; u += 0.5) { const w = A.width(u); if (w > wm) { wm = w; um = u; } }
  const R = wm / 2, oc = A.P(um, (A.v0 + A.v1) / 2);
  // which end is the front: the end nearer the octagon
  const frontLo = um - A.u0 < A.u1 - um;
  M.G.walls(LATERITE, r, base, wallTop);
  for (const e of ringEdges(r, 2)) {
    M.wallQuad(WOOD, e, 0.4, e.len - 0.4, y0 + 1.1, wallTop - 0.3, 0.06);
    const n = Math.max(1, Math.round(e.len / 0.5)), bar = M.unit('box', 'darkGranite');
    for (let k = 1; k < n; k++) { const p = at(e, (e.len * k) / n, 0.1); M.put(bar, p[0], y0 + 1.1, p[1], -Math.atan2(e.t[1], e.t[0]), 0.08, wallTop - y0 - 1.4, 0.06); }
    M.wallQuad('granite', e, 0, e.len, y0 - 1.5, y0 + 0.7, 0.08);
  }
  capHoles(M, 'darkConcrete', r, [], wallTop - 0.05);
  // the octagonal hall's roof: a skirt of tiles, a clerestory of screens, the steep pyramid and the finial
  const ang = A.ang + Math.PI / 8;
  const ring8 = (rad: number, y: number): V3[] => Array.from({ length: 8 }, (_, k) => { const a = ang + (k * Math.PI) / 4; return [oc[0] + Math.cos(a) * rad, y, oc[1] + Math.sin(a) * rad] as V3; });
  const band = (lo: V3[], hi: V3[], m: MKey) => {
    for (let k = 0; k < 8; k++) { const a = lo[k], b = lo[(k + 1) % 8], c = hi[(k + 1) % 8], d = hi[k]; const mx = (a[0] + b[0]) / 2 - oc[0], mz = (a[2] + b[2]) / 2 - oc[1]; M.G.quad(m, a, b, c, d, [mx, 0.9, mz]); }
  };
  const yS0 = wallTop - 0.2, yS1 = y0 + Math.min(h * 0.5, 7.4), yC = yS1 + 1.3, yP = y0 + h - 0.6;
  const skirt0 = ring8(R + 1.5, yS0), skirt1 = ring8(R * 0.7, yS1);
  band(skirt0, skirt1, TILE);
  band(ring8(R * 0.7, yS1 - 0.05), ring8(R * 0.7, yC), WOOD);
  const top0 = ring8(R * 0.7 + 0.9, yC), apex: V3 = [oc[0], yP, oc[1]];
  for (let k = 0; k < 8; k++) { const a = top0[k], b = top0[(k + 1) % 8]; M.G.triF(TILE, a, b, apex, [(a[0] + b[0]) / 2 - oc[0], 0.8, (a[2] + b[2]) / 2 - oc[1]]); }
  // fascia boards at the skirt's eaves
  for (let k = 0; k < 8; k++) { const a = skirt0[k], b = skirt0[(k + 1) % 8]; M.G.quad(WOOD, [a[0], a[1] - 0.3, a[2]], [b[0], b[1] - 0.3, b[2]], b, a, [(a[0] + b[0]) / 2 - oc[0], 0, (a[2] + b[2]) / 2 - oc[1]]); }
  M.G.post('gold', oc[0], oc[1], yP - 0.2, yP + 0.5, 0.35, 0.22, 8);
  M.G.post('gold', oc[0], oc[1], yP + 0.5, yP + 1.6, 0.22, 0.03, 8);
  M.G.add('gold', new THREE.SphereGeometry(0.3, 8, 4).translate(oc[0], yP + 0.75, oc[1]));
  // the rear hall: the outline behind the octagon under a steep gable, its rounded end under hips
  const uCut = frontLo ? um + R * 0.75 : um - R * 0.75;
  const rear = frontLo ? A.cut(uCut, A.u1 + 1, A.v0 - 1, A.v1 + 1) : A.cut(A.u0 - 1, uCut, A.v0 - 1, A.v1 + 1);
  if (rear.length >= 3) {
    const wg = wings(rear, [], A.ang, 1.2);
    const big = wg.rects.slice().sort((a, b) => (b[1] - b[0]) * (b[3] - b[2]) - (a[1] - a[0]) * (a[3] - a[2]));
    big.forEach((q, i) => {
      if (Math.min(q[1] - q[0], q[3] - q[2]) < 1.5) return;
      hipRect(M, wg.A, q, wallTop - 0.2, { mat: TILE, over: 1.3, pitch: 0.7, gable: i === 0, gableMat: WOOD, maxTop: y0 + Math.min(h - 4.5, 10.5), fascia: WOOD });
    });
  }
  // the porch at the front: a small gabled roof on timber posts, brass lamps
  if (porch) {
    const ps = seat(M, porch), py = ps.y;
    const pw = wings(porch);
    for (const q of pw.rects.slice(0, 1)) {
      // posts at the porch's corners
      const cs: V2[] = [pw.A.P(q[0] + 0.4, q[2] + 0.4), pw.A.P(q[1] - 0.4, q[2] + 0.4), pw.A.P(q[1] - 0.4, q[3] - 0.4), pw.A.P(q[0] + 0.4, q[3] - 0.4)];
      for (const c of cs) M.G.post(WOOD, c[0], c[1], py - 0.3, py + 3.4, 0.16, 0.16, 6);
      hipRect(M, pw.A, q, py + 3.4, { mat: TILE, over: 0.8, pitch: 0.85, gable: true, gableMat: WOOD, fascia: WOOD });
      for (const c of cs.slice(0, 2)) M.G.box('lamp', c[0], py + 2.6, c[1], 0.3, 0.45, 0.3);
    }
    M.G.box('granite', centreOf(porch)[0], py - 0.1, centreOf(porch)[1], 6, 0.5, 6, -A.ang);
  }
}

/** An open classroom under a thatched hipped roof on timber posts, on a low plinth with a red-oxide floor. */
function thatched(C: Campus, r: V2[], h: number) {
  const M = C.M, st = seat(M, r), y = st.y, eaves = y + 2.6;
  M.G.prism('templeRed', inset(r, 0.2), st.lo - 0.6, y + 0.45, 'templeRed');
  const post = M.unit('cyl', WOOD);
  for (const e of ringEdges(r, 1.5)) {
    const n = Math.max(1, Math.round(e.len / 3.2));
    for (let k = 0; k < n; k++) { const p = at(e, (e.len * k) / n, -0.3); M.put(post, p[0], y + 0.4, p[1], 0, 0.2, eaves - y - 0.3, 0.2); }
  }
  tiledRoof(M, r, eaves, { mat: THATCH, over: 1.1, pitch: 0.8, maxTop: y + Math.max(h, 4.5) + 0.4, fascia: 'weathered', soffit: 'weathered' });
}

/** The gatehouse on Kalakshetra Road: laterite piers, a steep tiled gable roof on timber posts over the drive, timber gates. */
function padippura(C: Campus, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = yawOf(n), span = 6.5, dep = 4.0;
  for (const s of [-1, 1]) for (const d of [-dep / 2 + 0.4, dep / 2 - 0.4]) {
    const q: V2 = [p[0] + t[0] * s * (span / 2 + 0.5) + n[0] * d, p[1] + t[1] * s * (span / 2 + 0.5) + n[1] * d];
    M.G.box(LATERITE, q[0], g + 1.2, q[1], 1.0, 3.0, 0.8, yaw);
    M.G.post(WOOD, q[0], q[1], g + 2.7, g + 3.6, 0.15, 0.15, 6);
  }
  const Q = (u: number, d: number): V2 => [p[0] + t[0] * u + n[0] * d, p[1] + t[1] * u + n[1] * d];
  const rr: V2[] = [Q(-span / 2 - 1, -dep / 2), Q(span / 2 + 1, -dep / 2), Q(span / 2 + 1, dep / 2), Q(-span / 2 - 1, dep / 2)];
  const A = axes(rr, Math.atan2(t[1], t[0]));
  hipRect(M, A, [A.u0, A.u1, A.v0, A.v1], g + 3.6, { mat: TILE, over: 0.8, pitch: 0.8, gable: true, gableMat: WOOD, fascia: WOOD });
  for (const s of [-1, 1]) {
    const a: V2 = [p[0] + t[0] * s * span / 2, p[1] + t[1] * s * span / 2], b: V2 = [a[0] - t[0] * s * 3.0, a[1] - t[1] * s * 3.0];
    M.G.quad(WOOD, [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.3, b[1]], [a[0], g + 2.3, a[1]], [n[0], 0, n[1]], true);
  }
  M.G.box('lamp', p[0] + n[0] * (dep / 2 + 0.2), g + 2.9, p[1] + n[1] * (dep / 2 + 0.2), 0.3, 0.4, 0.3, yaw);
}

export { type V2, type V3, type EN };
