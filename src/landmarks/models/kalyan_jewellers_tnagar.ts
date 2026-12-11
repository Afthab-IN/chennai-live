// Akshaya Thanga Maligai (ATM), formerly Kalyan Jewellers, 31/16 (54 and 55/16) North Usman Road near Panagal Park,
// T. Nagar: the first showroom of Kalyan Jewellers' Tamil brand, opened on Friday 21 August 2026 in the building
// that carried the KALYAN JEWELLERS boards until then, re-clad in beige with the Tamil name on a silver fascia.
//
// THE RECORD: OSM way w1551301318 ("Kalyan Jewellers") is the south half of one five-storey block; the north half is
// OSM way w354985267, already named "Akshaya Thanga Maligai" in OSM. The April 2026 Street View shows one white
// building across both halves (KALYAN JEWELLERS on its south part, a rounded north corner) and the August 2026
// photographs show the whole front re-clad as ATM, so the model builds both halves. The record's "self" suppression
// only clears w1551301318: w354985267 needs clearing too (see the report).
// MAPPED: both footprints (30.3 m on Usman Road together, 31 m deep), found by the compass; the front faces west to
// North Usman Road and the J. Anbazhagan flyover.
// MEASURED: Google Open Buildings 2.5D 18.9 m (south half) and 19.2 m (north half): a 4.6 m ground storey and four
// 3.6 m floors to a 19.0 m roof; the side parapets to 19.6 m and the raised middle to 20.9 m.
// ILLUSTRATED (Google Maps photographs of August 2026 at the opening; Google Street View, April 2026, for the massing
// and the parapet floodlights): the beige cladding in horizontal bands; the raised middle block with its large dark
// glass panel; the gold roundel high on the north block (drawn plain, its ATM lettering left out); the film star's
// poster on the south block (a plain lit panel); the ribbed silver fascia across the front with a gold roundel (plain)
// and "அக்ஷயா" over "தங்கமாளிகை" in maroon; the two white columns either side of the entrance, the glass doors and the
// rolling shutters; the floodlights on arms along the parapet. At night the fascia letters, the roundels and the
// poster glow and the floodlights wash the front.
// GUESSED: the floor heights; the side and back walls; what the dark panel is (glass or a screen, drawn as glass).
// Sources: Google Maps photographs (Aug 2026) of the "Akshaya Thanga Maligai" listing at this address; Google Street
// View (Apr 2026); Deccan Chronicle, 23 Aug 2026 (first ATM showroom opened on North Usman Road near Panagal Park);
// akshayathangamaligai.com (address).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, mass, ringEdges, tanks, centreOf, warm } from './_modern';
import { Shop, bands, face, fromLeft, ledRun, poster, shopGlass } from './_stores';
import { annulus, disc, hull, parapetLamps, ribs } from './_bazaar';

const G1 = 4.6, ROOF = 19.0, PAR = 0.6, MID = 20.9;
const MAROON = '#7a1626';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1318), M = S.M;
  const south = S.ring('w1551301318'), north = S.ring('w354985267');
  if (south.length < 3) return { group, notes: 'The Kalyan Jewellers footprint (w1551301318) is not mapped.' };
  const ring: V2[] = north.length >= 3 ? hull([...south, ...north]) : south;
  const front = face(ring, S.dir('W')), L = front.len, U = (s: number) => fromLeft(front, s);
  const span = (s0: number, s1: number): [number, number] => { const a = U(s0), b = U(s1); return [Math.min(a, b), Math.max(a, b)]; };

  // ---------------------------------------------------------------- the block: beige bands all round
  mass(M, ring, 0, ROOF, { body: 'sand', parapet: PAR, roof: 'concrete', coping: 'offwhite', facade: null });
  const ys: number[] = [];
  for (let y = G1 + 0.9; y < ROOF; y += 0.95) ys.push(y);
  for (const e of ringEdges(ring, 3)) bands(M, e, 0, e.len, ys, 0.12, 'offwhite', 0.05, 0);
  // the raised middle of the front, its parapet a step above the side blocks
  const k = L / 30.3, m0 = 7.0 * k, m1 = 21.0 * k;
  {
    const [a, b] = span(m0, m1);
    M.wallBox('sand', front, a, b, G1, MID, 0.45, 0);
    bands(M, front, a, b, ys.concat([ROOF + 0.4]), 0.12, 'offwhite', 0.05, 0.45);
    M.wallBox('offwhite', front, a - 0.1, b + 0.1, MID - 0.05, MID + 0.25, 0.6, 0);
    // the back of the raised parapet, seen over the roof
    M.wallBox('sand', front, a, b, ROOF, MID, 0.3, -0.3);
    // the large dark glass panel in its frame
    const [ga, gb] = span(9.8 * k, 19.3 * k);
    M.wallBox('offwhite', front, ga - 0.35, gb + 0.35, 11.2, 19.1, 0.12, 0.45);
    M.wallQuad('darkGlass@0.12', front, ga, gb, 11.5, 18.8, 0.6);
  }
  // the gold roundel high on the north block (plain) and the poster on the south block
  {
    const u = U(2.4 * k);
    disc(M, front, u, 12.8, 2.0, 'sand@0.6', 0.12);
    annulus(M, front, u, 12.8, 1.75, 2.2, 'gold@0.6', 0.16);
    const [pa, pb] = span(22.5 * k, 26.0 * k);
    poster(M, front, (pa + pb) / 2, 10.8, pb - pa, 4.4, { frame: 'offwhite', off: 0.1, depth: 0.15 });
  }

  // ---------------------------------------------------------------- the silver fascia with the Tamil name
  {
    const [fa, fb] = span(4.9 * k, 24.2 * k), yF = G1 - 0.1, hF = 5.2;
    M.wallBox('steel@0.25', front, fa, fb, yF, yF + hF, 0.35, 0.5);
    ribs(M, front, fa + 0.1, fb - 0.1, yF + 0.1, yF + hF - 0.1, { mat: 'cladding', step: 0.32, off: 0.86, depth: 0.05 });
    ledRun(M, front, fa, fb, yF + hF + 0.05, 'white@0.8', 0.9, 0.07);
    const ur = U(8.65 * k);
    disc(M, front, ur, yF + 2.9, 1.25, 'sand@0.6', 0.93);
    annulus(M, front, ur, yF + 2.9, 1.05, 1.45, 'gold@0.65', 0.96);
    const ut = U(17.6 * k), tw = 11.0 * k;
    S.text(front, ut, yF + 2.65, 'அக்ஷயா', { h: 2.45, color: MAROON, glow: 0.9, maxW: tw * 0.8, off: 0.98 });
    S.text(front, ut, yF + 0.35, 'தங்கமாளிகை', { h: 2.3, color: MAROON, glow: 0.9, maxW: tw, off: 0.98 });
  }

  // ---------------------------------------------------------------- the ground storey: columns, doors, shutters
  {
    const [da, db] = span(8.6 * k, 16.8 * k);
    shopGlass(M, front, da, db, 0.5, G1 - 0.3, { bay: 2.8, pier: 'offwhite', frame: 'gold', glass: warm('glass'), riser: 0.15 });
    for (const [s0, s1] of [[0.4, 6.2], [17.6, 21.9], [23.6, 29.9]]) {
      const [a, b] = span(s0 * k, s1 * k);
      M.wallQuad('steel', front, a, b, 0.2, G1 - 0.5, 0.1);
      for (let y = 0.5; y < G1 - 0.6; y += 0.32) M.wallBox('cladding', front, a, b, y, y + 0.05, 0.03, 0.1);
    }
    for (const s of [6.7 * k, 22.8 * k]) {
      const p = at(front, U(s), 0.75);
      M.G.post('white', p[0], p[1], -0.3, G1 - 0.1, 0.32, 0.32, 14);
      M.G.box('white', p[0], 0.15, p[1], 0.9, 0.3, 0.9, -Math.atan2(front.t[1], front.t[0]));
      M.G.box('white', p[0], G1 - 0.25, p[1], 0.85, 0.3, 0.85, -Math.atan2(front.t[1], front.t[0]));
    }
    M.wallBox('granite', front, U(8.2 * k) - 0.1, U(17.2 * k) + 0.1, -1.5, 0.5, 1.8, 0);
  }

  // ---------------------------------------------------------------- floodlights along the parapet, the roof
  {
    const [a, b] = span(0.5, L - 0.5);
    parapetLamps(M, front, a, b, ROOF + PAR, { step: 3.0, reach: 1.2, rise: 1.0 });
    const c = centreOf(ring);
    tanks(M, [[c[0] + 3, c[1] + 4], [c[0] + 3, c[1] - 4]], ROOF, 'black');
    const back = face(ring, S.dir('E'));
    const p = at(back, back.len / 2, -4);
    M.G.box('offwhite', p[0], ROOF + 1.5, p[1], 4.5, 3.0, 4.5, -Math.atan2(back.t[1], back.t[0]));
  }

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprints from OSM w1551301318 (Kalyan Jewellers) and w354985267 (its north half, Akshaya Thanga Maligai in OSM), built '
      + 'as the one block they are; about 19 m (Google 2.5D 18.9 and 19.2 m). Shown as it stands since 21 August 2026: the ATM '
      + 'showroom of Kalyan Jewellers, re-clad in beige with the Tamil name on a silver fascia; roundels and the poster are plain.',
  };
}
