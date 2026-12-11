// Chennai Citi Centre, Dr Radhakrishnan Salai, Mylapore: opened on 3 March 2006 (Chennai Citi Centre Holdings), about
// 3.26 lakh sq ft on two basement parking levels, a ground floor and six upper floors, with a 4-screen INOX (opened
// January 2007). Its front on Radhakrishnan Salai is a pastel "French neo-classical" composition (concept Frazer & Nag,
// executed by Eskay Designs): a rusticated pale-yellow base with pedimented shop windows, a white upper storey of
// framed panels, a central bay with an arched entrance, a frieze of roundels, a cartouche, CHENNAI CITI CENTRE on the
// parapet and a clock in a carved frame on top, statues on the corners. The interiors were revamped in 2024.
//
// MAPPED: this is an "inside" site (OSM area w29267290), so the model builds both buildings on it: the mall
// w211774101 (whose OSM name tag reads "International Research Institute for Manufacturing", a mapping error; name:en
// is the mall) and the Google footprint oa706ffa2, the 9.4 m chiller and cooling-tower yard at the south-east corner.
// Frame: +z north towards Radhakrishnan Salai (the front), +x west.
// MEASURED (Google Open Buildings 2.5D, 2023, 2 m grid): the main body 42 to 50 m (drawn 46.5 m), a higher rear-east
// part 52 to 59 m (drawn 55 m: the INOX auditoria and plant), the front block on the road 22 to 36 m (drawn 27.5 m to the
// parapet, the clock pediment to 34 m). The record's 48.9 m (the 2.5D 80th percentile) agrees with the main body;
// OSM's six levels (19.2 m) do not and are not used.
// ILLUSTRATED (from the Wikimedia Commons photographs of 2007, 2008 and 2013 and the satellite views): every element of
// the front listed above, the shop windows and generic fascia signs, the plainer cream faces of the main body with
// office windows on its upper floors (described as offices on the higher levels; not confirmed), the glass
// barrel skylights over the atria, the white roof box, solar panels and plant, the chiller yard with its fans.
// Sources: Wikipedia "Chennai Citi Centre" (opening, 150,000 sq ft retail in some counts, parking); property listings
// (2B + G + 6, 3,26,074 sq ft); Grokipedia (architects, INOX on the third floor, 2024 revamp; unverified); Wikimedia
// Commons "Chennai Citi Centre" (2008), "Chennai City Centre" (2007), "Chennai citi centre" (2013) and the atrium
// photograph with its barrel skylight; Google and Esri satellite views; Google 2.5D for the heights.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type MKey, type V2, at, clip, core, ellipse, facade, inset, mass, plant, rect, ringEdges, sign,
  signBand, skylight, solar, subEdge, textWidth, uplights, warm,
} from './_modern';

const MAIN = 46.5, REAR = 55.0, FRONT = 27.5;
const YELLOW: MKey = 'cream', WHITE: MKey = 'white', CORN: MKey = 'offwhite';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const M = new Modern(kit, lm, 2006);
  const mall = kit.feature(lm, 'w211774101')?.ring;
  if (!mall || mall.length < 3) return { group, notes: 'Chennai Citi Centre footprint missing.' };
  const es = ringEdges(mall, 2);
  const front = es.find((e) => e.n[1] > 0.9);
  const zs = mall.map((p) => p[1]);
  const zF = Math.max(...zs);
  // the front block is the 26 m deep strip along the road; the main body rises behind it
  const ZCUT = zF - 26;
  const frontBlock = clip(mall, 1, ZCUT, true), body = clip(mall, 1, ZCUT, false);

  // ---------------------------------------------------------------- the main body and its higher rear-east part
  if (body.length >= 3) {
    mass(M, body, 0, MAIN, { body: YELLOW, parapet: 1.2, roof: 'concrete', coping: CORN, facade: null });
    for (const e of ringEdges(body, 3)) {
      if (e.n[1] > 0.9) {
        // the face that rises behind the front block: plain cream with two bands and strip windows
        facade(M, subEdge(e, 3, e.len - 3), FRONT + 4, MAIN - 2, { kind: 'punched', wall: YELLOW, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.35, mode: 'office', floor: 4.6, bay: 4.2, win: [2.2, 1.9], sillH: 1.2, sill: true, frame: CORN });
        continue;
      }
      bodyFace(M, e);
    }
    const rr = clip(clip(body, 0, -6, false), 1, -8, false);
    if (rr.length >= 3) {
      const r2 = inset(rr, 1.0);
      mass(M, r2, MAIN, REAR, { body: YELLOW, parapet: 0.8, roof: 'concrete', coping: CORN, base: MAIN - 0.5, facade: null });
      for (const e of ringEdges(r2, 3)) M.wallBox(CORN, e, 0, e.len, REAR - 2.4, REAR - 1.6, 0.15);
      // solar panels on the raised roof (the blue arrays of the satellite view) and a little plant
      solar(M, inset(r2, 1.5), REAR + 0.05, { share: 0.9 });
      plant(M, inset(r2, 2), REAR + 0.05, { density: 0.12, kinds: ['tank', 'ahu'] });
    }
    // the roof: a glass barrel skylight over the main atrium, solar panels, plant, lift cores
    skylight(M, rect(-2, -12, 10, 12), MAIN + 0.05, { kind: 'barrel', glass: 'glass@0.4', frame: 'white', kerb: 0.8, kerbMat: CORN, rise: 3.2, rib: 2.4, angle: Math.PI / 2 });
    plant(M, clip(clip(inset(body, 4), 0, 14, true), 1, ZCUT - 4, false), MAIN + 0.05, { density: 0.4, kinds: ['ahu', 'chiller', 'tower'] });
    core(M, 24, -24, 7, 6, MAIN, 4.2, { mat: YELLOW });
  }

  // ---------------------------------------------------------------- the front block and its neo-classical face
  if (frontBlock.length >= 3) {
    mass(M, frontBlock, 0, FRONT, { body: WHITE, parapet: 1.6, roof: 'concrete', coping: CORN, facade: null });
    for (const e of ringEdges(frontBlock, 2)) {
      if (e.n[1] < -0.9) continue;
      if (e.n[1] > 0.9) continue;
      sideFront(M, e);
    }
    if (front) neoFront(M, subEdge(front, 0, front.len));
    // the front block's roof: a second barrel skylight and the white roof box (projection rooms)
    skylight(M, rect(-3, ZCUT + 4, 7, zF - 7), FRONT + 0.05, { kind: 'barrel', glass: 'glass@0.4', frame: 'white', kerb: 0.7, kerbMat: CORN, rise: 2.6, rib: 2.4, angle: Math.PI / 2 });
    M.G.prism(WHITE, rect(13, ZCUT + 3, 34, zF - 12), FRONT, FRONT + 3.8, 'concrete');
    plant(M, rect(-24, ZCUT + 3, -8, zF - 8), FRONT + 0.05, { density: 0.35, kinds: ['ahu', 'tank'] });
  }

  // ---------------------------------------------------------------- the chiller yard at the south-east corner
  const yard = byId(kit, lm, 'oa706ffa2')?.ring;
  if (yard && yard.length >= 3) chillerYard(M, yard, byId(kit, lm, 'oa706ffa2')?.bh ?? 9.4);

  // ---------------------------------------------------------------- the forecourt: palms, lamps and cars
  const grove = new Grove(kit, lm, 6);
  if (front) {
    for (const u of [4, 14, front.len - 14, front.len - 4]) { const p = at(front, u, 7.5); grove.palm(p[0], p[1], 7 + M.rand() * 2.5); }
    for (const u of [front.len / 2 - 11, front.len / 2 + 11]) streetLamp(M, at(front, u, 4.2));
    for (let k = 0; k < 4; k++) { const p = at(front, 8 + k * 7, 11); M.fleet.car(k === 2 ? 'auto' : 'car', p[0], 0, p[1], front.t[0], front.t[1], (['busWhite', 'steel', 'black'] as MKey[])[k % 3]); }
  }
  grove.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Both buildings on the mapped site (OSM w211774101 and the Google footprint oa706ffa2) at their 2.5D heights (the main '
      + 'body 46.5 m, the front block 27.5 m); the neo-classical front with its clock, cartouche, statues and CHENNAI CITI CENTRE letters is illustrated from photographs.',
  };
}

function byId(kit: Kit, lm: Landmark, id: string) {
  return kit.features(lm, (f) => f.id === id || f.id.startsWith(id + '-'))[0];
}

/** Plain faces of the main body: cream with floor bands, service doors, strip windows on the upper floors. */
function bodyFace(M: Modern, e: Edge) {
  const L = e.len;
  for (let y = 6; y < MAIN - 1; y += 6) M.wallBox(CORN, e, 0, L, y - 0.2, y + 0.2, 0.15);
  facade(M, subEdge(e, 4, L - 4), 31, MAIN - 2, { kind: 'punched', wall: YELLOW, glass: 'darkGlass', lit: warm('darkGlass'), share: 0.35, mode: 'office', floor: 4.6, bay: 4.2, win: [2.2, 1.9], sillH: 1.2, sill: true, frame: CORN });
  for (let u = 8; u < L - 8; u += 20) M.wallQuad('darkSteel', e, u, u + 4.5, 0, 4.4, 0.05);
}

/** The side faces of the front block: rusticated yellow base, white upper storey with framed panels, a cornice. */
function sideFront(M: Modern, e: Edge) {
  const L = e.len;
  rustication(M, e, 0.3, L - 0.3);
  M.wallQuad(WHITE, e, 0, L, 11.2, FRONT + 1.6, 0.03);
  for (let u = 3; u + 5 < L - 2; u += 7) panelFrame(M, e, u, u + 5, 13.0, 22.5);
  M.wallBox(CORN, e, 0, L, 10.6, 11.4, 0.35);
  M.wallBox(CORN, e, 0, L, FRONT - 0.8, FRONT, 0.6);
}

/** Horizontal rustication on the pale-yellow base: grooves every 0.9 m. */
function rustication(M: Modern, e: Edge, u0: number, u1: number) {
  M.wallQuad(YELLOW, e, u0, u1, 0, 10.6, 0.03);
  const key = M.unit('bar', 'sand');
  const c = at(e, (u0 + u1) / 2, 0.03);
  for (let y = 0.9; y < 10.6; y += 0.9) M.onWall(key, c[0], y, c[1], e.n, u1 - u0, 0.08, 0.02);
}

/** A recessed white panel framed by a moulding, with a small swag ornament at its top. */
function panelFrame(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number) {
  M.wallBox(CORN, e, u0 - 0.3, u1 + 0.3, y0 - 0.3, y0, 0.18);
  M.wallBox(CORN, e, u0 - 0.3, u1 + 0.3, y1, y1 + 0.3, 0.18);
  M.wallBox(CORN, e, u0 - 0.3, u0, y0, y1, 0.18);
  M.wallBox(CORN, e, u1, u1 + 0.3, y0, y1, 0.18);
  const m = (u0 + u1) / 2;
  M.wallBox('stone', e, m - 1.2, m + 1.2, y1 - 1.3, y1 - 0.5, 0.12);
}

/** A pedimented shop window (aedicule) on the rusticated base: white frame, pediment, lit glass. */
function aedicule(M: Modern, e: Edge, uc: number, w: number) {
  M.wallQuad(warm('glass'), e, uc - w / 2, uc + w / 2, 0.4, 6.8, 0.06);
  M.wallBox(WHITE, e, uc - w / 2 - 0.5, uc - w / 2, 0, 7.6, 0.3);
  M.wallBox(WHITE, e, uc + w / 2, uc + w / 2 + 0.5, 0, 7.6, 0.3);
  M.wallBox(WHITE, e, uc - w / 2 - 0.7, uc + w / 2 + 0.7, 6.8, 7.6, 0.35);
  // the pediment: a low triangle in front of the wall
  const a = at(e, uc - w / 2 - 0.8, 0.36), b = at(e, uc + w / 2 + 0.8, 0.36), t = at(e, uc, 0.36);
  M.G.triF(WHITE, [a[0], 7.6, a[1]], [b[0], 7.6, b[1]], [t[0], 9.0, t[1]], [e.n[0], 0, e.n[1]]);
  M.wallBox('stone', e, uc - 0.8, uc + 0.8, 7.8, 8.5, 0.4);
}

/**
 * The front on Radhakrishnan Salai, laid out along its edge: the rusticated base with pedimented shop windows and the
 * blue fascia, the white upper storey with framed panels, the cornice, the corner statues, and the central bay with its
 * arched entrance, the frieze of roundels, the cartouche, the name on the parapet and the clock in its carved frame.
 */
function neoFront(M: Modern, e: Edge) {
  const L = e.len, uc = L / 2, bay = 9.0;
  // the wings either side of the central bay
  for (const [u0, u1] of [[0, uc - bay], [uc + bay, L]] as [number, number][]) {
    const w = subEdge(e, u0, u1);
    rustication(M, w, 0.3, w.len - 0.3);
    const n = Math.max(1, Math.floor((w.len - 4) / 8));
    for (let k = 0; k < n; k++) aedicule(M, w, 3 + (k + 0.5) * ((w.len - 6) / n), 3.6);
    // the blue fascia with generic lit shop signs, as in the photographs
    M.wallBox('boxBlue', w, 0.3, w.len - 0.3, 9.0, 10.6, 0.25);
    signBand(M, { ...w, a: at(w, 0, 0.27), b: at(w, w.len, 0.27) }, 1, w.len - 1, 9.2, 1.2, { back: null, mats: ['white@0.9', 'sign', 'red@0.9'] });
    M.wallQuad(WHITE, w, 0, w.len, 11.2, FRONT + 1.6, 0.03);
    for (let u = 2; u + 5.5 < w.len - 1; u += 7.5) panelFrame(M, w, u, u + 5.5, 13.0, 23.0);
    // glass strips at the outer ends (as in the photographs, blue glass between the wing and the side)
    M.wallQuad(warm('glassBlue'), w, u0 === 0 ? 0.4 : w.len - 2.2, u0 === 0 ? 2.2 : w.len - 0.4, 11.5, 24, 0.09);
  }
  // the cornice and the parapet with a balustrade line all along
  M.wallBox(CORN, e, 0, L, 10.6, 11.4, 0.4);
  M.wallBox(CORN, e, 0, L, FRONT - 0.9, FRONT + 0.1, 0.7);
  M.wallBox(WHITE, e, 0, L, FRONT + 0.1, FRONT + 1.6, 0.35);
  // the statues on the parapet at the two front corners
  for (const u of [1.2, L - 1.2]) statue(M, at(e, u, 0.4), FRONT + 1.6);
  // ---- the central bay, a little proud of the wings
  M.wallBox(WHITE, e, uc - bay, uc + bay, -0.3, FRONT + 0.2, 1.2);
  const ce = { ...e, a: at(e, 0, 1.2), b: at(e, L, 1.2) };
  // the rusticated arch of the entrance with a shell keystone
  M.wallBox(YELLOW, ce, uc - bay, uc + bay, 0, 10.6, 0.1);
  archway(M, ce, uc, 6.4, 7.2);
  // the band of roundels (paterae) and the cornice over it
  M.wallBox(CORN, ce, uc - bay, uc + bay, 10.8, 12.6, 0.25);
  for (let k = -5; k <= 5; k++) M.G.post('sand', at(ce, uc + k * 1.55, 0.3)[0], at(ce, uc + k * 1.55, 0.3)[1], 11.2, 12.2, 0.42, 0.42, 10);
  M.wallBox(CORN, ce, uc - bay - 0.3, uc + bay + 0.3, 12.6, 13.3, 0.55);
  // the pale yellow panel above with the white cartouche (a crest of leaves: a plain raised shape here)
  M.wallBox(YELLOW, ce, uc - bay + 1, uc + bay - 1, 13.3, 20.6, 0.08);
  M.wallBox(CORN, ce, uc - 3.2, uc + 3.2, 15.4, 17.2, 0.3);
  M.wallBox(CORN, ce, uc - 1.4, uc + 1.4, 17.2, 19.6, 0.35);
  M.wallBox(CORN, ce, uc - bay - 0.4, uc + bay + 0.4, 20.6, 21.6, 0.6);
  // the attic: the name in bronze letters on the white band, lit warm at night
  M.wallBox(WHITE, ce, uc - bay + 0.5, uc + bay - 0.5, 21.6, 25.6, 0.1);
  const nameW = Math.min(textWidth('CHENNAI CITI CENTRE', 1.1), 2 * bay - 2.5);
  sign(M, 'CHENNAI CITI CENTRE', { at: at(ce, uc, 0.2), y: 22.6, n: e.n, h: 1.1, depth: 0.16, mat: 'bronze@0.8', maxW: nameW });
  M.wallBox(CORN, ce, uc - bay + 0.2, uc + bay - 0.2, 25.6, 26.2, 0.45);
  // the clock pediment rising above the parapet: a tall white tablet, the round clock in its dark carved frame,
  // scrolls either side and a segmental cap
  const pe = { ...ce, a: at(ce, 0, 0.1), b: at(ce, L, 0.1) };
  M.wallBox(WHITE, pe, uc - 4.6, uc + 4.6, 26.2, 31.8, 0.9);
  M.wallBox(CORN, pe, uc - 5.0, uc + 5.0, 31.8, 32.4, 1.1);
  M.wallBox(CORN, pe, uc - 2.4, uc + 2.4, 32.4, 33.4, 1.0);
  M.wallBox(CORN, pe, uc - 0.9, uc + 0.9, 33.4, 34.1, 0.9);
  for (const s of [-1, 1]) M.wallBox(CORN, pe, uc + s * 5.6 - 0.9, uc + s * 5.6 + 0.9, 26.2, 28.0, 0.5);
  const cc = at(pe, uc, 0.95);
  const ringPts = ellipse([0, 0], 2.1, 2.1, 18);
  const ox = e.t, oy = 1;
  // the frame: a dark ring of segments in the wall plane, the lit face inside
  for (let i = 0; i < ringPts.length; i++) {
    const p = ringPts[i], q = ringPts[(i + 1) % ringPts.length];
    const A: [number, number, number] = [cc[0] + ox[0] * p[0], 29.0 + oy * p[1], cc[1] + ox[1] * p[0]];
    const B: [number, number, number] = [cc[0] + ox[0] * q[0], 29.0 + oy * q[1], cc[1] + ox[1] * q[0]];
    M.G.beam('bronze', A, B, 0.55, 0.3);
  }
  M.G.add('clockFace', new M.kit.THREE.CircleGeometry(1.85, 18).applyMatrix4(new M.kit.THREE.Matrix4().makeBasis(
    new M.kit.THREE.Vector3(ox[0], 0, ox[1]), new M.kit.THREE.Vector3(0, 1, 0), new M.kit.THREE.Vector3(e.n[0], 0, e.n[1]),
  ).setPosition(cc[0] + e.n[0] * 0.05, 29.0, cc[1] + e.n[1] * 0.05)));
  // the hands at ten past ten
  const hand = (ang: number, len: number) => {
    const dx = Math.sin(ang) * len, dy = Math.cos(ang) * len;
    M.G.beam('black', [cc[0] + e.n[0] * 0.12, 29.0, cc[1] + e.n[1] * 0.12], [cc[0] + e.n[0] * 0.12 + ox[0] * dx, 29.0 + dy, cc[1] + e.n[1] * 0.12 + ox[1] * dx], 0.12, 0.06);
  };
  hand(-Math.PI / 3, 1.0);
  hand(Math.PI / 3, 1.5);
  // the vertical white pilasters framing the bay
  for (const s of [-1, 1]) M.wallBox(CORN, ce, uc + s * (bay - 0.7) - 0.7, uc + s * (bay - 0.7) + 0.7, 0, 26.2, 0.35);
  // at night the whole front is floodlit: a soft wash over the wings and the central bay
  for (const [u0, u1] of [[0.2, uc - bay], [uc + bay, L - 0.2]] as [number, number][]) M.wallQuad('white@0.33', e, u0, u1, 11.3, FRONT + 1.6, 0.05);
  // (each wash sits just in front of its surface and behind the letters, the cartouche and the clock)
  M.wallQuad('cream@0.33', ce, uc - bay + 1, uc + bay - 1, 13.3, 20.6, 0.1);
  M.wallQuad('white@0.33', ce, uc - bay + 0.5, uc + bay - 0.5, 21.6, 25.6, 0.12);
  M.wallQuad('white@0.33', pe, uc - 4.6, uc + 4.6, 26.2, 31.8, 0.92);
  // lamps at the arch and uplights along the front
  uplights(M, e, 2, L - 2, 0, 5.5);
}

/** A round-headed arch with rusticated voussoirs and a shell keystone, the doors lit inside. */
function archway(M: Modern, e: Edge, uc: number, w: number, h: number) {
  const r = w / 2, spring = h - r;
  M.wallQuad(warm('glass'), e, uc - r, uc + r, 0.1, spring, 0.12);
  // the arch head as a fan of glass and the voussoirs round it
  const n = 9;
  for (let k = 0; k < n; k++) {
    const a0 = Math.PI - (k / n) * Math.PI, a1 = Math.PI - ((k + 1) / n) * Math.PI;
    const p0 = at(e, uc + Math.cos(a0) * r, 0.12), p1 = at(e, uc + Math.cos(a1) * r, 0.12), c = at(e, uc, 0.12);
    M.G.triF(warm('glass'), [c[0], spring, c[1]], [p0[0], spring + Math.sin(a0) * r, p0[1]], [p1[0], spring + Math.sin(a1) * r, p1[1]], [e.n[0], 0, e.n[1]]);
    const q0 = at(e, uc + Math.cos(a0) * (r + 0.9), 0.3), q1 = at(e, uc + Math.cos(a1) * (r + 0.9), 0.3);
    M.G.beam(k % 2 ? WHITE : CORN, [(p0[0] + q0[0]) / 2, spring + Math.sin(a0) * (r + 0.45), (p0[1] + q0[1]) / 2], [(p1[0] + q1[0]) / 2, spring + Math.sin(a1) * (r + 0.45), (p1[1] + q1[1]) / 2], 0.9, 0.35);
  }
  for (const s of [-1, 1]) M.wallBox(WHITE, e, uc + s * r - (s < 0 ? 1.0 : 0), uc + s * r + (s > 0 ? 1.0 : 0), 0, spring, 0.35);
  // the shell keystone
  const k = at(e, uc, 0.4);
  M.G.add('white', new M.kit.THREE.SphereGeometry(0.85, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.7, 0.5).translate(k[0], spring + r + 0.3, k[1]));
  // a lamp each side of the arch
  for (const s of [-1, 1]) { const p = at(e, uc + s * (r + 1.8), 0.6); M.G.box('lamp', p[0], 4.2, p[1], 0.4, 0.7, 0.4); }
}

/** A white statue on a pedestal (a standing figure, simplified). */
function statue(M: Modern, p: V2, y: number) {
  M.G.box(CORN, p[0], y + 0.5, p[1], 1.3, 1.0, 1.3);
  M.G.post(WHITE, p[0], p[1], y + 1.0, y + 2.6, 0.38, 0.3, 8);
  M.G.add(WHITE, new M.kit.THREE.SphereGeometry(0.28, 8, 6).translate(p[0], y + 2.85, p[1]));
  M.G.beam(WHITE, [p[0] - 0.1, y + 2.3, p[1]], [p[0] + 0.35, y + 3.1, p[1] + 0.2], 0.12, 0.12);
}

/** A street lamp post with two lanterns. */
function streetLamp(M: Modern, p: V2) {
  M.G.post('black', p[0], p[1], -0.3, 4.2, 0.12, 0.09, 6);
  for (const s of [-1, 1]) { M.G.beam('black', [p[0], 3.9, p[1]], [p[0] + s * 0.6, 4.2, p[1]], 0.06, 0.06); M.G.box('lamp', p[0] + s * 0.6, 4.35, p[1], 0.3, 0.5, 0.3); }
}

/** The chiller and cooling-tower yard: a walled enclosure with louvred screens and fans on top. */
function chillerYard(M: Modern, r: V2[], h: number) {
  const g = M.under(r);
  M.G.walls('darkConcrete', r, g.lo - 1.5, g.mid + 3.2);
  M.G.cap('concrete', inset(r, 0.3), g.mid + 0.2, 1);
  const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const box = M.unit('box', 'steel'), fan = M.unit('cyl', 'black');
  // two rows of cooling-tower cells with fans, standing to the measured height
  for (let x = x0 + 3.5; x < x1 - 3; x += 5.5) {
    for (const z of [z0 + 4.2, z0 + 9.8]) {
      if (z > z1 - 3) continue;
      M.put(box, x, g.mid, z, 0, 4.8, h - 1.0, 4.8);
      M.put(fan, x, g.mid + h - 1.0, z, 0, 3.4, 0.6, 3.4);
    }
  }
}
