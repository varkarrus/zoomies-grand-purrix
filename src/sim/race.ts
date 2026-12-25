// A race: eight cats, one world, a clock. Owns every rule that is about more than one cat. Pure simulation, no presentation.
import { MusicalBoxes } from './boxes.ts';
import { Quaternion, Vector3 } from 'three';
import { catById } from '../cats/roster.ts';
import { clamp, clamp01, damp, lerp } from '../core/math.ts';
import { Rng } from '../core/rng.ts';
import { emptyInput } from '../core/types.ts';
import type { CatInput, EntityKind, HudState, MotionContext, RaceConfig, RacerResult, RailData, SimEvent, TrackData, ZoneData } from '../core/types.ts';
import { Bot, later } from './ai.ts';
import type { BotView } from './ai.ts';
import { Cat } from './cat.ts';
import type { CatEnv } from './cat.ts';
import { ItemSystem } from './items.ts';
import { Tracker } from './route.ts';
import { DT, T } from './tuning.ts';
import { makeHit, World } from './world.ts';

export const COUNTDOWN = 3.8;
export const POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
// Measured with drivers that make human mistakes, starting last with items on: at 50 cc a beginner finishes about fourth and wins now and then, at 100 cc a good player
// nearly always wins, at 150 cc the same player comes third.
const SKILL: Record<number, [number, number]> = { 50: [0, 0.4], 100: [0.2, 0.65], 150: [0.5, 1], 200: [0.88, 1] };
/** Rubber band: how much bots slow down when they are ahead of the humans, and speed up when they are behind (shares of top speed). Fast classes forgive less. */
const BAND: Record<number, [number, number]> = { 50: [0.2, 0.01], 100: [0.12, 0.02], 150: [0.05, 0.035], 200: [0.025, 0.05] };

/** Something on a shelf, until a cat happens to it. */
export interface Knockable { kind: string; pos: Vector3; quat: Quaternion; vel: Vector3; spin: Vector3; r: number; h: number; state: 'rest' | 'moving' | 'gone'; t: number; home: Vector3; homeQ: Quaternion }

const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), q = new Quaternion(), h = makeHit(), DOWN = new Vector3(0, -1, 0), UP = new Vector3(0, 1, 0);

export class RaceSim implements CatEnv, BotView {
  readonly track: TrackData; readonly cfg: RaceConfig; readonly world: World; readonly rails: RailData[]; readonly zones: ZoneData[]; readonly killY: number;
  readonly cats: Cat[] = []; readonly trackers: Tracker[] = []; readonly bots: (Bot | null)[] = []; readonly inputs: CatInput[] = []; readonly items: ItemSystem;
  readonly boxes: { pos: Vector3; home: Vector3; mover: number; active: boolean; t: number }[]; readonly kibbles: { pos: Vector3; active: boolean; t: number }[]; readonly knocks: Knockable[];
  readonly ctx: MotionContext = { leaderLap: 1, finalT: -1 };
  /** The other way to race: see boxes.ts. */
  readonly musical: MusicalBoxes | null = null;
  /** Race clock: 0 = GO, negative during the countdown. */
  time = -COUNTDOWN;
  /** Filled by the simulation, emptied by whoever presents it. */
  events: SimEvent[] = [];
  /** Cat indices from first to last, and each cat's place (1 = first). */
  readonly order: number[]; readonly place: number[];
  readonly laps: number[]; readonly lapTimes: number[][]; readonly finished: boolean[]; readonly finishTime: number[]; readonly lapStart: number[];
  /** Seconds each cat has been running the wrong way. */
  readonly wrong: number[]; private pressedAt: number[]; private draft: number[]; private draftWait: number[]; private finalStart = NaN; /* race time at which the final lap began */ private done = 0; private ticks = 0; private bumpT = new Map<number, number>();
  private stuckAt: Vector3[] = []; private stuckT = new Float32Array(16);
  private rng: Rng; private final: RacerResult['stats'][] = []; // what a cat had done when it crossed the line

  constructor(track: TrackData, cfg: RaceConfig) {
    this.track = track; this.cfg = cfg; this.world = new World(track); this.rails = track.rails; this.zones = track.zones; this.killY = track.killY; this.rng = new Rng(cfg.seed); const n = cfg.cats.length;
    this.world.step(this.time, DT, this.ctx); this.world.step(this.time, DT, this.ctx);
    const [lo, hi] = SKILL[cfg.cc]; const ranks = this.rng.shuffle(cfg.cats.map((_, i) => i));
    for (let i = 0; i < n; i++) {
      const cat = new Cat(i, catById(cfg.cats[i]), cfg.cc), g = track.grid[(cfg.grid?.[i] ?? i) % track.grid.length]; a.set(...g.pos); b.copy(a).addScaledVector(UP, 1.5); if (this.world.ray(b, DOWN, 6, h)) a.copy(h.p); cat.place(a, g.yaw);
      const tr = new Tracker(track, a, this.ctx); this.cats.push(cat); this.trackers.push(tr); this.bots.push(cfg.players.includes(i) ? null : new Bot(cat, tr, lerp(lo, hi, n > 1 ? ranks.indexOf(i) / (n - 1) : 0.8), cfg.seed * 31 + i)); this.inputs.push(emptyInput());
    }
    this.items = new ItemSystem(this, n, cfg.seed);
    this.boxes = cfg.items === 'none' ? [] : track.itemBoxes.map((x) => ({ pos: new Vector3(...x.pos), home: new Vector3(...x.pos), mover: x.mover ?? -1, active: true, t: 0 })); this.kibbles = track.kibbles.map((x) => ({ pos: new Vector3(...x.pos), active: true, t: 0 }));
    this.knocks = track.knockables.map((k) => { const m = track.knockModels[k.kind], pos = new Vector3(...k.pos), quat = new Quaternion().setFromAxisAngle(UP, k.yaw); return { kind: k.kind, pos, quat, vel: new Vector3(), spin: new Vector3(), r: m.radius * k.scale, h: m.height * k.scale, state: 'rest', t: 0, home: pos.clone(), homeQ: quat.clone() }; });
    const zero = () => new Array<number>(n).fill(0); const slot = (i: number) => cfg.grid?.[i] ?? i; this.order = cfg.cats.map((_, i) => i).sort((x, y) => slot(x) - slot(y)); this.place = this.order.map(() => 0); this.order.forEach((i, p) => { this.place[i] = p + 1; }); this.laps = zero(); this.lapTimes = cfg.cats.map(() => []); this.finished = new Array<boolean>(n).fill(false); this.finishTime = zero(); this.lapStart = zero(); this.wrong = zero(); this.pressedAt = new Array<number>(n).fill(NaN); this.draft = zero(); this.draftWait = zero();
    if (cfg.boxes) this.musical = new MusicalBoxes(this, cfg.boxes);
    if (cfg.mode === 'school') this.finalStart = 0; // the only lap is also the last one
    if (cfg.mode === 'timetrial') for (const i of cfg.players) this.items.give(i, 'catnip3'); this.events.length = 0;
  }

  emit(e: SimEvent): void { if (e.t === 'trigger' && this.ctx.finalT >= 0) (this.ctx.fired ??= {})[e.name] ??= this.time; this.events.push(e); }
  respawnPoint(cat: number, pos: Vector3, fwd: Vector3, up: Vector3): void { this.trackers[cat].respawn(pos, fwd, up); }
  held(cat: number): { item: import('../core/types.ts').ItemId | null; ready: boolean } { const s = this.items.held[cat]; return { item: s.item, ready: s.item !== null }; }
  floor(p: Vector3, delay: number): 0 | 1 | 2 { return this.world.floorAt(p, this.time + delay, later(this.ctx, delay)); }
  get entities() { return this.items.list; }
  rescue(cat: number): void { this.cats[cat].fetchBack(this); }
  get over(): boolean { return this.finished.every(Boolean); }
  /** All humans are home. */
  get playersDone(): boolean { return this.cfg.players.every((i) => this.finished[i]); }

  /** Musical boxes: this cat has got one. */
  retire(i: number, place: number): void { this.finished[i] = true; this.final[i] = { ...this.cats[i].stats }; this.finishTime[i] = this.time; this.place[i] = place; if (this.cfg.players.includes(i)) this.emit({ t: 'finish', cat: i, place, time: this.time }); }
  /** Two are left: everything that belongs to a final lap begins. */
  lastTwo(): void { for (const i of this.order.slice(0, 2)) this.emit({ t: 'final-lap', cat: i }); if (Number.isNaN(this.finalStart)) this.finalStart = this.time; }
  /** The one without a box. */
  win(i: number): void { this.finished[i] = true; this.final[i] = { ...this.cats[i].stats }; this.finishTime[i] = this.time; this.place[i] = 1; this.emit({ t: 'finish', cat: i, place: 1, time: this.time }); if (!this.bots[i]) this.autopilot(i, 0.7); this.items.drop(i); }

  /** Pretends the leader began the final lap `ago` seconds ago (tests, previews). */
  finalLapNow(ago = 0): void { this.finalStart = this.time - ago; }

  /** Hands a cat to a bot (after the finish, or for attract mode). */
  autopilot(i: number, skill = 0.8): Bot { return (this.bots[i] ??= new Bot(this.cats[i], this.trackers[i], skill, this.cfg.seed + i)); }

  /** Advances by one tick. `players[i]` = input of cat i, for human cats. */
  step(players: Record<number, CatInput>): void {
    const dt = DT, was = this.time; this.time += dt; this.ticks++; const t = this.time; this.ctx.finalT = Number.isNaN(this.finalStart) ? -1 : t - this.finalStart; this.world.step(t, dt, this.ctx);
    for (const n of [3, 2, 1]) if (was < -n && t >= -n) this.emit({ t: 'countdown', n }); const go = was < 0 && t >= 0; if (go) this.emit({ t: 'go' });
    for (let i = 0; i < this.cats.length; i++) {
      const cat = this.cats[i]; if (cat.retired) { cat.idle(dt); continue; } const bot = this.bots[i], src = bot ? bot.step(dt, this) : players[i]; const inp = this.inputs[i]; if (src) Object.assign(inp, src);
      if (t < 0) { if (inp.throttle > 0.5) { if (Number.isNaN(this.pressedAt[i])) this.pressedAt[i] = t; } else this.pressedAt[i] = NaN; cat.clock = t; cat.idle(dt); continue; }
      if (go) this.launch(i); cat.clock = t; cat.step(inp, dt, this); this.trackers[i].update(cat.pos, cat.state === 'ground' || cat.state === 'rail' || cat.state === 'wallrun', dt);
      if (cat.state === 'ground' && Math.abs(cat.spd) > 6 && cat.h.dot(this.trackers[i].sample.tan) * Math.sign(cat.spd) < -0.35) this.wrong[i] += dt; else this.wrong[i] = 0;
      if (!bot && cat.state !== 'respawn') {
        // stuck: a good while of pushing without getting anywhere
        const from = (this.stuckAt[i] ??= cat.pos.clone()), away = (from.x - cat.pos.x) ** 2 + (from.z - cat.pos.z) ** 2; // up a shaft and down again is not getting anywhere
        if (away > 400 || Math.abs(from.y - cat.pos.y) > 70 || cat.state === 'ride') { from.copy(cat.pos); this.stuckT[i] = 0; } else if ((inp.throttle >= 0.3 || inp.brake >= 0.3) && cat.drift === 0) this.stuckT[i] += dt; // letting go in between does not count as getting away
        if (this.trackers[i].lost > 3 || this.stuckT[i] > 7) { this.stuckT[i] = 0; cat.fetchBack(this); }
      }
    }
    if (t < 0) return;
    this.items.step(dt); this.bumps(dt); this.pickups(dt); this.knockBodies(dt); this.score(dt); this.musical?.step(dt); if (this.ticks % 12 === 0) this.balance();
  }

  private launch(i: number): void {
    const p = this.pressedAt[i]; if (Number.isNaN(p)) return; const held = -p, cat = this.cats[i];
    if (held >= 0.8 && held <= 1.35) { const [m, s] = T.boost.start[1]; cat.spd = cat.par.top * 0.6; cat.boost('start', m, s, 2, this); } else if (held > 0.15 && held < 0.8) { const [m, s] = T.boost.start[0]; cat.spd = cat.par.top * 0.4; cat.boost('start', m, s, 1, this); } else if (held > 2.05) cat.hurt('splat', 'hazard', -1, this);
  }

  /** Cats are liquid, but not that liquid. */
  private bumps(dt: number): void {
    const n = this.cats.length; const solid = (k: Cat) => !k.retired && k.state !== 'respawn' && k.state !== 'ride' && k.state !== 'launch' && k.state !== 'mantle' && k.state !== 'climb';
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const x = this.cats[i], y = this.cats[j]; if (!solid(x) || !solid(y)) continue; a.copy(y.pos).sub(x.pos); const l2 = a.lengthSq(); if (l2 > 2.4) continue; const up = x.up, v = a.dot(up); if (Math.abs(v) > 1.15) continue; a.addScaledVector(up, -v); let l = a.length(); if (l > 1.4) continue; if (l < 1e-3) { a.crossVectors(x.h, up); l = 1; } a.divideScalar(l);
      const wx = x.par.weight + (x.zoomT > 0 || x.tunaT > 0 ? 12 : 0) + 1.5, wy = y.par.weight + (y.zoomT > 0 || y.tunaT > 0 ? 12 : 0) + 1.5, kx = wy / (wx + wy), ky = 1 - kx, over = 1.4 - l; x.worldVel(b); y.worldVel(c); const close = b.sub(c).dot(a);
      if (x.state !== 'rail') x.pos.addScaledVector(a, -over * kx * 0.5); if (y.state !== 'rail') y.pos.addScaledVector(a, over * ky * 0.5);
      if (close > 1) { const J = Math.min(16, close * 0.9 + 2.5); x.push.addScaledVector(a, -J * kx); y.push.addScaledVector(a, J * ky); x.push.clampLength(0, 13); y.push.clampLength(0, 13); const key = i * 16 + j, last = this.bumpT.get(key) ?? -9; if (this.time - last > 0.35) { this.bumpT.set(key, this.time); this.emit({ t: 'bump', cat: i, other: j, force: clamp01(close / 18) }); } }
      if (x.tunaT > 0 && y.tunaT <= 0) y.hurt('spin', 'tuna', i, this); else if (y.tunaT > 0 && x.tunaT <= 0) x.hurt('spin', 'tuna', j, this);
    }
    // slipstream: tucked in behind somebody for long enough
    for (let i = 0; i < n; i++) {
      const x = this.cats[i]; this.draftWait[i] -= dt; let ok = false; if (x.state === 'ground' && x.spd > 15 && this.draftWait[i] <= 0 && x.boostT <= 0) for (let j = 0; j < n && !ok; j++) { if (i === j) continue; const y = this.cats[j]; if (y.spd < 15 || y.h.dot(x.h) < 0.86) continue; a.copy(y.pos).sub(x.pos); const f = a.dot(x.h); if (f < 1.5 || f > 14 || Math.abs(a.dot(x.up)) > 1.5) continue; b.crossVectors(x.h, x.up); if (Math.abs(a.dot(b)) < 1.5) ok = true; }
      this.draft[i] = ok ? this.draft[i] + dt : Math.max(0, this.draft[i] - dt * 1.5); if (this.draft[i] > 1.5) { this.draft[i] = 0; this.draftWait[i] = 3; const [m, s] = T.boost.slipstream; x.boost('slipstream', m, s, 1, this); x.style(0.05, this); }
    }
  }
  /** 0..1: how charged the slipstream is (wind lines around the cat). */
  drafting(i: number): number { return clamp01(this.draft[i] / 1.5); }

  private pickups(dt: number): void {
    for (let i = 0; i < this.boxes.length; i++) { const x = this.boxes[i]; if (x.mover >= 0) { const m = this.world.movers[x.mover]; x.pos.copy(x.home).applyQuaternion(m.quat).add(m.pos); } if (!x.active) { x.t -= dt; if (x.t <= 0) x.active = true; continue; } for (let k = 0; k < this.cats.length; k++) { const cat = this.cats[k]; if (cat.state === 'respawn' || cat.retired) continue; a.copy(cat.pos).addScaledVector(cat.up, 0.7); if (a.distanceToSquared(x.pos) < 3.2) { x.active = false; x.t = 1.7; this.emit({ t: 'item-box', cat: k, box: i }); if (!this.finished[k]) this.items.roll(k); break; } } }
    for (let i = 0; i < this.kibbles.length; i++) { const x = this.kibbles[i]; if (!x.active) { x.t -= dt; if (x.t <= 0) x.active = true; continue; } for (let k = 0; k < this.cats.length; k++) { const cat = this.cats[k]; if (cat.state === 'respawn' || cat.retired || cat.kibble >= 10) continue; a.copy(cat.pos).addScaledVector(cat.up, 0.7); if (a.distanceToSquared(x.pos) < 2.3) { x.active = false; x.t = 9; cat.kibble = Math.min(10, cat.kibble + 1); cat.style(0.012, this); this.emit({ t: 'kibble', cat: k, index: i, pos: x.pos.clone() }); break; } } }
  }

  /** Mugs, vases, books: rest until bumped, then tumble, bounce, and eventually turn up again where they belong. */
  private knockBodies(dt: number): void {
    for (let i = 0; i < this.knocks.length; i++) {
      const k = this.knocks[i]; if (k.state === 'gone') { k.t -= dt; if (k.t <= 0 && this.cats.every((x) => x.pos.distanceToSquared(k.home) > 900)) { k.state = 'rest'; k.pos.copy(k.home); k.quat.copy(k.homeQ); } continue; }
      if (k.state === 'rest' || k.t < 0.3) for (let j = 0; j < this.cats.length; j++) { const cat = this.cats[j]; a.copy(k.pos).sub(cat.pos); if (Math.abs(a.x) > 3 || Math.abs(a.z) > 3 || a.y > 1.5 || a.y < -k.h) continue; const l = Math.hypot(a.x, a.z); if (l > k.r + 0.75 || k.state === 'moving') continue; cat.worldVel(b); const v = b.length(); if (v < 3) continue; k.state = 'moving'; k.t = 0; c.set(a.x, 0, a.z).normalize(); k.vel.copy(b).multiplyScalar(0.62).addScaledVector(c, 3 + v * 0.12); k.vel.y = Math.max(k.vel.y, 0) + 6 + this.rng.range(0, 4); k.spin.set(b.z, this.rng.range(-6, 6), -b.x).multiplyScalar(0.35 / Math.max(0.4, k.r)); cat.stats.knocked++; cat.kibble = Math.min(10, cat.kibble + 1); cat.style(0.045, this); this.emit({ t: 'knock', cat: j, index: i, pos: k.pos.clone(), kind: k.kind }); break; }
      if (k.state !== 'moving') continue; k.t += dt; k.vel.y -= 38 * dt; const v = k.vel.length(), rad = Math.min(k.r, k.h * 0.5); a.copy(k.pos); a.y += rad; if (v > 0.5) { b.copy(k.vel).divideScalar(v); if (this.world.ray(a, b, v * dt + rad, h)) { const vn = k.vel.dot(h.n); if (vn < 0) { k.vel.addScaledVector(h.n, -vn * 1.42); k.vel.multiplyScalar(0.78); d.crossVectors(h.n, k.vel).divideScalar(Math.max(0.3, rad)); k.spin.lerp(d, 0.55); if (h.surf.type === 'water' || h.surf.type === 'kill') { k.state = 'gone'; k.t = 6; continue; } } } }
      if (this.world.ray(a, DOWN, rad + 0.02, h)) { k.pos.y = h.p.y; k.vel.x *= 1 - damp(2.2, dt); k.vel.z *= 1 - damp(2.2, dt); if (k.vel.y < 0) k.vel.y = 0; k.spin.multiplyScalar(1 - damp(2.5, dt)); }
      k.pos.addScaledVector(k.vel, dt); const w = k.spin.length(); if (w > 0.05) k.quat.premultiply(q.setFromAxisAngle(d.copy(k.spin).divideScalar(w), w * dt)); if (k.t > 5 || k.pos.y < this.killY) { k.state = 'gone'; k.t = 6; }
    }
  }

  private score(dt: number): void {
    const L = this.trackers[0].L, n = this.cats.length, over: { i: number; lap: number; at: number }[] = [];
    // the moment itself, not the tick it fell into: two cats in one tick are still a photo finish
    for (let i = 0; i < n; i++) { const dist = this.trackers[i].dist, lap = Math.floor(dist / L + 1e-6); if (lap > this.laps[i] && !this.finished[i]) over.push({ i, lap, at: this.time - clamp((dist - lap * L) / Math.max(4, this.cats[i].speed), 0, dt) }); }
    if (over.length > 1) over.sort((x, y) => x.at - y.at);
    for (const { i, lap, at } of over) {
      this.laps[i] = lap; const time = at - this.lapStart[i]; this.lapStart[i] = at; this.lapTimes[i].push(time); this.emit({ t: 'lap', cat: i, lap, time });
      if (lap >= this.cfg.laps) { this.finished[i] = true; this.final[i] = { ...this.cats[i].stats }; this.finishTime[i] = at; this.done++; this.place[i] = this.done; this.emit({ t: 'finish', cat: i, place: this.done, time: at }); if (!this.bots[i]) this.autopilot(i, 0.7); this.items.drop(i); }
      else if (lap === this.cfg.laps - 1) { this.emit({ t: 'final-lap', cat: i }); if (Number.isNaN(this.finalStart)) this.finalStart = this.time; }
      this.ctx.leaderLap = Math.max(this.ctx.leaderLap, lap + 1);
    }
    this.order.sort((x, y) => (this.cats[x].retired || this.cats[y].retired ? (this.cats[x].retired && this.cats[y].retired ? this.finishTime[y] - this.finishTime[x] : this.cats[x].retired ? 1 : -1) : this.finished[x] || this.finished[y] ? (this.finished[x] && this.finished[y] ? this.finishTime[x] - this.finishTime[y] : this.finished[x] ? -1 : 1) : this.trackers[y].dist - this.trackers[x].dist + (this.place[y] - this.place[x]) * -0.7)); // whoever is ahead keeps the place until clearly passed
    for (let p = 0; p < n; p++) { const i = this.order[p]; if (this.place[i] !== p + 1) { const up = this.place[i] > p + 1; this.place[i] = p + 1; if (up && this.time > 3 && !this.finished[i]) { this.emit({ t: 'overtake', cat: i, place: p + 1 }); this.cats[i].style(0.02, this); } } }
  }

  /** Mild rubber band: bots breathe a little around the humans, never beyond what a good player could do. */
  private balance(): void {
    let ref = -Infinity; for (const i of this.cfg.players) if (!this.finished[i]) ref = Math.max(ref, this.trackers[i].dist); if (ref === -Infinity) ref = this.trackers[this.order[0]].dist;
    for (let i = 0; i < this.cats.length; i++) { const bot = this.bots[i]; if (!bot || this.finished[i]) continue; const gap = this.trackers[i].dist - ref; const [wait, chase] = BAND[this.cfg.cc], people = this.cfg.players.length > 0; this.cats[i].handicap = people ? lerp(0.86, 1, bot.skill) + clamp(-gap / 600, -wait, chase) : lerp(0.95, 1, bot.skill); }
  }

  // ------------------------------------------------------------------------------------------- reporting

  results(): RacerResult[] {
    const L = this.trackers[0].L * this.cfg.laps; // cats still running are credited with the time they were on course for
    return this.order.map((i, p) => { const f = this.finished[i], prog = Math.max(0.05, this.trackers[i].dist / L); return { cat: i, catId: this.cfg.cats[i], place: p + 1, time: f ? this.finishTime[i] : this.musical ? this.time : this.time / Math.min(0.9999 - p * 0.0001, prog), lapTimes: this.lapTimes[i], dnf: false, points: POINTS[p] ?? 0, stats: this.final[i] ?? this.cats[i].stats, ...(this.musical ? { boxed: this.cats[i].retired } : {}) }; });
  }

  private huds = new Map<number, HudState>();
  hud(i: number): HudState {
    const cat = this.cats[i], s = this.items.held[i], tr = this.trackers[i]; let H = this.huds.get(i);
    if (!H) { H = { place: 1, racers: 0, lap: 1, laps: 3, time: 0, lapTimes: this.lapTimes[i], bestLap: null, speed: 0, speed01: 0, kibble: 0, item: null, itemCount: 0, rolling: 0, zoomies: 0, zoomiesActive: false, driftTier: 0, driftCharge: 0, boost: 0, wrongWay: false, finished: false, coned: false, threat: null, dots: this.cats.map((_, k) => ({ x: 0, y: 0, z: 0, cat: k, me: k === i, place: 1 })) }; this.huds.set(i, H); }
    H.place = this.place[i]; H.racers = this.cats.length; H.laps = this.cfg.laps; H.lap = clamp(this.laps[i] + 1, 1, this.cfg.laps); H.time = this.finished[i] ? this.finishTime[i] : Math.max(0, this.time); H.bestLap = this.lapTimes[i].length ? Math.min(...this.lapTimes[i]) : null; H.speed = cat.speed; H.speed01 = cat.speed01; H.kibble = cat.kibble; H.item = s.item; H.itemCount = s.count; H.rolling = s.rolling; H.zoomies = cat.zoom; H.zoomiesActive = cat.zoomT > 0;
    const tiers = cat.state === 'wallrun' ? T.wallTiers : T.driftTiers; H.driftTier = cat.drift !== 0 || cat.state === 'wallrun' ? cat.tier : 0; const lo = cat.tier > 0 ? tiers[cat.tier - 1] : 0, hi = cat.tier < 3 ? tiers[cat.tier] : 0; H.driftCharge = cat.drift === 0 && cat.state !== 'wallrun' ? 0 : hi ? clamp01((cat.charge - lo) / (hi - lo)) : 1; H.boost = clamp01(cat.boostT / 1.2); H.wrongWay = this.wrong[i] > 0.9; H.finished = this.finished[i]; H.coned = cat.coneT > 0;
    let best = 70, kind: EntityKind | null = null; for (const e of this.items.list) { if (e.dead || e.kind === 'cucumber' || e.kind === 'hiss' || e.owner === i && e.kind !== 'hairball') continue; const mine = e.target === i || (e.kind === 'hairball' && e.owner !== i); if (!mine) continue; a.copy(e.pos).sub(cat.pos); if (e.kind === 'hairball' && (a.dot(e.vel) >= 0 || e.vel.lengthSq() < cat.speed * cat.speed)) continue; /* lying about, flying away, or too slow to catch us */ const f = a.dot(cat.h); if (f > 2 && e.kind !== 'reddot') continue; const dist = a.length(); if (dist < best) { best = dist; kind = e.kind; } } H.threat = kind ? { kind, dist: best } : null;
    const B = this.musical; if (B) { const x = (H.boxes ??= { left: 0, next: 0, mine: false }); x.left = B.left; x.next = B.left > 1 ? Math.max(0, B.at - this.time) : 0; x.mine = B.left > 1 && B.over === i; }
    for (const o of H.dots) { const p = this.cats[o.cat].pos; o.x = p.x; o.y = p.y; o.z = p.z; o.place = this.place[o.cat]; } void tr;
    return H;
  }
}
