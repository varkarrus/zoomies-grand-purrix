// Somebody takes the camera out. The race becomes a picture on a dark table: beside it lie the dials and a large red button, and below it runs a strip of
// film with a small photograph of everything the chosen dial could do. All of that can be sent away with one button.
import { catById } from '../cats/roster.ts';
import { Album } from '../core/album.ts';
import { clamp, damp } from '../core/math.ts';
import { FACES, type FaceId } from '../game/faces.ts';
import { COMPANY, FOCUS, LENSES, type Photographer, type Taste } from '../game/photo.ts';
import { FILMS } from '../gfx/films.ts';
import { Developed } from './album.ts';
import { lines, type Line } from './captions.ts';
import { el, pic, replay } from './dom.ts';
import { FRAMES, frameById, mount, ready, whenDrawn, type Frame, type Sheet } from './frames.ts';
import { keyCap, padGlyph } from './glyphs.ts';
import { INK, sign, type SignName } from './icons.ts';
import { blobOf, fileName, pngOf, shrink } from './keep.ts';
import { backdrop, fit, footer, glyph, hint, rename, Screen, tape } from './kit.ts';
import type { NavEvent, Source } from './nav.ts';
import './photo.css';
import { plate } from './plate.ts';
import { catHead } from './portrait.ts';
import type { UI } from './ui.ts';

/** What the game has to offer for this. */
export interface CameraBag {
  /** Takes the camera out for whoever holds this device: the world stands still until it is put away. Null = not now. */
  out(by: Source): Photographer | null;
  away(): void;
}
/** True if the camera is out. */
export function takePicture(ui: UI): boolean {
  const p = ui.host.camera?.out(ui.nav.source); if (!p) { ui.deny(null); return false; } ui.host.sfx('uiSelect'); ui.push(new Viewfinder(ui, p)); return true;
}

type Dial = 'film' | 'lens' | 'focus' | 'face' | 'company' | 'frame' | 'words';
const DIALS: [Dial, string][] = [['film', 'Film'], ['lens', 'Lens'], ['focus', 'Focus'], ['face', 'Face'], ['company', 'Company'], ['frame', 'Frame'], ['words', 'Words']];
interface Option { id: string; name: string; note: string }
/** Nobody to send away in a time trial. */
const SOLO: Option[] = [{ id: 'all', name: 'As it was', note: 'Dust, sparks and all.' }, { id: 'dusted', name: 'Dusted', note: 'Without the sparks and the flying bits.' }];
type Box = [x: number, y: number, w: number, h: number];
interface Cell { o: Option; e: HTMLElement; pic: HTMLCanvasElement | null }

const mouse = (part: 'l' | 'r' | 'wheel' | ''): string => `<svg class="padbtn" viewBox="0 0 24 24"><rect x="4.500" y="1.500" width="15" height="21" rx="7.500" fill="#fff6e4" stroke="${INK}" stroke-width="2.400"/>${part === 'l' || part === 'r' ? `<path d="M12 2.700V11H5.700V9A6.300 6.300 0 0 1 12 2.700Z" fill="#ff4565"${part === 'r' ? ' transform="matrix(-1 0 0 1 24 0)"' : ''}/>` : ''}<path d="M5 11H19M12 2V11" stroke="${INK}" stroke-width="1.800"/>${part === 'wheel' ? `<rect x="9.600" y="4" width="4.800" height="8.500" rx="2.400" fill="#ff4565" stroke="${INK}" stroke-width="1.800"/>` : ''}</svg>`;
const stick = (t: string): string => `<svg class="padbtn" viewBox="0 0 24 24"><circle cx="12" cy="12.500" r="7.500" fill="#e6def7" stroke="${INK}" stroke-width="2.400"/><text x="12" y="16.400" text-anchor="middle" font-family="'Bagel Fat One'" font-size="10.500" fill="${INK}">${t}</text><path d="M9.300 2.800L12 .2L14.700 2.800ZM9.300 22L12 24.600L14.700 22ZM2.300 10L-.3 12.500L2.300 15ZM21.700 10L24.300 12.500L21.700 15Z" fill="${INK}"/></svg>`;
/** A red grease pencil, as on every contact sheet since there have been any. */
const RINGS = ['M7 9C30 3 74 2 95 6C101 26 99 70 95 92C70 99 26 98 6 94C1 70 1 30 9 5C14 4 22 4 30 5', 'M94 7C68 1 28 3 6 8C1 32 2 72 6 93C32 99 74 97 94 93C100 68 98 26 92 3C88 3 80 3 74 4', 'M10 95C2 70 2 28 6 7C30 1 72 3 94 6C99 30 98 74 95 92C66 98 30 99 4 92C3 86 3 80 3 76'];
/** Said in this session already: not again so soon. */
const used = new Set<string>();

export class Viewfinder extends Screen {
  private p: Photographer; private many: boolean; private dial: Dial = 'film'; private cells: Cell[] = []; private todo: Cell[] = []; private fresh = false; private at = 0; private news = -1; private wind = 0;
  private frame: Frame = FRAMES[0]; private lines: Line[] = []; private line: Line = { text: '', more: '' }; private ownFilm = false; private ownLine = false; private kind = ''; private about = -1; private no = Math.floor(Math.random() * 9000); private date = new Date();
  // the table and what lies on it
  private table = backdrop('#231842', '#2b1f4e', '#1b1236'); private mat = el('div.mat'); private paper = el<HTMLCanvasElement>('canvas.sheet-of'); private glass = el('div.glass'); private finder = el('div.finder');
  private corners = el('div.corners', null, el('i'), el('i'), el('i'), el('i')); private level = el('div.level', null, el('i')); private mm = el('div.mm.d'); private flash = el('div.flash'); private lid = el('div.lid');
  private left: HTMLElement; private right: HTMLElement; private strip = el('div.strip.au'); private reel = el('div.reel'); private ring = el('div.ring'); private tabs = new Map<Dial, HTMLElement>(); private who = el('div.who'); private other: HTMLElement; private card = el('div.how'); private chip: HTMLElement; private foot: ReturnType<typeof footer>; private hideHint: HTMLElement;
  // hands
  private ears = new AbortController(); private keys = new Set<string>(); private fingers = new Map<number, { x: number; y: number }>(); private moved = 0; private walking = false; private pull: { x: number; from: number; far: number } | null = null; private padWas = new Map<number, boolean[]>();
  private hid = false; private goal: Box = [0, 0, 1, 1]; private rect: Box; private hole: Box = [0, 0, 1, 1]; private placed = ''; private u = 15; private busy = false; private chipT = 0; private cornersT = 0; private mmT = 0; private lastLens = 0;

  constructor(ui: UI, p: Photographer) {
    super(ui, 'photo'); this.p = p; this.many = p.cats.length > 1; this.rect = [0, 0, innerWidth, innerHeight];
    const { finder, corners, level, mm, lid, flash } = this; finder.append(level, corners, mm, lid, flash);
    const round = (cls: string, icon: SignName, label: string, f: () => void): HTMLElement => plate(el(`div.rnd.${cls}`, { onclick: f }, pic(sign(icon)), el('span', null, label)), { seed: 40 + label.length, cut: 0.2, r: 1.4 });
    this.left = el('div.side.l.al', null, el('nav.dials', null, el('div.turnit'), ...DIALS.map(([id, name], i) => { const t = plate(el('div.dial', { onclick: () => this.turn(id) }, el('span.d', null, name)), { seed: 500 + i, cut: 0.16, r: 0.7, ink: 0.24, drop: [0.14, 0.22] }); this.tabs.set(id, t); return t; })), this.card);
    this.other = plate(el('div.other', { onclick: () => this.shuffle() }, el('span.gl'), pic(sign('cycle')), el('span', null, 'Other words')), { seed: 521, cut: 0.18, r: 0.8, ink: 0.24 });
    const shutter = el('div.shutter', { onclick: () => this.shoot(), html: `<svg viewBox="0 0 100 104" overflow="visible"><ellipse cx="53" cy="58" rx="51" ry="50" fill="rgba(12,6,24,.55)"/><circle cx="50" cy="50" r="49" fill="${INK}"/><circle cx="50" cy="50" r="43.500" fill="#fff6e4"/><circle cx="50" cy="50" r="36" fill="${INK}"/><g class="cap"><circle cx="50" cy="50" r="31.500" fill="#c4204a"/><circle cx="50" cy="47" r="31.500" fill="#ff4565"/><path d="M27 42Q33 24 52 21" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5.500" stroke-linecap="round"/></g></svg>` });
    this.right = el('div.side.r.ar', null, round('leave', 'left', 'Leave', () => this.leave()), this.who, el('div.press', null, shutter, glyph(ui, 'ok')), this.other, el('div.pair2', null, round('back', 'paw', 'Back to the cat', () => this.home()), round('away', 'eye', 'Hide all this', () => this.hide(true))));
    this.strip.append(el('div.ends.l'), this.reel, el('div.ends.r')); this.hideHint = hint(ui, 'x', 'Hide all this');
    this.foot = footer(ui, ui.nav.device.kind === 'touch' ? 'One finger turns, two fingers walk, a pinch gets closer.' : 'Everybody is holding still. That is new.', this.hideHint, hint(ui, 'ok', 'Take it'), hint(ui, 'back', 'Leave')); this.foot.root.classList.add('ph-foot');
    this.chip = plate(el('div.peephole', null, hint(ui, 'x', 'Show'), hint(ui, 'ok', 'Take it')), { seed: 530, cut: 0.2, r: 0.9, ink: 0 });
    this.el.append(this.table, this.mat, this.paper, finder, this.glass, this.left, this.right, this.strip, this.foot.root, this.chip); this.device(); this.load();
  }

  // ----------------------------------------------------------------------------------------------- coming and going

  shown(): void {
    const { signal } = (this.ears = new AbortController()), g = this.glass, on = <K extends keyof WindowEventMap>(k: K, f: (e: WindowEventMap[K]) => void): void => addEventListener(k, f, { signal });
    on('keydown', this.press); on('keyup', (e) => this.keys.delete(e.code)); on('blur', () => this.keys.clear()); on('resize', () => this.fit());
    g.addEventListener('pointerdown', this.down, { signal }); g.addEventListener('pointermove', this.move, { signal }); g.addEventListener('pointerup', this.up, { signal }); g.addEventListener('pointercancel', this.up, { signal });
    g.addEventListener('wheel', (e) => { e.preventDefault(); const k = -clamp(e.deltaY || e.deltaX, -160, 160) / 100; if (e.ctrlKey || e.shiftKey) { this.p.zoom(k * 0.13); this.mmT = 1; } else this.p.closer(k * 0.17); this.wake(); }, { signal, passive: false });
    const s = this.strip; s.addEventListener('wheel', (e) => { e.preventDefault(); const now = performance.now(); if (now - this.notch < 70) return; this.notch = now; this.step(e.deltaY + e.deltaX > 0 ? 1 : -1); }, { signal, passive: false });
    s.addEventListener('pointerdown', (e) => { this.pull = { x: e.clientX, from: this.wind, far: 0 }; s.setPointerCapture(e.pointerId); }, { signal }); s.addEventListener('pointermove', (e) => { const q = this.pull; if (!q) return; q.far = Math.max(q.far, Math.abs(e.clientX - q.x)); if (q.far > 7) this.roll(q.from + e.clientX - q.x, true); }, { signal });
    s.addEventListener('pointerup', (e) => { const q = this.pull; this.pull = null; if (!q || q.far > 7) return; const hit = this.cells.find((c) => { const r = c.e.getBoundingClientRect(); return e.clientX >= r.left - 2 && e.clientX <= r.right + 2; }); if (hit) this.choose(hit.o); }, { signal });
    this.p.asleep = false; this.busy = false; this.flash.style.opacity = '0'; whenDrawn(() => { this.paint(); this.stale(); }); this.fit();
  }
  private notch = 0;
  hidden(): void { this.ears.abort(); this.keys.clear(); this.fingers.clear(); this.pull = null; this.p.asleep = true; whenDrawn(null); }
  back(): void { this.ui.back(); this.ui.host.camera?.away(); }
  private leave(): void { this.ui.host.sfx('uiBack'); this.back(); }
  device(): void {
    const { ui } = this, d = ui.nav.device, row = (cls: string, list: [glyphs: string, what: string][]): HTMLElement => el(`div.rows.${cls}`, null, ...list.map(([g, what]) => el('div', null, el('span.gl', { html: g }), el('span', null, what)))), k = (...codes: string[]): string => codes.map(keyCap).join('');
    const hands = row('k-mouse', [[mouse('l'), 'Look'], [mouse('r'), 'Walk'], [mouse('wheel'), 'Closer'], [k('ShiftLeft').replace(/<i>.*?<\/i>/, '') + mouse('wheel'), 'Lens'], [mouse(''), 'Sharp here'], [k('KeyH'), 'Back to the cat']]);
    this.card.replaceChildren(...(d.kind === 'gamepad' ? [row('k-pad', [[stick('L'), 'Walk'], [stick('R'), 'Look'], [padGlyph(6, d.brand) + padGlyph(7, d.brand), 'Lens'], [padGlyph(4, d.brand) + padGlyph(5, d.brand), 'Tilt'], [padGlyph(10, d.brand) + '<b>L</b>', 'Back to the cat']]), hands]
      : [row('k-keys', [[k('KeyW', 'KeyA', 'KeyS', 'KeyD'), 'Walk'], [k('ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'), 'Look'], [k('KeyR', 'KeyF'), 'Up, down'], [k('Equal', 'Minus').replace('>=<', '>+<'), 'Lens'], [k('KeyZ', 'KeyV'), 'Tilt'], [k('KeyH'), 'Back to the cat']]), hands]));
    const pad = d.kind === 'gamepad', ends = this.strip.querySelectorAll('.ends'); this.left.querySelector('.turnit')!.innerHTML = pad ? padGlyph(12, d.brand) + padGlyph(13, d.brand) : keyCap('Tab'); ends[0].innerHTML = pad ? padGlyph(14, d.brand) : keyCap('KeyQ'); ends[1].innerHTML = pad ? padGlyph(15, d.brand) : keyCap('KeyE');
    this.other.querySelector('.gl')!.innerHTML = pad ? padGlyph(11, d.brand) + '<b>R</b>' : keyCap('KeyT'); this.placed = ''; this.fit();
  }

  // ------------------------------------------------------------------------------------------------------- dials

  private options(): readonly Option[] {
    switch (this.dial) { case 'film': return FILMS; case 'lens': return LENSES; case 'focus': return FOCUS; case 'face': return FACES; case 'company': return this.many ? COMPANY : SOLO; case 'frame': return FRAMES; case 'words': return this.lines.map((l) => ({ id: l.text, name: l.text, note: l.more })); }
  }
  private get chosen(): string { const { p } = this; return { film: p.film, lens: p.lens, focus: p.focus, face: p.face, company: p.company, frame: this.frame.id, words: this.line.text }[this.dial]; }
  private choose(o: Option): void {
    const { p, dial } = this, same = o.id === this.chosen; if (!same) this.ui.host.sfx('uiToggle');
    if (dial === 'film') { p.film = o.id; this.ownFilm = true; } else if (dial === 'lens') { p.setLens(o.id); this.mmT = 1.2; } else if (dial === 'focus') { p.focus = o.id; this.cornersT = 1; } else if (dial === 'face') p.setFace(o.id as FaceId); else if (dial === 'company') p.setCompany(o.id);
    else if (dial === 'words') { this.line = this.lines.find((l) => l.text === o.id) ?? this.line; this.ownLine = true; this.paint(); } else this.setFrame(frameById(o.id));
    this.mark(); this.tell(o);
  }
  private step(d: 1 | -1): void { const all = this.cells; if (!all.length) return; const i = all.findIndex((c) => c.o.id === this.chosen); this.choose(all[i < 0 ? (d > 0 ? 0 : all.length - 1) : (i + d + all.length) % all.length].o); }
  private turn(d: Dial | 1 | -1): void {
    if (typeof d === 'number') { const i = DIALS.findIndex(([x]) => x === this.dial); d = DIALS[(i + d + DIALS.length) % DIALS.length][0]; }
    if (d === this.dial) return; this.dial = d; this.ui.host.sfx('uiMove'); this.load(); const o = this.options().find((x) => x.id === this.chosen); if (d === 'words' && !this.frame.words) this.foot.say('Words want a frame around them. Choose one first.'); else if (o) this.tell(o); else if (d === 'lens') this.foot.say('Somewhere in between.');
  }
  private tell(o: Option): void { this.foot.say(this.dial === 'words' ? (o.note ? `Small print: ${o.note}` : 'In its own handwriting.') : `${o.name}. ${o.note}`); }

  private setFrame(f: Frame): void {
    const { p } = this, was = this.frame; if (f === was) return; this.frame = f; if (!this.ownFilm) p.film = f.film ?? 'was'; this.words(); this.right.classList.toggle('worded', !!f.words); this.tabs.get('words')!.classList.toggle('off', !f.words);
    if (f.size) { const r = this.rect, k = f.size[0] / f.size[1], w = r[3] * k; this.rect = [r[0] + (r[2] - w) / 2, r[1], w, r[3]]; } this.fit();
  }
  /** Looks for words that fit this cat, this frame and this moment. */
  private words(again = false): void {
    const f = this.frame; if (!f.words) { this.lines = []; return; } if (!again && this.kind === f.words && this.about === this.p.subject) return; this.kind = f.words; this.about = this.p.subject; this.lines = lines(f.words, this.p.facts(), used); this.take(this.lines[0]); this.ownLine = false; if (this.dial === 'words') this.load();
  }
  private take(l: Line): void { this.line = l; used.add(l.text); }
  private shuffle(): void {
    if (!this.frame.words) { this.ui.deny(null); return; } const i = this.lines.findIndex((l) => l.text === this.line.text) + 1; if (i >= this.lines.length) this.words(true); else { this.take(this.lines[i]); this.ownLine = true; } this.ui.host.sfx('pageTurn'); replay(this.other, 'bump'); this.paint(); if (this.dial === 'words') this.mark();
  }

  /** Puts the frames of a dial onto the film. */
  private load(): void {
    for (const [id, t] of this.tabs) t.classList.toggle('sel', id === this.dial); const text = this.dial === 'words'; this.strip.classList.toggle('worded', text);
    this.cells = this.options().map((o) => { const c = text ? null : el<HTMLCanvasElement>('canvas', { width: 176, height: 108 }); return { o, pic: c, e: el('div.cell', null, c, el('span', null, o.name)) }; });
    this.reel.replaceChildren(...this.cells.map((c) => c.e), this.ring); this.reel.classList.toggle('none', !this.cells.length); this.stale(); this.mark(true);
  }
  /** The film stands so that the chosen frame can be seen, and is ringed in red. */
  private mark(quiet = false): void {
    const i = this.cells.findIndex((c) => c.o.id === this.chosen), c = this.cells[i]; this.cells.forEach((x) => x.e.classList.toggle('sel', x === c)); this.ring.style.display = c ? '' : 'none'; if (!c) { this.roll(0, quiet); return; }
    const { offsetLeft: x, offsetWidth: w } = c.e; this.ring.style.left = `${x}px`; this.ring.style.width = `${w}px`; if (this.ringed !== c.e) this.ring.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" overflow="visible"><path d="${RINGS[i % 3]}"/></svg>`; this.ringed = c.e; this.roll(this.strip.clientWidth / 2 - x - w / 2, quiet);
  }
  private ringed: HTMLElement | null = null;
  private roll(to: number, quiet: boolean): void {
    const last = this.cells[this.cells.length - 1]?.e, long = last ? last.offsetLeft + last.offsetWidth : 0, room = this.strip.clientWidth, edge = 3.4 * this.u; this.wind = long + edge * 2 <= room ? (room - long) / 2 : clamp(to, room - long - edge, edge); this.reel.classList.toggle('quick', quiet); this.reel.style.transform = `translateX(${Math.round(this.wind)}px)`;
  }
  /** The small pictures are out of date: the chosen one first, then its neighbours. */
  private stale(): void { const i = Math.max(0, this.cells.findIndex((c) => c.o.id === this.chosen)); this.todo = this.cells.filter((c) => c.pic).sort((a, b) => Math.abs(this.cells.indexOf(a) - i) - Math.abs(this.cells.indexOf(b) - i)); this.fresh = true; }
  private tiny(): void {
    const c = this.todo.shift(); if (!c?.pic) return; const { p } = this, id = c.o.id, what: Taste = this.dial === 'film' ? { film: id, close: 0.7 } : this.dial === 'lens' ? { lens: id } : this.dial === 'focus' ? { focus: id } : this.dial === 'face' ? { face: id as FaceId, close: 0.5 } : { company: id };
    if (this.dial === 'frame') {
      const f = frameById(id), film = this.ownFilm ? p.film : f.film ?? 'was', small = el<HTMLCanvasElement>('canvas', { width: 176, height: Math.round(176 / (f.hole ? f.hole[2] / f.hole[3] : 176 / 108)) }); if (!p.taste({ film, close: f.size ? 0.8 : 0 }, small)) { this.todo.push(c); return; }
      const x = c.pic.getContext('2d')!; x.clearRect(0, 0, 176, 108); if (!f.size) { x.drawImage(small, 0, 0, 176, 108); } else { const k = Math.min(168 / f.size[0], 102 / f.size[1]), w = f.size[0] * k * 2, o = f.words === this.frame.words ? this.line : f.words ? lines(f.words, p.facts(), used)[0] : this.line, done = mount(f, { ...this.sheet(), line: o }, w, small); x.imageSmoothingQuality = 'high'; x.drawImage(done, (176 - w / 2) / 2, (108 - done.height / 2) / 2, w / 2, done.height / 2); }
    } else if (!p.taste(what, c.pic)) { this.todo.push(c); return; }
    c.e.classList.add('in');
  }

  // ----------------------------------------------------------------------------------------------- the picture's place

  private sheet(): Sheet { return { facts: this.p.facts(), line: this.line, no: this.no, date: this.date }; }
  /** In the middle of what the dials leave free, or everywhere. */
  private fit(): void {
    if (!this.el.isConnected) return; // nothing has a size yet
    const W = innerWidth, H = innerHeight, u = (this.u = parseFloat(document.documentElement.style.fontSize) || 15), f = this.frame, tall = W / H < 1.02, touch = this.ui.nav.device.kind === 'touch'; let b: Box; this.el.classList.toggle('tall', tall);
    if (this.hid) { const m = f.size ? 1.2 * u : 0; b = [m, m, W - 2 * m, H - 2 * m]; }
    else if (tall) b = [1.6 * u, 1.6 * u, W - 3.2 * u, this.left.offsetTop - (touch ? 7.4 : 3.4) * u]; else { const x0 = this.left.offsetLeft + this.left.offsetWidth + 1.8 * u, x1 = this.right.offsetLeft - 1.8 * u; b = [x0, 1.8 * u, x1 - x0, this.strip.offsetTop - (touch ? 5.8 : 3.2) * u]; } // fingers read what is said between picture and film
    const ratio = f.size ? f.size[0] / f.size[1] : this.hid ? W / H : tall ? clamp(b[2] / b[3], 0.62, 1.8) : clamp(W / H, 1.25, 2.05), w = Math.min(b[2], b[3] * ratio), h = w / ratio; this.goal = [b[0] + (b[2] - w) / 2, b[1] + (b[3] - h) / 2, w, h]; this.paint(); this.mark(true);
  }
  /** Paints the frame, in the size it is going to have. */
  private paint(): void {
    const f = this.frame, { paper, mat } = this; paper.style.display = f.size ? '' : 'none'; mat.style.display = f.size ? 'none' : ''; if (f.size) mount(f, this.sheet(), this.goal[2] * Math.min(2, devicePixelRatio), null, paper); this.placed = '';
  }
  private place(dt: number): void {
    const { rect: r, goal: g, frame: f, p } = this, k = damp(12, dt); let off = 0; for (let i = 0; i < 4; i++) { r[i] += (g[i] - r[i]) * k; off = Math.max(off, Math.abs(g[i] - r[i])); } if (off < 0.6) for (let i = 0; i < 4; i++) r[i] = g[i];
    const now = `${r.map((v) => v.toFixed(1))}|${f.id}`; if (now === this.placed) return; this.placed = now; const s = f.size ? r[2] / f.size[0] : 1, h: Box = f.hole ? [r[0] + f.hole[0] * s, r[1] + f.hole[1] * s, f.hole[2] * s, f.hole[3] * s] : [...r]; this.hole = h;
    p.view.x = h[0] / innerWidth; p.view.y = h[1] / innerHeight; p.view.w = h[2] / innerWidth; p.view.h = h[3] / innerHeight; const at = (e: HTMLElement, b: Box): void => { const z = e.style; z.left = `${b[0]}px`; z.top = `${b[1]}px`; z.width = `${b[2]}px`; z.height = `${b[3]}px`; };
    at(this.finder, h); at(this.mat, r); at(this.paper, r); const [x, y, w, hh] = h.map((v) => v.toFixed(1)); this.table.style.clipPath = `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0ZM${x} ${y}h${w}v${hh}h-${w}Z")`;
  }
  private hide(on: boolean): void { if (on === this.hid) return; this.hid = on; this.el.classList.toggle('bare', on); this.ui.host.sfx(on ? 'uiSelect' : 'uiBack'); rename(this.hideHint, on ? 'Show' : 'Hide all this'); this.fit(); this.wake(); }
  private wake(): void { this.chipT = 2.6; }
  private home(): void { this.p.home(); this.ui.host.sfx('uiSelect'); }
  private next(): void { if (!this.many) return; this.p.next(1); this.ui.host.sfx('whoosh'); }

  // ------------------------------------------------------------------------------------------------------- hands

  event(e: NavEvent): boolean {
    if (this.busy) return true; // the shutter is open: nobody walks off now
    const pad = e.from.kind === 'gamepad'; if (e.target) return true; // clicks are looked after where they land
    if (e.key === 'ok') this.shoot(); else if (e.key === 'back' || e.key === 'start') { if (this.hid && e.key === 'back') this.hide(false); else this.leave(); } else if (e.key === 'x') this.hide(!this.hid); else if (e.key === 'y') this.next();
    else if (!pad) { if (e.key === 'l' || e.key === 'r') this.step(e.key === 'l' ? -1 : 1); } // the arrows walk (press, below)
    else { const n = { up: 12, down: 13, left: 14, right: 15 }[e.key as 'up']; if (n && e.from.kind === 'gamepad' && pads()[e.from.index]?.buttons[n]?.pressed) { if (n < 14) { if (!e.repeat) this.turn(n === 12 ? -1 : 1); } else this.step(n === 14 ? -1 : 1); } } // the cross turns the dials, the stick walks
    return true;
  }
  private press = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === '+' || e.key === '=') this.keys.add('Equal'); else if (e.key === '-') this.keys.add('Minus'); this.keys.add(e.code); if (e.repeat) return;
    if (e.code === 'Tab') this.turn(e.shiftKey ? -1 : 1); else if (e.code === 'KeyH' || e.code === 'Home') this.home(); else if (e.code === 'KeyT') this.shuffle(); else if (/^Digit[1-7]$/.test(e.code)) this.turn(DIALS[+e.code[5] - 1][0]);
  };
  private down = (e: PointerEvent): void => { this.glass.setPointerCapture(e.pointerId); this.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.moved = this.fingers.size > 1 ? 99 : 0; this.walking = e.button > 0 || e.shiftKey; };
  private move = (e: PointerEvent): void => {
    const f = this.fingers.get(e.pointerId), H = this.hole[3], { p } = this; if (!f) { this.wake(); return; } const dx = e.clientX - f.x, dy = e.clientY - f.y; this.moved += Math.hypot(dx, dy);
    if (this.fingers.size === 1) { f.x = e.clientX; f.y = e.clientY; if (this.moved < 5) return; if (this.walking) p.shove(dx / H, dy / H); else p.drag(dx / H, dy / H); return; }
    const [a, b] = [...this.fingers.values()], look = (): [number, number, number, number] => [(a.x + b.x) / 2, (a.y + b.y) / 2, Math.hypot(a.x - b.x, a.y - b.y), Math.atan2(b.y - a.y, b.x - a.x)], was = look(); f.x = e.clientX; f.y = e.clientY; const now = look(); // what is between two fingers moves, grows and tilts with them
    p.shove((now[0] - was[0]) / H, (now[1] - was[1]) / H); if (was[2] > 20) { p.closer(Math.log(now[2] / was[2]) * 1.1); const by = now[3] - was[3]; if (Math.abs(by) < 1) p.twist(by); if (Math.abs(by) > 0.004) this.levelT = 0.9; }
  };
  private up = (e: PointerEvent): void => {
    const f = this.fingers.get(e.pointerId); this.fingers.delete(e.pointerId); if (!f || this.moved > 7 || e.type === 'pointercancel') return; this.wake(); if (this.walking || (this.hid && e.pointerType === 'touch' && this.chipT < 2)) return;
    const [x, y, w, h] = this.hole, a = (e.clientX - x) / w, b = (e.clientY - y) / h; if (a > 0 && a < 1 && b > 0 && b < 1) { this.p.point(a, b); this.cornersT = 1.2; if (this.p.focus === 'all') { this.p.focus = 'cat'; if (this.dial === 'focus') this.mark(); } this.ui.host.sfx('uiMove'); }
  };

  /** Everything that is held down, on all devices at once. */
  private steer(): void {
    const K = this.keys, on = (a: string, b = ''): number => (K.has(a) || K.has(b) ? 1 : 0), w = { x: on('KeyD') - on('KeyA'), z: on('KeyW') - on('KeyS'), y: on('KeyR') - on('KeyF'), yaw: on('ArrowRight') - on('ArrowLeft'), pitch: on('ArrowUp') - on('ArrowDown'), roll: on('KeyZ') - on('KeyV'), zoom: on('Equal', 'NumpadAdd') - on('Minus', 'NumpadSubtract') }, slow = K.has('ShiftLeft') || K.has('ShiftRight') ? 0.35 : 1;
    for (const p of pads()) {
      if (!p?.connected) continue; const s = (i: number): [number, number] => { const x = p.axes[i] ?? 0, y = p.axes[i + 1] ?? 0, l = Math.hypot(x, y); if (l < 0.16) return [0, 0]; const k = ((Math.min(1, l) - 0.16) / 0.84) ** 1.7 / l; return [x * k, y * k]; }, b = (i: number): number => p.buttons[i]?.value ?? 0, [x, y] = s(0), [u, v] = s(2);
      w.x += x; w.z -= y; w.yaw += u; w.pitch -= v; w.zoom += b(7) - b(6); w.roll += b(4) - b(5); const was = this.padWas.get(p.index) ?? [], now = [10, 11].map((i) => !!p.buttons[i]?.pressed); if (now[0] && !was[0] && was.length) this.home(); if (now[1] && !was[1] && was.length) this.shuffle(); this.padWas.set(p.index, now);
    }
    for (const k in w) w[k as 'x'] = clamp(w[k as 'x'], -1, 1) * (k === 'zoom' ? 1 : slow); this.p.steer(w); if (w.zoom) this.mmT = 1; if (w.roll) this.levelT = 0.9; if (w.x || w.y || w.z || w.yaw || w.pitch) this.cornersT = Math.max(this.cornersT, 0.7);
  }

  update(dt: number): void {
    const { p, finder } = this; this.steer(); this.place(dt); this.chipT -= dt; this.cornersT -= dt; this.mmT -= dt; this.chip.classList.toggle('on', this.hid && this.chipT > 0 && !this.busy); this.glass.classList.toggle('blind', this.hid && this.chipT <= 0);
    if (p.jumped) this.lid.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in' });
    if (p.lens !== this.lens) { this.lens = p.lens; if (this.dial === 'lens') { this.mark(); const o = LENSES.find((l) => l.id === p.lens); if (o) this.tell(o); else this.foot.say('Somewhere in between.'); } }
    if (p.news !== this.news) { this.news = p.news; this.cat(); if (this.frame.words && this.about !== p.subject) { this.words(); this.paint(); } this.mark(); this.stale(); }
    if (p.still === 0) this.at = 0; else if (this.at === 0 && p.still > 0.3) { this.at = 1; this.stale(); } // everything stands still again: new small pictures
    if (p.still > 0.3 && this.todo.length && !this.hid && !this.busy) this.tiny();
    // the marks on the ground glass: only while something is moving
    const face = this.cornersT > 0 ? p.face01() : null; finder.classList.toggle('sharp', !!face); if (face) { const z = this.corners.style, d = clamp(face.r * 2, 0.08, 1.2) * this.hole[3]; z.width = z.height = `${d}px`; z.transform = `translate(${face.x * this.hole[2] - d / 2}px, ${face.y * this.hole[3] - d / 2}px)`; }
    const t = p.tilt; if (Math.abs(t - this.tilted) > 1e-4) { this.tilted = t; this.level.style.setProperty('--t', `${(t * 180) / Math.PI}deg`); this.level.classList.toggle('true', Math.abs(t) < 1e-3); } this.levelT -= dt; finder.classList.toggle('tilting', this.levelT > 0);
    finder.classList.toggle('zooming', this.mmT > 0); if (this.mmT > 0 && p.millimetres !== this.lastLens) { this.lastLens = p.millimetres; this.mm.textContent = `${p.millimetres} mm`; }
  }
  private lens = 'eye'; private tilted = 0; private levelT = 0;
  /** Who it is about. */
  private cat(): void {
    const { p, ui } = this, id = p.cats[p.subject]; if (this.who.dataset.cat === id) return; this.who.dataset.cat = id; const c = catById(id);
    this.who.replaceChildren(plate(el(`div.pola${this.many ? '' : '.only'}`, { onclick: () => this.next() }, tape('', 541), el('div.ph', { html: catHead(id, { bust: true, close: true }) }), el(`div.d${c.name.length > 9 ? '.long' : ''}`, null, fit(c.name))), { seed: 540, cut: 0.14, r: 0.25, ink: 0.24 }), this.many ? el('div.nx', { onclick: () => this.next() }, glyph(ui, 'y'), 'Next cat') : ''); replay(this.who.firstElementChild!, 'land');
  }

  // ---------------------------------------------------------------------------------------------------- the shutter

  private shoot(): void {
    if (this.busy) return; this.busy = true; const { ui } = this, bright = ui.save.settings.flashes; ui.host.sfx('camera'); replay(this.right.querySelector('.cap')!, 'down'); this.flash.style.background = bright ? '#fff' : INK; this.flash.style.opacity = '1';
    setTimeout(() => void this.expose().catch(() => { this.busy = false; this.flash.style.opacity = '0'; this.foot.say('That one did not come out. The film may have been a biscuit.'); ui.deny(null); }), 60); // the screen turns white first: nobody sees how long it really takes
  }
  private async expose(): Promise<void> {
    const { p, frame: f, ui } = this, s = this.sheet(); await ready(f, s); const [fw, fh] = f.size ?? [this.hole[2], this.hole[3]], long = clamp(2 * Math.max(innerWidth, innerHeight), 2560, ui.save.settings.quality === 'low' ? 2560 : 3840), k = Math.min(long / Math.max(fw, fh), Math.max(2560 / Math.max(fw, fh), Math.sqrt((long * long * 0.5625) / (fw * fh)))), W = Math.round(fw * k), H = Math.round(fh * k);
    const photo = f.hole ? p.shoot(Math.round(f.hole[2] * k), Math.round(f.hole[3] * k)) : p.shoot(W, H), out = f.size ? mount(f, s, W, photo) : photo; if (photo !== out) photo.width = 0;
    const large = shrink(out, W, H, 1600), small = shrink(large, large.width, large.height, 480), shown = Math.min((innerWidth * 0.72) / W, (innerHeight * 0.84) / H, 1) * Math.min(2, devicePixelRatio), { facts } = s; let png: Promise<Blob> | null = null, post: Promise<Blob> | null = null; this.no++;
    const filed = Album.open().then(async (a) => a && a.add({ at: Date.now(), cat: facts.id, name: facts.cat, track: facts.trackId, words: f.words ? this.line.text : '', film: p.film, frame: f.id, w: large.width, h: large.height, thumb: await blobOf(small, 'image/jpeg', 0.82) }, await blobOf(large, 'image/jpeg', 0.87)));
    ui.push(new Developed(ui, { view: shrink(out, W, H, Math.max(W, H) * shown), w: W, h: H, bare: !f.size, name: fileName(facts.cat, facts.track), file: () => (png ??= pngOf(out)), png: () => pngOf(out, 2560) /* chats like pictures a little smaller than walls do */, post: () => (post ??= blobOf(shrink(out, W, H, 2560), 'image/jpeg', 0.92)), drop: () => { out.width = 0; } }, small, filed));
  }
}
const pads = (): readonly (Gamepad | null)[] => { try { return navigator.getGamepads?.() ?? []; } catch { return []; } };
