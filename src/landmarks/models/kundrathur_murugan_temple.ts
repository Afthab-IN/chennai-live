// Kundrathur Murugan Temple (குன்றத்தூர் முருகன் கோயில், Arulmigu Subramaniaswamy), on the small hill south of the
// Kundrathur temple bus terminus. Murugan stands facing NORTH (towards Thiruttani), the only Murugan temple in Tamil
// Nadu said to do so, so the three-tier rajagopuram is on the north wall at the head of the 84-step stairway that
// climbs from the terminus; a motor road reaches the hilltop from the east. One record holds two parts: the hilltop
// compound and a strip along the stairway with its sheet-roofed foot hall and sixteen-pillar mandapam.
//
// MAPPED (read from the record at build time):
//   the terrain from the record's 10 m grid (kit.groundAt); the satellite footprints inside the compound (the two
//   blocks in its north-east corner at their Google 2.5D heights; the one under the rajagopuram is replaced by it);
//   the stairway's OSM way w102655665 is in the record but not used for placing (it ends inside the compound).
// TRACED (Esri World Imagery, about 0.29 m/px, December 2026 check; not survey data):
//   the compound outline (the record's first ring; OSM's w102655676 lies about 3 m south-west of it); the
//   rajagopuram's place on the north wall (plan east +3); the central shrine block and its open court; the stairway's
//   line; the sheet-roofed foot hall (about 15 x 25 m) and the flat-roofed mandapam above it (the record's second ring).
// ILLUSTRATED:
//   every height but the 2.5D ones (rajagopuram 15.2 m, from "about 50 feet" in temple guides; the vimana, the shrine
//   block, the covered prakaram, the walls); the vimana's form; the court furniture (peacock, balipitha, flagstaff);
//   the stair's flights and landings, its riser (the record's terrain is far flatter than the hill, see the notes);
//   the arch at the foot; all colours.
// FACTS USED (web sources, NOT checked on the ground):
//   Murugan with Valli and Deivanai, facing north; built in the time of Kulothunga Chola II, a Nayaka renovation in
//   1726; 84 steps (most guides; older blogs count 75), a sixteen-pillar mandapam at the foot of the steps, a
//   Valamchuzhi Vinayagar shrine beside the steps; a three-tier north-facing rajagopuram (Tamil blogs and news; one
//   English guide says five tiers, against the imagery's small base), about 50 feet; the maha kumbabhishekam of
//   April 2022; a Dakshinamurthy niche on the back of the vimana; Durga, Vilva Vinayagar and the Nagas in the outer
//   prakaram (en.wikipedia.org "Kundrathur Murugan Temple"; veludharan.blogspot.com 2023/04; wanderingheritager
//   2023/04; maalaimalar.com 2017-01-05; toptamilnews.com kumbabishekam report 2022).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, dhvajastambha, gopuram, hall, insideRing, mandapam, offsetRing,
  place, prakaram, slab, vimana,
} from './_dravidian';
import { archGate, cloister, edgeAt, hillStairs, lampMast, norm, sheetRoof, smallShrine } from './_kundrathur';
import { enFrame, insideDrops } from './_regiontemples';
import { overlapShare } from './_citytemples';
import { ringArea } from './_templeplan';
import { peacock } from './_templesite';

/** plan offsets (metres east, north of the compound's centroid) read off Esri imagery */
const PLAN = {
  /** the rajagopuram's place on the north wall, and the temple's axis */
  axisE: 3.0,
  /** the central shrine block (east and north extents) and the sanctum's place along the axis */
  block: [-5, -14, 11, 10] as [number, number, number, number],
  sanctumN: -10.0,
  /** the stairway from the street end of the foot hall down to where it leaves the mandapam */
  stair: [[12.1, 125.5], [10.4, 93.5], [9.2, 92.2]] as V2[],
  /** the sheet-roofed foot hall: from the street (s = 0) along the stair, its width */
  hall: { len: 24.5, w: 15 },
  /** the sixteen-pillar mandapam on the stair, metres along it */
  mandapam: { s0: 24.6, s1: 32.0, w: 8.6 },
};
const GOP = { w: 8.6, d: 6.6, h: 15.2, base: 4.4 };
const WALL = { h: 4.9, th: 0.6 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 84);
  const notes: string[] = [];

  // ---- the record's rings: the hilltop compound (the larger) and the stair strip
  const parts = (lm.parts?.length ? lm.parts : lm.ring ? [lm.ring] : []).map((p) => ccw(kit.lineLocal(lm, p))).filter((r) => r.length >= 3);
  parts.sort((a, b) => ringArea(b) - ringArea(a));
  const ring = parts[0];
  if (!ring) { T.build(group); return { group, notes: 'No site ring in the record.' }; }
  const anchor = centroid(ring);
  const F = enFrame(kit, lm, { p: anchor, e: 0, n: 0 });
  const S: V2 = [-F.N[0], -F.N[1]];
  const north = angleOf(F.N), east = angleOf(F.E), south = angleOf(S);

  // ---- the hilltop platform: level at the highest ground under the compound, retaining walls down the slope
  let hi = -Infinity, lo = Infinity;
  for (const p of offsetRing(ring, 1)) { const g = kit.groundAt(lm, p[0], p[1]); hi = Math.max(hi, g); lo = Math.min(lo, g); }
  const c0 = F.en(anchor);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) hi = Math.max(hi, kit.groundAt(lm, ...F.at(c0[0] + i * 9, c0[1] + j * 10)));
  const yP = hi + 0.35;
  slab(T, offsetRing(ring, 0.9), lo - 1.6, yP, 'stone', 'weathered');

  // ---- the rajagopuram on the north wall, three tiers
  const gate = edgeAt(ring, F, F.N, PLAN.axisE);
  const nearGate = (p: V2) => !!gate && Math.hypot(p[0] - gate.c[0], p[1] - gate.c[1]) < GOP.w / 2 + 0.4;
  prakaram(T, ring, { height: WALL.h, y0: yP, thick: WALL.th, skip: nearGate, lamps: 9, period: 1.8, stripe: 0.8 });
  cloister(T, ring, { y0: yP, depth: 4.6, height: 4.5, skip: (p) => !!gate && Math.hypot(p[0] - gate.c[0], p[1] - gate.c[1]) < GOP.w / 2 + 2.6 });
  let gateFront: V2 | null = null;
  if (gate) {
    gopuram(T, {
      x: gate.c[0], z: gate.c[1], face: angleOf(gate.n), y0: yP, width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 3,
      kalasams: 5, finish: 'painted', detail: 2, baseHeight: GOP.base, doorWidth: 2.3, doorHeight: 3.6,
    });
    gateFront = [gate.c[0] + gate.n[0] * (GOP.d / 2 + 2.2), gate.c[1] + gate.n[1] * (GOP.d / 2 + 2.2)];
    // the landing before the gopuram, out over the slope
    const fr = norm(gate.n), sd: V2 = [fr[1], -fr[0]], a = GOP.d / 2, b = GOP.d / 2 + 3.4, hw = GOP.w / 2 + 0.6;
    const pad: V2[] = [[-hw, a], [hw, a], [hw, b], [-hw, b]].map(([u, v]) => [gate.c[0] + sd[0] * u + fr[0] * v, gate.c[1] + sd[1] * u + fr[1] * v]);
    slab(T, pad, lo - 1.6, yP, 'stone', 'weathered');
    notes.push('the three-tier north rajagopuram');
  }

  // ---- the central shrine block: maha mandapa and sanctum under a flat roof, a pillared front to the court (north)
  const [be0, bn0, be1, bn1] = PLAN.block;
  const block: V2[] = [F.at(be0, bn0), F.at(be1, bn0), F.at(be1, bn1), F.at(be0, bn1)];
  const front = (_a: V2, _b: V2, n: V2) => n[0] * F.N[0] + n[1] * F.N[1] > 0.8;
  const top = hall(T, block, { y0: yP, height: yP + 5.6, wall: 'lime', roof: 'concrete', parapet: 'kavi', parapetH: 0.55, trim: 'granite', verandah: front, pillar: 'granite', stripes: (_a, _b, n) => !front(_a, _b, n) });
  const rel = top - yP;
  const sv = F.at(PLAN.axisE, PLAN.sanctumN);
  vimana(T, { x: sv[0], z: sv[1], face: north, y0: yP, base: rel, width: 5.6, height: rel + 7.0, tiers: 2, sikhara: 'square', corners: 'lion', finish: 'painted', detail: 1 });
  // Vinayagar and the Shiva linga shrine on the right (east) of the maha mandapa, under small towers
  const pv = F.at(be1 - 2.2, bn1 - 5.5), pl = F.at(be1 - 2.2, bn1 - 10.5);
  vimana(T, { x: pv[0], z: pv[1], face: north, y0: yP, base: rel, width: 2.8, height: rel + 3.2, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  vimana(T, { x: pl[0], z: pl[1], face: north, y0: yP, base: rel, width: 2.8, height: rel + 3.4, tiers: 1, sikhara: 'round', corners: 'nandi', finish: 'pastel', detail: 0 });
  notes.push('the shrine block with the two-tier vimana over Murugan, facing north');

  // ---- the open court on the axis: the peacock, the balipitha and the gilded flagstaff facing the sanctum
  const pp = F.at(PLAN.axisE, bn1 + 3.0), pb = F.at(PLAN.axisE, bn1 + 5.4), pf = F.at(PLAN.axisE, bn1 + 7.8);
  peacock(T, place(pp[0], pp[1], south, yP));
  balipitha(T, { x: pb[0], z: pb[1], face: north, y0: yP, size: 1.1, gilded: true });
  dhvajastambha(T, { x: pf[0], z: pf[1], face: north, y0: yP, height: 10, pedestal: 0.9 });
  // Durga and Vilva Vinayagar in the outer prakaram (west side; places guessed)
  for (const [e, n] of [[-12, -4], [-12, 6]] as V2[]) {
    const p = F.at(e, n);
    smallShrine(T, place(p[0], p[1], east, yP), { w: 2.4, d: 2.4, h: 2.9, door: 0.8 });
  }
  notes.push('the court with the peacock, balipitha and flagstaff, and the covered prakaram');

  // ---- every other block the tiles drop inside the compound (the north-east corner blocks), at its 2.5D height
  for (const f of insideDrops(kit, lm)) {
    if (!f.ring) continue;
    const c = centroid(f.ring);
    if (!insideRing(c, offsetRing(ring, 4))) continue; // the stair strip's blocks are the foot hall, built below
    if (nearGate(c) || (gate && Math.hypot(c[0] - gate.c[0], c[1] - gate.c[1]) < GOP.w)) continue;
    if (overlapShare(f.ring, block) > 0.3) continue;
    hall(T, f.ring, { y0: yP, height: yP + Math.max(3.4, (f.bh ?? 4) - 0.6), wall: 'lime', roof: 'concrete', parapet: 'kavi', parapetH: 0.5, trim: 'granite', stripes: () => true });
  }

  // ---- the stairway: from the street through the sheet-roofed foot hall and the sixteen-pillar mandapam to the gopuram
  const line = PLAN.stair.map(([e, n]) => F.at(e, n));
  if (gateFront) line.push(gateFront);
  const yTop = yP;
  const st = hillStairs(T, kit, lm, line, { width: 4.6, treads: 84, yTop, minRise: 0.12, flight: 12, gaps: [[PLAN.mandapam.s0, PLAN.mandapam.s1]], lampEvery: 9 });
  {
    // the foot hall: a striped sheet roof over the first stretch, its eaves rising with the stair
    const a = line[0], t = norm([line[1][0] - a[0], line[1][1] - a[1]]), L = PLAN.hall.len;
    const c: V2 = [a[0] + t[0] * L / 2, a[1] + t[1] * L / 2];
    sheetRoof(T, place(c[0], c[1], angleOf(t), 0), { length: L, width: PLAN.hall.w, eave: 0, rise: 1.6, eaves: [st.at(0.5) + 4.2, st.at(L - 0.5) + 4.2] });
    // the arch at the street end, with Murugan and his consorts over it
    const ga = kit.groundAt(lm, a[0], a[1]);
    archGate(T, place(a[0] - t[0] * 0.8, a[1] - t[1] * 0.8, angleOf([-t[0], -t[1]]), ga), { width: 5.2, height: 4.6, panel: 'paintBlue', figures: ['paintGreen', 'paintOrange', 'paintPink'] });
    // the sixteen-pillar mandapam the stair passes through (4 x 4 pillars), its floor a landing
    const m0 = PLAN.mandapam, mc = (m0.s0 + m0.s1) / 2, ym = st.at(m0.s0 - 0.1);
    const pm: V2 = [a[0] + t[0] * mc, a[1] + t[1] * mc];
    mandapam(T, { x: pm[0], z: pm[1], face: angleOf([-t[0], -t[1]]), y0: ym - 0.3, width: m0.w, depth: m0.s1 - m0.s0, height: 4.6, open: true, cols: 4, rows: 4, plinth: 0.3, parapet: 'kavi', steps: false });
    // the Valamchuzhi Vinayagar shrine on the right of the steps going up (its place is a guess)
    const side: V2 = [t[1], -t[0]];
    const pv2: V2 = [pm[0] + side[0] * (m0.w / 2 + 2.4) + t[0] * 6, pm[1] + side[1] * (m0.w / 2 + 2.4) + t[1] * 6];
    smallShrine(T, place(pv2[0], pv2[1], angleOf([-side[0], -side[1]]), kit.groundAt(lm, pv2[0], pv2[1])), { w: 2.6, d: 2.6, h: 3.0, door: 0.8 });
  }
  notes.push(`the stairway (${st.treads} treads of ${(st.rise * 100).toFixed(0)} cm on the record's terrain; 84 on the real hill) with its sheet-roofed foot hall, the arch and the sixteen-pillar mandapam`);

  // the floodlight mast on the hilltop (north-west corner of the platform)
  const pm2 = F.at(-17, 22);
  lampMast(T, pm2[0], pm2[1], yP, 14, south);

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. Mapped: the terrain and the 2.5D footprints; traced on Esri imagery: the compound, the `
      + 'stair line, the foot hall and mandapam and the gopuram\'s place; tier count, heights, the vimana, court furniture and '
      + 'colours are illustrated from temple guides. The record\'s smoothed terrain puts the hilltop only about 3 m above the '
      + 'stair foot, against about 12 to 14 m on the real hill, so the stair has fewer, lower risers until the terrain is fixed.',
  };
}
