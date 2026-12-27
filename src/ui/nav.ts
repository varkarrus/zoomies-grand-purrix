// One menu, many hands: turns keyboard, gamepads, mouse and touch into the same few navigation events, keeps track of what is
// focused, and remembers which device was used last so that the right buttons are drawn.
import type { SfxName } from '../audio/sfx.ts';
import type { InputDevice } from './ui.ts';
import { overhear, padBrand, type GlyphDevice, type NavKey, type PadBrand } from './glyphs.ts';

export type Source = { kind: 'keyboard'; layout: 0 | 1 } | { kind: 'gamepad'; index: number } | { kind: 'mouse' } | { kind: 'touch' };
export interface NavEvent {
  key: NavKey;
  from: Source;
  repeat: boolean; // held down, not pressed again
  el?: HTMLElement; // the focusable that was clicked
  target?: Element; // whatever was clicked
  fresh?: boolean; // the click moved the focus there: fingers cannot hover, so screens with something to read may wait for a second tap
}

/** What a focusable element can do. Anything left out falls through to the screen. */
export interface Focusable {
  ok?: (from: Source) => void;
  /** Left / right while focused: spinners and sliders. Return false to let the focus move on instead. */
  nudge?: (dir: -1 | 1, repeat: boolean) => boolean | void;
  focus?: () => void;
  /** What confirming sounds like. Default 'uiSelect', null = the handler takes care of it. */
  sound?: SfxName | null;
}

const handlers = new WeakMap<Element, Focusable>();

/** Where something lies on the page when nothing moves: entrances, wobbles and focus zooms do not count. */
export function lies(e: HTMLElement): [x: number, y: number] {
  let x = 0, y = 0;
  for (let p: HTMLElement | null = e; p; p = p.offsetParent as HTMLElement | null) { x += p.offsetLeft; y += p.offsetTop; }
  return [x, y];
}

/** Makes an element reachable. */
export function focusable<T extends HTMLElement>(el: T, f: Focusable = {}): T {
  el.dataset.f = '';
  handlers.set(el, f);
  return el;
}

const MENU_KEYS: Record<string, [NavKey, 0 | 1]> = {
  ArrowUp: ['up', 1], ArrowDown: ['down', 1], ArrowLeft: ['left', 1], ArrowRight: ['right', 1], KeyW: ['up', 0], KeyS: ['down', 0], KeyA: ['left', 0], KeyD: ['right', 0],
  Enter: ['ok', 1], NumpadEnter: ['ok', 1], Space: ['ok', 0], Escape: ['back', 0], Backspace: ['back', 1], KeyP: ['start', 0],
  KeyQ: ['l', 0], KeyE: ['r', 0], PageUp: ['l', 1], PageDown: ['r', 1], KeyX: ['x', 0], KeyC: ['y', 0],
};
const PAD_NAV: [number, NavKey][] = [[0, 'ok'], [1, 'back'], [2, 'x'], [3, 'y'], [4, 'l'], [5, 'r'], [9, 'start']];
const DIRS: NavKey[] = ['up', 'down', 'left', 'right'];
const FIRST = 0.34, NEXT = 0.105; // seconds before a held direction repeats

interface Spot { e: HTMLElement; ahead: number; len: number; astray: number }
/** The next row is the closest one ahead (or, going round, the one furthest behind), and there whatever is least out of the way. Stickers lie staggered, so rows are a little fuzzy. */
function nearest(list: Spot[]): HTMLElement | null {
  if (!list.length) return null;
  const row = list.reduce((m, s) => (s.ahead < m.ahead ? s : m));
  return list.filter((s) => s.ahead < row.ahead + 0.5 * row.len).reduce((m, s) => (s.astray < m.astray ? s : m)).e;
}

interface PadState { now: boolean[]; was: boolean[]; dir: NavKey | null; wait: number; brand: PadBrand; from: Source; calm: boolean }

export class Nav {
  /** Where the arrow keys may go: the top-most layer. */
  scope: HTMLElement;
  /** Off during races: only pause gets through. */
  active = true;
  focused: HTMLElement | null = null;
  /** What the glyphs should show. */
  device: GlyphDevice = { kind: 'keyboard', layout: 1 };
  /** The last real press, for deciding who player one is. */
  source: Source = { kind: 'keyboard', layout: 1 };
  /** While set, the next key goes here instead (key rebinding). */
  capture: ((code: string) => void) | null = null;
  onEvent: (e: NavEvent) => void = () => {};
  onDevice: () => void = () => {};
  onFocus: (el: HTMLElement | null, byMouse: boolean) => void = () => {};
  /** "Press any button": while set, takes every press of anything at all. `key` is what it would have meant in a menu, if anything. */
  onAny: ((from: Source, key?: NavKey) => void) | null = null;
  /** Keys that belong to the race while one is on, so that P only pauses for those who have not given P another job. */
  taken: (code: string) => boolean = () => false;
  /** Every gesture: browsers keep the sound off until there has been one that they count as such, and Escape or a gamepad may not be one. */
  onGesture: () => void = () => {};
  /** Where the mouse or the last finger is, on the page. Null while somebody uses buttons. */
  pointer: [x: number, y: number] | null = null;
  /** Seconds since anybody did anything. */
  idle = 0;

  private root: HTMLElement;
  private pads = new Map<number, PadState>();
  private mx = -1;
  private my = -1;
  /** The button that sent the last event, as long as it stays down. */
  private held: { code: string } | { pad: number; button: number } | null = null;
  private later: { f: () => void; left: number } | null = null;
  private ears = new AbortController();

  constructor(root: HTMLElement) {
    this.root = this.scope = root;
    if (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) this.device = { kind: 'touch' };
    const { signal } = this.ears;
    addEventListener('keydown', this.key, { signal });
    addEventListener('keyup', (e) => { if (this.held && 'code' in this.held && this.held.code === e.code) this.held = null; }, { signal });
    addEventListener('blur', () => { this.held = null; }, { signal });
    root.addEventListener('pointermove', this.move, { signal });
    addEventListener('pointerdown', this.down, { signal }); // also when it lands on the game itself
    root.addEventListener('click', this.click, { signal });
    addEventListener('contextmenu', (e) => e.preventDefault(), { signal }); // over the game itself, too
  }

  dispose(): void { this.ears.abort(); }

  /**
   * Runs `f` once the button behind the current event is up again: whoever leaves the pause menu with the jump button should not
   * find the cat jumping. Leaning on the button does not hold things up for long.
   */
  afterRelease(f: () => void): void { this.settle(); if (this.held) this.later = { f, left: 0.4 }; else f(); }
  /** Stops waiting for a release. */
  settle(): void { const l = this.later; this.later = null; l?.f(); }

  // ------------------------------------------------------------------------------------------------ sources

  private gesture(): void { this.idle = 0; this.onGesture(); }

  private use(src: Source): void {
    if (src.kind === 'keyboard' || src.kind === 'gamepad') this.pointer = null;
    if (src.kind === 'mouse') {
      this.root.classList.add('mouse');
      if (this.device.kind === 'touch') { this.device = { kind: 'keyboard', layout: 1 }; this.onDevice(); }
      return;
    }
    this.source = src;
    this.root.classList.remove('mouse');
    const next: GlyphDevice = src.kind === 'gamepad' ? { kind: 'gamepad', brand: this.pads.get(src.index)?.brand ?? 'xbox' } : src;
    if (JSON.stringify(next) !== JSON.stringify(this.device)) { this.device = next; this.onDevice(); }
  }

  private key = (e: KeyboardEvent): void => {
    this.gesture(); if (overhear(e)) this.onDevice();
    if (!e.repeat) this.held = { code: e.code };
    if (this.capture) { e.preventDefault(); if (!e.repeat) this.capture(e.code); return; }
    // Firefox opens a search line at / and ', and Alt alone leads into the menu of the browser: every further key would land there
    if ((/^Alt/.test(e.code) || (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey)) && !(e.target as Element).matches?.('input, textarea')) e.preventDefault();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (this.onAny) {
      if (e.repeat || /^(Shift|Control|Alt|Meta|F\d)/.test(e.code)) return;
      e.preventDefault();
      const from: Source = { kind: 'keyboard', layout: MENU_KEYS[e.code]?.[1] ?? 0 };
      this.use(from); this.onAny(from, MENU_KEYS[e.code]?.[0]);
      return;
    }
    if (e.code === 'Tab' && this.active) { e.preventDefault(); this.step(e.shiftKey ? -1 : 1); return; }
    const hit = MENU_KEYS[e.code];
    if (!hit) return;
    if (!this.active) {
      if (this.device.kind === 'touch') this.use({ kind: 'keyboard', layout: 0 }); // hands on the keys of a laptop with a touchscreen
      if ((e.code === 'Escape' || (e.code === 'KeyP' && !this.taken('KeyP'))) && !e.repeat) { this.use({ kind: 'keyboard', layout: 0 }); this.onEvent({ key: 'start', from: this.source, repeat: false }); }
      return;
    }
    e.preventDefault();
    const [key, layout] = hit;
    if (e.repeat && !DIRS.includes(key)) return;
    this.use({ kind: 'keyboard', layout });
    this.onEvent({ key, from: { kind: 'keyboard', layout }, repeat: e.repeat });
  };

  private move = (e: PointerEvent): void => {
    // Browsers also send moves when the page slides under a still mouse: those must not steal the focus.
    if (e.pointerType === 'touch' || (e.screenX === this.mx && e.screenY === this.my)) return;
    this.mx = e.screenX; this.my = e.screenY;
    this.idle = 0;
    this.use({ kind: 'mouse' });
    this.pointer = [e.clientX, e.clientY];
    if (!this.active) return;
    const el = (e.target as Element).closest?.<HTMLElement>('[data-f]');
    if (el && el !== this.focused && this.scope.contains(el) && !el.hasAttribute('data-off')) this.focus(el, true);
  };

  private down = (e: PointerEvent): void => {
    this.gesture();
    this.held = null;
    this.use(e.pointerType === 'touch' ? { kind: 'touch' } : { kind: 'mouse' });
    this.pointer = [e.clientX, e.clientY];
  };

  private click = (e: MouseEvent): void => {
    if (this.capture) { this.capture(''); return; } // waiting for a key, but the hand is on the mouse: never mind, then
    if (this.onAny) { this.onAny(this.device.kind === 'touch' ? { kind: 'touch' } : { kind: 'mouse' }); return; }
    if (!this.active) return;
    // Button hints ("Esc Back") work as buttons, too.
    const key = (e.target as Element).closest?.<HTMLElement>('[data-key]')?.dataset.key as NavKey | undefined;
    if (key) { this.onEvent({ key, from: this.source, repeat: false }); return; }
    const el = (e.target as Element).closest?.<HTMLElement>('[data-f]') ?? undefined;
    if (el && (!this.scope.contains(el) || el.hasAttribute('data-off'))) return;
    const fresh = !!el && el !== this.focused;
    if (el) this.focus(el, true);
    this.onEvent({ key: 'ok', from: this.source.kind === 'touch' ? { kind: 'touch' } : { kind: 'mouse' }, repeat: false, el, target: e.target as Element, fresh });
  };

  /** Called every frame. Reads all gamepads, so that anybody can press a button. */
  poll(dt: number): void {
    this.idle += dt;
    let list: readonly (Gamepad | null)[] = [];
    try { list = navigator.getGamepads?.() ?? []; } catch { /* not allowed in some iframes */ }
    for (const p of list) if (p?.connected) this.pad(p, dt);
    if (this.later && (!this.held || (this.later.left -= dt) <= 0)) this.settle();
  }

  private pad(p: Gamepad, dt: number): void {
    let s = this.pads.get(p.index);
    // Browsers show a gamepad only once somebody presses something on it: that first press counts.
    if (!s) { s = { now: [], was: [], dir: null, wait: 0, brand: padBrand(p.id), from: { kind: 'gamepad', index: p.index }, calm: false }; this.pads.set(p.index, s); }
    const { from } = s, now = s.was, was = s.now;
    s.now = now; s.was = was;
    let hit = -1;
    for (let b = 0; b < p.buttons.length; b++) { now[b] = p.buttons[b].pressed || p.buttons[b].value > 0.5; if (now[b] && !was[b]) hit = b; }
    if (hit >= 0) this.held = { pad: p.index, button: hit };
    else if (this.held && 'pad' in this.held && this.held.pad === p.index && !now[this.held.button]) this.held = null;
    if (this.capture) { if (hit === 1) this.capture(''); return; }
    if (this.onAny) { if (hit >= 0) { this.gesture(); this.use(from); this.onAny(from, PAD_NAV.find(([b]) => b === hit)?.[1]); } return; }
    if (hit >= 0) for (const [b, key] of PAD_NAV) if (now[b] && !was[b]) this.fire(key, from, false);
    let x = p.axes[0] ?? 0, y = p.axes[1] ?? 0; const gate = s.dir ? 0.42 : 0.58; s.calm ||= Math.abs(x) < 0.42 && Math.abs(y) < 0.42; if (!s.calm) x = y = 0; // what has never been at rest is no stick: pedals and the like report -1 while they lie there
    const dir: NavKey | null = now[12] ? 'up' : now[13] ? 'down' : now[14] ? 'left' : now[15] ? 'right'
      : Math.max(Math.abs(x), Math.abs(y)) < gate ? null : Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : y < 0 ? 'up' : 'down';
    if (dir !== s.dir) { s.dir = dir; s.wait = FIRST; if (dir) this.fire(dir, from, false); }
    else if (dir && (s.wait -= dt) <= 0) { s.wait = NEXT; this.fire(dir, from, true); }
  }

  private fire(key: NavKey, from: Source, repeat: boolean): void {
    this.gesture();
    this.use(from);
    if (this.active || key === 'start') this.onEvent({ key, from, repeat });
  }

  padConnected(index: number): boolean { try { return !!navigator.getGamepads?.()[index]?.connected; } catch { return false; } }
  /** Glyph style for a particular player's device. */
  glyphsFor(d: InputDevice): GlyphDevice {
    return d.kind === 'gamepad' ? { kind: 'gamepad', brand: this.pads.get(d.index)?.brand ?? 'xbox' } : d;
  }

  // -------------------------------------------------------------------------------------------------- focus

  focus(el: HTMLElement | null, byMouse = false): void {
    if (el === this.focused) return;
    this.focused?.classList.remove('focus');
    this.focused = el;
    if (el) {
      el.classList.add('focus');
      handlers.get(el)?.focus?.();
    }
    this.onFocus(el, byMouse);
  }

  /** Everything reachable in the current scope, in document order. */
  all(): HTMLElement[] {
    return [...this.scope.querySelectorAll<HTMLElement>('[data-f]:not([data-off])')].filter((e) => (e.offsetParent !== null || e.getClientRects().length > 0) && getComputedStyle(e).visibility !== 'hidden');
  }

  private step(d: 1 | -1): void {
    const a = this.all();
    if (a.length) this.focus(a[(a.indexOf(this.focused as HTMLElement) + d + a.length) % a.length]);
  }

  /** Moves the focus to the nearest neighbour in a direction. Lists marked data-wrap go round. */
  go(dir: 'up' | 'down' | 'left' | 'right'): boolean {
    const a = this.all();
    if (!a.length) return false;
    if (!this.focused || !a.includes(this.focused)) { this.focus(a[0]); return true; }
    // Option lists read like a page: down from the last row of one column leads to the top of the next.
    const list = this.focused.closest('[data-order]');
    if (list && (dir === 'up' || dir === 'down')) {
      const rows = a.filter((e) => list.contains(e)), i = rows.indexOf(this.focused) + (dir === 'down' ? 1 : -1);
      this.focus(rows[(i + rows.length) % rows.length]);
      return true;
    }
    const vertical = dir === 'up' || dir === 'down', sign = dir === 'down' || dir === 'right' ? 1 : -1;
    /** Start and size along the way, start and size across it. */
    const span = (e: HTMLElement): [number, number, number, number] => { const [x, y] = lies(e), w = e.offsetWidth, h = e.offsetHeight; return vertical ? [y, h, x, w] : [x, w, y, h]; };
    const [at0, len0, side0, wide0] = span(this.focused), spots: Spot[] = [];
    for (const e of a) {
      if (e === this.focused) continue;
      const [at, len, side, wide] = span(e), gap = Math.max(side, side0) - Math.min(side + wide, side0 + wide0); // negative: they overlap
      if (!vertical && gap > -0.3 * Math.min(wide, wide0)) continue; // left and right stay in the row
      spots.push({ e, ahead: (at + len / 2 - at0 - len0 / 2) * sign, len: Math.min(len, len0), astray: Math.max(0, gap) * 3 + Math.abs(side + wide / 2 - side0 - wide0 / 2) * 0.35 });
    }
    const wrap = this.focused.closest<HTMLElement>('[data-wrap]')?.dataset.wrap, round = wrap === 'both' || wrap === (vertical ? 'y' : 'x');
    const best = nearest(spots.filter((s) => s.ahead > 0.3 * s.len)) ?? (round ? nearest(spots.filter((s) => s.ahead < -0.3 * s.len)) : null);
    if (!best) return false;
    this.focus(best);
    return true;
  }

  soundOf(el: HTMLElement | null): SfxName | null { const s = el && handlers.get(el)?.sound; return s === undefined ? 'uiSelect' : s; }

  /** Default behaviour for an event no screen claimed. Returns what happened, for the sound. */
  handle(e: NavEvent): 'move' | 'ok' | 'nudge' | null {
    const el = this.focused, h = el ? handlers.get(el) : undefined;
    if (e.key === 'ok') {
      if (e.target && e.el !== el) return null; // clicked beside it
      if (!h?.ok) return null;
      h.ok(e.from);
      return 'ok';
    }
    if (e.key === 'left' || e.key === 'right') {
      if (h?.nudge && h.nudge(e.key === 'left' ? -1 : 1, e.repeat) !== false) return 'nudge';
      return this.go(e.key) ? 'move' : null;
    }
    if (e.key === 'up' || e.key === 'down') return this.go(e.key) ? 'move' : null;
    return null;
  }
}
