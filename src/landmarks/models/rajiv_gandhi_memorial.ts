// Rajiv Gandhi Memorial, Sriperumbudur, on NH48 where Rajiv Gandhi was assassinated on 21 May 1991. Built by the CPWD
// on 12.19 acres given by the Government of Tamil Nadu (Rs 21.15 crore, work from June 1994) and dedicated to the nation
// by President A. P. J. Abdul Kalam on 10 October 2003.
//
// What stands here, from the PIB release (October 2003), the photographs and the satellite view (imagery 2026):
//  - THE SPOT OF MARTYRDOM: a square platform 40 ft across (Jaisalmer yellow marble inlaid with white marble flowers)
//    carrying a raised circular platform 21 ft across, and on it a block of pink granite with his portrait inlaid in
//    pietra dura, facing the approach.
//  - THE PATH: a walk paved in pink granite, the route he took to the spot, running in from the north-north-east
//    through the spot and on to a second, smaller square platform beyond it.
//  - SEVEN PILLARS standing sentinel round the spot: granite columns 1.2 m across and 15 m high with bronze capitals,
//    each a different emblem of the seven virtues (Dharma, Satya, Nyaya, Vigyan, Tyaga, Shanti, Samriddhi): a chakra,
//    a Bodhi leaf, a chhatri, a star, flames, a lotus and a sheaf.
//  - THE MURAL WALL on the southern side: grey granite, 4.8 m high and 45 m long, carved in deep relief with India's
//    story from the earliest times to the modern age; it curves along the outer edge of a wide paved walk round the lawn.
//  - A large national flag on a tall mast near the west entrance, lawns with groves of trees, and the entrance and
//    service buildings at the north-east corner, the north road and the south-west corner.
//
// MAPPED (OSM, read from the record at build time): the spot n14053822054; the seven pillars n14053822047 to
// n14053822053 (the points sit at the middle of each leaning column as the imagery shows them, so each base is set 4.1 m
// from its point towards the satellite, measured on the satellite view: (+2.6, +3.2) in this frame); the pink path
// w368128929 and its link w368128930; the two square platforms' walks w368128932 (round the spot) and w368128933 (the
// second platform); the flagpole n7759690427; the eleven buildings w368128917 to w368128924, w368129162 to w368129164,
// each on its outline at its building-table height; the satellite footprints oe33575f8 (the flag's square bed, the pole
// set at its centre: the OSM flagpole point lies on the leaning pole in the imagery), o7c754a9b (a service block, 8 m),
// of472d494 (a kiosk by the highway) and o31bf55e7 (a lone tree on the north lawn, planted as one).
// PLACED FROM THE SATELLITE VIEW: the path's continuation 12 m past the second platform; the mural wall and the walk
// (an arc of 73.6 m radius round a centre 4 m south-west of the spot, the wall from 1 to 37 degrees off the frame's
// +x axis, the walk 61.5 to 72.8 m out from -4 to 52 degrees).
// ILLUSTRATED: the platforms' heights and finish, the portrait block (about 2.6 m), the capitals' forms and which
// pillar carries which emblem, the wall's relief (blocks of light and shade), the flag's size (a 30 m mast), the
// buildings' form, the path lamps.
// Sources: PIB, "President to dedicate the Rajiv Gandhi Memorial to the nation" (9 October 2003); Wikipedia "Rajiv
// Gandhi Memorial"; Destination Infinity (2011, seven pillars and their emblems, the sculpted wall); Wikimedia Commons
// (Rajiv gandhi samadhi sriperumbudur, Rajiv Gandhi Memorial bombsite, the memorial's text panel); Google satellite view
// (imagery 2026, Airbus, CNES and Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, rng, type V2 } from './_towers';
import { Tris, centroid } from './_saracenic';
import { domeProf, lathe } from './_heritage';
import { drape, groundUnder, insetRing as insetRingR, pavilion, tube } from './_memorial';
import { Grove } from './_planting';
import { flagpole, strip, squareRing } from './_tributes';

const SPOT = 'n14053822054';
const PILLARS = ['n14053822047', 'n14053822048', 'n14053822049', 'n14053822050', 'n14053822051', 'n14053822052', 'n14053822053'];
const LEAN: V2 = [2.57, 3.23];   // from a pillar's mapped point to its base (satellite view)
const PATH = 'w368128929', SECOND = 'w368128933', FLAG = 'n7759690427';
const FLAG_BED = 'oe33575f8-760f-43', SERVICE = 'o7c754a9b-7cd3-4c', KIOSK = 'of472d494-bf54-45', TREE = 'o31bf55e7-33c2-40';
const BUILDINGS = ['w368128917', 'w368128918', 'w368128919', 'w368128920', 'w368128921', 'w368128922', 'w368128923', 'w368128924',
  'w368129162', 'w368129163', 'w368129164'];
const WALL_C: V2 = [63.5, 2.0], WALL_R = 73.6;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const T = new Tris();
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const F = (id: string) => kit.feature(lm, id);
  const R = rng(17);

  // ---------------------------------------------------------------- the axis of the path, the spot and the second platform
  const path = F(PATH)?.line;
  const spot: V2 = F(SPOT)?.pt ?? [60.0, -15.4];
  let u: V2 = [0.976, 0.219];
  if (path && path.length >= 2) {
    const a = path[0], b = path[path.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  }
  const sw = F(SECOND)?.line;
  const second: V2 = sw && sw.length >= 3 ? centroid(sw.slice(0, -1)) : [76.4, -11.2];
  // the pink granite path: the mapped walk in, the link, and on 12 m past the second platform (satellite view)
  {
    const line: V2[] = path && path.length >= 2 ? path.slice() : [[-19.8, -33.4], [55.3, -16.5]];
    line.push(spot, second, [second[0] + u[0] * 12, second[1] + u[1] * 12]);
    strip(P, 'pinkStone', line, 3.6, gy, 0.14, 'granite');
    // low bollard lamps either side of the path
    for (let i = 0; i + 1 < line.length; i++) {
      const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = 4; s < L - 2; s += 9) {
        const p: V2 = [a[0] + ((b[0] - a[0]) * s) / L, a[1] + ((b[1] - a[1]) * s) / L];
        if (Math.hypot(p[0] - spot[0], p[1] - spot[1]) < 9 || Math.hypot(p[0] - second[0], p[1] - second[1]) < 7) continue;
        for (const side of [-1, 1]) {
          const q: V2 = [p[0] - u[1] * side * 2.3, p[1] + u[0] * side * 2.3], y = gy(q[0], q[1]);
          P.box('darkGranite', q[0] - 0.12, y - 0.3, q[1] - 0.12, q[0] + 0.12, y + 0.7, q[1] + 0.12);
          P.box('lamp', q[0] - 0.13, y + 0.7, q[1] - 0.13, q[0] + 0.13, y + 0.85, q[1] + 0.13);
        }
      }
    }
  }
  // the spot of martyrdom: the 40 ft square, the 21 ft round platform, the portrait block facing the path
  {
    const sq = squareRing(spot, u, 6.1), g = groundUnder(kit, lm, sq), y = g.hi;
    P.add('granite', prism(squareRing(spot, u, 6.4), g.lo - 0.6, y + 0.15));
    P.add('cream', prism(sq, y + 0.15, y + 0.3));
    // the white marble flowers scattered in the yellow floor
    for (let i = 0; i < 26; i++) {
      const a = R() * Math.PI * 2, r = 3.4 + R() * 2.4, x = spot[0] + Math.cos(a) * r, z = spot[1] + Math.sin(a) * r;
      if (Math.abs((x - spot[0]) * u[0] + (z - spot[1]) * u[1]) > 5.8 || Math.abs(-(x - spot[0]) * u[1] + (z - spot[1]) * u[0]) > 5.8) continue;
      P.add('white', new THREE.CircleGeometry(0.22, 5).rotateX(-Math.PI / 2).translate(x, y + 0.305, z));
    }
    P.add('offwhite', flat(new THREE.CylinderGeometry(3.2, 3.3, 0.45, 28)).translate(spot[0], y + 0.525, spot[1]));
    P.add('pinkStone', new THREE.RingGeometry(2.7, 3.2, 28).rotateX(-Math.PI / 2).translate(spot[0], y + 0.755, spot[1]));
    // a chain on short posts round the round platform
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, x = spot[0] + Math.cos(a) * 3.6, z = spot[1] + Math.sin(a) * 3.6;
      P.box('darkSteel', x - 0.06, y + 0.3, z - 0.06, x + 0.06, y + 0.95, z + 0.06);
      const a2 = ((k + 1) / 16) * Math.PI * 2;
      P.beam('darkSteel', [x, z], [spot[0] + Math.cos(a2) * 3.6, spot[1] + Math.sin(a2) * 3.6], y + 0.8, y + 0.84, 0.03);
    }
    // the pink granite block: its broad face (the portrait) turned to the path coming in (-u)
    const ang = Math.atan2(-u[0], -u[1]);
    P.add('pinkStone', new THREE.BoxGeometry(1.75, 2.6, 0.5).rotateY(ang).translate(spot[0], y + 0.75 + 1.3, spot[1]));
    const fx = spot[0] - u[0] * 0.26, fz = spot[1] - u[1] * 0.26;
    P.add('black', new THREE.PlaneGeometry(1.15, 1.45).rotateY(ang).translate(fx, y + 0.75 + 1.45, fz));
    P.add('white', new THREE.PlaneGeometry(0.65, 0.75).rotateY(ang).translate(fx - u[0] * 0.01, y + 0.75 + 1.1, fz - u[1] * 0.01));
    P.add('paintPink', new THREE.CircleGeometry(0.12, 6).rotateY(ang).translate(fx - u[0] * 0.01, y + 0.75 + 1.62, fz - u[1] * 0.01));
  }
  // the second, smaller square platform beyond the spot
  {
    const sq = squareRing(second, u, 4.5), g = groundUnder(kit, lm, sq);
    P.add('granite', prism(squareRing(second, u, 4.75), g.lo - 0.6, g.hi + 0.12));
    P.add('cream', prism(sq, g.hi + 0.12, g.hi + 0.24));
  }


  // ---------------------------------------------------------------- the seven pillars and their bronze capitals
  const caps: ((x: number, y: number, z: number) => void)[] = [
    // Dharma: the chakra, a spoked wheel standing edge-on to the spot
    (x, y, z) => {
      const ang = Math.atan2(spot[0] - x, spot[1] - z), m = new THREE.Matrix4().makeRotationY(ang).setPosition(x, y + 0.85, z);
      const r = 0.8;
      for (let i = 0; i < 16; i++) {
        const am = ((i + 0.5) / 16) * Math.PI * 2, L = 2 * r * Math.sin(Math.PI / 16) + 0.02;
        P.add('gold', flat(new THREE.BoxGeometry(L, 0.12, 0.12).rotateZ(am + Math.PI / 2).translate(Math.cos(am) * r, Math.sin(am) * r, 0)).applyMatrix4(m));
      }
      for (let i = 0; i < 6; i++) P.add('gold', flat(new THREE.BoxGeometry(2 * r, 0.05, 0.06).rotateZ((i / 6) * Math.PI)).applyMatrix4(m));
      P.add('gold', flat(new THREE.CylinderGeometry(0.15, 0.15, 0.16, 8).rotateX(Math.PI / 2)).applyMatrix4(m));
    },
    // Satya: the Bodhi (peepal) leaf, heart-shaped with a drawn-out tip
    (x, y, z) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0); s.bezierCurveTo(-0.8, 0.35, -0.75, 1.05, -0.25, 1.15); s.quadraticCurveTo(-0.05, 1.2, 0, 1.55);
      s.quadraticCurveTo(0.05, 1.2, 0.25, 1.15); s.bezierCurveTo(0.75, 1.05, 0.8, 0.35, 0, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -0.06);
      P.add('gold', flat(g).rotateY(Math.atan2(spot[0] - x, spot[1] - z)).translate(x, y + 0.1, z));
    },
    // Nyaya: the chhatri, a tiered umbrella on a staff
    (x, y, z) => {
      P.add('gold', flat(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6)).translate(x, y + 0.8, z));
      for (const [h, r] of [[0.45, 0.75], [0.85, 0.6], [1.2, 0.45]]) P.add('gold', flat(new THREE.ConeGeometry(r, 0.3, 10)).translate(x, y + h, z));
      P.add('gold', flat(new THREE.SphereGeometry(0.1, 6, 4)).translate(x, y + 1.65, z));
    },
    // Vigyan: the star of knowledge, eight-pointed, standing up
    (x, y, z) => {
      const s = new THREE.Shape();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 0.32 : 0.75; const px = Math.sin(a) * r, py = 0.8 + Math.cos(a) * r; if (i) s.lineTo(px, py); else s.moveTo(px, py); }
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.08);
      P.add('gold', flat(g).rotateY(Math.atan2(spot[0] - x, spot[1] - z)).translate(x, y, z));
    },
    // Tyaga: flames of sacrifice
    (x, y, z) => {
      for (const [dx, dz, h, r] of [[0, 0, 1.5, 0.32], [0.28, 0.1, 1.0, 0.22], [-0.25, 0.12, 1.1, 0.22], [0.05, -0.28, 0.95, 0.2]]) {
        P.add('gold', lathe([[0.001, 0], [r, h * 0.2], [r * 0.8, h * 0.5], [r * 0.3, h * 0.85], [0.001, h]], 6).translate(x + dx, y, z + dz));
      }
    },
    // Shanti: the lotus, open petals round a bud
    (x, y, z) => {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        P.add('gold', flat(new THREE.ConeGeometry(0.22, 0.75, 4)).scale(1, 1, 0.35).rotateX(0.55).rotateY(-a).translate(x + Math.sin(a) * 0.35, y + 0.35, z + Math.cos(a) * 0.35));
      }
      P.add('gold', lathe(domeProf(0.32, 0.7, 'bulb', 4), 8).translate(x, y + 0.1, z));
    },
    // Samriddhi: a sheaf of grain, stalks splaying out from a tie
    (x, y, z) => {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2, lean = 0.28;
        tube(P, 'gold', [[x, y, z], [x + Math.sin(a) * 0.12, y + 0.55, z + Math.cos(a) * 0.12], [x + Math.sin(a) * lean * 2.2, y + 1.5, z + Math.cos(a) * lean * 2.2]], [0.07, 0.05], 4);
      }
      P.add('gold', flat(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 8)).translate(x, y + 0.55, z));
    },
  ];
  PILLARS.forEach((id, i) => {
    const pt = F(id)?.pt;
    if (!pt) return;
    const x = pt[0] + LEAN[0], z = pt[1] + LEAN[1], y = gy(x, z);
    P.box('granite', x - 1.2, y - 0.6, z - 1.2, x + 1.2, y + 0.35, z + 1.2);
    P.box('stone', x - 0.95, y + 0.35, z - 0.95, x + 0.95, y + 1.15, z + 0.95);   // the base with his words
    P.add('granite', flat(new THREE.CylinderGeometry(0.72, 0.8, 0.4, 12)).translate(x, y + 1.35, z));
    P.add('granite', flat(new THREE.CylinderGeometry(0.6, 0.62, 11.6, 12)).translate(x, y + 1.55 + 5.8, z));
    for (const h of [4.5, 9.0]) P.add('stone', flat(new THREE.CylinderGeometry(0.63, 0.63, 0.25, 12)).translate(x, y + h, z));
    // the bronze capital: a collar band and a bell, then the emblem
    P.add('gold', lathe([[0.62, 0], [0.66, 0.08], [0.66, 0.55], [0.6, 0.62], [0.62, 0.7], [0.78, 1.0], [0.82, 1.15], [0.55, 1.25], [0.25, 1.3], [0.001, 1.32]], 12)
      .translate(x, y + 13.15, z));
    caps[i % caps.length](x, y + 14.45, z);
  });

  // ---------------------------------------------------------------- the mural wall and the wide walk inside it
  {
    const d = Math.PI / 180, at = (r: number, a: number): V2 => [WALL_C[0] + Math.cos(a) * r, WALL_C[1] + Math.sin(a) * r];
    // the walk: an arc of paving with grass joints, 61.5 to 72.8 m out
    const walk: V2[] = [];
    const n = 28, a0 = -4 * d, a1 = 52 * d;
    for (let i = 0; i <= n; i++) walk.push(at(72.8, a0 + ((a1 - a0) * i) / n));
    for (let i = n; i >= 0; i--) walk.push(at(61.5, a0 + ((a1 - a0) * i) / n));
    drape(P, 'stone', kit, lm, walk, 0.1, -0.5, 5);
    // grass joints across the walk
    for (let i = 1; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / n, p = at(61.6, a), q = at(72.7, a);
      P.beam('grass', p, q, Math.min(gy(...p), gy(...q)) + 0.02, Math.max(gy(...p), gy(...q)) + 0.115, 0.12);
    }
    // the wall: grey granite, 4.8 m high and 45 m long, the carved face to the lawn
    const w0 = 1 * d, w1 = 37 * d, m = 14;
    for (let i = 0; i < m; i++) {
      const aa = w0 + ((w1 - w0) * i) / m, ab = w0 + ((w1 - w0) * (i + 1)) / m;
      const p = at(WALL_R, aa), q = at(WALL_R, ab), y = Math.min(gy(...p), gy(...q));
      P.beam('granite', p, q, y - 0.8, y + 4.8, 0.8);
      P.beam('stone', p, q, y + 4.8, y + 5.0, 1.0);
      P.beam('darkGranite', [WALL_C[0] + Math.cos(aa) * (WALL_R - 0.45), WALL_C[1] + Math.sin(aa) * (WALL_R - 0.45)],
        [WALL_C[0] + Math.cos(ab) * (WALL_R - 0.45), WALL_C[1] + Math.sin(ab) * (WALL_R - 0.45)], y - 0.3, y + 0.35, 0.3);
      // the relief: figures, huts and animals read as blocks of light and shade standing proud of the inner face
      for (let k = 0; k < 6; k++) {
        const t = (k + R()) / 6, a = aa + (ab - aa) * t;
        const h = 0.6 + R() * 1.6, w = 0.35 + R() * 0.6, yb = y + 0.45 + R() * (4.1 - h);
        const r = WALL_R - 0.42 - 0.08 - R() * 0.12;
        const c: V2 = [WALL_C[0] + Math.cos(a) * r, WALL_C[1] + Math.sin(a) * r];
        P.add(R() < 0.55 ? 'stone' : 'weathered', new THREE.BoxGeometry(w, h, 0.22).rotateY(Math.PI / 2 - a).translate(c[0], yb + h / 2, c[1]));
      }
    }
    // pilasters closing the two ends
    for (const a of [w0, w1]) {
      const p = at(WALL_R, a), y = gy(...p);
      P.add('darkGranite', new THREE.BoxGeometry(1.4, 5.4, 1.2).rotateY(-a).translate(p[0], y + 2.3, p[1]));
    }
  }

  // ---------------------------------------------------------------- the flag, near the west entrance
  // The satellite footprint oe33575f8 is the flag's square bed (a white kerb round a planted square, about 8 m across);
  // the pole stands in it. The OSM flagpole point lies 6.7 m off, on the leaning pole as the imagery shows it, like the
  // pillars' points, so the bed's centre places the pole.
  const bedF = F(FLAG_BED);
  const fl: V2 | undefined = bedF?.ring && bedF.ring.length >= 3 ? centroid(bedF.ring) : F(FLAG)?.pt;
  if (bedF?.ring && bedF.ring.length >= 3) {
    const g = groundUnder(kit, lm, bedF.ring);
    P.add('white', prism(bedF.ring, g.lo - 0.5, g.hi + 0.45));
    P.add('green', prism(insetRingR(bedF.ring, 0.35), g.hi + 0.45, g.hi + 0.6));
  }
  if (fl) flagpole(P, fl[0], gy(fl[0], fl[1]) + 0.45, fl[1], 30, { fw: 6.3, fh: 4.2, dir: Math.atan2(-1, 0.2) });
  // the other satellite footprints in the grounds: a two-storey service block by the north buildings, a small kiosk by
  // the highway, and a lone tree on the north lawn (o31bf55e7: a crown, not a building)
  for (const [id, h] of [[SERVICE, 8.0], [KIOSK, 3.8]] as [string, number][]) {
    const f = F(id);
    if (!f?.ring || f.ring.length < 3) continue;
    const g = groundUnder(kit, lm, f.ring);
    pavilion(P, f.ring, g.mid, Math.max(3.0, f.bh ?? h), { wall: 'offwhite', trim: 'white', roof: 'concrete', base: g.lo - 0.8 });
  }
  const G = new Grove(kit, lm, 41);
  {
    const f = F(TREE);
    if (f?.ring && f.ring.length >= 3) {
      const c = centroid(f.ring);
      let r = 0;
      for (const [x, z] of f.ring) r = Math.max(r, Math.hypot(x - c[0], z - c[1]));
      G.tree(c[0], c[1], Math.max(2.6, r * 0.95), Math.max(6, f.bh ?? 7.5));
    }
  }

  // ---------------------------------------------------------------- the buildings, each on its outline at its building-table height
  for (const id of BUILDINGS) {
    const f = F(id);
    if (!f?.ring || f.ring.length < 3) continue;
    const g = groundUnder(kit, lm, f.ring), h = Math.max(3.2, f.bh ?? 4);
    pavilion(P, f.ring, g.mid, h, { wall: 'offwhite', trim: 'white', roof: id === 'w368129164' ? 'steel' : 'concrete', base: g.lo - 0.8 });
    if (id === 'w368128918') {
      // the rows of solar panels on its roof (satellite view)
      const c = centroid(f.ring);
      for (const dz of [-1.5, 1.5]) P.add('boxBlue', new THREE.BoxGeometry(3.6, 0.08, 2.0).rotateX(-0.2).translate(c[0], g.mid + h + 0.35, c[1] + dz));
    }
  }

  T.flush(P);
  const meshes = P.build(group);
  G.build(group);
  for (const [name, k] of [['granite', 0.32], ['gold', 0.55], ['pinkStone', 0.4], ['cream', 0.35], ['offwhite', 0.25]] as [MatName, number][]) {
    if (meshes[name]) meshes[name].material = kit.lit(name, k);
  }

  return {
    group,
    notes: 'The spot, the seven pillars (their bases set 4.1 m from the OSM points, which mark the leaning columns\' middles in the imagery), '
      + 'the pink granite path, the second platform, the flagpole and the eleven buildings follow OSM; the mural wall and its curved walk are '
      + 'placed from the satellite view. Heights follow the 2003 PIB release (pillars 15 m, wall 4.8 by 45 m); the capitals\' emblems, the '
      + 'relief and the buildings\' form are illustrated.',
  };
}
