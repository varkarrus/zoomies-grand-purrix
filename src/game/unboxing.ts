// The other reward. It begins like all of them, and then somebody comes out of the box. A hand would rather she did not. How the struggle goes is worked out in
// tussle.ts, what is written above and below it is in ui/unboxing.ts; here is everything one sees and hears of it.
//
// Seconds of the beginning (Tussle.clock):
//   0.25  the box shakes. 0.5, 0.64  somebody inside knocks, politely
//   0.8   the flaps open a little; ears, hair, a forehead, two eyes
//   1.75  she has stopped. So has everything else: the jingle, the sun (with a clunk), one corner of the sign
//   2.3   "Meow." Nobody says anything for a moment too long
//   3.1   the hand. From 3.3 on it is up to whoever holds the button. It never was
import * as THREE from 'three';
import { BONE } from '../cats/rig.ts';
import { catById } from '../cats/roster.ts';
import { CatVisual } from '../cats/visual.ts';
import { clamp01, damp, lerp } from '../core/math.ts';
import type { CatAnimInput, CatStatus, LightData } from '../core/types.ts';
import type { FxSystem } from '../gfx/fx.ts';
import type { GfxRenderer, RenderView } from '../gfx/renderer.ts';
import { madeFor } from '../gfx/toon.ts';
import { TrackView } from '../gfx/trackview.ts';
import { AWAY, BOX, boxSet, HUB, PARTS, SIDES, type BoxSet, type Part } from './boxset.ts';
import { GRIPS, Mitt } from './mitts.ts';
import type { Sound } from './sound.ts';
import { TIME, Tussle } from './tussle.ts';

export const CUE = { shake: 0.25, knock: [0.5, 0.64], flaps: 0.8, up: 0.86, stop: 1.75, tape: 1.9, meow: 2.3, hand: 2.94, slap: 3.12 } as const;
/** After she is out: everything lies where it lies, the hand comes back, has second thoughts, and does it all the same. */
const TAG = { come: 0.62, near: 0.92, doubt: 1.02, stick: 1.42, go: 1.56, gone: 1.9 } as const;
/** Nobody has pressed anything: the hand looks for something to do. It drums its fingers, and then it pats her on the head, twice, for want of a better idea. */
const BORED = { drum: [1.3, 2.5], pats: [3.4, 3.8] } as const;

const FOV = 26, RAD = Math.PI / 180, TAN = Math.tan((FOV * RAD) / 2), CALM = { leaderLap: 1, finalT: -1 }, WHO = 'meowna';
const smooth = (a: number, b: number, x: number): number => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const NOTHING: CatStatus = { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0 };
const still = (pose: CatAnimInput['pose']): CatAnimInput => ({
  state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0,
  mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: 'neutral', pose,
});
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), E = new THREE.Euler(), M = new THREE.Matrix4();
/** The right hand comes over the right shoulder, the left one over the left; the fingers point at us, and a little to the middle. */
const HANDS = [{ yaw: -0.62, roll: -0.05, x: 0.01, y: 0, from: [1.7, 2.6, -0.3] }, { yaw: 0.66, roll: 0.06, x: -0.07, y: 0.075, from: [-1.7, 2.6, -0.3] }] as const;
/** Middle of the palm in the space of a hand, and the size of a hand. */
const PALM = new THREE.Vector3(0, -0.055, 0.2), SIZE = 1.06;
/** Where the tag goes: on her side, in the space of the chest bone. */
const SIDE = { at: new THREE.Vector3(-0.30, 0.02, -0.21), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.06, -Math.PI / 2, 0.1, 'YXZ')) };

export interface Occasion { /** What the tag says. */ tag: string; /** 0..1, from the settings. */ shake: number; /** No bright flashes, please: she comes out in a cloud of dust instead. */ soft: boolean }

export class Unboxing {
  readonly views: RenderView[]; readonly style; readonly tussle = new Tussle(); clock = 0;
  /** 0..1: one corner of the sign at the top has come off. (Words are drawn by the page, not by the stage.) */
  loose = 0;
  private gfx: GfxRenderer; private fx: FxSystem; private audio: Sound; private o: Occasion; private set: BoxSet; private view: TrackView; private lights: LightData[]; private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.3, 200); private root = new THREE.Group();
  private her: CatVisual; private anim = still('boxed'); private hands: [Mitt, Mitt]; 
  /** Her measurements when she stands there: how high the eyes are, how far in front of the root the head is, and the top of the head from its bone. */
  private eyes = 1.5; private ahead = 0; private crown = new THREE.Vector3();
  private y = 0; private dark = 1; private seen = false; private squash = 0; private spin = 0; private turning = 1; private stuck = false; private top = new THREE.Vector3(); private launch: { p: THREE.Vector3; q: THREE.Quaternion; v: THREE.Vector3; w: THREE.Vector3 }[] = []; private jolt = 0; private groan = 0; private squeaks = 0; private heights = 0;

  constructor(gfx: GfxRenderer, fx: FxSystem, audio: Sound, o: Occasion) {
    this.gfx = gfx; this.fx = fx; this.audio = audio; this.o = o; this.set = boxSet(o.tag); this.style = this.set.data.style; const other = gfx.lights; this.view = madeFor(this.style, () => new TrackView(gfx, this.set.data)); this.lights = gfx.lights; gfx.lights = other;
    this.her = madeFor(this.style, () => new CatVisual(catById(WHO), { lod: 0 })); this.hands = madeFor(this.style, () => [new Mitt(1, SIZE), new Mitt(-1, SIZE)]); this.root.add(this.her.root, this.hands[0].root, this.hands[1].root); gfx.scene.add(this.root); this.view.root.visible = this.root.visible = false;
    this.views = [{ camera: this.camera, x: 0, y: 0, w: 1, h: 1, focus: new THREE.Vector3(0, 0.8, 0), fx: {} }]; this.measure(); for (const h of this.hands) { h.toward(GRIPS.open, 1); h.apply(); }
  }
  private measure(): void {
    const { her } = this; her.root.position.set(0, 0, 0); for (let i = 0; i < 30; i++) her.update(1 / 30, this.anim, NOTHING); this.eyes = her.headWorld.y - 0.01; this.ahead = her.headWorld.z;
    const r = her.rig, H = r.anatomy.headK * r.size; this.crown.copy(r.headCenter).sub(r.rest[BONE.head]).add(A.set(0, 0.335 * H, 0.035 * H));
  }

  get eye(): THREE.PerspectiveCamera { return this.camera; }
  /** It has begun: from now on the frames belong to it. */
  live = false;
  /** Puts everything where the shader compiler can see it, before anybody else does. */
  rehearse(aspect: number): void { this.show(true); this.shoot(aspect, 0); this.place(0); this.view.update(0, 0, CALM); }
  begin(): void { this.fx.clear(); this.live = true; }
  private show(on: boolean): void { this.view.root.visible = this.root.visible = on; if (on) { this.gfx.lights = this.lights; this.gfx.setStyle(this.style); this.fx.setStyle(this.style); } this.fx.clear(); }
  dispose(): void { this.live = false; this.show(false); this.her.dispose(); for (const h of this.hands) h.dispose(); this.view.dispose(); this.root.removeFromParent(); }

  // -------------------------------------------------------------------------------------------------- the scene

  update(dt: number, aspect: number): void {
    const { tussle: T, audio } = this, before = T.clock, was = T.phase; T.update(dt); this.clock += dt; if (T.phase !== was) this.turn(T.phase);
    if (T.phase === 'rise' && !T.gaveUp && before < T.clock && T.t >= TIME.held && T.t - dt < TIME.held) { audio.sfx('sheRises', { rate: 1.04 }); audio.sfx('sticker', { vol: 0.7 }); } if (T.phase === 'push' && !T.presses) for (const k of BORED.pats) if (T.t >= k && T.t - dt < k) { audio.sfx('handSlap', { vol: 0.3 }); this.jolt = 0.3; }
    const pushes = T.take(); if (pushes) this.pushed(pushes); if (was === 'intro') this.opening(before, T.clock); this.strain(dt);
    this.motor(dt); this.pose(dt); this.place(dt); this.shoot(aspect, dt); this.view.update(this.clock, dt, CALM); this.fx.update(dt, [this.camera]);
  }

  private opening(from: number, to: number): void {
    const at = (t: number): boolean => from < t && to >= t, { audio } = this; if (at(0.04)) { audio.sfx('boxJingle'); audio.sfx('sunMotor', { vol: 0.8 }); }
    if (at(CUE.shake)) audio.sfx('boxShake', { vol: 0.8 }); for (const k of CUE.knock) if (at(k)) { audio.sfx('politeKnock'); this.jolt = 0.6; } if (at(CUE.flaps)) audio.sfx('boxFlaps'); if (at(CUE.stop + 0.03)) audio.sfx('sunClunk'); if (at(CUE.tape)) audio.sfx('tapeCorner');
    if (at(CUE.meow)) audio.sfx('sheSays'); if (at(CUE.hand)) audio.sfx('whoosh', { vol: 0.6 }); if (at(CUE.slap)) { audio.sfx('handSlap'); this.jolt = 1; }
  }

  /** One push, or several at once. The deeper she is, the lower the note. */
  private pushed(n: number): void {
    const { tussle: T, audio } = this, up = T.up, rate = T.phase === 'rise' ? 1.02 + 0.42 * up : 1.34 - 0.66 * T.deep ** 1.4; this.jolt = Math.min(1.2, this.jolt + 0.45); if (T.held /* not even a squeak */ || this.clock - this.squeaks < 0.045) return; this.squeaks = this.clock;
    audio.sfx('squeakToy', { rate: rate * (1 + 0.03 * Math.sin(T.presses * 2.4)), vol: Math.min(1, 0.72 + 0.1 * n) }); if (T.presses % 5 === 2) audio.sfx('boxCreak', { rate: 1.15 - 0.3 * T.deep, vol: 0.5 });
  }
  /** Cardboard under strain, now and then. */
  private strain(dt: number): void {
    const { tussle: T } = this; if (T.phase === 'rise' && (this.groan -= dt) < 0) { this.groan = T.gaveUp ? 9 : 0.62; this.audio.sfx('boxCreak', { rate: 0.8 + 0.35 * T.up, vol: 0.55 + 0.3 * T.up }); }
    const h = T.hand > 0 ? 1 + (T.foot > 0 ? 1 : 0) : 0; if (h > this.heights) { this.audio.sfx(h > 1 ? 'slipperOn' : 'handSlap', { vol: 0.8 }); this.jolt = 1; } this.heights = Math.max(this.heights, h);
  }

  private turn(to: string): void {
    const { audio, tussle: T } = this; if (to === 'give') audio.sfx('giveUp'); if (to === 'rise') { if (T.gaveUp) audio.sfx('sheRises', { vol: 0.5 }); this.groan = T.gaveUp ? 0.2 : 0.6; }
    if (to === 'out') this.burst();
  }

  /** Out. Whatever was holding her is somewhere else now. */
  private burst(): void {
    const { audio, fx, set } = this; audio.sfx('boxBurst'); audio.sfx('boxJingleOn'); audio.sfx('sunMotor', { vol: 0.5 }); this.jolt = 1.6; this.turning = 3.2; this.anim.pose = 'idle';
    const th = set.things, fling = (n: Part, v: [number, number, number], w: [number, number, number]): void => { this.launch[PARTS.indexOf(n)] = { p: th[n].p.clone(), q: th[n].q.clone(), v: new THREE.Vector3(...v), w: new THREE.Vector3(...w) }; }; this.launch = [];
    fling('flap0', [-2.7, 3.9, 2.0], [9, 2, 3]); fling('flap1', [0.8, 4.2, -0.6], [-8, 1, 2]); fling('flap2', [2.9, 3.9, 0.7], [3, 4, -9]); fling('flap3', [-3.1, 3.6, 0.5], [2, -5, 8]); fling('bow', [0.5, 4.6, 1.5], [5, 6, 4]);
    fling('band0', [0.3, 2.2, 3.2], [7, 1, 2]); fling('band1', [0.2, 3.5, -0.4], [-5, 2, 1]); fling('band2', [3.0, 2.6, 0.4], [1, 5, -6]); fling('band3', [-2.8, 2.8, 0.6], [2, -4, 6]);
    fling('shoe', [-1.15, 4.1, 2.0], [-7, 3, 5]); if (!this.tussle.foot) this.launch[PARTS.indexOf('shoe')] = undefined as never;
    A.set(0, 0.8, 0.2); if (this.o.soft) fx.burst('dust', A, { scale: 0.9 }); else fx.burst('cardboard', A, { scale: 0.42 }); for (const x of [-0.7, 0, 0.7]) fx.burst('confetti', B.set(x, 1.25 - 0.3 * Math.abs(x), 0.1), { scale: 0.5, color: x ? undefined : '#ffd23f' }); fx.burst('dust', B.set(0, 0.1, 0.4), { scale: 0.5 });
  }

  /** The sun turns, stops with a clunk when she does, and starts again when nothing can be done about it any more. */
  private motor(dt: number): void {
    const { tussle: T } = this, idle = T.phase === 'intro' ? (T.clock < CUE.stop ? 1 : 0) : T.phase === 'out' || T.phase === 'over' ? 1 : 0;
    if (idle) this.turning = this.turning > 1 ? this.turning + (1 - this.turning) * damp(2.4, dt) : 1; else this.turning *= Math.exp(-dt / 0.028);
    this.spin += dt * 0.62 * this.turning; const k = T.clock - CUE.stop, nod = k > 0 && T.phase === 'intro' ? 0.075 * Math.exp(-k / 0.16) * Math.sin(k * 34) : 0; // it runs a little too far, and swings back
    const s = this.set.things.sun; s.p.copy(HUB); s.q.setFromEuler(E.set(0.015 * Math.sin(this.spin), 0.02 * Math.cos(this.spin), this.spin + nod + 0.012 * this.turning * Math.sin(this.clock * 21))); this.loose = T.clock > CUE.tape ? 1 : 0;
  }

  // ------------------------------------------------------------------------------------------------------- she

  /** Where her eyes want to be. */
  private want(): number {
    const T = this.tussle, rim = BOX.h, peep = rim + 0.13, full = rim + 0.29, t = T.clock;
    if (T.phase === 'intro') return lerp(lerp(lerp(BOX.hole - 0.2, rim - 0.24, smooth(CUE.up, CUE.up + 0.14, t)), peep, smooth(CUE.up + 0.3, CUE.stop, t)), full, smooth(CUE.meow - 0.06, CUE.meow + 0.1, t)) - 0.05 * smooth(CUE.slap - 0.02, CUE.slap + 0.04, t);
    const down = T.p < 80 ? lerp(full - 0.05, rim - 0.03, T.p / 80) : lerp(rim - 0.03, BOX.hole, smooth(80, 98, T.p));
    return lerp(down, rim + 0.70, T.up) - (T.phase === 'rise' && !T.gaveUp ? 0.085 * smooth(TIME.rise - 0.2, TIME.rise - 0.03, T.t) : 0); // whoever wants to jump has to crouch
  }

  private pose(dt: number): void {
    const { tussle: T, her, anim } = this, out = T.phase === 'out' || T.phase === 'over', to = this.want() - (T.phase === 'push' ? 0.045 * T.punch : 0) + (T.phase === 'push' && T.close ? 0.012 * Math.sin(this.clock * 31) : 0);
    if (!out) { this.y = T.clock < 0.05 ? to : this.y + (to - this.y) * damp(T.phase === 'rise' ? 30 : 26, dt); her.root.position.set(0, this.y - this.eyes, this.stand()); her.root.rotation.y = 0.05; }
    else { // up and over the edge, and then down on all fours, more or less, half turned to us
      const t = T.phase === 'over' ? 9 : T.t, k = clamp01(t / 0.52), hop = this.y - this.eyes; her.root.position.set(lerp(0, 0.13, k), Math.max(0.02, lerp(hop, 0.02, k * k) + 1.05 * k * (1 - k) * 2), lerp(this.stand(), -0.02, k)); her.root.rotation.y = 0.05 + 0.62 * smooth(0.05, 0.5, t);
    }
    her.animator.soaked = 0; her.animator.update(dt, anim);
    // the pressure: her head gives, her face does not
    const patted = T.phase === 'push' && !T.presses ? BORED.pats.reduce((a, k) => a + 0.75 * smooth(k - 0.02, k + 0.02, T.t) * (1 - smooth(k + 0.05, k + 0.2, T.t)) - 0.3 * smooth(k - 0.24, k - 0.1, T.t) * (1 - smooth(k - 0.09, k, T.t)), 0) : 0, hold = T.phase === 'push' ? patted + 0.30 + 0.42 * T.punch + 0.2 * T.deep : T.phase === 'rise' && !T.gaveUp ? 0.62 * (1 - 0.35 * T.up) + 0.2 * T.punch : T.phase === 'intro' ? 0.8 * smooth(CUE.slap - 0.01, CUE.slap + 0.03, T.clock) : 0; this.squash += (hold - this.squash) * damp(34, dt); const s = this.squash, head = her.bones[BONE.head]; head.scale.set(1 + 0.085 * s, 1 - 0.155 * s, 1 + 0.05 * s);
    for (const [n, side] of [['earL', 1], ['earR', -1]] as const) her.bone(n).quaternion.multiply(Q.setFromEuler(E.set(-0.25 * s, side * 0.25 * s, -side * 1.05 * s)));
    // the way cats do it: chin up, and a slow turn of the head into the hand
    const pet = T.phase === 'rise' && !T.gaveUp ? smooth(0.42, 0.75, T.up) : 0; if (pet > 0) head.quaternion.multiply(Q.setFromEuler(E.set(-0.16 * pet, 0.10 * pet * Math.sin(this.clock * 2.1), 0.17 * pet * Math.sin(this.clock * 2.1 + 0.6), 'YXZ')));
    this.face(T, out); her.settle(dt, NOTHING);
  }
  /** Close behind the wall when she is deep, or nobody would see her through the hole. */
  private stand(): number { return lerp(0.11, 0.185, this.tussle.phase === 'intro' ? 0 : smooth(BOX.h - 0.02, BOX.hole + 0.02, this.y)) - this.ahead + 0.02; }

  /** One face for everything. She looks at us out of the corners of her eyes, whatever happens, and blinks once. */
  private face(T: Tussle, out: boolean): void {
    const e = this.her.eyes, k = T.phase === 'rise' && !T.gaveUp ? smooth(0.60, 0.70, T.t / TIME.rise) * (1 - smooth(0.84, 0.91, T.t / TIME.rise)) : 0, t = T.phase === 'over' ? 9 : out ? T.t : 0, turned = smooth(0.05, 0.5, t), read = smooth(TAG.stick + 0.06, TAG.stick + 0.2, t) * (1 - smooth(TAG.stick + 0.46, TAG.stick + 0.62, t)), say = smooth(CUE.meow, CUE.meow + 0.09, T.clock) * (1 - smooth(CUE.meow + 0.3, CUE.meow + 0.44, T.clock));
    e.uBlink.value.set(k, k); e.uHappy.value = 0.12 + 0.3 * k; e.uAngry.value = 0; e.uSleepy.value = 0.56; e.uWide.value = 0; e.uPupil.value = 0.5; const head = this.her.bones[BONE.head]; head.quaternion.multiply(Q.setFromEuler(E.set(0.02 + 0.2 * read, lerp(0.30, -0.26, turned) - 0.34 * read, 0.02 + 0.06 * read, 'YXZ'))); e.uGaze.value.set(-0.86, 0.05 - 0.6 * read); // on the floor she reads what it says, and has nothing to add this.her.bone('jaw').rotation.x = 0.3 * say;
  }

  // ---------------------------------------------------------------------------------------- everybody and everything else

  private place(dt: number): void { this.box(dt); this.hole(dt); this.pushers(dt); this.card(); }

  /** It is dark in there, until it opens its eyes. */
  private hole(dt: number): void {
    const { tussle: T, set: { things: th } } = this, w = th.wall0, near = this.y < BOX.hole + 0.075; if (T.phase === 'push' && T.p > 94.5 && near) this.seen = true;
    this.dark = clamp01(this.dark + (this.seen && near ? -dt : dt) / 0.11); const off = BOX.tall * (0.38 + 0.8 * smooth(0, 1, 1 - this.dark));
    for (const q of [0, 1] as const) { const d = th[q ? 'dark1' : 'dark0']; if (T.phase === 'out' || T.phase === 'over') { d.p.y = AWAY; continue; } d.p.set(0, BOX.hole + (q ? -off : off), -BOX.t - 0.006).applyQuaternion(w.q).add(w.p); d.q.copy(w.q); }
  }
  private box(dt: number): void {
    const { tussle: T, set: { things: th } } = this, out = T.phase === 'out' || T.phase === 'over', c = T.clock; this.jolt *= Math.exp(-dt / 0.09);
    const rattle = T.phase === 'intro' ? smooth(CUE.shake, CUE.shake + 0.04, c) * (1 - smooth(CUE.shake + 0.2, CUE.shake + 0.27, c)) : 0, up = T.phase === 'rise' ? T.up : 0, tremble = T.phase === 'push' ? 0.25 * T.close : up * (1 - up) * 2.2, w = 0.028 * rattle * Math.sin(c * 62) + 0.004 * tremble * Math.sin(this.clock * 53), sag = 0.012 * this.jolt * (T.phase === 'intro' ? 0.4 : 1);
    if (out) this.lying(T.phase === 'over' ? 9 : T.t); else {
      const open = T.phase === 'intro' ? 0.42 * smooth(CUE.flaps, CUE.flaps + 0.1, c) + 0.58 * smooth(CUE.up + 0.12, CUE.up + 0.62, c) : 1, belly = 0.035 * up + 0.012 * this.jolt; // the walls give a little when she comes through
      SIDES.forEach((s, i) => {
        const sideways = i % 2 ? -1 : 1, lean = belly * (i > 1 ? 0.8 : 1), a = lerp(-90, [104, 38, 82, 66][i], open) * RAD + 0.09 * open * this.jolt * Math.sin(this.clock * 44 + i) + 0.10 * up * Math.sin(this.clock * 3 + i); // flaps: lying flat, or folded out
        M.makeRotationY(s.yaw); Q.setFromEuler(E.set(0, s.yaw + 0.3 * w * sideways, 0)); Q.multiply(R.setFromEuler(E.set(lean, 0, 1.2 * w))); A.set(w, 0, s.out).applyMatrix4(M); th[`wall${i}` as Part].p.copy(A); th[`wall${i}` as Part].q.copy(Q); th[`band${i}` as Part].p.copy(A); th[`band${i}` as Part].q.copy(Q);
        const f = th[`flap${i}` as Part]; f.p.set(0, BOX.h - sag - (i > 1 ? 0.012 : 0), 0).applyQuaternion(Q).add(A); f.q.copy(Q).multiply(R.setFromEuler(E.set(a, 0, 0))); if (i === 0) { th.bow.p.set(-0.27, 0.27, 0.02).applyQuaternion(Q).add(A); th.bow.q.copy(Q).multiply(R.setFromEuler(E.set(0, 0, 0.09 + 0.05 * this.jolt * Math.sin(this.clock * 40)))); }
      }); th.floor.p.set(0, 0, 0); th.floor.q.identity();
    }
  }
  /** The ruins: walls lie where they have fallen, and what was on top comes down by and by. */
  private lying(t: number): void {
    const th = this.set.things, fall = Math.min(1, t / 0.34) ** 2, settle = t > 0.34 ? 0.07 * Math.exp(-(t - 0.34) / 0.09) * Math.abs(Math.sin((t - 0.34) * 19)) : 0;
    SIDES.forEach((s, i) => { const q = th[`wall${i}` as Part].q, to = [94, 83, 88, 87][i] * RAD; q.setFromEuler(E.set(0, s.yaw + [0.05, -0.04, 0.07, -0.06][i] * fall, 0)); q.multiply(R.setFromEuler(E.set(Math.max(0.035, to * (fall - settle)), 0, 0))); });
    PARTS.forEach((n, i) => { const l = this.launch[i]; if (!l) return; const x = th[n]; x.p.copy(l.p).addScaledVector(l.v, t); x.p.y -= 5.6 * t * t; x.q.setFromEuler(E.set(l.w.x * t, l.w.y * t, l.w.z * t)).multiply(l.q); if (x.p.y < -3) x.p.y = AWAY; });
  }

  /** Hands, and what comes to help them. They are always exactly where her head is; which of the two moves the other is a question of time. */
  private pushers(dt: number): void {
    const { tussle: T, set: { things: th }, hands } = this, t = this.clock, out = T.phase === 'out' || T.phase === 'over', head = this.her.bones[BONE.head]; if (!out) this.top.copy(this.crown).applyMatrix4(head.matrixWorld);
    const heat = clamp01(T.rate / 9), up = T.phase === 'rise' ? T.up : 0, shiver = T.gaveUp || T.held ? 0 : T.phase === 'push' ? 0.25 * heat + 0.75 * T.close : T.phase === 'rise' ? (T.presses ? 0.55 + 0.6 * heat : 0.12) : 0, gone = T.phase === 'give' ? smooth(0, 0.16, T.t) * 0.46 : T.gaveUp ? 0.46 + 2 * smooth(0, 0.4, T.t) : 0, giving = T.gaveUp, bored = T.phase === 'push' && !T.presses, pat = bored ? 0.24 * BORED.pats.reduce((a, k) => a + smooth(k - 0.24, k - 0.1, T.t) * (1 - smooth(k - 0.09, k, T.t)), 0) : 0;
    hands.forEach((h, i) => {
      const H = HANDS[i], here = i ? T.hand : T.phase === 'intro' ? smooth(CUE.hand, CUE.slap, T.clock) ** 1.7 : 1, root = h.root; if (out) { this.after(i, h, dt); return; } root.visible = here > 0; if (!here) { th[i ? 'arm1' : 'arm0'].p.y = AWAY; return; }
      const far = 1 - (i ? here ** 1.6 : here), pressed = T.phase === 'push' || T.phase === 'rise' ? T.punch : 0, shake = 0.011 * shiver, g = giving ? GRIPS.give : far > 0.35 ? GRIPS.open : pressed > 0.3 || shiver > 0.5 ? GRIPS.push : GRIPS.flat; h.toward(g, damp(giving ? 16 : 30, dt)); h.apply(t + i, shiver, bored && !i ? smooth(BORED.drum[0], BORED.drum[0] + 0.15, T.t) * (1 - smooth(BORED.drum[1] - 0.15, BORED.drum[1], T.t)) : 0);
      const wave = giving ? (T.phase === 'give' ? smooth(0, 0.14, T.t) * (0.72 + 0.52 * Math.sin((T.t - 0.1) * 21)) : 0.5) : 0; if (giving) { h.now.wrist = 1.15 - wave; h.apply(t, 0); } // go on, then: the arm stays, the hand flaps twice
      Q.setFromEuler(E.set(0.13 + 0.3 * far + wave, H.yaw + 0.02 * Math.sin(t * 1.3), H.roll, 'YXZ')); root.quaternion.copy(Q);
      B.copy(PALM).multiplyScalar(SIZE).applyQuaternion(Q); root.position.set(this.top.x + H.x + H.from[0] * far + shake * Math.sin(t * 57 + i * 2), this.top.y + (i ? 0 : pat) + H.y * smooth(0.5, 1, T.hand + (i ? 0 : 1)) + H.from[1] * far + gone + shake * Math.sin(t * 71 + i), this.top.z + H.from[2] * far + shake * Math.sin(t * 63 + 1)).sub(B); if (i === 0) root.position.x += 0.05 * smooth(0, 1, T.hand); this.sleeve(i, h);
    });
    if (!out) {
      const k = T.foot, far = 1 - k ** 1.5; if (!k) { th.leg.p.y = th.shoe.p.y = AWAY; } else {
        const shake = 0.012 * shiver; for (const n of ['leg', 'shoe'] as const) { th[n].p.set(this.top.x + 0.02 + shake * Math.sin(t * 49), this.top.y + 0.155 + 2.6 * far + gone * 1.2 + 0.016 * T.punch + shake * Math.sin(t * 66), this.top.z - 0.14 + shake * Math.sin(t * 58)); th[n].q.setFromEuler(E.set(0.10 + 0.05 * up - 0.35 * clamp01(gone), 0.12, 0.05 + 0.03 * Math.sin(t * 2), 'YXZ')); }
      }
    } else if (T.foot) { const l = th.leg, k = T.phase === 'over' ? 9 : T.t; if (l.p.y > -10) { l.p.y += dt * (4 + 16 * k); l.p.x += dt * 0.6; if (l.p.y > 6) l.p.y = AWAY; } }
  }
  private sleeve(i: number, h: Mitt): void { const s = this.set.things[i ? 'arm1' : 'arm0']; h.root.updateMatrixWorld(true); h.arm.matrixWorld.decompose(s.p, s.q, C); }

  /** The hands after she is out: thrown up and away. One of them has something left to do. */
  private after(i: number, h: Mitt, dt: number): void {
    const T = this.tussle, t = T.phase === 'over' ? 9 : T.t, root = h.root; if (!root.visible && (i || t < TAG.come)) return;
    if (i || t < 0.6) { h.toward(GRIPS.open, damp(20, dt)); h.apply(t, 0); if (T.gaveUp || (i && !T.hand)) { root.visible = false; this.set.things[i ? 'arm1' : 'arm0'].p.y = AWAY; return; } root.position.y += dt * (5.5 + 9 * t); root.position.x += dt * (i ? -2.2 : 2.2); root.quaternion.multiply(Q.setFromAxisAngle(A.set(1, 0, 0), -3.2 * dt)); if (t > 0.55) { root.visible = false; this.set.things[i ? 'arm1' : 'arm0'].p.y = AWAY; return; } this.sleeve(i, h); return; }
    if (t < TAG.come) return; root.visible = t < TAG.gone; if (!root.visible) { this.set.things.arm0.p.y = AWAY; return; }
    // from the right, over her back; and there it thinks about it
    h.toward(t < TAG.stick + 0.1 ? GRIPS.pinch : GRIPS.open, t < TAG.come + 0.05 ? 1 : damp(18, dt)); h.apply(t, 0); Q.copy(TAGQ).multiply(R.setFromEuler(E.set(1.05, 0.25, 0.35, 'YXZ'))); root.quaternion.copy(Q); B.set(0.045, -0.055, 0.40).multiplyScalar(SIZE).applyQuaternion(Q); const leave = smooth(TAG.go, TAG.gone, t); root.position.copy(TAGP).add(C.set(0.13, 0.2, 0.03).applyQuaternion(TAGQ)).sub(B); root.position.x -= 1.4 * leave; root.position.y += 3.2 * leave; this.sleeve(0, h);
  }

  /** The tag: on its way it goes before the hand, and then it stays where it has been put. */
  private card(): void {
    const { tussle: T, set: { things: th }, her } = this, tag = th.tag, t = T.phase === 'over' ? 9 : T.phase === 'out' ? T.t : -1; if (t < TAG.come) { tag.p.y = AWAY; return; }
    const chest = her.bones[BONE.chest]; chest.updateWorldMatrix(true, false); chest.matrixWorld.decompose(A, Q, C); TAGP.copy(SIDE.at).applyMatrix4(chest.matrixWorld); TAGQ.copy(Q).multiply(SIDE.turn);
    if (t < TAG.stick) { const near = smooth(TAG.come, TAG.near, t), on = smooth(TAG.stick - 0.12, TAG.stick, t) ** 2, doubt = 0.2 * smooth(TAG.doubt, TAG.doubt + 0.14, t) * (1 - on); B.set(0, 0, 1).applyQuaternion(TAGQ); TAGP.addScaledVector(B, 0.26 * (1 - on) + doubt); TAGP.x -= 1.5 * (1 - near); TAGP.y += 2.4 * (1 - near); }
    else if (!this.stuck) { this.stuck = true; this.audio.sfx('sticker'); }
    tag.p.copy(TAGP); tag.q.copy(TAGQ);
  }

  // ---------------------------------------------------------------------------------------------------- the camera

  private frame = { h: 3.3, y: 1.16, x: 0 };
  /** How much of the world is in the picture (its height), and what is in the middle of it. The bar is at the bottom, so the box stands higher than one would put it. */
  private shoot(aspect: number, dt: number): void {
    const T = this.tussle, c = this.camera, f = this.frame, t = T.clock, out = T.phase === 'out' || T.phase === 'over'; let h = 3.25, y = 1.08, x = 0;
    if (T.phase === 'intro') { h = lerp(3.45, 2.55, smooth(0.2, 2.2, t)); y = lerp(1.16, 1.05, smooth(0.2, 2.2, t)); if (t > CUE.hand) { h = 2.8; y = 1.02; } }
    else if (T.phase === 'push') { h = 2.85 - 0.35 * smooth(90, 98, T.p) - 0.12 * T.close; y = 1.0 - 0.17 * smooth(80, 98, T.p); }
    else if (T.phase === 'give') { h = 2.9; y = 1.05; } else if (T.phase === 'rise') { h = 2.7 + 0.45 * T.up; y = 0.95 + 0.46 * T.up; }
    else if (out) { const k = T.phase === 'over' ? 9 : T.t; h = k < 0.55 ? 3.3 : 2.35; y = k < 0.55 ? 1.05 : 0.66; x = k < 0.55 ? 0 : -0.06; }
    const k = dt ? damp(out && T.t < 0.3 ? 12 : T.phase === 'intro' && t < CUE.hand ? 9 : 4.2, dt) : 1; f.h += (h - f.h) * k; f.y += (y - f.y) * k; f.x += (x - f.x) * k;
    const need = Math.max(f.h, (out ? 2.3 : 2.0) / aspect), d = need / (2 * TAN), mid = f.y + (need - f.h) * 0.06, s = 0.016 * this.o.shake * this.jolt;
    c.aspect = aspect; c.fov = FOV; c.position.set(f.x + 0.10 * Math.sin(this.clock * 0.31), mid + 0.115 * d + s * Math.sin(this.clock * 83), d); C.set(f.x, mid + s * Math.sin(this.clock * 83), 0); c.lookAt(C); c.updateProjectionMatrix(); c.updateMatrixWorld(); this.views[0].focus!.set(0, 0.7, 0.2);
  }
}
const TAGP = new THREE.Vector3(), TAGQ = new THREE.Quaternion();
