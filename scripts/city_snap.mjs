// Headless check of the city page (needs `npm run dev` on port 5313).
//
//   node scripts/city_snap.mjs [--at=key|x,z,span] [--secs=12] [--w=1440] [--h=900] [--night] [--orbit] [--out=path.png]
//
// Logs console output and tile-store stats once a second, notices a page crash, saves a screenshot.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const PW = process.env.PLAYWRIGHT_CORE || '/Users/afthab/claude/afthab-edit/engine/node_modules/playwright-core/index.mjs';
const { chromium } = await import(PW);
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const port = process.env.PORT || 5313;
const q = new URLSearchParams();
if (opt.at) q.set('at', opt.at);
if (opt.night) q.set('t', '21');
if (opt.t) q.set('t', opt.t);
if (opt.q) q.set('q', opt.q);
if (opt.dbg) q.set('dbg', '1');
if (opt.orbit) q.set('mode', 'orbit');
for (const k of ['nolm', 'nolabels', 'only']) if (opt[k]) q.set(k, opt[k] === '1' ? '' : opt[k]);
const url = `${process.env.BASE || `http://[::1]:${port}`}/?${q}`;
const out = resolve(opt.out ?? `reports/_tmp/city-${(opt.at ?? 'whole').replace(/[^a-z0-9_-]/gi, '_')}.png`);
mkdirSync(dirname(out), { recursive: true });
const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const t0 = Date.now();
const log = (...a) => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}s`, ...a);
try {
  const page = await browser.newPage({ viewport: { width: Number(opt.w ?? 1440), height: Number(opt.h ?? 900) }, deviceScaleFactor: 1 });
  page.on('console', (m) => log('console', m.type(), m.text().slice(0, 300)));
  page.on('pageerror', (e) => log('pageerror', e.message));
  page.on('crash', () => log('CRASH'));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const secs = Number(opt.secs ?? 12);
  for (let i = 0; i < secs; i++) {
    await page.waitForTimeout(1000);
    const s = await page.evaluate(() => {
      const a = window.__app;
      const heap = performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : -1;
      if (!a) return { heap, loading: document.querySelector('#loading-text')?.textContent };
      if (window.__orbitOnce === undefined && new URLSearchParams(location.search).get('orbit')) window.__orbitOnce = 1;
      const r = a.renderer.info.render;
      return { ready: !!window.__ready, fps: Math.round(window.__fps ?? 0), mpp: +a.rig.metresPerPixel().toFixed(2), calls: r.calls, tris: r.triangles,
        heap, gpuMB: Math.round(a.store.stats.bytes / 1e6), drawn: a.store.stats.drawn, loading: a.store.stats.loading, ready_tiles: a.store.stats.ready,
        buildings: a.store.stats.buildings, boxes: a.store.stats.boxes, failed: a.store.stats.failed };
    }).catch((e) => ({ error: e.message }));
    log(JSON.stringify(s));
    if (s.error) break;
  }
  await page.screenshot({ path: out });
  log('screenshot', out);
} catch (e) {
  log('ERROR', e.message);
} finally {
  await browser.close();
}
