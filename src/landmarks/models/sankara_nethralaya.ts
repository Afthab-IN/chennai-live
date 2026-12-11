// Sankara Nethralaya, College Road, Nungambakkam: the charitable eye hospital founded by Dr S. S. Badrinath on 6 September
// 1978 (Vinayaka Chaturthi), a unit of the Medical Research Foundation; it began in a 17-bed hospital and grew on College
// Road into a campus of hospital and research blocks, renamed the Padma Bhushan Dr. S. S. Badrinath Campus in March 2024
// after the founder's death in November 2023.
//
// MAPPED (read from the record at build time): the site w209546207 and every building and satellite footprint whose centre
// lies in it, each on its own footprint at its Google 2.5D height (2023). The OSM outline covers the whole block between
// College Road, Haddows Road and Anderson Road, so besides the hospital's blocks in its north-east part it holds offices
// that are not the hospital's (the large five-level office w218156712 is labelled Standard Chartered on Google Maps); the
// tiles leave them all to this model, so they are built here as plain office blocks. The roads w1268568000 and w1219748410
// (road features) set the main gate on College Road where they cross the outline; the other crossings set plain gates.
// FROM PHOTOGRAPHS (Google Maps photos, June 2024; the campus naming ceremony, March 2024, omlog.org): the white Smt.
// Nargesh and Shri Nani Palkhivala Block with small square windows, a curved bay of blue glass bands and its name in dark
// letters over the ground floor; white and cream blocks with blue glass; a new white block with a full-height orange-red
// panel and glass; the blue gate board on blue steel posts with the name in Tamil, English and Hindi, (A UNIT OF MEDICAL
// RESEARCH FOUNDATION) and PADMA BHUSHAN DR. S. S. BADRINATH CAMPUS.
// FROM IMAGERY (Esri): the tallest block w354500197 on College Road with solar panels on its roof; the red tiled roof of
// the old bungalow w355067526 (the MS Office on Google Maps); the white villa w355067476.
// ILLUSTRATED (inferred): which footprint is the Palkhivala Block (w354303188, the 40 m block; its height matches the
// photograph's nine storeys) and the curved bay's position; the name in blue letters on the tallest block's parapet; which
// footprint is the new block (o03ad79ad, by the gate; the Kamalnayan Bajaj Research Centre has this look in photographs
// but is not named here); every facade rhythm; the offices' facades; the compound wall.
// Sources: Wikipedia "Sankara Nethralaya" (1978); Mylapore Times obituary of Dr S. S. Badrinath (November 2023, the 17-bed
// start on College Road); sankaranethralaya.org (address and campus name); omlog.org (March 2024 campus naming); Google
// Maps photos; OSM; Esri World Imagery; Google Open Buildings 2.5D (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type Edge, type MKey, type V2, at, centreOf, facade, office, ringArea, ringEdges, seat, solar, warm } from './_campus';
import { roofParapet, sign, subEdge } from './_modern';
import { frontWall, tiledRoof, ward } from './_hospital';
import { gantry, gateOn, medSite, roundCorner, signText, type MedSite } from './_medcampus';

const ID = {
  TOWER: 'w354500197', PALKHIVALA: 'w354303188', NEW: 'o03ad79ad-a109-46', BUNGALOW: 'w355067526', VILLA: 'w355067476',
  BANK: 'w218156712', GATE_A: 'w1268568000', GATE_B: 'w1219748410',
};
/** the hospital's blocks in the north-east of the block (by id): white walls with blue glass */
const HOSPITAL = new Set(['w354500859', 'w354303195', 'w354303200', 'of67c61de-1a78-45', 'w354500710']);
const OTHER_GATES = ['w701507470', 'w1268560613', 'w1056563194', 'w207146757', 'w1268567630'];
const SANS = 'Arial, Helvetica, sans-serif';

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1978);
  const { group, C, F } = S;
  const north = F.north;
  let hosp = 0, other = 0;
  const towerRing = S.byId(ID.TOWER)?.ring;
  for (const f of S.blds) {
    if (S.done.has(f.id)) continue;
    S.done.add(f.id);
    const r = f.ring!, h = S.hOf(f, 6), A = ringArea(r);
    if (f.id === ID.TOWER) { tower(S, r, h); hosp++; continue; }
    if (f.id === ID.PALKHIVALA) { palkhivala(S, r, h, towerRing ? centreOf(towerRing) : null); hosp++; continue; }
    if (f.id === ID.NEW) { newBlock(S, r, h); hosp++; continue; }
    if (f.id === ID.BUNGALOW) { bungalow(S, r, h); hosp++; continue; }
    if (f.id === ID.VILLA) {
      ward(C, r, h, { wall: 'white', trim: 'offwhite', shade: 'white', plinth: 'stone', floor: 3.6, bay: 3.4, win: 0.5, lit: 0.45, tanks: true, stair: false });
      hosp++;
      continue;
    }
    if (HOSPITAL.has(f.id)) {
      ward(C, r, h, { wall: 'white', trim: 'offwhite', shade: 'concrete', plinth: 'darkConcrete', glass: 'glassBlue', floor: 3.7, bay: 2.8, win: 0.62, lit: 0.62, coolShare: 0.65 });
      hosp++;
      continue;
    }
    // the offices and other buildings that share the block
    other++;
    if (f.id === ID.BANK) {
      office(C, r, h, { skin: 'bands', wall: 'offwhite', glass: 'darkGlass', floor: 3.2, lobby: 0, parapet: 1.1, crown: null, plant: 0.25, share: 0.35 });
      continue;
    }
    if (h > 14 && A > 300) office(C, r, h, { skin: 'punched', wall: (hash(f.id) & 1) ? 'offwhite' : 'cream', floor: 3.4, lobby: 0, parapet: 1.0, crown: null, share: 0.4 });
    else ward(C, r, h, { wall: (hash(f.id) & 1) ? 'cream' : 'offwhite', trim: 'white', shade: 'white', plinth: 'darkConcrete', floor: 3.4, lit: 0.4, coolShare: 0.3 });
  }

  // ================================================================ the main gate on College Road, the other gates, the wall
  const gaps: [V2, number][] = [];
  const gate = gateOn(S, [ID.GATE_A, ID.GATE_B], [-66, 90], 2.0);
  if (gate) {
    gantry(C, group, gate.p, gate.n, {
      span: 9.6, top: 7.4, boardH: 3.5, depth: 0.35, post: 'paintBlue', board: 'boxBlue', postW: 0.6, glow: 0.65,
      lines: [
        { text: 'சங்கர நேத்ராலயா', h: 0.62, y: 0.42 },
        { text: 'SANKARA NETHRALAYA', h: 0.82, y: 1.12, font: SANS, weight: 'bold' },
        { text: 'शंकरा नेत्रालया', h: 0.5, y: 1.78, font: '"Kohinoor Devanagari", "Devanagari Sangam MN", "Noto Sans Devanagari", "Nirmala UI", sans-serif' },
        { text: '(A UNIT OF MEDICAL RESEARCH FOUNDATION)', h: 0.3, y: 2.3, font: SANS },
        { text: 'PADMA BHUSHAN DR. S. S. BADRINATH CAMPUS', h: 0.42, y: 2.95, font: SANS, weight: 'bold' },
      ],
    });
    gaps.push([gate.p, 7.5]);
  }
  for (const id of OTHER_GATES) {
    const g = gateOn(S, [id], null, 0.4);
    if (!g) continue;
    gaps.push([g.p, 4.2]);
    // a plain gate: two cream piers with caps
    const t: V2 = [g.n[1], -g.n[0]], M = S.M, yaw = -Math.atan2(t[1], t[0]);
    for (const s of [-1, 1]) {
      const q: V2 = [g.p[0] + t[0] * s * 4.0, g.p[1] + t[1] * s * 4.0], gy = M.g(q[0], q[1]);
      M.G.box('cream', q[0], gy + 1.1, q[1], 0.8, 2.8, 0.8, yaw);
      M.G.box('offwhite', q[0], gy + 2.6, q[1], 1.0, 0.2, 1.0, yaw);
    }
  }
  if (S.site.length >= 3) {
    frontWall(C, S.site, { front: (e: Edge) => e.n[0] * north[0] + e.n[1] * north[1] > 0.6, gaps, mat: 'cream', cop: 'offwhite', railMat: 'paintBlue', low: 0.9, rail: 1.2, high: 2.3 });
  }

  C.build(group);
  S.night.adopt(group);
  S.notes.unshift(`Sankara Nethralaya (1978), the Padma Bhushan Dr. S. S. Badrinath Campus on College Road: ${hosp} hospital blocks on their `
    + `mapped footprints at their 2.5D heights, in white with blue glass: the tallest block on College Road with the name on its parapet and `
    + `solar panels on its roof, the Nani Palkhivala Block with its curved blue glass bay and name, the new block with its orange-red panel, `
    + `the old red-roofed bungalow; the blue gate board with the name in Tamil, English and Hindi on College Road; and ${other} other `
    + `buildings that share the mapped outline, offices among them that are not the hospital's (plain blocks). Which footprint is which `
    + `block is inferred from photographs and imagery.`);
  return { group, notes: S.notes.join(' '), animate: (t, k) => { C.animate(t, k); S.night.animate(t, k); } };
}

function hash(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/** The edge of a ring whose outward normal is closest to dir. */
function facingEdge(ring: V2[], dir: V2, minLen = 4): Edge | undefined {
  let best: Edge | undefined, bd = -Infinity;
  for (const e of ringEdges(ring, minLen)) { const d = e.n[0] * dir[0] + e.n[1] * dir[1] + e.len * 1e-4; if (d > bd) { bd = d; best = e; } }
  return best;
}

/**
 * The tallest block, on College Road: white walls with continuous blue glass bands a storey, a full-height strip of blue
 * curtain wall up the middle of the College Road face, a glazed entrance, the name in blue block letters along the
 * parapet facing the road, and solar panels on the roof (seen in imagery).
 */
function tower(S: MedSite, r: V2[], h: number) {
  const { M, F } = S;
  const st = seat(M, r), y0 = st.y, par = 1.2, roof = y0 + h - par;
  M.G.walls('white', r, st.lo - 1.5, y0 + h);
  roofParapet(M, r, roof, par, { roof: 'concrete', wall: 'white', coping: 'offwhite', t: 0.3 });
  // the College Road face: the edges facing north (the face is mapped in two lengths with a small jog between them)
  const fronts = ringEdges(r, 6).filter((e) => e.n[0] * F.north[0] + e.n[1] * F.north[1] > 0.9);
  const front = fronts.slice().sort((a, b) => b.len - a.len)[0] ?? facingEdge(r, F.north, 6);
  for (const e of ringEdges(r, 0.5)) {
    M.wallQuad('darkConcrete', e, 0, e.len, y0 - 1.2, y0 + 0.5, 0.04);
    if (e.len < 3) continue;
    const ribbon = { kind: 'ribbon' as const, wall: 'white' as MKey, spandrel: 'white' as MKey, glass: 'glassBlue' as MKey, lit: warm('glassBlue'), share: 0.62, mode: 'office' as const, floor: 3.75, band: 1.3, bay: 3.2 };
    if (front && e.i === front.i && e.len > 10) {
      const m0 = e.len / 2 - 3.5, m1 = e.len / 2 + 3.5;
      facade(M, subEdge(e, 0, m0), y0 + 4.5, roof - 0.6, ribbon);
      facade(M, subEdge(e, m1, e.len), y0 + 4.5, roof - 0.6, ribbon);
      facade(M, subEdge(e, m0, m1), y0 + 4.5, roof + par, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: 3.75, bay: 2.0, mullion: 1.0, frame: 'steel', band: 0.4, spandrel: 'glassBlue', wall: 'white', off: 0.15 });
      M.wallBox('white', e, m0 - 0.8, m0, y0, roof + par + 0.6, 0.5);
      M.wallBox('white', e, m1, m1 + 0.8, y0, roof + par + 0.6, 0.5);
      M.wallQuad('glass@0.45', e, m0, m1, y0 + 0.4, y0 + 4.0, 0.12);
      M.wallBox('white', e, m0 - 2, m1 + 2, y0 + 4.1, y0 + 4.5, 3.5);
    } else {
      facade(M, e, y0 + 4.5, roof - 0.6, ribbon);
      M.wallQuad(M.rand() < 0.6 ? warm('glass') : 'glass', e, 1, e.len - 1, y0 + 0.5, y0 + 3.8, 0.06);
    }
    M.wallBox('offwhite', e, -0.2, e.len + 0.2, y0 + 4.2, y0 + 4.5, 0.35);
  }
  // the name in blue letters along the parapet of the College Road face (on its longer length)
  if (front && front.len > 10) {
    sign(M, 'SANKARA NETHRALAYA', { at: at(front, front.len / 2, 0.2), y: roof - 1.55, n: front.n, h: 1.2, mat: 'paintBlue@0.8', maxW: front.len - 1.2, depth: 0.22 });
  }
  // solar tables over most of the roof, a lift core
  const c = centreOf(r);
  M.G.box('white', c[0], roof + 1.8, c[1], 6, 3.6, 5, -Math.atan2(F.east[1], F.east[0]));
  solar(M, shrink(r, 2.2), roof, { share: 0.7, margin: 1, angle: Math.atan2(F.east[1], F.east[0]) });
}

/** A ring pulled in towards its centre by d metres (a cheap inset for convex footprints). */
function shrink(r: V2[], d: number): V2[] {
  const c = centreOf(r);
  return r.map(([x, z]) => { const dx = x - c[0], dz = z - c[1], L = Math.hypot(dx, dz) || 1; return [x - (dx / L) * d, z - (dz / L) * d] as V2; });
}

/**
 * The Smt. Nargesh and Shri Nani Palkhivala Block (inferred to be the 40 m block): white walls with small square punched
 * windows, one corner rounded into a bay of blue glass bands, a single-storey white annex with steps along its front, and
 * the block's name in dark letters over the ground floor on the face towards the drive.
 */
function palkhivala(S: MedSite, r0: V2[], h: number, toward: V2 | null) {
  const { C, M, F, group } = S;
  // the curved bay: the corner of the footprint nearest the north-east, rounded
  let ci = 0, best = -Infinity;
  const c = centreOf(r0);
  r0.forEach((p, i) => { const d = (p[0] - c[0]) * (F.east[0] + F.north[0]) + (p[1] - c[1]) * (F.east[1] + F.north[1]); if (d > best) { best = d; ci = i; } });
  const r = r0.length === 4 ? roundCorner(r0, ci, 9, 8) : r0;
  const st = seat(M, r), y0 = st.y, par = 1.0, roof = y0 + h - par;
  M.G.walls('white', r, st.lo - 1.5, y0 + h);
  roofParapet(M, r, roof, par, { roof: 'concrete', wall: 'white', coping: 'offwhite', t: 0.3 });
  for (const e of ringEdges(r, 0.3)) {
    M.wallQuad('darkConcrete', e, 0, e.len, y0 - 1.2, y0 + 0.5, 0.04);
    if (e.len < 4.5) {
      // the curve: blue glass bands a storey
      facade(M, e, y0 + 4.2, roof - 0.4, { kind: 'ribbon', wall: 'white', spandrel: 'white', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.6, mode: 'office', floor: 3.9, band: 1.5, bay: 2.4 });
      continue;
    }
    facade(M, e, y0 + 4.2, roof - 0.6, { kind: 'punched', wall: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.55, mode: 'office', floor: 3.9, bay: 3.2, win: [1.2, 1.2], sillH: 1.2 });
  }
  // the face towards the drive: the annex, steps and the name
  const fe = toward ? ringEdges(r, 10).sort((a, b) => look(b, toward) - look(a, toward))[0] : ringEdges(r, 10)[0];
  if (fe) {
    const u = fe.len / 2, yaw = -Math.atan2(fe.t[1], fe.t[0]);
    const a = at(fe, u, 3.2);
    M.G.box('white', a[0], y0 + 1.8, a[1], Math.min(fe.len - 4, 16), 3.6, 6.4, yaw);
    M.G.box('offwhite', a[0], y0 + 3.7, a[1], Math.min(fe.len - 4, 16) + 0.4, 0.2, 6.8, yaw);
    const lines = ['SMT. NARGESH', 'AND', 'SHRI NANI PALKHIVALA BLOCK'];
    lines.forEach((t, i) => signText(C, group, t, at(fe, u, 0.06), y0 + 7.4 - i * 0.8, fe.n, { h: 0.62, color: '#26313f', maxW: Math.min(fe.len - 3, 12), font: SANS, weight: 'bold', glow: 0.25 }));
    const st2 = at(fe, u - Math.min(fe.len - 4, 16) / 2 - 1.5, 3.2);
    for (let i = 0; i < 6; i++) M.G.box('stone', st2[0] + fe.n[0] * (1.6 - i * 0.3), y0 + 0.15 + i * 0.3, st2[1] + fe.n[1] * (1.6 - i * 0.3), 1.8, 0.3, 0.6, yaw);
  }
}

function look(e: Edge, p: V2): number { const m = at(e, e.len / 2); return e.n[0] * (p[0] - m[0]) + e.n[1] * (p[1] - m[1]); }

/**
 * The new block by the gate (o03ad79ad): white walls with banded windows, a full-height orange-red panel at one end of its
 * longest face and a blue glass curtain wall beside it over a glazed entrance (the look of the research block in photos).
 */
function newBlock(S: MedSite, r: V2[], h: number) {
  const { M } = S;
  const st = seat(M, r), y0 = st.y, par = 1.0, roof = y0 + h - par;
  M.G.walls('white', r, st.lo - 1.5, y0 + h);
  roofParapet(M, r, roof, par, { roof: 'concrete', wall: 'white', coping: 'offwhite', t: 0.3 });
  const es = ringEdges(r, 0.5), longest = es.slice().sort((a, b) => b.len - a.len)[0];
  for (const e of es) {
    M.wallQuad('darkConcrete', e, 0, e.len, y0 - 1.2, y0 + 0.5, 0.04);
    if (e.len < 3) continue;
    if (e.i === longest.i && e.len > 10) {
      M.wallBox('paintOrange', e, 0.6, 3.2, y0, roof + par + 0.8, 0.45);
      facade(M, subEdge(e, 3.6, Math.min(e.len - 1, 3.6 + e.len * 0.45)), y0 + 4.2, roof, { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.5, mode: 'office', floor: 3.8, bay: 2.0, mullion: 1.2, frame: 'steel', band: 0.5, spandrel: 'glassBlue', wall: 'white', off: 0.1 });
      facade(M, subEdge(e, Math.min(e.len - 1, 3.6 + e.len * 0.45) + 0.6, e.len - 0.6), y0 + 4.2, roof - 0.5, { kind: 'ribbon', wall: 'white', spandrel: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.55, mode: 'office', floor: 3.8, band: 1.4, bay: 3 });
      M.wallQuad('glass@0.45', e, 3.6, Math.min(e.len - 1, 3.6 + e.len * 0.45), y0 + 0.4, y0 + 3.8, 0.12);
    } else facade(M, e, y0 + 4.2, roof - 0.5, { kind: 'ribbon', wall: 'white', spandrel: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.55, mode: 'office', floor: 3.8, band: 1.4, bay: 3 });
  }
}

/** The old bungalow with the red tiled hipped roof (the MS Office): cream walls, a verandah band and tall windows. */
function bungalow(S: MedSite, r: V2[], h: number) {
  const { C, M } = S;
  const eaves = Math.max(4.0, h - 2.6);
  const res = ward(C, r, eaves, { wall: 'cream', trim: 'offwhite', shade: 'offwhite', plinth: 'paintMaroon', roof: 'roofRed', floor: 3.6, bay: 3.0, win: 0.5, lit: 0.5, tanks: false, stair: false, parapet: 0.3 });
  if (!tiledRoof(M, r, res.top - 0.1, Math.min(2.8, h - eaves + 0.2), { mat: 'roofRed', over: 0.8, fit: 0.7 })) {
    // not close to a rectangle: hip each part over the footprint's own box would mislead, keep the red terrace
    M.G.cap('roofRed', r, res.top + 0.05, 1);
  }
}
