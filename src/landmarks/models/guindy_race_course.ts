// Guindy Race Course (OSM way 1128388923), the Madras Race Club's course at Guindy since 1777 (81 cawnies granted
// that year, 35 more in 1804): a 2,335 m oval-triangular turf track with an inner sand track, three stands on the home
// straight with an air-conditioned box between the first two (the Bobbili and Venkatagiri stand of 1920-1931 and the
// members' stands named after Dr. M. A. M. Ramaswamy, one with a view over the city from its top; OSM maps four
// grandstand footprints), the paddock and weighing rooms, the Guindy Lodge of 1931, the clubhouse and swimming pool
// (with a treadmill pool for the horses), and the stables on the south towards Five Furlong Road. The Madras Gymkhana
// Club's golf course lay on the infield.
//
// STATE IN NOVEMBER 2026 (the owner's rule: as it stands today). The Government of Tamil Nadu ended the club's lease of
// 160.86 acres on 6 September 2024 and took possession, sealing the premises, on 9 September 2024. On 4 October 2024
// revenue officials dug up the golf course to make ponds for flood relief; the Greater Chennai Corporation has since
// dug four ponds (about 5 m deep, mapped here) and deepened two older ones, and planted bio-swales; the last race
// meeting reported is the Indian Turf Invitation Cup of 1-2 March 2025. 118 acres went to the Department of
// Horticulture for an eco park: a Rs 25 crore tender (June 2025), the High Court's leave for the ponds and the park
// (October-November 2025; the Supreme Court barred permanent structures pending the suit, 30 October 2025), Phase 1
// (Rs 37.85 crore: theme gardens, play areas, bird habitats, aquatic gardens, lawns, viewing decks, shaded walks) laid
// on 4 March 2026 and "starting to take shape" in July 2026; parts were already in use by May 2026. No demolition of
// the stands, club buildings or stables has been reported, and the main suit is still pending.
//   AS BUILT here: the track and its rails, the stands, the club buildings, the paddock, the pool, the stables, the
//   four new ponds and the two older ones (all mapped).
//   WORKS IN PROGRESS here (illustrated): gravel walks round the ponds with rows of young trees in guards, earthen
//   banks with stone pitching at the ponds, a site office of porta cabins with a materials yard, two excavators, earth
//   heaps and a stretch of green hoarding. Their places are the modeller's; no plan of Phase 1 has been published.
//
// MAPPED (read from the record at build time): the outline w1128388923; the track r15100686 (its outer edge and the
// inner edge, the hole); the four grandstands w1128397331, w1128390599, w1128397332, w1128397333 at their 2.5D
// heights; the club buildings (the courtyard clubhouse w1128397330, the oval paddock w1128397329, w1128397326,
// w1128397327, the Madras Race Club office w1131689100, the Gymkhana golf pavilion w1128380711 and annexe clubhouse
// w1128397334) and every other building and footprint the tiles leave to the model (the stable rows on the south lobe,
// sheds, quarters) at their 2.5D heights; the horses' pool w857710389; the ponds w1459251535, w1459251536,
// w1459251537, w1543286693 (dug 2024-2025), r19970187 and the reservoir w1128384521 (older, deepened).
// TRACED (Esri World Imagery, WorldView-3, 4 March 2026): the stands' roofs (two blue sections on the long stand,
// grey on the tall stand, dark sheet on the southern two) and their terraces facing the track; the courtyard of the
// clubhouse; the oval paddock with its ring; the small island in the north-east pond.
// ILLUSTRATED: the stands' tiers, roof slopes and back facades; the winning post and the judges' box; the rails' post
// spacing; the eco park works (see above); trees round the club.
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery (4 Mar 2026); Wikipedia "Guindy Race Course";
// sriramv.com (2015); veludharan.blogspot.com (Sept 2016: three stands, the VIP enclosure, 2,335 m track, the pool and
// treadmill); DT Next (2024-2025: the golf course dug up on 4 Oct 2024; the High Court orders of Oct and Nov 2025);
// SpiritOfChennai (27 Oct 2026, updated 13 Nov 2026); chennaionline.com (8 May 2026); Live Chennai (4 Mar 2026,
// Phase 1 foundation); thehawk.in / Social News XYZ (23 June 2025, the tender); Chennai Updates on X (2 Dec 2024,
// 6 Jul 2026).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type MKey, type V2, type V3, axes, centreOf, ringEdges } from './_campus';
import { medSite, gateOn } from './_medcampus';
import { block } from './_modern';
import { cabins, excavator, heap, hoarding } from './_itparks';
import { parkHouse } from './_rides';
import { insetRing } from './_memorial';
import { inside, ringDist } from './_airport';

const ID = {
  TRACK: 'r15100686', POOL: 'w857710389',
  STANDS: [
    { id: 'w1128397331', roof: 'cladding' as MKey, tiers: 2 },
    { id: 'w1128390599', roof: 'paintBlue' as MKey, tiers: 1 },
    { id: 'w1128397332', roof: 'darkSteel' as MKey, tiers: 1 },
    { id: 'w1128397333', roof: 'darkSteel' as MKey, tiers: 1 },
  ],
  CLUB: 'w1128397330', PADDOCK: 'w1128397329', HALL_G: 'w1128397326', HALL_D: 'w1128397327', MRC: 'w1131689100',
  GOLF_PAV: 'w1128380711', GOLF_CLUB: 'w1128397334',
  NEW_PONDS: ['w1459251535', 'w1459251536', 'w1459251537', 'w1543286693'], OLD_PONDS: ['r19970187', 'w1128384521'],
};
/** the small island in the north-east pond (traced) */
const ISLAND: V2 = [124, 214];

const sub2 = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const len2 = (a: V2) => Math.hypot(a[0], a[1]);
const unit2 = (a: V2): V2 => { const l = len2(a) || 1; return [a[0] / l, a[1] / l]; };
const dot2 = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1777);
  const { group, C, M } = S;
  const G = M.G, rand = M.rand, notes: string[] = [];
  const track = S.byId(ID.TRACK);
  const outer = track?.ring ?? [], inner = track?.holes?.[0] ?? [];
  const nearestOn = (r: V2[], p: V2): V2 => {
    let best: V2 = p, bd = Infinity;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
      const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0;
      const q: V2 = [a[0] + dx * t, a[1] + dz * t], d = len2(sub2(p, q));
      if (d < bd) { bd = d; best = q; }
    }
    return best;
  };

  // ================================================================ the track: running rails on both edges
  let posts = 0;
  for (const r of [outer, inner]) if (r.length >= 3) posts += rails(M, r);
  if (outer.length >= 3) notes.push(`The 2,335 m track (mapped) with white running rails on its outer and inner edges (${posts} posts); no racing since March 2025.`);

  // ================================================================ the stands on the home straight
  let standMid: V2 | null = null;
  for (const s of ID.STANDS) {
    const f = S.byId(s.id);
    if (!f?.ring || outer.length < 3) continue;
    S.done.add(f.id);
    const c = centreOf(f.ring), toward = unit2(sub2(nearestOn(outer, c), c));
    grandstand(M, f.ring, S.hOf(f, 14), s.roof, toward, s.tiers);
    if (s.id === 'w1128390599') standMid = c;
  }
  notes.push('The four stands on the home straight at their 2.5D heights, terraces facing the track under their roofs (two blue sections on the long stand, grey on the tall two-tier stand, taken to be the Ramaswamy stand, dark sheet on the southern two), cream back facades; which stand carries which name is not verified.');
  // the winning post and the judges' box opposite the long stand
  if (standMid && inner.length >= 3 && outer.length >= 3) {
    const qo = nearestOn(outer, standMid), qi = nearestOn(inner, qo), y = M.g(qi[0], qi[1]);
    G.post('white', qi[0], qi[1], y - 0.3, y + 3.2, 0.12, 0.12, 6);
    G.post('red', qi[0], qi[1], y + 3.0, y + 3.5, 0.45, 0.45, 12);
    const jb: V2 = [qo[0] - (qi[0] - qo[0]) * 0.12, qo[1] - (qi[1] - qo[1]) * 0.12], yj = M.g(jb[0], jb[1]);
    G.box('white', jb[0], yj + 2.8, jb[1], 3.2, 6.4, 3.2);
    G.box('darkGlass', jb[0], yj + 5.2, jb[1], 3.3, 1.1, 3.3);
    G.box('roofRed', jb[0], yj + 6.2, jb[1], 3.8, 0.3, 3.8);
  }

  // ================================================================ the club buildings, the paddock, the pool
  const club: Record<string, (f: LocalFeature) => void> = {
    [ID.CLUB]: (f) => block(M, f.ring!, S.hOf(f, 7), 'punchedOffice', { wall: 'cream', roof: 'terracotta', parapet: 0.9 }),
    [ID.PADDOCK]: (f) => paddock(M, f.ring!, S.hOf(f, 9)),
    [ID.HALL_G]: (f) => block(M, f.ring!, S.hOf(f, 7), 'shed', { wall: 'cream', roof: 'roofGreen' }),
    [ID.HALL_D]: (f) => block(M, f.ring!, S.hOf(f, 7), 'shed', { wall: 'cream', roof: 'darkSteel' }),
    [ID.MRC]: (f) => block(M, f.ring!, S.hOf(f, 7), 'punchedOffice', { wall: 'offwhite', roof: 'concrete' }),
    [ID.GOLF_PAV]: (f) => parkHouse(M, f.ring!, S.hOf(f, 5), 'r', { wall: 'cream' }),
    [ID.GOLF_CLUB]: (f) => block(M, f.ring!, S.hOf(f, 6.6), 'house', { wall: 'cream', roof: 'concrete' }),
  };
  for (const [id, fn] of Object.entries(club)) { const f = S.byId(id); if (f?.ring) { S.done.add(id); fn(f); } }
  const pool = S.byId(ID.POOL)?.ring;
  if (pool && pool.length >= 3) {
    const y = M.under(pool).mid;
    G.walls('white', pool, y - 0.5, y + 0.35);
    G.cap('paintCyan', insetRing(pool, 0.4), y + 0.05, 1);
    G.walls('white', insetRing(pool, 0.4), y + 0.05, y + 0.35);
  }
  notes.push('The club: the courtyard clubhouse, the oval paddock with its walking ring and stepped viewing round the parade ring, the halls, the Madras Race Club office, the Gymkhana golf pavilion and annexe clubhouse, the horses\' pool.');

  // ================================================================ every other building: stables, quarters, sheds
  let nb = 0, ns = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    nb++;
    const ring = b.ring!, h = Math.max(3.2, S.hOf(b, 4)), A = Math.abs(areaOf(ring)), ax = axes(ring);
    const long = (ax.u1 - ax.u0) / Math.max(1, ax.v1 - ax.v0);
    // the stable rows: long one-storey blocks under pitched sheet roofs with a door every 3.6 m
    if (h < 5.6 && A > 140 && long > 1.7) { stableRow(M, ring, h); ns++; continue; }
    if (A < 45) { parkHouse(M, ring, h, rand() < 0.5 ? 'c' : 'd'); continue; }
    block(M, ring, Math.min(h, 12), h > 7.5 ? 'punchedOffice' : 'house', { wall: 'cream', palette: ['cream', 'offwhite', 'stone'] });
  }
  notes.push(`${nb} other buildings at their 2.5D heights, ${ns} of them stable rows with pitched roofs and stable doors.`);

  // ================================================================ the ponds (mapped) with banks and pitching (works)
  const ponds = [...ID.NEW_PONDS, ...ID.OLD_PONDS].map((id) => S.byId(id)).filter((f): f is LocalFeature => !!f?.ring && f.ring.length >= 4);
  for (const p of ponds) bank(M, p.ring!, ID.NEW_PONDS.includes(p.id));
  if (ponds.some((p) => p.id === 'w1459251537')) {
    const y = M.g(ISLAND[0], ISLAND[1]);
    G.post('boulder', ISLAND[0], ISLAND[1], y - 1.2, y + 0.5, 6.5, 7.5, 9);
    for (let k = 0; k < 4; k++) C.grove.tree(ISLAND[0] + Math.cos(k * 1.7) * 3.5, ISLAND[1] + Math.sin(k * 1.7) * 3.5, 2.2 + rand(), 5.5);
  }
  notes.push(`The ponds: four dug in 2024-2025 and two older ones deepened (all mapped), with earthen banks and stone pitching; a small wooded island in the north-east pond (traced).`);

  // ================================================================ the eco park works in progress (illustrated)
  if (inner.length >= 3) {
    const infield = insetRing(inner, 8);
    const ok = (p: V2, pad: number) => inside(p, infield) && !ponds.some((q) => inside(p, q.ring!) || ringDist(p, q.ring!) < pad);
    // gravel walks 14 m out from the four new ponds, with saplings in guards both sides
    let walk = 0, saplings = 0;
    const guard = M.unit('cyl', 'paintGreen'), sap = M.custom('grc:sapling', 'green', () => coneGeo(1.0, 2.4));
    for (const p of ponds.filter((q) => ID.NEW_PONDS.includes(q.id))) {
      const loop = insetRing(p.ring!, -14).filter((q) => inside(q, infield));
      if (loop.length < 6) continue;
      walk += gravel(M, loop, 3.0);
      for (const off of [-3.2, 3.2]) {
        const line = insetRing(loop, off);
        for (let i = 0; i < line.length; i++) {
          const a = line[i], b = line[(i + 1) % line.length], L = len2(sub2(b, a));
          for (let s = 0; s < L; s += 9) {
            const q: V2 = [a[0] + (b[0] - a[0]) * (s / L), a[1] + (b[1] - a[1]) * (s / L)];
            if (!ok(q, 2)) continue;
            const y = M.g(q[0], q[1]);
            M.put(guard, q[0], y, q[1], 0, 0.9, 1.1, 0.9);
            M.put(sap, q[0], y + 0.6, q[1], rand() * 6, 0.8 + rand() * 0.3, 0.8 + rand() * 0.4, 0.8 + rand() * 0.3);
            saplings++;
          }
        }
      }
    }
    // the works: a site office near the north gate, a materials yard, excavators at two ponds, earth heaps, hoarding
    const north = S.kit.toLocal(lm, lm.x, lm.z - 1);
    let apex: V2 = inner[0];
    for (const p of inner) if (dot2(p, north) > dot2(apex, north)) apex = p;
    const yard: V2 = [apex[0] - north[0] * 70, apex[1] - north[1] * 70];
    if (ok(yard, 10)) {
      cabins(C, yard[0], yard[1], 0.6, 4, { wall: 'white', roof: 'paintBlue' });
      for (let k = 0; k < 5; k++) heap(C, [yard[0] + 18 + k * 7, yard[1] - 10 + (k % 2) * 6], 3 + rand() * 2, 1.5 + rand(), { mat: k % 2 ? 'sand' : 'ochre' });
      const hl: V2[] = [[yard[0] - 15, yard[1] - 18], [yard[0] + 55, yard[1] - 18], [yard[0] + 55, yard[1] + 14]];
      hoarding(C, hl, { h: 2.4, mat: 'paintGreen', band: 'white' });
    }
    let ne = 0;
    for (const id of ['w1543286693', 'w1459251535']) {
      const f = ponds.find((q) => q.id === id);
      if (!f) continue;
      const e = ringEdges(f.ring!, 8)[0];
      if (!e) continue;
      const p: V2 = [e.a[0] + e.t[0] * e.len / 2 + e.n[0] * 9, e.a[1] + e.t[1] * e.len / 2 + e.n[1] * 9];
      if (!ok(p, 4)) continue;
      excavator(C, p[0], p[1], Math.atan2(e.n[1], -e.n[0]) + Math.PI, { body: 'paintYellow', reach: 5.5, slew: 0.3 });
      heap(C, [p[0] + e.t[0] * 7 + e.n[0] * 4, p[1] + e.t[1] * 7 + e.n[1] * 4], 3.5, 1.8, { mat: 'ochre' });
      ne++;
    }
    notes.push(`Eco park Phase 1 works in progress (illustrated places): ${Math.round(walk)} m of gravel walks round the new ponds with ${saplings} young trees in green guards, a site office of porta cabins with earth heaps behind a green hoarding near the north gate, and ${ne} excavators at the ponds.`);
  }

  // ================================================================ the club gate on Race Course Road: closed, two lamps
  const gate = gateOn(S, ['w1568168849', 'w604135765'], null, 0.6);
  if (gate) {
    const t: V2 = [gate.n[1], -gate.n[0]], y = M.g(gate.p[0], gate.p[1]), yaw = Math.atan2(-t[1], t[0]);
    for (const sd of [-1, 1]) {
      const q: V2 = [gate.p[0] + t[0] * sd * 4.2, gate.p[1] + t[1] * sd * 4.2];
      G.box('cream', q[0], y + 1.2, q[1], 0.9, 3.0, 0.9, yaw);
      G.box('lamp', q[0], y + 2.95, q[1], 0.45, 0.5, 0.45, yaw);
      const leaf: V2 = [gate.p[0] + t[0] * sd * 1.9, gate.p[1] + t[1] * sd * 1.9];
      G.box('darkSteel', leaf[0], y + 1.0, leaf[1], 3.6, 1.9, 0.1, yaw);
    }
    notes.push('The club gate on Race Course Road, shut since the premises were sealed, with its two lamps.');
  }

  // ================================================================ trees round the club (the infield stays open)
  let nt = 0;
  const clubC = S.blds.filter((b) => b.ring && centreOf(b.ring)[0] < -250).map((b) => centreOf(b.ring!));
  const cluster: V2 = clubC.length ? [clubC.reduce((s0, p) => s0 + p[0], 0) / clubC.length, clubC.reduce((s0, p) => s0 + p[1], 0) / clubC.length] : [-380, -150];
  for (let k = 0; k < 140 && nt < 45; k++) {
    const p: V2 = [cluster[0] + (rand() - 0.5) * 160, cluster[1] + (rand() - 0.5) * 420];
    if (!inside(p, S.site) || (outer.length && inside(p, outer)) || S.blds.some((b) => inside(p, b.ring!) || ringDist(p, b.ring!) < 4)) continue;
    if (rand() < 0.3) C.grove.palm(p[0], p[1], 9 + rand() * 4); else C.grove.tree(p[0], p[1], 3.5 + rand() * 3, 8 + rand() * 5);
    nt++;
  }
  notes.push(`${nt} trees and palms round the club buildings (illustrated). The course is sealed and dark at night.`);

  C.build(group);
  notes.unshift('Guindy Race Course in November 2026: the track, stands, club and stables standing but idle since the September 2024 takeover; the ponds dug on the old golf course; the eco park works in progress.');
  // the course is sealed: no animate hook, so the buildings' windows stay dark at night; only the gate lamps glow
  return { group, notes: notes.join(' ') };
}

// ================================================================================================== parts

type Mdl = ReturnType<typeof medSite>['M'];

function areaOf(r: V2[]): number { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }

/** A low-poly young tree crown: a five-sided cone of radius r and height h, base at y = 0. */
function coneGeo(r: number, h: number): THREE.BufferGeometry {
  const pos: number[] = [];
  for (let k = 0; k < 5; k++) {
    const a0 = (k / 5) * Math.PI * 2, a1 = ((k + 1) / 5) * Math.PI * 2;
    pos.push(Math.cos(a0) * r, 0, Math.sin(a0) * r, 0, h, 0, Math.cos(a1) * r, 0, Math.sin(a1) * r);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** White running rails along a ring: posts every 9 m and a rail strip at 1.1 m (both faces). Returns the posts. */
function rails(M: Mdl, ring: V2[]): number {
  const G = M.G, post = M.unit('box', 'white');
  let n = 0, carry = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = len2(sub2(b, a));
    if (L < 0.2) continue;
    const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    G.quad('white', [a[0], ya + 0.95, a[1]], [b[0], yb + 0.95, b[1]], [b[0], yb + 1.15, b[1]], [a[0], ya + 1.15, a[1]], [-(b[1] - a[1]), 0, b[0] - a[0]], true);
    for (let s = carry; s < L; s += 9) {
      const q: V2 = [a[0] + (b[0] - a[0]) * (s / L), a[1] + (b[1] - a[1]) * (s / L)];
      M.put(post, q[0], M.g(q[0], q[1]) - 0.2, q[1], 0, 0.1, 1.35, 0.1);
      n++;
      carry = s + 9 - L;
    }
    if (carry < 0) carry = 0;
  }
  return n;
}

/**
 * A grandstand on its footprint: raked terraces on the side towards the track rising to the back, the enclosed back
 * block under them with a cream facade, and a roof sloping down towards the track on slender columns. Two tiers for the
 * tall stand (an upper deck over the lower terrace).
 */
function grandstand(M: Mdl, ring: V2[], h: number, roof: MKey, toward: V2, tiers: number) {
  const G = M.G, A = axes(ring), st = M.under(ring), y0 = st.mid;
  // the v direction towards the track
  const pv = A.P(0, 1), c0 = A.P(0, 0), vdir = unit2(sub2(pv, c0));
  const fs = dot2(vdir, toward) > 0 ? 1 : -1;
  const vFront = fs > 0 ? A.v1 : A.v0, vBack = fs > 0 ? A.v0 : A.v1;
  const V = (f: number) => vBack + (vFront - vBack) * f;       // f = 0 at the back, 1 at the front
  const P = (u: number, f: number, y: number): V3 => { const q = A.P(u, V(f)); return [q[0], y, q[1]]; };
  const out: V3 = [toward[0], 0, toward[1]];
  const u0 = A.u0, u1 = A.u1;
  const seatTop = y0 + Math.min(h * 0.5, tiers > 1 ? 10 : 7.5), rows = tiers > 1 ? 10 : 9, fTer = 0.38;
  // the back block (enclosures, bars, the box) to the top of the terrace, cream with windows on the back
  const backRing = A.cut(u0, u1, Math.min(V(0), V(fTer)), Math.max(V(0), V(fTer)));
  if (backRing.length >= 3) {
    G.walls('cream', backRing, st.lo - 1.5, seatTop);
    for (const e of ringEdges(backRing, 4)) {
      if (dot2(e.n, toward) > 0.5) continue;
      M.wallQuad('stone', e, 0, e.len, st.lo - 1, y0 + 0.6, 0.04);
      const k = Math.max(1, Math.floor(e.len / 4.2));
      for (let i = 0; i < k; i++) {
        const u = (e.len * (i + 0.5)) / k;
        M.wallQuad('darkGlass', e, u - 1.0, u + 1.0, y0 + 1.0, y0 + 3.4, 0.05);
        if (seatTop - y0 > 6) M.wallQuad('darkGlass', e, u - 0.9, u + 0.9, y0 + 4.6, y0 + 6.4, 0.05);
      }
    }
  }
  // the terrace: rows stepping down from the back block to the front wall by the track
  for (let r = 0; r < rows; r++) {
    const fa = fTer + ((1 - fTer) * r) / rows, fb = fTer + ((1 - fTer) * (r + 1)) / rows;
    const ya = seatTop - ((seatTop - (y0 + 1.1)) * r) / rows, yb = seatTop - ((seatTop - (y0 + 1.1)) * (r + 1)) / rows;
    G.quad(r % 2 ? 'concrete' : 'stone', P(u0, fa, ya), P(u1, fa, ya), P(u1, fb, ya), P(u0, fb, ya), [0, 1, 0]);
    G.quad('darkConcrete', P(u0, fb, ya), P(u1, fb, ya), P(u1, fb, yb), P(u0, fb, yb), out);
  }
  // the terrace's end walls and the front wall
  for (const u of [u0, u1]) {
    const sd: V3 = [P(u, 0.5, 0)[0] - P((u0 + u1) / 2, 0.5, 0)[0], 0, P(u, 0.5, 0)[2] - P((u0 + u1) / 2, 0.5, 0)[2]];
    G.quad('cream', P(u, fTer, st.lo - 1), P(u, 1, st.lo - 1), P(u, 1, y0 + 1.1), P(u, fTer, seatTop), sd, true);
  }
  G.quad('white', P(u0, 1, st.lo - 1), P(u1, 1, st.lo - 1), P(u1, 1, y0 + 1.3), P(u0, 1, y0 + 1.3), out);
  // an upper deck for the tall stand: a second terrace over the back half at mid height
  let roofBack = y0 + h;
  if (tiers > 1) {
    const yd = seatTop + 3.2, top2 = y0 + h - 4.5;
    G.prism('cream', [A.P(u0, V(0)), A.P(u1, V(0)), A.P(u1, V(0.55)), A.P(u0, V(0.55))], seatTop, yd, 'concrete');
    for (let r = 0; r < 6; r++) {
      const fa = 0.1 + (0.55 * r) / 6, fb = 0.1 + (0.55 * (r + 1)) / 6;
      const ya = top2 - ((top2 - yd) * r) / 6, yb = top2 - ((top2 - yd) * (r + 1)) / 6;
      G.quad(r % 2 ? 'concrete' : 'stone', P(u0, fa, ya), P(u1, fa, ya), P(u1, fb, ya), P(u0, fb, ya), [0, 1, 0]);
      G.quad('darkConcrete', P(u0, fb, ya), P(u1, fb, ya), P(u1, fb, yb), P(u0, fb, yb), out);
    }
    G.quad('cream', P(u0, 0, seatTop), P(u1, 0, seatTop), P(u1, 0, top2 + 0.5), P(u0, 0, top2 + 0.5), [-out[0], 0, -out[2]]);
    for (const u of [u0, u1]) {
      const sd: V3 = [P(u, 0.3, 0)[0] - P((u0 + u1) / 2, 0.3, 0)[0], 0, P(u, 0.3, 0)[2] - P((u0 + u1) / 2, 0.3, 0)[2]];
      G.quad('cream', P(u, 0, seatTop), P(u, 0.65, seatTop), P(u, 0.65, yd), P(u, 0, top2 + 0.5), sd, true);
    }
    roofBack = y0 + h;
  }
  // the roof: from the back at h down towards the track over the back two thirds of the terrace (the front rows are
  // open, as the imagery shows), on slender columns
  const fr = tiers > 1 ? 0.8 : 0.7, roofFront = roofBack - 2.2;
  G.quad(roof, P(u0 - 0.5, -0.02, roofBack), P(u1 + 0.5, -0.02, roofBack), P(u1 + 0.5, fr, roofFront), P(u0 - 0.5, fr, roofFront), [out[0] * 0.2, 1, out[2] * 0.2], true);
  G.quad('cream', P(u0 - 0.5, -0.02, roofBack), P(u1 + 0.5, -0.02, roofBack), P(u1 + 0.5, -0.02, seatTop), P(u0 - 0.5, -0.02, seatTop), [-out[0], 0, -out[2]]);
  for (const u of [u0 - 0.5, u1 + 0.5]) {
    const sd: V3 = [P(u, 0.5, 0)[0] - P((u0 + u1) / 2, 0.5, 0)[0], 0, P(u, 0.5, 0)[2] - P((u0 + u1) / 2, 0.5, 0)[2]];
    G.triF('cream', P(u, -0.02, seatTop), P(u, -0.02, roofBack), P(u, 0.35, seatTop + (roofBack - seatTop) * 0.9), sd, true);
  }
  // the fascia along the roof's front edge, and the columns under it standing on the terrace
  G.quad('white', P(u0 - 0.5, fr, roofFront - 0.7), P(u1 + 0.5, fr, roofFront - 0.7), P(u1 + 0.5, fr, roofFront), P(u0 - 0.5, fr, roofFront), out);
  const ncol = Math.max(2, Math.round((u1 - u0) / 8)), fc = fr - 0.03;
  const yAt = (f: number) => (f <= fTer ? seatTop : seatTop - ((seatTop - (y0 + 1.1)) * (f - fTer)) / (1 - fTer));
  for (let k = 0; k <= ncol; k++) {
    const u = u0 + ((u1 - u0) * k) / ncol, q = A.P(u, V(fc));
    G.post('white', q[0], q[1], yAt(fc) - 0.2, roofFront - 0.6, 0.16, 0.16, 6);
  }
}

/** The paddock: an oval two-storey ring building round the parade ring, with stepped viewing inside. */
function paddock(M: Mdl, ring: V2[], h: number) {
  const G = M.G, st = M.under(ring), y0 = st.mid, inner = insetRing(ring, 4.5), ring2 = insetRing(ring, 7.5), sand = insetRing(ring, 11);
  G.walls('cream', ring, st.lo - 1.5, y0 + h);
  for (const e of ringEdges(ring, 2)) M.wallQuad('darkGlass', e, 0.3, e.len - 0.3, y0 + 1.2, y0 + 2.6, 0.04);
  if (inner.length >= 3) {
    G.walls('cream', inner, y0 + 2.5, y0 + h, 0);
    capRing(G, ring, inner, y0 + h, 'darkConcrete');
    // the stepped viewing round the ring, down to the walking ring and the sand oval
    for (let k = 0; k < 4; k++) {
      const a = insetRing(ring, 4.5 + k * 0.75), b = insetRing(ring, 5.25 + k * 0.75), y = y0 + 2.4 - k * 0.55;
      if (a.length < 3 || b.length < 3) break;
      capRing(G, a, b, y, k % 2 ? 'concrete' : 'stone');
      G.walls('darkConcrete', b, y - 0.55, y);
    }
    if (ring2.length >= 3 && sand.length >= 3) capRing(G, ring2, sand, y0 + 0.12, 'asphalt');
    if (sand.length >= 3) G.cap('sand', sand, y0 + 0.14, 1);
  }
}

function capRing(G: Mdl['G'], outerR: V2[], innerR: V2[], y: number, m: MKey) {
  if (outerR.length !== innerR.length) return;
  for (let i = 0; i < outerR.length; i++) {
    const j = (i + 1) % outerR.length;
    G.quad(m, [outerR[i][0], y, outerR[i][1]], [outerR[j][0], y, outerR[j][1]], [innerR[j][0], y, innerR[j][1]], [innerR[i][0], y, innerR[i][1]], [0, 1, 0]);
  }
}

/** A stable row: a long one-storey block with stable doors on its long faces and a pitched sheet roof. */
function stableRow(M: Mdl, ring: V2[], h: number) {
  const G = M.G, A = axes(ring), st = M.under(ring), y0 = st.mid, eave = y0 + Math.max(2.9, h - 1.0), rise = Math.min(1.4, (A.v1 - A.v0) * 0.2);
  G.walls('offwhite', ring, st.lo - 1.5, eave);
  for (const e of ringEdges(ring, 6)) {
    M.wallQuad('stone', e, 0, e.len, st.lo - 1, y0 + 0.4, 0.04);
    for (let u = 1.6; u < e.len - 1.2; u += 3.6) M.wallQuad('paintMaroon', e, u - 0.65, u + 0.65, y0, y0 + 2.2, 0.05);
  }
  const vm = (A.v0 + A.v1) / 2, P = (u: number, v: number, y: number): V3 => { const q = A.P(u, v); return [q[0], y, q[1]]; };
  for (const [va, vb] of [[A.v0 - 0.8, vm], [A.v1 + 0.8, vm]]) {
    const q = A.P(0, va), c = A.P(0, vm);
    G.quad('roofRed', P(A.u0 - 0.5, va, eave - 0.2), P(A.u1 + 0.5, va, eave - 0.2), P(A.u1 + 0.5, vb, eave + rise), P(A.u0 - 0.5, vb, eave + rise), [q[0] - c[0], 3, q[1] - c[1]]);
  }
  for (const u of [A.u0, A.u1]) {
    const q = A.P(u, vm), c = A.P((A.u0 + A.u1) / 2, vm);
    G.triF('offwhite', P(u, A.v0, eave), P(u, A.v1, eave), P(u, vm, eave + rise), [q[0] - c[0], 0, q[1] - c[1]]);
  }
}

/** A pond's earthen bank: a sloped berm round the water, stone pitching on its inner face for the new ponds. */
function bank(M: Mdl, ring: V2[], pitched: boolean) {
  const G = M.G, mid = insetRing(ring, -2.5), outerR = insetRing(ring, -6);
  if (mid.length !== ring.length || outerR.length !== ring.length) return;
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const y = (p: V2) => M.g(p[0], p[1]);
    const a: V3 = [ring[i][0], y(ring[i]) - 0.05, ring[i][1]], b: V3 = [ring[j][0], y(ring[j]) - 0.05, ring[j][1]];
    const c: V3 = [mid[j][0], y(mid[j]) + 0.9, mid[j][1]], d: V3 = [mid[i][0], y(mid[i]) + 0.9, mid[i][1]];
    const e: V3 = [outerR[j][0], y(outerR[j]) + 0.05, outerR[j][1]], f: V3 = [outerR[i][0], y(outerR[i]) + 0.05, outerR[i][1]];
    G.quad(pitched ? 'granite' : 'grass', a, b, c, d, [0, 1, 0]);
    G.quad('grass', d, c, e, f, [0, 1, 0]);
  }
}

/** A gravel walk along a closed ring, w wide, laid 0.12 m over the ground. Returns its length. */
function gravel(M: Mdl, ring: V2[], w: number): number {
  const G = M.G, a = insetRing(ring, -w / 2), b = insetRing(ring, w / 2);
  let L = 0;
  if (a.length !== b.length) return 0;
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const y = (p: V2) => M.g(p[0], p[1]) + 0.12;
    G.quad('sand', [a[i][0], y(a[i]), a[i][1]], [a[j][0], y(a[j]), a[j][1]], [b[j][0], y(b[j]), b[j][1]], [b[i][0], y(b[i]), b[i][1]], [0, 1, 0]);
    L += len2(sub2(ring[j], ring[i]));
  }
  return L;
}
