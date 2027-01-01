// Title, main menu, loading and pause.
import { festive } from '../core/calendar.ts';
import type { SfxName } from '../audio/sfx.ts';
import { patchOf } from '../cats/adopted.ts';
import { catById } from '../cats/roster.ts';
import type { CC, CatLook, RaceMode, TrackInfo } from '../core/types.ts';
import { asks, fill, filled } from '../core/fill.ts';
import { PAGES, visit } from '../core/pages.ts';
import { updates, VERSION } from '../core/updates.ts';
import { HOMES, MENU, PAUSED, raceOf, type Tip, TIPS, UNLOCK_TEXT } from './copy.ts';
import { el, pic, replay, thousands } from './dom.ts';
import { CUP_LOOK, cupEmblem, INK, itemIcon, lastOfAll, sign, trophy } from './icons.ts';
import { big, button, footer, hint, Screen, tape } from './kit.ts';
import { Logo } from './logo.ts';
import { lies, type NavEvent } from './nav.ts';
import { takePicture } from './photo.ts';
import { plate, svgUrl } from './plate.ts';
import { catHead, luma, mix } from './portrait.ts';
import { cat, poster } from './posters.ts';
import type { UI } from './ui.ts';
import { CatSelect, PLAYER_COLORS } from './catselect.ts';
import { Scrapbook } from './scrapbook.ts';
import { ASK, HowTo, Options, renew, waiting } from './options.ts';
import { Slip, slipIcon, type SlipState } from './slip.ts';

/** For telephones held upright. Said twice, before anybody starts a race. */
const turnMe = (): HTMLElement => el('div.turnme', null, plate(el('div.toast', null, 'This cat is wider than it is tall. Turn your screen sideways.'), { seed: 4 }));

/** One line of text at random, never the same twice in a row. */
let lastPick = -1;
function pick<T>(list: readonly T[]): T {
  let i = Math.floor(Math.random() * list.length);
  if (i === lastPick) i = (i + 1) % list.length;
  lastPick = i;
  return list[i];
}

/** The first races come with the useful hints, one after the other, and a little gossip in between. After that, whatever comes up. */
let loads = 0;
function advice(ui: UI): Tip {
  const n = Math.max(ui.save.data.stats.races, loads++), hot = TIPS.filter((x) => x.head === 'Hot tip');
  return (n % 4 < 3 && hot[n - (n >> 2)]) || pick(TIPS);
}

/** A foreleg reaching in from the left, in the coat of the given cat. */
export function arm(look: CatLook): string {
  const C = look.coat, sock = C.pattern === 'costume' ? C.third! /* that is a hand */ : look.quirks?.includes('sock') ? patchOf(look, 'sock') : C.socks ?? (C.pattern === 'points' ? C.second : C.pattern === 'tuxedo' || C.pattern === 'bicolor' ? '#fff7ea' : mix(C.base, '#ffffff', luma(C.base) < 0.3 ? 0.06 : 0.22));
  const d = 'M-60 16C80 12 180 19 252 15C278 6 318 4 330 24C340 40 336 66 316 76C296 84 270 80 254 74C180 74 80 80-60 78Z', fur = C.pattern === 'mitted' || C.pattern === 'princess' ? C.second : C.base, dark = mix(fur, '#7a4fc0', 0.3);
  const band = (x: number, w: number, c: string): string => `<path d="M${x} 0Q${x + 13} 45 ${x - 4} 90H${x + w - 4}Q${x + w + 13} 45 ${x + w} 0Z" fill="${c}"/>`;
  const p = C.pattern, stripes = p === 'tabby' || p === 'ticked' || p === 'spotted' || p === 'rosettes' ? [20, 66, 112, 158, 200].map((x) => band(x, 17, C.second)).join('')
    : p === 'calico' || p === 'tortie' ? band(30, 60, C.second) + band(150, 46, C.third ?? INK) : p === 'cosmic' ? [40, 90, 130, 175, 215].map((x, i) => `<circle cx="${x}" cy="${26 + (i % 3) * 16}" r="${2 + (i % 2) * 2}" fill="${i % 2 ? '#fff' : C.third}"/>`).join('')
      : p === 'cardboard' ? `<path d="M-60 45H240M60 14V78M150 14V78" stroke="${C.second}" stroke-width="4" stroke-dasharray="9 7"/>` : '';
  return `<svg viewBox="0 0 340 90"><path d="${d}" fill="${INK}" transform="translate(5 9)" opacity=".5"/><clipPath id="armc"><path d="${d}"/></clipPath>
    <g clip-path="url(#armc)"><path d="${d}" fill="${fur}"/>${stripes}<path d="M234 0Q222 22 236 44T230 92H345V0Z" fill="${sock}"/><path d="M-60 80C80 80 180 70 252 72C284 82 330 78 338 44L345 95H-60Z" fill="${dark}" opacity=".45"/></g>
    <path d="${d}" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M334 33Q318 32 306 37M336 53Q318 50 304 53" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></svg>`;
}

/** What the cat in the logo looks at: the pointer, else whatever is focused, else nothing in particular. */
class Gaze {
  private wait = 0;
  private from: unknown = null;
  readonly logo = new Logo();
  update(ui: UI, dt: number, focused: HTMLElement | null): void {
    const { nav } = ui, { logo } = this;
    this.wait -= dt;
    if (nav.pointer) { if (nav.pointer !== this.from) logo.lookAt(...nav.pointer); this.from = nav.pointer; }
    else if (focused) { if (focused !== this.from) { const [x, y] = lies(focused); logo.lookAt(x + focused.offsetWidth / 2, y); } this.from = focused; }
    else if (this.wait <= 0) { this.wait = 0.8 + Math.random() * 2.2; this.from = null; logo.lookAt(Math.random() * innerWidth, (0.35 + Math.random() * 0.65) * innerHeight); }
    logo.asleep = nav.idle > 24;
    logo.update(dt);
  }
}

/** For a hand on the mouse or on the glass: the address of a browser takes a strip of the picture, and many do not know how to be rid of it. */
function corner(): HTMLElement | null {
  if (!asks()) return null; const b = plate(el('div.whole', null, pic(sign('whole')), el('span.d', null, 'Full screen')), { seed: 61, cut: 0.3, r: 0.8, ink: 0.24 });
  b.addEventListener('click', (e) => { e.stopPropagation(); void fill(true); }); return b;
}

// ---------------------------------------------------------------------------------------------------- title

export class Title extends Screen {
  private gaze = new Gaze();
  constructor(ui: UI) {
    super(ui, 'title');
    this.el.append(el('div.crest', null, this.gaze.logo.root, plate(el('div.again.d', null, 'There and Cat Again'), { seed: 15, cut: 0.34, r: 0.5, ink: 0.34, torn: ['l', 'r'] })),
      el('div.press.pulse', null, plate(el('div.sticker', null, el('span.d.keys', null, 'Press any button'), el('span.d.tap', null, 'Tap the cat')), { seed: 12, r: 1.4, cut: 0.4 })),
      turnMe(), el('div.small.o', null, festive() ? 'Merry Catmas. All rights reserved by the cat.' : 'All rights reserved by the cat.'), VERSION ? el('div.small.o.ver', null, `Version ${VERSION}`) : el('span'), corner() ?? '');
  }
  shown(): void {
    this.ui.host.backdrop({ kind: 'title' });
    this.ui.host.music('title');
    this.ui.nav.onAny = (from) => {
      this.ui.nav.onAny = null; if (from.kind === 'touch' && asks() && !filled()) void fill(true); // a phone has no room to give away
      this.ui.host.sfx('uiStart');
      this.ui.set([new MainMenu(this.ui)]);
    };
  }
  hidden(): void { this.ui.nav.onAny = null; }
  update(dt: number): void { this.gaze.update(this.ui, dt, null); }
}

// ------------------------------------------------------------------------------------------------- main menu

const LOOKS: Record<string, { c: string; r: number; x: number; art: () => string }> = {
  gp: { c: '#ff4565', r: -2.4, x: 0, art: () => trophy('gold') },
  versus: { c: '#ff9a2b', r: 1.3, x: 1.6, art: () => sign('flag') },
  timetrial: { c: '#38b6ff', r: -1.2, x: 0.3, art: () => sign('clock') },
  chores: { c: '#f0569b', r: 1.1, x: 1.4, art: () => slipIcon },
  split: { c: '#7b5cff', r: -1.6, x: 0.2, art: () => catHead('domino', { small: true, cut: true, close: true }) },
  school: { c: '#41cf69', r: 1.4, x: 1.7, art: () => catHead('bean', { small: true, cut: true, close: true }) },
  scrapbook: { c: '#ff7eb6', r: 1.2, x: 0, art: () => sign('camera') },
  options: { c: '#ffb52e', r: -1.4, x: 0, art: () => itemIcon('yarn') },
  quit: { c: '#8f7fd0', r: 1.8, x: 0, art: () => sign('door') },
  github: { c: '#7b5cff', r: -1.6, x: 0, art: () => sign('github') },
  itch: { c: '#ff4565', r: 1.5, x: 0, art: () => sign('itch') },
};

export class MainMenu extends Screen {
  private gaze = new Gaze();
  private items = new Map<string, HTMLElement>();
  private paw: HTMLElement;
  private arm = el('div.arm');
  private tally = el('span.d.num');
  private newHere = el('div.mm-new', null, tape('New here?', 26));
  private fresh: HTMLElement; private freshWord = el('span.d'); private freshLine = el('small'); // a newer version of the downloaded game is waiting
  private homes: HTMLElement[]; // where else the game can be found
  private foot: ReturnType<typeof footer>;
  private whole = asks() ? el('span.d', null, 'Full screen') : null;

  constructor(ui: UI) {
    super(ui, 'main');
    const rows: HTMLElement[] = [], small: HTMLElement[] = [];
    MENU.forEach((m, i) => {
      if (m.id === 'quit' && !ui.host.canQuitApp) return;
      const k = LOOKS[m.id], minor = i > 5;
      const b = button(`mm-item${i === 0 ? '.big' : ''}.al`, { ok: () => this.go(m.id), sound: null, focus: () => { this.foot.say(m.line); this.point(b); } },
        { seed: 20 + i, cut: 0.34, r: minor ? 0.8 : 1.1, ink: minor ? 0.24 : 0.32 }, el('span.d', null, m.label), pic(k.art()));
      b.setAttribute('style', `--c:${k.c};--r:${k.r}deg;--x:${k.x}rem;--i:${i}`);
      this.items.set(m.id, b);
      (minor ? small : rows).push(b);
    });
    this.items.get('school')?.append(this.newHere);
    this.foot = footer(ui, '', hint(ui, 'ok', 'Choose'), hint(ui, 'back', 'Title'));
    this.paw = el('div.mm-paw', null, this.arm);
    this.fresh = button('mm-fresh.ar', { ok: () => renew(ui), focus: () => this.foot.say(waiting()) }, { seed: 43, cut: 0.3 }, pic(sign('starInk')), this.freshLine, this.freshWord);
    this.homes = HOMES.filter((h) => PAGES[h.id]).map((h, i) => {
      const k = LOOKS[h.id], b = button('mm-item', { ok: () => { if (!visit(PAGES[h.id])) this.foot.say(ASK); }, focus: () => this.foot.say(h.line) },
        { seed: 44 + i, cut: 0.3, r: 0.8, ink: 0.24 }, el('span.d', null, h.label), pic(k.art())); b.setAttribute('style', `--c:${k.c};--r:${k.r}deg`); return b;
    });
    if (this.whole) {
      const b = button('mm-item', { ok: () => this.stretch(), focus: () => this.foot.say(filled() ? 'Back into a window. Smaller, but it has a sill.' : 'All of it, right up to the edges. Cats like edges.') }, { seed: 47, cut: 0.3, r: 0.8, ink: 0.24 }, this.whole, pic(sign('whole')));
      b.setAttribute('style', '--c:#38b6ff;--r:1.1deg'); this.homes.unshift(b);
    }
    this.el.append(el('div.shade'), this.gaze.logo.root, el('div.mm-row.mm-homes.ar', { style: '--i:3' }, ...this.homes), el('nav.mm-list', { 'data-wrap': 'y' }, ...rows, el('div.mm-row', { 'data-wrap': 'both' }, ...small)), this.paw,
      plate(el('div.mm-tally.ar', { style: '--i:6' }, pic(sign('mug')), el('small', null, 'Knocked over so far'), this.tally), { seed: 41, cut: 0.3 }), this.fresh, turnMe(), this.foot.root); this.news();
  }

  first(): HTMLElement | null { return this.items.get(this.ui.save.last.menu) ?? this.items.get('gp') ?? null; }

  shown(): void {
    this.ui.host.backdrop({ kind: 'title' });
    this.ui.host.music('title');
    this.ui.players = [];
    // Both may have changed since: another cat was chosen, another mug fell, everything was forgotten.
    const { last, data } = this.ui.save, { knocked } = data.stats;
    this.arm.innerHTML = arm(catById(last.cats[0]).look);
    this.tally.textContent = knocked ? thousands(knocked) : 'Nothing yet';
    this.tally.classList.toggle('none', !knocked);
    this.newHere.style.display = data.stats.races || data.seen.includes('school') ? 'none' : '';
    // Earned, but the game was closed before anybody could be told.
    const due = data.unlocks.filter((id) => !data.seen.includes(id)), { host } = this.ui, boxed = host.unbox ? due.filter((id) => UNLOCK_TEXT[id]?.cat) : [];
    if (due.length) void this.ui.unlocks(due.filter((id) => !boxed.includes(id))).then(() => { if (boxed.length) host.unbox!(true); });
    // The downloaded game has renewed itself since the last time
    const v = updates.now && `v${updates.now.version}`, old = data.seen.filter((id) => /^v\d/.test(id));
    if (v && !old.includes(v)) { data.seen = [...data.seen.filter((id) => !old.includes(id)), v]; this.ui.save.touch(); if (old.length) this.ui.toast(`This is version ${updates.now!.version} now. What is new in it: under Options.`, 'tick'); }
  }

  private news(): void {
    const s = updates.now, on = s?.status === 'ready' || s?.status === 'program'; this.fresh.style.display = on ? '' : 'none'; if (!on) return;
    const line = `Version ${s.next} is here`, word = s.status === 'ready' ? 'Put it on' : 'Fetch it'; if (this.freshLine.textContent !== line) this.freshLine.textContent = line; if (this.freshWord.textContent !== word) this.freshWord.textContent = word;
  }

  /** Lays the paw next to an entry. */
  private point(b: HTMLElement): void {
    const [x, top] = lies(b), list = this.items.get('gp')?.parentElement;
    const y = top + b.offsetHeight / 2 - (list?.offsetHeight ?? 0) / 2; // the list is centred with a translate
    const minor = b.parentElement?.className === 'mm-row';
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    this.paw.style.transform = `translate(${(x / rem - (minor ? 6.2 : 4.6)).toFixed(2)}rem, ${(y / rem + (minor ? 3.4 : 0.2)).toFixed(2)}rem) rotate(${minor ? -16 : -2}deg)`;
  }

  private stretch(): void {
    if (filled() && !document.fullscreenElement) { this.foot.say('The browser did this by itself, with F11. F11 undoes it.'); return; }
    void fill(!filled()).then((ok) => { if (!ok) this.foot.say('The browser would rather be asked with a key or a click.'); });
  }

  private go(id: string): void {
    const { ui } = this;
    if (id !== 'quit') { ui.save.last.menu = id; ui.save.touch(); }
    this.gaze.logo.startle();
    const b = this.items.get(id);
    if (b) replay(b, 'bat');
    if (this.paw.firstElementChild) replay(this.paw.firstElementChild, 'swat');
    ui.host.sfx(id === 'quit' ? 'uiBack' : 'uiSelect');
    switch (id) {
      case 'gp': case 'versus': case 'timetrial': case 'chores': case 'split': ui.flow = id; ui.push(new CatSelect(ui)); break;
      case 'school': {
        const player = { cat: ui.save.catUnlocked(ui.save.last.cats[0]) ? ui.save.last.cats[0] : 'biscuit', device: ui.soloDevice() };
        ui.players = [player];
        ui.host.start({ mode: 'school', trackId: 'school', cc: 50, laps: 1, mirror: false, items: 'normal', players: [player] });
        break;
      }
      case 'scrapbook': ui.push(new Scrapbook(ui)); break;
      case 'options': ui.push(new Options(ui)); break;
      case 'quit': ui.host.quitApp(); break;
    }
  }

  /** What hangs on the right (the pages under the logo, and below them the note about a newer version) is apart from the list: right goes there, left leads back. */
  event(e: NavEvent): boolean {
    if (!['up', 'down', 'left', 'right'].includes(e.key)) return false;
    const { nav } = this.ui, { homes } = this, on = nav.focused, note = this.fresh.style.display === 'none' ? null : this.fresh, side = note ? [...homes, note] : homes, doors = side.filter((b) => b === homes[0] || b === note), at = on ? homes.indexOf(on) : -1;
    const top = (b: HTMLElement): number => b.getBoundingClientRect().top, high = (b: HTMLElement): number => Math.abs(top(b) - (on ? top(on) : 0)), back = this.from ?? this.first();
    if (at >= 0) nav.focus((e.key === 'left' ? homes[at - 1] : e.key === 'right' ? homes[at + 1] ?? on : note) ?? back);
    else if (on && on === note) { if (e.key !== 'right') nav.focus((e.key === 'left' ? null : homes[homes.length - 1]) ?? back); }
    else if (e.key === 'right' && doors.length && !on?.closest('.mm-row')) { this.from = on; nav.focus(doors.reduce((a, b) => (high(b) < high(a) ? b : a))); }
    else { for (const b of side) b.dataset.off = ''; try { nav.handle(e); } finally { for (const b of side) delete b.dataset.off; } }
    return true;
  }
  private from: HTMLElement | null = null;

  back(): void { this.ui.set([new Title(this.ui)]); }
  update(dt: number): void { this.gaze.update(this.ui, dt, this.ui.nav.focused); this.news(); if (this.whole) { const s = filled() ? 'Window' : 'Full screen'; if (this.whole.textContent !== s) this.whole.textContent = s; } }
}

// --------------------------------------------------------------------------------------------------- loading

export interface LoadingData { track: TrackInfo; cc?: CC; mirror?: boolean; race?: number; races?: number }

/** One stretch of yarn, with a curl in it, to be repeated. */
const strand = (color: string): string => {
  const d = 'M-4 34C18 34 26 42 48 40C78 37 92 8 78 8C62 8 70 42 104 40C140 38 150 26 176 28C200 30 206 34 224 34';
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 50" fill="none" stroke-linecap="round"><path d="${d}" stroke="${INK}" stroke-width="10"/><path d="${d}" stroke="${color}" stroke-width="5"/></svg>`);
};

export class Loading extends Screen {
  private at = 0;
  // The strand is uncovered by two boxes sliding against each other: that, unlike drawing a line, goes on while the page is busy building a kitchen.
  private cover = el('div.strand');
  private inner = el('div');
  private lead = el('div.lead');

  constructor(ui: UI, d: LoadingData) {
    super(ui, 'loading');
    const { track: t } = d, look = CUP_LOOK[t.cup], tip = advice(ui), thumb = ui.host.thumbs?.[t.id], runner = cat(34, 46, 1.25, catById(ui.players[0]?.cat ?? 'biscuit').look.coat.base);
    this.inner.style.backgroundImage = strand(look.main);
    this.cover.append(this.inner);
    this.lead.innerHTML = `<svg class="chaser" viewBox="0 0 76 54"><g class="halo">${runner}</g>${runner}</svg>
      <svg class="ball" viewBox="-30 -30 60 60"><circle r="25" fill="${look.main}" stroke="#fff6e4" stroke-width="5"/><g class="spin"><path d="M-23-8Q-4-26 15-19M-25 3Q-5-15 22-11M-17 18Q-20-4-5-24M-5 24Q-9 2 9-23M8 23Q24 8 22-6" fill="none" stroke="${INK}" stroke-width="3.600" stroke-linecap="round"/></g></svg>`;
    const title = big(t.name, t.name.length > 17 ? '.long' : '');
    this.el.append(
      el('div', { style: 'position:absolute;inset:0', html: thumb ? `<img class="poster" style="object-fit:cover" src="${thumb}" alt="">` : poster(t) }),
      plate(el('div.band.au'), { seed: 8, ink: 0, r: 0, torn: ['t'], core: '#8d7cc8', drop: null }),
      el('div.nameplate.al', { style: '--i:3' }, pic(cupEmblem(t.cup)), el('div', null, title, el('div', null, tape(t.tagline, 14)))),
      el('div.tip', null, tape(tip.head, 23), el('span.a', { style: '--i:6' }, tip.text)), this.cover, this.lead,
      el('div.chips.ar', null, ...[d.race ? raceOf(d.race, d.races ?? 4, lastOfAll(t.cup)) : null, t.back ? 'Backside' : null, d.cc ? `${d.cc}cc` : null, d.mirror ? 'Mirror' : null].filter((s) => s !== null).map((s, i) => plate(el('div.chip', null, s), { seed: 30 + i, cut: 0.2, r: 0.6 }))));
    this.reach(0.03, 0);
  }
  shown(): void { requestAnimationFrame(() => this.progress(0)); }
  back(): void {}

  /** Always aims a little further than it knows, so that something keeps rolling during the long steps. */
  progress(x: number): void { this.reach(x >= 1 ? 1 : Math.max(this.at, x + (1 - x) * 0.24), x >= 1 ? 0.3 : 3.2); }

  private reach(x: number, seconds: number): void {
    this.at = x;
    for (const [e, side] of [[this.cover, -1], [this.inner, 1], [this.lead, -1]] as const) { e.style.transitionDuration = `${seconds}s`; e.style.transform = `translateX(${(side * (1 - x) * 100).toFixed(2)}%)`; }
  }
}

// ----------------------------------------------------------------------------------------------------- pause

export interface PauseData { mode?: RaceMode; cat?: string; canRestart?: boolean; /** They are on their way: nobody needs to be carried before the start. */ canCarry?: boolean; /** While they are out: the list so far, to be read in peace. */ slip?: { track: string; now: SlipState } }

export class Pause extends Screen {
  private quit: HTMLElement;
  private sure = false;
  private resumeBtn: HTMLElement;
  private quip: HTMLElement;
  private joke = pick(PAUSED);
  private loss = 'The others will eat your kibble.';

  constructor(ui: UI, d: PauseData = {}) {
    super(ui, 'pause');
    if (d.slip) {
      const { track, now } = d.slip, paper = new Slip({ seed: 649 }); paper.fill(track, now.list, (_, i) => now.done[i], (i) => now.tally[i]);
      this.loss = 'The ticks are safe. The house is not.'; this.el.classList.add('outing'); this.el.append(el('div.ps-slip', null, paper.el));
    }
    const { by, joke } = ui.stopped, mode = d.mode ?? 'versus', cat = ui.players[by]?.cat ?? d.cat ?? ui.players[0]?.cat ?? 'biscuit'; ui.stopped = { by: -1 }; if (joke) this.joke = joke;
    const b = (label: string, i: number, c: string, ok: () => void, sound: SfxName | null = 'uiSelect'): HTMLElement => {
      const e = button('opt-btn.al', { ok, sound, focus: () => { if (e !== this.quit) this.unask(); } }, { seed: 50 + i, cut: 0.3 }, el('span.d', null, label));
      e.setAttribute('style', `--r:${[-1.6, 1.1, -0.8, 1.4, -1.2, 0.9, 1.3][i]}deg;--c:${c};--i:${[1, 3, 5, 6, 7, 4, 2][i]}`);
      return e;
    };
    this.resumeBtn = b('Back to it', 0, '#41cf69', () => this.back(), null);
    this.quit = b('Quit', 4, '#8f7fd0', () => this.leave(), null);
    this.quip = el('span', null, this.joke);
    this.el.append(el('div.veil'), el('div.peek', { html: catHead(cat, { bust: true, cut: true }) }), corner() ?? '',
      el('div.word.d.o.al', null, 'PAWSED'), el('div.quip.al', { style: '--i:1' }, ui.players.length > 1 && by >= 0 ? plate(el('span.ptag.d.o', { style: `--fill:${PLAYER_COLORS[by]}` }, `P${by + 1}`), { seed: by + 3, cut: 0.12, r: 0.6, ink: 0.2, drop: null }) : null, tape(this.quip, 17)),
      el('nav.list', { 'data-wrap': 'y' }, this.resumeBtn,
        d.canCarry && ui.host.carry ? b('Carry me back', 6, '#19c3c9', () => { ui.host.carry!(by); this.back(); }, null) : null,
        (d.canRestart ?? mode !== 'gp') ? b('Start over', 1, '#ff9a2b', () => { ui.show('none'); ui.host.restart(); }) : null,
        ui.host.camera ? b('Take a picture', 5, '#ffd23f', () => takePicture(ui), null) : null,
        b('How to play', 2, '#38b6ff', () => ui.push(new HowTo(ui))), b('Options', 3, '#ff7eb6', () => ui.push(new Options(ui, true))), this.quit));
  }
  first(): HTMLElement { return this.resumeBtn; }

  private ask(label: string, quip: string): void {
    const e = this.quit.querySelector('.d');
    if (e) e.textContent = label;
    this.quip.textContent = quip;
  }
  private unask(): void { if (this.sure) { this.sure = false; this.ask('Quit', this.joke); } }
  /** News while everybody waits. */
  say(line: string): void { this.joke = line; if (!this.sure) this.quip.textContent = line; }

  private leave(): void {
    if (!this.sure) {
      this.sure = true;
      this.ui.host.sfx('uiToggle');
      this.ask('Quit, really?', this.loss);
      return;
    }
    this.ui.host.sfx('uiBack');
    this.ui.show('none');
    this.ui.host.quit();
  }

  event(e: NavEvent): boolean {
    if (e.key === 'start') { this.ui.host.sfx('uiBack'); this.back(); return true; }
    return false;
  }
  back(): void { this.ui.resume(); }
}
