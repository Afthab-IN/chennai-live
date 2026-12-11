// Thiruvooraga Perumal Temple (திருஊரக பெருமாள் கோயில்), Kundrathur, at the foot of the Murugan hill on the
// Murugan Koil road, beside the Kundrathur temple bus terminus. A Vishnu temple facing WEST, unusually, with a
// five-tier rajagopuram on the west wall over the road; inside on the axis the lamp pillar, the flagstaff, the
// balipitha and the Garuda shrine facing the sanctum, then the maha mandapa (Chola pillars, 1697 or 1701 rebuilding)
// and the sanctum under a two-tala vimana; Thayar Thiruvirunthavalli, Andal and Rama shrines in the prakaram.
//
// MAPPED (read from the record at build time):
//   the satellite footprints inside the compound at their Google 2.5D heights: o490367bb (the sanctum; it sets the axis
//   from the gopuram), oa1dc4ac0 (the maha mandapa, a white flat roof), o849be772 and o2a054d21 (red-roofed ranges);
//   OSM w369825358 (the place of worship) is the record's anchor.
// TRACED (Esri World Imagery, about 0.29 m/px, December 2026 check; not survey data):
//   the compound outline (the record's ring; OSM's w369825358 sits about 2 m inside it); the rajagopuram's place on
//   the west wall (plan north +3 of the centroid); the reading of the footprints above (red roofs, the painted vimana
//   east of them, the white block south of the axis): which block is which is a guess.
// ILLUSTRATED:
//   every height but the 2.5D ones (rajagopuram 21 m: five tiers, no published height); the axis spacing; the vimana's
//   form (two talas, a square "nagara" sikhara) and height; the Thayar, Andal and Rama shrines' places (guessed);
//   the court furniture; all colours.
// FACTS USED (web sources, NOT checked on the ground):
//   faces west, sanctum west-facing, a seven-foot standing four-armed Perumal; a colourful five-tier rajagopuram with
//   stucco figures and the twelve rasis on its passage ceiling; its base and the maha mandapa built 1697 (or 1701)
//   CE by Koodal Nayanar Chokkappar, the brick and stucco superstructure added in 2012; the deepastambha, flagstaff,
//   balipitha and Garuda all face the deity; a two-tala nagara vimana; east-facing Thayar, Andal and Rama shrines
//   (indiancolumbusheritage.com 2022/10 "Kundrathur Tiru Uraga Perumal Temple"; veludharan.blogspot.com 2023/05;
//   wanderingheritager.blogspot.com 2023/05).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, dhvajastambha, gopuram, hall, mandapam, place, prakaram, vimana,
} from './_dravidian';
import { overlapShare } from './_citytemples';
import { edgeAt, lampPillar, norm, smallShrine } from './_kundrathur';
import { enFrame, insideDrops } from './_regiontemples';

/** plan offsets (metres east, north of the compound's centroid) read off Esri imagery */
const PLAN = {
  /** the rajagopuram's place on the west wall: the axis runs east from it */
  axisN: 3.0,
  /** the east-facing Thayar (north-west), Andal (north-east) and Rama (south-east) shrines: guesses */
  thayar: [-12, 13] as V2,
  andal: [12, 13] as V2,
  rama: [12, -13] as V2,
};
/** distances east along the axis from the gopuram's centre */
const AX = { lamp: 6.2, flag: 8.4, bali: 10.2, garuda: 12.4, sanctum: 31.0, sanctumW: 7.4 };
/** the mapped footprints read as: the sanctum (the small block under the painted vimana), the maha mandapa (the white
 *  flat roof west of it), the red-roofed ranges north of the axis (purpose unsure: kitchen, stores, halls) */
const ID = { sanctum: 'o490367bb', mandapa: 'oa1dc4ac0', red: ['o849be772', 'o2a054d21'] };
const GOP = { w: 11.5, d: 7.5, h: 21, base: 5.4 };
const WALL = { h: 4.2, th: 0.6 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1701);
  const notes: string[] = [];

  const parts = (lm.parts?.length ? lm.parts : lm.ring ? [lm.ring] : []).map((p) => ccw(kit.lineLocal(lm, p))).filter((r) => r.length >= 3);
  const ring = parts[0];
  if (!ring) { T.build(group); return { group, notes: 'No site ring in the record.' }; }
  const anchor = centroid(ring);
  const F = enFrame(kit, lm, { p: anchor, e: 0, n: 0 });
  const W: V2 = [-F.E[0], -F.E[1]];
  const gat = (p: V2) => kit.groundAt(lm, p[0], p[1]);

  // ---- the rajagopuram on the west wall, five tiers, and the wall
  const gate = edgeAt(ring, F, W, PLAN.axisN);
  const skip = (p: V2) => !!gate && Math.hypot(p[0] - gate.c[0], p[1] - gate.c[1]) < GOP.w / 2 + 0.2;
  prakaram(T, ring, { height: WALL.h, y0: 0, thick: WALL.th, skip, lamps: 8 });
  // the axis: from the gopuram's centre to the sanctum (its mapped footprint), else inwards across the west wall
  const g0: V2 = gate ? gate.c : F.at(-20, PLAN.axisN);
  const fS = kit.features(lm, (f) => f.id.startsWith(ID.sanctum))[0];
  const sIn: V2 = gate ? [-gate.n[0], -gate.n[1]] : F.E;
  const sc: V2 = fS?.ring ? centroid(fS.ring) : [g0[0] + sIn[0] * AX.sanctum, g0[1] + sIn[1] * AX.sanctum];
  const inw: V2 = norm([sc[0] - g0[0], sc[1] - g0[1]]);
  const ax = (d: number, side = 0): V2 => [g0[0] + inw[0] * d + inw[1] * side, g0[1] + inw[1] * d - inw[0] * side];
  const toW = angleOf([-inw[0], -inw[1]]), toE = angleOf(inw);
  if (gate) {
    gopuram(T, {
      x: gate.c[0], z: gate.c[1], face: angleOf(gate.n), y0: gat(gate.c), width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 5,
      kalasams: 5, finish: 'painted', namam: true, detail: 2, baseHeight: GOP.base, doorWidth: 2.6, doorHeight: 4.6,
    });
    notes.push('the five-tier west rajagopuram');
  }

  // ---- on the axis: deepastambha, gilded flagstaff, balipitha, Garuda facing the sanctum (east)
  { const p = ax(AX.lamp); lampPillar(T, place(p[0], p[1], toW, gat(p)), 6.4); }
  { const p = ax(AX.flag); dhvajastambha(T, { x: p[0], z: p[1], face: toW, y0: gat(p), height: 11, pedestal: 0.95 }); }
  { const p = ax(AX.bali); balipitha(T, { x: p[0], z: p[1], face: toW, y0: gat(p), size: 1.2, gilded: true }); }
  {
    const p = ax(AX.garuda), M = place(p[0], p[1], toE, gat(p));
    mandapam(T, { x: p[0], z: p[1], face: toE, y0: gat(p), width: 2.8, depth: 2.8, height: 3.6, open: true, cols: 2, rows: 2, plinth: 0.55, parapet: 'kavi', steps: false });
    T.box('paintBlue', M, -0.32, 0.55, -0.28, 0.32, 1.4, 0.28);
    T.box('gold', M, -0.24, 1.4, -0.2, 0.24, 1.78, 0.2);
    for (const xs of [-1, 1]) T.quad('paintGreen', M, [xs * 0.3, 0.9, -0.1], [xs * 0.75, 1.35, -0.2], [xs * 0.65, 1.68, -0.2], [xs * 0.3, 1.45, -0.1], [xs, 0, 0]);
  }
  notes.push('the lamp pillar, flagstaff, balipitha and Garuda on the axis');

  // ---- the ardha mandapa and sanctum under the two-tala vimana, facing west (the 2.5D height of the small footprint,
  // 4.5 m, is too low for the tower in the photos; the vimana is illustrated at about 11 m)
  const sw = AX.sanctumW / 2, y0 = gat(sc), dS = Math.hypot(sc[0] - g0[0], sc[1] - g0[1]);
  const sr: V2[] = [ax(dS - sw - 2.6, -sw), ax(dS + sw, -sw), ax(dS + sw, sw), ax(dS - sw - 2.6, sw)];
  const top = hall(T, sr, { y0: y0 + 0.6, height: y0 + 6.0, wall: 'lime', roof: 'concrete', parapet: 'plain', parapetH: 0.4, trim: 'granite' });
  vimana(T, { x: sc[0], z: sc[1], face: toW, y0, base: top - y0, width: 6.4, height: top - y0 + 5.6, tiers: 2, sikhara: 'square', corners: 'garuda', finish: 'painted', detail: 1, namam: true });
  notes.push('the sanctum under the two-tala vimana, facing west');

  // ---- the maha mandapa (white flat roof, pillared to the west), the red-roofed ranges and every other block the
  // tiles drop, at its 2.5D height
  for (const f of insideDrops(kit, lm)) {
    if (!f.ring || f.id.startsWith(ID.sanctum) || overlapShare(f.ring, sr) > 0.3) continue;
    const c = centroid(f.ring), yy = gat(c);
    const toGate = (_a: V2, _b: V2, n: V2) => n[0] * -inw[0] + n[1] * -inw[1] > 0.6;
    if (f.id.startsWith(ID.mandapa)) {
      hall(T, f.ring, { y0: yy + 0.6, height: yy + Math.max(4.6, f.bh ?? 5.3), wall: 'lime', roof: 'offwhite', parapet: 'kavi', parapetH: 0.55, trim: 'granite', verandah: toGate, pillar: 'granite' });
    } else if (ID.red.some((id) => f.id.startsWith(id))) {
      hall(T, f.ring, { y0: yy + 0.3, height: yy + Math.max(4.4, (f.bh ?? 4.6) + 0.8), wall: 'lime', roof: 'roofRed', hip: true, trim: 'granite', verandah: toGate, pillar: 'granite', stripes: (a, b, n) => !toGate(a, b, n) });
    } else {
      hall(T, f.ring, { y0: yy, height: yy + Math.max(3.2, f.bh ?? 4), wall: 'lime', roof: 'concrete', parapet: 'kavi', parapetH: 0.45, trim: 'granite', stripes: () => true });
    }
  }
  notes.push('the maha mandapa and the red-roofed ranges');
  {
    // Thayar Thiruvirunthavalli's own east-facing shrine with a small vimana
    const p = F.at(...PLAN.thayar), y = gat(p), w = 4.2;
    const r: V2[] = [F.at(PLAN.thayar[0] - w / 2, PLAN.thayar[1] - w / 2), F.at(PLAN.thayar[0] + w / 2, PLAN.thayar[1] - w / 2), F.at(PLAN.thayar[0] + w / 2, PLAN.thayar[1] + w / 2), F.at(PLAN.thayar[0] - w / 2, PLAN.thayar[1] + w / 2)];
    if (!insideDrops(kit, lm).some((f) => f.ring && overlapShare(r, f.ring) > 0.2)) {
      const top = hall(T, r, { y0: y, height: y + 3.6, wall: 'lime', roof: 'concrete', parapet: 'none', trim: 'granite' });
      vimana(T, { x: p[0], z: p[1], face: angleOf(F.E), y0: y, base: top - y, width: 3.8, height: top - y + 4.4, tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0, namam: true });
      notes.push('the Thayar shrine');
    }
  }
  for (const q of [PLAN.andal, PLAN.rama]) {
    const p = F.at(...q);
    smallShrine(T, place(p[0], p[1], angleOf(F.E), gat(p)), { w: 3.2, d: 3.4, h: 3.4, door: 0.9, top: 'paintPink' });
  }
  notes.push('the Andal and Rama shrines');

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. Mapped: the satellite footprints at their 2.5D heights; traced on Esri imagery: the `
      + 'compound, the gopuram\'s place and the reading of the footprints (maha mandapa, sanctum, red-roofed ranges); tier count from temple '
      + 'guides; heights, the axis spacing, the Andal and Rama shrines\' places and all colours are illustrated.',
  };
}
