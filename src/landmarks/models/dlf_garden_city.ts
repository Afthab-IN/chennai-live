// DLF Garden City, Semmancheri: DLF's 53-acre gated township on the Thalambur (DLF Garden City) Road west of OMR,
// about 1,727 two and three bedroom flats in long rows of linked towers round landscaped courts, in two clusters either
// side of the road, finished from 2013 to 2014.
//
// MAPPED (read from the record at build time): the two residential outlines w237100005 (Cluster 2 and the north slab)
// and w237100084 (Cluster 1), suppression "inside"; the satellite footprints the tiles leave to the model at their
// measured heights: the long leg of Cluster 2's L o253ef7f0, the I slab oa2743114 and its south end ocb69f89b, the
// north slab o9538de53 (Towers 24 to 26 in Google Maps), Cluster 1's block o0ae9da90, the clubhouse block obe8f5deb, the
// Cluster 1 club od46c4ceb, the car park decks oc75c513e and o4068dfc1, and the small blocks, booths and sheds.
// NOT IN ANY DATASET, TRACED FROM THE GOOGLE 2.5D RASTER (Open Buildings 2.5D Temporal, June 2023): Cluster 1's long L,
// two of its three short blocks and the short leg of Cluster 2's L have no footprint in OSM, Google, Microsoft or
// Overture; their outlines were fitted to the raster (unions of one to three rectangles) and are kept here in the model
// frame, anchored on o0ae9da90 and o253ef7f0.
// HEIGHTS: listings give "19 floors" (Sulekha) and "20 floors" (Quikr); a 2009 forum post says DLF raised some towers
// from 19 to 29 floors. The 2.5D raster (80th percentile per slab) reads 63 to 90 m: Cluster 1's long leg 90 m, the I
// slab 84 to 92 m, Cluster 2's long leg 80 m, the north slab 78 m, the short blocks 64 to 77 m. A Street View check
// (February 2025, from the open land south-east of Cluster 1, 151 m from the block c1b) puts c1b's parapet at about
// 63.5 m and its pediments at 68 m, matching the raster there. Built with a 3.6 m stilt and 2.95 m storeys, each slab at
// the whole number of floors that fits its 2.5D height: 20 to 29 floors.
// THE BIG BLOCK ON THE ROAD obe8f5deb (2.5D 28 to 35 m): a windowless white box over a glazed ground floor, its walls
// in tall recessed panels with a lattice panel up one corner (Street View, April 2026), drawn as the clubhouse block.
// STATE IN NOVEMBER 2026: complete and lived in (ready to move in since 2013 and 2014). The north part of w237100005 is
// a cleared plot round an unfinished concrete podium (Google imagery 2026; the 2.5D reads 7 to 9 m there): drawn as a
// bare frame.
// STYLE (Google Street View, April 2026 on DLF Garden City Road and February 2025 across the open land): white walls,
// stacks of small balconies with white slab edges, punched windows (some with round heads), dark recessed lift slots
// between the linked towers, a white parapet with round-headed pediments over the bays and flat-capped corner turrets;
// white classical gate piers with lamps and iron railings on the road; the green "gardencity" sign at the gate.
// ILLUSTRATED: the joints and bays of the linked towers (every other 13 m module of the long faces set back 1.2 m), the
// window and balcony rhythm, the slots, the pediments and turrets, the lift rooms, the clubhouse's panels, the gates
// (placed where OSM's internal roads meet DLF Garden City Road), the planting, the lit windows. The gate sign is drawn
// in plain letters without DLF's logo.
// Sources: nobroker.in and dm8.in (1,727 units on 53 to 54 acres, 42 towers, ready since 2013 to 2014, clubhouse and
// pool); property.sulekha.com and quikr.com (19 and 20 floors); indianrealestateboard.com via search snippets (19 to 29
// floors, 2009); Google Maps places (Tower 1, 6, 24, 26, 34, 35; Cluster 1 and 2), Street View and satellite imagery
// 2026 (Airbus, Maxar); Google Open Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type Edge, type MKey, type V2, at, centreOf, edgeOf, inset, minor, ringArea, ringEdges, seat, warm } from './_campus';
import { block, parkingDeck, roofParapet, sign, tanks } from './_modern';
import { claimed, siteRings } from './_itparks';
import { inside } from './_airport';
import { aviationTop, bareFrame } from './_towersres';
import { bandRing, gable, outerCorners, punchFace, serrate, simplifyRing } from './_residential';

const STILT = 3.6, FL = 2.95;
const WALL: MKey = 'white', SHADE: MKey = 'offwhite', TRIM: MKey = 'white', GTRIM: MKey = 'white@0.4';

interface Slab { id?: string; key?: string; floors: number; anchor?: string }
/** the slabs: satellite footprints from the record, and the pieces traced from the 2.5D raster (model frame) */
const SLABS: Slab[] = [
  { id: 'o253ef7f0-bce9-47', floors: 25 },
  { key: 'c2Short', floors: 22, anchor: 'o253ef7f0-bce9-47' },
  { id: 'oa2743114-d41e-46', floors: 28 },
  { id: 'ocb69f89b-ce50-45', floors: 29 },
  { id: 'o9538de53-e77e-4d', floors: 24 },
  { id: 'o0ae9da90-3c90-41', floors: 22 },
  { key: 'c1LongN', floors: 28, anchor: 'o0ae9da90-3c90-41' },
  { key: 'c1LongS', floors: 28, anchor: 'o0ae9da90-3c90-41' },
  { key: 'c1Short', floors: 23, anchor: 'o0ae9da90-3c90-41' },
  { key: 'c1b', floors: 20, anchor: 'o0ae9da90-3c90-41' },
  { key: 'c1c', floors: 24, anchor: 'o0ae9da90-3c90-41' },
];
/** anchor centroids (model frame) when the traced pieces were fitted */
const ANCHORS: Record<string, V2> = { 'o253ef7f0-bce9-47': [-220.6, -78.3], 'o0ae9da90-3c90-41': [-104.3, 225.0] };
const TRACED: Record<string, V2[]> = {
  c2Short: [[-160.4, -14.7], [-213.5, -17.6], [-214.6, 4.2], [-161.7, 7.0]],
  c1LongN: [[-200.7, 73.6], [-204.1, 136.0], [-189.6, 136.0], [-186.3, 74.4]],
  c1LongS: [[-204.1, 136.0], [-207.6, 204.8], [-196.6, 205.4], [-192.5, 193.2], [-189.6, 136.0]],
  c1Short: [[-196.6, 205.4], [-196.9, 211.4], [-142.6, 214.3], [-141.6, 195.9], [-192.5, 193.2]],
  c1b: [[-33.6, 220.9], [-69.7, 216.4], [-72.5, 239.6], [-36.5, 244.0]],
  c1c: [[25.0, 216.0], [-14.3, 213.2], [-15.9, 236.6], [23.4, 239.3]],
};
/** the unfinished podium in the north of w237100005 (its walls are the satellite footprints there) */
const PODIUM_IDS = ['od11b8476-ea50-49', 'o74baf02a-fce9-4a', 'o25144601-72cc-42', 'occ634b41-8210-4b'];
const PARKING_IDS = ['oc75c513e-03f5-42', 'o4068dfc1-a8fc-4b'];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2013);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };

  // ---------------------------------------------------------------- the slabs of linked towers
  const slabs: V2[][] = [];
  for (const s of SLABS) {
    let r: V2[] | null = null;
    if (s.id) { r = ring(s.id); if (r) done.add(s.id); else notes.push(`The slab ${s.id} is not in the record.`); }
    else {
      const a = s.anchor ? ring(s.anchor) : null, ac = a ? centreOf(a) : ANCHORS[s.anchor ?? ''], a0 = ANCHORS[s.anchor ?? ''];
      r = TRACED[s.key!].map(([x, z]) => [x + ac[0] - a0[0], z + ac[1] - a0[1]] as V2);
    }
    if (!r) continue;
    slabs.push(r);
    dlfSlab(C, r, s.floors);
  }

  // ---------------------------------------------------------------- clubhouses, car parks, the unfinished podium
  const club = kit.feature(lm, 'obe8f5deb-b5ee-42');
  if (club?.ring) { done.add(club.id); clubBlock(C, club.ring, club.bh ?? 32, 4.4, true); }
  const club1 = kit.feature(lm, 'od46c4ceb-13d5-4f');
  if (club1?.ring) { done.add(club1.id); clubBlock(C, club1.ring, club1.bh ?? 15.5, 4.6, false); }
  for (const id of PARKING_IDS) {
    const f = kit.feature(lm, id);
    if (!f?.ring) continue;
    done.add(f.id);
    const g = seat(M, f.ring);
    parkingDeck(M, f.ring, g.y, 2, Math.max(2.8, (f.bh ?? 6.8) / 2.3), { roofCars: 0.5, lamps: true });
  }
  for (const id of PODIUM_IDS) {
    const f = kit.feature(lm, id);
    if (!f?.ring) continue;
    done.add(f.id);
    const g = seat(M, f.ring);
    bareFrame(M, f.ring, g.y, g.y + Math.min(8, f.bh ?? 7), { floor: 3.6, bay: 6, recess: 1.0, open: false, walled: 0.15, wallMat: 'stone' });
  }

  // ---------------------------------------------------------------- every other footprint the tiles leave to the model
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    const c = centreOf(f.ring);
    if (slabs.some((t) => inside(c, inset(t, -3)))) continue;
    const h = f.bh ?? f.h ?? 4, A = ringArea(f.ring);
    if (h < 5.5) block(M, f.ring, Math.max(2.8, h), A < 60 ? 'house' : 'shed', { roof: 'steel', wall: 'offwhite' });
    else minor(C, f.ring, Math.min(h, 12), { wall: 'white' });
  }

  // ---------------------------------------------------------------- the road frontage, the gates, planting
  frontage(C, sites);
  planting(C, slabs, sites);

  C.build(group);
  notes.unshift('DLF Garden City: the long rows of linked white towers of both clusters, 20 to 29 floors at their Google 2.5D heights (the record\'s satellite footprints, with Cluster 1\'s L, two short blocks and a leg of Cluster 2 traced from the 2.5D raster because no dataset maps them), the clubhouses, car parks, the unfinished podium in the north, the gates and railings on DLF Garden City Road with the gardencity sign. Facade rhythm, pediments, planting and lit windows are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== slabs

/**
 * A row of linked towers on a footprint: a stilt storey of parking, white walls with stacks of punched windows and of
 * small balconies, dark lift slots between the towers on the long faces, a white parapet with round-headed pediments
 * over the bays and flat-capped corner turrets, lift rooms and tanks on the roof, red lights at the corners.
 */
function dlfSlab(C: Campus, plan: V2[], floors: number) {
  const M = C.M, st = seat(M, plan), y0 = st.y, base = st.lo - 1.5;
  // the joints between the linked towers and their bays: every other module of the long faces set back 1.2 m
  const ring = serrate(simplifyRing(plan, 2.0), 13, 1.2, 30);
  const stiltTop = y0 + STILT, roof = stiltTop + floors * FL;
  M.G.walls(WALL, ring, base, roof);
  for (const e of ringEdges(ring, 0.5)) {
    if (e.len >= 6) punchFace(M, e, y0, stiltTop - 0.25, { wall: SHADE, glass: 'darkConcrete@0.32', floor: STILT, bay: 5.5, win: [4.4, 2.7], sill: 0.15, share: 0.0, mode: 'none', minLen: 6, margin: 0.6 });
    punchFace(M, e, stiltTop, roof, {
      wall: WALL, floor: FL, bay: 3.4, win: [1.3, 1.5], sill: 0.9, share: 0.11, minLen: 6, slitLen: 2.2,
      balc: e.len >= 9 ? { every: 2, first: 0, max: 2, depth: 1.1, slab: TRIM, gap: 'darkGlass', minLen: 9, wFrac: 0.8 } : null,
    });
    // a dark lift slot in the middle of every recessed module (the joints between the towers)
    if (e.len >= 9 && e.len <= 16 && inside(at(e, e.len / 2, 0.6), plan)) M.wallQuad('darkSteel', e, e.len / 2 - 0.8, e.len / 2 + 0.8, stiltTop, roof - 0.4, 0.09);
  }
  bandRing(M, ring, stiltTop - 0.3, 0.45, 0.3, TRIM, { minLen: 3, soffit: false });
  bandRing(M, ring, roof - 0.25, 0.6, 0.35, GTRIM, { minLen: 3 });
  const pr = ring, rY = roof + 0.35;
  M.G.walls(TRIM, pr, rY, rY + 1.1);
  roofParapet(M, pr, rY, 1.1, { roof: 'concrete', wall: TRIM, coping: TRIM });
  // pediments over the bays: round-headed, a triangle now and then
  for (const e of ringEdges(pr, 8)) {
    const n = Math.max(1, Math.round(e.len / 13));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * e.len) / n;
      gable(M, e, u, Math.min(6, e.len / n - 2), rY + 1.1, 1.9, GTRIM, { round: k % 3 !== 1, off: 0.04, t: 0.35 });
    }
  }
  // corner turrets with flat caps
  for (const p of outerCorners(inset(plan, 1.4), 4, 12)) {
    M.G.box(WALL, p[0], rY + 1.4, p[1], 2.4, 2.8, 2.4);
    M.G.box(GTRIM, p[0], rY + 2.95, p[1], 3.0, 0.3, 3.0);
  }
  // a lift room and tanks per tower module along the slab
  const es = ringEdges(plan, 1).sort((a, b) => b.len - a.len);
  const e0 = es[0];
  if (e0) {
    const n = Math.max(1, Math.round(e0.len / 30)), yaw = -Math.atan2(e0.t[1], e0.t[0]);
    const width = depthAcross(plan, e0);
    for (let k = 0; k < n; k++) {
      const p = at(e0, ((k + 0.5) * e0.len) / n, -width / 2);
      if (!inside(p, ring)) continue;
      M.G.box(WALL, p[0], rY + 1.8, p[1], 6.5, 3.6, 4.2, yaw);
      M.G.box(TRIM, p[0], rY + 3.75, p[1], 7.1, 0.3, 4.8, yaw);
      tanks(M, [at(e0, ((k + 0.5) * e0.len) / n + 5.5, -width / 2)].filter((q) => inside(q, ring)), rY, 'black');
    }
  }
  aviationTop(M, plan, rY + 1.1, 4);
}

/** How deep a footprint is across its longest edge (distance from the edge to the farthest vertex). */
function depthAcross(ring: V2[], e: Edge): number {
  let d = 0;
  for (const p of ring) d = Math.max(d, -((p[0] - e.a[0]) * e.n[0] + (p[1] - e.a[1]) * e.n[1]));
  return Math.min(d, 24);
}

/**
 * A clubhouse block: white walls and a glazed ground floor. The big one on the road (Street View, April 2026) is a
 * windowless white box above its ground floor, its walls divided into tall recessed panels, with a lattice (jali) panel
 * up one corner; the Cluster 1 club has ribbon windows and pediments.
 */
function clubBlock(C: Campus, ring: V2[], h: number, fl: number, blank: boolean) {
  const M = C.M, st = seat(M, ring), y0 = st.y, top = y0 + h;
  M.G.walls(WALL, ring, st.lo - 1.5, top);
  const es = ringEdges(ring, 2);
  const longest = es.reduce((a, b) => (b.len > a.len ? b : a), es[0]);
  for (const e of es) {
    punchFace(M, e, y0 + 0.2, y0 + fl, { wall: WALL, glass: 'glass', lit: warm('glass'), floor: fl, bay: 4.5, win: [3.6, 3.0], sill: 0.3, share: 0.8, mode: 'retail', minLen: 5 });
    if (!blank) {
      if (h > fl + 2) punchFace(M, e, y0 + fl, top - 0.5, { wall: WALL, glass: 'darkGlass', lit: warm('darkGlass'), floor: fl, bay: 3.6, win: [2.6, 1.9], sill: 0.8, share: 0.5, mode: 'retail', minLen: 5 });
      continue;
    }
    // tall recessed panels in two rows
    const n = Math.max(1, Math.round(e.len / 9)), w = e.len / n;
    const ym = y0 + fl + (h - fl) * 0.5;
    for (let k = 0; k < n; k++) for (const [ya, yb] of [[y0 + fl + 1.2, ym - 0.6], [ym + 0.6, top - 1.6]]) M.wallQuad(SHADE, e, k * w + 0.9, (k + 1) * w - 0.9, ya, yb, 0.05);
    if (e === longest) {
      // the lattice panel near one end: a dark strip crossed by white bars
      const u = Math.min(6, e.len * 0.1);
      M.wallQuad('darkSteel', e, u - 1.6, u + 1.6, y0 + fl + 2, top - 3, 0.08);
      for (let y = y0 + fl + 2.6; y < top - 3.2; y += 1.4) M.wallQuad(TRIM, e, u - 1.6, u + 1.6, y, y + 0.35, 0.1);
    }
  }
  bandRing(M, ring, y0 + fl - 0.2, 0.4, 0.3, TRIM, { soffit: false });
  bandRing(M, ring, top - 0.3, 0.6, 0.4, GTRIM, { minLen: 3 });
  const pr = simplifyRing(ring, 2.5);
  M.G.walls(TRIM, pr, top + 0.3, top + 1.3);
  roofParapet(M, pr, top + 0.3, 1.0, { roof: 'concrete', wall: TRIM, coping: TRIM });
  if (!blank) for (const e of ringEdges(pr, 12)) gable(M, e, e.len / 2, Math.min(8, e.len * 0.3), top + 1.3, 2.2, GTRIM, { round: true, t: 0.35 });
}

// ================================================================================================== grounds

/**
 * The frontage on DLF Garden City Road: a low white wall with iron railings along the road edges of both parts, white
 * gate piers with lamp tops at the cluster gates, and the gardencity sign (white letters on a green panel) at Cluster 2.
 */
function frontage(C: Campus, sites: V2[][]) {
  const M = C.M;
  const gates: V2[] = [[-80, 26], [-120, 58]];
  const lampHead = M.unit('box', 'lamp', false);
  for (const site of sites) {
    for (const e of ringEdges(site, 20)) {
      // the road runs between the two parts: edges facing it (normal across +z for the north part, -z for the south)
      const c = at(e, e.len / 2);
      if (Math.abs(e.n[1]) < 0.85 || c[1] < -60 || c[1] > 120) continue;
      const n = Math.max(1, Math.round(e.len / 20));
      for (let k = 0; k < n; k++) {
        const a = at(e, (k * e.len) / n, -0.6), b = at(e, ((k + 1) * e.len) / n, -0.6), m: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (gates.some((g) => Math.hypot(g[0] - m[0], g[1] - m[1]) < 12)) continue;
        const ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
        M.G.beam('offwhite', [a[0], ga + 0.1, a[1]], [b[0], gb + 0.1, b[1]], 0.3, 1.2);
        M.G.beam('darkSteel', [a[0], ga + 1.95, a[1]], [b[0], gb + 1.95, b[1]], 0.05, 0.08);
        M.G.box(TRIM, a[0], ga + 1.0, a[1], 0.5, 2.0, 0.5);
      }
    }
  }
  for (const [i, g] of gates.entries()) {
    const toward: V2 = [g[0], g[1] + (i === 0 ? 10 : -10)];
    const e = edgeOf([g[0] - 9, g[1]], [g[0] + 9, g[1]], toward);
    for (const u of [0, 18]) {
      const p = at(e, u), y = M.g(p[0], p[1]);
      M.G.box(TRIM, p[0], y + 1.6, p[1], 1.4, 3.6, 1.4);
      M.G.box(GTRIM, p[0], y + 3.55, p[1], 1.8, 0.3, 1.8);
      M.G.post('darkSteel', p[0], p[1], y + 3.7, y + 4.6, 0.08, 0.08, 6);
      M.put(lampHead, p[0], y + 4.6, p[1], 0, 0.5, 0.6, 0.5);
    }
    if (i === 0) {
      // the sign: a white wall beside the gate with a green panel and white letters
      const p = at(e, -6.5, 1.0), y = M.g(p[0], p[1]);
      const rot = Math.atan2(-e.t[1], e.t[0]);
      M.G.box(TRIM, p[0], y + 1.2, p[1], 9.5, 2.8, 0.8, rot);
      sign(M, 'GARDENCITY', { at: at(e, -6.5, 1.42), y: y + 1.35, n: e.n, h: 0.75, mat: 'white@0.8', panel: 'boxGreen', pad: 0.35, panelDepth: 0.12, maxW: 8.4 });
    }
  }
}

/** Avenue trees along the inside of the boundary, palms at the gates, shade trees in the courts between the slabs. */
function planting(C: Campus, slabs: V2[][], sites: V2[][]) {
  const M = C.M;
  const blds = C.kit.features(C.lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r).map((x) => inset(x.ring!, -3));
  const keep = [...slabs.map((s) => inset(s, -5)), ...blds];
  const ok = (p: V2) => !keep.some((k) => inside(p, k)) && sites.some((s) => inside(p, inset(s, 3)));
  let n = 0;
  for (const site of sites) {
    for (const e of ringEdges(inset(site, 6), 20)) {
      for (let u = 8; u < e.len - 8 && n < 46; u += 26) {
        const p = at(e, u);
        if (!ok(p)) continue;
        C.grove.tree(p[0], p[1], 3.2 + M.rand() * 1.4);
        n++;
      }
    }
  }
  // the courts: shade trees and palms on a loose grid between the slabs
  for (const site of sites) {
    const c = centreOf(site);
    for (let k = 0; k < 120 && n < 78; k++) {
      const p: V2 = [c[0] + (M.rand() - 0.5) * 420, c[1] + (M.rand() - 0.5) * 300];
      if (!ok(p) || !slabs.some((s) => inside(p, inset(s, -40)))) continue;
      if (M.rand() < 0.35) C.grove.palm(p[0], p[1], 7.5 + M.rand() * 2.5); else C.grove.tree(p[0], p[1], 2.8 + M.rand() * 1.6);
      n++;
    }
  }
}
