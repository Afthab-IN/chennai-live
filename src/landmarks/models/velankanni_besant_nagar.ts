// Annai Velankanni Shrine (Basilica Shrine of Our Lady of Good Health), Besant Nagar, by Elliot's Beach. The shrine
// began in 1971 to 1972 (its 97 ft belfry was opened on 27 August 1972) and a bigger church was consecrated on
// 15 August 1985; the present church, a white Gothic Revival shrine with twin spires and a blue dome, was blessed on
// 8 December 2021, and the shrine was raised to a minor basilica on 21 September 2026. The new church stands on a
// raised floor reached by a broad flight of steps from Beach Road: a twin-towered east front with tall stained-glass
// panels on the towers, a pedimented round-arched portal between them, belfry stages with angel figures at their
// corners, grey octagonal spires with red crosses, and the blue ribbed dome over the sanctuary at the west end. A tall
// gilded flag mast stands before it.
//
// MAPPED (read from the record at build time; self suppression of both outlines):
//  - the basilica on w355724162 (58 by 19 m, measured roof 16.1 m): its axis and corners come from the outline; the
//    front is its east edge (the steps face Beach Road and the sea), the dome its west end;
//  - the earlier church on w682756109 ("Annai Velankanni Church", measured 5.5 m) across Beach Road, as a low white hall.
// ILLUSTRATED: the tower and spire heights (crosses at about 35 m, scaled from a photograph of 18 September 2026 against
// the people on the steps), the raised floor (4.2 m) and steps, the windows, buttresses and roof, the dome size (from the
// satellite view), the flag mast's place and height, the old church's front and roof. The 1972 belfry is not modelled:
// no current photograph shows it.
// Sources: annaivailankannibasilicachennai.com (blessing of the new church with twin spires and blue dome on 8 December
// 2021, basilica on 21 September 2026), via search summaries; GCatholic church 6808 (built 1972, dedicated 15 August 1985,
// diocesan shrine 2005, basilica 2026); rcchurches.blogspot.com (97 ft belfry, 1972; 1985 church); Wikimedia Commons
// "Besant Nagar Basilica.jpg" (18 September 2026); Esri World Imagery, March 2026 (roof plan and the ribbed dome).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, type V2 } from './_towers';
import { clean, gridAngle, rotPts, lathe } from './_heritage';
import { Tris, statue } from './_saracenic';
import { gable, pitch, lancet, lancets, oct, pin, spire8, rose } from './_gothic';
import { Inst, ribDome, urn } from './_classical';

const ID_NEW = 'w355724162', ID_OLD = 'w682756109';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const W: MatName = 'white', TR: MatName = 'offwhite', GL: MatName = 'windowLit', SP: MatName = 'concrete', RED: MatName = 'roofRed';
  let notes = '';

  // ================================================================ the basilica (built in its own axis frame)
  const nb = kit.feature(lm, ID_NEW);
  if (nb?.ring && nb.ring.length >= 4) {
    const ring = clean(nb.ring);
    const th = gridAngle([ring]);
    const R = rotPts(ring, th);
    const us = R.map((p) => p[0]), vs = R.map((p) => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs), vc = (v0 + v1) / 2;
    const P = new Parts(kit), T = new Tris(), I = new Inst(kit);
    const inner = new THREE.Group();
    inner.name = 'basilica';
    inner.rotation.y = -th;
    // the front is the end nearer the site's east (model -x): the end with the smaller u when the frame's +u runs west
    const frontAtMin = Math.cos(th) > 0;
    const uF = frontAtMin ? u0 : u1, dir = frontAtMin ? 1 : -1;   // dir: from the front inwards
    const fF = frontAtMin ? 'x-' : 'x+';
    const at = (d: number) => uF + dir * d;     // a distance d from the front along the axis

    const FL = 4.2, EAVE = 15.4, RIDGE = 19.0, TW = 5.6;   // raised floor, eaves, ridge, tower width
    const L = u1 - u0, hw = (v1 - v0) / 2;
    const ua = Math.min(at(0), at(L)), ub = Math.max(at(0), at(L));
    // podium (the raised lower floor) and the body
    P.box('stone', ua - 0.3, -1.5, v0 - 0.3, ub + 0.3, 0.6, v1 + 0.3);
    P.box(TR, ua, 0.6, v0, ub, FL, v1);
    P.box(W, Math.min(at(TW), at(L - 13)), FL, v0 + 0.4, Math.max(at(TW), at(L - 13)), EAVE, v1 - 0.4);
    P.box(TR, ua - 0.15, FL - 0.35, v0 - 0.15, ub + 0.15, FL, v1 + 0.15);
    P.box(TR, Math.min(at(TW), at(L - 13)), EAVE - 0.5, v0 + 0.15, Math.max(at(TW), at(L - 13)), EAVE, v1 - 0.15);
    // the lower floor's openings: arched doors along both sides
    for (let k = 0; k < 7; k++) {
      const u = at(5 + k * ((L - 10) / 6));
      for (const [f, v] of [['z-', v0], ['z+', v1]] as const) lancet(P, 'darkGlass', f, v, u, 0.9, 1.4, 2.6, { point: 1, frame: W, fw: 0.15 });
    }
    // the nave: buttresses with pinnacles and tall pointed windows between them, both sides
    const nBays = 6, bay0 = TW + 1.0, bayL = (L - 13 - bay0) / nBays;
    for (let i = 0; i <= nBays; i++) {
      const u = at(bay0 + i * bayL);
      for (const s of [-1, 1]) {
        const v = s < 0 ? v0 + 0.4 : v1 - 0.4;
        P.box(W, u - 0.4, FL, Math.min(v, v + s * 0.9), u + 0.4, EAVE - 0.2, Math.max(v, v + s * 0.9));
        pin(P, W, u, v + s * 0.45, 0.32, EAVE - 0.2, EAVE + 1.0, 1.6);
      }
    }
    for (let i = 0; i < nBays; i++) {
      const u = at(bay0 + (i + 0.5) * bayL);
      lancet(P, GL, 'z-', v0 + 0.4, u, FL + 2.0, 1.7, 7.6, { point: 1.5, frame: TR, fw: 0.2 });
      lancet(P, GL, 'z+', v1 - 0.4, u, FL + 2.0, 1.7, 7.6, { point: 1.5, frame: TR, fw: 0.2 });
    }
    // the roof: a pitched roof over the nave, the ridge along the axis
    pitch(T, 'offwhite', Math.min(at(TW), at(L - 13)), v0 + 0.1, Math.max(at(TW), at(L - 13)), v1 - 0.1, EAVE, RIDGE, 'x');
    // the sanctuary block and the blue ribbed dome at the west end
    {
      const s0 = at(L - 13), s1 = at(L), sm = (s0 + s1) / 2;
      P.box(W, Math.min(s0, s1), FL, v0 + 0.4, Math.max(s0, s1), EAVE, v1 - 0.4);
      P.box(TR, Math.min(s0, s1), EAVE - 0.5, v0 + 0.15, Math.max(s0, s1), EAVE, v1 - 0.15);
      P.box(TR, Math.min(s0, s1), EAVE, v0 + 0.4, Math.max(s0, s1), EAVE + 0.1, v1 - 0.4);
      const rd = Math.min(6.4, hw - 0.6), yd = EAVE + 0.1;
      P.add(W, flat(new THREE.CylinderGeometry(rd, rd + 0.2, 3.0, 16, 1, true).translate(sm, yd + 1.5, vc)));   // drum
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        P.add(GL, new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.45, 0), new THREE.Vector2(0.45, 0), new THREE.Vector2(0.45, 1.5), new THREE.Vector2(0, 2.0), new THREE.Vector2(-0.45, 1.5)]), 1)
          .rotateY(a).translate(sm + Math.sin(a) * (rd + 0.05), yd + 0.6, vc + Math.cos(a) * (rd + 0.05)));
      }
      P.add(TR, flat(new THREE.CylinderGeometry(rd + 0.45, rd + 0.45, 0.35, 16, 1, false).translate(sm, yd + 3.15, vc)));
      ribDome(P, 'paintBlue', W, sm, yd + 3.3, vc, [[rd, 0], [rd * 0.95, rd * 0.32], [rd * 0.8, rd * 0.6], [rd * 0.55, rd * 0.82], [rd * 0.22, rd * 0.95], [0.6, rd * 0.98]], 16, 16, 0.2);
      const yl = yd + 3.3 + rd * 0.98;
      P.add(W, flat(new THREE.CylinderGeometry(0.8, 0.8, 1.4, 8, 1, false).translate(sm, yl + 0.7, vc)));
      P.add('paintBlue', lathe([[1.0, 0], [0.7, 0.6], [0.001, 1.1]], 8).translate(sm, yl + 1.4, vc));
      P.box(RED, sm - 0.08, yl + 2.4, vc - 0.08, sm + 0.08, yl + 4.0, vc + 0.08);
      P.box(RED, sm - 0.08, yl + 3.35, vc - 0.5, sm + 0.08, yl + 3.5, vc + 0.5);
    }

    // ---------------------------------------------------------------- the twin-towered east front
    const fu = at(0), ftw = TW, towerTop = 24.4, spireTop = 33.2;
    // the screen wall between the towers, the portal under a pediment and a rose over it
    P.box(W, Math.min(fu, at(ftw)), FL, v0 + ftw - 0.3, Math.max(fu, at(ftw)), EAVE + 2.6, v1 - ftw + 0.3);
    P.box(TR, Math.min(fu, at(ftw)) - 0.2, EAVE + 2.4, v0 + ftw - 0.4, Math.max(fu, at(ftw)) + 0.2, EAVE + 2.75, v1 - ftw + 0.4);
    lancet(P, 'brick', fF, fu, vc, FL, 4.2, 7.4, { point: 1, frame: TR, fw: 0.45 });
    for (const dv of [-2.7, 2.7]) {
      // the columns either side of the portal
      P.add(W, new THREE.CylinderGeometry(0.32, 0.36, 8.0, 10).translate(fu - dir * 0.5, FL + 4.0, vc + dv));
      P.add(TR, new THREE.BoxGeometry(0.9, 0.35, 0.9).translate(fu - dir * 0.5, FL + 8.15, vc + dv));
    }
    const pAp = gable(P, W, fF, fu - dir * 0.75, vc - 3.3, vc + 3.3, FL + 8.3, FL + 10.4, 0.8, { cop: TR, copW: 1.1, copH: 0.35 });
    statue(P, pAp[0], pAp[2], pAp[1], frontAtMin ? -Math.PI / 2 - th : Math.PI / 2 - th, { base: 0.4, die: 0.4, fig: 1.8, stone: 'white', body: 'white' });
    rose(P, fF, fu, vc, EAVE - 0.6, 1.25, { glass: GL, frame: TR, spokes: 8 });
    // the towers
    for (const s of [-1, 1]) {
      const v = s < 0 ? v0 + ftw / 2 : v1 - ftw / 2, uc = at(ftw / 2);
      P.box(W, uc - ftw / 2, FL, v - ftw / 2, uc + ftw / 2, towerTop - 4.4, v + ftw / 2);
      P.box(TR, uc - ftw / 2 - 0.2, towerTop - 4.9, v - ftw / 2 - 0.2, uc + ftw / 2 + 0.2, towerTop - 4.4, v + ftw / 2 + 0.2);
      P.box(TR, uc - ftw / 2 - 0.12, FL + 0.0, v - ftw / 2 - 0.12, uc + ftw / 2 + 0.12, FL + 0.5, v + ftw / 2 + 0.12);
      // the tall stained-glass panel on the front face of each tower, and smaller ones on the outer faces
      lancet(P, 'paintBlue', fF, fu, v, FL + 1.6, 2.6, 12.2, { point: 1, frame: TR, fw: 0.3 });
      lancet(P, GL, fF, fu, v, FL + 4.0, 1.5, 8.2, { point: 1, out: 0.12 });
      lancet(P, GL, s < 0 ? 'z-' : 'z+', s < 0 ? v0 : v1, uc, FL + 3.0, 1.4, 6.0, { point: 1, frame: TR, fw: 0.2 });
      // the belfry stage: an octagon with a pair of arched openings on the cardinal faces and angels at the corners
      const yb0 = towerTop - 4.4;
      P.add(W, oct(ftw * 0.5, yb0, towerTop, uc, v, false));
      lancets(P, 'darkGlass', fF, uc - dir * ftw * 0.462, v, yb0 + 1.0, 0.55, 2.0, 2, 1.0, { point: 1 });
      lancets(P, 'darkGlass', s < 0 ? 'z-' : 'z+', v + s * ftw * 0.462, uc, yb0 + 1.0, 0.55, 2.0, 2, 1.0, { point: 1 });
      P.add(TR, oct(ftw * 0.5 + 0.18, towerTop - 0.3, towerTop, uc, v, false));
      for (const [du, dv] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        statue(P, uc + du * (ftw / 2 - 0.35), v + dv * (ftw / 2 - 0.35), yb0 - 0.1, 0, { base: 0.25, die: 0.15, fig: 1.5, stone: 'white', body: 'white' });
      }
      // the grey octagonal spire with gablets and the red cross
      spire8(P, SP, uc, v, towerTop, towerTop + 1.4, spireTop, ftw * 0.42, { gh: 1.4, trim: TR, bands: [towerTop + 4.2] });
      P.box(RED, uc - 0.1, spireTop - 0.1, v - 0.1, uc + 0.1, spireTop + 1.9, v + 0.1);
      P.box(RED, uc - 0.1, spireTop + 1.0, v - 0.65, uc + 0.1, spireTop + 1.2, v + 0.65);
    }
    // the broad flight of steps down to the forecourt, with railings and statues on pedestals at its sides
    {
      const n = 18, run = 0.36, w = (v1 - v0) - 2 * ftw + 1.4;
      for (let i = 0; i < n; i++) {
        const uA = fu - dir * i * run, uB = fu - dir * (i + 1) * run;
        P.box('stone', Math.min(uA, uB), -1.5, vc - w / 2, Math.max(uA, uB), FL - (i + 1) * (FL / n), vc + w / 2);
      }
      for (const s of [-1, 1]) {
        const vv = vc + s * (w / 2 + 0.2), ue = fu - dir * n * run;
        const g = new THREE.BoxGeometry(Math.hypot(n * run, FL), 0.08, 0.08);
        g.rotateZ(dir * Math.atan2(FL, n * run)).translate((fu + ue) / 2, FL / 2 + 1.0, vv);
        P.add('darkSteel', g);
        P.box(TR, ue - 0.5, -1.5, vv - 0.5, ue + 0.5, 1.3, vv + 0.5);
        statue(P, ue, vv, 1.3, frontAtMin ? -Math.PI / 2 - th : Math.PI / 2 - th, { base: 0.4, die: 0.3, fig: 1.7, stone: 'white', body: 'white' });
      }
    }
    // the gilded flag mast before the front (north side), with its platform ring and cross
    {
      const mu = fu - dir * 11, mv = v1 + 4.5, H = 24;
      P.add('stone', new THREE.BoxGeometry(2.2, 2.5, 2.2).translate(mu, -0.25, mv));
      P.add('stone', new THREE.BoxGeometry(1.4, 1.0, 1.4).translate(mu, 1.5, mv));
      P.add('gold', new THREE.CylinderGeometry(0.2, 0.34, H - 2, 10).translate(mu, 2 + (H - 2) / 2, mv));
      for (let k = 0; k < 9; k++) P.add('bronze', new THREE.CylinderGeometry(0.38, 0.38, 0.18, 10).translate(mu, 3.5 + k * 2.1, mv));
      P.add('darkSteel', new THREE.CylinderGeometry(1.1, 1.1, 0.25, 12).translate(mu, H * 0.66, mv));
      P.add('darkSteel', new THREE.CylinderGeometry(1.1, 1.1, 0.8, 12, 1, true).translate(mu, H * 0.66 + 0.5, mv));
      P.box('gold', mu - 0.07, H, mv - 0.07, mu + 0.07, H + 1.5, mv + 0.07);
      P.box('gold', mu - 0.07, H + 0.9, mv - 0.45, mu + 0.07, H + 1.03, mv + 0.45);
    }
    // night: lamp posts at the foot of the steps
    for (const s of [-1, 1]) {
      const lu = fu - dir * 8.5, lv = vc + s * 7.5;
      P.add('darkSteel', new THREE.CylinderGeometry(0.07, 0.09, 4.4, 6).translate(lu, 2.2, lv));
      P.add('lamp', new THREE.SphereGeometry(0.28, 8, 6).translate(lu, 4.5, lv));
    }
    urn(I, at(0.5), EAVE + 2.75, vc, 0.9, kit.lit('white', 0.5));

    T.flush(P);
    const meshes = P.build(inner);
    I.build(inner);
    for (const [name, k] of [[W, 0.55], [TR, 0.45], [SP, 0.4], ['paintBlue', 0.35]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);
    group.add(inner);
    notes += `The basilica on the outline w355724162 (${L.toFixed(0)} by ${(v1 - v0).toFixed(0)} m): twin-towered east front with grey spires and red crosses at about 35 m, `
      + 'the raised floor and steps, and the blue ribbed dome at the west end. ';
  }

  // ================================================================ the earlier church across Beach Road
  const old = kit.feature(lm, ID_OLD);
  if (old?.ring && old.ring.length >= 4) {
    const P = new Parts(kit), T = new Tris();
    const ring = clean(old.ring);
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), zc = (z0 + z1) / 2;
    const H = Math.max(5.0, old.bh ?? 5.5);
    // a white hall on the mapped outline (as a prism), its west front onto Beach Road with a gable, cross and door
    const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
    const body = new THREE.ExtrudeGeometry(shape, { depth: H + 1.5, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, -1.5, 0);
    P.add(W, flat(body));
    // the roof: a low pitched roof in blue sheets over the main hall, red-oxide terraces elsewhere
    pitch(T, 'roofBlue', x0 + 2, zc - 7, x1 - 2, zc + 7, H, H + 2.2, 'x', { ends: true, endMat: W });
    // the west front: the gable with the cross over the door (the side facing the road and the basilica)
    const xf = x1;   // +x is west in this site's frame
    const ap = gable(P, W, 'x+', xf + 0.1, zc - 6, zc + 6, H, H + 4.2, 0.6, { cop: TR, copW: 0.8, copH: 0.3 });
    P.box(RED, ap[0] - 0.08, ap[1], ap[2] - 0.08, ap[0] + 0.08, ap[1] + 2.0, ap[2] + 0.08);
    P.box(RED, ap[0] - 0.08, ap[1] + 1.2, ap[2] - 0.55, ap[0] + 0.08, ap[1] + 1.35, ap[2] + 0.55);
    lancet(P, 'brick', 'x+', xf + 0.1, zc, 0.2, 2.6, 3.6, { point: 1.3, frame: TR, fw: 0.25 });
    for (const dz of [-4.2, 4.2]) lancet(P, GL, 'x+', xf + 0.1, zc + dz, 1.4, 1.2, 2.6, { point: 1.3, frame: TR, fw: 0.18 });
    T.flush(P);
    const meshes = P.build(group);
    if (meshes[W]) meshes[W].material = kit.lit(W, 0.45);
    notes += 'The earlier church on w682756109 is a low white hall with its gabled front to Beach Road. ';
  }

  void ([] as V2[]);
  return { group, notes: notes + 'Heights, the steps, the dome size and the flag mast are illustrated from a September 2026 photograph and the satellite view.' };
}
