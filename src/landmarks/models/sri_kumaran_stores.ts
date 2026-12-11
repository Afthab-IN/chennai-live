// Sri Kumaran Stores ("5 Maadi Kumaran"), 61 North Usman Road, T. Nagar: a saree store in Sri Kumaran Tower, an
// orange-tan brick-tiled block with cream window surrounds, a white balustrade and a slim white turret on its
// north-west corner. Not the Sree Kumaran Thanga Maligai jewellers, which trade inside The Chennai Silks.
//
// MAPPED: OSM way w1127416929 (27 x 15.5 m): its 15.5 m west front on Usman Road, south of LKS Gold House (a tile
// building). Faces are found by the compass.
// MEASURED: Google Open Buildings 2.5D 23.5 m (80th percentile); OSM 5 levels. The photographs show a ground floor and
// six floors (about seven levels), which with the balustrade make the 23.5 m.
// ILLUSTRATED (Google Street View, January 2025 and April 2026; a December 2025 photograph): the brick-tiled front and
// sides with cream window surrounds and cornices; the white balustraded parapet with the slim white turret and dark
// spire at the north-west corner; "SRI KUMARAN TOWER" in vertical brown letters on the beige pier at the south end;
// the full-width fascia, olive-gold since late 2025, with white "ஸ்ரீ குமரன் ஸ்டோர்ஸ்" over white script "Sri Kumaran
// Stores" and the round "MAADI KUMARAN" and "5 மாடி" badge; the brass railing (its posters drawn plain) and the
// glass shopfront. The small "Jhillmill" sign is left out.
// Sources: Google Street View (Jan 2025, Apr 2026); Google Maps photograph (Dec 2025); the owner's reply on Google
// (sarees only, no gold); OSM tags.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { at, mass, ringEdges, warm } from './_modern';
import { SCRIPT, Shop, face, fromLeft, ledRun, ledUp, poster, shopGlass } from './_stores';

const G1 = 4.6, FH = 3.0, NF = 6, ROOF = G1 + NF * FH;   // 22.6

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new kit.THREE.Group();
  group.name = lm.key;
  const S = new Shop(kit, lm, 1929), M = S.M;
  const ring = S.ring('w1127416929');
  if (ring.length < 3) return { group, notes: 'Sri Kumaran Stores footprint (w1127416929) is not mapped.' };
  const W = S.dir('W'), N = S.dir('N');
  const front = face(ring, W), L = front.len, U = (s: number) => fromLeft(front, s);

  // ---------------------------------------------------------------- the brick-tiled block
  mass(M, ring, 0, ROOF, { body: 'terracotta', parapet: 0.0, roof: 'concrete', coping: 'cream', facade: null });
  for (const e of ringEdges(ring, 3)) {
    const isFront = e === front;
    // cream cornices at every other floor and windows with cream surrounds
    for (let f = 0; f <= NF; f += 2) M.wallBox('cream', e, -0.1, e.len + 0.1, G1 + f * FH - 0.25, G1 + f * FH + 0.15, 0.3, 0);
    const n = Math.max(1, Math.floor((e.len - (isFront ? 3 : 2)) / 3.4));
    for (let f = 0; f < NF; f++) {
      for (let j = 0; j < n; j++) {
        const u = isFront ? U(2.4 + ((L - 3.0) * (j + 0.5)) / n - 0.6) : 1 + ((e.len - 2) * (j + 0.5)) / n;
        const y = G1 + f * FH + 0.7;
        M.wallBox('cream', e, u - 0.95, u + 0.95, y - 0.2, y + 1.9, 0.12, 0);
        M.wallQuad(M.rand() < 0.55 ? warm('glass') : 'darkGlass', e, u - 0.7, u + 0.7, y, y + 1.6, 0.14);
      }
    }
  }
  // the white balustrade on the roof edge, the slim turret and its dark spire at the north-west corner
  const post = M.unit('box', 'white');
  for (const e of ringEdges(ring, 3)) {
    M.wallBox('white', e, -0.1, e.len + 0.1, ROOF, ROOF + 0.2, 0.35, -0.3);
    M.wallBox('white', e, -0.1, e.len + 0.1, ROOF + 0.95, ROOF + 1.15, 0.35, -0.3);
    for (let u = 0.3; u < e.len; u += 0.42) { const p = at(e, u, -0.12); M.onWall(post, p[0], ROOF + 0.2, p[1], e.n, 0.14, 0.75, 0.14); }
  }
  {
    const nwU = fromLeft(front, 0);   // the north end of the front (left as seen from the street, facing east)
    const p = at(front, nwU, -1.2);
    const q = [p[0] - N[0] * 1.2, p[1] - N[1] * 1.2];
    M.G.post('white@0.6', q[0], q[1], ROOF - 2, ROOF + 4.2, 0.95, 0.95, 8);
    M.G.post('cream', q[0], q[1], ROOF + 4.2, ROOF + 4.5, 1.15, 1.15, 8);
    M.G.post('darkSteel', q[0], q[1], ROOF + 4.5, ROOF + 7.6, 0.9, 0.02, 8);
  }

  // ---------------------------------------------------------------- the beige pier with the vertical letters (south end)
  {
    const s = L - 1.2, u = U(s);   // the south end (right as seen from the street)
    M.wallBox('sand@0.6', front, u - 0.85, u + 0.85, G1 + 0.3, ROOF + 1.2, 0.35, 0);
    S.vertical(front, u, ROOF + 0.6, 'SRI KUMARAN TOWER', { h: 1.25, step: 1.02, color: '#6b3d1f', off: 0.4 });
  }

  // ---------------------------------------------------------------- the shopfront and the olive-gold fascia
  shopGlass(M, front, 0.2, L - 0.2, 0.2, 2.6, { bay: 3.8, pier: 'cream', frame: 'gold', glass: warm('glass'), transom: 0 });
  S.board(front, U(L / 2 - 1.0), 2.7, L - 2.6, 1.9, { mat: 'gold@1.0', depth: 0.3, off: 0.05, led: 'lamp', lines: [
    { text: 'ஸ்ரீ குமரன் ஸ்டோர்ஸ்', h: 1.05, color: '#ffffff', glow: 1.7 },
    { text: 'Sri Kumaran Stores', h: 0.95, color: '#ffffff', font: SCRIPT, glow: 1.7 },
  ] });
  {
    // the round badge at the left end of the fascia
    const u = U(L - 1.35), y = 3.65, r = 1.05, p = at(front, u, 0.42), n = front.n, t: [number, number] = [n[1], -n[0]];
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2, b = ((k + 1) / 16) * Math.PI * 2;
      M.G.triF('paintMaroon@1.0', [p[0], y, p[1]], [p[0] + t[0] * Math.cos(a) * r, y + Math.sin(a) * r, p[1] + t[1] * Math.cos(a) * r],
        [p[0] + t[0] * Math.cos(b) * r, y + Math.sin(b) * r, p[1] + t[1] * Math.cos(b) * r], [n[0], 0, n[1]]);
    }
    S.text(front, u, y + 0.1, 'MAADI KUMARAN', { h: 0.42, color: '#ffffff', glow: 1.5, maxW: 1.7, off: 0.45 });
    S.text(front, u, y - 0.65, '5 மாடி', { h: 0.7, color: '#f2c94c', glow: 1.6, maxW: 1.5, off: 0.45 });
  }
  // the brass railing along the pavement with its posters drawn plain
  {
    const a = at(front, 0.3, 1.6), b = at(front, L - 0.3, 1.6);
    M.G.beam('bronze', [a[0], 1.0, a[1]], [b[0], 1.0, b[1]], 0.06, 0.06);
    for (let k = 0; k <= 6; k++) { const p = at(front, 0.3 + ((L - 0.6) * k) / 6, 1.6); M.G.post('bronze', p[0], p[1], -0.2, 1.0, 0.04, 0.04, 5); }
    for (const s of [3.5, 8.5]) poster(M, front, U(s), 0.15, 2.4, 0.8, { frame: 'bronze', mat: 'sand@1.0', off: 1.55, depth: 0.04 });
  }

  // night: white LED lines along the balustrade and the cornices of the street faces, the shop floor lit
  for (const e of ringEdges(ring, 3)) {
    if (e.n[0] * W[0] + e.n[1] * W[1] < 0.5 && e.n[0] * N[0] + e.n[1] * N[1] < 0.5) continue;
    ledRun(M, e, 0, e.len, ROOF + 1.2, 'white@1.6', 0.12, 0.12);
    for (let f = 0; f <= NF; f += 2) ledRun(M, e, -0.1, e.len + 0.1, G1 + f * FH + 0.2, 'lamp', 0.35, 0.1);
  }
  ledUp(M, front, U(L - 1.2) - 0.88, G1 + 0.3, ROOF + 1.2, 'lamp', 0.4, 0.1);
  ledUp(M, front, U(L - 1.2) + 0.88, G1 + 0.3, ROOF + 1.2, 'lamp', 0.4, 0.1);

  S.build(group);
  return {
    group,
    animate: M.animate,
    notes: 'Footprint from OSM w1127416929; 23.5 m from Google 2.5D (ground and six floors with the balustrade). The brick-tiled front, '
      + 'turret, vertical "SRI KUMARAN TOWER" letters and the olive-gold fascia are illustrated from 2025 and April 2026 views.',
  };
}
