// The front of house: owns the page over the game canvas, the stack of menu screens, the HUDs and everything that pops up.
//
// The game talks to this class only. In short:
//   const ui = new UI(div, host);  await ui.ready;  ui.show('title');   each frame: ui.update(dt)
//   host.start(req) -> ui.transition(() => { build; ui.show('loading', ...) }) ... ui.show('none'); const huds = ui.hud(n, ...)
//   each frame: huds[i].update(state, dt); per event: huds[i].event(e, mine); at the end: ui.show('results', data)
import bagel from '@fontsource/bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2';
import nunito700 from '@fontsource/nunito/files/nunito-latin-700-normal.woff2';
import nunito900 from '@fontsource/nunito/files/nunito-latin-900-normal.woff2';
import type { SfxName } from '../audio/sfx.ts';
import { ROSTER } from '../cats/roster.ts';
import type { SaveStore } from '../core/save.ts';
import { activeKeys, type CupOutcome, type KeyMap, type RecordNews } from '../core/save.ts';
import type { CatDef, CatVoice, CC, CupId, Hex, RaceMode, RacerResult, TrackInfo } from '../core/types.ts';
import { UNLOCK_TEXT } from './copy.ts';
import { el, pic, replay } from './dom.ts';
import { learnKeyboard, type GlyphDevice } from './glyphs.ts';
import { HudView, viewports, type RaceView, type Viewport } from './hud.ts';
import { armchair, CUP_LOOK, INK, sign, type SignName } from './icons.ts';
import { Iris } from './iris.ts';
import { hint, redrawGlyphs, tape, type Screen } from './kit.ts';
import { Nav, type NavEvent, type Source } from './nav.ts';
import { halftone, plate, svgUrl } from './plate.ts';
import { catHead } from './portrait.ts';
import { warmPictures } from './posters.ts';
import { TouchPad } from './touch.ts';
import css from './ui.css?inline';
import { Loading, MainMenu, Pause, Title, type LoadingData, type PauseData } from './menus.ts';
import { Counting } from './options.ts';
import { CatSelect } from './catselect.ts';
import { TrackSelect } from './trackselect.ts';
import { Podium, Results, Standings, type PodiumData, type ResultsData, type StandingsData } from './after.ts';
import { Scrapbook } from './scrapbook.ts';
import { SlipEnd, type SlipData } from './slip.ts';
import type { CameraBag } from './photo.ts';
import type { Projector } from './watching.ts';

export type { LoadingData, PauseData, PodiumData, ResultsData, StandingsData, RaceView, Viewport };
export { viewports, HudView };

export type InputDevice = { kind: 'keyboard'; layout: 0 | 1 } | { kind: 'gamepad'; index: number } | { kind: 'touch' };
export interface Player { cat: string; device: InputDevice }

export interface SessionRequest {
  mode: RaceMode; cup?: CupId; /** The cup's Backsides. */ back?: boolean; trackId?: string; cc: CC; laps: number; mirror: boolean; items: 'normal' | 'none' | 'frantic';
  /** Musical boxes instead of laps. */
  boxes?: boolean;
  players: Player[]; // 1-4 local players
}

export type Backdrop =
  | { kind: 'title' }
  | { kind: 'cat'; cat: string; slot?: number; of?: number; picked?: boolean; fit?: Fit }
  | { kind: 'track'; track: string }
  | { kind: 'podium'; cats: string[] }
  | { kind: 'none' };

/** A cat whose papers are still being filled in (adopt.ts): what to show of it, what it thinks of the last change, whether it is somebody else altogether, and who may be wanted next. */
export interface Fit { def: CatDef; aim: Aim; feel?: Feel; hop?: boolean; soon?: readonly CatDef[] }
export type Aim = 'whole' | 'coat' | 'side' | 'face' | 'chest' | 'belly' | 'paws' | 'tail' | 'loaf' | 'pounce' | 'dance';
export type Feel = 'pleased' | 'offended' | 'bored' | 'smug' | 'startled' | 'sad' | 'reads' | 'says';

export interface UiHost {
  tracks: TrackInfo[]; // playable tracks only, Kitten School may be among them
  save: SaveStore;
  start(req: SessionRequest): void;
  pause(on: boolean): void;
  restart(): void;
  quit(): void;
  next(): void;
  backdrop(b: Backdrop): void;
  sfx(name: SfxName): void;
  music(id: string): void;
  voice(cat: string | CatVoice, mood: string): void;
  applySettings(): void;
  canQuitApp: boolean;
  quitApp(): void;
  /** Optional: pictures of the finished tracks, used instead of the drawn posters. */
  thumbs?: Record<string, string>;
  /** Optional: gold, silver and bronze times for time trials. */
  medalTimes?(trackId: string, cc: CC): [number, number, number] | null;
  /** Optional: the browser allows sound now. */
  unlockAudio?(): void;
  /** Optional: shows the last race again behind the results. */
  projector?: Projector;
  /** Optional: puts somebody (an index into `players`, -1 = whoever comes first) back on the road. */
  carry?(who: number): void;
  /** Optional: a camera to walk about with while the world stands still. */
  camera?: CameraBag;
  /** Optional: the last scene once more, for those who have been there. */
  encore?(): void;
  /** Optional: puts somebody who has come out of a box back into it. Not for long. */
  unbox?(first?: boolean): void;
}

export interface ScreenData {
  title: undefined; main: undefined; none: undefined;
  loading: LoadingData; pause: PauseData; results: ResultsData; standings: StandingsData; podium: PodiumData; slip: SlipData;
}
export type ScreenName = keyof ScreenData;
export type { CupOutcome, RecordNews, RacerResult };

/** What the menus are being used for. "split" is a versus race or a cup with two to four players. */
export type Flow = 'gp' | 'versus' | 'timetrial' | 'chores' | 'split';

const PAWS = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 140 140'><defs><g id='p'><path d='M0-3C9-3 17 7 17 15C17 22 11 24 6 22C2 20-2 20-6 22C-11 24-17 22-17 15C-17 7-9-3 0-3Z'/><ellipse cx='-19' cy='-3' rx='5.500' ry='7.500'/><ellipse cx='-7.500' cy='-14' rx='6' ry='8.500'/><ellipse cx='7.500' cy='-14' rx='6' ry='8.500'/><ellipse cx='19' cy='-3' rx='5.500' ry='7.500'/></g></defs><use href='#p' transform='translate(35 38) rotate(-24)'/><use href='#p' transform='translate(105 104) rotate(18)'/></svg>`;
const CURSOR = `<svg xmlns='http://www.w3.org/2000/svg' width='44' height='44' viewBox='0 0 44 44'><g stroke-linejoin='round' stroke-linecap='round'><path d='M9 4C13 2 17 5 17 9L18 13C20 10 25 11 26 15C29 13 33 15 33 19C37 19 39 23 38 28C37 37 31 41 24 40C17 40 14 36 11 30L5 21C3 17 7 14 10 16L6 9C5 7 6 5 9 4Z' fill='#fff6e4' stroke='#2a1f3d' stroke-width='3.400'/><path d='M22 26C25 24 30 26 30 30C30 34 26 35 23 34C19 33 19 28 22 26Z' fill='#ff8fa3'/><circle cx='16' cy='23' r='2.200' fill='#ff8fa3'/><circle cx='22' cy='19' r='2.200' fill='#ff8fa3'/><circle cx='29' cy='21' r='2.200' fill='#ff8fa3'/><path d='M8 6L10 9' stroke='#ff8fa3' stroke-width='3'/></g></svg>`;

/** The O's in ZOOM: eyes, like those in the logo, and very much awake. */
const WIDE_O = `<svg viewBox="0 0 100 104" overflow="visible"><ellipse cx="53" cy="60" rx="54" ry="56" fill="${INK}"/><ellipse cx="50" cy="52" rx="54" ry="56" fill="${INK}"/><ellipse cx="50" cy="52" rx="46" ry="48" fill="currentColor"/><ellipse cx="50" cy="52" rx="33" ry="34" fill="${INK}"/><ellipse cx="50" cy="52" rx="27" ry="28" fill="#f4ffa8"/><path d="M50 27C59 38 61 45 61 52S59 66 50 77C41 66 39 59 39 52S41 38 50 27Z" fill="${INK}"/><circle cx="40" cy="40" r="6" fill="#fff"/></svg>`;

export class UI {
  readonly host: UiHost;
  readonly save: SaveStore;
  /** What there is to choose from: the registry without the school, which has a door of its own. */
  readonly tracks: TrackInfo[];
  readonly nav: Nav;
  /** Touch controls: the same shape as CatInput, plus `active`. */
  readonly touch: TouchPad;
  /** Fonts are in: nothing jumps after this. */
  readonly ready: Promise<void>;
  readonly root: HTMLElement;

  /** Who is playing, on what. Filled by the cat select screen, reused by "Again". */
  players: Player[] = [];
  flow: Flow = 'versus';
  /** Split screen: a whole cup or a single track. */
  splitCup = true;
  /** Where show('main') leads after a race: straight back to the cats or tracks if that is what was asked for. */
  goingTo: 'main' | 'cats' | 'tracks' | 'scrapbook' = 'main';
  /** There is a question to put first: whether races may be counted. */
  asking = false;

  private screensEl = el('div.screens');
  private hudsEl = el('div.huds');
  private toastsEl = el('div.toasts');
  private countsEl = el('div.counts');
  private stack: Screen[] = [];
  private reveal: { el: HTMLElement; close: () => void } | null = null;
  private iris = new Iris();
  private huds: HudView[] = [];
  private silent = 0;
  private styleTag = el('style', null, css);
  private ears = new AbortController();
  /** Until then (performance.now) confirming is not meant for what is on screen: nobody can have read it yet. */
  private early = 0;
  private clicked = false; // the last event came from a pointer

  constructor(root: HTMLElement, host: UiHost) {
    this.host = host;
    this.save = host.save;
    this.tracks = host.tracks.filter((t) => t.cup !== 'school');
    document.head.appendChild(this.styleTag);
    this.root = el('div.ui', { style: `--paws:${svgUrl(PAWS)};--paw-cursor:${svgUrl(CURSOR)} 7 5;--dots:${halftone(10, '#000')}` },
      this.hudsEl, this.screensEl, this.countsEl, this.toastsEl, this.iris.canvas);
    root.appendChild(this.root);
    this.touch = new TouchPad(this);
    this.hudsEl.after(this.touch.el);

    this.nav = new Nav(this.root);
    this.nav.onEvent = (e) => this.event(e);
    this.nav.onDevice = () => {
      this.root.classList.toggle('fingers', this.nav.device.kind === 'touch');
      redrawGlyphs(this.root, this.nav.device, this);
      for (const s of this.stack) s.device();
      for (const h of this.huds) h.device();
      this.touch.refresh();
    };
    this.nav.onDevice(); // a phone starts out with fingers
    this.nav.onFocus = () => { if (!this.silent) this.host.sfx('uiMove'); };
    this.nav.onGesture = () => this.host.unlockAudio?.();
    this.nav.taken = (code) => this.save.settings.keys.some((k) => Object.values(k).some((list) => list.includes(code)));
    this.nav.active = false;

    this.resize();
    const { signal } = this.ears;
    addEventListener('resize', () => this.resize(), { signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.askPause(); }, { signal });
    addEventListener('blur', () => this.askPause(), { signal }); // the Windows key lies right below the drift key, and no other key arrives after it
    addEventListener('gamepaddisconnected', (e) => {
      const page = this.top(); if (page instanceof CatSelect && page.gone(e.gamepad.index)) return;
      const at = this.players.findIndex((p) => p.device.kind === 'gamepad' && p.device.index === e.gamepad.index); if (at < 0) return;
      this.strays.add(this.players[at]); this.toast(`${this.players.length > 1 ? `P${at + 1}\u2019s` : 'A'} gamepad has wandered off.`, 'alert');
      this.askPause(at, 'Nobody saw it go. Look behind the sofa.');
    }, { signal });
    // One that comes back may have been given another number: it belongs to whoever is without.
    addEventListener('gamepadconnected', (e) => {
      const mine = (p: Player): number => (p.device.kind === 'gamepad' ? p.device.index : -1), index = e.gamepad.index, lost = this.players.find((p) => mine(p) >= 0 && !this.nav.padConnected(mine(p)));
      if (lost && !this.players.some((p) => mine(p) === index)) lost.device = { kind: 'gamepad', index };
      const at = this.players.findIndex((p) => mine(p) === index), s = this.top(); if (at < 0 || !this.strays.delete(this.players[at])) return;
      this.toast(`${this.players.length > 1 ? `P${at + 1}\u2019s` : 'The'} gamepad is back. It smells of somewhere else.`, 'tick'); if (s instanceof Pause) s.say('Everybody is here again. Carry on.');
    }, { signal });

    // Out of the box Bagel Fat One hangs low in its line and Nunito floats high. These put the middle of both in the middle.
    const face = (name: string, url: string, weight: string): Promise<unknown> => {
      const f = new FontFace(name, `url(${url})`, { weight, ...(name === 'Nunito' ? { ascentOverride: '104%', descentOverride: '32%' } : { ascentOverride: '110.5%', descentOverride: '34.5%' }) });
      document.fonts.add(f);
      return f.load();
    };
    this.ready = Promise.all([face('Bagel Fat One', bagel, '400'), face('Nunito', nunito700, '700'), face('Nunito', nunito900, '900'), learnKeyboard()]).then(() => undefined, () => undefined);
    void this.ready.then(() => warmPictures(this.tracks, host.thumbs));
  }

  // ------------------------------------------------------------------------------------------------- the frame

  private resize(): void {
    // 60 units high; narrow windows get smaller units so that at least 84 fit across.
    const px = Math.min(innerHeight / 60, innerWidth / 84);
    document.documentElement.style.fontSize = `${Math.max(innerWidth > innerHeight ? 3 : 6, px).toFixed(3)}px`; // upright there is room to run over; in a low window the last rows would be gone
    this.layoutHuds();
  }

  /** Once per frame, with real time (also while the race is paused). */
  update(dt: number): void {
    this.nav.poll(dt);
    this.top()?.update(dt);
    this.touch.update();
  }

  /** The keys behind a device's glyphs. */
  keysFor(d: GlyphDevice): KeyMap {
    const layout = d.kind === 'keyboard' ? d.layout : 0, both = this.players.filter((p) => p.device.kind === 'keyboard').length > 1;
    return both ? activeKeys(this.save.settings.keys, layout, true) : this.save.settings.keys[0];
  }

  /** The device a lone player just used. */
  soloDevice(): InputDevice {
    const s = this.nav.source;
    // One person alone at the keyboard owns all of it: layout 0 includes the arrow keys then.
    return s.kind === 'gamepad' ? s : s.kind === 'touch' || this.nav.device.kind === 'touch' ? { kind: 'touch' } : { kind: 'keyboard', layout: 0 };
  }

  /** Something appeared by itself: a button that is still being mashed is not an answer to it. */
  hush(ms: number): void { this.early = Math.max(this.early, performance.now() + ms); this.mash = 0; }
  /** Somebody has been told to hammer on a button: until then, every further press of it only makes the card wait for them to notice. */
  private mash = 0;

  private event(e: NavEvent): void {
    if (this.iris.busy) return;
    if ((e.key === 'ok' || e.key === 'start' || (e.key === 'back' && this.reveal)) && performance.now() < this.early) { if (this.mash) this.early = Math.min(this.mash, Math.max(this.early, performance.now() + 420)); return; }
    this.clicked = e.from.kind === 'mouse' || e.from.kind === 'touch';
    if (this.reveal) {
      if (e.key === 'ok' || e.key === 'back' || e.key === 'start') this.reveal.close();
      return;
    }
    const s = this.top();
    if (!s) { if (e.key === 'start') { this.nav.settle(); this.stopped = { by: this.whose(e.from) }; this.host.pause(true); } return; }
    if (s.event(e)) return;
    if (e.key === 'start') e = { ...e, key: 'ok' };
    const before = this.nav.focused;
    if (e.key === 'ok') {
      const sound = this.nav.soundOf(before);
      if (this.nav.handle(e) === 'ok' && sound) this.host.sfx(sound);
      return;
    }
    const did = this.nav.handle(e);
    if (did) return;
    if (e.key === 'back') { this.host.sfx('uiBack'); s.back(); }
  }

  private askPause(by = -1, joke?: string): void { if (!this.stack.length && this.huds.length && !this.iris.busy) { this.nav.settle(); this.stopped = { by, joke }; this.host.pause(true); } }
  /** Who stopped the race (an index into `players`, -1 = nobody in particular), and what there is to say about it. For the pause menu. */
  stopped: { by: number; joke?: string } = { by: -1 };
  /** Players whose gamepad has gone missing. */
  private strays = new Set<Player>();
  /** Which player this came from. Two people on one keyboard share the key that pauses: then nobody knows. */
  private whose(d: Source): number { const l = this.players.flatMap((p, i) => (p.device.kind === d.kind && (p.device.kind !== 'gamepad' || (d.kind === 'gamepad' && p.device.index === d.index)) ? [i] : [])); return l.length === 1 ? l[0] : -1; }

  /** Out of the pause menu and on with the race, once nobody is leaning on a button any more. */
  resume(): void { this.show('none'); this.nav.afterRelease(() => this.host.pause(false)); }

  // ------------------------------------------------------------------------------------------------- screens

  top(): Screen | undefined { return this.stack[this.stack.length - 1]; }

  /** Called by the game. Menus below the main menu are the UI's own business. */
  show<K extends ScreenName>(name: K, ...data: undefined extends ScreenData[K] ? [] : [ScreenData[K]] | []): void {
    const d = data[0] as never;
    switch (name) {
      case 'none': this.set([]); break;
      case 'title': this.set([new Title(this)]); break;
      case 'main': this.home(); this.hush(500); /* taking a bow twice does not start another cup */ break;
      case 'loading': this.set([new Loading(this, d)]); break;
      case 'pause': this.set([new Pause(this, d)]); break;
      case 'results': this.set([new Results(this, d)]); this.hush(650); break;
      case 'standings': this.set([new Standings(this, d)]); this.hush(650); break;
      case 'podium': this.set([new Podium(this, d)]); this.hush(1600); break;
      case 'slip': this.set([new SlipEnd(this, d)]); this.hush(650); break;
    }
  }

  private home(): void {
    this.hud(0);
    const list: Screen[] = [new MainMenu(this)];
    if (this.goingTo === 'scrapbook') list.push(new Scrapbook(this)); else if (this.goingTo !== 'main') list.push(new CatSelect(this));
    if (this.goingTo === 'tracks') list.push(new TrackSelect(this));
    this.goingTo = 'main'; if (this.asking) { this.asking = false; list.push(new Counting(this, true)); }
    this.set(list);
  }

  /** Replaces everything. */
  set(list: Screen[]): void { const old = this.top(); this.stack = list; this.swap(old, this.top(), 1); }
  push(s: Screen): void {
    const old = this.top(); if (!old && this.huds.length) return; // too late, the race goes on already (a photograph that was still being developed): there would be no way back from it
    this.stack.push(s); this.swap(old, s, 1);
  }
  back(): void {
    if (this.stack.length < 2) return;
    const old = this.stack.pop();
    this.swap(old, this.top(), -1);
  }

  private swap(from: Screen | undefined, to: Screen | undefined, dir: 1 | -1): void {
    if (from) {
      from.last = this.nav.focused;
      from.hidden();
      from.el.style.setProperty('--exit', `${-3 * dir}rem`);
      from.el.classList.add('gone');
      setTimeout(() => { if (this.top() !== from) from.el.remove(); }, 160);
    }
    this.nav.active = !!to || !!this.reveal;
    if (this.clicked) this.hush(260); // the second half of a double click
    document.documentElement.style.cursor = this.nav.active ? '' : 'none'; // nothing to point at during a race
    this.root.classList.toggle('covered', !!to && !(to instanceof Pause)); // only the pause menu lets the race show through
    this.touch.refresh();
    this.quietly(() => this.nav.focus(null));
    if (!to) return;
    to.el.classList.remove('gone');
    this.screensEl.appendChild(to.el); // (re)inserting also restarts the entrance animations
    this.nav.scope = to.el;
    to.shown();
    this.quietly(() => this.nav.focus(to.last ?? to.first()));
  }

  /** Moves the focus without the sound. */
  quietly(f: () => void): void { this.silent++; try { f(); } finally { this.silent--; } }

  // ------------------------------------------------------------------------------------------------- HUDs

  /**
   * Heads-up displays for `count` views (0 removes them). `race` tells them who is who: cat ids by racer index, which racer each
   * view follows, and on which device.
   */
  hud(count: number, race?: Partial<RaceView>): HudView[] {
    this.hudsEl.replaceChildren();
    this.huds = [];
    this.root.classList.toggle('racing', count > 0);
    const view: RaceView = {
      cats: race?.cats ?? ROSTER.slice(0, 8).map((c) => c.id), players: race?.players ?? Array.from({ length: count }, (_, i) => i),
      devices: race?.devices ?? this.players.map((p) => p.device), mode: race?.mode ?? 'versus', boxes: race?.boxes, beat: race?.beat, pace: race?.pace, slip: race?.slip,
    };
    for (let i = 0; i < count; i++) {
      const h = new HudView(this, i, count, view);
      this.huds.push(h);
      this.hudsEl.append(h.el, ...(h.quarter ? [h.quarter] : []));
    }
    if (count > 1) this.hudsEl.append(el('div.cut.v'), el('div.cut.h'));
    this.layoutHuds();
    this.touch.refresh();
    return this.huds;
  }

  /** Puts every HUD into its half or quarter of the window. */
  layoutHuds(): void {
    if (!this.huds.length) return;
    const v = viewports(this.huds.length, innerWidth / innerHeight, this.save.settings.split);
    this.huds.forEach((h, i) => h.place(v[i]));
    this.hudsEl.classList.toggle('cols', v.some((r) => r.x > 0)); this.hudsEl.classList.toggle('rows', v.some((r) => r.y > 0));
  }

  /** The route for the minimap: world positions along the main route, optionally more lines for the alternatives. */
  setMinimap(route: readonly { x: number; y: number; z: number }[], colors: readonly [Hex, Hex, Hex], o: { mirror?: boolean; others?: readonly (readonly { x: number; y: number; z: number }[])[]; marks?: readonly { x: number; y: number; z: number }[]; breaks?: readonly number[]; open?: boolean; /** Only for this view (0 to 3): laps can be different roads. */ view?: number } = {}): void {
    const map = { route, colors, mirror: o.mirror ?? false, others: o.others ?? [], marks: o.marks, breaks: o.breaks, open: o.open }; if (o.view === undefined) HudView.route = map;
    this.huds.forEach((h, i) => { if (o.view !== undefined && o.view !== i) return; h.own = o.view === undefined ? null : map; h.redrawMap(); });
  }

  /** The part of the window the menus leave free for a cat on the selection screen, in fractions from the top left. Feet go on its lower edge. */
  stageFor(slot = 0, of = 1): Viewport {
    const w = innerWidth, h = innerHeight, rem = Math.min(h / 60, w / 84), own = of <= 1 ? this.top()?.stage() : null; if (own) return own;
    if (of <= 1) {
      const tile = Math.min(10 * rem, (w - 41 * rem) / 4.4, (h - 17.5 * rem) / 4.25), right = (w - tile * 4 - 7.5 * rem) / w;
      const stacked = w - tile * 4 - 11 * rem < 44.4 * rem; // no room for the paws beside the name: they go below it
      return { x: 0.02, y: (9 * rem) / h, w: right - 0.03, h: (h - 9 * rem - (stacked ? 36.5 : 24) * rem) / h };
    }
    const tile = Math.min(8.6 * rem, (w - 12 * rem) / 8.7), each = (w - 3.2 * rem) / of / w;
    return { x: (1.6 * rem) / w + each * slot, y: (9.5 * rem) / h, w: each, h: (h - 9.5 * rem - tile * 2 - 17 * rem) / h };
  }

  // ------------------------------------------------------------------------------------------- things that pop up

  countdown(n: number | 'go'): void {
    const c = n === 'go' ? el('div.count.go.d.o', { style: '--c:#41cf69' }, 'Z', pic(WIDE_O, 'wide'), pic(WIDE_O, 'wide'), 'M!') : el('div.count.d.o', { style: `--c:${['#41cf69', '#ffd23f', '#ff9a2b', '#ff4565'][Math.min(3, n)]}` }, n);
    this.countsEl.replaceChildren(c);
    c.addEventListener('animationend', () => c.remove());
    const at = n === 3 && this.players.length > 1 ? this.players.findIndex((p) => this.strays.has(p)) : -1; if (at >= 0) this.askPause(at, 'The gamepad is still gone. Look behind the sofa.'); // it went while the race was being set up
  }

  toast(text: string, icon?: SignName): void {
    while (this.toastsEl.childElementCount > 2) this.toastsEl.firstElementChild?.remove();
    const t = plate(el('div.toast', null, icon ? pic(sign(icon)) : null, text), { cut: 0.2 });
    this.toastsEl.appendChild(t);
    setTimeout(() => { t.classList.add('gone'); setTimeout(() => t.remove(), 180); }, Math.max(2600, text.length * 60)); // long enough to be read
  }

  /** A line on top of everything that stays until it is taken away (null). */
  notice(text: string | null): void {
    this.standing?.remove(); this.standing = text ? el('div.toasts', { style: 'z-index:60;pointer-events:none' }, plate(el('div.toast', null, pic(sign('alert')), text), { cut: 0.2 })) : null;
    if (this.standing) this.root.appendChild(this.standing);
  }
  private standing: HTMLElement | null = null;

  /** Celebrates unlock ids one after the other. Resolves when the last one has been dismissed. */
  async unlocks(list: readonly string[]): Promise<void> {
    for (const id of list) {
      const t = UNLOCK_TEXT[id];
      if (t) await this.celebrate(id, t.head, t.line, t.cat);
      if (!this.save.data.seen.includes(id)) this.save.data.seen.push(id);
    }
    this.save.touch();
  }

  /** The card after somebody has come out of a box. There is nothing splendid about it, and whoever is still hammering on a button has not read it yet. */
  unboxed(cat: string, head: string, aside: string, line: string, news: string): Promise<void> { const card = this.celebrate('', head, line, cat, { ok: 'Fine', hush: 1700, sound: 'sticker', says: 'sheSays', news, aside }); this.mash = performance.now() + 3900; return card; }

  private celebrate(id: string, head: string, line: string, cat?: string, o: { ok: string; hush: number; sound: SfxName; /** A word instead of a voice, and a face to go with it. */ says?: SfxName; news?: string; /** Under the name, after a pause for thought. */ aside?: string } = { ok: 'Splendid', hush: 1100, sound: 'unlock' }): Promise<void> {
    return new Promise((done) => {
      const twin = catHead('miso', { bust: true, mood: 'happy', cut: true });
      const art = cat ? catHead(cat, { bust: true, mood: o.says ? 'neutral' : 'happy', cut: true }) : id === 'mirror' ? `<span class="twins">${twin}${twin}</span>` : armchair;
      const box = el(o.aside ? 'div.reveal.wry' : 'div.reveal', { 'data-key': 'ok' }, el('div.rays'), el('div.new', null, tape(o.news ?? 'Something new')),
        el('div.card2', null, pic(art, 'pic hero'), el('span.d.o.h', null, head), o.aside ? el('span.d.o.aside', null, o.aside) : null, plate(el('div.say2', null, line), { cut: 0.25 })),
        el('div.hints', null, hint(this, 'ok', o.ok)));
      this.root.appendChild(box);
      this.root.appendChild(this.iris.canvas); // stays on top
      this.hush(o.hush);
      this.host.sfx(o.sound);
      if (o.says) setTimeout(() => this.host.sfx(o.says!), 420); else if (cat) this.host.voice(cat, 'happy');
      this.nav.active = true;
      this.reveal = { el: box, close: () => { box.remove(); this.reveal = null; this.nav.active = !!this.top(); this.host.sfx('uiSelect'); done(); } };
    });
  }

  /** Covers the screen with a cat-shaped iris, runs `cb` (waiting for it if it is async), and opens again. */
  transition(cb: () => void | Promise<void>, o: { color?: Hex; at?: [number, number] } = {}): Promise<void> {
    this.host.sfx('whoosh');
    return this.iris.run(cb, o.color ?? CUP_LOOK.saucer.main, o.at);
  }

  /** 0..1 while a track is being built. Optional: the yarn ball rolls by itself. */
  progress(x: number): void { const s = this.top(); if (s instanceof Loading) s.progress(x); }

  /** Briefly points at an element that said no. */
  deny(e: HTMLElement | null): void { this.host.sfx('uiError'); if (e) replay(e, 'shake'); }

  dispose(): void { this.set([]); this.ears.abort(); this.nav.dispose(); this.styleTag.remove(); this.root.remove(); }
}
