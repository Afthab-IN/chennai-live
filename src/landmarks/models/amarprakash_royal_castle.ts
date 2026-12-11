// Amarprakash The Royal Castle, Thirumudivakkam: Amarprakash's gated township of 18 stilt-parking blocks round a school
// playing field off Sudir Surana Salai, with Club Aurum, its six-storey clubhouse with a rooftop sky pool, and the
// on-campus CBSE school (Sree Shanthi Anand Vidyalaya). 987 homes, handed over in one day; ready to occupy.
//
// MAPPED (read from the record at build time): the site outline (ring_ll traced from Esri and Google imagery, suppression
// "inside"); the blocks on their OSM footprints at their Google 2.5D heights: the arc of ten blocks w596878224, 226, 228,
// 229, 230, 231, 232, 233, 234, 235, blocks P, Q and R w596878217, 218, 219 (Google Maps places "Block P/Q/R") and the
// long north block w596878220; the east tower t402074_1433740 (traced satellite footprint, 34.6 m); Club Aurum
// w596878236 (34.5 m) and its annex o36a88868-1eb7-40 (25 m); the school w596878222 (11.4 m); every other footprint the
// tiles leave to the model (sheds, booths) by size and height.
// NOT IN ANY DATASET, TRACED FROM THE GOOGLE 2.5D RASTER (Open Buildings 2.5D Temporal, June 2023, 0.5 m): the two long
// blocks north-east of the field (22 and 18 m; no footprint in OSM, Google, Microsoft or Overture) and the full outline
// of the second east tower (27 m; the satellite has only slivers of it: t402053_1433744, occ89d20f, o6a68a334,
// oecc9530c). Kept here in the model frame, anchored on w596878220. With them the count is 18 blocks, as listed.
// HEIGHTS: listings give stilt + 8 floors (nobroker.in, chennaiproperties.com); the 2.5D reads 18 to 29 m on the
// blocks, which are drawn at those measured heights with a 3.2 m stilt and about 2.9 m storeys.
// CLUB AURUM: the developer's page (amarprakash.in/projects/royal_castle) calls it a three-level grand clubhouse with a
// sky pool on its sixth floor; its night photograph shows six storeys: terracotta and copper bands across the left half,
// a glazed centre crossed by a diagonal steel lattice, a grey and white chequered panel bay on the right, terracotta end
// columns, a lit glass ground floor. Which building it is was read from the Google Maps pins ("Amarprakash The Royal
// Castle" and "Amarprakash office" stand on w596878236 and its annex): a guess.
// STYLE (developer's photograph dsc_3004.jpg): cream walls, stacks of mustard-yellow balcony recesses with terracotta
// back walls and black railings, small windows with louvred ventilators, a stilt storey on yellow columns.
// STATE IN NOVEMBER 2026: complete and lived in.
// ILLUSTRATED: the facade rhythm, balcony stacks, roof lift rooms and black tanks, Club Aurum's facade (from the photo)
// and its rooftop pool, the gates (where the mapped internal roads cross the outline; the main one, with THE ROYAL
// CASTLE in plain letters, on the east side towards Sudir Surana Salai, a guess), the boundary wall, cars under the
// stilts, lamps and planting, lit windows.
// Sources: amarprakash.in (Royal Castle page: 15.9 acres, Club Aurum, sky pool, CBSE school, 987 homes handed over;
// site plan; Club Aurum night view); nobroker.in, 99acres.com, chennaiproperties.com (18 towers, stilt + 8); Google Maps
// places (Blocks E to J, P, Q, R); Esri World Imagery and Google imagery 2026; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type Edge, type MKey, type V2, at, braces, centreOf, inset, ringArea, ringEdges, seat } from './_campus';
import { block, roofParapet, warm } from './_modern';
import { siteRings } from './_itparks';
import { bandRing, punchFace, simplifyRing } from './_residential';
import { type AptStyle, anchored, aptBlock, boundary, grounds, pool, rest, roadLamps, siteGates } from './_amarprakash';

const STYLE: AptStyle = {
  wall: 'cream', trim: 'offwhite', balc: 'ochre', recess: 'terracotta', stilt: 3.2, floor: 2.9, bay: 3.6,
  share: 0.24, every: 3, crown: 'ochre', parapet: 1.1,
};
const BLOCKS = ['w596878224', 'w596878226', 'w596878228', 'w596878229', 'w596878230', 'w596878231', 'w596878232', 'w596878233',
  'w596878234', 'w596878235', 'w596878217', 'w596878218', 'w596878219', 'w596878220', 't402074_1433740'];
/** satellite slivers of the second east tower (covered by its traced outline) */
const SLIVERS = ['t402053_1433744', 'occ89d20f-7ce8-4a', 'o6a68a334-5769-44', 'oecc9530c-eb61-48'];
const CLUB = 'w596878236', ANNEX = 'o36a88868-1eb7-40', SCHOOL = 'w596878222';
/** pieces of the club and annex the satellite splits off */
const CLUB_BITS = ['o2cc6ab4f-c409-45', 'oc2f71ef2-d94f-4c', 'o07c1e871-0251-4e'];
const ANCHOR = 'w596878220', AT0: V2 = [-119.5, 0.9];
/** the school's playing field (kept open: no trees), traced from imagery, anchored on the school */
const FIELD: V2[] = [[-59.4, 68.7], [-104.9, -15.9], [-79.0, -41.8], [-53.2, -48.3], [-44.1, -30.0], [-24.7, -36.5], [13.0, 32.5]];
const SCHOOL_AT0: V2 = [-22.8, 64.6];
const TRACED: { h: number; ring: V2[] }[] = [
  { h: 22.0, ring: [[-146.2, 42.8], [-139.9, 41.9], [-137.5, 39.0], [-152.6, -13.3], [-158.0, -22.9], [-169.1, -17.3], [-164.0, -8.1]] },
  { h: 18.0, ring: [[-127.4, 36.7], [-124.9, 37.2], [-121.1, 33.6], [-123.6, 20.8], [-137.2, -22.7], [-139.2, -26.7], [-142.1, -27.0], [-145.7, -25.2], [-145.4, -18.0]] },
  { h: 27.0, ring: [[-127.8, -30.8], [-123.1, -30.4], [-114.0, -34.4], [-81.3, -43.0], [-76.9, -45.3], [-76.4, -51.1], [-73.1, -50.0], [-69.7, -45.5], [-63.5, -47.5], [-60.8, -50.0], [-63.3, -59.4], [-66.9, -64.3], [-92.8, -53.5], [-97.7, -54.4], [-124.5, -47.6], [-127.6, -46.0], [-130.3, -36.8]] },
];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 1987);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const keep: V2[][] = [];

  // ---------------------------------------------------------------- the 18 blocks
  for (const id of BLOCKS) {
    const f = kit.feature(lm, id);
    if (!f?.ring || f.ring.length < 3) { notes.push(`${id} is not in the record.`); continue; }
    done.add(id);
    aptBlock(C, f.ring, f.bh ?? 26, STYLE);
    keep.push(inset(f.ring, -4));
  }
  for (const t of TRACED) {
    const r = anchored(kit, lm, ANCHOR, AT0, t.ring);
    aptBlock(C, r, t.h, STYLE);
    keep.push(inset(r, -4));
  }
  for (const id of SLIVERS) done.add(id);

  // ---------------------------------------------------------------- Club Aurum, its annex, the school
  const club = kit.feature(lm, CLUB);
  const site0 = sites[0] ?? [];
  if (club?.ring) {
    done.add(CLUB);
    for (const id of CLUB_BITS) done.add(id);
    clubAurum(C, club.ring, club.bh ?? 34.5, centreOf(site0));
    keep.push(inset(club.ring, -4));
  }
  const annex = kit.feature(lm, ANNEX);
  if (annex?.ring) {
    done.add(ANNEX);
    clubAnnex(C, annex.ring, annex.bh ?? 25);
    keep.push(inset(annex.ring, -4));
  }
  const school = kit.feature(lm, SCHOOL);
  if (school?.ring) {
    done.add(SCHOOL);
    block(C.M, school.ring, school.bh ?? 11.4, 'punchedOffice', { wall: 'cream', floor: 3.6, plant: false });
    keep.push(inset(school.ring, -3));
  }

  // ---------------------------------------------------------------- everything else, gates, wall, grounds
  const n = rest(C, sites, done, keep);
  for (const f of kit.features(lm, (x) => (x.k === "building" || x.k === "footprint") && !!x.r)) if (done.has(f.id) && f.ring) keep.push(inset(f.ring, -2));
  const gates = siteGates(C, sites, { name: 'THE ROYAL CASTLE', main: club?.ring ? centreOf(club.ring) : undefined, mat: 'cream', trim: 'ochre', letters: 'gold@0.8' });
  boundary(C, sites, gates, { mat: 'cream' });
  roadLamps(C, sites, keep);
  keep.push(anchored(kit, lm, SCHOOL, SCHOOL_AT0, FIELD));
  grounds(C, sites, keep, { n: 70, spacing: 12, palms: 0.25 });

  C.build(group);
  notes.unshift(`The Royal Castle: 18 cream stilt-parking blocks with mustard balcony stacks at their Google 2.5D heights (15 on OSM and satellite footprints, 3 traced from the 2.5D raster), Club Aurum with its glass lattice front and rooftop sky pool, the school, ${n} small buildings, gates and the boundary wall. Facades, the club's front, gates and planting are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * Club Aurum: six storeys on a lit glass ground floor; on its front, terracotta and copper bands across the left part, a
 * glazed centre under a diagonal steel lattice and a chequered grey and white panel bay on the right; terracotta end
 * columns; the sky pool on the roof behind a glass balustrade, with a pergola.
 */
function clubAurum(C: Campus, ring: V2[], h: number, siteC: V2) {
  const M = C.M, st = seat(M, ring), y0 = st.y, plan = simplifyRing(ring, 1.5);
  const roof = y0 + Math.min(h, 30.5), fl = (roof - y0 - 5) / 5;
  M.G.walls('cladding', plan, st.lo - 1.5, roof + 1.2);
  // the front faces away from the site's centre (towards the drive off Sudir Surana Salai)
  const c = centreOf(plan);
  const out: V2 = [c[0] - siteC[0], c[1] - siteC[1]];
  const es = ringEdges(plan, 2);
  let front: Edge | undefined, best = -Infinity;
  for (const e of es) { const s = (e.n[0] * out[0] + e.n[1] * out[1]) / Math.hypot(out[0], out[1]) * Math.min(1, e.len / 20); if (s > best) { best = s; front = e; } }
  for (const e of es) {
    // the lit glass ground floor all round
    punchFace(M, e, y0, y0 + 5, { wall: 'cladding', glass: 'glass', lit: warm('glass'), floor: 5, bay: 4.2, win: [3.6, 3.6], sill: 0.3, share: 0.85, mode: 'retail', minLen: 4 });
    if (e === front) continue;
    // sides and back: terracotta bands with ribbon windows
    punchFace(M, e, y0 + 5, roof, { wall: 'cladding', floor: fl, bay: 3.6, win: [2.8, 1.8], sill: 0.9, share: 0.45, mode: 'office', minLen: 5 });
    for (let k = 1; k <= 5; k++) M.wallQuad('terracotta', e, 0.3, e.len - 0.3, y0 + 5 + k * fl - 0.55, y0 + 5 + k * fl - 0.1, 0.09);
  }
  if (front) {
    const L = front.len, a = L * 0.32, b = L * 0.7;
    // left: terracotta and copper bands, floodlit at night
    for (let k = 0; k < 5; k++) {
      const ya = y0 + 5 + k * fl;
      M.wallQuad('terracotta@0.45', front, 0.6, a, ya + 0.2, ya + fl * 0.62, 0.12);
      M.wallQuad('bronze@0.3', front, 0.6, a, ya + fl * 0.62, ya + fl - 0.15, 0.1);
    }
    // centre: glass behind a diagonal steel lattice
    M.wallQuad(warm('darkGlass'), front, a, b, y0 + 5, roof, 0.06);
    braces(C, front, a + 0.2, b - 0.2, y0 + 5.2, roof - 0.2, { n: 2, mat: 'steel', back: null, off: 0.35, w: 0.35 });
    for (let k = 1; k < 5; k++) M.wallQuad('steel', front, a, b, y0 + 5 + k * fl - 0.15, y0 + 5 + k * fl + 0.15, 0.3);
    // right: the chequered panel bay
    const cols = 4, rows = 10, w = (L - 0.6 - b) / cols, hh = (roof - y0 - 5.4) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const m: MKey = (i + j) % 2 ? 'white' : (i * 3 + j) % 5 === 0 ? 'darkGlass' : 'darkConcrete';
      M.wallQuad(m, front, b + i * w + 0.08, b + (i + 1) * w - 0.08, y0 + 5.2 + j * hh + 0.08, y0 + 5.2 + (j + 1) * hh - 0.08, 0.1);
    }
    // terracotta end columns and a white crown band, lit
    M.wallBox('terracotta@0.4', front, 0, 0.9, y0, roof + 1.2, 0.5);
    M.wallBox('terracotta@0.4', front, L - 0.9, L, y0, roof + 1.2, 0.5);
    M.wallBox('white@0.55', front, 0, L, roof - 0.4, roof + 1.2, 0.55);
  }
  bandRing(M, plan, y0 + 4.8, 0.45, 0.4, 'white', { soffit: true });
  roofParapet(M, plan, roof + 1.2, 0, { roof: 'sand' });
  // the sky pool: water in the middle of the roof deck, a glass balustrade, a pergola and lift room at the back
  const deckY = roof + 1.2;
  const pr = inset(plan, 4.5);
  if (pr.length >= 3 && ringArea(pr) > 40) {
    const ax = ringEdges(pr, 1).sort((p, q) => q.len - p.len)[0];
    const half = inset(pr, 1.2);
    pool(C, half.length >= 3 ? half : pr, deckY + 0.5, { deck: 'sand', loungers: 5 });
    if (ax) {
      const p = at(ax, ax.len / 2, 2.4);
      M.G.box('white', p[0], deckY + 2.6, p[1], Math.min(10, ax.len * 0.5), 0.25, 3.2, -Math.atan2(ax.t[1], ax.t[0]));
    }
  }
  for (const e of ringEdges(plan, 1)) M.wallQuad('glass', e, 0.2, e.len - 0.2, deckY, deckY + 1.15, -0.2);
  const ctr = centreOf(plan);
  M.G.box('cladding', ctr[0], deckY + 1.6, ctr[1], 4, 3.2, 4);
}

/** The annex beside the club: a cream block with ribbon windows and terracotta bands. */
function clubAnnex(C: Campus, ring: V2[], h: number) {
  const M = C.M, st = seat(M, ring), y0 = st.y, plan = simplifyRing(ring, 1.5), top = y0 + h;
  M.G.walls('cream', plan, st.lo - 1.5, top);
  const fl = 4.0;
  for (const e of ringEdges(plan, 1)) {
    punchFace(M, e, y0, y0 + 4.5, { wall: 'cream', glass: 'glass', lit: warm('glass'), floor: 4.5, bay: 4.2, win: [3.2, 3.2], sill: 0.4, share: 0.7, mode: 'retail', minLen: 4 });
    punchFace(M, e, y0 + 4.5, top - 1.2, { wall: 'cream', floor: fl, bay: 3.4, win: [2.4, 1.7], sill: 0.9, share: 0.4, mode: 'office', minLen: 5 });
  }
  bandRing(M, plan, y0 + 4.3, 0.4, 0.3, 'terracotta', { soffit: false });
  M.G.walls('offwhite', plan, top - 1.2, top);
  roofParapet(M, plan, top - 1.2, 1.2, { roof: 'concrete', wall: 'cream', coping: 'terracotta' });
}
