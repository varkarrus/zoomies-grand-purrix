// The whole game on one page: four cups, sixteen tracks. A grand prix picks a cup (one lies open, the others stand next to it like
// books), everything else picks a track.
import { choresOf, tickedOf } from '../game/chores.ts';
import { tins } from '../game/pantry.ts';
import type { CC, CupId, TrackInfo } from '../core/types.ts';
import type { ItemRule } from '../core/save.ts';
import { PLAYER_COLORS } from './catselect.ts';
import { clock, el, pic, replay } from './dom.ts';
import { cupEmblem, CUP_LOOK, medal, medalFor, MEDALS, pawMeter, RACING_CUPS, sign, stars, trophy } from './icons.ts';
import { backdrop, big, button, footer, glyph, heading, hint, rename, Screen, snug, tape } from './kit.ts';
import type { NavKey } from './glyphs.ts';
import { focusable, lies, type NavEvent } from './nav.ts';
import { plate } from './plate.ts';
import { catHead } from './portrait.ts';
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
const ITEM_LINE: Record<ItemRule, string> = { normal: 'Items: the usual amount of nonsense.', none: 'No items. Just paws, claws and character.', frantic: 'Items: all of the nonsense, all of the time.' };

interface Choice { root: HTMLElement; next(dir: number): void; line(): string }

export class TrackSelect extends Screen {
  private byCup: boolean;
  private top = el('div.top');
  private bg = backdrop('#7b5cff', '#6a4bee', '#5a3bd8');
  private cups: HTMLElement[] = [];
  private cards = new Map<string, HTMLElement>();
  private shelves: HTMLElement[] = [];
  private strip = el('div.strip', { 'data-wrap': 'both' });
  private foot: ReturnType<typeof footer>;
  private cup: CupId;
  private track: TrackInfo;
  private choices: Record<string, Choice> = {};
  private warm: ReturnType<typeof setTimeout> | null = null;
  private wall = el('div.cups', { 'data-wrap': 'both' });
  private okHint: HTMLElement;
  /** While You Were Out: the list of the track under the cursor. */
  private slip: Slip | null = null;

  constructor(ui: UI) {
    super(ui, 'tracks');
    const { last } = ui.save, { tracks } = ui;
    this.byCup = ui.flow === 'gp' || (ui.flow === 'split' && ui.splitCup);
    this.track = tracks.find((t) => t.id === last.trackId) ?? tracks[0];
    this.cup = RACING_CUPS.includes(last.cup as 'saucer') ? last.cup : 'saucer';
    if (!ui.save.ccs().includes(last.cc)) last.cc = 100;
    if (!ui.save.isUnlocked('mirror')) last.mirror = false;
    this.okHint = hint(ui, 'ok', this.start);
    this.foot = footer(ui, '', this.okHint, hint(ui, 'back', 'Back'));
    this.el.append(this.bg, this.top, this.wall, this.strip, this.foot.root);
    if (ui.flow === 'chores') { this.slip = new Slip(); this.el.classList.add('outing'); this.el.append(el('div.ts-slip.ar', { style: '--i:5' }, this.slip.el)); }
    this.build();
  }
  private get start(): string { return this.ui.flow === 'chores' ? 'Go' : 'Race'; }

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

  private inCup(cup: CupId): TrackInfo[] { return this.ui.tracks.filter((t) => t.cup === cup).sort((a, b) => a.order - b.order); }

  private buildCups(): void {
    const { ui } = this, mode = ui.flow === 'gp' ? 'Grand Prix' : 'Split Screen';
    this.top.replaceChildren(el('div', null, heading('Which cup?', -2), el('div.sub', null, tape(mode, 4))),
      el('div.crew', null, ...ui.players.map((p, i) => el('span.hd.a', { html: catHead(p.cat, { small: true, cut: ui.players.length > 1 ? PLAYER_COLORS[i] : true, close: true }) }))));
    this.wall.replaceChildren(...RACING_CUPS.map((cup, i) => {
      const look = CUP_LOOK[cup], tracks = this.inCup(cup), shelf = el('div.shelf');
      const book = plate(el('div.book', null, pic(cupEmblem(cup)), el(`span.spine.d.o${look.name.length > 11 ? '.long' : ''}`, null, look.name.replace(' Cup', ''))), { seed: 140 + i, cut: 0.4, r: 1.3, ink: 0.36, tone: 13 });
      const page = plate(el('div.page', null,
        el('div.ph', null, pic(cupEmblem(cup)), el('div.pt', null, big(look.name, look.name.length > 11 ? '.long' : ''), el('div', null, tape(look.motto, 24 + i))), shelf),
        el('div.posters', { 'data-n': tracks.length }, ...tracks.map((t, j) => plate(el('div.poster-card', null, el('div.thumb', null, picture(t, false, ui.host.thumbs?.[t.id])),
          plate(el('div.nm', null, el('span.no.d', null, String(j + 1)), el('span.d', null, t.name)), { seed: 100 + i * 4 + j, ink: 0, cut: 0.16, r: 0.5, drop: null })), { seed: 120 + i * 4 + j, ink: 0, cut: 0.2, r: 0.9, drop: [0.2, 0.32] })))),
      { seed: 150 + i, cut: 0.5, r: 1.5, ink: 0.36, tone: 16 });
      const c = el('div.cup.a', { style: `--main:${look.main};--deep:${look.deep};--light:${look.light};--r:${[-0.7, 0.5, -0.4, 0.8][i]}deg;--i:${i}` }, book, page);
      this.cups.push(c); this.shelves.push(shelf);
      return focusable(c, { ok: () => this.race(), focus: () => this.openCup(cup), sound: null });
    }));
    this.refreshWins();
    this.openCup(this.cup, false);
  }

  /** The chosen cup falls open and pushes the others aside. */
  private openCup(cup: CupId, move = true): void {
    const at = RACING_CUPS.indexOf(cup as 'saucer'), was = move ? this.cups.findIndex((c) => c.classList.contains('open')) : -1, from = was < 0 ? [] : this.cups.map((c) => lies(c)[0]);
    this.cup = cup;
    this.cups.forEach((c, i) => {
      c.classList.toggle('open', i === at);
      c.style.setProperty('--n', String(i)); // books to the left
      c.style.setProperty('--o', i > at ? '1' : '0'); // and the open one
    });
    if (was >= 0 && was !== at) this.cups.forEach((c, i) => {
      if (i === at) { c.animate([{ transform: 'scaleX(.46) scaleY(1.05)', transformOrigin: at > was ? '100% 50%' : '0 50%', easing: 'cubic-bezier(.2, 1.5, .4, 1)' }, { transform: 'none', transformOrigin: at > was ? '100% 50%' : '0 50%' }], 200); return; }
      const d = i === was ? 0 : from[i] - lies(c)[0];
      if (d) c.animate([{ transform: `translateX(${d}px)`, easing: 'cubic-bezier(.2, 1.4, .4, 1)' }, { transform: 'none' }], 200);
    });
    this.describe();
  }

  private buildTracks(): void {
    const { ui } = this;
    this.wall.replaceChildren(...RACING_CUPS.map((cup, i) => {
      const look = CUP_LOOK[cup];
      const cards = this.inCup(cup).map((t, j) => {
        const m = this.won(t);
        const c = plate(el('div.card', null, el('div.thumb', null, picture(t, true, ui.host.thumbs?.[t.id])), plate(el('div.nm', null, el('span.d', null, t.name)), { seed: 100 + i * 4 + j, ink: 0, cut: 0.16, r: 0.5, drop: null }), m ? pic(m, 'md') : null),
          { seed: 120 + i * 4 + j, ink: 0, cut: 0.14, r: 0.9, drop: [0.16, 0.26] });
        this.cards.set(t.id, c);
        return focusable(c, { ok: () => this.race(), focus: () => { this.track = t; this.cup = cup; this.describe(); }, sound: null });
      });
      const won = ui.flow === 'chores' ? null : ui.save.cup(cup, ui.save.last.cc)?.trophy ?? null; // trophies are for racing
      const c = plate(el('div.cup.a', { style: `--main:${look.main};--deep:${look.deep};--r:${[-0.7, 0.5, -0.4, 0.8][i]}deg;--i:${i}` },
        el('div.ch', null, pic(cupEmblem(cup)), big(look.name.replace(' Cup', '\nCup')), won ? pic(trophy(won), 'pic won') : null), ...cards), { seed: 140 + i, cut: 0.45, r: 1.3, ink: 0.36, tone: 13 });
      this.cups.push(c);
      return c;
    }));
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
      const val = el('span.d'), write = (): void => { val.replaceChildren(el('span.flip', null, value())); };
      const change = (d: number): void => { step(d); write(); ui.save.touch(); ui.host.sfx('uiToggle'); this.foot.say(line()); this.describe(true); };
      const root = button('set.a', { ok: () => change(1), sound: null, focus: () => { this.foot.say(line()); rename(this.okHint, 'Change'); } }, { seed: 160 + list.length, cut: 0.24, r: 1 }, el('small', null, ...label.split('|').flatMap((s, i) => (i ? [el('br'), s] : [s]))), val, keys.length ? el('span.ks', null, ...keys.map((k) => glyph(ui, k))) : null, pic(sign('cycle'), 'ar2'));
      root.style.setProperty('--i', String(4 + list.length));
      write();
      this.choices[id] = { root, next: change, line };
      list.push(root);
    };
    const cycle = <T>(all: readonly T[], now: T, d: number): T => all[(all.indexOf(now) + d + all.length) % all.length];

    if (ui.flow === 'split') make('format', [], 'What are|we doing?', () => (this.byCup ? 'Whole cup' : 'One track'), () => { ui.splitCup = this.byCup = !this.byCup; queueMicrotask(() => { this.build(); ui.nav.focus(this.choices.format.root); }); }, () => (this.byCup ? 'Four races. Friendships may not survive the third.' : 'One race. Then, traditionally, one more.'));
    make('cc', ['l', 'r'], 'Speed', () => `${last.cc}cc`, (d) => { last.cc = cycle(ui.save.ccs(), last.cc, d); queueMicrotask(() => this.refreshWins()); }, () => CC_LINE[last.cc] + (ui.save.isUnlocked('cc200') ? '' : ' (Four gold trophies at 150cc unlock something worse.)'));
    const free = !this.byCup && ui.flow !== 'timetrial', boxes = free && last.rules === 'boxes';
    if (free) make('rules', [], 'Rules', () => (last.rules === 'boxes' ? 'Musical boxes' : 'Classic'), () => { last.rules = last.rules === 'boxes' ? 'laps' : 'boxes'; queueMicrotask(() => { this.buildStrip(); ui.nav.focus(this.choices.rules.root); }); }, () => (last.rules === 'boxes' ? 'Now and then, whoever is last gets a box. A lovely box. They are out.' : 'Whoever is home first gets the bowl. It has always been like that.'));
    if (free && !boxes) make('laps', [], 'Laps', () => String(last.laps), (d) => { last.laps = cycle([1, 2, 3, 4, 5], last.laps, d); }, () => (last.laps === 1 ? 'One lap. Blink and it is dinner time.' : last.laps === 3 ? 'Three laps, as nature intended.' : `${last.laps} laps.${last.laps > 3 ? ' Pace yourself. (Do not.)' : ''}`));
    if (ui.flow !== 'timetrial' && !(this.byCup && ui.flow === 'gp')) make('items', ['y'], 'Items', () => ITEM_NAME[last.items], (d) => { last.items = cycle(['normal', 'frantic', 'none'] as const, last.items, d); }, () => ITEM_LINE[last.items]);
    if (ui.flow === 'timetrial') make('chase', ['y'], 'Chase', () => CHASE[last.chase][0], (d) => { last.chase = cycle(['both', 'next', 'me', 'nobody'] as const, last.chase, d); }, () => CHASE[last.chase][1]);
    if (ui.save.isUnlocked('mirror')) make('mirror', ['x'], 'Mirror', () => (last.mirror ? 'On' : 'Off'), () => { last.mirror = !last.mirror; }, () => (last.mirror ? 'Left is right. Right is also right.' : 'Everything is where you left it.'));
    this.strip.replaceChildren(...list);
  }

  /** Trophies and medals depend on the engine class. */
  private refreshWins(): void {
    if (this.byCup) {
      const { save } = this.ui;
      this.shelves.forEach((s, i) => s.replaceChildren(...save.ccs().map((cc) => {
        const r = save.cup(RACING_CUPS[i], cc), now = cc === save.last.cc;
        return el(`div.prize${now ? '.now' : ''}`, null, now ? el('span.st', { html: stars(r?.stars ?? 0) }) : null, pic(trophy(r?.trophy ?? null)), el('small', null, `${cc}cc`));
      })));
      this.cups.forEach((c, i) => { const won = save.cup(RACING_CUPS[i], save.last.cc)?.trophy; c.querySelector('.book > .won')?.remove(); if (won) c.querySelector('.book')?.append(pic(trophy(won), 'pic won')); });
      return;
    }
    RACING_CUPS.forEach((cup, i) => {
      const head = this.cups[i].querySelector('.ch'), won = this.ui.save.cup(cup, this.ui.save.last.cc)?.trophy ?? null;
      head?.querySelector('.won')?.remove();
      if (won) head?.appendChild(pic(trophy(won), 'pic won'));
    });
    for (const t of this.ui.tracks) {
      const c = this.cards.get(t.id), m = this.won(t);
      c?.querySelector('.md')?.remove();
      if (c && m) c.appendChild(pic(m, 'md'));
    }
  }

  // ----------------------------------------------------------------------------------------------- the headline

  private describe(quiet = false): void {
    const { ui } = this, { last } = ui.save, look = CUP_LOOK[this.cup];
    if (!quiet) rename(this.okHint, this.start);
    this.bg.setAttribute('style', `--bg:${look.deep};--bg2:${look.main}55;--bg3:${look.main}66`);
    const fact = (label: string, body: HTMLElement, i: number): HTMLElement => plate(el('div.fact', { style: `--r:${[1.6, -1.2, 1, -0.9][i]}deg` }, el('small', null, label), body), { seed: 180 + i, cut: 0.22, r: 0.8 });
    if (this.byCup) {
      const r = ui.save.cup(this.cup, last.cc);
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

  first(): HTMLElement | null { return this.byCup ? this.cups[RACING_CUPS.indexOf(this.cup as 'saucer')] : this.cards.get(this.track.id) ?? null; }
  shown(): void { this.ui.host.music('menu'); this.ui.host.backdrop({ kind: 'none' }); this.describe(); }
  hidden(): void { if (this.warm !== null) clearTimeout(this.warm); }

  event(e: NavEvent): boolean {
    if (e.fresh && e.from.kind === 'touch' && e.el?.matches('.card, .cup')) return true; // first tap: have a look
    // Back up from the settings to where one came from, not to whatever happens to hang above.
    if (e.key === 'up' && this.ui.nav.focused?.matches('.set')) { this.ui.nav.focus(this.first()); return true; }
    if (e.key === 'start') { this.race(); return true; }
    if (e.key === 'l' || e.key === 'r') { this.choices.cc?.next(e.key === 'l' ? -1 : 1); return true; }
    if (e.key === 'x' && this.choices.mirror) { this.choices.mirror.next(1); return true; }
    const third = this.choices.items ?? this.choices.chase; if (e.key === 'y' && third) { third.next(1); return true; }
    return false;
  }

  private race(): void {
    const { ui } = this, { last } = ui.save, trial = ui.flow === 'timetrial', out = ui.flow === 'chores';
    last.cup = this.cup;
    if (!this.byCup) last.trackId = this.track.id;
    ui.save.touch();
    ui.host.sfx('uiStart');
    const req: SessionRequest = {
      mode: this.byCup ? 'gp' : out ? 'chores' : trial ? 'timetrial' : 'versus', cc: out ? 100 : last.cc, mirror: last.mirror && !out, players: ui.players,
      laps: this.byCup || trial ? this.track.laps ?? 3 : last.laps, items: trial || out ? 'none' : ui.flow === 'gp' ? 'normal' : last.items,
      ...(this.byCup ? { cup: this.cup } : { cup: this.cup, trackId: this.track.id }), ...(!this.byCup && !trial && !out && last.rules === 'boxes' ? { boxes: true } : {}),
    };
    ui.host.start(req);
  }
}

