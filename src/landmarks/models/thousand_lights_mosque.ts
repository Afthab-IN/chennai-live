// Thousand Lights Mosque (Aayiram Vilakku Masjid), Anna Salai at Peters Road, the Shia mosque and assembly hall on
// land given by Nawab Wallajah, whose old hall was lit with a thousand oil lamps for Muharram. The Abbasi Ashurkhana was
// built by Nawab Umdat ul-Umara in 1810; the domed mosque of today, with its five domes and two minarets, was added
// in the twentieth century (sources give 1981). The mosque is a white two-storey prayer hall behind the compound wall on
// Anna Salai: one large bulbous dome over the middle and four smaller domes at the corners, a crenellated parapet with
// a green band of calligraphy below it, and two slender minarets with balconies at its east corners (sources give
// their height as about 64 ft).
//
// MAPPED (read from the record at build time; "inside" suppression, so every building the tiles drop is built here):
//  - the domed mosque on w217662071 (16 by 17.5 m, measured roof 8.2 m): the dome layout (one large dome and four
//    small ones on the diagonals, 8.8 m apart) and the two minarets at its east corners follow the satellite view;
//  - the Ashurkhana hall with its rounded end at the Anna Salai corner on w217662070 (measured 12.3 m);
//  - every other mapped building and satellite footprint inside the site as a plain block at its measured height.
// ILLUSTRATED: the dome and minaret heights (central dome top 16 m, minarets 20 m), the window rows, the green band,
// the crenellations, the compound wall along Anna Salai and the place of its arched gate with the name board (the board
// reads ABBASI ASHURKHANA and THOUSAND LIGHTS MOSQUE in a 2017 photograph; its position on the wall is a guess).
// The 2017 photographs show the central dome painted green; the satellite view of March 2026 shows all five domes cream
// white, which is what is modelled.
// Sources: Wikipedia "Thousand Lights Mosque" (1810, five domes, two minarets); chennai.org.uk and
// theislamicheritage.com (1981 mosque, two tall minarets and five domes, minarets about 64 ft); Wikimedia Commons
// photographs (2011 from Anna Salai, 2017 mosque and Ashurkhana); Alamy photograph of 19 July 2016 (elevated view of the
// five domes and two minarets); Esri World Imagery, March 2026 (roof plan and dome colours).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature, MatName } from '../kit';
import { Parts, area, rng, type V2 } from './_towers';
import { type Plan, band, clean, edgesOf, gridAngle, lathe, openings, parapet, roof, rotPts, walls } from './_heritage';
import { plainBlock, centroid } from './_saracenic';
import { covered } from './_dravidian';
import { Inst, merlons, minaretStack, rot2, tm } from './_classical';

const ID_MOSQUE = 'w217662071', ID_HALL = 'w217662070';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit), I = new Inst(kit);
  const rand = rng(1810);
  const WALL: MatName = 'white', TR: MatName = 'offwhite', GREEN: MatName = 'paintGreen';
  const litW = kit.lit('white', 0.55);
  const done = new Set<string>();

  // ---------------------------------------------------------------- the domed mosque
  const mosque = kit.feature(lm, ID_MOSQUE);
  if (mosque?.ring && mosque.ring.length >= 4) {
    done.add(ID_MOSQUE);
    const r = clean(mosque.ring);
    const th = gridAngle([r]);
    const c = centroid(r);
    // the footprint in its own frame (turned by th about the centroid): half sizes
    const loc = rotPts(r.map(([x, z]) => [x - c[0], z - c[1]] as V2), th);
    const hx = (Math.max(...loc.map((p) => p[0])) - Math.min(...loc.map((p) => p[0]))) / 2;
    const hz = (Math.max(...loc.map((p) => p[1])) - Math.min(...loc.map((p) => p[1]))) / 2;
    const at = (u: number, v: number): V2 => { const q = rot2([u, v], -th); return [c[0] + q[0], c[1] + q[1]]; };
    const H = mosque.bh ?? 8.2, PAR = H + 1.0;
    const plan: Plan = { outer: r, holes: [] };
    walls(P, 'stone', plan, -1.5, 0.6);
    walls(P, WALL, plan, 0.6, H);
    band(P, TR, plan, H - 0.45, H, 0.32);
    band(P, GREEN, plan, 3.9, 4.6, 0.06);                       // the green band of calligraphy between the floors
    band(P, TR, plan, 0.4, 0.75, 0.12);
    parapet(P, WALL, TR, plan, H, 0.6, 0.35);
    roof(P, 'darkConcrete', plan, H + 0.05, 0.3);
    const es = edgesOf(r);
    openings(P, rand, es, { y: 1.1, h: 2.1, w: 1.2, bay: 3.0, point: 0, lit: 0.45, dark: 'brick', frame: TR, fw: 0.15 });
    openings(P, rand, es, { y: 5.0, h: 2.3, w: 1.3, bay: 3.0, point: 1.15, seg: 4, lit: 0.5, frame: TR, fw: 0.18 });
    // crenellated cresting along the parapet
    for (let i = 0; i < r.length; i++) merlons(I, r[i], r[(i + 1) % r.length], PAR, 0.55, 0.9, litW, 0.5, 0.3);
    // the five domes: the large one in the middle, four small ones on the diagonals
    const domeAt = (u: number, v: number, rd: number, drum: number, rise: number, fin: number) => {
      const [x, z] = at(u, v);
      P.add(WALL, new THREE.CylinderGeometry(rd * 0.96, rd, drum, 16, 1, true).translate(x, H + drum / 2, z));
      P.add(TR, new THREE.CylinderGeometry(rd + 0.15, rd + 0.15, 0.22, 16, 1, false).translate(x, H + drum, z));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        P.add('darkGlass', new THREE.PlaneGeometry(rd * 0.28, drum * 0.55).rotateY(a).translate(x + Math.sin(a) * (rd * 0.98 + 0.02), H + drum * 0.5, z + Math.cos(a) * (rd * 0.98 + 0.02)));
      }
      const prof: [number, number][] = [[rd * 0.98, 0], [rd * 1.1, rise * 0.18], [rd * 1.08, rise * 0.38], [rd * 0.88, rise * 0.6], [rd * 0.55, rise * 0.8], [rd * 0.2, rise * 0.94], [0.001, rise]];
      P.add(WALL, lathe(prof, 16).translate(x, H + drum + 0.2, z));
      const y = H + drum + 0.2 + rise;
      P.add('gold', lathe([[0.05, 0], [0.22, fin * 0.25], [0.25, fin * 0.42], [0.1, fin * 0.6], [0.16, fin * 0.72], [0.02, fin]], 6).translate(x, y - 0.05, z));
      return y + fin;
    };
    const d = 4.4;
    const top = domeAt(0, 0, 4.0, 1.4, 5.2, 1.3);
    for (const su of [-1, 1]) for (const sv of [-1, 1]) domeAt(su * d, sv * d, 2.35, 1.0, 3.1, 0.8);
    // the two minarets at the east corners (the corners furthest along the model's +x)
    const corners = [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([u, v]) => ({ u, v, p: at(u, v) }));
    corners.sort((a, b) => b.p[0] - a.p[0]);
    let minTop = 0;
    for (const k of corners.slice(0, 2)) {
      const [x, z] = at(k.u + Math.sign(k.u) * 0.5, k.v + Math.sign(k.v) * 0.5);
      P.add('stone', new THREE.CylinderGeometry(1.5, 1.6, 2.1, 8).translate(x, -0.45, z));
      minTop = minaretStack(P, x, z, 0.6, [{ h: H + 0.4 - 0.6, r: 1.25 }, { h: 4.4, r: 1.1 }, { h: 3.0, r: 0.95 }], {
        body: WALL, trim: TR, sides: 8, balcony: 0.42, dome: WALL, domeR: 0.85, domeH: 1.4, drum: 1.3, finial: 'gold', finialH: 0.8, bands: GREEN,
      });
    }
    void top; void minTop;
  }

  // ---------------------------------------------------------------- the Ashurkhana hall with its rounded end
  const hall = kit.feature(lm, ID_HALL);
  if (hall?.ring && hall.ring.length >= 4) {
    done.add(ID_HALL);
    const r = clean(hall.ring, 0.3);
    const H = hall.bh ?? 12.3;
    const plan: Plan = { outer: r, holes: [] };
    walls(P, 'stone', plan, -1.5, 0.6);
    walls(P, WALL, plan, 0.6, H);
    band(P, TR, plan, H - 0.5, H, 0.32);
    band(P, GREEN, plan, 5.6, 6.3, 0.06);
    band(P, TR, plan, 0.4, 0.75, 0.12);
    parapet(P, WALL, TR, plan, H, 0.7, 0.35);
    roof(P, 'concrete', plan, H + 0.05, 0.3);
    const es = edgesOf(r);
    openings(P, rand, es, { y: 1.4, h: 2.6, w: 1.4, bay: 3.4, point: 0, lit: 0.4, dark: 'brick', frame: TR, fw: 0.15, minLen: 2.2 });
    openings(P, rand, es, { y: 6.8, h: 3.4, w: 1.5, bay: 3.4, point: 1.15, seg: 4, lit: 0.5, frame: TR, fw: 0.2, minLen: 2.2 });
    for (let i = 0; i < r.length; i++) merlons(I, r[i], r[(i + 1) % r.length], H + 0.9, 0.6, 1.0, litW, 0.55, 0.3);
  }

  // ---------------------------------------------------------------- every other covered building and footprint
  for (const f of covered(kit, lm)) {
    if (done.has(f.id) || !f.ring) continue;
    const r = clean(f.ring, 0.3);
    if (r.length < 3 || Math.abs(area(r)) < 6) continue;
    const h = f.bh ?? 6;
    const big = Math.abs(area(r)) > 200;
    plainBlock(P, rand, r, { h, wall: big ? 'offwhite' : 'white', trim: TR, roof: big ? 'roofRed' : 'concrete', storeys: Math.max(1, Math.round((h - 0.6) / 3.2)), par: 0.8, win: 1.2, lit: 0.35 });
    done.add(f.id);
  }

  // ---------------------------------------------------------------- the compound wall on Anna Salai with the gate
  {
    const ring = kit.ringLocal(lm);
    // the long straight side of the site ring that faces Anna Salai (north-west, -x and -z in the model frame)
    let best = -1, bi = 0;
    const es = edgesOf(clean(ring, 0.3));
    es.forEach((e, i) => { if (e.n[0] < -0.2 && e.n[1] < -0.2 && e.len > best) { best = e.len; bi = i; } });
    if (best > 20) {
      const a = es[bi].a, b = es[bi].b, L = best;
      const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      // the gate stands in the wall in front of the domed mosque (its place on the wall is illustrated)
      const mc = mosque?.ring ? centroid(mosque.ring) : ([a[0] + t[0] * L * 0.5, a[1] + t[1] * L * 0.5] as V2);
      const gateS = Math.min(L - 6, Math.max(6, (mc[0] - a[0]) * t[0] + (mc[1] - a[1]) * t[1])), gw = 4.2, wh = 3.3;
      const seg = (s0: number, s1: number) => {
        const p0: V2 = [a[0] + t[0] * s0, a[1] + t[1] * s0], p1: V2 = [a[0] + t[0] * s1, a[1] + t[1] * s1];
        const len = s1 - s0, rot = -Math.atan2(t[1], t[0]);
        P.add(WALL, new THREE.BoxGeometry(len, wh + 1.5, 0.35).rotateY(rot).translate((p0[0] + p1[0]) / 2, (wh - 1.5) / 2, (p0[1] + p1[1]) / 2));
        P.add(TR, new THREE.BoxGeometry(len, 0.18, 0.5).rotateY(rot).translate((p0[0] + p1[0]) / 2, wh + 0.09, (p0[1] + p1[1]) / 2));
        merlons(I, p0, p1, wh + 0.18, 0.45, 1.1, litW, 0.5, 0.25);
      };
      seg(2, gateS - gw / 2);
      seg(gateS + gw / 2, L - 2);
      // the gate: two piers and an arch carrying the name board
      const g: V2 = [a[0] + t[0] * gateS, a[1] + t[1] * gateS], rot = -Math.atan2(t[1], t[0]);
      for (const s of [-1, 1]) {
        const px = g[0] + t[0] * s * (gw / 2 + 0.4), pz = g[1] + t[1] * s * (gw / 2 + 0.4);
        P.add(WALL, new THREE.BoxGeometry(0.8, 6.8, 0.8).rotateY(rot).translate(px, 1.9, pz));
        P.add(TR, new THREE.BoxGeometry(1.0, 0.3, 1.0).rotateY(rot).translate(px, 5.45, pz));
        I.add('gateFinial', () => lathe([[0.35, 0], [0.42, 0.3], [0.25, 0.7], [0.04, 1.2]], 8), litW, tm(px, 5.6, pz));
      }
      const archG = new THREE.TorusGeometry(gw / 2 + 0.2, 0.32, 4, 12, Math.PI).scale(1, 0.9, 1).rotateY(rot).translate(g[0], 4.3, g[1]);
      P.add(GREEN, archG);
      const n: V2 = es[bi].n;   // the outer side of the wall (towards the road)
      const outward = 1;
      for (const [txt, off] of [['ABBASI ASHURKHANA', -0.95], ['THOUSAND LIGHTS MOSQUE', 0.95]] as [string, number][]) {
        const sign = kit.textPanel(txt, { height: 0.42, color: '#ffffff', bg: '#1d6b3a', glow: 0.7, weight: 'bold' });
        sign.rotation.y = Math.atan2(n[0] * outward, n[1] * outward);
        sign.position.set(g[0] + t[0] * off + n[0] * outward * 0.36, 5.05, g[1] + t[1] * off + n[1] * outward * 0.36);
        sign.scale.setScalar(Math.min(1, 2.0 / (sign.geometry as THREE.PlaneGeometry).parameters.width));
        group.add(sign);
      }
      // lamps on the gate piers
      for (const s of [-1, 1]) {
        const px = g[0] + t[0] * s * (gw / 2 + 0.4) + n[0] * outward * 0.5, pz = g[1] + t[1] * s * (gw / 2 + 0.4) + n[1] * outward * 0.5;
        P.box('lamp', px - 0.15, 3.5, pz - 0.15, px + 0.15, 3.9, pz + 0.15);
      }
    }
  }

  const meshes = P.build(group);
  I.build(group);
  for (const [name, k] of [[WALL, 0.55], [TR, 0.45], [GREEN, 0.4]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);
  const n = covered(kit, lm).length;
  void (null as unknown as LocalFeature);
  return {
    group,
    notes: `Inside suppression: the domed mosque (w217662071, five domes and two minarets, cream white as in the March 2026 `
      + `satellite view) and the Ashurkhana hall (w217662070) are modelled on their footprints at their measured heights, and the `
      + `other ${Math.max(0, n - 2)} covered buildings and footprints as plain blocks. Dome and minaret heights (about 16 m and 20 m), `
      + 'the compound wall and the gate with its name board are illustrated.',
  };
}
