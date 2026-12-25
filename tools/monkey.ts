// Monkeys at the keyboard: four cats with random presses among four bots, on every track. Nobody may crash the game, become not-a-number or get stuck for good.
//   node tools/monkey.ts [all|a,b] [races 3] [cc 150] [seconds 70]
import { existsSync } from 'node:fs';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { Vector3 } from 'three';
import { Rng } from '../src/core/rng.ts';
import { ROSTER } from '../src/cats/roster.ts';
import type { CatInput, CC, TrackDef } from '../src/core/types.ts';
import { RaceSim } from '../src/sim/race.ts';
import { TRACK_IDS } from '../src/track/infos.ts';

interface Job { id: string; seed: number; cc: number; sec: number }
if (isMainThread) {
  const [which = 'all', races = '3', cc = '150', sec = '70'] = process.argv.slice(2), ids = (which === 'all' ? TRACK_IDS : which.split(',')).filter((id) => existsSync(new URL(`../src/track/defs/${id}.ts`, import.meta.url)));
  const jobs: Job[] = ids.flatMap((id) => Array.from({ length: Number(races) }, (_, i) => ({ id, seed: 101 + i * 7, cc: Number(cc), sec: Number(sec) }))), out = new Map<string, string[]>(); for (const id of ids) out.set(id, []);
  await Promise.all(Array.from({ length: 6 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) { const job = j; await new Promise<void>((done) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: job }); w.on('message', (m: string) => out.get(job.id)!.push(m)); w.on('error', (e: Error) => out.get(job.id)!.push(`seed ${job.seed} CRASH ${e.message.slice(0, 160)} ${(e.stack ?? '').split('\n').slice(1, 3).join(' < ').slice(0, 260)}`)); w.on('exit', () => done()); }); } }));
  for (const [id, l] of out) { const bad = l.filter((x) => /CRASH|NaN|STUCK|LOST/.test(x)); console.log(`${id.padEnd(12)} ${bad.length ? '' : 'fine: '}${l.filter((x) => !bad.includes(x)).join(' | ')}`); for (const b of bad) console.log('    ' + b); }
} else {
  const job = workerData as Job, { track: def } = (await import(`../src/track/defs/${job.id}.ts`)) as { track: TrackDef }, track = def.build(), rng = new Rng(job.seed), players = [0, 1, 2, 3], notes: string[] = [];
  const R = new RaceSim(track, { mode: 'versus', trackId: job.id, cc: job.cc as CC, laps: 3, mirror: false, cats: Array.from({ length: 8 }, (_, i) => ROSTER[(job.seed + i) % ROSTER.length].id), players, items: 'normal', seed: job.seed });
  const none = (): CatInput => ({ throttle: 0, brake: 0, steer: 0, jump: false, drift: false, item: false, zoomies: false, lookBack: false }) as CatInput, inp: Record<number, CatInput> = { 0: none(), 1: none(), 2: none(), 3: none() }, next = players.map(() => 0);
  const right = new Vector3(), far = players.map(() => 0), since = players.map(() => 0); let falls = 0, bonks = 0;
  while (R.time < job.sec) {
    for (const p of players) if ((next[p] -= 1 / 120) <= 0) { next[p] = rng.range(0.05, 0.9); const i = inp[p]; i.throttle = rng.chance(0.85) ? 1 : 0; i.brake = rng.chance(0.1) ? 1 : 0; i.steer = rng.chance(0.45) ? 0 : rng.range(-1, 1); i.jump = rng.chance(0.4); i.drift = rng.chance(0.3); i.item = rng.chance(0.3); i.zoomies = rng.chance(0.1); }
    // the first two monkeys at least look where they are going
    for (const p of [0, 1]) { const c = R.cats[p], q = R.trackers[p].sample, f = c.h; right.crossVectors(f, c.up); const side = right.dot(q.tan); if (Math.abs(side) > 0.35 || f.dot(q.tan) < 0) inp[p].steer = side > 0 ? 1 : -1; }
    R.events.length = 0; R.step(inp); for (const e of R.events) { if (e.t === 'fall') falls++; if (e.t === 'bonk') bonks++; }
    for (let i = 0; i < 8; i++) { const c = R.cats[i]; if (!Number.isFinite(c.pos.x + c.pos.y + c.pos.z + c.spd + c.vel.x + c.h.x + c.up.x)) { notes.push(`NaN cat ${i} at ${R.time.toFixed(1)} s in ${c.state}`); R.time = 1e9; break; } }
    for (const p of [0, 1]) { const d = R.trackers[p].dist; if (d > far[p] + 6) { far[p] = d; since[p] = R.time; } else if (R.time - since[p] > 40 && since[p] >= 0) { const c = R.cats[p]; notes.push(`STUCK monkey ${p} seed ${job.seed} since ${since[p].toFixed(0)} s at [${c.pos.toArray().map((x) => x.toFixed(0)).join(', ')}] ${c.state}, route ${track.routes[R.trackers[p].route].id}`); since[p] = 1e9; } }
  }
  for (const n of notes) parentPort!.postMessage(n); parentPort!.postMessage(`${(far[0] / track.routes[0].length).toFixed(1)}/${(far[1] / track.routes[0].length).toFixed(1)} laps, ${falls} falls, ${bonks} bonks`);
}
