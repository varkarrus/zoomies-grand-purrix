// The downloaded game keeps itself up to date: desktop/update.cjs does the work, this is what the page knows about it.
// In a browser the page is always the newest one, and `updates.now` stays empty.
export interface UpdateState {
  /** What is running. */
  version: string;
  /** What is waiting: for the next start (`ready`), or for a fresh download (`program`). */
  next: string | null;
  status: 'newest' | 'looking' | 'ready' | 'off' | 'offline' | 'damaged' | 'program';
  /** Asks by itself at every start. */
  auto: boolean;
  /** Where all versions are, with what is new in them. */
  pages: string;
}
type Wish = 'look' | 'auto' | 'now';
interface Bridge { alive?(): void; failed?(): void; updates?(what?: Wish, on?: boolean): Promise<UpdateState | null>; onUpdates?(tell: (s: UpdateState) => void): void }
const bridge = (): Bridge | undefined => (globalThis as unknown as { zoomies?: Bridge }).zoomies;

declare const __VERSION__: string | undefined; // vite.config.ts
export const VERSION = typeof __VERSION__ === 'string' ? __VERSION__ : '';

export const updates = {
  now: null as UpdateState | null,
  /** The game is up: this version may stay, and the program goes looking for the next one. */
  alive(): void { const b = bridge(); b?.onUpdates?.((s) => { this.now = s; }); b?.alive?.(); this.ask(); },
  /** The game is not getting up: the program opens the version before this one, if there is one. */
  failed(): void { bridge()?.failed?.(); },
  ask(what?: Wish, on?: boolean): void { void bridge()?.updates?.(what, on).then((s) => { this.now = s; }).catch(() => undefined); },
  /** Shows a version on GitHub, in the browser of the house. */
  page(version?: string | null): void { if (this.now) window.open(`${this.now.pages}/${version ? `tag/v${version}` : 'latest'}`); },
};
