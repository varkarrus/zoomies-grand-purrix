// WHILE YOU WERE OUT. The pink telephone slip in all its sizes: pinned up beside the tracks, a note in the corner of the screen while running, and
// as large as the screen when they are back. Printed in ink, filled in with a blue pen by somebody without thumbs. What the items mean and when one
// is done is the business of src/game/chores.ts; what it looks like is the last section of ui.css.
import { CHORE_TIME, choresOf, HURRY_TIME, tickedOf, WHEN, type Chore } from '../game/chores.ts';
import type { TrackInfo } from '../core/types.ts';
import { clock, el, pic, replay, TextSlot } from './dom.ts';
import { pawPrint, sign } from './icons.ts';
import { big, button, footer, hint, Screen } from './kit.ts';
import { pen, penTick, strokes } from './pen.ts';
import { plate } from './plate.ts';
import type { UI } from './ui.ts';

/** What a slip needs to know about a run, at any moment. A ChoreWatch is one. */
export interface SlipState {
  readonly list: readonly Chore[]; readonly done: readonly boolean[];
  /** 0..1 per item, and the counter to show with it. */
  readonly part: readonly number[]; readonly tally: readonly string[];
  /** Items ticked in this run, in the order it happened. */
  readonly fresh: readonly number[];
  readonly left: number; readonly over: 'time' | 'all' | null;
  /** This slip was finished before; this is a clean copy. */
  readonly again: boolean;
}

/** What the cat writes at the bottom, by the number of ticks. */
const REMARKS = ['Nobody called. Nothing happened.', 'It was like that before.', 'It was the wind.', 'The dog did it. Get a dog.', 'You were gone for years.', 'Please go out again tomorrow.', 'All done. What is for dinner?'];
/** What there is to say about it. */
const VERDICT = [
  'Not one thing. Now they will think something is wrong.', 'One thing. It is a start.', 'Two things. A quiet afternoon, all in all.', 'Half of it. They will talk about which half.',
  'Four things. They will notice. They will not know who.', 'All but one. You will think of it at three in the morning.', 'Everything. Go to sleep. You have earned it.',
];
const TWICE = 'You had done all of this before. It shows.';
/** After some items there is more to say than that they are done. */
const POSTSCRIPT: Partial<Record<Chore['kind'], string>> = { dot: 'There was nothing under the paw.', splash: 'We do not talk about it.', nap: 'It was very tiring.' };

const BOX = '<svg viewBox="0 0 24 24"><path d="M2.600 3.200L21.200 2.400 21.700 21.200 2.200 21.600Z" fill="#fff" fill-opacity=".62" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round"/></svg>';
const PAW = `<svg viewBox="-54 -54 108 108"><g fill="currentColor">${pawPrint}</g></svg>`;
const PIN = '<svg viewBox="0 0 60 60"><ellipse cx="37" cy="42" rx="17" ry="9" fill="#1c1330" fill-opacity=".35"/><circle cx="29" cy="28" r="18.500" fill="#ff4565" stroke="#2a1f3d" stroke-width="6"/><circle cx="29" cy="28" r="9.500" fill="none" stroke="#c4204a" stroke-width="3.500"/><path d="M17 23Q20 15 28 14" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round"/></svg>';
const TURN = [-5, 3, -2, 6, -7, 1];
/** The words of an item. Two sentences that do not fit on one line break between them: that is where the joke is. (Not if one of them, with so many letters `beside` it, is too long for a line itself.) */
const said = (text: string, beside = 0): HTMLElement => { const all = text.split(/(?<=\.) /), split = all.length > 1 && all.every((s) => s.length + beside < 28); return el('span.tx', null, ...(split ? all.flatMap((s, i) => [i ? ' ' : null, el('span.se', null, s)]) : [text])); };
const box = (i: number): HTMLElement => el('span.bx', null, pic(BOX, 'b0'), pic(penTick(TURN[i % 6]), 'tk'));

/** A finished slip gets a gold star, as at school. On the card of a track it is a star; before that a scrap of pink paper says how far it is. */
export function slipBadge(track: string, ticked: readonly string[]): string | null {
  const n = tickedOf(track, ticked), of = choresOf(track).length; if (!n || !of) return null; if (n >= of) return sign('starInk');
  return `<svg viewBox="0 0 100 100"><g transform="rotate(7 50 50)"><path d="M9 22L88 16 92 84 13 88Z" fill="#2a1f3d" stroke="#2a1f3d" stroke-width="15" stroke-linejoin="round"/><path d="M9 22L88 16 92 84 13 88Z" fill="#ffb3cd"/><path d="M10 34L89 28 88 16 9 22Z" fill="#ff86af"/><text x="51" y="75" text-anchor="middle" font-family="Bagel Fat One" font-size="45" fill="#2a1f3d">${n}/${of}</text></g></svg>`;
}
/** For the main menu and the scrapbook. */
export const slipIcon = '<svg viewBox="0 0 100 100"><g transform="rotate(8 50 50) translate(-8 -8) scale(1.16)" stroke-linejoin="round" stroke-linecap="round"><path d="M17 8L83 5 86 92 15 95Z" fill="#ffb3cd" stroke="#2a1f3d" stroke-width="8"/><path d="M19 11L81 8.500 81.800 24 18.600 26Z" fill="#ff86af"/><path d="M29 18.500L70 16.500" stroke="#2a1f3d" stroke-width="5"/><g fill="#fff" fill-opacity=".75" stroke="#2a1f3d" stroke-width="4"><path d="M26 36L39 35.500 39.500 48 26.500 48.500ZM26 55L39 54.500 39.500 67 26.500 67.500ZM26 74L39 73.500 39.500 86 26.500 86.500Z"/></g><path d="M48 42.500L74 41.500M48 61.500L70 60.500M48 80.500L75 79.500" stroke="#2a1f3d" stroke-width="5"/><path d="M27 40L33 46 47 28M27 59L33 65 47 47" fill="none" stroke="#2f55e0" stroke-width="7"/></g></svg>';

// ------------------------------------------------------------------------------------------------- the slip itself

/** The whole form. Sizes are in em: the font size of the place it is put decides how large it is. */
export class Slip {
  readonly el: HTMLElement;
  private rows: HTMLElement[] = []; private readonly body = el('div.sl-b'); private readonly o: { remarks?: boolean };
  /** `remarks`: with room for what else there is to say. */
  constructor(o: { remarks?: boolean; seed?: number } = {}) {
    this.o = o; this.el = plate(el('div.slip', null, pic(PIN, 'sl-pin'), this.body), { seed: o.seed ?? 640, cut: 0.35, r: 0.25, ink: 0.3, torn: ['t'], core: '#ffe3ee', drop: [0.4, 0.6] });
  }

  /** A fresh sheet: for this track, with these items ticked. `tally`: what to write behind the others. */
  fill(track: string, list: readonly Chore[], done: (c: Chore, i: number) => boolean, tally: (i: number) => string = () => ''): void {
    const field = (label: string, cls: string, ...what: HTMLElement[]): HTMLElement => el(`div.sl-f${cls}`, null, el('small', null, label), el('span.ln', null, ...what));
    this.rows = list.map((c, i) => { const on = done(c, i), n = on ? '' : tally(i); return el(`div.sl-i${on ? '.on' : ''}`, null, box(i), said(c.text, n.length), n ? el('b.ct', null, n) : null); });
    this.body.replaceChildren(
      el('div.sl-h', null, 'While you were out'),
      el('div.sl-2', null, field('To', '', el('span.pen', { html: pen('the humans') })), field('Time', '.t', el('span.pen', { html: pen(WHEN[track] ?? 'after dark') }))),
      el('div.sl-l', null, ...this.rows),
      ...(this.o.remarks ? [field('Remarks', '.rm', el('span.pen.writing'))] : []),
      el('div.sl-2.end', null, field('Signed', '.sg', pic(PAW, 'paw')), el('div.sl-z', null, 'Form 9. No reply necessary.')));
    this.el.classList.toggle('full', this.rows.every((r) => r.classList.contains('on')));
  }
  /** Ticks item `i` while everybody watches. */
  tick(i: number): void { const r = this.rows[i]; if (!r) return; r.classList.add('on', 'now'); r.querySelector('.ct')?.remove(); }
  /** Writes a remark, letter by letter. Returns how many seconds that takes. */
  remark(text: string): number { const at = this.body.querySelector('.rm .pen'); if (at) at.innerHTML = pen(text); return strokes(text) * 0.028 + 0.1; }
  sign(): void { this.el.classList.add('signed'); }
  star(): void { this.el.append(pic(sign('starInk'), 'sl-star')); }
}

// ---------------------------------------------------------------------------------------------- while running

/** The note in the corner, the clock above it, and what is said when something is ticked. Writes to the page only what changed. */
export class SlipNote {
  readonly clock: HTMLElement; readonly el: HTMLElement;
  private readonly slip: SlipState; private readonly hud: HTMLElement; private readonly stage: HTMLElement; private readonly ui: UI;
  private readonly digits = ['0', '0', '0'].map(() => new TextSlot(el('i'))); private readonly rows: { el: HTMLElement; tally: TextSlot; bar: HTMLElement; done: boolean; part: number }[];
  private left = -1; private told = 0; private over = false; private early = false;

  constructor(ui: UI, slip: SlipState, hud: HTMLElement, stage: HTMLElement) {
    this.ui = ui; this.slip = slip; this.hud = hud; this.stage = stage;
    this.clock = plate(el('div.w-clock', null, el('small', null, 'Back in'), el('span.d', null, this.digits[0].host as HTMLElement, el('i.p', null, ':'), this.digits[1].host as HTMLElement, this.digits[2].host as HTMLElement)), { seed: 641, ink: 0.11, cut: 0.2, r: 0.7, drop: [0.16, 0.26] });
    this.rows = slip.list.map((c, i) => { const tally = new TextSlot(el('b.ct')), bar = el('i.bar'), done = slip.done[i]; return { el: el(`div.w-i${done ? '.on' : ''}`, null, box(i), el('span.tx', null, c.short), tally.host as HTMLElement, bar), tally, bar, done, part: -1 }; });
    this.el = plate(el('div.w-note', null, el('div.w-h', null, 'While you were out'), ...this.rows.map((r) => r.el), el('div.w-foot', null, 'Pink notes show you where.')), { seed: 642, cut: 0.22, r: 0.2, ink: 0.2, torn: ['t'], core: '#ffe3ee', drop: [0.22, 0.34] });
    this.told = slip.fresh.length; this.update();
  }

  update(): void {
    const S = this.slip, left = Math.ceil(S.left - 1e-6), early = S.left >= CHORE_TIME;
    if (left !== this.left) {
      if (this.left > HURRY_TIME && left === HURRY_TIME) this.say('That was the car.', 'final', '#ff8f9f');
      this.left = left; this.digits[0].set(String(Math.floor(left / 60))); this.digits[1].set(String(Math.floor((left % 60) / 10))); this.digits[2].set(String(left % 10));
      this.clock.classList.toggle('late', left <= HURRY_TIME); if (left <= HURRY_TIME && left > 0 && !S.over) replay(this.clock, 'bump');
    }
    if (early !== this.early) { this.early = early; this.hud.classList.toggle('early', early); } // time to read, before it starts
    for (let i = 0; i < this.rows.length; i++) {
      const r = this.rows[i], done = S.done[i], part = done ? 0 : Math.round(S.part[i] * 60) / 60;
      if (done !== r.done) { r.done = done; r.el.classList.add('on', 'now'); setTimeout(() => r.el.classList.remove('now'), 1900); }
      r.tally.set(done ? '' : S.tally[i]); if (part === r.part) continue;
      if (!done && part < r.part - 0.1) { replay(r.el, 'shake'); r.el.animate([{ offset: 0, color: 'var(--cherry)' }, { offset: 0.5, color: 'var(--cherry)' }], 900); } // something fell over, or somebody got up too early: from the beginning
      r.part = part; r.bar.style.transform = `scaleX(${part})`;
    }
    for (; this.told < S.fresh.length; this.told++) this.announce(S.list[S.fresh[this.told]]);
    if (S.over && !this.over) { this.over = true; this.end(S.over); }
  }

  private announce(c: Chore): void {
    const more = POSTSCRIPT[c.kind], t = plate(el('div.w-done', null, el('div', null, pic(penTick(-4), 'tk'), said(`${c.text}.`)), more ? el('small', null, more) : null), { seed: 643, cut: 0.22, r: 0.2, ink: 0.24, torn: ['l', 'r'], core: '#ffe3ee', drop: [0.24, 0.36] });
    t.addEventListener('animationend', (e) => { if (e.target === t) t.remove(); }); const before = [...this.stage.querySelectorAll('.w-done')], last = before.pop(); for (const b of before) b.remove(); last?.classList.add('old'); this.stage.append(t); // two at once: the first one makes room
  }
  private say(s: string, kind: string, color: string, more?: string): void {
    const t = el(`div.banner.${kind}.w-say`, null, el('span.d.o', { style: `color:${color}` }, s), more ? el('small.o', null, more) : null); if (!kind.startsWith('finish')) t.addEventListener('animationend', () => t.remove()); this.stage.append(t);
  }
  private end(how: 'time' | 'all'): void {
    this.hud.classList.add('done'); for (const b of this.stage.querySelectorAll('.w-done')) b.remove();
    if (how === 'all') { this.say('All done.', 'finish', '#ffd23f', `And ${clock(this.slip.left, 0)} to spare.`); return; }
    this.stage.prepend(el('div.w-door', { html: DOOR })); this.say('They are back.', 'finish.w-back', '#fff6e4', 'Look innocent.');
  }
}

/** Light from the hall, and as much of two people as a cat gets to see. They have been shopping. */
const DOOR = ((): string => {
  const I = '#2a1f3d', shoe = (x: number, y: number, c: string, dark: string): string => `<g transform="translate(${x} ${y})"><path d="M2-34L4 20Q-58 24-84 44Q-98 58-94 74H92Q100 20 88-34Z" fill="${c}"/><path d="M-94 60Q-60 52-30 60T92 56V78H-92Q-100 72-94 60Z" fill="#fff6e4"/><path d="M-22 30L-8 48M0 24L14 42M22 20L36 36" fill="none" stroke-width="7"/><path d="M60-30Q82 8 78 54" fill="none" stroke="${dark}" stroke-width="10"/></g>`;
  const bag = `<g transform="rotate(4 210 200)"><path d="M168 226L150 96Q160 84 172 96L196 226Z" fill="#e2a95c"/><path d="M160 118L176 112M165 146L182 140M170 174L187 168" fill="none" stroke-width="6"/><path d="M214 222C206 190 214 162 232 146C222 128 216 108 222 88C238 94 250 104 256 116C268 104 284 98 300 98C300 118 290 134 276 144C286 168 284 198 272 224Z" fill="#7cc4d8"/><path d="M130 214L286 208 300 420 118 426Z" fill="#dcae72"/><path d="M130 214L286 208 288 236 128 242Z" fill="#c8965a" stroke="none"/><path d="M130 214L286 208 300 420 118 426Z" fill="none"/><path d="M172 330C192 302 226 302 246 326L268 308Q264 328 270 348L246 336C228 358 194 358 172 330Z" fill="#ff4565"/><path d="M172 214C166 160 178 128 200 116C226 126 240 156 242 211" fill="none" stroke-width="8"/></g>`;
  return `<svg viewBox="0 0 640 720" preserveAspectRatio="xMaxYMax meet"><defs><linearGradient id="hall" gradientUnits="userSpaceOnUse" x1="660" y1="208" x2="-120" y2="436"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".85"/><stop offset=".55" stop-color="#ffdf94" stop-opacity=".42"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient></defs>
    <path class="ray" d="M660-577L-120 740H660Z" fill="url(#hall)"/><g stroke="${I}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">
    <g class="who w2"><g transform="translate(16 -14)"><path d="M470 40L484 470H540L548 40ZM578 40L584 480H640L650 40Z" fill="#e3a57e"/><path d="M480 372L484 560H541L543 372ZM582 372L586 560H640L642 372Z" fill="#fff6e4"/><path d="M482 408H542M483 448H542M484 488H541M584 408H642M585 448H642M586 488H641" stroke="#41cf8a" stroke-width="17" stroke-linecap="butt"/><path d="M480 372L484 560H541L543 372ZM582 372L586 560H640L642 372Z" fill="none"/>${shoe(500, 582, '#ffd23f', '#d99a1c')}${shoe(604, 596, '#ffd23f', '#d99a1c')}<path d="M462-600L424 176Q476 204 536 184T664 188V-600Z" fill="#7b5cff"/><path d="M494-600L478 180M558-600L562 180" fill="none" stroke-width="6" stroke-opacity=".55"/></g></g>
    <g class="who w1"><g transform="translate(-92 0)"><path d="M386-600L398 580H486L500 120 512 590H600L632-600Z" fill="#4a6aa8"/><path d="M500 120V-600M414-600L426 540" fill="none" stroke-width="6" stroke-opacity=".5"/><path d="M394 556H490V592H396ZM508 566H606V602H510Z" fill="#3a558c"/>${shoe(424, 622, '#8f4e2c', '#6b3519')}${shoe(542, 634, '#8f4e2c', '#6b3519')}
      ${bag}<path d="M430-600L236-30 176 78Q160 110 176 130Q206 148 236 132L300 30 550-600Z" fill="#f0f3fa"/><path d="M170 92Q158 118 168 136Q184 154 206 146Q230 150 238 128L230 104Z" fill="#e3a57e"/><path d="M186 122L190 142M206 124L210 144" fill="none" stroke-width="6"/></g></g></g></svg>`;
})();

// ----------------------------------------------------------------------------------------------- they are back

export interface SlipData { track: TrackInfo; cat: string; slip: SlipState }

/** The slip, as the humans will find it. New ticks are made one after the other, then there is a remark, and a signature. */
export class SlipEnd extends Screen {
  private readonly paper = new Slip({ remarks: true, seed: 645 }); private readonly nav: HTMLElement; private readonly count = big('', '.num'); private t = 0; private cues: { at: number; f: () => void }[] = [];

  constructor(ui: UI, d: SlipData) {
    super(ui, 'slipend'); const S = d.slip, of = S.list.length, n = S.done.filter(Boolean).length, six = of ? Math.round((n / of) * 6) : 0, was = n - S.fresh.length, say = (k: number): void => { this.count.textContent = `${k} of ${of}`; };
    this.paper.fill(d.track.id, S.list, (_, i) => S.done[i] && !S.fresh.includes(i), (i) => S.tally[i]); say(was);
    const away = (to: 'main' | 'tracks') => (): void => { ui.flow = 'chores'; ui.goingTo = to; ui.host.quit(); }; let used = false;
    const act = (label: string, run: () => void, i: number): HTMLElement => button('btn', { ok: () => { if (used) return; used = true; run(); }, sound: 'uiStart' }, { seed: 646 + i, cut: 0.26, r: 1 }, el('span.d', null, label));
    this.nav = el('nav.actions.ar', { 'data-wrap': 'y', style: '--i:16' }, act('Again', () => ui.host.restart(), 0), act('Another track', away('tracks'), 1), act('Leave it on the table', away('main'), 2));
    const line = el('p.wait', null, S.again ? TWICE : VERDICT[six]);
    this.el.append(el('div.veil2'), el('div.se-paper', null, this.paper.el), el('div.se-side', null, el('div.se-n', null, this.count), line, this.nav), footer(ui, `${d.track.name}${/[!?.]$/.test(d.track.name) ? '' : '.'} They will be out again tomorrow.`, hint(ui, 'ok', 'Choose')).root);
    // pen, paw, star
    let at = 0.75; for (const [k, i] of S.fresh.entries()) { this.cue(at, () => { this.paper.tick(i); say(was + k + 1); replay(this.count, 'bump'); ui.host.sfx('uiToggle'); }); at += 0.46; }
    this.cue(at - 0.1, () => line.classList.remove('wait')); // first the ticks, then what there is to say about them
    at += 0.15; let took = 0; this.cue(at, () => { took = this.paper.remark(S.again && n === of ? 'Nothing new to report.' : REMARKS[six]); this.cue(this.t + took + 0.15, () => { this.paper.sign(); ui.host.sfx('knockSoft'); }); if (n === of) this.cue(this.t + took + 0.7, () => { this.paper.star(); ui.host.sfx('tier3'); ui.host.voice(d.cat, 'happy'); }); });
  }
  private cue(at: number, f: () => void): void { this.cues.push({ at, f }); this.cues.sort((x, y) => x.at - y.at); }

  update(dt: number): void { this.t += dt; while (this.cues.length && this.cues[0].at <= this.t) this.cues.shift()!.f(); }
  first(): HTMLElement { return this.nav.firstElementChild as HTMLElement; }
  shown(): void { this.ui.host.sfx('pageTurn'); this.ui.host.music('results'); }
  back(): void { this.ui.nav.focus(this.nav.lastElementChild as HTMLElement); } // the way out is the last button
}
