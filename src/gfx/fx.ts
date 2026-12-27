// The effects system: bursts, emitters, trails, impact words and whatever floats in the air of a track.
// Everything lives in gfx.overlay: at most one draw call for all particles, one for all trails and one per kind of ambient particle.
import * as THREE from 'three';
import type { Hex, StyleSpec } from '../core/types.ts';
import { DEFAULT_STYLE } from './style.ts';
import type { GfxRenderer } from './renderer.ts';
import { Ambient } from './fx/ambient.ts';
import { EmitterNode } from './fx/emitters.ts';
import type { Emitter } from './fx/emitters.ts';
import { BURSTS, cueLayers } from './fx/kinds.ts';
import type { BurstDef, BurstKind, EmitterKind } from './fx/kinds.ts';
import { letterIndex, letterWidth } from './fx/letters.ts';
import { Birth, packHex, ParticleBatch, particleMaterial, Particles, wanted } from './fx/particles.ts';
import type { Layer } from './fx/particles.ts';
import { setInk } from './fx/shader.ts';
import { LETTER0 } from './fx/sprites.ts';
import { CLAW, Trails } from './fx/trails.ts';
import type { Trail, TrailOptions } from './fx/trails.ts';

export type { BurstKind, EmitterKind } from './fx/kinds.ts';
export type { Emitter } from './fx/emitters.ts';
export type { Trail, TrailKind, TrailOptions } from './fx/trails.ts';
export type { Floor } from './fx/kinds.ts';
export { BREAKS, BURSTS, EMITTERS, FLOORS } from './fx/kinds.ts';

export interface BurstOptions {
  /** Where things fly, unit length. For everything a cat leaves behind (dust, sand, boost...) that is backwards. Default: any horizontal direction. */
  dir?: THREE.Vector3;
  /** Normal of the surface; gravity pulls the other way. Default +Y. */
  up?: THREE.Vector3;
  color?: Hex;
  count?: number; scale?: number; speed?: number;
  /** A live position (keep updating the vector): the parts that belong to a cat stay with it, at the distance they start from. */
  follow?: THREE.Vector3;
  /**
   * Speed of whoever causes it: loose parts are thrown along. Without `follow`, the parts that belong to a cat glide on at this speed.
   * Left out, it is guessed from the nearest emitter or camera, so that dust and landings keep up with a galloping cat anyway.
   */
  vel?: THREE.Vector3;
  /** Split screen: only this camera sees it. For what concerns one player, such as a timing ring. */
  only?: THREE.Camera;
}
export interface WordOptions { color?: Hex; color2?: Hex; scale?: number; follow?: THREE.Vector3; tilt?: number; time?: number; only?: THREE.Camera }

interface FlashLight { pos: THREE.Vector3; follow: THREE.Vector3 | null; offset: THREE.Vector3; color: THREE.Color; radius: number; t: number; time: number }
interface FrameLight { pos: THREE.Vector3; color: THREE.Color; radius: number; on: boolean }
/** A boost that has just been set off, and its colour. */
interface Spark { pos: THREE.Vector3; color: number; time: number }
/** Something to follow for bursts that only know how fast their cat was going. While that cat carries an emitter, it is followed around bends as well. */
interface Glider { at: THREE.Vector3; vel: THREE.Vector3; off: THREE.Vector3; left: number; by: EmitterNode | null }

const UP = new THREE.Vector3(0, 1, 0), VIEWS = 4, GLIDE = 3.5; // longer than any part of a burst that sticks to its cat
const MAD = packHex('#ff4fae'); // the boost that comes with the zoomies is as pink as they are
const _b = new Birth(), _v = new THREE.Vector3(), _none = new THREE.Vector3();

export class FxSystem {
  private gfx: GfxRenderer;
  /** Speed of the camera of the view being drawn: sparks and rain are streaked as that camera sees them. */
  private camVel = { value: new THREE.Vector3() };
  private ps = new Particles(); private trails = new Trails(); private ambient = new Ambient(this.camVel);
  private batches: ParticleBatch[] = []; private turn = 0; private material = particleMaterial(this.camVel, this.ps.records);
  private nodes: EmitterNode[] = []; private cams: THREE.Camera[] = [];
  private motion = new Map<THREE.Camera, { last: THREE.Vector3; vel: THREE.Vector3 }>();
  private flashes: FlashLight[] = []; private lights: FrameLight[] = []; private lightN = 0; private twos = 0; /** The animated look holds the drawings of everything in the air, not only of the bursts. */ private hold = 0; private time = 0; private power = 1;
  private hook: THREE.Scene['onBeforeRender'];

  constructor(gfx: GfxRenderer) {
    this.gfx = gfx;
    for (let i = 0; i < VIEWS; i++) { const b = new ParticleBatch(this.material); this.batches.push(b); gfx.overlay.add(b.mesh); }
    gfx.overlay.add(this.trails.mesh, this.ambient.group);
    // Called for every camera, before three.js uploads buffers: the moment to sort and pack for this view.
    this.hook = gfx.overlay.onBeforeRender;
    gfx.overlay.onBeforeRender = (r, s, cam, g, m, q) => { this.hook.call(gfx.overlay, r, s, cam, g, m, q); this.prepare(cam); };
    this.setStyle(DEFAULT_STYLE);
  }

  setStyle(style: StyleSpec): void {
    setInk(style); this.twos = style.onTwos ?? 0; this.hold = style.cel ? this.twos : 0; this.ambient.set(style);
    // A flash that paints a dark alley would bleach a sunny kitchen: its strength follows the darkness of the track.
    const bright = style.sun.intensity + style.ambient.intensity * 0.8; this.power = Math.min(0.8, Math.max(0.25, 1.05 - bright * 0.66));
  }

  burst(kind: BurstKind, pos: THREE.Vector3, o: BurstOptions = {}): void {
    const near = this.distance(pos); if (near > 260) return;
    let def: BurstDef = BURSTS[kind]; const lod = near < 45 ? 1 : near < 110 ? 0.6 : 0.3;
    this.born(pos, o);
    if (kind === 'zoomies') this.spark(pos, MAD);
    else if (kind === 'boost' || kind === 'boostBig') { if (_b.color < 0 && this.lit(pos)?.color === MAD) { _b.color = MAD; def = BURSTS.boost; } this.spark(pos, _b.color); } // the small one: wings are what this moment is about
    if (def.own && o.follow) _b.pos.copy(o.follow).addScaledVector(_b.up, -0.7);
    if (def.rides && !_b.follow && _b.vel.lengthSq() > 16) _b.follow = this.glide(pos, _b.vel);
    for (const l of def.layers) if (wanted(l, _b.color >= 0)) this.ps.burst(l, l.n === 1 ? 1 : Math.max(1, Math.round(l.n * (o.count ?? 1) * lod)), _b);
    if (def.flash && near < 80) this.flash(_b.color >= 0 ? _b.color : def.flash.color, def.flash.radius * _b.scale, def.flash.power, def.flash.time);
  }

  /** Emits a home-made layer, for one-off effects that no kind covers. */
  layer(l: Layer, pos: THREE.Vector3, o: BurstOptions = {}): void { this.born(pos, o); this.ps.burst(l, Math.max(1, Math.round(l.n * (o.count ?? 1))), _b); }

  /**
   * The timing ring of the Purrfect vault: claws close around a paw and shut after `eta` seconds, when the real paws touch the ledge.
   * They close at a steady speed, so the gap that is left always means the same amount of time. `pos` = the spot on top of the ledge.
   */
  cue(pos: THREE.Vector3, eta: number, o: BurstOptions = {}): void { this.born(pos, o); for (const l of cueLayers(eta)) this.ps.burst(l, l.n, _b); }

  emitter(kind: EmitterKind): Emitter { return this.node(kind); }
  private node(kind: EmitterKind): EmitterNode { const e = new EmitterNode(kind, this.ps.rng.next()); this.nodes.push(e); return e; }

  trail(o: TrailOptions): Trail { return this.trails.create(o); }

  /** A small hand-lettered impact word (A-Z, ! and ?) that pops up letter by letter, facing the player. */
  word(text: string, pos: THREE.Vector3, o: WordOptions = {}): void {
    if (this.distance(pos) > 90) return;
    const S = o.scale ?? 1, k = (0.62 * S) / 96, chars = text.toUpperCase(), R = this.ps.rng, tilt = o.tilt ?? R.range(0.08, 0.2) * (R.next() < 0.5 ? -1 : 1), hold = o.time ?? 0.62;
    let width = 0; for (const c of chars) width += letterWidth(c);
    const main = packHex(o.color ?? '#ffe23d'), second = packHex(o.color2 ?? '#ff8a1f');
    _b.pos.copy(pos); _b.follow = o.follow ?? null; _b.up.copy(UP); _b.scale = 1; _b.speed = 1; _b.back = 0; _b.color = -1; _b.vel.set(0, 0, 0);
    const back = this.ps.open(chars.length, false), face = this.ps.open(chars.length, false); if (!back || !face) return; back.nearer = face.nearer = 3; back.only = face.only = o.only ?? null;
    let x = -width / 2, i = 0;
    for (const c of chars) {
      const w = letterWidth(c), at = letterIndex(c), mid = x + w / 2; x += w;
      if (at < 0) { i++; continue; }
      const size = 0.62 * S * (1.06 + 0.16 * Math.abs((2 * mid) / width)) * R.range(0.96, 1.06), rot = tilt + R.range(-0.09, 0.09), bob = (i % 2 ? 1 : -1) * 3 + R.range(-2, 2), arch = -10 * Math.pow((2 * mid) / width, 2);
      const lx = mid * k * 1.06, ly = (bob + arch) * k, px = lx * Math.cos(tilt) - ly * Math.sin(tilt), py = lx * Math.sin(tilt) + ly * Math.cos(tilt);
      this.ps.letter(back, _b, LETTER0 + at, px + 0.035 * S, py - 0.05 * S, size, rot, i * 0.022, hold, main, second, true);
      this.ps.letter(face, _b, LETTER0 + at, px, py, size, rot, i * 0.022, hold, main, second, false);
      i++;
    }
  }

  /** Call once per rendered frame, after the cameras and everything that carries emitters have moved, before gfx.render. */
  update(dt: number, cameras: THREE.Camera[]): void {
    this.cams = cameras; this.time += dt; this.ps.time = this.time; this.lightN = 0;
    if (this.motion.size > 12) this.motion.clear(); // cameras of races long gone
    // Counting loops in everything that runs per frame: `for (const x of list)` makes an object per element until the compiler has warmed up.
    for (let i = 0; i < cameras.length; i++) {
      const c = cameras[i]; let m = this.motion.get(c); if (!m) this.motion.set(c, (m = { last: c.position.clone(), vel: new THREE.Vector3() }));
      if (dt > 1e-5) { _v.copy(c.position).sub(m.last).divideScalar(dt); if (_v.lengthSq() < 14400) m.vel.lerp(_v, Math.min(1, dt * 12)); m.last.copy(c.position); }
    }
    let j = 0;
    for (let i = 0; i < this.gliders.length; i++) {
      const g = this.gliders[i];
      if (!g.by?.carried) { g.by = this.carrier(g.at); if (g.by) g.off.copy(g.at).sub(g.by.pos); }
      if (g.by) g.vel.copy(g.by.ride); g.at.addScaledVector(g.vel, dt);
      if (g.by) g.at.addScaledVector(_v.copy(g.by.pos).add(g.off).sub(g.at), Math.min(1, dt * 12)); // paws swing, and this one should not
      g.left -= dt; if (g.left > 0) this.gliders[j++] = g; else this.idle.push(g);
    }
    this.gliders.length = j;
    for (let i = 0; i < this.trails.live.length; i++) { const s = this.trails.live[i]; if (s.kind !== CLAW) continue; if (s.drawing) s.chip((s.chips ??= this.node('claws'))); else if (s.chips) { s.chips.stop(); s.chips = null; } }
    j = 0;
    for (let i = 0; i < this.nodes.length; i++) { const n = this.nodes[i]; if (n.kind === 'boost') { const s = this.lit(n.pos); if (s) n.fuel = s.color; } n.update(this.ps, dt, this.distance(n.pos), this.glow); if (!n.done) this.nodes[j++] = n; }
    this.nodes.length = j;
    j = 0;
    for (let i = 0; i < this.flashes.length; i++) { const f = this.flashes[i]; f.t += dt; if (f.t >= f.time) { this.spare.push(f); continue; } const k = Math.pow(1 - f.t / f.time, 1.6); if (f.follow) f.pos.copy(f.follow).add(f.offset); this.glow(f.pos, f.color, k, f.radius); this.flashes[j++] = f; }
    this.flashes.length = j;
    this.shine(); this.trails.update(this.time); this.ps.sweep();
  }

  /** Removes everything that is in the air. Emitters and trails stay usable. */
  clear(): void { this.ps.reset(); this.trails.reset(); this.flashes.length = 0; this.idle.push(...this.gliders); this.gliders.length = 0; }

  /** Living particles, for the curious. */
  get stats(): { particles: number; emitters: number } { return { particles: this.ps.count, emitters: this.nodes.length }; }

  /** Restarts the random numbers (used by the test page to compare moments of the same effect). */
  seed(n: number): void { this.ps.seed(n); }

  dispose(): void {
    this.gfx.overlay.onBeforeRender = this.hook; this.ambient.dispose();
    for (const b of this.batches) { this.gfx.overlay.remove(b.mesh); b.mesh.geometry.dispose(); }
    this.gfx.overlay.remove(this.trails.mesh, this.ambient.group); this.trails.mesh.geometry.dispose(); this.trails.mesh.material.dispose(); this.material.dispose(); this.ps.records.dispose();
  }

  private spare: FlashLight[] = [];
  private flash(color: THREE.ColorRepresentation, radius: number, power: number, time: number): void {
    const f = this.spare.pop() ?? { pos: new THREE.Vector3(), follow: null, offset: new THREE.Vector3(), color: new THREE.Color(), radius: 1, t: 0, time: 1 };
    f.pos.copy(_b.pos).addScaledVector(_b.up, 0.4); f.follow = _b.follow; if (f.follow) f.offset.copy(f.pos).sub(f.follow); f.color.set(color).multiplyScalar(power); f.radius = radius; f.t = 0; f.time = time; this.flashes.push(f);
  }
  /** Whatever burns on the same cat is one light: three circles of colour on the floor under it would be a mess. */
  private glow = (pos: THREE.Vector3, color: THREE.Color, k: number, radius: number): void => {
    k *= this.power;
    for (let i = 0; i < this.lightN; i++) {
      const l = this.lights[i]; if (l.pos.distanceToSquared(pos) > 2.5) continue;
      const c = l.color, most = Math.max(c.r, c.g, c.b, color.r * k, color.g * k, color.b * k) * 1.2; c.r += color.r * k; c.g += color.g * k; c.b += color.b * k; c.multiplyScalar(Math.min(1, most / Math.max(c.r, c.g, c.b, 1e-3)));
      l.radius = Math.max(l.radius, radius); return;
    }
    const l = this.lights[this.lightN] ?? (this.lights[this.lightN] = { pos: new THREE.Vector3(), color: new THREE.Color(), radius: 1, on: false }); this.lightN++;
    l.pos.copy(pos); l.color.copy(color).multiplyScalar(k); l.radius = radius; l.on = false;
  };
  /** Lights the few that matter most to each camera. The renderer knows a dozen lights at most, and the lamps of the track want to be seen as well. */
  private shine(): void {
    const each = this.cams.length > 2 ? 2 : this.cams.length > 1 ? 3 : 4;
    for (let n = 0; n < this.cams.length; n++) {
      const c = this.cams[n]; _v.set(0, 0, -6).applyQuaternion(c.quaternion).add(c.position); // about where its cat is
      for (let k = 0; k < each; k++) {
        let best = 60, hit: FrameLight | null = null;
        for (let i = 0; i < this.lightN; i++) { const l = this.lights[i]; if (l.on) continue; const d = l.pos.distanceTo(_v) - l.radius; if (d < best) { best = d; hit = l; } }
        if (!hit) break; hit.on = true; this.gfx.frameLights.push(hit);
      }
    }
  }

  private gliders: Glider[] = []; private idle: Glider[] = [];
  private glide(pos: THREE.Vector3, vel: THREE.Vector3): THREE.Vector3 {
    const g = this.idle.pop() ?? { at: new THREE.Vector3(), vel: new THREE.Vector3(), off: new THREE.Vector3(), left: 0, by: null }; g.at.copy(pos); g.vel.copy(vel); g.left = GLIDE; g.by = null; this.gliders.push(g); return g.at;
  }

  private sparks: Spark[] = Array.from({ length: 8 }, () => ({ pos: new THREE.Vector3(), color: -1, time: -9 })); private sparkAt = 0;
  private spark(pos: THREE.Vector3, color: number): void { const s = this.sparks[this.sparkAt++ % this.sparks.length]; s.pos.copy(pos); s.color = color; s.time = this.time; }
  /** The boost that was set off here a moment ago, if any. */
  private lit(pos: THREE.Vector3): Spark | null {
    let best = 6, hit: Spark | null = null;
    for (let i = 0; i < this.sparks.length; i++) { const s = this.sparks[i]; if (this.time - s.time >= 0.08) continue; const d = s.pos.distanceToSquared(pos); if (d < best) { best = d; hit = s; } }
    return hit;
  }

  /** The nearest emitter on the move within reach of a cat. */
  private carrier(pos: THREE.Vector3): EmitterNode | null {
    let best = 6, hit: EmitterNode | null = null;
    for (let i = 0; i < this.nodes.length; i++) { const n = this.nodes[i]; if (!n.carried) continue; const d = n.pos.distanceToSquared(pos); if (d < best) { best = d; hit = n; } }
    return hit;
  }

  /** How fast whoever is here is going, uphill as well but never down into the floor: known from the emitters a cat carries, or else from the camera that follows it. */
  private whose(pos: THREE.Vector3, up: THREE.Vector3, out: THREE.Vector3): void {
    let v = this.carrier(pos)?.ride ?? null;
    if (!v) { let best = 180; for (let i = 0; i < this.cams.length; i++) { const c = this.cams[i], d = c.position.distanceToSquared(pos); if (d < best) { best = d; v = this.motion.get(c)?.vel ?? null; } } }
    if (!v) { out.set(0, 0, 0); return; }
    const rise = v.dot(up); out.copy(v).addScaledVector(up, -rise); if (rise > 0) out.addScaledVector(up, Math.min(rise, 0.6 * out.length()));
  }

  private born(pos: THREE.Vector3, o: BurstOptions): void {
    _b.pos.copy(pos); _b.up.copy(o.up ?? UP); if (o.vel) _b.vel.copy(o.vel); else this.whose(pos, _b.up, _b.vel);
    _b.follow = o.follow ?? (o.vel ? this.glide(pos, o.vel) : null); _b.only = o.only ?? null;
    _b.color = o.color ? packHex(o.color) : -1; _b.scale = o.scale ?? 1; _b.speed = o.speed ?? 1; _b.back = 0;
    if (o.dir) _b.dir.copy(o.dir);
    else if (!o.vel && _b.vel.lengthSq() > 16) _b.dir.copy(_b.vel).normalize().negate(); // dust lies behind a cat
    else { const a = this.ps.rng.next() * Math.PI * 2; _b.dir.set(Math.cos(a), 0, Math.sin(a)); }
  }

  private distance(p: THREE.Vector3): number { let d = this.cams.length ? 1e9 : 0; for (let i = 0; i < this.cams.length; i++) d = Math.min(d, this.cams[i].position.distanceTo(p)); return d; }

  private prepare(cam: THREE.Camera): void {
    for (let i = 0; i < this.batches.length; i++) this.batches[i].mesh.visible = false;
    this.ps.send(); const batch = this.batches[this.turn]; this.turn = (this.turn + 1) % this.batches.length; batch.fill(this.ps, cam, this.twos);
    this.camVel.value.copy(this.motion.get(cam)?.vel ?? _none); this.ambient.prepare(this.hold ? Math.floor(this.time * this.hold) / this.hold : this.time);
  }
}
