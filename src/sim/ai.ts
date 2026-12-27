// Bots. They hold the same controller a player does: every decision ends up in a CatInput.
import { Quaternion, Vector3 } from 'three';
import { clamp, clamp01, damp, lerp, smooth } from '../core/math.ts';
import { Rng } from '../core/rng.ts';
import { emptyInput, RF } from '../core/types.ts';
import type { CatInput, Entity, ItemId, MotionContext, RouteSample } from '../core/types.ts';
import type { Cat } from './cat.ts';
import { Guide, standIn } from './route.ts';
import type { Tracker } from './route.ts';
import { makeHit } from './world.ts';
import type { World } from './world.ts';
import { DT, T } from './tuning.ts';

/** What a bot can see of the race. */
export interface BotView {
  time: number; // race clock, negative during the countdown
  world: World; ctx: MotionContext;
  cats: Cat[]; trackers: Tracker[]; place: number[];
  boxes: { pos: Vector3; active: boolean }[];
  entities: Entity[];
  held(cat: number): { item: ItemId | null; ready: boolean };
  /** Will there be a floor at `p`, `delay` seconds from now? 1 = always, 2 = a moving thing will be there, 0 = no. */
  floor(p: Vector3, delay: number, up?: Vector3): 0 | 1 | 2;
  rescue(cat: number): void;
}

const a = new Vector3(), b = new Vector3(), c = new Vector3(), right = new Vector3(), UP = new Vector3(0, 1, 0), roof = makeHit();
const STEPS = 12, LANES = [0, -0.95, -0.65, -0.32, 0, 0.32, 0.65, 0.95], soon = new Float32Array(6 * STEPS * 4), dq = new Quaternion();
const EAGER = 0.35, REACH = 0.35; // bots: how much of a bend is worth a drift, and how many seconds before it the drift begins
const SPECIAL = RF.AIR | RF.WALL_L | RF.WALL_R | RF.CLIMB | RF.RAIL, JUMP = RF.JUMP_TAP | RF.JUMP_HOLD | RF.JUMP_GLIDE;

/** The race's context `t` seconds from now. */
const future: MotionContext = { leaderLap: 1, finalT: -1 };
export const later = (ctx: MotionContext, t: number): MotionContext => { future.leaderLap = ctx.leaderLap; future.finalT = ctx.finalT < 0 ? -1 : ctx.finalT + t; future.fired = ctx.fired; future.pace = ctx.pace; future.chase = ctx.chase; return future; };

/** A spot where paws touch down: the end of a flight, or a stepping stone to leap on from. */
const landing = (q: RouteSample): boolean => !(q.flags & RF.AIR) || (q.flags & JUMP) !== 0;

export class Bot {
  readonly cat: Cat; readonly tr: Tracker; readonly guide: Guide; readonly skill: number; readonly input: CatInput = emptyInput();
  /** Restricts the bot to these routes (used by the track tests): the alternative to always take, or 0 for never. */
  force: number | null = null;
  /** Track tests: plays like a person with a keyboard, 1 = leaps about 0.09 s early or late, steers with nothing but left and right, drifts off the best line. 0 = not at all. */
  sloppy = 0; private lateT = -1; private lateQ: RouteSample | null = null; private aimed: RouteSample | null = null; private error = 0; private keys = 0; private sway = 0; private swayT = 0;
  private rng: Rng; private lane = 0; private laneWant = 0; private laneT = 0;
  private gap = 0; private tapT = 0; private hold = false; private jumped: RouteSample | null = null; private jumpFrom = -99;
  private cueSeen = false; private trickAt = 0; private stuckT = 0; private backT = 0; private startAt: number; private itemT = 1; private decided = new Set<number>(); private lapSeen = 0; private zoomAt = 0;

  constructor(cat: Cat, tr: Tracker, skill: number, seed: number) {
    this.cat = cat; this.tr = tr; this.guide = new Guide(tr); this.skill = skill; this.rng = new Rng(seed); const at = tr.sample; this.wander = this.lane = this.laneWant = clamp(b.copy(cat.pos).sub(at.pos).dot(a.crossVectors(at.tan, at.up)) / Math.max(1, at.halfWidth - 1.3), -0.7, 0.7); // everybody keeps the lane they start in
    // when to press go: good bots catch the start boost
    this.startAt = this.rng.chance(0.25 + 0.7 * skill) ? -1.05 + this.rng.gauss() * lerp(0.3, 0.05, skill) : this.rng.range(-0.4, 0.15);
  }

  private edge(): void { if (this.tapT > 0 || this.gap > 0) return; this.gap = this.input.jump ? 2 : 0; this.tapT = 0.07; }

  step(dt: number, view: BotView): CatInput {
    const cat = this.cat, tr = this.tr, g = this.guide, inp = this.input, v = cat.speed; const turn = cat.par.turn;
    inp.throttle = 1; inp.brake = 0; inp.steer = 0; inp.drift = false; inp.item = false; inp.zoomies = false;
    if (view.time < 0) { inp.throttle = view.time > this.startAt ? 1 : 0; inp.jump = false; return inp; }
    this.routeChoice(view); const here = tr.sample; const riding = cat.state === 'rail', wall = cat.state === 'wallrun', climb = cat.state === 'climb', air = cat.state === 'air', ground = cat.state === 'ground';

    // where to go
    const la = clamp(4.5 + v * 0.33, 6.5, 17); let aim = g.ahead(la); if (air && cat.gliding && a.copy(aim.pos).sub(cat.pos).dot(cat.h) < 1) for (let d = la + 5; d < la + 50; d += 5) { const q = g.ahead(d); if (a.copy(q.pos).sub(cat.pos).dot(cat.h) > 6) { aim = q; break; } } /* high above a steep line the nearest point lies behind: look on until the way leads forward again */ let special = (here.flags | aim.flags) & SPECIAL;
    this.chooseLane(dt, view, v); const foot = ground || air ? g.find((q) => (q.flags & RF.CLIMB) !== 0, la + 3) : null; a.copy(aim.pos);
    if (foot) { const pre = g.ahead(Math.max(0, foot.d - 3)); a.copy(foot.q.pos).addScaledVector(b.copy(pre.tan).addScaledVector(cat.gravUp, -pre.tan.dot(cat.gravUp)).normalize(), 5); special |= RF.CLIMB; } // straight at the foot of the wall, whichever way down is
    if (!special) { right.crossVectors(aim.tan, aim.up).normalize(); a.addScaledVector(right, this.lane * Math.max(0, aim.halfWidth - 1.3)); }
    b.copy(a).sub(cat.pos); b.addScaledVector(cat.up, -b.dot(cat.up)); const dist = Math.max(1, b.length()); b.divideScalar(dist); right.crossVectors(cat.h, cat.up);
    const sin = clamp(b.dot(right), -1, 1), cos = b.dot(cat.h); const ang = Math.atan2(sin, cos); // + = the target is to the right
    const need = ((2 * Math.sin(clamp(ang, -1.5, 1.5))) / Math.max(5, dist)) * Math.max(v, 8) * 1.15; // turn rate that curves onto the target

    // corners: drift through the big ones, slow down for the tight ones
    const bend = g.bend(2, 10 + v * 0.75), soon = g.bend(0, 7 + v * REACH), canTurn = lerp(T.turnSlow, T.turnFast, smooth(clamp01(v / cat.par.top))) * turn;
    if (ground) {
      if (cat.drift !== 0) {
        inp.steer = cat.drift * cat.driftAim(clamp(need * cat.drift, 0, 3 * turn)); inp.drift = true;
        const over = need * cat.drift < 0.45 * turn && soon * cat.drift < 0.28; if (over && (cat.driftT > 0.35 || need * cat.drift < -0.5)) inp.drift = false; const inside = tr.side * cat.drift - here.halfWidth; if (inside > -1.4) { inp.steer = -cat.drift; if (inside > 0.8) inp.drift = false; } /* do not cut across the grass */ if (g.find((q) => (q.flags & SPECIAL) !== 0, v * 0.18)) inp.drift = false;
      } else {
        inp.steer = clamp(need / canTurn, -1, 1); const worth = Math.abs(bend) > lerp(1.1, 0.5, this.skill), forced = Math.abs(need) > canTurn * 0.98; const sgn = Math.sign(Math.abs(need) > 0.35 ? need : bend);
        if ((worth || forced) && v > T.driftMin + 3 && Math.abs(need) > (here.halfWidth < 5 ? 0.62 : EAGER) * turn /* no sliding about on planks */ && (here.curv * sgn < 0.008 || cat.steer * sgn > 0.7) /* already in the bend: steer first, or it slides straight on */ && soon * sgn > 0.05 && !special && here.halfWidth > 2.6 && tr.side * sgn - here.halfWidth < 0.5 && !g.find((q) => (q.flags & SPECIAL) !== 0, v * 0.35)) { inp.drift = true; inp.steer = sgn; }
      }
      for (let d = 0; d < v * 0.95 + 4; d += 3) { const q = g.ahead(d); const cap = Math.abs(q.curv) > 1e-3 && !(q.flags & SPECIAL) ? Math.min(99, (lerp(1.7, 2.2, this.skill) * turn) / Math.abs(q.curv)) : 99, lim = Math.min(cap, q.pace < 0.99 ? cat.par.top * q.pace : 99); if (v > lim && v * v - lim * lim > 2 * 40 * Math.max(0, d - 1)) { if (v > lim + 2.5) inp.brake = clamp01((v - lim) / 8); inp.throttle = v > lim + 0.5 ? 0 : 1; } }
      if (Math.abs(ang) > 1.2 && v > 9) { inp.brake = 1; inp.throttle = 0; }
      this.timing(dt, view, v);
    } else if (air) this.airborne(view, need, aim);
    else if (wall) { // hold the line's height
      const side = cat.wallSide, dy = b.copy(here.pos).sub(cat.pos).dot(cat.up); inp.steer = side * clamp(dy * 0.8 + 0.1, 0, 1);
    } else if (riding) { inp.steer = 0; const pc = g.ahead(6 + v * 0.25).pace; if (pc < 0.99 && v > cat.par.top * pc + 3) inp.brake = 0.5; } // a boost taken onto a rail is meant to be kept
    if (cat.stunT > 0 && cat.state === 'stun') inp.throttle = 0;

    this.jumping(view, v, ground || riding, wall, climb, air, here);
    // vault when the paws reach a ledge
    if (cat.ledgeEta >= 0 && !this.cueSeen) { this.cueSeen = true; this.trickAt = this.rng.chance(0.12 + 0.8 * this.skill) ? this.rng.range(0.01, 0.085) : -1; }
    if (cat.ledgeEta < 0 && cat.state !== 'mantle') { if (this.cueSeen && air && this.trickAt === -2) this.tapT = this.gap = 0; this.cueSeen = false; } if (this.cueSeen && this.trickAt >= 0 && cat.ledgeEta >= 0 && cat.ledgeEta <= this.trickAt) { this.edge(); this.trickAt = -2; }

    // give up politely when stuck
    const hopeless = (ground || climb) && v < 3.5 && cat.bonkT < -0.2; this.stuckT = hopeless ? this.stuckT + dt : Math.max(0, this.stuckT - dt * 3); if (this.stuckT > 0.9 && this.backT <= 0 && ground) { this.backT = 0.55; this.stuckT = 0.5; this.lane = this.rng.range(-0.8, 0.8); }
    if (this.backT > 0) { this.backT -= dt; inp.throttle = 0; inp.brake = 1; inp.drift = false; inp.steer = -Math.sign(ang || 1); this.hopelessT += dt; } else if (v > 12) this.hopelessT = 0; 
    if (tr.dist > this.bestDist + 6 || tr.dist < this.bestDist - 60 || cat.state === 'respawn' || cat.state === 'ride' || cat.state === 'launch') { this.bestDist = tr.dist; this.idleT = 0; } else if (this.halt <= 0 && this.wait <= 0 && cat.state !== 'stun') this.idleT += (climb && cat.stateT > 0.5 && !(here.flags & RF.CLIMB) && !(g.ahead(4).flags & RF.CLIMB)) || (ground && this.idleT > 0.6 && Math.abs(ang) > 1.2) ? dt * 2.5 : dt; // scrabbling at the same spot, however busily; up the wrong wall or facing the wrong way, a cat needs help sooner
    if (this.hopelessT > 2.4 || tr.lost > 2.2 || tr.cut > 1.2 || this.idleT > 4.5) { this.hopelessT = this.idleT = 0; view.rescue(cat.index); }

    if (this.sloppy > 0) this.fumble(dt, inp);
    this.useItems(dt, view, v, bend); if (cat.zoom >= 1) { this.zoomAt += dt; if (this.zoomAt > lerp(4, 0.6, this.skill) && Math.abs(bend) < 0.6) inp.zoomies = true; } else this.zoomAt = 0;
    let j = this.hold; if (this.gap > 0) { this.gap--; j = false; } else if (this.tapT > 0) { this.tapT -= dt; j = true; } inp.jump = j;
    return inp;
  }
  private nerves: number[] = [];
  /** A person's hands: full left, nothing or full right, softened a little on the way, and a line that wanders. */
  private fumble(dt: number, inp: CatInput): void {
    if ((this.swayT -= dt) <= 0) { this.swayT = this.rng.range(0.4, 1.4); this.sway = clamp(this.rng.gauss() * 0.4, -0.9, 0.9) * this.sloppy; } this.lane = clamp(this.lane + this.sway * dt * 1.5, -0.95, 0.95);
    const want = Math.abs(inp.steer) < 0.3 ? 0 : Math.sign(inp.steer); this.keys += clamp(want - this.keys, -dt * 9, dt * 9); inp.steer = lerp(inp.steer, this.keys, Math.min(1, this.sloppy));
    const n = Math.min(40, Math.round(0.09 * this.sloppy / DT)); this.nerves.push(inp.steer); while (this.nerves.length > n) inp.steer = this.nerves.shift()!; // eyes, brain, thumb
  }
  private hopelessT = 0; private bestDist = -1e9; private idleT = 0;

  /** Approaching a leap onto something that moves: arrive when it does. */
  private timing(dt: number, view: BotView, v: number): void {
    const inp = this.input, g = this.guide; this.timeT -= dt;
    if (this.timeT <= 0) {
      this.timeT = 0.12; this.wait = 0; const j = g.find((q) => (q.flags & JUMP) !== 0, 58); if (!j) return; const land = g.find(landing, j.d + 120, j.d + 3); if (!land || land.q.flags & (SPECIAL & ~RF.AIR)) return;
      let fixed = this.solid.get(land.q); if (fixed === undefined) { fixed = view.floor(land.q.pos, 0, this.cat.bent ? land.q.up : undefined) === 1; this.solid.set(land.q, fixed); } if (fixed) return;
      const top = Math.max(this.cat.par.top * 0.95, v), arrive = j.d / top + (land.d - j.d) / top; let w = 0; while (w < 6 && !(view.floor(land.q.pos, arrive + w) === 2 && view.floor(land.q.pos, arrive + w + 0.25) === 2)) w += 0.12; if (w >= 6) return; // it will not come: try anyway
      this.wait = w > 0.1 ? Math.max(4, j.d / (j.d / top + w)) : 0;
    }
    if (this.wait > 0) { if (v > this.wait + 1) { inp.throttle = 0; inp.brake = clamp01((v - this.wait) / 6); } else if (v > this.wait - 1) inp.throttle = 0.4; }
  }
  private timeT = 0; private wait = 0; private solid = new Map<RouteSample, boolean>();

  /** Leaps where the track's author said to. */
  private jumping(view: BotView, v: number, launchable: boolean, wall: boolean, climb: boolean, air: boolean, here: RouteSample): void {
    const cat = this.cat, g = this.guide; if (!air) this.hold = this.folded = false;
    if (cat.kickable && this.tapT <= 0 && cat.wallT > lerp(0.16, 0.05, this.skill)) { this.edge(); return; }
    const next = g.find((q) => (q.flags & JUMP) !== 0, 3 + v * 0.2, cat.coyote > 0 ? -4.5 : 0); // the next take-off spot, or the one just missed while a leap still counts
    if (this.lateT >= 0 && (this.lateT -= DT) < 0 && this.lateQ) { const q = this.lateQ; this.lateQ = null; this.edge(); this.hold = (q.flags & (RF.JUMP_HOLD | RF.JUMP_GLIDE)) !== 0; this.kind = q.flags; return; }
    if (next && next.q !== this.jumped) {
      if (this.sloppy > 0 && this.aimed !== next.q) { this.aimed = next.q; this.error = this.rng.chance(0.05 * this.sloppy) ? 9 : clamp(this.rng.gauss(), -2, 2) * 0.09 * this.sloppy; } // + = late, 9 = did not see it coming
      a.copy(next.q.pos).sub(cat.pos); let togo = a.dot(cat.h); if (climb) togo = a.dot(cat.up); if (wall) togo = Math.min(togo, a.dot(next.q.tan));
      const beside = launchable && next.d < v * DT * 1.5 /* running at an angle: now or never */, high = launchable && Math.abs(a.dot(cat.up)) > 5 /* the kick at the top of a wall whose foot this is */;
      const due = !high && (beside || togo <= v * (DT * 2 + Math.max(0, -this.error)) + 0.2); if (due && this.error > 5) { this.jumped = next.q; this.jumpFrom = this.tr.dist; return; } if (due && this.error > 0.01 && (launchable || wall || climb)) { this.jumped = this.lateQ = next.q; this.jumpFrom = this.tr.dist; this.lateT = this.error; return; }
      if (due && (launchable || wall || climb || cat.coyote > 0)) { this.jumped = next.q; this.jumpFrom = this.tr.dist; this.edge(); this.hold = (next.q.flags & (RF.JUMP_HOLD | RF.JUMP_GLIDE)) !== 0; this.kind = next.q.flags; return; }
    }
    if (this.jumped && (Math.abs(this.tr.dist - this.jumpFrom) > 25 || this.tr.dist < this.jumpFrom - 8)) this.jumped = this.aimed = null; // put down in front of the same gap again: leap again, and with a new error
    // landed short or late but the gap is still ahead: go now
    if (launchable && cat.state === 'ground' && here.flags & RF.AIR && this.cat.stateT > 0.05 && this.tr.dist - this.jumpFrom > 3 && g.ahead(-5).flags & RF.AIR && g.find((q) => !(q.flags & RF.AIR), 60)) { const land = g.find((q) => !(q.flags & RF.AIR), 60)!; if (land.d > 5 && !this.cat.braking && view.floor(b.copy(cat.pos).addScaledVector(cat.h, 3.5 + v * 0.1), 0, cat.bent ? cat.up : undefined) === 0) { this.edge(); this.hold = true; this.kind = RF.JUMP_HOLD; this.jumpFrom = this.tr.dist; } }
  }
  private kind = 0; private folded = false; private wasAir = 0;

  /** Steers a leap onto its landing spot: glides if it would fall short, brakes if it would overshoot. */
  private airborne(view: BotView, need: number, aim: RouteSample): void {
    const cat = this.cat, g = this.guide, inp = this.input; if (cat.airT < this.wasAir) { this.folded = false; this.kind = 0; } this.wasAir = cat.airT; /* a bounce starts a new flight */ inp.steer = clamp(need / ((cat.gliding ? T.glideTurn : T.airTurn) * cat.par.turn), -1, 1);
    const here = this.tr.sample, vy = cat.vel.dot(cat.up), up0 = Math.max(0, a.copy(cat.pos).sub(here.pos).dot(cat.up)), down = cat.speed * this.fallTime(vy, up0, vy * vy + 2 * (T.gravity * cat.heft) * up0);
    const early = !(here.flags & RF.AIR) && down > 6 && (g.ahead(down).flags & RF.AIR) !== 0 && (g.ahead(down + 1.5).flags & RF.AIR) !== 0; // still over the road, but this flight ends in the gap ahead: glide while there is time
    const onAir = early ? RF.AIR : here.flags & RF.AIR, land = g.find(landing, onAir ? 200 : 40, early ? down : onAir ? 1.5 : 0); void aim; void view; if (!land) return;
    const tp = land.q.pos, vu = cat.vel.dot(cat.up); a.copy(cat.pos).sub(tp); const h = a.dot(cat.up); a.addScaledVector(cat.up, -h); const D = a.length(), way = D * this.detour(land); const sp = cat.speed;
    const disc = vu * vu + 2 * (T.gravity * cat.heft) * h, t = disc > 0 ? this.fallTime(vu, h, disc) : 0.2; const reach = sp * t; const into = land.q.flags & (RF.WALL_L | RF.WALL_R);
    const glideOnly = (this.kind & RF.JUMP_GLIDE) !== 0 && onAir !== 0; if (vu > 0 && cat.trick > 0) this.hold = true; /* letting go would cut the leap short */ const was = this.hold, short = !this.folded && onAir !== 0 && cat.coyote <= 0 /* just off an edge: a press would be a leap */ && (reach < way + (was ? 5 : 1.2) || (glideOnly && reach < way + 10));
    if ((vu < 1.4 && this.tapT <= 0) || (!was && short && cat.airT > 0.12)) { this.hold = short && (was || (disc <= 0 && h < -4) || t > T.trickTime + 0.1) /* a fresh press is a trick first, then a glide: early, or not at all (a landing higher than any leap goes needs the wind) */; if (was && !this.hold && cat.gliding) this.folded = true; } // a second press would be a trick, not a glide
    if (onAir && !into && reach > way + 7 && sp > 9 && land.d > 3) { inp.brake = clamp01((reach - way - 7) / 12); inp.throttle = 0; }
    if (into) inp.steer = clamp(inp.steer + (land.q.flags & RF.WALL_L ? -0.35 : 0.35) * (D < 8 ? 1 : 0), -1, 1);
    // show off when there is time
    if (cat.trick === 0 && cat.airT > 0.2 && t > T.trickTime + lerp(0.5, 0.18, this.skill) && !this.hold && cat.ledgeEta < 0 && cat.tricks < 2 && this.rng.chance(lerp(0.002, 0.05, this.skill))) this.edge();
  }

  /** Time to come down `h` units: evenly once the cat is as fast as it can fall. */
  private fallTime(vu: number, h: number, disc: number): number { const G = T.gravity * this.cat.heft, t = (vu + Math.sqrt(disc)) / G, tv = (vu + T.terminal) / G; return t <= tv ? t : tv + (h - (T.terminal ** 2 - vu * vu) / (2 * G)) / T.terminal; }
  /** How much longer the way to a landing is than the straight line, seen from above: flights go round bends too. */
  private detour(land: { q: RouteSample; d: number }): number {
    if (land.q === this.bendQ && (this.bendT -= DT) > 0) return this.bendK; this.bendQ = land.q; this.bendT = 0.15; const up = this.cat.up, from = this.tr.sample.pos; let len = 0; b.copy(from);
    for (let d = 3; d < land.d + 3; d += 3) { const p = d < land.d ? this.guide.ahead(d).pos : land.q.pos; c.copy(p).sub(b); len += c.addScaledVector(up, -c.dot(up)).length(); b.copy(p); }
    c.copy(land.q.pos).sub(from); const chord = c.addScaledVector(up, -c.dot(up)).length(); return (this.bendK = chord > 4 ? clamp(len / chord, 1, 3.2) : 1);
  }
  private bendQ: RouteSample | null = null; private bendT = 0; private bendK = 1;

  private cameFrom = 0;
  /** Decides, once per lap and junction, whether to take an alternative. */
  private routeChoice(view: BotView): void {
    const tr = this.tr, g = this.guide, lap = Math.floor(tr.dist / tr.L); if (lap !== this.lapSeen) { this.lapSeen = lap; this.decided.clear(); }
    if (tr.route !== 0) this.cameFrom = tr.route;
    if (g.plan > 0 && tr.route === 0) {
      const r = tr.routes[g.plan], past = (tr.s - r.from + tr.L) % tr.L, beyond = (tr.s - r.to + tr.L * 1.5) % tr.L - tr.L * 0.5;
      if ((past > 26 && past < tr.L * 0.5) || (this.cameFrom === g.plan && beyond > -6 && beyond < 60) /* some ways are longer than half a lap */ || (r.when === 'early' && view.ctx.finalT >= 0)) { g.plan = 0; this.cameFrom = 0; }
    }
    tr.want = g.plan; if (tr.route !== 0) return;
    if (g.plan > 0) return;
    for (let k = 1; k < tr.routes.length; k++) {
      const r = tr.routes[k], to = (r.from - tr.s + tr.L) % tr.L; if (r.instead) { if (to < 45 && standIn(tr.routes, r.from + 3, view.ctx) === k) { g.plan = k; return; } continue; } if (to > 45 || this.decided.has(k)) continue; this.decided.add(k);
      if (this.force !== null) { if (this.force === k) { g.plan = k; this.laneT = 0; return; } continue; }
      if (r.when === 'final' ? view.ctx.finalT < (r.settle ?? 0) - to / 30 || view.ctx.finalT < 0 : r.when === 'early' && view.ctx.finalT >= 0) continue;
      if (r.needs && !this.cat.itemSlots.includes(r.needs)) continue; if (this.skill + 0.05 < r.skill) continue; if (this.rng.chance(r.weight)) { g.plan = k; this.laneT = 0; return; }
    }
  }

  /** Lateral place on the road, -1 (left edge) .. 1 (right edge): racing line, boxes, traffic, trouble. */
  private chooseLane(dt: number, view: BotView, v: number): void {
    const cat = this.cat, tr = this.tr, g = this.guide; this.laneT -= dt; const q = tr.sample;
    if (this.laneT <= 0) {
      this.laneT = this.rng.range(0.25, 0.5); let want = this.wander; if (this.rng.chance(0.08)) this.wander = this.rng.range(-0.75, 0.75);
      const bend = g.bend(4, 30 + v * 0.5); if (Math.abs(bend) > 0.3) want = lerp(want, Math.sign(bend) * 0.7, 0.4 + 0.5 * this.skill); // cut the corner
      if (!view.held(cat.index).item) { let bd = 34; for (const x of view.boxes) { if (!x.active) continue; a.copy(x.pos).sub(cat.pos); const f = a.dot(cat.h); if (f < 3 || f > bd || Math.abs(a.dot(cat.up)) > 3.5) continue; const w = g.ahead(f); right.crossVectors(w.tan, w.up); const side = a.copy(x.pos).sub(w.pos).dot(right) / Math.max(1, w.halfWidth - 1.3); if (Math.abs(side) > 1.1) continue; if (Math.abs(side - this.lane) * w.halfWidth < f * 0.5) { bd = f; want = side; } } }
      const see = lerp(8, 20, this.skill); // things to avoid
      for (const e of view.entities) { if (e.dead || (e.kind !== 'cucumber' && e.kind !== 'hairball')) continue; a.copy(e.pos).sub(cat.pos); const f = a.dot(cat.h); if (f < 1 || f > see || Math.abs(a.dot(cat.up)) > 3) continue; const side = a.dot(right.crossVectors(cat.h, cat.up)); if (Math.abs(side) < 2.2) want = this.lane + (side > 0 ? -1 : 1) * (2.6 / Math.max(2, q.halfWidth)); }
      for (const o of view.cats) { if (o === cat) continue; a.copy(o.pos).sub(cat.pos); const f = a.dot(cat.h); if (f < 0.5 || f > 7 || Math.abs(a.dot(cat.up)) > 2 || o.speed > v + 1) continue; const side = a.dot(right.crossVectors(cat.h, cat.up)); if (Math.abs(side) < 1.5) want = this.lane + (side > 0 ? -1 : 1) * (2 / Math.max(2, q.halfWidth)); }
      const turning = g.plan > 0 && (tr.route === 0 || q.halfWidth < 4.5); /* whoever wants to turn off gets into the middle in time */ this.laneWant = turning ? clamp(want, -0.3, 0.3) : clamp(want, -0.95, 0.95);
    }
    this.dodge(dt, view, v); this.lane += (this.laneWant - this.lane) * damp(this.dodging || (g.plan > 0 && tr.route === 0) ? 6 : 2.4, dt); if (this.halt > 0 && cat.state === 'ground' && v > this.halt) { this.input.throttle = 0; this.input.brake = clamp01((v - this.halt) / 6); }
  }
  private wander = 0;

  /** Swinging blades, giant slippers, rolling things: finds the lane that will be clear when we get there, or waits. */
  private dodge(dt: number, view: BotView, v: number): void {
    this.dodgeT -= dt; if (this.dodgeT > 0) return; this.dodgeT = 0.1; this.dodging = false; this.halt = 0; const cat = this.cat, g = this.guide, W = view.world, sp = Math.max(v, 12); if (cat.state !== 'ground' && cat.state !== 'air') return;
    const until = lerp(0.7, 1.5, this.skill); let n = 0;
    for (const m of W.movers) {
      const R = m.data.hazard?.radius ?? m.data.avoid; if (!R || n >= 6 || m.pos.distanceToSquared(cat.pos) > (R + 45 + sp * until) ** 2) continue; const off = m.data.hazard?.offset, when = m.data.hazard?.when;
      for (let k = 0; k < STEPS; k++) { // where it will be, and whether it bites then
        const t = 0.06 + (k / (STEPS - 1)) * until; later(view.ctx, t); m.data.motion(view.time + t, b, dq, future); if (off) b.add(c.fromArray(off).applyQuaternion(dq)); const o = (n * STEPS + k) * 4; soon[o] = b.x; soon[o + 1] = b.y; soon[o + 2] = b.z; soon[o + 3] = when && !when(view.time + t, future) ? 0 : R + 1.4;
      }
      n++;
    }
    if (!n) return; let best = -1, bestL = this.laneWant, free = 99;
    for (let j = 0; j < LANES.length; j++) {
      const lane = j === 0 ? this.laneWant : LANES[j]; let room = 9, first = 99;
      for (let k = 0; k < STEPS; k++) {
        const t = 0.06 + (k / (STEPS - 1)) * until, q = g.ahead(sp * t), l = lerp(this.lane, lane, Math.min(1, t * 4)); a.copy(q.pos).addScaledVector(right.crossVectors(q.tan, q.up).normalize(), l * Math.max(0, q.halfWidth - 1.3)); a.addScaledVector(q.up, 0.7);
        for (let i = 0; i < n; i++) { const o = (i * STEPS + k) * 4, R = soon[o + 3]; if (R <= 0) continue; const d = Math.hypot(a.x - soon[o], a.y - soon[o + 1], a.z - soon[o + 2]) - R; if (d < room) room = d; if (d < 0) first = Math.min(first, t); }
      }
      if (j === 0) { if (room > 0) return; free = first; } const score = Math.min(room, 3) - Math.abs(lane - this.lane) * 0.5; if (room > 0 && score > best) { best = score; bestL = lane; }
    }
    if (best > -1) { this.laneWant = bestL; this.dodging = true; this.laneT = Math.max(this.laneT, 0.25); } else if (free > 0.35) this.halt = Math.max(5, sp * (free < 0.8 ? 0.3 : 0.6)); // no way past: hang back until there is one
  }
  private dodgeT = 0; private dodging = false; private halt = 0;

  /** Straight, upright, without a gap and in the open for as long as the great leap takes? */
  private runway(v: number, world: World): boolean {
    if (this.cat.up.y < 0.9) return false;
    for (let d = 0; d < v * 1.6 + 12; d += 3) { const q = this.guide.ahead(d); if (q.up.y < 0.9 || q.flags & (JUMP | SPECIAL)) return false; }
    if (Math.abs(this.guide.bend(0, v * 1.6)) >= 0.44) return false;
    for (let k = 0; k < 4; k++) { a.copy(k ? this.guide.ahead(v * 0.4 * k).pos : this.cat.pos); a.y += 1; if (world.ray(a, UP, 14, roof)) return false; } // no bridge, no tunnel, no ceiling
    return true;
  }

  /** The least a cat should ask for when it has waited long enough: to stand upright, and to come down on something that does too. */
  private clearing(v: number): boolean {
    if (this.cat.state !== 'ground' || this.cat.up.y < 0.9) return false;
    for (let d = v; d < v * 1.6 + 6; d += 3) { const q = this.guide.ahead(d); if (q.up.y < 0.9 || q.flags & (JUMP | SPECIAL)) return false; }
    return true;
  }

  private useItems(dt: number, view: BotView, v: number, bend: number): void {
    const me = this.cat.index, h = view.held(me); if (!h.item || !h.ready) { this.itemT = this.rng.range(0.6, lerp(5, 2.2, this.skill)); return; }
    this.itemT -= dt; if (this.itemT > 0 || !this.cat.grounded) return; const inp = this.input, place = view.place[me]; const my = this.tr.dist;
    let ahead = 999, behind = 999; for (let i = 0; i < view.cats.length; i++) { if (i === me) continue; const d = view.trackers[i].dist - my; if (d > 0) ahead = Math.min(ahead, d); else behind = Math.min(behind, -d); }
    let go = false, back = false; const straight = Math.abs(bend) < 0.35, danger = view.entities.some((e) => !e.dead && e.owner !== me && e.pos.distanceTo(this.cat.pos) < 16 && (e.target === me || e.kind === 'hairball'));
    switch (h.item) {
      case 'catnip': case 'catnip3': case 'roomba': case 'tuna': go = straight && v > 8; break;
      case 'hairball': if (ahead < 32 && straight) go = true; else if (behind < 9 && this.skill > 0.4) { go = true; back = true; } break;
      case 'yarn': go = ahead < 110; break;
      case 'cucumber': if (behind < 22 || danger || this.itemT < -7) { go = true; back = true; } break;
      case 'box': go = this.skill < 0.5 || danger || behind < 14 || this.itemT < -4; break;
      case 'hiss': go = danger || Math.min(ahead, behind) < 6 || this.itemT < -12; break;
      case 'cone': go = place > 1; break; case 'reddot': go = place > 1; break; case 'kibble': go = true; break;
      case 'feather': go = (this.itemT < -3 && this.runway(v, view.world)) || (this.itemT < -20 && this.clearing(v)) || this.tr.routes.some((r, k) => k > 0 && r.needs === 'feather' && this.guide.plan === k && (r.from - this.tr.s + this.tr.L + 2) % this.tr.L < v * 0.1 + 2 /* the tracker turns in a little early */); break;
    }
    if (go) { inp.item = true; if (back) this.input.lookBack = true; this.itemT = this.rng.range(0.5, 1.6); } else this.input.lookBack = false;
  }
}
