// TIDEL Park, Taramani, on Rajiv Gandhi Salai (OMR): Chennai's first big IT park and in its day the largest in Asia, built
// by TIDEL Park Ltd (TIDCO and ELCOT) with Hyundai Engineering as contractor and CRN Architects as architect. Foundation
// stone 21 August 1998, opened on 4 July 2000 by Prime Minister A. B. Vajpayee. 12.8 lakh sq ft on 8 acres; two
// basements, a ground floor and 12 floors; roof height 51.68 m; wings A to C, north and south; the front and back
// sections separated by a full-height atrium.
//
// MAPPED (read from the record at build time): the site w102580572 (suppression "inside": every building in it is built
// here); the main building w28234109; the ELNET Software City building w28234106 (OSM names it "TIDEL Park building 1 -
// ELNET", but it is the older ELNET Software City of Elnet Technologies, 1995-96, next door); every satellite footprint the
// tiles leave to the model (centroid within 4 m of the site), built at its Google 2.5D height; the footbridges over OMR to
// the Thiruvanmiyur MRTS station (w23761600, w1031604197) and the steps w205880582 when the record carries them.
// MEASURED: Google Open Buildings 2.5D (2023), read over the site: the west block's roof about 48.5 m, the front (east)
// block about 55 to 60 m with its top band, the 15 m wide atrium between them lower; ELNET about 26 to 29 m with a lower
// east wing (11 to 18 m); the long west building 14 to 19 m in its north half and about 5 m in its south half.
// TRACED FROM ESRI AND GOOGLE IMAGERY (2026): the front block (42 m deep, the full 85 m width, towards OMR) and the west
// block (61 m wide), the glazed atrium with its diagonal steel lattice between them, the square court in the west block
// under a pyramid of blue glass, the ring road, the north car park (eight aisles), the gate on OMR north of ELNET.
// FROM PHOTOGRAPHS (Wikimedia Commons: "Tidel Park and Elnet panorama", "Tidel Park Chennai", "Tidel park, Chennai",
// "TIDEL Park side view"): deep blue reflective glass in a grid of silver-grey aluminium panels; the tall white frame of
// three stacked X braces on the OMR front; the north-east corner block in grey panels with punched windows carrying the
// TIDEL PARK sign on a steel frame (TIDEL in red letters, PARK in white on a red band, lit at night); grey cores with
// punched windows rising above the roof; the white portal frames and the granite TIDEL PARK wall at the OMR gate; ELNET in
// white with square punched windows.
// ILLUSTRATED: the exact bay rhythm of each facade, the lattice pitch, the lobby glass, the entrance canopy, rooftop
// plant and the telecom mast, the atrium bridges, cars and trees, the fountain by the gate, the lit-window pattern.
// TERRAIN: the record's terrain grid has a 20 m hump under the main building (the surface model measured the building
// itself; the real ground is about 7.5 m above sea level). Every building here stands on the highest ground along its
// outline so no facade is buried, which lifts the main building about 18 m until the hump is flattened; the model drops
// to the true ground by itself once the terrain is fixed.
// Sources: Wikipedia "TIDEL Park" (dates, floors, roof height 51.68 m, eight sections and the atrium, Hyundai, CRN);
// tidelpark.com (15 storeys including basements, 12.8 lakh sq ft, MRTS overpass, 650-seat auditorium); CIOL, 4 July 2000
// (opening); elnettechnologies.com and indiainfoline (ELNET Software City, 1995-96, ground plus six floors); Wikipedia
// "Thiruvanmiyur railway station" (MRTS station opposite TIDEL Park, opened 2004); livechennai.com and DT Next (the 2025
// footbridge, 155 m, linked to the older skywalk over OMR); Google Open Buildings 2.5D Temporal; Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, axes, braces, centreOf, compass, compoundWall, coreTower, edgeOf, facade, facing,
  gatehouse, inset, kerbs, latticeMast, mass, minor, nameSign, office, parkRows, ringEdges, roundabout, seat, skybridge, spaceFrame,
  suppressed, warm,
} from './_campus';
import { canopy, plant, skylight, subEdge, wallsIn } from './_modern';

const ID = { MAIN: 'w28234109', ELNET: 'w28234106', FOB: 'w23761600', FOB2: 'w1031604197', STEPS: 'w205880582' };
/** storey heights: a 5 m ground floor and 12 office floors */
const GF = 5.0, FL = 3.85;
/** roof levels above the base: the west block (parapet top 51.7 m, the published roof height), the front block's band */
const ROOF_W = 50.5, ROOF_E = 51.2, BAND_E = 55.0, CORNER = 57.6;
/** the front (east) block is 42 m deep; the atrium behind it 15 m wide */
const FRONT_D = 42, ATRIUM_W = 15;

/** TIDEL's deep blue reflective glass (photographs), in a fine silver grid with a dark line at each floor */
const blueGlass: Facade = { kind: 'curtain', glass: 'seatBlue', lit: warm('seatBlue'), share: 0.36, mode: 'office', floor: FL, bay: 4.5,
  mullion: 1.5, mw: 0.08, md: 0.12, frame: 'steel', band: 0.45, spandrel: 'boxBlue', wall: 'cladding' };
const greyPunched: Facade = { kind: 'punched', wall: 'cladding', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'office',
  floor: FL, bay: 3.0, win: [1.9, 1.7], sillH: 1.0 };
const greyBands: Facade = { kind: 'ribbon', wall: 'offwhite', spandrel: 'offwhite', glass: 'seatBlue', lit: warm('seatBlue'), share: 0.36,
  mode: 'office', floor: FL, band: 1.6, bay: 4 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2000);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];

  // ---------------------------------------------------------------- the main building
  const main = kit.feature(lm, ID.MAIN);
  let mainTop = 0;
  if (main?.ring && main.ring.length >= 3) mainTop = tidelMain(C, main.ring, east, north);
  else notes.push('Main building w28234109 not in the record.');

  // ---------------------------------------------------------------- ELNET Software City
  const el = kit.feature(lm, ID.ELNET);
  if (el?.ring && el.ring.length >= 3) elnet(C, el.ring, east, el.bh ?? 28.9);

  // ---------------------------------------------------------------- the other buildings on the site
  const done = new Set([ID.MAIN, ID.ELNET]);
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !suppressed(site, f.ring)) continue;
    const h = f.bh ?? f.h ?? 6;
    const ax = axes(f.ring);
    const len = ax.u1 - ax.u0;
    if (len > 60 && h > 12) {
      // the long building at the west end: four floors in its north half, a single storey in its south half (2.5D)
      const nEnd = (north[0] * ax.ca + north[1] * ax.sa) > 0 ? 1 : -1;
      const split = nEnd > 0 ? ax.u1 - len * 0.5 : ax.u0 + len * 0.5;
      const tall = nEnd > 0 ? ax.cut(split, ax.u1 + 1, ax.v0 - 1, ax.v1 + 1) : ax.cut(ax.u0 - 1, split, ax.v0 - 1, ax.v1 + 1);
      const low = nEnd > 0 ? ax.cut(ax.u0 - 1, split, ax.v0 - 1, ax.v1 + 1) : ax.cut(split, ax.u1 + 1, ax.v0 - 1, ax.v1 + 1);
      if (tall.length >= 3) office(C, tall, h, { skin: 'punched', wall: 'offwhite', glass: 'glassBlue', lobby: 0, parapet: 1.0, floor: 3.9 });
      if (low.length >= 3) office(C, low, 5.0, { skin: 'punched', wall: 'offwhite', lobby: 0, parapet: 0.8, core: false, plant: 0.4, floor: 4.2 });
    } else if (len > 50 && h < 12) {
      // the long two-storey block between TIDEL and ELNET, with its white ribbed roof
      office(C, f.ring, h, { skin: 'bands', wall: 'white', glass: 'glass', lobby: 0, parapet: 0.6, core: false, plant: 0, floor: 3.8 });
      const ax2 = axes(f.ring);
      for (let u = ax2.u0 + 2; u < ax2.u1 - 1; u += 2.4) {
        const a = ax2.P(u, ax2.v0 + 0.4), b = ax2.P(u, ax2.v1 - 0.4);
        const y = seat(M, f.ring).y + h - 0.6;
        M.G.beam('white', [a[0], y + 0.2, a[1]], [b[0], y + 0.2, b[1]], 0.5, 0.45);
      }
    } else {
      minor(C, f.ring, h);
    }
  }

  // ---------------------------------------------------------------- grounds
  grounds(C, lm, kit, site, east, north);

  // ---------------------------------------------------------------- footbridges to the MRTS station (when mapped in the record)
  const fobs = [ID.FOB, ID.FOB2].map((id) => kit.feature(lm, id)).filter((f) => f?.line && f.line.length >= 2);
  for (const f of fobs) {
    const line = f!.line!;
    const ys = line.map(([x, z]) => M.g(x, z) + 6.2);
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1];
      M.G.beam('steel', [a[0], ys[i], a[1]], [b[0], ys[i + 1], b[1]], 3.2, 0.5);
      M.G.beam('roofBlue', [a[0], ys[i] + 3.1, a[1]], [b[0], ys[i + 1] + 3.1, b[1]], 3.8, 0.25);
      const e = edgeOf(a, b);
      for (const s of [-1, 1]) {
        const p = at(e, 0, s * 1.5), q = at(e, e.len, s * 1.5);
        M.G.beam('darkSteel', [p[0], ys[i] + 1.1, p[1]], [q[0], ys[i + 1] + 1.1, q[1]], 0.08, 0.08);
      }
      const n = Math.max(1, Math.round(e.len / 18));
      for (let k = 0; k <= n; k++) {
        const p = at(e, (e.len * k) / n);
        const y = ys[i] + (ys[i + 1] - ys[i]) * (k / n);
        M.G.post('concrete', p[0], p[1], M.g(p[0], p[1]) - 0.5, y - 0.25, 0.45, 0.45, 8);
        for (const s of [-1, 1]) { const q = at(e, (e.len * k) / n, s * 1.5); M.G.post('darkSteel', q[0], q[1], y, y + 2.9, 0.08, 0.08, 4); }
      }
    }
  }
  if (!fobs.length) notes.push('The footbridges over OMR are not in the record yet.');

  C.build(group);
  notes.unshift(`TIDEL Park: main building on its OSM footprint as published (ground plus 12 floors, roof 51.7 m, front block band ${BAND_E} m), with the atrium, the blue-glass pyramid court and the TIDEL PARK roof sign; ELNET Software City and every other footprint at its Google 2.5D height. Facade rhythm, canopy, plant, cars and trees are illustrated. The site's terrain hump (a surface-model artefact) lifts the buildings until it is flattened; top ${mainTop.toFixed(1)} m above the record ground.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== the main building

function tidelMain(C: Campus, ring: V2[], east: V2, north: V2): number {
  const M = C.M;
  const ax = axes(ring);
  // +u towards the front (east, OMR) or the back
  const eu = east[0] * ax.ca + east[1] * ax.sa > 0 ? 1 : -1;
  const uFront = eu > 0 ? ax.u1 : ax.u0, uBack = eu > 0 ? ax.u0 : ax.u1;
  const U = (d: number) => uFront - eu * d; // d metres in from the front face
  // the front block is the full width; find where the outline narrows to the west block (expected about 42 m in)
  const full = ax.width(U(3));
  let dStep = FRONT_D;
  for (let d = 20; d < 70; d += 0.5) { if (ax.width(U(d)) < full - 8) { dStep = d; break; } }
  const lo = (a: number, b: number) => (eu > 0 ? [U(b), U(a)] : [U(a), U(b)]) as [number, number];
  const big = 400;
  const [fa, fb] = lo(-1, dStep), [aa, ab] = lo(dStep, dStep + ATRIUM_W), [wa, wb] = lo(dStep + ATRIUM_W, Math.abs(uFront - uBack) + 1);
  const front = ax.cut(fa, fb, -big, big), atriumR = ax.cut(aa, ab, -big, big), west = ax.cut(wa, wb, -big, big);
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const nv: V2 = [north[0], north[1]];
  // ------------------------------------------------ the granite plinth where the ground falls away
  if (y0 - st.lo > 0.6) M.G.walls('darkGranite', inset(ring, -0.05), base, y0 + 0.6);

  // ------------------------------------------------ west block: grey and white bays and blue glass, cores above the roof
  if (west.length >= 3) {
    const wTop = y0 + ROOF_W;
    mass(M, west, y0, wTop, { body: 'cladding', facade: null, parapet: 1.2, base, roof: 'concrete', coping: 'steel' });
    for (const e of ringEdges(west, 1)) {
      const along = e.t[0] * ax.ca + e.t[1] * ax.sa; // is this a long (north or south) side?
      const facesFront = (e.n[0] * east[0] + e.n[1] * east[1]) > 0.7;
      if (facesFront) continue; // the atrium face, inside
      facade(M, e, y0, y0 + GF, { ...blueGlass, glass: 'darkGlass', lit: warm('glass'), share: 0.7, mode: 'retail', floor: GF, band: 0.4 });
      if (Math.abs(along) > 0.7) {
        // long side, front to back: a grey core bay, blue glass, white banded bay, blue glass, grey end bay
        const fromFront = (u: number) => { const p = at(e, u); const [pu] = ax.U(p); return Math.abs(uFront - pu) - dStep - ATRIUM_W; };
        const d0 = fromFront(0), d1 = fromFront(e.len);
        const toU = (d: number) => (d - d0) / (d1 - d0) * e.len;
        const bays: [number, number, Facade][] = [[0, 9, greyPunched], [9, 36, blueGlass], [36, 58, greyBands], [58, 74, blueGlass], [74, 200, greyPunched]];
        for (const [b0, b1, f] of bays) {
          const ua = Math.max(0, Math.min(e.len, toU(b0))), ub = Math.max(0, Math.min(e.len, toU(Math.min(b1, Math.max(d0, d1)))));
          const u0 = Math.min(ua, ub), u1 = Math.max(ua, ub);
          if (u1 - u0 > 2) facade(M, subEdge(e, u0, u1), y0 + GF, wTop, f);
        }
      } else {
        // the back (west) end: grey punched panels either side of a blue glass field
        facade(M, subEdge(e, 0, e.len * 0.28), y0 + GF, wTop, greyPunched);
        facade(M, subEdge(e, e.len * 0.28, e.len * 0.72), y0 + GF, wTop, blueGlass);
        facade(M, subEdge(e, e.len * 0.72, e.len), y0 + GF, wTop, greyPunched);
      }
    }
    // the court in the middle of the west block under a pyramid of blue glass (Esri and Google imagery)
    const wa2 = axes(west, ax.ang);
    const cu = (wa2.u0 + wa2.u1) / 2 - eu * 6, cv = (wa2.v0 + wa2.v1) / 2;
    const court = wa2.box(cu - 12.5, cu + 12.5, cv - 8, cv + 8);
    skylight(M, court, wTop + 0.1, { kind: 'pyramid', rise: 5.5, glass: 'seatBlue@0.3', frame: 'steel', kerb: 1.0, kerbMat: 'cladding' });
    // cores rising above the roof at the corners of the west block
    for (const [su, sv] of [[0.08, 0.1], [0.08, 0.9], [0.92, 0.12], [0.92, 0.88]] as [number, number][]) {
      const u = wa2.u0 + (wa2.u1 - wa2.u0) * su, v = wa2.v0 + (wa2.v1 - wa2.v0) * sv;
      coreTower(C, wa2.box(u - 4, u + 4, v - 3.2, v + 3.2), wTop - 4, wTop + 4.6, { mat: 'cladding', base: wTop - 4 });
    }
    plant(M, inset(west, 4), wTop, { density: 0.32, avoid: [[wa2.P(cu, cv), 16]], kinds: ['ahu', 'chiller', 'ahu', 'tower'] });
    // the telecom mast on the roof (photographs)
    const mp = wa2.P(wa2.u0 + (wa2.u1 - wa2.u0) * 0.62, wa2.v0 + (wa2.v1 - wa2.v0) * 0.72);
    latticeMast(C, mp[0], mp[1], wTop, 14, { mat: 'white' });
  }

  // ------------------------------------------------ the atrium: glazed ends, a steel lattice roof, bridges inside
  if (atriumR.length >= 3) {
    const aTop = y0 + 47.5;
    const aa2 = axes(atriumR, ax.ang);
    // the floor of the atrium and its glazed end walls, set back 2 m from the long faces
    M.G.walls('cladding', atriumR, base, y0 + 0.5);
    M.G.cap('stone', atriumR, y0 + 0.5, 1);
    for (const sv of [-1, 1]) {
      const v = sv > 0 ? aa2.v1 - 2 : aa2.v0 + 2;
      const a = aa2.P(aa2.u0, v), b = aa2.P(aa2.u1, v);
      const e = edgeOf(a, b, aa2.P((aa2.u0 + aa2.u1) / 2, v + sv * 5));
      facade(M, e, y0 + 0.5, aTop, { kind: 'curtain', glass: 'seatBlue', lit: warm('seatBlue'), share: 0.45, mode: 'retail', floor: FL * 2, bay: 2.5, mullion: 1.25, mw: 0.12, md: 0.3, frame: 'steel', band: 0.3, spandrel: 'steel' });
      // the cheeks of the slot, in cladding
      const ra = aa2.P(aa2.u0, v), rb = aa2.P(aa2.u0, sv > 0 ? aa2.v1 : aa2.v0), qa = aa2.P(aa2.u1, v), qb = aa2.P(aa2.u1, sv > 0 ? aa2.v1 : aa2.v0);
      for (const [p, q] of [[ra, rb], [qa, qb]] as [V2, V2][]) M.G.beam('cladding', [p[0], (y0 + aTop) / 2, p[1]], [q[0], (y0 + aTop) / 2, q[1]], 0.6, aTop - y0);
    }
    spaceFrame(C, aa2.c, aa2.ang + Math.PI / 2, aa2.v1 - aa2.v0, aa2.u1 - aa2.u0, aTop, { grid: 3.0, rise: 2.2, glass: 'glass@0.35', frame: 'white' });
    // bridges across the atrium between the two blocks, every third floor
    for (let k = 3; k <= 12; k += 3) {
      const y = y0 + GF + (k - 1) * FL;
      const a = aa2.P(aa2.u0, (aa2.v0 + aa2.v1) / 2 + (k % 2 ? 6 : -6)), b = aa2.P(aa2.u1, (aa2.v0 + aa2.v1) / 2 + (k % 2 ? 6 : -6));
      skybridge(C, a, b, y, { w: 3.2, h: 2.9, glass: 'glass', slab: 'white' });
    }
  }

  // ------------------------------------------------ the front block on OMR
  let top = y0 + ROOF_W + 1.2;
  if (front.length >= 3) {
    const fTop = y0 + ROOF_E;
    mass(M, front, y0, fTop, { body: 'cladding', facade: null, parapet: 0.6, base, roof: 'concrete', coping: 'steel' });
    // the top band of aluminium panels, 3.8 m over the roof
    for (const e of ringEdges(front, 1)) {
      const p = at(e, 0, 0.25), q = at(e, e.len, 0.25);
      M.G.quad('cladding', [p[0], fTop - 1.2, p[1]], [q[0], fTop - 1.2, q[1]], [q[0], y0 + BAND_E, q[1]], [p[0], y0 + BAND_E, p[1]], [e.n[0], 0, e.n[1]]);
    }
    const fin = inset(front, 0.4);
    wallsIn(M, 'cladding', fin, fTop, y0 + BAND_E);
    M.G.cap('steel', front, y0 + BAND_E + 0.02, 1);
    const fa2 = axes(front, ax.ang);
    // facades
    for (const e of ringEdges(front, 1)) {
      const toEast = e.n[0] * east[0] + e.n[1] * east[1];
      if (toEast < -0.7) continue; // faces the atrium and the west block
      facade(M, e, y0, y0 + GF, { ...blueGlass, glass: 'darkGlass', lit: warm('glass'), share: 0.75, mode: 'retail', floor: GF, band: 0.4, mullion: 1.8 });
      if (toEast > 0.7) frontFace(C, e, y0, fTop, nv);
      else {
        // north and south sides: blue glass between grey panel bays at the corners
        facade(M, subEdge(e, 0, 7), y0 + GF, fTop, greyPunched);
        facade(M, subEdge(e, 7, e.len - 7), y0 + GF, fTop, blueGlass);
        facade(M, subEdge(e, e.len - 7, e.len), y0 + GF, fTop, greyPunched);
      }
    }
    // the north-east corner block rising above the band, with the TIDEL PARK sign
    const northSide = (north[0] * -fa2.sa + north[1] * fa2.ca) > 0 ? 1 : -1;
    const vN = northSide > 0 ? fa2.v1 : fa2.v0;
    const uF = eu > 0 ? fa2.u1 : fa2.u0;
    const cb = fa2.box(Math.min(uF, uF - eu * 18), Math.max(uF, uF - eu * 18), Math.min(vN, vN - northSide * 16), Math.max(vN, vN - northSide * 16));
    mass(M, inset(cb, -0.3), y0 + BAND_E - 4, y0 + CORNER, { body: 'cladding', facade: (e) => ((e.n[0] * east[0] + e.n[1] * east[1]) > 0.7 || Math.abs(e.n[0] * north[0] + e.n[1] * north[1]) > 0.7 ? greyPunched : null), parapet: 0.8, base: y0 + BAND_E - 4, roof: 'concrete', coping: 'steel' });
    const signAt = centreOf(cb);
    const sAt: V2 = [signAt[0] + east[0] * 6.5, signAt[1] + east[1] * 6.5];
    const s = nameSign(C, 'TIDEL', { kind: 'roof', at: sAt, n: east, y: y0 + CORNER + 0.8, h: 3.4, mat: 'red@0.9', sub: 'PARK', subMat: 'white@0.9', subH: 1.25, panel: 'red@0.4', wallMat: 'darkSteel' });
    top = Math.max(top, s.top);
    // the south-east corner and the middle: lift cores above the band
    const vS = northSide > 0 ? fa2.v0 : fa2.v1;
    coreTower(C, fa2.box(Math.min(uF - eu * 6, uF - eu * 14), Math.max(uF - eu * 6, uF - eu * 14), Math.min(vS + northSide * 3, vS + northSide * 11), Math.max(vS + northSide * 3, vS + northSide * 11)), y0 + BAND_E - 2, y0 + BAND_E + 2.6, { base: y0 + BAND_E - 2 });
    plant(M, inset(fin, 3), fTop, { density: 0.3, avoid: [[centreOf(cb), 14]] });
    top = Math.max(top, y0 + CORNER + 1);
  }
  return top;
}

/** The OMR front: grey corner bays, a field of blue glass, the white frame of three X braces, a grey band at the 10th floor. */
function frontFace(C: Campus, e: Edge, y0: number, yTop: number, north: V2) {
  const M = C.M;
  // u measured from the south end of the face
  const sn = e.t[0] * north[0] + e.t[1] * north[1] > 0;
  const S = (a: number, b: number) => (sn ? subEdge(e, a, b) : subEdge(e, e.len - b, e.len - a));
  const L = e.len;
  const yA = y0 + GF, yBand = y0 + GF + 8 * FL;
  facade(M, S(0, 6), yA, yTop, greyPunched);
  facade(M, S(6, L - 18), yA, yBand, blueGlass);
  facade(M, S(6, L - 18), yBand + 1.6, yTop, blueGlass);
  M.wallBox('cladding', S(6, L - 18), 0, L - 24, yBand, yBand + 1.6, 0.35);
  facade(M, S(L - 18, L), yA, yTop, greyPunched);
  // vertical silver fins framing the glass field
  for (const u of [6, 23, L - 30, L - 18]) M.wallBox('cladding', S(u - 0.7, u + 0.7), 0, 1.4, yA, yTop, 0.5);
  // the white frame of three stacked X braces, south of the middle
  const xb = S(9.5, 18.5);
  braces(C, xb, 0, xb.len, yA + FL, yA + FL * 9.5, { n: 3, mat: 'white', back: 'cladding', off: 0.6, w: 0.75 });
  // the main entrance: a glass canopy on posts in the middle of the face
  const ent = S(L / 2 - 9, L / 2 + 9);
  canopy(M, ent, 0, ent.len, y0 + 5.6, 7.5, { glass: 'glass@0.35', posts: true, postMat: 'steel', fascia: 'steel', t: 0.4 });
}

// ================================================================================================== ELNET Software City

function elnet(C: Campus, ring: V2[], east: V2, h: number) {
  const ax = axes(ring);
  const eu = east[0] * ax.ca + east[1] * ax.sa > 0 ? 1 : -1;
  const len = ax.u1 - ax.u0;
  // the main block (west two thirds) and the lower east wing (2.5D: 11 to 18 m), split where the outline steps
  let split = 0.62;
  for (let f = 0.5; f < 0.85; f += 0.01) {
    const u = eu > 0 ? ax.u0 + len * f : ax.u1 - len * f;
    if (ax.width(u) < ax.width(eu > 0 ? ax.u0 + 2 : ax.u1 - 2) - 3) { split = f; break; }
  }
  const us = eu > 0 ? ax.u0 + len * split : ax.u1 - len * split;
  const mainR = eu > 0 ? ax.cut(ax.u0 - 1, us, -300, 300) : ax.cut(us, ax.u1 + 1, -300, 300);
  const wing = eu > 0 ? ax.cut(us, ax.u1 + 1, -300, 300) : ax.cut(ax.u0 - 1, us, -300, 300);
  const white: Facade = { kind: 'punched', wall: 'offwhite', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.42, mode: 'office', floor: 3.8, bay: 3.3, win: [1.7, 1.6], sillH: 1.0, sill: true, frame: 'white' };
  if (mainR.length >= 3) {
    office(C, mainR, h, { skin: white, lobby: 0, parapet: 1.3, roof: 'roofRed', plant: 0.15, core: { w: 6, d: 5, h: 3.5, mat: 'offwhite' } });
  }
  if (wing.length >= 3) office(C, wing, 15.0, { skin: white, lobby: 0, parapet: 1.1, roof: 'roofRed', plant: 0.2, core: false });
}

// ================================================================================================== grounds

function grounds(C: Campus, lm: Landmark, kit: Kit, site: V2[], east: V2, north: V2) {
  const M = C.M;
  const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];
  const main = kit.feature(lm, ID.MAIN);
  // ------------------------------------------------ the OMR gate, where the approach road from the forecourt meets OMR
  // the OMR frontage has a slight bend: take the east-facing edge that the approach road's line crosses
  const vOf = gateLine(kit, lm, north);
  const omrEdges = ringEdges(site, 20).filter((e) => dot(e.n, east) > 0.9);
  const omr = (vOf && omrEdges.find((e) => vOf(e.a) * vOf(e.b) <= 0)) || facing(site, east, 30);
  let gateAt: V2 | null = null;
  if (omr) {
    const tn = dot(omr.t, north) > 0 ? 1 : -1; // +u along the edge runs north when tn > 0
    const uG = gateU(omr, vOf);
    const P = (du: number, off: number) => at(omr, uG + tn * du, off);
    gateAt = P(0, 0);
    // the wide white portal over the two-lane drive, a booth on the median and boom barriers (photographs); the two
    // security cabins either side are satellite footprints, built with the other buildings
    gatehouse(C, P(-7, -3), P(7, -3), { kind: 'portal', h: 7.2, mat: 'white', beamH: 1.3, booth: 'median', barriers: 2 });
    // the granite wall with TIDEL PARK in steel letters beyond it, facing OMR
    nameSign(C, 'TIDEL PARK', { kind: 'wall', at: P(21, -1.5), n: omr.n, h: 1.15, mat: 'steel@0.6', wallMat: 'darkGranite' });
    // the fountain south of the gate behind a low hedge
    roundabout(C, P(-15, -14), 4.0, { feature: 'fountain', kerb: 'granite' });
    // the approach road: kerbs, a planted median and lamps, from the gate to the forecourt, parallel to the building
    if (main?.ring) {
      const ax = axes(main.ring);
      const inward: V2 = [-omr.n[0], -omr.n[1]];
      const dir: V2 = ax.ca * inward[0] + ax.sa * inward[1] > 0 ? [ax.ca, ax.sa] : [-ax.ca, -ax.sa];
      const g0 = P(0, -7);
      kerbs(C, [g0, [g0[0] + dir[0] * 95, g0[1] + dir[1] * 95]], 13, { median: 1.8, lamps: 24 });
    }
    // the compound wall along OMR, open at the gate and at the four-wheeler entrance at the north-east corner
    const tnE = dot(omr.t, north) > 0 ? omr.len : 0;
    const ne = at(omr, tnE - (tnE > 0 ? 12 : -12), 0);
    compoundWall(C, [omr.a, omr.b], { h: 1.3, mat: 'brick', rail: true, gaps: [[P(4, 0), 15], [ne, 9]] });
    // the four-wheeler entrance on the north road: barriers and a booth (no portal)
    const nA = at(omr, tnE - (tnE > 0 ? 18 : -18), -3), nB = at(omr, tnE - (tnE > 0 ? 6 : -6), -3);
    gatehouse(C, nA, nB, { kind: 'none', booth: 'left', barriers: 1 });
  }
  // ------------------------------------------------ the north car park: eight aisles between the ring road and the north road
  if (main?.ring) {
    const bN = Math.max(...main.ring.map((p) => dot(p, north)));
    const sN = Math.max(...site.map((p) => dot(p, north)));
    const bE = Math.max(...main.ring.map((p) => dot(p, east))), bW = Math.min(...main.ring.map((p) => dot(p, east)));
    const corner = (e: number, n: number): V2 => [east[0] * e + north[0] * n, east[1] * e + north[1] * n];
    if (sN - bN > 30) {
      const lot = [corner(bW - 6, bN + 13), corner(bE + 6, bN + 13), corner(bE + 6, sN - 4), corner(bW - 6, sN - 4)];
      const ang = Math.atan2(north[1], north[0]);
      parkRows(C, lot, { angle: ang, share: 0.72 });
      // shade trees on the spines between the back-to-back rows (imagery)
      const c = centreOf(lot), R = Math.hypot(bE - bW + 12, sN - bN) / 2;
      for (let v = -R; v <= R; v += 16) {
        for (let u = -R; u <= R; u += 10) {
          const p: V2 = [c[0] + north[0] * u - north[1] * v, c[1] + north[1] * u + north[0] * v];
          if (inside2(p, inset(lot, 3)) && M.rand() < 0.8) C.grove.tree(p[0], p[1], 3.0 + M.rand() * 1.2);
        }
      }
    }
  }
  // ------------------------------------------------ trees along the south edge and by OMR (imagery)
  const southE = facing(site, [-north[0], -north[1]], 30);
  if (southE) for (let u = 6; u < southE.len - 6; u += 9) { const p = at(southE, u, -4); C.grove.tree(p[0], p[1], 3.6 + M.rand() * 1.5); }
  if (omr && gateAt) {
    for (let u = 6; u < omr.len - 6; u += 8) {
      const p = at(omr, u, -6);
      if (Math.hypot(p[0] - gateAt[0], p[1] - gateAt[1]) < 32) continue;
      C.grove.palm(p[0], p[1]);
    }
  }
}

function inside2(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/**
 * The approach road's line: parallel to the main building's long axis, 12 m north of the line of its north face (OSM
 * w102472719, not in the record, runs there from the forecourt at the front block's north-east corner to OMR). Returns
 * the signed distance of a point from the line.
 */
function gateLine(kit: Kit, lm: Landmark, north: V2): ((p: V2) => number) | null {
  const main = kit.feature(lm, ID.MAIN);
  if (!main?.ring) return null;
  const ax = axes(main.ring);
  const nv = north[0] * -ax.sa + north[1] * ax.ca > 0 ? 1 : -1;
  const vLine = (nv > 0 ? ax.v1 : ax.v0) + nv * 12;
  return (p: V2) => ax.U(p)[1] - vLine;
}

/** u along an edge where the approach road's line crosses it. */
function gateU(omr: Edge, vOf: ((p: V2) => number) | null): number {
  if (!vOf) return omr.len / 2;
  const a = vOf(omr.a), b = vOf(omr.b);
  return Math.abs(b - a) < 1e-6 ? omr.len / 2 : (a / (a - b)) * omr.len;
}
