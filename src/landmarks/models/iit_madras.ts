// IIT Madras (Indian Institute of Technology Madras), founded in 1959 with West German help, on about 2.5 km2 of
// forest beside Guindy National Park; its main gate is on Sardar Patel Road (moved in 2021 up the road to where the
// IIT flyover begins). The campus is home to spotted deer (about 323 in the 2025 count) and blackbuck (77 in May 2026).
//
// MAPPED (read from the record at build time): the site w24730814 (also its compound wall, barrier=wall); every OSM
// building and satellite footprint whose centre lies in it, at its measured height (Google 2.5D, 2023, or OSM), among
// them the Administration Building w30029289 (7 levels, 22.3 m), the Central Library w1459226733 (25.4 m), the IC&SR
// Building w27768531 (5 levels, 22.8 m), the Students Activity Centre w30037051 (13.2 m), Himalaya Mess r19968668
// (3 floors, OSM height 12 m), the swimming pool w589416419, the Sports Complex w220264885, the OAT projection booth
// w1459251521, the hostels named after rivers (Mandakini r19968587 at 40 m, Sabarmathi r19969863, Brahmaputra
// r19968652 and the rest), the New Academic Complexes r19970186 and w30038509, the quarters, the four mapped shrines,
// the two aircraft on display (historic=aircraft) and the covered bus platform at the gate w1500746768; since the
// 12 Nov 2026 rebuild also the Gajendra Circle island w1458957614, the OAT bowl w589416424 (centre and radius fitted to
// it), the stadium stand w1459251518 facing the track w27768533, the Black Buck Habitat w589916791 and the main gate
// node n268789828. The courtyards of Himalaya and the courtyard hostels are OSM inner rings.
// TRACED (Esri imagery, placed by compass offsets from mapped anchors): the two security canopies on the gate drive and
// the island at its foot (from the bus platform), the name wall 23 m east and 13 m north of the gate, the gaps in the
// compound wall where mapped roads cross it (from the Administration Building), and Himalaya's split into two hipped
// wings and a flat middle. The offsets this model used before the rebuild stay as fallbacks for a record without the
// features above.
// FROM PHOTOGRAPHS (Wikimedia Commons: "IIT Madras campus main gate" 1 to 3, "Main Gate (98811)", "Facade of IIT Madras",
// "Gajedra Circle IITM", "Gajendra Circle, IIT.", "Gajendra circle iit madras at night", "Himalaya Students Mess",
// "Student Activities Center, IIT Madras";
// press photographs of the Administration Building and the Central Library): the gate's name wall in polished maroon
// granite with gold serif letters and the emblem in a ring, framed in white with a maroon band and a grey cap, lamps on
// red pillars; Gajendra Circle's two life-size elephants painted charcoal grey (painted statues, not dark stone), white
// tusks, green caparisons with a yellow border, back to back in a raised oval pool ringed by a clipped hedge, under a
// fluted white pedestal with a small door, a wide white bowl with a pink rim scalloped below, a white dish and a pink
// bud; the island inside a black and white kerb with round shrubs and palms, lit green at night; the Administration Building a
// white slab of egg-crate sunbreakers on its long faces, its curved east end blank but for ADMINISTRATION in dark
// letters reading down; the library white with a blue glass front and CENTRAL LIBRARY in red over its portico; Himalaya
// in cream with white trim, tiled roofs and a glazed entrance bay under a pergola; the SAC in sand-coloured stone with
// glazing high up and a steel frame on its roof.
// ILLUSTRATED: every facade and colour of the plain buildings (picked from use and size), roof plant, solar tables and
// tanks, the OAT's tier count, stage and screen frame, the stand's roof, the pool's lanes and diving tower, the shrine
// towers, the aircraft types (unverified), the compound wall's height, and the deer and blackbuck herds and where they
// graze.
// Sources: Wikipedia "IIT Madras"; IITM Heritage Centre (heritage.iitm.ac.in: "Out Gate", "Gajendra Circle and the
// Administrative Building", Central Library 1967 and 2000); The Fifth Estate, "The Gajendra(Circle) Katha"; IIT Madras
// on X (Gajendra Circle, 2020 and 2023); The Hindu, 27 June 2022, "Sitting under the stars" (OAT: foundation stone by
// Heinrich Luebke on 3 December 1962, 6,000 seats, stage 120 x 80 ft, screen 50 x 24 ft); IFLA 2006 paper on the
// Central Library (five levels and a basement); IITM hostel office (Himalaya: three floors, six messes); DT Next, May
// 2026 (blackbuck 77); OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  Campus, type Edge, type MKey, type V2, type V3, at, axes, booth, centreOf, edgeOf, facing, inset, ringArea, ringEdges, seat,
  solar, suppressed, warm,
} from './_campus';
import { capHoles, clip, plant, sign, wallsIn } from './_modern';
import { lean } from './_southit';
import { type EN, board, boundary, courtLean, dome, elephant, enFrame, herd, jet, label, shrine, wallBasis } from './_univ';
import { inside } from './_airport';

const ID = {
  ADMIN: 'w30029289', LIB: 'w1459226733', SAC: 'w30037051', ICSR: 'w27768531', HIMALAYA: 'r19968668', POOL: 'w589416419',
  SPORTS: 'w220264885', BOOTH: 'w1459251521', PLATFORM: 'w1500746768', WALL: 'w24730814', LAWNS: 'w487806994',
  NAC1: 'r19970186', NAC2: 'w30038509', JALA: 'w354513236',
  // traced parts the record now carries (12 Nov 2026 rebuild); the offsets below stay as fallbacks
  GC: 'w1458957614', OAT: 'w589416424', STAND: 'w1459251518', TRACK: 'w27768533', BLACKBUCK: 'w589916791', GATE: 'n268789828',
};
/** hostels named after rivers (and the girls' hostels), by their OSM names */
const HOSTEL = /^(Brahmaputra|Krishna|Tapti|Saraswathi|Cauvery|Alaknanda|Tunga|Narmada|Godavari|Jamuna|Bhadra|Mandakini|Ganga|Pampa|Mahanadi|Sindhu|Tamiraparani|Sabarmathi|Sharavathi|Sarayu)/;
const ACAD = /Department|Lab|Centre|Center|Block|Complex|Library|Workshop|Building|Theat|Facility|Institute|Engineering|forming|Combust|Annex|Dynamics|Science|GATE|Senapathy|Ranganathan|CFD|MRI|Missile|Impact/i;
const HOME = /Quarter|Warden|Director|house|MSQ|SSQ|MOH|Club|Community|^[A-GZ]\d?\s?[-(&\d]|^[A-G]\d|^B[EW]-/i;

/** [east, north] offsets traced from OSM and imagery (see the header), from their anchors: fallbacks for when the
 * record does not carry the feature itself */
const GC_ISLAND: [number, number][] = [ // Gajendra Circle w1458957614, from the Central Library's centroid
  [-27.4, 67.5], [-26.9, 64.7], [-25.2, 62.8], [-22.4, 62.2], [-18.4, 63.4], [-14.9, 65.8], [-12.4, 69.3], [-10.8, 73.1],
  [-10.6, 77.9], [-12.9, 80.7], [-16.3, 81.1], [-19.3, 79.7], [-22.2, 77.4], [-24.7, 74.5], [-26.4, 71.4]];
const OAT_CENTRE: [number, number] = [21.2, -20.0];                     // from the booth's centroid; outer radius 38.7 m
const STAND: [number, number][] = [[-201.3, 264.2], [-190.9, 261.7], [-172.7, 339.2], [-183.1, 341.6]]; // from the SAC
const TRACK_CENTRE: [number, number] = [-121.1, 286.4];                 // the stadium track's centre, from the SAC
const BLACKBUCK: [number, number][] = [[55.1, 49.5], [56.7, -52.4], [119.7, -51.4], [118.1, 50.5]]; // from Himalaya
const GATE: [number, number] = [70.4, 32.1];                            // the main gate node, from the bus platform
const CANOPIES: [number, number][] = [[34.3, -14.2], [44.4, -33.1]];    // security canopies on the drive, from the platform
const ROUNDABOUT: [number, number] = [-9.6, -82.0];                     // the island at the foot of the gate drive
const HIMALAYA_COURT: [number, number][] = [ // from Himalaya's centroid (OSM inner ring)
  [-15.9, 7.2], [-13.3, 10.1], [-14.9, 11.5], [-14.0, 12.5], [12.1, 13.1], [13.1, 12.3], [11.7, 10.8], [14.9, 7.8], [8.1, 0.5],
  [4.4, 3.8], [2.0, 1.2], [2.0, 6.5], [-2.4, 6.5], [-2.4, 1.1], [-4.8, 3.2], [-7.6, 0.0]];
/** where mapped roads cross the boundary (gates and side roads), from the Administration Building's centroid, gap radius */
const ROAD_GAPS: [number, number, number][] = [
  [1053.9, 1723.5, 9], [1036.8, 1724.1, 9], [917.0, 1736.1, 7], [1129.9, 837.3, 8], [1115.6, 770.1, 8], [1122.7, 803.6, 6],
  [941.4, -85.8, 7], [942.5, -74.5, 6], [845.7, -466.2, 7], [633.8, -714.4, 8], [-45.0, -851.0, 12], [-1056.1, -312.0, 8]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 1959);
  const M = C.M;
  const F = enFrame(kit, lm);
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const done = new Set<string>([ID.WALL]);
  const feat = (id: string) => kit.feature(lm, id);
  const ring = (id: string) => { const f = feat(id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const centre = (id: string): V2 | null => { const f = feat(id); return f?.ring && f.ring.length >= 3 ? centreOf(f.ring) : f?.pt ?? null; };
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && suppressed(site, f.ring!));
  const footprints = blds.map((f) => f.ring!);

  // ================================================================ signature buildings
  const admin = ring(ID.ADMIN);
  if (admin) { done.add(ID.ADMIN); adminBuilding(C, admin, feat(ID.ADMIN)!.bh ?? 22.3, F); } else notes.push('Administration Building w30029289 not in the record.');
  const lib = ring(ID.LIB);
  if (lib) { done.add(ID.LIB); centralLibrary(C, group, lib, feat(ID.LIB)!.bh ?? 25.4); } else notes.push('Central Library w1459226733 not in the record.');
  const sac = ring(ID.SAC);
  if (sac) { done.add(ID.SAC); sacBuilding(C, sac, feat(ID.SAC)!.bh ?? 13.2, F); }
  const icsr = ring(ID.ICSR);
  if (icsr) { done.add(ID.ICSR); icsrBuilding(C, icsr, feat(ID.ICSR)!.bh ?? 22.8, F); }
  const him = ring(ID.HIMALAYA);
  if (him) {
    done.add(ID.HIMALAYA);
    const f = feat(ID.HIMALAYA)!;
    const court = f.holes?.[0] ?? F.en(centreOf(him), HIMALAYA_COURT);
    himalaya(C, him, court, hOf(f, 12), centre(ID.LAWNS), F);
  }
  const pool = ring(ID.POOL);
  if (pool) { done.add(ID.POOL); swimmingPool(C, pool, F); }
  const sports = ring(ID.SPORTS);
  if (sports) { done.add(ID.SPORTS); lean(C, sports, feat(ID.SPORTS)!.bh ?? 15.4, { wall: 'offwhite', roof: 'steel', glass: 'darkGlass', floor: 5.0, band: 0.3, share: 0.6 }); }
  for (const id of [ID.NAC1, ID.NAC2]) {
    const r = ring(id);
    if (!r) continue;
    done.add(id);
    const res = lean(C, r, hOf(feat(id)!, 33), { wall: 'white', glass: 'glassBlue', floor: 4.2, band: 0.52, lobby: 5.0, share: 0.45 });
    plant(M, inset(r, 3), res.top, { density: 0.12 });
  }

  // the OAT: its bowl on the mapped outline w589416424 (centre and radius fitted to it), the stage facing away from the
  // projection booth w1459251521 on its rim; falls back to the booth offset when the outline is missing
  const boothR = ring(ID.BOOTH), oatR = ring(ID.OAT);
  if (boothR) done.add(ID.BOOTH);
  if (oatR || boothR) {
    const bc = boothR ? centreOf(boothR) : null;
    const oc = oatR ? centreOf(oatR) : F.off(bc!, OAT_CENTRE[0], OAT_CENTRE[1]);
    const rOut = oatR ? oatR.reduce((a, p) => a + Math.hypot(p[0] - oc[0], p[1] - oc[1]), 0) / oatR.length : 38.7;
    // the stage side: away from the booth (south-east, the booth offset's direction, when there is no booth)
    const away: V2 = bc ? [oc[0] - bc[0], oc[1] - bc[1]] : F.dir(OAT_CENTRE[0], OAT_CENTRE[1]);
    oat(C, oc, away, rOut, boothR);
  } else notes.push('Neither the OAT w589416424 nor its booth w1459251521 is in the record; the OAT is not drawn.');

  // Gajendra Circle in front of the library and the Administration Building: the island w1458957614
  const gcR = ring(ID.GC) ?? (lib ? F.en(centreOf(lib), GC_ISLAND) : null);
  if (gcR) gajendraCircle(C, gcR, F);

  // the stadium's covered stand on the west straight (w1459251518, facing the track w27768533)
  const trackR = ring(ID.TRACK);
  const standR = ring(ID.STAND) ?? (sac ? F.en(centreOf(sac), STAND) : null);
  const trackC = trackR ? centreOf(trackR) : sac ? F.off(centreOf(sac), TRACK_CENTRE[0], TRACK_CENTRE[1]) : null;
  if (standR && trackC) grandstand(C, standR, trackC);
  // the Black Buck Habitat's fence east of Himalaya (w589916791)
  const bbRing: V2[] | null = ring(ID.BLACKBUCK) ?? (him ? F.en(centreOf(him), BLACKBUCK) : null);
  if (bbRing) fence(C, bbRing);

  // the main gate on Sardar Patel Road: the gate node n268789828; the canopies and the island are traced from the bus
  // platform w1500746768
  const plat = ring(ID.PLATFORM);
  const gateF = feat(ID.GATE)?.pt;
  const gateP: V2 | null = gateF ?? (plat ? F.off(centreOf(plat), GATE[0], GATE[1]) : null);
  if (plat) { done.add(ID.PLATFORM); busShelter(C, plat); }
  if (gateP && plat) {
    const pc = centreOf(plat);
    mainGate(C, group, F, gateP, F.en(pc, CANOPIES), F.off(pc, ROUNDABOUT[0], ROUNDABOUT[1]));
  } else if (gateP) {
    mainGate(C, group, F, gateP, [F.off(gateP, -36.1, -46.3), F.off(gateP, -26.0, -65.2)], F.off(gateP, -80.0, -114.1));
  } else notes.push('Neither the gate n268789828 nor the bus platform w1500746768 is in the record; the main gate is not drawn.');

  // the compound wall, open where mapped roads cross it
  const wall = feat(ID.WALL);
  if (wall?.ring && admin) {
    const ac = centreOf(admin);
    const gaps = ROAD_GAPS.map(([e, n, r]) => [F.off(ac, e, n), r] as [V2, number]);
    if (gateP) gaps.push([F.off(gateP, 23, 13), 6.8]);
    boundary(M, wall.ring, 2.3, { mat: 'offwhite', cop: 'concrete', closed: true, step: 30, gaps });
  }

  // shrines on their mapped points (a mapped hut under a shrine point becomes the shrine)
  for (const s of kit.features(lm, 'shrine')) {
    if (!s.pt) continue;
    const under = blds.find((f) => inside(s.pt!, f.ring!) && ringArea(f.ring!) < 400);
    if (under) done.add(under.id);
    const g = M.g(s.pt[0], s.pt[1]);
    shrine(M, s.pt, g, Math.atan2(F.east[1], F.east[0]) * -1, under ? Math.min(1.3, Math.sqrt(ringArea(under.ring!)) / 6) : 0.9);
  }
  // the aircraft on display outside Aerospace Engineering
  let k = 0;
  for (const a of kit.features(lm, 'historic')) {
    if (!a.pt || a.t?.historic !== 'aircraft') continue;
    jet(M, a.pt, M.g(a.pt[0], a.pt[1]), (k++ ? 0.4 : -1.2) + Math.atan2(-F.north[1], F.north[0]), { skin: k === 1 ? 'steel' : 'paintGreen' });
  }
  // ground storage tanks
  for (const t of kit.features(lm, 'tank')) {
    if (!t.ring) continue;
    const c = centreOf(t.ring), r = Math.sqrt(ringArea(t.ring) / Math.PI), g = M.g(c[0], c[1]);
    M.G.post('concrete', c[0], c[1], g - 0.5, g + 4.2, r, r, 14);
    M.G.post('darkConcrete', c[0], c[1], g + 4.2, g + 4.6, r + 0.15, r * 0.3, 14);
  }

  // ================================================================ every other building
  let n = 0;
  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    plainBuilding(C, f, hOf(f, 6));
    n++;
  }

  // ================================================================ deer and blackbuck
  const rand = mulberry(7);
  const spots: [V2 | null, number, number][] = [];
  if (lib) spots.push([F.off(centreOf(lib), -60, 90), 7, 26]);                  // the lawns west of Gajendra Circle
  if (sac) spots.push([F.off(centreOf(sac), -80, 150), 8, 40]);                 // the open ground between the SAC and the stadium
  if (boothR) spots.push([F.off(centreOf(boothR), -55, 25), 5, 22]);            // the woods by the OAT
  else if (oatR) spots.push([F.off(centreOf(oatR), -76, 45), 5, 22]);
  if (him) spots.push([centre(ID.LAWNS), 4, 14]);                               // Himalaya Lawns
  if (plat) spots.push([F.off(centreOf(plat), -60, -150), 6, 30]);              // the forest along the gate drive
  for (const [c, cnt, spread] of spots) if (c) herd(C, 'chital', c, cnt, spread, { avoid: footprints, rand, males: 0.35 });
  if (bbRing) herd(C, 'blackbuck', centreOf(bbRing), 12, 30, { within: inset(bbRing, 3), rand, males: 0.4 });

  C.build(group);
  notes.unshift(`IIT Madras: the Administration Building with its egg-crate sunbreakers and lettered east end, the Central Library, `
    + `the SAC, IC&SR, Himalaya Mess, the hostels named after rivers and ${n} other buildings on their mapped footprints at their `
    + `2.5D or OSM heights; Gajendra Circle with its two elephants under the fountain, the OAT bowl with its stage and screen, `
    + `the stadium stand, the Black Buck Habitat and the main gate on their mapped outlines and points, the gate's name wall `
    + `and canopies traced from imagery; facades, the herds of spotted deer and blackbuck and the aircraft types are `
    + `illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== utilities

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
const pick = <T,>(xs: T[], k: number): T => xs[k % xs.length];

/** A cheap six-sided rooftop water tank unit (side and top only). */
function tankKey(C: Campus, mat: MKey): string {
  return C.M.custom('tank6', mat, () => {
    const g = new THREE.CylinderGeometry(0.5, 0.5, 1, 6, 1, true).translate(0, 0.5, 0).toNonIndexed();
    const top = new THREE.CircleGeometry(0.5, 6).rotateX(-Math.PI / 2).translate(0, 1, 0).toNonIndexed();
    const pos = [...(g.getAttribute('position').array as Float32Array), ...(top.getAttribute('position').array as Float32Array)];
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.computeVertexNormals();
    return out;
  });
}

/** Every plain building, by its use (name and tags) and size: hostels, quarters, academic blocks, sheds, huts. */
function plainBuilding(C: Campus, f: LocalFeature, h: number) {
  const M = C.M, r = f.ring!, A = ringArea(r), nm = f.n ?? '', k = hash(f.id);
  const isHostel = HOSTEL.test(nm), isAcad = f.t?.building === 'university' || ACAD.test(nm), isHome = HOME.test(nm);
  const holes = (f.holes ?? []).filter((q) => q.length >= 3);
  if (holes.length) {
    // courtyard hostels and blocks (OSM inner rings): walls round the courts too
    const res = courtLean(C, r, holes, h, { wall: pick<MKey>(isHostel ? ['cream', 'offwhite', 'cream', 'lime'] : ['white', 'offwhite', 'cladding'], k), glass: 'darkGlass',
      floor: isHostel ? 3.25 : 3.8, band: 0.44, mode: isHostel ? 'home' : 'office', share: 0.55 });
    if (isHostel) {
      const t = tankKey(C, 'black');
      for (const p of inset(r, 2.5).filter((_, i) => i % 4 === 0).slice(0, 6)) if (inside(p, r) && !holes.some((q) => inside(p, q))) M.put(t, p[0], res.top, p[1], 0, 1.7, 1.6, 1.7);
    }
    return;
  }
  if (isHostel) {
    // cream and off-white blocks with long window rows, black tanks on the roof
    const res = lean(C, r, h, { wall: pick<MKey>(['cream', 'offwhite', 'cream', 'lime'], k), roof: 'concrete', glass: 'darkGlass', floor: 3.25, band: 0.44, mode: 'home', share: 0.58, minEdge: 5 });
    const c = centreOf(r), t = tankKey(C, 'black');
    for (let i = 0; i < Math.min(6, Math.round(A / 450)); i++) {
      const p: V2 = [c[0] + Math.cos(i * 2.4) * Math.sqrt(A) * 0.22, c[1] + Math.sin(i * 2.4) * Math.sqrt(A) * 0.22];
      if (inside(p, r)) M.put(t, p[0], res.top, p[1], 0, 1.7, 1.6, 1.7);
    }
    return;
  }
  if (isHome || (!isAcad && A < 260 && h < 12)) {
    // staff quarters and small houses: washed walls, a few windows lit, a tank on every other roof
    const res = lean(C, r, h, { wall: pick<MKey>(['offwhite', 'cream', 'white', 'sand', 'lime', 'pinkWash'], k), roof: pick<MKey>(['concrete', 'concrete', 'darkConcrete', 'terracotta'], k >> 4), glass: 'darkGlass', floor: 3.1, band: 0.4, mode: 'home', share: 0.45, minEdge: 6, coping: null });
    if (A > 60 && (k & 1)) { const c = centreOf(r); M.put(tankKey(C, k & 2 ? 'black' : 'white'), c[0], res.top, c[1], 0, 1.4, 1.3, 1.4); }
    return;
  }
  if (h < 7.5 && A > 450) {
    // laboratories and workshops: metal-roofed sheds with high windows
    lean(C, r, h, { wall: pick<MKey>(['offwhite', 'cladding', 'cream'], k), roof: pick<MKey>(['darkConcrete', 'steel', 'darkConcrete', 'roofBlue', 'concrete'], k >> 2), shedUnder: 7.5 });
    return;
  }
  // academic and office blocks: white or grey walls, ribbon windows, solar tables on the bigger roofs
  const res = lean(C, r, h, { wall: pick<MKey>(['white', 'offwhite', 'cladding', 'white', 'cream'], k), roof: 'concrete', glass: pick<MKey>(['darkGlass', 'darkGlass', 'glassBlue'], k >> 3), floor: 3.8, band: 0.46, share: 0.38, minEdge: 7 });
  if (A > 500 && h < 30 && (k % 3) !== 0) solar(M, r, res.top + 0.05, { share: 0.55, margin: 2.5, mat: 'darkGlass' });
}

// ================================================================================================== Administration Building

/**
 * The Administration Building: a white slab of seven storeys. Its long faces are egg-crate sunbreakers (white fins on
 * a 1.5 m bay and a shelf at every floor over dark glass, some cells lit at night); the ground storey is glazed and set
 * back; the curved east end is blank but for ADMINISTRATION in dark letters reading down; the entrance canopy is on the
 * south face near that end.
 */
function adminBuilding(C: Campus, r: V2[], h: number, F: EN) {
  const M = C.M, st = seat(M, r), y0 = st.y, top = y0 + h;
  M.G.walls('white', r, st.lo - 1.5, top);
  M.G.cap('concrete', inset(r, 0.35), top - 0.2, 1);
  wallsIn(M, 'white', inset(r, 0.35), top - 0.2, top);
  capHoles(M, 'offwhite', r, [inset(r, 0.35)], top);
  const es = ringEdges(r, 1);
  const long = es.filter((e) => e.len > 30);
  const ends = es.filter((e) => e.len <= 30);
  const fin = M.unit('fin', 'white'), shelf = M.unit('bar', 'white');
  const gf = 3.6, fl = (h - gf - 0.6) / 6;
  for (const e of long) {
    // ground storey glazing, a share lit
    for (let u = 1.2; u + 3 < e.len; u += 3.2) M.wallQuad(M.rand() < 0.6 ? warm('darkGlass') : 'darkGlass', e, u, u + 2.9, y0 + 0.5, y0 + 3.0, 0.04);
    // egg-crate: glass behind, fins and shelves in front
    const bays = Math.max(1, Math.round((e.len - 1) / 1.5));
    for (let f = 0; f < 6; f++) {
      const ya = y0 + gf + f * fl;
      const busy = M.rand() < 0.55;
      let on = false, run = 0;
      for (let b = 0; b < bays; b += 2) {
        if (--run <= 0) { on = busy ? M.rand() < 0.75 : M.rand() < 0.1; run = 2 + Math.floor(M.rand() * 5); }
        const u0 = 0.5 + (b * (e.len - 1)) / bays, u1 = 0.5 + (Math.min(bays, b + 2) * (e.len - 1)) / bays;
        M.wallQuad(on ? warm('darkGlass') : 'darkGlass', e, u0, u1, ya + 0.15, ya + fl - 0.15, 0.03);
      }
      const p = at(e, e.len / 2, 0.05);
      M.onWall(shelf, p[0], ya, p[1], e.n, e.len, 0.16, 0.85);
    }
    const pt = at(e, e.len / 2, 0.05);
    M.onWall(shelf, pt[0], top - 0.3, pt[1], e.n, e.len, 0.5, 0.95);
    for (let b = 0; b <= bays; b++) {
      const p = at(e, 0.5 + (b * (e.len - 1)) / bays, 0.05);
      M.onWall(fin, p[0], y0 + gf - 0.1, p[1], e.n, 0.18, h - gf - 0.4, 0.85);
    }
  }
  // the east end: blank, with the name reading down; the west end with a slit of stair windows
  const east = F.east;
  const eastEnd = ends.sort((a, b) => (b.n[0] * east[0] + b.n[1] * east[1]) - (a.n[0] * east[0] + a.n[1] * east[1]))[0];
  if (eastEnd) {
    const letters = 'ADMINISTRATION';
    const lh = Math.min(1.05, (h - 3.5) / (letters.length * 1.3));
    const p = at(eastEnd, eastEnd.len * 0.68, 0.02);
    for (let i = 0; i < letters.length; i++) {
      sign(M, letters[i], { at: p, y: top - 1.6 - (i + 1) * lh * 1.3, n: eastEnd.n, h: lh, mat: 'darkSteel', depth: 0.08 });
    }
  }
  const westEnd = ends.sort((a, b) => (a.n[0] * east[0] + a.n[1] * east[1]) - (b.n[0] * east[0] + b.n[1] * east[1]))[0];
  if (westEnd) for (let y = y0 + gf; y + 1.6 < top - 0.8; y += fl) M.wallQuad(M.rand() < 0.4 ? warm('darkGlass') : 'darkGlass', westEnd, westEnd.len / 2 - 0.6, westEnd.len / 2 + 0.6, y + 0.4, y + 1.9, 0.04);
  // the entrance canopy on the south face, near the east end
  const south = facing(r, F.dir(0, -1), 20);
  if (south) {
    const nearEast = (south.a[0] - south.b[0]) * east[0] + (south.a[1] - south.b[1]) * east[1] > 0 ? 6 : south.len - 18;
    const a = at(south, nearEast, 0), b = at(south, nearEast + 12, 0);
    const e2 = edgeOf(a, b, at(south, nearEast + 6, 1));
    const c0 = at(e2, 0, 4.2), c1 = at(e2, 12, 4.2), cm = at(e2, 6, 2.1);
    M.G.box('white', cm[0], y0 + 3.55, cm[1], 12.4, 0.35, 4.4, Math.atan2(-e2.t[1], e2.t[0]));
    for (const c of [c0, c1]) M.G.post('white', c[0], c[1], y0 - 0.5, y0 + 3.4, 0.18, 0.18, 8);
  }
  plant(M, inset(r, 3), top - 0.2, { density: 0.08, kinds: ['tank', 'ahu'] });
}

// ================================================================================================== Central Library

/**
 * The Central Library (the Millennium building, 2000): white with ribbon windows over its two wings, a blue glass front
 * and a glass tower in the inner corner of its V (the entrance, facing the avenue to the west), CENTRAL LIBRARY in red
 * letters over the portico, a pyramid skylight over the middle and solar tables on the wings.
 */
function centralLibrary(C: Campus, group: THREE.Group, r: V2[], h: number) {
  const M = C.M;
  const body = h - 3.5;
  const res = lean(C, r, body, { wall: 'offwhite', glass: 'glassBlue', floor: 4.2, band: 0.5, share: 0.45, lobby: 4.6, minEdge: 4 });
  const y0 = res.y0, top = res.top;
  // the inner face of the V: the edge with the most west-facing normal among the long edges near the middle
  const c = centreOf(r);
  // the front: the long straight west facade towards the avenue from Gajendra Circle (the longest edge)
  const front = ringEdges(r, 8).sort((a, b) => b.len - a.len)[0];
  if (front) {
    // a blue curtain wall over the upper floors of the front, and a glass tower rising above the roof at its middle
    for (let y = y0 + 4.6; y + 3.6 < top - 0.5; y += 4.2) M.wallQuad(M.rand() < 0.5 ? warm('glassBlue') : 'glassBlue', front, 0.8, front.len - 0.8, y + 0.2, y + 4.0, 0.12);
    const tc = at(front, front.len / 2, -3.2), yaw = -Math.atan2(front.t[1], front.t[0]);
    M.G.box('glassBlue', tc[0], y0 + (h + 0.2) / 2, tc[1], 7.2, h + 0.2, 6.0, yaw);
    M.G.box('offwhite', tc[0], y0 + h + 0.3, tc[1], 7.8, 0.6, 6.6, yaw);
    // the portico: a deep white fascia on square piers, CENTRAL LIBRARY on its face
    const pc = at(front, front.len / 2, 4.5);
    M.G.box('white', pc[0], y0 + 6.3, pc[1], 14.0, 1.6, 9.2, yaw);
    for (const s of [-1, 1]) for (const d of [1.2, 8.6]) {
      const p = at(front, front.len / 2 + s * 6.2, d);
      M.G.box('white', p[0], y0 + 2.6, p[1], 0.8, 5.6, 0.8, yaw);
    }
    label(C, group, 'CENTRAL LIBRARY', at(front, front.len / 2, 9.15), y0 + 6.3, front.n,
      { h: 0.9, color: '#a8322c', maxW: 12.5, font: '"Times New Roman", Georgia, serif', glow: 0.45, off: 0.02 });
  }
  // a pyramid skylight with a terracotta crown over the link between the wings (the centroid lies in the open court):
  // the point 8 m inside the front, at its middle
  const sc = front ? at(front, front.len / 2, -11) : c;
  const pts: V3[] = [[-5, 0, -5], [5, 0, -5], [5, 0, 5], [-5, 0, 5]].map(([x, , z]) => [sc[0] + x, top, sc[1] + z] as V3);
  const apex: V3 = [sc[0], top + 4.2, sc[1]];
  for (let i = 0; i < 4; i++) M.G.triF(i % 2 ? 'glass' : 'glassBlue', pts[i], pts[(i + 1) % 4], apex, [pts[i][0] + pts[(i + 1) % 4][0] - 2 * sc[0], 1, pts[i][2] + pts[(i + 1) % 4][2] - 2 * sc[1]]);
  M.G.post('terracotta', sc[0], sc[1], top + 3.4, top + 5.0, 1.3, 0.2, 4);
  solar(M, inset(r, 2.5), top + 0.05, { share: 0.6, margin: 2, mat: 'darkGlass' });
}

// ================================================================================================== SAC and IC&SR

/** The Students Activity Centre: sand-coloured stone walls, a glazed band high up, a ridged metal roof with a steel frame
 * on it, and a curved glazed entrance bay on its south face. */
function sacBuilding(C: Campus, r: V2[], h: number, F: EN) {
  const M = C.M, st = seat(M, r), y0 = st.y, eaves = y0 + h - 2.2;
  M.G.walls('sand', r, st.lo - 1.5, eaves);
  for (const e of ringEdges(r, 8)) {
    M.wallQuad('stone', e, 0, e.len, y0 + 0.0, y0 + 0.9, 0.05);
    M.wallQuad(M.rand() < 0.5 ? warm('glass') : 'glass', e, 1.5, e.len - 1.5, eaves - 3.4, eaves - 0.9, 0.05);
    M.wallQuad('offwhite', e, 0, e.len, eaves - 0.6, eaves, 0.12);
  }
  // the roof: low ridges along the long axis (a 10 m pitch), steel sheeting, each half-strip a plane
  const A = axes(r), c = centreOf(r), ax: V2 = [Math.cos(A.ang), Math.sin(A.ang)];
  const ridge = (p: V2) => { const v = A.U(p)[1] - A.v0; const ph = ((v % 10) + 10) % 10; return eaves + 0.3 + 1.9 * (1 - Math.abs(ph - 5) / 5); };
  for (let v = A.v0; v < A.v1 - 0.01; v += 5) {
    const strip = A.cut(A.u0 - 1, A.u1 + 1, v, Math.min(A.v1, v + 5));
    if (strip.length >= 3) M.G.cap('steel', strip, ridge, 1);
  }
  M.G.walls('steel', r, eaves, (p) => ridge(p), 2.5);
  // the steel frame standing on the roof
  for (const s of [-1, 1]) {
    const a: V2 = [c[0] + ax[0] * 14 + ax[1] * s * 4, c[1] + ax[1] * 14 - ax[0] * s * 4], b: V2 = [c[0] - ax[0] * 14 + ax[1] * s * 4, c[1] - ax[1] * 14 - ax[0] * s * 4];
    M.G.beam('darkSteel', [a[0], eaves + 4.2, a[1]], [b[0], eaves + 4.2, b[1]], 0.3, 0.3);
    for (const p of [a, b]) M.G.post('darkSteel', p[0], p[1], eaves + 1.5, eaves + 4.2, 0.12, 0.12, 4);
  }
  // the curved glazed entrance bay on the south face
  const south = facing(r, F.dir(0, -1), 20);
  if (south) {
    const m = at(south, south.len / 2, 0);
    const bay = 7;
    for (let i = 0; i < 10; i++) {
      const t0 = (Math.PI * i) / 10, t1 = (Math.PI * (i + 1)) / 10;
      const p = (t: number): V2 => [m[0] + south.t[0] * Math.cos(t) * bay + south.n[0] * Math.sin(t) * bay * 0.6, m[1] + south.t[1] * Math.cos(t) * bay + south.n[1] * Math.sin(t) * bay * 0.6];
      const A = p(t0), B = p(t1), n: V3 = [(A[0] + B[0]) / 2 - m[0], 0, (A[1] + B[1]) / 2 - m[1]];
      M.G.quad(i % 3 ? 'glass' : warm('glass'), [A[0], y0, A[1]], [B[0], y0, B[1]], [B[0], eaves - 1.0, B[1]], [A[0], eaves - 1.0, A[1]], n);
      M.G.quad('offwhite', [A[0], eaves - 1.0, A[1]], [B[0], eaves - 1.0, B[1]], [m[0], eaves - 1.0, m[1]], [m[0], eaves - 1.0, m[1]], [0, 1, 0]);
      M.G.triF('offwhite', [A[0], eaves - 1.0, A[1]], [B[0], eaves - 1.0, B[1]], [m[0], eaves - 1.0, m[1]], [0, 1, 0]);
    }
  }
}

/** IC&SR: a cream block of five floors round a round glazed atrium, with the octagonal T.T. Jagannathan Auditorium at
 * its north-west under a pyramid roof. */
function icsrBuilding(C: Campus, r: V2[], h: number, F: EN) {
  const M = C.M;
  const res = lean(C, r, h, { wall: 'cream', glass: 'glassBlue', floor: 3.9, band: 0.5, share: 0.42, lobby: 4.4, minEdge: 3 });
  const c = centreOf(r);
  // the atrium drum and its low glass dome
  M.G.post('glass', c[0], c[1], res.top - 0.2, res.top + 2.2, 5.5, 5.5, 16, true);
  dome(M, 'glassBlue', c, res.top + 2.2, 5.6, 2.4, 'round', 16, 4);
  // the auditorium: an octagonal pyramid roof over the north-west lobe (traced from imagery)
  const ac = F.off(c, -27.5, 22.5);
  if (inside(ac, r)) {
    M.G.post('offwhite', ac[0], ac[1], res.top - 2.0, res.top + 0.8, 8.5, 8.5, 8, true);
    M.G.post('roofRed', ac[0], ac[1], res.top + 0.8, res.top + 5.6, 9.2, 0.6, 8);
  }
}

// ================================================================================================== Himalaya

/**
 * Himalaya Mess: three floors in cream with white trim. Seen from above (Esri imagery) it is two square wings set
 * diagonally west and east under hipped tiled roofs, joined by a fan-shaped hall facing the lawns to the south and a
 * flat-roofed block to the north, with two small courts between them. The entrance bay on the hall's south face is dark
 * glass between white piers under a pergola with HIMALAYA on it, a tiled porch in front.
 */
function himalaya(C: Campus, r: V2[], court: V2[], h: number, lawns: V2 | null, F: EN) {
  const M = C.M, st = seat(M, r), y0 = st.y, eaves = y0 + h - 1.6;
  M.G.walls('cream', r, st.lo - 1.5, eaves);
  wallsIn(M, 'cream', court, y0 - 0.5, eaves);
  const fl = (eaves - y0 - 0.6) / 3;
  const faces: Edge[] = [...ringEdges(r, 3), ...ringEdges(court, 3).map((e) => ({ ...e, n: [-e.n[0], -e.n[1]] as V2 }))];
  for (const e of faces) {
    for (let f = 0; f < 3; f++) {
      const ya = y0 + 0.9 + f * fl;
      for (let u = 1.0; u + 1.4 < e.len - 0.6; u += 2.6) M.wallQuad(M.rand() < 0.5 ? warm('darkGlass') : 'darkGlass', e, u, u + 1.4, ya, ya + 1.6, 0.04);
      M.wallQuad('white', e, 0, e.len, ya - 0.35, ya - 0.1, 0.08);
    }
    M.wallQuad('white', e, 0, e.len, eaves - 0.45, eaves, 0.1);
  }
  // split the plan in its compass frame: the wings beyond 12 m east and west of the centre, the middle between them
  const c = centreOf(r);
  const toEN = (p: V2): V2 => [(p[0] - c[0]) * F.east[0] + (p[1] - c[1]) * F.east[1], (p[0] - c[0]) * F.north[0] + (p[1] - c[1]) * F.north[1]];
  const back = (q: V2[]) => q.map(([e, n]) => F.off(c, e, n));
  const en = r.map(toEN);
  const west = back(clip(en, 0, -12, false)), east = back(clip(en, 0, 12, true));
  const middle = back(clip(clip(en, 0, -12, true), 0, 12, false));
  // hipped roofs on the wings: a fan of tiled slopes up to an apex over each wing, with a dark eaves line
  for (const w of [west, east]) {
    if (w.length < 3) continue;
    const wc = centreOf(w), apex: V3 = [wc[0], eaves + 6.0, wc[1]];
    const o = inset(w, -0.6);
    for (let i = 0; i < o.length; i++) {
      const a = o[i], b = o[(i + 1) % o.length];
      M.G.triF('terracotta', [a[0], eaves, a[1]], [b[0], eaves, b[1]], apex, [(a[0] + b[0]) / 2 - wc[0], 2, (a[1] + b[1]) / 2 - wc[1]]);
      M.G.quad('darkConcrete', [a[0], eaves, a[1]], [b[0], eaves, b[1]], [b[0], eaves - 0.25, b[1]], [a[0], eaves - 0.25, a[1]], [(a[0] + b[0]) / 2 - wc[0], 0, (a[1] + b[1]) / 2 - wc[1]]);
    }
    M.G.post('roofRed', apex[0], apex[2], eaves + 5.6, eaves + 6.4, 0.5, 0.15, 4);
  }
  // the middle: flat terraces with a parapet, open over the courts
  if (middle.length >= 3) {
    const courtM = back(clip(clip(court.map(toEN), 0, -11.4, true), 0, 11.4, false));
    capHoles(M, 'concrete', middle, courtM.length >= 3 ? [courtM] : [], eaves + 0.05);
    for (const e of ringEdges(middle, 1)) M.wallQuad('white', e, 0, e.len, eaves, eaves + 0.9, 0.02);
    plant(M, inset(middle, 3), eaves + 0.05, { density: 0.1, kinds: ['tank', 'ahu'] });
  }
  // the entrance bay towards the lawns
  if (lawns) {
    const front = ringEdges(r, 10).map((e) => ({ e, d: Math.hypot((e.a[0] + e.b[0]) / 2 - lawns[0], (e.a[1] + e.b[1]) / 2 - lawns[1]) })).sort((a, b) => a.d - b.d)[0]?.e;
    if (front) {
      const u0 = front.len / 2 - 6, u1 = front.len / 2 + 6;
      M.wallBox('cream', front, u0 - 1.2, u1 + 1.2, y0 - 0.5, eaves + 2.8, 1.8);
      M.wallQuad('darkGlass', front, u0, u1, y0 + 0.4, eaves + 2.0, 1.85);
      for (let u = u0; u < u1 - 0.5; u += 3) M.wallQuad(warm('glass'), front, u + 0.3, u + 2.4, y0 + 4.8, eaves + 1.6, 1.86);
      for (const u of [u0 - 0.6, u1 + 0.6]) M.wallBox('white', front, u - 0.5, u + 0.5, y0 - 0.5, eaves + 3.0, 2.2);
      // pergola and the name on it
      const pf = M.unit('box', 'white');
      for (let u = u0 - 1; u <= u1 + 1; u += 1.2) { const p = at(front, u, 2.8); M.put(pf, p[0], eaves + 2.8, p[1], -Math.atan2(front.t[1], front.t[0]), 0.18, 0.35, 2.4); }
      const ps = at(front, front.len / 2, 3.95);
      sign(M, 'HIMALAYA', { at: ps, y: eaves + 3.25, n: front.n, h: 0.85, mat: 'paintOrange@0.6', depth: 0.12 });
      // a tiled porch roof on two white columns
      const pc = at(front, front.len / 2, 6.5), yaw = -Math.atan2(front.t[1], front.t[0]);
      M.G.box('terracotta', pc[0], y0 + 4.6, pc[1], 7.5, 0.45, 5.5, yaw);
      for (const s of [-1, 1]) { const p = at(front, front.len / 2 + s * 3.0, 8.6); M.G.post('white', p[0], p[1], y0 - 0.4, y0 + 4.4, 0.25, 0.25, 8); }
    }
  }
}

// ================================================================================================== swimming pool

/** The swimming pool: an open deck over the mapped outline with the 50 m pool along its long arm, the diving pool in the
 * short arm under a three-level diving tower, lane ropes, starting blocks and a low changing block at the east end. */
function swimmingPool(C: Campus, r: V2[], F: EN) {
  const M = C.M, st = seat(M, r), y = st.y + 0.45;
  M.G.walls('concrete', r, st.lo - 1.0, y);
  const es = ringEdges(r, 1).sort((a, b) => b.len - a.len);
  const ax = es[0].t, nx: V2 = [-ax[1], ax[0]], c = centreOf(r);
  // split the L into its arms: sample the outline in the long-axis frame
  const U = (p: V2) => (p[0] - c[0]) * ax[0] + (p[1] - c[1]) * ax[1], V = (p: V2) => (p[0] - c[0]) * nx[0] + (p[1] - c[1]) * nx[1];
  const P = (u: number, v: number): V2 => [c[0] + ax[0] * u + nx[0] * v, c[1] + ax[1] * u + nx[1] * v];
  const us = r.map(U), vs = r.map(V);
  const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
  // the long arm is the band (in v) where the outline is full length; find it by testing the middle of each v band
  const full = (v: number) => inside(P(u0 + 2, v), r) && inside(P(u1 - 2, v), r);
  let vb0 = v1, vb1 = v0;
  for (let v = v0 + 1; v < v1; v += 0.5) if (full(v)) { vb0 = Math.min(vb0, v); vb1 = Math.max(vb1, v); }
  if (vb1 - vb0 < 10) { vb0 = v0 + 2; vb1 = v1 - 2; }
  const deck: MKey = 'concrete', water: MKey = 'paintCyan@0.25';
  const holes: V2[][] = [];
  const rect = (a0: number, a1: number, b0: number, b1: number): V2[] => [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
  const basin = (rr: V2[]) => { holes.push(rr); M.G.cap(water, rr, y - 0.25, 1); wallsIn(M, 'white', rr, y - 0.45, y); };
  // the main pool: 50 m by 21 m, centred in the long arm
  const um = (u0 + u1) / 2, vm = (vb0 + vb1) / 2, L = Math.min(50, u1 - u0 - 5), W = Math.min(21, vb1 - vb0 - 4);
  const main = rect(um - L / 2, um + L / 2, vm - W / 2, vm + W / 2);
  basin(main);
  for (let k = 1; k < 8; k++) {
    const v = vm - W / 2 + (W * k) / 8;
    M.G.beam(k % 2 ? 'paintYellow' : 'paintBlue', [P(um - L / 2, v)[0], y - 0.2, P(um - L / 2, v)[1]], [P(um + L / 2, v)[0], y - 0.2, P(um + L / 2, v)[1]], 0.08, 0.06);
  }
  const blk = M.unit('box', 'white');
  for (let k = 0; k < 8; k++) { const p = P(um - L / 2 - 0.5, vm - W / 2 + (W * (k + 0.5)) / 8); M.put(blk, p[0], y, p[1], 0, 0.6, 0.7, 0.6); }
  // the diving pool in the short arm
  const sideV = (v0 + v1) / 2 < vm ? [v0 + 2.5, vb0 - 0.5] : [vb1 + 0.5, v1 - 2.5];
  const armU = us.filter((_, i) => vs[i] < vb0 - 1 || vs[i] > vb1 + 1);
  if (armU.length >= 2 && sideV[1] - sideV[0] > 8) {
    const a0 = Math.min(...armU) + 2.5, a1 = Math.max(...armU) - 2.5;
    const dU = Math.min(20, a1 - a0 - 8), dc = a0 + dU / 2 + 1;
    const dive = rect(dc - dU / 2, dc + dU / 2, sideV[0], sideV[1]);
    basin(dive);
    // the diving tower on the far side of the diving pool from the main pool
    const tp = P(dc, sideV[0] < vb0 ? sideV[0] - 1.0 : sideV[1] + 1.0);
    for (const [hh, w] of [[3, 2.5], [5, 2.5], [7.5, 2.5]]) M.G.box('white', tp[0], y + hh, tp[1], w, 0.3, 2.2);
    M.G.box('concrete', tp[0], y + 3.75, tp[1], 1.2, 7.5, 1.6);
    // the changing block beyond the diving pool
    const cb = rect(a1 - Math.max(6, a1 - (dc + dU / 2) - 2), a1, sideV[0], sideV[1]);
    if (ringArea(cb) > 30) lean(C, cb, 4.2, { wall: 'white', roof: 'concrete', glass: 'darkGlass', mode: 'none', y0: y - 0.45 });
  }
  capHoles(M, deck, r, holes, y);
  // a low fence round the deck
  for (const e of ringEdges(r, 2)) {
    const a = at(e, 0, -0.3), b = at(e, e.len, -0.3);
    M.G.quad('darkSteel', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + 1.2, b[1]], [a[0], y + 1.2, a[1]], [e.n[0], 0, e.n[1]], true);
  }
  void F;
}

// ================================================================================================== the OAT

/**
 * The Open Air Theatre (1962), "designed after the Roman amphitheater": a bowl of concrete tiers round a paved arena
 * with concentric rings, built up on an earth bank, open to the south-east where the raised stage (120 x 80 ft) stands
 * before the screen wall (50 x 24 ft) between trees; the projection booth stands on its mapped outline at the top of
 * the tiers opposite the stage.
 */
function oat(C: Campus, c: V2, away: V2, rOut: number, boothRing: V2[] | null) {
  const M = C.M, g = M.g(c[0], c[1]);
  // the bowl fills the mapped outline: the walk round the top 7 to 3 m inside it, the planted bank down to 1 m outside
  const Rb = Math.max(28, rOut - 3.0), R1 = Rb - 4.0, R0 = 15.5, tiers = 14, rise = 0.34, tread = (R1 - R0) / tiers;
  // the axis: from the booth through the centre to the stage
  const ax: V2 = away;
  const al = Math.hypot(ax[0], ax[1]) || 1;
  const dir: V2 = [ax[0] / al, ax[1] / al];
  const th0 = Math.atan2(dir[1], dir[0]);
  const gap = 0.78; // half-angle of the opening at the stage (radians)
  const seg = 44;
  const P = (r: number, t: number): V2 => [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r];
  for (let k = 0; k < tiers; k++) {
    const ra = R0 + k * tread, rb = ra + tread, ya = g + k * rise, yb = ya + rise;
    for (let i = 0; i < seg; i++) {
      const t0 = th0 + gap + ((Math.PI * 2 - 2 * gap) * i) / seg, t1 = th0 + gap + ((Math.PI * 2 - 2 * gap) * (i + 1)) / seg;
      const a0 = P(ra, t0), a1 = P(ra, t1), b0 = P(rb, t0), b1 = P(rb, t1);
      const tm = (t0 + t1) / 2;
      M.G.quad(k % 2 ? 'concrete' : 'stone', [a0[0], yb, a0[1]], [a1[0], yb, a1[1]], [b1[0], yb, b1[1]], [b0[0], yb, b0[1]], [0, 1, 0]);
      M.G.quad('darkConcrete', [a0[0], ya, a0[1]], [a1[0], ya, a1[1]], [a1[0], yb, a1[1]], [a0[0], yb, a0[1]], [-Math.cos(tm), 0, -Math.sin(tm)]);
    }
  }
  // radial aisles as lighter strips on the tiers
  const aisle = M.unit('box', 'offwhite');
  for (let a = 0; a < 9; a++) {
    const t = th0 + gap + 0.18 + ((Math.PI * 2 - 2 * gap - 0.36) * a) / 8;
    for (let k = 0; k < tiers; k++) {
      const p = P(R0 + (k + 0.5) * tread, t);
      M.put(aisle, p[0], g + (k + 1) * rise, p[1], -t, tread, 0.04, 1.3);
    }
  }
  // the earth bank behind the top tier, planted
  const ytop = g + tiers * rise;
  for (let i = 0; i < seg; i++) {
    const t0 = th0 + gap + ((Math.PI * 2 - 2 * gap) * i) / seg, t1 = th0 + gap + ((Math.PI * 2 - 2 * gap) * (i + 1)) / seg;
    const a0 = P(R1, t0), a1 = P(R1, t1), b0 = P(Rb + 4, t0), b1 = P(Rb + 4, t1), m0 = P(Rb, t0), m1 = P(Rb, t1);
    const tm = (t0 + t1) / 2, out: V3 = [Math.cos(tm), 1.2, Math.sin(tm)];
    M.G.quad('concrete', [a0[0], ytop, a0[1]], [a1[0], ytop, a1[1]], [m1[0], ytop, m1[1]], [m0[0], ytop, m0[1]], [0, 1, 0]);
    M.G.quad('grass', [m0[0], ytop, m0[1]], [m1[0], ytop, m1[1]], [b1[0], M.g(b1[0], b1[1]) - 0.3, b1[1]], [b0[0], M.g(b0[0], b0[1]) - 0.3, b0[1]], out);
  }
  // the arena: paving with concentric rings and a cross (raised a little above the ground)
  for (const [ra, rb, m] of [[0, 3.2, 'stone'], [3.2, 4.4, 'darkGranite'], [4.4, 8.4, 'stone'], [8.4, 9.6, 'darkGranite'], [9.6, R0, 'stone']] as [number, number, MKey][]) {
    for (let i = 0; i < 40; i++) {
      const t0 = (Math.PI * 2 * i) / 40, t1 = (Math.PI * 2 * (i + 1)) / 40;
      const a0 = P(ra, t0), a1 = P(ra, t1), b0 = P(rb, t0), b1 = P(rb, t1);
      M.G.quad(m, [a0[0], g + 0.12, a0[1]], [a1[0], g + 0.12, a1[1]], [b1[0], g + 0.12, b1[1]], [b0[0], g + 0.12, b0[1]], [0, 1, 0]);
    }
  }
  for (let a = 0; a < 2; a++) {
    const t = th0 + Math.PI / 4 + (a * Math.PI) / 2;
    const p = P(9.0, t), q = P(-9.0, t);
    M.G.beam('darkGranite', [p[0], g + 0.14, p[1]], [q[0], g + 0.14, q[1]], 0.8, 0.05);
  }
  // the stage: square at the back, its front bulging towards the arena, a terracotta floor on a stone base
  const t: V2 = [-dir[1], dir[0]];
  const SP = (u: number, v: number): V2 => [c[0] + dir[0] * u + t[0] * v, c[1] + dir[1] * u + t[1] * v];
  const uF = R0 + 1.5, uB = R0 + 15.5, sW = 10.5, bulge = 4.0;
  const stage: V2[] = [];
  for (let i = 0; i <= 12; i++) { const ph = -Math.PI / 2 + (Math.PI * i) / 12; stage.push(SP(uF - Math.cos(ph) * bulge, Math.sin(ph) * sW)); }
  stage.push(SP(uB, sW), SP(uB, -sW));
  M.G.walls('stone', stage, g - 0.5, g + 1.2);
  M.G.cap('terracotta', stage, g + 1.2, 1);
  const back = SP(uB, 0);
  // the screen wall at the back of the stage, framed, with wings
  const sw = 15.2, shh = 7.3, sy = g + 1.2;
  const screenC: V2 = [back[0] + dir[0] * 0.6, back[1] + dir[1] * 0.6];
  const yaw = Math.atan2(dir[0], dir[1]);
  M.G.box('offwhite', screenC[0], sy + shh / 2 + 0.5, screenC[1], sw + 1.6, shh + 1.0, 0.8, yaw);
  M.G.quad('white@0.3', [screenC[0] - t[0] * sw / 2 - dir[0] * 0.42, sy + 0.9, screenC[1] - t[1] * sw / 2 - dir[1] * 0.42],
    [screenC[0] + t[0] * sw / 2 - dir[0] * 0.42, sy + 0.9, screenC[1] + t[1] * sw / 2 - dir[1] * 0.42],
    [screenC[0] + t[0] * sw / 2 - dir[0] * 0.42, sy + 0.9 + shh, screenC[1] + t[1] * sw / 2 - dir[1] * 0.42],
    [screenC[0] - t[0] * sw / 2 - dir[0] * 0.42, sy + 0.9 + shh, screenC[1] - t[1] * sw / 2 - dir[1] * 0.42], [-dir[0], 0, -dir[1]]);
  for (const s of [-1, 1]) {
    const p: V2 = [screenC[0] + t[0] * s * (sw / 2 + 2.2), screenC[1] + t[1] * s * (sw / 2 + 2.2)];
    M.G.box('concrete', p[0], sy + 4.4, p[1], 2.6, 8.8, 1.2, yaw);
  }
  // the projection booth on its mapped outline at the top of the tiers
  if (boothRing) lean(C, boothRing, Math.max(3.2, ytop - g + 3.0), { wall: 'offwhite', roof: 'concrete', mode: 'none', y0: g });
  // floodlights on four masts round the rim
  for (const a of [1.3, 2.4, -1.3, -2.4]) {
    const p = P(Rb - 1.0, th0 + a);                                     // on the walk round the top of the tiers
    M.G.post('darkSteel', p[0], p[1], ytop - 0.3, ytop + 9, 0.15, 0.1, 6);
    M.G.box('floodlight', p[0], ytop + 9.2, p[1], 1.2, 0.6, 0.4, -th0 - a);
  }
}

// ================================================================================================== Gajendra Circle

/**
 * Gajendra Circle (Commons: "Gajedra Circle IITM", "Gajendra Circle, IIT.", "Gajendra circle iit madras at night"): the
 * oval island at the meeting of Bonn Avenue and Delhi Avenue inside a black and white kerb; a lawn with round shrubs and
 * two palms; a clipped hedge with a rounded top ringing a raised oval pool with a dark kerb; in the pool the fountain (a
 * black stepped base, the fluted white pedestal with its small grey door, a wide white bowl with a pink rim scalloped on
 * its outer face, a little white dish on a stem and a pink bud finial) and the two life-size elephants, painted charcoal
 * grey with white tusks and green caparisons with a yellow border, standing back to back along the island's long axis
 * with their rumps under the bowl. Green uplights round the pool light it at night, as in the night photograph.
 * Proportions from the photographs: the elephants about 2.5 m to the back, the bowl about 5 m across with its rim about
 * 3.1 m above the water (the satellite view shows the bowl as a white disc about 4.5 to 5 m across).
 */
function gajendraCircle(C: Campus, island: V2[], F: EN) {
  const M = C.M, c = centreOf(island), g = M.g(c[0], c[1]);
  // kerb stones alternating black and white
  const es = ringEdges(island, 0.2);
  let k = 0;
  for (const e of es) {
    const n = Math.max(1, Math.round(e.len / 1.2));
    for (let j = 0; j < n; j++) {
      const a = at(e, (e.len * j) / n, 0.15), b = at(e, (e.len * (j + 1)) / n, 0.15);
      M.G.beam(k++ % 2 ? 'white' : 'black', [a[0], g + 0.05, a[1]], [b[0], g + 0.05, b[1]], 0.3, 0.42);
    }
  }
  // the lawn, raised a little inside the kerb
  M.G.cap('grass', inset(island, 0.2), g + 0.2, 1);
  M.G.walls('grass', inset(island, 0.2), g - 0.3, g + 0.2);
  // the long axis of the island (the elephants face along it)
  let best = 0, ax: V2 = [1, 0];
  for (const p of island) for (const q of island) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > best) { best = d; ax = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; } }
  const dn: V2 = [-ax[1], ax[0]];
  // the half-axes of the island in that frame, so the pool and hedge fit inside it
  let hu = 0, hv = 0;
  for (const p of island) { const dx = p[0] - c[0], dz = p[1] - c[1]; hu = Math.max(hu, Math.abs(dx * ax[0] + dz * ax[1])); hv = Math.max(hv, Math.abs(dx * dn[0] + dz * dn[1])); }
  const pa = Math.min(6.2, hu - 4.4), pb = Math.min(4.0, hv - 2.6);
  // the pool: raised, a dark kerb, the water 0.15 m below its top
  const pool = ellipse(c, ax, pa, pb, 28), kerbO = ellipse(c, ax, pa + 0.35, pb + 0.35, 28);
  const yw = g + 0.45;
  M.G.walls('darkGranite', kerbO, g - 0.3, yw + 0.15);
  wallsIn(M, 'darkGranite', pool, yw - 0.1, yw + 0.15);
  capHoles(M, 'darkGranite', kerbO, [pool], yw + 0.15);
  M.G.cap('paintCyan@0.2', pool, yw, 1);
  // the hedge: a clipped band with a rounded top hugging the pool, 1 m wide and 1 m tall
  hedgeRing(M, c, ax, pa + 1.05, pb + 1.05, 0.5, 1.0, 'green');
  // round shrubs on the lawn at both ends, and two palms
  const bush = M.custom('bush', 'roofGreen', () => new THREE.IcosahedronGeometry(0.5, 0).scale(1, 0.75, 1).translate(0, 0.3, 0).toNonIndexed());
  for (const sd of [-1, 1]) for (const [u, v, r] of [[pa + 2.2, 1.2, 0.5], [pa + 2.2, -1.2, 0.5], [pa + 3.3, 0, 0.45]] as [number, number, number][]) {
    const q: V2 = [c[0] + ax[0] * u * sd + dn[0] * v, c[1] + ax[1] * u * sd + dn[1] * v];
    if (inside(q, inset(island, 0.8))) M.put(bush, q[0], g + 0.15, q[1], k++, r * 2, r * 2, r * 2);
  }
  // two palms: one on the lawn beside the hedge, in front of an elephant (as in the photograph from the road), one at
  // the far end of the island
  for (const [u, v, h] of [[3.4, -(pb + 1.65), 9.5], [-(pa + 2.4), 0, 7.5]] as [number, number, number][]) {
    const q: V2 = [c[0] + ax[0] * u + dn[0] * v, c[1] + ax[1] * u + dn[1] * v];
    if (inside(q, inset(island, 0.35))) C.grove.palm(q[0], q[1], h);
  }
  // the fountain: the black stepped base in the water, the fluted white pedestal, its door on the side towards the
  // library (south-east), the bowl, the rim, the dish and the finial
  M.G.post('black', c[0], c[1], yw - 0.1, yw + 0.22, 1.36, 1.45, 20);
  M.G.post('black', c[0], c[1], yw + 0.22, yw + 0.42, 1.14, 1.2, 20);
  const yP = yw + 1.86;                                                  // the pedestal top, where the bowl starts
  M.G.post('white@0.45', c[0], c[1], yw + 0.42, yP, 1.0, 1.0, 20, true);
  const flute = M.unit('box', 'offwhite@0.45');
  for (let i = 0; i < 20; i++) { const t = (Math.PI * 2 * (i + 0.5)) / 20; M.put(flute, c[0] + Math.cos(t) * 1.0, yw + 0.45, c[1] + Math.sin(t) * 1.0, -t, 0.1, yP - yw - 0.5, 0.1); }
  const doorN = (dn[0] * F.east[0] + dn[1] * F.east[1]) - (dn[0] * F.north[0] + dn[1] * F.north[1]) > 0 ? dn : ([-dn[0], -dn[1]] as V2);
  const dyaw = Math.atan2(doorN[0], doorN[1]);
  M.G.box('white', c[0] + doorN[0] * 1.02, yw + 0.98, c[1] + doorN[1] * 1.02, 0.95, 1.12, 0.08, dyaw);
  M.G.box('darkSteel', c[0] + doorN[0] * 1.06, yw + 0.96, c[1] + doorN[1] * 1.06, 0.72, 0.95, 0.06, dyaw);
  const bowlProf: [number, number][] = [[0.98, 0], [1.45, 0.28], [1.95, 0.62], [2.3, 0.95], [2.48, 1.12]];
  const bowl = new THREE.LatheGeometry(bowlProf.map(([r, h]) => new THREE.Vector2(r, h)), 28).translate(c[0], yP, c[1]);
  M.G.add('white@0.45', bowl); bowl.dispose();
  const yR = yP + 1.12;                                                  // the rim's foot on the bowl
  // the pink rim: an outer band, its flat top, a short inner face, and the white dish inside
  M.G.post('paintPink@0.45', c[0], c[1], yR, yR + 0.24, 2.56, 2.5, 28, true);
  capHoles(M, 'paintPink@0.45', ellipse(c, ax, 2.56, 2.56, 28), [ellipse(c, ax, 2.36, 2.36, 28)], yR + 0.24);
  wallsIn(M, 'white@0.45', ellipse(c, ax, 2.36, 2.36, 28), yR + 0.06, yR + 0.24);
  M.G.cap('white@0.45', ellipse(c, ax, 2.36, 2.36, 28), yR + 0.06, 1);
  // the scallops: a pink band on the bowl's outer face under the rim, its lower edge in twelve arcs
  {
    const n = 48, at3 = (t: number, h: number): V3 => {
      // the bowl's radius at height h above its foot (profile interpolation), 3 cm out
      let r = bowlProf[bowlProf.length - 1][0];
      for (let i = 0; i + 1 < bowlProf.length; i++) {
        const [r0, h0] = bowlProf[i], [r1, h1] = bowlProf[i + 1];
        if (h >= h0 && h <= h1) { r = r0 + ((r1 - r0) * (h - h0)) / (h1 - h0); break; }
      }
      return [c[0] + Math.cos(t) * (r + 0.03), yP + h, c[1] + Math.sin(t) * (r + 0.03)];
    };
    for (let i = 0; i < n; i++) {
      const t0 = (Math.PI * 2 * i) / n, t1 = (Math.PI * 2 * (i + 1)) / n;
      const f0 = (i % 4) / 4, f1 = ((i % 4) + 1) / 4;
      const d0 = 0.06 + 0.36 * Math.sin(Math.PI * f0), d1 = 0.06 + 0.36 * Math.sin(Math.PI * f1);
      const tm = (t0 + t1) / 2;
      M.G.quad('paintPink@0.45', at3(t0, 1.12), at3(t1, 1.12), at3(t1, 1.12 - d1), at3(t0, 1.12 - d0), [Math.cos(tm), -0.3, Math.sin(tm)]);
    }
  }
  // the little dish on its stem and the pink bud
  M.G.post('white@0.45', c[0], c[1], yR + 0.06, yR + 0.42, 0.26, 0.22, 12);
  const dish = new THREE.LatheGeometry([[0.2, 0], [0.55, 0.14], [0.68, 0.24], [0.6, 0.25]].map(([r, h]) => new THREE.Vector2(r, h)), 16).translate(c[0], yR + 0.42, c[1]);
  M.G.add('white@0.45', dish); dish.dispose();
  const bud = new THREE.LatheGeometry([[0.001, 0], [0.19, 0.06], [0.23, 0.18], [0.15, 0.32], [0.05, 0.42], [0.001, 0.47]].map(([r, h]) => new THREE.Vector2(r, h)), 10).translate(c[0], yR + 0.6, c[1]);
  M.G.add('paintPink@0.45', bud); bud.dispose();
  // green uplights round the pool's kerb (the night photograph)
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI * 2 * (i + 0.5)) / 8, u = Math.cos(t) * (pa + 0.17), v = Math.sin(t) * (pb + 0.17);
    M.G.box('lampGreen', c[0] + ax[0] * u + dn[0] * v, yw + 0.22, c[1] + ax[1] * u + dn[1] * v, 0.22, 0.12, 0.22);
  }
  // the two elephants back to back along the long axis, standing in the water, rumps under the bowl, heads out
  for (const sd of [1, -1]) {
    const p: V2 = [c[0] + ax[0] * sd * 3.05, c[1] + ax[1] * sd * 3.05];
    const yaw = -Math.atan2(ax[1] * sd, ax[0] * sd);
    elephant(M, p, yw - 0.05, yaw, { s: 1.0, skin: 'darkSteel', cloth: 'paintGreen', trim: 'paintYellow', tusk: 'white' });
  }
}

/** A clipped hedge round an ellipse (half-axes a along ax and b across), hw half-width and h tall, with a rounded top. */
function hedgeRing(M: Campus['M'], c: V2, ax: V2, a: number, b: number, hw: number, h: number, mat: MKey, n = 28) {
  const dn: V2 = [-ax[1], ax[0]];
  const prof: [number, number][] = [[-hw, -0.3], [-hw, h * 0.62], [-hw * 0.45, h], [hw * 0.45, h], [hw, h * 0.62], [hw, -0.3]];
  const pt = (t: number, off: number, y: number): V3 => {
    const u = Math.cos(t) * a, v = Math.sin(t) * b;
    let nx = ax[0] * b * Math.cos(t) + dn[0] * a * Math.sin(t), nz = ax[1] * b * Math.cos(t) + dn[1] * a * Math.sin(t);
    const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    const x = c[0] + ax[0] * u + dn[0] * v + nx * off, z = c[1] + ax[1] * u + dn[1] * v + nz * off;
    return [x, M.g(x, z) + 0.15 + y, z];
  };
  for (let i = 0; i < n; i++) {
    const t0 = (Math.PI * 2 * i) / n, t1 = (Math.PI * 2 * (i + 1)) / n, tm = (t0 + t1) / 2;
    let nx = ax[0] * b * Math.cos(tm) + dn[0] * a * Math.sin(tm), nz = ax[1] * b * Math.cos(tm) + dn[1] * a * Math.sin(tm);
    const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    for (let j = 0; j + 1 < prof.length; j++) {
      const [o0, y0] = prof[j], [o1, y1] = prof[j + 1];
      const h2: [number, number] = [-(y1 - y0), o1 - o0];               // the profile edge's outward normal (off, up)
      M.G.quad(mat, pt(t0, o0, y0), pt(t1, o0, y0), pt(t1, o1, y1), pt(t0, o1, y1), [nx * h2[0], h2[1], nz * h2[0]]);
    }
  }
}

/** An ellipse of n points round c with half-axes a (along the unit vector ax) and b. */
function ellipse(c: V2, ax: V2, a: number, b: number, n: number): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * 2 * i) / n, u = Math.cos(t) * a, v = Math.sin(t) * b;
    out.push([c[0] + ax[0] * u - ax[1] * v, c[1] + ax[1] * u + ax[0] * v]);
  }
  return out;
}

// ================================================================================================== stadium stand and fences

/** The covered stand on the west straight of the Manohar C Watsa Stadium: eight tiers facing the track under a roof
 * cantilevered from columns at the back. */
function grandstand(C: Campus, r: V2[], track: V2) {
  const M = C.M;
  const es = ringEdges(r, 5).sort((a, b) => b.len - a.len);
  const e = es.map((x) => ({ x, d: Math.hypot((x.a[0] + x.b[0]) / 2 - track[0], (x.a[1] + x.b[1]) / 2 - track[1]) })).sort((a, b) => a.d - b.d)[0]?.x;
  if (!e) return;
  const depth = 10, tiers = 8, rise = 0.42, td = depth / tiers;
  const g = Math.min(M.g(e.a[0], e.a[1]), M.g(e.b[0], e.b[1]));
  for (let k = 0; k < tiers; k++) {
    const a0 = at(e, 0, -k * td), b0 = at(e, e.len, -k * td), a1 = at(e, 0, -(k + 1) * td), b1 = at(e, e.len, -(k + 1) * td);
    const y = g + 0.6 + k * rise;
    M.G.quad(k % 2 ? 'seatGrey' : 'concrete', [a0[0], y + rise, a0[1]], [b0[0], y + rise, b0[1]], [b1[0], y + rise, b1[1]], [a1[0], y + rise, a1[1]], [0, 1, 0]);
    M.G.quad('darkConcrete', [a0[0], y, a0[1]], [b0[0], y, b0[1]], [b0[0], y + rise, b0[1]], [a0[0], y + rise, a0[1]], [e.n[0], 0, e.n[1]]);
  }
  const ytop = g + 0.6 + tiers * rise;
  const backA = at(e, 0, -depth), backB = at(e, e.len, -depth);
  M.G.quad('concrete', [backA[0], g - 0.5, backA[1]], [backB[0], g - 0.5, backB[1]], [backB[0], ytop + 1.2, backB[1]], [backA[0], ytop + 1.2, backA[1]], [-e.n[0], 0, -e.n[1]], true);
  for (const s of [0, e.len]) {
    const p0 = at(e, s, 0), p1 = at(e, s, -depth);
    const n: V3 = [e.t[0] * (s ? 1 : -1), 0, e.t[1] * (s ? 1 : -1)];
    M.G.quad('concrete', [p0[0], g - 0.5, p0[1]], [p1[0], g - 0.5, p1[1]], [p1[0], ytop + 1.2, p1[1]], [p0[0], g + 0.6, p0[1]], n, true);
  }
  // the roof: a sheet rising towards the track, on columns at the back
  const rf = (u: number, off: number, y: number): V3 => { const p = at(e, u, off); return [p[0], y, p[1]]; };
  M.G.quad('white', rf(-1, -depth - 0.5, ytop + 4.6), rf(e.len + 1, -depth - 0.5, ytop + 4.6), rf(e.len + 1, 2.5, ytop + 5.6), rf(-1, 2.5, ytop + 5.6), [0, 1, 0]);
  M.G.quad('steel', rf(-1, -depth - 0.5, ytop + 4.4), rf(e.len + 1, -depth - 0.5, ytop + 4.4), rf(e.len + 1, 2.5, ytop + 5.4), rf(-1, 2.5, ytop + 5.4), [0, -1, 0]);
  for (let u = 0; u <= e.len; u += 8) {
    const p = at(e, u, -depth + 0.3);
    M.G.post('darkSteel', p[0], p[1], g - 0.3, ytop + 4.6, 0.2, 0.2, 6);
    M.G.beam('darkSteel', [p[0], ytop + 3.4, p[1]], rf(u, 1.5, ytop + 5.3), 0.15, 0.3);
  }
}

/** A low chain-link fence round an enclosure (the Black Buck Habitat), on the terrain. */
function fence(C: Campus, r: V2[]) {
  const M = C.M, post = M.unit('box', 'darkSteel');
  for (const e of ringEdges(r, 1)) {
    const n = Math.max(1, Math.round(e.len / 8));
    for (let j = 0; j <= n; j++) { const a = at(e, (e.len * j) / n); M.put(post, a[0], M.g(a[0], a[1]) - 0.3, a[1], 0, 0.1, 2.0, 0.1); }
    const m = Math.max(1, Math.round(e.len / 24));
    for (let j = 0; j < m; j++) {
      const a = at(e, (e.len * j) / m), b = at(e, (e.len * (j + 1)) / m), ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
      for (const hh of [0.8, 1.6]) M.G.beam('steel', [a[0], ga + hh, a[1]], [b[0], gb + hh, b[1]], 0.04, 0.04);
    }
  }
}

// ================================================================================================== main gate

/** The covered bus platform inside the gate: a blue roof on steel posts over the mapped outline. */
function busShelter(C: Campus, r: V2[]) {
  const M = C.M, st = seat(M, r);
  M.G.prism('roofBlue', inset(r, -0.4), st.y + 3.0, st.y + 3.25, 'roofBlue', 'steel');
  for (const p of inset(r, 0.3)) M.G.post('steel', p[0], p[1], st.lo - 0.3, st.y + 3.0, 0.1, 0.1, 6);
  M.G.box('concrete', centreOf(r)[0], st.y + 0.12, centreOf(r)[1], 2.5, 0.25, 12, -Math.atan2(r[1][1] - r[0][1], r[1][0] - r[0][0]) + Math.PI / 2);
}

/**
 * The main gate on Sardar Patel Road: the name wall beside the entrance (polished maroon granite in a white frame with a
 * maroon band and a grey cap, the name in gold serif letters and the emblem's ring), red pillars with lamps either side,
 * the drive with its two white security canopies, booths and barriers, and the island at the foot of the drive.
 */
function mainGate(C: Campus, group: THREE.Group, F: EN, gate: V2, canopies: V2[], island: V2) {
  const M = C.M;
  const n = F.dir(0, 1), t: V2 = [n[1], -n[0]], yawN = Math.atan2(n[0], n[1]);
  // the name wall in line with the compound wall, 23 m east and 13 m north of the gate (traced from imagery)
  const wallAt = F.off(gate, 23, 13), gw = M.g(wallAt[0], wallAt[1]);
  board(C, group, wallAt, n, {
    w: 7.6, h: 3.4, d: 0.7, foot: 0.7, slab: 'paintMaroon', plinth: 'granite', frame: 'white', band: 'paintMaroon', cap: 'steel',
    lines: [
      { text: 'Indian Institute of Technology', h: 1.0, y: 2.9, color: '#d9b45a', font: '"Times New Roman", Georgia, serif', maxW: 7.2 },
      { text: 'Madras', h: 1.0, y: 2.15, color: '#d9b45a', font: '"Times New Roman", Georgia, serif' },
    ],
    glow: 0.6,
  });
  // the emblem's gold ring below the name, uplights at the foot
  const ringG = new THREE.RingGeometry(0.62, 0.72, 20);
  M.G.add('gold', ringG, wallBasis(n, wallAt[0] + n[0] * 0.38, gw + 0.7 + 0.95, wallAt[1] + n[1] * 0.38));
  ringG.dispose();
  const disc = new THREE.CircleGeometry(0.22, 10);
  M.G.add('gold', disc, wallBasis(n, wallAt[0] + n[0] * 0.37, gw + 0.7 + 0.95, wallAt[1] + n[1] * 0.37));
  disc.dispose();
  for (const s of [-2.5, 0, 2.5]) { const p: V2 = [wallAt[0] + t[0] * s + n[0] * 0.9, wallAt[1] + t[1] * s + n[1] * 0.9]; M.G.box('lamp', p[0], gw + 0.15, p[1], 0.4, 0.2, 0.3, yawN); }
  // red pillars with white caps and lamps either side, a clipped hedge and a low railing in front
  for (const s of [-1, 1]) {
    const p: V2 = [wallAt[0] + t[0] * s * 6.2, wallAt[1] + t[1] * s * 6.2], g = M.g(p[0], p[1]);
    M.G.box('red', p[0], g + 1.2, p[1], 1.0, 3.2, 1.0, yawN);
    M.G.box('white', p[0], g + 2.9, p[1], 1.3, 0.3, 1.3, yawN);
    M.G.post('lamp', p[0], p[1], g + 3.05, g + 3.7, 0.32, 0.32, 8);
  }
  const hg: V2 = [wallAt[0] + n[0] * 2.0, wallAt[1] + n[1] * 2.0];
  M.G.box('green', hg[0], gw + 0.35, hg[1], 11.5, 0.9, 2.0, yawN);
  const ra: V2 = [hg[0] - t[0] * 6.4 + n[0] * 1.4, hg[1] - t[1] * 6.4 + n[1] * 1.4], rb: V2 = [hg[0] + t[0] * 6.4 + n[0] * 1.4, hg[1] + t[1] * 6.4 + n[1] * 1.4];
  for (const yy of [0.5, 1.05]) M.G.beam('darkSteel', [ra[0], gw + yy, ra[1]], [rb[0], gw + yy, rb[1]], 0.05, 0.05);
  // the gate line across the bottom of the notch: pillars at its ends and on the median, barriers on both lanes
  const gp = (e: number) => F.off(gate, e, 0);
  for (const e of [7, -8.5, -21.5]) {
    const p = gp(e), g = M.g(p[0], p[1]);
    M.G.box('red', p[0], g + 1.3, p[1], 1.2, 3.4, 1.2, yawN);
    M.G.box('white', p[0], g + 3.1, p[1], 1.5, 0.3, 1.5, yawN);
    M.G.post('lamp', p[0], p[1], g + 3.25, g + 3.9, 0.35, 0.35, 8);
  }
  for (const [e0, e1] of [[6.2, -7.7], [-9.3, -20.7]]) {
    const a = gp(e0), b = gp(e1), g = M.g(a[0], a[1]);
    M.G.box('darkSteel', a[0], g + 0.5, a[1], 0.4, 1.2, 0.4, yawN);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let k = 0; k < 4; k++) {
      const f = (k + 0.5) / 4, q: V2 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      M.G.box(k % 2 ? 'white' : 'stripeRed', q[0], g + 1.05, q[1], L / 4, 0.1, 0.1, yawN + Math.PI / 2);
    }
  }
  // the security canopies: white gabled roofs on posts across the drive, a booth under each
  const dDir: V2 = [island[0] - gate[0], island[1] - gate[1]];
  const dl = Math.hypot(dDir[0], dDir[1]) || 1;
  const ddir: V2 = [dDir[0] / dl, dDir[1] / dl], dn: V2 = [-ddir[1], ddir[0]];
  for (const cp of canopies) {
    const gg = M.g(cp[0], cp[1]), L = 11, W = 8, hh = 4.6;
    const P = (u: number, v: number, y: number): V3 => [cp[0] + ddir[0] * u + dn[0] * v, y, cp[1] + ddir[1] * u + dn[1] * v];
    M.G.quad('membrane', P(-L / 2, -W / 2, gg + hh), P(L / 2, -W / 2, gg + hh), P(L / 2, 0, gg + hh + 1.5), P(-L / 2, 0, gg + hh + 1.5), [-dn[0], 1, -dn[1]], true);
    M.G.quad('membrane', P(-L / 2, W / 2, gg + hh), P(L / 2, W / 2, gg + hh), P(L / 2, 0, gg + hh + 1.5), P(-L / 2, 0, gg + hh + 1.5), [dn[0], 1, dn[1]], true);
    for (const u of [-L / 2 + 0.4, L / 2 - 0.4]) for (const v of [-W / 2 + 0.3, W / 2 - 0.3]) {
      const p = P(u, v, 0);
      M.G.post('white', p[0], p[2], gg - 0.3, gg + hh, 0.12, 0.12, 6);
    }
    const bp = P(0, 0, 0);
    booth(C, bp[0], bp[2], -Math.atan2(ddir[1], ddir[0]), { w: 2.2, d: 2.2, h: 2.8, wall: 'white', roof: 'white' });
  }
  // the island at the foot of the drive: a low round bed with the flag
  const gi = M.g(island[0], island[1]);
  M.G.post('concrete', island[0], island[1], gi - 0.4, gi + 0.3, 6.5, 6.5, 24);
  M.G.post('grass', island[0], island[1], gi + 0.3, gi + 0.42, 6.1, 6.1, 24);
  M.G.post('steel', island[0], island[1], gi + 0.4, gi + 16, 0.12, 0.07, 6);
  M.G.box('paintOrange', island[0] + 1.0, gi + 15.2, island[1], 2.0, 0.45, 0.04);
  M.G.box('white', island[0] + 1.0, gi + 14.75, island[1], 2.0, 0.45, 0.04);
  M.G.box('busGreen', island[0] + 1.0, gi + 14.3, island[1], 2.0, 0.45, 0.04);
  // palms beside the name wall and along the forecourt
  for (const [e, nn] of [[13, 12], [33, 12], [16, 9.5], [30, 9.5]] as [number, number][]) { const p = F.off(gate, e, nn); C.grove.palm(p[0], p[1], 6.5 + (e % 3)); }
}

export { type V2 };
