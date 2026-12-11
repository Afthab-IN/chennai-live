// Udhayam Theatre site, Ashok Pillar, Ashok Nagar: the four-screen complex (Udhayam, Chandran, Suriyan and, later,
// Mini Udhayam, over 2,000 seats) built by six brothers from Udhayathur on a 1.31-acre plot bought from the Tamil Nadu
// Housing Board under a 1983 sale deed, opened in 1983 with Sivappu Sooriyan. It closed in December 2024 (last film
// Pushpa 2), was sold to Casagrand for a residential tower and was pulled down in February 2025 ("completely
// demolished" by 29 March 2025). In February 2026 the cleared plot stood behind blue sheet hoarding with the developer's
// display board and flags, no crane yet; later progress is not documented, so this model draws the hoarded site.
//
// MAPPED: the record is the plot itself, the OSM construction area w215475865 ("Upcoming Casagrand Project", 5,772 m2,
// the theatre's 1.31 acres and the strip of the old compound), between the Inner Ring Road (north), 15th Avenue (west)
// and Bharathiyar Colony Road (south); the notch at its north-east corner is the jewellery shop w32653614, left to the
// tiles. The tiles drop every building whose centre lies inside the plot, which is only the satellite footprint
// o115e9069 at the south-east corner (3.4 m, 62 m2); the 2026 satellite view shows only shrubs and trees there, so it is
// not a building now (gone with the theatre, or a misread canopy) and is not drawn. (Until 12 Nov 2026
// the record sat on the bus stop point n11959593359 and the Ashok Nagar fire station under it, w1376937227, the wrong
// building; the fire station is now an ordinary tile building again.)
// MEASURED: nothing stands on the plot; the ground is 13.55 to 13.77 m, within 0.15 m of the record's origin.
// ILLUSTRATED (Google Street View February 2026, panos at 6 Chennai-Theni Highway on the Inner Ring Road): the blue
// corrugated hoarding round the plot with the developer's lit display board on the road frontage (its words and
// pictures left out) and three flags; the cleared ground with spoil heaps, an excavator and a site office with two
// site lamps (illustrated, not seen over the hoarding).
// GUESSED: everything inside the hoarding.
// Sources: Live Chennai 15 Feb 2024 and 1 Jan 2025; DT Next 1 Jan 2025; TamilSpark Feb 2025; X posts by @UpdatesChennai
// (Nov 2024 to Mar 2025, dates from the post ids); Google Street View Feb 2026.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, at, centreOf, inset } from './_modern';
import { face, fromLeft } from './_stores';
import { Cine, cabin, excavator, flagPole, mound, poster1, sheetHoarding } from './_cinema';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const C = new Cine(kit, lm, 1983), S = C.S, M = C.M;
  let plot = kit.ringLocal(lm);
  if (plot.length < 3) plot = (kit.feature(lm, 'w215475865')?.ring as V2[] | undefined) ?? [];
  if (plot.length < 3) return { group, notes: 'Udhayam Theatre site: the plot w215475865 is not mapped.' };

  // ---------------------------------------------------------------- the hoarding round the plot
  {
    // a little inside the plot line, all round, on the plinth of the old compound wall
    const h = inset(plot, 0.6);
    sheetHoarding(M, [...h, h[0]].map(([x, z]) => [x, z] as V2), 6.0, { mat: 'boxBlue', plinth: 'concrete', step: 2.5 });
    // the developer's display board on the road frontage (lit, its words and pictures left out) and three flags
    const road = face(plot, S.dir('N'), 10);
    // about 11 m east of the plot's middle, as the February 2026 pano from the Inner Ring Road places it
    const u = fromLeft(road, road.len * 0.22);
    const fr = { ...road, a: at(road, 0, -0.55), b: at(road, road.len, -0.55) };
    poster1(M, fr, u - 6.5, u + 6.5, 1.2, 5.6, { mat: 'cladding@0.6', frame: 'black', off: 0.15, depth: 0.2 });
    for (const k of [-1, 0, 1]) {
      const p = at(road, fromLeft(road, road.len * 0.22 + k * 4.5 + 12), -3.0);
      flagPole(M, p[0], p[1], 9.5, (['boxBlue', 'white', 'paintOrange'] as const)[k + 1], [S.dir('E')[0], S.dir('E')[1]]);
    }
  }

  // ---------------------------------------------------------------- inside: spoil heaps, an excavator, the site office
  {
    const c = centreOf(plot), e = S.dir('E'), n = S.dir('N');
    const P = (de: number, dn: number): V2 => [c[0] + e[0] * de + n[0] * dn, c[1] + e[1] * de + n[1] * dn];
    mound(M, P(-18, -8), 7, 2.2, { mat: 'sand' });
    mound(M, P(-6, -14), 5, 1.6, { mat: 'boulder' });
    mound(M, P(14, 6), 6, 1.8, { mat: 'sand' });
    excavator(M, ...P(4, -4), Math.atan2(-n[1], n[0]) + 0.6);
    cabin(M, ...P(18, 12), -Math.atan2(e[1], e[0]), { w: 6, d: 2.5, mat: 'white' });
    cabin(M, ...P(18, 15.2), -Math.atan2(e[1], e[0]), { w: 6, d: 2.5, mat: 'boxBlue' });
    for (const [de, dn] of [[-22, 12], [18, -16]] as [number, number][]) {
      const p = P(de, dn), g = M.g(p[0], p[1]);
      M.G.post('darkSteel', p[0], p[1], g - 0.3, g + 8, 0.08, 0.07, 6);
      M.G.box('floodlight', p[0], g + 8.1, p[1], 0.8, 0.35, 0.4);
    }
  }

  C.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Udhayam was demolished in February and March 2025. The model draws its plot (OSM w215475865, the record\'s own '
      + 'outline) as it stood in February 2026 Street View, behind blue hoarding with the developer\'s board and flags; the '
      + 'cleared ground, the machines and the site office are illustrated. The one satellite footprint inside the plot '
      + '(o115e9069) is shrubs in the 2026 satellite view and is left out.',
  };
}
