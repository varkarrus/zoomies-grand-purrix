// The race once more, with nothing in front of it. Opened from the results; the repeat itself is run by the game.
import { catById } from '../cats/roster.ts';
import { el, pic } from './dom.ts';
import { fit, hint, rename, Screen, tape } from './kit.ts';
import type { NavEvent } from './nav.ts';
import { takePicture } from './photo.ts';
import { plate } from './plate.ts';
import { catHead } from './portrait.ts';
import type { UI } from './ui.ts';

/** What the game has to offer for this. */
export interface Projector {
  /** Clears the stage for the repeat (and the music back for it), or hands it back to the results. */
  watch(on: boolean): void;
  /** Next speed; returns it. */
  hurry(): number;
  /** The next or previous cat to stay with. Null = the cameras decide. */
  follow(step: number): string | null;
}

const CSS = `
.watching .onair{position:absolute;left:2.4rem;top:2rem;display:flex;align-items:center;gap:1.1rem;padding:.7rem 1.7rem .8rem 1.3rem;--fill:var(--ink);color:var(--cream);font-size:1.9rem;rotate:-2deg}
.watching .onair i{width:1.15rem;height:1.15rem;border-radius:50%;background:#ff4567;animation:onair 1.3s steps(1) infinite}
@keyframes onair{50%{opacity:.15}}
.watching .star{position:absolute;left:2.6rem;top:7rem;display:flex;align-items:center;gap:.8rem}
.watching .star .hd{width:5.4rem;height:5.4rem} .watching .star .d{font-size:2.5rem}
.watching .keys{position:absolute;left:50%;bottom:2rem;translate:-50% 0;display:flex;gap:2rem;padding:1rem 2.2rem 1.1rem;--fill:var(--ink);color:var(--cream);font-size:1.3rem;transition:opacity .4s}
.watching.quiet .keys{opacity:0} .watching.quiet .hint{pointer-events:none}
@media (prefers-reduced-motion:reduce){.watching .onair i{animation:none}}`;
let styled = false;

export class Watching extends Screen {
  private p: Projector; private speed: HTMLElement; private star = el('div.star');
  private out = false; // somebody went to take a picture: the film stops, and goes on when they are back
  constructor(ui: UI, p: Projector) {
    super(ui, 'watching'); this.p = p; if (!styled) { styled = true; document.head.appendChild(el('style', null, CSS)); }
    this.speed = hint(ui, 'ok', 'Hurry up'); const next = hint(ui, 'move', 'Follow somebody'); next.dataset.key = 'right'; // mice and fingers have no arrows
    this.el.append(plate(el('div.onair.d.al', null, el('i'), 'Once more, with feeling'), { seed: 61, cut: 0.2, r: 0.8, ink: 0 }), this.star,
      plate(el('div.keys.au', null, next, this.speed, ui.host.camera ? hint(ui, 'x', 'Take a picture') : null, hint(ui, 'back', 'Enough')), { seed: 62, cut: 0.25, r: 0.9, ink: 0 }));
  }
  shown(): void { if (!this.out) this.p.watch(true); this.out = false; }
  hidden(): void { if (!this.out) this.p.watch(false); }
  /** The buttons leave when nobody touches anything. */
  update(): void { this.el.classList.toggle('quiet', this.ui.nav.idle > 4.5); }

  event(e: NavEvent): boolean {
    if (e.repeat || e.target) return true; const { host } = this.ui; // a click beside the buttons only brings them back
    if (e.key === 'left' || e.key === 'right') { this.name(this.p.follow(e.key === 'right' ? 1 : -1)); host.sfx('uiMove'); }
    else if (e.key === 'ok') { rename(this.speed, this.p.hurry() > 1 ? 'Slow down' : 'Hurry up'); host.sfx('uiToggle'); }
    else if ((e.key === 'x' || e.key === 'y') && host.camera) { this.out = true; this.out = takePicture(this.ui); }
    else if (e.key === 'back' || e.key === 'start') { host.sfx('uiBack'); this.ui.back(); }
    return true; // nothing here to walk around in
  }
  private name(id: string | null): void {
    this.star.replaceChildren(...(id ? [pic(catHead(id, { small: true, cut: true, mood: 'happy' }), 'hd'), el('span.d.o', null, fit(catById(id).name))] : [tape('The cameras decide', 63)]));
  }
}
