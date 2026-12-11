// World Trade Center Chennai (Brigade World Trade Center), Perungudi, on Rajiv Gandhi Salai (OMR): Brigade Group and
// GIC's Grade A office campus, designed by HOK (New York). Foundation stone 9 June 2017, first tenant September 2021.
// Tower A (Tower 1, the south tower): 28 floors (G+27), roof 106 m. Tower B (Tower 2, the north tower): 20 floors (G+19),
// roof 81 m and 88 m to the top. A hotel tower of 8 floors (the Courtyard by Marriott, listed for 2027), a restaurant
// tower and a cafeteria and utility tower of 5 floors each; three basements; 350 m of frontage on OMR.
//
// MAPPED (read from the record at build time): the site w1153743743 (suppression "inside"); Tower A w1115505188 and
// Tower B w1115505189 on their OSM footprints; the restaurant pavilion w1115505196 (OSM tags it parking, 1 level; its
// measured 30.8 m and the photographs make it the five-floor restaurant tower with the glass pavilion on top); the hotel
// tower w1115505192 (47.7 m, Google 2.5D); the utility and cafeteria block w1115505194 (21.9 m); the low block
// w1115505191; the two tall net screens o3bf7b9d2 and o7bfa3342 (11 m, no roof in the 2.5D) round the sports court
// that the imagery shows blue between them; every other footprint the tiles leave to the model, at its measured height.
// Two footprints on the boundary with Varalakshmi Tech Park (oa60ed67c, o0021340a) are that model's to handle; four
// Microsoft footprints of 7 to 9 m (oa3f0d27b, oced72780, o63b288b8, o0ace00f1) are not built: the 2023 2.5D survey
// shows nothing standing on them.
// HEIGHTS: Tower A at its OSM height 105.3 m (the CMDA plan gives a 106 m roof); Tower B at the CMDA plan's 81 m roof
// (OSM says 75.2 m, which does not fit 20 floors; the 2.5D reads 86 to 90 m with its fin tops), fins to 88 m.
// FROM PHOTOGRAPHS (Wikimedia Commons "WTC Taller Tower A at midday", "WTC Taller tower 01", "WTCChennai NorthTower",
// "WTCChennai SouthTower", "WTC Tower B at night", "WTC UnderConst"; Street View, OMR, March 2025) AND HOK's text
// ("linear terra-cotta panels" in ten modules of varied width and depth, "abundant glazing"): aqua-blue glass behind
// close-set terracotta fins, denser on the narrow end faces; each tower is a row of slabs of different heights with deep
// glass slots between them; the fin tops lit amber at night with lit corner lines; the restaurant tower's base in dark
// terracotta panels with WORLD TRADE CENTER in silver letters on a terracotta band facing OMR (lit white at night) and a
// white BRIGADE panel beside it; the glass pavilion under a deep cantilevered roof with a terracotta fascia and a lit
// soffit; the hotel tower in grey with punched windows. From Esri imagery (February 2026): white roofs with solar panels
// and a raised plant deck in the middle, the teal roof over the pavilion, red-paved plazas and lawns between the towers.
// ILLUSTRATED: the slab heights of each tower (the stepping is read from photographs: Tower A highest at its west end,
// Tower B at its OMR end), the fin pattern, the penthouses, the plant, the sports court nets, gates, walls and planting,
// and the plaza between the towers (laid square to Tower A). Logos are not drawn. The Brigade Residences towers (site
// w1115505195, south-west) lie outside this site and stay tile buildings (102 m in the building table since 12 Nov).
// Sources: Wikipedia "World Trade Center Chennai" (floors, roof and top heights from the CMDA approved plan, the hotel,
// restaurant and utility towers, three basements, 350 m frontage); hok.com project page (terracotta modules, glazing,
// podium plazas); xcellencematters.com case study (maximum height 105.7 m, utility building with cooling towers);
// TN RERA record TN/29/Building/0001/2021 (Tower III guest rooms and cafeteria, Tower IV food court); marriott.com
// openings list (Courtyard by Marriott Chennai World Trade Center, Q1 2027); Wikimedia Commons; Google Street View; Esri
// World Imagery Wayback; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, axes, centreOf, compass, compoundWall, court, facing, gatehouse, inset, mass,
  minor, office, ringEdges, seat, sign, solar, warm,
} from './_campus';
import { PRESETS, aviation, aviationRoof, plant } from './_modern';
import { alignedNE, claimed, rest, siteRings } from './_itparks';

const ID = {
  A: 'w1115505188', B: 'w1115505189', RESTAURANT: 'w1115505196', HOTEL: 'w1115505192', UTILITY: 'w1115505194',
  LOW: 'w1115505191', NET_E: 'o3bf7b9d2-3a6a-47', NET_W: 'o7bfa3342-2494-4c',
};
/** the Brigade Residences towers (OSM ids) and their published heights: the twins G+26 (102 m), Nebula G+13 */
const RESIDENCES: [string, number][] = [['w1544080798', 102], ['w1544080799', 102], ['w1544080800', 48]];
/**
 * footprints the model does not build: two on the boundary with Varalakshmi Tech Park (their centres lie inside that
 * site, whose model handles them), and four older Microsoft footprints of 7 to 9 m that the 2023 2.5D survey does not
 * show standing (cabins and sheds of the construction years)
 */
const NEIGHBOUR = new Set(['oa60ed67c-14fa-4d', 'o0021340a-4657-49', 'oa3f0d27b-018a-4d', 'oced72780-14b6-46', 'o63b288b8-5d47-44', 'o0ace00f1-f8db-47']);

/** slab parapet heights, listed from the west end to the east (OMR) end; see the header */
const A_SLABS = [105.3, 101.5, 97.7, 92.0];
const B_SLABS = [69.0, 75.0, 81.0];
const A_FLOOR = 3.78, B_FLOOR = 4.05;

/** the aqua glass between the fins: no mullions (the fins stand in for them), a dark line at each slab */
const aqua: Facade = { kind: 'curtain', glass: 'paintCyan', lit: warm('paintCyan'), share: 0.42, mode: 'office', floor: 3.8, bay: 4.8,
  mullion: 0, band: 0.45, spandrel: 'darkGlass', wall: 'darkGlass' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2021);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };

  // ---------------------------------------------------------------- the two towers
  const ra = ring(ID.A), rb = ring(ID.B);
  if (ra) { done.add(ID.A); wtcTower(C, ra, A_SLABS, east, A_FLOOR, 7); } else notes.push('Tower A w1115505188 not in the record.');
  if (rb) { done.add(ID.B); wtcTower(C, rb, B_SLABS, east, B_FLOOR, 3); } else notes.push('Tower B w1115505189 not in the record.');

  // ---------------------------------------------------------------- the restaurant tower: base, sign, glass pavilion, roof
  const rr = ring(ID.RESTAURANT);
  if (rr) { done.add(ID.RESTAURANT); restaurant(C, rr, kit.feature(lm, ID.RESTAURANT)?.bh ?? 30.8, east, north); }

  // ---------------------------------------------------------------- the hotel tower
  const rh = ring(ID.HOTEL);
  if (rh) {
    done.add(ID.HOTEL);
    const h = kit.feature(lm, ID.HOTEL)?.bh ?? 47.7;
    const rooms: Facade = { kind: 'punched', wall: 'cladding', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.48, mode: 'home', floor: 3.55,
      bay: 3.3, win: [1.9, 2.05], sillH: 0.75, sill: true, frame: 'offwhite' };
    const r = office(C, rh, h, { skin: rooms, wall: 'cladding', lobby: 7.5, lobbyGlass: 'darkGlass', parapet: 1.3, plant: 0.2,
      crown: { kind: 'band', h: 1.4, mat: 'terracotta' }, core: { w: 7, d: 5, h: 3.8, mat: 'cladding' } });
    // terracotta fins on the narrow ends, as on the towers
    for (const e of ringEdges(rh, 4)) if (e.len < 25) terracotta(C, e, r.y0, r.roof + 1.3, { spacing: 1.1, over: 1.2, seed: 5 });
  }

  // ---------------------------------------------------------------- the utility and cafeteria block: plant and cooling towers
  const ru = ring(ID.UTILITY);
  if (ru) {
    done.add(ID.UTILITY);
    const h = kit.feature(lm, ID.UTILITY)?.bh ?? 21.9;
    const r = office(C, ru, h, { skin: { ...PRESETS.plant, wall: 'darkConcrete' }, wall: 'concrete', lobby: 0, parapet: 1.1, plant: 0, core: false, roof: 'darkConcrete' });
    plant(M, inset(ru, 2.5), r.roof, { density: 0.75, kinds: ['tower', 'tower', 'chiller', 'ahu'] });
    for (const e of ringEdges(ru, 8)) terracotta(C, e, r.y0, r.roof + 1.1, { spacing: 2.4, over: 0.4, seed: 2, lit: false });
  }

  // ---------------------------------------------------------------- the low block and the sports court between its net screens
  const rl = ring(ID.LOW);
  if (rl) { done.add(ID.LOW); minor(C, rl, kit.feature(lm, ID.LOW)?.bh ?? 11.2, { wall: 'offwhite' }); }
  const ne = ring(ID.NET_E), nw = ring(ID.NET_W);
  if (ne && nw) {
    done.add(ID.NET_E); done.add(ID.NET_W);
    sportsCourt(C, ne, nw, Math.max(kit.feature(lm, ID.NET_E)?.bh ?? 10.9, kit.feature(lm, ID.NET_W)?.bh ?? 11.1));
  }

  // ---------------------------------------------------------------- the Brigade Residences, when the site takes them in
  // (they stand on their own OSM site w1115505195 today, so these ids are not in the record; see the report): the twin
  // towers of a ground and 26 floors (102 m, completed 2024 and 2025) and the Nebula block (a ground and 13 floors), in
  // cream with grey balconies and terracotta bands
  for (const [id, h] of RESIDENCES) {
    const rr2 = ring(id);
    if (!rr2 || !claimed(sites, rr2)) continue;
    done.add(id);
    const homes: Facade = { kind: 'apartment', wall: 'cream', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.45, mode: 'home', floor: 3.7, bay: 3.6,
      win: [1.6, 1.6], sillH: 0.9, balcony: 0.45, bdepth: 1.5, slab: 'offwhite', rail: 'darkGlass' };
    office(C, rr2, h, { skin: homes, wall: 'cream', lobby: 5.0, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.1, crown: { kind: 'band', h: 2.0, mat: 'terracotta' },
      core: { w: 7, d: 5, h: 4.0, mat: 'cream' } });
  }

  // ---------------------------------------------------------------- every other building the tiles leave to the model
  rest(C, kit, lm, done, (r) => claimed(sites, r), { skip: NEIGHBOUR, wall: 'offwhite' });

  // ---------------------------------------------------------------- grounds: the plaza, the OMR frontage, gates, planting
  if (ra && rb) {
    // the landscaped plaza between the towers (red pavers and lawns in the imagery), between the hotel tower and the
    // restaurant tower, square to Tower A
    const F = alignedNE(ra, east, north);
    const nA = Math.max(...ra.map((p) => F.N(p)[0])), nB = Math.min(...rb.map((p) => F.N(p)[0]));
    const eW = rh ? Math.max(...rh.map((p) => F.N(p)[1])) + 4 : Math.min(...ra.map((p) => F.N(p)[1]));
    const eE = rr ? Math.min(...rr.map((p) => F.N(p)[1])) - 4 : Math.max(...ra.map((p) => F.N(p)[1]));
    if (nB - nA > 16 && eE - eW > 12) {
      const pl = F.box(nA + 5, nB - 5, eW, eE);
      const g = seat(M, pl);
      M.G.prism('brick', pl, g.lo - 0.4, g.y + 0.3, 'brick');
      court(C, inset(pl, 4), { y: g.y + 0.3, gy: g.y, paths: 4, trees: 0.35, palms: 0.45, hedge: false });
    }
    // red-paved aprons round the tower bases
    for (const t of [ra, rb]) {
      const apron = inset(t, -5.5), g = seat(M, apron);
      M.G.prism('brick', apron, g.lo - 0.4, g.y + 0.22, 'brick');
    }
  }
  const omr = facing(site, east, 80);
  if (omr) {
    // the gates where the campus ring road meets OMR: by Tower B's north face and south of Tower A
    const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];
    const nOf = (p: V2) => dot(p, north);
    const uAt = (n: number) => {
      // the point along the OMR edge whose north coordinate is n
      const na = nOf(omr.a), nb = nOf(omr.b);
      return Math.max(10, Math.min(omr.len - 10, ((n - na) / (nb - na)) * omr.len));
    };
    const gates: number[] = [];
    if (rb) gates.push(uAt(Math.max(...rb.map(nOf)) + 8));
    if (ra) gates.push(uAt(Math.min(...ra.map(nOf)) - 20));
    for (const u of gates) gatehouse(C, at(omr, u - 6.5, -2.5), at(omr, u + 6.5, -2.5), { kind: 'none', booth: 'median', barriers: 2 });
    // the boundary wall on OMR: dark terracotta with a black railing (photographs), open at the gates
    compoundWall(C, [at(omr, 1, -1), at(omr, omr.len - 1, -1)], { h: 1.3, mat: 'brick', rail: true, gaps: gates.map((u) => [at(omr, u, -1), 9] as [V2, number]) });
    // palms and shade trees inside the wall, clear of the gates
    for (let u = 7; u < omr.len - 7; u += 9.5) {
      if (gates.some((g) => Math.abs(g - u) < 12)) continue;
      const p = at(omr, u, -5.5);
      if (M.rand() < 0.6) C.grove.palm(p[0], p[1], 7 + M.rand() * 2.5); else C.grove.tree(p[0], p[1], 3.6 + M.rand() * 1.2);
    }
  }
  // the other edges: shade trees along the boundary
  for (const e of ringEdges(site, 40)) {
    if (omr && e.i === omr.i) continue;
    for (let u = 10; u < e.len - 10; u += 16) {
      const p = at(e, u, -4);
      if (kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r).some((x) => insideRing(p, inset(x.ring!, -3)))) continue;
      C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.4);
    }
  }
  C.build(group);
  notes.unshift('World Trade Center Chennai: Tower A (105 m) and Tower B (81 m roof, fins to 88 m) on their OSM footprints as rows of stepped slabs in aqua glass behind terracotta fins (lit amber at night), the restaurant tower with WORLD TRADE CENTER on its terracotta band and the glass pavilion under its cantilevered roof, the hotel and utility towers, the sports court, gates and plaza. Slab heights, fin pattern, plant and planting are illustrated; the Brigade Residences lie outside this site.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== towers

/**
 * A WTC tower: the footprint cut along its length into slabs of the given heights (west to east), deep glass slots
 * between them, aqua glass behind terracotta fins on every face (denser on the ends), lit fin tops and corner lines at
 * night, a plant penthouse with solar panels on the tallest slab, aviation lights.
 */
function wtcTower(C: Campus, ring: V2[], heights: number[], east: V2, floor: number, seed: number) {
  const M = C.M;
  const ax = axes(ring);
  const eu = ax.ca * east[0] + ax.sa * east[1] > 0 ? 1 : -1; // +u runs east when eu > 0
  const n = heights.length, L = ax.u1 - ax.u0, gap = 2.6, rec = 2.2;
  const st = seat(M, ring);
  const cuts: number[] = [];
  for (let k = 0; k <= n; k++) cuts.push(ax.u0 + (L * k) / n);
  const hAt = (k: number) => heights[eu > 0 ? k : n - 1 - k];
  const skin: Facade = { ...aqua, floor };
  let tallest = { k: 0, h: -1 };
  const tops: { ring: V2[]; roof: number; h: number }[] = [];
  for (let k = 0; k < n; k++) {
    const h = hAt(k);
    const a = cuts[k] + (k > 0 ? gap / 2 : -1), b = cuts[k + 1] - (k < n - 1 ? gap / 2 : -1);
    const slab = ax.cut(a, b, ax.v0 - 1, ax.v1 + 1);
    if (slab.length < 3) continue;
    const r = office(C, slab, h, { skin, wall: 'darkGlass', lobby: 6.6, lobbyGlass: 'darkGlass', parapet: 1.4, plant: 0.1, core: false,
      roof: 'concrete', coping: 'terracotta', aviation: false, y0: st.y, base: st.lo - 1.5 });
    tops.push({ ring: slab, roof: r.roof, h });
    if (h > tallest.h) tallest = { k: tops.length - 1, h };
    // fins: every face but the inner ends at the slots; the narrow ends (and the end slabs' outer faces) densest
    for (const e of ringEdges(slab, 2)) {
      const mid = ax.U([(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2])[0];
      const along = Math.abs(e.t[0] * ax.ca + e.t[1] * ax.sa) > 0.7; // a long face (runs along u)
      const inner = !along && ((k > 0 && Math.abs(mid - a) < 1.5) || (k < n - 1 && Math.abs(mid - b) < 1.5));
      if (inner) continue;
      terracotta(C, e, r.y0, r.roof + 1.4, { spacing: along ? 1.9 : 0.95, over: 2.8, seed: seed + k * 3, slim: along ? 0.62 : 1 });
    }
  }
  // the glass slots between the slabs, recessed and dark, up to the lower neighbour's roof
  for (let k = 1; k < n; k++) {
    const hn = Math.min(hAt(k - 1), hAt(k));
    const slot = ax.box(cuts[k] - gap / 2 - 0.1, cuts[k] + gap / 2 + 0.1, ax.v0 + rec, ax.v1 - rec);
    mass(M, slot, st.y, st.y + hn - 2.2, { facade: { ...skin, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.2, band: 0.3, spandrel: 'black' }, body: 'darkGlass',
      parapet: 0.4, base: st.lo - 1.5, roof: 'darkConcrete', coping: 'darkSteel' });
  }
  // lit corner lines at the four outer corners (night photograph of Tower B)
  const cornerLine = (u: number, v: number, top: number) => {
    const p = ax.P(u, v), out: V2 = [p[0] + (p[0] - ax.c[0]) * 0.002, p[1] + (p[1] - ax.c[1]) * 0.002];
    M.G.beam('paintOrange@0.85', [out[0], st.y + 6.6, out[1]], [out[0], top, out[1]], 0.22, 0.22);
  };
  const h0 = hAt(0), h1 = hAt(n - 1);
  for (const v of [ax.v0 - 0.15, ax.v1 + 0.15]) { cornerLine(ax.u0 - 0.15, v, st.y + h0 - 0.5); cornerLine(ax.u1 + 0.15, v, st.y + h1 - 0.5); }
  // the plant penthouse with solar panels on the tallest slab, and the aviation lights
  const t = tops[tallest.k];
  if (t) {
    const sa = axes(t.ring, ax.ang);
    const ph = sa.box(sa.u0 + (sa.u1 - sa.u0) * 0.18, sa.u1 - (sa.u1 - sa.u0) * 0.18, sa.v0 + (sa.v1 - sa.v0) * 0.24, sa.v1 - (sa.v1 - sa.v0) * 0.24);
    mass(M, ph, t.roof, t.roof + 5.6, { facade: { ...PRESETS.plant, wall: 'offwhite', frame: 'steel' }, body: 'offwhite', parapet: 0.6, base: t.roof - 0.2,
      roof: 'concrete', coping: 'steel' });
    solar(M, inset(ph, 1.2), t.roof + 5.6, { share: 0.9, margin: 0.6, seg: 8, row: 3.0 });
    aviationRoof(M, t.ring, t.roof + 1.4 + 2.8);
    const c = centreOf(ph);
    aviation(M, c[0], t.roof + 6.2, c[1]);
  }
  for (const s of tops) if (s !== t && s.h > 60) aviationRoof(M, s.ring, s.roof + 1.4 + 2.8);
}

/** fin modules: ten widths and depths (HOK: "limited to 10 unique modules"), three of them in the darker terracotta */
const FIN_W = [0.32, 0.46, 0.32, 0.62, 0.32, 0.46, 0.32, 0.62, 0.46, 0.32];
const FIN_D = [0.55, 0.85, 0.4, 0.65, 0.95, 0.5, 0.75, 0.45, 0.6, 0.8];

/**
 * Terracotta fins along a face from y0 to the parapet top y1, rising `over` metres above it in a ragged line; their top
 * 2.8 m lit amber at night (uplit fin heads) unless lit is false.
 */
function terracotta(C: Campus, e: Edge, y0: number, y1: number, o: { spacing: number; over: number; seed: number; lit?: boolean; slim?: number }) {
  const M = C.M;
  const n = Math.max(1, Math.round(e.len / o.spacing));
  const lit = o.lit ?? true;
  const kA = M.unit('fin', 'terracotta'), kB = M.unit('fin', 'brick');
  const tA = M.unit('proud', lit ? 'terracotta@0.8' : 'terracotta'), tB = M.unit('proud', lit ? 'brick@0.8' : 'brick');
  for (let k = 0; k <= n; k++) {
    const m = (k * 7 + o.seed) % 10;
    const w = FIN_W[m] * (o.slim ?? 1), d = FIN_D[m] * (0.4 + 0.6 * (o.slim ?? 1));
    const u = Math.min(e.len - w / 2, Math.max(w / 2, (k * e.len) / n));
    const p = at(e, u, 0.06);
    const dark = m === 3 || m === 7 || m === 8;
    const yTop = y1 + o.over * (0.55 + 0.45 * (((m * 3) % 5) / 4));
    const yLit = Math.max(y0 + 1, yTop - 2.8);
    M.onWall(dark ? kB : kA, p[0], y0, p[1], e.n, w, yLit - y0, d);
    M.onWall(dark ? tB : tA, p[0], yLit, p[1], e.n, w, yTop - yLit, d);
  }
}

// ================================================================================================== restaurant tower

/**
 * The restaurant tower: a base of dark terracotta panels with slit windows (three floors) carrying the WORLD TRADE
 * CENTER band on its OMR face, the glass pavilion on top (two double-height floors) and the deep mono-pitch roof
 * cantilevered beyond it, rising towards the towers, its terracotta fascia and lit soffit, its teal top.
 */
function restaurant(C: Campus, ring: V2[], h: number, east: V2, north: V2) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, baseTop = y0 + 13.6, glassTop = y0 + 23.4;
  const slits: Facade = { kind: 'punched', wall: 'brick', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.5, mode: 'office', floor: 4.5, bay: 2.6,
    win: [0.55, 3.0], sillH: 0.8 };
  mass(M, ring, y0, baseTop, { facade: slits, body: 'brick', parapet: 1.1, base: st.lo - 1.5, roof: 'stone', coping: 'terracotta' });
  // the OMR face: the terracotta band with the name in silver letters (lit white at night) and the white BRIGADE panel
  const ef = facing(ring, east, 15);
  if (ef) {
    M.wallBox('terracotta', ef, 0.6, ef.len - 0.6, baseTop - 3.6, baseTop - 0.5, 0.35, 0.02);
    const nEnd = (ef.t[0] * north[0] + ef.t[1] * north[1]) > 0 ? 1 : -1; // +u runs north when nEnd > 0
    const uName = nEnd > 0 ? ef.len * 0.43 : ef.len * 0.57, uPanel = nEnd > 0 ? ef.len - 4.2 : 4.2;
    sign(M, 'WORLD TRADE CENTER', { at: at(ef, uName, 0.4), y: baseTop - 2.75, n: ef.n, h: 1.15, mat: 'steel@0.9', spacing: 1.7, maxW: ef.len * 0.7, depth: 0.1 });
    M.wallBox('white@0.5', ef, uPanel - 3.4, uPanel + 3.4, baseTop - 3.3, baseTop - 0.8, 0.12, 0.4);
    sign(M, 'BRIGADE', { at: at(ef, uPanel, 0.55), y: baseTop - 2.4, n: ef.n, h: 0.7, mat: 'darkSteel', depth: 0.06 });
  }
  // the glass pavilion, set back 2 m behind the base's parapet
  const box = inset(ring, 2.0);
  mass(M, box, baseTop, glassTop, { facade: { kind: 'curtain', glass: 'glass', lit: warm('glass'), share: 0.75, mode: 'retail', floor: 4.9, bay: 3.0,
    mullion: 1.5, frame: 'steel', band: 0.35, spandrel: 'steel', wall: 'steel' }, body: 'steel', parapet: 0, base: baseTop - 0.3, noRoof: true });
  // the roof: overhanging 4 m all round, rising gently towards the west (the towers) to the measured height
  const roof = inset(ring, -4.0);
  const c = centreOf(roof);
  let lo = Infinity, hi = -Infinity;
  for (const p of roof) { const w = -((p[0] - c[0]) * east[0] + (p[1] - c[1]) * east[1]); lo = Math.min(lo, w); hi = Math.max(hi, w); }
  const yLo = y0 + 27.6, yHi = Math.max(yLo + 1, y0 + h - 0.6);
  const yR = (p: V2) => yLo + (yHi - yLo) * ((-((p[0] - c[0]) * east[0] + (p[1] - c[1]) * east[1]) - lo) / Math.max(1, hi - lo));
  M.G.cap('copper', roof, (p) => yR(p) + 0.6, 1);
  M.G.cap('terracotta@0.7', roof, (p) => yR(p), -1);
  M.G.walls('terracotta', roof, (p) => yR(p), (p) => yR(p) + 0.6);
  // the clerestory glass between the pavilion and the rising roof
  M.G.walls(warm('glass'), box, glassTop, (p) => yR(p));
  // slim steel columns at the corners of the overhang
  for (const e of ringEdges(inset(ring, -3.4), 6)) {
    const p = at(e, 0);
    M.G.post('steel', p[0], p[1], baseTop, yR(p), 0.14, 0.14, 8);
  }
}

// ================================================================================================== sports court

/** A blue court on a red surround between two tall net screens (the two thin 11 m footprints), with end nets. */
function sportsCourt(C: Campus, a: V2[], b: V2[], h: number) {
  const M = C.M;
  const ax = axes(a), bx = axes(b, ax.ang);
  // the screens' centre lines (along their long axes)
  const lineOf = (x: typeof ax): [V2, V2] => [x.P(x.u0, (x.v0 + x.v1) / 2), x.P(x.u1, (x.v0 + x.v1) / 2)];
  const [a0, a1] = lineOf(ax), [b0, b1] = lineOf(bx);
  // pair the ends so the court is a quadrilateral
  const swap = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) > Math.hypot(a0[0] - b1[0], a0[1] - b1[1]);
  const [c0, c1] = swap ? [b1, b0] : [b0, b1];
  const court: V2[] = [a0, a1, c1, c0];
  const g = seat(M, court);
  M.G.prism('templeRed', inset(court, -1.5), g.lo - 0.3, g.y + 0.1, 'templeRed');
  M.G.prism('paintBlue', inset(court, 1.2), g.y + 0.1, g.y + 0.16, 'paintBlue');
  // white lines: the boundary and the halfway line
  const ci = inset(court, 1.6);
  for (const e of ringEdges(ci, 1)) M.G.beam('marking', [e.a[0], g.y + 0.18, e.a[1]], [e.b[0], g.y + 0.18, e.b[1]], 0.1, 0.02);
  const m0: V2 = [(ci[0][0] + ci[3][0]) / 2, (ci[0][1] + ci[3][1]) / 2], m1: V2 = [(ci[1][0] + ci[2][0]) / 2, (ci[1][1] + ci[2][1]) / 2];
  M.G.beam('marking', [m0[0], g.y + 0.18, m0[1]], [m1[0], g.y + 0.18, m1[1]], 0.1, 0.02);
  // nets: posts every 5 m on all four sides, rails at four heights (they read as a net from the city)
  const post = M.unit('box', 'darkSteel');
  for (const e of ringEdges(court, 1)) {
    const k = Math.max(1, Math.round(e.len / 5));
    for (let j = 0; j <= k; j++) { const p = at(e, (e.len * j) / k); M.put(post, p[0], g.y - 0.3, p[1], 0, 0.16, h + 0.3, 0.16); }
    for (const f of [0.25, 0.5, 0.75, 1]) M.G.beam(f === 1 ? 'darkSteel' : 'green', [e.a[0], g.y + h * f, e.a[1]], [e.b[0], g.y + h * f, e.b[1]], 0.05, f === 1 ? 0.12 : 0.04);
    // the mesh: thin verticals every metre
    const kv = Math.max(1, Math.round(e.len / 1.0));
    for (let j = 1; j < kv; j++) {
      const p = at(e, (e.len * j) / kv);
      M.put(M.unit('box', 'green'), p[0], g.y + 0.1, p[1], 0, 0.03, h - 0.1, 0.03);
    }
  }
  // floodlights on the corner posts
  for (const p of court) M.G.box('floodlight', p[0], g.y + h + 0.4, p[1], 0.9, 0.5, 0.3);
}

// ================================================================================================== utilities

function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
