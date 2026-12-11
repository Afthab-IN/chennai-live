// Zoho Corporation's headquarters campus at Estancia IT Park, Vallancherry and Potheri, on GST Road (plots 140 and 151):
// about 64 acres for up to 15,000 people, with a lake made from an old pond and about 62,000 trees. Its landmarks are the
// "Bucket Building", the round glass tower the bus conductors name the stop after (OSM: 12 levels, 40 m), the 14-level
// precast car park beside it (2016 to 2018), and the North Plaza expansion begun about 2021: a great circle of
// neo-classical wings in the manner of a European capital, with a domed portico and an auditorium at its heart, which
// Zoho says will also open to the public at weekends.
//
// MAPPED (read from the record at build time): the site w263483403 (suppression "inside"); the Bucket Building w263484104
// (12 levels, 40 m), the car park w682848126 (40 m; built with Peikko's 14 levels, OSM says 12), the North Plaza block
// w1050482300 (43.6 m), the South Plaza block w355603598 (four levels, 18.1 m), Lake View w1544829269, New Woodlands
// w1552214835, Vidya Mandir @ Estancia w1528642162, the PEB building w1553629909, the Plaza Tent w1553629910, the lake
// w1554492275, and every other footprint the tiles leave to the model at its 2.5D height.
// TRACED (in no footprint dataset; Google satellite imagery of 2026 seen in a browser with the mapped outlines laid over
// it, the Esri imagery of 19 May 2023 and the 2.5D of 2023): the North Plaza's circle round a centre about 108 m
// north-north-west of the South Plaza: the auditorium (about 64 m across, its flat roof set with square skylights) inside a
// foyer ring; the inner ring of wings (46 to 62 m from the centre) and the outer ring (78 to 103 m) from the south-west
// round by the north to the east-north-east, with taller blocks at its north-west and north-east ends; the dome and
// its portico on the south-east side, where the 2023 imagery shows the drum under construction; the portico faces
// south-west over the plaza with the Plaza Tent (inferred from the September 2026 photograph of tables before it).
// HEIGHTS: the 2.5D of 2023 reads the finished south-western wings at about 38 to 44 m; the wings are built as eight
// floors of 4 m under a 6 m mansard. The north side was not built in 2023; its heights follow the same wings, and the two
// end blocks follow the 2022 photograph (about 13 floors). The dome is built about 64 m to its lantern (illustrated).
// STATE IN NOVEMBER 2026 (the owner's rule: as it stands): the circle is complete in the 2026 imagery; photographs of 25
// September 2026 show the portico finished and the great dome still in scaffolding, so the dome carries a scaffold here.
// FROM PHOTOGRAPHS (Chennai Updates, 5 September 2022, 20 April 2026 and 25 September 2026): pale stone-grey and cream
// facades with arched ground-floor windows, cornices and pedimented windows, dark slate mansards with dormers (Second
// Empire), a giant portico of fluted columns under a carved pediment before a dome on a colonnaded drum; a smaller white
// ribbed dome with a lantern; the Bucket Building as a round tower of blue glass in silver bands, slightly wider at the
// top, split by a dark core; the car park as a rounded block of slab bands; Lake View in grey concrete by the lake.
// ILLUSTRATED: the window rhythm, cornice and dormer spacing, column counts, the skylight grid, the scaffold, trees.
// No name signs: no permanent sign was found in the photographs (the ZOHOLICS letters were an event display).
// Sources: zoho.com (Estancia IT Park, plots 140 and 151, GST Road); peikko.com "Zoho Estancia Car Park" (14 levels,
// 2016 to 2018); channeliam.com, 28 September 2026 (64 acres, 15,000 people, 62,000 trees, the lake); x.com/UpdatesChennai
// (5 September 2022, 20 April 2026, 25 September 2026); moovitapp.com and bharatbz.com ("Bucket Building"); OSM; Google
// satellite imagery (2026); Esri World Imagery (Vantor, 19 May 2023); Google Open Buildings 2.5D Temporal (2023).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type MKey, type V2, at, centreOf, compass, inset, ringArea, ringEdges, seat, warm } from './_campus';
import { aviationRoof, capHoles, parkingDeck, solar, wallsIn } from './_modern';
import { claimed, siteRings } from './_itparks';
import { arcBand, circle, lathe, lean, litKey, sheet, superRing } from './_southit';

const ID = {
  BUCKET: 'w263484104', PARK: 'w682848126', NORTH: 'w1050482300', SOUTH: 'w355603598', LAKEVIEW: 'w1544829269',
  WOODLANDS: 'w1552214835', VIDYA: 'w1528642162', PEB: 'w1553629909', TENT: 'w1553629910', SHED: 'w355603870',
};

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2014);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const { east, north } = compass(kit, lm);
  const notes: string[] = [];
  const done = new Set<string>();
  const ring = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f.ring : null; };
  const bh = (id: string, d: number) => kit.feature(lm, id)?.bh ?? d;
  /** a point east and south (metres) of the site outline's centroid, in the model frame */
  const W = (e: number, s: number): V2 => [east[0] * e - north[0] * s, east[1] * e - north[1] * s];
  /** a ring given in east/south metres from the site centroid, in the model frame */
  const WR = (pts: V2[]): V2[] => pts.map(([e, s]) => W(e, s));

  // ================================================================ the North Plaza circle (traced)
  const CE: V2 = [8, 52];              // the circle's centre, east and south of the site centroid
  const rad = (t: number) => (t * Math.PI) / 180;
  // the auditorium and its foyer ring
  const audC: V2 = [11, 46];
  auditorium(C, W(audC[0], audC[1]));
  // the inner ring of wings, open towards the dome (south-east) and at a north-west entrance
  for (const [a0, a1] of [[62, 222], [236, 410]] as [number, number][]) {
    empire(C, WR(arcBand(CE, 46, 62, rad(a0), rad(a1), Math.round((a1 - a0) / 6))), 38, { floors: 8 });
  }
  // the outer ring from the south-west round by the north to the east-north-east, its end blocks taller
  empire(C, WR(arcBand(CE, 78, 103, rad(100), rad(228), 22)), 40, { floors: 8 });
  empire(C, WR(arcBand(CE, 78, 103, rad(236), rad(318), 14)), 40, { floors: 8 });
  empire(C, WR(arcBand(CE, 78, 103, rad(326), rad(392), 11)), 40, { floors: 8 });
  // the taller blocks: north-west (beyond the ring's end) and north-east (in the ring)
  empire(C, WR(superRing([-66, -58], 19, 13, rad(-32), 16, 4)), 56, { floors: 13, mansard: 5 });
  empire(C, WR(superRing([93, 4], 16, 12, rad(-28), 16, 4)), 50, { floors: 11, mansard: 5 });
  // the dome on the circle's south-east side (the drum under construction in 2023), its portico facing south-west over the
  // plaza with the Plaza Tent (the September 2026 photograph: a paved court with tables before the portico)
  const domeE: V2 = [44, 112];
  const tentF = kit.feature(lm, ID.TENT)?.ring;
  let out: V2 = [-0.68, 0.74];
  if (tentF) {
    const tc = centreOf(tentF), te = tc[0] * east[0] + tc[1] * east[1], ts = -(tc[0] * north[0] + tc[1] * north[1]);
    const dx = te - domeE[0], ds = ts - domeE[1], l = Math.hypot(dx, ds) || 1;
    out = [dx / l, ds / l];
  }
  domeAndPortico(C, W(domeE[0], domeE[1]), W(out[0], out[1]), [W(1, 0), W(0, 1)]);

  // ================================================================ the mapped North Plaza block (east side of the circle)
  const np = ring(ID.NORTH);
  if (np) { done.add(ID.NORTH); empire(C, np, bh(ID.NORTH, 43.6), { floors: 9 }); }
  // the South Plaza: four floors, a flat roof with a balustrade, a white ribbed dome over its round court
  const sp = ring(ID.SOUTH);
  if (sp) {
    done.add(ID.SOUTH);
    const r = empire(C, sp, bh(ID.SOUTH, 18.1), { floors: 4, mansard: 0 });
    const c = W(74, 175);
    if (inside(c, sp)) {
      lathe(C, 'white', c, [[11, r.top - 1], [11, r.top + 5], [11.6, r.top + 5.3], [10.4, r.top + 5.6], [9.6, r.top + 9.5], [6.5, r.top + 12.8], [2.2, r.top + 14.4], [2.2, r.top + 16.6], [0.01, r.top + 17.6]], 20);
      const col = M.unit('cyl', 'white');
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; M.put(col, c[0] + Math.cos(a) * 12, r.top - 0.5, c[1] + Math.sin(a) * 12, 0, 0.8, 5.6, 0.8); }
    }
  }

  // ================================================================ the Bucket Building and the car park
  const bk = ring(ID.BUCKET);
  if (bk) { done.add(ID.BUCKET); bucket(C, bk, kit.feature(lm, ID.BUCKET)?.h ?? 40); }
  const pk = ring(ID.PARK);
  if (pk) {
    done.add(ID.PARK);
    const st = seat(M, pk), h = kit.feature(lm, ID.PARK)?.h ?? 40;
    // fourteen levels (Peikko, the precast supplier; OSM says 12) in the mapped 40 m
    parkingDeck(M, pk, st.y, 14, (h - 1.2) / 14, { roofCars: 0.5, lamps: true, facade: { kind: 'parking', wall: 'offwhite', floor: (h - 1.2) / 14, bay: 9 } });
    aviationRoof(M, pk, st.y + h);
  }

  // ================================================================ the other named buildings
  const lv = ring(ID.LAKEVIEW);
  if (lv) { done.add(ID.LAKEVIEW); lean(C, lv, bh(ID.LAKEVIEW, 28.4), { wall: 'concrete', glass: 'darkGlass', floor: 4.0, band: 0.48, coping: 'darkConcrete', lobby: 4.5 }); }
  const nw = ring(ID.WOODLANDS);
  if (nw) { done.add(ID.WOODLANDS); lean(C, nw, bh(ID.WOODLANDS, 29.6), { wall: 'white', glass: 'glassBlue', floor: 4.0, band: 0.5, lobby: 4.5 }); }
  const vm = ring(ID.VIDYA);
  if (vm) { done.add(ID.VIDYA); lean(C, vm, bh(ID.VIDYA, 20.4), { wall: 'cream', glass: 'darkGlass', floor: 3.6, band: 0.4, mode: 'home', share: 0.25 }); }
  const peb = ring(ID.PEB);
  if (peb) { done.add(ID.PEB); const r = lean(C, peb, bh(ID.PEB, 7.9), { wall: 'cladding', roof: 'steel', mode: 'none', shedUnder: 9 }); solar(M, inset(peb, 2), r.top + 0.1, { share: 0.85, margin: 1, seg: 8 }); }
  const sh = ring(ID.SHED);
  if (sh) {
    done.add(ID.SHED);
    const st = seat(M, sh), h = bh(ID.SHED, 9.0);
    M.G.walls('cladding', sh, st.lo - 1.5, st.y + h - 1.5);
    // a ribbed metal roof: a row of shallow barrels along the long side
    const e0 = ringEdges(sh, 5).sort((a, b) => b.len - a.len)[0];
    if (e0) {
      const L = e0.len, D = Math.max(...sh.map((p) => Math.abs((p[0] - e0.a[0]) * e0.n[0] + (p[1] - e0.a[1]) * e0.n[1])));
      const nb = Math.max(2, Math.round(D / 9));
      for (let k = 0; k < nb; k++) {
        const d0 = -(k * D) / nb, d1 = -((k + 1) * D) / nb;
        const q: V2[] = [at(e0, 0, d0), at(e0, L, d0), at(e0, L, d1), at(e0, 0, d1)];
        sheet(C, q, (p) => {
          const d = (p[0] - e0.a[0]) * e0.n[0] + (p[1] - e0.a[1]) * e0.n[1];
          const t = (d - d0) / (d1 - d0);
          return st.y + h - 1.5 + 1.4 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
        }, { top: 'steel', under: 'darkSteel', edge: 'steel', t: 0.2 });
      }
    }
  }
  const tn = ring(ID.TENT);
  if (tn) {
    done.add(ID.TENT);
    const st = seat(M, tn), h = bh(ID.TENT, 8.6), c = centreOf(tn), R = Math.sqrt(ringArea(tn) / Math.PI);
    sheet(C, inset(tn, -0.5), (p) => st.y + h - 4 + 4 * Math.max(0, 1 - Math.hypot(p[0] - c[0], p[1] - c[1]) / R), { top: 'membrane@0.3', under: 'membrane', edge: 'white', t: 0.15 });
    const post = M.unit('box', 'steel');
    for (const p of tn) M.put(post, p[0], st.lo - 0.3, p[1], 0, 0.25, st.y + h - 4 - st.lo + 0.3, 0.25);
  }

  // ================================================================ every other building the tiles leave to the model
  let n = 0;
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    done.add(f.id);
    const h = f.bh ?? f.h ?? 5;
    lean(C, f.ring, h, { wall: h > 9 ? 'offwhite' : 'cream', glass: 'darkGlass', floor: 3.6, mode: h < 6 ? 'none' : 'office', coping: null, minEdge: 8 });
    n++;
  }

  // ================================================================ trees: the campus is wooded (about 62,000 trees)
  const site = sites[0] ?? [];
  const blocked = (p: V2) => kit.features(lm, (x) => (x.k === 'building' || x.k === 'water') && !!x.r).some((f) => f.ring && inside(p, inset(f.ring, -4)));
  const cx = CE, ringR = (p: V2) => { const e = p[0] * east[0] + p[1] * east[1], s = -(p[0] * north[0] + p[1] * north[1]); return Math.hypot(e - cx[0], s - cx[1]); };
  let planted = 0;
  for (const e of ringEdges(site, 20)) {
    for (let u = 6; u < e.len - 6 && planted < 70; u += 15) {
      const p = at(e, u, -6);
      if (blocked(p) || ringR(p) < 112) continue;
      C.grove.tree(p[0], p[1], 3.4 + M.rand() * 1.6);
      planted++;
    }
  }

  C.build(group);
  notes.unshift(`Zoho's Estancia campus: the North Plaza circle (traced from 2026 imagery) of Second Empire wings in pale stone with slate mansards, the auditorium with its skylit roof at the heart, the domed portico (the dome still in scaffolding, as photographed in September 2026), the mapped North and South Plaza blocks, the round glass Bucket Building flaring towards its top, the 14-level car park, Lake View, New Woodlands, Vidya Mandir and ${n} other buildings at their 2.5D heights. Window rhythm, dormers, columns and trees are illustrated.`);
  return { group, notes: notes.join(' '), animate: C.animate };
}

// ================================================================================================== parts

interface EmpireOpts { floors: number; mansard?: number; wall?: MKey; roof?: MKey; glass?: MKey }

/**
 * A Second Empire wing: pale stone walls with an arcaded ground floor, a glass strip per floor broken into windows by
 * stone piers, a cornice, and a dark slate mansard with dormers (or a flat roof and balustrade when mansard is 0).
 */
function empire(C: Campus, ring: V2[], h: number, o: EmpireOpts): { y0: number; top: number } {
  const M = C.M;
  if (ring.length < 3) return { y0: 0, top: 0 };
  const st = seat(M, ring, 10), y0 = st.y, base = st.lo - 1.5;
  const man = o.mansard ?? 6, eave = y0 + h - man, wall = o.wall ?? 'offwhite';
  const stone = `${wall}@0.22` as MKey;
  M.G.walls(stone, ring, base, eave);
  const glass = o.glass ?? 'darkGlass', lit = litKey(glass);
  const fl = (eave - y0 - 5.2) / Math.max(1, o.floors - 1);
  const busy: boolean[] = [];
  for (let f = 0; f < o.floors; f++) busy.push(M.rand() < 0.5);
  const pier = M.unit('fin', stone);
  for (const e of ringEdges(ring, 2.5)) {
    // the arcade: tall openings on the ground floor
    M.wallQuad(M.rand() < 0.7 ? warm('darkGlass') : 'darkGlass', e, 0.4, e.len - 0.4, y0 + 0.4, y0 + 4.4, 0.05);
    for (let f = 1; f < o.floors; f++) {
      const ya = y0 + 5.2 + (f - 1) * fl + 0.9, yb = ya + fl * 0.55;
      M.wallQuad(busy[f] ? (M.rand() < 0.75 ? lit : glass) : (M.rand() < 0.08 ? lit : glass), e, 0.3, e.len - 0.3, ya, yb, 0.05);
    }
    // stone piers between the windows, full height, and the string course over the ground floor
    const np = Math.max(1, Math.round(e.len / 3.6));
    for (let k = 0; k <= np; k++) {
      const p = at(e, (e.len * k) / np, 0.06);
      M.onWall(pier, p[0], y0 + 4.6, p[1], e.n, k === 0 || k === np ? 1.4 : 1.15, eave - y0 - 5.4, 0.22);
    }
    M.wallQuad(stone, e, 0, e.len, y0 + 4.4, y0 + 5.2, 0.3);
    // the cornice
    M.wallQuad('white@0.25', e, 0, e.len, eave - 0.9, eave, 0.45);
  }
  if (man <= 0) {
    // a flat roof with a stone balustrade
    M.G.cap('concrete', ring, eave, 1);
    M.G.walls(stone, inset(ring, -0.3), eave, eave + 1.1);
    wallsIn(M, stone, inset(ring, 0.1), eave, eave + 1.1);
    return { y0, top: eave + 1.1 };
  }
  // the mansard: a steep slate slope to a ring 2.6 m in, then a flat top
  const inner = inset(ring, 2.6), topY = eave + man * 0.82;
  const slate: MKey = o.roof ?? 'darkSteel';
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], ai = inner[i], bi = inner[(i + 1) % ring.length];
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, mix = (ai[0] + bi[0]) / 2, miz = (ai[1] + bi[1]) / 2;
    M.G.quad(slate, [a[0], eave, a[1]], [b[0], eave, b[1]], [bi[0], topY, bi[1]], [ai[0], topY, ai[1]], [mx - mix, 1.2, mz - miz]);
  }
  M.G.cap('darkConcrete', inner, topY, 1);
  // a zinc crest along the top
  for (const e of ringEdges(inner, 3)) M.wallQuad('steel', e, 0, e.len, topY - 0.05, topY + 0.6, 0.02);
  // dormers on the slope every 5.4 m, their windows lit at night
  const dorm = M.unit('box', wall), dwin = M.unit('proud', 'windowLit');
  for (const e of ringEdges(ring, 6)) {
    const nd = Math.max(1, Math.floor(e.len / 5.4));
    for (let k = 0; k < nd; k++) {
      const u = ((k + 0.5) * e.len) / nd, p = at(e, u, -0.9), yaw = -Math.atan2(e.t[1], e.t[0]);
      M.put(dorm, p[0], eave + 0.6, p[1], yaw, 1.7, 2.3, 1.6);
      const q = at(e, u, -0.08);
      M.onWall(dwin, q[0], eave + 1.0, q[1], e.n, 0.9, 1.3, 0.05);
    }
  }
  return { y0, top: topY + 0.6 };
}

/** The auditorium at the circle's heart: a drum in pale stone, its flat roof set with square skylights, a foyer ring. */
function auditorium(C: Campus, c: V2) {
  const M = C.M;
  const R = 32, g = M.g(c[0], c[1]);
  const drum = circle(c, R, 28), foyer = circle(c, R + 8, 28);
  M.G.walls('offwhite@0.22', drum, g - 1.5, g + 16);
  M.G.cap('bronze', drum, g + 16, 1);
  for (const e of ringEdges(drum, 1)) {
    M.wallQuad('stone', e, 0, e.len, g + 15.2, g + 16.2, 0.35);
    M.wallQuad(M.rand() < 0.6 ? warm('darkGlass') : 'darkGlass', e, 0.6, e.len - 0.6, g + 10.5, g + 14, 0.05);
  }
  // the foyer ring, lower, its glass lit
  M.G.walls('offwhite', foyer, g - 1.5, g + 8);
  wallsIn(M, 'offwhite', drum, g + 7.9, g + 8);
  capHoles(M, 'concrete', foyer, [drum], g + 8);
  for (const e of ringEdges(foyer, 1)) M.wallQuad(warm('glass'), e, 0.3, e.len - 0.3, g + 0.4, g + 6.8, 0.05);
  // the skylight grid: twelve raised glass boxes, glowing at night
  const sky = M.unit('box', 'glass@0.5');
  for (let i = -1.5; i <= 1.5; i++) for (let j = -1; j <= 1; j++) {
    const p: V2 = [c[0] + i * 11, c[1] + j * 13];
    if (Math.hypot(p[0] - c[0], p[1] - c[1]) > R - 7) continue;
    M.put(sky, p[0], g + 16, p[1], 0.5, 4.4, 1.6, 4.4);
  }
}

/**
 * The dome and its portico: a block under a dome on a colonnaded drum (in scaffolding, as in September 2026) and a giant
 * portico of fluted columns under a pediment, facing out along d.
 */
function domeAndPortico(C: Campus, c: V2, d: V2, _ax: V2[]) {
  const M = C.M;
  const g = M.g(c[0], c[1]);
  const t: V2 = [-d[1], d[0]];
  const P = (along: number, across: number): V2 => [c[0] + d[0] * along + t[0] * across, c[1] + d[1] * along + t[1] * across];
  // the block under the dome
  const blockR: V2[] = [P(-15, -15), P(13, -15), P(13, 15), P(-15, 15)];
  empire(C, blockR, 34, { floors: 6, mansard: 0 });
  const y0 = g + 34;
  // the drum, its colonnade and the dome
  lathe(C, 'offwhite@0.25', c, [[12.2, y0 - 0.5], [12.2, y0 + 10.5], [13.2, y0 + 10.6], [13.2, y0 + 12], [11.8, y0 + 12.1], [11.8, y0 + 15.5],
    [11.4, y0 + 17], [10.2, y0 + 21], [7.8, y0 + 24.5], [4.2, y0 + 27], [2.4, y0 + 27.6]], 24);
  const col = M.unit('cyl', 'offwhite@0.25');
  for (let k = 0; k < 20; k++) { const a = (k / 20) * Math.PI * 2; M.put(col, c[0] + Math.cos(a) * 13.4, y0, c[1] + Math.sin(a) * 13.4, 0, 1.0, 10.6, 1.0); }
  // the lantern
  M.G.post('offwhite@0.3', c[0], c[1], y0 + 27.4, y0 + 31.5, 2.2, 2.2, 10);
  lathe(C, 'darkSteel', c, [[2.6, y0 + 31.5], [2.0, y0 + 33], [0.8, y0 + 34.2], [0.01, y0 + 35.5]], 10);
  // the scaffold round the dome: standards and three lifts
  const sc = M.unit('box', 'steel');
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; M.put(sc, c[0] + Math.cos(a) * 14.6, y0 + 12, c[1] + Math.sin(a) * 14.6, 0, 0.12, 14, 0.12); }
  for (const y of [y0 + 15, y0 + 19.5, y0 + 24]) M.G.post('steel', c[0], c[1], y, y + 0.15, 14.6, 14.6, 24, true);
  // the portico: six columns across and two deep, 22 m tall, an entablature and a pediment
  const pc = M.unit('cyl', 'offwhite@0.25');
  for (let i = 0; i < 6; i++) for (const a of [15.5, 21.5]) {
    const p = P(a, -12.5 + i * 5);
    M.put(pc, p[0], M.g(p[0], p[1]) - 0.2, p[1], 0, 1.7, 22.2, 1.7);
  }
  const yaw = -Math.atan2(t[1], t[0]);
  const ent = P(18.5, 0);
  M.G.box('offwhite@0.25', ent[0], g + 23.2, ent[1], 32, 2.4, 11.4, yaw);
  // the pediment: a low triangular gable facing out, its tympanum carved (a darker panel)
  const yb = g + 24.4, ya = g + 31;
  const L = P(24.2, -16), R = P(24.2, 16), A = P(24.2, 0), Lb = P(12.8, -16), Rb = P(12.8, 16), Ab = P(12.8, 0);
  M.G.triF('offwhite@0.25', [L[0], yb, L[1]], [R[0], yb, R[1]], [A[0], ya, A[1]], [d[0], 0, d[1]]);
  M.G.quad('darkSteel', [L[0], yb, L[1]], [A[0], ya, A[1]], [Ab[0], ya, Ab[1]], [Lb[0], yb, Lb[1]], [-t[0], 1, -t[1]]);
  M.G.quad('darkSteel', [A[0], ya, A[1]], [R[0], yb, R[1]], [Rb[0], yb, Rb[1]], [Ab[0], ya, Ab[1]], [t[0], 1, t[1]]);
  const tym = P(24.25, 0);
  M.G.box('stone', tym[0], g + 26.2, tym[1], 22, 2.6, 0.2, yaw);
  // the steps
  const stp = P(26.5, 0);
  for (let k = 0; k < 3; k++) M.G.box('granite', stp[0] - d[0] * k * 1.2, g - 0.3 + 0.3 * (3 - k), stp[1] - d[1] * k * 1.2, 34, 0.6, 3.0, yaw);
}

/** The Bucket Building: a round tower of blue glass in silver floor bands, flaring slightly towards its top, split by a dark core. */
function bucket(C: Campus, ring: V2[], h: number) {
  const M = C.M;
  const st = seat(M, ring), y0 = st.y, c = centreOf(ring);
  const floors = 12, fl = (h - 2) / floors;
  const sc = (y: number) => 1 + 0.07 * Math.pow(Math.max(0, (y - y0) / h), 1.4);
  const R = (y: number) => ring.map(([x, z]) => [c[0] + (x - c[0]) * sc(y), c[1] + (z - c[1]) * sc(y)] as V2);
  M.G.walls('glassBlue', ring, st.lo - 1.5, y0 + fl);
  for (let f = 0; f < floors; f++) {
    const ya = y0 + f * fl, yb = ya + fl, ra = R(ya), rb = R(yb);
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      const lit = M.rand() < 0.4;
      const a0 = ra[i], b0 = ra[j], a1 = rb[i], b1 = rb[j];
      const n: [number, number, number] = [(a0[0] + b0[0]) / 2 - c[0], 0, (a0[1] + b0[1]) / 2 - c[1]];
      // the glass and the silver band at the floor line
      M.G.quad(lit ? warm('glassBlue') : 'glassBlue', [a0[0], ya + 0.7, a0[1]], [b0[0], ya + 0.7, b0[1]], [b1[0], yb, b1[1]], [a1[0], yb, a1[1]], n);
      const k = 1.004;
      M.G.quad('steel', [c[0] + (a0[0] - c[0]) * k, ya - 0.05, c[1] + (a0[1] - c[1]) * k], [c[0] + (b0[0] - c[0]) * k, ya - 0.05, c[1] + (b0[1] - c[1]) * k],
        [c[0] + (b0[0] - c[0]) * k, ya + 0.75, c[1] + (b0[1] - c[1]) * k], [c[0] + (a0[0] - c[0]) * k, ya + 0.75, c[1] + (a0[1] - c[1]) * k], n);
    }
  }
  const top = y0 + h - 2, rt = R(top);
  M.G.cap('concrete', rt, top, 1);
  M.G.walls('steel', rt, top, top + 1.4);
  // the dark core splitting the drum: a recessed vertical slot on the longest axis
  const e = ringEdges(ring, 1).sort((a, b) => b.len - a.len)[0];
  if (e) {
    const p = at(e, e.len / 2, 0.3);
    M.G.box('black', p[0], (y0 + top + 3) / 2, p[1], 3.2, top + 3 - y0, 3.2, -Math.atan2(e.t[1], e.t[0]));
  }
  aviationRoof(M, rt, top + 1.4);
  void ringArea;
}

function inside(p: V2, poly: V2[]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i], [xj, zj] = poly[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
