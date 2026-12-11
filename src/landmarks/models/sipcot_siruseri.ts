// SIPCOT IT Park, Siruseri, on Rajiv Gandhi Salai (OMR): the state's IT special economic zone of about 2.8 km2 in the
// record's outline, home to TCS Siruseri (TCS's largest campus), Atos Syntel, Hexaware, Sopra Steria, Aspire Systems,
// Kumaran Systems, Data Patterns, Sensiple, the Nxtra data centre, the Chennai Mathematical Institute and others.
//
// TCS SIRUSERI (the signature campus, about 70 acres): designed by Carlos Ott Architects with Carlos Ponce de Leon
// Architects (resident architect CRN), 2004 onwards. Six engineering blocks (OSM names them EB1 to EB6) stand three a side
// of a central spine 400 m long and 42 m high; each block is two wings joined by bridges to two central cores, eight wings
// of five storeys and four of seven, under "expansive three-dimensional umbrella" roofs; seen from above the blocks and the
// spine read as butterflies. The spine is a steel "dinosaur" or "giant wasp": a pyramid-shaped lattice body of gothic arch
// portals in steel pipes (35 m wide and up to 55 m high at the middle in the structural paper, 12 m wide and 18 m high at
// its open tail ends) over an atrium street with water and palms. At its north end the executive and customer briefing
// block carries the TCS Signature Tower, 130 m and 28 floors (2015), with its glazed head pod and curved roof blade.
// MAPPED (read from the record at build time): the site w98358103 (suppression "inside": every building whose centre is in
// it is built here); EB1 to EB6 (w556024968, w556024969, w556024970, w556023117, w556022974, w556021764), each split into
// its north and south wings and the core zone between them by the spine's axis; the spine roof w1105742945 (its lens
// outline sets the body's width at every point); the six side roofs between the blocks (w1105742939 to w1105742944); the
// briefing block w1539983090; ILP w364631530, the TCS Clubhouse w642844675, the TCS Industrial Canteen w642840215, Gate 4
// w700078559; the Atos Syntel wall w129081717 and its six oval blocks (every building of 14 or more points and over
// 4,000 m2 inside that wall); every other OSM building and satellite footprint the tiles leave to the model, at its Google
// 2.5D height (2023).
// MEASURED (2.5D, read over the site): the seven-storey wings are EB2's and EB5's (about 44 to 59 m to the roof tops), the
// others about 30 to 38 m; the briefing block 38 m; the round pavilion west of it about 42 m; the spine roof 25 to 35 m
// at the lens edges; the tower saturates the 2.5D (it cannot see above about 99 m), so it is built to its published 130 m.
// TRACED (in no footprint dataset; Esri imagery of 20 February 2026 and the 2.5D raster, placed on the mapped outlines):
// the round glazed pavilion west of the briefing block, the white tensile canopy east of it, the tower's position (the
// 2.5D peak and the white head seen from above), and four Atos Syntel blocks between its ovals (heights from the 2.5D).
// FROM PHOTOGRAPHS (Wikimedia Commons: "Butterfly Head Tower, TCS, SIPCOT", "TCS SIPCOT Building", "Building 1 Front Down
// view", 2017; "Siruseri TCS offices and sculpture", Caleb Buxton): wings in horizontal silver-white bands with glass
// balustrades over blue-grey ribbon glass; cores as pointed lens-shaped towers in silver panels with dark joints, each
// under a V-shaped butterfly canopy of steel lattice and dark sheeting with a gold lattice spike; the tower in blue glass
// and silver with its bowl-shaped glazed head under a curved blade.
// ILLUSTRATED: the exact umbrella and canopy curvature, bridge levels, lattice pitch, the water street and palms in the
// spine, plant on roofs, the lit-window pattern; every plain building's facade type (picked from its size and height).
// No name signs are drawn: no photograph of a TCS, Syntel or SIPCOT gate sign was found to copy.
// NOT BUILT: TCS's second campus ("Siruseri New Tech Park", three G+10 towers on 18.94 acres) lies east of this outline
// (the landuse=construction area w1486898103 by OMR), so it is not part of this record.
// Sources: poncedeleonarchitects.com "Siruseri TCS IT Park"; mgsarchitecture.in and nbmcw.com "TCS Campus Siruseri" (SDSS
// 2010 structural paper: spine, umbrellas, 25,000 m2 of roof sheeting); tataconsultingengineers.com "TCS Siruseri" (132 m
// tower, six engineering and twelve service buildings); Wikipedia "List of tallest buildings in Chennai" (TCS Signature
// Tower, 130 m, 28 floors, 2015); edifice.co.in "Syntel GDC" (curvilinear floor plates round oval open courts);
// GlobeNewswire 21 May 2010 (Syntel campus opening); OSM; Esri World Imagery (Vantor, 20 February 2026); Google Open
// Buildings 2.5D Temporal (2023); SEIAA-TN EC summary for TCS Siruseri New Tech Park.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Axes, type Edge, type MKey, type V2, type V3, at, axes, centreOf, compass, edgeOf, inset, ringArea, ringEdges,
  seat, skybridge, warm,
} from './_campus';
import { aviation, capHoles, crossings, plant, wallsIn } from './_modern';
import { claimed, siteRings } from './_itparks';
import { bandFace, circle, courtBlock, lathe, lean, lens, litKey, sheet, superRing } from './_southit';
import { inside } from './_airport';

const ID = {
  SPINE: 'w1105742945', FAN: 'w1539983090', ILP: 'w364631530', CLUB: 'w642844675', CANTEEN: 'w642840215', GATE4: 'w700078559',
  SYNTEL_WALL: 'w129081717', NXTRA: 'w355599482', CMI_MAIN: 'w44008449', ASPIRE: 'w549080432', LAKE_PARK: 'w556041112',
};
/** the six side roofs between the blocks along the spine, north to south */
const LEGS = ['w1105742940', 'w1105742942', 'w1105742944', 'w1105742943', 'w1105742941', 'w1105742939'];
/** the engineering blocks; the seven-storey wings are EB2's and EB5's (2.5D) */
const EB: [string, string, number][] = [
  ['EB1', 'w556024968', 5], ['EB2', 'w556024969', 7], ['EB3', 'w556024970', 5],
  ['EB4', 'w556023117', 5], ['EB5', 'w556022974', 7], ['EB6', 'w556021764', 5],
];
/** storeys of the wings: a 6 m ground storey and 4.8 m office floors */
const GF = 6.0, FL = 4.8;

const tcsBand = { floor: FL, spandrel: 'white' as MKey, glass: 'glassBlue' as MKey, band: 1.15, share: 0.42, rail: 'glass@0.25' as MKey, proud: 0.9 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2004);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const feat = (id: string) => kit.feature(lm, id);
  const off = (p: V2, e: number, n: number): V2 => [p[0] + east[0] * e + north[0] * n, p[1] + east[1] * e + north[1] * n];

  // ================================================================ TCS: the spine
  const spineR = ring(ID.SPINE);
  let SA: Axes | null = null;
  if (spineR) {
    done.add(ID.SPINE);
    SA = spineAxes(spineR);
    spine(C, spineR, SA);
  } else notes.push('Spine roof w1105742945 not in the record.');

  // ================================================================ TCS: the six engineering blocks
  const blocks: V2[][] = [];
  for (const [name, id, storeys] of EB) {
    const r = ring(id);
    if (!r) { notes.push(`${name} ${id} not in the record.`); continue; }
    done.add(id);
    blocks.push(r);
    engineeringBlock(C, r, storeys, SA, spineR);
  }

  // ================================================================ TCS: the side roofs between the blocks
  if (SA && spineR) {
    for (const id of LEGS) {
      const r = ring(id);
      if (!r) continue;
      done.add(id);
      sideRoof(C, r, SA, spineR);
    }
  }

  // ================================================================ TCS: the briefing block and the Signature Tower
  const fan = ring(ID.FAN);
  if (fan) {
    done.add(ID.FAN);
    briefing(C, fan, SA, feat(ID.FAN)?.bh ?? 38);
    const fc = centreOf(fan);
    // the tower: 14 m west and 17 m south of the block's centroid (the 2.5D peak and the white head in the imagery)
    signatureTower(C, off(fc, -14, -17), SA);
    // the round glazed pavilion west of the block (traced), and the white tensile canopy east of it (traced)
    pavilion(C, off(fc, -82.5, -33), 15, 42);
    tent(C, off(fc, 152, 25));
  } else notes.push('Briefing block w1539983090 not in the record.');

  // ================================================================ TCS: ILP, clubhouse, canteen, gate
  const ilp = ring(ID.ILP);
  if (ilp) { done.add(ID.ILP); const r = lean(C, ilp, feat(ID.ILP)?.bh ?? 29, { wall: 'white', glass: 'glassBlue', floor: 4.2, band: 0.5, coping: 'steel' }); plant(M, inset(ilp, 6), r.top, { density: 0.08 }); }
  const club = ring(ID.CLUB);
  if (club) {
    done.add(ID.CLUB);
    const h = feat(ID.CLUB)?.bh ?? 28.4, st = seat(M, club);
    M.G.walls('glassBlue', club, st.lo - 1.5, st.y + h);
    M.G.cap('concrete', club, st.y + h, 1);
    for (const e of ringEdges(club, 4)) bandFace(C, e, st.y + 5, st.y + h - 1.0, { ...tcsBand, floor: 5.4 });
  }
  const canteen = ring(ID.CANTEEN);
  if (canteen) { done.add(ID.CANTEEN); lean(C, canteen, feat(ID.CANTEEN)?.bh ?? 15.6, { wall: 'white', glass: 'glassBlue', floor: 5.0, band: 0.5, share: 0.6 }); }

  // the lake south of the blocks: a granite kerb round the water and three fountains
  const lakePark = feat(ID.LAKE_PARK);
  if (lakePark?.ring) {
    const pc = centreOf(lakePark.ring);
    const lake = kit.features(lm, (f) => f.k === 'water' && !!f.r).filter((f) => f.ring && Math.hypot(centreOf(f.ring)[0] - pc[0], centreOf(f.ring)[1] - pc[1]) < 70)[0];
    if (lake?.ring) {
      const lc = centreOf(lake.ring), g = M.g(lc[0], lc[1]);
      // a granite kerb round the water's edge (outer face, inner face, top ring), the water itself is the tiles'
      const outer = inset(lake.ring, -1.0), innerK = inset(lake.ring, -0.2);
      M.G.walls('granite', outer, g - 0.8, g + 0.45);
      wallsIn(M, 'granite', innerK, g - 0.8, g + 0.45);
      capHoles(M, 'granite', outer, [innerK], g + 0.45);
      for (const [dx, dz] of [[0, 0], [-14, 6], [14, -6]] as V2[]) {
        const p: V2 = [lc[0] + dx, lc[1] + dz];
        M.G.post('white@0.5', p[0], p[1], g + 0.3, g + 5.5, 0.08, 0.5, 8);
      }
      done.add(lake.id);
    }
  }

  // ================================================================ Atos Syntel: the oval blocks round open courts
  const sw = ring(ID.SYNTEL_WALL);
  if (sw) {
    // the compound wall (thin, both faces, following the ground)
    M.G.walls('offwhite', sw, (p) => M.g(p[0], p[1]) - 0.6, (p) => M.g(p[0], p[1]) + 2.2, 30);
    for (const f of kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)) {
      if (!f.ring || f.ring.length < 14 || ringArea(f.ring) < 4000 || !inside(centreOf(f.ring), sw)) continue;
      if (!claimed(sites, f.ring)) continue;
      done.add(f.id);
      const depth = Math.min(17, Math.sqrt(ringArea(f.ring)) * 0.22);
      const inner = inset(f.ring, depth);
      if (ringArea(inner) < 200) { lean(C, f.ring, f.bh ?? 30, { wall: 'white', glass: 'darkGlass', floor: 4.2 }); continue; }
      const r = courtBlock(C, f.ring, inner, f.bh ?? 30, { wall: 'white', glass: 'darkGlass', floor: 4.2, spandrel: 'offwhite', share: 0.4 });
      plant(M, inset(f.ring, 4), r.top, { density: 0.06 });
    }
    // four Syntel blocks in no footprint dataset (traced from the February 2026 imagery, heights from the 2.5D), placed
    // from the wall's own frame: its centroid and the compass
    const wc = centreOf(sw);
    const traced: [number, number, number, number, number][] = [
      // east offset, north offset of the centre from the wall's centroid, half length, half depth, height
      [-123, 36, 28, 18, 30], [-56, 34, 30, 20, 18], [0, 42, 22, 22, 13], [125, -65, 34, 24, 27],
    ];
    for (const [e, n, a, b, h] of traced) {
      const c = off(wc, e, n);
      const outline = superRing(c, a, b, Math.atan2(east[1], east[0]), 20, b === 22 ? 2.2 : 3.2);
      if (!claimed(sites, outline)) continue;
      lean(C, outline, h, { wall: 'white', glass: 'darkGlass', floor: 4.2, band: 0.45 });
    }
  }

  // ================================================================ named buildings with their own look
  const nx = ring(ID.NXTRA);
  if (nx) {
    // a data-centre block: blank grey cladding in bands, plant on the roof
    done.add(ID.NXTRA);
    const r = lean(C, nx, feat(ID.NXTRA)?.bh ?? 52.9, { wall: 'cladding', mode: 'none', coping: 'darkSteel' });
    for (const e of ringEdges(nx, 6)) for (let y = r.y0 + 6; y < r.top - 2; y += 7) M.wallQuad('darkConcrete', e, 0, e.len, y, y + 0.9, 0.06);
    plant(M, inset(nx, 2.5), r.top, { density: 0.7, kinds: ['chiller', 'chiller', 'tower'] });
  }
  const asp = ring(ID.ASPIRE);
  if (asp) { done.add(ID.ASPIRE); lean(C, asp, feat(ID.ASPIRE)?.bh ?? 22.3, { wall: 'white', glass: 'glassBlue', floor: 3.4, band: 0.5, lobby: 4.5 }); }

  // ================================================================ every other building the tiles leave to the model
  let n = 0;
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint' || x.k === 'roof')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    const h = f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : 6);
    const A = ringArea(f.ring), k = hashOf(f.id);
    if (f.k === 'roof') { lean(C, f.ring, Math.max(4, h), { wall: 'steel', roof: 'roofBlue', coping: null, mode: 'none' }); n++; continue; }
    if (h >= 9 && A >= 500) {
      const walls: MKey[] = ['offwhite', 'white', 'cladding', 'offwhite', 'concrete'];
      const glasses: MKey[] = ['darkGlass', 'glassBlue', 'darkGlass', 'glassGreen'];
      lean(C, f.ring, h, { wall: walls[k % walls.length], glass: glasses[(k >> 3) % glasses.length], floor: h > 30 ? 3.9 : 3.7, band: 0.4 + ((k >> 5) % 3) * 0.08,
        lobby: h > 20 ? 4.5 : 0, share: 0.38, plant: true });
    } else {
      lean(C, f.ring, h, { wall: k % 3 === 0 ? 'cladding' : 'offwhite', glass: 'darkGlass', floor: 3.5, mode: h < 6 ? 'none' : 'office', minEdge: 8, coping: A > 300 ? 'steel' : null });
    }
    n++;
  }

  // ================================================================ planting: palms along the spine and round the lake
  if (SA) {
    for (let u = SA.u0 + 40; u < SA.u1 - 40; u += 16) for (const v of [-6.5, 6.5]) {
      const p = SA.P(u, v);
      C.grove.palm(p[0], p[1], 8.5 + M.rand() * 2.5);
    }
  }
  if (lakePark?.ring) {
    const pts = ringEdges(lakePark.ring, 2);
    let s = 0;
    for (const e of pts) for (let u = 0; u < e.len; u += 4) { if ((s++ % 6) === 0) { const p = at(e, u, -3); C.grove.palm(p[0], p[1], 8 + M.rand() * 3); } }
  }

  C.build(group);
  notes.unshift(`SIPCOT IT Park, Siruseri: TCS Siruseri's six engineering blocks on their OSM outlines, each two banded wings under umbrella roofs with a butterfly canopy, lens-shaped cores and gold lattice spikes over the core zone, the 400 m steel spine with its side roofs, the briefing block and the 130 m TCS Signature Tower with its glazed head; Atos Syntel's oval blocks round open courts; and ${n} other buildings on their footprints at their 2.5D heights. The round pavilion, the white tent and four Syntel blocks are traced from 2026 imagery; facades, canopies, planting and the lit pattern are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== TCS parts

/** The spine's own frame: +u along the lens from tip to tip, v across (the lens's widest point near v = 0). */
function spineAxes(r: V2[]): Axes {
  let best = 0, a = 0, b = 0;
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const d = Math.hypot(r[i][0] - r[j][0], r[i][1] - r[j][1]);
    if (d > best) { best = d; a = i; b = j; }
  }
  return axes(r, Math.atan2(r[b][1] - r[a][1], r[b][0] - r[a][0]));
}

/** The lens's two edges (v) at u in the spine frame, or null outside it. */
function lensAt(SA: Axes, r: V2[], u: number): [number, number] | null {
  const local = r.map((p) => SA.U(p));
  const xs = crossings(local, 0, u);
  return xs.length >= 2 ? [xs[0], xs[xs.length - 1]] : null;
}

/** ridge height of the spine at u: 42 m at the middle falling to 22 m at the tips */
function ridgeAt(SA: Axes, u: number): number {
  const um = (SA.u0 + SA.u1) / 2, L2 = (SA.u1 - SA.u0) / 2;
  const t = Math.min(1, Math.abs(u - um) / L2);
  return 22 + 20 * (1 - t * t);
}

/**
 * The spine: a lens-shaped steel body whose section is a pointed (gothic) arch, roofed in grey sheeting over its middle
 * and open lattice at the tail ends, on arch portals of steel pipe every 24 m; a long water channel down its middle.
 */
function spine(C: Campus, r: V2[], SA: Axes) {
  const M = C.M;
  const K = 26, u0 = SA.u0 + 1, u1 = SA.u1 - 1;
  const prof = [-1, -0.6, -0.25, 0, 0.25, 0.6, 1];
  const sect = (u: number): V3[] | null => {
    const lv = lensAt(SA, r, u);
    if (!lv) return null;
    const vc = (lv[0] + lv[1]) / 2, w = Math.max(2, (lv[1] - lv[0]) / 2), H = ridgeAt(SA, u), E = H * 0.6;
    return prof.map((t) => {
      const p = SA.P(u, vc + t * w), g = M.g(p[0], p[1]);
      return [p[0], g + E + (H - E) * Math.pow(1 - Math.abs(t), 0.75), p[1]] as V3;
    });
  };
  const span = u1 - u0, tail = span * 0.09;
  let prev: V3[] | null = null;
  for (let k = 0; k <= K; k++) {
    const u = u0 + (span * k) / K;
    const s = sect(u);
    if (s && prev && u > u0 + tail && u - span / K < u1 - tail) {
      for (let i = 0; i + 1 < s.length; i++) {
        M.G.quad('cladding', prev[i], prev[i + 1], s[i + 1], s[i], [0, 1, 0]);
        M.G.quad('darkSteel', [prev[i][0], prev[i][1] - 0.5, prev[i][2]], [prev[i + 1][0], prev[i + 1][1] - 0.5, prev[i + 1][2]],
          [s[i + 1][0], s[i + 1][1] - 0.5, s[i + 1][2]], [s[i][0], s[i][1] - 0.5, s[i][2]], [0, -1, 0]);
      }
      // a skylight strip along the ridge (lit softly at night)
      M.G.quad('glass@0.35', [prev[2][0], prev[2][1] + 0.15, prev[2][2]], [prev[4][0], prev[4][1] + 0.15, prev[4][2]],
        [s[4][0], s[4][1] + 0.15, s[4][2]], [s[2][0], s[2][1] + 0.15, s[2][2]], [0, 1, 0]);
    }
    if (s) prev = s;
  }
  // the portals: arch ribs and legs every 24 m, the lattice chords along the ridge and the eaves (also over the tails)
  for (let u = u0 + 6; u < u1 - 4; u += 24) {
    const s = sect(u);
    if (!s) continue;
    for (let i = 0; i + 1 < s.length; i++) M.G.beam('white', [s[i][0], s[i][1] - 0.3, s[i][2]], [s[i + 1][0], s[i + 1][1] - 0.3, s[i + 1][2]], 0.7, 0.7);
    for (const i of [0, s.length - 1]) {
      const g = M.g(s[i][0], s[i][2]);
      M.G.beam('white', [s[i][0], g - 0.4, s[i][2]], [s[i][0], s[i][1], s[i][2]], 0.8, 0.8);
    }
  }
  for (const i of [0, 3, 6]) {
    const line: V3[] = [];
    for (let k = 0; k <= K; k++) { const s = sect(u0 + (span * k) / K); if (s) line.push(s[i]); }
    for (let k = 0; k + 1 < line.length; k++) M.G.beam('white', line[k], line[k + 1], 0.55, 0.55);
  }
  // the water street down the middle: a raised channel in a granite kerb (0.35 m), and its paving
  const ch: V2[] = [SA.P(u0 + tail + 10, -2.2), SA.P(u1 - tail - 10, -2.2), SA.P(u1 - tail - 10, 2.2), SA.P(u0 + tail + 10, 2.2)];
  const g = M.g(SA.c[0], SA.c[1]);
  M.G.walls('granite', inset(ch, -0.5), g - 0.6, g + 0.38);
  M.G.cap('granite', inset(ch, -0.5), g + 0.38, 1);
  M.G.cap('water', ch, g + 0.42, 1);
}

/**
 * A side roof between two blocks: a mono-pitch plane on each side of the spine, from the spine's eave down to the
 * block faces, on slender columns.
 */
function sideRoof(C: Campus, r: V2[], SA: Axes, spineR: V2[]) {
  const M = C.M;
  const local = r.map((p) => SA.U(p));
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (const [u, v] of local) { a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
  const um = (a0 + a1) / 2;
  const lv = lensAt(SA, spineR, um) ?? [-6, 6];
  const E = ridgeAt(SA, um) * 0.6, yOut = 19.5;
  const g = M.g(SA.P(um, 0)[0], SA.P(um, 0)[1]);
  for (const side of [-1, 1]) {
    const vIn = side < 0 ? lv[0] + 1.5 : lv[1] - 1.5, vOut = side < 0 ? b0 : b1;
    if (Math.abs(vOut - vIn) < 4) continue;
    const quad: V2[] = [SA.P(a0 + 0.5, vIn), SA.P(a1 - 0.5, vIn), SA.P(a1 - 0.5, vOut), SA.P(a0 + 0.5, vOut)];
    sheet(C, quad, (p) => {
      const v = SA.U(p)[1], t = Math.min(1, Math.max(0, (v - vIn) / (vOut - vIn)));
      return g + E * 0.95 + (yOut - E * 0.95) * t;
    }, { top: 'cladding', under: 'darkSteel', edge: 'white', t: 0.6 });
    // columns along the outer edge
    const post = M.unit('box', 'white');
    for (let u = a0 + 4; u < a1 - 2; u += 12) {
      const p = SA.P(u, vOut - side * 2);
      M.put(post, p[0], M.g(p[0], p[1]) - 0.3, p[1], 0, 0.6, g + yOut - M.g(p[0], p[1]), 0.6);
    }
  }
}

/**
 * An engineering block: two wings (five or seven storeys) of silver-white bands with glass balustrades over blue-grey
 * glass, each under a tilted umbrella roof rising outwards; between them the core zone with a lens-shaped core at each
 * end, bridges, and a V-shaped butterfly canopy with a gold lattice spike over each core.
 */
function engineeringBlock(C: Campus, r: V2[], storeys: number, SA: Axes | null, spineR: V2[] | null) {
  const M = C.M;
  const ax = axes(r, SA ? SA.ang : undefined);
  const st = seat(M, r), y0 = st.y, base = st.lo - 1.5;
  const roof = y0 + GF + (storeys - 1) * FL;
  const g = 14;
  // the side facing the spine (v of the spine's centre in this block's frame)
  const sv = SA && spineR ? Math.sign(ax.U(SA.c)[1]) || 1 : 1;
  const vIn = sv > 0 ? ax.v1 : ax.v0, vOut = sv > 0 ? ax.v0 : ax.v1;
  for (const s of [-1, 1]) {
    const wing = s < 0 ? ax.cut(ax.u0 - 1, -g, ax.v0 - 1, ax.v1 + 1) : ax.cut(g, ax.u1 + 1, ax.v0 - 1, ax.v1 + 1);
    if (wing.length < 3) continue;
    M.G.walls('glassBlue', wing, base, roof + 1.0);
    M.G.cap('concrete', wing, roof + 1.0, 1);
    for (const e of ringEdges(wing, 3)) {
      M.wallQuad(warm('darkGlass'), e, 0.5, e.len - 0.5, y0 + 0.3, y0 + GF - 1.2, 0.05);
      bandFace(C, e, y0 + GF, roof, tcsBand);
    }
    // the umbrella: overhanging 3 m, 3 m over the roof at the core gap, rising 6 m to the wing's outer end
    const um = inset(wing, -3);
    const uMax = s < 0 ? ax.u0 - 3 : ax.u1 + 3;
    sheet(C, um, (p) => {
      const u = ax.U(p)[0], t = Math.min(1, Math.max(0, (u - s * g) / (uMax - s * g)));
      return roof + 3.5 + 6 * t;
    }, { top: 'cladding', under: 'darkSteel', edge: 'steel', t: 0.7 });
    // struts from the roof to the umbrella
    const strut = M.unit('box', 'steel');
    for (const e of ringEdges(inset(wing, 2), 12)) for (let u = 4; u < e.len - 2; u += 14) {
      const p = at(e, u), t = Math.min(1, Math.max(0, (ax.U(p)[0] - s * g) / (uMax - s * g)));
      M.put(strut, p[0], roof + 1.0, p[1], 0, 0.35, 2.5 + 6 * t, 0.35);
    }
  }
  // the core zone: lens-shaped cores at the spine side and the outer side, bridges to both wings
  const coreTop = roof + 3.0;
  const cores: V2[] = [];
  for (const [v, k] of [[vIn - sv * 7, 0], [vOut + sv * 7, 1]] as [number, number][]) {
    const c = ax.P(0, v);
    cores.push(c);
    const lr = lens(ax.P(0, v - 7), ax.P(0, v + 7), 9, 5);
    M.G.walls('steel', lr, base, coreTop);
    M.G.cap('darkSteel', lr, coreTop, 1);
    for (const e of ringEdges(lr, 1)) for (let y = y0 + GF; y < coreTop - 1; y += FL) M.wallQuad('darkSteel', e, 0, e.len, y, y + 0.25, 0.04);
    // bridges to the wings at two levels
    for (const s of [-1, 1]) for (const lvl of [1, storeys - 2]) {
      const y = y0 + GF + (lvl - 1) * FL;
      skybridge(C, ax.P(s * 4.5, v), ax.P(s * (g + 0.5), v), y, { w: 3.6, h: 3.2, glass: 'glass', frame: 'steel', slab: 'white' });
    }
    void k;
  }
  // the butterfly canopy over the core zone: two lens-shaped blades meeting in a valley along the block's middle
  const vA = Math.min(ax.v0, ax.v1) - 5, vB = Math.max(ax.v0, ax.v1) + 5, hw = g + 7;
  const yv = roof + 4.5;
  for (const s of [-1, 1]) {
    const blade: V2[] = [];
    const n = 8;
    for (let i = 0; i <= n; i++) { const v = vA + ((vB - vA) * i) / n; blade.push(ax.P(0, v)); }
    for (let i = n; i >= 0; i--) {
      const v = vA + ((vB - vA) * i) / n, t = (v - vA) / (vB - vA);
      blade.push(ax.P(s * (3 + (hw - 3) * Math.sin(Math.PI * t)), v));
    }
    sheet(C, blade, (p) => yv + 8.5 * Math.min(1, Math.abs(ax.U(p)[0]) / hw), { top: 'cladding', under: 'darkSteel', edge: 'gold', t: 0.5 });
    // the lattice ribs under each blade
    for (let i = 1; i < 8; i++) {
      const v = vA + ((vB - vA) * i) / 8, t = (v - vA) / (vB - vA), w = 3 + (hw - 3) * Math.sin(Math.PI * t);
      const a = ax.P(0, v), b = ax.P(s * w, v);
      M.G.beam('gold', [a[0], yv - 0.6, a[1]], [b[0], yv + 8.5 * (w / hw) - 0.6, b[1]], 0.3, 0.5);
    }
  }
  // gold lattice spikes from the valley over each core
  for (const c of cores) {
    M.G.post('gold', c[0], c[1], yv - 0.5, yv + 19, 1.5, 0.06, 4);
    for (const f of [0.25, 0.5]) M.G.post('gold', c[0], c[1], yv + 19 * f - 0.15, yv + 19 * f + 0.15, 1.5 * (1 - f) + 0.25, 1.5 * (1 - f) + 0.25, 4);
  }
}

/**
 * The briefing block: four storeys of blue glass and white bands on the fan-shaped outline, under two great tilted
 * roofs (the west and east wings, rising outwards), white angular planes round the tower's foot.
 */
function briefing(C: Campus, r: V2[], SA: Axes | null, h: number) {
  const M = C.M;
  const st = seat(M, r), y0 = st.y, body = y0 + Math.min(22, h - 10);
  M.G.walls('glassBlue', r, st.lo - 1.5, body);
  M.G.cap('concrete', r, body, 1);
  for (const e of ringEdges(r, 4)) {
    M.wallQuad(warm('darkGlass'), e, 0.4, e.len - 0.4, y0 + 0.3, y0 + 5.5, 0.05);
    bandFace(C, e, y0 + 6, body - 0.6, { ...tcsBand, floor: 5.2, rail: null });
  }
  const ax = axes(r, SA ? SA.ang + Math.PI / 2 : undefined);
  for (const s of [-1, 1]) {
    const half = s < 0 ? ax.cut(ax.u0 - 4, -6, ax.v0 - 4, ax.v1 + 4) : ax.cut(6, ax.u1 + 4, ax.v0 - 4, ax.v1 + 4);
    if (half.length < 3) continue;
    const top = inset(half, -2.5), uMax = s < 0 ? ax.u0 - 4 : ax.u1 + 4;
    sheet(C, top, (p) => {
      const t = Math.min(1, Math.max(0, (ax.U(p)[0] - s * 6) / (uMax - s * 6)));
      return body + 3 + (h - body - 1) * t;
    }, { top: 'cladding', under: 'darkSteel', edge: 'white', t: 0.7 });
    // leaning white struts under the outer edge (the photograph)
    for (const v of [ax.v0 + 6, (ax.v0 + ax.v1) / 2, ax.v1 - 6]) {
      const foot = ax.P(s * (Math.abs(uMax) - 10), v), headP = ax.P(uMax * 0.92, v), gy = M.g(foot[0], foot[1]);
      M.G.beam('white', [foot[0], gy, foot[1]], [headP[0], body + 3 + (h - body - 1) * 0.92 - 0.6, headP[1]], 0.6, 0.6);
    }
  }
  // the white folded plate over the middle of the fan, its ridge rising towards the tower's foot (the white head of the
  // block seen from above)
  for (const s of [-1, 1]) {
    const plate: V2[] = [ax.P(0, ax.v0 + 3), ax.P(s * 8, ax.v0 + 6), ax.P(s * 8, ax.v1 - 6), ax.P(0, ax.v1 - 3)];
    sheet(C, plate, (p) => {
      const [u, v] = ax.U(p), t = (v - ax.v0) / Math.max(1, ax.v1 - ax.v0);
      return body + 3 + (6 + 6 * t) * (1 - Math.min(1, Math.abs(u) / 8));
    }, { top: 'white', under: 'offwhite', edge: 'white', t: 0.5 });
  }
}

/**
 * The TCS Signature Tower: a slender shaft of blue glass and silver strips to about 100 m, a bowl-shaped glazed head pod
 * cantilevered towards the spine, and the curved roof blade over it; 130 m to the top (published), aviation lights.
 */
function signatureTower(C: Campus, c: V2, SA: Axes | null) {
  const M = C.M;
  const g = M.g(c[0], c[1]);
  const along: V2 = SA ? [SA.ca, SA.sa] : [1, 0];
  // the shaft: a lens 17 m by 10 m along the spine, to 100 m
  const shaft = lens([c[0] - along[0] * 8.5, c[1] - along[1] * 8.5], [c[0] + along[0] * 8.5, c[1] + along[1] * 8.5], 10, 5);
  const top = g + 100;
  M.G.walls('glassBlue', shaft, g - 1.5, top);
  M.G.cap('darkSteel', shaft, top, 1);
  for (const e of ringEdges(shaft, 1)) {
    // floor lines and a lit share of floors at night
    for (let y = g + 8; y < top - 2; y += 3.9) {
      M.wallQuad(M.rand() < 0.35 ? warm('glassBlue') : 'steel', e, 0, e.len, y, y + (M.rand() < 0.35 ? 1.6 : 0.3), 0.05);
    }
  }
  // silver fins on the two pointed ends, full height
  for (const s of [-1, 1]) {
    const p: V2 = [c[0] + along[0] * s * 8.8, c[1] + along[1] * s * 8.8];
    M.G.box('steel', p[0], (g + top) / 2, p[1], 1.2, top - g, 1.2, -Math.atan2(along[1], along[0]));
  }
  // the head pod: a glazed bowl offset towards the spine, 99 to 121 m
  const pc: V2 = [c[0] + along[0] * 3, c[1] + along[1] * 3];
  lathe(C, warm('glassBlue'), pc, [[4.5, top - 2], [9.5, top + 3], [13, top + 9], [14, top + 14], [12.6, top + 18.5], [10, top + 20.5]], 24);
  for (const y of [top + 5, top + 10, top + 15]) M.G.post('steel', pc[0], pc[1], y, y + 0.35, y < top + 8 ? 11.6 : 13.8, y < top + 8 ? 11.6 : 13.8, 24, true);
  M.G.post('darkSteel', pc[0], pc[1], top + 20.3, top + 20.7, 10, 10, 24);
  // the roof blade: a curved plate 46 m long over the pod, its ends rising (lit softly at night)
  const blade = lens([pc[0] - along[0] * 21, pc[1] - along[1] * 21], [pc[0] + along[0] * 21, pc[1] + along[1] * 21], 17, 8);
  sheet(C, blade, (p) => {
    const d = (p[0] - pc[0]) * along[0] + (p[1] - pc[1]) * along[1];
    return top + 25 + 0.006 * d * d;
  }, { top: 'steel@0.35', under: 'darkSteel', edge: 'white@0.5', t: 0.9 });
  // a short mast to 130 m
  M.G.post('steel', pc[0], pc[1], top + 25, g + 130, 0.4, 0.12, 6);
  aviation(M, pc[0], g + 129.2, pc[1]);
  for (const s of [-1, 1]) aviation(M, pc[0] + along[0] * s * 20, top + 25 + 0.006 * 20 * 20, pc[1] + along[1] * s * 20);
}

/** The round glazed pavilion west of the briefing block (traced): a drum of glass bands under a shallow glass dome. */
function pavilion(C: Campus, c: V2, r: number, h: number) {
  const M = C.M;
  const ring = circle(c, r, 18);
  const st = seat(M, ring), y0 = st.y, top = y0 + h;
  M.G.walls('glassBlue', ring, st.lo - 1.5, top);
  for (const e of ringEdges(ring, 1)) bandFace(C, e, y0 + 5, top - 1, { floor: 4.6, spandrel: 'white', glass: 'glassBlue', band: 1.0, share: 0.45, proud: 0.3 });
  M.G.post('white', c[0], c[1], top - 0.2, top + 1.2, r + 0.8, r + 0.8, 18);
  lathe(C, 'glass@0.4', c, [[r, top + 1.2], [r * 0.8, top + 3.6], [r * 0.45, top + 5.0], [0.01, top + 5.6]], 18);
}

/** The white tensile canopy east of the briefing block (traced): three peaked membrane bays on a ring of masts. */
function tent(C: Campus, c: V2) {
  const M = C.M;
  const g = M.g(c[0], c[1]);
  for (const [dx, dz, R] of [[-20, 4, 17], [0, -4, 19], [20, 4, 17]] as number[][]) {
    const p: V2 = [c[0] + dx, c[1] + dz];
    M.G.post('membrane@0.3', p[0], p[1], g + 4.2, g + 10.8, R, 0.6, 12, true);
    M.G.post('steel', p[0], p[1], g - 0.3, g + 11.6, 0.25, 0.18, 6);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const q: V2 = [p[0] + Math.cos(a) * (R - 0.5), p[1] + Math.sin(a) * (R - 0.5)];
      M.G.post('steel', q[0], q[1], M.g(q[0], q[1]) - 0.3, g + 4.4, 0.14, 0.14, 5);
    }
  }
}

/** A stable small hash of an id (picks facade variants). */
function hashOf(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

void edgeOf; void litKey; void ({} as Edge);
