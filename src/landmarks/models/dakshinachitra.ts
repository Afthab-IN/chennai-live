// DakshinaChitra, Muttukadu (OSM relation r19819994, tagged as a theme park): the Madras Craft Foundation's living
// museum of the architecture and crafts of the southern states, on about 10 acres between the East Coast Road and the
// backwaters, opened on 14 December 1996 (thirty years old this month). Laurie Baker drew the master plan, each state a
// village of small streets; Benny Kuriakose carried it out and designed the reception centre, the craft shop, the
// galleries, the restaurant and the guest houses in exposed brick under tiled roofs. Houses bought in their villages
// were taken down under stapathis and rebuilt here as they stood: from Tamil Nadu a Chettinad merchant's house, an
// agraharam street, an agriculturist's house from Thanjavur district, a Kanchipuram silk weaver's house, potters' and
// basket weavers' houses and an Ayyanar shrine with its horses; from Kerala the Puthuppally Syrian Christian house,
// the Thiruvananthapuram and Mankavu (Kozhikode) Hindu houses and the Koothattukulam granary behind a padippura gate;
// from Karnataka the Aldur (Chikmagalur) Muslim trader's house and the Ilkal weavers' houses; from Andhra Pradesh and
// Telangana the Koyalagudem ikat weaver's house and the round chuttillu houses of Haripuram; and since October 2024 a
// Kodava ain mane of 1852.
//
// MAPPED (read from the record at build time): the site r19819994 and the roads at it (the access road w192303728 from
// the ECR, the road w1449601657 to the north, the East Coast Road w767936876); the footpaths w192303715, w192303717,
// w192303718, w192303721, w192303722, w192303729 (lamps along them, the craft bazaar's stalls); every OSM building on
// its footprint at its measured height: the Merchant's House r2591889 round its mapped courtyard, the reception centre
// r2591888 round its two mapped courtyards, the Syrian Christian House w192303731, the Hindu houses w192303710
// (Thiruvananthapuram) and w192303712 (Mankavu), the granary w364633877, the Agriculturist's House w192303676, the
// Chuttilu House w192303682, the Ikkat Weaver's House w192303714, the Activity Hall w192303675, the Artisans' Quarters
// w192303679, the Guest Houses w192303705 and w192303707, the restaurant w192303701, and every other building.
// IDENTIFIED from the official site map (dakshinachitra.net, drawn with south at the top): the agraharam row
// w192303693, the textile hall w192303697 and the Kanchipuram weaver's house w192303702 in the Tamil Nadu street, the
// potter's house w192303684, the reception centre's chain of halls (w192303690, w192303699, w192303703, w192303704)
// round the mandapam court, and the two Karnataka houses: OSM names w192303734 "Weaver's House" and w192303681
// "Chikmagalur Muslim House", but the map (and the 2.5D heights: the two-storey Aldur house is the taller one) puts the
// Chikmagalur house on w192303734 and the Ilkal weavers' houses on w192303681.
// TRACED: 75 Google footprints inside the site that the record leaves out (its own outline is in the OSM overlap test),
// built from their oriented rectangles in the building table as compass offsets from the Merchant's House, each
// replaced by the record's own outline as soon as the record carries it: among them the Kodava house o476b1ac2 (not on
// the older map; a two-storey house where the Kerala section ends), the Arts and Education building o91dde9e1 (library
// and Varija gallery), the Kalyana Mandapam pavilions o7af46ed4 and o4be95ed4, the basket weavers' huts, the craft
// bazaar's stalls and the amphitheatre's stage house. From the official map (as compass offsets): the amphitheatre,
// the Ayyanar shrine, the second (kitchen) chuttillu, the padippura gate on the Kerala path and the service gate.
// FROM PHOTOGRAPHS AND DESCRIPTIONS (dakshinachitra.net house pages; bennykuriakose.com; Wikimedia Commons 2006-2026;
// blogs 2013-2022): the merchant's house on its rubble terrace, two taller end blocks with arched shuttered windows and
// balustrades, a verandah of slender white columns under red tiles, white walls with maroon bands, a court of slender
// cream pillars under tiles sloping inwards; the agraharam's white two-storey houses with thinnais on red-brown turned
// posts under red tiles; the Kerala houses' white walls, laterite and rubble plinths, steep tiled roofs with small
// gables, dark posts and shutters, the Mankavu house's two roof levels and wrap-round verandah, the cross over the
// Syrian Christian house's granary door; the Aldur house's ochre wings, white stucco, dark turned pillars, white
// balustrade and wooden upper verandah under tiled roofs at two levels; the Ilkal houses' dark rubble walls, dressed
// corner stones, flat roofs with thick stone edges, green shutters and the neem in the stone-paved court; the ikat
// house's white walls, country tiles on exposed rafters, blue doors and shutters on a stone platform; the chuttillu's
// whitewashed cob and steep grey palm thatch down to the eaves with a pot on top; Kuriakose's exposed brick, round
// arches, granite and tiles, the courtyard lawns with a frangipani, terracotta elephants at the entrance (2013); the
// Ayyanar shrine's white cell with red bands on a striped plinth, terracotta guardians, whitewashed elephants and a
// horse; the amphitheatre's round stage and seven brick tiers; the bazaar's cloth awnings and lantern posts. Night: the
// museum closes at 6 pm (7 pm at weekends), so only path lamps, the gate and a few staff and guest-house windows light.
// ILLUSTRATED: storey heights and roof pitches; which side each house faces (from the map's paths); the courts of the
// houses whose outlines have none; the Kodava house's form (not found); the name board at the gate (its wording is the
// museum's name, its form and colours are not verified); the trees (the tiles plant none here); the stalls; every
// plain building's roof.
// Sources: dakshinachitra.net (visit page and map, house pages); bennykuriakose.com (reception, restaurant, guest
// houses, Puthuppally and Koothattukulam houses, 2021); Wikipedia "DakshinaChitra"; The Hindu, DT Next (November 2026,
// thirty years); Star of Mysore (October 2024, the Kodava house); Wikimedia Commons; pickpackgo (2015), casualwalker
// (2022), traveldreams (2019); OSM; Google Open Buildings 2.5D.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, type V3, at, axes, centreOf, ringArea, ringEdges, seat, warm } from './_campus';
import { medSite, signText } from './_medcampus';
import { boundary } from './_univ';
import { roadEntry } from './_hospital';
import { hipRect, oldBlock, pyramid, tiledRoof } from './_colleges';
import { zooHouse, lineDist, pointAlong, lineLength } from './_zoo';
import { amphitheatre, lampsAlong } from './_leisure';
import { inside } from './_airport';
import { capHoles, wallsIn } from './_modern';
import { type Rect, coneThatch, courtRoof, elephantFig, guardFig, horseFig, keralaRoof, leanTo, openings, platform, posts, stripes, thatchRoof } from './_vernacular';

const ID = {
  MERCHANT: 'r2591889', RECEPTION: 'r2591888', AGRAHARAM: 'w192303693', TEXTILE: 'w192303697', SILK: 'w192303702', AGRI: 'w192303676',
  POTTER: 'w192303684', ALDUR: 'w192303734', ILKAL: 'w192303681', IKKAT: 'w192303714', CHUTTILLU: 'w192303682', SYRIAN: 'w192303731',
  GRANARY: 'w364633877', TRIVANDRUM: 'w192303710', MANKAVU: 'w192303712', ACTIVITY: 'w192303675', ARTISANS: 'w192303679',
  GUEST: ['w192303705', 'w192303707'], RESTAURANT: 'w192303701', COMPLEX: ['w192303703', 'w192303704', 'w192303699', 'w192303690', 'w192303687'],
  KODAVA: 'o476b1ac2-53dd-48', ARTS: 'o91dde9e1-0e83-4f', MANDAPAM: ['o7af46ed4-2d1a-49', 'o4be95ed4-c97a-43'],
  BASKET: ['o1a51539c-afcb-47', 'o2876975a-8b7e-42'], STAGE: 'o4c2c1c7b-7399-48', GATEHUT: 'o759a7ba2-4364-4f',
  ACCESS: 'w192303728', NORTH_ROAD: 'w1449601657', KERALA_PATH: 'w192303722',
  PATHS: ['w192303715', 'w192303729', 'w192303721', 'w192303722', 'w192303717', 'w192303718'], SPINE: 'w192303715',
};
/** From the official map, as [east, north] metres from the Merchant's House (its corners' mean) */
const AMPHI: [number, number] = [-53.9, 22.4];
const AYYANAR: [number, number] = [-53.0, -31.3];
const PADIPPURA: [number, number] = [30.8, -14.5];
const SERVICE_GATE: [number, number] = [89.5, 64.3];
/** the second (kitchen) chuttillu, from the main one's centre */
const KITCHEN: [number, number] = [-2, 11.3];
/**
 * Google footprints inside the site that the record leaves out: [id, east, north (m from the Merchant's House), length,
 * width, long-axis bearing (degrees from east towards north), measured height] from the building table.
 */
const TRACED: [string, number, number, number, number, number, number][] = [
  ['of80617ba-1320-41', -278.2, 39.6, 49.0, 14.4, 90, 6.0], ['o91dde9e1-0e83-4f', -159.3, -57.4, 25.1, 19.3, 5, 8.3], ['o476b1ac2-53dd-48', 79.1, 8.9, 14.3, 14.2, -96, 7.8],
  ['o675f2993-4574-42', -278.0, -70.6, 14.3, 13.1, -177, 6.6], ['ocff2b350-7226-4f', -176.8, 29.7, 18.9, 7.7, 6, 8.2], ['o1f9b4e12-f658-4e', -267.8, -48.1, 14.8, 8.6, 94, 8.7],
  ['oedfab372-931e-45', -160.6, 95.2, 16.8, 8.2, 175, 2.5], ['ob9128e5e-8277-45', -177.6, -87.5, 13.5, 7.9, -180, 8.1], ['o99b932e4-7d49-40', -47.9, -45.4, 13.6, 7.1, 8, 4.9],
  ['o0b5ce04f-764f-4a', -76.4, -29.9, 13.4, 7.0, -166, 4.0], ['odf133445-c295-49', -190.5, 147.0, 9.6, 9.3, -8, 2.7], ['o7ce3f7b1-705c-4a', -100.4, 77.2, 9.9, 7.5, 84, 4.6],
  ['o6c7c81d4-5bc2-49', -11.7, -47.4, 9.7, 7.7, -155, 4.4], ['o5d64b6b9-1b28-43', -265.1, -58.1, 12.5, 5.6, 4, 5.8], ['o388135f8-3539-48', -144.4, 125.0, 9.3, 6.8, -98, 3.5],
  ['o4df9664e-9413-44', -181.2, 123.9, 11.6, 5.3, -98, 4.0], ['o0c9a7f02-14b0-41', -113.8, 84.3, 8.4, 7.4, 173, 3.0], ['obddd5717-ca4d-40', -192.8, 138.5, 8.2, 7.4, 82, 3.8],
  ['o38d60d12-af46-45', -184.6, 105.1, 8.7, 8.3, 175, 3.4], ['od098682c-006b-41', -285.0, -40.8, 9.6, 6.1, 3, 5.8], ['oa954afcb-193e-45', -211.6, 91.5, 9.0, 6.3, -89, 3.5],
  ['of1cd9a8b-98d4-41', -160.1, 118.1, 7.8, 7.1, -4, 3.2], ['od708ee97-a24c-4f', -144.2, 93.3, 8.4, 6.4, -178, 2.6], ['o6966ab51-0739-4d', -90.9, 86.6, 7.9, 6.5, -4, 2.9],
  ['o76f4c26c-61ea-4e', -186.5, 123.6, 9.6, 5.0, -98, 4.0], ['od1126afa-cc6f-4b', -178.9, 132.4, 7.4, 5.9, -8, 3.2], ['o78d6f14c-b358-42', -162.3, -18.3, 9.1, 4.7, -53, 3.8],
  ['o1017948d-04b1-4b', -193.3, 131.8, 9.6, 5.0, -8, 3.8], ['ob7a946ea-8949-44', -88.1, 74.7, 7.1, 5.8, -97, 3.0], ['o7dab3204-ddca-4d', -93.7, -48.4, 6.8, 6.1, 99, 4.3],
  ['o7af46ed4-2d1a-49', 31.8, -1.1, 7.4, 5.6, 5, 4.3], ['oe06387c4-1c29-4e', -199.6, 101.2, 7.5, 5.0, 3, 3.5], ['oeab87b2d-4b7d-4d', -200.1, 110.7, 8.4, 4.4, 178, 3.3],
  ['o1a51539c-afcb-47', -38.5, -6.0, 7.9, 4.7, 18, 3.6], ['oa240f52c-0c6e-48', -209.2, 124.3, 7.4, 4.6, -87, 3.1], ['o6ef657fb-3152-4b', -199.9, 122.9, 6.0, 5.6, 0, 3.7],
  ['o4ee2fe0f-a3ab-46', -82.1, 110.5, 5.9, 5.5, -89, 3.0], ['od5c706ca-60fa-40', -72.1, 105.0, 8.0, 3.7, 94, 3.2], ['o1652a7cc-856b-4e', -122.3, 85.5, 6.8, 4.2, -90, 3.0],
  ['o8f936e87-6fdc-45', 81.2, -83.1, 6.2, 4.6, 173, 3.6], ['o322bd60f-0c26-4a', -118.8, 126.1, 5.8, 4.6, -121, 3.6], ['ofdc83430-5a42-4a', -192.8, 123.5, 5.9, 4.4, 91, 3.1],
  ['o38375f8d-1b45-42', -88.9, 107.2, 7.5, 3.5, -95, 3.1], ['o62a502ff-ec39-42', -82.1, 105.2, 6.4, 4.1, 173, 3.0], ['o2876975a-8b7e-42', -52.5, -6.8, 5.5, 4.7, -164, 4.0],
  ['o017355b5-9a19-4e', -248.5, 158.3, 5.1, 5.0, -9, 3.0], ['of205afbb-3381-4c', -86.6, 120.6, 5.2, 4.8, -8, 3.0], ['o4c2c1c7b-7399-48', -53.3, 19.9, 5.8, 4.3, 7, 4.3],
  ['o4be95ed4-c97a-43', 38.0, -0.0, 5.4, 4.6, -83, 3.9], ['o7015bc89-d83c-47', -141.8, 133.2, 6.4, 3.7, -88, 3.1], ['oe7ae19c3-86d9-40', -139.4, -36.0, 4.9, 4.9, -87, 4.4],
  ['o7408e305-4297-4a', -203.4, 140.7, 6.4, 4.5, 91, 3.6], ['o4a8e726f-ab33-48', -198.6, 105.8, 5.0, 4.2, -177, 3.7], ['oda03746d-a188-41', -87.2, -53.4, 4.7, 4.4, -87, 3.5],
  ['o7c574312-adb6-4f', 80.6, -73.6, 5.0, 4.3, 0, 3.8], ['o48524a55-96d9-4a', 52.6, 17.0, 4.5, 4.4, 23, 4.2], ['o6f74b1aa-eed8-41', -162.2, 137.3, 5.2, 3.7, -99, 3.4],
  ['o89b7fbe0-aa65-45', -172.0, 94.4, 4.5, 4.2, 80, 3.3], ['oab897692-46d9-4a', 90.5, 36.9, 4.8, 3.9, 180, 3.9], ['o9748188a-17fa-42', -199.2, 129.1, 4.4, 4.2, 2, 3.7],
  ['o0c141eca-ddd7-4e', -85.8, 86.4, 6.4, 2.8, 87, 3.2], ['ob43f1ee8-1a48-47', -50.7, 10.1, 5.0, 3.7, -9, 4.3], ['od1b7cfb8-ec26-40', -161.8, -80.0, 4.8, 3.7, -174, 4.5],
  ['of1ee0b03-6a4a-42', -263.9, -84.1, 4.5, 3.9, -88, 4.4], ['oba3f35af-78e4-44', -172.1, 105.0, 4.9, 3.5, 93, 3.6], ['o5290fc7e-3bd9-48', -145.9, 107.3, 3.9, 3.5, 0, 3.4],
  ['o759a7ba2-4364-4f', -268.4, 70.1, 5.0, 2.8, -177, 4.2], ['o7434d404-3ed6-42', -237.2, -90.3, 4.4, 3.2, 100, 4.3], ['o5a1e6c65-f0fb-4a', -161.4, 64.0, 3.7, 3.6, 176, 3.6],
  ['oeefdbcc3-f2d8-48', -231.3, 140.5, 4.0, 2.9, -88, 3.8], ['oaa3d41be-62f0-47', -192.0, 108.6, 3.6, 3.3, 4, 3.6], ['o85806880-e04d-4b', -92.1, 59.6, 5.3, 2.2, -171, 3.2],
  ['o8446f02e-ee22-4f', -286.7, -79.5, 4.4, 2.7, 173, 4.2], ['o2bcd0a93-f997-44', -267.0, -84.2, 4.5, 2.6, 92, 4.5], ['o076ccbdf-4873-4e', -202.4, 105.6, 4.2, 2.5, 93, 3.3],
];
const SANS = 'Arial, Helvetica, sans-serif';
const LIME: MKey = 'lime', TILE: MKey = 'terracotta', KTILE: MKey = 'roofRed', WOOD: MKey = 'bronze', BRICK: MKey = 'brick', THATCH: MKey = 'weathered', LATERITE: MKey = 'brick';

type Site = ReturnType<typeof medSite>;
interface Bld { id: string; ring: V2[]; holes: V2[][]; h: number; mapped: boolean }

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1996);
  const { group, C, M, F } = S;
  const notes: string[] = [];
  const site = S.site;
  const mer = S.byId(ID.MERCHANT)?.ring;
  const anchor: V2 = mer && mer.length >= 3 ? meanOf(mer) : centreOf(site);
  const deg = Math.PI / 180;

  // ================================================================ every building the tiles leave here: the record's, then the traced ones
  const blds: Bld[] = S.blds.map((f) => ({ id: f.id, ring: f.ring!, holes: f.holes ?? [], h: S.hOf(f, 4), mapped: true }));
  let nTraced = 0;
  for (const [id, dE, dN, L, W, th, h] of TRACED) {
    if (S.byId(id)) continue;
    const c = F.off(anchor, dE, dN), d = F.dir(Math.cos(th * deg), Math.sin(th * deg)), n: V2 = [-d[1], d[0]];
    if (!inside(c, site)) continue;
    const ring: V2[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => [c[0] + d[0] * a * L / 2 + n[0] * b * W / 2, c[1] + d[1] * a * L / 2 + n[1] * b * W / 2] as V2);
    blds.push({ id, ring, holes: [], h, mapped: false });
    nTraced++;
  }
  const get = (id: string) => blds.find((b) => b.id === id);
  const done = new Set<string>();
  const use = (id: string) => { const b = get(id); if (b) done.add(id); return b; };
  const taken: V2[][] = blds.map((b) => b.ring);
  const paths = ID.PATHS.map((id) => S.byId(id)?.line).filter((l): l is V2[] => !!l && l.length >= 2);
  const free = (p: V2, pad = 1.5) => inside(p, site) && !taken.some((r) => inside(p, r) || lineDist(p, [...r, r[0]]) < pad) && paths.every((l) => lineDist(p, l) > 1.6);
  const palms: V2[] = [];

  // ================================================================ the compound wall and the gates
  const gaps: [V2, number][] = [];
  const ecr = roadEntry(S.kit, lm, S.sites, [ID.ACCESS]), north = roadEntry(S.kit, lm, S.sites, [ID.NORTH_ROAD]);
  if (ecr) gaps.push([ecr.p, 5.5]);
  if (north) gaps.push([north.p, 3.5]);
  const sg = nearestOn(site, F.off(anchor, SERVICE_GATE[0], SERVICE_GATE[1]));
  if (sg) gaps.push([sg, 2.5]);
  for (const e of ringEdges(site, 0.5)) {
    const front = ecr ? lineDist(ecr.p, [e.a, e.b]) < 30 : false;
    boundary(M, [e.a, e.b], front ? 2.0 : 1.9, { mat: front ? BRICK : 'weathered', cop: front ? 'stone' : 'granite', t: 0.35, gaps, step: 18 });
  }
  if (ecr) ecrGate(S, ecr.p, ecr.n);
  notes.push('A rubble and brick compound wall on the mapped outline, the gate from the East Coast Road where the access road w192303728 enters (the name board on it is illustrated), the north gate and the service gate.');

  // ================================================================ Tamil Nadu: the merchant's house, the agraharam street, the weaver's, agriculturist's, potter's and basket weavers' houses
  const m = use(ID.MERCHANT);
  if (m) merchantHouse(S, m, paths);
  const ag = use(ID.AGRAHARAM), agri = get(ID.AGRI);
  if (ag) agraharam(S, ag.ring, ag.h, agri ? centreOf(agri.ring) : null);
  for (const [id, wall, paint] of [[ID.TEXTILE, LIME, null], [ID.SILK, 'paintYellow', 'paintGreen'], [ID.AGRI, 'sand', null]] as [string, MKey, MKey | null][]) {
    const b = use(id);
    if (b) tamilHouse(S, b, wall, paint, id === ID.AGRI ? 2 : id === ID.SILK ? 1 : 0, paths);
  }
  const pot = use(ID.POTTER);
  if (pot) mudHut(S, pot.ring, 'sandstone');
  for (const id of ID.BASKET) { const b = use(id); if (b) mudHut(S, b.ring, 'sandstone'); }
  const ay = F.off(anchor, AYYANAR[0], AYYANAR[1]);
  if (inside(ay, site)) ayyanar(S, ay);
  notes.push('Tamil Nadu: the Chettinad merchant\'s house on its terrace round its court, the agraharam street of white two-storey houses with thinnais, the textile hall, the Kanchipuram weaver\'s house, the agriculturist\'s house round its courts, the potter\'s and basket weavers\' mud and thatch houses, and the Ayyanar shrine with its guardians, elephants and horse.');

  // ================================================================ Kerala: the padippura, the Syrian Christian house, the granary, the Hindu houses, the Kodava house, the mandapams
  const kp = S.byId(ID.KERALA_PATH)?.line;
  if (kp) { const q = nearestOnLine(kp, F.off(anchor, PADIPPURA[0], PADIPPURA[1])); if (q && inside(q.p, site)) padippura(S, q.p, q.t); }
  const kerala: [string, number, MKey, number][] = [[ID.SYRIAN, 1, LIME, 0.45], [ID.GRANARY, 2, LIME, 0.4], [ID.TRIVANDRUM, 1, WOOD, 0.45], [ID.MANKAVU, 2, LIME, 0.4]];
  for (const [id, floors, wall, gab] of kerala) {
    const b = use(id);
    if (!b) continue;
    keralaHouse(S, b, floors, wall, gab, id, paths);
    palms.push(...around(b.ring, 5, 3));
  }
  const kd = use(ID.KODAVA);
  if (kd) kodava(S, kd);
  for (const id of ID.MANDAPAM) { const b = use(id); if (b) mandapam(S, b.ring); }
  notes.push('Kerala: the padippura gate on the Kerala path, the Puthuppally Syrian Christian house, the Koothattukulam granary, the Thiruvananthapuram house in timber and the two-storey Mankavu house, each under a steep tiled roof with small gables, the Kalyana Mandapam pavilions, and the Kodava ain mane (2024) beyond them, among coconut palms.');

  // ================================================================ Karnataka and Andhra
  const al = use(ID.ALDUR);
  if (al) aldur(S, al, paths);
  const il = use(ID.ILKAL);
  if (il) ilkal(S, il);
  const ik = use(ID.IKKAT);
  if (ik) ikkat(S, ik, paths);
  const ch = use(ID.CHUTTILLU);
  if (ch) {
    const c = centreOf(ch.ring), r = Math.sqrt(ringArea(ch.ring) / Math.PI);
    chuttillu(S, c, r);
    const kc = F.off(c, KITCHEN[0], KITCHEN[1]);
    if (free(kc, 0.5)) { chuttillu(S, kc, 3.2); taken.push(octRing(kc, 4)); }
    for (let k = 0; k < 4; k++) { const p = F.off(c, -9 + k * 5, -9 - (k % 2) * 3); if (free(p, 1)) C.grove.palm(p[0], p[1], 13 + k, 2.6); }
  }
  notes.push('Karnataka and Andhra: the Aldur (Chikmagalur) trader\'s house, two storeys in ochre with a white balustrade and a wooden upper verandah; the Ilkal weavers\' flat-roofed rubble houses round a stone court with a neem; the Koyalagudem ikat weaver\'s house in white with blue doors; and two round chuttillu houses with steep grey thatch.');

  // ================================================================ the reception centre, its halls, the restaurant, the guest houses and the rest
  const rc = use(ID.RECEPTION);
  if (rc) reception(S, rc, ecr?.p ?? null);
  for (const id of ID.COMPLEX) { const b = use(id); if (b) brickHall(S, b, id === 'w192303703' || id === 'w192303704'); }
  const rs = use(ID.RESTAURANT);
  if (rs) restaurant(S, rs);
  for (const id of ID.GUEST) { const b = use(id); if (b) guestHouse(S, b); }
  const act = use(ID.ACTIVITY);
  if (act) activityHall(S, act.ring);
  const art = use(ID.ARTISANS);
  if (art) artisans(S, art.ring, art.h);
  const ae = use(ID.ARTS);
  if (ae) artsBlock(S, ae);
  // the amphitheatre beside the bazaar: seven brick tiers round a round stage, the stage house behind it
  const am = F.off(anchor, AMPHI[0], AMPHI[1]);
  if (inside(am, site)) {
    const stg = use(ID.STAGE);
    amphitheatre(M, am, F.north, { r0: 4.8, r1: 12.5, rows: 7, arc: Math.PI, rise: 0.42, seat: BRICK, riser: 'concrete', stage: 4.2, stageMat: 'terracotta' });
    if (stg) zooHouse(M, stg.ring, 4.0, { wall: BRICK, roof: 'tile', roofMat: TILE, lit: 0.2 });
    taken.push(octRing(am, 13));
  }
  // the craft bazaar: stalls with cloth awnings along the spine, between the amphitheatre and the potters
  const spine = S.byId(ID.SPINE)?.line;
  let stalls = 0;
  if (spine) stalls = bazaar(S, spine, free);
  for (const id of ['ob43f1ee8-1a48-47']) { const b = use(id); if (b) zooHouse(M, b.ring, 3.2, { wall: LIME, roof: 'tile', roofMat: TILE, lit: 0.2 }); }
  notes.push(`The reception centre round its two lawns (Kuriakose's exposed brick and tiles, a frangipani in each court, terracotta elephants at its door), the chain of brick halls round the mandapam court, the three-gabled restaurant, the brick guest houses with their jalis, the octagonal Activity Hall, the Artisans' Quarters, the Arts and Education building, the amphitheatre and ${stalls} craft bazaar stalls under cloth awnings.`);

  // ================================================================ every other building in the site
  let nGen = 0;
  for (const b of blds) {
    if (done.has(b.id)) continue;
    done.add(b.id);
    const c = centreOf(b.ring), A = ringArea(b.ring), k = hash(b.id);
    // the houses and sheds north of the access road (outside the museum's own wall on its map) stay plain
    const village = ecr ? (c[0] - ecr.p[0]) * F.north[0] + (c[1] - ecr.p[1]) * F.north[1] > -2 : false;
    const h = Math.min(b.h, 7);
    if (village) zooHouse(M, b.ring, Math.max(2.8, h), { wall: pick<MKey>([LIME, 'paintYellow', 'pinkWash', 'paintBlue', 'offwhite'], k), roof: A < 70 && (k & 1) ? 'tile' : 'flat', roofMat: TILE, lit: 0.5 });
    else if (A < 30) zooHouse(M, b.ring, Math.max(2.8, h), { wall: pick<MKey>([LIME, BRICK], k), roof: 'tile', roofMat: TILE, lit: 0.2, rise: 1.0 });
    else zooHouse(M, b.ring, Math.max(3.2, h), { wall: pick<MKey>([BRICK, LIME, BRICK], k), roof: 'tile', roofMat: pick<MKey>([TILE, 'roofRed'], k >> 2), lit: 0.3, rise: 1.6, trim: LIME });
    nGen++;
  }
  notes.push(`${nGen} other buildings (workshops, the ceramic centre, stores, quarters, and the houses north of the access road) as plain houses with tiled or flat roofs.`);
  if (nTraced) notes.push(`${nTraced} of these buildings are traced from the building table: the record does not carry them yet.`);

  // ================================================================ trees and lamps
  const grove = C.grove;
  for (const p of palms) if (free(p, 1.2)) grove.palm(p[0], p[1], 10 + ((p[0] * 7 + p[1] * 3) & 3) * 1.4);
  let nt = 0;
  for (const l of paths) {
    const L = lineLength(l);
    for (let s = 9; s < L; s += 17) {
      const q = pointAlong(l, s), side = (Math.floor(s / 17) % 2) ? 1 : -1, p: V2 = [q.p[0] - q.t[1] * 5.5 * side, q.p[1] + q.t[0] * 5.5 * side];
      if (!free(p, 2.5)) continue;
      grove.tree(p[0], p[1], 4.2 + ((s * 13) % 3), 9 + ((s * 7) % 4));
      taken.push(octRing(p, 3));
      nt++;
    }
  }
  // shade trees over the open grounds of the museum (not the houses north of the access road): the real grounds are
  // shaded by neem, mango and rain trees (illustrated: a jittered grid)
  const southOfAccess = (p: V2) => !ecr || (p[0] - ecr.p[0]) * F.north[0] + (p[1] - ecr.p[1]) * F.north[1] < -6;
  let ns = 0;
  for (let i = -16; i <= 16 && ns < 34; i++) for (let j = -12; j <= 12 && ns < 34; j++) {
    const p: V2 = [anchor[0] + i * 13 + ((i * 7 + j * 3) % 5), anchor[1] + j * 13 + ((i * 3 - j * 5) % 5)];
    if (!southOfAccess(p) || !free(p, 4) || ((i * 31 + j * 17) & 3) === 0) continue;
    grove.tree(p[0], p[1], 4.5 + ((i + j) & 3), 10 + ((i * j) & 3));
    taken.push(octRing(p, 3.5));
    ns++;
  }
  nt += ns;
  const clearOf = (p: V2) => inside(p, site) && !taken.some((r) => inside(p, r) || lineDist(p, [...r, r[0]]) < 0.8);
  const nl = lampsAlong(M, paths, { step: 24, off: 1.5, head: 'lantern', h: 3.4, post: 'black', avoid: (p) => !clearOf(p) });
  notes.push(`${nt} shade trees along the paths and coconut and palmyra palms by the Kerala and Andhra houses (the city plants no trees here), and ${nl} cast-iron lantern posts along the paths, lit at night.`);

  C.build(group);
  notes.unshift('DakshinaChitra, the heritage museum of the southern states at Muttukadu: houses from Tamil Nadu, Kerala, Karnataka and Andhra Pradesh rebuilt as they stood, round Benny Kuriakose\'s brick reception, the craft bazaar and the amphitheatre.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ==================================================================================================== Tamil Nadu

/** The Chettinad merchant's house: a rubble terrace, white walls with maroon bands, two taller end blocks flanking a
 * verandah of slender white columns, a pillared court under tiles sloping inwards, granite steps and a carved door. */
function merchantHouse(S: Site, b: Bld, paths: V2[][]) {
  const { M } = S;
  const ring = b.ring, hole = b.holes[0];
  const st = seat(M, ring), y0 = st.y + 0.9, yW = y0 + 3.6, yE = yW - 0.6;
  // the terrace: the outline grown a little, rubble walls and a stone top
  const c = centreOf(ring);
  const grow = (r: V2[], d: number) => r.map((p) => { const v: V2 = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(v[0], v[1]) || 1; return [p[0] + (v[0] / l) * d, p[1] + (v[1] / l) * d] as V2; });
  platform(M, grow(ring, 2.2), st.lo - 1.2, y0, { mat: 'weathered', cap: 'stone' });
  M.G.walls(LIME, ring, y0 - 0.1, yE);
  for (const e of ringEdges(ring, 1)) {
    M.wallQuad('paintMaroon', e, 0, e.len, y0 + 0.15, y0 + 0.32, 0.03);
    M.wallQuad('paintMaroon', e, 0, e.len, yE - 0.5, yE - 0.35, 0.03);
  }
  // the court: walls set back behind a ring of slender pillars, the tiled slopes falling into it, a tiled floor
  if (hole && hole.length === ring.length) {
    const hc = centreOf(hole);
    const back = hole.map((p) => { const v: V2 = [p[0] - hc[0], p[1] - hc[1]], l = Math.hypot(v[0], v[1]) || 1; return [p[0] + (v[0] / l) * 2.4, p[1] + (v[1] / l) * 2.4] as V2; });
    wallsIn(M, LIME, back, y0, yE + 0.8);
    for (const e of ringEdges(back, 1)) openings(M, { ...e, n: [-e.n[0], -e.n[1]] }, y0, { door: 1.0, doorMat: WOOD, win: 0.8, bay: 3.2, lit: 0 });
    capHoles(M, 'terracotta', hole, [], y0 - 0.05);
    for (const e of ringEdges(hole, 1)) posts(M, e, 0, e.len, y0, yE, { off: 0, mat: 'cream', r: 0.12, step: 2.2, sides: 8 });
    courtRoof(M, ring, hole, yE, { mat: TILE, rise: 1.8, at: 0.6, fall: 0, over: 0.6 });
  } else tiledRoof(M, ring, yE, { mat: TILE, over: 0.6, pitch: 0.5 });
  // the front faces the path that passes it: two end blocks rising above the roof, the verandah between them
  const es = ringEdges(ring, 3);
  const fr = facingNear(es, c, paths);
  if (!fr) return;
  const yaw = -Math.atan2(fr.t[1], fr.t[0]);
  const tw = Math.min(4.6, fr.len * 0.22), dep = 4.2;
  for (const u of [tw / 2, fr.len - tw / 2]) {
    const p = at(fr, u, -dep / 2 + 0.3), top = y0 + 6.2;
    M.G.box(LIME, p[0], (y0 + top) / 2, p[1], tw, top - y0, dep, yaw);
    M.G.box('paintMaroon', p[0], top - 0.55, p[1], tw + 0.06, 0.14, dep + 0.06, yaw);
    M.G.box('white', p[0], top + 0.08, p[1], tw + 0.25, 0.16, dep + 0.25, yaw);
    // a balustrade on the end block's roof, arched shuttered windows on both storeys
    const bp = at(fr, u, 0.32);
    M.G.box('darkConcrete', bp[0], top + 0.55, bp[1], tw - 0.2, 0.45, 0.06, yaw);
    M.G.box('white', bp[0], top + 0.9, bp[1], tw + 0.1, 0.14, 0.2, yaw);
    for (const yy of [y0 + 1.0, y0 + 4.0]) {
      const wp = at(fr, u, 0.33);
      M.G.box('roofGreen', wp[0], yy + 0.75, wp[1], 1.0, 1.5, 0.06, yaw);
      M.G.add('roofGreen', arcCap(fr, u, 0.33, yy + 1.5, 0.5));
    }
  }
  // the verandah: slender white round columns, a red tile lean-to, a balustraded parapet over it
  const v0 = tw + 0.3, v1 = fr.len - tw - 0.3;
  leanTo(M, fr, v0, v1, yE - 0.1, 2.8, { mat: TILE, post: 'white', postR: 0.13, step: 2.0, sides: 8, drop: 0.9 });
  M.wallBox(LIME, fr, v0, v1, yE - 0.1, yE + 1.3, 0.25);
  M.wallQuad('darkConcrete', fr, v0 + 0.3, v1 - 0.3, yE + 0.45, yE + 0.95, 0.27);
  M.wallBox('white', fr, v0 - 0.1, v1 + 0.1, yE + 1.25, yE + 1.4, 0.32);
  M.wallQuad(WOOD, fr, fr.len / 2 - 0.8, fr.len / 2 + 0.8, y0, y0 + 2.6, 0.06);
  M.wallQuad('gold', fr, fr.len / 2 - 0.9, fr.len / 2 + 0.9, y0 + 2.6, y0 + 2.8, 0.07);
  // granite steps down from the terrace
  for (let k = 0; k < 4; k++) { const q = at(fr, fr.len / 2, 2.4 + 0.2 + k * 0.38); M.G.box('granite', q[0], y0 - (k + 1) * 0.22 - 0.5, q[1], 3.4, 1.0, 0.38, yaw); }
}

/** The agraharam street: a row of narrow white two-storey houses, a thinnai on red-brown turned posts under red tiles
 * on the street side, pitched tile roofs above, and a black cast-iron lamp post in the street. */
function agraharam(S: Site, ring: V2[], h: number, faceTo: V2 | null) {
  const { M } = S;
  const A = axes(ring), st = seat(M, ring), y0 = st.y + 0.5, top = y0 + Math.max(5.6, h - 0.5);
  const L = A.u1 - A.u0, n = Math.max(2, Math.round(L / 6)), w = L / n;
  // the street side: the long side towards the agriculturist's house (else north)
  const vS = faceTo ? (A.U(faceTo)[1] > 0 ? 1 : -1) : (S.F.north[0] * -A.sa + S.F.north[1] * A.ca > 0 ? 1 : -1);
  platform(M, A.box(A.u0, A.u1, A.v0, A.v1), st.lo - 1.2, y0, { mat: 'granite', cap: 'stone' });
  const eave = top - 1.4;
  for (let k = 0; k < n; k++) {
    const u0 = A.u0 + k * w, u1 = u0 + w, r = A.box(u0 + 0.05, u1 - 0.05, A.v0, A.v1);
    const hk = eave + ((k % 2) ? 0.3 : 0);
    M.G.walls(k % 3 === 1 ? 'offwhite' : LIME, r, y0 - 0.1, hk);
    // a pitched tile roof, its slopes to the street and to the back
    hipRect(M, A, [u0 + 0.1, u1 - 0.1, A.v0, A.v1], hk, { mat: TILE, over: 0.35, pitch: 0.45, gable: true, gableMat: LIME, fascia: 'paintMaroon', soffit: 'darkConcrete' });
    // the street front: a door, upper shuttered windows, the thinnai
    const fe = ringEdges(r, 1).find((e) => Math.abs(A.U(at(e, e.len / 2))[1] - (vS > 0 ? A.v1 : A.v0)) < 0.3);
    if (!fe) continue;
    M.wallQuad(WOOD, fe, fe.len / 2 - 0.55, fe.len / 2 + 0.55, y0, y0 + 2.1, 0.06);
    for (const f of [0.25, 0.75]) M.wallQuad('paintGreen', fe, fe.len * f - 0.45, fe.len * f + 0.45, y0 + 3.4, y0 + 4.5, 0.06);
    leanTo(M, fe, 0.2, fe.len - 0.2, y0 + 2.95, 1.9, { mat: TILE, post: WOOD, postR: 0.12, step: 2.6, sides: 6, drop: 0.7 });
    const tp: V2[] = [at(fe, 0.1, 0), at(fe, fe.len - 0.1, 0), at(fe, fe.len - 0.1, 1.8), at(fe, 0.1, 1.8)];
    platform(M, tp, y0 - 0.5, y0 + 0.55, { mat: LIME, cap: 'stone', cop: 'paintMaroon' });
  }
  // the street lamp
  const lp = A.P((A.u0 + A.u1) / 2, vS > 0 ? A.v1 + 6 : A.v0 - 6), g = M.g(lp[0], lp[1]);
  M.G.post('black', lp[0], lp[1], g - 0.2, g + 3.6, 0.09, 0.06, 6);
  M.G.box('lamp', lp[0], g + 3.85, lp[1], 0.4, 0.5, 0.4);
  M.G.post('black', lp[0], lp[1], g + 4.1, g + 4.35, 0.32, 0.02, 4);
}

/** A Tamil house: lime (or painted) walls, a tiled roof (round illustrated courts), a thinnai on posts at the front. */
function tamilHouse(S: Site, b: Bld, wall: MKey, paint: MKey | null, courts: number, paths: V2[][]) {
  const { M, C } = S;
  const A = axes(b.ring), L = A.u1 - A.u0, W = A.v1 - A.v0;
  const holes: V2[][] = [];
  if (courts && L > 10 && W > 9) {
    const uc = (A.u0 + A.u1) / 2, vc = (A.v0 + A.v1) / 2;
    if (courts === 1) holes.push(A.box(uc - 2.2, uc + 2.2, vc - 1.8, vc + 1.8));
    else for (const s of [-1, 1]) holes.push(A.box(uc + s * L * 0.22 - 1.8, uc + s * L * 0.22 + 1.8, vc - 1.7, vc + 1.7));
  }
  const res = oldBlock(C, b.ring, { wall, trim: paint ?? 'paintMaroon', floors: 1, fh: 3.2, plinth: 0.6, roof: 'hip', tile: TILE, pitch: 0.5, over: 0.7, holes,
    win: 'rect', bay: 3.6, ww: 0.75, wh: 1.0, lit: 0, cornice: false, frames: !!paint, verandah: (_e, court) => court, pier: WOOD });
  const c = centreOf(b.ring), fr = facingNear(ringEdges(b.ring, 3), c, paths);
  if (fr) {
    leanTo(M, fr, 0.5, fr.len - 0.5, res.eaves - 0.3, 2.0, { mat: TILE, post: WOOD, postR: 0.12, step: 2.4, drop: 0.7 });
    const tp: V2[] = [at(fr, 0.4, 0), at(fr, fr.len - 0.4, 0), at(fr, fr.len - 0.4, 1.9), at(fr, 0.4, 1.9)];
    platform(M, tp, res.y0 - 0.5, res.y0 + 0.6, { mat: wall === 'sand' ? 'sandstone' : LIME, cap: 'stone', cop: paint ?? 'paintMaroon' });
    if (paint) M.wallQuad(paint, fr, fr.len / 2 - 0.7, fr.len / 2 + 0.7, res.y0 + 0.6, res.y0 + 2.7, 0.07);
  }
}

/** A mud house of the potters or basket weavers: earth walls with a dung wash, a heavy palm thatch, a low thinnai. */
function mudHut(S: Site, ring: V2[], wall: MKey) {
  const { M } = S;
  const A = axes(ring), st = seat(M, ring), y0 = st.y + 0.3, eave = y0 + 2.2;
  M.G.walls(wall, ring, st.lo - 1.0, eave);
  for (const e of ringEdges(ring, 1)) M.wallQuad('weathered', e, 0, e.len, st.lo - 0.4, y0 + 0.25, 0.03);
  const es = ringEdges(ring, 1.5);
  if (es.length) M.wallQuad('black', es[0], es[0].len / 2 - 0.45, es[0].len / 2 + 0.45, y0, y0 + 1.6, 0.05);
  thatchRoof(M, A, [A.u0, A.u1, A.v0, A.v1], eave, { mat: THATCH, over: 0.9, pitch: 0.75, thick: 0.32 });
}

/** The Ayyanar shrine: a small white cell with red bands on a red and white striped plinth under a little tower,
 * terracotta guardians at its door, whitewashed elephants and a votive horse before it. */
function ayyanar(S: Site, c: V2) {
  const { M } = S;
  const E = S.F.east, Nn = S.F.north, g = M.g(c[0], c[1]);
  const X = (e: number, n: number): V2 => [c[0] + E[0] * e + Nn[0] * n, c[1] + E[1] * e + Nn[1] * n];
  const sq = (h: number, e0 = 0): V2[] => [X(e0 - h, -h), X(e0 + h, -h), X(e0 + h, h), X(e0 - h, h)];
  // a sandy clearing kerbed with stones
  M.G.walls('granite', sq(9, 3), g - 0.6, g + 0.12);
  M.G.cap('sand', sq(9, 3), g + 0.12, 1);
  const base = sq(2.2), y1 = g + 1.2;
  M.G.walls(LIME, base, g - 0.6, y1);
  M.G.cap('stone', base, y1, 1);
  for (const e of ringEdges(base, 1)) stripes(M, e, 0, e.len, g + 0.15, y1 - 0.1, { w: 0.42 });
  const cell = sq(1.3);
  M.G.walls(LIME, cell, y1, y1 + 2.4);
  for (const e of ringEdges(cell, 1)) {
    M.wallBox('templeRed', e, -0.1, e.len + 0.1, y1 + 1.9, y1 + 2.1, 0.12);
    M.wallBox('templeRed', e, -0.1, e.len + 0.1, y1 + 2.3, y1 + 2.5, 0.16);
  }
  const yaw = Math.atan2(-E[1], E[0]);
  let y = y1 + 2.5, w = 2.6;
  for (let k = 0; k < 3; k++) { M.G.box(LIME, c[0], y + 0.3, c[1], w, 0.6, w, yaw); y += 0.6; w *= 0.72; }
  M.G.post(LIME, c[0], c[1], y, y + 0.6, w * 0.6, 0.12, 8);
  M.G.post('gold', c[0], c[1], y + 0.6, y + 0.9, 0.1, 0.02, 4);
  // the door faces east: guardians either side of it, steps, the elephants and the horse before it
  const door = X(1.32, 0);
  M.G.box('black', door[0], y1 + 0.85, door[1], 0.06, 1.7, 0.9, yaw);
  const guard = M.custom('dc:guard', 'terracotta', guardFig), horse = M.custom('dc:horse', 'terracotta', horseFig), ele = M.custom('dc:elephant', LIME, elephantFig);
  for (const s of [-1, 1]) { const p = X(2.9, s * 2.2); M.put(guard, p[0], g + 0.12, p[1], Math.atan2(-E[1], E[0]), 1, 1, 1); }
  for (const s of [-1, 1]) { const p = X(6.5, s * 3.4); M.put(ele, p[0], g + 0.12, p[1], Math.atan2(E[1], -E[0]), 1, 1, 1); }
  const hp = X(8.2, 0);
  M.put(horse, hp[0], g + 0.12, hp[1], Math.atan2(E[1], -E[0]), 1.1, 1.1, 1.1);
  for (let k = 0; k < 3; k++) { const p = X(3.5 + k * 1.2, 0); M.G.box('granite', p[0], g + 0.18, p[1], 0.9, 0.12, 1.6, yaw); }
}

// ==================================================================================================== Kerala

/** A Kerala house on its footprint: a laterite or rubble plinth, white (or timber) walls, a steep tiled roof with small
 * gables, a verandah on dark posts with a low white parapet; two-storey houses carry a second, lower roof all round. */
function keralaHouse(S: Site, b: Bld, floors: number, wall: MKey, gab: number, id: string, paths: V2[][]) {
  const { M } = S;
  const ring = b.ring, A = axes(ring), st = seat(M, ring), y0 = st.y + 0.8;
  const L = A.u1 - A.u0, W = A.v1 - A.v0;
  platform(M, A.box(A.u0 - 1.4, A.u1 + 1.4, A.v0 - 1.4, A.v1 + 1.4), st.lo - 1.2, y0, { mat: id === ID.SYRIAN ? 'weathered' : LATERITE, cap: 'stone' });
  // the house body stands back from the verandah on the long front side
  const vd = floors === 1 ? Math.min(2.2, W * 0.24) : 0;
  // the verandah side: the long side towards the nearest path
  const fp = facingNear(ringEdges(ring, 1), centreOf(ring), paths);
  const front = fp ? (A.U(at(fp, fp.len / 2))[1] > 0 ? 1 : -1) : 1;
  const vFront = front > 0 ? A.v1 - vd : A.v0 + vd;
  const body = front > 0 ? A.box(A.u0, A.u1, A.v0, A.v1 - vd) : A.box(A.u0, A.u1, A.v0 + vd, A.v1);
  const fh = 3.0, eave = y0 + fh * floors;
  M.G.walls(wall, body, y0 - 0.1, eave);
  for (const e of ringEdges(body, 1)) {
    if (floors === 2) M.wallBox(WOOD, e, -0.1, e.len + 0.1, y0 + fh - 0.1, y0 + fh + 0.12, 0.1);
    openings(M, e, y0, { door: 1.0, doorMat: e.len > 6 && Math.abs(A.U(at(e, e.len / 2))[1] - vFront) < 0.3 ? WOOD : null, win: 0.8, winH: 1.1, sill: 0.8, bay: 2.6, winMat: 'black', lit: 0, frame: wall === WOOD ? null : WOOD });
    if (floors === 2) openings(M, e, y0 + fh, { doorMat: null, win: 1.0, winH: 1.0, sill: 0.6, bay: 2.4, winMat: WOOD, lit: 0 });
    if (wall === WOOD) for (let u = 0.9; u < e.len - 0.5; u += 1.8) M.wallQuad('black', e, u - 0.04, u + 0.04, y0, eave - 0.2, 0.05);
  }
  if (floors === 1) {
    // the verandah: posts on a low white parapet along the front, the main roof sweeping down over it
    const fe = ringEdges(body, 1).find((e) => Math.abs(A.U(at(e, e.len / 2))[1] - vFront) < 0.3);
    if (fe) {
      posts(M, fe, 0.3, fe.len - 0.3, y0, eave - 0.35, { off: vd - 0.3, mat: 'black', r: 0.11, step: 2.0, sides: 6 });
      const par: V2[] = [at(fe, 0, vd - 0.5), at(fe, fe.len, vd - 0.5), at(fe, fe.len, vd - 0.1), at(fe, 0, vd - 0.1)];
      platform(M, par, y0, y0 + 0.6, { mat: LIME, cap: LIME });
    }
    keralaRoof(M, A, [A.u0, A.u1, A.v0, A.v1], eave - 0.35, { mat: KTILE, over: 0.9, pitch: 0.9, gab, gableMat: WOOD, ridge: 'black', finial: WOOD, fascia: WOOD });
  } else {
    // two storeys: a lower tiled roof all round at the first floor (the wrap-round verandah), the upper roof on top
    const r1: Rect = [A.u0 - 1.6, A.u1 + 1.6, A.v0 - 1.6, A.v1 + 1.6];
    const yl = y0 + fh - 0.1;
    lowerRing(M, A, r1, [A.u0, A.u1, A.v0, A.v1], yl, 0.6);
    for (const e of ringEdges(A.box(r1[0] + 0.3, r1[1] - 0.3, r1[2] + 0.3, r1[3] - 0.3), 1)) {
      posts(M, { ...e, n: [-e.n[0], -e.n[1]] }, 0.2, e.len - 0.2, y0, yl - 0.55, { off: 0, mat: 'black', r: 0.11, step: 2.2, sides: 6 });
      M.wallQuad(WOOD, e, 0, e.len, yl - 0.75, yl - 0.5, 0.02);
    }
    keralaRoof(M, A, [A.u0 + 0.6, A.u1 - 0.6, A.v0 + 0.6, A.v1 - 0.6], eave, { mat: KTILE, over: 0.8, pitch: 0.9, gab, gableMat: WOOD, ridge: 'black', finial: WOOD, fascia: WOOD });
  }
  // the Syrian Christian house: a cross over its granary door, a country boat hung on its side wall
  if (id === ID.SYRIAN) {
    const fe = ringEdges(body, 1).find((e) => Math.abs(A.U(at(e, e.len / 2))[1] - vFront) < 0.3);
    if (fe) {
      const cp = at(fe, fe.len / 2, 0.08);
      M.G.box('white', cp[0], y0 + 2.55, cp[1], 0.1, 0.6, 0.1);
      const yaw = -Math.atan2(fe.t[1], fe.t[0]);
      M.G.box('white', cp[0], y0 + 2.65, cp[1], 0.4, 0.09, 0.09, yaw);
    }
    const se = ringEdges(body, 1).filter((e) => e.len < W).sort((a, c) => a.len - c.len)[0];
    if (se) {
      const bp = at(se, se.len / 2, 0.45), yaw = -Math.atan2(se.t[1], se.t[0]);
      M.G.add('black', new THREE.CylinderGeometry(0.35, 0.35, Math.min(6, L * 0.6), 6, 1).rotateZ(Math.PI / 2).scale(1, 0.55, 1).rotateY(yaw).translate(bp[0], y0 + 1.6, bp[1]));
    }
  }
}

/** A lower ring of tiled roof between an outer rectangle (eaves at y - fall) and the house walls (at y). */
function lowerRing(M: Site['M'], A: ReturnType<typeof axes>, outer: Rect, inner: Rect, y: number, fall: number) {
  const P = (u: number, v: number, yy: number): V3 => { const q = A.P(u, v); return [q[0], yy, q[1]]; };
  const o = [P(outer[0], outer[2], y - fall), P(outer[1], outer[2], y - fall), P(outer[1], outer[3], y - fall), P(outer[0], outer[3], y - fall)];
  const i = [P(inner[0], inner[2], y), P(inner[1], inner[2], y), P(inner[1], inner[3], y), P(inner[0], inner[3], y)];
  const out: V2[] = [[A.sa, -A.ca], [A.ca, A.sa], [-A.sa, A.ca], [-A.ca, -A.sa]];
  for (let k = 0; k < 4; k++) {
    const n = out[k];
    M.G.quad(KTILE, o[k], o[(k + 1) % 4], i[(k + 1) % 4], i[k], [n[0], 3, n[1]]);
    M.G.quad(WOOD, [o[k][0], o[k][1] - 0.22, o[k][2]], [o[(k + 1) % 4][0], o[(k + 1) % 4][1] - 0.22, o[(k + 1) % 4][2]], o[(k + 1) % 4], o[k], [n[0], 0, n[1]]);
  }
}

/** The padippura: a Kerala gatehouse across the path, timber posts on rubble side walls under a small gabled roof, and
 * grey rubble walls running off either side. */
function padippura(S: Site, p: V2, t: V2) {
  const { M } = S;
  const g = M.g(p[0], p[1]), n: V2 = [-t[1], t[0]];
  const A = axes([[p[0] + t[0] * 2 + n[0] * 2.6, p[1] + t[1] * 2 + n[1] * 2.6], [p[0] - t[0] * 2 + n[0] * 2.6, p[1] - t[1] * 2 + n[1] * 2.6],
    [p[0] - t[0] * 2 - n[0] * 2.6, p[1] - t[1] * 2 - n[1] * 2.6], [p[0] + t[0] * 2 - n[0] * 2.6, p[1] + t[1] * 2 - n[1] * 2.6]]);
  const yaw = -Math.atan2(n[1], n[0]);
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + n[0] * s * 1.9, p[1] + n[1] * s * 1.9];
    M.G.box('weathered', q[0], g + 0.1, q[1], 1.0, 1.0, 3.8, yaw);
    M.G.box(LIME, q[0], g + 0.85, q[1], 0.9, 0.5, 3.6, yaw);
    for (const d of [-1.5, 1.5]) M.G.post('black', q[0] + t[0] * d, q[1] + t[1] * d, g + 1.1, g + 3.1, 0.11, 0.11, 6);
    // rubble walls off either side
    const w0: V2 = [p[0] + n[0] * s * 2.5, p[1] + n[1] * s * 2.5], w1: V2 = [p[0] + n[0] * s * 13, p[1] + n[1] * s * 13];
    boundary(M, [w0, w1], 1.6, { mat: 'weathered', cop: 'granite', t: 0.5, step: 6 });
  }
  keralaRoof(M, A, [A.u0, A.u1, A.v0, A.v1], g + 3.1, { mat: KTILE, over: 0.6, pitch: 0.95, gab: 0.55, gableMat: WOOD, ridge: 'black', finial: WOOD, fascia: WOOD });
}

/** A Kodava ain mane: two storeys of white walls round a small open court under tiled slopes, a verandah on posts. */
function kodava(S: Site, b: Bld) {
  const { M } = S;
  const A = axes(b.ring), st = seat(M, b.ring), y0 = st.y + 0.7, uc = (A.u0 + A.u1) / 2, vc = (A.v0 + A.v1) / 2;
  const body = A.box(A.u0, A.u1, A.v0, A.v1), hole = A.box(uc - 2.4, uc + 2.4, vc - 2.4, vc + 2.4);
  platform(M, A.box(A.u0 - 1.5, A.u1 + 1.5, A.v0 - 1.5, A.v1 + 1.5), st.lo - 1.2, y0, { mat: LATERITE, cap: 'stone' });
  const eave = y0 + Math.max(5.6, b.h - 2.2);
  M.G.walls(LIME, body, y0 - 0.1, eave);
  wallsIn(M, LIME, hole, y0, eave);
  for (const e of ringEdges(body, 1)) {
    openings(M, e, y0, { door: 1.1, doorMat: WOOD, win: 0.8, bay: 2.8, winMat: 'black', lit: 0, frame: WOOD });
    openings(M, e, y0 + 3.0, { doorMat: null, win: 0.9, winH: 0.9, sill: 0.7, bay: 2.6, winMat: WOOD, lit: 0 });
    M.wallBox(WOOD, e, -0.1, e.len + 0.1, y0 + 2.9, y0 + 3.05, 0.12);
  }
  courtRoof(M, body, hole, eave, { mat: KTILE, rise: 2.0, at: 0.5, fall: 0, over: 1.0 });
  const fe = ringEdges(body, 1)[0];
  leanTo(M, fe, 0.6, fe.len - 0.6, y0 + 2.8, 2.2, { mat: TILE, post: 'black', postR: 0.12, step: 2.3, drop: 0.7 });
}

/** A Kalyana Mandapam pavilion: an open timber pavilion on a raised floor under a Kerala roof. */
function mandapam(S: Site, ring: V2[]) {
  const { M } = S;
  const A = axes(ring), st = seat(M, ring), y0 = st.y + 0.6;
  platform(M, A.box(A.u0, A.u1, A.v0, A.v1), st.lo - 1.0, y0, { mat: 'granite', cap: 'stone' });
  for (const e of ringEdges(A.box(A.u0 + 0.4, A.u1 - 0.4, A.v0 + 0.4, A.v1 - 0.4), 1)) posts(M, { ...e, n: [-e.n[0], -e.n[1]] }, 0, e.len, y0, y0 + 2.6, { off: 0, mat: 'black', r: 0.12, step: 2.0 });
  keralaRoof(M, A, [A.u0, A.u1, A.v0, A.v1], y0 + 2.6, { mat: KTILE, over: 0.7, pitch: 0.95, gab: 0.5, gableMat: WOOD, ridge: 'black', finial: 'gold', fascia: WOOD });
}

// ==================================================================================================== Karnataka and Andhra

/** The Aldur (Chikmagalur) trader's house of 1914: two storeys, ochre walls with white stucco, arched windows, a deep
 * verandah of dark turned pillars with a white balustrade, a wooden upper verandah, tiled roofs at two levels. */
function aldur(S: Site, b: Bld, paths: V2[][]) {
  const { M } = S;
  const ring = b.ring, A = axes(ring), st = seat(M, ring), y0 = st.y + 0.7, fh = 3.1;
  platform(M, A.box(A.u0 - 0.6, A.u1 + 0.6, A.v0 - 0.6, A.v1 + 0.6), st.lo - 1.2, y0, { mat: 'granite', cap: 'stone' });
  const eave = y0 + fh * 2;
  M.G.walls('ochre', ring, y0 - 0.1, eave);
  const c = centreOf(ring), fr = facingNear(ringEdges(ring, 3), c, paths);
  for (const e of ringEdges(ring, 1.5)) {
    M.wallBox('white', e, -0.15, e.len + 0.15, y0 + fh - 0.15, y0 + fh + 0.15, 0.14);
    M.wallBox('white', e, -0.15, e.len + 0.15, eave - 0.3, eave, 0.18);
    const n = Math.max(1, Math.floor(e.len / 2.6));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n) * e.len;
      for (const yy of [y0 + 0.8, y0 + fh + 0.6]) {
        M.wallQuad('white', e, u - 0.6, u + 0.6, yy - 0.12, yy + 1.5, 0.04);
        M.wallQuad('roofGreen', e, u - 0.45, u + 0.45, yy, yy + 1.2, 0.06);
        M.G.add('white', arcCap(e, u, 0.06, yy + 1.2, 0.45));
      }
    }
  }
  if (fr) {
    // the deep verandah on dark turned pillars, a white balustrade between them, the wooden upper verandah over it
    const d = 2.4;
    posts(M, fr, 0.3, fr.len - 0.3, y0, y0 + fh - 0.2, { off: d - 0.2, mat: 'black', r: 0.13, step: 2.0, sides: 8 });
    const bal: V2[] = [at(fr, 0.2, d - 0.35), at(fr, fr.len - 0.2, d - 0.35), at(fr, fr.len - 0.2, d - 0.05), at(fr, 0.2, d - 0.05)];
    platform(M, bal, y0, y0 + 0.85, { mat: 'white', cap: 'white' });
    const deck: V2[] = [at(fr, 0, 0), at(fr, fr.len, 0), at(fr, fr.len, d), at(fr, 0, d)];
    M.G.prism(WOOD, deck, y0 + fh - 0.2, y0 + fh + 0.05);
    const up: V2[] = [at(fr, 0.1, d - 0.25), at(fr, fr.len - 0.1, d - 0.25), at(fr, fr.len - 0.1, d), at(fr, 0.1, d)];
    platform(M, up, y0 + fh + 0.05, y0 + fh + 0.9, { mat: WOOD, cap: WOOD });
    // cusped arches of the upper verandah: a timber band with dark arched openings
    const outer = { ...fr, a: at(fr, 0, d), b: at(fr, fr.len, d) };
    const n = Math.max(2, Math.round(fr.len / 2.2));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) / n) * fr.len;
      M.wallQuad('black', outer, u - 0.7, u + 0.7, y0 + fh + 0.9, y0 + fh + 2.1, 0.01);
      M.G.add('black', arcCap(outer, u, 0.01, y0 + fh + 2.1, 0.7));
    }
    M.wallQuad(WOOD, outer, 0, fr.len, y0 + fh + 2.1, eave - 0.2, 0.0);
    for (let k = 0; k <= n; k++) { const q = at(fr, (k / n) * fr.len, d - 0.12); M.G.post('black', q[0], q[1], y0 + fh + 0.9, eave - 0.2, 0.1, 0.1, 6); }
    leanTo(M, fr, -0.3, fr.len + 0.3, y0 + fh + 0.1, d + 0.3, { mat: TILE, drop: 0.6, postsOff: true, fascia: WOOD });
    tiledRoof(M, ring, eave, { mat: TILE, over: 0.8, pitch: 0.55, fascia: WOOD });
  } else tiledRoof(M, ring, eave, { mat: TILE, over: 0.8, pitch: 0.55, fascia: WOOD });
}

/** The Ilkal weavers' houses: dark rubble walls with light dressed corner stones, flat roofs with thick stone edges,
 * dark doors and green shutters, a stone-paved court with a neem and the small ancestor shrine. */
function ilkal(S: Site, b: Bld) {
  const { M, C } = S;
  const ring = b.ring, st = seat(M, ring), y0 = st.y + 0.3, top = y0 + Math.max(3.2, b.h - 0.3);
  M.G.walls('darkGranite', ring, st.lo - 1.0, top);
  M.G.cap('weathered', ring, top + 0.02, 1);
  for (const e of ringEdges(ring, 1)) {
    M.wallBox('stone', e, -0.15, e.len + 0.15, top - 0.35, top + 0.15, 0.18);
    for (const u of [0, e.len]) for (let k = 0; k < 4; k++) M.wallBox('stone', e, u - 0.3, u + 0.3, y0 + k * 0.75, y0 + k * 0.75 + 0.4, 0.06);
    if (e.len > 3.5) {
      M.wallQuad('black', e, e.len / 2 - 0.5, e.len / 2 + 0.5, y0, y0 + 1.9, 0.06);
      for (const f of [0.18, 0.82]) if (e.len > 6) M.wallQuad('roofGreen', e, e.len * f - 0.35, e.len * f + 0.35, y0 + 0.9, y0 + 1.8, 0.06);
    }
  }
  // the court: the hollow between the wings (inside the outline's hull, outside the outline), paved, with a neem and the
  // ancestor shrine
  const hull = convexHull(ring);
  let sx = 0, sz = 0, cnt = 0;
  const xs = hull.map((p) => p[0]), zs = hull.map((p) => p[1]);
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += 0.5) for (let z = Math.min(...zs); z <= Math.max(...zs); z += 0.5) {
    const q: V2 = [x, z];
    if (inside(q, hull) && !inside(q, ring) && lineDist(q, [...ring, ring[0]]) > 1.2) { sx += x; sz += z; cnt++; }
  }
  if (cnt > 20) {
    const court: V2 = [sx / cnt, sz / cnt], rad = Math.min(4.5, Math.sqrt((cnt * 0.25) / Math.PI));
    const pave: V2[] = octRing(court, rad);
    M.G.walls('stone', pave, st.lo - 0.6, y0 - 0.15);
    M.G.cap('granite', pave, y0 - 0.15, 1);
    C.grove.tree(court[0], court[1], Math.min(3.6, rad), 8.5);
    const sp: V2 = [court[0] + rad * 0.5, court[1] + rad * 0.4];
    M.G.box(LIME, sp[0], y0 + 0.4, sp[1], 0.8, 1.1, 0.6);
    M.G.box('templeRed', sp[0], y0 + 1.0, sp[1], 0.9, 0.12, 0.7);
  }
}

/** The ikat weaver's house from Koyalagudem: a long white house on a stone platform, country tiles on exposed rafters,
 * blue doors and shutters, a white carved door frame. */
function ikkat(S: Site, b: Bld, paths: V2[][]) {
  const { M } = S;
  const ring = b.ring, st = seat(M, ring), y0 = st.y + 0.75, eave = y0 + 2.7;
  const A = axes(ring);
  platform(M, A.box(A.u0 - 0.8, A.u1 + 0.8, A.v0 - 0.8, A.v1 + 0.8), st.lo - 1.2, y0, { mat: 'granite', cap: 'stone' });
  M.G.walls(LIME, ring, y0 - 0.1, eave);
  const c = centreOf(ring), fr = facingNear(ringEdges(ring, 3), c, paths);
  for (const e of ringEdges(ring, 1.5)) {
    const isF = fr && e.a === fr.a && e.b === fr.b;
    openings(M, e, y0, { door: 1.0, doorH: 1.9, doorMat: isF ? 'paintBlue' : null, win: 0.7, winH: 0.9, sill: 0.9, bay: 2.6, winMat: 'paintBlue', lit: 0, frame: isF ? 'white' : null });
  }
  tiledRoof(M, ring, eave, { mat: TILE, over: 0.8, pitch: 0.5, fascia: null, soffit: WOOD });
}

/** A chuttillu: a round house of whitewashed cob with mud-brown patches on a low base, a very low door, and steep grey
 * palm thatch reaching nearly to the ground with a pot on its tip. */
function chuttillu(S: Site, c: V2, r: number) {
  const { M } = S;
  const g = M.g(c[0], c[1]), y0 = g + 0.35;
  M.G.post('granite', c[0], c[1], g - 0.6, y0, r + 0.5, r + 0.6, 12);
  M.G.post(LIME, c[0], c[1], y0, y0 + 2.0, r, r, 12);
  M.G.post('sandstone', c[0], c[1], y0, y0 + 0.55, r + 0.03, r + 0.03, 12, true);
  const e = S.F.east, d: V2 = [c[0] + e[0] * (r + 0.05), c[1] + e[1] * (r + 0.05)];
  M.G.box('black', d[0], y0 + 0.65, d[1], 0.06, 1.3, 0.85, Math.atan2(-e[1], e[0]));
  coneThatch(M, c, r + 0.55, y0 + 1.55, (r + 0.55) * 0.95, { mat: THATCH, seg: 12, thick: 0.28 });
}

// ==================================================================================================== the museum's own buildings

/** The reception centre (Kuriakose, 1996): exposed brick round two courtyard lawns under hipped tiles, arched openings
 * onto the courts, a raised gable over the entrance, granite steps, terracotta elephants and the name over the door. */
function reception(S: Site, b: Bld, gate: V2 | null) {
  const { M, C, group } = S;
  const res = oldBlock(C, b.ring, { wall: BRICK, trim: LIME, floors: 1, fh: 3.4, plinth: 0.5, roof: 'hip', tile: TILE, pitch: 0.5, over: 1.0, holes: b.holes,
    win: 'arch', bay: 3.0, ww: 1.2, wh: 2.0, lit: 0.08, cornice: false, frames: false, verandah: (_e, court) => court, arcade: true, pier: BRICK });
  // the courts: raised lawns with a frangipani in each
  for (const h of b.holes) {
    if (h.length < 3 || ringArea(h) < 12) continue;
    const hc = centreOf(h), lawn = h.map((p) => [hc[0] + (p[0] - hc[0]) * 0.7, hc[1] + (p[1] - hc[1]) * 0.7] as V2);
    M.G.walls('stone', lawn, res.y0 - 0.3, res.y0 + 0.3);
    M.G.cap('grass', lawn, res.y0 + 0.3, 1);
    C.grove.tree(hc[0], hc[1], 2.3, 5.2);
  }
  // the entrance: the long side towards the car park and the gate
  const c = centreOf(b.ring), to: V2 = gate ? [gate[0] - c[0], gate[1] - c[1]] : [S.F.north[0], S.F.north[1]];
  const es = ringEdges(b.ring, 4);
  const fe = es.reduce((x, e) => (e.n[0] * to[0] + e.n[1] * to[1] > x.n[0] * to[0] + x.n[1] * to[1] ? e : x), es[0]);
  if (!fe) return;
  const u = fe.len / 2, yaw = -Math.atan2(fe.t[1], fe.t[0]);
  const gp = at(fe, u, 1.6);
  // a raised gable over the door on four granite columns
  for (const s of [-1, 1]) for (const dd of [0.6, 4.6]) { const q = at(fe, u + s * 1.9, dd); M.G.post('granite', q[0], q[1], res.y0, res.eaves + 0.9, 0.2, 0.17, 6); }
  const A2 = axes([at(fe, u - 2.2, -0.5), at(fe, u + 2.2, -0.5), at(fe, u + 2.2, 5.0), at(fe, u - 2.2, 5.0)]);
  hipRect(M, A2, [A2.u0, A2.u1, A2.v0, A2.v1], res.eaves + 0.9, { mat: TILE, over: 0.5, pitch: 0.85, gable: true, gableMat: BRICK, fascia: LIME });
  for (let k = 0; k < 3; k++) { const q = at(fe, u, 5.2 + k * 0.38); M.G.box('granite', q[0], res.y0 - (k + 1) * 0.17 - 0.45, q[1], 4.0, 0.9, 0.38, yaw); }
  const ele = M.custom('dc:elephantT', 'terracotta', elephantFig);
  for (const s of [-1, 1]) { const q = at(fe, u + s * 3.4, 5.4); M.put(ele, q[0], M.g(q[0], q[1]), q[1], Math.atan2(-fe.n[1], fe.n[0]), 0.75, 0.75, 0.75); }
  signText(C, group, 'DAKSHINACHITRA', [gp[0] + fe.n[0] * 3.55, gp[1] + fe.n[1] * 3.55], res.eaves + 1.45, fe.n, { h: 0.5, color: '#f3ecdc', maxW: 3.2, glow: 0.55, font: SANS });
}

/** One of Kuriakose's brick halls: exposed brick, arched openings, a hipped tile roof (a gallery gets a verandah). */
function brickHall(S: Site, b: Bld, verandah: boolean) {
  const { C } = S;
  oldBlock(C, b.ring, { wall: BRICK, trim: LIME, floors: 1, fh: 3.4, plinth: 0.5, roof: 'hip', tile: TILE, pitch: 0.55, over: 0.9,
    win: 'arch', bay: 3.2, ww: 1.1, wh: 1.8, lit: 0.05, cornice: false, frames: false, verandah: verandah ? (e) => e.i === 0 && e.len > 6 : undefined, arcade: true, pier: BRICK });
}

/** The restaurant (Bekal and Kanali, 2000): raw brick halls under three high gabled tile roofs. */
function restaurant(S: Site, b: Bld) {
  const { M } = S;
  const A = axes(b.ring), st = seat(M, b.ring), y0 = st.y + 0.5, eave = y0 + 3.0;
  M.G.walls(BRICK, b.ring, st.lo - 1.0, eave);
  for (const e of ringEdges(b.ring, 2)) openings(M, e, y0, { door: 1.4, doorMat: WOOD, win: 1.2, winH: 1.6, sill: 0.6, bay: 2.6, winMat: 'darkGlass', lit: 0.12 });
  const L = A.u1 - A.u0;
  for (let k = 0; k < 3; k++) {
    const u0 = A.u0 + (L * k) / 3, u1 = A.u0 + (L * (k + 1)) / 3;
    hipRect(M, A, [u0 + 0.2, u1 - 0.2, A.v0, A.v1], eave, { mat: TILE, over: 0.8, pitch: 0.95, gable: true, gableMat: BRICK, fascia: LIME });
  }
}

/** A guest house (Kuriakose, 1998): two storeys of exposed brick with jali screens, a hipped tile roof. */
function guestHouse(S: Site, b: Bld) {
  const { M, C } = S;
  const res = oldBlock(C, b.ring, { wall: BRICK, trim: LIME, floors: 2, fh: 3.0, plinth: 0.5, roof: 'hip', tile: TILE, pitch: 0.5, over: 0.8,
    win: 'rect', bay: 3.0, ww: 1.0, wh: 1.4, lit: 0.45, cornice: false, frames: false });
  // brick jalis: a lattice of dark openings on the longest side
  const es = ringEdges(b.ring, 3), e = es.reduce((x, y) => (y.len > x.len ? y : x), es[0]);
  if (!e) return;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {
    const u = e.len * 0.62 + i * 0.32;
    if (u > e.len - 0.4) continue;
    M.wallQuad(M.rand() < 0.2 ? warm('darkConcrete') : 'darkConcrete', e, u - 0.1, u + 0.1, res.y0 + 0.9 + j * 0.65, res.y0 + 1.15 + j * 0.65, 0.06);
  }
}

/** The octagonal Activity Hall: an open pavilion on brick piers under a pyramid tile roof. */
function activityHall(S: Site, ring: V2[]) {
  const { M } = S;
  const c = centreOf(ring), st = seat(M, ring), y0 = st.y + 0.45;
  let r = 0;
  for (const p of ring) r = Math.max(r, Math.hypot(p[0] - c[0], p[1] - c[1]));
  const ang = Math.atan2(ring[0][1] - c[1], ring[0][0] - c[0]);
  M.G.post('stone', c[0], c[1], st.lo - 1.0, y0, r * 0.98, r, 8);
  for (let k = 0; k < 8; k++) {
    const a = ang + (k / 8) * Math.PI * 2;
    M.G.box(BRICK, c[0] + Math.cos(a) * (r - 0.4), y0 + 1.5, c[1] + Math.sin(a) * (r - 0.4), 0.6, 3.0, 0.6, -a);
  }
  M.G.post(LIME, c[0], c[1], y0, y0 + 0.9, r - 0.6, r - 0.6, 8, true);
  pyramid(M, c, 8, ang, r + 1.2, y0 + 3.0, y0 + 3.0 + r * 0.75, TILE, WOOD);
}

/** The Artisans' Quarters: a single-storey brick range following its curved outline, a tiled lean-to verandah inside. */
function artisans(S: Site, ring: V2[], h: number) {
  const { M } = S;
  const st = seat(M, ring), y0 = st.y + 0.4, eave = y0 + Math.max(2.8, h - 0.6);
  M.G.walls(BRICK, ring, st.lo - 1.0, eave);
  M.G.cap(TILE, ring, eave + 0.02, 1);
  for (const e of ringEdges(ring, 2)) {
    M.wallBox(TILE, e, -0.3, e.len + 0.3, eave - 0.1, eave + 0.35, 0.6);
    openings(M, e, y0, { door: 0.9, doorMat: WOOD, win: 0.8, bay: 2.8, winMat: 'darkGlass', lit: 0.45 });
  }
}

/** The Arts and Education building (library and the Varija gallery): two storeys of brick round a court, tiled roofs. */
function artsBlock(S: Site, b: Bld) {
  const { C } = S;
  const A = axes(b.ring), uc = (A.u0 + A.u1) / 2, vc = (A.v0 + A.v1) / 2;
  const holes = (A.u1 - A.u0) > 16 && (A.v1 - A.v0) > 14 ? [A.box(uc - 4, uc + 4, vc - 3.5, vc + 3.5)] : [];
  oldBlock(C, b.ring, { wall: BRICK, trim: LIME, floors: 2, fh: 3.2, plinth: 0.5, roof: 'hip', tile: TILE, pitch: 0.5, over: 0.9, holes,
    win: 'arch', bay: 3.0, ww: 1.1, wh: 1.7, lit: 0.06, cornice: false, frames: false, verandah: (_e, court) => court, arcade: true, pier: BRICK });
}

/** The craft bazaar: stalls under coloured cloth awnings either side of the spine. Returns the number of stalls. */
function bazaar(S: Site, spine: V2[], free: (p: V2, pad?: number) => boolean): number {
  const { M } = S;
  const L = lineLength(spine);
  const cloth: MKey[] = ['paintOrange', 'paintPink', 'paintYellow', 'paintBlue', 'paintMaroon', 'paintGreen'];
  let n = 0;
  let k = 0;
  for (let s = Math.min(12, L * 0.2); s < Math.min(L - 4, 52); s += 1.9) {
    const q = pointAlong(spine, s), side = k++ % 2 ? 1 : -1, nrm: V2 = [-q.t[1] * side, q.t[0] * side];
    const p: V2 = [q.p[0] + nrm[0] * 3.3, q.p[1] + nrm[1] * 3.3];
    if (!free(p, 0.6)) continue;
    const g = M.g(p[0], p[1]), yaw = Math.atan2(-q.t[1], q.t[0]);
    M.G.box(WOOD, p[0], g + 0.45, p[1], 2.6, 0.9, 1.4, yaw);
    for (const d of [-1.2, 1.2]) M.G.post('black', p[0] + q.t[0] * d - nrm[0] * 0.8, p[1] + q.t[1] * d - nrm[1] * 0.8, g, g + 2.5, 0.05, 0.05, 4);
    const m = cloth[n % cloth.length];
    const a: V3 = [p[0] - q.t[0] * 1.6 - nrm[0] * 1.1, g + 2.55, p[1] - q.t[1] * 1.6 - nrm[1] * 1.1], b: V3 = [p[0] + q.t[0] * 1.6 - nrm[0] * 1.1, g + 2.55, p[1] + q.t[1] * 1.6 - nrm[1] * 1.1];
    const c: V3 = [p[0] + q.t[0] * 1.6 + nrm[0] * 1.0, g + 2.0, p[1] + q.t[1] * 1.6 + nrm[1] * 1.0], d: V3 = [p[0] - q.t[0] * 1.6 + nrm[0] * 1.0, g + 2.0, p[1] - q.t[1] * 1.6 + nrm[1] * 1.0];
    M.G.quad(m, a, b, c, d, [0, 1, 0], true);
    n++;
  }
  return n;
}

/** The gate from the East Coast Road: brick piers with lamps either side of the access road and the name board. */
function ecrGate(S: Site, p: V2, n: V2) {
  const { M, C, group } = S;
  const t: V2 = [n[1], -n[0]], g = M.g(p[0], p[1]), yaw = -Math.atan2(t[1], t[0]);
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * 5.4, p[1] + t[1] * s * 5.4];
    M.G.box(BRICK, q[0], g + 1.2, q[1], 1.2, 3.4, 1.2, yaw);
    M.G.box('stone', q[0], g + 2.95, q[1], 1.5, 0.2, 1.5, yaw);
    M.G.box('lamp', q[0], g + 3.25, q[1], 0.5, 0.45, 0.5, yaw);
  }
  // the name board on a brick wall to the right of the gate, facing the road
  const bp: V2 = [p[0] + t[0] * 10.5 + n[0] * 0.25, p[1] + t[1] * 10.5 + n[1] * 0.25];
  M.G.box(LIME, bp[0], g + 1.9, bp[1], 6.4, 1.4, 0.3, yaw);
  signText(C, group, 'DAKSHINACHITRA', [bp[0] + n[0] * 0.17, bp[1] + n[1] * 0.17], g + 1.9, n, { h: 0.75, color: '#a8281f', maxW: 6.0, glow: 0.6, font: SANS });
}

// ==================================================================================================== helpers

/** The edge of a ring whose outward normal points most towards the nearest path. */
function facingNear(es: Edge[], c: V2, paths: V2[][]): Edge | undefined {
  let best: V2 | null = null, bd = Infinity;
  for (const l of paths) for (let i = 0; i + 1 < l.length; i++) {
    const a = l[i], b = l[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
    const t = L2 > 0 ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / L2)) : 0;
    const q: V2 = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(q[0] - c[0], q[1] - c[1]);
    if (d < bd) { bd = d; best = q; }
  }
  if (!best || !es.length) return es[0];
  const to: V2 = [best[0] - c[0], best[1] - c[1]];
  return es.reduce((b, e) => (e.n[0] * to[0] + e.n[1] * to[1] > b.n[0] * to[0] + b.n[1] * to[1] ? e : b));
}

/** A round arch head (a half disc) over an opening at u along e, off out from the wall, springing at y. */
function arcCap(e: Edge, u: number, off: number, y: number, r: number): THREE.BufferGeometry {
  const pos: number[] = [], c = at(e, u, off), n = 6;
  for (let k = 0; k < n; k++) {
    const a0 = Math.PI * (k / n), a1 = Math.PI * ((k + 1) / n);
    const p0 = [c[0] + e.t[0] * Math.cos(a0) * r, y + Math.sin(a0) * r, c[1] + e.t[1] * Math.cos(a0) * r];
    const p1 = [c[0] + e.t[0] * Math.cos(a1) * r, y + Math.sin(a1) * r, c[1] + e.t[1] * Math.cos(a1) * r];
    // wound so the face looks out along e.n
    const cr = (p1[0] - c[0]) * (p0[2] - c[1]) - (p1[2] - c[1]) * (p0[0] - c[0]);
    if (cr * 1 >= 0) pos.push(c[0], y, c[1], ...p0, ...p1); else pos.push(c[0], y, c[1], ...p1, ...p0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  const nn = g.getAttribute('normal');
  if (nn.count && nn.getX(0) * e.n[0] + nn.getZ(0) * e.n[1] < 0) {
    const a = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i += 3) { const x = a.getX(i + 1), yy = a.getY(i + 1), z = a.getZ(i + 1); a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, x, yy, z); }
    g.computeVertexNormals();
  }
  return g;
}

/** Points round a ring's corners, d metres out, for palms (k per corner at most). */
function around(ring: V2[], d: number, k: number): V2[] {
  const c = centreOf(ring), out: V2[] = [];
  for (let i = 0; i < ring.length && out.length < k * 2; i++) {
    const p = ring[i], v: V2 = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(v[0], v[1]) || 1;
    out.push([p[0] + (v[0] / l) * d, p[1] + (v[1] / l) * d]);
  }
  return out;
}

function nearestOn(ring: V2[], p: V2): V2 | null {
  let best: V2 | null = null, bd = Infinity;
  for (const e of ringEdges(ring, 0.5)) {
    const u = Math.max(0, Math.min(e.len, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = q; }
  }
  return bd < 25 ? best : null;
}

function nearestOnLine(line: V2[], p: V2): { p: V2; t: V2 } | null {
  let best: { p: V2; t: V2 } | null = null, bd = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, L = Math.sqrt(L2);
    if (L < 0.1) continue;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2)), q: V2 = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = { p: q, t: [dx / L, dz / L] }; }
  }
  return best && bd < 20 ? best : null;
}

function convexHull(pts: V2[]): V2[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: V2[] = [], hi: V2[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}

function meanOf(r: V2[]): V2 { return [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length]; }
function octRing(c: V2, r: number): V2[] { return Array.from({ length: 8 }, (_, k) => [c[0] + Math.cos((k / 8) * Math.PI * 2) * r, c[1] + Math.sin((k / 8) * Math.PI * 2) * r] as V2); }
function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function pick<T>(xs: T[], k: number): T { return xs[k % xs.length]; }
