// Somebody to chase in a time trial. One more cat runs alone, in a race of its own that is always a blink ahead of the player's clock, and is timed to
// arrive exactly when a medal is due. It is the very run the medal was measured by (tools/medals.ts), so it also knows the short cuts.
import * as THREE from 'three';
import type { RaceConfig, TrackData } from '../core/types.ts';
import { createToonMaterial } from '../gfx/toon.ts';
import { RaceSim } from '../sim/race.ts';
import { DT } from '../sim/tuning.ts';
import type { Trophy } from '../core/save.ts';
import { MEDALS as ORDER, METAL } from '../ui/icons.ts';
import { Ghost, GhostRecorder } from './ghost.ts';
import { MEDALS, RUNS, type Run } from './medals.ts';

/** The snapshots lie a twentieth of a second apart, and a ghost needs the next one too. */
const AHEAD = 0.12;

export class Pace {
  readonly medal: Trophy; readonly time: number; /** When it crosses the line, lap by lap. */ readonly laps: number[]; readonly ghost: Ghost;
  private race: RaceSim; private recorder: GhostRecorder; private clock = 0; private owed = 0; private rate: number; private coin: THREE.Group; private bits: { dispose(): void }[] = [];

  /** `which` = 0 gold, 1 silver, 2 bronze. Null when nobody has measured this track. */
  static of(track: TrackData, cfg: RaceConfig, which: number, scene: THREE.Object3D): Pace | null {
    const goal = MEDALS[cfg.trackId]?.[cfg.cc]?.[which], run = RUNS[cfg.trackId]?.[cfg.cc]?.[which]; return goal && run ? new Pace(track, cfg, which, goal, run, scene) : null;
  }
  private constructor(track: TrackData, cfg: RaceConfig, which: number, goal: number, [cat, seed, skill, ...laps]: Run, scene: THREE.Object3D) {
    this.medal = ORDER[which]; this.time = goal; const own = laps[laps.length - 1]; this.rate = own / goal; this.laps = laps.map((t) => t / this.rate);
    const R = this.race = new RaceSim(track, { mode: 'timetrial', trackId: cfg.trackId, cc: cfg.cc, laps: cfg.laps, mirror: cfg.mirror, cats: [cat], grid: [1], players: [], items: 'none', seed }); (R.bots[0] as unknown as { skill: number }).skill = skill;
    while (R.time < 0) R.step({}); R.events.length = 0; this.recorder = new GhostRecorder(R.cats[0]); this.recorder.sample(0);
    this.ghost = Ghost.live(this.recorder, cat, goal, scene); this.coin = this.hang(METAL[this.medal].main); this.ghost.visual.root.add(this.coin);
  }

  /** Runs on until just after race time `t`. */
  step(t: number): void {
    while (this.clock < t + AHEAD && !this.race.over) {
      this.clock += DT; this.owed += this.rate; while (this.owed >= 1 && !this.race.over) { this.owed--; this.race.step({}); this.race.events.length = 0; }
      this.recorder.sample(this.clock);
    }
  }
  get end(): number { return this.race.over ? this.ghost.end : Infinity; }

  /** The medal above its head turns, and gets out of the way when it is right in front of the player's eyes. */
  update(t: number, near: number): void { this.coin.rotation.y = t * 1.7; this.coin.position.y = 2.15 + 0.07 * Math.sin(t * 2.3); this.coin.visible = near > 3; }

  private hang(color: string): THREE.Group {
    const g = new THREE.Group(); g.position.z = 0.3; g.name = 'medal';
    const part = (geo: THREE.BufferGeometry, col: string, id: number, x = 0, y = 0, turn = 0): void => {
      const mat = createToonMaterial({ name: 'pace-medal', color: col, spec: 0.8, rim: 1.2, id, emissive: 0.25 }), m = new THREE.Mesh(geo, mat); m.position.set(x, y, 0); m.rotation.z = turn; g.add(m); this.bits.push(geo, mat);
    };
    part(new THREE.CylinderGeometry(0.34, 0.34, 0.1, 28).rotateX(Math.PI / 2), color, 0.31); part(new THREE.CylinderGeometry(0.2, 0.2, 0.13, 5).rotateX(Math.PI / 2), '#fff3d6', 0.36);
    part(new THREE.BoxGeometry(0.17, 0.44, 0.05), '#ff4565', 0.42, -0.11, 0.46, 0.32); part(new THREE.BoxGeometry(0.17, 0.44, 0.06), '#38b6ff', 0.47, 0.11, 0.46, -0.32); return g;
  }
  dispose(): void { this.coin.removeFromParent(); for (const b of this.bits) b.dispose(); this.ghost.dispose(); }
}
