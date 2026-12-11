// RMZ Millenia Business Park (Millenia Business Park), Kandanchavadi, Perungudi, on Dr MGR Salai (North Veeranam Salai):
// a business park built by RMZ Corp in two phases, Phase I (campuses 1A, 1B, 1C, about 2005 to 2006, DP Architects of
// Singapore) and Phase II (campuses 2, 3A, 3B, 4A, 4B and 5, 2006 to 2009, RSP), about 2.2 million sq ft on 21.57 acres
// with a shared amenity area ("The Bay": food court and cafes). Now held by Brookfield (RMBP I and II).
//
// MAPPED (read from the record at build time): the site w131425307 (suppression "inside"); every OSM building inside it
// (eleven office blocks, among them w132190863 named for its tenant Tiger Analytics, which is in Campus 5, and
// w132190862 named for Ford Technology Services, in the Phase I part) and every satellite footprint the tiles leave to
// the model, each at its Google Open Buildings 2.5D height (23 to 61 m). The small houses of Thirumalai Nagar in the
// notch of the outline stay tile buildings (their centres lie outside the site).
// FROM STREET VIEW (N Veeranam Salai, May 2026) AND IMAGERY: blue glass in continuous strips between silver spandrel
// bands, solid end blocks clad in sand-coloured stone, light grey roofs with plant, a blue glass rooflight over the atrium
// of the north-centre block w132190851, landscaped forecourts behind railings on MGR Salai, the wooded middle of the site.
// ILLUSTRATED: which block carries which campus number is not mapped; the facade rhythm is applied to every block in the
// park's family style; the Phase I blocks are assumed to share it. Plant, gates, kerbs, cars and trees, the lit-window
// pattern. No park sign is drawn: no photograph of one was found.
// Sources: windsorgroup.co portfolio page (blocks, phases, architects, years, areas, The Bay); rmz.com (Millenia, LEED
// Gold Phase II); properties.cityinfoservices.com campus listings (floors per block, Brookfield RMBP I and II);
// tigeranalytics.com (Campus 5); Brookfield Properties India release, 25 June 2024; Google Street View; Esri and Google
// imagery; Google Open Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, axes, compass, facade, facing, gatehouse, inset, kerbs, minor, office, parkRows, ringArea,
  subEdgeOf, suppressed, warm,
} from './_campus';
import { skylight } from './_modern';

const ATRIUM = 'w132190851';
const bands: Facade = { kind: 'ribbon', wall: 'cladding', spandrel: 'cladding', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.4, mode: 'office', floor: 3.9, band: 1.5, bay: 4.5 };
const stone: Facade = { kind: 'punched', wall: 'sand', glass: 'darkGlass', lit: warm('darkGlass'), share: 0.35, mode: 'office', floor: 3.9, bay: 3.2, win: [1.6, 1.9], sillH: 0.9 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2009);
  const M = C.M;
  const site = kit.ringLocal(lm);
  const { east, north } = compass(kit, lm);
  let n = 0;

  for (const f of kit.features(lm, (x) => x.k === 'building' || x.k === 'footprint')) {
    if (!f.ring || f.ring.length < 3 || !suppressed(site, f.ring)) continue;
    const h = f.bh ?? f.h ?? 6;
    const A = ringArea(f.ring);
    if (h < 18 || A < 900) { minor(C, f.ring, h, { tall: bands, wall: 'cladding' }); continue; }
    n++;
    const r = office(C, f.ring, h, {
      skin: stone, wall: 'cladding', lobby: 4.8, lobbyGlass: 'darkGlass', parapet: 1.3, plant: 0.25,
      core: { w: 8, d: 6, h: 4.0, mat: 'cladding' },
      compose: (e, y0, y1) => {
        const sandWall = (u0: number, u1: number) => {
          M.wallQuad('sand', e, u0, u1, y0 - 0.3, y1 + 1.3, 0.03);
          facade(M, subEdgeOf(e, u0, u1), y0, y1, { ...stone, off: 0.07 });
        };
        if (e.len < 22) { sandWall(0, e.len); return true; }
        // a solid stone block at one end of the long faces (Street View), glass strips on the rest
        const sb = Math.min(14, e.len * 0.22);
        facade(M, subEdgeOf(e, sb, e.len), y0, y1, bands);
        sandWall(0, sb);
        return true;
      },
    });
    if (f.id === ATRIUM) {
      // the blue glass rooflight over the atrium (imagery)
      const ax = axes(f.ring);
      const cu = (ax.u0 + ax.u1) / 2, cv = (ax.v0 + ax.v1) / 2;
      skylight(M, ax.box(cu - 9, cu + 9, cv - 8, cv + 8), r.roof, { kind: 'pyramid', rise: 3.5, glass: 'glassBlue@0.35', frame: 'steel', kerb: 0.9, kerbMat: 'cladding' });
    }
  }

  // ---------------------------------------------------------------- MGR Salai frontage: gates, kerbs, forecourt trees, parking
  const front = facing(site, east, 60);
  if (front) {
    const nu = (front.t[0] * north[0] + front.t[1] * north[1]) > 0 ? 1 : -1;
    // two gates: the north part (Phase II) and the south part (Phase I), at a third and five sixths along the frontage
    for (const f of [0.38, 0.86]) {
      const u = nu > 0 ? front.len * (1 - f) : front.len * f;
      gatehouse(C, at(front, u - 7, -3), at(front, u + 7, -3), { kind: 'none', booth: 'median', barriers: 2 });
      kerbs(C, [at(front, u, -6), at(front, u, -40)], 12, { median: 1.6, lamps: 18 });
    }
    for (let u = 6; u < front.len - 6; u += 11) { const p = at(front, u, -5); C.grove.tree(p[0], p[1], 3.8 + M.rand() * 1.4); }
    // a row of parked cars along the inside of the frontage between the blocks
    const strip = [at(front, 20, -9), at(front, front.len - 20, -9), at(front, front.len - 20, -22), at(front, 20, -22)];
    const blocks = kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r).map((x) => inset(x.ring!, -5));
    parkRows(C, strip, { angle: Math.atan2(front.t[1], front.t[0]), share: 0.65, avoid: blocks });
  }
  // the wooded middle of the site (imagery): a loose stand of trees where no block stands
  const mid = axes(site);
  for (let k = 0; k < 26; k++) {
    const p: V2 = mid.P(mid.u0 + (mid.u1 - mid.u0) * (0.38 + 0.2 * M.rand()), mid.v0 + (mid.v1 - mid.v0) * (0.15 + 0.5 * M.rand()));
    if (!insideRing(p, site)) continue;
    if (kit.features(lm, (x) => (x.k === 'building' || x.k === 'footprint') && !!x.r).some((x) => insideRing(p, inset(x.ring!, -4)))) continue;
    C.grove.tree(p[0], p[1], 3.5 + M.rand() * 2.5);
  }

  C.build(group);
  const notes = `RMZ Millenia: all ${n} office blocks on their OSM footprints at their Google 2.5D heights, blue glass strips between silver bands with stone end blocks (Street View), the atrium rooflight, the MGR Salai frontage with two gates. Which block is which campus, the Phase I facades, gates and planting are illustrated; no park sign was found to draw.`;
  return { group, notes, animate: C.animate };
}

function insideRing(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
