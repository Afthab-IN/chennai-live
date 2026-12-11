// Shared parts for the famous stores: T. Nagar's Usman Road and Ranganathan Street, and the big branches elsewhere
// (Saravana Stores, Pothys, The Chennai Silks, Kumaran, RmKV, Lalithaa, Nalli, Naidu Hall, GRT, Kalyan, Prince).
// Built on _modern.ts (read its header first): everything here draws into a Modern context M, so every part of
// _modern (mass, facade, canopy, ledLine, outline, sign, parkingDeck...) works alongside it. Never loaded as a landmark.
//
// THE CONTEXT
//   const S = new Shop(kit, lm, seed);   S.M is the Modern context, S.grove a Grove (potted palms, street trees)
//   ...build the store with the functions below and the _modern ones, drawing into S.M...
//   S.build(group);   return { group, animate: S.M.animate, notes };     (animate lights the warm glass at night)
//
// FACES BY THE REAL COMPASS
//   The record's frame turns with the footprint's long axis, so +z is not always the street. Find faces by compass:
//   S.dir('E') or S.dir(105)          a compass point (or a bearing in degrees) as a unit model-frame direction
//   face(ring, dir)                   the longest edge whose outward normal is within about 50 degrees of dir
//   outer(ring, dir)                  the edge facing dir that lies furthest along it (the street end of an L)
//   S.ring(id)                        a mapped footprint ring by OSM id ([] when it is not mapped any more)
//   fromLeft(e, s)                    u along an edge for s metres from its left end as seen from the street
//   freeEdge(c, n, w)                 an Edge for a free-standing board w wide centred at c, facing n (roof signs)
//   slice(ring, e, d0, d1)            the part of a ring from d0 to d1 metres in from edge e (front blocks, rear wings)
//
// SIGNS  (the store's own name only, as its real board shows it, in the real colours; never logos or people)
//   S.text(e, u, y, text, o)          one line of real text (kit.textPanel: Tamil and English in the browser's own
//                                     fonts), centred at u, its panel from y up o.h metres (capitals fill about 0.45
//                                     of o.h, Tamil about 0.55), o.off out of the wall; o.glow > 0 lights it at night;
//                                     o.maxW shrinks it to fit (o.squeeze narrows it instead). Returns {w, h}.
//   S.textAt(p, n, text, o)           the same at a free point (x, y, z) facing n
//   S.vertical(e, u, yTop, text, o)   letters stacked top to bottom (vertical tower signs)
//   S.board(e, u, y, w, h, o)         a signboard: a box in the board colour (a lit copy glows as a lightbox), a frame,
//                                     an LED outline, and lines of text stacked and fitted to it
//   S.hoarding(e, u, y, w, h, o)      a giant board on a steel lattice frame standing on a roof (or the ground) at y,
//                                     the board from y + lift up, closed at the back, its lines of text in front
//   S.signBox(c, n, yTop, w, panels)  a free-standing closed box at c facing n: coloured panels stacked down from yTop,
//                                     each with its lines of text (corner boxes, angled boxes, pylons); returns its Edge
//   turn(n, deg)                      a direction turned by deg degrees (positive: anticlockwise seen from above)
//   lattice(M, e, u, w, d, y0, y1, o) the steel frame alone (posts, rails, X-bracing)
//   poster(M, e, u, y, w, h, o)       a plain lit panel in a frame, where the real board shows a film star or a model
//
// FACADES
//   flutes(M, e, u0, u1, y0, y1, o)   vertical fluting (instanced fins)
//   diamonds(M, e, u0, u1, y0, y1, o) 3D diamond relief: staggered square pyramids turned 45 degrees (instanced)
//   trellis(M, e, u0, u1, y0, y1, o)  a lattice screen of interlocking diamond rings (instanced)
//   tiles(M, e, u0, u1, y0, y1, o)    tile joints over a plain wall (instanced)
//   shopGlass(M, e, u0, u1, y0, y1, o) a glazed shop storey: display windows between piers, lit warm at night
//   goldFront(M, e, u0, u1, y0, y1, o) a jewellery front: champagne glass in gold frames with gold floor bands
//   bands(M, e, u0, u1, ys, h, mat)   horizontal bands (cornices, string courses) proud of a wall
//   hipRoof(M, c, t, w, d, y, rise)   a hipped roof (slate, tiles, sheet) over a w x d block, ridge along t
//
// LIGHTS
//   ledRun(M, e, u0, u1, y, mat)      one LED strip along a wall;   ledRect(M, e, u0, u1, y0, y1, mat)  round a panel
//   ledUp(M, e, u, y0, y1, mat)       a vertical strip;   strands(M, e, u0, u1, y0, y1, o)  festive string lights
//   (and from _modern: ledLine, outline, uplights)
//
// STREET
//   steps(M, e, u0, u1, y, o)         granite steps up to a floor level y, with handrails
//   umbrella(M, x, z, y, r, o)        a tensile umbrella canopy on a post;   awning(M, e, u0, u1, y, depth, drop, o)
//   booth(M, p, n, o)                 a security booth;   detector(M, p, n)  a door-frame metal detector
//   barriers(M, a, b, o)              crowd barriers;   stalls(M, e, u0, u1, off, o)  pavement stalls under tarpaulins
//   flags(M, e, u0, u1, off, o)       feather flags on poles
//
// CAR PARKS
//   carPark(M, ring, levels, fh, o)   a multi-level car park: open decks, a roof deck with cars or a sheet roof on
//                                     columns, the entrance with a P sign
//   lot(M, ring, o)                   an open lot: cars in rows, a ticket booth, covered stack-parking units
//
// SMALL HELPERS
//   facing(ring, dir) every edge facing dir;  levels(y0, y1, n) storey lines;  boxOf(ring) centre and size;
//   atLeft(e, s, off) the point s metres from an edge's left end;  S.lines(e, u, y, w, h, lines, off) a text stack
//
// LEFT AND RIGHT (the one trap): u runs along an edge's tangent from its start, which may be either end. Anything
// placed by what the street sees ("the pier at the south end", "Tamil on the left") goes through fromLeft(e, s): a
// reader facing a wall that faces east looks west, so their left is south; facing a north wall, their left is east.
// freeEdge() boards already run left to right.
//
// EXAMPLE
//   const S = new Shop(kit, lm, 7), M = S.M;
//   const ring = S.ring('w1127416929'), front = face(ring, S.dir('W')), U = (s: number) => fromLeft(front, s);
//   mass(M, ring, 0, 22.6, { body: 'terracotta', parapet: 0, roof: 'concrete', facade: null });
//   shopGlass(M, front, 0.2, front.len - 0.2, 0.2, 2.6, { pier: 'cream', frame: 'gold' });
//   S.board(front, U(front.len / 2), 2.7, front.len - 2, 1.9, { mat: 'gold@0.3', lines: [
//     { text: 'ஸ்ரீ குமரன் ஸ்டோர்ஸ்', h: 1.05, color: '#ffffff', glow: 0.9 },
//     { text: 'Sri Kumaran Stores', h: 0.95, color: '#ffffff', font: SCRIPT, glow: 0.9 }] });
//   S.build(group);   return { group, animate: M.animate, notes };
//
// Used by: saravana_legend, saravana_elite_gold, saravana_elite_diamonds, saravana_thanga_nagai, pothys_tnagar,
// chennai_silks_tnagar, kumaran_silks, sri_kumaran_stores, rmkv_tnagar, lalithaa_jewellery.
//
// Units are metres, +y up, the model frame of kit.ts; heights relative to lm.ground. Edges come from ringEdges()
// (outward normal n, tangent t); u runs along t from the edge's start a. Text panels keep their own meshes (one draw
// call each, a canvas texture each), so keep signs to the real boards.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit } from '../kit';
import { Grove } from './_planting';
import {
  Modern, type Edge, type MKey, type V2, type V3, at, bboxOf, centreOf, facade, inset, ledLine, parkCars, parkingDeck,
  ringEdges, sign, skylight, subEdge, textWidth, warm,
} from './_modern';

export type { Edge, MKey, V2, V3 };

// ================================================================================================== context

export type Compass = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
const BEARING: Record<Compass, number> = { N: 0, NE: 45, E: 90, SE: 135, S: 180, SW: 225, W: 270, NW: 315 };

export interface TextOpts {
  /** panel height (m); capitals fill about 0.45 of it, Tamil about 0.55 */
  h: number;
  /** CSS colours of the letters and of an opaque background (none: the letters alone) */
  color?: string; bg?: string | null;
  /** night glow of the letters (0 unlit; 0.6 to 1.2 for lit letters and lightboxes) */
  glow?: number;
  /** CSS font family list (default the kit's Tamil-capable sans); e.g. SCRIPT for script names */
  font?: string; pad?: number;
  /** CSS font-style and font-weight (defaults: normal, bold), passed to kit.textPanel */
  style?: string; weight?: string;
  /** fit into this width: shrink the whole line (default) or squeeze it narrower (squeeze: true) */
  maxW?: number; squeeze?: boolean;
  /** offset out of the wall (default 0.12) */
  off?: number;
}

/** A script face for names written in script on the real boards (falls back to the browser's cursive). */
export const SCRIPT = '"Snell Roundhand", "Apple Chancery", "Segoe Script", "Brush Script MT", cursive';
/** A serif face for the classical boards. */
export const SERIF = '"Times New Roman", "Tamil Sangam MN", Georgia, serif';

export interface Line {
  text: string; h: number; color?: string; font?: string; glow?: number; squeeze?: boolean;
  /** extra space above this line (m) */
  gap?: number;
}

export interface BoardOpts {
  /** the board (a palette key; a lit copy 'white@0.5' glows as a lightbox at night) and its depth out of the wall */
  mat?: MKey; depth?: number;
  /** a frame round the board: material and width */
  frame?: MKey; fw?: number;
  /** an LED strip round the board's front edge */
  led?: MKey;
  /** lines of text, top to bottom, centred on the board and fitted to its width */
  lines?: Line[];
  /** margin kept clear inside the board edge (default 6% of the height) */
  margin?: number;
  off?: number;
}

export interface HoardingOpts extends BoardOpts {
  /** height of the bare frame under the board (m) */
  lift?: number;
  /** depth of the lattice frame behind the board */
  frameDepth?: number;
  /** frame steel */
  steel?: MKey;
}

/**
 * The store context: a Modern context (S.M) plus the real-text signs (each a textured panel that keeps its own mesh)
 * and a Grove for potted palms and trees. Every part goes into S.M, S.grove or S.text; S.build(group) flushes them.
 */
export class Shop {
  readonly M: Modern;
  readonly grove: Grove;
  private texts: THREE.Mesh[] = [];
  constructor(readonly kit: Kit, readonly lm: Landmark, seed = 5) {
    this.M = new Modern(kit, lm, seed);
    this.grove = new Grove(kit, lm, seed + 101);
  }

  /** A compass point, or a bearing in degrees clockwise from north, as a unit model-frame direction. */
  dir(c: Compass | number): V2 {
    const r = ((typeof c === 'number' ? c : BEARING[c]) * Math.PI) / 180;
    const p = this.kit.toLocal(this.lm, this.lm.x + Math.sin(r), this.lm.z - Math.cos(r));
    return [p[0], p[1]];
  }

  /** A mapped footprint ring by OSM id, [] when it is not in the record. */
  ring(id: string): V2[] { return (this.kit.feature(this.lm, id)?.ring as V2[] | undefined) ?? []; }

  /** One line of real text on a wall, centred at u, its panel bottom at y. */
  text(e: Edge, u: number, y: number, text: string, o: TextOpts): { w: number; h: number } {
    const p = at(e, u, o.off ?? 0.12);
    return this.textAt([p[0], y, p[1]], e.n, text, o);
  }

  /** One line of real text at a free point (x, bottom y, z) facing n. */
  textAt(p: V3, n: V2, text: string, o: TextOpts): { w: number; h: number } {
    const m = this.kit.textPanel(text, { height: o.h, color: o.color, bg: o.bg ?? null, glow: o.glow, font: o.font, pad: o.pad, style: o.style, weight: o.weight });
    const g = m.geometry as THREE.PlaneGeometry;
    let w = g.parameters.width, h = o.h;
    if (o.maxW && w > o.maxW) {
      const k = o.maxW / w;
      if (o.squeeze) m.scale.set(k, 1, 1);
      else { m.scale.set(k, k, 1); h *= k; }
      w = o.maxW;
    }
    m.position.set(p[0], p[1] + h / 2, p[2]);
    m.rotation.y = Math.atan2(n[0], n[1]);
    this.texts.push(m);
    return { w, h };
  }

  /** Letters stacked top to bottom (a vertical tower sign), each panel h tall, from yTop down. */
  vertical(e: Edge, u: number, yTop: number, text: string, o: TextOpts & { step?: number }) {
    const step = o.step ?? o.h * 0.78;
    let y = yTop - o.h;
    for (const ch of [...text]) {
      if (ch !== ' ') this.text(e, u, y, ch, o);
      y -= ch === ' ' ? step * 0.5 : step;
    }
  }

  /** A signboard on a wall: centred at u, from y up h, w wide, with its frame, LED outline and lines of text. */
  board(e: Edge, u: number, y: number, w: number, h: number, o: BoardOpts = {}) {
    const M = this.M, off = o.off ?? 0.05, d = o.depth ?? 0.3;
    if (o.mat) M.wallBox(o.mat, e, u - w / 2, u + w / 2, y, y + h, d, off);
    const face = off + (o.mat ? d : 0);
    if (o.frame) {
      const fw = o.fw ?? Math.min(0.25, h * 0.06), fd = 0.08;
      M.wallBox(o.frame, e, u - w / 2 - fw, u + w / 2 + fw, y + h, y + h + fw, d + fd, off);
      M.wallBox(o.frame, e, u - w / 2 - fw, u + w / 2 + fw, y - fw, y, d + fd, off);
      M.wallBox(o.frame, e, u - w / 2 - fw, u - w / 2, y, y + h, d + fd, off);
      M.wallBox(o.frame, e, u + w / 2, u + w / 2 + fw, y, y + h, d + fd, off);
    }
    if (o.led) ledRect(M, e, u - w / 2, u + w / 2, y, y + h, o.led, face + 0.06, 0.1);
    if (o.lines?.length) this.lines(e, u, y, w, h, o.lines, face + 0.03, o.margin ?? h * 0.06);
  }

  /** Lines of text stacked and centred in a w by h box on a wall (the box from y up), at offset off. */
  lines(e: Edge, u: number, y: number, w: number, h: number, lines: Line[], off: number, margin = 0) {
    const total = lines.reduce((s, l, i) => s + l.h + (i ? l.gap ?? 0 : 0), 0);
    const k = total > h - 2 * margin ? (h - 2 * margin) / total : 1;
    let top = y + h / 2 + (total * k) / 2;
    lines.forEach((l, i) => {
      if (i) top -= (l.gap ?? 0) * k;
      const r = this.text(e, u, top - l.h * k, l.text, { h: l.h * k, color: l.color, font: l.font, glow: l.glow, maxW: w - 2 * margin, squeeze: l.squeeze, off });
      // a line shrunk to fit sits in the middle of its slot
      top -= l.h * k;
      void r;
    });
  }

  /**
   * A giant board on a steel lattice frame standing at y (a roof or the ground): the bare frame up to y + lift, the
   * board above it h tall and w wide, closed at the back, its lines of text on the front. The frame stands behind the
   * board, frameDepth deep. e is the wall (or a freeEdge) the board faces out from; u its centre.
   */
  hoarding(e: Edge, u: number, y: number, w: number, h: number, o: HoardingOpts = {}) {
    const M = this.M, lift = o.lift ?? 0, fd = o.frameDepth ?? Math.max(1.2, h * 0.3), off = o.off ?? 0.2;
    const steel = o.steel ?? 'darkSteel', d = o.depth ?? 0.35;
    lattice(M, e, u, w * 0.94, fd, y, y + lift + h * 0.92, { mat: steel, off: off - fd });
    // the board: a closed box (its back seen from behind), the face in the board colour
    const yb = y + lift;
    const c = at(e, u, off + d / 2);
    M.onWall(M.unit('box', steel), c[0], yb, c[1], e.n, w, h, d);
    this.board(e, u, yb, w, h, { ...o, off: off + d, depth: 0.06 });
  }

  /**
   * A free-standing closed sign box centred at c facing n, w wide and depth deep: coloured panels stacked down from
   * yTop, each with its own lines of text on the front (corner boxes, pylons, angled boxes beside an entrance).
   */
  signBox(c: V2, n: V2, yTop: number, w: number, panels: { h: number; mat: MKey; lines?: Line[] }[], o: { depth?: number; led?: MKey } = {}) {
    const M = this.M, d = o.depth ?? 0.5, e = freeEdge(c, n, w);
    let y = yTop;
    for (const p of panels) {
      y -= p.h;
      const q = at(e, w / 2, 0);
      M.onWall(M.unit('box', p.mat), q[0], y, q[1], e.n, w, p.h, d);
      if (p.lines?.length) this.lines(e, w / 2, y, w, p.h, p.lines, d / 2 + 0.03, p.h * 0.08);
    }
    if (o.led) ledRect(M, e, 0, w, y, yTop, o.led, d / 2 + 0.05, 0.08);
    return e;
  }

  /** Flush everything into the group: the Modern context, the planting and the text panels. */
  build(group: THREE.Group) {
    this.grove.build(group);
    this.M.build(group);
    for (const t of this.texts) group.add(t);
  }
}

// ================================================================================================== faces

/** The longest edge of a ring facing dir (outward normal within about 50 degrees), else the one facing it best. */
export function face(ring: V2[], d: V2, minLen = 1.5): Edge {
  const es = ringEdges(ring, 0.3);
  let best: Edge | null = null, score = -Infinity;
  for (const e of es) {
    const c = e.n[0] * d[0] + e.n[1] * d[1];
    if (c < 0.64 || e.len < minLen) continue;
    if (e.len * c > score) { score = e.len * c; best = e; }
  }
  if (best) return best;
  for (const e of es) { const c = e.n[0] * d[0] + e.n[1] * d[1]; if (c > score) { score = c; best = e; } }
  return best!;
}

/**
 * The outermost edge facing dir: of the edges within about 50 degrees of dir, the one whose midpoint lies furthest
 * along dir (the street end of an L-shaped footprint, not its longest inner face).
 */
export function outer(ring: V2[], d: V2, minLen = 1.5): Edge {
  const es = ringEdges(ring, 0.3).filter((e) => e.len >= minLen && e.n[0] * d[0] + e.n[1] * d[1] >= 0.64);
  if (!es.length) return face(ring, d, minLen);
  const pos = (e: Edge) => ((e.a[0] + e.b[0]) / 2) * d[0] + ((e.a[1] + e.b[1]) / 2) * d[1];
  return es.sort((a, b) => pos(b) - pos(a))[0];
}

/** Every edge facing within the cone cos of dir (longest first). */
export function facing(ring: V2[], d: V2, cos = 0.64, minLen = 0.5): Edge[] {
  return ringEdges(ring, 0.3).filter((e) => e.len >= minLen && e.n[0] * d[0] + e.n[1] * d[1] >= cos).sort((a, b) => b.len - a.len);
}

/** u along an edge for s metres from its left end as seen from outside (the reading direction is (n.z, -n.x)). */
export function fromLeft(e: Edge, s: number): number {
  const r = e.n[1] * e.t[0] - e.n[0] * e.t[1];
  return r > 0 ? s : e.len - s;
}

/**
 * An Edge for a free-standing board w wide centred at c, facing n: u runs from 0 at the board's left end to w at its
 * right end as a reader facing it sees them (u = w / 2 is its centre).
 */
export function freeEdge(c: V2, n: V2, w: number): Edge {
  const t: V2 = [n[1], -n[0]];
  const a: V2 = [c[0] - t[0] * w / 2, c[1] - t[1] * w / 2], b: V2 = [c[0] + t[0] * w / 2, c[1] + t[1] * w / 2];
  return { a, b, len: w, t, n, i: 0 };
}

/**
 * The part of a ring between d0 and d1 metres in from an edge's line (measured along -n): a front block, a rear wing.
 * Returns [] when nothing is left.
 */
export function slice(r: V2[], e: Edge, d0: number, d1: number): V2[] {
  const depth = (p: V2) => (p[0] - e.a[0]) * -e.n[0] + (p[1] - e.a[1]) * -e.n[1];
  const cut = (pts: V2[], f: (p: V2) => number): V2[] => {
    const out: V2[] = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p);
      if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
    return out;
  };
  const a = cut(r, (p) => depth(p) - d0);
  const b = a.length >= 3 ? cut(a, (p) => d1 - depth(p)) : [];
  return b.length >= 3 ? b : [];
}

/** A direction turned by deg degrees about +y (positive turns +x towards -z, anticlockwise seen from above). */
export function turn(n: V2, deg: number): V2 {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [n[0] * c + n[1] * s, -n[0] * s + n[1] * c];
}

/** Evenly spaced levels from y0 to y1 in n storeys: [y0, ..., y1] (n + 1 values). */
export function levels(y0: number, y1: number, n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i <= n; i++) out.push(y0 + ((y1 - y0) * i) / n);
  return out;
}

// ================================================================================================== frames and posters

export interface LatticeOpts { mat?: MKey; bay?: number; rail?: number; off?: number; size?: number }

/**
 * A steel lattice frame (a hoarding's or a roof sign's support): posts front and back every bay, horizontal rails
 * every rail metres and X-bracing on the front and back faces. Centred at u along e, w wide, d deep, from y0 to y1,
 * its front face off metres out (negative: behind the wall line).
 */
export function lattice(M: Modern, e: Edge, u: number, w: number, d: number, y0: number, y1: number, o: LatticeOpts = {}) {
  const mat = o.mat ?? 'darkSteel', off = o.off ?? 0, sz = o.size ?? 0.22;
  const nb = Math.max(1, Math.round(w / (o.bay ?? 3.5))), H = y1 - y0;
  const nr = Math.max(1, Math.round(H / (o.rail ?? 2.6)));
  const post = M.unit('box', mat);
  const faces = [off + sz / 2, off + d - sz / 2];
  for (const z of faces) {
    for (let k = 0; k <= nb; k++) {
      const p = at(e, u - w / 2 + (w * k) / nb, z);
      M.onWall(post, p[0], y0, p[1], e.n, sz, H, sz);
    }
    for (let j = 0; j <= nr; j++) {
      const p = at(e, u, z);
      M.onWall(post, p[0], y0 + (H * j) / nr - sz / 2, p[1], e.n, w, sz * 0.8, sz * 0.8);
    }
    for (let k = 0; k < nb; k++) {
      for (let j = 0; j < nr; j++) {
        const ua = u - w / 2 + (w * k) / nb, ub = u - w / 2 + (w * (k + 1)) / nb;
        const ya = y0 + (H * j) / nr, yb = y0 + (H * (j + 1)) / nr;
        const A = at(e, ua, z), B = at(e, ub, z);
        M.G.beam(mat, [A[0], ya, A[1]], [B[0], yb, B[1]], 0.08, 0.08);
        M.G.beam(mat, [B[0], ya, B[1]], [A[0], yb, A[1]], 0.08, 0.08);
      }
    }
  }
  // ties front to back at the posts' tops and feet
  for (let k = 0; k <= nb; k += Math.max(1, nb)) {
    const p = at(e, u - w / 2 + (w * k) / nb, off + d / 2);
    for (const y of [y0 + 0.3, y1 - 0.3]) M.onWall(post, p[0], y, p[1], e.n, sz * 0.8, sz * 0.8, d);
  }
}

/** A plain panel in a frame where the real board shows a film star or a model: backlit at night like the real board, no image. */
export function poster(M: Modern, e: Edge, u: number, y: number, w: number, h: number, o: { mat?: MKey; frame?: MKey; off?: number; depth?: number } = {}) {
  const off = o.off ?? 0.05, d = o.depth ?? 0.25;
  M.wallBox(o.frame ?? 'darkSteel', e, u - w / 2 - 0.15, u + w / 2 + 0.15, y - 0.15, y + h + 0.15, d, off);
  M.wallQuad(o.mat ?? 'sand@0.95', e, u - w / 2, u + w / 2, y, y + h, off + d + 0.02);
}

// ================================================================================================== facades

export interface PatternOpts { mat?: MKey; off?: number; size?: number; depth?: number; step?: number; width?: number }

/** Vertical fluting: fins every step metres from u0 to u1, y0 to y1 (instanced). */
export function flutes(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: PatternOpts = {}) {
  const step = o.step ?? 0.45, n = Math.max(1, Math.round((u1 - u0) / step));
  const key = M.unit('fin', o.mat ?? 'stone');
  for (let k = 0; k <= n; k++) {
    const p = at(e, u0 + ((u1 - u0) * k) / n, o.off ?? 0.02);
    M.onWall(key, p[0], y0, p[1], e.n, o.width ?? 0.16, y1 - y0, o.depth ?? 0.12);
  }
}

/** The unit square pyramid turned 45 degrees: a diamond of base 1 x 1 in the wall plane (x -0.5..0.5, y 0..1), apex out at z = 1. */
function pyramidGeo(): THREE.BufferGeometry {
  const P: V3[] = [[0, 0, 0], [0.5, 0.5, 0], [0, 1, 0], [-0.5, 0.5, 0]], A: V3 = [0, 0.5, 1], pos: number[] = [];
  for (let i = 0; i < 4; i++) pos.push(...P[i], ...P[(i + 1) % 4], ...A);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** The unit diamond ring: four flat bars round a diamond of base 1 x 1 in the wall plane (bar width 0.09). */
function diamondRingGeo(): THREE.BufferGeometry {
  const P: V2[] = [[0, 0], [0.5, 0.5], [0, 1], [-0.5, 0.5]], c: V2 = [0, 0.5], t = 0.09, pos: number[] = [];
  const inn = (p: V2): V2 => [p[0] + (c[0] - p[0]) * t * 2, p[1] + (c[1] - p[1]) * t * 2];
  for (let i = 0; i < 4; i++) {
    const a = P[i], b = P[(i + 1) % 4], ai = inn(a), bi = inn(b);
    pos.push(a[0], a[1], 0, b[0], b[1], 0, bi[0], bi[1], 0, a[0], a[1], 0, bi[0], bi[1], 0, ai[0], ai[1], 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** Place a unit on a staggered diamond grid (rows half a module apart, every other row shifted half a module). */
function diamondGrid(M: Modern, key: string, e: Edge, u0: number, u1: number, y0: number, y1: number, s: number, depth: number, off: number) {
  const rows = Math.floor((y1 - y0 - s) / (s / 2)) + 1;
  for (let j = 0; j < rows; j++) {
    const y = y0 + (j * s) / 2;
    const shift = j % 2 ? s / 2 : 0;
    for (let u = u0 + s / 2 + shift; u <= u1 - s / 2 + 1e-6; u += s) {
      const p = at(e, u, off);
      M.onWall(key, p[0], y, p[1], e.n, s, s, depth);
    }
  }
}

/** 3D diamond relief cladding: staggered square pyramids turned 45 degrees, module size, depth out (instanced). */
export function diamonds(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: PatternOpts = {}) {
  const key = M.custom('pyr45', o.mat ?? 'white', pyramidGeo);
  diamondGrid(M, key, e, u0, u1, y0, y1, o.size ?? 1.2, o.depth ?? 0.35, o.off ?? 0.03);
}

/** A lattice screen of interlocking diamond rings (a Moroccan trellis read from the street), module size (instanced). */
export function trellis(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: PatternOpts = {}) {
  const key = M.custom('diamondRing', o.mat ?? 'stone', diamondRingGeo, false);
  diamondGrid(M, key, e, u0, u1, y0, y1, o.size ?? 1.1, 1, o.off ?? 0.04);
}

/** Tile joints over a plain wall: vertical and horizontal lines every step metres (instanced). */
export function tiles(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: PatternOpts & { stepY?: number } = {}) {
  const mat = o.mat ?? 'stone', s = o.step ?? 1.2, sy = o.stepY ?? s, w = o.width ?? 0.05, off = o.off ?? 0.03;
  const fin = M.unit('fin', mat, false), bar = M.unit('bar', mat, false);
  const nu = Math.max(1, Math.round((u1 - u0) / s));
  for (let k = 1; k < nu; k++) { const p = at(e, u0 + ((u1 - u0) * k) / nu, off); M.onWall(fin, p[0], y0, p[1], e.n, w, y1 - y0, 0.02); }
  const c = at(e, (u0 + u1) / 2, off);
  for (let y = y0 + sy; y < y1 - 0.05; y += sy) M.onWall(bar, c[0], y, c[1], e.n, u1 - u0, w, 0.02);
}

/**
 * A hipped roof (slate, tiles or sheet) w along t and d across, centred at c, its eaves at y, its ridge rise above;
 * the ridge runs along t and is w - d long (a pyramid when w <= d).
 */
export function hipRoof(M: Modern, c: V2, t: V2, w: number, d: number, y: number, rise: number, mat: MKey = 'roofRed') {
  const n: V2 = [-t[1], t[0]], hw = w / 2, hd = d / 2, hr = Math.max(0, hw - hd);
  const P = (a: number, b: number, yy: number): V3 => [c[0] + t[0] * a + n[0] * b, yy, c[1] + t[1] * a + n[1] * b];
  const c0 = P(-hw, -hd, y), c1 = P(hw, -hd, y), c2 = P(hw, hd, y), c3 = P(-hw, hd, y), r0 = P(-hr, 0, y + rise), r1 = P(hr, 0, y + rise);
  M.G.quad(mat, c0, c1, r1, r0, [0, 1, 0]);
  M.G.quad(mat, c2, c3, r0, r1, [0, 1, 0]);
  M.G.triF(mat, c1, c2, r1, [0, 1, 0]);
  M.G.triF(mat, c3, c0, r0, [0, 1, 0]);
}

/** Horizontal bands proud of a wall (cornices, string courses) at each height in ys, h tall, d deep. */
export function bands(M: Modern, e: Edge, u0: number, u1: number, ys: number[], h: number, mat: MKey, d = 0.3, off = 0) {
  for (const y of ys) M.wallBox(mat, e, u0, u1, y, y + h, d, off);
}

export interface GlassOpts {
  /** display window bay, pier width and pier material */
  bay?: number; pierW?: number; pier?: MKey;
  /** glass by day and lit at night, the frame (mullions, transom) */
  glass?: MKey; lit?: MKey; frame?: MKey;
  /** a transom bar this far below the top (0 for none) and the stall riser height under the glass */
  transom?: number; riser?: number; riserMat?: MKey;
  off?: number;
}

/** A glazed shop storey: display windows between piers (lit warm at night), a central mullion and a transom per bay. */
export function shopGlass(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: GlassOpts = {}) {
  const pw = o.pierW ?? 0.6, n = Math.max(1, Math.round((u1 - u0) / (o.bay ?? 4.5))), bw = (u1 - u0) / n, off = o.off ?? 0.05;
  const glass = o.glass ?? warm('glass'), lit = o.lit ?? glass, frame = M.unit('fin', o.frame ?? 'darkSteel'), bar = M.unit('bar', o.frame ?? 'darkSteel');
  const riser = o.riser ?? 0.35;
  for (let k = 0; k < n; k++) {
    const a = u0 + k * bw + pw / 2, b = u0 + (k + 1) * bw - pw / 2;
    M.wallQuad(k % 3 === 1 ? lit : glass, e, a, b, y0 + riser, y1, off);
    if (riser > 0) M.wallBox(o.riserMat ?? 'darkGranite', e, a, b, y0 - 0.2, y0 + riser, 0.12, off);
    const m = at(e, (a + b) / 2, off);
    M.onWall(frame, m[0], y0 + riser, m[1], e.n, 0.07, y1 - y0 - riser, 0.08);
    if ((o.transom ?? 0.9) > 0) M.onWall(bar, m[0], y1 - (o.transom ?? 0.9), m[1], e.n, b - a, 0.08, 0.08);
  }
  for (let k = 0; k <= n; k++) {
    const u = u0 + k * bw;
    M.wallBox(o.pier ?? 'darkGranite', e, Math.max(u0, u - pw / 2), Math.min(u1, u + pw / 2), y0 - 0.2, y1, 0.2, off);
  }
}

/** A jewellery front: champagne (or gold) glass in a grid of gold frames, gold bands at the floors, lit warm at night. */
export function goldFront(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { floor?: number; bay?: number; glass?: MKey; frame?: MKey; band?: MKey; share?: number } = {}) {
  facade(M, subEdge(e, u0, u1), y0, y1, {
    kind: 'curtain', glass: o.glass ?? 'sand', lit: warm('sand'), share: o.share ?? 0.85, mode: 'retail', floor: o.floor ?? 4.2,
    bay: o.bay ?? 3, mullion: 1.5, frame: o.frame ?? 'gold', band: 0.55, spandrel: o.band ?? 'gold', md: 0.18,
  });
}

// ================================================================================================== lights

/** One LED strip along a wall from u0 to u1 at y, off out. */
export function ledRun(M: Modern, e: Edge, u0: number, u1: number, y: number, mat: MKey, off = 0.25, w = 0.14) {
  const a = at(e, u0, off), b = at(e, u1, off);
  ledLine(M, [a[0], y, a[1]], [b[0], y, b[1]], mat, w);
}

/** A vertical LED strip on a wall at u from y0 to y1. */
export function ledUp(M: Modern, e: Edge, u: number, y0: number, y1: number, mat: MKey, off = 0.25, w = 0.14) {
  const a = at(e, u, off);
  ledLine(M, [a[0], y0, a[1]], [a[0], y1, a[1]], mat, w);
}

/** An LED outline round a rectangle on a wall. */
export function ledRect(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, mat: MKey, off = 0.25, w = 0.14) {
  ledRun(M, e, u0, u1, y0, mat, off, w);
  ledRun(M, e, u0, u1, y1, mat, off, w);
  ledUp(M, e, u0, y0, y1, mat, off, w);
  ledUp(M, e, u1, y0, y1, mat, off, w);
}

/** Festive string lights hanging down a facade: thin strands every step metres (warm lamps at night, instanced). */
export function strands(M: Modern, e: Edge, u0: number, u1: number, y0: number, y1: number, o: { step?: number; mat?: MKey; off?: number } = {}) {
  const key = M.unit('fin', o.mat ?? 'lamp', false), step = o.step ?? 0.7, n = Math.max(1, Math.round((u1 - u0) / step));
  for (let k = 0; k <= n; k++) {
    const p = at(e, u0 + ((u1 - u0) * k) / n, o.off ?? 0.3);
    M.onWall(key, p[0], y0, p[1], e.n, 0.05, y1 - y0, 0.05);
  }
}

// ================================================================================================== street

/** Granite entrance steps from the street up to a floor level y, from u0 to u1, in front of the wall; handrails. */
export function steps(M: Modern, e: Edge, u0: number, u1: number, y: number, o: { n?: number; tread?: number; mat?: MKey; rail?: MKey; rails?: number; off?: number } = {}) {
  const n = o.n ?? Math.max(1, Math.round(y / 0.165)), rise = y / n, tread = o.tread ?? 0.32, off = o.off ?? 0;
  const mat = o.mat ?? 'granite';
  for (let k = 0; k < n; k++) M.wallBox(mat, e, u0, u1, -1.5, (k + 1) * rise, (n - k) * tread, off);
  const rails = o.rails ?? 2;
  if (!rails || !o.rail) return;
  for (let r = 0; r < rails; r++) {
    const u = u0 + 0.3 + ((u1 - u0 - 0.6) * r) / Math.max(1, rails - 1);
    const A = at(e, u, off + n * tread - 0.15), B = at(e, u, off + 0.2);
    M.G.beam(o.rail, [A[0], rise + 0.95, A[1]], [B[0], y + 0.95, B[1]], 0.06, 0.06);
    M.G.post(o.rail, A[0], A[1], 0, rise + 0.95, 0.04, 0.04, 5);
    M.G.post(o.rail, B[0], B[1], y, y + 0.95, 0.04, 0.04, 5);
  }
}

/** A tensile umbrella canopy on a post: a shallow octagonal cone of fabric (both faces), r across, its rim at y. */
export function umbrella(M: Modern, x: number, z: number, y: number, r: number, o: { mat?: MKey; post?: MKey; rise?: number; tilt?: V2 } = {}) {
  // the fabric glows softly at night, lit from below by the canopy downlights
  const mat = o.mat ?? 'membrane@0.4', rise = o.rise ?? r * 0.32, n = 8;
  const tx = o.tilt?.[0] ?? 0, tz = o.tilt?.[1] ?? 0;
  const apex: V3 = [x + tx, y + rise, z + tz];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
    const A: V3 = [x + tx + Math.cos(a) * r, y + (i % 2 ? 0.12 : 0), z + tz + Math.sin(a) * r];
    const B: V3 = [x + tx + Math.cos(b) * r, y + ((i + 1) % 2 ? 0.12 : 0), z + tz + Math.sin(b) * r];
    M.G.triF(mat, A, B, apex, [0, 1, 0], true);
  }
  M.G.beam(o.post ?? 'white', [x, M.g(x, z) - 0.3, z], [x + tx, y + rise, z + tz], 0.14, 0.14);
}

/** A sloping fabric awning off a wall: striped strips across, a valance at the front, both faces drawn. */
export function awning(M: Modern, e: Edge, u0: number, u1: number, y: number, depth: number, drop: number, o: { mat?: MKey; stripe?: MKey; stripeW?: number; off?: number } = {}) {
  const sw = o.stripeW ?? 0.6, n = Math.max(1, Math.round((u1 - u0) / sw)), off = o.off ?? 0.05;
  for (let k = 0; k < n; k++) {
    const a = u0 + ((u1 - u0) * k) / n, b = u0 + ((u1 - u0) * (k + 1)) / n, m = k % 2 && o.stripe ? o.stripe : (o.mat ?? 'red@0.35');
    const A = at(e, a, off), B = at(e, b, off), C = at(e, b, off + depth), D = at(e, a, off + depth);
    M.G.quad(m, [A[0], y, A[1]], [B[0], y, B[1]], [C[0], y - drop, C[1]], [D[0], y - drop, D[1]], [e.n[0], 1, e.n[1]], true);
    M.G.quad(m, [D[0], y - drop, D[1]], [C[0], y - drop, C[1]], [C[0], y - drop - 0.35, C[1]], [D[0], y - drop - 0.35, D[1]], [e.n[0], 0, e.n[1]], true);
  }
}

/** A security booth facing n: a cabin with glass on its upper half, a flat overhanging roof and a lamp. */
export function booth(M: Modern, p: V2, n: V2, o: { w?: number; d?: number; h?: number; body?: MKey; roof?: MKey } = {}) {
  const w = o.w ?? 1.5, d = o.d ?? 1.5, h = o.h ?? 2.4, y0 = M.g(p[0], p[1]);
  const rot = -Math.atan2(n[1], n[0]);
  M.G.box(o.body ?? 'offwhite', p[0], y0 + 0.55, p[1], w, 1.1, d, rot);
  M.G.box('glass', p[0], y0 + 1.1 + (h - 1.35) / 2, p[1], w - 0.08, h - 1.35, d - 0.08, rot);
  M.G.box(o.roof ?? 'red', p[0], y0 + h - 0.15, p[1], w + 0.35, 0.3, d + 0.35, rot);
  M.G.box('lamp', p[0] + n[0] * (d / 2 + 0.18), y0 + h - 0.42, p[1] + n[1] * (d / 2 + 0.18), 0.5, 0.12, 0.12, rot);
}

/** A door-frame metal detector facing n (walk-through along n). */
export function detector(M: Modern, p: V2, n: V2, mat: MKey = 'steel') {
  const t: V2 = [-n[1], n[0]], y0 = M.g(p[0], p[1]), rot = -Math.atan2(n[1], n[0]);
  for (const s of [-1, 1]) M.G.box(mat, p[0] + t[0] * s * 0.45, y0 + 1.05, p[1] + t[1] * s * 0.45, 0.5, 2.1, 0.14, rot);
  M.G.box('darkSteel', p[0], y0 + 2.18, p[1], 0.5, 0.16, 1.05, rot);
}

/** Crowd barriers from a to b: 2 m sections of red and white panels on feet. */
export function barriers(M: Modern, a: V2, b: V2, o: { mat?: MKey; stripe?: MKey } = {}) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.1)), rot = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y0 = M.g(x, z);
    M.G.box(k % 2 ? (o.stripe ?? 'white') : (o.mat ?? 'red'), x, y0 + 0.6, z, (L / n) * 0.94, 0.7, 0.06, rot);
    M.G.box('darkSteel', x, y0 + 0.13, z, 0.08, 0.26, 0.6, rot);
  }
}

const TARPS: MKey[] = ['boxBlue', 'paintBlue', 'green', 'paintOrange', 'white', 'paintYellow', 'red'];
const WARES: MKey[] = ['paintPink', 'paintYellow', 'red', 'paintViolet', 'paintGreen', 'paintOrange', 'white', 'paintMaroon'];

/** Pavement stalls in a row along a wall, off metres out: a table of wares under a sloping tarpaulin on poles. */
export function stalls(M: Modern, e: Edge, u0: number, u1: number, off: number, o: { depth?: number; w?: number; gap?: number; rand?: () => number } = {}) {
  const rand = o.rand ?? M.rand, d = o.depth ?? 1.8, w = o.w ?? 2.4, gap = o.gap ?? 0.6;
  for (let u = u0; u + w <= u1; u += w + gap + rand() * 1.2) {
    const c = at(e, u + w / 2, off + d / 2), rot = -Math.atan2(e.t[1], e.t[0]), y0 = M.g(c[0], c[1]);
    M.G.box('darkSteel', c[0], y0 + 0.4, c[1], w * 0.95, 0.8, d * 0.8, rot);
    M.G.box(WARES[Math.floor(rand() * WARES.length)], c[0], y0 + 0.95, c[1], w * 0.9, 0.3 + rand() * 0.4, d * 0.7, rot);
    const tarp = TARPS[Math.floor(rand() * TARPS.length)];
    const A = at(e, u, off - 0.2), B = at(e, u + w, off - 0.2), C = at(e, u + w, off + d + 0.3), D = at(e, u, off + d + 0.3);
    M.G.quad(tarp, [A[0], y0 + 2.6, A[1]], [B[0], y0 + 2.6, B[1]], [C[0], y0 + 2.1, C[1]], [D[0], y0 + 2.1, D[1]], [0, 1, 0], true);
    for (const q of [C, D]) M.G.post('darkSteel', q[0], q[1], y0 - 0.2, y0 + 2.1, 0.03, 0.03, 4);
  }
}

/** Feather flags on poles in a row along a wall, off metres out. */
export function flags(M: Modern, e: Edge, u0: number, u1: number, off: number, o: { mat?: MKey; h?: number; step?: number } = {}) {
  const h = o.h ?? 3.4, step = o.step ?? 3;
  for (let u = u0; u <= u1 + 1e-6; u += step) {
    const p = at(e, u, off), y0 = M.g(p[0], p[1]);
    M.G.post('steel', p[0], p[1], y0 - 0.2, y0 + h, 0.025, 0.025, 4);
    const q = at(e, u + 0.65, off);
    M.G.quad(o.mat ?? 'boxBlue', [p[0], y0 + 1.0, p[1]], [q[0], y0 + 1.1, q[1]], [q[0], y0 + h - 0.4, q[1]], [p[0], y0 + h, p[1]], [e.n[0], 0, e.n[1]], true);
  }
}

// ================================================================================================== car parks

export interface CarParkOpts {
  /** open-deck facade colours: slab bands and the dim interior */
  wall?: MKey;
  /** 'deck': an open roof deck with cars and lamps; 'sheet': a light metal roof on columns over the top deck */
  roof?: 'deck' | 'sheet';
  roofMat?: MKey;
  /** share of bays with cars on the roof deck */
  cars?: number;
  /** sheet roof: column height above the top deck and the ridge rise */
  sheetH?: number; rise?: number;
  /** the vehicle entrance: an edge and u along it (a dark opening with a blue P sign over it) */
  entry?: { e: Edge; u: number; w?: number };
  /** edge indices left blank (against a neighbour) */
  blind?: number[];
}

/** A multi-level car park on a footprint: open decks (parkingDeck), a roof deck or a sheet roof, the entrance and P sign. */
export function carPark(M: Modern, ring: V2[], lv: number, fh: number, o: CarParkOpts = {}) {
  if (ring.length < 3) return;
  const wall = o.wall ?? 'concrete', top = lv * fh;
  parkingDeck(M, ring, 0, lv, fh, { facade: { kind: 'parking', wall, floor: fh, bay: 7.5 }, roofCars: o.roof === 'sheet' ? 0.35 : (o.cars ?? 0.5), blind: o.blind, lamps: o.roof !== 'sheet' });
  if (o.roof === 'sheet') {
    const inner = inset(ring, 0.6);
    // columns round the top deck and a low-pitched sheet roof over it
    for (const e of ringEdges(inner, 4)) {
      const n = Math.max(1, Math.round(e.len / 7.5));
      for (let k = 0; k < n; k++) { const p = at(e, (k * e.len) / n); M.G.post('steel', p[0], p[1], top, top + (o.sheetH ?? 4.2), 0.18, 0.18, 6); }
    }
    skylight(M, inset(ring, -0.4), top + (o.sheetH ?? 4.2), { kind: 'pitched', glass: o.roofMat ?? 'steel', frame: 'darkSteel', kerb: 0.25, kerbMat: 'steel', rise: o.rise ?? 1.6, rib: 6 });
  }
  if (o.entry) {
    const { e, u } = o.entry, w = o.entry.w ?? 6;
    M.wallQuad('black', e, u - w / 2, u + w / 2, 0, Math.min(fh - 0.6, 2.8), 0.08);
    M.wallBox('boxBlue', e, u - 0.9, u + 0.9, fh - 0.5, fh + 1.3, 0.15, 0.1);
    sign(M, 'P', { at: at(e, u, 0.27), y: fh - 0.2, n: e.n, h: 1.2, depth: 0.06, mat: 'white@0.8' });
  }
}

/** An open lot: cars parked in rows (no flat surfaces drawn, the tiles draw the ground), optional ticket booth and covered stack-parking units along one edge. */
export function lot(M: Modern, ring: V2[], o: { share?: number; angle?: number; booth?: { p: V2; n: V2 }; sheds?: { e: Edge; n: number; mat?: MKey; depth?: number } } = {}) {
  if (ring.length < 3) return;
  parkCars(M, inset(ring, 1.2), 0.02, { share: o.share ?? 0.6, marks: false, angle: o.angle });
  if (o.booth) booth(M, o.booth.p, o.booth.n, { w: 1.4, d: 1.4, roof: 'darkSteel' });
  if (o.sheds) {
    const { e, n } = o.sheds, d = o.sheds.depth ?? 5.6, w = Math.min(3.0, (e.len - 1) / n), roof = o.sheds.mat ?? 'green';
    for (let k = 0; k < n; k++) {
      const u = 0.5 + (k + 0.5) * w;
      const c = at(e, u, -d / 2 - 0.4), rot = -Math.atan2(e.t[1], e.t[0]), y0 = M.g(c[0], c[1]);
      // a two-level stack: steel frame posts and two platforms with a car each, under a ribbed roof
      for (const s of [-1, 1]) for (const q of [-1, 1]) {
        const p = at(e, u + s * (w / 2 - 0.12), -d / 2 - 0.4 + q * (d / 2 - 0.15));
        M.G.post('darkSteel', p[0], p[1], y0 - 0.2, y0 + 3.9, 0.07, 0.07, 4);
      }
      M.G.box('darkSteel', c[0], y0 + 1.9, c[1], w * 0.92, 0.12, d * 0.95, rot);
      const sk = inset([at(e, u - w / 2, -0.4), at(e, u + w / 2, -0.4), at(e, u + w / 2, -d - 0.4), at(e, u - w / 2, -d - 0.4)], 0.02);
      skylight(M, sk, y0 + 3.9, { kind: 'pitched', glass: roof, frame: roof, kerb: 0.12, kerbMat: roof, rise: 0.45, rib: 0.8, angle: Math.atan2(e.n[1], e.n[0]) + Math.PI / 2 });
      M.fleet.car('car', c[0], y0 + 0.02, c[1], -e.n[0], -e.n[1], (['busWhite', 'steel', 'darkSteel', 'busRed'] as MKey[])[k % 4]);
      M.fleet.car('car', c[0], y0 + 2.0, c[1], -e.n[0], -e.n[1], (['steel', 'busWhite', 'black', 'boxBlue'] as MKey[])[k % 4]);
    }
  }
}

// ================================================================================================== small helpers

/** The centre and size of a ring's box (model frame). */
export function boxOf(ring: V2[]): { c: V2; w: number; d: number } {
  const b = bboxOf(ring);
  return { c: [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2], w: b.x1 - b.x0, d: b.z1 - b.z0 };
}

/** The point at s metres from the left end of an edge, off metres out (see fromLeft). */
export function atLeft(e: Edge, s: number, off = 0): V2 { return at(e, fromLeft(e, s), off); }

/** The width of a block-letter sign line (re-exported from _modern for the stores that mix both). */
export { textWidth, centreOf };
