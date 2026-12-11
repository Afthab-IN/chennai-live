// CyberVale, Mahindra World City (Chengalpattu): Ascendas's first IT SEZ in India, opened in September 2007 on about 18.5
// acres (Lakeview, the first multi-tenanted building, 2.5 lakh sq ft), later part of CapitaLand India Trust: about 0.8
// million sq ft of IT SEZ space and a 0.2 million sq ft Free Trade Warehousing Zone. Its anchor tenant is Renault Nissan
// Technology and Business Centre India (Building 3: basement, ground and three floors, about 70,000 sq ft a floor). The
// trust agreed to sell CyberVale to an unnamed third party on 25 September 2025.
//
// MAPPED (read from the record at build time): the site w247038265 (suppression "inside"); OSM's "Renault India phase 1
// building" w247040101 (19.1 m) and "Renault India Phase 3 Building" w247040299 (22.7 m), the north-east block (satellite
// footprint o42255500, 10.9 m) and every small footprint the tiles leave to the model, at their 2.5D heights.
// TRACED (in no footprint dataset): the middle block (an oriented box fitted to the 2.5D of 2023: 98 by 56 m, about 26 m)
// and the warehouse on the east side, built after 2023 (Esri imagery of 8 June 2025: about 94 by 96 m under a low ridged
// white roof; its height, 13 m, is illustrated).
// FROM PHOTOGRAPHS (CapitaLand drone photograph published with the 2025 sale; listing photographs of Building 3): white
// and pale grey cladding with grey glass windows in bands, dark glass corner bays, glass entrance canopies, light grey
// metal canopies on the roofs; solar panels on the roofs in the imagery.
// ILLUSTRATED: window rhythm, the corner bays, rooftop canopies, the entrance canopies, planting. No name sign is drawn
// (none was found in the photographs; the park's sign after the 2025 sale is not known).
// Sources: Ascendas press release, September 2007 (18.5 acres, Lakeview, four phases); CapitaLand India Trust news release,
// 25 September 2025 (0.8 msf IT SEZ, 0.2 msf FTWZ, divestment); properties.cityinfoservices.com "CyberVale IT Park -
// Building 3" (B+G+3, 2.8 lakh sq ft, Renault Nissan); OSM; Esri World Imagery (Vantor, 8 June 2025); Google Open
// Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type MKey, type V2, at, axes, centreOf, compass, inset, ringEdges, seat, warm } from './_campus';
import { canopy, solar } from './_modern';
import { claimed, siteRings } from './_itparks';
import { bandFace, lean } from './_southit';

const ID = { P1: 'w247040101', P3: 'w247040299', NE: 'o42255500-c4bd-4f' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2007);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const { east, north } = compass(kit, lm);
  const done = new Set<string>();
  const notes: string[] = [];
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  /** east and south metres from the site centroid, in the model frame */
  const W = (e: number, s: number): V2 => [east[0] * e - north[0] * s, east[1] * e - north[1] * s];
  /** a box centred at (e, s) east and south of the site centroid, L by D, turned ang degrees from east towards south */
  const boxES = (e: number, s: number, L: number, D: number, ang: number): V2[] => {
    const a = (ang * Math.PI) / 180, u: V2 = [Math.cos(a), Math.sin(a)], v: V2 = [-Math.sin(a), Math.cos(a)];
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => W(e + u[0] * i * L / 2 + v[0] * j * D / 2, s + u[1] * i * L / 2 + v[1] * j * D / 2));
  };

  // ---------------------------------------------------------------- the IT buildings
  const p1 = ring(ID.P1);
  if (p1) { done.add(ID.P1); itBlock(C, p1, kit.feature(lm, ID.P1)?.bh ?? 19.1, 4); }
  const p3 = ring(ID.P3);
  if (p3) { done.add(ID.P3); itBlock(C, p3, kit.feature(lm, ID.P3)?.bh ?? 22.7, 4); }
  // the middle block (traced: an oriented box fitted to the 2.5D)
  const midB = boxES(-45, 12.6, 97.6, 56, 20);
  if (claimed(sites, midB)) itBlock(C, midB, 26, 5);
  // the north-east block (satellite footprint): the amenity block, three floors
  const ne = ring(ID.NE);
  if (ne) {
    done.add(ID.NE);
    const r = lean(C, ne, kit.feature(lm, ID.NE)?.bh ?? 10.9, { wall: 'white', glass: 'darkGlass', floor: 3.6, band: 0.45, share: 0.6, lobby: 0 });
    rooftopCanopies(C, ne, r.top, 1);
  }

  // ---------------------------------------------------------------- the warehouse on the east side (traced)
  const wh = boxES(140, -24, 94, 96, 18);
  if (claimed(sites, wh)) {
    const st = seat(M, wh), eave = st.y + 11.5, ax = axes(wh);
    M.G.walls('offwhite', wh, st.lo - 1.5, eave);
    for (const e of ringEdges(wh, 10)) {
      M.wallQuad('cladding', e, 0, e.len, st.y + 4.2, eave, 0.04);
      for (let u = 8; u < e.len - 8; u += 14) M.wallQuad('boxGrey', e, u, u + 5, st.y - 0.2, st.y + 4.8, 0.06);
    }
    // a low ridged roof along the long axis
    const P = ax.P, half = (ax.v1 - ax.v0) / 2;
    const ridge = (p: V2) => eave + 1.5 * (1 - Math.abs(ax.U(p)[1]) / half);
    for (const s of [-1, 1]) {
      const part: V2[] = [P(ax.u0, 0), P(ax.u1, 0), P(ax.u1, s * half), P(ax.u0, s * half)];
      M.G.quad('membrane', [part[0][0], ridge(part[0]), part[0][1]], [part[1][0], ridge(part[1]), part[1][1]], [part[2][0], ridge(part[2]), part[2][1]], [part[3][0], ridge(part[3]), part[3][1]], [0, 1, 0]);
    }
    M.G.walls('offwhite', wh, eave, (p) => ridge(p), 20);
    notes.push('The east warehouse is traced from the June 2025 imagery; its height is illustrated.');
  }

  // ---------------------------------------------------------------- every other building the tiles leave to the model
  let n = 0;
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    lean(C, f.ring, f.bh ?? f.h ?? 4, { wall: 'offwhite', glass: 'darkGlass', floor: 3.5, mode: (f.bh ?? 4) < 6 ? 'none' : 'office', coping: null, minEdge: 7 });
    n++;
  }

  // ---------------------------------------------------------------- planting along the edges and between the blocks
  const site = sites[0] ?? [];
  const blocks = [p1, p3, midB, ne, wh].filter((r): r is V2[] => !!r);
  for (const e of ringEdges(site, 30)) for (let u = 10; u < e.len - 10; u += 18) {
    const p = at(e, u, -6);
    if (blocks.some((b) => inPoly(p, inset(b, -5)))) continue;
    if (M.rand() < 0.5) C.grove.palm(p[0], p[1], 8 + M.rand() * 2); else C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.4);
  }

  C.build(group);
  notes.unshift(`CyberVale (Mahindra World City): the Renault Nissan buildings of phases 1 and 3 on their OSM footprints at their 2.5D heights and the middle block traced from the 2.5D, all four-to-five-storey white blocks with grey glass bands, dark glass corner bays, entrance canopies, rooftop canopies and solar panels; the amenity block, the warehouse of the free trade zone (traced, built after 2023) and ${n} small buildings. Window rhythm, canopies and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * An Ascendas-style IT block: white and pale grey cladding, grey glass in bands, dark glass corner bays, a glass canopy at
 * the entrance on the longest face, light metal canopies and solar panels on the roof.
 */
function itBlock(C: Campus, ring: V2[], h: number, floors: number) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, top = y0 + h, roof = top - 1.2;
  M.G.walls('white', ring, st.lo - 1.5, top);
  M.G.cap('concrete', ring, roof, 1);
  M.G.walls('white', ring.map(([x, z]) => [x, z] as V2), roof, top);
  const fl = (roof - y0 - 1.0) / floors;
  for (const e of ringEdges(ring, 3)) {
    if (e.len < 14) {
      // short faces and corners: dark glass bays, full height
      bandFace(C, e, y0 + 0.4, roof, { floor: fl, spandrel: 'darkSteel', glass: 'darkGlass', band: 0.35, share: 0.45, rail: null, proud: 0.05 });
      continue;
    }
    bandFace(C, { ...e, a: at(e, 4.5), len: e.len - 9 }, y0 + 0.4, roof, { floor: fl, spandrel: 'white' as MKey, glass: 'glass', band: 2.5, share: 0.4, rail: null, proud: 0.12 });
    for (const u0 of [0, e.len - 4.5]) {
      bandFace(C, { ...e, a: at(e, u0), len: 4.5 }, y0 + 0.4, roof + 1.0, { floor: fl, spandrel: 'darkSteel', glass: 'darkGlass', band: 0.3, share: 0.45, rail: null, proud: 0.2 });
    }
  }
  const longest = ringEdges(ring, 10).sort((a, b) => b.len - a.len)[0];
  if (longest) canopy(M, longest, longest.len / 2 - 9, longest.len / 2 + 9, y0 + 5.2, 9, { glass: 'glass@0.35', posts: true, fascia: 'white', t: 0.4 });
  solar(M, inset(ring, 5), roof + 0.1, { share: 0.55, margin: 1, seg: 8 });
  rooftopCanopies(C, ring, roof, 2);
  void warm; void centreOf;
}

/** Light grey metal canopies on posts on a roof (the roof terraces and plant screens of the photographs). */
function rooftopCanopies(C: Campus, ring: V2[], roof: number, k: number) {
  const M = C.M;
  const ax = axes(ring);
  for (let i = 0; i < k; i++) {
    const u = ax.u0 + ((i + 1) * (ax.u1 - ax.u0)) / (k + 1), v = ax.v0 + (ax.v1 - ax.v0) * 0.3;
    const p = ax.P(u, v);
    M.G.box('cladding', p[0], roof + 3.6, p[1], 18, 0.3, 10, -ax.ang);
    const post = M.unit('box', 'steel');
    for (const [du, dv] of [[-8, -4.5], [8, -4.5], [-8, 4.5], [8, 4.5]]) { const q = ax.P(u + du, v + dv); M.put(post, q[0], roof, q[1], 0, 0.2, 3.5, 0.2); }
  }
}

function inPoly(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
