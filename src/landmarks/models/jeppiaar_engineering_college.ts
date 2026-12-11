// Jeppiaar Engineering College, Jeppiaar Nagar off the Rajiv Gandhi Salai (OMR) at Semmancheri: founded on 15 August 2001 by the Jeppiaar Educational Trust of
// Jeppiaar, the founder of Sathyabama, on the land south of the Sathyabama campus. A gridded campus: rows of long
// teaching blocks either side of a central garden of lawn squares, two big quadrangles to the north and south.
//
// MAPPED (read from the record at build time): the site w1067904862; the two quadrangles r14231039 (18.7 m in the 2.5D)
// and r14231040 (17.3 m) with their courts (OSM inner rings); the hall w1067904819; the rows of teaching blocks
// w1067904813 to w1067904824 and w1067566322 to w1067566332; the garden squares w1067904835 and w1067904838 (drawn by
// the tiles); every other OSM building and satellite footprint whose centre lies in the site, at its measured height
// (Google 2.5D, 2023); the gate where a mapped campus road crosses the outline on the east, towards the OMR.
// TRACED (Esri World Imagery): the brown weathering-tile roofs of the blocks (as at Sathyabama next door).
// ILLUSTRATED: every facade and colour (cream with maroon bands), the gate's form and its letters, the trees.
// Sources: Jeppiaar Engineering College (jeppiaarcollege.org, "About us": established 15 August 2001); OSM; Esri World Imagery; Google Open
// Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { archGate, bigSite, centreOf, finish, gateWhere, pitches, rest, trees, wall } from './_bigcampus';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 2001);
  const n = rest(S, {
    walls: ['cream', 'offwhite', 'cream'], trim: 'paintMaroon', glass: 'darkGlass', hostel: ['offwhite', 'cream'],
    roofs: ['terracotta', 'brick', 'terracotta', 'concrete'], floor: 3.5, litHostel: 0.55,
  });
  const np = pitches(S);
  const c = centreOf(S.site);
  const gate = gateWhere(S, S.F.off(c, 1500, 0));
  if (gate) archGate(S, group, gate, { name: 'JEPPIAAR ENGINEERING COLLEGE', span: 12, h: 8.5, beam: 2.4, mat: 'cream', trim: 'paintMaroon' });
  wall(S, gate ? [[gate.p, 10]] : [], { mat: 'cream', cop: 'paintMaroon' });
  const nt = trees(S, 140, { minGap: 9, palms: 0.2 });
  finish(S, group);
  S.notes.unshift(`Jeppiaar Engineering College: the two quadrangles round their courts, the hall and ${n} teaching blocks and other `
    + `buildings on their mapped footprints at their 2.5D heights, under brown tile roofs; equipment on ${np} pitches, the gate on the `
    + `east towards the OMR, the compound wall and ${nt} trees. Facades, colours and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}
