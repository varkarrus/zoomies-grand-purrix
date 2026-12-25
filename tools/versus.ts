// How would people do against the bots? Three imaginary players race a full field at every speed class.
//   node tools/versus.ts [tracks: all | a,b,c] [races per cell 2] [cc: 50,100,150]
// beginner: late and early leaps, no drifting plan, wandering line. average: some of that. good: tidy, but human. Prints the average place out of eight and the gap to the winner.
import { existsSync } from 'node:fs';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { ROSTER } from '../src/cats/roster.ts';
import type { CC, TrackDef } from '../src/core/types.ts';
import { Bot } from '../src/sim/ai.ts';
import { RaceSim } from '../src/sim/race.ts';
import { TRACK_IDS } from '../src/track/infos.ts';

interface Job { id: string; cc: CC; who: number; seed: number }
const WHO: { name: string; skill: number; sloppy: number }[] = [{ name: 'beginner', skill: 0.3, sloppy: 1.6 }, { name: 'average', skill: 0.6, sloppy: 0.9 }, { name: 'good', skill: 0.92, sloppy: 0.35 }];
if (isMainThread) {
  const [which = 'all', races = '2', ccs = '50,100,150'] = process.argv.slice(2), ids = (which === 'all' ? TRACK_IDS.filter((x) => x !== 'school') : which.split(',')).filter((id) => existsSync(new URL(`../src/track/defs/${id}.ts`, import.meta.url)));
  const classes = ccs.split(',').map(Number) as CC[], jobs: Job[] = []; for (const cc of classes) for (let who = 0; who < WHO.length; who++) for (const id of ids) for (let r = 0; r < Number(races); r++) jobs.push({ id, cc, who, seed: 5 + r * 13 + who });
  const out: { job: Job; place: number; gap: number; spread: number; items: number }[] = []; await Promise.all(Array.from({ length: 4 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await new Promise<void>((done) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: j }); w.on('message', (m) => { out.push(m); if (process.argv.includes('--verbose')) console.log(`  ${j!.cc} ${j!.id} ${WHO[j!.who].name}: ${m.place}, ${m.gap.toFixed(1)} s`); }); w.on('error', (e: Error) => console.log(`! ${j!.id}: ${e.message.slice(0, 120)}`)); w.on('exit', () => done()); }); }));
  const avg = (l: number[]) => l.reduce((s, x) => s + x, 0) / Math.max(1, l.length);
  for (const cc of classes) console.log(`${String(cc).padStart(3)} cc  ${WHO.map((w, k) => { const l = out.filter((o) => o.job.cc === cc && o.job.who === k); return `${w.name}: place ${avg(l.map((o) => o.place)).toFixed(1)} (${l.map((o) => o.place).sort().join('')}), ${avg(l.map((o) => o.gap)).toFixed(1)} s behind`; }).join('   ')}   | field spread ${avg(out.filter((o) => o.job.cc === cc).map((o) => o.spread)).toFixed(1)} s`);
} else {
  const job = workerData as Job, { track: def } = (await import(`../src/track/defs/${job.id}.ts`)) as { track: TrackDef }, track = def.build(), who = WHO[job.who], cats = ROSTER.map((c) => c.id).sort((x, y) => ((x.length * 7 + x.charCodeAt(1) * job.seed) % 31) - ((y.length * 7 + y.charCodeAt(1) * job.seed) % 31)).slice(0, 8);
  const R = new RaceSim(track, { mode: 'gp', trackId: job.id, cc: job.cc, laps: 3, mirror: false, cats, players: [0], items: 'normal', seed: job.seed }), me = new Bot(R.cats[0], R.trackers[0], who.skill, job.seed); me.sloppy = who.sloppy;
  while (!R.finished[0] && R.time < 420) { R.events.length = 0; R.step(R.bots[0] ? {} : { 0: me.step(1 / 120, R) }); } while (!R.over && R.time < 460 && R.finished.filter(Boolean).length < 2) { R.events.length = 0; R.step({}); }
  const res = R.results(), mine = res.find((r) => r.cat === 0)!; parentPort!.postMessage({ job, place: mine.place, gap: mine.time - Math.min(...res.filter((r) => r.cat !== 0).map((r) => r.time)), spread: Math.max(...res.map((r) => r.time)) - Math.min(...res.map((r) => r.time)), items: 0 });
}
