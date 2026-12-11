// Saveetha Engineering College, Thandalam, on the Chennai to Bengaluru highway (NH 48) near Sriperumbudur: founded in
// 2001 by the Saveetha group, whose campus at Thandalam also holds the Saveetha Institute of Medical and Technical
// Sciences and its hospital. The outline takes in a ring of tall blocks round a round central tower, curving wings, the
// engineering blocks, a cricket ground and a running track, and on its north-east edge a neighbouring factory (the
// Winergy Drive Systems works), built plainly.
//
// MAPPED (read from the record at build time): the site w95639919 (no terrain grid: the ground follows the features'
// own terrain heights, 26 to 42 m); the OSM buildings (among them r8226967, w735439373, w581848887, r10738086 and the
// works w775240845) and the many satellite footprints whose centres lie in the site (the ring of blocks round the round
// tower among them, 28 to 38 m), each at its measured height (Google 2.5D, 2023); the gate where a mapped campus road
// crosses the outline towards the highway on the south.
// ILLUSTRATED: every facade and colour (white with blue glass), the works as a big shed, the gate's form and its letters,
// the trees. Which institution occupies each block is not verified.
// Sources: Saveetha Engineering College (directories such as Shiksha: established 2001 under the Saveetha Medical and Educational Trust; one directory says 1997); OSM; Esri World Imagery; Google Open Buildings
// 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { archGate, bigSite, centreOf, finish, gateWhere, pitches, rest, trees, wall } from './_bigcampus';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 2001);
  const n = rest(S, { walls: ['white', 'offwhite', 'white', 'cream'], trim: 'darkConcrete', glass: 'glassBlue', hostel: ['white', 'offwhite'], litHostel: 0.55 });
  const np = pitches(S);
  const gate = gateWhere(S, S.F.off(centreOf(S.site), 0, -1500));
  if (gate) archGate(S, group, gate, { name: 'SAVEETHA ENGINEERING COLLEGE', span: 14, h: 9, beam: 2.6, mat: 'white', trim: 'paintBlue' });
  wall(S, gate ? [[gate.p, 11]] : [], { mat: 'offwhite', cop: 'darkConcrete' });
  const nt = trees(S, 160, { minGap: 10, palms: 0.2 });
  finish(S, group);
  S.notes.unshift(`Saveetha Engineering College, Thandalam: ${n} buildings on their mapped footprints at their 2.5D heights (the ring of `
    + `tall blocks round the round tower, the curving wings, the engineering blocks, and the neighbouring Winergy works built plainly `
    + `as a shed); equipment on ${np} pitches, the gate towards the highway, the compound wall and ${nt} trees. Facades, colours and `
    + `the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
