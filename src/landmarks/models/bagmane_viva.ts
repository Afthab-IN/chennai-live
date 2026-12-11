// Bagmane Viva Tech Park, Okkiyam Thoraipakkam, on Rajiv Gandhi Salai (OMR): the 13.68-acre plot of Cognizant's old
// Thoraipakkam campus (its "Techno Complex" and for two decades its India head office), vacated in December 2024 and
// sold to Bagmane Constructions of Bengaluru for Rs 612 crore in March 2025, to be redeveloped as an office park of
// about 3 million sq ft (JLL); Bagmane's REIT offer document lists "Bagmane Viva Tech Park, OMR, Chennai, 3.7 msf".
//
// AS IT STANDS (November 2026): a cleared plot. Esri's imagery of 20 February 2026 shows the campus buildings gone, the
// ground graded, heaps of crushed rubble being worked by four or five excavators, the old concrete campus roads still
// in place and the trees along OMR and round the edges kept. No towers, piling, cranes or basement excavation show, no
// construction start has been reported, and from October 2025 the planning authority (CMDA) has held approvals near
// the Pallikaranai marsh, which the plot borders on the west. So the plot is modelled as a cleared site behind
// hoardings, with rubble and earth heaps, excavators and a site office, and no new building.
//
// MAPPED (read from the record at build time): the site w1544629588 "Bagamane Viva Tech Park" (landuse construction,
// drawn in OSM in July 2026 from imagery, when the campus outlines were deleted; suppression "inside"); the few OSM
// buildings still mapped inside it, as small sheds at their measured heights. The satellite footprints inside it (Google
// and Microsoft, from before the demolition) are not built: the February 2026 imagery shows the ground cleared there.
// ILLUSTRATED: the hoardings, the heaps, the machines and the site office, their places and numbers; the gate on OMR.
// No name is drawn: no photograph of a sign or hoarding with the name was found.
// Sources: buildwatchnews.com and therealtytoday.com (sale to Bagmane, Rs 612 crore, 13.68 acres, vacated December
// 2024, about 3 million sq ft, JLL); Bagmane Prime Office REIT offer document (Viva Tech Park, 3.7 msf); OpenStreetMap
// way 1544629588 history and changeset 186362806 (25 July 2026); community.verified.realestate (CMDA hold near the
// Pallikaranai marsh, 9 October 2025); Esri World Imagery Wayback (Vantor WV03 image of 20 February 2026).
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { Campus, type V2, at, axes, compass, compoundWall, gatehouse, inset, minor, ringEdges } from './_campus';
import { cabins, claimed, excavator, heap, hoarding, siteRings } from './_itparks';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2026);
  const M = C.M;
  const sites = siteRings(kit, lm);
  const site = sites[0] ?? [];
  const { east } = compass(kit, lm);
  let kept = 0, cleared = 0;

  // ---------------------------------------------------------------- what still stands: the OSM-mapped sheds
  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (!f.ring || f.ring.length < 3 || !claimed(sites, f.ring)) continue;
    if (f.k === 'footprint') { cleared++; continue; }
    minor(C, f.ring, f.bh ?? f.h ?? 3.5, { wall: 'offwhite' });
    kept++;
  }

  // ---------------------------------------------------------------- the OMR frontage: hoarding, the site gate, the site office
  // the OMR frontage: of the long edges facing east, the one furthest east
  const dot = (p: V2, d: V2) => p[0] * d[0] + p[1] * d[1];
  const omr = ringEdges(site, 40).filter((e) => dot(e.n, east) > 0.7).sort((a, b) => dot(at(b, b.len / 2), east) - dot(at(a, a.len / 2), east))[0];
  if (omr) {
    const ug = omr.len * 0.55;
    const gateP = at(omr, ug, -1.2);
    hoarding(C, [at(omr, 0.8, -1.2), at(omr, omr.len - 0.8, -1.2)], { h: 3.0, mat: 'boxBlue', band: 'white', gaps: [[gateP, 7]] });
    gatehouse(C, at(omr, ug - 5.5, -2.5), at(omr, ug + 5.5, -2.5), { kind: 'none', booth: 'left', barriers: 1 });
    // the site office: porta cabins two high just inside the gate
    const so = at(omr, ug + 22, -14);
    cabins(C, so[0], so[1], -Math.atan2(omr.t[1], omr.t[0]), 6, { wall: 'white', roof: 'roofBlue' });
    // floodlight masts at the gate and the site office, lit at night (a construction site's security lights)
    for (const [u, off] of [[ug - 9, -4], [ug + 22, -24], [ug + 60, -40]] as [number, number][]) {
      const p = at(omr, u, off), g = M.g(p[0], p[1]);
      M.G.post('darkSteel', p[0], p[1], g - 0.3, g + 9.0, 0.12, 0.09, 6);
      M.G.box('floodlight', p[0] - omr.n[0] * 0.4, g + 9.1, p[1] - omr.n[1] * 0.4, 1.2, 0.5, 0.4, -Math.atan2(omr.t[1], omr.t[0]));
    }
    // the trees kept along OMR
    for (let u = 6; u < omr.len - 6; u += 11) {
      if (Math.abs(u - ug) < 12 || Math.abs(u - ug - 22) < 14) continue;
      const p = at(omr, u, -5);
      C.grove.tree(p[0], p[1], 3.8 + M.rand() * 1.8);
    }
  }
  // the old campus wall on the other sides, the trees kept inside it
  for (const e of ringEdges(site, 12)) {
    if (omr && e.i === omr.i) continue;
    compoundWall(C, [at(e, 0.4, -0.6), at(e, e.len - 0.4, -0.6)], { h: 2.0, mat: 'offwhite', rail: false });
    if (e.len < 40) continue;
    for (let u = 8; u < e.len - 8; u += 15) { const p = at(e, u, -4); C.grove.tree(p[0], p[1], 3.4 + M.rand() * 2); }
  }

  // ---------------------------------------------------------------- the cleared ground: rubble and earth heaps, excavators
  const ax = axes(site);
  const L = ax.u1 - ax.u0, W = ax.v1 - ax.v0;
  const spots: [number, number, number, number, 'rubble' | 'earth'][] = [
    // (u, v as fractions of the site's extent), radius, height, kind: the rubble heaps in the north-east half, earth to the west
    [0.62, 0.55, 20, 4.6, 'rubble'], [0.72, 0.38, 15, 3.6, 'rubble'], [0.52, 0.70, 12, 3.0, 'rubble'], [0.80, 0.62, 10, 2.6, 'rubble'],
    [0.40, 0.45, 13, 2.4, 'earth'], [0.30, 0.62, 10, 2.0, 'earth'], [0.47, 0.28, 9, 1.8, 'earth'],
  ];
  const placed: V2[] = [];
  for (const [fu, fv, r, h, kind] of spots) {
    const p = ax.P(ax.u0 + L * fu, ax.v0 + W * fv);
    if (!inside(p, inset(site, r + 4))) continue;
    heap(C, p, r, h, { mat: kind === 'rubble' ? 'concrete' : 'sand', sides: 8 });
    // smaller lumps round a rubble heap
    if (kind === 'rubble') for (let k = 0; k < 4; k++) {
      const t = M.rand() * Math.PI * 2, d = r * (0.9 + M.rand() * 0.5);
      heap(C, [p[0] + Math.cos(t) * d, p[1] + Math.sin(t) * d], 1.5 + M.rand() * 2, 0.6 + M.rand() * 0.8, { mat: M.rand() < 0.5 ? 'stone' : 'concrete', sides: 6 });
    }
    placed.push(p);
  }
  // excavators working the rubble heaps (the imagery shows four or five)
  for (let k = 0; k < Math.min(4, placed.length); k++) {
    const p = placed[k], t = 0.8 + k * 1.7, r = spots[k][2] + 4;
    const q: V2 = [p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r];
    if (!inside(q, inset(site, 6))) continue;
    excavator(C, q[0], q[1], -Math.atan2(p[1] - q[1], p[0] - q[0]), { slew: (M.rand() - 0.5) * 0.6, body: k === 2 ? 'paintOrange' : 'paintYellow' });
  }

  C.build(group);
  const notes = `Bagmane Viva Tech Park, as it stands in November 2026: the cleared plot of Cognizant's old Thoraipakkam campus (demolished by February 2026), behind hoardings on OMR, with rubble and earth heaps, excavators and a site office, and no new building yet; ${kept} small sheds still mapped in OSM stand, ${cleared} pre-demolition satellite footprints are left out. The heaps, machines, hoardings and office are illustrated.`;
  return { group, notes, animate: C.animate };
}

function inside(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
