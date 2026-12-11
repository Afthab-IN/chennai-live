// Varalakshmi Tech Park, Kandanchavadi, Perungudi, at 5/639 Rajiv Gandhi Salai (OMR): an office block built by
// Vishranthi Homes for the GMR Group (about 3.6 lakh sq ft with two levels of parking), let whole to Cognizant, whose
// "KNC" office it has been since the late 2000s; Apollo Speciality Hospitals (the former Lifeline hospital) stands in
// front of it on OMR, and World Trade Center Chennai to its south.
//
// MAPPED (read from the record at build time): the site w132073133 "CTS (Varalakshmi Tech Park)" (suppression "inside"),
// an L of the office plot and the drive along its south side to OMR; the office block w364454707 at its Google 2.5D
// height (43.6 m); the stair tower o243fdce8 on its north face (16.7 m); the sheds along the east of the plot; the two
// footprints on the WTC boundary are this model's (their centres lie inside this site) but are not built: neither shows
// in the 2023 2.5D survey (see notes).
// HEIGHT: no floor count is published; a 2015 fit-out covered the 2nd to 7th floors, and 43.6 m fits a ground and nine
// office floors of 4.2 m under a 1.6 m parapet, which is how it is built.
// FROM STREET VIEW (Church Main Road and OMR, March 2025) AND ESRI IMAGERY (February 2026): white walls with a grid of
// square blue-tinted windows, a white frame along the roof edge, a flat white roof with plant, the compound wall on the
// lanes, trees along the drive.
// ILLUSTRATED: the entrance lobby and its canopy on the drive, the bay rhythm, the roof frame and plant, the gate on
// OMR, the drive's kerbs and lamps (along the mapped service road), and trees. No sign is drawn: no photograph of one was found, and tenant names are not drawn.
// Sources: vishranthihomes.com completed projects (built for the GMR Group, 3,60,000 sq ft, two-level parking);
// company.naukri.com Cognizant notice of June 2019 (5/639 OMR, near Apollo Hospital); covaielectricals.com projects
// (Cognizant 2nd to 7th floor fit-out, 2015 to 2016); business-standard.com, 22 February 2013 (Apollo and the Lifeline
// hospital); Google Street View; Esri World Imagery Wayback; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, compass, compoundWall, coreTower, facade, facing, gatehouse, inset, kerbs, office, ringEdges,
  seat, subEdgeOf, warm,
} from './_campus';
import { canopy, crossings } from './_modern';
import { alignedNE, claimed, rest, siteRings } from './_itparks';

const ID = { MAIN: 'w364454707', STAIR: 'o243fdce8-75d4-45' };
/** satellite footprints that the 2023 2.5D survey does not show standing (construction-era structures of WTC) */
const GONE = new Set(['oa60ed67c-14fa-4d', 'o0021340a-4657-49', 'o66d3d037-a4aa-4b']);

/** white walls with square blue windows (Street View) */
const squares: Facade = { kind: 'punched', wall: 'white', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.42, mode: 'office', floor: 4.2,
  bay: 3.0, win: [1.9, 1.9], sillH: 1.0 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2008);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();

  // ---------------------------------------------------------------- the office block
  const main = kit.feature(lm, ID.MAIN);
  if (main?.ring && main.ring.length >= 3) {
    done.add(ID.MAIN);
    const h = main.bh ?? 43.6;
    const r = office(C, main.ring, h, { skin: squares, wall: 'white', lobby: 5.0, lobbyGlass: 'darkGlass', parapet: 1.6, plant: 0.22,
      crown: { kind: 'pergola', h: 2.6, mat: 'white', spacing: 4.2, depth: 2.4 }, core: { w: 10, d: 7, h: 4.2, mat: 'white' } });
    // the entrance on the drive (south side): a glazed bay up the face and a canopy over the porch
    const sf = facing(main.ring, [-north[0], -north[1]], 20);
    if (sf) {
      const mid = sf.len * 0.62;
      M.wallBox('glassBlue', sf, mid - 7, mid + 7, r.y0 + 5, r.roof - 2, 0.6, 0.0);
      facade(M, subEdgeOf(sf, mid - 7, mid + 7), r.y0 + 5, r.roof - 2, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office',
        floor: 4.2, bay: 3.5, mullion: 1.75, mw: 0.1, md: 0.15, frame: 'white', band: 0.4, spandrel: 'white', wall: 'white', off: 0.66 });
      M.wallBox('white', sf, mid - 7.6, mid - 7, r.y0 + 5, r.roof + 1.6, 0.9, 0.0);
      M.wallBox('white', sf, mid + 7, mid + 7.6, r.y0 + 5, r.roof + 1.6, 0.9, 0.0);
      canopy(M, sf, mid - 9, mid + 9, r.y0 + 5.2, 7, { mat: 'white', posts: true, postMat: 'steel', t: 0.5, fascia: 'white', fasciaH: 0.9 });
    }
  } else notes.push('Office block w364454707 not in the record.');

  // ---------------------------------------------------------------- the stair tower on the north face
  const stair = kit.feature(lm, ID.STAIR);
  if (stair?.ring && stair.ring.length >= 3) {
    done.add(ID.STAIR);
    const st = seat(M, stair.ring);
    coreTower(C, stair.ring, st.y, st.y + (stair.bh ?? 16.7), { mat: 'white', slit: 'glassBlue' });
  }

  // ---------------------------------------------------------------- the sheds and plant along the east of the plot
  for (const id of GONE) done.add(id);
  rest(C, kit, lm, done, (rg) => claimed(sites, rg), { wall: 'offwhite' });

  // ---------------------------------------------------------------- the drive to OMR, the gate, trees, walls
  const omr = facing(site, east, 10);
  if (omr) {
    const mid = omr.len / 2;
    gatehouse(C, at(omr, mid - 7, -2.5), at(omr, mid + 7, -2.5), { kind: 'none', booth: 'left', barriers: 2 });
  }
  // the drive to OMR along the plot's eastern arm (the OSM service road runs down its middle): kerbs and street lamps,
  // in the arm's own frame (square to the block)
  if (main?.ring) {
    const F = alignedNE(main.ring, east, north);
    const mE = Math.max(...main.ring.map((p) => F.N(p)[1]));
    const sE = Math.max(...site.map((p) => F.N(p)[1]));
    // the arm's middle line, sampled every 12 m from the block to the gate
    const local = site.map((p) => F.N(p).slice().reverse() as V2);
    const line: V2[] = [];
    for (let e = mE + 4; e <= sE - 3; e += 12) {
      const ns = crossings(local, 0, Math.min(e, sE - 3.01));
      if (ns.length >= 2) line.push(F.P((ns[0] + ns[1]) / 2, e));
    }
    if (line.length >= 2) kerbs(C, line, 7.5, { lamps: 22 });
  }
  // the compound wall on the lanes (west and north), with trees inside it
  for (const e of ringEdges(site, 30)) {
    if (omr && e.i === omr.i) continue;
    const toE = e.n[0] * east[0] + e.n[1] * east[1];
    if (toE > 0.7) continue;
    compoundWall(C, [at(e, 0.5, -0.8), at(e, e.len - 0.5, -0.8)], { h: 1.8, mat: 'offwhite', rail: false });
    for (let u = 8; u < e.len - 8; u += 13) {
      const p = at(e, u, -3.5);
      if (main?.ring && inside(p, inset(main.ring, -2))) continue;
      C.grove.tree(p[0], p[1], 3.2 + M.rand() * 1.5);
    }
  }

  C.build(group);
  notes.unshift('Varalakshmi Tech Park (Cognizant, KNC): the office block on its OSM footprint at its 2.5D height (43.6 m, built as a ground and nine floors) in white with square blue windows and a white roof frame, its stair tower, the sheds, the drive along the plot\'s arm to the OMR gate. The entrance bay, canopy, the drive\'s kerbs and the planting are illustrated; three satellite footprints on the WTC boundary that no longer stand are left out.');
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
