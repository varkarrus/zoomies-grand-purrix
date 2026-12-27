// Films the scene with the box (src/game/unboxing.ts) from the podium to the card, frame by frame, with real key presses and its real sound.
//
//   node tools/filmbox.mjs out.mp4 [--rate 12] [--size 1280x720] [--fps 60] [--players 4] [--esc 5]      --rate: presses a second, --esc: gives up at this second of the scene
//
// The page runs by a clock of its own that only moves when a picture has been taken: performance.now, requestAnimationFrame and everything CSS moves go by it.
// (tools/film.mjs does the same for races, which need less of this.) Needs the dev server (or ZOOMIES_URL) and ffmpeg.
import { spawn, spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { browse } from './browser.mjs';

const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const out = resolve(args[0]), rate = Number(opt('rate', 12)), [W, H] = opt('size', '1280x720').split('x').map(Number), fps = Number(opt('fps', 60)), players = Number(opt('players', 1)), esc = Number(opt('esc', 0)), base = process.env.ZOOMIES_URL || 'http://127.0.0.1:5199', LONG = 40;

const CREW = `
const G = window.__game, C = G.audio.context, real = { raf: window.requestAnimationFrame.bind(window), now: performance.now.bind(performance), wait: window.setTimeout.bind(window) }, sleep = (ms) => new Promise((r) => real.wait(r, ms));
if (G.audio.music) { G.audio.music.play = () => {}; G.audio.music.finalLap = () => {}; } G.audio.unlock = async () => {}; // the scene has no music, and a key press must not wind the tape on
let clock = real.now(), queue = [], late = [], id = 0, k = 0, ended = null; const seen = new Map();
performance.now = () => clock; window.requestAnimationFrame = (f) => { queue.push(f); return ++id; };
window.setTimeout = (f, ms = 0, ...x) => { if (ms < 20) return real.wait(f, ms, ...x); late.push({ f: () => f(...x), at: clock + ms }); return -1; };
const moving = () => { for (const a of document.getAnimations()) { let t = seen.get(a); if (t === undefined) { t = clock; seen.set(a, t); a.pause(); } a.currentTime = clock - t; } };
window.__box = {
  async set(players) {
    const { ui, save, stage } = G, cats = ['biscuit', 'domino', 'miso', 'void'].slice(0, players); ui.players = cats.map((cat, i) => ({ cat, device: i < 2 ? { kind: 'keyboard', layout: i } : { kind: 'gamepad', index: i - 2 } }));
    const o = save.finishCup({ cup: 'sunbeam', back: false, cc: 100, place: 1, points: 40, maxPoints: 48, wins: 3, races: 4 }); if (!o.unlocks.length) throw new Error('nothing new'); G.news.push(...o.unlocks);
    const names = [...new Set([...cats, 'miso', 'bean', 'patches', 'bjorn', 'noodle', 'loaf', 'sesame', 'duchess'])].slice(0, 8), rows = names.map((catId, cat) => ({ cat, catId, points: 40 - 4 * cat, gained: 10 - cat, was: cat })); G.stage ??= G.newStage(); G.show('stage'); G.stage.podium(names, 1); ui.show('podium', { cup: 'sunbeam', back: false, cc: 100, rows, players: cats.map((_, i) => i), outcome: { ...o, unlocks: [] } }); await sleep(300); for (let i = 0; i < 200; i++) { G.frame(1 / 60); if (i % 8 === 0) { clock += 130; await this.step(); } }
  },
  /** Everything that waits for the clock, and for each other. */
  async step() { const q = queue; queue = []; for (const f of q) f(clock); const due = late.filter((l) => l.at <= clock); late = late.filter((l) => l.at > clock); for (const l of due) l.f(); for (let i = 0; i < 3; i++) await sleep(0); },
  async frame(first) {
    if (first) { const at = C.suspend(0); ended = C.startRendering(); await at; } clock += 1000 / ${fps}; await this.step(); G.audio.touched = clock; G.frame(1 / ${fps}); if (k % 12 === 0) G.audio.tick?.();
    // while something is being built behind the closed iris, no time passes
    if (G.busy && !G.crate?.live && G.ui.top()?.constructor.name === 'Ordeal') for (let i = 0; i < 4000 && !G.crate?.live; i++) { await this.step(); await sleep(2); }
    moving(); k++; const at = C.suspend(k / ${fps}); void C.resume(); await at; const T = G.crate?.tussle; return { phase: T?.phase ?? null, clock: G.crate?.live ? T.clock : -1, card: !!document.querySelector('.reveal') };
  },
  async sound() { void C.resume(); const b = await ended, n = Math.round(k / ${fps} * 48000), o = new Float32Array(n * 2); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let i = 0; i < n; i++) o[i * 2 + c] = x[i]; } window.__pcm = new Uint8Array(o.buffer); return window.__pcm.length; },
  piece(i, n) { let s = ''; const x = window.__pcm.subarray(i, i + n); for (let j = 0; j < x.length; j += 32768) s += String.fromCharCode(...x.subarray(j, j + 32768)); return btoa(s); },
};`;

const { page, close } = await browse({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), cdp = await page.context().newCDPSession(page), t0 = Date.now(), work = out.replace(/\.\w+$/, ''); page.on('pageerror', (e) => console.error('[pageerror]', e.message)); page.on('console', (m) => { if (m.type() === 'error') console.error('[console]', m.text()); });
try {
  await page.goto(`${base}/?step&film=${LONG}&quality=high`, { waitUntil: 'load', timeout: 180000 }); await page.waitForFunction(() => window.__ready, null, { timeout: 180000, polling: 100 }); await page.evaluate(`(async()=>{${CREW}; await window.__game.audio.ready; await window.__game.audio.settled?.(); await window.__box.set(${players});})()`); console.log(`on the podium (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  const enc = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', `${work}.raw.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }), closed = new Promise((r) => enc.on('close', r));
  let card = -1, sent = 0, due = 0, last = 0, was = '', gave = false; const presses = ['Space', 'Enter'].slice(0, Math.min(2, players));
  for (let f = 0; f < LONG * fps; f++) {
    if (f === Math.round(0.5 * fps)) await page.keyboard.press('Enter');
    const s = await page.evaluate((x) => window.__box.frame(x), f === 0), { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true }); if (!enc.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => enc.stdin.once('drain', r));
    if (s.phase !== was) { was = s.phase; console.log(`${(f / fps).toFixed(2)} s: ${s.phase ?? 'nothing'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); }
    if (esc && !gave && s.clock > esc) { gave = true; await page.keyboard.press('Escape'); }
    if (!gave && s.clock > 3.12 && (s.phase === 'push' || s.phase === 'rise' || (s.phase === 'out' && s.clock < 99 && sent && sent % 4))) for (due += last ? (s.clock - last) * rate * (1 + 0.16 * Math.sin(s.clock * 3)) : 0, last = s.clock; sent < due; ) { await page.keyboard.press(presses[sent % presses.length]); sent++; }
    if (s.card && card < 0) { card = f; console.log(`${(f / fps).toFixed(2)} s: the card`); } if (card >= 0 && f > card + 3.2 * fps) break;
  }
  enc.stdin.end(); await closed; const n = await page.evaluate(() => window.__box.sound()), parts = []; for (let i = 0; i < n; i += 3 << 20) parts.push(Buffer.from(await page.evaluate(([a, b]) => window.__box.piece(a, b), [i, 3 << 20]), 'base64')); writeFileSync(`${work}.f32`, Buffer.concat(parts));
  const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', `${work}.raw.mp4`, '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', `${work}.f32`, '-filter_complex', '[0:v]scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p[v];[1:a]alimiter=limit=0.95:level=0[a]', '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '256k', out], { encoding: 'utf8' }); if (r.status !== 0) throw new Error(r.stderr);
  if (!args.includes('--keep')) for (const x of ['.raw.mp4', '.f32']) rmSync(work + x, { force: true }); console.log('wrote', out, `(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
} finally { await close(); }
