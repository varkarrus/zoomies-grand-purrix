// Every button press of a race. The simulation always does the same with the same presses, so this is all it takes to show a race again.
// And because somebody was there the first time, the cameras know where to stand before anything happens.
import * as THREE from 'three';
import type { CatInput, SimEvent } from '../core/types.ts';
import type { RaceSim } from '../sim/race.ts';

/** Something worth a camera of its own. */
export interface Moment { t: number; cat: number; pos: THREE.Vector3; worth: number }

/** What the audience at home wants to see, from the point of view of the star. 0 = nothing special. */
function worth(e: SimEvent, star: (cat: number) => boolean): { cat: number; w: number } | null {
  if (e.t === 'hit') return star(e.cat) ? { cat: e.cat, w: e.by === 'bump' ? 2 : 6 } : e.from >= 0 && star(e.from) && e.by !== 'bump' ? { cat: e.cat, w: 7 } : null; // the one who gets it is the one to look at
  if (!('cat' in e) || !star(e.cat)) return null; const w = ((): number => {
    switch (e.t) {
      case 'finish': return 10;
      case 'mantle': return e.perfect ? 5 : 0;
      case 'overtake': return e.place === 1 ? 6 : e.place <= 3 ? 3 : 1;
      case 'zoomies': return e.on ? 5 : 0;
      case 'splash': case 'fall': case 'block': return 5;
      case 'jump': return e.kind === 'kick' || e.kind === 'wall' ? 3.5 : e.kind === 'super' ? 3 : 0;
      case 'trick-land': return e.idle ? 0.5 : e.ok ? 2.5 : 4;
      case 'bounce': return 3;
      case 'glide': return e.on ? 2 : 0;
      case 'drift-end': return e.tier === 3 ? 2 : 0;
      default: return 0;
    }
  })(); return w ? { cat: e.cat, w } : null;
}

export class Tape {
  readonly cats: readonly number[];
  private a = new Float32Array(1 << 15); private n = 0; private at = 0; private seen: Moment[] = [];
  constructor(cats: readonly number[]) { this.cats = cats; }

  /** Takes down what the players press in this step, and rounds it to what will be played back. */
  write(inputs: Record<number, CatInput>): void {
    if (this.n + this.cats.length * 4 > this.a.length) { const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; }
    for (const c of this.cats) { const i = inputs[c], a = this.a, n = this.n; a[n] = i.throttle; a[n + 1] = i.brake; a[n + 2] = i.steer; a[n + 3] = (i.jump ? 1 : 0) | (i.drift ? 2 : 0) | (i.item ? 4 : 0) | (i.zoomies ? 8 : 0) | (i.lookBack ? 16 : 0); i.throttle = a[n]; i.brake = a[n + 1]; i.steer = a[n + 2]; this.n += 4; }
  }
  /** Remembers what was worth seeing. */
  note(e: SimEvent, race: RaceSim): void { const m = worth(e, (c) => this.cats.includes(c)); if (m && race.time > 1) this.seen.push({ t: race.time, cat: m.cat, pos: race.cats[m.cat].pos.clone(), worth: m.w }); }

  rewind(): void { this.at = 0; }
  /** The presses of the next step. After the last one everybody stays on the pedal. */
  read(inputs: Record<number, CatInput>): void {
    for (const c of this.cats) { const i = inputs[c], a = this.a, n = this.at; if (n >= this.n) return; const b = a[n + 3]; i.throttle = a[n]; i.brake = a[n + 1]; i.steer = a[n + 2]; i.jump = (b & 1) > 0; i.drift = (b & 2) > 0; i.item = (b & 4) > 0; i.zoomies = (b & 8) > 0; i.lookBack = (b & 16) > 0; this.at += 4; }
  }
  /** The best moments, in order, never two at once. */
  best(): Moment[] {
    const out: Moment[] = []; for (const m of [...this.seen].sort((x, y) => y.worth - x.worth || x.t - y.t)) if (m.worth >= 2 && !out.some((o) => Math.abs(o.t - m.t) < 5.5)) out.push(m); return out.sort((x, y) => x.t - y.t);
  }
}
