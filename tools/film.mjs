// Films the running game, frame by frame, with its real sound: however slow the machine, the result is smooth.
//
//   node tools/film.mjs tools/trailer.mjs out.mp4 [--size 1920x1080] [--fps 60] [--jobs 3] [--only 0,3-5] [--draft] [--keep] [--assemble]
//       in instalments: --only 0-9 --keep, then --only 10-20 --keep, and in the end --assemble, which films nothing and joins the pieces (with --only: films these first)
//   node tools/film.mjs --scout kitchen,garden [--seed 7] [--cc 150] [--seconds 60]       lists the best moments of a race with that seed
//
// The storyboard (a module) exports `shots`, and perhaps `music` { id, from (second of the film), gain, tail }:
//   { track, seed, cc, mirror, cat, from, take, cam: 'chase'|'tv'|'fly', star, say, hud, silly, js }
//     from: second of the race where the shot begins    take: length in seconds    star: stay with this cat (tv)    js: runs before the shot
//     at: [lap, distance]: instead of `from`, begins when the cat `star` (or the player) comes past there; for 'fly', `from` = seconds into the opening film
//     way: the player takes this side route, and the distance in `at` is counted along it
//     small: true: the words of `say` like a name tag, not like a headline
//     near: [right, up, ahead, fov, turn, aim]: a camera of our own beside the cat `star` (0 = the player), turning round it by `turn` degrees a second and looking at the height `aim`
//   { black: true, take, say, logo, under }             a card (logo: with the name of the game; under: a ribbon with these words below it)
// `music.cuts` = [[from, to], ...] in seconds of the song: plays these pieces one after the other.
// Needs the dev server (or ZOOMIES_URL) and ffmpeg.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { browse } from './browser.mjs';

const args = process.argv.slice(2), pos = [], opt = {};
for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) { const k = args[i].slice(2); opt[k] = i + 1 < args.length && !args[i + 1].startsWith('--') ? args[++i] : true; } else pos.push(args[i]);
const draft = !!opt.draft, [W, H] = String(opt.size || (draft ? '640x360' : '1920x1080')).split('x').map(Number), fps = Number(opt.fps || (draft ? 12 : 60)), base = process.env.ZOOMIES_URL || 'http://127.0.0.1:5199';

/** Runs in the page. */
const CREW = `
const G = window.__game, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), ui = document.getElementById('ui');
const A = G.audio, C = A.context, live = { on: false }, dice = Math.random;
for (const k of ['sfx', 'voice', 'footstep']) { const f = A[k]?.bind(A); if (f) A[k] = (...x) => { if (live.on) f(...x); }; }
if (A.music) { A.music.play = () => {}; A.music.finalLap = () => {}; } A.unlock = async () => {};
const css = document.createElement('style'); css.textContent = \`
  #film { position: fixed; inset: 0; z-index: 99; pointer-events: none; display: grid; place-items: center; font-family: 'Bagel Fat One', sans-serif; }
  #film.black { background: #171021; } #film .t { font-size: 13.5vh; line-height: .98; color: #fff6e4; text-align: center; white-space: pre-line; -webkit-text-stroke: 2.6vh #2a1f3d; paint-order: stroke fill; filter: drop-shadow(.7vh .9vh 0 rgba(42,31,61,.9)); rotate: -2.2deg; }
  #film.low { place-items: end start; padding: 0 0 7vh 6vw; } #film.low .t { font-size: 15vh; text-align: left; } #film.small .t { font-size: 8.6vh; -webkit-text-stroke: 1.7vh #2a1f3d; } #film.black .t { font-size: 11vh; -webkit-text-stroke: 0; filter: none; rotate: 0deg; }\`; document.head.append(css);
const card = document.createElement('div'); card.id = 'film'; document.body.append(card);
let k = 0, now = null, age = 0, ended = null, logo = null, ribbon = null;
const roll = async (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) { G.frame(dt); if (i % 4 === 0) await sleep(0); } };
let lens = null; const close = ([right, up, ahead, fov = 38, turn = 0, aim = 0.95], i) => { /* beside a cat */
  const S = G.session, c = S.race.cats[i], p = c.visPos ?? c.pos, a = turn * Math.PI / 180 * age, h = c.h, r = { x: -h.z, z: h.x }, ca = Math.cos(a), sa = Math.sin(a), R = right * ca - ahead * sa, F = right * sa + ahead * ca; lens ??= S.views[0].camera.clone();
  lens.fov = fov; lens.near = 0.05; lens.aspect = innerWidth / innerHeight; lens.updateProjectionMatrix(); lens.up.set(0, 1, 0); lens.position.set(p.x + h.x * F + r.x * R, p.y + up, p.z + h.z * F + r.z * R); lens.lookAt(p.x, p.y + aim, p.z); lens.updateMatrixWorld(); G.gfx.render([{ camera: lens, x: 0, y: 0, w: 1, h: 1 }], S.clock); };
const seeded = (s) => { let a = s * 2654435761 >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
window.__film = {
  /** Gets everybody in place, a moment before the shot begins. */
  async set(s) {
    live.on = false; now = s; age = 0; document.body.classList.remove('old-tv'); if (s.black) { if (s.logo) { const { Logo } = await import('/src/ui/logo.ts'); logo = new Logo(); logo.root.style.cssText = 'width:74vw;max-width:none;position:static'; ribbon = null; if (s.under) { const { el } = await import('/src/ui/dom.ts'), { plate } = await import('/src/ui/plate.ts'); ribbon = plate(el('div.d', null, s.under), { seed: 15, cut: 0.34, r: 0.5, ink: 0.34, torn: ['l', 'r'] }); ribbon.style.cssText += ';--fill:#7b5cff;--tone:rgba(40,10,110,.5);position:absolute;left:50%;top:68%;translate:-50% 0;width:max-content;padding:.75rem 3.2rem .95rem;font-size:3.9rem;line-height:1;color:#fff6e4;rotate:-2.2deg'; } } return 'card'; }
    G.save.data.sardines = { all: Array.from({ length: 200 }, (_, i) => 'r' + i) }; G.save.data.silly = s.silly ?? []; G.robots = s.skill ?? 0.95; G.seed = s.seed ?? 7; seeded(s.seed ?? 7);
    G.start({ mode: 'versus', trackId: s.track, cc: s.cc ?? 150, laps: 3, mirror: !!s.mirror, items: s.items ?? 'normal', players: [{ cat: s.cat ?? 'biscuit', device: { kind: 'keyboard', layout: 0 } }] });
    const t0 = performance.now(); while (!(G.scene === 'race' && !G.busy) && performance.now() - t0 < 120000) { G.frame(1 / 30); await sleep(8); } Math.random = dice;
    if (G.session.o.cfg.trackId !== s.track) throw new Error('not on ' + s.track);
    const S = G.session, lead = 1.1; let from = s.from ?? 8; if (s.cam === 'fly') { await roll(2 + Math.round((s.from ?? 0) * 30)); return S.phase; }
    S.skipFlyover?.(); const who = S.race.trackers[s.star ?? 0], way = s.way ? who.routes.findIndex((r) => r.id === s.way) : 0; if (way < 0) throw new Error('no way called ' + s.way); if (way) S.race.bots[s.star ?? 0].force = way;
    const past = (d) => (way ? who.route === way && who.dist > (s.at[0] - 1) * who.L - 40 && who.i * who.data.spacing >= Math.max(0, d) : who.dist >= (s.at[0] - 1) * who.L + d), until = (d) => { while (!past(d) && S.race.time < 260) S.skip(0.1); }; let rolled = false;
    if (s.at) { until(s.at[1] - (s.cam === 'tv' ? 0 : 60)); if (s.cam === 'tv') from = S.race.time; else rolled = true; }
    if (s.cam === 'tv') { S.skip((s.at ? 0 : 3.8 + from) + s.take + 6); S.homeAt = 9999; S.broadcast(); S.skip(Math.max(0, from - lead - S.race.time)); if (s.star !== undefined) { S.star = s.star - 1; S.follow(1); } } else if (!rolled) S.skip(Math.max(0, 3.8 + from - lead));
    if (s.js) await (new Function('G', 'S', 'return (async () => {' + s.js + '})()'))(G, S);
    if (rolled) { for (let i = 0; i < 120 && !past(s.at[1]); i++) await roll(1); } else await roll(Math.round(lead * 30)); return S.race.time.toFixed(2);
  },
  /** One frame of picture, and the sound that belongs to it. */
  async frame(first) {
    if (first) { const at = C.suspend(0); ended = C.startRendering(); await at; }
    live.on = !now.black; A.touched = performance.now(); if (!now.black) G.frame(1 / ${fps}); if (now.near) close(now.near, now.star ?? 0); if (k % ${Math.max(1, Math.round(fps / 5))} === 0) A.tick?.();
    ui.style.display = now.hud ? '' : 'none'; if (now.logo) { if (logo.root.parentNode !== card) { card.replaceChildren(logo.root, ...(ribbon ? [ribbon] : [])); card.dataset.say = ''; } card.className = 'black'; const v = Math.min(1, age / 0.16); logo.root.style.scale = String(v < 1 ? 1.5 - 0.55 * v : 1 - 0.05 * Math.exp(-(age - 0.16) * 14)); logo.root.style.opacity = String(Math.min(1, v * 2)); logo.update?.(1 / ${fps}); if (ribbon) { const w = Math.max(0, Math.min(1, (age - 0.35) / 0.14)); ribbon.style.scale = String(w < 1 ? 0.4 + 0.68 * w : 1 + 0.08 * Math.exp(-(age - 0.49) * 16)); ribbon.style.opacity = String(Math.min(1, w * 3)); } } const say = now.say && age >= (now.sayAt ?? 0.15) ? now.say : ''; card.className = now.black ? 'black' : now.small ? 'low small' : 'low'; if (card.dataset.say !== say) { card.dataset.say = say; card.replaceChildren(); if (say) { const t = document.createElement('div'); t.className = 't'; t.textContent = say; card.append(t); } }
    const pop = card.firstElementChild, u = age - (now.sayAt ?? 0.15); if (pop && !now.black) pop.style.scale = String(u < 0.12 ? 0.6 + 0.5 * (u / 0.12) : u < 0.2 ? 1.1 - 0.1 * ((u - 0.12) / 0.08) : 1); if (pop && now.black) pop.style.opacity = String(Math.min(1, u / 0.25));
    age += 1 / ${fps}; k++; const at = C.suspend(k / ${fps}); void C.resume(); await at;
  },
  async sound() { void C.resume(); const b = await ended, n = Math.round(k / ${fps} * 48000), out = new Float32Array(n * 2); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let i = 0; i < n; i++) out[i * 2 + c] = x[i]; } window.__pcm = new Uint8Array(out.buffer); return window.__pcm.length; },
  piece(i, n) { let s = ''; const x = window.__pcm.subarray(i, i + n); for (let j = 0; j < x.length; j += 32768) s += String.fromCharCode(...x.subarray(j, j + 32768)); return btoa(s); },
  /** What would be worth a shot? */
  async scout(s, seconds) { await this.set({ ...s, cam: 'chase', from: 0 }); const S = G.session; S.skip(seconds); return S.tape.best().map((m) => ({ t: +m.t.toFixed(1), cat: S.race.cats[m.cat].def.id, worth: +m.worth.toFixed(1), at: m.pos.toArray().map((x) => Math.round(x)).join(' ') })); },
};`;

async function open(seconds) {
  const browser = await browse({ viewport: { width: W, height: H }, deviceScaleFactor: 1 }), page = browser.page; page.on('pageerror', (e) => console.error('[pageerror]', e.message)); page.on('console', (m) => { if (m.type() === 'error') console.error('[console]', m.text()); });
  await page.goto(`${base}/?step&film=${Math.ceil(seconds + 1)}&quality=${opt.quality || 'high'}`, { waitUntil: 'load', timeout: 180000 }); await page.waitForFunction(() => window.__ready, null, { timeout: 180000, polling: 100 }); await page.evaluate(`(async()=>{${CREW}; await window.__game.audio.ready; await window.__game.audio.settled?.()})()`); return { browser, page };
}
const pcm = async (page) => { const n = await page.evaluate(() => window.__film.sound()), parts = []; for (let i = 0; i < n; i += 3 << 20) parts.push(Buffer.from(await page.evaluate(([a, b]) => window.__film.piece(a, b), [i, 3 << 20]), 'base64')); return Buffer.concat(parts); };
const ff = (a) => { const r = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr); };

/** Pieces of a song one after the other, each faded into the next over 12 ms just before the cut. */
function splice(raw, cuts) {
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength >> 2), R = 48000, lead = 0.05 /* play() starts that much later */, f = Math.round(0.012 * R), out = new Float32Array(Math.round(cuts.reduce((s, [a, b]) => s + b - a, 0) * R) * 2 + 2 * f); let w = 0;
  for (const [a, b] of cuts) { const from = Math.round((a + lead) * R) - (w ? f : 0), n = Math.round((b - a) * R) + (w ? f : 0), at = w - (w ? f : 0); for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) { const v = x[(from + i) * 2 + c] ?? 0, k = w && i < f ? i / f : 1; out[(at + i) * 2 + c] = out[(at + i) * 2 + c] * (1 - k) + v * k; } w = at + n; }
  return Buffer.from(out.buffer, 0, w * 8);
}

if (opt.scout) {
  const { browser, page } = await open(1); for (const track of String(opt.scout).split(',')) { const list = await page.evaluate(([s, n]) => window.__film.scout(s, n), [{ track, seed: Number(opt.seed || 7), cc: Number(opt.cc || 150), cat: opt.cat }, Number(opt.seconds || 60)]); console.log(track, 'seed', opt.seed || 7); for (const m of list) console.log(`  ${String(m.t).padStart(5)} s  worth ${m.worth}  ${m.cat.padEnd(10)} at ${m.at}`); } await browser.close(); process.exit(0);
}

const board = await import(pathToFileURL(resolve(pos[0])).href), out = resolve(pos[1] || 'film.mp4'), work = out.replace(/\.\w+$/, '') + '.parts'; mkdirSync(work, { recursive: true }); mkdirSync(dirname(out), { recursive: true });
const every = board.shots.map((s, i) => ({ ...s, i })), piece = (s, kind) => join(work, `shot${String(s.i).padStart(2, '0')}.${kind}`); let shots = opt.assemble && !opt.only ? [] : every; if (opt.only) { const want = new Set(String(opt.only).split(',').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); })); shots = shots.filter((s) => want.has(s.i)); }
const jobs = Math.min(Number(opt.jobs || 3), shots.length), total = shots.reduce((a, s) => a + s.take, 0); // neighbours stay together, so that a browser rarely changes tracks
const gangs = Array.from({ length: jobs }, () => []); { let sum = 0; for (const s of shots) { gangs[Math.min(jobs - 1, Math.floor((sum + s.take / 2) / total * jobs))].push(s); sum += s.take; } }
const t0 = Date.now(), clock = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;

await Promise.all(gangs.filter((g) => g.length).map(async (gang, j) => {
  const { browser, page } = await open(gang.reduce((a, s) => a + s.take, 0)), cdp = await page.context().newCDPSession(page);
  let first = true;
  for (const s of gang) {
    const enc = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', draft ? 'veryfast' : 'medium', '-crf', draft ? '26' : '14', '-pix_fmt', 'yuv420p', piece(s, 'mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), closed = new Promise((r) => enc.on('close', r));
    const at = await page.evaluate((x) => window.__film.set(x), s); const n = Math.round(s.take * fps); console.log(`[${j}] shot ${s.i} ${s.black ? 'card' : `${s.track} ${s.cam ?? 'chase'} at ${at}`}: ${n} frames (${clock()})`);
    for (let f = 0; f < n; f++) { await page.evaluate((x) => window.__film.frame(x), first); first = false; const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: draft ? 80 : 96, optimizeForSpeed: true }), jpg = Buffer.from(data, 'base64'); if (f === Math.floor(n / 2)) writeFileSync(piece(s, 'jpg'), jpg); if (!enc.stdin.write(jpg)) await new Promise((r) => enc.stdin.once('drain', r)); }
    enc.stdin.end(); await closed;
  }
  const all = await pcm(page); let from = 0; for (const s of gang) { const to = from + Math.round(Math.round(s.take * fps) / fps * 48000) * 8; writeFileSync(piece(s, 'f32'), all.subarray(from, to)); from = to; }
  await browser.close(); console.log(`[${j}] done (${clock()})`);
}));
if (opt.keep && !opt.assemble) { console.log('kept', shots.length, 'of', every.length, 'shots in', work, clock()); process.exit(0); } if (opt.assemble) { shots = every; const gone = every.filter((s) => !existsSync(piece(s, 'f32'))); if (gone.length) throw new Error('not filmed yet: ' + gone.map((s) => s.i).join(' ')); }
const n = shots.length, length = shots.reduce((a, s) => a + s.take, 0), ins = [], raw = (f) => ['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', f]; for (const s of shots) ins.push('-i', piece(s, 'mp4'), ...raw(piece(s, 'f32')));
const M = board.music; let tail = `${Array.from({ length: n }, (_, j) => `[${j * 2}:v][${j * 2 + 1}:a]`).join('')}concat=n=${n}:v=1:a=1[w][s];[w]scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p[v]`; // the colours every player expects
if (M && (!opt.only || opt.assemble)) { // the band plays on its own, in one piece
  const long = M.cuts ? Math.max(...M.cuts.map((c) => c[1])) + 1 : length - (M.from ?? 0), file = join(work, 'music.f32'); { const { browser, page } = await open(1); const len = await page.evaluate(async ([id, sec]) => { const { AudioEngine } = await import('/src/audio/audio.ts'), c = new OfflineAudioContext(2, Math.ceil(sec * 48000), 48000), e = new AudioEngine({ context: c }); e.setVolumes({ master: 1, music: 1, sfx: 0 }); await e.music.prepare(id); e.music.intensity(1); e.music.play(id, {}); await new Promise((r) => setTimeout(r, 300)); const b = await c.startRendering(), o = new Float32Array(b.length * 2); for (let k = 0; k < 2; k++) { const x = b.getChannelData(k); for (let i = 0; i < b.length; i++) o[i * 2 + k] = x[i]; } window.__pcm = new Uint8Array(o.buffer); return window.__pcm.length; }, [M.id, long]); const parts = []; for (let i = 0; i < len; i += 3 << 20) parts.push(Buffer.from(await page.evaluate(([a, b]) => window.__film.piece(a, b), [i, 3 << 20]), 'base64')); writeFileSync(file, M.cuts ? splice(Buffer.concat(parts), M.cuts) : Buffer.concat(parts)); await browser.close(); }
  ins.push(...raw(file)); tail += `;[${n * 2}:a]volume=${M.gain ?? 0.9},adelay=${Math.round((M.from ?? 0) * 1000)}:all=1,afade=t=out:st=${(length - (M.tail ?? 1.5)).toFixed(2)}:d=${M.tail ?? 1.5}[m];[s]volume=${M.sfx ?? 0.8}[e];[e][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95:level=0[a]`;
} else tail += ';[s]anull[a]';
ff([...ins, '-filter_complex', tail, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', draft ? 'veryfast' : 'slow', '-crf', draft ? '26' : '18', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '256k', out]);
if (draft) { const N = shots.length, cols = Math.min(5, N); ff(['-pattern_type', 'none', ...shots.flatMap((s) => ['-i', piece(s, 'jpg')]), '-filter_complex', `${shots.map((_, i) => `[${i}:v]scale=384:-1[p${i}]`).join(';')};${shots.map((_, i) => `[p${i}]`).join('')}concat=n=${N}:v=1:a=0,tile=${cols}x${Math.ceil(N / cols)}:padding=4[o]`, '-map', '[o]', '-frames:v', '1', out.replace(/\.\w+$/, '.jpg')].filter((x, i, l) => !(x === '-pattern_type' || l[i - 1] === '-pattern_type'))); }
if (!opt.keep) rmSync(work, { recursive: true, force: true }); console.log('wrote', out, `${length.toFixed(1)} s, ${clock()}`);
