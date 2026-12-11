// Chennai International Airport (MAA), Meenambakkam and Tirusulam: the passenger terminals along GST Road with their
// departures deck, the multi-level car parks and the airport metro station in front, the control tower, the cargo
// terminal, the jet bridges, parked aircraft, the runway bridge over the Adyar, and the airfield lights.
//
// What stands here, from the photographs, renders and the satellite view (the terminal row runs at bearing 069,
// parallel to runway 07/25; the model works in a "terminal frame" u along the row, v towards the landside):
//  - TERMINAL 2, the New Integrated Terminal Building (phase 1 inaugurated by the Prime Minister on 8 April 2023,
//    international flights moved in from July 2023; built where the old Terminal 2 stood): three long vaults with pointed crests, the curves said to come from the
//    pleats of the Bharatanatyam costume, and a long canopy sweeping down over the departures deck to an upturned lip;
//    silver standing-seam roof with rows of round skylight cowls, champagne-gold soffits, glazed gable ends with
//    white mullions, dark blue glass walls, glass boarding cores (multiple apron ramp system stands) on the airside,
//    white palm-tree columns under the canopy and bright yellow V columns under the deck. A lower two-vault link
//    joins it to Terminal 1.
//  - TERMINALS 1 and 4 (both opened 2013: T1 domestic, T4 built as the international terminal and domestic since
//    November 2023): a long glass boarding pier with V struts and a curved grey roof, and a taller check-in hall whose roof
//    rises towards the kerb and arches along its length, with transverse skylight strips; each keeps a garden court
//    between pier and hall (the 'two sustainable gardens with wing-like roofs' of the 2013 terminals) under glass.
//    The 1985 Kamaraj domestic and 1989 Anna international buildings are gone (old T2 and T3).
//  - TERMINAL 3 site, phase 2 of the integrated terminal on the site of the old international terminal (demolished
//    from late 2023): under construction (about 50 per cent in August 2026, completion now set for April 2027): the
//    concrete frame, the first vault arches with cladding on the part next to T2, tower cranes and blue hoarding.
//  - The departures deck (layer 2) along all four terminals with its ramps, the white diagrid tube skywalks to the
//    Aerohub car parks, the tensile tents and the square umbrella canopy of the forecourt, the Airport Flyover on
//    GST Road, the Aerohub East and West car parks (seven levels, shops and a cinema), the NLC India Airport metro
//    station (terminus of the Blue Line: a telescoping silver tube on white ribs over a louvred concourse), the
//    red and white chequered control tower with its flared cab, and the blue-roofed cargo terminal.
//  - The runway bridge over the Adyar (2011): a concrete platform 200 m across the river and 462 m along it on 477
//    pillars, carrying runway 12/30 with its displaced threshold, taxiway N and the runway strip.
//
// MAPPED (OSM, read from the record at build time): terminals w158081445 (T1), w1061239870 and w1552376838 (T2),
// w158081441 (T4); the T3 construction area w1552376765; the departures deck w1061239866 with the skywalk area
// w1061239869; the Airport Flyover w1552376771; Aerohub West w1061239865 and East w1061239868 (7 levels); the metro
// station w1307643884; the canopies w1552376774, w496845716, w496845683; the tower w31616564; the cargo terminal
// w217834273; the bridge deck outline w535357231 (an apron with man_made=bridge) and the runway's bridge part
// w1064827589; the 18 jet bridges (aeroway=jet_bridge lines, each built on its line, rotunda at the building end);
// the 104 gates and bays (aircraft are parked at some of them; T1's 101A to 107B boarding gates are skipped); the
// aprons (at remote bays the nose is on the mapped point and faces the nearest apron edge, as the satellite view shows
// on aprons A and II; blue edge lights round their outlines); the runways 07/25 and 12/30 (their ends told apart by
// the compass, lights on the mapped centre lines); the 4 windsocks. Heights: Google Open Buildings 2.5D (bh) for the
// car parks, metro station, canopies and cargo terminal, OSM levels for the car parks. Ground: the record's terrain
// grid (kit.groundAt), the same terrain the tiles draw.
// ILLUSTRATED: the roof forms, profiles and heights of the terminals (T2 crests about 28 to 29 m over the apron,
// matching its 27.5 m Google 2.5D figure), the vault and skylight layout measured off Esri World Imagery, all
// facade detail, the deck height (7.6 m over the apron) and piers, the flyover profile and piers, the tower's
// proportions (from a 2024 photograph, scaled to the 55.6 m AMSL top in the AAI aerodrome data), the construction
// state of T3, the skywalk tubes, the apron floodlight masts, and every aircraft and vehicle: generic liveries (white
// with a coloured tail, no logos) at the real sizes of the A320neo, A321neo, Boeing 777-300ER and ATR 72-600, and
// stand occupancy chosen at random. On the Adyar bridge: taxiway N 200 m off the runway centre line (measured from
// OSM way w535357162, which the record does not carry), the painted markings and the yellow closed-area crosses
// (from the satellite view), the piers (the first three from each river face on the real 20 m by 10 m grid), and the
// deck level, which is the ground where the runway leaves it (the city's terrain puts the river at runway level
// here, so the deck stands 0.6 m over the water and the piers stay under it). Lights, in ICAO colours: white edge
// lights every 60 m (red before runway 12's displaced threshold), green threshold bars (wing bars at the displaced
// one), red end bars, PAPI (two red, two white), white approach bars every 30 m where they fall inside the fence
// (flush ones over the displaced length) and blue edge lights round the aprons and along taxiway N on the bridge, in
// place of the taxiway lights (the record carries no taxiway lines). Their heads are drawn about three times their
// real size, as the city's street lamps are, so they read as points at night.
// Not modelled: the 1,730 kg Nachiarkoil lamp Wikipedia places outside the new terminal (no position or size found),
// and the metro viaduct (it comes with the city).
// Sources: Wikipedia "Chennai International Airport"; airport-technology.com (New Integrated Terminal Building T2:
// 136,295 m2, Bharatanatyam roof, kolam ceilings, champagne columns, MARS bridges, L&T and AECOM); PIB and PMO
// releases of 8 April 2023; The South First (palm-tree columns, Dravidian entrances); DT Next (24 November 2025:
// old T3 demolished, eight aerobridges in phase 2) and Swarajya (April 2023: old international terminal T3 to go);
// psuconnect.in (25 September 2026: new Terminal 3, 86,135 m2, nearing completion), The Hindu via
// verified.realestate (August to October 2026: 50 per cent, deadline moved to April 2027); AAI's Chennai airport
// page (runway 07/25 3,658 x 45 m, the ATC tower top 55.6 m AMSL, stands 26 to 34 with aerobridges); SkyVector
// VOMM (runway thresholds, runway 12 displaced 2,559 ft); TrafficInfraTech, "Runway Bridge on river Adyar at Chennai"
// (200 m across the river and 462 m along it, 477 pillars on a 20 m by 10 m grid, 2,440 precast girders 1 m deep and
// 19.1 m long, a few metres above the 2005 flood level, designed by L&T Ramboll, built by CCCL); Esri World Imagery
// (the deck's markings and crosses); Wikimedia Commons photographs ("Chennai International Airport - 01.jpg" tower,
// "- 02.jpg" and "- 10.jpg", "Chennai airport front view.jpeg", "stormy day of October 2025", the Airside
// panorama of August 2022, the metro station); news photographs (Hindustan Times and Zee News, April 2023; The
// Hindu, December 2022); Airbus, Boeing and ATR published dimensions.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  Geo, Ground, Inst, type MKey, type PlaneKind, type PlaneUnit, type V2, type V3, area, bbox, centroid, clamp, clipBox,
  clipHalf, drape, fromFrame, gridAngle, hash01, inside, lerp, outward, plane, profileAt, ringDist, rng, segDist,
  toFrame, triangulate, vaultProfile, vehicle, yawOf,
} from './_airport';

const ID = {
  T1: 'w158081445', T2: 'w1061239870', T2B: 'w1552376838', T4: 'w158081441', T3: 'w1552376765',
  DECK: 'w1061239866', SKYWALK_E: 'w1061239869', FLYOVER: 'w1552376771',
  AERO_W: 'w1061239865', AERO_E: 'w1061239868', METRO: 'w1307643884',
  CANOPY_T1: 'w1552376774', TENTS_T4: 'w496845716', TENTS_T2: 'w496845683',
  TOWER: 'w31616564', TOWER_PT: 'n9106079759', CARGO: 'w217834273',
};
/** Departures deck top over the apron, girder depth. */
const DECK_H = 7.6, DECK_T = 1.8;

/** Everything a part builder needs. */
interface Ctx {
  lm: Landmark; kit: Kit; ground: Ground; group: THREE.Group;
  /** model-frame geometry and instances */
  G: Geo; I: Inst;
  /** terminal-frame geometry and instances (a group turned by -th) */
  GT: Geo; IT: Inst;
  th: number;
  /** model (x, z) to the terminal frame (u, v) and back */
  T: (p: V2) => V2; M: (p: V2) => V2;
  /** ground height (relative to lm.ground) at a terminal-frame point */
  gT: (u: number, v: number) => number;
  /** apron datum along the terminal row */
  apron: (u: number) => number;
  deck?: DeckInfo;
  rings: Record<string, V2[]>;
}

interface DeckInfo {
  air: (u: number) => number; land: (u: number) => number; top: (u: number) => number; u0: number; u1: number;
  /** the skywalk legs of the deck area: base on the strip and far end, terminal frame */
  walks: [V2, V2][];
  /** deck height at a terminal-frame point (ramps included) */
  H: (u: number, v: number) => number;
}

const ringOf = (f?: LocalFeature) => (f?.ring && f.ring.length >= 3 ? f.ring : undefined);

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const ground = new Ground(kit, lm);

  // ------------------------------------------------------------------ the terminal frame
  const t1 = ringOf(kit.feature(lm, ID.T1)), t2 = ringOf(kit.feature(lm, ID.T2)), t4 = ringOf(kit.feature(lm, ID.T4));
  const deckF = ringOf(kit.feature(lm, ID.DECK));
  const termRings = [t1, t2, t4].filter((r): r is V2[] => !!r);
  let th = termRings.length ? gridAngle(termRings) : 0;
  if (t2 && deckF) {
    // turn the frame so +v points from the terminals to the deck (the landside)
    const c2 = centroid(t2), cd = centroid(deckF);
    const vd = -(cd[0] - c2[0]) * Math.sin(th) + (cd[1] - c2[1]) * Math.cos(th);
    if (vd < 0) th += Math.PI;
  }
  const T = (p: V2) => toFrame(p, th), M = (p: V2) => fromFrame(p, th);
  const tg = new THREE.Group();
  tg.name = 'terminal-frame';
  tg.rotation.y = -th;
  group.add(tg);
  const gT = (u: number, v: number) => { const [x, z] = M([u, v]); return ground.at(x, z); };

  const rings: Record<string, V2[]> = {};
  for (const [k, id] of Object.entries(ID)) {
    const r = ringOf(kit.feature(lm, id));
    if (r) rings[k] = r.map(T);
  }
  // apron datum: the ground just off the airside of the terminals, smoothed along the row
  const vAir = rings.T2 ? airLine(rings.T2) : rings.T1 ? airLine(rings.T1) : 0;
  const apronCache = new Map<number, number>();
  const apron = (u: number) => {
    const k = Math.round(u / 20);
    let y = apronCache.get(k);
    if (y === undefined) {
      y = 0;
      for (let i = -2; i <= 2; i++) y += gT(k * 20 + i * 20, vAir - 18) / 5;
      apronCache.set(k, y);
    }
    return y;
  };

  const ctx: Ctx = { lm, kit, ground, group, G: new Geo(kit), I: new Inst(kit), GT: new Geo(kit), IT: new Inst(kit), th, T, M, gT, apron, rings };

  buildDeck(ctx);
  buildT2(ctx);
  buildPierTerminal(ctx, 'T1');
  buildPierTerminal(ctx, 'T4');
  buildT3(ctx);
  buildForecourt(ctx);
  buildFlyover(ctx);
  buildTower(ctx);
  buildCargo(ctx);
  const bridges = buildJetBridges(ctx);
  const parked = buildAircraft(ctx, bridges);
  const rws = runways(ctx);
  const deckAt = buildBridge(ctx, rws);
  buildLights(ctx, parked, rws, deckAt);
  buildWindsocks(ctx);

  ctx.GT.build(tg);
  ctx.IT.build(tg);
  ctx.G.build(group);
  ctx.I.build(group);
  return {
    group,
    notes: 'Terminals, departures deck, car parks, metro station, canopies, tower, cargo terminal, jet bridges, the Adyar runway '
      + 'bridge deck, aprons and runways stand on their OSM outlines and lines at their Google 2.5D or OSM heights where given. '
      + 'Roof forms, the T3 construction state, the skywalks, taxiway N on the bridge, the piers, the lights (ICAO colours, '
      + 'heads drawn larger) and all aircraft and vehicles (generic liveries at real sizes) are illustrated.',
  };
}

// ====================================================================================================== helpers

/** Edges of a ring running along u (within about 3 degrees), longer than min. */
function uEdges(r: V2[], min = 20): { u0: number; u1: number; v: number; len: number }[] {
  const out: { u0: number; u1: number; v: number; len: number }[] = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    const du = b[0] - a[0], dv = b[1] - a[1], len = Math.hypot(du, dv);
    if (len >= min && Math.abs(dv) < 0.06 * Math.abs(du)) out.push({ u0: Math.min(a[0], b[0]), u1: Math.max(a[0], b[0]), v: (a[1] + b[1]) / 2, len });
  }
  return out;
}
/** The airside facade line of a terminal ring: the length-weighted v of its long airside edges. */
function airLine(r: V2[]): number {
  const b = bbox(r);
  const es = uEdges(r, 25).filter((e) => e.v < b.z0 + 30);
  if (!es.length) return b.z0;
  let s = 0, w = 0;
  for (const e of es) { s += e.v * e.len; w += e.len; }
  return s / w;
}
/** A rectangle ring. */
const rect = (u0: number, v0: number, u1: number, v1: number): V2[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

/** Mullions: instanced thin bars standing on a line from a to b every step metres, from y0(p) to y1(p). */
function mullions(I: Inst, key: string, a: V2, b: V2, step: number, y0: (p: V2) => number, y1: (p: V2) => number, out: V2) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.floor(len / step);
  const yaw = Math.atan2(out[0], out[1]); // the unit's +z (its face) turned to the outward normal
  for (let i = 1; i < n; i++) {
    const t = i / n, p: V2 = [lerp(a[0], b[0], t) + out[0] * 0.18, lerp(a[1], b[1], t) + out[1] * 0.18];
    const h0 = y0(p), h1 = y1(p);
    if (h1 - h0 > 0.5) I.at(key, p[0], h0, p[1], yaw, 1, h1 - h0, 1);
  }
}

function unitParts(c: Ctx) {
  // shared unit parts in both frames (registered once per Inst)
  for (const I of [c.I, c.IT]) {
    I.unit('mullion', new THREE.PlaneGeometry(0.3, 1).translate(0, 0.5, 0), 'cladding', false);
    I.unit('pole', new THREE.BoxGeometry(0.24, 1, 0.24).translate(0, 0.5, 0), 'steel', false);
    I.unit('lampHead', new THREE.BoxGeometry(1.1, 0.35, 0.5), 'lamp', false);
    I.unit('pierT', pierGeo(), 'concrete');
    I.unit('column', new THREE.BoxGeometry(1.1, 1, 1.1).translate(0, 0.5, 0), 'concrete');
  }
}
/** A T pier: column (1.6 m square) and a hammerhead 12 m wide, scaled in y so the head top reaches y = 1. */
function pierGeo(): THREE.BufferGeometry {
  const col = new THREE.BoxGeometry(1.6, 0.86, 1.6).translate(0, 0.43, 0).toNonIndexed();
  const head = new THREE.BoxGeometry(1.8, 0.14, 12).translate(0, 0.93, 0).toNonIndexed();
  const g = mergeTwo(col, head);
  col.dispose(); head.dispose();
  return g;
}
function mergeTwo(a: THREE.BufferGeometry, b: THREE.BufferGeometry): THREE.BufferGeometry {
  const pa = a.getAttribute('position').array as Float32Array, pb = b.getAttribute('position').array as Float32Array;
  const p = new Float32Array(pa.length + pb.length);
  p.set(pa, 0); p.set(pb, pa.length);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.computeVertexNormals();
  return g;
}

// ====================================================================================================== deck

/**
 * The departures deck (w1061239866): a 16 m road on piers along the four terminals, with ramps down to the forecourt at
 * both ends and in the middle (the legs of the mapped area that reach out landside). The narrow diagonal leg is the
 * skywalk to Aerohub West and becomes a tube (see the forecourt).
 */
function buildDeck(c: Ctx) {
  unitParts(c);
  const r = c.rings.DECK;
  if (!r) return;
  const { GT, IT, gT, apron } = c;
  // the main strip: the longest edge is its airside side; the landside side is the fit of the other long u edges
  let best = 0, ai = 0;
  for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > best) { best = l; ai = i; } }
  const A0 = r[ai], A1 = r[(ai + 1) % r.length];
  const slopeA = (A1[1] - A0[1]) / (A1[0] - A0[0] || 1);
  const air = (u: number) => A0[1] + (u - A0[0]) * slopeA;
  const land0 = uEdges(r, 20).filter((e) => e.v > air((e.u0 + e.u1) / 2) + 6 && e.v < air((e.u0 + e.u1) / 2) + 30);
  let sw = 0, su = 0, sv = 0, suu = 0, suv = 0;
  for (const e of land0) for (const u of [e.u0, e.u1]) { sw += e.len; su += u * e.len; sv += e.v * e.len; suu += u * u * e.len; suv += u * e.v * e.len; }
  const slopeL = sw ? (suv * sw - su * sv) / (suu * sw - su * su || 1) : slopeA;
  const interL = sw ? (sv - slopeL * su) / sw : air(0) + 16;
  const land = (u: number) => interL + slopeL * u;
  const u0 = Math.min(A0[0], A1[0]), u1 = Math.max(A0[0], A1[0]);
  const top = (u: number) => apron(clamp(u, u0, u1)) + DECK_H;

  // the legs: runs of ring vertices well landside of the strip
  const d = r.map(([u, v]) => v - land(u));
  interface Leg { idx: number[]; u0: number; u1: number; dmax: number; width: number; ramp: boolean; uBase: number; gEnd: number; a: V2; b: V2 }
  const legs: Leg[] = [];
  let start = d.findIndex((x) => x <= 3);
  if (start < 0) start = 0;
  let cur: number[] = [];
  for (let k = 1; k <= r.length; k++) {
    const i = (start + k) % r.length;
    if (d[i] > 3) cur.push(i);
    else if (cur.length) { legs.push(mkLeg(cur)); cur = []; }
  }
  if (cur.length) legs.push(mkLeg(cur));
  function mkLeg(idx: number[]): Leg {
    // the run plus the two strip-edge vertices at its base
    const n = r.length, ext = [(idx[0] - 1 + n) % n, ...idx, (idx[idx.length - 1] + 1) % n];
    const us = ext.map((i) => r[i][0]);
    const lu0 = Math.min(...us), lu1 = Math.max(...us), dmax = Math.max(...idx.map((i) => d[i]));
    // width from scan lines across the leg
    let ws = 0, wn = 0;
    for (let s = 0.3; s < 0.95; s += 0.15) {
      const vv = land((lu0 + lu1) / 2) + dmax * s;
      const xs: number[] = [];
      for (let i = 0; i < r.length; i++) {
        const p = r[i], q = r[(i + 1) % r.length];
        if ((p[1] > vv) !== (q[1] > vv)) { const x = p[0] + ((vv - p[1]) / (q[1] - p[1])) * (q[0] - p[0]); if (x > lu0 - 8 && x < lu1 + 8) xs.push(x); }
      }
      if (xs.length >= 2) { ws += Math.max(...xs) - Math.min(...xs); wn++; }
    }
    const width = wn ? ws / wn : lu1 - lu0;
    const far = idx.reduce((m, i) => (d[i] > d[m] ? i : m), idx[0]);
    const uBase = clamp(r[far][0], u0, u1);
    // the centre line from scan lines near the base and near the far end: a slanting leg is a skywalk, not a ramp
    const mid = (s: number): V2 => {
      const vv = land((lu0 + lu1) / 2) + dmax * s;
      const xs = crossings(r, 1, vv).filter((x) => x > lu0 - 8 && x < lu1 + 8);
      return [xs.length >= 2 ? (Math.min(...xs) + Math.max(...xs)) / 2 : (lu0 + lu1) / 2, vv];
    };
    const a = mid(0.15), b = mid(0.92);
    const slant = Math.abs(b[0] - a[0]) / Math.max(1, b[1] - a[1]);
    return { idx, u0: lu0, u1: lu1, dmax, width, ramp: slant < 0.15 && width > 5, uBase, gEnd: gT(r[far][0], r[far][1]), a, b };
  }
  const legAt = (u: number, v: number) => legs.find((L) => u >= L.u0 - 7 && u <= L.u1 + 7 && v - land(u) <= L.dmax + 3 && v - land(u) > 2);
  const H = (u: number, v: number) => {
    const dd = v - land(u);
    if (dd <= 3) return top(u);
    const L = legAt(u, v);
    if (!L) return top(u);
    const t0 = top(L.uBase);
    if (!L.ramp) return t0;
    return t0 + (L.gEnd + 0.35 - t0) * clamp((dd - 3) / (L.dmax - 3));
  };
  const walks: [V2, V2][] = legs.filter((L) => !L.ramp).map((L) => {
    const t = (land(L.a[0]) + 0.5 - L.a[1]) / ((L.b[1] - L.a[1]) || 1);
    return [[lerp(L.a[0], L.b[0], t), land(L.a[0]) + 0.5], [L.b[0], L.b[1] + L.dmax * 0.06]] as [V2, V2];
  });
  c.deck = { air, land, top, u0, u1, H, walks };
  const inWalk = (p: V2) => legs.some((L) => !L.ramp && p[1] - land(p[0]) > 2.5 && p[0] > L.u0 - 3 && p[0] < L.u1 + 3);

  // deck slab: top, underside and fascia; red fascia and yellow V columns in front of T2
  const t2 = c.rings.T2 ? bbox(c.rings.T2) : null;
  const atT2 = (u: number) => !!t2 && u > t2.x0 - 2 && u < t2.x1 - 30;
  for (const [p, q, s] of triangulate(r)) {
    if (inWalk([(p[0] + q[0] + s[0]) / 3, (p[1] + q[1] + s[1]) / 3])) continue;
    const P: V3 = [p[0], H(p[0], p[1]), p[1]], Q: V3 = [q[0], H(q[0], q[1]), q[1]], S: V3 = [s[0], H(s[0], s[1]), s[1]];
    GT.triF('asphalt', P, Q, S, [0, 1, 0]);
    GT.triF('darkConcrete', [P[0], P[1] - DECK_T, P[2]], [Q[0], Q[1] - DECK_T, Q[2]], [S[0], S[1] - DECK_T, S[2]], [0, -1, 0]);
  }
  GT.walls((a, bb) => (inWalk(a) && inWalk(bb) ? null : atT2((a[0] + bb[0]) / 2) && Math.abs(a[1] - land(a[0])) < 4 ? 'red' : 'concrete'), r,
    (p) => H(p[0], p[1]) - DECK_T, (p) => H(p[0], p[1]) + 0.05, 12);
  // parapets (not on the kerb side), the kerb walk and lane lines
  for (let i = 0; i < r.length; i++) {
    if (i === ai) continue;
    const a = r[i], q = r[(i + 1) % r.length];
    if (inWalk(a) && inWalk(q)) continue;
    const len = Math.hypot(q[0] - a[0], q[1] - a[1]);
    const n = Math.max(1, Math.ceil(len / 20));
    for (let k = 0; k < n; k++) {
      const pa: V2 = [lerp(a[0], q[0], k / n), lerp(a[1], q[1], k / n)], pb: V2 = [lerp(a[0], q[0], (k + 1) / n), lerp(a[1], q[1], (k + 1) / n)];
      const ha = H(pa[0], pa[1]), hb = H(pb[0], pb[1]);
      GT.quad('offwhite', [pa[0], ha, pa[1]], [pb[0], hb, pb[1]], [pb[0], hb + 1.1, pb[1]], [pa[0], ha + 1.1, pa[1]], [0, 0, 1], true);
    }
  }
  GT.beam('stone', [u0 + 8, top(u0 + 8) + 0.12, air(u0 + 8) + 1.6], [u1 - 8, top(u1 - 8) + 0.12, air(u1 - 8) + 1.6], 3.0, 0.25);
  for (const off of [6.6, 11.4]) {
    for (let u = u0 + 14; u < u1 - 14; u += 9) {
      const va = air(u) + off;
      GT.quad('marking', [u, top(u) + 0.04, va - 0.08], [u + 5, top(u + 5) + 0.04, va - 0.08], [u + 5, top(u + 5) + 0.04, va + 0.08], [u, top(u) + 0.04, va + 0.08], [0, 1, 0]);
    }
  }
  // piers along the strip (yellow V columns at T2, T piers elsewhere) and under the ramps
  IT.unit('pierV', vColumnGeo(), 'paintYellow');
  for (let u = u0 + 16; u < u1 - 10; u += 30) {
    const vm = (air(u) + land(u)) / 2, g = gT(u, vm) - 2.5, hTop = top(u) - DECK_T;
    if (hTop - g < 2) continue;
    if (atT2(u)) IT.at('pierV', u, g, vm, 0, 1, hTop - g, (land(u) - air(u)) / 14);
    else IT.at('pierT', u, g, vm, 0, 1, hTop - g, (land(u) - air(u)) / 13);
  }
  for (const L of legs) {
    if (!L.ramp) continue;
    for (let s = 14; s < L.dmax - 8; s += 22) {
      const uc = (L.u0 + L.u1) / 2;
      const vv = land(uc) + s;
      const xs = crossings(r, 1, vv).filter((x) => x > L.u0 - 8 && x < L.u1 + 8);
      if (xs.length < 2) continue;
      const um = (Math.min(...xs) + Math.max(...xs)) / 2;
      const h = H(um, vv) - DECK_T, g = gT(um, vv) - 2.5;
      if (h - g > 2.5) IT.at('pierT', um, g, vv, Math.PI / 2, 0.8, h - g, 0.7);
    }
  }
  // lamp posts along the landside parapet
  for (let u = u0 + 20; u < u1 - 10; u += 32) {
    const v = land(u) - 0.6, y = top(u);
    IT.at('pole', u, y, v, 0, 1, 9, 1);
    IT.at('lampHead', u, y + 9.1, v - 0.5, Math.PI / 2);
  }
  // cars and taxis at the departure kerbs in front of the terminals (illustrated)
  const carKeys: MKey[] = ['busWhite', 'steel', 'black', 'paintYellow', 'boxGrey'];
  carKeys.forEach((m) => IT.unit(`car:${m}`, carGeo(), m));
  const kerbs = (['T4', 'T2', 'T1'] as const).map((k) => c.rings[k]).filter((x): x is V2[] => !!x).map((x) => bbox(x));
  const rc = rng(31);
  for (const kb of kerbs) {
    for (let u = kb.x0 + 12; u < kb.x1 - 12; u += 8.5) {
      for (const lane of [3.6, 7.4]) {
        if (rc() > (lane < 5 ? 0.62 : 0.28)) continue;
        const m = carKeys[Math.floor(rc() * carKeys.length)];
        IT.at(`car:${m}`, u + rc() * 2, top(u), air(u) + lane, rc() < 0.5 ? 0 : Math.PI);
      }
    }
  }
  // overhead sign gantries over the deck: at the west ramp top, before T2 and before T1
  for (const t of [0.06, 0.42, 0.78]) {
    const u = lerp(u0, u1, t), va = air(u), vl = land(u), y = top(u);
    GT.post('steel', u, va + 0.6, y, y + 7.2, 0.25, 0.25, 6);
    GT.post('steel', u, vl - 0.6, y, y + 7.2, 0.25, 0.25, 6);
    GT.box('steel', u, y + 7.0, (va + vl) / 2, 0.5, 0.5, vl - va - 0.4);
    GT.box('busBlue', u, y + 6.0, (va + vl) / 2, 0.3, 1.8, (vl - va) * 0.7);
    GT.box('sign', u + 0.2, y + 6.0, (va + vl) / 2, 0.1, 1.2, (vl - va) * 0.55);
  }
}

/** Crossings of a ring with the line axis = value (axis 1: v = value gives the u of each crossing). */
function crossings(r: V2[], axis: 0 | 1, value: number): number[] {
  const o = 1 - axis, xs: number[] = [];
  for (let i = 0; i < r.length; i++) {
    const p = r[i], q = r[(i + 1) % r.length];
    if ((p[axis] > value) !== (q[axis] > value)) xs.push(p[o] + ((value - p[axis]) / (q[axis] - p[axis])) * (q[o] - p[o]));
  }
  return xs.sort((a, b) => a - b);
}

/** A car: body and cabin (4.5 m long), wheels at y = 0, front towards +x. */
function carGeo(): THREE.BufferGeometry {
  const body = new THREE.BoxGeometry(4.5, 0.8, 1.8).translate(0, 0.65, 0).toNonIndexed();
  const cab = new THREE.BoxGeometry(2.4, 0.6, 1.6).translate(-0.3, 1.35, 0).toNonIndexed();
  const g = mergeTwo(body, cab);
  body.dispose(); cab.dispose();
  return g;
}

/** Two yellow struts in a V from one footing up to the deck soffit (unit: footing at the origin, top at y = 1, 14 m across in z). */
function vColumnGeo(): THREE.BufferGeometry {
  const G0 = new THREE.BoxGeometry(0.9, 1, 0.9);
  const parts: THREE.BufferGeometry[] = [];
  for (const s of [-1, 1]) {
    const g = G0.clone();
    // stretch the unit box into a strut from (0, 0, 0) to (0, 1, s * 4.6) by a shear
    const m = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0.5, 0, s * 4.6, 1, s * 2.3, 0, 0, 0, 1);
    g.applyMatrix4(m);
    parts.push(g.toNonIndexed());
    g.dispose();
  }
  const cap = new THREE.BoxGeometry(1.1, 0.06, 11).translate(0, 0.97, 0).toNonIndexed();
  const foot = new THREE.BoxGeometry(1.6, 0.08, 1.6).translate(0, 0.04, 0).toNonIndexed();
  let g = mergeTwo(parts[0], parts[1]);
  g = mergeTwo(g, cap);
  g = mergeTwo(g, foot);
  G0.dispose();
  return g;
}

// ====================================================================================================== Terminal 2

function buildT2(c: Ctx) {
  const r = c.rings.T2, deck = c.deck;
  if (!r) return;
  const { GT, IT } = c;
  const b = bbox(r);
  const vA = airLine(r);
  const vL = b.z1;
  const west = r.filter((p) => p[0] < b.x0 + 8);
  const uW = west.reduce((s, p) => s + p[0], 0) / west.length;
  const uStep = Math.max(...r.filter((p) => p[1] > vL - 5).map((p) => p[0]));
  const uJ = Math.max(...r.filter((p) => p[1] < vA + 20).map((p) => p[0]));
  const vConn0 = Math.max(...r.filter((p) => p[0] > uStep + 10).map((p) => p[1]));
  const vConn = Number.isFinite(vConn0) ? vConn0 : vA + 120;
  const yA = c.apron((uW + uStep) / 2);
  const vClip = deck ? deck.air((uW + uStep) / 2) - 6 : vL - 40;
  const base = yA - 3;

  // the roof profile across the building (heights over the apron datum), measured off the satellite view and photos
  const V1 = vA + 34.6, V2 = vA + 73.3;
  const prof0 = vaultProfile([[vA - 3, 15.5], [vA + 15.8, 27.0], [V1, 19.6], [vA + 54.0, 28.4], [V2, 20.0], [vA + 88.5, 29.0]], 6);
  const c3 = prof0[prof0.length - 1];
  for (let k = 1; k <= 9; k++) {
    const t = k / 9, vv = lerp(c3[0], vL - 2.5, t);
    prof0.push([vv, 29.0 - (29.0 - 17.8) * Math.pow(0.5 - 0.5 * Math.cos(Math.PI * t), 0.8)]);
  }
  prof0.push([vL, 18.5]);
  const prof = (v: number) => yA + profileAt(prof0, v);
  const zsAll = prof0.map((p) => p[0]);
  const conn0 = vaultProfile([[V1, 12.2], [lerp(V1, vConn, 0.25), 16.2], [lerp(V1, vConn, 0.5), 12.6], [lerp(V1, vConn, 0.75), 16.2], [vConn, 12.2]], 5);
  const connH = (v: number) => yA + profileAt(conn0, v);
  const uE1 = uJ - 13.4, uE2 = uStep + 24.4, uE3 = uStep + 5;
  const regions = [
    { u0: uW, u1: uE1, v0: vA - 3, v1: V1 },
    { u0: uW, u1: uE2, v0: V1, v1: V2 },
    { u0: uW, u1: uE3, v0: V2, v1: vL },
  ];
  // roof height over a point (for the walls): the vaults, else the link block, else the flat podium roof
  const hBase = yA + 11.5;
  const roofH = (u: number, v: number) => {
    for (const g of regions) if (u >= g.u0 - 0.3 && u <= g.u1 + 0.3 && v >= Math.max(g.v0, vA - 0.5) - 0.3 && v <= g.v1 + 0.3) return prof(v);
    if (u >= uStep - 0.3 && v >= V1 - 0.3 && v <= vConn + 0.3) return connH(v);
    return hBase;
  };

  // podium and walls: the ring clipped at the landside glass line, walls of glass up to the roof above each point
  const podium = clipHalf(r, 1, vClip, false);
  GT.walls('windowLit', podium, base, (p) => roofH(p[0], p[1]) - 0.3, 5);
  GT.cap('cladding', podium, hBase, 1);
  // mullions on the long facades and the west gable, and the floor edges
  const out = (a: V2, q: V2): V2 => outward(a, q, Math.sign(area(podium)) || 1);
  for (let i = 0; i < podium.length; i++) {
    const a = podium[i], q = podium[(i + 1) % podium.length];
    const len = Math.hypot(q[0] - a[0], q[1] - a[1]);
    if (len < 12) continue;
    const n = out(a, q);
    mullions(IT, 'mullion', a, q, Math.abs(n[0]) > 0.7 ? 4.5 : 6, () => base, (p) => roofH(p[0], p[1]) - 0.4, n);
    for (const hh of [5.6, 10.2]) {
      const y = yA + hh;
      GT.beam('cladding', [a[0] + n[0] * 0.25, y, a[1] + n[1] * 0.25], [q[0] + n[0] * 0.25, y, q[1] + n[1] * 0.25], 0.3, 0.5);
    }
  }
  // the three vaults and the canopy: silver roof, gold soffit, white fascia on the outer edges
  IT.unit('cowl', new THREE.CylinderGeometry(1.35, 1.5, 1.9, 8).translate(0, 0.95, 0), 'white');
  IT.unit('skyFlat', new THREE.BoxGeometry(3.0, 0.5, 2.6).translate(0, 0.25, 0), 'darkGlass');
  regions.forEach((g, i) => {
    const ring = rect(g.u0, g.v0, g.u1, g.v1);
    drape(GT, ring, (_u, v) => prof(v), [], zsAll, {
      top: 'white', under: 'gold@0.45', t: 1.2,
      // the gable ends carry the dark steel arch truss, the long edges a white fascia; no fascia along the valleys
      fascia: (a, q) => (Math.abs(a[0] - q[0]) < 0.5 ? 'darkSteel' : Math.abs(a[1] - (g.v0)) < 0.5 && i > 0 ? null : Math.abs(a[1] - g.v1) < 0.5 && i < 2 ? null : 'white@0.25'),
      ft: (a, q) => (Math.abs(a[0] - q[0]) < 0.5 ? 2.4 : 1.2),
    });
    // gable glass under the east end of each vault (the west ends are walls of the podium)
    const low = (v: number) => (g.u1 > uStep ? (v >= V1 && v <= vConn ? connH(v) : hBase) : hBase);
    const vg1 = Math.min(g.v1, vClip);
    if (vg1 > g.v0) gable(GT, g.u1, g.v0, vg1, low, (v) => prof(v) - 1.2, zsAll, 1);
    // skylights along the crests: round cowls on the first two vaults, flat lights on the third
    // skylights as on the satellite view: a row of round cowls on the first two vaults, small square lights on the
    // second and third
    const crest = i === 0 ? vA + 15.8 : i === 1 ? vA + 54.0 : vA + 88.5;
    if (i < 2) for (let u = g.u0 + 11; u < g.u1 - 8; u += 19) IT.at('cowl', u, prof(crest - (i ? 4 : 1.5)) - 0.25, crest - (i ? 4 : 1.5), 0);
    if (i > 0) for (let u = g.u0 + 7; u < g.u1 - 5; u += 10) IT.at('skyFlat', u, prof(crest + (i === 1 ? 7 : 0)) - 0.2, crest + (i === 1 ? 7 : 0), 0);
  });
  // the lower two-vault link to Terminal 1
  const link = clipHalf(clipHalf(r, 0, uStep, true), 1, V1, true);
  if (link.length > 2) {
    const linkC = clipHalf(link, 1, vClip, false);
    drape(GT, linkC, (_u, v) => connH(v), [], conn0.map((p) => p[0]), { top: 'cladding', under: 'gold@0.3', fascia: 'white', t: 0.9 });
  }
  // the sign on the canopy lip over the kerb
  const um = (uW + uStep) / 2;
  GT.box('sign', um, prof(vL) - 1.0, vL + 0.75, 64, 1.5, 0.3);
  // the saffron entrance portals along the departure hall's glass (the photographs show tall yellow-orange frames)
  if (deck) {
    for (let u = uW + 14; u < uStep - 8; u += 24) {
      const yD = deck.top(u);
      GT.box('paintOrange', u - 2.4, yD + 4.6, vClip + 1.1, 1.3, 9.2, 2.2);
      GT.box('paintOrange', u + 2.4, yD + 4.6, vClip + 1.1, 1.3, 9.2, 2.2);
      GT.box('paintOrange', u, yD + 8.7, vClip + 1.1, 6.1, 1.0, 2.2);
      GT.box('sign', u, yD + 7.6, vClip + 2.25, 3.4, 0.7, 0.1);
    }
  }
  // white palm-tree columns under the canopy, beyond the deck's landside edge
  if (deck) {
    for (let u = uW + 16; u < uStep - 8; u += 36) {
      const v = deck.land(u) + 3.2, g = c.gT(u, v) - 2, yFork = deck.top(u) + 4.5;
      GT.post('white', u, v, g, yFork, 0.95, 0.7, 10);
      for (const [du, dv] of [[-6.5, -4], [6.5, -4], [-6.5, 5], [6.5, 5]] as V2[]) {
        GT.beam('white', [u, yFork - 0.2, v], [u + du, prof(v + dv) - 1.3, v + dv], 0.55, 0.55);
      }
      GT.post('gold', u, v, yFork - 0.8, yFork + 0.2, 0.75, 0.75, 10);
    }
  }
  // the small part at the west end (Bay 30 bridge head, 7 m)
  const tb = c.rings.T2B;
  if (tb) { GT.walls('windowLit', tb, base, yA + 7, 0); GT.cap('cladding', tb, yA + 7, 1); }
}

/**
 * A gable wall standing at u, between v0 and v1, from low(v) up to high(v), cut at the profile breakpoints; faces +u
 * (side = 1) or -u (side = -1).
 */
function gable(G: Geo, u: number, v0: number, v1: number, low: (v: number) => number, high: (v: number) => number, zs: number[], side: number) {
  const vs = [v0, ...zs.filter((z) => z > v0 && z < v1), v1];
  for (let i = 0; i + 1 < vs.length; i++) {
    const a = vs[i], b = vs[i + 1];
    const la = low(a), lb = low(b), ha = high(a), hb = high(b);
    if (ha - la < 0.2 && hb - lb < 0.2) continue;
    G.quad('windowLit', [u, la, a], [u, lb, b], [u, Math.max(lb, hb), b], [u, Math.max(la, ha), a], [side, 0, 0]);
  }
}

// ====================================================================================================== T1 and T4

function buildPierTerminal(c: Ctx, key: 'T1' | 'T4') {
  const r = c.rings[key], deck = c.deck;
  if (!r) return;
  const { GT, IT } = c;
  const b = bbox(r);
  const vA = airLine(r);
  const es = uEdges(r, 20);
  const pierEdge = es.filter((e) => e.v > vA + 35 && e.v < vA + 70);
  const vP = pierEdge.length ? Math.min(...pierEdge.map((e) => e.v)) + 0.8 : vA + 54;
  const hallEdge = es.filter((e) => e.v > vP + 5 && e.v < vP + 32);
  const vH0 = hallEdge.length ? Math.min(...hallEdge.map((e) => e.v)) : vP + 15;
  const vH1 = b.z1;
  const uc = (b.x0 + b.x1) / 2;
  const yA = c.apron(uc);
  const base = yA - 3;
  const vClip = deck ? deck.air(uc) - 4.5 : vH1 - 8;
  const big = key === 'T4' ? 1 : 0;
  const pier = clipHalf(r, 1, vP + 1, false), hall = clipHalf(r, 1, vH0 - 0.5, true);
  const pb = bbox(pier.length > 2 ? pier : r), hb = bbox(hall.length > 2 ? hall : r);
  const hp = (v: number) => yA + 12.6 + 3.6 * Math.sin((Math.PI / 2) * clamp((v - (vA - 3)) / (vP + 2 - (vA - 3))));
  const hMax = 24.2 + big * 4.6, hEdge = 21.8 + big * 4.0;
  const hallProf: [number, number][] = [];
  for (let k = 0; k <= 8; k++) {
    const t = k / 8, v = lerp(vH0 - 2, vH1, t);
    const rise = Math.sin((Math.PI / 2) * clamp(t / 0.78));
    const h = t <= 0.78 ? 17 + (hMax - 17) * rise : hMax - (hMax - hEdge) * Math.pow((t - 0.78) / 0.22, 1.4);
    hallProf.push([v, h]);
  }
  const half = (hb.x1 - hb.x0) / 2, hc = (hb.x0 + hb.x1) / 2;
  const arch = (u: number) => (1.8 + big * 0.6) * (1 - ((u - hc) / (half + 4)) ** 2) - 0.6;
  const hh = (u: number, v: number) => yA + profileAt(hallProf, v) + arch(u);
  const hNeck = yA + 13.6;
  const roofH = (u: number, v: number) => (v <= vP + 1 ? hp(v) : v >= vH0 - 0.5 ? hh(u, v) : hNeck);

  // podium walls of glass up to the roofs
  const podium = clipHalf(r, 1, vClip, false);
  GT.walls('windowLit', podium, base, (p) => roofH(p[0], p[1]) - 0.3, 5);
  const sgn = Math.sign(area(podium)) || 1;
  for (let i = 0; i < podium.length; i++) {
    const a = podium[i], q = podium[(i + 1) % podium.length];
    if (Math.hypot(q[0] - a[0], q[1] - a[1]) < 12) continue;
    const n = outward(a, q, sgn);
    mullions(IT, 'mullion', a, q, 6, () => base, (p) => roofH(p[0], p[1]) - 0.4, n);
    GT.beam('cladding', [a[0] + n[0] * 0.25, yA + 5.4, a[1] + n[1] * 0.25], [q[0] + n[0] * 0.25, yA + 5.4, q[1] + n[1] * 0.25], 0.3, 0.55);
  }
  // the neck between pier and hall, flat
  const neck = clipHalf(clipHalf(podium, 1, vP + 1, true), 1, vH0 - 0.5, false);
  if (neck.length > 2) GT.cap('steel', neck, hNeck, 1);
  // the pier roof: curved, rising from the airside eave
  const pierRect = rect(pb.x0 - 2.5, vA - 3, pb.x1 + 2.5, vP + 2);
  const zsP = Array.from({ length: 7 }, (_, k) => lerp(vA - 3, vP + 2, k / 6));
  drape(GT, pierRect, (_u, v) => hp(v), [], zsP, { top: 'cladding', under: 'cladding', fascia: 'white', t: 1.0 });
  // the hall roof: rising to the kerb and arched along its length, out over the kerb lane
  const hallRect = rect(hb.x0 - 2.5, vH0 - 2, hb.x1 + 2.5, vH1);
  const zsH = hallProf.map((p) => p[0]);
  const xsH = Array.from({ length: 9 }, (_, k) => lerp(hb.x0 - 2.5, hb.x1 + 2.5, k / 8));
  drape(GT, hallRect, hh, xsH, zsH, { top: 'cladding', under: 'cladding@0.5', fascia: 'white', t: 1.3 });
  // arrivals entrances under the deck: yellow clad portals with blue name bands (Commons, 'Domestic Arrival', T1)
  for (let u = hb.x0 + 18; u < hb.x1 - 10; u += 30) {
    GT.box('paintYellow', u - 2.2, yA + 2.4, vClip + 1.3, 1.6, 4.8, 2.6);
    GT.box('paintYellow', u + 2.2, yA + 2.4, vClip + 1.3, 1.6, 4.8, 2.6);
    GT.box('boxBlue', u, yA + 5.2, vClip + 1.3, 6.2, 0.9, 2.7);
  }
  // transverse skylight strips on both roofs
  for (let u = pb.x0 + 6; u < pb.x1 - 4; u += 10) {
    for (let k = 0; k < 6; k++) {
      const v0 = zsP[k], v1 = zsP[k + 1];
      GT.quad('steel', [u - 0.9, hp(v0) + 0.12, v0], [u + 0.9, hp(v0) + 0.12, v0], [u + 0.9, hp(v1) + 0.12, v1], [u - 0.9, hp(v1) + 0.12, v1], [0, 1, 0]);
    }
  }
  for (let u = hb.x0 + 6; u < hb.x1 - 4; u += 11) {
    for (let k = 0; k + 1 < zsH.length - 1; k++) {
      const v0 = zsH[k], v1 = zsH[k + 1];
      GT.quad('steel', [u - 1.1, hh(u, v0) + 0.12, v0], [u + 1.1, hh(u, v0) + 0.12, v0], [u + 1.1, hh(u, v1) + 0.12, v1], [u - 1.1, hh(u, v1) + 0.12, v1], [0, 1, 0]);
    }
  }
  // V struts on the pier's airside glass
  for (let u = pb.x0 + 4, k = 0; u + 9 < pb.x1 - 2; u += 9, k++) {
    const y0 = yA + 0.4, y1 = hp(vA) - 1.3, v = vA - 1.0;
    if (k % 2) GT.beam('white', [u, y0, v], [u + 9, y1, v], 0.45, 0.45);
    else GT.beam('white', [u, y1, v], [u + 9, y0, v], 0.45, 0.45);
  }
  // raking struts from the deck kerb up to the hall's canopy edge
  if (deck) {
    for (let u = hb.x0 + 10; u < hb.x1 - 6; u += 18) {
      const vk = deck.air(u) + 0.9, yk = deck.top(u);
      for (const s of [-1, 1]) GT.beam('white', [u + s * 1.2, yk, vk], [u + s * 5.0, hh(u + s * 5, vH1 - 1.4) - 1.2, vH1 - 1.4], 0.5, 0.5);
    }
  }
  // garden courts: the gaps between pier and hall that are outside the ring get a low glass roof and a lawn
  const vg0 = vP + 0.6, vg1 = vH0 - 0.6;
  if (vg1 - vg0 > 6) {
    let run: number[] = [];
    const flush = () => {
      if (run.length >= 3) {
        const u0 = run[0] - 1.5, u1 = run[run.length - 1] + 1.5;
        const court = rect(u0, vg0, u1, vg1);
        GT.prism('grass', court, base, yA + 0.4, 'grass');
        // a light glass roof on slim posts (the 'wing-like' glass roofs over the gardens)
        GT.cap('glassGreen', court, yA + 12.2, 1);
        GT.cap('glassGreen', court, yA + 12.1, -1);
        for (let u = u0 + 4; u < u1; u += 12) for (const v of [vg0 + 2, vg1 - 2]) GT.post('white', u, v, yA, yA + 12.1, 0.2, 0.2, 6);
        for (let k = 0; k < 3; k++) {
          const tu = lerp(u0 + 5, u1 - 5, (k + 0.5) / 3), tv = (vg0 + vg1) / 2;
          GT.post('brick', tu, tv, yA, yA + 2.4, 0.18, 0.15, 5);
          GT.post('green', tu, tv, yA + 2.0, yA + 5.2, 1.6, 0.3, 6);
        }
      }
      run = [];
    };
    for (let u = hb.x0 + 1; u < hb.x1; u += 3) {
      const p: V2 = [u, (vg0 + vg1) / 2];
      if (!inside(p, r)) run.push(u); else flush();
    }
    flush();
  }
  // the terminal name sign on the hall's kerb fascia
  GT.box('sign', hc, hh(hc, vH1) - 0.9, vH1 + 0.7, key === 'T4' ? 30 : 36, 1.3, 0.3);
}

// ====================================================================================================== Terminal 3 site

/**
 * Phase 2 of the integrated terminal, under construction: podium frame and the departure level slab over the whole
 * site, vault arches erected from the T2 end for about 60 per cent of the length with cladding on the first quarter,
 * three tower cranes, a crawler crane, hoarding, cabins and material.
 */
function buildT3(c: Ctx) {
  const r = c.rings.T3, t2 = c.rings.T2, deck = c.deck;
  if (!r || !t2) return;
  const { GT, IT } = c;
  const b = bbox(r), b2 = bbox(t2);
  const vA = airLine(t2), vL = b2.z1;
  const west = t2.filter((p) => p[0] < b2.x0 + 8);
  const uW2 = west.reduce((s, p) => s + p[0], 0) / west.length;
  const uc = (b.x0 + b.x1) / 2, yA = c.apron(uc), base = yA - 3;
  const vClip = deck ? deck.air(uc) - 6 : b.z1;
  const site = clipHalf(r, 1, vClip, false);
  // the open part of the site: east of Terminal 4 (the area's stepped west edge runs along T4's walls)
  const uFree = c.rings.T4 ? Math.max(b.x0, bbox(c.rings.T4).x1 + 6) : b.x0;
  const len = uW2 - uFree;
  // podium: ground slab, columns on a 15 m grid, departure level slab
  GT.cap('concrete', site, yA + 0.35, 1);
  const lvl = yA + 7.5;
  const slab = clipBox(site, uFree - 6, uW2 - 6, -1e9, 1e9);
  if (slab.length > 2) {
    GT.walls('darkConcrete', slab, lvl - 0.7, lvl, 0);
    GT.cap('concrete', slab, lvl, 1);
    GT.cap('darkConcrete', slab, lvl - 0.7, -1);
  }
  for (let u = uFree + 3, i = 0; u < uW2 - 4; u += 18, i++) {
    for (let v = b.z0 + 8, j = 0; v < vClip - 2; v += 18, j++) {
      if (!inside([u, v], site)) continue;
      IT.at('column', u, base, v, 0, 1, lvl - 0.7 - base, 1);
      // upper columns where the roof is going up
      if (u > uW2 - len * 0.62 && (i + j) % 2 === 0) IT.at('column', u, lvl, v, 0, 0.8, 8.0, 0.8);
    }
  }
  // the roof: profile of T2 continued; arches every 15 m over the erected part, clad near T2
  const V1 = vA + 34.6, V2 = vA + 73.3;
  const prof0 = vaultProfile([[vA - 3, 15.5], [vA + 15.8, 27.0], [V1, 19.6], [vA + 54.0, 28.4], [V2, 20.0], [vA + 88.5, 29.0]], 5);
  const c3 = prof0[prof0.length - 1];
  for (let k = 1; k <= 7; k++) { const t = k / 7; prof0.push([lerp(c3[0], vL - 2.5, t), 29.0 - 11.2 * Math.pow(0.5 - 0.5 * Math.cos(Math.PI * t), 0.8)]); }
  prof0.push([vL, 18.5]);
  const prof = (v: number) => yA + profileAt(prof0, v);
  const uRib0 = uW2 - len * 0.62, uClad = uW2 - len * 0.27;
  for (let u = uW2 - 1.5; u > uRib0; u -= 18) {
    for (let k = 0; k + 2 < prof0.length; k += 2) {
      const [v0] = prof0[k], [v1] = prof0[k + 2];
      // the arch truss as a two-sided web 1.6 m deep
      GT.quad('darkSteel', [u, prof(v0) - 0.3, v0], [u, prof(v1) - 0.3, v1], [u, prof(v1) - 1.9, v1], [u, prof(v0) - 1.9, v0], [1, 0, 0], true);
    }
  }
  // purlins along the crests and valleys over the erected part
  for (const v of [vA - 2.5, vA + 15.8, V1, vA + 54.0, V2, vA + 88.5, vL - 3]) {
    GT.beam('steel', [uRib0 + 1, prof(v) - 0.5, v], [uW2 - 1, prof(v) - 0.5, v], 0.35, 0.35);
  }
  // cladding on the part erected first, leaving the bay against Terminal 2's west gable still open
  const uCladE = uW2 - 19.5;
  drape(GT, rect(uClad, vA - 3, uCladE, vL), (_u, v) => prof(v), [], prof0.map((p) => p[0]), { top: 'cladding', under: 'gold', t: 1.0 });
  // glazing started on the airside of the clad part
  GT.quad('windowLit', [uClad, base, vA], [uCladE, base, vA], [uCladE, prof(vA) - 0.4, vA], [uClad, prof(vA) - 0.4, vA], [0, 0, -1]);
  // tower cranes (yellow) and a red crawler crane
  const cranes: [number, number, number, number][] = [
    [uW2 - len * 0.38, vA + 22, 62, 0.4], [uW2 - len * 0.86, vA + 58, 58, 2.6], [uW2 - len * 0.6, vA + 112, 55, -1.2],
  ];
  for (const [u, v, h, a] of cranes) towerCrane(GT, u, v, c.gT(u, v) - 1, h, a);
  crawlerCrane(GT, uFree + 22, vA + 96, c.gT(uFree + 22, vA + 96), 0.7);
  // blue hoarding round the site, cabins and steel on the ground
  GT.walls('boxBlue', r, (p) => c.gT(p[0], p[1]) - 1, (p) => c.gT(p[0], p[1]) + 2.6, 10);
  const rnd = rng(13);
  for (let k = 0; k < 7; k++) {
    const u = lerp(uFree + 10, uW2 - 40, rnd()), v = lerp(vClip - 18, vClip - 6, rnd());
    const g = c.gT(u, v);
    GT.box(k % 3 ? 'boxWhite' : 'boxBlue', u, g + 1.3, v, 12, 2.6, 2.5);
  }
  for (let k = 0; k < 5; k++) {
    const u = lerp(uFree + 12, uRib0, rnd()), v = lerp(vA + 30, vA + 90, rnd()), g = lvl;
    GT.box('darkSteel', u, g + 0.5, v, 14, 1.0, 3.2, 0.1);
  }
}

function towerCrane(G: Geo, u: number, v: number, y0: number, h: number, ang: number) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  G.box('concrete', u, y0 + 0.6, v, 7, 1.2, 7);
  // lattice mast shown as a slim box with four corner chords
  for (const [du, dv] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) G.post('paintYellow', u + du, v + dv, y0, y0 + h, 0.16, 0.16, 4);
  for (let y = y0 + 4; y < y0 + h; y += 6) G.box('paintYellow', u, y, v, 2.1, 0.25, 2.1);
  G.box('darkSteel', u + 1.3 * ca, y0 + h + 1.2, v + 1.3 * sa, 2.2, 2.4, 2.2);
  // jib, counter-jib and counterweights
  const jib = 52, cj = 15;
  G.beam('paintYellow', [u - cj * ca, y0 + h + 0.4, v - cj * sa], [u + jib * ca, y0 + h + 0.4, v + jib * sa], 1.4, 1.6);
  G.box('concrete', u - (cj - 3) * ca, y0 + h - 0.8, v - (cj - 3) * sa, 4, 2.6, 3, -ang);
  G.post('paintYellow', u, v, y0 + h, y0 + h + 7, 0.5, 0.2, 4);
  G.beam('steel', [u, y0 + h + 7, v], [u + jib * 0.7 * ca, y0 + h + 1.2, v + jib * 0.7 * sa], 0.12, 0.12);
  G.beam('steel', [u, y0 + h + 7, v], [u - cj * ca, y0 + h + 1.2, v - cj * sa], 0.12, 0.12);
  // trolley and hook
  const tu = u + jib * 0.55 * ca, tv = v + jib * 0.55 * sa;
  G.beam('black', [tu, y0 + h - 0.5, tv], [tu, y0 + h - 18, tv], 0.08, 0.08);
  G.box('aviationRed', u + jib * ca, y0 + h + 0.8, v + jib * sa, 0.6, 0.6, 0.6);
  G.box('aviationRed', u, y0 + h + 7.3, v, 0.6, 0.6, 0.6);
}
function crawlerCrane(G: Geo, u: number, v: number, y0: number, ang: number) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  G.box('black', u, y0 + 0.7, v, 9, 1.4, 6, -ang);
  G.box('craneRed', u - 1.5 * ca, y0 + 2.6, v - 1.5 * sa, 7, 2.6, 4.2, -ang);
  G.beam('craneRed', [u + 2 * ca, y0 + 3, v + 2 * sa], [u + 30 * ca, y0 + 46, v + 30 * sa], 1.2, 1.2);
  G.beam('steel', [u + 30 * ca, y0 + 46, v + 30 * sa], [u + 30 * ca, y0 + 20, v + 30 * sa], 0.08, 0.08);
}

// ====================================================================================================== forecourt

function buildForecourt(c: Ctx) {
  const { GT, gT, rings, deck } = c;
  // the two Aerohub car parks: seven parking levels in bands, shops on the ground floor, stair towers
  for (const key of ['AERO_W', 'AERO_E'] as const) {
    const r = rings[key];
    if (!r) continue;
    const f = c.kit.feature(c.lm, ID[key]);
    const h = f?.bh ?? 22.3, lv = f?.lv ?? 7;
    const g0 = Math.min(...r.map(([u, v]) => gT(u, v)));
    const base = g0 - 2, lh = h / lv;
    GT.walls('cream', r, base, g0 + 0.6, 0);
    GT.walls('windowLit', r, g0 + 0.6, g0 + lh - 0.4, 6);
    for (let k = 1; k < lv; k++) {
      GT.walls('cream', r, g0 + k * lh - 0.4, g0 + k * lh + 0.75, 0);
      GT.walls('darkConcrete', r, g0 + k * lh + 0.75, g0 + (k + 1) * lh - 0.4, 0);
    }
    GT.walls('cream', r, g0 + h - 0.4, g0 + h + 1.1, 0);
    GT.cap('concrete', r, g0 + h - 0.2, 1);
    // stair and lift towers along the long sides
    const bb = bbox(r);
    for (let u = bb.x0 + 10; u < bb.x1 - 4; u += 52) {
      for (const v of [bb.z0 + 2, bb.z1 - 2]) {
        if (!inside([u, v + (v < (bb.z0 + bb.z1) / 2 ? 2 : -2)], r)) continue;
        GT.box('sandstone', u, g0 + (h + 3.6) / 2 - 0.5, v, 7.5, h + 3.6 + 1, 6.5);
      }
    }
    GT.box('sign', (bb.x0 + bb.x1) / 2, g0 + h - 2.2, bb.z0 - 0.4, Math.min(40, (bb.x1 - bb.x0) * 0.3), 1.6, 0.3);
  }

  // NLC India Airport metro station: louvred concourse box, the platform tube over the tracks, the entrance block
  const m = rings.METRO;
  if (m) {
    const f = c.kit.feature(c.lm, ID.METRO);
    const h = f?.bh ?? 23.7;
    const mb = bbox(m);
    const g0 = Math.min(...m.map(([u, v]) => gT(u, v)));
    const base = g0 - 2;
    // the main strip along the tracks: the part of the ring landside of the entrance block
    const vS0 = mb.z1 - 40;
    const strip = clipHalf(m, 1, vS0, true);
    const sb = bbox(strip.length > 2 ? strip : m);
    const yp = g0 + 12.5;
    if (strip.length > 2) {
      GT.walls('cladding', strip, base, yp - 0.6, 0);
      for (let y = g0 + 3; y < yp - 1; y += 1.3) GT.walls('white', grow(strip, 0.25), y, y + 0.35, 0);
      GT.cap('darkConcrete', strip, yp - 0.6, 1);
    }
    // the tube: four telescoping segments with white rib arches
    const vc = (sb.z0 + sb.z1) / 2, aMax = Math.min(18.5, (sb.z1 - sb.z0) / 2 + 1);
    const segs = 4, sl = (sb.x1 - sb.x0) / segs;
    for (let s = 0; s < segs; s++) {
      const u0 = sb.x0 + s * sl - (s ? 1.2 : 0), u1 = sb.x0 + (s + 1) * sl;
      const a = aMax * (s % 2 ? 0.93 : 1), bh = (h - 12.5) * (s % 2 ? 0.92 : 1);
      const n = 12;
      for (let k = 0; k < n; k++) {
        const p0 = Math.PI * (k / n), p1 = Math.PI * ((k + 1) / n);
        const A: V3 = [u0, yp + bh * Math.sin(p0), vc + a * Math.cos(p0)], B: V3 = [u0, yp + bh * Math.sin(p1), vc + a * Math.cos(p1)];
        const hint: V3 = [0, Math.sin((p0 + p1) / 2), Math.cos((p0 + p1) / 2)];
        GT.quad('steel', A, B, [u1, B[1], B[2]], [u1, A[1], A[2]], hint);
        GT.quad('cladding', A, B, [u1, B[1], B[2]], [u1, A[1], A[2]], [0, -hint[1], -hint[2]]);
        for (const uu of [u0, u1]) GT.beam('white', [uu, A[1] + 0.2, A[2]], [uu, B[1] + 0.2, B[2]], 1.0, 0.9);
      }
      // side ribs between the arches
      for (let k = 1; k < 3; k++) {
        const uu = lerp(u0, u1, k / 3);
        for (const sgn of [-1, 1]) GT.beam('white', [uu, yp, vc + sgn * a], [uu, yp + bh * 0.55, vc + sgn * a * 0.84], 0.5, 0.5);
      }
    }
    // tracks and platforms inside
    GT.box('darkSteel', (sb.x0 + sb.x1) / 2, yp - 0.3, vc, sb.x1 - sb.x0, 0.6, 9);
    for (const s of [-1, 1]) GT.box('concrete', (sb.x0 + sb.x1) / 2, yp + 0.5, vc + s * 9.5, sb.x1 - sb.x0 - 6, 1.0, 6);
    // entrance block and link towards the terminal
    const stem = clipHalf(m, 1, vS0, false);
    if (stem.length > 2) {
      GT.walls('white', stem, base, g0 + 13.5, 0);
      GT.cap('cladding', stem, g0 + 13.5, 1);
      const st = bbox(stem);
      GT.box('windowLit', (st.x0 + st.x1) / 2, g0 + 7, st.z0 - 0.1, (st.x1 - st.x0) * 0.8, 9, 0.3);
      GT.box('sign', (st.x0 + st.x1) / 2, g0 + 12.2, st.z0 - 0.35, (st.x1 - st.x0) * 0.7, 1.4, 0.3);
      // the covered link to the deck, at the departure level
      if (deck) {
        const ul = (st.x0 + st.x1) / 2;
        tube(GT, [ul, deck.top(ul) + 0.2, st.z0 - 1], [ul, deck.top(ul) + 0.2, deck.land(ul) + 0.4], 2.4, 8);
      }
    }
  }

  // the two diagrid tube skywalks to the car parks: the narrow leg of the deck area, and the separate area w1061239869
  if (deck) {
    const walks: [V2, V2][] = deck.walks.slice();
    const se = rings.SKYWALK_E;
    if (se) {
      const lo = se.reduce((a, p) => (p[1] < a[1] ? p : a), se[0]), hi = se.reduce((a, p) => (p[1] > a[1] ? p : a), se[0]);
      walks.push([[lo[0] + 3, deck.land(lo[0]) + 0.5], [hi[0], hi[1] - 1]]);
    }
    for (const [a, b] of walks) {
      const y = deck.top(a[0]) + 0.2;
      tube(GT, [a[0], y, a[1]], [b[0], y - 0.6, b[1]], 2.7, 8);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = 16; s < len - 4; s += 20) {
        const t = s / len, p: V2 = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
        GT.post('white', p[0], p[1], gT(p[0], p[1]) - 1.5, y - 2.6, 0.55, 0.45, 8);
      }
    }
  }

  // the square umbrella canopy in front of T1 (Google 2.5D: 5.1 to 5.6 m)
  const cn = rings.CANOPY_T1;
  if (cn) {
    const f = c.kit.feature(c.lm, ID.CANOPY_T1);
    const top = f?.bh ?? 5.6, low = (f?.bh ?? 5.6) - 0.9;
    const bb = bbox(cn), g0 = Math.min(...cn.map(([u, v]) => gT(u, v)));
    const nu = Math.max(1, Math.round((bb.x1 - bb.x0) / 12.5)), nv = Math.max(1, Math.round((bb.z1 - bb.z0) / 13));
    const du = (bb.x1 - bb.x0) / nu, dv = (bb.z1 - bb.z0) / nv;
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        const cu = bb.x0 + (i + 0.5) * du, cv = bb.z0 + (j + 0.5) * dv;
        if (!inside([cu, cv], cn)) continue;
        if (hash01(`${i}:${j}`) < 0.07) continue;
        const yc = g0 + low, yo = g0 + top;
        const P: V3 = [cu, yc, cv];
        const corners: V3[] = [[cu - du / 2, yo, cv - dv / 2], [cu + du / 2, yo, cv - dv / 2], [cu + du / 2, yo, cv + dv / 2], [cu - du / 2, yo, cv + dv / 2]];
        for (let k = 0; k < 4; k++) GT.triF('membrane', P, corners[k], corners[(k + 1) % 4], [0, 1, 0], true);
        GT.post('white', cu, cv, g0 - 1.5, yc, 0.28, 0.22, 6);
      }
    }
  }
  // the tensile tents round the two lawns (Google 2.5D peaks 8.2 and 9.5 m)
  for (const key of ['TENTS_T2', 'TENTS_T4'] as const) {
    const r = rings[key];
    if (!r) continue;
    const f = c.kit.feature(c.lm, ID[key]);
    const peak = (f?.bh ?? 8.5) + 0.4;
    const bb = bbox(r), g0 = Math.min(...r.map(([u, v]) => gT(u, v)));
    const s = 8.5;
    for (let u = bb.x0 + s / 2; u < bb.x1; u += s) {
      for (let v = bb.z0 + s / 2; v < bb.z1 + 1; v += s) {
        if (!inside([u, Math.min(v, bb.z1 - 0.5)], r)) continue;
        tent(GT, u, Math.min(v, bb.z1 - s / 2), g0, s, peak);
      }
    }
  }
}

/** A tensile cone: square base s wide with scalloped edges at about 4.4 m, pulled up to a mast at peak. */
function tent(G: Geo, u: number, v: number, g0: number, s: number, peak: number) {
  const h = s / 2, yE = g0 + 4.4, yM = g0 + 5.4, yP = g0 + peak;
  const ring: V3[] = [[u - h, yE, v - h], [u, yM, v - h], [u + h, yE, v - h], [u + h, yM, v], [u + h, yE, v + h], [u, yM, v + h], [u - h, yE, v + h], [u - h, yM, v]];
  const mid = ring.map((p): V3 => [lerp(p[0], u, 0.62), lerp(p[1], yP, 0.42), lerp(p[2], v, 0.62)]);
  const apex: V3 = [u, yP, v];
  for (let k = 0; k < 8; k++) {
    const k2 = (k + 1) % 8;
    G.quad('membrane', ring[k], ring[k2], mid[k2], mid[k], [0, 1, 0], true);
    G.triF('membrane', mid[k], mid[k2], apex, [0, 1, 0], true);
  }
  G.post('steel', u, v, g0, yP + 1.6, 0.16, 0.12, 4);
  for (const [du, dv] of [[-h, -h], [h, h]]) G.post('steel', u + du, v + dv, g0, yE, 0.1, 0.1, 3);
}

/** A diagrid tube from a to b (radius r, n sides): alternate triangles in white and glass read as the lattice. */
function tube(G: Geo, a: V3, b: V3, r: number, n: number) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  if (len < 1) return;
  d.normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const sx = new THREE.Vector3().crossVectors(up, d).normalize(), sy = new THREE.Vector3().crossVectors(d, sx).normalize();
  const rings = Math.max(2, Math.round(len / 4.2));
  const P = (k: number, j: number): V3 => {
    const t = k / rings, ang = ((j + (k % 2) * 0.5) / n) * Math.PI * 2;
    const cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, cz = a[2] + (b[2] - a[2]) * t;
    return [cx + r * (Math.cos(ang) * sx.x + Math.sin(ang) * sy.x), cy + r * (Math.cos(ang) * sx.y + Math.sin(ang) * sy.y),
      cz + r * (Math.cos(ang) * sx.z + Math.sin(ang) * sy.z)];
  };
  for (let k = 0; k < rings; k++) {
    for (let j = 0; j < n; j++) {
      const A = P(k, j), B = P(k, j + 1), C = P(k + 1, j), D = P(k + 1, j + 1);
      const mid = (p: V3, q: V3, s: V3): V3 => {
        const cx = (p[0] + q[0] + s[0]) / 3, cy = (p[1] + q[1] + s[1]) / 3, cz = (p[2] + q[2] + s[2]) / 3;
        const t = ((cx - a[0]) * d.x + (cy - a[1]) * d.y + (cz - a[2]) * d.z);
        return [cx - (a[0] + d.x * t), cy - (a[1] + d.y * t), cz - (a[2] + d.z * t)];
      };
      if (k % 2 === 0) {
        G.triF('white', A, B, C, mid(A, B, C), true);
        G.triF('glassBlue', B, D, C, mid(B, D, C), true);
      } else {
        G.triF('white', A, D, C, mid(A, D, C), true);
        G.triF('glassBlue', A, B, D, mid(A, B, D), true);
      }
    }
  }
  // the floor
  G.beam('cladding', [a[0], a[1] - r * 0.75, a[2]], [b[0], b[1] - r * 0.75, b[2]], r * 1.5, 0.4);
}

/** Grow an axis-aligned-ish ring outward by d (simple vertex offset along the averaged edge normals). */
function grow(r: V2[], d: number): V2[] {
  const s = Math.sign(area(r)) || 1, n = r.length;
  return r.map((p, i) => {
    const a = r[(i - 1 + n) % n], b = r[(i + 1) % n];
    const n1 = outward(a, p, s), n2 = outward(p, b, s);
    const nx = n1[0] + n2[0], nz = n1[1] + n2[1], l = Math.hypot(nx, nz) || 1;
    const k = d / Math.max(0.5, (n1[0] * n2[0] + n1[1] * n2[1] + 1) / 2) ** 0.5;
    return [p[0] + (nx / l) * k, p[1] + (nz / l) * k] as V2;
  });
}

// ====================================================================================================== flyover

/** GST Road's Airport Flyover (w1552376771): deck on single T piers, ramps at both ends, parapets, median lamps. */
function buildFlyover(c: Ctx) {
  const r = c.rings.FLYOVER;
  if (!r) return;
  const { GT, IT, gT } = c;
  const b = bbox(r);
  const st: { u: number; v0: number; v1: number }[] = [];
  for (let u = b.x0 + 0.6; u <= b.x1 - 0.6; u += 15) {
    const xs = crossings(r, 0, u);
    if (xs.length >= 2) st.push({ u, v0: xs[0], v1: xs[xs.length - 1] });
  }
  if (st.length < 3) return;
  const ramp = 170;
  const top = st.map((s) => {
    const dEnd = Math.min(s.u - st[0].u, st[st.length - 1].u - s.u);
    const g = gT(s.u, (s.v0 + s.v1) / 2);
    const k = clamp(dEnd / ramp);
    return g + 0.8 + 6.6 * (k * k * (3 - 2 * k));
  });
  for (let i = 0; i + 1 < st.length; i++) {
    const a = st[i], q = st[i + 1], ya = top[i], yb = top[i + 1];
    const A0: V3 = [a.u, ya, a.v0], A1: V3 = [a.u, ya, a.v1], B0: V3 = [q.u, yb, q.v0], B1: V3 = [q.u, yb, q.v1];
    GT.quad('asphalt', A0, B0, B1, A1, [0, 1, 0]);
    GT.quad('darkConcrete', [a.u, ya - 1.6, a.v0], [q.u, yb - 1.6, q.v0], [q.u, yb - 1.6, q.v1], [a.u, ya - 1.6, a.v1], [0, -1, 0]);
    GT.quad('concrete', [a.u, ya - 1.6, a.v0], [q.u, yb - 1.6, q.v0], B0, A0, [0, 0, -1]);
    GT.quad('concrete', [a.u, ya - 1.6, a.v1], [q.u, yb - 1.6, q.v1], B1, A1, [0, 0, 1]);
    for (const [va, vb] of [[a.v0 + 0.2, q.v0 + 0.2], [a.v1 - 0.2, q.v1 - 0.2], [(a.v0 + a.v1) / 2, (q.v0 + q.v1) / 2]]) {
      GT.quad('offwhite', [a.u, ya, va], [q.u, yb, vb], [q.u, yb + 1.0, vb], [a.u, ya + 1.0, va], [0, 0, 1], true);
    }
    if (i % 2 === 0 && ya - 1.6 - gT(a.u, (a.v0 + a.v1) / 2) > 2.2) {
      const vm = (a.v0 + a.v1) / 2, g = gT(a.u, vm) - 2.5;
      IT.at('pierT', a.u, g, vm, 0, 0.9, ya - 1.6 - g, (a.v1 - a.v0) / 13);
    }
    if (i % 3 === 1 && ya - gT(a.u, (a.v0 + a.v1) / 2) > 2) {
      const vm = (a.v0 + a.v1) / 2;
      IT.at('pole', a.u, ya, vm, 0, 1, 10, 1);
      IT.at('lampHead', a.u, ya + 10.1, vm - 0.6, Math.PI / 2);
      IT.at('lampHead', a.u, ya + 10.1, vm + 0.6, Math.PI / 2);
    }
  }
}

// ====================================================================================================== control tower

/**
 * The control tower (w31616564): a round shaft chequered red and white, a flared collar with radiating stripes, two
 * chequered bands round an equipment floor, the glass cab leaning out, and a roof of antennas with the red
 * obstruction light. Top at 55.6 m AMSL (AAI), about 42 m over its ground.
 */
function buildTower(c: Ctx) {
  const f = c.kit.feature(c.lm, ID.TOWER), pt = c.kit.feature(c.lm, ID.TOWER_PT);
  const p = pt?.pt ?? (f?.ring ? centroid(f.ring) : undefined);
  if (!p) return;
  const G = c.G;
  const g0 = (f?.y ?? pt?.y ?? c.lm.ground) - c.lm.ground;
  const [x, z] = p;
  const top = 55.6 - 13.6; // AMSL top less the ground at the tower (record terrain 13.3 m, AIP field elevation 16 m)
  const s = top / 42;
  const R = 4.2 * s, Rc = 8.6 * s;
  const yS = g0 + 25 * s, yF = g0 + 27.4 * s;
  // shaft: 20 columns of squares, rows about 1.25 m
  const cols = 20, rows = Math.round((yS - g0 + 2) / 1.25);
  const y0 = g0 - 2, dy = (yS - y0) / rows;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const a0 = (i / cols) * Math.PI * 2, a1 = ((i + 1) / cols) * Math.PI * 2;
      const P0: V3 = [x + R * Math.cos(a0), y0 + j * dy, z + R * Math.sin(a0)], P1: V3 = [x + R * Math.cos(a1), y0 + j * dy, z + R * Math.sin(a1)];
      const am = (a0 + a1) / 2;
      G.quad((i + j) % 2 ? 'stripeRed' : 'white', P0, P1, [P1[0], P1[1] + dy, P1[2]], [P0[0], P0[1] + dy, P0[2]], [Math.cos(am), 0, Math.sin(am)]);
    }
  }
  // the flare: radiating stripes from the shaft out to the collar
  const n = 24;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    G.quad(i % 2 ? 'stripeRed' : 'white', [x + R * Math.cos(a0), yS, z + R * Math.sin(a0)], [x + R * Math.cos(a1), yS, z + R * Math.sin(a1)],
      [x + Rc * Math.cos(a1), yF, z + Rc * Math.sin(a1)], [x + Rc * Math.cos(a0), yF, z + Rc * Math.sin(a0)], [Math.cos(am), -0.8, Math.sin(am)]);
  }
  // bands: chequered collar, dark equipment floor, chequered band with a railing, the cab, the chequered roof band
  const band = (yb: number, yt: number, rr: number, mat: MKey | 'check', capTop = false) => {
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      const m: MKey = mat === 'check' ? (i % 2 ? 'stripeRed' : 'white') : mat;
      G.quad(m, [x + rr * Math.cos(a0), yb, z + rr * Math.sin(a0)], [x + rr * Math.cos(a1), yb, z + rr * Math.sin(a1)],
        [x + rr * Math.cos(a1), yt, z + rr * Math.sin(a1)], [x + rr * Math.cos(a0), yt, z + rr * Math.sin(a0)], [Math.cos(am), 0, Math.sin(am)]);
      if (capTop) G.triF('cladding', [x, yt, z], [x + rr * Math.cos(a0), yt, z + rr * Math.sin(a0)], [x + rr * Math.cos(a1), yt, z + rr * Math.sin(a1)], [0, 1, 0]);
    }
  };
  band(yF, yF + 1.5 * s, Rc, 'check');
  band(yF + 1.5 * s, yF + 3.0 * s, Rc - 0.5, 'darkGlass');
  band(yF + 3.0 * s, yF + 4.6 * s, Rc, 'check', true);
  // the cab: glass leaning out, mullions, roof band
  const yC0 = yF + 4.9 * s, yC1 = yF + 8.6 * s, rc0 = Rc - 1.6, rc1 = Rc - 0.7, nc = 12;
  for (let i = 0; i < nc; i++) {
    const a0 = (i / nc) * Math.PI * 2, a1 = ((i + 1) / nc) * Math.PI * 2, am = (a0 + a1) / 2;
    G.quad('windowLit', [x + rc0 * Math.cos(a0), yC0, z + rc0 * Math.sin(a0)], [x + rc0 * Math.cos(a1), yC0, z + rc0 * Math.sin(a1)],
      [x + rc1 * Math.cos(a1), yC1, z + rc1 * Math.sin(a1)], [x + rc1 * Math.cos(a0), yC1, z + rc1 * Math.sin(a0)], [Math.cos(am), -0.25, Math.sin(am)]);
    G.beam('cladding', [x + rc0 * Math.cos(a0), yC0, z + rc0 * Math.sin(a0)], [x + rc1 * Math.cos(a0), yC1, z + rc1 * Math.sin(a0)], 0.2, 0.2);
  }
  band(yC0 - 0.3, yC0, Rc - 1.4, 'cladding');
  band(yC1, yC1 + 1.6 * s, rc1 + 0.15, 'check', true);
  // railings at the balcony and the roof
  for (const [yr, rr] of [[yF + 4.6 * s, Rc - 0.1], [yC1 + 1.6 * s, rc1]] as V2[]) {
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      G.quad('steel', [x + rr * Math.cos(a0), yr + 0.85, z + rr * Math.sin(a0)], [x + rr * Math.cos(a1), yr + 0.85, z + rr * Math.sin(a1)],
        [x + rr * Math.cos(a1), yr + 1.05, z + rr * Math.sin(a1)], [x + rr * Math.cos(a0), yr + 1.05, z + rr * Math.sin(a0)], [Math.cos(a0), 0, Math.sin(a0)], true);
    }
  }
  // antennas and the obstruction light
  const yR = yC1 + 1.6 * s;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3, rr = rc1 * (0.45 + 0.4 * ((i * 7) % 3) / 2);
    G.post('steel', x + rr * Math.cos(a), z + rr * Math.sin(a), yR, yR + 2.5 + (i % 3) * 1.4, 0.06, 0.04, 4);
  }
  G.post('steel', x, z, yR, g0 + top - 0.5, 0.12, 0.08, 6);
  G.box('aviationRed', x, g0 + top - 0.25, z, 0.7, 0.6, 0.7);
  G.box('aviationRed', x + rc1 * 0.8, yR + 3.0, z, 0.45, 0.4, 0.45);
}

// ====================================================================================================== cargo terminal

/** The cargo terminal (w217834273, 16 m): grey-clad sheds under blue gabled roofs, a truck dock canopy on the road side. */
function buildCargo(c: Ctx) {
  const f = c.kit.feature(c.lm, ID.CARGO);
  const ring = f?.ring;
  if (!ring || ring.length < 3) return;
  const th = gridAngle([ring]);
  const r = ring.map((p) => toFrame(p, th));
  const g = new THREE.Group();
  g.rotation.y = -th;
  const G = new Geo(c.kit);
  const gr = (u: number, v: number) => { const [x, z] = fromFrame([u, v], th); return c.ground.at(x, z); };
  const g0 = Math.min(...r.map(([u, v]) => gr(u, v)));
  const h = f?.bh ?? 16, eave = h - 2.4;
  G.walls('cladding', r, g0 - 2, g0 + eave - 1.8, 0);
  G.walls('boxBlue', r, g0 + eave - 1.8, g0 + eave, 0);
  G.cap('roofBlue', r, g0 + eave, 1);
  const b = bbox(r);
  const longX = b.x1 - b.x0 > b.z1 - b.z0;
  const span = 26;
  const A = longX ? 0 : 1, B = 1 - A;
  const a0 = longX ? b.x0 : b.z0, a1 = longX ? b.x1 : b.z1;
  for (let a = a0, k = 0; a < a1 - 4; a += span, k++) {
    const lo = Math.max(a0, a), hi = Math.min(a1, a + span);
    const strip = clipHalf(clipHalf(r, A as 0 | 1, lo, true), A as 0 | 1, hi, false);
    if (strip.length < 3) continue;
    const sb = bbox(strip);
    const s0 = B === 0 ? sb.x0 : sb.z0, s1 = B === 0 ? sb.x1 : sb.z1;
    const mid = (lo + hi) / 2;
    const P = (along: number, across: number, y: number): V3 => (A === 0 ? [along, y, across] : [across, y, along]);
    const mat: MKey = k % 5 === 3 ? 'steel' : 'roofBlue';
    const yE = g0 + eave, yR = g0 + h;
    G.quad(mat, P(lo, s0, yE), P(mid, s0, yR), P(mid, s1, yR), P(lo, s1, yE), A === 0 ? [-1, 1, 0] : [0, 1, -1]);
    G.quad(mat, P(mid, s0, yR), P(hi, s0, yE), P(hi, s1, yE), P(mid, s1, yR), A === 0 ? [1, 1, 0] : [0, 1, 1]);
    for (const [sv, sg] of [[s0, -1], [s1, 1]] as V2[]) G.triF('cladding', P(lo, sv, yE), P(hi, sv, yE), P(mid, sv, yR), A === 0 ? [0, 0, sg] : [sg, 0, 0]);
  }
  // truck dock canopy on the side facing the road (the side whose outward normal points most to +z in the model)
  const s = Math.sign(area(r)) || 1;
  let bestE = -1, bestZ = -Infinity;
  for (let i = 0; i < r.length; i++) {
    const a = r[i], q = r[(i + 1) % r.length];
    const len = Math.hypot(q[0] - a[0], q[1] - a[1]);
    if (len < 60) continue;
    const n = outward(a, q, s);
    const nz = fromFrame(n, th)[1];
    if (nz > bestZ) { bestZ = nz; bestE = i; }
  }
  if (bestE >= 0) {
    const a = r[bestE], q = r[(bestE + 1) % r.length], n = outward(a, q, s);
    const dIn: V2 = [a[0] + n[0] * 4.5, a[1] + n[1] * 4.5], dOut: V2 = [q[0] + n[0] * 4.5, q[1] + n[1] * 4.5];
    G.beam('steel', [dIn[0], g0 + 6.2, dIn[1]], [dOut[0], g0 + 6.2, dOut[1]], 9, 0.4);
    const len = Math.hypot(q[0] - a[0], q[1] - a[1]);
    for (let t = 12; t < len - 6; t += 18) {
      const k = t / len;
      G.post('steel', lerp(a[0], q[0], k) + n[0] * 8.5, lerp(a[1], q[1], k) + n[1] * 8.5, g0 - 1, g0 + 6.0, 0.18, 0.18, 6);
      G.box('darkSteel', lerp(a[0], q[0], k) + n[0] * 0.2, g0 + 2.2, lerp(a[1], q[1], k) + n[1] * 0.2, 4.2, 4.4, 0.3, -Math.atan2(q[1] - a[1], q[0] - a[0]));
    }
  }
  G.build(g);
  c.group.add(g);
}

// ====================================================================================================== jet bridges

interface Bridge { id: string; pts: V2[]; /** building end and cab end (model frame) */ root: V2; cab: V2; dir: V2; term: 'T1' | 'T2' | 'T4' | 'T2B'; yF: number }

/**
 * The 18 mapped jet bridges, each on its line: a fixed rotunda on a column near the building end, the glazed
 * telescopic tunnel sloping down along the mapped segments, the cab with its bellows and the drive leg with wheels.
 */
function buildJetBridges(c: Ctx): Bridge[] {
  const out: Bridge[] = [];
  const G = c.G;
  const terms: ['T1' | 'T2' | 'T4' | 'T2B', V2[]][] = [];
  for (const k of ['T1', 'T2', 'T4', 'T2B'] as const) { const f = ringOf(c.kit.feature(c.lm, ID[k])); if (f) terms.push([k, f]); }
  for (const f of c.kit.features(c.lm, 'jet_bridge')) {
    const pts = f.line;
    if (!pts || pts.length < 2) continue;
    // building end: the end nearer a terminal outline
    const dist = (p: V2) => Math.min(...terms.map(([, r]) => ringDist(p, r, true)));
    const ordered = dist(pts[0]) <= dist(pts[pts.length - 1]) ? pts.slice() : pts.slice().reverse();
    const near = terms.reduce((a, t) => (ringDist(ordered[0], t[1], true) < ringDist(ordered[0], a[1], true) ? t : a), terms[0]);
    const term = near ? near[0] : 'T1';
    const [tu] = c.T(ordered[0]);
    const yA = c.apron(tu);
    // floor heights: the boarding level at the building, the door sill at the cab (higher at the wide-body stands)
    const yB = yA + 5.4, yC = yA + (term === 'T2' || term === 'T2B' ? 4.6 : 3.5);
    const glass: MKey = term === 'T1' ? 'glassGreen@0.4' : term === 'T4' ? 'glass@0.35' : 'glassBlue@0.4';
    // segment lengths
    const segs: { a: V2; b: V2; len: number }[] = [];
    for (let i = 0; i + 1 < ordered.length; i++) segs.push({ a: ordered[i], b: ordered[i + 1], len: Math.hypot(ordered[i + 1][0] - ordered[i][0], ordered[i + 1][1] - ordered[i][1]) });
    const total = segs.reduce((s, q) => s + q.len, 0);
    if (total < 6) continue;
    // the rotunda: at the end of a short first segment, else 3 m out along the first segment
    let rot: V2, rest: V2[];
    if (segs[0].len < 5 && segs.length > 1) { rot = segs[0].b; rest = ordered.slice(1); }
    else { const t = 3 / segs[0].len; rot = [lerp(segs[0].a[0], segs[0].b[0], t), lerp(segs[0].a[1], segs[0].b[1], t)]; rest = [rot, ...ordered.slice(1)]; }
    const gR = c.ground.at(rot[0], rot[1]);
    G.post('concrete', rot[0], rot[1], gR - 1.5, yB - 0.6, 0.55, 0.55, 8);
    G.post('cladding', rot[0], rot[1], yB - 0.6, yB + 3.4, 2.2, 2.2, 10);
    G.post('steel', rot[0], rot[1], yB + 3.4, yB + 3.6, 2.3, 2.0, 10);
    // the short fixed link into the building
    G.beam('cladding', [ordered[0][0], yB + 1.4, ordered[0][1]], [rot[0], yB + 1.4, rot[1]], 2.6, 3.2);
    // the tunnel: from the rotunda along the rest, its floor sloping from yB to yC
    let acc = 0;
    const restLen = rest.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - rest[i - 1][0], p[1] - rest[i - 1][1]) : 0), 0) || 1;
    const lastShort = rest.length > 2 && Math.hypot(rest[rest.length - 1][0] - rest[rest.length - 2][0], rest[rest.length - 1][1] - rest[rest.length - 2][1]) < 9;
    for (let i = 0; i + 1 < rest.length; i++) {
      const a = rest[i], b = rest[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ya = lerp(yB, yC, acc / restLen), yb = lerp(yB, yC, (acc + l) / restLen);
      acc += l;
      const cabSeg = lastShort && i === rest.length - 2;
      const w = cabSeg ? 3.4 : 3.0;
      G.beam('cladding', [a[0], ya + 1.45, a[1]], [b[0], yb + 1.45, b[1]], w, 2.9);
      G.beam(glass, [a[0], ya + 1.6, a[1]], [b[0], yb + 1.6, b[1]], w + 0.12, 1.5);
      G.beam('steel', [a[0], ya + 3.0, a[1]], [b[0], yb + 3.0, b[1]], w + 0.2, 0.2);
    }
    // the cab and bellows at the end, turned along the last segment
    const pA = rest[rest.length - 2], pB = rest[rest.length - 1];
    const dx = pB[0] - pA[0], dz = pB[1] - pA[1], dl = Math.hypot(dx, dz) || 1;
    const ux = dx / dl, uz = dz / dl;
    G.beam('cladding', [pB[0] - ux * 1.6, yC + 1.6, pB[1] - uz * 1.6], [pB[0] + ux * 1.4, yC + 1.6, pB[1] + uz * 1.4], 3.6, 3.2);
    G.beam('black', [pB[0] + ux * 1.4, yC + 1.5, pB[1] + uz * 1.4], [pB[0] + ux * 2.4, yC + 1.5, pB[1] + uz * 2.4], 3.0, 2.8);
    // drive leg at two thirds of the tunnel, with a bogie
    const legT = 0.68 * restLen;
    let s = 0, legP: V2 = pB;
    for (let i = 0; i + 1 < rest.length; i++) {
      const l = Math.hypot(rest[i + 1][0] - rest[i][0], rest[i + 1][1] - rest[i][1]);
      if (s + l >= legT) { const t = (legT - s) / l; legP = [lerp(rest[i][0], rest[i + 1][0], t), lerp(rest[i][1], rest[i + 1][1], t)]; break; }
      s += l;
    }
    const yL = lerp(yB, yC, 0.68), gL = c.ground.at(legP[0], legP[1]);
    const px = -uz, pz = ux;
    for (const sg of [-1, 1]) G.post('darkSteel', legP[0] + px * sg * 1.0, legP[1] + pz * sg * 1.0, gL + 0.6, yL, 0.18, 0.18, 6);
    G.box('black', legP[0], gL + 0.5, legP[1], 2.6, 1.0, 1.4, -Math.atan2(pz, px));
    out.push({ id: f.id, pts: ordered, root: ordered[0], cab: pB, dir: [ux, uz], term, yF: yC });
  }
  return out;
}

// ====================================================================================================== aircraft

type Stand = { id: string; ref: string; p: V2; y: number };

/**
 * Parked aircraft, illustrated: at contact stands they dock nose-in with their forward left door at the end of the
 * mapped bridge; at remote bays the nose is on the mapped point, facing the nearest apron edge. Narrow bodies at
 * most stands, wide bodies at the international terminal's double-bridge stands and on the wide-body apron, ATR 72s
 * at remote domestic bays, freighters on the cargo apron; some stands left empty.
 */
function buildAircraft(c: Ctx, bridges: Bridge[]): V3[] {
  const I = c.I;
  const units: Record<PlaneKind, PlaneUnit> = { a320: plane(c.kit, 'a320'), a321: plane(c.kit, 'a321'), b77w: plane(c.kit, 'b77w'), at72: plane(c.kit, 'at72') };
  const tails: Record<PlaneKind, MatName[]> = {
    a320: ['busBlue', 'red', 'paintOrange', 'boxBlue'], a321: ['busBlue', 'red', 'paintMaroon'],
    b77w: ['red', 'paintMaroon', 'boxBlue', 'copper'], at72: ['busBlue', 'paintOrange'],
  };
  for (const [k, u] of Object.entries(units) as [PlaneKind, PlaneUnit][]) {
    I.unit(`${k}:body`, u.body, 'white');
    I.unit(`${k}:dark`, u.dark, 'black');
    I.unit(`${k}:cabin`, u.cabin, 'windowLit', false);
    tails[k].forEach((m, i) => I.unit(`${k}:tail${i}`, i ? u.tail.clone() : u.tail, m));
  }
  for (const k of ['tug', 'bus', 'fuel', 'cart'] as const) for (const { m, geo } of vehicle(c.kit, k)) I.unit(`veh:${k}:${m}`, geo, m);
  const vehKeys: Record<string, string[]> = {};
  for (const k of ['tug', 'bus', 'fuel', 'cart']) vehKeys[k] = ['paintYellow', 'black', 'busWhite', 'darkGlass', 'busBlue', 'darkSteel', 'boxGrey'].map((m) => `veh:${k}:${m}`).filter((key) => I.has(key));
  const putVeh = (k: string, x: number, y: number, z: number, yaw: number) => { for (const key of vehKeys[k]) I.at(key, x, y, z, yaw); };

  const put = (kind: PlaneKind, x: number, y: number, z: number, fx: number, fz: number, tail: number, windows = true) => {
    const yaw = yawOf(fx, fz);
    I.at(`${kind}:body`, x, y, z, yaw);
    I.at(`${kind}:dark`, x, y, z, yaw);
    if (windows) I.at(`${kind}:cabin`, x, y, z, yaw);
    I.at(`${kind}:tail${tail % tails[kind].length}`, x, y, z, yaw);
  };
  const stands: Stand[] = c.kit.features(c.lm, 'gate').filter((f) => f.pt).map((f) => ({
    id: f.id, ref: f.t?.ref ?? f.n ?? '', p: f.pt as V2, y: (f.y ?? c.lm.ground) - c.lm.ground,
  }));
  const aprons = c.kit.features(c.lm, 'apron').filter((f) => f.ring && f.ring.length > 2);
  // contact stands: the stand point nearest each bridge's cab end (boarding gate refs like 101A are not stands)
  const isStand = (s: Stand) => !/^1\d\d[AB]$/.test(s.ref);
  const byStand = new Map<string, Bridge[]>();
  for (const b of bridges) {
    let best: Stand | undefined, bd = 45;
    for (const s of stands) { if (!isStand(s)) continue; const d = Math.hypot(s.p[0] - b.cab[0], s.p[1] - b.cab[1]); if (d < bd) { bd = d; best = s; } }
    if (best) { const l = byStand.get(best.id) ?? []; l.push(b); byStand.set(best.id, l); }
  }
  const vDir = fromFrame([0, 1], c.th), uDir = fromFrame([1, 0], c.th);
  let placed = 0;
  const used: V3[] = [];
  for (const s of stands) {
    if (!isStand(s)) continue;
    const rnd = rng(Math.floor(hash01(s.id) * 1e6) + 7);
    const ref = s.ref, num = Number((ref.match(/\d+/) ?? ['0'])[0]);
    const brs = byStand.get(s.id);
    if (brs && brs.length) {
      // contact stand
      const t2 = brs[0].term === 'T2' || brs[0].term === 'T2B';
      if (rnd() > (t2 ? 0.86 : 0.8)) continue;
      const kind: PlaneKind = t2 && brs.length >= 2 ? (rnd() < 0.75 ? 'b77w' : 'a321') : rnd() < 0.7 ? 'a320' : 'a321';
      const u = units[kind];
      // the forward bridge: the cab nearest the building along the stand axis
      const lead = brs.reduce((a, b) => (c.T(b.cab)[1] > c.T(a.cab)[1] ? b : a), brs[0]);
      const f = vDir, left = uDir; // nose towards the terminal, doors on the left facing +u
      const door: V2 = [lead.cab[0] - left[0] * (u.r + 0.5), lead.cab[1] - left[1] * (u.r + 0.5)];
      const ox = door[0] - f[0] * u.doors[0], oz = door[1] - f[1] * u.doors[0];
      if (Math.hypot(ox - s.p[0], oz - s.p[1]) > 40) continue;
      const y = c.ground.at(ox, oz) + 0.02;
      put(kind, ox, y, oz, f[0], f[1], Math.floor(rnd() * 8));
      used.push([ox, oz, u.span]);
      placed++;
      if (rnd() < 0.75) putVeh('tug', ox + f[0] * (u.nose + 5), y, oz + f[1] * (u.nose + 5), yawOf(-f[0], -f[1]));
      if (rnd() < 0.5) putVeh('fuel', ox - f[0] * 3 - left[0] * (u.span * 0.32), y, oz - f[1] * 3 - left[1] * (u.span * 0.32), yawOf(f[0], f[1]));
      if (rnd() < 0.6) putVeh('cart', ox - f[0] * (u.L * 0.22) - left[0] * (u.r + 4.5), y, oz - f[1] * (u.L * 0.22) - left[1] * (u.r + 4.5), yawOf(f[0], f[1]));
      continue;
    }
    // remote bays
    if (/^T\d$/.test(ref)) continue;
    const ap = aprons.find((a) => inside(s.p, a.ring!)) ?? aprons.reduce((a, q) => (ringDist(s.p, q.ring!) < ringDist(s.p, a.ring!) ? q : a), aprons[0]);
    if (!ap) continue;
    const cargo = /^Bay \d$|^Bay 10$/.test(ref);
    const wide = num >= 93 && num <= 104;
    const occ = cargo ? 0.55 : num >= 61 && num <= 68 ? 0.4 : 0.6;
    if (rnd() > occ) continue;
    let kind: PlaneKind;
    const q = rnd();
    if (cargo) kind = q < 0.4 ? 'b77w' : 'a321';
    else if (wide) kind = q < 0.45 ? 'b77w' : q < 0.8 ? 'a320' : 'a321';
    else if (num >= 61 && num <= 68) kind = q < 0.6 ? 'at72' : 'a320';
    else kind = q < 0.5 ? 'a320' : q < 0.78 ? 'at72' : 'a321';
    // nose to the nearest apron edge, snapped to the apron's own grid
    const ar = ap.ring!;
    let bd = Infinity, n: V2 = [1, 0];
    for (let i = 0; i < ar.length; i++) {
      const a = ar[i], b = ar[(i + 1) % ar.length];
      const d = segDist(s.p, a, b);
      if (d < bd && Math.hypot(b[0] - a[0], b[1] - a[1]) > 25) {
        bd = d;
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const nn: V2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
        const mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        n = (mid[0] - s.p[0]) * nn[0] + (mid[1] - s.p[1]) * nn[1] > 0 ? nn : [-nn[0], -nn[1]];
      }
    }
    const u = units[kind];
    // the mapped bay point is the nose position (as the satellite view shows on aprons II and A): the body stands
    // behind it, the nose 1.5 m past the point unless that would cross the apron edge; wings clear of neighbours
    const ahead = Math.min(1.5, bd - 2);
    const ox = s.p[0] - n[0] * (u.nose - ahead), oz = s.p[1] - n[1] * (u.nose - ahead);
    if (used.some((p) => Math.hypot(p[0] - ox, p[1] - oz) < (u.span + p[2]) * 0.5 + 6)) continue;
    put(kind, ox, s.y + 0.02, oz, n[0], n[1], Math.floor(rnd() * 8), !cargo);
    used.push([ox, oz, u.span]);
    placed++;
    const left: V2 = [n[1], -n[0]];
    if (!cargo && rnd() < 0.45) putVeh('bus', ox + n[0] * (u.nose - 10) + left[0] * (u.r + 7), s.y, oz + n[1] * (u.nose - 10) + left[1] * (u.r + 7), yawOf(n[0], n[1]));
    if (rnd() < 0.35) putVeh('cart', ox - n[0] * (u.L * 0.25) - left[0] * (u.r + 4), s.y, oz - n[1] * (u.L * 0.25) - left[1] * (u.r + 4), yawOf(-n[0], -n[1]));
  }
  return used;
}

// ====================================================================================================== runways

/** A runway: its mapped parts joined into one centre line, with both designated ends. */
interface Runway {
  ref: string; tot: number;
  /** point and unit direction at arc length s along the joined centre line */
  at: (s: number) => { p: V2; d: V2 };
  /** arc length of the closest point on the centre line */
  sAt: (q: V2) => number;
  /** each designator's paved end (s), the inward sign along s, and its threshold displacement */
  ends: { des: string; s: number; sign: number; disp: number }[];
}

/** Displaced thresholds from the AIP: runway 12 by 2,559 ft (780 m). The mapped line runs on to the paved end over the Adyar. */
const DISPLACED: Record<string, number> = { '12': 780 };

function runways(c: Ctx): Runway[] {
  const byRef = new Map<string, V2[][]>();
  for (const f of c.kit.features(c.lm, 'runway')) {
    if (!f.line || f.line.length < 2) continue;
    const k = f.t?.ref ?? f.id;
    const l = byRef.get(k) ?? [];
    l.push(f.line.slice());
    byRef.set(k, l);
  }
  // compass directions in the model frame, to tell a runway's ends apart by their designators
  const east = c.kit.toLocal(c.lm, c.lm.x + 1, c.lm.z), north = c.kit.toLocal(c.lm, c.lm.x, c.lm.z - 1);
  const heading = (deg: number): V2 => {
    const r = (deg * Math.PI) / 180;
    return [Math.sin(r) * east[0] + Math.cos(r) * north[0], Math.sin(r) * east[1] + Math.cos(r) * north[1]];
  };
  const out: Runway[] = [];
  for (const [ref, parts] of byRef) {
    let line = parts.shift()!;
    while (parts.length) {
      let joined = false;
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const e = line[line.length - 1], s = line[0];
        const close = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 3;
        if (close(e, p[0])) line = [...line, ...p.slice(1)];
        else if (close(e, p[p.length - 1])) line = [...line, ...p.slice(0, -1).reverse()];
        else if (close(s, p[p.length - 1])) line = [...p.slice(0, -1), ...line];
        else if (close(s, p[0])) line = [...p.slice(1).reverse(), ...line];
        else continue;
        parts.splice(i, 1); joined = true; break;
      }
      if (!joined) break;
    }
    const segs: { a: V2; b: V2; l: number; s: number }[] = [];
    let tot = 0;
    for (let i = 0; i + 1 < line.length; i++) {
      const l = Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
      if (l > 1e-3) { segs.push({ a: line[i], b: line[i + 1], l, s: tot }); tot += l; }
    }
    if (!segs.length) continue;
    const at = (s: number): { p: V2; d: V2 } => {
      const sg = segs.find((q) => s <= q.s + q.l) ?? segs[segs.length - 1];
      const t = (s - sg.s) / sg.l;
      return { p: [lerp(sg.a[0], sg.b[0], t), lerp(sg.a[1], sg.b[1], t)], d: [(sg.b[0] - sg.a[0]) / sg.l, (sg.b[1] - sg.a[1]) / sg.l] };
    };
    const sAt = (q: V2) => {
      let best = Infinity, bs = 0;
      for (const sg of segs) {
        const dx = sg.b[0] - sg.a[0], dz = sg.b[1] - sg.a[1];
        const t = clamp(((q[0] - sg.a[0]) * dx + (q[1] - sg.a[1]) * dz) / (sg.l * sg.l));
        const d = Math.hypot(q[0] - sg.a[0] - dx * t, q[1] - sg.a[1] - dz * t);
        if (d < best) { best = d; bs = sg.s + t * sg.l; }
      }
      return bs;
    };
    const des = ref.split('/');
    const e0 = at(0).p, e1 = at(tot).p;
    const ends: Runway['ends'] = [];
    if (des.length === 2 && /^\d{1,2}[LCR]?$/.test(des[0])) {
      const hd = heading(parseInt(des[0], 10) * 10);
      const startIsD0 = (e1[0] - e0[0]) * hd[0] + (e1[1] - e0[1]) * hd[1] > 0;
      ends.push({ des: des[0], s: startIsD0 ? 0 : tot, sign: startIsD0 ? 1 : -1, disp: DISPLACED[des[0]] ?? 0 });
      ends.push({ des: des[1], s: startIsD0 ? tot : 0, sign: startIsD0 ? -1 : 1, disp: DISPLACED[des[1]] ?? 0 });
    } else {
      ends.push({ des: '', s: 0, sign: 1, disp: 0 }, { des: '', s: tot, sign: -1, disp: 0 });
    }
    out.push({ ref, tot, at, sAt, ends });
  }
  return out;
}

// ====================================================================================================== Adyar runway bridge

/**
 * The runway bridge over the Adyar: the deck outline w535357231 (mapped as an apron with man_made=bridge, about 200 m
 * along the runway and 460 m along the river) carrying runway 12/30 (its bridge part w1064827589) and taxiway N. A
 * concrete deck at runway level, the level of the ground where the runway leaves it on either side, with the runway
 * and the taxiway in asphalt. Painted as on the satellite view: runway 12's displaced threshold bar, its piano keys,
 * designation and first touchdown stripes, the arrow before the threshold, and the yellow closed-area crosses on the
 * spare deck. Parapets along the two river faces; piers under them reach down to the river bed. Returns the deck
 * height (relative to lm.ground) at a model-frame point on the deck, for the lights.
 */
function buildBridge(c: Ctx, rws: Runway[]): ((x: number, z: number) => number | null) | null {
  const plat = c.kit.features(c.lm, (f) => f.k === 'apron' && f.t?.man_made === 'bridge')[0];
  const rb = c.kit.features(c.lm, (f) => f.k === 'runway' && f.t?.bridge === 'yes')[0];
  if (!plat?.ring || plat.ring.length < 3 || !rb?.line || rb.line.length < 2) return null;
  const A = rb.line[0], B = rb.line[rb.line.length - 1];
  // the bridge frame: +x along the runway's bridge part, z across it (along the river)
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const ring = plat.ring.map((p) => toFrame(p, ang));
  const a = toFrame(A, ang), b = toFrame(B, ang);
  const zR = (a[1] + b[1]) / 2;
  const gr = (x: number, z: number) => { const [mx, mz] = fromFrame([x, z], ang); return c.ground.at(mx, mz); };
  const pb = bbox(ring);
  const xs0 = crossings(ring, 1, zR);
  const xL = xs0.length >= 2 ? xs0[0] : Math.min(a[0], b[0]), xH = xs0.length >= 2 ? xs0[xs0.length - 1] : Math.max(a[0], b[0]);
  // runway level: the ground 12 m beyond the deck where the runway leaves it on either side
  const gL = gr(xL - 12, zR), gH = gr(xH + 12, zR);
  const H = (x: number, z: number) => Math.max(lerp(gL, gH, clamp((x - xL) / (xH - xL || 1))), gr(x, z) + 0.05) + 0.32;
  const G = new Geo(c.kit);
  const grp = new THREE.Group();
  grp.name = 'adyar-bridge';
  grp.rotation.y = -ang;
  // taxiway N: parallel to the runway, 200 m off its centre line on the side facing the aerodrome (measured from OSM
  // way w535357162, which the record does not carry), 23 m wide
  const mid: V2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const nB = fromFrame([0, 1], ang);
  const side = (0 - mid[0]) * nB[0] + (0 - mid[1]) * nB[1] > 0 ? 1 : -1;
  const zT = zR + side * 200;
  // the deck top in bands across the river: concrete, runway asphalt, concrete, taxiway asphalt, concrete
  const cuts = [pb.z0 - 1, zR - 22.5, zR + 22.5, zT - 11.5, zT + 11.5, pb.z1 + 1].sort((p, q) => p - q);
  const xsB: number[] = [], zsB: number[] = [];
  for (let x = pb.x0 + 30; x < pb.x1; x += 30) xsB.push(x);
  for (let z = pb.z0 + 30; z < pb.z1; z += 30) zsB.push(z);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const z0 = cuts[i], z1 = cuts[i + 1];
    if (z1 - z0 < 0.5) continue;
    const band = clipBox(ring, -1e9, 1e9, z0, z1);
    if (band.length < 3) continue;
    const zm = (z0 + z1) / 2;
    const asphalt = Math.abs(zm - zR) < 22.5 || Math.abs(zm - zT) < 11.5;
    drape(G, band, H, xsB, zsB, { top: asphalt ? 'tarmac' : 'concrete' });
  }
  // fascia round the deck (1 m precast girders under the slab, about 1.4 m deep) and parapets along the two river faces
  // (the edges that run with the runway)
  const DEPTH = 1.4;
  G.walls('concrete', ring, (p) => H(p[0], p[1]) - DEPTH, (p) => H(p[0], p[1]) + 0.02, 30);
  for (let i = 0; i < ring.length; i++) {
    const p = ring[i], q = ring[(i + 1) % ring.length];
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (len < 6 || Math.abs(q[1] - p[1]) > 0.3 * Math.abs(q[0] - p[0])) continue;
    const s = Math.sign(area(ring)) || 1, n = outward(p, q, s);
    const k = Math.max(1, Math.ceil(len / 40));
    for (let j = 0; j < k; j++) {
      const u0 = j / k, u1 = (j + 1) / k;
      const P: V2 = [lerp(p[0], q[0], u0) - n[0] * 0.3, lerp(p[1], q[1], u0) - n[1] * 0.3];
      const Q: V2 = [lerp(p[0], q[0], u1) - n[0] * 0.3, lerp(p[1], q[1], u1) - n[1] * 0.3];
      G.beam('offwhite', [P[0], H(P[0], P[1]) + 0.55, P[1]], [Q[0], H(Q[0], Q[1]) + 0.55, Q[1]], 0.4, 1.1);
    }
  }
  // piers: the real deck stands on 477 pillars in a 20 m by 10 m grid, lines every 20 m across the river (the girders
  // span 19.1 m between them) and a pillar every 10 m along each line; the first three from each river face are built,
  // down to the river bed (the city's terrain puts the water at runway level here, so today they stay under it)
  const yBed = Math.min(...ring.map(([x, z]) => gr(x, z))) - 9;
  for (let x = xL + 20; x < xH - 10; x += 20) {
    const zs = crossings(ring, 0, x);
    if (zs.length < 2) continue;
    const z0 = zs[0], z1 = zs[zs.length - 1];
    for (let k = 0; k < 3; k++) for (const z of [z0 + 5 + k * 10, z1 - 5 - k * 10]) G.post('concrete', x, z, yBed, H(x, z) - DEPTH, 0.6, 0.6, 8, true);
  }
  // the markings, mapped from arc length on runway 12/30 to x along the deck
  const R = rws.find((r) => r.ref === rb.t?.ref);
  const end12 = R?.ends.find((e) => e.disp > 0);
  if (R && end12) {
    const sA = R.sAt(A), sB = R.sAt(B);
    const xOf = (s: number) => a[0] + ((s - sA) / (sB - sA || 1)) * (b[0] - a[0]);
    const land = end12.sign, sThr = end12.s + land * end12.disp;
    // the pilot's right, landing on 12, in the bridge frame
    const f = R.at(sThr).d, fl: V2 = [f[0] * land, f[1] * land];
    const rB = toFrame([-fl[1], fl[0]], ang)[1] > 0 ? 1 : -1;
    const lo = Math.min(xL, xH) + 0.5, hi = Math.max(xL, xH) - 0.5;
    const paint = (m: MKey, s0: number, s1: number, l0: number, l1: number) => {
      const x0 = clamp(Math.min(xOf(s0), xOf(s1)), lo, hi), x1 = clamp(Math.max(xOf(s0), xOf(s1)), lo, hi);
      if (x1 - x0 < 0.05) return;
      const z0 = zR + rB * l0, z1 = zR + rB * l1;
      const y0 = H(x0, (z0 + z1) / 2) + 0.12, y1 = H(x1, (z0 + z1) / 2) + 0.12;
      G.quad(m, [x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1], [0, 1, 0]);
    };
    const sIn = (d: number) => sThr + land * d;
    // threshold bar and piano keys (12 stripes for a 45 m runway)
    paint('marking', sIn(-0.9), sIn(0.9), -22.5, 22.5);
    for (const cz of [2.7, 6.3, 9.9, 13.5, 17.1, 20.7]) for (const sg of [-1, 1]) paint('marking', sIn(6), sIn(36), sg * cz - 0.9, sg * cz + 0.9);
    // designation 12: digits 9 m long and 3 m wide, the top towards the landing direction
    const digit = (segs: [number, number, number, number][], l0: number) => {
      for (const [h0, h1, w0, w1] of segs) paint('marking', sIn(48 + h0), sIn(48 + h1), l0 + w0, l0 + w1);
    };
    digit([[0, 9, 1.05, 1.95]], -4.4);
    digit([[8.1, 9, 0, 3], [4.5, 9, 2.1, 3], [4.05, 4.95, 0, 3], [0, 4.5, 0, 0.9], [0, 0.9, 0, 3]], 1.4);
    // the first touchdown zone stripes, 150 m past the threshold
    for (const cz of [9.9, 13.2, 16.5]) for (const sg of [-1, 1]) paint('marking', sIn(150), sIn(172.5), sg * cz - 0.9, sg * cz + 0.9);
    // before the threshold: an arrow along the centre line pointing to it
    paint('marking', sIn(-19), sIn(-8.5), -0.45, 0.45);
    const tip = xOf(sIn(-5)), back = xOf(sIn(-13));
    for (const sg of [-1, 1]) {
      const zt = zR, zb = zR + rB * sg * 4.2;
      const y = H(tip, zR) + 0.12;
      const dx = back - tip, dz = zb - zt, l = Math.hypot(dx, dz) || 1, wx = (-dz / l) * 0.45, wz = (dx / l) * 0.45;
      G.quad('marking', [tip - wx, y, zt - wz], [back - wx, y, zb - wz], [back + wx, y, zb + wz], [tip + wx, y, zt + wz], [0, 1, 0]);
    }
    // the closed-area crosses on the spare deck either side of the runway
    for (const t of [0.37, 0.57, 0.77]) {
      const s = sA + (sB - sA) * (land * (sB - sA) > 0 ? t : 1 - t);
      const xc = xOf(s);
      for (const sg of [-1, 1]) {
        const zc = zR + sg * 54, y = H(xc, zc) + 0.12;
        for (const k of [-1, 1]) {
          const dx = 4.6, dz = 4.6 * k, wx = -0.57 * k, wz = 0.57;
          G.quad('paintYellow', [xc - dx - wx, y, zc - dz - wz], [xc + dx - wx, y, zc + dz - wz], [xc + dx + wx, y, zc + dz + wz], [xc - dx + wx, y, zc - dz + wz], [0, 1, 0]);
        }
      }
    }
  }
  G.build(grp);
  c.group.add(grp);
  return (x: number, z: number) => {
    if (!inside([x, z], plat.ring!)) return null;
    const p = toFrame([x, z], ang);
    return H(p[0], p[1]);
  };
}

// ====================================================================================================== lights

/**
 * Lights, illustrated on the mapped centre lines and aprons: white runway edge lights every 60 m 24 m either side (red
 * before a displaced threshold), green threshold bars (with wing bars at a displaced one), red end bars just beyond
 * the paved ends, PAPI units 300 m past each threshold on the left (the inner two red, the outer two white, as on the
 * glide path), white approach bars every 30 m out to 900 m (07, 25) or 420 m (12, 30) where they fall inside the
 * aerodrome fence, and flush ones over runway 12's displaced length; blue edge lights round the mapped aprons (the
 * record carries no taxiway lines) and along taxiway N on the bridge; apron floodlight masts.
 */
function buildLights(c: Ctx, parked: V3[], rws: Runway[], deckAt: ((x: number, z: number) => number | null) | null) {
  const I = c.I;
  // light heads about three times their real size, as the city's street lamps, so they read as points at night
  const head = (w: number) => new THREE.BoxGeometry(w, 2.6, w).translate(0, -0.55, 0);
  I.unit('edge', head(1.4), 'floodlight', false);
  I.unit('edgeRed', head(1.4), 'aviationRed', false);
  I.unit('thr', head(1.5), 'lampGreen', false);
  I.unit('twy', head(1.2), 'lampBlue', false);
  I.unit('papiW', new THREE.BoxGeometry(1.0, 1.0, 1.8).translate(0, 0.2, 0), 'floodlight', false);
  I.unit('papiR', new THREE.BoxGeometry(1.0, 1.0, 1.8).translate(0, 0.2, 0), 'aviationRed', false);
  I.unit('bar', new THREE.BoxGeometry(0.35, 0.35, 4.2).translate(0, 0.17, 0), 'floodlight', false);
  I.unit('stick', new THREE.CylinderGeometry(0.07, 0.09, 1, 5).translate(0, 0.5, 0), 'darkSteel', false);
  const fence = c.kit.ringLocal(c.lm);
  const surf = (x: number, z: number) => deckAt?.(x, z) ?? c.ground.at(x, z);
  const lamp = (key: string, x: number, z: number, yaw = 0) => I.at(key, x, surf(x, z), z, yaw);
  for (const R of rws) {
    const { at, tot } = R;
    // edge lights; before a displaced threshold they show red towards the approach
    const pre = R.ends.filter((e) => e.disp > 0).map((e) => [Math.min(e.s, e.s + e.sign * e.disp), Math.max(e.s, e.s + e.sign * e.disp)]);
    const n = Math.floor(tot / 60);
    for (let k = 0; k <= n; k++) {
      const s = (k / n) * tot, { p, d } = at(s);
      const red = pre.some(([s0, s1]) => s > s0 + 1 && s < s1 - 1);
      for (const sg of [-1, 1]) lamp(red ? 'edgeRed' : 'edge', p[0] - d[1] * 24 * sg, p[1] + d[0] * 24 * sg);
    }
    const long = tot > 3000;
    for (const e of R.ends) {
      const sThr = e.s + e.sign * e.disp;
      // red end bar 2 m beyond the paved end
      {
        const { p, d } = at(e.s), yaw = yawOf(d[0], d[1]);
        for (let k = -5; k <= 5; k++) lamp('edgeRed', p[0] - d[1] * k * 4 - d[0] * e.sign * 2, p[1] + d[0] * k * 4 - d[1] * e.sign * 2, yaw);
      }
      // green threshold bar 1 m inside the threshold, with wing bars beyond the edges where it is displaced
      {
        const { p, d } = at(sThr), yaw = yawOf(d[0], d[1]);
        for (let k = -5; k <= 5; k++) lamp('thr', p[0] - d[1] * k * 4 + d[0] * e.sign, p[1] + d[0] * k * 4 + d[1] * e.sign, yaw);
        if (e.disp) for (const sg of [-1, 1]) for (let k = 1; k <= 5; k++) { const o = 24 + k * 3; lamp('thr', p[0] - d[1] * o * sg, p[1] + d[0] * o * sg, yaw); }
      }
      // PAPI on the pilot's left, 300 m past the threshold
      {
        const { p, d } = at(sThr + e.sign * 300);
        const f: V2 = [d[0] * e.sign, d[1] * e.sign], left: V2 = [f[1], -f[0]];
        for (let k = 0; k < 4; k++) { const o = 37.5 + k * 9; lamp(k < 2 ? 'papiR' : 'papiW', p[0] + left[0] * o, p[1] + left[1] * o, yawOf(f[0], f[1])); }
      }
      // approach lights: flush bars over a displaced length, then bars on posts out from the paved end
      {
        const yaw = yawOf(at(e.s).d[0], at(e.s).d[1]);
        for (let s = 30; s < e.disp - 5; s += 30) {
          const { p } = at(sThr - e.sign * s);
          I.at('bar', p[0], surf(p[0], p[1]) - 0.1, p[1], yaw);
        }
        const { p, d } = at(e.s);
        const reach = long ? 900 : 420;
        for (let s = 30; s <= reach; s += 30) {
          const x = p[0] - d[0] * e.sign * s, z = p[1] - d[1] * e.sign * s;
          if (!inside([x, z], fence)) continue;
          const g = c.ground.at(x, z), hPost = 1.2 + s * 0.004;
          I.at('stick', x, g - 1.5, z, 0, 2.5, hPost + 1.5, 2.5);
          I.at('bar', x, g + hPost, z, yaw);
          if (s === 300) for (const k of [-3, -2, -1, 1, 2, 3]) I.at('bar', x - d[1] * k * 4.4, g + hPost, z + d[0] * k * 4.4, yaw);
        }
      }
    }
  }
  // blue edge lights every 50 m round the mapped aprons, except along the terminals, the T3 site and the cargo shed
  const blocked = (['T1', 'T2', 'T2B', 'T4', 'T3', 'CARGO'] as const).map((k) => ringOf(c.kit.feature(c.lm, ID[k]))).filter((r): r is V2[] => !!r);
  for (const f of c.kit.features(c.lm, 'apron')) {
    if (!f.ring || f.ring.length < 3 || f.t?.man_made === 'bridge') continue;
    const r = f.ring;
    // one light every 50 m of the outline, and one at every corner sharper than 35 degrees
    const put = (x: number, z: number) => { if (!blocked.some((b) => ringDist([x, z], b, true) < 22)) lamp('twy', x, z); };
    let carry = 0;
    for (let i = 0; i < r.length; i++) {
      const o = r[(i - 1 + r.length) % r.length], p = r[i], q = r[(i + 1) % r.length];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const a0 = Math.atan2(p[1] - o[1], p[0] - o[0]), a1 = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const turn = Math.abs(((a1 - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      if (turn > 0.61) { put(p[0], p[1]); carry = 0; }
      for (let t = 50 - carry; t < len; t += 50) put(lerp(p[0], q[0], t / len), lerp(p[1], q[1], t / len));
      carry = (carry + len) % 50;
    }
  }
  // and along both edges of taxiway N on the bridge deck
  const plat = c.kit.features(c.lm, (f) => f.k === 'apron' && f.t?.man_made === 'bridge')[0];
  const rb = c.kit.features(c.lm, (f) => f.k === 'runway' && f.t?.bridge === 'yes')[0];
  if (deckAt && plat?.ring && rb?.line && rb.line.length >= 2) {
    const A = rb.line[0], B = rb.line[rb.line.length - 1];
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u: V2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n: V2 = [-u[1], u[0]];
    const mid: V2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const side = -mid[0] * n[0] - mid[1] * n[1] > 0 ? 1 : -1;
    for (const o of [200 - 13, 200 + 13]) {
      for (let t = -150; t <= 150; t += 30) {
        const x = mid[0] + u[0] * t + n[0] * side * o, z = mid[1] + u[1] * t + n[1] * side * o;
        if (deckAt(x, z) !== null) lamp('twy', x, z);
      }
    }
  }
  // apron floodlight masts, between the remote bays and behind the contact stands of the terminal apron
  const IT = c.IT;
  IT.unit('mast', new THREE.CylinderGeometry(0.28, 0.55, 1, 8).translate(0, 0.5, 0), 'steel');
  IT.unit('mastHead', new THREE.BoxGeometry(4.2, 1.5, 1.0), 'floodlight', false);
  const t4 = c.rings.T4 ? bbox(c.rings.T4) : null, t1 = c.rings.T1 ? bbox(c.rings.T1) : null;
  if (t4 && t1 && c.rings.T2) {
    const vA = airLine(c.rings.T2);
    // candidates every 15 m on two lines along the apron; keep those clear of every parked aircraft, 90 m apart
    for (const v of [vA - 72, vA - 158]) {
      let last = -Infinity;
      for (let u = t4.x0 + 10; u < t1.x1 + 10; u += 15) {
        if (u - last < 90) continue;
        const [x, z] = c.M([u, v]);
        if (parked.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] * 0.55 + 8)) continue;
        const g = c.gT(u, v);
        IT.at('mast', u, g - 1, v, 0, 1, 29, 1);
        IT.at('mastHead', u, g + 28.6, v, 0);
        last = u;
      }
    }
  }
}

function buildWindsocks(c: Ctx) {
  const G = c.G;
  for (const f of c.kit.features(c.lm, 'windsock')) {
    if (!f.pt) continue;
    const [x, z] = f.pt;
    const g = (f.y ?? c.lm.ground) - c.lm.ground;
    G.box('concrete', x, g + 0.1, z, 3, 0.4, 3);
    G.post('white', x, z, g - 1, g + 6.4, 0.12, 0.09, 6);
    G.box('lamp', x, g + 6.6, z, 0.35, 0.35, 0.35);
    // the sock streams towards the south west (north-east monsoon wind in November): five bands, orange and white
    const dir = new THREE.Vector3(-0.7, -0.08, 0.7).normalize();
    const n = 5, L = 3.6;
    for (let k = 0; k < n; k++) {
      const r0 = lerp(0.45, 0.22, k / n), r1 = lerp(0.45, 0.22, (k + 1) / n);
      const g0 = new THREE.CylinderGeometry(r1, r0, L / n, 8, 1, true);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const mid = new THREE.Vector3(x, g + 6.0, z).addScaledVector(dir, (k + 0.5) * (L / n) + 0.3);
      const mtx = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
      G.add(k % 2 ? 'white' : 'paintOrange', g0, mtx);
      // inside, seen through the open mouth
      const g1 = g0.clone().scale(0.98, 1, 0.98);
      const idx = g1.index;
      if (idx) { const a = idx.array as Uint16Array | Uint32Array; for (let i = 0; i < a.length; i += 3) { const t = a[i]; a[i] = a[i + 1]; a[i + 1] = t; } }
      G.add(k % 2 ? 'white' : 'paintOrange', g1, mtx);
      g0.dispose(); g1.dispose();
    }
  }
}
