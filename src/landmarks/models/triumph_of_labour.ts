// Triumph of Labour (Uzhaippalar Silai), the bronze group of four labourers straining to move a rock, at the north end
// of the Marina on Kamarajar Salai, opposite the University of Madras. Sculpted by Debi Prasad Roy Chowdhury, the first
// Indian principal of the Government School of Arts and Crafts, and unveiled by Governor Bishnuram Medhi on 25 January
// 1959; it stands near the site of India's first May Day meeting (1923) and is the focus of the city's May Day.
//
// What stands here, from the photographs (Wikimedia Commons, 2016 to 2023) and the satellite view (imagery 2026): a long
// rough bronze rock slab, painted glossy black, carrying a boulder at its north end; two men push the boulder (one
// bent right over it, one crouched low against it) and two heave on long poles levered under it, one standing upright
// with his pole nearly vertical, the other bent double under the longer pole, its end reaching out past the slab. They
// stand on a tall pedestal of red granite ashlar in seven courses, round-ended (a stadium in plan, about 4.6 by 6.6 m),
// on a projecting ledge that people sit on, with the bronze plaque on its road (west) face. The group's long axis runs
// parallel to Kamarajar Salai, about 15 degrees east of north (satellite view), the boulder to the north. Today the
// statue stands on open paving at the edge of the beach stalls: no lawn round it is visible in the 2026 imagery.
//
// MAPPED (OSM, read from the record at build time): the statue's point n310981471 places the group and the pedestal
// (it falls on the bronze in the satellite view, within about 2 m). The satellite footprint oe698c137-9e5d-40, 12.6 m
// east of the point, is not the pedestal: it is a small beach stall under the trees there; nothing here is built from it.
// ILLUSTRATED: the pedestal's size (satellite view) and height (photographs, about 3.25 m to the top), the courses, the
// ledge and the paving apron, the plaque's place and lettering (its text from the plaque), the figures' poses (from
// the photographs, low-poly), the floodlights.
// Sources: Wikipedia "Triumph of Labour"; Wikimedia Commons (Chennai LabourStatue Closeup, Triumph of Labour or Labour
// statue at the Marina Beach 01 to 09, Triumph-of-Labour Marina, Workers Statue in Marina Beach); Google satellite view
// (imagery 2026, Airbus and Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, prism, type V2 } from './_towers';
import type { V3 } from './_saracenic';
import { tube } from './_memorial';
import { boulder, figure, type Body } from './_figures';

const BEARING = (15 * Math.PI) / 180;   // the group's long axis, east of north (satellite view)
const W = 4.6, L = 6.6;                 // pedestal plan: width across, length along the axis
const LEDGE = 0.45, TOP = 3.25;         // ledge top, pedestal top
const SLAB = 0.32;                      // the bronze rock slab's thickness

/** A stadium (two half circles joined by straight sides) w across (x) and l along (z), centred. */
function stadium(w: number, l: number, n = 10): V2[] {
  const r = w / 2, h = Math.max(0, l / 2 - r), out: V2[] = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI; out.push([r * Math.cos(a), -h + r * Math.sin(a)]); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; out.push([r * Math.cos(a), h + r * Math.sin(a)]); }
  return out;
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const Q = new Parts(kit);   // the bronze, kept apart so it can glow on its own at night
  const BR: MatName = 'darkSteel', ST: MatName = 'pinkStone';   // the bronze is painted near black; darkSteel keeps it readable

  // the statue's mapped point (the record's origin)
  const pt = kit.feature(lm, 'n310981471')?.pt ?? [0, 0];
  const y0 = kit.groundAt(lm, pt[0], pt[1]);

  // ---------------------------------------------------------------- pedestal, ledge and apron (group frame: z along the
  // axis, north end at -z; x across, west at -x)
  P.add('stone', prism(stadium(W + 4.4, L + 4.4, 12), y0 - 1.5, y0 + 0.1));
  P.add(ST, prism(stadium(W + 1.5, L + 1.5, 12), y0 - 1.0, y0 + LEDGE - 0.04));
  P.add('weathered', prism(stadium(W + 1.56, L + 1.56, 12), y0 + LEDGE - 0.04, y0 + LEDGE));
  {
    // seven courses of red granite ashlar with dark joints between them
    const n = 7, ch = (TOP - LEDGE) / n;
    for (let i = 0; i < n; i++) {
      const a = y0 + LEDGE + i * ch, b = a + ch;
      const last = i === n - 1;
      P.add(ST, prism(stadium(W, L, 10), a, last ? b : b - 0.025));
      if (!last) P.add('darkGranite', prism(stadium(W - 0.03, L - 0.03, 10), b - 0.025, b));
    }
    // a few vertical joints on the straight sides (the ashlar blocks)
    for (let i = 0; i < n; i++) {
      const a = y0 + LEDGE + i * ch;
      for (const sx of [-1, 1]) for (const z of (i % 2 ? [-0.55, 0.45] : [-0.05, 0.95])) {
        P.add('darkGranite', new THREE.PlaneGeometry(0.025, ch - 0.03).rotateY(sx * Math.PI / 2).translate(sx * (W / 2 + 0.006), a + ch / 2, z));
      }
    }
  }
  // the bronze plaque on the west (road) face, with its lettering
  P.box('bronze', -W / 2 - 0.05, y0 + 1.05, -0.78, -W / 2 + 0.01, y0 + 2.0, 0.78);
  const lines: [string, number, number][] = [['TRIUMPH OF LABOUR', 1.82, 0.13], ['DEVI PRASAD ROY CHOWDHURY', 1.6, 0.085],
    ['UNVEILED BY SHRI BISHNURAM MEDHI', 1.45, 0.075], ['GOVERNOR OF MADRAS', 1.33, 0.075], ['25th JANUARY 1959', 1.2, 0.075]];
  const sub = new THREE.Group();
  for (const [text, y, h] of lines) {
    const t = kit.textPanel(text, { height: h, color: '#e6d3a3', bg: null, font: 'Georgia, "Times New Roman", serif', pad: 0.05 });
    if (t.geometry.boundingBox === null) t.geometry.computeBoundingBox();
    const w = t.geometry.boundingBox!.max.x - t.geometry.boundingBox!.min.x;
    if (w > 1.45) t.scale.setScalar(1.45 / w);
    t.rotation.y = -Math.PI / 2;
    t.position.set(-W / 2 - 0.056, y0 + y, 0);
    sub.add(t);
  }
  // two floodlights on the ledge's west side and two on the east, aimed at the bronze
  for (const sx of [-1, 1]) for (const z of [-1.4, 1.4]) {
    const x = sx * (W / 2 + 0.45);
    P.box('darkSteel', x - 0.1, y0 + LEDGE, z - 0.1, x + 0.1, y0 + LEDGE + 0.1, z + 0.1);
    P.add('darkSteel', new THREE.BoxGeometry(0.2, 0.16, 0.2).rotateZ(sx * 0.6).translate(x, y0 + LEDGE + 0.2, z));
    P.add('floodlight', new THREE.PlaneGeometry(0.16, 0.12).rotateY(-sx * Math.PI / 2).rotateZ(sx * 0.6).translate(x - sx * 0.11, y0 + LEDGE + 0.24, z));
  }

  // ---------------------------------------------------------------- the bronze: the rock slab, the boulder, four men, two poles
  const yS = y0 + TOP;   // underside of the slab
  {
    const rim: V2[] = [[-0.75, -3.0], [-0.3, -3.12], [0.45, -3.05], [0.85, -2.8], [0.9, -1.8], [0.78, -0.6], [0.85, 0.6], [0.72, 1.7],
      [0.8, 2.6], [0.55, 3.2], [0.1, 2.95], [-0.45, 3.25], [-0.82, 2.8], [-0.72, 1.6], [-0.85, 0.4], [-0.78, -0.9], [-0.9, -2.1]];
    Q.add(BR, prism(rim, yS - 0.02, yS + SLAB));
    // rough lumps on the slab, the ragged south end overhanging the pedestal a little
    const lumps: [V3, V3][] = [[[0.35, SLAB, 2.75], [0.75, 0.24, 0.7]], [[-0.45, SLAB, 2.25], [0.7, 0.22, 0.7]],
      [[0.55, SLAB, 1.25], [0.6, 0.25, 0.7]], [[-0.6, SLAB, -0.2], [0.55, 0.22, 0.7]], [[0.65, SLAB, -1.0], [0.5, 0.25, 0.6]],
      [[-0.65, SLAB - 0.05, 1.0], [0.5, 0.3, 0.9]], [[0.7, SLAB - 0.05, 0.3], [0.45, 0.28, 0.8]], [[-0.1, SLAB, 3.05], [0.6, 0.2, 0.45]],
      [[0.0, SLAB - 0.1, -3.0], [1.4, 0.4, 0.5]], [[-0.7, SLAB - 0.05, -1.4], [0.45, 0.3, 0.8]]];
    lumps.forEach(([c, s], i) => boulder(Q, BR, [c[0], yS + c[1], c[2]], s, 11 + i, 0));
    // the boulder they are moving, at the north end
    boulder(Q, BR, [0.0, yS + SLAB + 0.5, -2.45], [1.75, 1.15, 1.45], 7, 1);
  }
  const yF = yS + SLAB;   // the men stand on the slab
  const lift = (b: Body): Body => {
    const up = (p: V3): V3 => [p[0], p[1] + yF, p[2]];
    return { ...b, hip: up(b.hip), neck: up(b.neck), head: b.head ? up(b.head) : undefined, armL: [up(b.armL[0]), up(b.armL[1])],
      armR: [up(b.armR[0]), up(b.armR[1])], legL: [up(b.legL[0]), up(b.legL[1])], legR: [up(b.legR[0]), up(b.legR[1])] };
  };
  const left: V3 = [-1, 0, 0];   // they all face north (-z), so their own left is -x
  const men: Body[] = [
    // bent right over the boulder, both hands on its top
    { left, hip: [0.25, 0.92, -1.45], neck: [0.25, 1.32, -1.98], head: [0.25, 1.4, -2.17],
      armL: [[0.0, 1.08, -2.2], [0.05, 1.02, -2.42]], armR: [[0.52, 1.08, -2.2], [0.45, 1.02, -2.42]],
      legL: [[0.12, 0.5, -1.62], [0.1, 0.06, -1.42]], legR: [[0.4, 0.5, -1.25], [0.44, 0.06, -0.98]] },
    // crouched low against the boulder's south face
    { left, hip: [-0.35, 0.72, -0.8], neck: [-0.35, 1.18, -1.22], head: [-0.35, 1.3, -1.38],
      armL: [[-0.6, 0.98, -1.5], [-0.55, 0.8, -1.72]], armR: [[-0.12, 0.98, -1.5], [-0.18, 0.82, -1.72]],
      legL: [[-0.48, 0.45, -1.12], [-0.5, 0.06, -1.02]], legR: [[-0.24, 0.38, -0.6], [-0.26, 0.06, -0.3]] },
    // standing nearly upright, gripping the steep pole at his right side
    { left, hip: [0.34, 0.98, -0.18], neck: [0.32, 1.55, -0.42], head: [0.32, 1.74, -0.48],
      armL: [[0.12, 1.32, -0.36], [0.2, 1.3, -0.02]], armR: [[0.58, 1.52, -0.2], [0.25, 1.68, 0.12]],
      legL: [[0.2, 0.55, -0.42], [0.22, 0.06, -0.64]], legR: [[0.47, 0.52, 0.02], [0.48, 0.06, 0.28]] },
    // bent double under the long pole, legs braced far apart
    { left, hip: [-0.2, 1.0, 1.32], neck: [-0.2, 1.42, 0.76], head: [-0.2, 1.56, 0.58],
      armL: [[-0.45, 1.2, 0.86], [-0.24, 1.1, 0.94]], armR: [[0.05, 1.2, 0.8], [-0.1, 1.04, 0.8]],
      legL: [[-0.32, 0.55, 0.98], [-0.33, 0.06, 0.78]], legR: [[-0.08, 0.58, 1.62], [-0.06, 0.06, 2.0]] },
  ];
  for (const b of men) figure(Q, BR, { ...lift(b), bulk: 1.4, shoulder: 0.23 }, { dress: 'loin', sides: 6 });
  // the two poles, levered under the boulder's footing
  tube(Q, BR, [[0.05, yF + 0.08, -0.55], [0.25, yF + 2.62, 0.48]], [0.07, 0.06], 6);
  tube(Q, BR, [[-0.05, yF + 0.08, -0.15], [-0.2, yF + 2.32, 2.3]], [0.075, 0.065], 6);

  // ---------------------------------------------------------------- turn the whole statue onto its axis
  const stat = new THREE.Group();
  stat.name = 'statue';
  const meshes = P.build(stat);
  const bronze = Q.build(stat);
  stat.add(sub);
  // the group's north end (-z) points along the bearing: a turn of -BEARING about +y
  stat.rotation.y = -BEARING;
  stat.position.set(pt[0], 0, pt[1]);
  group.add(stat);
  if (meshes[ST]) meshes[ST].material = kit.lit(ST, 0.32);
  if (bronze[BR]) bronze[BR].material = kit.lit(BR, 0.75);

  return {
    group,
    notes: 'The bronze group and its red granite pedestal stand on the statue\'s OSM point n310981471, the long axis parallel to '
      + 'Kamarajar Salai with the boulder to the north (satellite view); the satellite footprint oe698c137 is a beach stall 13 m east, '
      + 'not the pedestal. The pedestal\'s size, courses and plaque, the four figures and the two poles are illustrated from photographs.',
  };
}
