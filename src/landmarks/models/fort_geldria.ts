// Fort Geldria, Pulicat: the first fort of the Dutch East India Company in India (begun 1613), its seat on the
// Coromandel coast until 1690. Occupied by the British from 1781 to 1785 and blown up by them about 1804 or 1806; Hyder
// Ali had damaged it before. Kept by the ASI. Nothing of the fort stands to its height today: the BACSA visit of 2026
// found its remnants "hidden under dense scrub", the Cloud Nine visit of 2017 a waste ground "strewn with old brick
// walls", and heritage writers describe scattered brick fragments under thorn bushes. This model shows that state, not
// the fort as built.
//
// What is here: the old moat survives as a ring of fish ponds (mapped); between them and round the inside runs the line
// of the ramparts, now a low scrub-covered bank of earth and brick rubble with broken brick wall stubs standing out of
// it, thickest at the four corner bastions; a gap in the middle of the south side where the gate faced the main Dutch
// street; thorn scrub (Prosopis) and trees over the inside, with an open grassy clearing in the north half (satellite
// view); the ponds' own earth bunds.
//
// MAPPED (OSM, read at build time): the fort outline w103450655 ("inside": no building or footprint stands inside it);
// the eight ponds w1075113444 to w1075113452 (the tiles draw their water; the model adds their bunds), which trace the
// moat; the terrain grid (10 m, kit.groundAt) under every part.
// ILLUSTRATED: the rampart line (the square plan with four arrow-headed corner bastions from the 17th-century bird's-eye
// view "Paliacatta of Geldria" in the Atlas of Mutual Heritage, AMH-6952-KB, fitted inside the moat ponds), the gate
// gap's place (south, as the plan and the accounts give it), every height, the positions of the brick stubs and of the
// scrub and trees.
// Sources: Wikipedia "Fort Geldria"; BACSA "Pulicat Cemetery and Fort Geldria" (2026); Cloud Nine "Pulicat" (2017);
// heritagetamil.in; indianetzone (south gate facing the main Dutch street; moat on all sides); Atlas of Mutual Heritage
// AMH-6952-KB; Google and Esri satellite views.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Parts, rng, type V2 } from './_towers';
import { centroid } from './_saracenic';
import { densify } from './_memorial';
import { Inst, tm } from './_classical';
import { Grove } from './_planting';
import { Clumps, edgeDist, inRing } from './_graves';

const PONDS = ['w1075113444', 'w1075113445', 'w1075113446', 'w1075113448', 'w1075113449', 'w1075113450', 'w1075113451', 'w1075113452'];

/** Offset a ring outwards by d (bisector offsets; fine for the gentle pond outlines). */
function outset(ring: V2[], d: number): V2[] {
  const n = ring.length;
  let a = 0;
  for (let i = 0; i < n; i++) { const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % n]; a += x0 * z1 - x1 * z0; }
  const s = a > 0 ? -1 : 1;
  return ring.map((p, i) => {
    const p0 = ring[(i - 1 + n) % n], p2 = ring[(i + 1) % n];
    const e1 = [p[0] - p0[0], p[1] - p0[1]], e2 = [p2[0] - p[0], p2[1] - p[1]];
    const l1 = Math.hypot(e1[0], e1[1]) || 1, l2 = Math.hypot(e2[0], e2[1]) || 1;
    const n1 = [(-e1[1] / l1) * s, (e1[0] / l1) * s], n2 = [(-e2[1] / l2) * s, (e2[0] / l2) * s];
    let bx = n1[0] + n2[0], bz = n1[1] + n2[1];
    const bl = Math.hypot(bx, bz) || 1;
    bx /= bl; bz /= bl;
    const c = Math.max(0.4, bx * n1[0] + bz * n1[1]);
    return [p[0] + (bx * d) / c, p[1] + (bz * d) / c] as V2;
  });
}

/**
 * A bank swept along a closed or open line: a ridge `h` high and `w` wide whose slopes run down below the ground at both
 * feet, following the terrain. ht(s) varies the crest height along the line (0..1 of its length).
 */
function bank(P: Parts, mat: 'sand' | 'boulder' | 'weathered' | 'grass' | 'brick', line: V2[], gy: (x: number, z: number) => number, w: number,
  ht: (u: number) => number, closed = false) {
  const pts = densify(line, 3);
  if (!closed) {
    // densify closes the ring: drop the closing segment's points for an open line
    const last = line[line.length - 1];
    const k = pts.findIndex((p, i) => i > 0 && Math.hypot(p[0] - last[0], p[1] - last[1]) < 1e-6);
    if (k > 0) pts.length = k + 1;
  }
  const n = pts.length, pos: number[] = [];
  let L = 0;
  const cum = [0];
  for (let i = 1; i < n; i++) { L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(L); }
  const sec = (i: number) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const ia = closed || i > 0 ? a : pts[i], ib = closed || i < n - 1 ? b : pts[i];
    const tx = ib[0] - ia[0], tz = ib[1] - ia[1], tl = Math.hypot(tx, tz) || 1;
    const nx = -tz / tl, nz = tx / tl, p = pts[i];
    const hh = ht(cum[i] / (L || 1));
    const l: V2 = [p[0] + nx * w / 2, p[1] + nz * w / 2], r: V2 = [p[0] - nx * w / 2, p[1] - nz * w / 2];
    return { L: [l[0], gy(l[0], l[1]) - 0.35, l[1]], C: [p[0], gy(p[0], p[1]) + hh, p[1]], R: [r[0], gy(r[0], r[1]) - 0.35, r[1]] };
  };
  const S = pts.map((_, i) => sec(i));
  const up = (a: number[], b: number[], c: number[]) => {
    const cr = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
    if (cr < 0) pos.push(...a, ...b, ...c); else pos.push(...a, ...c, ...b);
  };
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const A = S[i], B = S[(i + 1) % n];
    up(A.L, B.L, B.C); up(A.L, B.C, A.C);
    up(A.C, B.C, B.R); up(A.C, B.R, A.R);
  }
  if (!closed) for (const E of [S[0], S[n - 1]]) up(E.L, E.C, E.R);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  P.add(mat, g);
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const I = new Inst(kit);
  const R = rng(1613);
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const ring = kit.ringLocal(lm);
  const C = ring.length >= 3 ? centroid(ring) : ([0, 0] as V2);

  // ---------------------------------------------------------------- the moat ponds and their bunds
  const ponds: V2[][] = [];
  for (const id of PONDS) {
    const f = kit.feature(lm, id);
    if (f?.ring && f.ring.length >= 3) ponds.push(f.ring);
  }
  for (const p of ponds) bank(P, 'sand', outset(p, 1.7), gy, 2.6, () => 0.55, true);

  // ---------------------------------------------------------------- the rampart line: square plan, four corner bastions
  // Fitted inside the moat: the curtains run about 6 m in from the ponds' inner edges (north, west, east and south).
  const pondEdge = (dir: V2, fallback: number) => {
    // the inner edge of the moat on one side: the pond points nearest the centre along dir
    let best = Infinity;
    for (const p of ponds) for (const q of p) {
      const along = (q[0] - C[0]) * dir[0] + (q[1] - C[1]) * dir[1];
      const across = Math.abs((q[0] - C[0]) * -dir[1] + (q[1] - C[1]) * dir[0]);
      if (along > 25 && across < 45) best = Math.min(best, along);
    }
    return Number.isFinite(best) ? best : fallback;
  };
  const xE = C[0] + pondEdge([1, 0], 66) - 6, xWst = C[0] - pondEdge([-1, 0], 67) + 6;
  const zS = C[1] + pondEdge([0, 1], 67) - 6, zN = C[1] - pondEdge([0, -1], 55) + 6;
  // the trace: each corner replaced by an arrow-headed bastion (flanks 9 m back from the corner, salient 12 m out)
  const corners: V2[] = [[xWst, zN], [xE, zN], [xE, zS], [xWst, zS]];
  const trace: V2[] = [];
  for (let i = 0; i < 4; i++) {
    const c = corners[i], a = corners[(i + 3) % 4], b = corners[(i + 1) % 4];
    const ua = [(a[0] - c[0]) / Math.hypot(a[0] - c[0], a[1] - c[1]), (a[1] - c[1]) / Math.hypot(a[0] - c[0], a[1] - c[1])];
    const ub = [(b[0] - c[0]) / Math.hypot(b[0] - c[0], b[1] - c[1]), (b[1] - c[1]) / Math.hypot(b[0] - c[0], b[1] - c[1])];
    const out = [-(ua[0] + ub[0]) / Math.SQRT2, -(ua[1] + ub[1]) / Math.SQRT2];
    // gorge on each curtain, a flank square to the curtain, the two faces meeting at the salient on the diagonal
    trace.push([c[0] + ua[0] * 17, c[1] + ua[1] * 17]);
    trace.push([c[0] + ua[0] * 17 - ub[0] * 8, c[1] + ua[1] * 17 - ub[1] * 8]);
    trace.push([c[0] + out[0] * 17, c[1] + out[1] * 17]);
    trace.push([c[0] + ub[0] * 17 - ua[0] * 8, c[1] + ub[1] * 17 - ua[1] * 8]);
    trace.push([c[0] + ub[0] * 17, c[1] + ub[1] * 17]);
  }
  // the bank, cut by the gate gap in the middle of the south curtain and by a few later breaches
  const gateX = (xWst + xE) / 2;
  const runs: V2[][] = [];
  {
    const pts = densify(trace, 2.5);
    let cur: V2[] = [];
    const breach = (p: V2) => (Math.abs(p[1] - zS) < 2 && Math.abs(p[0] - gateX) < 4.5)          // the gate
      || (Math.abs(p[0] - xE) < 2 && Math.abs(p[1] - (zN + zS) / 2 - 8) < 5)                       // a track through the east side
      || (Math.abs(p[1] - zN) < 2 && Math.abs(p[0] - (C[0] - 8)) < 4)                              // and the north side
      || ponds.some((q) => inRing(p, outset(q, 1.5)));
    for (const p of [...pts, pts[0]]) {
      if (breach(p)) { if (cur.length > 1) runs.push(cur); cur = []; } else cur.push(p);
    }
    if (cur.length > 1) runs.push(cur);
  }
  for (const run of runs) {
    // the rubble bank rises and falls along its length: highest at the bastions, low and broken on the curtains
    const L = run.length;
    const bastion = (p: V2) => Math.min(...corners.map((c) => Math.hypot(p[0] - c[0], p[1] - c[1]))) < 20;
    const hs = run.map((p, i) => (bastion(p) ? 1.3 : 0.75) + Math.sin(i * 0.9 + R() * 2) * 0.25);
    bank(P, 'boulder', run, gy, 7.5, (u) => hs[Math.min(L - 1, Math.round(u * (L - 1)))]);
  }

  // ---------------------------------------------------------------- broken brick wall stubs standing out of the bank
  {
    const brick = kit.mat('brick'), old = kit.mat('terracotta');
    const unit = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const placeStub = (p: V2, t: V2, big: boolean) => {
      const y = gy(p[0], p[1]);
      const L = big ? 3 + R() * 5 : 1.5 + R() * 3.5, H = big ? 1.4 + R() * 1.4 : 0.6 + R() * 1.1, T = 1.1 + R() * 0.5;
      const ang = -Math.atan2(t[1], t[0]) + (R() - 0.5) * 0.08;
      const m = tm(p[0], y - 0.4, p[1], ang, L, H + 0.5, T);
      // a slight lean, as walls left after blasting stand
      m.multiply(new THREE.Matrix4().makeRotationZ((R() - 0.5) * 0.09));
      I.add('stub', unit, R() < 0.6 ? brick : old, m);
      // a fallen block or two beside it
      if (R() < 0.6) I.add('rubble', unit, old, tm(p[0] + (R() - 0.5) * 3, y - 0.2, p[1] + (R() - 0.5) * 3, R() * 3, 0.8 + R(), 0.4 + R() * 0.4, 0.6 + R() * 0.5));
    };
    for (const run of runs) {
      for (let i = 1; i + 1 < run.length; i += 3) {
        const p = run[i], q = run[i + 1], t: V2 = [q[0] - p[0], q[1] - p[1]];
        const nearB = Math.min(...corners.map((c) => Math.hypot(p[0] - c[0], p[1] - c[1]))) < 20;
        if (R() < (nearB ? 0.75 : 0.32)) placeStub(p, t, nearB);
      }
    }
    // the gate's two pier stumps
    for (const s of [-1, 1]) {
      const x = gateX + s * 3.6, y = gy(x, zS);
      I.add('stub', unit, brick, tm(x, y - 0.4, zS, 0, 2.2, 2.3, 2.6));
    }
  }

  // ---------------------------------------------------------------- thorn scrub and trees over the inside, an open clearing
  const clumps = new Clumps(kit, 61, [0x55703a, 0x5f7a40, 0x6c8447, 0x4b6535, 0x7a8b4e]);
  const grove = new Grove(kit, lm, 62);
  if (ring.length >= 3) {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    // the grassy clearing in the north half (satellite view)
    const clearing = (p: V2) => ((p[0] - (C[0] + 12)) / 24) ** 2 + ((p[1] - (C[1] - 20)) / 22) ** 2 < 1;
    const pondsOut = ponds.map((q) => outset(q, 0.8));
    const ok = (p: V2) => inRing(p, ring) && edgeDist(p, ring) >= 1.5 && !pondsOut.some((q) => inRing(p, q)) && edgeDist(p, trace) >= 4.5;
    // thickets: clusters of overlapping bushes on a jittered 11 m grid, some cells left open, the clearing mostly open
    for (let x = x0 + 4; x < x1 - 4; x += 11) {
      for (let z = z0 + 4; z < z1 - 4; z += 11) {
        const c: V2 = [x + (R() - 0.5) * 8, z + (R() - 0.5) * 8];
        if (R() < 0.18 || (clearing(c) && R() < 0.85)) continue;
        if (R() < 0.22) { if (ok(c)) grove.tree(c[0], c[1], 2.8 + R() * 2.6); continue; }
        const n = 3 + Math.floor(R() * 4), big = 1 + R() * 0.8;
        for (let k = 0; k < n; k++) {
          const a = R() * Math.PI * 2, d = R() * 4.2, p: V2 = [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d];
          if (!ok(p)) continue;
          clumps.add(p[0], gy(p[0], p[1]) - 0.15, p[1], (1.4 + R() * 1.5) * big, (1.3 + R() * 1.4) * big);
        }
      }
    }
    // trees along the ponds' bunds
    for (const q of ponds) {
      const o = outset(q, 1.7);
      for (let i = 0; i < o.length; i += 3) if (R() < 0.45 && inRing(o[i], ring)) grove.tree(o[i][0], o[i][1], 2.6 + R() * 2.0);
    }
    // scrub along the crest of the rampart bank, between the brick stubs
    for (const run of runs) {
      for (let i = 0; i < run.length; i += 2) {
        if (R() < 0.35) continue;
        const p = run[i], y = gy(p[0], p[1]) + 0.6;
        clumps.add(p[0] + (R() - 0.5) * 3, y, p[1] + (R() - 0.5) * 3, 1.4 + R() * 1.4, 1.2 + R() * 1.4);
      }
    }
  }

  P.build(group);
  I.build(group);
  clumps.build(group, 'thornScrub');
  grove.build(group);
  return {
    group,
    notes: 'Fort Geldria as it stands: the moat survives as the mapped fish ponds (bunds added); the rampart line is a low scrub-covered bank with broken brick wall stubs, thickest at the four bastions, and a gap where the south gate was. '
      + 'The trace follows the 17th-century plan fitted inside the ponds; heights, stubs, scrub and trees are illustrated.',
  };
}
