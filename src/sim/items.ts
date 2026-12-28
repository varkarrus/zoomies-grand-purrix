// Thirteen ways to be a menace. Everything loose in the world is an Entity; the race owns the list and steps it here.
import { Quaternion, Vector3 } from 'three';
import { clamp, damp, lerp, mod } from '../core/math.ts';
import { Rng } from '../core/rng.ts';
import { RF } from '../core/types.ts';
import type { Entity, EntityKind, ItemId, RouteData, StunKind, ZoneData } from '../core/types.ts';
import type { Cat } from './cat.ts';
import type { RaceSim } from './race.ts';
import { along, Guide, standIn, Tracker } from './route.ts';
import { T } from './tuning.ts';
import { makeHit } from './world.ts';
import { enters, inZone, through, turnOf } from './zones.ts';

/** Chances by position in the field, from first (0) to last (1). Interpolated between the columns. */
const ODDS: Record<ItemId, [number, number, number, number, number]> = {
  //          1st   ~3rd  mid   ~6th  last
  kibble:   [30,   10,   3,    0,    0],
  cucumber: [26,   14,   8,    2,    0],
  box:      [20,   12,   8,    4,    0],
  hairball: [16,   22,   14,   6,    0],
  hiss:     [6,    8,    8,    5,    3],
  yarn:     [0,    16,   18,   10,   2],
  catnip:   [2,    14,   18,   10,   4],
  feather:  [0,    4,    7,    7,    4],
  catnip3:  [0,    0,    10,   20,   20],
  roomba:   [0,    0,    2,    12,   24],
  tuna:     [0,    0,    3,    14,   24],
  cone:     [0,    0,    1,    5,    9],
  reddot:   [0,    0,    0,    5,    8],
};
const RARE: Partial<Record<ItemId, number>> = { reddot: 35, cone: 40 }; // seconds before another one may appear

export const ITEM_IDS = Object.keys(ODDS) as ItemId[];
const COUNT: Partial<Record<ItemId, number>> = { catnip3: 3 };

interface Held { item: ItemId | null; count: number; rolling: number; next: ItemId; hurry: boolean; edge: boolean }
interface Mind { tracker?: Tracker; guide?: Guide; bounces: number; stage: number; t: number; rest: boolean }

const a = new Vector3(), b = new Vector3(), c = new Vector3(), up = new Vector3(), h = makeHit(), qt = new Quaternion();

export class ItemSystem {
  readonly held: Held[]; readonly list: Entity[] = []; private minds = new Map<number, Mind>(); private race: RaceSim; private rng: Rng; private id = 1; private last: Partial<Record<ItemId, number>> = {}; private portals: ZoneData[]; private cannons: ZoneData[];
  readonly rides: { t: number; dist: number; lane: number; /** Falling this fast. */ fall: number; /** Overtime: seconds it has been looking for a good place to let go. */ late: number }[]; // roomba autopilots, t > 0 while riding

  constructor(race: RaceSim, n: number, seed: number) { this.race = race; this.portals = race.zones.filter((z) => z.kind === 'portal'); this.cannons = race.zones.filter((z) => z.kind === 'cannon'); this.rng = new Rng(seed ^ 0x51ab); this.held = Array.from({ length: n }, () => ({ item: null, count: 0, rolling: 0, next: 'kibble', hurry: false, edge: true })); this.rides = Array.from({ length: n }, () => ({ t: 0, dist: 0, lane: 0, fall: 0, late: 0 })); }

  /** A cat ran through an item box. */
  roll(cat: number): void {
    const s = this.held[cat]; if (s.item || s.rolling > 0) return; const R = this.race; const n = R.cats.length; const p = n > 1 ? R.place[cat] - 1 : 0; let x = n > 1 ? p / (n - 1) : 0.4;
    // far behind counts as further back, far ahead as further forward
    const lead = R.trackers[R.order[0]].dist - R.trackers[cat].dist; if (p > 0) x = clamp(lerp(x, lead / 260, 0.35), 0.12, 1); if (R.cfg.items === 'frantic') x = lerp(x, 1, 0.55);
    const w = ITEM_IDS.map((k) => { const o = ODDS[k], y = x * 4, i = Math.min(3, Math.floor(y)); let v = lerp(o[i], o[i + 1], y - i); const rare = RARE[k]; if (rare && (R.time < 25 || R.time - (this.last[k] ?? -99) < rare || p === 0 || lead < 40)) v = 0; if (k === 'feather' && R.track.routes.some((r) => r.needs === 'feather')) v *= 1.6; return v; });
    s.next = this.rng.weighted(ITEM_IDS, w); if (RARE[s.next]) this.last[s.next] = R.time; s.rolling = 2.1; s.hurry = false;
  }
  give(cat: number, item: ItemId, count = COUNT[item] ?? 1): void { const s = this.held[cat]; s.item = item; s.count = count; s.rolling = 0; const slots = this.race.cats[cat].itemSlots; slots.length = 0; slots.push(item); this.race.emit({ t: 'item-get', cat, item }); }
  drop(cat: number): void { const s = this.held[cat]; s.item = null; s.count = 0; s.rolling = 0; this.race.cats[cat].itemSlots.length = 0; }

  step(dt: number): void {
    const R = this.race;
    for (let i = 0; i < this.held.length; i++) {
      const s = this.held[i], inp = R.inputs[i], cat = R.cats[i], press = inp.item && !s.edge; s.edge = inp.item;
      if (s.rolling > 0) { s.rolling -= dt * (s.hurry ? 6 : 1); if (press && s.rolling < 1.3) s.hurry = true; if (s.rolling <= 0) this.give(i, s.next); }
      else if (press && s.item && cat.state !== 'stun' && cat.state !== 'respawn' && cat.state !== 'ride' && cat.state !== 'launch') this.use(i, inp.lookBack || inp.brake > 0.4);
      if (this.rides[i].t > 0) this.ride(i, dt);
    }
    for (const e of this.list) if (!e.dead) { this.think(e, dt); if (e.kind !== 'hiss' && e.kind !== 'reddot') for (const z of this.portals) if (enters(z, e.pos, e.vel)) { const q = turnOf(z, qt); through(z, q, e.pos); e.vel.applyQuaternion(q); e.up.applyQuaternion(q); break; } }
    for (let i = this.list.length - 1; i >= 0; i--) if (this.list[i].dead) { this.minds.delete(this.list[i].id); this.list.splice(i, 1); }
  }

  private spawn(kind: EntityKind, owner: number, pos: Vector3, vel: Vector3, life: number, scale = 1): Entity { const e: Entity = { id: this.id++, kind, owner, target: -1, pos: pos.clone(), vel: vel.clone(), up: this.race.cats[owner].up.clone(), age: 0, life, scale, dead: false }; this.list.push(e); this.minds.set(e.id, { bounces: 0, stage: 0, t: 0, rest: false }); return e; }
  private pop(e: Entity): void { if (e.dead) return; e.dead = true; this.race.emit({ t: 'entity-pop', kind: e.kind, pos: e.pos.clone() }); }

  private use(i: number, back: boolean): void {
    const R = this.race, s = this.held[i], cat = R.cats[i], item = s.item!; R.emit({ t: 'item-use', cat: i, item }); s.count--; if (s.count <= 0) this.drop(i); cat.style(0.03, R);
    const fwd = a.copy(cat.h), v = cat.speed;
    switch (item) {
      case 'kibble': cat.kibble = Math.min(T.kibbleMost, cat.kibble + 3); cat.boost('item', 1.12, 0.4, 0, R); break;
      case 'catnip': case 'catnip3': { const [m, t] = T.boost.item; if (cat.state === 'climb') cat.climbV = Math.max(cat.climbV, 20); cat.boost('item', m, t, 2, R); break; }
      case 'hairball': {
        const e = this.spawn('hairball', i, b.copy(cat.pos).addScaledVector(cat.up, 0.7).addScaledVector(fwd, back ? -1.6 : 1.7), c.copy(fwd).multiplyScalar(back ? -6 : Math.max(v, 12) + T.topSpeed[R.cfg.cc] * 0.75), back ? 40 : 7); if (back) this.minds.get(e.id)!.rest = true; break;
      }
      case 'yarn': {
        let best = -1, bd = Infinity; const my = R.trackers[i].dist; for (let k = 0; k < R.cats.length; k++) { const d = R.trackers[k].dist - my; if (k !== i && d > 0 && d < bd && !R.finished[k]) { bd = d; best = k; } }
        const e = this.spawn('yarn', i, b.copy(cat.pos).addScaledVector(cat.up, 0.8).addScaledVector(fwd, 1.7), c.copy(fwd).multiplyScalar(T.topSpeed[R.cfg.cc] * 1.45), 14); e.target = best; this.minds.get(e.id)!.tracker = this.follow(i); break;
      }
      case 'cucumber': this.spawn('cucumber', i, b.copy(cat.pos).addScaledVector(cat.up, 0.6).addScaledVector(fwd, back || v > 4 ? -1.8 : 1.8), c.copy(fwd).multiplyScalar(back || v < 4 ? -3 : 0).addScaledVector(cat.up, 5), 90); break;
      case 'box': cat.boxed = true; break;
      case 'feather': cat.superJump(R); break;
      case 'hiss': {
        this.spawn('hiss', i, cat.pos, c.set(0, 0, 0), 0.45); const range = 9.5;
        for (const o of R.cats) { if (o === cat) continue; const d = o.pos.distanceTo(cat.pos); if (d < range && o.hurt('spin', 'hiss', i, R)) { b.copy(o.pos).sub(cat.pos).normalize(); o.vel.addScaledVector(b, 14 * (1 - d / range) + 4); } }
        for (const e of this.list) if (e.kind !== 'hiss' && e.pos.distanceTo(cat.pos) < range + 1.5) this.pop(e); break;
      }
      case 'tuna': cat.tunaT = T.tunaTime; cat.invul = 0; cat.coneT = 0; cat.boost('item', 1.35, 0.8, 2, R); break;
      case 'cone': for (let k = 0; k < R.cats.length; k++) if (R.trackers[k].dist > R.trackers[i].dist && !R.finished[k] && R.cats[k].tunaT <= 0 && R.cats[k].state !== 'ride') { const o = R.cats[k]; if (o.boxed) { o.boxed = false; R.emit({ t: 'block', cat: k }); } else { o.coneT = 5.2 + 1.3 * (1 - (R.place[k] - 1) / R.cats.length); o.boostT = 0; R.emit({ t: 'hit', cat: k, kind: 'bonk', by: 'cone', from: i }); } } break;
      case 'reddot': { const e = this.spawn('reddot', i, b.copy(cat.pos).addScaledVector(fwd, 3), c.set(0, 0, 0), 22); e.target = R.order.find((k) => !R.finished[k]) ?? R.order[0]; this.minds.get(e.id)!.tracker = this.follow(i); break; }
      case 'roomba': { const r = this.rides[i]; r.t = 6.5; r.dist = r.fall = r.late = 0; r.lane = R.trackers[i].side; cat.coneT = 0; cat.rideOn(true); break; }
    }
  }

  private follow(i: number): Tracker { const R = this.race; return new Tracker(R.track, R.cats[i].pos, R.ctx).like(R.trackers[i], R.cats[i].pos); }

  /** The robot vacuum knows the way, ignores everyone, and does not care for walls or gaps. */
  private ride(i: number, dt: number): void {
    const R = this.race, r = this.rides[i], cat = R.cats[i], tr = R.trackers[i]; if (cat.state !== 'ride') { r.t = 0; return; }
    if (cat.shot) { r.dist = 0; this.squash(i); return; } // flying costs it no battery, and where it comes down it looks for the road again
    // into the cannon together: driving along the way of the flight took twice as long as the flight. Side ways that end in the air in front of a cannon count on the leap, and a vent that puffs now and then has to take a vacuum cleaner whenever it comes, if this way leads through it
    const fro = tr.sample, air = (fro.flags & RF.AIR) !== 0; for (const z of this.cannons) { if (z.level && cat.pos.y > z.level(R.time, R.ctx)) continue; const open = !z.when || z.when(R.time, R.ctx); if (open && inZone(z, cat.pos)) { cat.fire(z, R, true); return; } if (!air || !(open || (tr.route > 0 && b.fromArray(z.path![0]).distanceToSquared(cat.pos) < 400 /* a falling tree catches people everywhere, but only while it falls */))) continue;
      for (let e = 0; e <= 7; e += 3.5) if ((inZone(z, a.copy(cat.pos).addScaledVector(fro.tan, e)) || (e > 0 && inZone(z, a.copy(cat.pos).addScaledVector(cat.h, e).addScaledVector(cat.up, e * 0.5)))) && this.leads(z, tr)) { cat.fire(z, R, true); return; } }
    const down = air && fro.up.y > 0.5 ? Math.min(1, -fro.tan.y) : 0; r.fall = down > 0.3 ? Math.min(T.terminal, r.fall + T.gravity * dt) : 0; // it falls as fast as a cat does
    r.t -= dt; const rt = tr.data, v = Math.max(cat.par.top * 1.5, cat.par.top * Math.sqrt(1 - down * down) + r.fall * down); r.lane *= 1 - damp(0.8, dt);
    if (r.dist === 0) { r.dist = tr.i * rt.spacing; this.rideRoute[i] = tr.route; } let k = this.rideRoute[i], q = tr.routes[k]; r.dist += v * dt; if (!q.closed && r.dist >= q.length) { r.dist = q.to + r.dist - q.length; k = this.rideRoute[i] = 0; q = tr.routes[0]; } if (q.closed) { r.dist = mod(r.dist, q.length); const x = standIn(tr.routes, r.dist, R.ctx); if (x && !(x === tr.late && this.onward(q, tr.routes[x], r.dist))) { k = this.rideRoute[i] = x; const w = tr.routes[x]; r.dist = Math.max(1, along(w, r.dist, q.length)) * w.spacing; q = w; } }
    const x = r.dist / q.spacing, j = Math.floor(x) % q.samples.length, n = q.closed ? (j + 1) % q.samples.length : Math.min(q.samples.length - 1, j + 1), f = x - Math.floor(x); let s0 = q.samples[j], s1 = q.samples[n], over = false;
    if (q.gates) for (const g of q.gates) { const s2 = q.samples[g], s3 = q.samples[(g + 1) % q.samples.length]; if (j >= g && j <= g + 12 && s2.pos.distanceTo(s3.pos) > q.spacing * 3 && cat.pos.distanceToSquared(s2.pos) < cat.pos.distanceToSquared(s3.pos)) { s0 = s1 = s2; a.copy(s2.pos).addScaledVector(s2.tan, r.dist - g * q.spacing); over = true; } } // the machine is through already, the cat behind it goes for the portal
    if (!over) a.copy(s0.pos).lerp(s1.pos, f); up.copy(s0.up).lerp(s1.up, f).normalize(); b.crossVectors(s0.tan, up); a.addScaledVector(b, clamp(r.lane, -s0.halfWidth + 1, s0.halfWidth - 1)); cat.pos.lerp(a, damp(12, dt)); if (cat.up.dot(up) < -0.98) cat.up.addScaledVector(b, 0.25); /* from the floor to a ceiling at once: over one shoulder, or it stays the wrong way up for good */ cat.up.lerp(up, damp(10, dt)).normalize(); c.copy(s0.tan).lerp(s1.tan, f); c.addScaledVector(cat.up, -c.dot(cat.up)); if (c.lengthSq() > 0.05) cat.h.lerp(c.normalize(), damp(10, dt)).addScaledVector(cat.up, -cat.h.dot(cat.up)).normalize(); cat.spd = v; cat.nrm.copy(cat.up); cat.vel.copy(cat.h).multiplyScalar(v); for (const z of this.portals) if (enters(z, cat.pos, cat.vel)) { cat.teleport(z, R); break; }
    this.squash(i);
    // it lets go on plain road only. The cat trails behind the machine: what its body is still passing counts too, and there must be a floor
    // and not in a bend, if there is an end to it soon: a cat that is suddenly on its own paws, half as fast again as it can turn, goes straight on
    const m = q.samples.length; let special = 0, bend = 0; for (let e = 0; e * q.spacing < 18; e++) bend = Math.max(bend, Math.abs(q.samples[q.closed ? mod(j + e, m) : Math.min(j + e, m - 1)].curv)); if (r.t <= 0) r.late += dt; for (let e = -Math.ceil(v / 12 / q.spacing) - 2; e <= 5; e++) special |= q.samples[q.closed ? mod(j + e, m) : clamp(j + e, 0, m - 1)].flags & 31;
    if (r.t <= 0 && !special && (bend < 0.03 || r.late > 1.6) && cat.up.dot(up) > 0.9 && R.world.ray(a.copy(cat.pos).addScaledVector(cat.up, 1), b.copy(cat.up).negate(), 3, h)) { r.t = 0; cat.pos.addScaledVector(cat.up, 0.3); cat.gravUp.copy(cat.up); cat.rideOn(false); cat.invul = 1; cat.boost('item', 1.2, 0.6, 1, R); }
    else if (r.t <= 0) r.t = 1e-3;
  }
  /** Does this cannon shoot along the way one is on? */
  private leads(z: ZoneData, tr: Tracker): boolean {
    const p = z.path![z.path!.length - 1]; b.set(p[0], p[1], p[2]); const near = (r: RouteData, i: number): boolean => { for (let n = 0, m = r.samples.length; n * r.spacing < 260 && (r.closed || i + n < m); n += 2) if (r.samples[(i + n) % m].pos.distanceToSquared(b) < 196) return true; return false; };
    const main = tr.routes[0]; return near(tr.data, tr.i) || (tr.route > 0 && near(main, Math.floor(mod(tr.data.to, tr.L) / main.spacing) % main.samples.length));
  }
  private squash(i: number): void { const R = this.race, cat = R.cats[i]; for (const o of R.cats) if (o !== cat && o.pos.distanceToSquared(cat.pos) < 6) o.hurt('squash', 'roomba', i, R); }
  private rideRoute: number[] = [];
  /** Another way has taken the place of the road under a machine: it finishes the old one, unless the new one is close by or there is no floor left. */
  private onward(main: RouteData, way: RouteData, s: number): boolean { const R = this.race, o = main.samples[Math.floor(s / main.spacing) % main.samples.length]; return o.pos.distanceToSquared(way.samples[along(way, s, main.length)].pos) > 100 && ((o.flags & 31) !== 0 || R.world.floorAt(o.pos, R.time, R.ctx, o.up) > 0); }

  private think(e: Entity, dt: number): void {
    const R = this.race, W = R.world, m = this.minds.get(e.id)!; e.age += dt; e.life -= dt; m.t += dt; if (e.life <= 0) { this.pop(e); return; }
    if (e.kind === 'hiss') { e.pos.copy(R.cats[e.owner].pos); return; }
    if (e.kind === 'reddot') { this.redDot(e, m, dt); return; }

    if (e.kind === 'yarn') { // follow the road until the target is close, then go for the ankles
      const t = e.target >= 0 ? R.cats[e.target] : null, tr = m.tracker!; tr.update(e.pos, true, dt); const speed = T.topSpeed[R.cfg.cc] * 1.5; if (t) { const near = t.pos.distanceTo(e.pos) < 15 && Math.abs(R.trackers[e.target].dist - tr.dist) < 30; if (near) a.copy(t.pos).addScaledVector(t.up, 0.6); else if (tr.data.gates) { const q = (m.guide ??= new Guide(tr)).ahead(8); a.copy(q.pos).addScaledVector(q.up, 0.8); up.copy(q.up); } else { const g = tr.data.samples, k = tr.i + Math.round(8 / tr.data.spacing); const q = tr.data.closed ? g[k % g.length] : k < g.length ? g[k] : tr.routes[0].samples[Math.round(tr.data.to / tr.routes[0].spacing) % tr.routes[0].samples.length]; a.copy(q.pos).addScaledVector(q.up, 0.8); up.copy(q.up); } b.copy(a).sub(e.pos).normalize().multiplyScalar(speed); e.vel.lerp(b, damp(near ? 7 : 9, dt)); e.pos.addScaledVector(e.vel, dt); e.up.lerp(near ? t.up : up, damp(8, dt)).normalize(); if (!(tr.sample.flags & 31)) this.hug(e); }
      else this.roll2(e, m, dt); if (e.age > 0.25) this.touch(e, 1.5, 'tangle', 'yarn'); return;
    }
    if (e.kind === 'hairball') { if (m.rest) this.settle(e, dt); else this.roll2(e, m, dt); this.touch(e, 1.25, 'spin', 'hairball'); return; }
    if (e.kind === 'cucumber') { this.settle(e, dt); this.touch(e, 1.7, 'launch', 'cucumber'); }
    void W;
  }

  /** Straight ahead, hugging the ground, bouncing off walls. */
  private roll2(e: Entity, m: Mind, dt: number): void {
    const W = this.race.world, v = e.vel.length() || 1; a.copy(e.vel).divideScalar(v);
    if (W.ray(e.pos, a, v * dt + 0.5, h) && Math.abs(h.n.dot(e.up)) < 0.6) { if (h.surf.type === 'water' || h.surf.type === 'kill' || ++m.bounces > 6) { this.pop(e); return; } e.vel.addScaledVector(h.n, -2 * e.vel.dot(h.n)); e.vel.addScaledVector(e.up, -e.vel.dot(e.up)).normalize().multiplyScalar(v); return; }
    e.pos.addScaledVector(e.vel, dt); this.hug(e, dt); if (e.pos.y < this.race.track.killY) this.pop(e);
  }
  private hug(e: Entity, dt = 0): void {
    const W = this.race.world; up.copy(e.up); a.copy(e.pos).addScaledVector(up, 0.9); b.copy(up).negate(); if (W.ray(a, b, 2.6, h)) { if (h.surf.type === 'water' || h.surf.type === 'kill') { if (dt) this.pop(e); return; } const y = h.p.clone().sub(e.pos).dot(up) + 0.7; e.pos.addScaledVector(up, y > -0.4 ? y : Math.max(y, -20 * (dt || 0.01))); const s = h.surf.type === 'sticky'; if (s) e.up.copy(h.n); const v = e.vel.length(); e.vel.addScaledVector(h.n, -e.vel.dot(h.n)); if (e.vel.lengthSq() > 1e-4) e.vel.normalize().multiplyScalar(v); } else if (dt) { e.pos.addScaledVector(up, -26 * dt); }
  }
  /** Falls, then stays where it lands. */
  private settle(e: Entity, dt: number): void {
    const W = this.race.world; b.copy(e.up).negate(); a.copy(e.pos).addScaledVector(e.up, 0.6); const vu = e.vel.dot(e.up); if (vu <= 0.1 && W.ray(a, b, 1.05 - vu * dt, h)) { if (h.surf.type === 'water' || h.surf.type === 'kill') { this.pop(e); return; } e.pos.copy(h.p).addScaledVector(e.up, 0.42); if (h.mover >= 0) e.pos.add(W.carry(h.mover, e.pos, c)); e.vel.multiplyScalar(1 - damp(9, dt)); e.vel.addScaledVector(e.up, -e.vel.dot(e.up)); e.pos.addScaledVector(e.vel, dt); } else { e.vel.addScaledVector(e.up, -40 * dt); e.pos.addScaledVector(e.vel, dt); if (e.pos.y < this.race.track.killY) this.pop(e); }
  }

  private touch(e: Entity, r: number, kind: StunKind, by: ItemId): void {
    const R = this.race; for (let i = 0; i < R.cats.length; i++) {
      const cat = R.cats[i]; if ((i === e.owner && e.age < 0.9) || cat.state === 'respawn' || cat.retired) continue; b.copy(cat.pos).addScaledVector(cat.up, 0.6); if (b.distanceToSquared(e.pos) > r * r) continue;
      if (cat.tunaT > 0 || cat.state === 'ride' || (e.kind === 'yarn' && !cat.vulnerable)) { this.pop(e); return; } /* nobody lies in wait for the end of a cat's protection */ if (cat.vulnerable) { if (cat.hurt(kind, by, e.owner, R) && e.owner !== i) R.cats[e.owner].style(0.08, R); this.pop(e); return; }
    }
    for (const o of this.list) if (o !== e && !o.dead && o.kind !== 'reddot' && o.kind !== 'hiss' && e.age > 0.2 && o.pos.distanceToSquared(e.pos) < 1.6) { this.pop(o); this.pop(e); return; }
  }

  /** Races along the track to whoever leads, hovers over them for a moment, then everybody nearby pounces on it. */
  private redDot(e: Entity, m: Mind, dt: number): void {
    const R = this.race; if (e.target < 0 || R.finished[e.target]) { const t = R.order.find((k) => !R.finished[k]); if (t === undefined) { this.pop(e); return; } e.target = t; } const cat = R.cats[e.target], tr = m.tracker!; if (e.up.dot(cat.up) < -0.98) e.up.addScaledVector(cat.h, 0.25); e.up.lerp(cat.up, damp(5, dt)).normalize();
    if (m.stage === 0) { const lead = R.order.find((k) => !R.finished[k]); if (lead !== undefined) e.target = lead; const q = tr.data; const v = T.topSpeed[R.cfg.cc] * 2.5; tr.i += 0; m.t = 0; const i = tr.i + (this.dotFrac = (this.dotFrac + (v * dt) / q.spacing)); const whole = Math.floor(i); this.dotFrac = i - whole; if (!q.closed && whole >= q.samples.length - 1) { tr.put(0, Math.round(q.to / tr.routes[0].spacing) % tr.routes[0].samples.length); } else tr.put(tr.route, q.closed ? whole % q.samples.length : whole); const x = tr.route === 0 ? standIn(tr.routes, tr.s, R.ctx) : 0; if (x) tr.put(x, Math.max(1, along(tr.routes[x], tr.s, tr.L))); const s = tr.sample; b.crossVectors(s.tan, s.up); const wob = Math.sin(e.age * 9) * 1.6; a.copy(s.pos).addScaledVector(b, wob); e.vel.copy(a).sub(e.pos).divideScalar(Math.max(dt, 1e-3)); if (tr.data.gates && e.pos.distanceToSquared(a) > 900) e.pos.copy(a); else e.pos.lerp(a, damp(18, dt)); if (R.trackers[e.target].dist - tr.dist < 9) { m.stage = 1; m.t = 0; } return; }
    const wob = Math.max(0, 1 - m.t / 1.5) * 1.8; b.crossVectors(cat.h, cat.up); a.copy(cat.pos).addScaledVector(b, Math.sin(e.age * 14) * wob).addScaledVector(cat.h, Math.cos(e.age * 11) * wob); e.pos.lerp(a, damp(16, dt)); e.vel.copy(cat.vel);
    if (m.t > 1.5) { this.pop(e); for (const o of R.cats) if (o.pos.distanceTo(cat.pos) < (o === cat ? 99 : 5.5)) o.hurt('pounce', 'reddot', e.owner, R); }
  }
  private dotFrac = 0;
}
