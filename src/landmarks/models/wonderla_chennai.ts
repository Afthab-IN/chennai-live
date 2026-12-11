// Wonderla Amusement Park, Chennai (OSM way 1498226027), Illalur village off Old Mahabalipuram Road near Thiruporur.
// Wonderla Holidays' fifth park: 64.3 acres, 37 of them developed in phase 1, Rs 611 crore; inaugurated by Chief
// Minister M. K. Stalin on 1 December 2025 and open to the public since 2 December 2025, with 43 rides (Federal,
// Chennai Online, Wonderla's press release, 18 Nov 2025). The Skywheel, a 28 m observation wheel with 16
// air-conditioned cabins on a 50 m structure holding the Sky View Diner, nearly 80 m in all, opened in April 2026 (DT
// Next and Expressnews, 24 Apr 2026). So in November 2026 the park stands open, phase 1 built, the Skywheel added; the
// east half of the outline (phase 2 land) is still open scrub.
//
// MAPPED (read from the record at build time): the outline w1498226027 (the compound wall, the gate where the access
//   road w1456842738 enters); Wave Pool-1 w1498970057 and Wave Pool-2 w1498970056 (water drawn here, since the tiles do
//   not draw pools); Waves Restaurant w1498970059 (10.7 m); the hall w1498970058; the building by the coaster
//   w1498970055; the toilet blocks w1498970063 and w1498970065 (w1498970064 lies inside the Skywheel's base and is built
//   as part of it); the footprints o2ae6a32b (a shed on the phase 2 land) and o9edea7f2 (a booth in the car park);
//   the footprint o6a0b3b7d is a tree in the imagery and is planted as one.
// TRACED (Google satellite imagery of 2026, after the opening; labels on Google Maps: "Wonderla Sky Wheel", "Wonderla
//   SKY RAIL", "CRAZY CARS Ride", "Waves Restaurant", "Wonder Splash", "MAVERICK Ride", "DROP ZONE Ride"): Tanjora's
//   plan (station, lift, the turn at the top, the loops and the helix, from the track and its blue supports), the
//   Skywheel's tower, the Sky Rail's 540 m loop and its station, the entrance canopy (three membrane sails on two steel
//   arches) between two round buildings, the forecourt fountain, the halls and the U-shaped membrane roof, the two
//   splash lagoons, the slide tower and its slides, the mat racer and the loop slides, Wonder Splash's lift and fan
//   pool, the frisbee ride, the ride read as the Spin Mill (a long red arm with a ring of seats, caught mid-cycle), the
//   carousel, the water treatment plant, the rain-water tank and the 93 kiosks and small roofs (bright blobs in the
//   imagery), and the trees (dark green crowns in the imagery).
// FROM REFERENCES: Tanjora is the B&M "Batman" inverted coaster that ran as Lightning at Kuwait Entertainment City from
//   2004: 111 ft (33.8 m), 2,562 ft (781 m), 50 mph, 5 inversions (loop, zero-G roll, loop, two wing overs), two trains
//   of six cars seating four abreast (RCDB 21820; Wikipedia, Batman: The Ride, for the sequence of elements); the Spin
//   Mill, 50 m, "engineered in Italy", 360 degree loops and multi-axis spins, 4.5 G (wonderla.com); the Sky Rail, a
//   540 m monorail 12 m above the park with Viking-style golden gondolas; the 3.75 crore litre rain-water tank; 1,000
//   indigenous trees on 32,000 sq m; temple-inspired stone and granite entry zones (Chennai Online, Curly Tales).
// ILLUSTRATED (not verified): every height except Tanjora's lift, the Spin Mill's 50 m, the Skywheel's 50 m and 28 m
//   and the Sky Rail's 12 m; Tanjora's element positions along the traced plan; the Spin Mill's identity and form; the
//   other flat rides' forms and colours; the granite gateway's form and the WONDERLA letters on it (the real sign was
//   not seen); the slide colours beyond what the imagery shows; the kiosks' heights; cars and buses in the car park.
// Sources: OSM; Google satellite imagery and Maps labels (2026); Esri World Imagery (during construction); RCDB;
//   wonderla.com; The Federal (18 Nov 2025); Chennai Online; Curly Tales; Onmanorama (19 Nov 2025); DT Next and
//   Expressnews (24 Apr 2026); Wikipedia (Batman: The Ride).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, type V3, centreOf, warm } from './_campus';
import { medSite } from './_medcampus';
import { block, clip, ellipse, inset, mass, plant, rect, sign, PRESETS } from './_modern';
import { boundary } from './_univ';
import { inside } from './_airport';
import { pool, zooHouse } from './_zoo';
import { Fountain, lampsAlong } from './_leisure';
import {
  Track, Wheel, armRing, boatUnit, carousel, coaster, dropTower, frisbee, funnel, kiosks, lagoon, material, monorail,
  onFrame, playStructure, racer, ringProfile, ringRoof, slideTower, slideTube, spinner, spiral, sweep, tensile, tent, booster,
  kiddieTrain,
} from './_rides';

const ID = {
  WAVE1: 'w1498970057', WAVE2: 'w1498970056', WAVES: 'w1498970059', HALL: 'w1498970058', SHOP: 'w1498970055',
  WC_SKY: 'w1498970064', TREE: 'o6a0b3b7d-f481-41', ROAD: 'w1456842738', ROAD2: 'w1049544379', ROAD3: 'w1498226028',
};

// kiosks and small roofs traced from the imagery: x, z, length, width, angle (model frame, metres and radians)
const KIOSKS = '44,-133,4.5,4.1,2.66;22,-130,8.3,4.2,-2.98;-153,-130,5.2,3,3.09;-132,-129,5.4,2.3,0.79;-139,-123,8.6,6.4,2.02;25,-120,8.5,4.3,2.74;44,-121,4.4,3.9,-3.02;-2,-117,8.5,4.4,1.83;-70,-118,6.4,5.7,2.32;-56,-116,9.1,3,-3.11;-94,-114,4.3,4.2,2.11;-154,-113,10.4,1.8,3.04;-43,-109,13.1,6.6,1.62;-156,-109,4.6,4,2.89;-16,-105,8.5,4.4,2.76;-56,-104,5.7,4,1.93;-198,-100,8.4,2.5,1.07;-59,-98,15.4,4.3,-2.99;-166,-93,9.4,5.5,1.68;-92,-88,7.6,3.8,2.41;-44,-83,8.5,4.3,0.88;-99,-83,7.6,3.8,2.5;-197,-69,24.4,5.9,1.52;55,-77,7.9,4.6,2;60,-75,8.1,4.6,2.02;-112,-74,7.5,3.8,2.64;-189,-70,10.5,5.4,1.51;-120,-70,7.7,3.8,2.76;-136,-65,7.5,3.7,2.89;-152,-62,7.8,3.8,3.05;-69,-57,3.5,3.3,1.03;84,-45,15.2,10.3,2.86;-106,-44,8.4,3.6,-2.77;-198,-42,7.4,3.7,1.64;-194,-43,8.1,3.4,1.37;-85,-26,9.3,6.2,2.29;-76,-24,4.5,2.8,1.36;56,-15,10.6,1.4,2.01;-83,-14,5,4,1.17;-148,13,4.5,4.4,1.59;-134,15,8.4,4.3,-2.67;-127,18,4.5,4.3,3.02;-136,24,10.8,10.7,1.7;-123,25,8.4,4.3,1.99;-40,26,8.6,4.2,2.26;-110,29,8.4,4.3,-2.7;-35,28,4.3,4.2,-2.55;-72,28,8.5,4.4,3.03;-102,33,8.5,4.3,-2.71;64,40,20.1,4.9,2.48;54,37,4.3,3.5,0.89;-196,45,17.8,7.8,1.53;-48,40,4.4,4.2,3.06;-139,51,8.2,4.2,-3.07;-60,53,8.4,4.3,2.01;20,57,22,5.2,2.49;-65,64,8.4,4.3,1.99;-151,62,8.6,4.3,-3.05;-141,63,8.6,4.3,-3.05;-93,70,8.3,4.3,0.9;-146,68,8.5,4.1,-3.07;61,76,8.5,4.2,1.28;52,81,11.3,11,1.6;-33,83,8.4,4.2,1.1;63,84,4.4,4.1,2.85;16,87,8.5,4.3,2.19;37,88,8.4,4.3,1.2;-83,86,4.4,4.2,1.09;-24,93,8.4,4.3,-2.44;-74,98,8.3,4.2,3;-103,110,8.5,4.1,3.12;3,117,8.5,4.4,1.87;65,121,12.3,4.4,1.83;8,121,4.8,4.2,-2.56;-8,124,8.9,4.4,-2.89;-58,125,8.3,4.3,2.61;50,126,4.7,4,2.18;-101,128,7.7,3.2,-3.11;-77,132,10.3,3.4,1.58;26,130,4.4,4.2,2.34;46,132,4.7,3.7,1.93;-11,137,12.2,10.8,1.77;-58,136,9.4,1.8,1.37;31,134,4.4,4.3,1.64;78,137,8.6,4.4,1.82;-72,143,18,3.3,-2.47;5,147,12.1,4.4,1.83;-10,147,8.4,4.2,-2.91;26,154,9.1,4.9,1.76;92,156,6,2.1,-2.91;-90,169,4.4,4.4,0;-40,176,4.7,2.3,2.66;21,180,6.6,3.5,1.76';
// tree crowns read from the imagery: x, z, crown radius
const TREES = '-266,-13,5.1;85,113,5.1;22,104,5.1;31,113,5.1;40,113,5.1;58,158,5.1;76,122,5;31,122,5;40,122,5;40,149,5;40,158,5;49,149,5;49,158,5;58,149,5;-164,-33,4.9;76,113,4.9;30,104,4.9;40,130,4.9;67,149,4.9;67,158,4.9;48,121,4.8;-32,104,4.8;-167,-22,4.7;67,103,4.7;34,172,4.7;48,113,4.6;52,97,4.6;75,149,4.6;-60,172,4.6;22,112,4.5;99,-113,4.4;40,105,4.4;-266,-21,4.3;84,122,4.3;-82,-102,4.2;78,-98,4.2;14,103,4.2;30,95,4.2;102,-31,4.1;-19,165,4.1;-104,165,4;-96,167,4;-76,86,3.9;103,125,3.9;95,150,3.9;-258,-129,3.8;-291,-112,3.8;-282,74,3.8;-24,102,3.8;-43,113,3.8;74,157,3.8;58,165,3.7;76,-132,3.6;69,-102,3.6;20,-59,3.6;14,96,3.6;-293,-137,3.5;-283,-112,3.5;-214,96,3.5;98,-95,3.4;74,104,3.4;-280,108,3.4;-232,115,3.4;89,192,3.4;-284,-133,3.3;-289,-127,3.3;-230,-87,3.3;88,-94,3.3;-265,-6,3.3;103,104,3.3';
const parse = (s: string) => s.split(';').map((r) => r.split(',').map(Number));

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 2025);
  const { group, C, M } = S;
  const notes: string[] = [];
  const site = S.site;
  const g = (x: number, z: number) => M.g(x, z);
  const taken: V2[][] = [];
  const free = (p: V2, pad = 0) => !taken.some((r) => inside(p, r)) && (pad <= 0 || !taken.some((r) => r.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < pad)));
  const kitMat = (m: MKey) => material(M.kit, m);
  const anims: ((t: number, n: number) => void)[] = [];
  const wheels: Wheel[] = [], fountains: Fountain[] = [];

  // ================================================================ the entrance
  fountains.push(entrance(S, taken, notes));

  // ================================================================ the mapped buildings
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    const ring = b.ring!, h = S.hOf(b, 4);
    S.done.add(b.id);
    if (b.id === ID.WC_SKY) continue; // inside the Skywheel's base
    if (b.id === ID.TREE) { const c = centreOf(ring); C.grove.tree(c[0], c[1], 3.2, 8); continue; }
    nb++;
    taken.push(ring);
    if (b.id === ID.WAVES) { wavesRestaurant(S, ring, h); continue; }
    if (b.id === ID.HALL) { block(M, ring, h, 'shed', { wall: 'cream', roof: 'white' }); continue; }
    if (b.id === ID.SHOP) { block(M, ring, h, 'retail', { wall: 'sandstone' }); continue; }
    zooHouse(M, ring, Math.min(h, 4.5), { wall: 'sandstone', roof: 'flat', lit: 0.4 });
  }
  notes.push(`${nb} mapped buildings on their outlines (the toilet block w1498970064 inside the Skywheel's base is built as part of it; footprint o6a0b3b7d is a tree).`);

  // ================================================================ traced buildings round the plaza and the pools
  const halls: [V2[], number, MKey, MKey][] = [
    [rect(-235, -82, -180, -60), 10, 'white', 'cream'],         // the big hall behind the north round building
    [rect(-12, 160, 32, 196), 11, 'white', 'cream'],            // the two south halls
    [rect(40, 165, 90, 201), 11, 'white', 'cream'],
    [rect(8, -44, 40, 2), 9, 'white', 'cream'],                 // Crazy Cars
    [rect(30, -54, 52, -44), 6, 'paintYellow', 'offwhite'],     // the loop slides' covered run-outs
    [rect(-195, 36, -178, 56), 9, 'white', 'cream'],
  ];
  for (const [r, h, roof, wall] of halls) { block(M, r, h, 'shed', { wall, roof }); taken.push(r); }
  // the hall with a pyramid roof by Wonder Splash
  { const r = rect(-119, 121, -91, 159); zooHouse(M, r, 11, { wall: 'cream', roof: 'tile', roofMat: 'white', rise: 4, lit: 0.5 }); taken.push(r); }
  notes.push('The halls (white sheet roofs), the Crazy Cars building and the hall with a pyramid roof are traced from the imagery at illustrated heights of 6 to 11 m.');

  // the rain-water tank (3.75 crore litres) in the north-east, its water held in an earth bund (unmapped water)
  { const r = rect(76, -258, 166, -162); bund(S, r, 3.2, 'copper'); taken.push(r); }
  // the small tank north-west of the halls
  { const r = rect(-253, -133, -225, -95); bund(S, r, 1.6, 'copper', 'concrete'); taken.push(r); }
  // the water treatment plant: clarifiers, tanks and the pump house
  waterPlant(S, taken);
  notes.push('The rain-water tank in the north-east and the treatment plant beside the slides are traced; their water is drawn here because the map has no water there.');

  // ================================================================ the wave pools and the splash lagoons
  for (const id of [ID.WAVE1, ID.WAVE2]) {
    const f = S.byId(id);
    if (!f?.ring || f.ring.length < 3) continue;
    pool(M, f.ring, { rim: 'offwhite', water: 'water', lift: 0.3, rimW: 0.6 });
    taken.push(f.ring);
  }
  // the beach at the shallow (south) end and the wave machine house along the deep (north) end
  M.G.prism('sand', [[-166, -86], [-96, -86], [-96, -76], [-166, -76]], g(-130, -81) - 0.6, g(-130, -81) + 0.4);
  { const r = rect(-166, -137, -98, -129); block(M, r, 6, 'plant', { wall: 'offwhite' }); taken.push(r); }
  for (const [c, r, mats] of [[[-75, -66], 19, ['busRed', 'paintYellow', 'paintBlue', 'white']], [[-14, -76], 19, ['paintPink', 'white', 'paintViolet', 'paintCyan']]] as [V2, number, MKey[]][]) {
    lagoon(M, ellipse(c, r, r, 28), { floor: 'paintBlue', kerb: 'offwhite', h: 0.25 });
    playStructure(M, c, 9, { mats, bucket: 'paintOrange', yaw: 0.6 });
    for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.3; tent(M, [c[0] + Math.cos(a) * 13, c[1] + Math.sin(a) * 13], 1.6, 2.6, { roof: mats[k % mats.length], sides: 4 }); }
    taken.push(ellipse(c, r + 1, r + 1, 16));
  }
  // the small round splash pool north of the lagoons
  pool(M, ellipse([-2, -127], 6, 6, 16), { rim: 'offwhite', water: 'water', lift: 0.3 });
  notes.push('Wave Pool-1 and Wave Pool-2 on their mapped outlines with a beach at the shallow end and the wave machine house at the deep end; two round splash lagoons with play towers and tipping buckets (traced).');

  // ================================================================ Tanjora, the B&M inverted coaster
  tanjora(S, taken, notes);

  // ================================================================ the Skywheel on its 50 m structure
  {
    // a podium over the whole traced base (the toilet block inside it), a grey core tower with red fins on its
    // east face, and the glazed Sky View Diner cantilevered at the top just under the wheel
    const base = rect(-97, -37, -63, -7), shaft = rect(-92, -31, -77, -13);
    const y0 = Math.max(...base.map(([x, z]) => g(x, z)));
    mass(M, base, y0, y0 + 8, { facade: { ...PRESETS.retail, wall: 'cladding' }, parapet: 0.9, roof: 'concrete', base: y0 - 1.5 });
    mass(M, shaft, y0 + 8, y0 + 43.5, { facade: { kind: 'blank', wall: 'cladding', floor: 4.4, band: 0.5 }, parapet: 0, roof: 'concrete', base: y0 + 7.5, body: 'cladding' });
    for (let k = 0; k < 4; k++) M.G.box('busRed', -76.6, y0 + 25.7, -28 + k * 4.5, 0.8, 35.4, 0.9);
    // a glass lift shaft on the west face
    M.G.box(warm('glass'), -93.2, y0 + 26, -22, 2.4, 36, 3.2);
    mass(M, rect(-97, -36, -72, -8), y0 + 43.5, y0 + 50, { facade: { ...PRESETS.mallGlass, floor: 6.5, mullion: 0 }, parapet: 0.8, roof: 'concrete', base: y0 + 43.2 });
    M.G.prism('cladding', rect(-97.4, -36.4, -71.6, -7.6), y0 + 43.0, y0 + 43.6);
    sign(M, 'SKYWHEEL', { at: [-84.5, -36.4], y: y0 + 51.2, n: [0, -1], h: 1.5, mat: 'paintYellow@0.9', maxW: 20 });
    const wheel = new Wheel(M, [-84.5, -22], Math.PI / 2, { R: 14, hub: 16.5, base: y0 + 50, n: 16, closed: true, legs: 'A', rim: 'white', spoke: 'steel',
      leg: 'white', cabin: ['paintBlue', 'busRed', 'paintYellow', 'paintGreen'], cabinMat: 'glass@0.7', lit: 'paintCyan@1', rpm: 0.8 });
    wheels.push(wheel);
    M.G.box('aviationRed', -84.5, y0 + 50 + 16.5 + 14 + 0.6, -22, 0.6, 0.6, 0.6);
    taken.push(base);
    notes.push('The Skywheel (opened April 2026): a 28 m wheel of 16 air-conditioned cabins turning slowly on top of its 50 m structure, the glazed Sky View Diner just below it, nearly 80 m in all, its rims lit at night; the structure\'s form and cladding are illustrated.');
  }

  // ================================================================ the Sky Rail
  skyRail(S, taken, notes);

  // ================================================================ the central membrane roof
  {
    const outer: V2[] = [[-39, -41], [-12, -42], [9, -41], [13, -20], [11, 2], [2, 15], [-16, 17], [-32, 9], [-41, -10]];
    const inner: V2[] = [[-25, -28], [-12, -29], [-2, -28], [0, -9], [-9, 1], [-21, -5], [-26, -14]];
    ringRoof(M, outer, inner, { edge: 6.5, peak: 11.5, dip: 2.6, bays: 8, mat: 'membrane', n: 32, lit: null });
    taken.push(outer);
    notes.push('The U-shaped membrane roof in the middle of the park round its courtyard (traced), its bays peaking over masts.');
  }

  // ================================================================ the water park in the north
  waterPark(S, taken, notes);

  // ================================================================ the thrill and family rides
  // the ride read as the Spin Mill: a 48 m arm on a 26 m mast (50 m at full stretch), its seat ring near the ground
  armRing(M, [-118, 33.5], 0.34, { mast: 26, arm: 48, angle: 1.11, ringEnd: 1, arm2: 'busRed', mast2: 'offwhite', ring: 'darkSteel', seat: 'paintYellow', seats: 20, lit: 'paintPink@1' });
  taken.push(ellipse([-118, 33.5], 10, 10, 12));
  // the giant frisbee: red legs, a seat disc hanging at rest
  frisbee(M, [-72, 48], 0.5, { h: 20, spread: 13, legs: 'busRed', arm: 'busRed', disc: 'darkSteel', seat: 'paintYellow', lit: 'paintCyan@1' });
  taken.push(ellipse([-72, 48], 13, 13, 12));
  // Maverick: a grey arm ride (its form illustrated)
  booster(M, [-128, 64], 0, { mast: 9, arm: 17, angle: 0.18, mat: 'steel', arm2: 'darkSteel', gond: 'paintOrange', lit: null });
  taken.push(ellipse([-128, 64], 8, 8, 10));
  // Drop Zone (its height illustrated)
  dropTower(M, [-5, 113], 36, { mats: ['white', 'paintBlue'], ring: 'paintYellow', side: 3.2 });
  taken.push(ellipse([-5, 113], 5, 5, 8));
  // the carousel, a spinning ride by the lagoons and the round ride in the south-west
  carousel(M, [30, 143], 6.5, { roof: ['busRed', 'white'], floor: 'bronze', post: 'gold' });
  spinner(M, [-48, -60], { r: 5.5, n: 8, car: 'cup', cars: ['paintPink', 'paintYellow', 'paintCyan', 'paintViolet'], hub: 'paintViolet', base: 'paintBlue', canopy: null });
  spinner(M, [-95, 97], { r: 6, n: 8, car: 'box', cars: ['busRed', 'paintYellow', 'paintBlue'], hub: 'steel', base: 'pinkWash', tilt: 0.15, canopy: null, lit: 'sign' });
  for (const c of [[30, 143], [-48, -60], [-95, 97]] as V2[]) taken.push(ellipse(c, 9, 9, 10));
  // the kids' train by the south halls
  kiddieTrain(M, ellipse([60, 140], 9, 5, 20), 3, 5, ['busRed', 'paintBlue', 'paintYellow']);
  notes.push('The flat rides by the imagery: a red-armed ride with a ring of seats taken as the Spin Mill (posed with its seat ring down and the counterweight up at 50 m), a red giant frisbee, Maverick, Drop Zone, a carousel and two spinning rides; forms and colours beyond the imagery are illustrated.');

  // ================================================================ Wonder Splash
  wonderSplash(S, taken, notes);

  // ================================================================ kiosks, tents, trees
  const kList = parse(KIOSKS) as [number, number, number, number, number][];
  const nk = kiosks(M, kList, { wall: 'cream', roof: 'white', skip: (p) => !inside(p, site) || !free(p) });
  for (const c of [[-136, 24], [52, 81], [-11, 137]] as V2[]) tent(M, c, 6.2, 3.4, { roof: 'membrane', sides: 6 });
  let nt = 0;
  for (const [x, z, r] of parse(TREES)) {
    if (nt >= 40 || !inside([x, z], site) || !free([x, z], r * 0.6)) continue;
    C.grove.tree(x, z, Math.min(r, 4.5), 4 + Math.min(r, 4.5) * 1.3);
    nt++;
  }
  notes.push(`${nk} kiosks and small roofs and ${nt} trees where the imagery shows them.`);

  // ================================================================ the car park, the compound wall, lamps
  carPark(S, taken);
  const gate = S.kit.features(lm, (f) => f.k === 'road' && !!f.l).map((f) => f.line!).flatMap((l) => {
    const out: [V2, number][] = [];
    for (let i = 0; i + 1 < l.length; i++) if (inside(l[i], site) !== inside(l[i + 1], site)) out.push([[(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2], 9]);
    return out;
  });
  boundary(M, [...site, site[0]], 2.2, { mat: 'cream', cop: 'stone', t: 0.3, gaps: gate, step: 30 });
  const roads = S.kit.features(lm, (f) => f.k === 'road' && !!f.l).map((f) => f.line!.filter((p) => inside(p, site))).filter((l) => l.length >= 2);
  const nl = lampsAlong(M, roads, { step: 46, off: 4.5, head: 'lantern', h: 6, post: 'darkSteel', avoid: (p) => !free(p, 1) });
  notes.push(`The compound wall along the outline with gaps at the gates, and ${nl} lamps along the mapped roads.`);

  C.build(group);
  for (const w of wheels) { w.attach(group, kitMat); anims.push(w.animate); }
  for (const f of fountains) { f.build(group); anims.push(f.animate); }
  notes.unshift('Wonderla Chennai (opened 2 December 2025) as it stands in November 2026: the granite entrance under its membrane canopy, Tanjora\'s orange track on blue supports, the 80 m Skywheel, the Sky Rail loop, the wave pools and the slide tower, the thrill rides and Wonder Splash.');
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); for (const a of anims) a(t, k); } };
}

// ==================================================================================================== parts

type Site = ReturnType<typeof medSite>;

/** A tank or pond held in a bund or a concrete wall: the walls from below ground and a level water surface. */
function bund(S: Site, r: V2[], h: number, water: MKey, wall: MKey = 'sand') {
  const M = S.M;
  let lo = Infinity, hi = -Infinity;
  for (const [x, z] of r) { const y = M.g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  const top = hi + h;
  M.G.walls(wall, r, lo - 0.8, top);
  const inner = r.map(([x, z]) => { const c = centreOf(r); return [x + Math.sign(c[0] - x) * 1.2, z + Math.sign(c[1] - z) * 1.2] as V2; });
  M.G.cap(wall, r, top, 1);
  M.G.cap(water, inner, top + 0.02, 1);
}

/** The entrance: the forecourt fountain, two round buildings, the membrane canopy on two arches and the granite gate. */
function entrance(S: Site, taken: V2[][], notes: string[]): Fountain {
  const { M, C } = S;
  const g0 = M.g(-230, 0);
  // the oval forecourt fountain with three tiers of jets
  const show = new Fountain(3, 0.08);
  const fc: V2 = [-278, 2];
  const oval = ellipse(fc, 6.5, 13, 24);
  pool(M, oval, { rim: 'offwhite', water: 'water', lift: 0.35, rimW: 0.7 });
  const wy = M.g(fc[0], fc[1]) + 0.4;
  for (const [dz, r] of [[-7, 2.6], [0, 3.0], [7, 2.6]] as [number, number][]) {
    M.G.post('offwhite', fc[0], fc[1] + dz, wy - 0.3, wy + 0.5, r, r, 14);
    show.jet(fc[0], wy + 0.5, fc[1] + dz, 6, 1.1, 0);
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; show.jet(fc[0] + Math.cos(a) * r * 0.75, wy + 0.5, fc[1] + dz + Math.sin(a) * r * 0.75, 2.6, 0.5, 1 + (k % 2)); }
  }
  taken.push(oval);
  // the two round buildings either side of the canopy, flat-roofed with plant, and the block behind the north one
  const north = clip(ellipse([-230, -42], 31, 31, 28), 1, -36, false);
  const south = clip(ellipse([-228, 42], 32, 32, 28), 1, 34, true);
  for (const r of [north, south]) {
    mass(M, r, M.under(r).hi, M.under(r).hi + 7, { facade: { ...PRESETS.ribbonOffice, wall: 'sandstone', spandrel: 'sandstone', glass: 'darkGlass' }, parapet: 1.0, roof: 'concrete', base: M.under(r).lo - 1.5 });
    plant(M, inset(r, 6), M.under(r).hi + 7, { density: 0.2 });
    taken.push(r);
  }
  { const r = rect(-205, -58, -164, -38); mass(M, r, M.under(r).hi, M.under(r).hi + 7, { facade: { ...PRESETS.punchedOffice, wall: 'sandstone' }, parapet: 1.0, roof: 'concrete' }); plant(M, rect(-202, -55, -168, -41), M.under(r).hi + 7, { density: 0.35 }); taken.push(r); }
  // the canopy: three membrane sails hung from two steel arches running east from the gate
  const ring: V2[] = [[-262, -36], [-240, -40], [-215, -38], [-196, -32], [-183, -18], [-178, 0], [-182, 17], [-195, 30], [-215, 36], [-240, 37], [-262, 33], [-256, 21], [-262, 9], [-256, -4], [-262, -16], [-256, -26]];
  const arches = [-12, 9];
  const archY = (x: number) => g0 + 15 + 2.5 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x + 262) / 82)));
  const h = (x: number, z: number) => {
    let k = 0;
    for (const az of arches) k = Math.max(k, Math.exp(-(((z - az) / 8.5) ** 2)));
    return g0 + 8.6 + (archY(x) - 0.8 - g0 - 8.6) * k;
  };
  tensile(M, ring, h, { mat: 'membrane@0.15', grid: 6, lit: 'white' });
  for (const az of arches) {
    for (let k = 0; k < 16; k++) {
      const x0 = -264 + (82 * k) / 16, x1 = -264 + (82 * (k + 1)) / 16;
      for (const dz of [-0.5, 0.5]) M.G.beam('darkSteel', [x0, archY(x0) + (dz > 0 ? 0 : 1.1), az + dz], [x1, archY(x1) + (dz > 0 ? 0 : 1.1), az + dz], 0.18, 0.18);
      M.G.beam('darkSteel', [x0, archY(x0), az], [x1, archY(x1) + 1.1, az], 0.12, 0.12);
    }
    for (const x of [-264, -182]) M.G.post('darkSteel', x, az, M.g(x, az) - 0.5, archY(x) + 1, 0.55, 0.4, 8);
  }
  taken.push(ring);
  // the granite gateway at the canopy's west edge: a row of temple-style pillars with brackets, a stepped lintel
  // over the central portal, the name in lit letters (form illustrated: stone and granite entry zones are published)
  const gx = -258, z0 = -22, z1 = 18;
  const pil = M.unit('box', 'granite');
  for (let z = z0; z <= z1 + 0.1; z += 4) {
    const y = M.g(gx, z);
    M.put(pil, gx, y - 0.6, z, 0, 1.1, 6.6, 1.1);
    M.G.box('darkGranite', gx, y + 0.2, z, 1.6, 0.8, 1.6);
    M.G.box('granite', gx, y + 6.2, z, 1.9, 0.5, 1.9);
  }
  const yl = M.g(gx, 0);
  M.G.box('granite', gx, yl + 6.9, (z0 + z1) / 2, 2.4, 1.1, z1 - z0 + 3);
  M.G.box('sandstone', gx, yl + 7.9, -2, 2.0, 0.9, 16);
  M.G.box('granite', gx, yl + 8.8, -2, 1.6, 0.9, 11);
  M.G.box('darkGranite', gx, yl + 0.1, -2, 3.5, 0.5, z1 - z0 + 4);
  sign(M, 'WONDERLA', { at: [gx - 1.25, -2], y: yl + 9.4, n: [-1, 0], h: 2.1, mat: 'sign', maxW: 15 });
  // ticket counters behind the gate
  for (const z of [-26, -16, 12, 22]) M.G.box('granite', -248, M.g(-248, z) + 1.2, z, 3, 3.2, 6);
  notes.push('The entrance: an oval fountain in the forecourt, the granite gateway (form illustrated) with WONDERLA in lit letters, the membrane canopy of three sails on two steel arches, two round buildings either side.');
  C.grove.palm(-270, -18, 9);
  C.grove.palm(-270, 22, 9);
  return show;
}

/** Waves Restaurant on its mapped outline: a terraced building facing the wave pools, glazed, with a roof terrace. */
function wavesRestaurant(S: Site, ring: V2[], h: number) {
  const M = S.M, u = M.under(ring);
  mass(M, ring, u.hi, u.hi + h - 3, { facade: { ...PRESETS.mallGlass, floor: 4.5, glass: warm('glassBlue') }, parapet: 1.1, roof: 'sand', base: u.lo - 1.5, body: 'sandstone' });
  const c = centreOf(ring);
  M.G.post('sandstone', c[0], c[1], u.hi + h - 3, u.hi + h - 1.5, 6, 6, 12);
}

/** Tanjora: the plan traced from the imagery, the profile from RCDB and the Batman layout. */
function tanjora(S: Site, taken: V2[][], notes: string[]) {
  const M = S.M, g = (x: number, z: number) => M.g(x, z);
  const P = (x: number, h: number, z: number): V3 => [x, g(x, z) + h, z];
  const T = new Track(P(4, 4.8, 71), [28, -20], 4);
  T.run([P(30, 4.8, 52), P(44, 5.2, 43), P(54, 6.5, 36)], 3);
  T.line(P(97, 33.8, 0), 3.2);
  T.run([P(101, 33.6, -5), P(104, 33.2, -12), P(102, 32.6, -19), P(96, 31.8, -21.5), P(90, 30.6, -18)], 2.2);
  T.run([P(86, 24, -13.5), P(82.5, 12, -9), P(79.5, 6.2, -5.5), P(77, 5.6, -3)], 2.2);
  T.loop(10.5, 2.5, 26);
  T.run([P(71, 6, 3.5), P(66, 6.5, 8)], 2.5);
  T.twist(16, { hump: 8, side: -1, n: 16 });
  T.run([P(50, 6.5, 21), P(45, 6.2, 25)], 2.5);
  T.loop(8.5, -2.5, 22);
  T.run([P(33, 7, 31), P(25, 10, 29), P(17, 13, 26.5), P(9, 14, 29), P(4, 13, 35), P(-2, 11, 39.5)], 2.6);
  T.run([P(-14, 9, 40), P(-28, 8, 38.5), P(-39, 8, 40), P(-43.5, 7.5, 45.5), P(-39, 7, 51), P(-28, 6.5, 53.5)], 2.6);
  T.twist(13, { r: 3.5, side: 1, n: 14 });
  T.run([P(-3, 6, 58), P(2, 6, 65), P(0, 5.8, 73), P(-7, 5.6, 77), P(-14, 5.6, 75), P(-17, 6, 68), P(-22, 6.5, 64), P(-27, 6.5, 65), P(-29, 6.5, 69)], 2.4);
  T.twist(12, { r: 3.2, side: -1, n: 14 });
  T.run([P(-26, 5.6, 85), P(-17, 5.2, 86), P(-6, 4.9, 81), P(1, 4.8, 75), P(4, 4.8, 71.5)], 2.6);
  const F = T.frames();
  const inStation = (x: number, z: number) => x > -2 && x < 36 && z > 46 && z < 76 && ((x - 4) * 0.82 + (z - 71) * -0.57) > -3;
  coaster(M, F, { style: 'inverted', rail: 'paintOrange', spine: 'paintOrange', support: 'boxBlue', g, every: 10, minH: 3.5,
    noSupport: (_i, f) => inStation(f.p[0], f.p[2]), trains: [9, 46], cars: 6, car: 'paintYellow', seat: 'black', lit: null });
  // the station: a long white roof over the loading platform, on columns, with the queue steps
  const a: V2 = [0, 73.5], b: V2 = [35, 49], d: V2 = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]), t: V2 = [d[0] / L, d[1] / L], n: V2 = [-t[1], t[0]];
  const yS = Math.max(g(a[0], a[1]), g(b[0], b[1]));
  const Q = (u: number, v: number): V2 => [a[0] + t[0] * u + n[0] * v, a[1] + t[1] * u + n[1] * v];
  const roof: V2[] = [Q(0, -5), Q(L, -5), Q(L, 5), Q(0, 5)];
  M.G.prism('white', roof, yS + 9.6, yS + 10.2);
  M.G.prism('concrete', [Q(2, 1.2), Q(L - 2, 1.2), Q(L - 2, 4.2), Q(2, 4.2)], yS - 0.8, yS + 1.1);
  M.G.prism('concrete', [Q(2, -4.2), Q(L - 2, -4.2), Q(L - 2, -1.2), Q(2, -1.2)], yS - 0.8, yS + 1.1);
  for (let u = 3; u < L; u += 7) for (const v of [-4.6, 4.6]) { const q = Q(u, v); M.G.post('steel', q[0], q[1], yS, yS + 9.7, 0.25, 0.25, 6); }
  taken.push(roof);
  // the second long roof east of the shop (the queue shelter)
  M.G.prism('white', [Q(L + 20, -3.5), Q(L + 41, -3.5), Q(L + 41, 2), Q(L + 20, 2)].map(([x, z]) => [x, z] as V2), yS + 4.2, yS + 4.6);
  taken.push(rect(-45, 25, 108, 90));
  taken.push(rect(50, -25, 108, 40));
  notes.push(`Tanjora on its traced plan: the orange box-spine track on dark blue column-and-arm supports, the 33.8 m chain lift, the swoop round at the top, the drop, two vertical loops, the zero-G roll, the helix and two corkscrews into the brake run, about ${Math.round(T.length)} m of track as drawn; two trains of six cars, one in the station and one on the lift.`);
}

/** The Sky Rail: a 540 m loop at 12 m on T columns, its raised station, golden Viking gondolas. */
function skyRail(S: Site, taken: V2[][], notes: string[]) {
  const M = S.M;
  const loop: V2[] = [[-150, -44], [-120, -48], [-90, -46], [-60, -42], [-36, -40], [-10, -39], [20, -40], [45, -41], [57, -33], [59, -15],
    [55, 5], [45, 18], [25, 25], [5, 25], [-15, 20], [-35, 12], [-60, 5], [-90, 0], [-115, -8], [-138, -20], [-152, -32]];
  // the main walkway runs under the rail: park lamps beside it
  lampsAlong(M, [[...loop, loop[0]]], { step: 26, off: 6, head: 'lantern', h: 4.5, post: 'darkSteel', avoid: (p) => taken.some((r) => inside(p, r)) });
  const R = monorail(M, loop, 12, { col: 'offwhite', beam: 'concrete', every: 15, trains: 2, cars: 4, lit: 'paintCyan@0.9',
    skip: (p) => taken.some((r) => inside(p, r)) });
  const boat = boatUnit(M, 'gold', 3.8, 1.7);
  const canopy = M.unit('box', 'busRed');
  for (const f of R.cars) {
    onFrame(M, boat, f, 0.05);
    M.put(canopy, f.p[0], f.p[1] + 2.4, f.p[2], Math.atan2(-f.t[2], f.t[0]), 3.0, 0.15, 1.8);
  }
  // the station on the north leg: a platform deck at the rail, a roof over it, stairs at both ends
  const st = rect(-50, -46, -22, -34), y = R.deck;
  M.G.prism('concrete', st, y - 1.6, y - 1.1);
  M.G.prism('white', rect(-52, -47, -20, -33), y + 3.6, y + 4.1);
  for (const x of [-50, -36, -22]) for (const z of [-46, -34]) M.G.post('offwhite', x, z, M.g(x, z) - 0.5, y + 3.7, 0.4, 0.4, 6);
  for (const [x0, x1] of [[-60, -50], [-22, -12]] as [number, number][]) M.G.beam('offwhite', [x0, M.g(x0, -36) + 0.3, -35.5], [x1, y - 1.3, -35.5], 1.6, 0.35);
  taken.push(st);
  notes.push('The Sky Rail: a 540 m loop traced from the imagery round the Skywheel and the central roof, its beam at 12 m on T columns, the station on the north leg, two trains of golden Viking gondolas (their form illustrated).');
}

/** The water park in the north: the slide tower and its tube slides, the funnel, the racers, the loop slides. */
function waterPark(S: Site, taken: V2[][], notes: string[]) {
  const M = S.M, g = (x: number, z: number) => M.g(x, z);
  const tc: V2 = [14, -182], g0 = g(tc[0], tc[1]), H = 15;
  slideTower(M, tc, 24, 12, H, { yaw: -0.62, frame: 'paintBlue', deck: 'paintYellow', roof: 'paintYellow', levels: 4 });
  taken.push(ellipse(tc, 15, 10, 10, -0.62));
  const y = (h: number) => g0 + h;
  // the blue and the yellow helix tubes west of the tower, the orange open spiral, the long yellow slide to the east
  slideTube(M, [[2, y(16), -190], ...spiral([-5, -194], 6.5, y(15), y(7), 1.4, 0.2, -1), [-11, y(2), -160], [-13, y(1), -153]], { r: 0.85, mats: ['paintBlue', 'white', 'paintYellow'], band: 2 });
  slideTube(M, [[6, y(14), -174], ...spiral([-2, -164], 6, y(13.5), y(5), 1.2, -0.8, 1), [-7, y(1.5), -150], [-9, y(1), -146]], { r: 0.85, mats: ['paintYellow', 'white', 'paintBlue'], band: 2 });
  slideTube(M, [[1, y(12), -186], ...spiral([-12, -187], 5, y(11), y(3.5), 1.0, 0.1, 1), [-18, y(1.2), -176]], { r: 0.95, open: true, mats: ['paintOrange', 'paintYellow'], band: 3 });
  slideTube(M, [[26, y(15), -189], [35, y(14), -196], ...spiral([45, -193], 5, y(13), y(10), 1.0, 3.3, 1), [51, y(9), -181], ...spiral([57, -172], 6, y(8.5), y(4.5), 1.0, 3.6, 1), [53, y(2.5), -156], [52, y(1), -145]], { r: 0.85, mats: ['paintYellow', 'white'], band: 2 });
  // the purple funnel (Tornado) fed from the tower, and its run-out
  const fc: V3 = [35, y(7), -155];
  slideTube(M, [[24, y(15), -176], [28, y(12.5), -168], [31, y(9.5), -161], [33, y(8), -158]], { r: 1.1, mats: ['paintViolet', 'white'], band: 2 });
  funnel(M, fc, [0.62, -0.35, 0.7], 8, 11, ['paintViolet', 'white', 'paintPink']);
  slideTube(M, [[41, y(1.6), -148], [44, y(1.2), -144], [46, y(1), -140]], { r: 1.0, mats: ['paintViolet'] });
  // two short racers south of the tower
  racer(M, [2, y(8.5), -167], [-7, -149], 4, { lane: 1.3, mats: ['paintBlue', 'white', 'paintYellow', 'white'], humps: 2 });
  racer(M, [38, y(8.5), -167], [47, -148], 4, { lane: 1.3, mats: ['paintViolet', 'white', 'paintPink', 'white'], humps: 2 });
  // splash pools at the run-outs
  for (const [c, rx, rz] of [[[-13, -150], 7, 5], [[47, -142], 6, 4], [[-19, -173], 4, 4]] as [V2, number, number][]) pool(M, ellipse(c, rx, rz, 14), { rim: 'offwhite', water: 'water', lift: 0.3 });
  // the long mat racer (checkered lanes) from its start tower in the north down to the run-out by the central roof
  const top: V3 = [23, g(23, -118) + 13, -118];
  slideTower(M, [23, -121], 10, 6, 12, { frame: 'paintBlue', deck: 'paintYellow', roof: 'paintBlue', levels: 3 });
  racer(M, top, [25, -58], 6, { lane: 1.4, mats: ['black', 'white', 'paintBlue', 'white', 'black', 'paintYellow'], humps: 4 });
  // the loop slides (Rainbow Loooops): launch towers, a near-vertical drop and a loop, the run-out under the yellow roof
  for (const [x, mats] of [[35, ['paintPink', 'white']], [47, ['paintBlue', 'white']]] as [number, MKey[]][]) {
    const zt = -78, yt = g(x, zt) + 17;
    M.G.box('paintBlue', x, (g(x, zt) - 0.6 + yt) / 2, zt, 3.2, yt - g(x, zt) + 0.6, 3.2);
    M.G.box('glass', x, yt + 1.6, zt, 2.6, 3.2, 2.6);
    M.G.post('paintYellow', x, zt, yt + 3.2, yt + 4.2, 2.2, 0.2, 4);
    const T = new Track([x, yt, zt], [0, 1], 0);
    T.run([[x, yt - 8, zt + 2], [x, g(x, zt + 6) + 3, zt + 7]], 1.8);
    T.loop(4.2, 1.6, 18);
    T.run([[x + 1.6, g(x, zt + 18) + 1.5, zt + 18], [x + 1.6, g(x, zt + 26) + 0.8, zt + 26]], 2);
    sweep(M, mats[0], T.frames(), ringProfile(0.75, 6), { mats, band: 1 });
  }
  taken.push(rect(15, -125, 56, -40));
  notes.push('The water park: the slide tower with blue, yellow and orange helix slides, the long yellow slide, the purple funnel, two four-lane racers and their splash pools in the north; the six-lane checkered mat racer and the two loop slides by the central roof (all traced from the imagery; colours as it shows them).');
}

/** Wonder Splash: the station, the lift up to the south-east, the turn at the top and the drop into the fan pool. */
function wonderSplash(S: Site, taken: V2[][], notes: string[]) {
  const M = S.M, g = (x: number, z: number) => M.g(x, z);
  const P = (x: number, h: number, z: number): V3 => [x, g(x, z) + h, z];
  // the fan-shaped splash pool, narrow at its south-east end
  const A: V2 = [-47, 151], B: V2 = [-65, 128], d: V2 = [B[0] - A[0], B[1] - A[1]], L = Math.hypot(d[0], d[1]), t: V2 = [d[0] / L, d[1] / L], n: V2 = [-t[1], t[0]];
  const left: V2[] = [], right: V2[] = [];
  for (let k = 0; k <= 8; k++) {
    const f = k / 8, w = 2 + 9 * Math.sqrt(f), p: V2 = [A[0] + d[0] * f, A[1] + d[1] * f];
    left.push([p[0] + n[0] * w, p[1] + n[1] * w]); right.push([p[0] - n[0] * w, p[1] - n[1] * w]);
  }
  const cap: V2[] = [];
  for (let k = 1; k < 8; k++) { const a = Math.atan2(n[1], n[0]) - (Math.PI * k) / 8; cap.push([B[0] + Math.cos(a) * 11, B[1] + Math.sin(a) * 11]); }
  const fan = [...left, ...cap, ...right.reverse()];
  pool(M, fan, { rim: 'offwhite', water: 'water', lift: 0.3, rimW: 0.7 });
  taken.push(fan);
  // the ride: station by the pool's north-west end, lift south-east, a turn, the drop back down the fan's axis
  const T = new Track(P(-56, 1.6, 119), [1, 1], 3);
  T.run([P(-50, 2.2, 125), P(-45, 3.5, 130)], 2.5);
  T.line(P(-24, 20, 151), 3);
  T.run([P(-19, 20.5, 157), P(-17, 20.5, 165), P(-22, 20, 170), P(-28, 19, 167)], 2.2);
  T.run([P(-33, 15, 161), P(-39, 8.5, 154), P(-45, 3, 147.5), P(-52, 1.2, 140)], 2.2);
  const F = T.frames();
  coaster(M, F, { style: 'sitdown', rail: 'paintYellow', spine: 'paintYellow', support: 'offwhite', g, every: 7, minH: 2.2, trains: [8], cars: 2, car: 'paintBlue', seat: 'paintYellow', lit: null });
  // the station and the round platform at the top of the queue (sandstone)
  M.G.prism('sandstone', rect(-62, 112, -48, 124), g(-55, 118) - 0.6, g(-55, 118) + 4.2);
  M.G.prism('white', rect(-63, 111, -47, 125), g(-55, 118) + 4.2, g(-55, 118) + 4.6);
  M.G.post('sandstone', -27, 161, g(-27, 161) - 0.6, g(-27, 161) + 2.2, 12, 12, 8);
  taken.push(rect(-64, 108, -10, 176));
  notes.push('Wonder Splash: the boats\' lift and turn on yellow track over the round sandstone queue platform, and the drop into the traced fan-shaped splash pool; its track form is illustrated.');
}

/** The water treatment plant: three round clarifiers, rectangular tanks and the long pump house. */
function waterPlant(S: Site, taken: V2[][]) {
  const M = S.M;
  for (const [x, z, r] of [[18, -239, 6.5], [55, -236, 6.5], [40, -214, 6]] as [number, number, number][]) {
    const c: V2 = [x, z], y = M.g(x, z);
    M.G.post('concrete', x, z, y - 0.6, y + 2.2, r, r, 18, true);
    M.G.cap('copper', ellipse(c, r - 0.3, r - 0.3, 18), y + 2.0, 1);
    M.G.beam('steel', [x - r, y + 2.6, z], [x + r, y + 2.6, z], 0.8, 0.4);
    taken.push(ellipse(c, r + 1, r + 1, 10));
  }
  const tank = rect(33, -251, 56, -238);
  M.G.walls('concrete', tank, M.under(tank).lo - 0.6, M.under(tank).hi + 2.4);
  M.G.cap('copper', tank, M.under(tank).hi + 2.2, 1);
  taken.push(tank);
  const ph = rect(-8, -231, 24, -214);
  block(M, ph, 6.5, 'shed', { wall: 'cream', roof: 'white' });
  taken.push(ph);
}

/** The car park west of the forecourt: rows of cars, the buses, the tree rows on the south-west lot. */
function carPark(S: Site, taken: V2[][]) {
  const { M, C } = S;
  const cols: MKey[] = ['busWhite', 'busWhite', 'steel', 'steel', 'darkSteel', 'busRed', 'boxBlue', 'black', 'busWhite'];
  let k = 0;
  for (let z = 30; z <= 52; z += 11) {
    for (const side of [-1, 1]) {
      for (let x = -336; x <= -298; x += 2.8) {
        if (M.rand() > 0.55) continue;
        const zz = z + side * 2.6;
        M.fleet.car('car', x, M.g(x, zz), zz, 0, -side, cols[k++ % cols.length]);
      }
    }
  }
  // tour buses by the canopy's south-west corner
  for (let i = 0; i < 4; i++) {
    const x = -250, z = 64 + i * 6.5, y = M.g(x, z);
    M.G.box('busWhite', x, y + 1.7, z, 12, 2.9, 2.6, 0.5);
    M.G.box('darkGlass', x, y + 2.3, z, 12.1, 0.9, 2.65, 0.5);
  }
  // the south-west lot: rows of young trees in mulched medians
  for (let z = 80; z <= 200; z += 40) for (let x = -384; x <= -348; x += 12) if (inside([x, z], S.site)) C.grove.tree(x, z, 1.6, 4.5);
  void taken;
}

