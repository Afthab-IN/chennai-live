// BSR Mall, 378 Old Mahabalipuram Road (Rajiv Gandhi Salai) at the 200 Feet Radial Road junction, Thoraipakkam:
// built by BSR Builders and opened in 2018 to 2019 with Croma, Westside and the first Starbucks on OMR, then the
// 8-screen Cinepolis multiplex on the upper floors; multilevel basement parking. A tall box of a ground floor and six
// upper floors whose OMR front mixes a brown mosaic-tiled slab, cream bands with glass and a screen of white fins.
//
// MAPPED: the site is OSM area w1373636316 ("BSR Mall", landuse=retail) with "inside" suppression, so the model builds
// every building whose centre lies in it: the mall w1067566353, the restaurant pavilion on the north forecourt (Microsoft
// footprint o68273a68, 6.4 m), the service block behind the mall (Google footprint o0000147d, 6.2 m) and the small block
// in the north-west corner (OSM w355053305, 5.3 m). Frame: +x north, +z east towards OMR (the front), -x south towards
// the Radial Road junction.
// MEASURED: Google Open Buildings 2.5D (2023, 1 m grid): the mall p50 35.5 m, p80 39.0 m, p95 44.5 m (max 48.5 m at the
// south-east corner, where the hoarding frames stand); drawn: a 0.6 m plinth, a 5.4 m ground floor and six 5.0 m floors,
// the roof at 36.0 m with a 1.5 m parapet, the plant and projection box at the west to 41.5 m and the hoarding frames on
// the south face to 45 m. The pavilion, the service block and the corner block at their 2.5D heights.
// ILLUSTRATED (Google Street View March and May 2026 from OMR, the OMR service road and the Radial Road; Esri and Google
// satellite views for the roof): the brown mosaic tiles in two tones on the south slab and the lower floors; the cream
// bands and glass ribbons with the projecting glass box in the middle of the front; the white fin screen on the
// north-east; the black fascia over the shopfronts and the white arched entrance; the plain grey north face with its
// glazed stair slot and the cinema's lit board (drawn generic); the two big hoardings on steel frames at the south-east
// corner (plain lit panels); the cream wall at the junction corner with BSR MALL in dark serif letters and
// பிஎஸ்ஆர் மால் under it (the crest above them left out); the restaurant pavilion with its roof-terrace frame; the
// blue parking pylon; the rooftop plant and the blue sheet roofs. Tenant names (Croma, Zudio, Starbucks, Cinepolis) are
// drawn as generic lit boards.
// GUESSED: the west and south faces behind the hoardings, the floor heights, the uses of the two small blocks.
// Sources: wedlockindia.com (BSR Builders, 378 OMR, 8 Cinepolis screens, six floors expected); Westside store page;
// Justdial reviews (multilevel basement parking); X post of 11 Oct 2019 (Cinepolis's first Chennai multiplex);
// Google Street View (Mar and May 2026); Google and Esri satellite views; Google Open Buildings 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type Edge, type MKey, type V2, at, block, centreOf, clip, core, facade, fins, inset, mass, plant, rect, ringEdges, skylight,
  subEdge, uplights, warm,
} from './_modern';
import { SERIF, Shop, freeEdge, lattice, poster } from './_stores';
import { arch, disc } from './_bazaar';

const PLINTH = 0.6, GF = 6.0, FH = 5.0, ROOF = GF + 6 * FH, PAR = 1.5; // roof 36.0
const BROWN: MKey = 'brick', DARKB: MKey = 'paintMaroon', CREAM: MKey = 'cream', GREY: MKey = 'cladding';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 2019), M = S.M;
  const mall = S.ring('w1067566353');
  const missing: string[] = [];
  if (mall.length >= 3) {
    const es = ringEdges(mall, 2);
    const front = es.filter((e) => e.n[1] > 0.9)[0];
    const north = es.filter((e) => e.n[0] > 0.9)[0];
    const back = es.filter((e) => e.n[1] < -0.9)[0];
    const south = es.filter((e) => e.n[0] < -0.9)[0];
    mass(M, mall, PLINTH, ROOF, { body: GREY, parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
    if (front) omrFront(S, front);
    if (north) northFace(S, north);
    if (south) southFace(M, south);
    if (back) {
      facade(M, subEdge(back, 3, back.len - 3), GF, ROOF - 1, { kind: 'louvred', wall: 'darkConcrete', frame: 'steel', floor: 5 });
      for (let u = 6; u < back.len - 6; u += 12) M.wallQuad('darkSteel', back, u, u + 5, 0, 4.6, 0.05);
    }
    roof(M, mall);
  } else missing.push('the mall w1067566353');

  // ---------------------------------------------------------------- the other buildings in the site
  const site = kit.ringLocal(lm) as V2[];
  for (const f of kit.features(lm, ['building', 'footprint'])) {
    if (!f.ring || f.id === 'w1067566353') continue;
    const r = f.ring as V2[], c = centreOf(r);
    if (!inside(c, site)) continue;
    if (f.id.startsWith('o68273a68')) pavilion(S, r, f.bh ?? 6.4);
    else if (f.id.startsWith('o0000147d')) block(M, r, f.bh ?? 6.2, 'punchedOffice', { wall: 'concrete', plant: false });
    else block(M, r, f.bh ?? 5, 'house', { wall: 'offwhite' });
  }
  // ---------------------------------------------------------------- the name wall at the junction corner, the pylon
  if (site.length >= 3) nameWall(S, site);

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Every building in the OSM site w1373636316 at its Google 2.5D height (the mall w1067566353 to a 36 m roof, the '
      + 'pavilion, service block and corner block); the mosaic, bands, fins, hoardings and the BSR MALL corner wall are illustrated '
      + 'from 2026 Street View, with tenant boards generic.' + (missing.length ? ' Missing: ' + missing.join(', ') + '.' : ''),
  };
}

function inside(p: V2, r: V2[]): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  }
  return c;
}

/** Brown mosaic tiles in two tones over a wall panel (instanced boxes on the darker cells). */
function mosaic(M: Shop['M'], e: Edge, u0: number, u1: number, y0: number, y1: number, off: number) {
  M.wallBox(BROWN, e, u0, u1, y0, y1, off);
  const tw = 1.7, th = 1.25, key = M.unit('proud', DARKB);
  let row = 0;
  for (let y = y0; y + th <= y1 + 0.01; y += th, row++) {
    for (let u = u0, col = 0; u + tw <= u1 + 0.01; u += tw, col++) {
      // a loose checker: about half the cells darker, shifting row by row like the real tiles
      if (((col + row * 2) % 3 === 0) || ((col * 7 + row * 3) % 5 === 1)) {
        const p = at(e, u + tw / 2, off);
        M.onWall(key, p[0], y + 0.04, p[1], e.n, tw - 0.08, th - 0.08, 0.04);
      }
    }
  }
}

/** The OMR front: the brown slab at the south end, cream bands with glass in the middle, the fin screen to the north. */
function omrFront(S: Shop, e: Edge) {
  const M = S.M, L = e.len;
  // u runs from the south end (smaller x) to the north
  const sEnd = e.a[0] < e.b[0] ? 0 : L;
  const U = (s: number) => (sEnd === 0 ? s : L - s);
  const span = (s0: number, s1: number): [number, number] => [Math.min(U(s0), U(s1)), Math.max(U(s0), U(s1))];
  // the south slab: brown mosaic from the plinth to above the parapet, standing proud
  const [a0, a1] = span(0, 14);
  mosaic(M, e, a0, a1, GF - 0.6, ROOF + PAR + 1.2, 0.9);
  M.wallBox(BROWN, e, a0, a1, ROOF + PAR + 1.2, ROOF + PAR + 1.6, 1.0);
  // the middle: cream bands and glass ribbons, the projecting glass box on the first and second floors
  const [b0, b1] = span(14, 30);
  facade(M, subEdge(e, b0, b1), GF, ROOF, { kind: 'ribbon', wall: CREAM, glass: 'glassBlue', lit: warm('glassBlue'), share: 0.75, mode: 'retail', floor: FH, band: 1.9, bay: 4, spandrel: CREAM });
  const bx: [number, number] = span(16, 28);
  M.wallBox('darkGlass', e, bx[0], bx[1], GF + 0.2, GF + 2 * FH, 1.6);
  facade(M, { ...subEdge(e, bx[0], bx[1]), a: at(e, bx[0], 1.6), b: at(e, bx[1], 1.6) }, GF + 0.2, GF + 2 * FH, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.9, mode: 'retail', floor: FH, bay: 3, mullion: 1.5, frame: 'steel', band: 0.5, spandrel: 'steel' });
  // the north part: brown tiles on the first two floors, the white fin screen above with a big hoarding frame
  const [c0, c1] = span(30, L);
  mosaic(M, e, c0, c1, GF - 0.6, GF + 2 * FH, 0.5);
  M.wallQuad('darkGlass', e, c0, c1, GF + 2 * FH, ROOF + PAR, 0.05);
  fins(M, e, GF + 2 * FH, ROOF + PAR + 0.6, { spacing: 0.9, depth: 0.7, width: 0.22, mat: 'white', u0: c0 + 0.2, u1: c1 - 0.2 });
  poster(M, e, (c0 + c1) / 2, GF + 2 * FH + 4.5, Math.min(7.5, c1 - c0 - 2), 9.5, { frame: 'darkSteel', mat: 'sand@0.9', off: 0.8, depth: 0.25 });
  // the parapet: a white crown over the middle and north parts, an aerial mast
  M.wallBox('white', e, b0, c1, ROOF + PAR - 1.0, ROOF + PAR + 0.6, 0.4);
  const mp = at(e, U(L - 6), -3);
  M.G.post('steel', mp[0], mp[1], ROOF, ROOF + 9, 0.12, 0.05, 6);
  // the ground floor: dark glass shopfronts under a black fascia with generic lit boards, the arched entrance
  M.wallQuad(warm('darkGlass'), e, 0.6, L - 0.6, PLINTH, GF - 1.8, 0.06);
  M.wallBox('black', e, 0.3, L - 0.3, GF - 1.8, GF - 0.2, 0.45);
  const signs: [number, MKey][] = [[5, 'white@0.9'], [11, 'white@0.9'], [33, 'sign'], [38, 'paintPink@0.8']];
  for (const [s, m] of signs) if (s < L - 2) M.wallBox(m, e, U(s) - 2.2, U(s) + 2.2, GF - 1.45, GF - 0.55, 0.12, 0.45);
  const ue = U(21.5);
  arch(M, e, ue, PLINTH, GF - 0.25, 6.4, { mat: 'white', depth: 0.6, off: 0.45, rise: 1.8, seg: 10 });
  arch(M, e, ue, PLINTH, GF - 1.0, 4.8, { mat: warm('glass'), depth: 0.1, off: 1.06, rise: 1.2, seg: 10 });
  uplights(M, e, 1, L - 1, 0, 4.2);
}

/** The north face: light grey panels, a glazed stair slot near the corner, the brown band, the cinema's lit board. */
function northFace(S: Shop, e: Edge) {
  const M = S.M, L = e.len;
  // the east end of this face is the end nearer OMR (larger z)
  const eEnd = e.a[1] > e.b[1] ? 0 : L;
  const U = (s: number) => (eEnd === 0 ? s : L - s);
  M.wallQuad('offwhite', e, 0, L, GF, ROOF + PAR, 0.03);
  for (let y = GF + FH * 2; y < ROOF; y += 2.5) M.wallBox('stone', e, 0.2, L - 0.2, y, y + 0.06, 0.05);
  mosaic(M, e, Math.min(U(0), U(10)), Math.max(U(0), U(10)), GF - 0.6, GF + 2 * FH, 0.5);
  // the glazed stair slot
  const [s0, s1] = [Math.min(U(11), U(14.5)), Math.max(U(11), U(14.5))];
  M.wallBox('darkGlass', e, s0, s1, GF, ROOF + PAR, 0.35);
  facade(M, { ...subEdge(e, s0, s1), a: at(e, s0, 0.35), b: at(e, s1, 0.35) }, GF, ROOF, { kind: 'curtain', glass: 'glass', lit: warm('glass'), share: 0.6, mode: 'office', floor: 2.5, bay: 1.7, mullion: 0, band: 0.3, spandrel: 'steel' });
  // the cinema's board high on the face: a lit band, generic (no name)
  const bc = U(22);
  M.wallBox('cladding', e, bc - 6, bc + 6, ROOF - 5.5, ROOF - 1.6, 0.15);
  M.wallBox('white@0.9', e, bc - 5.2, bc + 3.8, ROOF - 4.6, ROOF - 2.6, 0.12, 0.15);
  M.wallBox('paintBlue@0.9', e, bc + 4.2, bc + 5.4, ROOF - 4.9, ROOF - 2.3, 0.12, 0.15);
  // a few windows and service doors lower down
  for (let u = 18; u < L - 4; u += 9) M.wallQuad(warm('darkGlass'), e, U(u) - 0.8, U(u) + 0.8, GF + 2 * FH + 2, GF + 2 * FH + 3.2, 0.06);
  M.wallQuad(warm('darkGlass'), e, Math.min(U(1), U(10)), Math.max(U(1), U(10)), PLINTH, GF - 1.6, 0.06);
  M.wallBox('black', e, Math.min(U(0.5), U(10)), Math.max(U(0.5), U(10)), GF - 1.6, GF - 0.3, 0.4);
  for (let u = 16; u < L - 6; u += 11) M.wallQuad('darkSteel', e, U(u) - 2.5, U(u) + 2.5, 0, 4.4, 0.05);
}

/** The south face on the Radial Road: brown mosaic, two big hoardings on steel frames at the east corner. */
function southFace(M: Shop['M'], e: Edge) {
  const L = e.len;
  const eEnd = e.a[1] > e.b[1] ? 0 : L;
  const U = (s: number) => (eEnd === 0 ? s : L - s);
  mosaic(M, e, 0.3, L - 0.3, GF - 0.6, ROOF + PAR, 0.3);
  M.wallQuad(warm('darkGlass'), e, 1, L - 1, PLINTH, GF - 1.6, 0.06);
  M.wallBox('black', e, 0.5, L - 0.5, GF - 1.6, GF - 0.3, 0.45);
  M.wallBox('paintGreen@0.8', e, U(3) - 1.2, U(3) + 1.2, GF - 1.5, GF - 0.4, 0.1, 0.45);
  // the two hoardings: lattice frames standing out from the wall, the boards lit at night (no image)
  for (const [s, w, y0, h] of [[11, 16, 21, 15], [30, 13, 24, 12]] as [number, number, number, number][]) {
    const u = U(s);
    lattice(M, e, u, w * 0.9, 1.8, y0 - 3, y0 + h - 0.5, { mat: 'darkSteel', bay: 3.2, rail: 3, off: 0.4 });
    poster(M, e, u, y0, w, h, { frame: 'darkSteel', mat: 'paintBlue@0.7', off: 2.3, depth: 0.3 });
    for (let k = 0; k < 4; k++) {
      const p = at(e, u - w / 2 + (k + 0.5) * (w / 4), 4.2);
      M.G.beam('darkSteel', [p[0], y0 + h + 0.9, p[1]], [at(e, u - w / 2 + (k + 0.5) * (w / 4), 2.5)[0], y0 + h + 0.2, at(e, u - w / 2 + (k + 0.5) * (w / 4), 2.5)[1]], 0.08, 0.08);
      M.G.box('floodlight', p[0], y0 + h + 0.9, p[1], 0.5, 0.2, 0.4);
    }
  }
}

/** The roof: plant, two blue sheet roofs, the raised projection and plant box at the west, the red box, lift rooms. */
function roof(M: Shop['M'], r: V2[]) {
  const y = ROOF + 0.05;
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  // the box over the cinema's west part (2.5D: 41 to 44 m there)
  const box = clip(clip(clip(r, 1, z0 + 14, false), 0, x0 + 26, true), 0, x1 - 3, false);
  if (box.length >= 3) {
    const bi = inset(box, 1.5);
    mass(M, bi, ROOF, ROOF + 5.5, { body: 'concrete', parapet: 0.6, roof: 'darkConcrete', coping: 'offwhite', base: ROOF - 0.3, facade: null });
    plant(M, inset(bi, 1.5), ROOF + 5.55, { density: 0.5, kinds: ['ahu', 'chiller'] });
  }
  // the two blue sheet roofs over the atrium plant decks
  skylight(M, rect(x0 + 18, z0 + 22, x0 + 30, z0 + 36), y, { kind: 'pitched', glass: 'roofBlue', frame: 'steel', kerb: 2.2, kerbMat: 'concrete', rise: 1.0, rib: 2.5, angle: 0 });
  skylight(M, rect(x0 + 4, z0 + 4, x0 + 16, z0 + 16), y, { kind: 'pitched', glass: 'roofBlue', frame: 'steel', kerb: 2.2, kerbMat: 'concrete', rise: 1.0, rib: 2.5, angle: Math.PI / 2 });
  // the red box near the front and the lift rooms
  M.G.prism('roofRed', rect(x0 + 8, z1 - 9, x0 + 18, z1 - 4), y, y + 3.2, 'roofRed');
  core(M, x0 + 26, z1 - 12, 6, 5, ROOF, 4.0);
  core(M, x1 - 8, z0 + 30, 6, 5, ROOF, 4.0);
  // chillers and AHUs over the rest
  plant(M, rect(x0 + 2, z0 + 18, x0 + 17, z1 - 3), y, { density: 0.7, kinds: ['chiller', 'ahu', 'tower'], angle: 0 });
  plant(M, rect(x0 + 31, z0 + 16, x1 - 2, z1 - 3), y, { density: 0.55, kinds: ['ahu', 'chiller', 'tank'], angle: 0 });
}

/** The restaurant pavilion on the north forecourt: a glazed ground storey, a roof terrace under a steel frame. */
function pavilion(S: Shop, r: V2[], h: number) {
  const M = S.M, y1 = 4.2;
  mass(M, r, 0, y1, { body: 'darkSteel', parapet: 0.9, roof: 'tarmac', coping: 'darkSteel', facade: null });
  for (const e of ringEdges(r, 3)) M.wallQuad(warm('glass'), e, 0.4, e.len - 0.4, 0.3, y1 - 0.6, 0.05);
  // the steel frame over the roof terrace (to the measured height), with its railing and a few lamps
  const inner = inset(r, 0.6);
  for (const e of ringEdges(inner, 2)) {
    const n = Math.max(1, Math.round(e.len / 4.5));
    for (let k = 0; k <= n; k++) { const p = at(e, (k * e.len) / n); M.G.post('darkSteel', p[0], p[1], y1, h + 0.3, 0.07, 0.07, 4); }
    M.G.beam('darkSteel', [e.a[0], h + 0.3, e.a[1]], [e.b[0], h + 0.3, e.b[1]], 0.1, 0.1);
    M.G.beam('lamp', [e.a[0], h + 0.1, e.a[1]], [e.b[0], h + 0.1, e.b[1]], 0.06, 0.06);
  }
  // tables on the terrace
  const c = centreOf(r);
  for (let k = -2; k <= 2; k++) M.G.box('offwhite', c[0] + k * 1.6, y1 + 0.75, c[1] + (k % 2) * 4, 0.9, 0.06, 0.9);
  // the round generic board over the entrance (three overlapping discs), facing OMR
  const es = ringEdges(r, 2).filter((e) => e.n[1] > 0.8).sort((a, b) => b.len - a.len);
  const fe = es[0];
  if (fe) {
    const u = fe.len / 2;
    disc(M, fe, u - 1.5, y1 + 1.6, 1.0, 'paintYellow@0.9', 0.3);
    disc(M, fe, u + 1.5, y1 + 1.6, 1.0, 'paintYellow@0.9', 0.3);
    disc(M, fe, u, y1 + 1.6, 1.3, 'red@0.9', 0.36);
  }
}

/** The cream name wall at the junction corner with BSR MALL and the Tamil name, and the blue parking pylon. */
function nameWall(S: Shop, site: V2[]) {
  const M = S.M;
  // the site corner nearest the junction: the vertex with the smallest x - z (south-east)
  let best = site[0];
  for (const p of site) if (p[0] - p[1] < best[0] - best[1]) best = p;
  const n: V2 = [-Math.SQRT1_2, Math.SQRT1_2];
  const c: V2 = [best[0] + 5.0, best[1] - 5.0];
  const W = 15, H = 3.2;
  const e = freeEdge(c, n, W);
  M.onWall(M.unit('box', 'cream'), c[0], -0.5, c[1], n, W, H + 0.5, 0.8);
  M.onWall(M.unit('box', 'sand'), c[0], H, c[1], n, W + 0.3, 0.25, 1.0);
  S.text(e, W * 0.62, 1.55, 'BSR MALL', { h: 1.3, color: '#2f2f2f', font: SERIF, glow: 0.35, off: 0.42 });
  S.text(e, W * 0.62, 0.5, 'பிஎஸ்ஆர் மால்', { h: 0.95, color: '#2f2f2f', glow: 0.35, off: 0.42 });
  for (let u = 1.5; u < W; u += 2.5) { const p = at(e, u, 0.9); M.G.box('lamp', p[0], -0.05, p[1], 0.3, 0.2, 0.3); }
  // the blue pylon with the P sign on the north forecourt
  let nb = site[0];
  for (const p of site) if (p[0] + p[1] > nb[0] + nb[1]) nb = p;
  const pp: V2 = [nb[0] - 7, nb[1] - 3];
  M.G.box('boxBlue', pp[0], 4.5, pp[1], 0.9, 9.5, 0.9);
  M.G.box('white@0.8', pp[0], 3.0, pp[1] + 0.5, 1.6, 1.6, 0.12);
}
