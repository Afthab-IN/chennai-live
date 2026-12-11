// Ispahani Centre, 123/124 Nungambakkam High Road (Uthamar Gandhi Salai) by the Gemini flyover: an office and retail
// building of the M. M. Ispahani group completed in about 1996: a basement, a ground floor and eight upper floors
// (about 1.69 lakh sq ft, typical floors about 18,800 sq ft). Two shallow-angled walls of green reflective glass meet
// at a central granite bay with an arched top; a clock over the entrance carries the building's name.
//
// MAPPED: the footprint is OSM way w28152559 ("Ispahani Centre", self suppression). Frame: +z faces the road (the
// front). The outline already holds the front's shape: the two glass walls angled in towards the recessed central bay
// and the chamfered corners; faces are found from it by their outward normals.
// MEASURED: Google Open Buildings 2.5D (2023, 1 m grid): p50 28.5 m, p80 30.5 m, max 35.0 m. Drawn: a 0.4 m plinth, a
// 4.4 m ground floor and a 3.8 m first floor in granite, seven 3.25 m office floors of glass, the roof at 31.3 m with a
// 1.2 m parapet, and the arched top of the central bay to 34.6 m: nine floors above the basement, as listed.
// ILLUSTRATED (Google Street View, December 2025, from the road; Esri satellite view for the roof): the green glass
// curtain walls with their mullion grid; the grey granite podium, chamfered corners and central bay with its vertical
// window strip and arched head; the entrance with its glazed hood, the round clock in a dark arched frame with
// ISPAHANI CENTRE under it, and the maroon lintel band with இஸ்பஹானி சென்டர்; generic lit shop boards on the podium
// (Café Coffee Day, Philips and others are tenants); punched windows on the granite sides; the red-brown roof
// finish, lift rooms and plant.
// GUESSED: the side and back faces, the exact floor heights, the roof layout.
// Sources: cityinfoservices.com property page (B + G + 8, 1,68,876 sq ft, typical floor 18,764 sq ft, completed 1996);
// matchoffice.in and newofficeasia.com (7th floor offices, 123/124 Nungambakkam High Road); Wheree listing (est. 1997);
// Google Street View (Dec 2025); Esri satellite view; Google Open Buildings 2.5D for the height.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type Edge, type MKey, at, centreOf, core, facade, inset, mass, plant, ringEdges, subEdge, tanks, uplights, warm,
} from './_modern';
import { Shop, fromLeft } from './_stores';
import { arch, disc, annulus } from './_bazaar';

const PLINTH = 0.4, GF = 4.8, F1 = 8.6, FH = 3.25, ROOF = F1 + 7 * FH, PAR = 1.2; // roof 31.35
const GRANITE: MKey = 'granite', DARK: MKey = 'darkGranite';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1996), M = S.M;
  const ring = S.ring('w28152559');
  if (ring.length < 3) return { group, notes: 'Ispahani Centre footprint (w28152559) is not mapped.' };
  const es = ringEdges(ring, 0.5);
  // the front: the two angled glass walls (long, facing mostly +z) and the central bay between them
  const fr = es.filter((e) => e.n[1] > 0.9 && e.len > 6).sort((a, b) => ((a.a[0] + a.b[0]) - (b.a[0] + b.b[0])));
  const centre = fr.length >= 3 ? fr[Math.floor(fr.length / 2)] : undefined;
  const glassWalls = fr.filter((e) => e !== centre);
  const chamfers = es.filter((e) => Math.abs(e.n[0]) > 0.4 && Math.abs(e.n[1]) > 0.4);
  const rest = es.filter((e) => !glassWalls.includes(e) && e !== centre && !chamfers.includes(e) && e.len > 2);

  mass(M, ring, PLINTH, ROOF, { body: GRANITE, parapet: PAR, roof: 'brick', coping: 'stone', facade: null });

  // ---------------------------------------------------------------- the podium all round: granite, shops, boards
  for (const e of es) {
    if (e.len < 2) continue;
    M.wallBox(DARK, e, 0, e.len, F1 - 0.35, F1, 0.35);
    if (e.n[1] > 0.5) {
      facade(M, subEdge(e, 0.6, e.len - 0.6), PLINTH, GF, { kind: 'shopfront', wall: GRANITE, glass: warm('glass'), share: 0.9, fascia: 1.0, fasciaMat: 'darkSteel', pier: 4.2 });
      facade(M, subEdge(e, 0.6, e.len - 0.6), GF + 0.3, F1 - 0.5, { kind: 'ribbon', wall: GRANITE, glass: 'glass', lit: warm('glass'), share: 0.85, mode: 'retail', floor: F1 - GF, band: 1.0, bay: 4.2 });
    }
  }
  // ---------------------------------------------------------------- the green glass walls
  for (const e of glassWalls) {
    M.wallQuad('darkGlass', e, 0, e.len, F1, ROOF + PAR, 0.03);
    facade(M, subEdge(e, 0.5, e.len - 0.5), F1, ROOF, { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.45, mode: 'office', floor: FH, bay: 1.6, mullion: 1.6, frame: 'steel', band: 0.25, spandrel: 'glassGreen', mw: 0.1, md: 0.18 });
    M.wallBox('stone', e, 0, e.len, ROOF - 0.2, ROOF + PAR, 0.35);
    // the generic lit boards on the podium of each wing
    for (const f of [0.3, 0.72]) M.wallBox(f < 0.5 ? 'white@0.9' : 'sign', e, e.len * f - 2.6, e.len * f + 2.6, F1 - 2.6, F1 - 1.2, 0.15, 0.4);
  }
  // ---------------------------------------------------------------- the chamfered granite corners and the sides
  for (const e of chamfers) {
    M.wallBox(GRANITE, e, 0, e.len, F1, ROOF + PAR, 0.2);
    for (let y = F1 + FH; y < ROOF; y += FH) M.wallBox(DARK, e, 0.2, e.len - 0.2, y - 0.06, y + 0.06, 0.25);
  }
  for (const e of rest) {
    facade(M, subEdge(e, 1, e.len - 1), F1, ROOF - 0.3, { kind: 'punched', wall: GRANITE, glass: 'glassGreen', lit: warm('glassGreen'), share: 0.42, mode: 'office', floor: FH, bay: 3.0, win: [2.0, 1.7], sillH: 0.8 });
    if (e.n[1] < -0.9) for (let u = 4; u < e.len - 4; u += 10) M.wallQuad('darkSteel', e, u, u + 3.5, PLINTH, 3.4, 0.05);
  }
  // ---------------------------------------------------------------- the central bay, its arched head and the entrance
  if (centre) centralBay(S, centre);

  // ---------------------------------------------------------------- the roof
  const c = centreOf(ring);
  core(M, c[0] - 6, c[1] - 6, 8, 6, ROOF, 4.0, { mat: GRANITE });
  core(M, c[0] + 9, c[1] - 8, 5, 5, ROOF, 3.6, { mat: GRANITE });
  plant(M, inset(ring, 4), ROOF + 0.05, { density: 0.3, kinds: ['ahu', 'chiller', 'tank'], avoid: [[[c[0] - 6, c[1] - 6], 6]] });
  tanks(M, [[c[0] + 2, c[1] - 12], [c[0] + 4.5, c[1] - 12], [c[0] + 7, c[1] - 12]], ROOF + 0.05, 'black');

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w28152559 (the angled front is in the outline) at the Google 2.5D height (roof 31.3 m, the arched bay '
      + 'to 34.6 m), nine floors as listed; the green glass, granite, arched central bay, clock and the name signs are illustrated '
      + 'from December 2025 Street View, shop boards generic.',
  };
}

/** The central bay: a granite frame with a vertical window strip and an arched head; the entrance, hood, clock and names. */
function centralBay(S: Shop, e: Edge) {
  const M = S.M, L = e.len, uc = L / 2;
  // the granite frame stands proud and rises above the roof into the arched head
  M.wallBox(GRANITE, e, 0, L, F1, ROOF + PAR, 0.5);
  M.wallBox(DARK, e, 0.3, 1.2, F1, ROOF + PAR, 0.65);
  M.wallBox(DARK, e, L - 1.2, L - 0.3, F1, ROOF + PAR, 0.65);
  arch(M, e, uc, ROOF - 3, ROOF + PAR + 2.1, L - 0.6, { mat: GRANITE, depth: 0.5, rise: 2.8, seg: 12, frame: DARK, fw: 0.35 });
  // the vertical strip of windows up the middle, with an arched window at its head
  facade(M, { ...subEdge(e, uc - 2.4, uc + 2.4), a: at(e, uc - 2.4, 0.5), b: at(e, uc + 2.4, 0.5) }, F1 + 0.4, ROOF - 3.2, { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.5, mode: 'office', floor: FH, bay: 1.6, mullion: 1.6, frame: 'steel', band: 0.5, spandrel: DARK });
  arch(M, e, uc, ROOF - 3.2, ROOF + 0.4, 4.8, { mat: warm('glassGreen'), depth: 0.05, off: 0.5, rise: 2.4, seg: 10 });
  // the entrance: a dark arched frame over the doors, the glazed hood, the clock with the name under it
  M.wallQuad(warm('glass'), e, uc - 3, uc + 3, PLINTH, GF - 0.2, 0.08);
  M.wallBox('paintMaroon', e, uc - 3.4, uc + 3.4, GF - 0.2, GF + 0.9, 0.35);
  S.text(e, fromLeft(e, L / 2 - 1.7), GF - 0.12, 'இஸ்பஹானி', { h: 0.95, color: '#f1e6cf', glow: 0.8, off: 0.4 });
  S.text(e, fromLeft(e, L / 2 + 1.8), GF - 0.12, 'சென்டர்', { h: 0.95, color: '#f1e6cf', glow: 0.8, off: 0.4 });
  arch(M, e, uc, GF + 0.9, F1 + 0.4, 5.4, { mat: 'black', depth: 0.45, rise: 2.0, seg: 10 });
  const yc = GF + 3.0;
  annulus(M, e, uc, yc, 0.95, 1.2, 'darkSteel', 0.5);
  disc(M, e, uc, yc, 0.97, 'clockFace', 0.48);
  const hand = (ang: number, len: number) => {
    const p0 = at(e, uc, 0.52), p1 = at(e, uc + Math.sin(ang) * len, 0.52);
    M.G.beam('black', [p0[0], yc, p0[1]], [p1[0], yc + Math.cos(ang) * len, p1[1]], 0.08, 0.04);
  };
  hand(-1.05, 0.55); hand(0.95, 0.8);
  S.text(e, uc, GF + 1.15, 'ISPAHANI CENTRE', { h: 0.42, color: '#e8e2d4', glow: 0.7, off: 0.48 });
  // the glazed hood over the doors on steel arms
  const y = GF - 0.3, d = 3.2;
  const P = (u: number, off: number, yy: number): [number, number, number] => { const p = at(e, u, off); return [p[0], yy, p[1]]; };
  M.G.quad('glass@0.4', P(uc - 3.6, 0.4, y), P(uc + 3.6, 0.4, y), P(uc + 3.6, d, y - 0.5), P(uc - 3.6, d, y - 0.5), [0, 1, 0], true);
  for (const u of [uc - 3.4, uc, uc + 3.4]) M.G.beam('darkSteel', P(u, 0.4, y + 1.6), P(u, d, y - 0.45), 0.08, 0.08);
  for (const u of [uc - 3.4, uc + 3.4]) { const p = at(e, u, d - 0.2); M.G.post('steel', p[0], p[1], -0.2, y - 0.5, 0.08, 0.08, 6); }
  uplights(M, e, 0.8, L - 0.8, 0, 2.6);
}
