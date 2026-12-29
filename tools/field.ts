// How far apart does the field come home? Whole races until the last cat has finished, with somebody in them who drives like a person (one average, one good).
//   node tools/field.ts [tracks: some | all | a,b,c] [cc: 50,100,150,200] [rounds 1] [laps 3]          (all: one race per track and speed, with the two drivers taking turns)
// Prints for every speed class the seconds between the first and the last bot, how many races stay under fifteen, how far behind the best bot the others come home, and the place of the person. At the end every race in which the last bot is nowhere to be seen or keeps falling: is there a leap it is too slow for?
import { isMainThread } from 'node:worker_threads';
import { ROSTER } from '../src/cats/roster.ts';
import type { CC } from '../src/core/types.ts';
import { Bot } from '../src/sim/ai.ts';
import { RaceSim } from '../src/sim/race.ts';
import { TRACK_IDS } from '../src/track/infos.ts';
import { crew, trackOf, words, work } from './crew.ts';

interface Job { id: string; cc: CC; laps: number; who: number; seed: number }
interface Field { bots: number[]; falls: [best: number, last: number]; place: number; mine: number }
const WHO = [{ name: 'average', skill: 0.6, sloppy: 0.9 }, { name: 'good', skill: 0.92, sloppy: 0.35 }];
if (isMainThread) {
  const [which = 'some', ccs = '50,100,150,200', rounds = '1', laps = '3'] = words(2), every = TRACK_IDS.filter((x) => x !== 'school'), ids = which === 'all' ? every : which === 'some' ? every.filter((_, i) => i % 6 === 2) : which.split(','), classes = ccs.split(',').map(Number) as CC[];
  const jobs: Job[] = ids.flatMap((id) => classes.flatMap((cc, k) => WHO.flatMap((_, who) => which === 'all' && ((every as readonly string[]).indexOf(id) + k) % 2 !== who ? [] : Array.from({ length: Number(rounds) }, (_x, r) => ({ id, cc, laps: Number(laps), who, seed: 7 + r * 17 + who * 3 })))));
  const out: { job: Job; f: Field }[] = [], odd = ({ f }: { f: Field }): boolean => f.bots.at(-1)! - f.bots[0] > 45 || f.falls[1] > 1, avg = (l: number[]): number => l.reduce((s, x) => s + x, 0) / Math.max(1, l.length);
  await crew<Job, Field>(import.meta.url, jobs, 8, (f, job) => { out.push({ job, f }); }, (e, j) => console.log(`! ${j.id}: ${e.message.slice(0, 120)}`));
  console.log(`${ids.length} tracks, ${jobs.length} races`);
  for (const cc of classes) {
    const l = out.filter((o) => o.job.cc === cc), gap = l.map(({ f }) => f.bots.at(-1)! - f.bots[0]), low = [...gap].sort((a, b) => a - b);
    console.log(`${String(cc).padStart(3)} cc  first to last bot ${avg(gap).toFixed(1)} s (${low[0].toFixed(0)} to ${low.at(-1)!.toFixed(0)}, under 15 s in ${gap.filter((x) => x < 15).length} of ${gap.length})   behind the best: ${[1, 2, 3, 4, 5, 6].map((p) => avg(l.map(({ f }) => f.bots[p] - f.bots[0])).toFixed(1)).join('  ')}   falls of the best and the last ${avg(l.map(({ f }) => f.falls[0])).toFixed(1)} ${avg(l.map(({ f }) => f.falls[1])).toFixed(1)}   winner ${avg(l.map(({ f }) => f.bots[0])).toFixed(1)} s   ${WHO.map((w, k) => { const m = l.filter((o) => o.job.who === k); return `${w.name}: place ${avg(m.map((o) => o.f.place)).toFixed(1)} (${m.map((o) => o.f.place).sort().join('')}), ${avg(m.map((o) => o.f.mine - o.f.bots[0])).toFixed(1)} s`; }).join('   ')}`);
  }
  for (const o of out.filter(odd)) console.log(`look: ${o.job.id} ${o.job.cc} cc seed ${o.job.seed}: the last bot ${(o.f.bots.at(-1)! - o.f.bots[0]).toFixed(0)} s behind, fell ${o.f.falls[1]} times`);
} else work(async (job: Job): Promise<Field> => {
  const track = await trackOf(job.id), who = WHO[job.who], cats = ROSTER.map((c) => c.id).sort((x, y) => ((x.length * 7 + x.charCodeAt(1) * job.seed) % 31) - ((y.length * 7 + y.charCodeAt(1) * job.seed) % 31)).slice(0, 8);
  const R = new RaceSim(track, { mode: 'gp', trackId: job.id, cc: job.cc, laps: job.laps, mirror: false, cats, players: [0], items: 'normal', seed: job.seed }), me = new Bot(R.cats[0], R.trackers[0], who.skill, job.seed); me.sloppy = who.sloppy;
  while (!R.over && R.time < 500) { R.events.length = 0; R.step(R.bots[0] ? {} : { 0: me.step(1 / 120, R) }); }
  const res = R.results(), mine = res.find((r) => r.cat === 0)!, bots = res.filter((r) => r.cat !== 0).sort((x, y) => x.time - y.time); return { bots: bots.map((r) => r.time), falls: [bots[0].stats.falls, bots.at(-1)!.stats.falls], place: mine.place, mine: mine.time };
});
