// Rajiv School of Excellence Matriculation and Higher Secondary School, 5/516-B Sakthi Sairam Street, Ganapathi Nagar,
// Alapakkam, Chennai 600116. Founded in 1995 by Mr. Ramamurthy and Mrs. V. Geeta with 54 pupils (KG to V); KG to XII today.
//
// WHERE IT IS. OSM has the school only as a point (n5992069281), and that point sits at the Arcot Road and Alapakkam Main
// Road junction, about 1.1 km south-east of the campus. The school's DIGIPIN on Mappls (4T3-9MT-PJL9, decoded to
// 13.048094 N, 80.159754 E) falls on a courtyard block in Ganapathy Nagar, and Esri imagery there shows the school plan
// (a three-sided block round a sand assembly yard, a blue stage canopy, a walled sand ground across the lane). The record
// ring is that compound and the ground, traced on Esri World Imagery (ring_ll). OSM maps the block as w354305320, about
// 4.5 m south-east of the imagery; Google's 2.5D raster agrees with the imagery to about 1 m, so the trace wins.
//
// TRACED (Esri World Imagery, zoom 19, checked against the Google Open Buildings 2.5D 2023 raster): every wing, the stage
// canopy, the blue shed, the two stair headrooms, the cream end bays, the yard trees, the parking strip, the lane, the
// ground across the lane. The plan below is in metres east (x) and south (z) of the compound's north-west corner, the
// same trace as the record's ring_ll, and is placed on the record at build time (its NW corner and the compass).
//
// HEIGHTS. Google 2.5D (80th percentile per traced wing): south wing 9.0 m (95th 9.5), north wing 7.5, west wing 7.5,
// stage canopy 7.0, blue shed under 2.5. The school's own photos (rajivschool.in, Infrastructure gallery) show every wing
// as ground plus two floors with open corridors on the yard side, so all wings are built with three 3.0 m storeys on a
// 0.45 m plinth (roof 9.45 m, parapet 10.25 m). That matches the south wing; 2.5D reads the north and west wings 1.5 to
// 2 m low, which is not possible for three storeys.
//
// FROM PHOTOS (rajivschool.in Infrastructure gallery, photos 1 to 9): salmon pink walls with cream slab bands, the yard
// corridors with pink parapets on square columns, the stage with pink steps under a royal blue steel frame and canopy
// whose fascia reads RAJIV SCHOOL OF EXCELLENCE / AUDITORIUM, the brick red arch gateway lettered with the school's
// name over a dark green gate with the crest, murals on the wall beside it, the maroon name board over a big green
// hoarding on a cream corner of the block, coconut palms by the gate, play equipment (slides, swings) beside a wing,
// a yellow school bus parked by the stage.
//
// ILLUSTRATED (placed by the trace, not mapped): the gate is put at the north end of the east lane (the courtyard opens
// to the lane and the blue shed closes its south end, so the north street is the only way in; no photo fixes it), the
// name board on the cream north-east end bay facing that street, the compound walls on the ring, the car gate on the
// south wall, window and door rhythm, the flagpole, play equipment positions, the volleyball court on the ground, the
// buses and cars (imagery shows white cars along the south strip), the trees' sizes. No Tamil board is seen in photos.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Geo, type MKey, type V2, rng } from './_airport';
import { Grove } from './_planting';

// ---------------------------------------------------------------- plan (traced, metres east x / south z of the NW corner)
interface Wing { x0: number; x1: number; z0: number; z1: number; court: 'n' | 's' | 'e' | null; end?: [number, number] }
const NL: Wing = { x0: 0.7, x1: 36.3, z0: 3.3, z1: 10.8, court: 's' };
const NR: Wing = { x0: 36.3, x1: 70.8, z0: 1.0, z1: 9.6, court: 's', end: [67.2, 70.8] };
const WW: Wing = { x0: 0.7, x1: 9.4, z0: 10.8, z1: 27.4, court: 'e' };
const SW: Wing = { x0: 0.7, x1: 71.5, z0: 27.4, z1: 37.7, court: 'n', end: [68.2, 71.5] };
const STAIR_N = { x0: 34.0, x1: 38.1, z0: 1.0, z1: 6.4 };
const STAIR_S = { x0: 37.8, x1: 42.4, z0: 31.4, z1: 36.0 };
const STAGE = { x0: 9.4, x1: 19.6, z0: 12.2, z1: 26.0 };
const SHED = { x0: 71.5, x1: 76.7, z0: 27.8, z1: 37.9 };
const RING = { x0: 0.15, x1: 77.25, z0: 0.15, z1: 41.25 };
const GROUND = { x0: 1.9, x1: 23.4, z0: 46.3, z1: 82.8 };
const YARD: V2[] = [[9.4, 10.8], [36.3, 10.8], [36.3, 9.6], [70.8, 9.6], [70.8, 0.3], [77.1, 0.3], [77.1, 27.6], [71.5, 27.6],
  [71.5, 27.4], [9.4, 27.4]];

// storeys: ground floor at the plinth top, three 3.0 m storeys, roof slab, parapet
const FL = 0.45, ST = 3.0, ROOF = FL + 3 * ST, PAR = 0.8;
const DEPTH = 1.8;  // open corridor on the yard side
const BAY = 3.6;

const WALL: MatName = 'pinkWash';
const BAND: MatName = 'cream';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;

  // ------------------------------------------------ place the traced plan on the record: NW corner of the compound, compass
  const parts = lm.parts?.length ? lm.parts : lm.ring ? [lm.ring] : [];
  const area = (r: number[]) => {
    let a = 0;
    for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; a += r[i] * r[j + 1] - r[j] * r[i + 1]; }
    return Math.abs(a / 2);
  };
  const main = parts.slice().sort((a, b) => area(b) - area(a))[0] ?? [lm.x, lm.z];
  let cx = main[0], cz = main[1];
  for (let i = 0; i + 1 < main.length; i += 2) if (main[i] + main[i + 1] < cx + cz) { cx = main[i]; cz = main[i + 1]; }
  const o = kit.toLocal(lm, lm.x, lm.z), e = kit.toLocal(lm, lm.x + 1, lm.z);
  const E: V2 = [e[0] - o[0], e[1] - o[1]];
  const C = kit.toLocal(lm, cx, cz);
  const plan = new THREE.Group();
  plan.name = 'plan';
  plan.position.set(C[0], 0, C[1]);
  plan.rotation.y = Math.atan2(-E[1], E[0]);
  group.add(plan);

  const G = new Geo(kit);
  const R = rng(1995);
  const glass = (lit: number): MKey => (R() < lit ? 'windowLit' : 'darkGlass');
  const box = (m: MKey, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) =>
    G.box(m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);

  // ------------------------------------------------ the three wings
  /** A face of a wing: its line along u (x or z), at the fixed coordinate w, facing out along sign s. */
  const along = (axis: 'x' | 'z', w: number, s: number, u0: number, u1: number, y0: number, y1: number, d: number, out: number, m: MKey) => {
    // a thin box on the face, `out` proud of it, `d` thick
    const c = w + s * (out - d / 2);
    if (axis === 'x') box(m, u0, u1, y0, y1, c - d / 2, c + d / 2);
    else box(m, c - d / 2, c + d / 2, y0, y1, u0, u1);
  };
  /** Punched windows, chajja and slab bands on a street face. */
  const streetFace = (axis: 'x' | 'z', w: number, s: number, u0: number, u1: number, endAt?: [number, number]) => {
    const len = u1 - u0;
    if (len < 2) return;
    const n = Math.max(1, Math.round(len / 3.3)), b = len / n;
    for (let f = 0; f < 3; f++) {
      const y = FL + f * ST;
      for (let i = 0; i < n; i++) {
        const u = u0 + (i + 0.5) * b;
        const ww = Math.min(1.6, b - 1.0);
        along(axis, w, s, u - ww / 2, u + ww / 2, y + 0.9, y + 2.3, 0.1, 0.05, glass(0.3));
      }
      along(axis, w, s, u0, u1, y + 2.35, y + 2.47, 0.55, 0.55, BAND);  // chajja over the windows
      if (f > 0) along(axis, w, s, u0, u1, y - 0.15, y + 0.12, 0.12, 0.1, BAND);  // slab band
    }
    if (endAt) along(axis, w, s, Math.max(u0, endAt[0]), Math.min(u1, endAt[1]), FL, ROOF, 0.06, 0.03, BAND);
  };
  const lamps: [number, number, number, number][] = [];
  const stubs: [number, number][] = [];
  const wing = (W: Wing, streets: ('n' | 's' | 'w' | 'e')[]) => {
    // body (rooms) behind the corridor; the corridor strip is open on the yard side
    let bx0 = W.x0, bx1 = W.x1, bz0 = W.z0, bz1 = W.z1;
    if (W.court === 's') bz1 -= DEPTH; else if (W.court === 'n') bz0 += DEPTH; else if (W.court === 'e') bx1 -= DEPTH;
    box('darkConcrete', W.x0, W.x1, -1.5, FL, W.z0, W.z1);  // plinth
    if (W.end) {
      // the cream end bay is a full-depth block (stairs and toilets), no corridor
      box(WALL, bx0, W.end[0], FL, ROOF, bz0, bz1);
      box(BAND, W.end[0], W.x1, FL, ROOF, W.z0, W.z1);
    } else box(WALL, bx0, bx1, FL, ROOF, bz0, bz1);
    // roof slab with a cream edge, the terrace, parapets
    box(BAND, W.x0 - 0.12, W.x1 + 0.12, ROOF - 0.1, ROOF + 0.22, W.z0 - 0.12, W.z1 + 0.12);
    box('darkConcrete', W.x0 + 0.2, W.x1 - 0.2, ROOF + 0.22, ROOF + 0.26, W.z0 + 0.2, W.z1 - 0.2);
    const pr = (x0: number, x1: number, z0: number, z1: number) => {
      box(WALL, x0, x1, ROOF + 0.22, ROOF + PAR, z0, z1);
      box(BAND, x0 - 0.04, x1 + 0.04, ROOF + PAR, ROOF + PAR + 0.08, z0 - 0.04, z1 + 0.04);
    };
    const t = 0.22;
    pr(W.x0, W.x1, W.z0, W.z0 + t); pr(W.x0, W.x1, W.z1 - t, W.z1);
    pr(W.x0, W.x0 + t, W.z0 + t, W.z1 - t); pr(W.x1 - t, W.x1, W.z0 + t, W.z1 - t);
    // street faces
    for (const s of streets) {
      if (s === 'n') streetFace('x', W.z0, -1, W.x0, W.x1, W.end);
      if (s === 's') streetFace('x', W.z1, 1, W.x0, W.x1, W.end);
      if (s === 'w') streetFace('z', W.x0, -1, W.z0, W.z1);
      if (s === 'e') streetFace('z', W.x1, 1, W.z0, W.z1);
    }
    if (!W.court) return;
    // corridor: columns on the yard edge, slabs, pink parapets with cream coping, doors and windows on the back wall
    const axis: 'x' | 'z' = W.court === 'e' ? 'z' : 'x';
    const u0 = axis === 'x' ? W.x0 + (W.court === 's' && W === NL ? 8.7 : W === SW ? 8.7 : 0) : W.z0;
    const u1 = axis === 'x' ? (W.end ? W.end[0] : W.x1) : W.z1;
    const edge = W.court === 's' ? W.z1 : W.court === 'n' ? W.z0 : W.x1;
    const back = W.court === 's' ? bz1 : W.court === 'n' ? bz0 : bx1;
    const sg = W.court === 's' || W.court === 'e' ? 1 : -1;
    const n = Math.max(1, Math.round((u1 - u0) / BAY)), b = (u1 - u0) / n;
    const col = (u: number, y0: number, y1: number, m: MKey, wd = 0.36) => {
      if (axis === 'x') box(m, u - wd / 2, u + wd / 2, y0, y1, edge - sg * 0.4, edge);
      else box(m, edge - sg * 0.4, edge, y0, y1, u - wd / 2, u + wd / 2);
    };
    const strip = (y0: number, y1: number, m: MKey, a: number, c: number) => {
      // a band across the corridor depth from a (from the edge inwards) to c
      const p = edge - sg * a, q = edge - sg * c;
      if (axis === 'x') box(m, u0, u1, y0, y1, Math.min(p, q), Math.max(p, q));
      else box(m, Math.min(p, q), Math.max(p, q), y0, y1, u0, u1);
    };
    for (let i = 0; i <= n; i++) {
      const u = u0 + i * b;
      col(u, FL, ROOF, WALL);
      if (i < n) stubs.push(axis === 'x' ? [u + b / 2, edge - sg * 0.3] : [edge - sg * 0.3, u + b / 2]);
    }
    for (let f = 1; f < 3; f++) {
      const y = FL + f * ST;
      strip(y - 0.2, y + 0.05, BAND, 0, DEPTH + 0.05);  // floor slab, cream edge
      strip(y + 0.05, y + 0.95, WALL, 0, 0.18);  // parapet
      strip(y + 0.95, y + 1.03, BAND, -0.03, 0.22);  // coping
    }
    for (let f = 0; f < 3; f++) {
      const y = FL + f * ST;
      for (let i = 0; i < n; i++) {
        const u = u0 + (i + 0.5) * b;
        // door then window on the back wall of each bay
        const dm: MKey = 'roofGreen', wm = glass(0.12);
        if (axis === 'x') {
          const z = back + sg * 0.05;
          box(dm, u - b / 2 + 0.5, u - b / 2 + 1.5, y, y + 2.1, z - 0.06, z + 0.06);
          box(wm, u - 0.1, u + b / 2 - 0.5, y + 0.9, y + 2.1, z - 0.06, z + 0.06);
          lamps.push([u + 0.2, y + 2.45, back + sg * 0.12, 0]);
        } else {
          const x = back + sg * 0.05;
          box(dm, x - 0.06, x + 0.06, y, y + 2.1, u - b / 2 + 0.5, u - b / 2 + 1.5);
          box(wm, x - 0.06, x + 0.06, y + 0.9, y + 2.1, u - 0.1, u + b / 2 - 0.5);
          lamps.push([back + sg * 0.12, y + 2.45, u + 0.2, 1]);
        }
      }
    }
  };
  wing(NL, ['n', 'w']);
  wing(NR, ['n', 'e']);
  wing(WW, ['w']);
  wing(SW, ['s', 'w', 'e']);
  // the wing ends that close the courtyard corners carry the corridor round (the inside corners stay solid)
  // corridor tube lights (lit at night, a share of the bays)
  // a tube light over each classroom door on the corridor's back wall (on at night)
  for (const [x, y, z, k] of lamps) { const a = k ? 0.08 : 0.6, c = k ? 0.6 : 0.08; box('lamp', x - a, x + a, y, y + 0.12, z - c, z + c); }
  // column stubs left for a future floor (the rows of white dots along both wings on the imagery)
  for (const [x, z] of stubs) box('offwhite', x - 0.16, x + 0.16, ROOF + 0.22, ROOF + 0.75, z - 0.16, z + 0.16);
  // stair headrooms with black water tanks
  for (const s of [STAIR_N, STAIR_S]) {
    box(BAND, s.x0, s.x1, ROOF, ROOF + 2.7, s.z0, s.z1);
    box('weathered', s.x0 - 0.15, s.x1 + 0.15, ROOF + 2.7, ROOF + 2.85, s.z0 - 0.15, s.z1 + 0.15);
    G.post('black', s.x0 + 1.0, (s.z0 + s.z1) / 2, ROOF + 2.85, ROOF + 4.0, 0.62, 0.62, 10);
    G.post('black', s.x1 - 1.0, (s.z0 + s.z1) / 2, ROOF + 2.85, ROOF + 3.8, 0.55, 0.55, 10);
  }

  // ------------------------------------------------ yard and lane (sand, raised a little), stage, flagpole, play things
  G.prism('sand', YARD, -0.3, 0.1);
  // stage: platform, pink steps down to the yard, royal blue frame, arched canopy, name fascia
  box(WALL, STAGE.x0, STAGE.x1, -1.5, 1.05, STAGE.z0, STAGE.z1);
  box('stone', STAGE.x0, STAGE.x1 + 0.05, 1.05, 1.12, STAGE.z0, STAGE.z1);
  for (let i = 0; i < 4; i++) box(i % 2 ? 'pinkWash' : WALL, STAGE.x1, STAGE.x1 + 2.2 - i * 0.55, 0.1, 1.05 - i * 0.24, 14.0, 24.2);
  const BLUE: MKey = 'boxBlue';
  const zs = [STAGE.z0, (STAGE.z0 + STAGE.z1) / 2, STAGE.z1];
  for (const z of zs) for (const x of [STAGE.x0 + 0.3, STAGE.x1 + 0.1]) box(BLUE, x - 0.18, x + 0.18, 1.05, 6.9, z - 0.18, z + 0.18);
  for (const x of [STAGE.x0 + 0.3, STAGE.x1 + 0.1]) box(BLUE, x - 0.2, x + 0.2, 6.6, 6.95, STAGE.z0 - 0.3, STAGE.z1 + 0.3);
  // canopy: shallow arch across the stage (blue sheets on top, as on the imagery; green translucent below, as in photos)
  {
    const nseg = 8, x0 = STAGE.x0 - 0.2, x1 = STAGE.x1 + 0.9, za = STAGE.z0 - 0.4, zb = STAGE.z1 + 0.4;
    const yAt = (t: number) => 6.95 + 0.85 * Math.sin(Math.PI * t);
    for (let i = 0; i < nseg; i++) {
      const t0 = i / nseg, t1 = (i + 1) / nseg;
      const z0 = za + (zb - za) * t0, z1 = za + (zb - za) * t1, y0 = yAt(t0), y1 = yAt(t1);
      G.quad('roofBlue', [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]);
      G.quad('glassGreen', [x0, y0 - 0.02, z0], [x1, y0 - 0.02, z0], [x1, y1 - 0.02, z1], [x0, y1 - 0.02, z1], [0, -1, 0]);
    }
    // arched end ribs
    for (const x of [x0, x1]) for (let i = 0; i < nseg; i++) {
      const t0 = i / nseg, t1 = (i + 1) / nseg;
      G.beam(BLUE, [x, yAt(t0), za + (zb - za) * t0], [x, yAt(t1), za + (zb - za) * t1], 0.16, 0.22);
    }
    // the fascia board across the front, which carries the name
    box(BLUE, x1 - 0.1, x1 + 0.05, 5.35, 6.95, STAGE.z0 - 0.2, STAGE.z1 + 0.2);
    box('lamp', x1 - 0.3, x1 - 0.1, 5.2, 5.3, STAGE.z0 + 1, STAGE.z1 - 1);
    const fasc = (text: string, h: number, y: number, maxW: number) => {
      const p = kit.textPanel(text, { height: h, color: '#ffffff', glow: 0.55, font: 'Arial, Helvetica, sans-serif' });
      const w = (p.geometry as THREE.PlaneGeometry).parameters.width;
      if (w > maxW) p.scale.setScalar(maxW / w);
      p.position.set(x1 + 0.07, y, (STAGE.z0 + STAGE.z1) / 2);
      p.rotation.y = Math.PI / 2;
      plan.add(p);
    };
    fasc('RAJIV SCHOOL OF EXCELLENCE', 0.72, 6.45, 13.0);
    fasc('AUDITORIUM', 0.48, 5.75, 6.0);
  }
  // backdrop on the stage
  box('paintMaroon', STAGE.x0 + 0.05, STAGE.x0 + 0.25, 1.1, 4.6, STAGE.z0 + 1.5, STAGE.z1 - 1.5);
  // flagpole on the assembly yard
  G.post('steel', 24.0, 25.2, 0.1, 9.5, 0.07, 0.05, 6);
  box('white', 23.3, 24.7, -0.3, 0.45, 24.5, 25.9);
  const fl = 9.2; // tricolour
  box('paintOrange', 24.05, 24.08, fl - 0.3, fl, 25.25, 26.65);
  box('white', 24.05, 24.08, fl - 0.6, fl - 0.3, 25.25, 26.65);
  box('green', 24.05, 24.08, fl - 0.9, fl - 0.6, 25.25, 26.65);
  // play equipment along the south wing's corridor (photos 8, 9, 12)
  {
    const z = 24.8;
    // slide
    box('paintBlue', 27.0, 28.2, 0.1, 2.2, z - 0.5, z + 0.5);
    G.beam('paintYellow', [28.2, 2.1, z], [31.2, 0.35, z], 0.75, 0.12);
    // swings
    for (const x of [33.0, 36.6]) { G.beam('seatRed', [x, 0.1, z - 0.8], [x, 2.6, z], 0.1, 0.1); G.beam('seatRed', [x, 0.1, z + 0.8], [x, 2.6, z], 0.1, 0.1); }
    box('seatRed', 33.0, 36.6, 2.55, 2.68, z - 0.06, z + 0.06);
    for (const x of [34.2, 35.4]) box('black', x - 0.25, x + 0.25, 0.6, 0.68, z - 0.15, z + 0.15);
    // see-saw and a climbing frame
    box('paintYellow', 39.5, 43.5, 0.45, 0.55, z - 0.15, z + 0.15);
    box('darkSteel', 41.4, 41.6, 0.1, 0.5, z - 0.2, z + 0.2);
    for (const x of [45.0, 47.0]) for (const dz of [-0.9, 0.9]) box('paintCyan', x - 0.05, x + 0.05, 0.1, 2.0, z + dz - 0.05, z + dz + 0.05);
    for (const y of [0.8, 1.4, 2.0]) box('paintCyan', 45.0, 47.0, y - 0.04, y + 0.04, z - 0.95, z + 0.95);
  }
  // blue sheet shed closing the lane's south end
  for (const x of [SHED.x0 + 0.3, SHED.x1 - 0.3]) for (const z of [SHED.z0 + 0.3, (SHED.z0 + SHED.z1) / 2, SHED.z1 - 0.3]) box('darkSteel', x - 0.06, x + 0.06, 0, 2.6, z - 0.06, z + 0.06);
  G.quad('roofBlue', [SHED.x0, 2.75, SHED.z0], [SHED.x1, 2.45, SHED.z0], [SHED.x1, 2.45, SHED.z1], [SHED.x0, 2.75, SHED.z1], [0, 1, 0], true);

  // ------------------------------------------------ compound wall, arch gateway, name board
  const GATE = { x0: 70.85, x1: 77.25, z: RING.z0 };
  const wallSeg = (x0: number, x1: number, z0: number, z1: number, h = 2.0) => {
    box(WALL, x0, x1, -1.2, h, z0, z1);
    box(BAND, x0 - 0.05, x1 + 0.05, h, h + 0.1, z0 - 0.05, z1 + 0.05);
  };
  const t = 0.25;
  wallSeg(RING.x0, GATE.x0 + 0.1, RING.z0, RING.z0 + t);
  wallSeg(RING.x1 - t, RING.x1, RING.z0, RING.z1);
  wallSeg(RING.x0, 55.0, RING.z1 - t, RING.z1);
  wallSeg(60.0, RING.x1 - t, RING.z1 - t, RING.z1);
  wallSeg(RING.x0, RING.x0 + t, RING.z0 + t, RING.z1 - t);
  // car gate on the south wall (sliding, green)
  box('roofGreen', 55.0, 60.0, 0.05, 1.8, RING.z1 - 0.18, RING.z1 - 0.08);
  for (const x of [55.0, 60.0]) box(BAND, x - 0.3, x + 0.3, -1.2, 2.3, RING.z1 - 0.3, RING.z1 + 0.05);
  // murals on the street face of the wall beside the gate
  const mural: MKey[] = ['paintYellow', 'paintBlue', 'paintGreen', 'offwhite', 'paintOrange', 'paintCyan'];
  for (let i = 0; i < 6; i++) {
    const x = GATE.x0 - 1.3 - i * 1.5;
    box(mural[i], x - 0.65, x + 0.65, 0.35, 1.75, RING.z0 - 0.04, RING.z0 + 0.01);
  }
  // the arch: two piers and a round arch of brick red, lettered with the school's name, over a dark green gate
  {
    const PW = 0.7, cxg = (GATE.x0 + GATE.x1) / 2, span = GATE.x1 - GATE.x0 - 2 * PW, r = span / 2, spring = 3.3, z = GATE.z + 0.1;
    for (const x of [GATE.x0 + PW / 2, GATE.x1 - PW / 2]) {
      box('brick@0.3' as MKey, x - PW / 2, x + PW / 2, -1.2, spring, z - 0.45, z + 0.45);
      box(BAND, x - 0.5, x + 0.5, spring - 0.15, spring + 0.05, z - 0.5, z + 0.5);
      box('lamp', x - 0.18, x + 0.18, spring + 0.05, spring + 0.45, z - 0.18, z + 0.18);
    }
    const n = 16, rin = r, rout = r + 0.85;
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n;
      const P = (a: number, rr: number): [number, number] => [cxg - Math.cos(a) * rr, spring + Math.sin(a) * rr];
      const [ax, ay] = P(a0, rin), [bx, by] = P(a1, rin), [cx2, cy] = P(a1, rout), [dx, dy] = P(a0, rout);
      for (const zz of [z - 0.35, z + 0.35]) G.quad('brick@0.3' as MKey, [ax, ay, zz], [bx, by, zz], [cx2, cy, zz], [dx, dy, zz], [0, 0, zz < z ? -1 : 1]);
      G.quad('brick@0.3' as MKey, [dx, dy, z - 0.35], [cx2, cy, z - 0.35], [cx2, cy, z + 0.35], [dx, dy, z + 0.35], [-Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0]);
      G.quad('brick@0.3' as MKey, [ax, ay, z - 0.35], [bx, by, z - 0.35], [bx, by, z + 0.35], [ax, ay, z + 0.35], [Math.cos((a0 + a1) / 2), -Math.sin((a0 + a1) / 2), 0]);
    }
    // lettering round the arch, word by word, on its street (north) face
    const words = ['RAJIV', 'SCHOOL', 'OF', 'EXCELLENCE', 'MAT.', 'HR.', 'SEC.', 'SCHOOL'];
    const total = words.reduce((s, w) => s + w.length + 1, -1);
    const rt = (rin + rout) / 2, sweep = Math.PI * 0.9, h = 0.4;
    let acc = 0;
    for (const w of words) {
      const mid = (acc + w.length / 2) / total;
      acc += w.length + 1;
      const a = Math.PI / 2 + sweep / 2 - mid * sweep;  // left to right over the top, seen from the street
      const p = kit.textPanel(w, { height: h, color: '#ffffff', glow: 0.5, font: 'Arial, Helvetica, sans-serif' });
      const pw = (p.geometry as THREE.PlaneGeometry).parameters.width;
      const want = (w.length / total) * sweep * rt * 0.92;
      if (pw > want) p.scale.setScalar(want / pw);
      // seen from the street (looking +z, so the panel faces -z and the viewer's right is -x)
      p.position.set(cxg - Math.cos(a) * rt, spring + Math.sin(a) * rt, z - 0.37);
      p.rotation.set(0, Math.PI, -(a - Math.PI / 2));
      plan.add(p);
    }
    // the gate: two dark green leaves with a scrolled grille above and the school crest
    box('green', GATE.x0 + PW, GATE.x1 - PW, 0.05, 2.55, z - 0.05, z + 0.05);
    box('black', GATE.x0 + PW, GATE.x1 - PW, 2.55, 3.05, z - 0.03, z + 0.03);
    box('darkSteel', cxg - 0.03, cxg + 0.03, 0.05, 2.55, z - 0.07, z + 0.07);
    G.add('white', new THREE.CylinderGeometry(0.38, 0.38, 0.04, 14).rotateX(Math.PI / 2).translate(cxg, 1.6, z - 0.08));
  }
  // the name board on the cream north-east end bay: maroon board over a green hoarding (photo 3)
  {
    const x0 = NR.end![0] - 0.4, x1 = NR.x1 + 0.3, zf = NR.z0 - 0.12;
    box('green@0.35' as MKey, x0 + 0.2, x1 - 0.2, 3.6, 9.2, zf - 0.12, zf);
    const tile: MKey[] = ['paintYellow', 'offwhite', 'paintOrange', 'offwhite'];
    for (let i = 0; i < 4; i++) {
      const xx = x0 + 0.7 + (i % 2) * ((x1 - x0) / 2 - 0.2), yy = 4.2 + Math.floor(i / 2) * 2.4;
      box(tile[i], xx, xx + (x1 - x0) / 2 - 1.1, yy, yy + 1.9, zf - 0.16, zf - 0.11);
    }
    box('paintMaroon@0.4' as MKey, x0 - 0.3, x1 + 0.3, ROOF + 0.3, ROOF + 1.6, zf - 0.15, zf + 0.05);
    for (const x of [x0 + 0.5, x1 - 0.5]) box('darkSteel', x - 0.06, x + 0.06, ROOF, ROOF + 0.4, zf - 0.05, zf + 0.15);
    const p = kit.textPanel('RAJIV SCHOOL OF EXCELLENCE', { height: 0.9, color: '#ffffff', glow: 0.6, font: 'Arial, Helvetica, sans-serif' });
    const pw = (p.geometry as THREE.PlaneGeometry).parameters.width, want = x1 - x0 + 0.2;
    if (pw > want) p.scale.setScalar(want / pw);
    p.position.set((x0 + x1) / 2, ROOF + 0.95, zf - 0.17);
    p.rotation.y = Math.PI;
    plan.add(p);
  }

  // ------------------------------------------------ the ground across the lane (walled sand ground)
  {
    const g = GROUND;
    G.prism('sand', [[g.x0 + 0.25, g.z0 + 0.25], [g.x1 - 0.25, g.z0 + 0.25], [g.x1 - 0.25, g.z1 - 0.25], [g.x0 + 0.25, g.z1 - 0.25]], -0.3, 0.1);
    const gx0 = 10.6, gx1 = 14.6;  // gate on the lane side, opposite the school
    const wh = 1.8;
    const seg = (x0: number, x1: number, z0: number, z1: number) => wallSeg(x0, x1, z0, z1, wh);
    seg(g.x0, gx0, g.z0, g.z0 + t); seg(gx1, g.x1, g.z0, g.z0 + t);
    seg(g.x0, g.x1, g.z1 - t, g.z1);
    seg(g.x0, g.x0 + t, g.z0 + t, g.z1 - t); seg(g.x1 - t, g.x1, g.z0 + t, g.z1 - t);
    box('roofGreen', gx0, gx1, 0.05, 1.7, g.z0 + 0.05, g.z0 + 0.15);
    // a volleyball court in white lines (illustrated)
    const ccx = (g.x0 + g.x1) / 2, ccz = (g.z0 + g.z1) / 2 + 1.5, hw = 4.5, hl = 9;
    const line = (x0: number, x1: number, z0: number, z1: number) => box('marking', x0, x1, 0.1, 0.13, z0, z1);
    line(ccx - hw, ccx + hw, ccz - hl - 0.05, ccz - hl + 0.05); line(ccx - hw, ccx + hw, ccz + hl - 0.05, ccz + hl + 0.05);
    line(ccx - hw - 0.05, ccx - hw + 0.05, ccz - hl, ccz + hl); line(ccx + hw - 0.05, ccx + hw + 0.05, ccz - hl, ccz + hl);
    line(ccx - hw, ccx + hw, ccz - 0.05, ccz + 0.05);
    for (const s of [-1, 1]) G.post('darkSteel', ccx + s * (hw + 0.6), ccz, 0.1, 2.5, 0.05, 0.05, 6);
    box('white', ccx - hw - 0.6, ccx + hw + 0.6, 1.5, 2.45, ccz - 0.01, ccz + 0.01);
  }

  // ------------------------------------------------ vehicles: two yellow school buses, cars on the south strip
  const bus = (x: number, z: number, along: 'x' | 'z', L = 9.6) => {
    const W = 2.45;
    const b = (m: MKey, a0: number, a1: number, y0: number, y1: number, w0: number, w1: number) =>
      along === 'x' ? box(m, x + a0, x + a1, y0, y1, z + w0, z + w1) : box(m, x + w0, x + w1, y0, y1, z + a0, z + a1);
    b('paintYellow', -L / 2, L / 2, 0.55, 2.0, -W / 2, W / 2);
    b('darkGlass', -L / 2 + 0.3, L / 2 - 0.2, 2.0, 2.75, -W / 2 - 0.01, W / 2 + 0.01);
    b('paintYellow', -L / 2, L / 2, 2.75, 3.05, -W / 2, W / 2);
    b('white', -L / 2 + 0.4, L / 2 - 0.4, 3.05, 3.12, -W / 2 + 0.2, W / 2 - 0.2);
    b('brick', -L / 2 - 0.01, L / 2 + 0.01, 1.35, 1.5, -W / 2 - 0.01, W / 2 + 0.01);  // brown band of a school bus
    for (const a of [-L / 2 + 1.6, L / 2 - 2.0]) for (const s of [-1, 1]) b('black', a - 0.5, a + 0.5, 0.0, 0.95, s * W / 2 - 0.3, s * W / 2 + 0.02);
  };
  bus(29.0, 13.3, 'x');
  bus(74.3, 16.5, 'z');
  const car = (x: number, z: number, m: MKey) => {
    box(m, x - 2.1, x + 2.1, 0.25, 1.0, z - 0.85, z + 0.85);
    box('darkGlass', x - 1.2, x + 0.9, 1.0, 1.45, z - 0.78, z + 0.78);
    box(m, x - 1.1, x + 0.8, 1.45, 1.5, z - 0.7, z + 0.7);
  };
  const cars: [number, MKey][] = [[10.5, 'white'], [17.0, 'steel'], [29.5, 'white'], [34.4, 'white'], [47.5, 'offwhite'], [63.5, 'steel']];
  for (const [x, m] of cars) car(x, 39.4, m);

  G.build(plan);

  // ------------------------------------------------ trees and palms (from the imagery crowns)
  const grove = new Grove(kit, { ...lm, grid: undefined } as Landmark, 1995);
  grove.tree(52.6, 13.5, 5.5, 10.5).tree(65.2, 21.0, 6.5, 12).tree(43.0, 22.2, 4.2, 9).tree(27.5, 11.9, 2.6, 6.5).tree(59.0, 15.5, 3.5, 8.5);
  grove.tree(74.4, 23.5, 3.2, 8).tree(17.5, 78.5, 5.0, 10).tree(8.0, 79.8, 3.8, 8.5);
  grove.palm(73.2, 3.2, 10.5).palm(76.0, 7.8, 11.5).palm(3.0, 39.6, 9).palm(68.5, 39.5, 10);
  grove.build(plan);

  return {
    group,
    notes: 'Traced from Esri imagery and the Google 2.5D raster (OSM has the school only as a misplaced point): the three-storey courtyard block, '
      + 'stage canopy, shed, lane and the walled ground across the lane. Storeys, colours, stage fascia, arch gate and name board follow the '
      + "school's own photos; the gate's position, the board's side, the buses, cars, play equipment and the court on the ground are illustrated.",
  };
}
