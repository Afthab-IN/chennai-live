// Kailasanathar (Rajasimhesvara) Temple, Kanchipuram (c. 685 to 705, Narasimhavarman II Rajasimha; the front added by
// his son Mahendravarman III): the earliest great structural temple of Kanchi, all in warm sandstone on a granite
// base, once plastered and painted. A lofty pyramidal vimana of four storeys over the sanctum (the 16-faceted black
// linga), ringed at its foot by seven attached shrines, its octagonal sikhara with Nandis at the corners below it; the
// mahamandapa in front, first detached and later joined by an ardhamandapa. The large court is lined on every side
// with a continuous series of 58 small cells (devakulikas), each with its own tiny vimana, and the outside of the
// wall carries rows of rearing yali (vyala) pilasters with riders. East of it a lesser court: the Mahendravarmesvara
// shrine stands in the middle of the wall between the two courts, and along the east face runs a row of eight small
// shrines with towers, six on one side of the entrance and two on the other (the rest never built), the entrance
// gateway between them being an early, plastered gopura with a barrel-vaulted top. A blocked gateway with a small
// tower sits in the middle of the west wall.
//
// MAPPED (read from the record at build time): the site r8388199, whose outline gives the large court (about 48 x 29 m),
// the Mahendravarmesvara shrine where it steps out between the courts, and the row of front shrines (its east edge
// is taken where the mapped corner is, ignoring the stray south-east spike that joins a footpath); the main temple
// w598612418 (the court's hole), split by its outline into the vimana block, the ardhamandapa and the mahamandapa.
// The temple axis follows the mapped outline (about 17 degrees off true east, as OSM draws it).
// ILLUSTRATED: all heights (the vimana is drawn about 17 m; no published height was found), the cells' size and the
// way the 58 are shared out along the walls, the shrines' tops, pilaster rhythm, plaster patches and night lights.
// Sources: Wikipedia "Kailasanathar Temple, Kanchipuram" (58 shrines on the inner face of the compound wall, granite
// foundations and sandstone, four-storey vimana, the mandapa joined later, lions on the pillars, plastered gopuram
// walls, Mahendravarman III's facade); A. Rea, Pallava Architecture (1909, ASI New Imperial Series 34: the large and
// lesser courts, the cells each with a small tower, the Mahendravarmesvara shrine in the dividing wall, the eight
// shrines six on the right and two on the left of the entrance, the blocked west gateway, yali pilasters with riders,
// the octagonal sikhara); veludharan.blogspot.com (east facing, the two-tier entrance with five stupis); inditales.com
// (Nandis round the top of the vimana, the row of shrines like a screen).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { GB, Pal, type V2, adhishthana, crown, floodlight, hara, kapota, place, shalaRoof, slab, vimana } from './_pallava';

const MAIN = 'w598612418';

/** The z-range where the vertical line at x crosses a ring (the outline's width there). */
function spanAt(r: V2[], x: number): [number, number] {
  const zs: number[] = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    if ((a[0] > x) !== (b[0] > x)) zs.push(a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
  }
  return zs.length >= 2 ? [Math.min(...zs), Math.max(...zs)] : [-5, 5];
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Pal(kit, 705);
  const ss = 'sandstone', base = 'granite', dark = 'darkGranite', lime = 'cream', fig = 'weathered';
  const E = Math.PI / 2; // facing the temple's east (the mapped front, model +x)

  // ------------------------------------------------------------------ the plan from the mapped outline
  const R = kit.ringLocal(lm);
  const xs = R.map((p) => p[0]);
  const x0 = R.length ? Math.min(...xs) : -33.8;
  const beyond = R.filter((p) => p[0] > x0 + 20);
  const xminB = beyond.length ? Math.min(...beyond.map((p) => p[0])) : 13.8;
  const eastWall = beyond.filter((p) => p[0] < xminB + 1);
  const x1 = eastWall.length ? eastWall.reduce((s, p) => s + p[0], 0) / eastWall.length : 13.8;
  const court = R.filter((p) => p[0] <= x1 + 1);
  const zN = court.length ? Math.min(...court.map((p) => p[1])) : -14.5, zS = court.length ? Math.max(...court.map((p) => p[1])) : 14.3;
  const neckPts = R.filter((p) => p[0] > x1 + 1 && p[0] < x1 + 8 && Math.abs(p[1]) < 9);
  const nx1 = neckPts.length ? Math.max(...neckPts.map((p) => p[0])) : x1 + 5.6;
  const nz0 = neckPts.length ? Math.min(...neckPts.map((p) => p[1]), -4) : -5.8, nz1 = neckPts.length ? Math.max(...neckPts.map((p) => p[1]), 4) : 6.0;
  const scr = R.filter((p) => p[0] > nx1 + 1.5);
  const sxE = scr.length ? scr.map((p) => p[0]).sort((a, b) => a - b)[Math.floor((scr.length - 1) / 2)] : nx1 + 5.4;
  const scrIn = R.filter((p) => p[0] > nx1 - 0.6 && p[0] < sxE + 1);
  const sz0 = scrIn.length ? Math.min(...scrIn.map((p) => p[1])) : -19, sz1 = scrIn.length ? Math.max(...scrIn.map((p) => p[1])) : 12.6;

  // the main temple's outline: vimana block, ardhamandapa and mahamandapa by where its width changes
  const mainR = kit.feature(lm, MAIN)?.ring ?? [[-28.1, 6.3], [-12.8, 6.8], [-12.3, 6.6], [-4.3, 6.8], [-4.2, 5.1], [3.4, 5.5], [3.9, -5.6],
    [-5.2, -5.8], [-5.2, -4.2], [-12.4, -4.4], [-12.3, -7.8], [-27.5, -8.3]] as V2[];
  const mx0 = Math.min(...mainR.map((p) => p[0])), mx1 = Math.max(...mainR.map((p) => p[0]));
  const span0 = spanAt(mainR, mx0 + 1.5);
  const halfV = (span0[1] - span0[0]) / 2, axisZ = (span0[0] + span0[1]) / 2;
  // the vimana block ends where the outline steps in; the hall begins at the next step
  const wide = mainR.filter((p) => Math.abs(p[1] - axisZ) > halfV * 0.82);
  const vx1 = wide.length ? Math.max(...wide.map((p) => p[0])) : mx0 + 16;
  const mid = mainR.filter((p) => p[0] > vx1 + 1.5 && p[0] < mx1 - 2.5);
  const mmx0 = mid.length ? mid.reduce((s, p) => s + p[0], 0) / mid.length : mx1 - 9;
  const [az0, az1] = spanAt(mainR, (vx1 + mmx0) / 2);
  const [mz0, mz1] = spanAt(mainR, (mmx0 + mx1) / 2);

  // ------------------------------------------------------------------ the large court: walls, 58 cells with tiny vimanas
  const WALL_H = 3.5, CELL_D = 1.9, T = 0.9;
  const cz0 = zN + T + CELL_D, cz1 = zS - T - CELL_D; // the inner court's north and south faces
  // paving of the court, a little above the street
  P.box('stone', undefined, x0 + T, -1.2, zN + T, x1 - T, 0.25, zS - T);
  // the outer wall ring with a plinth course and the coping
  const walls: [V2, V2][] = [[[x0, zN + T / 2], [x1, zN + T / 2]], [[x0, zS - T / 2], [x1, zS - T / 2]], [[x0 + T / 2, zN], [x0 + T / 2, zS]]];
  const eastSegs: [V2, V2][] = [[[x1 - T / 2, zN], [x1 - T / 2, nz0]], [[x1 - T / 2, nz1], [x1 - T / 2, nz1 + 0.2]],
    [[x1 - T / 2, nz1 + 2.0], [x1 - T / 2, zS]]];
  for (const [a, b] of [...walls, ...eastSegs]) {
    slab(P, base, undefined, a, b, -1.5, 0.7, T + 0.3);
    slab(P, ss, undefined, a, b, 0.7, WALL_H, T);
    slab(P, ss, undefined, a, b, WALL_H, WALL_H + 0.25, T + 0.25);
  }
  // rows of rearing yali pilasters on the outside of the wall
  {
    const step = 2.3;
    const runs: [V2, V2, number][] = [
      [[x0, zN], [x1, zN], Math.PI], [[x0, zS], [x1, zS], 0], [[x0, zN], [x0, zS], -E],
      [[x1, zN], [x1, nz0], E], [[x1, nz1 + 2.0], [x1, zS], E],
    ];
    for (const [a, b, face] of runs) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const k = Math.floor(len / step);
      for (let i = 1; i < k; i++) {
        const t = i / k, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
        if (face === -E && Math.abs(z - axisZ) < 2.6) continue; // the west gateway
        P.put('vyala', ss, undefined, x, 0.7, z, face, 0.9, WALL_H - 0.8, 0.9);
      }
    }
  }
  // the cells: a block of rooms round the inside of the wall, each with a doorway, a sculpted panel, yali pilasters
  // and its own tiny vimana; 58 shared out along the four sides by length, leaving the gateways free
  {
    const cellH = 2.5, door: V2 = [nz1 + 0.2, nz1 + 2.0];
    const sides: { a: V2; b: V2; face: number; gaps: V2[]; n: number }[] = [
      { a: [x0 + T, zN + T + CELL_D / 2], b: [x1 - T, zN + T + CELL_D / 2], face: 0, gaps: [], n: 22 },
      { a: [x0 + T, zS - T - CELL_D / 2], b: [x1 - T, zS - T - CELL_D / 2], face: Math.PI, gaps: [], n: 22 },
      { a: [x0 + T + CELL_D / 2, cz0], b: [x0 + T + CELL_D / 2, cz1], face: E, gaps: [[axisZ - cz0 - 1.7, axisZ - cz0 + 1.7]], n: 10 },
      { a: [x1 - T - CELL_D / 2, cz0], b: [x1 - T - CELL_D / 2, cz1], face: -E, gaps: [[nz0 - cz0 - 0.6, door[1] - cz0 + 0.3]], n: 4 },
    ];
    let count = 0;
    for (const sd of sides) {
      const len = Math.hypot(sd.b[0] - sd.a[0], sd.b[1] - sd.a[1]);
      const ux = (sd.b[0] - sd.a[0]) / len, uz = (sd.b[1] - sd.a[1]) / len;
      // the usable runs between the gaps
      const runs: V2[] = [];
      let s0 = 0;
      for (const [g0, g1] of sd.gaps) { if (g0 > s0 + 0.5) runs.push([s0, Math.max(s0, g0)]); s0 = Math.min(len, g1); }
      if (len > s0 + 0.5) runs.push([s0, len]);
      const total = runs.reduce((t, r) => t + r[1] - r[0], 0);
      let left = sd.n;
      runs.forEach((r, ri) => {
        const rl = r[1] - r[0];
        const n = ri === runs.length - 1 ? left : Math.max(1, Math.round((sd.n * rl) / total));
        left -= n;
        const pitch = rl / Math.max(1, n);
        const L = place(sd.a[0] + ux * (r[0] + rl / 2), 0, sd.a[1] + uz * (r[0] + rl / 2), sd.face);
        const blk = new GB();
        blk.box(-rl / 2, 0.25, -CELL_D / 2, rl / 2, cellH, CELL_D / 2);
        P.gb(ss, blk, L);
        kapota(P, ss, L.clone().multiply(place(0, 0, 0.12, 0)), rl, CELL_D - 0.1, cellH, 0.3, 0.18);
        const pil = new GB(), dk = new GB();
        for (let i = 0; i <= n; i++) pil.box(-rl / 2 + i * pitch - 0.14, 0.25, CELL_D / 2 - 0.02, -rl / 2 + i * pitch + 0.14, cellH - 0.05, CELL_D / 2 + 0.1, false);
        for (let i = 0; i < n; i++) dk.box(-rl / 2 + (i + 0.5) * pitch - 0.42, 0.3, CELL_D / 2 - 0.02, -rl / 2 + (i + 0.5) * pitch + 0.42, 1.75, CELL_D / 2 + 0.03);
        P.gb(ss, pil, L);
        P.gb(dark, dk, L);
        for (let i = 0; i < n; i++) {
          const C = L.clone().multiply(place(-rl / 2 + (i + 0.5) * pitch, 0, 0, 0));
          P.put('figure', fig, C, 0, 0.35, CELL_D / 2 - 0.25, 0, 0.55, 1.2, 0.4);
          // the tiny vimana on the cell: alternating domed kutas and barrel-roofed shalas, a few still plastered
          const mat: MatName = P.rand() < 0.12 ? lime : ss;
          P.put(count % 2 ? 'shala' : 'kuta', mat, C, 0, cellH + 0.3, -0.05, 0, count % 2 ? pitch * 0.8 : Math.min(1.25, pitch * 0.62), 1.25, 1.25);
          count++;
        }
      });
    }
  }

  // the blocked west gateway with its small tower over the wall
  {
    const M = place(x0 + T / 2, 0, axisZ, -E);
    const g = new GB();
    g.box(-2.0, -1.5, -1.0, 2.0, WALL_H + 0.6, 1.4);
    P.gb(ss, g, M);
    P.box(dark, M, -0.8, 0.3, 1.38, 0.8, 2.6, 1.42);
    kapota(P, ss, M, 4.0, 2.4, WALL_H + 0.6, 0.35, 0.2);
    shalaRoof(P, ss, M.clone().multiply(place(0, 0, 0.2, 0)), 3.2, 1.8, WALL_H + 0.95, 1.4, { stupis: 3 });
  }

  // ------------------------------------------------------------------ the main vimana with its seven attached shrines
  const vw = Math.min(10.4, (vx1 - mx0) * 0.66), vcx = (mx0 + vx1) / 2;
  const V = vimana(P, {
    x: vcx, z: axisZ, face: E, w: vw, plinth: 1.2, wall: 3.9, talas: 4, upper: 2.3, shrink: 0.88, inset: 0.115,
    haras: [true, true, true, false], top: 'nandi', crown: 'oct', grivaH: 1.15, crownR: 1.55, crownH: 1.9, stupi: 1.3,
    mat: ss, trim: ss, dark, fig, door: false, vyala: true, bays: 3, haraSize: 0.18, niche: fig, wash: 1,
  });
  {
    // four corner shrines (kutas) and three axial ones (shalas) on the north, west and south, joined to the base
    const half = vw / 2, out = Math.min(2.6, ((vx1 - mx0) - vw) / 2 + 0.2), oz = Math.min(2.6, (2 * halfV - vw) / 2 + 0.2);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const cx = vcx + sx * (half + out / 2 - 0.3), cz = axisZ + sz * (half + oz / 2 - 0.3);
      const M = place(cx, 0, cz, E);
      adhishthana(P, base, M, out + 0.4, oz + 0.4, -1.5, 1.0, ss);
      P.box(ss, M, -(out + 0.2) / 2, 1.0, -(oz + 0.2) / 2, (out + 0.2) / 2, 3.6, (oz + 0.2) / 2);
      const y = kapota(P, ss, M, out + 0.2, oz + 0.2, 3.6, 0.35, 0.2);
      P.box(ss, M, -out * 0.32, y, -oz * 0.32, out * 0.32, y + 0.9, oz * 0.32);
      crown(P, ss, M, y + 0.9, { kind: 'square', r: out * 0.26, gh: 0.3, R: out * 0.42, h: 1.1, stupi: 0.5, nasi: false });
    }
    for (const [sx, sz, face] of [[0, -1, Math.PI], [0, 1, 0], [-1, 0, -E]] as const) {
      const cx = vcx + sx * (half + out / 2 - 0.2), cz = axisZ + sz * (half + oz / 2 - 0.2);
      const M = place(cx, 0, cz, face);
      const w = vw * 0.36, d = (sx ? out : oz) + 0.1;
      adhishthana(P, base, M, w, d, -1.5, 1.0, ss);
      P.box(ss, M, -w / 2, 1.0, -d / 2, w / 2, 3.4, d / 2);
      P.box(dark, M, -0.5, 1.3, d / 2 - 0.02, 0.5, 2.8, d / 2 + 0.03);
      P.put('figure', fig, M, 0, 1.35, d / 2 - 0.1, 0, 0.7, 1.35, 0.4);
      const y = kapota(P, ss, M, w, d, 3.4, 0.35, 0.2);
      shalaRoof(P, ss, M, w * 0.85, d * 0.8, y, 1.2, { stupis: 3 });
    }
  }

  // ------------------------------------------------------------------ ardhamandapa and mahamandapa
  {
    // the ardhamandapa joining the vimana to the hall
    const ax0 = vx1 - 0.2, ax1 = mmx0 + 0.2;
    const M = place((ax0 + ax1) / 2, 0, (az0 + az1) / 2, E);
    const w = az1 - az0, d = ax1 - ax0;
    adhishthana(P, base, M, w, d, -1.5, 1.1, ss);
    P.box(ss, M, -w / 2, 1.1, -d / 2, w / 2, 4.6, d / 2);
    const y = kapota(P, ss, M, w, d, 4.6, 0.45, 0.25);
    P.box(ss, M, -w / 2 + 0.3, y, -d / 2 + 0.3, w / 2 - 0.3, y + 0.5, d / 2 - 0.3);
    for (const sx of [-1, 1]) P.put('vyala', ss, M, sx * (w / 2), 1.1, 0, sx * E, 1.0, 3.4, 1.0);
  }
  {
    // the mahamandapa: a pillared hall on rearing-lion pillars, closed later, flat roof with a parapet of pavilions
    const w = mz1 - mz0, d = mx1 - mmx0;
    const M = place((mmx0 + mx1) / 2, 0, (mz0 + mz1) / 2, E);
    adhishthana(P, base, M, w, d, -1.5, 1.1, ss);
    const h = 4.4;
    P.box(ss, M, -w / 2 + 0.9, 1.1, -d / 2, w / 2 - 0.9, h, d / 2 - 1.0);
    for (const sx of [-1, 1]) P.box(ss, M, sx * w / 2 - 0.9, 1.1, -d / 2, sx * w / 2 + 0.9, h, -d / 2 + 2.0);
    P.box(dark, M, -1.0, 1.1, d / 2 - 1.02, 1.0, 3.6, d / 2 - 0.97);
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + 0.7 + (i * (w - 1.4)) / 3;
      P.put('vyala', ss, M, x, 1.1, d / 2 - 0.45, 0, 1.0, h - 1.1, 1.0);
    }
    for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) P.put('vyala', ss, M, sx * (w / 2 - 0.45), 1.1, d / 2 - 2.6 - i * 2.4, sx * E, 1.0, h - 1.1, 1.0);
    P.box(base, M, -w / 2, h - 0.4, -d / 2, w / 2, h, d / 2);
    const y = kapota(P, ss, M, w, d, h, 0.5, 0.3);
    hara(P, ss, M, w - 0.4, d - 0.4, y, 0.9, { corner: 'kuta' });
  }

  // ------------------------------------------------------------------ the Mahendravarmesvara shrine in the dividing wall
  {
    const w = nz1 - nz0, d = nx1 - x1 + 0.6;
    const M = place((x1 - 0.6 + nx1) / 2, 0, (nz0 + nz1) / 2, E);
    adhishthana(P, base, M, w, d, -1.5, 1.0, ss);
    P.box(ss, M, -w / 2, 1.0, -d / 2, w / 2, 4.2, d / 2);
    P.box(dark, M, -0.8, 1.0, d / 2 - 0.02, 0.8, 3.2, d / 2 + 0.03);
    for (let i = 0; i < 5; i++) P.put('vyala', ss, M, -w / 2 + 0.4 + (i * (w - 0.8)) / 4, 1.0, d / 2, 0, 0.8, 3.2, 0.8);
    let y = kapota(P, ss, M, w, d, 4.2, 0.45, 0.25);
    hara(P, ss, M, w, d, y, 0.85, { corner: 'kuta' });
    P.box(ss, M, -w / 2 + 1.2, y, -d / 2 + 0.9, w / 2 - 1.2, y + 1.3, d / 2 - 0.9);
    y = kapota(P, ss, M, w - 2.4, d - 1.8, y + 1.3, 0.3, 0.18);
    // its barrel-vaulted (shala) top runs along the wall, like the gateways that grew out of it
    shalaRoof(P, ss, M, w - 2.6, d - 1.5, y, 1.8, { stupis: 5, dark });
  }

  // ------------------------------------------------------------------ the eight front shrines and the entrance
  {
    const span = sz1 - sz0, unit = span / 9;
    // the entrance stands where the plan leaves its gap: six shrines on the north side, two on the south
    for (let i = 0; i < 9; i++) {
      const zc = sz0 + (i + 0.5) * unit, xc = (nx1 + sxE) / 2, d = sxE - nx1;
      const M = place(xc, 0, zc, E);
      if (i === 6) {
        // the entrance gateway: two tiers, plastered, a barrel-vaulted top with five stupis
        const g = new GB();
        g.box(-unit / 2, -1.5, -d / 2, -0.85, 4.4, d / 2);
        g.box(0.85, -1.5, -d / 2, unit / 2, 4.4, d / 2);
        g.box(-unit / 2, 3.2, -d / 2, unit / 2, 4.4, d / 2);
        P.gb(ss, g, M);
        P.box(dark, M, -0.85, 0.25, -d / 2 + 0.1, 0.85, 3.2, d / 2 - 0.1);
        let y = kapota(P, lime, M, unit, d, 4.4, 0.4, 0.22);
        P.box(lime, M, -unit / 2 + 0.35, y, -d / 2 + 0.6, unit / 2 - 0.35, y + 1.2, d / 2 - 0.6);
        y = kapota(P, lime, M, unit - 0.7, d - 1.2, y + 1.2, 0.3, 0.18);
        shalaRoof(P, lime, M.clone().multiply(place(0, 0, 0, E)), d - 1.4, unit - 0.9, y, 1.5, { stupis: 5 });
        for (const s of [-1, 1]) {
          P.put('figure', fig, M, s * 1.25, 0.25, d / 2 + 0.05, 0, 0.8, 2.2, 0.6);
          // lamps either side of the door
          P.box('lamp', M, s * 1.0 - 0.12, 2.9, d / 2 + 0.05, s * 1.0 + 0.12, 3.15, d / 2 + 0.25);
        }
        continue;
      }
      // a small shrine with its own tower: a cell, a cornice, an upper storey and a domed or barrel-vaulted top
      const w = unit - 0.15;
      adhishthana(P, base, M, w, d, -1.5, 0.8, ss);
      P.box(ss, M, -w / 2, 0.8, -d / 2, w / 2, 3.5, d / 2);
      P.box(dark, M, -0.55, 0.8, d / 2 - 0.02, 0.55, 2.7, d / 2 + 0.03);
      for (const s of [-1, 1]) P.put('vyala', ss, M, s * (w / 2 - 0.2), 0.8, d / 2, 0, 0.6, 2.7, 0.6);
      let y = kapota(P, ss, M, w, d, 3.5, 0.38, 0.2);
      const mat: MatName = i % 3 === 1 ? lime : ss;
      hara(P, mat, M, w, d, y, 0.7, { corner: 'kuta', mid: false });
      P.box(mat, M, -w * 0.3, y, -d * 0.3, w * 0.3, y + 1.0, d * 0.3);
      y = kapota(P, mat, M, w * 0.6, d * 0.6, y + 1.0, 0.25, 0.14);
      if (i % 2 === 0) crown(P, mat, M, y, { kind: 'oct', r: w * 0.16, gh: 0.4, R: w * 0.26, h: 1.0, stupi: 0.5, nasi: false });
      else shalaRoof(P, mat, M.clone().multiply(place(0, 0, 0, E)), d * 0.55, w * 0.5, y, 0.9, { stupis: 3 });
    }
  }

  // ------------------------------------------------------------------ night: soft wash on the tower, lamps at the gate
  {
    const tip = V.tip;
    floodlight(P, [x1 - 4, 0.3, axisZ - 9], [vcx, tip * 0.5, axisZ], 3, 12, false);
    floodlight(P, [x1 - 4, 0.3, axisZ + 9], [vcx, tip * 0.5, axisZ], 3, 12, false);
  }

  P.build(group);
  return {
    group,
    notes: 'Large court, Mahendravarmesvara shrine and front row from the outline of r8388199; the vimana block and mandapas from '
      + 'w598612418. 58 cells with tiny vimanas, the seven attached shrines and all heights (vimana about 17 m) are illustrated.',
  };
}
