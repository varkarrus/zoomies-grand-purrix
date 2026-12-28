// The words of the other reward (game/unboxing.ts): a sign, an order, a bar. All of it is meant perfectly seriously. How far things have got is asked of the
// struggle itself (game/tussle.ts) in every frame; pressing is all that happens here, and it is all that happens to it.
// And, at the end, the words for everybody else who comes in a box (game/arrival.ts): there are two.
import type { Arrival } from '../game/arrival.ts';
import type { Tussle } from '../game/tussle.ts';
import { CUE } from '../game/unboxing.ts';
import { PLAYER_COLORS } from './catselect.ts';
import { el } from './dom.ts';
import { actionGlyph, keyCap, navGlyph, type GlyphDevice, type NavKey } from './glyphs.ts';
import { big, hint, Screen, tape } from './kit.ts';
import type { Source } from './nav.ts';
import { plate } from './plate.ts';
import type { InputDevice, UI } from './ui.ts';
import './unboxing.css';

/** What the card says about it afterwards. She was there, and she can count. */
export function verdict(T: Pick<Tussle, 'presses' | 'gaveUp' | 'crowd'>): string {
  const n = T.presses, us = T.crowd.size > 1 ? ' between you' : '';
  if (!n) return T.gaveUp ? 'You simply let her. She had expected nothing less.' : 'You did not even try.';
  if (T.gaveUp) return `You pressed ${times(n)}${us}, and then you saw reason.`;
  if (n < 12) return 'She took that as a yes.';
  if (us) return n < 60 ? `You pressed ${times(n)}${us}. She felt very welcome.` : `You pressed ${times(n)}${us}. She counted, and she knows who was who.`;
  if (n < 45) return `You pressed ${times(n)}. She leaned in.`;
  if (n < 85) return `You pressed ${times(n)}. She is free tomorrow, too.`;
  return n < 175 ? `You pressed ${times(n)}. She counted.` : `You pressed ${times(n)}. She hopes the button is all right.`;
}
const times = (n: number): string => (n === 1 ? 'once' : `${n} times`);
/** In brackets under her name, because somebody had tried so hard. */
export const despite = (T: Pick<Tussle, 'presses'>): string => (T.presses ? '(despite your best efforts)' : '(despite your best intentions)');

const same = (a: InputDevice, b: Source): boolean => (a.kind === 'gamepad' ? b.kind === 'gamepad' && a.index === b.index : a.kind === 'keyboard' ? b.kind === 'keyboard' && a.layout === b.layout : b.kind === 'touch' || b.kind === 'mouse');

export class Ordeal extends Screen {
  private at: () => { tussle: Tussle; loose: number } | null; private sign: HTMLElement; private said = el('div.ub-said', null, plate(el('span', null, 'Meow.'), { seed: 5, cut: 0.4 })); private ask = el('div.ub-ask'); private line = el('div.ub-line', null, plate(el('span', null, 'She thinks this is petting.'), { seed: 4, cut: 0.25 }));
  private bar = el('div.ub-bar'); private un = el('span.ub-un', null, 'UN-'); private value = el('b.ub-value.d.o'); private fill = el('i.ub-fill'); private out: HTMLElement; private keys: HTMLElement[] = []; private was = { v: '', f: -1, phase: '', shake: 0 }; private ears = new AbortController();

  /** `at` hands over the struggle once there is one: the iris is still closed when this screen appears. */
  constructor(ui: UI, at: () => { tussle: Tussle; loose: number } | null, sign: string) {
    super(ui, 'ub'); this.at = at; this.sign = el('div.ub-new', null, tape(sign)); this.out = hint(ui, 'back', 'Let her');
    this.bar.append(el('div.ub-label.d.o', null, this.un, 'UN-UNLOCKED'), this.value, el('div.ub-frame', null, this.fill)); this.el.append(this.sign, this.said, this.ask, this.line, this.bar, el('div.ub-hints.hints', null, this.out)); this.order();
  }

  /** The order, with whatever everybody is holding. */
  private order(): void {
    const { ui } = this, { players, nav } = ui, several = players.length > 1, two = players.filter((p) => p.device.kind === 'keyboard').length > 1, cap = (d: GlyphDevice): string => (d.kind === 'touch' ? actionGlyph('go', d, ui.keysFor(d)) : d.kind === 'keyboard' ? (two ? navGlyph('ok', d, true) : keyCap('Space')) : navGlyph('ok', d));
    this.keys = (several ? players.map((p) => nav.glyphsFor(p.device)) : [nav.device]).map((d, i) => el('span.ub-key', { html: cap(d), style: `--at:${-i * 0.07}s;${several ? `--p:${PLAYER_COLORS[i]}` : ''}` })); this.ask.replaceChildren(el(`div.ub-keys${several ? '.ub-many' : ''}`, null, ...this.keys), big('MASH TO UN-UNLOCK', '.ub-mash'));
  }
  device(): void { this.order(); }

  shown(): void {
    const { nav } = this.ui, { signal } = this.ears; nav.onAny = (from, key) => { if (from.kind === 'keyboard' || from.kind === 'gamepad') this.press(from, key); }; // clicks come after the finger, and only one at a time
    this.el.addEventListener('pointerdown', (e) => { this.press(e.pointerType === 'mouse' ? { kind: 'mouse' } : { kind: 'touch' }, (e.target as Element).closest('[data-key]') ? 'back' : 'ok'); }, { signal });
  }
  hidden(): void { this.ui.nav.onAny = null; this.ears.abort(); }

  private press(from: Source, key?: NavKey): void {
    const T = this.at()?.tussle; if (!T) return; if (key === 'back') { T.giveUp(); return; } const who = Math.max(0, this.ui.players.findIndex((p) => same(p.device, from))); if (!T.press(who)) return;
    this.keys[who]?.animate([{ transform: 'translateY(.2em) scale(1.1, .74)' }, { transform: 'none' }], { duration: 110, easing: 'steps(1)' }); this.was.shake = 1;
  }

  update(dt: number): void {
    const it = this.at(); if (!it) return; const { tussle: T, loose } = it, { was } = this, on = (e: HTMLElement, c: string, y: boolean): void => { e.classList.toggle(c, y); }, busy = T.phase === 'push' || (T.phase === 'rise' && !T.gaveUp), petted = T.phase === 'rise' && !T.gaveUp && T.t > 1.6;
    on(this.sign, 'ub-off', loose > 0); on(this.said, 'ub-on', T.phase === 'intro' && T.clock > CUE.meow && T.clock < CUE.slap + 0.02); on(this.ask, 'ub-on', busy && !petted); on(this.bar, 'ub-on', busy); on(this.bar, 'ub-gone', T.gaveUp ? T.clock > CUE.slap : T.phase === 'out' || T.phase === 'over'); on(this.line, 'ub-on', petted); on(this.out, 'ub-on', T.phase === 'push');
    if (T.phase !== was.phase) { was.phase = T.phase; if (T.phase === 'out') { on(this.sign, 'ub-away', true); if (!T.gaveUp) { on(this.bar, 'ub-over', false); this.value.textContent = '100 %'; this.fill.style.width = '100%'; } } }
    if (!busy) return; const b = T.bar(); on(this.bar, 'ub-hers', b.hers); on(this.bar, 'ub-none', b.fill < 0.004); const v = `${b.value} %`; if (v !== was.v) { was.v = v; this.value.textContent = v; } if (b.fill !== was.f) { was.f = b.fill; this.fill.style.width = `${(b.fill * 100).toFixed(2)}%`; on(this.bar, 'ub-over', b.fill > 1); }
    was.shake *= Math.exp(-dt / 0.09); const k = T.held ? 0 : (was.shake * 0.3 + (T.close + (T.phase === 'rise' ? 0.5 : 0)) * 0.16) * this.ui.save.settings.shake; this.bar.style.translate = `calc(-50% + ${(k * Math.sin(T.clock * 91)).toFixed(3)}rem) ${(k * Math.sin(T.clock * 73 + 1)).toFixed(3)}rem`;
  }
}

/** A box, and the button that opens it. Any other one does it as well, whoever presses it; Escape has seen enough. */
export class Delivery extends Screen {
  private at: () => Arrival | null; private sign = el('div.ub-new', null, tape('Something new')); private ask = el('div.ub-ask.ub-once'); private out: HTMLElement; private own: string[] = []; private ears = new AbortController();
  constructor(ui: UI, at: () => Arrival | null) { super(ui, 'ub'); this.at = at; this.out = hint(ui, 'back', 'Skip'); this.el.append(this.sign, this.ask, el('div.ub-hints.hints', null, this.out)); this.device(); }

  device(): void {
    const { ui } = this, { players, nav } = ui, several = players.length > 1, all = several ? players.map((p) => nav.glyphsFor(p.device)) : [nav.device]; this.own = all.flatMap((d) => (d.kind === 'keyboard' ? ui.keysFor(d).item : []));
    const keys = all.map((d, i) => el('span.ub-key', { html: actionGlyph(d.kind === 'touch' ? 'go' : 'item', d, ui.keysFor(d)), style: `--at:${-i * 0.2}s;${several ? `--p:${PLAYER_COLORS[i]}` : ''}` }));
    this.ask.replaceChildren(el(`div.ub-keys${several ? '.ub-many' : ''}`, null, ...keys), big('OPEN IT', '.ub-mash'));
  }
  shown(): void {
    const { nav } = this.ui, { signal } = this.ears; nav.onAny = (from, key) => { if (from.kind === 'keyboard' || from.kind === 'gamepad') this.press(key); };
    addEventListener('keydown', (e) => { if (!this.own.includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) this.press(); }, { signal, capture: true }); // the key on the sign works, whatever it is: menus are deaf to Shift, and Backspace means something else to them
    this.el.addEventListener('pointerdown', (e) => { this.press((e.target as Element).closest('[data-key]') ? 'back' : 'ok'); }, { signal });
  }
  hidden(): void { this.ui.nav.onAny = null; this.ears.abort(); }
  private press(key?: NavKey): void { const it = this.at(); if (key === 'back') it?.skip(); else it?.press(); }

  update(): void {
    const it = this.at(); if (!it) return; const open = it.phase !== 'wait'; this.ask.classList.toggle('ub-on', !open && it.clock > 0.45); this.out.classList.toggle('ub-on', it.clock > 0.45 && it.phase !== 'over'); this.sign.classList.toggle('ub-up', open);
  }
}
