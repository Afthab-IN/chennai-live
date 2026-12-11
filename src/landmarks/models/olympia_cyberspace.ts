// Olympia Cyberspace, 21/22 Alandur Road, Arulayiammanpet, Guindy: an IT office building by Olympia Group on the
// 5.45-acre plot of a former Exide factory on the south bank of the Adyar, beside the Abraham Bridge. Built July 2019
// to April 2023 (13 lakh sq ft built up, 12 lakh leasable; architect RSP Design Consultants), at first a joint venture
// with Apollo Asia, wholly Olympia's since 2024. A basement, four parking levels and ten office floors of about 1.2
// lakh sq ft each; IGBC Platinum and WELL Gold.
//
// MAPPED (read from the record at build time): the site w1016681321 (suppression "inside"); the building w1016681320,
// a wedge of 9,501 m2 between the river and the road, its point towards the bridge; the small footprints at the north
// west corner (sheds and plant rooms) at their measured heights.
// HEIGHT CORRECTION: OSM says 11 levels and the record 58.8 m, but the 2023 Google 2.5D only caught the last of the
// construction there; the building is built from the developer's floor count: four parking levels of 3.6 m, ten office
// floors of 4.2 m and a 2.4 m parapet band, 58.8 m in all.
// FROM PHOTOGRAPHS (the developer's aerial photograph across the river; 91springboard, 2026) AND ESRI IMAGERY (Vantor,
// 20 February 2026): a four-level podium for the parking in pale grey stone with bands of horizontal louvre slots; ten
// floors of blue-green glass curtain wall above it, divided by tall grey stone bands, one carrying OLYMPIA in white
// letters on an orange-red panel at the top; deep horizontal sunshade slabs on a grid over part of the river face; the
// roof covered with rows of solar panels; a lawn with a curved path at the north-west corner.
// ILLUSTRATED: the positions and widths of the stone bands and the sunshade grid on each face, the triple-height
// entrance (the developer mentions a "triple height breezeway entrance lobby"), the gate on Alandur Road and its
// orange name panel, plant and planting. Tenant names and logos are not drawn.
// Sources: olympiagroup.in commercial properties (B+4S+10 floors, plates); harinarayanan.com (contractor: basement, 4
// stilt and 10 office floors, architect); CARE Ratings, January 2024, February 2025 and March 2026 (dates, areas,
// ownership); ventureintelligence.com (the Exide plot, 2018); gigamon.com (address, IGBC Platinum, WELL Gold);
// Esri World Imagery; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, compass, compoundWall, court, facade, inset, mass, minor, ringEdges, seat, sign,
  solar, subEdgeOf, warm,
} from './_campus';
import { canopy, plant } from './_modern';
import { claimed, siteRings } from './_itparks';

const ID = { BLDG: 'w1016681320' };
const PODIUM_FL = 3.6, PODIUM_N = 4, OFFICE_FL = 4.2, OFFICE_N = 10, BAND = 2.4;

const glass: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.42, mode: 'office', floor: OFFICE_FL, bay: 3.0,
  mullion: 1.5, mw: 0.08, md: 0.14, frame: 'steel', band: 0.55, spandrel: 'darkGlass', wall: 'darkGlass' };
const stone: Facade = { kind: 'punched', wall: 'stone', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'office', floor: OFFICE_FL,
  bay: 2.2, win: [0.7, 2.6], sillH: 0.8, margin: 0.6 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2023);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
  const done = new Set<string>();
  const notes: string[] = [];

  const b = kit.feature(lm, ID.BLDG);
  if (b?.ring && b.ring.length >= 3) {
    done.add(ID.BLDG);
    const ring = b.ring, st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
    const pTop = y0 + PODIUM_FL * PODIUM_N, oTop = pTop + OFFICE_FL * OFFICE_N;
    // ---------------------------------------------------------------- the parking podium
    M.G.walls('stone', ring, base, pTop);
    for (const e of ringEdges(ring, 6)) podiumFace(C, e, y0, pTop);
    // a ledge round the podium's top where the office glass starts
    for (const e of ringEdges(ring, 1)) M.wallBox('offwhite', e, 0, e.len, pTop - 0.35, pTop + 0.25, 0.5, 0);
    // ---------------------------------------------------------------- the ten office floors
    const tower = inset(ring, 0.4);
    mass(M, tower, pTop, oTop, { facade: null, body: 'darkGlass', parapet: BAND, base: pTop - 0.4, roof: 'concrete', coping: 'steel' });
    const faces = ringEdges(tower, 20);
    // the river face (the longest north-facing edge) carries the composition of the photograph
    const river = faces.filter((e) => dot(e.n, north) > 0.5).sort((p, q) => q.len - p.len)[0];
    // the face towards the bridge and the road junction (the point of the wedge looks along it)
    const bridge = faces.filter((e) => dot(e.n, east) > 0.3 && dot(e.n, north) < 0.3).sort((p, q) => q.len - p.len)[0];
    for (const e of ringEdges(tower, 1)) {
      if (e.len < 6) { facade(M, e, pTop, oTop, glass); continue; }
      const isRiver = !!river && e.i === river.i;
      officeFace(C, e, pTop, oTop, isRiver ? 4 : Math.max(1, Math.round(e.len / 38)), isRiver);
    }
    // the parapet band: dark glass with a steel coping, lit faintly at night
    for (const e of ringEdges(tower, 1)) M.wallQuad('darkGlass@0.2', e, 0, e.len, oTop + 0.1, oTop + BAND - 0.1, 0.06);
    // OLYMPIA in white letters on an orange-red panel at the top of a stone band, on the river face and the bridge face
    for (const e of [river, bridge]) {
      if (!e) continue;
      const u = e === river ? e.len * 0.6 : e.len * 0.5;
      M.wallBox('terracotta', e, u - 7.2, u + 7.2, oTop - 3.9, oTop - 0.5, 0.45, 0.1);
      sign(M, 'OLYMPIA', { at: at(e, u, 0.6), y: oTop - 3.1, n: e.n, h: 1.9, mat: 'white@0.9', maxW: 13, depth: 0.16 });
    }
    // the triple-height entrance in the road face of the podium, under a canopy
    const road = ringEdges(ring, 30).filter((e) => dot(e.n, north) < -0.5).sort((p, q) => q.len - p.len)[0];
    if (road) {
      const u = road.len * 0.42;
      M.wallBox('darkGlass', road, u - 9, u + 9, y0, y0 + 3 * PODIUM_FL - 0.3, 0.25, 0);
      M.wallBox(warm('glass'), road, u - 8.5, u + 8.5, y0 + 0.2, y0 + 3 * PODIUM_FL - 0.6, 0.3, 0);
      for (let k = 0; k <= 6; k++) M.wallBox('steel', road, u - 8.5 + k * (17 / 6) - 0.1, u - 8.5 + k * (17 / 6) + 0.1, y0, y0 + 3 * PODIUM_FL - 0.3, 0.4, 0);
      canopy(M, road, u - 11, u + 11, y0 + 3 * PODIUM_FL + 0.4, 7.5, { mat: 'offwhite', fascia: 'steel', fasciaH: 0.6, posts: true, postMat: 'steel', t: 0.5 });
    }
    // ---------------------------------------------------------------- the roof: solar panels, plant, cores
    const roofY = oTop;
    solar(M, inset(tower, 3), roofY + 0.15, { share: 0.85, margin: 0.5, seg: 8, row: 3.2, tilt: 0.2 });
    plant(M, inset(tower, 8), roofY, { density: 0.07, kinds: ['ahu', 'chiller'] });
  } else notes.push('The building w1016681320 is not in the record.');

  // ---------------------------------------------------------------- the small buildings at the north-west corner
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    minor(C, f.ring, f.bh ?? f.h ?? 4.5, { wall: 'offwhite' });
  }

  // ---------------------------------------------------------------- grounds: the lawn, the gate, the wall, trees
  if (site.length >= 3) {
    // the lawn with its curved path at the north-west corner (imagery)
    const west = ringEdges(site, 30).filter((e) => dot(e.n, east) < -0.7)[0];
    if (west) {
      const c0 = at(west, west.len * 0.62, -24);
      const lawn: V2[] = [];
      for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; lawn.push([c0[0] + Math.cos(t) * 17, c0[1] + Math.sin(t) * 11]); }
      court(C, lawn, { paths: 2.5, trees: 0.15, palms: 0.25, hedge: false });
    }
    // the boundary wall with a railing, open at the gate on Alandur Road near the bridge
    const gateEdge = ringEdges(site, 40).filter((e) => dot(e.n, north) < -0.6).sort((p, q) => q.len - p.len)[0];
    const gp = gateEdge ? at(gateEdge, gateEdge.len * 0.78, -1) : null;
    compoundWall(C, site, { h: 1.4, mat: 'stone', closed: true, rail: true, gaps: gp ? [[gp, 9]] : [] });
    if (gateEdge && gp) {
      // two stone pylons, the orange name panel on the east one, boom barriers and a booth
      const u = gateEdge.len * 0.78;
      for (const du of [-6.5, 6.5]) {
        const p = at(gateEdge, u + du, -1.5), g = M.g(p[0], p[1]);
        M.G.box('stone', p[0], g + 2.2, p[1], 1.4, 5.0, 1.4, -Math.atan2(gateEdge.t[1], gateEdge.t[0]));
      }
      const pe = subEdgeOf(gateEdge, u + 5.4, u + 7.6);
      M.wallBox('terracotta', pe, 0, pe.len, M.g(gp[0], gp[1]) + 2.6, M.g(gp[0], gp[1]) + 4.4, 0.25, 0.75);
      sign(M, 'OLYMPIA', { at: at(pe, pe.len / 2, 1.05), y: M.g(gp[0], gp[1]) + 3.2, n: pe.n, h: 0.42, mat: 'white@0.9', maxW: 2.0, depth: 0.05 });
      for (const du of [-4.8, 0.3]) {
        const p = at(gateEdge, u + du, -3), g = M.g(p[0], p[1]);
        M.G.box('darkSteel', p[0], g + 0.5, p[1], 0.3, 1.1, 0.3);
        const q = at(gateEdge, u + du + 2.2, -3);
        M.G.beam('stripeRed', [p[0], g + 1.0, p[1]], [q[0], g + 1.0, q[1]], 0.1, 0.1);
      }
    }
    // trees along the river bank inside the wall, palms along the road
    for (const e of ringEdges(site, 25)) {
      const river = dot(e.n, north) > 0.4;
      for (let u = 6; u < e.len - 6; u += river ? 11 : 9) {
        const p = at(e, u, -4);
        if (b?.ring && inside(p, inset(b.ring, -4))) continue;
        if (gp && Math.hypot(p[0] - gp[0], p[1] - gp[1]) < 12) continue;
        if (river) C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.4); else C.grove.palm(p[0], p[1], 7 + M.rand() * 2);
      }
    }
  }

  C.build(group);
  notes.unshift('Olympia Cyberspace: the wedge on its OSM footprint, a four-level stone parking podium with louvre slots and ten floors of blue-green glass divided by grey stone bands, OLYMPIA in white on orange-red panels, the sunshade grid on the river face, solar panels on the roof, 58.8 m from the published floors (the 2023 2.5D caught only the construction). Band positions, the entrance, the gate panel, plant and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/** The podium face: pale stone with patches of horizontal louvre slots on each parking level. */
function podiumFace(C: Campus, e: Edge, y0: number, y1: number) {
  const M = C.M;
  const n = Math.max(1, Math.round((y1 - y0) / PODIUM_FL)), fh = (y1 - y0) / n;
  const bar = M.unit('bar', 'darkSteel');
  const k = Math.max(1, Math.floor((e.len - 4) / 7.5));
  const w = (e.len - 4) / k;
  for (let i = 1; i < n; i++) {
    const ya = y0 + i * fh + 0.7, yb = y0 + (i + 1) * fh - 0.7;
    for (let j = 0; j < k; j++) {
      if ((i + j) % 3 === 0) continue;
      const u0 = 2 + j * w + 0.8, u1 = 2 + (j + 1) * w - 0.8;
      M.wallQuad('darkConcrete@0.25', e, u0, u1, ya, yb, 0.04);
      const c = at(e, (u0 + u1) / 2, 0.05);
      for (let y = ya + 0.25; y < yb - 0.1; y += 0.45) M.onWall(bar, c[0], y, c[1], e.n, u1 - u0, 0.1, 0.18);
    }
  }
}

/**
 * An office face: blue-green glass between tall grey stone bands (nb bands spread along it, each with slit windows);
 * on the river face the third stretch of glass carries a grid of deep sunshade slabs and posts.
 */
function officeFace(C: Campus, e: Edge, y0: number, y1: number, nb: number, river: boolean) {
  const M = C.M;
  const bw = 7.5;
  const cuts: [number, number][] = [];
  for (let k = 0; k < nb; k++) {
    const u = nb === 1 ? e.len * 0.5 : 4 + ((e.len - 8) * k) / (nb - 1);
    cuts.push([Math.max(0, u - bw / 2), Math.min(e.len, u + bw / 2)]);
  }
  let u = 0;
  cuts.forEach(([a, b], k) => {
    if (a - u > 1) {
      const seg = subEdgeOf(e, u, a);
      facade(M, seg, y0, y1, glass);
      if (river && k === 3) sunshade(C, seg, y0, y1);
    }
    M.wallBox('stone', e, a, b, y0, y1 + BAND, 0.5, 0);
    facade(M, subEdgeOf(e, a, b), y0 + 0.2, y1, { ...stone, off: 0.55 });
    u = b;
  });
  if (e.len - u > 1) facade(M, subEdgeOf(e, u, e.len), y0, y1, glass);
}

/** Deep horizontal sunshade slabs at every floor and posts every 3 m, standing 1.6 m out from the glass. */
function sunshade(C: Campus, e: Edge, y0: number, y1: number) {
  const M = C.M;
  const n = Math.max(1, Math.round((y1 - y0) / OFFICE_FL)), fh = (y1 - y0) / n;
  const slab = M.unit('proud', 'offwhite'), post = M.unit('fin', 'offwhite');
  const c = at(e, e.len / 2, 0.1);
  for (let i = 1; i <= n; i++) M.onWall(slab, c[0], y0 + i * fh - 0.25, c[1], e.n, e.len, 0.25, 1.6);
  const k = Math.max(1, Math.round(e.len / 3));
  for (let j = 0; j <= k; j++) { const p = at(e, (e.len * j) / k, 1.45); M.onWall(post, p[0], y0, p[1], e.n, 0.22, y1 - y0, 0.25); }
}

function inside(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
