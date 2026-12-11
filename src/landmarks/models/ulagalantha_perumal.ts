// Ulagalantha Perumal Temple (Thiru Ooragam), Kancheepuram: Vishnu as Trivikrama, the giant who measured the worlds,
// in an image over 30 ft tall that stands under a raised, oblong Srikara vimana. The temple holds four Divya Desams:
// Thiru Ooragam (the main shrine and Adisesha's small cave shrine beside it), Thiru Neeragam, Thiru Karagam (Karunakara
// Perumal) and Thiru Karvanam. The deity faces west; the only gopuram, a small three-tier rajagopuram, stands in the
// west wall, and the temple tank lies outside, west of it across the street.
//
// MAPPED (read from the record at build time):
//   the main shrine w368577204 (the anchor), at Google's 6 m; the "Tower" w368577203 in the gap of the compound wall,
//   whose outward normal sets the temple's west; the compound wall w95385721 (built on its line, its hull paved); the
//   garden w368577202 (left open); the Temple Tank w100083495 (stepped bank, no central mandapam); the Karunagara
//   Perumal (Thiru Karagam) point n12741785971, which carries that shrine's tower; every other building and satellite
//   footprint the tiles drop (w368577207, w368577208, w368577205, w368577206 the Anjaneya pavilion by the flagstaff,
//   w610130026 and three footprints), at their 2.5D heights.
// ILLUSTRATED:
//   the place and size of the Trivikrama vimana (no source gives them; the long vault is set over the east half of the
//   shrine block, across the axis, its sanctum walls rising to 9.5 m), the towers of Thiru Karvanam and Thiru Neeragam,
//   the flagstaff's place, the gopuram's base height and figures, the wall height, colours and lamps.
// FACTS USED (sources):
//   rajagopuram 3 tiers, 5 kalasams, 50 ft high (15.2 m), 30 x 36 ft base, Chola, 12th century; Trivikrama faces west;
//   tank 13,375 sq ft outside the compound, no central mandapam (HR&CE temple 1788: towers.php, history.php, tanks.php,
//   tid=1788). Srikara vimana raised over the idol of over 30 ft; 16-pillar mandapam in the second prakaram; Ooragam to
//   the left of the sanctum, Neeragam behind the 16-pillar mandapam, Karagam (Karunakara Perumal, seated, facing north)
//   in the third prakaram, Karvanam (facing north) in the second (thiruooragam.in/about; en.wikipedia.org/wiki/
//   Ulagalantha_Perumal_Temple,_Kanchipuram; temple.dinamalar.com id 1079). Kumbhabhishekam 28 August 2024 after the
//   rajagopuram and vimanas were renovated and repainted (maalaimalar.com 25 Aug 2024; dailythanthi.com 29 Aug 2024).
//   Look, from dated Wikimedia Commons photos (both 18 May 2026): the gopuram freshly painted in saturated pink, green,
//   blue and gold with 5 gold kalasams, a gilded flagstaff inside it and a painted pavilion with Hanuman on top beside it
//   ("TNK26-B-22 Ulagalantha Perumal temple Gopuram Dhvajastambham"); the vimana an oblong painted wagon vault with a
//   namam in its niche and 7 gold kalasams over a white wall ("TNK26-B-21 Ulagalantha Perumal temple Vimanam"). No
//   works are reported for 2025 or 2026, so no scaffolding is shown.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, balipitha, ccw, centroid, dhvajastambha, gopuram, hall, offsetRing, orientedRect, place, tank, vimana,
} from './_dravidian';
import { tileDrops, wallLine } from './_citytemples';
import { planFrame } from './_templeplan';
import { paving, ringArea, templeAxes } from './_templesite';

const ID = {
  shrine: 'w368577204', tower: 'w368577203', wall: 'w95385721', garden: 'w368577202', tank: 'w100083495',
  karagam: 'n12741785971', anjaneya: 'w368577206',
};
/** HR&CE: 50 ft high, 30 x 36 ft (the longer side along the wall) */
const GOP = { w: 11, d: 9.1, h: 15.2, base: 5.2 };
/** plan offsets (metres temple-east, temple-north of the shrine's centroid), illustrated */
const AT = { vimana: [6.5, 2.5] as V2, karvanam: [-7, 10.5] as V2, neeragam: [10, -5.5] as V2 };
const WALL = { h: 4.6, thick: 0.75 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2024);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-37, -30], [37, -30], [37, 30], [-37, 30]];
  site = ccw(site);
  const fS = feat(ID.shrine), fG = feat(ID.tower);
  const o: V2 = fS?.ring ? centroid(fS.ring) : centroid(site);
  const notes: string[] = [];

  // ---- temple axes: the gopuram's outward normal is the temple's west (the mapped front looks west too)
  let out: V2 = [-1, 0];
  if (fG?.ring) {
    const R = orientedRect(fG.ring), d: V2 = [R.cx - o[0], R.cz - o[1]];
    out = R.v[0] * d[0] + R.v[1] * d[1] >= 0 ? R.v : [-R.v[0], -R.v[1]];
  } else if (lm.front) {
    const f = kit.toLocal(lm, lm.x + lm.front[0], lm.z + lm.front[1]), c = kit.toLocal(lm, lm.x, lm.z);
    out = [f[0] - c[0], f[1] - c[1]];
  }
  const A = templeAxes(out, 'west');
  const F = planFrame(o, A.east, A.north);
  const dropped = new Set(tileDrops(kit, lm).map((f) => f.id));
  const done = new Set<string>();

  // ---- the three-tier rajagopuram in the west wall, freshly painted, the namam on its crown
  const gc: V2 = fG?.ring ? (() => { const R = orientedRect(fG.ring); return [R.cx, R.cz] as V2; })() : F.at(-34.2, 3.1);
  if (fG) done.add(fG.id);
  const vAxis = F.n(gc);
  const g = gopuram(T, {
    x: gc[0], z: gc[1], face: A.west, y0: gy(fG), width: GOP.w, depth: GOP.d, height: GOP.h, tiers: 3, kalasams: 5, finish: 'painted',
    baseHeight: GOP.base, detail: 3, namam: true, doorWidth: 2.6, doorHeight: 3.4, topWidth: 0.46, topDepth: 0.4,
  });
  void g;
  notes.push('the painted three-tier rajagopuram');

  // ---- the compound wall on its mapped line (white, the gap at the gopuram is in the data), the paved prakaram
  const fW = feat(ID.wall);
  const inGate = (p: V2) => Math.abs(F.n(p) - vAxis) < GOP.w / 2 + 0.2 && Math.abs(F.e(p) - F.e(gc)) < GOP.d / 2 + 1.2;
  if (fW?.line && fW.line.length >= 2) {
    wallLine(T, fW.line, { height: WALL.h, y0: gy(fW), thick: WALL.thick, kavi: false, wall: 'lime', coping: 'offwhite', lamps: 12, skip: inGate });
    const fGd = feat(ID.garden);
    paving(T, offsetRing(ccw(fW.line), -0.25), fGd?.ring ? [fGd.ring] : [], -0.35, 0.14);
    notes.push('the compound wall');
  }

  // ---- the main shrine: white walls, the west porch as a pillared mandapam, the raised Trivikrama sanctum and vimana
  let roof = 5.4, yS = 0;
  if (fS?.ring) {
    done.add(fS.id);
    yS = gy(fS);
    roof = hall(T, fS.ring, {
      height: yS + Math.max(5.6, fS.bh ?? 6), y0: yS, wall: 'lime', roof: 'concrete', parapet: 'plain', parapetH: 0.6, trim: 'offwhite',
      verandah: (a, b, n) => n[0] * F.E[0] + n[1] * F.E[1] < -0.7 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 5, pillar: 'granite',
    }) - yS;
  }
  {
    const c = F.at(AT.vimana[0], AT.vimana[1]);
    const V = { w: 12.6, d: 7.6, h: 16.8, wall: 9.6 };
    const top = vimana(T, {
      x: c[0], z: c[1], face: A.west, y0: yS, width: V.w, depth: V.d, height: V.h, walls: true, wallTop: V.wall, tiers: 1, sikhara: 'shala',
      finish: 'painted', kalasams: 7, namam: true, detail: 2,
    });
    // the seven big gold kalasams on its ridge (the May 2026 photo), over the vimana's own smaller ones
    const kal = 1.35, ridge = top - 0.65, span = V.w * 0.78 * 0.96 * 0.82, M = place(c[0], c[1], A.west, yS);
    for (let k = 0; k < 7; k++) T.inst('kalasam', M, -span / 2 + (k * span) / 6, ridge, 0, 0, kal * 0.95, kal, kal * 0.95, 'gold');
    // the Divya Desam shrines with their own small towers: Karagam (mapped point) and Karvanam face north, Neeragam west
    const fK = feat(ID.karagam);
    const k = fK?.pt ?? F.at(0.5, -17.5);
    vimana(T, { x: k[0], z: k[1], face: A.north, y0: yS, width: 3.8, height: roof + 4.8, base: roof - 0.1, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0, namam: true });
    const kv = F.at(AT.karvanam[0], AT.karvanam[1]);
    vimana(T, { x: kv[0], z: kv[1], face: A.north, y0: yS, width: 3.4, height: roof + 4.2, base: roof - 0.1, tiers: 1, sikhara: 'square', finish: 'painted', detail: 0 });
    const nr = F.at(AT.neeragam[0], AT.neeragam[1]);
    vimana(T, { x: nr[0], z: nr[1], face: A.west, y0: yS, width: 3.2, height: roof + 4.0, base: roof - 0.1, tiers: 1, sikhara: 'round', finish: 'painted', detail: 0 });
    notes.push('the oblong Trivikrama vimana and the towers of Karagam, Karvanam and Neeragam');
  }

  // ---- the gilded flagstaff and balipitha on the axis inside the gopuram
  {
    const e0 = F.e(gc) + GOP.d / 2;
    const pf = F.at(e0 + 2.4, vAxis), pb = F.at(e0 + 4.6, vAxis);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: A.east, y0: yS, height: 11.5, pedestal: 0.9 });
    balipitha(T, { x: pb[0], z: pb[1], face: A.east, y0: yS, size: 1.2, gilded: true });
  }

  // ---- the painted Anjaneya pavilion beside the flagstaff, Hanuman standing on its roof
  const fA = feat(ID.anjaneya);
  if (fA?.ring && dropped.has(fA.id)) {
    done.add(fA.id);
    anjaneya(T, fA.ring, gy(fA), Math.max(5, fA.bh ?? 6.9));
  }

  // ---- every other building and footprint the tiles drop: plain ranges with kavi parapets
  for (const f of tileDrops(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const y0 = gy(f), small = Math.abs(ringArea(f.ring)) < 50;
    hall(T, f.ring, { height: y0 + Math.max(3.6, f.bh ?? 5), y0, wall: 'lime', roof: small ? 'stone' : 'concrete', parapet: small ? 'plain' : 'kavi', parapetH: 0.5, trim: 'stone' });
  }
  notes.push('the ranges on every dropped footprint');

  // ---- the temple tank west of the gopuram: granite steps and a kavi-striped parapet, no central mandapam
  const fT = feat(ID.tank);
  if (fT?.ring) {
    tank(T, { ring: fT.ring, y0: gy(fT), width: 5.2, rise: 1.5, walk: 1.8, parapet: 0.9, kavi: true, stone: 'granite', flights: 2, flightMat: 'lime', lamps: 14 });
    notes.push('the temple tank');
  }

  T.build(group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The shrine block, the gopuram's ring, the compound wall, the tank, the Karagam point and every `
      + 'dropped footprint are mapped; the gopuram follows HR&CE (3 tiers, 5 kalasams, 15.2 m) and May 2026 photos, while the '
      + 'Trivikrama vimana\'s place and size and the other shrine towers are illustrated.',
  };
}

/** The Anjaneya pavilion: a painted shrine on four pillars with a hara round its roof and Hanuman standing on top. */
function anjaneya(T: Temple, ring: V2[], y0: number, h: number) {
  const R = orientedRect(ring);
  const M = place(R.cx, R.cz, Math.atan2(R.v[0], R.v[1]), y0), L = R.len, W = R.wid, top = Math.min(h - 1.8, 4.6);
  T.box('granite', M, -L / 2, -1.5, -W / 2, L / 2, 0.6, W / 2);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('pillar', M, xs * (L / 2 - 0.35), 0.6, zs * (W / 2 - 0.35), 0, 0.42, top - 0.9, 0.42, 'paintYellow');
  T.box('paintBlue', M, -L / 2 + 0.4, 0.6, -W / 2 + 0.4, L / 2 - 0.4, top - 0.4, W / 2 - 0.4);
  T.box('paintGreen', M, -L / 2 - 0.2, top - 0.4, -W / 2 - 0.2, L / 2 + 0.2, top, W / 2 + 0.2);
  T.frustum('paintPink', M, 0, 0, top, top + 0.5, L + 0.2, W + 0.2, L - 0.3, W - 0.3, true);
  for (const xs of [-1, 1]) for (const zs of [-1, 1]) T.inst('kuta', M, xs * (L / 2 - 0.45), top + 0.5, zs * (W / 2 - 0.45), 0, 0.55, 0.6, 0.55, 'paintCyan');
  // Hanuman with folded hands, about 1.7 m tall
  T.inst('figure', M, 0, top + 0.5, 0, 0, 1.0, 1.75, 0.8, 'paintOrange');
  T.box('lamp', M, -0.3, top - 0.55, -0.3, 0.3, top - 0.45, 0.3, true);
}
