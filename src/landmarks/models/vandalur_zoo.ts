// Arignar Anna Zoological Park, Vandalur (OSM way 28206920): the zoo moved here from Park Town in 1979 and opened in 1985,
// about 602 ha with its rescue centre; the record's outline (334 ha) takes in the zoo and part of the Vandalur Reserve
// Forest round its central hillock. The main entrance faces the GST Road at the south-west corner; a circular road runs
// round the hillock past the enclosures, with the carnivores high on the hill and the safaris in the north-east.
//
// MAPPED (read from the record at build time):
//   - every building and satellite footprint whose centre the tiles leave to the model (the "inside" test), each on its
//     footprint at its measured height: the Butterfly house w1358401586, the Point Calimere wetland aviary w87437326, the
//     Zoo Shop w1358401584, the Deer/Lion/BOV Ticket Counter w1548517208, the BOV Waiting Point w1548517209 and about 340
//     Google footprints (staff quarters, offices, keepers' sheds, night shelters, kiosks);
//   - the enclosure outlines (tourism=attraction): Tiger w107867876, White Tiger w83300088, Lion Enclosure w107864709,
//     Sambar w107867875, Nilgai w107864706, Giraffe w86972816, Zebra w86971345, Indian wild Elephant w86970449,
//     Chimpanzee w107881458, Savanna Baboon w83746640, Hanuman Langur w83300087, Capped Langur w83300095 (and the
//     unnamed moated island w83300094 beside it), Birds Area w83947665, Squirrels w84077149, the Quarantine fence
//     w99941568; which side faces the visitors is found from the mapped roads and paths;
//   - the safaris: Lion Safari r15018175 and Deer and Gaur Safari r15018174 (fenced on their outlines, the safari buses on
//     the mapped safari tracks w833511681, w833828209, w833848883); the walk-through aviary for terrestrial birds w83947680;
//   - the water the tiles draw: the Aquarium pond w83300092 (the shark-shaped aquarium in it), Hippopotamus w108120404,
//     the elephant pool w677746525 and trough w107881850, the tiger pool w107877932 in the north, Otteri Lake w87098619
//     with the bird-watching walk w108244792 / w1301707265 beside it;
//   - the exhibits mapped as points (crocodilians, monitors, turtles, vultures and kite, rhinoceros, ostrich, boar,
//     hyena, wolf, fox, jackal), each with its pen, pool or cage at the point;
//   - the entrance: the driveway from the GST Road w1517998851 / w64388615 and the Link Road w71259150 fix the gate and the
//     entrance plaza; the Circular road w64388650 carries the battery-vehicle stops and vehicles.
// FROM REFERENCES: the 2012 entrance (inaugurated 19 June 2012): a 10.5 m main tower of dark granite with the Tamil name
//   board in gold letters, two 8.5 m structures, a 2.7 m brick-and-granite frontage wall with 43 relief panels (blog
//   summary of the official figures, tamilnadu-favtourism 2015); the truncated granite pyramid with WELCOME / ARIGNAR
//   ANNA ZOOLOGICAL PARK / VANDALUR - CHENNAI in gold, the portal with the Tamil board (Wikimedia Commons photographs, 2022);
//   the sculpted rock and waterfall of the entrance plaza with its black granite Tamil board (Commons, March 2013, and the
//   S-shaped ridge seen in Esri imagery); the shark-shaped aquarium with gill-shaped doors in its pond (aazp.in, Commons
//   2009); the caterpillar conservatory of the Butterfly Park, 60 x 26 x 6 m under white polycarbonate (aazp.in); the
//   walk-through aviary of 1.5 acres with 15 m nets (aazp.in, opened 2010); the wetland-bird aviary rebuilt in 2024 as an
//   18 m chain-link dome (Wikipedia, The Hindu 18 Mar 2024); island enclosures in water moats for the primates (Esri
//   imagery); the lion and deer safari reopened in October 2023 (The Hindu); the zoo map at aazp.in (layout).
// ILLUSTRATED: the gate's proportions beyond the quoted heights, every facade, the relief panels, the plaza rock, the
//   moats, fences, rocks, pools, climbing frames and night shelters inside the enclosures (where no footprint is mapped),
//   the bird cages of the Birds Area, the battery-vehicle stops, the vehicles and every animal (numbers, places and poses).
// Sources: OSM; Google Open Buildings 2.5D (2023); Esri World Imagery; aazp.in (special attractions, zoo map); Wikipedia
//   "Arignar Anna Zoological Park"; Wikimedia Commons photographs 2009-2022; The Hindu 2023-2024.
import * as THREE from 'three';
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild, LocalFeature } from '../kit';
import { type Edge, type MKey, type V2, at, centreOf, ringArea, ringEdges, warm } from './_campus';
import { medSite, signText, type MedSite } from './_medcampus';
import { herd, board } from './_univ';
import { inside } from './_airport';
import { insetRing } from './_memorial';
import { fauna, type Species } from './_zoofauna';
import {
  Net, boardwalk, bov, canopyWalk, fenceAlong, lampPost, lineDist, lineLength, meshCage, meshDome, moatEdge, playground, postUnit, rod,
  pointAlong, pool, railAlong, resample, rock, rockPile, runsOf, safariBus, shelterHouse, shelterStop, slabWall, zooHouse,
} from './_zoo';

const ID = {
  BUTTERFLY: 'w1358401586', WETLAND: 'w87437326', SHOP: 'w1358401584', TICKET: 'w1548517208', BOVPT: 'w1548517209',
  ELEPHANT: 'w86970449', TERRESTRIAL: 'w83947680', LION_SAFARI: 'r15018175', DEER_SAFARI: 'r15018174', QUARANTINE: 'w99941568',
  AQUARIUM: 'w83300092', HIPPO: 'w108120404', ELE_POOL: 'w677746525', TROUGH: 'w107881850', TIGER_POOL: 'w107877932',
  GST_DRIVE: 'w1517998851', DRIVE: 'w64388615', LINK: 'w71259150', CIRCULAR: 'w64388650', ISLAND: 'w83300094',
  BIRDWALK: ['w1301707265', 'w108244792'], SAFARI_TRACKS: ['w833511681', 'w833828209', 'w833848883'], CHILD: 'w1358401588',
};
const NAME_TA = 'அறிஞர் அண்ணா உயிரியல் பூங்கா';
const SANS = 'Arial, Helvetica, sans-serif';
const GOLD = '#e2b64a';

type Kind = 'cat' | 'hoof' | 'island' | 'elephant' | 'birds' | 'cage';
const KINDS: Record<string, { kind: Kind; animals: [Species, number][] }> = {
  'Tiger': { kind: 'cat', animals: [['tiger', 2]] },
  'White Tiger': { kind: 'cat', animals: [['whiteTiger', 2]] },
  'Lion Enclosure': { kind: 'cat', animals: [['lion', 1], ['lioness', 2]] },
  'Sambar': { kind: 'hoof', animals: [['sambar', 6]] },
  'Nilgai Enclosure': { kind: 'hoof', animals: [['nilgai', 4]] },
  'Giraffe': { kind: 'hoof', animals: [['giraffe', 3]] },
  'Zebra': { kind: 'hoof', animals: [['zebra', 4]] },
  'Indian wild Elephant': { kind: 'elephant', animals: [['elephant', 3], ['tusker', 1]] },
  'Chimpanzee': { kind: 'island', animals: [['chimp', 3]] },
  'Savanna Baboon': { kind: 'island', animals: [['baboon', 5]] },
  'Hanuman Langur': { kind: 'island', animals: [['langur', 4]] },
  'Capped Langur': { kind: 'island', animals: [['langur', 3]] },
  'Birds Area': { kind: 'birds', animals: [['peacock', 3]] },
  'Squirrels': { kind: 'cage', animals: [] },
};

export function build(lm: Landmark, kit0: Kit): LandmarkBuild {
  const S = medSite(kit0, lm, 1855);
  const { group, C, M } = S;
  const N = new Net();
  const Fa = fauna(M);
  const notes: string[] = [];
  const rand = M.rand;

  // the visitor network: every mapped road and path inside the site (not the state roads outside it)
  const lines = S.kit.features(lm, (f) => (f.k === 'road' || f.k === 'path') && !!f.l && !f.t?.ref && f.t?.bridge !== 'yes')
    .map((f) => f.line!).filter((l) => l.length >= 2);
  const nearPath = (p: V2) => { let d = Infinity; for (const l of lines) d = Math.min(d, lineDist(p, l)); return d; };
  const blds = S.blds.slice();
  const taken = (ring: V2[]) => blds.filter((b) => !S.done.has(b.id) && inside(centreOf(b.ring!), ring));

  // ================================================================ the enclosures
  const enc = S.kit.features(lm, (f) => (f.k === 'enclosure' || f.k === 'wall') && !!f.r && f.r.length >= 6);
  let nEnc = 0, nIllShelter = 0;
  for (const f of enc) {
    const spec = KINDS[f.n ?? ''] ?? (f.id === ID.ISLAND ? { kind: 'island' as Kind, animals: [['macaque', 4]] as [Species, number][] } : null);
    if (!spec) continue;
    nEnc++;
    const ring = f.ring!;
    if (spec.kind === 'birds') { birdsArea(S, N, ring); placeAnimals(S, ring, spec.animals, []); continue; }
    if (spec.kind === 'cage') { meshCage(M, N, ring, { h: 4.5, perches: 3 }); continue; }
    if (spec.kind === 'island') { island(S, ring, spec.animals, f.id); continue; }
    const avoid: V2[][] = [];
    // the visitor side (edges whose middle lies near a mapped path) gets the moat and parapet; the rest a fence
    const visitor = (e: Edge) => nearPath(at(e, e.len / 2)) < (spec.kind === 'elephant' ? 22 : 16);
    for (const run of runsOf(ring, visitor)) moatEdge(M, run, inwardOf(ring), { moat: spec.kind === 'cat' ? 4.5 : 3.0, h: spec.kind === 'hoof' ? 0.8 : 1.1 });
    for (const run of runsOf(ring, (e) => !visitor(e))) {
      if (spec.kind === 'elephant') railAlong(M, run, { h: 1.8, step: 12, rails: 2, mat: 'darkSteel' });
      else fenceAlong(M, N, run, { h: spec.kind === 'cat' ? 5 : 2.6, step: 12, overhang: spec.kind === 'cat' ? 1.4 : 0, inward: inwardOf(ring) });
    }
    // night shelters: the footprints mapped inside, else one illustrated on the back edge
    const mapped = taken(ring);
    for (const b of mapped) {
      S.done.add(b.id);
      shelterHouse(M, b.ring!, S.hOf(b, 4), { door: dirTo(centreOf(b.ring!), centreOf(ring)) });
      avoid.push(b.ring!);
    }
    if (!mapped.length) {
      const sh = backShelter(ring, nearPath, spec.kind === 'elephant' ? [22, 10] : spec.animals[0][0] === 'giraffe' ? [12, 8] : [12, 6]);
      if (sh) { shelterHouse(M, sh, spec.kind === 'elephant' ? 6.5 : spec.animals[0][0] === 'giraffe' ? 6.5 : 3.6, { door: dirTo(centreOf(sh), centreOf(ring)) }); avoid.push(sh); nIllShelter++; }
    }
    // a pool towards the visitors, rocks at the back
    const c = centreOf(ring), A = ringArea(ring), rr = Math.sqrt(A);
    if (spec.kind !== 'elephant') {
      const vp = visitorPoint(ring, nearPath), pc: V2 = [c[0] + (vp[0] - c[0]) * 0.45, c[1] + (vp[1] - c[1]) * 0.45];
      const pr = ellipseRing(pc, Math.min(7, rr * 0.09), Math.min(4.5, rr * 0.06), 10, rand() * 3);
      if (pr.every((p) => inside(p, ring))) { pool(M, pr, { rim: 'granite', lift: 0.2 }); avoid.push(pr); }
      rockPile(M, [c[0] + (c[0] - vp[0]) * 0.3, c[1] + (c[1] - vp[1]) * 0.3], spec.kind === 'cat' ? 6 : 3, rr * 0.18, rand, { within: insetRing(ring, 3), r0: 0.8, r1: spec.kind === 'cat' ? 2.6 : 1.6 });
    } else elephantGround(S, ring);
    if (spec.animals[0]?.[0] === 'giraffe') {
      // a raised feeding platform with a hay rack, giraffe height
      const p = visitorPoint(ring, nearPath), q: V2 = [c[0] + (p[0] - c[0]) * 0.2, c[1] + (p[1] - c[1]) * 0.2];
      M.G.post('bronze', q[0], q[1], M.g(q[0], q[1]) - 0.3, M.g(q[0], q[1]) + 3.4, 0.18, 0.18, 6);
      M.G.post('roofRed', q[0], q[1], M.g(q[0], q[1]) + 3.4, M.g(q[0], q[1]) + 4.4, 1.4, 0.2, 6);
    }
    placeAnimals(S, ring, spec.animals, avoid);
  }
  notes.push(`${nEnc} mapped enclosures with moats and parapets on their visitor sides (found from the mapped paths), fences elsewhere, pools, rocks and night shelters (${nIllShelter} illustrated where none is mapped inside).`);
  const quarantine = S.byId(ID.QUARANTINE);
  const qline = quarantine?.ring ?? quarantine?.line;
  if (qline && qline.length >= 3) fenceAlong(M, N, qline, { h: 2.8, step: 5, closed: true });

  // ================================================================ the safaris and the walk-through aviary
  const tracks = ID.SAFARI_TRACKS.map((id) => S.byId(id)?.line).filter((l): l is V2[] => !!l && l.length >= 2);
  const lionS = S.byId(ID.LION_SAFARI);
  if (lionS?.ring) {
    fenceAlong(M, N, lionS.ring, { h: 4.5, step: 16, closed: true, overhang: 1.2, inward: inwardOf(lionS.ring) });
    const inLion = tracks.map((l) => l.filter((p) => inside(p, lionS.ring!))).filter((l) => l.length >= 2);
    for (const l of inLion.slice(0, 2)) {
      const { p, t } = pointAlong(l, lineLength(l) * 0.5);
      safariBus(M, p[0], p[1], t[0], t[1]);
      // a pride resting near the track (illustrated)
      for (let j = 0; j < 3; j++) {
        const q: V2 = [p[0] - t[1] * (12 + j * 4) + t[0] * (j - 1) * 6, p[1] + t[0] * (12 + j * 4) + t[1] * (j - 1) * 6];
        if (inside(q, lionS.ring)) Fa.facing(j === 0 ? 'lion' : 'lioness', q[0], q[1], t[1], -t[0]);
      }
    }
  }
  const deerS = S.byId(ID.DEER_SAFARI);
  if (deerS?.ring) {
    fenceAlong(M, N, deerS.ring, { h: 3, step: 16, closed: true });
    const c = centreOf(deerS.ring);
    herd(C, 'chital', c, 8, 60, { within: deerS.ring, males: 0.3 });
    herd(C, 'chital', [c[0] + 70, c[1] + 40], 5, 40, { within: deerS.ring });
    for (let j = 0; j < 4; j++) { const q: V2 = [c[0] - 60 + rand() * 40, c[1] + 30 + rand() * 40]; if (inside(q, deerS.ring)) Fa.facing('gaur', q[0], q[1], rand() - 0.5, rand() - 0.5); }
    for (let j = 0; j < 4; j++) { const q: V2 = [c[0] + 30 + rand() * 50, c[1] - 60 + rand() * 40]; if (inside(q, deerS.ring)) Fa.facing('sambar', q[0], q[1], rand() - 0.5, rand() - 0.5); }
  }
  const terr = S.byId(ID.TERRESTRIAL);
  if (terr?.ring) tentAviary(S, N, terr.ring, 15);

  // ================================================================ water features
  const aq = S.byId(ID.AQUARIUM);
  if (aq?.ring) aquarium(S, aq.ring);
  const hippo = S.byId(ID.HIPPO);
  if (hippo?.ring) {
    const c = centreOf(hippo.ring), wy = M.g(c[0], c[1]);
    for (const [dx, dz, a] of [[-6, 3, 0.4], [5, -4, 2.2], [9, 6, 4.0]]) Fa.put('hippo', c[0] + dx, wy - 0.75, c[1] + dz, a);
    rockPile(M, centreOf(hippo.ring.slice(0, Math.ceil(hippo.ring.length / 2))), 4, 6, rand, { r0: 1, r1: 2 });
  }
  for (const id of [ID.ELE_POOL, ID.TROUGH]) {
    const w = S.byId(id);
    if (w?.ring) slabWall(M, resample([...w.ring, w.ring[0]], 4), 0.5, 0.5, 'granite', 'stone');
  }
  const tp = S.byId(ID.TIGER_POOL);
  if (tp?.ring) {
    const c = centreOf(tp.ring);
    rockPile(M, c, 5, 22, rand, { r0: 1, r1: 2.4 });
    Fa.facing('tiger', c[0] + 18, c[1] + 6, -1, 0);
    Fa.facing('tiger', c[0] - 15, c[1] - 12, 1, 0.5);
  }

  // ================================================================ the exhibits mapped as points
  exhibits(S, N, nearPath);

  // ================================================================ the named buildings, then every other building
  const bf = S.byId(ID.BUTTERFLY);
  if (bf?.ring) { S.done.add(bf.id); butterflyHouse(S, N, bf.ring); }
  const wet = S.byId(ID.WETLAND);
  if (wet?.ring) { S.done.add(wet.id); wetlandDome(S, N, wet.ring); }
  const birdPts = S.kit.features(lm, (f) => f.k === 'exhibit' && !!f.p && /vulture|kite/i.test(f.n ?? '')).map((f) => f.pt!);
  const reptilePt = S.kit.features(lm, (f) => f.k === 'exhibit' && /anaconda/i.test(f.n ?? ''))[0]?.pt;
  const qs = S.kit.features(lm, (f) => f.k === 'building' || f.k === 'footprint').length;
  const drive = S.byId(ID.DRIVE)?.line;
  let nb = 0;
  for (const b of blds) {
    if (S.done.has(b.id)) continue;
    S.done.add(b.id);
    nb++;
    const ring = b.ring!, A = ringArea(ring), c = centreOf(ring);
    // the 2.5D height of a small footprint under the canopy reads the trees over it: sheds keep under 4.6 m
    const h = A < 60 ? Math.min(S.hOf(b, 4), 4.6) : S.hOf(b, 4);
    if (b.id === ID.TICKET) { zooHouse(M, ring, h, { wall: 'paintGreen', roof: 'tile', lit: 0.8 }); continue; }
    if (b.id === ID.SHOP) { zooHouse(M, ring, h, { wall: 'cream', roof: 'tile', roofMat: 'roofGreen', lit: 0.8 }); continue; }
    if (b.id === ID.BOVPT) { bovPoint(S, ring); continue; }
    if (birdPts.some((p) => inside(p, ring) || ringDistance(p, ring) < 3)) { meshCage(M, N, ring, { h: Math.max(5, h), perches: 2 }); continue; }
    if (reptilePt && (inside(reptilePt, ring) || ringDistance(reptilePt, ring) < 4)) { reptileHouse(S, ring, h); continue; }
    if (A < 18) { zooHouse(M, ring, Math.min(h, 3.2), { wall: 'cream', roof: 'tile', lit: 0.2 }); continue; }
    // a long narrow footprint over the entrance walk is its covered walkway
    if (drive && A > 150 && lineDist(c, drive) < 6 && elongation(ring) > 4) { canopyWalk(M, ring, h, { roof: 'roofGreen' }); continue; }
    // staff quarters and offices: two storeys and over with flat roofs; the rest low with tiled or sheet roofs
    const tall = h >= 6, hs = hashOf(b.id);
    const wall: MKey = (['cream', 'offwhite', 'sand', 'cream', 'stone', 'offwhite'] as MKey[])[hs % 6];
    const roof: MKey = (['roofRed', 'terracotta', 'roofRed', 'roofGreen'] as MKey[])[(hs >> 3) % 4];
    zooHouse(M, ring, h, { wall, roof: tall ? 'flat' : (hs >> 5) % 5 === 0 ? 'sheet' : 'tile', roofMat: (hs >> 5) % 5 === 0 ? 'roofBlue' : roof, lit: tall ? 0.5 : 0.25 });
  }
  notes.push(`${nb} other mapped buildings and footprints on their own outlines at their measured heights (${qs} in the record's zone; footprints under 60 m2 are kept under 4.6 m, where the 2.5D height reads the canopy over them).`);

  // ================================================================ the entrance on the GST Road
  entrance(S, N, nearPath, notes);

  // ================================================================ visitors: battery vehicles, the bird-watching walk, play area
  const circ = S.byId(ID.CIRCULAR)?.line;
  if (circ && circ.length >= 4) {
    const L = lineLength(circ);
    for (let k = 0; k < 5; k++) {
      const { p, t } = pointAlong(circ, L * (0.08 + k * 0.2));
      const side: V2 = [-t[1], t[0]], q: V2 = [p[0] + side[0] * 6, p[1] + side[1] * 6];
      shelterStop(M, q, t, { L: 7, W: 3, h: 2.8, roof: 'roofGreen', lamp: true });
      const v = pointAlong(circ, L * (0.15 + k * 0.2));
      if (k < 4) bov(M, v.p[0] + v.t[1] * 2, v.p[1] - v.t[0] * 2, v.t[0], v.t[1]);
    }
  }
  const walk = ID.BIRDWALK.map((id) => S.byId(id)?.line).filter((l): l is V2[] => !!l && l.length >= 2);
  if (walk.length) {
    const line = walk.flat();
    const y = boardwalk(M, line, { w: 2.2, h: 1.2 });
    // the watch tower at the lake end
    const end = line[line.length - 1], t = pointAlong(line, lineLength(line) - 1).t;
    watchTower(S, [end[0] + t[0] * 4, end[1] + t[1] * 4], y);
  }
  const kids = S.byId(ID.CHILD);
  if (kids?.ring) playground(M, kids.ring, rand, 7);

  C.build(group);
  N.build(group);
  notes.unshift('Arignar Anna Zoological Park, Vandalur: the 2012 entrance on the GST Road (granite portal with the Tamil name, the WELCOME pyramids, the relief wall, the rock waterfall), the enclosures on their mapped outlines, the shark-shaped aquarium, the caterpillar butterfly conservatory, the 18 m wetland-bird dome, the 15 m walk-through aviary and the fenced lion and deer safaris.');
  notes.push('Animals, vehicles, moats, fences, rocks and illustrated shelters are illustrated; their numbers and places are not data.');
  return { group, notes: notes.join(' '), animate: (t, k) => { C.animate(t, k); } };
}

// ==================================================================================================== small utilities

/** Length over width of a ring's oriented box. */
function elongation(ring: V2[]): number {
  const es = ringEdges(ring, 0.3);
  const e = es.reduce((b, x) => (x.len > b.len ? x : b), es[0]);
  let v0 = Infinity, v1 = -Infinity, u0 = Infinity, u1 = -Infinity;
  for (const [x, z] of ring) { const dx = x - e.a[0], dz = z - e.a[1], u = dx * e.t[0] + dz * e.t[1], v = dx * e.n[0] + dz * e.n[1]; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  return (u1 - u0) / Math.max(0.5, v1 - v0);
}
function hashOf(s: string): number { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function dirTo(a: V2, b: V2): V2 { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }
function ringDistance(p: V2, ring: V2[]): number { return lineDist(p, [...ring, ring[0]]); }
/** The inward direction of a ring at a point near its outline (towards its centre where the edge is ambiguous). */
function inwardOf(ring: V2[]) {
  const es = ringEdges(ring, 0.05);
  return (p: V2): V2 => {
    let best = es[0], bd = Infinity;
    for (const e of es) { const d = lineDist(p, [e.a, e.b]); if (d < bd) { bd = d; best = e; } }
    return best ? [-best.n[0], -best.n[1]] : [0, 0];
  };
}
function ellipseRing(c: V2, rx: number, rz: number, n: number, rot: number): V2[] {
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, z = Math.sin(a) * rz; return [c[0] + x * Math.cos(rot) - z * Math.sin(rot), c[1] + x * Math.sin(rot) + z * Math.cos(rot)] as V2; });
}
/** The point of a ring's outline nearest the visitor paths. */
function visitorPoint(ring: V2[], nearPath: (p: V2) => number): V2 {
  let best = ring[0], bd = Infinity;
  for (const p of resample(ring, 6, true)) { const d = nearPath(p); if (d < bd) { bd = d; best = p; } }
  return best;
}
/** An illustrated shelter (w x d metres) set inside the ring against the edge farthest from the visitors. */
function backShelter(ring: V2[], nearPath: (p: V2) => number, [w, d]: [number, number]): V2[] | null {
  const es = ringEdges(ring, w + 2).sort((a, b) => nearPath(at(b, b.len / 2)) - nearPath(at(a, a.len / 2)));
  for (const e of es.slice(0, 3)) {
    const u = e.len / 2, a = at(e, u - w / 2, -2.5), b = at(e, u + w / 2, -2.5), c = at(e, u + w / 2, -2.5 - d), dd = at(e, u - w / 2, -2.5 - d);
    const r: V2[] = [a, b, c, dd];
    if (r.every((p) => inside(p, ring))) return r;
  }
  return null;
}

/** Animals spread inside a ring away from the avoid outlines, on the terrain. */
function placeAnimals(S: MedSite, ring: V2[], list: [Species, number][], avoid: V2[][]) {
  const Fa = fauna(S.M), rand = S.M.rand, c = centreOf(ring), R = Math.sqrt(ringArea(ring)) * 0.4;
  const inner = insetRing(ring, 3);
  for (const [sp, n] of list) {
    let k = 0;
    for (let t = 0; k < n && t < n * 15; t++) {
      const p: V2 = [c[0] + (rand() - 0.5) * 2 * R, c[1] + (rand() - 0.5) * 2 * R];
      if (!inside(p, inner) || avoid.some((a) => inside(p, a))) continue;
      Fa.facing(sp, p[0], p[1], rand() - 0.5, rand() - 0.5, 0.92 + rand() * 0.16);
      k++;
    }
  }
}

// ==================================================================================================== enclosure kinds

/** A primate island: the outline is the outer edge of a water moat; a parapet and railing on it, the island inside. */
function island(S: MedSite, ring: V2[], animals: [Species, number][], id: string) {
  const M = S.M, rand = M.rand;
  slabWall(M, resample([...ring, ring[0]], 6), 0.9, 0.45, 'granite', 'stone');
  railAlong(M, ring, { h: 1.0, lift: 0.9, step: 7, closed: true });
  const moat = insetRing(ring, 0.6);
  const wy = pool(M, moat, { rim: 'darkGranite', lift: 0.15, island: 0.62, islandMat: 'sand' });
  // on the island: a grassy mound, a climbing frame of poles and platforms with ropes, a hut and rocks
  const c = centreOf(ring), A = ringArea(ring), r = Math.sqrt(A) * 0.25;
  const isl = moat.map(([x, z]) => [c[0] + (x - c[0]) * 0.55, c[1] + (z - c[1]) * 0.55] as V2);
  M.G.prism('grass', isl, wy + 0.3, wy + 0.9);
  const poles: V2[] = [];
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + (hashOf(id) % 7); poles.push([c[0] + Math.cos(a) * r * 0.55, c[1] + Math.sin(a) * r * 0.55]); }
  for (const p of poles) M.G.post('bronze', p[0], p[1], wy, wy + 7.5, 0.16, 0.12, 5);
  for (let k = 0; k < 4; k++) {
    const a = poles[k], b = poles[(k + 1) % 4];
    rod(M, 'bronze', [a[0], wy + 5.5, a[1]], [b[0], wy + 5.5, b[1]], 0.1);
    rod(M, 'weathered', [a[0], wy + 7.2, a[1]], [b[0], wy + 4.0, b[1]], 0.05);
  }
  M.G.box('bronze', c[0], wy + 3.5, c[1], r * 0.6, 0.15, r * 0.6);
  const hut: V2[] = ellipseRing([c[0] - r * 0.4, c[1] + r * 0.3], 1.8, 1.4, 6, 0.3);
  M.G.prism('sandstone', hut, wy, wy + 2.2);
  M.G.post('roofRed', centreOf(hut)[0], centreOf(hut)[1], wy + 2.2, wy + 3.4, 2.4, 0.2, 6);
  rockPile(M, [c[0] + r * 0.3, c[1] - r * 0.3], 2, r * 0.3, rand, { r0: 0.6, r1: 1.2 });
  const Fa = fauna(M);
  let i = 0;
  for (const [sp, n] of animals) for (let k = 0; k < n; k++, i++) {
    if (i < 2) { const p = poles[i]; Fa.put(sp, p[0] + 0.3, wy + 5.65, p[1], rand() * 6.3); continue; }
    const a = rand() * Math.PI * 2, d = r * (0.2 + rand() * 0.5);
    Fa.put(sp, c[0] + Math.cos(a) * d, wy + 0.9, c[1] + Math.sin(a) * d, rand() * 6.3);
  }
}

/** The elephant paddock's furniture: a sandy wallow, a rubbing post, a log pile, and the shower posts by the pool. */
function elephantGround(S: MedSite, ring: V2[]) {
  const M = S.M, c = centreOf(ring);
  const w = ellipseRing([c[0] + 25, c[1] - 30], 12, 8, 10, 0.6);
  if (w.every((p) => inside(p, ring))) pool(M, w, { rim: 'sandstone', lift: 0.12, water: 'weathered' });
  for (let k = 0; k < 5; k++) M.G.beam('bronze', [c[0] - 30 + k * 0.9, M.g(c[0] - 30, c[1] + 20) + 0.3 + (k % 2) * 0.5, c[1] + 20], [c[0] - 30 + k * 0.9 + 4, M.g(c[0] - 26, c[1] + 22) + 0.3 + (k % 2) * 0.5, c[1] + 22], 0.5, 0.5);
  M.G.post('bronze', c[0] + 5, c[1] + 10, M.g(c[0] + 5, c[1] + 10) - 0.5, M.g(c[0] + 5, c[1] + 10) + 3, 0.3, 0.3, 6);
}

/** The Birds Area: a double row of mesh aviaries along a path down its long axis, with perches. */
function birdsArea(S: MedSite, N: Net, ring: V2[]) {
  const M = S.M;
  const es = ringEdges(ring, 1).sort((a, b) => b.len - a.len), e = es[0];
  if (!e) return;
  const c = centreOf(ring), t = e.t, n: V2 = [-t[1], t[0]];
  const L = e.len * 0.8, cw = 9, cd = 9, k = Math.max(2, Math.floor(L / (cw + 1.5)));
  for (const side of [-1, 1]) for (let i = 0; i < k; i++) {
    const u = -L / 2 + (i + 0.5) * (L / k), v = side * (cd / 2 + 2.5);
    const P = (du: number, dv: number): V2 => [c[0] + t[0] * (u + du) + n[0] * (v + dv), c[1] + t[1] * (u + du) + n[1] * (v + dv)];
    const r: V2[] = [P(-cw / 2, -cd / 2), P(cw / 2, -cd / 2), P(cw / 2, cd / 2), P(-cw / 2, cd / 2)];
    if (!r.every((p) => inside(p, ring))) continue;
    meshCage(M, N, r, { h: 4.2, perches: 2, step: 3 });
  }
}

/** A walk-through aviary under a net slung from masts (15 m): net walls on the outline and a tent over three masts. */
function tentAviary(S: MedSite, N: Net, ring: V2[], H: number) {
  const M = S.M;
  const pts = resample(ring, 9, true);
  let hi = -Infinity;
  for (const [x, z] of pts) hi = Math.max(hi, M.g(x, z));
  const eave = 6;
  const c = centreOf(ring);
  const masts: V2[] = [0, 1, 2].map((k) => { const a = (k / 3) * Math.PI * 2 + 0.4; return [c[0] + Math.cos(a) * 14, c[1] + Math.sin(a) * 14] as V2; });
  const post = postUnit(M, 'darkSteel');
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ga = M.g(a[0], a[1]), gb = M.g(b[0], b[1]);
    N.quad([a[0], ga, a[1]], [b[0], gb, b[1]], [b[0], hi + eave, b[1]], [a[0], hi + eave, a[1]]);
    M.put(post, a[0], ga - 0.4, a[1], 0, 0.18, hi + eave - ga + 0.4, 0.18);
    // the net rises from the eave to the mast heads in a fan
    const m = masts.reduce((bm, q) => (Math.hypot(q[0] - a[0], q[1] - a[1]) < Math.hypot(bm[0] - a[0], bm[1] - a[1]) ? q : bm), masts[0]);
    N.tri([a[0], hi + eave, a[1]], [b[0], hi + eave, b[1]], [m[0], hi + H, m[1]]);
    if (i % 2 === 0) rod(M, 'steel', [a[0], hi + eave, a[1]], [m[0], hi + H, m[1]], 0.04);
  }
  for (let k = 0; k < 3; k++) {
    const a = masts[k], b = masts[(k + 1) % 3];
    N.tri([a[0], hi + H, a[1]], [b[0], hi + H, b[1]], [c[0], hi + H - 1.5, c[1]]);
    M.G.post('darkSteel', a[0], a[1], M.g(a[0], a[1]) - 0.5, hi + H + 0.5, 0.25, 0.18, 6);
  }
  rockPile(M, c, 3, 8, M.rand, { r0: 0.6, r1: 1.4 });
  const Fa = fauna(M);
  for (let k = 0; k < 3; k++) Fa.facing('peacock', c[0] + (M.rand() - 0.5) * 16, c[1] + (M.rand() - 0.5) * 16, M.rand() - 0.5, M.rand() - 0.5);
}

// ==================================================================================================== exhibits at points

function exhibits(S: MedSite, N: Net, nearPath: (p: V2) => number) {
  const M = S.M, Fa = fauna(M), rand = M.rand;
  const ex = S.kit.features(S.lm, (f) => f.k === 'exhibit' && !!f.p);
  const turtles: V2[] = [];
  const placed: V2[][] = S.blds.filter((b) => !!b.ring).map((b) => b.ring!);
  for (const f of ex) {
    const n = (f.n ?? '').toLowerCase(), p = f.pt!;
    // face the pen towards the nearest path so the visitors look into it
    let best: V2 = [0, 1], bd = Infinity;
    for (let a = 0; a < 12; a++) { const d: V2 = [Math.cos((a / 12) * Math.PI * 2), Math.sin((a / 12) * Math.PI * 2)]; const q: V2 = [p[0] + d[0] * 10, p[1] + d[1] * 10]; const dd = nearPath(q); if (dd < bd) { bd = dd; best = d; } }
    const t: V2 = [-best[1], best[0]];
    if (/turtle|tortoise/.test(n)) { turtles.push(p); continue; }
    if (/vulture|kite/.test(n)) continue;                                  // their cages stand on the mapped footprints
    if (/crocodile|caiman|gharial/.test(n)) {
      const big = /saltwater|nile|gharial/.test(n), sp: Species = /gharial/.test(n) ? 'gharial' : /saltwater/.test(n) ? 'saltie' : 'croc';
      const small = /juvenile|dwarf|caiman/.test(n), ang = Math.atan2(t[1], t[0]);
      // the pen shrinks to fit between its neighbours (several exhibits are mapped a few metres apart)
      let fit: { c: V2; rx: number; rz: number; wall: V2[] } | null = null;
      for (const k of [1, 0.75, 0.55]) {
        const rx = (/gharial/.test(n) ? 11 : big ? 8 : small ? 4.5 : 6) * k, rz = rx * 0.55;
        const c: V2 = [p[0] - best[0] * (rz + 2), p[1] - best[1] * (rz + 2)];
        const wall = ellipseRing(c, rx + 3, rz + 3.2, 14, ang);
        if (placed.some((r) => r.some((q) => inside(q, wall)) || wall.some((q) => inside(q, r)))) continue;
        fit = { c, rx, rz, wall };
        break;
      }
      const s = small ? 0.55 : 1;
      if (!fit) { Fa.put(sp, p[0], M.g(p[0], p[1]), p[1], rand() * 6.3, s); continue; }
      const { c, rx, rz, wall } = fit;
      placed.push(wall);
      const wy = pool(M, ellipseRing(c, rx, rz, 12, ang), { rim: 'granite', lift: 0.15 });
      slabWall(M, resample([...wall, wall[0]], 4), 0.9, 0.35, 'granite', 'stone');
      railAlong(M, wall, { h: 1.0, lift: 0.9, step: 6, closed: true });
      const bank: V2 = [c[0] - best[0] * (rz + 1.6), c[1] - best[1] * (rz + 1.6)];
      for (let k = 0; k < (big ? 2 : 3); k++) Fa.put(sp, bank[0] + t[0] * (k - 1) * (rx * 0.5), M.g(bank[0], bank[1]), bank[1] + t[1] * (k - 1) * (rx * 0.5), Math.atan2(-best[1], best[0]) + (rand() - 0.5) * 0.8, s);
      Fa.put(sp, c[0], wy - 0.25, c[1], Math.atan2(-t[1], t[0]), s);
      if (/gharial/.test(n)) {
        // the underwater viewing gallery at the pool's end
        const g: V2 = [c[0] + t[0] * (rx + 2), c[1] + t[1] * (rx + 2)];
        M.G.box('sandstone', g[0], M.g(g[0], g[1]) + 1.4, g[1], 6, 2.8, 4, -ang);
        M.G.box('roofGreen', g[0], M.g(g[0], g[1]) + 2.95, g[1], 7, 0.3, 5, -ang);
      }
      continue;
    }
    if (/monitor|anaconda/.test(n)) {
      if (/anaconda/.test(n)) continue;                                    // inside the reptile house
      const r = ellipseRing(p, 5, 3.5, 8, Math.atan2(t[1], t[0]));
      slabWall(M, resample([...r, r[0]], 4), 1.2, 0.3, 'granite', 'stone');
      rockPile(M, p, 2, 2.5, rand, { r0: 0.5, r1: 0.9 });
      Fa.put('monitor', p[0], M.g(p[0], p[1]), p[1], rand() * 6.3);
      continue;
    }
    // mammals and birds in paddocks: a fenced yard 26 x 18 m behind the point, a den or a wallow, the animals
    const sp: Species | null = /rhino/.test(n) ? 'rhino' : /ostrich/.test(n) ? 'ostrich' : /boar/.test(n) ? 'boar' : /hyena/.test(n) ? 'hyena' : /wolf/.test(n) ? 'wolf' : /fox/.test(n) ? 'jackal' : /jackal/.test(n) ? 'jackal' : null;
    if (!sp) continue;
    const yard = [[-13, 0], [13, 0], [13, -18], [-13, -18]].map(([u, v]) => [p[0] + t[0] * u + best[0] * v, p[1] + t[1] * u + best[1] * v] as V2);
    if (sp === 'rhino' || sp === 'ostrich' || sp === 'boar') {
      railAlong(M, [yard[0], yard[1]], { h: 1.1, step: 5 });
      fenceAlong(M, N, [yard[1], yard[2], yard[3], yard[0]], { h: 2.2, step: 9 });
    } else fenceAlong(M, N, [...yard, yard[0]], { h: 3.2, step: 9, overhang: 0.9, inward: (q: V2) => dirTo(q, centreOf(yard)) });
    const yc = centreOf(yard);
    if (sp === 'rhino') pool(M, ellipseRing([yc[0] + t[0] * 5, yc[1] + t[1] * 5], 5, 3, 8, 0.4), { rim: 'sandstone', water: 'weathered', lift: 0.1 });
    else rockPile(M, [yc[0] - t[0] * 7, yc[1] - t[1] * 7], 3, 3, rand, { r0: 0.8, r1: 1.6 });
    const k = sp === 'ostrich' ? 3 : 2;
    for (let i = 0; i < k; i++) { const q: V2 = [yc[0] + t[0] * (i * 6 - 4) + best[0] * 2, yc[1] + t[1] * (i * 6 - 4) + best[1] * 2]; Fa.facing(sp, q[0], q[1], rand() - 0.5, rand() - 0.5, /fox/.test(n) ? 0.8 : 1); }
  }
  // the turtle pond and the tortoise yard beside it
  if (turtles.length) {
    const c = centreOf(turtles.length >= 3 ? turtles : [...turtles, [turtles[0][0] + 1, turtles[0][1]], [turtles[0][0], turtles[0][1] + 1]]);
    const pr = ellipseRing([c[0] + 6, c[1]], 6, 4, 10, 0.3);
    const wy = pool(M, pr, { rim: 'granite', lift: 0.15, island: 0.3, islandMat: 'stone' });
    for (let k = 0; k < 5; k++) Fa.put('turtle', c[0] + 6 + (rand() - 0.5) * 7, wy + (k < 2 ? 0.45 : -0.05), c[1] + (rand() - 0.5) * 5, rand() * 6.3);
    const yard = ellipseRing([c[0] - 7, c[1]], 5, 4, 10, 0);
    slabWall(M, resample([...yard, yard[0]], 3), 0.6, 0.3, 'granite', 'stone');
    for (let k = 0; k < 4; k++) Fa.put('tortoise', c[0] - 7 + (rand() - 0.5) * 6, M.g(c[0] - 7, c[1]), c[1] + (rand() - 0.5) * 4, rand() * 6.3);
  }
}

// ==================================================================================================== signature buildings

/**
 * The aquarium, modelled on an open-mouthed shark lying in its pond: a long pale grey body tapering to the tail with a
 * dorsal fin, the open mouth as the entrance at the head, gill-shaped slanted openings along the flanks and a footbridge
 * over the pond to the mouth.
 */
function aquarium(S: MedSite, ring: V2[]) {
  const M = S.M;
  const es = ringEdges(ring, 1).sort((a, b) => b.len - a.len), e = es[0];
  if (!e) return;
  const c = centreOf(ring), t = e.t, n: V2 = [-t[1], t[0]];
  const L = Math.min(40, e.len * 0.85), Wd = Math.min(12, L * 0.3), H = 6.5, y0 = M.g(c[0], c[1]);
  const yaw = -Math.atan2(t[1], t[0]);
  const P = (u: number, v: number): V2 => [c[0] + t[0] * u + n[0] * v, c[1] + t[1] * u + n[1] * v];
  // the body as a ring of sections along u, each a half ellipse (flattened top), from the snout (u = L/2) to the tail
  const secs = [-0.5, -0.38, -0.2, 0, 0.2, 0.36, 0.46, 0.5].map((f) => f * L);
  const prof = (u: number) => { const f = u / (L / 2); return f > 0 ? Math.sqrt(Math.max(0.04, 1 - Math.pow(f, 4))) : Math.max(0.18, 1 + f * 0.85); };
  const k = 8;
  for (let i = 0; i + 1 < secs.length; i++) {
    const ua = secs[i], ub = secs[i + 1], ra = prof(ua), rb = prof(ub);
    for (let j = 0; j < k; j++) {
      const a0 = (j / k) * Math.PI, a1 = ((j + 1) / k) * Math.PI;
      const pt = (u: number, r: number, a: number): [number, number, number] => { const q = P(u, Math.cos(a) * Wd / 2 * r); return [q[0], y0 - 0.3 + Math.sin(a) * H * r, q[1]]; };
      const A = pt(ua, ra, a0), B = pt(ub, rb, a0), Cc = pt(ub, rb, a1), D = pt(ua, ra, a1);
      const mid = P((ua + ub) / 2, 0);
      M.G.quad('concrete', A, B, Cc, D, [(A[0] + Cc[0]) / 2 - mid[0], (A[1] + Cc[1]) / 2 - y0, (A[2] + Cc[2]) / 2 - mid[1]]);
    }
  }
  // the tail fin and the dorsal fin
  const tl = P(-L / 2 - 3, 0), tb = P(-L / 2 + 1, 0);
  M.G.tri('concrete', [tb[0], y0 + 0.2, tb[1]], [tl[0], y0 + 4.2, tl[1]], [tl[0], y0 - 0.2, tl[1]]);
  M.G.tri('concrete', [tb[0], y0 + 0.2, tb[1]], [tl[0], y0 - 0.2, tl[1]], [tl[0], y0 + 4.2, tl[1]]);
  const d0 = P(-2, 0), d1 = P(-7, 0);
  M.G.tri('concrete', [d0[0], y0 + H - 0.4, d0[1]], [d1[0], y0 + H + 3.2, d1[1]], [d1[0], y0 + H - 0.9, d1[1]]);
  M.G.tri('concrete', [d0[0], y0 + H - 0.4, d0[1]], [d1[0], y0 + H - 0.9, d1[1]], [d1[0], y0 + H + 3.2, d1[1]]);
  // the open mouth (entrance) at the snout and the gills, slanted dark openings, on both flanks
  const m = P(L / 2 - 1.2, 0);
  M.G.box('black', m[0], y0 + 1.4, m[1], 2.6, 2.4, Wd * 0.55, yaw);
  for (const s of [-1, 1]) for (let g = 0; g < 4; g++) {
    const q = P(L * 0.22 - g * 2.2, s * (Wd / 2) * 0.93);
    M.G.box('black', q[0], y0 + 2.2, q[1], 0.7, 3.2, 0.3, yaw);
  }
  // the footbridge across the pond to the mouth
  const b0 = P(L / 2 + 9, 0), b1 = P(L / 2 - 0.5, 0);
  M.G.beam('stone', [b0[0], y0 + 0.4, b0[1]], [b1[0], y0 + 0.6, b1[1]], 2.4, 0.3);
  railAlong(M, [P(L / 2 + 9, 1.2), P(L / 2 - 0.5, 1.2)], { h: 1, lift: 0.6, step: 2.5 });
  railAlong(M, [P(L / 2 + 9, -1.2), P(L / 2 - 0.5, -1.2)], { h: 1, lift: 0.6, step: 2.5 });
  void yaw;
}

/**
 * The butterfly conservatory, shaped like a caterpillar on its mapped outline (60 x 26 x 6 m, white polycarbonate): a
 * chain of rounded vaults along the outline's long axis, a low wall, the netted garden and the entrance.
 */
function butterflyHouse(S: MedSite, N: Net, ring: V2[]) {
  const M = S.M;
  const es = ringEdges(ring, 1);
  // the long axis from the two farthest points of the outline
  let a = ring[0], b = ring[1], dm = 0;
  for (const p of ring) for (const q of ring) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > dm) { dm = d; a = p; b = q; } }
  const L = dm, t: V2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n: V2 = [-t[1], t[0]];
  let lo = Infinity, hi = -Infinity;
  for (const [x, z] of ring) { const y = M.g(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
  M.G.walls('cream', ring, lo - 1.2, hi + 0.8);
  void es;
  // segments: a vault every 7 m whose width is the outline's width there, 5.5 to 6.5 m high
  const seg = Math.max(5, Math.round(L / 7));
  for (let i = 0; i < seg; i++) {
    const u0 = (i / seg) * L + 0.4, u1 = ((i + 1) / seg) * L - 0.4, um = (u0 + u1) / 2;
    const pm: V2 = [a[0] + t[0] * um, a[1] + t[1] * um];
    // the outline's half width across at um
    let w0 = 0, w1 = 0;
    for (let v = 0.5; v < 30; v += 0.5) { if (inside([pm[0] + n[0] * v, pm[1] + n[1] * v], ring)) w1 = v; if (inside([pm[0] - n[0] * v, pm[1] - n[1] * v], ring)) w0 = v; }
    if (w0 + w1 < 3) continue;
    const vc = (w1 - w0) / 2, hw = (w0 + w1) / 2 - 0.3, H = 4.8 + 1.4 * Math.sin(((i + 0.5) / seg) * Math.PI);
    const k = 7;
    for (let j = 0; j < k; j++) {
      const a0 = (j / k) * Math.PI, a1 = ((j + 1) / k) * Math.PI;
      const pt = (u: number, ang: number): [number, number, number] => { const v = vc + Math.cos(ang) * hw; return [a[0] + t[0] * u + n[0] * v, hi + 0.8 + Math.sin(ang) * (H - 0.8), a[1] + t[1] * u + n[1] * v]; };
      M.G.quad('membrane', pt(u0, a0), pt(u1, a0), pt(u1, a1), pt(u0, a1), [n[0] * Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), n[1] * Math.cos((a0 + a1) / 2)]);
    }
    // the rib between segments and the end walls of the first and last
    for (const u of i === seg - 1 ? [u0, u1] : [u0]) for (let j = 0; j < k; j++) {
      const a0 = (j / k) * Math.PI, a1 = ((j + 1) / k) * Math.PI;
      const p0: V2 = [a[0] + t[0] * u + n[0] * (vc + Math.cos(a0) * hw), a[1] + t[1] * u + n[1] * (vc + Math.cos(a0) * hw)];
      const p1: V2 = [a[0] + t[0] * u + n[0] * (vc + Math.cos(a1) * hw), a[1] + t[1] * u + n[1] * (vc + Math.cos(a1) * hw)];
      rod(M, 'steel', [p0[0], hi + 0.8 + Math.sin(a0) * (H - 0.8), p0[1]], [p1[0], hi + 0.8 + Math.sin(a1) * (H - 0.8), p1[1]], 0.12);
    }
    if (i === 0 || i === seg - 1) {
      const u = i === 0 ? u0 : u1;
      const fan: V2 = [a[0] + t[0] * u + n[0] * vc, a[1] + t[1] * u + n[1] * vc];
      for (let j = 0; j < k; j++) {
        const a0 = (j / k) * Math.PI, a1 = ((j + 1) / k) * Math.PI;
        const q0: V2 = [fan[0] + n[0] * Math.cos(a0) * hw, fan[1] + n[1] * Math.cos(a0) * hw], q1: V2 = [fan[0] + n[0] * Math.cos(a1) * hw, fan[1] + n[1] * Math.cos(a1) * hw];
        N.tri([fan[0], hi + 0.8, fan[1]], [q0[0], hi + 0.8 + Math.sin(a0) * (H - 0.8), q0[1]], [q1[0], hi + 0.8 + Math.sin(a1) * (H - 0.8), q1[1]]);
      }
    }
  }
  // the caterpillar's head: a rounded dome at the end nearest the paths, two antennae
  const head: V2 = [b[0] - t[0] * 3, b[1] - t[1] * 3];
  M.G.add('paintGreen', new THREE.IcosahedronGeometry(3.2, 1).scale(1, 0.95, 1).translate(head[0], hi + 3.6, head[1]));
  for (const s of [-1, 1]) M.G.beam('black', [head[0] + n[0] * s * 1.2, hi + 6.2, head[1] + n[1] * s * 1.2], [head[0] + t[0] * 1.5 + n[0] * s * 2.2, hi + 8.6, head[1] + t[1] * 1.5 + n[1] * s * 2.2], 0.14, 0.14);
}

/** The wetland-bird aviary (Point Calimere and Vedanthangal birds), rebuilt in 2024 as an 18 m chain-link dome. */
function wetlandDome(S: MedSite, N: Net, ring: V2[]) {
  const M = S.M;
  const es = ringEdges(ring, 1).sort((a, b) => b.len - a.len), e = es[0];
  if (!e) return;
  const c = centreOf(ring), rot = Math.atan2(e.t[1], e.t[0]);
  let du = 0, dv = 0;
  for (const [x, z] of ring) { const dx = x - c[0], dz = z - c[1]; du = Math.max(du, Math.abs(dx * Math.cos(rot) + dz * Math.sin(rot))); dv = Math.max(dv, Math.abs(-dx * Math.sin(rot) + dz * Math.cos(rot))); }
  meshDome(M, N, c, du * 0.95, dv * 0.95, 18, { ribs: 18, rings: 6, wall: 3, masts: 1 }, rot);
  // the pond, wooden platforms and nesting trees inside (the birds' own trees are the tiles')
  const wy = pool(M, ellipseRing([c[0] + 4, c[1] + 2], du * 0.45, dv * 0.4, 12, rot), { rim: 'stone', lift: 0.15, island: 0.35, islandMat: 'grass' });
  for (const [dx, dz] of [[-12, 6], [-6, -9], [10, -6]]) {
    const p: V2 = [c[0] + dx, c[1] + dz], y = M.g(p[0], p[1]);
    M.G.box('bronze', p[0], y + 3.0, p[1], 4, 0.25, 3);
    for (const [ax, az] of [[-1.7, -1.2], [1.7, -1.2], [-1.7, 1.2], [1.7, 1.2]]) M.G.beam('bronze', [p[0] + ax, y, p[1] + az], [p[0] + ax, y + 3, p[1] + az], 0.15, 0.15);
  }
  const Fa = fauna(M);
  for (let k = 0; k < 6; k++) Fa.put(k % 2 ? 'stork' : 'pelican', c[0] + 4 + (M.rand() - 0.5) * du * 0.6, wy + (k % 2 ? 0.4 : -0.3), c[1] + 2 + (M.rand() - 0.5) * dv * 0.5, M.rand() * 6.3);
}

/** The reptile house (serpentarium): sandstone walls, a glass viewing front in a shaded veranda, a green roof. */
function reptileHouse(S: MedSite, ring: V2[], h: number) {
  const M = S.M;
  const r = zooHouse(M, ring, Math.max(4.2, h), { wall: 'sandstone', roof: 'tile', roofMat: 'roofGreen', lit: 0.6 });
  for (const e of ringEdges(ring, 4)) {
    M.wallQuad(warm('glassGreen'), e, 1, e.len - 1, r.y0 + 0.6, r.y0 + 2.4, 0.07);
    M.wallBox('roofGreen', e, 0, e.len, r.y0 + 2.7, r.y0 + 2.9, 1.6);
  }
}

/** The battery-vehicle waiting point: its mapped shed as an open shelter, the vehicles drawn up beside it. */
function bovPoint(S: MedSite, ring: V2[]) {
  const M = S.M;
  const es = ringEdges(ring, 1).sort((a, b) => b.len - a.len), e = es[0];
  if (!e) return;
  shelterStop(M, centreOf(ring), e.t, { L: e.len, W: Math.max(3, ringArea(ring) / e.len), h: 3.0, roof: 'roofGreen', lamp: true });
  for (let k = 0; k < 3; k++) { const p = at(e, e.len * (0.2 + k * 0.3), 4); bov(M, p[0], p[1], e.t[0], e.t[1]); }
}

/** A four-storey timber watch tower with a hipped roof, at the end of the lake walk. */
function watchTower(S: MedSite, p: V2, y: number) {
  const M = S.M, g = M.g(p[0], p[1]), top = Math.max(y, g) + 9;
  for (const [dx, dz] of [[-2, -2], [2, -2], [2, 2], [-2, 2]]) M.G.beam('bronze', [p[0] + dx, g - 0.5, p[1] + dz], [p[0] + dx * 0.8, top, p[1] + dz * 0.8], 0.25, 0.25);
  for (const yy of [g + 3, g + 6, top - 0.2]) M.G.box('bronze', p[0], yy, p[1], 4.4, 0.25, 4.4);
  railAlong(M, [[p[0] - 2, p[1] - 2], [p[0] + 2, p[1] - 2], [p[0] + 2, p[1] + 2], [p[0] - 2, p[1] + 2]], { closed: true, lift: top - g, h: 1, step: 2 });
  M.G.post('roofRed', p[0], p[1], top + 2.2, top + 3.8, 3.6, 0.2, 4);
  for (const [dx, dz] of [[-1.8, -1.8], [1.8, 1.8]]) M.G.beam('bronze', [p[0] + dx, top, p[1] + dz], [p[0] + dx, top + 2.2, p[1] + dz], 0.15, 0.15);
}

// ==================================================================================================== the entrance

/**
 * The 2012 entrance where the driveway from the GST Road crosses the outline: the 10.5 m portal of dark granite with the
 * Tamil name board in gold letters and a white cantilevered slab, the two 8.5 m truncated pyramids (WELCOME / ARIGNAR
 * ANNA ZOOLOGICAL PARK / VANDALUR - CHENNAI), the 2.7 m brick-and-granite frontage wall with relief panels along the GST
 * and Kelambakkam roads, and inside at the node of the driveway and the Link Road the plaza: the ticket counters under a
 * blue roof, the sculpted rock with its waterfall and the black granite Tamil board, lamps along the walk.
 */
function entrance(S: MedSite, N: Net, nearPath: (p: V2) => number, notes: string[]) {
  const { M, C, group } = S;
  void N; void nearPath;
  const drive = S.byId(ID.GST_DRIVE)?.line ?? S.byId(ID.DRIVE)?.line;
  const site = S.site;
  if (!drive || site.length < 3) { notes.push('The entrance driveway is not in the record: the gate is left out.'); return; }
  // where the driveway leaves the outline: the outline edge nearest its first point
  const d0 = drive[0];
  let best: Edge | null = null, bd = Infinity, bu = 0;
  for (const e of ringEdges(site, 5)) {
    const u = Math.max(0, Math.min(e.len, (d0[0] - e.a[0]) * e.t[0] + (d0[1] - e.a[1]) * e.t[1])), q = at(e, u), d = Math.hypot(q[0] - d0[0], q[1] - d0[1]);
    if (d < bd) { bd = d; best = e; bu = u; }
  }
  if (!best || bd > 40) { notes.push('The entrance driveway does not reach the outline: the gate is left out.'); return; }
  const e = best, out = e.n, t = e.t, gp = at(e, bu, -3);
  const Q = (u: number, v: number): V2 => [gp[0] + t[0] * u + out[0] * v, gp[1] + t[1] * u + out[1] * v];
  const g0 = M.g(gp[0], gp[1]);
  const GR: MKey = 'darkGranite@0.55', LG: MKey = 'granite@0.6';
  // ---------------------------------------------------------------- the portal
  for (const s of [-1, 1]) {
    const p = Q(s * 5.0, 0);
    M.G.box(GR, p[0], g0 + 5.25 - 0.5, p[1], 3.2, 11.5, 2.6, -Math.atan2(t[1], t[0]));
  }
  const top = Q(0, 0);
  M.G.box(GR, top[0], g0 + 8.1, top[1], 13.2, 4.6, 2.4, -Math.atan2(t[1], t[0]));
  M.G.box('white', Q(-1.5, 0.8)[0], g0 + 10.6, Q(-1.5, 0.8)[1], 12.0, 0.35, 4.6, -Math.atan2(t[1], t[0]));
  // the side wing sloping down from the portal (as in the 2022 photograph)
  const w0 = Q(6.6, 0), w1 = Q(12.5, 0);
  for (const s of [-1, 1]) {
    const o = 0.7 * s;
    M.G.quad(GR, [w0[0] + out[0] * o, g0 - 0.5, w0[1] + out[1] * o], [w1[0] + out[0] * o, g0 - 0.5, w1[1] + out[1] * o], [w1[0] + out[0] * o, g0 + 1.2, w1[1] + out[1] * o], [w0[0] + out[0] * o, g0 + 8.5, w0[1] + out[1] * o], [out[0] * s, 0, out[1] * s]);
  }
  M.G.quad(GR, [w0[0] + out[0] * 0.7, g0 + 8.5, w0[1] + out[1] * 0.7], [w1[0] + out[0] * 0.7, g0 + 1.2, w1[1] + out[1] * 0.7], [w1[0] - out[0] * 0.7, g0 + 1.2, w1[1] - out[1] * 0.7], [w0[0] - out[0] * 0.7, g0 + 8.5, w0[1] - out[1] * 0.7], [t[0], 1, t[1]]);
  // the light granite board with the Tamil name in gold, both faces
  for (const s of [1, -1]) {
    const nn: V2 = [out[0] * s, out[1] * s], b = Q(0, s * 1.22);
    M.G.box(LG, b[0], g0 + 8.0, b[1], 9.6, 3.6, 0.08, -Math.atan2(t[1], t[0]));
    signText(C, group, 'தமிழ் நாடு வனத்துறை', b, g0 + 9.15, nn, { h: 0.62, color: GOLD, maxW: 8.6, glow: 0.7, off: 0.06 });
    signText(C, group, NAME_TA, b, g0 + 8.1, nn, { h: 0.95, color: GOLD, maxW: 9.0, glow: 0.7, off: 0.06 });
    signText(C, group, 'வண்டலூர் சென்னை', b, g0 + 6.95, nn, { h: 0.62, color: GOLD, maxW: 8.6, glow: 0.7, off: 0.06 });
  }
  // the gate leaves (folded back) and lamps under the lintel
  for (const s of [-1, 1]) { const p = Q(s * 3.2, -0.6); M.G.box('darkSteel', p[0], g0 + 1.1, p[1], 2.6, 2.2, 0.1, -Math.atan2(t[1], t[0]) + s * 1.2); }
  for (const u of [-2.2, 2.2]) { const p = Q(u, 1.3); M.put(M.unit('box', 'lamp'), p[0], g0 + 5.7, p[1], 0, 0.6, 0.12, 0.6); }
  // ---------------------------------------------------------------- the two pyramids (8.5 m) on their plinths
  for (const s of [-1, 1]) {
    const p = Q(s * 17, -1.5), gy = M.g(p[0], p[1]);
    M.G.box('darkGranite', p[0], gy + 0.3, p[1], 6.4, 2.2, 6.4, -Math.atan2(t[1], t[0]));
    const pyr = new THREE.CylinderGeometry(1.6, 3.0, 5.4, 4, 1).rotateY(Math.PI / 4).scale(1.41, 1, 1.41);
    pyr.rotateY(-Math.atan2(t[1], t[0])).translate(p[0], gy + 1.4 + 2.7, p[1]);
    M.G.add(GR, pyr);
    M.G.box(GR, p[0], gy + 7.5, p[1], 3.0, 1.3, 3.0, -Math.atan2(t[1], t[0]));
    M.G.box(GR, p[0], gy + 8.5, p[1], 2.0, 0.8, 2.0, -Math.atan2(t[1], t[0]));
    // the names on the face towards the road and on the face towards the plaza
    for (const f of [1, -1]) {
      const nn: V2 = [out[0] * f, out[1] * f];
      signText(C, group, 'WELCOME', [p[0] + nn[0] * 1.55, p[1] + nn[1] * 1.55], gy + 7.5, nn, { h: 0.42, color: GOLD, maxW: 2.6, font: SANS, glow: 0.7 });
      signText(C, group, 'ARIGNAR ANNA ZOOLOGICAL PARK', [p[0] + nn[0] * 2.05, p[1] + nn[1] * 2.05], gy + 6.2, nn, { h: 0.3, color: GOLD, maxW: 3.5, font: SANS, glow: 0.7 });
      signText(C, group, 'VANDALUR - CHENNAI', [p[0] + nn[0] * 2.15, p[1] + nn[1] * 2.15], gy + 5.75, nn, { h: 0.24, color: GOLD, maxW: 2.6, font: SANS, glow: 0.7 });
    }
    // the maroon inauguration plaque on the plaza side of the left pyramid
    if (s < 0) { const q: V2 = [p[0] - out[0] * 4.2, p[1] - out[1] * 4.2]; M.G.box('paintMaroon', q[0], M.g(q[0], q[1]) + 0.9, q[1], 2.6, 1.6, 0.35, -Math.atan2(t[1], t[0])); }
    // floodlights on the plinth
    M.put(M.unit('box', 'floodlight'), p[0] + out[0] * 3.4, gy + 0.2, p[1] + out[1] * 3.4, 0, 0.4, 0.3, 0.4);
  }
  // ---------------------------------------------------------------- the frontage wall with relief panels, the lawns' railings
  const front: V2[] = [];
  const fe = ringEdges(site, 2);
  // walk the outline both ways from the gate for 125 m each
  const k0 = Math.max(0, fe.findIndex((x) => x.i === e.i));
  const walkWall = (dir: 1 | -1) => {
    let left = 125, i = k0, u = bu + dir * 9;
    const pts: V2[] = [at(fe[i], Math.max(0, Math.min(fe[i].len, u)), -0.3)];
    while (left > 0) {
      const ed = fe[i];
      const end = dir > 0 ? ed.len : 0, span = Math.abs(end - u), take = Math.min(span, left);
      u += dir * take; left -= take;
      pts.push(at(ed, u, -0.3));
      if (left <= 0) break;
      i = (i + dir + fe.length) % fe.length;
      u = dir > 0 ? 0 : fe[i].len;
    }
    return pts;
  };
  for (const dir of [1, -1] as (1 | -1)[]) {
    const pts = walkWall(dir);
    if (dir > 0) front.push(...pts);
    slabWall(M, resample(pts, 6), 2.7, 0.45, 'brick', 'darkGranite');
    // the relief panels on the road face, one every 5.8 m
    const L = lineLength(pts), panel = M.unit('proud', 'sandstone');
    for (let s0 = 3; s0 < L - 2; s0 += 5.8) {
      const { p, t: tt } = pointAlong(pts, s0), nn: V2 = [tt[1] * -dir, -tt[0] * -dir];
      // the panel goes on the face away from the site
      const o: V2 = inside([p[0] + nn[0] * 2, p[1] + nn[1] * 2], site) ? [-nn[0], -nn[1]] : nn;
      M.onWall(panel, p[0] + o[0] * 0.24, M.g(p[0], p[1]) + 0.7, p[1] + o[1] * 0.24, o, 1.6, 1.4, 0.1);
    }
  }
  void front;
  // street lamps along the frontage wall on both sides of the gate
  for (const s0 of [-1, 1]) for (let k = 1; k <= 5; k++) { const p = at(e, bu + s0 * (12 + k * 22), 2.5); if (inside(at(e, bu + s0 * (12 + k * 22), -3), site)) lampPost(M, p[0], p[1], 6); }
  // ---------------------------------------------------------------- the plaza at the node of the driveway and the Link Road
  const link = S.byId(ID.LINK)?.line;
  const node: V2 = link ? link[link.length - 1] : pointAlong(drive, 80).p;
  const along = dirTo(gp, node), side: V2 = [-along[1], along[0]];
  const R = (u: number, v: number): V2 => [node[0] + along[0] * u + side[0] * v, node[1] + along[1] * u + side[1] * v];
  // the ticket counters under a blue roof
  const tc = R(29, -3);
  ticketShed(S, tc, along);
  // the sculpted rock ridge with its waterfall, the pool at its foot and the black granite board
  const ridge: V2[] = [R(48, -14), R(54, -8), R(52, 0), R(58, 6), R(66, 8), R(70, 2)];
  // the sculpted rock: a grey ridge along the S, 5.5 to 7 m high, broken up by rock masses at its joints and foot
  for (let i = 0; i + 1 < ridge.length; i++) {
    const a = ridge[i], b = ridge[i + 1], h = 5.5 + 1.5 * Math.sin(((i + 0.5) / (ridge.length - 1)) * Math.PI);
    const ya = M.g(a[0], a[1]), yb = M.g(b[0], b[1]);
    M.G.beam('darkConcrete', [a[0], ya + h / 2 - 0.6, a[1]], [b[0], yb + h / 2 - 0.6, b[1]], 3.4, h + 1.2);
    rock(M, a[0], a[1], 2.6, h + 1.0, i * 1.3, 'concrete');
    rock(M, (a[0] + b[0]) / 2 - along[0] * 1.8, (a[1] + b[1]) / 2 - along[1] * 1.8, 1.7, 2.2, i * 0.7, 'darkConcrete');
  }
  rock(M, ridge[ridge.length - 1][0], ridge[ridge.length - 1][1], 2.4, 5.2, 2.1, 'concrete');
  // the waterfall down the face of the middle stretch into the pool at its foot, palms either side
  const wf: V2 = [(ridge[2][0] + ridge[3][0]) / 2, (ridge[2][1] + ridge[3][1]) / 2], wfy = M.g(wf[0], wf[1]);
  const fd = dirTo(ridge[2], ridge[3]), fn: V2 = [-along[0], -along[1]];
  M.G.quad('water@0.45', [wf[0] + fn[0] * 1.8 - fd[0] * 1.5, wfy + 0.4, wf[1] + fn[1] * 1.8 - fd[1] * 1.5], [wf[0] + fn[0] * 1.8 + fd[0] * 1.5, wfy + 0.4, wf[1] + fn[1] * 1.8 + fd[1] * 1.5],
    [wf[0] + fn[0] * 1.75 + fd[0] * 1.5, wfy + 6.4, wf[1] + fn[1] * 1.75 + fd[1] * 1.5], [wf[0] + fn[0] * 1.75 - fd[0] * 1.5, wfy + 6.4, wf[1] + fn[1] * 1.75 - fd[1] * 1.5], [fn[0], 0, fn[1]], true);
  pool(M, ellipseRing([wf[0] + fn[0] * 5, wf[1] + fn[1] * 5], 4.5, 2.6, 10, Math.atan2(fd[1], fd[0])), { rim: 'darkGranite', lift: 0.3 });
  for (const s0 of [-1, 1]) { const q: V2 = [wf[0] + fn[0] * 3.5 + fd[0] * s0 * 7, wf[1] + fn[1] * 3.5 + fd[1] * s0 * 7]; C.grove.palm(q[0], q[1], 9 + s0, 3.2); }
  const bp: V2 = [wf[0] + fn[0] * 10.5, wf[1] + fn[1] * 10.5];
  board(C, group, bp, fn, {
    w: 5.4, h: 1.3, d: 0.5, foot: 0.4, slab: 'black', plinth: 'darkGranite', glow: 0.6,
    lines: [
      { text: NAME_TA, h: 0.42, y: 0.85, color: GOLD },
      { text: 'வண்டலூர், சென்னை', h: 0.32, y: 0.35, color: GOLD },
    ],
  });
  // the round fountain in the lawn north of the walk and the parked coaches and cars south of it (from imagery)
  const fc = R(-43, -26);
  if (inside(fc, site)) {
    const wy = pool(M, ellipseRing(fc, 6.5, 6.5, 16, 0), { rim: 'offwhite', lift: 0.45 });
    M.G.post('offwhite', fc[0], fc[1], wy - 0.2, wy + 1.2, 1.4, 0.8, 10);
    M.G.post('offwhite', fc[0], fc[1], wy + 1.2, wy + 1.45, 2.4, 2.4, 10);
    M.G.post('water@0.35', fc[0], fc[1], wy + 1.45, wy + 4.2, 0.35, 0.08, 6);
  }
  for (let k = 0; k < 4; k++) {
    const p = R(-62 + k * 4.2, 30);
    if (inside(p, site)) M.fleet.add(k % 2 ? 'omni' : 'tnstc', p[0], M.g(p[0], p[1]), p[1], side[0], side[1]);
  }
  for (let k = 0; k < 12; k++) {
    const p = R(-40 + k * 2.8, 22 + (k % 3 === 0 ? 0 : 0.3));
    if (inside(p, site) && M.rand() < 0.75) M.fleet.car('car', p[0], M.g(p[0], p[1]), p[1], -side[0], -side[1], (['busWhite', 'steel', 'busRed', 'darkSteel', 'busWhite'] as MKey[])[k % 5]);
  }
  // lamps along the walk from the gate to the plaza and on to the battery-vehicle point
  for (let s0 = 6; s0 < lineLength(drive); s0 += 18) { const { p, t: tt } = pointAlong(drive, s0); lampPost(M, p[0] - tt[1] * 5, p[1] + tt[0] * 5, 4.5); }
  notes.push('The 2012 gate (10.5 m portal, two 8.5 m pyramids) stands where the mapped driveway from the GST Road meets the outline; the relief wall runs 125 m each way along the frontage; the ticket counters, the rock waterfall and its Tamil board are placed from Esri imagery relative to the mapped driveway and Link Road.');
}

/** The ticket counters: a long blue-roofed shed with a row of counter windows on the visitors' side. */
function ticketShed(S: MedSite, c: V2, along: V2) {
  const M = S.M, side: V2 = [-along[1], along[0]];
  const P = (u: number, v: number): V2 => [c[0] + along[0] * u + side[0] * v, c[1] + along[1] * u + side[1] * v];
  const ring: V2[] = [P(-9, -3), P(9, -3), P(9, 3), P(-9, 3)];
  const r = zooHouse(M, ring, 4.2, { wall: 'cream', roof: 'sheet', roofMat: 'roofBlue', lit: 0 });
  const e = ringEdges(ring, 1).reduce((b, x) => (x.n[0] * side[0] + x.n[1] * side[1] > b.n[0] * side[0] + b.n[1] * side[1] ? x : b));
  for (let k = 0; k < 8; k++) { const u = 1.2 + k * 2.1; M.wallQuad(warm('glass'), e, u, u + 1.3, r.y0 + 1.0, r.y0 + 2.1, 0.06); }
  M.wallBox('roofBlue', e, -0.5, e.len + 0.5, r.y0 + 2.8, r.y0 + 3.0, 2.2);
  M.wallQuad('sign', e, 2, e.len - 2, r.y0 + 2.35, r.y0 + 2.7, 0.08);
}

export type { LocalFeature };
