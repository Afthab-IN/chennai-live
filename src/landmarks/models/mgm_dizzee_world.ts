// MGM Dizzee World (OSM way 35459480), Muttukadu on the East Coast Road: the MGM group's amusement park, opened in
// 1993 (mgmdizzeeworld.com: "established in 1993", over 60 acres), between the ECR and the sea. The OSM outline also
// takes in the MGM Beach Resorts next door (cottages, banquet hall, the boating lake), so every building inside it is
// built here. The entrance faces the ECR at the west end of a long strip; the rides fill the middle; the water park
// sits in the south-east corner by the resort; the sea is beyond the east wall. Open in November 2026 (the site lists
// rides and notes that some are closed for maintenance).
//
// MAPPED (read from the record at build time): the outline w35459480 (the compound wall, the gate where the footway
//   w371681783 meets the ECR end); every building and satellite footprint the tiles leave to the model (212), on its
//   footprint at its 2.5D height, its roof colour read from the imagery (table below; the hall w1540935544, the dark
//   shed w355102971, the restaurant w668647697, MGM Beach Resorts w668450782 and the coaster station od8ec34f9 among
//   them); footprints that are trees in the imagery (code g) are planted as trees; the lake w371681787, the pond
//   w384457089 and the island w371681782 are the tiles' water and park; lamps along the footways w371681783 and
//   w371679415.
// TRACED (Google satellite imagery 2025-2026, Esri World Imagery; Google Maps labels "Roller Coaster", "Theme park MGM
//   ECR"): the roller coaster's oval (station, lift, the double corkscrew on the far side), the big wheel by the
//   entrance (a line of gondolas in Esri's view, a wheel in Google's), the entrance plaza, the amphitheatre's curved
//   canopy and the round stage beside it, the round rides and striped canopies, the water park (the big pool with its
//   slide tower, the kids' splash pool, the fan-shaped wave pool), the Splash Zone pool with its yellow slide, the
//   food court umbrellas, the oval of the small coaster in the south.
// FROM REFERENCES: the roller coaster (Rolling Thunder) is the Arrow Dynamics Corkscrew of 1978 from Geauga Lake, Ohio,
//   relocated here: about 70 ft (21.3 m), 381 m of track, two inversions as a double corkscrew, 24 riders a train
//   (RCDB 1483, Coasterpedia); "red track over a blue steel frame" (mgmdizzeeworld.com); the park's ride list (Big
//   Wheel, Kamikaze Ranger, Wave Swinger, Carousel with a red and gold canopy, Balloon Race on red arms, Twister,
//   Reindeer and Tornado coasters, the amphitheatre, Thunder Falls and the Swimming Pool slides, Splash Zone, Rain
//   Dance) from mgmdizzeeworld.com.
// ILLUSTRATED (not verified): which round ride is which; the Kamikaze Ranger's place; ride colours beyond the site's
//   captions; the big wheel's size (28 m read from its shadow line) and heights of all rides but the coaster; the gate's
//   form (the real gate was not seen) and the MGM DIZZEE WORLD letters on it; the coaster's element positions along
//   the traced oval. Not found in the imagery: the Sky Glider and the second (Star) wheels, so they are not built.
// Sources: OSM; Google Open Buildings 2.5D; Google satellite imagery and Maps labels; Esri World Imagery; RCDB;
//   Coasterpedia; mgmdizzeeworld.com (home and rides pages, 2026); Wikipedia.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, type V3, centreOf } from './_campus';
import { medSite } from './_medcampus';
import { ellipse, mass, rect, sign, PRESETS } from './_modern';
import { boundary } from './_univ';
import { inside } from './_airport';
import { lampPost, pool } from './_zoo';
import { lampsAlong, Fountain } from './_leisure';
import {
  Track, Wheel, carousel, nearestOnRing, codeTable, coaster, kamikaze, lagoon, material, parkHouse, playStructure, slideTower,
  slideTube, spinner, spiral, stripedCone, tent, waveSwinger, nearAny,
} from './_rides';

const ID = {
  GATE_PATH: 'w371681783', PATH2: 'w371679415', LANE: 'w371679414',
  STATION: 'od8ec34f9-a04f-4a', HALL: 'w1540935544', SHED: 'w355102971',
};

// tree crowns read from the imagery (dark, lumpy green): x, z, crown radius
const TREES = '94,-111,5.3;70,-7,5.3;84,51,5.2;-130,-139,5.1;-130,-121,5.1;-224,-122,5.1;23,-49,5.1;153,88,5.1;166,89,5.1;211,120,5.1;-121,-148,5;-238,-49,5;14,-58,5;32,-58,5;-139,-103,4.9;-130,-130,4.9;-130,-112,4.9;-238,-76,4.9;-238,-58,4.9;22,-58,4.9;-140,-22,4.9;203,68,4.9;212,68,4.9;284,77,4.9;347,59,4.9;365,112,4.9;401,113,4.9;-130,-104,4.8;-121,-130,4.8;-221,-103,4.8;-229,-67,4.8;23,-40,4.8;-139,-32,4.8;-139,-4,4.8;95,-4,4.8;-166,77,4.8;-157,77,4.8;-148,59,4.8;-148,68,4.8;392,58,4.8;257,68,4.8;320,68,4.8;-121,-112,4.7;22,-32,4.7;-184,-104,4.6;-175,-104,4.6;-157,-104,4.6;-31,-103,4.6;-94,-76,4.6;22,-67,4.6;-139,-58,4.6;186,-58,4.6;-139,-40,4.6;49,-22,4.6;-157,59,4.6;-149,23,4.6;50,49,4.6;185,68,4.6;193,77,4.6;221,50,4.6;221,58,4.6;238,50,4.6;113,49,4.6;-140,130,4.6;-120,-157,4.5;-121,-85,4.5;320,59,4.5;38,80,4.5;-166,-104,4.4;-148,-104,4.4;-122,-139,4.4;-113,-148,4.4;-113,-130,4.4;-238,-40,4.4;5,-58,4.4;185,-49,4.4;-76,-13,4.4;-23,23,4.4;428,58,4.4;58,59,4.4;230,51,4.4;229,59,4.4;338,59,4.4;-193,-104,4.3;-122,-122,4.3;-8,-76,4.3;175,-59,4.3;-185,77,4.3;-166,85,4.3;401,67,4.3;419,59,4.3;427,50,4.3;203,76,4.3;275,58,4.3;284,59,4.3;446,67,4.3;265,112,4.3;-13,-94,4.2;-238,-32,4.2;-220,-59,4.2;40,-49,4.2;-220,-30,4.2;-202,76,4.2;-149,15,4.2;384,67,4.2;400,60,4.2;67,50,4.2;347,77,4.2;-113,-158,4.1;-57,-120,4.1;14,-113,4.1;-237,-68,4.1;-103,-76,4.1;15,-76,4.1;32,-49,4.1;-147,31,4.1;-22,31,4.1;144,29,4.1;392,68,4.1;-50,41,4.1;58,50,4.1;185,76,4.1;203,59,4.1;257,76,4.1;274,50,4.1;122,49,4.1;130,49,4.1;329,58,4.1;355,60,4.1;467,66,4.1;283,114,4.1;292,113,4.1;237,96,4.1;-156,104,4.1;423,115,4.1;22,-121,4;176,-84,4;15,-50,4;-130,-72,4;167,-66,4;384,59,4;284,68,4;284,96,4;301,112,4;257,113,4;-122,-103,3.9;-58,-130,3.9;-4,-111,3.9;-209,-95,3.9;-228,-48,3.9;-148,-59,3.9;68,57,3.9;211,77,3.9;339,68,3.9;-228,-102,3.8;32,-109,3.8;-158,-93,3.8;-31,-70,3.8;-171,-47,3.8;-141,-13,3.8;48,-32,3.8;102,-5,3.8;-194,75,3.8;203,50,3.8;248,67,3.8;266,58,3.8;275,76,3.8;282,50,3.8;462,50,3.8;-238,58,3.8;364,66,3.8;68,103,3.8;182,105,3.8;357,112,3.8;-51,-130,3.7;-240,-85,3.7;15,-41,3.7;23,-21,3.7;-130,-58,3.7;193,-48,3.7;-140,3,3.7;-147,42,3.7;435,58,3.7;266,50,3.7;164,77,3.7;-201,94,3.7;310,111,3.7;141,-122,3.6;-103,-112,3.6;-12,-102,3.6';
// roof colour per building, read from the imagery (r red tile, t terracotta, w white, c concrete, d dark sheet,
// p maroon tile, s sand, g a tree)
const CODES = 'w357580424:c,w1540935544:w,w357580421:t,w355102971:d,w355102761:r,w357594733:t,w357580436:d,w357580433:t,w357580430:t,w357580422:r,w357580420:r,w357580431:t,w357580427:t,w357580417:t,w668647697:t,w357594794:c,w357580418:c,w357594798:c,w357594801:t,w357594782:c,w668450782:r,w355102603:t,w355102951:t,w355102808:c,w355102828:r,od8a0456f-a1b3-40:r,o757e62a1-0108-45:c,oad309930-df2b-46:d,o11bc2ec3-da65-47:w,o111afda7-154f-46:c,o3c6221b5-2a38-40:d,o43fb7a04-e9c7-40:w,o342a3f43-3194-47:c,o34b0df32-90d2-4f:d,oc5ba44d2-b7d8-41:t,o722b7edb-ac20-47:c,o7a450e32-f998-4d:d,o8c5950bb-d8ac-47:r,o7ede3bfa-1b3d-48:s,od9e3b87c-3a9c-4a:c,o180c6447-1b67-4a:c,o00674b8c-3730-41:c,o9e557784-ef16-45:c,o8f58d8bc-c221-4a:c,o5e2646ad-ecf9-4e:d,od788c8ba-ee53-4b:d,oe5745cfa-9f6e-4a:s,oe58c0801-780c-4d:t,oa7764f8a-41a4-49:d,ob5e7291c-cb38-44:d,o299756aa-1c12-4b:w,o0ba6ca2b-4865-4c:w,o8588167f-81a1-48:c,ocdcc26c8-7fb4-49:r,o9dfe32b2-fefd-41:r,oce065c91-7af2-4d:c,occ446003-72bb-4b:c,oc7ed9990-f1ec-4c:c,o19829610-837f-47:w,o25ba6546-d2ff-4f:t,o4a70a92a-29cd-47:t,of1dfb7ab-2fcf-44:c,ocb5efa33-d977-4d:c,o05353e2d-20ca-45:c,o231556b6-a8ec-41:c,o9eee8687-f474-4b:c,o12e091b7-34f9-4e:c,ofb922a6a-40a9-42:c,o8154b160-f3f1-48:c,o425bdb44-3ee9-4e:c,o63268266-3873-4e:c,obd9ba200-bab6-4e:c,o2ad39032-de7f-4c:c,o5d64a04c-3b0e-4d:c,o9cd774ad-465a-44:c,oe903e1e6-0e60-41:t,o3e8bffd1-09bd-49:c,o39d837ed-68a0-4c:r,o13d3371d-779b-4a:c,oe4f8060b-7d2a-4b:t,od2d01490-c007-42:c,o168559cd-9a79-4e:d,o91ecd459-d3c8-41:r,od23dd3d7-6bdd-41:t,o546d0ad7-3f5d-4c:c,oe27d0b51-0372-41:c,o2901eaf7-4f7c-4f:c,oda70faf9-034d-4c:r,of6f05d06-5120-4d:c,o940c2cd4-7e63-45:c,o32cefce0-7acd-44:c,oe9bd4d1a-854a-4f:p,o1f27a1ef-fcc7-49:p,o37d96090-a742-43:c,odc3df60a-58e5-49:c,o47290d80-a950-4f:t,occf17ff3-460e-43:c,o95f7e459-e1cd-4c:t,o463f3e89-8fb4-4b:c,oe98a6d5c-12f2-4d:c,oafc507e8-ae22-48:r,o4b359c2d-f13b-44:t,o6032cf46-2697-46:s,od2bb31d1-d70f-4c:d,o9c5a350d-f2a7-49:c,oa4cbeed8-bae0-4d:c,oc95f77ec-f6a3-46:c,o6b3e7cbf-9111-42:t,o67a3de6a-c052-4a:t,oedb033b1-fcbc-49:r,o7d2a2fa7-73ec-4a:t,o94d40243-c130-41:g,o4f11faf6-b963-41:d,od8ec34f9-a04f-4a:r,of509661f-4cfe-4a:w,oa7ab80ae-d437-45:s,o27871a03-2c75-42:g,o7be6f933-d3b3-42:s,od68e2aa9-1ca3-42:r,o87d3c2d8-13fb-46:c,o648d2dd9-1034-4e:t,od327496d-65dd-4d:d,o0c7447c0-1541-43:c,o5ee000bf-50d7-4b:w,o9a965af4-688f-45:d,oda681f28-b7fc-44:g,od7dcd8fd-7403-49:t,o7b103929-688c-4b:c,o22198e18-8670-47:c,o4db5a4e6-699f-48:g,o074edcbe-d307-41:r,oc5aa3875-82b9-4b:g,oe8a137ef-a3d8-47:d,o850eb8e1-0e92-42:t,o2d11f3dd-a17f-4c:t,od5aaba35-0e2b-40:t,o19406f44-bda4-41:c,o88b86061-6079-47:c,o6a16d0cd-195c-44:c,o47577581-b906-44:c,o1bce691f-dd85-43:g,o4228bace-ae67-4d:c,of1da9208-fe43-4c:t,o21a955a8-e39e-4e:p,ob452fe83-742b-42:r,o3a071763-28c3-4d:c,o7488f4e8-4ca1-41:r,o2718236b-1fa1-49:c,o80d9296c-da7e-44:r,o7046e745-ef0b-46:r,o4c991d2d-9fcb-43:t,o95a61eb3-bae8-48:t,oee6b855d-fa3b-4f:t,obfd887e2-ef3d-4d:t,o935b4dbb-c881-41:t,o83a50f0e-1159-41:t,oc670851a-be10-45:t,oc8a8aafa-9147-4d:c,o8976da5d-7b27-48:t,oe5951515-1b3e-4a:t,o6e1cdc90-f6b7-4a:t,o62feb12b-ab18-41:t,oc8da8509-2974-4e:g,oa6813487-71c8-4b:t,o15286f1b-789b-4a:t,o0f9529af-92a9-41:t,o603df73b-8d62-4b:d,of32f17f6-51e4-45:t,o3c01c784-eace-49:r,o868c8baf-f96d-40:r,o5255572d-bc74-47:c,oa7fe8f5a-33a1-42:c,o0929c2a5-c2e6-4f:r,oaabb5557-9f72-49:r,oc74bf1a5-35ef-4b:r,o58601ec8-d6d0-4b:r,o5675bd10-02cb-43:r,of7633d4f-d310-4e:t,oc23987ff-c8b0-4b:r,o3d0c52e7-a2f8-41:d,o942a5991-fa05-42:d,o8d14124a-2c1e-46:c,o40ba3174-41f6-4e:g,o206e531e-f672-49:t,o2ab7bab5-ceb9-4f:t,of2104349-433f-4e:t,o4cf2cbdc-af6d-4a:t,oe2e107b7-16a6-42:r,o77bd5620-d664-46:w,oa0048283-1853-49:c,o69916f7d-16c7-42:t,oc8bc7dbc-242a-4a:c,o89bcb22e-81d9-46:t,oc5817926-3d83-44:t,o4ce573a9-e163-4b:g,odc15ef56-5d59-40:c,o7641e584-50a9-4b:r,o9a262276-a4c8-4e:c,o59a111e7-52af-4f:r,obf563e43-f7c6-40:r,od17b4b40-5fea-4f:d,o65f508ca-1c72-4c:d,o378c8c4d-4697-4d:c,o75270836-6d85-43:c,ob7416a20-8355-40:c,oa7f5b2f5-e9d9-41:c,oc71f898f-044b-43:s,o5dc739b9-5317-44:t,ofacc45ab-1e8a-49:c,o71fbb370-085d-4f:c,oef119104-ac43-44:c,o265612da-b28c-4e:c';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1993);
  const { group, C, M } = S;
  const notes: string[] = [];
  const site = S.site;
  const g = (x: number, z: number) => M.g(x, z);
  const taken: V2[][] = [];
  const kitMat = (m: MKey) => material(M.kit, m);
  const anims: ((t: number, n: number) => void)[] = [];
  const codes = codeTable(CODES);

  // ================================================================ the rides first (their outlines keep footprints off)
  const rides: [V2, number][] = [];
  const ride = (c: V2, r: number) => { rides.push([c, r]); taken.push(ellipse(c, r, r, 12)); };

  // the roller coaster on its traced oval: station and lift on the north straight, the drop round the west turn,
  // the double corkscrew on the south straight, the east turn back to the brakes
  {
    const P = (x: number, h: number, z: number): V3 => [x, g(x, z) + h, z];
    const T = new Track(P(52, 1.8, 36.5), [1, 0], 3);
    T.run([P(64, 1.8, 36.5), P(80, 2.2, 36.5)], 3);
    T.line(P(121, 21.3, 36), 3);
    T.run([P(127, 21, 34.5), P(133, 19.5, 30), P(136.5, 15, 23), P(135, 9, 15), P(129, 4, 9), P(120, 2.5, 6.5)], 2.3);
    T.run([P(110, 5, 6), P(103, 8.5, 6.5), P(97.5, 3.2, 8)], 2.5);
    T.twist(13, { r: 3.6, turns: 2, side: 1, n: 26 });
    T.run([P(72, 4, 8.5), P(56, 6.5, 9), P(42, 7, 10.5), P(31, 6.5, 16), P(27, 5, 25), P(31, 3.5, 33), P(40, 2.2, 36.5), P(48, 1.8, 36.5), P(51.6, 1.8, 36.5)], 2.6);
    const F = T.frames();
    coaster(M, F, { style: 'sitdown', rail: 'stripeRed', spine: 'boxRed', support: 'craneBlue', g, every: 6.5, minH: 2.0,
      noSupport: (_i, f) => f.p[0] > 58 && f.p[0] < 82 && f.p[2] > 32, trains: [12], cars: 6, car: 'paintYellow', seat: 'black', lit: null });
    // the station's red roof is the mapped footprint (built below); its platform
    M.G.prism('concrete', rect(58, 31.5, 82, 34.6), g(70, 33) - 0.6, g(70, 33) + 0.9);
    taken.push(rect(22, 2, 140, 42));
    rides.push([[80, 22], 0]);
    notes.push(`The roller coaster (the 1978 Arrow Corkscrew from Geauga Lake) on its traced oval: red rails on a red spine over blue columns and trestle legs, the 21.3 m lift on the north straight, the drop round the west turn and the double corkscrew on the south side; about ${Math.round(T.length)} m of track as drawn (381 m published), one train of six cars.`);
  }

  // the big wheel by the entrance, its face along the north-south strip
  const wheel = new Wheel(M, [338, 96], Math.PI / 2, { R: 13.5, hub: 16.8, n: 16, legs: 'A', rim: 'white', spoke: 'steel', leg: 'paintBlue',
    cabin: ['busRed', 'paintYellow', 'paintBlue', 'paintGreen'], lit: 'paintPink@1', rpm: 1.2 });
  ride([338, 96], 9);
  // the entrance strip's rides: a wave swinger under a yellow and red canopy, a small spinner, a round pavilion
  waveSwinger(M, [308, 93], { h: 9.5, R: 7, n: 24, canopy: ['paintYellow', 'busRed'], pole: 'steel', seat: 'paintBlue', lit: 'sign' });
  ride([308, 93], 11);
  spinner(M, [325, 90], { r: 4.2, n: 6, car: 'cup', cars: ['paintPink', 'paintCyan', 'paintYellow'], hub: 'paintViolet', canopy: null });
  ride([325, 90], 6);
  // the round rides in the middle of the park (identities illustrated)
  spinner(M, [100, -25], { r: 6.5, n: 10, car: 'balloon', cars: ['busRed', 'paintYellow', 'paintBlue', 'paintGreen', 'paintPink'], hub: 'busRed', base: 'concrete', h: 2.4, lit: 'sign' });
  ride([100, -25], 10);
  carousel(M, [122, -24], 7.5, { roof: ['busRed', 'gold'], floor: 'bronze', post: 'gold' });
  ride([122, -24], 9);
  spinner(M, [67, -25], { r: 5.5, n: 4, car: 'box', cars: ['paintPink', 'paintBlue', 'paintGreen', 'paintBlue'], hub: 'busRed', base: 'paintBlue', tilt: 0.1, canopy: null });
  ride([67, -25], 8);
  kamikaze(M, [103, -55], 0.3, { h: 14, L: 22, mat: 'paintBlue', arm: 'paintYellow', gond: 'busRed', angles: [1.15, -0.55], lit: 'sign' });
  ride([103, -55], 13);
  spinner(M, [102, -95], { r: 6, n: 8, car: 'box', cars: ['busRed', 'busRed', 'white'], hub: 'paintYellow', base: 'concrete', canopy: null });
  ride([102, -95], 9);
  waveSwinger(M, [78, -95], { h: 8.5, R: 6, n: 20, canopy: ['paintBlue', 'paintYellow'], seat: 'busRed', lit: 'sign' });
  ride([78, -95], 9);
  carousel(M, [147, 1], 7, { roof: ['paintOrange', 'white'], floor: 'bronze', post: 'gold' });
  ride([147, 1], 8.5);
  for (const [c, r, m] of [[[130, -55], 8, 'paintViolet'], [[185, -30], 7, 'purple']] as [V2, number, MKey][]) { tent(M, c, r, 4.2, { roof: m, sides: 8, rise: r * 0.55, walls: 'cream' }); ride(c, r + 1); }
  // the bumper car floor (the dark oval) under a low roof
  { const ov = ellipse([130, -110], 12, 5.5, 18); mass(M, ov, g(130, -110), g(130, -110) + 4.5, { facade: null, parapet: 0.4, roof: 'darkSteel', body: 'paintYellow' }); taken.push(ov); }
  // food court umbrellas (striped)
  for (const c of [[145, 34], [152, 45], [158, 37], [146, 49], [140, 42]] as V2[]) { stripedCone(M, c, g(c[0], c[1]) + 3.2, 4.2, 1.4, ['paintOrange', 'white'], 10); M.G.post('darkSteel', c[0], c[1], g(c[0], c[1]) - 0.3, g(c[0], c[1]) + 3.3, 0.12, 0.12, 4); ride(c, 4.5); }
  notes.push('The round rides at their traced places: a wave swinger and a spinner on the entrance strip, the Balloon Race, a carousel with a red and gold canopy, a Twister, the Kamikaze Ranger in its sandy circle, two more spinners and a second wave swinger, a striped carousel, two purple tent theatres, the bumper car floor and the striped food court umbrellas; which ride is which is the modeller\'s reading.');

  // the amphitheatre: a curved canopy over the seating round the round stage (the rain dance floor)
  {
    const c: V2 = [116, 80], gy = g(c[0], c[1]);
    for (let k = 0; k < 12; k++) {
      const a0 = (k / 12) * Math.PI * 2, a1 = ((k + 1) / 12) * Math.PI * 2;
      M.G.triF(k % 2 ? 'black' : 'white', [c[0], gy + 0.45, c[1]], [c[0] + Math.cos(a0) * 9, gy + 0.45, c[1] + Math.sin(a0) * 9], [c[0] + Math.cos(a1) * 9, gy + 0.45, c[1] + Math.sin(a1) * 9], [0, 1, 0]);
    }
    M.G.post('stone', c[0], c[1], gy - 0.5, gy + 0.4, 9.2, 9.2, 12);
    const a0 = (153 / 180) * Math.PI, a1 = (313 / 180) * Math.PI, n = 14;
    for (let k = 0; k < n; k++) {
      const t0 = a0 + ((a1 - a0) * k) / n, t1 = a0 + ((a1 - a0) * (k + 1)) / n;
      const P = (r: number, t: number, h: number): V3 => [c[0] + Math.cos(t) * r, gy + h, c[1] + Math.sin(t) * r];
      M.G.quad('membrane', P(14, t0, 6.2), P(14, t1, 6.2), P(23, t1, 8.2), P(23, t0, 8.2), [0, 1, 0], true);
      M.G.post('white', ...[c[0] + Math.cos(t0) * 23, c[1] + Math.sin(t0) * 23] as [number, number], gy - 0.3, gy + 8.2, 0.2, 0.2, 6);
      // stepped seating under the canopy
      for (let r = 0; r < 4; r++) M.G.quad('concrete', P(15 + r * 1.8, t0, 0.4 + r * 0.5), P(15 + r * 1.8, t1, 0.4 + r * 0.5), P(16.8 + r * 1.8, t1, 0.4 + r * 0.5), P(16.8 + r * 1.8, t0, 0.4 + r * 0.5), [0, 1, 0]);
    }
    taken.push(ellipse(c, 24, 24, 16));
    notes.push('The amphitheatre: the curved white canopy over stepped seats round the round black and white stage (the Rain Dance floor), traced.');
  }

  // the small coaster in the south (Tornado or Reindeer): a low oval on yellow track
  {
    const P = (x: number, h: number, z: number): V3 => [x, g(x, z) + h, z];
    const T = new Track(P(170, 1.5, 101), [-1, 0], 3);
    T.run([P(155, 3.5, 100), P(140, 5.5, 98), P(132, 4.5, 101), P(134, 3, 107), P(148, 4, 108), P(162, 2.5, 107), P(171, 1.8, 104), P(172, 1.5, 101.5)], 2.2);
    coaster(M, T.frames(), { style: 'sitdown', rail: 'paintYellow', spine: 'paintGreen', support: 'paintGreen', g, every: 6, minH: 1.4, trains: [6], cars: 4, car: 'busRed' });
    taken.push(rect(128, 94, 176, 112));
  }

  // the Splash Zone pool with its yellow and red slides
  {
    const ring: V2[] = [[78, -150], [90, -158], [108, -160], [124, -152], [125, -140], [112, -134], [96, -135], [82, -138]];
    lagoon(M, ring, { floor: 'paintCyan', kerb: 'offwhite', h: 0.3 });
    slideTube(M, [[92, g(92, -135) + 5, -132], [96, g(96, -140) + 3, -140], [101, g(101, -146) + 0.9, -146]], { r: 0.8, open: true, mats: ['paintYellow'] });
    slideTube(M, [[86, g(86, -132) + 4.5, -131], [86, g(86, -139) + 2.5, -139], [88, g(88, -145) + 0.8, -145]], { r: 0.7, open: true, mats: ['busRed'] });
    playStructure(M, [110, -147], 5, { mats: ['paintYellow', 'paintBlue', 'busRed'] });
    taken.push(ring);
  }

  // ================================================================ the water park in the south-east corner
  waterPark(S, taken, notes);

  // ================================================================ the entrance on the ECR
  const { show, gap } = entrance(S, taken, notes);

  // ================================================================ every mapped building and footprint
  let nb = 0, nt = 0, nr = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    const ring = b.ring!, h = S.hOf(b, 4), c = centreOf(ring), code = codes.get(b.id) ?? 'c';
    if (code === 'g') { C.grove.tree(c[0], c[1], 3.5, 9); nt++; continue; }
    // footprints under a ride's canopy are part of the ride (its pavilion or base)
    if (rides.some(([p, r]) => r > 0 && Math.hypot(c[0] - p[0], c[1] - p[1]) < r * 0.8)) { nr++; continue; }
    nb++;
    if (b.id === ID.HALL) { mass(M, ring, M.under(ring).hi, M.under(ring).hi + h, { facade: { ...PRESETS.punchedOffice, wall: 'cream', floor: 3.8 }, parapet: 1, roof: 'white' }); continue; }
    if (b.id === ID.SHED) { mass(M, ring, M.under(ring).hi, M.under(ring).hi + h - 1.5, { facade: { kind: 'blank', wall: 'cream' }, parapet: 0, roof: 'darkSteel' }); continue; }
    if (b.id === ID.STATION) { M.G.prism('roofRed', ring, g(c[0], c[1]) + 4.6, g(c[0], c[1]) + 5.0); for (const p of ring) M.G.post('steel', p[0], p[1], g(p[0], p[1]) - 0.3, g(c[0], c[1]) + 4.6, 0.15, 0.15, 4); continue; }
    parkHouse(M, ring, h, code);
  }
  notes.push(`${nb} mapped buildings and footprints on their outlines at their 2.5D heights, roofed in the colours the imagery shows (red and terracotta tile, white and concrete flat roofs, dark sheet sheds); ${nt} footprints that the imagery shows as trees are planted as trees, and ${nr} that are ride canopies or bases are built as the rides.`);
  // park lamps beside every ride, lit at night
  for (const [c, r] of rides) if (r > 3) for (const a of [0.6, 3.7]) lampPost(M, c[0] + Math.cos(a) * (r + 1.5), c[1] + Math.sin(a) * (r + 1.5), 4.5, 'darkSteel');

  // ================================================================ the compound wall, lamps
  const gaps: [V2, number][] = [gap];
  for (const id of [ID.GATE_PATH, ID.LANE]) {
    const l = S.byId(id)?.line;
    if (!l) continue;
    for (let i = 0; i + 1 < l.length; i++) if (inside(l[i], site) !== inside(l[i + 1], site)) gaps.push([[(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2], 7]);
  }
  boundary(M, [...site, site[0]], 2.4, { mat: 'cream', cop: 'stone', t: 0.3, gaps, step: 30 });
  const paths = S.kit.features(lm, (f) => (f.k === 'path' || f.k === 'road') && !!f.l).map((f) => f.line!.filter((p) => inside(p, site))).filter((l) => l.length >= 2);
  const nl = lampsAlong(M, paths, { step: 30, off: 2.5, head: 'globe', h: 4.2, post: 'darkSteel', avoid: (p) => nearAny(p, taken, 1.5) });
  notes.push(`The compound wall along the outline (gaps at the gate and the lane) and ${nl} lamps along the mapped footways and lanes. The park's many trees are the city's (a tree cover is asked for in the report).`);

  // the trees the imagery shows between the rides and buildings (palms for the slimmer crowns, as along this coast)
  let ng = 0, np = 0;
  const blocks = S.blds.map((b) => b.ring!);
  for (const t of TREES.split(';')) {
    const [x, z, r] = t.split(',').map(Number);
    if (ng + np >= 160 || !inside([x, z], site) || nearAny([x, z], taken, 1) || nearAny([x, z], blocks, 1.2)) continue;
    if (r < 4.4 && Math.abs(Math.round(x * 7 + z * 13)) % 3 === 0) { C.grove.palm(x, z, 9 + (Math.abs(x * 3 + z) % 4)); np++; }
    else { const cr = Math.min(r, 5); C.grove.tree(x, z, cr, 3 + cr * 1.5); ng++; }
  }
  notes.push(`${ng} shade trees and ${np} palms where the imagery shows tree crowns.`);

  C.build(group);
  wheel.attach(group, kitMat);
  anims.push(wheel.animate);
  show.build(group);
  anims.push(show.animate);
  notes.unshift('MGM Dizzee World on the ECR: the gate on the highway, the big wheel and the round rides along the entrance strip, the 1978 Arrow corkscrew coaster in its red and blue, the amphitheatre, the water park by the MGM Beach Resorts and every building inside the outline.');
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); for (const a of anims) a(t, k); } };
}

type Site = ReturnType<typeof medSite>;

/** The water park: the big pool and its slide tower, the kids' splash pool, the fan-shaped wave pool. */
function waterPark(S: Site, taken: V2[][], notes: string[]) {
  const M = S.M, g = (x: number, z: number) => M.g(x, z);
  // the big pool (an hourglass in plan, the slides landing in its north lobe)
  const big: V2[] = [[-139, 49], [-121, 43], [-101, 46], [-92, 57], [-99, 70], [-106, 78], [-104, 91], [-114, 97], [-127, 93], [-134, 82], [-142, 66]];
  pool(M, big, { rim: 'offwhite', water: 'water', lift: 0.3, rimW: 0.7 });
  taken.push(big);
  const tc: V2 = [-112, 108];
  slideTower(M, tc, 9, 7, 13, { frame: 'paintBlue', deck: 'paintYellow', roof: 'roofRed', levels: 3 });
  const y = (h: number) => g(tc[0], tc[1]) + h;
  slideTube(M, [[-109, y(13), 104], [-106, y(10), 98], [-104, y(6), 90], [-105, y(2), 82], [-107, y(0.9), 76]], { r: 0.85, mats: ['paintBlue', 'white'], band: 2 });
  slideTube(M, [[-114, y(13), 104], ...spiral([-121, 99], 5, y(12), y(4), 1.2, 0.3, 1), [-118, y(1.2), 85], [-116, y(0.9), 80]], { r: 0.85, mats: ['paintViolet', 'white'], band: 2 });
  slideTube(M, [[-111, y(10), 103], [-112, y(7), 96], [-111, y(3.5), 89], [-110, y(1), 83]], { r: 0.9, open: true, mats: ['paintYellow'] });
  taken.push(ellipse(tc, 10, 10, 10));
  // the kids' splash pool with play towers
  const kids: V2[] = [[-91, 33], [-63, 33], [-60, 50], [-62, 84], [-74, 87], [-90, 80], [-88, 55]];
  lagoon(M, kids, { floor: 'paintCyan', kerb: 'offwhite', h: 0.3 });
  playStructure(M, [-76, 52], 7, { mats: ['paintYellow', 'busRed', 'paintBlue'], yaw: 0 });
  playStructure(M, [-75, 72], 5, { mats: ['paintPink', 'paintYellow', 'paintGreen'], yaw: 1.2 });
  taken.push(kids);
  // the fan-shaped wave pool, its wave machine house at the narrow west end
  const fan: V2[] = [[-46, 100], [-34, 98], [-22, 104], [-17, 110], [-22, 117], [-34, 123], [-46, 124], [-49, 112]];
  pool(M, fan, { rim: 'offwhite', water: 'water', lift: 0.3, rimW: 0.7 });
  M.G.prism('cream', rect(-18, 104, -12, 119), g(-15, 111) - 0.6, g(-15, 111) + 5.5);
  M.G.prism('roofBlue', rect(-18.5, 103.5, -11.5, 119.5), g(-15, 111) + 5.5, g(-15, 111) + 5.9);
  taken.push(fan);
  // the small pool with the water coaster's yellow slide
  pool(M, ellipse([-68, 113], 5, 5, 14), { rim: 'offwhite', water: 'water', lift: 0.3 });
  slideTube(M, [[-80, g(-80, 116) + 8, 116], ...spiral([-74, 116], 4, g(-74, 116) + 7, g(-74, 116) + 2, 1, Math.PI, 1), [-70, g(-70, 113) + 0.8, 113]], { r: 0.8, mats: ['paintYellow'] });
  M.G.box('paintBlue', -81, g(-81, 116) + 4, 116, 3, 8, 3);
  taken.push(ellipse([-72, 114], 9, 9, 10));
  notes.push('The water park (traced): the big pool with three slides from a red-roofed tower, the kids\' splash pool with play towers, the fan-shaped wave pool (Thunder Falls) with its wave house, and the small pool of the yellow water-coaster slide.');
}

/** The gate on the ECR: two round towers with conical roofs, an arched lintel with the name, booths, a fountain. */
function entrance(S: Site, taken: V2[][], notes: string[]): { show: Fountain; gap: [V2, number] } {
  const { M, C } = S;
  // the gate stands on the outline's ECR edge, a metre and a half inside it
  const q = nearestOnRing(S.site, [470, 94]);
  const gx = q.p[0] - q.n[0] * 1.5, gz = q.p[1] - q.n[1] * 1.5, y = M.g(gx, gz), span = 12;
  for (const s of [-1, 1]) {
    const z = gz + s * (span / 2 + 2.5);
    M.G.post('cream', gx, z, y - 0.6, y + 10, 2.6, 2.4, 12);
    M.G.post('busRed', gx, z, y + 10, y + 10.6, 3.0, 3.0, 12);
    M.G.post('roofRed', gx, z, y + 10.6, y + 15.5, 3.1, 0.15, 12);
    M.G.post('gold', gx, z, y + 15.4, y + 16.6, 0.12, 0.03, 4);
    for (const k of [3.5, 6.5]) M.G.box('darkGlass', gx + 2.45, y + k, z, 0.1, 1.4, 1.0);
  }
  // the lintel: an arch band over the drive with the name on both faces
  const seg = 10;
  for (let k = 0; k < seg; k++) {
    const z0 = gz - span / 2 + (span * k) / seg, z1 = gz - span / 2 + (span * (k + 1)) / seg;
    const h0 = 7.2 + 1.6 * Math.sin((Math.PI * k) / seg), h1 = 7.2 + 1.6 * Math.sin((Math.PI * (k + 1)) / seg);
    M.G.beam('paintBlue', [gx, y + h0, z0], [gx, y + h1, z1], 1.6, 1.2);
  }
  M.G.box('white', gx, y + 9.9, gz, 1.2, 2.2, span + 2);
  for (const s of [1, -1]) sign(M, 'MGM DIZZEE WORLD', { at: [gx + s * 0.62, gz], y: y + 9.1, n: [s, 0], h: 1.3, mat: 'busRed@0.9', maxW: span + 1.4 });
  // ticket booths each side and the oval plaza inside with its fountain
  for (const z of [gz - 13, gz + 13]) { M.G.box('cream', gx - 6, M.g(gx - 6, z) + 1.6, z, 6, 3.6, 4); M.G.box('busRed', gx - 6, M.g(gx - 6, z) + 3.6, z, 6.8, 0.4, 4.8); }
  const show = new Fountain(3, 0.08);
  const fc: V2 = [415, 97], fy = M.g(fc[0], fc[1]);
  pool(M, ellipse(fc, 7, 4.5, 18), { rim: 'offwhite', water: 'water', lift: 0.35 });
  show.jet(fc[0], fy + 0.5, fc[1], 4.5, 1, 0);
  for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; show.jet(fc[0] + Math.cos(a) * 4.5, fy + 0.5, fc[1] + Math.sin(a) * 2.6, 2.2, 0.5, 1 + (k % 2)); }
  for (const z of [gz - 9, gz + 9]) C.grove.palm(gx - 2, z, 9.5);
  taken.push(rect(gx - 9, gz - 16, gx + 4, gz + 16), ellipse(fc, 8, 6, 10));
  notes.push('The gate on the ECR (form illustrated, the real gate was not seen): two round towers with red conical roofs, an arched blue lintel with MGM DIZZEE WORLD in lit letters on both faces, ticket booths, palms, and the oval fountain on the entrance plaza.');
  return { show, gap: [q.p, span / 2 + 4.5] };
}
