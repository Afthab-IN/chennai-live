// Plan frames for temple models: positions read off a published plan or satellite imagery as east / north
// offsets (metres) from a mapped origin, turned into model-frame points along the compass directions snapped to
// the mapped compound (see compass() in _dravidian.ts). Never loaded as a landmark.
//
//   const F = planFrame(origin, C.east, C.north)   origin: a model-frame point (usually the centroid of a ring)
//   F.at(e, n)             model point of a plan offset
//   F.e(p), F.n(p)         plan offsets of a model point
//   F.rect([e0, n0, e1, n1])   a plan rectangle as a model-frame ring
//   F.centre(r), F.size(r)     its centre (model point) and [east extent, north extent]
//   F.outside(ring, r)     the parts of a ring that lie outside a plan rectangle (unchanged when they do not overlap)
//   F.carve(ring, rects)   the parts of a ring outside every rectangle, dropping slivers
import { type V2, ccw, clipHalf, dirOf } from './_dravidian';
import { outward } from './_towers';

/** A polygon clipped to the inside of a convex ring shrunk by `inset` metres (Sutherland-Hodgman, edge by edge). */
export function clipToRing(poly: V2[], ringIn: V2[], inset = 0): V2[] {
  const ring = ccw(ringIn);
  let out = poly;
  for (let i = 0; i < ring.length && out.length >= 3; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], nv = outward(a, b, 1);
    out = clipHalf(out, nv[0], nv[1], nv[0] * a[0] + nv[1] * a[1] - inset);
  }
  return out;
}

/** [east0, north0, east1, north1] in metres from the frame origin */
export type Rect = [number, number, number, number];

export interface PlanFrame {
  o: V2; E: V2; N: V2;
  at(e: number, n: number): V2;
  e(p: V2): number;
  n(p: V2): number;
  rect(r: Rect): V2[];
  centre(r: Rect): V2;
  size(r: Rect): [number, number];
  outside(ring: V2[], r: Rect): V2[][];
  carve(ring: V2[], rects: Rect[], minArea?: number): V2[][];
}

export function ringArea(r: V2[]): number {
  let a = 0;
  for (let i = 0; i < r.length; i++) a += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
  return Math.abs(a / 2);
}

export function planFrame(o: V2, east: number, north: number): PlanFrame {
  const E = dirOf(east), N = dirOf(north);
  const eo = E[0] * o[0] + E[1] * o[1], no = N[0] * o[0] + N[1] * o[1];
  const e = (p: V2) => E[0] * p[0] + E[1] * p[1] - eo;
  const n = (p: V2) => N[0] * p[0] + N[1] * p[1] - no;
  const at = (a: number, b: number): V2 => [o[0] + E[0] * a + N[0] * b, o[1] + E[1] * a + N[1] * b];
  const span = (r: V2[], f: (p: V2) => number) => [Math.min(...r.map(f)), Math.max(...r.map(f))];
  const outside = (ring: V2[], r: Rect): V2[][] => {
    const [e0, n0, e1, n1] = r;
    const [ra0, ra1] = span(ring, e), [rb0, rb1] = span(ring, n);
    if (ra1 <= e0 || ra0 >= e1 || rb1 <= n0 || rb0 >= n1) return [ring];
    // west of e0, east of e1, then the middle band split south of n0 and north of n1
    const out: V2[][] = [clipHalf(ring, E[0], E[1], e0 + eo), clipHalf(ring, -E[0], -E[1], -(e1 + eo))];
    const mid = clipHalf(ring, -E[0], -E[1], -(e0 + eo));
    const m2 = mid.length ? clipHalf(mid, E[0], E[1], e1 + eo) : [];
    if (m2.length) out.push(clipHalf(m2, N[0], N[1], n0 + no), clipHalf(m2, -N[0], -N[1], -(n1 + no)));
    return out.filter((p) => p.length >= 3);
  };
  return {
    o, E, N, at, e, n,
    rect: ([e0, n0, e1, n1]) => [at(e0, n0), at(e1, n0), at(e1, n1), at(e0, n1)],
    centre: ([e0, n0, e1, n1]) => at((e0 + e1) / 2, (n0 + n1) / 2),
    size: ([e0, n0, e1, n1]) => [Math.abs(e1 - e0), Math.abs(n1 - n0)],
    outside,
    carve: (ring, rects, minArea = 4) => {
      let parts: V2[][] = [ring];
      for (const r of rects) parts = parts.flatMap((p) => outside(p, r));
      return parts.filter((p) => ringArea(p) >= minArea);
    },
  };
}
