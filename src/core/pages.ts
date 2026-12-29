// Where the game is at home on the internet. These pages open in the browser of the house; the game itself stays offline.
declare const __PAGES__: { github: string; itch: string } | undefined; // vite.config.ts

/** The itch.io page is an empty string until the build has been told where it is. */
export const PAGES = typeof __PAGES__ === 'undefined' ? { github: '', itch: '' } : __PAGES__;

/** Opens a page beside the game. False if it has to be asked for with a key or a click. */
export function visit(url: string): boolean {
  const w = window.open(url, '_blank'); if (w) try { w.opener = null; } catch { /* already somewhere else */ }
  return !!w || !!(globalThis as { zoomies?: unknown }).zoomies; // the program passes the address on and opens nothing itself
}
