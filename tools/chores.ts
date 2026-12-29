// While You Were Out: can everything on the slips be done? Robots go over the track with the real ChoreWatch looking on, driving the way a player
// does (the race does not know where they are going), three minutes each.
//   node tools/chores.ts <track|all> [--more] [--seeds 3]
// One table per track: item, needed, reached, verdict. `ok` = the watch ticked it, and when; `nearly` = three quarters of it; `NO` = change the item.
// A track takes 10 to 45 seconds, all of them some five minutes.
// For writers, --more also prints what else there is: every side route and what a robot gets out of it, the names of all things that fall over, and
// how far round the lap the pink notes hang.
import { existsSync } from 'node:fs';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { Vector3 } from 'three';
import { clamp, mod } from '../src/core/math.ts';
import { RF, type CatInput, type TrackData, type TrackDef } from '../src/core/types.ts';
import { CHORE_TIME, choresOf, ChoreWatch, learnSlip, type Chore, type SlipFile } from '../src/game/chores.ts';
import { placesOf } from '../src/game/places.ts';
import { RedDot } from '../src/game/reddot.ts';
import { Bot } from '../src/sim/ai.ts';
import type { Cat } from '../src/sim/cat.ts';
import { RaceSim } from '../src/sim/race.ts';
import { Tracker } from '../src/sim/route.ts';
import { DT, T } from '../src/sim/tuning.ts';
import { makeHit, World } from '../src/sim/world.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';

/** What a robot is up to. `force`: this side route every time (0 = never one, null = as it likes). `all`: goes for what it has not knocked over yet. `nap`: sits down on this side route, `from` so many units along it. */
interface Job { name: string; force: number | null; seed: number; proves?: number[]; wreck?: string; all?: boolean; careful?: boolean; dot?: boolean; claws?: boolean; nap?: number; from?: number; sulk?: boolean; vault?: boolean }
interface Report { job: Job; when: (number | null)[]; have: number[]; tally: string[]; yard: number[]; falls: number; chase: number }

/** Asks for the impossible, so it just counts. */
const YARD: Chore[] = ([{ kind: 'knock', n: 1e4 }, { kind: 'purrfect', n: 1e4 }, { kind: 'wall', cats: 1e6 }, { kind: 'wallOnce', cats: 1e6 }, { kind: 'air', seconds: 1e4 }, { kind: 'claws', n: 1e4 }, { kind: 'tricks', n: 1e4 }, { kind: 'rail', cats: 1e6 }, { kind: 'speed', cats: 1e6 }, { kind: 'bounce', n: 1e4 }, { kind: 'splash', n: 1e4 }, { kind: 'zoomies', n: 1e4 }] as const).map((c) => ({ id: c.kind, text: c.kind, short: c.kind, ...c }));
const SPECIAL = RF.AIR | RF.WALL_L | RF.WALL_R | RF.CLIMB | RF.RAIL, a = new Vector3(), b = new Vector3(), right = new Vector3(), DOWN = new Vector3(0, -1, 0), UP = new Vector3(0, 1, 0), wall = makeHit(), top = makeHit();

/** Looks for things to vault onto, whatever the road does: walls ahead with a top a leap can nearly reach. Takes the controls until it is up. */
class Vaulter {
  private mode: 'look' | 'run' | 'leap' = 'look'; private t = 0; private at = new Vector3(); private n = new Vector3(); private h = 0; private held = false;
  private readonly R: RaceSim; private readonly cat: Cat;
  constructor(R: RaceSim) { this.R = R; this.cat = R.cats[0]; }
  /** Seconds a held leap needs to come down (or up) to where the paws are 1.3 below a ledge of this height. */
  private when(h: number): number { const y = Math.min(h - 1.3, 4.2); return 22 / 56 + Math.sqrt(Math.max(0, 4.32 - y) / 28); }
  private look(): boolean {
    let best = 0;
    for (let k = -4; k <= 4; k++) {
      b.copy(this.cat.h).applyAxisAngle(this.cat.up, k * 0.16); a.copy(this.cat.pos).addScaledVector(this.cat.up, 0.9); if (!this.R.world.ray(a, b, 34, wall) || wall.mover >= 0 || Math.abs(wall.n.y) > 0.3 || wall.surf.type === 'kill' || wall.surf.type === 'water' || wall.n.dot(b) > -0.6) continue;
      a.copy(wall.p).addScaledVector(wall.n, -0.7); a.y = this.cat.pos.y + 7; if (!this.R.world.ray(a, DOWN, 7, top) || top.back || top.n.y < 0.8 || top.surf.type === 'water' || top.surf.type === 'kill') continue; const h = top.p.y - this.cat.pos.y; if (h < 1.5 || h > 5.7) continue;
      a.copy(this.cat.pos).addScaledVector(UP, h + 1); if (this.R.world.ray(a, b, wall.t + 1, top)) continue; // something overhead in between
      const need = this.when(h) * Math.max(18, this.cat.speed); if (wall.t < need + 1) continue; const score = 1 / (1 + Math.abs(k)) + 6 / wall.t; if (score > best) { best = score; this.at.copy(wall.p); this.n.copy(wall.n); this.h = h; }
    }
    return best > 0;
  }
  drive(inp: CatInput, calm: boolean): void {
    const cat = this.cat; this.t += DT; if (this.mode === 'look') { if (!calm || cat.state !== 'ground' || cat.speed < 16 || this.t < 0.06) return; this.t = 0; if (!this.look()) return; this.mode = 'run'; }
    if (cat.state === 'mantle' || cat.state === 'respawn' || cat.state === 'climb' || cat.state === 'stun' || this.t > 2.6) { this.mode = 'look'; this.t = -0.4; return; }
    a.copy(this.at).sub(cat.pos); a.y = 0; const gap = -a.dot(this.n), s = a.dot(right.crossVectors(cat.h, cat.up)); inp.steer = clamp(Math.atan2(s, a.dot(cat.h)) * 5, -1, 1); inp.drift = false; inp.throttle = 1; inp.brake = 0;
    if (this.mode === 'run') { if (cat.state !== 'ground') { this.mode = 'look'; return; } inp.jump = gap <= -this.n.dot(cat.h) * cat.speed * this.when(this.h) + 0.55; if (inp.jump) { this.mode = 'leap'; this.t = 0; this.held = true; } return; }
    if (cat.state === 'ground' && this.t > 0.15) { this.mode = 'look'; this.t = -0.2; return; } if (cat.vel.y < 1.6) this.held = false; inp.jump = this.held || (cat.ledgeEta >= 0 && cat.ledgeEta < 0.07);
  }
}

function run(track: TrackData, list: readonly Chore[], job: Job): Report {
  const R = new RaceSim(track, { mode: 'chores', trackId: track.info.id, cc: 100, laps: 99, mirror: false, cats: ['biscuit'], players: [0], items: 'none', seed: job.seed }), cat = R.cats[0];
  const own = new Tracker(track, cat.pos, R.ctx), bot = new Bot(cat, own, 1, job.seed); bot.force = job.force; // knows where it is going; the race can only guess, as with a person
  const view = Object.create(R) as RaceSim; view.rescue = (i) => { if (!napping) R.rescue(i); }; let napping = false; // robots call for help when they have been sitting around
  const watch = new ChoreWatch(track, list, []), yard = new ChoreWatch(track, YARD, []), vaulter = job.vault ? new Vaulter(R) : null, dot = job.dot ? new RedDot(track, job.seed) : null; const when: (number | null)[] = list.map((_, i) => (watch.gone[i] ? NaN : null)); let falls = 0, seen = 0, chase = NaN, spin = 0, rest = 0; const had = job.all ? new Set<number>() : null;
  const reachable = (p: Vector3, far: number, wide: number): number => { a.copy(p).sub(cat.pos); const f = a.dot(cat.h), s = a.dot(right.crossVectors(cat.h, cat.up)); return f > 0.5 && f < far && Math.abs(s) < Math.max(1.5, f * wide) && Math.abs(a.dot(cat.up)) < 2 ? f : -1; };
  const toward = (inp: CatInput, p: Vector3): void => { a.copy(p).sub(cat.pos); const f = a.dot(cat.h), s = a.dot(right.crossVectors(cat.h, cat.up)), need = (2 * Math.sin(clamp(Math.atan2(s, f), -1.5, 1.5)) * Math.max(8, cat.speed)) / Math.max(4, Math.hypot(f, s)); inp.steer = clamp(need / T.turnFast, -1, 1); inp.drift = false; };
  while (R.time < CHORE_TIME && !watch.over) {
    const inp = bot.step(DT, view), q = own.sample, calm = cat.state === 'ground' && !(q.flags & SPECIAL) && ![4, 8, 12, 16].some((d) => bot.guide.ahead(d).flags & SPECIAL);
    if (R.time > 0 && calm) {
      if (dot && dot.light > 0.3 && reachable(dot.pos, 45, 1.2) > 0) toward(inp, dot.pos);
      if (job.wreck !== undefined) { let best = 26, at: Vector3 | null = null; for (const [i, k] of R.knocks.entries()) { if (k.state !== 'rest' || !k.kind.includes(job.wreck) || had?.has(i)) continue; const f = reachable(k.pos, best, 0.7), s = Math.abs(a.dot(right)); if (f > 0 && s < q.halfWidth + 3) { best = f; at = k.pos; } } if (at) toward(inp, at); }
      if (job.careful) for (const k of R.knocks) { if (k.state !== 'rest') continue; const f = reachable(k.pos, 15, 0); if (f < 0) continue; const s = a.dot(right); if (Math.abs(s) < k.r + 2) { inp.steer = s > 0 ? -1 : 1; inp.drift = false; } }
      if (job.claws && (spin > 0 || (q.halfWidth > 6 && cat.speed > 14))) { spin = cat.tier === 3 && cat.driftT > 0.2 ? -0.4 : cat.drift !== 0 || spin === 0 ? 1 : spin; inp.steer = 1; inp.throttle = 0.12; inp.brake = 0; inp.drift = spin > 0; if (spin < 0) spin = 0; }
      napping = false; if (job.nap !== undefined && rest < 12 && (job.nap === 0 || (own.route === job.nap && own.i * track.routes[job.nap].spacing > (job.from ?? 18)))) { napping = true; inp.throttle = 0; inp.brake = cat.spd > 1 ? 1 : 0; inp.steer = 0; inp.drift = inp.jump = false; if (cat.speed < 0.7) rest += DT; }
    }
    if (vaulter && R.time > 0) vaulter.drive(inp, calm); if (job.sulk && R.time > 0) inp.jump = false;
    R.step({ 0: inp }); let put = false; for (const e of R.events) { if (e.t === 'fall') falls++; else if (e.t === 'respawn') put = true; else if (e.t === 'knock') had?.add(e.index); }
    if (put) own.put(R.trackers[0].route, R.trackers[0].i); else if (R.time >= 0) own.update(cat.pos, cat.state === 'ground' || cat.state === 'rail' || cat.state === 'wallrun', DT, cat.state === 'rail');
    if (dot) { if (dot.chased > 0 && !seen) seen = R.time; if (dot.step(R, DT)) { watch.caught(); if (Number.isNaN(chase)) chase = R.time - seen; } }
    watch.step(R, R.events, DT); yard.step(R, R.events, DT); for (const i of watch.fresh) if (when[i] === null) when[i] = R.time; R.events.length = 0;
    if (dot?.caught && R.time > seen + chase + 0.5) break;
  }
  return { job, when, have: [...watch.have], tally: [...watch.tally], yard: [...yard.have], falls, chase };
}

const clock = (t: number): string => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, n0 = (x: number): string => String(Math.floor(x + 1e-6));

/** A slip in a file of its own has to be fetched here: chores.ts can only do that inside the game. */
async function fetchSlip(id: string): Promise<void> { const at = new URL(`../src/game/chores/${id}.ts`, import.meta.url); if (existsSync(at) && !['alley', 'catnip'].includes(id)) learnSlip(id, (await import(at.href)) as SlipFile); }

if (!isMainThread) {
  await fetchSlip(workerData as string);
  const { track: def } = (await import(`../src/track/defs/${defFile(workerData as string)}.ts`)) as { track: TrackDef }, track = def.build(), list = choresOf(workerData as string);
  parentPort!.on('message', (job: Job) => parentPort!.postMessage(run(track, list, job)));
} else {
  const args = process.argv.slice(2), which = args.find((x) => !x.startsWith('--') && !/^\d+$/.test(x)) ?? 'all', more = args.includes('--more'), seeds = args.includes('--seeds') ? Number(args[args.indexOf('--seeds') + 1]) : 3; let bad = 0;
  for (const id of which === 'all' ? TRACK_IDS : which.split(',')) {
    await fetchSlip(id); const t0 = performance.now(), list = choresOf(id), { track: def } = (await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: TrackDef }, track = def.build();
    const open = track.routes.flatMap((r, k) => (k && r.when !== 'final' ? [k] : [])), jobs: Job[] = [{ name: 'main road', force: 0, seed: 1 }, { name: 'as it likes', force: null, seed: 2 }];
    // Only what this slip needs, unless somebody wants to know everything.
    const route = (id: string): number => track.routes.findIndex((r) => r.id === id), sums = list.flatMap((c, i) => (['wall', 'wallOnce', 'air', 'rail', 'speed', 'purrfect', 'tricks', 'bounce', 'zoomies', 'lap'].includes(c.kind) ? [i] : []));
    list.forEach((c, i) => { if ((c.kind === 'route' || c.kind === 'sardine') && open.includes(route(c.route))) jobs.push({ name: c.route, force: route(c.route), seed: 3, proves: [i] }); });
    for (const k of open) if (!jobs.some((j) => j.force === k)) jobs.push({ name: track.routes[k].id, force: k, seed: 3, proves: sums });
    list.forEach((c, i) => {
      const proves = [i];
      if (c.kind === 'knock' || c.kind === 'knockAll') for (const force of [0, ...open]) jobs.push({ name: `wrecking${force ? `, ${track.routes[force].id}` : ''}`, force, seed: 4, wreck: c.prop ?? '', all: c.kind === 'knockAll', proves });
      if (c.kind === 'good') for (let s = 0; s < 3; s++) jobs.push({ name: 'careful', force: 0, seed: 5 + s, careful: true, proves });
      if (c.kind === 'claws') jobs.push({ name: 'in circles', force: 0, seed: 8, claws: true, proves });
      if (c.kind === 'dot') for (let s = 1; s <= seeds; s++) jobs.push({ name: `chase ${s}`, force: 0, seed: s, dot: true });
      if (c.kind === 'nap') { const k = c.route ? route(c.route) : 0; if (k >= 0) jobs.push({ name: 'sitting', force: k, seed: 9, nap: k, proves }); if (k > 0) { const r = track.routes[k], off = r.samples.findIndex((q) => track.routes[0].samples.every((m) => m.pos.distanceTo(q.pos) > m.halfWidth + 1)); jobs.push({ name: 'sitting farther on', force: k, seed: 9, nap: k, from: Math.max(18, off * r.spacing - 6), proves }); } } // some side routes share their first steps with the main road, where sitting does not count yet; braking takes some 9 units
      if (c.kind === 'splash') jobs.push({ name: 'never leaps', force: 0, seed: 10, sulk: true, proves }, { name: 'leaps at everything', force: 0, seed: 11, vault: true, proves }, ...open.map((force) => ({ name: `never leaps, ${track.routes[force].id}`, force, seed: 10, sulk: true, proves })), ...[20, 23].map((seed) => ({ name: `leaps at everything (${seed})`, force: 0, seed, vault: true, proves }))); // some water lies only beside a side route, and some only the clumsiest fall into
    });
    // The one that leaps at everything also finds the walls that no route tells of.
    if (more || list.some((c) => ['purrfect', 'wall', 'wallOnce'].includes(c.kind))) for (const force of [0, null]) jobs.push({ name: `vaulting${force === 0 ? '' : ', as it likes'}`, force, seed: 11, vault: true, proves: sums });
    const out: Report[] = [], queue = [...jobs]; let failed = '';
    /** Items somebody has done already need no more robots. */
    const needless = (j: Job): boolean => !more && !!j.proves && j.proves.every((i) => out.some((r) => r.when[i] !== null));
    await Promise.all(Array.from({ length: Math.min(3, queue.length) }, () => new Promise<void>((done) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: id }), next = (): void => { let j = queue.shift(); while (j && needless(j)) j = queue.shift(); if (j) w.postMessage(j); else { void w.terminate(); done(); } };
      w.on('message', (r: Report) => { out.push(r); next(); }); w.on('error', (e: Error) => { failed = e.message; done(); }); next();
    })));
    out.sort((x, y) => jobs.findIndex((j) => j.name === x.job.name && j.wreck === x.job.wreck) - jobs.findIndex((j) => j.name === y.job.name && j.wreck === y.job.wreck));
    console.log(`\n${track.info.name.toUpperCase()} (${id}), ${out.length} robots, ${((performance.now() - t0) / 1000).toFixed(0)} s${failed ? `  FAILED: ${failed}` : ''}`);
    const wrong: string[] = []; if (list.length !== 6 && id !== 'school') wrong.push(`${list.length} items instead of 6`); if (new Set(list.map((c) => c.id)).size !== list.length) wrong.push('two items share an id'); if (list.filter((c) => c.kind === 'dot').length > 1) wrong.push('one red dot is enough');
    for (const c of list) { if (c.text.length > 36) wrong.push(`${c.id}: text has ${c.text.length} letters, 36 fit`); if (c.short.length > 18) wrong.push(`${c.id}: short has ${c.short.length} letters, 18 fit`); if (/[.!—]$/.test(c.text)) wrong.push(`${c.id}: no full stop`); }
    list.forEach((c, i) => {
      const ok = out.filter((r) => r.when[i] !== null && !Number.isNaN(r.when[i])).sort((x, y) => x.when[i]! - y.when[i]!), gone = out.some((r) => Number.isNaN(r.when[i] as number)); let best = out[0]; for (const r of out) if (r.have[i] > best.have[i]) best = r;
      const need = c.kind === 'knockAll' ? track.knockables.filter((k) => k.kind.includes(c.prop)).length : 'n' in c ? c.n : 'cats' in c ? c.cats : 'seconds' in c ? c.seconds : 1, counts = !['route', 'sardine', 'good', 'dot', 'lap'].includes(c.kind);
      const chases = out.filter((r) => !Number.isNaN(r.chase)).map((r) => `${r.chase.toFixed(0)} s`), tried = out.filter((r) => r.job.dot).length;
      const yard = counts && c.kind !== 'nap' && c.kind !== 'knockAll' && !('prop' in c && c.prop) ? Math.max(...out.map((r) => r.yard[YARD.findIndex((y) => y.kind === c.kind)])) : 0;
      const reached = c.kind === 'dot' ? (chases.length ? `in ${chases.join(', ')}` : '-') : counts ? `${c.kind === 'air' ? Math.max(yard, best.have[i]).toFixed(1) : n0(Math.max(yard, best.have[i]))}` : ok.length ? 'yes' : '-';
      const verdict = gone ? 'NO SUCH PLACE OR THING' : c.kind === 'dot' ? (chases.length === tried ? 'ok' : chases.length ? `nearly (${chases.length} of ${tried} chases)` : 'NO') : ok.length ? `ok, at ${clock(ok[0].when[i]!)} by "${ok[0].job.name}"${ok.length > 1 ? ` and ${ok.length - 1} more` : ''}` : counts && best.have[i] >= need * 0.75 ? 'nearly' : 'NO';
      if (!verdict.startsWith('ok')) bad++;
      console.log(`  ${c.text.padEnd(36)} ${c.kind.padEnd(9)} ${(counts ? String(need) : 'route' in c ? c.route ?? '' : c.kind === 'lap' ? clock(c.seconds) : '').padEnd(11)} ${reached.padEnd(18)} ${verdict}`);
    });
    for (const s of wrong) { bad++; console.log(`  ! ${s}`); }
    if (more) {
      console.log(`  -- three minutes of a robot of skill 1 --\n     ${'by way of'.padEnd(26)}${['knock', 'purrf.', 'wall', 'w.once', 'air', 'tricks', 'rail', 'speed', 'bounce', 'splash', 'zoom.', 'falls'].map((x) => x.padStart(7)).join('')}`);
      for (const r of out) if (!r.job.dot && !r.job.claws && r.job.nap === undefined) console.log(`     ${r.job.name.padEnd(26)}${[0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11].map((k) => (k === 4 ? r.yard[k].toFixed(1) : n0(r.yard[k])).padStart(7)).join('')}${String(r.falls).padStart(7)}`);
      const kinds = new Map<string, number>(); for (const k of track.knockables) { const word = k.kind.replace(/#.*$/, '').replace(/[-\d.]+$/, ''); kinds.set(word, (kinds.get(word) ?? 0) + 1); }
      console.log(`  -- things: ${[...kinds].sort((x, y) => y[1] - x[1]).map(([k, n]) => `${n} ${k}`).join(', ') || 'none at all'}`);
      const S = track.routes[0].samples, watch = new ChoreWatch(track, list, []), world = new World(track), lap = (p: Vector3): string => { let best = 0; S.forEach((s, i) => { if (s.pos.distanceToSquared(p) < S[best].pos.distanceToSquared(p)) best = i; }); return `${((best / S.length) * 100).toFixed(0)}%`; };
      console.log(`  -- pink notes: ${list.map((c, i) => `${c.short} (${placesOf(track, world, c, watch.trails[i]).map((p) => lap(p.pos)).join(', ') || 'none'})`).join(', ')}`);
      console.log(`  -- side routes: ${open.map((k) => `${track.routes[k].id} (${track.routes[k].length.toFixed(0)} units, from ${((mod(track.routes[k].from, track.routes[0].length) / track.routes[0].length) * 100).toFixed(0)}% of the lap)`).join(', ')}`);
    }
  }
  console.log(bad ? `\n${bad} to look at.` : '\nEverything can be done.');
}
