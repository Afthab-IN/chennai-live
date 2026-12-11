// The Pancha Rathas (Five Rathas), Mamallapuram, 7th century, Narasimhavarman I Mamalla: five monolithic shrines and
// three life-size animals carved out of one sloping outcrop of pink granite, never consecrated and left partly
// unfinished. Four stand in a row on the outcrop's axis, all facing west: from the north, the Draupadi ratha, a
// small square hut-shaped Durga shrine (about 3.4 m square, 5.5 m high) with a curved, thatch-like kutagara roof; the
// Arjuna ratha on the same plinth, a two-storey (dvitala) Shiva vimana about 3.5 m square and 6 m high with a pillared
// porch and an octagonal sikhara (its stupi lies carved at its foot); the Bhima ratha, the longest (about 14 x 7.6 m,
// 7.6 m high), oblong, with lion pillars along both long sides under a wagon-vault (shala) roof; and the Dharmaraja
// ratha, the tallest (about 8.5 m square, 10.9 m), a tritala vimana with open pillared verandahs and an octagonal
// sikhara. The apsidal Nakula Sahadeva ratha (gajaprishta, two storeys, about 5.5 m long and 4.9 m high) stands apart
// to the west and is the only one facing south, with the monolithic elephant beside it; a lion stands in front of the
// Draupadi-Arjuna plinth and a Nandi behind the Arjuna ratha.
//
// MAPPED (read from the record at build time): the five rathas on their own OSM footprints (w576022681 Draupadi,
// w576022684 Arjuna, w576022690 Bhima, w576022688 Dharmaraja, w576022679 Nakula Sahadeva), each centred and turned to
// its mapped walls; the site fence w103082949. The row and the footprints are mapped about 31 degrees off the
// compass (OSM and the satellite footprints agree), so "west" for the rathas is the side of each footprint that
// faces most nearly west, and "south" for the Nakula Sahadeva ratha likewise.
// ILLUSTRATED: the shrines are drawn at their published sizes inside the mapped outlines (OSM traces them a little
// larger, with their plinths); storey heights, the plinth frieze, the animals' spots (from published descriptions,
// not mapped), their sizes (life-size) and the low rock shelf of the outcrop.
// Sources: Wikipedia "Pancha Rathas" and "Group of Monuments at Mahabalipuram" (plans, the line facing west, the
// Nakula Sahadeva facing south, Bhima 46 x 25 x 25 ft, Draupadi 11 x 11 ft, Dharmaraja 35.67 ft, Nakula Sahadeva
// 18 ft long and 16 ft high); ASI World Heritage page (Dharmaraja tritala, Arjuna dvitala with a mukhamandapa,
// Draupadi a hut-like kutagara, Bhima salakara wagon-vaulted, Nakula Sahadeva apsidal); architexturez.net (Arjuna
// 11 ft 6 in square, 16 ft with the porch, about 20 ft high); rangandatta.wordpress.com and pragyata.com (shared
// plinth, lion in front, bull behind Arjuna, elephant beside Nakula Sahadeva).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  GB, Pal, type V2, adhishthana, apsidal, bullFigure, elephant, faceFrame, fence, gajaprishta, hara, hutRoof, kapota,
  lionFigure, place, rockDome, shalaRoof, vimana,
} from './_pallava';
import { offsetConvex } from './_towers';

const DRAUPADI = 'w576022681', ARJUNA = 'w576022684', BHIMA = 'w576022690', DHARMARAJA = 'w576022688', NAKULA = 'w576022679';
const FENCE = 'w103082949';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Pal(kit, 630);
  // the ground under any point, from the record's terrain grid (the same terrain the tiles draw)
  const gnd = (x: number, z: number) => kit.groundAt(lm, x, z);
  const east = kit.toLocal(lm, lm.x + 1, lm.z), north = kit.toLocal(lm, lm.x, lm.z - 1);
  const west: V2 = [-east[0], -east[1]], south: V2 = [-north[0], -north[1]];
  const stone = 'boulder', rock = 'granite', dark = 'darkGranite', trim = 'weathered';

  const fD = kit.feature(lm, DRAUPADI), fA = kit.feature(lm, ARJUNA), fB = kit.feature(lm, BHIMA);
  const fR = kit.feature(lm, DHARMARAJA), fN = kit.feature(lm, NAKULA);
  const D = faceFrame(fD?.ring, west), A = faceFrame(fA?.ring, west), B = faceFrame(fB?.ring, west), R = faceFrame(fR?.ring, west), N = faceFrame(fN?.ring, south);

  // ------------------------------------------------------------------ the outcrop: a low rock shelf under the group
  {
    const pts: V2[] = [];
    for (const f of [fD, fA, fB, fR, fN]) for (const p of f?.ring ?? []) pts.push(p);
    if (pts.length >= 3) {
      const hull = convexHull(pts);
      const shelf = offsetConvex(hull, 2.4);
      // the outcrop slopes down from the Dharmaraja (south) to the Draupadi end (north)
      const lift = (x: number, z: number) => gnd(x, z) + 0.18 * ((x * south[0] + z * south[1]) / 20);
      rockDome(P, rock, shelf, { h: 1.15, fall: 2.6, base: -0.7, cell: 2.5, seed: 3, rough: 0.35, lift });
    }
  }

  // ------------------------------------------------------------------ Draupadi and Arjuna on their shared plinth
  if (D && A) {
    // one plinth under both, along their common axis, with a frieze of lions and elephants on its faces
    const ax = A.face, M = place((D.x + A.x) / 2, 0, (D.z + A.z) / 2, ax);
    const dx = A.x - D.x, dz = A.z - D.z;
    const span = Math.abs(dx * Math.cos(ax) - dz * Math.sin(ax)); // distance along the plinth's long side
    const len = span + 4.4, dep = 5.4, ph = 1.0;
    adhishthana(P, rock, M, len, dep, -1.5, ph, stone);
    for (let i = 0; i < 9; i++) {
      const s = -len / 2 + 0.7 + (i * (len - 1.4)) / 8;
      P.put(i % 2 ? 'gaja' : 'lion', stone, M, s, 0.08, dep / 2 + 0.12, 0, i % 2 ? 0.62 : 0.62);
    }
  }
  if (D) {
    const M = place(D.x, 0, D.z, D.face);
    const w = Math.min(3.4, D.across - 0.6), d = Math.min(3.4, D.deep - 0.6), y0 = 1.0, wall = 2.3;
    const g = new GB(), dk = new GB();
    g.box(-w / 2, y0, -d / 2, w / 2, y0 + wall, d / 2, false);
    // corner pilasters and the doorway with its two female guardians; Durga niches on the other faces
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * w / 2 - 0.12, y0, sz * d / 2 - 0.12, sx * w / 2 + 0.12, y0 + wall, sz * d / 2 + 0.12, false);
    dk.box(-0.55, y0, d / 2 - 0.02, 0.55, y0 + 1.8, d / 2 + 0.03);
    for (const sx of [-1, 1]) P.put('figure', stone, M, sx * 1.05, y0 + 0.05, d / 2 + 0.06, 0, 0.55, 1.6, 0.5);
    for (const [nx, nz, turn] of [[0, -d / 2 - 0.03, Math.PI], [w / 2 + 0.03, 0, Math.PI / 2], [-w / 2 - 0.03, 0, -Math.PI / 2]] as const) {
      const L = M.clone().multiply(place(nx, 0, nz, turn));
      P.box(dark, L, -0.45, y0 + 0.4, -0.02, 0.45, y0 + 1.9, 0.02);
      P.put('figure', stone, L, 0, y0 + 0.45, 0.04, 0, 0.6, 1.4, 0.45);
    }
    P.gb(stone, g, M);
    P.gb(dark, dk, M);
    hutRoof(P, stone, M, w + 0.3, d + 0.3, y0 + wall, 2.2, stone);
  }
  if (A) {
    // dvitala vimana with an octagonal sikhara, a pillared porch on the west; its stupi lies at its foot
    const w = Math.min(3.6, A.across - 0.8);
    const porch = 1.4;
    // the cell sits back from the footprint centre by half the porch
    const v = vimana(P, {
      x: A.x - Math.sin(A.face) * porch / 2, z: A.z - Math.cos(A.face) * porch / 2, face: A.face, w, d: w, plinth: 1.0, foot: -1.5, wall: 2.1, talas: 2, upper: 1.0, shrink: 1, inset: 0.13,
      haras: [true, false], top: 'none', crown: 'oct', grivaH: 0.45, crownR: 0.95, crownH: 1.1, stupi: 0,
      mat: stone, trim, dark, fig: stone, door: false, bays: 3, haraSize: 0.21,
    });
    // shift the cell back so the porch fits the mapped outline: the porch stands on the front
    const M = v.M;
    const pg = new GB();
    pg.box(-w / 2 + 0.15, 1.0 + 2.1 - 0.3, w / 2, w / 2 - 0.15, 1.0 + 2.1, w / 2 + porch, true);
    P.gb(trim, pg, M);
    for (const sx of [-1, 1]) {
      P.put('pillar', trim, M, sx * (w / 2 - 0.45), 1.0, w / 2 + porch - 0.3, 0, 0.75, 1.8, 0.75);
      P.box(stone, M, sx * w / 2 - 0.2, 1.0, w / 2, sx * w / 2 + 0.2, 3.1, w / 2 + porch);
    }
    P.box(dark, M, -0.5, 1.0, w / 2 - 0.02, 0.5, 2.6, w / 2 + 0.03);
    // the uncrowned stupi carved at the foot of the ratha
    const sg = new GB();
    sg.lathe([[0.001, 0], [0.35, 0], [0.42, 0.25], [0.26, 0.55], [0.34, 0.75], [0.12, 1.05], [0.001, 1.3]], 8);
    P.gb(stone, sg, M.clone().multiply(place(w / 2 + 1.0, 0, -w / 2 - 0.4, 0)));
    // the Nandi behind the Arjuna ratha, facing it
    const back = M.clone().multiply(place(0, 0, -w / 2 - 3.0, 0));
    const bg = new GB();
    bg.box(-0.9, -0.8, -1.5, 0.9, 0.25, 1.5);
    bullFigure(bg, 2.6);
    P.gb(stone, bg, back.clone().multiply(place(0, 0.25, 0, 0)));
  }

  // ------------------------------------------------------------------ Bhima: oblong, lion pillars, wagon vault
  if (B) {
    const M = place(B.x, 0, B.z, B.face);
    const L = Math.min(14.0, B.across - 1.0), W = Math.min(7.6, B.deep - 1.0);
    adhishthana(P, rock, M, L, W, -1.5, 0.9, stone);
    const y0 = 0.9, wall = 3.3, core = W - 2.6;
    const g = new GB(), dk = new GB();
    // the cell inside the colonnades, end walls closing the short sides
    g.box(-L / 2 + 0.6, y0, -core / 2, L / 2 - 0.6, y0 + wall, core / 2, false);
    for (const sx of [-1, 1]) g.box(sx * L / 2 - (sx > 0 ? 1.1 : 0), y0, -W / 2, sx * L / 2 + (sx < 0 ? 1.1 : 0), y0 + wall, W / 2, false);
    dk.box(-1.0, y0, core / 2 - 0.02, 1.0, y0 + 2.4, core / 2 + 0.03);
    P.gb(stone, g, M);
    P.gb(dark, dk, M);
    // lion pillars along both long sides (the galleries)
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const s = -L / 2 + 1.1 + ((i + 0.5) * (L - 2.2)) / 4;
        P.put('pillar', trim, M, s, y0, sz * (W / 2 - 0.35), sz > 0 ? 0 : Math.PI, 0.95, wall - 0.35, 0.95);
      }
    }
    const ceil = new GB();
    ceil.box(-L / 2, y0 + wall - 0.35, -W / 2, L / 2, y0 + wall, W / 2, true, true);
    P.gb(trim, ceil, M);
    let y = kapota(P, trim, M, L, W, y0 + wall, 0.5, 0.3);
    hara(P, stone, M, L, W, y, 1.15, { corner: 'kuta' });
    // a short upper storey under the barrel vault
    const uL = L - 2.0, uW = W - 2.2;
    P.box(stone, M, -uL / 2, y, -uW / 2, uL / 2, y + 0.9, uW / 2);
    y = kapota(P, trim, M, uL, uW, y + 0.9, 0.35, 0.2);
    shalaRoof(P, stone, M, uL - 0.2, uW + 0.2, y, 2.4, { stupis: 0, dark, seg: 10 });
  }

  // ------------------------------------------------------------------ Dharmaraja: tritala, open verandahs, octagonal top
  if (R) {
    const w = Math.min(8.6, Math.min(R.across, R.deep) - 1.6);
    vimana(P, {
      x: R.x, z: R.z, face: R.face, w, plinth: 1.0, wall: 3.0, talas: 3, upper: 1.85, shrink: 0.9, inset: 0.115,
      haras: [true, true, true], crown: 'oct', grivaH: 0.8, crownR: 1.55, crownH: 1.35, stupi: 0,
      mat: stone, trim, dark, fig: stone, open: { corner: 0.2, core: 0.56, pillars: 2 }, haraSize: 0.16,
    });
  }

  // ------------------------------------------------------------------ Nakula Sahadeva: apsidal, facing south, apart
  if (N) {
    const M = place(N.x, 0, N.z, N.face);
    // build along local x with the porch (front) at +x, then turn so the front faces the mapped south side
    const len = Math.min(5.6, N.deep - 0.6), wid = Math.min(3.4, N.across - 0.4);
    const Mf = M.clone().multiply(place(0, 0, 0, -Math.PI / 2));
    const plan = apsidal(len, wid, 10);
    const g = new GB();
    g.prism(plan, -1.5, 0.7, true);
    P.gb(rock, g, Mf);
    const w1 = apsidal(len - 1.2, wid - 0.5, 10).map(([x, z]) => [x - 0.6, z] as V2);
    const b = new GB();
    b.prism(w1, 0.7, 2.6, false);
    P.gb(stone, b, Mf);
    // the porch on the south end: two lion pillars and the door behind
    for (const sz of [-1, 1]) P.put('pillar', trim, Mf, len / 2 - 0.35, 0.7, sz * (wid / 2 - 0.55), Math.PI / 2, 0.6, 1.9, 0.6);
    P.box(dark, Mf, len / 2 - 1.22, 0.7, -0.45, len / 2 - 1.18, 2.1, 0.45);
    P.box(trim, Mf, len / 2 - 1.3, 2.3, -wid / 2 + 0.2, len / 2 - 0.05, 2.6, wid / 2 - 0.2);
    // cornice and the upper storey, then the elephant-back roof
    const ring2 = apsidal(len - 0.1, wid + 0.1, 10).map(([x, z]) => [x - 0.05, z] as V2);
    const c = new GB();
    c.prism(ring2, 2.6, 2.95, true);
    P.gb(trim, c, Mf);
    const up = apsidal(len - 1.8, wid - 1.1, 10).map(([x, z]) => [x - 0.5, z] as V2);
    const u = new GB();
    u.prism(up, 2.95, 3.55, false);
    P.gb(stone, u, Mf);
    for (const sz of [-1, 1]) P.put('kuta', stone, Mf, len / 2 - 1.1, 2.95, sz * (wid / 2 - 0.45), 0, 0.55);
    P.put('shala', stone, Mf, -0.2, 2.95, wid / 2 - 0.35, 0, 1.2, 0.55, 0.55);
    P.put('shala', stone, Mf, -0.2, 2.95, -wid / 2 + 0.35, 0, 1.2, 0.55, 0.55);
    gajaprishta(P, stone, Mf.clone().multiply(place(-0.5, 0, 0, 0)), len - 1.6, wid - 0.8, 3.55, 1.45, { dark, stupis: 3 });

    // the elephant beside it, facing south as well, between it and the row
    const towardRow: V2 = [east[0], east[1]];
    const side = (towardRow[0] * Math.sin(N.face + Math.PI / 2) + towardRow[1] * Math.cos(N.face + Math.PI / 2)) > 0 ? 1 : -1;
    const Me = M.clone().multiply(place(side * (N.across / 2 + 2.0), 0, -0.6, 0));
    const eb = new GB();
    eb.box(-1.0, -1.0, -2.4, 1.0, 0.3, 2.4);
    P.gb(rock, eb, Me);
    const el = new GB();
    elephant(el, 4.3, 2.75);
    P.gb(stone, el, Me.clone().multiply(place(0, 0.3, 0, 0)));
  }

  // ------------------------------------------------------------------ the lion in front of the Draupadi-Arjuna plinth
  if (D && A) {
    const Mc = place((D.x + A.x) / 2, 0, (D.z + A.z) / 2, A.face);
    const Ml = Mc.clone().multiply(place(-1.6, 0, 2.5 + 2.3, 0));
    const lg = new GB();
    lg.box(-0.7, -1.0, -1.0, 0.7, 0.35, 1.0);
    lionFigure(lg, 2.1);
    P.gb(stone, lg, Ml);
  }

  // ------------------------------------------------------------------ the site fence
  const fl = kit.feature(lm, FENCE);
  const fpts = fl?.line ?? fl?.ring;
  if (fpts && fpts.length >= 2) fence(P, fpts, { closed: !!fl?.ring, step: 4, h: 1.3, y: (x, z) => gnd(x, z) });

  P.build(group);
  return {
    group,
    notes: 'Five rathas on their mapped OSM footprints (Draupadi, Arjuna, Bhima, Dharmaraja, Nakula Sahadeva) and the fence '
      + 'w103082949. Shrines at their published sizes; the elephant, lion and Nandi spots, plinth frieze and rock shelf are '
      + 'illustrated; the rathas are not lit at night.',
  };
}

/** Convex hull (monotone chain) of ground points. */
function convexHull(pts: V2[]): V2[] {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: V2[] = [], hi: V2[] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  return lo.slice(0, -1).concat(hi.slice(0, -1));
}
