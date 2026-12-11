// Futura Tech Park (Futura IT Park), Karapakkam, at 334 Rajiv Gandhi Salai (OMR), Sholinganallur: built from 2007 by
// Appaswamy Real Estates, later bought by Xander. Block A (a basement, a ground, two stilt floors and seven floors) is
// PayPal's India office, renewed in 2022; Block B (two basements, a ground and eight floors) holds Standard Chartered
// GBS and others; Block C (a ground and nine floors of about 8,000 sq ft, 2021) stands south of the gap between them,
// outside the mapped outline.
//
// MAPPED (read from the record at build time): the outline w540617460 "Futura IT Park" (suppression "self"); it is
// tagged layer -2, the park's basement under its decks, so nothing is drawn for it, and the tiles drop with it every
// building lying more than half inside it, which this model builds: Block A w355100244 (OSM names it for its tenant
// PayPal) and Block B w355100323, at their Google 2.5D heights (53.8 and 52.9 m, to the tops of their crowns). The
// guard cabin w355682486 by the gate is mostly outside the outline and stays a tile building.
// HEIGHTS: Block A's ten levels and Block B's nine come to about 42 to 47 m at 4.2 to 4.7 m a level; with the stilt
// floors, the roof frames and Block B's tall pergola they reach the 2.5D's 53 to 54 m, which is kept for the tops.
// FROM PHOTOGRAPHS (property listings for Tower B and Tower C, 2025, and the gate) AND ESRI IMAGERY (February 2026):
// Block A in white stone with grouped teal windows, a crimson framed panel with dark glass strips on its south face and,
// at its OMR end, a teal glass box rising a floor above the roof with a white box on top (PayPal's sign, drawn blank);
// Block B in white stone with grouped teal windows, teal glass on its west end, a mustard-yellow framed panel with green
// glass strips over a glass entrance canopy on its south face, a white pergola crown between tall corner piers; at the
// gate on OMR a black board edged in gold with FUTURA in large white letters over TECH PARK and the name in Tamil, on
// the guard cabin, a white sliding gate, a lawn and hedges along the drive.
// ILLUSTRATED: Block C as a whole. Its satellite sliver o79024e22 (4 by 21 m) is dropped from the tiles, and the block
// is built here on the footprint Google's 2.5D raster measures round it (about 34 by 17.5 m, aligned with Block A), to
// the sliver's measured 44.7 m: a ground and nine floors to a 42.5 m parapet under a light pergola. No photograph of
// Block C itself was found (the Block C listings show Blocks A and B), so it wears the park's family style: white
// stone with grouped teal windows and a teal glass face towards OMR. Also illustrated: the window grouping and bay
// widths, the panels' exact positions, plant, the deck planting, cars and trees. Tenant names and logos are not drawn;
// the board's address line and gold logo are left off.
// Sources: properties.cityinfoservices.com listings for Blocks A, B and C (floors, tenants, 2021); x-officeparks.com
// release (Xander, two towers, 570,000 sq ft, 6 acres); prithviestates.com repost of the Economic Times (PayPal renewal,
// 2022); Wikipedia "List of tech parks in Chennai" (Appaswamy, 2007); office.addressadvisors.com Tower B and Tower C
// listings (photographs of the blocks and the gate board); myhq.in and JLL Block C listings (floor plate and plan);
// Esri World Imagery Wayback; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, axes, compass, court, facade, facing, inset, office, parkRows, ringEdges, seat,
  sign, subEdgeOf, warm,
} from './_campus';
import { canopy } from './_modern';
import { alignedNE, dropsSelf, siteRings } from './_itparks';

const ID = { A: 'w355100244', B: 'w355100323', C_SLIVER: 'o79024e22-63c2-45' };
const TAMIL = 'ஃப்யூச்சுரா டெக் பார்க்';

/** white stone with grouped teal windows (two or three to a bay) */
const stone: Facade = { kind: 'punched', wall: 'offwhite', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.42, mode: 'office', floor: 4.3,
  bay: 4.6, win: [3.0, 1.9], sillH: 1.0 };
/** teal glass curtain wall */
const teal: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.42, mode: 'office', floor: 4.3, bay: 4.2,
  mullion: 1.4, mw: 0.08, md: 0.14, frame: 'steel', band: 0.5, spandrel: 'darkGlass', wall: 'darkGlass' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2007);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const own = (id: string) => {
    const f = kit.feature(lm, id);
    return f?.ring && f.ring.length >= 3 && dropsSelf(site, f.ring) ? f : null;
  };

  const west: V2 = [-east[0], -east[1]], south: V2 = [-north[0], -north[1]];
  const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];

  // ---------------------------------------------------------------- Block A (PayPal): white stone, the red panel, the teal glass box
  const fa = own(ID.A);
  if (fa?.ring) {
    const rg = fa.ring, top = fa.bh ?? 53.8, par = top - 5.4;
    const r = office(C, rg, par, { skin: stone, wall: 'offwhite', lobby: 5.0, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.2,
      core: { w: 9, d: 6, h: 4.2, mat: 'white' } });
    const sf = facing(rg, south, 40);
    if (sf) {
      // distances along the south face from its west and east ends
      const wEnd = dot(sf.t, west) > 0;
      const fromW = (d: number) => (wEnd ? sf.len - d : d), fromE = (d: number) => (wEnd ? d : sf.len - d);
      // the crimson framed panel a third of the way from the west end, over seven floors, with dark glass strips
      const [p0, p1] = [fromW(36), fromW(50)].sort((x, y) => x - y);
      M.wallBox('stripeRed', sf, p0, p1, r.y0 + 4.6, r.y0 + 4.6 + 7 * 4.3, 0.7, 0);
      for (let k = 0; k < 7; k++) {
        const y = r.y0 + 4.6 + k * 4.3 + 1.5;
        M.wallBox(k % 3 === 1 ? warm('darkGlass') : 'darkGlass', sf, p0 + 1.4, p1 - 1.4, y, y + 1.3, 0.75, 0);
      }
      // the teal glass box: 26 m of the face, 14 m in from the east end, 2.5 m proud, a floor above the roof
      const [g0, g1] = [fromE(14), fromE(40)].sort((x, y) => x - y);
      const box: V2[] = [at(sf, g0, 2.5), at(sf, g1, 2.5), at(sf, g1, -16), at(sf, g0, -16)];
      const gb = office(C, box, par + 3.6, { skin: teal, wall: 'darkGlass', lobby: 5.0, lobbyGlass: 'darkGlass', parapet: 0.8, plant: 0, core: false,
        y0: r.y0, roof: 'darkConcrete', coping: 'steel' });
      // the white box on the glass box's roof (a tenant's sign, drawn blank), on a steel frame
      const sc = at(sf, (g0 + g1) / 2, -3), sax = axes(box);
      const sb = sax.box(sax.U(sc)[0] - 5, sax.U(sc)[0] + 5, sax.U(sc)[1] - 1.2, sax.U(sc)[1] + 1.2);
      M.G.prism('white@0.5', sb, gb.roof + 2.2, top, 'white');
      for (const p of sb) M.G.post('darkSteel', p[0], p[1], gb.roof, gb.roof + 2.2, 0.12, 0.12, 4);
    }
    // a band of dark plant louvres round the roof
    for (const e of ringEdges(inset(rg, 2.5), 6)) M.wallBox('darkSteel', e, 1, e.len - 1, r.roof + 0.2, r.roof + 2.2, 0.3, 0);
  } else notes.push('Block A w355100244 not left to the model.');

  // ---------------------------------------------------------------- Block B: white stone, teal glass west end, mustard panel, pergola
  const fb = own(ID.B);
  if (fb?.ring) {
    const rg = fb.ring, top = fb.bh ?? 52.9, par = top - 5.4;
    const ax = axes(rg);
    const found: { south?: Edge } = {};
    const r = office(C, rg, par, { skin: stone, wall: 'offwhite', lobby: 5.0, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.25, core: false,
      crown: { kind: 'pergola', h: 4.2, mat: 'white', spacing: 4.6, depth: 3.6 },
      compose: (e, y0, y1) => {
        // the west faces in teal glass; the south face teal for its west 12 m, white stone on the rest (photographs)
        if (dot(e.n, west) > 0.7) { facade(M, e, y0, y1, teal); return true; }
        if (dot(e.n, south) > 0.7 && e.len > 25) {
          const wEnd = dot(e.t, west) > 0;
          const [g0, g1] = wEnd ? [e.len - 12, e.len] : [0, 12];
          const [s0, s1] = wEnd ? [0, e.len - 12] : [12, e.len];
          facade(M, subEdgeOf(e, g0, g1), y0, y1, teal);
          facade(M, subEdgeOf(e, s0, s1), y0, y1, stone);
          if (!found.south) found.south = e;
          return true;
        }
        return false;
      } });
    // tall white piers at the corners carrying the pergola (photograph)
    for (const p of inset(rg, -0.2)) M.G.box('white', p[0], r.roof + 2.9, p[1], 1.4, 7.4, 1.4, -ax.ang);
    // the mustard framed panel with green glass strips over the glass entrance canopy, 14 to 30 m from the south face's west end
    const ef = found.south;
    if (ef) {
      const wEnd = dot(ef.t, west) > 0;
      const [u0, u1] = (wEnd ? [ef.len - 30, ef.len - 14] : [14, 30]).map((u) => Math.max(1, Math.min(ef.len - 1, u)));
      M.wallBox('paintYellow', ef, u0, u1, r.y0 + 5.6, r.y0 + 5.6 + 4 * 4.3, 0.9, 0.0);
      for (let k = 0; k < 4; k++) M.wallBox('glassGreen', ef, u0 + 1.2, u1 - 1.2, r.y0 + 5.6 + k * 4.3 + 1.6, r.y0 + 5.6 + k * 4.3 + 2.6, 0.95, 0.0);
      canopy(M, ef, u0 - 1, u1 + 1, r.y0 + 4.6, 6.5, { glass: 'glass@0.3', posts: false, ties: true, postMat: 'steel', t: 0.3 });
    }
  } else notes.push('Block B w355100323 not left to the model.');

  // ---------------------------------------------------------------- Block C (2021): illustrated, on the block Google measured
  // where the sliver o79024e22 stood (now dropped from the tiles): 34 by 17.5 m, aligned with Block A, a ground and nine
  // floors to a 42.5 m parapet and a light pergola to the 44.7 m measured; the park's family style (no photograph found)
  let ringC: V2[] | null = null;
  const ra0 = fa?.ring ?? kit.feature(lm, ID.A)?.ring;
  if (ra0 && ra0.length >= 3) {
    const axA = axes(ra0);
    const ua: V2 = [axA.ca, axA.sa];
    const wDir: V2 = dot(ua, west) > 0 ? ua : [-ua[0], -ua[1]];
    let nDir: V2 = [-wDir[1], wDir[0]];
    if (dot(nDir, north) < 0) nDir = [-nDir[0], -nDir[1]];
    const sl = kit.feature(lm, ID.C_SLIVER);
    const sr = sl?.ring && sl.ring.length >= 3 ? sl.ring : null;
    // the anchor: the sliver's south-east corner, else 6 m east of Block A's west end and 31.5 m south of its south face
    const e0 = sr ? Math.min(...sr.map((p) => dot(p, wDir))) : Math.max(...ra0.map((p) => dot(p, wDir))) - 6;
    const s0 = sr ? Math.min(...sr.map((p) => dot(p, nDir))) : Math.min(...ra0.map((p) => dot(p, nDir))) - 31.5;
    const Q = (w: number, n: number): V2 => [wDir[0] * w + nDir[0] * n, wDir[1] * w + nDir[1] * n];
    ringC = [Q(e0, s0), Q(e0 + 34, s0), Q(e0 + 34, s0 + 17.5), Q(e0, s0 + 17.5)];
    const hC = sl?.bh ?? 44.7;
    office(C, ringC, hC - 2.2, { skin: stone, wall: 'offwhite', lobby: 5.0, lobbyGlass: 'darkGlass', parapet: 1.0, plant: 0.2,
      crown: { kind: 'pergola', h: 2.2, mat: 'white', spacing: 4.2, depth: 2.6 }, core: { w: 6, d: 5, h: 3.6, mat: 'white' },
      compose: (e, y0, y1) => {
        // the east face, towards OMR, in teal glass between white end bays
        if (dot(e.n, east) > 0.7) { facade(M, subEdgeOf(e, 2.5, e.len - 2.5), y0, y1, teal); return true; }
        return false;
      } });
  }

  // ---------------------------------------------------------------- the decks over the basement: lawns, hedges, palms, parking
  const ra = fa?.ring, rb = fb?.ring;
  if (ra) {
    // the forecourt east of Block A, along the drive from the gate: lawn and hedges on its north side, parking on its south
    const sx = axes(site);
    const eu = sx.ca * east[0] + sx.sa * east[1] > 0 ? 1 : -1;
    const aU = ra.map((p) => sx.U(p)[0]);
    const uA = eu > 0 ? Math.max(...aU) + 10 : Math.min(...aU) - 10;
    const uEnd = eu > 0 ? sx.u1 - 22 : sx.u0 + 22;
    const [u0, u1] = uA < uEnd ? [uA, uEnd] : [uEnd, uA];
    if (u1 - u0 > 20) {
      // the drive runs along the strip's middle; the strip's width there, measured on the outline
      const nv = -sx.sa * north[0] + sx.ca * north[1] > 0 ? 1 : -1;
      const um = (u0 + u1) / 2, xs: number[] = [];
      for (const e of ringEdges(site, 0.5)) {
        const a0 = sx.U(e.a), b0 = sx.U(e.b);
        if ((a0[0] - um) * (b0[0] - um) <= 0 && a0[0] !== b0[0]) xs.push(a0[1] + ((um - a0[0]) / (b0[0] - a0[0])) * (b0[1] - a0[1]));
      }
      if (xs.length >= 2) {
        const v0 = Math.min(...xs) + 2, v1 = Math.max(...xs) - 2, vm = (v0 + v1) / 2;
        const lawnSide: [number, number] = nv > 0 ? [vm + 5, v1] : [v0, vm - 5];
        const lotSide: [number, number] = nv > 0 ? [v0, vm - 5] : [vm + 5, v1];
        const lawn = sx.cut(u0, u1, lawnSide[0], lawnSide[1]);
        if (lawn.length >= 3 && lawnSide[1] - lawnSide[0] > 4) court(C, inset(lawn, 0.5), { paths: 0, trees: 0.12, palms: 0.4, hedge: true });
        const lot = sx.cut(u0, u1, lotSide[0], lotSide[1]);
        if (lot.length >= 3 && lotSide[1] - lotSide[0] > 5) parkRows(C, lot, { angle: sx.ang, share: 0.65 });
      }
    }
  }
  if (ra && rb) {
    // the garden between Blocks A and B (north of Block C), square to Block A
    const F = alignedNE(ra, east, north);
    const aW = Math.min(...ra.map((p) => F.N(p)[1])), bE = Math.max(...rb.map((p) => F.N(p)[1]));
    const n0 = Math.min(...ra.map((p) => F.N(p)[0])), n1 = Math.max(...ra.map((p) => F.N(p)[0]));
    if (aW - bE > 14) court(C, F.box(n0, n1, bE + 5, aW - 5), { paths: 3, trees: 0.25, palms: 0.4 });
  }


  // ---------------------------------------------------------------- the gate on OMR: the board, the white sliding gate
  const omr = facing(site, east, 15);
  let boardAt: V2 | null = null;
  if (omr) {
    const mid = omr.len / 2;
    // the white sliding gate across the drive
    const a = at(omr, mid - 6, -1.5), b = at(omr, mid + 6, -1.5), g = M.g((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for (const y of [0.25, 1.0, 1.75]) M.G.beam('white', [a[0], g + y, a[1]], [b[0], g + y, b[1]], 0.08, 0.1);
    for (let k = 0; k <= 12; k++) { const p = at(omr, mid - 6 + k, -1.5); M.G.box('white', p[0], g + 1.0, p[1], 0.06, 1.9, 0.06); }
    // the board over the guard cabin (w355682486, a tile building): black, edged in gold, FUTURA over TECH PARK and the
    // Tamil name, floodlit
    const cabin = kit.feature(lm, 'w355682486')?.ring;
    const cc = cabin && cabin.length >= 3 ? cabin.reduce((s0, p) => [s0[0] + p[0] / cabin.length, s0[1] + p[1] / cabin.length], [0, 0] as V2) : at(omr, mid - 9, -6);
    const n = omr.n;
    const bc: V2 = cabin ? [cc[0] + n[0] * 3.0, cc[1] + n[1] * 3.0] : cc;
    const gb = M.g(bc[0], bc[1]);
    boardAt = bc;
    const rot = -Math.atan2(omr.t[1], omr.t[0]);
    const W = 7.6, Hb = 3.4, yb = gb + 2.6;
    M.G.box('black', bc[0] - n[0] * 0.15, yb + Hb / 2, bc[1] - n[1] * 0.15, W, Hb, 0.3, rot);
    for (const s of [-1, 1]) M.G.box('darkSteel', bc[0] + omr.t[0] * s * (W / 2 - 0.4) - n[0] * 0.4, gb + 1.3, bc[1] + omr.t[1] * s * (W / 2 - 0.4) - n[1] * 0.4, 0.3, 2.6, 0.3, rot);
    const P3 = (u: number, y: number): [number, number, number] => [bc[0] + omr.t[0] * u + n[0] * 0.02, y, bc[1] + omr.t[1] * u + n[1] * 0.02];
    M.G.beam('gold', P3(-W / 2 + 0.15, yb + 0.15), P3(W / 2 - 0.15, yb + 0.15), 0.08, 0.08);
    M.G.beam('gold', P3(-W / 2 + 0.15, yb + Hb - 0.15), P3(W / 2 - 0.15, yb + Hb - 0.15), 0.08, 0.08);
    M.G.beam('gold', P3(-W / 2 + 0.15, yb + 0.15), P3(-W / 2 + 0.15, yb + Hb - 0.15), 0.08, 0.08);
    M.G.beam('gold', P3(W / 2 - 0.15, yb + 0.15), P3(W / 2 - 0.15, yb + Hb - 0.15), 0.08, 0.08);
    sign(M, 'FUTURA', { at: [bc[0] + n[0] * 0.02, bc[1] + n[1] * 0.02], y: yb + 1.75, n, h: 0.8, mat: 'white@0.8', depth: 0.06 });
    sign(M, 'TECH PARK', { at: [bc[0] + n[0] * 0.02, bc[1] + n[1] * 0.02], y: yb + 1.2, n, h: 0.36, mat: 'white@0.8', depth: 0.05 });
    const ta = kit.textPanel(TAMIL, { height: 0.42, color: '#ffffff', bg: null, glow: 0.7 });
    ta.position.set(bc[0] + n[0] * 0.05, yb + 0.62, bc[1] + n[1] * 0.05);
    ta.rotation.y = Math.atan2(n[0], n[1]);
    const tw = (ta.geometry as InstanceType<typeof T.PlaneGeometry>).parameters.width;
    if (tw > W - 1) ta.scale.setScalar((W - 1) / tw);
    group.add(ta);
    // the floodlights over the board
    for (const s of [-1, 1]) M.G.box('floodlight', bc[0] + omr.t[0] * s * 2.2 + n[0] * 0.6, yb + Hb + 0.3, bc[1] + omr.t[1] * s * 2.2 + n[1] * 0.6, 0.6, 0.3, 0.4, rot);
    void rot;
    // palms along the OMR frontage
    for (let u = 5; u < omr.len - 5; u += 7) { if (Math.abs(u - mid) < 16) continue; const p = at(omr, u, -4); C.grove.palm(p[0], p[1], 7.5 + M.rand() * 2); }
  }
  // trees along the long boundaries
  for (const e of ringEdges(site, 40)) {
    if (omr && e.i === omr.i) continue;
    for (let u = 6; u < e.len - 6; u += 12) {
      const p = at(e, u, -3);
      if ([ra, rb, ringC].some((r) => r && inside(p, inset(r, -3)))) continue;
      if (boardAt && Math.hypot(p[0] - boardAt[0], p[1] - boardAt[1]) < 16) continue;
      C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.4);
    }
  }
  void seat;

  C.build(group);
  notes.unshift('Futura Tech Park: Block A (PayPal\'s office) in white stone with its crimson panel and the teal glass box at its OMR end, Block B in white stone with its teal glass west end, the mustard-yellow panel over its glass canopy and its white pergola crown, at their 2.5D heights; Block C (2021) illustrated on the block Google measured where the dropped sliver stood (34 by 17.5 m, 44.7 m) in the park\'s style, as no photograph of it was found; the black and gold FUTURA TECH PARK board with the Tamil name at the OMR gate; the decks over the basement outline (not drawn). Window grouping, panel positions, plant and planting are illustrated; tenant names are not drawn.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

function inside(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
