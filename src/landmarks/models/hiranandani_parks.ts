// House of Hiranandani (formerly Hiranandani Upscale), Egattur on Rajiv Gandhi Salai (OMR): the 120-acre township of
// thirteen neo-classical towers between OMR and the Buckingham Canal backwaters, with its school, clubhouses, the Bay
// Haven villas, the cricket ground and the grand entrance off OMR along Buckingham Boulevard.
//
// MAPPED (read from the record at build time): the residential outline w130109222 (suppression "inside", terrain grid
// 20 m); nine towers on their OSM footprints: Greenwood w1091014281, Bridgewood w1091014279 (unnamed in OSM; Google
// Maps places "House of Hiranandani Bridgewood" on it), Oceanic w1091014269, Edina w1091014270, Sinovia w1091014271,
// Bay View w1091014268, Tiana w1091014272, Amalfi w1091014273, Anchorage w1091014274 (the last two still tagged
// building=construction); the school block w355615391 (Google Maps: HUS pre-primary), the project office
// w1091138294, the substation building w1091138292, r5310768, the supermarket w292689477 and every satellite footprint
// the tiles leave to the model, at its measured height.
// NOT IN ANY DATASET, PLACED FROM THE GOOGLE 2.5D RASTER (Open Buildings 2.5D Temporal, June 2023): four of the
// thirteen towers have no footprint in OSM, Google, Microsoft or Overture. Their outlines were traced from the 2.5D
// height raster (blobs of 90 to 94 m, simplified to two or three rectangles) and are kept here in the model frame,
// anchored on Bridgewood: Birchwood, Brentwood, Pinewood and Seawood (names from Google Maps places: Birchwood at
// 12.83789 N 80.23209 E, Pinewood B wing at plus code R6PM+J2M, Seawood at 12.83666 N 80.23336 E; Brentwood is the one
// left, its place pin is 70 m off). The two clubhouses (north, red hipped roof beside its pool; central, 11 to 18 m)
// come from the same raster. The cricket ground w1091014282, the tennis court w652929411 and the basketball court
// w652929410 are OSM pitches the record does not carry; their outlines are kept here in the model frame.
// HEIGHTS AND FLOORS: House of Hiranandani's 13 completed towers (hiranandaniltd.com/localities/egattur). Floors and
// heights from the tower table on EverybodyWiki "House of Hiranandani, Chennai" (after The Hindu Business Line, 14 Oct
// 2016) and Wikipedia's list of tallest buildings in Chennai: Greenwood, Bridgewood, Birchwood stilt + 29 floors, 104 m;
// Seawood, Brentwood, Oceanic, Pinewood stilt + 28, 104 m; Edina stilt + 31, 115 m; Sinovia stilt + 24, 97 m; Bay View
// stilt + 40, 134 m (OSM height 134; Wikipedia's timeline says 140); Tiana stilt + 33, 130 m; Amalfi stilt + 35, 130 m;
// Anchorage stilt + 45, 160 m architectural and 144 m to the top occupied floor (SkyscraperCenter; 161 m elsewhere).
// Built with a 4 m stilt and 3.1 m storeys (Anchorage 3.18 m, which puts its 45th floor at 144 m); the crowns rise to
// the published heights. Google 2.5D (2023) reads 90 to 97 m on the roofs of the 104 m towers and 79 to 80 m on
// Sinovia's roof, and saturates near 99 m on the taller ones.
// STATE IN NOVEMBER 2026: all thirteen towers complete and lived in (Anchorage ready to move in, possession from
// September 2023; Amalfi from 2020). Octavius and Verona (18 storeys, TN RERA 0424 and 0425 of 2021, under
// construction) are not drawn: no tower going up shows inside this outline in the 2026 imagery. Bay Haven, the villa
// enclave south of Anchorage, stands in three rows of 10, 11 and 11 villas (Google imagery 2026), some of them still
// bare frames; the satellite footprints there are the site sheds that stood before them and are not built.
// STYLE (photographs: Wikimedia Commons "Chen hira sip.jpg" May 2015 and "Hiranandani Estate at night 2013.jpg";
// developer's design pages on domes, arches and columns): warm cream walls, white corner pilasters, cornices and
// balconies, stacks of small windows, crown storeys of tall arches under heavy cornices, lift rooms dressed as
// pavilions with hipped roofs and domes; floodlit facades at night. From the 2026 imagery: Oceanic's big teal hipped
// roof, Birchwood's red dome, solar arrays on Seawood, Amalfi and Anchorage, the clubhouse's red roof.
// ILLUSTRATED: the facade rhythm, balcony stacks and crown details of each tower, the roof colours not seen in the
// imagery, the gateway's design, the villas' details, the planting and lamps, the pools, the lit windows. No tower
// names are drawn: none was seen on a building (the entrance gate carries the developer's logo, which is not drawn).
// Sources: hiranandaniltd.com (13 towers named, 120 acres); houseofhiranandani.com (Anchorage stilt + 45, ready to move
// in; Octavius and Verona 18 storeys, under construction); skyscrapercenter.com (Anchorage 160 m, 144 m occupied, 45
// floors); en.everybodywiki.com "House of Hiranandani, Chennai"; en.wikipedia.org "List of tallest buildings in
// Chennai"; Google Maps places and satellite imagery 2026 (Airbus, Maxar); Google Open Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type MKey, type V2, at, centreOf, edgeOf, inset, minor, ringArea, ringEdges, roundabout, seat, warm,
} from './_campus';
import { block, roofParapet, solar, tanks, aviation, ellipse, capHoles, wallsIn } from './_modern';
import { claimed, siteRings } from './_itparks';
import { inside, ringDist } from './_airport';
import { aviationTop } from './_towersres';
import { arcade, bandRing, centralBox, cornerStrips, domeCap, hipRoof, insetShare, kiosk, outerCorners, punchFace, simplifyRing } from './_residential';

const STILT = 4.0;
/** floodlit cream walls (the towers are washed in warm light at night), white trim, the glowing crown parts */
const BODY: MKey = 'cream@0.12', TRIM: MKey = 'white', GTRIM: MKey = 'white@0.45', CWALL: MKey = 'cream@0.38';
const TEAL: MKey = 'copper', TERRA: MKey = 'terracotta';

type Crown = 'wood' | 'premium' | 'bay' | 'anchorage';
interface Spec {
  name: string; id?: string; floors: number; top: number; fl: number; crown: Crown; roof: MKey;
  tiers?: number; dome?: boolean; solar?: boolean; kiosks?: boolean; seed: number;
}

const TOWERS: Spec[] = [
  { name: 'Greenwood', id: 'w1091014281', floors: 29, top: 104, fl: 3.1, crown: 'wood', roof: TEAL, kiosks: true, seed: 1 },
  { name: 'Bridgewood', id: 'w1091014279', floors: 29, top: 104, fl: 3.1, crown: 'wood', roof: TERRA, kiosks: true, seed: 2 },
  { name: 'Birchwood', floors: 29, top: 104, fl: 3.1, crown: 'wood', roof: 'roofRed', dome: true, kiosks: true, seed: 3 },
  { name: 'Seawood', floors: 28, top: 104, fl: 3.1, crown: 'wood', roof: TERRA, solar: true, seed: 4 },
  { name: 'Brentwood', floors: 28, top: 104, fl: 3.1, crown: 'wood', roof: TEAL, kiosks: true, seed: 5 },
  { name: 'Pinewood', floors: 28, top: 104, fl: 3.1, crown: 'wood', roof: TERRA, kiosks: true, seed: 6 },
  { name: 'Oceanic', id: 'w1091014269', floors: 28, top: 104, fl: 3.1, crown: 'wood', roof: TEAL, seed: 7 },
  { name: 'Edina', id: 'w1091014270', floors: 31, top: 115, fl: 3.1, crown: 'premium', roof: 'paintPink', tiers: 1, dome: true, seed: 8 },
  { name: 'Sinovia', id: 'w1091014271', floors: 24, top: 97, fl: 3.1, crown: 'premium', roof: TEAL, tiers: 2, seed: 9 },
  { name: 'Bay View', id: 'w1091014268', floors: 40, top: 134, fl: 3.1, crown: 'bay', roof: TEAL, seed: 10 },
  { name: 'Tiana', id: 'w1091014272', floors: 33, top: 130, fl: 3.1, crown: 'premium', roof: TEAL, tiers: 2, seed: 11 },
  { name: 'Amalfi', id: 'w1091014273', floors: 35, top: 130, fl: 3.1, crown: 'premium', roof: TERRA, tiers: 1, solar: true, seed: 12 },
  { name: 'Anchorage', id: 'w1091014274', floors: 45, top: 160, fl: 3.18, crown: 'anchorage', roof: TEAL, tiers: 1, solar: true, seed: 13 },
];

/** Bridgewood's centroid in the model frame when the outlines below were traced (the anchor for them). */
const ANCHOR: V2 = [-283.1, -43.8];
/** the towers and clubhouses no dataset maps, traced from the Google 2.5D raster (model frame) */
const TRACED: Record<string, V2[]> = {
  Birchwood: [[-330.1, 35.7], [-326.8, 47.2], [-291.4, 33.6], [-295.6, 22.4], [-303.0, 25.3], [-307.4, 14.1], [-301.8, 11.8], [-305.7, 1.7], [-344.9, 16.6], [-341.0, 26.9], [-334.5, 24.4]],
  Brentwood: [[-217.6, 75.4], [-211.4, 46.0], [-244.7, 39.0], [-245.1, 40.9], [-264.7, 36.8], [-270.1, 62.3], [-250.5, 66.4], [-250.9, 68.4]],
  Pinewood: [[-166.9, 8.9], [-158.6, -20.0], [-169.2, -23.1], [-170.0, -20.2], [-190.2, -26.0], [-204.1, 22.1], [-175.2, 30.5], [-168.9, 8.3]],
  Seawood: [[-178.6, -53.2], [-152.2, -62.3], [-163.9, -96.3], [-168.8, -113.8], [-170.3, -115.2], [-196.9, -106.1], [-196.2, -104.2], [-199.0, -103.2], [-193.2, -86.2], [-190.3, -87.2]],
  clubNorth: [[-210.2, -64.7], [-217.5, -88.2], [-259.1, -75.4], [-251.9, -51.9]],
  clubCentre: [[23.8, -29.9], [-18.9, 10.1], [-5.6, 24.4], [37.2, -15.6]],
};
/** OSM pitches the record does not carry (model frame): cricket ground w1091014282, tennis w652929411, basketball w652929410 */
const CRICKET: V2[] = [[-775.8, -39.7], [-751.1, -41.0], [-729.2, -50.4], [-716.3, -66.2], [-710.3, -87.3], [-712.7, -104.0], [-721.2, -117.8], [-734.8, -128.3], [-753.8, -137.1], [-773.1, -140.9], [-794.3, -141.3], [-811.1, -138.1], [-822.7, -129.1], [-830.5, -115.6], [-834.0, -96.2], [-830.8, -76.0], [-819.8, -60.4], [-803.6, -48.8], [-787.5, -42.7]];
const TENNIS: V2[] = [[-371.7, -97.6], [-337.5, -109.5], [-346.9, -142.5], [-381.8, -129.9]];
const BASKET: V2[] = [[-605.8, -51.7], [-573.6, -49.0], [-572.7, -68.6], [-603.9, -70.9]];
/** Bay Haven: three rows of villas south of Anchorage (Google imagery 2026), each row a centre line, its width and units */
const VILLA_ROWS: { a: V2; b: V2; w: number; n: number; frames: number[] }[] = [
  { a: [261.9, -56.1], b: [390.0, -32.9], w: 19.5, n: 10, frames: [6, 7, 8, 9] },
  { a: [282.4, -80.2], b: [384.9, -61.6], w: 17.5, n: 11, frames: [5, 6, 7, 8, 9] },
  { a: [290.1, -98.3], b: [391.2, -80.0], w: 21.5, n: 11, frames: [] },
];
const VILLA_BLOCK: V2[] = [[255.3, -43.9], [268.5, -117.0], [403.7, -92.5], [390.5, -19.5]];
/** Buckingham Boulevard from the OMR gate to the first roundabout (OSM w1091138283 and w1091138282, simplified) */
const BLVD_IN: V2[] = [[-66.6, 443.8], [-59.7, 394.8], [-64.5, 368.6], [-44.3, 139.6], [-34.4, 116.9]];
const BLVD_OUT: V2[] = [[-59.8, 113.1], [-54.8, 124.8], [-53.7, 139.4], [-73.7, 367.1], [-81.7, 390.2], [-87.1, 443.1]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2011);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };

  // the traced outlines follow Bridgewood if the record's frame moves
  const br = ring('w1091014279');
  const bc = br ? centreOf(br) : ANCHOR;
  const shift = (r: V2[]): V2[] => r.map(([x, z]) => [x + bc[0] - ANCHOR[0], z + bc[1] - ANCHOR[1]] as V2);

  // ---------------------------------------------------------------- the thirteen towers
  const towers: V2[][] = [];
  for (const s of TOWERS) {
    let r: V2[] | null = null;
    if (s.id) { r = ring(s.id); if (r) done.add(s.id); else notes.push(`${s.name} ${s.id} is not in the record.`); }
    else r = shift(TRACED[s.name]);
    if (!r) continue;
    towers.push(r);
    hTower(C, r, s);
  }

  // ---------------------------------------------------------------- clubhouses, the podium deck, the school, offices
  clubhouse(C, shift(TRACED.clubNorth), 11.5, { roof: TERRA, pool: true });
  clubhouse(C, shift(TRACED.clubCentre), 12.0, { roof: null, pool: false });
  const podium = kit.feature(lm, 'oe8de1e0f-7712-4e');
  if (podium?.ring) { done.add(podium.id); podiumDeck(C, podium.ring, Math.min(7.4, podium.bh ?? 7.4)); }
  const school = kit.feature(lm, 'w355615391');
  if (school?.ring) { done.add(school.id); schoolBlock(C, school.ring, school.bh ?? 20); }
  const office = ring('w1091138294');
  if (office) { done.add('w1091138294'); projectOffice(C, office, kit.feature(lm, 'w1091138294')?.bh ?? 6.8); }
  const hall = kit.feature(lm, 'r5310768');
  if (hall?.ring) { done.add(hall.id); clubhouse(C, hall.ring, hall.bh ?? 11.8, { roof: null, pool: false }); }
  const shop = kit.feature(lm, 'w292689477');
  if (shop?.ring) { done.add(shop.id); block(M, shop.ring, shop.bh ?? 18, 'retail', { wall: 'cream' }); }
  const sub = ring('w1091138292');
  if (sub) { done.add('w1091138292'); block(M, sub, 6.8, 'plant', { wall: 'offwhite' }); }
  // a pool between Edina and the podium (imagery)
  pool(C, [-46, -46], 0.6, 24, 12);

  // ---------------------------------------------------------------- Bay Haven villas
  villas(C);

  // ---------------------------------------------------------------- every other footprint the tiles leave to the model
  const clubs = [shift(TRACED.clubNorth), shift(TRACED.clubCentre)];
  let skipped = 0, capped = 0;
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    const c = centreOf(f.ring), A = ringArea(f.ring);
    // pieces of the towers and clubhouses, and the old site sheds where the villas stand now
    if ([...towers, ...clubs].some((t) => inside(c, inset(t, -3)))) continue;
    if (inside(c, VILLA_BLOCK)) { skipped++; continue; }
    let h = f.bh ?? f.h ?? 4;
    // small footprints next to a tower reading 25 to 33 m are the towers' lean in the survey: a low podium block
    if (A < 300 && h > 14 && towers.some((t) => ringDist(c, t) < 30)) { h = 6; capped++; }
    if (h < 5.5) block(M, f.ring, Math.max(2.8, h), A < 60 ? 'house' : 'shed', { roof: M.rand() < 0.5 ? 'roofBlue' : 'steel', wall: 'offwhite' });
    else minor(C, f.ring, h, { wall: 'cream' });
  }
  if (skipped) notes.push(`${skipped} satellite footprints of old site sheds inside the Bay Haven villa block are not built (the villas stand there in the 2026 imagery).`);
  if (capped) notes.push(`${capped} small footprints beside the towers that the 2.5D survey reads at 25 to 33 m (the towers' lean) are built as 6 m podium blocks.`);

  // ---------------------------------------------------------------- grounds
  sportsGrounds(C);
  entrance(C);
  boulevard(C);
  planting(C, towers, sites);

  C.build(group);
  notes.unshift('House of Hiranandani, Egattur: all thirteen towers as they stand in November 2026, nine on their OSM footprints and four (Birchwood, Brentwood, Pinewood, Seawood) traced from the Google 2.5D raster because no dataset maps them, at their published floors and heights (Anchorage 160 m, Bay View 134 m), in cream with white trim and crowns of arches, pavilions, hipped roofs and domes; the school, clubhouses, Bay Haven villas, cricket ground and the entrance off OMR. Facade rhythm, crown details, villas, gateway and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== towers

/**
 * One tower: a stilt storey of lobbies, the cream body with stacks of punched windows, white corner pilasters and a
 * balcony stack or two on the long faces, white floor bands every ten floors, a crown storey of tall arches under a heavy
 * cornice, the parapet, and the crown of its type above the roof.
 */
function hTower(C: Campus, ring: V2[], s: Spec) {
  const M = C.M, st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const crownFl = s.crown === 'bay' ? 1 : 2;
  const stiltTop = y0 + STILT, roof = stiltTop + s.floors * s.fl, bodyTop = roof - crownFl * s.fl;
  M.G.walls(BODY, ring, base, roof);
  for (const e of ringEdges(ring, 0.5)) {
    if (e.len >= 6) punchFace(M, e, y0, stiltTop - 0.3, { wall: BODY, glass: 'darkGlass', lit: warm('glass'), floor: STILT, bay: 6, win: [4.2, 2.6], sill: 0.3, share: 0.6, mode: 'retail', minLen: 6, margin: 1.0 });
    punchFace(M, e, stiltTop, bodyTop, {
      wall: BODY, floor: s.fl, bay: 4.0, win: [1.6, 1.65], sill: 0.85, share: 0.09, minLen: 7, slitLen: 2.4,
      balc: e.len >= 15 ? { every: 3, first: 1, max: 1, depth: 1.25, slab: TRIM, gap: 'darkGlass', minLen: 15 } : null,
    });
    if (e.len >= 11) cornerStrips(M, e, stiltTop - 0.4, bodyTop, { w: 0.9, d: 0.3, mat: TRIM });
    if (e.len >= 3.5) arcade(M, e, bodyTop + 0.25, roof - 0.15, { bay: 4.2, pier: GTRIM, flat: true, share: 0.45 });
  }
  bandRing(M, ring, stiltTop - 0.35, 0.7, 0.4, TRIM, { minLen: 3, soffit: false });
  bandRing(M, ring, bodyTop - 0.15, 0.45, 0.32, GTRIM, { soffit: false, minLen: 3 });
  bandRing(M, ring, roof - 0.2, 1.0, 0.75, GTRIM, { minLen: 3 });
  const rY = roof + 0.8, pr = simplifyRing(ring, 2.5);
  M.G.walls(TRIM, pr, rY, rY + 1.2);
  roofParapet(M, pr, rY, 1.2, { roof: 'concrete', wall: TRIM, coping: TRIM });
  const top = y0 + s.top;
  const capTop = crownOf(C, ring, rY, top, s);
  aviationTop(M, ring, rY + 1.2, 3);
  if (capTop > 60) aviation(M, centreOf(ring)[0], capTop, centreOf(ring)[1]);
}

/** The crown above the roof by type; returns the height of its apex. */
function crownOf(C: Campus, ring: V2[], rY: number, top: number, s: Spec): number {
  const M = C.M;
  let y = rY, cur = ring;
  // set-back tiers of tall arches (premium towers and Anchorage)
  const tiers = s.crown === 'premium' || s.crown === 'anchorage' ? s.tiers ?? 1 : 0;
  for (let k = 0; k < tiers; k++) {
    const tierH = s.crown === 'anchorage' ? 5.2 : k === 0 ? 2 * s.fl : s.fl + 0.6;
    if (top - y < tierH + 3.5) break;
    let next = inset(cur, k === 0 ? 2.2 : 2.8);
    if (next.length < 3 || insetShare(cur, k === 0 ? 2.2 : 2.8) < 0.4) next = centralBox(cur, 0.62, 0.66, 40, 30).ring;
    M.G.walls(CWALL, next, y - 0.3, y + tierH);
    for (const e of ringEdges(next, 1.0)) if (e.len >= 3) arcade(M, e, y + 0.2, y + tierH - 0.3, { bay: 3.4, pier: GTRIM, flat: true, share: 0.7 });
    bandRing(M, next, y + tierH - 0.1, 0.8, 0.55, GTRIM);
    M.G.walls(TRIM, next, y + tierH + 0.7, y + tierH + 1.6);
    roofParapet(M, next, y + tierH + 0.7, 0.9, { roof: 'concrete', wall: TRIM, coping: TRIM });
    // urns on the lower roof's outer corners
    for (const p of outerCorners(inset(cur, 0.9), 2, 8)) M.G.post(GTRIM, p[0], p[1], y + 1.2, y + 2.6, 0.45, 0.3, 6);
    y += tierH + 0.7;
    cur = next;
  }
  // the central pavilion (lift rooms and tanks dressed up) with its hipped roof or dome, up to the published height
  // Bay View and Anchorage carry a broad hipped roof over most of the crown (2015 photograph, developer's images)
  const broad = s.crown === 'bay' || s.crown === 'anchorage';
  const box = broad ? centralBox(cur, 0.62, 0.62, 28, 16) : centralBox(cur, 0.36, 0.46, 15, 10);
  const room = top - y;
  if (s.dome) {
    const r = Math.min(box.W, box.L) * 0.5, rise = Math.min(r * 1.05, room * 0.55);
    const drum = Math.max(1.5, room - rise - 0.6);
    M.G.post(CWALL, box.c[0], box.c[1], y - 0.3, y + drum, r, r, 16);
    M.G.post(GTRIM, box.c[0], box.c[1], y + drum, y + drum + 0.6, r + 0.4, r + 0.4, 16);
    domeCap(M, box.c, r, y + drum + 0.6, Math.max(1, room - drum - 1.6), s.roof, 14, 5);
    M.G.post(TRIM, box.c[0], box.c[1], top - 1.0, top, 0.25, 0.08, 6);
  } else if (broad) {
    // the broad hipped roof starts at the crown's roof and rises to the published height
    M.G.prism(CWALL, box.ring, y - 0.3, y + 0.5);
    hipRoof(M, box.c, box.ang, box.L, box.W, y + 0.5, Math.max(1.5, top - y - 0.5), s.roof, { over: 0.8 });
  } else {
    const rise = Math.min(box.W * 0.45, Math.max(1.6, room * 0.5));
    const wallH = Math.max(0.8, room - rise - 0.5);
    M.G.prism(CWALL, box.ring, y - 0.3, y + wallH);
    bandRing(M, box.ring, y + wallH - 0.1, 0.5, 0.4, GTRIM);
    hipRoof(M, box.c, box.ang, box.L, box.W, y + wallH + 0.4, Math.max(0.8, top - (y + wallH + 0.4)), s.roof, { over: 0.6 });
    if (room > 6) for (const e of ringEdges(box.ring, 2)) arcade(M, e, y + 0.3, y + wallH - 0.4, { bay: 3.0, pier: null, share: 0.6, width: 0.5 });
  }
  // corner kiosks of the earlier towers
  if (s.kiosks) {
    for (const p of outerCorners(inset(ring, 1.6), 4, 10)) kiosk(M, p, rY, 2.6, 3.0, { wall: CWALL, trim: GTRIM, cap: s.roof === TERRA ? 'pyramid' : 'dome', capMat: s.roof === 'roofRed' ? 'white' : s.roof });
  }
  // solar arrays on the roof either side of the pavilion (imagery: Seawood, Amalfi, Anchorage)
  if (s.solar) {
    const ax = centralBox(cur, 1, 1, 200, 200);
    const ca = Math.cos(ax.ang), sa = Math.sin(ax.ang);
    for (const sgn of [-1, 1]) {
      const c: V2 = [box.c[0] + ca * sgn * (box.L / 2 + 6), box.c[1] + sa * sgn * (box.L / 2 + 6)];
      const r: V2[] = ellipse(c, 6, 5, 8, ax.ang).filter((p) => inside(p, inset(cur, 1.5)));
      if (r.length >= 5) solar(M, r, y + 0.1, { margin: 0.2, row: 2.6, seg: 5, angle: ax.ang });
    }
  } else if (s.crown !== 'bay') {
    const c = box.c, ca = Math.cos(box.ang), sa = Math.sin(box.ang);
    tanks(M, [[c[0] + ca * (box.L / 2 + 2.5), c[1] + sa * (box.L / 2 + 2.5)], [c[0] - ca * (box.L / 2 + 2.5), c[1] - sa * (box.L / 2 + 2.5)]].filter((p) => inside(p as V2, inset(cur, 1))) as V2[], y, 'black');
  }
  return top;
}

// ================================================================================================== low buildings

/** A clubhouse: cream walls, an arcade of tall arched windows on the ground floor, punched windows above, white cornice. */
function clubhouse(C: Campus, ring: V2[], h: number, o: { roof: MKey | null; pool: boolean }) {
  const M = C.M, st = seat(M, ring), y0 = st.y, top = y0 + h;
  M.G.walls(BODY, ring, st.lo - 1.5, top);
  for (const e of ringEdges(ring, 2)) {
    arcade(M, e, y0 + 0.3, y0 + 5.0, { bay: 4.2, pier: TRIM, pierD: 0.3, share: 0.9, width: 0.6 });
    if (h > 7) punchFace(M, e, y0 + 5.4, top - 0.6, { wall: BODY, floor: 3.4, bay: 3.6, win: [1.6, 1.6], share: 0.6, mode: 'retail', minLen: 6 });
  }
  bandRing(M, ring, y0 + 5.0, 0.5, 0.3, TRIM);
  bandRing(M, ring, top - 0.4, 0.8, 0.5, GTRIM);
  if (o.roof) {
    const b = centralBox(ring, 0.96, 0.96, 200, 200);
    hipRoof(M, b.c, b.ang, b.L, b.W, top + 0.4, b.W * 0.22, o.roof, { over: 0.9 });
  } else {
    M.G.walls(TRIM, ring, top + 0.4, top + 1.3);
    roofParapet(M, ring, top + 0.4, 0.9, { roof: 'concrete', wall: TRIM, coping: TRIM });
    // a white pergola on part of the roof terrace
    const b = centralBox(ring, 0.4, 0.5, 14, 8);
    for (const p of b.ring) M.G.post(TRIM, p[0], p[1], top + 0.4, top + 3.2, 0.18, 0.18, 6);
    for (let k = 0; k < 4; k++) M.G.beam(TRIM, [b.ring[k][0], top + 3.2, b.ring[k][1]], [b.ring[(k + 1) % 4][0], top + 3.2, b.ring[(k + 1) % 4][1]], 0.25, 0.3);
  }
  if (o.pool) {
    const es = ringEdges(ring, 4).sort((a, b) => b.len - a.len);
    const e = es[0];
    if (e) {
      const c = at(e, e.len / 2, 10);
      pool(C, c, Math.atan2(e.t[1], e.t[0]), Math.min(18, e.len * 0.6), 8);
    }
  }
}

/** A pool on a raised deck: stone paving 0.35 m up round the water, the water a little below its rim, loungers along one side. */
function pool(C: Campus, c: V2, ang: number, L: number, W: number) {
  const M = C.M, g = M.g(c[0], c[1]);
  const outer = boxRing(c, ang, L + 6, W + 6), water = boxRing(c, ang, L, W);
  M.G.walls('stone', outer, g - 0.6, g + 0.35);
  capHoles(M, 'stone', outer, [water], g + 0.35);
  wallsIn(M, 'paintCyan', water, g + 0.05, g + 0.35);
  M.G.cap('water', water, g + 0.22);
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let k = 0; k < 6; k++) {
    const u = -L / 2 + 1.5 + (k * (L - 3)) / 5;
    const p: V2 = [c[0] + ca * u - sa * (W / 2 + 1.6), c[1] + sa * u + ca * (W / 2 + 1.6)];
    M.G.box('white', p[0], g + 0.55, p[1], 0.7, 0.3, 1.9, -ang + Math.PI / 2);
  }
}

function boxRing(c: V2, ang: number, L: number, W: number): V2[] {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const P = (u: number, v: number): V2 => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  return [P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, W / 2), P(-L / 2, W / 2)];
}

/** The two-storey podium between Edina, Tiana and Bay View: arcaded front, a landscaped roof deck with palms. */
function podiumDeck(C: Campus, ring: V2[], h: number) {
  const M = C.M, st = seat(M, ring), y0 = st.y, top = y0 + h;
  M.G.walls(BODY, ring, st.lo - 1.5, top);
  for (const e of ringEdges(ring, 3)) arcade(M, e, y0 + 0.3, top - 0.8, { bay: 4.5, pier: TRIM, pierD: 0.25, share: 0.7, width: 0.55 });
  bandRing(M, ring, top - 0.5, 0.7, 0.4, TRIM);
  M.G.walls(TRIM, ring, top + 0.2, top + 1.2);
  roofParapet(M, ring, top + 0.2, 1.0, { roof: 'stone', wall: TRIM, coping: TRIM });
  const deck = C.deck(top + 0.2, y0);
  const inner = inset(ring, 4);
  if (inner.length >= 3) {
    const c = centreOf(inner);
    M.G.prism('grass', inset(inner, 1.5), top + 0.2, top + 0.6, 'grass');
    for (let k = 0; k < 5; k++) { const t = (k / 5) * Math.PI * 2; const p: V2 = [c[0] + Math.cos(t) * 9, c[1] + Math.sin(t) * 9]; if (inside(p, inner)) deck.palm(p[0], p[1], 6 + M.rand() * 2); }
  }
}

/** The school (HUS): five storeys of ribbon windows between white bands, a white cornice and roof tanks. */
function schoolBlock(C: Campus, ring: V2[], h: number) {
  const M = C.M, st = seat(M, ring), y0 = st.y, top = y0 + Math.max(12, h);
  M.G.walls(BODY, ring, st.lo - 1.5, top);
  for (const e of ringEdges(ring, 2)) punchFace(M, e, y0 + 0.4, top - 0.6, { wall: BODY, floor: 3.8, bay: 3.0, win: [2.3, 1.8], sill: 0.9, share: 0.15, mode: 'office', minLen: 5 });
  for (let y = y0 + 3.8; y < top - 1; y += 3.8) bandRing(M, ring, y - 0.1, 0.35, 0.2, TRIM);
  bandRing(M, ring, top - 0.3, 0.8, 0.5, TRIM);
  M.G.walls(TRIM, ring, top + 0.5, top + 1.4);
  roofParapet(M, ring, top + 0.5, 0.9, { roof: 'concrete', wall: TRIM, coping: TRIM });
  const c = centreOf(ring);
  tanks(M, [[c[0] + 4, c[1]], [c[0] - 4, c[1]], [c[0], c[1] + 4]].filter((p) => inside(p as V2, ring)) as V2[], top + 0.5, 'white');
}

/** The project office: a single-storey classical pavilion with a white colonnade on every face and a terracotta roof. */
function projectOffice(C: Campus, ring: V2[], h: number) {
  const M = C.M, st = seat(M, ring), y0 = st.y, top = y0 + Math.max(5, h - 1.6);
  M.G.walls(CWALL, ring, st.lo - 1.5, top);
  for (const e of ringEdges(ring, 3)) {
    arcade(M, e, y0 + 0.4, top - 0.6, { bay: 3.6, pier: null, share: 0.95, width: 0.6, lit: warm('glass') });
    const n = Math.max(2, Math.round(e.len / 3.6));
    for (let k = 0; k <= n; k++) { const p = at(e, (k * e.len) / n, 1.4); M.G.post(GTRIM, p[0], p[1], y0, top, 0.28, 0.24, 8); }
  }
  bandRing(M, inset(ring, -1.4), top - 0.1, 0.6, 0.3, GTRIM);
  const b = centralBox(ring, 1.0, 1.0, 200, 200);
  hipRoof(M, b.c, b.ang, b.L + 3, b.W + 3, top + 0.5, (b.W + 3) * 0.2, TERRA, { over: 0.4 });
}

/** Bay Haven: villas of two storeys and a roof terrace in three rows; the southern ones still bare concrete frames. */
function villas(C: Campus) {
  const M = C.M;
  const walls: MKey[] = ['cream', 'offwhite', 'cream', 'white'];
  for (const row of VILLA_ROWS) {
    const dx = row.b[0] - row.a[0], dz = row.b[1] - row.a[1], L = Math.hypot(dx, dz), t: V2 = [dx / L, dz / L];
    const ang = Math.atan2(t[1], t[0]), step = L / row.n;
    for (let k = 0; k < row.n; k++) {
      const c: V2 = [row.a[0] + t[0] * step * (k + 0.5), row.a[1] + t[1] * step * (k + 0.5)];
      const r = boxRing(c, ang, step - 1.6, row.w - 4);
      const g = seat(M, r);
      const frame = row.frames.includes(k);
      if (frame) {
        // a bare frame: slabs at each floor, corner columns, the dark inside
        M.G.walls('darkConcrete', inset(r, 0.8), g.lo - 1, g.y + 6.6);
        for (const y of [g.y + 0.4, g.y + 3.6, g.y + 6.8]) M.G.prism('concrete', r, y - 0.25, y, 'concrete');
        for (const p of r) M.G.box('concrete', p[0], g.y + 3.4, p[1], 0.45, 6.8, 0.45);
        continue;
      }
      const w = walls[Math.floor(M.rand() * walls.length)];
      M.G.walls(w, r, g.lo - 1, g.y + 7.0);
      for (const e of ringEdges(r, 3)) punchFace(M, e, g.y + 0.3, g.y + 6.8, { wall: w, floor: 3.3, bay: 3.2, win: [1.8, 1.9], sill: 0.6, share: 0.45, minLen: 5, margin: 1.0 });
      bandRing(M, r, g.y + 3.3, 0.3, 0.25, TRIM);
      M.G.walls(TRIM, r, g.y + 7.0, g.y + 8.0);
      roofParapet(M, r, g.y + 7.0, 1.0, { roof: 'stone', wall: TRIM, coping: TRIM });
      // the roof terrace room with its pergola
      const rr = boxRing([c[0] - t[0] * 2, c[1] - t[1] * 2], ang, (step - 1.6) * 0.45, (row.w - 4) * 0.5);
      M.G.prism(w, rr, g.y + 7.0, g.y + 10.0, TRIM);
      if (M.rand() < 0.22) C.grove.tree(c[0] + t[1] * (row.w / 2 - 1), c[1] - t[0] * (row.w / 2 - 1), 1.8 + M.rand() * 0.8);
    }
  }
}

// ================================================================================================== grounds

/** The cricket ground (pitch strip, boundary rope, sight screens), the tennis and basketball courts, the football ground's goals. */
function sportsGrounds(C: Campus) {
  const M = C.M;
  // cricket: the pitch strip along the oval's long axis, the boundary rope, white sight screens beyond each end
  const cc = centreOf(CRICKET);
  let far: V2 = CRICKET[0], fd = 0;
  for (const p of CRICKET) { const d = Math.hypot(p[0] - cc[0], p[1] - cc[1]); if (d > fd) { fd = d; far = p; } }
  const ax: V2 = [(far[0] - cc[0]) / fd, (far[1] - cc[1]) / fd], ang = Math.atan2(ax[1], ax[0]);
  const g = M.g(cc[0], cc[1]);
  M.G.prism('sand', boxRing(cc, ang, 20.1, 3.05), g - 0.3, g + 0.12, 'sand');
  for (const s of [-1, 1]) {
    const p: V2 = [cc[0] + ax[0] * s * 10.06, cc[1] + ax[1] * s * 10.06];
    for (const o of [-0.11, 0, 0.11]) M.G.post('white', p[0] - ax[1] * o, p[1] + ax[0] * o, g + 0.12, g + 0.83, 0.02, 0.02, 4);
    const q: V2 = [cc[0] + ax[0] * s * (fd + 4), cc[1] + ax[1] * s * (fd + 4)];
    M.G.box('white', q[0], M.g(q[0], q[1]) + 2.2, q[1], 0.3, 4.2, 10, -ang);
  }
  const rope = inset(CRICKET, 4);
  for (const e of ringEdges(rope, 1)) {
    const a = e.a, b = e.b, ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    M.G.beam('white', [a[0], ga + 0.18, a[1]], [b[0], gb + 0.18, b[1]], 0.12, 0.12);
  }
  // courts: a raised court surface with lines, posts, and a chain-link fence
  court(C, TENNIS, 'roofGreen', true);
  court(C, BASKET, 'boxBlue', false);
  // the football ground east of Bridgewood (Google Maps "HoH football ground"): two sets of goalposts
  for (const p of [[-293, -118], [-229, -128]] as V2[]) {
    const gp = M.g(p[0], p[1]), a = -1.42;
    const tx = Math.cos(a), tz = Math.sin(a);
    for (const s of [-1, 1]) M.G.post('white', p[0] - tz * s * 3.66, p[1] + tx * s * 3.66, gp, gp + 2.44, 0.07, 0.07, 6);
    M.G.beam('white', [p[0] - tz * 3.66, gp + 2.44, p[1] + tx * 3.66], [p[0] + tz * 3.66, gp + 2.44, p[1] - tx * 3.66], 0.12, 0.12);
  }
}

function court(C: Campus, ring: V2[], surf: MKey, tennis: boolean) {
  const M = C.M, st = seat(M, ring), y = st.y + 0.12;
  M.G.prism(surf, ring, st.lo - 0.4, y, surf);
  const inner = inset(ring, 2.5);
  for (const e of ringEdges(inner, 1)) M.G.beam('marking', [e.a[0], y + 0.01, e.a[1]], [e.b[0], y + 0.01, e.b[1]], 0.1, 0.02);
  const es = ringEdges(ring, 1).sort((a, b) => b.len - a.len);
  if (tennis && es[0] && es[1]) {
    const m1 = at(es[0], es[0].len / 2, -0.4), m2 = at(es[1], es[1].len / 2, -0.4);
    M.G.beam('white', [m1[0], y + 0.95, m1[1]], [m2[0], y + 0.95, m2[1]], 0.06, 0.06);
    M.G.beam('darkSteel', [m1[0], y + 0.5, m1[1]], [m2[0], y + 0.5, m2[1]], 0.03, 0.9);
  } else if (es[2] && es[3]) {
    for (const e of [es[2], es[3]]) { const p = at(e, e.len / 2, -1.2); M.G.post('steel', p[0], p[1], y, y + 3.4, 0.08, 0.08, 6); M.G.box('white', p[0] - e.n[0] * 0.5, y + 3.3, p[1] - e.n[1] * 0.5, 1.8, 1.05, 0.08, -Math.atan2(e.t[1], e.t[0])); }
  }
  // the fence: posts every 3 m and two rails
  for (const e of ringEdges(ring, 1)) {
    const n = Math.max(1, Math.round(e.len / 6));
    for (let k = 0; k <= n; k++) { const p = at(e, (k * e.len) / n); M.G.post('darkSteel', p[0], p[1], y, y + 3.0, 0.05, 0.05, 4, true); }
    for (const yy of [y + 1.0, y + 3.0]) M.G.beam('darkSteel', [e.a[0], yy, e.a[1]], [e.b[0], yy, e.b[1]], 0.05, 0.05);
  }
}

/**
 * The entrance off OMR: a classical gateway across both carriageways of Buckingham Boulevard (side pavilions with
 * domes, a taller centre on the median, colonnaded spans over the drives), a fountain basin in front.
 */
function entrance(C: Campus) {
  const M = C.M;
  const a: V2 = [-97, 414], b: V2 = [-50, 410];
  const e = edgeOf(a, b, [-72, 460]);
  const rot = Math.atan2(-e.t[1], e.t[0]);
  const yAt = (p: V2) => M.g(p[0], p[1]);
  const pav = (u: number, w: number, h: number, dome: number, pediment: boolean) => {
    const p = at(e, u, 0), g = yAt(p);
    const r = [at(e, u - w / 2, w * 0.4), at(e, u + w / 2, w * 0.4), at(e, u + w / 2, -w * 0.4), at(e, u - w / 2, -w * 0.4)];
    M.G.walls(CWALL, r, g - 1, g + h);
    for (const ed of ringEdges(r, 1)) arcade(M, ed, g + 0.4, g + h - 1.2, { bay: w / 2, pier: null, share: 0.9, width: 0.55, lit: warm('glass') });
    M.G.box(GTRIM, p[0], g + h + 0.25, p[1], w + 0.8, 0.5, w * 0.8 + 0.8, rot);
    for (const s of [-1, 1]) { const q = at(e, u + s * (w / 2 - 0.4), 0.5 + w * 0.4); M.G.post(GTRIM, q[0], q[1], g, g + h, 0.35, 0.3, 8); }
    if (pediment) {
      const a2 = at(e, u - w / 2 - 0.4, w * 0.4 + 0.45), b2 = at(e, u + w / 2 + 0.4, w * 0.4 + 0.45), c2 = at(e, u, w * 0.4 + 0.45);
      M.G.triF(GTRIM, [a2[0], g + h + 0.5, a2[1]], [b2[0], g + h + 0.5, b2[1]], [c2[0], g + h + 2.4, c2[1]], [e.n[0], 0, e.n[1]]);
    }
    M.G.post(CWALL, p[0], p[1], g + h + 0.5, g + h + 1.8, w * 0.32, w * 0.32, 12);
    domeCap(M, p, w * 0.32, g + h + 1.8, dome, 'cream@0.5', 12, 4);
    M.G.post(GTRIM, p[0], p[1], g + h + 1.8 + dome, g + h + 3.0 + dome, 0.15, 0.05, 6);
  };
  const L = e.len;
  pav(1.5, 6, 8.5, 2.4, false);
  pav(L - 1.5, 6, 8.5, 2.4, false);
  pav(L * 0.5, 7, 11, 3.0, true);
  // the spans over the two drives: an entablature on paired columns
  for (const [u0, u1] of [[4.5, L * 0.5 - 3.5], [L * 0.5 + 3.5, L - 4.5]] as [number, number][]) {
    const p = at(e, u0, 0), q = at(e, u1, 0), gp = yAt(p), gq = yAt(q);
    M.G.beam(GTRIM, [p[0], gp + 7.6, p[1]], [q[0], gq + 7.6, q[1]], 1.6, 1.4);
    M.G.beam(CWALL, [p[0], gp + 8.6, p[1]], [q[0], gq + 8.6, q[1]], 1.2, 0.8);
    // a balustrade of small posts on the span
    const nb = Math.max(2, Math.round((u1 - u0) / 1.6));
    for (let k = 0; k <= nb; k++) { const b = at(e, u0 + ((u1 - u0) * k) / nb, 0), gb = yAt(b); M.G.box(GTRIM, b[0], gb + 9.35, b[1], 0.22, 0.7, 0.22, rot); }
  }
  // the fountain in front, on the median
  const f = at(e, L * 0.5, 9), gf = yAt(f);
  M.G.post('stone', f[0], f[1], gf - 0.5, gf + 0.6, 5.5, 5.8, 20);
  M.G.post('water', f[0], f[1], gf + 0.6, gf + 0.62, 5.1, 5.1, 20);
  M.G.post('stone', f[0], f[1], gf + 0.6, gf + 1.8, 0.9, 1.2, 10);
  M.G.post('white@0.5', f[0], f[1], gf + 1.8, gf + 4.2, 0.08, 0.45, 8);
  for (let k = 0; k < 6; k++) { const t = (k / 6) * Math.PI * 2; M.G.post('white@0.5', f[0] + Math.cos(t) * 3.4, f[1] + Math.sin(t) * 3.4, gf + 0.6, gf + 2.0, 0.05, 0.22, 5); }
}

/** Buckingham Boulevard: palms on the median, lamps along the outer side of both drives, the two roundabouts. */
function boulevard(C: Campus) {
  const M = C.M;
  const post = M.unit('box', 'darkSteel'), head = M.unit('box', 'lamp', false);
  for (const [line, other] of [[BLVD_IN, BLVD_OUT], [BLVD_OUT, BLVD_IN]] as [V2[], V2[]][]) {
    let s = 0;
    for (let i = 0; i + 1 < line.length; i++) {
      const e = edgeOf(line[i], line[i + 1]);
      for (let u = (30 - (s % 30)) % 30; u < e.len; u += 30) {
        // the lamp stands on the side away from the other drive
        const c = at(e, u, 0), xo = lerpX(other, c[1]);
        const side = xo === null || Math.abs(at(e, u, 5.2)[0] - xo) > Math.abs(at(e, u, -5.2)[0] - xo) ? 1 : -1;
        const p = at(e, u, side * 5.2), g = M.g(p[0], p[1]);
        M.put(post, p[0], g - 0.3, p[1], 0, 0.16, 8.3, 0.16);
        M.put(head, p[0] - e.n[0] * side * 0.7, g + 7.9, p[1] - e.n[1] * side * 0.7, -Math.atan2(e.t[1], e.t[0]) + Math.PI / 2, 1.6, 0.22, 0.5);
      }
      s += e.len;
    }
  }
  // palms down the median between the drives, from the gate to the first roundabout
  for (let z = 150; z < 400; z += 30) {
    const xi = lerpX(BLVD_IN, z), xo = lerpX(BLVD_OUT, z);
    if (xi === null || xo === null) continue;
    C.grove.palm((xi + xo) / 2, z, 8 + M.rand() * 2.5);
  }
  roundabout(C, [-45.9, 104.8], 11, { feature: 'fountain', palms: 3 });
  roundabout(C, [-137.1, 39.3], 6.5, { feature: 'palms', palms: 2 });
}

function lerpX(line: V2[], z: number): number | null {
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i], b = line[i + 1];
    if ((a[1] - z) * (b[1] - z) <= 0 && a[1] !== b[1]) return a[0] + (b[0] - a[0]) * ((z - a[1]) / (b[1] - a[1]));
  }
  return null;
}

/** Shade trees and palms round the towers, along the canal-side road and in the gaps; kept clear of every building. */
function planting(C: Campus, towers: V2[][], sites: V2[][]) {
  const M = C.M;
  const blds = C.kit.features(C.lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r).map((x) => inset(x.ring!, -3));
  const keep = [...towers.map((t) => inset(t, -6)), ...blds, inset(VILLA_BLOCK, -2), inset(CRICKET, -2)];
  const ok = (p: V2) => !keep.some((k) => inside(p, k)) && sites.some((s) => inside(p, inset(s, 3)));
  let n = 0;
  for (const t of towers) {
    for (const e of ringEdges(inset(t, -11), 10)) {
      for (let u = 5; u < e.len - 4 && n < 20; u += 28) {
        const p = at(e, u);
        if (!ok(p)) continue;
        if (M.rand() < 0.45) C.grove.palm(p[0], p[1], 8 + M.rand() * 3); else C.grove.tree(p[0], p[1], 3.2 + M.rand() * 1.6);
        n++;
      }
    }
  }
  // the tree-lined road along the canal (the site's eastern edge)
  const site = sites[0];
  if (site) {
    for (const e of ringEdges(inset(site, 7), 40)) {
      if (e.n[1] > -0.8) continue;
      for (let u = 10; u < e.len - 10; u += 60) { const p = at(e, u); if (ok(p)) C.grove.tree(p[0], p[1], 3.6 + M.rand() * 1.4); }
    }
  }
}

