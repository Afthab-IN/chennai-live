// The Legend New Saravana Stores, Padi ("Saravana Stores Bramandamai"), 15 MTH Road (Chennai-Tiruvallur High Road) at
// the Padi flyover: Legend Saravanan's store opened on 6 May 2016, a white grid tower of two basements, a ground floor
// and nine sales floors (jewellery on the ground floor, provisions on the fifth, furniture, appliances and a cafeteria
// on the ninth), with a giant steel frame on its roof and its multi-level car park beside it.
//
// THE SITE is the OSM area w1542982524 ("Saravana Stores Padi", landuse=retail) with "inside" suppression, so the
// model builds every building in it from the record: the store tower w635188365, the car park w835027043, the long
// service block w635188364 on the south edge, the small block w1542982527 on the east edge and four Google and
// Microsoft footprints of low sheds; the forecourt parking is drawn with cars. Legend's separate furniture showroom is
// at 2 Park Road, about 370 m east, outside this site, and is not modelled. The record "padi_mall" (w635188365,
// "Shopping mall, Padi") is the same building as this store tower (see the report).
// MEASURED: the tower: SR Builders, who built it, give two basements, ground and nine floors, 41 m and 4,66,998 sq ft;
// Google Open Buildings 2.5D 42.3 m; OSM 9 levels. The roof is at 41.0 m (a 5.0 m ground storey and nine 4.0 m floors)
// with a 1.3 m parapet. The car park: Google 7.4 m (two open decks and a roof deck); the service block 13.8 m; the
// east block 8.7 m; the sheds 4.9 to 5.4 m, all Google 2.5D or Microsoft.
// ILLUSTRATED (Google Street View, May 2026, from the MTH Road at the north-west corner; Esri satellite view for the
// roofs): the white concrete grid of the north front, four bays wide, with the glazed sales floors set back behind it;
// the band across the top with "SARAVANA STORES" (the emblem at its west end left out) and Legend Saravanan's portrait
// at its east end (a plain lit panel); the giant rust-red steel lattice frame standing on the roof across the whole
// front; the light grey panelled side walls; the ground-floor entrance with "SARAVANA STORES" and "Legend" over it
// and the tall film-poster frames at both ends (plain lit panels); the forecourt with cars and the concrete portal of
// the entrance gate; the sheet roof over the east half of the tower roof and the plant on the service block. At night
// the sales floors glow behind the grid and the signs and posters are lit.
// GUESSED: the gate's place on the forecourt; the plan of the forecourt parking; the uses of the service blocks.
// Sources: Google Street View (May 2026); srbuilders.co project 4 (2B+G+9, 41 m); saravanastoreslegend.co.in (floors,
// car park); Ritz Magazine, 8 May 2016 (opening); DT Next, 1 Sep 2026 (trading); Esri World Imagery.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, block, centreOf, inset, mass, parkCars, plant, ringEdges, skylight, warm } from './_modern';
import { SCRIPT, Shop, carPark, face, fromLeft, lattice, ledRun, poster, slice, tiles } from './_stores';

const G1 = 5.0, FH = 4.0, NF = 9, ROOF = G1 + NF * FH, PAR = 1.3;   // roof 41.0
const GOLDTXT = '#d8b25c';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 2524), M = S.M;
  const site = kit.ringLocal(lm) as V2[];
  const tower = S.ring('w635188365');
  const notes: string[] = [];

  // ---------------------------------------------------------------- the store tower
  if (tower.length >= 3) {
    const nf = face(tower, S.dir('N')), L = nf.len, U = (s: number) => fromLeft(nf, s);
    mass(M, tower, 0, ROOF, { body: 'cladding', parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
    for (const e of ringEdges(tower, 3)) {
      if (e.i === nf.i) continue;
      tiles(M, e, 0.3, e.len - 0.3, G1, ROOF + PAR - 0.2, { step: 2.4, stepY: 2.0, mat: 'stone', width: 0.06 });
      M.wallQuad(warm('darkGlass'), e, 1, e.len - 1, 0.3, G1 - 0.6, 0.05);
    }
    // the north front: the glazed floors set back behind a deep white grid four bays wide
    const nb = 4, bw = (L - 2) / nb;
    for (let f = 0; f < NF; f++) {
      const y0 = G1 + f * FH;
      M.wallQuad(f % 3 === 1 ? warm('glass') : warm('glassBlue'), nf, 1, L - 1, y0 + 0.9, y0 + FH, 0.05);
      M.wallBox('white', nf, 0.2, L - 0.2, y0, y0 + 0.9, 1.1, 0.0);
    }
    for (let k = 0; k <= nb; k++) {
      const u = U(1 + k * bw);
      M.wallBox('white', nf, u - (k % nb ? 0.45 : 0.9), u + (k % nb ? 0.45 : 0.9), G1, ROOF - 3.2, 1.2, 0.0);
    }
    // the top band with the name and the portrait panel
    M.wallBox('white@0.35', nf, -0.1, L + 0.1, ROOF - 3.2, ROOF + PAR, 1.3, 0.0);
    S.text(nf, U(L * 0.46), ROOF - 3.05, 'SARAVANA STORES', { h: 4.6, color: GOLDTXT, glow: 1.0, maxW: L * 0.72, off: 1.35 });
    poster(M, nf, U(L - 3.0), ROOF - 6.2, 3.6, 5.6, { frame: 'white', off: 1.2, depth: 0.2 });
    ledRun(M, nf, -0.1, L + 0.1, ROOF - 3.25, 'gold@0.8', 1.35, 0.1);
    // the ground storey: the entrance under its sign, the poster frames at both ends
    M.wallQuad(warm('glass'), nf, 6, L - 6, 0.5, G1 - 1.6, 0.06);
    M.wallBox('darkSteel@0.2', nf, U(L / 2) - 8, U(L / 2) + 8, G1 - 1.6, G1, 0.5, 0.06);
    S.text(nf, U(L / 2) - 2.2, G1 - 1.45, 'SARAVANA STORES', { h: 1.2, color: '#f2f2f2', glow: 0.9, maxW: 11, off: 0.6 });
    S.text(nf, U(L / 2) + 6.2, G1 - 1.5, 'Legend', { h: 1.3, color: GOLDTXT, font: SCRIPT, glow: 0.9, off: 0.6 });
    for (const s of [2.6, L - 2.6]) poster(M, nf, U(s), 0.6, 4.2, 8.6, { frame: 'black', off: 0.4, depth: 0.25 });
    // the giant steel lattice frame on the roof across the front
    {
      const fe = { ...nf };
      lattice(M, fe, U(L / 2), L - 1.5, 3.0, ROOF + PAR, ROOF + PAR + 9.5, { mat: 'roofRed', bay: 3.4, rail: 2.4, off: -3.6, size: 0.3 });
    }
    // the sheet roof over the east half of the roof, and plant
    const roofRing = inset(tower, 2.5);
    const east = face(tower, S.dir('E'));
    const sheet = slice(roofRing, east, 2.5, 18);
    if (sheet.length >= 3) skylight(M, sheet, ROOF + 2.8, { kind: 'pitched', glass: 'steel', frame: 'stone', kerb: 0.2, kerbMat: 'steel', rise: 1.4, rib: 4 });
    for (const e of ringEdges(sheet, 5)) { const n = Math.max(1, Math.round(e.len / 7)); for (let k = 0; k < n; k++) { const p = at(e, (k * e.len) / n); M.G.post('steel', p[0], p[1], ROOF, ROOF + 2.9, 0.15, 0.15, 6); } }
    const westPart = slice(roofRing, face(tower, S.dir('W')), 2, 18);
    if (westPart.length >= 3) plant(M, westPart, ROOF, { density: 0.45, kinds: ['ahu', 'tank', 'chiller', 'tower'] });
  } else notes.push('the store tower w635188365 is not in the record');

  // ---------------------------------------------------------------- the car park and the other buildings
  const cp = S.ring('w835027043');
  if (cp.length >= 3) {
    const ce = face(cp, S.dir('N'));
    carPark(M, cp, 2, 3.3, { roof: 'deck', cars: 0.25, wall: 'offwhite', entry: { e: ce, u: ce.len * 0.75, w: 7 } });
  } else notes.push('the car park w835027043 is not in the record');
  for (const f of kit.features(lm, ['building', 'footprint'])) {
    if (!f.ring || f.id === 'w635188365' || f.id === 'w835027043') continue;
    const c = centreOf(f.ring as V2[]);
    if (!insidePoly(c, site)) continue;
    const h = f.bh ?? 6;
    if (f.id === 'w635188364') { block(M, f.ring as V2[], h, 'punchedOffice', { wall: 'offwhite', plant: false }); plant(M, inset(f.ring as V2[], 1.5), h, { density: 0.55, kinds: ['ahu', 'chiller'] }); }
    else if (h >= 7) block(M, f.ring as V2[], h, 'punchedOffice', { wall: 'offwhite' });
    else block(M, f.ring as V2[], h, 'shed', { wall: 'cladding', roof: 'steel' });
  }

  // ---------------------------------------------------------------- the forecourt: cars and the gate portal
  if (tower.length >= 3 && site.length >= 3) {
    const roadEdge = ringEdges(site, 8).filter((e) => e.n[0] * S.dir('N')[0] + e.n[1] * S.dir('N')[1] > 0.5).sort((a, b) => b.len - a.len)[0];
    if (roadEdge) {
      const nf = face(tower, S.dir('N'));
      const mid = at(nf, nf.len / 2, 0);
      const depth = Math.abs((mid[0] - roadEdge.a[0]) * -roadEdge.n[0] + (mid[1] - roadEdge.a[1]) * -roadEdge.n[1]);
      const court = slice(site, roadEdge, 2, Math.max(4, depth - 2));
      if (court.length >= 3) parkCars(M, inset(court, 1), 0.02, { share: 0.55, marks: false });
      // the gate portal on the road edge in front of the tower's west end
      const g = at(nf, fromLeft(nf, 4), depth - 1);
      const t = roadEdge.t, rot = -Math.atan2(t[1], t[0]);
      for (const s of [-5.5, 5.5]) M.G.box('offwhite', g[0] + t[0] * s, 3.6, g[1] + t[1] * s, 1.4, 7.2 + 1.5, 1.4, rot);
      M.G.box('offwhite', g[0], 7.6, g[1], 12.4, 1.4, 1.6, rot);
    }
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Every building in the OSM site w1542982524 from the record: the store tower w635188365 (41 m roof, SR Builders; Google 42.3 m), '
      + 'the car park w835027043 and the service blocks at their Google heights. The white grid front, the SARAVANA STORES band, the '
      + 'portrait and poster panels (plain), the roof frame and the gate are illustrated from May 2026 Street View.'
      + (notes.length ? ' Missing: ' + notes.join('; ') + '.' : ''),
  };
}

function insidePoly(p: V2, r: V2[]): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  }
  return c;
}
