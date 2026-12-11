// Fintech City, Nandambakkam: the Tamil Nadu government's financial technology district, developed by TIDCO on Mount
// Poonamallee Road beside the Chennai Trade Centre. Phase 1 is 56 acres (foundation stone 17 June 2023; Rs 116 crore of
// roads and services), of a township of about 110 acres: plots for banks and fintech firms round a central park, a hotel
// plot and the Fintech Tower. The tower (5.56 lakh sq ft, Rs 249 crore, LEED Platinum, two basements, a ground and
// eleven floors) was inaugurated by Chief Minister M.K. Stalin on 2 March 2026. The first private building, The Cube
// (Axis Commercial Real Estate Fund with Tishman Speyer, about 4 lakh sq ft on ten floors), broke ground on 27 November
// 2025 for 2027 to 2028; Bagmane, Equitas and Muthoot were allotted plots; more plots went to auction in July 2026.
//
// MAPPED (read from the record at build time): the site w1530042363 (landuse construction, suppression "inside"); the
// Fintech Tower w1383486893 on its OSM footprint (the 2.5D's 10.4 m is from 2023, mid-construction); the central park
// w1383486898 (the tiles draw its lawn; its pavilion is the 2.5D footprint oea2b080d); every other footprint the
// tiles leave to the model: the site offices and sheds of the works, at their measured heights.
// HEIGHTS: the tower from its published floors: a 5.0 m ground floor and eleven floors of 3.9 m to a 47.9 m roof, the
// middle of the plan rising two floors higher (the architect's render) to 55.7 m with the parapet.
// FROM PHOTOGRAPHS (Google Street View on Mount Poonamallee Road, February 2026; TIDCO's render) AND ESRI IMAGERY
// (Vantor, 20 February 2026): blue reflective glass with rounded corners and thin dark bands at every floor, the
// two-storey base in white and grey vertical stripes, a cut-out terrace near the top of the north face, solar panels
// on the roof; the park's loop of curved paths round a pavilion; the site's terracotta-red entrance arch on Mount
// Poonamallee Road; the cleared plot west of the tower with the works' site office.
// ILLUSTRATED: the stepped heights, the terrace cut-out, the base stripes' rhythm, plant; the works on the cleared plot
// west of the tower at foundation stage (it is probably The Cube's plot: its construction stage in November 2026 is not
// published); lamps and planting. The words on the entrance arch could not be read, so it carries no letters.
// Sources: tidco.com Fintech City pages (Phase 1, the tower: 2 basements, podiums and floors, LEED Platinum); PTI via
// NewsDrum and DT Next, 2 March 2026 (inauguration, 5.56 lakh sq ft, two basements, a ground and eleven floors);
// The Federal (foundation stone); Trade Brains, 20 October 2026 (110 acres, the plan); buildwatchnews.com (The Cube,
// allotments); tidco.com tenders (auction, July 2026); Google Street View; Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type V2, at, axes, centreOf, compass, facade, inset, mass, minor, ringArea, ringEdges, seat,
  solar, warm,
} from './_campus';
import { plant } from './_modern';
import { cabins, claimed, excavator, heap, hoarding, siteRings } from './_itparks';
import { pilingRig, rebarYard } from './_towersres';

const ID = { TOWER: 'w1383486893', PARK: 'w1383486898', PAVILION: 'oea2b080d-4aa9-44' };
const GF = 5.0, FL = 3.9, FLOORS = 11, PAR = 1.4;

const blue: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.45, mode: 'office', floor: FL, bay: 3.2, mullion: 3.2,
  mw: 0.08, md: 0.12, frame: 'steel', band: 0.45, spandrel: 'black', wall: 'darkGlass' };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2026);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];
  const done = new Set<string>();
  const notes: string[] = [];

  // ---------------------------------------------------------------- the Fintech Tower
  const tf = kit.feature(lm, ID.TOWER);
  const tower = tf?.ring && tf.ring.length >= 3 ? tf.ring : null;
  if (tower) { done.add(ID.TOWER); fintechTower(C, tower, north); } else notes.push('The Fintech Tower w1383486893 is not in the record.');

  // ---------------------------------------------------------------- the park: its pavilion, lamps round the loop, trees
  const pk = kit.feature(lm, ID.PARK);
  const pv = kit.feature(lm, ID.PAVILION);
  if (pv?.ring && pv.ring.length >= 3) { done.add(ID.PAVILION); pavilion(C, pv.ring); }
  if (pk?.ring && pk.ring.length >= 3) {
    const lampPost = M.unit('box', 'darkSteel'), lampHead = M.unit('box', 'lamp', false);
    for (const e of ringEdges(pk.ring, 20)) {
      for (let u = 6; u < e.len - 4; u += 22) {
        const p = at(e, u, -2), g = M.g(p[0], p[1]);
        M.put(lampPost, p[0], g - 0.3, p[1], 0, 0.12, 5.3, 0.12);
        M.put(lampHead, p[0], g + 5.0, p[1], 0, 0.5, 0.25, 0.5);
      }
    }
    // shade trees along the park's edges and a few on its lawns, clear of the pavilion
    const pc = pv?.ring ? centreOf(pv.ring) : centreOf(pk.ring);
    for (const e of ringEdges(pk.ring, 20)) for (let u = 10; u < e.len - 8; u += 20) { const p = at(e, u, -6); C.grove.tree(p[0], p[1], 3.2 + M.rand() * 1.2); }
    for (let k = 0; k < 10; k++) {
      const t = (k / 10) * Math.PI * 2, p: V2 = [pc[0] + Math.cos(t) * 32, pc[1] + Math.sin(t) * 22];
      if (insideRing(p, pk.ring)) C.grove.tree(p[0], p[1], 2.6 + M.rand());
    }
  }

  // ---------------------------------------------------------------- the works on the cleared plot west of the tower
  let works: V2[] = [];
  if (tower) {
    // the plot: about 75 by 85 m west of the tower, square to the tower's west face (imagery)
    const wf = ringEdges(tower, 10).filter((e) => dot(e.n, [-east[0], -east[1]]) > 0.8).sort((a, b) => b.len - a.len)[0];
    if (wf) {
      const a = at(wf, -25, 30), b = at(wf, wf.len + 25, 30), c = at(wf, wf.len + 25, 110), d = at(wf, -25, 110);
      works = [a, b, c, d].every((p) => insideRing(p, site)) ? [a, b, c, d] : [];
      if (works.length) cuttingWorks(C, works, wf);
    }
  }

  // ---------------------------------------------------------------- every other building: the site offices and sheds
  // only the cluster by the works and the tower still stands: the sheds the 2023 survey caught elsewhere on the
  // site are gone in the February 2026 imagery (open plots, roads and the park)
  const near = (p: V2) => (works.length >= 3 && insideRing(p, inset(works, -45))) || (!!tower && insideRing(p, inset(tower, -30)));
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    if (tower && insideRing(centreOf(f.ring), inset(tower, -3))) continue;
    if (!near(centreOf(f.ring))) continue;
    done.add(f.id);
    const h = f.bh ?? f.h ?? 4;
    // the works' cabins: white walls under blue roofs, one or two high
    if (ringArea(f.ring) < 400) siteCabin(C, f.ring, Math.min(h, 7.5));
    else minor(C, f.ring, h, { wall: 'offwhite' });
  }

  // ---------------------------------------------------------------- the entrance arch on Mount Poonamallee Road
  const road = ringEdges(site, 40).filter((e) => dot(e.n, north) > 0.6).sort((a, b) => b.len - a.len)[0];
  if (road && tower) {
    // the arch stands where the road edge passes the tower's east side
    // (Street View: the arch stands on the road in front of the tower's north face)
    const tc = centreOf(tower);
    let best = road.len / 2, bd = Infinity;
    for (let u = 10; u < road.len - 10; u += 1) { const p = at(road, u); const d = Math.hypot(p[0] - tc[0], p[1] - tc[1]); if (d < bd) { bd = d; best = u; } }
    arch(C, road, best);
  }

  C.build(group);
  notes.unshift('Fintech City (November 2026): the Fintech Tower complete on its OSM footprint, blue glass with rounded corners and dark floor bands over a striped two-storey base (48 to 56 m from its published floors); the central park with its pavilion and lamps; the works\' site offices at their measured heights; a construction site at foundation stage on the cleared plot west of the tower (probably The Cube, illustrated); the terracotta entrance arch on Mount Poonamallee Road. The rest of the township is still open plots.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

/**
 * The Fintech Tower: a two-storey base in white and grey vertical stripes, eleven floors of blue glass with dark bands
 * and rounded corners (the OSM outline carries them), the middle of the plan two floors higher, a cut-out terrace near
 * the top of the north face, a dark crown band, solar panels and plant.
 */
function fintechTower(C: Campus, ring: V2[], north: V2) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const roof = y0 + GF + FL * FLOORS;
  mass(M, ring, y0, roof, { facade: null, body: 'darkGlass', parapet: PAR, base, roof: 'concrete', coping: 'steel' });
  for (const e of ringEdges(ring, 0.8)) {
    // the striped base: white and grey vertical panels, glass in between at the entrances
    const n = Math.max(1, Math.round(e.len / 1.6));
    for (let j = 0; j < n; j++) {
      const u0 = (e.len * j) / n, u1 = (e.len * (j + 1)) / n;
      M.wallQuad(j % 3 === 0 ? 'white' : j % 3 === 1 ? 'darkConcrete' : warm('glass'), e, u0, u1, y0, y0 + GF + FL, 0.05);
    }
    facade(M, e, y0 + GF + FL, roof, blue);
  }
  // the middle of the plan, two floors higher (the render's taller centre): a box over the middle of the footprint
  const ax = axes(ring);
  const mid = ax.cut(ax.u0 + (ax.u1 - ax.u0) * 0.25, ax.u1 - (ax.u1 - ax.u0) * 0.25, ax.v0 + (ax.v1 - ax.v0) * 0.22, ax.v1 - (ax.v1 - ax.v0) * 0.22);
  if (mid.length >= 3 && ringArea(mid) > 300) {
    mass(M, mid, roof, roof + 2 * FL, { facade: null, body: 'darkGlass', parapet: PAR, base: roof - 0.2, roof: 'concrete', coping: 'steel' });
    for (const e of ringEdges(mid, 1)) facade(M, e, roof, roof + 2 * FL, blue);
    solar(M, inset(mid, 2), roof + 2 * FL + 0.15, { share: 0.75, margin: 0.5, seg: 6 });
  }
  plant(M, inset(ring, 4), roof, { density: 0.25, avoid: [[centreOf(ring), 14]] });
  // the cut-out terrace near the top of the north face: a dark recess over two floors with a rail
  const nf = ringEdges(ring, 10).filter((e) => e.n[0] * north[0] + e.n[1] * north[1] > 0.6).sort((a, b) => b.len - a.len)[0];
  if (nf) {
    const u0 = nf.len * 0.1, u1 = nf.len * 0.38, y = roof - 2 * FL;
    M.wallBox('black', nf, u0, u1, y, roof - 0.2, 0.3, 0.08);
    M.wallBox('grass', nf, u0 + 0.5, u1 - 0.5, y, y + 0.7, 0.8, 0.1);
    M.G.beam('steel', [...at3(nf, u0, 0.45, y + 1.1)], [...at3(nf, u1, 0.45, y + 1.1)], 0.06, 0.06);
  }
}

function at3(e: Edge, u: number, off: number, y: number): [number, number, number] { const p = at(e, u, off); return [p[0], y, p[1]]; }

/** The park's pavilion on its footprint: a ring of slim columns under a low pyramid roof on a stone plinth. */
function pavilion(C: Campus, ring: V2[]) {
  const M = C.M;
  const st = seat(M, ring), c = centreOf(ring);
  const r = Math.sqrt(ringArea(ring) / Math.PI) * 0.75;
  M.G.post('granite', c[0], c[1], st.lo - 0.4, st.y + 0.6, r + 1.2, r + 1.4, 16);
  for (let k = 0; k < 10; k++) { const t = (k / 10) * Math.PI * 2; M.G.post('white', c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r, st.y + 0.6, st.y + 4.4, 0.22, 0.22, 6); }
  M.G.post('roofRed', c[0], c[1], st.y + 4.4, st.y + 6.6, r + 1.6, 0.4, 10);
  M.G.post('white', c[0], c[1], st.y + 4.2, st.y + 4.5, r + 1.7, r + 1.7, 10);
}

/** A two-storey stack of porta cabins on a footprint: white walls, blue roof, a row of windows on each level. */
function siteCabin(C: Campus, ring: V2[], h: number) {
  const M = C.M;
  const st = seat(M, ring), levels = h > 5 ? 2 : 1, top = st.y + levels * 2.8;
  M.G.walls('white', ring, st.lo - 0.4, top);
  M.G.cap('roofBlue', ring, top + 0.1, 1);
  for (const e of ringEdges(ring, 3)) {
    const n = Math.max(1, Math.floor(e.len / 2.4));
    for (let lv = 0; lv < levels; lv++) for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) * e.len) / n;
      M.wallQuad(M.rand() < 0.4 ? warm('darkGlass') : 'darkGlass', e, u - 0.5, u + 0.5, st.y + lv * 2.8 + 1.0, st.y + lv * 2.8 + 1.9, 0.04);
    }
  }
}

/** The works on the cleared plot: blue hoarding, a piling rig and an excavator, spoil, a rebar yard, site cabins. */
function cuttingWorks(C: Campus, works: V2[], wf: Edge) {
  const M = C.M;
  hoarding(C, works, { h: 3.0, mat: 'boxBlue', band: 'white', closed: true, gaps: [[at(wf, wf.len / 2, 30), 6]] });
  const c = centreOf(works), yaw = Math.atan2(wf.t[1], wf.t[0]);
  // the excavated ground: a darker earth pad (a raised surface, so it does not fight the tiles' ground)
  M.G.prism('sand', inset(works, 6), M.g(c[0], c[1]) - 0.3, M.g(c[0], c[1]) + 0.12, 'sand');
  pilingRig(M, c[0] + wf.n[0] * -10, c[1] + wf.n[1] * -10, yaw, { h: 22 });
  excavator(C, c[0] + wf.t[0] * 18, c[1] + wf.t[1] * 18, -yaw + 0.8, { reach: 5.5 });
  heap(C, [c[0] - wf.t[0] * 22 + wf.n[0] * -20, c[1] - wf.t[1] * 22 + wf.n[1] * -20], 7, 3.4, { mat: 'sand' });
  rebarYard(M, c[0] + wf.t[0] * 20 + wf.n[0] * -25, c[1] + wf.t[1] * 20 + wf.n[1] * -25, yaw, { lx: 14, lz: 8 });
  cabins(C, c[0] - wf.t[0] * 25 + wf.n[0] * 22, c[1] - wf.t[1] * 25 + wf.n[1] * 22, -yaw, 4, { wall: 'white', roof: 'roofBlue' });
}

/** The site's entrance arch on the road edge at u: two terracotta-red piers carrying a deep beam, a blank white panel on it. */
function arch(C: Campus, road: Edge, u: number) {
  const M = C.M;
  const yaw = -Math.atan2(road.t[1], road.t[0]);
  const p0 = at(road, u - 8, -2), p1 = at(road, u + 8, -2), m = at(road, u, -2), g = M.g(m[0], m[1]);
  for (const p of [p0, p1]) M.G.box('terracotta', p[0], g + 3.6, p[1], 1.8, 8.4, 1.8, yaw);
  M.G.box('terracotta', m[0], g + 7.4, m[1], 17.8, 1.8, 1.8, yaw);
  M.G.box('white@0.5', m[0] + road.n[0] * 0.92, g + 7.4, m[1] + road.n[1] * 0.92, 6.0, 1.2, 0.08, yaw);
}

function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
