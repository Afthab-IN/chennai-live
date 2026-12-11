// San Thome Basilica (St Thomas Cathedral Basilica, National Shrine of St Thomas), Santhome, Mylapore.
// The Portuguese church of 1523 over the tomb of the apostle was demolished in 1893 and the present church built in
// Gothic Revival style to the designs of Captain J. A. Power, a retired Royal Engineers officer and parishioner,
// under Bishop Henrique Reed da Silva; it was blessed on 1 April 1896, made a minor basilica in 1956 and a national
// shrine in 2006. White plaster throughout, with terracotta (Mangalore) tiled roofs.
//
// Form, from the photographs and the parish history: an aisled nave (112 ft long, 33 ft wide inside, ceiling 36.5 ft)
// with a pinnacled, balustraded aisle and clerestory on each side; a transept whose gables each carry a large
// tracery window with a rose above; a sanctuary (62 ft by 33 ft) ending in a three-sided apse whose east windows hold
// the Mayer & Co. (Munich) stained glass of Christ appearing to St Thomas; flat-roofed chapels either side of the
// sanctuary (the Perpetual Adoration Chapel on the north). The main tower stands at the south-west corner beside the
// gabled west front: four stages with angle buttresses, a pierced balustrade, four corner pinnacles, an octagonal
// belfry with oculi, gablets and an octagonal spire whose cross top is 155 ft (47.2 m) above the ground. The second,
// smaller tower (a slender flèche over the crossing) marks the place of the tomb; the tomb itself lies in the
// underground chapel built in 2004, 72 ft by 20 ft, reached from behind the church through a lobby.
//
// MAPPED (OSM, read from the record at build time where they are points):
//  - the plan follows the church outline w1115403900 (west porch, nave and aisles, the SW tower and NW porch
//    projections, the transept, the chancel with its three-sided apse and the two chamfered east chapels); the
//    outline's corners are copied into the plan constants below;
//  - the tall striped mast with its cross (n10201022791, "St Thomas Cathedral Basilica Cross"), the flagpole
//    (n10201022793), the artwork (n10201022792) and the Tomb of St. Thomas point (n3830286330), from the record.
// ILLUSTRATED: every height except the spire's 155 ft (aisle 6.6 m, walls 13.5 m, ridge 19.6 m, tower 21.5 m to the
// balustrade, flèche about 31 m to its cross), the bay rhythm, the window, rose, crocket and pinnacle counts, the
// narthex doorways and the gabled south doorway beside the tower (both from the photographs), the crypt entrance
// porch at the back of the north chapel (its place from the parish description: the lobby lies behind the altar
// towards the north end, entered from behind the church), the mast height and the artwork's figure.
// Sources: santhomechurch.org (Our History; Our Tomb Chapel); Archdiocese of Madras-Mylapore parish page (cross on the
// spire 155 ft above ground); Wikipedia "St. Thomas Cathedral Basilica, Chennai"; Wikimedia Commons photographs
// (front, side, spire, aerial and night aerial views, 2009 to 2024); Google satellite view (roof plan).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, archShape, prism, type V2 } from './_towers';
import { Tris, statue } from './_saracenic';
import {
  type Face, balustrade, balustradeRect, bar, cross, gable, hipFan, lancet, lancets, oct, pin, pitch, rose, spire8, turret8,
} from './_gothic';

// ------------------------------------------------------------------------------- plan (model frame, from OSM)
// +x runs east along the nave, +z is south. The church axis sits at z = AX.
const AX = -0.25;
const HW = 6.3;                       // half width of the nave and sanctuary vessel (12.6 m outside)
const ZN = AX - HW, ZS = AX + HW;     // vessel walls
const XW = -31.1;                     // west wall of the nave
const XC0 = 1.0, XC1 = 13.1;          // the crossing / transept
const XA = 27.5, XE = 31.0;           // start of the apse, east face
const AIS_N = -8.9, AIS_S = 9.4;      // aisle outer walls
const TR_N = -17.6, TR_S = 16.8;      // transept gable walls
const TOWER = { x0: -31.1, x1: -22.6, z0: 5.5, z1: 14.0 };
const NARTHEX = { x0: -35.0, x1: XW, z0: -7.3, z1: 7.2 };
const NW_PORCH = { x0: -30.4, x1: -23.2, z0: -10.6, z1: AIS_N };
/** the flat-roofed chapels either side of the sanctuary, with their chamfered east ends (OSM corners) */
const CHAPEL_N: V2[] = [[XC1, -8.4], [23.9, -8.4], [26.6, -10.4], [26.6, -15.3], [24.1, TR_N], [XC1, TR_N]];
const CHAPEL_S: V2[] = [[XC1, 8.9], [24.5, 8.9], [27.3, 10.7], [27.5, 14.6], [24.2, TR_S], [XC1, TR_S]];

// ------------------------------------------------------------------------------- heights (illustrated)
const H_PL = 0.6;          // plinth / floor
const H_AIS = 6.6;         // aisle wall head
const H_WALL = 13.5;       // clerestory and transept wall head
const H_RIDGE = 19.6;      // roof ridge
const H_CHAP = 8.2;        // east chapels
const H_TOWER = 21.5;      // tower shaft to the balustrade
const SPIRE_TOP = 45.6;    // spire apex; the cross reaches 47.2 m (155 ft)
const FLECHE = 7.05;       // x of the crossing flèche
const S_DOOR_X = TOWER.x1 + 2.3; // the gabled south doorway beside the tower

const BAYS = 8;
const BW = (XC0 - XW) / BAYS;

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit);
  const T = new Tris();
  const W: MatName = 'white', TR: MatName = 'offwhite', GL: MatName = 'windowLit', RF: MatName = 'terracotta', DOOR: MatName = 'brick';
  const BAL = { mat: W, cop: TR, hole: 'darkGlass' as MatName };
  const box = (m: MatName, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => P.box(m, x0, y0, z0, x1, y1, z1);
  const band = (x0: number, z0: number, x1: number, z1: number, y: number, h = 0.32, d = 0.14) => box(TR, x0 - d, y, z0 - d, x1 + d, y + h, z1 + d);

  // ---------------------------------------------------------------- plinth
  const plinth = (x0: number, z0: number, x1: number, z1: number) => box(TR, x0 - 0.3, -1.5, z0 - 0.3, x1 + 0.3, H_PL, z1 + 0.3);
  plinth(XW, AIS_N, XC0, AIS_S);
  plinth(XC0, TR_N, XC1, TR_S);
  plinth(XC1, ZN, XA, ZS);
  plinth(NARTHEX.x0, NARTHEX.z0, NARTHEX.x1, NARTHEX.z1);
  plinth(TOWER.x0, TOWER.z0, TOWER.x1, TOWER.z1);
  plinth(NW_PORCH.x0, NW_PORCH.z0, NW_PORCH.x1, NW_PORCH.z1);
  const apse: V2[] = [[XA, ZN], [XE, AX - 3.2], [XE, AX + 3.2], [XA, ZS]];
  P.add(TR, prism([[XA - 0.5, ZN - 0.3], [XE + 0.3, AX - 3.4], [XE + 0.3, AX + 3.4], [XA - 0.5, ZS + 0.3]], -1.5, H_PL));
  for (const ch of [CHAPEL_N, CHAPEL_S]) P.add(TR, prism(ch, -1.5, H_PL));

  // ---------------------------------------------------------------- walls
  box(W, XW, H_PL, ZN, XA, H_WALL, ZS);                    // nave, crossing and sanctuary vessel
  box(W, XC0, H_PL, TR_N, XC1, H_WALL, TR_S);              // transept
  P.add(W, prism(apse, H_PL, H_WALL));                      // three-sided apse
  box(W, XW, H_PL, AIS_N, XC0, H_AIS, ZN);                 // north aisle
  box(W, TOWER.x1, H_PL, ZS, XC0, H_AIS, AIS_S);           // south aisle (east of the tower)
  for (const ch of [CHAPEL_N, CHAPEL_S]) P.add(W, prism(ch, H_PL, H_CHAP));
  // cornices
  band(XW, ZN, XA, ZS, H_WALL - 0.3);
  band(XC0, TR_N, XC1, TR_S, H_WALL - 0.3);
  band(XW, AIS_N, XC0, ZN, H_AIS - 0.3);
  band(TOWER.x1, ZS, XC0, AIS_S, H_AIS - 0.3);
  band(XW, ZN, XA, ZS, H_PL, 0.4, 0.08);
  // string course under the clerestory windows
  band(XW, ZN, XA, ZS, 8.4, 0.22, 0.08);
  P.add(TR, prism([[XA, ZN - 0.12], [XE + 0.12, AX - 3.3], [XE + 0.12, AX + 3.3], [XA, ZS + 0.12]], H_WALL - 0.3, H_WALL));
  for (const ch of [CHAPEL_N, CHAPEL_S]) {
    // a coping round each chapel's flat roof
    const c = ch.map(([x, z]) => [x, z] as V2);
    P.add(TR, prism(c, H_CHAP - 0.25, H_CHAP));
  }

  // ---------------------------------------------------------------- roofs (terracotta tiles)
  pitch(T, RF, XW + 0.3, ZN + 0.25, 24.7, ZS - 0.25, H_WALL + 0.1, H_RIDGE, 'x');
  pitch(T, RF, XC0 + 0.25, TR_N + 0.3, XC1 - 0.25, TR_S - 0.3, H_WALL + 0.1, H_RIDGE, 'z');
  // the apse hip: the north and south slopes run on to x = XA, then fan round the three apse faces
  hipFan(T, RF, [[24.7, ZN + 0.25], [XA, ZN + 0.25], [XE - 0.3, AX - 3.05], [XE - 0.3, AX + 3.05], [XA, ZS - 0.25], [24.7, ZS - 0.25]],
    H_WALL + 0.1, [24.7, H_RIDGE, AX]);
  // ridge and hip tiles
  const RC: MatName = 'roofRed';
  box(RC, XW + 0.3, H_RIDGE - 0.12, AX - 0.2, 24.7, H_RIDGE + 0.16, AX + 0.2);
  box(RC, (XC0 + XC1) / 2 - 0.2, H_RIDGE - 0.12, TR_N + 0.3, (XC0 + XC1) / 2 + 0.2, H_RIDGE + 0.16, TR_S - 0.3);
  for (const [hx, hz] of [[XA, ZN + 0.25], [XE - 0.3, AX - 3.05], [XE - 0.3, AX + 3.05], [XA, ZS - 0.25]] as V2[]) {
    bar(P, RC, [24.7, H_RIDGE + 0.05, AX], [hx, H_WALL + 0.2, hz], 0.32, 0.22);
  }
  // flat terraces of the aisles and chapels (just above the wall heads)
  box(TR, XW + 0.2, H_AIS + 0.02, AIS_N + 0.2, XC0, H_AIS + 0.06, ZN);
  box(TR, TOWER.x1, H_AIS + 0.02, ZS, XC0, H_AIS + 0.06, AIS_S - 0.2);

  // ---------------------------------------------------------------- balustrades
  const BH = 0.8;
  balustrade(P, [XW, AIS_N + 0.12], [XC0, AIS_N + 0.12], H_AIS, BH, BAL);
  balustrade(P, [XW + 0.12, AIS_N], [XW + 0.12, ZN], H_AIS, BH, BAL);
  balustrade(P, [TOWER.x1, AIS_S - 0.12], [XC0, AIS_S - 0.12], H_AIS, BH, BAL);
  for (const z of [ZN + 0.12, ZS - 0.12]) {
    balustrade(P, [XW + 0.6, z], [XC0, z], H_WALL, BH, BAL);
    balustrade(P, [XC1, z], [XA, z], H_WALL, BH, BAL);
  }
  for (const x of [XC0 + 0.12, XC1 - 0.12]) {
    balustrade(P, [x, TR_N + 0.6], [x, ZN], H_WALL, BH, BAL);
    balustrade(P, [x, ZS], [x, TR_S - 0.6], H_WALL, BH, BAL);
  }
  for (const ch of [CHAPEL_N, CHAPEL_S]) {
    for (let i = 0; i < ch.length; i++) {
      const a = ch[i], b = ch[(i + 1) % ch.length];
      if (Math.abs(a[0] - XC1) < 0.01 && Math.abs(b[0] - XC1) < 0.01) continue; // against the transept
      const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
      const zc = ch === CHAPEL_N ? -13 : 12.8, k = 0.12 / Math.max(0.01, Math.hypot(cx - 20, cz - zc));
      const sh = (p: V2): V2 => [p[0] + (20 - cx) * k, p[1] + (zc - cz) * k];
      balustrade(P, sh(a), sh(b), H_CHAP, 0.7, BAL);
    }
  }

  // ---------------------------------------------------------------- buttresses and pinnacles along the nave
  for (let i = 1; i < BAYS; i++) {
    const x = XW + i * BW;
    // aisle buttresses with their pinnacles
    box(W, x - 0.35, H_PL, AIS_N - 0.55, x + 0.35, H_AIS + 0.2, AIS_N);
    pin(P, W, x, AIS_N - 0.2, 0.26, H_AIS + 0.2, H_AIS + 1.5, 1.5);
    if (x > TOWER.x1 + 0.5) {
      box(W, x - 0.35, H_PL, AIS_S, x + 0.35, H_AIS + 0.2, AIS_S + 0.55);
      pin(P, W, x, AIS_S + 0.2, 0.26, H_AIS + 0.2, H_AIS + 1.5, 1.5);
    }
    // clerestory buttresses rising above the balustrade
    box(W, x - 0.3, H_AIS, ZN - 0.4, x + 0.3, H_WALL + 0.25, ZN);
    pin(P, W, x, ZN - 0.15, 0.24, H_WALL + 0.25, H_WALL + 1.6, 1.7);
    if (x > TOWER.x1 + 0.5) {
      box(W, x - 0.3, H_AIS, ZS, x + 0.3, H_WALL + 0.25, ZS + 0.4);
      pin(P, W, x, ZS + 0.15, 0.24, H_WALL + 0.25, H_WALL + 1.6, 1.7);
    }
  }
  // pinnacles at the aisle corners and along the sanctuary walls above the chapels
  pin(P, W, XW + 0.3, AIS_N + 0.3, 0.3, H_AIS + 0.2, H_AIS + 1.6, 1.6);
  for (const x of [XC1 + 0.3, 17.9, 22.7, XA - 0.3]) {
    pin(P, W, x, ZN - 0.1, 0.24, H_WALL + 0.25, H_WALL + 1.6, 1.7);
    pin(P, W, x, ZS + 0.1, 0.24, H_WALL + 0.25, H_WALL + 1.6, 1.7);
  }
  // apse corner buttresses with pinnacles
  for (const [x, z] of [[XE, AX - 3.2], [XE, AX + 3.2]] as V2[]) {
    box(W, x - 0.45, H_PL, z - 0.45, x + 0.45, H_WALL - 0.3, z + 0.45);
    pin(P, W, x, z, 0.3, H_WALL - 0.3, H_WALL + 1.4, 2.0);
  }
  // pinnacles round the chapel parapets
  for (const ch of [CHAPEL_N, CHAPEL_S]) {
    for (const [x, z] of ch) {
      if (Math.abs(x - XC1) < 0.01) continue;
      pin(P, W, x, z, 0.26, H_CHAP, H_CHAP + 1.4, 1.4);
    }
    const zo = ch === CHAPEL_N ? TR_N : TR_S;
    for (const x of [16.7, 20.4]) {
      box(W, x - 0.32, H_PL, zo - (zo < 0 ? 0.5 : 0), x + 0.32, H_CHAP - 0.1, zo + (zo > 0 ? 0.5 : 0));
      pin(P, W, x, zo + (zo < 0 ? -0.2 : 0.2), 0.24, H_CHAP, H_CHAP + 1.4, 1.4);
    }
  }

  // ---------------------------------------------------------------- windows
  const LO = { frame: TR, fw: 0.2 } as const;
  for (let i = 0; i < BAYS; i++) {
    const x = XW + (i + 0.5) * BW;
    // clerestory (not where the tower stands against the south wall)
    lancet(P, GL, 'z-', ZN, x, 9.1, 1.45, 3.3, LO);
    if (x > TOWER.x1 + 0.8) lancet(P, GL, 'z+', ZS, x, 9.1, 1.45, 3.3, LO);
    // aisles: pointed doorways in two bays, tall windows elsewhere
    const door = i === 1 || i === 5;
    if (door) lancet(P, DOOR, 'z-', AIS_N, x, H_PL, 1.8, 3.9, LO);
    else lancet(P, GL, 'z-', AIS_N, x, 1.9, 1.6, 3.5, LO);
    if (x > TOWER.x1 + 0.8 && Math.abs(x - S_DOOR_X) > 2.2) {
      if (door) lancet(P, DOOR, 'z+', AIS_S, x, H_PL, 1.8, 3.9, LO);
      else lancet(P, GL, 'z+', AIS_S, x, 1.9, 1.6, 3.5, LO);
    }
  }
  // sanctuary clerestory above the chapels
  for (const x of [15.5, 20.3, 25.1]) {
    lancet(P, GL, 'z-', ZN, x, 9.3, 1.4, 3.3, LO);
    lancet(P, GL, 'z+', ZS, x, 9.3, 1.4, 3.3, LO);
  }
  // the apse: the great east window (Mayer of Munich glass) and tall lancets on the canted faces
  lancet(P, GL, 'x+', XE, AX, 4.2, 3.0, 7.4, { frame: TR, fw: 0.3 });
  for (const s of [-0.7, 0, 0.7]) box(TR, XE + 0.08, 4.2, AX + s - 0.05, XE + 0.12, 9.6, AX + s + 0.05);
  for (const side of [-1, 1]) {
    const a = apse[side < 0 ? 0 : 3], b = apse[side < 0 ? 1 : 2];
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const n: V2 = side < 0 ? [Math.sin(ang), -Math.cos(ang)] : [-Math.sin(ang), Math.cos(ang)];
    const fa = Math.atan2(n[0], n[1]);
    const g = new THREE.ShapeGeometry(archShape(1.5, 6.0, 1.6, 4), 1).rotateY(fa).translate(mx + n[0] * 0.07, 5.0, mz + n[1] * 0.07);
    P.add(GL, g);
    P.add(TR, new THREE.ShapeGeometry(archShape(1.9, 6.4, 1.6, 4), 1).rotateY(fa).translate(mx + n[0] * 0.04, 4.9, mz + n[1] * 0.04));
  }
  // transept arms: windows in the side walls
  for (const [face, x] of [['x-', XC0], ['x+', XC1]] as [Face, number][]) {
    const sill = face === 'x+' ? 9.1 : 3.6, h = face === 'x+' ? 3.3 : 6.2;
    lancet(P, GL, face, x, (TR_N + AIS_N) / 2 - 0.6, sill, 1.5, h, LO);
    lancet(P, GL, face, x, (AIS_S + TR_S) / 2 + 0.6, sill, 1.5, h, LO);
  }
  // chapels: windows on the outer faces
  for (const x of [15.0, 18.6, 22.2]) {
    lancet(P, GL, 'z-', TR_N, x, 2.2, 1.4, 3.6, LO);
    lancet(P, GL, 'z+', TR_S, x, 2.2, 1.4, 3.6, LO);
  }
  lancet(P, GL, 'x+', 26.6, -12.85, 2.2, 1.4, 3.6, LO);
  lancet(P, GL, 'x+', 27.5, 12.65, 2.2, 1.4, 3.6, LO);
  // light wells over the south chapel rooms (four small lanterns, from the satellite view)
  for (let i = 0; i < 4; i++) {
    const x = 14.6 + i * 2.6;
    box(TR, x - 0.95, H_CHAP, 11.2, x + 0.95, H_CHAP + 0.9, 14.9);
    box(GL, x - 0.8, H_CHAP + 0.9, 11.35, x + 0.8, H_CHAP + 0.95, 14.75);
  }
  box(TR, 15.0, H_CHAP, -15.6, 24.0, H_CHAP + 0.5, -10.4); // raised middle of the Adoration Chapel roof

  // ---------------------------------------------------------------- the transept gables: great window and rose
  for (const [face, zc] of [['z-', TR_N], ['z+', TR_S]] as [Face, number][]) {
    const ap = gable(P, W, face, zc, XC0, XC1, H_WALL, H_RIDGE + 0.6, 0.6, { cop: TR, crockets: 5 });
    cross(P, 'lamp', ap[0], ap[1], ap[2], 1.6, 0);
    const um = (XC0 + XC1) / 2;
    lancet(P, GL, face, zc, um, 4.4, 4.2, 7.9, { frame: TR, fw: 0.32, point: 1.4 });
    for (const s of [-1.05, 0, 1.05]) box(TR, um + s - 0.06, 4.4, zc + (face === 'z+' ? 0.06 : -0.12), um + s + 0.06, 10.1, zc + (face === 'z+' ? 0.12 : -0.06));
    rose(P, face, zc, um, 15.6, 1.15, { glass: GL, frame: TR, spokes: 6 });
    lancet(P, DOOR, face, zc, um, H_PL, 1.9, 3.3, { frame: TR, fw: 0.2 });
    // the octagonal turrets at the gable corners
    for (const x of [XC0, XC1]) turret8(P, W, x, zc, H_PL, 15.6, 0.75, 3.4, { bands: [H_AIS - 0.3, H_WALL - 0.3], trim: TR, slits: GL });
  }

  // ---------------------------------------------------------------- the west front
  {
    const ap = gable(P, W, 'x-', XW, ZN, ZS, H_WALL, H_RIDGE + 0.6, 0.7, { cop: TR, crockets: 6 });
    cross(P, 'lamp', ap[0], ap[1], ap[2], 1.8, Math.PI / 2);
    // three tall lancets over the narthex, a small one in the gable
    lancet(P, GL, 'x-', XW, AX, 7.0, 1.7, 6.6, { frame: TR, fw: 0.28 });
    lancets(P, GL, 'x-', XW, AX, 7.0, 1.45, 5.6, 2, 5.0, { frame: TR, fw: 0.26 });
    lancet(P, GL, 'x-', XW, AX, 15.2, 0.8, 2.0, { frame: TR, fw: 0.16 });
    // corner turrets: the north-west one, and the one between the gable and the tower
    turret8(P, W, XW - 0.2, ZN - 0.1, H_PL, 18.2, 0.95, 3.6, { bands: [H_AIS, H_WALL - 0.3], trim: TR, slits: GL });
    turret8(P, W, XW - 0.2, ZS - 0.35, H_PL, 18.6, 0.9, 3.8, { bands: [H_AIS, H_WALL - 0.3], trim: TR, slits: GL });
    // narthex: a low porch across the front with three gabled doorways
    const N = NARTHEX, NH = 6.4;
    box(W, N.x0, H_PL, N.z0, N.x1, NH, N.z1);
    band(N.x0, N.z0, N.x1, N.z1, NH - 0.3);
    box(TR, N.x0 + 0.2, NH + 0.02, N.z0 + 0.2, N.x1, NH + 0.06, N.z1 - 0.2);
    balustradeRect(P, N.x0, N.z0, N.x1, N.z1, NH, 0.75, BAL, ['x+']);
    for (const [zc, w, gh] of [[AX, 3.3, 9.0], [AX - 4.6, 2.3, 7.8], [AX + 4.6, 2.3, 7.8]] as [number, number, number][]) {
      // each doorway sits in a gabled projection: a block with a solid gable whose roof runs back to the porch wall
      const gw = w + 1.4, dx = 0.9;
      box(W, N.x0 - dx, H_PL, zc - gw / 2, N.x0, NH - 0.6, zc + gw / 2);
      const a2 = gable(P, W, 'x-', N.x0 - dx, zc - gw / 2, zc + gw / 2, NH - 0.6, gh, dx + 0.3, { cop: TR, crockets: 2 });
      P.add(W, new THREE.ConeGeometry(0.18, 0.9, 4).translate(a2[0], a2[1] + 0.45, a2[2]));
      lancet(P, DOOR, 'x-', N.x0 - dx, zc, H_PL, w * 0.62, w * 1.45, { frame: TR, fw: 0.24 });
      lancet(P, TR, 'x-', N.x0 - dx, zc, NH - 0.2, w * 0.36, (gh - NH) * 0.55, {});
      for (const s of [-1, 1]) pin(P, W, N.x0 - dx + 0.2, zc + s * (gw / 2 + 0.05), 0.2, NH - 0.6, NH + 0.3, 1.2);
    }
    for (const z of [N.z0 + 0.25, N.z1 - 0.25]) pin(P, W, N.x0 + 0.25, z, 0.28, NH, NH + 1.0, 1.4);
    // steps up to the doors
    box('stone', N.x0 - 2.2, -1.5, N.z0 + 0.5, N.x0 - 0.5, 0.2, N.z1 - 0.5);
    box('stone', N.x0 - 1.3, 0.2, N.z0 + 0.5, N.x0 - 0.5, 0.45, N.z1 - 0.5);
  }

  // ---------------------------------------------------------------- the gabled south doorway beside the tower
  {
    // (from the photographs: a gabled door hood with a cross and an oculus on the south aisle, next to the tower)
    const xc = S_DOOR_X, w = 3.4;
    box(W, xc - w / 2, H_PL, AIS_S, xc + w / 2, H_AIS - 0.8, AIS_S + 0.7);
    const ap = gable(P, W, 'z+', AIS_S + 0.7, xc - w / 2, xc + w / 2, H_AIS - 0.8, H_AIS + 2.1, 0.7, { cop: TR, crockets: 2 });
    cross(P, 'lamp', ap[0], ap[1], ap[2], 1.0, 0, 0.09);
    lancet(P, DOOR, 'z+', AIS_S + 0.7, xc, H_PL, 1.6, 3.4, { frame: TR, fw: 0.22 });
    rose(P, 'z+', AIS_S + 0.7, xc, H_AIS + 0.25, 0.45, { glass: GL, frame: TR, spokes: 4 });
    for (const sx of [-1, 1]) pin(P, W, xc + sx * (w / 2 + 0.1), AIS_S + 0.45, 0.22, H_AIS - 0.8, H_AIS + 0.4, 1.3);
  }

  // ---------------------------------------------------------------- north-west porch
  {
    const N = NW_PORCH;
    box(W, N.x0, H_PL, N.z0, N.x1, H_AIS, N.z1);
    const um = (N.x0 + N.x1) / 2;
    const ap = gable(P, W, 'z-', N.z0, N.x0 + 0.6, N.x1 - 0.6, H_AIS - 0.4, 10.2, 0.6, { cop: TR, crockets: 3 });
    cross(P, 'lamp', ap[0], ap[1], ap[2], 1.1, 0);
    pitch(T, RF, N.x0 + 0.6, N.z0 + 0.3, N.x1 - 0.6, N.z1 + 0.6, H_AIS - 0.4, 10.0, 'z');
    lancet(P, DOOR, 'z-', N.z0, um, H_PL, 2.0, 3.8, { frame: TR, fw: 0.26 });
    rose(P, 'z-', N.z0, um, 7.4, 0.55, { glass: GL, frame: TR, spokes: 4 });
    for (const x of [N.x0 + 0.3, N.x1 - 0.3]) pin(P, W, x, N.z0 + 0.3, 0.3, H_AIS - 0.4, H_AIS + 1.0, 1.6);
  }

  // ---------------------------------------------------------------- the south-west tower and spire
  {
    const t = TOWER, cx = (t.x0 + t.x1) / 2, cz = (t.z0 + t.z1) / 2, hw = (t.x1 - t.x0) / 2;
    box(W, t.x0 + 0.35, H_PL, t.z0, t.x1 - 0.35, H_TOWER, t.z1 - 0.35);
    // angle buttresses at the free corners, stepping back at each stage
    const steps: [number, number, number][] = [[H_PL, 7.0, 0.95], [7.0, 13.4, 0.75], [13.4, 19.6, 0.55]];
    for (const [y0, y1, d] of steps) {
      // south-west corner (west face and south face), south-east corner (south face), north-west corner (west face)
      box(W, t.x0 + 0.35 - d, y0, t.z1 - 0.35 - 1.0, t.x0 + 0.35, y1, t.z1 - 0.35 + 0.0);
      box(W, t.x0 + 0.35, y0, t.z1 - 0.35, t.x0 + 1.35, y1, t.z1 - 0.35 + d);
      box(W, t.x1 - 1.35, y0, t.z1 - 0.35, t.x1 - 0.35, y1, t.z1 - 0.35 + d);
      box(W, t.x1 - 0.35, y0, t.z1 - 1.35, t.x1 - 0.35 + d, y1, t.z1 - 0.35);
      box(W, t.x0 + 0.35 - d, y0, t.z0 + 0.2, t.x0 + 0.35, y1, t.z0 + 1.2);
    }
    for (const y of [7.0, 13.4, 17.8]) band(t.x0 + 0.35, t.z0, t.x1 - 0.35, t.z1 - 0.35, y - 0.12, 0.3, 0.12);
    band(t.x0 + 0.35, t.z0, t.x1 - 0.35, t.z1 - 0.35, H_TOWER - 0.35, 0.4, 0.25);
    // the stages: a gabled doorway, three lancets, a pair of tall lancets, the belfry pair
    const faces: [Face, number, number][] = [['x-', t.x0 + 0.35, cz - 0.17], ['z+', t.z1 - 0.35, cx], ['x+', t.x1 - 0.35, cz - 0.17]];
    for (const [f, c, u] of faces) {
      if (f !== 'x+') {
        lancet(P, DOOR, f, c, u, H_PL, 1.9, 4.0, { frame: TR, fw: 0.3 });
        const ap = gable(P, W, f, c + (f === 'x-' ? -0.25 : 0.25), u - 1.6, u + 1.6, 4.9, 7.1, 0.4, { cop: TR, crockets: 2 });
        P.add(W, new THREE.ConeGeometry(0.14, 0.7, 4).translate(ap[0], ap[1] + 0.35, ap[2]));
      }
      lancets(P, GL, f, c, u, 8.0, 0.75, 4.2, 3, 1.25, { frame: TR, fw: 0.16 });
      lancets(P, GL, f, c, u, 14.0, 0.95, 3.2, 2, 1.7, { frame: TR, fw: 0.18 });
      lancets(P, 'darkGlass', f, c, u, 18.2, 0.85, 2.7, 2, 1.6, { frame: TR, fw: 0.16 });
    }
    lancets(P, 'darkGlass', 'z-', t.z0, cx, 18.2, 0.85, 2.7, 2, 1.6, { frame: TR, fw: 0.16 });
    // pierced balustrade, four corner pinnacles, the octagonal belfry, gablets and the spire
    balustradeRect(P, t.x0 + 0.1, t.z0 - 0.15, t.x1 - 0.1, t.z1 - 0.1, H_TOWER + 0.05, 0.95, { ...BAL, pitch: 0.55 });
    for (const [px, pz] of [[t.x0 + 0.65, t.z0 + 0.5], [t.x1 - 0.65, t.z0 + 0.5], [t.x0 + 0.65, t.z1 - 0.65], [t.x1 - 0.65, t.z1 - 0.65]] as V2[]) {
      turret8(P, W, px, pz, H_TOWER - 0.4, H_TOWER + 3.3, 0.7, 3.6, { bands: [H_TOWER + 1.4], trim: TR, slits: 'darkGlass' });
    }
    box(TR, cx - hw + 0.6, H_TOWER, cz - hw + 0.6, cx + hw - 0.6, H_TOWER + 0.3, cz + hw - 0.6);
    spire8(P, W, cx, cz - 0.17, H_TOWER + 0.3, 27.0, SPIRE_TOP, 2.85, {
      gh: 3.3, bands: [32.0, 38.0], trim: TR, openings: 'darkGlass', oculi: 'darkGlass',
    });
    // crockets climbing the spire's eight edges
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      for (let y = 31.0; y < SPIRE_TOP - 2.5; y += 1.9) {
        const r = 2.85 * 0.92 * (1 - (y - 27.0) / (SPIRE_TOP - 27.0)) + 0.12;
        P.add(W, new THREE.ConeGeometry(0.13, 0.42, 4).translate(cx + Math.sin(a) * r, y, cz - 0.17 + Math.cos(a) * r));
      }
    }
    // the cross on the spire: 155 ft (47.2 m) to its top
    cross(P, 'lamp', cx, SPIRE_TOP - 0.1, cz - 0.17, 47.2 - SPIRE_TOP + 0.1, Math.PI / 2, 0.16);
  }

  // ---------------------------------------------------------------- the flèche over the crossing (over the tomb)
  {
    const fx = FLECHE, fz = AX, b = 1.35, yb = H_RIDGE + 2.0;
    box(W, fx - b, H_RIDGE - 2.4, fz - b, fx + b, yb, fz + b);
    box(TR, fx - b - 0.15, yb - 0.25, fz - b - 0.15, fx + b + 0.15, yb + 0.05, fz + b + 0.15);
    balustradeRect(P, fx - b - 0.1, fz - b - 0.1, fx + b + 0.1, fz + b + 0.1, yb + 0.05, 0.55, { ...BAL, pitch: 0.45, t: 0.16 });
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pin(P, W, fx + dx * (b - 0.05), fz + dz * (b - 0.05), 0.17, yb, yb + 1.0, 1.5);
    for (const f of ['x-', 'x+', 'z-', 'z+'] as Face[]) {
      const c = f[0] === 'x' ? fx + (f === 'x+' ? b : -b) : fz + (f === 'z+' ? b : -b);
      lancet(P, 'darkGlass', f, c, f[0] === 'x' ? fz : fx, H_RIDGE - 0.3, 0.65, 1.9, { frame: TR, fw: 0.12 });
    }
    spire8(P, W, fx, fz, yb + 0.05, yb + 3.4, 30.6, 1.15, { gh: 1.7, trim: TR, openings: 'darkGlass', bands: [27.2] });
    cross(P, 'lamp', fx, 30.5, fz, 1.3, Math.PI / 2, 0.1);
  }

  // ---------------------------------------------------------------- crypt entrance behind the north chapel
  {
    // illustrated: a small gabled porch with a stair going down to the lobby of the underground tomb chapel
    const x0 = 26.6, x1 = 29.4, z0 = -14.4, z1 = -11.3, zm = (z0 + z1) / 2;
    box(W, x0, H_PL, z0, x1, 3.6, z1);
    const ap = gable(P, W, 'x+', x1, z0, z1, 3.4, 5.0, 0.4, { cop: TR, crockets: 1 });
    cross(P, 'lamp', ap[0], ap[1], ap[2], 0.8, Math.PI / 2, 0.08);
    pitch(T, RF, x0, z0 + 0.1, x1 - 0.2, z1 - 0.1, 3.4, 4.9, 'x');
    lancet(P, 'darkGlass', 'x+', x1, zm, -0.4, 1.5, 2.9, { frame: TR, fw: 0.2 });
    for (let i = 0; i < 4; i++) box('stone', x1 + 0.3 * i, -1.5, zm - 0.8, x1 + 0.3 * (i + 1), 0.45 - i * 0.28, zm + 0.8);
  }

  // ---------------------------------------------------------------- the mapped points round the church
  // each stands on the record's terrain (kit.groundAt, the ground the tiles draw)
  const yAt = (p: V2) => kit.groundAt(lm, p[0], p[1]);
  // the tall striped mast with its cross (n10201022791), south-west of the tower
  const mast = kit.feature(lm, 'n10201022791');
  if (mast?.pt) {
    const [mx, mz] = mast.pt, y0 = yAt(mast.pt);
    box('stone', mx - 0.9, y0 - 1.0, mz - 0.9, mx + 0.9, y0 + 0.5, mz + 0.9);
    box('stone', mx - 0.6, y0 + 0.5, mz - 0.6, mx + 0.6, y0 + 1.3, mz + 0.6);
    const H = 17.0;
    let y = y0 + 1.3, k = 0;
    while (y < y0 + H) {
      const r = 0.26 - ((y - y0) / H) * 0.08, seg = k % 2 === 0 ? 0.5 : 0.14;
      P.add(k % 2 === 0 ? 'gold' : 'darkSteel', oct(r, y, Math.min(y0 + H, y + seg), mx, mz, true));
      y += seg; k++;
    }
    cross(P, 'lamp', mx, y0 + H, mz, 1.4, Math.PI / 2, 0.12);
  }
  // the flagpole (n10201022793) on the north side
  const flag = kit.feature(lm, 'n10201022793');
  if (flag?.pt) {
    const [fx, fz] = flag.pt, y0 = yAt(flag.pt);
    box('stone', fx - 0.6, y0 - 1.0, fz - 0.6, fx + 0.6, y0 + 0.45, fz + 0.6);
    P.add('steel', oct(0.09, y0 + 0.45, y0 + 11.5, fx, fz, true, 0.06));
    P.add('gold', new THREE.SphereGeometry(0.15, 6, 4).translate(fx, y0 + 11.6, fz));
  }
  // the artwork (n10201022792) at the north-west corner: a white figure on a pedestal
  const art = kit.feature(lm, 'n10201022792');
  if (art?.pt) statue(P, art.pt[0], art.pt[1], yAt(art.pt), -Math.PI / 2, { base: 0.75, die: 1.1, fig: 2.1, stone: 'offwhite', body: 'white', pose: 'raised' });

  T.flush(P);
  const meshes = P.build(group);
  for (const [name, k] of [['white', 0.55], ['offwhite', 0.45]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  const tomb = kit.feature(lm, 'n3830286330');
  return {
    group,
    notes: 'Plan from the OSM church outline w1115403900 (west porch, nave and aisles, south-west tower, transept, three-sided '
      + 'apse and the two east chapels); the mast with its cross, the flagpole and the artwork stand on their mapped points'
      + (tomb ? ', and the Tomb of St. Thomas point lies under the sanctuary' : '') + '. The spire is 155 ft (47.2 m) to the top of its cross '
      + 'as the parish gives it; the other heights, the bay rhythm and the crypt entrance porch are illustrated from photographs.',
  };
}
