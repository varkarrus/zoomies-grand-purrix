// Adoption papers. A dozen cats in cardboard boxes to start from, then a form that takes itself seriously: name, coat, face, body,
// marks, clothes, voice, talents, and a paw print on the dotted line. The cat sits beside it in 3D and follows every change
// (game/fitting.ts). Nothing counts before it is signed; a form left half finished waits until somebody comes back to it.
import './adopt.css';
import { BREED_MAX, breedsFor, CLOTHES, CLOTHS, coatKind, coatOf, COAT_IDS, DIALS, dialValue, dyePart, fair, fromShelf, FURS, furOf, hasMark, IRISES, letters, LINES, LINE_MAX, mark, MARKS, NAMES, NAME_MAX, NOSES, patchOf, recoat, spent, stepOf, surprise, TALENT, TALENTS, tidy, turn, USUAL, wear, type Dial, type Paint } from '../cats/adopted.ts';
import type { CatDef, CatLook, CatVoice, Hex } from '../core/types.ts';
import { el, pic, replay } from './dom.ts';
import { INK, pawMeter, sign } from './icons.ts';
import { button, footer, glyph, heading, hint, motto, rename, Screen, snug, tape } from './kit.ts';
import { arm } from './menus.ts';
import { focusable, type Focusable, type NavEvent } from './nav.ts';
import { pen } from './pen.ts';
import { plate, type PlateOptions } from './plate.ts';
import { catHead, luma, mix } from './portrait.ts';
import { BOARD, clauses, history, LABEL, leftOver, measure, NONE_LEFT, OFF_MARK, ON_BREED, ON_CLOTHES, ON_COAT, ON_DIAL, ON_LINE, ON_MARK, ON_NAME, ON_PAGE, ON_SURPRISE, ON_TALENT, onPaint, PAGES, SOUNDS, TOO_LITTLE, TOO_MUCH, TRIED, verdict } from './remarks.ts';
import type { Aim, Feel, UI, Viewport } from './ui.ts';

const SHELF = -1, NAME = 0, COAT = 1, FACE = 2, BODY = 3, MARK = 4, WEARING = 5, VOICE = 6, TALENTED = 7, SIGN = 8, DRAFT = 'own-draft';
const TINTS = ['#ffd58a', '#9adcf8', '#ffb0cb', '#b4ecae', '#cdbcff', '#ffc49a', '#8fe3d0', '#ffe48a', '#ff9aa8'];
const AIMS: Aim[] = ['whole', 'coat', 'face', 'whole', 'face', 'chest', 'face', 'loaf', 'whole'];
const LINE = 'fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"', icon = (d: string): string => `<svg viewBox="0 0 100 100">${d}</svg>`;
export const PENCIL = icon(`<path d="M12 88L21 60 66 15Q74 8 83 17T85 34L40 79ZM56 26L74 44" ${LINE}/>`);
const ICONS = [
  PENCIL, icon(`<path d="M12 20H88V44H12ZM20 46V84M35 46V80M50 46V84M65 46V80M80 46V84" ${LINE}/>`), sign('eye'),
  icon(`<path d="M12 16H88M50 18V38M26 40H74L88 88H12Z" ${LINE}/><circle cx="50" cy="66" r="12" ${LINE} stroke-width="8"/>`), icon(`<g transform="rotate(-38 50 50)"><rect x="2" y="30" width="96" height="40" rx="19" ${LINE}/><path d="M34 32V68M66 32V68" ${LINE} stroke-width="7"/><path d="M46 45V46M54 55V56" ${LINE}/></g>`),
  icon(`<path d="M44 50L10 24V76ZM56 50L90 24V76Z" fill="currentColor" stroke="currentColor" stroke-width="10" stroke-linejoin="round"/><circle cx="50" cy="50" r="11" fill="currentColor"/>`), sign('note'), sign('star'), sign('paw'),
];
const CLIP = `<svg viewBox="0 0 40 90" overflow="visible"><path d="M28 24V66Q28 78 20 78T12 66V20Q12 6 23 6T34 20V70" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M28 24V66Q28 78 20 78T12 66V20Q12 6 23 6T34 20V70" fill="none" stroke="#cfd6ea" stroke-width="4" stroke-linecap="round"/></svg>`;
/** Which cat has said it. */
const TIP = `<svg viewBox="0 0 40 34"><path d="M5 0Q10 18 1 32 24 24 32 0" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/></svg>`;
const BOX = `<svg viewBox="0 0 120 70" preserveAspectRatio="none"><path d="M2 2L118 0 114 68 6 70Z" fill="#d69b5c" stroke="${INK}" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M4 4H116L115 13H5Z" fill="#b87b41"/><path d="M52 14L68 13 67 34 53 35Z" fill="#f0cf92" opacity=".8"/></svg>`;
const FLAPS = `<svg viewBox="0 0 120 60" preserveAspectRatio="none"><path d="M10 34L110 32 114 60H6Z" fill="#5b3b2c"/><g fill="#e6b073" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M10 34L-9 14 12 6 24 33Z"/><path d="M110 32L129 13 107 5 96 32Z"/></g></svg>`;

type Key = 'name' | 'breed' | 'tagline';
type Mark = (typeof MARKS)[number][0];
/** Things of which one can have one. The cat tries on what the arrow keys pass and keeps what is chosen, as everywhere else in the game; hands point and press. Whoever comes in from outside lands on the current one. */
interface Group { items: HTMLElement[]; door: () => number }
/** Something that has a colour. `free`: it can also do without. */
interface Part { label: string; kind: 'fur' | 'eyes' | 'nose' | 'cloth'; paints: readonly Paint[]; hex: Hex | undefined; put: (h: Hex | undefined) => CatLook; aim: Aim; free?: string }

/** Somebody went to make tea in the middle of a form. */
let waiting: CatDef | null = null;

const any = <T>(list: readonly T[], not?: T): T => { let v = list[Math.floor(Math.random() * list.length)]; while (v === not && list.length > 1) v = list[Math.floor(Math.random() * list.length)]; return v; };
const seed = (): number => Math.floor(Math.random() * 2 ** 31);
const halves = (v: number): string => `${Math.floor(v) || (v % 1 ? '' : 0)}${v % 1 ? '\u00bd' : ''}`;
/** Long labels and names go on two lines, broken near the middle. */
export const twoLines = (s: string): string => { const cuts = [...s.matchAll(/ /g)].map((m) => m.index); if (s.length < 11 || !cuts.length) return s; const i = cuts.reduce((a, b) => (Math.abs(b - s.length / 2) < Math.abs(a - s.length / 2) ? b : a)); return `${s.slice(0, i)}\n${s.slice(i + 1)}`; };
const away = (a: Hex, b: Hex): number => [1, 3, 5].reduce((n, i) => n + (parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) ** 2, 0);
const DIRS = ['up', 'down', 'left', 'right'];
/** What pressing OK on it does, for the footer. */
const does = <T extends HTMLElement>(e: T, what: string): T => { e.dataset.ok = what; return e; };

/** A cardboard box, open at the top, with whatever is looking out of it. */
const crate = (cls: string, label: string, ...kids: HTMLElement[]): HTMLElement => el(`div.ad-box${cls}`, null, el('div.flaps', { html: FLAPS }), ...kids, el('div.front', { html: BOX }), el('div.lab.room', null, snug(label)));
/** The free places in the cat selection: one tile, as wide as there is room in the house. */
export function vacancy(free: number, f: Focusable): HTMLElement {
  const box = crate('', free > 1 ? '?' : 'Adopt\na cat', el('div.face', { html: catHead(fromShelf(2, DRAFT), { bust: true, close: true, dark: true }) }));
  return focusable(plate(el('div.cs-tile.vacant.a', { style: `--t:#ffe48a;--i:4;--span:${free}` }, box, free > 1 ? el('div.txt', null, el('b.d', null, 'Adopt a cat'), el('span', null, free > 2 ? 'The one on your keyboard, for instance.' : 'Yours, for instance.')) : null, free > 3 ? pic(sign('paw'), 'deco') : null), { seed: 91, cut: 0.26, r: 0.9, ink: 0.28, tone: 5 }), f);
}
/** Somebody who might move in. */
export const candidate = (): CatDef => (Math.random() < 0.4 ? fromShelf(Math.floor(Math.random() * USUAL.length), DRAFT) : surprise(seed(), DRAFT));

export class Adoption extends Screen {
  private cat: CatDef;
  /** Set when the cat lives here already and only its papers change. */
  private was: CatDef | null;
  private page = SHELF;
  /** Its number in the files of the shelter. */
  private luck: number;
  /** How it was before each change, and which page that was on. */
  private past: { cat: CatDef; page: number }[] = []; private step = ''; private at = 0;
  /** What it really looks like while it tries something on, and what the arrow keys are walking along. */
  private kept: CatDef | null = null; private trying: Group | null = null;
  private groups: Group[] = []; private within: Group | null = null; private keys = false;
  /** What has to follow the cat: at once, and as soon as nobody has touched anything for a moment. */
  private live: (() => void)[] = []; private late: (() => (() => void)[])[] = []; private jobs: (() => void)[] = []; private due = 0;
  private lead: HTMLElement | null = null; private next: HTMLElement | null = null;
  private knobs = new WeakMap<Element, (d: -1 | 1) => void>();
  private aim: Aim = 'whole'; private soon: { aim: Aim; in: number; who: readonly CatDef[] } | null = null; private hushed = 0;
  private asking: (() => void) | null = null; private board: ((e: NavEvent) => boolean) | null = null;
  /** Letters are being typed on a keyboard, so X is an x. */
  private typed = false; private seen: HTMLElement | null = null;
  private signed = -1; private cue = 0; private id = ''; private parting = 0;
  private view: Viewport = { x: 0, y: 0, w: 1, h: 1 };
  private main = el('div.ad-main'); private sheet = el('div.ad-page'); private tabs: HTMLElement[] = [];
  private name = el('div.cs-name'); private breed = el('div.cs-breed'); private line = el('div.ad-line'); private told = ['', '', ''];
  private words = el('span.d');
  private foot: ReturnType<typeof footer>; private hints: HTMLElement[];

  constructor(ui: UI, was: CatDef | null = null) {
    super(ui, 'adopt');
    this.was = was; this.cat = was ?? fromShelf(2, DRAFT); this.luck = was ? Number(was.id.slice(4)) : ui.save.data.adopted + 1;
    this.hints = [hint(ui, 'ok', 'Choose'), hint(ui, 'x', 'Undo'), hint(ui, 'y', 'Surprise me'), hint(ui, 'start', 'Sign'), hint(ui, 'back', 'Back')]; this.foot = footer(ui, '', ...this.hints);
    this.el.append(el('div.head', null, heading(was ? 'A few changes' : 'Adoption papers', -2), el('div.ad-form', null, tape(was ? 'Form 9 C' : 'Form 9 B', 4))),
      el('div.cs-who.ad-who.room', null, this.name, this.breed, this.line), plate(el('div.ad-says', null, this.words, pic(TIP, 'tip')), { seed: 571, cut: 0.2, r: 1.2, ink: 0.26 }), this.main, this.foot.root);
    if (was) this.papers(NAME, true); else this.shelf();
  }

  first(): HTMLElement | null { return this.was ? this.tabs[this.page] : this.lead; }
  shown(): void { this.ui.host.music('menu'); if (this.was) this.show(this.aim); }

  /** Everything beside the papers and above the name belongs to the cat. */
  stage(): Viewport {
    const w = innerWidth, h = innerHeight, rem = Math.max(6, Math.min(h / 60, w / 84)), v = this.view, tall = w < h;
    const pw = tall ? 0 : this.page === SHELF ? Math.min(56, w / rem - 33) : w > 2 * h ? 74 : Math.min(60, w / rem - 34);
    v.x = (1.5 * rem) / w; v.w = (w - (pw + 5) * rem) / w; v.y = (8 * rem) / h; v.h = (h - (tall ? 82 : 28.5) * rem) / h; return v;
  }

  // -------------------------------------------------------------------------------------------- cat and papers

  private show(aim: Aim, feel?: Feel | null, o: { hop?: boolean; soon?: readonly CatDef[] } = {}): void {
    this.aim = aim; this.soon = null; this.ui.host.backdrop({ kind: 'cat', cat: this.cat.id, fit: { def: this.cat, aim, feel: feel ?? undefined, ...o } });
  }
  /** Turns the cat round once somebody has settled on something, not for everything passed on the way. */
  private turnTo(aim: Aim, who: readonly CatDef[] = []): void { this.soon = { aim, in: 0.09, who }; }

  /** The one way in for changes: notes how it was, shows the cat, has somebody remark on it. The same `step` again soon after counts as one change. */
  private change(next: CatDef, step: string, aim: Aim, word?: readonly [string, Feel | null]): void {
    const walk = this.within, now = performance.now(); if (!walk) this.keep(); const was = this.cat;
    if (next.look !== was.look && next.breed === was.breed && breedsFor(was.look).includes(was.breed)) { const may = breedsFor(next.look); if (!may.includes(was.breed)) next = { ...next, breed: may[0] }; } // a guess of ours goes with the cat
    if (walk) { const own = this.kept ?? was; if (next.look === own.look) next = own; this.kept = next === own ? null : own; this.trying = walk; } // only passing by
    else { if (step !== this.step || now - this.at > 1500) this.past.push({ cat: was, page: this.page }); this.step = step; this.at = now; }
    this.cat = next;
    if (word) this.foot.say(word[0]);
    this.show(aim, word?.[1]); if (word?.[1]) this.mutter(word[1]); this.follow();
  }
  /** Whatever it has on stays on. */
  private keep(): void { this.trying = null; if (!this.kept) return; this.past.push({ cat: this.kept, page: this.page }); this.kept = null; this.step = ''; this.follow(); }
  private putBack(): void { const own = this.kept, turn = this.soon; this.trying = null; if (!own) return; this.cat = own; this.kept = null; this.foot.say(TRIED); this.show(this.aim); this.soon = turn; this.follow(); }
  /** What it looks like, whatever it is trying on. */
  private get own(): CatLook { return (this.kept ?? this.cat).look; }
  private follow(): void { for (const f of this.live) f(); if (!this.kept) this.due = 0.14; this.labels(); this.tell(twoLines(this.cat.name || '???'), this.cat.breed, this.cat.tagline); }

  private undo(): void {
    if (this.kept) { this.ui.host.sfx('uiBack'); this.putBack(); return; }
    const was = this.past.pop(); if (!was) { this.ui.deny(null); this.foot.say('Nothing to undo. A cat never does.'); return; }
    this.cat = was.cat; this.step = ''; this.ui.host.sfx('uiBack'); if (was.page !== this.page) { this.open(was.page, true); this.land(was.page === NAME ? this.tabs[NAME] : undefined); } // where one can see it
    this.foot.say('It never happened.'); this.show(this.aim, 'bored'); this.follow();
  }

  /** The page is filled in by the shelter. */
  private lucky(): void {
    this.keep(); const c = this.cat, l = c.look, o = surprise(seed(), c.id), k = o.look, p = this.page; let look: CatLook = l, next: CatDef | null = null;
    if (p === NAME) next = { ...c, name: any(NAMES, c.name), breed: any(breedsFor(l).slice(0, 8), c.breed), tagline: any(LINES, c.tagline) };
    else if (p === COAT) look = { ...recoat(l, coatOf(k), furOf(k)), coat: k.coat };
    else if (p === FACE) look = { ...l, eyes: k.eyes, nose: k.nose, head: k.head, ears: k.ears, earFold: k.earFold, snout: k.snout };
    else if (p === BODY) look = { ...l, size: k.size, chonk: k.chonk, legs: k.legs, tail: k.tail, tailFluff: k.tailFluff, fluff: k.fluff };
    else if (p === MARK) { const on = [any(MARKS)[0], any(MARKS)[0]].filter((m) => m !== 'googly' || Math.random() < 0.2); look = MARKS.reduce((x, [m]) => (hasMark(x, m) === on.includes(m) ? x : mark(x, m, on.includes(m))), l); }
    else if (p === WEARING) { const id = any(Object.keys(CLOTHES), l.accessory), dye = CLOTHES[id].colours.map(([h]) => (Math.random() < 0.5 ? h : any(CLOTHS)[0])); look = wear(l, id, dye[0], dye[1]); }
    else if (p === VOICE) next = { ...c, voice: o.voice };
    else if (p === TALENTED) next = { ...c, stats: o.stats };
    else { this.ui.deny(null); this.foot.say('The small print does not do surprises.'); return; }
    this.ui.host.sfx('itemRoll'); this.change(next ?? { ...c, look }, `lucky${this.past.length}`, AIMS[p], [ON_PAGE[p], p === VOICE ? 'says' : any(['pleased', 'smug', 'bored', 'startled'] as const)]); if (p === VOICE) this.speak('meow'); if (p === NAME) replay(this.name, 'bump');
  }

  /** It says something, in sound and in writing. */
  private speak(mood: string): void {
    const v = this.cat.voice, said = (SOUNDS[mood] ?? SOUNDS.meow)[v.pitch < 0.88 ? 0 : v.pitch > 1.12 ? 2 : 1]; this.ui.host.voice(v, mood); this.show(this.aim, 'says');
    this.words.textContent = said; this.words.parentElement!.animate([{ opacity: 1, transform: 'scale(.4) rotate(-9deg)', easing: 'cubic-bezier(.2, 1.7, .4, 1)' }, { offset: 0.16, opacity: 1, transform: 'scale(1) rotate(-3deg)' }, { offset: 0.86, opacity: 1, transform: 'scale(1) rotate(-3deg)' }, { opacity: 0, transform: 'scale(.9)' }], 1300);
  }
  /** Strong opinions are also heard, now and then. */
  private mutter(f: Feel): void { const mood = ({ offended: 'angry', startled: 'chirp', smug: 'trill', pleased: 'mrrp' } as Partial<Record<Feel, string>>)[f]; if (!mood || this.hushed > 0) return; this.hushed = 2.6; this.ui.host.voice(this.cat.voice, mood); }

  private tell(name: string, breed: string, line: string): void {
    const now = [name, breed, line], put = [(): void => this.name.replaceChildren(snug(name)), (): void => this.breed.replaceChildren(tape(breed, 6)), (): void => this.line.replaceChildren(motto(line))];
    now.forEach((s, i) => { if (s !== this.told[i]) { if (s) put[i](); else [this.name, this.breed, this.line][i].replaceChildren(); } }); this.told = now;
  }

  // ------------------------------------------------------------------------------------------------- the shelf

  private clear(page: number): void {
    this.keep(); this.page = page; this.groups = []; this.live = []; this.late = []; this.jobs = []; this.lead = this.next = null; this.board = null; this.step = '';
    this.el.classList.toggle('shelf-page', page === SHELF); this.labels();
  }
  /** What the buttons do at the moment, from left to right: OK, X, Y, Start, Back. Nothing: the button is not mentioned, for instance because it writes a letter. */
  private labels(): void {
    const { nav } = this.ui, f = nav.focused, ok = f?.matches('.ad-field') ? (nav.device.kind === 'gamepad' ? 'Letters' : 'Write') : f?.dataset.ok ?? 'Choose';
    const say = this.asking ? ['Choose', '', '', '', 'Back'] : this.page === SHELF ? ['This one', '', 'Surprise me', '', 'Back'] : this.board ? [ok, ...(this.typed ? ['', ''] : ['Rub out', 'Another one']), '', 'Done']
      : this.typed ? ['Done', '', '', '', 'Back'] : this.page === SIGN ? [ok, 'Undo', '', '', 'Back'] : [ok, 'Undo', 'Surprise me', 'Sign', 'Back'];
    this.hints.forEach((h, i) => { h.style.display = say[i] ? '' : 'none'; if (say[i]) rename(h, say[i]); });
  }

  private shelf(): void {
    this.clear(SHELF); this.past = []; let odd = surprise(seed(), DRAFT); const left = waiting;

    const box = (n: number, label: string, cat: () => CatDef, say: () => void, cls = ''): HTMLElement => {
      const face = el('div.face'), draw = (mood: 'neutral' | 'happy'): void => { face.innerHTML = catHead(cat(), { bust: true, close: true, mood }); }; draw('neutral');
      const b = focusable(crate(`.a${cls}`, label, face), {
        ok: () => { this.ui.host.sfx('boxOn'); this.papers(NAME); this.land(); }, sound: null,
        focus: () => { for (const o of boxes) o.classList.toggle('on', o === b); this.cat = cat(); say(); draw('happy'); setTimeout(() => { if (!b.classList.contains('focus')) draw('neutral'); }, 700); this.show('whole', null, { hop: true, soon: USUAL.map((_, i) => fromShelf(i, DRAFT)) }); replay(b, 'bump'); },
      });
      b.style.setProperty('--i', String((n % 4) + (n >> 2))); return b;
    };
    const boxes: HTMLElement[] = USUAL.map((u, i) => box(i, twoLines(u.label), () => fromShelf(i, DRAFT), () => { this.tell(u.label, `Box ${i + 1}`, u.line); this.foot.say('Most cats look like one of these. Start there.'); }));
    const lucky = box(12, 'Surprise\nme', () => odd, () => { this.tell(odd.name, odd.breed, odd.tagline); this.foot.say(any(ON_SURPRISE)); }, '.odd');
    boxes.push(lucky); if (left) boxes.push(box(13, left.name ? `${left.name},\nunfinished` : 'Unfinished', () => left, () => { this.tell(left.name || '???', left.breed, left.tagline); this.foot.say('Half a cat, administratively speaking.'); }));
    const notice = plate(el('div.ad-notice', null, ...['Please take only one.', 'The others will talk.'].map((s) => el('span.pen', { html: pen(s) }))), { seed: 612, cut: 0.35, r: 0.2, ink: 0.2, drop: [0.16, 0.26] });
    this.reroll = () => { odd = surprise(seed(), DRAFT); this.ui.host.sfx('itemRoll'); this.ui.quietly(() => { this.ui.nav.focus(null); this.ui.nav.focus(lucky); }); };
    this.main.replaceChildren(el('div.ad-shelf', { 'data-wrap': 'both' }, ...[0, 4, 8, 12].map((i) => el('div.ad-plank', null, ...boxes.slice(i, i + 4), ...(i < 12 ? [] : left ? [notice] : [crate('.none', 'Not in'), notice])))));
    this.lead = left ? boxes[13] : boxes[Math.floor(Math.random() * 12)];
  }
  private reroll: () => void = () => {};

  // ------------------------------------------------------------------------------------------------ the papers

  private papers(page: number, quiet = false): void {
    const { ui } = this;
    this.tabs = PAGES.map(([name], i) => does(button('tab', { focus: () => { if (this.keys) this.open(i); }, ok: () => { this.open(i); this.land(); }, sound: null }, { seed: 540 + i, cut: 0.14, r: 0.7, ink: 0.26, drop: null }, pic(ICONS[i]), el('span.d', null, name)), 'Fill in'));
    this.tabs.forEach((t, i) => t.style.setProperty('--c', TINTS[i]));
    this.main.replaceChildren(el('nav.tabs', { 'data-wrap': 'x' }, glyph(ui, 'l'), ...this.tabs, glyph(ui, 'r')), plate(el('div.ad-folder.ar', null, plate(el('div.ad-in', null, this.sheet), { seed: 551, cut: 0.35, r: 0.5, ink: 0, drop: [0.1, 0.3] })), { seed: 550, cut: 0.4, r: 1, ink: 0.36 }));
    this.page = SHELF; this.open(page, quiet);
  }

  private open(i: number, quiet = false): void {
    if (i === this.page) return;
    if (!quiet) this.ui.host.sfx('pageTurn');
    this.clear(i); this.tabs.forEach((t, k) => t.classList.toggle('sel', k === i));
    const [title, small, say] = PAGES[i], body = [this.naming, this.coat, this.face, this.body, this.marks, this.wearing, this.voice, this.talents, this.signing][i].call(this);
    if (i !== SIGN) this.next = this.press(`Next: ${PAGES[i + 1][0]}`, () => { this.open(i + 1); this.land(); }, '.go');
    this.sheet.replaceChildren(el('div.ad-top', null, el('h2.d', null, title), el('p', null, small), el('small', null, `Form 9 ${this.was ? 'C' : 'B'}, page ${i + 1} of 9`)), body, el('div.ad-end', null, i === NAME && this.was ? this.press('Find it another home', () => this.goodbye(), '.bye') : el('span'), i === NAME && !this.was ? this.press('That is my cat. Sign.', () => { this.open(SIGN); this.land(); }) : null, this.next));
    this.sheet.parentElement!.animate([{ transform: 'rotate(1.2deg) translateY(1rem)', opacity: 0.5 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.15, .9, .3, 1)' });
    this.lead ??= this.next; this.follow(); this.jobs = this.late.flatMap((f) => f()); this.due = 0; this.foot.say(i === SIGN && leftOver(this.cat.stats) || say); this.show(AIMS[i]);
  }
  /** The focus goes to where a page begins, and the pen to the first line if there is a keyboard to write with. */
  private land(on = this.lead): void { const { nav } = this.ui; this.ui.quietly(() => { nav.focus(null); nav.focus(on); }); const line = on?.querySelector('input'); if (line && nav.device.kind === 'keyboard') this.write(line); }
  /** Whoever has chosen something with a button goes on to the next thing on the page; a hand is wherever it is. */
  private goOn(last: HTMLElement, to?: HTMLElement): void { const { nav } = this.ui; if (nav.pointer) return; const all = [...this.sheet.querySelectorAll<HTMLElement>('[data-f]')]; nav.focus(to ?? all[all.indexOf(last) + 1] ?? this.next); }
  private press(label: string, ok: () => void, cls = ''): HTMLElement { return button(`ad-btn${cls}`, { ok }, { seed: 530 + label.length, cut: 0.2, r: 0.8, ink: 0.26 }, el('span.d', null, label)); }

  // ---- parts

  private choice(n: number, make: (i: number) => HTMLElement, door: () => number, pick: (i: number) => void, look?: (i: number) => void): HTMLElement[] {
    const g: Group = { items: [], door }; g.items = Array.from({ length: n }, (_, i) => does(focusable(make(i), { ok: () => { this.keep(); pick(i); if (!this.ui.nav.pointer) this.ui.host.sfx('uiSelect'); this.goOn(g.items[n - 1]); }, focus: () => { look?.(i); if (this.within === g) pick(i); }, sound: null }), 'This one'));
    this.groups.push(g); return g.items;
  }

  private row(cls: string, o: PlateOptions, ...kids: HTMLElement[]): HTMLElement { return plate(el(`div.opt${cls}`, null, ...kids), { cut: 0.16, r: 0.8, ink: 0.24, drop: [0.16, 0.26], ...o }); }

  /** Five steps with names. */
  private dial(d: Dial, aim: Aim): HTMLElement {
    const { label, at, steps } = DIALS[d], knob = el('i.knob', { html: sign('paw') }), word = el('span.d'), strip = el('div.ad-pips', null, ...at.map((_, i) => el('i', { style: `--n:${i}` })), knob), voice = d === 'pitch' || d === 'formant' || d === 'rasp';
    const now = (): number => stepOf(d, dialValue(this.cat, d)), turned = (i: number): CatDef => turn(this.cat, d, at[i]);
    const set = (i: number): void => { this.ui.host.sfx('uiToggle'); this.change(turned(i), d, aim, ON_DIAL[d][i]); if (voice) this.speak('mrrp'); else this.turnTo(aim, [i + 1, i - 1].filter((k) => at[k] !== undefined).map(turned)); };
    const row = does(focusable(this.row('.ad-dial', { seed: 410 + d.length * 3 }, el('span', null, label), strip, word), {
      ok: () => set((now() + 1) % 5), nudge: (s, again) => { const i = now() + s; if (i >= 0 && i < 5) set(i); else if (!again) { replay(knob, 'bump'); this.ui.host.sfx('uiMove'); } }, sound: null,
      focus: () => this.turnTo(aim, voice ? [] : [now() + 1, now() - 1].filter((k) => at[k] !== undefined).map(turned)),
    }), 'Change');
    const drag = (e: PointerEvent): void => { const r = strip.getBoundingClientRect(), i = Math.min(4, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 5))); if (i !== now()) set(i); };
    strip.addEventListener('pointerdown', (e) => { strip.setPointerCapture(e.pointerId); drag(e); }); strip.addEventListener('pointermove', (e) => { if (strip.hasPointerCapture(e.pointerId)) drag(e); });
    this.live.push(() => { const i = now(); knob.style.setProperty('--n', String(i)); if (word.textContent !== steps[i]) word.textContent = steps[i]; });
    this.lead ??= row; return row;
  }

  /** Little portraits of the cat as it would be. The one it has on follows every change at once, the others when there is a moment. */
  private heads(cls: string, list: readonly { name: string; look: () => CatLook; wild?: boolean }[], of: (l: CatLook) => number, pick: (i: number) => void): HTMLElement {
    const now = (): number => of(this.cat.look), cap = el('div.ad-cap.d'), faces = list.map(() => el('div.face')), draw = (i: number): void => { faces[i].innerHTML = catHead({ ...this.cat, look: list[i].look() }, { bust: true, close: true, mood: i === now() ? 'happy' : 'neutral' }); };
    const cells = this.choice(list.length, (i) => plate(el(`div.ad-head${list[i].wild ? '.wild' : ''}`, { style: `--t:${TINTS[(i * 3 + (i / 7 | 0)) % 5]}` }, faces[i]), { seed: 560 + i, cut: 0.16, r: 0.6, ink: 0.24, tone: 4, drop: [0.16, 0.24] }), () => Math.max(0, now()), pick, (i) => { cap.textContent = list[i].name; });
    let on = -1; this.live.push(() => { const k = now(); if (k !== on && on >= 0) { const o = on; this.jobs.push(() => draw(o)); } on = k; const own = of(this.own); cells.forEach((c, i) => c.classList.toggle('on', i === own)); if (k >= 0) { draw(k); cap.textContent = list[k].name; } });
    this.late.push(() => list.map((_, i) => () => { if (i !== now()) draw(i); })); this.lead ??= cells[Math.max(0, now())];
    return el('div', null, el(`div.ad-heads${cls}`, null, ...cells), el('div.ad-under', null, cap, list.some((h) => h.wild) ? tape('Not found in nature', 14) : null));
  }

  /** What can be painted on the left, the pots on the right. */
  private paints(parts: (l: CatLook) => Part[]): HTMLElement {
    const { nav } = this.ui, left = el('div.ad-parts'), right = el('div.ad-pots'), cap = el('div.ad-cap'), roles: Group = { items: [], door: () => at }, pots: Group = { items: [], door: () => nearest() }; let at = 0, list: Part[] = [], names = '', on: Part['paints'] | null = null, free: string | undefined;
    const exact = (p = list[at]): number => (p.hex === undefined ? p.paints.length : p.paints.findIndex(([h]) => away(h, p.hex!) < 900)); // near enough: one white is as good as another
    const nearest = (): number => { const p = list[at], i = exact(); return i >= 0 ? i : p.paints.reduce((b, [h], k) => (away(h, p.hex!) < away(p.paints[b][0], p.hex!) ? k : b), 0); };
    const choose = (i: number): void => { if (at !== i) this.ui.host.sfx('uiToggle'); at = i; draw(); this.turnTo(list[i].aim); };
    const paint = (i: number): void => {
      const p = list[at], h = p.paints[i]?.[0], wild = p.kind === 'fur' && i >= 14 && exact() < 14; if (i === exact()) return;
      this.ui.host.sfx('uiToggle'); this.change({ ...this.cat, look: i === exact(parts(this.own)[at]) ? this.own : p.put(h) }, `paint${this.page}${at}`, p.aim, [h ? onPaint(p.kind, i) : 'A matching pair.', wild ? 'startled' : null]);
    };
    const draw = (): void => {
      list = parts(this.cat.look); at = Math.min(at, list.length - 1); const p = list[at], now = list.map((q) => q.label).join();
      if (now !== names) { names = now; left.replaceChildren(...roles.items = list.map((q, i) => does(focusable(this.row('.ad-part', { seed: 580 + i, drop: null }, el('i.blob'), el('span', null, q.label)), { ok: () => { choose(i); if (!nav.pointer) nav.focus(pots.items[nearest()]); }, focus: () => { if (!nav.pointer) choose(i); }, nudge: (d) => { if (d < 0) return false; nav.focus(pots.items[nearest()]); return true; }, sound: null }), 'Colours'))); }
      if (on !== p.paints || free !== p.free) {
        on = p.paints; free = p.free;
        right.replaceChildren(...pots.items = [...p.paints.map(([h]) => el('div.pot', { style: `--c:${h}` })), ...(free ? [el('div.pot.free', null, free)] : [])].map((e, i) => does(focusable(e, {
          ok: () => { this.keep(); paint(i); if (!nav.pointer) this.ui.host.sfx('uiSelect'); this.goOn(pots.items[pots.items.length - 1], roles.items[at + 1]); }, focus: () => { cap.textContent = p.paints[i]?.[1] ?? ''; if (this.within === pots) paint(i); }, nudge: (d) => { if (d > 0 || i % 7) return false; nav.focus(roles.items[at]); return true; }, sound: null,
        }), 'This one')));
      }
      const k = exact(), own = this.trying === pots ? exact(parts(this.own)[at]) : k; roles.items.forEach((e, i) => { e.classList.toggle('on', i === at); e.style.setProperty('--c', list[i].hex ?? list[0].hex!); }); pots.items.forEach((e, i) => e.classList.toggle('on', i === own)); cap.textContent = k >= 0 && k < p.paints.length ? p.paints[k][1] : '';
    };
    this.groups.push(roles, pots); this.live.push(draw); draw(); this.lead ??= roles.items[0];
    return el('div.ad-colours', null, left, el('div', null, right, cap));
  }

  /** The latest picture of the cat, held by a paper clip. */
  private photo(): HTMLElement {
    const ph = el('div.ph'), draw = (): void => { ph.innerHTML = catHead(this.cat, { bust: true, close: true }); }; draw(); this.late.push(() => [draw]);
    return plate(el('div.ad-photo', null, ph, pic(CLIP, 'clip')), { seed: 590, cut: 0.14, r: 0.3, ink: 0.24 });
  }
  /** Something filled in by hand. Rewritten whenever it changes. */
  private ink(label: string, text: () => string, wet = true): HTMLElement {
    const line = el('span.pen'); let is = ''; const write = (): void => { const s = text(); if (s === is) return; line.classList.toggle('writing', wet && is !== ''); is = s; line.innerHTML = pen(s); }; write(); this.live.push(write);
    return el('div.ad-ink', null, el('small', null, label), el('span.ln', null, line));
  }

  // ---- 1 name

  private naming(): HTMLElement {
    const [found, reason, before] = history(this.luck), taken = this.ui.save.data.cats.map((c) => c.name);
    const name = this.field('name', 'Answers to', NAME_MAX, () => any(NAMES.filter((x) => !taken.includes(x)), this.cat.name), ON_NAME, 'Moss, Gravy, Nigel');
    return el('div.ad-name', null, name, this.field('breed', 'Breed', BREED_MAX, () => any(breedsFor(this.cat.look), this.cat.breed), ON_BREED), this.photo(), this.field('tagline', 'Known for', LINE_MAX, () => any(LINES, this.cat.tagline), ON_LINE),
      this.ink('Found', () => found, false), this.ink('Reason for adoption', () => reason, false), this.ink('Previous address', () => before, false));
  }

  /** A dotted line to write on. Without a keyboard there are cut-out letters, and for everybody there are suggestions. */
  private field(key: Key, label: string, max: number, other: () => string, says: readonly string[], like = ''): HTMLElement {
    const { nav } = this.ui, box = el<HTMLInputElement>(key === 'tagline' ? 'textarea' : 'input', { rows: 2, spellcheck: false, autocomplete: 'off', autocapitalize: key === 'name' ? 'words' : 'sentences', enterKeyHint: 'done', placeholder: like, 'aria-label': label });
    const read = (): void => { const s = tidy(box.value, max); if (s !== box.value) box.value = s; if (s.trim() !== this.cat[key]) { this.change({ ...this.cat, [key]: s.trim() }, key, 'whole'); if (this.felt !== key) { this.felt = key; this.show('whole', 'reads'); } } };
    box.addEventListener('input', (e) => { if (!(e as InputEvent).isComposing) read(); }); box.addEventListener('compositionend', read); box.addEventListener('blur', () => scrollTo(0, 0)); // phones push the page up for their keyboard
    box.addEventListener('keydown', (e) => { // what is written stays in here, what leads elsewhere goes on to the menu
      nav.idle = 0; const leads = /^(Arrow(Up|Down)|Escape|Tab|Page(Up|Down)|Enter)$/.test(e.key) || (e.key === 'ArrowRight' && box.selectionStart === box.value.length && !e.shiftKey), done = e.key === 'Enter' && nav.device.kind === 'touch';
      if (!leads && nav.pointer) { nav.pointer = null; this.ui.quietly(() => nav.focus(line)); } // the mouse has been let go of
      if (!leads || done || e.isComposing || e.keyCode === 229) e.stopPropagation(); if (done) { e.preventDefault(); box.blur(); }
    });
    this.live.push(() => { if (tidy(box.value, max).trim() !== this.cat[key]) box.value = this.cat[key]; });
    const line = focusable(this.row(`.ad-field.${key}`, { seed: 420 + max }, el('small', null, label), box), {
      ok: (from) => { if (from.kind === 'gamepad') this.cutOut(key, label, max, other); else if (from.kind === 'keyboard' && document.activeElement === box) nav.focus(this.next); else if (document.activeElement !== box) this.write(box); }, sound: null,
      focus: () => { this.turnTo('whole'); if (!nav.pointer && nav.device.kind === 'keyboard' && document.activeElement !== box) this.write(box); },
    });
    const small = (html: string, title: string, ok: () => void): HTMLElement => does(focusable(plate(el('div.ad-mini', { title, html }), { seed: 425 + title.length, cut: 0.1, r: 0.6, ink: 0.22, drop: [0.1, 0.18] }), { ok, sound: null }), title);
    if (key === 'name') this.lead = line;
    return el(`div.ad-row.${key}`, null, line, small('<b>Aa</b>', 'Letters', () => this.cutOut(key, label, max, other)), small(sign('cycle'), 'Another one', () => { this.ui.host.sfx('uiToggle'); this.change({ ...this.cat, [key]: other() }, `${key}${this.past.length}`, 'whole', [any(says), 'reads']); replay([this.name, this.breed, this.line][['name', 'breed', 'tagline'].indexOf(key)], 'bump'); }));
  }
  private felt = '';
  private write(box: HTMLInputElement): void { box.focus({ preventScroll: true }); box.setSelectionRange(box.value.length, box.value.length); }

  /** Letter by letter, cut out of the evening paper. */
  private cutOut(key: Key, label: string, max: number, other: () => string): void {
    const { ui } = this, SETS = ["ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'.&", '\u00c0\u00c1\u00c2\u00c3\u00c4\u00c5\u00c6\u00c7\u00c8\u00c9\u00ca\u00cb\u00cc\u00cd\u00ce\u00cf\u00d0\u00d1\u00d2\u00d3\u00d4\u00d5\u00d6\u00d8\u0152\u0160\u00d9\u00da\u00db\u00dc\u00dd\u017d\u00de\u00df!?,+()'].map((s) => [...s]); let raw: string = this.cat[key], set = 0, shift: boolean | null = null;
    this.clear(this.page); ui.host.sfx('pageTurn');
    const text = el(`div.ad-word.${key}`, { tabIndex: -1 }), grid = el('div.ad-letters', { 'data-wrap': 'both' }), big = (): boolean => shift ?? (raw === '' || (key === 'name' ? /[\s\-&.]$/ : /[.?!]\s$/).test(raw));
    const draw = (): void => { text.replaceChildren(raw, el('i')); text.focus({ preventScroll: true }); const up = big(); keys.forEach((k, i) => { const c = SETS[set][i]; k.lastChild!.nodeValue = up || c === '\u00df' ? c : c.toLowerCase(); }); };
    const put = (s: string): void => { if (letters(s).length > max) { ui.deny(text); this.foot.say(`${max} letters. It is a small form.`); return; } raw = tidy(s, max); shift = null; ui.host.sfx('knockPaper'); this.change({ ...this.cat, [key]: raw.trim() }, key, 'whole'); draw(); };
    const rub = (): void => { if (raw) { raw = letters(raw).slice(0, -1).join(''); shift = null; ui.host.sfx('uiBack'); this.change({ ...this.cat, [key]: raw.trim() }, key, 'whole'); draw(); } else ui.deny(text); };
    const done = (): void => { const p = this.page; this.page = SHELF; this.open(p); this.land(); }, swap = (): void => { set = 1 - set; ui.host.sfx('uiToggle'); draw(); };
    let byHand = false; text.addEventListener('keydown', (e) => { // there may be a real keyboard after all
      if ([...e.key].length === 1 && !e.ctrlKey && !e.metaKey) put(raw + e.key); else if (e.key === 'Backspace') rub(); else if (e.key === 'Enter' && byHand) done(); else { byHand = false; return; }
      byHand = true; ui.nav.pointer = null; e.stopPropagation(); e.preventDefault();
    });
    const keys = SETS[0].map((_, i) => focusable(plate(el('div.ad-key', { style: `--fill:${['#fffdf5', '#ffe48a', '#ffb0cb', '#9adcf8', '#d9f2c4', '#2a1f3d', '#fffdf5'][(i * 5 + (i >> 3)) % 7]};--r:${((i * 37) % 9) - 4}deg` }, ' '), { seed: 600 + i, cut: 0.18, r: 0.2, ink: 0.16, drop: [0.08, 0.16] }), { ok: () => { const c = keys[i].lastChild!.nodeValue!; put(raw + c); }, sound: null })); keys.forEach((k) => does(k, 'This letter')); keys.forEach((k, i) => k.classList.add(['', 'thin', 'serif'][(i * 7 + 2) % 3] || 'fat'));
    const wide = (name: string, ok: () => void): HTMLElement => button('ad-btn', { ok, sound: null }, { seed: 650 + name.length, cut: 0.16, r: 0.6, ink: 0.24 }, el('span.d', null, name));
    grid.append(...keys); this.sheet.replaceChildren(el('div.ad-top', null, el('h2.d', null, label), el('p', null, 'Cut out of the evening paper. Nobody will notice.')), text, grid, el('div.ad-end', null, wide('Big, small', () => { shift = !big(); ui.host.sfx('uiToggle'); draw(); }), wide('\u00c9 \u00d1 \u00d8', swap), wide('Space', () => put(raw + ' ')), wide('Rub out', rub), wide('Done', done)));
    this.board = (e) => { if (e.key === 'back' || e.key === 'start') done(); else if (e.key === 'x') rub(); else if (e.key === 'y') { raw = other(); put(raw); } else if (e.key === 'l' || e.key === 'r') swap(); else return false; return true; };
    this.labels(); this.live = [draw]; draw(); this.lead = keys[0]; this.foot.say('One letter at a time, as in the old days.'); ui.quietly(() => ui.nav.focus(keys[0]));
  }

  // ---- 2 to 8: what it is like

  private coat(): HTMLElement {
    const list = COAT_IDS.map((id) => ({ name: coatKind(id).name, wild: coatKind(id).wild, look: () => (coatOf(this.own) === id ? this.own : recoat(this.own, id)) }));
    const pick = (i: number): void => { const id = COAT_IDS[i]; if (id === coatOf(this.cat.look)) return; this.ui.host.sfx('uiToggle'); this.change({ ...this.cat, look: list[i].look() }, 'coat', 'coat', ON_COAT[id]); };
    const aims: Record<string, Aim> = { base: 'coat', second: 'coat', third: 'coat', belly: 'belly', socks: 'paws' };
    return el('div.ad-coat', null, this.heads('.seven', list, (l) => COAT_IDS.indexOf(coatOf(l)), pick),
      this.paints((l) => coatKind(coatOf(l)).roles.map(([role, label]) => ({ label, kind: 'fur', paints: FURS, hex: l.coat[role], put: (h) => dyePart(this.own, role, h!), aim: aims[role] }))));
  }

  private face(): HTMLElement {
    const eyes = (e: Partial<CatLook['eyes']>): CatLook => { const next = { ...this.own.eyes, ...e }; if (!next.right) delete next.right; return { ...this.own, eyes: next }; };
    return el('div.ad-rows.ad-looks', null, this.paints((look) => [
      { label: 'Eyes', kind: 'eyes', paints: IRISES, hex: look.eyes.left, put: (h) => eyes({ left: h }), aim: 'face' }, { label: 'Other eye', kind: 'eyes', paints: IRISES, hex: look.eyes.right, put: (h) => eyes({ right: h }), aim: 'face', free: 'Same as the first' },
      { label: 'Nose', kind: 'nose', paints: NOSES, hex: look.nose, put: (h) => ({ ...this.own, nose: h! }), aim: 'face' }]),
      ...(['temper', 'head', 'ears', 'earFold', 'snout'] as const).map((d) => this.dial(d, 'face')));
  }

  private body(): HTMLElement {
    const aims: Partial<Record<Dial, Aim>> = { legs: 'side', tail: 'tail', tailFluff: 'tail', fluff: 'coat' };
    return el('div.ad-rows', null, ...(['size', 'chonk', 'legs', 'fluff', 'tail', 'tailFluff'] as const).map((d) => this.dial(d, aims[d] ?? 'whole')),
      plate(el('div.ad-vet', null, ...measure(this.cat).map(([what], i) => this.ink(what, () => measure(this.cat)[i][1]))), { seed: 592, cut: 0.3, r: 0.3, ink: 0, torn: ['b'], drop: [0.12, 0.24] }));
  }

  private marks(): HTMLElement {
    const { look } = this.cat, odd = (m: string): boolean => (m === 'sock' || m === 'tip') && luma(patchOf(look, m)) < 0.8; // on a white cat it is the other way round
    const cards = MARKS.map(([m, label], i) => {
      const face = el('div.face'), draw = (): void => { face.innerHTML = closeUp(this.cat, m); }, aim: Aim = m === 'kink' || m === 'tip' ? 'tail' : m === 'sock' ? 'paws' : m === 'locket' ? 'chest' : 'face';
      const card = focusable(plate(el('div.ad-mark', { style: `--t:${TINTS[i % 5]}` }, face, el('span', null, odd(m) ? label.replace(/^A white|^One white/, (s) => (s[0] === 'A' ? 'An odd' : 'One odd')) : label), el('span.box', null, pic(sign('tick')))), { seed: 600 + i, cut: 0.2, r: 0.8, ink: 0.24, drop: [0.16, 0.26] }), {
        ok: () => { const on = !hasMark(this.cat.look, m); this.ui.host.sfx('uiToggle'); this.change({ ...this.cat, look: mark(this.cat.look, m, on) }, m, aim, on ? ON_MARK[m] : [OFF_MARK, 'bored']); }, sound: null, focus: () => this.turnTo(aim),
      });
      this.live.push(() => { const on = hasMark(this.cat.look, m); card.classList.toggle('on', on); does(card, on ? 'Untick' : 'Tick'); }); this.late.push(() => [draw]); this.lead ??= card; return card;
    });
    return el('div.ad-marks', { 'data-wrap': 'both' }, ...cards);
  }

  private wearing(): HTMLElement {
    const ids = [null, ...Object.keys(CLOTHES)], of = (l: CatLook): number => ids.indexOf(l.accessory ?? null), high = /goggles|headband|propeller|monocle|eyepatch|toast|ring/;
    const aim = (id: string | null): Aim => (id === 'sweater' ? 'coat' : id && high.test(id) ? 'face' : 'chest'), list = ids.map((id) => ({ name: id ? CLOTHES[id].name : 'Nothing at all', look: () => (id === (this.own.accessory ?? null) ? this.own : wear(this.own, id)) }));
    const pick = (i: number): void => { if (i === of(this.cat.look)) return; const id = ids[i]; this.ui.host.sfx('knockSoft'); this.change({ ...this.cat, look: list[i].look() }, 'wear', aim(id), ON_CLOTHES[id ?? 'none']); };
    const box = el('div.ad-dye'), wardrobe = this.heads('.nine', list, of, pick), label = plate(el('div.ad-vet', null, ...['Condition', 'Belongs to'].map((what, i) => this.ink(what, () => LABEL[this.cat.look.accessory ?? 'none'][i]))), { seed: 591, cut: 0.3, r: 0.3, ink: 0, torn: ['b'], drop: [0.12, 0.24] }); let had: string | null = null; const kept = this.live.length, groups = this.groups.length;
    this.live.push(() => { // as many colours as it has parts
      const id = this.cat.look.accessory ?? ''; if (id === had) return; had = id; this.live.length = kept + 1; this.groups.length = groups; // the old pots go
      box.replaceChildren(id ? this.paints((l) => CLOTHES[l.accessory ?? id].colours.map(([, label], k) => ({ label, kind: 'cloth', paints: CLOTHS, hex: k ? l.accessoryColor2 : l.accessoryColor, put: (h) => ({ ...this.own, [k ? 'accessoryColor2' : 'accessoryColor']: h }), aim: aim(l.accessory ?? null) }))) : el('p.ad-bare', null, 'No colours to choose. A cat is enough.'));
    });
    queueMicrotask(() => { if (this.page === WEARING) this.turnTo(this.aim, list.map((x) => ({ ...this.cat, look: x.look() }))); });
    return el('div.ad-coat', null, wardrobe, box, label);
  }

  private voice(): HTMLElement {
    const ink = el('div.trace'), wave = plate(el('div.ad-wave', null, ink), { seed: 594, cut: 0.2, r: 0.4, ink: 0.24, drop: null }); this.live.push(() => { ink.innerHTML = trace(this.cat.voice); });
    const dials = (['pitch', 'formant', 'rasp'] as const).map((d) => this.dial(d, 'face'));
    return el('div.ad-rows.ad-voice', null, ...dials, wave, el('p.ad-sub', null, 'When is it heard?'),
      el('div.ad-board', { 'data-wrap': 'x' }, ...BOARD.map(([when, mood], i) => does(button('ad-btn', { ok: () => { this.speak(mood); replay(wave, 'bump'); this.foot.say(`${when}: ${this.words.textContent}`); }, sound: null }, { seed: 595 + i, cut: 0.2, r: 0.8, ink: 0.26 }, el('span.d', null, when)), 'Listen'))));
  }

  private talents(): HTMLElement {
    const left = el('b.d'), note = el('span.pen'), pool = el('div.ad-pool', null, pic(sign('pawInk')), left, el('span', null, 'paw prints left'));
    const rows = TALENTS.map((k, n) => {
      const [label, color, more, less] = ON_TALENT[k], meter = pic('', 'paws'), value = el('b.d');
      const put = (v: number): void => { // that many, or as many as there are
        const s = this.cat.stats, was = s[k], to = Math.min(v, was + TALENT - spent(s)), up = v > was, no = v > 5 ? TOO_MUCH : v < 1 ? TOO_LITTLE : up && to <= was ? NONE_LEFT : ''; if (no) { this.ui.deny(no === NONE_LEFT ? pool : meter); this.foot.say(no); return; }
        this.ui.host.sfx('uiToggle'); this.change({ ...this.cat, stats: { ...s, [k]: to } }, k, up ? (k === 'weight' ? 'loaf' : 'pounce') : 'loaf', [up ? more : less, up ? null : 'bored']);
      }, step = (d: -1 | 1): void => put(this.cat.stats[k] + d / 2);
      meter.addEventListener('pointerdown', (e) => { const r = meter.getBoundingClientRect(), n = Math.min(5, Math.max(1, Math.ceil(((e.clientX - r.left) / r.width) * 5))), is = this.cat.stats[k]; if (n !== is) put(n); else if (n > 1) put(n - 0.5); }); // the fourth paw means four, and once more half a paw less
      const row = does(focusable(this.row('.ad-talent', { seed: 430 + n }, el('span', null, label), el('i', { 'data-d': '-1', html: sign('left') }), meter, el('i', { 'data-d': '1', html: sign('right') }), value), { ok: () => step(1), nudge: (d) => step(d), sound: null }), 'More');
      this.knobs.set(row, step); this.live.push(() => { meter.innerHTML = pawMeter(this.cat.stats[k], color); value.textContent = halves(this.cat.stats[k]); }); this.lead ??= row; return row;
    });
    let said = ''; this.live.push(() => { const free = TALENT - spent(this.cat.stats), v = verdict(this.cat.stats); left.textContent = halves(free); pool.classList.toggle('some', free > 0); if (v !== said) { note.classList.toggle('writing', said !== ''); said = v; note.innerHTML = pen(v); } });
    return el('div.ad-rows', null, pool, ...rows, plate(el('div.ad-vet', null, el('small', null, 'The shelter\u2019s assessment'), note), { seed: 593, cut: 0.3, r: 0.3, ink: 0, torn: ['b'], drop: [0.12, 0.24] }));
  }

  // ---- 9 the dotted line

  private signing(): HTMLElement {
    const spot = does(focusable(el('div.ad-spot', null, el('span.pulse', null, 'one paw here'), el('span.print')), { ok: () => this.sign(), sound: null }), 'Paw print');
    this.lead = spot; const who = el('b.d'); this.live.push(() => { who.textContent = this.cat.name || '...'; });
    return el('div.ad-deed', null, this.photo(), el('p', null, 'I, ', who, this.was ? ', have read the changes, sat on them, and agree to stay under the following conditions:' : ', hereby move in, on the following conditions:'), el('ol', null, ...clauses(this.luck).map((s) => el('li', null, s))),
      el('div.ad-lines', null, el('div', null, spot, el('small', null, 'The cat')), el('div', null, el('span.pen', { html: pen('was not asked') }), el('small', null, 'The human'))), el('div.ad-arm'), el('div.ad-stamp.d', null, this.was ? 'Amended' : 'Adopted'));
  }

  private sign(): void {
    const { ui } = this; if (this.signed >= 0) return;
    if (!this.cat.name) { this.open(NAME); this.land(); if (this.lead) ui.deny(this.lead); this.foot.say('The form needs a name. The cat does not.'); return; }
    this.cat = { ...this.cat, stats: fair(this.cat.stats) }; this.id = ui.save.keepCat({ ...this.cat, id: this.was?.id ?? '' }); waiting = null; // from here on nothing can go wrong any more
    this.signed = 0; this.cue = 0; this.el.classList.add('signed'); ui.nav.focus(null); this.sheet.querySelector('.ad-arm')!.innerHTML = `<i style="--c:${this.cat.look.coat.base}"></i>${arm(this.cat.look)}`; ui.host.sfx('whoosh'); this.foot.say('Hold still.');
  }
  /** Arm, print, stamp, and out. */
  private ceremony(dt: number): void {
    const { ui } = this, t = this.signed += dt, at = [0.42, 0.95, 2.9][this.cue]; if (t < at) return; this.cue++;
    if (at < 0.5) { ui.host.sfx('knockPaper'); ui.host.sfx('landHeavy'); this.sheet.querySelector('.print')!.innerHTML = sign('paw'); this.sheet.parentElement!.animate([{ transform: 'translateY(.7rem) rotate(.5deg)' }, { transform: 'translateY(-.2rem) rotate(-.2deg)' }, { transform: 'none' }], 210); }
    else if (at < 1) { ui.host.sfx('gong'); this.el.classList.add('stamped'); this.show('dance', 'pleased'); ui.host.voice(this.cat.voice, 'happy'); this.foot.say(this.was ? 'Filed. Nobody will ever read it.' : 'That is that. You live with a cat now.'); }
    else this.leave();
  }
  private leave(): void {
    const { ui } = this; this.signed = -1; ui.save.last.cats[0] = this.id; ui.save.touch(); ui.back(); ui.hush(300);
    ui.toast(this.was ? `${this.cat.name} has been brought up to date.` : `${this.cat.name} lives here now. So do you.`, 'paw');
  }

  private goodbye(): void {
    const { name, id } = this.was!, { ui } = this; this.show('whole', 'sad'); this.foot.say('It can hear you.');
    this.ask('You cannot give back a cat.', `You can ask it to live somewhere else. ${name} would pack nothing and look back once. What it has won stays here.`, ['It stays', () => { this.show('whole', 'pleased'); this.foot.say(`${name} knew, and slept the whole time.`); }], ['Ask it', () => { ui.save.rehome(id); this.parting = 3.1; this.el.classList.add('signed'); ui.nav.focus(null); this.show('tail', 'bored'); this.foot.say(`${name} is packing. Nothing, as agreed.`); }]);
  }
  private depart(): void { const { ui } = this; this.parting = 0; ui.back(); ui.hush(300); ui.toast(`${this.was!.name} has moved in next door. It visits.`, 'door'); }
  /** A question on a slip of paper. The first answer is the one that changes nothing. */
  private ask(title: string, text: string, ...ways: [string, () => void][]): void {
    const { nav } = this.ui, had = nav.focused, close = (then: () => void): void => { veil.remove(); this.asking = null; this.labels(); nav.scope = this.el; this.ui.quietly(() => nav.focus(had)); then(); };
    const b = ways.map(([label, then]) => this.press(label, () => close(then))), veil = el('div.ad-veil', null, plate(el('div.ad-ask.a', null, el('h2.d', null, title), el('p', null, text), el('div.ad-end', { 'data-wrap': 'x' }, ...b)), { seed: 598, cut: 0.4, r: 1, ink: 0.36 }));
    this.el.append(veil); this.asking = () => close(ways[0][1]); this.labels(); nav.scope = veil; this.ui.quietly(() => nav.focus(b[0])); this.ui.host.sfx('pageTurn');
  }

  // --------------------------------------------------------------------------------------------- hands and time

  event(e: NavEvent): boolean {
    const { nav, host } = this.ui, { key } = e;
    if (this.signed >= 0) { if ((key === 'ok' || key === 'start') && this.signed > 1.3) this.leave(); return true; }
    if (this.parting > 0) { if (key === 'ok' || key === 'back' || key === 'start') this.depart(); return true; }
    if (this.asking) { if (key === 'back') { host.sfx('uiBack'); this.asking(); } return key !== 'ok' && !DIRS.includes(key); }
    if (DIRS.includes(key)) {
      const f = nav.focused!, all = [...this.groups, { items: this.tabs, door: () => this.page }], here = all.find((g) => g.items.includes(f)), shut = all.flatMap((g) => (g === here ? [] : g.items.filter((_, i) => i !== g.door()))); if (here !== this.trying) this.keep(); for (const s of shut) s.dataset.off = '';
      this.keys = true; this.within = here ?? null; try { nav.handle(e); } finally { this.keys = false; this.within = null; for (const s of shut) delete s.dataset.off; }
      if (this.trying && !this.trying.items.includes(nav.focused!)) { this.putBack(); if (!nav.focused?.isConnected) { const [first] = this.groups; nav.focus(null); this.goOn(first.items[first.items.length - 1]); } } // the pots of what it had on have gone with it
      return true;
    }
    if (this.board?.(e)) return true;
    if (key === 'back') this.putBack(); else if (key !== 'ok' && key !== 'x') this.keep();
    if (key === 'ok') {
      if (this.page === SHELF) return !!e.fresh && e.from.kind === 'touch'; // first tap: have a look
      if (e.target?.closest('.ad-pips, .paws')) return true; // has followed the finger already
      const arrow = e.target?.closest<HTMLElement>('[data-d]'), row = arrow?.closest('[data-f]'); if (arrow && row) { this.knobs.get(row)?.(arrow.dataset.d === '1' ? 1 : -1); return true; } return false;
    }
    if (this.page === SHELF) { if (key === 'y') this.reroll(); return key === 'y' || key === 'x'; }
    if (key === 'l' || key === 'r') { const i = (this.page + (key === 'r' ? 1 : 8)) % 9; this.open(i); this.land(i === NAME ? this.tabs[i] : undefined); } // where letters are written, Q and E are letters
    else if (key === 'x') this.undo(); else if (key === 'y') this.lucky(); else if (key === 'start') { if (this.page === SIGN) this.sign(); else { this.open(SIGN); this.land(); } }
    else if (key === 'back') {
      host.sfx('uiBack'); if (!this.was) { waiting = this.cat; this.shelf(); this.land(); }
      else if (this.past.length) { this.foot.say('Half a change is no change at all.'); this.ask('Not signed yet.', `Without a paw print ${this.was.name} stays the way it was.`, ['Keep writing', () => {}], ['Leave it as it was', () => this.ui.back()]); }
      else this.ui.back();
    }
    return true;
  }

  update(dt: number): void {
    if (this.hushed > 0) this.hushed -= dt; if (this.signed >= 0) { this.ceremony(dt); return; }
    if (this.parting > 0) { // it is not in the house any more, but it turns round in the door
      const due = this.parting > 1.9; this.parting -= dt; if (due && this.parting <= 1.9) { this.show('side', 'sad'); this.ui.host.voice(this.cat.voice, 'sad'); this.foot.say('And it looks back. Once.'); } if (this.parting <= 0) this.depart(); return;
    }
    if (this.soon && (this.soon.in -= dt) <= 0) this.show(this.soon.aim, null, { soon: this.soon.who });
    if (this.due > 0 && (this.due -= dt) <= 0) this.jobs = this.late.flatMap((f) => f());
    for (let n = 3; n && this.jobs.length; n--) this.jobs.shift()!();
    const d = document.activeElement, { nav } = this.ui, line = d instanceof HTMLElement && d.matches('input, textarea'); if (line && !nav.pointer && !nav.focused?.contains(d)) d.blur(); // the pen follows the focus, but a nudged mouse does not take it away
    const typed = (line || !!this.board) && nav.device.kind === 'keyboard' && !nav.pointer, f = nav.focused; this.el.classList.toggle('inked', line && nav.device.kind === 'keyboard'); if (typed !== this.typed || f !== this.seen) { this.typed = typed; this.seen = f; this.labels(); }
  }
}

/** What to look at for each mark: a window in the portrait. */
const WINDOW: Partial<Record<Mark, string>> = { locket: '50 112 100 100', tornear: '12 4 100 100', scar: '76 50 100 100', lashes: '82 62 88 88', liner: '82 62 88 88', smile: '42 62 116 116', cowlick: '50 14 100 100', lynx: '92 -12 100 100', googly: '46 56 108 108' };
/** A mark in the fur or on the face, as it would look on this very cat. */
function closeUp(cat: CatDef, m: Mark): string {
  const look = hasMark(cat.look, m) ? cat.look : mark(cat.look, m, true), { coat } = look, c = coat.base, rim = luma(c) < 0.28 ? `stroke="${mix(c, '#a79be0', 0.45)}" stroke-width="4" fill="none" stroke-linecap="round"` : '';
  if (m === 'kink' || m === 'tip') {
    const d = m === 'kink' ? 'M14 108Q50 96 46 66L70 48 38 30Q36 14 52 -8' : 'M10 104Q62 100 58 62T74 18', w = m === 'kink' ? 19 : 24, line = (s: string, n: number, x = d): string => `<path d="${x}" fill="none" stroke="${s}" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<svg viewBox="0 0 100 100">${line(INK, w + 12)}${line(c, w)}${m === 'tip' ? line(patchOf(look, m), w, 'M60 42Q63 30 74 18') + `<path d="M48 45L55 38 59 44 65 37 71 42" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>` : ''}${rim ? `<path d="${d}" transform="translate(-5 -2)" ${rim}${m === 'tip' ? ' stroke-dasharray="78 200"' : ''}/>` : ''}</svg>`;
  }
  if (m === 'sock') {
    const leg = 'M36 -10C37 22 36 44 29 60Q18 88 38 91H68Q87 88 77 62C69 44 68 22 69 -10Z', p = patchOf(look, m), dark = luma(p) < 0.4 ? mix(p, '#ffffff', 0.35) : INK;
    return `<svg viewBox="0 0 100 100"><clipPath id="ad-leg"><path d="${leg}"/></clipPath><g clip-path="url(#ad-leg)"><path d="${leg}" fill="${c}"/><path d="M0 50L30 44 36 51 43 43 50 50 57 42 63 50 70 43 100 50V100H0Z" fill="${p}"/>${rim ? `<path d="M42 -6V34" ${rim}/>` : ''}</g><path d="${leg}" fill="none" stroke="${INK}" stroke-width="7"/><path d="M46 74V88M61 74V88" stroke="${dark}" stroke-width="5" stroke-linecap="round"/></svg>`;
  }
  const { accessory: _, ...bare } = look; return catHead({ ...cat, look: m === 'locket' ? bare : look }, { bust: m === 'locket' }).replace(/viewBox="[^"]*"/, `viewBox="${WINDOW[m]}" preserveAspectRatio="xMidYMid slice"`);
}

/** What the pen of the recorder drew: closer together the higher it is, rougher the more gravel there is. */
function trace(v: CatVoice): string {
  let d = 'M0 30'; for (let x = 0; x <= 400; x += 2) { const t = x / 400, loud = Math.sin(Math.PI * Math.min(1, t * 1.08)) ** 1.4 * (0.75 + 0.25 * Math.sin(t * 9)), rough = Math.sin(x * 2.7) * Math.sin(x * 0.91) * v.rasp; d += `L${x} ${(30 + loud * 25 * (Math.sin(x * 0.085 * v.pitch ** 1.5) * (1 - v.rasp * 0.4) + rough * 0.8) / (0.6 + v.formant * 0.4)).toFixed(1)}`; }
  return `<svg viewBox="0 0 400 60" preserveAspectRatio="none"><path d="M0 30H400M50 0V60M100 0V60M150 0V60M200 0V60M250 0V60M300 0V60M350 0V60" stroke="#9adcf8" stroke-width="1"/><path d="${d}" fill="none" stroke="#e2354a" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`;
}
