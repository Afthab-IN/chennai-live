// Tamil Nadu Government Multi Super Speciality Hospital, Omandurar Government Estate, Anna Salai. Built from June 2008 as
// the new Legislative Assembly and Secretariat complex to the design of gmp (von Gerkan, Marg and Partners, Berlin) with
// Archivista Engineering; inaugurated on 13 March 2010 under a temporary dome; the Assembly went back to Fort St George in
// May 2011, and in August 2011 the government decided to turn Block A into a multi super speciality hospital and Block B
// into a medical college. The hospital opened on 21 February 2014 (400 beds), and Block B houses the Government Medical
// College, Omandurar. As of November 2026 it is still the hospital and college.
// The complex: two seven-storey blocks in one long building, four circular courtyards echoing Dravidian temple complexes,
// and the dome over the old Assembly hall, about 30 m tall and 45 m across, modelled on the Draupadi Ratha at
// Mamallapuram and on the top of a temple car, in stone ribs closed with glass (completed for the hospital in 2014).
//
// MAPPED (read from the record at build time): the site w217960574; the complex's outline w211435507 with its round ends
// and the half-round bays cut into its long sides; the subway entrance w392200417; the service block w653528780 and the
// satellite footprints in the site; the statue of M. Karunanidhi at its mapped point n10536613512; the Assembly Gate
// n258991861, built on the outline where the point lies. Rajaji Hall (w1137590796) is its own model and lies outside
// the site.
// TRACED (Esri imagery): the great ring at the south-west end, fitted to the outline's round end (about 103 m across, its
// court about 60 m), lifted on massive piers over an open undercroft; the dome, the planted court and the north-east court
// placed along the line between the two round ends (at 0.43, 0.75 and 1.0 of it, from imagery).
// FROM PHOTOGRAPHS (Wikimedia Commons "Omanthurar" 2017 and "Multi-Speciality-Hospital-Govt-Estate-Chennai-India",
// September 2025): grey stone cladding with a regular grid of tall slit windows, beige sandstone piers and panels, a blue
// glass curtain wall below the dome, the ribbed dome with horizontal slats and an open crown, the ring floating over a
// tall void on square sandstone piers with a curved inner wall seen through it.
// ILLUSTRATED: storey heights (seven storeys, roof at 32.5 m from photographs; the 2.5D figure of 47.5 m is taken as the
// dome), the dome's profile (springing at the fifth floor, top 51.5 m, from the published 30 m and photographs), the
// ring's 15 m undercroft and inner court building, the facade rhythm, the name board's position and the statue's form.
// Sources: Wikipedia "Tamil Nadu Government Multi Super Speciality Hospital" (history, gmp, blocks, dome, plinth areas);
// The Hindu (13 March 2010, 21 January 2014, 19 August 2011) as cited there; Wikimedia Commons photographs; OSM; Esri
// World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, facade, inset, ringEdges, seat, warm } from './_campus';
import { capHoles, subEdge, wallsIn } from './_modern';
import { enFrame, groundKit, label } from './_univ';
import { HospitalNight, cool, frontWall, inSite, siteRings, tankUnit, ward } from './_hospital';
import { fitCircle, statue } from './_saracenic';
import { lathe } from './_heritage';
import { inside } from './_airport';

const ID = { MAIN: 'w211435507', SUBWAY: 'w392200417', STATUE: 'n10536613512', GATE: 'n258991861' };
const STONE: MKey = 'granite', BEIGE: MKey = 'sandstone', ROOF: MKey = 'concrete';
const ROOF_H = 32.5, DOME_TOP = 51.5, RING_UNDER = 15.0;
const NAME_TA = 'தமிழ்நாடு அரசு பன்னோக்கு உயர் சிறப்பு மருத்துவமனை';
const NAME_EN = 'TAMIL NADU GOVERNMENT MULTI SUPER SPECIALITY HOSPITAL';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = lm.grid ? kit0 : groundKit(kit0, lm);
  const C = new Campus(kit, lm, 2010);
  const M = C.M;
  const night = new HospitalNight(kit0);
  const F = enFrame(kit, lm);
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const notes: string[] = [];
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const byId = (id: string) => kit.features(lm, (f) => f.id === id)[0];
  const done = new Set<string>();

  // ================================================================ the complex
  const main = byId(ID.MAIN);
  if (main?.ring && main.ring.length >= 8) {
    done.add(main.id);
    complex(C, group, main.ring, F, notes);
  } else notes.push('The complex outline w211435507 is not in the record.');

  // ================================================================ the subway entrance from the Anna statue
  const sub = byId(ID.SUBWAY);
  if (sub?.ring) {
    done.add(sub.id);
    const r = sub.ring, st = seat(M, r), y = st.y;
    M.G.walls('cream', r, st.lo - 1.5, y + 1.2);
    M.G.cap('granite', r, y + 1.2, 1);
    const A = axes(r), roofR = A.box(A.u0 - 0.6, A.u1 + 0.6, A.v0 - 0.6, A.v1 + 0.6);
    M.G.prism('roofBlue', roofR, y + hOf(sub, 8) - 4.6, y + hOf(sub, 8) - 4.2, 'roofBlue', 'darkSteel');
    const post = M.unit('box', 'steel');
    for (const [u, v] of [[A.u0, A.v0], [A.u1, A.v0], [A.u1, A.v1], [A.u0, A.v1]] as [number, number][]) { const p = A.P(u * 0.92, v * 0.92); M.put(post, p[0], y + 1.2, p[1], -A.ang, 0.25, hOf(sub, 8) - 5.8, 0.25); }
  }

  // ================================================================ the statue
  const stat = byId(ID.STATUE);
  if (stat?.pt) {
    const [x, z] = stat.pt, g = M.g(x, z);
    // a tall granite pedestal on a stepped base and a bronze standing figure facing Anna Salai
    M.G.box('granite', x, g - 0.2, z, 6.0, 1.0, 6.0);
    M.G.box('darkGranite', x, g + 0.55, z, 4.6, 0.5, 4.6);
    statue(C.P, x, z, g + 0.8, Math.atan2(F.north[0], F.north[1]) + 0.35, { base: 1.7, die: 3.0, fig: 4.9, stone: 'darkGranite', body: 'bronze', pose: 'raised' });
  }

  // ================================================================ every other building in the site
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && inSite(sites, f.ring!));
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    ward(C, f.ring!, hOf(f, 5), { wall: 'cream', trim: 'offwhite', shade: 'offwhite', floor: 3.6, lit: 0.45 });
    n++;
  }

  // ================================================================ the Assembly Gate, and the compound wall
  // the gate stands on the outline where the mapped point n258991861 lies (its nearest edge), facing out; the drive's roads
  // w1532524736/8 cross the outline beside it
  const gaps: [V2, number][] = [];
  const gpt = byId(ID.GATE)?.pt;
  if (gpt && site.length >= 3) {
    let best: { q: V2; n: V2 } | null = null, bd = Infinity;
    for (const e of ringEdges(site, 3)) {
      const u = Math.max(5, Math.min(e.len - 5, (gpt[0] - e.a[0]) * e.t[0] + (gpt[1] - e.a[1]) * e.t[1]));
      const q = at(e, u, -0.3), d = Math.hypot(q[0] - gpt[0], q[1] - gpt[1]);
      if (d < bd) { bd = d; best = { q, n: e.n }; }
    }
    if (best && bd < 25) { assemblyGate(C, best.q, best.n); gaps.push([best.q, 9.0]); }
    else notes.push('The Assembly Gate point is far from the outline; the gate is not built.');
  } else notes.push('The Assembly Gate n258991861 is not in the record.');
  // railings on Anna Salai, walls elsewhere
  const front = (e: Edge) => e.n[0] * F.north[0] + e.n[1] * F.north[1] > 0.55;
  if (site.length >= 3) frontWall(C, site, { front, gaps, mat: 'cream', cop: 'granite', railMat: 'darkSteel', low: 0.9, rail: 1.5, high: 2.4 });

  C.build(group);
  night.adopt(group);
  notes.unshift(`Government Multi Super Speciality Hospital (the 2010 Assembly and Secretariat complex by gmp, a hospital since 2014): the long `
    + `seven-storey complex on its mapped outline in grey stone with slit windows, beige sandstone and blue glass; the great ring at the `
    + `south-west end fitted to the outline's round end and lifted on piers; the ribbed dome, the planted court and the north-east court `
    + `placed from imagery; ${n} other buildings on their mapped footprints. Roof height and the dome's profile are illustrated from `
    + `photographs and the published 30 m by 45 m dome.`);
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); night.animate(t, k); } };
}

// ================================================================================================== utilities

function circleRing(c: V2, r: number, n = 32, rot = 0): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < n; i++) { const a = rot + (i / n) * Math.PI * 2; out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
  return out;
}
const flip = (e: Edge): Edge => ({ ...e, n: [-e.n[0], -e.n[1]] });

// ================================================================================================== the Assembly Gate

/**
 * The Assembly Gate on Anna Salai (the gate's name is from the Assembly years): two broad granite-clad piers with lamps
 * on top, lower side piers, the steel gates standing open and a guard booth inside (the form is illustrated).
 */
function assemblyGate(C: Campus, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]), span = 10.0;
  const Q = (u: number, v = 0): V2 => [p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v];
  for (const s of [-1, 1]) {
    const q = Q(s * (span / 2 + 1.1));
    M.G.box('darkGranite', q[0], g + 2.6, q[1], 2.2, 5.6, 2.2, yaw);
    M.G.box(BEIGE, q[0], g + 5.5, q[1], 2.6, 0.4, 2.6, yaw);
    M.G.post('lamp', q[0], q[1], g + 5.7, g + 6.6, 0.45, 0.45, 8);
    M.G.box('granite', q[0], g + 6.75, q[1], 1.0, 0.3, 1.0, yaw);
    const w = Q(s * (span / 2 + 4.6));
    M.G.box('darkGranite', w[0], g + 1.4, w[1], 1.2, 3.2, 1.2, yaw);
    const a = Q(s * (span / 2), -0.3), b = Q(s * (span / 2 - 0.3), -5.2);
    M.G.quad('darkSteel', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.2, b[1]], [a[0], g + 2.2, a[1]], [t[0] * s, 0, t[1] * s], true);
  }
  const bq = Q(span / 2 + 3.0, -6.0);
  M.G.box('cream', bq[0], g + 1.3, bq[1], 2.4, 2.8, 2.4, yaw);
  M.G.box('roofBlue', bq[0], g + 2.85, bq[1], 3.0, 0.3, 3.0, yaw);
  const win = M.unit('box', warm('glass'));
  M.put(win, bq[0] + n[0] * 1.21, g + 1.2, bq[1] + n[1] * 1.21, yaw, 1.6, 1.0, 0.04);
}

// ================================================================================================== the complex

function complex(C: Campus, group: THREE.Group, outline: V2[], F: ReturnType<typeof enFrame>, notes: string[]) {
  const M = C.M;
  const st = seat(M, outline, 12), y0 = st.y, base = st.lo - 1.5, roof = y0 + ROOF_H;
  // the two round ends: the great ring at the south-west end, the round north-east end
  const sw: V2 = [-(F.east[0] + F.north[0]), -(F.east[1] + F.north[1])];
  const sl = Math.hypot(sw[0], sw[1]) || 1;
  const pr = (p: V2) => (p[0] * sw[0] + p[1] * sw[1]) / sl;
  const ps = outline.map(pr), hi = Math.max(...ps), lo = Math.min(...ps);
  const drum = fitCircle(outline.filter((p) => pr(p) > hi - 60));
  const ne = fitCircle(outline.filter((p) => pr(p) < lo + 30));
  if (!(drum.r > 25 && drum.r < 80 && ne.r > 10 && ne.r < 60)) {
    notes.push('The round ends of the outline did not fit; the complex is built as a plain block.');
    ward(C, outline, ROOF_H, { wall: STONE, trim: BEIGE, floor: 4.5, bay: 3.2, lit: 0.55 });
    return;
  }
  const ax: V2 = [ne.c[0] - drum.c[0], ne.c[1] - drum.c[1]], L = Math.hypot(ax[0], ax[1]);
  const along = (t: number): V2 => [drum.c[0] + ax[0] * t, drum.c[1] + ax[1] * t];
  const R = drum.r, Ri = R * 0.58;
  const domeC = along(0.43), domeR = 22.5;
  const gardenC = along(0.75), gardenR = 19.5;
  const neC = along(0.985), neR = Math.min(17, ne.r * 0.55);
  // ---------------------------------------------------------------- the body: the outline less the ring, with two open courts
  const A = axes(outline, Math.atan2(ax[1], ax[0]));
  const uD = A.U(drum.c)[0];
  const body = A.cut(uD + Ri + 4, A.u1 + 1, A.v0 - 1, A.v1 + 1);
  const courts = [circleRing(gardenC, gardenR, 28), circleRing(neC, neR, 24)];
  M.G.walls(STONE, body, base, roof + 1.2);
  capHoles(M, ROOF, inset(body, 0.35), courts, roof, 1);
  wallsIn(M, STONE, inset(body, 0.35), roof, roof + 1.2);
  capHoles(M, BEIGE, body, [inset(body, 0.35)], roof + 1.2, 1);
  for (const c of courts) {
    // the court's walls face into it; a parapet faces the roof round it, under a coping ring
    const cc = centreOf(c), rr = Math.hypot(c[0][0] - cc[0], c[0][1] - cc[1]), outer = circleRing(cc, rr + 0.45, c.length);
    wallsIn(M, STONE, c, y0 - 0.5, roof + 1.2);
    M.G.walls(BEIGE, outer, roof, roof + 1.2);
    capHoles(M, BEIGE, outer, [c], roof + 1.2, 1);
  }
  // facades: a beige sandstone ground storey with glazed entrances, grey stone above with the grid of slit windows
  const slit = { kind: 'punched' as const, wall: STONE, glass: 'darkGlass' as MKey, lit: warm('darkGlass'), share: 0.66, mode: 'office' as const, floor: 3.95, bay: 2.9, win: [0.9, 2.4] as [number, number], sillH: 0.8 };
  const gf = 5.6;
  const blueSpan = (e: Edge) => {
    // the blue glass curtain wall on the Anna Salai side, the stretch nearest the dome
    if (e.n[0] * F.north[0] + e.n[1] * F.north[1] < 0.5) return null;
    const u = (domeC[0] - e.a[0]) * e.t[0] + (domeC[1] - e.a[1]) * e.t[1];
    if (u < -10 || u > e.len + 10) return null;
    return [Math.max(0, u - 14), Math.min(e.len, u + 14)] as [number, number];
  };
  for (const e of ringEdges(body, 0.5)) {
    M.wallQuad(BEIGE, e, 0, e.len, y0 - 1.0, y0 + gf, 0.05);
    if (e.len > 6) M.wallQuad(M.rand() < 0.6 ? warm('glass') : 'glass', e, Math.min(2, e.len * 0.2), e.len - Math.min(2, e.len * 0.2), y0 + 0.4, y0 + gf - 1.0, 0.08);
    M.wallBox(BEIGE, e, -0.2, e.len + 0.2, y0 + gf, y0 + gf + 0.5, 0.5);
    if (e.len < 2.5) continue;
    const blue = blueSpan(e);
    if (blue && blue[1] - blue[0] > 8) {
      if (blue[0] > 3) facade(M, subEdge(e, 0, blue[0]), y0 + gf + 0.5, roof - 0.8, slit);
      facade(M, subEdge(e, blue[0], blue[1]), y0 + gf + 0.5, roof + 0.6, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: 3.95, bay: 3.0, mullion: 1.6, frame: 'steel', band: 0.5, spandrel: 'glassBlue', wall: STONE, off: 0.15 });
      if (e.len - blue[1] > 3) facade(M, subEdge(e, blue[1], e.len), y0 + gf + 0.5, roof - 0.8, slit);
      // sandstone piers framing the glass
      M.wallBox(BEIGE, e, blue[0] - 1.2, blue[0], y0, roof + 1.2, 0.6);
      M.wallBox(BEIGE, e, blue[1], blue[1] + 1.2, y0, roof + 1.2, 0.6);
    } else facade(M, e, y0 + gf + 0.5, roof - 0.8, slit);
  }
  for (const c of courts) for (const e of ringEdges(c, 0.5)) {
    const f = flip(e);
    M.wallQuad(BEIGE, f, 0, f.len, y0 - 0.5, y0 + gf, 0.05);
    facade(M, f, y0 + gf + 0.5, roof - 0.8, { ...slit, bay: 2.6, share: 0.5 });
  }
  // the planted court: a raised lawn and trees; the north-east court: a ribbed white canopy at the roof
  {
    const g = circleRing(gardenC, gardenR - 1.5, 24);
    M.G.prism('grass', g, y0 - 0.4, y0 + 0.35, 'grass');
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + 0.3, r = i % 2 ? gardenR * 0.55 : gardenR * 0.3;
      C.grove.tree(gardenC[0] + Math.cos(a) * r, gardenC[1] + Math.sin(a) * r, 2.6 + (i % 3) * 0.6, 7 + (i % 2) * 2);
    }
    const cc = neC, rr = neR - 0.3, ring = circleRing(cc, rr, 24), yC = roof + 0.6;
    for (let i = 0; i < 24; i++) {
      const a = ring[i], b = ring[(i + 1) % 24];
      M.G.triF('membrane@0.3', [a[0], yC, a[1]], [b[0], yC, b[1]], [cc[0], yC + 3.2, cc[1]], [0, 1, 0], true);
      if (i % 2 === 0) M.G.beam('white', [a[0], yC + 0.05, a[1]], [cc[0], yC + 3.25, cc[1]], 0.35, 0.35);
    }
  }
  // ---------------------------------------------------------------- the great ring at the south-west end
  greatRing(C, drum.c, R, Ri, y0, base, roof, ax);
  // ---------------------------------------------------------------- the dome over the old Assembly hall
  dome(C, domeC, domeR, roof, y0 + DOME_TOP);
  // ---------------------------------------------------------------- the roof: plant, tanks, lift heads, and the name board
  const tank = tankUnit(M, 'white');
  for (let t = 0.55; t < 0.95; t += 0.12) {
    for (const s of [-1, 1]) {
      const p = along(t), q: V2 = [p[0] - ax[1] / L * s * 24, p[1] + ax[0] / L * s * 24];
      if (!inside(q, body) || courts.some((c) => inside(q, c))) continue;
      M.G.box('concrete', q[0], roof + 1.6, q[1], 6, 3.2, 4.5, -Math.atan2(ax[1], ax[0]));
      M.put(tank, q[0] + 4.5, roof, q[1], 0, 2.2, 2.0, 2.2);
    }
  }
  // the hospital's name in Tamil and English on the stone parapet facing Anna Salai, beside the blue glass
  const fe = ringEdges(body, 30).filter((e) => e.n[0] * F.north[0] + e.n[1] * F.north[1] > 0.5)
    .sort((a, b) => Math.hypot(at(a, a.len / 2)[0] - gardenC[0], at(a, a.len / 2)[1] - gardenC[1]) - Math.hypot(at(b, b.len / 2)[0] - gardenC[0], at(b, b.len / 2)[1] - gardenC[1]))[0];
  if (fe) {
    const u = Math.max(18, Math.min(fe.len - 18, (gardenC[0] - fe.a[0]) * fe.t[0] + (gardenC[1] - fe.a[1]) * fe.t[1]));
    M.wallBox(BEIGE, fe, u - 19, u + 19, roof - 5.2, roof + 1.2, 0.3);
    label(C, group, NAME_TA, at(fe, u, 0.36), roof - 0.9, fe.n, { h: 1.9, color: '#f4e6b8', maxW: 36, glow: 0.7 });
    label(C, group, NAME_EN, at(fe, u, 0.36), roof - 3.3, fe.n, { h: 1.25, color: '#f4e6b8', maxW: 36, glow: 0.7, font: 'Arial, Helvetica, sans-serif' });
  }
}

/**
 * The great ring: a band of four storeys (from 15 m to the roof) round a court, lifted on eight massive sandstone piers
 * over an open undercroft; grey stone on both faces with the grid of slit windows, a dark soffit, a beige coping; in the
 * court a lower round building with a ribbed roof round a planted centre (the curved inner wall seen through the void).
 */
function greatRing(C: Campus, c: V2, R: number, Ri: number, y0: number, base: number, roof: number, ax: V2) {
  const M = C.M, n = 48, yU = y0 + RING_UNDER;
  const outer = circleRing(c, R, n), inner = circleRing(c, Ri, n);
  M.G.walls(STONE, outer, yU, roof + 1.2);
  wallsIn(M, STONE, inner, yU, roof + 1.2);
  capHoles(M, ROOF, outer, [inner], roof, 1);
  capHoles(M, 'darkConcrete', outer, [inner], yU, -1);
  capHoles(M, BEIGE, outer, [inset(outer, 0.5)], roof + 1.2, 1);
  wallsIn(M, STONE, inset(outer, 0.5), roof, roof + 1.2);
  capHoles(M, BEIGE, inset(inner, -0.5), [inner], roof + 1.2, 1);
  const slit = { kind: 'punched' as const, wall: STONE, glass: 'darkGlass' as MKey, lit: warm('darkGlass'), share: 0.62, mode: 'office' as const, floor: (roof - yU - 0.8) / 4, bay: 3.0, win: [0.9, 2.3] as [number, number], sillH: 0.8 };
  for (const e of ringEdges(outer, 0.5)) {
    M.wallBox(BEIGE, e, -0.1, e.len + 0.1, yU - 0.4, yU + 0.4, 0.35);
    facade(M, e, yU + 0.5, roof - 0.6, slit);
  }
  for (const e of ringEdges(inner, 0.5)) facade(M, flip(e), yU + 0.5, roof - 0.6, slit);
  // the piers: eight massive square sandstone piers between the band's faces, from the ground to its soffit
  const rp = (R + Ri) / 2, a0 = Math.atan2(ax[1], ax[0]);
  for (let k = 0; k < 8; k++) {
    const a = a0 + Math.PI / 8 + (k * Math.PI) / 4;
    const p: V2 = [c[0] + Math.cos(a) * rp, c[1] + Math.sin(a) * rp];
    M.G.box(BEIGE, p[0], (base + yU) / 2, p[1], 7.0, yU - base, 7.0, -a);
    M.G.box('stone', p[0], y0 + 0.4, p[1], 7.8, 0.8, 7.8, -a);
  }
  // the court building: a ring of two storeys (beige stone and glass) under a ribbed roof, round a planted centre
  const r1 = Ri * 0.72, r0 = Ri * 0.3, h = 10.5;
  const o1 = circleRing(c, r1, 32), o0 = circleRing(c, r0, 24);
  M.G.walls(BEIGE, o1, base, y0 + h);
  wallsIn(M, BEIGE, o0, base, y0 + h - 2);
  for (const e of ringEdges(o1, 0.5)) {
    M.wallQuad(M.rand() < 0.5 ? cool('glass') : 'glass', e, 0.3, e.len - 0.3, y0 + 0.6, y0 + 3.6, 0.06);
    M.wallQuad(M.rand() < 0.5 ? warm('glass') : 'glass', e, 0.3, e.len - 0.3, y0 + 5.2, y0 + 8.4, 0.06);
  }
  // the ribbed roof sloping down to the planted centre
  for (let i = 0; i < 32; i++) {
    const a = o1[i], b = o1[(i + 1) % 32];
    const ia: V2 = [c[0] + (a[0] - c[0]) * (r0 / r1), c[1] + (a[1] - c[1]) * (r0 / r1)], ib: V2 = [c[0] + (b[0] - c[0]) * (r0 / r1), c[1] + (b[1] - c[1]) * (r0 / r1)];
    M.G.quad('offwhite', [a[0], y0 + h, a[1]], [b[0], y0 + h, b[1]], [ib[0], y0 + h - 2, ib[1]], [ia[0], y0 + h - 2, ia[1]], [0, 1, 0]);
    if (i % 2 === 0) M.G.beam('stone', [a[0], y0 + h + 0.25, a[1]], [ia[0], y0 + h - 1.75, ia[1]], 0.5, 0.5);
  }
  M.G.prism('grass', o0, y0 - 0.4, y0 + 0.35, 'grass');
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; C.grove.tree(c[0] + Math.cos(a) * r0 * 0.45, c[1] + Math.sin(a) * r0 * 0.45, 2.4, 6.5); }
}

/**
 * The dome over the old Assembly hall: a stone drum ring rising out of the roof and a ribbed dome about 45 m across,
 * nearly upright at its foot and curving in to an open crown, eight stone ribs on its meridians and horizontal slats
 * between them, glazed so that it glows from inside at night.
 */
function dome(C: Campus, c: V2, r: number, roof: number, top: number) {
  const M = C.M, rise = top - roof - 1.6;
  // the drum: a beige ring round the dome's foot
  M.G.post(BEIGE, c[0], c[1], roof - 0.5, roof + 1.6, r + 1.0, r + 1.0, 32, true);
  M.G.add(BEIGE, new THREE.RingGeometry(r - 0.2, r + 1.0, 32).rotateX(-Math.PI / 2).translate(c[0], roof + 1.6, c[1]));
  const k: [number, number][] = [[1.0, 0], [1.012, 0.08], [0.985, 0.24], [0.91, 0.42], [0.76, 0.6], [0.54, 0.77], [0.3, 0.9], [0.13, 0.97], [0.0, 1.0]];
  const prof: [number, number][] = k.map(([a, b]) => [r * a, rise * b]);
  const y = roof + 1.6;
  M.G.add('steel@0.42', lathe(prof.slice(0, -1).concat([[r * 0.13 * 0.9, rise * 0.97]]), 32).translate(c[0], y, c[1]));
  // the slats: thin rings at the profile's knots (both faces) and the eight ribs
  for (let i = 1; i < k.length - 2; i++) {
    const [rr, yy] = prof[i];
    M.G.post('darkSteel', c[0], c[1], y + yy - 0.22, y + yy + 0.22, rr + 0.22, rr + 0.22, 32, true);
  }
  for (let m = 0; m < 8; m++) {
    const a = (m / 8) * Math.PI * 2 + Math.PI / 8;
    for (let i = 0; i < k.length - 2; i++) {
      const [r0, y0] = prof[i], [r1, y1] = prof[i + 1];
      M.G.beam('granite@0.25', [c[0] + Math.cos(a) * (r0 + 0.35), y + y0, c[1] + Math.sin(a) * (r0 + 0.35)], [c[0] + Math.cos(a) * (r1 + 0.35), y + y1, c[1] + Math.sin(a) * (r1 + 0.35)], 1.1, 0.9);
    }
  }
  // the open crown: a ring and a short lantern of posts
  const [rc, yc] = prof[k.length - 2];
  M.G.post('stone', c[0], c[1], y + yc - 0.2, y + yc + 0.7, rc + 0.4, rc + 0.4, 16, true);
  const post = M.unit('box', 'stone');
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; M.put(post, c[0] + Math.cos(a) * rc, y + yc + 0.7, c[1] + Math.sin(a) * rc, -a, 0.4, 1.4, 0.4); }
  M.G.post('stone', c[0], c[1], y + yc + 2.1, y + yc + 2.5, rc + 0.3, rc + 0.3, 16);
}

export type { V2, V3 };
