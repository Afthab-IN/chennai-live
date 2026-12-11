// Nadigar Thilagam Sivaji Ganesan Manimandapam, Durgabai Deshmukh Road, Adyar. Built by the Public Works Department
// for about Rs 2.8 crore on a 28,300 sq ft plot (three quarters of it open ground and parking) and opened on his birth
// anniversary, 1 October 2017, by Deputy Chief Minister O. Panneerselvam. Inside, a hall of about a hundred photographs.
// The 2.35 m bronze statue that stood on Kamarajar Salai on the Marina from 2006 was moved here in August 2017 after a
// High Court order, and stands outside the hall at the entrance; leaders garland it there on his birth anniversary.
//
// What stands here, from the photographs (2019; the Marina statue before 2017) and the satellite view (imagery 2026): a
// single-storey hall in the Dravidian manner, its walls a pale grey-green with white trim, a green and white cornice
// band, a white parapet, small white onion domes on its corners and a green dome over the raised middle of the roof; a
// porch on two white square columns banded in green, with steps, faces the inner drive on the north-east, its parapet
// lettered in gold. The statue, gilded, shows him standing in a long coat, the right hand on his hip and the left at
// his chest, on a dark granite pedestal with a deep flared cap.
//
// MAPPED (OSM and satellite, read from the record at build time): the hall's satellite footprint oe68e8ede-8ea3-4d (the
// site outline: a square block with the porch on +x and a shallow bay on -z); the memorial point n7016742492, which lies
// beside the entrance drive (w1455089008) 25 m inside the gate, places the statue.
// ILLUSTRATED: every height (the footprint's Google 2.5D height is 7.0 m to the domes), the colours, the domes'
// number and places (satellite view), the windows, the statue's pose (from the Marina photograph) and pedestal, the
// paved apron and the lamps.
// Sources: Wikipedia "Sivaji Ganesan Memorial"; The News Minute (August and October 2017); Puthiya Thalaimurai (2017);
// Nakkheeran and Daily Thanthi (birth anniversary tributes at the statue outside the manimandapam); Indian Columbus
// (2019, photograph of the hall); Wikimedia Commons "Sivaji Ganesan Statue.jpg"; Google satellite view (imagery 2026,
// Airbus and Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { bounds, centroid, clipAxis, despike } from './_saracenic';
import { domeProf, lathe } from './_heritage';
import { insetRing } from './_memorial';
import { figure, standing } from './_figures';
import { globeLamp } from './_tributes';

const PL = 0.9, WALL = 5.0;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const txt = new THREE.Group();
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);

  const fp = kit.feature(lm, 'oe68e8ede-8ea3-4d');
  const ring: V2[] = fp?.ring && fp.ring.length >= 4 ? fp.ring : kit.ringLocal(lm);
  const y0 = Math.min(...ring.map(([x, z]) => gy(x, z)));
  // the main block is the outline's bounding square less the porch (+x) and the bay (-z)
  const bb = bounds(ring);
  const xs = ring.map((p) => p[0]).sort((a, b) => a - b), zs = ring.map((p) => p[1]).sort((a, b) => a - b);
  const xMain = xs[xs.length - 3] ?? bb.x1 - 4;   // the main block's +x face (the porch stands beyond it)
  const zMain = zs[2] ?? bb.z0 + 1.7;             // the main block's -z face (the bay stands beyond it)
  const main: V2[] = [[bb.x0, zMain], [xMain, zMain], [xMain, bb.z1], [bb.x0, bb.z1]];
  const mc = centroid(main);
  // the walls stop at the porch: the outline clipped to the main block's +x face
  const hall = despike(clipAxis(ring, 0, xMain, false));

  // ---------------------------------------------------------------- plinth, walls, cornice and parapet
  P.add('stone', prism(insetRing(ring, -3.0), y0 - 0.6, y0 + 0.1));                       // the paved apron
  P.add('granite', prism(insetRing(ring, -0.5), y0 - 0.6, y0 + PL));
  P.add('cladding', prism(hall, y0 + PL, y0 + WALL));
  P.add('white', prism(insetRing(hall, -0.08), y0 + PL, y0 + PL + 0.35));                  // the base band
  // the porch roof: the outline beyond the hall carries the same cornice on its two columns
  P.add('roofGreen', prism(insetRing(ring, -0.25), y0 + WALL - 0.55, y0 + WALL - 0.3));     // green cornice band
  P.add('white', prism(insetRing(ring, -0.4), y0 + WALL - 0.3, y0 + WALL));                // white cornice
  P.add('darkConcrete', prism(insetRing(ring, 0.2), y0 + WALL, y0 + WALL + 0.05));
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    P.beam('white', a, b, y0 + WALL, y0 + WALL + 0.9, 0.3);
    P.beam('roofGreen', a, b, y0 + WALL + 0.9, y0 + WALL + 1.0, 0.36);
  }
  // white pilasters at the corners and tall timber-framed windows between them
  const c0 = centroid(hall);
  for (let i = 0; i < hall.length; i++) {
    const a = hall[i], b = hall[(i + 1) % hall.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    P.box('white', a[0] - 0.3, y0 + PL, a[1] - 0.3, a[0] + 0.3, y0 + WALL - 0.3, a[1] + 0.3);
    if (L < 3.5) continue;
    const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
    let nx = tz, nz = -tx;
    if (nx * ((a[0] + b[0]) / 2 - c0[0]) + nz * ((a[1] + b[1]) / 2 - c0[1]) < 0) { nx = -nx; nz = -nz; }
    if (nx > 0.9 && Math.abs((a[0] + b[0]) / 2 - xMain) < 0.5) continue;   // the porch's back wall carries the door instead
    const n = Math.max(1, Math.floor(L / 3.4)), ang = Math.atan2(nx, nz);
    for (let k = 0; k < n; k++) {
      const u = ((k + 0.5) * L) / n, x = a[0] + tx * u + nx * 0.03, z = a[1] + tz * u + nz * 0.03;
      P.add('bronze', new THREE.PlaneGeometry(1.25, 2.3).rotateY(ang).translate(x, y0 + PL + 1.65, z));
      P.add('darkGlass', new THREE.PlaneGeometry(0.95, 2.0).rotateY(ang).translate(x + nx * 0.01, y0 + PL + 1.65, z + nz * 0.01));
      P.add('white', new THREE.PlaneGeometry(1.5, 0.18).rotateY(ang).translate(x + nx * 0.02, y0 + PL + 2.9, z + nz * 0.02));
    }
  }
  // ---------------------------------------------------------------- the porch on +x: two white square columns, steps, lettering
  const pz0 = Math.max(zMain, ring.filter((p) => p[0] > xMain + 0.5).reduce((m, p) => Math.min(m, p[1]), Infinity));
  const pz1 = Math.min(bb.z1, ring.filter((p) => p[0] > xMain + 0.5).reduce((m, p) => Math.max(m, p[1]), -Infinity));
  if (Number.isFinite(pz0) && Number.isFinite(pz1) && pz1 > pz0) {
    const xP = bb.x1;
    for (const z of [pz0 + 0.4, pz1 - 0.4]) {
      P.box('white', xP - 0.75, y0 + PL, z - 0.35, xP - 0.05, y0 + WALL - 0.55, z + 0.35);
      P.box('roofGreen', xP - 0.8, y0 + PL, z - 0.4, xP, y0 + PL + 0.5, z + 0.4);
      P.box('white', xP - 0.85, y0 + WALL - 0.75, z - 0.45, xP + 0.05, y0 + WALL - 0.55, z + 0.45);
    }
    // the porch's floor and, on the wall behind it, the door
    P.add('granite', prism([[xMain, pz0], [xP, pz0], [xP, pz1], [xMain, pz1]], y0 - 0.5, y0 + PL));
    P.add('bronze', new THREE.PlaneGeometry(1.8, 2.9).rotateY(Math.PI / 2).translate(xMain + 0.03, y0 + PL + 1.45, (pz0 + pz1) / 2));
    for (const z of [pz0 + 1.6, pz1 - 1.6]) P.add('darkGlass', new THREE.PlaneGeometry(0.9, 2.0).rotateY(Math.PI / 2).translate(xMain + 0.03, y0 + PL + 1.65, z));
    for (let i = 0; i < 5; i++) {
      const x = xP + 0.35 * (5 - i) - 0.2;
      P.box('granite', x - 0.35, y0 - 0.5, (pz0 + pz1) / 2 - 2.0, x, y0 + (PL * (i + 1)) / 5, (pz0 + pz1) / 2 + 2.0);
    }
    const t = kit.textPanel('நடிகர் திலகம் சிவாஜி கணேசன் மணிமண்டபம்', { height: 0.42, color: '#d6a83c', bg: null, pad: 0.04, glow: 0.7 });
    t.geometry.computeBoundingBox();
    const w = t.geometry.boundingBox!.max.x - t.geometry.boundingBox!.min.x;
    if (w > (pz1 - pz0) - 0.4) t.scale.setScalar(((pz1 - pz0) - 0.4) / w);
    t.rotation.y = Math.PI / 2;
    t.position.set(xP + 0.17, y0 + WALL + 0.45, (pz0 + pz1) / 2);
    txt.add(t);
    for (const z of [pz0 - 1.4, pz1 + 1.4]) globeLamp(P, xP + 2.2, gy(xP + 2.2, z), z, 3.6, { head: 'lantern', post: 'roofGreen' });
  }
  // ---------------------------------------------------------------- the domes: small white onion domes on the corners, a green one in the middle
  const onion = (x: number, z: number, y: number, r: number, mat: MatName) => {
    P.box('white', x - r * 0.9, y, z - r * 0.9, x + r * 0.9, y + r * 0.5, z + r * 0.9);
    P.add(mat, lathe(domeProf(r, r * 1.25, 'onion', 5), 8).translate(x, y + r * 0.5, z));
    P.add('gold', flat(new THREE.ConeGeometry(r * 0.12, r * 0.6, 5)).translate(x, y + r * 0.5 + r * 1.25 + r * 0.25, z));
  };
  for (const [x, z] of insetRing(main, 0.4)) onion(x, z, y0 + WALL + 1.0, 0.75, 'white');
  if (pz1 > pz0) for (const z of [pz0 + 0.4, pz1 - 0.4]) onion(bb.x1 - 0.4, z, y0 + WALL + 1.0, 0.6, 'white');
  // the raised middle of the roof: a white square drum with a parapet and the green dome on it
  {
    const half = 2.6, sq: V2[] = [[mc[0] - half, mc[1] - half], [mc[0] + half, mc[1] - half], [mc[0] + half, mc[1] + half], [mc[0] - half, mc[1] + half]];
    P.add('white', prism(sq, y0 + WALL, y0 + WALL + 1.6));
    P.add('roofGreen', prism(insetRing(sq, -0.12), y0 + WALL + 1.6, y0 + WALL + 1.75));
    for (const [x, z] of sq) P.box('white', x - 0.25, y0 + WALL + 1.75, z - 0.25, x + 0.25, y0 + WALL + 2.2, z + 0.25);
    P.add('roofGreen', lathe(domeProf(1.7, 2.3, 'onion', 6), 12).translate(mc[0], y0 + WALL + 1.75, mc[1]));
    P.add('gold', lathe([[0.001, 0], [0.18, 0.06], [0.22, 0.25], [0.1, 0.45], [0.04, 0.8], [0.001, 1.0]], 6).translate(mc[0], y0 + WALL + 1.75 + 2.25, mc[1]));
  }

  // ---------------------------------------------------------------- the statue at the entrance, on its mapped point
  const sp = kit.feature(lm, 'n7016742492')?.pt;
  if (sp) {
    const [sx, sz] = sp, yS = gy(sx, sz);
    P.add('stone', prism([[sx - 3, sz - 3], [sx + 3, sz - 3], [sx + 3, sz + 3], [sx - 3, sz + 3]], yS - 0.5, yS + 0.15));
    P.box('black', sx - 1.25, yS + 0.15, sz - 1.25, sx + 1.25, yS + 0.6, sz + 1.25);
    P.box('black', sx - 0.95, yS + 0.6, sz - 0.95, sx + 0.95, yS + 2.25, sz + 0.95);
    P.add('black', flat(new THREE.CylinderGeometry(1.75, 1.0, 0.45, 4, 1, false, Math.PI / 4)).translate(sx, yS + 2.47, sz));
    P.box('black', sx - 1.25, yS + 2.7, sz - 1.25, sx + 1.25, yS + 2.85, sz + 1.25);
    P.add('gold', new THREE.PlaneGeometry(0.9, 0.55).translate(sx, yS + 1.5, sz + 0.96));
    // facing the road (+z), in a long coat, the right hand on the hip
    const m = new THREE.Matrix4().setPosition(sx, yS + 2.85, sz);
    figure(P, 'gold', { ...standing('akimbo', 2.35), bulk: 1.15 }, { dress: 'coat', at: m });
    for (const s of [-1, 1]) {
      P.box('darkSteel', sx + s * 2.4 - 0.12, yS + 0.15, sz + 2.4 - 0.12, sx + s * 2.4 + 0.12, yS + 0.4, sz + 2.4 + 0.12);
      P.add('floodlight', new THREE.BoxGeometry(0.22, 0.16, 0.22).translate(sx + s * 2.4, yS + 0.48, sz + 2.4));
    }
  }

  const meshes = P.build(group);
  group.add(txt);
  for (const [name, k] of [['white', 0.4], ['cladding', 0.3], ['roofGreen', 0.3], ['gold', 0.5]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  return {
    group,
    notes: 'The hall stands on its satellite footprint oe68e8ede (the site outline), the porch on its +x wing facing the drive, and the gilded '
      + 'statue on the mapped memorial point n7016742492 beside the entrance drive, facing the road. Heights, colours, the domes and the '
      + 'statue\'s pose (from photographs of it on the Marina) are illustrated.',
  };
}
