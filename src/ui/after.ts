// What happens after the finish line: results, standings between the races of a cup, and the podium.
import { catById } from '../cats/roster.ts';
import type { CupOutcome, RecordNews } from '../core/save.ts';
import type { CC, CupId, RaceMode, RacerResult, TrackInfo } from '../core/types.ts';
import { PLAYER_COLORS } from './catselect.ts';
import { BOXED, PLACED, PODIUM, SCHOOL, SOFA, STAMPS, STANDINGS, TRIAL } from './copy.ts';
import { clock, el, ordinal, pic, thousands } from './dom.ts';
import { cupEmblem, CUP_LOOK, cupName, itemIcon, medal, MEDALS, METAL, ON_THE_DOT, pawPrint, RACING_CUPS, sign, stars, trophy } from './icons.ts';
import { big, button, fit, footer, hint, Screen, snug, tape } from './kit.ts';
import { plate } from './plate.ts';
import { catHead, type Mood } from './portrait.ts';
import { picture } from './posters.ts';
import type { UI } from './ui.ts';
import { Watching } from './watching.ts';

const PLACE_COLORS = [METAL.gold.main, METAL.silver.main, METAL.bronze.main];
const CAT_LENGTH = 1.7; // world units: the only sensible unit of distance

/** Numbers that count up, all driven by one clock. */
class Counters {
  private list: { e: HTMLElement; to: number; from: number; at: number; f: (v: number) => string }[] = [];
  private t = 0;
  add(e: HTMLElement, to: number, at: number, f: (v: number) => string, from = 0): HTMLElement { e.textContent = f(from); this.list.push({ e, to, from, at, f }); return e; }
  update(dt: number): void {
    this.t += dt;
    this.list = this.list.filter((c) => {
      const k = Math.min(1, Math.max(0, (this.t - c.at) / 0.45));
      if (k > 0) { const s = c.f(c.from + (c.to - c.from) * (1 - (1 - k) ** 3)); if (c.e.textContent !== s) c.e.textContent = s; }
      return k < 1;
    });
  }
}

/** Buttons in a row; one of them can be used, once (`stays`: this one comes back). */
function actions(ui: UI, right: boolean, ...list: ([label: string, run: () => void, stays?: boolean] | null)[]): HTMLElement {
  let used = false;
  const row = el(`nav.actions.au${right ? '.right' : ''}`, { 'data-wrap': 'x', style: '--i:14' });
  list.forEach((a, i) => { if (a) row.appendChild(button('btn', { ok: () => { if (used) return; used = !a[2]; a[1](); }, sound: 'uiStart' }, { seed: 200 + i, cut: 0.26, r: 1 }, el('span.d', null, a[0]))); });
  return row;
}

// --------------------------------------------------------------------------------------------------- results

export interface ResultsData {
  mode: RaceMode;
  track: TrackInfo;
  cc: CC;
  mirror?: boolean;
  results: RacerResult[]; // everybody, any order
  players: number[]; // racer indices (RacerResult.cat) of the local players, in player order
  records?: RecordNews[]; // from SaveStore.finishRace
  race?: number; races?: number; // within a cup
}

export class Results extends Screen {
  private count = new Counters();
  private nav: HTMLElement;

  constructor(ui: UI, d: ResultsData) {
    super(ui, 'results');
    const order = [...d.results].sort((a, b) => a.place - b.place), mine = d.players.map((i) => order.find((r) => r.cat === i)).filter((r) => r !== undefined), best = [...mine].sort((a, b) => a.place - b.place)[0];
    const again: [string, () => void] = ['Again', () => ui.host.restart()];
    const away = (to: 'main' | 'cats' | 'tracks') => (): void => { ui.goingTo = to; ui.host.quit(); };
    const p = ui.host.projector, watch: [string, () => void, boolean] | null = p ? ['Watch it again', () => ui.push(new Watching(ui, p)), true] : null;
    this.nav = d.mode === 'gp' ? actions(ui, false, ['Continue', () => ui.host.next()], watch)
      : d.mode === 'school' ? actions(ui, false, ['Off you go', away('main')], ['Again', () => ui.host.restart()])
        : actions(ui, false, again, watch, ['Another track', away('tracks')], [mine.length > 1 ? 'Other cats' : 'Another cat', away('cats')], ['Menu', away('main')]);
    this.el.append(el('div.veil2'));
    if (d.mode === 'school' && best) this.el.append(this.headline(SCHOOL.head, SCHOOL.line, '#d3ccff'), this.certificate(d, best));
    else {
      if (d.mode === 'timetrial' && best) this.trial(d, best); else this.table(d, order, best);
      if (mine.length) this.el.append(this.report(d, mine));
    }
    this.el.append(this.nav, footer(ui, d.mode === 'school' ? 'Homework: go home. Do no work.' : `${d.track.name} at ${d.cc}cc${d.mirror ? ', mirrored' : ''}${d.race ? `. Race ${d.race} of ${d.races ?? 4}` : ''}.`, hint(ui, 'ok', 'Choose')).root);
  }

  private headline(head: string, line: string, color: string): HTMLElement {
    return el('div.rs-head.al', { style: `--hc:${color}` }, snug(head), el('p', null, line));
  }

  private table(d: ResultsData, order: RacerResult[], best: RacerResult | undefined): void {
    const place = best?.place ?? 1, sofa = d.players.length > 1 && best ? SOFA[place === 1 ? 'won' : 'best'].map((s) => s.replace('{n}', catById(best.catId).name)) : null;
    const boxes = order.some((r) => r.boxed !== undefined), alone = order.filter((r) => r.boxed === false).length === 1; // musical boxes; somebody may still be running
    const [head, line] = sofa ?? (boxes ? BOXED : PLACED)[Math.min(8, place) - 1];
    this.el.append(this.headline(head, best?.dnf ? 'Did not finish. Did, however, look fantastic.' : line, sofa && best ? PLAYER_COLORS[d.players.indexOf(best.cat)] : PLACE_COLORS[place - 1] ?? '#d3ccff'));
    this.el.append(el(`div.rs-list${d.players.length > 1 ? '.many' : ''}`, null, ...order.map((r, i) => {
      const p = d.players.indexOf(r.cat), me = p >= 0, news = d.records?.find((n) => n.cat === r.cat);
      const mood: Mood = r.place <= 3 ? 'happy' : me && r.place > 5 ? 'sad' : 'neutral';
      const row = plate(el(`div.row${me ? '.me' : ''}`, { style: `--i:${i};${me ? `--p:${PLAYER_COLORS[p]}` : ''}` },
        el('span.pl.d.o', { style: r.place <= 3 ? `color:${PLACE_COLORS[r.place - 1]}` : '' }, String(r.place)), pic(catHead(r.catId, { small: true, cut: true, mood }), 'hd'), el(`span.nm.d${me ? '.o' : ''}`, null, fit(catById(r.catId).name)),
        me && d.players.length > 1 ? plate(el('span.ptag.d', null, `P${p + 1}`), { seed: p + 3, ink: 0, r: 0.4, cut: 0.08, drop: null }) : null,
        news?.time ? tape('New record', 31) : news?.lap ? tape('Best lap ever', 32) : null,
        boxes ? el('span.tm.word', null, r.boxed ? `Box after ${clock(r.time, 0)}` : alone ? 'No box' : 'Still running') : el('span.tm.num', null, r.dnf ? 'Napping' : clock(r.time)), d.mode === 'gp' ? el('span.pt.d.o', null, `+${r.points}`) : null),
      { seed: 210 + i, cut: 0.2, r: 0.9, ink: me ? 0.28 : 0.22 });
      return row;
    })));
  }

  private trial(d: ResultsData, r: RacerResult): void {
    const news = d.records?.find((n) => n.cat === r.cat), prev = news?.prevTime ?? null, delta = prev === null ? null : r.time - prev, fastest = Math.min(...r.lapTimes);
    const [head, line] = news?.time ? TRIAL.record : delta !== null && delta < 0.75 ? TRIAL.close : TRIAL.slower;
    const goal = this.ui.host.medalTimes?.(d.track.id, d.cc) ?? null, won = goal ? goal.findIndex((g) => r.time <= g + ON_THE_DOT) : -1, next = goal ? (won < 0 ? 3 : won) - 1 : -1;
    const compared = delta === null ? 'The first time on the books' : Math.abs(delta) < 0.0005 ? 'Exactly as fast as your best' : `${Math.abs(delta).toFixed(3)} s ${delta < 0 ? 'faster than before' : 'behind your best'}`;
    this.el.append(this.headline(head, line, news?.time ? '#ffd23f' : '#d3ccff'),
      el('div.tt-time.al', { style: '--i:3' }, el('div.tt-main', null, this.count.add(big('', '.t.num'), r.time, 0.15, (v) => clock(v)), won >= 0 ? pic(medal(MEDALS[won]), 'medal-won') : null),
        plate(el(`span.delta.num${delta !== null && delta >= 0 ? '.slow' : ''}`, null, compared), { seed: 35, cut: 0.2, r: 0.7 }),
        next >= 0 && goal ? plate(el('span.delta.num.goal', { style: `--fill:${METAL[MEDALS[next]].main}` }, `${(r.time - goal[next]).toFixed(2)} s to ${MEDALS[next]}`), { seed: 37, cut: 0.2, r: 0.7 }) : null,
        el(`div.tt-cols${r.lapTimes.length > 4 ? '.many' : ''}`, null,
          el('div.tt-laps', null, ...r.lapTimes.map((t, i) => { const top = t === fastest && r.lapTimes.length > 1; return plate(el(`div.tt-lap.al${top ? '.best' : ''}`, { style: `--i:${8 + i * 2}` }, el('span', null, `Lap ${i + 1}`), el('span.d.num', null, clock(t)), top && news?.lap ? tape('Best lap ever', 36) : null), { seed: 220 + i, cut: 0.2, r: 0.8, ink: 0.24 }); })),
          goal ? el('div.tt-laps', null, ...goal.map((g, i) => plate(el(`div.tt-lap.al${won >= 0 && i >= won ? '.got' : ''}`, { style: `--i:${9 + i * 2};--m:${METAL[MEDALS[i]].main}` }, pic(medal(MEDALS[i]), 'md'), el('span.d.num', null, clock(g, 2)), won >= 0 && i >= won ? pic(sign('tick'), 'ok') : null), { seed: 226 + i, cut: 0.2, r: 0.8, ink: 0.24 }))) : null)));
  }

  /** Kitten School promises a certificate. Here it is. */
  private certificate(d: ResultsData, r: RacerResult): HTMLElement {
    const c = catById(r.catId), paw = (x: number, y: number, turn: number): string => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(.052)">${pawPrint}</g>`;
    if (!this.ui.save.data.seen.includes('school')) { this.ui.save.data.seen.push('school'); this.ui.save.touch(); }
    return plate(el('div.cert.a', { style: '--i:3' },
      pic(`<svg viewBox="0 0 124 84" preserveAspectRatio="none" overflow="visible"><g fill="none" stroke="#7a5fd0" stroke-linejoin="round"><path d="M4 7Q7 7 7 4H117Q117 7 120 7V77Q117 77 117 80H7Q7 77 4 77Z" stroke-width=".9"/><path d="M6.200 8.800Q8.800 8.800 8.800 6.200H115.200Q115.200 8.800 117.800 8.800V75.200Q115.200 75.200 115.200 77.800H8.800Q8.800 75.200 6.200 75.200Z" stroke-width=".35"/></g><g fill="#7a5fd0">${paw(9.5, 9.5, -40)}${paw(114.5, 9.5, 40)}${paw(9.5, 74.500, -140)}${paw(114.5, 74.500, 140)}</g></svg>`, 'frame'),
      pic(cupEmblem('school'), 'hat'), el('h2', null, 'Kitten School'), el('p', null, 'hereby lets it be known that'),
      el('div.who', null, el('span.d', null, fit(c.name))), el('p', null, SCHOOL.deed),
      el('div.row3', null,
        el('div', null, el('b.d.num', null, thousands(r.stats.knocked)), el('small', null, `things knocked over ${r.stats.knocked ? '(coursework)' : '(see me after class)'}`)),
        el('div.sign', null, pic('<svg viewBox="0 0 150 46"><path d="M6 30C18 6 26 8 22 26C20 38 30 30 36 22C40 16 46 18 42 28C40 36 50 32 56 24C62 14 70 16 64 28C60 38 74 34 82 22C88 12 96 14 90 26C86 36 98 34 108 26C118 18 126 24 144 14" fill="none" stroke="#2a1f3d" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>'), el('small', null, 'the Headcat (asleep)'))),
      el('div.seal', null, pic(medal('gold'))), el('div.head', { html: catHead(c, { bust: true, mood: 'happy', cut: true }) })), { seed: 244, cut: 0.5, r: 0.5, ink: 0.36, drop: [0.5, 0.8] });
  }

  /** The silly numbers, treated with the seriousness they deserve. */
  private report(d: ResultsData, mine: RacerResult[]): HTMLElement {
    const one = mine.length === 1, s = mine[0].stats;
    const line = (long: string, short: string, f: (r: RacerResult) => [number, (v: number) => string] | string, i: number): HTMLElement => el('div.line', null, one ? long : short, el('span.lead'), ...mine.map((r) => {
      const v = f(r), b = el(`b.num${one ? '' : '.col'}`);
      if (typeof v === 'string') b.textContent = v; else this.count.add(b, v[0], 0.5 + i * 0.09, v[1]);
      return b;
    }));
    const int = (v: number): string => thousands(v), fits = (x: (typeof STAMPS)[number], r: RacerResult): boolean => x.when({ knocked: r.stats.knocked, purrfect: r.stats.purrfect, hits: r.stats.hits, falls: r.stats.falls + r.stats.splashes, place: r.place });
    // Of several suspects, the first to deserve a stamp gets it, by number.
    const stamp = STAMPS.find((x) => mine.some((r) => fits(x, r))), guilty = stamp ? mine.filter((r) => fits(stamp, r)) : [], whose = guilty.length < mine.length && guilty.length ? `P${d.players.indexOf(guilty[0].cat) + 1}: ` : '';
    return plate(el(`aside.report${one ? '' : '.several'}`, null,
      el('h2', null, 'Incident report'),
      el('div.sub', null, one ? `Suspect: ${catById(mine[0].catId).name}. All distances in cats.` : 'Several suspects. All distances in cats.'),
      one ? null : el('div.line', null, 'Suspect', el('span.lead'), ...mine.map((r) => el('b.col', { style: `color:${['#d92350', '#1f73c9', '#c07a00', '#118a55'][d.players.indexOf(r.cat)]}` }, `P${d.players.indexOf(r.cat) + 1}`))),
      line('Things knocked over', 'Knocked over', (r) => [r.stats.knocked, int], 0), line('Purrfect vaults', 'Purrfect vaults', (r) => [r.stats.purrfect, int], 1), line('Distance on walls', 'On walls', (r) => [r.stats.wallrun / CAT_LENGTH, int], 2),
      line('Time spent airborne', 'Airborne', (r) => [r.stats.airtime, one ? (v) => `${v.toFixed(1)} s` : (v) => `${Math.round(v)} s`], 3), line('Fits of the Zoomies', 'Zoomies', (r) => [r.stats.zoomies, int], 4), line('Times hit', 'Times hit', (r) => [r.stats.hits, int], 5),
      line('Naps taken', 'Naps taken', () => '0', 6), line('Remorse', 'Remorse', () => 'none', 7),
      stamp ? el('div.stampmark', null, whose + stamp.text) : null), { seed: 240, cut: 0.4, r: 0.3, ink: 0.3, torn: ['t', 'b'] });
  }

  first(): HTMLElement { return this.nav.firstElementChild as HTMLElement; }
  shown(): void { this.ui.host.music('results'); }
  update(dt: number): void { this.count.update(dt); }
  back(): void { this.ui.nav.focus(this.nav.lastElementChild as HTMLElement); } // the way out is the last button
}

// ------------------------------------------------------------------------------------------------- standings

export interface StandingsData {
  cup: CupId; back?: boolean; cc: CC;
  race: number; races: number; // the race just finished
  rows: { cat: number; catId: string; points: number; gained: number; was?: number }[]; // `points` already include `gained`; `was` = the row after the race before
  players: number[];
  next?: TrackInfo;
}

export class Standings extends Screen {
  private count = new Counters();
  private nav: HTMLElement;
  private rows: HTMLElement[] = [];
  private shift: number[] = []; // how many rows each cat still has to move
  private t = 0;
  private leave: HTMLElement;
  private sure = false;
  private unask: () => void;
  private foot: ReturnType<typeof footer>;

  constructor(ui: UI, d: StandingsData) {
    super(ui, 'standings');
    const now = [...d.rows].sort((a, b) => b.points - a.points), before = [...d.rows].sort((a, b) => b.points - b.gained - (a.points - a.gained)), last = d.race >= d.races, final = d.races - d.race === 1;
    this.nav = actions(ui, true, [last ? 'To the podium' : final ? 'Last race' : 'Next race', () => ui.host.next()]);
    // Walking out on a cup is possible, but not by accident.
    const where = `${cupName(d.cup, d.back)} at ${d.cc}cc.`, label = el('span.d', null, 'Leave the cup');
    this.leave = button('btn.quiet', { sound: null, ok: () => {
      if (this.sure) { ui.host.sfx('uiBack'); ui.goingTo = 'main'; ui.host.quit(); return; }
      this.sure = true; label.textContent = 'Really leave?'; ui.host.sfx('uiToggle'); this.foot.say('Your points will be divided among the others. Loudly.');
    } }, { seed: 206, cut: 0.2, r: 0.8, ink: 0.24 }, label);
    this.unask = () => { this.sure = false; label.textContent = 'Leave the cup'; this.foot.say(where); };
    if (!last) { this.nav.append(this.leave); this.nav.dataset.wrap = 'y'; }
    this.rows = now.map((r, i) => {
      const p = d.players.indexOf(r.cat), me = p >= 0, was = d.race > 1 ? r.was ?? before.indexOf(r) : i;
      this.shift.push(was - i);
      return plate(el(`div.row${me ? '.me' : ''}`, { style: `--i:${was};${me ? `--p:${PLAYER_COLORS[p]}` : ''}` },
        el('span.pl.d.o'), pic(catHead(r.catId, { small: true, cut: true, mood: i === 0 ? 'happy' : 'neutral' }), 'hd'), el(`span.nm.d${me ? '.o' : ''}`, null, fit(catById(r.catId).name)),
        me && d.players.length > 1 ? plate(el('span.ptag.d', null, `P${p + 1}`), { seed: p + 3, ink: 0, r: 0.4, cut: 0.08, drop: null }) : null, was !== i ? pic(sign(was > i ? 'up' : 'down'), `arrow ${was > i ? 'rise' : 'fall'}`) : null, el('span.gain.d', null, `+${r.gained}`), this.count.add(el('span.pt.d.o.num'), r.points, 0.7, (v) => String(Math.round(v)), r.points - r.gained)),
      { seed: 250 + i, cut: 0.2, r: 0.9, ink: me ? 0.28 : 0.22 });
    });
    this.el.append(el('div.veil2'), el('div.rs-head.al', { style: `--hc:${CUP_LOOK[d.cup].main}` }, big(cupName(d.cup, d.back)), el('p', null, `After race ${d.race} of ${d.races}. ${STANDINGS[last ? 3 : d.races - d.race === 1 ? 2 : d.race * 2 >= d.races ? 1 : 0]}`)),
      el(`div.rs-list${d.players.length > 1 ? '.many' : ''}`, null, ...this.rows), this.nav);
    if (d.next) this.el.append(plate(el('div.nextup.card.ar', { style: '--i:12' }, el('div.thumb', null, picture(d.next, false, ui.host.thumbs?.[d.next.id])),
      el('div', { style: 'position:absolute;left:-1rem;top:-1rem;rotate:-5deg' }, tape(final ? 'And finally' : 'Next up', 38)), plate(el('div.nm', null, el('span.d', null, d.next.name)), { seed: 39, ink: 0, cut: 0.16, r: 0.5, drop: null })), { seed: 40, ink: 0, cut: 0.2, r: 0.9 }));
    this.foot = footer(ui, where, hint(ui, 'ok', 'Choose'));
    this.el.append(this.foot.root);
    this.place();
  }
  private place(): void {
    this.rows.forEach((r, i) => {
      const at = i + this.shift[i], pl = r.querySelector<HTMLElement>('.pl');
      r.style.transform = this.shift[i] ? `translateY(${this.shift[i] * 4.5}rem)` : '';
      if (pl) { pl.textContent = String(at + 1); pl.style.color = PLACE_COLORS[at] ?? ''; }
    });
  }
  first(): HTMLElement { return this.nav.firstElementChild as HTMLElement; }
  shown(): void { this.ui.host.music('results'); }
  update(dt: number): void {
    const old = this.t;
    this.t += dt;
    this.count.update(dt);
    if (this.sure && this.ui.nav.focused !== this.leave) this.unask(); // whoever looks away has changed their mind
    // The points tick up first, then everybody finds out what that means.
    if (old < 1.15 && this.t >= 1.15 && this.shift.some((s) => s)) { this.shift.fill(0); this.place(); this.el.classList.add('moved'); this.ui.host.sfx('whoosh'); }
  }
  back(): void { this.ui.nav.focus(this.leave.isConnected ? this.leave : this.first()); }
}

// ---------------------------------------------------------------------------------------------------- podium

export interface PodiumData {
  cup: CupId; back?: boolean; cc: CC;
  rows: { cat: number; catId: string; points: number }[]; // final order
  players: number[];
  outcome?: CupOutcome; // from SaveStore.finishCup
}

export class Podium extends Screen {
  private nav: HTMLElement;
  constructor(ui: UI, d: PodiumData) {
    super(ui, 'podium');
    const at = Math.max(0, d.rows.findIndex((r) => d.players.includes(r.cat))), row = d.rows[at], name = catById(row.catId).name, cup = cupName(d.cup, d.back);
    const [head, line] = PODIUM[Math.min(7, at)].map((s) => s.replace(/\{n\}/g, name).replace(/\{c\}/g, cup));
    const won = at < 3 ? MEDALS[at] : null, sofa = d.rows.flatMap((r, i) => (d.players.includes(r.cat) ? [`${catById(r.catId).name} ${ordinal(i + 1)}`] : []));
    const away = (to: 'main' | 'tracks') => (): void => { ui.goingTo = to; ui.host.quit(); };
    // With a trophy in the bag the next cup along falls open; without one, this cup is still waiting.
    const onward = (): void => { if (won) { const all = RACING_CUPS.filter((c) => ui.tracks.some((t) => t.cup === c && !!t.back === !!d.back)); const at = all.indexOf(d.cup as 'saucer') + 1, on = [...all.slice(at), ...all.slice(0, at)]; ui.save.last.cup = on.find((c) => c !== d.cup && ui.save.cupOpen(c, d.cc, !!d.back)) ?? on[0]; } away('tracks')(); };
    this.nav = actions(ui, true, ['Take a bow', away('main')], ['Another cup', onward]);
    if (won) {
      const bits = ['#ff4565', '#ffd23f', '#38b6ff', '#41cf69', '#ff7eb6', '#fff6e4'];
      this.el.append(el('div.confetti', null, ...Array.from({ length: won === 'gold' ? 46 : 22 }, (_, i) => el('i', { style: `--x:${(i * 37 + 11) % 100};--c:${bits[i % 6]};--t:${(4.2 + (i * 7 % 10) * 0.32).toFixed(2)}s;--d:-${((i * 13 % 40) / 8).toFixed(2)}s;--s:${(i * 29 % 21) - 10}rem;--q:${(i * 53 % 720) - 360}deg` }))));
    }
    const best = d.outcome?.improved && won ? tape('Personal best', 42) : null, title = snug(head); if (head.length > 26) title.classList.add('long');
    this.el.append(el('div.words', null, el('div.al', null, title), plate(el('p.a', { style: '--i:7' }, line), { seed: 43, cut: 0.3, r: 1 })),
      el('div.prize', null, pic(won ? trophy(won, d.cup) : itemIcon('kibble')), won ? el('span', { html: stars(d.outcome?.stars ?? 0) }) : tape('Consolation kibble', 44), best ? el('div.best', null, best) : null),
      ...(d.outcome?.opened ? [el('div.opened.a', { style: '--i:12' }, tape(`${cupName(d.cup, true)}: now open`, 46))] : []), this.nav, footer(ui, `${cup} at ${d.cc}cc. ${sofa.length > 1 ? `${sofa.join(', ')}. All on one sofa.` : `${name} finishes with ${row.points} points in ${ordinal(at + 1)} place.`}`, hint(ui, 'ok', 'Choose')).root);
  }
  first(): HTMLElement { return this.nav.firstElementChild as HTMLElement; }
  shown(): void { this.ui.host.music('podium'); }
  back(): void { this.ui.nav.focus(this.nav.firstElementChild as HTMLElement); }
}
