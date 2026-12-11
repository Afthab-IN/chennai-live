// Kamakshi Amman Temple, Kancheepuram: the Shakti peetha of Kanchi, run by the Sri Kanchi Kamakshi Ambal Devasthanam
// (Kanchi Kamakoti Peetam). The goddess sits in the Gayatri mandapam under the gold-covered Kanchana (Swarna) vimana and
// faces south-east. The compound is turned about 47 degrees from true north, so its "east" gopuram stands in the
// south-east wall, its "north" gopuram in the north-east wall and so on; the model works in those temple axes.
//
// MAPPED (read from the record at build time):
//   the inner temple w368576617 (the model's anchor; its granite ranges at Google's 6.5 m); the East Tower w368576620,
//   whose wall direction sets the temple axes; the South Tower w368576618 and North Tower w368576619 (the gopurams
//   stand on these rings, facing out of the compound); the three stretches of compound wall w48891334, w368576615 and
//   w368576616 (built as the wall, open at the four gopurams; their hull is the paved prakaram); the Panchaganga
//   tank r5476791 and its central mandapam w368576625; the Kalva (Kalvar) Perumal shrine point n12739159664; every
//   other building and satellite footprint the tiles drop for the site, at its 2.5D height (w368576630, w368576626,
//   w368576629, w368576632 "Chokkeeswarar Temple", w368576627, w368576621 and three footprints).
// ILLUSTRATED:
//   all four gopuram heights (30 m for the east, 22.5 m for the others) and base depths (OSM traces thin 5 m strips;
//   the widths follow their lengths); the west gopuram's place on the north-west wall (Bing imagery, 87 m temple-west
//   and 36 m temple-north of the inner temple's centroid, snapped onto the wall); the gold vimana's place (imagery: a
//   gold oblong 10 m temple-west of the centroid) and size; the small gilded Adi Sankara vimana; the flagstaff; the
//   wall height (plain granite, as the renovated outer walls are described); the tank's colonnades on the two sides
//   that face the inner temple; the verandahs, colours and lamps.
// FACTS USED (sources):
//   four gopurams, east, south, north and west, each 5 tiers and 7 kalasams, the east the entrance; Panchaganga tank
//   40,000 sq ft inside the compound; kumbhabhishekams 9 Feb 2017, 12 Jun 1995, 5 Apr 1976 and 7 Feb 1944; the Adi
//   Sankara shrine with a gold vimana (HR&CE temple 1865: towers.php, tanks.php, consecrated.php, shrines.php, tid=1865).
//   The goddess faces south-east (en.wikipedia.org/wiki/Kamakshi_Amman_Temple; maalaimalar.com 8 Feb 2017). Five-tier
//   Swarna vimanam, about 70 kg of gold (maalaimalar.com 2017; kamakoti.org "Sri Jayendra Vijayam"). Gayatri mandapam
//   with 24 pillars holding the sanctum, Kalvar Perumal (Thirukkalvanur Divya Desam, "Vamana vimanam") inside it to the
//   right of the goddess (kanchikamakshi.org/about; en.wikipedia.org/wiki/Thirukkalvanur; tamilnadu-favtourism 2016).
//   Look, from dated Wikimedia Commons photos: the east gopuram in white stucco with white figures and gold kalasams on
//   a dark granite base, a dark brown board "SRI KANCHI KAMAKSHI AMBAL DEVASTHANAM - KANCHIPURAM" over the gate with
//   "கிழக்கு கோபுர வாசல் - EAST ENTRANCE" ("Kamakshi Amman Temple East Gopuram", 6 Sep 2025); the north gopuram
//   white with gold kalasams ("Kamakshi Gopuram", 7 Sep 2026); dark granite inner walls with a pillared verandah, the
//   gold vimana, a small white tower and a small gold dome behind them ("Kamakshi Amman Temple from the Inside",
//   6 Sep 2025); the tank's granite ghats and pillared colonnades (Commons "GKN Kanchi Kamakshi Temple DSC 1068", an
//   undated panorama from before the 2017 repainting); the outer parts renovated in fresh granite (Tripadvisor
//   reviews); the tank's white central mandapam with its white tower ("2017-03 Kamakshi Temple Gopurams and Tank",
//   March 2017; "TNK26-F-25 Mandapam in Kamakshi Amman Temple tank", 18 May 2026). No renovation or scaffolding is
//   reported for 2025 or 2026, so none is shown.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import {
  type V2, Temple, angleOf, balipitha, ccw, centroid, compass, dhvajastambha, dirOf, gopuram, hall, neerazhi,
  offsetRing, orientedRect, place, tank, vimana,
} from './_dravidian';
import { board, tileDrops, wallLine } from './_citytemples';
import { planFrame } from './_templeplan';
import { colonnade, gild, hull, nearestOnLine, paving, ringArea } from './_templesite';

const ID = {
  shrine: 'w368576617', east: 'w368576620', south: 'w368576618', north: 'w368576619',
  walls: ['w48891334', 'w368576615', 'w368576616'], wallNW: 'w368576616',
  tank: 'r5476791', tankMandapam: 'w368576625', hall: 'w368576630', chokkeeswarar: 'w368576632', kalvar: 'n12739159664',
};
/** gopuram sizes: base width (along the wall), depth (through the gate), height, stone base height (illustrated) */
const EAST = { w: 19.6, d: 12.4, h: 30, base: 9, door: 3.4, doorH: 5 };
const SIDE = { w: 16.2, d: 10.4, h: 22.5, base: 7.4, door: 2.9, doorH: 4.3 };
/** plan offsets (metres temple-east, temple-north of the inner temple's centroid), read from Bing imagery */
const AT = { vimana: [-9.9, -2.5] as V2, west: [-87.1, 36.0] as V2, flag: [27, -2.5] as V2, sankara: [-14, 12.5] as V2 };
/** the compass turn of the temple's "east" from true east (clockwise, degrees) when the East Tower is not mapped */
const TURN = 47.9;
const WALL = { h: 5.6, thick: 0.9 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2017);
  const feat = (id: string) => kit.feature(lm, id);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-60, -45], [60, -45], [60, 45], [-60, 45]];
  site = ccw(site);
  const fS = feat(ID.shrine);
  const o: V2 = fS?.ring ? centroid(fS.ring) : centroid(site);
  const notes: string[] = [];

  // ---- temple axes: "east" is the outward normal of the wall carrying the East Tower (true south-east)
  const C = compass(kit, lm);
  const fE = feat(ID.east);
  let Et: V2;
  if (fE?.ring) {
    const R = orientedRect(fE.ring), d: V2 = [R.cx - o[0], R.cz - o[1]];
    Et = R.v[0] * d[0] + R.v[1] * d[1] >= 0 ? R.v : [-R.v[0], -R.v[1]];
  } else {
    const a = dirOf(C.trueEast), b = dirOf(C.trueNorth), k = (TURN * Math.PI) / 180;
    Et = [a[0] * Math.cos(k) - b[0] * Math.sin(k), a[1] * Math.cos(k) - b[1] * Math.sin(k)];
  }
  const Nt: V2 = [Et[1], -Et[0]];
  const east = angleOf(Et), north = angleOf(Nt), west = east + Math.PI;
  const F = planFrame(o, east, north);
  const dropped = new Set(tileDrops(kit, lm).map((f) => f.id));
  const done = new Set<string>();

  // ---- the compound: the mapped wall stretches and their hull (the paved outer prakaram)
  const walls = ID.walls.map((id) => feat(id)).filter((f): f is LocalFeature => !!f?.line && f.line.length >= 2);
  const wallPts = walls.flatMap((f) => f.line!);
  const compound = wallPts.length >= 3 ? hull(wallPts) : site;

  // ---- the four gopurams, each facing out of the compound
  const gates: { c: V2; n: V2; w: number; d: number }[] = [];
  const outOf = (c: V2, n: V2): V2 => ((c[0] - o[0]) * n[0] + (c[1] - o[1]) * n[1] >= 0 ? n : [-n[0], -n[1]]);
  const tower = (c: V2, n: V2, g: typeof EAST, y0: number, main: boolean) => {
    gates.push({ c, n, w: g.w, d: g.d });
    return gopuram(T, {
      x: c[0], z: c[1], face: angleOf(n), y0, width: g.w, depth: g.d, height: g.h, tiers: 5, kalasams: 7, finish: 'stucco',
      stone: main ? 'darkGranite' : 'granite', baseHeight: g.base, detail: main ? 3 : 1, doorWidth: g.door, doorHeight: g.doorH,
      topWidth: 0.42, topDepth: 0.38,
    });
  };
  const onRing = (id: string, g: typeof EAST, main: boolean) => {
    const f = feat(id);
    if (!f?.ring) return null;
    done.add(f.id);
    const R = orientedRect(f.ring), c: V2 = [R.cx, R.cz];
    return { g: tower(c, outOf(c, R.v), g, gy(f), main), c };
  };
  const gE = onRing(ID.east, EAST, true);
  if (!gE) tower(F.at(42, 13), Et, EAST, 0, true);
  onRing(ID.south, SIDE, false);
  onRing(ID.north, SIDE, false);
  {
    // the west gopuram (not mapped): on the north-west wall where the imagery shows it
    const want = F.at(AT.west[0], AT.west[1]);
    const fW = feat(ID.wallNW);
    const snap = fW?.line ? nearestOnLine(fW.line, want) : null;
    if (snap && snap.dist < 12) tower(snap.p, outOf(snap.p, snap.n), SIDE, gy(fW), false);
    else tower(want, dirOf(west), SIDE, 0, false);
  }
  if (gE) {
    // the dark brown name board over the east gate (6 Sep 2025 photo), lit at night
    const M = gE.g.M, z = EAST.d / 2 + 0.55, y = EAST.base * 0.6 + 0.62 + 1.25;
    const bg = '#4a2a1a';
    board(kit, group, T, M, 'ஸ்ரீ காஞ்சி காமாக்ஷி அம்பாள் தேவஸ்தானம் - காஞ்சிபுரம்', { y: y + 0.64, z, h: 0.52, color: '#f4efe4', bg, glow: 0.6, frame: 'black', margin: 0.14 });
    board(kit, group, T, M, 'SRI KANCHI KAMAKSHI AMBAL DEVASTHANAM - KANCHIPURAM', { y, z, h: 0.66, color: '#ffffff', bg, glow: 0.6, frame: 'black', margin: 0.14 });
    board(kit, group, T, M, 'கிழக்கு கோபுர வாசல் - EAST ENTRANCE', { y: y - 0.66, z, h: 0.52, color: '#f4efe4', bg, glow: 0.6, frame: 'black', margin: 0.14 });
    // brackets holding the board off the stone storey
    for (const xs of [-1, 1]) T.box('darkSteel', M, xs * 4.2 - 0.08, y - 0.2, EAST.d / 2 - 0.3, xs * 4.2 + 0.08, y + 0.2, z - 0.1);
  }
  notes.push('the four white five-tier gopurams (the east one with its name board)');

  // ---- the compound wall on the three mapped stretches, open at the gopurams
  const inGate = (p: V2) => gates.some((g) => {
    const dx = p[0] - g.c[0], dz = p[1] - g.c[1], s: V2 = [g.n[1], -g.n[0]];
    return Math.abs(dx * s[0] + dz * s[1]) < g.w / 2 + 0.2 && Math.abs(dx * g.n[0] + dz * g.n[1]) < g.d / 2 + 1.5;
  });
  for (const f of walls) wallLine(T, f.line!, { height: WALL.h, y0: gy(f), thick: WALL.thick, kavi: false, wall: 'granite', coping: 'stone', lamps: 16, skip: inGate });
  if (walls.length) notes.push('the granite compound wall');

  // ---- the paved outer prakaram inside the walls (raised a little; the tank is left open)
  const fT = feat(ID.tank);
  paving(T, offsetRing(ccw(compound), -0.3), fT?.ring ? [offsetRing(ccw(fT.ring), 0.06)] : [], -0.35, 0.16);

  // ---- the inner temple: dark granite ranges with pillared verandahs, flat terraces, white parapet
  let roofTop = 6.5, yS = 0;
  if (fS?.ring) {
    done.add(fS.id);
    yS = gy(fS);
    roofTop = hall(T, fS.ring, {
      height: yS + Math.max(6, fS.bh ?? 6.5), y0: yS, wall: 'granite', roof: 'concrete', parapet: 'plain', parapetH: 0.7, trim: 'offwhite',
      verandah: (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) > 9, pillar: 'darkGranite',
    }) - yS;
    notes.push('the granite inner temple');
  }
  // the gold Kanchana vimana over the Gayatri mandapam (an oblong tower with a wagon-vault crown, as in the photos)
  {
    const c = F.at(AT.vimana[0], AT.vimana[1]);
    vimana(T, { x: c[0], z: c[1], face: east, y0: yS, width: 9.8, depth: 7.4, height: 19.6, base: roofTop - 0.1, tiers: 4, sikhara: 'shala', finish: 'gilded', kalasams: 5, detail: 2, floodlit: 0.55 });
    // the small white Vamana vimana of Kalvar Perumal beside it (the mapped point), and Adi Sankara's small gilded dome
    const fK = feat(ID.kalvar);
    const k = fK?.pt ?? F.at(-11.4, 7.8);
    vimana(T, { x: k[0], z: k[1], face: north, y0: yS, width: 3.6, height: roofTop + 4.6, base: roofTop - 0.1, tiers: 1, sikhara: 'round', finish: 'whitewash', detail: 0 });
    const s = F.at(AT.sankara[0], AT.sankara[1]);
    vimana(T, { x: s[0], z: s[1], face: east, y0: yS, width: 3.2, height: roofTop + 3.9, base: roofTop - 0.1, tiers: 1, sikhara: 'round', finish: 'gilded', detail: 0, dome: 1.25 });
    notes.push('the gold Kanchana vimana, the Kalvar Perumal and Adi Sankara towers');
  }
  // the gilded flagstaff and balipitha in the outer prakaram before the inner temple's east side
  {
    const pf = F.at(AT.flag[0], AT.flag[1]), pb = F.at(AT.flag[0] + 3, AT.flag[1]);
    dhvajastambha(T, { x: pf[0], z: pf[1], face: west, y0: yS, height: 12.5, pedestal: 1.0 });
    balipitha(T, { x: pb[0], z: pb[1], face: west, y0: yS, size: 1.3, gilded: true });
  }

  // ---- the Panchaganga tank: granite ghats, the white central mandapam with its tower
  if (fT?.ring) {
    const y0 = gy(fT);
    tank(T, { ring: fT.ring, y0, width: 6.4, rise: 1.7, walk: 2.4, parapet: 1.0, kavi: false, stone: 'granite', flights: 0, lamps: 0 });
    // granite colonnades on the bank along the two sides that face the inner temple (an older panorama shows them)
    colonnade(T, fT.ring, { y0: y0 + 1.7, h: 3.9, depth: 3.2, inset: 3, want: (n) => n[0] * Et[0] + n[1] * Et[1] > 0.6 || n[0] * Nt[0] + n[1] * Nt[1] < -0.6 });
    const fM = feat(ID.tankMandapam);
    // the tiles keep their block for the mandapam while the site leaves it out: the mandapam's closed core hides it
    const kept = !!fM?.ring && !dropped.has(fM.id);
    if (fM) done.add(fM.id);
    const R = fM?.ring ? orientedRect(fM.ring) : null;
    const c: V2 = R ? [R.cx, R.cz] : centroid(fT.ring);
    neerazhi(T, {
      x: c[0], z: c[1], face: R ? angleOf(R.v) : east, y0, size: 12.4, pavilion: 8.6, pillars: 4, core: kept ? 7.8 : undefined,
      roof: 6.9, finish: 'whitewash', tower: 5.4, towerWidth: 3.4, bands: ['lime', 'offwhite'],
    });
    notes.push('the Panchaganga tank and its central mandapam');
  }

  // ---- the halls of the outer prakaram: the big pillared hall, the Chokkeeswarar shrine, the rest
  const fH = feat(ID.hall);
  if (fH?.ring && dropped.has(fH.id)) {
    done.add(fH.id);
    pillaredHall(T, fH.ring, gy(fH), Math.max(4.6, fH.bh ?? 4.1));
  }
  const fC = feat(ID.chokkeeswarar);
  if (fC?.ring && dropped.has(fC.id)) {
    done.add(fC.id);
    const y0 = gy(fC), top = hall(T, fC.ring, { height: y0 + Math.max(5, fC.bh ?? 5.4), y0, wall: 'lime', roof: 'stone', parapet: 'kavi', parapetH: 0.55, trim: 'stone', stripes: () => true });
    const R = orientedRect(fC.ring);
    vimana(T, { x: R.cx, z: R.cz, face: east, y0, width: Math.min(5, R.wid * 0.5), height: top - y0 + 5.6, base: top - y0, tiers: 1, sikhara: 'round', corners: 'nandi', finish: 'whitewash', detail: 0 });
  }
  for (const f of tileDrops(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const y0 = gy(f), small = Math.abs(ringArea(f.ring)) < 60;
    hall(T, f.ring, { height: y0 + Math.max(3.6, f.bh ?? 5), y0, wall: 'lime', roof: small ? 'stone' : 'concrete', parapet: small ? 'plain' : 'kavi', parapetH: 0.5, trim: 'stone' });
  }
  notes.push('the outer halls on every dropped footprint');

  T.build(group);
  // every kalasam here is gilded (the stucco finish gives its gopurams dark ones)
  gild(kit, group);
  return {
    group,
    notes: `Built ${notes.join(', ')}. The inner temple, the East, South and North Tower rings, the three wall stretches, the tank and `
      + 'every dropped footprint are mapped (HR&CE: four 5-tier gopurams with 7 kalasams each); the gopuram heights, the west '
      + 'gopuram\'s place, the gold vimana\'s place and size, the flagstaff and the colours are illustrated from imagery and 2017 to 2026 photos.',
  };
}

// ------------------------------------------------------------------------------------------------ helpers

/** A big pillared hall on a mapped footprint: granite plinth, a grid of pillars under a flat granite roof with a
 *  kapota eave, open on every side (possibly the hundred-pillared mandapam of the outer prakaram). */
function pillaredHall(T: Temple, ring: V2[], y0: number, h: number) {
  const R = orientedRect(ring);
  const M = place(R.cx, R.cz, angleOf(R.v), y0);
  const L = R.len, W = R.wid, pl = 0.8, roofY = h - 0.55;
  T.box('granite', M, -L / 2, -1.5, -W / 2, L / 2, pl, W / 2);
  const nx = Math.max(3, Math.round(L / 2.6)), nz = Math.max(3, Math.round(W / 2.6));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = -L / 2 + 0.7 + (i * (L - 1.4)) / (nx - 1), z = -W / 2 + 0.7 + (j * (W - 1.4)) / (nz - 1);
    T.inst('pillar', M, x, pl, z, 0, 0.5, roofY - pl - 0.3, 0.5, 'granite');
  }
  T.box('darkGranite', M, -L / 2 + 0.3, roofY - 0.3, -W / 2 + 0.3, L / 2 - 0.3, roofY, W / 2 - 0.3, true);
  T.frustum('granite', M, 0, 0, roofY - 0.05, roofY + 0.3, L, W, L + 0.9, W + 0.9, false);
  T.box('stone', M, -L / 2 - 0.45, roofY + 0.3, -W / 2 - 0.45, L / 2 + 0.45, h, W / 2 + 0.45);
  for (let k = 0; k < 3; k++) T.box('lamp', M, -L / 2 + (L * (k + 0.5)) / 3 - 0.25, roofY - 0.45, -0.25, -L / 2 + (L * (k + 0.5)) / 3 + 0.25, roofY - 0.32, 0.25, true);
}
