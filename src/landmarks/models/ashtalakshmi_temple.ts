// Arulmigu Ashtalakshmi Temple, Besant Nagar (Elliot's Beach): Mahalakshmi with Mahavishnu and the eight Lakshmis.
//
// MAPPED (OpenStreetMap and satellite footprints, read from the record at build time):
//   the temple compound w29047216 (site ring, about 50 x 62 m, on the beach); every satellite footprint the tiles
//   drop for it, at its Google 2.5D or Microsoft height: o6d51ec89 (the east part of the Gayatri mandapam, which is
//   drawn here across its full width to the vimana), o5be19ced (the roofed court west of the vimana), o5bfce27c (the
//   north range), o0133aee2 (the east range, the newer mandapam towards the sea), o75d93b21 (the Dasavatara shrine
//   in the south-east), oa7cfd73d (the south-west shrines), obfd94338, od8e7dfce and o061aa61a.
// ILLUSTRATED:
//   the ashtanga vimana itself is not in any dataset: it stands in the 13.9 m gap between o5be19ced and the Gayatri
//   mandapam footprint (45 ft square per HR&CE), on the axis of that mandapam; satellite imagery (Bing, Esri) shows
//   it there as a stepped round-topped mass about 14 m across. Its storey heights, the sculpture, the colours and
//   the terrace figures follow photos; the shrine pavilions on each floor follow the HR&CE description; the flagstaff
//   position (in the Gayatri mandapam on the axis), the compound wall height and the heights of
//   the small shrines are estimates.
// FACTS USED (sources):
//   foundation 1974, consecrated 5 April 1976 (en.wikipedia.org/wiki/Ashtalakshmi_Temple,_Chennai); faces east to
//   the Bay of Bengal; ashtanga vimana 63 x 45 x 45 ft (height, width, length) on a 3.5 ft plinth, three floors:
//   Mahalakshmi with Mahavishnu facing east on the ground floor with Adi (south), Dhanya (west) and Dhairya (north)
//   Lakshmi; Gaja (east), Santhana (south), Vijaya (west) and Vidya (north) on the first floor; Dhana Lakshmi seated
//   facing east in the sikhara on the second floor; a 24-pillar Gayatri mandapam east of the temple and a newer
//   mandapam east of that; Dasavatara shrine in the south-east with ten figures facing north; Kamala Vinayagar and
//   Guruvayurappan in the south-west, Chakkarathazhwar west, Abhaya Anjaneyar north-west, Dhanvantari in the north-
//   west corner (HR&CE temple TM000066: towers.php, structure.php and shrines.php, tid=66). No rajagopuram
//   (indiancolumbusheritage.com 2018); the entrance arches on the east and north (veludharan.blogspot.com 2017) are
//   not drawn because their positions are not known. 32 gilded kalasams laid in 2012, a 5.5 ft gold kalasam on top (Wikipedia citing Deccan Chronicle, 2 June
//   2012). Colours and forms: slate blue-grey pilastered ground storey with a gilded red cornice, pastel upper
//   storeys (teal, pink, green, yellow) with kutas, shalas and rows of figures on the terraces (the churning of the
//   ocean on the first terrace), round multicoloured dome: HR&CE tower and structure photos, Wikimedia Commons
//   "Ashtalakshmi temple 2" (2013), "Ashtalakshmi Kovil - Temple of Eight Lakshmis" (2012).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import {
  type V2, Temple, balipitha, centroid, compass, covered, dhvajastambha, hall, insideRing, offsetRing, place, prakaram,
  slab, sub, vimana,
} from './_dravidian';
import { type Rect, clipToRing, planFrame, ringArea } from './_templeplan';

const ID = { gayatri: 'o6d51ec89-f1d8-4d', west: 'o5be19ced-f638-41', north: 'o5bfce27c-2919-40', dasavatara: 'o75d93b21-bbf5-4e', sw: 'oa7cfd73d-2ddb-4d', nw: 'o061aa61a-71a1-4d' };

/** the vimana's side (45 ft) and its height to the kalasam tip (63 ft) */
const SIDE = 13.7, HEIGHT = 19.2, PLINTH = 1.07;
/** the round sikhara (holding Dhana Lakshmi's shrine) relative to the kit's default: photos show it under half as wide as the storey below */
const DOME = 0.62;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 1976);
  let site = kit.ringLocal(lm);
  if (site.length < 3) site = [[-25, -28], [25, -31], [22, 31], [-24, 30]];
  const C = compass(kit, lm, site);
  const F = planFrame(centroid(site), C.east, C.north);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const feat = (id: string) => kit.feature(lm, id);
  const span = (r: V2[], fn: (p: V2) => number) => [Math.min(...r.map(fn)), Math.max(...r.map(fn))];
  const done = new Set<string>();

  slab(T, offsetRing(site, -0.45), -0.4, 0.15, 'sand');

  // ---- the axis: the Gayatri mandapam footprint fixes the north-south position, the west court the east-west one
  const fG = feat(ID.gayatri), fW = feat(ID.west);
  const gE = fG?.ring ? span(fG.ring, F.e) : [12.5, 20.5], gN = fG?.ring ? span(fG.ring, F.n) : [-5.9, 13.7];
  const wE = fW?.ring ? span(fW.ring, F.e)[1] : -4.1;
  const axisN = (gN[0] + gN[1]) / 2;
  const vimE = Math.min(wE + SIDE / 2 + 0.1, gE[0] - 3.0 - SIDE / 2);
  const vc = F.at(vimE, axisN);

  // ---- the ashtanga vimana
  ashtanga(T, vc, C.east);

  // ---- the Gayatri mandapam (24 pillars, red terrace) from the vimana's porch to the mapped east footprint
  const gay: Rect = [vimE + SIDE / 2 + 2.6, gN[0], gE[1], gN[1]];
  const gayRing = clipToRing(F.rect(gay), site, 0.3);
  const gTop = hall(T, gayRing, { height: fG?.bh ?? 6.8, y0: gy(fG), roof: 'terracotta', parapet: 'kavi', parapetH: 0.55, verandah: () => true, pillar: 'stone' });
  if (fG) done.add(fG.id);
  // the gilded flagstaff and balipitha on the axis inside the mandapam, rising through its terrace
  const pf = F.at(vimE + SIDE / 2 + 7.2, axisN), pb = F.at(vimE + SIDE / 2 + 5.2, axisN);
  dhvajastambha(T, { x: pf[0], z: pf[1], face: C.west, height: Math.max(12, gTop + 5), pedestal: 0.9 });
  balipitha(T, { x: pb[0], z: pb[1], face: C.west, size: 1.0, gilded: true });

  // ---- the shrines round the courtyard (HR&CE positions) on their footprints
  /** a small shrine on a mapped footprint: walls with kavi stripes and a one-storey vimana over its rear part */
  const shrineOn = (f: LocalFeature, face: number, sik: 'round' | 'shala', extra = 2.8) => {
    if (!f.ring) return;
    done.add(f.id);
    const ns = Math.abs(Math.cos(face - C.north)) > 0.7;
    const [a0, a1] = span(f.ring, F.e), [b0, b1] = span(f.ring, F.n);
    const across = ns ? a1 - a0 : b1 - b0, deep = ns ? b1 - b0 : a1 - a0;
    const wall = Math.max(3.2, (f.bh ?? 4.5) - 1.1);
    const top = hall(T, f.ring, { height: wall, y0: gy(f), roof: 'concrete', parapet: 'painted', parapetH: 0.35, stripes: () => true });
    const back = Math.max(0, (deep - across) / 2), c0 = F.at((a0 + a1) / 2, (b0 + b1) / 2), d = F.N, e = F.E;
    const dir: V2 = ns ? (Math.cos(face - C.north) > 0 ? [-d[0], -d[1]] : [d[0], d[1]]) : (Math.cos(face - C.east) > 0 ? [-e[0], -e[1]] : [e[0], e[1]]);
    const c: V2 = [c0[0] + dir[0] * back, c0[1] + dir[1] * back];
    const vw = Math.min(across, deep) * 0.86;
    vimana(T, { x: c[0], z: c[1], face, y0: gy(f), width: sik === 'shala' ? Math.min(across * 0.8, 6) : vw, depth: sik === 'shala' ? Math.min(deep * 0.6, 3.2) : vw, height: wall + extra, base: top - gy(f), tiers: 1, sikhara: sik, kalasams: 3, finish: 'pastel', detail: 0 });
  };
  // Dasavatara (south-east): ten figures in a row facing north, an oblong shrine with a wagon roof
  const fD = feat(ID.dasavatara);
  if (fD) shrineOn(fD, C.north, 'shala', 3.2);
  // Abhaya Anjaneyar and Dhanvantari (north-west), facing east
  const fNW = feat(ID.nw);
  if (fNW) shrineOn(fNW, C.east, 'round', 3.0);
  // Guruvayurappan and Kamala Vinayagar (south-west, facing east): two vimanas on the south-west range
  const fS = feat(ID.sw);
  if (fS?.ring) {
    done.add(fS.id);
    const [a0, a1] = span(fS.ring, F.e), [b0, b1] = span(fS.ring, F.n);
    const top = hall(T, fS.ring, { height: fS.bh ?? 5, y0: gy(fS), roof: 'terracotta', parapet: 'kavi', parapetH: 0.5, verandah: (_a, _b, n) => n[0] * F.N[0] + n[1] * F.N[1] > 0.7 });
    const p1 = F.at(a0 + (a1 - a0) * 0.3, (b0 + b1) / 2), p2 = F.at(a0 + (a1 - a0) * 0.74, (b0 + b1) / 2);
    vimana(T, { x: p1[0], z: p1[1], face: C.east, y0: gy(fS), width: 3.6, depth: 2.6, height: top - gy(fS) + 3.8, base: top - gy(fS), tiers: 1, sikhara: 'shala', kalasams: 3, finish: 'pastel', detail: 0 });
    vimana(T, { x: p2[0], z: p2[1], face: C.east, y0: gy(fS), width: 2.8, height: top - gy(fS) + 3.3, base: top - gy(fS), tiers: 1, sikhara: 'round', finish: 'pastel', detail: 0 });
  }

  // ---- every other footprint the tiles drop: the ranges round the compound (red-oxide terraces)
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const big = ringArea(f.ring) > 120;
    hall(T, f.ring, {
      height: Math.max(f.bh ?? 4.5, 3.4), y0: gy(f), roof: big ? 'terracotta' : 'concrete', parapet: big ? 'kavi' : 'painted', parapetH: big ? 0.55 : 0.4,
      verandah: big ? (a, b, n) => { const m = centroid(site), dx = m[0] - (a[0] + b[0]) / 2, dz = m[1] - (a[1] + b[1]) / 2, l = Math.hypot(dx, dz) || 1; return (n[0] * dx + n[1] * dz) / l > 0.5; } : undefined,
    });
  }

  // ---- compound wall with kavi stripes; where a mapped range stands on the outline its own walls are the boundary
  const ranges = covered(kit, lm).filter((f) => f.ring && ringArea(f.ring) > 40).map((f) => f.ring!);
  prakaram(T, site, { height: 3.6, lamps: 14, skip: (p) => ranges.some((r) => insideRing(p, offsetRing(r, 0.8))) });

  T.build(group);
  return {
    group,
    notes: 'Compound outline and its satellite footprints (at their 2.5D heights) are mapped; the ashtanga vimana is not in any '
      + 'dataset and stands in the gap the footprints leave for it, at the HR&CE size (63 ft high on a 45 ft square). Its three '
      + 'floors of Lakshmi shrines, colours, figures and the flagstaff follow HR&CE descriptions and photos and are illustrated.',
  };
}

/**
 * The ashtanga vimana: a 3.5 ft plinth, the slate-grey pilastered ground storey (Mahalakshmi with Vishnu facing east
 * behind a pillared porch, Adi, Dhanya and Dhairya Lakshmi in shrines on the other three faces), the first terrace
 * lined with figures (the churning of the ocean on the east), the first-floor storey with a shrine pavilion on each
 * face (Gaja, Santhana, Vijaya, Vidya), the second floor with Dhana Lakshmi facing east, the round dome and kalasam.
 */
function ashtanga(T: Temple, c: V2, east: number) {
  const M = place(c[0], c[1], east, 0);
  const S = SIDE, h = S / 2, P = PLINTH;
  const glow = T.glow(0.32);
  // plinth with mouldings and steps on the east
  T.box('granite', M, -h - 0.3, -1.5, -h - 0.3, h + 0.3, P * 0.55, h + 0.3);
  T.box('darkGranite', M, -h - 0.12, P * 0.55, -h - 0.12, h + 0.12, P * 0.75, h + 0.12);
  T.box('granite', M, -h - 0.22, P * 0.75, -h - 0.22, h + 0.22, P, h + 0.22);
  for (let k = 0; k < 3; k++) T.box('granite', M, -1.6, -1.5, h + 0.3 + k * 0.4, 1.6, P * (1 - (k + 1) / 4), h + 0.3 + (k + 1) * 0.4);
  // ground storey: slate blue-grey walls with pilasters and niches, a gilded cornice band
  const g0 = P, g1 = P + 5.2, w = S - 1.2;
  T.box('boxGrey', M, -w / 2, g0, -w / 2, w / 2, g1, w / 2);
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const Mf = sub(M, 0, 0, 0, turn), n = 9;
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + (i * w) / n;
      T.box('steel', Mf, x - 0.2, g0, w / 2, x + 0.2, g1 - 0.3, w / 2 + 0.16);
      if (i < n && i % 2 === 1) {
        const xm = x + w / (2 * n);
        T.quad('darkSteel', Mf, [xm - 0.3, g0 + 1.2, w / 2 + 0.02], [xm + 0.3, g0 + 1.2, w / 2 + 0.02], [xm + 0.3, g0 + 3.4, w / 2 + 0.02], [xm - 0.3, g0 + 3.4, w / 2 + 0.02], [0, 0, 1]);
        T.inst('figure', Mf, xm, g0 + 1.25, w / 2 + 0.12, 0, 0.5, 1.5, 0.3, T.pick(['gold', 'paintOrange', 'paintPink'] as MatName[]));
      }
    }
    // a shrine door in the middle of each face (main sanctum on the east, Adi / Dhanya / Dhairya on the others)
    T.box('darkGranite', Mf, -1.0, g0, w / 2 - 0.05, 1.0, g0 + 3.0, w / 2 + 0.22);
    T.quad('black', Mf, [-0.75, g0 + 0.1, w / 2 + 0.23], [0.75, g0 + 0.1, w / 2 + 0.23], [0.75, g0 + 2.75, w / 2 + 0.23], [-0.75, g0 + 2.75, w / 2 + 0.23], [0, 0, 1]);
  }
  T.frustum('paintYellow', M, 0, 0, g1 - 0.3, g1 + 0.25, w + 0.3, w + 0.3, w + 1.0, w + 1.0, false);
  T.box('paintMaroon', M, -w / 2 - 0.5, g1 + 0.25, -w / 2 - 0.5, w / 2 + 0.5, g1 + 0.42, w / 2 + 0.5);
  T.box('gold', M, -w / 2 - 0.52, g1 + 0.42, -w / 2 - 0.52, w / 2 + 0.52, g1 + 0.55, w / 2 + 0.52);
  // the pillared porch before the main sanctum (east), roofed at the first terrace
  const pd = 2.6;
  for (const x of [-1.9, -0.65, 0.65, 1.9]) T.inst('pillar', M, x, P, h + pd - 0.3, 0, 0.42, g1 - P - 0.35, 0.42, 'darkSteel');
  T.box('boxGrey', M, -2.4, g1 - 0.35, h - 0.6, 2.4, g1 + 0.25, h + pd + 0.1);
  T.box('paintYellow', M, -2.5, g1 + 0.25, h - 0.6, 2.5, g1 + 0.45, h + pd + 0.2);
  // first terrace: parapet with a row of figures all round (seated sages, devas and asuras on the rope)
  const t1 = g1 + 0.55, tw = w + 1.0;
  terraceFigures(T, M, t1, tw, true);
  // first and second floors, the griva and the round dome: the kit's vimana standing on the terrace
  vimana(T, { x: c[0], z: c[1], face: east, width: w - 1.4, height: HEIGHT, base: t1, tiers: 2, sikhara: 'round', finish: 'pastel', detail: 2, corners: 'none', kalasams: 1, dome: DOME });
  // the shrine fronts on each face of the first floor (Gaja east, Santhana south, Vijaya west, Vidya north) and
  // Dhana Lakshmi's on the east face of the second floor; the hara's shala above each is its roof
  const kalH = Math.min(1.6, Math.max(0.45, (HEIGHT - t1) * 0.09)), rem = HEIGHT - t1 - kalH, th = (rem - rem * 0.34 * DOME - rem * 0.11 * DOME) / 2;
  const s1 = (w - 1.4) * 0.9, s2 = (w - 1.4) * 0.6 * 0.9;
  T.glow(0.45);
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) shrineFront(T, sub(M, 0, 0, 0, turn), t1, s1, th);
  shrineFront(T, M, t1 + th, s2, th);
  T.glow(glow);
}

/** A shrine front projecting from the face (+z) of a storey of side s in frame M: a door between two guardian
 *  figures, a cornice, the frame lit at night. y = floor of the storey, th = storey height. */
function shrineFront(T: Temple, M: THREE.Matrix4, y: number, s: number, th: number) {
  const pw = Math.min(3.2, s * 0.36), z0 = s / 2 - 0.3, z1 = s / 2 + 0.55, top = y + th * 0.7;
  T.box('paintCyan', M, -pw / 2, y, z0, pw / 2, top - 0.2, z1);
  T.box('paintPink', M, -pw / 2 - 0.12, top - 0.2, z0, pw / 2 + 0.12, top + 0.05, z1 + 0.12);
  T.quad('black', M, [-0.45, y + 0.1, z1 + 0.02], [0.45, y + 0.1, z1 + 0.02], [0.45, y + th * 0.5, z1 + 0.02], [-0.45, y + th * 0.5, z1 + 0.02], [0, 0, 1]);
  T.box('lamp', M, -0.55, y + th * 0.5, z1 + 0.01, 0.55, y + th * 0.5 + 0.08, z1 + 0.06);
  for (const xs of [-1, 1]) T.inst('figure', M, xs * (pw / 2 - 0.3), y, z1 + 0.12, 0, 0.5, th * 0.5, 0.32, xs > 0 ? 'paintGreen' : 'paintBlue');
}

/** Figures along the four edges of the first terrace: a parapet, seated sages, standing figures at the corners and
 *  on the east the devas and asuras hauling the serpent rope round the churning pot. */
function terraceFigures(T: Temple, M: THREE.Matrix4, y: number, tw: number, rope: boolean) {
  const h = tw / 2;
  T.frustum('lime', M, 0, 0, y, y + 0.35, tw, tw, tw, tw, false);
  const robes: MatName[] = ['paintOrange', 'paintOrange', 'red', 'paintYellow', 'paintPink'];
  for (const turn of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    const Mf = sub(M, 0, 0, 0, turn), east = turn === 0;
    const n = 11;
    for (let i = 0; i < n; i++) {
      const x = -h + 0.9 + (i * (tw - 1.8)) / (n - 1);
      if (Math.abs(x) < 1.9) continue;
      if (east && rope) T.inst('figure', Mf, x, y + 0.35, h - 0.35, x > 0 ? -1.2 : 1.2, 0.42, 1.25, 0.3, i % 2 ? 'paintGreen' : 'paintBlue');
      else T.inst('figure', Mf, x, y + 0.35, h - 0.35, 0, 0.5, 0.75, 0.42, T.pick(robes));
    }
    for (const xs of [-1, 1]) T.inst('figure', Mf, xs * (h - 0.3), y + 0.35, h - 0.3, 0, 0.55, 1.9, 0.38, T.pick(['paintGreen', 'paintBlue', 'paintPink'] as MatName[]));
    if (east && rope) {
      // the serpent rope and the churning pot (Mandara) in the middle
      T.segment('paintGreen', Mf, [-h + 0.6, y + 1.05, h - 0.1], [h - 0.6, y + 1.05, h - 0.1], 0.14);
      T.box('white', Mf, -0.45, y + 0.35, h - 0.6, 0.45, y + 1.6, h + 0.1);
      T.inst('kalasam', Mf, 0, y + 1.6, h - 0.25, 0, 0.9, 1.0, 0.9, 'white');
    }
  }
}
