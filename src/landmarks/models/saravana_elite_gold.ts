// Saravana Stores Elite Gold, 3 Doraiswamy Road, T. Nagar: the Saravana family's gold and diamond showroom on the
// south side of Doraiswamy Road, re-clad between 2022 and 2026 in white three-dimensional diamond relief.
//
// MAPPED: OSM way w1126048197 (55 x 28 m): its 27.7 m north front on Doraiswamy Road, the long west side with a
// corner block standing 1.6 m proud at its north end, the stepped east side next to Elite Diamonds (a separate model).
// Faces are found by the compass.
// MEASURED: Google Open Buildings 2.5D 17.4 m (80th percentile); OSM 4 levels. The store's own page lists basement,
// ground and three floors: a 4.6 m ground floor, three 3.8 m floors and a 1.4 m parapet make the 17.4 m.
// ILLUSTRATED (Google Street View, April 2026; the old facade is in an October 2022 photograph): the white and
// pale-grey diamond relief on the front and the west side with larger diamonds on the north-west corner block, over a
// light-grey base; the projecting pale stone portal with gold trim in the middle of the front, its gold frame with
// "SARAVANA STORES", "Elite" and "GOLD" and the gold Tamil "சரவணா ஸ்டோர்ஸ்" (the crest and a second, unreadable
// Tamil line are left out); the glass doors, the red carpet and the potted palms; the white vertical box on the
// north-west corner with blue "SARAVANA", "Elite" and "GOLD & DIAMONDS" over a jewellery poster (drawn plain); the
// rooftop sign of open white slats on a steel tower, cantilevered past the north-west corner and facing west-north-west
// down Doraiswamy Road, with red "SARAVANA STORES", blue script "Elite" and small orange "GOLD" (the blue swoosh is left
// out). At night the letters glow as the October 2022 photographs show.
// Sources: Google Street View (Apr 2026); Justdial photographs (Oct 2022, night); saravanastores.in store list;
// SR Builders (4 storeys and a basement, 2013).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, inset, mass, plant, ringEdges, warm } from './_modern';
import { SCRIPT, Shop, diamonds, face, flutes, freeEdge, fromLeft, lattice, ledRect, ledRun, ledUp, poster, steps } from './_stores';

const G1 = 4.6, ROOF = 16.0, PAR = 1.4;
const RED = '#c8102e', BLUE = '#1f4fa3', GOLDC = '#d4a842', ORANGE = '#f08a1c';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1897), M = S.M;
  const ring = S.ring('w1126048197');
  if (ring.length < 3) return { group, notes: 'Elite Gold footprint (w1126048197) is not mapped.' };
  const N = S.dir('N'), W = S.dir('W');
  const front = face(ring, N), L = front.len, U = (s: number) => fromLeft(front, s);
  const wests = ringEdges(ring, 3).filter((e) => e.n[0] * W[0] + e.n[1] * W[1] > 0.8);
  // the north-west corner block: the shorter west face (it stands proud of the long one)
  const westLong = wests.sort((a, b) => b.len - a.len)[0], westCorner = wests.find((e) => e !== westLong);

  // ---------------------------------------------------------------- body: light-grey base, white relief above
  mass(M, ring, 0, ROOF, { body: 'cladding', parapet: PAR, roof: 'concrete', coping: 'white', facade: null });
  const relief = (e: typeof front, u0: number, u1: number, size: number) => {
    M.wallQuad('white', e, u0, u1, G1, ROOF + PAR, 0.03);
    diamonds(M, e, u0, u1, G1 + 0.1, ROOF + PAR - 0.1, { mat: 'offwhite@0.38', size, depth: size * 0.28, off: 0.05 });
  };
  const cornerS = 4.6;  // the corner band at the west end of the front
  const portalW = Math.min(7.2, L * 0.26), pc = L / 2;
  // the front: relief either side of the portal, the corner band in larger diamonds
  relief(front, Math.min(U(0.2), U(pc - portalW / 2)), Math.max(U(0.2), U(pc - portalW / 2)), 1.25);
  relief(front, Math.min(U(pc + portalW / 2), U(L - cornerS)), Math.max(U(pc + portalW / 2), U(L - cornerS)), 1.25);
  {
    // above the portal
    const a = U(pc - portalW / 2), b = U(pc + portalW / 2);
    M.wallQuad('white', front, Math.min(a, b), Math.max(a, b), 10.4, ROOF + PAR, 0.03);
    diamonds(M, front, Math.min(a, b), Math.max(a, b), 10.9, ROOF + PAR - 0.1, { mat: 'offwhite@0.38', size: 1.25, depth: 0.35, off: 0.05 });
  }
  relief(front, Math.min(U(L - cornerS), U(L - 0.1)), Math.max(U(L - cornerS), U(L - 0.1)), 2.3);
  if (westLong) relief(westLong, 0.2, westLong.len - 0.2, 1.25);
  if (westCorner) relief(westCorner, 0.1, westCorner.len - 0.1, 2.3);
  // the light-grey base storey with its panel joints, glass at the doors
  for (const e of [front, ...wests]) {
    M.wallQuad('cladding', e, 0, e.len, 0, G1, 0.03);
    for (let u = 2.2; u < e.len - 1; u += 2.4) M.wallBox('stone', e, u - 0.04, u + 0.04, 0.2, G1, 0.05, 0.03);
    M.wallBox('steel', e, 0, e.len, G1 - 0.2, G1 + 0.1, 0.2, 0.03);
  }
  // the side and back walls: plain white with a few service windows
  for (const e of ringEdges(ring, 2)) {
    if (e === front || wests.includes(e)) continue;
    for (let u = 2.5; u < e.len - 2; u += 6) M.wallQuad(warm('darkGlass'), e, u, u + 1.4, 9.0, 10.4, 0.05);
  }

  // ---------------------------------------------------------------- the portal in the middle of the front
  {
    const u = U(pc), H = 10.4;
    M.wallBox('cream', front, u - portalW / 2, u + portalW / 2, 0, H, 0.9, 0);
    M.wallBox('sand', front, u - portalW / 2 + 0.45, u + portalW / 2 - 0.45, 0.2, H - 0.45, 0.25, 0.9);
    ledRect(M, front, u - portalW / 2, u + portalW / 2, 0.1, H, 'gold@1.6', 0.95, 0.12);
    ledRect(M, front, u - portalW / 2 + 0.45, u + portalW / 2 - 0.45, 0.2, H - 0.45, 'white@1.4', 1.18, 0.08);
    // the ornate gold frame with the names
    const fw = portalW - 1.6;
    S.board(front, u, 5.3, fw, 4.2, { mat: 'cream@1.1', frame: 'gold@1.1', fw: 0.18, off: 1.15, depth: 0.08, lines: [
      { text: 'SARAVANA STORES', h: 1.05, color: '#8a6420', glow: 1.3 },
      { text: 'Elite', h: 1.7, color: BLUE, font: SCRIPT, glow: 1.4 },
      { text: 'GOLD', h: 0.85, color: '#b8862a', glow: 1.3 },
    ] });
    S.text(front, u, 3.65, 'சரவணா ஸ்டோர்ஸ்', { h: 1.2, color: GOLDC, glow: 1.6, maxW: fw, off: 1.17 });
    M.wallQuad(warm('glass'), front, u - fw / 2, u + fw / 2, 0.15, 3.45, 1.16);
    M.wallBox('gold', front, u - 0.06, u + 0.06, 0.15, 3.45, 0.1, 1.16);
    // one low step and the red carpet, potted palms either side
    steps(M, front, u - portalW / 2 - 0.6, u + portalW / 2 + 0.6, 0.2, { n: 1, tread: 1.6, mat: 'granite', off: 0.9 });
    M.wallBox('red', front, u - 1.1, u + 1.1, 0.2, 0.24, 2.2, 0.9);
    for (const s of [-1, 1]) {
      const p = at(front, u + s * (portalW / 2 + 1.3), 1.4);
      M.G.post('darkGranite', p[0], p[1], -0.2, 0.9, 0.45, 0.35, 8);
      S.grove.palm(p[0], p[1], 2.8, 1.1);
    }
  }

  // ---------------------------------------------------------------- the white vertical box on the north-west corner
  {
    const s = L - 1.7, u = U(s);
    S.board(front, u, 9.6, 3.0, 6.4, { mat: 'white@1.3', depth: 0.5, off: 0.38, led: 'paintBlue@1.6', lines: [
      { text: 'SARAVANA', h: 0.9, color: BLUE, glow: 1.3 },
      { text: 'Elite', h: 1.9, color: BLUE, font: SCRIPT, glow: 1.3, gap: 0.3 },
      { text: 'GOLD &', h: 0.75, color: BLUE, glow: 1.3, gap: 0.2 },
      { text: 'DIAMONDS', h: 0.75, color: BLUE, glow: 1.3 },
    ] });
    poster(M, front, u, 4.9, 3.0, 4.4, { frame: 'white', mat: 'sand@1.0', off: 0.38 });
  }

  // ---------------------------------------------------------------- the rooftop sign over the north-west corner
  {
    // the corner of the front at its west end, the sign standing on it and leaning out past it
    const corner = at(front, U(L), 0);
    const facing = S.dir(290);
    const w = 13.0, h = 5.2, lift = 3.2, y = ROOF + PAR;
    const c: [number, number] = [corner[0] + facing[0] * 0.4 - N[0] * 2.5, corner[1] + facing[1] * 0.4 - N[1] * 2.5];
    const e = freeEdge(c, facing, w);
    // the steel tower under it and the open white slat board
    lattice(M, e, w / 2, 4.0, 2.4, ROOF, y + lift, { mat: 'darkSteel', off: -2.6 });
    lattice(M, e, w / 2, w * 0.9, 1.0, y + lift, y + lift + h, { mat: 'darkSteel', off: -1.2, bay: 3.2 });
    M.onWall(M.unit('box', 'white@0.8'), c[0] - facing[0] * 0.1, y + lift, c[1] - facing[1] * 0.1, e.n, w, 0.25, 0.3);
    M.onWall(M.unit('box', 'white@0.8'), c[0] - facing[0] * 0.1, y + lift + h - 0.25, c[1] - facing[1] * 0.1, e.n, w, 0.25, 0.3);
    flutes(M, e, 0.1, w - 0.1, y + lift, y + lift + h, { step: 0.38, mat: 'white@0.9', depth: 0.28, width: 0.22, off: -0.2 });
    S.text(e, w * 0.36, y + lift + 1.9, 'SARAVANA STORES', { h: 2.2, color: RED, glow: 1.8, maxW: w * 0.66, off: 0.2 });
    S.text(e, w * 0.82, y + lift + 1.35, 'Elite', { h: 3.6, color: BLUE, font: SCRIPT, glow: 1.8, maxW: w * 0.3, off: 0.2 });
    S.text(e, w * 0.82, y + lift + 0.35, 'GOLD', { h: 1.1, color: ORANGE, glow: 1.8, off: 0.2 });
    ledRun(M, e, 0.2, w - 0.2, y + lift + h + 0.15, 'white@1.6', 0.0, 0.14);
    ledRun(M, e, 0.2, w - 0.2, y + lift - 0.1, 'white@1.6', 0.0, 0.14);
  }

  // ---------------------------------------------------------------- night: festival lights along the front and side
  // (warm fairy lights hang from the parapet in the October 2022 night photographs)
  for (const e of [front, ...wests]) {
    ledRun(M, e, 0.1, e.len - 0.1, ROOF + PAR - 0.15, 'lamp', 0.42, 0.12);
    ledRun(M, e, 0.1, e.len - 0.1, G1 + 0.05, 'lamp', 0.42, 0.12);
    for (let u = 1.2; u < e.len - 0.5; u += 2.4) ledUp(M, e, u, G1 + 0.3, ROOF + PAR - 0.2, 'lamp', 0.45, 0.06);
  }

  // ---------------------------------------------------------------- roof plant
  plant(M, inset(ring, 4), ROOF, { density: 0.3, kinds: ['ahu', 'chiller', 'tank'] });

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1126048197; 17.4 m from Google 2.5D (basement, ground and three floors). The white diamond relief, '
      + 'the stone portal and the signs (Street View, April 2026) are illustrated; the crest, the swoosh and the model on the '
      + 'corner poster are left out.',
  };
}
