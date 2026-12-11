// ISKCON Temple, Chennai: the Sri Sri Radha Krishna Temple of the Hare Krishna movement at Akkarai, Sholinganallur,
// off East Coast Road, inaugurated on 26 April 2012. A white building of five levels (a prasadam hall below, an
// auditorium on the ground floor, the 7,000 sq ft temple hall with its three teak altars on the first floor), drawn from
// Pallava and Kalinga temple architecture: a pillared porch with steps facing east under three stepped Kalinga (pidha)
// towers, corner towers of stacked domes, rows of small domes and three roof domes with gilded kalasams, and the
// tallest tower, a Kalinga spire carrying the Sudarshana chakra.
//
// MAPPED (read from the record at build time):
//   the campus r21206250 (suppression "inside"); every OSM building and satellite footprint the tiles drop for it, at
//   its 2.5D height: the temple w355682408 (28 x 64 m; its long axis and the paved forecourt to its east set the
//   frame and the front), the restaurant Shuddha Sattva w1548155929 and the other campus buildings, built as plain
//   white blocks.
// ILLUSTRATED:
//   the temple's height (four storeys, 16.8 m to the main parapet: the 2.5D figure of 6.7 m is far too low for the
//   building in the photos) and every part's size; the porch, the pidha towers, the corner dome towers and the roof
//   domes after 2012 to 2014 photos; the spire's height (about 50 ft above the roof, after a single unverified
//   source) and its place over the bay read from Esri World Imagery; the sign in block letters.
// FACTS USED (sources):
//   opened 26 April 2012; five levels; Pallava and Kalinga styles, gopurams in the Kalinga style, the Sudarshana chakra
//   on the tallest tower; temple hall 7,000 sq ft on the first floor, auditorium below, prasadam hall in the basement;
//   the portico with the cow-and-calf statue, a bookshop and restaurant: en.wikipedia.org/wiki/ISKCON_Temple,_Chennai.
//   Look (all white; the porch with steps and the dark blue sign "SRI SRI RADHA KRISHNA TEMPLE"; three stepped towers
//   over the porch, stacked dome towers at the corners, gilded kalasams, a tower under construction behind the
//   central roof dome in May 2012): Wikimedia Commons "ISKCON Chennai Facade" (1 May 2012), "ISKCON-Temple-Chennai-1b"
//   and "-3" (14 September 2014).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type V2, Temple, angleOf, ccw, compass, dirOf, orientedRect, place, sub } from './_dravidian';
import { bulb, pidha, rekha, tileDrops } from './_citytemples';
import { Modern, PRESETS, block, mass, rect, sign, warm } from './_modern';

const ID = { temple: 'w355682408' };
/** height of the main block's parapet, the porch roof, and the spire's place (metres from the front face) */
const H = { main: 16.8, porch: 6.2, spireBack: 17.9, domeBack: 44.3 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const T = new Temple(kit, 2012);
  const M = new Modern(kit, lm, 2012);
  const gy = (f?: LocalFeature) => (f?.y !== undefined ? f.y - lm.ground : 0);
  const notes: string[] = [];
  const drops = tileDrops(kit, lm);
  const fT = drops.find((f) => f.id === ID.temple) ?? kit.feature(lm, ID.temple);

  if (fT?.ring) {
    const C = compass(kit, lm, fT.ring);
    const R = orientedRect(ccw(fT.ring));
    const Ed = dirOf(C.east);
    const fd: V2 = R.u[0] * Ed[0] + R.u[1] * Ed[1] >= 0 ? R.u : [-R.u[0], -R.u[1]];
    const face = angleOf(fd), y0 = gy(fT), L = R.len, W = R.wid;
    const TF = place(R.cx, R.cz, face, y0);
    // the main block (behind the porch bay): four storeys, white, punched windows with sills, lit at night
    const toModel = (x: number, z: number): V2 => { const p = new THREE.Vector3(x, 0, z).applyMatrix4(TF); return [p.x, p.z]; };
    const body = [toModel(-W / 2, -L / 2), toModel(W / 2, -L / 2), toModel(W / 2, L / 2 - 6.5), toModel(-W / 2, L / 2 - 6.5)];
    mass(M, body, y0, y0 + H.main, {
      facade: { ...PRESETS.punchedOffice, wall: 'white', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.45, mode: 'home', floor: 3.9, bay: 3.6, win: [1.5, 2.1], sillH: 0.8 },
      parapet: 1.1, roof: 'concrete', body: 'white', facadeFrom: y0 + 1.2,
    });
    temple(T, TF, L, W);
    // the sign over the porch: white block letters on a dark blue band
    // (on the porch's front fascia, which stands 5.7 m out from the bay; see temple())
    const sp = toModel(0, L / 2 + 5.72), n: V2 = [fd[0], fd[1]];
    sign(M, 'SRI SRI RADHA KRISHNA TEMPLE', { at: sp, y: y0 + H.porch - 0.08, n, h: 0.5, mat: 'white@0.9', panel: 'boxBlue', pad: 0.12, maxW: 13 });
    notes.push('the temple with its porch, pidha towers, dome towers, roof domes and the Sudarshana spire');
  }

  // ------------------------------------------------------------------ the other campus buildings
  for (const f of drops) {
    if (!f.ring || f.id === ID.temple) continue;
    const h = Math.max(3, f.bh ?? 4.5);
    block(M, f.ring, h, Math.abs(areaOf(f.ring)) < 80 ? 'house' : 'punchedOffice', { y0: gy(f), wall: 'white', plant: false, palette: ['white', 'offwhite'] });
  }
  notes.push('the campus buildings as plain white blocks');
  void rect;

  T.build(group);
  M.build(group);
  return {
    group,
    animate: M.animate,
    notes: `Built ${notes.join(', ')}. The campus (r21206250), the temple's footprint (w355682408) and the other buildings (at their 2.5D heights) `
      + 'are mapped; the temple\'s height and all of its towers, domes and the porch are illustrated after 2012 to 2014 photos, the spire\'s '
      + 'place from imagery and its height from a single unverified figure.',
  };
}

function areaOf(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) a += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  return a / 2;
}

/** The temple's front bay, towers and domes in frame TF (front, the east face, looking to +z; L long, W wide). */
function temple(T: Temple, TF: THREE.Matrix4, L: number, W: number) {
  const zF = L / 2, zB = zF - 6.5, top = H.main;
  const prev = T.glow(0.5);
  // ---- the front bay: a lower block behind the porch, its upper storeys set back
  T.box('white', TF, -W / 2, -1.5, zB - 0.2, W / 2, H.porch + 0.4, zF - 0.6);
  T.box('offwhite', TF, -W / 2 - 0.25, H.porch + 0.4, zB - 0.2, W / 2 + 0.25, H.porch + 0.75, zF - 0.35);
  // the upper front: big dark windows of the temple hall's gallery between white piers
  T.box('white', TF, -W / 2 + 5.2, H.porch + 0.75, zB - 0.6, W / 2 - 5.2, top - 0.6, zB + 1.4);
  for (let k = 0; k < 6; k++) {
    const x = -W / 2 + 6.4 + (k * (W - 12.8)) / 5;
    T.quad('windowLit', TF, [x - 0.8, H.porch + 1.6, zB + 1.42], [x + 0.8, H.porch + 1.6, zB + 1.42], [x + 0.8, top - 2.0, zB + 1.42], [x - 0.8, top - 2.0, zB + 1.42], [0, 0, 1]);
  }
  // ---- the porch with columns and steps, on a raised platform
  const pw = 15, pd = 5.2, py = 1.3;
  T.box('offwhite', TF, -pw / 2 - 0.4, -1.5, zF - 0.8, pw / 2 + 0.4, py, zF + pd);
  for (let k = 0; k < 7; k++) T.box('white', TF, -pw / 2 + 1.6, -0.3, zF + pd + k * 0.36, pw / 2 - 1.6, py - (k + 1) * (py / 8), zF + pd + (k + 1) * 0.36);
  for (let i = 0; i < 6; i++) {
    const x = -pw / 2 + 0.5 + (i * (pw - 1)) / 5;
    for (const z of [zF + pd - 0.6, zF + 1.0]) {
      T.geo('white', new THREE.CylinderGeometry(0.32, 0.36, H.porch - py, 10, 1, false).translate(0, (H.porch - py) / 2, 0), sub(TF, x, py, z));
      T.box('white', TF, x - 0.45, py, z - 0.45, x + 0.45, py + 0.4, z + 0.45);
      T.box('white', TF, x - 0.5, H.porch - 0.5, z - 0.5, x + 0.5, H.porch - 0.2, z + 0.5);
    }
  }
  T.box('white', TF, -pw / 2 - 0.5, H.porch - 0.2, zF - 0.8, pw / 2 + 0.5, H.porch + 0.6, zF + pd + 0.5);
  T.box('lamp', TF, -pw / 2 + 0.6, H.porch - 0.3, zF + 0.4, pw / 2 - 0.6, H.porch - 0.22, zF + pd - 0.3);
  // the three stepped Kalinga towers over the porch
  pidha(T, sub(TF, 0, H.porch + 0.6, zF + pd / 2 - 0.3), { w: 5.4, h: 8.6, tiers: 4, mat: 'white', trim: 'offwhite' });
  for (const xs of [-1, 1]) pidha(T, sub(TF, xs * 4.6, H.porch + 0.6, zF + pd / 2), { w: 3.2, h: 5.6, tiers: 3, mat: 'white', trim: 'offwhite' });
  // ---- the corner towers of stacked domes on the front bay
  for (const xs of [-1, 1]) {
    const Ct = sub(TF, xs * (W / 2 - 2.6), H.porch + 0.75, zB + 2.2);
    let y = 0, s = 5.0;
    for (let tier = 0; tier < 3; tier++) {
      const h = 2.6 - tier * 0.3;
      T.box('white', Ct, -s / 2, y, -s / 2, s / 2, y + h * 0.55, s / 2);
      T.box('offwhite', Ct, -s / 2 - 0.25, y + h * 0.55, -s / 2 - 0.25, s / 2 + 0.25, y + h * 0.66, s / 2 + 0.25);
      bulb(T, 'white', sub(Ct, 0, y + h * 0.66, 0), s * 0.38, h * 0.85, { kind: 'round', finial: 0.35, finialMat: 'offwhite', sides: 12 });
      for (const ax of [-1, 1]) for (const az of [-1, 1]) bulb(T, 'white', sub(Ct, ax * s * 0.42, y + h * 0.66, az * s * 0.42), s * 0.12, h * 0.4, { kind: 'round', finial: 0.25, finialMat: 'offwhite', sides: 8 });
      y += h;
      s *= 0.74;
    }
    bulb(T, 'white', sub(Ct, 0, y, 0), s * 0.5, s * 0.7, { kind: 'round', finial: 0.9, sides: 12 });
  }
  // ---- the roof: three domes behind the front, small domes along the parapets, the spire and the hall dome
  const yr = top + 1.1;
  const Dm = sub(TF, 0, yr, zB - 2.6);
  T.box('white', Dm, -2.9, 0, -2.9, 2.9, 1.6, 2.9);
  bulb(T, 'white', sub(Dm, 0, 1.6, 0), 2.6, 3.2, { kind: 'round', finial: 1.4, sides: 16 });
  for (const xs of [-1, 1]) {
    const Ds = sub(TF, xs * (W / 2 - 2.4), yr, zB - 2.4);
    T.box('white', Ds, -1.9, 0, -1.9, 1.9, 1.2, 1.9);
    bulb(T, 'white', sub(Ds, 0, 1.2, 0), 1.7, 2.3, { kind: 'round', finial: 1.1, sides: 14 });
  }
  for (const xs of [-1, 1]) {
    const n = 9;
    for (let k = 0; k < n; k++) {
      const z = -L / 2 + 2 + (k * (zB - 6 + L / 2 - 2)) / (n - 1);
      bulb(T, 'white', sub(TF, xs * (W / 2 - 0.4), yr, z), 0.42, 0.7, { kind: 'round', finial: 0.3, finialMat: 'offwhite', sides: 8 });
    }
  }
  // the tallest tower: a Kalinga rekha spire over the bay behind the porch, with the Sudarshana chakra
  const Sp = sub(TF, 0, yr, zF - H.spireBack);
  T.box('white', Sp, -4.2, -0.3, -4.2, 4.2, 1.4, 4.2);
  rekha(T, sub(Sp, 0, 1.4, 0), { w: 7.2, h: 11.5, crown: 3.4, mat: 'white', rib: 'offwhite', chakra: 0.9 });
  // the dome over the temple hall's altars, further back
  const Dh = sub(TF, 0, yr, zF - H.domeBack);
  T.geo('white', new THREE.CylinderGeometry(3.3, 3.4, 1.8, 16, 1, false).translate(0, 0.9, 0), Dh);
  bulb(T, 'white', sub(Dh, 0, 1.8, 0), 3.4, 3.6, { kind: 'round', finial: 1.6, sides: 16 });
  T.glow(prev);
}
