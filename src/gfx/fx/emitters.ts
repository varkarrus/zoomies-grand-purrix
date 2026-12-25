// Continuous effects. An emitter is a handle the game moves around; it drops particles along the way it travelled since
// the last frame, so streams stay even at any speed and frame rate.
import * as THREE from 'three';
import type { Group, Particles, Ready } from './particles.ts';
import { Birth, CHUNK, packHex, ready, wanted } from './particles.ts';
import { EMITTERS } from './kinds.ts';
import type { EmitterDef, EmitterKind } from './kinds.ts';

export interface Emitter {
  /** Where it is. Move it every frame. */
  readonly pos: THREE.Vector3;
  /** Where the particles go (unit length). For anything a cat leaves behind: backwards. */
  readonly dir: THREE.Vector3;
  readonly up: THREE.Vector3;
  /** 0 = off, 1 = as designed, 2 = twice as many. */
  rate: number;
  readonly color: THREE.Color;
  scale: number;
  stop(): void;
}

const CHUNK_TIME = 0.12, JUMP = 7, LINGER = 1; // a hop of more than JUMP units in one frame is a teleport, not a movement
const _b = new Birth(), _p = new THREE.Vector3();

/** A light for this frame, `k` times as bright as its colour. */
export interface GlowSink { (pos: THREE.Vector3, color: THREE.Color, k: number, radius: number): void }

export class EmitterNode implements Emitter {
  readonly pos = new THREE.Vector3(); readonly dir = new THREE.Vector3(0, 0, -1); readonly up = new THREE.Vector3(0, 1, 0);
  rate = 1; scale = 1; readonly color: THREE.Color;
  done = false;
  readonly kind: EmitterKind;
  /** How fast its cat is going, without the to and fro of its paws. Only valid while `carried`. */
  readonly ride = new THREE.Vector3(); carried = false;
  /** Colour borrowed from the burst that lit it, for as long as it burns; one set with `color` wins. -1 = none. */
  fuel = -1;
  private def: EmitterDef; private stopped = false; private on = false; private lost = true; private shown = 0; private t = 0; private off = 0;
  private last = new THREE.Vector3(); private vel = new THREE.Vector3(); private light: THREE.Color | null; private tint = new THREE.Color();
  private owed: Float32Array; private groups: (Group | null)[]; private serial: Int32Array; private since: Float32Array; private phase: number; private plain: number; private ready: Ready[];

  constructor(kind: EmitterKind, phase: number) {
    this.kind = kind; this.def = EMITTERS[kind]; this.ready = this.def.layers.map(ready); const n = this.def.layers.length;
    this.color = new THREE.Color(this.def.color); this.plain = packHex(this.def.color); this.light = this.def.light ? new THREE.Color(this.def.light.color) : null;
    this.owed = new Float32Array(n).fill(phase); this.groups = new Array<Group | null>(n).fill(null); this.serial = new Int32Array(n); this.since = new Float32Array(n); this.phase = phase * 50;
  }
  stop(): void { this.stopped = true; }

  update(ps: Particles, dt: number, near: number, glow: GlowSink): void {
    this.t += dt;
    const range = this.def.range ?? 100, on = !this.stopped && this.rate > 0.001 && near < range;
    const moved = this.last.distanceTo(this.pos); this.off = on ? 0 : this.off + dt;
    // Nobody moves an emitter that is off: the rest of an aura glides on with its cat until it has faded.
    if (!on && moved === 0 && this.off < LINGER) this.pos.addScaledVector(this.vel, dt);
    // Just switched on, or teleported: neither the way here nor the speed is known until the next frame.
    else if ((on && !this.on) || moved > JUMP) { this.last.copy(this.pos); this.lost = true; }
    else if (dt > 1e-5) { _p.copy(this.pos).sub(this.last).divideScalar(dt); this.vel.lerp(_p, this.lost ? 1 : 0.6); this.ride.lerp(_p, this.lost ? 1 : Math.min(1, dt * 11)); this.lost = false; }
    this.on = on; this.carried = on && !this.lost; if (!on) this.fuel = -1;
    this.shown = on ? Math.min(1, this.shown + dt * 9) : Math.max(0, this.shown - dt * 6);
    const lod = near < 30 ? 1 : 1 - 0.65 * Math.min(1, (near - 30) / (range - 30));
    const hex = this.color.getHex(), swell = this.def.swell ?? 1; _b.color = hex === this.plain ? this.fuel : hex;
    _b.dir.copy(this.dir); _b.up.copy(this.up); _b.vel.copy(this.vel); _b.follow = this.pos; _b.scale = this.scale * (swell + (1 - swell) * Math.min(1, this.rate)); _b.speed = 1;

    let waiting = false;
    for (let i = 0; i < this.def.layers.length; i++) {
      const l = this.def.layers[i];
      if (l.forever) waiting = this.keep(ps, i, on) || waiting;
      else if (on && !this.lost && dt > 1e-5 && wanted(l, _b.color >= 0)) this.drop(ps, i, dt, lod);
    }
    if (this.light && this.shown > 0 && near < 90) {
      const s = this.def.light!, k = s.power * this.shown * Math.min(1.5, this.rate) * (1 - (s.flicker ?? 0) * (0.5 + 0.5 * Math.sin(this.t * 31 + this.phase) * Math.sin(this.t * 17.3 + this.phase * 2)));
      const c = _b.color >= 0 ? this.tint.setHex(_b.color) : this.light; _p.copy(this.pos).addScaledVector(this.up, 0.35 * this.scale); glow(_p, c, k, s.radius * this.scale);
    }
    this.last.copy(this.pos);
    if (this.stopped && !waiting) this.done = true;
  }

  /** Permanent parts follow the handle's size, tilt and colour. Returns true while there is something left to see. */
  private keep(ps: Particles, i: number, on: boolean): boolean {
    const l = this.def.layers[i]; let g = this.groups[i];
    if (!g || g.serial !== this.serial[i]) {
      if (!on) return false;
      _b.pos.copy(this.pos); _b.back = 0; _b.scale = 1; g = ps.burst(l, l.n, _b); _b.scale = this.scale; if (!g) return false;
      this.groups[i] = g; this.serial[i] = g.serial;
    }
    if (this.shown <= 0) { g.dies = -1; this.groups[i] = null; return false; }
    g.scale = this.scale * this.shown * this.shown * (3 - 2 * this.shown); g.dies = 1e9;
    for (let q = 0; q < g.count; q++) ps.refit(g.first + q, l.view ? null : this.up, l.tint ? _b.color : -1);
    return true;
  }

  /** Loose parts are spread over the way travelled since the last frame, each as old as it would be there. */
  private drop(ps: Particles, i: number, dt: number, lod: number): void {
    const l = this.def.layers[i], due = l.n * this.rate * lod * dt; let g = this.groups[i];
    if (g && (g.serial !== this.serial[i] || g.count >= g.room || ps.time - this.since[i] > CHUNK_TIME)) g = null;
    const owed = this.owed[i] + due, n = Math.floor(owed); this.owed[i] = owed - n;
    for (let k = Math.max(1, n - 23); k <= n; k++) {
      const back = Math.min(1, (owed - k) / due);
      _b.pos.lerpVectors(this.pos, this.last, back); _b.back = back * dt;
      if (!g || g.count >= g.room) { g = ps.open(CHUNK, false); if (!g) break; g.nearer = l.over ?? 0; this.serial[i] = g.serial; this.since[i] = ps.time; }
      ps.add(g, this.ready[i], _b, k - 1, n, -1);
    }
    this.groups[i] = g;
  }
}
