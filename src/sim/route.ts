// Where is everybody? Progress along the track, laps, shortcuts, and where to put a cat back.
import { Vector3 } from 'three';
import { clamp, mod } from '../core/math.ts';
import { RF } from '../core/types.ts';
import type { MotionContext, RouteData, RouteSample, TrackData } from '../core/types.ts';

/** The furthest anyone may skip ahead by leaving the route (share of a lap). Designed alternatives are not limited by this. */
const MAX_SKIP = 0.14;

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
  private safeR = 0; private safeI = 0; private tick = 0;
  /** Where on the lap somebody was before getting lost, and where they were last carried to. */
  private on = 0;

  constructor(track: Pick<TrackData, 'routes'>, pos: Vector3, ctx?: MotionContext) { this.routes = track.routes; this.L = track.routes[0].length; this.ctx = ctx;
    const o = this.routes[0].samples[0]; this.line = this.routes.map((r) => { if (r.closed || r.to >= r.from) return 0; let was = false; const i = r.samples.findIndex((q) => { t.copy(q.pos).sub(o.pos); const x = t.dot(o.tan), near = Math.abs(x) < 30 && u.crossVectors(o.tan, o.up).dot(t) ** 2 < 900, hit = was && near && x >= 0; was = near && x < 0; return hit; }); return i > 0 ? i * r.spacing : 0; });
    this.reset(pos); this.dist = wrapTo(this.s, this.L); }

  private ctx?: MotionContext;
  /** How far along each alternative the finish line is crossed (0 = it is not): that is where the lap counts. */
  private line: number[];
  /** Routes that exist only before or only during the final lap. */
  private shut(k: number): boolean {
    const w = this.routes[k].when, t = this.ctx?.finalT; if (!w || t === undefined) return false; if (w === 'early') return t >= 0;
    return t < 0 || (this.want !== k && t < (this.routes[k].settle ?? 0) - 0.5); // the last lap begins with the leader; nobody else should be caught by a way that is still unfolding
  }

  get data(): RouteData { return this.routes[this.route]; }
  get sample(): RouteSample { return this.data.samples[this.i]; }

  /** Finds the nearest spot on any route, ignoring history. Does not touch the lap count. */
  reset(pos: Vector3): void { let b = Infinity; this.routes.forEach((r, k) => { if (!this.shut(k)) r.samples.forEach((q, i) => { const d = q.pos.distanceToSquared(pos); if (d < b - 1e-6) { b = d; this.route = k; this.i = i; } }); }); this.s = this.mainS(this.route, this.i); this.safeR = this.route; this.safeI = this.i; this.lost = 0; }

  /** Puts the tracker on a known spot (after a respawn). */
  put(route: number, i: number): void { this.route = route; this.i = i; this.advance(this.mainS(route, i)); this.lost = 0; this.on = this.s; }

  mainS(route: number, i: number): number {
    const r = this.routes[route], d = i * r.spacing, n = this.line[route]; if (r.closed) return d;
    if (n > 0) return d < n ? r.from + (d / n) * (this.L - r.from) : mod(((d - n) / Math.max(1, r.length - n)) * r.to, this.L);
    return mod(r.from + (d / r.length) * mod(r.to - r.from, this.L), this.L);
  }
  private advance(s: number): void { this.dist += wrapTo(s - this.s, this.L); this.s = s; }

  update(pos: Vector3, grounded: boolean, dt: number): void {
    let r = this.data; let S = r.samples; const n = S.length; let best = Infinity, bi = this.i;
    for (let k = -10; k <= 26; k++) { const j = r.closed ? mod(this.i + k, n) : this.i + k; if (j < 0 || j >= n) continue; const d = S[j].pos.distanceToSquared(pos); if (d < best) { best = d; bi = j; } }
    best = Math.sqrt(best);
    if (this.want > 0 && this.route === 0) { // turning into the alternative it chose
      const k = this.want, q = this.routes[k], past = wrapTo(bi * r.spacing - q.from, this.L); if (past > -1.5 && past < 24) { let d2 = Infinity, j2 = 0; for (let j = 0; j < Math.min(30, q.samples.length); j++) { const d = q.samples[j].pos.distanceToSquared(pos); if (d < d2) { d2 = d; j2 = j; } } if (Math.sqrt(d2) < best + 3) { this.route = k; r = q; S = r.samples; bi = j2; best = Math.sqrt(d2); } }
    }
    // now and then look at the other routes and further away
    if (++this.tick % 10 === 0) {
      let gb = Infinity, gr = -1, gi = 0; for (let k = 0; k < this.routes.length; k++) { if (k !== this.route && this.shut(k)) continue; const q = this.routes[k].samples; for (let j = 0; j < q.length; j += 2) { if (grounded && (q[j].flags & RF.RAIL) !== 0) continue; let d = q[j].pos.distanceToSquared(pos); if (!grounded && k !== this.route && d > (q[j].halfWidth + 5) ** 2) continue; /* flying past another way is not taking it */ if (d < gb && grounded) d += storey(t.copy(pos).sub(q[j].pos).dot(q[j].up)); if (d < gb) { const jump = wrapTo(this.mainS(k, j) - this.s, this.L); if (jump < this.L * MAX_SKIP && jump > -60 && (this.lost === 0 || wrapTo(this.mainS(k, j) - this.on, this.L) < this.L * MAX_SKIP)) { gb = d; gr = k; gi = j; } /* neither under a bridge nor on the floor of a hall with several storeys: whoever drops back further than this is lost, and fetched */ } } }
      const w = S[bi].halfWidth, dy = Math.abs(t.copy(pos).sub(S[bi].pos).dot(S[bi].up)), under = grounded && (S[bi].flags & RF.RAIL) !== 0 && dy > 0.9 /* standing below a rail is not riding on it */, keep = !under && (this.want >= 0 ? best < w + 10 && dy < 4.5 : best < Math.max(2.5, w * 0.85)); // routes run side by side and across each other: stay with ours while we are on it
      gb = Math.sqrt(gb); if (under) best = Infinity; const now = grounded && !keep ? Math.sqrt(best * best + storey(dy)) : best; if (gr >= 0 && !(keep && gr !== this.route) && (gr !== this.route || Math.abs(gi - bi) > 3) && gb < now - (gr === this.route || gr !== 0 ? 0.8 : 0.2) && (gb < now * 0.75 || gr !== this.route)) { this.route = gr; bi = gi; best = this.routes[gr].samples[gi].pos.distanceTo(pos); }
      else if (!r.closed && bi >= n - 2) { // off the end of an alternative: carry on along the main route
        const m = this.routes[0]; this.route = 0; bi = Math.round(r.to / m.spacing) % m.samples.length; best = m.samples[bi].pos.distanceTo(pos);
      }
      r = this.data; S = r.samples;
    }
    this.i = bi; this.off = best; this.advance(this.mainS(this.route, bi)); const q = S[bi]; t.copy(pos).sub(q.pos); this.side = t.dot(u.crossVectors(q.tan, q.up));
    if (grounded && best < q.halfWidth + 3) { this.lost = 0; if (q.safe) { this.safeR = this.route; this.safeI = bi; } } else if (best > q.halfWidth + (grounded ? 9 : 45)) this.lost += dt; if (this.lost === 0) this.on = this.s;
  }

  private fails = 0; private failAt = NaN;

  /** A good place to come back to: a little before the last safe spot. Whoever fails the same bit three times is carried across it. Moves the tracker there. */
  respawn(pos: Vector3, fwd: Vector3, up: Vector3): void {
    if (this.safeR !== 0 && this.shut(this.safeR)) { const m = this.routes[0]; this.safeI = Math.floor(this.mainS(this.safeR, this.safeI) / m.spacing) % m.samples.length; this.safeR = 0; } // that way is gone
    let k = this.safeR, i = this.safeI, r = this.routes[k]; let back = Math.round(7 / r.spacing); const at = this.mainS(k, i); this.fails = Math.abs(wrapTo(at - this.failAt, this.L)) < 45 ? this.fails + 1 : 0; this.failAt = at;
    if (this.fails >= 2) { // third time lucky: over the stretch that keeps going wrong. It must begin near the place of the accident
      let K = k, I = i, q = this.routes[K], gap = !q.samples[I].safe; const reach = Math.round(80 / q.spacing); this.fails = 0;
      for (let n = 0; n < (gap ? 600 : reach); n++) {
        I++; if (I >= q.samples.length) { if (q.closed) I = 0; else { const m = this.routes[0]; I = Math.round(q.to / m.spacing) % m.samples.length; K = 0; q = m; } }
        if (!q.samples[I].safe) gap = true; else if (gap) { k = K; i = I; r = q; back = 0; break; }
      }
    }
    let K0 = -1, I0 = 0; // a few steps back for a run-up, but never back over a gap or a wall that has been mastered already
    for (let guard = 0; guard < 4000; guard++) { const s = r.samples[i]; if (s.safe) { if (back <= 0) break; K0 = k; I0 = i; } else if (K0 >= 0 && s.flags & (RF.AIR | RF.CLIMB | RF.WALL_L | RF.WALL_R | RF.RAIL)) { k = K0; i = I0; r = this.routes[k]; break; } back--; i--; if (i < 0) { if (r.closed) i = r.samples.length - 1; else { const from = r.from; k = 0; r = this.routes[0]; i = Math.round(from / r.spacing) % r.samples.length; } } }
    const q = r.samples[i]; pos.copy(q.pos); up.copy(q.up); fwd.copy(q.tan).addScaledVector(up, -q.tan.dot(up)).normalize(); this.put(k, i); this.safeR = k; this.safeI = i;
  }
}
const t = new Vector3(), u = new Vector3();

/** Looks forward along the planned way: the main lap, plus the alternative a bot has decided to take. */
export class Guide {
  readonly routes: RouteData[]; readonly tr: Tracker;
  /** Index of the alternative to turn into, or 0. */
  plan = 0;
  constructor(tr: Tracker) { this.tr = tr; this.routes = tr.routes; }

  /** The sample `d` units ahead of the tracker. */
  ahead(d: number): RouteSample {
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
