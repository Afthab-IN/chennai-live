// Dinesh Vihar, the Army Welfare Housing Organisation's turnkey project at Semmancheri off Rajiv Gandhi Salai (OMR),
// Sholinganallur: six towers of 31 floors (two stilt parking floors and 29 floors of flats), about 852 two and three
// bedroom flats, built by True Value Homes; handovers began in February 2019 (Towers E and F first), Tower B in 2020 and
// Tower C in mid 2021, when the residents' association took over the estate.
//
// MAPPED (read from the record at build time): the site w1378836935 (suppression "inside"); the six towers
// w1479404344 to w1479404349 on their OSM footprints (cruciform plans with deep notches, 31 levels); the clubhouse
// w1479404342 (Google 2.5D 13.8 m) beside the pool; the gate block w1479404341. The OSM way w1459885963 repeats the whole
// site as one "building=apartments" of 45,206 m2 (the 2.5D's 81.6 m over it is the towers' average): it is not built.
// HEIGHTS: OSM gives 31 levels (96.7 m at 3.1 m a level). Google 2.5D (June 2023) reads 85 to 97 m (80th percentile) on
// the six towers, and the survey saturates near 99 m across the city. Wikipedia's list of tallest buildings gives 112 m
// and 30 floors (no source). Built here: two stilt floors of 3.6 m, 29 floors of 3.05 m to the main roof at 95.7 m
// (inside the 2.5D range), a two-storey set-back top tier to 101.8 m and the lift machine room to 105.8 m; the 112 m
// figure is not used.
// FROM IMAGERY (Google satellite 2026): pale beige walls with vertical window stacks, deeply notched plans, tops that
// step back in terraces with the machine room in the middle; the pool and clubhouse in the middle of the north row;
// covered car parking along the boundary road; a compound wall.
// ILLUSTRATED: the window and balcony rhythm, the stilt columns, the top tier's height, the parking sheds and planting,
// the lit windows. No gate sign is drawn (no photograph of one was found).
// Sources: awhosena.in project updates (handover dates, towers E and F first, RWA from 1 June 2021, via search
// snippets); nobroker.in (six towers of 31 floors, two stilt floors and 29 floors of flats); en.wikipedia.org "List of
// tallest buildings in Chennai" (112 m, 30 floors, 2018); Google satellite imagery 2026 (Airbus, Maxar); Google Open
// Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type V2, at, centreOf, compoundWall, facade, inset, minor, office, ringArea, ringEdges, seat, warm,
} from './_campus';
import { core, roofParapet, tanks } from './_modern';
import { inside } from './_airport';
import { aviationTop, homeFace } from './_towersres';

const TOWERS = ['w1479404344', 'w1479404345', 'w1479404346', 'w1479404347', 'w1479404348', 'w1479404349'];
const CLUB = 'w1479404342', GATE = 'w1479404341', SITE_AS_BUILDING = 'w1459885963';
const STILT = 3.6, FL = 3.05, FLOORS = 29;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2019);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const notes: string[] = [];
  const done = new Set<string>([SITE_AS_BUILDING]);
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const towers: V2[][] = [];

  // ---------------------------------------------------------------- the six towers
  for (const id of TOWERS) {
    const r = ring(id);
    if (!r) { notes.push(`${id} not in the record.`); continue; }
    done.add(id);
    towers.push(r);
    dvTower(C, r);
  }

  // ---------------------------------------------------------------- the clubhouse and the gate block
  const club = ring(CLUB);
  if (club) {
    done.add(CLUB);
    office(C, club, kit.feature(lm, CLUB)?.bh ?? 13.8, { skin: 'bands', wall: 'offwhite', glass: 'darkGlass', lobby: 4.2, lobbyGlass: 'glass', parapet: 1.0,
      plant: 0, core: false, crown: { kind: 'pergola', h: 2.4, mat: 'white', spacing: 3.5 } });
  }
  const gate = ring(GATE);
  if (gate) { done.add(GATE); minor(C, gate, kit.feature(lm, GATE)?.bh ?? 6.9, { wall: 'offwhite' }); }
  // anything else the tiles leave to the model
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !inside(centreOf(f.ring), site)) continue;
    done.add(f.id);
    minor(C, f.ring, f.bh ?? f.h ?? 4, { wall: 'offwhite' });
  }

  // ---------------------------------------------------------------- the estate: wall, parking sheds, planting
  if (site.length >= 3) {
    compoundWall(C, site, { h: 2.1, mat: 'offwhite', closed: true, rail: false, step: 14 });
    // covered car parking along the inside of the boundary road (imagery), clear of the towers and the clubhouse
    const keep = [...towers, ...(club ? [club] : [])].map((t) => inset(t, -6));
    for (const e of ringEdges(inset(site, 9), 30)) {
      for (let u = 6; u + 12 < e.len - 6; u += 13) {
        const a = at(e, u), b = at(e, u + 12), c: V2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        if (keep.some((k) => inside(c, k) || inside(a, k) || inside(b, k))) continue;
        carport(C, a, b, e.n);
      }
    }
    // shade trees inside the wall and round the towers
    for (const e of ringEdges(inset(site, 3.5), 20)) {
      for (let u = 6; u < e.len - 5; u += 24) {
        const p = at(e, u);
        if (keep.some((k) => inside(p, k))) continue;
        C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.4);
      }
    }
    for (const t of towers) {
      for (const e of ringEdges(inset(t, -8), 8)) {
        const p = at(e, e.len / 2);
        if (!inside(p, inset(site, 6)) || towers.some((o) => inside(p, inset(o, -3)))) continue;
        if (M.rand() < 0.5) C.grove.palm(p[0], p[1], 7 + M.rand() * 2.5); else C.grove.tree(p[0], p[1], 2.8 + M.rand() * 1.2);
      }
    }
  }

  C.build(group);
  notes.unshift('Dinesh Vihar AWHO: six towers of 31 floors (two stilt floors and 29 of flats) on their OSM cruciform footprints, main roofs at 95.7 m (Google 2.5D 85 to 97 m), stepped top tiers and machine rooms to 106 m, the clubhouse, gate block, compound wall and covered parking. The site-wide building w1459885963 is not built. Window rhythm, tops, parking sheds and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * One tower: open stilt floors on columns, pale beige walls with window stacks and balconies on the long faces, the
 * short faces in the notches a shade darker with small windows, a two-storey top tier set back from the roof edge, the
 * machine room and tanks, aviation lights.
 */
function dvTower(C: Campus, ring: V2[]) {
  const M = C.M, st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const stiltTop = y0 + 2 * STILT, roof = stiltTop + FLOORS * FL;
  M.G.walls('offwhite', ring, stiltTop - 0.4, roof + 1.0);
  // the stilt floors: a recessed dark core behind a ring of columns
  const inner = inset(ring, 2.2);
  M.G.walls('darkConcrete', inner, base, stiltTop);
  M.G.cap('concrete', ring, stiltTop - 0.4, -1);
  const col = M.unit('box', 'offwhite');
  for (const e of ringEdges(ring, 2)) {
    const n = Math.max(1, Math.round(e.len / 6));
    for (let k = 0; k <= n; k++) { const p = at(e, Math.min(e.len - 0.4, Math.max(0.4, (k * e.len) / n)), -0.4); M.put(col, p[0], base, p[1], -Math.atan2(e.t[1], e.t[0]), 0.7, stiltTop - base, 0.7); }
    M.wallBox('white', e, 0, e.len, stiltTop - 0.4, stiltTop + 0.5, 0.25);
  }
  // the flats
  for (const e of ringEdges(ring, 2)) {
    if (e.len >= 7) homeFace(M, e, stiltTop, roof, { wall: 'offwhite', floor: FL, bay: 3.6, win: [1.5, 1.5], balcony: 0.14, bdepth: 1.1, slab: 'white', rail: 'steel', margin: 0.7, share: 0.42 });
    else {
      M.wallQuad('stone', e, 0, e.len, stiltTop, roof, 0.03);
      facade(M, e, stiltTop, roof, { kind: 'punched', wall: 'stone', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.35, mode: 'home', floor: FL, bay: 2.6, win: [0.7, 1.2], sillH: 1.2, margin: 0.4 });
    }
    // a white band every tenth floor (the floor lines in the imagery)
    for (let i = 10; i < FLOORS; i += 10) M.wallBox('white', e, 0, e.len, stiltTop + i * FL - 0.2, stiltTop + i * FL + 0.25, 0.2);
  }
  roofParapet(M, ring, roof, 1.0, { roof: 'concrete', wall: 'offwhite', coping: 'white' });
  // the set-back top tier (terraces round it) and the machine room
  const tier = inset(ring, 3.2);
  let top = roof + 1.0;
  if (tier.length >= 3 && ringArea(tier) > 120) {
    const t1 = roof + 2 * FL;
    M.G.walls('offwhite', tier, roof, t1 + 0.9);
    for (const e of ringEdges(tier, 3)) facade(M, e, roof, t1, { kind: 'punched', wall: 'offwhite', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'home', floor: FL, bay: 3.0, win: [1.4, 1.5], sillH: 0.9, margin: 0.5 });
    roofParapet(M, tier, t1, 0.9, { roof: 'concrete', wall: 'offwhite', coping: 'white' });
    const c = centreOf(tier);
    core(M, c[0], c[1], 9, 6, t1, 4.0, { mat: 'offwhite' });
    tanks(M, [[c[0] + 6, c[1]], [c[0] - 6, c[1]]], t1, 'white');
    top = t1 + 4.0;
  }
  aviationTop(M, inset(ring, 0.5), roof + 1.0, 4);
  const c = centreOf(ring);
  if (top > 60) M.G.box('aviationRed', c[0], top + 0.9, c[1], 0.45, 0.35, 0.45);
}

/** A covered parking bay along the boundary: a sheet roof on posts from a to b, 5.5 m deep towards -n, with cars. */
function carport(C: Campus, a: V2, b: V2, n: V2) {
  const M = C.M, d = 5.5;
  const g = M.g((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  const A: V2 = [a[0] - n[0] * d, a[1] - n[1] * d], B: V2 = [b[0] - n[0] * d, b[1] - n[1] * d];
  M.G.quad('steel', [a[0], g + 2.9, a[1]], [b[0], g + 2.9, b[1]], [B[0], g + 2.5, B[1]], [A[0], g + 2.5, A[1]], [0, 1, 0], true);
  for (const p of [a, b, A, B]) M.G.box('steel', p[0], g + 1.3, p[1], 0.15, 2.9, 0.15);
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
  for (let u = 1.4; u < L - 1; u += 2.6) {
    if (M.rand() < 0.35) continue;
    const p: V2 = [a[0] + tx * u - n[0] * d * 0.5, a[1] + tz * u - n[1] * d * 0.5];
    M.fleet.car('car', p[0], g, p[1], n[0], n[1], (['busWhite', 'steel', 'darkSteel', 'busRed', 'black'] as const)[Math.floor(M.rand() * 5)]);
  }
}
