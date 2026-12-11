// Brodie Castle ("Thenral", the breeze), on the north bank of the Adyar off Greenways Road: the house James Brodie of
// the East India Company built in 1796 to 1798 on an 11-acre grant, perhaps after the Brodie seat in Scotland, with
// sloping outer walls and two castellated turrets; at 65 ft it was among the tallest buildings outside George Town.
// Brodie drowned in the river in 1801; Sir Thomas Strange, the first Chief Justice of the Supreme Court of Madras, was
// its first tenant, and the Government bought it later. From 1956 it has housed the Central College of Carnatic Music,
// now the Tamil Nadu Government Music College (renamed Thenral in 1968). A white house on a cross plan: four two-storey
// arms round a central octagonal tower, round turrets in the two north corners, the long south arm (the drawing room
// that reaches towards the river) wrapped in two storeys of columned verandahs with an outside stair, and Brodie's
// steps down to the water. The PWD was given Rs 2 crore for lime-plaster restoration in early 2023 (due within a year);
// whether it is finished by November 2026 is not confirmed, so the house is shown white and whole.
//
// MAPPED (OSM, read from the record at build time): the house w211769428 on the attraction point n410623178: its cross
// plan gives the four arms (the narrow north arm and the wide east, south and west arms), the chamfered north corners
// where the turrets stand and the crossing where the tower rises; the Adyar r27943 to the south.
// MEASURED: Google 2.5D 8.6 m (the roofs); 65 ft (19.8 m) to the top of the tower (published).
// ILLUSTRATED (the 1939 photo; photos of a heritage walk posted on casualwalker.com in Nov 2023; satellite view): storey heights, the tower's octagon
// (8.6 m across, placed where the satellite view shows it, 4.1 m north and 2.7 m west of where the arms' axes cross)
// and its top stage, the turrets, the battlements, the verandahs and
// columns of the south arm, the outside stair (a T-shaped flight in the satellite view on the arm's east side), the
// pedimented porch at the north arm's end, the windows and shutters, the river steps.
// GUESSED: which arms carry verandahs besides the south arm; the porch; the battered plinth's height; the river steps'
// present state (Brodie's boating steps are recorded, not their survival).
// Sources: Madras Musings vol. 18 no. 18 (Jan 2009) and vol. 32 no. 20 (Feb 2023); sriramv.com 2 May 2013 ("The
// ill-fated castle on the Adyar"); The Local Brief 4 Jan 2023; navrangindia.blogspot.com (Oct 2021); casualwalker.com
// (INTACH walk photos); Wikimedia Commons "Thenral, aka Brodie Castle, in Chennai (1939)".
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, Colonial, archRing, colKeys, column, offsetEdges, pediment, ringEdges, at } from './_colonial';
import { face, outer } from './_stores';
import { balRun, merlons, Inst } from './_classical';
import { clean } from './_heritage';
import { rng } from './_towers';

const H1 = 5.0, HR = 9.8, HP = 10.6;
const WH: MKey = 'white', LIME: MKey = 'lime';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Colonial(kit, lm, 1798, 0.3);
  const M = C.M, G = M.G;
  const CI = new Inst(kit);
  const rand = rng(1796);
  const ring = clean(kit.ringLocal(lm));
  if (ring.length < 3) return { group, notes: 'Brodie Castle: no footprint mapped.' };
  const es = ringEdges(ring, 0);

  // ---------------------------------------------------------------- the arms and the crossing, from the cross plan
  const dN = C.dir(0), dE = C.dir(90), dS = C.dir(180), dW = C.dir(270);
  const tipN = outer(ring, dN), tipE = outer(ring, dE), tipS = outer(ring, dS), tipW = outer(ring, dW);
  const mid = (e: Edge): V2 => [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  const cross = (p: V2, q: V2, r: V2, s: V2): V2 => {
    const d1: V2 = [q[0] - p[0], q[1] - p[1]], d2: V2 = [s[0] - r[0], s[1] - r[1]];
    const den = d1[0] * d2[1] - d1[1] * d2[0];
    const t = ((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / (den || 1e-9);
    return [p[0] + d1[0] * t, p[1] + d1[1] * t];
  };
  const XA = cross(mid(tipN), mid(tipS), mid(tipE), mid(tipW));
  // the octagonal tower stands 4.1 m north and 2.7 m west of where the arms' axes cross (satellite view)
  const X0: V2 = [XA[0] + dN[0] * 4.1 - dE[0] * 2.65, XA[1] + dN[1] * 4.1 - dE[1] * 2.65];
  // the south arm's long sides, wrapped in verandahs with its river end
  const sE = face(ring, dE), sW = face(ring, dW);
  const verandah = es.map((e) => (e.i === sE.i || e.i === sW.i || e.i === tipS.i ? 2.6 : 0));
  // turrets: the short chamfers at the two north corners
  const turrets = es.filter((e) => e.len > 3 && e.len < 9 && (e.n[0] * C.dir(45)[0] + e.n[1] * C.dir(45)[1] > 0.85 || e.n[0] * C.dir(315)[0] + e.n[1] * C.dir(315)[1] > 0.85))
    .map((e) => { const m = mid(e); return [m[0] + e.n[0] * 0.6, m[1] + e.n[1] * 0.6] as V2; });

  // ---------------------------------------------------------------- the body: battered plinth, two storeys, parapet
  const inner = offsetEdges(ring, verandah);
  G.walls(LIME, inner, -1.5, HR);
  G.cap('terracotta', ring, HR, 1);
  G.cap(WH, ring, HR - 0.35, -1);
  G.cap('stone', ring, H1 - 0.05, 1);
  G.cap(WH, ring, H1 - 0.4, -1);
  // the sloping (battered) skirt round the outer walls, and the parapet with its coping
  for (let i = 0; i < es.length; i++) {
    const e = es[i];
    const a0 = at(e, 0, verandah[i] ? 0 : 0.55), b0 = at(e, e.len, verandah[i] ? 0 : 0.55);
    const a1 = at(e, 0, 0), b1 = at(e, e.len, 0);
    if (!verandah[i]) G.quad(WH, [a0[0], -1.0, a0[1]], [b0[0], -1.0, b0[1]], [b1[0], 1.6, b1[1]], [a1[0], 1.6, a1[1]], [e.n[0], 0.3, e.n[1]]);
    M.wallBox(WH, e, -0.1, e.len + 0.1, HR - 0.35, HR, 0.25, 0);
    M.wallQuad(WH, e, 0, e.len, HR, HP, 0.0);
    M.wallBox(WH, e, -0.05, e.len + 0.05, HP, HP + 0.12, 0.42, -0.35);
    M.wallBox(WH, e, -0.05, e.len + 0.05, H1 - 0.3, H1, 0.15, verandah[i] ? -verandah[i] : 0);
  }
  // the inner faces of the parapet, seen from the roof
  for (const e of ringEdges(ring, 0)) {
    const a = at(e, 0, -0.3), b = at(e, e.len, -0.3);
    G.quad(WH, [a[0], HR, a[1]], [b[0], HR, b[1]], [b[0], HP, b[1]], [a[0], HP, a[1]], [-e.n[0], 0, -e.n[1]]);
  }

  // ---------------------------------------------------------------- windows and doors on the walls
  const ie = ringEdges(inner, 0);
  for (let i = 0; i < ie.length; i++) {
    const e = ie[i];
    if (e.len < 2.5) continue;
    const n = Math.max(1, Math.round(e.len / 3.3)), bay = e.len / n;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * bay;
      // ground floor: round-headed openings with louvred leaves; first floor: tall windows with shutters
      M.wallQuad('weathered', e, u - 0.7, u + 0.7, 0.6, 3.3, 0.04);
      const fan = new THREE.CircleGeometry(0.7, 8, 0, Math.PI).rotateY(Math.atan2(e.n[0], e.n[1]));
      const p = at(e, u, 0.04);
      fan.translate(p[0], 3.3, p[1]);
      G.add('darkGlass', fan);
      fan.dispose();
      archRing(M, WH, e, u, 0.6, 1.4, 3.4, 0.18, 0.0, 0.06);
      M.wallQuad(rand() < 0.05 ? 'windowLit' : 'darkGlass', e, u - 0.62, u + 0.62, H1 + 0.6, H1 + 3.5, 0.04);
      M.wallBox('weathered', e, u - 1.25, u - 0.62, H1 + 0.6, H1 + 3.5, 0.06, 0);
      M.wallBox('weathered', e, u + 0.62, u + 1.25, H1 + 0.6, H1 + 3.5, 0.06, 0);
      M.wallBox(WH, e, u - 0.8, u + 0.8, H1 + 3.5, H1 + 3.75, 0.16, 0);
    }
  }

  // ---------------------------------------------------------------- the south arm's verandahs: columns, balustrades, stair
  const ck = colKeys(M, WH, WH, 8);
  for (let i = 0; i < es.length; i++) {
    if (!verandah[i]) continue;
    const e = es[i];
    const n = Math.max(2, Math.round(e.len / 3.1));
    for (let k = 0; k <= n; k++) {
      const p = at(e, 0.3 + (k * (e.len - 0.6)) / n, -0.3);
      column(M, ck, p[0], 0.6, p[1], H1 - 1.0, 0.27);
      column(M, ck, p[0], H1, p[1], HR - 0.35 - H1, 0.24);
    }
    balRun(C.P, at(e, 0.3, -0.3), at(e, e.len - 0.3, -0.3), H1, 1.0, { mat: 'white', slot: 'darkGranite', t: 0.22, pitch: 0.4, posts: 3.1 });
    // the verandah floor on its plinth
    const a = at(e, 0, 0), b = at(e, e.len, 0), c = at(e, e.len, -verandah[i]), d = at(e, 0, -verandah[i]);
    G.quad('stone', [a[0], 0.6, a[1]], [b[0], 0.6, b[1]], [c[0], 0.6, c[1]], [d[0], 0.6, d[1]], [0, 1, 0]);
    M.wallQuad(WH, e, 0, e.len, -1.5, 0.6, 0.0);
  }
  // the outside stair against the arm's east side: two flights rising to a landing at the first floor
  {
    const e = sE;
    const u = e.len * 0.62, w = 1.7, run = 6.5;
    for (const dir of [-1, 1]) {
      const n = 14;
      for (let k = 0; k < n; k++) {
        const s = (k + 0.5) / n;
        const p = at(e, u + dir * (1.2 + run * (1 - s)), 1.4);
        G.box('stone', p[0], (s * H1) / 2 - 0.3, p[1], run / n + 0.02, s * H1 + 0.6, w, Math.atan2(-e.t[1], e.t[0]));
      }
      balRun(C.P, at(e, u + dir * (1.2 + run), 1.4 + w / 2), at(e, u + dir * 1.2, 1.4 + w / 2), 0, 1.0, { mat: 'white', slot: 'darkGranite', t: 0.2, pitch: 0.4 });
    }
    const lp = at(e, u, 1.4);
    G.box('stone', lp[0], H1 / 2 - 0.3, lp[1], 2.6, H1 + 0.6, w + 0.2, Math.atan2(-e.t[1], e.t[0]));
  }

  // ---------------------------------------------------------------- the porch at the north arm's end
  {
    const e = tipN;
    const w = Math.min(e.len - 0.6, 6.0), d = 3.4;
    const pk = colKeys(M, WH, WH, 8);
    for (const s of [-1, -0.33, 0.33, 1]) {
      const p = at(e, e.len / 2 + (s * w) / 2, d - 0.4);
      column(M, pk, p[0], 0.6, p[1], H1 + 1.8 - 0.6, 0.3);
    }
    M.wallBox(WH, e, e.len / 2 - w / 2 - 0.3, e.len / 2 + w / 2 + 0.3, -1.0, 0.6, d + 0.6, 0);
    M.wallBox(WH, e, e.len / 2 - w / 2 - 0.3, e.len / 2 + w / 2 + 0.3, H1 + 1.8, H1 + 2.7, d + 0.1, 0);
    pediment(M, e, e.len / 2, w + 0.6, H1 + 2.7, 1.7, { wall: WH, trim: WH, depth: 0.8, off: d + 0.1, corn: 0.35 });
    const sp = at(e, e.len / 2, d + 1.3);
    for (let k = 0; k < 3; k++) G.box('stone', sp[0] + e.n[0] * k * 0.35, 0.4 - k * 0.2, sp[1] + e.n[1] * k * 0.35, w + 0.6, 0.4, 0.4, Math.atan2(-e.t[1], e.t[0]));
  }

  // ---------------------------------------------------------------- the octagonal tower over the crossing
  {
    const r = 4.65, top = 15.6;
    const oct = (rad: number, y0: number, y1: number) => {
      const g = new THREE.CylinderGeometry(rad, rad, y1 - y0, 8, 1, true, Math.PI / 8).translate(X0[0], (y0 + y1) / 2, X0[1]);
      return g;
    };
    G.add(LIME, oct(r, HR - 0.5, top));
    G.add(WH, oct(r + 0.25, top - 0.4, top));
    // tall round-headed windows on every other face, a band of small ones above
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const ap = r * Math.cos(Math.PI / 8);
      const p: V2 = [X0[0] + Math.sin(a) * (ap + 0.04), X0[1] + Math.cos(a) * (ap + 0.04)];
      const e: Edge = { a: [p[0] - Math.cos(a), p[1] + Math.sin(a)], b: [p[0] + Math.cos(a), p[1] - Math.sin(a)], len: 2, t: [Math.cos(a), -Math.sin(a)], n: [Math.sin(a), Math.cos(a)], i: 0 };
      if (k % 2 === 0) {
        M.wallQuad('darkGlass', e, 0.45, 1.55, HP + 0.6, HP + 3.2, 0);
        archRing(M, WH, e, 1.0, HP + 0.6, 1.1, 3.15, 0.14, 0.0, 0.05);
      } else M.wallQuad('darkGlass', e, 0.6, 1.4, top - 2.2, top - 1.2, 0);
    }
    // battlements round the tower top, then the small top stage with its own
    const m8: V2[] = [];
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + Math.PI / 8; m8.push([X0[0] + Math.sin(a) * (r + 0.1), X0[1] + Math.cos(a) * (r + 0.1)]); }
    for (let k = 0; k < 8; k++) merlons(CI, m8[k], m8[(k + 1) % 8], top, 1.0, 1.0, kit.mat('white'), 0.55, 0.35);
    G.add('terracotta', new THREE.CircleGeometry(r, 8, Math.PI / 8).rotateX(-Math.PI / 2).translate(X0[0], top - 0.3, X0[1]));
    const r2 = 2.0, top2 = 18.8;
    G.add(LIME, oct(r2, top - 0.3, top2));
    G.add(WH, oct(r2 + 0.2, top2 - 0.3, top2));
    const m2: V2[] = [];
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4 + Math.PI / 8; m2.push([X0[0] + Math.sin(a) * (r2 + 0.05), X0[1] + Math.cos(a) * (r2 + 0.05)]); }
    for (let k = 0; k < 8; k++) merlons(CI, m2[k], m2[(k + 1) % 8], top2, 0.9, 0.85, kit.mat('white'), 0.5, 0.3);
    G.add('terracotta', new THREE.CircleGeometry(r2, 8, Math.PI / 8).rotateX(-Math.PI / 2).translate(X0[0], top2 - 0.2, X0[1]));
    G.post('steel', X0[0], X0[1], top2, top2 + 4.5, 0.05, 0.04, 6);
  }

  // ---------------------------------------------------------------- the two castellated turrets in the north corners
  for (const c of turrets) {
    const r = 2.3, top = 13.2;
    G.post(LIME, c[0], c[1], -1.0, top, r, r, 12, true);
    G.post(WH, c[0], c[1], top - 0.35, top, r + 0.18, r + 0.18, 12, true);
    G.add('terracotta', new THREE.CircleGeometry(r, 12).rotateX(-Math.PI / 2).translate(c[0], top - 0.4, c[1]));
    const pts: V2[] = [];
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; pts.push([c[0] + Math.sin(a) * (r + 0.05), c[1] + Math.cos(a) * (r + 0.05)]); }
    for (let k = 0; k < 10; k++) merlons(CI, pts[k], pts[(k + 1) % 10], top, 0.85, 1.45, kit.mat('white'), 0.75, 0.3);
    for (const y of [3.0, 7.6]) {
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2 + 0.4;
        const n: V2 = [Math.sin(a), Math.cos(a)];
        const p: V2 = [c[0] + n[0] * (r + 0.03), c[1] + n[1] * (r + 0.03)];
        const e: Edge = { a: [p[0] - n[1] * 0.5, p[1] + n[0] * 0.5], b: [p[0] + n[1] * 0.5, p[1] - n[0] * 0.5], len: 1, t: [n[1], -n[0]], n, i: 0 };
        M.wallQuad('darkGlass', e, 0.3, 0.7, y, y + 1.5, 0);
      }
    }
  }

  // ---------------------------------------------------------------- Brodie's steps down to the river
  {
    const e = tipS;
    const w = 7.0, steps = 8, tread = 0.55;
    const yaw = Math.atan2(-e.t[1], e.t[0]);
    for (let k = 0; k < steps; k++) {
      const p = at(e, e.len / 2, 0.35 + (k + 0.5) * tread);
      const top = 0.55 - 0.13 * (k + 1);
      G.box('granite', p[0], top - 0.8, p[1], w, 1.6, tread + 0.02, yaw);
    }
    // low side walls that step down with the flight
    for (const s of [-1, 1]) {
      const a = at(e, e.len / 2 + (s * (w + 0.4)) / 2, 0.35), b = at(e, e.len / 2 + (s * (w + 0.4)) / 2, 0.35 + steps * tread);
      G.beam('stone', [a[0], 0.75, a[1]], [b[0], -0.3, b[1]], 0.4, 1.2);
    }
  }

  // ---------------------------------------------------------------- grounds: palms and trees round the house
  {
    const S = C.S;
    const pd = (e: Edge, u: number, off: number): V2 => at(e, u, off);
    const p1 = pd(tipN, -4, 10), p2 = pd(tipN, tipN.len + 4, 10), p3 = pd(tipE, tipE.len / 2, 9), p4 = pd(tipW, tipW.len / 2, 9);
    S.grove.palm(p1[0], p1[1], 11).palm(p2[0], p2[1], 10.5).tree(p3[0], p3[1], 4.5, 9).tree(p4[0], p4[1], 4.2, 8.5);
  }

  C.build(group);
  CI.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'The cross plan follows the OSM outline w211769428 (the house under the attraction point): the octagonal tower stands '
      + 'over the crossing of the arms, the turrets on the two chamfered north corners, the verandahs round the south arm '
      + 'facing the Adyar. Heights (roofs about 10 m, the tower 19.8 m as published), columns, stair, porch, battlements and '
      + 'the river steps are illustrated from 1939 and 2023 photos; shown restored and white, with only a watchman\'s light at night.',
  };
}
