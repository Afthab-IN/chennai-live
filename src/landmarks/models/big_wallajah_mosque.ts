// Wallajah Big Mosque (Triplicane Big Mosque), off Triplicane High Road: completed in 1795 by the family of Muhammad
// Ali Khan Wallajah, Nawab of the Carnatic (Arcot), and built of granite without iron or timber. A long, low prayer
// hall of grey granite opening east through a row of arches, a white parapet with a frieze and a row of small finials,
// and two tall whitewashed minarets with balconies at the front corners, crowned by bulb tops and golden finials (added
// under Azam Jah). The hall faces a long open court reached from Triplicane High Road, with the stepped tank to the
// south-east; the Prince of Arcot Endowments reopened the mosque after months of renovation in spring 2026.
//
// MAPPED (read from the record at build time; "inside" suppression, so every building the tiles drop is built here):
//  - the prayer hall on w31726204 (19 by 27 m, measured roof 7.9 m): the facade on its east edge, the minarets at its
//    two east corners (both seen in the satellite view);
//  - the tank w211774108: stepped granite ghats and a white parapet on its margin (the water stays the tiles' water);
//  - the forecourt canopy frame on the satellite footprint o37c8d56e (a steel pandal frame seen in a 2017 photograph,
//    roofed with fabric for Ramadan in the March 2026 satellite view; modelled bare, as in November);
//  - the other covered footprints (the low ranges on the north side of the court) as plain blocks.
// ILLUSTRATED: the minaret height (26.4 m to the finial, scaled from the 2008 and 2017 photographs against the 27 m
// front), the hall's parapet and finials (10.2 m), the seven arches of the front, the raised platform before the hall,
// the brick paving of the forecourt.
// Sources: Wikipedia "Triplicane Big Mosque" (1795, granite without iron or wood, two minarets, golden finials under Azam
// Jah, tank and court); usthadian.com (reopened after renovation by the Prince of Arcot Endowments, April 2026);
// Wikimedia Commons photographs (2008 front with both minarets, 2017 set, panoramio views); Esri World Imagery, March 2026.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, area, rng, type V2 } from './_towers';
import { clean } from './_heritage';
import { plainBlock, cuspedArch } from './_saracenic';
import { Temple, covered, tank } from './_dravidian';
import { Inst, minaretStack, urn } from './_classical';

const ID_HALL = 'w31726204', ID_TANK = 'w211774108', ID_CANOPY = 'o37c8d56e';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit), I = new Inst(kit);
  const rand = rng(1795);
  const GR: MatName = 'granite', DG: MatName = 'darkGranite', WH: MatName = 'white', TR: MatName = 'offwhite';
  const litW = kit.lit('white', 0.55);
  const done = new Set<string>();
  let notesHall = 'the prayer hall';

  // ---------------------------------------------------------------- the prayer hall
  const hall = kit.feature(lm, ID_HALL);
  if (hall?.ring && hall.ring.length >= 4) {
    done.add(ID_HALL);
    const r = clean(hall.ring);
    const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
    const xF = Math.min(...xs), xB = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), zc = (z0 + z1) / 2;
    const ROOF = Math.max(7.6, hall.bh ?? 7.9) + 0.3, PAR = ROOF + 1.2;
    // body: granite walls, a white projecting eave (chajja) over the arches, the parapet band and frieze
    P.box(DG, xF, -1.5, z0, xB, 0.9, z1);
    P.box(GR, xF + 0.4, 0.9, z0, xB, ROOF, z1);
    P.box(WH, xF - 0.9, 6.55, z0 - 0.9, xB + 0.2, 6.85, z1 + 0.9);            // the chajja
    // the parapet band: four walls round the roof terrace
    const pt = 0.45;
    P.box(WH, xF - 0.15, 6.85, z0 - 0.15, xF + pt, PAR, z1 + 0.15);
    P.box(WH, xB - pt, 6.85, z0 - 0.15, xB + 0.15, PAR, z1 + 0.15);
    P.box(WH, xF - 0.15, 6.85, z0 - 0.15, xB + 0.15, PAR, z0 + pt);
    P.box(WH, xF - 0.15, 6.85, z1 - pt, xB + 0.15, PAR, z1 + 0.15);
    for (const [a0, a1, b0, b1] of [[xF - 0.3, xF + pt + 0.1, z0 - 0.3, z1 + 0.3], [xB - pt - 0.1, xB + 0.3, z0 - 0.3, z1 + 0.3],
      [xF - 0.3, xB + 0.3, z0 - 0.3, z0 + pt + 0.1], [xF - 0.3, xB + 0.3, z1 - pt - 0.1, z1 + 0.3]]) P.box(TR, a0, PAR - 0.25, b0, a1, PAR, b1);
    P.box(TR, xF - 0.3, ROOF - 0.1, z0 - 0.3, xF + 0.1, ROOF + 0.15, z1 + 0.3);
    P.box('roofRed', xF + 0.3, ROOF, z0 + 0.3, xB - 0.3, ROOF + 0.06, z1 - 0.3);
    // frieze panels on the parapet band (front and sides)
    const nP = 12;
    for (let i = 0; i < nP; i++) {
      const z = z0 + 1.2 + ((i + 0.5) * (z1 - z0 - 2.4)) / nP;
      P.box(TR, xF - 0.2, 7.35, z - 0.7, xF - 0.15, 8.6, z + 0.7);
    }
    // the front: seven arches on square granite piers, deep and dark inside (lit at night)
    const nA = 7, span = z1 - z0 - 2.0, bw = span / nA;
    for (let i = 0; i < nA; i++) {
      const z = z0 + 1.0 + (i + 0.5) * bw, w = bw * 0.68, h = 5.4;
      const g = new THREE.ShapeGeometry(cuspedArch(w, h, 5, 1.2), 1).rotateY(-Math.PI / 2).translate(xF - 0.02, 0.9, z);
      P.add('windowLit', g);
      P.add(TR, new THREE.ShapeGeometry(cuspedArch(w + 0.4, h + 0.25, 5, 1.2), 1).rotateY(-Math.PI / 2).translate(xF - 0.01, 0.8, z));
    }
    // the side walls: small arched windows
    for (const [zw, f] of [[z0, -1], [z1, 1]] as [number, number][]) {
      for (let k = 0; k < 4; k++) {
        const x = xF + 3 + k * ((xB - xF - 6) / 3);
        P.add('darkGlass', new THREE.ShapeGeometry(cuspedArch(1.3, 2.6, 5, 1.2), 1).rotateY(f > 0 ? 0 : Math.PI).translate(x, 1.8, zw + f * 0.03));
      }
    }
    // the row of small finials along the parapet
    const nF = 15;
    for (let i = 0; i <= nF; i++) urn(I, xF - 0.05, PAR, z0 + 0.6 + (i * (z1 - z0 - 1.2)) / nF, 0.75, litW);
    for (let i = 1; i < 5; i++) for (const zz of [z0 + 0.1, z1 - 0.1]) urn(I, xF + (i * (xB - xF)) / 5, PAR, zz, 0.7, litW);
    // the raised platform before the hall with its steps
    P.box(DG, xF - 3.2, -1.5, z0 + 0.6, xF, 0.9, z1 - 0.6);
    for (let i = 0; i < 4; i++) P.box(GR, xF - 3.2 - (i + 1) * 0.35, -1.5, zc - 6, xF - 3.2 - i * 0.35, 0.9 - (i + 1) * 0.22, zc + 6);
    // the two minarets at the front corners: octagonal, whitewashed, three balconies, bulb top and golden finial
    for (const zm of [z0 + 1.5, z1 - 1.5]) {
      const xm = xF + 1.5;
      // the corner pier is granite up to the eave; the whitewashed minaret rises from the parapet
      P.add(GR, new THREE.CylinderGeometry(1.95, 1.95, 6.55 + 1.5, 8, 1, false, Math.PI / 8).translate(xm, (6.55 - 1.5) / 2, zm));
      P.add(WH, new THREE.CylinderGeometry(1.9, 1.9, PAR + 0.4 - 6.55, 8, 1, false, Math.PI / 8).translate(xm, (PAR + 0.4 + 6.55) / 2, zm));
      minaretStack(P, xm, zm, PAR + 0.4, [{ h: 4.6, r: 1.75 }, { h: 3.9, r: 1.6 }, { h: 3.1, r: 1.45 }], {
        body: WH, trim: TR, sides: 8, balcony: 0.5, dome: WH, domeR: 1.15, domeH: 1.7, drum: 1.4, finial: 'gold', finialH: 1.9,
      });
    }
    notesHall = `the prayer hall on w31726204 (front ${(z1 - z0).toFixed(0)} m, minarets 26.4 m)`;
  }

  // ---------------------------------------------------------------- the tank
  const tk = kit.feature(lm, ID_TANK);
  if (tk?.ring && tk.ring.length >= 4) {
    const T = new Temple(kit, 3);
    tank(T, { ring: clean(tk.ring), y0: (tk.y ?? lm.ground) - lm.ground, rise: 1.6, width: 3.4, walk: 1.2, steps: 7, stone: 'granite', kavi: false, parapet: 0.8 });
    T.build(group);
  }

  // ---------------------------------------------------------------- the forecourt canopy frame (steel pandal, bare)
  const can = kit.features(lm, (f) => f.id.startsWith(ID_CANOPY))[0];
  if (can?.ring && can.ring.length >= 4) {
    done.add(can.id);
    const r = clean(can.ring), H = 7.0;
    const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
    const nx = Math.max(2, Math.round((x1 - x0) / 5.2)), nz = Math.max(2, Math.round((z1 - z0) / 5.2));
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
      if (i > 0 && i < nx && j > 0 && j < nz) continue;
      const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz;
      P.add('darkSteel', new THREE.CylinderGeometry(0.11, 0.13, H + 0.6, 6).translate(x, (H - 0.6) / 2, z));
    }
    for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx; P.box('darkSteel', x - 0.08, H - 0.5, z0, x + 0.08, H, z1); }
    for (let j = 0; j <= nz; j++) { const z = z0 + ((z1 - z0) * j) / nz; P.box('darkSteel', x0, H - 0.5, z - 0.08, x1, H, z + 0.08); }
    // a light lattice on the top chords
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const xa = x0 + ((x1 - x0) * i) / nx, xb = x0 + ((x1 - x0) * (i + 1)) / nx, za = z0 + ((z1 - z0) * j) / nz, zb = z0 + ((z1 - z0) * (j + 1)) / nz;
      const L = Math.hypot(xb - xa, zb - za);
      P.add('steel', new THREE.BoxGeometry(L, 0.06, 0.06).rotateY(-Math.atan2(zb - za, xb - xa)).translate((xa + xb) / 2, H - 0.25, (za + zb) / 2));
    }
  }

  // ---------------------------------------------------------------- brick paving of the forecourt before the hall
  if (hall?.ring && can?.ring) {
    const xs = clean(hall.ring).map((p) => p[0]), cz = clean(can.ring).map((p) => p[1]), cx = clean(can.ring).map((p) => p[0]);
    const x0 = Math.min(...cx) - 1, x1 = Math.min(...xs) - 4.6, z0 = Math.min(...cz), z1 = Math.max(...cz);
    if (x1 > x0) P.box('terracotta', x0, -0.3, z0, x1, 0.12, z1);
  }

  // ---------------------------------------------------------------- every other covered footprint
  let others = 0;
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const r = clean(f.ring, 0.3);
    if (r.length < 3 || Math.abs(area(r)) < 6) continue;
    plainBlock(P, rand, r, { h: f.bh ?? 3.5, wall: 'white', trim: TR, roof: 'roofRed', storeys: 1, par: 0.6, win: 1.1, lit: 0.3, arched: true });
    done.add(f.id);
    others++;
  }

  const meshes = P.build(group);
  I.build(group);
  for (const [name, k] of [[WH, 0.6], [TR, 0.5], [GR, 0.25], [DG, 0.2]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);
  void ([] as V2[]);
  return {
    group,
    notes: `Inside suppression: ${notesHall}, the stepped tank on w211774108, the bare steel canopy frame over the forecourt on `
      + `footprint o37c8d56e and ${others} other covered footprints as low blocks. The minaret and parapet heights, the arches and `
      + 'the paving are illustrated from photographs.',
  };
}
