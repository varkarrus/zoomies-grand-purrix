// What is different about a session WHILE THEY ARE OUT: somebody keeps the list (chores.ts), somebody has left a laser pointer on (reddot.ts), and
// after three minutes there is a key in the door. The session says when a step of the race has been taken and when a picture is drawn; the rest is here.
import type { Camera, Vector3 } from 'three';
import type { SaveStore } from '../core/save.ts';
import type { CatAnimInput, CatInput, RaceConfig, TrackData } from '../core/types.ts';
import type { FxSystem } from '../gfx/fx.ts';
import type { GfxRenderer } from '../gfx/renderer.ts';
import type { RaceSim } from '../sim/race.ts';
import { DT } from '../sim/tuning.ts';
import type { UI } from '../ui/ui.ts';
import { ChoreWatch, choresOf, HURRY_TIME } from './chores.ts';
import { DotView } from './dotview.ts';
import { Notes } from './notes.ts';
import { placesOf, type Place } from './places.ts';
import type { RacerView } from './racer.ts';
import { RedDot } from './reddot.ts';
import type { Sound } from './sound.ts';

export interface OutingParts {
  gfx: GfxRenderer; fx: FxSystem; audio: Sound; ui: UI; save: SaveStore; track: TrackData; cfg: RaceConfig; race: RaceSim; racer: RacerView;
  /** The player's. */
  camera: Camera;
  /** Something is off the list: the mini map has one mark less. */
  ticked(): void;
  /** The run is over, one way or the other. */
  over(): void;
}

/** The racer view chooses the pose anew for every picture. When the humans come in, somebody else has the last word. */
function pose(r: RacerView, what: CatAnimInput['pose'], hold: boolean): void {
  if (hold) Object.defineProperty(r.anim, 'pose', { get: () => what, set: () => undefined, configurable: true, enumerable: true }); else Object.defineProperty(r.anim, 'pose', { value: what, writable: true, configurable: true, enumerable: true });
}

export class Outing {
  readonly watch: ChoreWatch;
  private readonly p: OutingParts; private readonly me: number; private readonly dot0: boolean; private dot: RedDot | null = null; private readonly view: DotView | null; private readonly notes: Notes; private readonly places: Place[][];
  /** What has been announced already; the last twenty seconds; it is shown once more, behind the slip. */
  private told = 0; private hurried = false; private repeat = false; private overAt = Infinity;
  private t = 0; private cues: { at: number; f: () => void }[] = []; private sat = 0; private held: CatAnimInput['pose'];

  constructor(p: OutingParts) {
    this.p = p; this.me = p.cfg.players[0]; const id = p.cfg.trackId, W = (this.watch = new ChoreWatch(p.track, choresOf(id), p.save.chores(id), this.me));
    W.gone.forEach((g, i) => { if (g) p.save.tickChore(id, W.list[i].id); }); // not the fault of whoever wants to finish this slip
    this.places = W.list.map((c, i) => (W.done[i] ? [] : placesOf(p.track, p.race.world, c, W.trails[i]))); this.notes = new Notes(p.gfx, W, this.places);
    this.dot0 = W.wantsDot; this.view = this.dot0 ? new DotView(p.gfx, p.fx) : null; this.light();
  }
  private light(): void { this.dot = this.dot0 ? new RedDot(this.p.track, this.p.cfg.seed, this.me) : null; }

  /** Nobody steers any more. */
  get over(): boolean { return this.watch.over !== null; }

  /** Where on the mini map there is something to do. */
  marks(): Vector3[] { return this.places.flatMap((all, i) => (this.watch.done[i] ? [] : all.filter((x) => !x.door).map((x) => x.pos))); }

  /** After each step of the race, before its events are forgotten. */
  step(race: RaceSim): void {
    const { watch: W, p } = this, got = this.dot?.step(race, DT) ?? false; if (got) this.pounced();
    if (this.repeat) { if (race.time >= this.overAt) race.bots[this.me] = null; return; } // robots do not hear the door
    W.step(race, race.events, DT); if (got) W.caught();
    for (; this.told < W.fresh.length; this.told++) { p.save.tickChore(p.cfg.trackId, W.list[W.fresh[this.told]].id); this.tick(); }
    if (!this.hurried && race.time > 0 && W.left <= HURRY_TIME && !this.over) { this.hurried = true; p.audio.music.finalLap(); }
    if (this.over && this.overAt === Infinity) { this.overAt = race.time; race.bots[this.me] = null; if (W.over === 'all') this.flourish(); else this.door(); p.over(); }
  }

  /** The last word on what the player presses. */
  steer(i: CatInput, race: RaceSim): void {
    const c = race.cats[this.me], { save, ui } = this.p, halt = (): void => { i.throttle = 0; i.brake = c.spd > 1.2 ? 1 : 0; }; if (this.over) { halt(); i.steer = 0; i.jump = i.drift = i.item = i.zoomies = i.lookBack = false; return; }
    // With a cat that runs by itself, the brake is all there is for sitting down: held on the run it means "stop and stay". Pressed anew it means "backwards", as always.
    if (i.brake < 0.5) this.brake = 'off'; else if (this.brake === 'off') this.brake = c.spd > 3 ? 'sit' : 'back'; if (this.brake === 'sit' && (save.settings.autoAccelerate || ui.touch.active)) halt();
  }
  private brake: 'off' | 'sit' | 'back' = 'off';

  /** Before each picture. `alpha`: how far it is between the last two steps. */
  frame(dt: number, race: RaceSim, alpha: number): void {
    this.t += dt; while (this.cues.length && this.cues[0].at <= this.t) this.cues.shift()!.f(); if (this.dot) this.view?.update(dt, this.dot, alpha); if (this.repeat) this.notes.hide(); else this.notes.update(dt, race, this.p.camera.position);
    const c = race.cats[this.me], still = race.time >= this.overAt && c.state === 'ground' && c.speed < 1.6; this.sat = still ? this.sat + dt : 0;
    this.pose(this.sat <= 0 ? undefined : this.watch.over === 'all' ? 'win' : this.sat < 1.15 ? 'sit' : 'groom'); // a cat that washes has never done anything
  }
  private pose(what: CatAnimInput['pose']): void { if (what === this.held) return; this.held = what; pose(this.p.racer, what, what !== undefined); }

  // ---------------------------------------------------------------------------------------------- what happens

  private tick(): void {
    const { audio, fx, racer } = this.p; audio.sfx('pageTurn', { vol: 0.5, rate: 1.7 }); audio.sfx('uiSelect', { vol: 0.75 }); audio.voice(racer.cat.def.voice, 'chirp', { vol: 0.75 });
    fx.burst('purrfect', racer.body, { up: racer.cat.up, follow: racer.body }); racer.cheer(2.4); this.p.ticked();
  }
  private pounced(): void { const d = this.dot!; this.view?.caught(d); this.p.audio.sfx('reddotHit', { pos: d.pos, vol: this.repeat ? 0.5 : 0.9 }); }

  /** Everything is done, and they are not even back yet. */
  private flourish(): void {
    const { audio, fx, racer } = this.p, up = racer.cat.up; audio.music.stop(0.15);
    for (const [at, scale] of [[0, 1], [0.35, 1.3], [0.8, 1.6]] as const) this.cue(at, () => fx.burst('confetti', racer.body, { up, scale }));
    this.cue(0.5, () => audio.voice(racer.cat.def.voice, 'happy'));
  }

  /** Keys. The lock. The door. And a cat that has been washing all the time. */
  private door(): void {
    const { audio, racer } = this.p; audio.music.stop(0.12);
    this.cue(0.2, () => audio.sfx('houseKey', { vol: 0.8 })); this.cue(0.9, () => audio.sfx('doorLock', { vol: 0.7 })); this.cue(1.15, () => audio.sfx('creak'));
    for (const [at, rate] of [[2.15, 0.85], [2.65, 1.1], [2.95, 0.85], [3.45, 1.1]] as const) this.cue(at, () => audio.sfx('landHeavy', { vol: 0.65, rate })); // two pairs of large feet: ui.css has the same times
    this.cue(3.75, () => audio.voice(racer.cat.def.voice, 'mrrp', { vol: 0.9 }));
  }
  private cue(after: number, f: () => void): void { this.cues.push({ at: this.t + after, f }); this.cues.sort((x, y) => x.at - y.at); }

  // --------------------------------------------------------------------------------------- shown once more

  /** A new race with the same presses: the dot does the same as well. */
  rewind(): void { this.repeat = true; this.cues.length = 0; this.sat = 0; this.pose(undefined); this.light(); }

  /** The world stands still: for a menu, or for somebody with a camera. Notes are for whoever runs. */
  rest(): void { this.notes.hide(); }
  show(on: boolean): void { if (this.view) this.view.visible = on; if (!on) this.notes.hide(); }
  dispose(): void { this.cues.length = 0; this.pose(undefined); this.view?.dispose(); this.notes.dispose(); }
}
