// Who is racing? Alone: everybody's portrait on the right, the chosen cat large on the left (drawn by the game behind the page).
// Together: everybody joins with their own device and moves their own cursor across the class photo.
// Adopted cats (adopt.ts) come after them, and the free places in the house after those.
import { HOUSEFUL } from '../cats/adopted.ts';
import { LINEUP } from '../core/save.ts';
import type { CatDef, CatStats } from '../core/types.ts';
import { Adoption, candidate, PENCIL, twoLines, vacancy } from './adopt.ts';
import { el, pic, replay } from './dom.ts';
import { keyCap, navGlyph, type GlyphDevice } from './glyphs.ts';
import { INK, pawMeter, sign } from './icons.ts';
import { big, footer, heading, hint, motto, rename, Screen, snug, tape } from './kit.ts';
import { focusable, type NavEvent, type Source } from './nav.ts';
import { plate } from './plate.ts';
import { catHead } from './portrait.ts';
import { TrackSelect } from './trackselect.ts';
import type { InputDevice, Player, UI, Viewport } from './ui.ts';

export const PLAYER_COLORS = ['#ff4565', '#38b6ff', '#ffd23f', '#41cf69'] as const;
const TILES = ['#ffd58a', '#9adcf8', '#ffb0cb', '#b4ecae', '#cdbcff'], CAST = LINEUP.length;
/** Five in a row when somebody plays alone (--across in ui.css); the class photo has two rows. */
const ACROSS = 5, HALF = Math.ceil(CAST / 2);
const STATS: [keyof CatStats, string, string][] = [['speed', 'Speed', '#ff4565'], ['accel', 'Zip', '#ff9a2b'], ['handling', 'Corners', '#38b6ff'], ['leap', 'Leap', '#41cf69'], ['weight', 'Chonk', '#b07cff']];
/** What the longest row of paws is good for. */
const BEST: Record<keyof CatStats, string> = {
  speed: 'Its best side is Speed. Long straights get shorter.', accel: 'Its best side is Zip. Flat out at once, and again after every mishap.', handling: 'Its best side is Corners. It turns on a saucer.',
  leap: 'Its best side is Leap. Higher jumps, longer walls, easier Purrfect vaults.', weight: 'Its best side is Chonk. Whoever bumps into it is the one who moves.',
};

/** Hand-drawn frame round the chosen tile. */
const ring = (color: string): string => `<svg viewBox="0 0 100 100"><g fill="none" stroke-linejoin="round"><path d="M9 8L92 5Q96 5 96 9L93 91Q93 95 89 95L8 93Q4 93 4 89L5 12Q5 8 9 8Z" stroke="${INK}" stroke-width="10.500"/><path d="M9 8L92 5Q96 5 96 9L93 91Q93 95 89 95L8 93Q4 93 4 89L5 12Q5 8 9 8Z" stroke="${color}" stroke-width="5.500"/></g></svg>`;

const same = (a: InputDevice, b: Source): boolean => (a.kind === 'keyboard' && b.kind === 'keyboard' ? a.layout === b.layout : a.kind === 'gamepad' && b.kind === 'gamepad' ? a.index === b.index : a.kind === 'touch' && b.kind === 'touch');

interface Slot { device: InputDevice; at: number; picked: boolean; el: HTMLElement; ring: HTMLElement }

export class CatSelect extends Screen {
  private multi: boolean;
  private cats: readonly CatDef[] = [];
  private tiles: HTMLElement[] = [];
  private grid = el('div.cs-grid', { 'data-wrap': 'both' });
  private vacant: HTMLElement | null = null; private coming: CatDef | null = null; private wait = 0;
  private okHint = hint(this.ui, 'ok', 'This one'); private papers = hint(this.ui, 'x', 'Its papers');
  private info = el('div.cs-info');
  private foot: ReturnType<typeof footer>;
  private leaving: ReturnType<typeof setTimeout> | null = null;
  // multiplayer
  private slots: Slot[] = [];
  private slotEls: HTMLElement[] = [];

  constructor(ui: UI) {
    super(ui, 'cats');
    this.multi = ui.flow === 'split';
    if (this.multi) this.el.classList.add('multi');
    this.settle();
    const title = { gp: 'Grand Prix', versus: 'Quick Race', timetrial: 'Time Trial', chores: 'While You Were Out', split: 'Split Screen' }[ui.flow];
    this.foot = footer(ui, 'Zip gets a cat going, Chonk moves the others. The cat has already picked you.', this.okHint, this.papers, ...(this.multi ? [] : [hint(ui, 'y', 'Surprise me')]), hint(ui, 'back', 'Back')); this.papers.style.display = 'none';
    this.el.append(el('div.head', null, heading(this.multi ? 'Who is racing?' : 'Who are you today?', -2), this.multi ? null : el('div', { style: 'margin:-.3rem 0 0 1.2rem;rotate:-1deg;position:relative' }, tape(title, 4))), this.grid, this.info, this.foot.root);
    if (this.multi) {
      const box = el('div.cs-slots');
      for (let i = 0; i < 4; i++) { const s = el('div.cs-slot', { style: `--p:${PLAYER_COLORS[i]}` }); this.slotEls.push(s); box.appendChild(s); }
      this.el.append(box);
    }
  }

  private tile(c: CatDef, i: number): HTMLElement {
    const { save } = this.ui, open = save.catUnlocked(c.id), k = i - CAST, shy = LINEUP.findIndex((x) => !save.catUnlocked(x.id)); // from there on they have to be won
    const t = plate(el(`div.cs-tile.a${open ? '' : '.locked'}${k < 0 ? '' : '.own'}`, { style: `--t:${TILES[(i + (i >> 2) * 2) % 5]};--i:${(i % ACROSS) + Math.floor(i / ACROSS)}` }, el('div.face', { html: catHead(c, { bust: true, close: true, dark: !open }) }), open ? null : pic(sign('lock'), 'lock'),
      k === 0 ? el('div.cs-yours', null, tape('Yours', 12)) : i === shy && !this.multi ? el('div.cs-yours', null, tape('To be won', 14)) : null, k < 0 || this.multi ? null : pic(PENCIL, 'cs-pen')), { seed: 60 + i, cut: 0.26, r: 0.9, ink: 0.28, tone: 5 });
    if (this.multi) { t.dataset.i = String(i); if (k >= 0) t.style.gridArea = `${(k & 1) + 1} / ${(k >> 1) + HALF + 1}`; }
    else focusable(t, { ok: () => this.pick(i), focus: () => this.look(i), sound: null });
    return t;
  }

  /** The class photo, and whoever lives here besides. Says whether anybody has come, gone or changed since the last time. */
  private settle(): boolean {
    const { save } = this.ui, own = save.data.cats, now = [...LINEUP, ...own];
    if (now.length === this.cats.length && now.every((c, i) => c === this.cats[i])) return false;
    const from = this.cats.length ? CAST : 0; for (const t of this.tiles.splice(from)) t.remove(); this.vacant?.remove(); this.vacant = null; this.cats = now;
    for (let i = from; i < now.length; i++) this.tiles.push(this.tile(now[i], i));
    if (!this.multi && !save.full) this.vacant = vacancy(HOUSEFUL - own.length, { ok: () => { this.ui.host.sfx('uiSelect'); this.ui.push(new Adoption(this.ui)); }, focus: () => this.offer(), sound: null });
    this.el.classList.toggle('more', own.length > 0); this.grid.replaceChildren(...this.tiles, ...(this.vacant ? [this.vacant] : [])); return true;
  }

  /** What the tiles leave free (see .cats in adopt.css and ui.css). */
  stage(): Viewport | null {
    if (this.multi) return null;
    const w = innerWidth, h = innerHeight, rem = Math.max(w > h ? 3 : 6, Math.min(h / 60, w / 84)), tile = Math.min(8.8 * rem, (w - 41 * rem) / 5.5, (h - 12.3 * rem) / 5.42), room = w - tile * ACROSS;
    return { x: 0.02, y: (9 * rem) / h, w: (room - 7.5 * rem) / w - 0.03, h: (h - (room < 55.4 * rem ? 45.5 : 33) * rem) / h }; // too narrow for the paws beside the name: they go below it
  }

  first(): HTMLElement | null {
    if (this.multi) return null;
    const { save } = this.ui, i = this.cats.findIndex((c) => c.id === save.last.cats[0] && save.catUnlocked(c.id)); // somebody may have had to go back into a box in the meantime
    return this.tiles[Math.max(0, i)];
  }

  shown(): void {
    const { ui } = this;
    ui.host.music('menu');
    this.cancel(); if (this.settle()) this.last = this.first();
    if (!this.multi) { for (const t of this.tiles) t.classList.remove('taken'); if (this.last && this.last === this.vacant) this.offer(); else if (this.last) this.look(this.tiles.indexOf(this.last)); return; }
    // Whoever opened the screen is in, and so is everybody who has just raced and still has something to race with.
    if (!this.slots.length) for (const p of ui.players) { const d = p.device, s = d.kind === 'gamepad' && !navigator.getGamepads?.()[d.index] ? null : this.join(d), at = this.cats.findIndex((c) => c.id === p.cat); if (s && at >= 0 && !this.slots.some((x) => x !== s && x.at === at)) s.at = at; }
    if (!this.slots.length) this.join(ui.nav.source); else this.slots.forEach((s, i) => { s.device = ui.players[i]?.device ?? s.device; }); // a gamepad may have come back under another number
    for (const s of this.slots) s.picked = false;
    this.redraw(); this.tell();
  }
  hidden(): void { this.cancel(); }
  private cancel(): void { if (this.leaving !== null) { clearTimeout(this.leaving); this.leaving = null; } }

  // ------------------------------------------------------------------------------------------------ one player

  private look(i: number): void {
    const c = this.cats[i], best = STATS.reduce((a, b) => (c.stats[b[0]] > c.stats[a[0]] ? b : a))[0]; this.mark(this.tiles[i]);
    this.info.replaceChildren(...this.describe(c));
    this.foot.say(this.boxable(i) ? 'The box is still here, should anybody want to try again.' : i >= CAST ? (this.cats.length > CAST + 1 && /gp|versus/.test(this.ui.flow) ? 'Yours. The others may come along, too.' : 'Yours. It sees that differently.') : this.ui.save.catUnlocked(c.id) ? c.stats[best] > 3 ? BEST[best] : 'Zip gets a cat going, Chonk moves the others. The cat has already picked you.' : 'This one is not speaking to you yet.');
    this.ui.host.backdrop({ kind: 'cat', cat: c.id, slot: 0, of: 1, picked: false });
  }
  private mark(on: HTMLElement): void {
    for (const t of [...this.tiles, this.vacant]) { t?.classList.toggle('on', t === on); t?.querySelector('.cs-ring')?.remove(); }
    if (on !== this.vacant) on.appendChild(el('div.cs-ring', { html: ring('#ff4565') })); this.paper(on.classList.contains('own'), this.boxable(this.tiles.indexOf(on))); rename(this.okHint, on === this.vacant ? 'Adopt' : 'This one');
  }
  /** Papers are for those who were adopted. There is one who has none, and is not asked for them; but the box is still about. */
  private paper(own: boolean, box: boolean): void { this.papers.style.display = own || box ? '' : 'none'; rename(this.papers, box ? 'Put her back' : 'Its papers'); }
  private boxable(i: number): boolean { return this.cats[i]?.id === 'meowna' && this.ui.save.catUnlocked('meowna') && !!this.ui.host.unbox; }
  private putBack(players: Player[]): void { const { ui } = this; ui.players = players; ui.save.last.cats[0] = players[0].cat; ui.save.touch(); ui.host.sfx('uiStart'); ui.host.unbox!(); }
  /** Cats without a home walk past while somebody is thinking about it. */
  private offer(): void {
    this.mark(this.vacant!); const free = HOUSEFUL - this.cats.length + CAST; this.wait = 0; this.foot.say('There is always room for one more.');
    this.info.replaceChildren(el('div.cs-who.room', null, el('div.cs-name', null, snug('Adopt\na cat')), el('div.cs-breed', null, tape(free > 1 ? `${free} places free` : 'One place free', 6)), motto('Bring your own, or see who is in.')));
  }
  update(dt: number): void {
    if (!this.vacant?.classList.contains('on') || (this.wait -= dt) > 0) return;
    const def = this.coming ?? candidate(); this.coming = candidate(); this.wait = 3.4; this.ui.host.backdrop({ kind: 'cat', cat: def.id, fit: { def, aim: 'whole', hop: true, soon: [this.coming] } });
  }

  private describe(c: CatDef): HTMLElement[] {
    const { save } = this.ui;
    if (!save.catUnlocked(c.id)) {
      const p = save.progress(c.unlock ?? '');
      return [el('div.cs-who.room', null, el('div.cs-name', null, snug('???')), el('div.cs-breed', null, tape('Somebody', 6)),
        motto(c.unlockHint ?? 'Not yet.'),
        el('div.cs-lockbar', null, plate(el('span.bar', null, el('i', { style: `transform:scaleX(${p.have / p.need})` })), { seed: 3, r: 0.8, ink: 0, cut: 0.1, drop: null }), el('span.o.num', { style: '--w:.3em' }, `${p.have} / ${p.need}`)))];
    }
    const stats = plate(el('div.cs-stats', null, ...STATS.flatMap(([k, label, color]) => [el('span', null, label), pic(pawMeter(c.stats[k], color), 'paws')])), { seed: 11, ink: 0, r: 1, cut: 0.35 });
    return [el('div.cs-who.room', null, el('div.cs-name', null, snug(twoLines(c.name))), el('div.cs-breed', null, tape(c.breed, 6)), motto(c.tagline)), stats];
  }

  private pick(i: number): void {
    const c = this.cats[i], { ui } = this;
    if (!ui.save.catUnlocked(c.id)) { ui.deny(this.tiles[i]); return; }
    if (this.leaving !== null) { if (ui.save.last.cats[0] === c.id) { this.go(); return; } this.cancel(); for (const t of this.tiles) t.classList.remove('taken'); } // somebody has changed their mind
    ui.host.sfx('uiStart');
    ui.host.voice(c.id, 'happy');
    ui.host.backdrop({ kind: 'cat', cat: c.id, slot: 0, of: 1, picked: true });
    this.tiles[i].classList.add('taken');
    const face = this.tiles[i].querySelector('.face');
    if (face) { face.innerHTML = catHead(c, { bust: true, close: true, mood: 'happy' }); setTimeout(() => { face.innerHTML = catHead(c, { bust: true, close: true }); }, 900); }
    ui.players = [{ cat: c.id, device: ui.soloDevice() }];
    ui.save.last.cats[0] = c.id; ui.save.touch();
    // A moment to see the cat approve. Pressing again skips it.
    this.leaving = setTimeout(() => { this.go(); this.ui.hush(360); }, 420);
  }

  private go(): void { this.cancel(); this.ui.push(new TrackSelect(this.ui)); }

  // --------------------------------------------------------------------------------------------- several players

  private join(from: Source): Slot | null {
    if (this.slots.length >= 4 || from.kind === 'mouse' || from.kind === 'touch') return null; // the buttons on the glass are for people playing alone
    const device: InputDevice = from.kind === 'keyboard' ? { kind: 'keyboard', layout: from.layout } : { kind: 'gamepad', index: from.index };
    const n = this.slots.length, want = this.cats.findIndex((c) => c.id === this.ui.save.last.cats[n] && this.ui.save.catUnlocked(c.id));
    let at = want >= 0 ? want : n;
    while (this.slots.some((s) => s.at === at) || !this.ui.save.catUnlocked(this.cats[at].id)) at = (at + 1) % CAST;
    const s: Slot = { device, at, picked: false, el: this.slotEls[n], ring: el('div.cs-ring', { 'data-p': n, html: ring(PLAYER_COLORS[n]) }, plate(el('span.ptg', { style: `--fill:${PLAYER_COLORS[n]}` }, big(`P${n + 1}`)), { seed: n + 1, cut: 0.1, r: 0.5, ink: 0.18, drop: null })) };
    this.slots.push(s);
    return s;
  }

  private redraw(): void {
    const { ui } = this, n = Math.max(2, this.slots.length + (this.slots.length < 4 ? 1 : 0));
    this.slotEls.forEach((e, i) => {
      e.style.display = i < n ? '' : 'none';
      const s = this.slots[i];
      if (!s) { e.replaceChildren(this.invitation()); return; }
      const c = this.cats[s.at], open = ui.save.catUnlocked(c.id), g = s.device.kind === 'keyboard' ? this.halfGlyphs(s.device.layout) : navGlyph('ok', ui.nav.glyphsFor(s.device));
      e.replaceChildren(
        plate(el('div.pn', null, big(`P${i + 1}`), el('span.gl', { html: g })), { seed: 80 + i, cut: 0.2, r: 0.7 }),
        el('div.who.room', null, el('div.cs-name', null, snug(open ? c.name : '???')), plate(el('div.cs-line', null, open ? c.tagline : c.unlockHint ?? ''), { seed: 90 + i, cut: 0.2, r: 0.6 })),
        ...(s.picked ? [el('div.ok.d.o', null, 'Ready')] : []));
      this.tiles[s.at].appendChild(s.ring);
    });
    for (let i = 0; i < this.tiles.length; i++) {
      const who = this.slots.findIndex((s) => s.at === i), t = this.tiles[i];
      t.classList.toggle('on', who >= 0);
      t.classList.toggle('taken', who >= 0 && this.slots[who].picked);
      if (who >= 0) t.style.setProperty('--p', PLAYER_COLORS[who]);
    }
    const ready = this.slots.filter((s) => s.picked).length; this.paper(false, this.slots.some((s) => this.boxable(s.at)));
    this.foot.say(this.slots.length < 2 ? 'One cat is a nap. Two cats are a race.' : ready === this.slots.length ? 'Everybody ready? Press once more.' : `${this.slots.length} cats, one sofa. Choose without hissing.`);
  }

  /** The keys of one keyboard half, small. */
  private halfGlyphs(layout: 0 | 1): string { return layout === 0 ? keyCap('KeyA') + keyCap('KeyD') + keyCap('Space') : keyCap('ArrowLeft') + keyCap('ArrowRight') + keyCap('Enter'); }

  private invitation(): HTMLElement {
    const has = (l: 0 | 1): boolean => this.slots.some((s) => s.device.kind === 'keyboard' && s.device.layout === l), pad: GlyphDevice = { kind: 'gamepad', brand: 'xbox' };
    const opt = (g: string, text: string): HTMLElement => el('div.way', null, el('span.gl', { html: g }), text);
    return plate(el('div.join', null, el('span.d', null, 'Room for one more'), has(0) ? null : opt(keyCap('Space'), 'left paw keys'), has(1) ? null : opt(keyCap('Enter'), 'right paw keys'), opt(navGlyph('ok', pad), 'gamepad')), { seed: 77, cut: 0.4, r: 1.2 });
  }

  private tell(): void { this.slots.forEach((s, i) => this.ui.host.backdrop({ kind: 'cat', cat: this.cats[s.at].id, slot: i, of: Math.max(2, this.slots.length + (this.slots.length < 4 ? 1 : 0)), picked: s.picked })); }

  event(e: NavEvent): boolean {
    if (!this.multi) {
      if (e.fresh && e.from.kind === 'touch' && !e.target?.closest('.vacant')) return true; // first tap: have a look
      const at = this.tiles.indexOf(this.ui.nav.focused as HTMLElement);
      if (at >= CAST && this.leaving === null && (e.key === 'x' || (e.key === 'ok' && e.target?.closest('.cs-pen')))) { this.ui.host.sfx('uiSelect'); this.ui.push(new Adoption(this.ui, this.cats[at])); return true; }
      if (e.key === 'x' && this.leaving === null && this.boxable(at)) { this.putBack([{ cat: 'meowna', device: this.ui.soloDevice() }]); return true; }
      if (e.key === 'y') {
        const open = this.cats.map((c, i) => i).filter((i) => this.ui.save.catUnlocked(this.cats[i].id) && i !== at);
        this.ui.nav.focus(this.tiles[open[Math.floor(Math.random() * open.length)]]);
        return true;
      }
      if (this.leaving !== null && e.key === 'back') { this.cancel(); this.tiles.forEach((t) => t.classList.remove('taken')); if (at >= 0) this.look(at); else if (this.vacant && this.ui.nav.focused === this.vacant) this.offer(); return true; }
      return false;
    }
    const { host } = this.ui;
    let k = this.slots.findIndex((s) => same(s.device, e.from));
    // Mice and fingers cannot race here, but they may point: they choose for the first one who has not decided yet.
    const tile = this.tiles.indexOf(e.target?.closest<HTMLElement>('.cs-tile') as HTMLElement);
    if (e.from.kind === 'mouse' || (e.from.kind === 'touch' && e.key !== 'back')) { k = this.slots.findIndex((s) => !s.picked); if (tile < 0 || k < 0) return true; }
    if (k >= 0 && tile >= 0 && !this.slots[k].picked) this.slots[k].at = tile;
    // Escape sits on the left half of the keyboard, but the one on the right means it too: whoever is ready has something to take back.
    if (e.key === 'back' && e.from.kind === 'keyboard' && !this.slots[k]?.picked) {
      const keys = this.slots.map((s, i) => (s.device.kind === 'keyboard' ? i : -1)).filter((i) => i >= 0), ready = keys.find((i) => this.slots[i].picked);
      if (ready !== undefined && (k < 0 || e.from.layout === 0)) k = ready; else if (k < 0) k = keys[0] ?? -1;
    }
    if (k < 0) {
      if (e.key === 'ok') { if (this.join(e.from)) { host.sfx('uiStart'); this.redraw(); this.tell(); for (const { device: d } of [...this.slots]) if (d.kind === 'gamepad' && !this.ui.nav.padConnected(d.index)) this.gone(d.index); } else this.ui.deny(null); return true; }
      if (e.key === 'back') { if (this.slots.some((s) => s.picked)) return true; host.sfx('uiBack'); this.back(); }
      return true;
    }
    const s = this.slots[k], ready = this.slots.length > 1 && this.slots.every((x) => x.picked);
    if (e.key === 'left' || e.key === 'right' || e.key === 'up' || e.key === 'down') {
      if (s.picked) return true;
      s.at = this.beside(s.at, e.key);
      host.sfx('uiMove');
    } else if (e.key === 'ok' || (e.key === 'start' && ready)) {
      if (s.picked) {
        if (ready) { host.sfx('uiStart'); this.together(); } else this.ui.deny(s.el);
        return true;
      }
      const c = this.cats[s.at];
      const first = this.slots.findIndex((x) => x !== s && x.picked && x.at === s.at); if (first >= 0) this.foot.say(`${c.name} is spoken for. P${first + 1} was quicker.`);
      if (!this.ui.save.catUnlocked(c.id) || first >= 0) { this.ui.deny(this.tiles[s.at]); return true; }
      s.picked = true;
      host.sfx('uiSelect'); host.voice(c.id, 'happy');
    } else if (e.key === 'x' && this.boxable(s.at)) { this.putBack(this.slots.map((x) => ({ cat: this.cats[x.at].id, device: x.device }))); return true; // everybody may help
    } else if (e.key === 'back') {
      host.sfx('uiBack');
      if (s.picked) s.picked = false;
      else if (this.slots.length < 2) { this.back(); return true; }
      else { s.ring.remove(); this.slots.splice(k, 1); this.renumber(); }
    } else return true;
    this.redraw(); this.tell();
    return true;
  }

  /** Who sits next to whom: two rows of friends, then the adopted ones two by two. */
  private beside(at: number, to: 'left' | 'right' | 'up' | 'down'): number {
    const all = HALF + (HOUSEFUL >> 1), [row, col] = at < CAST ? [Math.floor(at / HALF), at % HALF] : [(at - CAST) & 1, HALF + ((at - CAST) >> 1)], who = (r: number, c: number): number => (c < HALF ? r * HALF + c : CAST + (c - HALF) * 2 + r), there = (i: number): boolean => i < this.tiles.length;
    if (to === 'up' || to === 'down') return there(who(1 - row, col)) ? who(1 - row, col) : who(1 - row, HALF - 1);
    let c = col; do c = (c + (to === 'left' ? all - 1 : 1)) % all; while (!there(who(row, c))); return who(row, c);
  }

  /** A gamepad is no longer there, and whoever held it leaves the sofa: nobody waits for a cat without paws. The last one stays until somebody else comes. */
  gone(index: number): boolean {
    const k = this.multi ? this.slots.findIndex((s) => s.device.kind === 'gamepad' && s.device.index === index) : -1; if (k < 0) return false;
    if (this.slots.length < 2) { this.foot.say('Your gamepad has wandered off.'); return true; }
    this.slots[k].ring.remove(); this.slots.splice(k, 1); this.renumber(); this.redraw(); this.tell(); this.foot.say(`P${k + 1}\u2019s gamepad has wandered off.`); return true;
  }

  /** Somebody left: the others move up. */
  private renumber(): void {
    const old = this.slots;
    this.slots = [];
    for (const s of old) { s.ring.remove(); const n = this.join(s.device); if (n) { n.at = s.at; n.picked = s.picked; } }
  }

  private together(): void {
    const { ui } = this;
    ui.players = this.slots.map((s) => ({ cat: this.cats[s.at].id, device: s.device }));
    ui.players.forEach((p, i) => { ui.save.last.cats[i] = p.cat; });
    ui.save.touch();
    ui.push(new TrackSelect(ui));
  }
}

