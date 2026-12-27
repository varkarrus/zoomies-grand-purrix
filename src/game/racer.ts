// One racing cat on screen: turns the state of the simulation into poses, sparks, streaks, claw marks and purring.
import * as THREE from 'three';
import { CatVisual } from '../cats/visual.ts';
import type { CatAnimInput, CatDef, CatStatus, FootSound, Hex, V3 } from '../core/types.ts';
import { clamp, clamp01, damp } from '../core/math.ts';
import type { Emitter, EmitterKind, FxSystem, Trail, TrailOptions } from '../gfx/fx.ts';
import type { Cat } from '../sim/cat.ts';
import type { RaceSim } from '../sim/race.ts';
import { Silly } from './silly.ts';
import type { Sound } from './sound.ts';

export const TIER_COLORS: readonly Hex[] = ['#ffffff', '#35a8ff', '#ff8a1f', '#ff4fae'];
export const BOOST_COLOR: Record<Cat['boostKind'], Hex | null> = { pad: '#5fe04a', item: '#5fe04a', drift: null, wall: null, trick: '#ffd23f', vault: '#ffd23f', start: '#ffd23f', slipstream: '#cfeeff', zoomies: '#ff4fae', rail: '#7ff0c0' };
/** What comes up when paws hit this. */
export const DUST: Partial<Record<FootSound, Hex>> = { grass: '#a9cf6a', dirt: '#c69a6a', sand: '#f0d59a', snow: '#ffffff', leaves: '#d8a24a', carpet: '#e6d3c8', water: '#bfeaff', neon: '#8ff8ff', stone: '#d9d4cf', metal: '#d5dde6' };

const v = new THREE.Vector3(), w = new THREE.Vector3(), side = new THREE.Vector3(), qi = new THREE.Quaternion(), NONE = new THREE.Vector3(), col = new THREE.Color();

export class RacerView {
  cat: Cat; readonly visual: CatVisual;
  /** Where the cat is drawn this frame. */
  readonly pos = new THREE.Vector3(); readonly quat = new THREE.Quaternion();
  /** Middle of the body, a live vector for effects that stay with the cat. */
  readonly body = new THREE.Vector3();
  readonly anim: CatAnimInput = {
    state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0,
    mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: 'neutral',
  };
  readonly status: CatStatus = { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0 };
  /** Someone is playing this cat on this machine. */
  local = false;
  wet = 0;
  private fx: FxSystem; private audio: Sound; private quietAudio: boolean; private silly: Silly | null = null;
  private emitters: Partial<Record<EmitterKind, Emitter>> = {}; private trails: Partial<Record<string, Trail>> = {};
  private back = new THREE.Vector3(0, 0, -1); private up = new THREE.Vector3(0, 1, 0); private right = new THREE.Vector3(-1, 0, 0);
  private look = new THREE.Vector3(); private lookOn = false; private held = 0; private happy = 0; private cross = 0; private nextIdea = 1; private t = 0; private twos: number; private cel: boolean;
  /** Stretched drawings (CelSpec.stretch): how far, which ones, how many of them have been shown, what is normal, and what was the case at the last drawing. */
  private stretch: number; private bend: readonly V3[] | null = null; private bent = 0; private normal: number; private was = { boost: 0, state: 'ground', air: 0, zoom: 0 };

  constructor(cat: Cat, o: { fx: FxSystem; audio: Sound; scene: THREE.Object3D; lod: 0 | 1; local: boolean; mute?: boolean; onTwos?: number; /** The animated look, and how far it stretches its drawings. */ cel?: { stretch: number }; silly?: { on: ReadonlySet<string>; tin: () => THREE.Object3D; like?: CatDef } }) {
    this.cat = cat; this.fx = o.fx; this.audio = o.audio; this.local = o.local; this.quietAudio = o.mute ?? false; this.twos = o.onTwos ?? 0; this.cel = !!o.cel; if (this.cel && this.twos) this.held = 1 / this.twos; /* the first drawing is there at once */
    this.visual = new CatVisual(o.silly?.like ?? cat.def, { lod: o.lod }); if (o.silly?.on.size) this.silly = new Silly(this.visual, o.silly.on, o.silly.tin); if (!this.quietAudio) this.visual.prewarm(); /* cone, box, vacuum cleaner, yarn: before the race, not in it */ o.scene.add(this.visual.root); this.nextIdea = 1 + cat.index * 0.7; this.normal = this.visual.stage.scale.x;
    { const L = this.visual.def.look; this.stretch = this.twos ? (o.cel?.stretch ?? 0) * (L.coat.pattern === 'costume' ? 0.55 : Math.min(1, 0.4 + 0.6 * L.size)) : 0; } // less of it for somebody on two legs, and for the small
    this.visual.onStep = (paw) => this.step(paw);
    this.place(1);
  }

  /** Takes the interpolated pose from the simulation. */
  place(alpha: number): void {
    this.cat.pose(alpha, this.pos, this.quat); this.visual.root.position.copy(this.pos); this.visual.root.quaternion.copy(this.quat); if (this.visual.root.scale.x !== this.cat.size) this.visual.root.scale.setScalar(this.cat.size);
    this.up.set(0, 1, 0).applyQuaternion(this.quat); this.back.set(0, 0, -1).applyQuaternion(this.quat); this.right.set(-1, 0, 0).applyQuaternion(this.quat); this.body.copy(this.pos).addScaledVector(this.up, 0.7 * this.cat.size);
  }

  /** The race is shown again from the start: the same cat with its life before it. */
  rebind(cat: Cat): void { this.cat = cat; this.interrupt(); this.wet = this.happy = this.cross = 0; for (const k of Object.keys(this.status) as (keyof CatStatus)[]) this.status[k] = 0; this.place(1); }

  /** Bright outline for players who need one: 0 = none, 1 = you, 2..8 = the others. */
  mark(n: number): void { this.visual.root.traverse((o) => { const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms; if (u?.uMark) u.uMark.value = n; }); }

  cheer(s: number): void { this.happy = Math.max(this.happy, s); }
  sulk(s: number): void { this.cross = Math.max(this.cross, s); }

  update(dt: number, race: RaceSim, all: readonly RacerView[]): void {
    const c = this.cat, A = this.anim, S = this.status; this.t += dt; this.happy -= dt; this.cross -= dt; this.wet = Math.max(0, this.wet - dt * 0.28);
    A.state = c.state; A.stateTime = c.stateT; A.speed = c.state === 'climb' ? c.climbV : c.state === 'air' ? c.speed : c.spd; A.speed01 = c.speed01; A.steer = c.steer; A.drift = c.drift; A.driftTier = c.tier;
    A.boost = clamp01(c.boostT / 0.4) * clamp01((c.boostMul - 1) / 0.3); A.zoomies = c.zoomT > 0 ? clamp01(c.zoomT / 0.4) : 0; A.braking = c.braking; A.vUp = c.vel.dot(c.up); A.airTime = c.airT; A.glide = c.gliding; A.wallSide = c.wallSide; A.climbSpeed = c.climbV;
    A.mantle = c.state === 'mantle' ? clamp01(c.mantleT / c.mantleDur) : 0; A.mantlePerfect = c.mantlePerfect; A.trick = c.trick; A.trickId = c.trickId; A.stun = c.state === 'stun' ? clamp(1 - c.stunT / c.stunDur, 0.001, 1) : 0; A.stunKind = c.stunKind;
    A.pose = c.retired ? (c.stateT % 15 > 10 ? 'groom' : 'sit') : race.time >= 0 ? undefined : race.time > -2.7 ? 'wiggle' : c.index % 3 === 1 ? 'sit' : 'idle';
    this.attention(dt, race, all);
    const place = race.place[c.index], n = race.cats.length;
    A.mood = c.state === 'stun' || c.state === 'respawn' || (c.state === 'air' && c.airT > 1.1 && !c.gliding) ? 'panic' : c.retired ? (c.stateT < 4 ? 'happy' : 'smug') : this.cross > 0 ? 'angry' : this.happy > 0 || c.zoomT > 0 || c.tunaT > 0 ? 'happy' : c.coneT > 0 ? 'sad' : place === 1 && n > 1 && race.time > 8 ? 'smug' : 'neutral';

    const k = damp(9, dt), ease = (x: number, to: number): number => (Math.abs(to - x) < 0.004 ? to : x + (to - x) * k);
    S.cone = ease(S.cone, c.coneT > 0 ? 1 : 0); S.box = ease(S.box, c.boxed ? 1 : 0); S.roomba = ease(S.roomba, c.state === 'ride' && c.carriedBy < 0 ? 1 : 0); S.tuna = ease(S.tuna, c.tunaT > 0 ? (c.tunaT < 1.2 ? 0.6 + 0.4 * Math.sin(this.t * 24) : 1) : 0);
    S.tangled = ease(S.tangled, c.state === 'stun' && c.stunKind === 'tangle' ? 1 : 0); S.wet = Math.min(1, this.wet * 1.4); S.ghost = c.invul > 0 && c.state !== 'stun' && c.tunaT <= 0 && c.zoomT <= 0 ? 0.27 + 0.19 * Math.sin(this.t * 22) : 0;

    // stop motion: the pose changes a dozen times a second, the cat still travels smoothly
    this.held += dt; if (!this.twos || this.held >= (this.cel && A.glide && A.stateTime > 0.5 ? 3 : 1) / this.twos /* in the air a drawing is held even longer */) { this.visual.update(this.held, A, S); this.silly?.paint(); if (this.stretch) this.squash(); this.held = 0; }
    this.effects(dt, race);
    if (!this.quietAudio) this.audio.cat(c.index).set({ pos: this.pos, speed01: c.grounded || c.state === 'wallrun' || c.state === 'climb' ? c.speed01 : c.speed01 * 0.35, drift: c.drift, tier: c.tier, wall: c.state === 'wallrun' || c.state === 'climb' ? 1 : 0, glide: c.gliding ? 1 : 0, boost: A.boost, local: this.local, voice: c.def.voice });
  }

  /** One drawing is never enough: a cat that takes off is as long as a cat and a half, one that lands is a pancake, one that is hit is both. The paws stay where they are. */
  private squash(): void {
    const c = this.cat, w = this.was, to = this.visual.stage.scale, start = (b: readonly V3[]): void => { this.bend = b; this.bent = 0; };
    if (c.state === 'stun' && w.state !== 'stun') start(HIT); else if (c.state === 'ground' && w.state === 'air' && w.air > 0.45) start(LANDED); else if ((c.boostT > w.boost + 0.15 && c.boostMul > 1.15) || (c.zoomT > 0 && w.zoom <= 0)) start(OFF);
    w.boost = c.boostT; w.state = c.state; w.air = c.airT; w.zoom = c.zoomT; if (!this.bend) return;
    const b = this.bend[this.bent++], k = this.stretch, n = this.normal; if (b) to.set(n * (1 + (b[0] - 1) * k), n * (1 + (b[1] - 1) * k), n * (1 + (b[2] - 1) * k)); else { this.bend = null; to.setScalar(n); }
  }

  /** Where the head turns: rivals alongside, things about to be grabbed, whoever is throwing yarn. */
  private attention(dt: number, race: RaceSim, all: readonly RacerView[]): void {
    this.nextIdea -= dt; const A = this.anim, c = this.cat; let best = 0; v.set(0, 0, 0); qi.copy(this.quat).invert();
    for (const o of all) { if (o === this) continue; w.copy(o.pos).sub(this.pos); const l = w.length(); if (l > 9 || l < 0.5) continue; w.applyQuaternion(qi); if (w.z < -3) continue; const s = 1 - l / 9 + (Math.abs(w.x) > Math.abs(w.z) ? 0.3 : 0); if (s > best) { best = s; v.copy(w).setY(w.y + 0.8); } }
    for (const e of race.entities) { if (e.owner === c.index && e.kind !== 'cucumber') continue; w.copy(e.pos).sub(this.pos); const l = w.length(); if (l > 14) continue; w.applyQuaternion(qi); const s = 1.25 - l / 14; if (s > best && (w.z > -2 || e.kind === 'reddot')) { best = s; v.copy(w); } }
    this.lookOn = best > 0.12; if (this.lookOn) { if (!A.look) this.look.set(0, 1, 4); this.look.lerp(v, damp(8, dt)); A.look = this.look; } else A.look = null;
  }

  private emit(kind: EmitterKind, rate: number, pos: THREE.Vector3, scale = 1): Emitter | null {
    let e = this.emitters[kind]; if (!e) { if (rate <= 0) return null; e = this.emitters[kind] = this.fx.emitter(kind); }
    e.rate = rate; if (rate > 0) { e.pos.copy(pos); e.dir.copy(this.back); e.up.copy(this.up); e.scale = scale; } return e;
  }
  private draw(name: string, on: boolean, o: TrailOptions, pos: THREE.Vector3, flat: THREE.Vector3, color?: Hex): void {
    let t = this.trails[name]; if (!on) { t?.end(); return; } if (!t) t = this.trails[name] = this.fx.trail(o); if (color) t.color.copy(col.set(color)); t.push(pos, flat);
  }

  private effects(dt: number, race: RaceSim): void {
    const c = this.cat, g = c.state === 'ground', P = this.visual.paws, moving = Math.abs(c.spd), boosting = c.boostT > 0.05 && c.state !== 'stun' && c.state !== 'respawn', wild = c.zoomT > 0;
    v.copy(P[2]).lerp(P[3], 0.5); // between the hind paws
    const drifting = (g && c.drift !== 0) || c.state === 'wallrun', tier = drifting ? c.tier : 0; w.copy(v); if (c.drift !== 0) w.copy(P[c.drift > 0 ? 3 : 2]); // the inside paw digs in
    this.emit('drift1', tier === 1 ? 1 : 0, w); this.emit('drift2', tier === 2 ? 1 : 0, w); this.emit('drift3', tier === 3 ? 1 : 0, w);
    const foot = c.surf.foot, slow = c.surf.type === 'rough' || c.surf.type === 'soft', dusty = g && moving > 6 ? (c.drift !== 0 ? 1.1 : c.braking ? 1.3 : slow ? 0.9 : foot && DUST[foot] ? 0.32 : 0.14) : 0;
    const dust = this.emit('dust', dusty, v); if (dust && dusty > 0) dust.color.set((foot && DUST[foot]) || '#f4e4c6');
    this.emit('boost', boosting && !wild && c.boostMul > 1.3 ? 1 : 0, v); this.emit('zoomies', wild ? 1 : 0, this.body); this.emit('tuna', c.tunaT > 0 ? 1 : 0, this.body);
    this.emit('glide', c.gliding ? 1 : 0, this.body); this.emit('wet', this.wet > 0.15 ? this.wet : 0, this.body); this.emit('dizzy', c.state === 'stun' && (c.stunKind === 'spin' || c.stunKind === 'bonk' || c.stunKind === 'splat') ? 1 : 0, this.visual.headWorld);
    // Nothing goes off between two frames twice as long as usual without this: emitters interpolate, trails are fed here.
    const hue = wild ? RAINBOW[Math.floor(race.time * 9 + c.index) % RAINBOW.length] : BOOST_COLOR[c.boostKind] ?? TIER_COLORS[clamp(Math.round((c.boostMul - 1.16) / 0.055), 1, 3)];
    const streak = (boosting || wild) && c.state !== 'climb';
    this.draw('bl', streak, { color: hue, width: 0.13, life: 0.34, glow: 0.8 }, P[2], NONE, hue); this.draw('br', streak, { color: hue, width: 0.13, life: 0.34, glow: 0.8 }, P[3], NONE, hue);
    // wind off the front paws while gliding, off the tail when really fast
    const windy = c.gliding || (c.state === 'air' && c.airT > 0.7 && c.speed > 20); this.draw('wl', windy, { color: '#ffffff', width: 0.11, life: 0.42, kind: 'air' }, P[0], NONE); this.draw('wr', windy, { color: '#ffffff', width: 0.11, life: 0.42, kind: 'air' }, P[1], NONE);
    this.draw('tail', (race.drafting(c.index) > 0.25 && !boosting) || (c.speed01 > 1.12 && !streak), { color: '#ffffff', width: 0.2, life: 0.3, kind: 'air' }, this.visual.tailTip, NONE);
    // claws: three scratches along walls, a dark smear on floors
    const claw = c.state === 'wallrun' || (c.state === 'climb' && Math.abs(c.climbV) > 1);
    if (claw) { side.crossVectors(c.wallN, c.state === 'climb' ? c.up : c.h).normalize(); for (const [n, i] of c.state === 'climb' ? CLIMB_PAWS : c.wallSide < 0 ? WALL_L : WALL_R) { w.copy(P[i]); w.addScaledVector(c.wallN, 0.05 - v.copy(w).sub(c.pos).dot(c.wallN) - 0.5); this.draw(n, true, { color: '#f2d3a4', width: 0.2, life: 3.2, kind: 'claw' }, w, side); } }
    else { this.draw('c0', false, CLAW, w, side); this.draw('c1', false, CLAW, w, side); }
    const skid = g && moving > 9 && (c.drift !== 0 || c.braking) && !['snow', 'water', 'glass', 'neon'].includes(foot ?? ''); for (const [n, i] of SKID) { if (skid) w.copy(P[i]).addScaledVector(c.nrm, 0.03 - v.copy(P[i]).sub(c.pos).dot(c.nrm)); this.draw(n, skid, { color: '#5b4a57', width: 0.15, life: 2.4, kind: 'skid' }, w, this.right); }
    void dt;
  }

  private step(paw: number): void {
    const c = this.cat; if (c.state !== 'ground' && c.state !== 'rail' && c.state !== 'wallrun' && c.state !== 'climb') return; const foot: FootSound = c.state === 'rail' ? 'metal' : c.surf.foot ?? 'wood', p = this.visual.paws[paw], fast = clamp01(c.speed01);
    if (!this.quietAudio && (this.local || paw % 2 === 0)) this.audio.footstep(foot, { pos: p, vol: (this.local ? 0.55 : 0.4) * (0.35 + 0.65 * fast), rate: 0.94 + 0.1 * fast + 0.03 * ((paw * 7) % 3) - (c.def.stats.weight - 3) * 0.03 });
    if (c.state === 'ground' && (foot === 'snow' || foot === 'sand' || this.wet > 0.35)) this.fx.burst('pawprint', p, { dir: v.copy(this.back).negate(), up: c.nrm, color: foot === 'snow' ? '#9db7d6' : foot === 'sand' ? '#c99f5e' : '#5a7ea6' });
  }

  /** Lifts every pen and closes every tap: the cat has been moved or the race is over. */
  interrupt(): void { for (const t of Object.values(this.trails)) t?.end(); }

  dispose(): void {
    for (const e of Object.values(this.emitters)) e?.stop(); this.interrupt(); if (!this.quietAudio) this.audio.cat(this.cat.index).stop(); this.silly?.dispose(); this.visual.dispose();
  }
}
/** Stretched drawings, one after the other: wide, high, long. */
const OFF: V3[] = [[0.84, 0.8, 1.5], [0.9, 0.88, 1.3], [1.03, 1.06, 0.94]], LANDED: V3[] = [[1.3, 0.58, 1.18], [0.9, 1.2, 0.92], [1.04, 0.95, 1.03]], HIT: V3[] = [[1.35, 0.62, 0.8], [0.78, 1.42, 0.85], [1.16, 0.84, 1.1], [0.95, 1.07, 0.97]];
const RAINBOW: Hex[] = ['#ff4565', '#ff9a2b', '#ffd23f', '#41cf69', '#38b6ff', '#b07cff'], CLAW: TrailOptions = { color: '#f2d3a4', width: 0.2, life: 3.2, kind: 'claw' };
const CLIMB_PAWS: [string, number][] = [['c0', 0], ['c1', 1]], WALL_L: [string, number][] = [['c0', 0], ['c1', 2]], WALL_R: [string, number][] = [['c0', 1], ['c1', 3]], SKID: [string, number][] = [['s0', 2], ['s1', 3]];
