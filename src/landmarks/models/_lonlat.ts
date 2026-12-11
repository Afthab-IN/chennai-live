// Outlines traced on imagery in lon/lat, placed in a record's model frame (batch AP2, Amarprakash). Never loaded as a
// landmark.
//
//   new LonLat(kit, lm, site)   site: the record's ring_ll outline (the same lon/lat points the record was built from)
//   ll.pt([lon, lat])           a traced point in the model frame
//   ll.ring([[lon, lat], ...])  a traced outline in the model frame
//
// The site's area centroid ties the two together: the centroid of the record's ring (model frame) is the centroid of
// the ring_ll outline (lon/lat), and every traced point is placed by its east and south offset in metres from it, turned
// into the model frame with kit.frame. Over a site of a few hundred metres the local metre scale is exact to a few
// centimetres; UTM grid convergence here (about 0.2 degrees) shifts a point 60 m away by about 0.2 m. No world
// coordinate is hard-coded: the frame and centroid come from the record at build time.
import type { Landmark } from '../../data/types';
import type { Kit } from '../kit';
import { type V2, centreOf } from './_modern';

export type LL = [number, number];

export class LonLat {
  private readonly lon0: number;
  private readonly lat0: number;
  private readonly kx: number;
  private readonly kz: number;
  private readonly c0: V2;
  private readonly cL: V2;
  private readonly cos: number;
  private readonly sin: number;

  constructor(kit: Kit, lm: Landmark, site: LL[]) {
    this.lon0 = site[0][0];
    this.lat0 = site[0][1];
    const p = (this.lat0 * Math.PI) / 180;
    this.kx = 111412.84 * Math.cos(p) - 93.5 * Math.cos(3 * p);
    this.kz = 111132.92 - 559.82 * Math.cos(2 * p) + 1.175 * Math.cos(4 * p);
    this.c0 = centreOf(site.map((q) => this.metres(q)));
    const r = kit.ringLocal(lm);
    this.cL = r.length >= 3 ? centreOf(r) : [0, 0];
    const f = kit.frame(lm);
    this.cos = f.cos;
    this.sin = f.sin;
  }

  /** east and south offset in metres from the first site point */
  private metres(q: LL): V2 {
    return [(q[0] - this.lon0) * this.kx, -(q[1] - this.lat0) * this.kz];
  }

  pt(q: LL): V2 {
    const m = this.metres(q);
    const dx = m[0] - this.c0[0], dz = m[1] - this.c0[1];
    return [this.cL[0] + dx * this.cos + dz * this.sin, this.cL[1] - dx * this.sin + dz * this.cos];
  }

  ring(r: LL[]): V2[] {
    return r.map((q) => this.pt(q));
  }

  /** an axis-aligned lon/lat box (west, south, east, north) */
  box(w: number, s: number, e: number, n: number): V2[] {
    return this.ring([[w, s], [e, s], [e, n], [w, n]]);
  }
}
