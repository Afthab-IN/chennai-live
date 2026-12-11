// Apex Plaza, 3 Nungambakkam High Road (Uthamar Gandhi Salai) by the Gemini flyover: an office and showroom block of a
// basement, a ground floor and seven upper floors (about 11,000 sq ft a floor, 88,000 sq ft in all). Its basement held
// the first Landmark bookstore, opened by Hemu Ramaiah in 1987 and grown to two floors, which closed on 18 May 2014.
// A box clad in champagne panels with dark window ribbons, a recessed blue-grey glass bay up the middle of the front
// and the top floors stepped back; big showroom boards over the ground floor.
//
// MAPPED: the footprint is OSM way w28503859 ("Apex Plaza", self suppression), a 41.7 x 30.7 m rectangle. Frame: -x
// faces east to the road (the front), +x is the back.
// MEASURED: Google Open Buildings 2.5D (2023, 1 m grid): p50 27.5 m, p80 28.5 m, max 31.0 m. Drawn: a 0.4 m plinth, a
// 4.6 m ground floor and seven 3.35 m floors, the roof at 28.45 m with a 1.0 m parapet; eight floors above the basement
// as the listing gives.
// ILLUSTRATED (Google Street View, December 2025, from the road behind the Gemini metro works; Esri satellite view for
// the stepped top and the roof): the champagne panel grid with a dark glass ribbon on every floor, the recessed
// blue-grey curtain wall up the middle of the front, the top two floors stepped back from the front in two tiers, the
// row of big showroom boards over the ground floor (drawn as generic lit boards: Konica, Nykaa and ColorPlus are
// tenants), the shopfronts, the plainer sides and back, the lift room and plant on the roof. No name sign of the
// building was seen, so none is drawn.
// GUESSED: the sides and back, the exact setbacks, the floor heights, the building's date (it stood by 1987).
// Sources: cityinfoservices.com property page (B + G + 7, about 11,000 sq ft a floor, 88,000 sq ft); landmarkrecommends
// and stopandsmellthoseflowers blogs and Grokipedia (Landmark in the basement from 1987, closed 18 May 2014); Google
// Street View (Dec 2025); Esri satellite view; Google Open Buildings 2.5D for the height.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Modern, type Edge, type Facade, type MKey, type V2, at, clip, core, facade, inset, mass, plant, ringEdges, subEdge,
  uplights, warm,
} from './_modern';

const PLINTH = 0.4, GF = 5.0, FH = 3.35, ROOF = GF + 7 * FH, PAR = 1.0; // roof 28.45
const PANEL: MKey = 'sand', JOINT: MKey = 'ochre';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 1987);
  const ring = (kit.feature(lm, 'w28503859')?.ring ?? kit.ringLocal(lm)) as V2[];
  if (ring.length < 3) return { group, notes: 'Apex Plaza footprint (w28503859) is not mapped.' };
  const xs = ring.map((p) => p[0]);
  const xF = Math.min(...xs);
  // the stepped top: the main body to the sixth floor, then two tiers stepped back from the front
  const y6 = GF + 5 * FH, y7 = GF + 6 * FH;
  const tier1 = clip(ring, 0, xF + 1.8, true), tier2 = clip(ring, 0, xF + 3.6, true);
  const grid: Facade = { kind: 'ribbon', wall: PANEL, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.45, mode: 'office', floor: FH, band: 1.5, bay: 3.2, spandrel: PANEL };
  mass(M, ring, PLINTH, y6, { body: PANEL, parapet: 0.6, roof: 'concrete', coping: PANEL, facade: null });
  if (tier1.length >= 3) mass(M, tier1, y6, y7, { body: PANEL, parapet: 0.6, roof: 'concrete', coping: PANEL, base: y6 - 0.4, facade: null });
  if (tier2.length >= 3) mass(M, tier2, y7, ROOF, { body: PANEL, parapet: PAR, roof: 'concrete', coping: PANEL, base: y7 - 0.4, facade: null });
  for (const [r, y0, y1] of [[ring, GF, y6], [tier1, y6, y7], [tier2, y7, ROOF]] as [V2[], number, number][]) {
    if (r.length < 3) continue;
    for (const e of ringEdges(r, 2)) {
      if (e.n[0] < -0.9) continue;
      facade(M, subEdge(e, 0.6, e.len - 0.6), y0, y1, grid);
      panelJoints(M, e, y0, y1);
    }
  }
  // ---------------------------------------------------------------- the front
  const fronts: [V2[], number, number][] = [[ring, GF, y6], [tier1, y6, y7], [tier2, y7, ROOF]];
  for (const [r, y0, y1] of fronts) {
    if (r.length < 3) continue;
    const fe = ringEdges(r, 2).filter((e) => e.n[0] < -0.9).sort((a, b) => b.len - a.len)[0];
    if (fe) frontFace(M, fe, y0, y1);
  }
  const front = ringEdges(ring, 2).filter((e) => e.n[0] < -0.9).sort((a, b) => b.len - a.len)[0];
  if (front) groundFront(M, front);
  // the ground floor of the sides and back: shops and service doors
  for (const e of ringEdges(ring, 2)) {
    if (e.n[0] < -0.9) continue;
    if (e.n[0] > 0.9) { for (let u = 4; u < e.len - 4; u += 9) M.wallQuad('darkSteel', e, u, u + 3.5, PLINTH, 3.6, 0.05); continue; }
    facade(M, subEdge(e, 0.6, e.len * 0.6), PLINTH, GF, { kind: 'shopfront', wall: PANEL, glass: warm('glass'), share: 0.8, fascia: 1.0, fasciaMat: 'darkSteel', pier: 5 });
  }
  // ---------------------------------------------------------------- the roof: a blue tarpaulin strip, lift room, plant
  if (tier2.length >= 3) {
    const t = inset(tier2, 2);
    const bx = t.map((p) => p[0]), bz = t.map((p) => p[1]);
    const cx = (Math.min(...bx) + Math.max(...bx)) / 2, cz = (Math.min(...bz) + Math.max(...bz)) / 2;
    M.G.box('roofBlue', cx - 2, ROOF + 0.08, cz, 3.0, 0.06, 20);
    core(M, cx + 6, cz - 7, 7, 5, ROOF, 3.8, { mat: PANEL });
    plant(M, t, ROOF + 0.05, { density: 0.3, kinds: ['ahu', 'chiller', 'tank'], avoid: [[[cx + 6, cz - 7], 6], [[cx - 2, cz], 3]] });
  }

  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w28503859 at the Google 2.5D height (roof 28.45 m), eight floors above the basement as listed; the '
      + 'champagne panel grid, the recessed glass bay, the stepped top and the generic showroom boards are illustrated from '
      + 'December 2025 Street View and the satellite view.',
  };
}

/** Thin vertical joints of the champagne cladding every 1.6 m. */
function panelJoints(M: Modern, e: Edge, y0: number, y1: number) {
  const key = M.unit('fin', JOINT, false);
  for (let u = 1.6; u < e.len - 0.8; u += 1.6) { const p = at(e, u, 0.07); M.onWall(key, p[0], y0, p[1], e.n, 0.05, y1 - y0, 0.02); }
}

/** One tier of the front: the champagne grid with ribbons, the recessed blue-grey glass bay up the middle. */
function frontFace(M: Modern, e: Edge, y0: number, y1: number) {
  const L = e.len, uc = L / 2, bw = 11;
  for (const [u0, u1] of [[0.6, uc - bw / 2], [uc + bw / 2, L - 0.6]] as [number, number][]) {
    facade(M, subEdge(e, u0, u1), y0, y1, { kind: 'ribbon', wall: PANEL, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.45, mode: 'office', floor: FH, band: 1.5, bay: 3.2, spandrel: PANEL });
    panelJoints(M, subEdge(e, u0, u1), y0, y1);
  }
  // the recessed bay: dark reveals and the curtain wall set back 0.6 m (drawn just proud of the body wall)
  M.wallBox('darkSteel', e, uc - bw / 2 - 0.4, uc - bw / 2, y0, y1, 0.3);
  M.wallBox('darkSteel', e, uc + bw / 2, uc + bw / 2 + 0.4, y0, y1, 0.3);
  M.wallQuad('darkGlass', e, uc - bw / 2, uc + bw / 2, y0, y1, 0.02);
  facade(M, subEdge(e, uc - bw / 2, uc + bw / 2), y0, y1, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: FH, bay: 1.8, mullion: 1.8, frame: 'darkSteel', band: 0.5, spandrel: 'darkGlass', off: 0.03 });
}

/** The ground floor of the front: shopfronts under a row of big showroom boards (generic, lit at night). */
function groundFront(M: Modern, e: Edge) {
  const L = e.len;
  facade(M, subEdge(e, 0.6, L - 0.6), PLINTH, GF - 1.6, { kind: 'shopfront', wall: PANEL, glass: warm('glass'), share: 0.9, fascia: 0.6, fasciaMat: 'darkSteel', pier: 5 });
  const boards: [number, number, MKey, MKey][] = [[0.13, 7.0, 'red@0.8', 'white@0.9'], [0.36, 7.5, 'white@0.9', 'boxBlue@0.8'], [0.6, 7.5, 'paintPink@0.8', 'white@0.9'], [0.86, 8.0, 'white@0.9', 'paintGreen@0.8']];
  for (const [f, w, back, bar] of boards) {
    const u = L * f;
    M.wallBox('darkSteel', e, u - w / 2 - 0.2, u + w / 2 + 0.2, GF - 1.7, GF + 2.6, 0.3);
    M.wallBox(back, e, u - w / 2, u + w / 2, GF - 1.5, GF + 2.4, 0.08, 0.3);
    M.wallBox(bar, e, u - w * 0.35, u + w * 0.2, GF - 0.9, GF - 0.1, 0.06, 0.38);
  }
  uplights(M, e, 1, L - 1, 0, 5);
}
