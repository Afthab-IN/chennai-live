// The Chennai Rail Museum at the Integral Coach Factory, Villivakkam (opened 16 April 2002 as the Regional Rail Museum,
// renamed in August 2016; about 6.5 acres). Some forty locomotives, carriages and machines stand outdoors on short
// lengths of track among big trees, with indoor galleries (ICF, rail history, art), a toy train that runs round the
// grounds, a coach restaurant in a Linke Hofmann Busch coach (2018) and a playground.
//
// What the model draws, from photographs (Wikimedia Commons 2017 to 2023: the toy train and its station, a blue ZDM
// diesel, an NER metre-gauge steam engine and tender, the Fowler ploughing engine) and the satellite view (Google and
// Esri): the exhibits on their display tracks (ballast, sleepers and rails) along the mapped footway that winds west
// through the grounds; the toy train's narrow-gauge loop with its train and a station under a curved sheet canopy; the
// entrance gateway on the access road from New Avadi Road with the museum's name; trees in the open ground.
//
// MAPPED (OSM and satellite footprints, read at build time): the museum node n4691858189 (the origin); the footway
// w1124066074 (the exhibits line it); the access road w995136849 from New Avadi Road (the gateway spans it); five
// satellite footprints that are rolling stock on display, each drawn as the vehicle that fits its size and stood on it:
// od5173370 (an 11.3 m wooden carriage), obe81645e (the hand crane), o194af865 (the Fowler engine, 5 m), oc9c70d6f (a
// narrow-gauge steam engine, 2.2 m wide), o186b8f7c (a hill-railway carriage). No other footprint is touched: the
// record has no suppression, so the galleries and every other building stay with the tiles, and the illustrated
// exhibits keep clear of them.
// ILLUSTRATED: the other exhibits (types and liveries from the museum's published list and photographs, positions along
// the footway where the ground is free), the toy train's route and station, the gateway's form, the trees. No OSM rail
// line is mapped inside the museum (the yard tracks south of it belong to the factory).
// Sources: Wikipedia "Chennai Rail Museum"; Indian Railways and tourism listings (41 outdoor exhibits, 1895 Fowler
// ploughing engine, 1860s double-deck coaches, Nilgiri coach, GM inspection car, metre-gauge EMU, hospital van, hand
// crane, overhead equipment car; toy train round the perimeter); Wikimedia Commons photographs; Google and Esri imagery.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName, LocalFeature } from '../kit';
import { Parts, flat, rng, type V2 } from './_towers';
import { Inst, tm } from './_classical';
import { strip } from './_tributes';
import { Grove } from './_planting';
import { alongLine, edgeDist, inRing, lineLength } from './_graves';

const PATH = 'w1124066074', ACCESS = 'w995136849';
const MAPPED: [string, Kind][] = [['od5173370', 'coachWood'], ['obe81645e', 'crane'], ['o194af865', 'fowler'], ['oc9c70d6f', 'steamNG'], ['o186b8f7c', 'coachHill']];

type Kind = 'steamBG' | 'steamMG' | 'steamNG' | 'dieselBlue' | 'dieselBG' | 'emu' | 'coachMaroon' | 'coachWood' | 'coachHill' | 'coachDD'
  | 'inspection' | 'wagon' | 'tank' | 'crane' | 'fowler' | 'restaurant';

/** Nominal length (m), width and gauge of each exhibit kind. */
const SPEC: Record<Kind, { L: number; W: number; g: number }> = {
  steamBG: { L: 21.5, W: 3.1, g: 1.676 }, steamMG: { L: 17.5, W: 2.6, g: 1.0 }, steamNG: { L: 7.6, W: 2.1, g: 0.61 },
  dieselBlue: { L: 12.5, W: 2.6, g: 1.0 }, dieselBG: { L: 17.2, W: 3.0, g: 1.676 }, emu: { L: 19.5, W: 2.75, g: 1.0 },
  coachMaroon: { L: 21.0, W: 3.2, g: 1.676 }, coachWood: { L: 11.3, W: 2.8, g: 1.676 }, coachHill: { L: 9.9, W: 2.3, g: 1.0 },
  coachDD: { L: 10.5, W: 2.7, g: 1.676 }, inspection: { L: 12.0, W: 2.8, g: 1.676 }, wagon: { L: 8.5, W: 2.9, g: 1.676 },
  tank: { L: 9.0, W: 2.8, g: 1.676 }, crane: { L: 7.5, W: 2.9, g: 1.676 }, fowler: { L: 5.0, W: 2.6, g: 0 },
  restaurant: { L: 24.0, W: 3.2, g: 1.676 },
};

// ------------------------------------------------------------------------------------------- rolling stock geometry
// Each kind is built once in its own frame (x along the length, centred; y = 0 at the rail top; z across) as one
// geometry per material, then instanced at every exhibit of that kind.

type PartMap = Map<MatName, THREE.BufferGeometry[]>;
const put = (m: PartMap, mat: MatName, g: THREE.BufferGeometry) => { const a = m.get(mat) ?? []; a.push(g); m.set(mat, a); };
const bx = (x0: number, x1: number, y0: number, y1: number, w: number, z = 0) =>
  new THREE.BoxGeometry(x1 - x0, y1 - y0, w).translate((x0 + x1) / 2, (y0 + y1) / 2, z);
const cylX = (r: number, x0: number, x1: number, y: number, sides = 10, z = 0) =>
  flat(new THREE.CylinderGeometry(r, r, x1 - x0, sides)).rotateZ(Math.PI / 2).translate((x0 + x1) / 2, y, z);
const cylY = (r0: number, r1: number, y0: number, y1: number, x: number, sides = 8, z = 0) =>
  flat(new THREE.CylinderGeometry(r1, r0, y1 - y0, sides)).translate(x, (y0 + y1) / 2, z);

function wheels(m: PartMap, xs: number[], r: number, half: number, mat: MatName = 'black') {
  for (const x of xs) for (const s of [-1, 1]) put(m, mat, flat(new THREE.CylinderGeometry(r, r, 0.14, 10)).rotateX(Math.PI / 2).translate(x, r, s * half));
}
function bogie(m: PartMap, x: number, half: number, wb = 2.6, r = 0.46) {
  put(m, 'black', bx(x - wb / 2 - 0.4, x + wb / 2 + 0.4, r * 0.6, r * 1.9, half * 2 + 0.25));
  wheels(m, [x - wb / 2, x + wb / 2], r, half + 0.08);
}
/** A carriage body with a curved roof, a window band, end gangways and two bogies. */
function carriage(m: PartMap, L: number, W: number, body: MatName, band: MatName, roof: MatName, o: { y0?: number; h?: number; trim?: MatName; half?: number; win?: MatName } = {}) {
  const y0 = o.y0 ?? 1.05, h = o.h ?? 2.75, half = o.half ?? 0.84;
  put(m, body, bx(-L / 2, L / 2, y0, y0 + h * 0.62, W));
  put(m, band, bx(-L / 2 + 0.3, L / 2 - 0.3, y0 + h * 0.62, y0 + h, W));
  put(m, o.win ?? 'darkGlass', bx(-L / 2 + 1.2, L / 2 - 1.2, y0 + h * 0.66, y0 + h * 0.9, W + 0.04));
  if (o.trim) put(m, o.trim, bx(-L / 2, L / 2, y0 + h * 0.6, y0 + h * 0.64, W + 0.05));
  // roof: a low half-cylinder over the body
  put(m, roof, flat(new THREE.CylinderGeometry(W / 2, W / 2, L - 0.2, 10, 1, false, 0, Math.PI)).rotateZ(Math.PI / 2).scale(1, 0.34, 1).translate(0, y0 + h, 0));
  for (const s of [-1, 1]) put(m, 'darkSteel', bx(s * (L / 2) - 0.25, s * (L / 2) + 0.25, y0 + 0.2, y0 + h - 0.2, 1.2));
  for (const s of [-1, 1]) bogie(m, s * (L / 2 - 2.6), half);
}

function kindParts(kind: Kind): PartMap {
  const m: PartMap = new Map();
  const S = SPEC[kind], hg = Math.max(0.4, S.g / 2);
  switch (kind) {
    case 'steamBG': case 'steamMG': {
      const k = kind === 'steamBG' ? 1 : 0.84, L = S.L;
      const xl = L / 2 - 0.3, lo = xl - 13.2 * k;                      // the loco's length; the tender behind it
      put(m, 'black', bx(lo, xl, 0.95 * k, 1.35 * k, S.W));           // footplate
      put(m, 'black', cylX(0.92 * k, lo + 3.2 * k, xl - 2.0 * k, 2.55 * k));                     // boiler
      put(m, 'darkSteel', cylX(1.0 * k, xl - 2.0 * k, xl - 0.45 * k, 2.55 * k));                 // smokebox
      put(m, 'steel', cylX(0.62 * k, xl - 0.45 * k, xl - 0.38 * k, 2.55 * k));                   // smokebox door
      put(m, 'black', cylY(0.3 * k, 0.26 * k, 3.4 * k, 4.35 * k, xl - 1.2 * k));                 // chimney
      put(m, 'black', cylY(0.48 * k, 0.4 * k, 3.3 * k, 3.95 * k, lo + 6.6 * k));                 // dome
      put(m, 'black', bx(lo, lo + 3.2 * k, 1.35 * k, 4.05 * k, S.W * 0.95));                      // cab
      put(m, 'darkGlass', bx(lo + 0.6 * k, lo + 2.6 * k, 2.9 * k, 3.7 * k, S.W * 0.95 + 0.04));
      put(m, 'black', bx(lo - 0.3 * k, lo + 3.5 * k, 4.05 * k, 4.25 * k, S.W));                  // cab roof
      put(m, 'red', bx(xl - 0.05, xl + 0.25, 0.7 * k, 1.4 * k, S.W));                             // buffer beam
      for (const s of [-1, 1]) put(m, 'darkSteel', cylX(0.17, xl + 0.25, xl + 0.6, 1.05 * k, 6, s * 0.95 * k));
      for (const s of [-1, 1]) put(m, 'darkSteel', cylX(0.32 * k, xl - 2.6 * k, xl - 1.2 * k, 1.25 * k, 8, s * 1.15 * k));  // cylinders
      wheels(m, [lo + 2.7 * k, lo + 4.5 * k, lo + 6.3 * k, lo + 8.1 * k], 0.8 * k, hg + 0.1, 'black');
      wheels(m, [xl - 1.6 * k], 0.45 * k, hg + 0.1, 'black');
      // the tender: maroon with a yellow line and a coal bunker
      const t1 = lo - 0.5, t0 = -L / 2 + 0.3;
      put(m, 'paintMaroon', bx(t0, t1, 1.15 * k, 3.75 * k, S.W));
      put(m, 'paintYellow', bx(t0 + 0.2, t1 - 0.2, 3.35 * k, 3.45 * k, S.W + 0.04));
      put(m, 'black', bx(t0 + 0.4, t1 - 1.5, 3.75 * k, 4.05 * k, S.W - 0.4));
      put(m, 'black', bx(t0, t1, 0.75 * k, 1.15 * k, S.W - 0.2));
      for (const s of [-1, 1]) bogie(m, (t0 + t1) / 2 + s * (t1 - t0) * 0.27, hg, 1.9 * k, 0.45 * k);
      break;
    }
    case 'steamNG': {
      const L = S.L;
      put(m, 'black', bx(-L / 2, L / 2, 0.55, 0.85, S.W));
      put(m, 'paintBlue', cylX(0.6, -L / 2 + 1.8, L / 2 - 0.9, 1.6));
      put(m, 'black', cylX(0.64, L / 2 - 0.9, L / 2 - 0.1, 1.6));
      put(m, 'paintBlue', bx(-L / 2 + 1.6, L / 2 - 1.0, 0.85, 1.45, S.W));                       // saddle tanks
      put(m, 'black', cylY(0.2, 0.17, 2.1, 2.9, L / 2 - 0.5));
      put(m, 'paintBlue', bx(-L / 2, -L / 2 + 1.8, 0.85, 2.7, S.W * 0.95));
      put(m, 'darkGlass', bx(-L / 2 + 0.3, -L / 2 + 1.5, 1.9, 2.4, S.W * 0.95 + 0.04));
      put(m, 'black', bx(-L / 2 - 0.2, -L / 2 + 2.0, 2.7, 2.85, S.W));
      put(m, 'red', bx(L / 2, L / 2 + 0.18, 0.4, 0.85, S.W));
      wheels(m, [-1.4, -0.3, 0.8, 1.9], 0.38, hg + 0.12);
      break;
    }
    case 'dieselBlue': case 'dieselBG': {
      const L = S.L, k = kind === 'dieselBG' ? 1.12 : 1;
      put(m, 'black', bx(-L / 2, L / 2, 0.95 * k, 1.3 * k, S.W));
      put(m, 'paintBlue', bx(-L / 2 + 0.4, L / 2 - 3.0, 1.3 * k, 3.2 * k, S.W - 0.4));          // long hood
      put(m, 'white', bx(-L / 2 + 0.4, L / 2 - 3.0, 3.2 * k, 3.55 * k, S.W - 0.4));
      put(m, 'paintBlue', bx(L / 2 - 3.0, L / 2 - 0.2, 1.3 * k, 3.35 * k, S.W));                // cab
      put(m, 'white', bx(L / 2 - 3.0, L / 2 - 0.2, 3.35 * k, 3.95 * k, S.W));
      put(m, 'darkGlass', bx(L / 2 - 2.6, L / 2 - 0.15, 2.85 * k, 3.6 * k, S.W + 0.04));
      put(m, 'red', bx(L / 2 - 0.2, L / 2 + 0.15, 0.8 * k, 1.35 * k, S.W));
      put(m, 'red', bx(-L / 2 - 0.15, -L / 2 + 0.2, 0.8 * k, 1.35 * k, S.W));
      for (const s of [-1, 1]) bogie(m, s * (L / 2 - 2.8), hg, 2.8, 0.5);
      break;
    }
    case 'emu': carriage(m, S.L, S.W, 'paintMaroon', 'cream', 'darkConcrete', { half: hg }); put(m, 'darkSteel', bx(-2, 2, 4.0, 4.5, 1.2)); break;
    case 'coachMaroon': carriage(m, S.L, S.W, 'paintMaroon', 'paintMaroon', 'darkConcrete', { trim: 'paintYellow', half: hg }); break;
    case 'coachWood': carriage(m, S.L, S.W, 'bronze', 'bronze', 'darkConcrete', { trim: 'cream', h: 2.6, half: hg, win: 'black' }); break;
    case 'coachHill': carriage(m, S.L, S.W, 'paintBlue', 'cream', 'darkConcrete', { h: 2.4, y0: 0.9, half: hg }); break;
    case 'inspection': carriage(m, S.L, S.W, 'cream', 'cream', 'roofRed', { trim: 'paintMaroon', h: 2.5, half: hg }); break;
    case 'restaurant': carriage(m, S.L, S.W, 'red', 'steel', 'darkConcrete', { trim: 'white', h: 2.85, half: hg }); break;
    case 'coachDD': {
      // the 1860s double-deck carriage: a low wooden body, an open upper deck with a light roof on posts
      const L = S.L;
      put(m, 'bronze', bx(-L / 2, L / 2, 0.9, 2.7, S.W));
      put(m, 'black', bx(-L / 2 + 0.6, L / 2 - 0.6, 1.8, 2.4, S.W + 0.04));
      put(m, 'cream', bx(-L / 2, L / 2, 2.7, 2.85, S.W + 0.1));
      for (let x = -L / 2 + 0.3; x <= L / 2 - 0.29; x += 1.6) for (const s of [-1, 1]) put(m, 'bronze', bx(x - 0.06, x + 0.06, 2.85, 4.0, 0.12, s * (S.W / 2 - 0.1)));
      put(m, 'darkConcrete', bx(-L / 2 - 0.1, L / 2 + 0.1, 4.0, 4.12, S.W + 0.15));
      wheels(m, [-L / 2 + 2.0, L / 2 - 2.0], 0.5, hg + 0.1);
      put(m, 'black', bx(-L / 2 + 1, L / 2 - 1, 0.55, 0.9, S.W - 0.3));
      break;
    }
    case 'wagon': {
      const L = S.L;
      put(m, 'brick', bx(-L / 2, L / 2, 1.1, 3.4, S.W));
      put(m, 'darkConcrete', bx(-L / 2 - 0.05, L / 2 + 0.05, 3.4, 3.55, S.W + 0.08));
      put(m, 'black', bx(-L / 2, L / 2, 0.7, 1.1, S.W - 0.2));
      wheels(m, [-L / 2 + 2.0, L / 2 - 2.0], 0.5, hg + 0.1);
      break;
    }
    case 'tank': {
      const L = S.L;
      put(m, 'black', cylX(1.25, -L / 2 + 0.4, L / 2 - 0.4, 2.35, 12));
      put(m, 'black', cylY(0.4, 0.4, 3.5, 3.9, 0));
      put(m, 'black', bx(-L / 2, L / 2, 0.7, 1.15, S.W - 0.2));
      wheels(m, [-L / 2 + 2.0, L / 2 - 2.0], 0.5, hg + 0.1);
      break;
    }
    case 'crane': {
      // the hand-operated breakdown crane: a yellow cab on a four-wheel truck, a lattice jib resting on a jib wagon
      const L = S.L;
      put(m, 'black', bx(-L / 2, L / 2, 0.7, 1.15, S.W - 0.2));
      put(m, 'paintYellow', bx(-1.8, 1.6, 1.15, 3.3, 2.6));
      put(m, 'darkConcrete', bx(-1.95, 1.75, 3.3, 3.45, 2.8));
      put(m, 'paintYellow', bx(1.6, L / 2 + 2.0, 2.4, 2.75, 0.45, 0.45));
      put(m, 'paintYellow', bx(1.6, L / 2 + 2.0, 2.4, 2.75, 0.45, -0.45));
      put(m, 'black', cylY(0.08, 0.08, 1.2, 2.4, L / 2 + 1.8));
      wheels(m, [-L / 2 + 1.6, L / 2 - 1.6], 0.48, hg + 0.1);
      break;
    }
    case 'fowler': {
      // the 1895 Fowler ploughing engine: a boiler on big rear wheels, a winding drum below, a tall chimney
      put(m, 'paintGreen', cylX(0.5, -1.6, 1.6, 1.75, 10));
      put(m, 'black', cylY(0.15, 0.13, 2.1, 3.6, 1.45));
      put(m, 'paintGreen', bx(-2.3, -1.4, 1.2, 2.7, 1.6));
      put(m, 'black', bx(-2.4, -1.3, 2.7, 2.85, 1.8));
      put(m, 'darkSteel', cylY(0.6, 0.6, 0.35, 0.95, -0.3));
      for (const s of [-1, 1]) {
        put(m, 'red', flat(new THREE.CylinderGeometry(0.95, 0.95, 0.35, 14)).rotateX(Math.PI / 2).translate(-1.6, 0.95, s * 1.05));
        put(m, 'red', flat(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 10)).rotateX(Math.PI / 2).translate(1.5, 0.55, s * 0.85));
      }
      break;
    }
  }
  return m;
}

// ------------------------------------------------------------------------------------------- the model

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const I = new Inst(kit);
  const R = rng(2002);
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);

  // obstacles the illustrated parts must keep clear of: every building and footprint the tiles keep, and the roads
  // satellite footprint ids carry a suffix in the record (o-xxxxxxxx-xxxx-xx): match them by their stem
  const byStem = (stem: string): LocalFeature | undefined => kit.features(lm, (f) => f.id === stem || f.id.startsWith(`${stem}-`))[0];
  const isMapped = (id: string) => MAPPED.some(([stem]) => id === stem || id.startsWith(`${stem}-`));
  const blocks: V2[][] = kit.features(lm, (f) => (f.k === 'building' || f.k === 'footprint') && !!f.r && !isMapped(f.id)).map((f) => f.ring!);
  const roads: V2[][] = kit.features(lm, 'road').map((f) => f.line ?? []).filter((l) => l.length > 1);
  const nearLine = (p: V2, lines: V2[][]) => {
    let best = Infinity;
    for (const l of lines) for (let i = 0; i + 1 < l.length; i++) {
      const a = l[i], b = l[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / L2));
      best = Math.min(best, Math.hypot(a[0] + ex * t - p[0], a[1] + ez * t - p[1]));
    }
    return best;
  };
  const taken: { c: V2; t: V2; hl: number; hw: number }[] = [];
  const path = kit.feature(lm, PATH)?.line ?? [];
  // the toy train's loop: a round-cornered loop through the open ground west of the galleries (route illustrated)
  const TL = { x0: -118, x1: -38, z0: -30, z1: 38, r: 11 };
  const loop: V2[] = [];
  {
    const { x0, x1, z0, z1, r } = TL;
    const arc = (cx: number, cz: number, a0: number) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * (Math.PI / 2); loop.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
    arc(x1 - r, z1 - r, 0); arc(x0 + r, z1 - r, Math.PI / 2); arc(x0 + r, z0 + r, Math.PI); arc(x1 - r, z0 + r, (3 * Math.PI) / 2);
  }
  const loopClosed = [...loop, loop[0]];
  const rectPts = (c: V2, t: V2, hl: number, hw: number): V2[] => {
    const n: V2 = [-t[1], t[0]];
    const out: V2[] = [];
    for (let i = -2; i <= 2; i++) for (const s of [-1, 0, 1]) out.push([c[0] + t[0] * hl * (i / 2) + n[0] * hw * s, c[1] + t[1] * hl * (i / 2) + n[1] * hw * s]);
    return out;
  };
  const free = (c: V2, t: V2, hl: number, hw: number, margin = 1.5) => {
    for (const p of rectPts(c, t, hl, hw)) {
      if (blocks.some((b) => inRing(p, b) || edgeDist(p, b) < margin)) return false;
      if (nearLine(p, roads) < 5.5) return false;
      if (path.length > 1 && nearLine(p, [path]) < 3.2) return false;
      if (nearLine(p, [loopClosed]) < 2.6) return false;
    }
    for (const o of taken) if (Math.hypot(c[0] - o.c[0], c[1] - o.c[1]) < hl + o.hl + 1.0 && Math.abs((c[0] - o.c[0]) * -o.t[1] + (c[1] - o.c[1]) * o.t[0]) < hw + o.hw + 1.2) return false;
    return true;
  };

  // ---------------------------------------------------------------- display tracks and exhibits
  const partsCache = new Map<Kind, PartMap>();
  const sleeper = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const exhibit = (kind: Kind, c: V2, t: V2, scale = 1) => {
    const S = SPEC[kind], L = S.L * scale, ang = Math.atan2(-t[1], t[0]);
    const y = Math.max(gy(c[0] - t[0] * L / 2, c[1] - t[1] * L / 2), gy(c[0] + t[0] * L / 2, c[1] + t[1] * L / 2), gy(c[0], c[1]));
    const yr = y + 0.42;                                          // rail top over a low ballast bed
    if (S.g > 0) {
      const a: V2 = [c[0] - t[0] * (L / 2 + 1.2), c[1] - t[1] * (L / 2 + 1.2)], b: V2 = [c[0] + t[0] * (L / 2 + 1.2), c[1] + t[1] * (L / 2 + 1.2)];
      P.beam('weathered', a, b, y - 0.5, y + 0.25, S.g + 1.6);
      const n: V2 = [-t[1], t[0]];
      for (const s of [-1, 1]) P.beam('steel', [a[0] + n[0] * s * S.g / 2, a[1] + n[1] * s * S.g / 2], [b[0] + n[0] * s * S.g / 2, b[1] + n[1] * s * S.g / 2], y + 0.25, yr, 0.08);
      const ns = Math.floor((L + 2.4) / 0.9);
      for (let i = 0; i <= ns; i++) {
        const u = -(L / 2 + 1.2) + (i * (L + 2.4)) / ns;
        I.add('sleeper', sleeper, kit.mat('darkConcrete'), tm(c[0] + t[0] * u, y + 0.2, c[1] + t[1] * u, ang, 0.24, 0.12, S.g + 0.9));
      }
      // buffer stops at both ends
      for (const s of [-1, 1]) P.beam('red', [c[0] + t[0] * s * (L / 2 + 1.0) + n[0] * -0.9, c[1] + t[1] * s * (L / 2 + 1.0) + n[1] * -0.9],
        [c[0] + t[0] * s * (L / 2 + 1.0) + n[0] * 0.9, c[1] + t[1] * s * (L / 2 + 1.0) + n[1] * 0.9], y + 0.25, yr + 0.75, 0.35);
    } else {
      P.beam('stone', [c[0] - t[0] * (L / 2 + 1), c[1] - t[1] * (L / 2 + 1)], [c[0] + t[0] * (L / 2 + 1), c[1] + t[1] * (L / 2 + 1)], y - 0.4, y + 0.2, S.W + 1.4);
    }
    let parts = partsCache.get(kind);
    if (!parts) { parts = kindParts(kind); partsCache.set(kind, parts); }
    const m = tm(c[0], S.g > 0 ? yr : y + 0.2, c[1], ang, scale, 1, 1);
    for (const [mat, geos] of parts) {
      I.add(`ex:${kind}:${mat}`, () => kit.merge(geos.map((g) => g.clone())), kit.mat(mat), m);
    }
    taken.push({ c, t, hl: L / 2 + 1.2, hw: Math.max(S.W, S.g + 1.6) / 2 });
  };

  // the five mapped vehicles, each on its footprint, along its long axis; their mean axis lines up the others
  const axes: V2[] = [];
  for (const [id, kind] of MAPPED) {
    const f = byStem(id);
    if (!f?.ring || f.ring.length < 4) continue;
    const r = f.ring;
    const e0: V2 = [r[1][0] - r[0][0], r[1][1] - r[0][1]], e1: V2 = [r[2][0] - r[1][0], r[2][1] - r[1][1]];
    const l0 = Math.hypot(...e0), l1 = Math.hypot(...e1);
    let t: V2 = l0 >= l1 ? [e0[0] / l0, e0[1] / l0] : [e1[0] / l1, e1[1] / l1];
    if (t[0] < 0) t = [-t[0], -t[1]];
    axes.push(t);
    const c: V2 = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
    exhibit(kind, c, t, Math.max(0.75, Math.min(1.3, Math.max(l0, l1) / SPEC[kind].L)));
  }
  const ax: V2 = axes.length ? (() => { const sx = axes.reduce((a, t) => a + t[0], 0), sz = axes.reduce((a, t) => a + t[1], 0), l = Math.hypot(sx, sz) || 1; return [sx / l, sz / l] as V2; })() : [0.94, 0.34];
  const an: V2 = [-ax[1], ax[0]];

  // the rest in tidy display lines parallel to the mapped ones, on free ground within 30 m of the footway (illustrated)
  const cycle: Kind[] = ['steamBG', 'coachMaroon', 'dieselBlue', 'steamMG', 'emu', 'inspection', 'wagon', 'dieselBG', 'coachDD', 'steamBG',
    'tank', 'coachMaroon', 'steamMG', 'dieselBlue', 'coachWood', 'emu', 'steamBG', 'wagon', 'inspection', 'coachHill', 'dieselBG', 'steamMG',
    'coachMaroon', 'tank', 'steamBG', 'emu', 'dieselBlue', 'coachDD', 'wagon', 'steamMG', 'coachMaroon', 'inspection'];
  let ci = 0;
  if (path.length > 1) {
    const PL = lineLength(path);
    // the lines: every 7.5 m across the axis, through the extent of the footway
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const p of path) { const u = p[0] * ax[0] + p[1] * ax[1], v = p[0] * an[0] + p[1] * an[1]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const nearPath = (c: V2) => {
      let best = Infinity;
      for (let i = 0; i + 1 < path.length; i++) {
        const a = path[i], b = path[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1;
        const t = Math.max(0, Math.min(1, ((c[0] - a[0]) * ex + (c[1] - a[1]) * ez) / L2));
        best = Math.min(best, Math.hypot(a[0] + ex * t - c[0], a[1] + ez * t - c[1]));
      }
      return best;
    };
    void PL;
    for (let v = v0 - 30; v <= v1 + 30 && ci < cycle.length; v += 7.5) {
      for (let u = u0 - 10; u <= u1 + 10 && ci < cycle.length; u += 2) {
        const kind = cycle[ci % cycle.length], S = SPEC[kind], hl = S.L / 2 + 1.2;
        const cu = u + hl, c: V2 = [ax[0] * cu + an[0] * v, ax[1] * cu + an[1] * v];
        if (nearPath(c) > 28) continue;
        if (!free(c, ax, hl, Math.max(S.W, S.g + 1.6) / 2)) continue;
        exhibit(kind, c, ax);
        ci++;
        u += 2 * hl + 1.5;
      }
    }
    // the paved footway itself (red and grey pavers), raised a little over the ground
    strip(P, 'terracotta', path, 2.4, gy, 0.1, 'weathered');
  }

  // ---------------------------------------------------------------- the coach restaurant near the entrance (illustrated)
  const access = kit.feature(lm, ACCESS)?.line ?? [];
  if (access.length > 1) {
    // a little way in from New Avadi Road, beside the access road
    const { p, t } = alongLine(access, 30);
    const n: V2 = [-t[1], t[0]];
    for (const off of [-12, 12, -18, 18]) {
      const c: V2 = [p[0] + n[0] * off, p[1] + n[1] * off];
      if (free(c, t, 13.2, 2.2)) { exhibit('restaurant', c, t); break; }
    }
  }

  // ---------------------------------------------------------------- the toy train: a narrow-gauge loop, its train and station
  {
    const { x0, x1, z0, z1, r } = TL;
    const closed = loopClosed, L = lineLength(closed);
    const gauge = 0.61;
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i], b = loop[(i + 1) % loop.length], ya = gy(a[0], a[1]), yb = gy(b[0], b[1]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.05) continue;
      const n: V2 = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
      P.beam('weathered', a, b, Math.min(ya, yb) - 0.35, Math.max(ya, yb) + 0.12, 1.5);
      for (const s of [-1, 1]) P.beam('steel', [a[0] + n[0] * s * gauge / 2, a[1] + n[1] * s * gauge / 2], [b[0] + n[0] * s * gauge / 2, b[1] + n[1] * s * gauge / 2], Math.max(ya, yb) + 0.12, Math.max(ya, yb) + 0.24, 0.06);
    }
    for (let s = 0; s < L; s += 0.85) {
      const { p, t } = alongLine(closed, s);
      I.add('ttSleeper', sleeper, kit.mat('darkConcrete'), tm(p[0], gy(p[0], p[1]) + 0.04, p[1], Math.atan2(-t[1], t[0]), 0.18, 0.09, 1.1));
    }
    // the train: an engine (white, yellow and blue, chevrons on the buffer beam) and four open yellow cars
    const s0 = (x1 - x0 - 2 * r) + 0.5 * (z1 - z0 - 2 * r) + r * Math.PI;   // on the south straight, running west
    for (let k = 0; k < 5; k++) {
      const { p, t } = alongLine(closed, s0 + k * 3.4);
      const ang = Math.atan2(-t[1], t[0]), y = gy(p[0], p[1]) + 0.24;
      if (k === 0) {
        I.add('ttEngine', () => flat(new THREE.BoxGeometry(2.8, 1.4, 1.25)).translate(0, 0.95, 0), kit.mat('white'), tm(p[0], y, p[1], ang));
        I.add('ttCab', () => flat(new THREE.BoxGeometry(1.1, 0.75, 1.25)).translate(-0.85, 2.0, 0), kit.mat('paintYellow'), tm(p[0], y, p[1], ang));
        I.add('ttNose', () => flat(new THREE.BoxGeometry(0.3, 0.45, 1.3)).translate(1.45, 0.5, 0), kit.mat('paintYellow'), tm(p[0], y, p[1], ang));
        I.add('ttStripe', () => flat(new THREE.BoxGeometry(2.82, 0.18, 1.27)).translate(0, 1.35, 0), kit.mat('paintBlue'), tm(p[0], y, p[1], ang));
      } else {
        I.add('ttCar', () => flat(new THREE.BoxGeometry(2.8, 0.8, 1.3)).translate(0, 0.75, 0), kit.mat('paintYellow'), tm(p[0], y, p[1], ang));
        I.add('ttRoof', () => flat(new THREE.BoxGeometry(2.9, 0.08, 1.4)).translate(0, 2.0, 0), kit.mat('paintYellow'), tm(p[0], y, p[1], ang));
        I.add('ttPost', () => {
          const g = [-1.3, 1.3].flatMap((x) => [-0.6, 0.6].map((z) => new THREE.BoxGeometry(0.06, 0.85, 0.06).translate(x, 1.57, z)));
          return kit.merge(g);
        }, kit.mat('white'), tm(p[0], y, p[1], ang));
      }
      I.add('ttWheels', () => flat(new THREE.BoxGeometry(2.2, 0.3, 0.8)).translate(0, 0.2, 0), kit.mat('black'), tm(p[0], y, p[1], ang));
    }
    // the station: a platform and a curved sheet roof on posts, on the north straight
    {
      const { p, t } = alongLine(closed, 0.5 * (z1 - z0 - 2 * r) + r * Math.PI / 2 + 0.5 * (x1 - x0 - 2 * r));
      const n: V2 = [-t[1], t[0]], ang = Math.atan2(-t[1], t[0]), y = gy(p[0], p[1]);
      const pc: V2 = [p[0] + n[0] * 3.0, p[1] + n[1] * 3.0];
      P.add('pinkStone', flat(new THREE.BoxGeometry(14, 0.75, 3.6)).translate(0, 0.0, 0).rotateY(ang).translate(pc[0], y, pc[1]));
      for (const u of [-6, -2, 2, 6]) P.add('darkSteel', flat(new THREE.CylinderGeometry(0.08, 0.08, 2.9, 6)).translate(u, 1.75, 1.2).rotateY(ang).translate(pc[0], y, pc[1]));
      const roofG = new THREE.CylinderGeometry(4.4, 4.4, 15, 12, 1, true, -0.55, 1.1).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
      roofG.translate(0, -4.4, 0.4).rotateY(ang).translate(pc[0], y + 3.4, pc[1]);
      P.add('steel', flat(roofG));
    }
  }

  // ---------------------------------------------------------------- the entrance gateway on the access road, with the name
  if (access.length > 1) {
    const { p, t } = alongLine(access, 18);
    const n: V2 = [-t[1], t[0]], y = gy(p[0], p[1]);
    const ang = Math.atan2(n[0], n[1]);
    for (const s of [-1, 1]) {
      const q: V2 = [p[0] + n[0] * s * 4.6, p[1] + n[1] * s * 4.6];
      P.add('cream', flat(new THREE.BoxGeometry(1.1, 6.4, 1.1)).translate(0, 2.8, 0).rotateY(ang).translate(q[0], y, q[1]));
      P.add('paintMaroon', flat(new THREE.BoxGeometry(1.3, 0.35, 1.3)).translate(0, 6.15, 0).rotateY(ang).translate(q[0], y, q[1]));
      P.add('lamp', flat(new THREE.IcosahedronGeometry(0.22, 1)).translate(q[0], y + 6.6, q[1]));
    }
    P.add('paintMaroon', flat(new THREE.BoxGeometry(10.4, 1.5, 0.6)).translate(0, 5.3, 0).rotateY(ang).translate(p[0], y, p[1]));
    for (const side of [1, -1]) {
      const sign = kit.textPanel('CHENNAI RAIL MUSEUM', { height: 0.95, color: '#fff4d6', bg: null, glow: 0.8, font: 'Arial, Helvetica, sans-serif' });
      sign.rotation.y = side > 0 ? Math.atan2(t[0], t[1]) + Math.PI : Math.atan2(t[0], t[1]);
      sign.position.set(p[0] - t[0] * side * 0.31, y + 5.3, p[1] - t[1] * side * 0.31);
      group.add(sign);
    }
  }

  // ---------------------------------------------------------------- trees in the open ground (illustrated)
  const grove = new Grove(kit, lm, 2016);
  if (path.length > 1) {
    const PL = lineLength(path);
    for (let s = 4; s < PL; s += 9) {
      const { p, t } = alongLine(path, s);
      const n: V2 = [-t[1], t[0]];
      for (const off of [4.6, -4.6]) {
        const c: V2 = [p[0] + n[0] * (off + (R() - 0.5) * 2), p[1] + n[1] * (off + (R() - 0.5) * 2)];
        if (R() < 0.35) continue;
        if (blocks.some((b) => inRing(c, b) || edgeDist(c, b) < 3)) continue;
        if (taken.some((o) => Math.hypot(c[0] - o.c[0], c[1] - o.c[1]) < o.hl + 2)) continue;
        if (R() < 0.3) grove.palm(c[0], c[1]); else grove.tree(c[0], c[1], 3.5 + R() * 3.5);
      }
    }
    // big shade trees over the rest of the grounds (the satellite view shows them under a near-continuous canopy)
    const clearOf = (c: V2) => taken.every((o) => {
      const dx = c[0] - o.c[0], dz = c[1] - o.c[1];
      return Math.abs(dx * o.t[0] + dz * o.t[1]) > o.hl + 2.5 || Math.abs(-dx * o.t[1] + dz * o.t[0]) > o.hw + 3.5;
    });
    for (let x = -165; x <= 30; x += 13) {
      for (let z = -45; z <= 70; z += 13) {
        const c: V2 = [x + (R() - 0.5) * 7, z + (R() - 0.5) * 7];
        if (nearLine(c, [path]) > 30 || nearLine(c, [path]) < 4) continue;
        if (nearLine(c, roads) < 7 || nearLine(c, [loopClosed]) < 4.5) continue;
        if (blocks.some((b) => inRing(c, b) || edgeDist(c, b) < 4)) continue;
        if (!clearOf(c)) continue;
        grove.tree(c[0], c[1], 4.5 + R() * 3.5, 9 + R() * 5);
      }
    }
  }

  P.build(group);
  I.build(group);
  grove.build(group);
  return {
    group,
    notes: `The Chennai Rail Museum's outdoor exhibits on their display tracks along the mapped footway (five vehicles on their own satellite footprints, ${ci + 1} more illustrated), the toy train's loop and station, and the gateway on the access road. `
      + 'Exhibit types and liveries follow the museum\'s list and photographs; their places, the toy-train route and the gateway are illustrated, and the galleries stay with the tiles.',
  };
}
