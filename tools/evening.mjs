// A whole evening in the real game: from the title through the menus with real keys into a grand prix, four races with a robot at the paws, results,
// standings, podium, the last scene where there is one, and back to the menu. Everything a player sees between the races, for every cup.
//
//   node tools/evening.mjs [all | saucer,alley,ninelives,catnip,sunbeam,reddot,spotlight,moonbeam] [--side front|back|both] [--cc 150] [--jobs 2]
//                          [--players 2] [--skill 0.97] [--out folder] [--size 1280x720] [--save file.json (what somebody has already done)]
//
// Prints a line per race (how long it took to open, the slowest picture of the first seconds, whether the song was ready at GO, the place, who did not finish, what is in the graphics
// card's memory) and every error of the page. With --out it leaves pictures of each screen. The races are fast-forwarded; everything around them runs
// in real time. Exit code 1 if anything went wrong.
import { mkdirSync, readFileSync } from 'node:fs';
import { browse } from './browser.mjs';

const args = process.argv.slice(2), opt = {}, pos = []; for (let i = 0; i < args.length; i++) if (args[i].startsWith('--')) opt[args[i].slice(2)] = args[i + 1]?.startsWith('--') === false ? args[++i] : true; else pos.push(args[i]);
const CUPS = ['saucer', 'alley', 'ninelives', 'catnip', 'sunbeam', 'reddot', 'spotlight', 'moonbeam'], cups = !pos.length || pos[0] === 'all' ? CUPS : pos[0].split(','), sides = { front: [false], back: [true] }[opt.side ?? 'front'] ?? [false, true];
const base = opt.base || process.env.ZOOMIES_URL || 'http://127.0.0.1:5199', cc = Number(opt.cc ?? 150), [w, h] = String(opt.size ?? '1280x720').split('x').map(Number), people = Number(opt.players ?? 1), skill = Number(opt.skill ?? 0.97);
if (opt.out) mkdirSync(opt.out, { recursive: true });

/** Plays one cup on one side. Returns what was wrong with it. */
async function evening(cup, back) {
  const name = `${cup}${back ? ' (Backside)' : ''}`, wrong = [], lines = [], say = (s) => lines.push(s), browser = await browse({ viewport: { width: w, height: h } }), { page } = browser, t0 = Date.now(); let shots = 0;
  page.on('pageerror', (e) => wrong.push(`page error: ${String(e.stack || e.message).split('\n').slice(0, 3).join(' | ')}`)); page.on('console', (m) => { if (m.type() === 'error') wrong.push(`console: ${m.text().slice(0, 300)}`); });
  const nap = (ms) => page.waitForTimeout(ms), shot = async (what) => { if (opt.out) await page.screenshot({ path: `${opt.out}/${cup}${back ? '-b' : ''}-${String(++shots).padStart(2, '0')}-${what}.jpg`, type: 'jpeg', quality: 82 }); };
  /** Which screen is up: the class of the topmost one, or "" in a race. */
  const now = () => page.evaluate(() => { const g = window.__game, t = g.ui.top(), c = t ? [...t.el.classList].filter((x) => x !== 'scr' && x !== 'gone')[0] : ''; return { screen: c, reveal: !!g.ui.reveal, idle: !g.busy && !g.ui.iris.busy, phase: g.session?.phase ?? '', scene: g.scene, finale: !!g.finale, box: g.crate?.live ? (g.crate.tussle?.phase ?? g.crate.phase) : '', her: !!g.crate?.tussle }; });
  const until = async (what, ok, ms = 60000) => { const t = Date.now(); for (;;) { const x = await now(); if (ok(x)) return x; if (Date.now() - t > ms) throw new Error(`waited ${ms / 1000} s for ${what}, but there is "${x.screen}" (${JSON.stringify(x)})`); await nap(60); } };
  const press = async (key) => { await page.keyboard.press(key, { delay: 40 }); await nap(120); };
  if (opt.save) await page.addInitScript((save) => { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', '1'); localStorage.setItem('zoomies.save', save); } }, readFileSync(opt.save, 'utf8'));
  try {
    await page.goto(`${base}/?verbose`, { waitUntil: 'load', timeout: 90000 }); await page.waitForFunction(() => window.__ready, null, { timeout: 240000, polling: 100 }); say(`the title after ${((Date.now() - t0) / 1000).toFixed(1)} s`); await shot('title');
    await page.evaluate(([cc, skill, people]) => { const g = window.__game, show = g.ui.show.bind(g.ui); g.ui.show = (n, d) => { if (n === 'results') window.__results = d; return show(n, d); }; g.robots = skill; g.save.last.cc = cc; if (people > 1) g.save.last.menu = 'split'; }, [cc, skill, people]);
    await press('Enter'); await until('the main menu', (x) => x.screen === 'main' && x.idle); await nap(700); await shot('menu'); await press('Enter'); await until('the cats', (x) => x.screen === 'cats' && x.idle); await nap(500); await shot('cats');
    if (people > 1) for (let i = 0; i < 12; i++) { // whoever has chosen split screen sits on the sofa already
      const [left, right] = await page.evaluate(() => [0, 1].map((l) => window.__game.ui.top().slots.find((s) => s.device.layout === l)?.picked ?? false)); if (left && right) { await shot('two'); await press('Space'); break; } await press(left ? 'Enter' : 'Space'); await nap(250);
    } else await press('Enter');
    await until('the cups', (x) => x.screen === 'tracks' && x.idle, 15000); await nap(500);
    if (people > 1 && !(await page.evaluate(() => window.__game.ui.top().byCup))) await page.evaluate(() => { const g = window.__game; g.ui.splitCup = true; g.ui.top().byCup = true; g.ui.top().build(); g.ui.nav.focus(g.ui.top().first()); });
    if (back) await page.evaluate(([cup, cc]) => { const { save } = window.__game; if (!save.cupOpen(cup, cc, true)) { save.data.cups[`${cup}|${cc}`] = { trophy: 'gold', stars: 1, points: 40 }; save.touch(); } }, [cup, cc]); // the Backsides are behind a gold trophy
    if (back !== await page.evaluate(() => window.__game.ui.top().over)) { await press('c'); await nap(900); } if (back !== await page.evaluate(() => window.__game.ui.top().over)) throw new Error('the shelf does not turn over');
    for (let i = 0; i < 10 && await page.evaluate(() => window.__game.ui.top().cup) !== cup; i++) { await press('ArrowRight'); await nap(120); } if (await page.evaluate(() => window.__game.ui.top().cup) !== cup) throw new Error('this cup is not on the shelf'); await shot('cup'); await press('Enter');
    for (let race = 1; ; race++) {
      const t1 = Date.now(); await until('the start line', (x) => x.scene === 'race' && x.idle && x.screen === '' && (x.phase === 'flyover' || x.phase === 'race'), 120000); const open = (Date.now() - t1) / 1000, about = await page.evaluate(() => { const g = window.__game; return { id: g.loaded.id, name: g.loaded.track.info.name, of: g.cup?.order.length ?? 1, laps: g.session.race.cfg.laps }; });
      await nap(700); await shot(`${about.id}-1-flyover`); await press('Enter'); await press('Enter'); await until('the countdown', (x) => x.phase === 'race', 20000);
      const slow = await page.evaluate(() => new Promise((done) => { const g = window.__game, t = performance.now(), d = []; let was = 0, song = null; const f = (n) => { if (was) d.push(n - was); was = n; if (song === null && g.audio.music?.song === g.loaded.track.info.music) song = g.session.race.time; if (performance.now() - t < 5500) requestAnimationFrame(f); else { d.sort((a, b) => b - a); done({ worst: d[0], mean: d.reduce((a, x) => a + x, 0) / d.length, song }); } }; requestAnimationFrame(f); })); await shot(`${about.id}-2-start`);
      // fast forward, with a few pictures on the way
      const ran = await page.evaluate(async () => { const g = window.__game, s = g.session, r = s.race, mine = r.cfg.players; let n = 0; while (!mine.every((i) => r.finished[i]) && r.time < 600 && n++ < 400) { s.skip(1.5); await new Promise((q) => setTimeout(q, 0)); if (r.hud(mine[0]).lap >= r.cfg.laps && r.cfg.laps > 1) break; } return { time: r.time, done: mine.every((i) => r.finished[i]) }; });
      let end = ran; if (!ran.done) { await nap(500); await shot(`${about.id}-3-last-lap`); end = await page.evaluate(async () => { const g = window.__game, s = g.session, r = s.race, mine = r.cfg.players; let n = 0; while (!mine.every((i) => r.finished[i]) && r.time < 600 && n++ < 400) { s.skip(1.5); await new Promise((q) => setTimeout(q, 0)); } return { time: r.time, done: mine.every((i) => r.finished[i]) }; }); } // asked of the race itself: a moment later the session holds a new one, for the replay
      if (!end.done) wrong.push(`${about.name}: the robot has not come home after ${end.time.toFixed(0)} s`);
      await until('the results', (x) => x.screen === 'results' && x.idle, 60000); await nap(1600); await shot(`${about.id}-4-results`);
      const x = await page.evaluate(() => { const g = window.__game, m = g.gfx.gl.info.memory, { results: list, players } = window.__results, mine = list.find((y) => y.cat === players[0]); return { place: mine?.place, time: mine?.time, lost: list.filter((y) => y.dnf).length, geo: m.geometries, tex: m.textures, heap: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6) }; });
      say(`${String(race)}. ${about.name.padEnd(22)} opened in ${open.toFixed(1).padStart(4)} s, worst picture ${slow.worst.toFixed(0).padStart(4)} ms, mean ${slow.mean.toFixed(1)} ms, song ${slow.song === null ? 'MORE THAN 2 s LATE' : slow.song > 0.4 ? `${slow.song.toFixed(1)} s late` : 'at GO'}, place ${x.place ?? '?'} in ${x.time?.toFixed(1) ?? '?'} s${x.lost > 0 ? `, ${x.lost} not finished` : ''}   [${x.geo} shapes, ${x.tex} pictures, ${x.heap} MB]`);
      await press('Enter'); if (people === 1 || about.of > 1) { await until('the standings', (y) => y.screen === 'standings' && y.idle, 20000); await nap(1500); await shot(`${about.id}-5-standings`); await press('Enter'); }
      if (race >= about.of) break;
    }
    await until('the podium', (x) => x.screen === 'podium' && x.idle, 60000); await nap(2500); await shot('podium'); let last = false, boxed = false, cats = 0, wasIn = '';
    // whatever has been won is shown first, and after the last cup there is the way home
    for (let i = 0; i < 60; i++) {
      const x = await now(); if (x.screen === 'main' && !x.reveal) break; /* also while it is still opening: one more Enter would start the next race */ if (!x.box) wasIn = ''; if (x.box) { const who = x.her ? 'Meowna' : 'a cat'; if (wasIn !== who) { say(`${who} in a box`); wasIn = who; if (!x.her) cats++; } if (x.her) boxed = true; await shot(`box-${x.box}`); for (let k = 0; k < 10; k++) { await page.keyboard.press('Space'); await nap(50); } continue; } // it ends by itself, and always the same way
      if (x.reveal) await shot(`won-${i}`); if (x.finale && !last) { last = true; for (const s of [6, 14, 14]) { await nap(s * 1000); await shot('way-home'); } } if (x.finale) await press('Escape'); else if (x.reveal || x.screen === 'podium') await press('Enter'); /* never between two screens: that Enter would land on the main menu and start the next race */ await nap(900);
    }
    await until('the main menu again', (x) => x.screen === 'main', 30000); say(`home again${last ? ', after the last scene' : ''}`);
    const her = await page.evaluate((cup) => { const { data } = window.__game.save, won = Object.entries(data.cups).some(([k, c]) => k.startsWith(cup) && c.trophy); return { due: won && ['sunbeam', 'reddot', 'spotlight', 'moonbeam'].includes(cup), there: window.__game.save.catUnlocked('meowna'), boxed: data.boxed }; }, cup); if (her.due !== boxed || her.there !== boxed || her.boxed !== (boxed ? 1 : 0)) wrong.push(`the box: ${JSON.stringify(her)}, seen: ${boxed}`);
  } catch (e) { wrong.push(`stopped: ${e.message.split('\n')[0]}`); await shot('stopped').catch(() => undefined); } finally { await browser.close().catch(() => undefined); }
  console.log(`\n== ${name}, ${cc} cc${people > 1 ? `, ${people} players` : ''}: ${wrong.length ? `${wrong.length} THINGS WRONG` : 'fine'} (${((Date.now() - t0) / 60000).toFixed(1)} min)`); for (const l of lines) console.log(`   ${l}`); for (const x of [...new Set(wrong)]) console.log(`   ! ${x}`); return wrong.length;
}

const jobs = cups.flatMap((c) => sides.map((b) => [c, b])); let bad = 0; await Promise.all(Array.from({ length: Math.min(jobs.length, Number(opt.jobs ?? 2)) }, async () => { while (jobs.length) { const [c, b] = jobs.shift(); bad += await evening(c, b); } })); process.exit(bad ? 1 : 0);
