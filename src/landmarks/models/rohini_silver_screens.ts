// Rohini Silver Screens, 141/2 Poonamallee High Road (EVR Periyar Salai), Koyambedu, by the CMBT junction: the
// multiplex that began as the Rohini Complex (1980s by some accounts, 1991 by others; unsettled), owned by R.
// Panneerselvam's family, rebuilt in phases from 2015 by KSquare Architects into seven screens (Rohini, Rukmini,
// Rakcini, Rahini, Rupini, Randhini and R Mini, 2,246 seats) behind a new glass lobby. Open in November 2026.
//
// MAPPED: the site is the OSM cinema area w219516141 joined with the OSM building w219516143 (58 x 44 m). The tiles
// drop every building whose centre lies inside the site, so this model builds all four: the main building
// w219516143, and the satellite footprints o43ddf5b3 (the lobby, 7.1 m), od56bef75 (the police booth at the gate,
// 4.4 m) and o26947afa (a utility room behind, 4.5 m, estimated).
// MEASURED: Google Open Buildings 2.5D 13.56 m for w219516143 (532 px) and 7.1 and 4.4 m for the two footprints.
// ILLUSTRATED (Google Street View April 2026 from the highway; satellite imagery 2026): the low glass lobby along the
// forecourt with posters on the wall over it; the main block behind with white flat roofs at both ends and a grey sheet
// roof between them; the turf of the cricket nets on the lower east wing, caged in netting with floodlights; the tall
// steel hoarding tower at the south-west corner of the forecourt with its stacked film boards; the scaffold of a
// tenant's new sign on the lobby's east end (its words left out); the police booth with its ad boards on top. All
// posters and boards are plain lit panels.
// GUESSED: the roof heights of the zones and of the east wing (only the 13.56 m mean is measured); the lobby's length;
// the hoarding tower's height (about 22 m). No ROHINI name sign is visible in the April 2026 views, so none is drawn.
// Sources: TheatresDB (seven screens, 2,246 seats); KSquare Architects project page (the conversion and glass lobby);
// OneIndia Tamil 30 Mar 2023 (R. Panneerselvam); Cinematimes (showing on 12 Nov 2026); Google Street View Apr 2026.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, block, centreOf, clip, inset, mass, plant, ringEdges, signBand, warm } from './_modern';
import { face, fromLeft } from './_stores';
import { Cine, POSTER, poster1, sheetRoof, standBoard } from './_cinema';

const H = 13.56;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1991), S = C.S, M = C.M;
  const B = S.ring('w219516143');
  if (B.length < 3) return { group, notes: 'Rohini Silver Screens: the main building w219516143 is not mapped.' };
  const sd = S.dir('S'), ed = S.dir('E'), nd = S.dir('N');
  const along = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];

  // ---------------------------------------------------------------- the main block and its roof zones
  // the frame here has +x north and +z east; cut by the compass so the zones follow the real layout
  const eAx = Math.abs(ed[1]) > Math.abs(ed[0]) ? 1 : 0, eS = Math.sign(ed[eAx]);
  const nAx = eAx === 1 ? 0 : 1, nS = Math.sign(nd[nAx]);
  const eCut = (B.reduce((m, p) => Math.max(m, p[eAx] * eS), -Infinity) - 14) * eS;
  const eastWing = clip(B, eAx as 0 | 1, eCut, eS > 0), main = clip(B, eAx as 0 | 1, eCut, eS < 0);
  const nLo = Math.min(...B.map((p) => p[nAx] * nS)), nHi = Math.max(...B.map((p) => p[nAx] * nS));
  const c1 = (nLo + (nHi - nLo) * 0.33) * nS, c2 = (nLo + (nHi - nLo) * 0.63) * nS;
  const southZ = clip(main, nAx as 0 | 1, c1, nS < 0), rest = clip(main, nAx as 0 | 1, c1, nS > 0);
  const midZ = clip(rest, nAx as 0 | 1, c2, nS < 0), northZ = clip(rest, nAx as 0 | 1, c2, nS > 0);
  mass(M, southZ, 0, H, { body: 'cladding', parapet: 0.7, roof: 'white', coping: 'offwhite', facade: null });
  mass(M, midZ, 0, 12.6, { body: 'cladding', parapet: 0, noRoof: true, facade: null });
  sheetRoof(M, inset(midZ, 0.15), 12.6, 2.1, { mat: 'steel', rib: 'darkSteel', gable: 'cladding', angle: Math.atan2(ed[1], ed[0]), ribStep: 1.4 });
  mass(M, northZ, 0, 14.6, { body: 'cladding', parapet: 0.7, roof: 'white', coping: 'offwhite', facade: null });
  mass(M, eastWing, 0, 7.6, { body: 'cladding', parapet: 0.4, roof: 'concrete', coping: 'offwhite', facade: null });
  plant(M, inset(northZ, 3), 14.6, { density: 0.35, kinds: ['ahu', 'chiller', 'ahu'] });
  plant(M, inset(southZ, 3), H, { density: 0.25, kinds: ['ahu', 'tank'] });

  // the turf of the cricket nets on the east wing, caged in netting with floodlights
  {
    const t = inset(eastWing, 1.2);
    if (t.length >= 3) {
      M.G.cap('pitch@0.35', t, 7.62, 1);
      const c = centreOf(t);
      for (const e of ringEdges(inset(t, 1.5), 3)) M.G.beam('white', [e.a[0], 7.65, e.a[1]], [e.b[0], 7.65, e.b[1]], 0.08, 0.02);
      M.G.beam('white', [c[0] - ed[0] * 4, 7.65, c[1] - ed[1] * 4], [c[0] + ed[0] * 4, 7.65, c[1] + ed[1] * 4], 0.1, 0.02);
      const post = M.unit('box', 'darkSteel'), net = M.unit('box', 'darkGlass', false);
      for (const e of ringEdges(t, 2)) {
        const n = Math.max(1, Math.round(e.len / 4));
        for (let k = 0; k <= n; k++) { const p = at(e, (k * e.len) / n); M.put(post, p[0], 7.6, p[1], 0, 0.14, 6.2, 0.14); }
        const yaw = -Math.atan2(e.t[1], e.t[0]), m = at(e, e.len / 2);
        for (let y = 8.4; y < 13.8; y += 0.9) M.put(net, m[0], y, m[1], yaw, e.len, 0.03, 0.03);
        for (let u = 0.6; u < e.len; u += 0.9) { const p = at(e, u); M.put(net, p[0], 7.6, p[1], yaw, 0.03, 6.2, 0.03); }
      }
      // the floodlight poles at the corners
      for (const p of t) {
        M.G.post('darkSteel', p[0], p[1], 7.6, 15.5, 0.1, 0.08, 6);
        M.G.box('floodlight', p[0] + (c[0] - p[0]) * 0.03, 15.5, p[1] + (c[1] - p[1]) * 0.03, 0.9, 0.5, 0.35, -Math.atan2(c[1] - p[1], c[0] - p[0]));
      }
    }
  }

  // ---------------------------------------------------------------- the glass lobby along the forecourt
  const Sm = face(main, sd), Sb = face(B, sd);
  {
    // the lobby runs along the whole south face (the blue-grey strip in the satellite view); its west part lies behind
    // the shops on the highway, so only the part east of the hoarding tower faces the forecourt
    const L = Sm.len, depth = 8.0, h = 7.1;
    const s0 = 1.0, s1 = Sb.len - 0.5;
    const A = at(Sb, fromLeft(Sb, s0), 0), Bp = at(Sb, fromLeft(Sb, s1), 0);
    const lob: V2[] = [A, Bp, at(Sb, fromLeft(Sb, s1), depth), at(Sb, fromLeft(Sb, s0), depth)];
    mass(M, lob, 0, h, { body: 'darkConcrete', parapet: 0.6, roof: 'concrete', coping: 'offwhite', facade: null });
    const lf = face(lob, sd);
    const U = (s: number) => fromLeft(lf, s);
    M.wallQuad(warm('glass'), lf, 0.4, lf.len - 0.4, 0.3, 4.6, 0.05);
    const fin = M.unit('fin', 'darkSteel');
    for (let u = 0.4; u < lf.len; u += 2.0) { const p = at(lf, u, 0.05); M.onWall(fin, p[0], 0.3, p[1], lf.n, 0.1, 4.3, 0.12); }
    // the fascia: a white band, then a dark grey panel with a tenant's sign (left generic)
    M.wallBox('offwhite', lf, 0.2, lf.len - 0.2, 4.6, 5.2, 0.4, 0);
    const pa = Math.min(U(lf.len * 0.18), U(lf.len * 0.36)), pb = Math.max(U(lf.len * 0.18), U(lf.len * 0.36));
    M.wallBox('darkSteel', lf, pa, pb, 0.3, 4.6, 0.5, 0);
    signBand(M, lf, pa + 0.3, pb - 0.3, 2.0, 1.6, { back: null, mats: ['red@0.9', 'white@0.7'], off: 0.55 });
    // a row of film posters on the main block's wall above the lobby roof
    for (const [s, w] of [[L * 0.12, 9.5], [L * 0.45, 7.5]] as [number, number][]) {
      const ua = fromLeft(Sm, s), ub = fromLeft(Sm, s + w);
      poster1(M, Sm, Math.min(ua, ub), Math.max(ua, ub), h + 1.6, h + 5.6, { off: 0.08 });
    }
    // condensers on the wall over the lobby roof
    const ac = M.unit('box', 'steel');
    for (let s = L * 0.3; s < L * 0.42; s += 1.6) { const p = at(Sm, fromLeft(Sm, s), 0.5); M.put(ac, p[0], h + 0.7, p[1], -Math.atan2(Sm.t[1], Sm.t[0]), 1.0, 0.8, 0.5); }
  }

  // ---------------------------------------------------------------- the scaffold of the tenant sign on the lobby's east end
  {
    const L = Sm.len;
    const c = at(Sm, fromLeft(Sm, L - 7), 9.5);
    const e = standBoard(M, c, sd, 12, 3.2, 0, { lift: 5.0, mat: 'white@0.5', steel: 'darkSteel', legs: 5, frameDepth: 1.6 });
    signBand(M, e, 0.6, e.len - 0.6, 5.6, 2.0, { back: null, mats: ['white@0.8'], off: 0.05 });
  }

  // ---------------------------------------------------------------- the hoarding tower at the forecourt's south-west corner
  {
    const site = kit.ringLocal(lm);
    // the forecourt's corner on the highway nearest the shops to the west: the site vertex furthest south
    const sw = site.length ? site.reduce((b, p) => (along(p, sd) > along(b, sd) ? p : b)) : at(Sm, 0, 20);
    const c: V2 = [sw[0] - sd[0] * 3.5 + ed[0] * 4.5, sw[1] - sd[1] * 3.5 + ed[1] * 4.5];
    const face1 = standBoard(M, c, sd, 9.6, 6.4, 0, { lift: 14.5, mat: POSTER[0], steel: 'darkSteel', legs: 4, frameDepth: 2.4 });
    void face1;
    const p2: V2 = [c[0] + sd[0] * 0.1, c[1] + sd[1] * 0.1];
    const pe = standBoard(M, p2, sd, 9.6, 6.0, 0, { lift: 7.6, mat: POSTER[3], steel: 'darkSteel', legs: 4, frameDepth: 2.4 });
    void pe;
    // a third board low on the east side of the frame, facing the forecourt
    const p3: V2 = [c[0] + ed[0] * 5.6 - sd[0] * 1.2, c[1] + ed[1] * 5.6 - sd[1] * 1.2];
    standBoard(M, p3, ed, 5.0, 6.5, 0, { lift: 1.2, mat: POSTER[6], steel: 'darkSteel', legs: 2, frameDepth: 1.0 });
  }

  // ---------------------------------------------------------------- the small structures the tiles drop inside the site
  {
    const booth = S.ring('od56bef75-a000-4a');
    if (booth.length >= 3) {
      mass(M, booth, 0, 2.9, { body: 'offwhite', parapet: 0.2, roof: 'concrete', facade: null });
      for (const e of ringEdges(booth, 1.5)) M.wallQuad(warm('glass'), e, 0.3, e.len - 0.3, 1.0, 2.5, 0.04);
      // the ad boards on its roof (plain)
      const bf = face(booth, sd);
      M.wallBox('boxBlue@0.45', bf, 0.1, bf.len - 0.1, 3.1, 4.4, 0.3, 0.05);
      M.wallBox('boxRed@0.45', bf, 0.1, bf.len - 0.1, 2.0, 2.4, 0.2, 0.06);
    }
    const util = S.ring('o26947afa-282e-4e');
    if (util.length >= 3) block(M, util, 4.5, 'plant');
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'The main building from OSM w219516143 at the measured 13.56 m mean (Google 2.5D), with the lobby, the police booth '
      + 'and the utility room on their satellite footprints; the roof zones, the caged turf on the east wing, the hoarding '
      + 'tower and the sign scaffold are illustrated from April 2026 Street View and satellite imagery. No ROHINI name sign '
      + 'is visible in those views, so none is drawn.',
  };
}
