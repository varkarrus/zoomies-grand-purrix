// A race you can see: steps the simulation, moves the cameras, feeds the HUD, and knows when it is over. With nobody playing it
// becomes a television broadcast, which is what runs behind the title screen and the results.
import * as THREE from 'three';
import type { InputHub } from '../core/input.ts';
import type { SaveStore } from '../core/save.ts';
import { COUNTER, type Hands, type Runner } from '../core/count.ts';
import type { CatInput, HudState, RaceConfig, RacerResult, SimEvent, TrackData } from '../core/types.ts';
import { emptyInput } from '../core/types.ts';
import { clamp, clamp01, damp, lerp, smooth } from '../core/math.ts';
import type { SfxName } from '../audio/sfx.ts';
import type { FxSystem } from '../gfx/fx.ts';
import type { GfxRenderer, RenderView, ViewFx } from '../gfx/renderer.ts';
import { G } from '../gfx/toon.ts';
import type { TrackView } from '../gfx/trackview.ts';
import { Dresser, type Worn } from '../gfx/looks.ts';
import { lapEnd, roadAt, stretch } from '../sim/route.ts';
import { alongZone, inZone, powerOf } from '../sim/zones.ts';
import { COUNTDOWN, RaceSim } from '../sim/race.ts';
import { DT } from '../sim/tuning.ts';
import { PLAYER_COLORS } from '../ui/catselect.ts';
import { METAL } from '../ui/icons.ts';
import { viewports, type HudView, type Player, type RaceView, type UI } from '../ui/ui.ts';
import { ChaseCam, Flyover, Television } from './camera.ts';
import { Bubbles } from './bubbles.ts';
import { Doubles } from './doubles.ts';
import { EntityView, LandingMarks, LedgeRing } from './entities.ts';
import { Ghost, GhostRecorder } from './ghost.ts';
import { Pace } from './pace.ts';
import { Outing } from './outing.ts';
import { BoxView } from './boxview.ts';
import { bought, sillyOn } from './pantry.ts';
import { Trace } from './trace.ts';
import { Sardines, tinHat } from './sardines.ts';
import { Tape } from './tape.ts';
import { Presenter, type Feel } from './presenter.ts';
import { showThrough } from './hidden.ts';
import { RacerView } from './racer.ts';
import { SingAlong, SUNG } from '../ui/singalong.ts';
import type { Sound } from './sound.ts';
import { TitleCard } from './titlecard.ts';

export interface Parts { gfx: GfxRenderer; fx: FxSystem; audio: Sound; ui: UI; input: InputHub; save: SaveStore }
export interface SessionOptions {
  track: TrackData; view: TrackView; cfg: RaceConfig;
  /** Who plays, in the order of cfg.players. Empty = a broadcast. */
  players: Player[];
  /** A recorded run to race against. */
  ghost?: string | null;
  /** And a cat that arrives when this medal is due: 0 = gold, 1 = silver, 2 = bronze. */
  chase?: number;
  /** What this race is part of; the opening shots mention it. */
  event?: string;
  /** Skip the opening shots (restarts, broadcasts). */
  quick?: boolean;
  /** Bots drive the players' cats too: for trying things out. */
  robots?: number;
  /** The last player has just crossed the line; `place` = that of the best of them. */
  onHome?(place: number): void;
  /** All players are home and have had a moment to enjoy it. */
  onDone?(results: RacerResult[]): void;
  /** School: the teacher, who hears about every lesson zone and everything the pupil does. */
  tutor?: { /** The world slows down to this while there is something to read. */ readonly pace: number; show(name: string): void; event(e: SimEvent, r: RacerView): void; update(dt: number, r: RacerView): void; dispose(): void };
  /** The time to beat, for time trials. */
  beat?: RaceView['beat'];
}

const a = new THREE.Vector3(), HIDDEN = new THREE.Vector3(0, -9000, 0);

interface Eye { cat: number; dress: Dresser; /** The stretch of road on this one's map. */ part?: [number, number]; /** Musical boxes: whom somebody in a box is watching. */ sees: number; cam: ChaseCam; ring: LedgeRing; hud: HudView | null; input: CatInput; view: RenderView; fx: ViewFx; flash: number; done: number; speed: number }

const NOTHING: ReadonlySet<string> = new Set();

export class Session implements Feel {
  race: RaceSim; readonly track: TrackData; readonly racers: RacerView[]; readonly o: SessionOptions; readonly views: RenderView[] = [];
  phase: 'flyover' | 'race' | 'after' = 'race';
  paused = false;
  /** How fast the world runs compared with the clock on the wall: slow motion, or a repeat in a hurry. */
  private rate = 1; private hush = false;
  /** Seconds the world of this session has been running, for shaders. Stands still while paused. */
  clock = 0;
  recorder: GhostRecorder | null = null;
  /** How fast the repeat behind the results runs: 1, or more for people in a hurry. */
  hurry = 1;
  /** In the repeat: the cat to stay with, or -1 for wherever something happens. */
  star = -1;
  /** The golden tins on the side routes. Only where somebody plays, and not at school. */
  sardines: Sardines | null = null;
  /** While You Were Out: the cat's list, the red dot, and the door. */
  outing: Outing | null = null;
  private boxes: BoxView | null = null; private doubles: Doubles | null = null; private bubbles: Bubbles | null = null; private pace: Pace | null = null;
  private silly: ReadonlySet<string>; private tape: Tape | null; private homeAt = 0; private tvFx: ViewFx = {};
  /** Cats and loose things of this race. */
  readonly root = new THREE.Group();
  private p: Parts; private view: TrackView; private eyes: Eye[] = []; private tv: Television | null = null; private tvView: RenderView; private fly: Flyover; private presenter: Presenter; private entities: EntityView; private marks: LandingMarks; private ghost: Ghost | null;
  private acc = 0; private slow = 1; private inputs: Record<number, CatInput> = {}; private afterT = 0; private reported = false; private knock: Uint8Array; private boxOn: Uint8Array; private kibbleOn: Uint8Array; private live: THREE.Vector3[]; private pairs: boolean;

  constructor(parts: Parts, o: SessionOptions) {
    this.p = parts; this.o = o; this.track = o.track; this.view = o.view; this.traces = COUNTER ? o.cfg.players.map(() => new Trace(o.track.routes)) : []; const { gfx, fx, audio } = parts, { cfg, track } = o, film = !cfg.players.length;
    this.race = new RaceSim(track, cfg); fx.clear(); gfx.scene.add(this.root); this.tvDress = new Dresser(track.style); gfx.mist?.clear(gfx.gl);
    const on = film ? NOTHING : sillyOn(parts.save.data.silly, parts.save.sardineCount()), me = this.race.cats[cfg.players[0]]?.def; this.silly = on;
    this.racers = this.race.cats.map((c) => new RacerView(c, { fx, audio, scene: this.root, lod: cfg.players.includes(c.index) || film ? 0 : 1, local: cfg.players.includes(c.index), mute: film, onTwos: track.style.onTwos, cel: track.style.cel, silly: { on, tin: () => tinHat(track.style), like: on.has('copies') && !cfg.players.includes(c.index) ? me : undefined } }));
    this.live = this.racers.map((r) => r.body); this.view.watch(this.live);
    this.presenter = new Presenter({ fx, audio, race: this.race, racers: this.racers, feel: this, mute: film });
    this.entities = new EntityView(gfx, fx, this.root); this.marks = new LandingMarks(gfx, this.racers.length); this.fly = new Flyover(track);
    this.pairs = o.players.filter((x) => x.device.kind === 'keyboard').length > 1;
    for (const cat of cfg.players) { const vf: ViewFx = {}, cam = new ChaseCam(); this.eyes.push({ cat, dress: new Dresser(track.style), sees: cat, cam, ring: new LedgeRing(gfx), hud: null, input: emptyInput(), fx: vf, flash: 0, done: 0, speed: 0, view: { camera: cam.camera, x: 0, y: 0, w: 1, h: 1, focus: this.racers[cat].pos, fx: vf } }); this.inputs[cat] = this.eyes[this.eyes.length - 1].input; showThrough(this.racers[cat].visual, cam.camera, this.eyes.length - 1); }
    if (o.robots !== undefined) for (const c of cfg.players) this.race.autopilot(c, o.robots); this.tape = film ? null : new Tape(cfg.players);
    if (cfg.mode === 'timetrial' && cfg.players.length) this.recorder = new GhostRecorder(this.race.cats[cfg.players[0]]);
    if (o.chase !== undefined && !film) this.pace = Pace.of(track, cfg, o.chase, this.root);
    this.ghost = Ghost.load(o.ghost ?? null, this.root); if (!film && cfg.mode !== 'school') this.sardines = new Sardines(track, parts.save.sardines(cfg.trackId), fx, this.root);
    if (!film && cfg.mode === 'chores') this.outing = new Outing({ gfx, fx, audio, ui: parts.ui, save: parts.save, track, cfg, race: this.race, racer: this.racers[cfg.players[0]], camera: this.eyes[0].cam.camera, ticked: () => this.map(), over: () => { this.slow = 0.22; this.homeAt = this.race.time; if (this.outing?.watch.over === 'all') o.onHome?.(1); } });
    if (track.mirrors) this.doubles = new Doubles(track.mirrors, this.racers, this.root); this.bubbles = Bubbles.for(track, this.racers.length, gfx, fx);
    if (cfg.boxes) this.boxes = new BoxView({ parent: this.root, fx, audio, mute: film });
    if (film || this.eyes.length === 3) this.tv = new Television(this.race, cfg.seed, cfg.players); // mostly about whoever is on the sofa
    const tvCam = this.tv?.camera ?? new THREE.PerspectiveCamera(); this.tvView = { camera: tvCam, x: 0, y: 0, w: 1, h: 1 };
    // a clean table: whatever the last race on this track knocked over is back on its shelf
    this.knock = new Uint8Array(track.knockables.length); this.boxOn = new Uint8Array(track.itemBoxes.length).fill(2); this.kibbleOn = new Uint8Array(track.kibbles.length).fill(2); this.race.knocks.forEach((k, i) => this.view.setKnockable(i, k.pos, k.quat));
    if (film) while (this.race.time < 4) this.race.step(NOBODY); // broadcasts join a race that is already on its way
    this.race.events.length = 0;
    if (!film && !o.quick && track.flyover.length) this.phase = 'flyover'; else if (!film) this.showHud();
    this.layout(); this.frame(0);
  }

  // ---------------------------------------------------------------------------------------------- the screen

  /** The canvas fills the window. Asking it for its own size would make the browser lay the page out again, several times a frame. */
  private aspect(v: { w: number; h: number }): number { return (innerWidth * v.w) / Math.max(1, innerHeight * v.h); }

  /** Divides the window. Call after a resize or a change of the split setting. */
  /** Gives racers their bright outlines, or takes them away, as the settings say. */
  private outline(): void { const on = this.p.save.settings.outlines && this.eyes.length > 0; G.uMarks.value = on ? 1 : 0; this.p.gfx.setMarks(PLAYER_COLORS.slice(0, this.eyes.length)); let next = 1; for (const e of this.eyes) this.racers[e.cat].mark(on ? next : 0), next++; for (const r of this.racers) if (!this.eyes.some((e) => e.cat === r.cat.index)) r.mark(on ? next++ : 0); }

  layout(): void {
    this.outline();
    this.views.length = 0; if (this.phase === 'flyover') { this.views.push(FULL(this.fly.camera, this.flyFx)); return; } if (!this.eyes.length || this.phase === 'after') { if (!this.tv) { this.tv = new Television(this.race, this.race.cfg.seed); this.tvView.camera = this.tv.camera; } Object.assign(this.tvView, { x: 0, y: 0, w: 1, h: 1 }); this.views.push(this.tvView); return; }
    const v = viewports(this.eyes.length, innerWidth / innerHeight, this.p.save.settings.split); this.eyes.forEach((e, i) => { Object.assign(e.view, v[i]); this.views.push(e.view); }); if (this.eyes.length === 3) { Object.assign(this.tvView, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }); this.views.push(this.tvView); }
  }
  private flyFx: ViewFx = {};

  /** In time trials the golden sardines still to be found are marked, and while the humans are out the places that are on the list. */
  private map(): void {
    const thin = (r: { samples: { pos: THREE.Vector3 }[] }): THREE.Vector3[] => r.samples.filter((_, i) => i % 3 === 0).map((s) => s.pos), R = this.track.routes; this.late = this.race.ctx.finalT >= 0;
    if (this.track.laps || R.some((r) => r.gates || r.instead)) { this.maps(); return; } // roads with holes, and roads that are not always there
    this.p.ui.setMinimap(thin(R[0]), this.track.info.colors, { others: R.slice(1).map(thin), marks: this.outing ? this.outing.marks() : this.o.cfg.mode === 'timetrial' ? this.sardines?.tins.filter((t) => !t.old).map((t) => t.place.pos) : undefined });
  }

  private late = false;
  /** Every player's own lap, as the road runs right now. Three players share one map (hud.ts): of the road most of them are on, or else of the one furthest ahead. */
  private maps(): void {
    const { track, race } = this, R = track.routes, step = R[0].spacing * 3; for (const e of this.eyes) e.part = stretch(track, race.trackers[e.cat].s);
    const out = this.eyes.filter((e) => !race.finished[e.cat]), on = (e: Eye): number => out.filter((x) => x.part![0] === e.part![0]).length, most = this.eyes.length === 3 && out.length ? out.reduce((a, b) => (on(b) - on(a) || race.place[a.cat] - race.place[b.cat]) > 0 ? b : a) : null;
    this.eyes.forEach((e, view) => {
      if (this.eyes.length === 3 && view) return;
      const [from, to] = (most ?? e).part!, pts: THREE.Vector3[] = [], breaks: number[] = [], own = to - from < R[0].length - 1;
      for (let s = from; s < to; s += step) { const p = roadAt(R, s, race.ctx).pos; if (pts.length && p.distanceToSquared(pts[pts.length - 1]) > (step * 4) ** 2) breaks.push(pts.length - 1); pts.push(p); }
      const others = R.slice(1).filter((r) => !r.instead && r.from >= from && r.from < to).map((r) => r.samples.filter((_, i) => i % 3 === 0).map((s) => s.pos)), marks = this.outing ? this.outing.marks() : this.o.cfg.mode === 'timetrial' ? this.sardines?.tins.filter((t) => !t.old).map((t) => t.place.pos) : undefined;
      this.p.ui.setMinimap(pts, track.info.colors, { others, marks, breaks, open: own || pts[0].distanceToSquared(pts[pts.length - 1]) > (step * 4) ** 2, view });
    });
  }

  private showHud(): void {
    const { ui, input } = this.p, { cfg, players } = this.o; input.racing = true; this.map();
    const huds = ui.hud(this.eyes.length, { cats: cfg.cats, players: cfg.players, devices: players.map((x) => x.device), mode: cfg.mode, boxes: !!cfg.boxes, beat: this.o.beat, pace: this.pace ?? undefined, slip: this.outing?.watch }); this.eyes.forEach((e, i) => { e.hud = huds[i]; }); if (this.eyes[0].part) this.map(); if (SUNG.has(this.track.info.music)) this.words = new SingAlong(ui, huds); this.o.tutor?.show('run'); // the first lesson is there while they wait for the start
  }

  /** The line that is being sung, where somebody sings. */
  private words: SingAlong | null = null;
  private card: TitleCard | null = null;
  private skipFlyover(): void { this.card?.leave(); this.p.audio.music.stop(0.5); this.phase = 'race'; this.showHud(); for (const e of this.eyes) e.cam.snap(); this.layout(); }

  // ------------------------------------------------------------------------------------------------- the frame

  update(dt: number): void {
    if (this.paused) { this.words?.update(true); this.outing?.rest(); this.p.fx.update(0, this.views.map((v) => v.camera)); return; }
    this.rate = 1;
    if (this.phase === 'after' && this.tape) this.repeat(dt);
    else if (this.phase === 'flyover') {
      if (!this.card) this.p.audio.music.play('flyover', { fade: 0.2 });
      this.card ??= new TitleCard(this.p.ui, this.outing ? { ...this.track.info, tagline: 'The humans are out. They said three minutes.' } : this.track.info, this.o.event); if (this.fly.left < 0.7) this.card.leave(); const on = this.fly.update(dt, this.aspect(FULL_RECT)); this.flyFx.fade = this.fly.dip; if (!on || (this.p.input.anyPress && this.fly.t > 0.5)) this.skipFlyover();
    } else {
      this.readInputs(); this.slow += (1 - this.slow) * damp(1.6, dt); this.rate = this.slow * this.dream() * (this.o.tutor?.pace ?? 1); this.acc = Math.min(0.1, this.acc + dt * this.rate);
      while (this.acc >= DT) { this.acc -= DT; this.tape?.write(this.inputs); this.race.step(this.inputs); if (this.race.time >= 0) this.recorder?.sample(this.race.time); const ev = this.race.events; for (let i = 0; i < ev.length; i++) this.happened(ev[i]); this.trace(); this.outing?.step(this.race); ev.length = 0; }
    }
    if (this.o.tutor && this.phase === 'race') { this.o.tutor.update(dt, this.racers[this.o.cfg.players[0]]); const hush = this.o.tutor.pace < 0.6; if (hush !== this.hush) { this.hush = hush; this.p.audio.music.muffle(hush ? 0.4 : 0); } }
    this.clock += dt * this.rate;
    this.frame(dt);
    this.wrapUp(dt);
  }

  /** Slow motion where a track asks for it, for people playing alone. */
  private dream(): number { if (this.eyes.length !== 1) return 1; const c = this.race.cats[this.eyes[0].cat]; for (const z of this.track.zones) if (z.kind === 'slowmo' && inZone(z, c.pos)) return powerOf(z, this.race.ctx, 0.5); return 1; }

  /** Does somebody who sits here steer this cat? Once it is home a robot takes over, and robots keep their paws off the music. */
  private played(cat: number): boolean { return this.o.cfg.players.includes(cat) && !this.race.finished[cat]; }

  /** For every fader of the music who came into it, the last one last. */
  private hands = new Map<string, number[]>();
  /** Zones that are faders of the music: how far somebody has come through one is how far it is pushed. If there are several people in it, the last one to come has it. */
  private faders(film: boolean): void {
    const { race, track } = this;
    for (const [name, hands] of this.hands) for (let i = hands.length - 1; i >= 0; i--) {
      const p = race.cats[hands[i]].pos, z = this.played(hands[i]) && track.zones.find((q) => q.name === name && inZone(q, p)); if (!z) continue;
      const x = alongZone(z, p), f = (race.ctx.fired ??= {}); f[`by people:${name}`] = race.time; f[`at:${name}`] = x; if (!film) this.p.audio.music.cue(name, x); break;
    }
  }
  /**
   * Somebody ran into something that the music listens to: 'music:drums:next', 'my-music:all:synth', 'fader:filter'. The song belongs to whoever sits here, all of them, and the last press counts.
   * What was done stays in ctx.fired, for tracks that show it (needle_desk.ts), in the repeat as well; a light must not flash more than twice a second, and so there is a time for that too.
   */
  private pressed(name: string, cat: number, film: boolean): void {
    if (!/^(my-|music:|fader:)/.test(name)) return; const f = (this.race.ctx.fired ??= {}), t = this.race.time;
    if (!this.played(cat)) { f[`by robots:${name}`] = t; return; }
    f[`by people:${name}`] = t; if (t - (f[`flash:${name}`] ?? -9) >= 0.5) f[`flash:${name}`] = t;
    if (name.startsWith('fader:')) this.hands.set(name, [...(this.hands.get(name) ?? []).filter((c) => c !== cat), cat]);
    else if (name.startsWith('my-sfx:')) this.presenter.sfx(name.slice(7) as SfxName, cat, 0.9);
    else if (!film) this.p.audio.music.cue(name);
  }
  /** A robot on one of the buttons of the music: one sees it bounce and hardly hears it. */
  private onButton(cat: number): boolean { const p = this.race.cats[cat].pos; return !this.o.cfg.players.includes(cat) && this.track.zones.some((z) => !!z.name?.startsWith('my-music:') && inZone(z, p)); }

  /** Has one of the players found a tin? */
  private hunt(dt: number): void {
    const S = this.sardines!, { race, p } = this, id = this.o.cfg.trackId; S.update(dt, race.ctx.finalT, this.views.map((v) => v.camera.position)); if (this.phase !== 'race' || race.time < 0) return;
    for (const e of this.eyes) {
      const c = race.cats[e.cat]; if (c.state === 'respawn') continue; const got = S.touch(e.cat, race.trackers[e.cat].route, c.pos, c.up, race.ctx.finalT); if (!got) continue; const r = this.racers[e.cat];
      p.fx.burst('confetti', got.pos, { up: c.up, count: got.fresh ? 1 : 0.3, follow: r.body }); p.fx.burst('purrfect', got.pos, { up: c.up, follow: r.body }); r.cheer(got.fresh ? 3 : 1); this.rumble(e.cat, 0.3, 0.12);
      if (!got.fresh) { p.audio.sfx('kibble', { vol: 0.7 }); continue; }
      const who = this.eyes.length > 1 ? `P${this.eyes.indexOf(e) + 1} found a golden sardine` : ''; p.save.foundSardine(id, got.id); p.audio.sfx('unlock'); if (this.o.cfg.mode === 'timetrial') this.map(); const n = p.save.sardines(id).length, gift = bought(p.save.sardineCount()); if (gift) setTimeout(() => p.ui.toast(`That bought you ${gift.name}. It is waiting in the scrapbook.`, 'star'), 2600); p.ui.toast(n >= S.total ? `Golden sardines: all ${S.total}. This place has no secrets left.` : n === 1 && p.save.sardineCount() === 1 ? `${who || 'A golden sardine'}! One waits on every side route.` : `${who || 'Golden sardine'}: ${n} of ${S.total} here.`, 'star');
    }
  }

  private readInputs(): void {
    const { input, save, ui } = this.p, S = save.settings;
    this.eyes.forEach((e, i) => {
      const d = this.o.players[i]?.device; if (!d) return;
      if (this.eyes.length === 1 && ui.touch.active) Object.assign(e.input, { throttle: ui.touch.throttle, brake: ui.touch.brake, steer: ui.touch.steer, jump: ui.touch.jump, drift: ui.touch.drift, item: ui.touch.item, zoomies: ui.touch.zoomies, lookBack: ui.touch.lookBack });
      else if (this.eyes.length === 1) input.readSolo(d, S, e.input); else input.read(d, S, this.pairs, e.input);
      if (S.steerAssist) this.assist(e); this.outing?.steer(e.input, this.race);
      if (this.race.time < -0.7 && (S.autoAccelerate || (this.eyes.length === 1 && ui.touch.active))) e.input.throttle = 0; // runs by itself: a small flying start instead of a false one
    });
  }
  /** Nudges the cat back when it is about to run off the road, and lets a drift out before it cuts the corner. Never while leaping or steering hard the right way. */
  private assist(e: Eye): void {
    const c = this.race.cats[e.cat], t = this.race.trackers[e.cat], s = t.sample; if (c.state !== 'ground' || t.lost > 0 || c.spd < 1 || c.h.dot(s.tan) < -0.5 /* backing out, or turned round: leave them to it */) return; const out = t.side / Math.max(2, s.halfWidth); a.crossVectors(s.tan, s.up); const away = c.h.dot(a);
    const ahead = out + away * 0.9; if (c.drift !== 0) { const k = clamp01((ahead * c.drift - 0.3) / 0.4); if (k > 0) e.input.steer = clamp(lerp(e.input.steer, -c.drift, k), -1, 1); return; }
    if (Math.abs(ahead) > 0.62) { const k = clamp01((Math.abs(ahead) - 0.62) / 0.4) * 0.85; e.input.steer = clamp(lerp(e.input.steer, -Math.sign(ahead), k), -1, 1); }
  }

  private frame(real: number): void {
    const dt = Math.min(0.1, real * this.rate); // the world's time: in slow motion paws, dust and cameras are slow as well
    const { race, view, p } = this, alpha = this.phase === 'flyover' ? 1 : clamp01(this.acc / DT), film = !this.eyes.length || this.phase === 'after';
    const t = this.phase === 'flyover' ? -COUNTDOWN - this.fly.left : race.time - (1 - alpha) * DT; view.update(t, dt, race.ctx);
    this.outing?.frame(real, race, alpha); for (const r of this.racers) r.place(alpha); for (const r of this.racers) r.update(dt, race, this.racers); this.boxes?.update(dt, race, this.racers); this.doubles?.update(dt, this.racers); this.bubbles?.update(dt, this.racers, this.presenter);
    for (let i = 0; i < race.boxes.length; i++) { const on = race.boxes[i].active ? 1 : 0; if (on !== this.boxOn[i]) { this.boxOn[i] = on; view.setBox(i, on === 1); } } if (!race.boxes.length) for (let i = 0; i < this.boxOn.length; i++) if (this.boxOn[i]) { this.boxOn[i] = 0; view.setBox(i, false); }
    for (let i = 0; i < race.kibbles.length; i++) { const on = race.kibbles[i].active ? 1 : 0; if (on !== this.kibbleOn[i]) { this.kibbleOn[i] = on; view.setKibble(i, on === 1); } }
    for (let i = 0; i < race.knocks.length; i++) { const k = race.knocks[i], s = k.state === 'rest' ? 0 : k.state === 'moving' ? 1 : 2; if (s === 1) view.setKnockable(i, k.pos, k.quat); else if (s !== this.knock[i]) { if (s === 2) { p.fx.burst('poof', k.pos, { scale: 0.7 }); view.setKnockable(i, HIDDEN, k.quat); } else view.setKnockable(i, k.pos, k.quat); } this.knock[i] = s; }
    this.entities.update(dt, race.entities);
    this.racers.forEach((r, i) => { const s = r.cat.state; this.marks.set(i, r.pos, r.cat.up, s === 'air' || s === 'launch' || (s === 'stun' && r.cat.stunKind === 'launch') || (s === 'respawn' && r.cat.stateT > 0.6), r.local, race.world, dt); }); this.marks.commit();
    if (this.ghost) { this.ghost.visual.root.visible = race.time > -0.5 && race.time < this.ghost.end; this.ghost.update(Math.max(0, t), dt); if (this.eyes[0]) this.ghost.fade(this.ghost.pos.distanceTo((film ? this.tv!.camera : this.eyes[0].cam.camera).position)); }

    if (this.pace) { const P = this.pace, G = P.ghost, near = G.pos.distanceTo((film ? this.tv!.camera : this.eyes[0].cam.camera).position); P.step(Math.max(0, t)); G.visual.root.visible = race.time < P.end; G.update(Math.max(0, t), dt); G.fade(near, 0.62); P.update(this.clock, near); }
    if (!film && this.eyes[0].part && this.phase === 'race' && (this.late !== race.ctx.finalT >= 0 || this.eyes.some((e) => { const s = race.trackers[e.cat].s; return s < e.part![0] || s >= e.part![1]; }))) this.map();
    if (this.sardines && !film) this.hunt(dt); if (!film) for (const e of this.eyes) this.look(e, dt, real);
    if (this.tv && (film || this.eyes.length === 3)) this.tv.update(Math.max(real, dt), this.live, this.aspect(this.tvView));
    if (race.time > 0) this.faders(film); this.dress(dt); p.fx.update(dt, this.views.map((v) => v.camera)); if (this.phase === 'after') p.audio.setListeners([ear(this.tv!.camera)]);
    if (!film) {
      p.audio.setListeners(this.phase === 'flyover' ? [ear(this.fly.camera)] : this.eyes.map((e) => ear(e.cam.camera))); this.presenter.update(real, this.o.cfg.players);
      if (this.phase !== 'flyover') { this.eyes.forEach((e) => e.hud?.update(this.corner(e.cat), real)); this.words?.update(); if (this.pace || this.ghost) this.eyes[0].hud?.phantoms([this.pace, this.ghost].map((g) => { const who = g instanceof Pace ? g.ghost : g; return who?.visual.root.visible ? { x: who.pos.x, z: who.pos.z, color: g instanceof Pace ? METAL[g.medal].main : '#cfc4ff' } : null; })); if (race.time > 0) p.audio.music.intensity(Math.max(...this.eyes.map((e) => Presenter.heat(race, e.cat)))); }
    }
  }

  /** What a corner shows: on a track with a run-up nobody is on a lap before the end of it. */
  private corner(cat: number): HudState { const h = this.race.hud(cat); if (this.race.trackers[cat].dist < (this.track.runUp ?? -Infinity)) h.lap = 0; return h; }

  /** Every view wears the look of its own lap, and whoever runs through the fog parts it. */
  private dress(dt: number): void {
    const { race, track, p } = this, m = p.gfx.mist;
    if (track.style.looks) {
      const laps = race.cfg.laps, first = race.order[0], ahead = race.trackers[first]?.dist ?? 0, lead = Math.min(laps, race.laps[first] + 1), all = clamp01(ahead / lapEnd(track, laps));
      const wear = (d: Dresser, cat: number): Worn => { const lap = Math.min(laps, race.laps[cat] + 1); return d.look({ t: race.time, lap, laps, lead, finalT: race.ctx.finalT, s: race.trackers[cat].dist - (lap > 1 ? lapEnd(track, lap - 1) : 0), race: all }, dt); };
      for (const v of this.views) { const e = this.eyes.find((y) => y.view === v), cat = e ? e.sees : this.phase === 'flyover' ? first : Math.max(0, this.tv?.star ?? first); if (!e && cat !== this.shown) { this.shown = cat; this.tvDress.cut(); } v.worn = e ? wear(e.dress, e.sees) : wear(this.tvDress, cat); }
    }
    if (m && dt > 0 && this.phase !== 'flyover') { race.cats.forEach((c, i) => { const w = (this.ways[i] ??= new THREE.Vector3()); if (c.state !== 'respawn' && c.pos.y > m.spec.low - 2 && c.pos.y < m.spec.floor + m.spec.vault) w.copy(this.racers[i].pos); else w.setScalar(1e5); }); m.step(p.gfx.gl, dt, this.ways); } // everybody keeps their number: a lane runs from where the same cat was before
  }
  private ways: THREE.Vector3[] = []; private tvDress: Dresser; private shown = -1;

  /** One player's camera and everything that happens to their eyes. */
  private look(e: Eye, dt: number, real: number): void {
    const c = this.race.cats[e.cat], r = this.racers[e.cat], cam = e.cam, S = this.p.save.settings, t = this.race.time, f = e.fx, home = this.race.finished[e.cat] || !!this.outing?.over; cam.shakeScale = S.shake;
    if (t < 0) { const k = smooth((t + COUNTDOWN) / 2.5); cam.spin = (1 - k) * 2.75; cam.near = lerp(0.52, 1, k); }
    else if (home) { e.done += real; cam.spin = smooth(e.done / 1.7) * 2.6 + Math.max(0, e.done - 1) * 0.16; cam.near = lerp(1, 0.8, smooth(e.done / 1.7)); }
    else { cam.spin = 0; cam.near = 1; }
    const M = this.race.musical; if (M && home && e.done > 3.4 && M.left > 1) { const run = this.eyes.filter((y) => !this.race.finished[y.cat]), who = run.length ? run[this.eyes.indexOf(e) % run.length].cat : this.race.order[0]; if (who !== e.sees) { e.sees = who; cam.snap(); } }
    if (e.sees !== e.cat) { const pal = this.eyes.some((y) => y.cat === e.sees); cam.spin = pal ? 2.7 : 0; cam.near = pal ? 0.85 : 1; } // friends from the front: their own view is right next to this one
    cam.update(home ? real : dt, this.race.cats[e.sees], this.racers[e.sees].pos, this.race.world, this.track.zones, this.aspect(e.view), e.input.lookBack && !home); e.ring.update(dt, cam.camera);
    const boost = clamp01(c.boostT / 0.35) * clamp01((c.boostMul - 1) / 0.36), s = clamp01((c.speed01 - 0.92) / 0.5); e.speed += (Math.min(1, s * 0.55 + boost * 0.5) - e.speed) * damp(6, dt);
    f.speed = t > 0 ? e.speed : 0; f.boost = boost * 0.8; f.zoomies = clamp01(c.zoomT / 0.5) * (S.flashes ? 1 : 0.4); f.cone = (f.cone ?? 0) + ((c.coneT > 0.3 ? 1 : 0) - (f.cone ?? 0)) * damp(5, dt); if (f.cone < 0.01) f.cone = 0; f.wet = Math.min(1, r.wet * 1.1);
    if (this.track.style.cel) { if (f.hit) f.hit = f.hit > 0.03 ? f.hit * Math.exp(-real * 6) : 0; const up = c.gliding && !home ? 1 : 0; f.held = Math.min(1, Math.max(0, (f.held ?? 0) + (up ? dt * 1.6 : -dt * 4))); }
    e.flash = Math.max(0, e.flash - real * 2.6); f.flash = S.flashes ? e.flash : 0;
    f.fade = c.state === 'respawn' ? (c.stateT < 0.6 ? smooth((c.stateT - 0.34) / 0.24) : 1 - smooth((c.stateT - 0.62) / 0.3)) : 0;
  }

  // ---------------------------------------------------------------------------------------------- what happens

  private happened(e: SimEvent): void {
    const { ui, audio } = this.p, film = !this.eyes.length || this.phase === 'after';
    if (e.t === 'out') audio.music.duck(0, 0.9); // that is how the game goes
    if (e.t === 'respawn') for (const y of this.eyes) if (y.cat === e.cat) y.cam.snap();
    if (e.t === 'portal') { for (const y of this.eyes) if (y.sees === e.cat) y.cam.shift(e.from, e.to, e.turn); this.tv?.shift(e.cat, e.from, e.to, e.turn); }
    if (e.t === 'land' && this.silly.has('party') && e.impact > 0.12) { const r = this.racers[e.cat]; this.p.fx.burst('confetti', r.pos, { up: r.cat.up, count: 0.5, scale: 0.8 }); }
    if (e.t === 'bounce' && this.onButton(e.cat)) { const c = this.race.cats[e.cat]; this.p.fx.burst('bounce', c.pos, { up: c.nrm, count: 0.5 }); this.presenter.sfx('bounce', e.cat, 0.15); } else this.presenter.handle(e);
    if (e.t === 'trigger') this.pressed(e.name, e.cat, film); if (film) return; this.tape?.note(e, this.race);
    if ((e.t === 'fall' || e.t === 'bonk' || e.t === 'hit') && !this.race.finished[e.cat]) { const x = this.traces[this.o.cfg.players.indexOf(e.cat)]; if (e.t === 'fall') x?.fall(this.race.trackers[e.cat], !!e.cut); else x?.heard(e); }
    if (e.t === 'countdown') { ui.countdown(e.n); audio.sfx('count'); } else if (e.t === 'go') { ui.countdown('go'); audio.sfx('go'); audio.music.play(this.track.info.music, { fade: 0.05 }); if (this.eyes.length) for (const j of ['jingle_win', 'jingle_lose']) void audio.music.prepare(j); }
    else if (e.t === 'final-lap' && this.o.cfg.players.includes(e.cat) && !this.lapsUp) { this.lapsUp = true; audio.music.finalLap(); }
    else if (e.t === 'finish' && this.o.cfg.players.includes(e.cat)) { if (this.eyes.length === 1) this.slow = 0.22; if (this.race.playersDone && !this.home) { this.home = true; this.homeAt = this.race.time; this.o.onHome?.(Math.min(...this.o.cfg.players.map((i) => this.race.place[i]))); } }
    else if (e.t === 'trigger' && e.name.startsWith('lesson:') && !this.race.finished[e.cat] && this.o.cfg.players.includes(e.cat)) this.o.tutor?.show(e.name.slice(7)); if (this.o.tutor && 'cat' in e && e.cat === this.o.cfg.players[0]) this.o.tutor.event(e, this.racers[e.cat]);
    for (const y of this.eyes) y.hud?.event(e, 'cat' in e && e.cat === y.cat);
  }
  private lapsUp = false; private home = false;
  private traces: Trace[]; counted = false;
  private trace(): void { const { race } = this; this.traces.forEach((x, i) => { const c = this.o.cfg.players[i]; if (!race.finished[c] && race.time > 0) x.step(race.trackers[c], DT, race.cats[c], race.inputs[c]); }); }
  /** What there is to tell about one of the players, for the counting (core/count.ts). */
  runner(i: number, hands: Hands): Runner { const { race } = this, cat = this.o.cfg.players[i], x = this.traces[i]; x.close(); return { cat, hands, place: race.place[cat], reached: race.trackers[cat].dist / lapEnd(this.track, this.o.cfg.laps), hits: x.hits, falls: x.falls, slumps: x.slumps, ways: x.ways }; }

  private wrapUp(dt: number): void {
    if (!this.eyes.length || this.reported || this.phase !== 'race' || !(this.outing ? this.outing.over : this.race.playersDone)) return; this.afterT += dt; const wait = this.outing ? 5 : this.eyes.length === 1 ? 3.6 : 3, least = this.outing ? 3 /* the clock runs out in the middle of a run: the paws are still on the keys, and the door is worth seeing */ : 1.4; if (this.afterT < wait && !(this.afterT > least && this.p.input.anyPress)) return;
    this.reported = true; this.p.input.racing = false; this.o.onDone?.(this.race.results());
  }

  /** The results are up: behind them the race is shown again, the way television saw it. */
  broadcast(): void { this.phase = 'after'; this.o.tutor?.dispose(); for (const e of this.eyes) { e.hud = null; e.ring.dispose(); } this.p.ui.hud(0); for (const r of this.racers) r.local = false; this.sardines?.dispose(); this.sardines = null; this.homeAt ||= this.race.time; /* somebody who never came home gets to see all of it too, not five seconds */ this.rewind(); }

  private rewind(): void {
    this.boxes?.rewind(this.racers); this.hands.clear();
    const { cfg, robots } = this.o, { fx, audio } = this.p, tape = this.tape!; this.race = new RaceSim(this.track, cfg); if (robots !== undefined) for (const c of cfg.players) this.race.autopilot(c, robots);
    this.racers.forEach((r, i) => r.rebind(this.race.cats[i])); this.presenter = new Presenter({ fx, audio, race: this.race, racers: this.racers, feel: this });
    this.tv = new Television(this.race, cfg.seed + Math.round(this.homeAt * 10), cfg.players, tape.best()); this.tv.only = this.star; this.tvView.camera = this.tv.camera; this.tvView.fx = this.tvFx;
    this.outing?.rewind(); tape.rewind(); while (this.race.time < -1.4) { tape.read(this.inputs); this.race.step(this.inputs); this.outing?.step(this.race); } this.race.events.length = 0; this.acc = 0;
    this.knock.fill(0); this.boxOn.fill(2); this.kibbleOn.fill(2); this.race.knocks.forEach((k, i) => this.view.setKnockable(i, k.pos, k.quat)); fx.clear(); this.p.gfx.mist?.clear(this.p.gfx.gl); this.shown = -1;
    for (const r of this.racers) r.place(1); this.layout(); this.tv.cut(this.star < 0 ? cfg.players[0] : undefined); this.tv.update(0, this.live, this.aspect(this.tvView));
  }
  /** Another cat to stay with; past the last one the cameras decide again. Returns its index or -1. */
  follow(step: number): number { const n = this.racers.length + 1; this.star = ((this.star + 1 + step + n) % n) - 1; if (this.tv) { this.tv.only = this.star; this.tv.cut(this.star < 0 ? this.o.cfg.players[0] : undefined); } return this.star; }

  /** One frame of the repeat. A while after the last player is home it starts again. */
  private repeat(dt: number): void {
    const end = this.homeAt + 5, t = this.race.time; this.rate = this.hurry * (this.hurry > 1 ? 1 : this.tv!.pace); this.acc = Math.min(0.1 * this.hurry, this.acc + dt * this.rate);
    while (this.acc >= DT) { this.acc -= DT; this.tape!.read(this.inputs); this.race.step(this.inputs); const ev = this.race.events; for (let i = 0; i < ev.length; i++) this.happened(ev[i]); this.outing?.step(this.race); ev.length = 0; }
    this.tvFx.fade = Math.max(smooth((t - end + 0.45) / 0.4), 1 - smooth((t + 1.4) / 0.35)); if (t > end) this.rewind();
  }

  shake(cat: number, power: number): void { for (const e of this.eyes) if (e.cat === cat) e.cam.kick(power); }
  impact(cat: number, power: number): void { if (this.track.style.cel) for (const e of this.eyes) if (e.cat === cat) e.fx.hit = Math.max(e.fx.hit ?? 0, power * (this.p.save.settings.flashes ? 1 : 0.4)); }
  flash(cat: number, color: string, power: number): void { for (const e of this.eyes) if (e.cat === cat) { e.flash = Math.max(e.flash, power); e.fx.flashColor = (e.fx.flashColor ?? new THREE.Color()).set(color); } }
  rumble(cat: number, power: number, seconds: number): void { const i = this.o.cfg.players.indexOf(cat), d = this.o.players[i]?.device; if (d && !this.race.finished[cat]) this.p.input.rumble(d, power * this.p.save.settings.shake, seconds); }
  ledge(cat: number, pos: THREE.Vector3, eta: number): void { for (const e of this.eyes) if (e.cat === cat) e.ring.show(pos, eta); }
  grabbed(cat: number, perfect: boolean): void { for (const e of this.eyes) if (e.cat === cat) e.ring.grab(perfect); }

  /** Runs the race forward without drawing it (tests, screenshots). */
  skip(seconds: number): void { if (this.phase === 'flyover') this.skipFlyover(); for (let n = Math.round(seconds / DT); n > 0; n--) { if (this.phase === 'after') this.tape?.read(this.inputs); else this.tape?.write(this.inputs); this.race.step(this.inputs); if (this.race.time >= 0) this.recorder?.sample(this.race.time); const ev = this.race.events; for (const e of ev) if (e.t === 'final-lap' || e.t === 'trigger') this.happened(e); else if (this.phase !== 'after') this.tape?.note(e, this.race); this.outing?.step(this.race); ev.length = 0; } for (const e of this.eyes) { e.cam.snap(); e.dress.cut(); } this.tvDress.cut(); this.p.fx.clear(); this.frame(1 / 60); }

  /** Hidden races stand still: the menus have another scene to show. */
  show(on: boolean): void { this.root.visible = this.view.root.visible = this.marks.visible = on; this.outing?.show(on); if (!on) { for (const r of this.racers) r.interrupt(); this.p.fx.clear(); } }

  dispose(): void {
    this.root.removeFromParent(); this.card?.dispose(); this.o.tutor?.dispose();
    this.p.input.racing = false; for (const r of this.racers) r.dispose(); for (const e of this.eyes) if (this.phase !== 'after') e.ring.dispose(); this.entities.dispose(); this.marks.dispose(); this.ghost?.dispose(); this.pace?.dispose(); this.sardines?.dispose(); this.outing?.dispose(); this.boxes?.dispose(); this.doubles?.dispose(); this.bubbles?.dispose(); this.p.fx.clear(); this.view.watch([]);
  }
}
const NOBODY: Record<number, CatInput> = {}, FULL_RECT = { w: 1, h: 1 };
const FULL = (camera: THREE.PerspectiveCamera, fx: ViewFx): RenderView => ({ camera, x: 0, y: 0, w: 1, h: 1, fx });
const ears: { pos: THREE.Vector3; right: THREE.Vector3 }[] = []; let earN = 0;
/** Where a camera listens from. The little pool is reused every few calls. */
function ear(c: THREE.Camera): { pos: THREE.Vector3; right: THREE.Vector3 } { const e = (ears[earN] ??= { pos: new THREE.Vector3(), right: new THREE.Vector3() }); earN = (earN + 1) % 4; e.pos.copy(c.position); e.right.set(1, 0, 0).applyQuaternion(c.quaternion); return e; }
