// Government Stanley Medical College and Hospital, Old Washermanpet: the hospital grew from the Monegar Choultry, a relief
// house of about 1780 to 1782, merged with the Native Infirmary on 1 November 1809; the Royapuram Medical School opened in
// 1903 in the East India Company's old bullet factory and became Stanley Medical College (after Governor Sir George
// Frederick Stanley) on 2 July 1938; the college's building was completed in 1940, with a wartime bunker under its ground
// floor. Most of the old hospital buildings have been replaced by newer blocks; the eight-storey surgical block dates from
// 1984 and the Institute of Diabetology opened in November 2018.
//
// MAPPED (read from the record at build time): the site, the union of the hospital w28345285, the south part w47416302
// and the college area w28345287, and every building and satellite footprint whose centre lies in any part, each on its own
// footprint at its Google 2.5D height (2023) or OSM levels: among them the college's administrative block w669970050
// (10.3 m), the large new block w669970055 (28.7 m), the tall block w669970052 (35 m, taken to be the 1984 surgical block),
// w1238539415 (32.1 m), the Institute of Diabetology w1155133563 (three levels), the old pavilion wards with their red
// terrace roofs, and the Jeeva Samadhi shrine w1090950106 where it lies in the site. The service road w1190381577 (a road
// feature) sets where the hospital gateway stands, where it crosses the main part's outline.
// FROM PHOTOGRAPHS (Wikimedia Commons "Stanley medical college Chennai 01 to 03", August 2019): the administrative block is
// Art Deco, two storeys washed pale ochre with maroon plinth and copings; over its entrance a stepped tower in three tiers
// with maroon copings and a winged medallion with a staff and serpent at the top (drawn here as plain shapes, no emblem
// detail); a flat-roofed porch on four round columns painted blue with STANLEY MEDICAL COLLEGE in black capitals on its
// fascia; a large black relief of a seated Aesculapius with his serpent staff on the wing to the left of the porch; and a
// quatrefoil fountain painted blue and white in front, with a bowl on a stem of dolphins.
// FROM IMAGERY (Esri): the round fountain in the narrow court between w669970050 and w669970049 fixes which face is the
// front (the long face of w669970050 that looks at w669970049, the fountain at its middle).
// ILLUSTRATED: every other facade (cream and ochre washes, maroon plinths and bands, concrete sunshades, the new blocks in
// white with grey bands), storey counts from heights, the roof forms (red terraces on the old wards and the ribbed roof of
// w669970055 from imagery), the tower's proportions (about 16.5 m, from the photograph), the hospital gateway and the
// wording of its name board (the institution's official name; no photograph of the gate was found), and the compound walls.
// Sources: stanleymedicalcollege.ac.in (history pages); Stanley Alumni Association (1938, 1940, the bunker); indianetzone
// "Stanley Medical College" (1984 surgical block); DT Next 15 November 2018 (Institute of Diabetology); Wikimedia Commons;
// OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, ringArea, ringEdges, seat, warm } from './_campus';
import { groundKit, shrine, yawFacing } from './_univ';
import { HospitalNight, columnUnit, frontWall, inSite, roadEntry, siteRings, ward } from './_hospital';
import { inside } from './_airport';

const ID = {
  NEW: 'w669970055', SURGICAL: 'w669970052', TOWER: 'w1238539415', DIAB: 'w1155133563', SHRINE: 'w1090950106',
  ADMIN: 'w669970050', COURT: 'w669970049', ROAD: 'w1190381577',
};
/** the fallback for the gateway, used only if the road feature w1190381577 is missing: where it crossed the main part's
 * outline in the record of 12 November 2026 (model frame) */
const GATE: V2 = [15.5, 102.9];
const NAME_TA = 'அரசு ஸ்டான்லி மருத்துவக் கல்லூரி மருத்துவமனை';
const NAME_EN = 'GOVT. STANLEY MEDICAL COLLEGE HOSPITAL';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = lm.grid ? kit0 : groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1938);
  const M = C.M;
  const night = new HospitalNight(kit0);
  const sites = siteRings(kit, lm);
  const notes: string[] = [];
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && inSite(sites, f.ring!));
  const done = new Set<string>();
  let n = 0, old = 0;

  for (const f of blds) {
    if (done.has(f.id)) continue;
    done.add(f.id);
    const r = f.ring!, h = hOf(f, 6), A = ringArea(r), k = hash(f.id);
    n++;
    if (f.id === ID.NEW) { newBlock(C, r, h); continue; }
    if (f.id === ID.ADMIN) {
      const court = kit.feature(lm, ID.COURT)?.ring;
      adminBlock(C, group, r, h, court && court.length >= 3 ? centreOf(court) : null);
      continue;
    }
    if (f.id === ID.SURGICAL || f.id === ID.TOWER) {
      ward(C, r, h, { wall: 'offwhite', trim: 'white', shade: 'concrete', plinth: 'paintMaroon', glass: 'darkGlass', floor: 4.0, bay: 3.3, lit: 0.7, coolShare: 0.6 });
      continue;
    }
    if (f.id === ID.DIAB) {
      ward(C, r, h, { wall: 'cream', trim: 'white', shade: 'white', plinth: 'paintMaroon', glass: 'glassBlue', floor: 4.2, bay: 3.2, lit: 0.62 });
      continue;
    }
    if (h >= 18 && A > 700) {
      ward(C, r, h, { wall: 'white', trim: 'concrete', shade: 'concrete', plinth: 'paintMaroon', floor: 4.0, bay: 3.4, lit: 0.68 });
    } else if (h < 13 && A > 280 && f.k === 'building') {
      // the older pavilion wards: ochre or cream washes, maroon plinths and bands, red terrace roofs, long verandah windows
      const wall: MKey = (['cream', 'sand', 'cream', 'pinkWash'] as MKey[])[k % 4];
      ward(C, r, h, { wall, trim: 'paintMaroon', shade: 'offwhite', plinth: 'paintMaroon', roof: (k >> 3) & 1 ? 'brick' : 'bronze', floor: 4.2, bay: 3.0, win: 0.62, lit: 0.66, stair: false });
      old++;
    } else {
      ward(C, r, h, { wall: k & 1 ? 'cream' : 'offwhite', trim: 'white', shade: 'white', plinth: 'paintMaroon', roof: h < 6 && A > 60 && k % 3 === 0 ? 'roofBlue' : 'concrete', floor: 3.7, lit: 0.55 });
    }
  }

  // ================================================================ the Jeeva Samadhi shrine
  const sh = kit.feature(lm, ID.SHRINE);
  if (sh?.ring && inSite(sites, sh.ring)) {
    const c = centreOf(sh.ring), e = ringEdges(sh.ring, 1).sort((a, b) => b.len - a.len)[0];
    shrine(M, c, seat(M, sh.ring).y, e ? -Math.atan2(e.n[1], e.n[0]) : 0, 0.8);
  }

  // ================================================================ the gateway and the name board on the street between the parts
  const main = sites.reduce((a, b) => (ringArea(b) > ringArea(a) ? b : a), sites[0] ?? []);
  if (main.length >= 3) {
    // the gateway where the mapped service road crosses the main part's outline (the old position only if it is missing)
    let gp: V2 | null = null;
    const re = roadEntry(kit, lm, [main], [ID.ROAD]);
    if (re) { gp = [re.p[0] - re.n[0] * 0.3, re.p[1] - re.n[1] * 0.3]; gateway(C, group, gp, re.n); }
    else {
      notes.push('Road w1190381577 not in the record: the gateway is placed at its old position.');
      let best: Edge | null = null, bd = Infinity;
      for (const e of ringEdges(main, 4)) {
        const u = Math.max(0, Math.min(e.len, (GATE[0] - e.a[0]) * e.t[0] + (GATE[1] - e.a[1]) * e.t[1]));
        const q = at(e, u), d = Math.hypot(q[0] - GATE[0], q[1] - GATE[1]);
        if (d < bd) { bd = d; best = e; }
      }
      if (best && bd < 25) {
        const u = Math.max(8, Math.min(best.len - 8, (GATE[0] - best.a[0]) * best.t[0] + (GATE[1] - best.a[1]) * best.t[1]));
        gp = at(best, u, -0.3);
        gateway(C, group, gp, best.n);
      }
    }
    // the compound walls: railings along the street between the parts, plain walls elsewhere
    for (const s of sites) {
      const other = sites.filter((x) => x !== s);
      frontWall(C, s, {
        front: (e) => other.some((o) => o.some((p) => Math.hypot(p[0] - at(e, e.len / 2)[0], p[1] - at(e, e.len / 2)[1]) < 70)),
        gaps: gp ? [[gp, 7.5]] : [],
        mat: 'cream', cop: 'paintMaroon', railMat: 'paintGreen', low: 0.9, rail: 1.3, high: 2.4,
      });
    }
  }

  C.build(group);
  night.adopt(group);
  notes.unshift(`Government Stanley Medical College and Hospital: the college's Art Deco administrative block of 1938 to 1940 with its `
    + `stepped tower, porch, Aesculapius relief and fountain (from photographs), and ${n - 1} other buildings on their mapped footprints across `
    + `the three parts of the site at their 2.5D or OSM heights: the large new block with its ribbed roof, the tall 1984 surgical block, `
    + `${old} older pavilion wards in ochre and cream with red terrace roofs, the Jeeva Samadhi shrine, and a name gateway where the mapped `
    + `service road enters; other facades, colours and the gateway are illustrated.`);
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); night.animate(t, k); } };
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/**
 * The college's administrative block (1938 to 1940), Art Deco: two storeys washed pale ochre with a maroon plinth and
 * coping; over the entrance a stepped tower in three tiers, each with a maroon coping, slit windows up its middle and a
 * winged medallion with a staff at the top (plain shapes) and a flagpole; a flat-roofed porch on four round columns painted
 * blue with the college's name in black on its fascia; the black relief of a seated Aesculapius with his staff on the wing
 * to the left of the porch; and the quatrefoil fountain, blue and white, in front. The front is the long face that looks at
 * the court building (towards `court`), where imagery shows the fountain.
 */
function adminBlock(C: Campus, group: THREE.Group, r: V2[], h: number, court: V2 | null) {
  const M = C.M;
  const res = ward(C, r, h, { wall: 'sand', trim: 'paintMaroon', shade: 'cream', plinth: 'paintMaroon', roof: 'concrete', floor: 4.5, bay: 3.6, win: 0.42, lit: 0.45, tanks: false, stair: false });
  const cands = ringEdges(r, 25);
  if (!cands.length) return;
  const look = (e: Edge) => {
    if (!court) return e.len;
    const m = at(e, e.len / 2), dx = court[0] - m[0], dz = court[1] - m[1], d = Math.hypot(dx, dz) || 1;
    return (e.n[0] * dx + e.n[1] * dz) / d;
  };
  const e = cands.slice().sort((a, b) => look(b) - look(a))[0];
  const y0 = res.y0, roof = res.top, um = e.len / 2, yaw = -Math.atan2(e.t[1], e.t[0]);
  // pilaster strips up the front, Art Deco verticals between the window bays
  for (let u = 3.6; u < e.len - 2; u += 7.2) if (Math.abs(u - um) > 7) M.wallBox('cream', e, u - 0.35, u + 0.35, y0 + 0.55, roof - 0.4, 0.18);
  // ---------------------------------------------------------------- the stepped tower
  const tiers: [number, number, number][] = [[12.5, roof + 2.2, 7.0], [9.0, roof + 4.2, 6.0], [5.2, roof + 6.2, 5.0]];
  for (const [w, top, d] of tiers) {
    const c = at(e, um, 0.3 - d / 2);
    M.G.box('sand', c[0], (y0 - 0.5 + top) / 2, c[1], w, top - y0 + 0.5, d, yaw);
    // a thin maroon coping round the tier's edge, the flat top inside it in concrete
    M.G.box('paintMaroon', c[0], top + 0.12, c[1], w + 0.3, 0.24, d + 0.3, yaw);
    M.G.box('concrete', c[0], top + 0.25, c[1], w - 0.25, 0.04, d - 0.25, yaw);
  }
  const slit = M.unit('proud', warm('darkGlass')), slitD = M.unit('proud', 'darkGlass');
  for (const du of [-1.3, 0, 1.3]) {
    const q = at(e, um + du, 0.3);
    M.onWall(du === 0 ? slit : slitD, q[0], roof - 1.0, q[1], e.n, 0.55, 5.6, 0.04);
  }
  // the winged medallion with its staff near the top of the middle tier (plain shapes, no emblem detail)
  const my = roof + 4.6, mc = at(e, um, 0.36);
  const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(e.t[0], 0, e.t[1]), new THREE.Vector3(0, 1, 0), new THREE.Vector3(e.n[0], 0, e.n[1]));
  const disc = new THREE.CircleGeometry(0.95, 16);
  M.G.add('black', disc, basis.clone().setPosition(mc[0], my, mc[1]));
  disc.dispose();
  for (const sd of [-1, 1]) {
    const wing = new THREE.Shape([new THREE.Vector2(0.2 * sd, 0.85), new THREE.Vector2(2.2 * sd, 1.55), new THREE.Vector2(1.9 * sd, 1.05), new THREE.Vector2(0.25 * sd, 0.55)]);
    const g = new THREE.ShapeGeometry(wing, 1);
    M.G.add('black', g, basis.clone().setPosition(mc[0] + e.n[0] * 0.01, my, mc[1] + e.n[1] * 0.01));
    g.dispose();
  }
  const staff = M.unit('proud', 'black');
  M.onWall(staff, mc[0], my - 1.3, mc[1], e.n, 0.14, 3.2, 0.06);
  const fp = at(e, um, 0.3 - 2.5);
  M.G.post('steel', fp[0], fp[1], roof + 6.5, roof + 11.0, 0.06, 0.04, 6);
  // ---------------------------------------------------------------- the porch
  const pw = 10.4, pd = 5.6, ph = 4.7;
  const pc = at(e, um, pd / 2);
  M.G.box('cream', pc[0], y0 + ph + 0.25, pc[1], pw + 0.5, 0.5, pd + 0.2, yaw);
  const fz = at(e, um, pd - 0.25);
  M.G.box('cream', fz[0], y0 + ph - 0.25, fz[1], pw + 0.5, 1.5, 0.5, yaw);
  M.G.box('paintMaroon', fz[0], y0 + ph + 0.55, fz[1], pw + 0.7, 0.18, 0.7, yaw);
  // the parapet over the porch with its pierced panels
  for (const du of [-pw / 2 + 0.2, pw / 2 - 0.2]) { const q = at(e, um + du, pd / 2); M.G.box('cream', q[0], y0 + ph + 0.95, q[1], 0.4, 0.9, pd, yaw); }
  M.G.box('cream', fz[0], y0 + ph + 0.95, fz[1], pw + 0.4, 0.9, 0.3, yaw);
  M.G.box('paintMaroon', fz[0], y0 + ph + 1.45, fz[1], pw + 0.55, 0.12, 0.45, yaw);
  const pan = M.unit('proud', 'darkConcrete');
  for (const du of [-3.2, 0, 3.2]) { const q = at(e, um + du, pd + 0.0); M.onWall(pan, q[0], y0 + ph + 0.75, q[1], e.n, 1.6, 0.45, 0.03); }
  // four round columns painted blue, with white bases and capitals
  const col = columnUnit(M, 'paintBlue'), blk = M.unit('box', 'white');
  for (const du of [-4.4, -1.6, 1.6, 4.4]) {
    const q = at(e, um + du, pd - 0.7);
    M.put(blk, q[0], y0 - 0.1, q[1], yaw, 0.85, 0.5, 0.85);
    M.put(col, q[0], y0 + 0.4, q[1], 0, 0.62, ph - 1.4, 0.62);
    M.put(blk, q[0], y0 + ph - 1.05, q[1], yaw, 0.8, 0.3, 0.8);
  }
  M.wallQuad('darkGlass', e, um - 2.2, um + 2.2, y0 + 0.2, y0 + 3.4, 0.33);
  const lamp = M.unit('box', 'lamp');
  for (const du of [-2.5, 2.5]) { const q = at(e, um + du, pd / 2); M.put(lamp, q[0], y0 + ph - 0.15, q[1], yaw, 0.6, 0.12, 0.6); }
  const name = C.kit.textPanel('STANLEY MEDICAL COLLEGE', { height: 0.62, color: '#1c1c1c', bg: null, glow: 0.35, font: '"Times New Roman", Georgia, serif', weight: 'normal' });
  const nw = (name.geometry as THREE.PlaneGeometry).parameters.width;
  if (nw > pw - 1.2) name.scale.setScalar((pw - 1.2) / nw);
  const np = at(e, um, pd + 0.02);
  name.position.set(np[0], y0 + ph - 0.25, np[1]);
  name.rotation.y = yawFacing(e.n);
  group.add(name);
  // ---------------------------------------------------------------- the relief of Aesculapius, on the wing left of the porch
  const left: V2 = [-e.n[1], e.n[0]], side = left[0] * e.t[0] + left[1] * e.t[1] >= 0 ? 1 : -1;
  const ru = um + side * 9.5;
  if (ru > 2 && ru < e.len - 2) {
    const k = M.unit('proud', 'black'), q = at(e, ru, 0.02);
    M.onWall(k, q[0], y0 + 2.4, q[1], e.n, 1.9, 1.5, 0.35);
    M.onWall(k, q[0], y0 + 3.9, q[1], e.n, 1.2, 1.9, 0.42);
    M.onWall(k, q[0], y0 + 3.9, q[1], e.n, 1.6, 0.7, 0.55);
    const hq = at(e, ru, 0.32);
    M.G.add('black', new THREE.IcosahedronGeometry(0.33, 0).translate(hq[0], y0 + 6.1, hq[1]));
    const sq = at(e, ru + side * 0.95, 0.08);
    M.onWall(k, sq[0], y0 + 3.4, sq[1], e.n, 0.1, 3.0, 0.12);
  }
  // ---------------------------------------------------------------- the quatrefoil fountain
  const fc = at(e, um, pd + 3.4), g = M.g(fc[0], fc[1]);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const p: V2 = [fc[0] + (e.t[0] * a + e.n[0] * b) * 1.25, fc[1] + (e.t[1] * a + e.n[1] * b) * 1.25];
    M.G.post('paintBlue', p[0], p[1], g - 0.3, g + 0.55, 1.45, 1.45, 12);
    M.G.post('white', p[0], p[1], g + 0.55, g + 0.68, 1.55, 1.55, 12, true);
  }
  M.G.post('white', fc[0], fc[1], g + 0.5, g + 1.45, 0.32, 0.4, 8);
  const dol = M.unit('box', 'white');
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4; M.put(dol, fc[0] + Math.cos(a) * 0.45, g + 0.55, fc[1] + Math.sin(a) * 0.45, -a, 0.4, 0.6, 0.25); }
  M.G.post('paintBlue', fc[0], fc[1], g + 1.45, g + 1.85, 0.75, 1.05, 12);
  M.G.post('white', fc[0], fc[1], g + 1.85, g + 2.1, 0.08, 0.12, 6);
}

/**
 * The large new block (w669970055): white walls with grey sunshade bands and long windows, a glazed entrance, and the
 * roof seen in imagery: rows of low white ribs (the roof sheets over the plant and the terrace) along its length.
 */
function newBlock(C: Campus, r: V2[], h: number) {
  const M = C.M;
  const res = ward(C, r, h, { wall: 'white', trim: 'concrete', shade: 'concrete', plinth: 'darkConcrete', glass: 'darkGlass', floor: 4.1, bay: 3.2, win: 0.7, lit: 0.72, coolShare: 0.65, tanks: false, stair: false });
  const A = axes(r), top = res.top - 0.9;
  const ribs = Math.max(2, Math.round((A.v1 - A.v0) / 16));
  for (let i = 0; i < ribs; i++) {
    const v = A.v0 + ((i + 0.5) * (A.v1 - A.v0)) / ribs;
    const a = A.P(A.u0 + 6, v), b = A.P(A.u1 - 6, v);
    if (!inside(a, r) || !inside(b, r)) continue;
    M.G.beam('white', [a[0], top + 1.1, a[1]], [b[0], top + 1.1, b[1]], 5.5, 2.2);
    M.G.beam('concrete', [a[0], top + 2.3, a[1]], [b[0], top + 2.3, b[1]], 1.2, 0.3);
  }
  // the glazed entrance on the longest edge, with a canopy
  const e = ringEdges(r, 10).sort((p, q) => q.len - p.len)[0];
  if (e) {
    M.wallQuad('glass@0.5', e, e.len / 2 - 7, e.len / 2 + 7, res.y0 + 0.2, res.y0 + 4.6, 0.12);
    M.wallBox('white', e, e.len / 2 - 9, e.len / 2 + 9, res.y0 + 4.7, res.y0 + 5.3, 5.0);
  }
}

/**
 * The gateway: two cream piers with maroon bands and white caps carrying a beam with the hospital's name in Tamil and
 * English (white letters on maroon), lamps on the piers, side wickets and the gates standing open.
 */
function gateway(C: Campus, group: THREE.Group, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]);
  const span = 9.0, ph = 6.2;
  const Q = (u: number, v = 0): V2 => [p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v];
  for (const s of [-1, 1]) {
    const q = Q(s * (span / 2 + 0.7));
    M.G.box('stone', q[0], g - 0.2, q[1], 1.8, 0.8, 1.8, yaw);
    M.G.box('cream', q[0], g + ph / 2, q[1], 1.4, ph, 1.4, yaw);
    M.G.box('paintMaroon', q[0], g + 1.2, q[1], 1.46, 0.35, 1.46, yaw);
    M.G.box('white', q[0], g + ph + 1.9, q[1], 1.7, 0.35, 1.7, yaw);
    const w = Q(s * (span / 2 + 3.4));
    M.G.box('cream', w[0], g + 1.4, w[1], 0.7, 2.8, 0.7, yaw);
    const a = Q(s * (span / 2), -0.3), b = Q(s * (span / 2 - 0.3), -4.4);
    M.G.quad('paintGreen', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.2, b[1]], [a[0], g + 2.2, a[1]], [t[0] * s, 0, t[1] * s], true);
    const lamp = M.unit('box', 'lamp');
    const lq = Q(s * (span / 2 + 0.7), 0.75);
    M.put(lamp, lq[0], g + 3.6, lq[1], yaw, 0.3, 0.45, 0.3);
  }
  // the name beam
  M.G.box('paintMaroon', p[0], g + ph + 0.85, p[1], span + 3.2, 2.1, 0.7, yaw);
  M.G.box('white', p[0], g + ph - 0.25, p[1], span + 3.4, 0.2, 0.8, yaw);
  for (const sd of [1, -1]) {
    const nn: V2 = [n[0] * sd, n[1] * sd];
    for (const [text, y, h, font] of [[NAME_TA, g + ph + 1.35, 0.72, undefined], [NAME_EN, g + ph + 0.4, 0.55, 'Arial, Helvetica, sans-serif']] as [string, number, number, string | undefined][]) {
      const m = C.kit.textPanel(text, { height: h, color: '#ffffff', bg: null, glow: 0.6, font });
      const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
      if (w > span + 2.6) m.scale.setScalar((span + 2.6) / w);
      m.position.set(p[0] + nn[0] * 0.37, y, p[1] + nn[1] * 0.37);
      m.rotation.y = yawFacing(nn);
      group.add(m);
    }
  }
}

export type { V2, V3 };
