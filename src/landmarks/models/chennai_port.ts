// Chennai Port (Madras Harbour): the artificial harbour opened in 1881 on the open surf beach north of Fort St George,
// rebuilt with a north-east entrance in 1904, with three docks: Dr Ambedkar Dock (the old inner harbour), Jawahar Dock
// (1964, south) and Bharathi Dock (the outer harbour, oil berths from 1972, the first container terminal from 1983).
//
// Mapped (record r2882852 and its features, all read at build time and skipped cleanly when missing):
//  - the port outline: its long straight edges are the quays (CCTL quay, CITPL quay, the Jawahar Dock quays, the West
//    Quay of Dr Ambedkar Dock) and the tips of the inner harbour entrance;
//  - the 7 quay cranes of the Chennai Container Terminal (CCTL, DP World) on the west quay of Bharathi Dock
//    (n1296611467, 285, 151, 188, 397, 445, 330), each stood on its rails square to the quay at its mapped position
//    along it (n1296611151 is mapped 46 m inland; it is set on the rails like the others);
//  - 3 of the 7 quay cranes of Chennai International Terminals (CITPL, PSA) on the east quay of Dr Ambedkar Dock
//    (n1296611298, 406, 362);
//  - the north breakwater of Bharathi Dock (r8354291) and the outer arm (r8354290), as mounds swept along the centre
//    lines of their mapped outlines; the tiles draw the north breakwater as open sea, so its whole mound is modelled;
//  - the oil berths on the lee of the north breakwater: the two berth heads (w114459909, w114459937), the six
//    dolphins (w114459941, 916, 956, 914, 973, 930), the catwalks (w114459908, 905, 927, 954, 998, 922, 943,
//    w594063389) and the pipe trestles (w594063390, w114459971, w28894532);
//  - the naval pier of the inner harbour (w594063386), the entrance spur (w594063382), the pier by the signal
//    station (w594063384) and the Post Signal Station node itself (n7083947985);
//  - the record's terrain grid, for every height on land.
// Not modelled although mapped: the six crane nodes in Jawahar Dock (n1296611503, 125, 440, 432, 477, 487) and the two
// on the old ore berth BD-2 (n1296611357, 239). No crane stands at any of them in current imagery (the ore loaders went
// with the 2011 ban on ore and coal handling), so those quays get ships and bollards only.
//
// Illustrated (placed from imagery and published counts, not survey data):
//  - the 4 CITPL cranes that are not mapped (PSA lists 7), spaced along the quay as Esri World Imagery shows them;
//  - crane sizes: typical post-Panamax and super post-Panamax dimensions (30.5 m gauge, 45 to 52 m outreach, read
//    roughly from imagery); colours from photos: CCTL blue, CITPL green, white machinery houses;
//  - container stacks: one box per 40 ft stack, 1 to 5 high, in RTG blocks of six rows; at CCTL the blocks follow the
//    mapped truck lanes and cross roads of the yard (OSM service roads) and stop short of the mapped warehouse and office
//    buildings at its north end; at CITPL a 26 m block pitch, 40 m clear of the sea edge; 24 RTGs at CCTL
//    and 20 at CITPL (the terminals' published fleets); high-mast floodlights on the cross roads;
//  - ships at berth, at typical real dimensions: a 261 m Panamax container ship and a 172 m feeder at CCTL, a 222 m
//    container ship at CITPL, an Aframax tanker (245 m) and a product tanker (183 m) at the oil berths, a Supramax bulk
//    carrier (190 m) and a handysize (170 m) in Jawahar Dock, a 200 m car carrier at the West Quay ro-ro berth, two
//    frigates at the naval pier, two harbour tugs;
//  - breakwater sections and heights: crest road 5 m above the sea, armour crest about 6 m; tetrapods on the outer arm
//    (15 t tetrapods, Kudale et al. 2021) and on the seaward face of the north breakwater (concrete units read from
//    imagery), rock on the lee slopes; lights at the outer arm head and at both sides of the inner harbour entrance;
//  - the signal station on the North Quay (OSM node n7083947985, completed 1961): the tiles draw its building and its
//    tower (Google 2.5D, 30.6 m); a signal mast with a yardarm stands on the tower at the node;
//  - heights: quays, cranes and yards stand on the record's terrain grid (the terrain the tiles draw), the sea at world
//    y = 0.
//
// Sources: Wikipedia "Chennai Port" (docks, berths, CCT 885 m quay with 7 quay cranes and 24 RTGs, CITPL 832 m quay,
// BD-1 and BD-3 oil berths, history); PSA India "PSA Chennai" (7 quay cranes, 20 RTGs); sea-seek.com, Chennai port
// (oil berths on the east side of Bharathi Dock, container terminal on its west side, a light at the East Breakwater
// head, lit beacons at each side of the 122 m inner harbour entrance, signal station on the North Pier); Kudale,
// Kudale and Kulkarni, IJCIET 12(6) 2021 (outer arm armoured with 15 t tetrapods); Wikimedia Commons photos of the CCT
// (blue cranes) and of CITPL from the beach (green cranes); Esri World Imagery for positions, booms and the jetty layout.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type Bag, type Quay, type StsSpec, type V2, Port, quayNear, quayS, quayP, stripAxis, distToLine, centroid,
  containerShip, bulkCarrier, tanker, carCarrier, tetrapod, lightMast, rtgCrane, loadingArm, tug, yawX, yawZ,
  quayFacing, longAxis, farthestFrom, seaSideOf, inside,
} from './_port';

/** CCTL (DP World): the seven mapped quay cranes on the west quay of Bharathi Dock, south to north. */
const CCTL = ['n1296611467', 'n1296611285', 'n1296611151', 'n1296611188', 'n1296611397', 'n1296611445', 'n1296611330'];
/** CITPL (PSA): the three mapped quay cranes on the east quay of Dr Ambedkar Dock, north to south. */
const CITPL = ['n1296611298', 'n1296611406', 'n1296611362'];
/**
 * CCTL truck lanes (inland distance from the quay face) and cross roads (along the quay), from the mapped yard roads
 * (OSM service ways). The stacks end at the s 753 cross road: beyond it lie the terminal's warehouse and offices (OSM
 * w1075921783 to w1075921791), and the outer lane (d 216) runs only to s 430, where the long shed w1075921794 begins.
 */
const CCTL_LANES = [82, 108, 134, 160, 186, 216];
const CCTL_CROSS = [-35, 85, 224, 364, 506, 645, 753];
const CCTL_LANE_END: Record<number, number> = { 216: 430 };
/** Six rows of 40 ft slots on the seaward side of a truck lane (inland distances of the row centres). */
const rowsOf = (lane: number) => [0, 1, 2, 3, 4, 5].map((k) => lane - 5.7 - k * 2.84);
/** An RTG straddles the six rows and the truck lane: its centre sits 3.3 m inland of the rows' centre. */
const RTG_OFF = 3.3;

const BLUE = 'craneBlue@0.38' as const, GREEN = 'green@0.38' as const;
const SUPER: StsSpec = { gauge: 30.5, out: 52, back: 18, boomY: 40, apex: 66, legs: 18.3, frame: BLUE, house: 'white', tip: 'white' };
const POST: StsSpec = { ...SUPER, out: 45, boomY: 35, apex: 58 };
const CITPL_SPEC: StsSpec = { gauge: 30.5, out: 48, back: 18, boomY: 37, apex: 61, legs: 18.3, frame: GREEN, house: 'white', tip: 'white' };

type Ground = (p: V2) => number;
interface Seg { s0: number; s1: number; d: number }

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const sea = -lm.ground; // the sea surface (world y = 0) in the model frame
  const P = new Port(kit, sea, 1881, 0.4);
  const R = P.R, bag = P.bag;
  const ring = kit.ringLocal(lm);
  const notes: string[] = [];
  const pts = (ids: string[]) => ids.map((id) => kit.feature(lm, id)).filter((f): f is LocalFeature => !!f?.pt);
  // the land the tiles draw: the record's terrain grid
  const ground: Ground = (p) => kit.groundAt(lm, p[0], p[1]);
  const e = kit.toLocal(lm, lm.x + 1, lm.z), el = Math.hypot(e[0], e[1]) || 1;
  const east: V2 = [e[0] / el, e[1] / el];

  if (ring.length < 3) return { group, notes: 'Chennai Port: the record has no outline, nothing drawn.' };

  // ------------------------------------------------------------------ Chennai Container Terminal (CCTL)
  const cctl = pts(CCTL);
  const cctlQ = cctl.length ? quayNear(ring, cctl[0].pt!, 300) : null;
  if (cctlQ) {
    const q = cctlQ;
    const ss = cctl.map((f) => quayS(q, f.pt!));
    // the two southern cranes drawn post-Panamax, the rest super post-Panamax; booms up where no ship is alongside
    const up = new Set(['n1296611467', 'n1296611397']);
    cctl.forEach((f, i) => {
      const big = CCTL.indexOf(f.id) >= 2, boomUp = up.has(f.id);
      P.sts(`sts:cctl:${big ? 'super' : 'post'}:${boomUp ? 'up' : 'down'}`, q, ss[i], ground, { ...(big ? SUPER : POST), boomUp, trolley: 0.55 + R() * 0.25 });
    });
    const quayEnd = Math.min(q.len, 885);
    P.rails(q, 0, quayEnd, ground, 30.5);
    P.quayEdge(q, 0, quayEnd, ground, { bollard: 30, fender: 20 });
    const segs: Seg[] = [];
    for (const lane of CCTL_LANES) {
      for (let k = 0; k + 1 < CCTL_CROSS.length; k++) {
        const end = Math.min(CCTL_CROSS[k + 1] - 7, CCTL_LANE_END[lane] ?? Infinity);
        if (end - (CCTL_CROSS[k] + 7) < 13) continue;
        const got = P.yard(q, { s0: CCTL_CROSS[k] + 7, s1: end, rows: rowsOf(lane), bays: 40, fill: 0.78, ground, clip: ring, margin: 10 });
        segs.push(...got);
      }
    }
    rtgs(q, segs, 24, BLUE, ground);
    masts(q, CCTL_CROSS.slice(1), [70, 148, 226], ground);
    // a Panamax container ship worked by three cranes, a feeder at the two northern ones
    const cs = ss.slice().sort((a, b) => a - b);
    if (cs.length >= 4) P.shipAt(q, (cs[1] + cs[3]) / 2 + 10, 32.3, false, (b, st) =>
      containerShip(b, { L: 261, B: 32.3, free: 8.5, hull: 'hull', deck: 'darkSteel', house: 0.23 }, st, R));
    if (cs.length >= 7) P.shipAt(q, (cs[5] + cs[6]) / 2 + 20, 27.5, true, (b, st) =>
      containerShip(b, { L: 172, B: 27.5, free: 7.5, hull: 'boxGreen', deck: 'darkSteel', house: 0.18 }, st, R));
    notes.push(`CCTL: ${cctl.length} mapped quay cranes`);
  }

  // ------------------------------------------------------------------ Chennai International Terminals (CITPL)
  const citpl = pts(CITPL);
  const citplQ = citpl.length ? quayNear(ring, citpl[0].pt!, 300) : null;
  if (citplQ) {
    const q = citplQ;
    const sOf = (id: string) => { const f = citpl.find((c) => c.id === id); return f ? quayS(q, f.pt!) : NaN; };
    const s406 = sOf('n1296611406'), s362 = sOf('n1296611362');
    // the four cranes OSM does not have, spaced as imagery shows them: two between the mapped middle and southern
    // cranes, two south of the southern one
    const extra = Number.isFinite(s406) && Number.isFinite(s362) ? [s406 + 52, s406 + 104, s362 + 30, s362 + 90] : [];
    const all = [...citpl.map((f) => quayS(q, f.pt!)), ...extra].filter((s) => s > 15 && s < q.len - 15).sort((a, b) => a - b);
    const shipS = extra.length ? (s406 + s362) / 2 + 5 : all[Math.floor(all.length / 2)];
    for (const s of all) {
      const boomUp = Math.abs(s - shipS) > 120;
      P.sts(`sts:citpl:${boomUp ? 'up' : 'down'}`, q, s, ground, { ...CITPL_SPEC, boomUp, trolley: 0.5 + R() * 0.3 });
    }
    P.rails(q, 0, q.len, ground, 30.5);
    P.quayEdge(q, 0, q.len, ground, { bollard: 30, fender: 20 });
    const segs: Seg[] = [];
    for (let lane = 82; lane < 340; lane += 26) {
      for (let a = 10; a < q.len - 20; a += 148) {
        // the stacks stop about 40 m short of the strip's sea edge, where a road and the rail line run
        segs.push(...P.yard(q, { s0: a, s1: Math.min(q.len - 10, a + 138), rows: rowsOf(lane), bays: 40, fill: 0.72, ground, clip: ring, margin: 40 }));
      }
    }
    rtgs(q, segs, 20, GREEN, ground);
    const cross: number[] = [];
    for (let a = 153; a < q.len - 20; a += 148) cross.push(a);
    masts(q, cross, [64, 140, 216, 290], ground);
    P.shipAt(q, shipS, 32.2, true, (b, st) => containerShip(b, { L: 222, B: 32.2, free: 8, hull: 'hull', deck: 'darkSteel', house: 0.2 }, st, R));
    notes.push(`CITPL: ${citpl.length} mapped and ${all.length - citpl.length} illustrated quay cranes`);
  }

  // ------------------------------------------------------------------ Jawahar Dock and the West Quay
  // the mole's east face and the east quay of Jawahar Dock, found from the (stale) crane nodes standing on them
  const onMole = kit.feature(lm, 'n1296611440'), onEast = kit.feature(lm, 'n1296611503');
  const mole = onMole?.pt ? quayNear(ring, onMole.pt, 300) : null;
  const jdEast = onEast?.pt ? quayNear(ring, onEast.pt, 300) : null;
  if (mole) {
    P.quayEdge(mole, 0, mole.len, ground, { bollard: 30 });
    P.shipAt(mole, mole.len * 0.47, 32.3, false, (b) => bulkCarrier(b, { L: 190, B: 32.3, free: 7, hull: 'hullRed', deck: 'hullRed' }, 5, 4));
  }
  if (jdEast) {
    P.quayEdge(jdEast, 0, jdEast.len, ground, { bollard: 30 });
    P.shipAt(jdEast, jdEast.len * 0.62, 27, true, (b) => bulkCarrier(b, { L: 170, B: 27, free: 8.5, hull: 'black', deck: 'darkSteel' }, 5, 4, 'craneRed'));
  }
  // the West Quay faces the CITPL quay across the inner harbour, about 720 m west of it: the east-facing ring edge there
  if (citplQ) {
    const mid = quayP(citplQ, citplQ.len / 2, -720);
    const west = quayFacing(ring, (n) => n[0] * east[0] + n[1] * east[1] > 0.85, 240, mid);
    if (west) {
      P.quayEdge(west, 0, west.len, ground, { bollard: 30 });
      P.shipAt(west, west.len * 0.5, 32.3, false, (b) => carCarrier(b, { L: 200, B: 32.3, free: 30, hull: 'white', deck: 'steel' }, 31));
    }
  }

  // ------------------------------------------------------------------ naval pier, signal station, tugs
  const naval = kit.feature(lm, 'w594063386');
  if (naval?.ring && naval.ring.length >= 4) {
    const ax = longAxis(naval.ring);
    P.deck(naval.ring, sea + 2.6, { pile: 12 });
    P.quayEdge({ a: quayP2(ax, -ax.len / 2), b: quayP2(ax, ax.len / 2), u: ax.u, n: ax.n, len: ax.len }, 6, ax.len - 6, sea + 2.6, { bollard: 22, coping: false });
    for (const sd of [1, -1]) {
      const off = 6 + 3 + 8.5;
      P.shipFree(ax.c[0] + ax.n[0] * sd * off, ax.c[1] + ax.n[1] * sd * off, ax.u[0] * sd, ax.u[1] * sd, (b) => frigate(b));
    }
  }
  const signal = kit.feature(lm, 'n7083947985');
  if (signal?.pt) {
    // the Post Signal Station (OSM node n7083947985): the mast stands on the 30.6 m tower the tiles draw there
    // (a Google 2.5D building part beside the node)
    const [x, z] = signal.pt, y0 = ground(signal.pt) + 30.6;
    bag.post('white', x, z, y0, y0 + 12, 0.35, 0.22, 4, false);
    bag.box('white', x, y0 + 9.5, z, 0.3, 0.3, 9);
    bag.box('white', x, y0 + 7.0, z, 0.25, 0.25, 6);
    for (const dz of [-4.2, 4.2]) bag.box('sign', x, y0 + 8.6, z + dz, 0.5, 1.6, 0.9);
    bag.box('aviationRed', x, y0 + 12.4, z, 0.6, 0.6, 0.6);
  }
  const sigPier = kit.feature(lm, 'w594063384');
  if (sigPier?.ring) {
    // two harbour tugs moored alongside the pier by the signal station, one on each side (where that side is water)
    const ax = longAxis(sigPier.ring);
    P.unit('tug', () => tug('hullRed'));
    for (const sd of [1, -1]) {
      const c: V2 = [ax.c[0] + ax.n[0] * sd * 12, ax.c[1] + ax.n[1] * sd * 12];
      const ends: V2[] = [[c[0] + ax.u[0] * 17, c[1] + ax.u[1] * 17], [c[0] - ax.u[0] * 17, c[1] - ax.u[1] * 17]];
      if ([c, ...ends].some((p) => inside(p, ring))) continue;
      P.units.at('tug', c[0], sea, c[1], yawX(ax.u[0] * sd, ax.u[1] * sd));
    }
  }

  // ------------------------------------------------------------------ breakwaters and lights
  const north = kit.feature(lm, 'r8354291'), outer = kit.feature(lm, 'r8354290');
  if (north?.ring && north.ring.length > 6) {
    // root: the shore end, near the north end of the CCTL quay
    const { axis, half } = stripAxis(north.ring, cctlQ ? cctlQ.b : north.ring[0], 12);
    P.mound(axis, half, { side: seaSideOf(axis, [0, 0]), crest: sea + 5.0, armourTop: sea + 6.2, armour: 'darkConcrete',
      unit: { key: 'tetrapod', make: () => tetrapod('concrete', 2.8), rows: [0.12], spacing: 3.7 } });
    notes.push('north breakwater r8354291');
  }
  if (outer?.ring && outer.ring.length > 6) {
    // root: the north-east corner of the CITPL strip
    const { axis, half } = stripAxis(outer.ring, citplQ ? citplQ.a : outer.ring[0], 12);
    P.mound(axis, half, { side: seaSideOf(axis, [0, 0]), crest: sea + 5.0, armourTop: sea + 6.4, armour: 'darkConcrete',
      unit: { key: 'tetrapod', make: () => tetrapod('concrete', 2.8), rows: [0.08, 0.5], spacing: 3.3 } });
    const head = axis[axis.length - 1];
    beacon(head[0], head[1], sea + 5.0, 12, 'stripeRed');
    notes.push('outer arm r8354290');
  }
  // lit beacons on each side of the inner harbour entrance: the tip of the spur w594063382 (red, to port when
  // entering) and the tip of the north arm opposite (green), the outline vertex nearest the spur's tip
  const spur = kit.feature(lm, 'w594063382');
  if (spur?.ring && citplQ) {
    const tip = farthestFrom(spur.ring, citplQ.a);
    beacon(tip[0], tip[1], sea + 2.5, 7, 'stripeRed');
    let best: V2 | null = null, bd = Infinity;
    for (const v of ring) {
      if (Math.hypot(v[0] - citplQ.a[0], v[1] - citplQ.a[1]) < 100) continue;
      const d = Math.hypot(v[0] - tip[0], v[1] - tip[1]);
      if (d < bd) { bd = d; best = v; }
    }
    if (best && bd < 200) beacon(best[0], best[1], sea + 2.5, 7, 'paintGreen');
  }

  // ------------------------------------------------------------------ the oil berths of Bharathi Dock
  oilBerths();

  P.build(group);
  return {
    group,
    notes: 'Port outline and quay lines, 7 CCTL and 3 CITPL quay cranes, both breakwaters and the oil berth jetties are mapped (OSM); '
      + 'the other 4 CITPL cranes, container stacks, RTGs, light masts, ships at berth, tetrapods, beacons and the signal mast are illustrated. '
      + notes.join('; ') + '.',
  };

  // ================================================================== local helpers

  /** RTGs spread over the yard segments, each straddling its block's six rows and truck lane. */
  function rtgs(q: Quay, segs: Seg[], n: number, frame: typeof BLUE | typeof GREEN, ground: Ground) {
    if (!segs.length) return;
    const key = `rtg:${frame}`;
    P.unit(key, () => rtgCrane(23.5, 19, frame));
    const yaw = yawX(q.u[0], q.u[1]);
    const order = segs.map((b) => ({ b, k: R() })).sort((a, b) => a.k - b.k);
    for (let i = 0; i < n; i++) {
      const b = order[i % order.length].b;
      const s = b.s0 + 8 + R() * Math.max(1, b.s1 - b.s0 - 16), p = quayP(q, s, b.d + RTG_OFF);
      P.units.at(key, p[0], ground(p) - 0.2, p[1], yaw);
    }
  }

  /** High-mast floodlights at the given along-quay positions and inland distances. */
  function masts(q: Quay, ss: number[], ds: number[], ground: Ground) {
    P.unit('mast', () => lightMast(32));
    for (const s of ss) for (const d of ds) {
      const p = quayP(q, s, d);
      if (distToLine(p, ring) < 8) continue;
      P.units.at('mast', p[0], ground(p), p[1]);
    }
  }

  /** A navigation light on a small round tower, white with a coloured band. */
  function beacon(x: number, z: number, y0: number, h: number, band: 'stripeRed' | 'paintGreen') {
    bag.post('white', x, z, y0 - 1, y0 + h * 0.5, 1.3, 1.1, 8, false);
    bag.post(band, x, z, y0 + h * 0.5, y0 + h * 0.85, 1.1, 1.0, 8, false);
    bag.post('white', x, z, y0 + h * 0.85, y0 + h, 1.0, 0.9, 8, true);
    bag.post('lamp', x, z, y0 + h, y0 + h + 1.4, 0.6, 0.6, 6, true);
    bag.post('darkSteel', x, z, y0 + h + 1.4, y0 + h + 2.0, 0.8, 0.2, 6, true);
  }

  /** The two oil berths on the lee of the north breakwater (BD-1 and BD-3), with their tankers. */
  function oilBerths() {
    const deckY = sea + 5.5;
    const withRing = (ids: string[]) => ids.map((id) => kit.feature(lm, id)).filter((f): f is LocalFeature => !!f?.ring && f.ring.length >= 3);
    const heads = withRing(['w114459909', 'w114459937']);
    const dolphins = withRing(['w114459941', 'w114459916', 'w114459956', 'w114459914', 'w114459973', 'w114459930']);
    P.unit('arm', loadingArm);
    for (const f of heads) P.deck(f.ring!, deckY, { pile: 7, thick: 2.0 });
    for (const f of dolphins) {
      P.deck(f.ring!, deckY, { pile: 5, thick: 2.4 });
      const c = centroid(f.ring!);
      bag.box('black', c[0], deckY + 0.5, c[1], 2.2, 1.0, 1.2); // quick-release hooks
    }
    for (const id of ['w114459908', 'w114459905', 'w114459927', 'w114459954', 'w114459998', 'w114459922', 'w114459943', 'w594063389']) {
      const f = kit.feature(lm, id);
      if (f?.line && f.line.length >= 2) P.catwalk(f.line, deckY + 0.4);
    }
    for (const id of ['w594063390', 'w114459971', 'w28894532']) {
      const f = kit.feature(lm, id);
      if (f?.line && f.line.length >= 2) P.trestle(f.line, sea + 4.6, { width: 5, pipes: 3, step: 24 });
    }
    // the berthing line: the dolphins' harbour faces give its direction, the head's harbour face its position
    const face = (r: V2[], n: V2) => r.reduce((m, p) => Math.max(m, p[0] * n[0] + p[1] * n[1]), -Infinity);
    for (const [i, f] of heads.entries()) {
      const c = centroid(f.ring!);
      const near = dolphins.map((d) => centroid(d.ring!)).filter((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) < 260);
      let u: V2 = [-1, 0];
      if (near.length >= 2) {
        near.sort((a, b) => a[0] - b[0]);
        const a = near[0], b = near[near.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        u = [(a[0] - b[0]) / l, (a[1] - b[1]) / l];
      }
      // the harbour lies on the +z side of the breakwater here (the dock is west of it, model +z)
      let n: V2 = [-u[1], u[0]];
      if (n[1] < 0) n = [-n[0], -n[1]];
      const off = face(f.ring!, n) - (c[0] * n[0] + c[1] * n[1]);
      const a: V2 = [c[0] + n[0] * off, c[1] + n[1] * off];
      for (let k = 0; k < 5; k++) P.units.at('arm', a[0] + u[0] * (k - 2) * 6 - n[0] * 3, deckY, a[1] + u[1] * (k - 2) * 6 - n[1] * 3, yawZ(n[0], n[1]));
      const big = i === 1, B = big ? 42 : 32.2, L = big ? 245 : 183;
      const q: Quay = { a: [a[0] - u[0] * 400, a[1] - u[1] * 400], b: [a[0] + u[0] * 400, a[1] + u[1] * 400], u, n, len: 800 };
      P.shipAt(q, 400 + (big ? 25 : -10), B, big, (b) =>
        tanker(b, { L, B, free: big ? 7.5 : 9, hull: big ? 'hullRed' : 'hull', deck: big ? 'red' : 'paintGreen' }), 3);
    }
  }

}

const quayP2 = (ax: { c: V2; u: V2 }, t: number): V2 => [ax.c[0] + ax.u[0] * t, ax.c[1] + ax.u[1] * t];

/** A frigate about 142 m long (illustrated): grey hull, stepped superstructure, mast, a gun forward. */
function frigate(b: Bag) {
  const L = 142, B = 17;
  const out: V2[] = [[-L / 2, -B * 0.42], [L * 0.2, -B / 2], [L * 0.42, -B * 0.28], [L / 2, 0], [L * 0.42, B * 0.28], [L * 0.2, B / 2], [-L / 2, B * 0.42]];
  b.prism('boxGrey', out, -1.5, 6.5, false, false);
  b.prism('steel', out, 6.45, 6.5, true, false, false);
  b.box('boxGrey', -2, 10, 0, 46, 7, 13);
  b.box('boxGrey', 6, 15, 0, 18, 4, 10);
  b.box('glass', 15.2, 15.3, 0, 0.3, 1.4, 9);
  b.box('boxGrey', -18, 12, 0, 14, 3, 9);
  b.post('steel', 4, 0, 17, 32, 0.6, 0.25, 4, false);
  b.box('darkSteel', 4, 28, 0, 0.4, 0.4, 7);
  b.box('boxGrey', 34, 7.6, 0, 5, 2.2, 4);
  b.beam('darkSteel', [34, 8, 0], [41, 8.6, 0], 0.4);
  b.box('aviationRed', 4, 32.4, 0, 0.5, 0.5, 0.5);
}
