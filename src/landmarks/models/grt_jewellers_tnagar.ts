// GRT Jewellers (G. R. Thanga Maligai), 21 Coats Road at North Usman Road, T. Nagar: the gold-glass tower on the
// corner of Coats Road, its Usman Road front a full-height blue glass panel in a cream frame with gold rays and the
// GRT name, separate floors for gold, diamond and silver inside.
//
// MAPPED: the point n4695173590 stands on OSM way w441568087 (building=commercial; 20.9 m on Usman Road, 37.2 m on
// Coats Road), found by the compass; the April 2026 Street View confirms the building.
// MEASURED: Google Open Buildings 2.5D 35.5 m (80th percentile): a 5.6 m ground storey and nine 3.25 m floors to a
// 34.9 m roof, the parapet to 35.5 m.
// ILLUSTRATED (Google Street View, April 2026: panos on the flyover and at 20 North Usman Road): the champagne-gold
// curtain glass with floor lines on the long sides; the Usman Road front with its cream frame round the full-height
// blue glass panel, the gold rays fanning over its top and the silver "GRT" over "JEWELLERS" in the middle (the gold
// lotus emblem at its foot is left out); the cream ground-floor front with the entrance steps, the glass doors, the
// fascia with "GRT" and "ஜி.ஆர்.டி" and the potted plants; the floodlights along the parapet. The festival pandal of
// red scaffolding over the entrance in the April views is temporary and left out. At night the gold glass glows in
// bands, the blue panel and the letters are lit and the fascia is backlit.
// GUESSED: the floor heights behind the glass; the back wall over the neighbours.
// Sources: Google Street View (Apr 2026); magicpin and shopkhoj listings (21 Coats Road, North Usman Road; separate
// floors for gold, diamond and silver); grtjewels.com.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, facade, inset, mass, plant, ringEdges, warm } from './_modern';
import { Shop, face, fromLeft, ledRun, shopGlass, steps } from './_stores';
import { arch, parapetLamps, pot, rays } from './_bazaar';

const G1 = 5.6, FH = 3.25, NF = 9, ROOF = G1 + NF * FH, PAR = 0.6;   // roof 34.85
const MAROON = '#8a1c24';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1568), M = S.M;
  const ring = S.ring('w441568087');
  if (ring.length < 3) return { group, notes: 'The GRT footprint (w441568087) is not mapped.' };
  const west = face(ring, S.dir('W')), L = west.len, U = (s: number) => fromLeft(west, s), uc = U(L / 2);

  // ---------------------------------------------------------------- the gold glass tower
  mass(M, ring, 0, ROOF, { body: 'sand', parapet: PAR, roof: 'concrete', coping: 'gold', facade: null });
  for (const e of ringEdges(ring, 3)) {
    if (e.i === west.i) continue;
    facade(M, e, G1, ROOF, { kind: 'curtain', glass: 'sand', lit: warm('sand'), share: 0.75, mode: 'retail', floor: FH, bay: 3.1, mullion: 1.55,
      frame: 'gold', band: 0.45, spandrel: 'gold', md: 0.12 });
    M.wallQuad('sand', e, 0, e.len, 0, G1, 0.04);
  }

  // ---------------------------------------------------------------- Usman Road: the cream frame and the blue panel
  const fw = Math.min(2.2, L * 0.11), yP = G1 + 0.6, yT = ROOF - 0.4;
  M.wallBox('cream', west, -0.2, L + 0.2, 0, ROOF + PAR, 0.5, 0);
  M.wallQuad('glassBlue@0.3', west, fw, L - fw, yP, yT - (L - 2 * fw) / 2, 0.52);
  arch(M, west, uc, yT - (L - 2 * fw) / 2 - 0.02, yT, L - 2 * fw, { mat: 'glassBlue@0.3', depth: 0.02, off: 0.5, seg: 14 });
  // fine grid lines of the glass panel
  for (let y = yP + FH; y < yT - (L - 2 * fw) / 2; y += FH) M.wallBox('steel', west, fw, L - fw, y - 0.04, y + 0.04, 0.05, 0.52);
  // the gold rays fanning over the top of the panel, from a hub under the arch
  const hubY = yT - (L - 2 * fw) / 2 - 1.5;
  rays(M, west, uc, hubY, 2.2, (L - 2 * fw) / 2 + 0.8, 18, 162, 9, { mat: 'gold@0.5', w: 0.45, off: 0.58, depth: 0.08 });
  // the silver GRT and JEWELLERS on the blue glass
  S.text(west, uc, hubY - 7.6, 'GRT', { h: 6.2, color: '#dfe1e4', glow: 0.9, off: 0.62 });
  S.text(west, uc, hubY - 9.4, 'JEWELLERS', { h: 1.8, color: '#dfe1e4', glow: 0.85, maxW: L - 2 * fw - 3, off: 0.62 });
  ledRun(M, west, fw - 0.1, L - fw + 0.1, yP - 0.1, 'white@0.8', 0.6, 0.08);

  // ---------------------------------------------------------------- the ground storey on Usman Road and Coats Road
  shopGlass(M, west, fw + 0.4, L - fw - 0.4, 0.9, G1 - 0.4, { bay: 3.4, pier: 'cream', frame: 'gold', glass: warm('glass'), transom: 0.9, riser: 0.15, off: 0.55 });
  steps(M, west, fw + 0.5, L - fw - 0.5, 0.9, { n: 5, tread: 0.34, mat: 'granite', rail: 'gold', rails: 3, off: 0.55 });
  S.board(west, U(L * 0.27), G1 - 0.1, 7.0, 1.6, { mat: 'cream@0.45', frame: 'gold', fw: 0.1, depth: 0.25, off: 0.55, lines: [
    { text: 'ஜி.ஆர்.டி', h: 1.3, color: MAROON, glow: 0.85 }] });
  S.board(west, U(L * 0.73), G1 - 0.1, 7.0, 1.6, { mat: 'cream@0.45', frame: 'gold', fw: 0.1, depth: 0.25, off: 0.55, lines: [
    { text: 'GRT', h: 1.4, color: MAROON, glow: 0.85 }] });
  // potted plants along the forecourt
  for (let s = 1.2; s < L - 1; s += 2.4) {
    if (Math.abs(s - L / 2) < 4) continue;
    const p = at(west, U(s), 4.6);
    pot(M, p[0], p[1]);
  }
  {
    const coats = face(ring, S.dir('S'));
    shopGlass(M, coats, 2, Math.min(coats.len - 2, 22), 0.4, G1 - 0.4, { bay: 4.0, pier: 'cream', frame: 'gold', glass: warm('glass') });
  }

  // ---------------------------------------------------------------- the roof: floodlights, plant
  parapetLamps(M, west, 0.4, L - 0.4, ROOF + PAR, { step: 2.6, reach: 1.0, rise: 0.8 });
  for (const e of ringEdges(ring, 10)) if (e.i !== west.i) parapetLamps(M, e, 1, e.len - 1, ROOF + PAR, { step: 6, reach: 0.8, rise: 0.7 });
  plant(M, inset(ring, 3), ROOF, { density: 0.3, kinds: ['ahu', 'chiller', 'tank'] });

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w441568087 under the point n4695173590; ten storeys to 35.5 m (Google 2.5D). The gold curtain glass, '
      + 'the cream-framed blue panel with its gold rays and the GRT letters, the entrance and fascia and the parapet floodlights are '
      + 'illustrated from April 2026 Street View; the lotus emblem and the festival pandal are left out.',
  };
}
