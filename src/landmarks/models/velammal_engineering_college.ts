// Velammal Engineering College, Surapet, on the Vanagaram to Ambattur to Puzhal road (the Chennai outer ring of the
// north-west): founded in 1995 by the Velammal Educational Trust, beside the Velammal schools. A narrow campus of
// named blocks (Bill Gates, Ratan Tata, Abdul Kalam, Visvesvaraya, Founder Chairman), the Anna Auditorium, hostels and a
// small Murugan temple by the gate.
//
// MAPPED (read from the record at build time): the site w354248394; the Anna Auditorium w354248288 (17.7 m in the 2.5D);
// the Bill Gates Block r5292477; the Founder Chairman Block w354248331; the Abdul Kalam w354248356, Kirloskar w354248397
// and Visvesvaraya w1533858485 blocks (4 levels); the New Admin and Placement Block, the Administrative Office, the labs,
// the canteen, the hostels (the boys' hostel is mapped twice, r5292476 and r5292481, and built once); the Murugan
// Temple w1533853142 and the security office w1533853143 by the gate; every other OSM building and satellite footprint
// whose centre lies in the site, at its measured height (Google 2.5D, 2023, or OSM levels). The Ratan Tata, Gandhi and
// Netaji blocks lie outside the outline and stay with the tiles.
// TRACED: the gate beside the security office and temple, on the north.
// ILLUSTRATED: every facade and colour (cream with blue bands), the temple's tower, the auditorium's form, the gate's
// form and letters, the trees.
// Sources: Velammal Engineering College (velammaltrust.com: established 1995; the trust 1986); OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { archGate, bigSite, centreOf, finish, gateNear, lean, pitches, rest, ringEdges, seat, trees, wall, yawOf } from './_bigcampus';
import { shrine } from './_univ';

const ID = { AUDI: 'w354248288', TEMPLE: 'w1533853142', SECURITY: 'w1533853143', GATES: 'r5292477' };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1995);
  const M = S.M;
  // the Anna Auditorium: a tall hall, blank walls with a band of high windows, a maroon fascia, a glazed foyer
  const au = S.claim(ID.AUDI);
  if (au) {
    const st = seat(M, au, 6), top = st.y + S.hOf(S.feat(ID.AUDI), 17.7);
    M.G.walls('cream', au, st.lo - 1.5, top);
    M.G.cap('steel', au, top, 1);
    for (const e of ringEdges(au, 8)) {
      M.wallQuad('paintBlue', e, 0, e.len, top - 1.4, top - 0.6, 0.08);
      M.wallQuad('darkGlass', e, 2, e.len - 2, top - 4.2, top - 2.8, 0.05);
      M.wallQuad('glass@0.613', e, e.len * 0.3, e.len * 0.7, st.y + 0.3, st.y + 4.2, 0.06);
    }
  }
  const gb = S.claim(ID.GATES);
  if (gb) {
    const res = lean(S.C, gb, S.hOf(S.feat(ID.GATES), 24), { wall: 'cream', roof: 'concrete', glass: 'glassBlue', floor: 3.6, band: 0.5, mode: 'office', share: 0.2, coping: 'paintBlue' });
    for (const e of ringEdges(gb, 6)) M.wallQuad('paintBlue', e, 0, e.len, res.top - 1.0, res.top - 0.5, 0.08);
  }
  // the Murugan temple by the gate
  const tp = S.claim(ID.TEMPLE);
  if (tp) {
    const c = centreOf(tp), y = M.g(c[0], c[1]);
    shrine(M, c, y, yawOf(S.F.east) - Math.PI / 2, 1.3, { wall: 'lime', tower: 'paintYellow', band: 'templeRed' });
  }
  const n = rest(S, { walls: ['cream', 'offwhite', 'cream', 'white'], trim: 'paintBlue', glass: 'darkGlass', hostel: ['offwhite', 'cream'], litHostel: 0.55 });
  const np = pitches(S);
  const sec = S.feat(ID.SECURITY);
  const gate = sec?.ring ? gateNear(S, centreOf(sec.ring)) : null;
  if (gate) archGate(S, group, gate, { name: 'VELAMMAL ENGINEERING COLLEGE', span: 12, h: 8.5, beam: 2.4, mat: 'cream', trim: 'paintBlue', booth: false });
  wall(S, gate ? [[gate.p, 10]] : [], { mat: 'cream', cop: 'paintBlue' });
  const nt = trees(S, 90, { minGap: 8, palms: 0.2 });
  finish(S, group);
  S.notes.unshift(`Velammal Engineering College: the Anna Auditorium, the Bill Gates Block, the Murugan temple by the gate and ${n} `
    + `other named blocks, labs and hostels on their mapped footprints at their 2.5D or OSM heights; equipment on ${np} pitches, the gate `
    + `beside the security office, the compound wall and ${nt} trees. Facades, colours, the temple's tower and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
