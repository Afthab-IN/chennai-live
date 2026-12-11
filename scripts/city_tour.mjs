// Fly one browser session through a list of views and record performance at each stop
// (needs `npm run dev` on port 5313). Writes reports/performance.json and prints a table.
//
//   node scripts/city_tour.mjs [--w=1440] [--h=900] [--q=lite] [--shots]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const PW = process.env.PLAYWRIGHT_CORE || '/Users/afthab/claude/afthab-edit/engine/node_modules/playwright-core/index.mjs';
const { chromium } = await import(PW);
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const port = process.env.PORT || 5313;
const qs = new URLSearchParams();
if (opt.q) qs.set('q', opt.q);
if (opt.budget) qs.set('budget', opt.budget);
const q = qs.toString() ? `?${qs}` : '';
// name, landmark key or [x, z], span in metres (screen height), orbit?
const STOPS = [
  ['Whole city', null, 0],
  ['City, 25 km', [-6000, 2000], 16000],
  ['T. Nagar, 6 km', [-4500, 4500], 3800],
  ['Chepauk, close', 'chepauk_stadium', 430],
  ['Mylapore, close', 'kapaleeshwarar_temple', 900],
  ['Fort, orbit', 'fort_st_george', 1100, true],
  ['Airport', 'chennai_airport', 6000],
  ['Mamallapuram', 'shore_temple', 1500],
  ['Kancheepuram', 'ekambareswarar_temple', 2500],
  ['Whole city again', null, 0],
];
mkdirSync(resolve('reports/_tmp'), { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const out = [];
try {
  const page = await browser.newPage({ viewport: { width: Number(opt.w ?? 1440), height: Number(opt.h ?? 900) }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const t0 = Date.now();
  await page.goto(`http://[::1]:${port}/${q}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const firstReady = (Date.now() - t0) / 1000;
  for (const [name, at, span, orbit] of STOPS) {
    const start = Date.now();
    await page.evaluate(([at, span, orbit]) => {
      const a = window.__app;
      const want = orbit ? 'orbit' : 'iso';
      if (a.rig.mode !== want) document.querySelector(`[data-mode=${want}]`).click();
      if (!at) { document.querySelector('#places button').click(); return; }
      const lm = typeof at === 'string' ? a.index.landmarks.find((l) => l.key === at) : { x: at[0], z: at[1] };
      a.rig.set({ x: lm.x, z: lm.z, span });
    }, [at, span, orbit ?? false]);
    // stream in: wait until nothing is loading for a moment (max 25 s)
    let settled = 0;
    for (let i = 0; i < 100; i++) {
      await page.waitForTimeout(250);
      const loading = await page.evaluate(() => window.__app.store.stats.loading);
      settled = loading === 0 ? settled + 1 : 0;
      if (settled >= 4 && i > 6) break;
    }
    const streamed = (Date.now() - start) / 1000;
    await page.waitForTimeout(2300);
    const s = await page.evaluate(() => {
      const a = window.__app, r = a.renderer.info.render, st = a.store.stats;
      return { fps: Math.round(window.__fps ?? 0), mpp: +a.rig.metresPerPixel().toFixed(2), calls: r.calls, tris: r.triangles,
        gpuMB: Math.round(st.bytes / 1e6), drawn: st.drawn, readyTiles: st.ready, buildings: st.buildings, boxes: st.boxes, failed: st.failed,
        heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1 };
    });
    out.push({ name, streamed_s: +streamed.toFixed(1), ...s });
    if (opt.shots) await page.screenshot({ path: resolve(`reports/_tmp/tour-${name.replace(/[^a-z0-9]+/gi, '_')}.png`) });
    console.log(name.padEnd(18), JSON.stringify(out[out.length - 1]));
  }
  writeFileSync(resolve(opt.json ?? 'reports/performance.json'), JSON.stringify({ when: new Date().toISOString(), viewport: [Number(opt.w ?? 1440), Number(opt.h ?? 900)],
    lite: opt.q === 'lite', first_ready_s: firstReady, stops: out, errors }, null, 2));
  console.log('first view ready after', firstReady, 's; errors:', errors.length ? errors : 'none');
} finally {
  await browser.close();
}
