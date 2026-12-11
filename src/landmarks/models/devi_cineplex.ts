// Devi Cineplex, 48 Anna Salai (Mount Road): the four-screen complex of T.N.K. Govindaraju Chetty and Co., set back
// from Mount Road behind a large forecourt. Devi opened on 23 May 1970 (inaugurated by Chief Minister M. Karunanidhi
// on 17 May, first show Sweet Charity in 70 mm), Devi Paradise on 5 July 1970, Devi Bala on 12 August 1971 and Devi
// Kala on 21 November 1974, all in one building: Devi 838 seats, Devi Paradise 1,047 (third floor), Devi Bala 308
// (below ground), Devi Kala 269 (second floor). The main screen was renovated and reopened on 18 May 2018. Standing
// in November 2026; whether it was screening that week is not confirmed (no shows listed on 12 Nov 2026).
//
// MAPPED: the OSM building w1130786900 (the record's own footprint, "Devi Cineplex", building:levels 5). Its west
// face and the cut south-west corner are the front on the forecourt, confirmed by the March 2025 Street View taken
// from the forecourt.
// MEASURED: Google Open Buildings 2.5D 19.95 m (554 px); the record's 16.1 m comes from the five OSM levels and is
// too low for a third-floor 1,047-seat hall, so the measured height is used.
// ILLUSTRATED (Google Street View, March 2025; visitors' photos dated April 2022, May 2024 and July 2019): the white
// 1970s block with its cantilevered top eave on raking brackets; the two window floors under it; the band of giant
// film posters (plain lit panels); the white box-office fascia with DEVI CINEPLEX and BOX OFFICE in red under a rounded
// steel canopy; the DEVI CINEPLEX board (DEVI in gold, CINEPLEX in cream on dark brown) on the crown at the north end;
// the granite steps at the south end; the lift room on the roof.
// GUESSED: the floor heights; the plain north, east and south walls; the roof plant.
// Sources: devicinemas.in (screens, seats, floors, opening dates); 3rdeyereports 22 May 2020; Film Companion 25 May
// 2020; Behindwoods 16 May 2018; Boloji 30 May 2020; Google Street View Mar 2025.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type Modern, type V3, at, centreOf, inset, mass, plant, ringEdges, warm } from './_modern';
import { SERIF, face, fromLeft, steps } from './_stores';
import { Cine, POSTER, posters } from './_cinema';

const H = 19.95;
const BOX = 4.4;           // the box-office storey
const P0 = 5.2, P1 = 11.0; // the poster band
const EAVE = 17.4;         // top of the cantilevered eave at the wall

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1970), S = C.S, M = C.M;
  let ring = S.ring('w1130786900');
  if (ring.length < 3) ring = kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Devi Cineplex: no footprint mapped.' };

  mass(M, ring, 0, H, { body: 'white', parapet: 0.9, roof: 'concrete', coping: 'offwhite', facade: null });

  // the front: the long west face and the cut south-west corner, both on the forecourt
  const W = face(ring, S.dir('W')), SW = face(ring, S.dir(225), 6);
  const fronts: Edge[] = [W];
  if (SW && SW.i !== W.i) fronts.push(SW);

  for (const e of fronts) {
    const L = e.len, main = e === W;
    const a = 0.3, b = L - 0.3;
    // the box-office storey: counters and glass doors behind a white fascia with red letters
    M.wallQuad(warm('darkGlass'), e, a, b, 0.3, BOX - 0.9, 0.05);
    for (let u = a + 2.2; u < b - 1; u += 2.6) M.wallBox('bronze', e, u - 0.1, u + 0.1, 0.3, BOX - 0.9, 0.12, 0.05);
    M.wallBox('darkGranite', e, a, b, -0.3, 0.9, 0.25, 0.05);
    // the rounded steel canopy, its white fascia hanging at the front edge with the red letters
    const cd = 1.7;
    roundCanopy(M, e, a, b, BOX, cd);
    M.wallBox('white@0.35', e, a, b, BOX - 1.05, BOX, 0.22, cd - 0.1);
    M.wallBox('paintBlue', e, a, b, BOX - 1.15, BOX - 1.05, 0.24, cd - 0.1);
    if (main) {
      const red = '#c8202a';
      const s1 = fromLeft(e, L * 0.36), s2 = fromLeft(e, L * 0.74);
      C.text(e, s1, BOX - 1.02, 'DEVI CINEPLEX', { h: 1.0, color: red, glow: 0.9, off: cd + 0.14, font: SERIF, maxW: L * 0.5 });
      C.text(e, s2, BOX - 1.02, 'BOX OFFICE', { h: 1.0, color: red, glow: 0.9, off: cd + 0.14, font: SERIF, maxW: L * 0.36 });
    }
    // the poster band: giant film posters edge to edge
    const n = Math.max(1, Math.round(L / 5.8));
    posters(M, e, a + 0.2, b - 0.2, P0, P1 - P0, n, { off: 0.1, gap: 0.12, depth: 0.22, frame: 'darkSteel', mats: main ? POSTER : [POSTER[7], POSTER[2]] });
    // the two window floors under the eave: big dark panes, then a row of smaller windows
    M.wallBox('white', e, a, b, P1 + 0.1, P1 + 0.6, 0.3, 0.02);
    const nb = Math.max(1, Math.round(L / 4.2)), bw = (b - a) / nb;
    for (let k = 0; k < nb; k++) {
      const u0 = a + k * bw + 0.35, u1 = a + (k + 1) * bw - 0.35;
      M.wallQuad(warm('darkGlass'), e, u0, u1, 11.9, 13.9, 0.05);
      M.wallBox('white', e, u0 - 0.12, u1 + 0.12, 11.75, 11.9, 0.25, 0.02);
      for (const f of [0.28, 0.72]) {
        const v0 = u0 + (u1 - u0) * f - 0.45, v1 = v0 + 0.9;
        M.wallQuad(warm('darkGlass'), e, v0, v1, 14.7, 15.9, 0.05);
      }
    }
    M.wallBox('white', e, a, b, 14.1, 14.4, 0.35, 0.02);
    // the cantilevered eave on raking brackets, the 1970s signature of the block
    // the slab: top 17.4 m at the wall rising to 18.3 m at the edge 2.7 m out, its soffit from 16.6 m up to 17.8 m;
    // the brackets hang under the soffit from the window band at 14.2 m
    upswept(M, e, a - 0.2, b + 0.2, 17.4, 16.6, 18.3, 17.8, 2.7);
    const nr = Math.max(2, Math.round(L / 4.1));
    for (let k = 0; k <= nr; k++) bracket(M, e, a + ((b - a) * k) / nr, 14.2, 16.6, 17.8, 2.6);
  }

  // the crown at the north end of the front: the DEVI CINEPLEX board on a raised parapet
  {
    const e = W, L = e.len, sn = 1.2, se = 13.5; // from the north end, as the forecourt reads it
    const u0 = fromLeft(e, sn), u1 = fromLeft(e, se), a = Math.min(u0, u1), b = Math.max(u0, u1);
    M.wallBox('white', e, a, b, H, H + 2.6, 0.8, -0.6);
    M.wallBox('bronze', e, a + 0.4, b - 0.4, H + 0.35, H + 2.25, 0.25, 0.22);
    const mid = fromLeft(e, (sn + se) / 2 - 1.6);
    C.text(e, mid, H + 0.45, 'DEVI', { h: 1.75, color: '#e0b547', glow: 1.0, off: 0.5, font: SERIF, align: 'right' });
    C.text(e, mid, H + 0.62, ' CINEPLEX', { h: 1.4, color: '#efe3c0', glow: 0.9, off: 0.5, font: SERIF, weight: '600', align: 'left' });
    void L;
  }

  // the plain north, east and south walls: rows of small windows and service doors
  for (const e of ringEdges(ring, 6)) {
    if (fronts.some((f) => f.i === e.i)) continue;
    const n = Math.max(1, Math.floor(e.len / 5));
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * e.len) / n;
      for (const y of [7.5, 12.2, 15.0]) if (M.rand() < 0.7) M.wallQuad(M.rand() < 0.45 ? warm('darkGlass') : 'darkGlass', e, u - 0.6, u + 0.6, y, y + 1.0, 0.04);
    }
    M.wallBox('offwhite', e, 0, e.len, EAVE - 0.4, EAVE + 0.1, 0.3, 0.02);
  }

  // the granite steps up to the entrance at the south end of the front
  {
    const e = SW ?? W, L = e.len;
    const u0 = fromLeft(e, L * 0.25), u1 = fromLeft(e, L * 0.95);
    steps(M, e, Math.min(u0, u1), Math.max(u0, u1), 1.2, { n: 7, tread: 0.38, mat: 'granite', rail: 'steel', rails: 3, off: 1.6 });
  }

  // the roof: the lift room with its small sign box, plant and tanks
  {
    const c = centreOf(ring);
    M.G.box('white', c[0] + 3, H + 2.1, c[1] + 4, 7, 4.2, 6);
    M.G.box('paintBlue@0.5', c[0] + 3 + W.n[0] * 3.7, H + 4.6, c[1] + 4 + W.n[1] * 3.7, 3.2, 1.0, 0.25, -Math.atan2(W.t[1], W.t[0]));
    plant(M, inset(ring, 6), H, { density: 0.55, avoid: [[[c[0] + 3, c[1] + 4], 7]], kinds: ['ahu', 'chiller', 'tank', 'ahu', 'tower'] });
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1130786900 at the measured 19.95 m (Google 2.5D; the five OSM levels give only 16.1 m). '
      + 'The forecourt front (west face and cut corner), its cantilevered eave on raking brackets, the poster band, the red '
      + 'DEVI CINEPLEX and BOX OFFICE fascia and the DEVI CINEPLEX crown board are illustrated from March 2025 Street View '
      + 'and dated visitors\' photos.',
  };
}

/** The rounded steel canopy over the box office: a quarter-round nosing in a few facets, depth out from the wall. */
function roundCanopy(M: Modern, e: Edge, u0: number, u1: number, y: number, depth: number) {
  const P = (u: number, d: number, yy: number): V3 => { const p = at(e, u, d); return [p[0], yy, p[1]]; };
  const segs = 4, r = 0.75;
  // the flat top out to the start of the round nose
  M.G.quad('steel', P(u0, 0.05, y + r), P(u1, 0.05, y + r), P(u1, depth - r, y + r), P(u0, depth - r, y + r), [0, 1, 0]);
  for (let k = 0; k < segs; k++) {
    const t0 = (k / segs) * Math.PI / 2, t1 = ((k + 1) / segs) * Math.PI / 2;
    const d0 = depth - r + Math.sin(t0) * r, y0 = y + Math.cos(t0) * r, d1 = depth - r + Math.sin(t1) * r, y1 = y + Math.cos(t1) * r;
    const tm = (t0 + t1) / 2;
    M.G.quad('steel', P(u0, d0, y0), P(u1, d0, y0), P(u1, d1, y1), P(u0, d1, y1), [e.n[0] * Math.sin(tm), Math.cos(tm), e.n[1] * Math.sin(tm)]);
  }
  M.G.quad('white@0.4', P(u0, 0.05, y), P(u1, 0.05, y), P(u1, depth, y), P(u0, depth, y), [0, -1, 0]);
  for (const [u, s] of [[u0, -1], [u1, 1]] as [number, number][]) M.G.quad('steel', P(u, 0.05, y), P(u, depth, y), P(u, depth - r, y + r), P(u, 0.05, y + r), [e.t[0] * s, 0, e.t[1] * s]);
  // downlights under it
  const lamp = M.unit('box', 'lamp', false);
  for (let u = u0 + 1.2; u < u1 - 0.5; u += 2.6) { const p = at(e, u, depth * 0.55); M.put(lamp, p[0], y - 0.08, p[1], 0, 0.35, 0.06, 0.35); }
}

/** The upswept top eave: a slab depth out, its top from yt (at the wall) to yte (edge), its soffit from ys to yse. */
function upswept(M: Modern, e: Edge, u0: number, u1: number, yt: number, ys: number, yte: number, yse: number, depth: number) {
  const P = (u: number, d: number, yy: number): V3 => { const p = at(e, u, d); return [p[0], yy, p[1]]; };
  M.G.quad('white', P(u0, 0, yt), P(u1, 0, yt), P(u1, depth, yte), P(u0, depth, yte), [0, 1, 0]);
  M.G.quad('white', P(u0, 0, ys), P(u1, 0, ys), P(u1, depth, yse), P(u0, depth, yse), [e.n[0] * 0.4, -1, e.n[1] * 0.4]);
  M.G.quad('white', P(u0, depth, yse), P(u1, depth, yse), P(u1, depth, yte), P(u0, depth, yte), [e.n[0], 0, e.n[1]]);
  for (const [u, s] of [[u0, -1], [u1, 1]] as [number, number][]) {
    M.G.quad('white', P(u, 0, ys), P(u, depth, yse), P(u, depth, yte), P(u, 0, yt), [e.t[0] * s, 0, e.t[1] * s]);
  }
}

/** One raking bracket: a triangular fin from the wall (y0 up to the soffit at ys) out to the soffit at the edge (yse). */
function bracket(M: Modern, e: Edge, u: number, y0: number, ys: number, yse: number, depth: number) {
  const P = (d: number, yy: number, du = 0): V3 => { const p = at(e, u + du, d); return [p[0], yy, p[1]]; };
  const w = 0.14;
  for (const s of [-1, 1]) M.G.triF('white', P(0, y0, s * w), P(0, ys, s * w), P(depth, yse - 0.02, s * w), [e.t[0] * s, 0, e.t[1] * s]);
  M.G.quad('offwhite', P(0, y0, -w), P(0, y0, w), P(depth, yse - 0.02, w), P(depth, yse - 0.02, -w), [e.n[0], -0.8, e.n[1]]);
}
