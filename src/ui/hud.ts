// What one player sees during a race. Everything lives at the edges; the middle belongs to the cat.
// Rules for this file: write to the DOM only when a value changed, and move things with transforms and opacity only.
import './boxes.css';
import { catById } from '../cats/roster.ts';
import type { Trophy } from '../core/save.ts';
import type { CatLook, HudState, ItemId, RaceMode, SimEvent } from '../core/types.ts';
import { T } from '../sim/tuning.ts';
import { BOOST_CALLOUT, CALLOUT, ITEM_LINES, KNOCK_MILESTONES, SOFA_HIT, type CalloutKind } from './copy.ts';
import { clock, el, ordinal, pic, replay, suffix, TextSlot } from './dom.ts';
import { actionGlyph } from './glyphs.ts';
import { INK, ITEM_IDS, ITEM_NAMES, itemIcon, medal, oneKibble, pawPrint, sign } from './icons.ts';
import { MiniMap, type MapRoute } from './minimap.ts';
import { plate } from './plate.ts';
import { catHead, luma, mix } from './portrait.ts';
import { PLAYER_COLORS } from './catselect.ts';
import { SlipNote, type SlipState } from './slip.ts';
import type { InputDevice, UI } from './ui.ts';

export interface RaceView {
  cats: readonly string[]; // cat ids by racer index
  players: readonly number[]; // which racer each view follows
  devices: readonly InputDevice[];
  mode: RaceMode;
  /** The records to beat. A time trial shows the first below the clock; a lap faster than the second is announced as such. */
  beat?: { time: number | null; lap: number | null };
  /** Time trials: the cat that arrives when this medal is due, and when it finishes each lap. */
  pace?: { medal: Trophy; time: number; laps: readonly number[] };
  /** Musical boxes: no laps, but a box every now and then. */
  boxes?: boolean;
  /** While You Were Out: the list, instead of laps, places and items. */
  slip?: SlipState;
}

/** Fractions of the window, y from the top. */
export interface Viewport { x: number; y: number; w: number; h: number }

/** How the window is shared. The game renders into exactly these rectangles. Windows taller than wide are always cut into rows. */
export function viewports(count: number, aspect: number, split: 'columns' | 'rows'): Viewport[] {
  if (count <= 1) return [{ x: 0, y: 0, w: 1, h: 1 }];
  if (count === 2) return split === 'rows' || aspect < 1 ? [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 1, h: 0.5 }] : [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 1 }];
  return [{ x: 0, y: 0, w: 0.5, h: 0.5 }, { x: 0.5, y: 0, w: 0.5, h: 0.5 }, { x: 0, y: 0.5, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }].slice(0, count);
}

const TAIL = 'M-58 52C-34 50 -8 32 12 42C54 62 92 24 138 38S212 58 238 16';
/** The Zoomies meter is the cat's own tail. It comes out from behind the place (or, in a time trial, from behind the edge of the screen). */
function tailArt(look: CatLook, part: 'empty' | 'full' | 'puff'): string {
  // A dark tail fills a pale one, a pale tail fills a dark one: black cats need to see how far they are, too.
  const C = look.coat, point = C.pattern === 'points' || C.pattern === 'mitted' || C.pattern === 'princess', fur0 = point ? C.second : C.base, dark = luma(fur0) < 0.42, open = '<svg viewBox="0 0 260 64">', S = (c: string, w: number, more = ''): string => `<path d="${TAIL}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${more}/>`;
  if (part === 'empty') return `${open}${S('rgba(20,12,36,.4)', 29, 'transform="translate(3 6)"')}${S(INK, 29)}${S(dark ? '#cfc2f0' : '#54457d', 18)}</svg>`;
  const striped = C.pattern === 'tabby' || C.pattern === 'spotted' || C.pattern === 'rosettes' || C.pattern === 'calico' || C.pattern === 'tortie' || C.pattern === 'cosmic' || C.pattern === 'ticked';
  const base = luma(fur0) < 0.25 ? mix(fur0, '#b9a5ff', part === 'puff' ? 0.3 : 0.14) : fur0, tip = C.pattern === 'ticked' ? C.second : point && C.pattern !== 'points' ? base : C.socks ?? (C.pattern === 'tuxedo' ? '#ffffff' : mix(base, '#fff6e4', 0.35));
  const fur = (w: number): string => S(base, w) + (striped ? S(C.second, w, 'stroke-dasharray="8 15" style="stroke-linecap:butt"') : '') + `<path d="M229 31L238 16" stroke="${tip}" stroke-width="${w}" stroke-linecap="round" fill="none"/>` + `<path d="M-30 41C-16 35 0 29 14 36C54 55 92 18 138 32S208 50 230 18" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="${w * 0.16}" stroke-linecap="round"/>`;
  if (part === 'full') return `${open}${fur(18)}</svg>`;
  // The same tail after it has seen the hoover.
  return `${open}<g stroke-linejoin="round" stroke-linecap="round"><path d="${PLUME}" fill="rgba(20,12,36,.4)" stroke="rgba(20,12,36,.4)" stroke-width="11" transform="translate(3 6)"/><path d="${PLUME}" fill="${base}" stroke="${INK}" stroke-width="12" paint-order="stroke"/>`
    + `${striped ? `<path d="${PLUME_BANDS}" fill="${C.second}"/>` : ''}<path d="M248-18C256 14 244 44 222 58C231 60 238 60 246 58C238 65 229 70 219 73C221 63 214 57 207 55C212 47 206 40 200 36C207 30 205 22 201 15C218 11 236 0 248-18Z" fill="${tip}"/>`
    + `<path d="M118 42q9-1 14-8M160 52q9-1 14-8M84 58q8 0 13-6M176 28q7-2 10-8" fill="none" stroke="${mix(base, INK, 0.35)}" stroke-width="4"/><path d="M-14 43Q24 46 74 23M112 18Q126 14 134 8M160 20Q174 18 182 12M212 20Q228 12 238 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4"/></g></svg>`;
}
const PLUME = 'M-58 43C-34 42 -10 38 14 36C36 34 54 26 72 17C84 13 96 8 104-3C106 5 105 10 102 14C120 12 136 5 146-7C149 3 148 9 144 15C164 18 182 11 194-2C196 7 195 12 191 17C212 14 234 2 248-18C256 14 244 44 222 58C231 60 238 60 246 58C232 72 212 78 192 76C198 80 205 82 213 82C190 90 164 86 146 78C149 84 153 88 159 91C136 92 112 84 96 74C98 80 101 84 106 87C84 84 56 74 38 66C18 59 -20 62 -58 63Z';
const PLUME_BANDS = 'M8 36Q20 48 14 59L26 61Q32 46 24 35ZM48 28Q60 46 56 72L70 77Q74 46 62 22ZM98 9Q110 32 102 48Q98 30 84 13ZM98 75Q108 62 106 52Q118 66 116 82ZM140 0Q152 28 146 44Q140 26 126 9ZM146 78Q152 66 150 58Q162 68 164 85ZM180 9Q194 28 188 44Q180 28 166 14ZM184 86Q192 74 190 64Q200 70 206 81Z';

/** The item slot: a cat's head with an empty stomach. */
const SLOT = `<svg viewBox="0 0 120 124"><path d="M16 56L20 8Q21 1 28 5L50 21H70L92 5Q99 1 100 8L104 56C116 92 96 120 60 120S4 92 16 56Z" fill="rgba(20,12,36,.4)" transform="translate(3 5)"/><path d="M16 56L20 8Q21 1 28 5L50 21H70L92 5Q99 1 100 8L104 56C116 92 96 120 60 120S4 92 16 56Z" fill="${INK}" stroke="#6d5aa8" stroke-width="2.200"/><path d="M26 30L28 17L40 25ZM94 30L92 17L80 25Z" fill="#ff8fa3"/><path d="M60 29C84 29 101 46 101 71S84 113 60 113 19 96 19 71 36 29 60 29Z" fill="#6d5aa8"/><g fill="#5a4892" transform="translate(60 72) rotate(-9) scale(.54)">${pawPrint}</g><path d="M60 29C84 29 101 46 101 71S84 113 60 113 19 96 19 71 36 29 60 29Z" fill="#fff6e4" class="lit"/></svg>`;

const CLAW = (color: string): string => `<svg viewBox="0 0 24 60"><path d="M19 3C9 12 4 30 5 57C15 42 22 24 19 3Z" fill="${color}" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round"/></svg>`;
const TIER = ['#38b6ff', '#ff9a2b', '#ff5fae'];
const RANK = ['#ffc933', '#dfe6f5', '#f0a060', '#fff6e4', '#fff6e4', '#d9ccf5', '#c9b8f0', '#b9a5ea'];

/** Digits in cells of fixed width: nothing shifts, and only the digits that changed are written. */
class Digits {
  readonly el: HTMLElement;
  private cells: TextSlot[] = [];
  constructor(pattern: string) {
    this.el = el('span.digits');
    for (const ch of pattern) { const c = el(ch === '0' ? 'i' : 'i.p'); this.cells.push(new TextSlot(c)); this.el.appendChild(c); }
  }
  set(s: string): void { for (let i = 0; i < this.cells.length; i++) this.cells[i].set(s[i] ?? ''); }
}

export class HudView {
  /** Set by UI.setMinimap, shared by all views. */
  static route: MapRoute | null = null;
  /** This view's own map, where laps are different roads. */
  own: MapRoute | null = null;

  readonly el: HTMLElement;
  private ui: UI;
  private race: RaceView;
  private me: number;
  private index: number;
  private count: number;
  private solo: boolean;

  private lapNow = el('b');
  private lapOf = new TextSlot(el('span'));
  private lapBox: HTMLElement;
  private boxIn = new TextSlot(el('b')); private boxLeft = new TextSlot(el('span')); private boxN = -1;
  private timer = new Digits('0:00.00');
  private split = el('div.h-split');
  private placeBox: HTMLElement;
  private placeNum = el('span.n');
  private placeSuf = el('span.s');
  private board: HTMLElement | null = null;
  private heads: HTMLElement[] = [];
  private headAt: number[] = [];
  private tail: HTMLElement;
  private fillOut = el('div.f-out');
  private fillIn = el('div.f-in');
  private puffOut = el('div.p-out');
  private puffIn = el('div.f-in');
  private slot: HTMLElement;
  private reel = el('div.reel');
  private pips: HTMLElement[] = [];
  private kibble = new TextSlot(el('span'));
  private kibbleBox: HTMLElement;
  private knock = new TextSlot(el('span'));
  private knockBox: HTMLElement;
  private claws: HTMLElement;
  private clawFill: HTMLElement[] = [];
  private wrong: HTMLElement;
  private threat: HTMLElement;
  private threatIcon = '';
  private shouts = el('div.h-shouts');
  private stage = el('div.h-stage');
  private note: HTMLElement;
  private map: MiniMap | null = null;
  private slip: SlipNote | null = null;
  private what = el('div.h-what'); private whatFor = 0; private now = 0;
  /** With three players the first view also furnishes the empty quarter, where the game shows its television camera. */
  readonly quarter: HTMLElement | null = null;

  /** Words are sung here: whoever is at the bottom of the window leaves room for them (singalong.ts). */
  words = false;

  // last written values
  private s = { place: 0, lap: -1, zoom: -1, ready: false, mad: false, item: '' as ItemId | '' | 'roll', count: -1, reelY: '', tier: -1, charge: -1, timed: true, claw: false, wrong: false, wrongFor: 0, threat: false, threatK: -1, done: false, knocks: 0, time: '', kibble: -1, racers: -1 };
  private spin = 0;
  private lastShout = -9;
  private clockT = 0;
  private seen: Partial<Record<CalloutKind, number>> = {};
  private turn: Partial<Record<CalloutKind, number>> = {};
  private glideFrom = -1;

  constructor(ui: UI, index: number, count: number, race: RaceView) {
    this.ui = ui; this.race = race; this.index = index; this.count = count; this.solo = count === 1;
    this.me = race.players[index] ?? index;
    const look = catById(race.cats[this.me] ?? 'biscuit').look, color = PLAYER_COLORS[index];
    const lapText = race.boxes ? el('span.d.mbox', null, pic(itemIcon('box')), this.boxIn.host, el('small', null, this.boxLeft.host)) : el('span.d', null, 'Lap ', this.lapNow, this.lapOf.host);
    this.lapBox = plate(el('div.h-lap', null, lapText, el('span.d.fin', null, 'Final lap!')), { seed: 600 + index, ink: 0.11, cut: 0.2, r: 0.7, drop: [0.16, 0.26] });
    this.placeBox = el('div.h-place.d.o', null, this.placeNum, this.placeSuf);
    this.fillOut.append(this.fillIn);
    this.fillIn.innerHTML = tailArt(look, 'full');
    this.puffOut.append(this.puffIn);
    this.puffIn.innerHTML = tailArt(look, 'puff');
    this.tail = el('div.h-tail', null, el('div.t-empty', { html: tailArt(look, 'empty') }), this.fillOut, el('div.t-puff', null, this.puffOut), plate(el('div.t-go', null, el('span.gl', { 'data-do': 'zoomies' }), el('span.d', null, 'Zoomies!')), { seed: 610, ink: 0.24, cut: 0.16, r: 0.7 }));
    for (const id of [...ITEM_IDS, ITEM_IDS[0]]) this.reel.append(el('div', { html: itemIcon(id) }));
    this.pips = [0, 1, 2].map(() => pic(sign('pawInk')));
    this.slot = el('div.h-slot', null, el('div.back', { html: SLOT }), el('div.win', null, this.reel), el('div.pips', null, ...this.pips), el('span.gl', { 'data-do': 'item' }));
    this.kibbleBox = plate(el('div.h-count', null, pic(oneKibble), el('span.d', null, this.kibble.host)), { seed: 612, ink: 0.11, cut: 0.12, r: 0.8, drop: [0.12, 0.2] });
    this.knockBox = plate(el('div.h-count', null, pic(sign('mug')), el('span.d', null, this.knock.host)), { seed: 613, ink: 0.11, cut: 0.12, r: 0.8, drop: [0.12, 0.2] });
    this.claws = el('div.h-claws', null, ...TIER.map((c) => { const f = el('div.cf', { html: CLAW(c) }); this.clawFill.push(f); return el('div.claw', null, el('div.ce', { html: CLAW('#7a69ad') }), f); }));
    this.wrong = plate(el('div.h-wrong', null, pic(sign('turn')), el('span.d.o', null, 'Wrong way')), { seed: 614, cut: 0.3, r: 1.1 });
    this.threat = plate(el('div.h-threat', null, el('span.pic'), pic(sign('alert'), 'pic bang')), { seed: 615, cut: 0.2, r: 1.2 });
    this.note = plate(el('div.h-note', null, el('span.gl', { 'data-do': 'jump' }), race.cats.length > 1 ? ' Leave the others to it' : ' Move along'), { seed: 616, ink: 0, cut: 0.2, r: 0.8, drop: null });
    const best = race.pace && !(race.beat?.time && race.beat.time <= race.pace.time) /* once there is gold, one's own time is the one to beat */ ? plate(el('div.h-best.chase', null, pic(medal(race.pace.medal)), el('span.d', null, clock(race.pace.time, 2))), { seed: 602, ink: 0, cut: 0.12, r: 0.6, drop: [0.14, 0.24] }) : race.mode === 'timetrial' && race.beat?.time ? plate(el('div.h-best', null, 'To beat ', el('span.d', null, clock(race.beat.time, 2))), { seed: 602, ink: 0, cut: 0.12, r: 0.6, drop: [0.14, 0.24] }) : null;
    this.el = el(`div.hud${this.solo ? '.solo' : ''}${race.mode === 'timetrial' ? '.trial' : ''}`, { style: `--p:${color}` },
      el('div.h-tl', null, el('div.h-row', null, this.solo ? null : plate(el('div.h-tag.d.o', null, `P${index + 1}`), { seed: 617 + index, cut: 0.12, r: 0.6, ink: 0.2, drop: [0.16, 0.26] }), this.lapBox), plate(el('div.h-time.d', null, this.timer.el), { seed: 601, ink: 0.11, cut: 0.14, r: 0.6, drop: [0.16, 0.26] }), best, this.split),
      this.placeBox, this.tail, this.shouts, this.stage, el('div.h-tr', null, this.slot, el('div.h-counts', null, this.kibbleBox, this.knockBox)), this.what, this.claws, this.threat, this.wrong, this.note);

    if (this.solo && race.cats.length > 1) {
      this.board = el('div.h-board', null, ...race.cats.map((_, i) => el('div.no', { style: `transform:translateY(${i * 2.95}em)` }, el('span.d', null, String(i + 1)))));
      race.cats.forEach((id, i) => { const h = el(`div.hd${i === this.me ? '.me' : ''}`, { html: catHead(id, { small: true, cut: i === this.me ? color : true }) }); this.heads.push(h); this.headAt.push(-1); this.board?.appendChild(h); });
      this.el.append(this.board);
    }
    // Everybody has a map in the corner, except three players: they share a bigger one in the fourth quarter.
    if (count !== 3) { this.map = new MiniMap(race.cats, race.players, PLAYER_COLORS, this.me); this.el.append(this.map.el); }
    else if (index === 0) {
      this.map = new MiniMap(race.cats, race.players, PLAYER_COLORS);
      this.quarter = el('div.quarter', null, this.map.el, el('div.h-tl', null, el('div.h-row', null,
        plate(el('div.h-tag.d.o.live', null, el('i'), 'Live'), { seed: 620, cut: 0.12, r: 0.6, ink: 0.2, drop: [0.16, 0.26] }), plate(el('div.h-lap', null, el('span.d', null, 'Cat TV')), { seed: 621, ink: 0.11, cut: 0.2, r: 0.7, drop: [0.16, 0.26] }))));
    }
    if (race.slip) { this.slip = new SlipNote(ui, race.slip, this.el, this.stage); this.el.classList.add('chores'); this.el.querySelector('.h-tl')?.append(this.slip.clock); this.el.append(this.slip.el); }
    this.knock.set('0');
    this.device();
  }

  /** Where this view sits; also sets the size of everything in it. */
  place(v: Viewport): void {
    const w = innerWidth * v.w, h = innerHeight * v.h, st = this.el.style;
    st.left = `${v.x * 100}%`; st.top = `${v.y * 100}%`; st.width = `${v.w * 100}%`;
    const low = this.words && v.y + v.h > 0.99; this.el.classList.toggle('sung', low); st.height = low && !this.solo ? `calc(${v.h * 100}% - 4.8rem)` : `${v.h * 100}%`;
    st.fontSize = `${(this.solo ? Math.min(h / 60, w / 84) : Math.min(h / 43, w / 60)).toFixed(2)}px`;
    if (this.quarter) this.quarter.style.fontSize = st.fontSize;
    this.redrawMap();
  }
  redrawMap(): void { this.map?.draw(this.own ?? HudView.route); }
  /** Ghosts on the little map. */
  phantoms(list: Parameters<MiniMap['phantoms']>[0]): void { this.map?.phantoms(list); }
  device(): void {
    // A lone player sees the buttons of whatever was touched last; the screen itself needs no reminder of its buttons.
    const own = this.race.devices[this.index], g = own && !this.solo ? this.ui.nav.glyphsFor(own) : this.ui.nav.device;
    for (const e of this.el.querySelectorAll<HTMLElement>('[data-do]')) e.innerHTML = g.kind === 'touch' ? '' : actionGlyph(e.dataset.do as 'jump', g, this.ui.keysFor(g));
    this.redrawMap(); // it moves out of the way of thumbs
  }

  // --------------------------------------------------------------------------------------------- every frame

  update(h: HudState, dt: number): void {
    const s = this.s;
    this.clockT += dt; this.now = h.time; if (this.whatFor > 0 && (this.whatFor -= dt) <= 0) this.what.replaceChildren();
    if (h.racers !== s.racers) { s.racers = h.racers; this.el.classList.toggle('alone', h.racers < 2); }
    if (h.boxes) this.box(h.boxes);
    else if (h.lap !== s.lap) {
      s.lap = h.lap;
      this.lapNow.textContent = String(Math.min(h.laps, Math.max(0, h.lap)));
      this.lapOf.set(`/${h.laps}`);
      this.lapBox.classList.toggle('final', h.lap >= h.laps && h.laps > 1);
    }
    if (h.place !== s.place) {
      if (s.place) replay(this.placeBox, h.place < s.place ? 'up' : 'down');
      s.place = h.place;
      this.placeNum.textContent = String(h.place);
      this.placeSuf.textContent = suffix(h.place);
      this.placeBox.style.color = RANK[Math.min(8, h.place) - 1];
    }
    const timed = this.ui.save.settings.showTimer || this.race.mode === 'timetrial';
    if (timed !== s.timed) { s.timed = timed; this.el.classList.toggle('untimed', !timed); }
    if (timed) this.timer.set(clock(Math.max(0, h.time), 2));

    // --- tail
    const z = Math.round(Math.min(1, h.zoomies) * 200) / 200, ready = h.zoomies >= 0.999 && !h.zoomiesActive;
    if (z !== s.zoom) {
      s.zoom = z;
      const off = (1 - (0.03 + z * 0.97)) * 100;
      this.fillOut.style.transform = this.puffOut.style.transform = `translateX(${-off}%)`;
      this.fillIn.style.transform = this.puffIn.style.transform = `translateX(${off}%)`;
    }
    if (ready !== s.ready) { s.ready = ready; this.tail.classList.toggle('ready', ready); if (this.solo) this.ui.touch.zoomReady(ready); }
    if (h.zoomiesActive !== s.mad) { s.mad = h.zoomiesActive; this.tail.classList.toggle('mad', s.mad); }

    // --- item
    const rolling = h.rolling > 0, item = rolling ? 'roll' : h.item ?? '';
    if (rolling) {
      this.spin = (this.spin + dt * 15) % ITEM_IDS.length;
      this.reel.style.transform = `translateY(${(-this.spin * 6.4).toFixed(2)}em)`;
    }
    if (item !== s.item) {
      const was = s.item;
      s.item = item;
      this.slot.classList.toggle('full', item !== '');
      this.slot.classList.toggle('roll', rolling);
      this.slot.classList.toggle('ready', !rolling && item !== '');
      if (this.solo) this.ui.touch.holding(rolling ? null : h.item);
      if (!rolling && h.item) { this.reel.style.transform = `translateY(${-ITEM_IDS.indexOf(h.item) * 6.4}em)`; if (was === 'roll') replay(this.slot, 'land'); if (was === 'roll' || this.race.mode === 'timetrial') this.explain(h.item); }
    }
    const count = h.item && !rolling ? h.itemCount : 0;
    if (count !== s.count) { s.count = count; this.pips.forEach((p, i) => p.classList.toggle('on', count > 1 && i < count)); }
    if (h.kibble !== s.kibble) { if (s.kibble >= 0 && h.kibble > s.kibble) replay(this.kibbleBox, 'bump'); s.kibble = h.kibble; this.kibble.set(String(h.kibble)); this.kibbleBox.classList.toggle('max', h.kibble >= T.kibbleMost); }

    // --- drift claws
    const claw = h.driftTier > 0 || h.driftCharge > 0.04;
    if (claw !== s.claw) { s.claw = claw; this.claws.classList.toggle('show', claw); }
    if (claw) {
      const charge = Math.round(h.driftCharge * 40) / 40;
      if (h.driftTier !== s.tier || charge !== s.charge) {
        if (h.driftTier > s.tier && s.tier >= 0) replay(this.claws, 'bump');
        s.tier = h.driftTier; s.charge = charge;
        for (let i = 0; i < 3; i++) this.clawFill[i].style.transform = `scaleY(${i < h.driftTier ? 1 : i === h.driftTier ? charge : 0})`;
      }
    } else s.tier = -1;

    // --- warnings
    s.wrongFor = h.wrongWay && !h.finished ? s.wrongFor + dt : 0;
    const wrong = s.wrongFor > 0.6;
    if (wrong !== s.wrong) { s.wrong = wrong; this.wrong.classList.toggle('show', wrong); }
    const threat = h.threat !== null && !h.finished;
    if (threat !== s.threat) { s.threat = threat; this.threat.classList.toggle('show', threat); }
    if (h.threat) {
      const kind = h.threat.kind;
      if (kind !== this.threatIcon) { this.threatIcon = kind; (this.threat.children[1] as HTMLElement).innerHTML = kind === 'hiss' ? itemIcon('hiss') : itemIcon(kind); }
      const near = h.threat.dist < 12 ? 2 : h.threat.dist < 30 ? 1 : 0;
      if (near !== s.threatK) { s.threatK = near; this.threat.style.setProperty('--hurry', `${[0.62, 0.36, 0.18][near]}s`); this.threat.classList.toggle('near', near === 2); }
    }
    if (h.finished !== s.done) { s.done = h.finished; this.el.classList.toggle('done', s.done); }

    // --- the field
    if (this.board) for (const d of h.dots) {
      const at = d.place - 1;
      if (this.headAt[d.cat] === at || !this.heads[d.cat]) continue;
      this.headAt[d.cat] = at;
      this.heads[d.cat].style.transform = `translateY(${at * 2.95}em)`;
    }
    this.map?.update(h.dots); this.slip?.update();
  }

  /** When the next box lands, and whether that ought to worry anybody here. */
  private box(b: NonNullable<HudState['boxes']>): void {
    const n = b.left > 1 ? Math.ceil(b.next) : -1; if (this.lapBox.classList.contains('mine') !== b.mine) this.lapBox.classList.toggle('mine', b.mine); if (n === this.boxN) return; this.boxN = n;
    this.boxIn.set(n < 0 ? '' : String(n)); this.boxLeft.set(b.left > 1 ? `${b.left} left` : 'No more boxes'); if (n > 0 && n <= 5) replay(this.lapBox, 'bump');
  }

  // ---------------------------------------------------------------------------------------------- what happens

  /** `mine`: the event is about this view's cat. */
  event(e: SimEvent, mine: boolean): void {
    if (e.t === 'countdown' && e.n === 3 && this.early()) this.ui.toast('Wait for it. Start running on the 1, and you get a flying start.', 'flag');
    if (e.t === 'out') { this.heads[e.cat]?.classList.add('boxed'); this.split.replaceChildren(plate(el('div.lt', null, `${mine ? 'You have' : `${catById(this.race.cats[e.cat]).name} has`} a box now`), { seed: 640 + e.place, ink: 0, cut: 0.12, r: 0.6, drop: null })); return; }
    // Something of ours hit somebody else.
    if (e.t === 'hit' && !mine) { if (e.from === this.me && e.by !== 'bump' && e.by !== 'hazard' && !this.friend(e.cat, 'to', e.by)) this.say('revenge'); return; }
    if (!mine) return;
    switch (e.t) {
      case 'mantle': if (e.perfect) this.shout('PURRFECT!', 'purr'); break;
      case 'trick-land': if (e.idle) this.say('flat', 5); else this.say(e.ok ? 'trick' : 'flop'); break;
      case 'boost': {
        const k = BOOST_CALLOUT[e.kind]; if (e.kind === 'start' && this.early()) { this.ui.save.data.seen.push('start'); this.ui.save.touch(); }
        if (k) this.say(k);
        else if (e.kind === 'wall' && e.tier > 1) this.say('wall');
        else if (e.kind === 'rail') this.say('rail');
        else if (e.kind === 'drift' && e.tier > 1) this.text(CALLOUT.drift[e.tier] ?? '', TIER[e.tier - 1], 'drift');
        break;
      }
      case 'jump': if (e.kind === 'kick') this.say('kick'); break;
      case 'climb-start': this.say('climb', 14); break;
      case 'glide':
        if (e.on) this.glideFrom = this.clockT;
        else { if (this.glideFrom >= 0 && this.clockT - this.glideFrom > 1.8) this.say('air'); this.glideFrom = -1; }
        break;
      case 'block': this.say('blocked'); break;
      case 'hit': { if (e.kind === 'splat' && e.by === 'hazard' && this.now < 0.1) { this.text('TOO EARLY', '#ff8f8f', 'hit'); break; } const what = e.by === 'bump' || e.by === 'hazard' ? null : e.by; if (e.by === 'cone') this.shout('CONE OF SHAME', 'bad'); if (what && !this.friend(e.from, 'by', what) && what !== 'cone') this.say('hit', 5, what); else if (e.by === 'hazard') this.say('hit'); break; }
      case 'splash': this.say('splash'); break;
      case 'fall': this.say(e.cut ? 'cut' : 'fall'); break;
      case 'kibble': if (this.s.kibble >= T.kibbleMost) replay(this.kibbleBox, 'bump'); break; // the number stays, the crunch counts
      case 'knock': {
        const n = ++this.s.knocks;
        this.knock.set(String(n));
        replay(this.knockBox, 'bump');
        if (KNOCK_MILESTONES[n]) this.text(KNOCK_MILESTONES[n], '#ff7eb6', 'knock');
        break;
      }
      case 'zoomies-ready': replay(this.tail, 'bristle'); break;
      case 'zoomies': if (e.on) this.shout('THE ZOOMIES!', 'zoom'); break;
      case 'lap': if (!this.slip) this.lapTime(e.lap, e.time); break;
      case 'final-lap': this.banner(this.race.boxes ? 'One more box!' : 'Final lap!', 'final'); break;
      case 'finish': if (this.race.mode !== 'school') /* there the teacher has the last word */ this.banner(this.s.racers < 2 ? 'Finished.' : `${ordinal(e.place)}${e.place === 1 ? '!' : '.'}`, 'finish', RANK[Math.min(8, e.place) - 1]); break;
    }
  }

  /** Somebody who plays alone, presses run themselves and has never had a flying start: how would they know? */
  private early(): boolean { const { save, touch } = this.ui; return this.solo && this.race.mode !== 'school' && !save.settings.autoAccelerate && !touch.active && !save.data.seen.includes('start'); }
  /** The first two times somebody finds a thing, the slot says what it is for. */
  private explain(id: ItemId): void {
    const { save } = this.ui, key = `item:${id}`; if (this.race.mode === 'school' || save.data.seen.filter((x) => x === key).length > 1) return; save.data.seen.push(key); save.touch();
    this.what.replaceChildren(plate(el('div.wt', null, el('span.d', null, el('span.gl', { 'data-do': 'item' }), ITEM_NAMES[id]), el('p', null, ITEM_LINES[id])), { seed: 650, ink: 0.11, cut: 0.2, r: 0.8, drop: [0.12, 0.2] })); this.whatFor = 1.6 + ITEM_LINES[id].length * 0.06; this.device();
  }

  /** Between people on the same sofa it matters who it was. False if that cat is not one of them. */
  private friend(cat: number, way: 'by' | 'to', what: ItemId): boolean {
    const p = cat === this.me ? -1 : this.race.players.indexOf(cat); if (p < 0) return false;
    this.text(SOFA_HIT[way][Math.floor(Math.random() * SOFA_HIT[way].length)].replace('{p}', `P${p + 1}`), PLAYER_COLORS[p], 'hit', what); return true;
  }
  private say(k: CalloutKind, gap = 5, what?: ItemId): void {
    // The same joke twice in five seconds is not a joke.
    if (this.clockT - (this.seen[k] ?? -99) < gap || this.clockT - this.lastShout < 0.35) return;
    this.seen[k] = this.clockT;
    const list = CALLOUT[k], i = (this.turn[k] ?? Math.floor(Math.random() * list.length)) % list.length;
    this.turn[k] = i + 1;
    this.text(list[i], { hit: '#ff8f8f', flat: '#c9b8f0', flop: '#c9b8f0', splash: '#8fdcff', fall: '#c9b8f0', cut: '#c9b8f0', wall: '#ffb52e', trick: '#ffd23f', kick: '#7ff0c0', rail: '#b4f06a', climb: '#ffb52e', air: '#9adcf8', slip: '#9adcf8', start: '#7ff0c0', blocked: '#f3c98b', revenge: '#ff7eb6', drift: '#ff9a2b', purrfect: '#ff7eb6' }[k], k, what);
  }
  /** `what`: the thing that did it, as a picture. */
  private text(s: string, color: string, kind: string, what?: ItemId): void {
    if (!s) return;
    this.lastShout = this.clockT;
    const t = el(`div.shout.d.o.k-${kind}`, { style: `color:${color}` }, what ? pic(itemIcon(what)) : null, s);
    t.addEventListener('animationend', () => t.remove());
    this.shouts.replaceChildren(t); // one at a time, or they talk over each other
  }
  /** The rare, bigger ones, beside the cat. */
  private shout(s: string, kind: 'purr' | 'zoom' | 'bad'): void {
    this.stage.querySelector('.cry')?.remove();
    const t = el(`div.cry.${kind}.d.o`, null, s);
    t.addEventListener('animationend', () => t.remove());
    this.stage.appendChild(t);
  }
  private banner(s: string, kind: string, color = '#ffd23f'): void {
    const t = el(`div.banner.${kind}`, null, el('span.d.o', { style: `color:${color}` }, s));
    if (kind !== 'finish') t.addEventListener('animationend', () => t.remove());
    this.stage.appendChild(t);
  }
  private run = 0;
  private lapTime(lap: number, time: number): void {
    const record = this.race.beat?.lap && time < this.race.beat.lap, due = this.race.pace?.laps[lap - 1]; this.run += time; const d = due === undefined ? 0 : this.run - due; // against the cat of the next medal
    const t = plate(el(`div.lt${record ? '.best' : ''}`, null, record ? 'Best lap ' : `Lap ${lap} `, el('span.d', null, clock(time, 2)), due === undefined ? null : el(`span.d.dl${d > 0 ? '.late' : ''}`, null, pic(medal(this.race.pace!.medal)), `${d > 0 ? '+' : '\u2212'}${Math.abs(d).toFixed(2)}`)), { seed: 630 + lap, ink: 0, cut: 0.12, r: 0.6, drop: null });
    this.split.replaceChildren(t);
    setTimeout(() => t.remove(), 3600);
  }
}
