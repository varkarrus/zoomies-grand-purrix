// Options, key bindings, and the illustrated guide to being a cat.
import { catById } from '../cats/roster.ts';
import { COUNTER, last } from '../core/count.ts';
import { canFill, fill, filled } from '../core/fill.ts';
import { ACTIONS, today, unpack, type Action, type Luggage, type SaveData } from '../core/save.ts';
import { updates, VERSION, type UpdateState } from '../core/updates.ts';
import { ITEM_LINES } from './copy.ts';
import { el, pic, thousands } from './dom.ts';
import { padDiagram } from './gamepad.ts';
import { keyCap, type PadBrand } from './glyphs.ts';
import { INK, ITEM_IDS, ITEM_NAMES, itemIcon, sign, type SignName } from './icons.ts';
import { choose, hand, program } from './keep.ts';
import { backdrop, button, deed, footer, glyph, heading, hint, Screen } from './kit.ts';
import { focusable, type NavEvent } from './nav.ts';
import { plate } from './plate.ts';
import { catHead } from './portrait.ts';
import { cat } from './posters.ts';
import type { UI } from './ui.ts';

type Flag = 'autoAccelerate' | 'steerAssist' | 'flashes' | 'outlines' | 'showTimer' | 'singAlong';
type Volume = 'master' | 'music' | 'sfx' | 'shake';
const PAW_KNOB = sign('paw');
/** Files and pages open in answer to a hand, not to a gamepad: browsers are careful with those. */
export const ASK = 'This has to be asked for with a key or a click.';

/** How the downloaded game is doing: a word for the button, and a line about it. */
const DOING: Record<UpdateState['status'], [string, (v: string) => string]> = {
  newest: ['Newest', () => 'The newest there is. Press to look again.'],
  looking: ['Looking', () => 'Looking on GitHub for a newer one\u2026'],
  ready: ['Put it on', (v) => `Version ${v} is here. It goes on by itself at the next start, or press to have it now.`],
  off: ['Look', () => 'Press to see whether there is a newer one.'],
  offline: ['No answer', () => 'GitHub did not answer. Is the internet still there? Press to try again.'],
  damaged: ['Try again', () => 'A newer one arrived in pieces and was thrown away. Press to try again.'],
  program: ['Fetch it', (v) => `Version ${v} needs a fresh download. Press for the page. Your save stays.`],
};
export const waiting = (): string => { const s = updates.now; return s ? DOING[s.status][1](s.next ?? '') : ''; };
/** Puts the new version on at once, or does what has to be done first. */
export function renew(ui: UI): void {
  const s = updates.now; if (!s || s.status === 'looking') return;
  if (s.status === 'ready') { ui.save.flush(); updates.ask('now'); } else if (s.status === 'program') updates.page(); else { s.status = 'looking'; updates.ask('look'); }
}

/** A page of rows: a label, and at the end of it something to turn, to flip or to open. */
abstract class Rows extends Screen {
  protected rows: HTMLElement[] = [];
  protected foot: ReturnType<typeof footer>;
  protected follow: (() => void)[] = []; // keeps those rows true that somebody else can change, too
  constructor(ui: UI, cls: string) { super(ui, cls); this.foot = footer(ui, '', hint(ui, 'ok', 'Change'), hint(ui, 'back', 'Done')); }

  protected group(name: string, seed: number, ...rows: HTMLElement[]): HTMLElement { return plate(el('div.group.a', { style: `--i:${seed % 7}` }, el('h3', null, name), ...rows), { seed, cut: 0.4, r: 1.1, ink: 0.34 }); }

  protected row(label: string, line: string | (() => string), val: HTMLElement, ok: () => void, nudge?: (d: -1 | 1, repeat: boolean) => void): HTMLElement {
    const say = (): void => this.foot.say(typeof line === 'string' ? line : line());
    const r = focusable(plate(el('div.opt', null, el('span', null, label), val), { seed: 410 + this.rows.length, cut: 0.18, r: 0.8, ink: 0.24, drop: [0.16, 0.26] }),
      { ok: () => { ok(); say(); }, nudge: nudge && ((d, rep) => { nudge(d, rep); say(); }), focus: () => { this.moved(); say(); }, sound: null });
    this.rows.push(r);
    return r;
  }

  /** The focus has gone to another row. */
  protected moved(): void {}

  /** A switch for something that is not in our own settings: it shows how things are. */
  protected lever(label: string, line: string, is: () => boolean, set: (on: boolean) => void): HTMLElement {
    const t = plate(el('div.toggle', null, el('div.pawk', { html: PAW_KNOB })), { seed: 7, cut: 0.1, r: 1.3, ink: 0.24, drop: null }), flip = (): void => { this.ui.host.sfx('uiToggle'); set(!is()); }, draw = (): void => { t.classList.toggle('on', is()); };
    this.follow.push(draw); draw();
    return this.row(label, line, el('div.val', null, t), flip, (d, rep) => { if (!rep && is() !== d > 0) flip(); });
  }

  protected link(label: string, line: string, run: (row: HTMLElement) => void, icon: SignName = 'right'): HTMLElement {
    const r: HTMLElement = this.row(label, line, el('div.val', null, pic(sign(icon))), () => { this.ui.host.sfx('uiSelect'); run(r); });
    return r;
  }

  first(): HTMLElement { return this.rows[0]; }
  update(): void { for (const f of this.follow) f(); }
}

export class Options extends Rows {
  private inRace: boolean;

  constructor(ui: UI, inRace = false) {
    super(ui, 'options');
    this.inRace = inRace;
    const s = ui.save.settings, group = this.group.bind(this);
    const quality = ['auto', 'low', 'medium', 'high', 'ultra'] as const;
    this.el.append(backdrop('#ffb52e', '#ffa51c', '#ff9310'), el('div', { style: 'position:absolute;left:3rem;top:2rem' }, heading('Options')),
      el('div.cols', { 'data-order': '' },
        el('div', { style: 'display:flex;flex-direction:column;gap:1.6rem' },
          group('Noise', 400, this.slider('Everything', 'master', 'All of it. Including the purring.'), this.slider('Music', 'music', 'Cat burglar jazz, mostly.'), this.toggle('Sing-along words', 'singAlong', 'Where somebody sings, the words are at the bottom. Neighbours not included.'), this.slider('Paws and claws', 'sfx', 'Footsteps, meows, falling crockery.')),
          group('Running', 401, this.toggle('Runs by itself', 'autoAccelerate', 'You steer, the cat runs. The cat was going to run anyway.'), this.toggle('Steering help', 'steerAssist', 'A gentle nudge away from the edge. Pride not included.'),
            this.toggle('Race timer', 'showTimer', 'Some cats prefer not to know.'),
            this.link('Keys and buttons', 'Who does what. Everything can be moved.', () => ui.push(new Controls(ui))), this.link('How to play', 'Everything a cat can do, with pictures.', () => ui.push(new HowTo(ui))))),
        el('div', { style: 'display:flex;flex-direction:column;gap:1.6rem' },
          group('Picture', 402, ...(canFill() ? [this.whole()] : []),
            this.choice('Quality', () => ({ auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High', ultra: 'Ultra' })[s.quality], (d) => { s.quality = quality[(quality.indexOf(s.quality) + d + 5) % 5]; }, () => ({ auto: 'The game keeps an eye on your computer and adjusts.', low: 'For computers that would rather be napping.', medium: 'Sensible. Very unlike a cat.', high: 'Every whisker.', ultra: 'Every whisker, twice. Your computer may purr.' })[s.quality]),
            this.slider('Camera shake', 'shake', 'How much the world wobbles when you land.'), this.toggle('Screen flashes', 'flashes', 'Turn off if bright flashes bother you.'), this.toggle('Bright outlines', 'outlines', 'Strong coloured outlines round the racers: easier to tell apart in any light.'),
            this.choice('Two players sit', () => (s.split === 'columns' ? 'Side by side' : 'Stacked'), () => { s.split = s.split === 'columns' ? 'rows' : 'columns'; }, () => 'How two players share the screen. Sofas are beyond our control.')),
          inRace ? el('span') : group('Paperwork', 403, ...(updates.now ? [this.link(`Version ${updates.now.version}`, 'Whether there is a newer one, and what is new in it.', () => ui.push(new Version(ui)))] : []), this.link('Who made this', 'Names, as far as they were given.', () => ui.push(new Thanks(ui))), this.link('Your save', 'Take it to another computer or browser, bring one in, or forget it all.', () => ui.push(new Keeping(ui))), ...(COUNTER ? [this.counting()] : []), ui.save.persistent ? el('span') : el('div.note', null, 'This browser does not let us save. Everything is forgotten when you close the page, as cats prefer. Put it into a file first, under Your save.')))),
      updates.now || !VERSION ? el('span') : el('div.version', null, `Version ${VERSION}`),
      this.foot.root);
  }

  private changed(): void { this.ui.save.touch(); this.ui.host.applySettings(); }

  private counting(): HTMLElement {
    const v = el('span.d'), draw = (): void => { const t = this.ui.save.settings.count === 'yes' ? 'On' : 'Off'; if (v.textContent !== t) v.textContent = t; }; this.follow.push(draw); draw();
    return this.row('Race counting', 'What it is good for, what is in it, and whether you want it.', el('div.val', null, v, pic(sign('right'))), () => { this.ui.host.sfx('uiSelect'); this.ui.push(new Counting(this.ui)); });
  }

  private slider(label: string, key: Volume, line: string): HTMLElement {
    const s = this.ui.save.settings, fill = el('div.fill'), knob = el('div.knob', { html: itemIcon('yarn') }), box = el('div.slider', null, el('div.rail'), fill, knob);
    const draw = (): void => { fill.style.transform = `scaleX(${s[key]})`; knob.style.transform = `translateX(${s[key] * 17}rem) rotate(${s[key] * 300}deg)`; };
    const set = (v: number, tick = true): void => {
      const x = Math.min(1, Math.max(0, Math.round(v * 20) / 20));
      if (x === s[key]) return;
      s[key] = x; draw(); this.changed();
      if (tick) this.ui.host.sfx('uiMove');
    };
    const drag = (e: PointerEvent): void => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
    box.addEventListener('pointerdown', (e) => { box.setPointerCapture(e.pointerId); drag(e); });
    box.addEventListener('pointermove', (e) => { if (box.hasPointerCapture(e.pointerId)) drag(e); });
    draw();
    // With the pointer the slider follows the hand; the confirm button steps through quarters.
    return this.row(label, line, el('div.val', null, box), () => { if (!this.ui.root.classList.contains('mouse')) set(s[key] >= 1 ? 0 : s[key] + 0.25); }, (d) => set(s[key] + d * 0.05));
  }

  private toggle(label: string, key: Flag, line: string): HTMLElement {
    const s = this.ui.save.settings, t = plate(el('div.toggle', null, el('div.pawk', { html: PAW_KNOB })), { seed: 7, cut: 0.1, r: 1.3, ink: 0.24, drop: null });
    const draw = (): void => { t.classList.toggle('on', s[key]); };
    const flip = (): void => { s[key] = !s[key]; draw(); this.changed(); this.ui.host.sfx('uiToggle'); };
    draw();
    return this.row(label, line, el('div.val', null, t), flip, (d, rep) => { if (!rep && s[key] !== d > 0) flip(); });
  }

  /** The window needs a moment to grow, and F11 may have been there first: the switch shows how things are. */
  private whole(): HTMLElement {
    return this.lever('Whole screen', 'All of it, right up to the edges. Cats like edges.', filled, (on) => void fill(on).then((ok) => { if (!ok) this.foot.say('The browser would rather be asked with a key or a click.'); }));
  }


  private choice(label: string, value: () => string, step: (d: number) => void, line: () => string): HTMLElement {
    const v = el('span.d', null, value()), go = (d: number): void => { step(d); v.replaceChildren(el('span.flip', null, value())); this.changed(); this.ui.host.sfx('uiToggle'); };
    return this.row(label, line, el('div.val', null, pic(sign('left')), v, pic(sign('right'))), () => go(1), (d) => go(d));
  }

  shown(): void { if (!this.inRace) { this.ui.host.backdrop({ kind: 'none' }); this.ui.host.music('menu'); } }
}

// -------------------------------------------------------------------------------------------- the version

/** The downloaded game looks after itself: whether there is a newer one, and whether it should ask. */
class Version extends Rows {
  constructor(ui: UI) {
    super(ui, 'about'); const word = el('span.d'); let shown = '';
    const ask = this.row('Newer version', waiting, el('div.val', null, word), () => { ui.host.sfx('uiSelect'); renew(ui); }), draw = (): void => {
      const s = updates.now!, now = `${s.status} ${s.next}`; if (now === shown) return; shown = now; word.textContent = DOING[s.status][0]; if (ui.nav.focused === ask) this.foot.say(waiting());
    }; this.follow.push(draw); draw();
    this.el.append(backdrop('#ffb52e', '#ffa51c', '#ff9310'), el('div', { style: 'position:absolute;left:3rem;top:2rem' }, heading('Paperwork')), el('div.one', { 'data-order': '' }, el('div.sits', { html: catHead('biscuit', { bust: true, cut: true }) }),
      this.group(`Version ${updates.now!.version}`, 404, ask, this.lever('Keeps itself up to date', 'Looks for a newer version on GitHub at every start. Your save stays where it is.', () => updates.now!.auto, (on) => { updates.now!.auto = on; updates.ask('auto', on); }),
        this.link('What is new', 'Opens the page of this version on GitHub, in your browser.', () => updates.page(updates.now!.version)))), this.foot.root);
  }
}

// ------------------------------------------------------------------------------------------------- the save

/** What a save is worth, for putting two of them side by side. */
const WORTH: [string, (d: SaveData) => number][] = [
  ['Trophies', (d) => Object.values(d.cups).filter((c) => c.trophy).length], ['Gold ones', (d) => Object.values(d.cups).filter((c) => c.trophy === 'gold').length],
  ['Golden sardines', (d) => Object.values(d.sardines).reduce((n, l) => n + l.length, 0)], ['Chores done', (d) => Object.values(d.chores).reduce((n, l) => n + l.length, 0)],
  ['Best times', (d) => Object.keys(d.records).length], ['Races run', (d) => d.stats.races], ['Adopted cats', (d) => d.cats.length],
];

/** Everything that can happen to a save apart from playing: it goes into a file, comes out of one, or is forgotten. */
class Keeping extends Rows {
  private asked: HTMLElement | null = null; // the row waiting for a second "yes"
  private old: Luggage | null = null; private sofa: HTMLElement;

  constructor(ui: UI) {
    super(ui, 'about');
    const rows = [this.link('Export to a file', 'Trophies, records, ghosts, sardines, settings and your own cats. Not the photographs.', () => void this.pack(), 'down'),
      this.link('Import from a file', 'From another computer or browser. You see what is in it before anything changes.', () => void this.open(), 'up'),
      (this.sofa = this.link('Get the old one back', 'The save from before the last move is still behind the sofa. You see what is in it first.', () => { if (this.old) ui.push(new Moving(ui, this.old, 'Behind the sofa')); })),
      this.link('Forget everything', 'Erases trophies, records, sardines, unlocked cats. Settings, photographs and adopted cats stay.', (row) => this.erase(row))];
    this.el.append(backdrop('#ffb52e', '#ffa51c', '#ff9310'), el('div', { style: 'position:absolute;left:3rem;top:2rem' }, heading('Paperwork')),
      el('div.one', { 'data-order': '' }, el('div.sits', { html: itemIcon('box') }), this.group('Your save', 406, ...rows)), this.foot.root);
  }

  private async pack(): Promise<void> {
    const { ui } = this;
    try { await hand(new Blob([ui.save.pack()], { type: 'application/json' }), `ZOOMIES save ${today()}.json`); ui.toast(program ? 'Packed. Now find a place for it.' : 'Packed. It is with your other downloads now.', 'tick'); }
    catch { ui.toast('That did not work. This page may not hand out files.', 'alert'); }
  }

  private async open(): Promise<void> {
    const { ui } = this; if (navigator.userActivation && !navigator.userActivation.isActive) { ui.toast(ASK, 'alert'); return; }
    const f = await choose('.json'); if (!f || ui.top() !== this) return;
    try { ui.push(new Moving(ui, unpack(f.size < 3e7 ? await f.text() : ''), 'In the file')); } catch (e) { ui.toast(e instanceof Error ? e.message : String(e), 'alert'); }
  }

  private erase(row: HTMLElement): void {
    const label = row.querySelector('span');
    if (!this.asked) { this.asked = label; if (label) label.textContent = 'Press again to forget'; queueMicrotask(() => this.foot.say('Really? Trophies, records, all of it? Your own cats stay.')); return; }
    this.unask();
    this.ui.save.eraseProgress();
    this.ui.toast('Forgotten. What trophies?', 'tick');
  }
  protected moved(): void { this.unask(); }
  private unask(): void { if (this.asked) this.asked.textContent = 'Forget everything'; this.asked = null; }

  shown(): void { this.old = this.ui.save.before; this.sofa.style.display = this.old ? '' : 'none'; }
}

/** Two saves side by side: the one that lives here and the one that would like to. Nothing changes before somebody has said so. */
class Moving extends Screen {
  private yes: HTMLElement;
  constructor(ui: UI, box: Luggage, where: string) {
    super(ui, 'moving'); const foot = footer(ui, '', hint(ui, 'ok', 'Choose'), hint(ui, 'back', 'Back')), [y, m, d] = box.packed.split('-').map(Number);
    const choice = (text: string, line: string, c: string, seed: number, ok: () => void): HTMLElement => { const b = button('opt-btn', { ok, sound: null, focus: () => foot.say(line) }, { seed, cut: 0.3 }, el('span.d', null, text)); b.style.setProperty('--c', c); return b; };
    this.yes = choice('Take this one', 'The one from here goes behind the sofa, in case you want it back. Photographs stay.', '#41cf69', 62, () => {
      ui.save.bring(box); ui.host.applySettings(); ui.host.sfx('uiSelect'); ui.toast('Moved in. The old one is behind the sofa.', 'tick'); ui.back();
    });
    this.el.append(backdrop('#ffb52e', '#ffa51c', '#ff9310'), el('div', { style: 'position:absolute;left:3rem;top:2rem' }, heading('Which one?')), plate(el('div.paper.a', null, el('span'), el('h3', null, 'Here'),
      el('h3', null, where, y ? el('small', null, new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })) : null),
      ...WORTH.flatMap(([word, of]) => { const a = of(ui.save.data), b = of(box.save); return [el('span', null, word), el(`b.num${a > b ? '.more' : ''}`, null, thousands(a)), el(`b.num${b > a ? '.more' : ''}`, null, thousands(b))]; })), { seed: 407, cut: 0.4, r: 1, ink: 0.36 }),
      el('div.choice.a', { style: '--i:4' }, this.yes, choice('Leave it', 'Nothing has changed yet, and nothing will.', '#8f7fd0', 63, () => { ui.host.sfx('uiBack'); ui.back(); })), foot.root);
  }
  first(): HTMLElement { return this.yes; }
}

// ------------------------------------------------------------------------------------------------- who made this

export class Thanks extends Screen {
  constructor(ui: UI) {
    super(ui, 'thanks'); const who = (what: string, name: string): HTMLElement => el('div.who', null, what, el('i'), el('b', null, name));
    const cat = (id: string, line: string): HTMLElement => el('div', null, el('div', { html: catHead(id, { bust: true, cut: true, mood: id === 'meowna' ? 'neutral' : 'happy' }) }), el('span.d', null, catById(id).name), line);
    this.el.append(backdrop('#ffb52e', '#ffa51c', '#ff9310'), plate(el('div.paper.a', null, el('h3.d', null, 'Who made this'), who('Idea, tracks and testing', 'varkarrus'), who('Tracks, testing and the best ideas', 'my sister ShayYay'),
      el('div.stars4', null, cat('bilbo', 'as himself, he thinks'), cat('sashimi', 'as herself, if you can catch her'), cat('ceviche', 'as the princess'), cat('meowna', 'as a cat')), el('p', null, 'Free to play, to share and to change. Only making money with it is reserved for varkarrus.')), { seed: 405, cut: 0.4, r: 1, ink: 0.36, torn: ['b'] }),
      footer(ui, 'Everybody else was asleep on it.', hint(ui, 'back', 'Back')).root);
  }
}

// --------------------------------------------------------------------------------------------- counting races

/** May the races be counted (core/count.ts)? Asked once, after the first one, and a page of the options from then on. Neither answer is lit up on arrival: a button that is being mashed is none. */
export class Counting extends Screen {
  constructor(ui: UI, once = false) {
    super(ui, 'counting'); const s = ui.save.settings, foot = footer(ui, once ? 'One question, and only this once.' : '', hint(ui, 'ok', 'Choose'), hint(ui, 'back', once ? 'No, thank you' : 'Back')), now = s.count === 'yes';
    const answer = (text: string, line: string, c: string, seed: number, yes: boolean): HTMLElement => { const b = button('opt-btn', { ok: () => { ui.host.sfx('uiSelect'); this.settle(yes); ui.toast(yes ? 'Thank you. Races count from now on.' : 'Nothing will be counted.', 'tick'); ui.back(); }, sound: null, focus: () => foot.say(line) }, { seed, cut: 0.3 }, el('span.d', null, text)); b.style.setProperty('--c', c); return b; };
    this.once = once; this.el.append(backdrop('#ffb52e', '#ffa51c', '#ff9310'), el('div', { style: 'position:absolute;left:3rem;top:2rem' }, heading(once ? 'One question' : 'Race counting')),
      plate(el('div.paper.a', null, el('h3', null, 'May the game count your races?'), el('p', null, 'Then varkarrus can see which tracks are too hard, which shortcuts are traps, which medals nobody reaches, and put it right.'),
        el('div.two', null, el('div', null, el('h4', null, 'In every race it counts'), el('p', null, 'How it went: track, settings, cat, places, times, hits, shortcuts, falls and crashes, or that it was left early. How it was played: keys, gamepad or touch, driving help, and roughly how many races so far.')),
          el('div', null, el('h4', null, 'Never'), el('p', null, 'A name, yours or your cat\u2019s. Anything that says who you are, where you are, or which races were run by the same player.'))),
        once ? el('p.small', null, 'Not sure? Ask a grown-up, or say no. The game stays the same, and you can change your mind under Options.')
          : el(last ? 'p.small.last' : 'p.small', null, `Counting is ${now ? 'on' : 'off'}. `, last ? `The last race that was sent, word for word: ${Object.entries(last).map(([k, v]) => `${k.replace('_', ' ')} ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`).join(', ')}.` : 'Nothing has been sent since the game was opened.')), { seed: 408, cut: 0.4, r: 1, ink: 0.36 }),
      el('div.choice.a', { style: '--i:4' }, ...(this.answers = [answer('Yes, count them', 'One short line after every race, and nothing in it says that it was yours.', '#41cf69', 64, true), answer('No, thank you', 'Then nothing is sent. Not even that you said no.', '#4cb6ff', 65, false)])), foot.root);
  }
  private once: boolean; private answers: HTMLElement[];
  event(e: NavEvent): boolean { if (this.ui.nav.focused || (e.key !== 'left' && e.key !== 'right')) return false; this.ui.nav.focus(this.answers[e.key === 'left' ? 0 : 1]); return true; }
  private settle(yes: boolean): void { this.ui.save.settings.count = yes ? 'yes' : 'no'; this.ui.save.touch(); }
  /** Walking away from the question is an answer, too. */
  back(): void { if (this.once) this.settle(false); this.ui.back(); }
  shown(): void { this.ui.host.backdrop({ kind: 'none' }); this.ui.host.music('menu'); }
}

// -------------------------------------------------------------------------------------------- keys and buttons

const DEEDS: Record<Action, string> = { go: 'Run', brake: 'Brake, reverse', left: 'Left', right: 'Right', jump: 'Jump, trick, vault', drift: 'Claw-drift', item: 'Use item', zoomies: 'The Zoomies', look: 'Look back' };

export class Controls extends Screen {
  private cells: HTMLElement[] = [];
  private grid = el('div.ck');
  private figure = el('div.fig');
  private brand: PadBrand | null = null;
  private asked = false; // "Reset all" was pressed once
  private foot: ReturnType<typeof footer>;
  constructor(ui: UI) {
    super(ui, 'controls');
    this.foot = footer(ui, '', hint(ui, 'ok', 'Change'), hint(ui, 'x', 'Reset all'), hint(ui, 'back', 'Done'));
    this.el.append(backdrop('#38b6ff', '#26a8f4', '#1c98e4'), el('div', { style: 'position:absolute;left:3rem;top:2rem' }, heading('Keys and buttons')),
      plate(el('div.sheet.a', null, this.grid, el('div.padfig', null, el('h4', null, 'Gamepad'), this.figure, el('p', null, 'Press anything on it and it joins in. Please do not chew the sticks.'))), { seed: 430, cut: 0.4, r: 1.1, ink: 0.36 }), this.foot.root);
    this.fill();
  }

  private fill(): void {
    const { ui } = this, { keys } = ui.save.settings;
    this.cells = [];
    const cell = (a: Action, layout: 0 | 1): HTMLElement => {
      const c = focusable(plate(el('div.cell', { html: keys[layout][a].map(keyCap).join(' ') }), { seed: 440 + this.cells.length, cut: 0.12, r: 0.7, ink: 0.24, drop: null }),
        { ok: () => this.listen(c, a, layout), sound: null, focus: () => this.foot.say(`${DEEDS[a]}: ${layout ? 'the right paw side of the keyboard, for the second player.' : 'the left paw side. A lone player may use both.'}`) });
      this.cells.push(c);
      return c;
    };
    this.grid.replaceChildren(el('span'), el('h4', null, 'Left paw keys'), el('h4', null, 'Right paw keys'), ...ACTIONS.flatMap((a) => [el('span.lab', null, DEEDS[a]), cell(a, 0), cell(a, 1)]));
    const brand = ui.nav.device.kind === 'gamepad' ? ui.nav.device.brand : this.brand ?? 'xbox';
    if (brand !== this.brand) this.figure.innerHTML = padDiagram(this.brand = brand);
  }

  private listen(c: HTMLElement, a: Action, layout: 0 | 1): void {
    const { ui } = this, { keys } = ui.save.settings, slots = keys[layout], at = this.cells.indexOf(c);
    ui.host.sfx('uiToggle');
    c.classList.add('wait');
    this.foot.root.classList.add('busy'); // the buttons down there mean nothing now
    const old = c.querySelector('.plate');
    c.replaceChildren('Press a key'); if (old) c.prepend(old);
    this.foot.say('Press the new key. Escape leaves it as it was.');
    ui.nav.capture = (code) => {
      ui.nav.capture = null;
      this.foot.root.classList.remove('busy');
      const taken = ACTIONS.find((b) => b !== a && slots[b].includes(code));
      if (code && code !== 'Escape' && !/^(F\d|Meta|Tab|Context)/.test(code)) {
        // The key that had this job before moves to the job the new key came from.
        if (taken) { const was = slots[a][0]; slots[taken] = slots[taken].map((k) => (k === code ? was : k)); }
        slots[a] = [code, ...slots[a].slice(1).filter((k) => k !== code)];
        ui.save.touch(); ui.host.applySettings(); ui.host.sfx('uiSelect');
      } else ui.host.sfx('uiBack');
      this.fill();
      ui.quietly(() => { ui.nav.focus(null); ui.nav.focus(this.cells[at]); });
      if (taken && code !== 'Escape') this.foot.say(`${DEEDS[taken]} has moved over.`);
    };
  }

  first(): HTMLElement { return this.cells[0]; }
  hidden(): void { this.ui.nav.capture = null; this.foot.root.classList.remove('busy'); }
  device(): void { const at = this.cells.indexOf(this.ui.nav.focused as HTMLElement); this.fill(); if (this.ui.top() === this) this.ui.quietly(() => this.ui.nav.focus(this.cells[Math.max(0, at)])); }
  event(e: NavEvent): boolean {
    if (e.key !== 'x') { this.asked = false; return false; }
    this.asked = !this.asked;
    if (this.asked) { this.ui.host.sfx('uiToggle'); this.foot.say('Every key back to where it was? Once more for yes.'); return true; }
    this.ui.save.resetKeys(); this.ui.host.applySettings(); this.ui.host.sfx('uiToggle');
    this.fill();
    this.ui.quietly(() => this.ui.nav.focus(this.cells[0]));
    this.foot.say('Everything is back where it was.');
    return true;
  }
}

// ---------------------------------------------------------------------------------------------- how to play

const box = (x: number, y: number, w: number, h: number, c: string): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.600"/>`;
const path = (d: string, w = 2.6, c = INK, extra = ''): string => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`;
/** Dashed flight path with an arrowhead: x, y, degrees. */
const way = (d: string, x: number, y: number, a: number, c = INK): string => path(d, 2.6, c, 'stroke-dasharray="1 5"') + `<path d="M-7-5L2 0L-7 5Z" transform="translate(${x} ${y}) rotate(${a})" fill="${c}" stroke="${c}" stroke-width="2"/>`;
const ground = (y: number, c: string): string => `<rect x="-60" y="${y}" width="320" height="60" fill="${c}"/>${path(`M-60 ${y}H260`)}`;
const zap = (x: number, y: number, c: string, s = 1): string => `<path d="M0-9L2.600-2.600L9 0L2.600 2.600L0 9L-2.600 2.600L-9 0L-2.600-2.600Z" transform="translate(${x} ${y}) scale(${s})" fill="${c}" stroke="${INK}" stroke-width="${2 / s}"/>`;
const tan = '#dfae6c';
/** Legs out, belly spread: a flying squirrel with a better pedigree. */
const glider = (x: number, y: number): string => `<g transform="translate(${x} ${y}) rotate(6)"><path d="M-20-15C-32-18-40-22-46-32" fill="none" stroke="${INK}" stroke-width="8"/><path d="M-20-15C-32-18-40-22-46-32" fill="none" stroke="#ff9a2b" stroke-width="3.600"/>
  <path d="M-43-4Q-4 9 40-9L12-14H-14Z" fill="#ffd9a6" stroke="${INK}" stroke-width="2.800"/><path d="M-16-11L-42-5M12-12L40-10" stroke="${INK}" stroke-width="9"/><path d="M-16-11L-42-5M12-12L40-10" stroke="#ff9a2b" stroke-width="4.400"/>
  <path d="M-22-13C-20-21 2-20 9-20L10-31 16-26 22-26 28-31 29-19C30-11 22-9 17-9C8-6-20-6-22-13Z" fill="#ff9a2b" stroke="${INK}" stroke-width="2.800"/><circle cx="22.500" cy="-19" r="1.800" fill="${INK}"/><path d="M-10-18L-9-13M-3-19L-2-14" stroke="#b86f1f" stroke-width="2.400"/></g>`;

interface Move { name: string; keys: (Action | 'steer')[]; text: string; tint: string; art: string }
const MOVES: Move[] = [
  { name: 'Run', keys: ['go'], text: 'Hold it down, from the 1 for a flying start. Green catnip is fast, rugs and lawns are not.', tint: '#ffe2a0', art: ground(47, '#ffb95e') + `<path d="M116 47H190L180 58H106Z" fill="#58d15a" stroke="${INK}" stroke-width="2.600"/><path d="M128 49l7 3.500-9 4M142 49l7 3.500-9 4M156 49l7 3.500-9 4" fill="none" stroke="#e8ff8a" stroke-width="3"/>` + path('M14 26H34M6 34H30M16 42H30', 2.6) + cat(76, 46, 1.05) },
  { name: 'Claw-drift', keys: ['drift', 'steer'], text: 'Start just before the corner. Sparks go blue, orange, pink. Let go for a burst of speed.', tint: '#c9e8ff', art: `<path d="M-60 60C10 60 60 58 88 40S140 6 260 4V-20H-60Z" fill="#8fd0f2"/>` + path('M-60 60C10 60 60 58 88 40S140 6 260 4', 3) + path('M40 52Q70 46 86 32M44 58Q78 52 96 36', 3, '#5f4a86') + zap(60, 47, '#38b6ff', 0.8) + zap(44, 55, '#ff9a2b', 0.9) + zap(26, 48, '#ff5fae', 0.7) + cat(116, 34, 1.05, '#ff9a2b', 'rotate(-26)') },
  { name: 'Leap', keys: ['jump'], text: 'Tap for a hop, hold for the full leap. Off a ramp: super leap, free trick included.', tint: '#d6f5c4', art: ground(50, '#7fd069') + `<path d="M28 50L62 36V50Z" fill="#ffd23f" stroke="${INK}" stroke-width="2.600"/>` + way('M60 32Q104-8 152 40', 152, 41, 50) + cat(104, 24, 0.95, '#ff9a2b', 'rotate(-8)') },
  { name: 'Glide', keys: ['jump'], text: 'Keep holding on the way down. Legs out. A little slower, very much further.', tint: '#cfe6ff', art: box(-30, 18, 62, 60, '#e8704a') + way('M34 14Q80-6 168 44', 169, 45, 34) + glider(104, 30) },
  { name: 'Trick', keys: ['jump'], text: 'Press again in mid-air, off a ramp or a drop. Finish it: boost. Land halfway: gravity.', tint: '#ffd3e4', art: ground(54, '#ff9ec2') + way('M44 46Q34-8 82-9T122 36', 122, 37, 96) + cat(84, 13, 0.9, '#ff9a2b', 'rotate(176)') + zap(140, 20, '#ffd23f') + zap(28, 18, '#ffd23f', 0.7) },
  { name: 'Wall-run', keys: ['steer'], text: 'Leap alongside a wall and the paws stick to it. Charges up just like a drift.', tint: '#e2d8ff', art: `<path d="M-60 6L260-14V38L-60 70Z" fill="#a997ea"/>` + path('M-60 70L260 38M-20 28L30 24M50 40L110 34M120 14L170 9M150 40L200 34', 2.6) + way('M14 60Q50 26 92 26T168 40', 168, 41, 42) + cat(92, 30, 1, '#ff9a2b', 'rotate(-6)') + zap(56, 40, '#38b6ff', 0.7) },
  { name: 'Wall-kick', keys: ['jump'], text: 'Jump off the wall you are on. Between two walls, zig-zag all the way up.', tint: '#ffe0c2', art: box(-40, -20, 84, 100, '#c98a5e') + box(136, -20, 90, 100, '#c98a5e') + way('M50 58L128 38L54 18L108 2', 110, 1, -18) + cat(98, 38, 0.8, '#ff9a2b', 'scale(-1 1) rotate(-20)') + zap(50, 18, '#fff', 0.7) + zap(130, 38, '#fff', 0.7) },
  { name: 'Climb', keys: ['jump'], text: 'Jump at a wall head-on: speed becomes height. Scratchy tan walls go on for ever.', tint: '#fff0c8', art: ground(54, '#ffd98a') + box(116, -20, 110, 74, tan) + path('M126 4l10 6M150 20l10 6M176 2l10 6M134 36l10 6M168 38l10 6', 2.4, '#a8713a') + path('M10 48Q74 50 98 44', 2.6, INK, 'stroke-dasharray="1 5"') + way('M106 3V-5', 106, -6, -90) + cat(114, 32, 0.82, '#ff9a2b', 'rotate(-88)') },
  { name: 'Purrfect vault', keys: ['jump'], text: 'Press just as the paws touch a ledge: no speed lost, and a boost on top.', tint: '#ffe08a', art: ground(56, '#ffb95e') + box(104, 26, 140, 40, '#5fc0d0') + box(98, 20, 150, 8, '#fff3dc') + way('M20 50Q70 4 104 8T170 12', 172, 12, 6) + cat(120, 17, 0.9, '#ff9a2b', 'rotate(-10)') + `<circle cx="100" cy="20" r="11" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="100" cy="20" r="11" fill="none" stroke="#ff4565" stroke-width="3"/>` },
  { name: 'Rails', keys: ['steer'], text: 'Land on a fence, wire or banister. Faster than the floor, and nobody falls off.', tint: '#d6f5c4', art: ground(66, '#7fd069') + times(9, (i) => `<path d="M${-10 + i * 26} 70V38l11-8l11 8V70Z" fill="${i % 2 ? '#f3b878' : '#e8a765'}" stroke="${INK}" stroke-width="2.600"/>`) + cat(100, 31, 1) + path('M56 14H40M58 22H34', 2.6) },
  { name: 'Items', keys: ['item'], text: 'Use what the box gave you. Hold brake as well and a hairball stays behind you.', tint: '#e9dcff', art: ground(50, '#b9a4f0') + cat(66, 49, 1) + way('M96 34Q124 12 146 40', 147, 42, 64) + `<circle cx="158" cy="40" r="9" fill="#c98a4b" stroke="${INK}" stroke-width="2.600"/><path d="M152 34l4 4M160 32l-1 6M165 38l-5 2" stroke="${INK}" stroke-width="2"/><path d="M8 48Q6 34 20 34T32 48Z" fill="#58b368" stroke="${INK}" stroke-width="2.600"/>` },
  { name: 'The Zoomies', keys: ['zoomies'], text: 'Style fills the tail. When it is bushy, press, and run as if it were 3 a.m.', tint: '#ffc2d8', art: `<g stroke="#ff4f93" stroke-width="5">${times(12, (i) => `<path d="M${100 + Math.cos(i * 0.5236) * 44} ${32 + Math.sin(i * 0.5236) * 30}L${100 + Math.cos(i * 0.5236) * 130} ${32 + Math.sin(i * 0.5236) * 100}"/>`)}</g>` + cat(100, 48, 1.35) + zap(46, 40, '#ffd23f') + zap(152, 18, '#ffd23f', 0.8) },
];
function times(n: number, f: (i: number) => string): string { let s = ''; for (let i = 0; i < n; i++) s += f(i); return s; }

export class HowTo extends Screen {
  private tab = 0;
  private tabs: HTMLElement[];
  private page = el('div');
  private foot: ReturnType<typeof footer>;
  constructor(ui: UI) {
    super(ui, 'howto');
    this.foot = footer(ui, '', hint(ui, 'back', 'Got it'));
    this.tabs = ['How to cat', 'Things you find'].map((name, i) => button('tab', { focus: () => this.open(i), ok: () => this.open(i), sound: 'pageTurn' }, { seed: 460 + i, cut: 0.22, r: 0.9, ink: 0.28 }, el('span.d', null, name)));
    this.el.append(backdrop('#41cf69', '#32c25c', '#23b04e'), el('nav.tabs', { 'data-wrap': 'x' }, glyph(ui, 'l'), ...this.tabs, glyph(ui, 'r')), this.page, this.foot.root);
    this.open(0);
  }

  private open(i: number): void {
    const { ui } = this;
    this.tab = i;
    this.tabs.forEach((t, k) => t.classList.toggle('sel', k === i));
    this.foot.say(i ? 'Found in boxes. Everything is found in boxes.' : 'Twelve things you could do before breakfast.');
    this.page.className = i ? 'things' : 'moves';
    this.page.replaceChildren(...(i
      ? [...ITEM_IDS.map((id, k) => focusable(plate(el('div.thing.a', { style: `--i:${k}` }, pic(itemIcon(id)), el('span.d', null, ITEM_NAMES[id]), el('p', null, ITEM_LINES[id])), { seed: 470 + k, cut: 0.3, r: 1 }), {})),
        plate(el('div.aside.a', { style: '--i:13' }, el('p', null, 'The box looks at your place before it opens. Leaders get snacks. The cat at the back gets the good stuff.'), el('p', null, deed(ui, 'item'), ' uses it. ', deed(ui, 'brake'), ' at the same time leaves a hairball behind you.')), { seed: 486, cut: 0.4, r: 1, ink: 0 })]
      : MOVES.map((m, k) => focusable(plate(el('div.move.a', { style: `--t:${m.tint};--i:${k}` },
        el('div.dia', { html: `<svg viewBox="-19 -14 238 76" preserveAspectRatio="xMidYMid slice"><g stroke-linejoin="round" stroke-linecap="round">${m.art}</g></svg>` }),
        el('div.hd', null, el('span.d', null, m.name), el('span', null, ...m.keys.map((a) => deed(ui, a)))), el('p', null, m.text)), { seed: 490 + k, cut: 0.26, r: 0.9 }), {}))));
  }
  first(): HTMLElement { return this.tabs[this.tab]; }
  event(e: NavEvent): boolean {
    if (e.key !== 'l' && e.key !== 'r') return false;
    this.ui.nav.focus(this.tabs[1 - this.tab]);
    return true;
  }
}

