// Gold, silver and bronze times for the time trials: every track is raced alone by bots of three strengths.
//   node tools/medals.ts [track ...]      writes src/game/medals.ts (tracks that are not named keep their times); JOBS=8 in the environment: eight tracks at a time
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { ROSTER } from '../src/cats/roster.ts';
import type { CC } from '../src/core/types.ts';
import { MEDALS, RUNS } from '../src/game/medals.ts';
import { RaceSim } from '../src/sim/race.ts';
import { INFO, TRACK_IDS } from '../src/track/infos.ts';

const TRACKS = TRACK_IDS.filter((id) => existsSync(new URL(`../src/track/defs/${id}.ts`, import.meta.url))).map((id) => INFO[id]);

type Run = [cat: string, seed: number, skill: number, ...laps: number[]]; // enough to run it again, and when it crossed the line
interface Result { times: Partial<Record<CC, [number, number, number]>>; runs: Partial<Record<CC, [Run, Run, Run]>> }
const CCS: CC[] = [50, 100, 150, 200], home = (r: Run | null): number => (r ? r[r.length - 1] as number : NaN);

/** The best of a few lonely races. Null when nobody arrives. */
async function best(id: string, cc: CC, skill: number, laps: number): Promise<Run | null> {
  const { track: def } = await import(`../src/track/defs/${id}.ts`), track = def.build(); let top: Run | null = null;
  for (const [seed, cat] of [[1, 'biscuit'], [2, 'domino'], [3, 'saffron'], [4, 'void']] as const) {
    const who = ROSTER.some((c) => c.id === cat) ? cat : ROSTER[0].id, R = new RaceSim(track, { mode: 'timetrial', trackId: id, cc, laps, mirror: false, cats: [who], grid: [1] /* beside the player */, players: [], items: 'none', seed }); (R.bots[0] as unknown as { skill: number }).skill = skill;
    while (!R.over && R.time < 420) { R.events.length = 0; R.step({}); } if (!R.over) continue; let t = 0; const run: Run = [who, seed, skill, ...R.lapTimes[0].map((x) => Math.round((t += x) * 1000) / 1000)]; if (!top || home(run) < home(top)) top = run;
  }
  return top;
}

if (!isMainThread) {
  const { id, laps } = workerData as { id: string; laps: number }, out: Result = { times: {}, runs: {} };
  for (const cc of CCS) {
    const all = [await best(id, cc, 1, laps), await best(id, cc, 0.72, laps), await best(id, cc, 0.4, laps)], [quick, good, fair] = all.map(home); if (Number.isNaN(quick)) continue;
    // Gold takes a drive a little better than the best bot's (people find lines bots do not), silver a clean race, bronze an honest one.
    const gold = quick * 0.985, silver = Math.max(gold * 1.035, Math.min(gold * 1.07, good || Infinity)), bronze = Math.max(silver * 1.045, Math.min(silver * 1.1, fair || Infinity)), goal = [gold, silver, bronze].map((t) => Math.ceil(t * 4) / 4) as [number, number, number];
    out.times[cc] = goal; out.runs[cc] = goal.map((g) => all.filter((r): r is Run => !!r).sort((x, y) => Math.abs(home(x) - g) - Math.abs(home(y) - g))[0]) as [Run, Run, Run]; // whoever comes closest shows the way
  }
  parentPort!.postMessage(out);
} else {
  const named = process.argv.slice(2), list = TRACKS.filter((t) => t.id !== 'school' && (!named.length || named.includes(t.id))), times: Record<string, Result['times']> = { ...MEDALS }, runs: Record<string, Result['runs']> = { ...RUNS }; let next = 0;
  const one = async (): Promise<void> => {
    while (next < list.length) {
      const t = list[next++]; await new Promise<void>((done) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { id: t.id, laps: t.laps ?? 3 } }); w.on('message', (m: Result) => { times[t.id] = m.times; runs[t.id] = m.runs; console.log(t.id.padEnd(13), CCS.map((c) => `${c}: ${m.times[c]?.join(' / ') ?? 'nobody arrived'}`).join('   ')); }); w.on('error', (e: Error) => { console.log(t.id, 'failed:', e.message); done(); }); w.on('exit', () => done()); });
    }
  };
  await Promise.all(Array.from({ length: Math.min(Number(process.env.JOBS) || 4, list.length) }, one));
  const order = Object.keys(times).sort((x, y) => TRACKS.findIndex((t) => t.id === x) - TRACKS.findIndex((t) => t.id === y)), table = (of: Record<string, Partial<Record<CC, unknown>>>): string => order.map((id) => `  ${id}: { ${CCS.filter((c) => of[id]?.[c]).map((c) => `${c}: ${JSON.stringify(of[id][c]).replaceAll('"', "'").replaceAll(',', ', ')}`).join(', ')} },`).join('\n');
  writeFileSync(new URL('../src/game/medals.ts', import.meta.url), `// Gold, silver and bronze times for time trials, in seconds for the whole race. Written by tools/medals.ts from solo runs of bots.\nimport type { CC } from '../core/types.ts';\n\nexport const MEDALS: Record<string, Partial<Record<CC, [number, number, number]>>> = {\n${table(times)}\n};\n\n/** The runs behind them, for the cat one can chase (pace.ts): who, seed, skill, and when it crossed the line. */\nexport type Run = [cat: string, seed: number, skill: number, ...laps: number[]];\nexport const RUNS: Record<string, Partial<Record<CC, [Run, Run, Run]>>> = {\n${table(runs)}\n};\n`);
}
