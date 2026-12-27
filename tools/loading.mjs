// How long does a player wait before a race? Every course in a browser that has never seen the game (no shaders in stock), and once more in the same browser.
//   node tools/loading.mjs [all | a,b,c]     ZOOMIES_URL = where the pages come from (a built page tells the truth, the dev server only compares)
// One after the other, and only on a computer that has nothing else to do: compiling uses every processor there is.
import { TRACK_IDS } from '../src/track/infos.ts';

process.env.ZOOMIES_FRESH = '1'; const { browse } = await import('./browser.mjs'), base = process.env.ZOOMIES_URL || 'http://127.0.0.1:5199', which = process.argv[2] ?? 'all';
const ids = which === 'all' ? TRACK_IDS.filter((x) => x !== 'school') : which.split(',');
const rows = []; console.log(`${ids.length} courses     cold: course / view / shaders / until the count-down    warm: the same again (ms)`);
for (const id of ids) {
  const seat = await browse({ viewport: { width: 1920, height: 1080 } }), row = { id };
  for (const turn of ['cold', 'warm']) {
    const said = [], page = await seat.context.newPage(), t0 = Date.now(); page.on('console', (m) => { const s = m.text(); if (s.startsWith('# ')) said.push([Date.now() - t0, s.slice(2)]); }); let bad = ''; page.on('pageerror', (e) => { bad ||= e.message; });
    try { await page.goto(`${base}/?race=${id}&cat=loaf&auto=0.9&mute&verbose&quality=high`, { waitUntil: 'commit' }); await page.waitForFunction(() => window.__game?.session?.race && window.__game.session.race.time > -3.6, null, { timeout: 180000, polling: 50 }); row[turn] = { ready: Date.now() - t0, shaders: Number(said.find((x) => /^shaders/.test(x[1]))?.[1].match(/\d+/)?.[0] ?? NaN), built: (said.find((x) => /^built/.test(x[1]))?.[1].match(/\d+/g) ?? [NaN, NaN]).map(Number) }; } catch (e) { row[turn] = { ready: NaN, shaders: NaN, built: [NaN, NaN] }; bad ||= String(e).slice(0, 120); }
    if (bad) row.bad = bad; await page.close();
  }
  await seat.close(); rows.push(row); const f = (t) => [...t.built, t.shaders, t.ready].map((x) => String(x).padStart(6)).join(' '); console.log(`${id.padEnd(15)} ${f(row.cold)}     ${f(row.warm)}${row.bad ? `   ! ${row.bad}` : ''}`);
}
const good = rows.filter((r) => r.cold.ready > 0).sort((a, b) => b.cold.shaders - a.cold.shaders); if (good.length > 3) console.log(`\nslowest shaders: ${good.slice(0, 8).map((r) => `${r.id} ${(r.cold.shaders / 1000).toFixed(1)} s`).join(', ')}\nmiddle: ${(good[good.length >> 1].cold.shaders / 1000).toFixed(1)} s`);
