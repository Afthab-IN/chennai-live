// Sathyam Cinemas (PVR Sathyam), 8 Thiru Vi Ka Road, Royapettah: the six-screen complex that opened in April 1974 as
// the Royal Theatre Complex, built by the Raja of Venkatagiri, bought by the Reddy family (SPI) in the 1980s and run
// by PVR since the August 2018 takeover; PVR's lease runs to 2036 (Swaroop Reddy, September 2026). Open in November
// 2026 (shows listed 12 to 15 Nov 2026).
//
// MAPPED: the site is the OSM cinema area w154030371; inside it stands the OSM building w385376037 (68 x 47 m), whose
// west face is the street front on Thiru Vi Ka Road. Both satellite footprints the tiles drop inside the site
// (oe6d902bf, oee7bc761, thin 40 x 4 m and 17 x 5 m strips along the south lane, estimated heights) are not buildings
// in the April 2026 Street View: the lane there is lined by the blue sheet hoarding of the construction site to the
// south, which is what this model draws on their line.
// MEASURED: Google Open Buildings 2.5D 23.65 m for w385376037 (639 px).
// ILLUSTRATED (Google Street View, April 2026, panos at 8 and 30 Thiru Vi Ka Road; satellite imagery 2026): the plain
// sand-coloured block with its stacks of small three-pane windows; the steel poster gantry along the west front and
// round the south-west corner, with the black PVR | sathyam board (Tamil பீவிஆர் | சத்யம்) among the film posters
// (plain lit panels); the dark glazed ground storey with its tall banners; the north-west stair tower; the stepped
// white roofs over the auditoria and the grey sheet roof over the east block; the rooftop plant.
// GUESSED: the roof heights of the individual auditoria (only the 23.65 m mean is measured); the back faces; the
// screens inside (Sathyam, Santham, Serene, Seasons, Six Degrees, Studio 5) and the atrium lobby are not seen.
// Sources: Wikipedia "SPI Cinemas" (1974, Royal Theatre Complex, PVR 2018, the lease); Kollyinsider 7 Oct 2014; The
// News Minute 15 Aug 2018; M9 17 Sep 2026; district.in listing (12 Nov 2026); Google Street View Apr 2026.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, centreOf, clip, inset, mass, plant, ringEdges, tanks, warm } from './_modern';
import { face, fromLeft, shopGlass } from './_stores';
import { Cine, POSTER, flatRoof, posters, poster1, sheetHoarding, sheetRoof, truss } from './_cinema';

const H = 23.65;          // measured roof
const G1 = 5.0;           // the glazed ground storey
const T0 = 6.2, T1 = 10.6; // the poster gantry

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1974), S = C.S, M = C.M;
  let bld = S.ring('w385376037');
  if (bld.length < 3) bld = kit.ringLocal(lm);
  if (bld.length < 3) return { group, notes: 'Sathyam Cinemas: no footprint mapped.' };

  // ---------------------------------------------------------------- massing by roof zone (west to east)
  const W = face(bld, S.dir('W')), N = face(bld, S.dir('N')), Sf = face(bld, S.dir('S'));
  const xs = bld.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const xa = x0 + 10, xb = x1 - 20;
  const front = clip(bld, 0, xa, false), mid = clip(clip(bld, 0, xa, true), 0, xb, false), east = clip(bld, 0, xb, true);
  const zs = bld.map((p) => p[1]), zc = (Math.min(...zs) + Math.max(...zs)) / 2 - 2;
  const midN = clip(mid, 1, zc, false), midS = clip(mid, 1, zc, true);
  const body = 'sand';
  mass(M, front, 0, 24.2, { body, parapet: 0.7, roof: 'concrete', coping: 'cream', facade: null });
  mass(M, midN, 0, H, { body, parapet: 0.6, roof: 'white', coping: 'cream', facade: null });
  mass(M, midS, 0, 22.4, { body, parapet: 0.6, roof: 'white', coping: 'cream', facade: null });
  mass(M, east, 0, 19.6, { body, parapet: 0, noRoof: true, facade: null });
  // the east block's grey sheet roof: its ridge runs north to south (along the west front) in the satellite view
  sheetRoof(M, inset(east, 0.2), 19.6, 1.6, { mat: 'steel', rib: 'darkSteel', gable: body, angle: Math.atan2(W.t[1], W.t[0]) });

  // ---------------------------------------------------------------- the west front
  const L = W.len, U = (s: number) => fromLeft(W, s), R = (s0: number, s1: number): [number, number] => {
    const a = U(s0), b = U(s1); return [Math.min(a, b), Math.max(a, b)];
  };
  // the glazed ground storey: dark shopfronts between black piers, the doors under the board
  {
    const [a, b] = R(0.6, L - 0.6);
    shopGlass(M, W, a, b, 0.25, G1 - 0.2, { bay: 4.3, pierW: 0.55, pier: 'black', frame: 'black', glass: warm('darkGlass'), lit: warm('glass'), transom: 1.0, riser: 0.3 });
    M.wallBox('black', W, a - 0.2, b + 0.2, G1 - 0.2, G1 + 0.55, 0.3, 0.02);
    // the tall banners hung in front of the piers
    for (const s of [6.5, 15.2, 23.9, 32.6, 41.3]) {
      if (s > L - 2) continue;
      const [p, q] = R(s - 0.55, s + 0.55);
      poster1(M, W, p, q, 1.0, 4.2, { mat: s === 23.9 ? 'purple@0.6' : 'craneBlue@0.55', off: 0.45, depth: 0.05, fw: 0.05, plain: true });
    }
  }
  // the gantry and its posters: posters along the north half, the board, two more posters, an empty bay at the south end
  {
    const [a, b] = R(0.4, L - 0.4);
    truss(M, W, a, b, T0, T1, { mat: 'steel', off: 0.15, depth: 0.85, bay: 3.4 });
    const off = 1.08;
    const boardS0 = L * 0.47, boardS1 = boardS0 + 9.6;
    const rowN = R(0.8, boardS0 - 0.4), rowS = R(boardS1 + 0.4, Math.min(L - 6.5, boardS1 + 9.4));
    posters(M, W, rowN[0], rowN[1], T0 + 0.4, 3.7, Math.max(1, Math.round((boardS0 - 1.2) / 4.3)), { off, gap: 0.25, frame: 'darkSteel', mats: [POSTER[0], POSTER[1], POSTER[3], POSTER[5], POSTER[2], POSTER[4]] });
    if (rowS[1] - rowS[0] > 3) posters(M, W, rowS[0], rowS[1], T0 + 0.4, 3.7, 2, { off, gap: 0.25, frame: 'darkSteel', mats: [POSTER[6], POSTER[0]] });
    // the black PVR | sathyam board
    const [ba, bb] = R(boardS0, boardS1), yb = T0 + 0.3, hb = 3.9;
    M.wallBox('black', W, ba, bb, yb, yb + hb, 0.3, off);
    const fo = off + 0.32;
    const pvr = U(boardS0 + 2.35), sat = U(boardS0 + 6.55), div = U(boardS0 + 4.25);
    C.text(W, pvr, yb + 1.55, 'PVR', { h: 2.0, color: '#f4d58a', glow: 1.0, off: fo, weight: '800', font: '"Helvetica Neue", Arial, sans-serif' });
    C.text(W, pvr, yb + 0.35, 'பீவிஆர்', { h: 1.2, color: '#f4d58a', glow: 0.9, off: fo });
    C.text(W, sat, yb + 1.55, 'sathyam', { h: 1.9, color: '#ffffff', glow: 1.0, off: fo, weight: '600', font: '"Arial Rounded MT Bold", "Helvetica Neue", Arial, sans-serif' });
    C.text(W, sat, yb + 0.35, 'சத்யம்', { h: 1.2, color: '#ffffff', glow: 0.9, off: fo });
    M.wallBox('white@0.8', W, div - 0.05, div + 0.05, yb + 0.6, yb + hb - 0.6, 0.04, fo - 0.02);
    // floodlights along the gantry head, lighting the posters at night
    const lampK = M.unit('box', 'lamp', false);
    for (let s = 2; s < L - 1; s += 3.4) {
      const p = W.a[0] + W.t[0] * U(s) + W.n[0] * 1.6, q = W.a[1] + W.t[1] * U(s) + W.n[1] * 1.6;
      M.put(lampK, p, T1 + 0.05, q, -Math.atan2(W.n[1], W.n[0]), 0.35, 0.18, 0.5);
    }
  }
  // the gantry wraps round the south-west corner onto the south face, empty there
  {
    // seen from the south the south-west corner is the left end of the face
    const sl = Sf.len, us = fromLeft(Sf, 0.4), ue = fromLeft(Sf, 15);
    truss(M, Sf, Math.min(us, ue), Math.max(us, ue), T0, T1, { mat: 'steel', off: 0.15, depth: 0.85, bay: 3.4 });
    const ga = fromLeft(Sf, 15.5), gb = fromLeft(Sf, sl * 0.58);
    shopGlass(M, Sf, Math.min(ga, gb) + 0.4, Math.max(ga, gb), 0.25, G1 - 0.2, { bay: 4.5, pier: 'black', frame: 'black', glass: 'darkGlass', lit: warm('darkGlass'), transom: 0 });
  }
  // the small three-pane windows of the upper wall: two stacks on the west front, one near the south-west corner
  const win = (e: typeof W, s: number, y: number, w: number, h: number) => {
    const u = fromLeft(e, s);
    M.wallQuad(M.rand() < 0.45 ? warm('darkGlass') : 'darkGlass', e, u - w / 2, u + w / 2, y, y + h, 0.05);
    for (const k of [-1 / 6, 1 / 6]) M.wallBox('steel', e, u + k * w - 0.04, u + k * w + 0.04, y, y + h, 0.06, 0.04);
    M.wallBox('cream', e, u - w / 2 - 0.1, u + w / 2 + 0.1, y - 0.18, y, 0.14, 0.02);
  };
  for (const y of [13.0, 15.3, 17.6]) win(W, 10, y, 2.1, 1.05);
  for (const y of [13.8, 16.4, 19.0]) win(W, L - 9.5, y, 2.6, 1.2);
  for (const y of [13.0, 15.3, 17.6]) win(Sf, 8, y, 2.0, 1.0);

  // ---------------------------------------------------------------- the south face's east part and the north side
  {
    // a lower wing with ribbon windows and a white stair tower, east along the south face
    const s0 = Sf.len * 0.62, s1 = Sf.len - 1;
    const [a, b] = [Math.min(fromLeft(Sf, s0), fromLeft(Sf, s1)), Math.max(fromLeft(Sf, s0), fromLeft(Sf, s1))];
    for (const y of [3.2, 7.0, 10.8]) M.wallQuad(warm('darkGlass'), Sf, a + 1, b - 6, y, y + 1.6, 0.05);
    const st = fromLeft(Sf, Sf.len * 0.6);
    M.wallBox('cream', Sf, st - 2.6, st + 2.6, -1.5, H + 1.6, 2.2, 0);
    for (let y = 3; y < H - 1; y += 3.4) M.wallQuad(warm('darkGlass'), Sf, st - 0.6, st + 0.6, y, y + 1.2, 2.25);
  }
  {
    // the north-west stair tower, a little taller than the block
    const s = 3.2, u = fromLeft(N, N.len - s);
    M.wallBox('cream', N, u - 2.8, u + 2.8, -1.5, 25.6, 2.6, 0);
    for (let y = 2.5; y < 24; y += 3.3) M.wallQuad(warm('darkGlass'), N, u - 0.5, u + 0.5, y, y + 1.4, 2.65);
    // the side entrance and the shops along the pathway
    const [a, b] = [Math.min(fromLeft(N, 8), fromLeft(N, N.len * 0.55)), Math.max(fromLeft(N, 8), fromLeft(N, N.len * 0.55))];
    shopGlass(M, N, a, b, 0.25, 3.8, { bay: 4.4, pier: 'sand', frame: 'darkSteel', glass: warm('glass'), transom: 0.8 });
    for (const y of [9.5, 14.5]) for (let s2 = 12; s2 < N.len - 10; s2 += 11) {
      const v = fromLeft(N, s2);
      M.wallQuad(warm('darkGlass'), N, v - 0.9, v + 0.9, y, y + 1.0, 0.05);
    }
  }
  // the east face: a service door and louvres of the plant rooms
  for (const e of ringEdges(east, 3)) {
    if (e.n[0] * S.dir('E')[0] + e.n[1] * S.dir('E')[1] < 0.6) continue;
    for (let u = 4; u < e.len - 4; u += 9) M.wallQuad('darkSteel', e, u, u + 2.4, 0.2, 3.0, 0.05);
    for (let u = 6; u < e.len - 6; u += 12) M.wallQuad('darkConcrete', e, u, u + 3, 12, 14, 0.05);
  }

  // ---------------------------------------------------------------- roofs: plant, tanks, lift rooms
  plant(M, inset(midN, 3), H, { density: 0.42, kinds: ['ahu', 'chiller', 'ahu', 'tower'] });
  plant(M, inset(midS, 3), 22.4, { density: 0.32, kinds: ['ahu', 'chiller', 'tank'] });
  {
    const c = centreOf(front);
    tanks(M, [[c[0], c[1] - 6], [c[0] + 1.8, c[1] - 6], [c[0], c[1] + 8]], 24.2, 'black');
    M.G.box('concrete', c[0] + 1.5, 24.2 + 1.6, c[1] + 2, 4.5, 3.2, 5.5);
  }
  flatRoof(M, inset(front, 1.2), 24.2 + 0.02, { par: 0, roof: 'concrete' });

  // ---------------------------------------------------------------- the lane hoarding of the construction site to the south
  {
    // 7.5 m out from the south face, from the west lane to 22 m past the south-east corner (where oe6d902bf ends)
    const pA = at(Sf, -4, 7.5), pB = at(Sf, Sf.len + 4, 7.5), ed = S.dir('E');
    const [pw, pe] = (pA[0] - pB[0]) * ed[0] + (pA[1] - pB[1]) * ed[1] > 0 ? [pB, pA] : [pA, pB];
    const dl = Math.hypot(pe[0] - pw[0], pe[1] - pw[1]) || 1;
    const far: V2 = [pe[0] + ((pe[0] - pw[0]) / dl) * 18, pe[1] + ((pe[1] - pw[1]) / dl) * 18];
    sheetHoarding(M, [pw, far], 6.0, { mat: 'boxBlue', plinth: 'concrete', step: 2.6 });
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w385376037 inside the cinema area w154030371, at the measured 23.65 m (Google 2.5D); the '
      + 'west front on Thiru Vi Ka Road, its poster gantry, the PVR | sathyam board, the windows and the roof zones are '
      + 'illustrated from April 2026 Street View and satellite imagery. The two satellite strips south of it are the blue '
      + 'site hoarding of the construction to the south, drawn on their line, not buildings.',
  };
}
