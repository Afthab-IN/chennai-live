import * as THREE from 'three';

/**
 * Illustrated beach life (phase 4). Spots come from scripts/prep_beach.py (data/beach.json): people on the mapped
 * beaches (more on Marina and Elliot's), stalls along the landward edge of the busy beaches, and fishing boats hauled
 * up on the sand by the coastal fishing hamlets. Nothing here is surveyed.
 *
 * By the hour: evening crowds from about 4.30 to 9 pm, walkers at dawn, few people at midday; stalls light their
 * bulbs at night; at dawn some boats are out at sea and the rest lie on the sand, bows to the water.
 */

type V3 = [number, number, number];

function boxes(parts: [V3, V3, number, number?][]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [];
  for (const [c, s, hex, ry] of parts) {
    let g: THREE.BufferGeometry = new THREE.BoxGeometry(s[0], s[1], s[2]);
    if (ry) g = g.rotateY(ry);
    g = g.translate(c[0], c[1], c[2]).toNonIndexed();
    const p = g.getAttribute('position').array as Float32Array, n = g.getAttribute('normal').array as Float32Array;
    const cc = new THREE.Color(hex);
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); col.push(cc.r, cc.g, cc.b); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

const W = 0xffffff, SKIN = 0x6b4a32, HAIR = 0x1b1714;
/** A standing figure about 1.6 m tall: clothes take the instance colour. */
const personGeo = () => boxes([
  [[0, 0.42, 0], [0.34, 0.84, 0.24], W], [[0, 1.12, 0], [0.42, 0.58, 0.26], W],
  [[0, 1.52, 0], [0.2, 0.22, 0.2], SKIN], [[0, 1.64, -0.02], [0.21, 0.07, 0.21], HAIR],
]);
/** A snack or toy stall: a wooden cart under a tarp on four poles; the tarp takes the instance colour. */
const stallGeo = () => boxes([
  [[0, 0.55, 0], [1.8, 0.8, 1.1], 0x8a5a33], [[0, 2.25, 0], [2.6, 0.08, 2.1], W],
  [[1.2, 1.15, 0.95], [0.06, 2.2, 0.06], 0x5b4636], [[-1.2, 1.15, 0.95], [0.06, 2.2, 0.06], 0x5b4636],
  [[1.2, 1.15, -0.95], [0.06, 2.2, 0.06], 0x5b4636], [[-1.2, 1.15, -0.95], [0.06, 2.2, 0.06], 0x5b4636],
]);
/** A fibre boat (vallam), about 8 m: hull in the instance colour, a pale band, an outboard at the stern (-x). */
const vallamGeo = () => boxes([
  [[0, 0.45, 0], [6.6, 0.75, 1.55], W], [[3.6, 0.55, 0], [1.3, 0.6, 1.05], W, 0], [[0, 0.86, 0], [6.7, 0.1, 1.6], 0xe9e6dc],
  [[-3.45, 0.75, 0], [0.35, 0.7, 0.3], 0x26282b],
]);
/** A log catamaran (kattumaram): five logs lashed side by side, about 6.5 m. */
const kattuGeo = () => boxes([-0.6, -0.3, 0, 0.3, 0.6].map((z) => [[0, 0.16, z], [6.4 - Math.abs(z) * 1.2, 0.26, 0.28], 0x7b5a3c] as [V3, V3, number]));

const CLOTHES = [0xd23c6e, 0xf28c28, 0x2e9e5b, 0xc8323a, 0xf2c94c, 0x2f6db5, 0xf4f1ea, 0x9fc5e8, 0x6a3d9a, 0xe36b4f, 0x3a3f46, 0xf4f1ea];
const TARPS = [0x2f6db5, 0xe36b4f, 0x2e9e5b, 0xf2c94c, 0xc8323a, 0x1fbfb8];
const HULLS = [0xf4f1ea, 0x2f6db5, 0xe36b4f, 0x2e9e5b, 0x1fbfb8, 0xf2c94c];

/** Share of the evening crowd on the sand at each hour. */
function crowd(hour: number): number {
  const h = ((hour % 24) + 24) % 24;
  const pts: [number, number][] = [[0, 0.02], [4.5, 0.02], [5.5, 0.35], [7, 0.3], [8.5, 0.12], [11, 0.06], [15, 0.08], [16.5, 0.45],
    [17.5, 0.9], [19.5, 1], [21, 0.5], [22.5, 0.1], [24, 0.02]];
  for (let i = 0; i < pts.length - 1; i++) {
    if (h <= pts[i + 1][0]) return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * ((h - pts[i][0]) / (pts[i + 1][0] - pts[i][0]));
  }
  return 0.02;
}

/** A stable pseudo-random number in [0, 1) for item i and salt k. */
const hash = (i: number, k: number) => {
  let x = (i * 374761393 + k * 668265263) | 0;
  x = (x ^ (x >>> 13)) * 1274126177;
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
};

export class Beach {
  readonly group = new THREE.Group();
  private data: { people: number[]; stalls: number[]; boats: number[] } | null = null;
  private people: THREE.InstancedMesh;
  private stalls: THREE.InstancedMesh;
  private bulbs: THREE.InstancedMesh;
  private vallam: THREE.InstancedMesh;
  private kattu: THREE.InstancedMesh;
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3(1, 1, 1);
  private c = new THREE.Color();
  enabled = true;

  constructor(base: URL, opts: { lite: boolean }) {
    this.group.name = 'beach';
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const mk = (geo: THREE.BufferGeometry, cap: number, shadow: boolean) => {
      const im = new THREE.InstancedMesh(geo, mat, cap);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3);
      im.count = 0;
      im.frustumCulled = false;
      im.castShadow = shadow;
      im.receiveShadow = true;
      this.group.add(im);
      return im;
    };
    this.people = mk(personGeo(), opts.lite ? 900 : 2600, !opts.lite);
    this.stalls = mk(stallGeo(), 600, true);
    this.vallam = mk(vallamGeo(), 400, true);
    this.kattu = mk(kattuGeo(), 200, true);
    this.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 6, 4).translate(0, 2.05, 0),
      new THREE.MeshBasicMaterial({ color: 0xffd38a, toneMapped: false }), 600);
    this.bulbs.count = 0;
    this.bulbs.frustumCulled = false;
    this.group.add(this.bulbs);
    void fetch(new URL('beach.json', base)).then((r) => (r.ok ? r.json() : null)).then((d) => { this.data = d; }).catch(() => {});
  }

  update(target: THREE.Vector3, mpp: number, hour: number, night: number, t: number) {
    const show = this.enabled && !!this.data && mpp < 2.2;
    this.group.visible = show;
    if (!show || !this.data) return;
    const R = 1100, tx = target.x, tz = target.z;
    const near = (x: number, z: number) => Math.abs(x - tx) < R && Math.abs(z - tz) < R;
    // people: each spot has a fixed chance to be taken; the crowd for this hour sets how many are
    const want = crowd(hour);
    const P = this.data.people;
    let n = 0;
    const capP = this.people.instanceMatrix.count;
    for (let i = 0, k = 0; i < P.length && n < capP; i += 4, k++) {
      const x0 = P[i], z0 = P[i + 1];
      if (!near(x0, z0)) continue;
      if (hash(k, 1) > want * P[i + 3] * 1.6) continue;
      // a slow stroll around the spot, or standing still (half of them)
      const walk = hash(k, 2) < 0.5 ? 0 : 5;
      const a = hash(k, 3) * Math.PI * 2, ph = hash(k, 4) * 6.28;
      const d = Math.sin(t * 0.05 + ph) * walk;
      const x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d;
      this.e.set(0, -a + (Math.cos(t * 0.05 + ph) < 0 ? Math.PI : 0), 0);
      this.q.setFromEuler(this.e);
      this.p.set(x, P[i + 2] + 0.02, z);
      const sc = 0.92 + hash(k, 5) * 0.16;
      this.s.set(sc, sc, sc);
      this.m.compose(this.p, this.q, this.s);
      this.people.setMatrixAt(n, this.m);
      this.people.setColorAt(n, this.c.setHex(CLOTHES[Math.floor(hash(k, 6) * CLOTHES.length)]));
      n++;
    }
    this.s.set(1, 1, 1);
    this.people.count = n;
    // stalls, with bulbs lit at night
    const S = this.data.stalls;
    let ns = 0, nb = 0;
    const lit = night > 0.1;
    for (let i = 0, k = 0; i < S.length; i += 4, k++) {
      if (!near(S[i], S[i + 1])) continue;
      if (ns >= this.stalls.instanceMatrix.count) break;
      this.e.set(0, -S[i + 3], 0);
      this.q.setFromEuler(this.e);
      this.p.set(S[i], S[i + 2], S[i + 1]);
      this.m.compose(this.p, this.q, this.s);
      this.stalls.setMatrixAt(ns, this.m);
      this.stalls.setColorAt(ns, this.c.setHex(TARPS[Math.floor(hash(k, 7) * TARPS.length)]));
      ns++;
      if (lit && nb < this.bulbs.instanceMatrix.count) this.bulbs.setMatrixAt(nb++, this.m);
    }
    this.stalls.count = ns;
    this.bulbs.count = nb;
    // boats: at dawn (4 to 9 am) about a third are out at sea, rocking on the swell; the rest lie on the sand
    const B = this.data.boats;
    let nv = 0, nk = 0;
    const out = hour >= 4 && hour < 9;
    for (let i = 0, k = 0; i < B.length; i += 5, k++) {
      if (!near(B[i], B[i + 1])) continue;
      const ang = B[i + 3], kind = B[i + 4];
      let x = B[i], y = B[i + 2] + 0.02, z = B[i + 1];
      let roll = 0;
      if (out && hash(k, 8) < 0.35) {
        const d = 250 + hash(k, 9) * 1300;
        x += Math.cos(ang) * d; z += Math.sin(ang) * d; y = 0.25 + Math.sin(t * 1.3 + k) * 0.15;
        roll = Math.sin(t * 1.1 + k * 0.7) * 0.06;
      }
      this.e.set(roll, -ang, 0, 'YXZ');
      this.q.setFromEuler(this.e);
      this.p.set(x, y, z);
      this.m.compose(this.p, this.q, this.s);
      if (kind === 0 && nv < this.vallam.instanceMatrix.count) {
        this.vallam.setMatrixAt(nv, this.m);
        this.vallam.setColorAt(nv++, this.c.setHex(HULLS[Math.floor(hash(k, 10) * HULLS.length)]));
      } else if (kind === 1 && nk < this.kattu.instanceMatrix.count) {
        this.kattu.setMatrixAt(nk++, this.m);
      }
    }
    this.vallam.count = nv;
    this.kattu.count = nk;
    for (const im of [this.people, this.stalls, this.vallam, this.kattu, this.bulbs]) {
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
    }
  }
}
