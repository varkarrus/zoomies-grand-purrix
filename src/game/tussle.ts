// The struggle for the box, without a picture (that is unboxing.ts) and without words (ui/unboxing.ts): how deep she is, what the bar
// claims, who has come to help. Nobody can win it, nobody can get stuck in it, and nobody has to press anything.
//
//   intro   3.3 s   she comes up and is not let any further
//   push    5 to 10 s, whatever one does. A press closes a part of what is left to 100 %, a pause gives it back. From 99 % there are decimals
//   rise    2.75 s  nothing moves any more, and then she does. Presses are counted, and that is all
//   out     2.5 s   she is out, and somebody puts a name tag on her
//   over
import { clamp01 } from '../core/math.ts';

const smooth = (a: number, b: number, x: number): number => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export type Phase = 'intro' | 'push' | 'give' | 'rise' | 'out' | 'over';

/** Seconds. */
export const TIME = { intro: 3.3, idle: 5, give: 0.7, rise: 2.75, held: 0.35, swift: 0.95, out: 2.5, decimals: 3, least: 7.4, last: 8.6, never: 10 } as const;
/** What a press takes of the rest: something for the press, more for the time since the last one. Five presses a second are enough to see all of it, and fifteen
 * are no short cut. `SLIP` is what is lost again per second, of what there is, once a pause is longer than `GRIP` seconds. */
const PRESS = 0.042, STEADY = 0.392, SLIP = 0.24, GRIP = 0.2;
/** So close. Digits are added as long as there is hope. */
const NEARLY = ['99', '99.1', '99.12', '99.121', '99.1214', '99.3', '99.34', '99.341', '99.5', '99.58', '99.582', '99.7', '99.9', '99.93', '99.938', '99.9381', '99.93814', '99.99', '99.991', '99.9917', '99.999', '99.9991', '99.99914', '99.9999', '99.99993', '99.999931', '99.99999', '99.999999'];

export interface Bar { /** Nobody argues with a bar. */ value: string; /** 1 is the end of the frame. It does not stop there. */ fill: number; /** Whose bar it is by now. */ hers: boolean }

export class Tussle {
  phase: Phase = 'intro';
  /** Seconds in this phase, and altogether. */
  t = 0; clock = 0;
  presses = 0;
  /** Everybody who has laid a hand on her. */
  readonly crowd = new Set<number>();
  /** 0..99: how much of her is back in the box. */
  p = 0;
  /** 0..1 through the decimals, 0 before. */
  close = 0;
  /** What the last press still does, 1 at the moment of the press: the hand is down, the hair is flat. */
  punch = 0;
  /** 0..1: the second hand, the slipper. */
  hand = 0; foot = 0;
  /** Presses a second, roughly. */
  rate = 0;
  gaveUp = false;
  private fresh = 0; private since = 9;

  /** One push. `who` is a player. Returns whether it was one: nobody has to know that it never matters. */
  press(who = 0): boolean {
    if (this.phase !== 'push' && this.phase !== 'rise') return false;
    this.presses++; this.fresh++; this.crowd.add(who); const k = 1 - Math.exp(-PRESS - STEADY * Math.min(0.2, this.since)); this.since = 0; this.punch = 1; this.rate += 0.9 * Math.min(1, 1 / Math.sqrt(1 + this.rate));
    if (this.phase === 'push' && !this.close) this.p = Math.min(99, this.p + k * (103 - this.p));
    return true;
  }
  /** Escape. The hand knows when it is beaten, and so should we. Out she comes. */
  giveUp(): void {
    if (this.phase === 'intro' || this.phase === 'push') { this.gaveUp = true; this.go('give'); } else if (this.phase === 'rise') this.t = Math.max(this.t, this.length - 0.35); else if (this.phase === 'out') this.go('over');
  }
  /** Presses since somebody last asked. */
  take(): number { const n = this.fresh; this.fresh = 0; return n; }

  update(dt: number): void {
    this.t += dt; this.clock += dt; this.since += dt; this.punch *= Math.exp(-dt / 0.085); this.rate *= Math.exp(-dt / 0.55);
    if (this.phase === 'intro' && this.t >= TIME.intro) this.go('push');
    else if (this.phase === 'push') {
      const { t } = this, tired = this.since > 1.3;
      if (this.close) this.close = Math.min(1, this.close + dt / Math.max(1.2, Math.min(Math.max(TIME.decimals, TIME.least - this.began), TIME.never - this.began)));
      else { if (this.since > GRIP) this.p *= Math.exp(-SLIP * dt); if (this.p >= 98.9) { this.close = 1e-4; this.began = t; this.p = 99; } }
      const help = (from: number, near: number): number => (this.presses > 3 && (t > from || this.close > near) ? 1 : 0);
      this.hand = Math.min(1, Math.max(this.hand, help(5.4, 0.2) * (this.hand + dt / 0.3))); this.foot = Math.min(1, Math.max(this.foot, help(6.9, 0.56) * (this.foot + dt / 0.34)));
      if (this.close >= 1 || (t > TIME.idle && tired) || (t > TIME.last && !this.close) || t > TIME.never) this.go('rise');
    }
    else if (this.phase === 'give' && this.t >= TIME.give) this.go('rise');
    else if (this.phase === 'rise' && this.t >= this.length) this.go('out');
    else if (this.phase === 'out' && this.t >= TIME.out) this.go('over');
  }
  private began = 0;
  private go(p: Phase): void { this.phase = p; this.t = 0; }

  private get length(): number { return this.gaveUp ? TIME.swift : TIME.rise; }
  /** 0..1: how far she has come up against everything. Slow at first, and then there is no arguing with it, like the tide. */
  get up(): number { const held = this.gaveUp ? 0 : TIME.held; return this.phase === 'rise' ? smooth(0, 1, clamp01((this.t - held) / (this.length - held)) ** 1.15) : this.phase === 'out' || this.phase === 'over' ? 1 : 0; }
  /** All of it stands still for a moment, with everybody on top. Whoever looks closely knows. */
  get held(): boolean { return this.phase === 'rise' && !this.gaveUp && this.t < TIME.held; }
  /** 0..1: how deep she is, 1 below the rim. She goes under between 88 and 96 %. */
  get deep(): number { return this.p / 100; }

  bar(): Bar {
    if (!this.held && (this.phase === 'rise' || this.phase === 'out' || this.phase === 'over')) { const u = this.up; return { value: String(Math.floor(100 * u + 1e-6)), fill: u, hers: true }; }
    if (!this.close) return { value: String(Math.round(this.p)), fill: this.p / 100, hers: false };
    return { value: NEARLY[Math.min(NEARLY.length - 1, Math.floor(NEARLY.length * this.close ** 1.25))], fill: 0.99 + 0.13 * smooth(0.1, 1, this.close), hers: false };
  }
}
