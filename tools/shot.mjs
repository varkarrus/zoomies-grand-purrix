// Screenshot tool: renders any page of the dev server in a headless, GPU-accelerated Edge/Chrome.
//
//   node tools/shot.mjs "<path?query>" out.png [--size 1280x720] [--eval "js"] [--wait ms]
//   node tools/shot.mjs "<path?query>" out.png --steps "js1;;js2;;js3"      -> out.0.png, out.1.png, ...
//   --max 240: give up after so many seconds in all
//   ZOOMIES_FRESH=1 in the environment: a browser that has never compiled a shader before (slow; for measuring first starts)
//
// The page signals it is ready by setting `window.__ready = true` (or a promise resolving to anything).
// --eval / each --steps entry is evaluated in the page (may be async) before its screenshot; whatever it
// returns is printed. Page errors and console errors are always printed: treat them as failures.
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { browse } from './browser.mjs';

const args = process.argv.slice(2);
const pos = [];
const opt = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const k = args[i].slice(2);
    if (i + 1 < args.length && !args[i + 1].startsWith('--')) opt[k] = args[++i];
    else opt[k] = true;
  } else pos.push(args[i]);
}
let [path = '/', out = 'shot.png'] = pos;
path = path.replace(/^[A-Za-z]:\/Program Files\/Git\//, '/'); // Git Bash rewrites a leading slash: undo it
const [w, h] = String(opt.size || '1280x720').split('x').map(Number);
const base = opt.base || process.env.ZOOMIES_URL || 'http://127.0.0.1:5199';
const url = /^https?:/.test(path) ? path : base + (path.startsWith('/') ? path : '/' + path);
const timeout = Number(opt.timeout || 60000);

let failed = false;
const limit = Number(opt.max || 240); // seconds for everything together: a stuck page must not hold the graphics card for ever
const bomb = setTimeout(async () => { console.error(`[stopped] not finished after ${limit} s (--max <seconds>)`); setTimeout(() => process.exit(1), 4000); await browser?.close().catch(() => {}); process.exit(1); }, limit * 1000);
let browser;
try {
  browser = await browse({ viewport: { width: w, height: h }, deviceScaleFactor: Number(opt.dpr || 1) }); const page = browser.page;
  let crash; const crashed = new Promise((_, no) => { crash = no; }); crashed.catch(() => {}); // a page that dies while loading will never be ready: do not wait for it
  page.on('pageerror', (e) => { failed = true; console.error('[pageerror]', e.stack || e.message); crash(new Error('the page crashed')); });
  page.on('console', (m) => {
    const t = m.type();
    if (t === 'error') { failed = true; console.error('[console.error]', m.text()); }
    else if (t === 'warning' && opt.verbose) console.error('[warn]', m.text());
    else if (opt.verbose || m.text().startsWith('#')) console.log('[log]', m.text());
  });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout });
  const ready = await Promise.race([page.waitForFunction(() => window.__ready, null, { timeout, polling: 50 }), crashed]).then(() => true, (e) => {
    failed = true; console.error(/crashed/.test(e.message) ? '[stopped] the page crashed before it was ready' : `[timeout] window.__ready was not set within ${timeout} ms`); return false;
  });
  if (!ready) { await browser.close(); process.exit(1); }
  await page.evaluate(() => window.__ready);
  if (opt.verbose) console.log(`ready in ${Date.now() - t0} ms`);
  const steps = opt.steps ? String(opt.steps).split(';;') : [opt.eval === undefined || opt.eval === true ? '' : String(opt.eval)];
  for (let i = 0; i < steps.length; i++) {
    if (steps[i].trim()) {
      const r = await page.evaluate(`(async () => { ${/\breturn\b|;/.test(steps[i]) ? steps[i] : 'return (' + steps[i] + ')'} })()`);
      if (r !== undefined && r !== null) console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1));
    }
    if (opt.wait) await page.waitForTimeout(Number(opt.wait));
    if (opt['no-shot']) continue;
    const file = resolve(steps.length > 1 ? out.replace(/(\.\w+)$/, `.${i}$1`) : out);
    mkdirSync(dirname(file), { recursive: true });
    await page.screenshot({ path: file, timeout, type: /\.jpe?g$/.test(file) ? 'jpeg' : 'png', ...(/\.jpe?g$/.test(file) ? { quality: 85 } : {}) });
    console.log('wrote', file);
  }
} finally {
  clearTimeout(bomb); await browser?.close();
}
process.exit(failed ? 1 : 0);
