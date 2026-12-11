// Thiruveneeswarar Temple, Thirumudivakkam: a small village Shiva temple (Tripurasundari is the goddess) in a lane by
// the old Thirumudivakkam bus stop, rebuilt in 2006 round a sanctum that carries a Rajaraja II inscription (about
// 1152 CE). A walled court of roughly 37 x 25 m, entered through a flat-lintelled arch on the WEST, while the sanctum
// faces EAST towards the well, balipitha and Nandi. The sanctum has NO tower: stone base, brick walls to the cornice
// and a flat top.
//
// MAPPED (read from the record at build time):
//   the main temple block w597410959 (OSM building, 18 x 9.5 m, Google 2.5D 4.5 m): it sets the temple axis and the
//   plan origin, and holds the sanctum, the ardha mandapam and the open front hall; every other footprint the tiles
//   drop (o7c0b3038 at the south-west corner, o3c08ff5c along the south side, and the houses round the wall) at its
//   2.5D height.
// TRACED (Esri World Imagery, December 2026 check, 0.29 m/px; not survey data):
//   the compound outline (the record's ring_ll); the gateway's place in the west wall, behind the sanctum at the end
//   of the open passage between the blue-roofed shed and the house to its south (which agrees with a third ChatGPT pass
//   that put it at 80.083337, 12.965790 from Street View sightlines); the open porch strip east of the block; the
//   dark-roofed block north of the hall (taken as the goddess shrine, facing south); the light round crown at the west
//   end of the south footprint (taken as Vaikunta Perumal's domed sannidhi, the domed shrine seen from the south lane,
//   on the "left side" of a Shiva shrine facing east); the white-rimmed square in the north-east corner (taken as the Navagraha sannidhi).
// ILLUSTRATED:
//   every height except the block's, the arch's sculpture and colours, the sub-shrines' places (Ganapati on the
//   south-west footprint, Subramanya in the north-west corner, Chandikeshwara north of it, Bhairava in the north-east), the
//   Garuda before Perumal, the Nandi pavilion, balipitha, well and the cloth-wrapped tree, all colours.
// FACTS USED (sources; web descriptions, NOT checked on the ground):
//   faces east with "an entrance arch on the back side, ie, west side"; well, balipeedam and Rishabam in front; sanctum,
//   antarala, ardha mandapam and a recent concrete mukha mandapam; stone to the adhishthana, brick to the prastaram,
//   "no superstructure above prastaram"; Durga the only koshta image; Raja Ganapathy, Valli Devasena Subramaniar,
//   Chandikeswarar, Navagraha sannidhi, Bairavar, an Amman, and Sri Vaikunta Perumal with Sridevi and Bhudevi in a
//   separate sannidhi "on the left side of the Shiva shrine" (veludharan.blogspot.com, April 2023). Rebuilt entirely
//   in 2006; the 1938 Navagraha mandapa is the only old building; Vishnu Durga the only koshta deity; Garuda opposite
//   the Vishnu shrine; the pond 500 m away across High Road (indiancolumbusheritage.com, June 2022). The look (cream
//   and grey, faded red and pale wall stripes, blue-grey hall columns, the arch with a sculpted panel, two small domes
//   and short finials, the rounded Nandi pavilion cap, the grilled well, the cloth-wrapped tree, the lit hall at night)
//   comes from an unchecked ChatGPT summary (reports/landmarks/thiruveneeswarar-facts.md) and is drawn as a guess;
//   its second pass adds the south lane, the ochre boxy Navagraha sannidhi with a dark grille, and Perumal's grey
//   stepped plinth, blue grille doors and rounded reddish crown with coloured figures and a dark finial.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, compass, dirOf, hall, nandi, namam, orientedRect, place, slab, stripes, sub,
} from './_dravidian';
import { bulb, tileDrops } from './_citytemples';
import { planFrame } from './_templeplan';
import { templeAxes } from './_templesite';
import { outward } from './_towers';

const ID = { main: 'w597410959', ganapati: 'o7c0b3038-af57-4e', south: 'o3c08ff5c-33f1-42' };
/** plan offsets (east, north; metres from the main block's centre, along its axes) read off Esri imagery */
const PLAN = {
  gateN: 1.0, amman: [6.8, 8.3] as V2, navagraha: [19.6, 10.2] as V2, nandi: [14.6, 0] as V2, bali: [17.4, 0] as V2,
  well: [16.2, -5.6] as V2, tree: [11.6, -8.4] as V2, porch: 3.0,
};
const WALL = { h: 1.8, th: 0.3 };
const FADED: MatName = 'pinkStone';
const COLUMN: MatName = 'glass';

type Face = 'east' | 'west' | 'north' | 'south';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2006);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const C = compass(kit, lm);
  const notes: string[] = [];

  // ---- the temple axes and plan origin from the mapped main block (its long axis, the end nearer true east)
  const fM = kit.feature(lm, ID.main);
  let mainRing: V2[] = fM?.ring ? ccw(fM.ring) : [];
  let site = kit.ringLocal(lm);
  site = site.length >= 3 ? ccw(site) : [];
  const R = mainRing.length >= 3 ? orientedRect(mainRing) : { cx: 0, cz: 0, len: 18, wid: 9.4, u: dirOf(C.trueEast), v: dirOf(C.trueNorth) };
  const tE = dirOf(C.trueEast);
  const out: V2 = R.u[0] * tE[0] + R.u[1] * tE[1] >= 0 ? R.u : [-R.u[0], -R.u[1]];
  const A = templeAxes(out, 'east');
  const o: V2 = [R.cx, R.cz];
  const F = planFrame(o, A.east, A.north);
  const L = R.len, W = R.wid;
  if (!mainRing.length) mainRing = F.rect([-L / 2, -W / 2, L / 2, W / 2]);
  if (!site.length) site = F.rect([-13.8, -12.4, 23.5, 13.4]);
  const y0 = gy(fM);
  /** an element frame at a plan point, its front looking to the given temple direction */
  const at = (e: number, n: number, face: Face, y = y0) => { const p = F.at(e, n); return place(p[0], p[1], A[face], y); };
  /** the plan frame itself: local x = north, local z = east */
  const MP = at(0, 0, 'east');
  const pbox = (m: MatName, e0: number, n0: number, e1: number, n1: number, ya: number, yb: number) =>
    T.box(m, MP, Math.min(n0, n1), y0 + ya, Math.min(e0, e1), Math.max(n0, n1), y0 + yb, Math.max(e0, e1));

  // ---- the paved court: a raised concrete floor inside the wall
  slab(T, offsetIn(site, WALL.th + 0.02), y0 - 1.2, y0 + 0.12, 'concrete', 'weathered');

  // ---- the sanctum at the west end of the block: moulded stone base, cream brick walls, cornice, flat top
  const S = Math.min(6.0, W * 0.64), s0 = -L / 2 + 0.3, s1 = s0 + S, h = S / 2;
  pbox('granite', s0 - 0.35, -h - 0.35, s1, h + 0.35, -1.5, 0.3);
  pbox('granite', s0 - 0.2, -h - 0.2, s1, h + 0.2, 0.3, 0.55);
  pbox('darkGranite', s0 - 0.26, -h - 0.26, s1, h + 0.26, 0.55, 0.78);
  pbox('granite', s0 - 0.14, -h - 0.14, s1, h + 0.14, 0.78, 1.0);
  pbox('cream', s0, -h, s1, h, 1.0, 3.95);
  // pilasters at the corners and either side of the niches
  for (const n of [-h, h]) for (const e of [s0 + 0.25, (s0 + s1) / 2 - 1.0, (s0 + s1) / 2 + 1.0]) pbox('lime', e - 0.22, n - Math.sign(n) * 0.02, e + 0.22, n + Math.sign(n) * 0.08, 1.0, 3.95);
  for (const n of [-h + 1.0, h - 1.0]) pbox('lime', s0 - 0.08, n - 0.22, s0 + 0.02, n + 0.22, 1.0, 3.95);
  // koshtas (south, west, north): dark niches; only the north one holds an image (Vishnu Durga)
  const niche = (M: THREE.Matrix4, filled: boolean) => {
    T.box('lime', M, -0.75, 1.35, -0.02, 0.75, 3.15, 0.12);
    T.quad('darkGranite', M, [-0.5, 1.5, 0.13], [0.5, 1.5, 0.13], [0.5, 2.9, 0.13], [-0.5, 2.9, 0.13], [0, 0, 1]);
    T.box('weathered', M, -0.85, 3.15, -0.02, 0.85, 3.32, 0.28);
    if (filled) T.inst('figure', M, 0, 1.55, 0.18, 0, 0.55, 1.25, 0.4, 'darkGranite');
  };
  niche(at((s0 + s1) / 2, h, 'north'), true);
  niche(at((s0 + s1) / 2, -h, 'south'), false);
  niche(at(s0, 0, 'west'), false);
  // prastaram: beam, kapota cornice, flat top with the faded red coping line
  pbox('lime', s0 - 0.1, -h - 0.1, s1, h + 0.1, 3.95, 4.2);
  T.frustum('weathered', MP, 0, (s0 + s1) / 2, y0 + 4.2, y0 + 4.55, S + 0.2, S + 0.2, S + 0.9, S + 0.9, false, true);
  pbox('cream', s0 - 0.45, -h - 0.45, s1 + 0.1, h + 0.45, 4.55, 4.8);
  pbox(FADED, s0 - 0.47, -h - 0.47, s1 + 0.12, h + 0.47, 4.8, 5.0);
  pbox('cream', s0 - 0.3, -h - 0.3, s1, h + 0.3, 5.0, 5.15);
  // the gomukha (abhisheka spout) on the north side
  { const M = at(s0 + 1.6, h + 0.3, 'north'); T.segment('granite', M, [0, 0.62, -0.2], [0, 0.5, 0.55], 0.22, 0.14); }
  notes.push('the flat-topped sanctum with no tower');

  // ---- antarala and ardha mandapam: a closed cream hall under a flat roof, grilled windows
  const a0 = s1, a1 = Math.min(s1 + 5.0, L / 2 - 4), aw = Math.min(W / 2 - 0.9, h + 0.7);
  pbox('granite', a0, -aw - 0.2, a1, aw + 0.2, -1.5, 0.75);
  pbox('cream', a0, -aw, a1, aw, 0.75, 3.75);
  for (const n of [-aw, aw]) {
    const M = at((a0 + a1) / 2, n, n > 0 ? 'north' : 'south');
    T.box('darkSteel', M, -0.7, 1.6, 0, 0.7, 2.7, 0.05);
    for (let k = -3; k <= 3; k++) T.box('weathered', M, k * 0.2 - 0.03, 1.6, 0.05, k * 0.2 + 0.03, 2.7, 0.09);
  }
  pbox('lime', a0, -aw - 0.1, a1, aw + 0.1, 3.75, 3.95);
  pbox('concrete', a0, -aw - 0.35, a1, aw + 0.35, 3.95, 4.15);
  pbox(FADED, a0, -aw - 0.37, a1, aw + 0.37, 4.15, 4.3);
  pbox('concrete', a0, -aw - 0.2, a1, aw + 0.2, 4.3, 4.34);

  // ---- the open concrete mukha mandapam on the rest of the block plus the porch strip, blue-grey columns, lit at night
  const m0 = a1, m1 = L / 2 + PLAN.porch, mw = W / 2;
  pbox('granite', m0, -mw - 0.15, m1, mw + 0.15, -1.5, 0.3);
  pbox('offwhite', m0, -mw, m1, mw, 0.3, 0.45);
  // the steps up at the east end
  for (let k = 0; k < 2; k++) pbox('granite', m1 + k * 0.32, -1.2, m1 + (k + 1) * 0.32, 1.2, -1.5, 0.3 - k * 0.15);
  const prev = T.glow(0.55);
  const cols = Math.max(3, Math.round((m1 - m0) / 3.1) + 1), rows = Math.max(3, Math.round(W / 3.1) + 1);
  const HY = 3.85;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const e = m0 + 0.35 + (i * (m1 - m0 - 0.7)) / (cols - 1), n = -mw + 0.35 + (j * (2 * mw - 0.7)) / (rows - 1);
    if (i === 0 && Math.abs(n) < aw) continue;
    T.inst('pillar', MP, n, y0 + 0.45, e, 0, 0.36, HY - 0.45, 0.36, COLUMN);
  }
  // the lit soffit and floor (they glow at night); the slab and its cream edge stay unlit above
  T.quad('concrete', MP, [-mw, y0 + HY, m0], [mw, y0 + HY, m0], [mw, y0 + HY, m1], [-mw, y0 + HY, m1], [0, -1, 0]);
  T.quad('offwhite', MP, [-mw + 0.05, y0 + 0.46, m0], [mw - 0.05, y0 + 0.46, m0], [mw - 0.05, y0 + 0.46, m1], [-mw + 0.05, y0 + 0.46, m1], [0, 1, 0]);
  T.glow(prev);
  pbox('concrete', m0, -mw, m1, mw, HY, HY + 0.3);
  T.box('lime', MP, -mw - 0.3, y0 + HY + 0.3, m0, mw + 0.3, y0 + HY + 0.55, m1 + 0.3, true);
  // tube lights under the beams, the low parapet with its faded red coping
  for (let i = 0; i < cols - 1; i++) for (const n of [-mw / 2, mw / 2]) {
    const e = m0 + 0.35 + ((i + 0.5) * (m1 - m0 - 0.7)) / (cols - 1);
    T.box('lamp', MP, n - 0.05, y0 + HY - 0.08, e - 0.6, n + 0.05, y0 + HY, e + 0.6);
  }
  for (const n of [-mw - 0.3, mw + 0.05]) pbox('lime', m0, n, m1 + 0.3, n + 0.25, HY + 0.55, HY + 0.9);
  pbox('lime', m1 + 0.05, -mw - 0.3, m1 + 0.3, mw + 0.3, HY + 0.55, HY + 0.9);
  for (const n of [-mw - 0.32, mw + 0.05]) pbox(FADED, m0, n, m1 + 0.32, n + 0.27, HY + 0.9, HY + 1.0);
  pbox(FADED, m1 + 0.05, -mw - 0.32, m1 + 0.32, mw + 0.32, HY + 0.9, HY + 1.0);
  // floodlights on the hall's roof edge, aimed into the court
  for (const n of [-mw, mw]) { const M = at(m1, n, 'east', y0 + HY + 1.0); T.box('darkSteel', M, -0.05, 0, -0.05, 0.05, 0.5, 0.05); T.box('floodlight', M, -0.2, 0.45, -0.05, 0.2, 0.7, 0.2); }
  notes.push('the open front hall with blue-grey columns');

  // ---- the goddess (Tripurasundari) shrine north of the hall, facing south: the dark-roofed block in the imagery
  {
    const [pe, pn] = PLAN.amman, M = at(pe, pn, 'south');
    smallShrine(T, M, { w: 4.4, d: 4.4, h: 3.4, door: 1.1 });
    for (const x of [-1.2, 1.2]) T.inst('pillar', M, x, 0.5, 2.75, 0, 0.3, 2.45, 0.3, COLUMN);
    T.box('concrete', M, -1.6, 2.95, 2.2, 1.6, 3.15, 3.25);
  }
  // Chandikeshwara north of the sanctum (facing south), Subramanya in the north-west corner (facing east),
  // Bhairava in the north-east (facing south)
  smallShrine(T, at(a0 + 0.6, h + 2.3, 'south'), { w: 1.9, d: 1.8, h: 2.5, door: 0.6 });
  smallShrine(T, at(s0 - 1.9, h + 2.6, 'east'), { w: 2.6, d: 2.4, h: 3.0, door: 0.8 });
  smallShrine(T, at(PLAN.navagraha[0] - 4.4, PLAN.navagraha[1] + 0.8, 'south'), { w: 1.9, d: 1.8, h: 2.5, door: 0.6 });
  notes.push('the goddess shrine and the small sub-shrines');

  // ---- the 1938 Navagraha sannidhi in the north-east corner: a boxy weathered ochre cell on a low plinth, flat
  // slab with a projecting cornice, a dark grille front towards the court, the nine planets inside
  {
    const [ne, nn] = PLAN.navagraha, M = at(ne, nn, 'south'), s = 2.2;
    T.box('weathered', M, -s - 0.2, -1.5, -s - 0.2, s + 0.2, 0.45, s + 0.2);
    for (const [x0, z0, x1, z1] of [[-s, -s, s, -s + 0.3], [-s, -s, -s + 0.3, s], [s - 0.3, -s, s, s], [-s, s - 0.3, -1.4, s], [1.4, s - 0.3, s, s]]) T.box('ochre', M, x0, 0.45, z0, x1, 2.75, z1);
    T.box('ochre', M, -1.4, 2.35, s - 0.3, 1.4, 2.75, s);
    T.quad('darkGranite', M, [-s + 0.3, 0.46, -s + 0.3], [s - 0.3, 0.46, -s + 0.3], [s - 0.3, 0.46, s - 0.3], [-s + 0.3, 0.46, s - 0.3], [0, 1, 0]);
    T.box('granite', M, -1.0, 0.45, -1.0, 1.0, 0.75, 1.0);
    const planets: MatName[] = ['paintOrange', 'white', 'paintMaroon', 'paintGreen', 'paintYellow', 'offwhite', 'black', 'darkGranite', 'sand'];
    for (let i = 0; i < 9; i++) T.inst('figure', M, ((i % 3) - 1) * 0.6, 0.75, (Math.floor(i / 3) - 1) * 0.6, ((i % 4) * Math.PI) / 2, 0.28, 0.5, 0.24, planets[i]);
    for (let k = 0; k <= 10; k++) { const x = -1.35 + k * 0.27; T.box('black', M, x - 0.025, 0.45, s - 0.17, x + 0.025, 2.35, s - 0.12); }
    T.frustum('weathered', M, 0, 0, 2.75, 3.0, 2 * s, 2 * s, 2 * s + 0.7, 2 * s + 0.7, false, true);
    T.box('ochre', M, -s - 0.35, 3.0, -s - 0.35, s + 0.35, 3.2, s + 0.35);
    for (const [x0, z0, x1, z1] of [[-s - 0.35, -s - 0.35, s + 0.35, -s - 0.1], [-s - 0.35, s + 0.1, s + 0.35, s + 0.35], [-s - 0.35, -s - 0.35, -s - 0.1, s + 0.35], [s + 0.1, -s - 0.35, s + 0.35, s + 0.35]]) {
      T.box('lime', M, x0, 3.2, z0, x1, 3.5, z1);
    }
  }
  notes.push('the 1938 Navagraha sannidhi');

  // ---- on the axis before the hall: the Nandi pavilion with its rounded cap, the stepped balipitha
  {
    const [ne, nn] = PLAN.nandi, M = at(ne, nn, 'west'), s = 1.15;
    T.box('granite', M, -s - 0.25, -1.5, -s - 0.25, s + 0.25, 0.5, s + 0.25);
    for (const x of [-s, s]) for (const z of [-s, s]) T.inst('pillar', M, x, 0.5, z, 0, 0.26, 2.1, 0.26, 'lime');
    T.box('cream', M, -s - 0.2, 2.6, -s - 0.2, s + 0.2, 2.85, s + 0.2, true);
    T.box(FADED, M, -s - 0.22, 2.85, -s - 0.22, s + 0.22, 2.95, s + 0.22);
    bulb(T, 'cream', sub(M, 0, 2.95, 0), s * 0.95, 1.0, { kind: 'round', drum: 0.25, finial: 0.45, finialMat: 'gold', sides: 10 });
    nandi(T, { M: sub(M, 0, 0.5, 0), scale: 0.7 });
    const [be, bn] = PLAN.bali, B = at(be, bn, 'west');
    T.box('granite', B, -0.75, -1.5, -0.75, 0.75, 0.25, 0.75);
    T.box('granite', B, -0.55, 0.25, -0.55, 0.55, 0.5, 0.55);
    const p = F.at(be, bn);
    balipitha(T, { x: p[0], z: p[1], face: A.west, y0: y0 + 0.5, size: 0.8 });
  }
  notes.push('the Nandi pavilion and balipitha');

  // ---- the well: a low square parapet with a metal grille over it
  {
    const [we, wn] = PLAN.well, M = at(we, wn, 'east'), s = 1.1;
    for (const [x0, z0, x1, z1] of [[-s, -s, s, -s + 0.22], [-s, s - 0.22, s, s], [-s, -s, -s + 0.22, s], [s - 0.22, -s, s, s]]) {
      T.box('lime', M, x0, -1.5, z0, x1, 0.85, z1);
    }
    for (const z of [-s, s]) T.box(FADED, M, -s - 0.01, 0.1, z - 0.01 * Math.sign(-z), s + 0.01, 0.3, z + 0.01 * Math.sign(z));
    T.quad('black', M, [-s + 0.22, 0.2, -s + 0.22], [s - 0.22, 0.2, -s + 0.22], [s - 0.22, 0.2, s - 0.22], [-s + 0.22, 0.2, s - 0.22], [0, 1, 0]);
    for (let k = -3; k <= 3; k++) T.box('darkSteel', M, k * 0.3 - 0.025, 0.85, -s, k * 0.3 + 0.025, 0.92, s);
    T.box('darkSteel', M, -s, 0.85, -0.03, s, 0.92, 0.03);
  }
  // ---- the sacred tree on a round platform, its trunk wrapped in red and yellow cloth
  {
    const [te, tn] = PLAN.tree, M = at(te, tn, 'east');
    T.geo('lime', new THREE.CylinderGeometry(1.5, 1.6, 2.1, 10).translate(0, -0.45, 0), M);
    T.geo('bronze', new THREE.CylinderGeometry(0.24, 0.36, 4.4, 7, 1, true).translate(0, 2.8, 0), M);
    T.geo('paintYellow', new THREE.CylinderGeometry(0.39, 0.4, 0.35, 7, 1, true).translate(0, 1.3, 0), M);
    T.geo('templeRed', new THREE.CylinderGeometry(0.37, 0.38, 0.3, 7, 1, true).translate(0, 1.75, 0), M);
    T.geo('green', new THREE.IcosahedronGeometry(3.0, 1).scale(1, 0.7, 1).translate(0.3, 5.6, 0.2), M);
    T.geo('green', new THREE.IcosahedronGeometry(2.1, 0).scale(1, 0.8, 1).translate(-1.2, 6.6, -0.8), M);
  }
  notes.push('the grilled well and the cloth-wrapped tree');

  // ---- the compound wall: low, faded red and pale vertical stripes, open at the west gateway
  const gate = westGate(site, F, A.E, PLAN.gateN);
  wall(T, site, y0, (p) => !!gate && Math.hypot(p[0] - gate.c[0], p[1] - gate.c[1]) < 2.0);
  notes.push('the striped compound wall');

  // ---- the entrance arch on the west: piers, flat lintel, sculpted panel in a blue-grey surround, two small domes
  if (gate) {
    const M = place(gate.c[0], gate.c[1], angleOf(gate.n), y0);
    const prevA = T.glow(0.35);
    for (const xs of [-1, 1]) {
      T.box('weathered', M, xs * 1.6, -1.5, -0.55, xs * 2.5, 3.6, 0.45);
      T.box('cream', M, xs * 1.75, 0.6, 0.45, xs * 2.35, 3.1, 0.5);
      T.box('granite', M, xs * 1.5, -1.5, -0.65, xs * 2.6, 0.5, 0.55);
    }
    T.box('concrete', M, -2.65, 3.6, -0.6, 2.65, 4.1, 0.55, true);
    // the panel: blue-grey frame, cream relief ground, Shiva and Parvati on the bull with attendants
    T.box(COLUMN, M, -2.0, 4.1, -0.4, 2.0, 5.55, 0.35);
    T.box('sand', M, -1.65, 4.25, 0.35, 1.65, 5.35, 0.4);
    T.box('offwhite', M, -0.55, 4.3, 0.4, 0.55, 4.65, 0.62);
    T.inst('figure', M, -0.2, 4.6, 0.52, 0, 0.32, 0.7, 0.22, 'paintBlue');
    T.inst('figure', M, 0.22, 4.6, 0.52, 0, 0.28, 0.62, 0.22, 'paintGreen');
    for (const x of [-1.25, 1.25]) T.inst('figure', M, x, 4.3, 0.45, 0, 0.3, 0.9, 0.2, 'sand');
    T.frustum('weathered', M, 0, 0, 5.55, 5.8, 4.0, 0.75, 4.6, 1.2, true, true);
    for (const x of [-1.2, 0, 1.2]) T.inst('kalasam', M, x, 5.8, 0, 0, 0.5, x === 0 ? 0.75 : 0.55, 0.5, 'gold');
    for (const xs of [-1, 1]) {
      T.box('weathered', M, xs * 2.05 - 0.5, 4.1, -0.5, xs * 2.05 + 0.5, 4.5, 0.5);
      bulb(T, 'cream', sub(M, xs * 2.05, 4.5, 0), 0.42, 0.62, { kind: 'round', drum: 0.25, finial: 0.32, finialMat: 'gold', sides: 8 });
    }
    T.glow(prevA);
    for (const xs of [-1, 1]) T.box('lamp', M, xs * 2.05 - 0.15, 3.0, 0.5, xs * 2.05 + 0.15, 3.3, 0.7);
    // the metal grille gate (two leaves, shut)
    T.box('darkSteel', M, -1.6, 0.1, -0.03, 1.6, 0.18, 0.03);
    T.box('darkSteel', M, -1.6, 2.1, -0.03, 1.6, 2.18, 0.03);
    for (let k = 0; k <= 16; k++) { const x = -1.55 + (k * 3.1) / 16; T.box('darkSteel', M, x - 0.022, 0.1, -0.022, x + 0.022, 2.3, 0.022); }
    notes.push('the flat-lintelled entrance arch on the west');
  }

  // ---- the footprints the tiles drop: the Ganapati shrine (south-west), the south range, the houses round the wall
  const fG = kit.feature(lm, ID.ganapati), fS = kit.feature(lm, ID.south);
  for (const f of tileDrops(kit, lm)) {
    if (!f.ring || f.id === ID.main) continue;
    const fy = gy(f), ht = Math.max(3.0, f.bh ?? 4);
    if (f === fG || f.id === ID.ganapati) {
      const Rg = orientedRect(f.ring), c = centroid(f.ring);
      smallShrine(T, place(c[0], c[1], A.east, fy), { w: Math.min(3.2, Rg.wid), d: Math.min(3.6, Rg.len), h: Math.min(3.6, ht), door: 0.9 });
      notes.push('Raja Ganapati on the south-west footprint');
    } else if (f === fS || f.id === ID.south) {
      // the south range: Vaikunta Perumal's domed sannidhi at its west end (the light round crown in the imagery, the
      // domed shrine seen from the south lane), Garuda before it, and a low verandah range (stores) to the east
      const es = f.ring.map(F.e), ns = f.ring.map(F.n);
      const e0 = Math.min(...es), n0 = Math.min(...ns), n1 = Math.max(...ns), cell = Math.min(3.6, n1 - n0 + 0.4);
      const pc = (n0 + n1) / 2;
      perumal(T, at(e0 + cell / 2 + 0.2, pc, 'north', fy), cell);
      const G = at(e0 + cell / 2 + 0.2, n1 + 1.8, 'south', fy);
      T.box('granite', G, -0.45, -1.5, -0.45, 0.45, 0.6, 0.45);
      T.inst('figure', G, 0, 0.6, 0, 0, 0.45, 0.85, 0.4, 'darkGranite');
      for (const xs of [-1, 1]) T.quad('darkGranite', G, [xs * 0.2, 0.95, -0.08], [xs * 0.55, 1.3, -0.15], [xs * 0.48, 1.55, -0.15], [xs * 0.2, 1.35, -0.08], [xs, 0, 0]);
      for (const part of F.carve(f.ring, [[e0 - 2, n0 - 2, e0 + cell + 0.5, n1 + 2]], 4)) {
        hall(T, part, {
          height: fy + Math.max(3.0, ht), y0: fy, wall: 'cream', roof: 'concrete', parapet: 'plain', parapetH: 0.4, trim: 'weathered',
          verandah: (_a, _b, n) => n[0] * dirOf(A.north)[0] + n[1] * dirOf(A.north)[1] > 0.7, pillar: COLUMN,
        });
      }
      notes.push('Vaikunta Perumal\'s domed sannidhi with Garuda in the south range');
    } else {
      // a village house outside the wall
      const paint: MatName[] = ['offwhite', 'pinkWash', 'cream', 'lime'];
      hall(T, f.ring, { height: fy + ht, y0: fy, wall: paint[Math.abs(hashId(f.id)) % paint.length], roof: 'concrete', parapet: 'plain', parapetH: 0.6, trim: 'stone' });
    }
  }

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The main block (w597410959) and the dropped footprints are mapped; the compound, `
      + 'gateway place, porch, goddess and Perumal shrines and Navagraha sannidhi are traced on Esri imagery; heights other than the '
      + 'block, the arch, the sub-shrine places and all colours are illustrated from unverified web descriptions.',
  };
}

/** A ring shrunk inwards by d (convex-safe enough for a compound). */
function offsetIn(ring: V2[], d: number): V2[] {
  const c = centroid(ring);
  return ring.map(([x, z]) => {
    const dx = x - c[0], dz = z - c[1], l = Math.hypot(dx, dz) || 1;
    return [x - (dx / l) * d * 1.2, z - (dz / l) * d * 1.2] as V2;
  });
}

function hashId(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

/** The gateway on the west wall: the edge whose outward normal points most nearly temple-west, at plan north gateN. */
function westGate(ring: V2[], F: ReturnType<typeof planFrame>, E: V2, gateN: number): { c: V2; n: V2 } | null {
  let best: { c: V2; n: V2 } | null = null, bestK = 0.6;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], n = outward(a, b, 1);
    const k = -(n[0] * E[0] + n[1] * E[1]);
    if (k <= bestK) continue;
    const na = F.n(a), nb = F.n(b);
    if ((na - gateN) * (nb - gateN) > 0) continue;
    const t = (gateN - na) / (nb - na);
    best = { c: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n };
    bestK = k;
  }
  return best;
}

/** The compound wall inside the ring line: pale lime with faded red vertical stripes on both faces, coping on top. */
function wall(T: Temple, ring: V2[], y0: number, skip: (p: V2) => boolean) {
  const { h, th } = WALL, per = 1.6;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len < 0.5) continue;
    const t: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n = outward(a, b, 1);
    const k = Math.max(1, Math.round(len / per)), keep: boolean[] = [];
    for (let j = 0; j < k; j++) { const s = ((j + 0.5) * len) / k; keep.push(!skip([a[0] + t[0] * s, a[1] + t[1] * s])); }
    let j = 0;
    while (j < k) {
      if (!keep[j]) { j++; continue; }
      let e = j;
      while (e + 1 < k && keep[e + 1]) e++;
      const s0 = (j * len) / k, s1 = ((e + 1) * len) / k, L = s1 - s0, mid = (s0 + s1) / 2;
      const M = place(a[0] + t[0] * mid, a[1] + t[1] * mid, angleOf(n), y0);
      T.box('lime', M, -L / 2 - (e === k - 1 ? th : 0), -1.5, -th, L / 2, h, 0);
      T.box('weathered', M, -L / 2 - (e === k - 1 ? th : 0) - 0.03, h, -th - 0.05, L / 2 + 0.03, h + 0.14, 0.05);
      const pa: V2 = [a[0] + t[0] * s0, a[1] + t[1] * s0], pb: V2 = [a[0] + t[0] * s1, a[1] + t[1] * s1];
      stripes(T, pa, pb, n, 0.015, y0 + 0.25, y0 + h - 0.12, per, 0.75, FADED);
      const ia: V2 = [pa[0] - n[0] * th, pa[1] - n[1] * th], ib: V2 = [pb[0] - n[0] * th, pb[1] - n[1] * th];
      stripes(T, ib, ia, [-n[0], -n[1]], 0.015, y0 + 0.37, y0 + h - 0.12, per, 0.75, FADED);
      j = e + 1;
    }
  }
}

/** Vaikunta Perumal's sannidhi, facing +z of M: a raised grey stepped plinth, a cream cell with blue grille doors,
 *  a cornice and a rounded reddish crown banded with coloured figures, a dark finial and the namam. */
function perumal(T: Temple, M: THREE.Matrix4, w: number) {
  const s = w / 2;
  T.box('weathered', M, -s - 0.5, -1.5, -s - 0.5, s + 0.5, 0.3, s + 0.5);
  T.box('granite', M, -s - 0.25, 0.3, -s - 0.25, s + 0.25, 0.65, s + 0.25);
  for (let k = 0; k < 2; k++) T.box('granite', M, -0.8, -1.5, s + 0.25 + k * 0.3, 0.8, 0.5 - k * 0.2, s + 0.25 + (k + 1) * 0.3);
  T.box('cream', M, -s, 0.65, -s, s, 2.7, s);
  T.quad('darkGranite', M, [-0.55, 0.65, s + 0.01], [0.55, 0.65, s + 0.01], [0.55, 2.3, s + 0.01], [-0.55, 2.3, s + 0.01], [0, 0, 1]);
  for (let k = -3; k <= 3; k++) T.box('paintBlue', M, k * 0.16 - 0.025, 0.65, s + 0.02, k * 0.16 + 0.025, 2.3, s + 0.06);
  T.box('paintBlue', M, -0.6, 2.25, s + 0.02, 0.6, 2.33, s + 0.07);
  T.frustum('weathered', M, 0, 0, 2.7, 2.95, w, w, w + 0.5, w + 0.5, false, true);
  T.box('cream', M, -s - 0.25, 2.95, -s - 0.25, s + 0.25, 3.15, s + 0.25);
  // the crown: a drum ringed with coloured figures and a rounded reddish dome
  const paint: MatName[] = ['paintBlue', 'paintYellow', 'paintGreen', 'paintPink'];
  T.geo('terracotta', new THREE.CylinderGeometry(s * 0.72, s * 0.75, 0.45, 10, 1, true).translate(0, 3.38, 0), M);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    T.inst('figure', M, Math.sin(a) * (s * 0.8), 3.15, Math.cos(a) * (s * 0.8), a, 0.22, 0.42, 0.18, paint[i % 4]);
  }
  bulb(T, 'terracotta', sub(M, 0, 3.6, 0), s * 0.72, s * 0.9, { kind: 'round', sides: 10, finial: 0 });
  T.inst('kalasam', M, 0, 3.6 + s * 0.85, 0, 0, 0.4, 0.6, 0.4, 'black');
  namam(T, sub(M, 0, 3.2, s * 0.73), 0.45, 0.55);
}

/** A small flat-roofed sub-shrine facing +z of M: granite base, cream cella, dark door with a grille, cornice and
 *  the faded red coping line. */
function smallShrine(T: Temple, M: THREE.Matrix4, o: { w: number; d: number; h: number; door: number }) {
  const w = o.w / 2, d = o.d / 2, H = o.h;
  T.box('granite', M, -w - 0.15, -1.5, -d - 0.15, w + 0.15, 0.5, d + 0.15);
  T.box('cream', M, -w, 0.5, -d, w, H - 0.45, d);
  T.quad('darkGranite', M, [-o.door / 2, 0.5, d + 0.01], [o.door / 2, 0.5, d + 0.01], [o.door / 2, 0.5 + o.door * 1.7, d + 0.01], [-o.door / 2, 0.5 + o.door * 1.7, d + 0.01], [0, 0, 1]);
  for (let k = -2; k <= 2; k++) T.box('darkSteel', M, (k * o.door) / 5 - 0.02, 0.5, d + 0.02, (k * o.door) / 5 + 0.02, 0.5 + o.door * 1.7, d + 0.05);
  T.frustum('weathered', M, 0, 0, H - 0.45, H - 0.2, o.w, o.d, o.w + 0.5, o.d + 0.5, false, true);
  T.box('cream', M, -w - 0.25, H - 0.2, -d - 0.25, w + 0.25, H, d + 0.25);
  T.box(FADED, M, -w - 0.27, H, -d - 0.27, w + 0.27, H + 0.12, d + 0.27);
  T.box('lime', M, -w * 0.5, H + 0.12, -d * 0.5, w * 0.5, H + 0.42, d * 0.5);
  T.inst('kalasam', M, 0, H + 0.42, 0, 0, 0.35, 0.45, 0.35, 'gold');
}
