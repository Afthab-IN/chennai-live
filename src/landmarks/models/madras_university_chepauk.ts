// University of Madras, Chepauk (the Marina campus), between the Cooum, the Buckingham Canal, Wallajah Road and
// Kamarajar Salai. Senate House (1879) stands in it with its own model and is not built here.
//
// THE LIBRARY AND THE TOWER BLOCK (r5413881): the university's own buildings of 1934 to 1936 by Edward Reid and Booth
// of Ceylon, in Indo-Saracenic style, "stock brick with cement" and cut stone dressings, pointed granite arches and an
// octagonal dome; the departmental block faces the Marina from a courtyard, with a carved stone entrance and an
// adjoining clock tower (the "Clock Tower Building"); the library opened on 3 September 1936. Called at the time
// possibly the longest building on the Marina seafront.
// THE CENTENARY BUILDING (r5414035): Jawaharlal Nehru laid its foundation in January 1957, the university's centenary.
// Four storeys in red with cream frames, sunshades and projecting oriel windows, a colossal cream colonnade and a
// stepped tower of cream domes and kiosks on its east front (the university's own photograph).
// THE CENTENARY AUDITORIUM (w364085019, 21 m in the 2.5D): stone-clad with tall square piers and lattice screens,
// UNIVERSITY CENTENARY AUDITORIUM over its entrance, a ribbed white vault over the hall (seen from above).
// MAPPED (read from the record at build time): the site w23895842, every building and satellite footprint in it at its
// measured height (Google 2.5D or OSM), both courtyards of the library and Centenary blocks (OSM inner rings), the Queen
// Victoria statue n10316007540 and two other statues; Senate House w23894473 is skipped (its own model). Every part
// stands on the record's 10 m terrain grid (kit.groundAt); a record without a grid falls back to the terrain heights its
// features carry (_univ groundKit).
// TRACED (Esri imagery and OSM roads, placed by compass offsets from mapped outlines): the clock tower (its dome and
// turrets seen from above, 4.7 m east and 42 m north of the library block's centroid), the library's four corner domes,
// the Centenary Building's dome tower, and the entrance arch where the drive from Kamarajar Salai crosses the boundary.
// FROM PHOTOGRAPHS (Wikimedia Commons: "Clock Tower of Madras University in Chennai 01", "Madras clocktower", "Clock Tower
// (24910)", "University of Madras Entrance Arch at Chepauk Campus", "3 Madras University", "Queen Victoria Statue"; the
// university's own photograph of the Centenary Building): the clock tower a red brick shaft with stone quoins and bands,
// a dial on each face near the top, a stone cornice, an arcaded stone lantern and a ribbed stone dome, small domed turrets
// at its foot; the arch white stone with domed pier caps, the crest over the lintel and the name in green in Tamil and
// English; the Queen Victoria statue under a stone Gothic canopy with pinnacles.
// ILLUSTRATED: the tower's height (about 33 m, from photo proportions; no published figure found), every facade
// rhythm, the deep eaves, roofs and dome shapes, the departmental blocks' colours, the statues' forms, the compound
// wall and railings.
// Sources: Wikipedia "University of Madras" (Chepauk campus, 1936 library, clock tower); BFT Classics "1930s Madras
// University" (Edward Reid and Booth, materials, the clock tower, the Marina frontage); Library Soup "A centenary long
// past" (3 September 1936); Spirit of Chennai "University of Madras 1857" (the Centenary Building's foundation, 1957);
// unom.ac.in (Chepauk photograph); OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, inset, ringArea, ringEdges, seat, suppressed, warm,
} from './_campus';
import { capHoles, vault, wallsIn } from './_modern';
import { lean } from './_southit';
import { Parts, archShape } from './_towers';
import { statue } from './_saracenic';
import { pin } from './_gothic';
import {
  arches, boundary, clockFaces, courtLean, dome, enFrame, groundKit, hipRoof, label, quoins, wallBasis,
} from './_univ';
import { inside } from './_airport';

const ID = { SENATE: 'w23894473', LIB: 'r5413881', CEN: 'r5414035', AUD: 'w364085019', VICTORIA: 'n10316007540' };
const BRICK: MKey = 'brick@0.3', STONE: MKey = 'stone@0.35', CREAM: MKey = 'cream@0.35', CRED: MKey = 'red@0.3';
/** traced from imagery: [east, north] metres from the mapped anchor named */
const TOWER: [number, number] = [4.7, 42.0];                                           // from the library block's centroid
const LIB_DOMES: [number, number][] = [[-46.0, 3.0], [-6.9, -56.3], [-54.9, -48.9], [-2.4, 1.5]];
const CEN_TOWER: [number, number] = [40.2, -5.3];                                       // from the Centenary Building's centroid
const ARCH: [number, number] = [78.8, 43.9];                                           // from Senate House's centroid
const GAPS: [number, number, number][] = [[-56.6, -65.5, 6], [109.4, 185.9, 6], [78.8, 43.9, 5]];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  // the record's terrain grid where it has one (it does since the 12 Nov 2026 rebuild), else the features' heights
  const kit = lm.grid ? kit0 : groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1857);
  const M = C.M;
  const P = new Parts(kit);
  const F = enFrame(kit, lm);
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const feat = (id: string) => kit.feature(lm, id);
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const senate = feat(ID.SENATE);
  const senateRing = senate?.ring && senate.ring.length >= 3 ? senate.ring : null;
  const done = new Set<string>([ID.SENATE]);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!))
    // never build inside another modelled landmark (Senate House)
    .filter((f) => !senateRing || !inside(centreOf(f.ring!), senateRing));

  // ================================================================ the library and the clock tower block
  const lib = feat(ID.LIB);
  if (lib?.ring) {
    done.add(ID.LIB);
    const c = centreOf(lib.ring);
    libraryBlock(C, lib.ring, lib.holes ?? [], hOf(lib, 13), F.off(c, TOWER[0], TOWER[1]), LIB_DOMES.map(([e, n]) => F.off(c, e, n)), F);
  } else notes.push('Library block r5413881 not in the record.');

  // ================================================================ the Centenary Building
  const cen = feat(ID.CEN);
  if (cen?.ring) {
    done.add(ID.CEN);
    const c = centreOf(cen.ring);
    centenary(C, cen.ring, cen.holes ?? [], hOf(cen, 15.7), F.off(c, CEN_TOWER[0], CEN_TOWER[1]), F);
  } else notes.push('Centenary Building r5414035 not in the record.');

  // ================================================================ the Centenary Auditorium
  const aud = feat(ID.AUD);
  if (aud?.ring) { done.add(ID.AUD); auditorium(C, group, aud.ring, hOf(aud, 21), F); }

  // ================================================================ the entrance arch on Kamarajar Salai, the compound wall
  if (senateRing) {
    const sc = centreOf(senateRing);
    const ap = F.off(sc, ARCH[0], ARCH[1]);
    // the boundary edge at the arch, and its outward normal (towards the road)
    let best: Edge | null = null, bd = Infinity;
    for (const e of ringEdges(site, 2)) {
      const u = Math.max(0, Math.min(e.len, (ap[0] - e.a[0]) * e.t[0] + (ap[1] - e.a[1]) * e.t[1]));
      const q = at(e, u), d = Math.hypot(ap[0] - q[0], ap[1] - q[1]);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) entranceArch(C, group, ap, best.n);
    const gaps = GAPS.map(([e, n, r]) => [F.off(sc, e, n), r] as [V2, number]);
    boundary(M, site, 1.0, { mat: 'stone', cop: 'granite', closed: true, step: 20, gaps, rail: 'paintMaroon', railH: 1.1 });
  }

  // ================================================================ statues
  const vic = feat(ID.VICTORIA)?.pt;
  if (vic) victoria(C, P, vic, F);
  for (const s of kit.features(lm, 'statue')) {
    if (!s.pt || s.id === ID.VICTORIA) continue;
    statue(P, s.pt[0], s.pt[1], M.g(s.pt[0], s.pt[1]), Math.atan2(F.east[0], F.east[1]), { base: 1.2, die: 1.8, fig: 2.4, stone: 'granite', body: 'bronze', pose: 'plain' });
  }

  // ================================================================ every other building
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    plainBuilding(C, f, hOf(f, 6));
    n++;
  }

  C.build(group);
  P.build(group);
  notes.unshift(`University of Madras, Chepauk: the 1936 library and tower block with its clock tower and the library's corner `
    + `domes, the Centenary Building with its colonnade and dome tower, the Centenary Auditorium and ${n} other buildings on their `
    + `mapped footprints at their 2.5D or OSM heights; Senate House is its own model. The tower, domes and entrance arch are placed `
    + `from imagery; facades, the tower's height and the statues' forms are illustrated from photographs.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== utilities

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const flip = (e: Edge): Edge => ({ ...e, n: [-e.n[0], -e.n[1]] });

/** The departmental blocks: pink and cream washed walls with lattice screens and window bands, a few older ones in brick. */
function plainBuilding(C: Campus, f: LocalFeature, h: number) {
  const M = C.M, r = f.ring!, A = ringArea(r), k = hash(f.id);
  const holes = (f.holes ?? []).filter((q) => q.length >= 3);
  if (holes.length) { courtLean(C, r, holes, h, { wall: 'pinkWash', roof: 'concrete', glass: 'darkGlass', floor: 3.6, mode: 'office', share: 0.4 }); return; }
  if (A < 120 || h < 4.5) { lean(C, r, Math.max(3, h), { wall: k & 1 ? 'cream' : 'offwhite', roof: 'concrete', coping: null, mode: 'none' }); return; }
  const wall: MKey = (['pinkWash', 'cream', BRICK, 'pinkWash', 'offwhite'] as MKey[])[k % 5];
  const res = lean(C, r, h, { wall, roof: 'concrete', glass: 'darkGlass', floor: 3.6, band: 0.4, share: 0.38, minEdge: 6, coping: 'offwhite' });
  if (h > 10) {
    // lattice screens over the stair bays (the campus's 1970s blocks)
    for (const e of ringEdges(r, 12)) {
      const u = e.len * 0.5;
      M.wallQuad('darkConcrete', e, u - 1.6, u + 1.6, res.y0 + 3.4, res.top - 1.2, 0.08);
      for (let y = res.y0 + 3.6; y < res.top - 1.4; y += 0.6) M.wallQuad('offwhite', e, u - 1.6, u + 1.6, y, y + 0.18, 0.1);
    }
  }
  if (wall === BRICK && h < 10) hipRoof(M, r, res.top, 1.6, { mat: 'terracotta', over: 0.6 });
}

// ================================================================================================== the library block

/**
 * The library and tower block (1936): two tall storeys of red brick round two small courts, stone plinth, string course
 * and quoins, pointed arches in stone surrounds, a deep stone chhajja under a red parapet, the library's four octagonal
 * corner domes, and the clock tower on the west range: a red shaft with stone quoins and bands, a carved stone porch at
 * its foot, dials near the top, a stone cornice, an arcaded stone lantern and a ribbed dome, two domed turrets at its foot.
 */
function libraryBlock(C: Campus, r: V2[], holes0: V2[][], h: number, tower: V2, domes: V2[], F: ReturnType<typeof enFrame>) {
  const M = C.M, st = seat(M, r), y0 = st.y, top = y0 + h;
  const holes = holes0.filter((q) => q.length >= 3 && ringArea(q) > 10);
  const F1 = 6.0, eaves = y0 + 11.6;
  M.G.walls(BRICK, r, st.lo - 1.5, top);
  for (const q of holes) wallsIn(M, BRICK, q, st.lo - 1.5, top);
  // the roofs: OSM maps the library (south) and the departmental block (north) as one outline; split it along the
  // library's north wall (the long edge nearest the line of its two northern corner domes): flat grey terraces over
  // the library, red tiles over the departmental block (both as seen from above)
  const split = splitAt(r, domes);
  if (split) {
    M.G.cap('concrete', split.lib, top - 0.4, 1);
    capHoles(M, 'terracotta', split.rest, holes, top - 0.4);
  } else capHoles(M, 'terracotta', inset(r, 0.3), holes.map((q) => inset(q, -0.3)), top - 0.4);
  wallsIn(M, 'brick', inset(r, 0.3), top - 0.4, top);
  const faces: Edge[] = [...ringEdges(r, 0.5), ...holes.flatMap((q) => ringEdges(q, 0.5).map(flip))];
  for (const e of faces) {
    if (e.len < 1.2) continue;
    M.wallQuad(STONE, e, 0, e.len, y0 - 1.5, y0 + 0.9, 0.08);                  // plinth
    M.wallQuad(STONE, e, 0, e.len, y0 + F1 - 0.2, y0 + F1 + 0.2, 0.12);        // string course
    M.wallBox(STONE, e, -0.4, e.len + 0.4, eaves - 0.2, eaves, 1.1);           // the chhajja
    M.wallQuad(STONE, e, 0, e.len, top - 0.25, top + 0.05, 0.1);               // coping
    if (e.len < 3) continue;
    quoins(M, e, y0 + 0.9, eaves - 0.3, { mat: STONE, long: 0.8, short: 0.45, course: 0.5 });
    arches(M, e, { bay: 3.4, y: y0 + 1.3, w: 1.6, h: 3.6, point: 1.25, frame: STONE, fw: 0.28, lit: 0.35, u0: 1.0, u1: e.len - 1.0, seg: 3 });
    arches(M, e, { bay: 3.4, y: y0 + F1 + 0.8, w: 1.5, h: 3.3, point: 1.25, frame: STONE, fw: 0.25, lit: 0.4, u0: 1.0, u1: e.len - 1.0, seg: 3 });
  }
  // the library's octagonal corner domes on drums
  for (const d of domes) {
    if (!inside(d, r)) continue;
    M.G.post(STONE, d[0], d[1], top - 0.4, top + 1.6, 2.6, 2.6, 8);
    M.G.post(STONE, d[0], d[1], top + 1.6, top + 1.9, 2.9, 2.9, 8);
    dome(M, STONE, d, top + 1.9, 2.7, 3.0, 'bulb', 8, 5);
    M.G.post('gold', d[0], d[1], top + 4.7, top + 5.6, 0.08, 0.03, 4);
  }
  // the clock tower
  if (!inside(tower, r)) return;
  const a = 3.6, base = st.lo - 1.5, sh1 = y0 + 24.0;
  const ax = F.east, nz = F.north;
  const sq = (s: number): V2[] => [[-s, -s], [s, -s], [s, s], [-s, s]].map(([e, n]) => [tower[0] + ax[0] * e + nz[0] * n, tower[1] + ax[1] * e + nz[1] * n] as V2);
  const shaft = sq(a);
  M.G.walls(BRICK, shaft, base, sh1);
  const tes = ringEdges(shaft, 1);
  for (const e of tes) {
    quoins(M, e, top, sh1 - 0.4, { mat: STONE, long: 0.9, short: 0.5, course: 0.55 });
    for (const yy of [top - 0.1, y0 + 17.8]) M.wallBox(STONE, e, -0.2, e.len + 0.2, yy, yy + 0.35, 0.25);
    arches(M, e, { bay: e.len, y: y0 + 14.2, w: 1.0, h: 3.0, point: 1.25, frame: STONE, fw: 0.22, lit: 0.5, u0: 0, u1: e.len, seg: 3 });
  }
  clockFaces(M, tower, y0 + 21.3, a + 0.06, 1.15, ax);
  // the cornice, the lantern, the dome
  const oct = (rr: number, y: number) => M.G.post(STONE, tower[0], tower[1], y, y + 0.01, rr, rr, 8);
  void oct;
  M.G.box(STONE, tower[0], sh1 + 0.3, tower[1], 2 * a + 1.6, 0.6, 2 * a + 1.6, -Math.atan2(ax[1], ax[0]));
  M.G.post(STONE, tower[0], tower[1], sh1 + 0.6, sh1 + 3.6, 2.9, 2.9, 8, true);
  for (let k = 0; k < 8; k++) {
    const t = (k + 0.5) * (Math.PI / 4), n: V2 = [Math.cos(t), Math.sin(t)], ap = 2.9 * Math.cos(Math.PI / 8);
    const e: Edge = { a: [tower[0] + n[0] * ap - n[1] * 1.0, tower[1] + n[1] * ap + n[0] * 1.0], b: [tower[0] + n[0] * ap + n[1] * 1.0, tower[1] + n[1] * ap - n[0] * 1.0], len: 2.0, t: [n[1], -n[0]], n, i: k };
    arches(M, e, { bay: 2, y: sh1 + 0.9, w: 1.0, h: 2.2, point: 1.2, dark: 'darkGranite', lit: 0.6, u0: 0, u1: 2, seg: 3, off: 0.03 });
  }
  M.G.post(STONE, tower[0], tower[1], sh1 + 3.6, sh1 + 4.1, 3.3, 3.3, 8);
  dome(M, STONE, tower, sh1 + 4.1, 2.75, 3.6, 'bulb', 16, 6);
  // the ribs of the dome
  for (let k = 0; k < 8; k++) {
    const t = (k * Math.PI) / 4;
    M.G.beam('weathered', [tower[0] + Math.cos(t) * 2.75, sh1 + 4.15, tower[1] + Math.sin(t) * 2.75], [tower[0] + Math.cos(t) * 1.4, sh1 + 6.9, tower[1] + Math.sin(t) * 1.4], 0.18, 0.18);
  }
  M.G.post('gold', tower[0], tower[1], sh1 + 7.4, sh1 + 9.0, 0.1, 0.03, 6);
  M.G.add('gold', new THREE.IcosahedronGeometry(0.28, 0).translate(tower[0], sh1 + 7.6, tower[1]));
  // the stone porch on the west face and the domed turrets at the tower's foot
  const west = tes.sort((p, q) => (p.n[0] * ax[0] + p.n[1] * ax[1]) - (q.n[0] * ax[0] + q.n[1] * ax[1]))[0];
  if (west) {
    M.wallBox(STONE, west, -0.6, west.len + 0.6, y0 - 0.5, y0 + 6.2, 3.0);
    arches(M, west, { bay: west.len, y: y0 + 0.1, w: 2.6, h: 4.6, point: 1.25, dark: 'darkGlass', lit: 1, u0: 0, u1: west.len, seg: 4, off: 3.05 });
    M.wallBox(STONE, west, -0.9, west.len + 0.9, y0 + 6.2, y0 + 6.7, 3.4);
    for (const u of [-0.6, west.len + 0.6]) {
      const p = at(west, u, 1.5);
      M.G.post(STONE, p[0], p[1], top - 0.5, top + 3.4, 1.0, 1.0, 8);
      dome(M, STONE, p, top + 3.4, 1.05, 1.6, 'bulb', 8, 4);
    }
  }
}

/** Split the library and tower outline along the library's north wall (see libraryBlock); null when it cannot. */
function splitAt(r: V2[], domes: V2[]): { lib: V2[]; rest: V2[] } | null {
  if (domes.length < 4) return null;
  // the two northern domes are the first and the last of the traced four (see LIB_DOMES), the southern the middle two
  const mN: V2 = [(domes[0][0] + domes[3][0]) / 2, (domes[0][1] + domes[3][1]) / 2];
  const mS: V2 = [(domes[1][0] + domes[2][0]) / 2, (domes[1][1] + domes[2][1]) / 2];
  const wall = ringEdges(r, 20).map((e) => ({ e, d: Math.hypot((e.a[0] + e.b[0]) / 2 - mN[0], (e.a[1] + e.b[1]) / 2 - mN[1]) })).sort((a, b) => a.d - b.d)[0]?.e;
  if (!wall) return null;
  const A = axes(r, Math.atan2(wall.t[1], wall.t[0]));
  const vW = A.U(wall.a)[1], vS = A.U(mS)[1], side = vS > vW ? 1 : -1, cutV = vW + side * 0.5;
  const lib = side > 0 ? A.cut(A.u0 - 1, A.u1 + 1, cutV, A.v1 + 1) : A.cut(A.u0 - 1, A.u1 + 1, A.v0 - 1, cutV);
  const rest = side > 0 ? A.cut(A.u0 - 1, A.u1 + 1, A.v0 - 1, cutV) : A.cut(A.u0 - 1, A.u1 + 1, cutV, A.v1 + 1);
  return lib.length >= 3 && rest.length >= 3 ? { lib, rest } : null;
}

// ================================================================================================== the Centenary Building

/**
 * The Centenary Building (1957 onwards): four storeys in red round two courts, a grid of cream piers and sunshades over
 * dark windows, cream projecting oriels at the corners, a cream parapet; on the east front a colossal colonnade of cream
 * square piers and, behind it, a stepped cream tower of kiosks under a large dome.
 */
function centenary(C: Campus, r: V2[], holes0: V2[][], h: number, towerAt: V2, F: ReturnType<typeof enFrame>) {
  const M = C.M, st = seat(M, r), y0 = st.y, top = y0 + h;
  const holes = holes0.filter((q) => q.length >= 3 && ringArea(q) > 10);
  M.G.walls(CRED, r, st.lo - 1.5, top);
  for (const q of holes) wallsIn(M, CRED, q, st.lo - 1.5, top);
  capHoles(M, 'concrete', inset(r, 0.35), holes.map((q) => inset(q, -0.35)), top - 0.6);
  wallsIn(M, 'cream', inset(r, 0.35), top - 0.6, top);
  const fl = (h - 1.2) / 4;
  const pier = M.unit('fin', 'cream'), shade = M.unit('bar', 'cream');
  const faces: Edge[] = [...ringEdges(r, 0.5), ...holes.flatMap((q) => ringEdges(q, 0.5).map(flip))];
  for (const e of faces) {
    if (e.len < 2) continue;
    M.wallQuad(CREAM, e, 0, e.len, top - 1.1, top, 0.15);
    // windows between the piers, a share lit
    const bays = Math.max(1, Math.round(e.len / 3.4));
    for (let f = 0; f < 4; f++) {
      const ya = y0 + f * fl;
      for (let b = 0; b < bays; b++) {
        const u0 = (e.len * b) / bays + 0.45, u1 = (e.len * (b + 1)) / bays - 0.45;
        if (u1 - u0 < 0.8) continue;
        M.wallQuad(M.rand() < 0.4 ? warm('darkGlass') : 'darkGlass', e, u0, u1, ya + 1.0, ya + fl - 0.5, 0.04);
      }
      const p = at(e, e.len / 2, 0.05);
      M.onWall(shade, p[0], ya + fl - 0.35, p[1], e.n, e.len, 0.18, 0.75);
    }
    for (let b = 0; b <= bays; b++) { const p = at(e, (e.len * b) / bays, 0.05); M.onWall(pier, p[0], y0, p[1], e.n, 0.35, h - 1.1, 0.4); }
  }
  // oriels at the outer corners, on the first to third floors
  for (const e of ringEdges(r, 12)) {
    for (const u of [2.2, e.len - 2.2]) {
      M.wallBox(CREAM, e, u - 1.3, u + 1.3, y0 + fl + 0.6, y0 + 3 * fl - 0.2, 1.1);
      M.wallBox(CREAM, e, u - 1.6, u + 1.6, y0 + 3 * fl - 0.2, y0 + 3 * fl + 0.15, 1.4);
    }
  }
  // the east front: the colonnade and the dome tower behind it
  const east = ringEdges(r, 10).sort((p, q) => (q.n[0] * F.east[0] + q.n[1] * F.east[1]) - (p.n[0] * F.east[0] + p.n[1] * F.east[1]))[0];
  if (east) {
    const um = Math.max(8, Math.min(east.len - 8, (towerAt[0] - east.a[0]) * east.t[0] + (towerAt[1] - east.a[1]) * east.t[1]));
    const col = M.unit('box', 'cream');
    for (let k = -3; k <= 3; k++) {
      const p = at(east, um + k * 2.6, 2.6);
      M.put(col, p[0], y0 - 0.3, p[1], -Math.atan2(east.t[1], east.t[0]), 0.9, 2 * fl + 0.6, 0.9);
    }
    M.wallBox(CREAM, east, um - 9.4, um + 9.4, y0 + 2 * fl + 0.3, y0 + 2 * fl + 1.2, 3.2);
    M.wallQuad('darkGlass', east, um - 8.4, um + 8.4, y0 + 0.3, y0 + 2 * fl, 0.06);
    // the tower: a square stage over the colonnade's middle, kiosks at its corners, a drum and the large dome
    const tc = at(east, um, -3.0), yaw = -Math.atan2(east.t[1], east.t[0]);
    M.G.box(CREAM, tc[0], top + 1.6, tc[1], 9.0, 3.2, 9.0, yaw);
    M.G.box(CREAM, tc[0], top + 3.35, tc[1], 10.0, 0.3, 10.0, yaw);
    for (const s of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p: V2 = [tc[0] + east.t[0] * s[0] * 4.3 + east.n[0] * s[1] * 4.3, tc[1] + east.t[1] * s[0] * 4.3 + east.n[1] * s[1] * 4.3];
      const kiosk = M.unit('box', 'cream');
      for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) M.put(kiosk, p[0] + dx, top + 3.5, p[1] + dz, yaw, 0.22, 1.8, 0.22);
      M.G.box(CREAM, p[0], top + 5.4, p[1], 1.8, 0.2, 1.8, yaw);
      dome(M, CREAM, p, top + 5.5, 0.85, 1.1, 'bulb', 8, 4);
    }
    M.G.post(CREAM, tc[0], tc[1], top + 3.5, top + 6.0, 3.4, 3.4, 12);
    for (let k = 0; k < 12; k++) {
      const t = ((k + 0.5) * Math.PI) / 6, n: V2 = [Math.cos(t), Math.sin(t)];
      const e: Edge = { a: [tc[0] + n[0] * 3.42 - n[1] * 0.6, tc[1] + n[1] * 3.42 + n[0] * 0.6], b: [tc[0] + n[0] * 3.42 + n[1] * 0.6, tc[1] + n[1] * 3.42 - n[0] * 0.6], len: 1.2, t: [n[1], -n[0]], n, i: k };
      arches(M, e, { bay: 1.2, y: top + 4.0, w: 0.7, h: 1.5, dark: 'darkGlass', lit: 0.5, u0: 0, u1: 1.2, seg: 3, off: 0.02 });
    }
    M.G.post(CREAM, tc[0], tc[1], top + 6.0, top + 6.3, 3.7, 3.7, 12);
    dome(M, CREAM, tc, top + 6.3, 3.5, 4.4, 'bulb', 16, 6);
    M.G.post('gold', tc[0], tc[1], top + 10.5, top + 11.8, 0.1, 0.03, 6);
  }
}

// ================================================================================================== the auditorium

/** The Centenary Auditorium: stone-clad walls with tall square piers and lattice screens, a ribbed white vault over the
 * hall, and the entrance front (the face towards Wallajah Road) with the name over it. */
function auditorium(C: Campus, group: THREE.Group, r: V2[], h: number, F: ReturnType<typeof enFrame>) {
  const M = C.M, st = seat(M, r), y0 = st.y, top = y0 + h - 4;
  M.G.walls('sand', r, st.lo - 1.5, top);
  M.G.cap('concrete', r, top, 1);
  const pier = M.unit('fin', 'offwhite');
  for (const e of ringEdges(r, 4)) {
    M.wallQuad('offwhite', e, 0, e.len, top - 0.8, top, 0.12);
    const n = Math.max(1, Math.round(e.len / 4.2));
    for (let k = 0; k <= n; k++) { const p = at(e, (e.len * k) / n, 0.05); M.onWall(pier, p[0], y0 - 0.3, p[1], e.n, 0.9, top - y0 - 0.5, 0.5); }
    for (let k = 0; k < n; k++) {
      const u0 = (e.len * k) / n + 0.6, u1 = (e.len * (k + 1)) / n - 0.6;
      M.wallQuad('darkConcrete', e, u0, u1, y0 + 2.8, top - 1.4, 0.04);
      for (let y = y0 + 3.0; y < top - 1.6; y += 0.7) M.wallQuad('offwhite', e, u0, u1, y, y + 0.16, 0.06);
    }
  }
  // the ribbed white vault along the hall's long axis
  const es = ringEdges(r, 2).sort((a, b) => b.len - a.len);
  const ax = es[0].t, c = centreOf(r);
  const U = (p: V2) => (p[0] - c[0]) * ax[0] + (p[1] - c[1]) * ax[1], V = (p: V2) => -(p[0] - c[0]) * ax[1] + (p[1] - c[1]) * ax[0];
  const us = r.map(U), vs = r.map(V);
  const L = Math.max(...us) - Math.min(...us), W = Math.max(...vs) - Math.min(...vs);
  const uc = (Math.max(...us) + Math.min(...us)) / 2, vc = (Math.max(...vs) + Math.min(...vs)) / 2;
  const P = (u: number, v: number): V2 => [c[0] + ax[0] * u - ax[1] * v, c[1] + ax[1] * u + ax[0] * v];
  const len = L * 0.72, wv = W * 0.86;
  vault(M, [P(uc - len / 2 + 2, vc), P(uc + len / 2 - 2, vc)], wv, top, 4.2, { mat: 'white@0.25', rib: 'offwhite', ribStep: 3.2, ends: 'white' });
  // the front: the edge facing south (Wallajah Road), with the name band
  const front = ringEdges(r, 10).sort((p, q) => (q.n[0] * -F.north[0] + q.n[1] * -F.north[1]) - (p.n[0] * -F.north[0] + p.n[1] * -F.north[1]))[0];
  if (front) {
    M.wallBox('offwhite', front, 1.0, front.len - 1.0, top - 3.2, top - 0.9, 0.6);
    label(C, group, 'UNIVERSITY CENTENARY AUDITORIUM', at(front, front.len / 2, 0.62), top - 2.05, front.n, { h: 0.85, color: '#6b3a2a', maxW: front.len - 3, glow: 0.4, font: '"Times New Roman", Georgia, serif', off: 0.02 });
    M.G.box('offwhite', ...canopyAt(front, y0));
  }
}
function canopyAt(e: Edge, y0: number): [number, number, number, number, number, number, number] {
  const m = at(e, e.len / 2, 2.5);
  return [m[0], y0 + 4.2, m[1], Math.min(14, e.len - 4), 0.4, 5.0, -Math.atan2(e.t[1], e.t[0])];
}

// ================================================================================================== arch and statue

/** The entrance arch on Kamarajar Salai: two white stone piers with capitals and domed caps, a lintel with the crest on a
 * raised panel and the name in green, Tamil over English, and red and gold gates. */
function entranceArch(C: Campus, group: THREE.Group, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]);
  const t: V2 = [n[1], -n[0]], yaw = Math.atan2(n[0], n[1]);
  const span = 8.0, ph = 6.0;
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * (span / 2 + 0.7), p[1] + t[1] * s * (span / 2 + 0.7)];
    M.G.box('white', q[0], g + ph / 2 - 0.3, q[1], 1.3, ph + 0.6, 1.3, yaw);
    M.G.box('white', q[0], g + 0.45, q[1], 1.7, 0.9, 1.7, yaw);
    M.G.box('white', q[0], g + ph + 1.6, q[1], 1.6, 0.35, 1.6, yaw);
    M.G.post('white', q[0], q[1], g + ph + 1.75, g + ph + 2.1, 0.75, 0.7, 10);
    dome(M, 'white', q, g + ph + 2.1, 0.7, 0.8, 'round', 10, 4);
  }
  // the lintel and its cresting
  M.G.box('white', p[0], g + ph + 0.65, p[1], span + 2.8, 1.5, 0.9, yaw);
  M.G.box('white', p[0], g + ph + 1.55, p[1], span + 3.1, 0.3, 1.05, yaw);
  M.G.box('white', p[0], g + ph + 2.15, p[1], 1.6, 1.2, 0.7, yaw);
  for (const sd of [1, -1]) {
    const nn: V2 = [n[0] * sd, n[1] * sd], crest = new THREE.CircleGeometry(0.42, 12);
    M.G.add('gold', crest, wallBasis(nn, p[0] + nn[0] * 0.37, g + ph + 2.15, p[1] + nn[1] * 0.37));
    crest.dispose();
  }
  const knob = M.unit('cyl', 'white');
  for (const s of [-3, -2, -1, 1, 2, 3]) { const q: V2 = [p[0] + t[0] * s * 1.45, p[1] + t[1] * s * 1.45]; M.put(knob, q[0], g + ph + 1.7, q[1], 0, 0.35, 0.4, 0.35); }
  for (const sd of [1, -1]) {
    const nn: V2 = [n[0] * sd, n[1] * sd];
    label(C, group, 'சென்னைப் பல்கலைக்கழகம்', [p[0] + nn[0] * 0.45, p[1] + nn[1] * 0.45], g + ph + 0.95, nn, { h: 0.5, color: '#1f7a3a', maxW: span + 1.5, glow: 0.4, off: 0.01 });
    label(C, group, 'UNIVERSITY OF MADRAS', [p[0] + nn[0] * 0.45, p[1] + nn[1] * 0.45], g + ph + 0.35, nn, { h: 0.45, color: '#1f7a3a', maxW: span + 1.5, glow: 0.4, off: 0.01, font: '"Times New Roman", Georgia, serif' });
  }
  // the gates: red frames with gold bars, standing open against the piers
  for (const s of [-1, 1]) {
    const a: V2 = [p[0] + t[0] * s * (span / 2), p[1] + t[1] * s * (span / 2)], b: V2 = [a[0] - n[0] * 3.6, a[1] - n[1] * 3.6];
    M.G.beam('paintMaroon', [a[0], g + 2.0, a[1]], [b[0], g + 2.0, b[1]], 0.1, 0.15);
    M.G.beam('paintMaroon', [a[0], g + 0.2, a[1]], [b[0], g + 0.2, b[1]], 0.1, 0.15);
    M.G.quad('gold', [a[0], g + 0.25, a[1]], [b[0], g + 0.25, b[1]], [b[0], g + 1.95, b[1]], [a[0], g + 1.95, a[1]], [t[0] * s, 0, t[1] * s], true);
  }
}

/** The Queen Victoria statue: a seated white figure on a pedestal under a stone Gothic canopy (four pointed arches between
 * corner piers with pinnacles, a gabled crown and a spire). */
function victoria(C: Campus, P: Parts, p: V2, F: ReturnType<typeof enFrame>) {
  const M = C.M, g = M.g(p[0], p[1]);
  const a = 2.4, H = 6.0;
  const ax = F.east, nz = F.north;
  const Q = (e: number, n: number): V2 => [p[0] + ax[0] * e + nz[0] * n, p[1] + ax[1] * e + nz[1] * n];
  const yaw = -Math.atan2(ax[1], ax[0]);
  M.G.box('granite', p[0], g + 0.3, p[1], 2 * a + 1.6, 0.9, 2 * a + 1.6, yaw);
  for (const [e, n] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const q = Q(e * a, n * a);
    M.G.box(STONE, q[0], g + 0.75 + H / 2, q[1], 0.7, H, 0.7, yaw);
    pin(P, 'stone', q[0], q[1], 0.32, g + 0.75 + H, g + 0.75 + H + 1.4, 1.6, 'gold');
  }
  // a pointed arch on each face: a stone panel from pier to pier with the arch cut out of it, both faces
  const sq: V2[] = [Q(-a, -a), Q(a, -a), Q(a, a), Q(-a, a)];
  const panel = new THREE.Shape([new THREE.Vector2(-a, 0), new THREE.Vector2(a, 0), new THREE.Vector2(a, H), new THREE.Vector2(-a, H)]);
  const hole = archShape(2 * a - 0.9, H - 1.0, 1.35, 5);
  panel.holes.push(new THREE.Path(hole.getPoints()));
  const pg = new THREE.ShapeGeometry(panel, 4);
  for (const e of ringEdges(sq, 1)) {
    const m = at(e, e.len / 2);
    for (const sd of [1, -1]) {
      const nn: V2 = [e.n[0] * sd, e.n[1] * sd];
      M.G.add(STONE, pg, wallBasis(nn, m[0] + nn[0] * 0.3, g + 0.75, m[1] + nn[1] * 0.3));
    }
    M.wallBox(STONE, e, -0.35, e.len + 0.35, g + 0.75 + H - 0.35, g + 0.75 + H, 0.35);
  }
  pg.dispose();
  // the crown: a stepped square and a slender octagonal spire
  M.G.box(STONE, p[0], g + 0.75 + H + 0.3, p[1], 2 * a + 0.4, 0.6, 2 * a + 0.4, yaw);
  M.G.post(STONE, p[0], p[1], g + 0.75 + H + 0.6, g + 0.75 + H + 1.4, 1.2, 1.2, 8);
  M.G.post(STONE, p[0], p[1], g + 0.75 + H + 1.4, g + 0.75 + H + 4.4, 1.1, 0.08, 8);
  M.G.post('gold', p[0], p[1], g + 0.75 + H + 4.4, g + 0.75 + H + 5.0, 0.1, 0.02, 4);
  // the statue: pedestal and a seated figure in white marble, facing east
  M.G.box('white', p[0], g + 1.4, p[1], 1.6, 1.4, 1.6, yaw);
  const fig = new THREE.CylinderGeometry(0.55, 0.75, 1.3, 8).translate(0, 0.65, 0);
  M.G.add('white', fig, new THREE.Matrix4().makeTranslation(p[0], g + 2.1, p[1]));
  M.G.add('white', new THREE.CylinderGeometry(0.3, 0.42, 0.9, 8).translate(0, 0.45, 0), new THREE.Matrix4().makeTranslation(p[0], g + 3.4, p[1]));
  M.G.add('white', new THREE.IcosahedronGeometry(0.24, 1), new THREE.Matrix4().makeTranslation(p[0], g + 4.5, p[1]));
  fig.dispose();
}

export { type V2, type V3 };
