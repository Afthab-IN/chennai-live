// VGP Universal Kingdom (OSM way 35458852), Injambakkam on the East Coast Road: the VGP group's park, small rides from
// the 1970s beside VGP Golden Beach and a full amusement park from 1997, about 44 acres (Wikipedia). The OSM outline
// takes in the whole VGP estate between the ECR and the beach: the Golden Beach resort's halls, lawns and cottages in
// the north, the amusement park in the middle, the Snow Kingdom (Tamil Nadu's first snow park) by the car park, and
// the water park (Aqua Kingdom, eleven attractions) in the south-east corner. Open in November 2026: the site sells
// a Fun Pass for 22 rides, the water park and a pet zoo.
//
// MAPPED (read from the record at build time): the outline w35458852 (the compound wall; the gate on the ECR); the
//   Snow Kingdom w371689024 (10.7 m) and the hall w371689025; the water park's fan-shaped wave pool w371689023 (its
//   water drawn here, since the tiles do not draw pools); every satellite footprint the tiles leave to the model
//   (206), on its footprint at its 2.5D height, its roof colour read from the imagery (table below); footprints that
//   are trees in the imagery (code g) are planted as trees; lamps along the mapped service roads.
// TRACED (Google satellite imagery 2025-2026, Esri World Imagery; Google Maps labels "VGP Universal Kingdom", "Snow
//   Kingdom", "Food Court 1 VGP", "Top Gun", "VGP Panneer Mahal"): the gate plaza on the ECR; the giant wheel (a line
//   of cabins in Google's view, a wheel face in Esri's) with its face east-west; the round rides, the tents and the
//   white family coaster; the two ornamental pavilions; the two blocks of small tents; the rest of the Snow Kingdom's
//   roof beyond the mapped part; the water park's lazy river round its central pool, the slide tower and helices, the
//   striped racer, the yellow and black tube slides and their pool.
// FROM REFERENCES: the ride list (Roller Coaster, Giant Wheel with a sea view, Pirate Ship, Super Trooper, Flying
//   Tiger, Power Surge, Toy Train), the water park (wave pool, lazy river, Typhoon Tunnel, family raft), the Snow
//   Kingdom at minus 5 degrees, the statue man at the gate (a live performer, so not built) (vgpuniversalkingdom.in,
//   Wikipedia, Chennai Tourism, ticket guides 2025).
// ILLUSTRATED (not verified): which round ride is which; the wheel's size (30 m read from the imagery) and every ride
//   height; ride colours beyond the imagery; the gate's form and the VGP UNIVERSAL KINGDOM letters on it (the real
//   board was not seen); the pavilions' tiered roofs. Not found in the imagery: the pirate ship and the VGP 2000
//   Millennium Tower, so they are not built.
// Sources: OSM; Google Open Buildings 2.5D; Google satellite imagery and Maps labels; Esri World Imagery;
//   vgpuniversalkingdom.in (2026); Wikipedia; Chennai Tourism; ticket guides (Plumint, 2025).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, type V3, centreOf } from './_campus';
import { medSite } from './_medcampus';
import { ellipse, mass, rect, sign, PRESETS } from './_modern';
import { boundary } from './_univ';
import { inside } from './_airport';
import { lampPost, pool } from './_zoo';
import { flatGeo, lampsAlong, Fountain } from './_leisure';
import {
  Track, Wheel, booster, nearestOnRing, codeTable, coaster, lagoon, material, nearAny, parkHouse, playStructure, racer, slideTower,
  slideTube, spinner, spiral, tent, waveSwinger,
} from './_rides';

const ID = { SNOW: 'w371689024', HALL: 'w371689025', WAVE: 'w371689023' };

// tree crowns read from the imagery (dark, lumpy green): x, z, crown radius
const TREES = '-199,18,5.3;-102,66,5.3;-41,269,5.3;147,-34,5.2;-133,34,5.2;-212,-95,5.1;-167,-185,5.1;133,-151,5.1;-280,-54,5.1;-285,-35,5.1;-143,80,5.1;68,202,5.1;-248,-185,5;-158,-140,5;184,-41,5;-239,58,5;56,225,5;-239,-95,4.9;-230,-167,4.9;-185,-68,4.9;-176,-86,4.9;-167,-149,4.9;85,-158,4.9;175,-95,4.9;179,-156,4.9;-95,-140,4.9;67,-68,4.9;-40,-87,4.9;164,-82,4.9;159,-35,4.9;-204,-14,4.9;31,4,4.9;67,4,4.9;-284,66,4.9;-275,76,4.9;-203,39,4.9;-194,39,4.9;112,40,4.9;-14,40,4.9;116,64,4.9;85,94,4.9;101,-194,4.8;-266,-140,4.8;-266,-95,4.8;-266,-77,4.8;-239,-158,4.8;-240,-149,4.8;-239,-87,4.8;157,-122,4.8;76,-68,4.8;76,-60,4.8;94,-77,4.8;-113,-32,4.8;-33,-5,4.8;-230,40,4.8;-230,57,4.8;-221,12,4.8;-185,31,4.8;-185,40,4.8;-158,40,4.8;120,163,4.8;-266,-68,4.7;-257,-167,4.7;-248,-167,4.7;-248,-131,4.7;-239,-168,4.7;-239,-140,4.7;-230,-158,4.7;-222,-86,4.7;-203,-77,4.7;-194,-158,4.7;152,-180,4.7;76,-149,4.7;157,-114,4.7;-230,-14,4.7;-104,130,4.7;-266,-149,4.6;-266,-86,4.6;-258,-122,4.6;-257,-77,4.6;-248,-123,4.6;-249,-69,4.6;-239,-186,4.6;-240,-113,4.6;-239,-68,4.6;-231,-185,4.6;-230,-131,4.6;-221,-167,4.6;-284,-186,4.6;-87,-131,4.6;113,-150,4.6;76,-123,4.6;103,-131,4.6;-49,-135,4.6;-169,-114,4.6;-104,-50,4.6;129,-68,4.6;199,-61,4.6;-104,-33,4.6;-77,13,4.6;-68,13,4.6;-59,-5,4.6;-41,-5,4.6;-31,-23,4.6;57,-32,4.6;-253,-34,4.6;-149,-14,4.6;-95,-5,4.6;-275,67,4.6;-266,67,4.6;-177,58,4.6;-158,3,4.6;-14,-5,4.6;67,139,4.6;206,216,4.6;-5,247,4.6;-158,-204,4.5;48,-192,4.5;-266,-113,4.5;-248,-78,4.5;-239,-105,4.5;-186,-149,4.5;-158,-148,4.5;75,-176,4.5;76,-168,4.5;-177,-160,4.5;48,-150,4.5;175,-59,4.5;184,-51,4.5;193,-40,4.5;67,-77,4.5;75,-41,4.5;85,-68,4.5;94,-95,4.5;-131,-140,4.5;-59,-95,4.5;41,-73,4.5;-298,-70,4.5;-46,-70,4.5;-114,-23,4.5;-230,-23,4.5;-68,4,4.5;94,-14,4.5;-284,76,4.5;-257,76,4.5;139,30,4.5;-230,-203,4.4;-248,-113,4.4;-231,-95,4.4;-230,-87,4.4;-195,-77,4.4;-176,-95,4.4;-23,-186,4.4;76,-159,4.4;139,-122,4.4;166,-114,4.4;202,-41,4.4;-86,-122,4.4;-122,-131,4.4;-287,-137,4.4;-77,-86,4.4;-112,-50,4.4;-104,-59,4.4;164,-70,4.4;-122,-32,4.4;-77,-50,4.4;-68,31,4.4;-50,-5,4.4;-40,4,4.4;-14,-41,4.4;40,-5,4.4;58,4,4.4;-248,67,4.4;-212,57,4.4;-186,57,4.4;-158,21,4.4;-139,130,4.4;43,199,4.4;31,225,4.4;-257,-114,4.3;-221,-95,4.3;-194,-69,4.3;-185,-76,4.3;84,-149,4.3;-122,-150,4.3;85,-60,4.3;93,-59,4.3;102,-68,4.3;112,-113,4.3;-293,-105,4.3';
// roof colour per building, read from the imagery (r red tile, t terracotta, w white, c concrete, d dark sheet,
// b blue sheet, p maroon tile, s sand, g a tree)
const CODES = 'w371689024:c,w371689025:d,o972a9d94-3b83-4f:c,ode1ae7be-bb5a-4c:c,od10824b9-982a-4f:c,ob9e09c7e-2191-4c:c,o71e7201d-a48e-45:c,o575f9abd-f8c2-40:c,ob8d73d8b-9f52-4c:d,o7a2e4f73-2aa0-42:d,oc6455059-2482-49:c,oe49d497b-7f0d-4e:d,ob6791b7f-99c9-49:c,ob920d5e0-eff1-4b:g,oc846b8d3-6e65-40:c,of69b4e5b-c02f-4e:d,oa1d655cf-8162-41:d,o779baf6d-b9a1-42:g,odad80745-c97f-4e:c,o02733101-5935-4e:c,o5a90bfb1-b80d-42:c,ocd4e7169-402f-42:c,o3aff3461-6733-42:g,ob8e4df3a-f453-4b:b,o70f1347a-e36d-4b:d,o1551e8bf-4146-48:c,o7648526e-5b91-46:c,o8ec38072-2a20-47:c,o3d385f18-aaa1-41:c,oa9946df2-b01d-4a:p,o402677c6-3ba1-4f:c,od65cbad8-4269-48:b,o52610f75-a533-49:d,o3c58c8db-0665-45:c,off4435ce-62a5-4e:d,o449d771e-edb7-4d:d,ob5056aa1-d5a8-48:p,ob98932aa-71b2-43:d,oc0f36e62-0106-42:b,o9f70b372-14a0-4a:t,o78d1d5b7-2eaa-4e:c,oc91b85e8-f131-49:c,o5d8162ea-41ac-4e:p,o01d261cd-2423-49:c,oe9785f7a-8e5b-4d:g,o039777df-f747-47:c,o061a00e8-0a7a-48:d,o77292d40-407f-4a:d,o04e8109c-d646-4d:d,of6b598f9-8fde-4e:c,oa7aa7e1c-b2a0-4f:c,o19367073-5bcf-42:g,oebb172f8-ec0d-4e:d,od9fa8b28-5486-4f:d,oe935a65b-94f4-42:c,ob23a5b17-4d5b-4e:p,o41638754-8b27-49:c,od4c6899b-2149-42:c,obbd2764e-2616-43:d,o7c780b1b-17e5-4c:d,o15d89f0b-aaea-42:c,od5948903-777d-4b:g,o74c1c6e0-2ed3-47:g,oea934f0a-05fc-4d:t,o6afcfd77-1a3e-48:d,oda67114f-44c9-49:c,o23659334-5b28-41:d,o8bcac329-a8ef-46:d,o3d32c3a0-f168-42:g,o6fd8c84c-5df0-4a:b,oe32613dc-435c-46:g,o76829e6d-c12c-4f:c,od803f935-a8a8-4b:b,oc2ce451d-b8f2-44:g,o31952478-bae5-48:c,o1df3a5fc-dfae-4c:c,o5779e122-1497-4d:d,o32a474b3-07ca-4b:b,o36b406fc-c672-48:b,oc96780b6-f193-4b:c,o4e2f0d5f-6251-4e:d,o5e31b7f6-3d26-40:c,o31244f07-2c30-48:g,oc5a2e801-7971-4e:d,obfd84ad1-7737-4c:d,o48ddf71f-f6b7-46:d,o33124eb4-8c35-4a:c,oa0ba757d-cb1d-42:b,oa1332b30-55a4-41:c,o0fe94e8e-ce1c-4d:c,o71c418fa-2fef-46:b,o197a9ac3-1eaa-45:c,oaed96b91-bd31-43:d,o22f4d0ca-5749-4b:t,o941fadb3-e260-40:d,o12ebb7b5-484a-41:b,o2a81406b-581f-49:c,o47cf1a95-06d8-4e:c,oc29611c0-fa83-44:c,o91e4a581-98a9-4f:c,o9a377454-e63a-46:c,o496f946b-55ad-4c:t,od6bb4859-5baa-46:c,o9365ddee-bc38-4b:c,o87eeb1e9-4544-47:c,o56557523-af21-40:c,odb9c09f3-d724-4d:c,o0e7d75a5-5913-4c:b,o4596ea07-5867-44:d,od9578280-40a3-46:c,o3348ac6f-e35c-44:b,o5e54e00e-846b-44:g,o8a3ad077-4095-4d:d,oc62bb26d-5ae7-40:b,o55b784e6-de44-43:c,o722c0d06-62c4-43:c,o3b93e176-bb05-42:t,obe2e1162-96f0-43:c,o1e93aa0a-5eb6-41:d,o51d893e6-338e-46:c,o4e1d02e8-8d2d-46:d,o676ee7f3-19b6-46:g,of7246308-dbbe-46:c,o77f75697-7537-4b:b,ofa3574e3-fe16-4c:d,off3fddae-5658-40:b,o62f841cb-e916-42:c,ob3c9361f-82be-4d:c,ob602c887-54f7-46:c,o536e473c-6808-4f:t,o890c9537-ed11-4b:c,od0ca3c3e-f3a9-4f:c,obaa05126-97bd-41:p,o5076e1a6-875e-4f:d,o9bd484fe-4f52-45:d,ob3168ad8-9d7f-49:c,o39f0f566-e14b-47:d,oa368a945-1ab6-47:c,oe2a650b6-7e21-49:c,o3cb0f739-8278-49:d,o86783d97-ee10-4e:c,o77703616-7d4d-4a:t,o29d8e0f9-efc4-49:c,oef0dcff0-2e1a-49:d,oa5b8a8bb-6a56-49:d,o52a72ec2-a1dc-4d:c,o13d83b29-9717-49:c,o34094f33-6a7f-4a:d,ob7fecf3c-024e-48:g,o21388b18-e10c-4b:c,o0ecc2988-897a-47:c,o7b31777c-4d76-4c:c,ob97949a8-2c65-4b:d,o8aa28d7b-d8e3-4e:c,o9d5eed5f-9bfc-4c:d,oc4efcb98-802f-4e:c,o3027a6aa-4f5a-42:d,o16a6fd2e-fd52-47:c,od117a223-7448-4f:t,od684dbb8-596c-4c:c,odc00ade7-53c7-41:c,o1912a313-8145-49:c,obd2e3391-a9b7-4d:c,o533dc035-df51-4a:c,o2825ccd0-d5d1-4e:c,of2f96c6d-36b9-49:c,o94487292-13a2-4d:c,od18c244b-aa7e-42:c,o27ca399e-f1cc-4a:d,o630df0f9-3d09-4a:d,oa451f883-9175-4c:c,o842fb7cc-081b-42:c,oe1d29202-3b9c-44:d,o566cc09b-cd3f-46:c,o611e1abc-ae16-4e:c,of944cf89-4540-4f:c,odb5f6059-3be2-4c:b,of745c782-5014-49:d,o057a7a28-32dc-48:c,oc907594b-6e27-43:c,o1e88fa6c-154f-4d:r,o4c6338db-5aae-4d:r,ofd7edab6-96f2-47:c,o9f2f20a7-b817-4c:d,o19d13b93-4a3e-4b:c,oe8e1e94a-0386-49:d,odb64e630-6cb1-4e:s,o9c8742ab-bba2-41:c,oaeafe713-524e-43:c,o246b8510-674f-4f:d,o9ce5f853-143c-46:c,o239da540-3aca-49:c,o3cee6767-04b6-48:c,o2e5dbb39-7359-44:c,o208ca1dc-4837-43:t,occ9965df-d2b1-42:d,o81f635f8-a17e-4c:c,o37df29a2-a635-49:c,o2d84ae9d-a757-42:d,od4668078-2871-4a:d,o591553eb-65e5-48:c,o78d9cc51-606a-4d:d,o6368fdd8-405d-4f:d,od3c7ccf6-96d0-4d:b,o16e9a323-83a2-4b:d,o57bfe48c-e9a5-49:c';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1997);
  const { group, C, M } = S;
  const notes: string[] = [];
  const site = S.site;
  const g = (x: number, z: number) => M.g(x, z);
  const taken: V2[][] = [];
  const kitMat = (m: MKey) => material(M.kit, m);
  const anims: ((t: number, n: number) => void)[] = [];
  const codes = codeTable(CODES);
  const rides: [V2, number][] = [];
  const ride = (c: V2, r: number) => { rides.push([c, r]); taken.push(ellipse(c, r, r, 12)); };

  // ================================================================ the rides
  const wheel = new Wheel(M, [-60, 82], 0, { R: 15, hub: 17.5, n: 18, legs: 'A', rim: 'white', spoke: 'steel', leg: 'paintBlue',
    cabin: ['busRed', 'paintYellow', 'paintBlue', 'paintGreen', 'paintOrange'], lit: 'paintCyan@1', rpm: 1.2 });
  ride([-60, 82], 10);
  waveSwinger(M, [-32, 88], { h: 9, R: 6, n: 20, canopy: ['white', 'paintBlue'], seat: 'paintYellow', lit: 'sign' });
  ride([-32, 88], 9);
  spinner(M, [-80, 82], { r: 6, n: 8, car: 'box', cars: ['paintPink', 'busRed', 'white'], hub: 'paintPink', base: 'concrete', tilt: 0.12, canopy: null, lit: 'sign' });
  ride([-80, 82], 9);
  spinner(M, [0, 112], { r: 6.5, n: 8, car: 'cup', cars: ['busRed', 'paintYellow', 'busRed', 'white'], hub: 'busRed', base: 'roofRed', canopy: null });
  ride([0, 112], 9);
  waveSwinger(M, [49, 150], { h: 9.5, R: 7.5, n: 24, canopy: ['busRed', 'paintYellow', 'paintBlue'], seat: 'paintGreen', lit: 'sign' });
  ride([49, 150], 11);
  booster(M, [8, 70], 0.4, { mast: 12, arm: 19, angle: 0.25, mat: 'steel', arm2: 'busRed', gond: 'paintYellow', lit: 'sign' });
  ride([8, 70], 10);
  for (const [c, r, m] of [[[-17, 116], 7, 'membrane'], [[0, 156], 8, 'white']] as [V2, number, MKey][]) { tent(M, c, r, 3.6, { roof: m, sides: 12, rise: r * 0.6, walls: 'cream' }); ride(c, r + 1); }
  // the round fountain on the lawn by the food court
  const show = new Fountain(2, 0.08);
  {
    const c: V2 = [-48, 108], y = g(c[0], c[1]);
    pool(M, ellipse(c, 6.5, 6.5, 18), { rim: 'offwhite', water: 'water', lift: 0.35 });
    M.G.post('offwhite', c[0], c[1], y + 0.3, y + 1.6, 1.4, 1.0, 10);
    show.jet(c[0], y + 1.6, c[1], 3.5, 1, 0);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; show.jet(c[0] + Math.cos(a) * 4.5, y + 0.5, c[1] + Math.sin(a) * 4.5, 2, 0.45, 1); }
    ride(c, 7.5);
  }
  // the white family coaster
  {
    const P = (x: number, h: number, z: number): V3 => [x, g(x, z) + h, z];
    const T = new Track(P(22, 1.6, 132), [1, 0], 3);
    T.run([P(31, 1.8, 133), P(39, 2.4, 132)], 2.5);
    T.line(P(40, 10, 119), 2.5);
    T.run([P(37, 9.6, 114.5), P(29, 9.2, 115), P(24.5, 8.2, 118.5), P(29, 7.2, 121.5), P(37.5, 6.2, 123.5), P(37, 4.8, 127.5), P(29, 3.8, 127), P(23.5, 2.8, 129.5), P(21.5, 1.8, 131.5)], 2);
    coaster(M, T.frames(), { style: 'sitdown', rail: 'white', spine: 'offwhite', support: 'offwhite', g, every: 5, minH: 1.5, trains: [3], cars: 3, car: 'busRed', seat: 'black' });
    ride([32, 124], 0);
    taken.push(rect(19, 111, 44, 137));
  }
  // the two ornamental pavilions (tiered red roofs over ochre walls)
  for (const [c, r] of [[[53, 70], 8], [[80, 114], 8.5]] as [V2, number][]) { pavilion(S, c, r); ride(c, r + 1); }
  // the two blocks of small tents
  const hip = M.custom('vgp:tent', 'white', () => flatGeo(new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0)));
  const wall = M.unit('box', 'cream');
  let ntent = 0;
  for (const [x0, z0, nx, nz] of [[-55, 12, 6, 5], [-52, 36, 7, 6]] as [number, number, number, number][]) {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = x0 + i * 3.6, z = z0 + j * 3.6, y = g(x, z);
      M.put(wall, x, y - 0.4, z, 0, 2.4, 2.2, 2.4);
      M.put(hip, x, y + 1.8, z, 0, 3.2, 1.6, 3.2);
      ntent++;
    }
    taken.push(rect(x0 - 2, z0 - 2, x0 + nx * 3.6, z0 + nz * 3.6));
  }
  notes.push(`The rides at their traced places (identities illustrated): the giant wheel with its face east-west, two wave swingers, three spinning rides, the Top Gun arm ride, two tents, the white family coaster, the round fountain by the food court, two ornamental pavilions and ${ntent} small tents in two blocks.`);

  // ================================================================ the Snow Kingdom: the mapped part and the rest of its roof
  {
    const ext: V2[][] = [rect(-205, 105, -150, 134), rect(-168, 86, -150, 105)];
    for (const r of ext) { mass(M, r, M.under(r).hi, M.under(r).hi + 11, { facade: { kind: 'blank', wall: 'offwhite', floor: 5.5, band: 0.6 }, parapet: 0.8, roof: 'concrete' }); taken.push(r); }
    sign(M, 'SNOW KINGDOM', { at: [-178, 134.4], y: M.under(ext[0]).hi + 7.5, n: [0, 1], h: 1.6, mat: 'paintBlue@0.9', maxW: 30 });
    notes.push('The Snow Kingdom: the mapped block w371689024 at its 10.7 m and the rest of its roof traced from the imagery at 11 m; its name on the south face is illustrated (the real sign was not seen).');
  }

  // ================================================================ the water park
  waterPark(S, taken, notes);

  // ================================================================ the gate on the ECR
  const gate = entrance(S, taken, notes);

  // ================================================================ every mapped building and footprint
  let nb = 0, nt = 0, nr = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    const ring = b.ring!, h = S.hOf(b, 4), c = centreOf(ring), code = codes.get(b.id) ?? 'c';
    if (code === 'g') { C.grove.tree(c[0], c[1], 3.5, 9); nt++; continue; }
    if (rides.some(([p, r]) => r > 0 && Math.hypot(c[0] - p[0], c[1] - p[1]) < r * 0.8)) { nr++; continue; }
    nb++;
    if (b.id === ID.SNOW) { mass(M, ring, M.under(ring).hi, M.under(ring).hi + h, { facade: { kind: 'blank', wall: 'white', floor: 5.4, band: 0.6 }, parapet: 0.8, roof: 'white' }); continue; }
    if (b.id === ID.HALL) { mass(M, ring, M.under(ring).hi, M.under(ring).hi + h, { facade: { ...PRESETS.punchedOffice, wall: 'cream' }, parapet: 0.8, roof: 'darkSteel' }); continue; }
    parkHouse(M, ring, h, code);
  }
  notes.push(`${nb} mapped buildings and footprints on their outlines at their 2.5D heights, roofed in the colours the imagery shows; ${nt} footprints that the imagery shows as trees are planted as trees, and ${nr} that are ride canopies or bases are built as the rides.`);
  for (const [c, r] of rides) if (r > 3) for (const a of [0.6, 3.7]) lampPost(M, c[0] + Math.cos(a) * (r + 1.5), c[1] + Math.sin(a) * (r + 1.5), 4.5, 'darkSteel');

  // ================================================================ the compound wall and lamps
  const roads = S.kit.features(lm, (f) => f.k === 'road' && !!f.l);
  const gaps: [V2, number][] = [gate];
  for (const f of roads) {
    const l = f.line!;
    for (let i = 0; i + 1 < l.length; i++) if (inside(l[i], site) !== inside(l[i + 1], site)) gaps.push([[(l[i][0] + l[i + 1][0]) / 2, (l[i][1] + l[i + 1][1]) / 2], 7]);
  }
  boundary(M, [...site, site[0]], 2.4, { mat: 'cream', cop: 'stone', t: 0.3, gaps, step: 30 });
  const lines = roads.map((f) => f.line!.filter((p) => inside(p, site))).filter((l) => l.length >= 2);
  const nl = lampsAlong(M, lines, { step: 30, off: 3.5, head: 'globe', h: 4.5, post: 'darkSteel', avoid: (p) => nearAny(p, taken, 1.5) });
  notes.push(`The compound wall along the outline (gaps where the roads cross it) and ${nl} lamps along the mapped service roads. The estate's many trees are the city's (a tree cover is asked for in the report).`);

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
  notes.unshift('VGP Universal Kingdom on the ECR: the gate plaza on the highway, the giant wheel and the round rides among the trees, the white family coaster, the Snow Kingdom, the water park in the south-east corner, and every building of the VGP estate inside the outline.');
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); for (const a of anims) a(t, k); } };
}

type Site = ReturnType<typeof medSite>;

/** An ornamental pavilion: an octagonal ochre drum with arched openings and two tiers of red roofs with a finial. */
function pavilion(S: Site, c: V2, r: number) {
  const M = S.M, y = M.g(c[0], c[1]);
  M.G.post('stone', c[0], c[1], y - 0.6, y + 0.6, r + 1.2, r + 1.4, 8);
  M.G.post('ochre', c[0], c[1], y + 0.6, y + 5, r, r, 8);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; M.G.box('darkGlass', c[0] + Math.cos(a) * r * 0.93, y + 2.4, c[1] + Math.sin(a) * r * 0.93, 0.2, 2.6, 1.6, -a); }
  M.G.post('roofRed', c[0], c[1], y + 5, y + 7, r + 1.6, r * 0.55, 8);
  M.G.post('ochre', c[0], c[1], y + 7, y + 8.6, r * 0.5, r * 0.5, 8);
  M.G.post('roofRed', c[0], c[1], y + 8.6, y + 11, r * 0.75, 0.2, 8);
  M.G.post('gold', c[0], c[1], y + 10.8, y + 12.2, 0.18, 0.04, 6);
}

/** The water park: the mapped wave pool, the lazy river round the central pool, slides, the striped racer. */
function waterPark(S: Site, taken: V2[][], notes: string[]) {
  const M = S.M, g = (x: number, z: number) => M.g(x, z);
  const wave = S.byId(ID.WAVE)?.ring;
  if (wave && wave.length >= 3) { pool(M, wave, { rim: 'offwhite', water: 'water', lift: 0.3, rimW: 0.7 }); taken.push(wave); }
  // the lazy river: a channel between two ellipses, its water level, kerbs both sides
  const outer = ellipse([222, 162], 34, 48, 36), inner = ellipse([222, 160], 26, 39, 36);
  let hi = -Infinity, lo = Infinity;
  for (const [x, z] of outer) { hi = Math.max(hi, g(x, z)); lo = Math.min(lo, g(x, z)); }
  const wy = hi + 0.3;
  for (let i = 0; i < outer.length; i++) {
    const a = outer[i], b = outer[(i + 1) % outer.length], p = inner[i], q = inner[(i + 1) % inner.length];
    M.G.quad('water', [a[0], wy, a[1]], [b[0], wy, b[1]], [q[0], wy, q[1]], [p[0], wy, p[1]], [0, 1, 0]);
  }
  M.G.walls('offwhite', outer, lo - 0.6, wy + 0.25);
  M.G.walls('offwhite', inner, lo - 0.6, wy + 0.25);
  M.G.cap('sand', inner, wy + 0.25, 1);
  // the central pool on the island with its play structure
  pool(M, ellipse([220, 146], 18, 15, 24), { rim: 'offwhite', water: 'water', lift: 0.6 });
  playStructure(M, [216, 145], 6, { mats: ['white', 'paintBlue', 'paintYellow'], yaw: 0.3 });
  taken.push(outer);
  // the slide tower and its two helices at the south end, down into the river
  const tc: V2 = [215, 193], y = (h: number) => g(tc[0], tc[1]) + h;
  slideTower(M, tc, 6, 6, 12, { frame: 'paintBlue', deck: 'paintYellow', roof: 'paintBlue', levels: 3 });
  slideTube(M, [[213, y(12), 191], ...spiral([207, 187], 4.6, y(11.5), y(3), 1.5, 0, -1), [204, y(1), 181]], { r: 0.85, mats: ['white', 'paintPink'], band: 2 });
  slideTube(M, [[217, y(12), 191], ...spiral([223, 187], 4.6, y(11.5), y(3), 1.5, Math.PI, 1), [227, y(1), 180]], { r: 0.85, mats: ['white', 'paintBlue'], band: 2 });
  // the yellow and black striped racer down the east side
  racer(M, [240, g(240, 204) + 9, 204], [240, 140], 2, { lane: 1.6, mats: ['paintYellow', 'black'], humps: 3 });
  M.G.box('paintBlue', 240, g(240, 206) + 4.5, 206, 5, 9, 4);
  // the yellow and black tube slides from their red-roofed tower into the pool south of them
  const t2: V2 = [133, 89], y2 = (h: number) => g(t2[0], t2[1]) + h;
  slideTower(M, t2, 7, 7, 13, { frame: 'paintBlue', deck: 'paintYellow', roof: 'roofRed', levels: 3 });
  for (const [c, r, a0, mats] of [[[148, 95], 6, Math.PI, ['paintYellow', 'black']], [[161, 99], 6, Math.PI, ['black', 'paintYellow']], [[153, 105], 5, Math.PI * 0.8, ['paintYellow', 'black']]] as [V2, number, number, MKey[]][]) {
    slideTube(M, [[136, y2(13), 90], ...spiral(c, r, y2(12), y2(3), 1.3, a0, 1), [c[0] + 8, y2(1), c[1] + 10]], { r: 0.9, mats, band: 2 });
  }
  const p2: V2[] = [[165, 95], [198, 97], [197, 119], [166, 117]];
  pool(M, p2, { rim: 'offwhite', water: 'water', lift: 0.3 });
  taken.push(p2, rect(125, 80, 170, 112));
  lagoon(M, ellipse([180, 205], 10, 6, 16), { floor: 'paintCyan', h: 0.3 });
  notes.push('The water park (Aqua Kingdom): the mapped fan-shaped wave pool, the lazy river round the central pool and its play tower, the slide tower with two helices, the yellow and black striped racer, three yellow and black tube slides from a red-roofed tower into their pool (all but the wave pool traced).');
}

/** The gate on the ECR: a round plaza with a fountain, an arched gateway with the name, ticket booths. */
function entrance(S: Site, taken: V2[][], notes: string[]): [V2, number] {
  const { M, C } = S;
  const c: V2 = [-298, 20], y = M.g(c[0], c[1]);
  const q = nearestOnRing(S.site, [-318, 20]);
  // the round plaza with a raised centre and a statue plinth
  M.G.post('granite', c[0], c[1], y - 0.5, y + 0.25, 10, 10, 20);
  M.G.post('stone', c[0], c[1], y + 0.25, y + 1.2, 3.2, 3.6, 12);
  M.G.post('gold', c[0], c[1], y + 1.2, y + 4.2, 0.7, 0.5, 8);
  // the gateway on the outline's ECR edge, a metre and a half inside it
  const gx = q.p[0] - q.n[0] * 1.5, span = 12, gy = M.g(gx, c[1]);
  for (const s of [-1, 1]) {
    const z = c[1] + s * (span / 2 + 1.4);
    M.G.box('ochre', gx, gy + 4.5, z, 2.6, 10, 2.6);
    M.G.box('roofRed', gx, gy + 10, z, 3.2, 1, 3.2);
    M.G.post('gold', gx, z, gy + 10.5, gy + 12, 0.25, 0.05, 6);
  }
  M.G.box('ochre', gx, gy + 8.4, c[1], 1.6, 2.4, span + 2.8);
  for (const s of [-1, 1]) sign(M, 'VGP UNIVERSAL KINGDOM', { at: [gx + s * 0.82, c[1]], y: gy + 7.7, n: [s, 0], h: 1.1, mat: 'busRed@0.9', maxW: span + 2 });
  for (const z of [c[1] - 13, c[1] + 13]) { M.G.box('cream', gx + 5, M.g(gx + 5, z) + 1.5, z, 5, 3.4, 4); M.G.box('roofRed', gx + 5, M.g(gx + 5, z) + 3.4, z, 5.8, 0.4, 4.8); }
  for (const z of [c[1] - 8, c[1] + 8]) C.grove.palm(gx + 2, z, 9);
  taken.push(ellipse(c, 11, 11, 12), rect(gx - 3, c[1] - 16, gx + 8, c[1] + 16));
  // the round domed pavilion in the middle of the plaza: the satellite footprint o31952478, at its 9.2 m
  const f = S.byId('o31952478-bae5-48');
  if (f?.ring) {
    const fc = centreOf(f.ring), r = Math.sqrt(Math.abs(ringAreaOf(f.ring)) / Math.PI), h = S.hOf(f, 9), fy = M.g(fc[0], fc[1]);
    M.G.post('cream', fc[0], fc[1], fy - 0.6, fy + h - r * 0.7, r, r, 12);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; M.G.box('ochre', fc[0] + Math.cos(a) * (r + 0.2), fy + (h - r * 0.7) / 2, fc[1] + Math.sin(a) * (r + 0.2), 0.5, h - r * 0.7, 0.5, -a); }
    M.G.add('gold@0.4', new THREE.SphereGeometry(r * 0.95, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2).translate(fc[0], fy + h - r * 0.7, fc[1]));
    S.done.add(f.id);
  }
  notes.push('The gate on the ECR (form illustrated, the real gate was not seen): an ochre gateway with red caps and VGP UNIVERSAL KINGDOM in lit letters on both faces, ticket booths, palms, and the round plaza inside it with its domed pavilion on the satellite footprint o31952478.');
  return [q.p, span / 2 + 3.5];
}
function ringAreaOf(r: V2[]): number { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
