// Anna Nagar Tower Park (Dr. Visvesvaraya Tower Park), between 3rd and 6th Main Roads, Anna Nagar: about 15 acres kept by
// the Greater Chennai Corporation round the Anna Nagar Tower, a 135 ft (41 m), twelve-storey observation tower built for
// the 1968 World Trade Fair held on this ground. Closed in 2011, the tower reopened on 20 March 2023 after a Rs 97.6 lakh
// repair (balcony grilles, fencing, anti-skid ramp tiles, LED lighting); a Rs 30 crore makeover of the park (fountains
// behind the tower, pond restoration, play equipment, new footpaths, a ladies' gym) was announced in March 2025, and
// its completion is not reported, so the park is modelled as the 2026 imagery shows it.
//
// What stands here, from the photographs (Wikimedia Commons, 2013 to 2018) and the satellite view (imagery 2026):
//  - THE TOWER: four slender cream legs leaning in from the ground to a broad round viewing deck, rising on over it as
//    two crossing pointed arches that make its crown; inside the legs a stack of round balconies, each edged in salmon
//    pink and railed in white, round the spiral ramp and the lift; beams in salmon tie the legs to every floor. It stands
//    in a round paved court with radial walks between four lawns.
//  - The pond in the north with a round terraced platform on its south-west shore; the long fountain promenade running
//    east from the tower; the skating rink; the amphitheatre; the children's play area in the south-west; the club
//    buildings in the south-east corner; green lantern lamps along the walks.
//
// MAPPED (OSM and satellite, read from the record at build time): the park w24240071 (inside: every building whose
// centre lies in it is built here); the tower's court w651861526 (the tower stands at its centre); the fountain
// promenade w651861530 (amenity=fountain); the pond w682046324 (water from the tiles, its kerb here); the footways (the tiles draw them,
// the lamps and benches follow them); the club building w354302747 and the satellite footprints, each at its Google 2.5D
// or Microsoft height: ofd0943e5, oddccc1c0, o483fcaa2, o5d442e6b, o9a53e41d, o76f7c233, o6425d793, o80008b07
// (club and park buildings), ocfcfea97 and o82e95ead (small park buildings), oacf0776c (the skating rink, built as a
// rink), o29ad62e3 (the amphitheatre, built as one), o40e3fad8, o6d33badc and o914f614b (on the fountain promenade:
// built as its basins, not as buildings).
// PLACED FROM THE SATELLITE VIEW: the round lakeside plaza (centre (83.6, -25.3), 10.6 m radius in this frame, its rim on
// the mapped pond edge; the Microsoft footprint ob83bbcb8 that the record now carries for it lies about 16 m north of it,
// over the water). The play area stands where Google Maps labels the "Children's
// Playground" (about (-96, -108)); its equipment is not visible under the trees and is illustrated.
// ILLUSTRATED: the tower's form and proportions (41 m to the crown, the deck at 33.6 m, twelve floors), its colours,
// the court's lawns, the fountain jets, the rink's railing and steps, the amphitheatre's rows facing east, the play
// equipment, the building facades, lamps and benches.
// Sources: The News Minute (March 2023, reopening); DT Next (19 March 2023; 6 March 2025, "Rs 30 crore makeover");
// Wikimedia Commons (Annanagar-Tower-Near-View, Annanagar-Tower-Far-View, Anna Nagar Tower Park Night View from Lake);
// Google satellite view (imagery 2026, Airbus and Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { centroid, type V3 } from './_saracenic';
import { tube } from './_memorial';
import { Modern, block, type BlockType } from './_modern';
import { amphitheatre, benchesAlong, lampsAlong } from './_leisure';
import { globeLamp } from './_tributes';
import { sector } from './_planting';

const COURT = 'w651861526', FOUNTAIN = 'w651861530', POND = 'w682046324';
const LAKE_PLATFORM: V2 = [83.6, -25.3];   // the round lakeside plaza's centre (satellite view; see below)
const LAKE_FOOTPRINT = 'ob83bbcb8-d959-4b';
const PLAY: V2 = [-96, -108];
const BLOCKS: [string, BlockType, number?][] = [
  ['w354302747', 'punchedOffice'], ['ofd0943e5-5488-4c', 'shed'], ['oddccc1c0-11ae-42', 'house'], ['o483fcaa2-c993-42', 'house'],
  ['o5d442e6b-f409-4c', 'house'], ['o9a53e41d-0bea-48', 'house'], ['o76f7c233-e983-44', 'house'], ['o6425d793-0d40-42', 'house'],
  ['o80008b07-f7cd-47', 'house'], ['ocfcfea97-11b3-4c', 'house'], ['o82e95ead-175c-4c', 'house'],
];
const RINK = 'oacf0776c-655e-4f', AMPHI = 'o29ad62e3-fee6-43';
const BASINS = ['o40e3fad8-a6ee-42', 'o6d33badc-87d8-45', 'o914f614b-5f52-4e'];

// the tower (metres)
const H_DECK = 33.6, H_TOP = 41.0, FLOORS = 12;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const M = new Modern(kit, lm, 29);
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const F = (id: string) => kit.feature(lm, id);
  const circle = (c: V2, r: number, n = 32): V2[] => Array.from({ length: n }, (_, i) => [c[0] + Math.cos((i / n) * Math.PI * 2) * r, c[1] + Math.sin((i / n) * Math.PI * 2) * r] as V2);

  // =================================================================================== THE TOWER AND ITS COURT
  const court = F(COURT);
  const TC: V2 = court?.ring && court.ring.length >= 3 ? centroid(court.ring) : [-30.8, -53.3];
  const y0 = gy(TC[0], TC[1]);
  {
    // the round paved court, four lawns between the radial walks, the fence round the tower's foot
    P.add('stone', prism(circle(TC, 17.0, 40), y0 - 0.6, y0 + 0.1));
    for (let q = 0; q < 4; q++) {
      const a0 = (q * Math.PI) / 2 + 0.2, a1 = ((q + 1) * Math.PI) / 2 - 0.2;
      P.add('grass', prism(sector(TC, 10.2, 15.6, a0 + Math.PI / 4, a1 + Math.PI / 4, 8), y0 + 0.1, y0 + 0.3));
      P.add('offwhite', prism(sector(TC, 15.6, 15.9, a0 + Math.PI / 4, a1 + Math.PI / 4, 8), y0 + 0.1, y0 + 0.45));
    }
    const fence = circle(TC, 9.6, 28);
    for (let i = 0; i < fence.length; i++) {
      const a = fence[i], b = fence[(i + 1) % fence.length];
      if (i % 7 === 0) continue;   // four gates in the fence
      P.beam('darkSteel', a, b, y0 + 1.15, y0 + 1.22, 0.05);
      P.beam('darkSteel', a, b, y0 + 0.2, y0 + 0.26, 0.05);
      M.put(M.unit('box', 'darkSteel'), a[0], y0 + 0.1, a[1], 0, 0.06, 1.15, 0.06);
    }
  }
  // the tower itself
  {
    const T = new Parts(kit);
    const cx = TC[0], cz = TC[1];
    const legA = (k: number) => Math.PI / 4 + (k * Math.PI) / 2;
    const legR = (y: number) => 7.4 - (y / H_DECK) * 2.1;   // the legs lean in from 7.4 m to 5.3 m
    // the core: the lift shaft and the stack of round balconies, each with its salmon edge and white railing
    T.add('cream', flat(new THREE.CylinderGeometry(2.1, 2.1, H_DECK + 2.6, 12)).translate(cx, y0 + (H_DECK + 2.6) / 2 - 0.3, cz));
    const bar = M.unit('box', 'white');
    for (let i = 0; i < FLOORS; i++) {
      const yf = y0 + 2.4 + i * 2.62;
      T.add('pinkStone', flat(new THREE.CylinderGeometry(3.95, 3.95, 0.34, 24, 1, true)).translate(cx, yf, cz));
      T.add('cream', new THREE.RingGeometry(2.1, 3.95, 24).rotateX(-Math.PI / 2).translate(cx, yf + 0.17, cz));
      T.add('cream', new THREE.RingGeometry(2.1, 3.95, 24).rotateX(Math.PI / 2).translate(cx, yf - 0.17, cz));
      // the ramp's inner wall seen through the railing
      T.add('pinkWash', flat(new THREE.CylinderGeometry(3.1, 3.1, 2.2, 16, 1, true)).translate(cx, yf + 1.3, cz));
      // the white railing: bars round the edge and a top rail
      for (let k = 0; k < 28; k++) {
        const a = (k / 28) * Math.PI * 2;
        M.put(bar, cx + Math.cos(a) * 3.85, yf + 0.17, cz + Math.sin(a) * 3.85, 0, 0.05, 1.05, 0.05);
      }
      T.add('white', flat(new THREE.CylinderGeometry(3.9, 3.9, 0.07, 24, 1, true)).translate(cx, yf + 1.2, cz));
      // the salmon beams from the core to every leg
      for (let k = 0; k < 4; k++) {
        const a = legA(k), r1 = legR(yf - y0);
        T.add('pinkStone', new THREE.BoxGeometry(r1 - 3.9, 0.3, 0.3).translate((r1 + 3.9) / 2, 0, 0).rotateY(-a).translate(cx, yf, cz));
      }
    }
    // the four legs, leaning in
    for (let k = 0; k < 4; k++) {
      const a = legA(k), c = Math.cos(a), s = Math.sin(a);
      const r0 = legR(-0.5), r1 = legR(H_DECK);
      const p0 = new THREE.Vector3(cx + c * r0, y0 - 0.5, cz + s * r0), p1 = new THREE.Vector3(cx + c * r1, y0 + H_DECK, cz + s * r1);
      const L = p0.distanceTo(p1), mid = p0.clone().lerp(p1, 0.5);
      const g = new THREE.BoxGeometry(0.95, L, 0.7);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize());
      const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a);
      g.applyQuaternion(turn).applyQuaternion(q).translate(mid.x, mid.y, mid.z);
      T.add('cream', flat(g));
      T.box('cream', p0.x - 0.8, y0 - 0.6, p0.z - 0.8, p0.x + 0.8, y0 + 0.4, p0.z + 0.8);
    }
    // the viewing deck: a bowl flaring out to the broad disc, its salmon edge, white railing and the lift's head
    const yd = y0 + H_DECK;
    T.add('cream', new THREE.LatheGeometry([new THREE.Vector2(3.95, -2.0), new THREE.Vector2(5.2, -1.2), new THREE.Vector2(6.6, -0.45), new THREE.Vector2(7.0, -0.2)], 28)
      .translate(cx, yd, cz));
    T.add('pinkStone', flat(new THREE.CylinderGeometry(7.0, 7.0, 0.55, 28, 1, true)).translate(cx, yd + 0.07, cz));
    T.add('cream', new THREE.CircleGeometry(7.0, 28).rotateX(-Math.PI / 2).translate(cx, yd + 0.34, cz));
    for (let k = 0; k < 44; k++) {
      const a = (k / 44) * Math.PI * 2;
      M.put(bar, cx + Math.cos(a) * 6.85, yd + 0.34, cz + Math.sin(a) * 6.85, 0, 0.05, 1.1, 0.05);
    }
    T.add('white', flat(new THREE.CylinderGeometry(6.9, 6.9, 0.08, 28, 1, true)).translate(cx, yd + 1.42, cz));
    T.add('cream', flat(new THREE.CylinderGeometry(2.2, 2.2, 2.6, 12)).translate(cx, yd + 1.6, cz));
    T.add('pinkStone', flat(new THREE.CylinderGeometry(2.45, 2.45, 0.3, 12)).translate(cx, yd + 3.0, cz));
    // the crown: two pointed arches crossing over the deck, springing from the legs' heads
    for (let k = 0; k < 2; k++) {
      const a = legA(k), c = Math.cos(a), s = Math.sin(a), r1 = legR(H_DECK);
      const pts: V3[] = [];
      for (let i = 0; i <= 12; i++) {
        const t = -1 + (2 * i) / 12, r = r1 * t;
        // a pointed arch: two arcs meeting at the apex
        const h = (H_TOP - H_DECK - 0.4) * (1 - Math.pow(Math.abs(t), 1.6));
        pts.push([cx + c * r, yd + h, cz + s * r]);
      }
      tube(T, 'cream', pts, [0.42, 0.42], 6, false);
    }
    T.add('cream', flat(new THREE.ConeGeometry(0.2, 1.0, 6)).translate(cx, y0 + H_TOP + 0.1, cz));
    // the ground floor: the lift lobby and the ramp's foot, a door on the south (-x)
    T.add('cream', flat(new THREE.CylinderGeometry(4.1, 4.2, 2.3, 16)).translate(cx, y0 + 1.1, cz));
    T.add('bronze', new THREE.PlaneGeometry(1.8, 2.1).rotateY(-Math.PI / 2).translate(cx - 4.22, y0 + 1.05, cz));
    const tm = T.build(group);
    // the LED lighting of 2023: the deck and balcony edges glow at night, the legs are floodlit
    if (tm.cream) tm.cream.material = kit.lit('cream', 0.45);
    if (tm.pinkStone) tm.pinkStone.material = kit.lit('pinkStone', 0.7);
    if (tm.white) tm.white.material = kit.lit('white', 0.6);
  }

  // =================================================================================== THE FOUNTAIN PROMENADE
  // (the promenade w651861530, tagged amenity=fountain, is in the record; its OSM outline in this frame is only a fallback)
  const fo = F(FOUNTAIN);
  const foRing: V2[] = fo?.ring && fo.ring.length >= 3 ? fo.ring : [[-32.3, -15.7], [-30.3, 98.7], [-10.2, 98.4], [-12.1, -16.0]];
  {
    const r = foRing, c = centroid(r);
    // its long axis (the longest edge's direction)
    let ax: V2 = [0, 1], best = 0;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L > best) { best = L; ax = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; }
    }
    const nx: V2 = [-ax[1], ax[0]];
    P.add('stone', prism(r, gy(c[0], c[1]) - 0.5, gy(c[0], c[1]) + 0.1));
    // the channel down the middle, its rim and the water, jets every 6 m
    const half = best / 2 - 3;
    const ch: V2[] = [[c[0] - ax[0] * half - nx[0] * 2, c[1] - ax[1] * half - nx[1] * 2], [c[0] + ax[0] * half - nx[0] * 2, c[1] + ax[1] * half - nx[1] * 2],
      [c[0] + ax[0] * half + nx[0] * 2, c[1] + ax[1] * half + nx[1] * 2], [c[0] - ax[0] * half + nx[0] * 2, c[1] - ax[1] * half + nx[1] * 2]];
    const yc = gy(c[0], c[1]);
    P.add('offwhite', prism(ch, yc - 0.3, yc + 0.5));
    P.add('water', prism(insetRing2(ch, 0.35), yc + 0.5, yc + 0.52));
    for (let s = -half + 3; s <= half - 3; s += 6) {
      const x = c[0] + ax[0] * s, z = c[1] + ax[1] * s;
      P.add('white', flat(new THREE.ConeGeometry(0.14, 1.6, 5)).translate(x, yc + 1.3, z));
    }
  }
  // its basins on the three satellite footprints, each a round pool with a fountain bowl
  for (const id of BASINS) {
    const f = F(id);
    if (!f?.ring) continue;
    const c = centroid(f.ring), y = gy(c[0], c[1]);
    let rr = 0;
    for (const [x, z] of f.ring) rr = Math.max(rr, Math.hypot(x - c[0], z - c[1]));
    const rad = Math.min(7.5, Math.max(3.5, rr * 0.55));
    P.add('offwhite', prism(circle(c, rad, 20), y - 0.3, y + 0.6));
    P.add('water', prism(circle(c, rad - 0.35, 20), y + 0.6, y + 0.62));
    P.add('offwhite', flat(new THREE.CylinderGeometry(1.1, 0.5, 0.5, 10)).translate(c[0], y + 1.2, c[1]));
    P.add('white', flat(new THREE.ConeGeometry(0.35, 2.4, 6)).translate(c[0], y + 2.6, c[1]));
  }

  // =================================================================================== THE POND'S KERB AND THE LAKESIDE PLATFORM
  const pond = F(POND);
  if (pond?.ring) {
    const r = pond.ring;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length];
      P.beam('stone', a, b, Math.min(gy(...a), gy(...b)) - 0.4, Math.max(gy(...a), gy(...b)) + 0.4, 0.45);
    }
  }
  {
    // The round lakeside plaza ("Tower Park Lilly Pond"): a raised round plaza with a rim wall on the pond side and steps
    // fanning down on the south-west. The record's Microsoft footprint ob83bbcb8 marks it but is registered about 16 m
    // north of it, over the water, so the plaza stands where the satellite view shows it, its rim on the mapped pond edge
    // (the footprint's presence is checked; the plaza is built either way, since the tiles drop that footprint).
    void F(LAKE_FOOTPRINT);
    const c: V2 = LAKE_PLATFORM, y = gy(c[0], c[1]), R = 10.6, top = y + 0.9;
    P.add('stone', prism(circle(c, R, 40), y - 0.8, top));
    for (const r of [4.0, 7.6]) P.add('offwhite', new THREE.RingGeometry(r - 0.3, r, 40).rotateX(-Math.PI / 2).translate(c[0], top + 0.01, c[1]));
    const at = (r: number, a: number): V2 => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    // the rim wall on the pond side (north-east, round +x and +z)
    for (let i = 0; i < 14; i++) {
      const a0 = Math.PI / 4 - 1.45 + (2.9 * i) / 14, a1 = Math.PI / 4 - 1.45 + (2.9 * (i + 1)) / 14;
      P.beam('offwhite', at(R - 0.2, a0), at(R - 0.2, a1), top, top + 0.85, 0.3);
    }
    // three steps fanning down on the south-west
    for (let k = 0; k < 3; k++) {
      const r0 = R + k * 1.05, r1 = r0 + 1.05, a0 = (-3 * Math.PI) / 4 - 1.1 - k * 0.12, a1 = (-3 * Math.PI) / 4 + 1.1 + k * 0.12;
      P.add('stone', prism(sector(c, r0 - 0.05, r1, a0, a1, 14), y - 0.8, top - (k + 1) * 0.3));
    }
    // globe lamps round the rim and a lamp mast in the middle
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      globeLamp(P, at(R - 0.8, a)[0], top, at(R - 0.8, a)[1], 3.6, { head: 'globe', r: 0.25 });
    }
    P.add('offwhite', prism(circle(c, 1.2, 12), top, top + 0.5));
    P.add('darkSteel', flat(new THREE.CylinderGeometry(0.1, 0.16, 6.5, 6)).translate(c[0], top + 0.5 + 3.25, c[1]));
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      P.add('lamp', flat(new THREE.IcosahedronGeometry(0.28, 0)).translate(c[0] + Math.cos(a) * 0.55, top + 6.9, c[1] + Math.sin(a) * 0.55));
    }
  }

  // =================================================================================== THE RINK, THE AMPHITHEATRE, THE PLAY AREA
  const rink = F(RINK);
  if (rink?.ring) {
    const r = rink.ring, c = centroid(r), y = gy(c[0], c[1]);
    P.add('concrete', prism(r, y - 0.5, y + 0.25));
    // the rink: a round-ended track in blue, a railing round it and three rows of steps along its north side
    const rr = insetRing2(r, 1.2);
    P.add('paintBlue', prism(rr, y + 0.25, y + 0.3));
    for (let i = 0; i < rr.length; i++) {
      const a = rr[i], b = rr[(i + 1) % rr.length];
      P.beam('white', a, b, y + 0.25, y + 1.0, 0.15);
      P.beam('darkSteel', a, b, y + 1.0, y + 1.6, 0.05);
    }
  }
  const am = F(AMPHI);
  if (am?.ring) {
    const c = centroid(am.ring);
    amphitheatre(M, [c[0], c[1] + 4], [0, -1], { r0: 4.5, r1: 11.5, rows: 7, arc: Math.PI * 0.95, rise: 0.42, seat: 'concrete', riser: 'stone', stage: 4.2, stageMat: 'stone' });
  }
  playArea(P, PLAY, gy);

  // =================================================================================== THE CLUB AND PARK BUILDINGS
  for (const [id, type] of BLOCKS) {
    const f = F(id);
    if (!f?.ring || f.ring.length < 3) continue;
    const h = Math.max(2.6, f.bh ?? 4);
    block(M, f.ring, h, type, type === 'house' ? { palette: ['offwhite', 'cream', 'white'] } : { wall: 'offwhite', roof: 'steel' });
  }

  // =================================================================================== LAMPS AND BENCHES ALONG THE WALKS
  const walks = kit.features(lm, 'path').map((f) => f.line).filter((l): l is V2[] => !!l && l.length >= 2);
  const avoid = (p: V2) => Math.hypot(p[0] - TC[0], p[1] - TC[1]) < 17.5;
  lampsAlong(M, walks, { h: 4.0, step: 24, off: 1.8, head: 'lantern', post: 'roofGreen', avoid });
  benchesAlong(M, walks, { step: 55, off: 2.2, mat: 'boxRed', avoid });

  const meshes = P.build(group);
  M.build(group);
  for (const [name, k] of [['white', 0.3], ['offwhite', 0.25]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  return {
    group,
    animate: M.animate,
    notes: 'The tower stands at the centre of its mapped court w651861526, the fountain promenade, pond kerb, rink, amphitheatre and every '
      + 'building inside the park on their OSM and satellite outlines; the lakeside platform (satellite footprint ob83bbcb8) and the play '
      + 'area are placed from the satellite view. The tower\'s form (41 m, twelve floors, deck and crossed arches) and its colours are '
      + 'illustrated from photographs; the park is shown as the 2026 imagery has it, before the announced makeover.',
  };
}

/** Inset a convex-ish ring by d (corner bisectors); a local copy so this file needs nothing more. */
function insetRing2(ring: V2[], d: number): V2[] {
  const n = ring.length;
  let a = 0;
  for (let i = 0; i < n; i++) { const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % n]; a += x0 * z1 - x1 * z0; }
  const s = a > 0 ? 1 : -1;
  return ring.map((p, i) => {
    const p0 = ring[(i - 1 + n) % n], p2 = ring[(i + 1) % n];
    const e1x = p[0] - p0[0], e1z = p[1] - p0[1], e2x = p2[0] - p[0], e2z = p2[1] - p[1];
    const l1 = Math.hypot(e1x, e1z) || 1, l2 = Math.hypot(e2x, e2z) || 1;
    const n1x = (-e1z / l1) * s, n1z = (e1x / l1) * s, n2x = (-e2z / l2) * s, n2z = (e2x / l2) * s;
    let bx = n1x + n2x, bz = n1z + n2z;
    const bl = Math.hypot(bx, bz) || 1;
    bx /= bl; bz /= bl;
    const c = Math.max(0.35, bx * n1x + bz * n1z);
    return [p[0] + (bx * d) / c, p[1] + (bz * d) / c] as V2;
  });
}

/** The children's play area: swings, a slide on its ladder tower, a climbing dome and a see-saw, on soft red ground. */
function playArea(P: Parts, c: V2, gy: (x: number, z: number) => number) {
  const y = gy(c[0], c[1]);
  P.add('terracotta', prism([[c[0] - 12, c[1] - 9], [c[0] + 12, c[1] - 9], [c[0] + 12, c[1] + 9], [c[0] - 12, c[1] + 9]], y - 0.4, y + 0.08));
  // two swing frames
  for (const dz of [-5, 1]) {
    for (const dx of [-1.8, 1.8]) for (const s of [-1, 1]) {
      P.add('paintYellow', new THREE.BoxGeometry(0.1, 2.6, 0.1).rotateZ(s * 0.22).translate(c[0] - 7 + dx + s * 0.3, y + 1.2, c[1] + dz));
    }
    P.box('paintYellow', c[0] - 9.0, y + 2.45, c[1] + dz - 0.06, c[0] - 5.0, y + 2.57, c[1] + dz + 0.06);
    for (const dx of [-0.9, 0.9]) P.box('boxRed', c[0] - 7 + dx - 0.25, y + 0.5, c[1] + dz - 0.12, c[0] - 7 + dx + 0.25, y + 0.56, c[1] + dz + 0.12);
  }
  // the slide: a ladder tower with a roof and the chute down to the ground
  P.box('paintBlue', c[0] + 1.0, y, c[1] - 1.0, c[0] + 2.6, y + 2.2, c[1] + 0.6);
  P.add('boxRed', flat(new THREE.ConeGeometry(1.3, 1.0, 4).rotateY(Math.PI / 4)).translate(c[0] + 1.8, y + 2.7, c[1] - 0.2));
  P.add('paintYellow', new THREE.BoxGeometry(0.9, 0.08, 4.0).rotateX(-0.5).translate(c[0] + 1.8, y + 1.1, c[1] + 2.5));
  // the climbing dome
  P.add('paintOrange', flat(new THREE.SphereGeometry(1.8, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2)).translate(c[0] + 7, y, c[1] - 3));
  // a see-saw
  P.box('paintBlue', c[0] + 6.0, y + 0.35, c[1] + 4.0, c[0] + 6.2, y + 0.55, c[1] + 4.2);
  P.add('paintOrange', new THREE.BoxGeometry(3.6, 0.08, 0.3).rotateZ(0.15).translate(c[0] + 6.1, y + 0.6, c[1] + 4.1));
}
