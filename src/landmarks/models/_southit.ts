// Shared parts for the southern IT parks along OMR and GST Road (sipcot_siruseri, pacifica_tech_park, zoho_campus,
// srm_tech_park, ascendas_cybervale), built on _campus.ts and _modern.ts (never edited here). Never loaded as a landmark.
//
// CHEAP BLOCKS (a big SEZ has hundreds of plain buildings, so each one has to cost tens of triangles, not thousands)
//   lean(C, ring, h, o)            any footprint at its measured height: walls, flat roof, a coping line, and one glass strip
//                                  per floor on each edge long enough to read, lit at night in office runs (busy floors
//                                  lit along most of their edges, quiet floors nearly dark). Sheds and huts get walls and a
//                                  roof only. Returns { y0, top }.
//   courtBlock(C, outer, inner, h, o)  a block round an open court (Syntel's oval rings): outer and court walls, the roof
//                                  ring, coping, glass strips on both faces
//   bandFace(C, e, y0, y1, o)      a facade of horizontal bands on one edge: per floor a solid spandrel band and a glass
//                                  ribbon (a share lit), optionally a glass balustrade line on the band (TCS, Pacifica)
//
// OUTLINES
//   superRing(c, a, b, ang, n, p)  a superellipse (rounded rectangle) outline, half-axes a and b, turned by ang
//   arcBand(c, r0, r1, a0, a1, n)  an annular sector (crescent wings round a circle)
//   lens(a, b, w, n)               a pointed lens (vesica) from a to b, w wide at its middle
//   flip(e)                        an edge with its normal turned round (faces into a court)
//
// SHEETS
//   sheet(C, ring, y, o)           a roof sheet over a ring whose height follows y(p): top, underside and edge fascia
//
// Units are metres, +y up, the model frame of kit.ts; heights y are relative to lm.ground.
import * as THREE from 'three';
import type { MatName } from '../kit';
import { type Campus, type Edge, type MKey, type V2, type V3, at, centreOf, inset, ringArea, ringEdges, seat, warm } from './_campus';
import { capHoles, wallsIn } from './_modern';
import { triangulate } from './_airport';

// ================================================================================================== cheap blocks

export interface LeanOpts {
  /** body wall, roof, glass strips, coping line (null for none) */
  wall?: MKey; roof?: MKey; glass?: MKey; coping?: MKey | null;
  /** storey height, glass strip height as a share of the storey, lit share of floors at night */
  floor?: number; band?: number; share?: number;
  /** the lit pattern: office runs, scattered homes, or none (plant, data centres) */
  mode?: 'office' | 'home' | 'none';
  /** edges shorter than this get no glass */
  minEdge?: number;
  /** base level (default the highest ground on the outline) and the bottom of the walls */
  y0?: number; base?: number;
  /** a taller glass ground storey (m, 0 for none) */
  lobby?: number;
  /** a few plant boxes on big roofs */
  plant?: boolean;
  /** sheds: roofs under this height on big footprints read as metal sheds (default 6.5) */
  shedUnder?: number;
}

/** A plain block on a footprint at its measured height h, in very few triangles (see the header). */
export function lean(C: Campus, ring: V2[], h: number, o: LeanOpts = {}): { y0: number; top: number } {
  const M = C.M;
  if (ring.length < 3 || h < 1) return { y0: 0, top: 0 };
  const st = seat(M, ring, 12), y0 = o.y0 ?? st.y, base = o.base ?? Math.min(y0, st.lo) - 1.5, top = y0 + h;
  const A = ringArea(ring);
  const wall = o.wall ?? 'offwhite';
  // huts, booths and sheds: walls and a roof only
  if (A < 140 || h < 4.2) {
    M.G.walls(wall, ring, base, top);
    M.G.cap(o.roof ?? (A > 60 && h < 5 ? 'roofBlue' : 'concrete'), ring, top, 1);
    return { y0, top };
  }
  if (h < (o.shedUnder ?? 6.5) && A > 400) {
    // a metal-roofed shed: walls, a low roof, one band of windows high on the long walls
    M.G.walls(wall, ring, base, top);
    M.G.cap(o.roof ?? 'roofBlue', ring, top, 1);
    for (const e of ringEdges(ring, 12)) M.wallQuad('darkGlass', e, 1.5, e.len - 1.5, top - 2.2, top - 1.2, 0.05);
    return { y0, top };
  }
  M.G.walls(wall, ring, base, top);
  M.G.cap(o.roof ?? 'concrete', ring, top, 1);
  const es = ringEdges(ring, 0.5);
  if (o.coping !== null) {
    const cp = o.coping ?? 'steel';
    for (const e of es) if (e.len > 3) M.wallQuad(cp, e, 0, e.len, top - 0.55, top + 0.05, 0.07);
  }
  if ((o.mode ?? 'office') === 'none' && !o.glass) return { y0, top };
  const glass = o.glass ?? 'darkGlass', lit = litKey(glass), fl = o.floor ?? 3.9;
  const lobby = o.lobby ?? 0;
  const n = Math.max(1, Math.floor((h - lobby - 0.9) / fl));
  const share = o.share ?? 0.4, mode = o.mode ?? 'office';
  // which floors are busy tonight (office) or how many windows are on (homes)
  const busy: boolean[] = [];
  for (let f = 0; f < n; f++) busy.push(mode === 'none' ? false : M.rand() < Math.min(0.95, share * (mode === 'home' ? 1.0 : 1.3)));
  const band = Math.min(0.62, o.band ?? 0.42);
  for (const e of es) {
    if (e.len < (o.minEdge ?? 6)) continue;
    const m = Math.min(1.2, e.len * 0.08);
    if (lobby > 0) M.wallQuad(M.rand() < 0.7 ? lit : glass, e, m, e.len - m, y0 + 0.3, y0 + lobby - 0.5, 0.05);
    for (let f = 0; f < n; f++) {
      const ya = y0 + lobby + f * fl + fl * (0.92 - band) * 0.62, yb = ya + fl * band;
      if (yb > top - 0.7) break;
      const on = mode === 'none' ? false : busy[f] ? M.rand() < 0.82 : M.rand() < 0.08;
      M.wallQuad(on ? lit : glass, e, m, e.len - m, ya, yb, 0.05);
    }
  }
  if (o.plant !== false && A > 1500 && top < 80) {
    const c = centreOf(ring), box = M.unit('box', 'concrete'), boxW = M.unit('box', 'steel');
    const k = Math.min(4, Math.round(A / 1500));
    for (let i = 0; i < k; i++) {
      const ang = (i / k) * Math.PI * 2 + M.rand(), r = Math.sqrt(A) * 0.18;
      const p: V2 = [c[0] + Math.cos(ang) * r, c[1] + Math.sin(ang) * r];
      M.put(i % 2 ? box : boxW, p[0], top, p[1], ang, 3 + M.rand() * 4, 1.8 + M.rand() * 0.8, 2.2 + M.rand());
    }
  }
  return { y0, top };
}

/** The lit version of a glass key (warm glass of the same colour), or the key itself when it already carries a glow. */
export function litKey(g: MKey): MKey { return g.includes('@') ? g : warm(g as MatName); }

/** An edge with its normal turned round: a court wall seen from the court. */
export function flip(e: Edge): Edge { return { ...e, n: [-e.n[0], -e.n[1]] }; }

export interface CourtOpts {
  wall?: MKey; roof?: MKey; glass?: MKey; coping?: MKey; floor?: number; share?: number; band?: number;
  y0?: number; base?: number;
  /** solid spandrel bands proud of the wall at each floor (Syntel's white bands) */
  spandrel?: MKey;
}

/** A block round an open court: outer walls, court walls facing in, the roof ring, glass strips on both faces. */
export function courtBlock(C: Campus, outer: V2[], inner: V2[], h: number, o: CourtOpts = {}): { y0: number; top: number } {
  const M = C.M;
  const st = seat(M, outer, 10), y0 = o.y0 ?? st.y, base = o.base ?? Math.min(y0, st.lo) - 1.5, top = y0 + h;
  const wall = o.wall ?? 'white';
  M.G.walls(wall, outer, base, top);
  wallsIn(M, wall, inner, base, top);
  capHoles(M, o.roof ?? 'concrete', outer, [inner], top);
  const cp = o.coping ?? 'offwhite';
  const glass = o.glass ?? 'darkGlass', lit = litKey(glass), fl = o.floor ?? 4.0, band = o.band ?? 0.45;
  const n = Math.max(1, Math.floor((h - 1.2) / fl));
  const busy: boolean[] = [];
  for (let f = 0; f < n; f++) busy.push(M.rand() < Math.min(0.95, (o.share ?? 0.42) * 1.3));
  const faces: Edge[] = [...ringEdges(outer, 1.5), ...ringEdges(inner, 1.5).map(flip)];
  for (const e of faces) {
    M.wallQuad(cp, e, 0, e.len, top - 0.5, top + 0.05, 0.07);
    for (let f = 0; f < n; f++) {
      const ya = y0 + f * fl + 1.0, yb = ya + fl * band;
      if (yb > top - 0.6) break;
      const on = busy[f] ? M.rand() < 0.8 : M.rand() < 0.08;
      M.wallQuad(on ? lit : glass, e, 0.15, e.len - 0.15, ya, yb, 0.05);
      if (o.spandrel) M.wallQuad(o.spandrel, e, 0, e.len, ya - 0.95, ya - 0.05, 0.16);
    }
  }
  return { y0, top };
}

export interface BandOpts {
  /** storey height, spandrel band height, ribbon glass, spandrel material, lit share */
  floor: number; spandrel: MKey; glass: MKey; band?: number; share?: number;
  /** a glass balustrade line on top of each band (TCS's open balconies) */
  rail?: MKey | null;
  /** how far the band stands proud of the glass */
  proud?: number;
  /** margin at each end of the edge */
  margin?: number;
}

/** Horizontal bands on one edge from y0 to y1: per floor a spandrel band and a glass ribbon (a share lit at night). */
export function bandFace(C: Campus, e: Edge, y0: number, y1: number, o: BandOpts) {
  const M = C.M;
  if (e.len < 1.5) return;
  const n = Math.max(1, Math.round((y1 - y0) / o.floor)), fl = (y1 - y0) / n;
  const band = Math.min(fl * 0.45, o.band ?? 1.1), pr = o.proud ?? 0.35, m = o.margin ?? 0;
  const lit = litKey(o.glass), share = o.share ?? 0.4;
  for (let f = 0; f < n; f++) {
    const ya = y0 + f * fl;
    const on = M.rand() < share;
    M.wallQuad(on ? lit : o.glass, e, m, e.len - m, ya + band, ya + fl, 0.04);
    M.wallQuad(o.spandrel, e, m, e.len - m, ya, ya + band, pr);
    if (o.rail) M.wallQuad(o.rail, e, m, e.len - m, ya + band, ya + band + 1.0, pr);
  }
  M.wallQuad(o.spandrel, e, m, e.len - m, y1 - 0.2, y1 + 0.6, pr);
}

// ================================================================================================== outlines

/** A superellipse outline (p = 2 an ellipse, larger p squarer), half-axes a (along ang) and b, n points. */
export function superRing(c: V2, a: number, b: number, ang = 0, n = 24, p = 2.6): V2[] {
  const out: V2[] = [], ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t);
    const x = a * Math.sign(ct) * Math.pow(Math.abs(ct), 2 / p), z = b * Math.sign(st) * Math.pow(Math.abs(st), 2 / p);
    out.push([c[0] + x * ca - z * sa, c[1] + x * sa + z * ca]);
  }
  return out;
}

/** An annular sector round c between radii r0 and r1 (x scaled by sx for ellipses), from angle a0 to a1 (radians). */
export function arcBand(c: V2, r0: number, r1: number, a0: number, a1: number, n = 10, sx = 1, sz = 1): V2[] {
  const out: V2[] = [];
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; out.push([c[0] + Math.cos(a) * r1 * sx, c[1] + Math.sin(a) * r1 * sz]); }
  for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; out.push([c[0] + Math.cos(a) * r0 * sx, c[1] + Math.sin(a) * r0 * sz]); }
  return out;
}

/** A pointed lens (vesica) from a to b, w wide at its middle, n points per side. */
export function lens(a: V2, b: V2, w: number, n = 6): V2[] {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L, nz = dx / L;
  const out: V2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(Math.PI * t) * w / 2; out.push([a[0] + dx * t + nx * s, a[1] + dz * t + nz * s]); }
  for (let i = n - 1; i >= 1; i--) { const t = i / n, s = Math.sin(Math.PI * t) * w / 2; out.push([a[0] + dx * t - nx * s, a[1] + dz * t - nz * s]); }
  return out;
}

// ================================================================================================== sheets

export interface SheetOpts {
  /** top and underside materials, the edge fascia and its depth */
  top?: MKey; under?: MKey; edge?: MKey; t?: number;
}

/** A roof sheet over a ring whose height follows y(p): the top, the underside t below, and the edge fascia. */
export function sheet(C: Campus, ring: V2[], y: (p: V2) => number, o: SheetOpts = {}) {
  const M = C.M, t = o.t ?? 0.45;
  if (ring.length < 3) return;
  const top = o.top ?? 'cladding', under = o.under ?? 'darkSteel', edge = o.edge ?? top;
  for (const [a, b, c] of triangulate(ring)) {
    M.G.triF(top, [a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [0, 1, 0]);
    M.G.triF(under, [a[0], y(a) - t, a[1]], [b[0], y(b) - t, b[1]], [c[0], y(c) - t, c[1]], [0, -1, 0]);
  }
  M.G.walls(edge, ring, (p) => y(p) - t, (p) => y(p));
}

/** A thin flat quad strip between two 3D polylines of equal length (a lofted surface), facing along hint. */
export function loft(C: Campus, m: MKey, A: V3[], B: V3[], hint: V3, two = false) {
  for (let i = 0; i + 1 < A.length; i++) C.M.G.quad(m, A[i], A[i + 1], B[i + 1], B[i], hint, two);
}

/** Points of a THREE.Shape-free circle of radius r round c (n points). */
export function circle(c: V2, r: number, n = 20): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
  return out;
}

/** A lathe solid (dome, bowl, drum) of profile [radius, y] pairs round c, n sides, added to the static soup. */
export function lathe(C: Campus, m: MKey, c: V2, profile: [number, number][], n = 20) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.001, r), y)), n);
  g.translate(c[0], 0, c[1]);
  C.M.G.add(m, g);
  g.dispose();
}

export { inset, at, ringEdges, centreOf, ringArea };
