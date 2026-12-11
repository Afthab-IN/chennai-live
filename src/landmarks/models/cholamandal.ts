// Cholamandal Artists' Village (OSM way 438356557), Injambakkam, on the sea side of East Coast Road: the artists'
// commune founded in April 1966 by K. C. S. Paniker and fellow artists of the Madras School of Arts on land bought
// with the sale of batik, metalwork and wood carving (8.5 to 10 acres; about 20 artists and their families still live
// here). A lane from East Coast Road turns into the shade of a massive banyan; beside it stands the Cholamandal Centre
// for Contemporary Art (opened 1 February 2009; Sheila Sri Prakash of Shilpa Architects with M. V. Devan; exposed
// brick and concrete, unplastered and unpainted, rectilinear daylit galleries with high ceilings in two wings joined
// by a common entry under a glass pyramid), holding the K. C. S. Paniker Museum of the Madras Movement and the
// Labernum and Indigo galleries. The international sculpture park spreads round it in tree-shaded sand: granite heads
// and blocks on concrete plinths, steel waves, a cut-metal screen, stone basins, granite benches under the banyan.
// Dirt lanes lined with the artists' houses and studios lead on to the open-air theatre Bharathi, a large sunken circle
// in a wooded ground at the end of the road (it seats about 300).
//
// MAPPED (read from the record at build time): the outline w438356557 (the residential village, with its arm to East
// Coast Road); the Modern Art Gallery w390485989 (taken as the gallery's west wing, partly under the banyan's crown) and
// the satellite footprint o0a25a4fc (its east wing: the two are in line, 6 m apart); every other building and footprint
// the tiles leave to the model, as the artists' houses and studios at their 2.5D heights, with roof colours read from
// the imagery; the entrance lane w32912447 (the gate where it meets the outline) and the fences w390485566 and
// w390485491 along it; Harichandra street w390484879 (it ends at the theatre); the artworks "Omelette" n3936316856
// and "Scooter" n3936315021 at their mapped points.
// TRACED (Esri World Imagery, WorldView-3, 20 February 2026): the banyan's crown, about 38 m across, west of the
// gallery; the gallery's gable roofs with a light ridge; the woods in the north-east of the village.
// ILLUSTRATED: the theatre's place (where the street ends in the wooded north-east; no map or image shows it under the
// trees), its rows and size; the sculptures' places and forms (from 2012-2015 photographs on Wikimedia Commons by the
// author "Cholamandal" set: the round-plinth construction under the banyan, the steel wave with a stone basin, the
// cut-metal screen, the granite head by the brick wall, the granite bench); the forms of "Omelette" and "Scooter" (only
// their names are mapped); the gate and its name board (the real gate is described as a wide wooden gate; its
// lettering was not seen); the gallery's storey heights, window rhythm and the glass pyramid's size; trees.
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery (20 Feb 2026); Wikipedia "Cholamandal Artists'
// Village"; shilpaarchitects.com (CCCA); abirpothi.com (7 Mar 2024); The Week (23 Oct 2016); The Fifth Estate, IIT
// Madras (Apr 2016); PLATFORM (Paniker and placemaking); travel.bhushavali.com; Wikimedia Commons, Category:Cholamandal
// Artists' Village (photographs of the CCCA and the sculptures).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type MKey, type V2, type V3, axes, centreOf, ringEdges } from './_campus';
import { medSite, gateOn } from './_medcampus';
import { boundary, label } from './_univ';
import { amphitheatre, flatGeo, yawTo } from './_leisure';
import { parkHouse } from './_rides';
import { inside, ringDist } from './_airport';

const ID = {
  WEST_WING: 'w390485989', EAST_WING: 'o0a25a4fc-8b6d-41', LANE: 'w32912447', STREET: 'w390484879',
  FENCES: ['w390485566', 'w390485491'], OMELETTE: 'n3936316856', SCOOTER: 'n3936315021',
};
/** roof colours read from the imagery (first nine characters of the footprint id; ? = hidden by trees, old tiled cottages) */
const ROOFS = 'o78980384:?,od30b1667:?,o63192339:r,o31827215:c,o90f5758a:?,oe0c595fa:c,o3a76751d:t,o7bb23ce6:c,o630ca85f:w,'
  + 'o5dc98ef8:r,o4173f4cb:c,od52ccfdd:c,o673e28d2:c,oc1519a2d:?,o7c3e13e7:?,of16cf620:?,o87f8fd6c:c,od6f4935f:c,od3ed9463:r,'
  + 'o1f8b9717:w,oca61c401:r,oe6f402ca:c,oa0696688:t,o0e7cbb1c:c,oc1b6ced8:r,o3e51c31e:w,o9d86bc49:?,o6fb98f9d:r,o48bfff8e:?,'
  + 'oa37a5e73:c,ob2c7f929:r,o6591127e:?,od71dc3f6:c,o13af96b3:?,oba7d1547:r,o4f079964:?,o53fba282:?,oac32f98d:c,oe7c8208d:c,'
  + 'o0c8d3cc6:c,oae7277ed:c,oab8170ff:?,o72aeea28:?,o457f3f48:?,o3f9d035d:c,o86169eab:c,o776251d2:?,o5ab54644:w,odc63c2e5:c,'
  + 'of44e46a8:t,obc9adc99:r,o36c6f7dc:c,oabd4339f:?,oe11fccee:?,o975fe6b2:c,oc727a03f:r,oa5350f04:w,od3ed116f:?,o8686a850:?,'
  + 'o8fee89f1:c,o22215a72:c,o3b549ffe:c,o5e6baddb:?,o5cfbdb16:c,ocf36e51e:c,occ55f2fc:c,ocd55e013:?,ob535e71a:?,oae9a0a14:c,'
  + 'o3f2295eb:r,o1e500edb:r,of017f65a:r,o78ef01f4:r,oc0473033:r,oa4bcbc7f:?,o75620729:b,odc55909c:c,off91d16d:r';
// ---------------------------------------------------------------- traced or placed (model frame, metres)
/** the banyan's crown (traced) */
const BANYAN = { c: [-13, 109] as V2, r: 19 };
/** the open-air theatre Bharathi, where Harichandra street ends in the wooded north-east (illustrated place) */
const THEATRE = { c: [-108, -63] as V2, r: 12.5 };

const sub2 = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const len2 = (a: V2) => Math.hypot(a[0], a[1]);
const unit2 = (a: V2): V2 => { const l = len2(a) || 1; return [a[0] / l, a[1] / l]; };

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1966);
  const { group, C, M } = S;
  const kit = S.kit, G = M.G, rand = M.rand, notes: string[] = [];
  const site = S.site;
  const roofs = new Map(ROOFS.split(',').map((s) => s.split(':') as [string, string]));
  const taken: { c: V2; r: number }[] = [];
  const blocked = (p: V2, pad: number) => S.blds.some((b) => inside(p, b.ring!) || ringDist(p, b.ring!) < pad) || taken.some((t) => len2(sub2(p, t.c)) < t.r + pad);
  const lanes = kit.features(lm, (f) => (f.k === 'road' || f.k === 'path' || f.k === 'fence') && !!f.l).map((f) => f.line!);
  const nearLane = (p: V2, d: number) => lanes.some((l) => l.some((q, i) => i > 0 && segD(p, l[i - 1], q) < d));

  // ================================================================ the gallery: two brick wings and the entry under a glass pyramid
  const west = S.byId(ID.WEST_WING), east = S.byId(ID.EAST_WING);
  let entry: { c: V2; n: V2 } | null = null;
  if (west?.ring && east?.ring) {
    S.done.add(west.id); S.done.add(east.id);
    const yG = Math.max(M.under(west.ring).mid, M.under(east.ring).mid);
    for (const w of [west, east]) wing(M, w.ring!, yG, 5.3, 1.3);
    entry = link(S, west.ring, east.ring, yG, kit.toLocal(lm, lm.x, lm.z - 1));
    if (entry) {
      // two porch lamps by the door (the gallery closes at 6 pm; the grounds stay dark)
      const t: V2 = [entry.n[1], -entry.n[0]], lamp = M.unit('box', 'lamp', false);
      for (const sd of [-1, 1]) M.put(lamp, entry.c[0] + entry.n[0] * 5 + t[0] * sd * 2.2, yG + 3.2, entry.c[1] + entry.n[1] * 5 + t[1] * sd * 2.2, 0, 0.3, 0.3, 0.3);
    }
    notes.push('The Cholamandal Centre for Contemporary Art (2009) as two exposed-brick wings with granite bands and pilasters, white-framed windows and daylit gable roofs, joined by the entry under a glass pyramid; the name in brass letters on the brick by the door.');
  }

  // ================================================================ the banyan and its granite seats
  banyan(M, BANYAN.c, BANYAN.r, rand);
  taken.push({ c: BANYAN.c, r: 3 });
  notes.push('The great banyan at the entrance (crown traced, about 38 m across) with its prop roots, granite chairs and a table in its shade.');

  // ================================================================ the sculpture park round the gallery
  const sculptures = sculptureKit(M);
  const park: V2[] = [];
  const gc: V2 = west?.ring && east?.ring ? centreOf([...west.ring, ...east.ring]) : [-4, 80];
  // a seeded scatter in the sand round the gallery and under the banyan, clear of every building
  for (let k = 0; k < 400 && park.length < 26; k++) {
    const a = rand() * Math.PI * 2, r = 9 + rand() * 32;
    const p: V2 = [gc[0] + Math.cos(a) * r, gc[1] + Math.sin(a) * r * 1.25];
    if (!inside(p, site) || blocked(p, 2.6) || nearLane(p, 4.5) || park.some((q) => len2(sub2(p, q)) < 6.5)) continue;
    park.push(p);
  }
  park.forEach((p, i) => {
    const y = M.g(p[0], p[1]), yaw = rand() * Math.PI * 2;
    sculptures.place(i % sculptures.kinds, p, y, yaw, 0.85 + rand() * 0.4);
    taken.push({ c: p, r: 1.6 });
  });
  // the four unique works from the photographs, at the first free places of the scatter's ring
  const uniques: ((p: V2, y: number, yaw: number) => void)[] = [
    (p, y, yaw) => steelWave(M, p, y, yaw), (p, y, yaw) => cutScreen(M, p, y, yaw),
    (p, y, yaw) => stoneTrough(M, p, y, yaw), (p, y, yaw) => roundConstruct(M, p, y, yaw),
  ];
  let nu = 0;
  for (let k = 0; k < 300 && nu < uniques.length; k++) {
    const a = rand() * Math.PI * 2, r = 12 + rand() * 22;
    const p: V2 = [gc[0] + Math.cos(a) * r, gc[1] + Math.sin(a) * r * 1.2];
    if (!inside(p, site) || blocked(p, 4) || nearLane(p, 6)) continue;
    uniques[nu](p, M.g(p[0], p[1]), rand() * Math.PI * 2);
    taken.push({ c: p, r: 3.5 });
    nu++;
  }
  // the mapped works
  for (const [id, name] of [[ID.OMELETTE, 'Omelette'], [ID.SCOOTER, 'Scooter']] as [string, string][]) {
    const f = S.byId(id);
    if (!f?.pt) continue;
    const y = M.g(f.pt[0], f.pt[1]);
    if (name === 'Omelette') omelette(M, f.pt, y); else scooter(M, f.pt, y, rand() * Math.PI * 2);
    taken.push({ c: f.pt, r: 2.5 });
  }
  notes.push(`The international sculpture park: ${park.length + nu} works in the sand round the gallery (granite blocks, heads, totems and benches on concrete plinths, a steel wave with a stone basin, a cut-metal screen, a stone trough in a pool, a construction on a round plinth), and the two mapped works "Omelette" and "Scooter"; places and forms are illustrated.`);

  // ================================================================ the open-air theatre Bharathi
  {
    const c = THEATRE.c;
    if (inside(c, site)) {
      const st = S.byId(ID.STREET)?.line;
      const toward: V2 = st && st.length ? unit2(sub2(st[st.length - 1], c)) : [1, 0];
      const y = M.g(c[0], c[1]);
      // a sunken circle shown as the tank is: rows of granite steps rising from a sand floor to a low rim, an opening
      // towards the street for the way in, and a raised stage on the far side
      amphitheatre(M, c, [-toward[0], -toward[1]], { r0: 4.5, r1: THEATRE.r, rows: 6, arc: Math.PI * 1.72, rise: 0.27, seat: 'granite', riser: 'stone', y: y - 0.35 });
      // the sand floor of the circle and a low granite stage on its far side
      G.post('sand', c[0], c[1], y - 0.6, y + 0.04, 4.5, 4.5, 18);
      const sp: V2 = [c[0] - toward[0] * 2.4, c[1] - toward[1] * 2.4];
      G.post('granite', sp[0], sp[1], y - 0.6, y + 0.3, 1.9, 1.9, 12);
      taken.push({ c, r: THEATRE.r + 1 });
      notes.push('The open-air theatre Bharathi at the end of Harichandra street: a sunken circle of six granite rows round a sand floor for about 300 (its place in the wooded north-east is illustrated).');
    }
  }

  // ================================================================ the artists' houses and studios
  let nb = 0;
  const count: Record<string, number> = {};
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    nb++;
    let code = roofs.get(b.id.slice(0, 9)) ?? 'c';
    if (code === '?') code = 't';
    count[code] = (count[code] ?? 0) + 1;
    const h = Math.max(3.2, Math.min(9, S.hOf(b, 4.5)));
    const walls: MKey[] = code === 't' || code === 'r' ? ['cream', 'offwhite', 'lime', 'ochre'] : ['white', 'offwhite', 'cream', 'paintYellow', 'pinkWash'];
    parkHouse(M, b.ring!, h, code, { wall: walls[Math.floor(rand() * walls.length)] });
  }
  notes.push(`${nb} artists' houses and studios on their footprints at their 2.5D heights, roofs as the imagery shows them (${count.r ?? 0} red tile, ${count.t ?? 0} older tiled cottages under the trees, ${count.w ?? 0} white terraces, ${count.c ?? 0} concrete, ${count.b ?? 0} blue sheet).`);

  // ================================================================ the gate on East Coast Road, the lane's fences
  const gate = gateOn(S, [ID.LANE], null, 0.5);
  if (gate) {
    gateway(S, gate.p, gate.n);
    taken.push({ c: gate.p, r: 6 });
    notes.push('The gate where the lane leaves East Coast Road: brick piers with a wide wooden gate standing open and a name board (illustrated).');
  }
  for (const id of ID.FENCES) {
    const l = S.byId(id)?.line;
    if (l && l.length >= 2) boundary(M, l, 1.2, { mat: 'brick', cop: 'stone', t: 0.23, step: 18, gaps: gate ? [[gate.p, 4.5]] : [] });
  }

  // ================================================================ trees: the woods in the north-east, shade and palms everywhere
  let nt = 0, np = 0;
  const woods = (p: V2) => p[0] < -55 && p[1] < -15;
  for (let x = -150; x <= 140; x += 7) {
    for (let z = -80; z <= 135; z += 7) {
      const p: V2 = [x + (rand() - 0.5) * 5, z + (rand() - 0.5) * 5];
      if (!inside(p, site) || ringDist(p, site) < 2) continue;
      if (len2(sub2(p, BANYAN.c)) < BANYAN.r + 2) continue;
      if (blocked(p, woods(p) ? 2.5 : 3.5) || nearLane(p, 3.5)) continue;
      const dense = woods(p) ? 0.85 : 0.42;
      if (rand() > dense) continue;
      if (!woods(p) && rand() < 0.4) { C.grove.palm(p[0], p[1], 9 + rand() * 5); np++; }
      else { C.grove.tree(p[0], p[1], 3.2 + rand() * 2.6, 7 + rand() * 5); nt++; }
    }
  }
  notes.push(`${nt} shade trees and ${np} coconut palms in the gardens and the woods (illustrated).`);

  C.build(group);
  notes.unshift('Cholamandal Artists\' Village, Injambakkam (founded 1966): the banyan, the brick gallery and sculpture park, the artists\' houses and studios, and the open-air theatre.');
  return { group, notes: notes.join(' '), animate: C.animate };

  // ---------------------------------------------------------------- the gate
  function gateway(S2: typeof S, p: V2, n: V2) {
    const M2 = S2.M, t: V2 = [n[1], -n[0]], y = M2.g(p[0], p[1]), yaw = yawTo(t[0], t[1]);
    for (const s of [-1, 1]) {
      const q: V2 = [p[0] + t[0] * s * 3.6, p[1] + t[1] * s * 3.6];
      M2.G.box('brick', q[0], y + 1.1, q[1], 0.9, 2.8, 0.9, yaw);
      M2.G.box('stone', q[0], y + 2.6, q[1], 1.1, 0.2, 1.1, yaw);
      M2.put(M2.unit('box', 'lamp', false), q[0], y + 2.7, q[1], yaw, 0.35, 0.4, 0.35);
      // the two leaves of the wooden gate, swung open against the lane's sides
      const hinge: V2 = [q[0] - t[0] * s * 0.45 - n[0] * 0.2, q[1] - t[1] * s * 0.45 - n[1] * 0.2];
      const leaf: V2 = [hinge[0] - n[0] * 1.5, hinge[1] - n[1] * 1.5];
      M2.G.box('bronze', leaf[0], y + 1.0, leaf[1], 0.12, 1.8, 3.0, yaw);
    }
    // the name board on a low brick plinth beside the gate, facing the road
    const bp: V2 = [p[0] + t[0] * 7.5 - n[0] * 0.6, p[1] + t[1] * 7.5 - n[1] * 0.6];
    M2.G.box('brick', bp[0], y + 0.3, bp[1], 4.4, 1.2, 0.5, yaw);
    M2.G.box('paintMaroon', bp[0], y + 1.65, bp[1], 4.2, 1.5, 0.12, yaw);
    label(S2.C, S2.group, 'CHOLAMANDAL', [bp[0] + n[0] * 0.07, bp[1] + n[1] * 0.07], y + 1.98, n, { h: 0.42, color: '#f3ead7', maxW: 3.9, glow: 0.4, off: 0.01 });
    label(S2.C, S2.group, "ARTISTS' VILLAGE", [bp[0] + n[0] * 0.07, bp[1] + n[1] * 0.07], y + 1.45, n, { h: 0.34, color: '#f3ead7', maxW: 3.9, glow: 0.4, off: 0.01 });
  }
}

// ================================================================================================== the gallery

type Mdl = ReturnType<typeof medSite>['M'];

function segD(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
  const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}

/** One gallery wing: exposed brick on a granite plinth, granite pilasters and bands, tall white-framed windows, a
 * gable roof with a glazed ridge (the galleries are lit from above). */
function wing(M: Mdl, ring: V2[], y0: number, h: number, rise: number) {
  const G = M.G, st = M.under(ring), A = axes(ring), top = y0 + h;
  G.walls('brick', ring, st.lo - 1.5, top);
  G.cap('concrete', ring, top, 1);
  const pil = M.unit('proud', 'granite');
  for (const e of ringEdges(ring, 1)) {
    M.wallQuad('granite', e, 0, e.len, st.lo - 1.0, y0 + 0.55, 0.05);
    M.wallQuad('granite', e, 0, e.len, top - 0.55, top, 0.06);
    // granite pilasters every 4 m and tall windows between some of them
    const k = Math.max(1, Math.round(e.len / 4));
    for (let i = 0; i <= k; i++) M.onWall(pil, e.a[0] + e.t[0] * (e.len * i) / k, y0 + 0.5, e.a[1] + e.t[1] * (e.len * i) / k, e.n, 0.55, h - 1.0, 0.18);
    for (let i = 0; i < k; i++) {
      if (e.len > 10 && i % 2 === 1) continue;
      const u = (e.len * (i + 0.5)) / k;
      M.wallQuad('white', e, u - 0.75, u + 0.75, y0 + 1.0, y0 + 3.6, 0.06);
      M.wallQuad('darkGlass', e, u - 0.6, u + 0.6, y0 + 1.12, y0 + 3.48, 0.08);
    }
  }
  // the gable roof along the long axis, in brick-tile sandstone, with a glazed strip along the ridge
  const ov = 0.6, u0 = A.u0 - ov, u1 = A.u1 + ov, v0 = A.v0 - ov, v1 = A.v1 + ov, vm = (A.v0 + A.v1) / 2;
  const P = (u: number, v: number, y: number): V3 => { const q = A.P(u, v); return [q[0], y, q[1]]; };
  const out = (v: number): V3 => { const q = A.P((u0 + u1) / 2, v), c = A.P((u0 + u1) / 2, vm); return [q[0] - c[0], 2, q[1] - c[1]]; };
  for (const [va, vb] of [[v0, vm - 0.7], [v1, vm + 0.7]]) {
    const ya = top - 0.15, yb = top + rise * (1 - Math.abs(vb - vm) / (vm - v0));
    G.quad('sandstone', P(u0, va, ya), P(u1, va, ya), P(u1, vb, yb), P(u0, vb, yb), out(va));
    G.quad('glass', P(u0 + 0.6, vb, yb), P(u1 - 0.6, vb, yb), P(u1 - 0.6, vm, top + rise), P(u0 + 0.6, vm, top + rise), out(va));
  }
  for (const u of [u0, u1]) {
    const q = A.P(u, vm), dir: V2 = unit2(sub2(q, A.P((u0 + u1) / 2, vm)));
    G.triF('brick', P(u, v0 + ov, top), P(u, v1 - ov, top), P(u, vm, top + rise), [dir[0], 0, dir[1]]);
  }
}

/** The common entry between the two wings: a glazed link with a flat roof and a glass pyramid, and the name. */
function link(S: ReturnType<typeof medSite>, a: V2[], b: V2[], y0: number, north: V2): { c: V2; n: V2 } | null {
  const M = S.M, G = M.G;
  const ca = centreOf(a), cb = centreOf(b), d = unit2(sub2(cb, ca)), n: V2 = [-d[1], d[0]];
  // the facing ends of the wings along the line between their centres
  const proj = (r: V2[], s: number) => Math.max(...r.map((p) => s * ((p[0] - ca[0]) * d[0] + (p[1] - ca[1]) * d[1])));
  const endA = proj(a, 1), startB = -proj(b, -1);
  const gap = startB - endA;
  if (gap < 2 || gap > 14) return null;
  const mid: V2 = [ca[0] + d[0] * (endA + gap / 2), ca[1] + d[1] * (endA + gap / 2)];
  const w = 9, yaw = yawTo(d[0], d[1]);
  G.box('granite', mid[0], y0 + 0.2, mid[1], gap + 0.6, 0.8, w + 1, yaw);
  G.box('glass', mid[0], y0 + 2.4, mid[1], gap + 0.2, 3.8, w - 0.6, yaw);
  G.box('concrete', mid[0], y0 + 4.45, mid[1], gap + 1.0, 0.35, w, yaw);
  // the glass pyramid on the link's roof (the "Louvre-like" pyramid of visitors' accounts), with a steel frame
  const s = Math.min(gap + 0.5, w - 2.5), yb = y0 + 4.62;
  G.add('glass', flatGeo(new THREE.ConeGeometry((s / 2) * Math.SQRT2, s * 0.62, 4, 1).rotateY(Math.PI / 4 + yaw).translate(mid[0], yb + s * 0.31, mid[1])));
  for (const sgn of [-1, 1]) for (const sg2 of [-1, 1]) {
    const corner: V3 = [mid[0] + (d[0] * sgn + n[0] * sg2) * s / 2, yb, mid[1] + (d[1] * sgn + n[1] * sg2) * s / 2];
    G.beam('darkSteel', corner, [mid[0], yb + s * 0.62, mid[1]], 0.08, 0.08);
  }
  // the entrance faces the lane, to the north
  const front: V2 = (n[0] * north[0] + n[1] * north[1]) > 0 ? n : [-n[0], -n[1]];
  // brass letters on the east wing's brick beside the door, in three lines as on the building
  const p: V2 = [mid[0] + front[0] * (w / 2 - 0.4) + d[0] * (gap / 2 + 3.2), mid[1] + front[1] * (w / 2 - 0.4) + d[1] * (gap / 2 + 3.2)];
  const wallP = nearestWall(b, p, front);
  if (wallP) {
    const lines = ['CHOLAMANDAL', 'CENTRE FOR', 'CONTEMPORARY ART'];
    lines.forEach((t, i) => label(S.C, S.group, t, wallP, y0 + 3.6 - i * 0.55, front, { h: 0.42, color: '#c9a043', maxW: 4.6, glow: 0.15, off: 0.06 }));
  }
  return { c: mid, n: front };
}

/** The point on a ring's wall facing dir nearest p (for lettering). */
function nearestWall(r: V2[], p: V2, dir: V2): V2 | null {
  let best: V2 | null = null, bd = Infinity;
  for (const e of ringEdges(r, 2)) {
    if (e.n[0] * dir[0] + e.n[1] * dir[1] < 0.7) continue;
    const u = Math.max(2.5, Math.min(e.len - 2.5, (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1]));
    const q: V2 = [e.a[0] + e.t[0] * u, e.a[1] + e.t[1] * u], dd = len2(sub2(q, p));
    if (dd < bd) { bd = dd; best = q; }
  }
  return best;
}

// ================================================================================================== the banyan

/** A great banyan: a buttressed trunk, a wide flat crown of leaf masses, and prop roots dropped from the branches. */
function banyan(M: Mdl, c: V2, R: number, rand: () => number) {
  const G = M.G, y = M.g(c[0], c[1]);
  G.post('weathered', c[0], c[1], y - 0.5, y + 6.5, 2.0, 1.3, 9);
  // main limbs out to the crown
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2 + rand() * 0.4, r = R * (0.55 + rand() * 0.2);
    G.beam('weathered', [c[0], y + 5.5, c[1]], [c[0] + Math.cos(a) * r, y + 8.5 + rand() * 1.5, c[1] + Math.sin(a) * r], 0.7, 0.6);
  }
  // the crown: overlapping flattened leaf masses, darker below
  const leaf = M.custom('chola:leaf', 'green', () => flatGeo(new THREE.IcosahedronGeometry(1, 1)));
  const leaf2 = M.custom('chola:leaf2', 'grass', () => flatGeo(new THREE.IcosahedronGeometry(1, 1)));
  for (let k = 0; k < 26; k++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * (R - 4.5);
    const s = 5 + rand() * 3.5;
    M.put(k % 3 ? leaf : leaf2, c[0] + Math.cos(a) * r, y + 10.5 + rand() * 3.5, c[1] + Math.sin(a) * r, rand() * 6, s, s * 0.5, s);
  }
  // prop roots: pillars from the limbs to the sand, thick near the trunk
  const root = M.unit('cyl', 'weathered');
  for (let k = 0; k < 34; k++) {
    const a = rand() * Math.PI * 2, r = 3 + Math.sqrt(rand()) * (R - 6);
    const x = c[0] + Math.cos(a) * r, z = c[1] + Math.sin(a) * r, yy = M.g(x, z), w = r < 8 ? 0.55 + rand() * 0.4 : 0.18 + rand() * 0.2;
    M.put(root, x, yy - 0.3, z, 0, w, 10.5 + rand() * 1.5, w);
  }
  // granite chairs and a table in its shade
  const slab = M.unit('box', 'granite');
  const t: V2 = [c[0] + 6, c[1] - 5];
  M.put(slab, t[0], y, t[1], 0.3, 1.6, 0.75, 0.9);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.3;
    M.put(slab, t[0] + Math.cos(a) * 1.6, y, t[1] + Math.sin(a) * 1.6, -a, 0.5, 0.45, 0.6);
  }
}

// ================================================================================================== sculptures

interface SculptureKit { kinds: number; place(kind: number, p: V2, y: number, yaw: number, s: number): void }

/** Instanced sculpture types on concrete plinths: rough granite blocks, a granite head, a stacked totem, a stone ring,
 * a granite bench, a tall figure. */
function sculptureKit(M: Mdl): SculptureKit {
  const plinth = M.unit('box', 'concrete');
  const geo = (g: THREE.BufferGeometry) => flatGeo(g);
  const block = M.custom('chola:block', 'darkGranite', () => geo(new THREE.DodecahedronGeometry(0.7, 0).scale(1.1, 0.9, 0.8).translate(0, 0.65, 0)));
  const head = M.custom('chola:head', 'weathered', () => M.kit.merge([
    geo(new THREE.IcosahedronGeometry(0.42, 1).scale(0.85, 1.1, 0.95).translate(0, 0.62, 0)),
    geo(new THREE.CylinderGeometry(0.2, 0.32, 0.4, 7).translate(0, 0.2, 0)),
    geo(new THREE.BoxGeometry(0.16, 0.22, 0.2).translate(0, 0.62, 0.38))]));
  const totem = M.custom('chola:totem', 'granite', () => M.kit.merge([0, 1, 2, 3].map((i) =>
    geo(new THREE.BoxGeometry(0.7 - i * 0.1, 0.55, 0.6 - i * 0.08).rotateY(i * 0.5).translate(0, 0.28 + i * 0.55, 0)))));
  const ring = M.custom('chola:ring', 'granite', () => geo(new THREE.TorusGeometry(0.8, 0.22, 5, 10).translate(0, 1.0, 0)));
  const bench = M.custom('chola:bench', 'darkGranite', () => M.kit.merge([
    geo(new THREE.BoxGeometry(2.2, 0.25, 0.7).translate(0, 0.55, 0)), geo(new THREE.BoxGeometry(0.4, 0.45, 0.6).translate(-0.8, 0.22, 0)),
    geo(new THREE.BoxGeometry(0.4, 0.45, 0.6).translate(0.8, 0.22, 0)), geo(new THREE.DodecahedronGeometry(0.45, 0).translate(0.2, 0.95, 0))]));
  const figure = M.custom('chola:figure', 'bronze', () => M.kit.merge([
    geo(new THREE.CylinderGeometry(0.16, 0.3, 1.9, 6).translate(0, 0.95, 0)), geo(new THREE.IcosahedronGeometry(0.2, 0).translate(0, 2.05, 0)),
    geo(new THREE.BoxGeometry(0.9, 0.12, 0.12).rotateZ(0.5).translate(0.1, 1.45, 0))]));
  const kinds: [string, number][] = [[block, 0.7], [head, 1.1], [totem, 0.5], [ring, 0.5], [bench, 0], [figure, 0.6], [block, 0.3]];
  return {
    kinds: kinds.length,
    place(kind, p, y, yaw, s) {
      const [key, ph] = kinds[kind % kinds.length];
      if (ph > 0) M.put(plinth, p[0], y - 0.3, p[1], yaw, 0.95 * s, ph + 0.3, 0.95 * s);
      M.put(key, p[0], y + ph, p[1], yaw, s, s, s);
    },
  };
}

/** The steel wave over a round stone basin on a triangular concrete platform (photograph). */
function steelWave(M: Mdl, p: V2, y: number, yaw: number) {
  const G = M.G, c = Math.cos(yaw), s = Math.sin(yaw);
  const P = (u: number, v: number): V2 => [p[0] + u * c - v * s, p[1] + u * s + v * c];
  const tri = [P(-3.2, -2.2), P(3.2, -2.2), P(0, 3.0)];
  G.prism('concrete', tri, y - 0.4, y + 0.15);
  G.post('stone', P(0, -0.2)[0], P(0, -0.2)[1], y + 0.15, y + 0.75, 1.0, 1.0, 12);
  for (let k = 0; k < 4; k++) {
    const pts: V3[] = [];
    for (let i = 0; i <= 10; i++) { const u = -2.8 + i * 0.56, q = P(u, -1.2 + k * 0.25); pts.push([q[0], y + 0.4 + 1.3 * Math.abs(Math.sin(i * 0.55 + k * 0.6)) + k * 0.15, q[1]]); }
    for (let i = 0; i + 1 < pts.length; i++) G.beam('steel', pts[i], pts[i + 1], 0.08, 0.06);
  }
}

/** The cut-metal screen: a curved cylinder of teal sheet behind a black lattice of leaf shapes (photograph). */
function cutScreen(M: Mdl, p: V2, y: number, yaw: number) {
  const G = M.G, r = 1.1, h = 2.4, n = 9;
  G.post('stone', p[0], p[1], y - 0.3, y + 0.25, r + 0.35, r + 0.35, 12);
  for (let k = 0; k < n; k++) {
    const a0 = yaw + (k / n) * Math.PI * 1.6, a1 = yaw + ((k + 1) / n) * Math.PI * 1.6;
    const A: V3 = [p[0] + Math.cos(a0) * r, y + 0.25, p[1] + Math.sin(a0) * r], B: V3 = [p[0] + Math.cos(a1) * r, y + 0.25, p[1] + Math.sin(a1) * r];
    G.quad('paintCyan', A, B, [B[0], y + h, B[2]], [A[0], y + h, A[2]], [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)], true);
    G.beam('black', [A[0], y + 0.25, A[2]], [B[0], y + h * 0.9, B[2]], 0.07, 0.07);
    G.beam('black', [A[0], y + h * 0.8, A[2]], [B[0], y + h * 0.35, B[2]], 0.07, 0.07);
  }
}

/** A stone trough set in a shallow rectangular pool with a concrete kerb (photograph). */
function stoneTrough(M: Mdl, p: V2, y: number, yaw: number) {
  const G = M.G;
  G.box('concrete', p[0], y + 0.05, p[1], 3.2, 0.4, 2.2, yaw);
  G.box('water', p[0], y + 0.27, p[1], 2.8, 0.05, 1.8, yaw);
  G.box('darkGranite', p[0], y + 0.42, p[1], 1.9, 0.45, 0.8, yaw);
}

/** A geometric construction of stone frames over a rough granite rock on a round concrete plinth (photograph). */
function roundConstruct(M: Mdl, p: V2, y: number, yaw: number) {
  const G = M.G;
  G.post('concrete', p[0], p[1], y - 0.3, y + 0.55, 2.3, 2.4, 16);
  G.add('darkGranite', flatGeo(new THREE.DodecahedronGeometry(0.9, 0).scale(1.4, 0.7, 1.0).rotateY(yaw).translate(p[0], y + 1.1, p[1])));
  for (let k = 0; k < 3; k++) {
    const a = yaw + (k / 3) * Math.PI * 2;
    G.box('stone', p[0] + Math.cos(a) * 0.9, y + 2.3, p[1] + Math.sin(a) * 0.9, 0.9, 0.9, 0.18, -a + Math.PI / 4);
  }
}

/** "Omelette" (mapped by name only): a broad folded disc of polished stone on a low plinth. */
function omelette(M: Mdl, p: V2, y: number) {
  const G = M.G;
  G.post('concrete', p[0], p[1], y - 0.3, y + 0.5, 1.4, 1.5, 10);
  G.add('paintYellow', flatGeo(new THREE.SphereGeometry(1.25, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 0.8).translate(p[0], y + 0.5, p[1])));
  G.add('white', flatGeo(new THREE.CylinderGeometry(1.35, 1.4, 0.12, 12).scale(1, 1, 0.85).translate(p[0], y + 0.56, p[1])));
}

/** "Scooter" (mapped by name only): a scooter of welded scrap metal on a plinth. */
function scooter(M: Mdl, p: V2, y: number, yaw: number) {
  const G = M.G, c = Math.cos(yaw), s = Math.sin(yaw);
  const P = (u: number, h: number): V3 => [p[0] + u * c, y + h, p[1] + u * s];
  G.box('concrete', p[0], y + 0.15, p[1], 2.4, 0.6, 1.1, -yaw);
  for (const u of [-0.75, 0.75]) {
    const w = P(u, 0.75);
    G.add('black', flatGeo(new THREE.TorusGeometry(0.3, 0.08, 4, 10).rotateY(-yaw).translate(w[0], w[1], w[2])));
  }
  G.beam('copper', P(-0.75, 0.75), P(0.55, 0.9), 0.35, 0.3);
  G.beam('copper', P(0.55, 0.85), P(0.75, 1.75), 0.12, 0.3);
  G.beam('darkSteel', P(0.55, 1.75), [P(0.75, 1.8)[0] - s * 0.45, y + 1.8, P(0.75, 1.8)[2] + c * 0.45], 0.06, 0.06);
  G.beam('darkSteel', P(0.75, 1.8), [P(0.75, 1.8)[0] + s * 0.45, y + 1.8, P(0.75, 1.8)[2] - c * 0.45], 0.06, 0.06);
  G.box('copper', P(-0.4, 1.12)[0], y + 1.12, P(-0.4, 1.12)[2], 0.9, 0.18, 0.4, -yaw);
}
