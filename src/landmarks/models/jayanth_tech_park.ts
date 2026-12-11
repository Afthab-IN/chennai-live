// Jayant Tech Park (the developer writes "Jayanth Tech Park"), No. 41 Mount Poonamallee High Road, Nandambakkam:
// an IT office building of about 3.25 lakh sq ft by Vishranthi Homes, about 2007, two basements, a ground and six
// floors. The developer's own words: "Why should IT Parks be all glass and metal?" Its answer is a bare brick
// building. The Chennai Metro viaduct now runs along the road in front of it.
//
// MAPPED (read from the record at build time): the building w354734431 (suppression "self": only this building is
// left to the model), 91.5 by 49.6 m, its long axis running north to south with the short south face on Mount
// Poonamallee Road. HEIGHT: Google 2.5D 31.5 m to the parapet, which fits seven storeys of 4.25 m and a 1.6 m parapet.
// FROM PHOTOGRAPHS (the developer's photograph from the south-east; a listing photograph of the south face, 2025;
// Google Street View on Mount Poonamallee Road, February 2026) AND ESRI IMAGERY (Vantor, 20 February 2026): orange
// red exposed brick with square punched windows in grey surrounds, tall dark glass panels with vertical fins; on the
// south face a brick tower in the middle carrying a dark glass panel, two-storey brick wings either side, and over
// them, behind the wings' roofs, glass atria under white steel louvre canopies, each held by a tall white portal
// frame that rises above the roof at the outer corner (the two louvre grids show in the imagery at the south end).
// ILLUSTRATED: the depths of the wings and atria, the window bays, the number of fins and louvres, rooftop plant and
// the skylight, the boundary wall and trees. The developer's name on one frame in its own (undated) photograph is not
// drawn, as no current photograph shows it; no tenant names or logos are drawn.
// Sources: vishranthihomes.com completed projects (developer, area, the bare brick design); properties.cityinfoservices
// .com listing (2 basements, a ground and 6 floors); livechennai.com (spelling); DT Next, 18 January 2024 (Metro feeder
// to the park); Google Street View; Esri World Imagery; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type Edge, type MKey, type V2, compass, edgeOf, facing, at, inset, plant, ringEdges, seat, warm } from './_campus';
import { canopy, skylight } from './_modern';
import { type NE, alignedNE } from './_itparks';

const ID = 'w354734431';
const FL = 4.25, FLOORS = 7, PAR = 1.6;
const BRICK: MKey = 'terracotta';

interface Frame extends NE { yaw: number; north: V2; east: V2 }

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2007);
  const M = C.M;
  const { east, north } = compass(kit, lm);

  const f = kit.feature(lm, ID);
  const ring = f?.ring && f.ring.length >= 3 ? f.ring : kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Jayant Tech Park: no footprint in the record.' };

  const ne = alignedNE(ring, east, north);
  const o0 = ne.P(0, 0), o1 = ne.P(0, 1);
  const F: Frame = { ...ne, yaw: Math.atan2(-(o1[1] - o0[1]), o1[0] - o0[0]), north, east };
  const ns = ring.map((p) => F.N(p)[0]), es = ring.map((p) => F.N(p)[1]);
  const nS = Math.min(...ns), nN = Math.max(...ns), eW = Math.min(...es), eE = Math.max(...es);
  const st = seat(M, ring), y0 = st.y, base = st.lo - 1.5;
  const roof = y0 + FLOORS * FL;
  const wing = y0 + 2 * FL;            // the two-storey brick wings on the south face
  const DEPTH = 18, TOWER_W = 16;
  const nA = nS + DEPTH;               // the south face of the main block behind the atria
  const dn = (e: Edge) => e.n[0] * north[0] + e.n[1] * north[1];
  const de = (e: Edge) => e.n[0] * east[0] + e.n[1] * east[1];

  // ---------------------------------------------------------------- the main block, the middle tower and the wings
  brickMass(C, F.box(nA, nN, eW, eE), y0, roof, base, (e) => dn(e) < -0.7);
  brickMass(C, F.box(nS, nA + 0.2, -TOWER_W / 2, TOWER_W / 2), y0, roof, base, (e) => dn(e) > 0.7 || Math.abs(de(e)) > 0.7);
  brickMass(C, F.box(nS, nA, eW, -TOWER_W / 2), y0, wing, base, (e) => dn(e) > 0.7 || de(e) > 0.7, 1.1);
  brickMass(C, F.box(nS, nA, TOWER_W / 2, eE), y0, wing, base, (e) => dn(e) > 0.7 || de(e) < -0.7, 1.1);

  // the brick faces round the atria above the wings, and the atria themselves
  for (const side of [-1, 1]) {
    const eIn = side * TOWER_W / 2, eOut = side > 0 ? eE : eW;
    brickFace(C, edgeOf(F.P(nA, eOut), F.P(nA, eIn), F.P(nA - 5, (eIn + eOut) / 2)), wing, roof);
    brickFace(C, edgeOf(F.P(nS, eIn), F.P(nA, eIn), F.P((nS + nA) / 2, eIn + side * 5)), wing, roof);
    atrium(C, F, side, eIn, eOut, nS, nA, wing, roof);
  }

  // the dark glass panel with vertical fins up the middle of the tower's south face (Street View)
  const sf = edgeOf(F.P(nS, -TOWER_W / 2), F.P(nS, TOWER_W / 2), F.P(nS - 5, 0));
  const mid = sf.len / 2;
  M.wallBox('darkGlass', sf, mid - 4.2, mid + 4.2, wing + 0.6, roof - 1.2, 0.35, 0);
  for (let k = 0; k <= 4; k++) M.wallBox('steel', sf, mid - 4.2 + k * 2.1 - 0.12, mid - 4.2 + k * 2.1 + 0.12, wing + 0.6, roof - 1.2, 0.75, 0);
  for (let y = wing + 0.6 + FL; y < roof - 1.5; y += FL) M.wallBox('darkSteel', sf, mid - 4.2, mid + 4.2, y - 0.12, y + 0.12, 0.5, 0);
  // the entrance under it: a glazed lobby and a slab canopy on two posts
  M.wallBox(warm('glass'), sf, mid - 5, mid + 5, y0, y0 + 4.2, 0.2, 0);
  canopy(M, sf, mid - 6.5, mid + 6.5, y0 + 4.8, 6, { mat: 'offwhite', fascia: 'steel', fasciaH: 0.5, posts: true, postMat: 'steel', t: 0.4 });

  // tall dark glass slots up the long faces (the developer's photograph shows two on the east face)
  const main = F.box(nA, nN, eW, eE);
  for (const dir of [east, [-east[0], -east[1]] as V2]) {
    const e = facing(main, dir, 30);
    if (!e) continue;
    for (const fr of [0.36, 0.7]) {
      const u = e.len * fr;
      M.wallBox('darkGlass', e, u - 1.6, u + 1.6, y0 + FL + 0.6, roof - 0.9, 0.3, 0);
      for (const du of [-0.55, 0.55]) M.wallBox('steel', e, u + du - 0.08, u + du + 0.08, y0 + FL + 0.6, roof - 0.9, 0.45, 0);
    }
  }

  // ---------------------------------------------------------------- the roof: plant, a skylight, the stair cores
  const nm = (nA + nN) / 2;
  plant(M, F.box(nA + 6, nN - 4, eW + 4, eE - 4), roof, { density: 0.22, avoid: [[F.P(nm, 0), 9]] });
  skylight(M, F.box(nm - 6, nm + 6, -5, 5), roof, { kind: 'pitched', rise: 1.6, glass: 'glassBlue', frame: 'steel', kerb: 0.5, kerbMat: 'concrete', rib: 2 });
  for (const n of [nA + 4, nN - 5]) { const c = F.P(n, eE - 6); M.G.box('concrete', c[0], roof + 1.8, c[1], 5, 3.6, 6, F.yaw); }

  // ---------------------------------------------------------------- the frontage on Mount Poonamallee Road
  // a low wall with a railing 5.5 m in front of the south face, open at the gate in front of the entrance, and palms
  const front = facing(ring, [-north[0], -north[1]], 30);
  if (front) {
    const e = edgeOf(at(front, -2, 5.5), at(front, front.len + 2, 5.5));
    const posts = M.unit('box', 'darkSteel');
    for (const [u0, u1] of [[0, e.len / 2 - 6], [e.len / 2 + 6, e.len]] as [number, number][]) {
      const p = at(e, u0), q = at(e, u1), gp = M.g(p[0], p[1]), gq = M.g(q[0], q[1]);
      M.G.beam('offwhite', [p[0], gp + 0.2, p[1]], [q[0], gq + 0.2, q[1]], 0.25, 1.4);
      M.G.beam('darkSteel', [p[0], gp + 1.75, p[1]], [q[0], gq + 1.75, q[1]], 0.06, 0.06);
      for (let u = u0; u <= u1; u += 2.4) { const r = at(e, u); M.put(posts, r[0], M.g(r[0], r[1]) + 0.9, r[1], 0, 0.07, 0.9, 0.07); }
    }
    for (const u of [3, 9, front.len - 9, front.len - 3]) { const p = at(front, u, 3); C.grove.palm(p[0], p[1], 7 + M.rand() * 2); }
  }
  // shade trees along the long sides
  for (const dir of [east, [-east[0], -east[1]] as V2]) {
    const e = facing(ring, dir, 30);
    if (!e) continue;
    for (let u = 8; u < e.len - 6; u += 13) { const p = at(e, u, 4.5); C.grove.tree(p[0], p[1], 3.2 + M.rand() * 1.2); }
  }

  C.build(group);
  const notes = 'Jayant Tech Park: a seven-storey office building in bare orange-red brick on its OSM footprint at the 2.5D height (31.5 m), with punched windows in grey surrounds and tall dark glass panels; on the south face a brick tower with a finned dark glass panel, two-storey brick wings, and two glass atria under white steel louvre canopies on tall portal frames. Wing and atrium depths, window bays, fins, louvres and plant are illustrated.';
  return { group, notes, animate: C.animate };
}

/**
 * A brick mass from below ground to the roof with a parapet: brick walls, punched windows in grey surrounds on every
 * face but those skip() picks (where another mass stands against it), a concrete roof inside a brick parapet.
 */
function brickMass(C: Campus, ring: V2[], y0: number, roof: number, base: number, skip: (e: Edge) => boolean, par = PAR) {
  const M = C.M;
  M.G.walls(BRICK, ring, base, roof + par);
  const inner = inset(ring, 0.35);
  M.G.cap('concrete', inner, roof, 1);
  for (const e of ringEdges(inner, 0.3)) M.G.quad(BRICK, [e.a[0], roof, e.a[1]], [e.b[0], roof, e.b[1]], [e.b[0], roof + par, e.b[1]], [e.a[0], roof + par, e.a[1]], [-e.n[0], 0, -e.n[1]]);
  // the coping: a grey band along the parapet top
  for (const e of ringEdges(ring, 0.3)) M.G.beam('stone', [e.a[0], roof + par + 0.06, e.a[1]], [e.b[0], roof + par + 0.06, e.b[1]], 0.5, 0.12);
  for (const e of ringEdges(ring, 3)) if (!skip(e)) brickFace(C, e, y0, roof);
}

/** Punched windows in grey precast surrounds on a brick wall, one per bay and floor, lit in the office pattern. */
function brickFace(C: Campus, e: Edge, y0: number, y1: number) {
  const M = C.M;
  const n = Math.max(1, Math.round((y1 - y0) / FL)), fh = (y1 - y0) / n;
  const margin = 1.4, bay = 3.5;
  const nb = Math.floor((e.len - 2 * margin) / bay);
  if (nb < 1) return;
  const bw = (e.len - 2 * margin) / nb, ww = 1.7, wh = 1.6;
  const hood = M.unit('proud', 'stone');
  for (let i = 0; i < n; i++) {
    const yw = y0 + i * fh + 1.15;
    const busy = M.rand() < 0.55;
    for (let j = 0; j < nb; j++) {
      const u = margin + (j + 0.5) * bw;
      const lit = busy ? M.rand() < 0.75 : M.rand() < 0.12;
      // the grey precast surround standing out of the brick, the glass on its face, a hood over it
      const p = at(e, u, 0);
      M.onWall(hood, p[0], yw - 0.22, p[1], e.n, ww + 0.44, wh + 0.44, 0.2);
      M.wallQuad(lit ? warm('darkGlass') : 'darkGlass', e, u - ww / 2, u + ww / 2, yw, yw + wh, 0.21);
    }
  }
}

/**
 * One of the two south atria over a wing: a two-storey glass box set back 2.5 m behind the wing's front, the open void
 * above it between the brick walls, and the white louvre canopy over it on its portal frame: a tall post at the outer
 * front corner rising from the ground, a front beam rising from the brick tower to the post, a side beam running back
 * to the main block, and louvres running back from the front beam to the main block.
 */
function atrium(C: Campus, F: Frame, side: number, eIn: number, eOut: number, nS: number, nA: number, wing: number, roof: number) {
  const M = C.M;
  const eI = eIn + side * 0.2, eO = eOut - side * 0.4;
  const box = F.box(nS + 2.5, nA - 0.1, Math.min(eI, eO), Math.max(eI, eO));
  const top = wing + 2 * FL;
  M.G.walls(warm('glass'), box, wing, top);
  M.G.cap('glass@0.3', box, top + 0.05, 1);
  const fin = M.unit('box', 'steel');
  for (const e of ringEdges(box, 2)) {
    const k = Math.max(1, Math.round(e.len / 2.2));
    for (let j = 0; j <= k; j++) { const p = at(e, (e.len * j) / k, 0.03); M.put(fin, p[0], wing, p[1], F.yaw, 0.12, top - wing, 0.12); }
    for (const y of [wing + FL, top]) { const a = at(e, 0, 0.03), b = at(e, e.len, 0.03); M.G.beam('steel', [a[0], y, a[1]], [b[0], y, b[1]], 0.14, 0.24); }
  }
  // the frame's top rises from just over the tower's parapet to about 8 m over the roof at the outer corner
  const yIn = roof + 2.0, yOut = roof + 8.0, yBack = roof + 2.4;
  const pO = F.P(nS - 0.4, eOut + side * 0.4), pI = F.P(nS - 0.4, eIn + side * 0.3), bO = F.P(nA - 0.2, eOut + side * 0.4);
  const gO = M.g(pO[0], pO[1]);
  M.G.box('white', pO[0], (gO - 0.5 + yOut + 0.6) / 2, pO[1], 1.0, yOut + 0.6 - gO + 0.5, 1.0, F.yaw);
  M.G.beam('white', [pI[0], yIn + 0.3, pI[1]], [pO[0], yOut + 0.3, pO[1]], 0.7, 1.3);
  M.G.beam('white', [pO[0], yOut + 0.3, pO[1]], [bO[0], yBack + 0.3, bO[1]], 0.6, 1.0);
  // the back post on the main block's parapet, and a tie down the outer side of the frame to the wing's roof
  M.G.box('white', bO[0], (roof + yBack + 0.8) / 2, bO[1], 0.8, yBack + 0.8 - roof, 0.8, F.yaw);
  const mO = F.P((nS + nA) / 2, eOut + side * 0.4);
  M.G.beam('white', [mO[0], wing, mO[1]], [mO[0], (yOut + yBack) / 2 + 0.3, mO[1]], 0.5, 0.5);
  const nL = Math.max(4, Math.round(Math.abs(eOut - eIn) / 1.25));
  for (let k = 1; k < nL; k++) {
    const t = k / nL, e = eIn + side * 0.3 + (eOut - eIn) * t;
    const a = F.P(nS - 0.2, e), b = F.P(nA - 0.3, e);
    const ya = yIn + (yOut - yIn) * t, yb = yBack + (ya - yIn) * 0.25;
    M.G.beam('white@0.3', [a[0], ya, a[1]], [b[0], yb, b[1]], 0.14, 0.55);
  }
}
