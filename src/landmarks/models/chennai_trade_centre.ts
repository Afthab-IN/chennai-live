// Chennai Trade Centre (OSM way 28224960), Mount Poonamallee Road, Nandambakkam: the exhibition and convention complex
// of the Tamil Nadu Trade Promotion Organisation (a joint venture of ITPO and TIDCO), 34.6 acres. The first phase
// (architect C. R. Narayana Rao) opened in January 2001: pillarless air-conditioned steel halls 6 m clear inside (Hall 1
// and Halls 2 and 3, each split in two, 1,760 to 4,400 sq m), and the Convention Centre of 1 November 2004 (2,000
// seats in two halls, under a blue pyramid roof, entered through a deep porch on tall columns). The New Building of the
// expansion (TNTPO, estimated at Rs 289 to 309 crore; in use by August 2024) closes the site on the south-west: a 215 m by 41 m
// exhibition hall on the lower level and a 100 m hall, a food court and Conference Halls A, B and C on the upper level,
// a 4,000-seat convention hall (3,712 sq m), lifts and stairs in white pylons at both ends, escalators behind the
// glazed front, and a seven-storey multi-level car park at its north-west end. Its front: a white parapet band with
// CHENNAI TRADE CENTRE and the Tamil name, rust-coloured fin screens on the upper level, a glazed curtain wall and a
// projecting entrance frame of rust-red diamond lattice round a pale jali panel, over a round fountain on a
// roundabout at the end of the main drive from the gate.
//
// MAPPED (read from the record at build time): the outline w28224960; Hall-1 w369648064, Hall-2 & 3 w369034034, the
// Convention Centre w369648063, the Administrative office w369033949, Utility w369034029 and the New Building
// w1383486899 on their footprints; every other building and footprint the tiles leave to the model at its 2.5D height
// (the plaza pavilions, the service sheds and the treatment plant building); the main drive w369641082 and
// w369641099 from the Main Gate (palms and lamps), the plaza fountain w369033944, the car park w369641081.
// TRACED (Esri World Imagery, WorldView-3, 4 March 2026): the Convention Centre's square main hall under its blue
// pyramid and the porch canopy on its north-west; the New Building's long white roof, the flat roof of the front zone
// with its plant, the car park deck at the north-west end, the entrance block and the roundabout; the solar panels
// covering Hall-1's roof; the light blue roof of Halls 2 and 3.
// FROM PHOTOGRAPHS: the New Building's front (CII event layout plan, July 2025, with its site plan: the car park, the
// roundabout, the service road and the ramp); the old halls' cream walls with grey pilasters and grey metal upper walls,
// the name sign on the hall roof, the maroon steel gates on granite piers, the name board on Mount Poonamallee Road and
// the green railing on the frontage (Wikimedia Commons, 2018-2021); the Convention Centre porch (Commons "Infossible").
// ILLUSTRATED: storey heights (the New Building's 20 m front from its two levels; 2.5D gives 17.6 m as an average over
// roof and deck), the fin and lattice rhythm, the back's shutters, the porch's column count, flags, lamps and trees.
// The Fintech City construction site w1530042363 in the record is its own landmark (fintech_city) and is not built
// here; the Madras War Cemetery (F6a) lies 450 m east, outside this outline.
// Sources: OSM; Google Open Buildings 2.5D; Esri World Imagery (4 Mar 2026); chennaitradecentre.in (halls, the New
// Building, fact sheet of 13 Aug 2024); CII Surface and Coating Expo layout plan (17-19 July 2025, ciisce.in); Wikipedia
// "Chennai Trade Centre"; DT Next (2023, the Karunanidhi convention centre announcement citing the 12,000 sq m
// structure under construction); Wikimedia Commons, Category:Chennai Trade Centre.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, type V3, axes, centreOf, ringEdges, warm, plant } from './_campus';
import { medSite, gantry } from './_medcampus';
import { block, fins, mass, parkingDeck, sign, PRESETS } from './_modern';
import { boundary, label } from './_univ';
import { flatGeo, lampsAlong, yawTo } from './_leisure';
import { inside, ringDist } from './_airport';

const ID = {
  HALL1: 'w369648064', HALL23: 'w369034034', CONV: 'w369648063', ADMIN: 'w369033949', UTIL: 'w369034029', NEW: 'w1383486899',
  STP: 'w1238608326', DRIVE: ['w369641082', 'w369641099'], FOUNTAIN: 'w369033944', PARKING: 'w369641081',
};
// ---------------------------------------------------------------- traced from the imagery (model frame, metres)
/** the Convention Centre's main hall under the blue pyramid */
const CONV_HALL: V2[] = [[-6.8, -45.7], [38.2, -53.5], [38.0, -106.2], [-19.4, -103.4]];
/** the porch canopy on the north-west of the Convention Centre */
const PORCH: V2[] = [[-13.6, -10.1], [2.6, -28.9], [-25.1, -51.9], [-40.8, -34.8]];
/** the roundabout with the fountain in front of the New Building's entrance */
const ROUND: V2 = [53.7, 13.4];
/** a point on the New Building's car park deck (north-west end) */
const MLCP_HINT: V2 = [190, 120];
/** the Main Gate on Mount Poonamallee Road (OSM points "Main Gate", not in the record's features) */
const MAIN_GATE: V2 = [-231.8, 161.4];

const sub2 = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const len2 = (a: V2) => Math.hypot(a[0], a[1]);
const unit2 = (a: V2): V2 => { const l = len2(a) || 1; return [a[0] / l, a[1] / l]; };
const dot2 = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 2001);
  const { group, C, M } = S;
  const G = M.G, rand = M.rand, notes: string[] = [];
  const site = S.site;
  const taken: V2[][] = [];

  // ================================================================ the New Building (2024)
  const nbF = S.byId(ID.NEW);
  if (nbF?.ring) {
    S.done.add(nbF.id);
    newBuilding(S, nbF.ring, taken, notes);
  }

  // ================================================================ the first-phase halls (2001)
  for (const [id, name, roof] of [[ID.HALL1, 'Hall 1', 'solar'], [ID.HALL23, 'Halls 2 and 3', 'glass']] as [string, string, string][]) {
    const f = S.byId(id);
    if (!f?.ring) continue;
    S.done.add(f.id);
    oldHall(M, f.ring, S.hOf(f, 12), roof === 'solar');
    taken.push(f.ring);
    if (id === ID.HALL1) {
      // the name on a frame over the roof edge facing Mount Poonamallee Road
      const toRoad = unit2(sub2(MAIN_GATE, centreOf(f.ring)));
      const e = ringEdges(f.ring, 10).sort((a, b) => dot2(b.n, toRoad) - dot2(a.n, toRoad))[0];
      if (e) {
        const y = M.under(f.ring).mid + S.hOf(f, 12) + 0.6, p: V2 = [e.a[0] + e.t[0] * e.len * 0.5 - e.n[0] * 1.5, e.a[1] + e.t[1] * e.len * 0.5 - e.n[1] * 1.5];
        for (const s of [-1, 1]) G.post('darkSteel', p[0] + e.t[0] * s * 7, p[1] + e.t[1] * s * 7, y - 1, y + 2.6, 0.12, 0.12, 4);
        sign(M, 'CHENNAI TRADE CENTRE', { at: p, y: y + 0.5, n: e.n, h: 1.5, mat: 'white@0.5', panel: 'paintBlue', pad: 0.35, maxW: 16 });
      }
    }
    notes.push(`${name} (2001) on ${f.id}: cream walls with paired grey pilasters, grey metal upper walls and a low roof${roof === 'solar' ? ' now covered with solar panels' : ' in light blue sheet'}.`);
  }

  // ================================================================ the Convention Centre (2004) and its porch
  const conv = S.byId(ID.CONV);
  if (conv?.ring) {
    S.done.add(conv.id);
    convention(S, conv.ring);
    taken.push(conv.ring);
    notes.push('The Convention Centre (2004): the square main hall under a blue pyramid roof, lower blocks round it with roof plant, and the deep porch on tall steel-clad columns with its thick curved fascia.');
  }

  // ================================================================ the other buildings the tiles leave to the model
  let nb = 0;
  for (const b of S.blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    nb++;
    taken.push(b.ring!);
    const h = S.hOf(b, 4.5), A = Math.abs(area(b.ring!));
    if (b.id === ID.ADMIN) { block(M, b.ring!, h, 'punchedOffice', { wall: 'cream', floor: 3.4, facade: { ...PRESETS.punchedOffice, wall: 'cream', floor: 3.4, bay: 3.2, win: [1.6, 1.5] } }); continue; }
    if (b.id === ID.UTIL || b.id === ID.STP) { block(M, b.ring!, h, 'plant', { wall: 'darkConcrete' }); continue; }
    block(M, b.ring!, h, A < 60 ? 'house' : 'punchedOffice', { wall: 'cream', palette: ['cream', 'offwhite'] });
  }
  notes.push(`${nb} other buildings: the Administrative office, the utility block, the treatment plant building and the small pavilions and sheds at their 2.5D heights.`);

  // ================================================================ the roundabout, the plaza fountain, the main drive
  if (inside(ROUND, site)) roundabout(S, ROUND);
  const fnt = S.byId(ID.FOUNTAIN)?.ring;
  if (fnt && fnt.length >= 5) {
    const c = centreOf(fnt), r = Math.max(...fnt.map((p) => len2(sub2(p, c)))), y = M.g(c[0], c[1]);
    G.post('granite', c[0], c[1], y - 0.4, y + 0.55, r + 0.4, r + 0.5, 20);
    G.post('water', c[0], c[1], y + 0.5, y + 0.58, r - 0.1, r - 0.1, 20);
    G.post('white', c[0], c[1], y + 0.58, y + 1.6, 0.5, 0.7, 8);
    G.add('white@0.4', flatGeo(new THREE.ConeGeometry(0.9, 2.2, 8, 1, true).translate(c[0], y + 2.6, c[1])));
  }
  // palms along the drive's median and lamps on both sides
  const drives = ID.DRIVE.map((id) => S.byId(id)?.line).filter((l): l is V2[] => !!l && l.length >= 2).map((l) => l.filter((p) => inside(p, site)));
  const free = (p: V2, pad = 2) => inside(p, site) && !taken.some((r) => inside(p, r) || ringDist(p, r) < pad);
  if (drives.length === 2 && drives[0].length >= 2 && drives[1].length >= 2) {
    const mid = medianOf(drives[0], drives[1]);
    for (let s = 6; s < lineLen(mid) - 6; s += 13) {
      const p = alongL(mid, s);
      if (free(p, 4) && len2(sub2(p, ROUND)) > 18) C.grove.palm(p[0], p[1], 9 + rand() * 2.5);
    }
  }
  const nl = lampsAlong(M, drives.filter((l) => l.length >= 2), { step: 24, off: 5.5, head: 'lantern', h: 8.5, post: 'darkSteel', avoid: (p) => !free(p, 1) });
  notes.push(`The main drive from the Main Gate to the roundabout: palms on its median and ${nl} lamps.`);

  // ================================================================ the frontage on Mount Poonamallee Road, the gates, the name board
  const toRoad = unit2(sub2(MAIN_GATE, [0, 0]));
  const front = ringEdges(site, 20).filter((e) => dot2(e.n, toRoad) > 0.55 && ringDist(MAIN_GATE, [e.a, e.b]) < 140);
  for (const e of front) {
    const line: V2[] = [e.a, e.b];
    boundary(M, line, 0.7, { mat: 'paintMaroon', cop: 'white', t: 0.35, step: 24, gaps: [[MAIN_GATE, 7.5], [[-286.3, 13.2], 6]], rail: 'paintGreen', railH: 1.1 });
  }
  if (inside(MAIN_GATE, site) || ringDist(MAIN_GATE, site) < 6) {
    const e = front.sort((a, b) => ringDist(MAIN_GATE, [a.a, a.b]) - ringDist(MAIN_GATE, [b.a, b.b]))[0];
    const n: V2 = e ? e.n : toRoad;
    mainGate(S, MAIN_GATE, n);
    // Gate 2, the service entry (OSM points "Gate 2"): two granite piers and maroon leaves, shut
    const g2: V2 = [-286.3, 13.2], t2: V2 = [n[1], -n[0]], y2 = M.g(g2[0], g2[1]), yaw2 = yawTo(t2[0], t2[1]);
    for (const s of [-1, 1]) {
      const q: V2 = [g2[0] + t2[0] * s * 5.2, g2[1] + t2[1] * s * 5.2];
      G.box('darkGranite', q[0], y2 + 0.9, q[1], 0.9, 2.6, 0.9, yaw2);
      G.box('paintMaroon', g2[0] + t2[0] * s * 2.4, y2 + 0.95, g2[1] + t2[1] * s * 2.4, 4.6, 1.8, 0.1, yaw2);
    }
    notes.push('The Main Gate on Mount Poonamallee Road with maroon steel gates on granite piers, and the dark grey name board on the frontage in Tamil and English with the address line (no logo), on a low maroon wall with the green railing.');
  }

  // ================================================================ the car park by Gate 2 and trees in the gardens
  const pk = S.byId(ID.PARKING)?.ring;
  if (pk && pk.length >= 3) { const c = centreOf(pk); parkCarsIn(S, pk, M.g(c[0], c[1]) + 0.02, 0.55); }
  let nt = 0;
  for (let x = -300; x <= 370; x += 11) {
    for (let z = -185; z <= 210; z += 11) {
      const p: V2 = [x + (rand() - 0.5) * 6, z + (rand() - 0.5) * 6];
      if (!inside(p, site) || ringDist(p, site) < 3 || !free(p, 6) || len2(sub2(p, ROUND)) < 20) continue;
      if (drives.some((l) => l.some((q, i) => i > 0 && segD(p, l[i - 1], q) < 8))) continue;
      // the old halls' gardens and the frontage are planted; the New Building's forecourt is open lawn
      if (p[0] > 40 && rand() < 0.8) continue;
      if (rand() > 0.32) continue;
      if (rand() < 0.3) C.grove.palm(p[0], p[1], 8 + rand() * 4); else C.grove.tree(p[0], p[1], 3 + rand() * 2.5, 7 + rand() * 4);
      nt++;
    }
  }
  notes.push(`${nt} trees and palms in the gardens (illustrated).`);

  C.build(group);
  notes.unshift('Chennai Trade Centre, Nandambakkam: the 2001 halls, the 2004 Convention Centre and the New Building of 2024 with its car park, as they stand in November 2026.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== helpers

type Site = ReturnType<typeof medSite>;
type Mdl = Site['M'];

function area(r: V2[]): number { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function segD(p: V2, a: V2, b: V2): number {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz;
  const t = L > 0 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
}
function lineLen(l: V2[]): number { let s = 0; for (let i = 1; i < l.length; i++) s += len2(sub2(l[i], l[i - 1])); return s; }
function alongL(l: V2[], s: number): V2 {
  for (let i = 0; i + 1 < l.length; i++) {
    const L = len2(sub2(l[i + 1], l[i]));
    if (s <= L) { const t = s / Math.max(L, 1e-6); return [l[i][0] + (l[i + 1][0] - l[i][0]) * t, l[i][1] + (l[i + 1][1] - l[i][1]) * t]; }
    s -= L;
  }
  return l[l.length - 1];
}
/** The line midway between two roughly parallel polylines (the median of a dual carriageway). */
function medianOf(a: V2[], b: V2[]): V2[] {
  const out: V2[] = [];
  const L = lineLen(a);
  for (let s = 0; s <= L; s += 6) {
    const p = alongL(a, s);
    let best: V2 = p, bd = Infinity;
    for (let i = 0; i + 1 < b.length; i++) {
      const q0 = b[i], q1 = b[i + 1], dx = q1[0] - q0[0], dz = q1[1] - q0[1], LL = dx * dx + dz * dz;
      const t = LL > 0 ? Math.max(0, Math.min(1, ((p[0] - q0[0]) * dx + (p[1] - q0[1]) * dz) / LL)) : 0;
      const q: V2 = [q0[0] + dx * t, q0[1] + dz * t], d = len2(sub2(p, q));
      if (d < bd) { bd = d; best = q; }
    }
    if (bd < 30) out.push([(p[0] + best[0]) / 2, (p[1] + best[1]) / 2]);
  }
  return out;
}
/** Keep the part of a ring on the side of the line through p where (q - p) . n <= 0. */
function clipSide(r: V2[], p: V2, n: V2): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length];
    const da = (a[0] - p[0]) * n[0] + (a[1] - p[1]) * n[1], db = (b[0] - p[0]) * n[0] + (b[1] - p[1]) * n[1];
    if (da <= 0) out.push(a);
    if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

function parkCarsIn(S: Site, ring: V2[], y: number, share: number) {
  const M = S.M, A = axes(ring);
  for (let v = A.v0 + 2.5; v < A.v1 - 2.5; v += 5.5) {
    for (let u = A.u0 + 1.5; u < A.u1 - 1.5; u += 2.6) {
      const p = A.P(u, v);
      if (!inside(p, ring) || M.rand() > share) continue;
      const n = A.P(u, v + 1);
      M.fleet.car('car', p[0], y, p[1], n[0] - p[0], n[1] - p[1], (['busWhite', 'black', 'boxGrey', 'red', 'busBlue', 'boxWhite'] as MKey[])[Math.floor(M.rand() * 6)]);
    }
  }
}

// ================================================================================================== the first-phase halls

/** A 2001 steel hall: cream lower walls with paired grey pilasters, a grey metal band above, a low gable roof. */
function oldHall(M: Mdl, ring: V2[], h: number, solarRoof: boolean) {
  const G = M.G, st = M.under(ring), y0 = st.mid, eave = y0 + h - 1.6, rise = 1.6;
  G.walls('cream', ring, st.lo - 1.5, y0 + 6.2);
  G.walls('cladding', ring, y0 + 6.2, eave);
  const pil = M.unit('proud', 'darkConcrete'), cap = M.unit('proud', 'stone');
  for (const e of ringEdges(ring, 3)) {
    M.wallQuad('darkConcrete', e, 0, e.len, st.lo - 1.0, y0 + 0.4, 0.04);
    M.wallQuad('stone', e, 0, e.len, y0 + 6.0, y0 + 6.4, 0.08);
    // the ribbed metal band: a darker joint every 3.6 m
    const nr = Math.max(1, Math.floor(e.len / 3.6));
    for (let k = 1; k < nr; k++) M.wallQuad('steel', e, (e.len * k) / nr - 0.08, (e.len * k) / nr + 0.08, y0 + 6.4, eave, 0.04);
    // pilasters every 7.5 m (paired, drawn as one wide pier with a groove) with a capital, and a door bay now and then
    const n = Math.max(1, Math.round(e.len / 7.5));
    for (let k = 0; k <= n; k++) {
      const u = (e.len * k) / n, uu = Math.max(0.6, Math.min(e.len - 0.6, u)), p: V2 = [e.a[0] + e.t[0] * uu, e.a[1] + e.t[1] * uu];
      M.onWall(pil, p[0], y0 - 0.2, p[1], e.n, 1.5, 6.4, 0.32);
      M.onWall(cap, p[0], y0 + 5.9, p[1], e.n, 1.8, 0.45, 0.42);
      if (k < n && (k % 4 === 1)) M.wallQuad('darkSteel', e, u + 2.2, u + 5.3, y0, y0 + 4.2, 0.05);
    }
  }
  // the low gable roof over the oriented box, in light blue sheet (Halls 2 and 3) or under solar tables (Hall 1)
  const A = axes(ring);
  const vm = (A.v0 + A.v1) / 2, P = (u: number, v: number, y: number): V3 => { const q = A.P(u, v); return [q[0], y, q[1]]; };
  const roofMat: MKey = solarRoof ? 'cladding' : 'glass';
  for (const [va, vb] of [[A.v0 - 0.4, vm], [A.v1 + 0.4, vm]]) {
    const q = A.P(0, va), c = A.P(0, vm);
    G.quad(roofMat, P(A.u0 - 0.4, va, eave), P(A.u1 + 0.4, va, eave), P(A.u1 + 0.4, vb, eave + rise), P(A.u0 - 0.4, vb, eave + rise), [q[0] - c[0], 3, q[1] - c[1]]);
  }
  for (const u of [A.u0, A.u1]) {
    const q = A.P(u, vm), c = A.P((A.u0 + A.u1) / 2, vm);
    G.triF('cladding', P(u, A.v0, eave), P(u, A.v1, eave), P(u, vm, eave + rise), [q[0] - c[0], 0, q[1] - c[1]]);
  }
  if (solarRoof) {
    // solar tables in rows along both slopes, lifted to follow the pitch
    // tables of panels as flat quads on the slope (2 triangles each)
    for (let v = A.v0 + 1.5; v < A.v1 - 1.0; v += 2.4) {
      const ya = eave + rise * (1 - Math.abs(v - vm) / (vm - A.v0)) + 0.25, yb = eave + rise * (1 - Math.abs(v + 2.0 - vm) / (vm - A.v0)) + 0.25;
      for (let u = A.u0 + 1.5; u < A.u1 - 5.4; u += 4.2) G.quad('boxBlue', P(u, v, ya), P(u + 3.9, v, ya), P(u + 3.9, v + 2.0, yb), P(u, v + 2.0, yb), [0, 1, 0]);
    }
  }
}

// ================================================================================================== the Convention Centre

function convention(S: Site, ring: V2[]) {
  const M = S.M, G = M.G, st = M.under(ring), y0 = st.mid;
  // the porch is carved off the outline along its inner edge; the rest is the building's lower blocks
  const pIn0 = PORCH[1], pIn1 = PORCH[2];
  const inDir = unit2(sub2(pIn1, pIn0)), toPorch = unit2(sub2(centreOf(PORCH), centreOf([pIn0, pIn1])));
  const nCut: V2 = [-inDir[1], inDir[0]], nC: V2 = dot2(nCut, toPorch) > 0 ? nCut : [-nCut[0], -nCut[1]];
  const body = clipSide(ring, pIn0, nC);
  if (body.length >= 3) {
    mass(M, body, y0, y0 + 7.6, { facade: (e) => (e.len > 6 ? { kind: 'ribbon', wall: 'cream', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.3, mode: 'office', floor: 3.8, band: 1.6, spandrel: 'cream', bay: 5 } : null), body: 'cream', parapet: 0.9, roof: 'concrete', coping: 'offwhite' });
    plant(M, body, y0 + 7.6, { density: 0.22, avoid: [[centreOf(CONV_HALL), 34]] });
  }
  // the main hall: walls up to the eaves and the blue pyramid
  const hall = CONV_HALL, eave = y0 + 10.8, apex = y0 + 18.2, c = centreOf(hall);
  G.walls('cream', hall, y0 + 6, eave);
  for (const e of ringEdges(hall, 2)) { M.wallQuad('offwhite', e, 0, e.len, eave - 0.6, eave, 0.08); M.wallQuad('darkGlass', e, e.len * 0.2, e.len * 0.8, eave - 2.2, eave - 0.9, 0.06); }
  const out = hall.map((p) => [c[0] + (p[0] - c[0]) * 1.06, c[1] + (p[1] - c[1]) * 1.06] as V2);
  for (let i = 0; i < 4; i++) {
    const a = out[i], b = out[(i + 1) % 4], m: V2 = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]];
    G.triF('paintBlue', [a[0], eave, a[1]], [b[0], eave, b[1]], [c[0], apex, c[1]], [m[0], 4, m[1]]);
    G.beam('white', [a[0], eave + 0.05, a[1]], [c[0], apex + 0.05, c[1]], 0.25, 0.2);
  }
  G.post('white', c[0], c[1], apex - 0.3, apex + 1.6, 0.6, 0.2, 6);
  // the porch: a deep canopy with a thick curved fascia on tall slender columns
  porch(M, PORCH, y0);
}

function porch(M: Mdl, q: V2[], y0: number) {
  const G = M.G, top = y0 + 10.6, fas = 2.4;
  // the outer edge (q[3] -> q[0], away from the building) bows out in an arc
  const inner0 = q[1], inner1 = q[2], outer0 = q[0], outer1 = q[3];
  const ring: V2[] = [inner0, inner1, outer1];
  const om = unit2(sub2(centreOf([outer0, outer1]), centreOf([inner0, inner1])));
  for (let k = 1; k < 8; k++) {
    const t = k / 8, p: V2 = [outer1[0] + (outer0[0] - outer1[0]) * t, outer1[1] + (outer0[1] - outer1[1]) * t];
    const bow = Math.sin(t * Math.PI) * 4.5;
    ring.push([p[0] + om[0] * bow, p[1] + om[1] * bow]);
  }
  ring.push(outer0);
  G.walls('sand', ring, top - fas, top);
  G.cap('paintBlue', ring, top, 1);
  G.cap('darkConcrete', ring, top - fas, -1);
  // columns: two rows under the canopy
  const A = axes(ring);
  for (const fv of [0.3, 0.75]) for (const fu of [0.15, 0.38, 0.62, 0.85]) {
    const p = A.P(A.u0 + (A.u1 - A.u0) * fu, A.v0 + (A.v1 - A.v0) * fv);
    if (!inside(p, ring)) continue;
    G.post('steel', p[0], p[1], y0 - 0.3, top - fas, 0.35, 0.35, 8);
  }
  // the entrance behind: a terracotta wall with glazed doors (lit at night)
  const e: Edge = { a: inner0, b: inner1, t: unit2(sub2(inner1, inner0)), n: om, len: len2(sub2(inner1, inner0)), i: 0 } as Edge;
  M.wallQuad('terracotta', e, 2, e.len - 2, y0, top - fas - 0.2, 0.15);
  M.wallQuad(warm('darkGlass'), e, e.len * 0.3, e.len * 0.7, y0 + 0.2, y0 + 3.4, 0.2);
  M.put(M.unit('box', 'lamp', false), centreOf(ring)[0], top - fas - 0.25, centreOf(ring)[1], 0, 1.4, 0.15, 1.4);
}

// ================================================================================================== the New Building

/** The New Building on its footprint: the hall block, the car park, the front with its pylons, fins, glass and the
 * lattice entrance frame, the parapet band with the names, the back's shutters and the white roof. */
function newBuilding(S: Site, ring: V2[], taken: V2[][], notes: string[]) {
  const M = S.M, G = M.G, A = axes(ring);
  const [, vr] = A.U(ROUND), [um] = A.U(MLCP_HINT);
  const fs = vr > (A.v0 + A.v1) / 2 ? 1 : -1;         // the front is at v1 when fs = 1
  const ms = um > (A.u0 + A.u1) / 2 ? 1 : -1;         // the car park is at u1 when ms = 1
  const L = A.u1 - A.u0, Wd = A.v1 - A.v0;
  const uOf = (s: number) => (ms > 0 ? A.u0 + s : A.u1 - s);     // s from the south-east end
  const vOf = (t: number) => (fs > 0 ? A.v0 + t : A.v1 - t);     // t from the back
  const PP = (s: number, t: number): V2 => A.P(uOf(s), vOf(t));
  const box = (s0: number, s1: number, t0: number, t1: number) => A.cut(Math.min(uOf(s0), uOf(s1)), Math.max(uOf(s0), uOf(s1)), Math.min(vOf(t0), vOf(t1)), Math.max(vOf(t0), vOf(t1)));
  const st = M.under(ring), y0 = st.mid;
  const LP = 68;                               // the car park's length
  const Ls = L - LP;                           // the hall block from the south-east end
  const TOP = y0 + 20.0, PAR = 1.6;
  const hallRing = box(0, Ls, 0, Wd), parkRing = box(Ls, L, 0, Wd);
  // ---------------------------------------------------------------- the car park: seven open decks behind a fin screen
  if (parkRing.length >= 3) {
    parkingDeck(M, parkRing, y0, 7, 2.55, { roofCars: 0.12, roof: 'concrete', parapet: 1.2, facade: { ...PRESETS.parking, wall: 'offwhite', floor: 2.55, bay: 8 } });
    // the rust fin screen on the car park's front, continuing the hall's (photograph)
    const pfN = unit2(sub2(PP(Ls + LP / 2, Wd + 10), PP(Ls + LP / 2, Wd)));
    for (const e of ringEdges(parkRing, 10)) if (dot2(e.n, pfN) > 0.9) fins(M, e, y0 + 2.6, y0 + 7 * 2.55, { spacing: 1.4, depth: 0.7, width: 0.32, mat: 'terracotta@0.25', u0: 1, u1: e.len - 1, off: 0.25 });
    // the stair and lift head on the roof deck (seen in the imagery)
    const hp = PP(Ls + LP * 0.55, Wd * 0.5);
    G.box('offwhite', hp[0], y0 + 7 * 2.55 + 1.6, hp[1], 12, 3.2, 8, -A.ang);
    taken.push(parkRing);
  }
  // ---------------------------------------------------------------- the hall block
  if (hallRing.length < 3) return;
  taken.push(hallRing);
  mass(M, hallRing, y0, TOP, { facade: null, body: 'white', parapet: PAR, roof: 'concrete', coping: 'white', base: st.lo - 1.5 });
  // the white roof: a shallow arched roof over the exhibition halls (the back 48 m)
  arcRoof(M, PP, 3, Ls - 3, 2, 47, TOP + 0.2, 2.6);
  // plant on the flat roof of the front zone
  plant(M, box(6, Ls - 6, 50, Wd - 4), TOP, { density: 0.35, kinds: ['ahu', 'chiller', 'ahu', 'tank'] });
  // ---------------------------------------------------------------- the front
  // the front face: the longest edge of the hall block facing the front
  const frontN = unit2(sub2(PP(Ls / 2, Wd + 10), PP(Ls / 2, Wd)));
  const fe = ringEdges(hallRing, 5).filter((e) => dot2(e.n, frontN) > 0.9).sort((a, b) => b.len - a.len)[0];
  if (!fe) return;
  // put the facade on a straight line at the front edge's offset, from s = 0 to Ls
  const [, vf] = A.U(fe.a);
  const tf = fs > 0 ? vf - A.v0 : A.v1 - vf;
  const F = (s: number, d = 0): V2 => PP(s, tf + d);
  const face: Edge = { a: F(0), b: F(Ls), t: unit2(sub2(F(Ls), F(0))), n: frontN, len: Ls, i: 0 } as Edge;
  // the face itself: white, then the parts
  const ff = (f: number) => f * Ls;
  M.wallQuad('white', face, 0, Ls, y0 - 0.5, TOP + PAR, 0.02);
  // the two end pylons: white with a tall dark glass slot
  for (const [a, b] of [[0, 0.113], [0.887, 1]]) {
    M.wallBox('white', face, ff(a), ff(b), y0 - 0.3, TOP + PAR, 1.2);
    const sl0 = ff(a) + (ff(b) - ff(a)) * (a === 0 ? 0.55 : 0.12), sl1 = sl0 + (ff(b) - ff(a)) * 0.32;
    M.wallBox(warm('darkGlass'), face, sl0, sl1, y0 + 1.2, TOP - 0.6, 1.35);
  }
  // the fin screens on the upper level, rust red, over a recessed glazed ground level with columns
  const rust: MKey = 'terracotta@0.25';
  for (const [a, b] of [[0.124, 0.29], [0.73, 0.88]]) {
    M.wallBox('brick', face, ff(a), ff(b), y0 + 8.6, TOP - 0.4, 0.3);
    fins(M, face, y0 + 8.6, TOP - 0.4, { spacing: 1.25, depth: 0.85, width: 0.35, mat: rust, u0: ff(a) + 0.3, u1: ff(b) - 0.3, off: 0.3 });
    M.wallQuad(warm('darkGlass'), face, ff(a), ff(b), y0 + 0.4, y0 + 7.8, 0.05);
    const nc = Math.max(2, Math.round((ff(b) - ff(a)) / 9));
    for (let k = 0; k <= nc; k++) {
      const p = at2(face, ff(a) + ((ff(b) - ff(a)) * k) / nc, 1.6);
      G.box('cream', p[0], y0 + 4.2, p[1], 1.0, 9.2, 1.0, -Math.atan2(face.t[1], face.t[0]));
    }
  }
  // the glazed curtain wall between the screens (reflective by day, lit at night)
  M.wallQuad(warm('darkGlass'), face, ff(0.29), ff(0.73), y0 + 0.4, y0 + 8.6, 0.04);
  M.wallQuad('darkGlass', face, ff(0.29), ff(0.73), y0 + 8.6, TOP - 0.4, 0.04);
  for (let u = ff(0.29) + 4; u < ff(0.73) - 6; u += 13) M.wallQuad(warm('darkGlass'), face, u, u + 6, y0 + 10.5, y0 + 17.5, 0.05);
  for (let y = y0 + 3.8; y < TOP - 1; y += 3.4) M.wallBox('steel', face, ff(0.29), ff(0.73), y, y + 0.12, 0.1);
  for (let u = ff(0.29); u <= ff(0.73); u += 3.0) M.wallBox('steel', face, u, u + 0.1, y0 + 0.4, TOP - 0.4, 0.1);
  M.wallQuad(warm('glass'), face, ff(0.29) + 1, ff(0.73) - 1, y0 + 9.0, y0 + 9.8, 0.06);
  // the entrance frame: rust-red diamond lattice round a pale jali panel, projecting 4 m, with three doorways
  entranceFrame(M, face, ff(0.39), ff(0.635), y0, y0 + 15.8, 4.0);
  // the podium with steps along the front
  const pod = [F(-1, 0), F(Ls + 1, 0), F(Ls + 1, 6), F(-1, 6)];
  G.prism('granite', pod, y0 - 0.6, y0 + 0.75, 'stone');
  for (let k = 1; k <= 3; k++) { const pk = [F(ff(0.35), 6), F(ff(0.68), 6), F(ff(0.68), 6 + k * 0.45), F(ff(0.35), 6 + k * 0.45)]; G.prism('stone', pk, y0 - 0.6, y0 + 0.75 - k * 0.25, 'stone'); }
  // the names on the white parapet band: CHENNAI TRADE CENTRE left of centre, the Tamil name right of it
  const yb = TOP + 0.25;
  const pE = at2(face, ff(0.39), 0.08), pT = at2(face, ff(0.67), 0.08);
  sign(M, 'CHENNAI TRADE CENTRE', { at: pE, y: yb, n: face.n, h: 1.05, mat: 'steel@0.9', maxW: ff(0.17) });
  label(S.C, S.group, 'சென்னை வர்த்தக மையம்', [pT[0] + face.n[0] * 0.08, pT[1] + face.n[1] * 0.08], yb + 0.6, face.n, { h: 1.25, color: '#8a8f94', maxW: ff(0.17), glow: 0.9, off: 0.02 });
  // ---------------------------------------------------------------- the back: service doors on both levels
  const backN: V2 = [-frontN[0], -frontN[1]];
  const be = ringEdges(hallRing, 20).filter((e) => dot2(e.n, backN) > 0.9).sort((a, b) => b.len - a.len)[0];
  if (be) {
    for (let u = 12; u < be.len - 12; u += 16) {
      M.wallQuad('darkSteel', be, u, u + 5, y0, y0 + 5.5, 0.05);
      M.wallQuad('darkSteel', be, u + 6, u + 10, y0 + 10.5, y0 + 15, 0.05);
    }
    M.wallQuad('steel', be, 0, be.len, y0 + 9.6, y0 + 10.2, 0.05);
  }
  notes.push(`The New Building on its footprint (${Math.round(L)} by ${Math.round(Wd)} m): a 214 m hall block of two levels to a 20 m parapet with the white arched roof over the halls and plant on the front zone; the front with white pylons and glass slots at both ends, rust fin screens over a recessed glazed ground floor, the curtain wall, the rust diamond-lattice entrance frame round the pale jali panel, granite podium and steps, CHENNAI TRADE CENTRE in grey block letters and the Tamil name on the parapet (lit at night); the seven-deck car park at the north-west end.`);
}

function at2(e: Edge, u: number, off = 0): V2 { return [e.a[0] + e.t[0] * u + e.n[0] * off, e.a[1] + e.t[1] * u + e.n[1] * off]; }

/** A shallow arched roof (segmental, no ribs) over a box in the building's (s, t) frame, from y up by rise. */
function arcRoof(M: Mdl, PP: (s: number, t: number) => V2, s0: number, s1: number, t0: number, t1: number, y: number, rise: number, segs = 6) {
  const G = M.G, tm = (t0 + t1) / 2, hw = (t1 - t0) / 2;
  const yt = (t: number) => y + rise * (1 - ((t - tm) / hw) ** 2);
  for (let j = 0; j < segs; j++) {
    const ta = t0 + ((t1 - t0) * j) / segs, tb = t0 + ((t1 - t0) * (j + 1)) / segs;
    const a = PP(s0, ta), b = PP(s1, ta), c = PP(s1, tb), d = PP(s0, tb);
    const mid = PP((s0 + s1) / 2, (ta + tb) / 2), cen = PP((s0 + s1) / 2, tm);
    const out = [mid[0] - cen[0], 0, mid[1] - cen[1]] as V3, k = (((ta + tb) / 2 - tm) / hw);
    const hint: V3 = [out[0] * Math.abs(k) * 0.1, 1, out[2] * Math.abs(k) * 0.1];
    G.quad('white', [a[0], yt(ta), a[1]], [b[0], yt(ta), b[1]], [c[0], yt(tb), c[1]], [d[0], yt(tb), d[1]], hint);
  }
  // the end walls
  for (const s of [s0, s1]) {
    const dir = unit2(sub2(PP(s, tm), PP((s0 + s1) / 2, tm)));
    for (let j = 0; j < segs; j++) {
      const ta = t0 + ((t1 - t0) * j) / segs, tb = t0 + ((t1 - t0) * (j + 1)) / segs, a = PP(s, ta), b = PP(s, tb);
      G.quad('white', [a[0], y - 0.3, a[1]], [b[0], y - 0.3, b[1]], [b[0], yt(tb), b[1]], [a[0], yt(ta), a[1]], [dir[0], 0, dir[1]]);
    }
  }
}

/** The entrance frame on the front face from u0 to u1: a deep rust-red frame with a diagonal lattice across its face,
 * a pale jali panel in the upper middle and three lit doorways below. */
function entranceFrame(M: Mdl, face: Edge, u0: number, u1: number, y0: number, y1: number, depth: number) {
  const G = M.G, yaw = -Math.atan2(face.t[1], face.t[0]);
  const P = (u: number, y: number, d: number): V3 => { const p = at2(face, u, d); return [p[0], y, p[1]]; };
  // the box of the frame: sides and top, front face at depth
  const mat: MKey = 'brick@0.3';
  for (const u of [u0, u1]) { const c = at2(face, u, depth / 2); G.box(mat, c[0], (y0 + y1) / 2, c[1], 0.9, y1 - y0, depth, yaw); }
  { const c = at2(face, (u0 + u1) / 2, depth / 2); G.box(mat, c[0], y1 - 0.45, c[1], u1 - u0, 0.9, depth, yaw); }
  // the frame's face behind the lattice, then the lattice on the front plane: diagonals both ways
  const w = u1 - u0, step = 4.2;
  { const c = at2(face, (u0 + u1) / 2, depth - 0.35); G.box('brick', c[0], (y0 + 5.6 + y1) / 2, c[1], w - 0.8, y1 - y0 - 5.6, 0.2, yaw); }
  const clipLine = (ua: number, ya: number, ub: number, yb: number) => {
    // clip a segment to the frame's opening (u0+0.5..u1-0.5, y0+5.6..y1-0.9)
    const lo = [u0 + 0.5, y0 + 5.6], hi = [u1 - 0.5, y1 - 0.9];
    let t0 = 0, t1 = 1;
    const d = [ub - ua, yb - ya], p0 = [ua, ya];
    for (let k = 0; k < 2; k++) {
      for (const [bound, sgn] of [[lo[k], -1], [hi[k], 1]] as [number, number][]) {
        const num = sgn * (bound - p0[k]), den = sgn * d[k];
        if (Math.abs(den) < 1e-9) { if (num < 0) return null; continue; }
        const t = num / den;
        if (den > 0) t1 = Math.min(t1, t); else t0 = Math.max(t0, t);
      }
    }
    return t0 < t1 ? [ua + d[0] * t0, ya + d[1] * t0, ua + d[0] * t1, ya + d[1] * t1] : null;
  };
  for (let k = -12; k <= 12; k++) {
    for (const sg of [-1, 1]) {
      const ua = u0 + w / 2 + k * step - sg * 20, ub = u0 + w / 2 + k * step + sg * 20;
      const seg = clipLine(ua, y0 + 5.6, ub, y0 + 5.6 + 40);
      if (!seg) continue;
      G.beam('terracotta@0.3', P(seg[0], seg[1], depth - 0.1), P(seg[2], seg[3], depth - 0.1), 0.24, 0.3);
    }
  }
  // the pale jali panel and its frame, and the lower band with the three doorways
  const jc = at2(face, (u0 + u1) / 2, depth - 0.25);
  G.box('offwhite', jc[0], y0 + 10.2, jc[1], w * 0.52, 3.6, 0.3, yaw);
  G.box('paintCyan', jc[0] + face.n[0] * 0.18, y0 + 10.2, jc[1] + face.n[1] * 0.18, w * 0.48, 3.2, 0.06, yaw);
  const lb = at2(face, (u0 + u1) / 2, depth / 2);
  G.box('white', lb[0], y0 + 5.2, lb[1], w - 1.8, 1.0, depth, yaw);
  for (const f of [-0.28, 0, 0.28]) {
    const d = at2(face, (u0 + u1) / 2 + f * w, depth + 0.05);
    G.box(warm('glass'), d[0], y0 + 2.4, d[1], w * 0.16, 3.6, 0.1, yaw);
    G.box('offwhite', d[0] + face.n[0] * 0.05, y0 + 4.5, d[1] + face.n[1] * 0.05, w * 0.18, 0.4, 0.12, yaw);
  }
}

// ================================================================================================== grounds

/** The roundabout with the fountain in front of the New Building, and the semicircular planter facing the door. */
function roundabout(S: Site, c: V2) {
  const M = S.M, G = M.G, y = M.g(c[0], c[1]);
  G.post('granite', c[0], c[1], y - 0.4, y + 0.3, 8.0, 8.2, 24);
  G.post('grass', c[0], c[1], y + 0.3, y + 0.4, 7.6, 7.6, 24);
  G.post('stone', c[0], c[1], y + 0.3, y + 0.95, 4.6, 4.8, 20);
  G.post('water', c[0], c[1], y + 0.95, y + 1.0, 4.3, 4.3, 20);
  // the jets: a ring of fine jets round a tall centre jet (white water)
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2, p: V2 = [c[0] + Math.cos(a) * 3.0, c[1] + Math.sin(a) * 3.0];
    G.add('white@0.35', flatGeo(new THREE.ConeGeometry(0.22, 1.6, 5, 1, true).rotateX(Math.PI).translate(p[0], y + 1.85, p[1])));
  }
  G.add('white@0.35', flatGeo(new THREE.CylinderGeometry(0.15, 0.4, 3.2, 6, 1, true).translate(c[0], y + 2.6, c[1])));
  // flag poles with blue banners round the island
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 + 0.2, p: V2 = [c[0] + Math.cos(a) * 10.5, c[1] + Math.sin(a) * 10.5], yy = M.g(p[0], p[1]);
    G.post('white', p[0], p[1], yy - 0.2, yy + 4.6, 0.05, 0.04, 4);
    G.box('paintBlue', p[0] + Math.cos(a + 1.57) * 0.3, yy + 3.7, p[1] + Math.sin(a + 1.57) * 0.3, 0.05, 1.6, 0.55, -a);
  }
}

/** The Main Gate: two sliding maroon steel gates on dark granite piers, a guard booth, and the name board. */
function mainGate(S: Site, p: V2, n: V2) {
  const M = S.M, G = M.G, y = M.g(p[0], p[1]), t: V2 = [n[1], -n[0]], yaw = yawTo(t[0], t[1]);
  for (const s of [-1, 0, 1]) {
    const q: V2 = [p[0] + t[0] * s * 7.0, p[1] + t[1] * s * 7.0];
    G.box('darkGranite', q[0], y + 0.9, q[1], 1.1, 2.8, 1.1, yaw);
    G.box('granite', q[0], y + 2.4, q[1], 1.3, 0.25, 1.3, yaw);
  }
  // the gate leaves slid open along the frontage, maroon with a square pattern
  for (const s of [-1, 1]) {
    const q: V2 = [p[0] + t[0] * s * 10.2 - n[0] * 0.6, p[1] + t[1] * s * 10.2 - n[1] * 0.6];
    G.box('paintMaroon', q[0], y + 1.0, q[1], 5.8, 1.9, 0.12, yaw);
    for (let k = -2; k <= 2; k++) G.box('paintMaroon', q[0] + t[0] * k * 1.1, y + 1.0, q[1] + t[1] * k * 1.1, 0.12, 1.9, 0.2, yaw);
  }
  // the guard booth inside the gate
  const bq: V2 = [p[0] + t[0] * 4.5 - n[0] * 6, p[1] + t[1] * 4.5 - n[1] * 6];
  G.box('cream', bq[0], y + 1.3, bq[1], 2.4, 2.6, 2.4, yaw);
  G.box('paintMaroon', bq[0], y + 2.75, bq[1], 3.0, 0.3, 3.0, yaw);
  // the name board on two posts beside the gate, facing the road: Tamil and English names and the address line
  const bp: V2 = [p[0] - t[0] * 19 - n[0] * 2.5, p[1] - t[1] * 19 - n[1] * 2.5];
  gantry(S.C, S.group, bp, n, {
    span: 10, top: 6.2, boardH: 3.0, post: 'darkSteel', board: 'darkConcrete', postW: 0.4, lamps: true,
    lines: [
      { text: 'சென்னை வர்த்தக மையம்', h: 0.75, y: 0.7 },
      { text: 'CHENNAI TRADE CENTRE', h: 0.82, y: 1.65 },
      { text: 'NANDAMBAKKAM, CHENNAI - 600 089', h: 0.32, y: 2.5 },
    ],
  });
}

