// Olympia Technology Park, Plot 1, SIDCO Industrial Estate, Guindy: Olympia Group's IT park (the alliance of the
// Khivraj, Space and MK groups), completed in 2006 and one of the first LEED Gold buildings in India (April 2007), about
// 1.45 million sq ft leasable on 8.4 acres. Its three towers, Citius (Phase 1, blocks A and B), Altius (Phase II,
// blocks A, B and C) and Fortius, are joined into one chain of wings: two basements, a ground and ten floors.
//
// MAPPED (read from the record at build time): the building w1136406530 "Olympia Technology Park" (suppression
// "self": only this building is left to the model), 14,033 m2: a long wing on SIDCO Industrial Estate South Phase
// Road, a wing running north from its west half, and a wing turning east at the north end.
// HEIGHTS: OSM gives 10 levels; the listings give two basements, a ground and ten floors (eleven storeys). Built here
// at eleven storeys of 4.7 m and a 1.5 m parapet (53.2 m). Google 2.5D (2023) reads 50 to 58 m over the wings and 63
// to 74 m over the south-east end of the road wing, which is built as a taller end block to 63 m with the dark blue
// glass panel and the OLYMPIA letters a 2013 photograph shows there.
// FROM PHOTOGRAPHS (Wikimedia Commons, 2010 from the Inner Ring Road and 2013 at the SIDCO corner; Google Street View,
// February 2026) AND ESRI IMAGERY (Vantor, 20 February 2026): silver-grey aluminium cladding with dark grey floor
// bands and small square windows on the ends, long faces in bands of Titanium Blue reflective glass (the glass
// supplier: Saint-Gobain STB120 Titanium Blue with a striped ceramic frit), full-height blue glass strips at the
// corners, a tall dark blue glass panel at the south-east end, and roofs covered with rows of solar panels.
// ILLUSTRATED: which wing is which tower (the road wing as Citius, Phase 1, is inferred), the window bays, the extent
// of the taller end block, plant and the stair cores. The OLYMPIA letters follow the 2013 photograph; the February
// 2026 Street View is too far to read them. Tenant names and logos are not drawn.
// Sources: olympiagroup.in (the park, leasable area, LEED); fgglass.com project page (the glass); gbig.org (LEED Gold,
// 4 April 2007); properties.cityinfoservices.com listings and floor plans (Citius, Altius, Fortius, floors, plates);
// Wikipedia "Olympia Tech Park" (2006); Wikimedia Commons; Google Street View; Esri World Imagery; Google Open
// Buildings 2.5D Temporal.
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import {
  Campus, type Facade, type V2, at, compass, facade, inset, office, ringEdges, seat, sign, solar, subEdgeOf, warm,
} from './_campus';
import { aviationRoof, core, plant } from './_modern';
import { type NE, alignedNE } from './_itparks';
import { clipBox } from './_airport';

const ID = 'w1136406530';
const FL = 4.7, FLOORS = 11, PAR = 1.5;
const TOWER_TOP = 63.0;

/** the long faces: bands of Titanium Blue reflective glass between silver-grey cladding spandrels */
const ribbon: Facade = { kind: 'ribbon', wall: 'cladding', spandrel: 'cladding', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.42, mode: 'office',
  floor: FL, band: 1.55, bay: 4.5 };
/** the end faces: small square windows in grey cladding */
const ends: Facade = { kind: 'punched', wall: 'cladding', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.4, mode: 'office', floor: FL, bay: 3.3,
  win: [1.5, 1.5], sillH: 1.6 };
/** the blue glass corner strips and the dark blue end panel */
const strip: Facade = { kind: 'curtain', glass: 'glassBlue', lit: warm('glassBlue'), share: 0.45, mode: 'office', floor: FL, bay: 3.0, mullion: 1.5,
  mw: 0.08, md: 0.12, frame: 'steel', band: 0.25, spandrel: 'darkGlass', wall: 'darkGlass', off: 0.3 };
const panel: Facade = { ...strip, glass: 'boxBlue', lit: warm('boxBlue'), spandrel: 'boxBlue', off: 0.45 };

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  const T = kit.THREE;
  const group = new T.Group();
  group.name = lm.key;
  const C = new Campus(kit, lm, 2006);
  const M = C.M;
  const { east, north } = compass(kit, lm);
  const f = kit.feature(lm, ID);
  const ring = f?.ring && f.ring.length >= 3 ? f.ring : kit.ringLocal(lm);
  if (ring.length < 3) return { group, notes: 'Olympia Technology Park: no footprint in the record.' };

  const F = alignedNE(ring, east, north);
  const st = seat(M, ring), y0 = st.y;
  const roofH = FLOORS * FL;
  const nsE = ring.map((p) => F.N(p));
  const nS = Math.min(...nsE.map((q) => q[0]));
  // the road wing's south-east end: the most easterly point within 12 m of the south face
  const eSE = Math.max(...nsE.filter((q) => q[0] < nS + 12).map((q) => q[1]));
  const dot = (a: V2, b: V2) => a[0] * b[0] + a[1] * b[1];

  // ---------------------------------------------------------------- the chain of wings
  const r = office(C, ring, roofH + PAR, {
    skin: 'glass', wall: 'cladding', lobby: 5.2, lobbyGlass: 'darkGlass', parapet: PAR, plant: 0, core: false, roof: 'concrete', coping: 'steel',
    compose: (e, ya, yb) => {
      if (e.len >= 40) {
        // a long face: blue ribbons, a full-height blue glass strip at each end
        facade(M, subEdgeOf(e, 3.5, e.len - 3.5), ya, yb, ribbon);
        facade(M, subEdgeOf(e, 0, 3.5), ya, yb + PAR, strip);
        facade(M, subEdgeOf(e, e.len - 3.5, e.len), ya, yb + PAR, strip);
      } else if (e.len >= 12) {
        facade(M, e, ya, yb, ends);
      }
      // dark grey floor bands on the cladding
      for (let y = ya + FL; y < yb - 1; y += FL) M.wallQuad('darkSteel', e, 0, e.len, y - 0.18, y + 0.18, 0.07);
      return true;
    },
  });

  // ---------------------------------------------------------------- the taller end block at the SIDCO corner
  const tw = cutNE(F, ring, nS - 3, nS + 46, eSE - 24, eSE + 3);
  if (tw.length >= 3) {
    office(C, tw, TOWER_TOP + 1.4 - (r.roof - 1.0), {
      skin: 'glass', wall: 'cladding', lobby: 0, parapet: 1.4, plant: 0.2, core: false, y0: r.roof - 1.0, base: r.roof - 1.5, roof: 'concrete',
      compose: (e, ya, yb) => {
        // the end face (towards the corner) in dark blue glass; the others in grey cladding with square windows
        if (dot(e.n, east) > 0.6 && e.len > 10) { facade(M, e, ya, yb + 1.4, panel); return true; }
        facade(M, e, ya, yb, ends);
        return true;
      },
    });
    // the dark blue panel runs down the end face of the road wing below it, and OLYMPIA stands on its top
    const ef = ringEdges(tw, 10).filter((e) => dot(e.n, east) > 0.6).sort((a, b) => b.len - a.len)[0];
    if (ef) {
      const u0 = ef.len * 0.32, u1 = ef.len * 0.68;
      facade(M, subEdgeOf(ef, u0, u1), y0 + 5.2, r.roof, panel);
      M.wallBox('steel', ef, u0 - 0.6, u0, y0, TOWER_TOP + 1.4, 0.6, 0);
      M.wallBox('steel', ef, u1, u1 + 0.6, y0, TOWER_TOP + 1.4, 0.6, 0);
      sign(M, 'OLYMPIA', { at: at(ef, ef.len / 2, 0.5), y: TOWER_TOP - 4.2, n: ef.n, h: 2.6, mat: 'white@0.9', maxW: ef.len * 0.8, depth: 0.25 });
    }
    aviationRoof(M, tw, TOWER_TOP + 1.4);
  }

  // ---------------------------------------------------------------- the roofs: rows of solar panels, plant, cores
  const roofIn = inset(ring, 3.0);
  solar(M, roofIn, r.roof + 0.2, { share: 0.92, margin: 0.5, seg: 8, row: 3.2, tilt: 0.2 });
  plant(M, inset(ring, 6), r.roof, { density: 0.06, kinds: ['ahu', 'chiller'] });
  for (const [n, e] of [[nS + 20, eSE - 55], [nS + 75, eSE - 85], [nS + 140, eSE - 55], [nS + 150, eSE + 5]] as [number, number][]) {
    const p = F.P(n, e);
    if (!inside(p, inset(ring, 6))) continue;
    core(M, p[0], p[1], 8, 6, r.roof, 4.4, { mat: 'cladding' });
  }

  // ---------------------------------------------------------------- the front: palms and the lobby canopies
  for (const e of ringEdges(ring, 30)) {
    if (dot(e.n, [-north[0], -north[1]]) < 0.7) continue;
    for (let u = 6; u < e.len - 4; u += 9) { const p = at(e, u, 4.5); C.grove.palm(p[0], p[1], 8 + M.rand() * 2.5); }
  }

  C.build(group);
  const notes = 'Olympia Technology Park: the chain of wings on its OSM footprint at eleven storeys (53 m; OSM says 10 levels, the listings two basements, a ground and ten floors), in silver-grey cladding with bands of Titanium Blue glass and blue corner strips, the taller end block at the SIDCO corner (63 m, from the 2.5D) with its dark blue glass panel and the OLYMPIA letters of a 2013 photograph, roofs covered with solar panels. Which wing is which tower, the bays, plant and the cores are illustrated.';
  return { group, notes, animate: C.animate };
}

/** The part of a ring inside a box in a footprint's north and east axes (model-frame points). */
function cutNE(F: NE, ring: V2[], n0: number, n1: number, e0: number, e1: number): V2[] {
  const local = ring.map((p) => F.N(p));
  const c = clipBox(local, n0, n1, e0, e1);
  return c.length >= 3 ? c.map(([n, e]) => F.P(n, e)) : [];
}

function inside(p: V2, ring: V2[]): boolean {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > p[1]) !== (zj > p[1]) && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}
