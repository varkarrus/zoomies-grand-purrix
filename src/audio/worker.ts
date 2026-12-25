// A pair of hands in the back room: takes a job, returns the sound.
import { blocks, run, type Job } from './render.ts';

const home = self as unknown as { postMessage(message: unknown, transfer: Transferable[]): void };
self.addEventListener('message', async (e: MessageEvent<{ id: number; job: Job }>) => {
  const { id, job } = e.data;
  try { const result = await run(job); home.postMessage({ id, result }, blocks(result)); }
  catch (error) { home.postMessage({ id, error: error instanceof Error ? error.message : String(error) }, []); }
});
