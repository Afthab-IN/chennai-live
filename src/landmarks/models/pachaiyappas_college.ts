// Pachaiyappa's College, Chetpet, on Poonamallee High Road: founded on 1 January 1842 as Pachaiyappa's Central
// Institution in George Town from the bequest of Pachaiyappa Mudaliar, the first institution in South India not funded by
// the British; on this campus since the 1940s. Its colour is green; its buildings are washed in yellow and cream with
// green trim, and the main building carries the college's name in big green Tamil letters.
//
// MAPPED (read from the record at build time): the site w28162037 (no terrain grid, so every part stands on the terrain
// heights its features carry); the two quadrangle buildings r5401207 (10.2 m in the 2.5D) and r5401206 (6.8 m) round
// their courts (OSM inner rings); the long block w355671432; every other OSM building and satellite footprint whose
// centre lies in the site, at its measured height (Google 2.5D, 2023); the playing fields are the tiles' own ground
// (Pachayappas Ground w393560234). Google's place pin for the college (plus code 36FM+M73) falls between the two
// quadrangles, on the axis of the entrance from Poonamallee High Road.
// TRACED (OSM's Pachaiyappa's College metro station n5329907482 across the road, as a compass offset from r5401207): the
// main gate on Poonamallee High Road and the drive between the quadrangles.
// FROM PHOTOGRAPHS (Google Maps photographs, 2019 to 2022): the gate's arch on teal pillars with cream capitals (its sign
// is not legible in the photograph, so the lintel is left plain); the
// name PACHAIYAPPA'S COLLEGE in raised letters on a sloping planted bed inside it; a small white domed pavilion behind a
// lawn; the main building's parapet with பச்சையப்பன் கல்லூரி in green over a cream wall; the department blocks in
// yellow with green sunshades and green name boards.
// ILLUSTRATED: the quadrangles' storeys and arcades (Indo-Saracenic arches round the courts, as Wikipedia describes the
// college's architecture), which facade carries the green letters, the pavilion's place, every window rhythm and the
// colours of the plain blocks.
// Sources: Wikipedia "Pachaiyappa's College" (1842, Indo-Saracenic and South Indian architecture, green); OSM; Esri
// World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, centreOf, ringArea, ringEdges, suppressed } from './_campus';
import { lean } from './_southit';
import { boundary, dome, enFrame, groundKit, label } from './_univ';
import { oldBlock } from './_colleges';
import { inside } from './_airport';

const ID = { QUAD1: 'r5401207', QUAD2: 'r5401206', LONG: 'w355671432' };
/** traced [east, north] offsets from the first quadrangle's centroid: the gate on the road, the pavilion inside it */
const GATE: [number, number] = [-99.5, 129.0];
const PAVILION: [number, number] = [-85.7, 70.5];
const YELLOW: MKey = 'paintYellow', CREAM: MKey = 'cream', GREEN: MKey = 'paintGreen';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1842);
  const M = C.M;
  const F = enFrame(kit, lm);
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const feat = (id: string) => kit.feature(lm, id);
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const done = new Set<string>();
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!));
  const osmRings = blds.filter((f) => f.k === 'building').map((f) => f.ring!);
  const road = F.north;   // Poonamallee High Road runs along the north side

  // ================================================================ the two quadrangles
  for (const id of [ID.QUAD1, ID.QUAD2]) {
    const f = feat(id);
    if (!f?.ring) continue;
    done.add(id);
    const h = hOf(f, 8), holes = (f.holes ?? []).filter((q) => q.length >= 3);
    const res = oldBlock(C, f.ring, { wall: CREAM, trim: GREEN, plinthMat: 'stone', floors: h >= 8 ? 2 : 1, top: Math.max(h, 6.5), roof: 'flat', parapet: 1.1, parapetMat: 'white',
      win: 'arch', bay: 3.2, ww: 1.2, lit: 0.3, holes, verandah: (_e, court) => court, arcade: true, point: 1.18 });
    if (id === ID.QUAD1) {
      // the college's name in green on the parapet of the front facing the road
      const fe = ringEdges(f.ring, 20).sort((a, b) => (b.n[0] * road[0] + b.n[1] * road[1]) - (a.n[0] * road[0] + a.n[1] * road[1]))[0];
      if (fe) {
        const mid = fe.len / 2;
        M.wallBox(CREAM, fe, mid - 16, mid + 16, res.eaves, res.top + 3.4, 0.4);
        M.wallBox('white', fe, mid - 16.3, mid + 16.3, res.top + 3.4, res.top + 3.7, 0.6);
        label(C, group, 'பச்சையப்பன் கல்லூரி', at(fe, mid, 0.42), res.top + 0.85, fe.n, { h: 2.4, color: '#2f9a4f', maxW: 30, glow: 0.35, off: 0.02 });
        for (const dx of [-0.6, 0, 0.6]) M.wallQuad(GREEN, fe, mid + dx - 0.15, mid + dx + 0.15, res.top + 2.4, res.top + 3.2, 0.43);
      }
    }
  }

  // ================================================================ the long block
  const lg = feat(ID.LONG);
  if (lg?.ring) {
    done.add(ID.LONG);
    oldBlock(C, lg.ring, { wall: YELLOW, trim: GREEN, floors: 3, top: hOf(lg, 12.3), roof: 'flat', parapet: 0.9, parapetMat: 'white', win: 'rect', bay: 3.2, lit: 0.35, cornice: true });
    sunshades(C, lg.ring, hOf(lg, 12.3), 3);
  }

  // ================================================================ every other building
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    const r = f.ring!, c = centreOf(r), h = hOf(f, 6), A = ringArea(r), k = hash(f.id);
    if (f.k === 'footprint' && osmRings.some((o) => inside(c, o))) continue;
    n++;
    if (A < 60 || h < 3.5) { lean(C, r, Math.max(2.8, h), { wall: pick<MKey>([YELLOW, CREAM, 'offwhite'], k), roof: 'concrete', coping: null, mode: 'none' }); continue; }
    if (f.k === 'building' && A > 200) {
      const fl = h >= 9.5 ? 3 : h >= 6 ? 2 : 1;
      oldBlock(C, r, { wall: pick<MKey>([YELLOW, YELLOW, CREAM], k), trim: GREEN, floors: fl, top: h, roof: 'flat', parapet: 0.8, parapetMat: 'white', win: 'rect', bay: 3.2, lit: 0.35 });
      sunshades(C, r, h, fl);
      continue;
    }
    lean(C, r, h, { wall: pick<MKey>([YELLOW, CREAM, 'offwhite'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.3, band: 0.42, mode: 'office', share: 0.35, minEdge: 5, coping: 'white' });
  }

  // ================================================================ the gate, the name bed, the pavilion, the compound wall
  const q1 = feat(ID.QUAD1)?.ring;
  if (q1) {
    const anchor = centreOf(q1), g0 = F.off(anchor, GATE[0], GATE[1]);
    let best: Edge | null = null, bd = Infinity;
    for (const e of ringEdges(site, 3)) {
      const u = Math.max(0, Math.min(e.len, (g0[0] - e.a[0]) * e.t[0] + (g0[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(g0[0] - q[0], g0[1] - q[1]);
      if (d < bd) { bd = d; best = e; }
    }
    const gaps: [V2, number][] = [];
    if (best) {
      const u = Math.max(6, Math.min(best.len - 6, (g0[0] - best.a[0]) * best.t[0] + (g0[1] - best.a[1]) * best.t[1]));
      const gp = at(best, u, -0.8);
      gateArch(C, group, gp, best.n);
      nameBed(C, group, at(best, u, -14), best.n);
      gaps.push([gp, 8]);
    }
    pavilion(C, F.off(anchor, PAVILION[0], PAVILION[1]));
    boundary(M, site, 2.0, { mat: CREAM, cop: GREEN, closed: true, step: 25, gaps });
  }

  C.build(group);
  notes.unshift(`Pachaiyappa's College: the two quadrangle buildings with arcades round their courts, the main front's parapet with the `
    + `college's name in green Tamil letters, the long block and ${n} other buildings on their mapped footprints at their 2.5D heights; the `
    + `gate arch on Poonamallee High Road (placed opposite the metro station), the name bed and the domed pavilion follow photographs; `
    + `storeys, arcades, the pavilion's place and the colours are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];
const yawOf = (n: V2) => Math.atan2(n[0], n[1]);

/** Green sunshades (chhajjas) over the windows of every floor. */
function sunshades(C: Campus, r: V2[], h: number, floors: number) {
  const M = C.M, key = M.unit('bar', GREEN), fh = Math.max(3, (h - 1.4) / floors), y0 = M.under(r).hi;
  for (const e of ringEdges(r, 5)) {
    for (let f = 0; f < floors; f++) { const p = at(e, e.len / 2, 0.05); M.onWall(key, p[0], y0 + 0.6 + f * fh + fh - 0.75, p[1], e.n, e.len - 1.0, 0.12, 0.6); }
  }
}

/** The gate arch on Poonamallee High Road: two teal pillars with cream capitals, an arched lintel, iron gates. */
function gateArch(C: Campus, group: THREE.Group, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = yawOf(n), span = 9.0;
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (span / 2 + 0.7), p[1] + t[1] * s * (span / 2 + 0.7)];
    M.G.box('paintCyan', q[0], g + 2.9, q[1], 1.3, 6.4, 1.3, yaw);
    M.G.box(CREAM, q[0], g + 6.25, q[1], 1.7, 0.5, 1.7, yaw);
    M.G.box(YELLOW, q[0], g + 6.9, q[1], 1.2, 0.8, 1.2, yaw);
    dome(M, YELLOW, q, g + 7.3, 0.6, 0.7, 'bulb', 8, 3);
    M.G.box('lamp', q[0], g + 1.6, q[1], 0.25, 0.4, 1.35, yaw);
  }
  // the lintel and an arched head under it
  M.G.box(CREAM, p[0], g + 6.0, p[1], span + 1.2, 0.9, 0.9, yaw);
  M.G.box(YELLOW, p[0], g + 6.75, p[1], 4.5, 0.8, 0.7, yaw);
  const arc = new THREE.Shape();
  arc.moveTo(-span / 2, 4.6); arc.lineTo(span / 2, 4.6); arc.lineTo(span / 2, 5.55); arc.lineTo(-span / 2, 5.55);
  const ag = new THREE.ShapeGeometry(arc, 1);
  for (const s of [1, -1]) {
    const nn: V2 = [n[0] * s, n[1] * s];
    const m4 = new THREE.Matrix4().makeBasis(new THREE.Vector3(nn[1], 0, -nn[0]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nn[0], 0, nn[1])).setPosition(p[0] + nn[0] * 0.46, g, p[1] + nn[1] * 0.46);
    M.G.add('paintCyan', ag, m4);
  }
  ag.dispose();
  void group;
  // the gates, standing open
  for (const s of [-1, 1]) {
    const a: V2 = [p[0] + t[0] * s * span / 2, p[1] + t[1] * s * span / 2], b: V2 = [a[0] - n[0] * 3.8, a[1] - n[1] * 3.8];
    M.G.quad('darkSteel', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.2, b[1]], [a[0], g + 2.2, a[1]], [t[0], 0, t[1]], true);
  }
}

/** The name in raised letters on a sloping planted bed inside the gate, with a white kerb. */
function nameBed(C: Campus, group: THREE.Group, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = yawOf(n), L = 18, D = 3.2, tilt = 0.42;
  // the bed: a wedge rising away from the viewer on the road side
  const P = (u: number, d: number, y: number): V3 => [p[0] + t[0] * u + n[0] * d, g + y, p[1] + t[1] * u + n[1] * d];
  M.G.quad('grass', P(-L / 2, D / 2, 0.3), P(L / 2, D / 2, 0.3), P(L / 2, -D / 2, 0.3 + D * Math.tan(tilt)), P(-L / 2, -D / 2, 0.3 + D * Math.tan(tilt)), [n[0], 2, n[1]]);
  M.G.box('white', p[0] + n[0] * (D / 2 + 0.15), g + 0.15, p[1] + n[1] * (D / 2 + 0.15), L + 0.6, 0.6, 0.3, yaw);
  for (const s of [-1, 1]) M.G.box('white', p[0] + t[0] * s * (L / 2 + 0.15), g + 0.6, p[1] + t[1] * s * (L / 2 + 0.15), 0.3, 1.5, D + 0.6, yaw);
  M.G.box('white', p[0] - n[0] * (D / 2 + 0.15), g + 0.9, p[1] - n[1] * (D / 2 + 0.15), L + 0.6, 1.9, 0.3, yaw);
  const m = C.kit.textPanel("PACHAIYAPPA'S COLLEGE", { height: 1.6, color: '#2a5a3a', bg: null, glow: 0.3, weight: 'bold' });
  const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
  if (w > L - 1) m.scale.setScalar((L - 1) / w);
  m.position.set(p[0] + n[0] * 0.05, g + 0.3 + (D / 2) * Math.tan(tilt) + 0.08, p[1] + n[1] * 0.05);
  m.rotation.set(-(Math.PI / 2 - tilt), yaw, 0, 'YXZ');
  group.add(m);
}

/** A small white domed pavilion on a stepped plinth: four piers with arches, a cornice and a dome with a finial. */
function pavilion(C: Campus, p: V2) {
  const M = C.M, g = M.g(p[0], p[1]), a = 2.4;
  for (let k = 0; k < 3; k++) M.G.box('white', p[0], g + 0.15 + k * 0.3, p[1], 2 * a + 3 - k, 0.6, 2 * a + 3 - k);
  for (const [e, s] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) M.G.box('white', p[0] + e * (a - 0.35), g + 3.0, p[1] + s * (a - 0.35), 0.7, 3.6, 0.7);
  M.G.box('white', p[0], g + 5.05, p[1], 2 * a + 0.6, 0.6, 2 * a + 0.6);
  M.G.box(GREEN, p[0], g + 5.4, p[1], 2 * a + 0.8, 0.12, 2 * a + 0.8);
  M.G.post('white', p[0], p[1], g + 5.4, g + 6.1, a * 0.9, a * 0.9, 12);
  dome(M, 'white', p, g + 6.1, a * 0.88, a * 1.0, 'bulb', 14, 5);
  M.G.post('gold', p[0], p[1], g + 6.1 + a, g + 6.9 + a, 0.07, 0.02, 6);
  M.G.box('bronze', p[0], g + 1.6, p[1], 0.8, 1.6, 0.8);
}

export { type V2, type V3 };
