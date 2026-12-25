// The graphics card can be taken away from a page at any moment: a driver is updated, a laptop wakes up, something else crashes. Usually it is back a second
// later, with nothing on it. three.js puts back what it knows about; the rest happens here, and where nothing helps the page starts again.
import type { Camera } from 'three';
import type { GfxRenderer, RenderView } from '../gfx/renderer.ts';
import type { TrackView } from '../gfx/trackview.ts';

/** What the game does for this. */
export interface House {
  /** Everything built from painted tiles. */
  tracks(): (TrackView | undefined)[];
  /** What is in the window. */
  view(): RenderView | undefined;
  /** Stops the race and writes down what has been won. */
  freeze(): void;
  /** A line that stays, or null. */
  say(text: string | null): void;
  /** The page is about to be loaded again. */
  leave(): void;
}

interface Signal { on: Promise<void>; go(): void }
const signal = (): Signal => { let go!: () => void; const on = new Promise<void>((r) => { go = r; }); return { on, go }; };

const KEY = 'zoomies.naps', PATIENCE = 8; // seconds, not counting those in which nobody is looking
const ENOUGH = 90000, SOON = 12000; // ms. A driver that never says it is done must not keep anybody behind a loading screen, let alone in the dark: what is missing is translated when it is needed
/** How many times in a row the page has had to start again. */
export const naps = (): number => { try { return Number(sessionStorage.getItem(KEY)) || 0; } catch { return 0; } };
const count = (n: number): void => { try { if (n) sessionStorage.setItem(KEY, String(n)); else sessionStorage.removeItem(KEY); } catch { /* then nobody counts */ } };

export class Blackout {
  /** Nothing can be drawn. */
  dark = false;
  private away = false; private back = signal(); private gone = signal(); private gfx: GfxRenderer; private house: House; private probe = document.createElement('canvas');

  constructor(gfx: GfxRenderer, house: House) {
    this.gfx = gfx; this.house = house; this.back.go(); setTimeout(() => count(0), 120000);
    // when the browser loses the whole graphics process, it also forgets what was painted on its canvases, and that is what our textures are made of
    this.probe.width = this.probe.height = 300; const c = this.probe.getContext('2d'); if (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 300, 300); }
    gfx.canvas.addEventListener('webglcontextlost', () => this.lost()); gfx.canvas.addEventListener('webglcontextrestored', () => { void this.found(); }); // both after three.js has heard of it
  }

  /** Has every shader of the scene ready. If the card goes away meanwhile: once it is back and has seen them all again. */
  async warm(camera: Camera, on?: (x: number) => void): Promise<void> {
    for (let done = false; !done;) { await this.back.on; done = await this.attempt(camera, on); }
  }
  private async attempt(camera: Camera, on?: (x: number) => void, limit = ENOUGH): Promise<boolean> {
    const { gone } = this; let late: ReturnType<typeof setTimeout> | undefined;
    try { return await Promise.race([this.gfx.warmup(camera, on).then(() => true), gone.on.then(() => false), new Promise<boolean>((r) => { late = setTimeout(r, limit, true); })]); } catch (e) { if (!this.away) throw e; return false; } finally { clearTimeout(late); }
  }

  private lost(): void {
    this.away = true; this.gone.go(); if (!this.dark) { this.dark = true; this.back = signal(); this.house.freeze(); } this.house.say('Somebody sat on the graphics card. One moment.');
    let waited = 0; const look = (): void => { if (!this.away) return; if (!document.hidden) waited++; if (waited > PATIENCE) this.again(); else setTimeout(look, 1000); }; setTimeout(look, 1000);
  }

  private async found(): Promise<void> {
    this.away = false; if (this.blank()) { this.again(); return; }
    this.gone = signal(); for (const t of this.house.tracks()) t?.['lib'].fillTiles(this.gfx.gl); // floors and walls are copied together on the card itself
    const v = this.house.view(); if (v && !(await this.attempt(v.camera, undefined, SOON).catch(() => true))) return; // gone again
    this.dark = false; this.house.say(null); this.back.go();
  }
  private blank(): boolean { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d', { willReadFrequently: true }); if (!x) return false; x.drawImage(this.probe, 0, 0, 1, 1); return x.getImageData(0, 0, 1, 1).data[3] < 128; }

  private again(): void {
    const n = naps() + 1; this.house.leave(); if (n > 3) { this.house.say('The graphics card will not get up any more. Closing the whole browser and opening it again usually helps.'); return; }
    count(n); location.reload();
  }
}
