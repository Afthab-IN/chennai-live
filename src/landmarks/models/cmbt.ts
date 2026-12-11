// Chennai Mofussil Bus Terminus (CMBT), Koyambedu: Puratchi Thalaivar Dr. M.G.R. Bus Terminus since 9 October 2018.
// Built by the CMDA (construction from 6 June 1999, about Rs 103 crore) and opened on 18 November 2002 by Chief
// Minister J. Jayalalithaa; on the Inner Ring Road (Jawaharlal Nehru Salai, the 100 Feet Road) between the Koyambedu
// market and the SAF Games Village. An angular L-shaped inter-state terminal: a two-storey main hall running east to
// west across the site, crowned by the terracotta-clad RCC shell "dome" over the central hall (about 20 m high, ribbed,
// with a big arched window over the entrance), and south of it three bus fingers with angled bays, 30 on each side,
// 180 in all, on six platforms; idle-bus parking and the workshops at the south end; the MTC city bus station and the
// car park north of the hall, beyond them the Chennai Metro (CMBT station, Green Line) and the Koyambedu flyover.
//
// MAPPED (read from the record at build time): the site outline w31956728; the MTC bus platforms (w845261268 to
// w845261283, built as shelters on the narrower outline of each pair, roofed by the wider one or by the shelter's
// satellite footprint); the OSM buildings
// w875022403 and w875022404 at the south end; every satellite footprint (Microsoft and Google) whose centroid the city
// tiles leave to this model (centroid within 4 m of the site outline; the rest stay in the tiles), at its height from
// the building table (bh): among them the porch in front of the arch (o8a179435), the courtyard pavilion (ob483c6e4)
// and the block and covered walk north of the hall (oe71b686e, a block up to u 133 and a canopy beyond); the piece of
// the west finger's end block (o49dbb129) is built with the whole end block, and oaf814714 on an empty median is left
// out. The Microsoft footprints oeec4c403, oc13c2708, o36e74d62 and o4d050552 are the shelter roofs over the four
// diagonal platforms north of the metro, at 3.95 m like the other shelters (their table heights, 6.8 to 8.0 m, are
// estimates). Ground: the record's 10 m terrain grid (kit.groundAt).
// TRACED FROM ESRI WORLD IMAGERY (positions measured in a north-up frame; the buildings are square to grid north,
// three degrees off the site's frame): the main hall (176 by 34 m) and the dome's base (48.6 by 33.7 m, its roof
// cap and the dormer of the arched window), the three fingers (29.6 m wide, 195 m long), their raised central halls
// with hipped terracotta roofs and their end blocks, the two bus loops with their medians and U-turns, the covered
// crossings at their north ends, the concourse between hall and fingers, the block north of the hall with its
// courtyard, the dark slab of the basement two-wheeler park, the idle-bus rows and the blue shed at the south end.
// ILLUSTRATED: all heights except the footprints' (hall 11.8 m to the parapet, dome cap at 20 m from the 20 m roof
// height in the case study, finger canopies 6.8 m, finger halls 13 m), the dome's bell profile and ribs, the facade
// detail, the bay geometry (30 saw-tooth bays a side at 55 degrees, as on the case-study plan), every bus (generic
// fleet liveries, no logos, about 60 per cent of bays taken), the platform kiosks and boards, the high masts and
// lamps, the forecourt palms, the parked cars and the auto stand.
// Not modelled: the Metro Line 2 viaduct that crosses the north end of the site (left to the city's elevated metro,
// planned for phase 4), the CMBT metro station (the tiles keep it), the entrance arch on the road.
// Sources: Wikipedia "Chennai Mofussil Bus Terminus" (dates, 36 acres, six platforms and 180 bays, renaming, ISO
// 9001:2000); B.Arch thesis case study, Sathyabama Institute (SIST NAAC 1.3.4, batch 33): designed by Ar. Kuldip Singh,
// Rs 103 crore, main hall 10,850 m2, roof height 20 m, "a huge dome of RCC shell" on parabolic crisscrossing beams
// with clerestories, three fingers of 60 bays (30 a side), angled bays, mushroom columns, the site and finger plans;
// Wikimedia Commons photographs "Chennai Mofussil Bus Terminus.jpg", "Chennai CMBT.jpg", "CMBT (20330313330).jpg",
// "Chennai.cmbt1.jpg" (the dome, its arch, the sign band, the porch, the coloured lunettes); the MTC, TNSTC and SETC
// Wikipedia articles (fleet liveries); a web search for the two-level underground two-wheeler park.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Geo, type MKey, type V2, type V3, clipHalf, fromFrame, lerp, rng, toFrame } from './_airport';
import { Grove } from './_planting';
import { CAR_COLOURS, Fleet, Masts, type Livery, footprintBox, pickLivery, sawtooth, shed, suppressed, teethGeo, centre } from './_busterminus';

// ------------------------------------------------------------------------------------------------ the plan
// Plan frame: u metres north, v metres east of the site centroid (lm.x, lm.z), traced off Esri World Imagery.
const HALL = { u0: 72.5, u1: 106.2, v0: -87.4, v1: 88.5, roof: 11.2, parapet: 11.8 };
const DOME = { u0: 72.5, u1: 106.2, v0: -19.3, v1: 29.3, y0: 11.2, top: 20.0, capU: 4.6, capV: 16.6 };
const LINK = { u0: 61.5, u1: 72.5, top: 6.8 };
const FING = { u0: -134.0, u1: 61.5, half: 14.8, plat: 8.5, vs: [-62.2, 5.4, 73.0], under: 6.0, top: 6.8, bays: 30, theta: (55 * Math.PI) / 180 };
const FHALL = { u0: -48.6, u1: -11.5, half: 9.5, eave: 10.2, ridge: 13.0 };
const MEDIANS = [-26.5, 40.5];
const NBLOCK = { u0: 106.4, u1: 135.6, v0: -87.4, v1: -56.6, top: 6.0 };
const COURT = { u0: 107.6, u1: 125.6, v0: -53.9, v1: -30.0 };
const PARK = { u0: 117.4, u1: 166.4, v0: 20.8, v1: 65.8, top: 1.1 };
const IDLE = { u0: -219.0, u1: -154.0, v0: -84.0, v1: 84.0 };

const ID = { WORKSHOP: 'w875022404', STORE: 'w875022403' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  // the plan frame: +u north, +v east (kit.toLocal of a step north gives the frame's u axis)
  const N = kit.toLocal(lm, lm.x, lm.z - 1);
  const th = Math.atan2(N[1], N[0]);
  const pg = new THREE.Group();
  pg.name = 'plan-frame';
  pg.rotation.y = -th;
  group.add(pg);
  const T = (p: V2): V2 => toFrame(p, th);
  // ground: the record's 10 m terrain grid, the same terrain the tiles draw
  const gp = (u: number, v: number) => { const [x, z] = fromFrame([u, v], th); return kit.groundAt(lm, x, z); };

  const G = new Geo(kit);
  const fleet = new Fleet(kit);
  const masts = new Masts(kit);
  const R = rng(20021118);
  const site = kit.ringLocal(lm);

  buildHall(G, gp);
  buildDome(G);
  buildFingers(G, gp, fleet, masts, R);
  buildNorth(G, gp, fleet, masts, R, kit, lm, T, site, new Set<string>());
  buildSouth(G, gp, fleet, masts, R, kit, lm, T, site);

  // palms along the open forecourt in front of the hall, east of the porch (as in the 2005 photograph)
  const grove = new Grove(kit, lm, 1811);
  for (let v = 24; v <= 84; v += 8.5) { const [x, z] = fromFrame([110.2, v], th); grove.palm(x, z, 8 + R() * 2, 2.9); }

  G.build(pg);
  fleet.build(pg);
  masts.build(pg);
  grove.build(group);
  return {
    group,
    notes: 'Site outline, MTC platforms, the south-end OSM buildings and every satellite footprint the tiles leave to the model '
      + 'are built from the record (footprint heights from the building table). The main hall, dome, fingers, loops and '
      + 'parking are traced from Esri World Imagery; heights, the dome profile, facades, bays, buses (fleet liveries, '
      + 'no logos) and lights are illustrated.',
  };
}

type GP = (u: number, v: number) => number;
const P3 = (u: number, y: number, v: number): V3 => [u, y, v];
/** Plan box between u0..u1, v0..v1, y0..y1 (the plan group is square to the frame). */
function pbox(G: Geo, m: MKey, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number) {
  G.box(m, (u0 + u1) / 2, (y0 + y1) / 2, (v0 + v1) / 2, Math.abs(u1 - u0), Math.abs(y1 - y0), Math.abs(v1 - v0));
}
const rect = (u0: number, u1: number, v0: number, v1: number): V2[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

// ------------------------------------------------------------------------------------------------ main hall

function buildHall(G: Geo, gp: GP) {
  const { u0, u1, v0, v1, roof, parapet } = HALL;
  const base = Math.max(gp(u0, v0), gp(u1, v0), gp(u0, v1), gp(u1, v1)) + 0.45;
  const low = Math.min(gp(u0, v0), gp(u1, v0), gp(u0, v1), gp(u1, v1)) - 1.5;
  // plinth and the long body; the dome bay rises out of the roof
  pbox(G, 'stone', u0 - 0.6, u1 + 0.6, v0 - 0.6, v1 + 0.6, low, base);
  G.walls('concrete', rect(u0, u1, v0, v1), base, parapet);
  G.cap('darkConcrete', rect(u0 + 0.4, u1 - 0.4, v0 + 0.4, v1 - 0.4), roof, 1);
  // parapet coping
  for (const [a0, a1, b0, b1] of [[u1 - 0.45, u1, v0, v1], [u0, u0 + 0.45, v0, v1], [u0, u1, v0, v0 + 0.45], [u0, u1, v1 - 0.45, v1]]) {
    pbox(G, 'offwhite', a0, a1, b0, b1, roof, parapet + 0.12);
  }

  // north facade: grey columns, the glazed ground floor, a floor band, the first-floor windows and the long sign band
  const bayW = (v1 - v0) / 24;
  for (const [uf, dir] of [[u1, 1], [u0, -1]] as [number, number][]) {
    for (let i = 0; i <= 24; i++) {
      const v = v0 + i * bayW;
      pbox(G, 'concrete', uf - 0.2 * dir, uf + 0.9 * dir, v - 0.65, v + 0.65, base, 9.0);
    }
    for (let i = 0; i < 24; i++) {
      const va = v0 + i * bayW + 0.8, vb = v0 + (i + 1) * bayW - 0.8;
      const inDome = vb > DOME.v0 && va < DOME.v1;
      const f = uf + 0.06 * dir;
      // the ground floor of the north side is glazed; the south side opens onto the concourse
      G.quad('windowLit', P3(f, base + 0.2, va), P3(f, base + 0.2, vb), P3(f, 4.6, vb), P3(f, 4.6, va), [dir, 0, 0]);
      G.quad('windowLit', P3(f, 5.9, va), P3(f, 5.9, vb), P3(f, 8.3, vb), P3(f, 8.3, va), [dir, 0, 0]);
      if (!inDome || dir < 0) G.quad('offwhite', P3(f + 0.02 * dir, 4.7, va - 0.8), P3(f + 0.02 * dir, 4.7, vb + 0.8), P3(f + 0.02 * dir, 5.5, vb + 0.8), P3(f + 0.02 * dir, 5.5, va - 0.8), [dir, 0, 0]);
    }
    // the sign band along the top of the facade (cream), proud of the columns
    pbox(G, 'cream', uf + 0.5 * dir, uf + 1.1 * dir, v0 - 0.3, v1 + 0.3, 9.0, roof);
  }
  // the names: Tamil west of the dome, English east of it (lit at night); the arch sits between them
  const uf = u1 + 1.14;
  for (const [va, vb] of [[-78, -24], [34, 84]]) {
    G.quad('sign', P3(uf, 9.45, va), P3(uf, 9.45, vb), P3(uf, 10.75, vb), P3(uf, 10.75, va), [1, 0, 0]);
  }
  // end walls: windows on both floors
  for (const [vf, dir] of [[v0, -1], [v1, 1]] as [number, number][]) {
    for (let k = 0; k < 4; k++) {
      const ua = u0 + 2 + k * ((u1 - u0 - 4) / 4) + 0.6, ub = ua + (u1 - u0 - 4) / 4 - 1.2;
      const f = vf + 0.06 * dir;
      for (const [y0, y1] of [[base + 1.0, 4.4], [5.9, 8.3]]) G.quad('windowLit', P3(ua, y0, f), P3(ub, y0, f), P3(ub, y1, f), P3(ua, y1, f), [0, 0, dir]);
    }
  }
  // roof: the terracotta strip and the low parapet frame east of the dome, tanks and plant rooms
  G.quad('terracotta', P3(101.4, roof + 0.05, 59.7), P3(101.4, roof + 0.05, 88.1), P3(104.5, roof + 1.4, 88.1), P3(104.5, roof + 1.4, 59.7), [1, 1, 0]);
  G.walls('offwhite', rect(87.2, 102.9, 58.1, 73.5), roof, roof + 0.7);
  for (const [u, v, du, dv, h] of [[95, -60, 6, 9, 2.6], [80, -40, 4, 4, 2.2], [84, 45, 5, 7, 2.4], [78, 80, 3, 3, 2.0], [98, -80, 3, 5, 2.4]]) {
    pbox(G, 'concrete', u - du / 2, u + du / 2, v - dv / 2, v + dv / 2, roof, roof + h);
  }

  // steps along the north front
  pbox(G, 'stone', u1 + 0.9, u1 + 3.2, v0 + 2, v1 - 2, base - 0.6, base - 0.25);

  // concourse between the hall and the fingers: a flat roof on two rows of columns
  pbox(G, 'darkConcrete', LINK.u0, LINK.u1, v0, v1, LINK.top - 0.55, LINK.top);
  pbox(G, 'offwhite', LINK.u0 - 0.1, LINK.u0 + 0.4, v0, v1, LINK.top - 0.95, LINK.top + 0.1);
  for (let i = 0; i <= 22; i++) {
    const v = v0 + 1.5 + i * ((v1 - v0 - 3) / 22);
    G.post('concrete', LINK.u0 + 1.0, v, gp(LINK.u0 + 1, v) - 0.3, LINK.top - 0.55, 0.32, 0.32, 6);
  }
  // soffit lights under the concourse
  pbox(G, 'lamp', LINK.u0 + 4, LINK.u0 + 4.3, v0 + 2, v1 - 2, LINK.top - 0.62, LINK.top - 0.55);
}

// ------------------------------------------------------------------------------------------------ the dome

/** Bell profile: share of the way in (0 at the eaves, 1 at the cap) and share of the rise at step t of 0..1. */
function bell(t: number): [number, number] {
  const a0 = Math.PI / 6, a = a0 + (Math.PI / 2 - a0) * t;
  return [(Math.cos(a0) - Math.cos(a)) / Math.cos(a0), (Math.sin(a) - Math.sin(a0)) / (1 - Math.sin(a0))];
}

function buildDome(G: Geo) {
  const cu = (DOME.u0 + DOME.u1) / 2, cv = (DOME.v0 + DOME.v1) / 2;
  const HU = (DOME.u1 - DOME.u0) / 2, HV = (DOME.v1 - DOME.v0) / 2;
  const hu1 = DOME.capU / 2, hv1 = DOME.capV / 2;
  const y0 = DOME.y0, H = DOME.top - DOME.y0;
  const STEPS = 8;
  const ring = (t: number) => {
    const [k, r] = bell(t);
    return { hu: lerp(HU, hu1, k), hv: lerp(HV, hv1, k), y: y0 + H * r };
  };
  const rs = Array.from({ length: STEPS + 1 }, (_, i) => ring(i / STEPS));
  // a low upstand where the shell springs from the roof, with the clerestory lunettes (lit at night)
  G.walls('terracotta', rect(DOME.u0, DOME.u1, DOME.v0, DOME.v1), y0 - 0.6, y0 + 0.02);
  const corner = (r: { hu: number; hv: number; y: number }, su: number, sv: number): V3 => [cu + su * r.hu, r.y, cv + sv * r.hv];
  const DM: MKey = 'terracotta@0.32';
  for (let i = 0; i < STEPS; i++) {
    const a = rs[i], b = rs[i + 1];
    // north, south, east, west faces
    G.quad(DM, corner(a, 1, -1), corner(a, 1, 1), corner(b, 1, 1), corner(b, 1, -1), [1, 0.4, 0]);
    G.quad(DM, corner(a, -1, -1), corner(a, -1, 1), corner(b, -1, 1), corner(b, -1, -1), [-1, 0.4, 0]);
    G.quad(DM, corner(a, -1, 1), corner(a, 1, 1), corner(b, 1, 1), corner(b, -1, 1), [0, 0.4, 1]);
    G.quad(DM, corner(a, -1, -1), corner(a, 1, -1), corner(b, 1, -1), corner(b, -1, -1), [0, 0.4, -1]);
  }
  // ribs: raised strips running up each face, and the four hips
  const rib = (pts: V3[], n: V3, w = 0.42, h = 0.2) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1];
      const d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
      // side direction: across the rib, square to its run and the face normal
      let sx = d[1] * n[2] - d[2] * n[1], sy = d[2] * n[0] - d[0] * n[2], sz = d[0] * n[1] - d[1] * n[0];
      const sl = Math.hypot(sx, sy, sz) || 1;
      sx *= w / 2 / sl; sy *= w / 2 / sl; sz *= w / 2 / sl;
      const nl = Math.hypot(...n) || 1, o: V3 = [(n[0] / nl) * h, (n[1] / nl) * h, (n[2] / nl) * h];
      const top = (x: V3): V3 => [x[0] + o[0], x[1] + o[1], x[2] + o[2]];
      const L = (x: V3): V3 => [x[0] - sx, x[1] - sy, x[2] - sz], Rt = (x: V3): V3 => [x[0] + sx, x[1] + sy, x[2] + sz];
      G.quad('roofRed', L(p), L(q), top(q), top(p), [n[0] - sx, n[1] - sy, n[2] - sz]);
      G.quad('roofRed', Rt(p), Rt(q), top(q), top(p), [n[0] + sx, n[1] + sy, n[2] + sz]);
    }
  };
  const faceN = (su: number, sv: number, a: typeof rs[0], b: typeof rs[0]): V3 => {
    // outward normal of a face between rings a and b (su or sv picks the face)
    if (su) { const du = (b.hu - a.hu), dy = b.y - a.y; return [su * dy, -du, 0]; }
    const dv = (b.hv - a.hv), dy = b.y - a.y; return [0, -dv, sv * dy];
  };
  const NR_LONG = 13, NR_SHORT = 9;
  for (const su of [1, -1]) {
    for (let k = 1; k < NR_LONG; k++) {
      const s = -1 + (2 * k) / NR_LONG;
      if (su > 0 && Math.abs(s * HV) < 6.5) continue; // the arch dormer takes the middle of the north face
      const pts = rs.map((r) => P3(cu + su * r.hu, r.y, cv + s * r.hv));
      rib(pts, faceN(su, 0, rs[2], rs[3]));
    }
  }
  for (const sv of [1, -1]) {
    for (let k = 1; k < NR_SHORT; k++) {
      const s = -1 + (2 * k) / NR_SHORT;
      const pts = rs.map((r) => P3(cu + s * r.hu, r.y, cv + sv * r.hv));
      rib(pts, faceN(0, sv, rs[2], rs[3]));
    }
  }
  for (const [su, sv] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) rib(rs.map((r) => corner(r, su, sv)), [su * 0.7, 0.8, sv * 0.7], 0.6, 0.25);
  // the cap and its lantern
  const top = rs[STEPS].y;
  pbox(G, 'terracotta', cu - hu1 - 0.6, cu + hu1 + 0.6, cv - hv1 - 0.6, cv + hv1 + 0.6, top - 0.2, top + 0.45);
  pbox(G, 'roofRed', cu - hu1 + 0.3, cu + hu1 - 0.3, cv - hv1 + 0.6, cv + hv1 - 0.6, top + 0.45, top + 1.45);
  pbox(G, 'terracotta', cu - hu1 - 0.2, cu + hu1 + 0.2, cv - hv1 - 0.1, cv + hv1 + 0.1, top + 1.45, top + 1.75);
  // lantern glazing (clerestory, lit at night)
  for (const s of [-1, 1]) {
    const f = cu + s * (hu1 - 0.25);
    G.quad('windowLit', P3(f, top + 0.6, cv - hv1 + 1.2), P3(f, top + 0.6, cv + hv1 - 1.2), P3(f, top + 1.3, cv + hv1 - 1.2), P3(f, top + 1.3, cv - hv1 + 1.2), [s, 0, 0]);
  }
  // the clerestory lunettes round the foot of the shell: small arched lights, warm at night
  const lun = (u: number, v: number, n: V3, along: V3) => {
    const w = 1.1, hgt = 1.0, yb = y0 + 0.25;
    const pts: V3[] = [];
    for (let k = 0; k <= 6; k++) { const a = Math.PI - (Math.PI * k) / 6; pts.push([u + along[0] * Math.cos(a) * w, yb + Math.sin(a) * hgt, v + along[2] * Math.cos(a) * w]); }
    for (let k = 0; k + 1 < pts.length; k++) G.triF('windowLit', [u, yb, v], pts[k], pts[k + 1], n);
  };
  for (const su of [1, -1]) {
    for (let k = 0; k < 16; k++) {
      const v = DOME.v0 + 2.5 + k * ((DOME.v1 - DOME.v0 - 5) / 15);
      if (su > 0 && Math.abs(v - cv) < 7) continue;
      lun(cu + su * (HU + 0.05), v, [su, 0, 0], [0, 0, 1]);
    }
  }
  for (const sv of [1, -1]) for (let k = 0; k < 10; k++) lun(DOME.u0 + 2.5 + k * ((DOME.u1 - DOME.u0 - 5) / 9), cv + sv * (HV + 0.05), [0, 0, sv], [1, 0, 0]);

  // the arched window over the entrance: a barrel dormer out of the north face, its grey frame and the dark glazing
  const ar = 5.2, ac = 13.0, uf = DOME.u1 + 0.35, ub = DOME.u1 - 9.0;
  const arc = (r: number, n = 14): [number, number][] => Array.from({ length: n + 1 }, (_, k) => { const a = Math.PI - (Math.PI * k) / n; return [Math.cos(a) * r, ac + Math.sin(a) * r]; });
  const outer = arc(ar + 0.1), frameO = arc(ar + 0.85), glassA = arc(ar - 0.35);
  // barrel roof of the dormer (terracotta, ribbed like the shell)
  for (let k = 0; k + 1 < outer.length; k++) {
    const [v0, y0b] = outer[k], [v1b, y1b] = outer[k + 1];
    G.quad(DM, P3(uf - 0.2, y0b, cv + v0), P3(uf - 0.2, y1b, cv + v1b), P3(ub, y1b, cv + v1b), P3(ub, y0b, cv + v0), [0, (y0b + y1b) / 2 - ac, (v0 + v1b) / 2]);
  }
  // the frame: a flat arch band standing proud, and the jambs down to the first floor
  for (let k = 0; k + 1 < frameO.length; k++) {
    const [va, ya] = glassA[k], [vb, yb] = glassA[k + 1], [vc, yc] = frameO[k + 1], [vd, yd] = frameO[k];
    G.quad('concrete', P3(uf + 0.3, ya, cv + va), P3(uf + 0.3, yb, cv + vb), P3(uf + 0.3, yc, cv + vc), P3(uf + 0.3, yd, cv + vd), [1, 0, 0]);
    G.quad('concrete', P3(uf - 0.25, yd, cv + vd), P3(uf - 0.25, yc, cv + vc), P3(uf + 0.3, yc, cv + vc), P3(uf + 0.3, yd, cv + vd), [0, yd - ac, vd]);
  }
  for (const s of [-1, 1]) pbox(G, 'concrete', uf - 0.25, uf + 0.3, cv + s * (ar - 0.35), cv + s * (ar + 0.85), 9.0, ac);
  // glazing: the half-disc and the rectangle below it, mullions across
  for (let k = 0; k + 1 < glassA.length; k++) {
    const [va, ya] = glassA[k], [vb, yb] = glassA[k + 1];
    G.triF('windowLit', P3(uf + 0.1, ac, cv), P3(uf + 0.1, ya, cv + va), P3(uf + 0.1, yb, cv + vb), [1, 0, 0]);
  }
  G.quad('windowLit', P3(uf + 0.1, 11.0, cv - ar + 0.35), P3(uf + 0.1, 11.0, cv + ar - 0.35), P3(uf + 0.1, ac, cv + ar - 0.35), P3(uf + 0.1, ac, cv - ar + 0.35), [1, 0, 0]);
  for (let k = 1; k < 4; k++) pbox(G, 'darkSteel', uf + 0.12, uf + 0.22, cv - ar + 0.35, cv + ar - 0.35, ac - 1.6 + k * 1.5, ac - 1.45 + k * 1.5);
  for (const dv of [-2.6, 0, 2.6]) pbox(G, 'darkSteel', uf + 0.12, uf + 0.22, cv + dv - 0.08, cv + dv + 0.08, 11.0, ac + Math.sqrt(Math.max(0, (ar - 0.35) ** 2 - dv * dv)));
  // the CMDA panel and the ISO line under the arch (lit at night)
  pbox(G, 'sign', uf + 0.25, uf + 0.55, cv - 2.6, cv + 2.6, 9.25, 10.95);
}

// ------------------------------------------------------------------------------------------------ fingers

function buildFingers(G: Geo, gp: GP, fleet: Fleet, masts: Masts, R: () => number) {
  const { u0, u1, half, plat, under, top, bays, theta } = FING;
  const MIX: [Livery, number][] = [['tnstc', 40], ['tnstcOld', 12], ['setc', 22], ['setcClassic', 8], ['interstate', 12], ['omni', 6]];
  FING.vs.forEach((c, fi) => {
    const g0 = Math.min(gp(u0, c - half), gp(u1, c - half), gp(u0, c + half), gp(u1, c + half));
    const gTop = Math.max(gp(u0, c), gp(u1, c), gp((u0 + u1) / 2, c));
    const pTop = gTop + 0.35;
    // platform: the walkway slab and its saw-tooth kerbs (30 bays a side)
    pbox(G, 'concrete', u0, u1, c - plat, c + plat, g0 - 1.2, pTop);
    // keep-left flow round the loops: buses run north past the west finger's two sides and the middle finger's east
    // side, and south past the middle finger's west side and the east finger (as the noses on the imagery show)
    const westNorth = fi === 0, eastNorth = fi < 2;
    const side = (v: number, north: boolean, out: V2) => (north ? { a: [u0, v] as V2, b: [u1, v] as V2, out } : { a: [u1, v] as V2, b: [u0, v] as V2, out });
    for (const s of [side(c - plat, westNorth, [0, -1]), side(c + plat, eastNorth, [0, 1])]) {
      const { teeth, bays: bb } = sawtooth(s.a, s.b, s.out, bays, theta, 1.5);
      teethGeo(G, 'concrete', teeth, g0 - 1.2, pTop);
      for (const b of bb) {
        if (R() > 0.62) continue;
        const [bu, bv] = b.at;
        fleet.add(pickLivery(R, MIX), bu, gp(bu, bv), bv, b.dir[0], b.dir[1], R() < 0.35);
      }
    }
    // the canopy: a flat roof slab, deep fascia, a raised spine (clerestory) and cross beams
    pbox(G, 'darkConcrete', u0, u1, c - half, c + half, top - 0.25, top);
    for (const s of [-1, 1]) pbox(G, 'offwhite', u0, u1, c + s * half - 0.35, c + s * half + 0.35, under, top + 0.15);
    for (const e of [u0, u1]) pbox(G, 'offwhite', e - 0.35, e + 0.35, c - half, c + half, under, top + 0.15);
    pbox(G, 'concrete', u0 + 0.5, u1 - 0.5, c - half + 0.4, c + half - 0.4, under, top - 0.25);
    pbox(G, 'offwhite', u0, u1, c - 1.4, c + 1.4, top, top + 1.0);
    for (const s of [-1, 1]) G.quad('windowLit', P3(u0 + 1, top + 0.15, c + s * 1.42), P3(u1 - 1, top + 0.15, c + s * 1.42), P3(u1 - 1, top + 0.85, c + s * 1.42), P3(u0 + 1, top + 0.85, c + s * 1.42), [0, 0, s]);
    for (let k = 1; k < 12; k++) { const u = u0 + (k * (u1 - u0)) / 12; pbox(G, 'offwhite', u - 0.3, u + 0.3, c - half, c + half, top, top + 0.22); }
    // columns on the platform, two rows
    for (let k = 0; k <= 20; k++) {
      const u = u0 + 3 + (k * (u1 - u0 - 6)) / 20;
      if (u > FHALL.u0 - 1 && u < FHALL.u1 + 1) continue;
      for (const s of [-1, 1]) G.post('concrete', u, c + s * 6.6, pTop, under, 0.42, 0.42, 6);
    }
    // soffit lights, three rows
    for (const s of [-1, 0, 1]) pbox(G, 'lamp', u0 + 2, u1 - 2, c + s * 5.5 - 0.15, c + s * 5.5 + 0.15, under - 0.08, under);
    // kiosks and stair heads down the middle of the platform (the squares on the case-study plan of a finger), and
    // the platform boards hung at the north end of each side (lit at night)
    for (const u of [45, 25, 5, -65, -85, -105, -125]) {
      pbox(G, 'cream', u - 1.8, u + 1.8, c - 1.5, c + 1.5, pTop, pTop + 2.8);
      pbox(G, 'roofBlue', u - 2.0, u + 2.0, c - 1.7, c + 1.7, pTop + 2.8, pTop + 3.0);
    }
    for (const s of [-1, 1]) {
      pbox(G, 'sign', 52.0, 52.15, c + s * 6.6 - 2.2, c + s * 6.6 + 2.2, 4.3, 5.1);
      for (const k of [-1, 1]) G.post('darkSteel', 52.07, c + s * 6.6 + k * 1.8, 5.1, under, 0.04, 0.04, 4);
    }
    // the raised hall at the middle of the finger: two storeys, a band of windows above the canopy, a hipped
    // terracotta roof (a pyramid skylight on the middle finger)
    const hu0 = FHALL.u0, hu1 = FHALL.u1, hh = FHALL.half;
    G.walls('offwhite', rect(hu0, hu1, c - hh, c + hh), pTop, FHALL.eave);
    for (const [uf, dir] of [[hu1, 1], [hu0, -1]] as [number, number][]) {
      G.quad('windowLit', P3(uf + 0.06 * dir, 7.6, c - hh + 1.5), P3(uf + 0.06 * dir, 7.6, c + hh - 1.5), P3(uf + 0.06 * dir, 9.4, c + hh - 1.5), P3(uf + 0.06 * dir, 9.4, c - hh + 1.5), [dir, 0, 0]);
    }
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        const ua = hu0 + 1.5 + k * ((hu1 - hu0 - 3) / 6) + 0.4, ub = ua + (hu1 - hu0 - 3) / 6 - 0.8;
        G.quad('windowLit', P3(ua, 7.6, c + s * (hh + 0.06)), P3(ub, 7.6, c + s * (hh + 0.06)), P3(ub, 9.4, c + s * (hh + 0.06)), P3(ua, 9.4, c + s * (hh + 0.06)), [0, 0, s]);
      }
    }
    hipRoof(G, 'terracotta', hu0 - 0.6, hu1 + 0.6, c - hh - 0.6, c + hh + 0.6, FHALL.eave, FHALL.ridge, fi === 1 ? 'glass' : null);
    // the low block at the south end of the finger
    pbox(G, 'concrete', u0 - 6.5, u0, c - 12, c + 12, g0 - 1.2, gTop + 4.2);
    pbox(G, 'offwhite', u0 - 6.7, u0 + 0.2, c - 12.2, c + 12.2, gTop + 4.2, gTop + 4.6);
  });

  // the two bus loops: raised medians with a round north end, high masts along them, and the covered crossings at
  // the north end between the fingers
  MEDIANS.forEach((m) => {
    const mu0 = -136, mu1 = 38;
    const g = gp((mu0 + mu1) / 2, m);
    const ring: V2[] = [[mu0, m - 2.5], [mu1, m - 2.5]];
    for (let k = 1; k < 10; k++) { const a = -Math.PI / 2 + (Math.PI * k) / 10; ring.push([mu1 + Math.cos(a) * 2.5, m + Math.sin(a) * 2.5]); }
    ring.push([mu1, m + 2.5], [mu0, m + 2.5]);
    G.prism('concrete', ring, g - 0.8, g + 0.25, 'stone');
    for (const u of [-110, -55, 0]) masts.mast(u, g + 0.25, m, 22);
  });
  const crossings: [number, number][] = [[FING.vs[0] + FING.half, FING.vs[1] - FING.half], [FING.vs[1] + FING.half, FING.vs[2] - FING.half]];
  for (const [va, vb] of crossings) {
    pbox(G, 'roofGreen', 56.8, 61.0, va, vb, 5.5, 5.95);
    pbox(G, 'offwhite', 56.6, 61.2, va, vb, 5.2, 5.5);
    for (const v of [va + 0.8, vb - 0.8]) for (const u of [57.4, 60.4]) G.post('concrete', u, v, gp(u, v) - 0.3, 5.2, 0.25, 0.25, 6);
  }
  // masts on the outer lanes
  for (const u of [-120, -60, 0, 45]) { masts.mast(u, gp(u, -96), -96, 22); masts.mast(u, gp(u, 104), 104, 22); }
}

/** A hipped roof over a plan rectangle from y0 to the ridge; optional glazed pyramid light over the middle. */
function hipRoof(G: Geo, m: MKey, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, sky: MKey | null) {
  const du = u1 - u0, dv = v1 - v0, cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
  const alongU = du >= dv, h = Math.min(du, dv) / 2;
  const r0: V3 = alongU ? [u0 + h, y1, cv] : [cu, y1, v0 + h], r1: V3 = alongU ? [u1 - h, y1, cv] : [cu, y1, v1 - h];
  const A: V3 = [u0, y0, v0], B: V3 = [u1, y0, v0], C: V3 = [u1, y0, v1], D: V3 = [u0, y0, v1];
  const c: V3 = [cu, y0, cv];
  const hint = (pts: V3[]): V3 => { let x = 0, z = 0; for (const p of pts) { x += p[0] / pts.length; z += p[2] / pts.length; } return [x - c[0], 1, z - c[2]]; };
  if (alongU) {
    G.quad(m, A, B, r1, r0, hint([A, B]));
    G.quad(m, C, D, r0, r1, hint([C, D]));
    G.triF(m, B, C, r1, hint([B, C]));
    G.triF(m, D, A, r0, hint([D, A]));
  } else {
    G.quad(m, B, C, r1, r0, hint([B, C]));
    G.quad(m, D, A, r0, r1, hint([D, A]));
    G.triF(m, A, B, r0, hint([A, B]));
    G.triF(m, C, D, r1, hint([C, D]));
  }
  // a soffit under the eaves
  G.quad('offwhite', A, B, C, D, [0, -1, 0]);
  if (sky) {
    const s = h * 0.45, yb = y1 - 0.1, ya = y1 + s * 0.7;
    const q: V3[] = [[cu - s, yb, cv - s], [cu + s, yb, cv - s], [cu + s, yb, cv + s], [cu - s, yb, cv + s]];
    for (let k = 0; k < 4; k++) G.triF(sky, q[k], q[(k + 1) % 4], [cu, ya, cv], [q[k][0] + q[(k + 1) % 4][0] - 2 * cu, 1, q[k][2] + q[(k + 1) % 4][2] - 2 * cv]);
  }
}

// ------------------------------------------------------------------------------------------------ north of the hall

/** shelterRoofs collects the satellite footprints built as MTC shelter roofs, so they are not built again. */
function buildNorth(G: Geo, gp: GP, fleet: Fleet, masts: Masts, R: () => number, kit: Kit, lm: Landmark, T: (p: V2) => V2, site: V2[], shelterRoofs: Set<string>) {
  // the west wing of the block north of the hall (the north and east wings are the footprint oe71b686e), round a
  // courtyard paved in terracotta (its pavilion is the footprint ob483c6e4)
  const b = NBLOCK, base = gp((b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2);
  footprintBox(G, rect(b.u0, b.u1, b.v0, b.v1), base - 1.5, base, base + b.top, { wall: 'offwhite', roof: 'darkConcrete', win: 'windowLit', cap: 'offwhite' });
  pbox(G, 'terracotta', COURT.u0 + 0.5, COURT.u1 - 0.5, COURT.v0 + 0.5, COURT.v1 - 0.5, base - 0.4, base + 0.2);

  // the dark slab of the basement two-wheeler park, with its parapet, vents and ramp, and stair kiosks
  const p = PARK, gk = gp((p.u0 + p.u1) / 2, (p.v0 + p.v1) / 2);
  G.walls('concrete', rect(p.u0, p.u1, p.v0, p.v1), gk - 1.5, gk + p.top + 0.9);
  G.cap('tarmac', rect(p.u0 + 0.3, p.u1 - 0.3, p.v0 + 0.3, p.v1 - 0.3), gk + p.top, 1);
  for (let k = 0; k < 9; k++) {
    const u = p.u0 + 3 + k * ((p.u1 - p.u0 - 6) / 8);
    for (const [v, s] of [[p.v0 - 0.05, -1], [p.v1 + 0.05, 1]] as [number, number][]) G.quad('darkSteel', P3(u - 1.8, gk + 0.2, v), P3(u + 1.8, gk + 0.2, v), P3(u + 1.8, gk + 0.8, v), P3(u - 1.8, gk + 0.8, v), [0, 0, s]);
  }
  G.quad('tarmac', P3(141, gk + 0.05, 66), P3(157, gk + 0.05, 66), P3(157, gk + p.top, 70.8), P3(141, gk + p.top, 70.8), [0, 1, -0.3]);
  for (const [u, v] of [[160, 25], [123, 61]]) {
    pbox(G, 'cream', u - 2, u + 2, v - 2, v + 2, gk + p.top, gk + p.top + 3.0);
    pbox(G, 'roofBlue', u - 2.4, u + 2.4, v - 2.4, v + 2.4, gk + p.top + 3.0, gk + p.top + 3.3);
  }

  // MTC platforms: the narrow outline is the platform. The shelter roof over it is its satellite footprint where
  // there is one (the four diagonal shelters north of the metro), otherwise the wider platform outline.
  const plats = kit.features(lm, 'platform');
  const used = new Set<string>();
  const roofs = kit.features(lm, (x) => x.k === 'footprint' && !!x.r && x.r.length >= 8)
    .map((f) => ({ f, r: f.ring!.map(T) })).filter(({ r }) => { const a = longAxis(r); return a.len > 25 && Math.abs(area2(r)) / a.len < 5; });
  const MIX: [Livery, number][] = [['mtc', 62], ['mtcPink', 24], ['mtcDeluxe', 14]];
  for (const f of plats) {
    if (!f.ring || used.has(f.id)) continue;
    const r = f.ring.map(T);
    const c = centre(r);
    // its partner: the other platform outline whose centre is within 2 m
    const mate = plats.find((g) => g !== f && g.ring && !used.has(g.id) && Math.hypot(...sub(centre(g.ring.map(T)), c)) < 2.5);
    used.add(f.id);
    if (mate) used.add(mate.id);
    const rm = mate?.ring?.map(T);
    const a1 = Math.abs(area2(r)), a2 = rm ? Math.abs(area2(rm)) : 0;
    const outer = !rm || a1 >= a2 ? r : rm, platR = !rm ? shrink(r, 0.6) : a1 >= a2 ? rm : r;
    const pa = longAxis(platR);
    // the satellite footprint of this shelter's roof: a long narrow one parallel to the platform within 8 m of it
    const fp = roofs.find(({ f: g, r: rr }) => !shelterRoofs.has(g.id) && Math.hypot(...sub(centre(rr), c)) < 8
      && Math.abs(longAxis(rr).d[0] * pa.d[0] + longAxis(rr).d[1] * pa.d[1]) > 0.97);
    if (fp) shelterRoofs.add(fp.f.id);
    const roofR = fp ? fp.r : outer;
    const g = gp(c[0], c[1]);
    G.prism('concrete', platR, g - 0.8, g + 0.3, 'stone');
    // the roof at 3.95 m like the shelters without a footprint (the footprints' own heights, 6.8 to 8.0 m, are the
    // building table's estimates, not measurements)
    const gr = gp(...centre(roofR));
    G.prism('steel', roofR, gr + 3.7, gr + 3.95, 'steel', 'darkSteel');
    // posts down the roof's long axis
    const ax = longAxis(roofR);
    const n = Math.max(2, Math.round(ax.len / 7));
    for (let k = 0; k <= n; k++) {
      const t = -0.45 + (0.9 * k) / n;
      const pu = ax.c[0] + ax.d[0] * t * ax.len, pv = ax.c[1] + ax.d[1] * t * ax.len;
      G.post('darkSteel', pu, pv, gp(pu, pv) - 0.3, gr + 3.7, 0.12, 0.12, 5);
    }
    // MTC buses at the platform, parallel, on both sides
    for (const s of [-1, 1]) {
      for (let k = 0; k < Math.floor(pa.len / 14); k++) {
        if (R() > 0.55) continue;
        const t = -0.5 + (k + 0.5) * (14 / pa.len);
        const bu = pa.c[0] + pa.d[0] * t * pa.len - pa.d[1] * s * 3.4, bv = pa.c[1] + pa.d[1] * t * pa.len + pa.d[0] * s * 3.4;
        fleet.add(pickLivery(R, MIX), bu, gp(bu, bv), bv, pa.d[0] * s, pa.d[1] * s, R() < 0.3);
      }
    }
  }
  // MTC buses laid up in the open along the west edge of the city bus station, square to it
  for (let u = 232; u <= 300; u += 3.8) {
    if (R() > 0.6) continue;
    fleet.add(pickLivery(R, MIX), u, gp(u, -104), -104, 0, R() < 0.5 ? 1 : -1, false);
  }
  for (let u = 140; u <= 172; u += 3.8) {
    if (R() > 0.65) continue;
    fleet.add(pickLivery(R, MIX), u, gp(u, -68), -68, 0, 1, false);
  }
  // the surface car park round the basement park's slab and the auto stand on the forecourt (illustrated)
  for (const [u, nose] of [[178.5, 1], [172.6, -1]] as [number, number][]) {
    for (let v = 22; v <= 64; v += 2.7) if (R() < 0.72) fleet.car('car', u, gp(u, v), v, nose, 0, CAR_COLOURS[Math.floor(R() * CAR_COLOURS.length)]);
  }
  for (let u = 122; u <= 164; u += 2.7) if (R() < 0.65) fleet.car('car', u, gp(u, 16.5), 16.5, 0, -1, CAR_COLOURS[Math.floor(R() * CAR_COLOURS.length)]);
  for (let v = 20; v <= 44; v += 3.1) if (R() < 0.85) fleet.car('auto', 113.2, gp(113.2, v), v, 0, -1);
  masts.mast(240, gp(240, -100), -100, 22);
  masts.mast(150, gp(150, -105), -105, 22);
  masts.mast(205, gp(205, 10), 10, 20);

  // every satellite and OSM footprint north of the fingers that the tiles leave to the model
  buildFootprints(G, gp, kit, lm, T, site, (c) => c[0] > -140, shelterRoofs);
}

const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
function area2(r: V2[]) { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
/** Long axis of a roughly rectangular ring: centre, unit direction and length. */
function longAxis(r: V2[]): { c: V2; d: V2; len: number } {
  let best = 0, d: V2 = [1, 0];
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l > best) { best = l; d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }
  }
  return { c: centre(r), d, len: best };
}
function shrink(r: V2[], k: number): V2[] { const c = centre(r); return r.map(([x, z]) => [c[0] + (x - c[0]) * k, c[1] + (z - c[1]) * k] as V2); }

/**
 * Footprints with a known part to play, by the first characters of their ids: the porch at the main entrance (a
 * Microsoft footprint in front of the arch), the courtyard pavilion, and the piece of the west finger's end block
 * that the satellite caught (the end block is built whole with the finger). The Microsoft footprint oaf814714 on the
 * median of the east loop marks nothing the imagery shows (an empty median), so it is left out. The Microsoft
 * footprint oe71b686e joins the block north of the hall to the covered walk that runs north from the porch to the
 * city bus station (a long canopy on columns in the 2005 photograph): built as a block up to u 133 and a canopy beyond.
 */
const ROLE: Record<string, 'porch' | 'pavilion' | 'endblock' | 'none' | 'walkblock'> = { o8a179435: 'porch', ob483c6e4: 'pavilion', o49dbb129: 'endblock', oaf814714: 'none', oe71b686e: 'walkblock' };

/** Footprints (satellite and OSM buildings) the tiles suppress, in the plan frame, filtered by where they are. */
function buildFootprints(G: Geo, gp: GP, kit: Kit, lm: Landmark, T: (p: V2) => V2, site: V2[], where: (c: V2) => boolean, skip: Set<string>) {
  for (const f of kit.features(lm, (x) => x.k === 'footprint' || x.k === 'building')) {
    if (!f.ring || f.ring.length < 3 || !suppressed(site, f.ring)) continue;
    const r = f.ring.map(T);
    const c = centre(r);
    if (!where(c)) continue;
    if (f.id === ID.WORKSHOP || f.id === ID.STORE) continue;
    if (skip.has(f.id)) continue;
    const role = ROLE[f.id.slice(0, 9)];
    if (role === 'endblock' || role === 'none') continue;
    if (role === 'porch') { porch(G, gp, r); continue; }
    if (role === 'walkblock') {
      const blk = clipHalf(r, 0, 133, false), walk = clipHalf(r, 0, 133, true);
      const g0 = gp(c[0], c[1]), h = f.bh ?? 6;
      if (blk.length >= 3) footprintBox(G, blk, g0 - 1.2, g0, g0 + h, { wall: 'offwhite', roof: 'darkConcrete', win: 'windowLit', cap: 'offwhite' });
      if (walk.length >= 3) {
        const wb = bounds(walk), gw = gp((wb.u0 + wb.u1) / 2, (wb.v0 + wb.v1) / 2);
        G.prism('concrete', walk, gw + 4.6, gw + 5.1, 'concrete', 'offwhite');
        for (let u = wb.u0 + 2; u <= wb.u1 - 1; u += 6.5) for (const v of [wb.v0 + 1.0, wb.v1 - 1.0]) G.post('concrete', u, v, gp(u, v) - 0.3, gw + 4.6, 0.3, 0.3, 6);
        pbox(G, 'lamp', wb.u0 + 1, wb.u1 - 1, (wb.v0 + wb.v1) / 2 - 0.15, (wb.v0 + wb.v1) / 2 + 0.15, gw + 4.52, gw + 4.6);
      }
      continue;
    }
    if (role === 'pavilion') {
      const g = gp(c[0], c[1]), h = f.bh ?? 6;
      footprintBox(G, r, g - 1.0, g + 0.2, g + h - 2.0, { wall: 'cream', roof: 'cream', win: 'windowLit' });
      const bb = bounds(r);
      hipRoof(G, 'roofRed', bb.u0 - 0.6, bb.u1 + 0.6, bb.v0 - 0.6, bb.v1 + 0.6, g + h - 2.0, g + h, null);
      continue;
    }
    footprint(G, gp, f, r);
  }
}

function bounds(r: V2[]) {
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const [u, v] of r) { u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  return { u0, u1, v0, v1 };
}

/** The porch at the main entrance: a slab with a rounded front on two round columns, at first-floor level. */
function porch(G: Geo, gp: GP, r: V2[]) {
  const b = bounds(r), g = gp((b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2);
  const cv = (b.v0 + b.v1) / 2, hv = (b.v1 - b.v0) / 2, u0 = Math.min(b.u0, HALL.u1 + 0.4), u1 = b.u1;
  const ring: V2[] = [[u0, cv - hv]];
  for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + (Math.PI * k) / 12; ring.push([u1 - 2.4 + Math.cos(a) * 2.4, cv + Math.sin(a) * hv]); }
  ring.push([u0, cv + hv]);
  G.prism('concrete', ring, g + 5.2, g + 5.85, 'offwhite', 'offwhite');
  G.walls('offwhite', ring, g + 5.85, g + 6.1);
  for (const s of [-1, 1]) G.post('concrete', u1 - 2.0, cv + s * (hv - 1.2), g, g + 5.2, 0.42, 0.42, 10);
  pbox(G, 'lamp', u0 + 1, u1 - 3, cv - hv + 1.5, cv + hv - 1.5, g + 5.12, g + 5.2);
}

function footprint(G: Geo, gp: GP, f: LocalFeature, r: V2[]) {
  const c = centre(r);
  let lo = Infinity;
  for (const [u, v] of r) lo = Math.min(lo, gp(u, v));
  const base = gp(c[0], c[1]);
  const h = f.bh ?? f.h ?? 4;
  const a = Math.abs(area2(r));
  // long low sheds with metal roofs (the kiosk rows east of the hall), the rest flat-roofed shops and offices
  const ax = longAxis(r);
  if (r.length === 4 && a > 25 && ax.len > 9 && h < 7.5 && ax.len / Math.max(1, a / ax.len) > 1.6) {
    shed(G, r, lo - 1.2, base + h - 0.8, 0.9, 'cream', 'sand');
    return;
  }
  footprintBox(G, r, lo - 1.2, base, base + h, { wall: a < 40 ? 'cream' : 'offwhite', roof: a < 40 ? 'roofBlue' : a > 300 ? 'darkConcrete' : 'concrete', win: 'windowLit', cap: 'offwhite' });
}

// ------------------------------------------------------------------------------------------------ south end

function buildSouth(G: Geo, gp: GP, fleet: Fleet, masts: Masts, R: () => number, kit: Kit, lm: Landmark, T: (p: V2) => V2, site: V2[]) {
  // idle-bus rows: two rows nose to nose and a third along the south, buses square to the rows
  const MIX: [Livery, number][] = [['tnstc', 42], ['tnstcOld', 14], ['setc', 22], ['setcClassic', 8], ['interstate', 10], ['omni', 4]];
  const rows: [number, number, number, number][] = [[-184.3, 1, IDLE.v0 + 8, IDLE.v1 - 4], [-197.7, -1, IDLE.v0 + 8, IDLE.v1 - 4], [-219.0, 1, 5, IDLE.v1 - 6]];
  for (const [u, nose, va, vb] of rows) {
    for (let v = va; v <= vb; v += 3.7) {
      if (R() > 0.72) continue;
      fleet.add(pickLivery(R, MIX), u, gp(u, v), v + (R() - 0.5) * 0.4, nose, 0, false);
    }
  }
  // a few buses on the move along the cross lane south of the fingers
  for (const v of [-70, -12, 48, 95]) fleet.add(pickLivery(R, MIX), -160, gp(-160, v), v, 0, v > 0 ? -1 : 1, false);
  for (const u of [-200, -165]) masts.mast(u, gp(u, 0), 0, 22);
  masts.mast(-180, gp(-180, -95), -95, 22);
  masts.mast(-180, gp(-180, 100), 100, 22);

  // the workshop (white roof) and the store (grey roof) at the south end, on their OSM outlines
  for (const [id, roof] of [[ID.WORKSHOP, 'membrane'], [ID.STORE, 'steel']] as [string, MKey][]) {
    const f = kit.feature(lm, id);
    if (!f?.ring) continue;
    const r = f.ring.map(T);
    let lo = Infinity; for (const [u, v] of r) lo = Math.min(lo, gp(u, v));
    const c = centre(r), base = gp(c[0], c[1]), h = f.bh ?? 7;
    if (r.length === 4) shed(G, r, lo - 1.2, base + h - 1.4, 1.4, 'concrete', roof);
    else footprintBox(G, r, lo - 1.2, base, base + h, { wall: 'concrete', roof, cap: 'offwhite' });
  }
  // the blue-roofed shed west of them (traced from the imagery; no footprint in the data)
  const bu0 = -241.4, bu1 = -228.5, bv0 = -94.5, bv1 = -77.6, gb = gp((bu0 + bu1) / 2, (bv0 + bv1) / 2);
  shed(G, rect(bu0, bu1, bv0, bv1), gb - 1.2, gb + 4.6, 0.8, 'concrete', 'roofBlue');

  buildFootprints(G, gp, kit, lm, T, site, (c) => c[0] <= -140, new Set());
}
