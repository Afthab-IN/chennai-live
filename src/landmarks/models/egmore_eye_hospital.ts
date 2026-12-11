// Regional Institute of Ophthalmology and Government Ophthalmic Hospital, Egmore (the Egmore Eye Hospital): founded in July
// 1819 by Dr Robert Richardson as the Madras Eye Infirmary, modelled on Moorfields in London and among the oldest eye
// hospitals in the world; it moved to Egmore in 1820 and to this site on Marshalls Road in 1884, when it opened as three
// separate blocks with an outpatient dispensary. Lt Col R. H. Elliot (superintendent 1904 to 1913) built the Lawley ward,
// a red-brick colonial building now the female general ward, declared a heritage building in 2007. The Elliot School of
// Ophthalmology opened in 1919 and the Elliot museum in 1921; the hospital became a Regional Institute in 1985 and marked
// its bicentenary in 2019, for which the six-storey Bicentenary Block is named.
//
// MAPPED (read from the record at build time): the site w29116157 and every building and satellite footprint whose centre
// lies in it, each on its own footprint at its Google 2.5D height (2023) or OSM levels: the Bicentenary Block w1107911295
// (six levels, 29.8 m), the pavilion-plan ward block w218189448 (four wings round a hub, 11 m), the single-storey ward
// w368743580 in the middle of the campus, and the smaller blocks and sheds.
// The drive w1125338362 (a road feature) sets where the gateway stands, where it crosses the outline from Rukmani
// Lakshmipathi (Marshalls) Road.
// FROM IMAGERY (Esri): pitched tiled roofs on the wings of w218189448, a pale sheet roof on w368743580, the Bicentenary
// Block's brown terrace with a white rooftop structure and banded white facades.
// ILLUSTRATED: which mapped building is the Lawley ward could not be verified from the sources found; the four-winged block
// is built as the red-brick colonial wards (red brick with cream string courses and arched windows, tiled roofs, a covered
// verandah) and w368743580 as a single-storey red-brick ward with a low pitched roof. The Bicentenary Block's facade, the
// gateway, the wording and position of the name boards (the Tamil name is the common "Government Eye Hospital"; no
// photograph of the boards was found) and the compound wall are illustrated.
// Sources: Wikipedia "Egmore Eye Hospital" (1819, 1820, 1884, Elliot, Lawley ward, 1919, 1921, 1985); Citizen Matters,
// "Revisiting the history of Asia's first eye hospital" (the Lawley block's red brick, pitched roofs and covered walkways);
// Indian Journal of Ophthalmology 2023, "The Heart of Heritage" (title and abstract: three blocks of 1884, heritage 2007);
// OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { Campus, type Edge, type MKey, type V2, type V3, at, axes, centreOf, ringArea, ringEdges, seat, walkway, warm } from './_campus';
import { inside } from './_airport';
import { roofParapet } from './_modern';
import { arches, enFrame, groundKit, label, yawFacing } from './_univ';
import { HospitalNight, cool, frontWall, inSite, roadEntry, siteRings, tiledRoof, ward } from './_hospital';

const ID = { BICENT: 'w1107911295', WINGS: 'w218189448', WARD: 'w368743580' };
/** the fallback for the gateway: where the drive w1125338362 enters the site (model frame, from OSM), used only if the
 * road feature is missing from the record */
const GATE: V2 = [-95.9, 74.7];
const NAME_TA = 'அரசு கண் மருத்துவமனை';
const NAME_EN = 'REGIONAL INSTITUTE OF OPHTHALMOLOGY';
const NAME_EN2 = 'GOVERNMENT OPHTHALMIC HOSPITAL';
const BRICK: MKey = 'brick', DRESS: MKey = 'cream';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const kit = lm.grid ? kit0 : groundKit(kit0, lm);
  const C = new Campus(kit, lm, 1819);
  const night = new HospitalNight(kit0);
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const notes: string[] = [];
  const hOf = (f: LocalFeature, d: number) => f.bh ?? f.h ?? (f.lv ? f.lv * 3.1 + 0.6 : d);
  const blds = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r)
    .filter((f) => f.ring!.length >= 3 && inSite(sites, f.ring!));
  let n = 0;
  const rings = new Map<string, V2[]>();
  for (const f of blds) {
    const r = f.ring!, h = hOf(f, 5);
    rings.set(f.id, r);
    n++;
    if (f.id === ID.BICENT) { bicentenary(C, group, r, h, site.length >= 3 ? centreOf(site) : [0, 0]); continue; }
    if (f.id === ID.WINGS) { wings(C, r, h); continue; }
    if (f.id === ID.WARD) { colonialWard(C, r, Math.max(4.1, h)); continue; }
    ward(C, r, h, { wall: 'cream', trim: 'white', shade: 'white', plinth: 'paintMaroon', floor: 3.6, lit: 0.45 });
  }

  // ================================================================ the covered walkways between the old wards and the new block
  // (the old campus's "covered walkways"; their routes are illustrated, straight between the buildings)
  const link = (a?: V2[], b?: V2[]) => {
    if (!a || !b) return;
    const ca = centreOf(a), cb = centreOf(b);
    let t0 = 0, t1 = 1;
    for (let t = 0; t <= 1; t += 0.01) { const p: V2 = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t]; if (inside(p, a)) t0 = t; }
    for (let t = 1; t >= 0; t -= 0.01) { const p: V2 = [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t]; if (inside(p, b)) t1 = t; }
    if (t1 - t0 < 0.02) return;
    const P = (t: number): V2 => [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t];
    walkway(C, [P(t0), P(t1)], { w: 2.8, h: 2.9, roof: 'roofRed', post: 'cream', step: 3.2 });
  };
  link(rings.get(ID.WINGS), rings.get(ID.WARD));
  link(rings.get(ID.WARD), rings.get(ID.BICENT));

  // ================================================================ the gateway with the names, the compound wall
  // the gateway stands where the mapped drive w1125338362 (a road feature) crosses the outline from Rukmani Lakshmipathi
  // (Marshalls) Road; if the road is missing, at the old position GATE projected on the outline
  let gp: V2 | null = null, gn: V2 = [0, 1];
  if (site.length >= 3) {
    const re = roadEntry(kit, lm, sites, ['w1125338362']);
    if (re) { gp = [re.p[0] - re.n[0] * 0.3, re.p[1] - re.n[1] * 0.3]; gn = re.n; }
    else {
      notes.push('Road w1125338362 not in the record: the gateway is placed at its old position.');
      let bd = Infinity;
      for (const e of ringEdges(site, 4)) {
        const u = Math.max(4, Math.min(e.len - 4, (GATE[0] - e.a[0]) * e.t[0] + (GATE[1] - e.a[1]) * e.t[1]));
        const q = at(e, u, -0.3), d = Math.hypot(q[0] - GATE[0], q[1] - GATE[1]);
        if (d < bd) { bd = d; gp = q; gn = e.n; }
      }
      if (bd > 20) gp = null;
    }
    if (gp) gateway(C, group, gp, gn);
    // railings on the street fronts (Rukmani Lakshmipathi Road to the east and the lane to the north), walls elsewhere
    const east = enFrame(kit, lm).east;
    frontWall(C, site, { front: (e) => e.n[1] > 0.5 || e.n[0] * east[0] + e.n[1] * east[1] > 0.6, gaps: gp ? [[gp, 6.5]] : [], mat: 'cream', cop: 'paintMaroon', railMat: 'darkSteel', low: 0.9, rail: 1.2, high: 2.3 });
  }

  C.build(group);
  night.adopt(group);
  notes.unshift(`Regional Institute of Ophthalmology and Government Ophthalmic Hospital (the Egmore Eye Hospital, founded 1819, on this site since `
    + `1884): ${n} buildings on their mapped footprints at their 2.5D or OSM heights, the six-storey Bicentenary Block with its name board, `
    + `the four-winged ward block and the single-storey ward in red brick with tiled roofs (built as the colonial wards; which one is the `
    + `Lawley ward is not verified), and a gateway with the Tamil and English names where the mapped service road enters.`);
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); night.animate(t, k); } };
}

// ================================================================================================== the Bicentenary Block

/**
 * The Bicentenary Block: six storeys in white with grey sunshade bands and long window strips, a glazed entrance hall
 * with a canopy on its longest face, the brown terrace with a white rooftop structure (from imagery), and the hospital's
 * names in Tamil and English along the parapet of the face towards the campus drive.
 */
function bicentenary(C: Campus, group: THREE.Group, r: V2[], h: number, toward: V2) {
  const M = C.M;
  const res = ward(C, r, h, { wall: 'white', trim: 'concrete', shade: 'concrete', plinth: 'darkConcrete', roof: 'bronze', glass: 'darkGlass', floor: 4.6, bay: 3.0, win: 0.78, lit: 0.6, coolShare: 0.7, stair: false });
  const A = axes(r), top = res.top - 0.9;
  // the rooftop structure: an L of white sheds along two sides
  const w = 7.5;
  for (const box of [A.box(A.u0 + 4, A.u1 - 4, A.v1 - 4 - w, A.v1 - 4), A.box(A.u0 + 4, A.u0 + 4 + w, A.v0 + 4, A.v1 - 4)]) {
    M.G.prism('white', box, top, top + 3.2, 'offwhite');
    for (const e of ringEdges(box, 3)) M.wallQuad(M.rand() < 0.5 ? warm('darkGlass') : 'darkGlass', e, 0.8, e.len - 0.8, top + 1.0, top + 2.4, 0.05);
  }
  // the entrance hall and its canopy on the longest face that looks into the campus (towards the site's centre)
  // the two longest faces; the one whose outward normal looks towards the campus centre
  const es = ringEdges(r, 20).sort((a, b) => b.len - a.len).slice(0, 2);
  const look = (e: Edge) => { const m = at(e, e.len / 2); return e.n[0] * (toward[0] - m[0]) + e.n[1] * (toward[1] - m[1]); };
  const e = es.sort((a, b) => look(b) - look(a))[0];
  if (e) {
    M.wallQuad('glass@0.5', e, e.len / 2 - 8, e.len / 2 + 8, res.y0 + 0.2, res.y0 + 4.2, 0.1);
    M.wallBox('white', e, e.len / 2 - 10, e.len / 2 + 10, res.y0 + 4.3, res.y0 + 4.9, 6.0);
    const post = M.unit('box', 'white');
    for (const u of [e.len / 2 - 9.4, e.len / 2 + 9.4]) { const p = at(e, u, 5.5); M.put(post, p[0], res.y0, p[1], 0, 0.4, 4.4, 0.4); }
    // the names on a panel along the parapet of that face
    M.wallBox('paintMaroon', e, e.len / 2 - 17, e.len / 2 + 17, res.top - 5.4, res.top - 0.9, 0.25);
    label(C, group, NAME_TA, at(e, e.len / 2, 0.3), res.top - 2.0, e.n, { h: 1.45, color: '#ffffff', maxW: 32, glow: 0.65 });
    label(C, group, `${NAME_EN} & ${NAME_EN2}`, at(e, e.len / 2, 0.3), res.top - 4.2, e.n, { h: 0.85, color: '#ffffff', maxW: 32, glow: 0.65, font: 'Arial, Helvetica, sans-serif' });
  }
}

// ================================================================================================== the colonial wards

/** The tips of a winged plan: short end edges far from the centre (the end walls of its wings). */
function wingTips(ring: V2[]): { m: V2; w: number; d: V2; L: number }[] {
  const c = centreOf(ring), out: { m: V2; w: number; d: V2; L: number }[] = [];
  for (const e of ringEdges(ring, 6)) {
    if (e.len > 16) continue;
    const m = at(e, e.len / 2), dx = c[0] - m[0], dz = c[1] - m[1], D = Math.hypot(dx, dz);
    if (D < 22) continue;
    out.push({ m, w: e.len, d: [dx / D, dz / D], L: D - e.len * 0.55 });
  }
  return out;
}

/**
 * The pavilion-plan ward block: red-brick walls with a cream plinth, string course and cornice, two storeys of round-arched
 * windows in cream surrounds, a gabled tiled roof on each wing from its end wall to the hub, and a hipped roof over the hub.
 */
function wings(C: Campus, r: V2[], h: number) {
  const M = C.M, st = seat(M, r), y0 = st.y, eaves = y0 + Math.max(6.5, h - 2.6), rise = Math.max(2.2, h - (eaves - y0));
  M.G.walls(BRICK, r, st.lo - 1.5, eaves);
  roofParapet(M, r, eaves - 0.3, 0.3, { roof: 'roofRed', wall: BRICK, coping: DRESS });
  const fl = (eaves - y0 - 0.8) / 2;
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad(DRESS, e, 0, e.len, y0 - 1.0, y0 + 0.7, 0.05);
    M.wallBox(DRESS, e, -0.15, e.len + 0.15, y0 + 0.7 + fl - 0.15, y0 + 0.7 + fl + 0.15, 0.2);
    M.wallBox(DRESS, e, -0.3, e.len + 0.3, eaves - 0.55, eaves - 0.15, 0.45);
    if (e.len < 3) continue;
    for (let f = 0; f < 2; f++) {
      arches(M, e, { bay: 3.4, y: y0 + 0.7 + f * fl + 0.55, w: 1.25, h: fl * 0.62, point: 1, frame: DRESS, fw: 0.22, lit: 0.55, litMat: f ? warm('darkGlass') : cool('darkGlass'), u0: 0.8, u1: e.len - 0.8, seg: 3 });
    }
  }
  // the roofs: a gable on each wing, a hipped cap over the hub
  const tips = wingTips(r);
  for (const t of tips) {
    const pr: V2 = [-t.d[1], t.d[0]], hw = t.w / 2 + 0.5;
    const a0: V3 = [t.m[0] + pr[0] * hw - t.d[0] * 0.5, eaves, t.m[1] + pr[1] * hw - t.d[1] * 0.5];
    const a1: V3 = [t.m[0] - pr[0] * hw - t.d[0] * 0.5, eaves, t.m[1] - pr[1] * hw - t.d[1] * 0.5];
    const e0: V2 = [t.m[0] + t.d[0] * t.L, t.m[1] + t.d[1] * t.L];
    const b0: V3 = [e0[0] + pr[0] * hw, eaves, e0[1] + pr[1] * hw], b1: V3 = [e0[0] - pr[0] * hw, eaves, e0[1] - pr[1] * hw];
    const r0: V3 = [t.m[0] - t.d[0] * 0.5, eaves + rise, t.m[1] - t.d[1] * 0.5], r1: V3 = [e0[0], eaves + rise, e0[1]];
    M.G.quad('roofRed', a0, b0, r1, r0, [pr[0], 1, pr[1]]);
    M.G.quad('roofRed', a1, b1, r1, r0, [-pr[0], 1, -pr[1]]);
    M.G.triF(BRICK, [a0[0], eaves - 0.05, a0[2]], [a1[0], eaves - 0.05, a1[2]], r0, [-t.d[0], 0, -t.d[1]]);
  }
  if (tips.length) {
    const c = centreOf(r), s = Math.max(...tips.map((t) => t.w)) * 0.95;
    const ang = Math.atan2(tips[0].d[1], tips[0].d[0]);
    const sq: V2[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [c[0] + (u * Math.cos(ang) - v * Math.sin(ang)) * s, c[1] + (u * Math.sin(ang) + v * Math.cos(ang)) * s]);
    const apex: V3 = [c[0], eaves + rise + 0.6, c[1]];
    for (let i = 0; i < 4; i++) { const a = sq[i], b = sq[(i + 1) % 4]; M.G.triF('roofRed', [a[0], eaves, a[1]], [b[0], eaves, b[1]], apex, [(a[0] + b[0]) / 2 - c[0], 1.2 * s, (a[1] + b[1]) / 2 - c[1]]); }
  }
}

/** A single-storey red-brick ward with arched windows, a cream plinth and cornice, and a low pitched roof (pale sheets). */
function colonialWard(C: Campus, r: V2[], h: number) {
  const M = C.M, st = seat(M, r), y0 = st.y, eaves = y0 + Math.max(3.6, h - 1.4);
  M.G.walls(BRICK, r, st.lo - 1.5, eaves);
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad(DRESS, e, 0, e.len, y0 - 1.0, y0 + 0.6, 0.05);
    M.wallBox(DRESS, e, -0.3, e.len + 0.3, eaves - 0.45, eaves - 0.1, 0.4);
    if (e.len > 4) arches(M, e, { bay: 3.2, y: y0 + 0.8, w: 1.2, h: Math.min(2.3, eaves - y0 - 1.5), point: 1, frame: DRESS, fw: 0.2, lit: 0.6, litMat: cool('darkGlass'), u0: 0.8, u1: e.len - 0.8, seg: 3 });
  }
  if (!tiledRoof(M, r, eaves, Math.min(2.6, Math.sqrt(ringArea(r)) * 0.09), { mat: 'stone', over: 0.8 })) M.G.cap('roofRed', r, eaves, 1);
}

// ================================================================================================== the gateway

/** A gateway at p facing n: two cream piers with maroon bands and lamps, an arch beam carrying the names, open gates. */
function gateway(C: Campus, group: THREE.Group, p: V2, n: V2) {
  const M = C.M, g = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = -Math.atan2(t[1], t[0]);
  const span = 7.5, ph = 5.6;
  const Q = (u: number, v = 0): V2 => [p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v];
  for (const s of [-1, 1]) {
    const q = Q(s * (span / 2 + 0.65));
    M.G.box('stone', q[0], g - 0.2, q[1], 1.6, 0.8, 1.6, yaw);
    M.G.box('cream', q[0], g + ph / 2, q[1], 1.2, ph, 1.2, yaw);
    M.G.box('paintMaroon', q[0], g + 1.1, q[1], 1.26, 0.3, 1.26, yaw);
    M.G.box('white', q[0], g + ph + 1.7, q[1], 1.5, 0.3, 1.5, yaw);
    const a = Q(s * (span / 2), -0.3), b = Q(s * (span / 2 - 0.3), -3.9);
    M.G.quad('darkSteel', [a[0], g + 0.1, a[1]], [b[0], g + 0.1, b[1]], [b[0], g + 2.0, b[1]], [a[0], g + 2.0, a[1]], [t[0] * s, 0, t[1] * s], true);
    const lamp = M.unit('box', 'lamp'), lq = Q(s * (span / 2 + 0.65), 0.65);
    M.put(lamp, lq[0], g + 3.2, lq[1], yaw, 0.28, 0.42, 0.28);
  }
  M.G.box('paintMaroon', p[0], g + ph + 0.8, p[1], span + 2.8, 1.9, 0.6, yaw);
  M.G.box('white', p[0], g + ph - 0.2, p[1], span + 3.0, 0.2, 0.7, yaw);
  for (const sd of [1, -1]) {
    const nn: V2 = [n[0] * sd, n[1] * sd];
    for (const [text, y, hh] of [[NAME_TA, g + ph + 1.3, 0.7], [NAME_EN2, g + ph + 0.4, 0.5]] as [string, number, number][]) {
      const m = C.kit.textPanel(text, { height: hh, color: '#ffffff', bg: null, glow: 0.6, font: text === NAME_TA ? undefined : 'Arial, Helvetica, sans-serif' });
      const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
      if (w > span + 2.2) m.scale.setScalar((span + 2.2) / w);
      m.position.set(p[0] + nn[0] * 0.32, y, p[1] + nn[1] * 0.32);
      m.rotation.y = yawFacing(nn);
      group.add(m);
    }
  }
}

export type { Edge, V2, V3 };
