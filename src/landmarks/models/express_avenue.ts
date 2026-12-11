// Express Avenue, Whites Road, Royapettah: Chennai's first big mall (inaugurated 2010, about 1.75 million sq ft
// built on an 8-acre part of the old Indian Express estate), with the 8-screen Escape multiplex on the top floor,
// six tensile-fabric atria with glass centres, a three-level basement car park and an office block.
//
// MAPPED: the footprint is OSM way w154030370 (the whole mall building, including the office block at its north-east
// corner); the record's ground and frame (+x east along Whites Road, +z south towards it). The E Hotel at the west
// end (w365349190, 64.5 m) is a separate tile building and is not drawn here.
// MEASURED: Google Open Buildings 2.5D gives 27.8 m as the 80th-percentile roof height of the footprint, which the
// mall roof (24 m, parapet to 26.2 m) with the higher cinema boxes and the office block reproduces.
// ILLUSTRATED (from photographs and the Esri satellite view): the four retail floors behind the long glass frontage
// on Whites Road (blue-grey glass bays between red granite piers under a rose sandstone parapet band, on a granite
// plinth with steps); the main entrance with its three white tensile "trumpet" canopies and the red EA and EXPRESS
// AVENUE letters; the curved glass corner and the tensile sail at the south-east entrance; the office block (about
// 13 floors, glass and red granite at the base, cream with punched windows above, the red EA letters near the top);
// the cinema boxes along the north side; the oval tensile atrium with its glass oculus, the round atrium at the west
// end, the small tensile skylights and the two membrane vaults on the roof; rooftop plant; the red and blue LED lines
// of the facade at night; the drop-off, banner poles and palms in the forecourt.
// Sources: Wikipedia "Express Avenue" (opening 2010, areas, six tensile atria, Escape 8 screens, three-level basement
// parking for about 1,500 to 2,000 cars, offices); expressavenue.in facade photographs (day and night); JLL listing
// photograph of the office tower; Esri World Imagery for the roof layout; Google 2.5D for the height.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type Facade, type V2, at, clip, ellipse, facade, funnel, inset, ledLine, mass, membrane, plant, rect,
  ringEdges, screen, sign, skylight, subEdge, textWidth, uplights, vault, warm,
} from './_modern';

const ROOF = 24.0, PARAPET = 2.2, PLINTH = 1.2;
const STONE = 'pinkStone', GRANITE = 'brick';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2010);
  const ring = kit.feature(lm, 'w154030370')?.ring ?? kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Express Avenue footprint missing.' };
  const edges = ringEdges(ring, 0.5);
  // the long Whites Road frontage (faces +z), the north side, the office block corner
  const front = edges.filter((e) => e.n[1] > 0.95 && e.len > 60).sort((a, b) => b.len - a.len)[0];
  const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
  const xE = Math.max(...xs), zN = Math.min(...zs), zS = Math.max(...zs);

  // ---------------------------------------------------------------- the mall body
  // body walls in the rose sandstone, the roof, the tall parapet band
  const glassBay: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.85, mode: 'retail', floor: 5.6, bay: 4.4, mullion: 1.45, frame: 'steel', band: 0.55, spandrel: 'steel' };
  mass(M, ring, PLINTH, ROOF, { body: STONE, parapet: PARAPET, roof: 'concrete', coping: 'offwhite', facade: null });

  // Whites Road frontage: glass bays between red granite piers, the entrance block in sandstone
  const entC = front ? clampU(front, -10 - front.a[0]) : 0; // the entrance block is centred near x = -10
  if (front) {
    const pierW = 2.4, bayW = 8.8, mod = pierW + bayW;
    const entHalf = 15;
    const runs: [number, number][] = [[3, entC - entHalf - 1], [entC + entHalf + 1, front.len - 3]];
    for (const [r0, r1] of runs) {
      const n = Math.floor((r1 - r0 - pierW) / mod);
      const w = (r1 - r0 - pierW) / Math.max(1, n);
      for (let k = 0; k < n; k++) {
        const u0 = r0 + pierW + k * w, u1 = u0 + w - pierW;
        facade(M, subEdge(front, u0, u1), PLINTH + 0.3, ROOF - 1.0, glassBay);
      }
      for (let k = 0; k <= n; k++) {
        const u = r0 + k * w + pierW / 2;
        M.wallBox(GRANITE, front, u - pierW / 2, u + pierW / 2, PLINTH - 0.2, ROOF + 0.6, 0.45);
        // blue LED strips on the pier faces (lit at night)
        const p = at(front, u, 0.5);
        ledLine(M, [p[0], PLINTH + 0.5, p[1]], [p[0], ROOF + 0.3, p[1]], 'paintBlue@1.1', 0.3);
      }
    }
    // red LED lines along the parapet top and over the plinth
    const a = at(front, 0, 0.35), b = at(front, front.len, 0.35);
    ledLine(M, [a[0], ROOF + PARAPET - 0.25, a[1]], [b[0], ROOF + PARAPET - 0.25, b[1]], 'red@1.1', 0.32);
    ledLine(M, [a[0], ROOF - 0.6, a[1]], [b[0], ROOF - 0.6, b[1]], 'red@1.1', 0.26);
    entrance(M, front, entC);
    // the granite plinth terrace and its steps along the whole frontage
    plinthSteps(M, front);
    uplights(M, front, 4, front.len - 4, 0, 11.2);
  }

  // the other faces: ribbon glazing on the upper floors of the east and west ends, a plain north side with doors
  for (const e of edges) {
    if (e === front || e.len < 3) continue;
    const isCorner = e.a[0] > xE - 25 && e.a[1] > zN + 25 && e.b[0] > xE - 25; // the curved south-east corner
    if (isCorner) continue;
    if (e.n[1] < -0.9) {
      // north side: service doors and a few strip windows
      facade(M, e, PLINTH + 7, PLINTH + 9, { kind: 'ribbon', wall: STONE, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.3, floor: 2, band: 0.6, bay: 6 });
      for (let u = 8; u < e.len - 8; u += 26) M.wallQuad('darkSteel', e, u, u + 6, 0, 4.5, 0.05);
    } else if (Math.abs(e.n[0]) > 0.9 && e.len > 12) {
      facade(M, e, PLINTH + 0.3, ROOF - 1, { ...glassBay, share: 0.7, bay: 5.5 });
    }
  }

  // ---------------------------------------------------------------- the curved glass corner at the south-east
  const corner = edges.filter((e) => e.a[0] > xE - 22 && e.b[0] > xE - 22 && Math.min(e.a[1], e.b[1]) > zN + 20 && Math.max(e.a[1], e.b[1]) < zS - 25);
  for (const e of corner) facade(M, e, PLINTH, ROOF, { ...glassBay, share: 0.9, bay: 3.2, mullion: 1.3, band: 0.8 });
  if (corner.length) {
    // the white tensile sail over the corner entrance and drop-off
    const mid = corner[Math.floor(corner.length / 2)];
    const p = at(mid, mid.len / 2, 9);
    funnel(M, p[0], 11.5, p[1], 15, 12, 4.2, Math.atan2(mid.t[1], mid.t[0]), { mat: 'membrane', frame: 'white' });
    for (const s of [-1, 1]) {
      const q = at(mid, mid.len / 2 + s * 7.5, 15.5);
      M.G.post('white', q[0], q[1], -0.3, 12.2, 0.25, 0.2, 8);
    }
  }

  // ---------------------------------------------------------------- the office block at the north-east corner
  const office = clip(clip(ring, 0, 50, true), 1, -13.5, false);
  if (office.length >= 3) officeBlock(M, office, zN, xE);

  // ---------------------------------------------------------------- the cinema boxes (Escape) along the north side
  const cinema = clip(clip(clip(ring, 0, -76, true), 0, 47, false), 1, -17.5, false);
  if (cinema.length >= 3) {
    const xs0 = [-76, -45, -14, 17, 47];
    for (let k = 0; k + 1 < xs0.length; k++) {
      const r = clip(clip(cinema, 0, xs0[k] + 0.6, true), 0, xs0[k + 1] - 0.6, false);
      if (r.length < 3) continue;
      const top = ROOF + 6.5 + (k % 2) * 1.2;
      mass(M, inset(r, 0.8), ROOF, top, { body: STONE, parapet: 0.6, roof: 'steel', coping: 'offwhite', base: ROOF - 0.5, facade: null });
    }
  }

  // ---------------------------------------------------------------- the roof: atria, skylights, vaults, plant
  const yR = ROOF + 0.05;
  // the main oval atrium: tensile fabric round a glass oculus (Wikipedia: "the centre of each atrium is glass")
  const ov = ellipse([-12, -15], 25, 15, 28);
  const oi = ellipse([-12, -15], 9, 5.5, 28);
  M.G.walls(STONE, ov, ROOF, ROOF + 1.2);
  membrane(M, ov, ROOF + 1.2, oi, ROOF + 7.5, { masts: 14, sag: 0.6 });
  // the round atrium near the west end
  const rc: V2 = [-99, -12];
  M.G.walls(STONE, ellipse(rc, 10, 10, 18), ROOF, ROOF + 1.0);
  membrane(M, ellipse(rc, 10, 10, 18), ROOF + 1.0, ellipse(rc, 3, 3, 18), ROOF + 5.5, { masts: 8, sag: 0.4 });
  // two rows of small peaked tensile skylights over the side atria
  for (const [x0, x1] of [[-84, -42], [16, 60]]) {
    const n = 4, w = (x1 - x0) / n;
    for (let k = 0; k < n; k++) skylight(M, rect(x0 + k * w + 0.8, -18.8, x0 + (k + 1) * w - 0.8, -9.8), yR, { kind: 'pyramid', glass: 'membrane', frame: 'white', kerb: 0.5, rise: 2.6 });
  }
  // the two white membrane vaults over the food court and the play zone
  vault(M, [[-62, 13.5], [-38, 13.5]], 20, ROOF + 0.8, 5.5, { mat: 'membrane', rib: 'white', ribStep: 3, kerb: STONE });
  vault(M, [[33.5, 2.5], [33.5, 22.5]], 14, ROOF + 0.8, 4.2, { mat: 'membrane', rib: 'white', ribStep: 3, kerb: STONE });
  // plant: chillers west of the main atrium, cooling towers south of it, more round the vaults
  plant(M, rect(-86, -6, -50, 11), yR, { density: 0.75, kinds: ['chiller', 'chiller', 'ahu'], angle: 0 });
  plant(M, rect(-31, 3, -4, 28), yR, { density: 0.8, kinds: ['tower', 'tower', 'ahu'], angle: 0 });
  plant(M, rect(-30, 28, 26, 38), yR, { density: 0.35, kinds: ['ahu'], angle: 0 });
  plant(M, rect(45, -12, 86, 30), yR, { density: 0.35, kinds: ['ahu', 'chiller', 'tank'], angle: 0 });

  // ---------------------------------------------------------------- the forecourt: drop-off, banners, palms
  const grove = new Grove(kit, lm, 21);
  if (front) {
    // banner poles in the paved forecourt, alternating red and blue (as in the photographs)
    for (let u = 12, k = 0; u < front.len - 10; u += 14, k++) {
      if (Math.abs(u - entC) < 22) continue;
      const p = at(front, u, 9.5);
      M.G.post('darkSteel', p[0], p[1], -0.3, 6.5, 0.07, 0.06, 5);
      M.G.box(k % 2 ? 'boxBlue' : 'red', p[0] + front.t[0] * 0.45, 4.9, p[1] + front.t[1] * 0.45, 0.8, 2.2, 0.06, -Math.atan2(front.t[1], front.t[0]));
    }
    // palms and frangipani in the planters along the frontage
    for (let u = 20; u < front.len - 10; u += 22) {
      if (Math.abs(u - entC) < 20) continue;
      const p = at(front, u + 5.6, 5.2);
      grove.palm(p[0], p[1], 7.5 + M.rand() * 2);
    }
    // the drop-off in front of the main entrance: a few cars and autorickshaws waiting
    for (let k = 0; k < 5; k++) {
      const p = at(front, entC - 14 + k * 6.5, 11.5);
      if (k % 2) M.fleet.car('auto', p[0], 0, p[1], front.t[0], front.t[1]);
      else M.fleet.car('car', p[0], 0, p[1], front.t[0], front.t[1], (['busWhite', 'steel', 'black'] as const)[k % 3]);
    }
  }
  grove.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w154030370 and the roof height from Google 2.5D (27.8 m, 80th percentile); the floors, the '
      + 'glass frontage, entrances, office block, cinema boxes and roof atria are illustrated from photographs and the satellite view.',
  };
}

/** u along an edge for a model-frame x offset from its start (clamped to the edge). */
function clampU(e: Edge, dx: number): number {
  const u = dx / (e.t[0] || 1);
  return Math.max(20, Math.min(e.len - 20, u));
}

/** The main entrance on Whites Road: sandstone block, recessed glass lobby, three tensile trumpets, the EA letters. */
function entrance(M: Modern, e: Edge, uc: number) {
  const half = 15;
  // the entrance block stands a little proud of the frontage and rises above the parapet
  M.wallBox(STONE, e, uc - half, uc + half, PLINTH - 0.3, ROOF + PARAPET + 1.6, 0.9);
  const off = 0.95;
  // the recessed glass lobby: dark glass between grey columns, lit at night
  M.wallQuad(warm('darkGlass'), e, uc - 11.5, uc + 11.5, PLINTH, PLINTH + 8.2, off);
  for (const du of [-11.5, -5.8, 5.8, 11.5]) M.wallBox('darkGranite', e, uc + du - 0.6, uc + du + 0.6, PLINTH, PLINTH + 8.4, 1.4, off - 0.4);
  // the glass box beside the lobby (the east side of the entrance) with its white panel grid
  M.wallQuad('glass@0.5', e, uc + 12.5, uc + 14.5, PLINTH, PLINTH + 12, off + 0.02);
  // a strip of windows high in the sandstone, as in the photographs
  M.wallQuad('glassBlue', e, uc + 8.5, uc + 12.5, ROOF - 6.5, ROOF - 3.5, off + 0.02);
  // three white tensile trumpets on struts off the wall, with the steel frame between them
  const yTop = PLINTH + 10.4, d = 7.2;
  const ang = Math.atan2(e.t[1], e.t[0]);
  for (const k of [-1, 0, 1]) {
    const p = at(e, uc + k * 9.6, off + d / 2 + 0.3);
    funnel(M, p[0], yTop, p[1], 9.4, d, 3.6, ang, { mat: 'membrane', frame: 'white', seg: 4 });
    for (const s of [-1, 1]) {
      const q = at(e, uc + k * 9.6 + s * 3.8, off + d);
      const w = at(e, uc + k * 9.6 + s * 2.2, off);
      M.G.beam('steel', [w[0], yTop - 4.8, w[1]], [q[0], yTop, q[1]], 0.16, 0.16);
    }
  }
  // the name: the red EA monogram letters and EXPRESS AVENUE beneath, on the sandstone above the canopies
  const pSign = at(e, uc, off);
  sign(M, 'EA', { at: pSign, y: ROOF - 2.2, n: e.n, h: 4.6, depth: 0.35, mat: 'red@0.9', spacing: 1.6 });
  sign(M, 'EXPRESS AVENUE', { at: pSign, y: ROOF - 3.6, n: e.n, h: 0.95, depth: 0.18, mat: 'red@0.9', maxW: textWidth('EA', 4.6, 1.6) * 1.15 });
  // granite steps up to the lobby
  for (let s = 0; s < 4; s++) {
    const a = at(e, uc - 13, off + 0.2 + 4.8 - s * 1.1), b = at(e, uc + 13, off + 0.2 + 4.8 - s * 1.1);
    M.G.beam('granite', [a[0], -0.3 + (s + 1) * 0.3 - 0.35, a[1]], [b[0], -0.3 + (s + 1) * 0.3 - 0.35, b[1]], 1.1, 0.7);
  }
  // a big LED screen on the frontage just west of the entrance block
  screen(M, e, uc - half - 12, PLINTH + 9.5, 7.5, 5.2, { mat: 'paintBlue@0.8' });
}

/** The granite plinth terrace in front of the frontage, with steps down to the forecourt. */
function plinthSteps(M: Modern, e: Edge) {
  const a = at(e, 0, 0), b = at(e, e.len, 0);
  const out = (p: V2, d: number): V2 => [p[0] + e.n[0] * d, p[1] + e.n[1] * d];
  // terrace 3.4 m deep at the floor level, three steps down
  M.G.prism('granite', [out(a, 0), out(b, 0), out(b, 3.4), out(a, 3.4)], -1.2, PLINTH, 'granite');
  for (let s = 0; s < 3; s++) {
    const d0 = 3.4 + s * 0.45, y = PLINTH - (s + 1) * 0.3;
    M.G.prism('granite', [out(a, d0), out(b, d0), out(b, d0 + 0.45), out(a, d0 + 0.45)], -1.2, y, 'darkGranite');
  }
}

/** The office block: glass and red granite at the base, cream with punched windows above, the EA letters on top. */
function officeBlock(M: Modern, r: V2[], zN: number, xE: number) {
  const top = 49.6, base = ROOF;
  const cream = 'cream';
  mass(M, r, 0, top, { body: cream, parapet: 1.4, roof: 'concrete', coping: 'offwhite', facade: null });
  const punched: Facade = { kind: 'punched', wall: cream, glass: 'glassBlue', lit: warm('glassBlue'), share: 0.42, mode: 'office', floor: 3.75, bay: 3.0, win: [2.1, 2.1], sillH: 0.8 };
  const glassBase: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: 4.2, bay: 4.2, mullion: 1.4, frame: 'steel', band: 0.5, spandrel: 'steel' };
  for (const e of ringEdges(r, 2)) {
    const outer = (e.n[1] < -0.9 && Math.abs(e.a[1] - zN) < 3) || (e.n[0] > 0.9 && Math.abs(e.a[0] - xE) < 3);
    if (outer) {
      // street faces: three floors of glass between red granite piers, then the punched cream tower
      facade(M, e, PLINTH, 14.0, glassBase);
      for (let u = 0; u <= e.len; u += e.len / Math.max(1, Math.round(e.len / 10))) M.wallBox(GRANITE, e, Math.max(0, u - 1.1), Math.min(e.len, u + 1.1), 0, 15.2, 0.4);
      facade(M, e, 15.2, top - 0.6, punched);
    } else {
      // the faces that rise out of the mall roof
      facade(M, e, base + 0.8, top - 0.6, punched);
    }
  }
  // a glazed slot up the south-west corner and the lift core and plant on the roof
  const es = ringEdges(r, 2);
  const south = es.filter((e) => e.n[1] > 0.9).sort((a, b) => b.len - a.len)[0];
  if (south) {
    M.wallQuad('glassBlue@0.4', south, 1.0, 4.5, base + 0.8, top - 0.4, 0.07);
    // the red EA letters high on the tower's south face (they light up at night)
    sign(M, 'EA', { at: at(south, south.len * 0.32, 0.06), y: top - 5.2, n: south.n, h: 3.4, depth: 0.3, mat: 'red@0.9', spacing: 1.6 });
  }
  const c: V2 = [(Math.min(...r.map((p) => p[0])) + Math.max(...r.map((p) => p[0]))) / 2, (Math.min(...r.map((p) => p[1])) + Math.max(...r.map((p) => p[1]))) / 2];
  M.G.box('concrete', c[0], top + 2.2, c[1], 9, 4.4, 6);
  plant(M, inset(r, 3), top, { density: 0.35, kinds: ['ahu', 'chiller'], avoid: [[c, 7]] });
}
