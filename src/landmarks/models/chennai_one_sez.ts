// Chennai One SEZ, Thoraipakkam, on the Thoraipakkam to Pallavaram 200 ft Radial Road: an IT SEZ developed by ETL
// Infrastructure Services (now IG3 Infra Ltd, promoted by Unnamalai Thiagarajan with Elnet Technologies). Phase I
// "Alpha" (Block A, about 2007, 1.05 million sq ft, a ground and nine floors) and Phase II, the North block "Magnum"
// (2016, 1.29 million sq ft) and the South block "Opus" (2019, 1.38 million sq ft), each a stilt and eleven floors;
// TCS renewed about 14.7 lakh sq ft in Alpha and Magnum from 1 November 2025; 98 per cent occupied (ICRA, December 2025).
// A Phase III of about 0.6 million sq ft is reported "under construction"; nothing of it shows in the February 2026
// imagery, so none is drawn.
//
// MAPPED (read from the record at build time): the site w158846663 (suppression "inside"); Alpha w354985293 (the north
// block); Magnum w354985291 (OSM names it for its tenant Survey Sparrow, whose address is Phase 2, North Block); Opus
// w354984902; the amenity block w354985285; the strip o7f655fcb and the small core oef7a2fd3 on Alpha's south face;
// every other footprint the tiles leave to the model (gatehouses, sheds, plant), at its measured height.
// HEIGHT CORRECTION: Google's 2.5D falls from 50 to 65 m at the west ends of the blocks to 25 to 35 m at the east ends
// (a tile seam and a gradient), so the record's 46.1, 34.7 and 53.8 m are not used: Alpha is built as a ground and nine
// floors of 4.1 m (42.2 m), Magnum and Opus as twelve levels of 4.05 m (49.8 m), from the published floor counts.
// FROM PHOTOGRAPHS (Wikimedia Commons "Chennai One Special Economic Zone", 2016, and the developer's "Chennai One IT
// Park SEZ") AND ESRI IMAGERY (February 2026): Alpha in silver-grey metal cladding with green ribbon windows, a
// full-height green glass bay with an arched top on its entrance face, chevrons of glass strips either side, bronze
// curved bands on a recessed bay, the dark glass lobby under a bronze-edged canopy, a covered walkway along the drive,
// a green metal roof at its west end; the Phase II blocks in cream cladding with a grid of white X frames round big
// panels of teal glass on each wing, a central core with a small white dome; a ribbed white vault over the court
// between Magnum and Opus; staff buses parked by the Radial Road.
// ILLUSTRATED: the bay widths and the X-frame grid's module, which faces carry which pattern, the dome, the canopies,
// the walkway, plant, the gate, buses, cars and trees. No sign is drawn: the only "Chennai One" lettering found is the
// logo in a developer photograph, not a sign on site.
// Sources: ig3infra.com (history); ICRA rationale, 17 November 2020 and February 2026 (promoters, Phase III, occupancy);
// CARE Ratings, 14 January 2025 (Phase III spend); properties.cityinfoservices.com listings (phases, block names,
// floors, areas); chennai1.in (G+9 and G+11); constrofacilitator.com (TCS renewal); surveysparrow.com contact page;
// Wikimedia Commons; Esri World Imagery Wayback; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Edge, type Facade, type MKey, type V2, at, axes, centreOf, compass, coreTower, facade, facing, gatehouse,
  inset, kerbs, office, ringEdges, seat, subEdgeOf, walkway, warm,
} from './_campus';
import { canopy, drum, skylight, vault } from './_modern';
import { alignedNE, claimed, rest, siteRings } from './_itparks';

const ID = { ALPHA: 'w354985293', MAGNUM: 'w354985291', OPUS: 'w354984902', AMENITY: 'w354985285', ALPHA_S: 'o7f655fcb-19fa-46', ALPHA_CORE: 'oef7a2fd3-4e91-44' };
const H_ALPHA = 42.2, H_II = 49.8;

/** Alpha: green ribbon windows between silver-grey metal bands */
const silver: Facade = { kind: 'ribbon', wall: 'cladding', spandrel: 'steel', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.42, mode: 'office',
  floor: 4.1, band: 1.7, bay: 4.4 };
/** Phase II: cream cladding with green window strips (behind the X frames) */
const cream: Facade = { kind: 'ribbon', wall: 'cream', spandrel: 'cream', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.4, mode: 'office',
  floor: 4.05, band: 2.0, bay: 3.6 };
/** the teal glass panels */
const teal: Facade = { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.45, mode: 'office', floor: 4.05, bay: 4.0,
  mullion: 2.0, mw: 0.1, md: 0.15, frame: 'steel', band: 0.25, spandrel: 'darkGlass', wall: 'cream', off: 0.35 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2007);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };

  // ---------------------------------------------------------------- Alpha (Phase I)
  const ra = ring(ID.ALPHA);
  let lobby: V2 | null = null;
  if (ra) {
    done.add(ID.ALPHA);
    const r = office(C, ra, H_ALPHA, { skin: silver, wall: 'cladding', lobby: 4.8, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.2,
      crown: { kind: 'band', h: 1.0, mat: 'steel' }, core: { w: 10, d: 7, h: 4.0, mat: 'cladding' } });
    // the entrance face (towards the Radial Road gate): the arched green glass bay, chevrons, lobby and canopy
    const nf = facing(ra, north, 60);
    if (nf) lobby = alphaFront(C, nf, r.y0, r.roof, east);
    // the green metal roof over the west end (imagery)
    const ax = axes(ra);
    const wu = ax.ca * -east[0] + ax.sa * -east[1] > 0 ? 1 : -1;
    const g0 = wu > 0 ? ax.u1 - 30 : ax.u0 + 2, g1 = wu > 0 ? ax.u1 - 2 : ax.u0 + 30;
    skylight(M, ax.box(g0, g1, ax.v0 + 3, ax.v1 - 3), r.roof, { kind: 'pitched', rise: 3.2, glass: 'roofGreen', frame: 'steel', kerb: 0.4, kerbMat: 'cladding', rib: 4 });
  } else notes.push('Alpha w354985293 not in the record.');
  // the strip and the small core on Alpha's south face
  const rs = ring(ID.ALPHA_S);
  if (rs) {
    done.add(ID.ALPHA_S);
    office(C, rs, H_ALPHA, { skin: silver, wall: 'cladding', lobby: 4.8, lobbyGlass: 'darkGlass', parapet: 1.2, plant: 0.3, core: false });
  }
  const rc = ring(ID.ALPHA_CORE);
  if (rc) { done.add(ID.ALPHA_CORE); const st = seat(M, rc); coreTower(C, rc, st.y, st.y + H_ALPHA + 4.0, { mat: 'cladding' }); }

  // ---------------------------------------------------------------- Magnum and Opus (Phase II), and the vault between them
  const rm = ring(ID.MAGNUM), ro = ring(ID.OPUS);
  for (const [id, rg] of [[ID.MAGNUM, rm], [ID.OPUS, ro]] as [string, V2[] | null][]) {
    if (!rg) { notes.push(`${id} not in the record.`); continue; }
    done.add(id);
    phaseTwo(C, rg, east, north);
  }
  if (rm && ro) {
    // the court between the blocks under a ribbed white vault (imagery): along the gap, over the blocks' common span, in
    // Magnum's own axes so the vault and the end cores are square to both blocks
    const F = alignedNE(rm, east, north);
    const mN = Math.min(...rm.map((p) => F.N(p)[0])), oS = Math.max(...ro.map((p) => F.N(p)[0]));
    const gapN = (mN + oS) / 2, gap = mN - oS;
    if (gap > 4 && gap < 30) {
      const eOf = (r: V2[]) => r.map((p) => F.N(p)[1]);
      const e0 = Math.max(Math.min(...eOf(rm)), Math.min(...eOf(ro))), e1 = Math.min(Math.max(...eOf(rm)), Math.max(...eOf(ro)));
      const ec = (e0 + e1) / 2, half = Math.min(32, (e1 - e0) / 2 - 8);
      const st = seat(M, [F.P(gapN, ec - half), F.P(gapN, ec + half)]);
      vault(M, [F.P(gapN, ec - half), F.P(gapN, ec), F.P(gapN, ec + half)], gap + 0.6, st.y + H_II - 2.0, 4.2, { mat: 'membrane', rib: 'steel', ribStep: 3.2, ends: 'glass@0.3' });
      // the court's two ends closed by a cream core with tall slots, a small white dome on each (the photograph's
      // "central core" between the two wings of X frames)
      for (const eEnd of [Math.min(...eOf(rm), ...eOf(ro)), Math.max(...eOf(rm), ...eOf(ro))]) {
        const s0 = eEnd < ec ? 1 : -1;
        const k = F.box(gapN - gap / 2 - 0.3, gapN + gap / 2 + 0.3, Math.min(eEnd + s0 * 0.5, eEnd + s0 * 12), Math.max(eEnd + s0 * 0.5, eEnd + s0 * 12));
        const sk = seat(M, k);
        office(C, k, H_II + 1.6, { skin: { kind: 'punched', wall: 'cream', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.4, mode: 'office', floor: 4.05,
          bay: 2.6, win: [0.9, 3.3], sillH: 0.4 }, wall: 'cream', lobby: 5.0, lobbyGlass: 'glassGreen', parapet: 0.8, plant: 0, core: false, y0: sk.y });
        const dc = centreOf(k);
        drum(M, dc, Math.min(4.6, gap / 2), sk.y + H_II + 1.6, sk.y + H_II + 3.4, { glass: 'white', lit: 'white', frame: 'white', cap: 'dome', capMat: 'white', seg: 20, mullion: 3 });
      }
    }
  }

  // ---------------------------------------------------------------- the amenity block
  const rb = ring(ID.AMENITY);
  if (rb) {
    done.add(ID.AMENITY);
    office(C, rb, kit.feature(lm, ID.AMENITY)?.bh ?? 25.8, { skin: { ...cream, band: 1.6 }, wall: 'cream', lobby: 4.5, lobbyGlass: 'glassGreen', parapet: 1.0, plant: 0.4, core: false });
  }

  // ---------------------------------------------------------------- every other building: gatehouses, sheds, plant
  rest(C, kit, lm, done, (rg) => claimed(sites, rg), { wall: 'cream' });

  // ---------------------------------------------------------------- the Radial Road gate, the drive, the walkway, buses
  const front = facing(site, north, 60);
  if (front && ra) {
    const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];
    const ac = centreOf(ra);
    // the gate where the drive from Alpha's entrance meets the Radial Road
    let ug = front.len / 2, best = Infinity;
    for (let u = 10; u < front.len - 10; u += 1) { const d = Math.abs(dot(at(front, u), east) - dot(lobby ?? ac, east)); if (d < best) { best = d; ug = u; } }
    gatehouse(C, at(front, ug - 8, -3), at(front, ug + 8, -3), { kind: 'none', booth: 'median', barriers: 2 });
    const g0 = at(front, ug, -6);
    if (lobby) {
      kerbs(C, [g0, lobby], 14, { median: 2.0, lamps: 20 });
      // the white covered walkway along the west side of the drive (photograph)
      const side: V2 = [east[0] * -10, east[1] * -10];
      walkway(C, [[g0[0] + side[0], g0[1] + side[1]], [lobby[0] + side[0] + north[0] * 12, lobby[1] + side[1] + north[1] * 12]], { w: 3.4, h: 3.3, roof: 'membrane', step: 6 });
    }
    // staff buses in the lot west of the drive, by the Radial Road (imagery)
    const busE = dot(g0, east) - 75, busN = dot(g0, north) - 55;
    for (let row = 0; row < 3; row++) {
      for (let k = 0; k < 7; k++) {
        const e = busE + k * 5.0, n = busN + row * 16;
        const p: V2 = [east[0] * e + north[0] * n, east[1] * e + north[1] * n];
        if (!inside(p, inset(site, 6)) || (ra && inside(p, inset(ra, -8)))) continue;
        M.fleet.add(row === 1 ? 'omniBlue' : 'omni', p[0], M.g(p[0], p[1]), p[1], north[0], north[1]);
      }
    }
  }
  // trees round the boundary
  for (const e of ringEdges(site, 50)) {
    if (front && e.i === front.i) continue;
    for (let u = 8; u < e.len - 8; u += 14) {
      const p = at(e, u, -4.5);
      if (kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r).some((x) => inside(p, inset(x.ring!, -3)))) continue;
      C.grove.tree(p[0], p[1], 3.5 + M.rand() * 1.8);
    }
  }
  if (front) for (let u = 6; u < front.len - 6; u += 10) { const p = at(front, u, -4); C.grove.palm(p[0], p[1], 7 + M.rand() * 2); }

  C.build(group);
  notes.unshift('Chennai One SEZ: Alpha (a ground and nine floors, 42 m) in silver cladding with green ribbon windows and its arched green glass entrance bay, Magnum and Opus (twelve levels, 50 m) in cream with white X frames round teal glass, the vaulted court between them, the amenity block, the Radial Road gate, walkway and staff buses. Heights from published floor counts (the 2.5D is unusable here); bay widths, the X-frame module, plant and planting are illustrated.');
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== Alpha's entrance face

/** The arched green glass bay up the entrance face, glass chevrons either side, the lobby and its bronze canopy. Returns the door. */
function alphaFront(C: Campus, e: Edge, y0: number, roof: number, east: V2): V2 {
  const M = C.M;
  const mid = e.len / 2, bw = 18;
  // the bay: full-height green glass, a metre proud, rising above the roof to an arched top
  const bay = subEdgeOf(e, mid - bw / 2, mid + bw / 2);
  M.wallBox('cladding', e, mid - bw / 2 - 0.6, mid + bw / 2 + 0.6, y0, roof + 1.6, 1.2, 0);
  facade(M, bay, y0 + 9, roof + 1.2, { kind: 'curtain', glass: 'glassGreen', lit: warm('glassGreen'), share: 0.5, mode: 'office', floor: 4.1, bay: 3.0,
    mullion: 1.5, mw: 0.08, md: 0.12, frame: 'steel', band: 0.3, spandrel: 'glassGreen', wall: 'cladding', off: 1.25 });
  // the arched top: a segmental arch of glass panels standing on the bay's face
  const segs = 10, rise = 4.8, base = roof + 1.2;
  for (let k = 0; k < segs; k++) {
    const t0 = k / segs, t1 = (k + 1) / segs;
    const ya = base + rise * Math.sin(Math.PI * t0), yb = base + rise * Math.sin(Math.PI * t1);
    const ua = mid - bw / 2 + bw * t0, ub = mid - bw / 2 + bw * t1;
    const pa = at(e, ua, 1.25), pb = at(e, ub, 1.25), qa = at(e, ua, -1.0), qb = at(e, ub, -1.0);
    M.G.quad('glassGreen@0.4', [pa[0], base, pa[1]], [pb[0], base, pb[1]], [pb[0], yb, pb[1]], [pa[0], ya, pa[1]], [e.n[0], 0, e.n[1]], true);
    M.G.beam('steel', [pa[0], ya + 0.1, pa[1]], [pb[0], yb + 0.1, pb[1]], 0.25, 0.25);
    M.G.quad('cladding', [pa[0], ya, pa[1]], [pb[0], yb, pb[1]], [qb[0], yb, qb[1]], [qa[0], ya, qa[1]], [0, 1, 0], true);
  }
  // chevrons of glass strips in the bays either side (photograph)
  for (const s of [-1, 1]) {
    const u0 = mid + s * (bw / 2 + 2), u1 = mid + s * (bw / 2 + 12);
    for (let k = 0; k < 4; k++) {
      const yA = y0 + 10 + k * 7.5;
      const a = at(e, u0, 0.25), b = at(e, u1, 0.25);
      M.G.beam('glassGreen', [a[0], yA, a[1]], [b[0], yA + 4.5, b[1]], 0.9, 0.12);
    }
  }
  // the dark glass lobby and the bronze-edged canopy over it
  M.wallBox('darkGlass@0.5', e, mid - 16, mid + 16, y0, y0 + 8.4, 2.5, 0);
  canopy(M, e, mid - 18, mid + 18, y0 + 9.0, 9.5, { mat: 'white', fascia: 'bronze', fasciaH: 0.9, posts: true, postMat: 'steel', t: 0.5 });
  // bronze curved bands on the recessed west end of the face
  const wEnd = (e.t[0] * -east[0] + e.t[1] * -east[1]) > 0 ? 1 : -1;
  const b0 = wEnd > 0 ? e.len - 15 : 1, b1 = wEnd > 0 ? e.len - 1 : 15;
  for (let y = y0 + 6; y < roof - 1; y += 4.1) M.wallBox('bronze', e, b0, b1, y, y + 0.7, 1.1, 0.1);
  return at(e, mid, 10);
}

// ================================================================================================== Phase II blocks

/**
 * A Phase II block: cream walls with green window strips; on each long face, two wings of white X frames round a panel
 * of teal glass, either side of a central core strip; a small white dome on the roof over the core; plant.
 */
function phaseTwo(C: Campus, rg: V2[], east: V2, north: V2) {
  const M = C.M;
  const ax = axes(rg);
  const r = office(C, rg, H_II, { skin: cream, wall: 'cream', lobby: 5.0, lobbyGlass: 'glassGreen', parapet: 1.2, plant: 0.22, core: false,
    compose: (e, y0, y1) => {
      // the end faces (about 65 m): one wing of X frames round a panel of teal glass (the developer's photograph
      // looks at the west ends, the court's closed end between them)
      if (e.len < 45 || Math.abs(e.t[0] * ax.ca + e.t[1] * ax.sa) > 0.4) return false;
      facade(M, e, y0, y1, cream);
      xWing(C, e, 1.2, e.len - 1.2, y0, y1);
      return true;
    } });
  void r; void east; void north;
}

/**
 * A grid of white X frames over a wing of a face, six cells across and five up (about 10.5 m by two floors each), round
 * a panel of teal glass four cells wide and three high (photograph).
 */
function xWing(C: Campus, e: Edge, u0: number, u1: number, y0: number, y1: number) {
  const M = C.M, mat: MKey = 'white', off = 0.45, w = 0.6;
  const cols = 6, rows = 5;
  const du = (u1 - u0) / cols, dy = (y1 - y0) / rows;
  const gc0 = 1, gc1 = 5, gr0 = 1, gr1 = 4;
  const inHole = (i: number, j: number) => i >= gc0 && i < gc1 && j >= gr0 && j < gr1;
  facade(M, subEdgeOf(e, u0 + gc0 * du, u0 + gc1 * du), y0 + gr0 * dy, y0 + gr1 * dy, teal);
  M.wallBox('steel', e, u0 + gc0 * du - 0.3, u0 + gc1 * du + 0.3, y0 + gr0 * dy - 0.4, y0 + gr0 * dy, 0.5, 0);
  M.wallBox('steel', e, u0 + gc0 * du - 0.3, u0 + gc1 * du + 0.3, y0 + gr1 * dy, y0 + gr1 * dy + 0.4, 0.5, 0);
  const P = (u: number, y: number): [number, number, number] => { const p = at(e, u, off); return [p[0], y, p[1]]; };
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (inHole(i, j)) continue;
      const ua = u0 + i * du, ub = ua + du, ya = y0 + j * dy, yb = ya + dy;
      M.G.beam(mat, P(ua + w, ya + w), P(ub - w, yb - w), w * 0.8, w * 0.8);
      M.G.beam(mat, P(ub - w, ya + w), P(ua + w, yb - w), w * 0.8, w * 0.8);
      // the cell's top and right frame members (the bottom and left come from the neighbours, or the edges here)
      M.G.beam(mat, P(ua, yb), P(ub, yb), w, w);
      M.G.beam(mat, P(ub, ya), P(ub, yb), w, w);
      if (j === 0 || inHole(i, j - 1)) M.G.beam(mat, P(ua, ya), P(ub, ya), w, w);
      if (i === 0 || inHole(i - 1, j)) M.G.beam(mat, P(ua, ya), P(ua, yb), w, w);
    }
  }
}

function inside(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
