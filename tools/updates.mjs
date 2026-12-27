// Does the downloaded game renew itself, and does it still open whatever arrives?
//   node tools/updates.mjs                     desktop/update.cjs on its own, against a pretend GitHub on this computer: every way it can go (2 s)
//   node tools/updates.mjs --app <ZOOMIES.exe> the finished program: a new version, a broken one, and whether the save comes along (1 min)
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)), { SHELL, updates } = createRequire(import.meta.url)('../desktop/update.cjs'), app = process.argv[process.argv.indexOf('--app') + 1] ?? '', inApp = process.argv.includes('--app');
const room = mkdtempSync(join(tmpdir(), 'zoomies-updates-')); let failed = 0; const is = (what, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'WRONG'} ${what}${ok ? '' : `: ${JSON.stringify(got)} instead of ${JSON.stringify(want)}`}`); };

// GitHub: /latest/... leads to the newest version, and every file to a store with an address of its own
let offer = null, files = {}, asked = [], slow = 0; const sum = (b) => createHash('sha256').update(b).digest('hex');
const hub = createServer(async (q, s) => {
  asked.push(q.url); const go = (to) => { s.writeHead(302, { location: to }); s.end(); }, m = /^\/releases\/download\/v([\d.]+)\/(.+)$/.exec(q.url);
  if (slow) await new Promise((r) => setTimeout(r, slow)); if (q.url === '/releases/latest/download/update.json' && offer) return go(`/releases/download/v${offer.version}/update.json`);
  if (m) return go(`/store/${m[1]}-${m[2]}?signature`); const f = /^\/store\/([\d.]+)-(.+)\?signature$/.exec(q.url), body = f && (f[2] === 'update.json' ? Buffer.from(JSON.stringify(offer)) : files[f[1]]); if (!body) { s.writeHead(404); return s.end('Not Found'); } s.end(body);
}); await new Promise((r) => hub.listen(0, '127.0.0.1', r)); const home = `http://127.0.0.1:${hub.address().port}/releases`;
const put = (version, body, o = {}) => { files[version] = Buffer.from(body); offer = { version, size: files[version].length, sha256: sum(files[version]), shell: SHELL, ...o }; };

if (!inApp) {
  const dir = join(room, 'updates'), here = join(room, 'built.html'); writeFileSync(here, 'built in'); let version = '1.2.0';
  /** One start of the program. `how`: what the page does. */
  const start = async (how = 'runs', o = {}) => {
    const up = updates({ dir, builtin: here, version, home: o.home ?? home, fetch }), page = up.page(), first = readFileSync(page, 'utf8'); let next = null; asked = [];
    if (how === 'left') up.left(); else if (how === 'fails') { if (up.failed()) next = readFileSync(up.page(), 'utf8'); } if (how === 'runs' || next) { up.alive(); if (o.auto !== undefined) up.auto(o.auto); await up.check(o.asked); }
    return { up, open: next ? [first, next] : first, status: up.state().status, next: up.state().next, left: (() => { try { return readdirSync(dir).filter((f) => f !== 'state.json').sort(); } catch { return []; } })() };
  };
  const see = (r) => [r.open, r.status, r.next]; let r;
  is('nothing on GitHub yet', see(await start()), ['built in', 'offline', null]);
  put('1.2.0', 'the same'); is('the same version', see(await start()), ['built in', 'newest', null]); is('  only the little file was asked for', asked.length, 3);
  put('1.1.9', 'older'); is('an older version', see(await start()), ['built in', 'newest', null]);
  put('1.10.0', 'ten'); is('a newer one is fetched', see(await start()), ['built in', 'ready', '1.10.0']); is('and opened next time', see(r = await start()), ['ten', 'newest', null]); is('  under its own name', r.up.state().version, '1.10.0');
  put('1.10.1', 'x', { sha256: sum('y') }); is('damaged on the way', see(await start()), ['ten', 'damaged', null]);
  put('1.10.1', 'longer'); files['1.10.1'] = files['1.10.1'].subarray(0, 3); is('cut off half way', see(await start()), ['ten', 'damaged', null]);
  put('1.10.1', 'x'); delete files['1.10.1']; is('announced, but not there', see(await start()), ['ten', 'offline', null]);
  offer = { version: '../../evil', size: 1, sha256: sum('x') }; is('a version that is a path', see(await start()), ['ten', 'offline', null]);
  offer = { version: null }; is('nonsense', see(await start()), ['ten', 'offline', null]); put('9.0.0', 'x', { size: 5e9 }); is('far too big', see(await start()), ['ten', 'damaged', null]);
  is('nobody answers', see(await start('runs', { home: 'http://127.0.0.1:9/releases' })), ['ten', 'offline', null]);
  put('2.0.0', 'two', { shell: SHELL + 1 }); is('needs a newer program', see(await start()), ['ten', 'program', '2.0.0']);
  put('1.11.0', 'broken'); is('a broken version arrives', see(await start()), ['ten', 'ready', '1.11.0']); is('  opened, not a word', (await start('silent')).open, 'broken'); is('  opened again, not a word', (await start('silent')).open, 'broken'); is('  back to the one before', see(await start()), ['ten', 'newest', null]); is('  and not fetched again', see(await start()), ['ten', 'newest', null]);
  is('  unless somebody asks for it', see(await start('runs', { asked: true })), ['ten', 'ready', '1.11.0']); is('  it says that it is broken: the other one at once', see(await start('fails')), [['broken', 'ten'], 'newest', null]);
  put('1.12.0', 'twelve'); await start(); is('closed early does not count against it', [(await start('left')).open, (await start('left')).open, (await start('left')).open, (await start('silent')).open, (await start()).open], ['twelve', 'twelve', 'twelve', 'twelve', 'twelve']);
  writeFileSync(join(dir, 'zoomies-1.12.0.html'), Buffer.alloc(6)); is('its file is lost in a power cut', see(r = await start()), ['ten', 'ready', '1.12.0']); is('  and fetched again', see(await start()), ['twelve', 'newest', null]);
  put('1.13.0', 'thirteen'); r = await start(); put('1.14.0', 'fourteen'); await r.up.check(true); is('two new ones in one evening', [r.up.state().status, r.up.state().next], ['ready', '1.14.0']); is('  what worked is still there', (await start('fails')).open, ['fourteen', 'twelve']);
  put('1.15.0', 'fifteen'); is('switched off', see(await start('runs', { auto: false })), ['twelve', 'off', null]); is('  and it stays off', see(await start()), ['twelve', 'off', null]); is('  nobody is asked', asked, []); is('  but one may ask', see(await start('runs', { asked: true })), ['twelve', 'ready', '1.15.0']); is('  and on again', see(await start('runs', { auto: true })), ['fifteen', 'newest', null]);
  is('old files are cleared away', (await start()).left, ['zoomies-1.12.0.html', 'zoomies-1.15.0.html']);
  put('1.16.0', 'sixteen'); r = await start(); const p = r.up.page(); is('put on at once', [readFileSync(p, 'utf8'), r.up.state().version, r.up.state().status], ['sixteen', '1.16.0', 'newest']); r.up.alive();
  slow = 60; const both = updates({ dir, builtin: here, version, home, fetch }); both.page(); both.alive(); asked = []; await Promise.all([both.check(), both.check(true), both.check()]); is('asked three times at once: one question', asked.length, 3); slow = 0;
  version = '1.17.0'; writeFileSync(here, 'by hand'); is('a newer program, downloaded by hand', see(await start()), ['by hand', 'newest', null]); is('  leaves nothing behind', (await start()).left, []);
  writeFileSync(join(dir, 'state.json'), '{"use":{"version":"1.18.0","sha256":'); is('its notes are torn', see(await start()), ['by hand', 'newest', null]); writeFileSync(join(dir, 'state.json'), '[1,"x",null]'); is('its notes are nonsense', see(await start()), ['by hand', 'newest', null]);
  rmSync(dir, { recursive: true }); writeFileSync(dir, 'a file where the folder should be'); put('1.18.0', 'x'); is('nowhere to put it', see(await start()), ['by hand', 'damaged', null]);
} else {
  const data = join(room, 'data'), game = readFileSync(join(root, 'dist/zoomies.html'), 'utf8'), mine = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version, picture = join(room, 'picture.png');
  // a mark, a tally of the starts and a photograph: what the save has to bring along
  const mark = (v) => `<script>window.__trial = async () => { const n = localStorage.trial = Number(localStorage.trial || 0) + 1, d = await new Promise((ok) => { const r = indexedDB.open('trial', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); }), t = d.transaction('s', 'readwrite').objectStore('s'), old = await new Promise((ok) => { const g = t.get('n'); g.onsuccess = () => ok(g.result ?? 0); }); t.put(old + 1, 'n'); return '${v} ' + n + ' ' + (old + 1) + (localStorage.getItem('zoomies.save') || localStorage.length > 1 ? ' saved' : ''); };</script>`;
  const start = () => new Promise((done) => { const t0 = Date.now(), p = spawn(app, [], { env: { ...process.env, ZOOMIES_TEST: picture, ZOOMIES_DATA: data, ZOOMIES_FEED: home }, stdio: ['ignore', 'pipe', 'ignore'] }); let out = ''; p.stdout.on('data', (d) => (out += d)); p.on('exit', (code) => { const s = JSON.parse(/updates: (.*)/.exec(out)?.[1] ?? '{}'); console.log(`     (${((Date.now() - t0) / 1000).toFixed(1)} s, code ${code}, ${/self-test.*/.exec(out)?.[0]})`); done(s); }); });
  const [a, b] = mine.split('.').map(Number), one = `${a}.${b + 1}.0`, two = `${a}.${b + 2}.0`; let s;
  put(one, game.replace('</body>', () => `${mark(one)}</body>`)); s = await start(); is(`${mine} finds ${one}`, [s.version, s.status, s.next], [mine, 'ready', one]);
  put(two, game.replace(/<script type="module">/, '<script type="module">this is not a game;')); s = await start(); is(`${one} runs, and ${two} arrives`, [s.version, s.status, s.next, s.page?.slice(0, one.length + 4)], [one, 'ready', two, `${one} 1 1`]);
  s = await start(); is(`${two} does not get up: ${one} is back in the same minute, with the save`, [s.version, s.status, s.page?.slice(0, one.length + 4)], [one, 'newest', `${one} 2 2`]);
}
hub.close(); rmSync(room, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); console.log(failed ? `${failed} WRONG` : 'all as it should be'); process.exit(failed ? 1 : 0);
