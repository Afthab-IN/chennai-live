export type ArrayType = 'i8' | 'u8' | 'i16' | 'u16' | 'i32' | 'u32' | 'f32';
export interface ArrayInfo { type: ArrayType; offset: number; length: number }
export type Typed = Int8Array | Uint8Array | Int16Array | Uint16Array | Int32Array | Uint32Array | Float32Array;

export interface GridInfo { x0: number; z0: number; step: number; cols: number; rows: number; scale?: number }

export interface Landmark {
  key: string; title: string; name: string; name_ta: string; osm: string;
  model: boolean; camera: boolean; x: number; z: number; ground: number;
  angle?: number; length?: number; width?: number; area?: number; ring?: number[]; line?: number[];
  height?: string; building_levels?: string; span?: number; replaces?: number;
  /** world unit vector (x east, z south) towards the landmark's main road */
  front?: [number, number];
  /** mapped fort walls (world x, z pairs) */
  walls?: { name: string; pts: number[] }[];
  /** every footprint part (world x, z rings) for multi-part landmarks */
  parts?: number[][];
  /** courtyards inside the main footprint (world x, z rings) */
  holes?: number[][];
  /** mapped parts of the site the model is built from (gopurams, tanks, terminals, cranes...) */
  features?: Feature[];
  /** named monuments, caves and statues inside the site, labelled up close */
  sub?: { n: string; x: number; z: number; y: number }[];
  /** where the features and grid live when they are not inline (data/lm/<key>.json), and how far the parts reach */
  detail?: string;
  reach?: number;
  /** terrain heights (m) on a regular world grid over the site, for models on slopes (see Kit.groundAt) */
  grid?: { x0: number; z0: number; step: number; nx: number; nz: number; h: number[] };
}

/** One mapped feature at a landmark site. Geometry is in world metres (x east, z south). */
export interface Feature {
  /** OSM id, e.g. "w368571848" */
  id: string;
  /** kind: building, water, wall, pier, breakwater, crane, steps, platform, roof, terminal, hangar,
   *  tower, jet_bridge, bridge, tank, statue, shrine, monument, park, area, point, line */
  k: string;
  n?: string;
  /** mapped height in metres, or levels, when OSM has them */
  h?: number;
  lv?: number;
  /** height from the building table (OSM, Google 2.5D or estimated), for buildings */
  bh?: number;
  /** footprint ring, line or point */
  r?: number[];
  /** courtyards inside the ring (world x, z rings) */
  hl?: number[][];
  l?: number[];
  p?: [number, number];
  /** ground height (terrain) at the feature, and per line vertex where the site asks for it */
  y?: number;
  ly?: number[];
  /** a few useful OSM tags */
  t?: Record<string, string>;
}

export interface Stop { name: string; name_ta: string; s: number }
export interface Train { key: string; name: string; length: number; stops: Stop[] }

export interface LabelPoint { n: string; ta: string; x: number; z: number; a?: number; k?: string; len?: number; sea?: boolean }

export interface SceneMeta {
  title: string;
  bbox: { south: number; west: number; north: number; east: number };
  origin: [number, number];
  frame_m: [number, number, number, number];
  quant: number;
  chunk: number;
  chunks: [number, number];
  counts: {
    buildings: number; buildings_by_footprint: Record<string, number>; heights: Record<string, number>;
    trees_mapped: number; trees_illustrated: number; lamps_mapped: number; lamps_illustrated: number;
    road_km: number; rail_km: number; traffic_paths: number; landmarks: number;
  };
  cover_classes: string[]; road_classes: string[]; building_classes: string[];
  height_sources: string[]; footprint_sources: string[]; tree_kinds: string[]; traffic_names: string[];
  sources: string[]; mapped: string; illustrated: string;
  terrain: GridInfo; coast: GridInfo & { scale: number };
}

export interface SceneData {
  version: number; built: string; meta: SceneMeta; landmarks: Landmark[]; trains: Train[];
  labels: { places: LabelPoint[]; stations: LabelPoint[]; roads: LabelPoint[]; parks: LabelPoint[]; water: LabelPoint[] };
  packs: { world: { file: string; bytes: number; raw: number; arrays: Record<string, ArrayInfo> } };
}
