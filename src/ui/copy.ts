// On-screen copy. Strings only: the numbers come from public/data/index.json at runtime.
// House style: short and plain, no em dashes or double hyphens.

export interface Counts {
  buildings: number;
  heightsGooglePct: number; heightsOsmPct: number; heightsEstimatedPct: number;
  treesMapped: number; treesIllustrated: number;
  lampsMapped: number; lampsIllustrated: number;
}

const n = (v: number) => v.toLocaleString('en-IN');
const OSM = '<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>';

export const copy = {
  /** loading screen line while the data downloads */
  loading: 'Raising Chennai…',
  /** loading screen line while the geometry is built */
  raising: (c: Counts) => `Raising ${n(c.buildings)} buildings across the metropolitan area…`,
  /** status line under the title once ready */
  status: (c: Counts) =>
    `${n(c.buildings)} buildings · 6,078 km² from Pulicat to Mamallapuram and Kancheepuram · zoom in for streets, trees and lamps`,
  /** full credits panel (wide screens) */
  credits: (c: Counts) =>
    `${OSM} · Overture Maps (Google Open Buildings, Microsoft) · Google Open Buildings 2.5D heights · Mapzen terrain · `
    + `ESA WorldCover 2021 (modified Copernicus Sentinel data) · three.js. `
    + `Mapped: footprints, roads, rail, coastline, water, parks, ${n(c.treesMapped)} trees and ${n(c.lampsMapped)} street lamps. `
    + `Land cover where OSM maps none is estimated from ESA WorldCover. `
    + `Heights: ${c.heightsGooglePct}% Google 2.5D, ${c.heightsOsmPct}% OSM, ${c.heightsEstimatedPct}% estimated. `
    + `Illustrated: landmark models, facades, rooftop tanks, waves, ${n(c.treesIllustrated)} extra trees and ${n(c.lampsIllustrated)} extra lamps. `
    + `Far away, buildings are drawn as boxes and then as city blocks; zoom in for every footprint.`,
  /** compact credits shown inside the light panel on narrow screens */
  creditsShort: () =>
    `${OSM} · Overture Maps · Google Open Buildings 2.5D heights · Mapzen terrain · ESA WorldCover 2021 · three.js. `
    + `Trees and lamps beyond the mapped ones are illustrated; land cover where OSM maps none is estimated.`,
  /** legend shown with the Sources toggle */
  sourcesTitle: 'Where the data comes from',
  sourcesLegend: {
    osmHeight: 'OSM height', osmLevels: 'OSM levels', google: 'Google 2.5D', estimated: 'estimated',
    traced: 'traced from the height raster',
    treeMapped: 'mapped tree', treeIllustrated: 'illustrated tree',
    illustrated: 'facades and extra trees: illustrated',
    landCover: 'Land cover: estimated from ESA WorldCover 2021',
    traffic: 'Traffic: illustrated, on mapped roads; untagged lanes and signal timings estimated',
    beach: 'Beach life and fishing boats: illustrated',
    trains: 'Trains: illustrated (typical frequencies, not timetables)',
    facades: 'Building colours and facades by type: stylised (type from OSM tags, otherwise estimated from size and land use)',
  },
  /** tooltip on the Traffic toggle */
  trafficNote: 'Vehicles and trains are illustrated, not live data.',
};
