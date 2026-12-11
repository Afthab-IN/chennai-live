// Annal Ambedkar Manimandapam (Dr. Ambedkar Mani Mandapam), Greenways Road at Santhome High Road, Raja Annamalaipuram,
// on the Adyar estuary beside Tholkappia Poonga. Built by the Public Works Department after a long court dispute over
// the estuary land and opened by Chief Minister M. Karunanidhi on 10 June 2000: a concrete hall over a plinth of
// 8,285 sq ft under a hemispherical dome 55 ft (16.8 m) across, with about a dozen photographs of Ambedkar inside. A
// life-size bronze statue of Ambedkar, gifted by Thol. Thirumavalavan, was unveiled here by Chief Minister M. K. Stalin
// on 27 October 2022.
//
// What stands here, from the photographs (2011) and the satellite view (imagery 2026): a long hall on a podium walled in
// brick red, ringed by a verandah of round red columns under a white slab; the name in white on the red fascia over
// the entrance on the south; a flat dark roof with a light well over the south part and, over the north part, the brick
// red dome with a glazed strip running over its crown from front to back, a small white lantern at the top. A wide
// paved forecourt runs south to Greenways Road between low white kerbs, and the bronze statue stands on the axis in
// front of the entrance (satellite view: a dark figure on a pedestal 7 m out from the podium).
//
// MAPPED (OSM, read from the record at build time): the building w28275527 (its outline is the podium; the hall is
// inset 2.8 m from it, as the satellite view shows the terrace round the dark roof); the memorial point n310504179 sits
// at its centre. Greenways Road lies south of the hall, so the entrance and the statue face south (-x).
// ILLUSTRATED: every height (the building table's 6.9 m is the roof; the dome to about 16.5 m), the dome's place over
// the north part (satellite view: centred 9.5 m north of the centre), the light well, the columns, the glazed strip,
// the lantern, the statue (pose: the right hand raised, a book in the left arm, the usual form of Ambedkar statues; its
// place from the satellite view), the forecourt kerbs (satellite view), the lettering of the name.
// Sources: Wikipedia "Dr. Ambedkar Mani Mandapam"; DT Next (15 April 2022, "VCK chief gifts life-size Ambedkar statue to
// State"); Score More News (28 October 2022, "Stalin unveils Ambedkar's statue"); DailyPhoto Chennai (27 August 2011,
// two photographs); Google satellite view (imagery 2026, Airbus and Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { Tris, bounds, centroid } from './_saracenic';
import { insetRing, tube } from './_memorial';
import { figure, standing } from './_figures';
import { globeLamp } from './_tributes';

const PODIUM = 1.6, ROOF = 6.9, DOME_R = 8.4;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const T = new Tris();
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const txt = new THREE.Group();

  const f = kit.feature(lm, 'w28275527');
  const ring: V2[] = f?.ring && f.ring.length >= 4 ? f.ring : [[18.7, -12.3], [-19.1, -12.3], [-18.8, 12.1], [19.0, 12.2]];
  const b = bounds(ring), c = centroid(ring), y0 = Math.min(...ring.map(([x, z]) => gy(x, z)));
  // the model frame's +x is north here (the outline's long axis); the entrance end is -x
  const xS = b.x0, zW = b.z0, zE = b.z1;

  // ---------------------------------------------------------------- the podium, its terrace, the hall and the verandah
  P.add('brick', prism(ring, y0 - 1.2, y0 + PODIUM - 0.1));
  P.add('stone', prism(insetRing(ring, -0.05), y0 + PODIUM - 0.1, y0 + PODIUM));
  const hall = insetRing(ring, 2.8), wall = insetRing(ring, 4.6);
  P.add('brick', prism(wall, y0 + PODIUM, y0 + ROOF - 0.6));
  // windows and doors in the hall wall, behind the columns
  const wb = bounds(wall);
  for (const [x0, z0, x1, z1, nx, nz] of [[wb.x0, wb.z0, wb.x1, wb.z0, 0, -1], [wb.x0, wb.z1, wb.x1, wb.z1, 0, 1], [wb.x1, wb.z0, wb.x1, wb.z1, 1, 0],
    [wb.x0, wb.z0, wb.x0, wb.z1, -1, 0]] as [number, number, number, number, number, number][]) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 3.4));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t + nx * 0.03, z = z0 + (z1 - z0) * t + nz * 0.03;
      const door = nx < 0 && Math.abs(i - (n - 1) / 2) < 1;
      P.add(door ? 'darkGlass' : 'windowLit', new THREE.PlaneGeometry(door ? 2.0 : 1.3, door ? 3.0 : 2.2).rotateY(Math.atan2(nx, nz))
        .translate(x, y0 + PODIUM + (door ? 1.5 : 1.9), z));
    }
  }
  // the verandah: round red columns round the hall under the white slab, the slab's fascia and the roof
  {
    const col = insetRing(ring, 3.3), cb = bounds(col);
    const runs: [number, number, number, number][] = [[cb.x0, cb.z0, cb.x1, cb.z0], [cb.x0, cb.z1, cb.x1, cb.z1], [cb.x0, cb.z0, cb.x0, cb.z1], [cb.x1, cb.z0, cb.x1, cb.z1]];
    for (const [x0, z0, x1, z1] of runs) {
      const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / 3.1));
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n;
        P.add('templeRed', flat(new THREE.CylinderGeometry(0.32, 0.36, ROOF - PODIUM - 0.9, 10)).translate(x, y0 + PODIUM + (ROOF - PODIUM - 0.9) / 2, z));
        P.add('white', flat(new THREE.CylinderGeometry(0.46, 0.36, 0.3, 10)).translate(x, y0 + ROOF - 0.75, z));
      }
    }
    P.add('white', prism(hall, y0 + ROOF - 0.9, y0 + ROOF - 0.35));
    P.add('brick', prism(insetRing(hall, -0.05), y0 + ROOF - 0.35, y0 + ROOF + 0.25));       // the red fascia band
    P.add('darkConcrete', prism(insetRing(hall, 0.1), y0 + ROOF + 0.25, y0 + ROOF + 0.3));
    // a low white parapet coping round the roof's edge
    const hr = insetRing(hall, 0.1);
    for (let i = 0; i < hr.length; i++) P.beam('white', hr[i], hr[(i + 1) % hr.length], y0 + ROOF + 0.25, y0 + ROOF + 0.7, 0.25);

  }
  // the name on the fascia over the entrance (south, -x)
  {
    const t = kit.textPanel('அண்ணல் அம்பேத்கர் மணிமண்டபம்', { height: 0.5, color: '#fbf7ee', bg: null, pad: 0.04, glow: 0.8 });
    t.geometry.computeBoundingBox();
    const w = t.geometry.boundingBox!.max.x - t.geometry.boundingBox!.min.x;
    if (w > 12) t.scale.setScalar(12 / w);
    t.rotation.y = -Math.PI / 2;
    const hb = bounds(hall);
    t.position.set(hb.x0 - 0.08, y0 + ROOF - 0.05, (hb.z0 + hb.z1) / 2);
    txt.add(t);
  }
  // the light well over the south part: a raised glazed kerb round a planted court
  {
    const xc = c[0] - 5.6, lw: V2[] = [[xc - 5.2, -4.2], [xc + 5.2, -4.2], [xc + 5.2, 4.2], [xc - 5.2, 4.2]];
    P.add('white', prism(lw, y0 + ROOF + 0.3, y0 + ROOF + 0.9));
    P.add('darkGlass', prism(insetRing(lw, 0.3), y0 + ROOF + 0.9, y0 + ROOF + 0.95));
    P.add('green', prism(insetRing(lw, 1.4), y0 + ROOF + 0.95, y0 + ROOF + 1.3));
    P.box('white', xc - 0.8, y0 + ROOF + 0.9, -0.8, xc + 0.8, y0 + ROOF + 1.9, 0.8);
  }
  // ---------------------------------------------------------------- the dome over the north part, its glazed strip and lantern
  const xd = c[0] + 9.5, yd = y0 + ROOF + 0.3;
  P.add('white', flat(new THREE.CylinderGeometry(DOME_R + 0.35, DOME_R + 0.45, 0.5, 32)).translate(xd, yd + 0.25, 0));
  P.add('terracotta', flat(new THREE.CylinderGeometry(DOME_R, DOME_R, 0.6, 32)).translate(xd, yd + 0.8, 0));
  {
    // the hemisphere, leaving a gap along its north-south meridian for the glazed strip
    const prof: [number, number][] = [];
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); prof.push([Math.max(0.001, DOME_R * Math.cos(a)), DOME_R * Math.sin(a)]); }
    const gap = 0.09;   // half the strip's angular width at the base (radians)
    for (const [p0, len] of [[Math.PI / 2 + gap, Math.PI - 2 * gap], [-Math.PI / 2 + gap, Math.PI - 2 * gap]]) {
      const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 14, p0, len);
      P.add('terracotta', flat(g).translate(xd, yd + 1.1, 0));
    }
    // the glazed strip: a ribbon of dark glass over the crown with white edge ribs
    const n = 14, r = DOME_R - 0.02, w = 0.75;
    const arc = (k: number): [number, number] => [xd + Math.cos((k / n) * Math.PI) * r, yd + 1.1 + Math.sin((k / n) * Math.PI) * r];
    for (let i = 0; i < n; i++) {
      const A = arc(i), B = arc(i + 1), am = ((i + 0.5) / n) * Math.PI;
      T.quad('windowLit', [A[0], A[1], -w], [B[0], B[1], -w], [B[0], B[1], w], [A[0], A[1], w], [Math.cos(am), Math.sin(am), 0], true);
    }
    for (const s of [-1, 1]) {
      const pts: [number, number, number][] = [];
      for (let k = 0; k <= n; k++) { const [x, y] = arc(k); pts.push([x, y + 0.02, s * (w + 0.05)]); }
      tube(P, 'white', pts, [0.1, 0.1], 5, false);
    }
    // the lantern at the crown
    P.box('white', xd - 0.9, yd + 1.1 + DOME_R - 0.2, -0.95, xd + 0.9, yd + 1.1 + DOME_R + 0.9, 0.95);
    P.box('white', xd - 1.05, yd + 1.1 + DOME_R + 0.9, -1.1, xd + 1.05, yd + 1.1 + DOME_R + 1.1, 1.1);
    P.add('windowLit', new THREE.PlaneGeometry(1.2, 0.6).rotateY(-Math.PI / 2).translate(xd - 0.92, yd + 1.1 + DOME_R + 0.45, 0));
  }
  // ---------------------------------------------------------------- steps to the verandah on the south, the forecourt, kerbs
  for (let i = 0; i < 6; i++) {
    const x = xS - 0.35 * (6 - i) + 0.35;
    P.box('stone', x - 0.35, y0 - 0.6, -4.2, x, y0 + (PODIUM * (i + 1)) / 6, 4.2);
  }
  P.add('stone', prism([[xS - 2.2, zW - 1.0], [xS - 0.05, zW - 1.0], [xS - 0.05, zE + 1.0], [xS - 2.2, zE + 1.0]], y0 - 0.6, y0 + 0.12));
  // the forecourt's two long white kerbs running east and west across the axis (satellite view)
  for (const [x, z0, z1] of [[xS - 0.6, 3.6, 31.6], [xS - 4.9, -9.5, 18.5]] as [number, number, number][]) {
    P.box('white', x - 0.3, y0 - 0.3, z0, x + 0.3, y0 + 0.45, z1);
  }
  // ---------------------------------------------------------------- the bronze statue on the axis, facing south to the road
  {
    const sx = xS - 7.0, sz = 0, yS = gy(sx, sz);
    P.add('granite', flat(new THREE.CylinderGeometry(2.6, 2.7, 0.5, 8, 1, false, Math.PI / 8)).translate(sx, yS + 0.0, sz));
    P.add('granite', flat(new THREE.CylinderGeometry(2.0, 2.0, 0.3, 8, 1, false, Math.PI / 8)).translate(sx, yS + 0.4, sz));
    P.box('darkGranite', sx - 0.8, yS + 0.55, sz - 0.8, sx + 0.8, yS + 2.6, sz + 0.8);
    P.box('granite', sx - 0.95, yS + 2.6, sz - 0.95, sx + 0.95, yS + 2.8, sz + 0.95);
    P.add('gold', new THREE.PlaneGeometry(0.9, 0.6).rotateY(-Math.PI / 2).translate(sx - 0.81, yS + 1.6, sz));
    const m = new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(sx, yS + 2.8, sz);
    const body = standing('point', 1.9);
    figure(P, 'bronze', { ...body, bulk: 1.15 }, { dress: 'suit', at: m });
    // the book (the Constitution) held in his left arm
    const book = new THREE.BoxGeometry(0.06, 0.34, 0.26).translate(0.16, 1.27, 0.2).applyMatrix4(m);
    P.add('bronze', flat(book));
    for (const s of [-1, 1]) globeLamp(P, sx - 1.6, yS + 0.25, sz + s * 3.6, 3.0, { head: 'lantern' });
  }
  // lamp posts along the forecourt
  for (const z of [-8, 8]) for (const x of [xS - 12, xS - 20]) globeLamp(P, x, gy(x, z), z, 4.0, { head: 'lantern' });

  T.flush(P);
  const meshes = P.build(group);
  group.add(txt);
  for (const [name, k] of [['terracotta', 0.4], ['white', 0.38], ['brick', 0.3], ['templeRed', 0.3], ['bronze', 0.45]] as [MatName, number][]) {
    if (meshes[name]) meshes[name].material = kit.lit(name, k);
  }

  return {
    group,
    notes: 'The podium follows the OSM building w28275527, the hall and verandah inset from it, the dome over its north part and the entrance '
      + 'and statue on its south (road) side, placed from the satellite view. Heights, the dome\'s glazed strip and lantern, the light well, '
      + 'the forecourt kerbs and the statue\'s pose are illustrated from photographs.',
  };
}
