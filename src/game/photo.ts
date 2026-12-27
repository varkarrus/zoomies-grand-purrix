// Somebody with a camera. While they are out the world holds still, and they may walk about in it: round the cat, along the walls, up to sixty units
// away. They can ask for another lens, another film, another face; everything they touch is remembered and put back when the camera goes away.
//
// The camera is a ball that slides along whatever is solid. As long as a cat is in the picture, turning means walking round that cat, which keeps its
// place in the frame; with nobody in the picture it means looking around. Nothing here reads or writes the simulation.
import * as THREE from 'three';
import { Face, type FaceId } from './faces.ts';
import type { CatVisual } from '../cats/visual.ts';
import type { RacerView } from './racer.ts';
import type { Session } from './session.ts';
import { clamp, damp, lerp, smooth, wrapPi } from '../core/math.ts';
import { filmById, onFilm } from '../gfx/films.ts';
import { Lab, RULER } from '../gfx/lab.ts';
import type { GfxRenderer, RenderView } from '../gfx/renderer.ts';
import { G } from '../gfx/toon.ts';
import { makeHit } from '../sim/world.ts';
import type { Facts } from '../ui/captions.ts';

const RAD = Math.PI / 180;
/** `fov` in degrees from top to bottom; `room` around the cat, compared with the honest one. */
export interface Lens { id: string; name: string; note: string; fov: number; room?: number; fish?: boolean }
export const LENSES: readonly Lens[] = [
  { id: 'nose', name: 'Fisheye', note: 'Everybody is mostly nose.', fov: 104, fish: true },
  { id: 'wide', name: 'Wide', note: 'For large rooms and large egos.', fov: 66, room: 1.12 },
  { id: 'eye', name: 'Honest', note: 'What you would have seen from there.', fov: 40 },
  { id: 'long', name: 'Portrait', note: 'Flattering. They have asked for it.', fov: 22, room: 0.62 },
  { id: 'spy', name: 'Long', note: 'From the other end of the garden.', fov: 10, room: 0.84 },
];
/** What is sharp. `blur`: how far the distance spreads; `table`: everything except one strip, like a model on a table. */
export interface Focus { id: string; name: string; note: string; blur: number; table?: boolean }
export const FOCUS: readonly Focus[] = [
  { id: 'all', name: 'Everything', note: 'All of it. Nothing to hide.', blur: 0 },
  { id: 'cat', name: 'The cat', note: 'The rest was not listening anyway.', blur: 15 },
  { id: 'only', name: 'Only the cat', note: 'The world is a rumour.', blur: 36 },
  { id: 'toy', name: 'Toy town', note: 'As if it all stood on a table. For now.', blur: 21, table: true },
];
/** Who else is in it, and whether dust, sparks and streaks are. */
export interface Company { id: string; name: string; note: string; others: boolean; bits: boolean }
export const COMPANY: readonly Company[] = [
  { id: 'all', name: 'Everybody', note: 'They were there. They have a right to it.', others: true, bits: true },
  { id: 'dusted', name: 'Dusted', note: 'Everybody, without the sparks and the flying bits.', others: true, bits: false },
  { id: 'solo', name: 'Alone', note: 'The others have been asked to step aside.', others: false, bits: true },
  { id: 'clean', name: 'Alone, dusted', note: 'One cat, no mess. Not a true story.', others: false, bits: false },
];

/** What a small picture should show instead of what is set. `close`: only this much of the cat, in units from the middle to the edge. */
export interface Taste { film?: string; lens?: string; focus?: string; face?: FaceId; company?: string; close?: number }

const NONE: RenderView[] = [], BALL = 0.34, LEASH = 60, NEAREST = 0.95, ORBIT = 22;
const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), e = new THREE.Vector3(), q = new THREE.Quaternion(), qi = new THREE.Quaternion(), hit = makeHit();
/** Drawn for whoever is playing, not for whoever is looking. */
const HELPERS = ['landing marks', 'ledge ring'];

interface Pose { pos: THREE.Vector3; yaw: number; pitch: number; roll: number; tan: number }
/** A pose as photographers see it: from which side of the cat and how far away, how much room there is above and below it, and its place in the picture. */
interface Framing { side: number; rise: number; far: number; size: number; x: number; y: number }
const framing = (): Framing => ({ side: 0, rise: 0, far: 1, size: 1, x: 0, y: 0 });
const tanOf = (l: Lens): number => Math.tan((l.fov / 2) * RAD);
const pose = (): Pose => ({ pos: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, tan: Math.tan(20 * RAD) });

export class Photographer {
  readonly camera = new THREE.PerspectiveCamera(40, 1.6, 0.1, 3000);
  /** Where in the window the picture is; the screen moves it about. */
  readonly view: RenderView = { camera: this.camera, x: 0, y: 0, w: 1, h: 1, focus: new THREE.Vector3() };
  /** Nobody looks through it: a finished picture lies in front. */
  asleep = false;
  get views(): RenderView[] { return this.asleep ? NONE : this.one; }
  private one = [this.view];
  /** The cat it is about: racer index. */
  subject: number;
  film = 'was'; lens = 'eye'; focus = 'all'; company = 'all';
  /** Goes up whenever the picture has changed by itself: another cat in it, a film that has arrived. */
  news = 0;
  private s: Session; private gfx: GfxRenderer; private lab = new Lab(); private was: GfxRenderer['style']; private marks = G.uMarks.value;
  private on = ''; private up = new THREE.Vector3(0, 1, 0); private base = new THREE.Quaternion();
  private now = pose(); private from = pose(); private to = pose(); private glide = 1; private pace = 0.6; private start = framing(); private end = framing(); private arc = false; private before: Framing | null = null; private bulging = 0;
  private flying = new THREE.Vector3(); private spin = new THREE.Vector3(); private turnBy = new THREE.Vector2(); private carry = new THREE.Vector3(); private nearBy = 0; private tan = this.now.tan;
  private wants = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, zoom: 0 }; private held = 0; private rest = 0; private round = false; private spun = 9; private strayed = false;
  private pivot = new THREE.Vector3(); private spot: THREE.Vector3 | null = null; private far = 5; private faces = new Map<number, Face>(); private hidden: THREE.Object3D[] = []; private flicker: [CatVisual, number][] = []; private t = 0;

  /** `who` = racer index of the player with the camera, or of whoever television was looking at. `eye` = the view it all was seen in so far. This camera
   *  starts there, and goes to its first place as soon as it can look for one, which takes a shader and so a moment. */
  constructor(session: Session, gfx: GfxRenderer, who: number, { camera: eye, worn }: RenderView) {
    // a cat that is just falling off the world is somewhere below it, in the dark: the picture is about the next one
    for (let k = session.racers.length; k > 1; k--) { const c = session.race.cats[who]; if (c.state !== 'respawn' || c.stateT > 0.6) break; who = (who + 1) % session.racers.length; }
    this.s = session; this.gfx = gfx; this.subject = who; this.was = gfx.style; gfx.lab = this.lab; void this.lab.compile(gfx.gl); if (worn) this.view.worn = { ...worn }; // the hour at which it was taken
    // somebody who has just been put back on the track blinks; stopped in the middle of that it would be half a cat
    for (const { visual: v } of session.racers) { const { value: fx } = v.coat.uFx; if (fx.z > 0) { this.flicker.push([v, fx.z]); fx.z = 0; v.seeThrough(false); v.castShadow(true); } }
    G.uMarks.value = 0; this.apart(); this.pivotOf(who, this.pivot); this.now.pos.copy(eye.position); this.now.tan = Math.tan((eye.fov / 2) * RAD); this.upright(who, eye.quaternion); this.aim(); this.settle();
  }
  private waiting = true;

  get cats(): readonly string[] { return this.s.o.cfg.cats; }
  get racer(): RacerView { return this.s.racers[this.subject]; }

  // ------------------------------------------------------------------------------------------------- hands

  /** Dragging, in heights of the picture: what is near follows the finger. That is the cat when walking round it, and the whole view otherwise. */
  drag(x: number, y: number): void { const k = this.circling() ? -2.6 : 2 * this.now.tan; this.turnBy.x += x * k; this.turnBy.y += y * k; }
  /** Dragging sideways: what is under the finger stays under it. */
  shove(x: number, y: number): void { const k = 2 * this.now.tan * clamp(this.reach(), 1.5, 30); this.carry.x -= x * k; this.carry.y += y * k; }
  /** Closer (above 0) or further away: a notch of a wheel is about 0.15. */
  closer(k: number): void { this.nearBy += k; }
  zoom(k: number): void { this.tan = clamp(this.tan * Math.exp(-k), Math.tan(3.5 * RAD), Math.tan(40 * RAD)); this.lens = LENSES.find((l) => !l.fish && Math.abs(Math.tan((l.fov / 2) * RAD) / this.tan - 1) < 0.04)?.id ?? ''; }
  twist(x: number): void { this.now.roll = wrapPi(this.now.roll + x); this.leaning = true; this.level(); }
  /** What keys and sticks ask for, all -1..1, for as long as they are held. */
  steer(w: Partial<Photographer['wants']>): void { Object.assign(this.wants, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, zoom: 0 }, w); }
  /** Tilted by hand. A race camera leans into corners too, and that wears off. */
  private leaning = false;
  /** Lets a nearly straight horizon be straight. */
  private level(): void { if (Math.abs(this.now.roll) < 0.022) this.now.roll = 0; }
  /** Sharp here, please. x, y: 0..1 from the top left of the picture. A cat under the finger is what the picture is about from now on. */
  point(x: number, y: number): void {
    this.camera.updateMatrixWorld(); a.set(x * 2 - 1, 1 - y * 2, 0.5); this.bend(a, true); a.unproject(this.camera).sub(this.now.pos).normalize(); let best = Infinity, who = -1; const race = this.s.race;
    for (const r of this.s.racers) { if (!r.visual.root.visible) continue; b.copy(r.body).sub(this.now.pos); const along = b.dot(a), off = Math.sqrt(Math.max(0, b.lengthSq() - along * along)); if (along > 0 && off < 1.0 && along < best) { best = along; who = r.cat.index; } }
    if (race.world.ray(this.now.pos, a, 400, hit) && hit.t < best - 0.6) { this.spot = (this.spot ?? new THREE.Vector3()).copy(hit.p); return; }
    this.spot = null; if (who >= 0 && who !== this.subject) this.about(who);
  }

  /** On to the next cat: the camera jumps there. Hidden ones do not mind. */
  next(step: 1 | -1): void { const n = this.s.racers.length; this.about((this.subject + step + n) % n); this.go(true); }
  /** Back to where one can hardly go wrong. Walks if it is near and in plain sight, otherwise jumps. */
  home(): void { this.go(false); }
  /** True while the last jump is fresh: the screen blinks then. */
  jumped = false;
  private go(jump: boolean): void {
    const { now: w, to } = this; this.spot = null; this.place(this.subject, to); jump ||= w.pos.distanceTo(to.pos) > 16 || this.s.race.world.blocked(w.pos, to.pos, hit); this.stop(); this.tan = to.tan; this.lens = 'eye';
    if (jump) { copy(w, to); this.glide = 1; this.aim(); this.settle(); this.jumped = true; } else { copy(this.from, w); this.swing(); }
  }
  private stop(): void { this.waiting = this.leaning = false; this.before = null; this.flying.set(0, 0, 0); this.spin.set(0, 0, 0); this.turnBy.set(0, 0); this.carry.set(0, 0, 0); this.nearBy = 0; }
  private about(who: number): void { this.subject = who; this.news++; this.dismiss(); }

  // ----------------------------------------------------------------------------------------------- the dials

  setLens(id: string): void {
    const l = LENSES.find((x) => x.id === id); if (!l || id === this.lens) return; if (this.waiting) this.home(); const w = this.now, was = framing(); copy(this.from, w); if (this.glide < 1) copy(w, this.to); // on its way already: what counts is where it was going
    this.stand(l, this.to); this.before = l.fish && this.framed(w, was) ? was : null; this.lens = id; this.tan = this.to.tan; this.swing();
  }
  /** From where this lens wants to be used: one walks back for a portrait and leans in for a nose, and the cat keeps its size and its place in the picture. */
  private stand(l: Lens, out: Pose): Pose {
    const f = HERE; copy(out, this.now); out.tan = tanOf(l); if (!this.framed(this.now, f) || Math.abs(f.x) > this.camera.aspect || Math.abs(f.y) > 1 || f.far > LEASH) return out;
    if (l.fish) { // in front of the nose
      c.setFromMatrixColumn(this.racer.visual.bone('head').matrixWorld, 2).applyQuaternion(qi.copy(this.base).invert()).normalize(); f.side += wrapPi(Math.atan2(c.x, c.z) - f.side) * 0.62; f.rise += (Math.asin(clamp(c.y, -1, 1)) + 0.1 - f.rise) * 0.7; f.x = 0; f.y = -0.08; f.far = 1.02;
    } else { if (this.before) Object.assign(f, this.before); else if (this.fish) f.size *= 0.5; f.size *= (l.room ?? 1) / (LENSES.find((x) => x.id === this.lens)?.room ?? 1); f.far = clamp(f.size / out.tan, NEAREST, LEASH - 1); }
    // where a wall or a bush is in the way the lens gives in a little
    const dir = from(f, this.base, d), want = f.far; if (this.s.race.world.ray(this.pivot, dir, f.far + BALL * 1.5, hit)) f.far = Math.max(NEAREST, hit.t - BALL * 1.5);
    if (f.far > 2 && this.sight(this.now.pos, this.subject) > 0.6) for (let i = 0; i < 5 && this.sight(a.copy(this.pivot).addScaledVector(dir, f.far), this.subject) < 0.6; i++) f.far = Math.max(NEAREST, f.far * 0.74);
    out.tan *= Math.max(1, want / f.far / 1.4); out.pos.copy(this.pivot).addScaledVector(dir, f.far); this.reachable(out.pos); this.keep(at(f, out.tan), out); return out;
  }
  private get fish(): boolean { return !!LENSES.find((l) => l.id === this.lens)?.fish; }
  setCompany(id: string): void { this.company = id; this.dismiss(); }
  /** The face of the cat it is about. */
  get face(): FaceId { return this.faces.get(this.subject)?.worn ?? 'was'; }
  setFace(id: FaceId): void { let f = this.faces.get(this.subject); if (!f) { if (id === 'was') return; f = new Face(this.racer.visual); this.faces.set(this.subject, f); } f.wear(id, this.now.pos); }

  /** Sends the others, and the dust, out of the picture, or calls them back. */
  private dismiss(): void {
    const k = COMPANY.find((x) => x.id === this.company)!; for (const o of this.hidden) o.visible = true; this.hidden.length = 0;
    const hide = (o: THREE.Object3D): void => { if (o.visible) { o.visible = false; this.hidden.push(o); } };
    if (!k.others) { const own = this.racer.visual.root; for (const r of this.s.racers) if (r.visual.root !== own) hide(r.visual.root); for (const o of this.s.root.children) if (o.name === 'ghost') hide(o); }
    if (!k.bits) hide(this.gfx.overlay); this.apart();
  }
  /** The helpers of the game are never in the picture. */
  private apart(): void { for (const o of this.gfx.overlay.children) if (o.visible && HELPERS.includes(((o as THREE.Mesh).material as THREE.Material | undefined)?.name ?? '')) { o.visible = false; this.hidden.push(o); } }

  /** Has this film been through the driver yet? */
  ready(id: string): boolean { return id === 'was' || this.lab.has(id); }
  private load(): void {
    if (this.on === this.film) return; if (!this.ready(this.film)) { this.lab.wanted = this.film; return; } const f = filmById(this.film); this.on = this.film; this.lab.film = f; this.gfx.setStyle(onFilm(f, this.was)); this.news++;
  }

  // ----------------------------------------------------------------------------------------------- where it is

  /** A flattering place to stand: a little to the side, at eye level, nothing in between, not inside the furniture. */
  private place(who: number, out: Pose): void {
    const r = this.s.racers[who], world = this.s.race.world, head = r.visual.headWorld, cat = r.cat, T0 = Math.tan(20 * RAD);
    this.upright(who); d.set(0, 0, 1).applyQuaternion(r.quat); d.addScaledVector(this.up, -d.dot(this.up)); if (d.lengthSq() < 0.05) d.copy(cat.h).addScaledVector(this.up, -cat.h.dot(this.up)); d.normalize(); // where it is heading
    c.setFromMatrixColumn(r.visual.bone('head').matrixWorld, 2); c.addScaledVector(this.up, -c.dot(this.up)); if (c.lengthSq() > 0.1) d.multiplyScalar(0.42).add(c.normalize()).normalize(); // and, more important, where it is looking
    const air = cat.state === 'air' || cat.state === 'launch' || cat.state === 'stun', big = 1 + 0.9 * cat.def.look.size * 0.5, list: { score: number; at: THREE.Vector3 }[] = []; this.pivotOf(who, this.pivot);
    for (const side of SIDES) for (const rise of air ? LOW : EYE) for (const k of STEPS) {
      a.copy(d).applyAxisAngle(this.up, side * RAD).multiplyScalar(Math.cos(rise * RAD)).addScaledVector(this.up, Math.sin(rise * RAD)); b.copy(this.pivot).addScaledVector(a, 3.0 * k * big);
      let score = -Math.abs(Math.abs(side) - 34) * 0.012 - (Math.abs(side) > 90 ? 1.2 : 0) - Math.abs(rise - (air ? -6 : 9)) * 0.012 - Math.abs(k - 1) * 1.1 + a.dot(G.uSunDir.value) * 0.12;
      if (world.blocked(head, b, hit) || world.blocked(b, head, hit)) score -= 9; if (world.sphere(b, BALL * 1.5, Y, -1, 1, hit)) score -= 4 + (BALL * 1.5 - Math.abs(hit.t)) * 4;
      for (const o of this.s.racers) if (o !== r) { c.copy(o.body).sub(b); const along = c.dot(a) * -1, off = Math.sqrt(Math.max(0, c.lengthSq() - along * along)); if (along > -0.6 && along < 3.0 * k * big && off < 1.2) score -= 2.2; else if (along > -0.6 && along < 2.2 * k * big && off < 0.75 + along * 0.65) score -= 1.1; else if (along > 0 && off < along * 0.6) score += 0.16; } // friends in the background are welcome, a tail across the lens is not
      list.push({ score, at: b.clone() });
    }
    list.sort((m, n) => n.score - m.score); out.pos.copy(list[0].at); let best = -Infinity; const tried: THREE.Vector3[] = []; // leaves, curtains and flying stars are not solid, and still in the way: only a look through the lens can tell
    for (const l of list) {
      if (tried.length > 11) break; if (tried.some((t) => t.distanceToSquared(l.at) < 0.8)) continue; tried.push(l.at); // (never twice from nearly the same spot)
      const seen = this.sight(l.at, who, true), k = l.score + seen * 5; if (k > best) { best = k; out.pos.copy(l.at); } if (seen > 0.7) break;
    }
    out.roll = 0; out.tan = T0; look(out, a.copy(this.pivot).sub(out.pos), qi.copy(this.base).invert());
    // it looks into the picture, not out of it, and there is a little more air above than below
    b.set(1, 0, 0).applyQuaternion(orient(out, this.base, q)); out.yaw += Math.sign(d.dot(b)) * -0.075; out.pitch += 0.035; this.reachable(out.pos);
  }
  /** Which way is up depends on the cat, and it may be on a wall. The camera goes on looking the way it did. */
  private upright(who: number, way = orient(this.now, this.base, q)): void {
    const { up, base, now: w } = this; up.copy(this.s.racers[who].cat.up).normalize(); if (up.y > 0.88) up.copy(Y); base.setFromUnitVectors(Y, up); E.setFromQuaternion(qi.copy(base).invert().multiply(way), 'YXZ'); w.pitch = E.x; w.yaw = E.y; w.roll = E.z;
  }
  /** How much of the face can be seen from there, 0..1. Sparks and stars leave no distance behind: if they count too (`bits`), it looks with and without them. */
  private sight(from: THREE.Vector3, who: number, bits = false): number {
    const N = 24, { lab, gfx } = this, { rig, headWorld: head } = this.s.racers[who].visual, cam = this.sample, far = from.distanceTo(head), keep = [lab.film, gfx.style, gfx.overlay.visible] as const; cam.position.copy(from); cam.up.copy(this.up); cam.lookAt(head); cam.fov = 2 * Math.atan(rig.headRadius / far) / RAD; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const look = (sparks: boolean): Uint8ClampedArray => { gfx.overlay.visible = sparks; return this.expose({ camera: cam, x: 0, y: 0, w: 1, h: 1, focus: head }, N, N); };
    const count = (free: (i: number) => boolean): number => { let n = 0, all = 0; for (let i = 0; i < N * N; i++) if (Math.hypot((i % N) - N / 2 + 0.5, Math.floor(i / N) - N / 2 + 0.5) < N / 2) { all++; if (free(i * 4)) n++; } return n / all; };
    lab.film = RULER; gfx.setStyle(onFilm(RULER, this.was));
    try {
      const px = look(false), clear = (i: number): boolean => (px[i] + px[i + 1] / 255) / 4 > far - 0.95, seen = count(clear); if (!bits || !keep[2] || seen < 0.5) return seen;
      const dusty = look(true); return count((i) => clear(i) && Math.abs(dusty[i + 2] - px[i + 2]) < 22);
    } finally { lab.film = keep[0]; gfx.setStyle(keep[1]); gfx.overlay.visible = keep[2]; }
  }
  /** The point a picture of this cat turns round: between chest and nose. */
  private pivotOf(who: number, out: THREE.Vector3): THREE.Vector3 { const r = this.s.racers[who]; return out.copy(r.visual.headWorld).lerp(r.body, 0.45); }

  private reach(): number { return this.now.pos.distanceTo(this.pivot); }
  /** Is the cat in the picture? */
  private visible(m = 0.98): boolean { const p = SEEN.copy(this.pivot).project(this.camera); return p.z < 1 && Math.abs(p.x) < m && Math.abs(p.y) < m; }
  /** Decided once per movement, or a cat that leaves the picture would turn a walk into a pirouette. But nobody circles a cat that has become a dot. */
  private circling(): boolean { if (this.spun > 0.3 || this.reach() > ORBIT * 1.4) this.round = this.visible() && this.reach() < ORBIT; this.spun = 0; return this.round; }

  /** How deep the ball would be in something there. */
  private stuck(p: THREE.Vector3): number { return this.s.race.world.sphere(p, BALL, Y, -1, 1, hit) ? BALL - hit.t : 0; }
  /** Out of whatever is solid, and out of the fur of cats. Returns how deep it is still in something: in a crack every way out leads into the other side. */
  private reachable(p: THREE.Vector3): number {
    for (const { body, visual: v } of this.s.racers) if (v.root.visible) { off(p, body, NEAREST); off(p, v.headWorld, v.rig.headRadius + 0.3); }
    let deep = this.stuck(p); for (let i = 0; i < 5 && deep > 0; i++) { p.addScaledVector(hit.dir, deep + 0.002); deep = this.stuck(p); } return deep;
  }
  /** Returns false if it got somewhere else. */
  private walk(to: THREE.Vector3): boolean { const p = this.now.pos; this.creep(to); if (this.reach() > LEASH + 0.001) this.creep(p); return p.distanceToSquared(to) < 1e-4; }
  /** Goes there, or as far as the leash allows, in small steps, sliding along what is in the way. The leash pulls in small steps too: in one it would pull the camera through a wall. */
  private creep(to: THREE.Vector3): void {
    const p = this.now.pos; e.copy(to).sub(this.pivot).clampLength(0, LEASH).add(this.pivot).sub(p); const n = Math.max(1, Math.ceil(e.length() / 0.2)); e.multiplyScalar(1 / n);
    for (let i = 0; i < n; i++) { c.copy(p); p.add(e); const deep = this.reachable(p); if (this.s.race.world.blocked(c, p, hit) || (deep > 0.1 && deep > this.stuck(c))) { p.copy(c); return; } }
  }
  /** Where the cat is, seen from the camera, as if that were not tilted. */
  private seen(): THREE.Vector3 { const w = this.now, was = w.roll; w.roll = 0; SEEN.copy(this.pivot).sub(w.pos).applyQuaternion(orient(w, this.base, q).invert()).normalize(); w.roll = was; return SEEN; }
  /** How the cat is framed from there. False if it is not in the picture. */
  private framed(w: Pose, out: Framing): boolean {
    b.copy(w.pos).sub(this.pivot).applyQuaternion(qi.copy(this.base).invert()); out.far = b.length(); out.side = Math.atan2(b.x, b.z); out.rise = Math.asin(clamp(b.y / out.far, -1, 1)); out.size = out.far * w.tan;
    const was = w.roll; w.roll = 0; b.copy(this.pivot).sub(w.pos).applyQuaternion(orient(w, this.base, q).invert()); w.roll = was; if (b.z > -0.1) return false; out.x = b.x / -b.z / w.tan; out.y = b.y / -b.z / w.tan; return Math.abs(out.x) < 2.2 && Math.abs(out.y) < 1.4;
  }
  /** On the way from `from` to `to`: round the cat if it is in both pictures, otherwise straight. */
  private swing(): void {
    const { start: s, end: t } = this; copy(this.now, this.from); this.glide = 0; this.arc = this.framed(this.from, s) && this.framed(this.to, t); this.pace = this.arc ? clamp(0.42 + Math.abs(wrapPi(t.side - s.side)) * 0.22 + Math.abs(Math.log(t.far / s.far)) * 0.16, 0.45, 1.1) : 0.6;
  }
  private glideOn(dt: number): void {
    const { now: w, from: f, to: t, start: s, end: n } = this; this.glide = Math.min(1, this.glide + dt / this.pace); const k = smooth(this.glide), even = (x: number, y: number): number => x * (y / x) ** k; w.roll = f.roll + wrapPi(t.roll - f.roll) * k;
    if (this.arc) { const m = HERE; m.side = s.side + wrapPi(n.side - s.side) * k; m.rise = lerp(s.rise, n.rise, k); m.far = even(s.far, n.far); m.x = lerp(s.x, n.x, k); m.y = lerp(s.y, n.y, k); w.tan = even(s.size, n.size) / m.far; w.pos.copy(this.pivot).addScaledVector(from(m, this.base, d), m.far); this.reachable(w.pos); this.keep(at(m, w.tan)); }
    else { w.pos.lerpVectors(f.pos, t.pos, k); w.yaw = f.yaw + wrapPi(t.yaw - f.yaw) * k; w.pitch = lerp(f.pitch, t.pitch, k); w.tan = even(f.tan, t.tan); }
  }
  /** Turns until the cat is back there. */
  private keep(at: THREE.Vector3, w = this.now): void {
    const was = w.roll; w.roll = 0;
    for (let i = 0; i < 3; i++) { b.copy(this.pivot).sub(w.pos).applyQuaternion(orient(w, this.base, q).invert()).normalize(); w.yaw -= wrapPi(Math.atan2(b.x, -b.z) - Math.atan2(at.x, -at.z)); w.pitch = clamp(w.pitch + Math.asin(clamp(b.y, -1, 1)) - Math.asin(clamp(at.y, -1, 1)), -1.5, 1.5); }
    w.roll = was;
  }

  private turn(yaw: number, pitch: number): void {
    const w = this.now, cr = Math.cos(w.roll), sr = Math.sin(w.roll), dy = yaw * cr - pitch * sr, dp0 = pitch * cr + yaw * sr, dp = clamp(w.pitch + dp0, -1.48, 1.48) - w.pitch;
    if (!this.round) { w.yaw += dy; w.pitch += dp; return; }
    const at = this.seen(); d.copy(w.pos).sub(this.pivot).applyQuaternion(qi.copy(this.base).invert()); q.setFromAxisAngle(Y, dy); d.applyQuaternion(q); c.copy(X).applyAxisAngle(Y, w.yaw + dy); d.applyAxisAngle(c, dp).applyQuaternion(this.base).add(this.pivot);
    w.yaw += dy; w.pitch += dp; if (!this.walk(d)) this.keep(at);
  }

  // ------------------------------------------------------------------------------------------------- the frame

  update(dt: number): void {
    this.t += dt; this.jumped = false; this.load(); this.pivotOf(this.subject, this.pivot);
    const w = this.now, W = this.wants;
    const hands = Math.abs(W.x) + Math.abs(W.y) + Math.abs(W.z) + Math.abs(W.yaw) + Math.abs(W.pitch) + Math.abs(W.zoom) + this.turnBy.length() + this.carry.length() + Math.abs(this.nearBy) > 0.02; if (hands) { this.glide = 1; this.before = null; this.waiting = false; } // whoever takes hold of it has it
    if (this.waiting) { if (this.lab.has('ruler')) this.home(); this.aim(); this.settle(dt); return; }
    if (this.glide < 1) this.glideOn(dt); else {
      this.spun += dt; const push = Math.max(Math.abs(W.x), Math.abs(W.y), Math.abs(W.z)); this.held = push > 0.1 ? this.held + dt : 0; if (push > 0.1 || this.turnBy.lengthSq() + this.carry.lengthSq() > 1e-4) this.strayed = true;
      // hands: they need a moment to get going and a moment to stop
      const k = damp(7, dt), turning = Math.abs(W.yaw) + Math.abs(W.pitch) > 0.01; if (turning) this.circling(); const rate = this.round ? 1.9 : 1.35 * clamp(w.tan / 0.36, 0.25, 1.3);
      this.spin.x += (W.yaw * rate - this.spin.x) * k; this.spin.y += (W.pitch * rate * 0.8 - this.spin.y) * k; this.spin.z += (W.roll * 0.9 - this.spin.z) * k;
      const m = damp(17, dt), tx = this.turnBy.x * m, ty = this.turnBy.y * m; this.turnBy.x -= tx; this.turnBy.y -= ty; const yaw = tx - this.spin.x * dt, pitch = ty + this.spin.y * dt; if (Math.abs(yaw) + Math.abs(pitch) > 1e-6) this.turn(yaw, pitch);
      if (W.roll) this.leaning = true; if (!this.leaning) w.roll -= w.roll * damp(6, dt); if (Math.abs(this.spin.z) > 1e-3) w.roll = wrapPi(w.roll + this.spin.z * dt); if (!W.roll && Math.abs(this.spin.z) < 0.05) this.level();
      // feet: the longer, the faster
      const top = (1.3 + 0.42 * Math.min(12, this.reach())) * (1 + 1.6 * smooth((this.held - 0.5) / 1.6)); a.set(W.x, W.y, W.z).multiplyScalar(top); this.flying.lerp(a, damp(6, dt)); orient(w, this.base, q);
      a.set(this.flying.x * dt, 0, -this.flying.z * dt).applyQuaternion(q).addScaledVector(this.up, this.flying.y * dt); const s = damp(16, dt); b.set(this.carry.x * s, this.carry.y * s, 0); this.carry.multiplyScalar(1 - s); a.add(b.applyQuaternion(q));
      const near = this.nearBy * damp(9, dt); this.nearBy -= near;
      if (Math.abs(near) > 1e-5) { // towards the cat if it is there, else straight ahead; it keeps its place in the picture
        if (this.visible(1.1) && this.reach() < LEASH) { b.copy(w.pos).sub(this.pivot); const l = b.length(), to = clamp(l * Math.exp(-near), NEAREST + 0.05, LEASH); a.addScaledVector(b, to / l - 1); } else a.addScaledVector(b.set(0, 0, -1).applyQuaternion(q), near * 6);
      }
      if (a.lengthSq() > 1e-10) { const at = this.seen(); if (!this.walk(d.copy(w.pos).add(a)) && push < 0.1) this.keep(at); }
    }
    if (W.zoom) this.zoom(W.zoom * dt * 1.1); if (this.glide >= 1) w.tan = Math.exp(lerp(Math.log(w.tan), Math.log(this.tan), damp(8, dt))); // zooming feels even in factors
    this.rest = Math.abs(this.spin.x) + Math.abs(this.spin.y) + this.flying.length() + Math.abs(this.nearBy) + this.turnBy.length() + this.carry.length() < 0.02 && this.glide >= 1 ? this.rest + dt : 0; if (this.rest > 0.25 && this.rest - dt <= 0.25) { if (this.strayed) this.notice(); this.strayed = false; this.meter(); }
    if (!this.metered) { this.meter(); this.lab.key.copy(this.key); } else this.lab.key.lerp(this.key, damp(5, dt));
    this.aim(); this.settle(dt);
    for (const f of this.faces.values()) f.watch(w.pos, dt);
  }
  /** For how long nothing has moved. */
  get still(): number { return this.rest; }

  /** Somebody else fills the picture: then it is about them. */
  private notice(): void {
    const own = this.visible() ? this.reach() : Infinity; let best = own / 1.9, who = -1;
    for (const r of this.s.racers) { if (r.cat.index === this.subject || !r.visual.root.visible) continue; this.pivotOf(r.cat.index, b); const l = b.distanceTo(this.now.pos); if (l > 16 || l > best) continue; b.project(this.camera); if (b.z < 1 && Math.abs(b.x) < 0.7 && Math.abs(b.y) < 0.75) { best = l; who = r.cat.index; } }
    if (who >= 0) this.about(who);
  }

  /** Hands everything on to the lens. */
  private aim(): void {
    const w = this.now, cam = this.camera; cam.position.copy(w.pos); orient(w, this.base, cam.quaternion); cam.fov = Math.atan(w.tan) * 2 / RAD; cam.near = clamp(this.reach() * 0.03, 0.06, 0.12); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const f = this.view.focus!; if (this.reach() < 34) f.copy(this.racer.pos); else f.set(0, 0, -14).applyMatrix4(cam.matrixWorld);
  }
  private settle(dt = 0): void {
    const L = this.lab, F = FOCUS.find((x) => x.id === this.focus)!, head = this.spot ?? this.racer.visual.headWorld; a.copy(head).applyMatrix4(this.camera.matrixWorldInverse); const z = Math.max(0.3, -a.z);
    this.far = dt ? this.far + (z - this.far) * damp(9, dt) : z; L.focus = this.far; L.sharp = this.spot ? 0.4 : 0.75; const f = filmById(this.on);
    L.blur = this.spread(F, this.now.tan, this.far); L.table = F.table ? clamp(a.y / z / this.now.tan, -0.7, 0.7) * 0.5 + 0.5 : -1; this.bulging = dt ? lerp(this.bulging, +this.fish, damp(9, dt)) : +this.fish; L.bulge = this.bulging > 0.004 ? this.now.tan * this.bulging : 0;
    if (f.alive) L.seed = 1 + Math.floor(this.t * f.alive) % 997;
  }

  /** The longer the lens and the closer the cat, the softer everything else. */
  private spread(F: Focus, tan: number, far: number): number { return F.blur * (F.table ? 1 : clamp(0.36 / tan, 0.75, 1.7) * clamp(5.5 / far, 0.3, 1.25)); }

  /** Where the face of the cat is in the picture, 0..1 from the top left, and how large. Null when it is not in it. */
  face01(): { x: number; y: number; r: number } | null {
    a.copy(this.racer.visual.headWorld).project(this.camera); if (a.z >= 1) return null; const r = (this.racer.visual.rig.headRadius * 1.75) / Math.max(0.2, this.racer.visual.headWorld.distanceTo(this.now.pos)) / this.now.tan / 2;
    const k = this.bend(a, false); return Math.abs(a.x) < 1 && Math.abs(a.y) < 1 ? { x: a.x / 2 + 0.5, y: 0.5 - a.y / 2, r: r * k } : null;
  }
  /** What a fisheye does to a point of the picture (-1..1), or takes back. Returns how much things grow there. */
  private bend(p: THREE.Vector3, back: boolean): number {
    const T = this.lab.bulge, A = this.camera.aspect, l = Math.hypot(p.x * A, p.y); if (T <= 0 || l < 1e-4) return T > 0 ? T * Math.hypot(A, 1) / Math.atan(Math.hypot(A, 1) * T) : 1;
    const C = Math.hypot(A, 1), k = back ? Math.tan((l * Math.atan(C * T)) / C) / T / l : (Math.atan(l * T) * C) / Math.atan(C * T) / l; p.x *= k; p.y *= k; return k;
  }
  get tilt(): number { return this.now.roll; }
  /** Length of the lens as photographers say it. */
  get millimetres(): number { return Math.round(12 / this.now.tan); }

  // ----------------------------------------------------------------------------------------------- the picture

  /** The picture without its frame, freshly drawn in any size. */
  shoot(w: number, h: number): HTMLCanvasElement { this.lab.taps = 150; try { return this.draw(this.view, w, h, null); } finally { this.lab.taps = 44; } }

  /** Draws through another film, and puts things back as they were. */
  private through<R>(id: string, blur: number, bulge: number, f: () => R): R {
    const { lab, gfx } = this, keep = [lab.film, gfx.style, lab.blur, lab.bulge] as const, film = filmById(id); lab.film = film; lab.blur = blur; lab.bulge = bulge; gfx.setStyle(onFilm(film, this.was));
    try { return f(); } finally { lab.film = keep[0]; gfx.setStyle(keep[1]); lab.blur = keep[2]; lab.bulge = keep[3]; }
  }
  /** A small picture of what something would do, for choosing it. False while its film is still in the post. */
  taste(t: Taste, onto: HTMLCanvasElement): boolean {
    const { lab, now: w, sample: cam } = this, film = t.film ?? this.film; if (!lab.has('ruler') || !this.ready(film) || (t.focus && !lab.has('blur'))) return false; const far = this.reach(), head = this.racer.visual.headWorld, own = { face: this.face, company: this.company }, had = [lab.focus, lab.table] as const;
    const l = LENSES.find((x) => x.id === (t.lens ?? this.lens)), F = FOCUS.find((x) => x.id === (t.focus ?? this.focus))!, fish = !!l?.fish, there = t.lens && l && t.lens !== this.lens ? this.stand(l, TRY) : w, { tan } = there;
    if (t.face) this.setFace(t.face); if (t.company) this.setCompany(t.company); orient(there, this.base, cam.quaternion); cam.position.copy(there.pos); cam.fov = Math.atan(tan) * 2 / RAD; let bulge = fish ? tan : 0;
    if (t.close && far < ORBIT) { cam.up.copy(this.up); cam.lookAt(a.copy(head).lerp(this.pivot, t.close * 0.34)); cam.fov = clamp(Math.atan(t.close / Math.max(0.8, head.distanceTo(w.pos))) * 2 / RAD, 2, 70); bulge = 0; } // small pictures want large faces
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); a.copy(head).applyMatrix4(cam.matrixWorldInverse); const z = Math.max(0.3, -a.z); lab.focus = z; lab.table = F.table ? clamp(a.y / z / tan, -0.7, 0.7) * 0.5 + 0.5 : -1;
    this.through(film, t.close ? 0 : this.spread(F, tan, z) * 2.2, bulge, () => this.draw({ camera: cam, x: 0, y: 0, w: 1, h: 1, focus: this.view.focus, fine: 2.4 }, onto.width, onto.height, onto));
    [lab.focus, lab.table] = had; if (t.face) this.setFace(own.face); if (t.company) this.setCompany(own.company); return true;
  }
  /** Looks how dark and how bright it is, for the films that care. */
  private meter(): void {
    if (!this.lab.has('ruler')) return; this.metered = true; const W = 72, H = 44, px = this.through('was', 0, 0, () => this.expose(this.view, W, H)), n = this.tones.fill(0); for (let i = 0; i < px.length; i += 4) n[Math.round(px[i] * 0.2126 + px[i + 1] * 0.7152 + px[i + 2] * 0.0722)]++;
    const at = (share: number): number => { let sum = 0, i = 0; while (i < 255 && (sum += n[i]) < share * W * H) i++; return i / 255; }, lo = at(0.03), hi = at(0.95), room = Math.max(0, 0.34 - (hi - lo)) / 2; // a wall in the fog stays a wall in the fog
    this.key.set(Math.max(0, Math.min(lo, 0.45) - room), Math.min(1, Math.max(hi, 0.22) + room));
  }
  private tones = new Uint32Array(256); private key = new THREE.Vector2(0.04, 0.96); private metered = false;
  private sample = new THREE.PerspectiveCamera(30, 1.5, 0.1, 3000);

  private expose(view: RenderView, w: number, h: number): Uint8ClampedArray<ArrayBuffer> {
    const { gfx } = this, out = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }), data = new Uint8ClampedArray(w * h * 4), had = gfx.frameLights.splice(0);
    gfx.frameLights.push(...this.lamps); gfx.shoot({ worn: this.view.worn, ...view, x: 0, y: 0, w: 1, h: 1 }, this.s.clock, out); gfx.frameLights.push(...had); gfx.gl.readRenderTargetPixels(out, 0, 0, w, h, data); out.dispose(); return data;
  }
  /** Onto a canvas that is there already, or, for the print, onto a new one. */
  private draw(view: RenderView, w: number, h: number, small: HTMLCanvasElement | null): HTMLCanvasElement {
    const data = this.expose(view, w, h), onto = small ?? document.createElement('canvas'); onto.width = w; onto.height = h;
    const line = new Uint8ClampedArray(w * 4); for (let y = 0; y < h >> 1; y++) { const i = y * w * 4, j = (h - 1 - y) * w * 4; line.set(data.subarray(i, i + w * 4)); data.copyWithin(i, j, j + w * 4); data.set(line, j); } // pictures start at the top, OpenGL at the bottom
    onto.getContext('2d', { alpha: !!small })!.putImageData(new ImageData(data, w, h), 0, 0); return onto;
  }
  /** The lights of this frame, which the renderer forgets as soon as it has drawn it. Call right before that. */
  remember(): void { this.lamps.length = 0; this.lamps.push(...this.gfx.frameLights); }
  private lamps: GfxRenderer['frameLights'] = [];

  /** Everything a caption could be about. */
  facts(): Facts {
    const { s, subject: i } = this, { race } = s, k = race.cats[i], St = k.stats, up = a.set(0, 1, 0).applyQuaternion(this.racer.quat).dot(this.up), stun = k.state === 'stun' ? k.stunKind : null; let crowd = 0, other = -1, near = 9;
    for (const r of s.racers) { if (!r.visual.root.visible) continue; b.copy(r.body).project(this.camera); if (b.z < 1 && Math.abs(b.x) < 1 && Math.abs(b.y) < 1 && r.body.distanceTo(this.now.pos) < 40) { crowd++; const l = r.body.distanceTo(this.racer.body); if (r.cat.index !== i && l < near) { near = l; other = r.cat.index; } } }
    const floor = race.world.ray(a.copy(k.pos).addScaledVector(this.up, 0.4), b.copy(this.up).negate(), 80, hit) ? hit.t - 0.4 : 80;
    return {
      cat: k.def.name, id: k.def.id, breed: k.def.breed, size: k.def.look.size, track: s.track.info.name, trackId: s.track.info.id, cup: s.track.info.cup, mode: s.o.cfg.mode, player: s.o.cfg.players.includes(i),
      state: k.state, stun, air: k.state === 'air' || k.state === 'launch' ? k.airT : 0, high: Math.max(0, floor), upside: up < 0.2 || (k.trick > 0.25 && k.trick < 0.75), trick: k.trick > 0, glide: k.gliding, drift: k.state === 'ground' && k.drift !== 0, boost: k.boostT > 0.1, zoomies: k.zoomT > 0, tuna: k.tunaT > 0, cone: k.coneT > 0, box: k.boxed, wet: this.racer.wet > 0.25,
      speed: k.speed, place: race.place[i], of: race.cats.length, lap: Math.max(1, race.laps[i] + 1), laps: s.o.cfg.laps, time: Math.max(0, race.time), waiting: race.time < 0, home: race.finished[i], knocked: St.knocked, hits: St.hits, vaults: St.vaults, tricks: St.tricks, splashes: St.splashes, falls: St.falls,
      crowd, other: other >= 0 ? race.cats[other].def.name : null, face: this.face,
    };
  }

  /** Puts the camera away and everything back. */
  dispose(): void {
    for (const f of this.faces.values()) f.dispose(); for (const o of this.hidden) o.visible = true; for (const [v, z] of this.flicker) { v.coat.uFx.value.z = z; v.seeThrough(z > 0.002); v.castShadow(z < 0.5); } G.uMarks.value = this.marks; this.gfx.lab = null; this.gfx.setStyle(this.was); this.lab.dispose();
  }
}

/** Whoever the television is looking at: close to the middle, and close. */
export function starring(s: Session): number {
  if (s.star >= 0) return s.star; const cam = s.views[0].camera; let best = Infinity, who = 0;
  for (const r of s.racers) { a.copy(r.body).project(cam); if (a.z >= 1) continue; const k = (0.15 + Math.hypot(a.x, a.y)) * r.body.distanceTo(cam.position); if (k < best) { best = k; who = r.cat.index; } } return who;
}

const TRY = pose(), HERE = framing(), SIDES = [34, -34, 52, -52, 18, -18, 80, -80, 118, -118, 150, -150, 180], EYE = [9, 18, 3, 32, 50, -8], LOW = [-6, 6, -20, 18, 40], STEPS = [1, 0.78, 1.3, 0.55, 1.8], SEEN = new THREE.Vector3();
const copy = (to: Pose, w: Pose): void => { to.pos.copy(w.pos); to.yaw = w.yaw; to.pitch = w.pitch; to.roll = w.roll; to.tan = w.tan; };
/** Which way the camera looks: `base` stands upright where the cat is, then left and right, up and down, tilt. */
function orient(w: Pose, base: THREE.Quaternion, out: THREE.Quaternion): THREE.Quaternion { return out.setFromEuler(E.set(w.pitch, w.yaw, w.roll, 'YXZ')).premultiply(base); }
const E = new THREE.Euler();
/** Pushes a point this far away from another. */
function off(p: THREE.Vector3, from: THREE.Vector3, least: number): void { b.copy(p).sub(from); const l = b.length(); if (l < least && l > 1e-4) p.addScaledVector(b, least / l - 1); }
/** The direction of the camera, seen from the cat. */
const from = (f: Framing, base: THREE.Quaternion, out: THREE.Vector3): THREE.Vector3 => out.set(Math.sin(f.side) * Math.cos(f.rise), Math.sin(f.rise), Math.cos(f.side) * Math.cos(f.rise)).applyQuaternion(base);
/** The direction of the cat, seen from the camera. */
const at = (f: Framing, tan: number): THREE.Vector3 => SEEN.set(f.x * tan, f.y * tan, -1).normalize();
function look(w: Pose, dir: THREE.Vector3, inv: THREE.Quaternion): void { dir.applyQuaternion(inv).normalize(); w.pitch = Math.asin(clamp(dir.y, -1, 1)); w.yaw = Math.atan2(-dir.x, -dir.z); }
