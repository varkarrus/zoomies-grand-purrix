// Worker threads that stay. Most of a short test is not driving but getting ready: reading the game's files and building the track takes some five seconds, two laps alone take half a second.
// So a worker takes one job after the other and keeps the tracks it has built. (A race does not change a track: what moves, breaks and is eaten belongs to the RaceSim.)
import { fileURLToPath } from 'node:url';
import { parentPort, Worker, workerData } from 'node:worker_threads';
import type { TrackData, TrackDef } from '../src/core/types.ts';
import { defFile } from '../src/track/infos.ts';

type Answer<R> = { result: R } | { failed: { message: string; stack?: string } };

/** Main thread: `hands` workers running the file `url` share the jobs. `done` and `failed` are called as the answers come in. */
export async function crew<J, R>(url: string, jobs: J[], hands: number, done: (result: R, job: J) => void, failed: (e: { message: string; stack?: string }, job: J) => void): Promise<void> {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: Math.min(hands, queue.length) }, async () => {
    let w: Worker | null = null;
    for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
      const mine = job, hand: Worker = w ?? new Worker(fileURLToPath(url)); w = hand;
      await new Promise<void>((next) => {
        const answer = (m: Answer<R>): void => { hand.off('error', crash); if ('result' in m) done(m.result, mine); else failed(m.failed, mine); next(); };
        const crash = (e: Error): void => { hand.off('message', answer); w = null; failed(e, mine); next(); }; // the whole thread is gone: the next job gets a new one
        hand.once('message', answer); hand.once('error', crash); hand.postMessage(mine);
      });
    }
    await w?.terminate();
  }));
}

/** Worker: how one job is done. */
export function work<J, R>(run: (job: J) => R | Promise<R>): void {
  if (workerData) { void Promise.resolve(run(workerData as J)).then((r) => parentPort!.postMessage(r)); return; } // one job only, as these tools used to start their workers
  parentPort!.on('message', async (job: J) => { let m: Answer<R>; try { m = { result: await run(job) }; } catch (e) { m = { failed: { message: (e as Error).message, stack: (e as Error).stack } }; } parentPort!.postMessage(m); });
}

const built = new Map<string, TrackData>();
/** A track, built once for each worker. */
export async function trackOf(id: string): Promise<TrackData> {
  let t = built.get(id); if (!t) { const { track: def } = (await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: TrackDef }; if (built.size > 2) built.delete(built.keys().next().value!); built.set(id, (t = def.build())); } return t;
}

/** The words of the command line in their order, without switches. `--cc 100` stands for the word at place `cc`; places left out are undefined, so their defaults hold. */
export function words(cc: number): (string | undefined)[] { const a = process.argv.slice(2), i = a.indexOf('--cc'), speed = i >= 0 ? a.splice(i, 2)[1] : '', w: (string | undefined)[] = a.filter((x) => !x.startsWith('--')); if (speed) w[cc] = speed; return w; }
