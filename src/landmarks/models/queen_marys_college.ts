// Queen Mary's College, on the Marina at the corner of Kamarajar Salai and Dr. Radhakrishnan Salai: opened in 1914 in
// Capper House (the 19th-century house of Lt Col Francis Capper, later a hotel) as the first women's college in Madras.
// Under its founder principal Dorothy de la Hey (to 1936) Pentland House, Stone House and Jeypore House were added.
// Capper House itself, long neglected, was pulled down and replaced by a new administrative block, the Kalaignar
// Maaligai (renamed Kalai Maligai), inaugurated in July 2010; the Beach House, a 19th-century bungalow on the beach
// front, was pulled down in mid 2026 for a planned auditorium. The model shows the campus as it stands in November 2026.
//
// MAPPED (read from the record at build time): the site w24261542 (no terrain grid, so every part stands on the terrain
// heights its features carry); the Kalai Maligai w354498638 (11 m in the 2.5D), the domed block of the beach-facing
// range, and the rest of that range (w354498633, w364285693, w354499713, w354499366); every other OSM building and
// satellite footprint whose centre lies in the site, at its measured height. The satellite footprint oda08c682 outlines
// a clay court, not a building, and is left out. The Beach House stood on the satellite footprint o81a6cbaa (2023).
// TRACED: the gate on Kamarajar Salai, on the boundary straight out from the Kalai Maligai's front.
// FROM PHOTOGRAPHS (Wikimedia Commons, August 2014: "Queen-Marys-College-Main-Block", "...-Pentland-Block-1", "...-The-
// Jeypore-Block"; Google Maps photographs, 2020 to 2025): the Kalai Maligai white, three storeys of colonnaded verandahs
// with black railings either side of a portico of three tall round arches on columns, an attic over it carrying the
// college's name in gold on black (இராணி மேரி கல்லூரி) and a white ribbed dome on a drum; the gate's square pillars and
// iron gates; the older blocks whitewashed, three storeys, with round-arched ground floors, arched windows over the
// entrances, columned porches with balustraded balconies and flat roofs behind parapets.
// ILLUSTRATED: which older block is which (Pentland, Jeypore and Stone are not mapped by name), the tiled roofs on the
// range (seen from above), every window rhythm, the dome's size, the construction hoarding on the Beach House site, and
// the long green-roofed halls the satellite maps east of the courts.
// Sources: Wikipedia "Queen Mary's College, Chennai" (Capper House, de la Hey's buildings, Kalaignar Maaligai 2010, the
// junction of Kamarajar Salai and Dr. Radhakrishnan Salai); V. Sriram, "A fig for a heritage campus" (2016) and "Queen
// Mary's College loses some sheen as Beach House falls" (24 August 2026); OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, centreOf, edgeOf, inset, ringArea, ringEdges, seat, suppressed, warm } from './_campus';
import { lean } from './_southit';
import { boundary, dome, groundKit, label, rail } from './_univ';
import { hipRect, oldBlock, piers, wings } from './_colleges';
import { inside } from './_airport';

const ID = { MAIGAI: 'w354498638', RANGE: ['w354498633', 'w364285693', 'w354499713', 'w354499366'], BEACH_HOUSE: 'o81a6cbaa-c817-47',
  HALLS: ['oaec61eac-3b11-40', 'o9217d5e1-156d-45'] };
/** satellite footprints that are not buildings: oda08c682 is a clay court */
const NOT_BUILDINGS = new Set(['oda08c682-f92f-49']);

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1914);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const feat = (id: string) => kit.feature(lm, id);
  const ringOf = (id: string) => { const f = feat(id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const done = new Set<string>(NOT_BUILDINGS);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!));
  const osmRings = blds.filter((f) => f.k === 'building').map((f) => f.ring!);
  // the beach: the record's front is the corner; the Marina lies along the site's +z side
  const beach: V2 = [0, 1];

  // ================================================================ the Kalai Maligai
  const km = ringOf(ID.MAIGAI);
  let gateAt: { p: V2; n: V2 } | null = null;
  if (km) {
    done.add(ID.MAIGAI);
    const front = kalaiMaligai(C, group, km, hOf(feat(ID.MAIGAI)!, 11), beach);
    if (front) {
      // the gate: on the boundary straight out from the front
      const far: V2 = [front.p[0] + front.n[0] * 200, front.p[1] + front.n[1] * 200];
      let best: { p: V2; n: V2; d: number } | null = null;
      for (const e of ringEdges(site, 4)) {
        // the crossing of the line from the front with this edge
        const dx = far[0] - front.p[0], dz = far[1] - front.p[1], ex = e.b[0] - e.a[0], ez = e.b[1] - e.a[1];
        const den = dx * ez - dz * ex;
        if (Math.abs(den) < 1e-6) continue;
        const s = ((e.a[0] - front.p[0]) * ez - (e.a[1] - front.p[1]) * ex) / den, u = ((e.a[0] - front.p[0]) * dz - (e.a[1] - front.p[1]) * dx) / den;
        if (s <= 0 || s > 1 || u < 0 || u > 1) continue;
        const d = s * 200;
        if (!best || d < best.d) best = { p: [front.p[0] + dx * s - e.n[0] * 0.8, front.p[1] + dz * s - e.n[1] * 0.8], n: e.n, d };
      }
      if (best) gateAt = best;
    }
  } else notes.push('Kalai Maligai w354498638 not in the record.');

  // ================================================================ the older blocks of the beach-facing range
  for (const id of ID.RANGE) {
    const f = feat(id);
    if (!f?.ring) continue;
    done.add(id);
    const h = hOf(f, 10), r = f.ring;
    const roofs = id === ID.RANGE[0] || id === ID.RANGE[2];
    oldBlock(C, r, { wall: 'white', trim: 'offwhite', plinthMat: 'stone', floors: h >= 10 ? 3 : 2, top: h, roof: roofs ? 'hip' : 'flat', tile: 'brick', pitch: 0.35, parapet: 1.0,
      win: 'arch', bay: 3.4, ww: 1.3, lit: 0.3, verandah: (e) => e.n[0] * beach[0] + e.n[1] * beach[1] > 0.7 && e.len > 10, arcade: true });
  }

  // ================================================================ the Beach House site, cleared in 2026
  const bh = ringOf(ID.BEACH_HOUSE);
  if (bh) { done.add(ID.BEACH_HOUSE); clearedSite(C, bh); }

  // ================================================================ the long halls with green roofs
  for (const id of ID.HALLS) {
    const r = ringOf(id);
    if (!r) continue;
    done.add(id);
    const st = seat(M, r), y0 = st.y, eaves = y0 + Math.max(4, hOf(feat(id)!, 7) - 2);
    M.G.walls('offwhite', r, st.lo - 1.5, eaves);
    for (const e of ringEdges(r, 8)) M.wallQuad(warm('darkGlass'), e, 1, e.len - 1, y0 + 1.2, eaves - 1.0, 0.05);
    const { A, rects } = wings(r);
    for (const q of rects.slice(0, 2)) hipRect(M, A, q, eaves, { mat: 'roofGreen', over: 0.6, pitch: 0.28, gable: true, gableMat: 'offwhite', maxTop: y0 + hOf(feat(id)!, 7) + 0.3, fascia: 'steel' });
  }

  // ================================================================ every other building
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    const r = f.ring!, c = centreOf(r), h = hOf(f, 7), A = ringArea(r), k = hash(f.id);
    if (f.k === 'footprint' && osmRings.some((o) => inside(c, o))) continue;
    n++;
    if (A < 60 || h < 3.5) { lean(C, r, Math.max(2.8, h), { wall: pick<MKey>(['white', 'offwhite', 'cream'], k), roof: 'concrete', coping: null, mode: 'none' }); continue; }
    if (f.k === 'building' && A > 300 && h < 14) {
      oldBlock(C, r, { wall: 'white', trim: 'offwhite', floors: h >= 9 ? 3 : 2, top: h, roof: 'flat', parapet: 0.9, win: (k & 1) ? 'arch' : 'rect', bay: 3.3, lit: 0.3 });
      continue;
    }
    lean(C, r, h, { wall: pick<MKey>(['white', 'offwhite', 'cream'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.4, band: 0.42, mode: 'office', share: 0.35, minEdge: 5, coping: 'white' });
  }

  // ================================================================ the gate and the compound wall
  const gaps: [V2, number][] = [];
  if (gateAt) { gate(C, gateAt.p, gateAt.n); gaps.push([gateAt.p, 7]); }
  boundary(M, site, 1.8, { mat: 'white', cop: 'offwhite', closed: true, step: 25, gaps, rail: 'black', railH: 0.8 });

  C.build(group);
  notes.unshift(`Queen Mary's College: the Kalai Maligai (2010, on the site of Capper House) with its arched portico, name board and `
    + `dome, the older whitewashed blocks of the beach-facing range, the cleared site of the Beach House (pulled down in mid 2026) behind `
    + `hoarding, and ${n} other buildings on their mapped footprints at their 2.5D heights. Which old block is Pentland, Jeypore or Stone `
    + `is not mapped; facades, roofs and the gate are illustrated from photographs.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];
const yawOf = (n: V2) => Math.atan2(n[0], n[1]);

// ================================================================================================== the Kalai Maligai

/**
 * The Kalai Maligai (2010): white, three storeys of verandahs between columns with black railings, flat roofs behind a
 * deep cornice; in the middle of the front (towards the beach) a portico of three tall round arches on columns through
 * two storeys, an attic above it with the name board, and a white ribbed dome on an octagonal drum. Returns the
 * front's centre and its outward normal.
 */
function kalaiMaligai(C: Campus, group: THREE.Group, r: V2[], h: number, beach: V2): { p: V2; n: V2 } | null {
  const M = C.M;
  const res = oldBlock(C, r, { wall: 'white', trim: 'white', plinthMat: 'stone', floors: 3, top: h, roof: 'flat', parapet: 0.8, win: 'rect', bay: 3.2, lit: 0.35,
    verandah: (e) => e.n[0] * beach[0] + e.n[1] * beach[1] > 0.6 && e.len > 6, pier: 'white' });
  const y0 = res.y0, eaves = res.eaves, top = res.top;
  // the deep cornice and the black railings of the verandahs
  for (const e of ringEdges(r, 4)) {
    M.wallBox('white', e, -0.2, e.len + 0.2, eaves - 0.2, eaves + 0.25, 0.9);
    if (e.n[0] * beach[0] + e.n[1] * beach[1] > 0.6 && e.len > 6) {
      const fh = (eaves - y0 - 0.6) / 3;
      for (let f = 1; f < 3; f++) rail(M, e, 0.6, e.len - 0.6, y0 + 0.6 + f * fh, 1.0, { mat: 'black', step: 0.3, off: 0.45 });
    }
  }
  // the portico on the longest front edge facing the beach
  const fe = ringEdges(r, 8).filter((e) => e.n[0] * beach[0] + e.n[1] * beach[1] > 0.6).sort((a, b) => b.len - a.len)[0];
  if (!fe) return null;
  const n = fe.n, mid = fe.len / 2, pw = Math.min(fe.len - 2, 15), pd = 5.0;
  const P = (u: number, d: number): V2 => at(fe, u, d);
  const yP = y0 + 0.6 + (eaves - y0 - 0.6) * 0.7;
  // the portico's three arches: a front wall pierced by tall arches, carried on paired columns
  const pf: Edge = edgeOf(P(mid - pw / 2, pd), P(mid + pw / 2, pd), P(mid, pd + 10));
  const arch = 3, aw = (pw - 1.2) / arch;
  for (let k = 0; k <= arch; k++) {
    const u = 0.6 + k * aw, q = at(pf, u, -0.5);
    for (const d of [-0.35, 0.35]) { const qq: V2 = [q[0] + pf.t[0] * d, q[1] + pf.t[1] * d]; M.G.post('white', qq[0], qq[1], y0 - 0.3, yP - 2.4, 0.32, 0.3, 10); }
  }
  // the arch heads: a white spandrel band with round-arched openings, then the attic over it
  const spand = new THREE.Shape();
  spand.moveTo(0, 0); spand.lineTo(pw, 0); spand.lineTo(pw, 3.0); spand.lineTo(0, 3.0); spand.lineTo(0, 0);
  for (let k = 0; k < arch; k++) {
    const x0 = 0.6 + k * aw + 0.45, x1 = 0.6 + (k + 1) * aw - 0.45, rr = (x1 - x0) / 2, cx = (x0 + x1) / 2;
    const hole = new THREE.Path();
    hole.moveTo(x0, 0.02); hole.lineTo(x1, 0.02); hole.lineTo(x1, 0.4);
    hole.absarc(cx, 0.4, rr, 0, Math.PI, false);
    hole.lineTo(x0, 0.02);
    spand.holes.push(hole);
  }
  const sg = new THREE.ShapeGeometry(spand, 6);
  const m4 = new THREE.Matrix4().makeBasis(new THREE.Vector3(pf.t[0], 0, pf.t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0], 0, n[1]))
    .setPosition(pf.a[0] + n[0] * 0.02, yP - 2.4, pf.a[1] + n[1] * 0.02);
  M.G.add('white', sg, m4);
  sg.dispose();
  M.wallBox('white', fe, mid - pw / 2, mid + pw / 2, yP + 0.6, yP + 1.0, pd + 0.4);
  M.wallBox('white', fe, mid - pw / 2, mid + pw / 2, yP - 0.2, yP + 0.6, pd - 0.3, 0);
  M.wallQuad('darkConcrete', fe, mid - pw / 2 + 0.4, mid + pw / 2 - 0.4, y0 + 0.4, yP - 0.2, 0.05);
  M.wallQuad(warm('darkGlass'), fe, mid - 1.6, mid + 1.6, y0 + 0.6, y0 + 3.6, 0.08);
  // the attic over the portico: the name board in gold on black, a cornice
  const attic: Edge = edgeOf(P(mid - pw / 2 + 0.6, 1.6), P(mid + pw / 2 - 0.6, 1.6), P(mid, 12));
  M.wallBox('white', fe, mid - pw / 2 + 0.6, mid + pw / 2 - 0.6, yP + 1.0, top + 2.6, 1.6);
  M.wallBox('white', fe, mid - pw / 2 + 0.2, mid + pw / 2 - 0.2, top + 2.6, top + 3.1, 2.0);
  M.wallBox('black', attic, attic.len / 2 - 3.2, attic.len / 2 + 3.2, top + 0.5, top + 1.7, 0.08);
  label(C, group, 'இராணி மேரி கல்லூரி', at(attic, attic.len / 2, 0.12), top + 1.1, n, { h: 0.75, color: '#d9b44a', maxW: 6.0, glow: 0.5, off: 0.01 });
  for (const s of [-1, 1]) M.wallQuad(warm('darkGlass'), attic, attic.len / 2 + s * 4.6 - 0.6, attic.len / 2 + s * 4.6 + 0.6, top + 0.3, top + 1.9, 0.06);
  // the dome on its drum, set back over the portico
  const dc = P(mid, -3.0);
  const gy = top + 3.1;
  M.G.post('white', dc[0], dc[1], top - 0.5, gy + 1.2, 3.6, 3.6, 8);
  M.G.post('white', dc[0], dc[1], gy + 1.2, gy + 1.5, 3.9, 3.9, 8);
  for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) * (Math.PI / 4), nn: V2 = [Math.cos(a), Math.sin(a)], ap = 3.6 * Math.cos(Math.PI / 8);
    M.G.box(warm('darkGlass'), dc[0] + nn[0] * ap, gy + 0.2, dc[1] + nn[1] * ap, 0.9, 1.4, 0.05, Math.atan2(nn[0], nn[1]));
  }
  dome(M, 'white', dc, gy + 1.5, 3.5, 3.8, 'round', 16, 6);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    M.G.beam('offwhite', [dc[0] + Math.cos(a) * 3.5, gy + 1.55, dc[1] + Math.sin(a) * 3.5], [dc[0] + Math.cos(a) * 1.2, gy + 4.85, dc[1] + Math.sin(a) * 1.2], 0.16, 0.16);
  }
  M.G.post('white', dc[0], dc[1], gy + 5.2, gy + 6.0, 0.5, 0.3, 8);
  M.G.post('gold', dc[0], dc[1], gy + 6.0, gy + 7.0, 0.08, 0.02, 6);
  // steps under the portico
  for (let k = 0; k < 3; k++) M.wallBox('stone', fe, mid - pw / 2 - k * 0.3, mid + pw / 2 + k * 0.3, y0 - 0.3, y0 + 0.5 - k * 0.15, pd + 0.6 + k * 0.5);
  void piers; void inset;
  return { p: P(mid, pd), n };
}

// ================================================================================================== small parts

/** The Beach House site, cleared in mid 2026: hoarding round the plot, mounds of debris, a site office. */
function clearedSite(C: Campus, r: V2[]) {
  const M = C.M, ring = inset(r, -2.5), c = centreOf(r), g = M.g(c[0], c[1]);
  const st = seat(M, ring);
  for (const e of ringEdges(ring, 1)) {
    // corrugated sheets on posts, green and blue in turns
    const k = Math.max(1, Math.round(e.len / 2.4));
    for (let i = 0; i < k; i++) M.wallQuad(i % 2 ? 'paintGreen' : 'paintBlue', e, (e.len * i) / k, (e.len * (i + 1)) / k, st.lo - 0.2, st.y + 2.4, 0);
    M.wallQuad('paintGreen', { ...e, n: [-e.n[0], -e.n[1]] }, 0, e.len, st.lo - 0.2, st.y + 2.4, -0.02);
  }
  const mound = M.custom('mound', 'boulder', () => new THREE.IcosahedronGeometry(1, 0).toNonIndexed());
  for (const [dx, dz, s] of [[-4, 3, 2.6], [3, -2, 2.0], [5, 6, 1.6], [-2, -6, 1.8]]) M.put(mound, c[0] + dx, g - 0.6, c[1] + dz, dx, s * 1.6, s * 0.7, s * 1.3);
  M.G.box('boxGreen', c[0] - 7, g + 1.3, c[1] + 9, 6, 2.6, 2.4, 0.4);
}

/** The gate on Kamarajar Salai: two square white pillars with caps and lamps, black iron gates. */
function gate(C: Campus, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = yawOf(n), span = 7.5;
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (span / 2 + 0.6), p[1] + t[1] * s * (span / 2 + 0.6)];
    M.G.box('white', q[0], g + 1.6, q[1], 1.1, 3.8, 1.1, yaw);
    M.G.box('offwhite', q[0], g + 3.6, q[1], 1.4, 0.3, 1.4, yaw);
    M.G.post('white', q[0], q[1], g + 3.75, g + 4.3, 0.45, 0.2, 8);
    M.G.box('lamp', q[0], g + 4.55, q[1], 0.35, 0.5, 0.35, yaw);
  }
  const a: V2 = [p[0] - t[0] * span / 2, p[1] - t[1] * span / 2], b: V2 = [p[0] + t[0] * span / 2, p[1] + t[1] * span / 2];
  M.G.quad('black', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.3, b[1]], [a[0], g + 2.3, a[1]], [n[0], 0, n[1]], true);
}

export { type V2, type V3 };
