// Kandhazheeswarar Temple (கந்தழீஸ்வரர் கோயில்), Kundrathur: the Shiva temple at the foot of the Murugan hill,
// next to Thiruvooraga Perumal, where Murugan is said to have worshipped Shiva on his way to Thiruttani. A later Chola
// temple (about 12th century) enlarged under Vijayanagara; the sanctum faces EAST but the compound is entered from the
// south and the west, and neither entrance has a tower. Most of the court is under a big red-and-white sheet roof.
//
// MAPPED (read from the record at build time):
//   the compound outline OSM w102655669 (the record's ring); the sheet roof on the satellite footprint o89dfdabe at its
//   2.5D height (7.8 m); the sanctum on the small tall footprint odfc48faf (5.4 x 4.4 m, 7.4 m: taken as the vimana);
//   the mandapas on o305bf9d5 (7.5 m) and ofa7b471f (4.7 m, taken as the Amman shrine); every other block the tiles
//   drop inside the compound, at its 2.5D height.
// TRACED (Esri World Imagery, about 0.29 m/px, December 2026 check; not survey data):
//   the entrances' places (the south one on the open ground by the bus terminus, the west one on the road).
// ILLUSTRATED:
//   the reading of the footprints above (which block is which is a guess); the vimana (one tala, a round sikhara: its
//   real form is unsure); the Chandikeshwara, Navagraha, Vaaleeswarar, Balambikai, Bhairava and Vinayaka places; the row of the 63 Nayanmars along the north wall;
//   the entrance arches; the Nandi, balipitha and flagstaff (their order is from the sources, their places guessed);
//   all colours.
// FACTS USED (web sources, NOT checked on the ground):
//   main shrine facing east, the enclosure entered from the south, a wall between the entrance and the sanctum; two
//   entrances (west and south), neither with a rajagopuram; the flagstaff and balipitha behind the Nandi mandapa; a
//   south-facing shrine of Nagaimukha Valli in the small maha mandapa; a south-facing Chandikeshwara; the Navagrahas
//   on a lotus platform; a separate older shrine of Vaaleeswarar and Balambikai; the 63 Nayanmars in the outer
//   prakaram (indiancolumbusheritage.com 2022/11 "Kundrathur Kandazheeswarar Temple"; en.wikipedia.org "Kundrathur
//   Murugan Temple" for the legend). Which block is the Vaaleeswarar shrine is not known.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, dhvajastambha, hall, insideRing, mandapam, nandi, offsetRing,
  orientedRect, place, prakaram, vimana,
} from './_dravidian';
import { archGate, edgeAt, sheetRoof, smallShrine } from './_kundrathur';
import { enFrame, insideDrops } from './_regiontemples';

const ID = { roof: 'o89dfdabe', sanctum: 'odfc48faf', mandapa: ['o305bf9d5', 'ofa7b471f'], amman: 'ofa7b471f' };
/** plan offsets (metres east, north of the compound's centroid) read off Esri imagery */
const PLAN = {
  /** the sanctum when its footprint is missing */
  sanctum: [-9.8, -2.7] as V2,
  /** the Nandi mandapam, the balipitha and the flagstaff: metres east of the sanctum on its axis */
  nandiD: 9.5, baliD: 12.0, flagD: 29.0,
  /** the entrances: on the south wall at plan east, on the west wall at plan north */
  southE: 2.0, westN: -9.0,
  navagraha: [8, -18] as V2,
  /** the older Vaaleeswarar shrine (east-facing), Balambikai (south-facing), Bhairava (west-facing) and Karpaga
   *  Vinayaka (north-facing): sources name them, their places are guesses */
  shrines: [[-13, 13, 'e', 'v'], [-6.5, 15, 's', 'a'], [12, 12, 'w', 's'], [-15, -14, 'n', 's']] as [number, number, string, string][],
};
const WALL = { h: 4.0, th: 0.6 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1150);
  const notes: string[] = [];

  const parts = (lm.parts?.length ? lm.parts : lm.ring ? [lm.ring] : []).map((p) => ccw(kit.lineLocal(lm, p))).filter((r) => r.length >= 3);
  const ring = parts[0];
  if (!ring) { T.build(group); return { group, notes: 'No site ring in the record.' }; }
  const anchor = centroid(ring);
  const F = enFrame(kit, lm, { p: anchor, e: 0, n: 0 });
  const gat = (p: V2) => kit.groundAt(lm, p[0], p[1]);
  const east = angleOf(F.E), south = angleOf([-F.N[0], -F.N[1]]);

  // ---- the compound wall with its two arched entrances (no towers)
  const gS = edgeAt(ring, F, [-F.N[0], -F.N[1]], PLAN.southE), gW = edgeAt(ring, F, [-F.E[0], -F.E[1]], PLAN.westN);
  const gates = [gS, gW].filter((g): g is { c: V2; n: V2 } => !!g);
  prakaram(T, ring, { height: WALL.h, y0: 0, thick: WALL.th, lamps: 8, skip: (p) => gates.some((g) => Math.hypot(p[0] - g.c[0], p[1] - g.c[1]) < 2.8) });
  for (const g of gates) {
    archGate(T, place(g.c[0] + g.n[0] * WALL.th / 2, g.c[1] + g.n[1] * WALL.th / 2, angleOf(g.n), gat(g.c)), {
      width: 4.6, height: 4.6, depth: 1.4, panel: 'paintBlue', figures: ['paintGreen', 'lime', 'paintPink'],
    });
  }
  notes.push(`the compound wall with ${gates.length} arched entrances and no gopuram`);

  // ---- the sanctum on its mapped footprint (5.4 x 4.4 m, 7.4 m in Google 2.5D) under a one-tala stone vimana; the
  // ardha and maha mandapas on the two footprints east and north-east of it (built with the other dropped blocks)
  const fS = kit.features(lm, (f) => f.id.startsWith(ID.sanctum))[0];
  const sc: V2 = fS?.ring ? centroid(fS.ring) : F.at(...PLAN.sanctum);
  const y0 = gat(sc), vh = Math.max(7.4, fS?.bh ?? 7.4);
  const [se, sn] = F.en(sc);
  {
    const w = 4.8, d = 4.4, base = 4.2;
    const r: V2[] = [F.at(se - d / 2, sn - w / 2), F.at(se + d / 2, sn - w / 2), F.at(se + d / 2, sn + w / 2), F.at(se - d / 2, sn + w / 2)];
    const top = hall(T, r, { y0, height: y0 + base, wall: 'granite', roof: 'stone', parapet: 'none', trim: 'darkGranite' });
    vimana(T, { x: sc[0], z: sc[1], face: east, y0, base: top - y0, width: 4.6, height: vh + 0.9, tiers: 1, sikhara: 'round', corners: 'nandi', finish: 'granite', detail: 1 });
  }
  notes.push('the sanctum with its stone vimana facing east');

  // ---- east of the sanctum on its axis: the Nandi mandapam, the balipitha, then the flagstaff beyond the sheet roof
  {
    const pn = F.at(se + PLAN.nandiD, sn);
    mandapam(T, { x: pn[0], z: pn[1], face: angleOf([-F.E[0], -F.E[1]]), y0: gat(pn), width: 3.4, depth: 3.4, height: 3.8, open: true, cols: 2, rows: 2, plinth: 0.6, parapet: 'kavi', steps: false });
    nandi(T, { x: pn[0], z: pn[1], face: angleOf([-F.E[0], -F.E[1]]), y0: gat(pn) + 0.6, scale: 0.9 });
    const pb = F.at(se + PLAN.baliD, sn), pf = F.at(se + PLAN.flagD, sn);
    balipitha(T, { x: pb[0], z: pb[1], face: east, y0: gat(pb), size: 1.1 });
    dhvajastambha(T, { x: pf[0], z: pf[1], face: east, y0: gat(pf), height: 9.5, pedestal: 0.9 });
  }
  // the Navagraha platform (a square lotus pedestal with nine small figures)
  {
    const p = F.at(...PLAN.navagraha), M = place(p[0], p[1], east, gat(p));
    T.box('granite', M, -1.7, -1.5, -1.7, 1.7, 0.7, 1.7);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) T.inst('figure', M, i * 1.0, 0.7, j * 1.0, (i + j) * 0.8, 0.35, 1.0, 0.35, i === 0 && j === 0 ? 'gold' : 'darkGranite');
  }
  notes.push('the Nandi mandapam, balipitha and flagstaff on the axis, the Navagraha platform');

  // ---- the big sheet roof over the court (on its mapped footprint), and every other dropped block
  const fR = kit.features(lm, (f) => f.id.startsWith(ID.roof))[0];
  if (fR?.ring) {
    const R = orientedRect(fR.ring), yy = gat([R.cx, R.cz]), eave = Math.max(4.2, (fR.bh ?? 7.8) - 1.9);
    sheetRoof(T, place(R.cx, R.cz, angleOf(R.u), yy), { length: R.len, width: R.wid, eave, rise: (fR.bh ?? 7.8) - eave, stripe: 1.4 });
    notes.push('the red-and-white sheet roof over the court');
  }
  for (const f of insideDrops(kit, lm)) {
    if (!f.ring || f.id.startsWith(ID.roof) || f.id.startsWith(ID.sanctum)) continue;
    const c = centroid(f.ring), yy = gat(c), mand = ID.mandapa.some((id) => f.id.startsWith(id));
    const top = hall(T, f.ring, { y0: yy, height: yy + Math.max(3.2, f.bh ?? 4), wall: mand ? 'stone' : 'lime', roof: 'concrete', parapet: 'kavi', parapetH: 0.45, trim: 'granite', stripes: mand ? undefined : () => true });
    if (f.id.startsWith(ID.amman)) {
      // Nagaimukha Valli, facing south, in the maha mandapa
      vimana(T, { x: c[0], z: c[1], face: south, y0: yy, base: top - yy, width: 3.2, height: top - yy + 3.4, tiers: 1, sikhara: 'square', finish: 'pastel', detail: 0 });
      notes.push('the Amman shrine');
    }
  }
  // Chandikeshwara, south-facing, north of the sanctum
  { const p = F.at(se + 1.5, sn + 4.6); smallShrine(T, place(p[0], p[1], south, gat(p)), { w: 2.2, d: 2.2, h: 2.8, door: 0.7, top: 'stone' }); }
  // the other shrines the sources name (skipped where a mapped block stands)
  {
    const drops = insideDrops(kit, lm).filter((f) => f.ring);
    const dirs: Record<string, number> = { e: east, s: south, w: angleOf([-F.E[0], -F.E[1]]), n: angleOf(F.N) };
    for (const [e, n, d, kind] of PLAN.shrines) {
      const p = F.at(e, n), y = gat(p);
      if (drops.some((f) => insideRing(p, offsetRing(f.ring!, 2.5)))) continue;
      if (kind === 'v') {
        const w = 4.4, r: V2[] = [F.at(e - w / 2, n - w / 2), F.at(e + w / 2, n - w / 2), F.at(e + w / 2, n + w / 2), F.at(e - w / 2, n + w / 2)];
        const top = hall(T, r, { y0: y, height: y + 3.6, wall: 'granite', roof: 'stone', parapet: 'none', trim: 'darkGranite' });
        vimana(T, { x: p[0], z: p[1], face: dirs[d], y0: y, base: top - y, width: 4.0, height: top - y + 3.8, tiers: 1, sikhara: 'square', corners: 'nandi', finish: 'granite', detail: 1 });
      } else if (kind === 'a') {
        const w = 3.6, r: V2[] = [F.at(e - w / 2, n - w / 2), F.at(e + w / 2, n - w / 2), F.at(e + w / 2, n + w / 2), F.at(e - w / 2, n + w / 2)];
        const top = hall(T, r, { y0: y, height: y + 3.4, wall: 'lime', roof: 'concrete', parapet: 'none', trim: 'granite' });
        vimana(T, { x: p[0], z: p[1], face: dirs[d], y0: y, base: top - y, width: 3.4, height: top - y + 3.4, tiers: 1, sikhara: 'square', finish: 'pastel', detail: 1 });
      } else {
        smallShrine(T, place(p[0], p[1], dirs[d], y), { w: 2.6, d: 2.6, h: 3.0, door: 0.8 });
      }
    }
    notes.push('the Vaaleeswarar, Balambikai, Bhairava and Vinayaka shrines');
  }
  // 63 Nayanmars in a row along the inner face of the north wall
  {
    const r = ccw(ring);
    let best = 0, bk = -1;
    for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], n = norm2(a, b), k = n[0] * F.N[0] + n[1] * F.N[1];
      if (k > bk) { bk = k; best = i; }
    }
    const a = r[best], b = r[(best + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = norm2(a, b);
    const step = (L - 4) / 63;
    const M0 = place((a[0] + b[0]) / 2 - n[0] * 0.9, (a[1] + b[1]) / 2 - n[1] * 0.9, angleOf([-n[0], -n[1]]), gat([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]));
    T.box('granite', M0, -L / 2 + 1.5, -1.5, -0.5, L / 2 - 1.5, 0.6, 0.5);
    for (let q = 0; q < 63; q++) T.inst('figure', M0, -L / 2 + 2 + (q + 0.5) * step, 0.6, 0, 0, 0.28, 0.9, 0.25, q % 2 ? 'darkGranite' : 'granite');
    notes.push('the 63 Nayanmars along the north wall');
  }
  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. Mapped: the compound outline and the sheet roof and other blocks on their 2.5D footprints; `
      + 'traced on Esri imagery: the shrine range and the entrances\' places; the vimana\'s form, heights, the Nandi mandapam, '
      + 'flagstaff, Navagraha and Chandikeshwara places and the colours are illustrated from temple descriptions.',
  };
}

function norm2(a: V2, b: V2): V2 {
  const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
  // the outward normal of a counter-clockwise ring edge (as _towers.outward)
  return [dz / l, -dx / l];
}
