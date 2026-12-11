// Sri Ramachandra Institute of Higher Education and Research (SRIHER), Porur: founded on 11 September 1985 by N. P. V.
// Ramasamy Udayar as Sri Ramachandra Medical College and Research Institute, a deemed university since September 1994;
// its teaching hospital, Sri Ramachandra Medical Centre (1985), is the striped octagonal towers at the heart of the campus.
// The campus, between Mount-Poonamallee Road and the Chettiyar Agaram lake, holds the hospital, the colleges, the
// six-armed university building, the library, hostels, sports grounds and a lotus-shaped pavilion.
//
// MAPPED (read from the record at build time; terrain from the record's 40 m grid through kit.groundAt): the site
// w28493363 and every building and satellite footprint whose centre lies in it, each on its own footprint at its Google
// 2.5D height (2023): the Medical Centre's octagonal towers w369794414 and w369794413 (32.1 and 32.5 m, eight storeys) and
// its porch w369794422, the hospital blocks north of them, the six-armed university building r5495842, the library and
// hospital block w369793106, the dental college blocks, the lotus pavilion o23067093 (its scalloped outline), the hall
// w738467950, the Faculty of Engineering and Technology w1388988430 (named in OSM) and every hostel and smaller block; the
// roads w1204789094 and w369793107 (road features) set the main gate on Mount-Poonamallee Road where they cross the outline.
// The lake and the eco park are the tiles' own water and park.
// FROM PHOTOGRAPHS (globalhealthtrip.com 2022; fundaspring.com 2025; university aerial photographs): the towers' alternating
// bands of red brick and white window bands a storey; the porch's long blue fascia with SRI RAMACHANDRA MEDICAL CENTRE and
// SRI N P V RAMASWAMY UDAYAR BLOCK in white; the university building's cream wings with window bands and pink-red pitched
// roofs; the main gate, a white ornamental arch of two stepped spans on twin pillars with crowns, figures at the central
// pier and a black granite board reading SRI RAMACHANDRA MEDICAL COLLEGE AND RESEARCH INSTITUTE.
// FROM IMAGERY (Esri, Google Maps labels): the white twelve-petal lotus pavilion; the Sri NPV Ramaswamy Udayar Hockey Centre
// (the blue pitch the satellite footprint o059462d9 traces, not a building) and the football ground (oaaa231f3, also a
// pitch, not a building), both built as pitches.
// ILLUSTRATED: the red-brick banding on the other tall blocks (the campus's look, not checked block by block), every other
// facade, the lotus pavilion's profile (its 2.5D mean height kept as the shell's average), the gate's proportions, the
// crowns and figures, the logo on the porch (left plain: no logos), the floodlight masts and the compound wall.
// Sources: Wikipedia "Sri Ramachandra Institute of Higher Education and Research" (1985, Udayar, 1994) and "Sri Ramachandra
// Medical Centre" (1985, 175-acre campus); sriramachandra.edu.in; photographs as above; Google Maps; OSM; Esri World
// Imagery; Google Open Buildings 2.5D (2023); terrain grid of the record.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type Edge, type MKey, type V2, type V3, at, booth, centreOf, facade, ringArea, ringEdges, seat, warm } from './_campus';
import { roofParapet } from './_modern';
import { board, yawFacing } from './_univ';
import { columnUnit, frontWall, ward } from './_hospital';
import { bands, gateOn, medSite, signText, type MedSite } from './_medcampus';
import { statue } from './_saracenic';
import { lathe, domeProf } from './_heritage';
import { inside } from './_airport';

const ID = {
  OCT_S: 'w369794414', OCT_N: 'w369794413', PORCH: 'w369794422', STAR: 'r5495842', LIBRARY: 'w369793106',
  LOTUS: 'o23067093-3372-4f', HOCKEY: 'o059462d9-9f09-41', FOOTBALL: 'oaaa231f3-ddc5-4f', HALL: 'w738467950',
  GATE_A: 'w1204789094', GATE_B: 'w369793107',
};
/** the Medical Centre's blocks north of the towers (OSM and 2.5D), in the towers' banding */
const HOSPITAL = new Set(['w369794421', 'w369794420', 'w369794416', 'w369794417', 'w369794419', 'o7df3ec52-f883-4f',
  'o5d9737b9-f867-4d', 'o539048ea-1f93-48', 'of61c80fe-9a53-48', 'w369793100', 'w369793104', 'r5495841']);
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1985);
  const { group, C, F } = S;
  let n = 0, banded = 0;
  for (const f of S.blds) {
    if (S.done.has(f.id)) continue;
    S.done.add(f.id);
    n++;
    const r = f.ring!, h = S.hOf(f, 6), A = ringArea(r);
    if (f.id === ID.OCT_S || f.id === ID.OCT_N) { towers(S, r, h); continue; }
    if (f.id === ID.PORCH) { porch(S, r, h); continue; }
    if (f.id === ID.STAR) { star(S, r, h); continue; }
    if (f.id === ID.LOTUS) { lotus(S, r, h); continue; }
    if (f.id === ID.HOCKEY) { hockey(S, r); continue; }
    if (f.id === ID.FOOTBALL) { football(S, r); continue; }
    if (f.id === ID.HALL) {
      ward(C, r, h, { wall: 'offwhite', trim: 'white', shade: 'white', plinth: 'paintMaroon', roof: 'membrane', floor: 3.8, bay: 0, lit: 0.4 });
      continue;
    }
    if (HOSPITAL.has(f.id) || f.id === ID.LIBRARY) { bandedBlock(S, r, h, f.id === ID.LIBRARY); banded++; continue; }
    // the colleges, hostels, staff quarters, workshops and sheds: cream, off-white or sand washes with maroon plinths and
    // continuous window strips (the cheap form)
    const k = hash(f.id) % 4;
    ward(C, r, h, { wall: k === 0 ? 'offwhite' : k === 1 ? 'sand' : 'cream', trim: 'white', shade: 'white', plinth: 'paintMaroon', floor: h > 12 ? 3.6 : 3.4, bay: 0, lit: 0.5, coolShare: 0.4, tanks: A > 300, stair: A > 600 });
  }

  // ================================================================ the main gate on Mount-Poonamallee Road, the compound wall
  const gaps: [V2, number][] = [];
  const gate = gateOn(S, [ID.GATE_A, ID.GATE_B], [-5, -447], 2.5);
  if (gate) { gateArch(S, gate.p, gate.n); gaps.push([gate.p, 16]); }
  if (S.site.length >= 3) {
    const south: V2 = [-F.north[0], -F.north[1]];
    frontWall(C, S.site, { front: (e: Edge) => e.n[0] * south[0] + e.n[1] * south[1] > 0.6, gaps, mat: 'brick', cop: 'offwhite', railMat: 'black', low: 0.9, rail: 1.4, high: 2.4 });
  }

  C.build(group);
  S.night.adopt(group);
  S.notes.unshift(`Sri Ramachandra Institute of Higher Education and Research, Porur (1985): ${n} buildings on their mapped footprints at their 2.5D `
    + `heights on the record's terrain: the Medical Centre's two pairs of octagonal towers in bands of red brick and white, eight storeys, with `
    + `the blue porch fascia and its name; the six-armed university building with cream wings and pink-red pitched roofs; the white `
    + `twelve-petal lotus pavilion; ${banded} other blocks of the hospital and the library in the same banding and the colleges, hostels and `
    + `smaller blocks in cream washes (illustrated); `
    + `the hockey and football pitches (two satellite footprints that are pitches, not buildings); and the white ornamental arch at the `
    + `main gate on Mount-Poonamallee Road with the college's granite name board (from photographs).`);
  return { group, notes: S.notes.join(' '), animate: (t, k) => { C.animate(t, k); S.night.animate(t, k); } };
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

// ================================================================================================== the Medical Centre

/**
 * A pair of the Medical Centre's octagonal towers (one mapped outline per pair): eight storeys of alternating red-brick
 * bands and white window bands on every face, a white cornice and parapet, a red-oxide roof with a white lift and stair
 * head where the two octagons meet.
 */
function towers(S: MedSite, r: V2[], h: number) {
  const { M, F } = S;
  const st = seat(M, r), y0 = st.y, par = 1.2, roof = y0 + h - par;
  M.G.walls('white', r, st.lo - 1.5, y0 + h);
  roofParapet(M, r, roof, par, { roof: 'weathered', wall: 'white', coping: 'white', t: 0.3 });
  const fl = 8, f0 = y0 + 0.9, fh = (roof - 0.7 - f0) / fl;
  for (const e of ringEdges(r, 0.4)) {
    M.wallQuad('stone', e, 0, e.len, y0 - 1.2, f0, 0.05);
    if (e.len < 1.2) continue;
    bands(M, e, f0, f0 + fh * fl, { floor: fh, solid: 0.4, band: 'brick', wall: 'white', win: 1.5, bay: 2.4, lit: 0.62, coolShare: 0.6, line: 'offwhite' });
    M.wallBox('white', e, -0.15, e.len + 0.15, roof - 0.7, roof - 0.1, 0.35);
  }
  // the lift and stair head over the waist where the two octagons meet (the outline's centre)
  const c = centreOf(r);
  if (inside(c, r)) {
    const yaw = -Math.atan2(F.east[1], F.east[0]);
    M.G.box('white', c[0], roof + 2.2, c[1], 9, 4.4, 7, yaw);
    M.G.box('concrete', c[0], roof + 4.5, c[1], 9.4, 0.2, 7.4, yaw);
  }
}

/**
 * The porch on its mapped outline: a deep concrete canopy on round columns, its long fascia on the face away from the
 * towers painted blue with SRI RAMACHANDRA MEDICAL CENTRE and SRI N P V RAMASWAMY UDAYAR BLOCK in white letters.
 */
function porch(S: MedSite, r: V2[], h: number) {
  const { C, M, F, group } = S;
  const st = seat(M, r), y0 = st.y, top = y0 + Math.max(6.5, h), slab = 0.8;
  // the slab and the fascia round it, columns at the corners and along the sides
  M.G.prism('concrete', r, top - slab, top, 'offwhite', 'concrete');
  const col = columnUnit(M, 'white');
  for (const e of ringEdges(r, 2)) {
    const k = Math.max(1, Math.round(e.len / 7));
    for (let i = 0; i < k; i++) { const p = at(e, (e.len * (i + 0.5)) / k, -1.0); M.put(col, p[0], y0 - 0.3, p[1], 0, 0.7, top - slab - y0 + 0.3, 0.7); }
  }
  // the face away from the towers: the most southerly long edge
  const fe = ringEdges(r, 8).sort((a, b) => (-(b.n[0] * F.north[0] + b.n[1] * F.north[1])) - (-(a.n[0] * F.north[0] + a.n[1] * F.north[1])))[0];
  if (fe) {
    M.wallBox('seatBlue', fe, -0.3, fe.len + 0.3, top - 2.4, top + 0.2, 0.45);
    const p = at(fe, fe.len / 2, 0.47);
    signText(C, group, 'SRI RAMACHANDRA MEDICAL CENTRE', p, top - 0.72, fe.n, { h: 1.7, color: '#ffffff', maxW: fe.len - 0.8, font: SANS, weight: 'bold', glow: 0.7 });
    signText(C, group, 'SRI N P V RAMASWAMY UDAYAR BLOCK', p, top - 1.8, fe.n, { h: 0.95, color: '#ffffff', maxW: fe.len - 4, font: SANS, weight: 'bold', glow: 0.7 });
    const lamp = M.unit('box', 'lamp');
    for (let u = 3; u < fe.len - 2; u += 6) { const q = at(fe, u, -4); M.put(lamp, q[0], top - slab - 0.12, q[1], -Math.atan2(fe.t[1], fe.t[0]), 1.2, 0.1, 0.5); }
  }
}

// ================================================================================================== banded and plain blocks

/**
 * A block in the campus's banding (the towers' look): red-brick bands and white window bands a storey, a stone plinth, a
 * white cornice; the library and hospital block gets a dark roof with skylights (seen in imagery).
 */
function bandedBlock(S: MedSite, r: V2[], h: number, skylights: boolean) {
  const { M } = S;
  const st = seat(M, r), y0 = st.y, par = 1.0, roof = y0 + h - par, A = ringArea(r);
  M.G.walls('white', r, st.lo - 1.5, y0 + h);
  roofParapet(M, r, roof, par, { roof: skylights ? 'darkConcrete' : 'concrete', wall: 'white', coping: 'white', t: 0.3 });
  const fl = Math.max(1, Math.round((roof - y0 - 1.4) / 3.8)), fh = (roof - y0 - 1.4) / fl;
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad('stone', e, 0, e.len, y0 - 1.2, y0 + 0.7, 0.05);
    if (e.len < 2) continue;
    bands(M, e, y0 + 0.7, y0 + 0.7 + fh * fl, { floor: fh, solid: 0.4, band: 'brick', wall: 'white', win: 1.5, bay: e.len > 30 ? 2.8 : 2.4, lit: 0.55, coolShare: 0.5, line: null });
    M.wallBox('white', e, -0.1, e.len + 0.1, roof - 0.5, roof - 0.1, 0.3);
  }
  if (skylights) {
    const c = centreOf(r), k = Math.max(1, Math.round(Math.sqrt(A) / 30));
    for (let i = 0; i < 4 * k; i++) {
      const p: V2 = [c[0] + (M.rand() - 0.5) * Math.sqrt(A) * 0.6, c[1] + (M.rand() - 0.5) * Math.sqrt(A) * 0.6];
      if (inside(p, r)) M.G.box('glass@0.3', p[0], roof + 0.4, p[1], 6, 0.8, 6);
    }
  }
}

// ================================================================================================== the university building

/** The short end walls of a winged plan, far from its centre: the gable ends of its arms. */
function armTips(ring: V2[]): { m: V2; w: number; d: V2; L: number }[] {
  const c = centreOf(ring), rmax = Math.max(...ring.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1])));
  const out: { m: V2; w: number; d: V2; L: number }[] = [];
  for (const e of ringEdges(ring, 6)) {
    if (e.len > 26) continue;
    const m = at(e, e.len / 2), dx = c[0] - m[0], dz = c[1] - m[1], D = Math.hypot(dx, dz);
    if (D < rmax * 0.72) continue;
    // the edge must face away from the centre (an end wall, not a side wall)
    if (e.n[0] * -dx + e.n[1] * -dz < 0.75 * D) continue;
    out.push({ m, w: e.len, d: [dx / D, dz / D], L: D });
  }
  // one tip per arm: of the tips pointing the same way (within 25 degrees), keep the farthest
  out.sort((a, b) => b.L - a.L);
  const keep: typeof out = [];
  for (const t of out) if (!keep.some((k) => k.d[0] * t.d[0] + k.d[1] * t.d[1] > Math.cos((25 * Math.PI) / 180))) keep.push(t);
  return keep;
}

/**
 * The six-armed university building (r5495842): cream walls with window bands a storey round the whole outline, a gabled
 * pink-red roof along each arm from its end wall to the centre, and a hexagonal hipped roof over the hub.
 */
function star(S: MedSite, r: V2[], h: number) {
  const { M } = S;
  const st = seat(M, r), y0 = st.y, rise = 2.4, eaves = y0 + h - rise * 0.55;
  M.G.walls('cream', r, st.lo - 1.5, eaves);
  M.G.cap('concrete', r, eaves - 0.05, 1);
  const fl = Math.max(1, Math.round((eaves - y0 - 1.0) / 3.6)), fh = (eaves - y0 - 1.0) / fl;
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad('stone', e, 0, e.len, y0 - 1.2, y0 + 0.6, 0.05);
    M.wallBox('offwhite', e, -0.2, e.len + 0.2, eaves - 0.45, eaves, 0.45);
    if (e.len < 3) continue;
    facade(M, e, y0 + 0.6, y0 + 0.6 + fh * fl, { kind: 'ribbon', wall: 'cream', spandrel: 'cream', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.55, mode: 'office', floor: fh, band: 1.5, bay: 3 });
  }
  const roofMat: MKey = 'pinkStone';
  const tips = armTips(r), c = centreOf(r);
  for (const t of tips) {
    const pr: V2 = [-t.d[1], t.d[0]], hw = t.w / 2 + 0.6;
    const end: V2 = [t.m[0] - t.d[0] * 0.6, t.m[1] - t.d[1] * 0.6];
    const a0: V3 = [end[0] + pr[0] * hw, eaves, end[1] + pr[1] * hw], a1: V3 = [end[0] - pr[0] * hw, eaves, end[1] - pr[1] * hw];
    const b0: V3 = [c[0] + pr[0] * hw, eaves, c[1] + pr[1] * hw], b1: V3 = [c[0] - pr[0] * hw, eaves, c[1] - pr[1] * hw];
    const r0: V3 = [end[0], eaves + rise, end[1]], r1: V3 = [c[0], eaves + rise, c[1]];
    M.G.quad(roofMat, a0, b0, r1, r0, [pr[0], 1, pr[1]]);
    M.G.quad(roofMat, a1, b1, r1, r0, [-pr[0], 1, -pr[1]]);
    M.G.triF('cream', [a0[0], eaves - 0.02, a0[2]], [a1[0], eaves - 0.02, a1[2]], r0, [-t.d[0], 0, -t.d[1]]);
  }
  // the hub: a hexagonal hipped roof a little higher over the meeting of the arms
  if (tips.length >= 3) {
    const w = Math.max(...tips.map((t) => t.w)), rh = w * 1.05, apex: V3 = [c[0], eaves + rise + 1.4, c[1]];
    const a0 = Math.atan2(tips[0].d[1], tips[0].d[0]);
    const hex: V2[] = [];
    for (let i = 0; i < 6; i++) { const a = a0 + Math.PI / 6 + (i * Math.PI) / 3; hex.push([c[0] + Math.cos(a) * rh, c[1] + Math.sin(a) * rh]); }
    M.G.walls('cream', hex, eaves, eaves + rise * 0.8);
    for (let i = 0; i < 6; i++) {
      const a = hex[i], b = hex[(i + 1) % 6], mx = (a[0] + b[0]) / 2 - c[0], mz = (a[1] + b[1]) / 2 - c[1];
      M.G.triF(roofMat, [a[0], eaves + rise * 0.8, a[1]], [b[0], eaves + rise * 0.8, b[1]], apex, [mx, Math.hypot(mx, mz), mz]);
    }
  } else S.notes.push('The university building\'s arms were not found in its outline: it has a flat roof.');
}

// ================================================================================================== the lotus pavilion

/**
 * The lotus pavilion on its mapped (scalloped) outline: a white shell of twelve petals rising from a low plinth to a
 * small crown, built as one lobed dome (its profile illustrated; the 2.5D mean height is kept as the shell's average).
 */
function lotus(S: MedSite, r: V2[], h: number) {
  const { M } = S;
  const c = centreOf(r), R = Math.sqrt(ringArea(r) / Math.PI), g = seat(M, r).y;
  const top = g + Math.max(7.5, h * 1.45), base = g + 1.0;
  M.G.post('stone', c[0], c[1], g - 1.2, base, R + 1.2, R + 1.4, 36);
  const nT = 96, nS = 9, pos: number[] = [];
  const P = (i: number, j: number): V3 => {
    const th = (i / nT) * Math.PI * 2, s = j / nS;
    const lobe = Math.abs(Math.cos(6 * th));
    const rr = R * Math.cos(s * Math.PI * 0.46) * (0.8 + 0.2 * Math.pow(lobe, 0.6) * (1 - s * 0.6));
    const y = base + (top - base) * Math.sin(s * Math.PI * 0.5) * (0.88 + 0.12 * lobe);
    return [c[0] + Math.cos(th) * rr, y, c[1] + Math.sin(th) * rr];
  };
  for (let j = 0; j < nS; j++) for (let i = 0; i < nT; i++) {
    const a = P(i, j), b = P(i + 1, j), cc = P(i + 1, j + 1), d = P(i, j + 1);
    pos.push(...a, ...cc, ...b, ...a, ...d, ...cc);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  M.G.add('white@0.4', geo);
  geo.dispose();
  // the crown and a ring of lamps round the plinth
  const yt = P(0, nS)[1];
  M.G.post('white@0.4', c[0], c[1], yt - 0.4, yt + 0.6, R * 0.12, R * 0.06, 12);
  M.G.post('gold', c[0], c[1], yt + 0.6, yt + 1.6, 0.18, 0.03, 6);
  const lamp = M.unit('box', 'lamp');
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; M.put(lamp, c[0] + Math.cos(a) * (R + 0.8), base, c[1] + Math.sin(a) * (R + 0.8), -a, 0.4, 0.3, 0.4); }
}

// ================================================================================================== the pitches

/** The hockey pitch (the satellite footprint is its blue turf): turf and pink surround raised a little, lines, floodlights. */
function hockey(S: MedSite, r: V2[]) {
  const { M } = S;
  const g = seat(M, r);
  M.G.prism('track', r, g.lo - 0.3, g.y + 0.12, 'pinkWash');
  const inner = shrinkTo(r, 4.5);
  M.G.prism('boxBlue', inner, g.y + 0.12, g.y + 0.16, 'boxBlue');
  linesOn(M, inner, g.y + 0.17);
  floodlights(S, r, g.y, 18);
}

/** The football ground (the satellite footprint is the pitch): turf raised a little, a track border, floodlight masts. */
function football(S: MedSite, r: V2[]) {
  const { M } = S;
  const g = seat(M, r);
  M.G.prism('track', r, g.lo - 0.3, g.y + 0.1, 'track');
  const inner = shrinkTo(r, 5);
  M.G.prism('pitch', inner, g.y + 0.1, g.y + 0.14, 'pitch');
  linesOn(M, inner, g.y + 0.15);
  floodlights(S, r, g.y, 20);
}

/** A ring pulled in towards its centre by d metres. */
function shrinkTo(r: V2[], d: number): V2[] {
  const c = centreOf(r);
  return r.map(([x, z]) => { const dx = x - c[0], dz = z - c[1], L = Math.hypot(dx, dz) || 1; return [x - (dx / L) * d, z - (dz / L) * d] as V2; });
}

/** White boundary and halfway lines on a pitch's longest axis. */
function linesOn(M: MedSite['M'], ring: V2[], y: number) {
  const es = ringEdges(ring, 3);
  for (const e of es) M.G.beam('marking', [e.a[0], y, e.a[1]], [e.b[0], y, e.b[1]], 0.15, 0.02);
  const L = es.slice().sort((a, b) => b.len - a.len)[0];
  if (!L) return;
  const c = centreOf(ring), hw = Math.sqrt(ringArea(ring)) * 0.35;
  M.G.beam('marking', [c[0] - L.n[0] * hw, y, c[1] - L.n[1] * hw], [c[0] + L.n[0] * hw, y, c[1] + L.n[1] * hw], 0.15, 0.02);
}

/** Floodlight masts at the corners of a pitch. */
function floodlights(S: MedSite, r: V2[], y: number, h: number) {
  const { M } = S;
  const c = centreOf(r), es = ringEdges(r, 6);
  for (const e of es.slice(0, 8)) {
    const p = at(e, 0, 2.5);
    const dx = c[0] - p[0], dz = c[1] - p[1], L = Math.hypot(dx, dz) || 1;
    M.G.post('darkSteel', p[0], p[1], y - 0.5, y + h, 0.3, 0.2, 6);
    M.G.box('floodlight', p[0] + (dx / L) * 0.6, y + h - 0.6, p[1] + (dz / L) * 0.6, 2.6, 1.4, 0.4, -Math.atan2(dz, dx) + Math.PI / 2);
  }
}

// ================================================================================================== the main gate

/**
 * The main gate on Mount-Poonamallee Road at p (n outwards): two drives under a white ornamental arch, three piers of
 * twin square pillars with moulded capitals and crowns, two standing figures at the foot of the central pier, the spans
 * stepping up to a crest at the middle of each drive with small crowns, a curled bracket at each outer end; beside it the
 * black granite name board, and a guard booth inside.
 */
function gateArch(S: MedSite, p: V2, n: V2) {
  const { C, M, group } = S;
  const g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]);
  const Q = (u: number, v = 0): V2 => [p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v];
  const span = 9.0, colH = 9.2, W: MKey = 'white@0.35';
  const piers = [-(span + 1.6), 0, span + 1.6];
  for (const u0 of piers) {
    // the plinth, the twin pillars with bases and capitals, the entablature block and the crown
    const q = Q(u0);
    M.G.box('granite', q[0], g - 0.2, q[1], 3.8, 1.2, 2.2, yaw);
    for (const du of [-0.9, 0.9]) {
      const c = Q(u0 + du);
      M.G.box(W, c[0], g + 0.9, c[1], 1.2, 1.4, 1.2, yaw);
      M.G.box(W, c[0], g + 1.6 + (colH - 2.4) / 2, c[1], 1.0, colH - 2.4, 1.0, yaw);
      M.G.box(W, c[0], g + colH - 0.6, c[1], 1.15, 0.5, 1.15, yaw);
      M.G.box(W, c[0], g + 4.4, c[1], 1.0, 0.3, 1.0, yaw);
    }
    M.G.box(W, q[0], g + colH, q[1], 3.4, 0.8, 1.6, yaw);
    M.G.box(W, q[0], g + colH + 0.55, q[1], 2.6, 0.35, 1.3, yaw);
    M.G.post(W, q[0], q[1], g + colH + 0.7, g + colH + 1.3, 0.9, 0.9, 12);
    M.G.add(W, lathe(domeProf(1.0, 1.3, 'bulb', 5), 12).translate(q[0], g + colH + 1.3, q[1]));
    M.G.post('gold', q[0], q[1], g + colH + 2.5, g + colH + 3.3, 0.12, 0.03, 6);
  }
  // the two figures at the central pier, facing the road
  for (const du of [-0.9, 0.9]) { const s = Q(du, 1.0); statue(C.P, s[0], s[1], g + 0.2, yawFacing(n), { base: 0.5, die: 0.9, fig: 2.4, stone: 'white', body: 'white', pose: 'plain' }); }
  // the stepped spans: a band rising in steps from each pier to a crest over the middle of the drive
  for (const s of [-1, 1]) {
    const ua = s > 0 ? 1.7 : -(span + 1.6) + 1.7, ub = s > 0 ? span - 0.1 : -1.7;
    const L = ub - ua, y = g + colH - 0.1;
    const pts: [number, number][] = [[0, 0], [0.16, 0], [0.3, 1.0], [0.42, 1.0], [0.5, 1.9], [0.58, 1.0], [0.7, 1.0], [0.84, 0], [1, 0]];
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = Q(ua + L * pts[i][0]), b = Q(ua + L * pts[i + 1][0]);
      M.G.beam(W, [a[0], y + pts[i][1], a[1]], [b[0], y + pts[i + 1][1], b[1]], 1.3, 1.0);
    }
    const cr = Q(ua + L * 0.5);
    M.G.post(W, cr[0], cr[1], y + 2.2, y + 2.6, 0.5, 0.5, 10);
    M.G.add(W, lathe(domeProf(0.55, 0.8, 'bulb', 4), 10).translate(cr[0], y + 2.6, cr[1]));
  }
  // the curled brackets at the outer ends
  for (const s of [-1, 1]) {
    const b = Q(s * (span + 1.6 + 2.3));
    M.G.box(W, b[0], g + colH - 0.2, b[1], 1.8, 0.9, 1.0, yaw);
    M.G.post(W, b[0] + t[0] * s * 0.9, b[1] + t[1] * s * 0.9, g + colH - 0.6, g + colH + 0.9, 0.55, 0.35, 8);
  }
  // the black granite board to the right of the gate seen from the road, and the guard booth inside on the left
  const bp = Q(span + 1.6 + 7.5, -3.0);
  board(C, group, bp, n, {
    w: 5.6, h: 2.5, d: 0.5, foot: 0.5, slab: 'black', plinth: 'brick', glow: 0.5,
    lines: [
      { text: 'SRI RAMACHANDRA', h: 0.48, y: 2.0, color: '#f2f2f2', font: SANS, weight: 'bold' },
      { text: 'MEDICAL COLLEGE AND', h: 0.42, y: 1.3, color: '#f2f2f2', font: SANS, weight: 'bold' },
      { text: 'RESEARCH INSTITUTE', h: 0.42, y: 0.65, color: '#f2f2f2', font: SANS, weight: 'bold' },
    ],
  });
  const bq = Q(-(span + 1.6 + 4), -6);
  booth(C, bq[0], bq[1], yaw, { w: 2.6, d: 2.4, h: 2.9, wall: 'white', roof: 'roofBlue' });
  const lamp = M.unit('box', 'lamp');
  for (const u0 of piers) { const q = Q(u0, 1.1); M.put(lamp, q[0], g + 5.5, q[1], yaw, 0.35, 0.45, 0.35); }
}

export type { LocalFeature };
