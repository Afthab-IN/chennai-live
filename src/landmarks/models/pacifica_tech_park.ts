// Pacifica Tech Park, No. 23 Rajiv Gandhi Salai (OMR), Navalur, near Semmancheri: the Pacifica group's IT park of two
// blocks (about 9.9 lakh sq ft in all), completed in 2007. Block I, the big one this record maps (about 7.7 lakh sq ft on
// floor plates of about 1.2 lakh sq ft), is a basement, stilts and seven office floors with a cafeteria on the terrace;
// Block II stands apart to the north-east and stays with the tiles.
//
// MAPPED (read from the record at build time): the building w355088432 (suppression "self": only this footprint is the
// model's), its wings and notches as mapped; the small footprint south of it (oa7ca2a2f, a booth) is left to the tiles.
// HEIGHT: Google 2.5D (2023) 36.1 m, which fits a stilt storey of 5 m, seven office floors of 4.1 m and a parapet.
// FROM PHOTOGRAPHS (businessesbase.com, 2025; Builtec and Pacifica Companies listing photographs): long horizontal bands,
// thick white aluminium spandrels alternating with blue glass ribbons on every face, the corners and wing ends cut as
// tall strips of blue glass; terracotta-red terrace roofs (Esri imagery, 20 February 2026) with plant and the terrace
// cafeteria; at the entrance a white sign block with PACIFICA in dark serif capitals over TECH PARK.
// ILLUSTRATED: the band proportions, the glass corner strips, the cafeteria pavilion and plant on the terrace, the sign
// block's size and place (by the drive on the OMR side).
// Sources: properties.cityinfoservices.com (Pacifica Tech Park Block A and B: floors, areas, 2007, terrace cafeteria);
// homebazaar.com (two towers of G+7 on 7.29 acres); businessesbase.com photograph; OSM; Esri World Imagery (Vantor,
// 20 February 2026); Google Open Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, at, centreOf, inset, ringArea, ringEdges, seat, warm } from './_campus';
import { aviationRoof, capHoles, plant } from './_modern';
import { bandFace } from './_southit';

const ID = { MAIN: 'w355088432' };
const STILT = 5.0, FL = 4.1, FLOORS = 7;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2007);
  const M = C.M;
  const f = kit.feature(lm, ID.MAIN);
  const ring = f?.ring && f.ring.length >= 3 ? f.ring : kit.ringLocal(lm);
  const h = f?.bh ?? 36.1;
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const roof = y0 + Math.min(h - 1.2, STILT + FLOORS * FL);
  M.G.walls('white', ring, base, roof + 1.2);
  M.G.cap('brick', ring, roof, 1);
  // the parapet's inner face
  for (const e of ringEdges(inset(ring, 0.35), 0.5)) M.G.quad('white', [e.a[0], roof, e.a[1]], [e.b[0], roof, e.b[1]], [e.b[0], roof + 1.2, e.b[1]], [e.a[0], roof + 1.2, e.a[1]], [-e.n[0], 0, -e.n[1]]);
  capHoles(M, 'offwhite', ring, [inset(ring, 0.35)], roof + 1.2);
  const glassCorner = 3.2;
  for (const e of ringEdges(ring, 1.5)) {
    // the stilt storey: dark glass lobby and openings
    M.wallQuad(M.rand() < 0.5 ? warm('darkGlass') : 'darkGlass', e, 0.4, e.len - 0.4, y0 + 0.3, y0 + STILT - 0.5, 0.05);
    if (e.len < 9) {
      // short returns and notches: full-height blue glass
      bandFace(C, e, y0 + STILT, roof, { floor: FL, spandrel: 'boxBlue', glass: 'glassBlue', band: 0.25, share: 0.4, rail: null, proud: 0.04 });
      continue;
    }
    // the bands: thick white spandrels and blue glass ribbons, the ends turned as glass strips
    const sub = { ...e, a: at(e, glassCorner), len: e.len - 2 * glassCorner };
    bandFace(C, sub, y0 + STILT, roof, { floor: FL, spandrel: 'white', glass: 'glassBlue', band: 1.9, share: 0.42, rail: null, proud: 0.18 });
    for (const u0 of [0, e.len - glassCorner]) {
      bandFace(C, { ...e, a: at(e, u0), len: glassCorner }, y0 + STILT, roof + 1.2, { floor: FL, spandrel: 'darkGlass', glass: 'glassBlue', band: 0.2, share: 0.4, rail: null, proud: 0.1 });
    }
  }
  // the terrace: the cafeteria pavilion under a light roof, plant and water tanks
  const c = centreOf(ring);
  const A = ringArea(ring);
  plant(M, inset(ring, 4), roof, { density: 0.12, avoid: [[c, 18]] });
  M.G.box('white', c[0], roof + 2.0, c[1], 22, 4.0, 14);
  M.G.box(warm('glass'), c[0], roof + 2.0, c[1], 22.2, 2.6, 14.2);
  M.G.box('roofRed', c[0], roof + 4.3, c[1], 25, 0.5, 17);
  aviationRoof(M, ring, roof + 1.2);

  // the sign block by the drive on the OMR side (+z): PACIFICA in dark serif capitals over TECH PARK
  const fe = ringEdges(ring, 20).sort((a, b) => (b.n[1] - a.n[1]) || (b.len - a.len))[0];
  if (fe) {
    const p = at(fe, fe.len * 0.35, 14), g = M.g(p[0], p[1]);
    const yaw = -Math.atan2(fe.t[1], fe.t[0]);
    M.G.box('white', p[0], g + 1.5, p[1], 8.5, 3.6, 1.4, yaw);
    M.G.box('granite', p[0], g - 0.1, p[1], 9.2, 0.6, 2.0, yaw);
    const q: V2 = [p[0] + fe.n[0] * 0.72, p[1] + fe.n[1] * 0.72];
    const a = kit.textPanel('PACIFICA', { height: 1.25, color: '#20242a', font: '"Times New Roman", Georgia, serif', glow: 0.5, pad: 0.05 });
    a.position.set(q[0], g + 2.2, q[1]);
    a.rotation.y = Math.atan2(fe.n[0], fe.n[1]);
    const b = kit.textPanel('TECH PARK', { height: 0.45, color: '#20242a', font: '"Times New Roman", Georgia, serif', glow: 0.5, pad: 0.05 });
    b.position.set(q[0], g + 1.25, q[1]);
    b.rotation.y = Math.atan2(fe.n[0], fe.n[1]);
    C.grove.palm(p[0] - fe.t[0] * 7, p[1] - fe.t[1] * 7, 8);
    C.grove.palm(p[0] + fe.t[0] * 7, p[1] + fe.t[1] * 7, 8.5);
    group.add(a, b);
  }
  void A;
  C.build(group);
  const notes = 'Pacifica Tech Park, Block I: the mapped footprint at its 2.5D height (36.1 m) as a stilt storey and seven office floors in long white aluminium bands over blue glass ribbons, glass strips at the corners and notches, the terracotta terrace roof with the cafeteria pavilion and plant, and the PACIFICA TECH PARK sign block by the OMR drive. Band proportions, the pavilion and the sign block\'s place are illustrated.';
  return { group, notes, animate: C.animate };
}
