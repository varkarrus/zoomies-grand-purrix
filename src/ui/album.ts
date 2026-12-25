// Photographs, once they have been taken: one of them large on the table with everything that can be done to it, and the page of the scrapbook they are kept on.
import { Album, ROOM, type Photo } from '../core/album.ts';
import { catById } from '../cats/roster.ts';
import { INFO } from '../track/infos.ts';
import './album.css';
import { el, pic, replay } from './dom.ts';
import { sign } from './icons.ts';
import { blobOf, canCopy, canSend, copy, fileName, save, send } from './keep.ts';
import { backdrop, button, footer, hint, Screen, tape } from './kit.ts';
import { focusable, type NavEvent } from './nav.ts';
import { plate } from './plate.ts';
import type { UI } from './ui.ts';

/** A picture on the table. `file`: what is saved, `png`: what is copied, `post`: what is sent, as light as pictures on their way through the air should be. */
export interface Shot { view: HTMLCanvasElement | HTMLImageElement; w: number; h: number; /** Without a frame of its own. */ bare: boolean; name: string; file(): Promise<Blob>; png(): Promise<Blob>; post(): Promise<Blob>; /** Large pictures are heavy, and the browser is slow to notice that nobody needs them any more. */ drop?(): void }

const ADMIRED = ['Nobody asked for that. Everybody liked it.', 'It came out well. The cat says it was the cat.', 'One for the wall. One for the sofa, later.', 'This will be brought up at birthdays.', 'Art. Possibly evidence.', 'The other cats would like a copy. They will not say why.', 'Sharp. The picture, too.', 'Send it to somebody who needs a cat today.', 'It never looked this good in real life. It looked fluffier.', 'Nine out of ten lives would do that again.'];

/** A picture, large, and what can be done with it. */
export abstract class OnTable extends Screen {
  protected foot: ReturnType<typeof footer>; protected list = el('nav.list', { 'data-wrap': 'y' }); protected spot = el('div.spot'); protected shot!: Shot; private name = tape('', 71); private busy = false;
  constructor(ui: UI, cls: string, say: string, back: string) {
    super(ui, `ontable.${cls}`); this.foot = footer(ui, say, hint(ui, 'ok', 'Choose'), hint(ui, 'back', back)); this.el.append(backdrop('#231842', '#2b1f4e', '#1b1236'), this.spot, el('div.label', null, this.name), this.list, this.foot.root);
  }
  first(): HTMLElement | null { return this.list.querySelector('[data-f]'); }

  /** Puts a picture down. */
  protected lay(s: Shot): void {
    this.shot = s; this.name.lastChild!.nodeValue = s.name; s.view.className = 'print'; s.view.style.setProperty('--a', String(s.w / s.h)); this.spot.classList.toggle('bareprint', s.bare); this.spot.replaceChildren(s.view);
  }
  protected deed(label: string, i: number, color: string, ok: () => void): HTMLElement {
    const e = button('opt-btn.al', { ok, sound: null, focus: () => this.moved(e) }, { seed: 80 + i, cut: 0.3 }, el('span.d', null, label)); e.setAttribute('style', `--r:${[-1.4, 1, -0.7, 1.3, -1][i % 5]}deg;--c:${color};--i:${i + 1}`); return e;
  }
  /** The focus is somewhere else now. */
  protected moved(_to: HTMLElement): void {}
  /** Saving, copying and, where there is somebody to send it to, sending. */
  protected deeds(): HTMLElement[] {
    const { host } = this.ui, run = (label: string, i: number, color: string, f: () => Promise<string>, sorry: string): HTMLElement => { const e = this.deed(label, i, color, () => { if (this.busy) return; this.busy = true; host.sfx('uiSelect'); this.foot.say('One moment.'); f().then((s) => { this.foot.say(s); host.sfx('unlock'); replay(e, 'bump'); }, () => { this.foot.say(sorry); this.ui.deny(e); }).finally(() => { this.busy = false; }); }); return e; };
    return [
      run('Save', 0, '#41cf69', async () => save(await this.shot.file(), this.shot.name), 'That did not work. Nobody knows why, and one of us is washing.'),
      ...(canSend() && this.ui.nav.device.kind === 'touch' ? [run('Send', 1, '#ff7eb6', () => this.shot.post().then((b) => send(b, this.shot.name.replace(/\.png$/, '.jpg'))).then(() => 'Off it goes.'), 'Not sent, then.')] : []),
      ...(canCopy ? [run('Copy', 2, '#38b6ff', () => copy(this.shot.png()).then(() => 'Copied. Paste it wherever somebody deserves it.'), 'This browser would not let go of it. Try saving.')] : []),
    ];
  }
}

/** Straight after the shutter: the picture lies there, and a small copy goes into the scrapbook. */
export class Developed extends OnTable {
  private book: HTMLElement; private count = el('span.d'); private note = el('small', null, 'in the scrapbook'); private filed: Promise<boolean | null>; private thumb: HTMLCanvasElement; private gone = false;
  /** `filed`: whether it found a place in the album; null if there is no album. */
  constructor(ui: UI, shot: Shot, thumb: HTMLCanvasElement, filed: Promise<boolean | null>) {
    super(ui, 'fresh', ADMIRED[Math.floor(Math.random() * ADMIRED.length)], 'Again'); this.thumb = thumb; this.filed = filed; this.lay(shot); this.list.append(...this.deeds(), this.deed('Again', 4, '#ffd23f', () => this.back()));
    this.book = plate(el('div.book.ar', null, pic(sign('camera')), el('span', null, this.count, this.note)), { seed: 88, cut: 0.25 }); this.el.append(this.book);
  }
  shown(): void {
    if (this.ui.nav.device.kind === 'touch') setTimeout(() => { if (!this.gone) void this.shot.post().catch(() => undefined); }, 1500); // phones only send what is ready when the finger comes down
    void Album.open().then(async (a) => {
      const ok = await this.filed.catch(() => null); if (this.gone) return; if (!a || ok === null) { this.note.textContent = 'not kept, only saved'; this.count.textContent = '-'; return; } const n = await a.count(); if (this.gone) return;
      if (!ok) { this.count.textContent = String(n); this.note.textContent = 'and no room left'; this.foot.say('The scrapbook is full, and all of it is pinned. Save this one.'); return; } this.count.textContent = String(n - 1); this.fly(n);
    }).catch(() => undefined);
  }
  hidden(): void { this.gone = true; }
  back(): void { this.ui.host.sfx('uiBack'); this.ui.back(); this.shot.drop?.(); }
  event(e: NavEvent): boolean { if (e.key === 'back' || e.key === 'start') { this.back(); return true; } return e.key === 'left' || e.key === 'right'; }

  private fly(n: number): void {
    const from = this.shot.view.getBoundingClientRect(), to = this.book.getBoundingClientRect(), t = this.thumb, w = from.width * 0.5, h = (w * t.height) / t.width, x0 = from.x + from.width / 2 - w / 2, y0 = from.y + from.height / 2 - h / 2, k = (to.height * 0.7) / Math.max(w, h);
    t.className = 'flying'; t.style.width = `${w}px`; t.style.height = `${h}px`; this.el.append(t); const end = `translate(${to.x + to.width * 0.24 - w / 2}px, ${to.y + to.height / 2 - h / 2}px) scale(${k}) rotate(14deg)`;
    const a = t.animate([{ transform: `translate(${x0}px, ${y0}px) scale(1) rotate(-3deg)`, opacity: 0 }, { transform: `translate(${x0}px, ${y0 - h * 0.12}px) scale(1.08) rotate(2deg)`, opacity: 1, offset: 0.24, easing: 'cubic-bezier(.5, 0, .8, .4)' }, { transform: end, opacity: 1, offset: 0.94 }, { transform: end, opacity: 0 }], { duration: 760, delay: 420, fill: 'both' });
    a.onfinish = () => { t.remove(); if (this.gone) return; this.count.textContent = String(n); replay(this.book, 'bump'); this.ui.host.sfx('pageTurn'); };
  }
}

// ------------------------------------------------------------------------------------------------------ the page

const when = (at: number): string => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const trackName = (id: string): string => INFO[id as keyof typeof INFO]?.name ?? 'Somewhere';
const named = (p: Photo): string => p.name ?? catById(p.cat).name;
const about = (p: Photo): string => `${named(p)}, ${trackName(p.track)}, ${when(p.at)}.${p.words ? ` ${p.words}${/[.?!]$/.test(p.words) ? '' : '.'}` : ''}`;

/** One from the album. Left and right turn to the neighbours. */
class Kept extends OnTable {
  private all: Photo[]; private i: number; private album: Album; private url = ''; private turn = 0; private pin: HTMLElement; private bin: HTMLElement; private sure = false; private done: (i: number, changed: boolean) => void; private changed = false; private pages = el('span.d');
  constructor(ui: UI, album: Album, all: Photo[], i: number, done: (i: number, changed: boolean) => void) {
    super(ui, 'kept', '', 'Back'); this.album = album; this.all = all; this.i = i; this.done = done;
    this.pin = this.deed('Pin', 3, '#ffd23f', () => { const p = this.all[this.i]; this.changed = true; void this.album.pin(p, !p.pinned).catch(() => undefined); ui.host.sfx('uiToggle'); this.pinned(); this.foot.say(p.pinned ? 'Pinned. This one stays, whatever happens.' : 'Unpinned. It will make room when the time comes.'); });
    this.bin = this.deed('Throw away', 4, '#8f7fd0', () => this.drop()); this.list.append(...this.deeds(), this.pin, this.bin); const go = (d: 'left' | 'right'): HTMLElement => el('div.turn', { onclick: () => this.go(d === 'left' ? -1 : 1), html: sign(d) }); if (all.length > 1) this.el.append(el('div.pager', null, go('left'), this.pages, go('right'))); void this.open(0);
  }
  private async open(dir: number): Promise<void> {
    const p = this.all[this.i], n = ++this.turn, blob = await this.album.print(p.id).catch(() => undefined), img = new Image(); if (n !== this.turn || !blob) return; const url = URL.createObjectURL(blob); img.src = url; await img.decode().catch(() => undefined); if (n !== this.turn) { URL.revokeObjectURL(url); return; }
    if (this.url) URL.revokeObjectURL(this.url); this.url = url; this.pinned();
    this.lay({ view: img, w: p.w, h: p.h, bare: p.frame === 'none', name: fileName(named(p), trackName(p.track), 'jpg'), file: async () => blob, post: async () => blob, png: async () => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d')!.drawImage(img, 0, 0); return blobOf(c); } });
    if (dir) img.animate([{ translate: `${dir * 9}rem 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.15, .9, .3, 1)' }); this.foot.say(about(p)); this.pages.textContent = `${this.i + 1} of ${this.all.length}`;
  }
  private pinned(): void { const on = this.all[this.i].pinned; this.pin.querySelector('.d')!.textContent = on ? 'Unpin' : 'Pin'; this.spot.classList.toggle('pinned', on); }
  private go(d: number): void { if (this.all.length < 2) return; this.unsure(); this.i = (this.i + d + this.all.length) % this.all.length; this.ui.host.sfx('pageTurn'); void this.open(d); }
  protected moved(to: HTMLElement): void { if (to !== this.bin) this.unsure(); }
  private unsure(): void { if (!this.sure) return; this.sure = false; this.bin.querySelector('.d')!.textContent = 'Throw away'; this.foot.say(about(this.all[this.i])); }
  private drop(): void {
    const { host } = this.ui; if (!this.sure) { this.sure = true; this.bin.querySelector('.d')!.textContent = 'Really?'; this.foot.say('It will not come back. Cats do, pictures do not.'); host.sfx('uiToggle'); return; }
    this.sure = false; this.changed = true; void this.album.drop(this.all[this.i].id).catch(() => undefined); this.all.splice(this.i, 1); host.sfx('knockPaper'); if (!this.all.length) { this.back(); return; } this.bin.querySelector('.d')!.textContent = 'Throw away'; this.i %= this.all.length; void this.open(1);
  }
  event(e: NavEvent): boolean { if (e.key === 'left' || e.key === 'l') { this.go(-1); return true; } if (e.key === 'right' || e.key === 'r') { this.go(1); return true; } if (e.key === 'back' || e.key === 'start') { this.ui.host.sfx('uiBack'); this.back(); return true; } return false; }
  back(): void { this.turn++; this.ui.back(); this.done(this.i, this.changed); }
  hidden(): void { const u = this.url; this.url = ''; if (u) setTimeout(() => URL.revokeObjectURL(u), 400); }
}

/** The page "Photographs" of the scrapbook. */
export function photographs(ui: UI, say: (s: string) => void, offer: (what: string | null) => void): HTMLElement {
  const root = el('div.ph-page'); say('Photographs. One moment, somebody is sitting on them.');
  const empty = (head: string, line: string): void => { root.replaceChildren(el('div.ph-none', null, el('div.corners', null, el('i'), el('i'), el('i'), el('i'), pic(sign('camera'))), el('p.d', null, head), el('p', null, line))); };
  const fill = async (at = -1): Promise<void> => {
    const album = await Album.open(), left = (): boolean => at < 0 && !root.isConnected; if (left()) return; if (!album) { empty('No album here', 'This browser does not keep pictures. Taking and saving them works all the same.'); say('This browser does not keep pictures.'); return; }
    const all = await album.all().catch((): Photo[] => []), n = all.length; if (left()) return;
    if (!n) { empty('Nothing here yet', 'Pause a race and choose "Take a picture". The world will hold still for you. It is the only time it does.'); say('Every race is full of pictures. Nobody has looked yet.'); return; }
    const cols = n <= 4 ? n : n <= 6 ? 3 : n <= 8 ? 4 : n <= 15 ? 5 : n <= 24 ? 6 : n <= 32 ? 8 : 10, line = `${n} of ${ROOM}. The oldest make room for new ones, except the pinned ones.`; say(line);
    const cells = all.map((p, i) => { const u = URL.createObjectURL(p.thumb), free = (): void => URL.revokeObjectURL(u); return focusable(el(`div.ph-one.a${p.pinned ? '.pinned' : ''}${p.frame === 'none' ? '.bare' : ''}`, { style: `--r:${(((i * 47) % 9) - 4) * 0.7}deg;--i:${Math.min(i, 20)};--a:${p.w / p.h}` }, el('img', { src: u, onload: free, onerror: free, alt: '' })),
      { focus: () => { say(about(p)); offer('Look'); }, ok: () => ui.push(new Kept(ui, album, all, i, (k, changed) => { const go = (): void => { const c = root.querySelectorAll<HTMLElement>('.ph-one')[k]; ui.quietly(() => ui.nav.focus(c ?? null)); }; if (changed) void fill(k).then(go); else go(); })), sound: 'pageTurn' }); });
    root.replaceChildren(el('div.ph-wall', { style: `--cols:${cols};--rows:${Math.ceil(n / cols)}`, 'data-wrap': 'both' }, ...cells));
  };
  void fill(); return root;
}
