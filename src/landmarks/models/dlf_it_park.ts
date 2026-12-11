// DLF Cyber City Chennai (written "DLF Cybercity Chennai" on its gate; formerly DLF IT Park, Chennai, and in the SEZ
// notification "DLF IT Park @ Chennai"), 1/124 Mount Poonamallee Road, Manapakkam: DLF's IT SEZ, notified on 16
// November 2006 and opened on 3 April 2007, architect Hafeez Contractor, steelwork by Eversendai; about 43 acres and
// 8.3 million sq ft today, SEZ and non-SEZ. It is NOT DLF Downtown, which is DLF's separate campus at Taramani.
// Its blocks (1A, 1B, 1C, 2 to 8, 9A, 9B, 10, 11, 12 and 12B) are a basement or three, a ground and 6 to 11 floors.
// Block 12, by Studio Lotus (2022), is the campus's central hub: a dark glass office block and, joined to it by
// Market Street, The Hub, an amenity block in dark container-like cladding with open terraces under polycarbonate
// roofs, opened at the campus's fifteenth anniversary on 10 March 2023. Block 12B was introduced at the same event.
//
// MAPPED (read from the record at build time): the site w28225303 (suppression "inside"); every block on its OSM
// footprint at its Google 2.5D height (2023): Block 10 w209552238 and Block 1C w209552243 are named in OSM; Block 12
// is w1513989111 (29.9 m), The Hub w1513989114 (21.0 m), the canopy over Market Street between them the 2.5D footprint
// o97c79fac (22.9 m), and Block 12B w1513989112 (49.6 m) (Block 12's parts identified from their areas, positions
// and the architect's description); every other footprint the tiles leave to the model, at its measured height (the
// 1,700 m2 footprint o85a02940 at 4.8 m is a parking canopy in the imagery and is built as one).
// FROM PHOTOGRAPHS (DLF's own dusk panorama of the campus, 2025; Wikimedia Commons, 2022; Google Street View at the
// Mount Poonamallee Road gate, April 2026) AND ESRI IMAGERY (Vantor, 20 February 2026): the blocks in white and pale
// grey cladding grids with square blue-green windows and two-storey green glass bases (the architect of Block 12
// speaks of "the white facades of neighbouring IT buildings"), Block 12 as a long dark glass box under a black roof
// frame, The Hub dark with white canopies and purple-lit roof terraces at night; at the gate two great white wing
// canopies on white piers and struts over the drive, a tall black pylon with DLF at its top and a white monolith with
// DLF CYBERCITY in blue over CHENNAI on a green band.
// ILLUSTRATED: each block's facade variant (window bays, glass corners, crowns), plant, the canopies' exact shape, the
// planting and lamps. Block numbers other than 10 and 1C are not assigned to footprints. Tenant names are not drawn.
// Sources: dlf.in offices page for DLF Cybercity Chennai (name, 43 acres, 8.3 msf, SEZ and non-SEZ, The Hub); Wikipedia
// "DLF Cybercity Chennai" (opening, architect, builder); SEC filings of Virtusa's lease deeds (SEZ notification, 16.73
// ha, Block 10); properties.cityinfoservices.com block listings (floors); studiolotus.in "DLF Chennai" (Block 12 and The
// Hub); DLF Offices Pulse vol. 7 (10 March 2023); Google Street View; Esri World Imagery; Google Open Buildings 2.5D.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, centreOf, compass, court, facade, inset, office, ringArea,
  ringEdges, seat, sign, solar, subEdgeOf, warm,
} from './_campus';
import { canopy } from './_modern';
import { claimed, rest, shedRoof, siteRings } from './_itparks';

const ID = {
  B12: 'w1513989111', HUB: 'w1513989114', STREET: 'o97c79fac-017f-44', B12B: 'w1513989112', CANOPY: 'o85a02940-60a2-42',
};
const FL = 4.4;

/** the DLF grid: white cladding with square blue-green windows */
const grid: Facade = { kind: 'punched', wall: 'white', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.45, mode: 'office', floor: FL, bay: 3.8,
  win: [2.4, 2.1], sillH: 1.1 };
const gridGrey: Facade = { ...grid, wall: 'offwhite', glass: 'glassBlue', lit: warm('glassBlue') };
/** the green glass bases and glass corners */
const greenGlass: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.6, mode: 'office', floor: FL, bay: 4.5, mullion: 0,
  mw: 0.1, md: 0.16, frame: 'steel', band: 0.35, spandrel: 'darkGlass', wall: 'darkGlass', off: 0.12 };
const darkGlass: Facade = { kind: 'curtain', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.5, mode: 'office', floor: 4.6, bay: 3.0, mullion: 3.0,
  mw: 0.08, md: 0.12, frame: 'black', band: 0.4, spandrel: 'black', wall: 'black' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2007);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
  const done = new Set<string>();
  const notes: string[] = [];
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const blocks: V2[][] = [];

  // ---------------------------------------------------------------- Block 12 (offices), The Hub, Market Street, 12B
  const r12 = ring(ID.B12);
  if (r12) { done.add(ID.B12); blocks.push(r12); block12(C, r12, kit.feature(lm, ID.B12)?.bh ?? 29.9); }
  const rh = ring(ID.HUB);
  if (rh) { done.add(ID.HUB); blocks.push(rh); hub(C, rh, kit.feature(lm, ID.HUB)?.bh ?? 21.0); }
  const rs = ring(ID.STREET);
  if (rs) { done.add(ID.STREET); marketStreet(C, rs, kit.feature(lm, ID.STREET)?.bh ?? 22.9); }
  const r12b = ring(ID.B12B);
  if (r12b) {
    done.add(ID.B12B); blocks.push(r12b);
    const h = kit.feature(lm, ID.B12B)?.bh ?? 49.6;
    // Block 12B: blue-green glass behind white vertical fins, a white crown frame
    const r = office(C, r12b, h - 2.4, { skin: { ...greenGlass, glass: 'glassBlue', lit: warm('glassBlue'), floor: FL }, wall: 'white', lobby: 6.0, lobbyGlass: 'darkGlass',
      parapet: 1.2, plant: 0.15, crown: { kind: 'fins', h: 2.4, mat: 'white', spacing: 2.4, depth: 0.7 }, core: { w: 9, d: 6, h: 3.6, mat: 'white' } });
    for (const e of ringEdges(r12b, 8)) {
      const k = Math.max(1, Math.round(e.len / 2.4));
      const fin = M.unit('fin', 'white');
      for (let j = 1; j < k; j++) { const p = at(e, (e.len * j) / k, 0.1); M.onWall(fin, p[0], r.y0 + 6.0, p[1], e.n, 0.3, r.roof - r.y0 - 6.0 + 1.2, 0.75); }
    }
    solar(M, inset(r12b, 4), r.roof + 0.15, { share: 0.6, margin: 1, seg: 8 });
  }
  // the parking canopy east of the central blocks
  const rc = ring(ID.CANOPY);
  if (rc) { done.add(ID.CANOPY); shedRoof(C, rc, kit.feature(lm, ID.CANOPY)?.bh ?? 4.8, { roof: 'cladding', step: 7 }); }

  // ---------------------------------------------------------------- the office blocks, in the DLF grid
  let k = 0;
  for (const f of kit.features(lm, (x) => x.k === 'building')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    if (ringArea(f.ring) < 1800) continue;
    done.add(f.id);
    blocks.push(f.ring);
    dlfBlock(C, f.ring, f.bh ?? f.h ?? (f.lv ? f.lv * FL + 3 : 48), k++, east, north, f.n ?? '');
  }
  // every other footprint the tiles leave to the model: gatehouses, substations, sheds, plant
  rest(C, kit, lm, done, (rg) => claimed(sites, rg), { wall: 'offwhite' });

  // ---------------------------------------------------------------- the central lawn, the gate, planting and lamps
  const lawn = kit.features(lm, (x) => x.k === 'park' && !!x.r).find((x) => x.ring && claimed(sites, x.ring));
  if (lawn?.ring) court(C, inset(lawn.ring, 1.5), { paths: 3, trees: 0.2, palms: 0.12, hedge: true });

  // the main gate on Mount Poonamallee Road: the north-eastern tip of the site
  const gateE = ringEdges(site, 15).filter((e) => dot(e.n, north) > 0.3).sort((p, q) => dot(at(q, q.len / 2), [north[0] + east[0], north[1] + east[1]]) - dot(at(p, p.len / 2), [north[0] + east[0], north[1] + east[1]]))[0];
  if (gateE) {
    const g0 = at(gateE, gateE.len / 2, -6);
    gate(C, g0, [-gateE.n[0], -gateE.n[1]], gateE);
  } else notes.push('No gate edge found.');

  // street lamps and shade trees along the campus roads: between the blocks, inside the site
  const lampPost = M.unit('box', 'darkSteel'), lampHead = M.unit('box', 'lamp', false);
  for (const b of blocks) {
    for (const e of ringEdges(inset(b, -7), 20)) {
      for (let u = 8; u < e.len - 8; u += 30) {
        const p = at(e, u, 0);
        if (!insideAny(p, sites) || blocks.some((o) => insideRing(p, inset(o, -2)))) continue;
        const g = M.g(p[0], p[1]);
        if ((Math.round(u / 30) + Math.round(e.len)) % 3 !== 0) {
          M.put(lampPost, p[0], g - 0.3, p[1], 0, 0.16, 8.3, 0.16);
          M.put(lampHead, p[0], g + 7.9, p[1], -Math.atan2(e.t[1], e.t[0]), 1.4, 0.2, 0.45);
        } else C.grove.tree(p[0], p[1], 3.0 + M.rand() * 1.4);
      }
    }
  }
  // palms along the boundary
  for (const e of ringEdges(site, 30)) {
    for (let u = 8; u < e.len - 8; u += 40) {
      const p = at(e, u, -4);
      if (blocks.some((o) => insideRing(p, inset(o, -4)))) continue;
      if (M.rand() < 0.45) C.grove.palm(p[0], p[1], 7 + M.rand() * 2.5); else C.grove.tree(p[0], p[1], 3.2 + M.rand() * 1.4);
    }
  }

  C.build(group);
  notes.unshift('DLF Cyber City Chennai (DLF Cybercity on its gate; not DLF Downtown, which is at Taramani): every block on its OSM footprint at its 2.5D height in the white DLF grid of square blue-green windows over green glass bases, Block 12 as the dark glass box under a black roof frame, The Hub with its white canopies and purple-lit terraces, Market Street between them, Block 12B in glass behind white fins, the central lawn, and the Mount Poonamallee Road gate with its white wing canopies, the DLF pylon and the DLF CYBERCITY CHENNAI monolith. Facade variants per block, plant, lamps and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== blocks

/**
 * A DLF block: a two-storey green glass base, white (or pale grey) cladding with square windows above, on some blocks
 * full-height green glass corners, a white crown band, plant and a lift core, solar panels on every other roof.
 */
function dlfBlock(C: Campus, ring: V2[], h: number, k: number, east: V2, north: V2, name: string) {
  const M = C.M;
  const skin = k % 3 === 2 ? gridGrey : grid;
  const corners = k % 2 === 1;
  const crownH = h > 55 ? 2.6 : 1.8;
  const r = office(C, ring, h - crownH, {
    skin, wall: skin.wall, lobby: 0, parapet: 1.0, plant: 0.08, crown: { kind: 'band', h: crownH, mat: 'white' }, core: true,
    compose: (e, ya, yb) => {
      // the two-storey green glass base, the grid above; glass corner strips on some blocks
      facade(M, e, ya, ya + 2 * FL, greenGlass);
      if (corners && e.len > 30) {
        facade(M, subEdgeOf(e, 4.5, e.len - 4.5), ya + 2 * FL, yb, skin);
        facade(M, subEdgeOf(e, 0, 4.5), ya + 2 * FL, yb + 1.0, greenGlass);
        facade(M, subEdgeOf(e, e.len - 4.5, e.len), ya + 2 * FL, yb + 1.0, greenGlass);
      } else facade(M, e, ya + 2 * FL, yb, skin);
      // a canopy over the entrance on the longest faces
      if (e.len > 45) canopy(M, e, e.len / 2 - 7, e.len / 2 + 7, ya + 5.0, 5.5, { mat: 'white', fascia: 'steel', fasciaH: 0.6, posts: false, ties: true, t: 0.4 });
      return true;
    },
  });
  if (k % 2 === 0 && ringArea(ring) > 2500) solar(M, inset(ring, 5), r.roof + 0.15, { share: 0.55, margin: 1, seg: 8 });
  void east; void north; void name;
}

/** Block 12's offices: dark glass with rounded ("filleted") corners in a long box, under a black open roof frame. */
function block12(C: Campus, ring: V2[], h: number) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y;
  const soft = fillet(ring, 4.5);
  const r = office(C, soft, h - 3.0, { skin: darkGlass, wall: 'black', lobby: 5.0, lobbyGlass: warm('glass'), parapet: 1.0, plant: 0.12, core: { w: 10, d: 7, h: 3.0, mat: 'darkConcrete' },
    roof: 'darkConcrete', coping: 'black' });
  // the black roof frame: a grid of deep beams on posts standing 3 m over the roof (dusk panorama)
  const fr = inset(ring, 1.0), ax = M.unit('box', 'black');
  for (const e of ringEdges(fr, 4)) {
    M.G.beam('black', [e.a[0], r.roof + 3.0, e.a[1]], [e.b[0], r.roof + 3.0, e.b[1]], 0.5, 0.9);
    const n = Math.max(1, Math.round(e.len / 9));
    for (let j = 0; j < n; j++) { const p = at(e, (e.len * j) / n); M.put(ax, p[0], r.roof, p[1], 0, 0.45, 3.0, 0.45); }
  }
  // cross beams every 9 m between the two long sides
  const longs = ringEdges(fr, 30).sort((p, q) => q.len - p.len);
  if (longs.length >= 2) {
    const a = longs[0], b = longs[1];
    const n = Math.max(1, Math.round(a.len / 9));
    for (let j = 1; j < n; j++) {
      const p = at(a, (a.len * j) / n), q = at(b, b.len - (b.len * j) / n);
      M.G.beam('black', [p[0], r.roof + 3.0, p[1]], [q[0], r.roof + 3.0, q[1]], 0.3, 0.6);
    }
  }
  solar(M, inset(ring, 3), r.roof + 0.15, { share: 0.7, margin: 1, seg: 8 });
  void y0;
}

/** The Hub: dark container-like cladding with lit shopfronts at its foot, terraces under white canopies on its roof. */
function hub(C: Campus, ring: V2[], h: number) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y;
  const top = y0 + h - 6.5;
  // the body: ribbed dark cladding (two tones), the shopfronts on the ground floor lit at night
  const r = office(C, ring, top - y0 + 1.0, { skin: { kind: 'ribbon', wall: 'black', spandrel: 'darkSteel', glass: warm('glass'), lit: warm('glass'), share: 0.75, mode: 'retail', floor: 5.0, band: 2.0, bay: 6 },
    wall: 'black', lobby: 5.2, lobbyGlass: warm('glass'), parapet: 1.0, plant: 0, core: false, roof: 'darkConcrete', coping: 'darkSteel' });
  for (const e of ringEdges(ring, 6)) {
    const k = Math.max(1, Math.round(e.len / 1.2));
    const rib = M.unit('fin', 'darkSteel');
    for (let j = 1; j < k; j++) { const p = at(e, (e.len * j) / k, 0.05); M.onWall(rib, p[0], y0 + 5.4, p[1], e.n, 0.12, r.roof - y0 - 5.4, 0.18); }
  }
  // the roof terraces: planters and white canopies (polycarbonate) on posts, the terrace lights purple at night
  const deck = inset(ring, 2.5), c = centreOf(deck);
  const post = M.unit('box', 'white');
  for (const e of ringEdges(deck, 10)) {
    const n = Math.max(1, Math.round(e.len / 14));
    for (let j = 0; j < n; j++) {
      const p = at(e, (e.len * (j + 0.5)) / n, -4);
      const yaw = -Math.atan2(e.t[1], e.t[0]);
      M.G.box('membrane@0.35', p[0], r.roof + 5.6, p[1], 11, 0.25, 7, yaw);
      for (const [du, dv] of [[-4.6, -2.8], [4.6, -2.8], [-4.6, 2.8], [4.6, 2.8]] as V2[]) {
        const q: V2 = [p[0] + e.t[0] * du - e.n[0] * dv, p[1] + e.t[1] * du - e.n[1] * dv];
        M.put(post, q[0], r.roof, q[1], yaw, 0.2, 5.5, 0.2);
      }
      M.G.box('paintViolet@0.9', p[0], r.roof + 5.35, p[1], 9.5, 0.12, 0.25, yaw);
      M.G.box('grass', p[0] + e.n[0] * 3.6, r.roof + 0.5, p[1] + e.n[1] * 3.6, 9, 1.0, 1.4, yaw);
    }
  }
  C.deck(r.roof, y0).tree(c[0], c[1], 2.6);
}

/** Market Street: the pedestrian street between Block 12 and The Hub, under a high translucent canopy on slender posts. */
function marketStreet(C: Campus, ring: V2[], h: number) {
  const M = C.M;
  const st = seat(M, ring), y = st.y + h - 0.4;
  M.G.prism('membrane@0.3', ring, y - 0.3, y, 'membrane@0.3', 'membrane@0.3');
  const post = M.unit('box', 'white');
  for (const e of ringEdges(ring, 3)) {
    const n = Math.max(1, Math.round(e.len / 10));
    for (let j = 0; j < n; j++) { const p = at(e, (e.len * j) / n, -0.5); M.put(post, p[0], st.y - 0.2, p[1], 0, 0.35, y - st.y, 0.35); }
    M.G.beam('white', [e.a[0], y - 0.4, e.a[1]], [e.b[0], y - 0.4, e.b[1]], 0.4, 0.6);
  }
  // kiosks and planters along the street
  const c = centreOf(ring);
  for (const s of [-1, 1]) {
    const e = ringEdges(ring, 10).sort((p, q) => q.len - p.len)[0];
    if (!e) break;
    const p: V2 = [c[0] + e.t[0] * s * e.len * 0.25, c[1] + e.t[1] * s * e.len * 0.25];
    M.G.box(warm('glass'), p[0], st.y + 1.5, p[1], 4, 3, 3, -Math.atan2(e.t[1], e.t[0]));
    M.G.box('white', p[0], st.y + 3.15, p[1], 4.6, 0.3, 3.6, -Math.atan2(e.t[1], e.t[0]));
  }
}

/** The main gate: two great white wing canopies over the drive on white piers and struts, the DLF pylon, the monolith. */
function gate(C: Campus, g0: V2, inward: V2, edge: Edge) {
  const M = C.M;
  const t: V2 = edge.t, g = M.g(g0[0], g0[1]);
  const yaw = -Math.atan2(t[1], t[0]);
  for (const s of [-1, 1]) {
    // a pier, two struts and the tilted wing canopy, its tip rising over the lane
    const pier: V2 = [g0[0] + t[0] * s * 9.5, g0[1] + t[1] * s * 9.5];
    M.G.box('white', pier[0], g + 4.5, pier[1], 1.4, 9.0, 2.2, yaw);
    const tip: V2 = [g0[0] + t[0] * s * 1.2, g0[1] + t[1] * s * 1.2];
    const back: V2 = [pier[0] + t[0] * s * 4.5, pier[1] + t[1] * s * 4.5];
    for (const d of [-4.5, 4.5]) {
      const a: V3 = [pier[0] + inward[0] * d * 0.3, g + 6.0, pier[1] + inward[1] * d * 0.3];
      const b: V3 = [tip[0] + inward[0] * d, g + 10.2, tip[1] + inward[1] * d];
      M.G.beam('white', a, b, 0.35, 0.35);
    }
    // the canopy: a thin slab from behind the pier to the tip, 12 m deep along the drive, rising towards the tip
    const P = (p: V2, d: number, y: number): V3 => [p[0] + inward[0] * d, y, p[1] + inward[1] * d];
    M.G.quad('white', P(back, -6, g + 8.6), P(tip, -6, g + 10.6), P(tip, 6, g + 10.6), P(back, 6, g + 8.6), [0, 1, 0], true);
    M.G.quad('white@0.3', P(back, -6, g + 8.35), P(tip, -6, g + 10.35), P(tip, 6, g + 10.35), P(back, 6, g + 8.35), [0, -1, 0]);
    M.G.beam('white', P(back, -6, g + 8.5), P(tip, -6, g + 10.5), 0.3, 0.35);
    M.G.beam('white', P(back, 6, g + 8.5), P(tip, 6, g + 10.5), 0.3, 0.35);
  }
  // the median: the tall black DLF pylon and the white monolith with DLF CYBERCITY over CHENNAI on its green band
  const n: V2 = [-inward[0], -inward[1]];
  const py: V2 = [g0[0] - t[0] * 13.5 + inward[0] * 4, g0[1] - t[1] * 13.5 + inward[1] * 4];
  M.G.box('black', py[0], g + 4.5, py[1], 2.0, 9.0, 0.9, yaw);
  sign(M, 'DLF', { at: [py[0] + n[0] * 0.46, py[1] + n[1] * 0.46], y: g + 7.4, n, h: 0.8, mat: 'white@0.9', depth: 0.05 });
  const mo: V2 = [py[0] - t[0] * 3.0, py[1] - t[1] * 3.0];
  M.G.box('white', mo[0], g + 2.4, mo[1], 3.2, 4.8, 0.8, yaw);
  sign(M, 'DLF', { at: [mo[0] + n[0] * 0.41, mo[1] + n[1] * 0.41], y: g + 3.75, n, h: 0.3, mat: 'paintBlue@0.6', depth: 0.04 });
  sign(M, 'CYBERCITY', { at: [mo[0] + n[0] * 0.41, mo[1] + n[1] * 0.41], y: g + 3.2, n, h: 0.36, mat: 'paintBlue@0.6', depth: 0.04, maxW: 2.8 });
  M.G.box('green', mo[0] + n[0] * 0.41, g + 2.85, mo[1] + n[1] * 0.41, 2.9, 0.36, 0.04, yaw);
  sign(M, 'CHENNAI', { at: [mo[0] + n[0] * 0.44, mo[1] + n[1] * 0.44], y: g + 2.73, n, h: 0.22, mat: 'white@0.8', depth: 0.03 });
  // a booth and barriers on the drive
  for (const s of [-1, 1]) {
    const p: V2 = [g0[0] + t[0] * s * 4.5 + inward[0] * 10, g0[1] + t[1] * s * 4.5 + inward[1] * 10];
    M.G.box('darkSteel', p[0], g + 0.5, p[1], 0.3, 1.1, 0.3);
    const q: V2 = [p[0] - t[0] * s * 3.6, p[1] - t[1] * s * 3.6];
    M.G.beam('stripeRed', [p[0], g + 1.0, p[1]], [q[0], g + 1.0, q[1]], 0.1, 0.1);
  }
}

type V3 = [number, number, number];

/** A ring with its convex corners rounded (radius r, three segments each), for Block 12's filleted corners. */
function fillet(ring: V2[], r: number): V2[] {
  const out: V2[] = [];
  const n = ring.length;
  for (let i = 0; i < n; i++) {
    const p = ring[(i + n - 1) % n], q = ring[i], s = ring[(i + 1) % n];
    const a: V2 = [p[0] - q[0], p[1] - q[1]], b: V2 = [s[0] - q[0], s[1] - q[1]];
    const la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]);
    const d = Math.min(r, la * 0.4, lb * 0.4);
    if (d < 0.5) { out.push(q); continue; }
    const A: V2 = [q[0] + (a[0] / la) * d, q[1] + (a[1] / la) * d], B: V2 = [q[0] + (b[0] / lb) * d, q[1] + (b[1] / lb) * d];
    for (let k = 0; k <= 3; k++) {
      const t = k / 3, u = 1 - t;
      out.push([u * u * A[0] + 2 * u * t * q[0] + t * t * B[0], u * u * A[1] + 2 * u * t * q[1] + t * t * B[1]]);
    }
  }
  return out;
}

function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
function insideAny(p: V2, rings: V2[][]): boolean { return rings.some((r) => insideRing(p, r)); }
