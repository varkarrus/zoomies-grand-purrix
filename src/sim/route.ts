// Where is everybody? Progress along the track, laps, shortcuts, and where to put a cat back.
import { Vector3 } from 'three';
import { clamp, mod } from '../core/math.ts';
import { RF } from '../core/types.ts';
import type { MotionContext, RouteData, RouteSample, TrackData } from '../core/types.ts';

/** The furthest anyone may skip ahead by leaving the route (share of a lap). Designed alternatives are not limited by this. */
const MAX_SKIP = 0.14;
/** Whoever leaves the road and comes back to it further on may have saved this many units compared with running there (a good second). Falling off a balcony onto the next bit
 *  of road is fun; cutting out a corner is not a lap. */
const GIFT = 38;
/** How far beside the road one still passes a finish line, whatever else is near; and how far outside round everybody, if no other road is nearer. */
const BESIDE = 5, OUTSIDE = 60;
/** Whoever would lose more than this on a side way because there is no floor along it comes back on the road beside it. */
const FAR = 60;
/** Two ways side by side do not measure the same place alike. Whoever got over a gap on one and falls past the other should not have to leap again for a few units; the paw takes far longer than these are worth. */
const SLACK = 15;
/** Where a way has sunk (AltOptions.ebb), its bed is by this much wider to each side than what floated on it. */
export const BED = 8;
/** By how much this road has sunk under somebody who is `h` above its line (see AltOptions.ebb). */
export const sunk = (r: RouteData, h: number): number => (r.ebb && h < 0 ? Math.min(-h, r.ebb) : 0);

const wrapTo = (x: number, L: number): number => { x = mod(x + L / 2, L) - L / 2; return x; };

/** For a cat with its paws on the ground, a route a storey above or below is much further away than it looks. */
const storey = (h: number): number => (Math.abs(h) < 4 ? 0 : 8 * h * h);

/** Follows one cat (or any moving thing) along the routes. */
export class Tracker {
  readonly routes: RouteData[]; readonly L: number;
  route = 0; i = 0;
  /** Distance along the main lap, 0..L, whichever route we are on. */
  s = 0;
  /** Total distance since the start line, negative on the grid. */
  dist = 0;
  /** Distance from the route's centre line. */
  off = 0;
  /** Seconds spent somewhere it should not be possible to be. */
  lost = 0;
  /** Signed distance right of the centre line. */
  side = 0;
  /** The route its cat means to follow: 0 = stay on the main lap, k = take that alternative, -1 = we can only watch (players). */
  want = -1;
  /** Seconds spent on a later bit of road that nobody gets to this quickly without cutting a corner. It does not count, and the big paw is on its way. */
  cut = 0;
  /** Out for a stroll: whoever does not race may turn up anywhere. */
  stroll = false;
  /** The way that took the place of the road while this cat was on it, or on a side road of it. For this one the old road counts until it has left it. */
  late = 0; /** Nothing stood in for the road here a tick ago. */ private free = true;
  private safeR = 0; private safeI = 0; private tick = 0; /** The last bit of its road that was under this cat, also while flying. */ private overR = 0; private overI = 0; /** Where the paw would put it (see `aim`). */ private spotR = 0; private spotI = 0;
  /** Where on the lap somebody last had the road under them, and how far they have come since then without it. */
  private on = 0; private way = 0; /** Units of the lap for each unit of a route: a side way half as long as the main road counts double. */ private rate: number[]; private was = new Vector3();
  /** The places where a lap ends, on the main road and on alternatives that cross the line there, and which of them this cat has gone through forwards a moment ago (-1: none, or backwards since). */
  private ends: { q: RouteSample; s: number; before: boolean }[]; private through = -1; private ago = 0;

  constructor(track: Pick<TrackData, 'routes' | 'laps'>, pos: Vector3, ctx?: MotionContext) { this.routes = track.routes; this.L = track.routes[0].length; this.ctx = ctx; this.skip = (this.L * MAX_SKIP) / (track.laps?.length ?? 1);
    const o = this.routes[0].samples[0]; this.line = this.routes.map((r) => { if (r.closed || r.to >= r.from) return 0; let was = false; const i = r.samples.findIndex((q) => { t.copy(q.pos).sub(o.pos); const x = t.dot(o.tan), near = Math.abs(x) < 30 && u.crossVectors(o.tan, o.up).dot(t) ** 2 < 900, hit = was && near && x >= 0; was = near && x < 0; return hit; }); return i > 0 ? i * r.spacing : 0; });
    const m = this.routes[0]; this.ends = (track.laps ?? [0]).map((x) => ({ q: m.samples[Math.round(x / m.spacing) % m.samples.length], s: mod(x, this.L), before: false })); this.line.forEach((n, k) => { if (n > 0) this.ends.push({ q: this.routes[k].samples[Math.round(n / this.routes[k].spacing)], s: 0, before: false }); });
    this.rate = this.routes.map((r) => (r.closed ? 1 : Math.max(1, mod(r.to - r.from, this.L) / r.length))); this.reset(pos); this.dist = wrapTo(this.s, this.L); }

  private ctx?: MotionContext; private skip: number;
  /** The way that has taken the place of this bit of the main road just now, or 0. */
  private instead(i: number): number { return standIn(this.routes, i * this.routes[0].spacing, this.ctx); }
  /** The cat is on a stretch that has another way now. If that has happened just now, only those who are nearer to the new way go on there: a road does not end under somebody's paws. */
  private detour(k: number, pos: Vector3): void {
    if (k === this.late) return; const r = this.routes[k];
    if (this.free) { this.late = k; if (this.route !== 0) return; const d = this.sample.pos.distanceToSquared(pos); if (!r.samples.some((q, i) => q.pos.distanceToSquared(pos) < d && Math.abs(wrapTo(this.mainS(k, i) - this.s, this.L)) < 60)) return; }
    if (this.route === 0) { this.late = 0; this.route = k; this.i = along(r, this.s, this.L); }
  }
  /** How far along each alternative the finish line is crossed (0 = it is not): that is where the lap counts. */
  private line: number[];
  /** Routes that exist only before or only during the final lap. */
  private shut(k: number): boolean {
    const w = this.routes[k].when, t = this.ctx?.finalT; if (!w || t === undefined) return false; if (w === 'early') return t >= 0;
    return t < 0 || (this.want !== k && t < (this.routes[k].settle ?? 0) - 0.5); // the last lap begins with the leader; nobody else should be caught by a way that is still unfolding
  }

  /** How much further on sample `i` of way `k` is than the place where the big paw would put this cat (ask `aim` first), once it has run the `ran` units to get there; -Infinity if it could not go on from there (a storey of a later bend, a way that is not there yet). */
  worth(k: number, i: number, ran: number): number {
    if (this.shut(k) || (k === 0 && this.instead(i))) return -Infinity; const s = this.mainS(k, i), jump = wrapTo(s - this.s, this.L), way = this.way; this.way += ran; const fair = this.stroll || jump <= 0 || (jump < this.skip + ran && this.fair(s, k)); this.way = way;
    return fair ? wrapTo(s - this.mainS(this.spotR, this.spotI), this.L) : -Infinity;
  }

  /** Would somebody who comes down at `p` get on from there about as soon as the paw could help him? There must be a road near by, on about the same level, and nothing in between (`clear`). `Overboard` looks more closely, but only at those who are down already. */
  leads(p: Vector3, top: number, clear: (from: Vector3, to: Vector3) => boolean): boolean {
    if (this.stroll) return true; this.aim();
    for (let k = 0; k < this.routes.length; k++) {
      const r = this.routes[k], S = r.samples; let best = 12, to: RouteSample | null = null, high = 0;
      for (let i = 0; i < S.length; i += 3) { const q = S[i]; if (q.flags & RF.AIR) continue; t.copy(q.pos).sub(p); let up = t.dot(q.up); const far = Math.max(0, t.addScaledVector(q.up, -up).length() - q.halfWidth); up -= sunk(r, -up); if (far < best && up < (q.flags & RF.RAIL ? 2.6 : 3) && up > -10 && 1 + this.worth(k, i, far) / top > far / (top * 0.9)) { best = far; to = q; high = Math.max(0, up); if (far === 0) break; } }
      if (to && (best < 1 || clear(t.copy(p).addScaledVector(to.up, high + 1.6), u.copy(to.pos).addScaledVector(to.up, 1.6)))) return true;
    }
    return false;
  }

  /** Does `n` point back to where one came from, for every way that passes here? `out`: which way the course goes on. Side ways that turn round at a wall, and shafts one kicks one's way up, lead towards `n`. And whoever has dropped off his road by more than ten sees another one, or none. */
  against(pos: Vector3, up: Vector3, n: Vector3, out: Vector3, most = -0.3): boolean {
    if (this.stroll) return false; let best = Infinity;
    for (let k = 0; k < this.routes.length; k++) {
      if (this.shut(k)) continue; const r = this.routes[k], S = r.samples; let i = this.i, d = 0; if (k === this.route) { if (this.off > r.samples[i].halfWidth + 10) continue; } else { d = 100; i = -1; for (let j = 0; j < S.length; j += 2) { const x = S[j].pos.distanceToSquared(pos); if (x < d) { d = x; i = j; } } if (i < 0) continue; }
      const at = (m: number): RouteSample => S[r.closed ? (i + Math.round(m / r.spacing)) % S.length : Math.min(S.length - 1, i + Math.round(m / r.spacing))];
      for (const m of [0, 8, 14, 22]) { t.copy(at(m).pos).sub(S[i].pos); t.addScaledVector(up, -t.dot(up)); if (t.lengthSq() < 4) t.copy(at(m).tan).addScaledVector(up, -at(m).tan.dot(up)); if (t.lengthSq() < 0.04) continue; t.normalize(); if (t.dot(n) > most) return false; if (d <= best) { best = d; out.copy(t); } }
    }
    return best < Infinity;
  }

  get data(): RouteData { return this.routes[this.route]; }
  get sample(): RouteSample { return this.data.samples[this.i]; }

  /** Finds the nearest spot on any route, ignoring history. Does not touch the lap count. */
  reset(pos: Vector3): void { let b = Infinity; this.routes.forEach((r, k) => { if (!this.shut(k)) r.samples.forEach((q, i) => { if (k === 0 && this.instead(i)) return; const d = q.pos.distanceToSquared(pos); if (d < b - 1e-6) { b = d; this.route = k; this.i = i; } }); }); this.s = this.mainS(this.route, this.i); this.safeR = this.overR = this.route; this.safeI = this.overI = this.i; this.settle(pos); }

  /** Starts where another one is (something thrown by a cat). */
  like(o: Tracker, pos: Vector3): this { this.route = o.route; this.i = o.i; this.s = o.s; this.dist = o.dist; this.settle(pos); this.late = o.late; return this; }
  private settle(pos: Vector3): void { this.lost = this.cut = this.way = 0; const k = standIn(this.routes, this.s, this.ctx); this.free = !k; this.late = this.route === 0 || this.route === k ? 0 : k; this.on = this.s; this.was.copy(pos); this.through = -1; for (const e of this.ends) e.before = this.beyond(e.q, pos) < 0; }

  /** Puts the tracker on a known spot (after a respawn). */
  put(route: number, i: number): void { this.route = route; this.i = i; this.advance(this.mainS(route, i)); this.settle(this.sample.pos); }

  mainS(route: number, i: number): number {
    const r = this.routes[route], d = i * r.spacing, n = this.line[route]; if (r.closed) return d;
    if (n > 0) return d < n ? r.from + (d / n) * (this.L - r.from) : mod(((d - n) / Math.max(1, r.length - n)) * r.to, this.L);
    return mod(r.from + (d / r.length) * mod(r.to - r.from, this.L), this.L);
  }
  /** How far past a finish line (a step early: the nearest sample changes before the paws arrive). */
  private beyond(q: RouteSample, pos: Vector3): number { return t.copy(pos).sub(q.pos).dot(q.tan) + 1; }
  /** Watches the finish lines themselves, on the ground and in the air above it. */
  private watch(pos: Vector3, dt: number): void {
    if ((this.ago += dt) > 4) this.through = -1; // long enough to come down from anywhere
    for (const e of this.ends) {
      const before = this.beyond(e.q, pos) < 0; if (before === e.before) continue; e.before = before; const high = t.dot(e.q.up), side = Math.abs(t.dot(u.crossVectors(e.q.tan, e.q.up)));
      if (Math.abs(this.beyond(e.q, pos)) > 6 || (side > e.q.halfWidth + BESIDE && !this.home(e.s, pos)) || high < -4 || high > 45) continue; /* somewhere else in the same plane, or carried across */ this.through = before ? -1 : e.s; this.ago = 0;
      if (before && mod(e.s - this.on, this.L) > GIFT) this.way = -this.L; // off its road and through the line from the wrong end: however far it runs now, that is no way round. The next bit of its own road forgives it
    }
  }
  /** Far beside the line at `s`, on the lawn or behind the spectators: is its road still the nearest, or is this another road that crosses the same plane? */
  private home(s: number, pos: Vector3): boolean {
    const m = this.routes[0]; let here = OUTSIDE ** 2, there = Infinity; for (let j = 0; j < m.samples.length; j += 2) { const d = m.samples[j].pos.distanceToSquared(pos); if (Math.abs(wrapTo(j * m.spacing - s, this.L)) < 80) here = Math.min(here, d); else there = Math.min(there, d); } return here < Math.min((Math.sqrt(there) + 2) ** 2, OUTSIDE ** 2);
  }
  /** Does the way from here to `s` lead across the end of a lap? */
  private ending(s: number): number { const d = wrapTo(s - this.s, this.L); if (d > 0) for (const e of this.ends) { const x = mod(e.s - this.s, this.L); if (x > 0 && x <= d) return e.s; } return -1; }
  /** May a cat that has left the road turn up at `s`? Not if it was carried there by a gap in the furniture rather than by its paws. */
  private fair(s: number, route: number): boolean {
    if (this.stroll) return true; const ahead = wrapTo(s - this.on, this.L); if (ahead - this.way * Math.max(this.rate[route], this.rate[this.route]) > GIFT) return false;
    return ahead - this.way - this.saves(this.route, ahead) - (route === this.route ? 0 : this.saves(route, ahead)) <= GIFT; // a side way is short only as long as one is on it
  }
  /** How much shorter side way `k` makes the next `ahead` units of the lap from where the cat left the road. */
  private saves(k: number, ahead: number): number {
    const rate = this.rate[k]; if (rate <= 1 || ahead <= 0) return 0; const r = this.routes[k], span = mod(r.to - r.from, this.L), a = mod(this.on - r.from, this.L), b = a + ahead;
    return (Math.max(0, Math.min(b, span) - a) + Math.max(0, Math.min(b - this.L, span))) * (1 - 1 / rate);
  }
  private advance(s: number): void { this.dist += wrapTo(s - this.s, this.L); this.s = s; }

  /** `riding`: on a rail. The ways with rails are looked at only then: whoever stands under one is not riding on it. */
  update(pos: Vector3, grounded: boolean, dt: number, riding = false): void {
    this.watch(pos, dt); const step = this.was.distanceTo(pos); if (step < 5) this.way += step; this.was.copy(pos); // further than that in one tick is a portal
    const now = standIn(this.routes, this.s, this.ctx); if (now && this.route !== now) this.detour(now, pos); else this.late = 0;
    const r0 = this.route; let r = this.data; let S = r.samples; const n = S.length; let best = Infinity, bi = this.i;
    for (let k = -10; k <= 26; k++) { const j = r.closed ? mod(this.i + k, n) : this.i + k; if (j < 0 || j >= n) continue; const d = S[j].pos.distanceToSquared(pos); if (d < best) { best = d; bi = j; } }
    best = Math.sqrt(best);
    if (this.want > 0 && this.route === 0) { // turning into the alternative it chose
      const k = this.want, q = this.routes[k], past = wrapTo(bi * r.spacing - q.from, this.L); if (past > -1.5 && past < 24) { let d2 = Infinity, j2 = 0; for (let j = 0; j < Math.min(30, q.samples.length); j++) { const d = q.samples[j].pos.distanceToSquared(pos); if (d < d2) { d2 = d; j2 = j; } } if (Math.sqrt(d2) < best + 3) { this.route = k; r = q; S = r.samples; bi = j2; best = Math.sqrt(d2); } }
    }
    // now and then look at the other routes and further away
    if (++this.tick % 10 === 0) {
      let gb = Infinity, gr = -1, gi = 0, stolen = Infinity; for (let k = 0; k < this.routes.length; k++) { if (k !== this.route && this.shut(k)) continue; const q = this.routes[k].samples; for (let j = 0; j < q.length; j += 2) { if (k === 0) { const x = this.instead(j); if (x && x !== this.late) continue; } if (grounded && !riding && (q[j].flags & RF.RAIL) !== 0) continue; let d = q[j].pos.distanceToSquared(pos); if (!grounded && k !== this.route && d > (q[j].halfWidth + 5) ** 2) continue; /* flying past another way is not taking it */ if (d < gb && grounded) d += storey(t.copy(pos).sub(q[j].pos).dot(q[j].up)); if (d < gb) { const s = this.mainS(k, j), jump = wrapTo(s - this.s, this.L); if (jump > 0 && (!this.fair(s, k) || (!this.stroll && ![-1, this.through].includes(this.ending(s))))) { if (grounded && d < (q[j].halfWidth + 1) ** 2) stolen = Math.min(stolen, d); } else if (jump < this.skip && jump > -60) { gb = d; gr = k; gi = j; } /* neither under a bridge nor on the floor of a hall with several storeys: whoever drops back further than this is lost, and fetched */ } } }
      const w = S[bi].halfWidth, dy = Math.abs(t.copy(pos).sub(S[bi].pos).dot(S[bi].up)), under = grounded && (S[bi].flags & RF.RAIL) !== 0 && dy > 0.9 /* standing below a rail is not riding on it */, keep = !under && (this.want >= 0 ? best < w + 10 && dy < 4.5 : best < Math.max(2.5, w * 0.85)); // routes run side by side and across each other: stay with ours while we are on it
      gb = Math.sqrt(gb); if (under) best = Infinity; const now = grounded && !keep ? Math.sqrt(best * best + storey(dy)) : best; if (gr >= 0 && !(keep && gr !== this.route) && (gr !== this.route || Math.abs(gi - bi) > 3) && gb < now - (gr === this.route || gr !== 0 ? 0.8 : 0.2) && (gb < now * 0.75 || gr !== this.route)) { this.route = gr; bi = gi; best = this.routes[gr].samples[gi].pos.distanceTo(pos); }
      else if (!r.closed && bi >= n - 2) { // off the end of an alternative: carry on along the main route
        const m = this.routes[0]; this.route = 0; bi = Math.round(r.to / m.spacing) % m.samples.length; best = m.samples[bi].pos.distanceTo(pos);
      }
      r = this.data; S = r.samples; if (grounded) this.cut = stolen < gb * gb && best > S[bi].halfWidth + 3 ? this.cut + dt * 10 : Math.max(0, this.cut - dt * 10); /* a hop, or two steps beside the road, does not shake off the paw */
    }
    const s = this.mainS(this.route, bi), jump = wrapTo(s - this.s, this.L), end = this.ending(s); if (!this.stroll && jump > 0 && (!this.fair(s, r0) || (end >= 0 && end !== this.through && (jump > 6 || Math.abs(t.copy(pos).sub(S[bi].pos).dot(u.crossVectors(S[bi].tan, S[bi].up))) > S[bi].halfWidth + BESIDE)))) { this.route = r0; bi = this.i; r = this.data; S = r.samples; best = S[bi].pos.distanceTo(pos); } // cutting out a bend, or past the line and not across it
    this.i = bi; this.off = best; this.advance(this.mainS(this.route, bi)); const q = S[bi]; t.copy(pos).sub(q.pos); this.side = t.dot(u.crossVectors(q.tan, q.up));
    const low = -t.dot(q.up), ebb = this.data.ebb ?? 0, bed = grounded && ebb > 0 && low > 0.5 && low < ebb + 2.2 ? BED : 0, near = best < q.halfWidth + 3 || (bed > 0 && best ** 2 - low ** 2 < (q.halfWidth + bed + 2) ** 2); // down there the whole street is the road, not only what lies under the line
    if (near && (grounded || (Math.abs(this.side) < q.halfWidth && t.dot(q.up) > -0.3))) { this.overR = this.route; this.overI = bi; }
    if (grounded && near) { this.lost = 0; if (q.safe) { this.safeR = this.route; this.safeI = bi; } } else if (best > q.halfWidth + bed + (grounded ? 9 : 45)) this.lost += dt; if (near) { this.on = this.s; this.way = 0; this.cut = 0; }
    this.free = !standIn(this.routes, this.s, this.ctx);
  }

  private fails = 0; private failAt = NaN;

  /** Is there a floor here that moves (a turntable, a raft), and will it still be there when somebody has been set down on it? RaceSim knows. */
  firm: ((q: RouteSample) => boolean) | null = null; /** It is such a place. */ private afloat = false; private had = 0;
  /** The nearest safe place at or before sample `i` of way `k`, and never further on than the cat has had its road under it (`had`), give or take `SLACK`. Returns how far back that is, or Infinity from `most` on. With `most` moving floors count, too. */
  private behind(k: number, i: number, most = Infinity): number {
    if (k !== 0 && this.shut(k)) { const m = this.routes[0]; i = Math.floor(this.mainS(k, i) / m.spacing) % m.samples.length; k = 0; } // that way is gone
    if (k === 0) { const x = this.instead(i); if (x) { k = x; i = along(this.routes[x], i * this.routes[0].spacing, this.L); } }
    this.afloat = false; let far = 0;
    for (let guard = 0; guard < 4000; guard++) { const q = this.routes[k].samples[i]; far = wrapTo(this.had - this.mainS(k, i), this.L); if (far >= most) return Infinity; if (q.safe ? far > -SLACK : far > -1e-6 && most < Infinity && this.clear(k, i) && this.firm!(q)) { this.afloat = !q.safe; break; } [k, i] = this.before(k, i); }
    this.spotR = k; this.spotI = i; return far;
  }
  /** Room for a run-up from here before the next leap or wall. */
  private clear(k: number, i: number): boolean { const r = this.routes[k], S = r.samples; if (S[i].flags & 31) return false; for (let n = 1; n <= 14; n++) if (S[r.closed ? (i + n) % S.length : Math.min(S.length - 1, i + n)].flags & (RF.AIR | RF.CLIMB | RF.WALL_L | RF.WALL_R)) return false; return true; }
  /** One sample back, on the ways that are open now. */
  private before(k: number, i: number): [number, number] {
    const r = this.routes[k]; if (--i < 0) { if (r.closed) i = r.samples.length - 1; else { const m = this.routes[0]; k = 0; i = Math.round(r.from / m.spacing) % m.samples.length; } }
    if (k === 0) { const x = this.instead(i); if (x) { k = x; i = this.routes[x].samples.length - 2; } } return [k, i];
  }
  /** Looks for the place where the paw should set this cat down: the last safe one it has been at or flown over. Where that is far back it may be a floor that moves, or, if there is none along its side way (jellyfish, washing lines), the road beside it. */
  aim(): void {
    this.had = this.mainS(this.overR, this.overI); if (wrapTo(this.had - this.s, this.L) > 0) this.had = this.s;
    let far = Infinity, k = 0, i = 0, afloat = false; const take = (x: number, less = 0): void => { if (x < far - less) { far = x; k = this.spotR; i = this.spotI; afloat = this.afloat; } };
    take(this.behind(this.safeR, this.safeI)); take(this.behind(this.overR, this.overI)); const M = this.routes[0], here = Math.floor(this.had / M.spacing) % M.samples.length;
    if (far > FAR && this.firm) take(this.behind(this.overR, this.overI, far)); if (far > FAR) take(this.behind(0, here), FAR / 2);
    this.spotR = k; this.spotI = i; this.afloat = afloat;
  }

  /** A good place to come back to: a little before the last safe spot. Whoever fails the same bit three times is carried across it. Moves the tracker there. */
  respawn(pos: Vector3, fwd: Vector3, up: Vector3): void {
    this.aim(); let k = this.spotR, i = this.spotI, r = this.routes[k]; let back = Math.round(7 / r.spacing); const at = this.mainS(k, i); this.fails = Math.abs(wrapTo(at - this.failAt, this.L)) < 45 ? this.fails + 1 : 0; this.failAt = at;
    if (this.fails >= 2) { // third time lucky: over the stretch that keeps going wrong. It must begin near the place of the accident
      let K = k, I = i, q = this.routes[K], gap = !q.samples[I].safe; const reach = Math.round(80 / q.spacing); this.fails = 0;
      for (let n = 0; n < (gap ? 600 : reach); n++) {
        I++; if (I >= q.samples.length) { if (q.closed) I = 0; else { const m = this.routes[0]; I = Math.round(q.to / m.spacing) % m.samples.length; K = 0; q = m; } } if (K === 0) { const x = this.instead(I); if (x) { K = x; I = 1; q = this.routes[x]; } }
        if (!q.samples[I].safe) gap = true; else if (gap) { k = K; i = I; r = q; back = 0; this.afloat = false; break; }
      }
    }
    let K0 = -1, I0 = 0; // a few steps back for a run-up, but never far, nor over a gap or a wall that has been mastered already
    for (let guard = 0; guard < 4000 && !this.afloat; guard++) { const s = r.samples[i]; if (s.safe) { if (back <= 0) break; K0 = k; I0 = i; } else if (K0 >= 0 && (s.flags & (RF.AIR | RF.CLIMB | RF.WALL_L | RF.WALL_R | RF.RAIL) || back * r.spacing < -20)) { k = K0; i = I0; r = this.routes[k]; break; } back--; [k, i] = this.before(k, i); r = this.routes[k]; }
    const q = r.samples[i]; pos.copy(q.pos); up.copy(q.up); fwd.copy(q.tan).addScaledVector(up, -q.tan.dot(up)).normalize(); this.put(k, i); this.safeR = this.overR = k; this.safeI = this.overI = i;
  }
}
const t = new Vector3(), u = new Vector3();

/** Which way stands in for the main road at `s` just now (see AltOptions.instead), or 0 for the road itself. */
export function standIn(R: readonly RouteData[], s: number, ctx?: MotionContext): number {
  for (let k = 1; k < R.length; k++) { const r = R[k]; if (!r.instead) continue; const f = ctx?.finalT ?? -1; if (r.when === 'early' ? f >= 0 : r.when === 'final' && f < (r.settle ?? 0)) continue; if (r.from < r.to ? s > r.from + 1 && s < r.to - 1 : s > r.from + 1 || s < r.to - 1) return k; }
  return 0;
}

/** The sample of a way that stands in for the main road which matches the place `s` on that road. */
export const along = (r: RouteData, s: number, L: number): number => clamp(Math.round((mod(s - r.from, L) / Math.max(1, mod(r.to - r.from, L))) * (r.samples.length - 1)), 0, r.samples.length - 1);

/** The sample at distance `s` of a lap, on whichever road is open there. */
export function roadAt(R: readonly RouteData[], s: number, ctx?: MotionContext): RouteSample { const m = R[0]; s = mod(s, m.length); const k = standIn(R, s, ctx), r = R[k]; return k ? r.samples[along(r, s, m.length)] : m.samples[Math.round(s / m.spacing) % m.samples.length]; }

/** Laps finished after `dist` units from the start line, where laps may be roads of their own (TrackData.laps). */
export function lapAt(track: Pick<TrackData, 'routes' | 'laps'>, dist: number): number { const L = track.routes[0].length, M = track.laps; if (!M) return Math.floor(dist / L + 1e-6); const round = Math.floor(dist / L), x = dist - round * L; let n = round * M.length; for (const m of M) if (x >= m - 1e-6) n++; return n; }
/** The distance at which the `n`th lap ends. */
export function lapEnd(track: Pick<TrackData, 'routes' | 'laps'>, n: number): number { const L = track.routes[0].length, M = track.laps; if (!M) return n * L; const i = n - 1; return Math.floor(i / M.length) * L + M[((i % M.length) + M.length) % M.length]; }
/** The stretch of the main road a cat is on that looks like a lap: all of it, or the one between two marks. */
export function stretch(track: Pick<TrackData, 'routes' | 'laps'>, s: number): [number, number] { const L = track.routes[0].length, M = track.laps; if (!M) return [0, L]; let a = 0; for (const m of M) { if (s < m) return [a, m]; a = m; } return [a, L]; }

/** Looks forward along the planned way: the main lap, plus the alternative a bot has decided to take. */
export class Guide {
  readonly routes: RouteData[]; readonly tr: Tracker;
  /** Index of the alternative to turn into, or 0. */
  plan = 0;
  constructor(tr: Tracker) { this.tr = tr; this.routes = tr.routes; }

  /** Straight on, past the point where the road goes on somewhere else: through a portal, or off a wall. */
  private beyond(r: RouteData, i: number, over: number): RouteSample { const q = r.samples[i], o = this.far; o.pos.copy(q.pos).addScaledVector(q.tan, over); o.tan.copy(q.tan); o.up.copy(q.up); o.halfWidth = q.halfWidth; o.s = q.s; return o; }
  private far: RouteSample = { pos: new Vector3(), tan: new Vector3(), up: new Vector3(), s: 0, halfWidth: 4, curv: 0, flags: 0, safe: false, pace: 1 };
  /** The sample `d` units ahead of the tracker. */
  ahead(d: number): RouteSample {
    if (this.tr.data.gates && d > 0) { const r = this.tr.data, x = this.tr.i * r.spacing; for (const g of r.gates!) { const at = g * r.spacing; if (at >= x && x + d > at + r.spacing * 0.5) return this.beyond(r, g, x + d - at); } }
    let r = this.tr.data, x = this.tr.i * r.spacing + d;
    if (!r.closed) { if (x <= r.length) return r.samples[clamp(Math.round(x / r.spacing), 0, r.samples.length - 1)]; x = r.to + (x - r.length); r = this.routes[0]; return r.samples[Math.round(mod(x, r.length) / r.spacing) % r.samples.length]; }
    const a = this.plan > 0 ? this.routes[this.plan] : null;
    if (a) { const to = mod(a.from - this.tr.i * r.spacing, r.length); if (to < d && to < r.length * 0.5) { const y = d - to; if (y <= a.length) return a.samples[clamp(Math.round(y / a.spacing), 0, a.samples.length - 1)]; x = a.to + (y - a.length); } }
    return r.samples[Math.round(mod(x, r.length) / r.spacing) % r.samples.length];
  }

  /** Signed turning (radians, + = right) of the way between two distances ahead. */
  bend(from: number, to: number): number { let k = 0; const st = 3; for (let d = from; d < to; d += st) { const q = this.ahead(d); if (!(q.flags & (RF.AIR | RF.CLIMB))) k += q.curv * st; } return k; }

  /** First sample ahead matching a test, with its distance, or null within `max`. */
  find(test: (q: RouteSample) => boolean, max: number, from = 0): { q: RouteSample; d: number } | null { for (let d = from; d <= max; d += 1.5) { const q = this.ahead(d); if (test(q)) return { q, d }; } return null; }
}
