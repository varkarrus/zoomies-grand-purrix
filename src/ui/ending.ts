// The words of the last scene (game/ending.ts). They go by its clock, not by one of their own, and nothing here pops, jumps or bounces: everybody is asleep.
import { catById } from '../cats/roster.ts';
import { clamp01 } from '../core/math.ts';
import { CUE } from '../game/ending.ts';
import { el, thousands, type Child } from './dom.ts';
import './ending.css';
import { fit, Screen } from './kit.ts';
import type { UI } from './ui.ts';

/** Something to read: from when to when, and how long it takes to appear and to go. */
interface Line { el: HTMLElement; from: number; to: number; soft: number; was: number }

/** A programme, as they hand it out at the door: what, dots, who. */
const row = (what: string, who: Child): HTMLElement => el('div.hb-row', null, el('span', null, what), el('i'), el('b', null, who));
const role = (text: string): HTMLElement => el('div.hb-role', null, text), large = (...kids: Child[]): HTMLElement => el('div.hb-large.d', null, ...kids), small = (text: string): HTMLElement => el('div.hb-small', null, text);
const names = (cats: readonly string[]): Child[] => cats.flatMap((id, i): Child[] => [i ? (i === cats.length - 1 ? ' and ' : ', ') : null, fit(catById(id).name)]);
const PATIENCE = 4; // seconds in which a second press still means the first one

export class Credits extends Screen {
  /** Somebody would rather go on. */
  onSkip: () => void = () => undefined;
  private now: () => number; private soft: boolean; private lines: Line[] = []; private black = el('div.hb-black'); private dusk = el('div.hb-dusk'); private hint = el('div.hb-hint', null, el('span.hb-keys', null, 'Press again to skip.'), el('span.hb-tap', null, 'Tap again to skip.'), ' On tiptoe, please.');
  private since = 0; private asked = -99; private left = -1; private shade = -1; private dim = -1;

  /** `now` is the time of the scene, `soft` turns the hard cut into a quick fade. */
  constructor(ui: UI, o: { now: () => number; cats: readonly string[]; soft: boolean }) {
    super(ui, 'hb'); this.now = o.now; this.soft = o.soft; const s = ui.save.data.stats, one = o.cats.length < 2; this.el.append(this.dusk);
    const say = (from: number, to: number, cls: string, ...kids: Child[]): void => { const e = el(`div.hb-card${cls}`, { style: 'opacity:0' }, ...kids); this.lines.push({ el: e, from, to, soft: 0.4, was: 0 }); this.el.append(e); };
    this.el.append(this.black);
    say(0.4, CUE.open + 0.2, '.hb-mid', el('div.hb-time.d', null, '6:59'), small('Everybody has been in bed since ten.'));
    say(3.9, 7.8, '.hb-title', large('Home by seven'));
    say(9, 12.5, '', role('Stunts'), ...(s.falls ? [row('Fell off something', `${thousands(s.falls)} time${s.falls === 1 ? '' : 's'}`), row('On purpose', s.falls === 1 ? 'yes' : `${thousands(s.falls)} times`)] : [large('The cats themselves'), small('Nobody had asked them to.')]));
    say(12.8, 16.5, '', role('Furniture (formerly)'), large('One sofa, two lamps, a vase'), small('and all of the mugs but one'));
    say(16.8, 20.2, '', role('Housekeeping'), row('Things knocked over', thousands(s.knocked)), row('Things picked up', 'none'));
    say(20.5, 24.7, '', role('Starring'), el(`div.hb-large.d${o.cats.length > 2 ? '.hb-many' : ''}`, null, ...names(o.cats)), small(one ? 'as the cat who was here all night' : 'as the cats who were here all night'));
    say(25, 28.5, '', role('Travel'), row('Distance, in cats', thousands(s.distance / 1.7)), row('Got as far as', 'this cushion'));
    say(28.8, 32, '', role('Idea, tracks and testing'), large('varkarrus and my sister ShayYay'), small('The good ideas were hers.'));
    say(32.3, 37, '', role('Walls and lettering'), row('Holds the walls up', 'three.js'), row('Big letters, mostly fur', el('span.d', null, 'Bagel Fat One')), row('Small letters', 'Nunito'));
    say(37.3, 40.7, '', role('Whose fault it was'), large('The vacuum cleaner'), small('is helping with enquiries'));
    say(41.2, 45.2, '.hb-quiet', small('And thank you to somebody who said:'), el('div.hb-large.hb-said', null, 'have fun making it.'));
    say(CUE.end, CUE.out - 0.5, '.hb-mid', el('div.hb-end.d', null, 'The end.')); say(CUE.note, CUE.out - 0.5, '.hb-last', small('Until tonight. About three.'));
    this.el.append(this.hint);
  }

  shown(): void { this.since = performance.now(); this.ui.nav.onAny = () => this.press(); }
  hidden(): void { this.ui.nav.onAny = null; }
  /** One press is an accident, two are a wish. Whoever was still busy with the podium has not pressed anything here. */
  private press(): void {
    const t = performance.now(), late = (t - this.asked) / 1000; if (this.left >= 0 || t - this.since < 900) return;
    if (this.now() > CUE.end || (late > 0.25 && late < PATIENCE)) { this.left = 0; this.hint.classList.remove('hb-on'); this.onSkip(); } else if (late >= PATIENCE) { this.asked = t; this.hint.classList.add('hb-on'); }
  }

  update(dt: number): void {
    const t = this.now(), fade = (a: number, b: number): number => { const k = clamp01((t - a) / (b - a)); return k * k * (3 - 2 * k); }; if (this.left >= 0) this.left += dt;
    if ((performance.now() - this.asked) / 1000 > PATIENCE) this.hint.classList.remove('hb-on');
    // the shades: black before and after, dusk behind the words
    let k = t < CUE.open ? 1 : 1 - fade(CUE.open, CUE.open + 2.6); if (this.soft && t >= CUE.cut) k = 0.9 * (1 - fade(CUE.cut, CUE.cut + 0.5)); if (t >= CUE.black) k = 1; if (this.left >= 0) k = Math.max(k, clamp01(this.left / 0.3));
    if (k !== this.shade) { this.shade = k; this.black.style.opacity = k.toFixed(3); }
    const d = 0.55 * fade(4, 5.5) + 0.45 * fade(8, 9.4) - fade(45, 46.2); if (d !== this.dim) { this.dim = d; this.dusk.style.opacity = d.toFixed(3); }
    for (const l of this.lines) { const v = Math.min(fade(l.from, l.from + l.soft), 1 - fade(l.to - l.soft, l.to)) * (this.left >= 0 ? 1 - clamp01(this.left / 0.25) : 1); if (v !== l.was) { l.was = v; l.el.style.opacity = v.toFixed(3); } }
  }
  /** Black, and nothing else any more. */
  get gone(): boolean { return this.left > 0.34; }
}
