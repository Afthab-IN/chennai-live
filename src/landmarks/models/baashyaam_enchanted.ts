// Baashyaam Enchanted, Okkiyam Thoraipakkam, on the Neelankarai to Thoraipakkam link road (the Radial Road extension to
// ECR): Baashyaam Reality's six residential towers over a combined podium and clubhouse, as it stands in November 2026,
// an early construction site beside its sales pavilion.
//
// THE PROJECT (TN RERA TN/29/Building/0054/2025, registered 13 Feb 2025; CMDA planning permission OL-PP/HRB/0025/2024 of
// 10 Sep 2024): an extended double basement, a stilt and ground floor with shops and a creche, a first-floor podium and
// clubhouse, then six towers, Towers 1 to 3 of 33 floors, Tower 4 of 33 floors over three podium floors, Towers 5 and 6
// of 32 floors; 106.8 m (Towers 1 to 4) and 106.9 m (Towers 5 and 6); 904 flats on 40,745 m2; architect EDPLUS ARCH,
// structural engineer Sailesh R Mahimtura, contractor RSP United Infra Construction; completion due 9 Sep 2032.
// Wikipedia's list ("Baashyam Enchante", 33 floors, 130 m in the AAI NOC, 113.4 m in the plan) differs.
// STATE IN NOVEMBER 2026: the RERA record (updated 4 Nov 2026) still gives the stage of construction as "Not Yet
// Started". Google imagery of 2026 shows the land cleared and graded, excavators and a ready-mix plant with aggregate
// heaps at work, and the sales pavilion in its garden. No tower stands, so none is drawn: OSM's "ENCHANTED Skyscraper"
// w1546302034 (33 levels, 28,082 m2) is the planned podium outline, kept clear here except for the works on it.
// MAPPED (read from the record at build time): the site w1373636363 (suppression "inside"), the planned outline
// w1546302034 (marked out by the piling works along it, see below), and the small satellite footprints the tiles leave
// to the model (site stores and sheds) at their measured heights.
// FROM IMAGERY (Google satellite 2026, read at about 5 m a pixel): the Experience Centre east of the outline, a round
// pavilion about 28 m across under a white radial roof with a ring skylight, joined by a curving raised walk to three
// rectangular pavilions with grey roofs (about 16 by 12, 19 by 13 and 24 by 13 m); a square lawn with young trees east
// of it; the ready-mix plant (three silos) and aggregate heaps further east; excavators on the cleared ground to the
// west. The Kyoorius Design Awards 2026 entry describes the centre (by Architecture Dialogue, Bangalore) as prefabricated
// steel pavilions raised on stilts over the marshy ground, linked by slender bridges, under single-span steel roofs.
// ILLUSTRATED: the exact positions and sizes (to a few metres), the pavilions' heights, the hoarding's colour, and the
// early works on the planned outline (a guide-wall line, piling rigs, a crawler crane, spoil heaps, rebar yards and
// cabins): the basement works are expected to have begun by now but no photograph of November 2026 was found. No name
// sign is drawn (none seen).
// Sources: TN RERA via verified.realestate (TN/29/Building/0054/2025, updated 4 Nov 2026); upcomingprop.com (6 towers,
// 33 floors, 904 flats, 10.06 acres, possession Sep 2030); Chennai Updates on X, Jul 2025 (six towers of 33 floors, ~900
// flats, ready for launch); winners.kyoorius.com 2026 (Experience Centre); en.wikipedia.org "List of tallest buildings
// in Chennai"; Google satellite imagery 2026 (Airbus, Maxar).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type V2, type V3, at, centreOf, compass, court, edgeOf, inset, minor, ringEdges, warm,
} from './_campus';
import { block, drum, ellipse } from './_modern';
import { cabins, excavator, heap, hoarding } from './_itparks';
import { inside } from './_airport';
import { batchingPlant, crawlerCrane, mixerTruck, pilingRig, rebarYard, tipper } from './_towersres';

const OUTLINE = 'w1546302034';
/** the round pavilion's centre in the model frame, read off the 2026 imagery (12.94922 N, 80.24489 E) */
const ROUND: V2 = [-42.4, 16.8];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2025);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>([OUTLINE]);
  /** a point e metres east and n metres north of the round pavilion */
  const P = (e: number, n: number): V2 => [ROUND[0] + east[0] * e + north[0] * n, ROUND[1] + east[1] * e + north[1] * n];
  const yawE = Math.atan2(east[1], east[0]);

  // ---------------------------------------------------------------- the Experience Centre (sales pavilions on stilts)
  experience(C, P, yawE);

  // ---------------------------------------------------------------- the planned outline: early basement works
  const fp = kit.feature(lm, OUTLINE)?.ring;
  if (fp && fp.length >= 3) {
    // the guide wall of the basement's perimeter piles along the outline, with rigs working along it
    for (const e of ringEdges(fp, 3)) {
      for (let u = 0; u < e.len; u += 12) {
        const a = at(e, u), b = at(e, Math.min(e.len, u + 11.2));
        if (!inside(a, site) && !inside(b, site)) continue;
        const ga = M.g(a[0], a[1]);
        M.G.beam('concrete', [a[0], ga + 0.25, a[1]], [b[0], ga + 0.25, b[1]], 1.2, 0.9);
      }
    }
    const es = ringEdges(fp, 30).sort((a, b) => b.len - a.len);
    const rigs: [number, number][] = [[0, 0.22], [0, 0.63], [1, 0.4], [2 % es.length, 0.5]];
    for (const [i, f] of rigs) {
      const e = es[i];
      if (!e) continue;
      const p = at(e, e.len * f, -7);
      pilingRig(M, p[0], p[1], Math.atan2(e.n[1], e.n[0]), { h: 24 });
    }
    // inside the outline: spoil heaps, excavators loading tippers, rebar yards, a crawler crane, the site cabins
    const c = centreOf(fp);
    const ax = es[0] ? Math.atan2(es[0].t[1], es[0].t[0]) : 0;
    const along: V2 = [Math.cos(ax), Math.sin(ax)], across: V2 = [-along[1], along[0]];
    const Q = (u: number, v: number): V2 => [c[0] + along[0] * u + across[0] * v, c[1] + along[1] * u + across[1] * v];
    for (const [u, v, r, h] of [[-70, 18, 9, 3.6], [-40, -22, 7, 2.8], [35, 20, 10, 4.0], [75, -15, 6, 2.4]] as [number, number, number, number][]) {
      const p = Q(u, v);
      if (inside(p, site)) heap(C, p, r, h, { mat: 'sand' });
    }
    for (const [u, v, s] of [[-58, 8, 0.6], [22, 6, -2.2], [60, -2, 1.4]] as [number, number, number][]) {
      const p = Q(u, v);
      if (!inside(p, site)) continue;
      excavator(C, p[0], p[1], ax + s, { body: 'paintYellow', slew: 0.8 });
      const t = Q(u + 9, v - 7);
      tipper(M, t[0], t[1], ax + s + 0.4, { load: 'sand' });
    }
    for (const [u, v] of [[-10, -30], [10, -32]] as [number, number][]) { const p = Q(u, v); if (inside(p, site)) rebarYard(M, p[0], p[1], ax, { lx: 15, lz: 8 }); }
    const cc = Q(-5, 25);
    if (inside(cc, site)) crawlerCrane(M, cc[0], cc[1], ax + 2.5, { boom: 38, angle: 1.15 });
    const cb = Q(95, 30);
    if (inside(cb, site)) cabins(C, cb[0], cb[1], -ax, 6, { wall: 'white', roof: 'roofBlue' });
    // floodlight masts at the corners of the works, lit at night
    for (const [u, v] of [[-100, 40], [100, 40], [-100, -40], [100, -40]] as [number, number][]) {
      const p = Q(u, v);
      if (!inside(p, site)) continue;
      const g = M.g(p[0], p[1]);
      M.G.post('darkSteel', p[0], p[1], g - 0.3, g + 14, 0.22, 0.14, 6);
      M.G.box('floodlight', p[0], g + 14.3, p[1], 1.8, 0.6, 0.5, -ax);
    }
  } else notes.push('The planned outline w1546302034 is not in the record.');

  // ---------------------------------------------------------------- the ready-mix plant and aggregates (imagery)
  const silo = P(86, -61);
  if (inside(silo, site)) batchingPlant(M, silo[0], silo[1], yawE + Math.PI / 2, { silo: 'white', frame: 'paintBlue' });
  for (const [e, n, r, h] of [[70, -30, 9, 3.2], [82, -42, 7, 2.6], [64, -46, 6, 2.2]] as [number, number, number, number][]) {
    const p = P(e, n);
    if (inside(p, site)) heap(C, p, r, h, { mat: 'stone', sides: 8 });
  }
  for (let k = 0; k < 3; k++) { const p = P(96 + k * 9, -50); if (inside(p, site)) mixerTruck(M, p[0], p[1], yawE + Math.PI / 2); }

  // ---------------------------------------------------------------- small mapped sheds and stores
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !inside(centreOf(f.ring), site)) continue;
    done.add(f.id);
    const h = f.bh ?? f.h ?? 3.5;
    if (h < 6) block(M, f.ring, Math.max(2.6, h), 'shed', { roof: 'roofBlue', wall: 'white' });
    else minor(C, f.ring, h, { wall: 'offwhite' });
  }

  // ---------------------------------------------------------------- the site hoarding, with gates on the link road
  if (site.length >= 3) {
    const front = ringEdges(site, 50).sort((a, b) => (b.n[0] * north[0] + b.n[1] * north[1]) - (a.n[0] * north[0] + a.n[1] * north[1]))[0];
    const gaps: [V2, number][] = front ? [[at(front, front.len * 0.55), 7], [at(front, front.len * 0.2), 6]] : [];
    hoarding(C, [...site], { h: 4.5, mat: 'boxGreen', band: 'white', closed: true, panel: 12, gaps });
  }

  C.build(group);
  notes.unshift('Baashyaam Enchanted in November 2026: an early construction site (the RERA record still says "Not Yet Started"; 2026 imagery shows the land cleared with excavators and a ready-mix plant), so no tower is drawn. The Experience Centre pavilions on stilts, the plant and heaps are placed from imagery; the piling works along the planned outline, the cabins and the hoarding colour are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * The Experience Centre: a round pavilion under a white radial roof with a ring skylight, raised on stilts, linked by a
 * curving raised walk to three rectangular pavilions with grey roofs, all lit warm at night; the show lawn east of it.
 */
function experience(C: Campus, P: (e: number, n: number) => V2, yawE: number) {
  const M = C.M, deck = 1.8;
  // the round pavilion
  const c = P(0, 0), g = M.g(c[0], c[1]), r = 14;
  for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2; M.G.post('steel', c[0] + Math.cos(t) * (r - 1.2), c[1] + Math.sin(t) * (r - 1.2), g - 0.3, g + deck, 0.22, 0.22, 6); }
  M.G.post('white', c[0], c[1], g + deck - 0.35, g + deck, r + 0.6, r + 0.6, 32);
  drum(M, c, r, g + deck, g + deck + 4.6, { glass: 'glass', lit: warm('glass'), share: 0.9, frame: 'white', mullion: 2.4, floor: 4.6, cap: 'none' });
  // the roof: a shallow white cone in sixteen radial panels round a raised ring skylight
  const R = r + 1.8, y1 = g + deck + 4.6, ring0 = 4.5;
  const pts = (rr: number, y: number) => ellipse(c, rr, rr, 32).map((p) => [p[0], y, p[1]] as V3);
  const outer = pts(R, y1 + 0.2), innerP = pts(ring0, y1 + 1.6);
  for (let k = 0; k < 32; k++) {
    const k2 = (k + 1) % 32;
    M.G.quad(k % 2 ? 'white' : 'offwhite', outer[k], outer[k2], innerP[k2], innerP[k], [0, 1, 0]);
    M.G.quad('white', [outer[k][0], outer[k][1] - 0.45, outer[k][2]], [outer[k2][0], outer[k2][1] - 0.45, outer[k2][2]], outer[k2], outer[k], [outer[k][0] - c[0], 0, outer[k][2] - c[1]]);
  }
  for (let k = 0; k < 32; k += 2) M.G.beam('steel', outer[k], innerP[k], 0.18, 0.18);
  drum(M, c, ring0, y1 + 1.6, y1 + 2.8, { glass: 'glass@0.35', share: 0, frame: 'steel', mullion: 1.2, floor: 1.2, cap: 'flat', capMat: 'white' });
  // the curving raised walk south to the pavilions
  const walk: V2[] = [P(0, -r - 0.5), P(1.5, -22), P(5, -30), P(5.5, -38), P(3, -46)];
  for (let i = 0; i + 1 < walk.length; i++) {
    const a = walk[i], b = walk[i + 1], ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    M.G.beam('white', [a[0], ga + deck - 0.15, a[1]], [b[0], gb + deck - 0.15, b[1]], 2.6, 0.3);
    const e = edgeOf(a, b);
    for (const s of [-1, 1]) {
      const p = at(e, 0, s * 1.25), q = at(e, e.len, s * 1.25);
      M.G.beam('steel', [p[0], ga + deck + 0.95, p[1]], [q[0], gb + deck + 0.95, q[1]], 0.06, 0.06);
    }
    M.G.post('steel', a[0], a[1], ga - 0.3, ga + deck - 0.3, 0.14, 0.14, 6);
  }
  // the three rectangular pavilions (centre e, n; length, width along east and north)
  for (const [e, n, L, W] of [[22, -22.8, 16, 12], [20.5, -40, 19, 12.7], [-12, -36.6, 24, 12.5]] as [number, number, number, number][]) {
    const pc = P(e, n), gp = M.g(pc[0], pc[1]);
    const ring = rectAt(pc, L, W, yawE);
    for (const q of inset(ring, 0.8)) M.G.post('steel', q[0], q[1], gp - 0.3, gp + deck, 0.16, 0.16, 6);
    M.G.prism('white', inset(ring, -0.3), gp + deck - 0.35, gp + deck, 'white');
    M.G.walls(warm('glass'), ring, gp + deck, gp + deck + 4.0);
    for (const ed of ringEdges(ring, 2)) {
      const n2 = Math.max(1, Math.round(ed.len / 2.4));
      const fin = M.unit('fin', 'white');
      for (let k = 0; k <= n2; k++) { const p = at(ed, (ed.len * k) / n2, 0.02); M.onWall(fin, p[0], gp + deck, p[1], ed.n, 0.12, 4.0, 0.15); }
    }
    // the single-span roof, overhanging, in grey sheet steel
    M.G.prism('steel', inset(ring, -1.6), gp + deck + 4.0, gp + deck + 4.5, 'steel', 'darkSteel');
  }
  // the show lawn with its young trees, east of the round pavilion
  const lawn = rectAt(P(52.6, -17), 44, 44, yawE);
  court(C, lawn, { paths: 0, trees: 0.25, palms: 0.05, hedge: false });
  // a planted ring round the round pavilion
  for (let k = 0; k < 10; k++) {
    const t = (k / 10) * Math.PI * 2 + 0.3;
    const p: V2 = [c[0] + Math.cos(t) * (r + 6), c[1] + Math.sin(t) * (r + 6)];
    if (k % 3 === 0) C.grove.palm(p[0], p[1], 6 + M.rand() * 2); else C.grove.tree(p[0], p[1], 2.2 + M.rand());
  }
}

/** A rectangle L along `yaw` (model-frame angle of its long axis) by W across, centred on c. */
function rectAt(c: V2, L: number, W: number, yaw: number): V2[] {
  const a: V2 = [Math.cos(yaw), Math.sin(yaw)], b: V2 = [-a[1], a[0]];
  const P = (u: number, v: number): V2 => [c[0] + a[0] * u + b[0] * v, c[1] + a[1] * u + b[1] * v];
  return [P(-L / 2, -W / 2), P(L / 2, -W / 2), P(L / 2, W / 2), P(-L / 2, W / 2)];
}
