// The Dutch cemetery at Pulicat (Pazhaverkadu), the walled "new" cemetery (Binnenkerkhof) at the south-west corner of
// the vanished Fort Geldria, kept by the ASI. It holds about 77 graves (62 identified) of 1646 to 1777, most under big
// carved ledger slabs, five of them with structures over them: the tall obelisk, a steep pyramid and three arched
// mausoleums, two domed and one under a scrolled bell roof, with a deep well among them.
//
// What stands, from dated photographs (Wikimedia Commons: the gate and tombs, 2012; "India - Pulicat Lake" 003 and 004,
// 2008; Pulicat-India-Dutch-Cemetery-5; "Fort Geldria 2", 18 May 2024; BACSA visit notes, 2026) and the satellite view
// (Google, read on a 5 m grid in the model frame):
//  - the gate on the east side, facing the street and the fort: two piers and a round arch carrying an inscription band
//    (Revelation 14:13 in Latin and Dutch, ANNO 1656) with a winged skull at the crown, a standing skeleton in a niche on
//    each pier, a cornice, and over it two big scrolls of a broken pediment flanking a pine-cone urn, with ball finials at
//    the ends; a modern iron grille gate in the opening and a plastered pier beside it;
//  - a low plastered wall all round, weathered grey;
//  - the obelisk (about 13 m: stepped base, an arched-niche block, a die, a swagged die, the shaft) and the pyramid
//    (about 9 m) in the north-east part; the scrolled-roof mausoleum near the middle with the round well beside it; the
//    two-stage domed mausoleum and a small domed tomb to its west;
//  - rows of grey plastered plinths carrying dark ledger slabs with round carved arms, a few raised as table tombs.
//
// MAPPED (OSM, read at build time): the cemetery outline w103432066 (the wall stands on it; "inside": every satellite
// footprint whose centre lies in it, one, oc09add0a, is dropped by the tiles and rebuilt here as the tombs).
// ILLUSTRATED: the gate's side (the east, facing the street, from the photographs and the street layout), the positions
// of the monuments and slab groups (satellite view, about 2 m), every height (the obelisk's and pyramid's from their
// shadows and from people in the photographs), the number and sizes of the slabs, the trees inside the east wall.
// Sources: Wikipedia (Dutch Coromandel, Fort Geldria); BACSA "Pulicat Cemetery and Fort Geldria" (2026); Madras Ramblings
// (2011); Cloud Nine (2017: about 77 tombs, two obelisks and three arched tombs, 1646 to 1777); Tamil Nadu tourism blog
// (2018: 77 graves, 62 identified, five with domes or structures); sharedcemeteries.net; Wikimedia Commons photographs;
// Google and Esri satellite views.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, archShape, flat, rng, type V2 } from './_towers';
import { lathe, domeProf } from './_heritage';
import { centroid } from './_saracenic';
import { archBand } from './_memorial';
import { Inst, tm } from './_classical';
import { strip } from './_tributes';
import { Grove } from './_planting';
import { Local, ringWall } from './_graves';

const unit = (v: V2): V2 => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

/** A square block of half width h from y0 to y1 at c (axis aligned in the model frame). */
function sqBlock(P: Parts, mat: MatName, c: V2, h: number, y0: number, y1: number) {
  P.add(mat, new THREE.BoxGeometry(2 * h, y1 - y0, 2 * h).translate(c[0], (y0 + y1) / 2, c[1]));
}

/** Dark arched recesses on the four faces of a square block (half width h), each w wide and ah tall from y. */
function niches(P: Parts, c: V2, h: number, y: number, w: number, ah: number, offsets: number[] = [0], mat: MatName = 'darkGranite') {
  for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as V2[]) {
    const ang = Math.atan2(nx, nz), tx = -nz, tz = nx;
    for (const o of offsets) {
      P.shape(mat, archShape(w, ah, 1, 6), c[0] + nx * (h + 0.015) + tx * o, y, c[1] + nz * (h + 0.015) + tz * o, ang);
    }
  }
}

/** A square-plan lathe (faces on the axes) from (half width, height) pairs. */
function sqLathe(prof: [number, number][]): THREE.BufferGeometry {
  return lathe(prof.map(([a, y]) => [a * Math.SQRT2, y] as [number, number]), 4, Math.PI / 4);
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const I = new Inst(kit);
  const R = rng(1656);
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const ring = kit.ringLocal(lm);
  const C = ring.length >= 3 ? centroid(ring) : ([0, 0] as V2);
  const at = (dx: number, dz: number): V2 => [C[0] + dx, C[1] + dz];
  const east = unit(kit.toLocal(lm, lm.x + 1, lm.z)), north = unit(kit.toLocal(lm, lm.x, lm.z - 1));

  // ---------------------------------------------------------------- the wall and the gate on the east side
  let gate: Local | null = null;
  if (ring.length >= 3) {
    let ar = 0;
    for (let i = 0; i < ring.length; i++) { const [x0, z0] = ring[i], [x1, z1] = ring[(i + 1) % ring.length]; ar += x0 * z1 - x1 * z0; }
    let best = -2, gi = 0;
    const outN = (i: number): V2 => {
      const a = ring[i], b = ring[(i + 1) % ring.length], t = unit([b[0] - a[0], b[1] - a[1]]);
      return ar > 0 ? [t[1], -t[0]] : [-t[1], t[0]];
    };
    for (let i = 0; i < ring.length; i++) { const n = outN(i), d = n[0] * east[0] + n[1] * east[1]; if (d > best) { best = d; gi = i; } }
    const a = ring[gi], b = ring[(gi + 1) % ring.length];
    const [nA, sA] = a[0] * north[0] + a[1] * north[1] > b[0] * north[0] + b[1] * north[1] ? [a, b] : [b, a];
    // about three quarters of the way from the north-east corner, where the photographs and the path put it
    const gp: V2 = [nA[0] + (sA[0] - nA[0]) * 0.74, nA[1] + (sA[1] - nA[1]) * 0.74];
    gate = new Local(gp, gy(gp[0], gp[1]), unit([sA[0] - nA[0], sA[1] - nA[1]]), outN(gi));
    ringWall(P, ring, gy, { h: 1.7, t: 0.45, mat: 'stone', cop: 'weathered', gaps: [{ p: gp, w: 4.9 }], step: 5, sink: 0.9 });
  }

  if (gate) {
    const G = gate;
    const W = 2.6, piers = 1.05, yS = 2.45, top = 4.5;          // opening, pier width, springing, cornice foot
    // piers (stucco over brick, weathered pale grey)
    for (const s of [-1, 1]) G.box(P, 'stone', s * (W / 2), -0.8, -0.48, s * (W / 2 + piers), top, 0.48);
    // spandrel over the arch: the band between the round head and the cornice
    const sp = new THREE.Shape();
    sp.moveTo(-W / 2, 0);
    for (let i = 0; i <= 12; i++) { const t = Math.PI - (i / 12) * Math.PI; sp.lineTo(Math.cos(t) * W / 2, Math.sin(t) * W / 2); }
    sp.lineTo(W / 2, top - yS); sp.lineTo(-W / 2, top - yS); sp.closePath();
    G.add(P, 'stone', new THREE.ExtrudeGeometry(sp, { depth: 0.9, bevelEnabled: false, curveSegments: 1 }).translate(0, yS, -0.45));
    // the inscribed arch band, proud of both faces, and the winged skull at its crown
    archBand(P, 'weathered', G.p[0], G.y0 + yS, G.p[1], Math.atan2(G.n[0], G.n[1]), W / 2 + 0.32, W / 2 + 0.32, 0.32, 1.0);
    for (const s of [-1, 1]) {
      G.add(P, 'lime', flat(new THREE.SphereGeometry(0.17, 7, 5)).scale(1, 1.15, 0.8).translate(0, yS + W / 2 + 0.12, s * 0.52));
      for (const w of [-1, 1]) G.box(P, 'lime', w * 0.12, yS + W / 2 + 0.16, s * 0.5 - 0.02, w * 0.42, yS + W / 2 + 0.3, s * 0.5 + 0.02);
      // impost mouldings at the springing
      for (const w of [-1, 1]) G.box(P, 'weathered', w * (W / 2 - 0.02), yS - 0.14, s * 0.5 - 0.06, w * (W / 2 + 0.22), yS, s * 0.5 + 0.06);
    }
    // a standing skeleton in a sunk niche on the outer face of each pier (the memento mori)
    for (const s of [-1, 1]) {
      const cx = s * (W / 2 + piers / 2);
      G.box(P, 'weathered', cx - 0.33, 0.35, 0.47, cx + 0.33, 2.25, 0.5);
      G.add(P, 'lime', flat(new THREE.SphereGeometry(0.11, 6, 4)).translate(cx, 2.02, 0.53));       // skull
      G.box(P, 'lime', cx - 0.13, 1.38, 0.5, cx + 0.13, 1.84, 0.56);                                // ribcage
      G.box(P, 'lime', cx - 0.03, 1.12, 0.5, cx + 0.03, 1.4, 0.55);                                 // spine
      G.box(P, 'lime', cx - 0.12, 1.02, 0.5, cx + 0.12, 1.14, 0.55);                                // pelvis
      for (const l of [-1, 1]) {
        G.box(P, 'lime', cx + l * 0.07 - 0.03, 0.42, 0.5, cx + l * 0.07 + 0.03, 1.03, 0.55);        // legs
        G.box(P, 'lime', cx + l * 0.19 - 0.025, 1.12, 0.5, cx + l * 0.19 + 0.025, 1.8, 0.55);       // arms
      }
    }
    // cornice
    G.box(P, 'weathered', -(W / 2 + piers + 0.12), top, -0.58, W / 2 + piers + 0.12, top + 0.16, 0.58);
    G.box(P, 'stone', -(W / 2 + piers + 0.22), top + 0.16, -0.64, W / 2 + piers + 0.22, top + 0.32, 0.64);
    const yc = top + 0.32;
    // the broken pediment: two great scrolls rising from the ends towards the middle, a rosette at each inner foot
    for (const s of [-1, 1]) {
      const sh = new THREE.Shape();
      const cxs = s * 0.72, Ro = 1.28, Ri = 0.92, n = 9;
      // outer quarter circle from the end of the cornice up to the crest, then the inner one back down
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * (Math.PI / 2), px = cxs + s * Ro * Math.cos(t), py = Ro * Math.sin(t);
        if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py);
      }
      for (let i = n; i >= 0; i--) { const t = (i / n) * (Math.PI / 2); sh.lineTo(cxs + s * Ri * Math.cos(t), Ri * Math.sin(t) * 0.82 + 0.18); }
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: false, curveSegments: 1 }).translate(0, yc, -0.25);
      G.add(P, 'stone', g);
      // the curled foot of the scroll (a rosette disc on each face)
      G.add(P, 'stone', flat(new THREE.CylinderGeometry(0.34, 0.34, 0.56, 10)).rotateX(Math.PI / 2).translate(s * 0.98, yc + 0.34, 0));
      G.add(P, 'weathered', flat(new THREE.CylinderGeometry(0.16, 0.16, 0.6, 8)).rotateX(Math.PI / 2).translate(s * 0.98, yc + 0.34, 0));
      // ball finials at the outer ends
      G.box(P, 'stone', s * 2.25 - 0.2, yc, -0.2, s * 2.25 + 0.2, yc + 0.32, 0.2);
      G.add(P, 'stone', flat(new THREE.SphereGeometry(0.26, 8, 6)).translate(s * 2.25, yc + 0.58, 0));
    }
    // the pine-cone urn on its pedestal in the middle
    G.box(P, 'stone', -0.3, yc, -0.3, 0.3, yc + 0.62, 0.3);
    G.box(P, 'weathered', -0.36, yc + 0.62, -0.36, 0.36, yc + 0.72, 0.36);
    G.add(P, 'stone', lathe([[0.001, 0], [0.16, 0], [0.18, 0.12], [0.3, 0.32], [0.34, 0.55], [0.3, 0.75], [0.2, 0.92], [0.06, 1.04], [0.001, 1.08]], 8).translate(0, yc + 0.72, 0));
    // the grille gate: two leaves of grey-blue bars and a fixed fan in the arch
    {
      const bars = 'darkSteel' as MatName;
      for (let i = 0; i <= 18; i++) {
        const x = -W / 2 + 0.07 + ((W - 0.14) * i) / 18;
        G.box(P, bars, x - 0.018, 0.02, -0.02, x + 0.018, 2.32, 0.02);
        const yt = yS + Math.sqrt(Math.max(0, (W / 2) ** 2 - x * x)) - 0.06;
        if (yt > yS + 0.05) G.box(P, bars, x - 0.015, yS, -0.02, x + 0.015, yt, 0.02);
      }
      for (const y of [0.12, 1.15, 2.3, yS]) G.box(P, bars, -W / 2, y - 0.03, -0.035, W / 2, y + 0.03, 0.035);
      G.box(P, bars, -0.03, 0.02, -0.04, 0.03, 2.32, 0.04);
    }
    // the plastered pier beside the gate (north of it, outside the wall's line), with a lamp bracket
    G.box(P, 'offwhite', -(W / 2 + piers + 1.15), -0.8, -0.55, -(W / 2 + piers + 0.1), 2.5, 0.55);
    G.add(P, 'stone', sqLathe([[0.6, 0], [0.6, 0.06], [0.001, 0.32]]).translate(-(W / 2 + piers + 0.625), 2.5, 0));
    G.box(P, 'darkSteel', -(W / 2 + piers + 0.66), 2.1, 0.55, -(W / 2 + piers + 0.6), 2.16, 0.95);
    G.add(P, 'lamp', flat(new THREE.SphereGeometry(0.11, 6, 4)).translate(-(W / 2 + piers + 0.63), 2.0, 0.95));
  }

  // ---------------------------------------------------------------- the obelisk (about 13 m)
  {
    const c = at(16.0, -5.0), y = gy(c[0], c[1]);
    sqBlock(P, 'weathered', c, 2.55, y - 0.6, y + 0.35);
    sqBlock(P, 'stone', c, 2.2, y + 0.35, y + 0.7);
    sqBlock(P, 'stone', c, 1.9, y + 0.7, y + 3.0);                      // the block with arched niches
    niches(P, c, 1.9, y + 0.95, 1.25, 1.6);
    sqBlock(P, 'weathered', c, 2.05, y + 3.0, y + 3.25);
    sqBlock(P, 'stone', c, 1.38, y + 3.25, y + 4.75);                   // the die, a sunk panel on each face
    niches(P, c, 1.38, y + 3.55, 1.1, 0.9, [0], 'weathered');
    sqBlock(P, 'weathered', c, 1.55, y + 4.75, y + 4.95);
    sqBlock(P, 'stone', c, 1.05, y + 4.95, y + 6.15);                   // the swagged die
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as V2[]) {
      for (const s of [-0.5, 0.5]) {
        const g = new THREE.TorusGeometry(0.28, 0.07, 4, 8, Math.PI).rotateZ(Math.PI);
        g.rotateY(Math.atan2(nx, nz)).translate(c[0] + nx * 1.08 + -nz * s, y + 5.85, c[1] + nz * 1.08 + nx * s);
        P.add('weathered', flat(g));
      }
    }
    sqBlock(P, 'weathered', c, 1.18, y + 6.15, y + 6.3);
    P.add('stone', sqLathe([[0.85, 0], [0.47, 6.0], [0.001, 6.65]]).translate(c[0], y + 6.3, c[1]));
  }

  // ---------------------------------------------------------------- the pyramid (about 9 m)
  {
    const c = at(18.2, -14.2), y = gy(c[0], c[1]);
    sqBlock(P, 'weathered', c, 2.0, y - 0.6, y + 0.3);
    sqBlock(P, 'stone', c, 1.65, y + 0.3, y + 1.9);
    niches(P, c, 1.65, y + 0.5, 0.95, 1.15);
    sqBlock(P, 'weathered', c, 1.8, y + 1.9, y + 2.08);
    // small scrolled brackets at the corners of the cornice
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      P.add('stone', flat(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 6)).rotateZ(Math.PI / 2).rotateY(Math.atan2(sz, sx)).translate(c[0] + sx * 1.45, y + 2.25, c[1] + sz * 1.45));
    }
    P.add('stone', sqLathe([[1.4, 0], [1.25, 0.6], [0.001, 6.9]]).translate(c[0], y + 2.08, c[1]));
  }

  // ---------------------------------------------------------------- the scrolled-roof mausoleum and the well beside it
  {
    const c = at(8.4, -0.7), y = gy(c[0], c[1]);
    sqBlock(P, 'weathered', c, 2.85, y - 0.5, y + 0.72);                 // the raised tomb platform
    sqBlock(P, 'stone', c, 2.1, y + 0.72, y + 4.05);                     // the walls
    // corner buttresses, sloping out at the foot
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const g = sqLathe([[0.42, 0], [0.18, 3.1], [0.001, 3.2]]).rotateY(Math.PI / 4).translate(c[0] + sx * 2.05, y + 0.72, c[1] + sz * 2.05);
      P.add('stone', g);
    }
    // two round-arched openings on each face, a sloping pier between them
    niches(P, c, 2.1, y + 0.72, 1.05, 2.25, [-0.82, 0.82]);
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as V2[]) {
      const g = new THREE.BoxGeometry(0.34, 2.5, 0.5).translate(0, 1.25, 0.15);
      g.rotateY(Math.atan2(nx, nz)).translate(c[0] + nx * 2.1, y + 0.72, c[1] + nz * 2.1);
      P.add('weathered', g);
    }
    sqBlock(P, 'weathered', c, 2.35, y + 4.05, y + 4.22);
    sqBlock(P, 'stone', c, 2.45, y + 4.22, y + 4.4);
    // the bell roof: a concave flare rising to a swelling cap, square in plan
    P.add('stone', sqLathe([[2.3, 0], [2.3, 0.12], [1.75, 0.32], [1.5, 0.62], [1.45, 0.95], [1.2, 1.3], [0.7, 1.62], [0.3, 1.82], [0.001, 1.9]]).translate(c[0], y + 4.4, c[1]));
    // on each face a curving scrolled parapet (two S-curves meeting at a knob), the roof's signature outline
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as V2[]) {
      const half: V2[] = [[2.2, 0], [2.18, 0.3], [1.95, 0.5], [1.6, 0.46], [1.32, 0.52], [1.02, 0.78], [0.72, 1.06], [0.42, 1.26], [0.16, 1.36], [0, 1.38]];
      const s = new THREE.Shape();
      s.moveTo(-half[0][0], 0);
      for (const [px, py] of half) s.lineTo(-px, py);
      for (let i = half.length - 2; i >= 0; i--) s.lineTo(half[i][0], half[i][1]);
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.11);
      g.rotateY(Math.atan2(nx, nz)).translate(c[0] + nx * 2.3, y + 4.4, c[1] + nz * 2.3);
      P.add('stone', flat(g));
      for (const k of [-1, 1]) P.add('weathered', flat(new THREE.SphereGeometry(0.17, 6, 4)).translate(c[0] + nx * 2.32 - nz * k * 1.7, y + 4.85, c[1] + nz * 2.32 + nx * k * 1.7));
      P.add('weathered', flat(new THREE.SphereGeometry(0.13, 6, 4)).translate(c[0] + nx * 2.3, y + 5.9, c[1] + nz * 2.3));
    }
    // scrolls at the four corners and the urn finial
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      P.add('weathered', flat(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 7)).rotateZ(Math.PI / 2).rotateY(Math.atan2(sz, sx) + Math.PI / 2).translate(c[0] + sx * 1.95, y + 4.62, c[1] + sz * 1.95));
      P.add('stone', flat(new THREE.SphereGeometry(0.14, 6, 4)).translate(c[0] + sx * 2.2, y + 4.55, c[1] + sz * 2.2));
    }
    P.add('stone', lathe([[0.001, 0], [0.2, 0], [0.12, 0.12], [0.26, 0.38], [0.22, 0.58], [0.08, 0.72], [0.12, 0.8], [0.001, 0.98]], 8).translate(c[0], y + 6.25, c[1]));

    // the deep well: a round parapet with a two-post frame over it
    const w = at(12.6, 3.9), yw = gy(w[0], w[1]);
    P.add('stone', lathe([[0.75, -0.4], [0.95, -0.4], [0.95, 0.78], [0.88, 0.85], [0.75, 0.85]], 12).translate(w[0], yw, w[1]));
    P.add('black', new THREE.CircleGeometry(0.75, 12).rotateX(-Math.PI / 2).translate(w[0], yw + 0.55, w[1]));
    for (const s of [-1, 1]) P.box('weathered', w[0] + s * 1.0 - 0.12, yw - 0.3, w[1] - 0.12, w[0] + s * 1.0 + 0.12, yw + 1.95, w[1] + 0.12);
    P.box('weathered', w[0] - 1.15, yw + 1.8, w[1] - 0.1, w[0] + 1.15, yw + 2.0, w[1] + 0.1);
  }

  // ---------------------------------------------------------------- the two-stage domed mausoleum
  {
    const c = at(-12.5, -1.7), y = gy(c[0], c[1]);
    sqBlock(P, 'weathered', c, 2.6, y - 0.5, y + 0.6);
    sqBlock(P, 'stone', c, 2.0, y + 0.6, y + 3.45);
    niches(P, c, 2.0, y + 0.6, 1.35, 2.25);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) P.box('weathered', c[0] + sx * 2.0 - 0.22, y + 0.6, c[1] + sz * 2.0 - 0.22, c[0] + sx * 2.0 + 0.22, y + 3.45, c[1] + sz * 2.0 + 0.22);
    sqBlock(P, 'weathered', c, 2.3, y + 3.45, y + 3.7);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      P.add('stone', lathe([[0.001, 0], [0.16, 0], [0.11, 0.1], [0.2, 0.3], [0.14, 0.48], [0.05, 0.56], [0.001, 0.66]], 6).translate(c[0] + sx * 2.05, y + 3.7, c[1] + sz * 2.05));
    }
    sqBlock(P, 'stone', c, 1.5, y + 3.7, y + 4.95);                      // the upper stage
    niches(P, c, 1.5, y + 3.85, 0.75, 0.9);
    // a segmental pediment on each face of the upper stage
    for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as V2[]) {
      const s = new THREE.Shape();
      s.moveTo(-1.35, 0);
      for (let i = 0; i <= 8; i++) { const t = Math.PI - (i / 8) * Math.PI; s.lineTo(Math.cos(t) * 1.35, Math.sin(t) * 0.62); }
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.24, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.12);
      g.rotateY(Math.atan2(nx, nz)).translate(c[0] + nx * 1.42, y + 4.95, c[1] + nz * 1.42);
      P.add('weathered', flat(g));
    }
    P.add('stone', flat(new THREE.CylinderGeometry(1.25, 1.3, 0.35, 12)).translate(c[0], y + 5.12, c[1]));
    P.add('stone', lathe(domeProf(1.3, 1.45, 'round', 5), 12).translate(c[0], y + 5.3, c[1]));
    P.add('weathered', lathe([[0.001, 0], [0.12, 0], [0.08, 0.15], [0.16, 0.32], [0.05, 0.5], [0.001, 0.62]], 6).translate(c[0], y + 6.7, c[1]));
  }

  // ---------------------------------------------------------------- the small domed tomb
  {
    const c = at(-6.2, -1.5), y = gy(c[0], c[1]);
    sqBlock(P, 'weathered', c, 1.85, y - 0.4, y + 0.42);
    sqBlock(P, 'stone', c, 1.45, y + 0.42, y + 2.25);
    niches(P, c, 1.45, y + 0.42, 0.95, 1.45);
    sqBlock(P, 'weathered', c, 1.62, y + 2.25, y + 2.45);
    P.add('stone', lathe(domeProf(1.15, 0.95, 'round', 4), 12).translate(c[0], y + 2.45, c[1]));
    P.add('weathered', lathe([[0.001, 0], [0.09, 0], [0.12, 0.18], [0.04, 0.34], [0.001, 0.42]], 6).translate(c[0], y + 3.38, c[1]));
  }

  // ---------------------------------------------------------------- the ledger slabs on their plinths (instanced)
  {
    const box = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
    const medal = () => flat(new THREE.CylinderGeometry(1, 1, 1, 8)).translate(0, 0.5, 0);
    const plinth = kit.mat('stone'), plinth2 = kit.mat('weathered'), slab = kit.mat('darkGranite'), arms = kit.mat('granite');
    const groups: [number, number, number, number, number, number][] = [
      // x0, z0, columns, rows, column step (x), row step (z)
      [-23.0, -15.6, 4, 2, 3.3, 4.0],    // north-west rows
      [-3.0, -15.2, 3, 3, 3.7, 3.7],     // north, between the domed tombs and the obelisk
      [8.6, -16.4, 2, 2, 3.3, 3.6],      // round the pyramid
      [23.6, -16.6, 1, 3, 0, 4.1],
      [22.6, -3.6, 1, 2, 0, 3.6],        // east, south of the obelisk
      [-23.2, -6.2, 1, 5, 0, 3.6],       // along the west wall
      [-18.6, 9.0, 5, 2, 3.3, 4.0],      // south-west rows
      [-18.6, 16.4, 3, 1, 3.3, 0],
      [-1.0, 7.0, 3, 3, 3.3, 3.6],       // south, before the scrolled tomb
      [11.2, 11.4, 4, 2, 3.3, 3.7],      // south-east, clear of the path from the gate
      [2.6, 3.2, 1, 1, 0, 0],
      [-1.6, -4.2, 1, 1, 0, 0],
    ];
    for (const [x0, z0, nx, nz, dx, dz] of groups) {
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const p = at(x0 + i * dx + (R() - 0.5) * 0.4, z0 + j * dz + (R() - 0.5) * 0.3);
        const L = 2.2 + R() * 0.8, W = 1.25 + R() * 0.45, table = R() < 0.14, h = table ? 0.85 + R() * 0.25 : 0.28 + R() * 0.42;
        const turn = (R() - 0.5) * 0.05, y = gy(p[0], p[1]);
        I.add('plinth', box, R() < 0.35 ? plinth2 : plinth, tm(p[0], y - 0.35, p[1], turn, L, h + 0.35, W));
        I.add('slab', box, slab, tm(p[0], y + h, p[1], turn, L + 0.12, 0.14, W + 0.12));
        if (R() < 0.65) {
          // the carved arms, a round medallion near the head (west) end of the slab
          const off = -L * 0.22, c = Math.cos(turn), s = Math.sin(turn);
          I.add('arms', medal, arms, tm(p[0] + off * c, y + h + 0.14, p[1] - off * s, 0, 0.36, 0.02, 0.36));
        }
      }
    }
  }

  // ---------------------------------------------------------------- the beaten path from the gate, trees inside the east wall
  if (gate) {
    const g0 = gate.at(0, -0.9);
    strip(P, 'sand', [g0, at(20.5, 5.6), at(15.2, 2.4), at(11.2, 1.6)], 1.5, gy, 0.08);
  }
  const grove = new Grove(kit, lm, 77);
  grove.tree(...at(24.2, -10.8), 3.2).tree(...at(24.6, -0.6), 2.5).tree(...at(24.0, 13.6), 2.9);

  P.build(group);
  I.build(group);
  grove.build(group);
  return {
    group,
    notes: 'The walled Dutch cemetery of 1656 on its mapped outline: the skull-and-skeleton gate on the east side, the obelisk, the pyramid, three arched mausoleums, the well and 63 ledger slabs. '
      + 'Forms and heights from dated photographs (2008 to 2024), positions from the satellite view; slab count and sizes illustrated.',
  };
}
