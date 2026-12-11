// Kamarajar Port (Ennore Port until 2014), 24 km north of Chennai Port: India's first corporate major port, opened on
// 22 June 2001 as a coal port for the Tamil Nadu power stations beside it (North Chennai, Ennore), now multi-cargo. A
// harbour sheltered by a 3,080 m northern breakwater (single-layer Accropode armour) and a 1,070 m southern breakwater
// (natural rock), with the coal berths in the south basin, the container terminal on the west quay, the car and
// general cargo berths in the north, and the liquid and LNG jetties on the lee of the northern breakwater.
//
// Mapped (record: site w665530482 "Container Terminal-1 Stage-II" with w554919771 joined; every feature is read at
// build time by id and its part skipped cleanly when it is missing):
//  - the container terminal outline (Adani Ennore Container Terminal, AECTPL): its 400 m east edge is the quay, and the
//    multi-cargo berth continues that quay line south;
//  - the car-cum-general cargo berth GCB-1 (the south face of w554919771, 278 m);
//  - the coal jetties: the 621 m coal wharf of Coal Berths 1 and 2 (w102546566) with its end dolphin (w382881845), and
//    the two parallel jetties north of it (w114207724, w114207727);
//  - the approach trestle and the Marine Liquid Terminal jetty on the lee of the northern breakwater (w382881848);
//  - the three tug jetties on the south basin (w102546562, w102546573, w102546563);
//  - both breakwaters, cut from the coastline ways that trace them (w661042568 for the northern one, from its head light
//    n14125503838; w745996603 for the southern one), and the head light itself;
//  - the shore berth of Coal Berth 3 (the coastline w745996603 at node n14110631044) and the berth nodes of Coal Berth 4
//    (n14110631043), the LNG berth (n14110631040), MLT-1 (n14110631039) and the IOCL jetty (n14110631038);
//  - the record's terrain grid, for every height on land.
// Not modelled: GCB-2 (opened January 2024; OSM still draws its dredged basin as land, so no ship can lie there).
//
// Illustrated (placed from Esri World Imagery and published counts, not survey data):
//  - the 4 quay cranes of AECTPL (KPL lists 4 RMQCs and 12 RTGs), spaced as imagery shows them, blue with yellow boom
//    tips, about 61 m outreach (super post-Panamax, for ships up to 366 m); RTG blocks of six rows, 11 blocks parallel
//    to the quay at a 32 m pitch and clear of the southern building strip, as imagery shows; stacks 1 to 5 high;
//  - gantry grab unloaders where imagery shows them: 4 on the coal wharf (2 blue, the TNEB originals of 2001, and 2
//    cream), 2 blue at CB3, 2 cream at CB4, 2 white on the south jetty of the pair and 2 grey on the north jetty; covered
//    conveyors along every coal berth; two harbour mobile cranes at the multi-cargo terminal (JSW's 2 Liebherr LHM 425);
//  - the CB4 shore berth: its coastline (w661042569) is not in the record, so its face runs east and west 12.3 m south
//    of its node (the node stands on the berth), 160 m west and 176 m east of it as OSM draws it; the conveyor galleries
//    of CB3 (40 m inland, 14 m wide) and CB4 (47 m inland) where imagery shows them;
//  - the light on the southern breakwater's head (OSM maps a small building there, w382881868);
//  - the LNG jetty (KPL: a dedicated jetty with an approach trestle) along the line of the main trestle beside it, and
//    the IOCL jetty along the breakwater, with their dolphins and trestles; six unloading arms on MLT-1;
//  - ships at berth: a 225 m container ship at AECTPL, two Panamax bulk carriers at CB1/CB2 and a 229 m one at the
//    jetty pair, a handysize at the multi-cargo berth, a 200 m car carrier at GCB-1, a 250 m tanker at MLT-1, a 295 m
//    LNG carrier at the LNG berth, tugs at their jetties;
//  - breakwater sections: crest road 5.5 m above the sea, armour crest 7 m; one row of Accropodes along the northern
//    breakwater's seaward crest, rock on the southern one; the light tower on the head light node.
//
// Sources: Kamarajar Port Ltd, "Terminals and Berths" (CB 1 and 2: 280 m, 2 shore unloaders of 2,000 t/h, conveyors to
// NCTPS; MLT-1: 360 m continuous jetty on the northern breakwater with an approach trestle and 6 unloading arms;
// CUCT 347.5 m; GCB-1 278 m, 2012; GCB-2 330 m, January 2024; container terminal AECTPL: 400 m quay, 4 RMQCs, 12 RTGs;
// LNG terminal commissioned 26 February 2019 with a dedicated jetty; MCT: 270 m, 2 Liebherr LHM 425); Kamarajar Port
// Corporate Plan 2020-21 (cover photo: the blue grab unloaders on the coal wharf); Wikipedia "Kamarajar Port" (northern
// breakwater 3,080 m, southern 1,070 m, rubble mound with Accropode armour); Kudale, Kudale and Kulkarni, IJCIET 12(6)
// 2021 (single-layer Accropodes on the Ennore breakwater); a TU Delft graduation study on the Ennore breakwaters (up to
// 15 t Accropodes on the north breakwater, 5 to 12 t rock on the south one); Esri World Imagery.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type Bag, type Height, type Quay, type StsSpec, type UnloaderSpec, type V2, Port, quayP, stripAxis, distToLine,
  centroid, longAxis, jettyFace, quayFacing, seaSideOf, inside, hairpinStrip, segmentNear, along, polyLength,
  containerShip, bulkCarrier, tanker, carCarrier, lngCarrier, accropode, armourRock, lightMast, rtgCrane, grabUnloader,
  mobileHarbourCrane, loadingArm, tug, yawX, yawZ,
} from './_port';

const BLUE = 'craneBlue@0.38' as const;
const AECT: StsSpec = { gauge: 30.5, out: 61, back: 18, boomY: 45, apex: 73, legs: 18.3, frame: BLUE, house: 'white', tip: 'paintYellow' };
const UNLOADER = (frame: UnloaderSpec['frame'], boomUp = false): UnloaderSpec =>
  ({ gauge: 22, out: 36, back: 14, boomY: 30, apex: 48, frame, house: frame === BLUE ? BLUE : 'white', boomUp });

type Ground = (p: V2) => number;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const sea = -lm.ground; // the sea surface (world y = 0) in the model frame
  const P = new Port(kit, sea, 2001, 0.4);
  const R = P.R, bag = P.bag;
  const ring = kit.ringLocal(lm);
  const notes: string[] = [];
  const unit = (v: [number, number]): V2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const east = unit(kit.toLocal(lm, lm.x + 1, lm.z)), north = unit(kit.toLocal(lm, lm.x, lm.z - 1));
  const west: V2 = [-east[0], -east[1]], south: V2 = [-north[0], -north[1]];
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
  // the land the tiles draw: the record's terrain grid
  const ground: Ground = (p) => kit.groundAt(lm, p[0], p[1]);
  const pier = (id: string): LocalFeature | undefined => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f : undefined; };
  const point = (id: string): V2 | undefined => kit.feature(lm, id)?.pt;
  const line = (id: string): V2[] | undefined => { const f = kit.feature(lm, id); return f?.line && f.line.length >= 5 ? f.line : undefined; };
  const jettyY = sea + 6.0, deckY = sea + 6.0;
  const trestle = pier('w382881848'), wharf = pier('w102546566');

  // ------------------------------------------------------------------ container terminal (AECTPL)
  const ctQ = ring.length > 2 ? quayFacing(ring, (n) => dot(n, east) > 0.85, 300, centroid(ring)) : null;
  if (ctQ) {
    const q = ctQ;
    // along-quay positions measured from the quay's north end
    const fromN = (f: number) => (dot(q.u, north) > 0 ? q.len * (1 - f) : q.len * f);
    [0.32, 0.425, 0.51, 0.6].forEach((f, i) => P.sts(`sts:aect:${i === 0 ? 'up' : 'down'}`, q, fromN(f), ground, { ...AECT, boomUp: i === 0, trolley: 0.55 + R() * 0.25 }));
    P.rails(q, 0, q.len, ground, 30.5);
    P.quayEdge(q, 0, q.len, ground, { bollard: 30, fender: 20 });
    const segs: { s0: number; s1: number; d: number }[] = [];
    for (let k = 0; k < 11; k++) {
      const lane = 92 + 32 * k, rows = [0, 1, 2, 3, 4, 5].map((j) => lane - 5.7 - j * 2.84);
      // the stacks run from 14 m south of the quay's north end to 60 m from its south end (the gate, offices and the
      // workshop OSM w1060246384 fill the southern strip), with a gap about midway
      for (const [a, b] of [[14, 170], [186, 340]]) {
        segs.push(...P.yard(q, { s0: Math.min(fromN(a / q.len), fromN(b / q.len)), s1: Math.max(fromN(a / q.len), fromN(b / q.len)), rows, bays: 40,
          fill: 0.6, ground, clip: ring, margin: 8 }));
      }
    }
    P.unit('rtg:aect', () => rtgCrane(23.5, 19, BLUE));
    const yaw = yawX(q.u[0], q.u[1]);
    for (let i = 0; i < 12 && segs.length; i++) {
      const b = segs[Math.floor(R() * segs.length)], s = b.s0 + 8 + R() * Math.max(1, b.s1 - b.s0 - 16), p = quayP(q, s, b.d + 3.3);
      P.units.at('rtg:aect', p[0], ground(p) - 0.2, p[1], yaw);
    }
    P.unit('mast', () => lightMast(32));
    for (const s of [fromN(0.02), fromN(0.49), fromN(0.97)]) for (const d of [70, 166, 262, 358]) {
      const p = quayP(q, s, d);
      if (distToLine(p, ring) > 6) P.units.at('mast', p[0], ground(p), p[1]);
    }
    P.shipAt(q, fromN(0.46), 32.3, dot(q.u, north) < 0, (b, st) => containerShip(b, { L: 225, B: 32.3, free: 8.5, hull: 'boxBlue', deck: 'darkSteel', house: 0.2 }, st, R));
    // the multi-cargo terminal continues the quay line 270 m south of the terminal (JSW, two harbour mobile cranes)
    const sS = dot(q.u, north) > 0 ? -1 : 1; // +1 when s grows to the south
    const m0 = sS > 0 ? q.len : -270, m1 = sS > 0 ? q.len + 270 : 0;
    P.quayEdge(q, m0 + 5, m1 - 5, ground, { bollard: 30, coping: false });
    P.unit('lhm', () => mobileHarbourCrane('paintYellow'));
    for (const f of [0.35, 0.6]) { const p = quayP(q, m0 + (m1 - m0) * f, 16); P.units.at('lhm', p[0], ground(p), p[1], yawZ(q.n[0], q.n[1])); }
    P.shipAt(q, (m0 + m1) / 2, 27, true, (b) => bulkCarrier(b, { L: 180, B: 27, free: 9, hull: 'hull', deck: 'darkSteel' }, 5, 4, 'craneRed'));
    notes.push('AECTPL quay from w665530482');
  }

  // ------------------------------------------------------------------ GCB-1, the car and general cargo berth
  const gcbPart = (lm.parts ?? []).map((p) => kit.lineLocal(lm, p)).find((r) => r.length >= 3 && !inside(centroid(r), ring));
  if (gcbPart) {
    const q = quayFacing(gcbPart, (n) => dot(n, south) > 0.85, 200, point('n14110631041') ?? centroid(gcbPart));
    if (q) {
      P.quayEdge(q, 0, q.len, ground, { bollard: 30, fender: 22 });
      P.shipAt(q, q.len * 0.5, 32.3, dot(q.u, east) > 0, (b) => carCarrier(b, { L: 200, B: 32.3, free: 30, hull: 'white', deck: 'steel' }, 31));
      notes.push('GCB-1 from w554919771');
    }
  }

  // ------------------------------------------------------------------ coal berths
  const bulk = (L: number, B: number, hull: 'hullRed' | 'black' | 'hull') => (b: Bag) => bulkCarrier(b, { L, B, free: 6.5, hull, deck: hull === 'hullRed' ? 'hullRed' : 'darkSteel' }, 7, 0);
  const lit = new Set<string>();
  /**
   * Unloaders on a berth face at fractions from its shore end, booms out over the water, and the conveyor gallery
   * behind them (conveyorD metres inland, w wide).
   */
  const coalBerth = (q: Quay, y: Height, fromShore: boolean, fr: number[], frame: UnloaderSpec['frame'], key: string, conveyorD = 26, w = 3.6) => {
    const Y = typeof y === 'number' ? () => y : y;
    P.unit(key, () => grabUnloader(UNLOADER(frame)));
    const sAt = (f: number) => (fromShore ? q.len * f : q.len * (1 - f));
    for (const f of fr) { const p = quayP(q, sAt(f), 13); P.units.at(key, p[0], Y(p), p[1], yawZ(q.n[0], q.n[1])); }
    const a = quayP(q, 4, conveyorD), b = quayP(q, q.len - 4, conveyorD);
    P.conveyor([a, b], Y(quayP(q, q.len / 2, conveyorD)) + (w > 6 ? 3.0 : 4.5), Y, 40, w > 6 ? 'steel' : 'cladding', w, w > 6 ? 4.5 : 3.0);
    P.quayEdge(q, 0, q.len, y, { bollard: 28, coping: false });
    if (!lit.has(q.a.join())) { lit.add(q.a.join()); P.mastsAlong(q, y, conveyorD + 6, 120, 24); }
  };
  const shoreEnd = (q: Quay) => dot([q.b[0] - q.a[0], q.b[1] - q.a[1]], west) < 0; // true when a is the west (shore) end
  /** A shore berth along the segment a-b, its face looking towards `toWater`. */
  const shoreQuay = (a: V2, b: V2, toWater: V2): Quay => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), u: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    let n: V2 = [-u[1], u[0]];
    if (dot(n, toWater) < 0) n = [-n[0], -n[1]];
    return { a, b, u, n, len };
  };
  if (wharf) {
    P.deck(wharf.ring!, jettyY, { pile: 22, thick: 2.2 });
    const q = jettyFace(wharf.ring!, north), fs = shoreEnd(q);
    coalBerth(q, jettyY, fs, [0.2, 0.36], BLUE, 'unl:blue', 14);
    coalBerth(q, jettyY, fs, [0.74, 0.835], 'cream@0.3', 'unl:cream', 14);
    for (const f of [0.33, 0.79]) P.shipAt(q, fs ? q.len * f : q.len * (1 - f), 32.3, R() < 0.5, bulk(225, 32.3, f < 0.5 ? 'hullRed' : 'black'));
    const dol = pier('w382881845');
    if (dol) P.deck(dol.ring!, jettyY, { pile: 6, thick: 2.4 });
    notes.push('coal wharf w102546566');
  }
  // Coal Berth 3: the coastline's straight shore berth nearest its node. The node stands on the berth, 20 m inland of
  // the face, so the water is on the far side of the face from it; the covered gallery runs 40 m inland, 14 m wide
  const cb3 = point('n14110631044'), coastS = line('w745996603');
  const cb3Seg = cb3 && coastS ? segmentNear(coastS, cb3, 200) : null;
  if (cb3 && cb3Seg) {
    const [a, b] = cb3Seg, mid: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    coalBerth(shoreQuay(a, b, [mid[0] - cb3[0], mid[1] - cb3[1]]), ground, true, [0.29, 0.55], BLUE, 'unl:blue', 40, 14);
    notes.push('CB3 from w745996603');
  }
  // Coal Berth 4 faces south across the basin to CB3. Its coastline (w661042569) is not in the record: the node stands
  // on the berth 12.3 m inland (north) of the face, which runs 176 m east and 160 m west of it as OSM draws it; the
  // gallery runs 47 m inland
  const cb4 = point('n14110631043');
  if (cb4) {
    const f: V2 = [cb4[0] + south[0] * 12.3, cb4[1] + south[1] * 12.3];
    const q = shoreQuay([f[0] - east[0] * 160, f[1] - east[1] * 160], [f[0] + east[0] * 176, f[1] + east[1] * 176], south);
    coalBerth(q, ground, shoreEnd(q), [0.36, 0.55], 'cream@0.3', 'unl:cream', 47, 6);
    notes.push('CB4 at n14110631043');
  }
  const pairS = pier('w114207727'), pairN = pier('w114207724');
  if (pairS) {
    P.deck(pairS.ring!, jettyY, { pile: 22, thick: 2.2 });
    const q = jettyFace(pairS.ring!, south);
    coalBerth(q, jettyY, shoreEnd(q), [0.24, 0.68], 'white@0.3', 'unl:white', 14);
    P.shipAt(q, shoreEnd(q) ? q.len * 0.44 : q.len * 0.56, 38, R() < 0.5, bulk(229, 38, 'hullRed'));
  }
  if (pairN) {
    P.deck(pairN.ring!, jettyY, { pile: 22, thick: 2.2 });
    coalBerth(jettyFace(pairN.ring!, north), jettyY, shoreEnd(jettyFace(pairN.ring!, north)), [0.35, 0.55], 'boxGrey@0.3', 'unl:grey', 14);
  }
  if (pairS && pairN) notes.push('coal jetties w114207727 and w114207724');

  // ------------------------------------------------------------------ tug jetties
  P.unit('tug', () => tug('hullRed'));
  for (const id of ['w102546562', 'w102546573', 'w102546563']) {
    const f = pier(id);
    if (!f) continue;
    P.deck(f.ring!, sea + 3.0, { pile: 10, thick: 1.2 });
    const ax = longAxis(f.ring!);
    P.units.at('tug', ax.c[0] + ax.n[0] * 9, sea, ax.c[1] + ax.n[1] * 9, yawX(ax.u[0], ax.u[1]));
  }

  // ------------------------------------------------------------------ breakwaters
  const harbour: V2 = ctQ ? quayP(ctQ, ctQ.len / 2, -400) : [0, -600];
  const headLight = point('n14125503838'), coastN = line('w661042568');
  const northStrip = coastN && headLight ? hairpinStrip(coastN, headLight, 150, 70) : null;
  let northAxis: V2[] | null = null;
  if (northStrip) {
    const { axis, half } = stripAxis(northStrip, northStrip[0], 14);
    northAxis = axis;
    P.mound(axis, half, { side: seaSideOf(axis, harbour), crest: sea + 5.5, armourTop: sea + 7.0, armour: 'darkConcrete',
      unit: { key: 'accropode', make: () => accropode('concrete', 2.6), rows: [0.1], spacing: 3.1 } });
    notes.push('northern breakwater from w661042568');
  }
  if (headLight) {
    const [x, z] = headLight;
    bag.post('white', x, z, sea + 5, sea + 13, 1.2, 1.0, 8, false);
    bag.post('paintGreen', x, z, sea + 13, sea + 15, 1.0, 1.0, 8, true);
    bag.post('lamp', x, z, sea + 15, sea + 16.4, 0.6, 0.6, 6, true);
  }
  const southStrip = coastS ? hairpinStrip(coastS, undefined, 150, 90) : null;
  if (southStrip) {
    const { axis, half } = stripAxis(southStrip, southStrip[0], 14);
    P.mound(axis, half, { side: seaSideOf(axis, harbour), crest: sea + 5.0, armourTop: sea + 6.0, armour: 'darkGranite',
      unit: { key: 'rock', make: () => armourRock('granite', 2.2), rows: [0.15, 0.55], spacing: 3.0 } });
    // the light on the head, where OSM maps a small building (w382881868)
    const head = axis[axis.length - 1];
    bag.post('white', head[0], head[1], sea + 4.5, sea + 11, 1.1, 0.9, 8, false);
    bag.post('stripeRed', head[0], head[1], sea + 11, sea + 12.6, 0.9, 0.9, 8, true);
    bag.post('lamp', head[0], head[1], sea + 12.6, sea + 13.8, 0.55, 0.55, 6, true);
    notes.push('southern breakwater from w745996603');
  }

  // ------------------------------------------------------------------ the liquid berths on the northern breakwater
  if (trestle) {
    P.deck(trestle.ring!, deckY, { pile: 24, thick: 1.8 });
    // MLT-1: the long jetty's west face (the berth faces the harbour), six unloading arms, a tanker alongside
    const near = point('n14110631039');
    const q = near ? quayFacing(trestle.ring!, (n) => dot(n, west) > 0.85, 330, near) : null;
    if (q) {
      P.unit('arm', loadingArm);
      for (let k = 0; k < 6; k++) { const p = quayP(q, q.len * (0.3 + k * 0.08), 3); P.units.at('arm', p[0], deckY, p[1], yawZ(q.n[0], q.n[1])); }
      P.quayEdge(q, 0, q.len, deckY, { bollard: 30, coping: false });
      P.mastsAlong(q, deckY, 14, 120, 24);
      P.shipAt(q, q.len * 0.5, 44, dot(q.u, north) > 0, (b) => tanker(b, { L: 250, B: 44, free: 8, hull: 'hull', deck: 'red' }), 3);
    }
    notes.push('MLT trestle w382881848');
  }
  // the LNG jetty: a platform at the berth node, dolphins along the line of the main trestle beside it, a link trestle
  const lp = point('n14110631040');
  if (lp && trestle) {
    let u: V2 = south, bd = Infinity;
    const tr = trestle.ring!;
    for (let i = 0; i < tr.length; i++) {
      const a = tr[i], b = tr[(i + 1) % tr.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 150) continue;
      const d = distToLine(lp, [a, b], false);
      if (d < bd) { bd = d; u = unit([b[0] - a[0], b[1] - a[1]]); }
    }
    if (dot(u, south) < 0) u = [-u[0], -u[1]];
    const n: V2 = dot([-u[1], u[0]], west) > 0 ? [-u[1], u[0]] : [u[1], -u[0]];
    const sq = (c: V2, w: number, d: number): V2[] => [[c[0] - u[0] * w - n[0] * d, c[1] - u[1] * w - n[1] * d], [c[0] + u[0] * w - n[0] * d, c[1] + u[1] * w - n[1] * d],
      [c[0] + u[0] * w + n[0] * d, c[1] + u[1] * w + n[1] * d], [c[0] - u[0] * w + n[0] * d, c[1] - u[1] * w + n[1] * d]];
    P.deck(sq(lp, 24, 18), deckY, { pile: 9, thick: 2.0 });
    const dols: V2[] = [-150, -95, -45, 45, 95, 150].map((t) => [lp[0] + u[0] * t + n[0] * 8, lp[1] + u[1] * t + n[1] * 8]);
    for (const c of dols) P.deck(sq(c, 6, 6), deckY, { pile: 6, thick: 2.4 });
    for (let k = 0; k + 1 < dols.length; k++) if (k !== 2) P.catwalk([dols[k], dols[k + 1]], deckY + 0.4);
    P.catwalk([dols[2], [lp[0] - u[0] * 24, lp[1] - u[1] * 24]], deckY + 0.4);
    P.catwalk([[lp[0] + u[0] * 24, lp[1] + u[1] * 24], dols[3]], deckY + 0.4);
    P.unit('arm', loadingArm);
    for (let k = 0; k < 4; k++) P.units.at('arm', lp[0] + u[0] * (k - 1.5) * 7 + n[0] * 14, deckY, lp[1] + u[1] * (k - 1.5) * 7 + n[1] * 14, yawZ(n[0], n[1]));
    let link: V2 = tr[0], ld = Infinity;
    for (const p of tr) { const d = Math.hypot(p[0] - lp[0], p[1] - lp[1]); if (d < ld) { ld = d; link = p; } }
    P.trestle([[lp[0] - n[0] * 18, lp[1] - n[1] * 18], link], deckY - 0.6, { width: 6, pipes: 3 });
    const lq: Quay = { a: [lp[0] - u[0] * 200 + n[0] * 14, lp[1] - u[1] * 200 + n[1] * 14], b: [lp[0] + u[0] * 200 + n[0] * 14, lp[1] + u[1] * 200 + n[1] * 14], u, n, len: 400 };
    P.shipAt(lq, 200, 46, true, (b) => lngCarrier(b, { L: 295, B: 46, free: 11, hull: 'hullRed', deck: 'steel' }), 2);
    notes.push('LNG jetty at n14110631040');
  }
  // the IOCL jetty further south: a trestle along the breakwater from the MLT head, its platform and dolphins
  const ip = point('n14110631038');
  if (ip && northAxis) {
    // the breakwater's direction beside the jetty, from the axis
    const L = polyLength(northAxis);
    let sBest = 0, bd = Infinity;
    for (let s = 0; s <= L; s += 20) { const p = along(northAxis, s).p, d = Math.hypot(p[0] - ip[0], p[1] - ip[1]); if (d < bd) { bd = d; sBest = s; } }
    let bwDir = along(northAxis, sBest).t;
    if (dot(bwDir, south) < 0) bwDir = [-bwDir[0], -bwDir[1]];
    const bn: V2 = dot([-bwDir[1], bwDir[0]], west) > 0 ? [-bwDir[1], bwDir[0]] : [bwDir[1], -bwDir[0]];
    const sq2 = (c: V2, w: number, d: number): V2[] => [[c[0] - bwDir[0] * w - bn[0] * d, c[1] - bwDir[1] * w - bn[1] * d], [c[0] + bwDir[0] * w - bn[0] * d, c[1] + bwDir[1] * w - bn[1] * d],
      [c[0] + bwDir[0] * w + bn[0] * d, c[1] + bwDir[1] * w + bn[1] * d], [c[0] - bwDir[0] * w + bn[0] * d, c[1] - bwDir[1] * w + bn[1] * d]];
    P.deck(sq2(ip, 26, 20), deckY, { pile: 9, thick: 2.0 });
    for (const t of [-95, -55, 55, 95]) P.deck(sq2([ip[0] + bwDir[0] * t + bn[0] * 6, ip[1] + bwDir[1] * t + bn[1] * 6], 6, 6), deckY, { pile: 6, thick: 2.4 });
    if (trestle) {
      const start = trestle.ring!.reduce((m, p) => (dot(p, south) > dot(m, south) && Math.hypot(p[0] - ip[0], p[1] - ip[1]) < 1000 ? p : m), trestle.ring![0]);
      P.trestle([start, [ip[0] - bn[0] * 22, ip[1] - bn[1] * 22]], deckY - 0.6, { width: 6, pipes: 3 });
    }
    notes.push('IOCL jetty at n14110631038');
  }

  P.build(group);
  return {
    group,
    notes: 'The container terminal quay, GCB-1, the coal wharf and jetties, the tug jetties, the MLT trestle, both breakwaters (from the coastline) '
      + 'and the berth nodes are mapped (OSM record); quay cranes, unloaders, conveyors, container stacks, RTGs, ships, Accropodes and the LNG '
      + 'and IOCL jetty structures are illustrated. ' + notes.join('; ') + '.',
  };
}
