// The memorials in the Gandhi Mandapam grounds, Sardar Patel Road, Guindy, in their row beside the Gandhi Mandapam
// (modelled on its own, never built over here), all facing north to the road:
//  - KAMARAJAR NINAIVAGAM (west end; K. Kamaraj, cremated here in October 1975): a square hall about 25 m a side, its
//    walls pierced concrete jali screens between dark grey pilasters under a thin projecting roof slab; a white parapet
//    pierced by a row of small openings carries his name in black, and a large spinning wheel (charkha) stands on the
//    roof over the front. Inside, the black granite samadhi with a brass lamp. A walk from the road, with a small open
//    pavilion on it, comes in from the north.
//  - RETTAIMALAI SRINIVASAN MANIMANDAPAM (Diwan Bahadur Rettaimalai Srinivasan; built for Rs 21 lakh and opened with his
//    statue in July 2009): a small white hall under a red tiled pyramid roof with a little square lantern at its apex
//    and a white balustrade round the eaves; a porch with a white pediment and steps on the north.
//  - PERIYAVAR M. BHAKTAVATSALAM NINAIVIDAM (opened by Chief Minister M. Karunanidhi on 13 March 1998): a white hall about
//    20 m square with grey pilasters (white lotus reliefs on them), tall windows and a flat roof crowned by a stepped
//    square lantern in two tiers with low blocks at the roof's corners; inside, his black granite samadhi and a gilded
//    bust in an arched niche.
//  - MOZHIPPOR THIYAGIGAL MANIMANDAPAM (the language martyrs' memorial, built for Rs 33 lakh and opened on 25 January
//    2001; the Chief Minister pays tribute to the martyrs' portraits here every 25 January): a long white hall with a
//    ribbed flat roof, latticed windows and a square stepped tower over its north end.
//  - THIYAGIGAL MANIMANDAPAM (the freedom fighters' memorial hall, opened by M. Karunanidhi on 2 October 1998): a white
//    hall behind a deep verandah of square Dravidian pillars on its front and sides, a raised name tower lettered
//    "தியாகிகள் மணிமண்டபம்" over the entrance, small white domes at the front corners and red steps. Beside it on the
//    east, in a small open pavilion of white pillars, the oil press (chekku) that V. O. Chidambaranar was yoked to in
//    Coimbatore jail (1908 to 1910); the pavilion was refurbished and his bust unveiled there on 14 February 2023.
//  - RAJAJI NINAIVALAYAM (east end; C. Rajagopalachari): an octagonal hall on a high plinth with a flight of ten steps on
//    the north, its walls white jali screens between white pilasters under a deep fascia, a low eight-ridged roof and a
//    white conical tower ringed with bands and topped by a round finial; "இராஜாஜி நினைவாலயம்" over the wooden door.
//
// MAPPED (OSM, read from the record at build time): the halls on their outlines, w28404790 (Kamaraj), w364295663
// (Rettaimalai Srinivasan), w28404791 (Bhaktavatsalam), w28404792 (language martyrs), w28404793 (Thiyagigal
// Manimandapam) and w28404798 (Rajaji, the octagon); their points n312011930, n312011926 and n312011839; the walk
// w28404783 places Kamaraj's pavilion and the north faces are the fronts (the walks w28404783, w28404785 and w28404787 all
// arrive from the road on the north). Two more outlines are built only while the record's union holds them: the chekku
// pavilion w364295554 (Google Maps' "VOC Chekku" stands on it; not in the union yet), and w354743677, which is not a
// memorial: it stands east of the Guindy Park Service Road inside the Cancer Institute (WIA) hospital grounds
// (w28404807), a long red-roofed block beside the institute's temple, and is built as a plain block.
// ILLUSTRATED: every height (the OSM building table gives 5.5, 5.2, 6.0, 5.0, 5.4 and 11.5 m; the rest from photographs),
// the jali pattern, the charkha's size (about 4.6 m across), the lanterns and towers, the cone's bands, the verandah
// pillars, the pediment, the chekku's parts, the pavilion on Kamaraj's walk (satellite view: 44 m north of the hall),
// the plinths, steps and lamps.
// Sources: SpiritOfChennai "Gandhi Mandapam, Guindy: 1956 memorial and leaders' complex"; Destination Infinity
// "Memorials in Guindy" (2012); DT Next and OneIndia Tamil (14 February 2023, the statues and the refurbished chekku);
// Dinakaran (Thiyagigal Manimandapam opened 2 October 1998); OneIndia Tamil (2009, Rettaimalai Srinivasan Manimandapam);
// Wikimedia Commons (Kamarajar Memorial building, Kamarajar Memorial, Kamarajar samathi 3, Bakthavatchalam memorial in
// Chennai, Bakthavatchalam memorial opening, Rajaji memorial 1 and 2 Guindy, ThiyagigaL MaNimaNdapam - panoramio);
// Google Maps photographs (VOC Chekku, Rettaimalai Srinivasan Memorial, 2022); Google satellite view (imagery 2026,
// Airbus and Maxar).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, flat, prism, type V2 } from './_towers';
import { Tris, centroid, type V3 } from './_saracenic';
import { domeProf, lathe } from './_heritage';
import { insetRing, tube } from './_memorial';
import { globeLamp } from './_tributes';

const KAMARAJ = 'w28404790', BAKTHA = 'w28404791', RAJAJI = 'w28404798';
const RETTAIMALAI = 'w364295663', MOZHIPPOR = 'w28404792', THIYAGIGAL = 'w28404793';
const CHEKKU = 'w364295554', CANCER_INSTITUTE = 'w354743677';   // built only while the record's union holds them
const KAMARAJ_WALK = 'w28404783';

interface Edge { a: V2; b: V2; L: number; t: V2; n: V2; ang: number }
/** The edges of a ring with outward normals (towards away from its centroid). */
function edges(ring: V2[]): Edge[] {
  const c = centroid(ring), out: Edge[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.3) continue;
    const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    let n: V2 = [t[1], -t[0]];
    if (n[0] * ((a[0] + b[0]) / 2 - c[0]) + n[1] * ((a[1] + b[1]) / 2 - c[1]) < 0) n = [-n[0], -n[1]];
    out.push({ a, b, L, t, n, ang: Math.atan2(n[0], n[1]) });
  }
  return out;
}

/**
 * A jali screen (pierced concrete lattice) between two points on a wall line: a dark void behind and a grid of light
 * bars in front, s apart.
 */
function jali(P: Parts, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { bar?: MatName; back?: MatName; s?: number; off?: number } = {}) {
  const s = o.s ?? 0.36, off = o.off ?? 0.02, bar = o.bar ?? 'offwhite';
  const at = (u: number, d: number): V2 => [e.a[0] + e.t[0] * u + e.n[0] * d, e.a[1] + e.t[1] * u + e.n[1] * d];
  const w = u1 - u0, h = y1 - y0, m = at((u0 + u1) / 2, off);
  // (the hall's lights show through the lattice at night)
  P.add(o.back ?? 'windowLit', new THREE.PlaneGeometry(w, h).rotateY(e.ang).translate(m[0], (y0 + y1) / 2, m[1]));
  const nv = Math.max(1, Math.round(w / s)), nh = Math.max(1, Math.round(h / s));
  for (let i = 0; i <= nv; i++) {
    const p = at(u0 + (w * i) / nv, off + 0.04);
    P.add(bar, new THREE.PlaneGeometry(0.07, h).rotateY(e.ang).translate(p[0], (y0 + y1) / 2, p[1]));
  }
  for (let j = 0; j <= nh; j++) {
    const p = at((u0 + u1) / 2, off + 0.045);
    P.add(bar, new THREE.PlaneGeometry(w, 0.07).rotateY(e.ang).translate(p[0], y0 + (h * j) / nh, p[1]));
  }
  // the diagonal ring motif: a light square turned 45 degrees in every other cell, as small diamonds
  for (let i = 0; i < nv; i++) for (let j = 0; j < nh; j++) {
    if ((i + j) % 2) continue;
    const p = at(u0 + (w * (i + 0.5)) / nv, off + 0.05);
    P.add(bar, new THREE.PlaneGeometry(0.09, 0.09).rotateZ(Math.PI / 4).rotateY(e.ang).translate(p[0], y0 + (h * (j + 0.5)) / nh, p[1]));
  }
}

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const T = new Tris();
  const txt = new THREE.Group();
  const gy = (x: number, z: number) => kit.groundAt(lm, x, z);
  const sign = (text: string, x: number, y: number, z: number, ang: number, h: number, maxW: number, color = '#1d1d1f') => {
    const t = kit.textPanel(text, { height: h, color, bg: null, pad: 0.04 });
    t.geometry.computeBoundingBox();
    const w = t.geometry.boundingBox!.max.x - t.geometry.boundingBox!.min.x;
    if (w > maxW) t.scale.setScalar(maxW / w);
    t.rotation.y = ang;
    t.position.set(x, y, z);
    txt.add(t);
  };

  // =================================================================================== KAMARAJAR NINAIVAGAM
  const kf = kit.feature(lm, KAMARAJ);
  if (kf?.ring && kf.ring.length >= 3) {
    const ring = kf.ring, c = centroid(ring), y0 = Math.min(...ring.map(([x, z]) => gy(x, z)));
    const PL = 0.9, WALL = 5.2, es = edges(ring);
    // plinth with a granite base course, the hall's dark grey pilasters and jali screens, the roof slab and parapet
    P.add('granite', prism(insetRing(ring, -1.2), y0 - 1.0, y0 + PL));
    P.add('stone', prism(insetRing(ring, -1.25), y0 + PL, y0 + PL + 0.06));
    P.add('offwhite', prism(insetRing(ring, 0.25), y0 + PL, y0 + WALL));
    for (const e of es) {
      const n = Math.max(3, Math.round(e.L / 3.6)), bw = e.L / n;
      const front = e.n[1] > 0.7;   // the north face
      for (let i = 0; i <= n; i++) {
        const u = i * bw, p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.05, e.a[1] + e.t[1] * u + e.n[1] * 0.05];
        P.box('darkConcrete', p[0] - 0.35, y0 + PL, p[1] - 0.35, p[0] + 0.35, y0 + WALL, p[1] + 0.35);
      }
      for (let i = 0; i < n; i++) {
        const u0 = i * bw + 0.36, u1 = (i + 1) * bw - 0.36;
        if (front && i === Math.floor(n / 2)) {
          // the entrance: a glazed door under a jali transom
          const m: V2 = [e.a[0] + e.t[0] * (u0 + u1) / 2 + e.n[0] * 0.06, e.a[1] + e.t[1] * (u0 + u1) / 2 + e.n[1] * 0.06];
          P.add('darkGlass', new THREE.PlaneGeometry(u1 - u0 - 0.6, 2.7).rotateY(e.ang).translate(m[0], y0 + PL + 1.35, m[1]));
          jali(P, e, u0, u1, y0 + PL + 2.8, y0 + WALL - 0.1);
        } else jali(P, e, u0, u1, y0 + PL + 0.1, y0 + WALL - 0.1);
      }
    }
    // steps up to the door on the north
    {
      const e = es.find((q) => q.n[1] > 0.7) ?? es[0], m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
      for (let i = 0; i < 4; i++) {
        const d = 1.2 + (3 - i) * 0.4, w = 5.0;
        const q: V2 = [m[0] + e.n[0] * (d - 0.2), m[1] + e.n[1] * (d - 0.2)];
        P.add('granite', new THREE.BoxGeometry(w, PL * (i + 1) / 4 + 0.5, 0.42).rotateY(e.ang).translate(q[0], y0 + (PL * (i + 1) / 4 - 0.5) / 2, q[1]));
      }
      globeLamp(P, m[0] + e.n[0] * 3.2 + e.t[0] * 3.4, gy(m[0], m[1]), m[1] + e.n[1] * 3.2 + e.t[1] * 3.4, 3.4, { head: 'lantern', post: 'white' });
      globeLamp(P, m[0] + e.n[0] * 3.2 - e.t[0] * 3.4, gy(m[0], m[1]), m[1] + e.n[1] * 3.2 - e.t[1] * 3.4, 3.4, { head: 'lantern', post: 'white' });
    }
    // the roof slab projecting all round, the parapet with its row of openings, the name on the front
    P.add('white', prism(insetRing(ring, -0.7), y0 + WALL, y0 + WALL + 0.32));
    P.add('concrete', prism(insetRing(ring, 0.1), y0 + WALL + 0.32, y0 + WALL + 0.36));
    const yP = y0 + WALL + 0.32;
    for (const e of es) {
      // the parapet wall, white, both faces, with small dark openings in a row
      const a: V2 = [e.a[0] - e.n[0] * 0.2, e.a[1] - e.n[1] * 0.2], b: V2 = [e.b[0] - e.n[0] * 0.2, e.b[1] - e.n[1] * 0.2];
      P.beam('white', a, b, yP, yP + 1.05, 0.25);
      P.beam('offwhite', a, b, yP + 1.05, yP + 1.15, 0.35);
      const n = Math.floor(e.L / 0.9);
      for (let i = 1; i < n; i++) {
        const u = (e.L * i) / n, p: V2 = [e.a[0] + e.t[0] * u - e.n[0] * 0.2 + e.n[0] * 0.13, e.a[1] + e.t[1] * u - e.n[1] * 0.2 + e.n[1] * 0.13];
        if (e.n[1] > 0.7 && Math.abs(u - e.L / 2) < 5.2) continue;   // the name's place
        P.add('darkGlass', new THREE.PlaneGeometry(0.22, 0.32).rotateY(e.ang).translate(p[0], yP + 0.62, p[1]));
      }
      if (e.n[1] > 0.7) {
        const m: V2 = [(e.a[0] + e.b[0]) / 2 - e.n[0] * 0.2 + e.n[0] * 0.14, (e.a[1] + e.b[1]) / 2 - e.n[1] * 0.2 + e.n[1] * 0.14];
        sign('காமராஜர் நினைவகம்', m[0], yP + 0.55, m[1], e.ang, 0.55, 9.0);
      }
    }
    // the charkha on the roof over the front: a large spoked wheel on a red stand
    {
      const e = es.find((q) => q.n[1] > 0.7) ?? es[0];
      const m: V2 = [(e.a[0] + e.b[0]) / 2 - e.n[0] * 2.4, (e.a[1] + e.b[1]) / 2 - e.n[1] * 2.4];
      charkha(P, m[0], yP, m[1], e.ang, 4.6);
    }
    // the black samadhi inside, glimpsed through the door, and the walk's pavilion to the north
    P.add('black', prism(insetRing(ring, 10.4), y0 + PL, y0 + PL + 0.8));
    const walk = kit.feature(lm, KAMARAJ_WALK)?.line;
    if (walk && walk.length >= 2) {
      // the pavilion stands on the walk 44 m north of the hall's centre (satellite view)
      let best: V2 = walk[0], bd = Infinity;
      for (let i = 0; i + 1 < walk.length; i++) {
        const a = walk[i], b = walk[i + 1];
        for (let k = 0; k <= 20; k++) {
          const p: V2 = [a[0] + ((b[0] - a[0]) * k) / 20, a[1] + ((b[1] - a[1]) * k) / 20];
          const d = Math.abs(p[1] - (c[1] + 44));
          if (d < bd) { bd = d; best = p; }
        }
      }
      pavilion(P, best[0], gy(best[0], best[1]), best[1]);
    }

  }

  // =================================================================================== BHAKTAVATSALAM NINAIVIDAM
  const bf = kit.feature(lm, BAKTHA);
  if (bf?.ring && bf.ring.length >= 3) {
    const ring = bf.ring, y0 = Math.min(...ring.map(([x, z]) => gy(x, z)));
    const PL = 0.75, WALL = 5.4, es = edges(ring);
    P.add('granite', prism(insetRing(ring, -0.9), y0 - 1.0, y0 + PL));
    P.add('white', prism(ring, y0 + PL, y0 + WALL));
    for (const e of es) {
      const n = Math.max(3, Math.round(e.L / 3.4)), bw = e.L / n;
      for (let i = 0; i <= n; i++) {
        const u = i * bw, p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.12, e.a[1] + e.t[1] * u + e.n[1] * 0.12];
        P.add('concrete', new THREE.BoxGeometry(0.75, WALL - PL, 0.3).rotateY(e.ang).translate(p[0], y0 + (PL + WALL) / 2, p[1]));
        // the white lotus relief high on each pilaster
        P.add('white', new THREE.CircleGeometry(0.3, 6).rotateY(e.ang).translate(p[0] + e.n[0] * 0.16, y0 + WALL - 0.75, p[1] + e.n[1] * 0.16));
      }
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) * bw, p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.03, e.a[1] + e.t[1] * u + e.n[1] * 0.03];
        const door = e.n[1] > 0.7 && i === Math.floor(n / 2);
        P.add(door ? 'brick' : 'darkGlass', new THREE.PlaneGeometry(door ? 1.9 : 0.95, door ? 3.0 : 2.6).rotateY(e.ang)
          .translate(p[0], y0 + PL + (door ? 1.5 : 1.0 + 1.3), p[1]));
      }
    }
    // the front porch on the north: a slab on four columns, steps up to it
    {
      const e = es.find((q) => q.n[1] > 0.7) ?? es[0], m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
      const at = (u: number, d: number): V2 => [m[0] + e.t[0] * u + e.n[0] * d, m[1] + e.t[1] * u + e.n[1] * d];
      const corners = [at(-3, 0), at(3, 0), at(3, 3.4), at(-3, 3.4)];
      P.add('white', prism(corners, y0 + 4.3, y0 + 4.75));
      P.add('granite', prism(corners, y0 - 0.6, y0 + PL));
      for (const u of [-2.6, 2.6]) {
        const p = at(u, 3.0);
        P.add('white', flat(new THREE.CylinderGeometry(0.24, 0.26, 4.3 - PL, 10)).translate(p[0], y0 + (PL + 4.3) / 2, p[1]));
      }
      for (let i = 0; i < 3; i++) {
        const p = at(0, 3.4 + (2 - i) * 0.4 + 0.2);
        P.add('granite', new THREE.BoxGeometry(4.0, PL * (i + 1) / 3 + 0.5, 0.42).rotateY(e.ang).translate(p[0], y0 + (PL * (i + 1) / 3 - 0.5) / 2, p[1]));
      }
      const l1 = at(4.5, 5.6), l2 = at(-4.5, 5.6);
      globeLamp(P, l1[0], gy(l1[0], l1[1]), l1[1], 3.4, { head: 'lantern', post: 'white' });
      globeLamp(P, l2[0], gy(l2[0], l2[1]), l2[1], 3.4, { head: 'lantern', post: 'white' });
    }
    // the roof: slab and parapet, low corner blocks, and the stepped square lantern in the middle
    P.add('white', prism(insetRing(ring, -0.45), y0 + WALL, y0 + WALL + 0.35));
    P.add('offwhite', prism(insetRing(ring, 0.2), y0 + WALL + 0.35, y0 + WALL + 0.38));
    for (const e of es) {
      const a: V2 = [e.a[0] - e.n[0] * 0.15, e.a[1] - e.n[1] * 0.15], b: V2 = [e.b[0] - e.n[0] * 0.15, e.b[1] - e.n[1] * 0.15];
      P.beam('white', a, b, y0 + WALL + 0.35, y0 + WALL + 1.0, 0.25);
    }
    for (const [x, z] of insetRing(ring, 1.1)) P.box('white', x - 0.9, y0 + WALL + 0.35, z - 0.9, x + 0.9, y0 + WALL + 1.45, z + 0.9);
    const lan1 = insetRing(ring, 5.0), lan2 = insetRing(ring, 7.6);
    P.add('white', prism(lan1, y0 + WALL + 0.35, y0 + WALL + 1.45));
    P.add('offwhite', prism(insetRing(lan1, -0.25), y0 + WALL + 1.45, y0 + WALL + 1.62));
    P.add('white', prism(lan2, y0 + WALL + 1.62, y0 + WALL + 2.55));
    P.add('offwhite', prism(insetRing(lan2, -0.2), y0 + WALL + 2.55, y0 + WALL + 2.7));
    // clerestory windows round the lower tier of the lantern
    for (const e of edges(lan1)) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * e.L) / n, p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.02, e.a[1] + e.t[1] * u + e.n[1] * 0.02];
        P.add('darkGlass', new THREE.PlaneGeometry(1.4, 0.6).rotateY(e.ang).translate(p[0], y0 + WALL + 0.9, p[1]));
      }
    }
    P.add('black', prism(insetRing(ring, 8.2), y0 + PL, y0 + PL + 0.75));

  }

  // =================================================================================== RAJAJI NINAIVALAYAM
  const rf = kit.feature(lm, RAJAJI);
  if (rf?.ring && rf.ring.length >= 6) {
    const ring = rf.ring, c = centroid(ring), y0 = Math.min(...ring.map(([x, z]) => gy(x, z)));
    const PL = 1.6, WALL = 6.0;
    const hall = insetRing(ring, 1.4), es = edges(hall);
    // the high plinth with a white parapet wall round it, the hall, its pilasters and jali
    P.add('white', prism(insetRing(ring, -0.6), y0 - 1.0, y0 + PL));
    P.add('stone', prism(insetRing(ring, -0.65), y0 + PL, y0 + PL + 0.05));
    for (const e of edges(insetRing(ring, -0.45))) {
      if (e.n[1] > 0.85) continue;   // open over the steps
      P.beam('white', e.a, e.b, y0 + PL, y0 + PL + 0.9, 0.2);
    }
    P.add('offwhite', prism(hall, y0 + PL, y0 + WALL));
    for (const e of es) {
      const front = e.n[1] > 0.85;
      const n = 3, bw = e.L / n;
      for (let i = 0; i <= n; i++) {
        const u = i * bw, p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.08, e.a[1] + e.t[1] * u + e.n[1] * 0.08];
        P.add('white', new THREE.BoxGeometry(0.55, WALL - PL, 0.3).rotateY(e.ang).translate(p[0], y0 + (PL + WALL) / 2, p[1]));
      }
      for (let i = 0; i < n; i++) {
        const u0 = i * bw + 0.3, u1 = (i + 1) * bw - 0.3;
        if (front && i === 1) {
          const m: V2 = [e.a[0] + e.t[0] * (u0 + u1) / 2 + e.n[0] * 0.05, e.a[1] + e.t[1] * (u0 + u1) / 2 + e.n[1] * 0.05];
          P.add('bronze', new THREE.PlaneGeometry(u1 - u0 - 0.3, 2.8).rotateY(e.ang).translate(m[0], y0 + PL + 1.4, m[1]));
          P.add('white', new THREE.PlaneGeometry(u1 - u0, 1.0).rotateY(e.ang).translate(m[0] + e.n[0] * 0.01, y0 + PL + 3.4, m[1] + e.n[1] * 0.01));
          sign('இராஜாஜி', m[0] + e.n[0] * 0.03, y0 + PL + 3.62, m[1] + e.n[1] * 0.03, e.ang, 0.36, u1 - u0 - 0.3);
          sign('நினைவாலயம்', m[0] + e.n[0] * 0.03, y0 + PL + 3.2, m[1] + e.n[1] * 0.03, e.ang, 0.36, u1 - u0 - 0.3);
        } else jali(P, e, u0, u1, y0 + PL + 0.3, y0 + WALL - 0.4, { s: 0.42 });
      }
    }
    // the flight of steps on the north between two white cheek walls
    {
      const e = edges(insetRing(ring, -0.45)).find((q) => q.n[1] > 0.85) ?? es[0];
      const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
      const nS = 10, run = 0.32;
      for (let i = 0; i < nS; i++) {
        const d = (nS - i) * run - run / 2, q: V2 = [m[0] + e.n[0] * d, m[1] + e.n[1] * d];
        P.add('granite', new THREE.BoxGeometry(5.6, (PL * (i + 1)) / nS + 0.5, run).rotateY(e.ang).translate(q[0], y0 + ((PL * (i + 1)) / nS - 0.5) / 2, q[1]));
      }
      for (const s of [-1, 1]) {
        const a: V2 = [m[0] + e.t[0] * s * 3.0, m[1] + e.t[1] * s * 3.0], b: V2 = [a[0] + e.n[0] * nS * run, a[1] + e.n[1] * nS * run];
        P.beam('white', a, b, y0 - 0.5, y0 + PL + 0.6, 0.35);
        globeLamp(P, b[0] + e.n[0] * 1.4 + e.t[0] * s * 1.6, gy(b[0], b[1]), b[1] + e.n[1] * 1.4 + e.t[1] * s * 1.6, 3.6, { head: 'lantern', post: 'white' });
      }
    }
    // the deep fascia, the low eight-ridged roof and the conical tower
    const eaves = insetRing(ring, 0.4);
    P.add('white', prism(eaves, y0 + WALL, y0 + WALL + 0.5));
    P.add('stone', prism(insetRing(eaves, -0.05), y0 + WALL + 0.12, y0 + WALL + 0.34));   // the carved band
    const yR = y0 + WALL + 0.5, rc = 2.7;
    for (let i = 0; i < eaves.length; i++) {
      const a = eaves[i], b = eaves[(i + 1) % eaves.length];
      const ia: V3 = [c[0] + (a[0] - c[0]) * (rc / Math.hypot(a[0] - c[0], a[1] - c[1])), yR + 0.9, c[1] + (a[1] - c[1]) * (rc / Math.hypot(a[0] - c[0], a[1] - c[1]))];
      const ib: V3 = [c[0] + (b[0] - c[0]) * (rc / Math.hypot(b[0] - c[0], b[1] - c[1])), yR + 0.9, c[1] + (b[1] - c[1]) * (rc / Math.hypot(b[0] - c[0], b[1] - c[1]))];
      T.quad('offwhite', [a[0], yR, a[1]], [b[0], yR, b[1]], ib, ia, [0, 1, 0]);
      // the ridge rib at each corner, from just inside the eaves up to the cone
      const s0: V2 = [a[0] + (ia[0] - a[0]) * 0.06, a[1] + (ia[2] - a[1]) * 0.06];
      P.beam('white', s0, [ia[0], ia[2]], yR + 0.05, yR + 0.55, 0.22);
    }
    // the bell-shaped cone in ringed stages, a round cap and a small finial
    const prof: [number, number][] = [[2.45, 0], [2.45, 0.45], [2.3, 0.55], [2.2, 1.45], [2.05, 1.55], [1.9, 2.45], [1.75, 2.55], [1.55, 3.4],
      [1.4, 3.5], [1.15, 4.3], [1.0, 4.4], [0.72, 5.0], [0.5, 5.25], [0.001, 5.32]];
    const K = 1.15;   // the cone's scale
    P.add('white', lathe(prof.map(([r, y]) => [r * K, y * K] as [number, number]), 16).translate(c[0], yR + 0.8, c[1]));
    P.add('white', lathe(domeProf(0.36 * K, 0.42 * K, 'round', 3), 8).translate(c[0], yR + 0.8 + 5.2 * K, c[1]));
    P.add('white', flat(new THREE.CylinderGeometry(0.05, 0.08, 0.4, 6)).translate(c[0], yR + 0.8 + 5.75 * K + 0.1, c[1]));
    P.add('black', prism(insetRing(ring, 10.5), y0 + PL, y0 + PL + 0.75));
  }

  // =================================================================================== THE REST OF THE ROW
  // (each hall's front is the edge of its outline facing north, to the road)
  const rett = kit.feature(lm, RETTAIMALAI);
  if (rett?.ring && rett.ring.length >= 4) rettaimalai(P, T, frontOf(rett.ring), gyMin(rett.ring, gy), sign);
  const moz = kit.feature(lm, MOZHIPPOR);
  if (moz?.ring && moz.ring.length >= 4) mozhippor(P, frontOf(moz.ring), gyMin(moz.ring, gy), sign);
  const thi = kit.feature(lm, THIYAGIGAL);
  if (thi?.ring && thi.ring.length >= 4) thiyagigal(P, frontOf(thi.ring), gyMin(thi.ring, gy), sign);
  const chk = kit.feature(lm, CHEKKU);
  if (chk?.ring && chk.ring.length >= 4 && inUnion(lm, CHEKKU)) chekkuPavilion(P, frontOf(chk.ring), gyMin(chk.ring, gy));
  const can = kit.feature(lm, CANCER_INSTITUTE);
  if (can?.ring && can.ring.length >= 4 && inUnion(lm, CANCER_INSTITUTE)) {
    // not a memorial: a two-storey Cancer Institute block with a red roof (satellite view), built while it is suppressed here
    const g = gyMin(can.ring, gy);
    pavilionBlock(P, can.ring, g, Math.max(6.0, can.bh ?? 6.8));
  }

  T.flush(P);
  const meshes = P.build(group);
  group.add(txt);
  for (const [name, k] of [['white', 0.42], ['offwhite', 0.35]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  return {
    group,
    notes: 'The Kamaraj, Rettaimalai Srinivasan, Bhaktavatsalam, language martyrs\', Thiyagigal and Rajaji halls stand on their OSM outlines, '
      + 'all facing the road on the north as the mapped walks do; Kamaraj\'s walk pavilion is placed on the walk w28404783 from the satellite '
      + 'view, and the chekku pavilion and the Cancer Institute block are built only while the record\'s union holds them. Heights beyond '
      + 'the OSM building table, the jali, the charkha, the towers, the cone, the pillars and the steps are illustrated from photographs.',
  };
}

/** Kamaraj's charkha: a spoked wheel d across standing on the roof facing ang, on a red A-frame stand and base. */
function charkha(P: Parts, x: number, y: number, z: number, ang: number, d: number) {
  const r = d / 2, hub = y + 0.9 + r;
  const m = new THREE.Matrix4().makeRotationY(ang).setPosition(x, 0, z);
  const add = (mat: MatName, g: THREE.BufferGeometry) => P.add(mat, flat(g).applyMatrix4(m));
  // the base block and the stand (two A-frames either side of the wheel)
  add('paintMaroon', new THREE.BoxGeometry(d * 0.75, 0.5, 1.2).translate(0, y + 0.25, 0));
  for (const s of [-1, 1]) for (const lean of [-1, 1]) {
    add('paintMaroon', new THREE.BoxGeometry(0.16, r + 0.6, 0.16).rotateZ(lean * 0.32).translate(lean * 0.3, y + 0.5 + (r + 0.6) / 2 - 0.1, s * 0.32));
  }
  add('paintMaroon', new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6).rotateX(Math.PI / 2).translate(0, hub, 0));
  // the rim in segments, the twelve spokes and the hub
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    const L = 2 * r * Math.sin(Math.PI / n) + 0.02;
    add('white', new THREE.BoxGeometry(L, 0.12, 0.1).rotateZ(am + Math.PI / 2).translate(Math.cos(am) * r, hub + Math.sin(am) * r, 0));
  }
  for (let i = 0; i < 6; i++) add('white', new THREE.BoxGeometry(d, 0.07, 0.06).rotateZ((i / 6) * Math.PI).translate(0, hub, 0));
  add('paintMaroon', new THREE.CylinderGeometry(0.22, 0.22, 0.25, 10).rotateX(Math.PI / 2).translate(0, hub, 0));
  // the cord from the rim to the spindle at the side
  add('paintMaroon', new THREE.BoxGeometry(0.12, 0.12, 0.12).translate(d * 0.48, y + 0.62, 0.3));
}

/** The small open pavilion on Kamaraj's walk: four white columns, a flat roof and a little dome. */
function pavilion(P: Parts, x: number, y: number, z: number) {
  P.add('stone', prism([[x - 6, z - 6], [x + 6, z - 6], [x + 6, z + 6], [x - 6, z + 6]], y - 0.5, y + 0.1));
  P.add('granite', prism([[x - 2.1, z - 2.1], [x + 2.1, z - 2.1], [x + 2.1, z + 2.1], [x - 2.1, z + 2.1]], y - 0.5, y + 0.45));
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    P.add('white', flat(new THREE.CylinderGeometry(0.17, 0.2, 2.8, 8)).translate(x + sx * 1.55, y + 0.45 + 1.4, z + sz * 1.55));
  }
  P.box('white', x - 2.2, y + 3.25, z - 2.2, x + 2.2, y + 3.6, z + 2.2);
  P.add('white', lathe(domeProf(0.9, 0.9, 'round', 4), 8).translate(x, y + 3.6, z));
  P.add('black', new THREE.BoxGeometry(1.1, 0.7, 1.1).translate(x, y + 0.8, z));
}

// ------------------------------------------------------------------------------------------- the rest of the row

interface Front {
  /** the front edge's midpoint, the unit vector along it, the outward (north) normal, the width and the depth */
  m: V2; t: V2; n: V2; W: number; D: number; ang: number;
  /** a point u metres along the front from its middle and d metres back into the building */
  at: (u: number, d: number) => V2;
}

/** The front of a rectangular outline: its edge facing north (+z, the road), and the building's depth behind it. */
function frontOf(ring: V2[]): Front {
  const es = edges(ring);
  const e = es.reduce((a, b) => (b.n[1] > a.n[1] ? b : a));
  const m: V2 = [(e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2];
  let D = 0;
  for (const p of ring) D = Math.max(D, (m[0] - p[0]) * e.n[0] + (m[1] - p[1]) * e.n[1]);
  const at = (u: number, d: number): V2 => [m[0] + e.t[0] * u - e.n[0] * d, m[1] + e.t[1] * u - e.n[1] * d];
  return { m, t: e.t, n: e.n, W: e.L, D, ang: e.ang, at };
}

const gyMin = (ring: V2[], gy: (x: number, z: number) => number) => Math.min(...ring.map(([x, z]) => gy(x, z)));

/** Is this feature one of the record's site parts (its union)? Compares centroids with lm.parts (world rings). */
function inUnion(lm: Landmark, id: string): boolean {
  const f = lm.features?.find((q) => q.id === id);
  if (!f?.r || !lm.parts) return false;
  const cen = (r: number[]) => { let x = 0, z = 0; const n = r.length / 2; for (let i = 0; i + 1 < r.length; i += 2) { x += r[i]; z += r[i + 1]; } return [x / n, z / n]; };
  const c = cen(f.r);
  return lm.parts.some((p) => { const q = cen(p); return Math.hypot(q[0] - c[0], q[1] - c[1]) < 2.0; });
}

type SignFn = (text: string, x: number, y: number, z: number, ang: number, h: number, maxW: number, color?: string) => void;

/** A box between four corners given as (u, d) in a front's frame, from y0 to y1. */
function boxF(P: Parts, mat: MatName, F: Front, u0: number, d0: number, u1: number, d1: number, y0: number, y1: number) {
  P.add(mat, prism([F.at(u0, d0), F.at(u1, d0), F.at(u1, d1), F.at(u0, d1)], y0, y1));
}

/** A flat panel on a face of a front's frame (facing the front normal times s), centred at (u, d). */
function panelF(P: Parts, mat: MatName, F: Front, u: number, d: number, y: number, w: number, h: number, s = 1) {
  const p = F.at(u, d);
  P.add(mat, new THREE.PlaneGeometry(w, h).rotateY(F.ang + (s > 0 ? 0 : Math.PI)).translate(p[0], y, p[1]));
}

/** The Rettaimalai Srinivasan Manimandapam: a white hall under a red tiled pyramid roof, a pedimented porch on the north. */
function rettaimalai(P: Parts, T: Tris, F: Front, y0: number, sign: SignFn) {
  const W = F.W, D = F.D, PL = 0.8, WALL = 4.4;
  const u0 = -W / 2 + 1.3, u1 = W / 2 - 1.3, d0 = 2.6, d1 = D - 1.0;
  boxF(P, 'stone', F, -W / 2 + 0.4, 0.4, W / 2 - 0.4, D - 0.3, y0 - 0.8, y0 + PL);
  boxF(P, 'white', F, u0, d0, u1, d1, y0 + PL, y0 + WALL);
  boxF(P, 'offwhite', F, u0 - 0.15, d0 - 0.15, u1 + 0.15, d1 + 0.15, y0 + PL, y0 + PL + 0.35);
  // the eaves slab, the white balustrade round it and the red pyramid roof with its lantern
  const e0 = u0 - 0.7, e1 = u1 + 0.7, f0 = d0 - 0.7, f1 = d1 + 0.7, yE = y0 + WALL;
  boxF(P, 'white', F, e0, f0, e1, f1, yE, yE + 0.3);
  const corners: V2[] = [F.at(e0 + 0.1, f0 + 0.1), F.at(e1 - 0.1, f0 + 0.1), F.at(e1 - 0.1, f1 - 0.1), F.at(e0 + 0.1, f1 - 0.1)];
  for (let i = 0; i < 4; i++) {
    const a = corners[i], b = corners[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.45);
    P.beam('white', a, b, yE + 0.3 + 0.62, yE + 0.3 + 0.75, 0.22);
    for (let k = 0; k <= n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n, z = a[1] + ((b[1] - a[1]) * k) / n;
      P.add('white', flat(new THREE.CylinderGeometry(0.07, 0.09, 0.62, 5)).translate(x, yE + 0.3 + 0.31, z));
    }
  }
  const r0: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const rr: [number, number][] = [[u0 + 0.3, d0 + 0.3], [u1 - 0.3, d0 + 0.3], [u1 - 0.3, d1 - 0.3], [u0 + 0.3, d1 - 0.3]];
  rr.forEach(([u, d], i) => { const p = F.at(u, d); r0[i] = [p[0], yE + 0.3, p[1]]; });
  const cu = (u0 + u1) / 2, cd = (d0 + d1) / 2, cp = F.at(cu, cd), apex: V3 = [cp[0], yE + 0.3 + 2.6, cp[1]];
  for (let i = 0; i < 4; i++) {
    const a = r0[i], b = r0[(i + 1) % 4];
    T.triF('roofRed', a, b, apex, [(a[0] + b[0]) / 2 - apex[0], 1.2, (a[2] + b[2]) / 2 - apex[2]]);
  }
  boxF(P, 'white', F, cu - 0.8, cd - 0.8, cu + 0.8, cd + 0.8, yE + 0.3 + 2.0, yE + 0.3 + 3.1);
  const lp = F.at(cu, cd);
  P.add('roofRed', flat(new THREE.ConeGeometry(1.25, 0.8, 4, 1).rotateY(Math.PI / 4 - F.ang)).translate(lp[0], yE + 0.3 + 3.5, lp[1]));
  P.add('gold', flat(new THREE.ConeGeometry(0.08, 0.5, 5)).translate(lp[0], yE + 0.3 + 4.1, lp[1]));
  // the porch: two columns, the beam and the white pediment, with the steps down to the walk
  for (const u of [-1.7, 1.7]) {
    const p = F.at(u, 0.7);
    P.add('white', flat(new THREE.CylinderGeometry(0.22, 0.25, WALL - PL - 0.4, 10)).translate(p[0], y0 + PL + (WALL - PL - 0.4) / 2, p[1]));
  }
  boxF(P, 'stone', F, -2.3, 0.2, 2.3, d0, y0 - 0.5, y0 + PL);
  boxF(P, 'white', F, -2.2, 0.3, 2.2, d0, y0 + WALL - 0.45, y0 + WALL - 0.05);
  {
    const s = new THREE.Shape([new THREE.Vector2(-2.4, 0), new THREE.Vector2(2.4, 0), new THREE.Vector2(0, 1.25)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.35);
    const p = F.at(0, 0.3);
    P.add('white', flat(g).rotateY(F.ang).translate(p[0], y0 + WALL - 0.05, p[1]));
    const q = F.at(0, 0.28);
    P.add('roofRed', new THREE.CircleGeometry(0.32, 10).rotateY(F.ang).translate(q[0], y0 + WALL + 0.38, q[1]));
  }
  for (let i = 0; i < 4; i++) boxF(P, 'stone', F, -1.6, -1.6 + i * 0.4, 1.6, -1.2 + i * 0.4, y0 - 0.5, y0 + (PL * (i + 1)) / 4);
  panelF(P, 'bronze', F, 0, d0 - 0.02, y0 + PL + 1.3, 1.5, 2.5);
  for (const u of [-W / 2 + 2.6, W / 2 - 2.6]) panelF(P, 'darkGlass', F, u, d0 - 0.02, y0 + PL + 1.7, 1.0, 1.7);
  // windows down the two sides
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const d = d0 + ((k + 0.5) * (d1 - d0)) / 3, p = F.at(s * (u1 + 0.02), d);
    P.add('darkGlass', new THREE.PlaneGeometry(1.0, 1.7).rotateY(F.ang + (s > 0 ? -Math.PI / 2 : Math.PI / 2)).translate(p[0], y0 + PL + 1.7, p[1]));
  }
  void sign;
}

/** The language martyrs' memorial: a long white hall, latticed windows, a ribbed roof and a stepped tower over its north end. */
function mozhippor(P: Parts, F: Front, y0: number, sign: SignFn) {
  const W = F.W, D = F.D, PL = 0.7, WALL = 5.0;
  boxF(P, 'stone', F, -W / 2 - 0.4, -0.4, W / 2 + 0.4, D + 0.4, y0 - 0.8, y0 + PL);
  boxF(P, 'white', F, -W / 2 + 0.2, 0.2, W / 2 - 0.2, D - 0.2, y0 + PL, y0 + WALL);
  // pilasters and latticed windows down both long sides
  const n = Math.max(4, Math.round((D - 1) / 3.2)), bay = (D - 1) / n;
  for (const s of [-1, 1]) {
    const e: Edge = edgeAlong(F, s);
    for (let k = 0; k <= n; k++) {
      const d = 0.5 + k * bay, p = F.at(s * (W / 2 - 0.05), d);
      P.add('offwhite', new THREE.BoxGeometry(0.5, WALL - PL, 0.25).rotateY(F.ang + Math.PI / 2).translate(p[0], y0 + (PL + WALL) / 2, p[1]));
    }
    for (let k = 0; k < n; k++) jali(P, e, 0.5 + k * bay + 0.45, 0.5 + (k + 1) * bay - 0.45, y0 + PL + 0.9, y0 + WALL - 0.9, { s: 0.3 });
  }
  // the flat roof, its parapet and the transverse ribs
  boxF(P, 'white', F, -W / 2 - 0.3, -0.3, W / 2 + 0.3, D + 0.3, y0 + WALL, y0 + WALL + 0.3);
  const ring: V2[] = [F.at(-W / 2 - 0.15, -0.15), F.at(W / 2 + 0.15, -0.15), F.at(W / 2 + 0.15, D + 0.15), F.at(-W / 2 - 0.15, D + 0.15)];
  for (let i = 0; i < 4; i++) P.beam('white', ring[i], ring[(i + 1) % 4], y0 + WALL + 0.3, y0 + WALL + 0.85, 0.25);
  for (let d = 2.2; d < D - 0.5; d += 1.9) P.beam('offwhite', F.at(-W / 2 + 0.3, d), F.at(W / 2 - 0.3, d), y0 + WALL + 0.3, y0 + WALL + 0.55, 0.3);
  // the stepped tower over the north end
  const tc = 2.8, yT = y0 + WALL + 0.3;
  boxF(P, 'white', F, -2.3, tc - 2.3, 2.3, tc + 2.3, yT, yT + 2.2);
  boxF(P, 'offwhite', F, -2.55, tc - 2.55, 2.55, tc + 2.55, yT + 2.2, yT + 2.45);
  boxF(P, 'white', F, -1.7, tc - 1.7, 1.7, tc + 1.7, yT + 2.45, yT + 3.05);
  boxF(P, 'white', F, -1.0, tc - 1.0, 1.0, tc + 1.0, yT + 3.05, yT + 3.5);
  const tp = F.at(0, tc);
  P.add('gold', lathe([[0.001, 0], [0.3, 0.06], [0.36, 0.3], [0.18, 0.55], [0.08, 0.75], [0.12, 0.88], [0.02, 1.25]], 6).translate(tp[0], yT + 3.5, tp[1]));
  for (const u of [-1.2, 1.2]) panelF(P, 'darkGlass', F, u, tc - 2.32, yT + 1.1, 0.9, 1.1);
  // the entrance on the north: a porch slab on two columns, the door, the name over it, steps
  boxF(P, 'white', F, -2.6, -2.4, 2.6, 0.3, y0 + 3.9, y0 + 4.3);
  for (const u of [-2.2, 2.2]) {
    const p = F.at(u, -2.0);
    P.add('white', flat(new THREE.BoxGeometry(0.45, 3.9 - PL, 0.45)).translate(p[0], y0 + PL + (3.9 - PL) / 2, p[1]));
  }
  boxF(P, 'stone', F, -2.6, -2.4, 2.6, 0.2, y0 - 0.5, y0 + PL);
  for (let i = 0; i < 3; i++) boxF(P, 'stone', F, -1.8, -3.6 + i * 0.4, 1.8, -3.2 + i * 0.4, y0 - 0.5, y0 + (PL * (i + 1)) / 3);
  panelF(P, 'bronze', F, 0, 0.17, y0 + PL + 1.4, 1.8, 2.7);
  const sp = F.at(0, 0.15);
  sign('மொழிப்போர் தியாகிகள் மணிமண்டபம்', sp[0] + F.n[0] * 0.01, y0 + WALL - 0.45, sp[1] + F.n[1] * 0.01, F.ang, 0.42, W - 1.6);
}

/** The Thiyagigal Manimandapam: a white hall behind a verandah of square Dravidian pillars, a name tower, corner domes. */
function thiyagigal(P: Parts, F: Front, y0: number, sign: SignFn) {
  const W = F.W, D = F.D, PL = 0.8, ROOF = 4.7, V = 2.4;
  boxF(P, 'granite', F, -W / 2 - 0.2, -0.2, W / 2 + 0.2, D + 0.2, y0 - 0.8, y0 + PL);
  boxF(P, 'stone', F, -W / 2 - 0.25, -0.25, W / 2 + 0.25, D + 0.25, y0 + PL - 0.06, y0 + PL);
  boxF(P, 'white', F, -W / 2 + V, V, W / 2 - V, D - 0.3, y0 + PL, y0 + ROOF);
  // the verandah pillars along the front and both sides: square shafts banded, with bracket capitals
  const pillar = (u: number, d: number) => {
    const p = F.at(u, d), h = ROOF - PL;
    P.add('white', new THREE.BoxGeometry(0.46, h, 0.46).rotateY(F.ang).translate(p[0], y0 + PL + h / 2, p[1]));
    for (const yb of [0.45, 1.6, h - 0.95]) P.add('offwhite', new THREE.BoxGeometry(0.56, 0.3, 0.56).rotateY(F.ang).translate(p[0], y0 + PL + yb, p[1]));
    P.add('offwhite', new THREE.BoxGeometry(0.85, 0.3, 0.85).rotateY(F.ang).translate(p[0], y0 + ROOF - 0.15, p[1]));
  };
  const nf = Math.max(3, Math.round((W - 1) / 2.6));
  for (let k = 0; k <= nf; k++) pillar(-W / 2 + 0.5 + (k * (W - 1)) / nf, 0.5);
  const ns = Math.max(3, Math.round((D - 3.5) / 2.8));
  for (const s of [-1, 1]) for (let k = 1; k <= ns; k++) pillar(s * (W / 2 - 0.5), 0.5 + (k * (D - 3.5)) / ns);
  // the roof slab over hall and verandah, its fascia and a low parapet
  boxF(P, 'white', F, -W / 2 - 0.5, -0.5, W / 2 + 0.5, D + 0.4, y0 + ROOF, y0 + ROOF + 0.4);
  const ring: V2[] = [F.at(-W / 2 - 0.35, -0.35), F.at(W / 2 + 0.35, -0.35), F.at(W / 2 + 0.35, D + 0.25), F.at(-W / 2 - 0.35, D + 0.25)];
  for (let i = 0; i < 4; i++) P.beam('white', ring[i], ring[(i + 1) % 4], y0 + ROOF + 0.4, y0 + ROOF + 0.9, 0.22);
  // the name tower over the entrance, its stepped top and kalasam
  const yT = y0 + ROOF + 0.4;
  boxF(P, 'white', F, -2.6, -0.1, 2.6, 2.9, yT, yT + 2.1);
  boxF(P, 'offwhite', F, -2.85, -0.3, 2.85, 3.1, yT + 2.1, yT + 2.35);
  boxF(P, 'white', F, -1.8, 0.4, 1.8, 2.4, yT + 2.35, yT + 3.0);
  const kp = F.at(0, 1.4);
  P.add('gold', lathe([[0.001, 0], [0.28, 0.06], [0.33, 0.28], [0.16, 0.5], [0.07, 0.7], [0.11, 0.82], [0.02, 1.15]], 6).translate(kp[0], yT + 3.0, kp[1]));
  const np = F.at(0, -0.12);
  sign('தியாகிகள் மணிமண்டபம்', np[0], yT + 1.05, np[1], F.ang, 0.52, 4.8);
  // small white domes on the front corners of the roof
  for (const s of [-1, 1]) {
    const p = F.at(s * (W / 2 - 0.6), 0.6);
    P.add('white', new THREE.BoxGeometry(1.1, 0.7, 1.1).rotateY(F.ang).translate(p[0], yT + 0.35, p[1]));
    P.add('white', lathe(domeProf(0.62, 0.75, 'bulb', 4), 8).translate(p[0], yT + 0.7, p[1]));
  }
  // the entrance: glazed doors behind the verandah, red steps up to the plinth, windows along the hall
  panelF(P, 'darkGlass', F, 0, V - 0.02, y0 + PL + 1.4, 2.2, 2.8);
  panelF(P, 'bronze', F, 0, V - 0.03, y0 + PL + 1.4, 2.6, 3.1);
  for (const u of [-W / 2 + V + 1.4, W / 2 - V - 1.4]) panelF(P, 'darkGlass', F, u, V - 0.02, y0 + PL + 1.6, 1.2, 1.6);
  for (let i = 0; i < 4; i++) boxF(P, 'templeRed', F, -2.0, -1.6 + i * 0.4, 2.0, -1.2 + i * 0.4, y0 - 0.5, y0 + (PL * (i + 1)) / 4);
}

/** V. O. Chidambaranar's chekku in its open pavilion: white pillars, a flat roof, a railing, the press and his bust. */
function chekkuPavilion(P: Parts, F: Front, y0: number) {
  const W = F.W, D = F.D, top = y0 + 3.0;
  boxF(P, 'granite', F, -W / 2, 0, W / 2, D, y0 - 0.6, y0 + 0.4);
  for (const [u, d] of [[-W / 2 + 0.3, 0.3], [W / 2 - 0.3, 0.3], [W / 2 - 0.3, D - 0.3], [-W / 2 + 0.3, D - 0.3], [0, 0.3], [0, D - 0.3]] as [number, number][]) {
    const p = F.at(u, d);
    P.add('white', new THREE.BoxGeometry(0.4, top - y0 - 0.4, 0.4).rotateY(F.ang).translate(p[0], (top + y0 + 0.4) / 2, p[1]));
  }
  boxF(P, 'white', F, -W / 2 - 0.3, -0.3, W / 2 + 0.3, D + 0.3, top, top + 0.35);
  const ring: V2[] = [F.at(-W / 2 + 0.3, 0.3), F.at(W / 2 - 0.3, 0.3), F.at(W / 2 - 0.3, D - 0.3), F.at(-W / 2 + 0.3, D - 0.3)];
  for (let i = 0; i < 4; i++) {
    P.beam('steel', ring[i], ring[(i + 1) % 4], y0 + 1.25, y0 + 1.3, 0.05);
    P.beam('steel', ring[i], ring[(i + 1) % 4], y0 + 0.8, y0 + 0.84, 0.04);
  }
  // the press: the mortar, the pestle shaft leaning out of it and the long horizontal sweep to which he was yoked
  const c = F.at(0.6, D / 2), yb = y0 + 0.4;
  P.add('bronze', flat(new THREE.CylinderGeometry(0.42, 0.5, 0.95, 10)).translate(c[0], yb + 0.475, c[1]));
  const tip = F.at(0.6 - 1.2, D / 2 - 0.4);
  tube(P, 'black', [[c[0], yb + 0.8, c[1]], [tip[0], yb + 2.6, tip[1]]], [0.09, 0.08], 6);
  const s0 = F.at(0.6, D / 2), s1 = F.at(-W / 2 + 0.9, D / 2 + 0.6);
  P.beam('black', s0, s1, yb + 0.5, yb + 0.68, 0.18);
  const sp = F.at(-W / 2 + 1.1, D / 2 + 0.55);
  P.box('black', sp[0] - 0.08, yb, sp[1] - 0.08, sp[0] + 0.08, yb + 0.55, sp[1] + 0.08);
  // his bust (2023) on a red granite pedestal at the pavilion's front
  const bp = F.at(W / 2 - 1.4, 1.3);
  P.box('templeRed', bp[0] - 0.4, yb, bp[1] - 0.4, bp[0] + 0.4, yb + 1.25, bp[1] + 0.4);
  P.add('bronze', flat(new THREE.SphereGeometry(1, 7, 5)).scale(0.42, 0.3, 0.26).translate(bp[0], yb + 1.5, bp[1]));
  P.add('bronze', flat(new THREE.SphereGeometry(0.17, 7, 5)).scale(1, 1.15, 1).translate(bp[0], yb + 1.92, bp[1]));
  P.add('bronze', flat(new THREE.CylinderGeometry(0.18, 0.19, 0.16, 8)).translate(bp[0], yb + 2.1, bp[1]));   // his turban
}

/** A plain two-storey block on an outline (the Cancer Institute building in the union): cream walls, a red roof. */
function pavilionBlock(P: Parts, ring: V2[], y0: number, h: number) {
  P.add('cream', prism(ring, y0 - 1.0, y0 + h));
  P.add('white', prism(insetRing(ring, -0.15), y0 + h - 0.35, y0 + h));
  P.add('roofRed', prism(insetRing(ring, 0.2), y0 + h, y0 + h + 0.05));
  for (const e of edges(ring)) {
    const n = Math.floor(e.L / 3.2);
    for (let k = 0; k < n; k++) for (const fy of [1.6, 4.6]) {
      if (fy > h - 0.8) continue;
      const u = ((k + 0.5) * e.L) / n, p: V2 = [e.a[0] + e.t[0] * u + e.n[0] * 0.03, e.a[1] + e.t[1] * u + e.n[1] * 0.03];
      P.add('darkGlass', new THREE.PlaneGeometry(1.3, 1.2).rotateY(e.ang).translate(p[0], y0 + fy, p[1]));
    }
  }
}

/** The jali edge running down one long side of a front's frame (s = -1 left, +1 right), its normal outward. */
function edgeAlong(F: Front, s: number): Edge {
  const a = F.at(s * F.W / 2, 0), b = F.at(s * F.W / 2, F.D), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: V2 = [F.t[0] * s, F.t[1] * s];
  return { a, b, L, t, n, ang: Math.atan2(n[0], n[1]) };
}
