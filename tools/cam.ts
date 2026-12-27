// How calm is the player's camera? A bot runs every route of a track once, and the camera is watched frame by frame.
//   node tools/cam.ts <track> [--cc 150] [--skill 0.9]             jerks (the turning speed changes by more than 60 degrees/s between
//                                                                  two frames), cats hidden for 0.2 s, cameras in the cat's fur
//   node tools/cam.ts <track> --trace <route> <from s> <to s>      every frame of a stretch
import * as THREE from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import type { CC, RaceConfig, TrackData } from '../src/core/types.ts';
import { ChaseCam } from '../src/game/camera.ts';
import { RaceSim } from '../src/sim/race.ts';
import { makeHit } from '../src/sim/world.ts';
import { defFile } from '../src/track/infos.ts';

const args = process.argv.slice(2), id = args[0] ?? 'kitchen', opt = (n: string, d: number): number => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : d; };
const track = ((await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: { build(): TrackData } }).track.build(), DEG = 180 / Math.PI;
type Inside = { pull: number; thin: number; fwd: THREE.Vector3 }; type Look = (R: RaceSim, cam: ChaseCam, turn: number, moved: number) => void;

/** One lap with the camera behind the cat, at 60 frames a second and without its shake. */
function lap(force: number, look: Look, until = 80): void {
  const config: RaceConfig = { mode: 'timetrial', trackId: id, cc: opt('cc', 150) as CC, laps: 1, mirror: false, cats: [ROSTER[0].id], players: [], items: 'none', seed: 3 } as unknown as RaceConfig;
  const R = new RaceSim(track, config), bot = R.bots[0]!; (bot as unknown as { skill: number }).skill = opt('skill', 0.9); bot.force = force;
  const cam = new ChaseCam(), c = R.cats[0], q = new THREE.Quaternion(), p = new THREE.Vector3(); cam.shakeScale = 0;
  for (let i = 0; i < 60 * 80 && !R.finished[0] && R.time < until; i++) {
    let cut = false; for (let k = 0; k < 2; k++) { R.step([]); for (const e of R.events) if (e.t === 'portal') { cam.shift(e.from, e.to, e.turn); cut = true; } R.events.length = 0; } // through a portal the camera goes along, as in session.ts: no jerk, the same view somewhere else
    cam.update(1 / 60, c, c.pos, R.world, track.zones, 16 / 9); const C = cam.camera; if (i > 0 && !cut) look(R, cam, q.angleTo(C.quaternion) * DEG * 60, p.distanceTo(C.position)); q.copy(C.quaternion); p.copy(C.position);
  }
}

const t = args.indexOf('--trace');
if (t >= 0) {
  const from = Number(args[t + 2]), to = Number(args[t + 3]); let last = '';
  lap(Math.max(0, track.routes.findIndex((r) => r.id === args[t + 1])), (R, cam, turn, moved) => {
    const c = R.cats[0], I = cam as unknown as Inside; if (R.time >= from) console.log(`${R.time.toFixed(3)} ${c.state.padEnd(7)} turns ${turn.toFixed(0).padStart(5)}/s  moved ${moved.toFixed(2)}  ${cam.camera.position.distanceTo(c.pos).toFixed(2)} away  pull ${I.pull.toFixed(2)} thin ${I.thin.toFixed(2)}${c.state !== last ? '  <<' : ''}`); last = c.state;
  }, to);
} else {
  interface Row { s: number; where: string; v: number }
  const jerks: Row[] = [], hidden: Row[] = [], fur: Row[] = [], hit = makeHit(), rel = new THREE.Vector3(), d = new THREE.Vector3();
  track.routes.forEach((route, force) => {
    if (route.when === 'final') return; let was = 0, blind = 0, near = 0, calm = 0;
    lap(force, (R, cam, turn) => {
      const c = R.cats[0], tr = R.trackers[0], row = (v: number): Row => ({ s: Math.round(tr.s), where: `${tr.route ? track.routes[tr.route].id : 'main'} s ${Math.round(tr.s)} (${route.id} ${R.time.toFixed(1)} s, ${c.state})`, v });
      calm = c.state === 'respawn' || R.time < 0.2 ? 0 : calm + 1 / 60; if (calm < 0.8) { was = turn; return; }
      if (Math.abs(turn - was) > 60) jerks.push(row(Math.abs(turn - was))); was = turn;
      rel.copy(c.pos).addScaledVector(c.up, 0.9); d.copy(rel).sub(cam.camera.position); const l = d.length(); d.divideScalar(l);
      blind = R.world.ray(cam.camera.position, d, l - 0.9, hit) ? blind + 1 : 0; if (blind === 12) hidden.push(row(l)); near = l < 1.7 ? near + 1 : 0; if (near === 15) fur.push(row(l));
    });
  });
  const worst = (l: Row[]): string => { const out: Row[] = []; for (const x of [...l].sort((a, b) => b.v - a.v)) if (out.length < 6 && !out.some((y) => Math.abs(y.s - x.s) < 25)) out.push(x); return out.map((x) => `\n    ${x.where}: ${x.v.toFixed(1)}`).join(''); };
  console.log(`${id}: ${jerks.length} jerks${worst(jerks)}\n  hidden ${hidden.length} times${worst(hidden)}\n  too close ${fur.length} times${worst(fur)}`);
}
