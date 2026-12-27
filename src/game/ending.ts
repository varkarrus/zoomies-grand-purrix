// "Home by seven": the last scene. One minute of a morning that nobody will be able to prove anything about.
// The words are in ui/ending.ts and go by the same clock. Seconds:
//
//    0     black. A clock, and the time: a minute to seven. (Behind it the beds are still being made. It stays black until they are.)
//    3     first light. The camera comes down from the window
//    6.9   the lullaby (song `bedtime`)
//    9     along the heap, from the boxes on the left past the winner (23) to the good cushion on the right (36). The sun climbs over the sill
//   44     back, until everybody is in the picture, and the last words have gone (45). Gold everywhere. The calmest moment there is
//   48     a key in the door. It comes where the lullaby has left out a note, and nothing makes a sound after it. Ears; then all eyes at once
//   49.9   the lock. Smash cut: full daylight, one row, tails round the paws. Nobody has ever done anything
//   52.2   a mug, all by itself. Twenty pairs of eyes go with it; no head does
//   55.3   the floor
//   55.8   now the heads: everybody looks at the player's cat
//   57.3   which blinks, slowly
//   59.6   black. The end, and the note that was missing
import * as THREE from 'three';
import type { Hex, LightData, StyleSpec } from '../core/types.ts';
import { BONE } from '../cats/rig.ts';
import { catById } from '../cats/roster.ts';
import { CatVisual } from '../cats/visual.ts';
import type { FxSystem } from '../gfx/fx.ts';
import type { GfxRenderer, RenderView } from '../gfx/renderer.ts';
import { makeStyle } from '../gfx/style.ts';
import { madeFor } from '../gfx/toon.ts';
import { TrackView } from '../gfx/trackview.ts';
import { clamp, clamp01 } from '../core/math.ts';
import { AWAY, Beams, CLOCK, DAY, Outside, room, SEAT, type Prize, type Room } from './dawn.ts';
import { PILLOW, putToBed, Relief, Sitter, Sleeper, tonight } from './heap.ts';
import type { Sound } from './sound.ts';

export const CUE = { open: 3, song: 6.86, key: 48, cut: 49.9, slide: 52.2, drop: 54.5, crash: 55.25, heads: 55.8, close: 57.3, blink: 58.25, black: 59.7, end: 60.6, note: 62.5, out: 67.2 } as const;
/** In the lullaby the key comes here: on this beat of the loop, at so many a second. */
const REST = 42, TEMPO = 70 / 60;

export interface Night { cats: string[]; /** Everybody else who lives here now and is not one of the twenty. */ guests: string[]; prize: Prize; /** The colours of the cup that has been won. */ main: Hex; deep: Hex; /** How much the picture may shake, 0..1. */ shake: number; /** The song has the hole for the key in it. */ lullaby: boolean; song: string }

/** Where the row sits. */
const ROW = -1.6;
const FOV = 26, RAD = Math.PI / 180, CALM = { leaderLap: 1, finalT: -1 };
const smooth = (a: number, b: number, x: number): number => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const C1 = new THREE.Color(), C2 = new THREE.Color();
const blend = (a: Hex, b: Hex, k: number): Hex => `#${C1.set(a).lerp(C2.set(b), k).getHexString()}`;
const P = new THREE.Vector3(), A = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();

/** The way of the camera: time, where it is, what it looks at. In between it goes smoothly. */
type Key = readonly [t: number, x: number, y: number, z: number, ax: number, ay: number, az: number];
const WAY: readonly Key[] = [
  [0, -5.0, 9.2, 8.8, -4.4, 9.2, -6], [3, -5.1, 9.1, 8.7, -4.5, 8.9, -6], [7, -5.7, 8.6, 8.2, -5.0, 7.8, -6], [11, -7.1, 6.5, 7.2, -6.7, 4.7, -2.4], [15.5, -4.6, 6.35, 7.2, -4.2, 4.6, -2.2], [20.5, -1.7, 6.45, 7.05, -1.3, 4.92, -2.2], [24.5, 0.4, 6.45, 7.05, 0.4, 4.95, -2.2], [31, 3.8, 6.35, 7.2, 3.6, 4.65, -2.2], [36.5, 5.6, 6.3, 7.8, 5.2, 4.5, -2.2],
];
function along(t: number, i: number): number {
  let k = 1; while (k < WAY.length - 1 && t > WAY[k][0]) k++; const a = WAY[k - 1], b = WAY[k], h = b[0] - a[0], x = clamp01((t - a[0]) / h), before = WAY[k - 2], after = WAY[k + 1];
  const m = before ? ((b[i] - before[i]) / (b[0] - before[0])) * h : 0, n = after ? ((after[i] - a[i]) / (after[0] - a[0])) * h : 0, x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * a[i] + (x3 - 2 * x2 + x) * m + (3 * x2 - 2 * x3) * b[i] + (x3 - x2) * n;
}

export class Ending {
  readonly views: RenderView[]; clock = 0; /** The time of the scene. */ t = 0; style: StyleSpec;
  private gfx: GfxRenderer; private fx: FxSystem; private audio: Sound; private o: Night; private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.3, 400); private room: Room; private view: TrackView; private lights: LightData[]; private out = madeFor({}, () => new Outside()); private beams: Beams; private root = new THREE.Group();
  private heap: Sleeper[] = []; private row: Sitter[] = []; private night: StyleSpec; private day: StyleSpec; private on = false; private wide = 17.5; private end = -8.7; /** Half the picture's width where the shelf is. */ private edge = 8; private ready = false; private heard = 0;

  constructor(gfx: GfxRenderer, fx: FxSystem, audio: Sound, o: Night) {
    this.gfx = gfx; this.fx = fx; this.audio = audio; this.o = o; this.room = room(o.prize, o.main, o.deep); this.night = this.style = makeStyle(this.room.data.style); this.day = makeStyle(DAY);
    const other = gfx.lights; this.view = madeFor(this.style, () => new TrackView(gfx, this.room.data)); this.lights = gfx.lights; gfx.lights = other; this.beams = new Beams(gfx); this.root.add(this.out.mesh); gfx.scene.add(this.root); this.view.root.visible = this.root.visible = this.beams.mesh.visible = false;
    this.views = [{ camera: this.camera, x: 0, y: 0, w: 1, h: 1, focus: new THREE.Vector3(0, SEAT, -2), fx: {} }];
  }

  /** Makes the beds and puts everybody in them, one after the other; `breathe` lets the clock in the dark go on ticking. */
  async build(breathe: () => Promise<void>): Promise<void> {
    const { room: r, root } = this, ground = new Relief(), m = new THREE.Matrix4(); for (const t of [r.mess, r.tidy, r.prize, r.proof, r.mug, r.shelf, r.toy, ...r.clocks]) t.p.set(0, AWAY, 0);
    r.mess.p.set(0, SEAT, 0); r.clocks[0].p.copy(CLOCK); m.makeTranslation(0, SEAT, 0); const part = (name: string) => r.data.movers.find((v) => v.name === name)!.parts; for (const p of r.data.parts) ground.add(p.geo, new THREE.Matrix4(), 7); for (const p of part('mess')) ground.add(p.geo, m, 8);
    // the cup goes to bed first: on its side, its face to us
    const turned = Q.setFromEuler(E.set(-0.44, 0, Math.PI / 2, 'YXZ')).clone(), bowl = P.set(0, r.size * 0.68, 0).applyQuaternion(turned).clone(), points: number[] = [], cup = new Relief(); for (const p of part('prize')) for (let i = 0; i < p.geo.position.length; i += 9) { A.fromArray(p.geo.position, i).applyQuaternion(turned).sub(bowl); points.push(A.x, A.y, A.z); }
    ground.settle(new Float32Array(points), PILLOW.x, PILLOW.z, 0.05, m, false, 0.1); r.prize.q.setFromRotationMatrix(m).multiply(turned); r.prize.p.copy(bowl).negate().applyMatrix4(m); m.compose(r.prize.p, r.prize.q, A.set(1, 1, 1)); for (const p of part('prize')) cup.add(p.geo, m, 9);
    const places = tonight(this.o.cats, this.o.guests);
    for (const [i, p] of places.entries()) { await breathe(); const v = madeFor(this.style, () => new CatVisual(catById(p.who), { lod: 0 })); root.add(v.root); this.heap.push(putToBed(p, i, v, ground, this.heap, cup)); if (i === 0) for (const q of part('prize')) ground.add(q.geo, m, 9); }
    await this.lineUp(places.map((p) => p.who), breathe);
  }
  /** The other picture: everybody a second time, sitting, the tallest in the middle, as on a photograph from school. */
  private async lineUp(all: string[], breathe: () => Promise<void>): Promise<void> {
    const { cats } = this.o, made: CatVisual[] = []; for (const id of [...cats, ...all.filter((who) => !cats.includes(who))]) { await breathe(); made.push(madeFor(this.style, () => new CatVisual(catById(id), { lod: 0 }))); }
    const stars = made.splice(0, cats.length), rest = made.sort((a, b) => b.rig.anatomy.head[1] * b.rig.size - a.rig.anatomy.head[1] * a.rig.size), left: CatVisual[] = [], right: CatVisual[] = []; rest.forEach((v, i) => (i % 2 ? right : left).push(v));
    const list = [...left.reverse(), ...stars, ...right], half = list.map((v) => (0.33 * v.rig.anatomy.width + 0.11) * v.rig.size); let x = 0; const at = list.map((_, i) => { x += half[i]; const here = x; x += half[i]; return here; }), mid = (at[left.length] + at[left.length + stars.length - 1]) / 2; this.wide = 2 * Math.max(mid, x - mid); this.end = -mid;
    for (const [i, v] of list.entries()) { await breathe(); this.root.add(v.root); this.row.push(new Sitter(v, at[i] - mid, SEAT, ROW, i >= left.length && i < left.length + stars.length)); v.root.visible = false; }
  }

  /** What the shader compiler and the graphics card should have seen before anybody else does. */
  rehearse(on: boolean): void { for (const s of this.row) s.visual.root.visible = on; if (on) { this.light(0.5); this.shoot(CUE.key, 16 / 9); } }
  /** Everybody is in bed: from here on the light may come. */
  open(): void { this.ready = true; }
  get eye(): THREE.PerspectiveCamera { return this.camera; }
  get over(): boolean { return this.t >= CUE.out; }
  /** Whether there is anything to draw: not before everybody is in bed, and not after the last word. */
  get visible(): boolean { return this.ready && this.t < CUE.black + 0.1; }
  show(on: boolean): void { if (on === this.on) return; this.on = on; this.view.root.visible = this.root.visible = this.beams.mesh.visible = on; if (on) { this.gfx.lights = this.lights; this.gfx.setStyle(this.style); this.fx.setStyle(this.style); } this.fx.clear(); }
  dispose(): void { this.show(false); this.audio.setListeners([]); for (const s of [...this.heap, ...this.row]) s.visual.dispose(); this.out.dispose(); this.beams.dispose(); this.view.dispose(); this.root.removeFromParent(); }

  // ------------------------------------------------------------------------------------------------ the minute

  update(dt: number, aspect: number): void {
    const was = this.t; this.t += dt * this.pace(); if (!this.ready && this.t > 2.6) this.t -= 1; // the clock ticks on in the dark until the beds are made
    const { room: r, t } = this, at = (x: number): boolean => was < x && t >= x; this.sounds(was < t ? was : t - dt, t); if (!this.ready) return;
    if (at(CUE.key)) { r.clocks[0].p.setY(AWAY); r.clocks[1].p.copy(CLOCK); } if (at(CUE.cut)) this.cut(); if (at(CUE.black)) for (const s of this.row) s.visual.root.visible = false;
    if (t < CUE.cut) { this.light(smooth(9, 45, t)); this.clock += t < CUE.key ? dt : 0; for (const s of this.heap) { s.ears = smooth(CUE.key + 0.05, CUE.key + 0.13, t); s.eyes = t >= CUE.key + 0.42 ? 1 : 0; s.stare = this.camera.position; s.update(dt); } }
    else if (t < CUE.black) {
      const since = t - CUE.cut; r.proof.q.setFromEuler(E.set(0.15, 0.04, -0.05 + 0.17 * Math.exp(-since / 0.5) * Math.cos(since * 11))); // somebody has just put it there
      this.clock += dt; this.mug(t); E3.copy(this.camera.position).lerp(r.mug.p, smooth(CUE.slide + 0.3, CUE.slide + 0.42, t) - smooth(CUE.crash + 0.12, CUE.crash + 0.22, t)); let i = 0; // eyes: on us, on the mug, on us again
      for (const s of this.row) { const k = s.star ? t - CUE.blink - 0.13 * i++ : -1; s.turn = t > CUE.heads && !s.star ? 1 : 0; s.blink = smooth(0, 0.16, k) * (1 - smooth(0.42, 0.62, k)); s.update(dt, E3); }
    }
    this.shoot(t, aspect); this.view.update(this.clock, dt, CALM); this.fx.update(dt, [this.camera]);
  }
  /** Keeps step with the lullaby, so that the key turns exactly where a note is missing: a little faster or slower than the clock, nobody will notice. */
  private pace(): number {
    const beat = this.audio.music.beat ?? 0, going = this.o.lullaby && beat !== this.heard && this.t > CUE.song && this.t < CUE.key; this.heard = beat; if (!going) return 1;
    const off = CUE.key + (beat - REST) / TEMPO - this.t; return Math.abs(off) < 8 ? clamp(1 + 0.5 * off, 0.6, 1.5) : 1;
  }

  /** Everything there is to hear between `a` and `t`. */
  private sounds(a: number, t: number): void {
    const { audio, camera: c } = this, at = (x: number): boolean => a < x && t >= x, side = (x: number): THREE.Vector3 => c.localToWorld(E3.set(x, 0, -6)), n = Math.floor(t); // sounds of the room come from close by, so that they are not lost
    if (this.on) { EARS[0].right.setFromMatrixColumn(c.matrixWorld, 0); audio.setListeners(EARS); EARS[0].pos.copy(c.position); }
    if (n > a && (n < 8 || (n > 43 && n < CUE.key) || (n > CUE.cut + 0.5 && n < CUE.black))) audio.sfx('clockTick', { vol: n < 6 ? 1 : n < 8 ? 0.8 - 0.3 * (n - 5) : n < CUE.key ? 0.25 + 0.15 * (n - 43) : 0.9 });
    if (at(CUE.song)) audio.music.play(this.o.song); if (t > CUE.song && t < CUE.key && Math.floor(2 * t) > 2 * a) audio.music.duck(0.6, 1); // people are asleep
    BIRDS.forEach((x, i) => { if (at(x)) audio.sfx('songbird', { pos: side(i % 2 ? 4 : -4.5), vol: 0.45 + 0.05 * i }); });
    const dreamer = this.heap.find((s) => s.dreams > 0), hero = this.heap[0]; if (at(13.4) && dreamer) audio.voice(dreamer.visual.def.voice, 'mrrp', { pos: side(0), vol: 0.4 }); if (at(15.3) && dreamer) audio.voice(dreamer.visual.def.voice, 'chirp', { pos: side(-1), vol: 0.3 }); if (at(24.2) && hero) audio.voice(hero.visual.def.voice, 'mrrp', { pos: side(0), vol: 0.35 });
    if (at(CUE.key)) { audio.music.stop(0); audio.sfx('houseKey', { pos: side(2.5) }); } if (at(CUE.cut - 0.05)) audio.sfx('doorLock'); if (at(51.2)) audio.sfx('songbird', { pos: side(-3), vol: 0.8 });
    for (const x of PUSHES) if (at(CUE.slide + x)) audio.sfx('mugSlide', { pos: side(4) }); if (at(CUE.crash)) audio.sfx('mugBreak', { pos: side(2.5), vol: 1.25 });
    if (at(CUE.blink + 0.62) && hero) audio.voice(hero.visual.def.voice, 'mrrp', { vol: 0.6 }); if (at(CUE.note)) audio.sfx('lastNote');
  }

  /** From moonlight to gold. The sun comes over the sill and reaches the top of the heap first, then the cushions, then the seat. */
  private light(d: number): void {
    const s = this.night, moon = 1 - smooth(0, 0.13, d), sun = smooth(0.11, 1, d) ** 0.75, low = (moon > 0 ? 34 : 8 + 23 * sun) * RAD, az = moon > 0 ? -0.5 : 0.33, c = Math.cos(low), k = smooth(0.12, 0.8, d), S = s.sun, B = s.ambient;
    (S.dir as number[])[0] = Math.sin(az) * c; (S.dir as number[])[1] = Math.sin(low); (S.dir as number[])[2] = -Math.cos(az) * c; S.color = moon > 0 ? '#86a8ff' : '#ffc070'; S.intensity = moon > 0 ? 0.03 + 0.62 * moon : 0.03 + 3 * sun;
    S.shadow = blend('#33409c', '#564592', k); S.shadowStrength = 0.72 + 0.21 * k; B.sky = blend('#8fb0ff', '#bcb5f4', k); B.ground = blend('#3a3a90', '#c4866e', k); B.intensity = 0.34 + 0.1 * k + 0.18 * smooth(0.02, 0.12, d) * (1 - smooth(0.16, 0.5, d)); this.out.dawn.value = d; this.beams.strength.value = moon > 0 ? 0.03 : 0.013; this.gfx.setStyle(s);
  }

  private shoot(t: number, aspect: number): void {
    const c = this.camera, f = this.views[0].focus!, tan = Math.tan((FOV * RAD) / 2); c.aspect = aspect;
    if (t < CUE.cut) {
      P.set(along(t, 1), along(t, 2), along(t, 3)); A.set(along(t, 4), along(t, 5), along(t, 6)); const k = smooth(36, 44.5, t); // back, until everybody is in the picture, and then a little closer again, until
      const aside = 2.1 * Math.max(0, 16 / 9 - aspect) * (1 - smooth(6, 11, t)); P.x += aside; A.x += aside; // the clock has to be in the picture in a narrow window, too
      if (k > 0) { const near = smooth(43.5, 50, Math.min(t, CUE.key)), h = Math.max(8.9 - 0.9 * near, 15.8 / aspect), d = h / (2 * tan), y = 6.0 + 0.3 * near + (h - 8.9 + 0.9 * near) * 0.3; P.lerp(E3.set(-0.35, y + d * 0.03, d - 2.2), k); A.lerp(E3.set(-0.35, y, -2.2), k); }
    } else if (t < CUE.close || !this.row.some((s) => s.star)) { const h = Math.max(7.4, (this.wide + 1.7) / aspect), d = h / (2 * tan), y = 6.3 + (h - 8.4) * 0.3; P.set(0, y + d * 0.02, d - 1.6); A.set(0, y, -1.6); this.edge = ((h * aspect) / 2) * (1 - (1.6 + FRONT) / d); }
    else { // the player's cat, and what the neighbours think
      const stars = this.row.filter((s) => s.star), a = stars[0].visual, b = stars[stars.length - 1].visual; b.bones[BONE.head].getWorldPosition(A); a.bones[BONE.head].getWorldPosition(P); const h = Math.max(2.25 * Math.max(a.rig.size, b.rig.size), (A.x - P.x + 3.1) / aspect), d = h / (2 * tan); A.lerp(P, 0.5); A.y += 0.12 * h; P.set(A.x, A.y + 0.1 * d, A.z + d);
    }
    const q = t - CUE.crash; if (q > 0 && q < 0.6) { const s = 0.07 * this.o.shake * Math.exp(-q / 0.12) * Math.cos(q * 70); P.y += s; A.y += s; }
    c.fov = FOV; c.position.copy(P); c.up.set(0, 1, 0); c.lookAt(A); c.updateProjectionMatrix(); c.updateMatrixWorld(); f.set(A.x, SEAT, -2);
  }

  private cut(): void {
    const { room: r } = this; for (const s of this.heap) s.visual.root.visible = false; for (const s of this.row) s.visual.root.visible = true; r.mess.p.setY(AWAY); r.tidy.p.set(0, SEAT, 0); r.prize.p.setY(AWAY); r.proof.p.set(0, SEAT, -2.7); r.toy.p.set(this.end - 0.3, SEAT, ROW + 0.1); this.beams.mesh.visible = false; this.out.day.value = 1; this.style = this.day; this.gfx.setStyle(this.day); this.fx.setStyle(this.day);
  }
  /** Three pushes, with pauses to see whether anybody says anything, and then the edge. Nobody is anywhere near it. */
  private mug(t: number): void {
    const { shelf, mug } = this.room, x = this.edge - 2.2, k = t - CUE.slide, way = PUSHES.reduce((w, from, i) => w + [0.62, 0.5, 0.6][i] * smooth(from, from + 0.42, k), 0), fall = Math.max(0, t - CUE.drop); shelf.p.set(x, SHELF, FRONT);
    mug.q.setFromAxisAngle(SIDEWAYS, Math.min(0.5, 1.4 * fall) + 5 * fall * fall).multiply(TOWARDS); mug.p.set(x + 1.35 - way - 1.1 * fall, SHELF - 17 * fall * fall, FRONT + 0.3);
  }
}
/** When the mug moves, after `CUE.slide`. */
const PUSHES = [0, 0.95, 1.85];
/** When the blackbird on the other side of the street has something to say: more and more. */
const BIRDS = [10.6, 17.3, 22.4, 27.7, 31.4, 34.9, 37.5, 40.4, 42.9];
const EARS = [{ pos: new THREE.Vector3(), right: new THREE.Vector3() }];
const SIDEWAYS = new THREE.Vector3(0, 0, 1), TOWARDS = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.5);
/** How high the shelf is, and how much nearer to us than the row. */
const SHELF = 7.7, FRONT = 1;
const E3 = new THREE.Vector3();
