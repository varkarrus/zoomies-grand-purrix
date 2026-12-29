// WHILE YOU WERE OUT. The humans have left and will be back in three minutes. The cat has a list. This file knows the list: what can be on it,
// how far a run has got with it, and when the run is over. It watches a race from outside and changes nothing in it. No drawing, no DOM: it runs
// under plain node, where tools/chores.ts proves that every item can be done.
//
// FOR WHOEVER WRITES THE LISTS (src/game/chores/saucer.ts, alley.ts, ninelives.ts, catnip.ts: one file per cup, six items per track)
//   The tracks of the later cups and every Backside have a file of their own, src/game/chores/<id>.ts:
//     export const slip: Chore[] = [...six of them];   export const when = 'behind the “Time:”'; (16 letters at most, or it runs off the paper)
//   Until there is one, a track gets the ANYWHERE slip below, which any road can fulfil.
//   Each item is one `Chore`: { id, text, short, kind, ...whatever that kind needs }.
//     id     Short and stable ('counter', 'mugs'). Saves remember ticks by it: rename it and everybody has to do the item again. Unique on its slip.
//     text   What the humans will read. A report: past tense, what happened and nothing about whose fault it was. 36 letters at most, no full stop.
//            If there is a number to reach, it has to be in here: before the start, this is all there is to read.
//     short  The same in two to four words (18 letters at most), for the note in the corner of the screen while running.
//   A good slip has two or three places to go ('route', 'sardine', 'nap' on something), one or two things to be good at ('purrfect', 'wallOnce', 'air',
//   'claws'), one thing to break, and at most one 'dot'. All six in a single visit should be nearly impossible; two or three in the first one likely.
//   Where the numbers come from:  node tools/chores.ts <track>  runs robots over the track and prints what each item needs, what they reached,
//   and what else can be reached there (every side route, every kind). About two thirds of what a robot manages is right for a person.
//   Side routes that open only in the final lap (`when: 'final'`) never open here: there is no final lap. Those marked 'early' are always open.
import { Vector3 } from 'three';
import { clamp01 } from '../core/math.ts';
import { RF, type RouteData, type SimEvent, type TrackData } from '../core/types.ts';
import type { Cat } from '../sim/cat.ts';
import { lapAt, lapEnd, type Tracker } from '../sim/route.ts';
import { ALLEY } from './chores/alley.ts';
import { CATNIP } from './chores/catnip.ts';
import { NINELIVES } from './chores/ninelives.ts';
import { SAUCER } from './chores/saucer.ts';
import { caught, hidingPlaces, type HidingPlace } from './hiding.ts';

export type Chore = { id: string; text: string; short: string } & (
  /** Took the side route with this id, from (nearly) one end to (nearly) the other, in either direction. Falling off and being put back is allowed. */
  | { kind: 'route'; route: string }
  /** Touched the golden sardine that hides on this side route. */
  | { kind: 'sardine'; route: string }
  /** Knocked over `n` things in one visit. With `prop`, only things whose name contains that word: 'mug', 'gnome' (the tool lists the names). Things come back after a while and count again. */
  | { kind: 'knock'; n: number; prop?: string }
  /** Knocked over every single thing whose name contains `prop`, all in one visit. They may be far apart: check with the tool where they stand. */
  | { kind: 'knockAll'; prop: string }
  /** Purrfect vaults in one visit. */
  | { kind: 'purrfect'; n: number }
  /** Distance run along walls in one visit, in cats. */
  | { kind: 'wall'; cats: number }
  /** Distance along walls without touching a floor in between, in cats. Leaping from wall to wall is allowed. An ordinary wall holds a cat for some 28 cats, sisal for as long as it goes on. */
  | { kind: 'wallOnce'; cats: number }
  /** Seconds in one single flight that ended on paws. A leap lasts 0.8, a leap with a glide 2. */
  | { kind: 'air'; seconds: number }
  /** Drifts that earned all three claw marks, in one visit. */
  | { kind: 'claws'; n: number }
  /** Landings with a trick in them, in one visit. */
  | { kind: 'tricks'; n: number }
  /** Distance on rails, ropes and fences in one visit, in cats. */
  | { kind: 'rail'; cats: number }
  /** Top speed, in cats per second. Running flat out is 16.5, a boost about 21 to 23. */
  | { kind: 'speed'; cats: number }
  /** One lap, from line to line, in this time. The first lap counts from the start. */
  | { kind: 'lap'; seconds: number }
  /** One whole lap without knocking anything over. Pointless where there is nothing to knock over. */
  | { kind: 'good' }
  /** Caught the red dot. It only turns up on slips that ask for it. */
  | { kind: 'dot' }
  /** Sat still for so many seconds in one go; with `route`, on that side route ("Sat on the table"). */
  | { kind: 'nap'; seconds: number; route?: string }
  /** Thrown into the air by something springy (trampolines, cushions, awnings), so many times in one visit. */
  | { kind: 'bounce'; n: number }
  /** Fell into the water, so many times in one visit. */
  | { kind: 'splash'; n: number }
  /** Had the Zoomies, so many times in one visit. */
  | { kind: 'zoomies'; n: number });

/** Seconds until the humans are at the door, and how many of them are spent in a hurry. */
export const CHORE_TIME = 180, HURRY_TIME = 20;
/** World units: the only sensible unit of distance. */
export const CAT_LENGTH = 1.7;

/** The slips, by track. */
const CHORES: Record<string, readonly Chore[]> = { ...SAUCER, ...ALLEY, ...NINELIVES, ...CATNIP };
/** For tracks nobody has written a slip for yet. */
const ANYWHERE: readonly Chore[] = [
  { id: 'any-knock', text: 'Moved 15 things. Downwards', short: 'Now on the floor', kind: 'knock', n: 15 },
  { id: 'any-wall', text: 'Walked 40 cats along the wall', short: 'Along the wall', kind: 'wall', cats: 40 },
  { id: 'any-vault', text: 'Purrfected 4 vaults', short: 'Purrfect vaults', kind: 'purrfect', n: 4 },
  { id: 'any-trick', text: 'Showed 8 tricks to nobody', short: 'Tricks', kind: 'tricks', n: 8 },
  { id: 'any-zoom', text: 'Had the Zoomies. Twice', short: 'The Zoomies', kind: 'zoomies', n: 2 },
  { id: 'any-dot', text: 'Caught the red dot. It was asking', short: 'The red dot', kind: 'dot' },
], NOTHING: readonly Chore[] = [];
export interface SlipFile { slip: readonly Chore[]; when?: string }
/** Takes in the file of one track. The game does it below for all there are, the tools under plain node one at a time. */
export function learnSlip(track: string, f: SlipFile): void { CHORES[track] = f.slip; if (f.when) WHEN[track] = f.when; }
export const choresOf = (track: string): readonly Chore[] => CHORES[track] ?? (track === 'school' ? NOTHING : ANYWHERE);
/** How many items of a track's slip are among `ticked`. Items that have left the list since do not count. */
export const tickedOf = (track: string, ticked: readonly string[] | undefined): number => (ticked ? choresOf(track).reduce((n, c) => n + (ticked.includes(c.id) ? 1 : 0), 0) : 0);
/** Everything there is to do on these tracks, and how much of it is done. */
export function choresOn(tracks: readonly string[], done: Readonly<Record<string, readonly string[]>>): { done: number; of: number } {
  let n = 0, of = 0;
  for (const id of tracks) { of += choresOf(id).length; n += tickedOf(id, done[id]); }
  return { done: n, of };
}

/** What the cat has written behind "Time:". Cats have no watch. */
export const WHEN: Record<string, string> = {
  kitchen: 'after breakfast', garden: 'sunny', washday: 'spin cycle', harbor: 'high tide',
  alley: 'late', library: 'closed', subway: '5 past 5', scaffold: 'lunch break',
  dojo: 'dawn', tomb: '1323 BC', aquarium: 'feeding time', catmas: 'nearly Catmas',
  cardboard: 'take 4', purrspective: 'maybe', threeam: '3:00', yarnbow: 'nap time',
  second: 'elevenses', burrow: 'dinner, for ants', homeroom: '8:29', cloud: 'nine o’clock',
  catlantis: 'bath time', west: 'high noon', barley: 'cannot see', ice: 'thawing',
  circus: 'curtain up', noir: 'raining', needle: '45 rpm', kaiju: 'nap in the city',
  time: 'yes', vet: 'visiting hours', mewton: 'depends', manors: 'midnight',
};

// Vite writes the files in here. Plain node knows no import.meta.glob and learns what it needs by itself (tools/chores.ts).
let written: Record<string, SlipFile> = {};
try { written = import.meta.glob<SlipFile>(['./chores/*.ts', '!./chores/{saucer,alley,ninelives,catnip}.ts'], { eager: true }); } catch { /* node */ }
for (const [file, f] of Object.entries(written)) learnSlip(file.slice(9, -3), f);

/** What this file reads of a race. */
export interface Watched { readonly time: number; readonly track: TrackData; readonly cats: readonly Cat[]; readonly trackers: readonly Tracker[] }

const d = new Vector3();
const SPECIAL_WALL = RF.WALL_L | RF.WALL_R;

/**
 * Remembers which parts of a side route a cat has been on lately. The race's own tracker follows a player by guesswork (it does not know where
 * they want to go) and cannot see them on a rail they have just stepped onto, so the paws are measured against the route as well. Only the parts
 * of the route count that nobody can touch from the main road.
 */
export class Trail {
  /** 0..1: how much of it was covered in one go. */
  part = 0;
  /** The whole way, or as good as. */
  walked = false;
  /** Seconds since the cat was last on it. */
  away = 99;
  /** Share of the route that is out of reach from the main road. */
  readonly own: number;
  /** Which of the track's routes this is about, and the sample where it leaves the main road: up to there everybody runs, whether they want to or not. */
  readonly k: number; readonly mouth: number;
  private readonly route: RouteData;
  /** Per sample: 1 = counts, 2 = counts for whoever is on the rail. And how far sideways, below and above still is on it; `sky` on top of that for whoever is in the air. */
  private readonly counts: Uint8Array; private readonly wide: Float32Array; private readonly low: Float32Array; private readonly high: Float32Array; private readonly sky: Float32Array;
  private readonly seen: Uint8Array; private readonly total: number;
  /** Seconds since the cat last hung on a rope or stood on a rail. */
  private hung = 99;

  constructor(track: TrackData, k: number) {
    const routes = track.routes, r = (this.route = routes[k]), n = r.samples.length; this.k = k;
    this.counts = new Uint8Array(n); this.wide = new Float32Array(n); this.low = new Float32Array(n); this.high = new Float32Array(n); this.sky = new Float32Array(n); this.seen = new Uint8Array(n);
    // how far each spot is outside of the main road, how far from the next side route, and how high the next way overhead
    const main = new Float32Array(n).fill(99), side = new Float32Array(n).fill(99), roof = new Float32Array(n).fill(99);
    routes.forEach((o, i) => {
      if (i === k || o.when === 'final') return; const out = i === 0 ? main : side;
      r.samples.forEach((q, j) => {
        let near = 99; for (const m of o.samples) {
          d.copy(q.pos).sub(m.pos); const l2 = d.lengthSq(); if (l2 > 900) continue; const along = d.dot(m.tan); if (Math.abs(along) > o.spacing * 1.5) continue;
          if (q.up.dot(m.up) < -0.4) continue; // the other side of the same road
          const v = d.dot(m.up); if (Math.abs(v) > 2.6) { if (v < 0 && l2 - along * along - v * v < (m.halfWidth + 6) ** 2) roof[j] = Math.min(roof[j], -v); continue; } // another storey
          near = Math.min(near, Math.sqrt(Math.max(0, l2 - along * along - v * v)) - (i === 0 ? m.halfWidth : 0));
        }
        if (i > 0 && near < q.halfWidth * 0.75) return; // two side routes on the same floor: whoever is on one is on both, so this does not make it narrower
        if (near < out[j]) out[j] = near;
      });
    });
    for (let pass = 0; pass < 2; pass++) { // some routes hug the road from end to end: those count wherever they leave its middle
      const gap = pass === 0 ? 0.25 : -1.5; let sum = 0; for (let j = 0; j < n; j++) sum += this.counts[j] = main[j] > gap ? 1 : r.samples[j].flags & RF.RAIL ? 2 : 0; // a rope over the middle of the road: only for whoever is on it
      if (sum >= Math.min(24, n * 0.3)) break;
    }
    let total = 0; for (let j = 0; j < n; j++) if (this.counts[j]) total++; this.total = total; this.own = total / n;
    let mouth = Math.max(0, this.counts.findIndex((x) => x > 0)); while (mouth > 0 && r.samples[mouth].flags & RF.AIR) mouth--; this.mouth = mouth; // whoever arrives by air has left from a springboard
    r.samples.forEach((q, j) => {
      const f = q.flags, air = (f & RF.AIR) !== 0, wall = (f & SPECIAL_WALL) !== 0; // nobody flies or wall-runs exactly where the author did
      this.wide[j] = Math.max(1, Math.min(q.halfWidth + (air ? 5 : wall ? 2.5 : 1.2), side[j] * 0.55)); this.low[j] = air ? -7 : wall ? -4 : -1.4; this.high[j] = air ? 8 : wall ? 5 : f & RF.RAIL ? 3 : 5;
      if (air) this.sky[j] = Math.max(0, Math.min(14, roof[j] * 0.6 - 8)); // a rubber duck throws a cat 20 units up
    });
  }

  /** `dt`: seconds since the last time. */
  step(race: Watched, me: number, dt: number): void {
    const S = this.route.samples, cat = race.cats[me], tr = race.trackers[me], reach = this.route.spacing * 0.5 + cat.speed * dt * 0.5 + 0.5; this.away += dt; this.hung = cat.state === 'rail' ? 0 : this.hung + dt;
    if (cat.state === 'respawn') return;
    const p = cat.pos; let here = tr.route === this.k && tr.off < S[tr.i].halfWidth + 3.5 && this.fits(tr.i, cat) ? this.mark(tr.i) : false;
    for (let j = 0; j < S.length; j++) {
      if (!this.counts[j] || !this.fits(j, cat)) continue; const q = S[j]; d.copy(p).sub(q.pos); const along = d.dot(q.tan); if (along > reach || along < -reach) continue;
      const v = d.dot(q.up); if (v < this.low[j] || v > this.high[j] + (cat.state === 'air' ? this.sky[j] : 0)) continue; const across = d.lengthSq() - along * along - v * v; if (across > this.wide[j] * this.wide[j]) continue;
      here = this.mark(j) || here;
    }
    if (here) { this.away = 0; this.judge(); } else if (this.away > 6 && this.part > 0 && !this.walked) { this.seen.fill(0); this.part = 0; }
  }
  /** Ropes are for whoever hangs on them or has just let go, and somebody on the other side of the same road, the other way up, is not here. */
  private fits(j: number, cat: Cat): boolean { return (this.counts[j] < 2 || cat.state === 'rail' || (cat.state === 'air' && this.hung < 1.5)) && cat.up.dot(this.route.samples[j].up) > -0.25; }
  private mark(j: number): boolean { for (let i = Math.max(0, j - 1); i <= j + 1 && i < this.seen.length; i++) this.seen[i] = 1; return true; }

  private judge(): void {
    let had = 0, i = 0, first = 1, last = 0; const { counts, seen, total } = this;
    for (let j = 0; j < counts.length; j++) { if (!counts[j]) continue; i++; if (!seen[j]) continue; had++; if (i / total < first) first = i / total; if (i / total > last) last = i / total; }
    const share = had / Math.max(1, total); this.part = Math.min(1, share / 0.62); if (this.part >= 1 && !(first < 0.35 && last > 0.82)) this.part = 0.95; if (this.part >= 1) this.walked = true;
  }
}

const clock = (t: number): string => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

export class ChoreWatch {
  readonly list: readonly Chore[];
  /** What each item asks for, and how much of it this visit has seen (counts, cats or seconds, whatever the kind is about). */
  readonly need: readonly number[]; readonly have: number[];
  /** 0..1 per item, and the counter to show with it: "12/30", or '' where a number would say nothing. */
  readonly part: number[]; readonly tally: string[];
  readonly done: boolean[];
  /** Items ticked in this visit, in the order it happened. */
  readonly fresh: number[] = [];
  /** Everything on this slip had been done before: this is a clean copy, for the fun of it. */
  readonly again: boolean;
  /** Seconds until the humans are back. */
  left = CHORE_TIME;
  over: 'time' | 'all' | null = null;
  /** World units covered. */
  distance = 0;
  /** Items this track has no place for (any more). */
  readonly gone: readonly boolean[];

  /** For items about a side route: how far along it the cat has been. For `knockAll`: what has been knocked over already. */
  readonly trails: readonly (Trail | null)[]; readonly counted: readonly (ReadonlySet<number> | null)[];
  private readonly me: number; private readonly spots: (HidingPlace | null)[];
  private readonly shown: number[]; private tick = 0; private flight = 0; private wall = 0; private wall0 = 0; private still = 0; private knocks = 0; private lineAt = 0; private best = Infinity;
  private readonly counts = { claws: 0, tricks: 0, bounce: 0, splash: 0 };

  constructor(track: TrackData, list: readonly Chore[], ticked: readonly string[], me = 0) {
    this.list = list; this.me = me; this.again = list.length > 0 && list.every((c) => ticked.includes(c.id));
    const route = (id: string): number => track.routes.findIndex((r) => r.id === id && r.when !== 'final'); const props = (word: string): number => track.knockables.filter((k) => k.kind.includes(word)).length;
    this.trails = list.map((c) => { const id = 'route' in c ? c.route : undefined; if (id === undefined) return null; const k = route(id); return k > 0 ? new Trail(track, k) : null; });
    this.spots = list.map((c) => (c.kind === 'sardine' ? hidingPlaces(track).find((h) => h.id === c.route && h.when !== 'final') ?? null : null));
    this.counted = list.map((c) => (c.kind === 'knockAll' ? new Set<number>() : null));
    this.need = list.map((c) => (c.kind === 'knockAll' ? props(c.prop) : 'n' in c ? c.n : 'cats' in c ? c.cats : 'seconds' in c ? c.seconds : 1));
    // Tracks get rebuilt. Whatever can no longer be done has been done, or nobody would ever finish this slip.
    const gone = (c: Chore, i: number): boolean => (c.kind === 'route' ? !this.trails[i] : c.kind === 'nap' ? c.route !== undefined && !this.trails[i] : c.kind === 'sardine' ? !this.spots[i] : c.kind === 'knock' ? props(c.prop ?? '') === 0 : c.kind === 'knockAll' ? this.need[i] === 0 : false);
    this.gone = list.map(gone); this.done = list.map((c, i) => this.gone[i] || (!this.again && ticked.includes(c.id)));
    this.have = list.map(() => 0); this.part = list.map(() => 0); this.shown = list.map(() => -1); this.tally = list.map(() => ''); list.forEach((_, i) => this.write(i, 0));
  }

  get count(): number { let n = 0; for (const x of this.done) if (x) n++; return n; }
  /** The slip still asks for the red dot. */
  get wantsDot(): boolean { return this.list.some((c, i) => c.kind === 'dot' && !this.done[i]); }

  /** After each step of the race, with what happened in it. */
  step(race: Watched, events: readonly SimEvent[], dt: number): void {
    if (this.over || race.time < 0) return; const cat = race.cats[this.me], s = cat.stats, st = cat.state; this.left = Math.max(0, CHORE_TIME - race.time); this.tick++;
    if (st !== 'respawn') this.distance += cat.speed * dt;
    // flights and wall-runs are judged by how they end
    if (st === 'air') { if (cat.airT < this.flight) this.landed(); /* straight from one bounce into the next */ this.flight = cat.airT; } else { if (st === 'respawn' || st === 'stun') this.flight = 0; if (this.flight > 0) { this.landed(); this.flight = 0; } }
    if (st === 'wallrun') this.wall = s.wallrun - this.wall0; else if (st !== 'air' && st !== 'climb') { this.wall = 0; this.wall0 = s.wallrun; }
    this.still = st === 'ground' && cat.speed < 0.7 ? this.still + dt : 0;
    let bang = 0, line: number | null = null;
    for (const e of events) {
      if (!('cat' in e) || e.cat !== this.me) continue;
      if (e.t === 'knock') { bang++; this.list.forEach((c, i) => { if (c.kind === 'knock' && (!c.prop || e.kind.includes(c.prop))) this.add(i, 1); else if (c.kind === 'knockAll' && e.kind.includes(c.prop)) { const all = this.counted[i] as Set<number>; all.add(e.index); this.set(i, all.size); } }); }
      else if (e.t === 'drift-end' && e.tier === 3) this.counts.claws++; else if (e.t === 'trick-land' && e.ok) this.counts.tricks++; else if (e.t === 'bounce') this.counts.bounce++; else if (e.t === 'splash') this.counts.splash++;
      else if (e.t === 'lap') line = e.time;
    }
    if (line === null) this.knocks += bang;
    const look = this.tick % 4 === 0; // often enough for places
    for (let i = 0; i < this.list.length; i++) {
      if (this.done[i]) continue; const c = this.list[i];
      switch (c.kind) {
        case 'route': if (look) { const t = this.trails[i]!; t.step(race, this.me, dt * 4); this.part[i] = t.part; if (t.walked) this.finish(i); } break;
        case 'nap': { const t = this.trails[i]; if (t && look) t.step(race, this.me, dt * 4); this.set(i, t && t.away > 0.4 ? 0 : this.still); break; }
        case 'sardine': if (look) this.trails[i]?.step(race, this.me, dt * 4); if (look && st !== 'respawn') { const at = this.spots[i]!, away = d.copy(cat.pos).addScaledVector(cat.up, 0.9).distanceTo(at.pos); this.part[i] = away < 60 ? clamp01(1 - away / 60) * 0.9 : 0; if (caught(at, race.trackers[this.me].route, d, d)) this.finish(i); } break;
        case 'purrfect': this.set(i, s.purrfect); break;
        case 'zoomies': this.set(i, s.zoomies); break;
        case 'claws': case 'tricks': case 'bounce': case 'splash': this.set(i, this.counts[c.kind]); break;
        case 'wall': this.set(i, s.wallrun / CAT_LENGTH); break;
        case 'rail': this.set(i, s.rail / CAT_LENGTH); break;
        case 'speed': this.set(i, s.topSpeed / CAT_LENGTH); break;
        case 'wallOnce': if (this.wall / CAT_LENGTH > this.have[i]) this.set(i, this.wall / CAT_LENGTH); break;
        case 'air': this.write(i, Math.max(this.have[i], this.flight)); break; // counts once the paws are down again: see landed()
        case 'lap': if (line !== null && line <= c.seconds) this.finish(i); else { const t = race.time - this.lineAt; this.write(i, t <= c.seconds ? t : NaN); this.part[i] = t <= c.seconds ? this.round(race) : 0; } break;
        case 'good': if (line !== null && this.knocks === 0) this.finish(i); else this.part[i] = this.knocks === 0 && line === null ? this.round(race) : 0; break;
        case 'knock': case 'knockAll': case 'dot': break;
      }
    }
    if (line !== null) { this.knocks = 0; this.lineAt = race.time; this.best = Math.min(this.best, line); }
    if (this.fresh.length && this.done.every(Boolean)) this.over = 'all'; else if (this.left <= 0) this.over = 'time';
    if (this.over) this.list.forEach((c, i) => { if (c.kind === 'lap' && !this.done[i]) this.tally[i] = this.best < Infinity ? clock(Math.ceil(this.best)) : ''; }); // the slip they will find says how close it was, not where a clock has stopped
  }

  /** The dot has been caught. There was nothing under the paw. */
  caught(): void { this.list.forEach((c, i) => { if (c.kind === 'dot' && !this.done[i]) this.finish(i); }); }

  /** Share of the current lap. */
  private round(race: Watched): number { const d = Math.max(0, race.trackers[this.me].dist), n = lapAt(race.track, d), from = n ? lapEnd(race.track, n) : 0; return clamp01((d - from) / (lapEnd(race.track, n + 1) - from)); }
  private landed(): void { this.list.forEach((c, i) => { if (c.kind === 'air' && !this.done[i]) this.set(i, Math.max(this.have[i], this.flight)); }); }
  private add(i: number, n: number): void { if (!this.done[i]) this.set(i, this.have[i] + n); }
  private set(i: number, v: number): void { this.have[i] = v; this.write(i, v); if (v >= this.need[i] - 1e-6) this.finish(i); }
  private finish(i: number): void { if (this.done[i]) return; this.done[i] = true; this.part[i] = 1; this.fresh.push(i); }

  /** Puts a number where the slip can show it; a new string only when it reads differently. */
  private write(i: number, v: number): void {
    const c = this.list[i], need = this.need[i], tenths = c.kind === 'air', key = Number.isNaN(v) ? -2 : tenths ? Math.floor(Math.min(v, need) * 10 + 1e-6) : Math.floor(Math.min(v, need) + 1e-6);
    if (c.kind !== 'lap') this.part[i] = clamp01(v / Math.max(1e-6, need)); if (key === this.shown[i]) return; this.shown[i] = key;
    if (c.kind === 'route' || c.kind === 'sardine' || c.kind === 'good' || c.kind === 'dot' || (need <= 1 && 'n' in c)) this.tally[i] = '';
    else if (c.kind === 'lap') this.tally[i] = key < 0 ? 'next lap' : clock(key);
    else this.tally[i] = tenths ? `${(key / 10).toFixed(1)}/${need.toFixed(1)}` : `${key}/${need}`;
  }
}
