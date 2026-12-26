// Kitten School: the cards that explain one move at a time. A card stays until the kitten has done what it says (and says so) or walks
// into the next lesson. {jump}, {drift}, ... in the text become pictures of the player's own keys or buttons.
import type { Action } from '../core/save.ts';
import type { SimEvent } from '../core/types.ts';
import type { RacerView } from './racer.ts';
import { el, pic, type Child } from '../ui/dom.ts';
import { sign, type SignName } from '../ui/icons.ts';
import { deed } from '../ui/kit.ts';
import { plate } from '../ui/plate.ts';
import type { UI } from '../ui/ui.ts';

interface Lesson { head: string; line: string; praise: string; icon?: SignName; done(e: SimEvent, r: RacerView): string | boolean | void; watch?(r: RacerView, t: number): boolean }

const LESSONS: Record<string, Lesson> = {
  run: { head: 'Running', line: 'Hold {go} to run and steer with {steer}. You are a cat. Most of this you already know.', praise: 'Four legs. All of them working.', done: () => false, watch: (r, t) => t > 2.5 && r.cat.speed > 22 },
  drift: { head: 'Claw-drift', line: 'Just before the corner, hold {drift} and steer in. You slide first, then the claws bite. Sparks go blue, orange, pink. Let go to shoot off.', praise: 'That was the carpet, but never mind.', done: (e) => (e.t === 'drift-end' ? (e.tier > 0 ? true : 'Good start. Hold on until there are sparks.') : false) },
  jump: { head: 'Leaping', line: 'Press {jump}. A tap is a hop, holding it is a proper leap.', praise: 'Off the ground on purpose. Excellent.', done: (e) => e.t === 'jump' },
  trick: { head: 'Showing off', line: 'Leap off something high and press {jump} again at once for a flip. Finish it before you land and you get a boost.', praise: 'Nobody asked for that. Everybody liked it.', done: (e) => (e.t === 'trick-land' ? (e.ok ? (e.idle ? 'Very pretty, but the floor is not impressed. Do it off something high, like that book.' : true) : 'Press {jump} sooner, so the flip is over before the floor is.') : false) },
  vault: { head: 'The Purrfect vault', line: 'The road goes round the toy chest. Cats go over. Leap at the edge, and when the ring closes on your paws, press {jump} again.', praise: 'Purrfect. That is a technical term.', done: (e) => (e.t === 'mantle' ? (e.perfect ? true : 'Up, but slowly. Press {jump} just as the ring closes.') : false) },
  climb: { head: 'Climbing', line: 'Leap straight at anything scratchy and keep running with {go}. Speed turns into height.', praise: 'The wall is considered ruined. Well done.', done: (e) => e.t === 'climb-start' },
  wallrun: { head: 'Running on walls', line: 'Leap at a wall from the side and keep going. The scratchy ones let you run as long as you like.', praise: 'Gravity has been informed.', done: (e) => e.t === 'wall-start' },
  walljump: { head: 'Wall-kick', line: 'On the wall, press {jump} to kick off. The longer you ran, the bigger the boost.', praise: 'The wall did not see that coming.', done: (e) => e.t === 'jump' && (e.kind === 'wall' || e.kind === 'kick') },
  rail: { head: 'Balancing', line: 'Land on a rope, a wire or a fence and you stay on it by yourself. It is faster than the floor.', praise: 'Balance is just falling, but slowly.', done: (e) => e.t === 'rail-on' },
  glide: { head: 'Gliding', line: 'In the air, keep {jump} held. Spread everything. You are now a flying squirrel, socially speaking.', praise: 'The descent of a professional.', done: (e) => e.t === 'glide' && e.on, watch: (r) => r.cat.gliding && r.cat.stateT > 0.6 },
  items: { head: 'Belongings', line: 'Run through a box to find something. Use it with {item}. Hold {brake} as well, and a hairball stays behind you.', praise: 'What is theirs is also yours.', done: (e) => e.t === 'item-use' },
  zoomies: { head: 'The Zoomies', line: 'Doing cat things fills your tail, bottom left. When it is full, press {zoomies} and stop thinking.', praise: 'There is no reason. There is never a reason.', done: (e) => e.t === 'zoomies' && e.on },
  done: { head: 'School is out', line: 'That is all we know. The rest is instinct and poor judgement.', praise: '', done: () => false },
};

/** Whoever does one of these has stopped reading. */
const ACTS = new Set<SimEvent['t']>(['jump', 'trick', 'drift-start', 'item-use', 'zoomies', 'glide']);

const CSS = `
.lesson-at{position:absolute;left:0;right:0;top:1.6rem;display:flex;justify-content:center;pointer-events:none;z-index:20}
.lesson{--fill:var(--cream);color:var(--ink);width:min(48rem,58vw);padding:1.1rem 1.8rem 1.2rem;display:grid;grid-template-columns:1fr;gap:.35rem;animation:toast-in .24s var(--spring) both}
.lesson b{font-family:'Bagel Fat One',system-ui;font-weight:400;font-size:2.1rem;line-height:1.1}
.lesson p{margin:0;font-size:1.55rem;line-height:1.5;text-wrap:pretty}
.lesson .gl{display:inline-flex;vertical-align:-.45em;height:1.9em;margin:0 .1em}
.lesson .gl svg{height:1.9em;width:auto}
.lesson.good{--fill:#c9f3c0}
.lesson.good p,.lesson.good b{animation:none}
.lesson .stamp{position:absolute;right:-1.2rem;top:-1.4rem;width:5rem;height:5rem;rotate:12deg;animation:toast-in .2s var(--spring) both}
.lesson.gone{animation:toast-out .18s ease-in both}`;

export class Tutor {
  private ui: UI; private at = el('div.lesson-at'); private card: HTMLElement | null = null; private name = ''; private t = 0; private passed = false; private bye = 0; private read = 0; private patient: boolean; private style = el('style', null, CSS);
  /** How fast the world runs. A pupil on the first day gets time to read: everything holds its breath until the card has been read, or until something happens anyway. */
  pace = 1;
  /** Lessons passed so far, by name. */
  readonly learned = new Set<string>();
  constructor(ui: UI) { this.ui = ui; this.patient = !ui.save.data.seen.includes('school'); document.head.appendChild(this.style); ui.root.insertBefore(this.at, ui.root.children[1] ?? null); }

  show(name: string): void {
    const l = LESSONS[name]; if (!l || this.name === name) return; this.name = name; this.t = 0; this.passed = false; this.bye = name === 'done' ? 6 : 0;
    this.read = this.patient && name !== 'run' && name !== 'done' ? Math.min(6.6, 0.8 + l.line.split(' ').length * 0.22) : 0; // four words a second, and a glance at the keyboard
    this.put(l.head, l.line, false); this.ui.host.sfx('pageTurn');
  }

  private put(head: string, line: string, good: boolean): void {
    this.clear(); const kids: Child[] = line.split(/(\{\w+\})/).map((s) => (s.startsWith('{') ? deed(this.ui, s.slice(1, -1) as Action | 'steer') : s));
    this.card = plate(el(`div.lesson${good ? '.good' : ''}`, null, el('b', null, head), el('p', null, kids), good ? pic(sign('paw'), 'pic stamp') : null), { seed: head.length, cut: 0.25 }); this.at.appendChild(this.card);
  }
  private clear(): void { const c = this.card; this.card = null; if (!c) return; c.remove(); }
  private leave(): void { const c = this.card; this.card = null; if (!c) return; c.classList.add('gone'); setTimeout(() => c.remove(), 180); }

  /** Something the pupil did. */
  event(e: SimEvent, r: RacerView): void {
    if (e.t === 'item-get' && this.name !== 'items' && !this.learned.has('items')) this.show('items'); // whoever glides in beside the carpet misses the sign, but not the box
    const l = LESSONS[this.name]; if (!l || !this.card || this.passed || this.t < 0.4) return; if (ACTS.has(e.t)) this.read = 0; const x = l.done(e, r);
    if (x === true) this.pass(l); else if (typeof x === 'string') this.put(l.head, x, false);
  }
  private pass(l: Lesson): void { this.passed = true; this.read = 0; this.learned.add(this.name); this.bye = 2.6; if (l.praise) this.put(l.head, l.praise, true); this.ui.host.sfx('purrfect'); }

  update(dt: number, r: RacerView): void {
    const still = this.read > 0; this.read -= dt; this.pace += ((still ? 0.1 : 1) - this.pace) * (1 - Math.exp(-dt * (still ? 9 : 5)));
    const l = LESSONS[this.name]; if (!l) return; this.t += dt; if (!this.passed && this.card && l.watch?.(r, this.t)) this.pass(l);
    if (this.bye > 0 && (this.bye -= dt) <= 0) this.leave();
  }
  dispose(): void { this.at.remove(); this.style.remove(); }
}
