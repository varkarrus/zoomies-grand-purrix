// The words of the two songs that have some, at the bottom of the race: the line Catsune Myew is singing fills with colour as she goes, and below it
// stands what it means. One line for everybody on the sofa. It hangs between the HUDs, so it goes when they go; what it has to say comes from audio/karaoke.ts.
import { singing, type LyricLine } from '../audio/karaoke.ts';
import { el, TextSlot } from './dom.ts';
import type { HudView } from './hud.ts';
import { sign } from './icons.ts';
import type { UI } from './ui.ts';

/** Songs with words. */
export const SUNG: ReadonlySet<string> = new Set(['homeroom', 'homeroom-b']);
/** So many beats before it starts a line may be read, unless the one before it is still being sung. */
const EARLY = 2;
/** The letters of .sing in ui.css: they are measured here, so that nobody has to lay out the page for it. */
const FACES = '"Bagel Fat One", "Hiragino Maru Gothic ProN", "Yu Gothic UI", "Yu Gothic", Meiryo, "Noto Sans CJK JP", "Noto Sans JP", sans-serif', GAP = 0.12; // and its word-spacing: outlines eat up the gaps between the words

/** A written line: how wide it is in em, the small lines below it likewise, and where the gaps between its letters are, 0..1. */
interface Ruler { em: number; romaji: number; below: number; where: number[] }
const rulers = new Map<LyricLine, Ruler>();
let pen: CanvasRenderingContext2D | null = null;

/** `small`: the font of the lines below. */
function measure(line: LyricLine, small: string): Ruler {
  let r = rulers.get(line); if (r) return r;
  pen ??= document.createElement('canvas').getContext('2d')!; pen.font = `bold 100px ${FACES}`;
  const { text } = line, till = (i: number): number => { const s = text.slice(0, i); return pen!.measureText(s).width / 100 + GAP * (s.split(' ').length - 1); }, em = till(text.length);
  r = { em, romaji: 0, below: 0, where: [0] }; for (let i = 1; i <= text.length; i++) r.where.push(till(i) / em);
  pen.font = small; r.romaji = pen.measureText(line.romaji).width / 100; r.below = pen.measureText(line.below).width / 100;
  rulers.set(line, r); return r;
}

export class SingAlong {
  private ui: UI; private huds: readonly HudView[]; private el: HTMLElement;
  private text = new TextSlot(el('span.d.o')); private paint = new TextSlot(el('span.d.paint')); private romaji = new TextSlot(el('div.s-small.s-romaji.o')); private below = new TextSlot(el('div.s-small.o'));
  private line: LyricLine | null = null; private ruler: Ruler | null = null; private sung = ''; private on = false; private small: string;

  constructor(ui: UI, huds: readonly HudView[]) {
    this.ui = ui; this.huds = huds;
    this.el = el(`div.sing${huds.length > 1 ? '.many' : ''}`, { 'aria-hidden': 'true' }, el('div.s-line', null, this.text.host, this.paint.host, el('span.s-paw', { html: sign('pawInk') })), this.romaji.host, this.below.host);
    huds[0].el.after(this.el); const s = getComputedStyle(this.below.host); this.small = `${s.fontWeight} 100px ${s.fontFamily}`; this.settle();
  }

  /** Words to a song that has been turned down to nothing would only be in the way. */
  private get wanted(): boolean { const S = this.ui.save.settings; return S.singAlong && S.master * S.music > 0; }
  /** The option was switched: the HUDs make room for the words, or take it back. */
  private settle(): void { this.on = this.wanted; for (const h of this.huds) h.words = this.on; this.ui.layoutHuds(); }

  /** Every frame. `away`: something else is on the screen. */
  update(away = false): void {
    if (this.on !== this.wanted) this.settle();
    const now = away || !this.on ? null : singing() ?? singing(EARLY), line = now?.line ?? null;
    if (line !== this.line) {
      this.line = line; this.el.classList.toggle('on', line !== null);
      if (line) {
        const r = (this.ruler = measure(line, this.small)); this.text.set(line.text); this.paint.set(line.text); this.romaji.set(line.romaji); this.below.set(line.below);
        for (const [e, em] of [[this.el, r.em], [this.romaji.host, r.romaji], [this.below.host, r.below]] as [HTMLElement, number][]) e.style.setProperty('--em', Math.max(1, em).toFixed(2));
      }
    }
    if (!now || !this.ruler) return;
    // `sung` counts letters, and letters are not equally wide
    const { where } = this.ruler, x = now.sung * (where.length - 1), i = Math.min(where.length - 1, Math.floor(x) + 1), k = x - i + 1, sung = `${((where[i - 1] + (where[i] - where[i - 1]) * k) * 100).toFixed(1)}%`;
    if (sung !== this.sung) { this.sung = sung; this.el.style.setProperty('--sung', sung); }
  }
}
