// CSIR Central Leather Research Institute (CLRI), Adyar: the national leather laboratory on Sardar Patel Road, its
// foundation stone laid on 24 April 1948 and its main building opened on 15 January 1953 by T. T. Krishnamachari. A
// wooded campus of about 75 acres between IIT Madras and the Guindy campus of Anna University.
//
// MAPPED (read from the record at build time): the site w211900030 (no terrain grid, so every part stands on the terrain
// heights its features carry); the main building r5298533 round its court (8.7 m in the 2.5D); every other OSM building
// and satellite footprint whose centre lies in the site (157 of them: the laboratory blocks, the staff quarters in the
// north-east, the hostels and the Kendriya Vidyalaya buildings), each at its measured height (Google 2.5D, 2023).
// TRACED (Esri World Imagery, as compass offsets from the main building's centroid): the hall under a tall hipped light
// grey roof standing in the main building's court; the round lawn with its fountain in front of the main building and
// the drive round it; the main gate on Sardar Patel Road where the mapped drive w1253124241 meets the outline.
// ILLUSTRATED: the main building's storeys, arcades and dark tiled roofs (dark roofs are what the imagery shows), the
// white gabled pavilions on its south front, the colours of the plain blocks, the gate's form and its board (CSIR
// boards carry the name in English and Tamil; the lettering is not read from a photograph), and the trees, scattered
// over the open ground the imagery shows as woodland.
// Facts: clri.org "About us" (1948, 1953, T. T. Krishnamachari, the Knowledge Resource Centre, the guest house and staff
// quarters); CLRI on X, 24 May 2024 (staff quarters Type II Block IV renovated). Sources: OSM; Esri World Imagery;
// Google Open Buildings 2.5D Temporal (2023).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { type V2, centreOf, colSite, finish, flagpole, gateAt, oldBlock, plantTrees, restBlocks, ringEdges, wallAround, yawOf, at } from './_citycol';
import { hipRect } from './_colleges';
import { axes } from './_campus';

const ID = { MAIN: 'r5298533' };
/** traced [east, north] offsets from the main building's centroid */
const HALL: [number, number] = [-18, 16];
const LAWN: [number, number] = [0.6, -51];
const GATE: [number, number] = [46, -132];

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const S = colSite(kit0, lm, 1948);
  const M = S.M, F = S.F;
  const main = S.ringOf(ID.MAIN);
  const gaps: [V2, number][] = [];
  if (main) {
    S.done.add(ID.MAIN);
    const f = S.feat(ID.MAIN)!, c = centreOf(main), h = S.hOf(f, 8.7);
    const res = oldBlock(S.C, main, { wall: 'cream@0.4', trim: 'white@0.4', floors: 2, top: h + 1.2, roof: 'hip', tile: 'darkConcrete', pitch: 0.38, over: 0.9,
      holes: f.holes ?? [], win: 'tall', bay: 3.2, lit: 0.3, verandah: (_e, court) => court });
    // the hall in the court under its tall hipped light grey roof, a low annexe on its west side
    const hc = F.off(c, HALL[0], HALL[1]);
    const hall = F.en(hc, [[-8, -15], [8, -15], [8, 15], [-8, 15]]);
    const hy = res.y0;
    M.G.walls('offwhite', hall, hy - 1.5, hy + 7.5);
    for (const e of ringEdges(hall, 3)) for (let u = 2; u < e.len - 1; u += 3) M.wallQuad(u % 2 ? 'darkGlass' : 'darkGlass', e, u - 0.6, u + 0.6, hy + 2.5, hy + 6.5, 0.05);
    const A = axes(hall);
    hipRect(M, A, [A.u0, A.u1, A.v0, A.v1], hy + 7.5, { mat: 'steel', over: 0.8, pitch: 0.9, fascia: 'white', soffit: null });
    const an = F.en(F.off(hc, -13, 2), [[-4.5, -10], [4.5, -10], [4.5, 10], [-4.5, 10]]);
    M.G.walls('offwhite', an, hy - 1.5, hy + 5.2);
    const A2 = axes(an);
    hipRect(M, A2, [A2.u0, A2.u1, A2.v0, A2.v1], hy + 5.2, { mat: 'steel', over: 0.5, pitch: 0.4, fascia: 'white', soffit: null });
    // the south front: a porch on the axis and two white gabled pavilions either side of it
    const south = ringEdges(main, 10).filter((e) => e.n[0] * F.north[0] + e.n[1] * F.north[1] < -0.8).sort((a, b) => b.len - a.len)[0];
    if (south) {
      const mid = (() => { const u = (c[0] - south.a[0]) * south.t[0] + (c[1] - south.a[1]) * south.t[1]; return Math.max(8, Math.min(south.len - 8, u)); })();
      M.wallBox('cream', south, mid - 5, mid + 5, res.y0 - 1, res.y0 + 4.6, 6);
      M.wallBox('white', south, mid - 5.3, mid + 5.3, res.y0 + 4.6, res.y0 + 5.2, 6.3);
      for (const d of [-4.2, -1.4, 1.4, 4.2]) { const p = at(south, mid + d, 5.6); M.G.post('white', p[0], p[1], res.y0, res.y0 + 4.6, 0.3, 0.3, 8); }
      for (let k = 0; k < 3; k++) M.wallBox('stone', south, mid - 3 - k * 0.3, mid + 3 + k * 0.3, res.y0 - 0.4, res.y0 + 0.45 - k * 0.15, 6.5 + k * 0.45);
      for (const s of [-1, 1]) {
        const u = mid + s * 16;
        if (u < 6 || u > south.len - 6) continue;
        const pc = at(south, u, 3.5), yaw = yawOf(south.n);
        M.G.box('white', pc[0], res.y0 + 2.6, pc[1], 9, 7.4, 7, -yaw);
        const pr = F.en(pc, [[-4.5, -3.5], [4.5, -3.5], [4.5, 3.5], [-4.5, 3.5]]);
        const Ap = axes(pr);
        hipRect(M, Ap, [Ap.u0, Ap.u1, Ap.v0, Ap.v1], res.y0 + 6.3, { mat: 'offwhite', over: 0.4, pitch: 0.6, gable: true, gableMat: 'white', fascia: 'white', soffit: null });
      }
      // the name over the porch
      const lp = at(south, mid, 6.05);
      const m = S.kit.textPanel('CENTRAL LEATHER RESEARCH INSTITUTE', { height: 0.45, color: '#2b4a7a', bg: null, glow: 0.4 });
      const w = (m.geometry as THREE.PlaneGeometry).parameters.width;
      if (w > 9.6) m.scale.setScalar(9.6 / w);
      m.position.set(lp[0] + south.n[0] * 0.32, res.y0 + 4.9, lp[1] + south.n[1] * 0.32);
      m.rotation.y = yawOf(south.n);
      group.add(m);
    }
    // the round lawn in front with its fountain and the flagpole
    const lc = F.off(c, LAWN[0], LAWN[1]), g = M.g(lc[0], lc[1]);
    M.G.post('concrete', lc[0], lc[1], g - 0.3, g + 0.22, 19, 19, 40, true);
    M.G.post('grass', lc[0], lc[1], g - 0.3, g + 0.25, 18.5, 18.5, 40);
    M.G.post('white', lc[0], lc[1], g, g + 0.7, 2.8, 3.0, 16);
    M.G.post('water', lc[0], lc[1], g + 0.7, g + 0.72, 2.6, 2.6, 16);
    M.G.post('white', lc[0], lc[1], g + 0.7, g + 2.0, 0.5, 0.35, 10);
    flagpole(S, F.off(lc, 0, 13), 11);
    const gt = gateAt(S, group, F.off(c, GATE[0], GATE[1]), { name: 'CSIR - CENTRAL LEATHER RESEARCH INSTITUTE', ta: 'மத்திய தோல் ஆராய்ச்சி நிறுவனம்',
      kind: 'arch', span: 9, pier: 'cream', trim: 'white', board: 'paintMaroon', color: '#f6ecd0' });
    if (gt) gaps.push(gt.gap);
  } else S.notes.push('Main building r5298533 not in the record.');

  const n = restBlocks(S, { walls: ['cream', 'offwhite', 'white', 'cream'], trim: 'white', old: 0.3, oldRoof: 'hip', tile: 'darkConcrete', share: 0.3,
    homes: (f) => f.t?.building === 'apartments' || (!!f.ring && centreOf(f.ring)[0] * F.east[0] + centreOf(f.ring)[1] * F.east[1] > 150) });
  wallAround(S, gaps, { mat: 'offwhite', cop: 'concrete' });
  plantTrees(S, 170, { palms: 0.08, r0: 3.5, r1: 7 });
  return finish(S, group, `CLRI: the 1953 main building round its court, with the tall hipped hall in the court, the porch and white `
    + `gabled pavilions on its south front, the round lawn and fountain and the gate on Sardar Patel Road; ${n} other buildings `
    + `(laboratories, staff quarters, hostels, the school) on their mapped footprints at their 2.5D heights, among woodland. The hall, `
    + `lawn and gate are traced from imagery; storeys, the pavilions, colours and the gate's form are illustrated.`);
}
