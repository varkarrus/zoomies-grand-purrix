// Trophies, cats, records and numbers, stuck into an album.
import { catById, ROSTER } from '../cats/roster.ts';
import { CUPS } from '../core/save.ts';
import type { SfxName } from '../audio/sfx.ts';
import type { CC, CupId, TrackInfo } from '../core/types.ts';
import { photographs } from './album.ts';
import { CatSelect } from './catselect.ts';
import { clock, el, pic, thousands } from './dom.ts';
import { choresOn } from '../game/chores.ts';
import { ALL_TINS, price, SILLY, tins, type SillyThing } from '../game/pantry.ts';
import { cupEmblem, CUP_LOOK, cupName, INK, itemIcon, medal, medalFor, MEDALS, sardineTin, sign, stars, trophy } from './icons.ts';
import { backdrop, button, footer, glyph, hint, rename, Screen, snug, tape } from './kit.ts';
import { focusable, type NavEvent } from './nav.ts';
import { plate } from './plate.ts';
import { catHead } from './portrait.ts';
import { cat, picture } from './posters.ts';
import { slipIcon } from './slip.ts';
import type { UI } from './ui.ts';

const TABS = ['Trophies', 'Cats', 'Records', 'Numbers', 'Sardines', 'Photographs'] as const;
const ALL_CC: CC[] = [50, 100, 150, 200];
const TILES = ['#ffd58a', '#9adcf8', '#ffb0cb', '#b4ecae', '#cdbcff'];

/** Where the mugs lie: percent from the left and from the floor, and how far they have tipped over. */
const HEAP: [x: number, y: number, turn: number][] = [
  [48, 0, 84], [22, 0, -78], [74, 0, 12], [4, 1, 96], [92, 0, -96], [35, 17, 160], [62, 18, -24], [84, 17, 74], [13, 19, -12], [47, 35, 100], [72, 36, -140], [28, 37, 34], [57, 53, -70], [40, 55, 18], [50, 71, -8],
];
const art = (body: string): string => `<svg viewBox="-60 -60 120 120" overflow="visible">${body}</svg>`;

/** Long numbers get a little smaller, or their end is under the trophy. */
const slim = (v: string): HTMLElement | string => { const long = v.replace(/\D/g, '').length + v.replace(/\d/g, '').length / 2; return long > 7.3 ? el('span', { style: `font-size:${(730 / long).toFixed(0)}%` }, v) : v; };

/** Picks the remark for a number: the last one whose threshold is reached. */
const remark = (v: number, ...list: [number, string][]): string => list.reduce((s, [min, text]) => (v >= min ? text : s), list[0][1]);

export class Scrapbook extends Screen {
  private tab = 0;
  private tabs: HTMLElement[] = [];
  private leaf = 0; // which four cups lie open on the pages with lists of tracks
  private over = false; // the trophies of the Backsides
  private page = el('div', { style: 'height:100%' });
  private foot: ReturnType<typeof footer>;
  private ok: HTMLElement; // the hint, on the pages where pressing it does something

  constructor(ui: UI) {
    super(ui, 'scrapbook');
    this.ok = hint(ui, 'ok', 'Choose');
    this.foot = footer(ui, '', this.ok, hint(ui, 'back', 'Back'));
    this.tabs = TABS.map((name, i) => button('tab', { focus: () => this.open(i), ok: () => this.open(i), sound: 'pageTurn' }, { seed: 300 + i, cut: 0.22, r: 0.9, ink: 0.28 }, el('span.d', null, name)));
    this.el.append(backdrop('#ff7eb6', '#ff6aa9', '#f0559a'), el('nav.tabs', { 'data-wrap': 'x' }, glyph(ui, 'l'), ...this.tabs, glyph(ui, 'r'), el('span', { style: 'flex:1' }), pic(sign('camera'), 'cam')),
      plate(el('div.sheet.a', { style: '--i:2' }, this.page), { seed: 310, cut: 0.5, r: 1, ink: 0.36, torn: ['r'] }), this.foot.root);
    this.open(0);
  }

  private onSide(cup: CupId, back: boolean): TrackInfo[] { return this.ui.tracks.filter((t) => t.cup === cup && !!t.back === back); }

  /** The lists hold four cups at a time: the first four, the other four, and then the same again for the Backsides. */
  private leaves(): { cups: CupId[]; back: boolean }[] {
    return [false, true].flatMap((back) => [CUPS.slice(0, 4), CUPS.slice(4)].map((all) => ({ cups: all.filter((c) => this.onSide(c, back).length), back }))).filter((l) => l.cups.length);
  }

  /** A setting pinned to the upper edge of the sheet. `nth` counts from the right. */
  private pinned(nth: number, name: string, value: string, say: string, turn: () => void, sound: SfxName = 'uiToggle'): HTMLElement {
    const id = `sb-pin${nth}`;
    return focusable(plate(el(`div.set.sb-pin.${id}`, null, el('small', null, name), el('span.d', null, value), pic(sign('cycle'), 'ar2')), { seed: 340 + nth, cut: 0.2 }),
      { ok: () => { const { ui } = this; turn(); ui.host.sfx(sound); this.open(this.tab); ui.quietly(() => ui.nav.focus(this.page.querySelector<HTMLElement>(`.${id}`))); }, sound: null, focus: () => { this.foot.say(say); this.offer('Change'); } });
  }

  /** Turns to the next four cups. */
  private turner(nth: number): HTMLElement | null {
    const all = this.leaves(), l = all[this.leaf] ?? all[0]; if (all.length < 2) return null;
    return this.pinned(nth, l.back ? 'Backsides' : 'Cups', l.cups.map((c) => CUP_LOOK[c].name.replace(/ Cup$/, '')).filter((_, i, a) => i === 0 || i === a.length - 1).join(' to '), `Page ${all.indexOf(l) + 1} of ${all.length}.`, () => { this.leaf = (all.indexOf(l) + 1) % all.length; }, 'pageTurn');
  }

  private offer(what: string | null): void { this.ok.style.display = what ? '' : 'none'; if (what) rename(this.ok, what); }

  private open(i: number): void {
    this.tab = i;
    this.offer(null);
    this.tabs.forEach((t, k) => t.classList.toggle('sel', k === i));
    this.page.replaceChildren([this.trophies, this.cats, this.records, this.numbers, this.pantry, this.photographs][i].call(this));
  }

  private trophies(): HTMLElement {
    const { save } = this.ui, won = Object.values(save.data.cups).filter((c) => c.trophy).length;
    this.foot.say(remark(won, [0, 'Plenty of space on this shelf. Nothing has been knocked off it yet.'], [1, 'A start. Please do not push them off the shelf.'], [4, 'The shelf is beginning to bend.'], [12, 'The shelf has asked to be moved to a different department.']));
    const spot = (row: number, col: string): string => `grid-area:${row} / ${col};`, back = this.over, there = (side: boolean): CupId[] => CUPS.filter((c) => this.onSide(c, side).length || ALL_CC.some((cc) => save.cup(c, cc, side)?.trophy)), shelf = there(back);
    const flip = back || there(true).length ? this.pinned(0, 'Side', back ? 'Backside' : 'Front', 'Every cup has a second side, and a second shelf.', () => { this.over = !back; }, 'pageTurn') : null;
    const board = (cups: CupId[]): HTMLElement => el('div.sb-cups', null, ...ALL_CC.map((cc, j) => el('span.cc.d', { style: spot(1, String(j + 2)) }, save.ccs().includes(cc) ? `${cc}cc` : '???')),
      ...cups.flatMap((cup, i) => {
        // Every trophy weighs on its board. They lean towards each other when it gives.
        const all = ALL_CC.map((cc) => save.cup(cup, cc, back)), sag = all.filter((r) => r?.trophy).length * 0.42;
        const board = `M-1 4Q50 ${4 + sag * 20} 101 4V17Q50 ${17 + sag * 20} -1 17Z`;
        return [el('div.cn', { style: spot(i + 2, '1') }, pic(cupEmblem(cup), back ? 'pic over' : 'pic'), el('span.d', null, CUP_LOOK[cup].name)),
          el('div.board', { style: spot(i + 2, '2 / auto / 6'), html: `<svg viewBox="0 0 100 20" preserveAspectRatio="none" overflow="visible"><path d="${board}" fill="#d9995a" stroke="${INK}" stroke-width=".32rem" vector-effect="non-scaling-stroke"/></svg>` }),
          ...all.map((r, j) => { const t = (j + 0.5) / 4, down = 3 * t * (1 - t) * sag; return el('div.tr', { style: `${spot(i + 2, String(j + 2))}transform:translateY(${down.toFixed(2)}rem) rotate(${((0.5 - t) * sag * 8).toFixed(1)}deg)${r?.trophy ? '' : ';opacity:.3'}` }, pic(trophy(r?.trophy ?? null, cup)), r?.stars ? el('span', { html: stars(r.stars, true) }) : null); })];
      }));
    return el(`div.sb-shelves${shelf.length > 4 ? '.two' : ''}`, null, save.data.seen.includes('ending') ? this.ticket() : null, board(shelf.slice(0, 4)), shelf.length > 4 ? board(shelf.slice(4)) : null, flip);
  }

  /** For whoever has been there: that morning, once more (game/ending.ts). */
  private ticket(): HTMLElement {
    return focusable(plate(el('div.hb-ticket.d', null, pic(sign('clock')), 'Home by seven'), { seed: 331, cut: 0.2, r: 0.5, ink: 0.26, torn: ['r'] }), { focus: () => { this.foot.say('A minute of a morning. Officially, nothing happened.'); this.offer('Watch'); }, ok: () => this.ui.host.encore?.(), sound: 'uiSelect' });
  }

  private cats(): HTMLElement {
    const { save } = this.ui, by = save.data.stats.byCat, open = ROSTER.filter((c) => save.catUnlocked(c.id)).length, own = save.data.cats;
    this.foot.say(open === ROSTER.length ? 'All twenty. The food bill is considerable.' : own.length ? `${open} of ${ROSTER.length} have agreed to be photographed. Yours had to.` : `${open} of ${ROSTER.length} cats have agreed to be photographed.`);
    const cols = Math.ceil(ROSTER.length / 2) + Math.ceil(own.length / 2);
    return el(`div.sb-cats${own.length ? '.more' : ''}`, { 'data-wrap': 'both', style: `--cols:${cols}` }, ...[...ROSTER, ...own].map((c, i) => { // adopted ones two by two after the class photo
      const known = save.catUnlocked(c.id), races = by[c.id] ?? 0;
      const say = known ? `${c.name}, ${c.breed}. ${races ? `${races} race${races === 1 ? '' : 's'} together. ` : 'You have not raced together yet. '}${c.id === 'meowna' && save.data.boxed ? `Put back in the box: 0 of ${save.data.boxed} time${save.data.boxed === 1 ? '' : 's'}.` : c.tagline}` : c.unlockHint ?? '';
      return focusable(plate(el('div.pol.a', { style: `--r:${((i * 37) % 7 - 3) * 0.8}deg;--t:${known ? TILES[(i * 2 + (i >> 3)) % 5] : '#8d84a8'};--i:${i % 10}${i < ROSTER.length ? '' : `;grid-area:${(i & 1) + 1} / ${((i - ROSTER.length) >> 1) + (ROSTER.length >> 1) + 1}`}` }, el('span.tape'), el('div.ph', { html: catHead(c, { bust: true, close: true, dark: !known }) }), el('div.room', null, snug(known ? c.name : '???')), el('small', null, known ? (races ? `${races} race${races === 1 ? '' : 's'}` : 'never raced') : 'camera-shy'), i === ROSTER.length ? el('div.cs-yours', null, tape('Yours', 12)) : null), { seed: 320 + i, cut: 0.16, r: 0.3, ink: 0.22 }),
        { focus: () => { this.foot.say(say); this.offer(known ? 'Say hello' : null); }, ok: () => { if (known) this.ui.host.voice(c.id, 'meow'); else this.ui.deny(null); }, sound: null });
    }));
  }

  private records(): HTMLElement {
    const { ui } = this, { save, host } = ui, cc = save.last.cc;
    this.foot.say(`Best race, best lap and the cat responsible, at ${cc}cc.`);
    const chip = this.pinned(0, 'Speed', `${cc}cc`, 'Records are kept for each speed.', () => { const all = save.ccs(); save.last.cc = all[(all.indexOf(cc) + 1) % all.length]; save.touch(); });
    const row = (t: TrackInfo, i: number): HTMLElement => {
      const r = save.record(t.id, cc), goal = host.medalTimes?.(t.id, cc) ?? null, won = goal && medalFor(r?.time, goal), next = goal && won !== 'gold' ? (won ? MEDALS.indexOf(won) : 3) - 1 : -1;
      const need = goal && next >= 0 ? ` ${['Gold', 'Silver', 'Bronze'][next]} needs ${clock(goal[next], 2)}.` : won ? ' Nothing beats gold, except lunch.' : '';
      const say = r?.time ? `${catById(r.timeCat).name} did it.${need}` : `Nobody has finished this at ${cc}cc yet.${need}`;
      return focusable(plate(el('div.rec', null, el('span.th', null, picture(t, false, host.thumbs?.[t.id])), el(`span.nm.d${t.name.length > 19 ? '.long' : ''}`, null, t.name), pic(won ? medal(won) : '', 'md'),
        ...(r?.time ? [el('span.t.num', null, clock(r.time, 2))] : [el('span.t.none', null, 'Not yet')]), el('span.t.lap.num', null, r?.lap ? clock(r.lap, 2) : ''), pic(r?.timeCat ? catHead(r.timeCat, { small: true }) : '', 'hd')), { seed: 700 + i, cut: 0.14, r: 0.6, ink: 0.2, drop: null }),
      { focus: () => { this.foot.say(say); this.offer('Race the clock'); }, ok: () => { save.last.trackId = t.id; save.last.back = !!t.back; ui.flow = 'timetrial'; ui.push(new CatSelect(ui)); }, sound: 'uiSelect' });
    };
    const { cups, back } = this.leaves()[this.leaf] ?? this.leaves()[0];
    return el('div.sb-rec', null, ...cups.map((cup, k) => plate(el('section.rc.a', { style: `--c:${CUP_LOOK[cup].main};--i:${k}` },
      el('h3', null, pic(cupEmblem(cup), back ? 'pic over' : 'pic'), el('span.d.o', null, cupName(cup, back)), el('small', null, 'Race'), el('small', null, 'Lap')), ...this.onSide(cup, back).map((t, i) => row(t, k * 4 + i))), { seed: 690 + k, cut: 0.3, r: 0.9, ink: 0.28, tone: 9 })), this.turner(1), chip);
  }

  private numbers(): HTMLElement {
    const s = this.ui.save.data.stats, fav = Object.entries(s.byCat).sort((a, b) => b[1] - a[1])[0], out = choresOn(this.ui.tracks.map((t) => t.id), this.ui.save.data.chores);
    this.foot.say('All distances in cats. All times in between naps.');
    const turn = [-1.4, 1.1, -0.8, 1.5, -1.1, 0.9, 1.2, -1.3, 0.8];
    const list: [value: string, what: string, why: string, color: string, art: string][] = [
      [`${thousands(s.wins)} / ${thousands(s.races)}`, 'races won', remark(s.wins, [0, 'Winning is for dogs.'], [1, 'The others are being good about it.'], [20, 'The others have stopped being good about it.']), '#ffc42e', trophy('gold')],
      [thousands(s.purrfect), s.purrfect === 1 ? 'Purrfect vault' : 'Purrfect vaults', remark(s.purrfect, [0, 'Press jump as the paws touch the ledge.'], [1, 'Meant to do that.'], [50, 'Show-off.']), '#ff7eb6', sign('starInk')],
      [thousands(s.distance / 1.7), 'cats travelled', 'Nose to tail. They did not enjoy the measuring.', '#38b6ff', sign('pawInk')],
      [thousands(s.wallrun / 1.7), 'cats along walls', 'The wallpaper sends its regards.', '#41cf69', art(cat(0, 0, 1.5, '#ff9a2b', 'rotate(-90) translate(-6 -10)') + `<path d="M8-60V60" stroke="${INK}" stroke-width="8"/>`)],
      [clock(s.airtime, 0), 'minutes airborne', 'Always landed on their feet, give or take.', '#8f7bff', itemIcon('feather')],
      [thousands(s.zoomies), s.zoomies === 1 ? 'fit of the Zoomies' : 'fits of the Zoomies', 'Cause: unknown. Cure: unwanted.', '#ff9a2b', itemIcon('catnip')],
      [thousands(s.splashes), s.splashes === 1 ? 'unplanned bath' : 'unplanned baths', remark(s.splashes, [0, 'Dry. Proudly dry.'], [1, 'The water started it.']), '#5fc9e8', art(`<path d="M0-46Q30-4 30 16A30 30 0 0 1-30 16Q-30-4 0-46Z" fill="#fff" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-16 16A17 17 0 0 0-2 32" fill="none" stroke="#5fc9e8" stroke-width="8" stroke-linecap="round"/>`)],
      [`${out.done} / ${out.of}`, 'done while they were out', remark(out.done, [0, 'They have not been out yet.'], [1, 'They still think it was the wind.'], [out.of, 'Nothing left to do. Dinner.']), '#ff86af', slipIcon],
      ['0', 'naps during a race', 'The records are kept by a cat.', '#9a8fb8', art(`<g fill="#fff6e4" stroke="${INK}" stroke-width="12" stroke-linejoin="round" paint-order="stroke" font-family="'Bagel Fat One'"><text x="-46" y="38" font-size="46">z</text><text x="-14" y="18" font-size="58">z</text><text x="20" y="-6" font-size="70">Z</text></g>`)],
    ];
    // The evidence, piled up. A tidy cat has one mug, still standing.
    const mugs = s.knocked ? Math.min(HEAP.length, 1 + Math.floor(Math.log2(s.knocked) * 1.3)) : 0;
    const heap = el('div.heap', null, ...(mugs ? HEAP.slice(0, mugs) : [[50, 0, 0]]).map(([x, y, r]) => el('span', { style: `left:${x}%;bottom:${y}%;rotate:${r}deg`, html: sign('mug') })));
    return el('div.sb-num', null,
      plate(el('div.numb.hero.a', { style: '--c:#ff4565;--r:-1.2deg' }, el('span.d.o.num', null, thousands(s.knocked)), el('p', null, s.knocked === 1 ? 'thing knocked over' : 'things knocked over'), el('i', null, remark(s.knocked, [0, 'Suspiciously well behaved.'], [1, 'They looked better on the floor.'], [50, 'The insurers have questions.'], [250, 'There are no mugs left.'], [1000, 'A force of nature with whiskers.'])), heap), { seed: 349, cut: 0.5, r: 1.2, tone: 14 }),
      ...list.map(([v, what, why, c, a], i) => plate(el('div.numb.a', { style: `--c:${c};--r:${turn[i]}deg;--i:${i + 1}` }, pic(a), el('span.d.o.num', null, slim(v)), el('p', null, what), el('i', null, why)), { seed: 350 + i, cut: 0.35, r: i % 3 === 1 ? 0.2 : 1, ...(i % 3 === 1 ? { torn: ['b' as const] } : {}) })),
      plate(el('div.numb.fav.a', { style: '--c:#fff;--r:1.6deg;--i:9' }, el('span.tape'), el('div.ph', { html: fav ? catHead(fav[0], { bust: true, close: true, mood: 'happy' }) : sign('paw') }),
        el('div.room', null, el('p', null, 'favourite cat'), snug(fav ? catById(fav[0]).name : 'Undecided'), el('i', null, fav ? `${fav[1]} race${fav[1] === 1 ? '' : 's'}. Not that you have favourites.` : 'They are all watching you decide.'))), { seed: 370, cut: 0.2, r: 0.3 }));
  }

  /** The golden sardines, and the silly things they buy. */
  private pantry(): HTMLElement {
    const { ui } = this, { save, host } = ui, have = save.sardineCount(), on = save.data.silly;
    this.foot.say(remark(have, [0, 'A golden sardine waits on every side route. Other cats never look there.'], [1, `${have} of ${ALL_TINS}. Best kept somewhere cool. You are somewhere cool.`], [ALL_TINS, 'Every last one. The sea would like a receipt.']));
    const row = (t: TrackInfo, i: number): HTMLElement => {
      const all = tins(t.id), n = Math.min(all, save.sardines(t.id).length);
      const say = !all ? 'Nothing is hidden here.' : n >= all ? `All ${all}. ${t.name} has no secrets left.` : `${n ? `${n} of ${all} found. The others` : `None of the ${all} found. They`} are where the road is not. Time trials mark them on the map.`;
      return focusable(plate(el('div.rec.tn', null, el(`span.nm.d${t.name.length > 19 ? '.long' : ''}`, null, t.name), el('span.tins', { style: `--gap:${Math.min(0.1, 10.2 / Math.max(1, all - 1) - 2.25).toFixed(2)}rem`, html: Array.from({ length: all }, (_, k) => sardineTin(k < n)).join('') })), { seed: 760 + i, cut: 0.14, r: 0.7, ink: 0.2, drop: null }),
        { focus: () => { this.foot.say(say); this.offer('Go looking'); }, ok: () => { save.last.trackId = t.id; save.last.back = !!t.back; ui.flow = 'timetrial'; ui.push(new CatSelect(ui)); }, sound: 'uiSelect' });
    };
    const thing = (s: SillyThing, i: number): HTMLElement => {
      const cost = price(s), open = have >= cost, sw = plate(el('div.toggle', null, el('div.pawk', { html: sign('paw') })), { seed: 7, cut: 0.1, r: 1.3, ink: 0.24, drop: null }), draw = (): void => { sw.classList.toggle('on', on.includes(s.id)); }; draw();
      return focusable(plate(el(`div.silly${open ? '' : '.shut'}`, null, el('span.d', null, open ? s.name : '???'), open ? sw : el('span.cost.num', null, String(cost), pic(sardineTin(true)))), { seed: 780 + i, cut: 0.14, r: 0.9, ink: 0.24, drop: [0.12, 0.2] }), {
        focus: () => { this.foot.say(open ? s.line : `${cost} golden sardines buy this. You have ${have}.`); this.offer(open ? (on.includes(s.id) ? 'Off' : 'On') : null); }, sound: null,
        ok: () => { if (!open) { ui.deny(null); return; } const at = on.indexOf(s.id); if (at < 0) on.push(s.id); else on.splice(at, 1); draw(); save.touch(); host.sfx('uiToggle'); host.applySettings(); this.offer(at < 0 ? 'Off' : 'On'); },
      });
    };
    const { cups, back } = this.leaves()[this.leaf] ?? this.leaves()[0];
    return el('div.sb-tin', null, el('div.lots', null, ...cups.map((cup, k) => plate(el('section.rc.a', { style: `--c:${CUP_LOOK[cup].main};--i:${k}` }, el('h3', null, pic(cupEmblem(cup), back ? 'pic over' : 'pic'), el('span.d.o', null, cupName(cup, back))),
      ...this.onSide(cup, back).map((t, i) => row(t, k * 4 + i))), { seed: 750 + k, cut: 0.3, r: 0.9, ink: 0.28, tone: 13 }))),
      plate(el('div.shop.a', { style: '--i:4' }, el('h3', null, el('span.d', null, 'Silly things'), el('span.purse.num', null, `${have} / ${ALL_TINS}`, pic(sardineTin(true)))), ...SILLY.map(thing)), { seed: 756, cut: 0.4, r: 1, ink: 0.3 }), this.turner(0));
  }

  private photographs(): HTMLElement { return photographs(this.ui, (s) => this.foot.say(s), (what) => this.offer(what)); }

  first(): HTMLElement { return this.tabs[this.tab]; }
  shown(): void { this.ui.host.backdrop({ kind: 'none' }); this.ui.host.music('menu'); }
  event(e: NavEvent): boolean {
    if (e.fresh && e.from.kind === 'touch' && e.el?.matches('.rec')) return true; // first tap: have a look
    if (e.key !== 'l' && e.key !== 'r') return false;
    this.ui.nav.focus(this.tabs[(this.tab + (e.key === 'r' ? 1 : TABS.length - 1)) % TABS.length]);
    return true;
  }
}
