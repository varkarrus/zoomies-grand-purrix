// Which side ways a player takes, where they had to be fetched back from and where they lost their speed: for the counting (core/count.ts), so that a short cut which drops everybody at its end can be found, and the corner everybody runs into.
import type { Fall, Slump } from '../core/count.ts';
import type { CatInput, SimEvent } from '../core/types.ts';
import type { Cat } from '../sim/cat.ts';
import type { Tracker } from '../sim/route.ts';
import { T } from '../sim/tuning.ts';

/** So long after leaving a side way a fall may still be its fault, in seconds. */
const BLAME = 10;
/** Whoever only runs past its mouth has not taken it: so many units of it have to be behind them, or this share of a short one. */
const FAR = 25, SHARE = 0.3;
/** Back on it after so many seconds, that is another time. */
const AGAIN = 5;
/** Below this share of full speed somebody has lost theirs, and above the other one they have it back. */
const SLOW = 0.7, BACK = 0.85;
/** So many seconds behind somebody who never slowed down, or it is not worth a word. If it ends with the big paw, that is a fall, and worth two only if they had been stuck there before. */
const LOST = 0.5, STUCK = 2;
/** Whatever happened to them so many seconds before that is the reason. */
const JUST = 1.2;
const MUD: ReadonlySet<string> = new Set(['rough', 'puddle', 'water', 'soft']);

const name = (id: string): string => id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32), tenth = (t: number): number => Math.round(t * 10) / 10;

export class Trace {
  /** The side ways by name, and how often each was tried. */
  readonly ways = new Map<string, number>();
  readonly falls: Fall[] = []; readonly slumps: Slump[] = [];
  /** Hits by what other cats throw, lay down and do. */
  hits = 0;
  private t = 0; private last = 0; // the side way that may be to blame for the next fall
  /** The last time on each side way: from which sample on, up to where, until when, whether it has been counted, and whether it ended in a fall. */
  private times: { from: number; i: number; until: number; told: boolean; fell: boolean }[] = [];
  /** Up to speed since the start, the last ride with the big paw or the last item in the face: nobody else has any to lose. */
  private quick = false;
  private spell: { at: number; k: number; ago: number; why: number; meant: boolean; since: number; lost: number; mud: number } | null = null;
  private why = -1; private whyAt = -9;

  /** After every step of the race. */
  step(tr: Tracker, dt: number, cat: Cat, inp: CatInput): void {
    this.t += dt; if (cat.state === 'respawn') { this.quick = false; this.spell = null; return; } // nobody chooses a way while the big paw carries them
    this.way(tr); this.pace(tr, dt, cat, inp);
  }

  private way(tr: Tracker): void {
    const k = tr.overR, i = tr.overI; if (!k) return; const r = tr.routes[k]; let v = this.times[k]; const gap = v ? this.t - v.until : Infinity;
    if (!v || gap > AGAIN || (gap > 1 && (v.i - i) * r.spacing > 10)) v = this.times[k] = { from: i, i, until: this.t, told: false, fell: false };
    v.i = i; v.until = this.t; if (!v.told && Math.abs(i - v.from) * r.spacing >= Math.min(FAR, r.length * SHARE)) { v.told = true; this.add(r.id); } if (v.told) this.last = k;
  }

  /** What has just happened to them. */
  heard(e: SimEvent): void {
    if (e.t === 'bonk') this.because(0); else if (e.t === 'hit') { if (e.by === 'hazard') this.because(3); else { this.hits++; this.end(LOST); this.quick = false; } } // an item is nobody's fault but the thrower's
  }
  private because(why: number): void { this.why = why; this.whyAt = this.t; }

  /** How much time is lost by being slower than one could be. */
  private pace(tr: Tracker, dt: number, cat: Cat, inp: CatInput): void {
    const s = cat.state; if (s === 'ride' || s === 'launch' || s === 'mantle' || (s === 'climb' && cat.climbV > 0)) return; // here the course says how fast it goes
    if (s === 'climb') this.because(1); const v = s === 'climb' ? 0 : (s === 'air' || s === 'stun' ? cat.vel.length() : Math.abs(cat.spd)) / (cat.par.top * (cat.coneT > 0 ? T.coneSpeed : 1));
    if (!this.quick) { this.quick = v >= BACK; return; } let p = this.spell; const runs = inp.throttle > 0.3, stops = inp.brake > 0.3;
    if (!p) { if (v >= SLOW) return; const k = tr.overR || (this.last && this.t - this.times[this.last].until <= BLAME ? this.last : 0); p = this.spell = { at: this.place(tr), k, ago: k && !tr.overR ? this.since(k) : 0, why: this.t - this.whyAt < JUST ? this.why : -1, meant: stops || !runs, since: this.t, lost: 0, mud: 0 }; }
    else if (p.why < 0 && this.whyAt >= p.since) p.why = this.why;
    if (v >= BACK) { this.end(LOST); return; }
    if (runs || stops) p.lost += Math.max(0, 1 - v) * dt; if (s === 'ground' && MUD.has(cat.surf.type)) p.mud += dt; // whoever has put the controller down loses nothing
  }

  /** The end of it, one way or another. Slowing down on purpose is no accident. */
  private end(least: number): void {
    const p = this.spell; this.spell = null; if (!p || p.lost < least || (p.meant && p.why < 0)) return;
    const way = p.k && (p.ago || this.times[p.k].told) ? name(this.routes[p.k].id) : ''; // whoever only bumped into its door post was on the road
    this.slumps.push([p.at, way, way ? p.ago : 0, (p.why >= 0 ? p.why : p.mud > (this.t - p.since) * 0.4 ? 2 : 4) as Slump[3], Math.min(60, tenth(p.lost))]);
  }
  /** The race is over, or they have had enough of it, perhaps just because of this. */
  close(): void { this.end(LOST); }

  /** Down they go. A fall belongs to the way that was last under them, also in the air, or else to the side way they have just come off. */
  fall(tr: Tracker, cut: boolean): void {
    this.end(STUCK); let k = tr.overR, ago = 0;
    if (k) { const v = (this.times[k] ??= { from: tr.overI, i: tr.overI, until: this.t, told: false, fell: false }); if (!v.told || v.fell) this.add(tr.routes[k].id); v.told = v.fell = true; } // whoever is set down on it and falls again has had another try
    else if (this.last && this.t - this.times[this.last].until <= BLAME) { k = this.last; ago = this.since(k); }
    const missed = !k && tr.route > 0; if (missed) k = tr.route; // it was near enough to be on, and never under them: a leap that fell short, as a rule
    this.falls.push([this.place(tr), k ? name(tr.routes[k].id) : '', ago, cut ? 1 : missed ? 2 : 0]); this.last = 0;
  }

  private routes: Tracker['routes']; constructor(routes: Tracker['routes']) { this.routes = routes; }
  /** Per cent of the lap. */
  private place(tr: Tracker): number { return Math.round((tr.mainS(tr.overR, tr.overI) / tr.L) * 100); }
  private since(k: number): number { return Math.max(0.1, tenth(this.t - this.times[k].until)); }
  private add(id: string): void { const n = name(id); this.ways.set(n, (this.ways.get(n) ?? 0) + 1); }
}
