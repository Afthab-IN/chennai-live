// Gleneagles HealthCity, Perumbakkam (Gleneagles Hospital, Chennai; 439 Cheran Nagar): built by Global Hospitals as Global
// Health City on a 21-acre site, the group's largest hospital; after Parkway Pantai (IHH Healthcare) bought Global Hospitals
// in 2015 it became Gleneagles Global Health City, and the Indian hospitals now trade as Gleneagles Hospitals; under IHH's
// agreement of 23 July 2025 Fortis Healthcare runs five of the six of them, and Google Maps lists this one as a Fortis
// Network Hospital. In November 2026 it stands as built: low white blocks of two to five storeys round courts and drives,
// with a helipad on the north-west block.
//
// MAPPED (read from the record at build time): the site w765605778 and every building and satellite footprint whose centre
// lies in it, each on its own footprint at its Google 2.5D height (2023): the main hospital block w765602014 (16.7 m) and
// the block on its north side w765602013, the courtyard block r10164479 (its three courts are the OSM inner rings), the long
// stepped block w765602016 on the west drive, the north-west block w765602015, the five-storey block w765605194, the four
// hexagonal accommodation blocks (w765605195 to w765605198) and the small sheds and booths; the roads w1154409979 and
// w1533929743 (road features) set the entrance on the north side where they cross the outline. The apartment towers of
// Casagrand First City under construction to the south (w1378836931) are outside the site and are not built here.
// FROM IMAGERY (Esri; Google Maps aerial photograph, November 2025): white flat roofs, the helipad marked with an H on the
// north end of w765602015, red-brown pyramid roofs on the hexagons, the parking court north of the courtyard block.
// FROM PHOTOGRAPHS (Google Maps photos, January 2018 and February 2026): the Gleneagles Hospital board spanning the entrance
// drive, a blue hexagonal sign on a pole beside it, and the hospital's name on a steel frame on the roof (GLENEAGLES
// GLOBAL in 2018, GLENEAGLES HEALTHCITY in 2026); the OUT PATIENT entrance with its canopy.
// ILLUSTRATED: the facades (white walls, dark window bands), which face carries the roof sign and the OUT PATIENT porch
// (the north face of w765602013, towards the drive from the entrance), the parking rows, the long west footprint o309bcd23
// built as a sheet-roofed shed, the hexagonal sign's face (left plain: its lettering is not legible in the photograph) and
// the compound wall.
// Sources: IHH Healthcare press release (23 July 2025, Fortis and Gleneagles); gleneagleshospitals.co.in (address);
// listings of the 21-acre campus; Google Maps photos (2018, 2025, 2026); OSM; Esri World Imagery; Google Open Buildings 2.5D.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type Edge, type MKey, type V2, at, centreOf, facade, nameSign, parkRows, ringArea, ringEdges, seat, warm } from './_campus';
import { canopy, helipad, plant, roofParapet } from './_modern';
import { courtLean } from './_univ';
import { cool, frontWall, ward } from './_hospital';
import { gantry, gateOn, medSite, signText, type MedSite } from './_medcampus';
import { inside } from './_airport';

const ID = {
  MAIN: 'w765602014', NORTH: 'w765602013', COURT: 'r10164479', WEST: 'w765602016', HELI: 'w765602015', TALL: 'w765605194',
  SHED: 'o309bcd23-f468-46', ROAD_A: 'w1154409979', ROAD_B: 'w1533929743',
};
const HEX = new Set(['w765605195', 'w765605196', 'w765605197', 'w765605198']);
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 2009);
  const { group, C, M, F } = S;
  let n = 0;
  for (const f of S.blds) {
    if (S.done.has(f.id)) continue;
    S.done.add(f.id);
    n++;
    const r = f.ring!, h = S.hOf(f, 6), A = ringArea(r);
    if (f.id === ID.MAIN || f.id === ID.WEST || f.id === ID.TALL) { block(S, r, h, false); continue; }
    if (f.id === ID.NORTH) { block(S, r, h, true); continue; }
    if (f.id === ID.COURT) { courtBlock(S, f, h); continue; }
    if (f.id === ID.HELI) { heliBlock(S, r, h); continue; }
    if (HEX.has(f.id)) { hexBlock(S, r, h); continue; }
    if (f.id === ID.SHED) { shed(S, r, h); continue; }
    // sheds, booths and the small blocks
    ward(C, r, h, { wall: 'white', trim: 'offwhite', shade: 'white', plinth: 'darkConcrete', floor: 3.4, lit: 0.45, roof: A < 60 ? 'roofBlue' : 'concrete' });
  }

  // ================================================================ the roof sign on the main block, the entrance board
  const main = S.byId(ID.MAIN);
  if (main?.ring) {
    // the name on a steel frame on the main block's roof, at its north edge (towards the entrance drive)
    const r = main.ring, st = seat(M, r), top = st.y + S.hOf(main, 16.7);
    const ne = ringEdges(r, 12).filter((e) => e.n[0] * F.north[0] + e.n[1] * F.north[1] > 0.6).sort((a, b) => b.len - a.len)[0];
    if (ne) {
      const p = at(ne, ne.len * 0.5, -3.5);
      if (inside(p, r)) nameSign(C, 'GLENEAGLES HEALTHCITY', { kind: 'roof', at: p, n: ne.n, y: top, h: 1.7, mat: 'paintBlue@0.85', wallMat: 'darkSteel', maxW: Math.min(ne.len - 4, 30) });
    }
  }
  const gaps: [V2, number][] = [];
  const gate = gateOn(S, [ID.ROAD_A, ID.ROAD_B], [79, 96], 3.0);
  if (gate) {
    gantry(C, group, gate.p, gate.n, {
      span: 11, top: 6.8, boardH: 1.6, depth: 0.35, post: 'steel', board: 'white', postW: 0.45, glow: 0.6, two: true,
      lines: [{ text: 'Gleneagles Hospital', h: 1.0, y: 0.8, color: '#22457a', font: SANS, weight: 'bold' }],
    });
    // the blue hexagonal sign on its pole, to the left of the drive as one enters
    const t: V2 = [gate.n[1], -gate.n[0]];
    hexSign(S, [gate.p[0] - t[0] * 9.5 - gate.n[0] * 5, gate.p[1] - t[1] * 9.5 - gate.n[1] * 5], gate.n);
    gaps.push([gate.p, 8.5]);
  }
  // the parking court north of the courtyard block (traced: compass offsets from the site's centre)
  const lot = S.F.en([0, 0], [[-38, 58], [6, 58], [6, 98], [-38, 98]]);
  if (lot.every((p) => S.sites.some((s) => inside(p, s)))) parkRows(C, lot, { angle: Math.atan2(F.north[1], F.north[0]), share: 0.65 });
  if (S.site.length >= 3) frontWall(C, S.site, { front: (e: Edge) => e.n[0] * F.north[0] + e.n[1] * F.north[1] > 0.6, gaps, mat: 'offwhite', cop: 'white', railMat: 'darkSteel', low: 0.9, rail: 1.3, high: 2.4 });

  C.build(group);
  S.night.adopt(group);
  S.notes.unshift(`Gleneagles HealthCity, Perumbakkam (built as Global Health City, Gleneagles after 2015, run by Fortis since 2025): ${n} `
    + `buildings on their mapped footprints at their 2.5D heights, low white blocks with dark window bands, the courtyard block, the `
    + `helipad on the north-west block, the four hexagonal accommodation blocks with red-brown roofs, the name GLENEAGLES HEALTHCITY on `
    + `the main block's roof and the Gleneagles Hospital board over the entrance drive on the north side (from photographs). Facades are `
    + `illustrated.`);
  return { group, notes: S.notes.join(' '), animate: (t, k) => { C.animate(t, k); S.night.animate(t, k); } };
}

/** A white block: a grey plinth, dark window bands a storey (lit in a ward pattern at night), parapet, roof plant. */
function block(S: MedSite, r: V2[], h: number, porch: boolean) {
  const { C, M, F, group } = S;
  const st = seat(M, r), y0 = st.y, par = 1.0, roof = y0 + h - par, A = ringArea(r);
  M.G.walls('white', r, st.lo - 1.5, y0 + h);
  roofParapet(M, r, roof, par, { roof: 'concrete', wall: 'white', coping: 'offwhite', t: 0.3 });
  const fl = Math.max(1, Math.round((roof - y0 - 0.6) / 3.8));
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad('stone', e, 0, e.len, y0 - 1.2, y0 + 0.6, 0.04);
    M.wallBox('offwhite', e, -0.15, e.len + 0.15, roof - 0.45, roof - 0.1, 0.3);
    if (e.len < 3) continue;
    facade(M, e, y0 + 0.6, roof - 0.6, { kind: 'ribbon', wall: 'white', spandrel: 'white', glass: 'darkGlass', lit: M.rand() < 0.5 ? cool('darkGlass') : warm('darkGlass'), share: 0.6, mode: 'office', floor: (roof - y0 - 1.2) / fl, band: 1.6, bay: 3.2 });
  }
  if (A > 500) plant(M, shrink(r, 4), roof, { density: 0.22 });
  if (porch) {
    // the OUT PATIENT entrance on the face towards the drive from the gate (north): a canopy on posts with its name
    const e = ringEdges(r, 10).filter((x) => x.n[0] * F.north[0] + x.n[1] * F.north[1] > 0.6).sort((a, b) => b.len - a.len)[0];
    if (e) {
      const u = e.len * 0.5, w = Math.min(16, e.len - 4);
      canopy(M, e, u - w / 2, u + w / 2, y0 + 4.4, 6.5, { mat: 'white', fascia: 'paintBlue', fasciaH: 0.9, posts: true, postMat: 'steel', t: 0.35 });
      signText(C, group, 'OUT PATIENT', at(e, u, 6.53), y0 + 4.0, e.n, { h: 0.55, color: '#ffffff', maxW: w - 2, font: SANS, glow: 0.6 });
      M.wallQuad(warm('glass'), e, u - w / 2 + 1, u + w / 2 - 1, y0 + 0.5, y0 + 3.9, 0.12);
    }
  }
}

/** A ring pulled in towards its centre by d metres (a cheap inset for convex footprints). */
function shrink(r: V2[], d: number): V2[] {
  const c = centreOf(r);
  return r.map(([x, z]) => { const dx = x - c[0], dz = z - c[1], L = Math.hypot(dx, dz) || 1; return [x - (dx / L) * d, z - (dz / L) * d] as V2; });
}

/** The courtyard block (two storeys round three courts, the courts from the OSM inner rings): white, window bands both sides. */
function courtBlock(S: MedSite, f: LocalFeature, h: number) {
  const { C, M } = S;
  const holes = f.holes ?? [];
  const res = courtLean(C, f.ring!, holes, h, { wall: 'white', roof: 'concrete', glass: 'darkGlass', coping: 'offwhite', floor: 3.5, band: 0.5, share: 0.6, mode: 'office' });
  for (const e of ringEdges(f.ring!, 0.5)) M.wallQuad('stone', e, 0, e.len, res.y0 - 1.2, res.y0 + 0.6, 0.04);
  plant(M, shrink(f.ring!, 6), res.top, { density: 0.12 });
  // trees in the courts
  for (const hr of holes) {
    if (hr.length < 3 || ringArea(hr) < 60) continue;
    const c = centreOf(hr);
    if (inside(c, hr)) C.grove.tree(c[0], c[1], 3.2, 8);
  }
}

/** The north-west block with the helipad on the north end of its roof (an H on a raised pad), lift room beside it. */
function heliBlock(S: MedSite, r: V2[], h: number) {
  const { M, F } = S;
  block(S, r, h, false);
  const st = seat(M, r), top = st.y + h;
  // the pad on the northern part of the roof: the point 30% of the way from the centre to the north end
  const c = centreOf(r);
  let nmax = -Infinity;
  for (const p of r) nmax = Math.max(nmax, (p[0] - c[0]) * F.north[0] + (p[1] - c[1]) * F.north[1]);
  const pc: V2 = [c[0] + F.north[0] * nmax * 0.55, c[1] + F.north[1] * nmax * 0.55];
  if (inside(pc, r)) helipad(M, pc[0], top - 0.9, pc[1], 8.5);
  M.G.box('white', c[0] - F.north[0] * 4, top + 0.9, c[1] - F.north[1] * 4, 5, 3.6, 4, -Math.atan2(F.east[1], F.east[0]));
}

/** A hexagonal accommodation block: white walls with window bands, a red-brown hexagonal pyramid roof. */
function hexBlock(S: MedSite, r: V2[], h: number) {
  const { M } = S;
  const st = seat(M, r), y0 = st.y, rise = Math.min(3.2, Math.sqrt(ringArea(r)) * 0.16), eaves = y0 + Math.max(4, h - rise * 0.6);
  M.G.walls('white', r, st.lo - 1.5, eaves);
  const fl = Math.max(1, Math.round((eaves - y0 - 0.6) / 3.3));
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad('stone', e, 0, e.len, y0 - 1.2, y0 + 0.5, 0.04);
    if (e.len < 3) continue;
    facade(M, e, y0 + 0.5, eaves - 0.5, { kind: 'punched', wall: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.55, mode: 'home', floor: (eaves - y0 - 1) / fl, bay: 3.0, win: [1.4, 1.3], sillH: 0.9 });
  }
  // the pyramid roof with a small overhang
  const c = centreOf(r), apex: [number, number, number] = [c[0], eaves + rise, c[1]];
  const ov = r.map(([x, z]) => { const dx = x - c[0], dz = z - c[1], L = Math.hypot(dx, dz) || 1; return [x + (dx / L) * 0.7, z + (dz / L) * 0.7] as V2; });
  for (let i = 0; i < ov.length; i++) {
    const a = ov[i], b = ov[(i + 1) % ov.length], mx = (a[0] + b[0]) / 2 - c[0], mz = (a[1] + b[1]) / 2 - c[1];
    M.G.triF('roofRed', [a[0], eaves, a[1]], [b[0], eaves, b[1]], apex, [mx, Math.hypot(mx, mz), mz]);
    M.G.quad('darkConcrete', [a[0], eaves - 0.25, a[1]], [b[0], eaves - 0.25, b[1]], [b[0], eaves, b[1]], [a[0], eaves, a[1]], [mx, 0, mz]);
  }
  M.G.cap('white', ov, eaves - 0.25, -1);
}

/** The long footprint along the west wall: a sheet-roofed shed on posts (its use is not known). */
function shed(S: MedSite, r: V2[], h: number) {
  const { M } = S;
  const st = seat(M, r), y0 = st.y, top = y0 + Math.min(h, 7);
  M.G.walls('offwhite', r, st.lo - 1.5, y0 + 2.4);
  M.G.prism('steel', r, top - 0.3, top, 'steel', 'darkSteel');
  const post = M.unit('box', 'steel');
  for (const e of ringEdges(r, 2)) {
    const k = Math.max(1, Math.round(e.len / 6));
    for (let i = 0; i <= k; i++) { const p = at(e, (e.len * i) / k, -0.2); M.put(post, p[0], y0 + 2.4, p[1], 0, 0.2, top - y0 - 2.6, 0.2); }
  }
}

/** The blue hexagonal sign on a pole beside the entrance drive (its face left plain: the lettering is not legible). */
function hexSign(S: MedSite, p: V2, n: V2) {
  const { M } = S;
  const g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]];
  M.G.post('steel', p[0], p[1], g - 0.3, g + 4.2, 0.18, 0.15, 8);
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; const x = Math.cos(a) * 1.6, y = Math.sin(a) * 1.6; if (i) shape.lineTo(x, y); else shape.moveTo(x, y); }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false, curveSegments: 1 });
  const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(t[0], 0, t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0], 0, n[1]));
  m.setPosition(p[0] - n[0] * 0.15, g + 5.5, p[1] - n[1] * 0.15);
  M.G.add('paintBlue@0.6', geo, m);
  geo.dispose();
  const ring = new THREE.RingGeometry(1.25, 1.4, 6, 1, Math.PI / 6);
  for (const s of [1, -1]) {
    const m2 = new THREE.Matrix4().makeBasis(new THREE.Vector3(t[0] * s, 0, t[1] * s), new THREE.Vector3(0, 1, 0), new THREE.Vector3(n[0] * s, 0, n[1] * s));
    m2.setPosition(p[0] + n[0] * s * 0.17, g + 5.5, p[1] + n[1] * s * 0.17);
    M.G.add('white@0.6', ring, m2);
  }
  ring.dispose();
}

export type { MKey };
