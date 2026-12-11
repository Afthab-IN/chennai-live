// The Chennai Silks, 55 North Usman Road, T. Nagar: the store rebuilt on the site of the building gutted by the fire
// of 31 May 2017 and demolished, reopened on 13 March 2019 with Sree Kumaran Thanga Maligai (jewellery) in the same
// building. Its narrow front on Usman Road is silver glass mosaic swept by white crescent bands ribbed like opened
// fans.
//
// MAPPED: OSM way w1126048185 (61 x 51 m): the 24.7 m west front on Usman Road, the 60 m south side, the north side
// on Pinjala Subramaniam Street with the parking entrances, and the wing reaching north at the back. Faces are found
// by the compass.
// MEASURED: Google Open Buildings 2.5D 40.3 m (80th percentile). The 2018 approval was for basement, ground and eight
// floors (1.10 lakh sq ft): a 5.5 m ground storey and eight 4.1 m floors reach 38.3 m, the eave slab and parapet 40 m.
// ILLUSTRATED (Google Street View, April 2026; photographs of October 2026 and December 2025): the silver mosaic front
// with seven white crescent bands sweeping down from the north edge and wrapping the south-west corner, each ribbed
// like a fan; the cream stone ground storey with the full-width band of gold letters, "தி சென்னை சில்க்ஸ்" over
// "The Chennai Silks" on the left and "ஸ்ரீ குமரன் தங்கமாளிகை" over "Sree Kumaran THANGA MALIGAI" on the right (the
// peacock medallion between them is left out); the white steel and glass canopy over the doors, the white tensile
// umbrellas on the pavement and the two stepped entrances; the charcoal north side with a plain white roundel (the
// logo disc, drawn plain); the tall black lattice pylon by the south-west corner (its board drawn plain); the thin
// white eave slab, the telecom mast and the navy roof sign "Sree Kumaran THANGAMALIGAI" at the south-west corner; the
// rows of solar panels on the roof (satellite). At night the crescents are lit white.
// GUESSED: the floor heights behind the blind front; the crescents' exact curves (read from one view).
// Sources: Google Street View (Apr 2026); Google Maps photographs (Oct 2026, Dec 2025); The News Minute, 8 Jun 2018
// (eight-storey rebuild approved) and 25 Jul 2018 (High Court stay); the store's inauguration video (13 Mar 2019);
// CMDA lock-and-seal register (2 Nov 2026: not sealed); Esri satellite view for the roof.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, type V3, at, inset, mass, ringEdges, solar, warm } from './_modern';
import { SCRIPT, Shop, face, freeEdge, fromLeft, lattice, ledRect, ledRun, poster, steps, umbrella } from './_stores';

const G1 = 7.4, TOP = 38.3, PAR = 1.6;
const GOLD = '#d8ae4f';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1885), M = S.M;
  const ring = S.ring('w1126048185');
  if (ring.length < 3) return { group, notes: 'The Chennai Silks footprint (w1126048185) is not mapped.' };
  const W = S.dir('W'), SO = S.dir('S'), N = S.dir('N');
  const front = face(ring, W), south = face(ring, SO), north = face(ring, N);
  const L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the body: grey cladding, the eave slab
  mass(M, ring, 0, TOP, { body: 'cladding', parapet: PAR, roof: 'concrete', coping: 'white', facade: null });
  for (const e of ringEdges(ring, 2)) {
    M.wallBox('white@0.6', e, -1.0, e.len + 1.0, TOP + PAR - 0.1, TOP + PAR + 0.45, 1.2, 0);
    if (e === front) continue;
    // the side walls: grey panels, charcoal low down on the street side
    const lowDark = e === north;
    if (lowDark) M.wallQuad('darkSteel', e, 0, e.len, 0, 12.5, 0.03);
    for (let y = 12.5; y < TOP; y += 4.1) M.wallBox('stone', e, 0, e.len, y, y + 0.12, 0.06, 0.02);
  }

  // ---------------------------------------------------------------- the west front: silver mosaic and white crescents
  M.wallQuad('steel@0.12', front, 0, L, G1, TOP + PAR, 0.05);
  // the mosaic's fine grid catches the light
  const bar = M.unit('bar', 'glass'), fin = M.unit('fin', 'glass', false);
  for (let y = G1 + 0.6; y < TOP + PAR; y += 0.6) { const c = at(front, L / 2, 0.06); M.onWall(bar, c[0], y, c[1], front.n, L, 0.05, 0.02); }
  for (let s = 0.6; s < L; s += 0.6) { const p = at(front, s, 0.06); M.onWall(fin, p[0], G1, p[1], front.n, 0.05, TOP + PAR - G1, 0.02); }
  // seven crescents: arcs of circles centred above the north end, each 2.6 m wide, ribbed like a fan,
  // carried round the south-west corner onto the south side
  const C: [number, number] = [-5.5, TOP + 8.5];
  const wrap = Math.min(7, south.len * 0.2);
  const toWall = (s: number, y: number, off: number): V3 | null => {
    if (s < 0 || y < G1 + 0.2 || y > TOP + PAR) return null;
    if (s <= L) { const p = at(front, U(s), off); return [p[0], y, p[1]]; }
    if (s - L > wrap) return null;
    const p = at(south, fromLeft(south, s - L), off);
    return [p[0], y, p[1]];
  };
  for (let k = 0; k < 7; k++) {
    const r0 = 11.5 + k * 5.4, r1 = r0 + 2.6;
    let rib = 0;
    for (let a = -100; a < 15; a += 2.5) {
      const t0 = (a * Math.PI) / 180, t1 = ((a + 2.5) * Math.PI) / 180;
      const P = (r: number, t: number, off: number) => toWall(C[0] + r * Math.cos(t), C[1] + r * Math.sin(t), off);
      const q = [P(r0, t0, 0.32), P(r0, t1, 0.32), P(r1, t1, 0.32), P(r1, t0, 0.32)];
      if (q.some((v) => !v)) continue;
      const [A, B, Cc, D] = q as V3[];
      // the band face (lit white at night) and its lower and upper edges
      const A0 = P(r0, t0, 0.06)!, B0 = P(r0, t1, 0.06)!, C0 = P(r1, t1, 0.06), D0 = P(r1, t0, 0.06);
      M.G.quad('white@0.75', A, B, Cc, D, [A[0] - A0[0], 0, A[2] - A0[2]]);
      // warm LED strings along the band's lower and upper edges (the crescents are lined with lights at night)
      for (const [ra, rb] of [[r0 + 0.06, r0 + 0.22], [r1 - 0.22, r1 - 0.06]]) {
        const q2 = [P(ra, t0, 0.37), P(ra, t1, 0.37), P(rb, t1, 0.37), P(rb, t0, 0.37)];
        if (q2.every((v) => v)) M.G.quad('lamp', q2[0]!, q2[1]!, q2[2]!, q2[3]!, [A[0] - A0[0], 0, A[2] - A0[2]]);
      }
      M.G.quad('white', A0, B0, B, A, [A[0] - A0[0], -1, A[2] - A0[2]]);
      if (C0 && D0) M.G.quad('white', D, Cc, C0, D0, [0, 1, 0]);
      // a rib every other step, standing proud like the folds of a fan
      if (rib++ >= 0) {
        const R0 = P(r0 + 0.1, t0, 0.5), R1 = P(r1 - 0.1, t0, 0.5);
        if (R0 && R1) M.G.beam('lamp', R0, R1, 0.12, 0.12);
      }
    }
  }

  // ---------------------------------------------------------------- the ground storey: stone, gold letters, canopy
  M.wallBox('cream', front, -0.3, L + 0.3, 0, G1, 0.45, 0);
  const band = { y: 4.7, h: 2.6 };
  S.text(front, U(L * 0.27), band.y + 1.25, 'தி சென்னை சில்க்ஸ்', { h: 1.35, color: GOLD, glow: 1.7, maxW: L * 0.44, off: 0.55 });
  S.text(front, U(L * 0.27), band.y + 0.0, 'The Chennai Silks', { h: 1.5, color: GOLD, font: SCRIPT, glow: 1.7, maxW: L * 0.42, off: 0.55 });
  S.text(front, U(L * 0.75), band.y + 1.25, 'ஸ்ரீ குமரன் தங்கமாளிகை', { h: 1.25, color: GOLD, glow: 1.7, maxW: L * 0.44, off: 0.55 });
  S.text(front, U(L * 0.75), band.y + 0.1, 'Sree Kumaran THANGA MALIGAI', { h: 1.1, color: GOLD, glow: 1.7, maxW: L * 0.44, off: 0.55 });
  ledRun(M, front, 0.3, L - 0.3, band.y + band.h + 0.15, 'gold@1.5', 0.6, 0.1);
  ledRun(M, front, 0.3, L - 0.3, G1 - 0.1, 'gold@1.5', 0.5, 0.1);
  // two stepped entrances under the white steel and glass canopy
  for (const s of [L * 0.27, L * 0.75]) {
    const u = U(s);
    M.wallQuad(warm('glass'), front, u - 3.0, u + 3.0, 0.9, 4.2, 0.5);
    for (const du of [-3, -1, 1, 3]) M.wallBox('gold', front, u + du - 0.05, u + du + 0.05, 0.9, 4.2, 0.08, 0.5);
    steps(M, front, u - 3.6, u + 3.6, 0.9, { n: 5, tread: 0.32, mat: 'granite', rail: 'steel', rails: 2, off: 0.45 });
  }
  {
    const a = at(front, 0, 0.45), b = at(front, L, 0.45), c2 = at(front, L, 3.4), d = at(front, 0, 3.4);
    const y = 4.45;
    M.G.quad('glass@0.7', [a[0], y, a[1]], [b[0], y, b[1]], [c2[0], y - 0.3, c2[1]], [d[0], y - 0.3, d[1]], [0, 1, 0], true);
    M.G.beam('white', [d[0], y - 0.35, d[1]], [c2[0], y - 0.35, c2[1]], 0.25, 0.3);
    for (let s = 1; s < L; s += 4) { const p = at(front, s, 0.45), q = at(front, s, 3.4); M.G.beam('white', [p[0], y, p[1]], [q[0], y - 0.3, q[1]], 0.14, 0.2); }
    ledRun(M, front, 0.5, L - 0.5, y - 0.45, 'white@1.5', 3.3, 0.1);
  }
  // white tensile umbrellas on angled posts over the pavement
  for (const s of [L * 0.12, L * 0.5, L * 0.88]) {
    const p = at(front, U(s), 6.2);
    umbrella(M, p[0], p[1], 3.6, 2.4, { mat: 'membrane@0.5', post: 'white', rise: 0.8, tilt: [-front.n[0] * 0.6, -front.n[1] * 0.6] });
  }

  // ---------------------------------------------------------------- the north side: the plain white roundel
  {
    const u = fromLeft(north, north.len - 4.5);
    const p = at(north, u, 0.25), n = north.n, t: V2 = [n[1], -n[0]];
    for (let k = 0; k < 20; k++) {
      const a = (k / 20) * Math.PI * 2, b = ((k + 1) / 20) * Math.PI * 2, r = 3.0, y = 16;
      M.G.triF('white@0.9', [p[0], y, p[1]], [p[0] + t[0] * Math.cos(a) * r, y + Math.sin(a) * r, p[1] + t[1] * Math.cos(a) * r],
        [p[0] + t[0] * Math.cos(b) * r, y + Math.sin(b) * r, p[1] + t[1] * Math.cos(b) * r], [n[0], 0, n[1]]);
    }
    // the white script name beside it, lit at night (the Diwali photographs)
    S.text(north, fromLeft(north, north.len - 15.5), 14.4, 'The Chennai Silks', { h: 3.4, color: '#ffffff', font: SCRIPT, glow: 1.7, maxW: 17, off: 0.2 });
  }

  // ---------------------------------------------------------------- the black lattice pylon by the south-west corner
  {
    const p = at(south, fromLeft(south, 7.5), 3.2);
    const e = freeEdge(p, S.dir(315), 4.2);
    lattice(M, e, 2.1, 2.4, 1.6, -0.3, 24, { mat: 'black', bay: 2.4, rail: 3.0, off: -0.8 });
    poster(M, e, 2.1, 15.0, 4.0, 9.0, { frame: 'black', mat: 'sand@0.9', off: 0.85 });
  }

  // ---------------------------------------------------------------- the roof: navy sign, mast, solar panels
  {
    const y = TOP + PAR + 0.45;
    const sw = at(front, U(L - 6.5), -1.2);
    const e = freeEdge(sw, front.n, 12);
    lattice(M, e, 6, 11, 1.2, TOP, y + 3.4, { mat: 'darkSteel', off: -1.3 });
    M.onWall(M.unit('box', 'hull'), sw[0], y + 0.5, sw[1], e.n, 12, 3.0, 0.3);
    S.text(e, 3.2, y + 0.75, 'Sree Kumaran', { h: 2.0, color: '#ffffff', font: SCRIPT, glow: 1.8, maxW: 5.4, off: 0.17 });
    S.text(e, 8.6, y + 0.95, 'THANGAMALIGAI', { h: 1.3, color: '#ffffff', glow: 1.8, maxW: 6.2, off: 0.17 });
    ledRect(M, e, 0.05, 11.95, y + 0.5, y + 3.5, 'white@1.4', 0.2, 0.1);
    // the telecom mast
    const mp = at(north, north.len * 0.5, -8);
    const me = freeEdge(mp, N, 1.4);
    lattice(M, me, 0.7, 1.2, 1.2, TOP, TOP + 11, { mat: 'black', bay: 1.2, rail: 1.8, off: -0.6 });
    solar(M, inset(ring, 3.5), TOP + 0.05, { tilt: 0.18, margin: 2, share: 0.8 });
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1126048185; 38.3 m to the roof and 40 m to the eave and parapet (Google 2.5D 40.3 m; basement, ground '
      + 'and eight floors approved in 2018, reopened 13 March 2019). The mosaic front with its seven fan-ribbed crescents, the gold '
      + 'letters, canopies, pylon and roof sign are illustrated from April 2026 Street View; the medallion and logos are left out.',
  };
}
