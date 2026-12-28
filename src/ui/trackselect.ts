// The whole game on one page. The cups stand there like books on a shelf and one of them lies open: a grand prix picks the book, everything
// else picks one of the pictures in it. The whole shelf can be turned over, and on the other side are the Backsides.
import { choresOf, tickedOf } from '../game/chores.ts';
import { tins } from '../game/pantry.ts';
import type { CC, CupId, TrackInfo } from '../core/types.ts';
import type { ItemRule } from '../core/save.ts';
import { cupTracks } from '../track/infos.ts';
import { PLAYER_COLORS } from './catselect.ts';
import { clock, el, pic, replay } from './dom.ts';
import { cupEmblem, CUP_LOOK, cupName, medal, medalFor, MEDALS, pawMeter, RACING_CUPS, sign, stars, trophy } from './icons.ts';
import { backdrop, big, button, footer, glyph, heading, hint, rename, Screen, snug, tape } from './kit.ts';
import type { NavKey } from './glyphs.ts';
import { focusable, lies, type NavEvent } from './nav.ts';
import { plate } from './plate.ts';
import { catHead, mix } from './portrait.ts';
import { picture } from './posters.ts';
import { Slip, slipBadge } from './slip.ts';
import type { SessionRequest, UI } from './ui.ts';

const CC_LINE: Record<CC, string> = { 50: 'A brisk trot. A good place to start.', 100: 'A proper run.', 150: 'Somebody has opened a tin.', 200: 'Three in the morning, in the hallway, for no reason.' };
const ITEM_NAME: Record<ItemRule, string> = { normal: 'The usual', none: 'None', frantic: 'Frantic' };
const RACES = ['No races', 'One race', 'Two races', 'Three races', 'Four races'];
const CHASE = {
  both: ['Everybody', 'Your own best run, and a cat who arrives exactly when the next medal is due.'], next: ['Next medal', 'A cat who arrives exactly when the medal is due. It knows the short cuts.'],
  me: ['Yourself', 'Your best run so far. It has your face, and no mercy.'], nobody: ['Nobody', 'Just you, the clock and the furniture.'],
} as const;
const BACK_MOTTO: Record<CupId, string> = {
  saucer: 'Unlearn all of that.', alley: 'Down is a direction as well.', ninelives: 'Legends, on their way home.', catnip: 'Now adjust your television.',
  sunbeam: 'After the warm spot has gone.', reddot: 'It is behind you.', spotlight: 'Nobody is looking. Also good.', moonbeam: 'Do not look out of the window.', school: '',
};
const ITEM_LINE: Record<ItemRule, string> = { normal: 'Items: the usual amount of nonsense.', none: 'No items. Just paws, claws and character.', frantic: 'Items: all of the nonsense, all of the time.' };

interface Choice { root: HTMLElement; next(dir: number): void; line(): string; /** Says again what it stands at, if that is something else now. */ write(): void }

export class TrackSelect extends Screen {
  private byCup: boolean;
  private top = el('div.top');
  private bg = backdrop('#7b5cff', '#6a4bee', '#5a3bd8');
  private cups: HTMLElement[] = [];
  private cards = new Map<string, HTMLElement>();
  private shelves: HTMLElement[] = [];
  /** The cups that stand on the shelf: those with at least one track on this side. */
  private racks: CupId[] = [];
  /** Which side of the shelf is showing. */
  private over = false;
  private turning = false;
  /** A grand prix over the Backsides takes gold on the front first, at this speed or a faster one. */
  private shut(cup = this.cup, cc = this.ui.save.last.cc): boolean { return this.byCup && !this.ui.save.cupOpen(cup, cc, this.over); }
  private price(): string { const { cc } = this.ui.save.last, all = this.ui.save.ccs(), at = cc === all[0] ? '' : ` at ${cc}cc${cc === all[all.length - 1] ? '' : ' or faster'}`; return `Needs gold in the ${cupName(this.cup)}${at}.`; }
  /** The last step of the arrow keys: whoever walks into the next book from the left comes out at its left page. */
  private way: 'left' | 'right' = 'right';
  private strip = el('div.strip', { 'data-wrap': 'both' });
  private foot: ReturnType<typeof footer>;
  private cup: CupId;
  private track: TrackInfo;
  private choices: Record<string, Choice> = {};
  private warm: ReturnType<typeof setTimeout> | null = null;
  private wall = el('div.cups', { 'data-wrap': 'both' });
  /** Where a closed book stood that has just fallen open under the mouse, and when. */
  private stood: { at: DOMRect; t: number } | null = null;
  private okHint: HTMLElement;
  /** While You Were Out: the list of the track under the cursor. */
  private slip: Slip | null = null;

  constructor(ui: UI) {
    super(ui, 'tracks');
    const { last } = ui.save;
    this.byCup = ui.flow === 'gp' || (ui.flow === 'split' && ui.splitCup);
    this.over = last.back && this.any(true); this.cup = last.cup;
    this.track = this.offers(this.over).find((t) => t.id === last.trackId) ?? this.offers(this.over)[0]; if (!this.byCup) this.cup = this.track.cup;
    if (!ui.save.ccs().includes(last.cc)) last.cc = 100;
    if (!ui.save.isUnlocked('mirror')) last.mirror = false;
    this.okHint = hint(ui, 'ok', this.start);
    // where there is a strip of settings, turning over is one of them
    this.foot = footer(ui, '', ...(ui.flow === 'chores' && this.twoSided ? [this.turnHint] : []), this.okHint, hint(ui, 'back', 'Back'));
    this.el.append(this.bg, this.top, this.wall, this.strip, this.foot.root);
    if (ui.flow === 'chores') { this.slip = new Slip(); this.el.classList.add('outing'); this.el.append(el('div.ts-slip.ar', { style: '--i:5' }, this.slip.el)); }
    this.build();
  }
  private get start(): string { return this.ui.flow === 'chores' ? 'Go' : this.shut() ? 'Locked' : 'Race'; }

  // ------------------------------------------------------------------------------------------------- building

  private build(): void {
    const { ui } = this;
    this.el.classList.toggle('by-cup', this.byCup);
    this.el.classList.toggle('by-track', !this.byCup);
    this.cups = []; this.shelves = [];
    this.cards.clear();
    if (this.byCup) this.buildCups(); else this.buildTracks();
    this.buildStrip();
  }

  /** The tracks on one side that can be had here. A trophy takes four races, so a cup is only there with all of its tracks; until then they can be raced one by one. */
  private offers(back: boolean): TrackInfo[] {
    const all = this.ui.tracks, whole = (cup: CupId): boolean => cupTracks(cup, back).every((x) => all.some((t) => t.id === x.id));
    return all.filter((t) => !!t.back === back && (this.ui.flow !== 'chores' || choresOf(t.id).length > 0) && (!this.byCup || whole(t.cup)));
  }
  private any(back: boolean): boolean { return this.offers(back).length > 0; }
  private get twoSided(): boolean { return this.any(true) && this.any(false); }
  private inCup(cup: CupId): TrackInfo[] { return this.offers(this.over).filter((t) => t.cup === cup).sort((a, b) => a.order - b.order); }
  /** A cup's colours, and on the other side the same in the evening. */
  private look(cup: CupId): { name: string; motto: string; main: string; deep: string; light: string } {
    const l = CUP_LOOK[cup]; return this.over ? { name: cupName(cup, true), motto: BACK_MOTTO[cup], main: mix(l.main, '#2b1a6b', 0.5), deep: mix(l.deep, '#170b3e', 0.6), light: l.light } : l;
  }
  private get turnHint(): HTMLElement { return hint(this.ui, 'y', this.over ? 'Fronts' : 'Backsides'); }

  /** Every book turns round on the spot, one after the other, and shows what is on its back. */
  private turn(): void {
    if (this.turning || !this.twoSided) return; const { ui } = this, { last } = ui.save, still = matchMedia('(prefers-reduced-motion: reduce)').matches, at = this.track.order;
    this.turning = true; ui.host.sfx('pageTurn');
    const swap = (): void => {
      const onStrip = this.strip.contains(ui.nav.focused); last.back = this.over = !this.over; ui.save.touch(); this.track = this.inCup(this.cup).find((t) => t.order === at) ?? this.inCup(this.cup)[0] ?? this.offers(this.over)[0]; if (!this.inCup(this.cup).length) this.cup = this.track.cup;
      this.build(); if (ui.flow === 'chores') this.foot.root.querySelector('.hints')?.firstElementChild?.replaceWith(this.turnHint);
      ui.quietly(() => ui.nav.focus(onStrip && this.choices.side ? this.choices.side.root : this.first())); if (onStrip) this.describe(true); this.foot.say(this.sideLine());
    };
    if (still) { swap(); this.turning = false; return; }
    const lie = this.racks.indexOf(this.cup), spin = (from: string, to: string, easing: string): Promise<unknown> => Promise.all(this.cups.map((c, i) => c.animate([{ transform: `perspective(120rem) rotateY(${from})` }, { transform: `perspective(120rem) rotateY(${to})` }], { duration: 130, delay: Math.abs(i - lie) * 14, easing, fill: 'both' }).finished));
    void spin('0deg', '90deg', 'ease-in').then(() => { if (this.wall.isConnected) swap(); return spin('-90deg', '0deg', 'cubic-bezier(.2, 1.4, .4, 1)'); }).then(() => { for (const c of this.cups) for (const a of c.getAnimations()) a.cancel(); }).catch(() => undefined).finally(() => { this.turning = false; });
  }
  private sideLine(): string { return this.shut() ? this.price() : this.over ? 'The Backsides. The same places at another hour, and the other way round.' : 'The fronts. Everything as you left it, only upright.'; }

  private buildCups(): void {
    const { ui } = this, mode = ui.flow === 'gp' ? 'Grand Prix' : 'Split Screen';
    this.top.replaceChildren(el('div', null, heading('Which cup?', -2), el('div.sub', null, tape(mode, 4))),
      el('div.crew', null, ...ui.players.map((p, i) => el('span.hd.a', { html: catHead(p.cat, { small: true, cut: ui.players.length > 1 ? PLAYER_COLORS[i] : true, close: true }) }))));
    this.shelve((cup, i) => {
      const shelf = el('div.shelf'); this.shelves.push(shelf);
      return { shelf, cards: this.inCup(cup).map((t, j) => plate(el('div.poster-card', null, el('div.thumb', null, picture(t, false, ui.host.thumbs?.[t.id])),
        plate(el('div.nm', null, el('span.no.d', null, String(j + 1)), el('span.d', null, t.name)), { seed: 100 + i * 4 + j, ink: 0, cut: 0.16, r: 0.5, drop: null })), { seed: 120 + i * 4 + j, ink: 0, cut: 0.2, r: 0.9, drop: [0.2, 0.32] })) };
    });
    this.cups.forEach((c, i) => focusable(c, { ok: () => this.race(), focus: () => this.openCup(this.racks[i]), sound: null }));
    this.refreshWins();
  }

  private buildTracks(): void {
    const { ui } = this;
    this.shelve((cup, i) => ({ shelf: null, cards: this.inCup(cup).map((t, j) => {
      const m = this.won(t), c = plate(el('div.poster-card.card', null, el('div.thumb', null, picture(t, false, ui.host.thumbs?.[t.id])), plate(el('div.nm', null, el('span.d', null, t.name)), { seed: 100 + i * 4 + j, ink: 0, cut: 0.16, r: 0.5, drop: null }), m ? pic(m, 'md') : null),
        { seed: 120 + i * 4 + j, ink: 0, cut: 0.2, r: 0.9, drop: [0.2, 0.32] });
      this.cards.set(t.id, c);
      return focusable(c, { ok: () => this.race(), focus: () => { this.track = t; this.describe(); }, sound: null });
    }) }));
    this.cups.forEach((c, i) => {
      // A closed book has no pictures to walk over: whoever reaches it stands in it at once, on the side they came in by.
      const book = c.querySelector<HTMLElement>('.book')!; focusable(book, { sound: null, focus: () => {
        if (ui.nav.pointer && ui.nav.device.kind !== 'touch') this.stood = { at: c.getBoundingClientRect(), t: performance.now() };
        const cup = this.racks[i], side = this.way === 'right' ? 0 : 1, low = this.track.order >> 1, list = this.inCup(cup), t = list.find((x) => x.order === low * 2 + side) ?? list[side ? list.length - 1 : 0];
        this.track = t; this.openCup(cup); queueMicrotask(() => { if (ui.nav.focused === book) ui.quietly(() => ui.nav.focus(this.cards.get(t.id) ?? null)); });
      } });
    });
    this.refreshWins();
  }

  /** All the books, closed and open at the same time; which of the two one sees is up to `openCup`. */
  private shelve(inside: (cup: CupId, i: number) => { shelf: HTMLElement | null; cards: HTMLElement[] }): void {
    this.racks = RACING_CUPS.filter((c) => this.inCup(c).length); if (!this.racks.includes(this.cup)) this.cup = this.racks[0];
    this.wall.style.setProperty('--k', String(Math.max(1, this.racks.length - 1)));
    this.wall.replaceChildren(...this.racks.map((cup, i) => {
      const look = this.look(cup), { shelf, cards } = inside(cup, i), emblem = (): HTMLElement => pic(cupEmblem(cup), this.over ? 'pic over' : 'pic');
      const book = plate(el('div.book', null, emblem(), el(`span.spine.d.o${CUP_LOOK[cup].name.length > 10 ? '.long' : ''}`, null, CUP_LOOK[cup].name.replace(' Cup', ''))), { seed: 140 + i, cut: 0.4, r: 1.3, ink: 0.36, tone: 13 });
      const page = plate(el('div.page', null,
        el('div.ph', null, emblem(), el('div.pt', null, big(look.name, look.name.length > 15 ? '.longest' : look.name.length > 11 ? '.long' : ''), el('div', null, tape(look.motto, 24 + i))), shelf),
        el('div.posters', { 'data-n': cards.length }, ...cards)), { seed: 150 + i, cut: 0.5, r: 1.5, ink: 0.36, tone: 16 });
      const c = el('div.cup.a', { style: `--main:${look.main};--deep:${look.deep};--light:${look.light};--r:${[-0.7, 0.5, -0.4, 0.8][i % 4]}deg;--i:${i}` }, book, page);
      this.cups.push(c);
      return c;
    }));
    this.openCup(this.cup, false);
  }

  /** The chosen cup falls open and pushes the others aside. */
  private openCup(cup: CupId, move = true): void {
    const at = this.racks.indexOf(cup), was = move ? this.cups.findIndex((c) => c.classList.contains('open')) : -1, from = was < 0 ? [] : this.cups.map((c) => lies(c)[0]);
    this.cup = cup;
    this.cups.forEach((c, i) => {
      c.classList.toggle('open', i === at);
      c.style.setProperty('--n', String(i)); // books to the left
      c.style.setProperty('--o', i > at ? '1' : '0'); // and the open one
    });
    if (was >= 0 && was !== at && !this.turning) this.cups.forEach((c, i) => {
      if (i === at) { c.animate([{ transform: 'scaleX(.46) scaleY(1.05)', transformOrigin: at > was ? '100% 50%' : '0 50%', easing: 'cubic-bezier(.2, 1.5, .4, 1)' }, { transform: 'none', transformOrigin: at > was ? '100% 50%' : '0 50%' }], 200); return; }
      const d = i === was ? 0 : from[i] - lies(c)[0];
      if (d) c.animate([{ transform: `translateX(${d}px)`, easing: 'cubic-bezier(.2, 1.4, .4, 1)' }, { transform: 'none' }], 200);
    });
    if (move && this.byCup) this.describe();
  }

  private won(t: TrackInfo): string | null {
    if (this.ui.flow === 'chores') return slipBadge(t.id, this.ui.save.chores(t.id));
    if (this.ui.flow !== 'timetrial') return null;
    const { cc, mirror } = this.ui.save.last, best = this.ui.save.record(t.id, cc, mirror)?.time ?? null, goal = this.ui.host.medalTimes?.(t.id, cc) ?? null;
    if (best === null) return null;
    if (!goal) return sign('tick');
    const won = medalFor(best, goal);
    return won && medal(won);
  }

  private buildStrip(): void {
    const { ui } = this, { last } = ui.save, list: HTMLElement[] = [];
    this.choices = {}; if (ui.flow === 'chores') { this.strip.replaceChildren(); return; } // three minutes, one speed, nothing to choose
    /** `keys` change it from anywhere on the page. */
    const make = (id: string, keys: NavKey[], label: string, value: () => string, step: (d: number) => void, line: () => string): void => {
      const val = el('span.d'), write = (): void => { if (val.textContent !== value()) val.replaceChildren(el('span.flip', null, value())); };
      const change = (d: number): void => { if (id === 'side') { this.turn(); return; } step(d); write(); ui.save.touch(); ui.host.sfx('uiToggle'); this.foot.say(line()); this.describe(true); };
      const root = button('set.a', { ok: () => change(1), sound: null, focus: () => { this.foot.say(line()); rename(this.okHint, 'Change'); } }, { seed: 160 + list.length, cut: 0.24, r: 1 }, el('small', null, ...label.split('|').flatMap((s, i) => (i ? [el('br'), s] : [s]))), val, keys.length ? el('span.ks', null, ...keys.map((k) => glyph(ui, k))) : null, pic(sign('cycle'), 'ar2'));
      root.style.setProperty('--i', String(4 + list.length));
      write();
      this.choices[id] = { root, next: change, line, write };
      list.push(root);
    };
    const cycle = <T>(all: readonly T[], now: T, d: number): T => all[(all.indexOf(now) + d + all.length) % all.length];

    if (this.twoSided) make('side', ['y'], 'Side', () => (this.over ? 'Backside' : 'Front'), () => undefined, () => this.sideLine());
    if (ui.flow === 'split') make('format', [], 'What are|we doing?', () => (this.byCup ? 'Whole cup' : 'One track'), () => { ui.splitCup = this.byCup = !this.byCup; if (!this.any(this.over)) last.back = this.over = false; this.track = this.inCup(this.cup).find((t) => t.id === this.track.id) ?? this.inCup(this.cup)[0] ?? this.offers(this.over)[0]; queueMicrotask(() => { this.build(); ui.nav.focus(this.choices.format.root); }); }, () => (this.byCup ? 'Four races. Friendships may not survive the third.' : 'One race. Then, traditionally, one more.'));
    make('cc', ['l', 'r'], 'Speed', () => `${last.cc}cc`, (d) => { last.cc = cycle(ui.save.ccs(), last.cc, d); queueMicrotask(() => this.refreshWins()); }, () => (this.shut() ? this.price() : CC_LINE[last.cc]) + (this.shut() || ui.save.isUnlocked('cc200') ? '' : ' (Four gold trophies at 150cc unlock something worse.)'));
    const free = !this.byCup && ui.flow !== 'timetrial', boxes = free && last.rules === 'boxes';
    if (free) make('rules', [], 'Rules', () => (last.rules === 'boxes' ? 'Musical boxes' : 'Classic'), () => { last.rules = last.rules === 'boxes' ? 'laps' : 'boxes'; queueMicrotask(() => { this.buildStrip(); ui.nav.focus(this.choices.rules.root); }); }, () => (last.rules === 'boxes' ? 'Now and then, whoever is last gets a box. A lovely box. They are out.' : 'Whoever is home first gets the bowl. It has always been like that.'));
    if (free && !boxes) make('laps', [], 'Laps', () => String(this.track.laps ?? last.laps), (d) => { if (!this.track.laps) last.laps = cycle([1, 2, 3, 4, 5], last.laps, d); }, () => (this.track.laps ? `${this.track.laps} laps, always. Every one of them is another age.` : last.laps === 1 ? 'One lap. Blink and it is dinner time.' : last.laps === 3 ? 'Three laps, as nature intended.' : `${last.laps} laps.${last.laps > 3 ? ' Pace yourself. (Do not.)' : ''}`));
    if (ui.flow !== 'timetrial' && !(this.byCup && ui.flow === 'gp')) make('items', [], 'Items', () => ITEM_NAME[last.items], (d) => { last.items = cycle(['normal', 'frantic', 'none'] as const, last.items, d); }, () => ITEM_LINE[last.items]);
    if (ui.flow === 'timetrial') make('chase', [], 'Chase', () => CHASE[last.chase][0], (d) => { last.chase = cycle(['both', 'next', 'me', 'nobody'] as const, last.chase, d); }, () => CHASE[last.chase][1]);
    if (ui.save.isUnlocked('mirror')) make('mirror', ['x'], 'Mirror', () => (last.mirror ? 'On' : 'Off'), () => { last.mirror = !last.mirror; }, () => (last.mirror ? 'Left is right. Right is also right.' : 'Everything is where you left it.'));
    this.strip.replaceChildren(...list);
  }

  /** Trophies and medals depend on the engine class. */
  private refreshWins(): void {
    const { save, flow, nav } = this.ui, { cc: now } = save.last; if (this.byCup && !this.strip.contains(nav.focused)) rename(this.okHint, this.start);
    this.shelves.forEach((s, i) => s.replaceChildren(...save.ccs().map((cc) => {
      const r = save.cup(this.racks[i], cc, this.over), shut = this.shut(this.racks[i], cc);
      return el(`div.prize${cc === now ? '.now' : ''}`, null, cc === now && !shut ? el('span.st', { html: stars(r?.stars ?? 0) }) : null, pic(shut ? sign('lock') : trophy(r?.trophy ?? null)), el('small', null, `${cc}cc`));
    })));
    this.cups.forEach((c, i) => {
      for (const w of c.querySelectorAll('.book > .won, .ph > .won, .page > .bolt')) w.remove();
      const shut = this.shut(this.racks[i]); c.classList.toggle('shut', shut); if (shut) { c.querySelector('.book')?.append(pic(sign('lock'), 'pic won')); c.querySelector('.page')?.append(pic(sign('lock'), 'bolt')); return; }
      const won = flow === 'chores' ? null : save.cup(this.racks[i], now, this.over)?.trophy; if (!won) return; // trophies are for racing
      c.querySelector('.book')?.append(pic(trophy(won), 'pic won')); if (!this.byCup) c.querySelector('.ph')?.append(pic(trophy(won), 'pic won'));
    });
    for (const [id, c] of this.cards) {
      const t = this.offers(this.over).find((x) => x.id === id), m = t && this.won(t);
      c.querySelector('.md')?.remove();
      if (m) c.appendChild(pic(m, 'md'));
    }
  }

  // ----------------------------------------------------------------------------------------------- the headline

  private describe(quiet = false): void {
    const { ui } = this, { last } = ui.save, look = this.look(this.cup);
    if (!quiet) rename(this.okHint, this.start);
    this.choices.laps?.write(); // some tracks have made up their mind about that
    this.bg.setAttribute('style', `--bg:${look.deep};--bg2:${look.main}55;--bg3:${look.main}66`);
    const fact = (label: string, body: HTMLElement, i: number): HTMLElement => plate(el('div.fact', { style: `--r:${[1.6, -1.2, 1, -0.9][i]}deg` }, el('small', null, label), body), { seed: 180 + i, cut: 0.22, r: 0.8 });
    if (this.byCup) {
      const r = ui.save.cup(this.cup, last.cc, this.over); if (this.shut()) { if (!quiet) this.foot.say(this.price()); return; }
      if (!quiet) this.foot.say(r ? `Best so far: ${r.points} points at ${last.cc}cc. The cat expects more.` : `${RACES[this.inCup(this.cup).length] ?? 'Races'}, eight cats, ${['one of them you', 'two of them yours', 'three of them yours', 'four of them yours'][ui.players.length - 1] ?? 'one of them you'}.`);
    } else {
      if (this.slip) { this.describeSlip(this.slip, fact); return; }
      const t = this.track, r = ui.save.record(t.id, last.cc, last.mirror), goal = ui.flow === 'timetrial' ? ui.host.medalTimes?.(t.id, last.cc) ?? null : null, won = goal && medalFor(r?.time, goal), due = Math.max(0, (won ? MEDALS.indexOf(won) : 3) - 1); // the medal of the cat one is going to chase
      this.top.replaceChildren(pic(cupEmblem(this.cup), 'pic em'), el('div.tk-title.room', null, snug(t.name), el('p', null, t.tagline)),
        el('div.tk-facts', null, fact('Difficulty', pic(pawMeter(t.difficulty, '#ff4565'), 'paws'), 0), fact(goal ? `${['Gold', 'Silver', 'Bronze'][due]} needs` : 'Best lap', el('div.d.num', null, goal ? clock(goal[due], 2) : clock(r?.lap, 2)), 1), fact('Best race', el('div.d.num', null, clock(r?.time, 2)), 2), ...(tins(t.id) ? [fact('Sardines', el('div.d.num', null, `${Math.min(tins(t.id), ui.save.sardines(t.id).length)} / ${tins(t.id)}`), 3)] : [])));
      if (!quiet) this.foot.say(r?.time ? 'You have been here before. The furniture remembers.' : 'You have not knocked anything over here yet.');
      this.headStart();
    }
  }
  /** Gives the game a head start on building the track, once the cursor rests. */
  private headStart(): void {
    const { ui } = this, { id } = this.track; if (this.warm !== null) clearTimeout(this.warm);
    this.warm = setTimeout(() => { if (ui.top() === this) ui.host.backdrop({ kind: 'track', track: id }); }, 500);
  }

  private describeSlip(slip: Slip, fact: (label: string, body: HTMLElement, i: number) => HTMLElement): void {
    const { ui, track: t } = this, list = choresOf(t.id), ticked = ui.save.chores(t.id), n = tickedOf(t.id, ticked), found = Math.min(tins(t.id), ui.save.sardines(t.id).length);
    this.top.replaceChildren(pic(cupEmblem(this.cup), 'pic em'), el('div.tk-title.room', null, snug(t.name), el('p', null, t.tagline)),
      el('div.tk-facts', null, fact('Difficulty', pic(pawMeter(t.difficulty, '#ff4565'), 'paws'), 0), fact('Done', el('div.d.num', null, `${n} / ${list.length}`), 1), ...(tins(t.id) ? [fact('Sardines', el('div.d.num', null, `${found} / ${tins(t.id)}`), 2)] : [])));
    slip.fill(t.id, list, (c) => ticked.includes(c.id)); replay(slip.el, 'say');
    this.foot.say(n === 0 ? 'They will be gone for three minutes. The cat has a list.' : n < list.length ? `${n} of ${list.length} done. The rest will not do itself.` : 'All done here. It can all be done again.');
    this.headStart();
  }

  first(): HTMLElement | null { return this.byCup ? this.cups[this.racks.indexOf(this.cup)] : this.cards.get(this.track.id) ?? null; }
  shown(): void { this.ui.host.music('menu'); this.ui.host.backdrop({ kind: 'none' }); this.describe(); }
  hidden(): void { if (this.warm !== null) clearTimeout(this.warm); }

  event(e: NavEvent): boolean {
    if (e.key === 'left' || e.key === 'right') this.way = e.key;
    if (e.key === 'ok' && e.el?.matches('.book')) return true; // it is open now, and that is all one can do with a book
    if (e.key === 'ok' && e.from.kind === 'mouse' && e.el?.matches('.card') && (this.tooSoon() || e.fresh)) return true; // nobody has pointed at this picture: it slid there
    if (e.fresh && e.from.kind === 'touch' && e.el?.matches('.card, .cup')) return true; // first tap: have a look
    // Back up from the settings to where one came from, not to whatever happens to hang above.
    if (e.key === 'up' && this.ui.nav.focused?.matches('.set')) { this.ui.nav.focus(this.first()); return true; }
    if (e.key === 'start') { this.race(); return true; }
    if (e.key === 'l' || e.key === 'r') { this.choices.cc?.next(e.key === 'l' ? -1 : 1); return true; }
    if (e.key === 'x' && this.choices.mirror) { this.choices.mirror.next(1); return true; }
    if (e.key === 'y' && this.twoSided) { this.turn(); return true; }
    return false;
  }

  /** Books open as soon as the mouse is over them. Whoever then clicks on the book hits a picture instead, and has not chosen it. */
  private tooSoon(): boolean { const b = this.stood, p = this.ui.nav.pointer; this.stood = null; return !!b && !!p && performance.now() - b.t < 2500 && p[0] >= b.at.left && p[0] <= b.at.right && p[1] >= b.at.top && p[1] <= b.at.bottom; }

  private race(): void {
    const { ui } = this, { last } = ui.save, trial = ui.flow === 'timetrial', out = ui.flow === 'chores'; if (this.shut()) { ui.deny(this.cups[this.racks.indexOf(this.cup)]); this.foot.say(this.price()); return; }
    last.cup = this.cup;
    if (!this.byCup) last.trackId = this.track.id;
    ui.save.touch();
    ui.host.sfx('uiStart');
    const req: SessionRequest = {
      mode: this.byCup ? 'gp' : out ? 'chores' : trial ? 'timetrial' : 'versus', cc: out ? 100 : last.cc, mirror: last.mirror && !out, players: ui.players,
      laps: this.byCup || trial ? this.track.laps ?? 3 : last.laps, items: trial || out ? 'none' : ui.flow === 'gp' ? 'normal' : last.items,
      ...(this.byCup ? { cup: this.cup, back: this.over } : { cup: this.cup, trackId: this.track.id }), ...(!this.byCup && !trial && !out && last.rules === 'boxes' ? { boxes: true } : {}),
    };
    ui.host.start(req);
  }
}

