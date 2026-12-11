import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Feature, Landmark } from '../data/types';

/**
 * Shared toolkit for hand-modelled landmarks.
 *
 * MODEL FRAME: metres, +y up, origin on the ground at the footprint centroid.
 * +x runs along the footprint's long axis. If the landmark has a front (towards its
 * main road), the front faces +z. The integrator places the group at
 * (lm.x, lm.ground, lm.z) and rotates it by -frame(lm).angle about +y.
 */
export type MatName =
  | 'white' | 'offwhite' | 'cream' | 'sand' | 'stone' | 'ochre' | 'red' | 'brick' | 'terracotta' | 'roofRed'
  | 'concrete' | 'darkConcrete' | 'asphalt' | 'glass' | 'darkGlass' | 'steel' | 'darkSteel' | 'membrane'
  | 'grass' | 'pitch' | 'track' | 'seatBlue' | 'seatYellow' | 'seatRed' | 'seatWhite' | 'seatGrey'
  | 'black' | 'gold' | 'green' | 'water' | 'stripeRed'
  // phase 3: temples (granite, sandstone, whitewash, red-ochre stripes, painted gopuram stucco),
  // rock, modern glass and cladding, ports and bus termini
  | 'granite' | 'darkGranite' | 'sandstone' | 'weathered' | 'boulder' | 'lime' | 'templeRed'
  | 'paintPink' | 'paintBlue' | 'paintYellow' | 'paintGreen' | 'paintOrange' | 'paintMaroon' | 'paintCyan' | 'paintViolet'
  | 'copper' | 'glassBlue' | 'glassGreen' | 'cladding' | 'roofGreen' | 'roofBlue' | 'tarmac' | 'marking'
  | 'boxRed' | 'boxBlue' | 'boxGreen' | 'boxOrange' | 'boxGrey' | 'boxWhite' | 'craneBlue' | 'craneRed' | 'hull' | 'hullRed'
  | 'busRed' | 'busBlue' | 'busWhite' | 'busGreen' | 'pinkStone' | 'pinkWash' | 'purple' | 'bronze'
  // lit at night (emissive scaled by the night factor)
  | 'lamp' | 'windowLit' | 'floodlight' | 'clockFace' | 'sign' | 'aviationRed' | 'lampGreen' | 'lampBlue'
  // additive light beam (floodlight cones, lighthouse beam); opacity follows the night factor
  | 'beam';

const BASE: Record<string, number> = {
  white: 0xf2f0ea, offwhite: 0xe8e2d4, cream: 0xeadcb8, sand: 0xd9c49a, stone: 0xbdb5a6, ochre: 0xd4a35a,
  red: 0xb8483a, brick: 0xa4513d, terracotta: 0xc0643f, roofRed: 0x9c3f30, concrete: 0xc9c6bf,
  darkConcrete: 0x8c8983, asphalt: 0x4f5156, glass: 0x8fb3c4, darkGlass: 0x3d4f5c, steel: 0xb4b8bc,
  darkSteel: 0x5d6266, membrane: 0xf4f3ee, grass: 0x6fa34f, pitch: 0x7fb257, track: 0xb3563c,
  seatBlue: 0x2f62a8, seatYellow: 0xe0b52c, seatRed: 0xc23b30, seatWhite: 0xe9e9e4, seatGrey: 0x8f9396,
  black: 0x24262a, gold: 0xc9a043, green: 0x3f7a4a, water: 0x4f8fa6, stripeRed: 0xc0392b,
  granite: 0x9e968a, darkGranite: 0x6e6961, sandstone: 0xc7a57c, weathered: 0xa99b88, boulder: 0xb4a28e, lime: 0xf3ecdc,
  templeRed: 0xb24b33, paintPink: 0xe493a8, paintBlue: 0x62a7d6, paintYellow: 0xefc64c, paintGreen: 0x62ad6b,
  paintOrange: 0xe7853d, paintMaroon: 0x8f3140, paintCyan: 0x5ec3c2, paintViolet: 0x8c6fc4, copper: 0x5f9e8a,
  glassBlue: 0x6c9cbd, glassGreen: 0x6aa39a, cladding: 0xd5d6d2, roofGreen: 0x5b8f6a, roofBlue: 0x4f78a6, tarmac: 0x5c5e62,
  marking: 0xe9e4d0, boxRed: 0xae3b2f, boxBlue: 0x2f5c9e, boxGreen: 0x3e7a4c, boxOrange: 0xd77a2c, boxGrey: 0x8b9095,
  boxWhite: 0xe4e2dc, craneBlue: 0x3d77b6, craneRed: 0xc2442f, hull: 0x2e3a48, hullRed: 0x9b3a30,
  busRed: 0xb43a30, busBlue: 0x3f6fb4, busWhite: 0xe7e5df, busGreen: 0x4c8a4b, pinkStone: 0xc99a88, pinkWash: 0xe8c0c0, purple: 0x5b2a86, bronze: 0x9a6b3c,
};
const GLOW: Record<string, [number, number]> = {
  lamp: [0xd9d4c4, 0xffc97a], windowLit: [0x5b6670, 0xffd79a], floodlight: [0xdfe3e6, 0xf4f7ff],
  clockFace: [0xf1ead6, 0xfff0c4], sign: [0xd8d3c6, 0xffe3a6], aviationRed: [0x8c2a24, 0xff3a28],
  // airfield lights: green thresholds, blue taxiway edges
  lampGreen: [0x2f6b3a, 0x46ff78], lampBlue: [0x2c4a7a, 0x4f86ff],
};

export interface LandmarkBuild {
  group: THREE.Group;
  /** called every frame: t seconds since start, night 0 (day) to 1 (full night) */
  animate?: (t: number, night: number) => void;
  notes?: string;
}
export type BuildFn = (lm: Landmark, kit: Kit) => LandmarkBuild;

/** A mapped feature converted to the model frame (see Kit.features). */
export interface LocalFeature extends Feature {
  ring?: [number, number][];
  /** courtyards inside the ring, in the model frame */
  holes?: [number, number][][];
  line?: [number, number][];
  pt?: [number, number];
}

export class Kit {
  readonly THREE = THREE;
  private mats = new Map<string, THREE.Material>();
  private glowing: { mat: THREE.MeshLambertMaterial; day: number }[] = [];
  private beams: THREE.MeshBasicMaterial[] = [];
  private floodlit: { mat: THREE.MeshLambertMaterial; k: number }[] = [];

  mat(name: MatName): THREE.Material {
    let m = this.mats.get(name);
    if (m) return m;
    if (name === 'beam') {
      const b = new THREE.MeshBasicMaterial({ color: 0xfff4d6, transparent: true, opacity: 0, depthWrite: false,
        blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
      this.beams.push(b);
      m = b;
    } else if (name in GLOW) {
      const [day, glow] = GLOW[name];
      const l = new THREE.MeshLambertMaterial({ color: day, emissive: glow, emissiveIntensity: 0 });
      this.glowing.push({ mat: l, day: name === 'aviationRed' ? 0.6 : 0 });
      m = l;
    } else {
      m = new THREE.MeshLambertMaterial({ color: BASE[name] ?? 0xff00ff });
    }
    this.mats.set(name, m);
    return m;
  }

  /**
   * A floodlit copy of a palette colour: the same colour by day, and at night it glows softly in
   * its own colour, as a floodlit gopuram, dome or facade does. strength is the night glow as a
   * share of the day colour (0.3 to 0.6 reads well).
   */
  lit(name: MatName, strength = 0.45): THREE.Material {
    const key = `lit:${name}:${strength}`;
    let m = this.mats.get(key);
    if (m) return m;
    const base = name in GLOW ? GLOW[name][0] : (BASE[name] ?? 0xff00ff);
    const l = new THREE.MeshLambertMaterial({ color: base, emissive: base, emissiveIntensity: 0 });
    l.name = key;
    this.floodlit.push({ mat: l, k: strength });
    this.mats.set(key, l);
    return l;
  }

  /**
   * A sign panel with real text in any script (Tamil and English signboards), drawn once into a canvas
   * texture with the browser's own fonts. Returns a flat panel `height` metres tall, centred on the
   * origin, facing +z; its width follows the text. With glow > 0 the letters light up at night.
   * Signs are the one place models use textures. Keep text to what the real sign says, no logos.
   */
  textPanel(text: string, o: { height: number; color?: string; bg?: string | null; glow?: number; font?: string; pad?: number;
    /** CSS font-style and font-weight (defaults: normal, bold) */ style?: string; weight?: string } = { height: 1 }): THREE.Mesh {
    const key = `text:${text}:${o.color ?? '#fff'}:${o.bg ?? ''}:${o.font ?? ''}:${o.style ?? ''}:${o.weight ?? ''}`;
    let mat = this.mats.get(key) as THREE.MeshLambertMaterial | undefined;
    let aspect = (mat?.userData.aspect as number) ?? 1;
    if (!mat) {
      const px = 96, pad = (o.pad ?? 0.18) * px;
      const font = `${o.style ?? 'normal'} ${o.weight ?? 'bold'} ${px}px ${o.font ?? '"Noto Sans Tamil", "Tamil Sangam MN", "Tamil MN", "Nirmala UI", "Latha", "Arial", sans-serif'}`;
      const c = document.createElement('canvas');
      const g = c.getContext('2d')!;
      g.font = font;
      const w = Math.ceil(g.measureText(text).width + pad * 2);
      c.width = Math.min(4096, w);
      c.height = Math.ceil(px * 1.35 + pad * 2);
      g.font = font;
      if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
      g.fillStyle = o.color ?? '#ffffff';
      g.textBaseline = 'middle';
      g.textAlign = 'center';
      g.fillText(text, c.width / 2, c.height / 2, c.width - pad);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      mat = new THREE.MeshLambertMaterial({ map: tex, transparent: !o.bg, alphaTest: o.bg ? 0 : 0.35,
        emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0, side: THREE.DoubleSide });
      aspect = c.width / c.height;
      mat.userData.aspect = aspect;
      this.mats.set(key, mat);
      if (o.glow) this.floodlit.push({ mat, k: o.glow });
    }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(o.height * aspect, o.height), mat);
    m.name = 'sign';
    m.userData.keepUV = true;
    return m;
  }

  /**
   * How strongly a material glows at full night (its emissive colour is multiplied by this), for the
   * far versions of landmarks that bake the glow into vertex colours: kit lamps and windows 1.6, floodlit
   * colours their strength, other materials with an emissive colour (model-driven lit glass) 1, else 0.
   */
  nightGlow(mat: THREE.Material): number {
    const g = this.glowing.find((x) => x.mat === mat);
    if (g) return 1.6;
    const f = this.floodlit.find((x) => x.mat === mat);
    if (f) return f.k;
    const e = (mat as THREE.MeshLambertMaterial).emissive;
    return e && (e.r + e.g + e.b) > 0.02 && !(mat as THREE.MeshLambertMaterial).emissiveMap ? 1 : 0;
  }

  /** Every material the kit has handed out (shared between models; never disposed with a model). */
  materials(): Set<THREE.Material> {
    return new Set(this.mats.values());
  }

  /** Merge geometries (same attribute layout) and dispose the inputs. */
  merge(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
    const prepared = geos.map((g) => (g.index ? g.toNonIndexed() : g));
    for (const g of prepared) { g.deleteAttribute('uv'); if (!g.getAttribute('normal')) g.computeVertexNormals(); }
    const out = mergeGeometries(prepared, false);
    for (const g of geos) g.dispose();
    for (const g of prepared) g.dispose();
    if (!out) throw new Error('merge failed: attribute layouts differ');
    return out;
  }

  /** A mesh with shadows set the usual way (casts and receives). */
  mesh(geo: THREE.BufferGeometry, name: MatName, opts: { cast?: boolean; receive?: boolean } = {}): THREE.Mesh {
    const m = new THREE.Mesh(geo, this.mat(name));
    m.castShadow = opts.cast ?? name !== 'beam';
    m.receiveShadow = opts.receive ?? name !== 'beam';
    m.name = name;
    return m;
  }

  /** The landmark's model frame: rotation angle so that +x is the long axis and +z the front. */
  frame(lm: Landmark): { angle: number; cos: number; sin: number } {
    let a = lm.angle ?? 0;
    if (lm.front && (lm.front[0] !== 0 || lm.front[1] !== 0)) {
      // local z of the front direction; flip the axis if the front would land on -z
      const lz = -lm.front[0] * Math.sin(a) + lm.front[1] * Math.cos(a);
      if (lz < 0) a += Math.PI;
    }
    return { angle: a, cos: Math.cos(a), sin: Math.sin(a) };
  }

  /** World (x, z) to the model frame. */
  toLocal(lm: Landmark, x: number, z: number): [number, number] {
    const { cos, sin } = this.frame(lm);
    const dx = x - lm.x, dz = z - lm.z;
    return [dx * cos + dz * sin, -dx * sin + dz * cos];
  }

  /** The OSM footprint ring in the model frame (empty for point or line landmarks). */
  ringLocal(lm: Landmark): [number, number][] {
    const r = lm.ring ?? [];
    const out: [number, number][] = [];
    for (let i = 0; i + 1 < r.length; i += 2) out.push(this.toLocal(lm, r[i], r[i + 1]));
    return out;
  }

  /** A mapped polyline (world x, z pairs) in the model frame. */
  lineLocal(lm: Landmark, pts: number[]): [number, number][] {
    const out: [number, number][] = [];
    for (let i = 0; i + 1 < pts.length; i += 2) out.push(this.toLocal(lm, pts[i], pts[i + 1]));
    return out;
  }

  /**
   * Mapped features of the site in the model frame, optionally filtered by kind or a test.
   * Each comes back with its ring / line / point converted; ids and tags are kept.
   */
  features(lm: Landmark, filter?: string | string[] | ((f: Feature) => boolean)): LocalFeature[] {
    const test = typeof filter === 'function' ? filter
      : filter ? ((f: Feature) => (Array.isArray(filter) ? filter.includes(f.k) : f.k === filter)) : () => true;
    const out: LocalFeature[] = [];
    for (const f of lm.features ?? []) {
      if (!test(f)) continue;
      out.push({ ...f, ring: f.r ? this.lineLocal(lm, f.r) : undefined, line: f.l ? this.lineLocal(lm, f.l) : undefined,
        pt: f.p ? this.toLocal(lm, f.p[0], f.p[1]) : undefined, holes: f.hl ? f.hl.map((h) => this.lineLocal(lm, h)) : undefined });
    }
    return out;
  }

  /** Model frame (x, z) to world (x, z). */
  toWorld(lm: Landmark, x: number, z: number): [number, number] {
    const { cos, sin } = this.frame(lm);
    return [lm.x + x * cos - z * sin, lm.z + x * sin + z * cos];
  }

  /**
   * Ground height at a model-frame point, relative to the model origin (lm.ground), from the
   * record's terrain grid (the same terrain the tiles draw). 0 where the site has no grid.
   */
  groundAt(lm: Landmark, x: number, z: number): number {
    const g = lm.grid;
    if (!g) return 0;
    const [wx, wz] = this.toWorld(lm, x, z);
    const fx = Math.min(Math.max((wx - g.x0) / g.step, 0), g.nx - 1.001);
    const fz = Math.min(Math.max((wz - g.z0) / g.step, 0), g.nz - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const h = (a: number, b: number) => g.h[b * g.nx + a];
    const y = (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
    return y - lm.ground;
  }

  /** One mapped feature by OSM id or exact name, in the model frame (undefined if not mapped). */
  feature(lm: Landmark, idOrName: string): LocalFeature | undefined {
    return this.features(lm, (f) => f.id === idOrName || f.n === idOrName)[0];
  }

  /** Night factor 0..1: lights up every glowing material and fades the beams in. */
  setNight(n: number) {
    for (const { mat, day } of this.glowing) mat.emissiveIntensity = Math.max(day, n) * 1.6;
    for (const b of this.beams) b.opacity = 0.16 * n;
    for (const { mat, k } of this.floodlit) mat.emissiveIntensity = n * k;
  }
}
