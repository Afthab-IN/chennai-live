// Luz Church (Church of Our Lady of Light, Nossa Senhora da Luz), Luz Church Road, Mylapore. Built by Portuguese
// Franciscan missionaries: the stone over the door is dated 1516 (a Portuguese plaque by the entrance credits a friar
// Pedro), making it one of the oldest churches in Chennai. A small cruciform church under red Mangalore-tiled roofs,
// entered from the east through a frontispiece of two tiers and a curvilinear (baroque) gable: cream walls, white
// pilasters and cornices, salmon-pink panels, a salmon sunburst in the gable round the triangle of the tetragrammaton,
// scrolls at the gable's shoulders, four obelisk pinnacles and a dark red cross.
//
// MAPPED (read from the record at build time):
//  - the church outline w1419893342 (self suppression): the nave, the transept and the short projection at the west
//    end are measured from its corners; the facade stands on its east edge (the church faces east, onto the forecourt:
//    the 2009 morning photograph lights the front from the east, and the satellite view shows the white frontispiece at
//    the east end of the cross-shaped red roof).
// ILLUSTRATED: every height (eaves 5.2 m, ridges 7.6 m, frontispiece 4.6 m and 7.4 m tiers, gable top 10.9 m, cross top
// 13.7 m, scaled from the 2009 photograph with a person and the 10 m width of the mapped front), the panel and pilaster
// rhythm, the lean-to south aisle (seen in the photograph and as a pale roof in the satellite view, not in OSM), the side
// windows, the two lamp posts and the flag mast in the forecourt (a tall thin shadow in the satellite view).
// Sources: Wikipedia "Our Lady of Light Church, Chennai" (1515 to 1516, tetragrammaton about 6 m up the front, gilded
// altars, powder-blue ceiling frescoes); catholicshrinebasilica.com and chennaites.com (1516 tablet, white front with
// coloured fringes); Wikimedia Commons "Luz church, Chennai.jpg" (24 January 2009); Esri World Imagery (roof plan).
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, MatName } from '../kit';
import { Parts, prism, type V2 } from './_towers';
import { Tris } from './_saracenic';
import { pin, pitch, lancet } from './_gothic';
import { Inst, urn } from './_classical';

/** fallback plan (model frame, +x east) if the outline is missing: nave, transept and west projection */
const FALLBACK: V2[] = [[-11.8, 5.3], [-10.4, 5.2], [-10.4, 10.6], [-3.7, 10.5], [-3.7, 5.2], [15.7, 5.0], [15.6, -5.2], [-3.6, -4.9], [-3.5, -10.7], [-10.5, -10.7], [-10.5, -4.8], [-11.7, -4.8]];

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const group = new THREE.Group();
  group.name = lm.key;
  const P = new Parts(kit), T = new Tris(), I = new Inst(kit);
  const ring = kit.ringLocal(lm).length >= 8 ? kit.ringLocal(lm) : FALLBACK;

  // ---------------------------------------------------------------- the plan, measured from the outline
  const xs = ring.map((p) => p[0]), xE = Math.max(...xs), xW = Math.min(...xs);
  const front = ring.filter((p) => p[0] > xE - 2.5);
  const zN0 = Math.min(...front.map((p) => p[1])), zN1 = Math.max(...front.map((p) => p[1]));
  const zc = (zN0 + zN1) / 2, hw = (zN1 - zN0) / 2;
  const arms = ring.filter((p) => Math.abs(p[1] - zc) > hw + 2.5);
  const xT0 = arms.length ? Math.min(...arms.map((p) => p[0])) : xW + 1.3;
  const xT1 = arms.length ? Math.max(...arms.map((p) => p[0])) : xW + 8.2;
  const zT0 = arms.length ? Math.min(...arms.map((p) => p[1])) : zc - 10.6;
  const zT1 = arms.length ? Math.max(...arms.map((p) => p[1])) : zc + 10.6;
  const westPts = ring.filter((p) => p[0] < xT0 - 0.4);
  const zA0 = westPts.length ? Math.min(...westPts.map((p) => p[1])) : zc - 5;
  const zA1 = westPts.length ? Math.max(...westPts.map((p) => p[1])) : zc + 5;

  // ---------------------------------------------------------------- heights (illustrated)
  const PL = 0.45, EAVE = 5.2, RIDGE = 7.6;
  const T1 = 4.6, T2 = 7.4;   // the two tiers of the frontispiece
  const WALL: MatName = 'cream', PIL: MatName = 'offwhite', TRIM: MatName = 'white', SAL: MatName = 'terracotta';
  const RF: MatName = 'terracotta', RIDGEM: MatName = 'roofRed';

  // ---------------------------------------------------------------- plinth, walls and roofs
  const box = (m: MatName, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => P.box(m, x0, y0, z0, x1, y1, z1);
  box('stone', xT1 - 0.2, -1.5, zN0 - 0.3, xE + 0.4, PL, zN1 + 0.3);
  box('stone', xT0 - 0.3, -1.5, zT0 - 0.3, xT1 + 0.2, PL, zT1 + 0.3);
  box('stone', xW - 0.3, -1.5, zA0 - 0.2, xT0, PL, zA1 + 0.2);
  box(WALL, xT1, PL, zN0, xE - 0.55, EAVE, zN1);                // nave
  box(WALL, xT0, PL, zT0, xT1, EAVE, zT1);                      // transept
  box(WALL, xW, PL, zA0, xT0, EAVE - 0.9, zA1);                 // west projection (sanctuary and sacristy)
  for (const [x0, z0, x1, z1, y] of [[xT1, zN0, xE - 0.55, zN1, EAVE], [xT0, zT0, xT1, zT1, EAVE], [xW, zA0, xT0, zA1, EAVE - 0.9]] as [number, number, number, number, number][]) {
    box(TRIM, x0 - 0.12, y - 0.32, z0 - 0.12, x1 + 0.12, y, z1 + 0.12);   // eaves course
    box(PIL, x0 - 0.06, PL, z0 - 0.06, x1 + 0.06, PL + 0.35, z1 + 0.06);  // base course
  }
  // Mangalore-tiled roofs: the nave ridge runs east to the back of the frontispiece, the transept ridge across it
  pitch(T, RF, xT1 - 0.3, zN0 - 0.55, xE - 0.6, zN1 + 0.55, EAVE - 0.15, RIDGE, 'x');
  pitch(T, RF, xT0 - 0.5, zT0 - 0.55, xT1 + 0.5, zT1 + 0.55, EAVE - 0.15, RIDGE, 'z', { ends: true, endMat: WALL });
  pitch(T, RF, xW - 0.4, zA0 - 0.4, xT0 + 0.1, zA1 + 0.4, EAVE - 1.0, EAVE + 1.0, 'x', { ends: true, endMat: WALL });
  box(RIDGEM, xT1 - 0.3, RIDGE - 0.1, zc - 0.16, xE - 0.6, RIDGE + 0.12, zc + 0.16);
  box(RIDGEM, (xT0 + xT1) / 2 - 0.16, RIDGE - 0.1, zT0 - 0.55, (xT0 + xT1) / 2 + 0.16, RIDGE + 0.12, zT1 + 0.55);
  // tile courses: low ridges along each slope of the nave and the transept, so the Mangalore tiling reads
  {
    const courses = 6;
    for (let i = 1; i < courses; i++) {
      const t = i / courses;
      for (const s of [-1, 1]) {
        const zN = zc + s * (hw + 0.55) * (1 - t), yN = EAVE - 0.15 + (RIDGE - EAVE + 0.15) * t;
        P.add(RIDGEM, new THREE.BoxGeometry(xE - 0.6 - (xT1 - 0.3), 0.06, 0.1).translate((xE - 0.6 + xT1 - 0.3) / 2, yN + 0.04, zN));
        const xm = (xT0 + xT1) / 2, hx = (xT1 - xT0) / 2 + 0.5;
        P.add(RIDGEM, new THREE.BoxGeometry(0.1, 0.06, zT1 - zT0 + 1.1).translate(xm + s * hx * (1 - t), yN + 0.04, (zT0 + zT1) / 2));
      }
    }
  }

  // side windows (illustrated): round-headed, three a side on the nave, one in each transept end
  const LO = { point: 1, frame: TRIM, fw: 0.16 } as const;
  const bays = 3, bw = (xE - 0.55 - xT1) / bays;
  for (let i = 0; i < bays; i++) {
    const x = xT1 + (i + 0.5) * bw;
    lancet(P, 'darkGlass', 'z-', zN0, x, 2.2, 1.0, 2.0, LO);
    if (x > xE - 6) lancet(P, 'darkGlass', 'z+', zN1, x, 2.2, 1.0, 2.0, LO);
  }
  for (const [f, z] of [['z-', zT0], ['z+', zT1]] as const) {
    lancet(P, 'darkGlass', f, z, (xT0 + xT1) / 2, 2.0, 1.2, 2.4, LO);
    lancet(P, 'brick', f, z, (xT0 + xT1) / 2 + 2.2, PL, 1.1, 2.4, LO);
  }

  // the lean-to south aisle (illustrated, from the photograph and the satellite view)
  {
    const x0 = xT1 - 2.4, x1 = xE - 5.1, z0 = zN1, z1 = zN1 + 7.4, yo = 3.6, yi = EAVE - 0.4;
    box('stone', x0 - 0.2, -1.5, z0, x1 + 0.2, PL, z1 + 0.2);
    box(WALL, x0, PL, z0, x1, yo, z1);
    // the roof slopes up from the outer wall to the nave wall
    T.quad('offwhite', [x0 - 0.2, yo, z1 + 0.3], [x1 + 0.2, yo, z1 + 0.3], [x1 + 0.2, yi, z0], [x0 - 0.2, yi, z0], [0, 1, 0.4]);
    T.triF(WALL, [x1, yo, z1], [x1, yi, z0], [x1, yo, z0], [1, 0, 0]);
    T.triF(WALL, [x0, yo, z1], [x0, yi, z0], [x0, yo, z0], [-1, 0, 0]);
    box(TRIM, x0 - 0.08, yo - 0.25, z1 - 0.02, x1 + 0.08, yo, z1 + 0.12);
    // east face: a door and a small arched shrine niche with a statue; side doors
    lancet(P, 'brick', 'x+', x1, z0 + 2.2, PL, 1.1, 2.3, LO);
    lancet(P, 'darkGlass', 'x+', x1, z0 + 5.0, 1.4, 0.8, 1.4, LO);
    for (let i = 0; i < 4; i++) lancet(P, i % 2 ? 'darkGlass' : 'brick', 'z+', z1, x0 + 2.0 + i * ((x1 - x0 - 4) / 3), i % 2 ? 1.2 : PL, 1.0, i % 2 ? 1.6 : 2.4, LO);
  }

  // ---------------------------------------------------------------- the frontispiece (east face, x = xE)
  const fx0 = xE - 0.75, fx1 = xE + 0.15, W = 2 * hw + 0.5, u0 = zc - W / 2, u1 = zc + W / 2;
  box(WALL, fx0, PL, u0, fx1, T2, u1);
  box(TRIM, fx0 - 0.1, T1, u0 - 0.2, fx1 + 0.28, T1 + 0.4, u1 + 0.2);            // first cornice
  box(TRIM, fx0 - 0.1, T2, u0 - 0.2, fx1 + 0.3, T2 + 0.35, u1 + 0.2);            // second cornice
  box(PIL, fx0 - 0.05, PL, u0 - 0.1, fx1 + 0.2, PL + 0.42, u1 + 0.1);            // base course
  const X = fx1;                                                                  // the front face plane
  // six pilasters in both tiers, aligned
  const pu = [-W / 2 + 0.3, -3.05, -1.42, 1.42, 3.05, W / 2 - 0.3];
  for (const p of pu) {
    const pw = Math.abs(p) > W / 2 - 0.4 ? 0.6 : 0.5;
    box(PIL, X, PL + 0.42, zc + p - pw / 2, X + 0.16, T1, zc + p + pw / 2);
    box(PIL, X, T1 + 0.4, zc + p - pw / 2, X + 0.14, T2, zc + p + pw / 2);
    // moulded bases and capitals on each pilaster, in both tiers
    for (const [y0, y1] of [[PL + 0.42, T1], [T1 + 0.4, T2]]) {
      box(TRIM, X, y0, zc + p - pw / 2 - 0.07, X + 0.24, y0 + 0.22, zc + p + pw / 2 + 0.07);
      box(TRIM, X, y1 - 0.26, zc + p - pw / 2 - 0.08, X + 0.26, y1, zc + p + pw / 2 + 0.08);
    }
  }
  // the door leaves: two panelled timber leaves, and a fanlight over them
  box('brick', X + 0.02, PL + 0.02, zc - 0.95, X + 0.05, PL + 2.6, zc - 0.03);
  box('brick', X + 0.02, PL + 0.02, zc + 0.03, X + 0.05, PL + 2.6, zc + 0.95);
  for (const dz of [-0.5, 0.5]) for (const y of [PL + 0.5, PL + 1.6]) box('bronze', X + 0.05, y, zc + dz - 0.3, X + 0.07, y + 0.75, zc + dz + 0.3);
  // salmon-bordered panels: four tall ones in the first tier, diamonds and ovals in the second
  const panel = (u: number, y0: number, y1: number, w: number, d = 0.05) => {
    const g: THREE.BufferGeometry[] = [];
    const b = 0.13;
    g.push(new THREE.BoxGeometry(0.05, y1 - y0, b).translate(0, (y0 + y1) / 2, -w / 2 + b / 2));
    g.push(new THREE.BoxGeometry(0.05, y1 - y0, b).translate(0, (y0 + y1) / 2, w / 2 - b / 2));
    g.push(new THREE.BoxGeometry(0.05, b, w).translate(0, y0 + b / 2, 0));
    g.push(new THREE.BoxGeometry(0.05, b, w).translate(0, y1 - b / 2, 0));
    for (const q of g) P.add(SAL, q.translate(X + d, 0, zc + u));
  };
  for (const u of [-(W / 2 + 3.05) / 2 - 0.05, -2.24, 2.24, (W / 2 + 3.05) / 2 + 0.05]) {
    panel(u, 1.15, T1 - 0.45, Math.abs(u) > 3 ? 1.05 : 0.95);
    P.add(TRIM, new THREE.BoxGeometry(0.05, 0.42, 0.42).translate(X + 0.05, 0.85, zc + u));   // the small plaques under them
  }
  for (const u of [-(W / 2 + 3.05) / 2 - 0.05, (W / 2 + 3.05) / 2 + 0.05]) {
    // diamonds (lozenges) in the outer bays of the second tier
    P.add(SAL, new THREE.PlaneGeometry(0.85, 0.85).rotateZ(Math.PI / 4).rotateY(Math.PI / 2).translate(X + 0.06, (T1 + T2) / 2 + 0.2, zc + u));
    P.add(WALL, new THREE.PlaneGeometry(0.6, 0.6).rotateZ(Math.PI / 4).rotateY(Math.PI / 2).translate(X + 0.07, (T1 + T2) / 2 + 0.2, zc + u));
  }
  for (const u of [-2.24, 2.24]) {
    // tall rounded ovals in the next bays
    P.add(SAL, new THREE.CircleGeometry(0.5, 14).scale(1, 1.6, 1).rotateY(Math.PI / 2).translate(X + 0.06, (T1 + T2) / 2 + 0.2, zc + u));
    P.add(WALL, new THREE.CircleGeometry(0.36, 14).scale(1, 1.6, 1).rotateY(Math.PI / 2).translate(X + 0.07, (T1 + T2) / 2 + 0.2, zc + u));
  }
  // the central niche with the painting of Our Lady (dark frame, blue and gold image)
  box('darkGranite', X - 0.02, T1 + 0.75, zc - 0.62, X + 0.08, T2 - 0.35, zc + 0.62);
  box('paintBlue', X + 0.08, T1 + 0.9, zc - 0.46, X + 0.1, T2 - 0.5, zc + 0.46);
  box('gold', X + 0.1, T1 + 1.3, zc - 0.16, X + 0.12, T2 - 0.75, zc + 0.16);
  // the arched west door (round head, grey stone surround) and the 1516 date stone over it
  lancet(P, 'black', 'x+', X, zc, PL + 0.02, 2.0, 3.25, { point: 1, frame: 'darkGranite', fw: 0.26 });
  const date = kit.textPanel('1516', { height: 0.42, color: '#3a2a22', bg: null, glow: 0.3, weight: 'bold' });
  date.rotation.y = Math.PI / 2;
  date.position.set(X + 0.09, T1 - 0.28, zc);
  group.add(date);

  // ---------------------------------------------------------------- the curvilinear gable
  const gb = T2 + 0.35;
  const half = 3.3, R = 2.1, yc = 1.0;
  const sh = new THREE.Shape();
  const right: [number, number][] = [[half, 0], [half - 0.05, 0.3], [half - 0.25, 0.5], [half - 0.5, 0.55], [half - 0.75, 0.62], [half - 0.95, 0.75], [half - 1.1, 0.88], [R, yc]];
  sh.moveTo(-half, 0);
  sh.lineTo(half, 0);
  for (const [u, y] of right.slice(1)) sh.lineTo(u, y);
  for (let i = 1; i <= 14; i++) { const t = (i / 14) * Math.PI; sh.lineTo(R * Math.cos(t), yc + R * Math.sin(t)); }
  for (const [u, y] of right.slice(1, -1).reverse()) sh.lineTo(-u, y);
  sh.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(sh, { depth: 0.55, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.45);
  P.add(WALL, gableGeo.rotateY(Math.PI / 2).translate(X - 0.1, gb, zc));
  // its coping: a slightly larger outline just behind
  const cop = new THREE.Shape();
  cop.moveTo(-half - 0.12, 0);
  cop.lineTo(half + 0.12, 0);
  for (const [u, y] of right.slice(1)) cop.lineTo(u + 0.12, y + 0.1);
  for (let i = 1; i <= 14; i++) { const t = (i / 14) * Math.PI; cop.lineTo((R + 0.14) * Math.cos(t), yc + (R + 0.14) * Math.sin(t)); }
  for (const [u, y] of right.slice(1, -1).reverse()) cop.lineTo(-u - 0.12, y + 0.1);
  cop.closePath();
  P.add(TRIM, new THREE.ExtrudeGeometry(cop, { depth: 0.3, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -0.55).rotateY(Math.PI / 2).translate(X - 0.1, gb, zc));
  // the salmon sunburst with its rays and the triangle of the tetragrammaton
  const sun = new THREE.CircleGeometry(1.72, 14, 0, Math.PI).rotateY(Math.PI / 2).translate(X + 0.12, gb + yc, zc);
  P.add('paintOrange', sun);
  for (let k = 1; k < 10; k++) {
    const a = (k / 10) * Math.PI;
    const g = new THREE.PlaneGeometry(0.06, 1.5).translate(0, 0.95, 0).rotateZ(a - Math.PI / 2).rotateY(Math.PI / 2).translate(X + 0.13, gb + yc, zc);
    P.add(PIL, g);
  }
  const tri = new THREE.Shape([new THREE.Vector2(-0.42, 0), new THREE.Vector2(0.42, 0), new THREE.Vector2(0, 0.66)]);
  P.add(PIL, new THREE.ShapeGeometry(tri).rotateY(Math.PI / 2).translate(X + 0.14, gb + yc + 0.12, zc));
  P.add('black', new THREE.PlaneGeometry(0.34, 0.12).rotateY(Math.PI / 2).translate(X + 0.15, gb + yc + 0.3, zc));
  // the scrolls at the gable's shoulders
  for (const s of [-1, 1]) {
    P.add(TRIM, new THREE.RingGeometry(0.2, 0.42, 14).rotateY(Math.PI / 2).translate(X + 0.14, gb + 0.92, zc + s * 2.45));
    P.add(SAL, new THREE.CircleGeometry(0.2, 10).rotateY(Math.PI / 2).translate(X + 0.15, gb + 0.92, zc + s * 2.45));
  }
  // the medallion and the dark red cross on top
  const top = gb + yc + R;
  P.add(TRIM, new THREE.CylinderGeometry(0.42, 0.42, 0.22, 14).rotateZ(Math.PI / 2).translate(X - 0.1, top + 0.32, zc));
  P.add('clockFace', new THREE.CircleGeometry(0.32, 14).rotateY(Math.PI / 2).translate(X + 0.02, top + 0.32, zc));
  const cy0 = top + 0.7, ch = 2.2;
  P.box(RIDGEM, X - 0.25, cy0, zc - 0.1, X - 0.05, cy0 + ch, zc + 0.1);
  P.box(RIDGEM, X - 0.25, cy0 + ch * 0.62, zc - 0.62, X - 0.05, cy0 + ch * 0.62 + 0.2, zc + 0.62);
  // four obelisk pinnacles: the outer pair on pedestals at the ends of the second cornice, the inner pair on the
  // gable's shoulders
  for (const s of [-1, 1]) {
    const zo = zc + s * (W / 2 - 0.45), zi = zc + s * 2.7;
    pin(P, PIL, X - 0.3, zo, 0.3, gb, gb + 0.9, 1.9);
    urn(I, X - 0.3, gb + 2.95, zo, 0.4, kit.lit(TRIM, 0.4));
    pin(P, PIL, X - 0.3, zi, 0.24, gb + 0.55, gb + 1.35, 1.6);
    urn(I, X - 0.3, gb + 3.05, zi, 0.34, kit.lit(TRIM, 0.4));
  }

  // ---------------------------------------------------------------- forecourt: lamp posts, steps, flag mast
  box('stone', xE + 0.15, -1.5, zc - W / 2 - 0.3, xE + 2.4, 0.22, zc + W / 2 + 0.3);   // the front step
  for (const s of [-1, 1]) {
    const lx = xE + 3.0, lz = zc + s * (W / 2 + 0.9);
    P.add('darkSteel', new THREE.CylinderGeometry(0.07, 0.1, 4.2, 6).translate(lx, 2.1, lz));
    P.box('lamp', lx - 0.22, 4.15, lz - 0.22, lx + 0.22, 4.6, lz + 0.22);
    P.box('darkSteel', lx - 0.28, 4.6, lz - 0.28, lx + 0.28, 4.7, lz + 0.28);
  }
  {
    // the flag mast on the axis of the forecourt (inferred from its shadow in the satellite view)
    const mx = xE + 27.5, mz = zc + 4.2;
    P.add('stone', prism([[mx - 1.1, mz - 1.1], [mx + 1.1, mz - 1.1], [mx + 1.1, mz + 1.1], [mx - 1.1, mz + 1.1]], -1.2, 0.6));
    P.add('stone', prism([[mx - 0.7, mz - 0.7], [mx + 0.7, mz - 0.7], [mx + 0.7, mz + 0.7], [mx - 0.7, mz + 0.7]], 0.6, 1.4));
    P.add('white', new THREE.CylinderGeometry(0.11, 0.2, 12.6, 8).translate(mx, 1.4 + 6.3, mz));
    P.box(RIDGEM, mx - 0.06, 14.0, mz - 0.06, mx + 0.06, 15.3, mz + 0.06);
    P.box(RIDGEM, mx - 0.06, 14.7, mz - 0.4, mx + 0.06, 14.82, mz + 0.4);
  }

  T.flush(P);
  const meshes = P.build(group);
  I.build(group);
  // the frontispiece and walls are floodlit at night
  for (const [name, k] of [[WALL, 0.5], [PIL, 0.5], [TRIM, 0.45], [SAL, 0.35]] as [MatName, number][]) if (meshes[name]) meshes[name].material = kit.lit(name, k);

  return {
    group,
    notes: 'Plan from the OSM outline w1419893342 (nave, transept and the short west projection); the frontispiece stands '
      + 'on its east edge, as the church faces east onto its forecourt. Heights, the two-tier front with its curvilinear '
      + 'gable, salmon panels and sunburst (scaled from a 2009 photograph), the lean-to south aisle, lamps and flag mast are illustrated.',
  };
}
