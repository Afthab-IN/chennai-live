import * as THREE from 'three';
import { CameraRig, type View } from './scene/camera';
import { Sun } from './scene/sun';
import { seaShared, shared, ribbonUniforms } from './world/materials';
import { buildOutline } from './world/outline';
import { shared3 } from './tiles/tile';
import { TileStore, type CityIndex } from './tiles/store';
import { buildLabels, type LabelData } from './ui/labels';
import { Lens } from './post/lens';
import { copy, type Counts } from './ui/copy';
import { backdrop } from './sky/background';
import { lightAt } from './sky/lighting';
import { lightPanel, type TimeState } from './ui/lightPanel';
import { LandmarkManager } from './landmarks';
import { Traffic } from './sim/traffic';
import { Beach } from './sim/beach';
import { Tolls } from './sim/tolls';
import { declutter } from './ui/declutter';
import { createSearch } from './ui/search';
import { Trains } from './sim/trains';

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const params = new URLSearchParams(location.search);
const lite = params.get('q') === 'lite' || (params.get('q') !== 'high' && (matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 700));
const stage = $('#stage');
const statusEl = $('#status');
const loadingText = $('#loading-text');
const bar = $('#loading-bar');

function progress(f: number, text?: string) {
  bar.parentElement?.classList.remove('wait');
  bar.style.width = `${Math.round(4 + f * 96)}%`;
  if (text) loadingText.textContent = text;
}

async function main() {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch {
    throw new Error('This model needs WebGL 2, which this browser or device does not offer.');
  }
  const dpr = Number(params.get('dpr')) || Math.min(devicePixelRatio, lite ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label', 'Chennai in three dimensions. Drag to move, scroll or pinch to zoom.');
  stage.prepend(renderer.domElement);

  const base = new URL('data/', document.baseURI);
  const res = await fetch(new URL('index.json', base), { cache: 'no-cache' });
  if (!res.ok) throw new Error('index.json could not be loaded');
  const index = (await res.json()) as CityIndex;
  const c = index.counts;
  const hs = c.heights, total = Object.values(hs).reduce((a, b) => a + b, 0) - (hs.estimated_default ?? 0);
  const pct = (k: string) => Math.round((100 * (hs[k] ?? 0)) / Math.max(1, total));
  const counts: Counts = {
    buildings: c.buildings,
    heightsGooglePct: pct('google'), heightsOsmPct: pct('osm_height') + pct('osm_levels'), heightsEstimatedPct: pct('estimated'),
    treesMapped: c.trees_mapped, treesIllustrated: c.trees_illustrated,
    lampsMapped: c.lamps_mapped, lampsIllustrated: c.lamps_illustrated,
  };
  progress(0.08, copy.raising(counts));

  const scene = new THREE.Scene();
  const sky = backdrop();
  scene.add(sky.mesh);
  const world = new THREE.Group();
  scene.add(world);
  const workers = lite ? 2 : Math.max(2, Math.min(4, (navigator.hardwareConcurrency || 4) - 2));
  const budgetMB = Number(params.get('budget')) || (lite ? 160 : 340);
  shared.uLite.value = lite ? 1 : 0;
  const store = new TileStore(index, base, { lite, budget: budgetMB * 1e6, workers });
  world.add(store.world);
  // illustrated traffic on the main-road network (data/net), phase 4
  const traffic = new Traffic(base, { lite }, (x, z) => store.groundAt(x, z));
  world.add(traffic.group);
  // illustrated beach life: people by the hour, stalls, fishing boats (data/beach.json), phase 4
  const beach = new Beach(base, { lite });
  world.add(beach.group);
  world.add(new Tolls(base).group);
  // illustrated trains on every suburban, MRTS, Metro and long-distance line (data/trains.json), phase 4; typical
  // frequencies, not timetables (phase 8 swaps in the real ones). Updated in the frame loop and toggled with Traffic.
  const trains = new Trains(base, { lite });
  world.add(trains.group);
  const outline = buildOutline(index.outline);
  world.add(outline.mesh);
  shared3();

  const sun = new Sun(scene, lite ? 2048 : 4096);
  const moon = new THREE.DirectionalLight(0x9fb4d9, 0);
  moon.position.set(0.55, 0.62, 0.56).multiplyScalar(1000);
  scene.add(moon);

  const [bx0, bz0, bx1, bz1] = index.bounds;
  const rig = new CameraRig(renderer.domElement, index.bounds);
  const lens = new Lens(lite ? 0 : 4);
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    rig.resize(w, h);
    lens.setSize(w, h, renderer.getPixelRatio());
  };
  new ResizeObserver(resize).observe(stage);
  resize();
  // the whole metropolitan area, north up: the iso tilt shortens north-south by sin(35.26 deg)
  // the panels cover the bottom of the screen, so the map sits a little high
  const fit = (aspect: number) => Math.max(((bz1 - bz0) * 0.58 + 6000) * 1.24, ((bx1 - bx0) * 1.08) / Math.max(1, aspect));
  const whole: View = { x: (bx0 + bx1) / 2, z: (bz0 + bz1) / 2 + 7000, span: fit(rig.aspect), azimuth: 0 };
  const portrait: View = { ...whole, span: (bx1 - bx0) * 1.08 };
  const start = params.get('at');
  const startView = start ? viewFromParam(start, index) : null;
  rig.set(startView ?? (rig.aspect < 0.8 ? portrait : whole));

  // the coarsest tiles first (the whole region), then whatever the camera needs
  await store.preload((f) => progress(0.15 + f * 0.55, copy.raising(counts)));
  progress(0.75, 'Filling the sea…');

  // place search (phase 5): landmarks now, places and stations when labels.json arrives
  const search = createSearch($('#views nav'), index.landmarks, (v) => rig.flyTo(v, 2.0));
  // labels and landmarks arrive after the map is on screen
  let labels: ReturnType<typeof buildLabels> | null = null;
  if (!params.has('nolabels')) fetch(new URL('labels.json', base)).then((r) => (r.ok ? r.json() : null)).then((d: LabelData | null) => {
    if (!d) return;
    labels = buildLabels($('#labels'), d, index.landmarks);
    search.setLabels(d);
    // models built before the labels arrived
    for (const b of landmarks?.built ?? []) labels.liftSub(b.lm.key, (x, z) => LandmarkManager.topAt(b.object, x, z));
  });
  // hand-modelled landmarks load one by one as the camera comes near them
  const landmarks = params.has('nolm') ? null
    : new LandmarkManager(index.landmarks.filter((l) => !params.get('only') || l.key === params.get('only')), world, base,
      { ...(lite ? { keep: 14, unloadAfter: 20 } : {}), far: !params.has('nofar') });
  if (landmarks) landmarks.onBuilt = (lm, holder) => labels?.liftSub(lm.key, (x, z) => LandmarkManager.topAt(holder, x, z));

  // layer toggles
  $('#layers').hidden = false;
  const legend = document.createElement('p');
  legend.id = 'legend';
  legend.hidden = true;
  const L = copy.sourcesLegend;
  legend.innerHTML = [['#b32929', L.osmHeight], ['#dc6b38', L.osmLevels], ['#3d75bd', L.google], ['#a8a196', L.estimated], ['#1fbfb8', L.traced],
    ['#f2d14b', L.treeMapped], ['#9aa39a', L.treeIllustrated]].map(([dot, t]) => `<span class="chip" style="--dot:${dot}">${t}</span>`).join('')
    + `<span class="chip quiet">${L.illustrated}</span>` + `<span class="chip quiet">${L.landCover}</span>`
    + `<span class="chip quiet">${L.traffic}</span>` + `<span class="chip quiet">${L.beach}</span>` + `<span class="chip quiet">${L.facades}</span>`
    + `<span class="chip quiet">${L.trains}</span>`;
  legend.title = copy.sourcesTitle;
  $('#credit p').innerHTML = copy.credits(counts);
  const small = document.createElement('p');
  small.className = 'small-credit';
  small.innerHTML = copy.creditsShort();
  $('#views').append(legend);
  const toggles: Record<string, (on: boolean) => void> = {
    labels: (on) => labels?.setVisible(on),
    sources: (on) => { shared.uSources.value = on ? 1 : 0; store.setSources(on); legend.hidden = !on; },
    lens: (on) => { lens.enabled = on; },
    traffic: (on) => { traffic.enabled = on; trains.enabled = on; },
  };
  document.querySelectorAll<HTMLButtonElement>('[data-toggle]').forEach((b) => {
    if (!toggles[b.dataset.toggle!]) { b.hidden = true; return; }
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      toggles[b.dataset.toggle!](on);
    });
  });

  // time of day and season: Chennai, IST; URL ?t=hour&m=month
  const now = new Date(Date.now() + (5.5 * 60 + new Date().getTimezoneOffset()) * 60000);
  const time: TimeState = {
    hour: Number(params.get('t') ?? 15.5),
    month: Number(params.get('m') ?? now.getMonth() + (now.getDate() - 1) / 30.5),
  };
  let light = lightAt(time.month, time.hour);
  const s3 = shared3();
  const applyTime = () => {
    light = lightAt(time.month, time.hour);
    sun.dir.copy(light.sunDir);
    sun.light.color.copy(light.sunColor);
    sun.light.intensity = light.sunIntensity;
    renderer.shadowMap.autoUpdate = light.sunIntensity > 0.05;
    sun.fill.color.copy(light.sky);
    sun.fill.groundColor.copy(light.ground);
    sun.fill.intensity = light.hemi;
    moon.color.copy(light.moonColor);
    moon.intensity = light.moon;
    sky.mat.uniforms.uTop.value.copy(light.zenith);
    sky.mat.uniforms.uBottom.value.copy(light.horizon);
    renderer.toneMappingExposure = 1.05 * light.exposure;
    shared.uNight.value = light.night;
    shared.uLit.value = light.lit;
    const daylit = light.sunIntensity > 0.05;
    seaShared.uSunDir.value.copy(daylit ? light.sunDir : light.moonDir);
    seaShared.uSunColor.value.copy(daylit ? light.sunColor : light.moonColor).multiplyScalar(daylit ? 1 : 0.5);
    seaShared.uAmbient.value.copy(light.sky).multiplyScalar(light.hemi * 0.8);
    s3.headMat.emissiveIntensity = light.night * 2.2;
    s3.poolMat.uniforms.uNight.value = light.night;
    panel.show(light);
  };
  const panel = lightPanel($('#light'), time, applyTime);
  $('#more').append(small);

  // camera shortcuts: the whole city, then places across it
  const places = $('#places');
  const addPlace = (label: string, go: () => void) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.addEventListener('click', go);
    places.append(b);
  };
  addPlace('Whole city', () => rig.flyTo(rig.aspect < 0.8 ? portrait : whole, 2.2));
  const lmAt = (key: string) => index.landmarks.find((l) => l.key === key);
  const SHORTCUTS: [string, string, number][] = [
    ['Marina', 'chepauk_stadium', 2600], ['Central', 'chennai_central', 1400], ['Mylapore', 'kapaleeshwarar_temple', 1500],
    ['Airport', 'chennai_airport', 6000], ['Mamallapuram', 'shore_temple', 2200], ['Kancheepuram', 'ekambareswarar_temple', 3000],
  ];
  for (const [label, key, span] of SHORTCUTS) {
    const lm = lmAt(key);
    if (!lm) continue;
    addPlace(label, () => rig.flyTo({ x: lm.x, y: lm.ground ?? 5, z: lm.z, span: span * (rig.aspect < 0.8 ? 0.7 : 1) }, 2.0));
  }

  declutter();
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement) return;
    const k = e.key.toLowerCase();
    if (k === 'q') rig.rotateBy(Math.PI / 2);
    if (k === 'e') rig.rotateBy(-Math.PI / 2);
    if (k === 'h') document.body.classList.toggle('bare');
    if (k === 'n') { time.hour = light.night > 0.5 ? 15.5 : panel.quick('night'); applyTime(); }
  });

  // shadow fit: where the screen corners meet the ground, at most 7 km out
  const ndc = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]];
  const fwd = new THREE.Vector3(), p = new THREE.Vector3(), ray = new THREE.Vector3();
  const shadowPoints = () => {
    const pts: THREE.Vector3[] = [];
    const cam = rig.cam;
    cam.getWorldDirection(fwd);
    const persp = rig.mode === 'orbit';
    const maxD = THREE.MathUtils.clamp(cam.position.distanceTo(rig.target) * 2.6, 200, 7000);
    const t = rig.target;
    for (const [x, y] of ndc) {
      let g: THREE.Vector3;
      if (persp) {
        ray.set(x, y, 0.5).unproject(cam).sub(cam.position).normalize();
        const tt = ray.y < -0.01 ? (5 - cam.position.y) / ray.y : maxD;
        g = cam.position.clone().addScaledVector(ray, Math.min(tt, maxD));
        g.y = 5;
      } else {
        p.set(x, y, -1).unproject(cam);
        g = p.clone().addScaledVector(fwd, (5 - p.y) / fwd.y);
      }
      const dx = g.x - t.x, dz = g.z - t.z, d = Math.hypot(dx, dz);
      if (d > 7000) { g.x = t.x + (dx / d) * 7000; g.z = t.z + (dz / d) * 7000; }
      pts.push(g, g.clone().setY(140));
    }
    return pts;
  };

  // view modes
  const hint = $('#hint');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const hints = {
    iso: coarse ? 'Drag to move · Pinch to zoom · Twist to turn' : 'Drag to move · Right-drag to turn · Scroll to zoom',
    orbit: coarse ? 'Drag to orbit · Pinch to zoom · Two fingers to move' : 'Drag to orbit · Right-drag to move · Scroll to zoom',
  };
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) => {
    b.hidden = false;
    b.addEventListener('click', () => {
      rig.setMode(b.dataset.mode as 'iso' | 'orbit');
      document.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String((x as HTMLElement).dataset.mode === rig.mode)));
      hint.textContent = hints[rig.mode];
      seaShared.uPersp.value = rig.mode === 'orbit' ? 1 : 0;
    });
  });
  hint.textContent = hints.iso;
  if (params.get('mode') === 'orbit') document.querySelector<HTMLButtonElement>('[data-mode=orbit]')?.click();

  let frames = 0, last = performance.now(), fpsT = last, fpsN = 0, slow = 0, fast = 0, lastDrop = 0, readyAt = 0;
  (window as any).__dbgTiles = params.has('dbg');
  const loop = (now: number) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    shared.uTime.value += dt;
    rig.update(dt);
    const cam = rig.cam;
    cam.updateMatrixWorld();
    const mpp = rig.metresPerPixel();
    const h = stage.clientHeight;
    store.update(cam, h, mpp);
    if (rig.mode === 'iso') { ribbonUniforms.uPx.value = mpp; ribbonUniforms.uPxPerM.value = 0; }
    else { ribbonUniforms.uPx.value = 0; ribbonUniforms.uPxPerM.value = (2 * Math.tan(THREE.MathUtils.degToRad((cam as THREE.PerspectiveCamera).fov / 2))) / h; }
    // metres per pixel at a world point: uniform for the iso camera, by distance for the orbit camera
    const pxPerM = ribbonUniforms.uPxPerM.value;
    const mppAtPoint = (p: THREE.Vector3) => (rig.mode === 'iso' ? mpp : Math.max(1e-3, cam.position.distanceTo(p) * pxPerM));
    // detail by zoom: trunks, lamp posts and tanks only up close; shadows only below the far levels
    const near = mpp < 7;
    store.forDrawn((t, level) => {
      for (const tr of t.trees) { if (tr.trunk) tr.trunk.visible = mpp < 1.1; tr.crown.castShadow = near && !lite && mpp < 2.5; }
      if (t.lamps) {
        t.lamps.posts.visible = mpp < 1.4;
        t.lamps.heads.visible = mpp < 1.4 || light.night > 0.05 || shared.uSources.value > 0.5;
        t.lamps.pools.visible = light.night > 0.02 && mpp < 6;
      }
      if (t.tanks) t.tanks.visible = mpp < 0.9;
      // boxes under about a pixel tall cast shadows nobody can see; skip them in the shadow pass
      for (const o of t.group.children) {
        if (o.name === 'buildings') o.castShadow = near;
        else if (o.name === 'boxes') o.castShadow = mpp < 3.5;
        // beyond about 3.5 m a pixel a shadow is a smudge: skip receiving it (a few fps in dense mid views)
        o.receiveShadow = mpp < 3.5;
      }
      void level;
    });
    outline.update(mpp);
    landmarks?.update(cam, mppAtPoint, shared.uTime.value, shared.uNight.value);
    traffic.update(dt, rig.target, mpp, time.hour, light.night);
    beach.update(rig.target, mpp, time.hour, light.night, shared.uTime.value);
    trains.update(dt, rig.target, mpp, time.hour, light.night);
    cam.getWorldDirection(seaShared.uViewDir.value).negate();
    seaShared.uCamPos.value.copy(cam.position);
    if (renderer.shadowMap.autoUpdate && near) sun.fit(shadowPoints());
    lens.render(renderer, scene, cam);
    labels?.update(cam, stage.clientWidth, stage.clientHeight, mpp);
    fpsN++;
    if (now - fpsT > 2000) {
      const fps = (fpsN * 1000) / (now - fpsT);
      (window as any).__fps = fps;
      fpsT = now; fpsN = 0;
      // adaptive resolution: dense views are fill-rate bound, so trade pixels for frames and win them back when there is room
      slow = fps < 40 && !document.hidden ? slow + 1 : 0;
      fast = fps > 57 && !document.hidden ? fast + 1 : 0;
      if (slow >= 2 && renderer.getPixelRatio() > 0.75) {
        slow = 0; fast = 0; lastDrop = now;
        renderer.setPixelRatio(Math.max(0.75, renderer.getPixelRatio() - 0.25));
        resize();
      } else if (fast >= 4 && renderer.getPixelRatio() < dpr && now - lastDrop > 30000) {
        fast = 0;
        renderer.setPixelRatio(Math.min(dpr, renderer.getPixelRatio() + 0.25));
        resize();
      }
    }
    frames++;
    // ready once the first view has streamed in (or after a few seconds regardless)
    if (!readyAt && (store.stats.loading === 0 || frames > 600)) {
      readyAt = now;
      statusEl.textContent = copy.status(counts);
      document.body.classList.add('ready');
      (window as any).__ready = true;
    }
  };
  applyTime();
  renderer.setAnimationLoop(loop);

  (window as any).__app = { renderer, scene, rig, sun, index, store, lite, time, applyTime, outline, landmarks, traffic, trains, get labels() { return labels; }, get light() { return light; } };
}

/** ?at=lon,lat,span (metres) to open on a place */
function viewFromParam(v: string, index: CityIndex): View | null {
  const lm = index.landmarks.find((l) => l.key === v);
  if (lm) return { x: lm.x, y: lm.ground ?? 5, z: lm.z, span: lm.span ?? 1200 };
  const [x, z, span] = v.split(',').map(Number);
  if ([x, z].some((n) => !Number.isFinite(n))) return null;
  return { x, z, span: Number.isFinite(span) ? span : 1500 };
}

main().catch((err: Error) => {
  console.error(err);
  const msg = /WebGL|device/.test(err.message) ? err.message : 'The model could not load. Please refresh to try again.';
  loadingText.textContent = msg;
  statusEl.textContent = msg;
  (window as any).__ready = true;
});
