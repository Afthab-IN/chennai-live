// Software Technology Parks of India (STPI), Chennai, Taramani: the central government's software export society, at the
// corner of Taramani Road and Rajiv Gandhi Salai (OMR) by the Taramani junction and the U-shaped flyover. Working in
// Chennai since June 1995; its Tier III data centre (commercial since 2009, TIA-942 rating 3 on the third floor) and
// incubation space (the FinBlue fintech centre, 2019) are here.
//
// MAPPED (read from the record at build time): the site w132510301 (suppression "inside"), which is also its compound
// wall; the main building w155204886 "Software Technology Park of India" with its rounded front towards OMR, at its
// Google 2.5D height (13.1 m: a ground floor and three floors, matching the "III Floor" address); the low block
// w155204885 (5.8 m) and every satellite footprint the tiles leave to the model.
// ILLUSTRATED: no photograph of the building was found, so its look is a plain government office of its time: cream
// walls with punched blue windows, a glazed rounded front facing OMR with a canopy, plant and the data centre's chillers
// and generator yard on the roof and the low block, the gate on Taramani Road, the trees. No sign is drawn.
// Sources: chennai.stpi.in (address "No. 5, III Floor, Rajiv Gandhi Salai, Taramani"); stpi.in (STPI Chennai since June
// 1995, FinBlue 2019, data centre); tiaonline.org (TIA-942 rating 3 certificate, third floor, 2025 to 2028); Google Open
// Buildings 2.5D Temporal; Esri imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, at, compass, compoundWall, facade, facing, gatehouse, inset, minor, office, ringArea, suppressed, warm,
} from './_campus';
import { canopy, plant } from './_modern';

const ID = { MAIN: 'w155204886', LOW: 'w155204885', SITE: 'w132510301' };
const cream: Facade = { kind: 'punched', wall: 'cream', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.45, mode: 'office', floor: 3.2, bay: 3.0, win: [1.8, 1.5], sillH: 0.9, sill: true, frame: 'offwhite' };
const glassFront: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: 3.2, bay: 3.2, mullion: 1.6, frame: 'steel', band: 0.5, spandrel: 'offwhite', wall: 'cream' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 1995);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];

  const main = kit.feature(lm, ID.MAIN);
  if (main?.ring && main.ring.length >= 3) {
    const r = office(C, main.ring, main.bh ?? 13.1, {
      skin: cream, wall: 'cream', lobby: 0, parapet: 1.0, plant: 0, core: { w: 5, d: 4, h: 3.0, mat: 'cream' },
      // the rounded front towards OMR in glass, the other faces punched
      compose: (e, y0, y1) => { if ((e.n[0] * east[0] + e.n[1] * east[1]) > 0.35) { facade(M, e, y0, y1, glassFront); return true; } return false; },
    });
    // the data centre's chillers on the roof
    plant(M, inset(main.ring, 3), r.roof, { density: 0.45, kinds: ['chiller', 'ahu', 'chiller'] });
    // an entrance canopy on the face towards Taramani Road
    const nf = facing(main.ring, north, 8);
    if (nf) canopy(M, nf, nf.len * 0.3, nf.len * 0.7, r.y0 + 3.6, 5, { mat: 'white', posts: true, fascia: 'white', t: 0.4 });
  } else notes.push('Main building w155204886 not in the record.');

  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (f.id === ID.MAIN || !f.ring || f.ring.length < 3 || !suppressed(site, f.ring)) continue;
    const h = f.bh ?? f.h ?? 5;
    if (f.id === ID.LOW || (h < 7 && ringArea(f.ring) > 150)) {
      // the low block: generator and electrical yard, louvred
      office(C, f.ring, h, { skin: { kind: 'louvred', wall: 'cream', frame: 'offwhite', floor: h }, wall: 'cream', lobby: 0, parapet: 0.6, plant: 0.5, core: false });
    } else minor(C, f.ring, h);
  }

  // the compound wall with the gate on Taramani Road, trees inside the wall
  const wall = kit.feature(lm, ID.SITE)?.ring ?? site;
  const road = facing(site, north, 30);
  const gate = road ? at(road, road.len * 0.55, 0) : null;
  if (road) gatehouse(C, at(road, road.len * 0.55 - 5, -2.5), at(road, road.len * 0.55 + 5, -2.5), { kind: 'none', booth: 'left', barriers: 1 });
  compoundWall(C, wall, { h: 1.8, mat: 'cream', closed: true, rail: true, gaps: gate ? [[gate, 6]] : [] });
  for (const e of [road, facing(site, east, 30)]) {
    if (!e) continue;
    for (let u = 6; u < e.len - 6; u += 10) { const p = at(e, u, -4); if (!gate || Math.hypot(p[0] - gate[0], p[1] - gate[1]) > 9) C.grove.tree(p[0], p[1], 3.6 + M.rand() * 1.4); }
  }

  C.build(group);
  notes.unshift('STPI Chennai: the main building and the low block on their OSM footprints at their Google 2.5D heights (ground plus three floors), with the compound wall and the Taramani Road gate. No photograph was found: facades, roof plant, gate and trees are illustrated, and no sign is drawn.');
  return { group, notes: notes.join(' '), animate: C.animate };
}
