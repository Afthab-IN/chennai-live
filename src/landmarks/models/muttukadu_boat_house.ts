// Muttukadu Boat House (OSM way 1486899960), the Tamil Nadu Tourism Development Corporation's boating centre on the
// Muttukadu backwaters, on the west side of East Coast Road just north of the Muttukadu bridge. Opened in 1984. The
// present boathouse, a long pavilion with a bamboo roof holding the ticket hall, a lounge that looks over the boats and
// the restaurant, and the floating jetty were opened in July 2009 (Rs 87 lakh and Rs 12 lakh). Pedal, row, motor and
// speed boats and aqua scooters are hired out from the jetty. Since January 2025 the double-decked floating
// restaurant "Seanz Cruise" (125 by 25 ft, about 100 diners; an air-conditioned lower deck with a stage and an
// open-air upper deck; built by TTDC with Grandeur Marine International of Kochi for Rs 5 crore) is moored beside the
// jetty on its own gangway.
//
// MAPPED (read from the record at build time): the site outline w1486899960; the three piers: the two arms of the
// floating jetty w1486898107 and w1486898108 from their shared root on the shore, and the restaurant's gangway
// w1486898106; the boathouse on its three satellite footprints (oaed7d8eb, oa5466894, oaad872d5); every other building
// and footprint the tiles leave to the model, at its 2.5D height (the red-tiled house w355689552, the white block
// o91273f38, the small sheds); the service road w831748207 and the footpath w1486898105 (lamps).
// TRACED (Esri World Imagery, WorldView-3, 20 February 2026): the pontoon walkway joining the arms' outer ends and
// running on past them, the two square kiosks with pyramid roofs on its corners and the hexagonal kiosk at the root,
// the green canopies on the arms; the pedal boats lined up along the boathouse's waterfront and the motor and speed
// boats at the walkway; the floating restaurant (traced about 40 by 8.4 m; built at the published 125 by 25 ft),
// its red-floored upper deck, the blue-grey awning along its shore side and the red gangway (OSM also maps the outer
// walkway w1486898109 and the vessel's axis w1486898110, which the model reads once they are in the record); the paved car park on the
// west and the sandy ground used for parking.
// ILLUSTRATED: storey and roof heights beyond the 2.5D values; wall colours and openings of the boathouse (only its
// green roof and blue-roofed waterfront strip are seen from above); the boats' exact kinds, colours and numbers (the
// fleet once counted 15 row boats, 27 speed boats, 9 pedal boats and two aqua scooters); the gate and its name board
// on East Coast Road (its place between the two "Boat House" bus stops and its lettering were not seen); lamps, benches
// and palms. The water is the tiles' own surface; boats and pontoons sit at the level the piers carry (the record has
// no terrain grid).
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery (20 Feb 2026); Wikipedia "Muttukadu boat house"
// (1984, July 2009 boathouse and jetty, fleet, the Surf restaurant); DT Next (7 Jan 2025, the floating restaurant);
// Travel And Tour World (10 Jan 2025); ttdconline.com (boat hire).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type MKey, type V2, type V3, centreOf, ringEdges, warm } from './_campus';
import { medSite, gantry } from './_medcampus';
import { hipRoof } from './_univ';
import { flatGeo, lampsAlong, benchesAlong, hut, yawTo } from './_leisure';
import { parkHouse } from './_rides';
import { hullOutline } from './_port';
import { inside, ringDist } from './_airport';
import { parkCars } from './_modern';

const ID = {
  HALL: ['oaed7d8eb-e76f-43', 'oa5466894-bfda-42', 'oaad872d5-677a-47'],
  ARM_W: 'w1486898107', ARM_E: 'w1486898108', GANGWAY: 'w1486898106',
  /** mapped in OSM but not in the record yet (asked for): the outer walkway and the restaurant vessel's axis */
  WALK: 'w1486898109', VESSEL: 'w1486898110',
  ROAD: 'w831748207', PATH: 'w1486898105', HOUSE: 'w355689552',
};
/** roof colours read from the imagery for the other footprints (_rides parkHouse codes) */
const ROOFS: Record<string, string> = {
  'o91273f38-c493-49': 'w', 'od6d46d99-6e10-42': 'c', 'o5415ca90-5797-40': 'c', 'o95de7771-8afd-41': 'b', w355689450: 'c',
};
// ---------------------------------------------------------------- traced from the imagery (model frame, metres)
const VESSEL = { stern: [-65.2, -82.3] as V2, bow: [-89.0, -49.7] as V2, L: 38.1, beam: 7.6 };
/** the pontoon walkway along the jetty's outer edge (its ends and the two corner kiosks) */
const WALK_W_END: V2 = [-91.7, -39.2];
const WALK_E_END: V2 = [-102.2, 10.0];
const ROOT: V2 = [-70.5, -12.9];
/** the pedal boats' row along the boathouse waterfront */
const PEDAL: [V2, V2] = [[-74.6, -0.4], [-80.8, 20.6]];
const CAR_PARK: V2[] = [[59, -75], [67, -53], [58, -37], [33, -31], [-8, -32], [-14, -57], [17, -67]];
const SAND: V2[] = [[34, -11], [32, 7.5], [11, 36], [-5, 42], [-15, 5.5], [-18, -21]];
/** the gate on East Coast Road: between the two bus stops (model x -25 and 10) */
const GATE_X = -6;

const sub2 = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const len2 = (a: V2) => Math.hypot(a[0], a[1]);
const unit2 = (a: V2): V2 => { const l = len2(a) || 1; return [a[0] / l, a[1] / l]; };
const lerp2 = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1984);
  const { group, C, M } = S;
  const kit = S.kit, rand = M.rand, notes: string[] = [];
  const site = S.site;
  // the water level: the piers stand over the water, so their terrain height is the tiles' water surface there
  const piers = kit.features(lm, 'pier');
  const WY = piers.length ? Math.min(...piers.map((p) => (p.y ?? lm.ground) - lm.ground)) : -1.8;
  const deckY = WY + 0.5;
  const line = (id: string) => S.byId(id)?.line;

  // ================================================================ boats (instanced unit parts)
  const B = boatUnits(M);
  const boat = (kind: keyof typeof B, p: V2, dir: V2, colour = 0) => {
    const yaw = yawTo(dir[0], dir[1]);
    for (const [key, k] of B[kind]) if (k < 0 || k === colour) M.put(key, p[0], WY + 0.02, p[1], yaw);
  };
  const counts = { pedal: 0, motor: 0, speed: 0, row: 0, scooter: 0 };

  // ================================================================ the boathouse (2009): a long pavilion with a green roof
  const halls = ID.HALL.map((id) => S.byId(id)).filter((f): f is LocalFeature => !!f?.ring);
  for (const f of halls) {
    S.done.add(f.id);
    hall(M, f.ring!, S.hOf(f, 5.6), site);
  }
  if (halls.length) notes.push(`The 2009 boathouse on its ${halls.length} footprints: cream walls with wide openings on the water side, bamboo posts and a green hipped roof, a blue-roofed lounge along the waterfront, lit inside at night.`);

  // ================================================================ the floating jetty
  const armW = line(ID.ARM_W), armE = line(ID.ARM_E);
  let jetty = 0;
  if (armW && armW.length >= 2 && armE && armE.length >= 2) {
    // the shared root is the end nearest the shore (the end closer to the boathouse)
    const root = len2(sub2(armW[0], ROOT)) < len2(sub2(armW[armW.length - 1], ROOT)) ? armW[0] : armW[armW.length - 1];
    const endW = armW[0] === root ? armW[armW.length - 1] : armW[0];
    const endE = len2(sub2(armE[0], root)) < len2(sub2(armE[armE.length - 1], root)) ? armE[armE.length - 1] : armE[0];
    for (const end of [endW, endE]) jetty += pontoon(M, [root, end], 2.4, deckY, { ramp: 7, canopies: [[0.18, 0.42], [0.55, 0.8]] });
    const mappedWalk = line(ID.WALK);
    const walk: V2[] = mappedWalk && mappedWalk.length >= 3 ? mappedWalk : [WALK_W_END, endW, endE, WALK_E_END];
    jetty += pontoon(M, walk, 3.0, deckY, {});
    for (const end of [endW, endE]) kioskPad(M, end, unit2(sub2(endE, endW)), deckY);
    hut(M, ROOT, 2.2, 2.6, { wall: 'bronze', roof: 'roofGreen', open: true, sides: 6, y: M.g(ROOT[0], ROOT[1]), finial: 'white', plinth: 'concrete' });
    // lamp posts with globe heads on the walkways' rails
    const post = M.unit('box', 'white'), globe = M.custom('mutt:globe', 'lamp', () => flatGeo(new THREE.IcosahedronGeometry(0.3, 0)), false);
    for (const ln of [[root, endW], [root, endE], walk] as V2[][]) {
      let tot = 0;
      for (let i = 0; i + 1 < ln.length; i++) tot += len2(sub2(ln[i + 1], ln[i]));
      for (let s = 9; s < tot - 2; s += 11) {
        const p = along(ln, s), q = along(ln, s + 0.5), t = unit2(sub2(q, p)), w = ln.length > 2 ? 1.45 : 1.15;
        const r: V2 = [p[0] - t[1] * w, p[1] + t[0] * w];
        M.put(post, r[0], deckY, r[1], 0, 0.1, 3.2, 0.1);
        M.put(globe, r[0], deckY + 3.4, r[1]);
      }
    }
    notes.push('The floating jetty (2009) on the two mapped arms: grey pontoon decks on blue floats with white railings, green canopies over the arms, a hexagonal kiosk at the root and two pyramid-roofed kiosks at the corners of the outer walkway, which runs on past both.');

    // boats at the jetty: motor boats along the outer walkway, speed boats and aqua scooters at its ends, row boats
    // along the west arm (traced clusters; kinds and numbers illustrated)
    const out = unit2([-(endE[1] - endW[1]), endE[0] - endW[0]]); // the side away from the shore
    const outSign = (out[0] * (endW[0] - root[0]) + out[1] * (endW[1] - root[1])) > 0 ? 1 : -1;
    const n: V2 = [out[0] * outSign, out[1] * outSign];
    for (let i = 0; i < 3; i++) {
      const p = along(walk, 4 + i * 8.5);
      boat('motor', [p[0] + n[0] * 3.2, p[1] + n[1] * 3.2], unit2(sub2(endE, endW)), i % 2); counts.motor++;
    }
    for (let i = 0; i < 3; i++) {
      const p = along(walk, 30 + i * 8.2);
      boat('motor', [p[0] + n[0] * 3.2, p[1] + n[1] * 3.2], unit2(sub2(endE, endW)), (i + 1) % 2); counts.motor++;
    }
    const wEnd = walk[0], eEnd = walk[walk.length - 1];
    const walkE = len2(sub2(eEnd, endE)) < len2(sub2(wEnd, endE)) ? eEnd : wEnd;
    const tE = unit2(sub2(walkE, endE));
    for (let i = 0; i < 2; i++) {
      const p = lerp2(endE, walkE, 0.45 + i * 0.35);
      boat('speed', [p[0] + n[0] * 2.8, p[1] + n[1] * 2.8], tE, i); counts.speed++;
    }
    for (let i = 0; i < 2; i++) {
      const p = lerp2(endE, walkE, 0.5 + i * 0.3);
      boat('scooter', [p[0] - n[0] * 2.2, p[1] - n[1] * 2.2], [-tE[0], -tE[1]], i); counts.scooter++;
    }
    const tW = unit2(sub2(endW, root));
    const nW: V2 = [-tW[1] * outSign, tW[0] * outSign];
    for (let i = 0; i < 5; i++) {
      const p = lerp2(root, endW, 0.3 + i * 0.13);
      boat('row', [p[0] - nW[0] * 2.4, p[1] - nW[1] * 2.4], [-nW[0], -nW[1]], i % 2); counts.row++;
    }
    // two out on the water
    boat('motor', [-128, -12], [0.3, 1], 0); counts.motor++;
    boat('speed', [-122, 32], [-0.6, 0.8], 1); counts.speed++;
  }
  // the pedal boats moored side by side along the boathouse waterfront, two rows
  {
    const t = unit2(sub2(PEDAL[1], PEDAL[0])), L = len2(sub2(PEDAL[1], PEDAL[0]));
    const nrm: V2 = [-t[1], t[0]];
    const toShore = (nrm[0] * (ROOT[0] - PEDAL[0][0]) + nrm[1] * (ROOT[1] - PEDAL[0][1])) > 0 ? 1 : -1;
    for (let row = 0; row < 2; row++) {
      for (let s = 1.0; s < L - 0.8; s += 1.95) {
        const p = lerp2(PEDAL[0], PEDAL[1], s / L);
        const q: V2 = [p[0] - nrm[0] * toShore * (1.9 + row * 3.4), p[1] - nrm[1] * toShore * (1.9 + row * 3.4)];
        boat('pedal', q, [nrm[0] * toShore, nrm[1] * toShore], Math.floor(rand() * 3)); counts.pedal++;
      }
    }
  }
  notes.push(`Boats: ${counts.pedal} pedal boats along the waterfront, ${counts.motor} motor boats, ${counts.speed} speed boats, ${counts.row} row boats and ${counts.scooter} aqua scooters (instanced).`);

  // ================================================================ the floating restaurant and its gangway
  {
    // the vessel's axis: the mapped line when the record has it, else the traced ends; the bow is the end towards the
    // traced bow (south-east); its length and beam are the published 125 by 25 ft
    const vl = line(ID.VESSEL);
    let st0 = VESSEL.stern, bw0 = VESSEL.bow;
    if (vl && vl.length >= 2) {
      const a = vl[0], b = vl[vl.length - 1];
      [st0, bw0] = len2(sub2(a, VESSEL.bow)) < len2(sub2(b, VESSEL.bow)) ? [b, a] : [a, b];
    }
    const u = unit2(sub2(bw0, st0)), L = VESSEL.L;
    const c = lerp2(st0, bw0, 0.5);
    const gw = line(ID.GANGWAY);
    let shore: V2 = [c[0] + u[1] * 30, c[1] - u[0] * 30];
    if (gw && gw.length >= 2) shore = len2(sub2(gw[0], c)) > len2(sub2(gw[gw.length - 1], c)) ? gw[0] : gw[gw.length - 1];
    const nToShore = unit2(sub2(shore, c));
    const side: 1 | -1 = (u[1] * nToShore[0] - u[0] * nToShore[1]) > 0 ? 1 : -1;
    vessel(S, c, u, L, VESSEL.beam, WY, side);
    // the gangway from the shore to the vessel's side, red floored under a red canopy
    const nv: V2 = [u[1] * side, -u[0] * side];
    const sideP: V2 = [c[0] + nv[0] * (VESSEL.beam / 2 + 0.3), c[1] + nv[1] * (VESSEL.beam / 2 + 0.3)];
    gangway(M, shore, sideP, WY);
    notes.push('The floating restaurant Seanz Cruise (since January 2025) on its traced mooring: a 38.1 by 7.6 m white hull (125 by 25 ft), the glazed air-conditioned lower deck lit at night, the open upper deck with its red floor, railings and a blue-grey awning on the shore side, string lights, and the red gangway.');
  }

  // ================================================================ other buildings the tiles leave to the model
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    nb++;
    const h = S.hOf(b, 4.5);
    if (b.id === ID.HOUSE) { parkHouse(M, b.ring!, Math.min(h, 7.5), 'r', { wall: 'cream' }); continue; }
    parkHouse(M, b.ring!, Math.min(h, 7.5), ROOFS[b.id] ?? 'c');
  }
  notes.push(`${nb} other buildings and footprints at their 2.5D heights (the red-tiled house, the white block by the car park, sheds).`);

  // ================================================================ car park, gate, lamps, palms
  const cy = (r: V2[]) => { const cc = centreOf(r); return M.g(cc[0], cc[1]) + 0.02; };
  parkCars(M, CAR_PARK, cy(CAR_PARK), { share: 0.55, marks: false });
  parkCars(M, SAND, cy(SAND), { share: 0.25, marks: false });
  // the gate on East Coast Road: the east edge of the outline nearest x = GATE_X
  const east = kit.toLocal(lm, lm.x + 1, lm.z);
  let gate: { p: V2; n: V2 } | null = null, gd = Infinity;
  for (const e of ringEdges(site, 4)) {
    if (e.n[0] * east[0] + e.n[1] * east[1] < 0.8) continue;
    if (Math.abs(e.t[0]) < 0.5) continue;
    const u = Math.max(5, Math.min(e.len - 5, (GATE_X - e.a[0]) / e.t[0]));
    const p: V2 = [e.a[0] + e.t[0] * u - e.n[0] * 1.0, e.a[1] + e.t[1] * u - e.n[1] * 1.0];
    const d = Math.abs(p[0] - GATE_X);
    if (d < gd) { gd = d; gate = { p, n: e.n }; }
  }
  if (gate) {
    gantry(C, group, gate.p, gate.n, {
      span: 7.5, top: 6.4, boardH: 2.1, post: 'paintBlue', board: 'paintBlue', two: true,
      lines: [
        { text: 'முட்டுக்காடு படகு இல்லம்', h: 0.62, y: 0.6 },
        { text: 'MUTTUKADU BOAT HOUSE', h: 0.58, y: 1.4 },
      ],
    });
    // the drive from the gate to the sandy ground
    const t: V2 = [gate.n[1], -gate.n[0]];
    for (const s of [-1, 1]) {
      const q: V2 = [gate.p[0] + t[0] * s * 6.5, gate.p[1] + t[1] * s * 6.5];
      C.grove.palm(q[0] - gate.n[0] * 3, q[1] - gate.n[1] * 3, 8 + rand() * 2);
    }
    notes.push('The gate on East Coast Road is illustrated: a blue name board on two posts with the name in Tamil and English (its lettering and exact place were not seen).');
  }
  const paths = [line(ID.ROAD), S.byId(ID.PATH)?.line].filter((l): l is V2[] => !!l && l.length >= 2).map((l) => l.filter((p) => inside(p, site) || ringDist(p, site) < 3));
  const taken = halls.map((f) => f.ring!);
  const free = (p: V2, pad = 1.5) => inside(p, site) && !S.blds.some((b) => inside(p, b.ring!) || ringDist(p, b.ring!) < pad) && !taken.some((r) => inside(p, r));
  const nl = lampsAlong(M, paths.filter((l) => l.length >= 2), { step: 16, off: 3.2, head: 'lantern', h: 4.2, post: 'darkSteel', avoid: (p) => !free(p, 1.2) });
  benchesAlong(M, paths.filter((l) => l.length >= 2), { step: 24, off: 2.6, mat: 'concrete', avoid: (p) => !free(p, 1.2) });
  // the waterfront promenade in front of the boathouse: lamps on the bank
  const north = kit.toLocal(lm, lm.x, lm.z - 1);
  const promenade: V2[] = halls.length ? waterfront(halls.map((f) => f.ring!), [-north[0], -north[1]]) : [];
  const np = promenade.length >= 2 ? lampsAlong(M, [promenade], { step: 9, off: 0, head: 'globe', h: 3.6, post: 'white' }) : 0;
  notes.push(`${nl + np} lamps along the drives and the waterfront, lit at night.`);
  // palms along the bank and round the car park (the tiles plant the woods behind)
  for (const p of [[-48, -40], [-40, -46], [-30, -52], [-55, 30], [-60, 44], [-66, 55], [10, -40], [25, -36], [44, -42], [-20, -30]] as V2[]) {
    if (free(p, 2)) C.grove.palm(p[0], p[1], 8 + rand() * 4);
  }

  C.build(group);
  notes.unshift('Muttukadu Boat House on the backwaters off East Coast Road (TTDC, 1984; boathouse and floating jetty 2009; floating restaurant 2025).');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== parts

/** A point s metres along a polyline. */
function along(line: V2[], s: number): V2 {
  for (let i = 0; i + 1 < line.length; i++) {
    const L = len2(sub2(line[i + 1], line[i]));
    if (s <= L) return lerp2(line[i], line[i + 1], s / Math.max(L, 1e-6));
    s -= L;
  }
  return line[line.length - 1];
}

/** One part of the boathouse: walls with wide openings, bamboo posts on the water side and a green hipped roof. */
function hall(M: ReturnType<typeof medSite>['M'], ring: V2[], h: number, site: V2[]) {
  const G = M.G, st = M.under(ring), y0 = st.mid, eave = y0 + 3.3, top = Math.max(eave + 1.6, y0 + h);
  G.walls('cream', ring, st.lo - 1.5, eave);
  G.cap('concrete', ring, eave - 0.05, 1);
  // a plinth band and the openings: dark by day, warm at night (the lounge and the restaurant)
  for (const e of ringEdges(ring, 1)) {
    M.wallQuad('stone', e, 0, e.len, st.lo - 1.0, y0 + 0.45, 0.04);
    const water = !inside([e.a[0] + e.t[0] * e.len / 2 + e.n[0] * 7, e.a[1] + e.t[1] * e.len / 2 + e.n[1] * 7], site);
    const k = Math.max(1, Math.floor(e.len / (water ? 3.2 : 4.5)));
    for (let i = 0; i < k; i++) {
      const u0 = (e.len * (i + (water ? 0.1 : 0.28))) / k, u1 = (e.len * (i + (water ? 0.9 : 0.72))) / k;
      M.wallQuad(warm('darkGlass'), e, u0, u1, y0 + (water ? 0.5 : 1.0), y0 + (water ? 2.9 : 2.4), 0.05);
    }
    // bamboo posts at the eaves' line on every face
    const n = Math.max(1, Math.floor(e.len / 2.6));
    for (let i = 0; i <= n; i++) {
      const u = (e.len * i) / n, p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.9, e.a[1] + e.t[1] * u + e.n[1] * 0.9];
      G.post('bronze', p[0], p[1], y0 - 0.2, eave, 0.11, 0.11, 6);
    }
  }
  if (!hipRoof(M, ring, eave, top - eave, { mat: 'roofGreen', over: 1.2, fit: 0.7, fascia: 'bronze' })) {
    G.cap('roofGreen', ring, eave + 0.2, 1);
  }
}

/** The bank in front of the boathouse: a line along the halls' south (water) edges, 2.4 m out from them. */
function waterfront(rings: V2[][], south: V2): V2[] {
  const pts: V2[] = [];
  for (const r of rings) {
    const e = ringEdges(r, 2).filter((x) => x.n[0] * south[0] + x.n[1] * south[1] > 0.5).sort((a, b) => b.len - a.len)[0];
    if (!e) continue;
    pts.push([e.a[0] + e.n[0] * 2.4, e.a[1] + e.n[1] * 2.4], [e.b[0] + e.n[0] * 2.4, e.b[1] + e.n[1] * 2.4]);
  }
  // order the points along the shore
  if (pts.length > 2) {
    const t: V2 = [-south[1], south[0]];
    pts.sort((a, b) => (a[0] * t[0] + a[1] * t[1]) - (b[0] * t[0] + b[1] * t[1]));
  }
  return pts;
}

type Mdl = ReturnType<typeof medSite>['M'];

/** A floating walkway along a polyline: grey deck on blue floats, white rails both sides, optional canopies
 * (fractions of the length) and a ramp from the shore at the first point. Returns its triangle count estimate. */
function pontoon(M: Mdl, line: V2[], w: number, y: number, o: { ramp?: number; canopies?: [number, number][] }) {
  const G = M.G;
  let total = 0;
  for (let i = 0; i + 1 < line.length; i++) total += len2(sub2(line[i + 1], line[i]));
  let s0 = 0;
  const rail = M.unit('box', 'white'), float = M.unit('box', 'paintBlue', false);
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], L = len2(sub2(b, a));
    if (L < 0.5) continue;
    const t = unit2(sub2(b, a)), n: V2 = [-t[1], t[0]], yaw = yawTo(t[0], t[1]);
    // the shore end ramps down from the bank to the floating level
    const ya = (s: number) => (o.ramp && s < o.ramp ? y + (M.g(line[0][0], line[0][1]) + 0.25 - y) * (1 - s / o.ramp) : y);
    const k = Math.max(1, Math.ceil(L / 3));
    for (let j = 0; j < k; j++) {
      const p = lerp2(a, b, j / k), q = lerp2(a, b, (j + 1) / k);
      const sp = s0 + (L * j) / k, sq = s0 + (L * (j + 1)) / k, yp = ya(sp), yq = ya(sq);
      const P = (pt: V2, side: number, yy: number): V3 => [pt[0] + n[0] * side * w / 2, yy, pt[1] + n[1] * side * w / 2];
      G.quad('concrete', P(p, -1, yp), P(q, -1, yq), P(q, 1, yq), P(p, 1, yp), [0, 1, 0]);
      for (const sd of [-1, 1]) G.quad('darkConcrete', P(p, sd, yp - 0.25), P(q, sd, yq - 0.25), P(q, sd, yq), P(p, sd, yp), [n[0] * sd, 0, n[1] * sd]);
      if (yp < y + 0.05) {
        const m = lerp2(p, q, 0.5);
        M.put(float, m[0], y - 0.65, m[1], yaw, (L / k) * 0.92, 0.42, w * 0.85);
      }
    }
    // rails: posts every 2 m and a top rail on both sides
    for (const sd of [-1, 1]) {
      const n2 = Math.max(1, Math.round(L / 2));
      for (let j = 0; j <= n2; j++) {
        const p = lerp2(a, b, j / n2), yy = ya(s0 + (L * j) / n2);
        M.put(rail, p[0] + n[0] * sd * (w / 2 - 0.08), yy, p[1] + n[1] * sd * (w / 2 - 0.08), yaw, 0.07, 1.0, 0.07);
      }
      const pa = [a[0] + n[0] * sd * (w / 2 - 0.08), a[1] + n[1] * sd * (w / 2 - 0.08)], pb = [b[0] + n[0] * sd * (w / 2 - 0.08), b[1] + n[1] * sd * (w / 2 - 0.08)];
      G.beam('white', [pa[0], ya(s0) + 1.0, pa[1]], [pb[0], ya(s0 + L) + 1.0, pb[1]], 0.08, 0.08);
    }
    // canopies: a gable roof in green on four posts over the given stretches
    for (const [f0, f1] of o.canopies ?? []) {
      const c0 = Math.max(s0, f0 * total), c1 = Math.min(s0 + L, f1 * total);
      if (c1 - c0 < 2) continue;
      const p = lerp2(a, b, (c0 - s0) / L), q = lerp2(a, b, (c1 - s0) / L), yy = Math.max(ya(c0), ya(c1));
      for (const pt of [p, q]) for (const sd of [-1, 1]) G.post('white', pt[0] + n[0] * sd * (w / 2 - 0.1), pt[1] + n[1] * sd * (w / 2 - 0.1), yy, yy + 2.6, 0.06, 0.06, 4);
      const R = (pt: V2, sd: number, yy2: number): V3 => [pt[0] + n[0] * sd * (w / 2 + 0.35), yy2, pt[1] + n[1] * sd * (w / 2 + 0.35)];
      const ridgeP: V3 = [p[0], yy + 3.3, p[1]], ridgeQ: V3 = [q[0], yy + 3.3, q[1]];
      for (const sd of [-1, 1]) G.quad('roofGreen', R(p, sd, yy + 2.55), R(q, sd, yy + 2.55), ridgeQ, ridgeP, [n[0] * sd, 1, n[1] * sd], true);
    }
    s0 += L;
  }
  return total;
}

/** A square floating kiosk pad at a corner of the walkway: deck, four posts and a green pyramid roof. */
function kioskPad(M: Mdl, c: V2, t: V2, y: number) {
  const G = M.G, s = 6.2, yaw = yawTo(t[0], t[1]);
  G.box('concrete', c[0], y - 0.12, c[1], s, 0.24, s, yaw);
  G.box('paintBlue', c[0], y - 0.55, c[1], s - 0.4, 0.5, s - 0.4, yaw);
  const n: V2 = [-t[1], t[0]];
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const p: V2 = [c[0] + t[0] * a * (s / 2 - 0.3) + n[0] * b * (s / 2 - 0.3), c[1] + t[1] * a * (s / 2 - 0.3) + n[1] * b * (s / 2 - 0.3)];
    G.post('white', p[0], p[1], y, y + 2.7, 0.09, 0.09, 6);
  }
  G.add('roofGreen', flatGeo(new THREE.ConeGeometry((s / 2 + 0.6) * Math.SQRT2, 1.9, 4, 1).rotateY(Math.PI / 4 + yaw).translate(c[0], y + 2.7 + 0.95, c[1])));
  G.post('white', c[0], c[1], y + 4.5, y + 5.1, 0.06, 0.02, 4);
  // a benches ring and a lamp under the roof
  M.put(M.unit('box', 'lamp', false), c[0], y + 2.35, c[1], yaw, 0.35, 0.3, 0.35);
}

/** The gangway from the bank to the vessel: a red deck on floats, white rails and a red canopy on white posts. */
function gangway(M: Mdl, shore: V2, end: V2, wy: number) {
  const G = M.G, t = unit2(sub2(end, shore)), n: V2 = [-t[1], t[0]], L = len2(sub2(end, shore));
  const y0 = M.g(shore[0], shore[1]) + 0.3, y1 = wy + 1.0, w = 2.2;
  const k = Math.max(2, Math.ceil(L / 4));
  for (let j = 0; j < k; j++) {
    const p = lerp2(shore, end, j / k), q = lerp2(shore, end, (j + 1) / k);
    const yp = y0 + (y1 - y0) * (j / k), yq = y0 + (y1 - y0) * ((j + 1) / k);
    const P = (pt: V2, sd: number, yy: number): V3 => [pt[0] + n[0] * sd * w / 2, yy, pt[1] + n[1] * sd * w / 2];
    G.quad('red', P(p, -1, yp), P(q, -1, yq), P(q, 1, yq), P(p, 1, yp), [0, 1, 0]);
    for (const sd of [-1, 1]) G.quad('white', P(p, sd, yp - 0.3), P(q, sd, yq - 0.3), P(q, sd, yq), P(p, sd, yp), [n[0] * sd, 0, n[1] * sd]);
    const m = lerp2(p, q, 0.5);
    G.box('paintBlue', m[0], wy - 0.3, m[1], 1.2, 0.6, w * 0.8, yawTo(t[0], t[1]));
    for (const sd of [-1, 1]) {
      G.post('white', p[0] + n[0] * sd * (w / 2), p[1] + n[1] * sd * (w / 2), yp, yp + 2.5, 0.06, 0.06, 4);
      G.beam('white', [p[0] + n[0] * sd * w / 2, yp + 1.0, p[1] + n[1] * sd * w / 2], [q[0] + n[0] * sd * w / 2, yq + 1.0, q[1] + n[1] * sd * w / 2], 0.06, 0.06);
    }
    const R = (pt: V2, sd: number, yy: number): V3 => [pt[0] + n[0] * sd * (w / 2 + 0.25), yy, pt[1] + n[1] * sd * (w / 2 + 0.25)];
    for (const sd of [-1, 1]) G.quad(sd > 0 ? 'red' : 'white', R(p, sd, yp + 2.45), R(q, sd, yq + 2.45), [q[0], yq + 2.85, q[1]], [p[0], yp + 2.85, p[1]], [n[0] * sd, 1, n[1] * sd], true);
  }
}

/** The floating restaurant: hull, glazed lower deck, open upper deck with railings, an awning and string lights. */
function vessel(S: ReturnType<typeof medSite>, c: V2, u: V2, L: number, beam: number, wy: number, side: 1 | -1) {
  const M = S.M, G = M.G;
  const n: V2 = [u[1] * side, -u[0] * side]; // towards the gangway
  const W = (x: number, z: number): V2 => [c[0] + u[0] * x + n[0] * z, c[1] + u[1] * x + n[1] * z];
  const ring = (pts: V2[]) => pts.map(([x, z]) => W(x, z));
  const hull = ring(hullOutline(L, beam, 0.17, 0.04, 0.86));
  const y0 = wy - 0.45, deck = wy + 1.05, d2 = deck + 2.75;
  G.walls('white', hull, y0, deck - 0.3);
  G.walls('paintBlue', hull.map((p) => [c[0] + (p[0] - c[0]) * 1.004, c[1] + (p[1] - c[1]) * 1.004] as V2), deck - 0.3, deck);
  G.cap('offwhite', hull, deck, 1);
  // the lower deck cabin (stern to two thirds), white with a continuous window band, lit warm at night
  const cab = ring([[-L / 2 + 1.2, -beam / 2 + 0.55], [L / 2 - 8.5, -beam / 2 + 0.55], [L / 2 - 8.5, beam / 2 - 0.55], [-L / 2 + 1.2, beam / 2 - 0.55]]);
  G.walls('white', cab, deck, d2);
  for (const e of ringEdges(cab, 1)) {
    M.wallQuad(warm('darkGlass'), e, 0.6, e.len - 0.6, deck + 0.85, deck + 2.25, 0.04);
    M.wallQuad('paintBlue', e, 0, e.len, d2 - 0.3, d2, 0.05);
  }
  // the upper deck: a red floor over the cabin (as the imagery shows), white railings, posts
  const up = ring([[-L / 2 + 0.8, -beam / 2 + 0.3], [L / 2 - 8.0, -beam / 2 + 0.3], [L / 2 - 8.0, beam / 2 - 0.3], [-L / 2 + 0.8, beam / 2 - 0.3]]);
  G.prism('white', up, d2, d2 + 0.18, null);
  G.cap('red', up, d2 + 0.19, 1);
  const railU = S.M.unit('box', 'white');
  for (const e of ringEdges(up, 1)) {
    const k = Math.max(1, Math.round(e.len / 1.6));
    for (let i = 0; i <= k; i++) { const p: V2 = [e.a[0] + e.t[0] * (e.len * i) / k, e.a[1] + e.t[1] * (e.len * i) / k]; M.put(railU, p[0], d2 + 0.18, p[1], 0, 0.07, 1.05, 0.07); }
    G.beam('white', [e.a[0], d2 + 1.2, e.a[1]], [e.b[0], d2 + 1.2, e.b[1]], 0.07, 0.07);
  }
  // the awning along the gangway side (blue-grey), and across the beam at mid length over the boarding stair
  const awn = (x0: number, x1: number, z0: number, z1: number) => {
    const r = ring([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
    G.prism('roofBlue', r, d2 + 2.6, d2 + 2.75, 'roofBlue', 'roofBlue');
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]] as V2[]) { const p = W(x, z); G.post('white', p[0], p[1], d2 + 0.18, d2 + 2.6, 0.07, 0.07, 4); }
  };
  awn(-L / 2 + 1.5, L / 2 - 9, 0.4, beam / 2 - 0.2);
  awn(-3.5, 3.5, -beam / 2 + 0.2, beam / 2 + 1.2);
  // the bow deck: a mast with a flag, bollards
  const bowP = W(L / 2 - 4, 0);
  G.post('white', bowP[0], bowP[1], deck, deck + 6.5, 0.07, 0.05, 4);
  const fl = W(L / 2 - 4, 0.6);
  G.box('paintOrange', fl[0], deck + 6.0, fl[1], 0.05, 0.6, 1.0, yawTo(n[0], n[1]));
  // a steering house on the bow end of the upper deck
  const wh = W(L / 2 - 9.6, 0);
  G.box('white', wh[0], d2 + 1.25, wh[1], 3.0, 2.2, 3.6, yawTo(u[0], u[1]));
  G.box(warm('darkGlass'), wh[0] + u[0] * 1.52, d2 + 1.6, wh[1] + u[1] * 1.52, 0.06, 0.8, 3.2, yawTo(u[0], u[1]));
  // string lights: festoons of lamps along both upper rails, sagging between posts, and a lit strip under the awning
  for (const z of [-beam / 2 + 0.3, beam / 2 - 0.3]) {
    for (let x = -L / 2 + 1.5; x < L / 2 - 9.5; x += 3.0) {
      const a = W(x, z), b = W(x + 1.5, z), e = W(x + 3.0, z);
      G.beam('lamp', [a[0], d2 + 2.35, a[1]], [b[0], d2 + 2.05, b[1]], 0.09, 0.09);
      G.beam('lamp', [b[0], d2 + 2.05, b[1]], [e[0], d2 + 2.35, e[1]], 0.09, 0.09);
    }
  }
  const s0 = W(-L / 2 + 1.5, 0.45), s1 = W(L / 2 - 9, 0.45);
  G.beam('lamp', [s0[0], d2 + 2.55, s0[1]], [s1[0], d2 + 2.55, s1[1]], 0.12, 0.06);
}

// ================================================================================================== boat units

/** Instanced boat parts by kind: [unit key, colour variant (-1 for every variant)] lists. Units sit on the water
 * at y = 0 with +x the bow. */
function boatUnits(M: Mdl): Record<'pedal' | 'motor' | 'speed' | 'row' | 'scooter', [string, number][]> {
  const hullG = (L: number, W: number, d: number, bow = 0.3, flat = 0.25) => {
    const s = new THREE.Shape();
    s.moveTo(-L / 2, -W / 2 * 0.85); s.lineTo(L / 2 - L * bow, -W / 2); s.quadraticCurveTo(L / 2, -W * flat, L / 2, 0);
    s.quadraticCurveTo(L / 2, W * flat, L / 2 - L * bow, W / 2); s.lineTo(-L / 2, W / 2 * 0.85); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 2 }).rotateX(-Math.PI / 2).translate(0, -0.25, 0);
  };
  const box = (sx: number, sy: number, sz: number, x: number, y: number, z: number) => new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z);
  const unit = (key: string, mat: MKey, parts: () => THREE.BufferGeometry[]) => M.custom(`mutt:${key}`, mat, () => M.kit.merge(parts().map(flatGeo)));
  // pedal boat: twin white hulls, blue seat, a canopy in one of three colours
  const pedalHull = unit('pedalHull', 'white', () => [hullG(3.0, 0.55, 0.55, 0.35).translate(0, 0, -0.55), hullG(3.0, 0.55, 0.55, 0.35).translate(0, 0, 0.55), box(1.9, 0.12, 1.5, -0.1, 0.32, 0)]);
  const pedalSeat = unit('pedalSeat', 'paintBlue', () => [box(0.5, 0.45, 1.3, -0.5, 0.55, 0)]);
  const posts = unit('pedalPosts', 'white', () => [-0.9, 0.5].flatMap((x) => [-0.6, 0.6].map((z) => box(0.05, 1.2, 0.05, x, 0.95, z))));
  const can = (m: MKey, k: string) => unit(`pedalCanopy${k}`, m, () => [box(1.7, 0.08, 1.45, -0.2, 1.58, 0)]);
  // motor boat: white hull, blue band, a canopy and an outboard
  const motorHull = unit('motorHull', 'white', () => [hullG(7.6, 2.4, 0.95, 0.28), box(5.2, 0.35, 1.9, -0.6, 0.55, 0)]);
  const motorBand = unit('motorBand', 'paintBlue', () => [hullG(7.7, 2.45, 0.18, 0.28).translate(0, 0.62, 0)]);
  const motorCan = (m: MKey, k: string) => unit(`motorCanopy${k}`, m, () => [box(4.2, 0.1, 2.1, -0.9, 2.15, 0), ...[-2.9, 1.1].flatMap((x) => [-0.95, 0.95].map((z) => box(0.06, 1.45, 0.06, x, 1.4, z)))]);
  const motor = unit('outboard', 'black', () => [box(0.45, 0.9, 0.35, -3.95, 0.6, 0)]);
  // speed boat: a pointed hull, windscreen, seats
  const speedHull = (m: MKey, k: string) => unit(`speedHull${k}`, m, () => [hullG(5.2, 2.0, 0.85, 0.4)]);
  const speedTop = unit('speedTop', 'white', () => [box(2.4, 0.3, 1.7, -0.6, 0.72, 0)]);
  const screen = unit('speedScreen', 'darkGlass', () => [box(0.1, 0.45, 1.6, 0.6, 1.0, 0).rotateZ(-0.5)]);
  // row boat: an open wooden hull with thwarts
  const rowHull = (m: MKey, k: string) => unit(`rowHull${k}`, m, () => [hullG(4.4, 1.5, 0.6, 0.3)]);
  const thwart = unit('rowThwart', 'bronze', () => [-1.0, 0, 1.0].map((x) => box(0.25, 0.08, 1.4, x, 0.38, 0)));
  // aqua scooter
  const ski = (m: MKey, k: string) => unit(`ski${k}`, m, () => [hullG(3.0, 1.1, 0.55, 0.4), box(0.9, 0.3, 0.5, -0.4, 0.45, 0)]);
  const bar = unit('skiBar', 'black', () => [box(0.08, 0.4, 0.7, 0.35, 0.55, 0)]);
  return {
    pedal: [[pedalHull, -1], [pedalSeat, -1], [posts, -1], [can('paintYellow', 'Y'), 0], [can('red', 'R'), 1], [can('paintBlue', 'B'), 2]],
    motor: [[motorHull, -1], [motorBand, -1], [motor, -1], [motorCan('paintBlue', 'B'), 0], [motorCan('paintOrange', 'O'), 1]],
    speed: [[speedHull('white', 'W'), 0], [speedHull('paintYellow', 'Y'), 1], [speedTop, -1], [screen, -1], [motor, -1]],
    row: [[rowHull('paintBlue', 'B'), 0], [rowHull('red', 'R'), 1], [thwart, -1]],
    scooter: [[ski('paintYellow', 'Y'), 0], [ski('red', 'R'), 1], [bar, -1]],
  };
}
