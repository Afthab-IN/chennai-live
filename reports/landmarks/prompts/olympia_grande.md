# Prompt 4 for ChatGPT or DeepSeek: Olympia Grande, Pallavaram (with satellite tracing)

Copy everything below the line into the chat. Then paste the answer back to Claude (or save it in the project folder).

---

You are helping build "Chennai, Live", a three.js 3D model of the Chennai Metropolitan Area. I need three things for ONE apartment complex: **Olympia Grande** (Olympia Group, Pallavaram, Chennai, Tamil Nadu, India; the apartment complex with two tall residential blocks, not a different Olympia project such as Olympia Tech Park). Find its exact locality and say it.

## Part A: facts (research, with sources)

Give a table with one row per fact and a source URL for each. If you are not sure, write "unsure" instead of guessing, and never invent a source.
0. Where it is: locality, nearest main road or landmark, and the approximate coordinates if you can find them.
1. Builder and exact project name.
2. Number of towers or blocks, and the floors of each tower (stilt/podium, then storeys). Total flats, land area in acres.
3. Overall height of the tallest tower in metres (published or computed).
4. Facade colours and materials (look at photos or renders; say if this is a guess).
5. Amenities: clubhouse, pools, courts, main gate and name board.
6. State in 2026: complete, partly built, or under construction, by phase.
7. TN RERA registration numbers if listed.
8. **What is inside the site boundary that is NOT apartment towers or blocks** (plots, villas, schools, shops, a separate phase or neighbouring project), and roughly how much of the site the towers and blocks take up. This decides how tightly I draw the site outline, so it matters. Also say whether the published floor counts differ between sources (for example 11 or 13 floors), and which source is the most recent.
Finish with two lines: what you are confident about, and what a person should double-check.

## Part C: trace the towers from satellite imagery (do this if you can view imagery or maps)

The map data for this complex is incomplete: it may have one small building outline where the real site has several large towers. If you can look at current satellite imagery (Google Maps, Bing, Esri or similar), do the following. If you cannot view imagery, say "I cannot view imagery" and skip this part. Do not invent coordinates.
1. List each tall residential tower or block you can identify on the roof-level view, in a fixed order (for example west to east), with a short label.
2. For each, give the **four corner points as longitude, latitude** to 6 decimals, in order around the outline (clockwise). Also give: the longer side in metres, the orientation of that side (degrees clockwise from north), and how sure you are (high / medium / low). Use the width of a nearby road or a known building as a scale check if you can.
3. Note anything that is not a residential tower inside the site boundary (clubhouse, podium, parking block, amenity building, school) with its approximate position.
4. State which imagery you used and its date. The coordinates only need to be good to a few metres; I will check them against my own imagery.

## Part B: a draft TypeScript model file

Write ONE file, `olympia_grande.ts`, in exactly the style of the example below. It only fills in a spec for a helper called `complex()`; the helper reads the buildings from map data, so you do NOT write any geometry.

Rules:
- Use only the colour names that appear in the example: cream, offwhite, white, terracotta, sand, darkGlass, gold@0.8, sign. You may add `@0.5` style shades but do not invent new names.
- `tower` is the style for tall footprints, `block` for mid-rise ones. Heights are in metres: `stilt` is the ground-floor height, `floor` the typical storey height.
- `towerMin` is the height in metres above which a footprint counts as a tower. `minFloors` and `maxFloors` clamp the floor count to what Part A found. `name` is the gate sign in plain capital letters, no logo.
- Start the file with a comment header like the example: what is mapped, what the heights are based on (with the Part A sources), the state in 2026, and what is a guess (colours, facades).
- Only the apartment towers and blocks are drawn. Do not try to describe plots, villas or open land.
- Do not use `arch`, `frontGate` or other options unless Part A shows a reason.

### Example (Prestige Courtyards)

```ts
import type { Landmark } from '../../data/types';
import type { Kit, LandmarkBuild } from '../kit';
import { complex } from './_builders';

export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2111,
    tower: { wall: 'cream', trim: 'offwhite', balc: 'terracotta', stilt: 3.4, floor: 3.1, every: 3, crown: 'terracotta', frame: null },
    block: { wall: 'cream', trim: 'offwhite', balc: 'terracotta', recess: 'sand', stilt: 3.4, floor: 3.1, bay: 3.6, every: 3, crown: 'terracotta', share: 0.3 },
    towerMin: 99, blockMin: 9, maxBlock: 14.5,
    name: 'PRESTIGE COURTYARDS', letters: 'gold@0.8', wall: 'cream', trees: 60, spacing: 14, palms: 0.25,
    note: 'Prestige Courtyards: the B+G+3 blocks on their satellite footprints (OSM maps none) to the published four storeys. Colours (a guess), facades, gates and planting are illustrated.',
  });
}
```

### A taller example (Prestige Bella Vista), for towers

```ts
export function build(lm: Landmark, kit: Kit): LandmarkBuild {
  return complex(kit, lm, {
    seed: 2108,
    tower: {
      wall: 'cream', trim: 'white', balc: 'terracotta', recess: 'darkGlass', stilt: 4.0, floor: 3.0, bay: 4.6, share: 0.18,
      every: 4, accents: ['terracotta'], accentW: 1.6, accentStep: 32, crown: 'terracotta', frame: null, liftEvery: 26, simplify: 2.4,
    },
    towerMin: 30, minFloors: 9, maxFloors: 17,
    name: 'PRESTIGE BELLA VISTA', letters: 'gold@0.8', wall: 'cream', trees: 60, spacing: 16, palms: 0.2,
    note: 'Prestige Bella Vista: towers at the floors their 2.5D heights allow (capped at the listed 17). Colours (a guess), facades, gates and planting are illustrated.',
  });
}
```

## What to send back
1. The Part A table with sources.
2. The Part C table of tower corner coordinates (or the statement that you cannot view imagery).
3. The full `olympia_grande.ts` file in one code block.
4. A short list of guesses.
