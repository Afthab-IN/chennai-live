// Kalaignar Centenary Bus Terminus (KCBT), Kilambakkam, on GST Road beyond Vandalur: the mofussil terminus built by
// the CMDA to take the southbound buses off Koyambedu. Foundation stone 22 February 2019 (Chief Minister Edappadi K.
// Palaniswami), opened 30 December 2023 by Chief Minister M. K. Stalin; 88.52 acres, about Rs 394 crore, 640,000 sq ft
// built up, 215 bus bays (130 for government buses, 85 for omni buses) on 14 platforms in 8 bus fingers, design and
// engineering by C. R. Narayana Rao (Consultants); the NMA cleared it for a height of 34 m (megalithic sites nearby).
//
// The plan is a fan: a D-shaped terminal (its straight side to the drop-off road on the north) with six long fingers
// radiating from its curved side and two short ones along its ends, the buses parked in the wedges between them; the
// MTC city bus stand with its white, teal-striped shelters by GST Road on the west, the arched main gate, and the
// skywalk over GST Road to the new Kilambakkam suburban station (still being built: see SKYWALK_DECK2).
//
// MAPPED (read from the record at build time): the site r17477949; the terminal w1065815351; the six radial fingers
// (w1065815352 to w1065815357) and the two short ones (w1065815374, w1065815375), built as canopies on their outlines
// with the platform and its saw-tooth bays inside; the MTC bus stand's shelters (w1065815360 to w1065815366,
// w1065815370, w1065815372, w1065815373, r17477947) and its covered walkway r17477946; the buildings w1065815358,
// w1065815367, w1065815368, w1065815381 to w1065815383; the main gate w1304001236; the skywalk stair w1549722642;
// the Vinayagar shrine n6778952547; every satellite footprint the tiles leave to the model (centroid within 4 m of
// the site outline). Heights: Google Open Buildings 2.5D (bh) for the buildings and shelters; the fingers share one
// height (10.4 m, the mean of their 2.5D figures), the two short ones their own (5.7 m raised to 6.5 m, and 9.0 m).
// Ground: the record's 20 m terrain grid (kit.groundAt), which falls
// about 7 m from the fan to GST Road.
// The skywalk (read from the record): its line across GST Road w1549722639, the stair into the terminus w1549722642,
// the stair down to the platforms w1549722641, the landing w1549722638, and the station platforms w1549722640 and
// w1549722643 it lands on (built as raised platforms).
// TRACED FROM ESRI WORLD IMAGERY: the half-dome over the central hall (its front 33 m either side of the axis, 39 m
// deep), the arc of barrel skylights on the roof, the funnel-shaped canopy over the main entrance, the north drop-off
// with its covered walkway (between the MTC stand and the terminal), the garden by the west short finger, the median
// trees.
// ILLUSTRATED: the terminal's heights (roof 13 m, the half-dome rising to 21 m, matching its 20.8 m 2.5D figure),
// the V-column colonnades and the deep cream fascias with the Tamil and English names, the maroon roof band, the red
// arch rims, the panel seams, all facade detail; the bay geometry (15 bays a platform at 60 degrees, as the platform
// guides list 13 to 16); every bus (generic fleet liveries, no logos; omni buses on the east fingers; about 55 per cent
// of bays taken); the gate's lettering band and V struts (from photographs); the skywalk's form (a covered steel deck
// on piers with stair and lift towers), heights and pier places (the two GST Road spans of 33 and 43 m are from the
// news); the masts, lamps, palms and trees, the autorickshaws and cars at the drop-off.
// Sources: Wikipedia "Kilambakkam bus terminus" (dates, area, cost, bays, fingers, parking); lancor.in and Bharatpedia
// (C. R. Narayana Rao, the NMA height clearance); tickettogetlost.com platform and bay guide (platforms 1 to 11, 13
// to 16 bays each); DT Next, "Kilambakkam skywalk misses another deadline" (November 2026: 275 m, Rs 79 crore, two
// spans of 33 and 43 m without intermediate supports, deck 1 on temporary supports, deck 2 to go in after Deepavali,
// new deadline Pongal) and Deccan Chronicle (November 2026: not yet complete); Wikimedia Commons photographs by
// Pinakpani ("Kalaignar Centenary Bus Terminus ... 01" to "43": the gate, the V-column fronts, the half-dome and its
// red arches, the MTC shelters); the MTC, TNSTC and SETC Wikipedia articles (fleet liveries).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Geo, type MKey, type V2, type V3, clipBox, clipHalf, lerp, rng } from './_airport';
import { Grove } from './_planting';
import { BUS_L, CAR_COLOURS, Fleet, Masts, type Livery, centre, footprintBox, outN, pickLivery, ringArea, sawtooth, shed, suppressed, teethGeo } from './_busterminus';

/**
 * The skywalk across GST Road: as of November 2026 its second span (deck 2, the 43 m one over the western
 * carriageway) was still to be lifted in and deck 1 stood on temporary supports (DT Next). Set to true once it opens.
 */
const SKYWALK_DECK2 = false;

const ID = {
  TERMINAL: 'w1065815351', GATE: 'w1304001236', WALK: 'r17477946', STAIR: 'w1549722642', SHRINE: 'n6778952547',
  RADIAL: ['w1065815354', 'w1065815357', 'w1065815353', 'w1065815352', 'w1065815355', 'w1065815356'],
  SHORT: ['w1065815375', 'w1065815374'],
  OMNI: ['w1065815356', 'w1065815374'],
};
/** The terminal's axis (x), the half-dome's front (z), half-width, depth and rise; the main roof and parapet. */
const AXIS = 67.0;
const DOME = { x: AXIS, z: -88.0, a: 33.0, b: 39.0, h: 21.0 };
const ROOF = 13.0, PARAPET = 13.8;
/** The forecourt cut out of the terminal's north side in front of the half-dome (x either side of the axis). */
const RECESS = 36.0;
const FINGER_H = 10.4;

/** The skywalk's mapped parts: the bridge line, the stair down into the terminus, the stair down to the platforms,
 * the landing area in the terminus, and the two station platforms it serves. */
const SKY = { LINE: 'w1549722639', STAIR: 'w1549722642', DOWN: 'w1549722641', LANDING: 'w1549722638', PLATFORMS: ['w1549722640', 'w1549722643'] };
/** walking level of the skywalk deck, relative to lm.ground (GST Road is about 5.8 m below the origin) */
const SKY_Y = 1.6;
/** Distance along the bridge line from its terminus end to the GST Road median (x about -384, between the two
 * carriageways), and the two spans either side of it without intermediate supports (DT Next: 33 m and 43 m). */
const S_MEDIAN = 46.8, SPAN_E = 33, SPAN_W = 43;
/** platform top over the rail-side ground (a high-level suburban platform) */
const PLATFORM_H = 0.95;
/** the covered walkway along the north drop-off, from the MTC stand's walkway to the terminal (traced) */
const DROP_WALK: V2[] = [[-188.5, -118.1], [-162.1, -120.3], [-143.2, -117.0], [-120.4, -103.4], [-71.6, -101.4], [-18.6, -102.2]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const g = (x: number, z: number) => kit.groundAt(lm, x, z);
  const G = new Geo(kit);
  const fleet = new Fleet(kit);
  const masts = new Masts(kit);
  const grove = new Grove(kit, lm, 1223);
  const R = rng(20231230);
  const site = kit.ringLocal(lm);
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : undefined; };

  const term = ring(ID.TERMINAL);
  if (term) terminal(G, g, term, grove);
  halfDome(G, g);
  fingers(G, g, kit, lm, fleet, masts, R);
  mtcStand(G, g, kit, lm, fleet, R, site);
  gate(G, g, ring(ID.GATE));
  const onLanding = skywalk(G, g, kit, lm, site);
  forecourt(G, g, grove, masts);
  // autorickshaws queued at the drop-off in front of the wings, and a few cars and taxis (illustrated)
  for (const [x0, x1] of [[-12, 24], [108, 146]]) for (let x = x0; x <= x1; x += 3.0) if (R() < 0.8) fleet.car('auto', x, g(x, -118.5), -118.5, -1, 0);
  for (let x = -140; x <= 150; x += 11) if (R() < 0.35) fleet.car('car', x, g(x, -123.5), -123.5, -1, 0, CAR_COLOURS[Math.floor(R() * CAR_COLOURS.length)]);
  others(G, g, kit, lm, site, onLanding);

  G.build(group);
  fleet.build(group);
  masts.build(group);
  grove.build(group);
  return {
    group,
    notes: 'Terminal, the eight fingers, the MTC shelters and walkway, the gate, the other buildings and the satellite footprints '
      + 'stand on their mapped outlines at their 2.5D heights, on the record\'s terrain grid; the skywalk follows OSM. The '
      + 'half-dome, roof skylights, entrance canopy and drop-off walkway are traced from imagery; the terminal\'s form, '
      + 'facades, bays, buses (fleet liveries, no logos), the skywalk\'s structure and second span (still being built) are illustrated.',
  };
}

type GF = (x: number, z: number) => number;
const P3 = (x: number, y: number, z: number): V3 => [x, y, z];
function lowHigh(g: GF, r: V2[]) { let lo = Infinity, hi = -Infinity; for (const [x, z] of r) { const y = g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); } return { lo, hi }; }
const add = (a: V2, b: V2, k = 1): V2 => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const len = (a: V2) => Math.hypot(a[0], a[1]);
const unit = (a: V2): V2 => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };

// ------------------------------------------------------------------------------------------------ the terminal

function terminal(G: Geo, g: GF, D: V2[], grove: Grove) {
  const { lo } = lowHigh(g, D);
  const floor = g(AXIS, -100) + 0.35;
  const y0 = lo - 1.5;
  // three parts: the curved body behind the half-dome's front, and the two north wings either side of the forecourt
  const body = clipHalf(D, 1, DOME.z, true);
  const west = clipBox(D, -1e9, AXIS - RECESS, -1e9, DOME.z);
  const east = clipBox(D, AXIS + RECESS, 1e9, -1e9, DOME.z);
  // the body's wall along the forecourt is the half-dome's front: leave it out there and close only what the dome's
  // outline leaves open (the corners above its flanks, up to the parapet)
  const inRecess = (a: V2, b: V2) => Math.abs(a[1] - DOME.z) < 0.3 && Math.abs(b[1] - DOME.z) < 0.3 && Math.max(a[0], b[0]) > AXIS - RECESS + 0.5 && Math.min(a[0], b[0]) < AXIS + RECESS - 0.5;
  for (const part of [body, west, east]) {
    if (part.length < 3) continue;
    G.walls((a, b) => (part === body && inRecess(a, b) ? null : 'cladding'), part, y0, PARAPET);
    G.cap('stone', part, ROOF, 1);
    bands(G, part, floor, part === body ? inRecess : undefined);
  }
  const zr = DOME.z - 0.05, xs0 = AXIS - RECESS, xs1 = AXIS + RECESS, NS = 36;
  for (let i = 0; i < NS; i++) {
    const xa = xs0 + ((xs1 - xs0) * i) / NS, xb = xs0 + ((xs1 - xs0) * (i + 1)) / NS;
    const top = (x: number) => { const u = (x - DOME.x) / (DOME.a + 0.3); return Math.abs(u) >= 1 ? y0 : g(DOME.x, DOME.z) + DOME.h * Math.sqrt(1 - u * u); };
    const ya = Math.min(PARAPET, top(xa)), yb = Math.min(PARAPET, top(xb));
    if (ya >= PARAPET - 0.01 && yb >= PARAPET - 0.01) continue;
    G.quad('cladding', P3(xa, ya, zr), P3(xb, yb, zr), P3(xb, PARAPET, zr), P3(xa, PARAPET, zr), [0, 0, -1]);
  }
  // the curved south front: a colonnade of slim columns before the glazing, where the fingers join
  const arc = body.filter(([, z]) => z > -70);
  for (let i = 0; i + 1 < arc.length; i++) {
    const a = arc[i], b = arc[i + 1], L = len(sub(b, a));
    const n = Math.max(1, Math.round(L / 8));
    const s = Math.sign(ringArea(body)) || 1, o = outN(a, b, s);
    for (let k = 0; k <= n; k++) { const p = add(a, sub(b, a), k / n); G.post('white', p[0] + o[0] * 1.2, p[1] + o[1] * 1.2, floor - 0.3, ROOF - 0.4, 0.35, 0.35, 6); }
  }
  // a deep eave band round the top
  for (const part of [body, west, east]) {
    if (part.length < 3) continue;
    const s = Math.sign(ringArea(part)) || 1;
    for (let i = 0; i < part.length; i++) {
      const a = part[i], b = part[(i + 1) % part.length];
      if (len(sub(b, a)) < 1) continue;
      const n = outN(a, b, s), o = 0.12;
      G.quad('offwhite', P3(a[0] + n[0] * o, ROOF - 0.9, a[1] + n[1] * o), P3(b[0] + n[0] * o, ROOF - 0.9, b[1] + n[1] * o),
        P3(b[0] + n[0] * o, PARAPET + 0.1, b[1] + n[1] * o), P3(a[0] + n[0] * o, PARAPET + 0.1, a[1] + n[1] * o), [n[0], 0, n[1]]);
    }
  }

  // the north wings' fronts on the drop-off: V-column colonnades under a deep cream fascia carrying the names, and the
  // maroon roof band behind it
  const zf = Math.min(...D.map(([, z]) => z));
  const wings: [number, number, 'ta' | 'en'][] = [[Math.min(...D.map(([x]) => x)) + 0.5, AXIS - RECESS - 0.5, 'en'], [AXIS + RECESS + 0.5, Math.max(...D.map(([x]) => x)) - 0.5, 'ta']];
  for (const [xa, xb, lang] of wings) {
    const zo = zf - 5.0;                       // the fascia stands 5 m out over the drop-off
    G.box('offwhite', (xa + xb) / 2, (9.2 + ROOF + 0.6) / 2, zo + 3.0, xb - xa, ROOF + 0.6 - 9.2, 6.0);
    // panel joints on the fascia's face
    for (let x = xa + 3; x < xb - 1; x += 3.2) G.box('concrete', x, (9.2 + ROOF + 0.6) / 2, zo - 0.02, 0.1, ROOF + 0.6 - 9.2, 0.06);
    G.quad('offwhite', P3(xa, 9.15, zo), P3(xb, 9.15, zo), P3(xb, 9.15, zf + 1), P3(xa, 9.15, zf + 1), [0, -1, 0]);
    // the name, with the logo square at its start (lit at night)
    const sa = xa + (xb - xa) * 0.12, sb = xb - (xb - xa) * 0.08;
    G.quad('sign', P3(sa + 3, 10.6, zo - 0.08), P3(sb, 10.6, zo - 0.08), P3(sb, 12.1, zo - 0.08), P3(sa + 3, 12.1, zo - 0.08), [0, 0, -1]);
    G.box('roofBlue', sa + 1.0, 11.35, zo - 0.1, 1.6, 1.6, 0.12);
    void lang;
    // V columns: pairs meeting near the ground, tapered white shafts
    for (let x = xa + 4; x <= xb - 3; x += 9.5) {
      const foot: V3 = [x, floor, zo + 1.2];
      for (const s of [-1, 1]) G.beam('white', foot, [x + s * 2.6, 9.2, zo + 1.4], 0.95, 0.95);
      G.post('white', x, zo + 1.2, floor - 0.5, floor + 0.6, 0.8, 0.8, 8);
    }
    // the maroon band on the roof behind the fascia, sloping up to the main roof
    G.quad('brick', P3(xa, ROOF + 0.6, zf + 1.0), P3(xb, ROOF + 0.6, zf + 1.0), P3(xb, ROOF + 2.0, zf + 7.0), P3(xa, ROOF + 2.0, zf + 7.0), [0, 1, -0.6]);
    G.walls('brick', [[xa, zf + 7.0], [xb, zf + 7.0], [xb, zf + 7.6], [xa, zf + 7.6]], ROOF, ROOF + 2.0);
    // palms along the front
    for (let x = xa + 6; x < xb - 3; x += 11) grove.palm(x, zo - 3.0, 7.5, 2.8);
  }
  // rooftop: lift and stair housings, plant rooms, water tanks, solar panels
  const boxes: [number, number, number, number, number][] = [[2, -84, 8, 6, 3.5], [-8, -62, 6, 9, 3.0], [128, -88, 9, 6, 3.5], [138, -60, 6, 8, 3.0],
    [20, -40, 7, 7, 3.2], [114, -40, 7, 7, 3.2], [45, -12, 8, 5, 2.8], [92, -14, 8, 5, 2.8], [0, -100, 5, 4, 2.6], [140, -102, 5, 4, 2.6]];
  for (const [x, z, sx, sz, h] of boxes) { G.box('offwhite', x, ROOF + h / 2, z, sx, h, sz); G.box('concrete', x, ROOF + h + 0.1, z, sx + 0.4, 0.2, sz + 0.4); }
  for (const [x, z] of [[-6, -95], [138, -82]]) G.quad('darkGlass', P3(x - 5, ROOF + 0.5, z - 3), P3(x + 5, ROOF + 0.5, z - 3), P3(x + 5, ROOF + 1.2, z + 3), P3(x - 5, ROOF + 1.2, z + 3), [0, 1, 0.1]);

  // the arc of glazed barrel skylights on the roof south of the half-dome
  const R0 = 57.5, half = 4.6;
  const a0 = (50 * Math.PI) / 180, a1 = (130 * Math.PI) / 180, segs = 18;
  for (let i = 0; i < segs; i++) {
    const ta = a0 + ((a1 - a0) * i) / segs, tb = a0 + ((a1 - a0) * (i + 1)) / segs;
    for (let k = 0; k < 6; k++) {
      const pa = (Math.PI * k) / 6, pb = (Math.PI * (k + 1)) / 6;
      const pt = (t: number, p: number): V3 => {
        const r = R0 + Math.cos(p) * half;
        return [DOME.x + Math.cos(t) * r, ROOF + Math.sin(p) * half * 0.75, DOME.z + Math.sin(t) * r];
      };
      const A = pt(ta, pa), B = pt(tb, pa), C = pt(tb, pb), Dd = pt(ta, pb);
      const m = (pa + pb) / 2, t = (ta + tb) / 2;
      G.quad('glass@0.35', A, B, C, Dd, [Math.cos(t) * Math.cos(m), Math.sin(m), Math.sin(t) * Math.cos(m)]);
    }
    if (i % 3 === 0) {
      const t = ta;
      for (let k = 0; k < 6; k++) {
        const pa = (Math.PI * k) / 6, pb = (Math.PI * (k + 1)) / 6;
        const P = (p: number): V3 => { const r = R0 + Math.cos(p) * (half + 0.15); return [DOME.x + Math.cos(t) * r, ROOF + Math.sin(p) * (half + 0.15) * 0.75 + 0.05, DOME.z + Math.sin(t) * r]; };
        G.beam('offwhite', P(pa), P(pb), 0.3, 0.25);
      }
    }
  }
  // the funnel canopy over the main entrance, from the drop-off to the half-dome's arch: white above, red beneath
  const ST = 8, CR = 5;
  const sec = (s: number, t: number): V3 => {
    const w = lerp(21.5, 5.0, Math.pow(s, 0.75)), x = lerp(AXIS + 3.0, AXIS + 1.0, s), z = lerp(zf - 9.0, DOME.z - 0.6, s);
    return [x + t * w, lerp(13.0, 14.6, s) + 2.0 * t * t, z];
  };
  for (let i = 0; i < ST; i++) {
    for (let k = 0; k < CR; k++) {
      const s0 = i / ST, s1 = (i + 1) / ST, t0 = -1 + (2 * k) / CR, t1 = -1 + (2 * (k + 1)) / CR;
      const A = sec(s0, t0), B = sec(s0, t1), C = sec(s1, t1), Dd = sec(s1, t0);
      G.quad('membrane@0.3', A, B, C, Dd, [0, 1, 0]);
      G.quad('templeRed', [A[0], A[1] - 0.35, A[2]], [B[0], B[1] - 0.35, B[2]], [C[0], C[1] - 0.35, C[2]], [Dd[0], Dd[1] - 0.35, Dd[2]], [0, -1, 0]);
    }
    for (const t of [-1, 1]) {
      const A = sec(i / ST, t), B = sec((i + 1) / ST, t);
      G.quad('membrane', A, B, [B[0], B[1] - 0.35, B[2]], [A[0], A[1] - 0.35, A[2]], [t, 0, 0]);
    }
  }
  for (const t of [-0.72, 0.72]) { const p = sec(0.12, t); G.post('white', p[0], p[2], floor - 0.4, p[1] - 0.2, 0.55, 0.4, 8); }
}

/** Window bands on each floor of a part's walls (ground floor glazing, first floor windows). */
function bands(G: Geo, part: V2[], floor: number, skip?: (a: V2, b: V2) => boolean) {
  const s = Math.sign(ringArea(part)) || 1;
  for (let i = 0; i < part.length; i++) {
    const a = part[i], b = part[(i + 1) % part.length], L = len(sub(b, a));
    if (L < 6 || skip?.(a, b)) continue;
    const n = outN(a, b, s), o = 0.07;
    const p = add(a, sub(b, a), 1.2 / L), q = add(a, sub(b, a), 1 - 1.2 / L);
    for (const [ya, yb] of [[floor + 0.4, floor + 4.6], [floor + 6.2, floor + 8.6], [floor + 10.0, floor + 11.4]]) {
      G.quad('windowLit', P3(p[0] + n[0] * o, ya, p[1] + n[1] * o), P3(q[0] + n[0] * o, ya, q[1] + n[1] * o), P3(q[0] + n[0] * o, yb, q[1] + n[1] * o), P3(p[0] + n[0] * o, yb, p[1] + n[1] * o), [n[0], 0, n[1]]);
    }
  }
}

// ------------------------------------------------------------------------------------------------ the half-dome

function halfDome(G: Geo, g: GF) {
  const { x: cx, z: cz, a, b, h } = DOME;
  const y0 = g(cx, cz) - 1.0;
  const NA = 22, NE = 9;
  const P = (phi: number, th: number): V3 => [cx + a * Math.cos(th) * Math.cos(phi), y0 + 1.0 + h * Math.sin(th), cz + b * Math.cos(th) * Math.sin(phi)];
  // the shell: white panels, glowing softly at night
  for (let i = 0; i < NA; i++) {
    for (let j = 0; j < NE; j++) {
      const p0 = (Math.PI * i) / NA, p1 = (Math.PI * (i + 1)) / NA, t0 = ((Math.PI / 2) * j) / NE, t1 = ((Math.PI / 2) * (j + 1)) / NE;
      const pm = (p0 + p1) / 2, tm = (t0 + t1) / 2;
      const hint: V3 = [Math.cos(tm) * Math.cos(pm) / a, Math.sin(tm) / h, Math.cos(tm) * Math.sin(pm) / b];
      G.quad('membrane@0.28', P(p0, t0), P(p1, t0), P(p1, t1), P(p0, t1), hint);
    }
  }
  // panel seams running back from the front, as the imagery shows them
  for (let k = 1; k < 12; k++) {
    const s = -1 + (2 * k) / 12;
    const pts: V3[] = [];
    const zmax = Math.sqrt(Math.max(0, 1 - s * s));
    for (let j = 0; j <= 10; j++) {
      const w = (zmax * j) / 10;
      const yy = Math.sqrt(Math.max(0, 1 - s * s - w * w));
      pts.push([cx + a * s, y0 + 1.0 + h * yy + 0.12, cz + b * w]);
    }
    for (let j = 0; j + 1 < pts.length; j++) G.beam('cladding', pts[j], pts[j + 1], 0.32, 0.12);
  }
  // the red rim along the open front, and the panelled infill set back in it with the entrance arch (red rim too)
  const rim = (sx: number, sy: number, dz: number, w: number, d: number, m: MKey) => {
    for (let k = 0; k < 20; k++) {
      const t0 = (Math.PI * k) / 20, t1 = (Math.PI * (k + 1)) / 20;
      const o0: V2 = [Math.cos(t0), Math.sin(t0)], o1: V2 = [Math.cos(t1), Math.sin(t1)];
      const A: V3 = [cx + sx * o0[0], y0 + 1 + sy * o0[1], cz + dz], B: V3 = [cx + sx * o1[0], y0 + 1 + sy * o1[1], cz + dz];
      const Ai: V3 = [cx + (sx - w) * o0[0], y0 + 1 + (sy - w) * o0[1], cz + dz], Bi: V3 = [cx + (sx - w) * o1[0], y0 + 1 + (sy - w) * o1[1], cz + dz];
      G.quad(m, A, B, Bi, Ai, [0, 0, -1]);
      G.quad(m, A, B, [B[0], B[1], B[2] + d], [A[0], A[1], A[2] + d], [o0[0] + o1[0], o0[1] + o1[1], 0]);
      G.quad(m, Ai, Bi, [Bi[0], Bi[1], Bi[2] + d], [Ai[0], Ai[1], Ai[2] + d], [-(o0[0] + o1[0]), -(o0[1] + o1[1]), 0]);
    }
  };
  rim(a + 0.3, h + 0.3, -1.0, 1.8, 2.2, 'templeRed');
  const ia = 23.0, ih = 14.5, dz = 0.0;
  // infill between the outer rim and the entrance arch
  for (let k = 0; k < 20; k++) {
    const t0 = (Math.PI * k) / 20, t1 = (Math.PI * (k + 1)) / 20;
    const O0: V3 = [cx + (a - 1.5) * Math.cos(t0), y0 + 1 + (h - 1.5) * Math.sin(t0), cz + dz], O1: V3 = [cx + (a - 1.5) * Math.cos(t1), y0 + 1 + (h - 1.5) * Math.sin(t1), cz + dz];
    const I0: V3 = [cx + ia * Math.cos(t0), y0 + 1 + ih * Math.sin(t0), cz + dz], I1: V3 = [cx + ia * Math.cos(t1), y0 + 1 + ih * Math.sin(t1), cz + dz];
    G.quad('membrane@0.28', O0, O1, I1, I0, [0, 0, -1]);
  }
  rim(ia + 1.2, ih + 1.2, dz - 0.5, 1.2, 1.4, 'templeRed');
  // the arch's soffit, back to the glazed front of the hall
  for (let k = 0; k < 20; k++) {
    const t0 = (Math.PI * k) / 20, t1 = (Math.PI * (k + 1)) / 20;
    const A: V3 = [cx + ia * Math.cos(t0), y0 + 1 + ih * Math.sin(t0), cz + dz], B: V3 = [cx + ia * Math.cos(t1), y0 + 1 + ih * Math.sin(t1), cz + dz];
    G.quad('offwhite', A, B, [B[0], B[1], B[2] + 6], [A[0], A[1], A[2] + 6], [-(Math.cos(t0) + Math.cos(t1)), -(Math.sin(t0) + Math.sin(t1)), 0]);
  }
  // the hall behind the entrance arch: columns and the lit glazing at the back
  for (let k = 0; k < 20; k++) {
    const t0 = (Math.PI * k) / 20, t1 = (Math.PI * (k + 1)) / 20;
    G.triF('windowLit', [cx, y0 + 1, cz + dz + 6], [cx + ia * Math.cos(t0), y0 + 1 + ih * Math.sin(t0), cz + dz + 6], [cx + ia * Math.cos(t1), y0 + 1 + ih * Math.sin(t1), cz + dz + 6], [0, 0, -1]);
  }
  for (const dx of [-15, -7.5, 0, 7.5, 15]) G.post('white', cx + dx, cz + dz + 3.5, y0, y0 + 1 + ih * Math.sqrt(Math.max(0, 1 - (dx / ia) ** 2)) - 0.8, 0.5, 0.5, 8);
  // a skylight strip over the crown, just behind the front
  const sk: V3[] = [];
  for (const [s, w] of [[-0.45, 0.02], [0.36, 0.02], [0.36, 0.14], [-0.45, 0.14]]) sk.push([cx + a * s, y0 + 1 + h * Math.sqrt(Math.max(0, 1 - s * s - w * w)) + 0.2, cz + b * w]);
  G.quad('glass@0.4', sk[0], sk[1], sk[2], sk[3], [0, 1, 0]);
}

// ------------------------------------------------------------------------------------------------ fingers

interface FingerFrame { root: V2; d: V2; n: V2; len: number; hw: number }

/** The wide main part of a finger outline: its two longest edges are the long sides; d points away from the terminal. */
function fingerFrame(r: V2[], hub: V2): FingerFrame | null {
  const edges = r.map((p, i) => ({ a: p, b: r[(i + 1) % r.length], l: len(sub(r[(i + 1) % r.length], p)) })).sort((p, q) => q.l - p.l);
  if (edges.length < 4) return null;
  const e1 = edges[0];
  const e2 = edges.slice(1).find((e) => Math.abs((e.b[0] - e.a[0]) * (e1.b[0] - e1.a[0]) + (e.b[1] - e.a[1]) * (e1.b[1] - e1.a[1])) / (e.l * e1.l) > 0.95);
  if (!e2) return null;
  let d = unit(sub(e1.b, e1.a));
  const pts = [e1.a, e1.b, e2.a, e2.b];
  const mid: V2 = [(pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4, (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4];
  if ((mid[0] - hub[0]) * d[0] + (mid[1] - hub[1]) * d[1] < 0) d = [-d[0], -d[1]];
  const n: V2 = [-d[1], d[0]];
  let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
  for (const p of pts) {
    const v = sub(p, mid), s = v[0] * d[0] + v[1] * d[1], t = v[0] * n[0] + v[1] * n[1];
    s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t);
  }
  const c = add(mid, n, (t0 + t1) / 2);
  return { root: add(c, d, s0), d, n, len: s1 - s0, hw: (t1 - t0) / 2 };
}

function fingers(G: Geo, g: GF, kit: Kit, lm: Landmark, fleet: Fleet, masts: Masts, R: () => number) {
  const hub: V2 = [AXIS, -77.6];
  const GOV: [Livery, number][] = [['tnstc', 44], ['tnstcOld', 12], ['setc', 24], ['setcClassic', 8], ['interstate', 12]];
  const OMNI: [Livery, number][] = [['omni', 50], ['omniBlue', 35], ['setc', 15]];
  const theta = (60 * Math.PI) / 180;
  for (const id of [...ID.RADIAL, ...ID.SHORT]) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 4) continue;
    const short = ID.SHORT.includes(id);
    const fr = fingerFrame(f.ring, short ? [AXIS, -73] : hub);
    if (!fr) continue;
    const H = short ? Math.min(11, Math.max(6.5, f.bh ?? 8)) : FINGER_H;
    // the roof follows the ground along the finger
    const at = (s: number, t: number): V2 => add(add(fr.root, fr.d, s), fr.n, t);
    const gRoot = g(...at(0, 0)), gTip = g(...at(fr.len, 0));
    const roofY = (p: V2) => { const s = (p[0] - fr.root[0]) * fr.d[0] + (p[1] - fr.root[1]) * fr.d[1]; return lerp(gRoot, gTip, Math.min(1, Math.max(0, s / fr.len))) + H; };
    const { lo } = lowHigh(g, f.ring);
    // canopy slab on the whole outline (neck included), a fascia, and a raised clerestory spine on the wide part
    G.walls('cladding', f.ring, (p) => roofY(p) - 1.0, (p) => roofY(p));
    G.cap('concrete', f.ring, (p) => roofY(p), 1);
    G.cap('offwhite', f.ring, (p) => roofY(p) - 1.0, -1);
    const sp = [at(0, -1.6), at(fr.len, -1.6), at(fr.len, 1.6), at(0, 1.6)];
    G.walls('windowLit', sp, (p) => roofY(p), (p) => roofY(p) + 1.0);
    G.cap('cladding', sp, (p) => roofY(p) + 1.0, 1);
    // columns in two rows down the wide part, and along the neck
    const nCol = Math.max(2, Math.round(fr.len / 9));
    for (let k = 0; k <= nCol; k++) {
      const s = 2 + ((fr.len - 4) * k) / nCol;
      for (const t of [-(fr.hw - 3.4), fr.hw - 3.4]) { const p = at(s, t); G.post('offwhite', p[0], p[1], g(...p) - 0.3, roofY(p) - 1.0, 0.38, 0.38, 6); }
    }
    // soffit lights
    for (const t of [-(fr.hw - 3.4), 0, fr.hw - 3.4]) {
      const A = at(1, t), B = at(fr.len - 1, t);
      G.beam('lamp', [A[0], roofY(A) - 1.06, A[1]], [B[0], roofY(B) - 1.06, B[1]], 0.3, 0.08);
    }
    // the platform with its saw-tooth bays: both sides of a radial finger, the south side of a short one
    const plat = 5.6;
    const pr: V2[] = [at(0.5, -plat), at(fr.len - 0.5, -plat), at(fr.len - 0.5, plat), at(0.5, plat)];
    const pTop = (p: V2) => g(p[0], p[1]) + 0.38;
    G.walls('concrete', pr, lo - 1.0, pTop);
    G.cap('stone', pr, pTop, 1);
    const sides: { a: V2; b: V2; out: V2 }[] = [];
    // buses pull in driving out along the finger (illustrated)
    const south = (fr.n[1] > 0 ? 1 : -1);
    if (!short || south > 0) sides.push({ a: at(0.5, plat), b: at(fr.len - 0.5, plat), out: fr.n });
    if (!short || south < 0) sides.push({ a: at(fr.len - 0.5, -plat), b: at(0.5, -plat), out: [-fr.n[0], -fr.n[1]] });
    const mix = ID.OMNI.includes(id) ? OMNI : GOV;
    for (const s of sides) {
      const n = Math.max(6, Math.round(fr.len / 6.3));
      const { teeth, bays } = sawtooth(s.a, s.b, s.out, n, theta, 1.2);
      teethGeo(G, 'stone', teeth, lo - 1.0, pTop);
      for (const b of bays) {
        if (R() > 0.56) continue;
        fleet.add(pickLivery(R, mix), b.at[0], g(...b.at), b.at[1], b.dir[0], b.dir[1], R() < 0.35);
      }
    }
    // a high mast off the tip of each radial finger
    if (!short) { const m = at(fr.len + 16, 0); masts.mast(m[0], g(...m), m[1], 24); }
  }
  void BUS_L;
}

// ------------------------------------------------------------------------------------------------ the MTC bus stand

function mtcStand(G: Geo, g: GF, kit: Kit, lm: Landmark, fleet: Fleet, R: () => number, site: V2[]) {
  const MIX: [Livery, number][] = [['mtc', 60], ['mtcPink', 26], ['mtcDeluxe', 14]];
  for (const f of kit.features(lm, (x) => x.k === 'building' && (x.t?.amenity === 'shelter'))) {
    if (!f.ring || f.id === ID.TERMINAL || f.id === ID.WALK) continue;
    if (ID.RADIAL.includes(f.id) || ID.SHORT.includes(f.id)) continue;
    if (!suppressed(site, f.ring)) continue;
    shelter(G, g, f, f.ring, f.ring.length === 4);
    // MTC buses along the four-cornered shelters, parallel, on both sides
    if (f.ring.length === 4) {
      const ax = axis(f.ring);
      for (const s of [-1, 1]) {
        for (let k = 0; k < Math.floor(ax.len / 13.5); k++) {
          if (R() > 0.6) continue;
          const t = -ax.len / 2 + 6.75 + k * 13.5;
          const p = add(add(ax.c, ax.d, t), [-ax.d[1], ax.d[0]], s * (ax.w / 2 + 2.2));
          fleet.add(pickLivery(R, MIX), p[0], g(...p), p[1], ax.d[0] * s, ax.d[1] * s, R() < 0.3);
        }
      }
    }
  }
  // the covered walkway from the MTC stand round to the mofussil side
  const w = kit.feature(lm, ID.WALK);
  if (w?.ring) shelter(G, g, w, w.ring, false);
}

/** Long axis of a four-cornered ring: centre, direction, length and width. */
function axis(r: V2[]): { c: V2; d: V2; len: number; w: number } {
  const l01 = len(sub(r[1], r[0])), l12 = len(sub(r[2], r[1]));
  const d = l01 >= l12 ? unit(sub(r[1], r[0])) : unit(sub(r[2], r[1]));
  return { c: centre(r), d, len: Math.max(l01, l12), w: Math.min(l01, l12) };
}

/** A bus shelter: a white roof (a shallow barrel on a four-cornered plan) with teal joints, on steel posts. */
function shelter(G: Geo, g: GF, f: LocalFeature, r: V2[], barrel: boolean) {
  const c = centre(r), base = g(...c), H = Math.max(4.2, f.bh ?? 5);
  if (barrel) {
    const ax = axis(r), n: V2 = [-ax.d[1], ax.d[0]], CS = 6;
    const P = (s: number, k: number): V3 => {
      const t = -ax.w / 2 + (ax.w * k) / CS, rise = 0.9 * (1 - (2 * k / CS - 1) ** 2);
      const p = add(add(ax.c, ax.d, s), n, t);
      return [p[0], base + H + rise, p[1]];
    };
    const s0 = -ax.len / 2, s1 = ax.len / 2;
    for (let k = 0; k < CS; k++) {
      G.quad('membrane@0.25', P(s0, k), P(s1, k), P(s1, k + 1), P(s0, k + 1), [0, 1, 0], true);
    }
    // teal joints every 6 m and black and white bands at the ends
    for (let s = s0 + 6; s < s1 - 1; s += 6) for (let k = 0; k < CS; k++) {
      const A = P(s - 0.35, k), B = P(s + 0.35, k), C = P(s + 0.35, k + 1), D = P(s - 0.35, k + 1);
      G.quad('paintCyan', [A[0], A[1] + 0.03, A[2]], [B[0], B[1] + 0.03, B[2]], [C[0], C[1] + 0.03, C[2]], [D[0], D[1] + 0.03, D[2]], [0, 1, 0]);
    }
    for (const s of [s0, s1]) for (let k = 0; k < CS; k++) {
      const A = P(s, k), B = P(s, k + 1);
      G.quad(k % 2 ? 'black' : 'white', A, B, [B[0], B[1] - 0.45, B[2]], [A[0], A[1] - 0.45, A[2]], [ax.d[0] * Math.sign(s), 0, ax.d[1] * Math.sign(s)], true);
    }
    for (let s = s0 + 2; s <= s1 - 2 + 0.01; s += Math.max(5, (ax.len - 4) / Math.max(1, Math.round((ax.len - 4) / 7)))) {
      const p = add(ax.c, ax.d, s);
      G.post('darkSteel', p[0], p[1], g(...p) - 0.3, base + H, 0.14, 0.14, 6);
    }
    G.walls('concrete', [add(add(ax.c, ax.d, s0), n, -1.2), add(add(ax.c, ax.d, s1), n, -1.2), add(add(ax.c, ax.d, s1), n, 1.2), add(add(ax.c, ax.d, s0), n, 1.2)], base - 0.8, base + 0.3);
    return;
  }
  // curved shelters and the walkway: a flat white roof on posts at every other corner
  G.walls('membrane', r, base + H - 0.4, base + H);
  G.cap('membrane@0.25', r, base + H, 1);
  G.cap('offwhite', r, base + H - 0.4, -1);
  const cc = centre(r);
  for (let i = 0; i < r.length; i += 2) {
    const p = r[i], q: V2 = [p[0] + (cc[0] - p[0]) * 0.08, p[1] + (cc[1] - p[1]) * 0.08];
    const qq = add(q, unit(sub(cc, q)), 1.2);
    G.post('darkSteel', qq[0], qq[1], g(...qq) - 0.3, base + H - 0.4, 0.15, 0.15, 6);
  }
}

// ------------------------------------------------------------------------------------------------ the main gate

function gate(G: Geo, g: GF, r?: V2[]) {
  if (!r) return;
  // the arch stands across the entry road on the long axis of its mapped outline
  const ax = axis4(r);
  const base = g(...ax.c);
  const half = ax.len / 2 - 0.6, rise = 10.9, depth = Math.min(3.4, ax.w * 0.6), tube = 1.7;
  const n: V2 = [-ax.d[1], ax.d[0]];
  const A = (t: number, r0 = 0): V3 => {
    const x = Math.cos(t) * (half - r0), y = Math.sin(t) * (rise - r0);
    const p = add(ax.c, ax.d, x);
    return [p[0], base + y, p[1]];
  };
  const SEG = 18;
  for (let i = 0; i < SEG; i++) {
    const t0 = (Math.PI * i) / SEG, t1 = (Math.PI * (i + 1)) / SEG;
    for (const [m, ri, ro, dn] of [['steel@0.3', 0, 0, 1], ['steel@0.3', tube, tube, -1]] as [MKey, number, number, number][]) {
      const P0 = A(t0, ri), P1 = A(t1, ro);
      const off = (P: V3, s: number): V3 => [P[0] + n[0] * s * depth / 2, P[1], P[2] + n[1] * s * depth / 2];
      G.quad(m, off(P0, -1), off(P1, -1), off(P1, 1), off(P0, 1), [Math.cos((t0 + t1) / 2) * dn * ax.d[0], Math.sin((t0 + t1) / 2) * dn, Math.cos((t0 + t1) / 2) * dn * ax.d[1]]);
    }
    for (const s of [-1, 1]) {
      const o = (P: V3): V3 => [P[0] + n[0] * s * depth / 2, P[1], P[2] + n[1] * s * depth / 2];
      G.quad('steel@0.3', o(A(t0)), o(A(t1)), o(A(t1, tube)), o(A(t0, tube)), [n[0] * s, 0, n[1] * s]);
    }
  }
  // the name in lit gold letters standing on the crown of the arch, read from both sides
  for (let i = 2; i < SEG - 2; i++) {
    const t0 = (Math.PI * i) / SEG, t1 = (Math.PI * (i + 1)) / SEG;
    for (const sd of [-1, 1]) {
      const up = (t: number, k: number): V3 => { const P = A(t, -k); return [P[0] + n[0] * sd * 0.25, P[1], P[2] + n[1] * sd * 0.25]; };
      G.quad('gold@0.9', up(t0, 0.15), up(t1, 0.15), up(t1, 1.5), up(t0, 1.5), [n[0] * sd, 0, n[1] * sd]);
    }
  }
  // the two inclined struts from the middle up to the arch, the booth, the black bases
  const foot = add(ax.c, n, 0);
  for (const s of [-1, 1]) {
    const top = A(Math.PI / 2 - s * 0.62, tube * 0.5);
    G.beam('steel@0.3', [foot[0] + ax.d[0] * s * 1.2, base + 3.0, foot[1] + ax.d[1] * s * 1.2], top, 1.15, 1.15);
  }
  G.box('cream', foot[0], base + 1.5, foot[1], 2.8, 3.0, 2.8, Math.atan2(-ax.d[1], ax.d[0]));
  G.box('roofBlue', foot[0], base + 3.15, foot[1], 3.4, 0.3, 3.4, Math.atan2(-ax.d[1], ax.d[0]));
  for (const s of [-1, 1]) {
    const p = add(ax.c, ax.d, s * (half - tube / 2));
    G.box('black', p[0], base + 0.6, p[1], tube + 1.0, 2.2, depth + 1.0, Math.atan2(-ax.d[1], ax.d[0]));
  }
}

/** Long axis of a mapped outline (any corner count): centre, direction of the longest edge, length and width across it. */
function axis4(r: V2[]): { c: V2; d: V2; len: number; w: number } {
  let best = 0, d: V2 = [1, 0];
  for (let i = 0; i < r.length; i++) { const l = len(sub(r[(i + 1) % r.length], r[i])); if (l > best) { best = l; d = unit(sub(r[(i + 1) % r.length], r[i])); } }
  const c = centre(r), n: V2 = [-d[1], d[0]];
  let s0 = Infinity, s1 = -Infinity, t0 = Infinity, t1 = -Infinity;
  for (const p of r) { const v = sub(p, c); const s = v[0] * d[0] + v[1] * d[1], t = v[0] * n[0] + v[1] * n[1]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
  return { c: add(add(c, d, (s0 + s1) / 2), n, (t0 + t1) / 2), d, len: s1 - s0, w: t1 - t0 };
}

// ------------------------------------------------------------------------------------------------ the skywalk

/** Builds the skywalk; returns the satellite footprints it takes over (the covered landing at the terminus end). */
function skywalk(G: Geo, g: GF, kit: Kit, lm: Landmark, site: V2[]): Set<string> {
  const taken = new Set<string>();
  const lineF = kit.feature(lm, SKY.LINE)?.line;
  if (!lineF || lineF.length < 2) return taken;
  const Y = SKY_Y, W = 5.0, DEEP = 1.6, ROOFH = 3.3;
  const stair = kit.feature(lm, SKY.STAIR)?.line, down = kit.feature(lm, SKY.DOWN)?.line;
  const landing = kit.feature(lm, SKY.LANDING)?.ring;
  const plats = SKY.PLATFORMS.map((id) => kit.feature(lm, id)?.ring).filter((r): r is V2[] => !!r && r.length >= 3);
  // run the line from its terminus end: the end nearer the terminus stair (or the model origin)
  const ref: V2 = stair ? stair[0] : [0, 0];
  const line = len(sub(lineF[0], ref)) <= len(sub(lineF[lineF.length - 1], ref)) ? lineF : [...lineF].reverse();
  const segs: { a: V2; b: V2; s0: number; s1: number }[] = [];
  let acc = 0;
  for (let i = 0; i + 1 < line.length; i++) { const L = len(sub(line[i + 1], line[i])); if (L < 1e-3) continue; segs.push({ a: line[i], b: line[i + 1], s0: acc, s1: acc + L }); acc += L; }
  if (!segs.length) return taken;
  const at = (s: number): V2 => { for (const q of segs) if (s <= q.s1 + 1e-6) return add(q.a, sub(q.b, q.a), Math.max(0, s - q.s0) / (q.s1 - q.s0)); return line[line.length - 1]; };
  const onPlatform = (p: V2) => plats.some((r) => insidePoly(p, r));
  // the GST Road crossing: deck 1 from the terminus-side pier to the median, deck 2 on to the far side
  const sE = S_MEDIAN - SPAN_E, sW = S_MEDIAN + SPAN_W;
  const missing = (s: number) => !SKYWALK_DECK2 && s > S_MEDIAN && s < sW;
  const step = 4.0;
  for (let s = 0; s < acc - 0.01; s += step) {
    const s1 = Math.min(acc, s + step);
    if (missing((s + s1) / 2)) continue;
    const p = at(s), q = at(s1), d = unit(sub(q, p)), n: V2 = [-d[1], d[0]];
    const c = (pp: V2, t: number, y: number): V3 => [pp[0] + n[0] * t, y, pp[1] + n[1] * t];
    // deck girder and walking surface
    G.quad('steel', c(p, -W / 2, Y - DEEP), c(q, -W / 2, Y - DEEP), c(q, W / 2, Y - DEEP), c(p, W / 2, Y - DEEP), [0, -1, 0]);
    for (const t of [-1, 1]) G.quad('steel', c(p, t * W / 2, Y - DEEP), c(q, t * W / 2, Y - DEEP), c(q, t * W / 2, Y + 0.2), c(p, t * W / 2, Y + 0.2), [n[0] * t, 0, n[1] * t]);
    G.quad('concrete', c(p, -W / 2, Y + 0.2), c(q, -W / 2, Y + 0.2), c(q, W / 2, Y + 0.2), c(p, W / 2, Y + 0.2), [0, 1, 0]);
    // glazed sides on white posts, and a curved roof
    for (const t of [-1, 1]) G.quad('glass', c(p, t * (W / 2 - 0.1), Y + 1.1), c(q, t * (W / 2 - 0.1), Y + 1.1), c(q, t * (W / 2 - 0.1), Y + ROOFH - 0.2), c(p, t * (W / 2 - 0.1), Y + ROOFH - 0.2), [n[0] * t, 0, n[1] * t]);
    for (const t of [-1, 1]) G.box('offwhite', p[0] + n[0] * t * (W / 2 - 0.1), Y + ROOFH / 2, p[1] + n[1] * t * (W / 2 - 0.1), 0.2, ROOFH, 0.2);
    const RS = 4;
    for (let k = 0; k < RS; k++) {
      const t0 = -1 + (2 * k) / RS, t1 = -1 + (2 * (k + 1)) / RS;
      const y0 = Y + ROOFH + 0.7 * (1 - t0 * t0), y1 = Y + ROOFH + 0.7 * (1 - t1 * t1);
      G.quad('steel', c(p, t0 * (W / 2 + 0.3), y0), c(q, t0 * (W / 2 + 0.3), y0), c(q, t1 * (W / 2 + 0.3), y1), c(p, t1 * (W / 2 + 0.3), y1), [0, 1, 0]);
    }
    G.beam('lamp', [p[0], Y + ROOFH - 0.15, p[1]], [q[0], Y + ROOFH - 0.15, q[1]], 0.25, 0.08);
  }
  // piers: either end of the GST Road spans and the median between them (none within the spans), then about every
  // 24 m on to the station
  const piers = [sE, S_MEDIAN, sW];
  for (let s = sW + 23; s < acc - 5; s += 24) piers.push(s);
  for (const s of piers) {
    if (s <= 0 || s >= acc) continue;
    const p = at(s), q = at(Math.min(acc, s + 1));
    G.post('concrete', p[0], p[1], g(...p) - 1.0, Y - DEEP, 0.75, 0.75, 8);
    G.box('concrete', p[0], Y - DEEP - 0.4, p[1], 2.2, 0.8, W + 0.6, Math.atan2(-(q[1] - p[1]), q[0] - p[0]) + Math.PI / 2);
  }
  // deck 1 still on its temporary supports, on its bus terminus side (DT Next), short of the eastern carriageway
  if (!SKYWALK_DECK2) {
    for (const s of [sE + 6, sE + 13]) {
      const p = at(s), y0 = g(...p);
      for (const t of [-1.6, 1.6]) for (const u of [-1.6, 1.6]) G.post('paintYellow', p[0] + t, p[1] + u, y0 - 0.3, Y - DEEP, 0.12, 0.12, 4);
      for (let k = 1; k < 4; k++) G.box('paintYellow', p[0], y0 + ((Y - DEEP - y0) * k) / 4, p[1], 3.4, 0.15, 3.4);
    }
  }
  const steps = 14;
  /** A straight stair flight from top (deck level) down to foot at footY, 3.2 m wide, with handrails. */
  const flight = (top: V2, foot: V2, footY: number, risers: boolean) => {
    const sd = unit(sub(foot, top)), sn: V2 = [-sd[1], sd[0]], L = len(sub(foot, top));
    for (let k = 0; k < steps; k++) {
      const p = add(top, sd, (L * k) / steps), q = add(top, sd, (L * (k + 1)) / steps);
      const y = lerp(Y + 0.2, footY + 0.2, (k + 1) / steps);
      const c = (pp: V2, t: number, yy: number): V3 => [pp[0] + sn[0] * t, yy, pp[1] + sn[1] * t];
      G.quad('concrete', c(p, -1.6, y), c(q, -1.6, y), c(q, 1.6, y), c(p, 1.6, y), [0, 1, 0]);
      if (risers) G.quad('concrete', c(p, -1.6, y), c(p, 1.6, y), c(p, 1.6, y + (Y - footY) / steps), c(p, -1.6, y + (Y - footY) / steps), [-sd[0], 0, -sd[1]]);
    }
    for (const t of [-1.7, 1.7]) { const A = add(top, sn, t), B = add(foot, sn, t); G.beam('offwhite', [A[0], Y + 1.1, A[1]], [B[0], footY + 1.1, B[1]], 0.12, 0.12); }
    return { sd, sn };
  };
  // the terminus end: the landing paved on its mapped outline, the stair (its top the end nearer the deck) and the
  // glazed lift shaft beside the stair head
  if (landing) {
    const lo = Math.min(...landing.map((p) => g(...p)));
    G.walls('concrete', landing, lo - 0.8, (p) => g(...p) + 0.2);
    G.cap('stone', landing, (p) => g(...p) + 0.2, 1);
  }
  if (stair && stair.length >= 2) {
    const e0 = stair[0], e1 = stair[stair.length - 1];
    const [top, foot] = len(sub(e0, line[0])) <= len(sub(e1, line[0])) ? [e0, e1] : [e1, e0];
    const gf = g(...foot) + (landing ? 0.2 : 0);
    const { sd, sn } = flight(top, foot, gf, true);
    const lift = add(add(top, sd, 3), sn, 4.5), gl = g(...lift);
    G.box('glass@0.35', lift[0], (gl + Y + ROOFH) / 2, lift[1], 3.2, Y + ROOFH - gl, 3.2);
    G.box('steel', lift[0], Y + ROOFH + 0.3, lift[1], 3.8, 0.6, 3.8);
    G.box('steel', top[0], (g(...top) - 1 + Y - DEEP) / 2, top[1], 2.0, Y - DEEP - g(...top) + 1, 2.0);
    // the Google footprints strung along the stair (5 to 6 m in the 2.5D data) are the covered landing at its foot:
    // a roof on posts over the landing and the lower flight, open at the sides
    const L = len(sub(foot, top));
    const fps = kit.features(lm, (f) => f.k === 'footprint' && !!f.r && f.r.length >= 6)
      .filter((f) => f.ring && suppressed(site, f.ring) && ((landing && insidePoly(centre(f.ring), landing)) || distSeg(centre(f.ring), top, foot) < 6));
    if (fps.length) {
      let sMax = 0, wMax = 3.5, hSum = 0;
      for (const f of fps) {
        taken.add(f.id);
        hSum += f.bh ?? 5.5;
        for (const p of f.ring!) {
          const v = sub(p, foot);
          sMax = Math.max(sMax, v[0] * sd[0] + v[1] * sd[1]);
          wMax = Math.max(wMax, Math.abs(v[0] * sn[0] + v[1] * sn[1]));
        }
      }
      const top2 = gf + hSum / fps.length;
      // reach back up the flight as far as there is headroom under the roof
      const back = Math.max(0, Math.min(L, ((top2 - 2.4 - gf - 0.2) / Math.max(0.1, Y - gf)) * L));
      const a0 = add(foot, sd, -back), a1 = add(foot, sd, sMax);
      const R4: V2[] = [add(a0, sn, -wMax), add(a1, sn, -wMax), add(a1, sn, wMax), add(a0, sn, wMax)];
      G.prism('membrane@0.25', R4, top2 - 0.35, top2, 'membrane@0.25', 'offwhite');
      const nP = Math.max(2, Math.round((back + sMax) / 6));
      for (let k = 0; k <= nP; k++) {
        const c = add(a0, sd, ((back + sMax) * k) / nP);
        for (const t of [-wMax + 0.4, wMax - 0.4]) { const q = add(c, sn, t); G.post('darkSteel', q[0], q[1], g(...q) - 0.3, top2 - 0.35, 0.14, 0.14, 6); }
      }
    }
  }
  // the station end: the stair down to the platform it lands on (its top the end nearer the deck) and a lift
  if (down && down.length >= 2) {
    const e0 = down[0], e1 = down[down.length - 1];
    const dist = (p: V2) => Math.min(...segs.map((q) => distSeg(p, q.a, q.b)));
    const [top, foot] = dist(e0) <= dist(e1) ? [e0, e1] : [e1, e0];
    const footY = g(...foot) + (onPlatform(foot) ? PLATFORM_H : 0);
    const { sd, sn } = flight(top, foot, footY, false);
    const lift2 = add(add(top, sd, 4), sn, -4.5), gl = g(...lift2) + (onPlatform(lift2) ? PLATFORM_H : 0);
    G.box('glass@0.35', lift2[0], (gl + Y + ROOFH) / 2, lift2[1], 3.2, Y + ROOFH - gl, 3.2);
    G.box('steel', lift2[0], Y + ROOFH + 0.3, lift2[1], 3.8, 0.6, 3.8);
  }
  // the two platforms of the new Kilambakkam station, raised over the rail-side ground
  for (const r of plats) {
    const lo = Math.min(...r.map((p) => g(...p)));
    G.walls('concrete', r, lo - 0.8, (p) => g(...p) + PLATFORM_H);
    G.cap('stone', r, (p) => g(...p) + PLATFORM_H, 1);
  }
  return taken;
}

/** Is p inside the ring (even-odd)? */
function insidePoly(p: V2, r: V2[]): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, zi] = r[i], [xj, zj] = r[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
/** Distance from p to the segment a-b. */
function distSeg(p: V2, a: V2, b: V2): number {
  const d = sub(b, a), l2 = d[0] * d[0] + d[1] * d[1] || 1;
  const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l2));
  return len(sub(p, add(a, d, t)));
}

// ------------------------------------------------------------------------------------------------ forecourt

function forecourt(G: Geo, g: GF, grove: Grove, masts: Masts) {
  // the covered walkway along the north drop-off from the MTC walkway to the terminal's west wing
  const W = 7.0, H = 5.4;
  for (let i = 0; i + 1 < DROP_WALK.length; i++) {
    const a = DROP_WALK[i], b = DROP_WALK[i + 1], d = unit(sub(b, a)), n: V2 = [-d[1], d[0]], L = len(sub(b, a));
    const ya = g(...a) + H, yb = g(...b) + H;
    const c = (p: V2, t: number, y: number): V3 => [p[0] + n[0] * t, y, p[1] + n[1] * t];
    G.quad('membrane@0.25', c(a, -W / 2, ya + 0.3), c(b, -W / 2, yb + 0.3), c(b, W / 2, yb + 0.3), c(a, W / 2, ya + 0.3), [0, 1, 0]);
    G.quad('offwhite', c(a, -W / 2, ya), c(b, -W / 2, yb), c(b, W / 2, yb), c(a, W / 2, ya), [0, -1, 0]);
    for (const t of [-1, 1]) G.quad('cladding', c(a, t * W / 2, ya), c(b, t * W / 2, yb), c(b, t * W / 2, yb + 0.3), c(a, t * W / 2, ya + 0.3), [n[0] * t, 0, n[1] * t]);
    const k = Math.max(1, Math.round(L / 7));
    for (let j = 0; j <= k; j++) {
      const p = add(a, d, (L * j) / k);
      for (const t of [-1, 1]) { const q = add(p, n, t * (W / 2 - 0.4)); G.post('darkSteel', q[0], q[1], g(...q) - 0.3, lerp(ya, yb, j / k), 0.13, 0.13, 6); }
      if (j < k) { const q0 = add(p, d, 0.2), q1 = add(p, d, 1.0); G.quad('paintCyan', c(q0, -W / 2, lerp(ya, yb, j / k) + 0.33), c(q1, -W / 2, lerp(ya, yb, (j + 0.1) / k) + 0.33), c(q1, W / 2, lerp(ya, yb, (j + 0.1) / k) + 0.33), c(q0, W / 2, lerp(ya, yb, j / k) + 0.33), [0, 1, 0]); }
    }
  }
  // the garden between the walkway and the west short finger, a raised lawn with a hedge round it
  const garden: V2[] = [[-116, -96.5], [-38, -95.5], [-37, -82.5], [-116, -83.5]];
  const gg = g(-77, -89);
  G.walls('green', garden, gg - 0.8, gg + 0.45);
  G.cap('grass', garden, gg + 0.45, 1);
  for (let x = -110; x < -40; x += 9) grove.tree(x, -89 + (x % 2 ? 1.5 : -1.5), 3.2);
  // the forecourt in front of the half-dome: hedges either side of the walk to the entrance arch, palms
  const fz0 = -106.5, fz1 = DOME.z - 2.0;
  for (const s of [-1, 1]) {
    const x0 = AXIS + s * 9, x1 = AXIS + s * (RECESS - 2);
    const r: V2[] = [[Math.min(x0, x1), fz0 + 2], [Math.max(x0, x1), fz0 + 2], [Math.max(x0, x1), fz1], [Math.min(x0, x1), fz1]];
    const yy = g(AXIS + s * 20, -97);
    G.walls('green', r, yy - 0.8, yy + 0.7);
    G.cap('grass', r, yy + 0.7, 1);
    // a clipped hedge round the bed
    G.walls('green', r.map(([x, z]) => [x, z] as V2), yy + 0.7, yy + 1.2);
    for (let k = 0; k < 4; k++) grove.palm(AXIS + s * (12 + k * 6.5), fz0 + 0.5, 8.5, 3.0);
  }
  // the drop-off median trees and the kerb lamps
  for (let x = -150; x <= 150; x += 13) grove.tree(x, -128 + Math.sin(x) * 0.6, 3.4);
  for (let x = -140; x <= 150; x += 26) masts.pole(x, g(x, -119), -119, Math.PI / 2, 9);
  for (let x = -133; x <= 150; x += 26) masts.pole(x, g(x, -137), -137, -Math.PI / 2, 9);
}

// ------------------------------------------------------------------------------------------------ other buildings

function others(G: Geo, g: GF, kit: Kit, lm: Landmark, site: V2[], taken: Set<string>) {
  const skip = new Set([ID.TERMINAL, ID.GATE, ID.WALK, ...ID.RADIAL, ...ID.SHORT, ...taken]);
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (!f.ring || f.ring.length < 3 || skip.has(f.id)) continue;
    if (f.t?.amenity === 'shelter') continue; // the MTC shelters, built in mtcStand
    // the Google footprint at the drop-off end of the funnel canopy (13 m) is the canopy itself
    if (f.id.startsWith('odf64da60')) continue;
    if (!suppressed(site, f.ring)) continue;
    const { lo } = lowHigh(g, f.ring);
    const c = centre(f.ring), base = g(...c), h = f.bh ?? 5;
    const a = Math.abs(ringArea(f.ring));
    if (f.ring.length === 4 && a > 300 && h < 11) { shed(G, f.ring, lo - 1.2, base + h - 1.2, 1.2, 'cladding', 'membrane'); continue; }
    footprintBox(G, f.ring, lo - 1.2, base, base + h, { wall: a < 40 ? 'cream' : 'cladding', roof: a < 40 ? 'roofBlue' : 'concrete', win: 'windowLit', cap: 'offwhite' });
  }
  // the Vinayagar shrine at the east edge: a small white shrine with a stepped tower
  const sh = kit.feature(lm, ID.SHRINE);
  if (sh?.pt) {
    const [x, z] = sh.pt, y = g(x, z);
    G.box('lime', x, y + 1.0, z, 2.6, 2.4, 2.6);
    G.box('paintYellow', x, y + 2.5, z, 2.2, 0.6, 2.2);
    G.box('lime', x, y + 3.1, z, 1.5, 0.6, 1.5);
    G.post('gold', x, z, y + 3.4, y + 4.1, 0.25, 0.05, 6);
    G.box('templeRed', x, y + 0.9, z - 1.31, 1.0, 1.6, 0.05);
  }
}
