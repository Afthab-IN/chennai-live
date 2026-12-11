// Fly one browser session to each landmark and screenshot it in the city, by day (and at night).
// Needs `npm run dev` on port 5313.
//
//   node scripts/landmark_city.mjs <key,key,...|models> [--night] [--orbit] [--span=m] [--w=1440] [--h=900] [--force]
//
// --force loads the named models even when index.json does not mark them as modelled yet.
//
// Writes reports/_tmp/city/<key>[-orbit][-night].png and prints one JSON line per landmark with
// fps, triangles, whether the model was built and shown, and any console errors.
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const PW = process.env.PLAYWRIGHT_CORE || '/Users/afthab/claude/afthab-edit/engine/node_modules/playwright-core/index.mjs';
const { chromium } = await import(PW);
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? '1']; }));
const want = args.find((a) => !a.startsWith('--')) ?? 'models';
const port = process.env.PORT || 5313;
const dir = resolve('reports/_tmp/city');
mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: Number(opt.w ?? 1440), height: Number(opt.h ?? 900) }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  // --force: load these landmarks' models even before the index marks them as modelled (for modellers)
  if (opt.force) {
    await page.route('**/data/index.json', async (route) => {
      const res = await route.fetch();
      const idx = await res.json();
      const keys = want === 'models' ? null : new Set(want.split(','));
      for (const l of idx.landmarks) if (!keys || keys.has(l.key)) l.model = true;
      await route.fulfill({ response: res, json: idx });
    });
  }
  await page.goto(`http://[::1]:${port}/${opt.night ? '?t=21' : ''}`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 120000 });
  const keys = await page.evaluate((w) => {
    const L = window.__app.index.landmarks;
    return w === 'models' ? L.filter((l) => l.model).map((l) => l.key) : w.split(',');
  }, want);
  for (const key of keys) {
    const t0 = Date.now();
    const ok = await page.evaluate(([key, span, orbit]) => {
      const a = window.__app;
      const lm = a.index.landmarks.find((l) => l.key === key);
      if (!lm) return false;
      const wantMode = orbit ? 'orbit' : 'iso';
      if (a.rig.mode !== wantMode) document.querySelector(`[data-mode=${wantMode}]`).click();
      const s = span || lm.span || Math.min(2400, Math.max(260, (lm.length ?? 120) * 2.4));
      a.rig.set({ x: lm.x, y: lm.ground ?? 5, z: lm.z, span: s });
      return true;
    }, [key, Number(opt.span ?? 0), !!opt.orbit]);
    if (!ok) { console.log(JSON.stringify({ key, error: 'no such landmark' })); continue; }
    // stream in: tiles and the landmark model (max 30 s)
    let settled = 0;
    for (let i = 0; i < 120; i++) {
      await page.waitForTimeout(250);
      const busy = await page.evaluate(() => window.__app.store.stats.loading + (window.__app.landmarks?.pending ?? 0));
      settled = busy === 0 ? settled + 1 : 0;
      if (settled >= 5 && i > 8) break;
    }
    await page.waitForTimeout(1500);
    const s = await page.evaluate((key) => {
      const a = window.__app, r = a.renderer.info.render;
      const b = a.landmarks?.built.find((x) => x.lm.key === key);
      return { fps: Math.round(window.__fps ?? 0), mpp: +a.rig.metresPerPixel().toFixed(2), tris: r.triangles, calls: r.calls,
        built: !!b, shown: !!b?.object.visible, failed: a.landmarks?.failed ?? [] };
    }, key);
    const out = `${dir}/${key}${opt.orbit ? '-orbit' : ''}${opt.night ? '-night' : ''}.png`;
    await page.screenshot({ path: out });
    console.log(JSON.stringify({ key, secs: +((Date.now() - t0) / 1000).toFixed(1), ...s, out, errors: errors.splice(0) }));
  }
} finally {
  await browser.close();
}
