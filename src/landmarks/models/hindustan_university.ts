// Hindustan Institute of Technology and Science, Padur, on the Rajiv Gandhi Salai (OMR): founded in 1985 by K. C. G.
// Verghese as Hindustan College of Engineering, a deemed university since 2008, known for its aeronautics school. Its
// landmarks are the aircraft on display: an airliner, two light aircraft and a small jet beside a white hangar, and a
// MiG fighter on a plinth near the Founder's Block.
//
// MAPPED (read from the record at build time): the site w523736872 (both sides of the Kelambakkam bypass); the
// Founder's Block w522913832 (the library, 35.2 m in the 2.5D); the Jubilee Block w522889754; the Founder Chancellor's
// Block w1567331135; the main block w1567331126; the School of Aeronautical Sciences w1567331134; the M.G.R. auditorium
// w1567331127; the Jupiter (International) Hostel w523738601; the PG blocks, SPADE, the canteens; the airplane display
// w522920067 (aeroway=hangar, the outline of the display yard); the MiG display w523738594; the flame tree planted by
// A. P. J. Abdul Kalam n5091751922; the pond w384869419; the pitches; every other OSM building and satellite footprint
// whose centre lies in the site, at its measured height (Google 2.5D, 2023, or OSM), among them neighbouring apartment
// towers inside the outline (built plainly); the gate where the main block entrance road meets the OMR.
// TRACED (Esri World Imagery): the aircraft in the display yard: the airliner (white, nose to the north-north-east), the
// two light aircraft in red and white, the small white jet west of the yard, the white hangar north of them; the MiG
// (dark grey) on its plinth; the Founder's Block's rounded front.
// ILLUSTRATED: the aircraft types (an airliner of the Boeing 737 class, single-engine light aircraft, a MiG-class
// fighter: types not verified), every facade and colour, the gate's form and letters, the trees.
// Sources: Wikipedia "Hindustan Institute of Technology and Science" (1985, K. C. G. Verghese; the administrative
// building); OSM; Esri World Imagery; Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  type MKey, type V2, archGate, bigSite, centreOf, faceTowards, finish, gateWhere, lean, pitches, rest, ringEdges, seat, trees,
  wall,
} from './_bigcampus';
import { jet } from './_univ';
import type { Modern } from './_modern';

const ID = {
  FOUNDER: 'w522913832', JUBILEE: 'w522889754', MAIN: 'w1567331126', DISPLAY: 'w522920067', MIG: 'w523738594', KALAM: 'n5091751922',
};
/** traced from imagery, [east, north] metres from the display yard's centroid: airliner, light aircraft, small jet */
const AIRLINER: [number, number] = [1.9, -9.7], LIGHT: [number, number][] = [[-9, 6], [-16.5, -7]], SMALLJET: [number, number] = [-31, 6];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = bigSite(kit0, lm, 1985);
  const M = S.M, F = S.F;

  // ================================================================ the Founder's Block (library)
  const fb = S.claim(ID.FOUNDER);
  if (fb) {
    const h = S.hOf(S.feat(ID.FOUNDER), 35.2);
    const res = lean(S.C, fb, h, { wall: 'white', roof: 'concrete', glass: 'glassBlue', floor: 4.0, band: 0.55, mode: 'office', share: 0.25, minEdge: 3, coping: 'paintMaroon' });
    for (const e of ringEdges(fb, 3)) {
      M.wallQuad('paintMaroon', e, 0, e.len, res.top - 1.4, res.top - 0.7, 0.08);
      for (let u = 1.5; u < e.len - 1; u += 4) M.wallBox('white', e, u - 0.2, u + 0.2, res.y0, res.top - 1.4, 0.6);
    }
    const e = faceTowards(fb, F.dir(0, -1), 6);
    if (e) {
      M.wallBox('white', e, e.len / 2 - 6, e.len / 2 + 6, res.y0 + 4.2, res.y0 + 4.8, 5);
      for (const s of [-1, 1]) for (const k of [2, 5.5]) {
        const q: V2 = [e.a[0] + e.t[0] * (e.len / 2 + s * k) + e.n[0] * 4.6, e.a[1] + e.t[1] * (e.len / 2 + s * k) + e.n[1] * 4.6];
        M.G.post('white', q[0], q[1], res.y0 - 0.3, res.y0 + 4.3, 0.3, 0.3, 8);
      }
    }
  }
  for (const [id, d] of [[ID.JUBILEE, 18], [ID.MAIN, 9.9]] as [string, number][]) {
    const r = S.claim(id);
    if (!r) continue;
    const res = lean(S.C, r, S.hOf(S.feat(id), d), { wall: 'cream', roof: 'concrete', glass: 'darkGlass', floor: 3.6, band: 0.46, mode: 'office', share: 0.15, coping: 'paintMaroon' });
    for (const e of ringEdges(r, 8)) M.wallQuad('paintMaroon', e, 0, e.len, res.top - 1.0, res.top - 0.5, 0.08);
  }

  // ================================================================ the aircraft on display
  const yard = S.feat(ID.DISPLAY);
  if (yard?.ring) {
    const c = centreOf(yard.ring), noseDir = F.dir(0.55, 0.83);
    const yawNose = Math.atan2(-noseDir[1], noseDir[0]);
    const p = F.off(c, AIRLINER[0], AIRLINER[1]);
    airliner(M, p, M.g(p[0], p[1]), yawNose);
    for (const [k, off] of LIGHT.entries()) {
      const q = F.off(c, off[0], off[1]);
      lightPlane(M, q, M.g(q[0], q[1]), yawNose + (k ? 0.9 : -0.4), k ? 'white' : 'red');
    }
    const sj = F.off(c, SMALLJET[0], SMALLJET[1]);
    jet(M, sj, M.g(sj[0], sj[1]), yawNose + 0.3, { skin: 'white', s: 0.9 });
  }
  const mig = S.feat(ID.MIG);
  if (mig?.ring) {
    const c = centreOf(mig.ring), d = F.dir(-0.3, 1);
    jet(M, c, M.g(c[0], c[1]), Math.atan2(-d[1], d[0]), { skin: 'darkSteel', s: 1.05 });
  }
  const kal = S.feat(ID.KALAM);
  if (kal?.pt) {
    const g = M.g(kal.pt[0], kal.pt[1]);
    M.G.post('granite', kal.pt[0], kal.pt[1], g - 0.4, g + 0.5, 2.4, 2.4, 12);
    S.C.grove.tree(kal.pt[0], kal.pt[1], 4.5, 9);
  }

  // ================================================================ every other building
  const n = rest(S, { walls: ['cream', 'offwhite', 'white'], trim: 'paintMaroon', glass: 'darkGlass', hostel: ['offwhite', 'cream', 'white'], litHostel: 0.55 });

  // ================================================================ grounds
  const np = pitches(S, { flood: false });
  const gate = gateWhere(S, /Rajiv Gandhi Salai/);
  if (gate) archGate(S, group, gate, { name: 'HINDUSTAN', sub: 'INSTITUTE OF TECHNOLOGY AND SCIENCE', span: 14, h: 9, beam: 2.8, mat: 'cream', trim: 'paintMaroon' });
  wall(S, gate ? [[gate.p, 11]] : [], { mat: 'cream', cop: 'paintMaroon' });
  const nt = trees(S, 170, { minGap: 9, palms: 0.15 });

  finish(S, group);
  S.notes.unshift(`Hindustan Institute of Technology and Science: the Founder's Block with its rounded front, the Jubilee Block, the `
    + `main block, the aircraft on display (an airliner, two light aircraft and a small jet in the display yard, a MiG on its plinth), `
    + `the Kalam flame tree and ${n} other buildings on their mapped footprints at their 2.5D or OSM heights (neighbouring apartment `
    + `towers inside the outline among them, built plainly); equipment on ${np} pitches, the gate on the OMR, the compound wall and `
    + `${nt} trees. Aircraft positions are traced from imagery; their types, the facades and the gate are illustrated.`);
  return { group, notes: S.notes.join(' '), animate: S.C.animate };
}

/** An airliner of the Boeing 737 class (33 m long, 29 m span) standing on its gear, nose along yaw. */
function airliner(M: Modern, c: V2, y: number, yaw: number) {
  const mtx = new THREE.Matrix4().compose(new THREE.Vector3(c[0], y, c[1]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1));
  const put = (m: MKey, g: THREE.BufferGeometry) => { M.G.add(m, g, mtx); g.dispose(); };
  const yc = 3.4;
  put('white', new THREE.CylinderGeometry(1.9, 1.9, 26, 10).rotateZ(Math.PI / 2).translate(0, yc, 0));
  put('white', new THREE.ConeGeometry(1.9, 4.5, 10).rotateZ(-Math.PI / 2).translate(15.25, yc, 0));
  put('white', new THREE.CylinderGeometry(1.9, 0.5, 6, 10).rotateZ(-Math.PI / 2).translate(-16, yc + 0.6, 0));
  put('paintBlue', new THREE.CylinderGeometry(1.92, 1.92, 26, 10, 1, true, Math.PI * 0.62, Math.PI * 0.08).rotateZ(Math.PI / 2).translate(0, yc, 0));
  put('darkGlass', new THREE.BoxGeometry(1.4, 0.5, 2.6).translate(15.2, yc + 1.0, 0));
  const plate = (pts: [number, number][], sd: number, t: number, y0: number, m: MKey = 'white') => {
    const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z * sd))), { depth: t, bevelEnabled: false });
    g.rotateX(-Math.PI / 2).translate(0, y0, 0);
    put(m, g);
  };
  for (const sd of [1, -1]) {
    plate([[3.5, 1.5], [-1.5, 1.5], [-6.5, 14.4], [-4.6, 14.4]], sd, 0.3, yc - 1.2);
    plate([[-12.5, 0.5], [-15.2, 0.5], [-17.6, 6.5], [-16.2, 6.5]], sd, 0.18, yc + 0.6);
    put('steel', new THREE.CylinderGeometry(0.85, 0.75, 3.6, 10).rotateZ(Math.PI / 2).translate(1.2, yc - 1.9, sd * 4.9));
    put('darkSteel', new THREE.CylinderGeometry(0.12, 0.12, yc - 1.6, 5).translate(-1, (yc - 1.6) / 2, sd * 2.6));
  }
  put('darkSteel', new THREE.CylinderGeometry(0.1, 0.1, yc - 1.6, 5).translate(12, (yc - 1.6) / 2, 0));
  put('paintBlue', new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-12.5, 0), new THREE.Vector2(-17.0, 0), new THREE.Vector2(-18.4, 6.6), new THREE.Vector2(-16.4, 6.6)]),
    { depth: 0.3, bevelEnabled: false }).translate(0, yc + 1.4, -0.15));
}

/** A single-engine light aircraft (8 m long, 10 m span), high wing, nose along yaw. */
function lightPlane(M: Modern, c: V2, y: number, yaw: number, colour: 'red' | 'white') {
  const mtx = new THREE.Matrix4().compose(new THREE.Vector3(c[0], y, c[1]), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1));
  const put = (m: MKey, g: THREE.BufferGeometry) => { M.G.add(m, g, mtx); g.dispose(); };
  const body: MKey = colour === 'red' ? 'stripeRed' : 'white';
  put(body, new THREE.CylinderGeometry(0.6, 0.25, 7.5, 8).rotateZ(Math.PI / 2).translate(0, 1.5, 0));
  put('white', new THREE.BoxGeometry(1.5, 0.12, 10.5).translate(0.8, 2.15, 0));
  put(body, new THREE.BoxGeometry(1.0, 0.08, 3.4).translate(-3.4, 1.6, 0));
  put(body, new THREE.BoxGeometry(1.1, 1.4, 0.08).translate(-3.4, 2.2, 0));
  put('darkSteel', new THREE.BoxGeometry(0.1, 1.6, 0.18).translate(3.8, 1.5, 0));
  put('darkSteel', new THREE.CylinderGeometry(0.06, 0.06, 1.2, 5).translate(0.5, 0.6, 0.8));
  put('darkSteel', new THREE.CylinderGeometry(0.06, 0.06, 1.2, 5).translate(0.5, 0.6, -0.8));
  void seat;
}
