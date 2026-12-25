// The parts every screen is made of.
import type { Action } from '../core/save.ts';
import { el, replay, type Child } from './dom.ts';
import { actionGlyph, navGlyph, type GlyphDevice, type NavKey } from './glyphs.ts';
import { sign } from './icons.ts';
import { focusable, type Focusable, type NavEvent } from './nav.ts';
import { plate, type PlateOptions } from './plate.ts';
import type { UI, Viewport } from './ui.ts';

export abstract class Screen {
  readonly ui: UI;
  readonly el: HTMLElement;
  /** Where the focus was when something opened on top of this screen. */
  last: HTMLElement | null = null;
  constructor(ui: UI, cls: string) { this.ui = ui; this.el = el(`section.scr.${cls}`); }
  /** What to focus on arrival. */
  first(): HTMLElement | null { return null; }
  /** Return true to keep an event from the default handling. */
  event(_e: NavEvent): boolean { return false; }
  back(): void { this.ui.back(); }
  /** Put on screen, for the first time or again. */
  shown(): void {}
  hidden(): void {}
  update(_dt: number): void {}
  /** The player switched devices: redraw what depends on it (glyph slots do so by themselves). */
  device(): void {}
  /** The part of the window left free for the cat in 3D, if this screen has its own idea of that. */
  stage(): Viewport | null { return null; }
}

/** Display lettering with a fat outline. */
export const big = (text: string, cls = ''): HTMLElement => el(`span.d.o${cls}`, null, text);

const ruler = document.createElement('canvas').getContext('2d');
/** The same for names: as large as `--size` where there is room, smaller where the box around it (`.room`) is not that wide. */
export function snug(text: string): HTMLElement {
  const name = big(text, '.snug');
  if (ruler) {
    ruler.font = "100px 'Bagel Fat One'";
    // the outline and its shadow need a little space, too
    name.style.setProperty('--em', (Math.max(...text.split('\n').map((s) => ruler.measureText(s).width)) / 100 + 0.3).toFixed(2));
  }
  if (FAR.test(text)) name.classList.add('far');
  return name;
}
/** Letters that the poster font does not have. The system lends us its own, the fat ones if it can. */
const FAR = /[^\u0000-\u00ff\u2018-\u201d\u2026]/;
/** A cat can be called anything, but the lists were laid out for Captain Patches: nobody gets more room than he does. */
export function fit(name: string): Child {
  if (ruler) ruler.font = "100px 'Bagel Fat One'"; const wide = ruler?.measureText(name).width ?? 0;
  return wide <= 760 && !FAR.test(name) ? name : el('span.far', { style: `font-size:${Math.min(100, 76000 / wide).toFixed(1)}%` }, name);
}

const GLYPH = 'data-nav', DEED = 'data-act';
/** A menu button that always shows the device in use. */
export const glyph = (ui: UI, k: NavKey | 'move'): HTMLElement => el('span.gl', { [GLYPH]: k, html: navGlyph(k, ui.nav.device) });
/** The button for something a cat does. */
export const deed = (ui: UI, a: Action | 'steer' | 'pause'): HTMLElement => el('span.gl', { [DEED]: a, html: actionGlyph(a, ui.nav.device, ui.keysFor(ui.nav.device)) });

export function redrawGlyphs(root: HTMLElement, dev: GlyphDevice, ui: UI): void {
  for (const e of root.querySelectorAll<HTMLElement>(`[${GLYPH}]`)) e.innerHTML = navGlyph(e.getAttribute(GLYPH) as NavKey, dev);
  for (const e of root.querySelectorAll<HTMLElement>(`[${DEED}]`)) e.innerHTML = actionGlyph(e.getAttribute(DEED) as Action, dev, ui.keysFor(dev));
}

/** "[Esc] Back": also a button for mice and fingers. Without a label it huddles up to the next one. */
export const hint = (ui: UI, k: NavKey | 'move', label: string): HTMLElement =>
  el(`span.hint${label ? '' : '.pair'}`, k === 'move' ? null : { 'data-key': k }, k === 'back' ? el('span.touchback', { html: sign('left') }) : null, glyph(ui, k), label);

/** Changes what a hint says. */
export function rename(h: HTMLElement, label: string): void { if (h.lastChild && h.lastChild.nodeValue !== label) h.lastChild.nodeValue = label; }

/** The strip along the bottom: the narrator on the left, buttons on the right. */
export function footer(ui: UI, say: string, ...hints: HTMLElement[]): { root: HTMLElement; say(s: string): void } {
  const line = el('span.say', null, say);
  const root = plate(el('footer.footer.au', null, line, el('span.hints', null, ...hints)), { seed: 5, ink: 0, cut: 0.4, r: 0, torn: ['t'], core: '#8d7cc8', drop: null });
  return {
    root,
    say: (s) => { if (line.textContent === s) return; line.textContent = s; replay(line, 'say'); },
  };
}

/** Flat colour, wandering paws and halftone. */
export const backdrop = (bg: string, bg2: string, bg3: string): HTMLElement => el('div.bg', { style: `--bg:${bg};--bg2:${bg2};--bg3:${bg3}` });

/** Heading on an ink plate. */
export const heading = (text: string, r = -2, seed = 3): HTMLElement => plate(el('div.title-tag.al', { style: `rotate:${r}deg` }, el('span.d', null, text)), { seed, ink: 0, cut: 0.35, r: 0.8 });

export const tape = (text: Child, seed = 9, cls = ''): HTMLElement => plate(el(`span.tape${cls}`, null, text), { seed, ink: 0, r: 0.05, cut: 0.12, torn: ['l', 'r'], drop: [0.12, 0.2] });

/** What a cat is known for, on its slip of paper. A long line breaks where a sentence ends, if one ends in a good place. */
export function motto(text: string): HTMLElement {
  const at = text.length > 40 ? [...text.matchAll(/[.!?] /g)].map((m) => m.index + 2).filter((i) => i < 40 && text.length - i < 40).pop() : 0;
  return plate(el('div.cs-line', null, ...(at ? [text.slice(0, at), el('br'), text.slice(at)] : [text])), { seed: 7, cut: 0.3 });
}

/** A press-me sticker. */
export const button = (cls: string, f: Focusable, o: PlateOptions, ...kids: Child[]): HTMLElement => focusable(plate(el(`div.${cls}`, null, ...kids), o), f);
