// Touch controls: steer by sliding a thumb anywhere on the left, everything else on the right. The cat runs by itself.
import type { CatInput, ItemId } from '../core/types.ts';
import { el } from './dom.ts';
import { INK, itemIcon, sign } from './icons.ts';
import type { UI } from './ui.ts';

type Held = 'jump' | 'drift' | 'item' | 'zoomies' | 'brake';
const LABEL: Record<Held, string> = { jump: 'Jump', drift: 'Drift', item: 'Item', zoomies: 'Zoomies', brake: 'Brake' };
const art: Record<Held, string> = {
  jump: `<svg viewBox="0 0 100 100"><path d="M50 14L84 54H64V86H36V54H16Z" fill="#fff6e4" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></svg>`,
  drift: `<svg viewBox="0 0 100 100"><path d="M34 12C22 34 16 58 20 88C36 64 44 38 34 12ZM60 12C48 34 42 58 46 88C62 64 70 38 60 12ZM86 12C74 34 68 58 72 88C88 64 96 38 86 12Z" fill="#fff6e4" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/></svg>`,
  item: itemIcon('hairball'), zoomies: sign('eye'), brake: sign('down'),
};

export class TouchPad implements CatInput {
  throttle = 0; brake = 0; steer = 0;
  jump = false; drift = false; item = false; zoomies = false; lookBack = false;
  /** True while the overlay is up: the game should read this instead of the other devices for player one. */
  active = false;

  readonly el: HTMLElement;
  private ui: UI;
  private knob = el('div.t-knob');
  private pad = el('div.t-pad', null, this.knob);
  private finger = -1;
  private x0 = 0;
  private held: Record<Held, number> = { jump: -1, drift: -1, item: -1, zoomies: -1, brake: -1 };
  private buttons: Partial<Record<Held, HTMLElement>> = {};

  constructor(ui: UI) {
    this.ui = ui;
    const zone = el('div.t-zone', null, this.pad), right = el('div.t-right');
    for (const k of ['zoomies', 'brake', 'item', 'drift', 'jump'] as const) {
      const b = el(`div.t-btn.t-${k}`, { html: art[k] }, el('span.d.o', null, LABEL[k]));
      b.addEventListener('pointerdown', (e) => { b.setPointerCapture(e.pointerId); this.held[k] = e.pointerId; b.classList.add('down'); });
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { this.held[k] = -1; b.classList.remove('down'); });
      if (k === 'item' || k === 'zoomies') b.classList.add('idle');
      this.buttons[k] = b;
      right.appendChild(b);
    }
    zone.addEventListener('pointerdown', (e) => {
      if (this.finger >= 0) return;
      zone.setPointerCapture(e.pointerId);
      this.finger = e.pointerId; this.x0 = e.clientX;
      const r = zone.getBoundingClientRect();
      this.pad.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
      this.pad.classList.add('show');
    });
    zone.addEventListener('pointermove', (e) => { if (e.pointerId === this.finger) this.slide(e.clientX); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) zone.addEventListener(t, (e) => { if (e.pointerId === this.finger) this.letGo(); });
    const stop = el('div.t-pause', { html: `<svg viewBox="0 0 100 100"><path d="M26 18H42V82H26ZM58 18H74V82H58Z" fill="#fff6e4" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/></svg>` });
    stop.addEventListener('click', (e) => { e.stopPropagation(); ui.host.pause(true); });
    this.el = el('div.touch', null, zone, right, stop);
  }

  /** Straight on, whatever the thumb may still be doing: after a pause or a race it has to be put down again. */
  letGo(): void { this.finger = -1; this.slide(this.x0); this.pad.classList.remove('show'); }

  private slide(x: number): void {
    const reach = Math.max(48, 7.4 * parseFloat(document.documentElement.style.fontSize || '16')), v = Math.max(-1, Math.min(1, (x - this.x0) / reach));
    // The thumb rests: ignore the first tenth.
    this.steer = Math.abs(v) < 0.1 ? 0 : v;
    this.knob.style.transform = `translate(${v * reach}px, 0)`;
  }

  /** The item button shows what it would throw. */
  holding(item: ItemId | null): void {
    const b = this.buttons.item;
    if (!b) return;
    if (item && b.firstElementChild) b.firstElementChild.outerHTML = itemIcon(item);
    b.classList.toggle('idle', !item);
  }
  zoomReady(on: boolean): void { this.buttons.zoomies?.classList.toggle('idle', !on); this.buttons.zoomies?.classList.toggle('hot', on); }

  /** Shows or hides the overlay after a change of device or screen. */
  refresh(): void {
    const on = this.ui.nav.device.kind === 'touch' && this.ui.root.classList.contains('racing') && !this.ui.top();
    if (on === this.active) return;
    this.active = on;
    this.el.classList.toggle('show', on);
    this.letGo();
  }

  update(): void {
    if (!this.active) { this.throttle = this.brake = this.steer = 0; this.jump = this.drift = this.item = this.zoomies = false; return; }
    this.jump = this.held.jump >= 0; this.drift = this.held.drift >= 0; this.item = this.held.item >= 0; this.zoomies = this.held.zoomies >= 0;
    this.brake = this.held.brake >= 0 ? 1 : 0;
    this.throttle = this.brake ? 0 : 1;
  }
}
