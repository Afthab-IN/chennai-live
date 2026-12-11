// Low-poly animals for the zoo models (vandalur_zoo, guindy_childrens_park, chennai_snake_park, crocodile_bank). Never
// loaded as a landmark.
//
// One instanced unit per species and material, built once from a few boxes, low icosahedra and open cylinders at life
// size (about 60 to 200 triangles a head), flat shaded like the rest of the city. Place them with fauna(M).put(...).
// Which animals stand where, how many and in which pose are illustrated in every model, never data.
//
//   const F = fauna(M);
//   F.put('tiger', x, y, z, yaw);          yaw as Inst.at: the animal's nose points along (cos yaw, -sin yaw)
//   F.facing('lion', x, y, z, dx, dz);     nose towards (dx, dz)
//   F.group('chital' ...)                  for spotted deer and blackbuck use herd() in _univ.ts
//
// Units are metres, +y up, the model frame of kit.ts.
import * as THREE from 'three';
import type { Modern } from './_modern';
import type { MKey } from './_campus';

export type Species =
  | 'tiger' | 'whiteTiger' | 'leopard' | 'lion' | 'lioness' | 'bear' | 'wolf' | 'jackal' | 'hyena' | 'dhole'
  | 'elephant' | 'tusker' | 'giraffe' | 'zebra' | 'nilgai' | 'sambar' | 'gaur' | 'rhino' | 'hippo' | 'boar' | 'ass'
  | 'croc' | 'saltie' | 'gharial' | 'turtle' | 'tortoise' | 'monitor' | 'python' | 'komodo'
  | 'ostrich' | 'emu' | 'peacock' | 'stork' | 'pelican'
  | 'chimp' | 'langur' | 'baboon' | 'macaque' | 'otter' | 'trex';

type V3 = [number, number, number];

/** Parts of one animal per material, in its own frame: +x forward (nose), y up, ground at y = 0. */
class Body {
  readonly parts = new Map<MKey, THREE.BufferGeometry[]>();
  add(m: MKey, g: THREE.BufferGeometry) {
    const n = g.index ? g.toNonIndexed() : g;
    if (n !== g) g.dispose();
    n.deleteAttribute('normal');
    n.deleteAttribute('uv');
    let a = this.parts.get(m);
    if (!a) { a = []; this.parts.set(m, a); }
    a.push(n);
  }
  /** a box of size (sx, sy, sz) centred at (x, y, z), turned by rz (pitch, + lifts the front) then ry */
  box(m: MKey, sx: number, sy: number, sz: number, x: number, y: number, z: number, rz = 0, ry = 0) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    if (rz) g.rotateZ(rz);
    if (ry) g.rotateY(ry);
    this.add(m, g.translate(x, y, z));
  }
  /** a low icosahedron of radii (rx, ry, rz) centred at (x, y, z), pitched by rz */
  blob(m: MKey, rx: number, ry: number, rz: number, x: number, y: number, z: number, rotZ = 0) {
    const g = new THREE.IcosahedronGeometry(1, 0).scale(rx, ry, rz);
    if (rotZ) g.rotateZ(rotZ);
    this.add(m, g.translate(x, y, z));
  }
  /** an open tapered cylinder (a leg, neck, tail or tusk) from a to b, radius ra at a and rb at b */
  stick(m: MKey, a: V3, b: V3, ra: number, rb = ra * 0.8, sides = 4) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const L = d.length();
    if (L < 1e-3) return;
    const g = new THREE.CylinderGeometry(rb, ra, L, sides, 1, true).translate(0, L / 2, 0);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    this.add(m, g.translate(a[0], a[1], a[2]));
  }
  /** four legs from the ground to hip height at x = +-fx (front) / -bx (back), z = +-w */
  legs(m: MKey, fx: number, bx: number, w: number, hf: number, hb: number, r: number, sides = 4) {
    for (const s of [-1, 1]) {
      this.stick(m, [fx, 0, s * w], [fx, hf, s * w], r * 0.85, r, sides);
      this.stick(m, [-bx, 0, s * w], [-bx, hb, s * w], r * 0.85, r * 1.1, sides);
    }
  }
}

/** A cat, dog or bear: barrel body, short neck, head, four legs and a tail. */
function carnivore(b: Body, o: { L: number; H: number; W: number; coat: MKey; head?: number; tail?: number; slope?: number; stripes?: MKey; bands?: number; mane?: MKey; ears?: boolean }) {
  const { L, H, W } = o, d = H * 0.5, slope = o.slope ?? 0, hd = o.head ?? H * 0.42;
  const yc = H - d / 2;
  b.blob(o.coat, L / 2, d / 2, W / 2, 0, yc, 0, slope);
  b.legs(o.coat, L * 0.32, L * 0.32, W * 0.3, yc - d * 0.15 + slope * L * 0.3, yc - d * 0.15 - slope * L * 0.3, Math.max(0.05, W * 0.15));
  const hx = L / 2 + hd * 0.35, hy = H + slope * L * 0.4 - hd * 0.05;
  b.box(o.coat, hd * 0.9, hd * 0.6, hd * 0.75, hx, hy, 0, -0.1);                       // head
  b.box(o.coat, hd * 0.45, hd * 0.32, hd * 0.45, hx + hd * 0.55, hy - hd * 0.12, 0);   // muzzle
  if (o.ears !== false) for (const s of [-1, 1]) b.box(o.coat, hd * 0.12, hd * 0.25, hd * 0.18, hx - hd * 0.2, hy + hd * 0.38, s * hd * 0.25);
  if (o.tail) b.stick(o.coat, [-L / 2 + 0.05, yc + d * 0.2, 0], [-L / 2 - o.tail * 0.6, yc - d * 0.6, 0], 0.045, 0.03, 3);
  if (o.mane) b.blob(o.mane, hd * 0.75, hd * 0.85, hd * 0.85, hx - hd * 0.35, hy - hd * 0.1, 0);
  if (o.stripes) {
    const n = o.bands ?? 3;
    for (let i = 0; i < n; i++) {
      const x = -L * 0.33 + (i * L * 0.66) / Math.max(1, n - 1);
      const k = Math.sqrt(Math.max(0.15, 1 - (2 * x / L) ** 2));
      b.box(o.stripes, L * 0.05, d * k * 1.04, W * k * 1.04, x, yc + slope * x, 0, slope);
    }
  }
}

/** A hoofed animal: body, legs, a neck rising forward to the head, a short tail; horse-like when mane is given. */
function ungulate(b: Body, o: { L: number; H: number; W: number; coat: MKey; legs?: MKey; neck?: number; neckAng?: number; head?: number; mane?: MKey; stripes?: MKey; bands?: number; horns?: MKey; antlers?: MKey; hump?: number }) {
  const { L, H, W } = o, d = H * 0.42, yc = H - d / 2, hd = o.head ?? H * 0.4;
  b.blob(o.coat, L / 2, d / 2, W / 2, 0, yc, 0);
  b.legs(o.legs ?? o.coat, L * 0.36, L * 0.36, W * 0.28, yc - d * 0.2, yc - d * 0.2, Math.max(0.04, W * 0.12));
  if (o.hump) b.blob(o.coat, L * 0.22, o.hump, W * 0.4, L * 0.22, H - 0.05, 0);
  const nl = o.neck ?? H * 0.55, na = o.neckAng ?? 0.85;
  const n0: V3 = [L * 0.36, yc + d * 0.2, 0], n1: V3 = [n0[0] + Math.cos(na) * nl, n0[1] + Math.sin(na) * nl, 0];
  b.stick(o.coat, n0, n1, W * 0.32, W * 0.22, 4);
  b.box(o.coat, hd, hd * 0.42, hd * 0.38, n1[0] + hd * 0.32, n1[1] - hd * 0.05, 0, -0.5);
  for (const s of [-1, 1]) b.box(o.coat, hd * 0.1, hd * 0.28, hd * 0.12, n1[0] - hd * 0.05, n1[1] + hd * 0.25, s * hd * 0.16);
  b.stick(o.coat, [-L / 2 + 0.05, yc + d * 0.25, 0], [-L / 2 - 0.05, yc - d * 0.55, 0], 0.04, 0.03, 3);
  if (o.mane) b.box(o.mane, nl * 0.95, 0.12, 0.06, (n0[0] + n1[0]) / 2 - 0.05, (n0[1] + n1[1]) / 2 + W * 0.22, 0, na);
  if (o.stripes) {
    const n = o.bands ?? 5;
    for (let i = 0; i < n; i++) {
      const x = -L * 0.38 + (i * L * 0.76) / (n - 1), k = Math.sqrt(Math.max(0.2, 1 - (2 * x / L) ** 2));
      b.box(o.stripes, L * 0.045, d * k * 1.05, W * k * 1.05, x, yc, 0);
    }
  }
  if (o.horns) for (const s of [-1, 1]) b.stick(o.horns, [n1[0] + 0.05, n1[1] + hd * 0.2, s * hd * 0.12], [n1[0] - 0.12, n1[1] + hd * 0.55, s * hd * 0.32], 0.04, 0.015, 3);
  if (o.antlers) for (const s of [-1, 1]) {
    const a: V3 = [n1[0] + 0.02, n1[1] + hd * 0.2, s * 0.06], t: V3 = [n1[0] - 0.25, n1[1] + hd * 1.6, s * 0.32];
    b.stick(o.antlers, a, t, 0.03, 0.015, 3);
    b.stick(o.antlers, [(a[0] + t[0]) / 2, (a[1] + t[1]) / 2, (a[2] + t[2]) / 2], [a[0] + 0.15, a[1] + hd * 1.0, s * 0.2], 0.02, 0.01, 3);
  }
}

/** A crocodilian lying flat: a long low body, a snout, a tapering tail and four splayed legs. */
function crocodilian(b: Body, o: { L: number; coat: MKey; belly?: MKey; snout: number; snoutW: number; W?: number }) {
  const L = o.L, W = o.W ?? L * 0.12, h = W * 0.55;
  b.blob(o.coat, L * 0.2, h / 2, W / 2, L * 0.08, h * 0.55, 0);                        // trunk
  b.box(o.coat, L * 0.1, h * 0.7, W * 0.62, L * 0.31, h * 0.48, 0);                   // head
  b.box(o.coat, o.snout, h * 0.38, o.snoutW, L * 0.36 + o.snout / 2, h * 0.32, 0);    // snout
  b.stick(o.coat, [-L * 0.1, h * 0.5, 0], [-L * 0.62, h * 0.18, 0], W * 0.32, W * 0.06, 4); // tail
  for (const s of [-1, 1]) for (const [x, k] of [[L * 0.2, 1], [-L * 0.06, 1.15]] as [number, number][]) {
    b.stick(o.coat, [x, h * 0.45, s * W * 0.42], [x + 0.05 * k, 0.03, s * W * (0.75 + 0.15 * k)], 0.05 * k, 0.04, 3);
  }
  if (o.belly) b.box(o.belly, L * 0.36, 0.04, W * 0.7, L * 0.08, 0.06, 0);
}

/** A big flightless bird or a peafowl: a body, a long neck, a small head and two legs. */
function bird(b: Body, o: { body: MKey; neck: MKey; legs: MKey; tail?: MKey; H: number; bl: number; bw: number; neckL: number; train?: number }) {
  const yb = o.H * 0.55;
  b.blob(o.body, o.bl / 2, o.bw * 0.45, o.bw / 2, 0, yb, 0);
  for (const s of [-1, 1]) b.stick(o.legs, [0.02, 0, s * o.bw * 0.18], [0, yb - o.bw * 0.3, s * o.bw * 0.18], 0.03, 0.035, 3);
  const top: V3 = [o.bl * 0.42, yb + o.neckL, 0];
  b.stick(o.neck, [o.bl * 0.35, yb + o.bw * 0.2, 0], top, o.bw * 0.12, o.bw * 0.08, 4);
  b.box(o.neck, o.bw * 0.32, o.bw * 0.16, o.bw * 0.15, top[0] + o.bw * 0.1, top[1] + 0.02, 0);
  if (o.tail) {
    if (o.train) b.box(o.tail, o.train, 0.06, o.bw * 0.7, -o.bl / 2 - o.train / 2 + 0.05, yb - o.bw * 0.15, 0, 0.08);
    else b.blob(o.tail, o.bl * 0.22, o.bw * 0.3, o.bw * 0.4, -o.bl * 0.42, yb + o.bw * 0.1, 0);
  }
}

/** A primate sitting upright: a body, a head, arms and folded legs; tail for monkeys. */
function primate(b: Body, o: { coat: MKey; face?: MKey; H: number; tail?: number }) {
  const H = o.H;
  b.blob(o.coat, H * 0.22, H * 0.3, H * 0.2, 0, H * 0.38, 0);
  b.blob(o.face ?? o.coat, H * 0.13, H * 0.14, H * 0.13, H * 0.04, H * 0.8, 0);
  for (const s of [-1, 1]) {
    b.stick(o.coat, [H * 0.04, H * 0.58, s * H * 0.18], [H * 0.16, H * 0.08, s * H * 0.16], H * 0.05, H * 0.04, 3);
    b.stick(o.coat, [0, H * 0.12, s * H * 0.12], [H * 0.2, H * 0.08, s * H * 0.14], H * 0.07, H * 0.05, 3);
  }
  if (o.tail) b.stick(o.coat, [-H * 0.18, H * 0.15, 0], [-H * 0.18 - o.tail * 0.5, 0.05, o.tail * 0.5], H * 0.03, H * 0.02, 3);
}

function make(sp: Species): Body {
  const b = new Body();
  switch (sp) {
    case 'tiger': carnivore(b, { L: 1.85, H: 0.95, W: 0.46, coat: 'paintOrange', head: 0.42, tail: 0.95, stripes: 'black', bands: 4 }); break;
    case 'whiteTiger': carnivore(b, { L: 1.85, H: 0.95, W: 0.46, coat: 'white', head: 0.42, tail: 0.95, stripes: 'black', bands: 4 }); break;
    case 'leopard': carnivore(b, { L: 1.4, H: 0.68, W: 0.32, coat: 'ochre', head: 0.3, tail: 0.85, stripes: 'bronze', bands: 3 }); break;
    case 'lion': carnivore(b, { L: 1.95, H: 1.05, W: 0.48, coat: 'ochre', head: 0.44, tail: 0.95, mane: 'bronze' }); break;
    case 'lioness': carnivore(b, { L: 1.7, H: 0.9, W: 0.4, coat: 'sand', head: 0.38, tail: 0.85 }); break;
    case 'bear': carnivore(b, { L: 1.45, H: 0.95, W: 0.6, coat: 'black', head: 0.4, ears: true }); break;
    case 'wolf': carnivore(b, { L: 1.05, H: 0.78, W: 0.3, coat: 'stone', head: 0.3, tail: 0.45 }); break;
    case 'jackal': carnivore(b, { L: 0.75, H: 0.48, W: 0.22, coat: 'ochre', head: 0.22, tail: 0.32 }); break;
    case 'dhole': carnivore(b, { L: 0.9, H: 0.52, W: 0.26, coat: 'terracotta', head: 0.25, tail: 0.4 }); break;
    case 'hyena': carnivore(b, { L: 1.1, H: 0.85, W: 0.34, coat: 'sand', head: 0.34, tail: 0.3, slope: -0.18, stripes: 'darkGranite', bands: 4 }); break;
    case 'elephant': case 'tusker': {
      const skin: MKey = 'asphalt';
      b.blob(skin, 1.35, 0.78, 0.72, 0, 2.0, 0);
      b.blob(skin, 0.55, 0.62, 0.52, 1.35, 2.2, 0);
      b.blob(skin, 0.3, 0.25, 0.4, 1.55, 2.62, 0);                                           // the twin domes of the brow
      for (const s of [-1, 1]) b.box(skin, 0.7, 0.8, 0.07, 1.15, 2.2, s * 0.55, 0, s * 0.35);  // ears lying back
      b.stick(skin, [1.75, 2.0, 0], [2.0, 1.2, 0], 0.24, 0.17, 5);                             // trunk
      b.stick(skin, [2.0, 1.2, 0], [2.02, 0.25, 0], 0.17, 0.1, 5);
      b.stick(skin, [2.02, 0.25, 0], [2.2, 0.15, 0], 0.1, 0.07, 4);
      b.legs(skin, 0.8, 0.85, 0.36, 1.55, 1.5, 0.29, 6);
      b.stick(skin, [-1.3, 2.1, 0], [-1.42, 1.15, 0], 0.05, 0.03, 3);
      if (sp === 'tusker') for (const s of [-1, 1]) b.stick('white', [1.7, 1.6, s * 0.22], [2.35, 1.35, s * 0.3], 0.08, 0.03, 4);
      break;
    }
    case 'giraffe': {
      const coat: MKey = 'ochre', patch: MKey = 'bronze';
      b.blob(coat, 1.05, 0.48, 0.42, 0, 2.25, 0, 0.12);
      b.legs('sand', 0.62, 0.68, 0.22, 2.05, 1.9, 0.08);
      b.stick(coat, [0.8, 2.45, 0], [1.45, 4.55, 0], 0.22, 0.12, 4);
      b.box(coat, 0.6, 0.24, 0.22, 1.7, 4.55, 0, -0.45);
      for (const s of [-1, 1]) b.box('bronze', 0.05, 0.16, 0.05, 1.5, 4.8, s * 0.07);
      b.box(patch, 1.0, 0.08, 0.15, 1.12, 3.55, 0, 1.25);                                     // the mane along the neck
      for (const s of [-1, 1]) for (const [x, y] of [[-0.5, 2.3], [0.1, 2.4], [0.6, 2.35], [-0.2, 2.05], [0.35, 2.08]] as [number, number][]) {
        b.box(patch, 0.32, 0.26, 0.04, x, y, s * 0.41);
      }
      b.stick(coat, [-1.0, 2.35, 0], [-1.12, 1.6, 0], 0.04, 0.03, 3);
      break;
    }
    case 'zebra': ungulate(b, { L: 2.0, H: 1.3, W: 0.6, coat: 'white', neck: 0.75, neckAng: 1.0, head: 0.58, mane: 'black', stripes: 'black', bands: 6 }); break;
    case 'ass': ungulate(b, { L: 1.8, H: 1.25, W: 0.52, coat: 'sand', neck: 0.65, neckAng: 0.95, head: 0.55, mane: 'bronze' }); break;
    case 'nilgai': ungulate(b, { L: 1.9, H: 1.4, W: 0.55, coat: 'darkConcrete', neck: 0.65, neckAng: 1.0, head: 0.5, horns: 'black' }); break;
    case 'sambar': ungulate(b, { L: 1.75, H: 1.35, W: 0.5, coat: 'bronze', neck: 0.6, neckAng: 1.05, head: 0.45, antlers: 'weathered' }); break;
    case 'gaur': ungulate(b, { L: 2.6, H: 1.8, W: 0.95, coat: 'black', legs: 'white', neck: 0.55, neckAng: 0.25, head: 0.65, horns: 'stone', hump: 0.32 }); break;
    case 'boar': ungulate(b, { L: 1.25, H: 0.8, W: 0.45, coat: 'darkGranite', neck: 0.25, neckAng: -0.2, head: 0.45 }); break;
    case 'rhino': {
      const skin: MKey = 'darkConcrete';
      b.blob(skin, 1.55, 0.62, 0.72, 0, 1.15, 0);
      b.legs(skin, 0.95, 0.95, 0.42, 0.75, 0.75, 0.24, 5);
      b.box(skin, 0.95, 0.55, 0.5, 1.75, 1.0, 0, -0.35);
      b.stick('stone', [2.05, 1.05, 0], [2.18, 1.42, 0], 0.11, 0.02, 4);
      for (const s of [-1, 1]) b.box(skin, 0.1, 0.2, 0.12, 1.45, 1.42, s * 0.2);
      for (const s of [-1, 1]) b.box(skin, 1.3, 0.08, 0.04, 0.1, 1.35, s * 0.7);               // the folds of the armour
      break;
    }
    case 'hippo': {
      const skin: MKey = 'darkGranite';
      b.blob(skin, 1.55, 0.62, 0.72, 0, 0.95, 0);
      b.legs(skin, 0.85, 0.85, 0.42, 0.55, 0.55, 0.22, 5);
      b.box(skin, 0.95, 0.62, 0.72, 1.75, 0.95, 0);
      for (const s of [-1, 1]) b.blob(skin, 0.1, 0.1, 0.1, 1.55, 1.32, s * 0.24);
      break;
    }
    case 'croc': crocodilian(b, { L: 3.4, coat: 'darkGranite', snout: 0.55, snoutW: 0.26 }); break;
    case 'saltie': crocodilian(b, { L: 4.8, coat: 'darkSteel', snout: 0.75, snoutW: 0.34 }); break;
    case 'gharial': crocodilian(b, { L: 4.2, coat: 'weathered', snout: 1.0, snoutW: 0.12, W: 0.42 }); break;
    case 'monitor': crocodilian(b, { L: 1.6, coat: 'darkGranite', snout: 0.12, snoutW: 0.08, W: 0.2 }); break;
    case 'komodo': crocodilian(b, { L: 2.4, coat: 'weathered', snout: 0.2, snoutW: 0.16, W: 0.36 }); break;
    case 'turtle': {
      b.blob('darkGranite', 0.32, 0.12, 0.26, 0, 0.12, 0);
      b.box('stone', 0.16, 0.08, 0.1, 0.36, 0.1, 0);
      break;
    }
    case 'tortoise': {
      b.blob('bronze', 0.3, 0.2, 0.24, 0, 0.18, 0);
      b.box('weathered', 0.14, 0.1, 0.1, 0.33, 0.12, 0);
      for (const s of [-1, 1]) for (const x of [0.18, -0.18]) b.box('weathered', 0.08, 0.12, 0.08, x, 0.06, s * 0.2);
      break;
    }
    case 'python': {
      // a coiled snake: three flattened rings stacked, a head on top
      for (const [r, y] of [[0.42, 0.07], [0.32, 0.18], [0.2, 0.28]] as [number, number][]) {
        b.add('ochre', new THREE.TorusGeometry(r, 0.075, 3, 10).rotateX(Math.PI / 2).translate(0, y, 0));
      }
      b.box('bronze', 0.16, 0.08, 0.1, 0.12, 0.36, 0);
      break;
    }
    case 'ostrich': bird(b, { body: 'black', neck: 'pinkStone', legs: 'pinkStone', tail: 'white', H: 2.1, bl: 1.1, bw: 0.65, neckL: 0.95 }); break;
    case 'emu': bird(b, { body: 'bronze', neck: 'darkGranite', legs: 'darkGranite', tail: 'bronze', H: 1.65, bl: 0.95, bw: 0.62, neckL: 0.6 }); break;
    case 'peacock': bird(b, { body: 'paintBlue', neck: 'paintBlue', legs: 'stone', tail: 'green', H: 0.85, bl: 0.38, bw: 0.28, neckL: 0.32, train: 1.2 }); break;
    case 'stork': bird(b, { body: 'white', neck: 'white', legs: 'pinkStone', tail: 'black', H: 0.95, bl: 0.5, bw: 0.3, neckL: 0.3 }); break;
    case 'pelican': bird(b, { body: 'offwhite', neck: 'offwhite', legs: 'paintOrange', tail: 'stone', H: 0.85, bl: 0.75, bw: 0.42, neckL: 0.3 }); break;
    case 'chimp': primate(b, { coat: 'black', face: 'weathered', H: 1.05 }); break;
    case 'langur': primate(b, { coat: 'stone', face: 'black', H: 0.75, tail: 0.9 }); break;
    case 'baboon': primate(b, { coat: 'weathered', face: 'darkGranite', H: 0.8, tail: 0.5 }); break;
    case 'macaque': primate(b, { coat: 'sandstone', face: 'pinkStone', H: 0.55, tail: 0.35 }); break;
    case 'otter': crocodilian(b, { L: 1.1, coat: 'bronze', snout: 0.06, snoutW: 0.08, W: 0.2 }); break;
    case 'trex': {
      // a painted Tyrannosaurus statue about 9 m long: body leaning forward over two legs, a long tail, the big head
      const skin: MKey = 'roofGreen';
      b.blob(skin, 1.9, 1.1, 0.95, 0, 3.4, 0, 0.18);
      b.stick(skin, [-1.4, 3.3, 0], [-5.2, 2.0, 0], 0.75, 0.08, 5);
      b.stick(skin, [1.4, 3.9, 0], [2.4, 4.7, 0], 0.55, 0.45, 5);
      b.box(skin, 1.6, 0.85, 0.75, 3.0, 4.75, 0, -0.08);
      b.box(skin, 1.3, 0.3, 0.62, 3.1, 4.2, 0, 0.12);
      b.box('white', 1.2, 0.08, 0.66, 3.2, 4.38, 0, 0.05);
      for (const s0 of [-1, 1]) {
        b.stick(skin, [-0.2, 3.0, s0 * 0.6], [0.3, 1.6, s0 * 0.7], 0.42, 0.3, 5);
        b.stick(skin, [0.3, 1.6, s0 * 0.7], [-0.2, 0.15, s0 * 0.7], 0.28, 0.22, 4);
        b.box(skin, 0.9, 0.3, 0.45, 0.15, 0.15, s0 * 0.7);
        b.stick(skin, [1.5, 3.4, s0 * 0.5], [1.9, 2.9, s0 * 0.55], 0.1, 0.07, 3);
      }
      break;
    }
  }
  return b;
}

/** Instanced animals for one Modern context: register a species once, place it any number of times. */
export class Fauna {
  private keys = new Map<Species, string[]>();
  count = 0;
  constructor(readonly M: Modern) {}
  private ensure(sp: Species): string[] {
    let ks = this.keys.get(sp);
    if (ks) return ks;
    ks = [];
    const b = make(sp);
    for (const [m, geos] of b.parts) {
      const key = `fauna:${sp}:${m}`;
      ks.push(this.M.custom(key, m, () => this.M.kit.merge(geos)));
    }
    this.keys.set(sp, ks);
    return ks;
  }
  /** one animal at (x, y, z), its nose along (cos yaw, -sin yaw), scaled by s */
  put(sp: Species, x: number, y: number, z: number, yaw: number, s = 1) {
    for (const k of this.ensure(sp)) this.M.put(k, x, y, z, yaw, s, s, s);
    this.count++;
  }
  /** one animal standing on the terrain at (x, z) with its nose towards (dx, dz) */
  facing(sp: Species, x: number, z: number, dx: number, dz: number, s = 1, dy = 0) {
    this.put(sp, x, this.M.g(x, z) + dy, z, Math.atan2(-dz, dx), s);
  }
}

const cache = new WeakMap<Modern, Fauna>();
/** The Fauna of a Modern context (one per model). */
export function fauna(M: Modern): Fauna {
  let f = cache.get(M);
  if (!f) { f = new Fauna(M); cache.set(M, f); }
  return f;
}
