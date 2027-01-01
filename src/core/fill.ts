// The whole screen, in a browser as well as in the desktop app. Not every frame and phone has one to give.
interface Bridge { fullscreen?(on: boolean): void }
const bridge = (): Bridge | null => (globalThis as unknown as { zoomies?: Bridge }).zoomies ?? null;

export const canFill = (): boolean => !!bridge()?.fullscreen || !!document.fullscreenEnabled;
/** A browser with a whole screen to give, if somebody asks. The desktop app has a window of its own. */
export const asks = (): boolean => !bridge() && !!document.fullscreenEnabled;
export const filled = (): boolean => !!document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches;

/** Browsers only do this in answer to a key or a click. False if they would not. */
export async function fill(on: boolean): Promise<boolean> {
  const b = bridge(); if (b?.fullscreen) { b.fullscreen(on); return true; }
  try {
    if (!on) { await document.exitFullscreen(); return true; }
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    // where the browser allows it, Escape stays the pause key; holding it down still gets everybody out
    await (navigator as unknown as { keyboard?: { lock?(keys: string[]): Promise<void> } }).keyboard?.lock?.(['Escape']).catch(() => {}); return true;
  } catch { return false; }
}
