// How forgiving is a track? Somebody with a keyboard and no perfect timing drives it: leaps up to 0.18 s early or late, full left or full right, a wandering line.
//   node tools/human.ts <track|all> [cc 150] [runs 6] [sloppiness 1]
// Lists the places where that goes wrong more than now and then. Falls cost about 4 s, bumps about 1 s.
import { existsSync } from 'node:fs';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { ROSTER } from '../src/cats/roster.ts';
import type { CC, TrackDef } from '../src/core/types.ts';
import { RaceSim } from '../src/sim/race.ts';
import { TRACK_IDS } from '../src/track/infos.ts';

interface Job { id: string; cc: CC; seed: number; sloppy: number; force: number | null }
interface Spot { what: string; s: number; route: string; pos: number[] }
if (isMainThread) {
  const [which = 'all', cc = '150', runs = '6', sloppy = '1'] = process.argv.slice(2), ids = which === 'all' ? TRACK_IDS : which.split(','), found = ids.filter((id) => existsSync(new URL(`../src/track/defs/${id}.ts`, import.meta.url)));
  for (const id of found) {
    const jobs: Job[] = Array.from({ length: Number(runs) }, (_, i) => ({ id, cc: Number(cc) as CC, seed: 11 + i, sloppy: Number(sloppy), force: i % 2 ? null : 0 })); const out: { time: number; spots: Spot[]; job: Job }[] = [];
    await Promise.all(Array.from({ length: 3 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await new Promise<void>((done) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: j }); w.on('message', (m) => out.push(m)); w.on('error', (e: Error) => { console.log(id, 'failed:', e.message.slice(0, 200)); }); w.on('exit', () => done()); }); }));
    if (!out.length) continue; const laps = out.length * 2, places = new Map<string, { n: number; pos: number[]; runs: Set<number> }>(); let falls = 0, bumps = 0;
    for (const o of out) for (const s of o.spots) { if (s.what === 'fall') falls++; else bumps++; const k = `${s.what} near s ${Math.round(s.s / 25) * 25}${s.route === 'main' ? '' : ` on ${s.route}`}`, p = places.get(k) ?? { n: 0, pos: s.pos, runs: new Set<number>() }; p.n++; p.runs.add(o.job.seed); places.set(k, p); }
    const bad = [...places].filter(([k, p]) => p.runs.size >= 2 && (k.startsWith('fall') || p.n >= 3)).sort((a, b) => (b[0].startsWith('fall') ? 4 : 1) * b[1].n - (a[0].startsWith('fall') ? 4 : 1) * a[1].n);
    console.log(`${id.padEnd(12)} ${(out.reduce((s, o) => s + o.time, 0) / laps).toFixed(1)} s a lap, per lap ${(falls / laps).toFixed(2)} falls, ${(bumps / laps).toFixed(2)} bumps${bad.length ? '' : ', no bad spots'}`); for (const [k, p] of bad.slice(0, 8)) console.log(`    ${k} x${p.n} in ${p.runs.size} of ${out.length} runs, at [${p.pos.map((x) => x.toFixed(0)).join(', ')}]`);
  }
} else {
  const job = workerData as Job, { track: def } = (await import(`../src/track/defs/${job.id}.ts`)) as { track: TrackDef }, track = def.build(), spots: Spot[] = [];
  const R = new RaceSim(track, { mode: 'timetrial', trackId: job.id, cc: job.cc, laps: 2, mirror: false, cats: [ROSTER[job.seed % ROSTER.length].id], players: [], items: 'none', seed: job.seed }), bot = R.bots[0]!; (bot as unknown as { skill: number }).skill = 0.6; bot.sloppy = job.sloppy; bot.force = job.force;
  while (!R.over && R.time < 200) { R.events.length = 0; R.step({}); for (const e of R.events) if (e.t === 'fall' || e.t === 'splash' || e.t === 'bonk') { if (e.t === 'splash') continue; const t = R.trackers[0]; spots.push({ what: e.t === 'fall' ? 'fall' : 'bump', s: t.s, route: track.routes[t.route].id, pos: R.cats[0].pos.toArray() }); } }
  parentPort!.postMessage({ time: R.finishTime[0] || R.time, spots, job });
}
