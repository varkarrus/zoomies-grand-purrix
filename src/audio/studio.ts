// The back room: renders sounds and songs in a few workers while the game runs, the most urgent first.
import { SR } from './dsp.ts';
import { blocks, run, type Job, type Rendered } from './render.ts';
import AudioWorker from './worker.ts?worker&inline';

interface Task { id: number; job: Job; urgency: number; long: boolean; done: (r: Rendered) => void; fail: (e: Error) => void }
interface Hand { worker: Worker; task: Task | null }

const LONG = new Set<Job['kind']>(['stem', 'master', 'bed']);
/** The further versions of a song are rendered during the race: too much work for the thread that draws it. */
const further = ({ job }: Task): boolean => (job.kind === 'stem' || job.kind === 'master') && job.version !== undefined;

export class Studio {
  private hands: Hand[] | null = null; private queue: Task[] = []; private count = 0;
  alone = false; // no workers here (a very old browser, a strict page): the main thread does it all, in small slices

  /** Queues a job. Urgency 0 = somebody is waiting for it, 9 = whenever there is time. */
  render(job: Job, urgency = 5): Promise<Rendered> {
    return new Promise((done, fail) => {
      const task: Task = { id: ++this.count, job, urgency, long: LONG.has(job.kind), done, fail };
      let i = this.queue.length;
      while (i > 0 && this.queue[i - 1].urgency > urgency) i--;
      this.queue.splice(i, 0, task);
      this.hire();
      if (this.alone) void this.toil(); else this.next();
    });
  }

  private hire(): void {
    if (this.hands || this.alone) return;
    const n = Math.min(5, Math.max(1, (navigator.hardwareConcurrency || 4) - 2));
    try {
      this.hands = Array.from({ length: n }, (): Hand => {
        const hand: Hand = { worker: new AudioWorker(), task: null };
        hand.worker.onmessage = (e: MessageEvent<{ result?: Rendered; error?: string }>) => {
          const t = hand.task!; hand.task = null;
          if (e.data.result) t.done(e.data.result); else t.fail(new Error(e.data.error));
          this.next();
        };
        hand.worker.onerror = (e) => { e.preventDefault(); this.dismiss(); };
        return hand;
      });
    } catch { this.dismiss(); }
  }

  /** The workers cannot be started: take over whatever they were supposed to do. */
  private dismiss(): void {
    const left = (this.hands ?? []).flatMap((h) => { h.worker.terminate(); return h.task ? [h.task] : []; });
    this.hands = null; this.alone = true;
    const spare = [...left, ...this.queue].filter(further); this.queue = this.queue.filter((t) => !further(t));
    for (const t of spare) t.fail(new Error('There are no workers left for them'));
    for (const t of left) if (further(t)) continue; else if (t.job.kind === 'master') t.fail(new Error('A worker stopped with a song in its hands')); else this.queue.unshift(t); // the stems of a song left with it
    void this.toil();
  }

  private next(): void {
    for (const h of this.hands ?? []) {
      if (h.task) continue;
      // songs never occupy everybody: a cat that wants to say something must not wait for a drum solo
      const busy = this.hands!.filter((x) => x.task?.long).length, i = this.queue.findIndex((t) => !t.long || busy < Math.max(1, this.hands!.length - 1));
      if (i < 0) return;
      const t = h.task = this.queue.splice(i, 1)[0];
      h.worker.postMessage({ id: t.id, job: t.job }, t.job.kind === 'master' ? blocks({ parts: t.job.parts }) : []);
    }
  }

  private working = false;
  private async toil(): Promise<void> {
    if (this.working) return;
    this.working = true;
    let since = performance.now();
    const pause = (): Promise<void> | undefined => (performance.now() - since < 7 ? undefined : new Promise<void>((go) => setTimeout(() => { since = performance.now(); go(); }, 4)));
    for (let t = this.queue.shift(); t; t = this.queue.shift()) {
      try { t.done(await run(t.job, pause)); } catch (e) { t.fail(e as Error); }
      const p = pause(); if (p) await p;
    }
    this.working = false;
  }
}

/** Puts samples into a buffer that WebAudio can play. Long ones go in slices, so that copying a song never costs a frame. */
export async function toBuffer(audio: Float32Array[]): Promise<AudioBuffer> {
  const n = audio[0].length, b = new AudioBuffer({ length: n, numberOfChannels: audio.length, sampleRate: SR }), SLICE = 1 << 20;
  for (let c = 0; c < audio.length; c++) for (let at = 0; at < n; at += SLICE) {
    b.copyToChannel(audio[c].subarray(at, at + SLICE) as Float32Array<ArrayBuffer>, c, at);
    if (n > SLICE) await new Promise<void>((go) => setTimeout(go));
  }
  return b;
}
