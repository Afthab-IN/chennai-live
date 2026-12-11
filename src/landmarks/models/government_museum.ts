// The Government Museum campus on Pantheon Road, Egmore. The Madras Museum was founded in 1851 and moved to the
// Pantheon (the old public assembly rooms) in 1854. Henry Irwin's Front Building (anthropology galleries), the Museum
// Theatre and the Connemara Public Library (built by T. Namberumal Chetty, inspired by the Viceregal Lodge at Simla)
// opened in 1896, in red brick with stone dressings. Irwin's Victoria Memorial Hall (completed 1909, the National Art
// Gallery since 1951) is pink sandstone from Tada, Mughal and Rajasthani in style, with an entrance after the Buland
// Darwaza at Fatehpur Sikri. Later blocks: the sculpture wing and main entrance (1939), the Bronze Gallery (1963), the
// Gallery of Contemporary Art (1984) and the Children's Museum (1988).
//
// MAPPED (OSM, read from the record at build time): the campus ring w1510447381 and every building in it, each on its
// own footprint: the Theatre w1126975451 (the semicircle and the Front Building behind it), the long gallery with
// the two apses w1126975453 (named "Old Museum Library" in OSM), Connemara Public Library w1126977164 (4 levels),
// the National Art Gallery w1126975438, the Gallery of Contemporary Art w1126975437, the Bronze Gallery w1126975443,
// the Children's Museum w1126975440, the Sculpture Gallery w1126975445, the ticket office, the other galleries and
// links, and the satellite footprints inside the campus (heights from Google 2.5D or OSM levels). w1126975457 is
// the outline round the whole connected museum group and is built from its parts, not as a block of its own. The
// Gandhi statue and the Stegosaurus and Tyrannosaurus models stand on their mapped points.
// ILLUSTRATED: the storey heights of the theatre, the Front Building and the long gallery (from photographs; Google
// 2.5D gives 7.6 m and 10.2 m over their whole footprints), roof forms (the theatre's low white cone, the long
// gallery's tiled nave, the library's hipped roof, the art gallery's dome and chhatris), the four corner turrets of
// the long gallery and the apse roofs, the split between the 1896 library block and its newer block, the bay rhythm,
// the elephant model at the sculpture wing and every colour (the art gallery in pink stone with lighter pink
// frames, the contemporary gallery in a pale pink wash).
// Sources: Wikipedia "Government Museum, Chennai"; govtmuseumchennai.org (history); V. Sriram, "Henry Irwin, the
// builder of palaces" and "The Museum Tower" (sriramv.com); Wikimedia Commons photographs including a drone view of
// the campus, the 1907 Popular Science Monthly view of the theatre and Front Building, and the National Art Gallery.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import { Parts, archShape, rng, type V2 } from './_towers';
import {
  type Plan, band, chhatri, clean, edgesOf, finial, gridAngle, inside, lathe, domeProf, openings, parapet, rect, roof,
  rotPt, rotPts, shaft, walls,
} from './_heritage';
import {
  Tris, bounds, centroid, clipAxis, cresting, cuspedArch, despike, dinosaur, fanRoof, hipRoof, openingsBy, plainBlock, ringDist,
  statue, turret,
} from './_saracenic';

const UNION = 'w1126975457';
const THEATRE = 'w1126975451';
const LONG = 'w1126975453';
const LIBRARY = 'w1126977164';
const NAG = 'w1126975438';
const CONTEMP = 'w1126975437';
const BRONZE = 'w1126975443';
const CHILDREN = 'w1126975440';
const SCULPTURE = 'w1126975445';
const TICKET = 'w1126975439';

const WALL: MatName = 'brick', TRIM: MatName = 'cream';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = 'government_museum';
  const P = new Parts(kit);
  const T = new Tris();
  const rand = rng(1851);
  const site = clean(kit.ringLocal(lm));
  const inCampus = (p: V2) => site.length < 3 || inside(p, site) || ringDist(p, site) < 4;
  const done = new Set<string>([UNION]);
  const get = (id: string) => { const f = kit.feature(lm, id); return f?.ring && f.ring.length >= 3 ? f : undefined; };
  const hOf = (f: LocalFeature, d: number) => f.bh ?? (f.lv ? f.lv * 3.1 + 0.6 : d);

  // ---------------------------------------------------------------- the Museum Theatre and the Front Building
  {
    const f = get(THEATRE);
    if (f) {
      done.add(f.id);
      const r = clean(f.ring!);
      const b = bounds(r);
      const arc = r.filter((p) => p[1] > b.z1 - 17);
      const ab = bounds(arc);
      const R = (ab.x1 - ab.x0) / 2, cx = ab.cx, cz = b.z1 - R;
      const zs = cz - 11.5; // where the auditorium meets the Front Building
      const D = despike(clean(clipAxis(r, 1, zs, true))), FB = despike(clean(clipAxis(r, 1, zs, false)));
      if (D.length >= 3) {
        const pd: Plan = { outer: D, holes: [] };
        // a high plinth, one storey of round arches with a balustrade, cornice and parapet, a low white roof
        walls(P, WALL, pd, -1.5, 8.0);
        band(P, 'stone', pd, -1.5, 0.4, 0.25);
        band(P, TRIM, pd, 2.2, 2.55, 0.3);
        band(P, TRIM, pd, 3.35, 3.55, 0.16);
        band(P, TRIM, pd, 7.5, 8.0, 0.4);
        parapet(P, WALL, TRIM, pd, 8.0, 0.9, 0.3);
        const de = edgesOf(D).filter((e) => e.n[1] > -0.7);
        openings(P, rand, de, { y: 2.55, h: 4.5, w: 2.3, bay: 3.4, point: 1, seg: 4, lit: 0.5, frame: TRIM, fw: 0.22, margin: 0.35, minLen: 2.7 });
        fanRoof(T, 'offwhite', D.map((p): V2 => [cx + (p[0] - cx) * 0.97, cz + (p[1] - cz) * 0.97]), 8.6, [cx, 12.4, cz - 1.5]);
        // the long flight of steps up to the plinth, on the axis facing the road
        for (let k = 0; k < 6; k++) P.box('stone', cx - 4.5, -1.5, b.z1 + 0.2 + k * 0.6, cx + 4.5, 2.4 - k * 0.4, b.z1 + 0.8 + k * 0.6);
        // two small kiosks where the auditorium meets the Front Building
        for (const s of [-1, 1]) {
          const kx = cx + s * (R - 1.2), kz = zs + 1.4;
          P.box(WALL, kx - 1.1, 8.0, kz - 1.1, kx + 1.1, 9.6, kz + 1.1);
          chhatri(P, kx, kz, 9.6, 1.0, 1.7, TRIM, 'terracotta', 'gold');
        }
      }
      if (FB.length >= 3) {
        const pf: Plan = { outer: FB, holes: [] };
        const H = 10.2;
        walls(P, WALL, pf, -1.5, H);
        band(P, 'stone', pf, -1.5, 0.5, 0.25);
        band(P, TRIM, pf, 5.0, 5.3, 0.2);
        band(P, TRIM, pf, H - 0.45, H, 0.35);
        parapet(P, WALL, TRIM, pf, H, 0.9, 0.3);
        roof(P, 'terracotta', pf, H + 0.05, 0.3);
        const fe = edgesOf(FB);
        openings(P, rand, fe, { y: 1.2, h: 2.9, w: 1.5, bay: 3.4, point: 1, seg: 3, lit: 0.3, frame: TRIM, fw: 0.18, minLen: 2.6 });
        openings(P, rand, fe, { y: 6.0, h: 2.8, w: 1.5, bay: 3.4, point: 1, seg: 3, lit: 0.35, frame: TRIM, fw: 0.18, minLen: 2.6 });
        // the raised clerestory hall on the axis, gabled towards the road, with lights along both sides
        const fb = bounds(FB);
        const hx0 = cx - 6.5, hx1 = cx + 6.5, hz0 = fb.z0 + 5, hz1 = zs - 1.5;
        if (hz1 - hz0 > 8) {
          const hp: Plan = { outer: rect(hx0, hz0, hx1, hz1), holes: [] };
          walls(P, WALL, hp, H, H + 3.2);
          band(P, TRIM, hp, H + 2.8, H + 3.2, 0.25);
          openings(P, rand, edgesOf(hp.outer), { y: H + 0.6, h: 1.8, w: 1.2, bay: 2.6, point: 1, seg: 3, lit: 0.5, minLen: 4 });
          hipRoof(T, 'roofRed', hx0, hz0, hx1, hz1, H + 3.2, 3.0, 0.4, 0, true);
          // the stepped (Flemish) gable on the road end
          gableSteps(P, cx, hz1 + 0.42, H + 3.2, 13.2, 3.0, 0);
        }
        // a stepped gable on the east front of the Front Building beside the theatre
        const east = fe.filter((e) => e.n[1] > 0.7 && (e.a[0] + e.b[0]) / 2 > cx + R).sort((p, q) => q.len - p.len)[0];
        if (east && east.len > 6) {
          const mx = (east.a[0] + east.b[0]) / 2, mz = (east.a[1] + east.b[1]) / 2;
          gableSteps(P, mx + east.n[0] * 0.05, mz + east.n[1] * 0.05, H + 0.9, Math.min(10, east.len - 1), 3.2, east.ang);
        }
      }
    }
  }

  // ---------------------------------------------------------------- the long gallery with two apses and four turrets
  {
    const f = get(LONG);
    if (f) {
      done.add(f.id);
      const r = clean(f.ring!);
      const th = gridAngle([r]);
      const R = rotPts(r, th), b = bounds(R);
      const back = (q: V2): V2 => rotPt(q, -th);
      const H = 9.0;
      const pl: Plan = { outer: r, holes: [] };
      walls(P, WALL, pl, -1.5, H);
      band(P, 'stone', pl, -1.5, 0.5, 0.25);
      band(P, TRIM, pl, 4.5, 4.8, 0.2);
      band(P, TRIM, pl, H - 0.45, H, 0.35);
      parapet(P, WALL, TRIM, pl, H, 0.8, 0.3);
      roof(P, 'weathered', pl, H + 0.05, 0.3);
      const le = edgesOf(r);
      openings(P, rand, le, { y: 1.2, h: 2.6, w: 1.4, bay: 3.2, point: 1, seg: 3, lit: 0.3, frame: TRIM, fw: 0.18, minLen: 2.4, margin: 0.4 });
      openings(P, rand, le, { y: 5.4, h: 2.5, w: 1.4, bay: 3.2, point: 1, seg: 3, lit: 0.35, frame: TRIM, fw: 0.18, minLen: 2.4, margin: 0.4 });
      // apses: the rounded ends of the mapped ring, each under a ribbed half cone
      const apses: { u: number; v: number; rad: number; s: number }[] = [];
      for (const s of [-1, 1]) {
        const end = R.filter((p) => (s < 0 ? p[0] < b.x0 + 8 : p[0] > b.x1 - 8));
        if (end.length < 3) continue;
        const eb = bounds(end);
        const rad = Math.min(7.5, Math.max(4, (s < 0 ? eb.x1 - eb.x0 : eb.x1 - eb.x0) * 0.85));
        const v = (Math.min(...end.map((p) => p[1])) + Math.max(...end.map((p) => p[1]))) / 2;
        const u = s < 0 ? b.x0 + rad : b.x1 - rad;
        apses.push({ u, v, rad, s });
        const cap = clipAxis(R, 0, u, s > 0);
        if (cap.length >= 3) {
          const apex = back([u, v]);
          fanRoof(T, 'weathered', cap.map(back), H + 0.9, [apex[0], H + 3.4, apex[1]]);
          for (let k = 0; k < 7; k++) {
            const a = (-0.5 + k / 6) * Math.PI;
            const q = back([u + s * Math.cos(a) * rad, v + Math.sin(a) * rad]);
            T.quad('darkConcrete', [q[0], H + 0.95, q[1]], [q[0], H + 1.1, q[1]], [apex[0], H + 3.55, apex[1]], [apex[0], H + 3.4, apex[1]], [0, 1, 0], true);
          }
        }
        // the corner turrets that flank the apse
        for (const w of [-1, 1]) {
          const q = back([u - s * 0.6, v + w * (rad + 1.3)]);
          turret(P, q[0], q[1], { r: 1.45, y0: -1.5, y1: 12.6, lantern: 2.1, dome: 1.9, body: WALL, trim: TRIM, domeMat: 'terracotta', tip: 'gold' });
        }
      }
      // the nave: a clerestory with a tiled gabled roof along the gallery
      const u0 = (apses.find((a) => a.s < 0)?.u ?? b.x0 + 6) + 1, u1 = (apses.find((a) => a.s > 0)?.u ?? b.x1 - 6) - 1;
      const v0 = b.cz - 5.2, v1 = b.cz + 5.2;
      if (u1 - u0 > 10) {
        const nave: Plan = { outer: rect(u0, v0, u1, v1).map(back), holes: [] };
        walls(P, WALL, nave, H, H + 2.6);
        band(P, TRIM, nave, H + 2.3, H + 2.6, 0.2);
        openings(P, rand, edgesOf(nave.outer), { y: H + 0.5, h: 1.5, w: 1.0, bay: 2.8, point: 1, seg: 3, lit: 0.45, minLen: 4 });
        hipRoof(T, 'roofRed', u0, v0, u1, v1, H + 2.6, 2.9, 0.5, th, true);
      }
    }
  }

  // ---------------------------------------------------------------- Connemara Public Library
  {
    const f = get(LIBRARY);
    if (f) {
      done.add(f.id);
      const r = clean(f.ring!);
      const b = bounds(r);
      const split = b.x0 + 0.41 * (b.x1 - b.x0);
      const old = despike(clean(clipAxis(r, 0, split, true))), neu = despike(clean(clipAxis(r, 0, split, false)));
      if (neu.length >= 3) plainBlock(P, rand, neu, { h: hOf(f, 13), wall: 'offwhite', trim: 'white', roof: 'concrete', storeys: 4, par: 0.9, win: 1.8, lit: 0.4 });
      if (old.length >= 3) {
        const po: Plan = { outer: old, holes: [] };
        const H = 11.4;
        walls(P, WALL, po, -1.5, H);
        band(P, 'stone', po, -1.5, 0.5, 0.25);
        band(P, TRIM, po, 5.4, 5.7, 0.2);
        band(P, TRIM, po, H - 0.45, H, 0.35);
        parapet(P, WALL, TRIM, po, H, 0.8, 0.3);
        roof(P, 'terracotta', po, H + 0.05, 0.3);
        const oe = edgesOf(old);
        openingsBy(P, rand, oe, cuspedArch(1.6, 3.4, 5, 1.2), { y: 1.0, bay: 3.6, w: 1.6, lit: 0.35, frame: cuspedArch(2.0, 3.7, 5, 1.2), frameMat: TRIM, fy: 0.9 });
        openingsBy(P, rand, oe, cuspedArch(1.5, 3.2, 5, 1.2), { y: 6.4, bay: 3.6, w: 1.5, lit: 0.4, frame: cuspedArch(1.9, 3.5, 5, 1.2), frameMat: TRIM, fy: 6.3 });
        // the reading room: a long hall under a hipped roof with a glazed clerestory (stained glass inside)
        const th = gridAngle([old]);
        const O = bounds(rotPts(old, th));
        const ru0 = O.x0 + 0.8, ru1 = Math.min(O.x1 - 0.8, O.x0 + 15.5), rv0 = O.z0 + 1.0, rv1 = O.z1 - 2.5;
        if (ru1 - ru0 > 6 && rv1 - rv0 > 10) {
          const hall: Plan = { outer: rect(ru0 + 1.2, rv0, ru1 - 1.2, rv1).map((q) => rotPt(q, -th)), holes: [] };
          walls(P, WALL, hall, H, H + 2.2);
          openings(P, rand, edgesOf(hall.outer), { y: H + 0.35, h: 1.5, w: 1.6, bay: 2.4, lit: 0.6, dark: 'glass', minLen: 4 });
          hipRoof(T, 'roofRed', ru0 + 1.2, rv0, ru1 - 1.2, rv1, H + 2.2, 3.6, 0.5, th);
          // the stepped gable that faces the road
          const g = rotPt([(ru0 + ru1) / 2, rv1 + 0.3], -th);
          gableSteps(P, g[0], g[1], H + 0.8, ru1 - ru0 - 2, 3.4, th);
        }
        // small turrets at the road corners of the old block
        const fr = old.filter((p) => p[1] > b.z1 - 3);
        for (const p of fr.length >= 2 ? [fr.reduce((m, q) => (q[0] < m[0] ? q : m)), fr.reduce((m, q) => (q[0] > m[0] ? q : m))] : []) {
          turret(P, p[0] + (p[0] < (split + b.x1) / 2 ? 1.1 : -1.1), p[1] - 1.1, { r: 1.0, y0: H - 1, y1: H + 2.6, lantern: 1.4, dome: 1.3, body: WALL, trim: TRIM, domeMat: 'terracotta', tip: 'gold' });
        }
      }
    }
  }

  // ---------------------------------------------------------------- National Art Gallery (Victoria Memorial Hall)
  {
    const f = get(NAG);
    if (f) {
      done.add(f.id);
      const r = clean(f.ring!);
      const b = bounds(r);
      const sides = r.filter((p) => p[0] < b.x0 + 1 || p[0] > b.x1 - 1);
      const zg = sides.length ? Math.min(...sides.map((p) => p[1])) : b.z1 - 10;
      const hall = despike(clean(clipAxis(r, 1, zg - 0.2, false))), gate = despike(clean(clipAxis(r, 1, zg - 0.2, true)));
      // pink Tada sandstone, its carved frames and bands a shade lighter
      const S: MatName = 'pinkStone', L: MatName = 'pinkWash';
      const H = 9.6, HG = 14.6;
      if (hall.length >= 3) {
        const ph: Plan = { outer: hall, holes: [] };
        walls(P, S, ph, -1.5, H);
        band(P, 'weathered', ph, -1.5, 0.9, 0.3);
        band(P, S, ph, 5.0, 5.35, 0.25);
        band(P, S, ph, H - 0.5, H, 0.4);
        parapet(P, S, S, ph, H, 0.6, 0.3);
        roof(P, 'roofRed', ph, H + 0.05, 0.3);
        const he = edgesOf(hall);
        cresting(T, S, he, H + 0.8, { h: 0.7, w: 0.55, pitch: 1.0, out: 0.12 });
        openingsBy(P, rand, he, cuspedArch(1.5, 3.0, 5, 1.3), { y: 1.4, bay: 3.8, w: 1.5, lit: 0.3, frame: cuspedArch(2.0, 3.4, 5, 1.3), frameMat: L, fy: 1.25 });
        openingsBy(P, rand, he, cuspedArch(1.3, 2.4, 5, 1.3), { y: 6.0, bay: 3.8, w: 1.3, lit: 0.35, frame: cuspedArch(1.7, 2.7, 5, 1.3), frameMat: L, fy: 5.9 });
        // domed chhatris on the hall's corners and a lantern on the terrace
        const hb = bounds(hall);
        for (const [x, z] of [[hb.x0 + 1.1, hb.z0 + 1.1], [hb.x1 - 1.1, hb.z0 + 1.1], [hb.x0 + 1.1, zg - 1.1], [hb.x1 - 1.1, zg - 1.1]] as const) {
          chhatri(P, x, z, H + 0.6, 1.0, 1.8, S, S, 'gold');
        }
        P.box(S, hb.cx - 2, H, (hb.z0 + zg) / 2 - 2, hb.cx + 2, H + 1.6, (hb.z0 + zg) / 2 + 2);
      }
      if (gate.length >= 3) {
        const pg: Plan = { outer: gate, holes: [] };
        walls(P, S, pg, -1.5, HG);
        band(P, 'weathered', pg, -1.5, 0.9, 0.3);
        band(P, S, pg, HG - 0.6, HG, 0.45);
        parapet(P, S, S, pg, HG, 0.6, 0.3);
        roof(P, 'roofRed', pg, HG + 0.05, 0.3);
        const ge = edgesOf(gate);
        cresting(T, S, ge, HG + 0.8, { h: 0.8, w: 0.6, pitch: 1.05, out: 0.12 });
        // the iwan: a tall pointed arch in a carved frame on the projecting centre, with the door and a jharokha
        const front = ge.filter((e) => e.n[1] > 0.7).sort((p, q) => Math.max(q.a[1], q.b[1]) - Math.max(p.a[1], p.b[1]))[0];
        if (front) {
          const mx = (front.a[0] + front.b[0]) / 2, mz = (front.a[1] + front.b[1]) / 2, w = front.len;
          P.shape(L, archShape(w * 0.7, HG - 2.2, 1.3, 6), mx, 0.9, mz + 0.06, 0, 1);
          P.shape('weathered', archShape(w * 0.56, HG - 3.2, 1.3, 6), mx, 0.9, mz + 0.1, 0, 1);
          P.box('darkGranite', mx - 1.3, 0.9, mz - 0.1, mx + 1.3, 4.6, mz + 0.16);
          P.shape(rand() < 0.5 ? 'windowLit' : 'darkGlass', cuspedArch(1.8, 2.6, 5, 1.3), mx, 6.0, mz + 0.14, 0);
          P.box(S, mx - 1.6, 5.6, mz + 0.1, mx + 1.6, 6.0, mz + 0.9);
          // the octagonal buttress turrets either side of the iwan, with chhatris
          for (const s of [-1, 1]) {
            const tx = mx + s * (w / 2 - 0.2), tz = mz - 0.3;
            P.add(S, shaft(0.95, -1.5, HG + 2.6, 8, tx, tz, false));
            for (const y of [4.5, 9.0, HG]) P.add(L, shaft(1.08, y, y + 0.3, 8, tx, tz));
            chhatri(P, tx, tz, HG + 2.6, 0.95, 1.7, S, S, 'gold');
          }
          // steps up to the door
          for (let k = 0; k < 4; k++) P.box('stone', mx - w * 0.45, -1.5, mz + 0.2 + k * 0.7, mx + w * 0.45, 0.9 - k * 0.3, mz + 0.9 + k * 0.7);
        }
        // the domed pavilion over the gateway and small domes on its outer corners
        const gb = bounds(gate);
        const dx = gb.cx, dzc = (gb.z0 + gb.z1) / 2 - 0.5;
        P.add(S, shaft(3.3, HG + 0.05, HG + 2.6, 8, dx, dzc, false));
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4, ap = 3.3 * Math.cos(Math.PI / 8);
          P.shape(rand() < 0.5 ? 'windowLit' : 'darkGlass', cuspedArch(1.2, 1.9, 3, 1.3), dx + Math.sin(a) * (ap + 0.05), HG + 0.4, dzc + Math.cos(a) * (ap + 0.05), a);
        }
        P.add(S, shaft(3.55, HG + 2.6, HG + 2.95, 8, dx, dzc));
        P.add(S, lathe(domeProf(3.45, 4.2, 'bulb', 6), 12).translate(dx, HG + 2.95, dzc));
        finial(P, 'gold', dx, HG + 2.95 + 4.05, dzc, 1.6);
        for (const x of [gb.x0 + 1.2, gb.x1 - 1.2]) for (const z of [gb.z0 + 1.2, gb.z1 - 2.0]) {
          if (Math.abs(x - dx) < 6) continue;
          chhatri(P, x, z, HG + 0.6, 1.0, 1.6, S, S, 'gold');
        }
      }
    }
  }

  // ---------------------------------------------------------------- the later galleries
  {
    const c = get(CONTEMP);
    if (c) { done.add(c.id); plainBlock(P, rand, clean(c.ring!), { h: hOf(c, 9.9), wall: 'pinkWash', trim: 'white', roof: 'offwhite', storeys: 3, par: 0.8, win: 1.6, lit: 0.35 }); }
    const bz = get(BRONZE);
    if (bz) { done.add(bz.id); plainBlock(P, rand, clean(bz.ring!), { h: hOf(bz, 9.9), wall: WALL, trim: TRIM, roof: 'concrete', storeys: 3, par: 0.8, win: 1.3, lit: 0.3 }); }
    const ch = get(CHILDREN);
    if (ch) { done.add(ch.id); plainBlock(P, rand, clean(ch.ring!), { h: hOf(ch, 6.8), wall: WALL, trim: TRIM, roof: 'roofRed', storeys: 2, par: 0.8, arched: true, lit: 0.35 }); }
    const tk = get(TICKET);
    if (tk) { done.add(tk.id); plainBlock(P, rand, clean(tk.ring!), { h: Math.max(3.7, hOf(tk, 3.7)), wall: 'red', trim: 'white', roof: 'terracotta', storeys: 1, par: 0.6, arched: true, lit: 0.6 }); }
    // the 1939 sculpture wing: painted red, its entrance under a curved white parapet with reliefs and the elephant
    const sg = get(SCULPTURE);
    if (sg) {
      done.add(sg.id);
      const r = clean(sg.ring!);
      const H = hOf(sg, 8.3);
      plainBlock(P, rand, r, { h: H, wall: 'terracotta', trim: 'white', roof: 'terracotta', storeys: 2, par: 0.7, arched: true, lit: 0.3 });
      const e = edgesOf(r).filter((q) => q.n[1] > 0.7).sort((p, q) => Math.max(q.a[1], q.b[1]) - Math.max(p.a[1], p.b[1]))[0];
      if (e) {
        const mx = (e.a[0] + e.b[0]) / 2, mz = (e.a[1] + e.b[1]) / 2, w = e.len;
        const g = new THREE.Shape();
        g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0);
        for (let i = 0; i <= 10; i++) { const t = i / 10; g.lineTo(w / 2 - t * w, 1.2 + Math.sin(t * Math.PI) * 1.6); }
        g.closePath();
        P.shape('terracotta', g, mx + e.n[0] * 0.08, H, mz + e.n[1] * 0.08, e.ang, 1);
        P.shape('terracotta', g, mx - e.n[0] * 0.25, H, mz - e.n[1] * 0.25, e.ang + Math.PI, 1);
        for (let i = 0; i <= 10; i++) {
          const t = i / 10, x = w / 2 - t * w, y = H + 1.2 + Math.sin(t * Math.PI) * 1.6;
          const px = mx + e.t[0] * -x + e.n[0] * 0.12, pz = mz + e.t[1] * -x + e.n[1] * 0.12;
          P.box('white', px - 0.22, y, pz - 0.22, px + 0.22, y + 0.55, pz + 0.22);
        }
        P.add('white', new THREE.RingGeometry(1.9, 2.2, 16).rotateY(e.ang).translate(mx + e.n[0] * 0.1, H - 3.2, mz + e.n[1] * 0.1));
        P.shape('white', archShape(2.2, 3.0, 1, 3), mx, 0.3, mz + e.n[1] * 0.1, e.ang);
        P.shape('darkGlass', archShape(1.6, 2.6, 1, 3), mx, 0.35, mz + e.n[1] * 0.14, e.ang);
        elephant(P, mx + e.t[0] * 4.5 + e.n[0] * 3.5, mz + e.t[1] * 4.5 + e.n[1] * 3.5, 0, e.ang + Math.PI / 2);
      }
    }
  }

  // ---------------------------------------------------------------- every other building in the campus
  for (const f of kit.features(lm, ['building', 'footprint'])) {
    if (done.has(f.id) || !f.ring || f.ring.length < 3) continue;
    const r = clean(f.ring);
    if (r.length < 3 || !inCampus(centroid(r))) continue;
    const h = Math.max(3, hOf(f, 6));
    const small = Math.abs(bounds(r).x1 - bounds(r).x0) * Math.abs(bounds(r).z1 - bounds(r).z0) < 60;
    plainBlock(P, rand, r, {
      h, wall: WALL, trim: TRIM, roof: 'roofRed', storeys: h > 7.5 ? 2 : 1, par: small ? 0 : 0.7, arched: true, win: small ? 1.0 : 1.4, lit: 0.3,
      hip: small || h < 4.5 ? undefined : { T, mat: 'roofRed', th: gridAngle([r]) },
    });
  }

  // ---------------------------------------------------------------- statues and models on the lawns
  for (const f of kit.features(lm, 'statue')) {
    if (!f.pt) continue;
    const y = (f.y ?? lm.ground) - lm.ground;
    const n = (f.n ?? '').toLowerCase();
    if (n.includes('stego')) dinosaur(P, 'stegosaurus', f.pt[0], f.pt[1], y, 0.6, 'green', 'paintOrange');
    else if (n.includes('tyranno')) dinosaur(P, 'tyrannosaurus', f.pt[0], f.pt[1], y, -0.9, 'green', 'paintOrange');
    else statue(P, f.pt[0], f.pt[1], y - 0.2, 0, { base: 1.4, die: 1.8, fig: 2.4, pose: n.includes('gandhi') ? 'staff' : 'plain', stone: 'granite', body: 'darkGranite' });
  }

  T.flush(P);
  P.build(group);
  return {
    group,
    notes: 'Every building in the campus stands on its OSM footprint (the theatre with the Front Building, the long gallery '
      + 'with its apses, Connemara Library, the National Art Gallery, the later galleries) or on a satellite footprint, with '
      + 'Google 2.5D or OSM heights; the Gandhi statue and the dinosaur models stand on their mapped points. Roof forms, '
      + 'turrets, domes, the library split, storey heights under the trees and the colours are illustrated.',
  };
}

/** A stepped (Flemish) gable of width w and rise h standing at (x, z) on y, facing ang, with white copings. */
function gableSteps(P: Parts, x: number, z: number, y: number, w: number, h: number, ang: number) {
  const steps = 4;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  for (let i = 0; i < steps; i++) {
    const x0 = -w / 2 + (i * w) / (2 * steps + 1), yy = ((i + 1) * h) / steps;
    s.lineTo(x0, yy * 0.85); s.lineTo(x0 + w / (2 * steps + 1), yy * 0.85);
  }
  s.lineTo(-w / (2 * (2 * steps + 1)), h); s.lineTo(w / (2 * (2 * steps + 1)), h);
  for (let i = steps - 1; i >= 0; i--) {
    const x1 = w / 2 - (i * w) / (2 * steps + 1), yy = ((i + 1) * h) / steps;
    s.lineTo(x1 - w / (2 * steps + 1), yy * 0.85); s.lineTo(x1, yy * 0.85);
  }
  s.lineTo(w / 2, 0);
  s.closePath();
  P.shape(WALL, s, x, y, z, ang, 1);
  P.shape(WALL, s, x - Math.sin(ang) * 0.4, y, z - Math.cos(ang) * 0.4, ang + Math.PI, 1);
  P.shape('cream', cuspedArch(1.2, 1.6, 3, 1.2), x + Math.sin(ang) * 0.05, y + h * 0.25, z + Math.cos(ang) * 0.05, ang);
  P.add('cream', new THREE.ConeGeometry(0.25, 1.0, 4).translate(x - Math.sin(ang) * 0.2, y + h + 0.5, z - Math.cos(ang) * 0.2));
}

/** A life-size grey elephant model (the one at the sculpture wing), facing ang. */
function elephant(P: Parts, x: number, z: number, y0: number, ang: number) {
  const m = new THREE.Matrix4().makeRotationY(ang).setPosition(x, y0, z);
  const M: MatName = 'darkConcrete';
  const add = (g: THREE.BufferGeometry) => P.add(M, g.applyMatrix4(m));
  add(new THREE.SphereGeometry(1, 8, 6).scale(0.95, 0.9, 1.5).translate(0, 2.0, 0));
  add(new THREE.SphereGeometry(0.62, 8, 6).translate(0, 2.6, 1.55));
  add(new THREE.ConeGeometry(0.22, 1.7, 6).rotateX(Math.PI * 0.92).translate(0, 1.7, 2.05));
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.08, 0.9, 0.75).translate(s * 0.62, 2.6, 1.35));
  for (const [lx, lz] of [[0.5, 0.8], [-0.5, 0.8], [0.5, -0.8], [-0.5, -0.8]] as const) add(new THREE.CylinderGeometry(0.3, 0.32, 1.5, 6).translate(lx, 0.75, lz));
}
