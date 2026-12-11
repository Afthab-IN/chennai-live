// International Tech Park Chennai (ITPC), Taramani, on CSIR Road: the city's first private IT park, set up by Ascendas in
// 2005 and now run by CapitaLand India Trust. 14.97 acres in three phases of about 5 acres each: Pinnacle (Phase I, 2005),
// Crest (Phase II, operational March 2008) and Zenith (Phase III, 2010 to 2011); about 2.0 million sq ft in all, a food
// court and cafeteria, 2,254 car slots.
//
// MAPPED (read from the record at build time): the site w32014471 "Ascendas IT Park" (suppression "inside"), which is
// also its compound wall; the three towers: the north tower w132510319 (OSM names it by its tenant ObjectFrontier; by
// elimination it is Pinnacle), the middle tower w132510317 (named by its tenant BA Continuum, which sits in Crest) and
// the south tower w130948692 "Zenith Building"; every satellite footprint the tiles leave to the model.
// MEASURED: Google Open Buildings 2.5D: Pinnacle 45.1 m, Crest 56.6 m, Zenith 45.7 m; read over the site, Pinnacle's
// west end (the food-court block) stands lower, about 21 to 33 m, and Zenith has a low gap between its two wings.
// HEIGHT CORRECTION: Zenith is published as ground plus 13 floors (CapitaLand) or 14 floors (a-iTrust 2016); 45.7 m would
// mean 3.3 m storeys, so it is built at 14 storeys of 3.75 m (53.5 m). Pinnacle (ground plus 10, or 12 floors) and Crest
// (lower ground plus ground plus 13) match their 2.5D heights at about 3.8 to 4.0 m a storey.
// FROM STREET VIEW (CSIR Road, March 2026) AND IMAGERY: blue-green glass curtain walls framed in white, a white pergola
// crown of posts and slats along the roof edge of Pinnacle, CAPITALAND in white letters on Pinnacle's north face, the
// entrance canopy on CSIR Road with INTERNATIONAL TECH PARK on its fascia and a low CAPITALAND sign by the gate; the
// semicircular landscaped drop-off loop east of Crest (Esri imagery); solar panels on the roofs.
// ILLUSTRATED: Crest's and Zenith's facade rhythm and crowns (assumed in the park's family style), the atrium link of
// Zenith, rooftop plant, the cars and trees, the lit-window pattern. No logos are drawn.
// Sources: CapitaLand property listing (towers, levels, areas); CapitaLand India Trust (a-iTrust) annual report 2016
// (14.97 acres, floors, years, parking, amenities); Madras High Court order of 15 June 2022 (three 5-acre phases, Phase 2
// operational March 2008); Google Street View; Esri World Imagery; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, axes, compass, compoundWall, facade, facing, framedFace, gatehouse, inset, kerbs,
  minor, nameSign, office, parkRows, ringEdges, seat, spaceFrame, suppressed, warm,
} from './_campus';
import { canopy, solar } from './_modern';

const ID = { PINNACLE: 'w132510319', CREST: 'w132510317', ZENITH: 'w130948692', SITE: 'w32014471' };

const teal: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.4, mode: 'office', floor: 3.85, bay: 5.4,
  mullion: 2.7, mw: 0.12, md: 0.2, frame: 'white', band: 0.6, spandrel: 'darkGlass', wall: 'white' };
const whitePunched: Facade = { kind: 'punched', wall: 'white', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.4, mode: 'office',
  floor: 3.85, bay: 3.0, win: [1.5, 2.2], sillH: 0.7 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2005);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();

  // ---------------------------------------------------------------- Pinnacle (north tower) with the food-court block
  const pin = kit.feature(lm, ID.PINNACLE);
  if (pin?.ring && pin.ring.length >= 3) {
    done.add(ID.PINNACLE);
    const ax = axes(pin.ring);
    const wu = east[0] * ax.ca + east[1] * ax.sa > 0 ? -1 : 1; // +u towards the west when wu > 0
    const L = ax.u1 - ax.u0, cut = wu > 0 ? ax.u1 - L * 0.24 : ax.u0 + L * 0.24;
    const tower = wu > 0 ? ax.cut(ax.u0 - 1, cut, -300, 300) : ax.cut(cut, ax.u1 + 1, -300, 300);
    const annex = wu > 0 ? ax.cut(cut, ax.u1 + 1, -300, 300) : ax.cut(ax.u0 - 1, cut, -300, 300);
    const h = pin.bh ?? 45.1;
    const r = office(C, tower, h, { skin: whitePunched, compose: framed(C), wall: 'white', lobby: 5.0, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.15,
      crown: { kind: 'pergola', h: 3.6, mat: 'white', spacing: 5.2, depth: 3.0 }, core: { w: 9, d: 6, h: 4.0, mat: 'white' } });
    solar(M, inset(tower, 6), r.roof, { share: 0.45, margin: 1, seg: 12 });
    if (annex.length >= 3) {
      office(C, annex, 27, { skin: whitePunched, compose: framed(C, 4), wall: 'white', lobby: 5.0, parapet: 1.0, plant: 0.45, core: false });
    }
    // CAPITALAND in white letters high on the north face, and the entrance canopy with the park's name on CSIR Road
    const nf = facing(tower, north, 30);
    if (nf) {
      const mid = at(nf, nf.len * 0.5, 0.35);
      nameSign(C, 'CAPITALAND', { kind: 'facade', at: mid, n: nf.n, y: r.y0 + h * 0.62, h: 2.6, mat: 'white@0.9' });
      canopy(M, nf, nf.len * 0.5 - 14, nf.len * 0.5 + 14, r.y0 + 5.8, 9, { mat: 'darkSteel', fascia: 'darkSteel', fasciaH: 1.0, posts: true, postMat: 'steel', t: 0.6 });
      const cm = at(nf, nf.len * 0.5, 9.02);
      nameSign(C, 'INTERNATIONAL TECH PARK', { kind: 'facade', at: cm, n: nf.n, y: r.y0 + 5.8 - 0.85, h: 0.6, mat: 'white@0.9' });
    }
  } else notes.push('Pinnacle w132510319 not in the record.');

  // ---------------------------------------------------------------- Crest (middle tower), the tallest
  const crest = kit.feature(lm, ID.CREST);
  if (crest?.ring && crest.ring.length >= 3) {
    done.add(ID.CREST);
    const h = crest.bh ?? 56.6;
    const r = office(C, crest.ring, h, { skin: whitePunched, compose: framed(C), wall: 'white', lobby: 5.5, parapet: 1.2, plant: 0.15,
      crown: { kind: 'band', h: 3.2, mat: 'white' }, core: { w: 10, d: 7, h: 4.2, mat: 'white' } });
    solar(M, inset(crest.ring, 7), r.roof, { share: 0.4, margin: 1, seg: 12 });
    // the semicircular drop-off loop on its east side, a landscaped island inside it, a canopy at the door
    const ef = facing(crest.ring, east, 30);
    if (ef) {
      const c0 = at(ef, ef.len / 2, 0);
      const R = Math.min(ef.len * 0.42, 34);
      const isl: V2[] = [];
      for (let k = 0; k <= 16; k++) {
        const t = -Math.PI / 2 + (Math.PI * k) / 16;
        const p = at(ef, ef.len / 2 + Math.sin(t) * (R - 9), 6 + Math.cos(t) * (R - 14));
        isl.push(p);
      }
      const g = M.g(c0[0], c0[1]);
      M.G.prism('grass', isl, g - 0.5, g + 0.4, 'grass');
      M.G.walls('concrete', inset(isl, -0.3), g - 0.5, g + 0.28);
      for (let k = 1; k < 16; k += 2) { const p = isl[k]; C.grove.palm(p[0] + (c0[0] - p[0]) * 0.25, p[1] + (c0[1] - p[1]) * 0.25); }
      C.grove.tree(at(ef, ef.len / 2, 14)[0], at(ef, ef.len / 2, 14)[1], 5.5);
      // the loop's kerbs
      const loop: V2[] = [];
      for (let k = 0; k <= 16; k++) { const t = -Math.PI / 2 + (Math.PI * k) / 16; loop.push(at(ef, ef.len / 2 + Math.sin(t) * R, 2 + Math.cos(t) * (R - 4))); }
      kerbs(C, loop, 7, { lamps: 18 });
      canopy(M, ef, ef.len / 2 - 10, ef.len / 2 + 10, r.y0 + 6.0, 8, { glass: 'glass@0.35', posts: true, fascia: 'white', t: 0.5 });
    }
  } else notes.push('Crest w132510317 not in the record.');

  // ---------------------------------------------------------------- Zenith (south tower): two wings joined by a glazed atrium
  const zen = kit.feature(lm, ID.ZENITH);
  if (zen?.ring && zen.ring.length >= 3) {
    done.add(ID.ZENITH);
    const ax = axes(zen.ring);
    const L = ax.u1 - ax.u0;
    const gapC = ax.u0 + L * 0.36, gw = 9; // the low gap the 2.5D shows between the wings
    const w1 = ax.cut(ax.u0 - 1, gapC - gw / 2, -300, 300), w2 = ax.cut(gapC + gw / 2, ax.u1 + 1, -300, 300), link = ax.cut(gapC - gw / 2, gapC + gw / 2, -300, 300);
    const H = 53.5; // 14 storeys of 3.75 m (published floors), see the header
    for (const w of [w1, w2]) {
      if (w.length < 3) continue;
      const r = office(C, w, H, { skin: whitePunched, compose: framed(C), wall: 'white', lobby: 5.0, parapet: 1.2, plant: 0.12, floor: 3.75,
        crown: { kind: 'band', h: 2.4, mat: 'white', edges: (e) => e.len > 20 }, core: { w: 8, d: 6, h: 4.0, mat: 'white' } });
      solar(M, inset(w, 5), r.roof, { share: 0.45, margin: 1, seg: 12 });
    }
    if (link.length >= 3) {
      const st = seat(M, link);
      const yTop = st.y + H - 6;
      M.G.walls('white', link, st.lo - 1.5, st.y + 0.6);
      M.G.cap('stone', link, st.y + 0.6, 1);
      for (const e of ringEdges(link, 4)) {
        if (Math.abs(e.t[0] * ax.ca + e.t[1] * ax.sa) > 0.7) continue; // the faces against the wings
        facade(M, e, st.y, yTop, { ...teal, glass: 'glass', lit: warm('glass'), share: 0.6, mode: 'retail', floor: 7.5, bay: 2.4, mullion: 1.2, band: 0.3, spandrel: 'white' });
      }
      const la = axes(link, ax.ang);
      spaceFrame(C, la.c, ax.ang + Math.PI / 2, la.v1 - la.v0, la.u1 - la.u0, yTop, { grid: 2.6, rise: 1.6, glass: 'glass@0.35', frame: 'white' });
    }
  } else notes.push('Zenith w130948692 not in the record.');

  // ---------------------------------------------------------------- every other building in the site
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !suppressed(site, f.ring)) continue;
    minor(C, f.ring, f.bh ?? f.h ?? 5);
  }

  // ---------------------------------------------------------------- grounds: the wall, the CSIR Road gate, parking, trees
  const wall = kit.feature(lm, ID.SITE)?.ring ?? site;
  const nEdge = facing(site, north, 40);
  let gateP: V2 | null = null;
  if (nEdge) {
    // the gate near the north-east corner of the CSIR Road frontage (Street View): the end of the edge towards the east
    const eu = (nEdge.t[0] * east[0] + nEdge.t[1] * east[1]) > 0 ? 1 : -1;
    const u = eu > 0 ? nEdge.len - 30 : 30;
    gateP = at(nEdge, u, 0);
    gatehouse(C, at(nEdge, u - 8, -3), at(nEdge, u + 8, -3), { kind: 'none', booth: 'median', barriers: 2 });
    // the low CAPITALAND sign by the gate, facing the road
    nameSign(C, 'CAPITALAND', { kind: 'wall', at: at(nEdge, u + eu * 17, -2), n: nEdge.n, h: 0.75, mat: 'white@0.9', wallMat: 'cladding' });
  }
  compoundWall(C, wall, { h: 1.6, mat: 'offwhite', closed: true, rail: true, gaps: gateP ? [[gateP, 11]] : [] });
  // surface parking in the strip between the towers and the east boundary, and trees along the boundary
  const eEdge = facing(site, east, 60);
  if (eEdge) {
    const strip = [at(eEdge, 30, -4), at(eEdge, eEdge.len - 30, -4), at(eEdge, eEdge.len - 30, -20), at(eEdge, 30, -20)];
    const blocks = [pin?.ring, crest?.ring, zen?.ring].filter((r): r is V2[] => !!r).map((r) => inset(r, -6));
    parkRows(C, strip, { angle: Math.atan2(eEdge.t[1], eEdge.t[0]), share: 0.7, avoid: blocks });
    for (let u = 8; u < eEdge.len - 8; u += 14) { const p = at(eEdge, u, -2.5); C.grove.tree(p[0], p[1], 3.6 + M.rand() * 1.2); }
  }
  const wEdge = facing(site, [-east[0], -east[1]], 60);
  if (wEdge) for (let u = 8; u < wEdge.len - 8; u += 15) { const p = at(wEdge, u, -3); C.grove.tree(p[0], p[1], 3.8 + M.rand() * 1.4); }
  // palms along CSIR Road
  if (nEdge) for (let u = 6; u < nEdge.len - 6; u += 13) { const p = at(nEdge, u, -5); if (!gateP || Math.hypot(p[0] - gateP[0], p[1] - gateP[1]) > 16) C.grove.palm(p[0], p[1]); }

  C.build(group);
  notes.unshift('ITPC Taramani: Pinnacle, Crest and Zenith on their OSM footprints (Pinnacle and Crest at their 2.5D heights, Zenith at its published 14 storeys), blue-green glass framed in white, the pergola crown and CAPITALAND letters on Pinnacle, the drop-off loop at Crest, the compound wall and the CSIR Road gate. Crowns of Crest and Zenith, the atrium link, plant, cars and trees are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/** Long faces: blue-green glass between white end bays with punched windows; short faces all white with windows. */
function framed(C: Campus, end = 6) {
  return (e: Edge, y0: number, y1: number) => { framedFace(C, e, y0, y1, teal, whitePunched, end); return true; };
}
