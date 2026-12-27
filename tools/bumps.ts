// Where do cats run into something again and again? A post at the edge of the road, the end of a rail, a corner nobody saw coming.
//   node tools/bumps.ts [tracks: all | a,b,c] [races per track 4] [cc 150]     JOBS=3 in the environment
// Full fields race, everybody's bumps are kept with their places, and places with several bumps are printed: how often, how fast, on which way, at which distance of the lap and from the middle of the road.
import { existsSync } from 'node:fs';
import { isMainThread } from 'node:worker_threads';
import { ROSTER } from '../src/cats/roster.ts';
import type { CC } from '../src/core/types.ts';
import { Bot } from '../src/sim/ai.ts';
import { RaceSim } from '../src/sim/race.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';
import { crew, trackOf, words, work } from './crew.ts';

interface Job { id: string; cc: CC; seed: number }
interface Bump { p: [number, number, number]; v: number; way: string; s: number; side: number; half: number; who: string }
if (isMainThread) {
  const [which = 'all', races = '4', cc = '150'] = words(2), ids = (which === 'all' ? TRACK_IDS.filter((x) => x !== 'school') : which.split(',')).filter((id) => existsSync(new URL(`../src/track/defs/${defFile(id)}.ts`, import.meta.url)));
  const jobs: Job[] = []; for (const id of ids) for (let r = 0; r < Number(races); r++) jobs.push({ id, cc: Number(cc) as CC, seed: 3 + r * 11 }); const all = new Map<string, Bump[]>(); let done = 0;
  await crew<Job, Bump[]>(import.meta.url, jobs, 3, (m, j) => { all.set(j.id, [...(all.get(j.id) ?? []), ...m]); done++; }, (e, j) => console.log(`! ${j.id}: ${e.message.slice(0, 120)}`));
  for (const id of ids) {
    const list = all.get(id) ?? [], heaps: Bump[][] = []; for (const b of list) { const h = heaps.find((x) => Math.hypot(x[0].p[0] - b.p[0], x[0].p[1] - b.p[1], x[0].p[2] - b.p[2]) < 2.2); if (h) h.push(b); else heaps.push([b]); }
    const often = heaps.filter((h) => new Set(h.map((b) => b.who)).size >= 3).sort((a, b) => b.length - a.length); // three different cats or races, not one cat three times
    console.log(`${id.padEnd(15)} ${String(list.length).padStart(3)} bumps in ${races} races${often.length ? '' : ', nowhere often'}`); for (const h of often.slice(0, 8)) { const m = h[0], mean = (f: (b: Bump) => number): number => h.reduce((s, b) => s + f(b), 0) / h.length; console.log(`    ${String(h.length).padStart(3)} x at ${m.p.map((x) => x.toFixed(1)).join(', ')}   s ${m.s.toFixed(0)} on ${[...new Set(h.map((b) => b.way))].join('/')}, ${mean((b) => b.side).toFixed(1)} from the middle (half ${m.half.toFixed(1)}), at ${mean((b) => b.v).toFixed(0)}/s`); }
  }
  console.log(`${done} races`);
} else work(async (job: Job): Promise<Bump[]> => {
  const track = await trackOf(job.id), cats = ROSTER.map((c) => c.id).sort((x, y) => ((x.length * 7 + x.charCodeAt(1) * job.seed) % 31) - ((y.length * 7 + y.charCodeAt(1) * job.seed) % 31)).slice(0, 8), out: Bump[] = [], L = track.routes[0].length;
  const R = new RaceSim(track, { mode: 'gp', trackId: job.id, cc: job.cc, laps: 3, mirror: false, cats, players: [0, 1], items: 'normal', seed: job.seed }), people = [0, 1].map((i) => { const b = new Bot(R.cats[i], R.trackers[i], i ? 0.6 : 0.9, job.seed + i); b.sloppy = i ? 0.9 : 0.4; return b; }); // two of them drive like people
  while (!R.over && R.time < 420 && !R.finished.every(Boolean)) {
    R.events.length = 0; R.step({ 0: people[0].step(1 / 120, R), 1: people[1].step(1 / 120, R) });
    for (const e of R.events) if (e.t === 'bonk') { const c = R.cats[e.cat], t = R.trackers[e.cat], w = track.routes[t.route], f = w.samples[Math.min(w.samples.length - 1, Math.max(0, t.i))]; if (!c || R.finished[e.cat]) continue; out.push({ p: [c.pos.x, c.pos.y, c.pos.z], v: c.speed, way: w.id, s: ((t.dist % L) + L) % L, side: t.side, half: f?.halfWidth ?? 0, who: `${job.seed}:${e.cat}` }); }
  }
  return out;
});
