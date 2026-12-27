// Code that arrives later: tracks and songs. A browser remembers that a module has failed to arrive, and Edge and Chrome never ask for it again until the page is
// loaded anew. One moment without a connection between two races and that track stayed shut for the rest of the evening. So whoever asks again asks under another name.

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Did this fail because something did not arrive (rather than because something is broken)? */
export const lostOnTheWay = (e: unknown): boolean => /dynamically imported module|module script failed|preload/i.test(String((e as Error | null)?.message ?? e));

/** Runs `load`, a function that does nothing but import one file. If that file does not arrive, asks again after each of these pauses (ms) before giving up. */
export async function fetched<T>(load: () => Promise<T>, pauses: readonly number[] = [300, 1200, 3500]): Promise<T> {
  for (let n = 0, file = ''; ; n++) {
    try { return await (file ? (import(/* @vite-ignore */ `${file}?again=${Date.now()}`) as Promise<T>) : load()); }
    catch (e) {
      if (n >= pauses.length || !lostOnTheWay(e)) throw e;
      file ||= /https?:\/\/[^\s?"']+/.exec((e as Error).message)?.[0] ?? ''; // Safari does not say which file it was, but it does not hold a grudge either
      await wait(pauses[n]);
    }
  }
}
