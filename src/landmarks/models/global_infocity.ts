// Global Infocity Park, Kandanchavadi, Perungudi, at 40 MGR Salai (Veeranam Road): built by Shapoorji Pallonji as SP
// Infocity (architect Hafeez Contractor), bought by a CPPIB joint venture in 2015 and by Mapletree in December 2018,
// which renamed it. Three blocks of three basements, a ground and 13 floors: Block A (2009, floor plate 69,000 sq ft),
// Block B (2013, 67,200 sq ft) and Block C (2015, 62,371 sq ft), about 2.7 million sq ft leasable on 12.52 acres.
//
// MAPPED (read from the record at build time): the site w132459611 (suppression "inside"); the three blocks, which OSM
// draws as one outline w132190846: it is cut here into the south block, the middle block on the spine and the north
// block where the outline narrows between them (the floor plates are about 6,000, 5,000 and 6,500 m2, close to the
// published ones; which letter is which block is not published, see below); the stone-clad core o14501464 in the
// corner between the middle and north blocks (51 m); the canopy w364454811 by the entrance; every satellite footprint
// the tiles leave to the model (sheds, cabins and plant along the boundary), at its measured height.
// HEIGHT CORRECTION: the record's 75 m is an artefact: Google's 2.5D is split by a tile seam down the middle of the
// complex, the west half reading 75 to 88 m and the east half 45 to 55 m. A ground and 13 office floors at 4.0 m make
// 56 m to the parapet, which is how all three blocks are built.
// FROM PHOTOGRAPHS (Mapletree's acquisition release, December 2018) AND ESRI IMAGERY (February 2026): one block in
// white cladding with rows of blue windows, the others in green-blue glass in horizontal silver bands, tall cream stone
// cores between them, a dark plant screen on a glass block's roof, solar panels and plant on the roofs, a yellow court
// and planting on the north block's east wing, the drop-off loop at the north-east entrance from MGR Salai, woods to the
// west. The facade contractor lists structural glazing, louvres and ACP for Blocks B and C, so the white block is taken
// to be Block A, the north one (the largest plate).
// ILLUSTRATED: which block is which, the bay rhythm, the crowns, the court and planting on the roof, the drop-off
// island, gates, cars and trees. No park sign is drawn: no photograph of one was found; tenant logos are not drawn.
// Sources: mapletree.com.sg release, 11 December 2018 (renaming, three towers, 2.7 million sq ft, photographs);
// mingtiandi.com (CPPIB and Mapletree sales); properties.cityinfoservices.com block listings (floors, plates, years);
// Freshworks lease deed on sec.gov (12.52 acres, Plot 40 MGR Salai, Block B G+13); Nikitha Facade Systems project list
// (SP Infocity Blocks B and C, Hafeez Contractor); Esri World Imagery Wayback; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, axes, compass, coreTower, gatehouse, inset, kerbs, office, parkRows, ringEdges,
  roundabout, seat, warm,
} from './_campus';
import { clip, crossings, solar } from './_modern';
import { type NE, alignedNE, claimed, rest, siteRings } from './_itparks';

const ID = { MAIN: 'w132190846', CORE: 'o14501464-7b16-4b' };
/** the blocks' parapet height: a ground and 13 floors of 4.0 m (see the header) */
const H = 56.0, FL = 4.0;

/** Block A: white cladding with rows of blue windows */
const white: Facade = { kind: 'punched', wall: 'white', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.4, mode: 'office', floor: FL,
  bay: 3.7, win: [2.9, 1.9], sillH: 0.9 };
/** Blocks B and C: green-blue glass in horizontal silver bands */
const bands: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.42, mode: 'office', floor: FL, bay: 4.5,
  mullion: 1.5, mw: 0.1, md: 0.16, frame: 'steel', band: 0.7, spandrel: 'steel', wall: 'steel' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2009);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];

  // ---------------------------------------------------------------- the three blocks, cut from the one outline
  const main = kit.feature(lm, ID.MAIN);
  if (main?.ring && main.ring.length >= 3) {
    done.add(ID.MAIN);
    const rg = main.ring;
    // the outline's own axes, named by the compass (n along the spine, e across it), so every cut is square to the walls
    const F = alignedNE(rg, east, north);
    const local = rg.map((p) => F.N(p) as V2);
    const back = (q: V2): V2 => F.P(q[0], q[1]);
    // the two necks where the spine narrows between the blocks: the narrowest metre in each third of its length
    const ns = local.map((q) => q[0]);
    const n0 = Math.min(...ns), n1 = Math.max(...ns), span = n1 - n0;
    const widthAt = (n: number) => { const xs = crossings(local, 0, n); let w = 0; for (let i = 0; i + 1 < xs.length; i += 2) w += xs[i + 1] - xs[i]; return w; };
    const neck = (f0: number, f1: number) => {
      let best = Infinity, lo = 0, hi = 0;
      for (let n = n0 + span * f0; n <= n0 + span * f1; n += 1) {
        const w = widthAt(n);
        if (w < best - 0.5) { best = w; lo = hi = n; } else if (Math.abs(w - best) <= 0.5 && hi === n - 1) hi = n;
      }
      return (lo + hi) / 2;
    };
    const cutS = neck(0.18, 0.42), cutN = neck(0.58, 0.82);
    const south = clip(local, 0, cutS, false).map(back);
    const middle = clip(clip(local, 0, cutS, true), 0, cutN, false).map(back);
    const northB = clip(local, 0, cutN, true).map(back);
    const st = seat(M, rg);
    // Block A (north): white with rows of blue windows; a court and planting on its east wing's roof
    if (northB.length >= 3) {
      const r = office(C, northB, H, { skin: white, wall: 'white', lobby: 5.5, lobbyGlass: 'darkGlass', parapet: 1.4, plant: 0.18, y0: st.y,
        crown: { kind: 'band', h: 1.6, mat: 'white' }, core: { w: 10, d: 7, h: 4.5, mat: 'white' } });
      roofCourt(C, northB, r.roof, F);
    }
    // Block C (middle, on the spine): glass bands, a dark plant screen on the roof
    if (middle.length >= 3) {
      const r = office(C, middle, H, { skin: bands, wall: 'steel', lobby: 5.5, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.3, y0: st.y,
        crown: { kind: 'band', h: 1.2, mat: 'steel' }, core: false });
      const mc = axes(middle);
      const scr = mc.box(mc.u0 + (mc.u1 - mc.u0) * 0.3, mc.u1 - (mc.u1 - mc.u0) * 0.3, mc.v0 + (mc.v1 - mc.v0) * 0.25, mc.v1 - (mc.v1 - mc.v0) * 0.25);
      office(C, scr, 6.0, { skin: { kind: 'louvred', wall: 'darkSteel', frame: 'darkSteel', floor: 6 }, wall: 'darkSteel', lobby: 0, parapet: 0.4,
        plant: 0, core: false, y0: r.roof, base: r.roof - 0.2, roof: 'darkConcrete' });
    }
    // Block B (south): glass bands, solar panels
    if (south.length >= 3) {
      const r = office(C, south, H, { skin: bands, wall: 'steel', lobby: 5.5, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.2, y0: st.y,
        crown: { kind: 'band', h: 1.2, mat: 'steel' }, core: { w: 9, d: 7, h: 4.2, mat: 'sand' } });
      solar(M, inset(south, 6), r.roof, { share: 0.35, margin: 1, seg: 10 });
    }
    // the cream stone cores where the blocks meet: tall blank walls carrying the tenants' signs (not drawn)
    for (const cut of [cutS, cutN]) {
      // a core 9 m wide on the spine's west face at each joint (where the outline crosses the cut line furthest west)
      const xs = crossings(local, 0, cut);
      if (!xs.length) continue;
      const es = xs[0];
      const coreRing = [back([cut - 4.5, es - 0.6]), back([cut + 4.5, es - 0.6]), back([cut + 4.5, es + 12]), back([cut - 4.5, es + 12])];
      coreTower(C, coreRing, st.y, st.y + H + 3.5, { mat: 'sand', slit: 'darkGlass', cap: 'sand' });
    }
  } else notes.push('The blocks w132190846 are not in the record.');

  // ---------------------------------------------------------------- the stone core in the corner by the north block
  const core = kit.feature(lm, ID.CORE);
  if (core?.ring && core.ring.length >= 3) {
    done.add(ID.CORE);
    const st = seat(M, core.ring);
    coreTower(C, core.ring, st.y, st.y + H + 3.5, { mat: 'sand', slit: 'darkGlass', cap: 'sand' });
  }

  // ---------------------------------------------------------------- the sheds, cabins, plant and the entrance canopy
  rest(C, kit, lm, done, (rg) => claimed(sites, rg), { wall: 'offwhite' });

  // ---------------------------------------------------------------- the entrance from MGR Salai: gate, drop-off loop, trees
  // the frontage on the entrance road from MGR Salai: the east-facing edge furthest east
  const front = ringEdges(site, 15).filter((e) => dot(e.n, east) > 0.8).sort((a, b) => dot(at(b, b.len / 2), east) - dot(at(a, a.len / 2), east))[0];
  if (front) {
    const mid = front.len / 2;
    gatehouse(C, at(front, mid - 7, -2.5), at(front, mid + 7, -2.5), { kind: 'none', booth: 'median', barriers: 2 });
    for (let u = 4; u < front.len - 4; u += 8) if (Math.abs(u - mid) > 10) { const p = at(front, u, -3.5); C.grove.palm(p[0], p[1], 7 + M.rand() * 2); }
  }
  // the drop-off loop north-east of the north block (imagery and the mapped service road round it), and the parking in
  // the forecourt along the east faces, square to the blocks
  if (main?.ring) {
    const F = alignedNE(main.ring, east, north);
    const nE = Math.max(...main.ring.map((p) => F.N(p)[0])), eE = Math.max(...main.ring.map((p) => F.N(p)[1]));
    const ctr = F.P(nE - 22, eE + 45);
    if (inside(ctr, site)) {
      roundabout(C, ctr, 8.5, { feature: 'fountain', palms: 6 });
      const loop: V2[] = [];
      for (let k = 0; k <= 24; k++) { const t = (k / 24) * Math.PI * 2; loop.push([ctr[0] + Math.cos(t) * 15.5, ctr[1] + Math.sin(t) * 15.5]); }
      kerbs(C, loop, 7, { lamps: 16, sides: true, closed: false });
    }
    const box = F.box(nE - 150, nE - 70, eE + 6, eE + 18);
    if (box.every((p) => inside(p, site))) parkRows(C, box, { angle: Math.atan2(F.P(1, 0)[1] - F.P(0, 0)[1], F.P(1, 0)[0] - F.P(0, 0)[0]), share: 0.7 });
  }
  // trees along the west boundary (the woods behind the park)
  for (const e of ringEdges(site, 40)) {
    if (dot(e.n, east) > -0.6) continue;
    for (let u = 6; u < e.len - 6; u += 9) { const p = at(e, u, -4); C.grove.tree(p[0], p[1], 3.8 + M.rand() * 1.8); }
  }

  C.build(group);
  notes.unshift('Global Infocity Park: the three blocks of a ground and 13 floors (56 m, correcting the record\'s 75 m, a 2.5D tile seam) cut from the one OSM outline, Block A in white with blue windows, Blocks B and C in green glass bands, cream stone cores between them, plant, solar and a roof court, the MGR Salai gate and the drop-off loop. Which block is which letter, the facade rhythm and planting are illustrated; no park sign was found to draw.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/** A yellow court and planted beds on the east wing of a block's roof (imagery), square to the block. */
function roofCourt(C: Campus, ring: V2[], y: number, F: NE) {
  const M = C.M;
  const local = ring.map((p) => F.N(p) as V2);
  // the east wing: where the outline is crossed 22 m in from its east end
  const eMax = Math.max(...local.map((q) => q[1]));
  const ns = crossings(local, 1, eMax - 22);
  if (ns.length < 2) return;
  const n0 = ns[0], n1 = ns[ns.length - 1], nc = (n0 + n1) / 2;
  if (n1 - n0 < 33) return;
  const court = F.box(nc - 14, nc + 14, eMax - 31, eMax - 13);
  M.G.prism('paintYellow', court, y, y + 0.12, 'paintYellow');
  for (const e of ringEdges(inset(court, 1), 1)) M.G.beam('white', [e.a[0], y + 0.14, e.a[1]], [e.b[0], y + 0.14, e.b[1]], 0.1, 0.02);
  // planted beds either side of the court
  const c0 = F.P(nc, eMax - 22);
  const deck = C.deck(y + 0.5, M.g(c0[0], c0[1]));
  for (const s0 of [-1, 1]) {
    M.G.prism('grass', F.box(nc + s0 * 15.2 - 1.3, nc + s0 * 15.2 + 1.3, eMax - 31, eMax - 13), y, y + 0.5, 'grass');
    for (let k = 0; k < 4; k++) { const p = F.P(nc + s0 * 15.2, eMax - 29 + k * 5); deck.tree(p[0], p[1], 1.2 + M.rand() * 0.4); }
  }
}

function inside(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
