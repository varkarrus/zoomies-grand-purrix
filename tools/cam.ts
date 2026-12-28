// How calm is the player's camera? A bot runs every way of a track, and the camera is watched frame by frame.
//   node tools/cam.ts <track|all|a,b> [--cc 150] [--skill 0.9] [--more]
//       turns     the whole picture swings round (where it looks, or which way is up) faster than anybody can follow. At every speed, on every way; ! = mend it, - = look at it. --more lists smaller ones too
//       jerks     the turning speed changes by more than 60 degrees/s between two frames
//       hidden    the cat was out of sight for 0.2 s; too close = the camera was in its fur
//   node tools/cam.ts <track> --trace <route> <from s> <to s>      every frame of a stretch
// Exit code 1 if a turn has to be mended or the cat was hidden.
import * as THREE from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import type { CC, RaceConfig, TrackData } from '../src/core/types.ts';
import { ChaseCam } from '../src/game/camera.ts';
import { RaceSim } from '../src/sim/race.ts';
import { makeHit } from '../src/sim/world.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';

const args = process.argv.slice(2), opt = (n: string, d: number): number => { const i = args.indexOf(`--${n}`); return i >= 0 ? Number(args[i + 1]) : d; }, DEG = 180 / Math.PI;
const which = args[0] && !args[0].startsWith('--') ? args[0] : 'kitchen', ids = which === 'all' ? TRACK_IDS : which.split(',');
type Inside = { pull: number; thin: number; fwd: THREE.Vector3 };
/** `turn` in degrees a second, `moved` in units, both since the frame before; `cut` = through a portal just now, so neither counts. */
type Look = (R: RaceSim, cam: ChaseCam, turn: number, moved: number, cut: boolean) => void;

/** One lap with the camera behind the cat, at 60 frames a second and without its shake. */
function lap(track: TrackData, id: string, force: number, cc: number, look: Look, until = 80): void {
  const config: RaceConfig = { mode: 'timetrial', trackId: id, cc: cc as CC, laps: 1, mirror: false, cats: [ROSTER[0].id], players: [], items: 'none', seed: 3 } as unknown as RaceConfig;
  const R = new RaceSim(track, config), bot = R.bots[0]!; (bot as unknown as { skill: number }).skill = opt('skill', 0.9); bot.force = force; if (track.routes[force]?.when === 'final') R.finalLapNow(200); // ways that open for the last lap, long after everything has moved out of the way
  const cam = new ChaseCam(), c = R.cats[0], q = new THREE.Quaternion(), p = new THREE.Vector3(); cam.shakeScale = 0;
  for (let i = 0; i < 60 * 80 && !R.finished[0] && R.time < until; i++) {
    let cut = false; for (let k = 0; k < 2; k++) { R.step([]); for (const e of R.events) if (e.t === 'portal') { cam.shift(e.from, e.to, e.turn); cut = true; } R.events.length = 0; } // through a portal the camera goes along, as in session.ts: no jerk, the same view somewhere else
    cam.update(1 / 60, c, c.pos, R.world, track.zones, 16 / 9); const C = cam.camera; if (i > 0) look(R, cam, q.angleTo(C.quaternion) * DEG * 60, p.distanceTo(C.position), cut); q.copy(C.quaternion); p.copy(C.position);
  }
}
const build = async (id: string): Promise<TrackData> => ((await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: { build(): TrackData } }).track.build();

/**
 * How far the picture may turn within WHIP seconds, in degrees. `own` = the cat turns itself, and past a point nobody follows any more. `carried` = in the flight of a cannon or a spring: nobody steers there and nobody sees it coming, so half as much
 * is too much already (the good flights of 1.3.0 and later stay below 62, the kick out of the toaster had 68, the chimney and the little moon more). A flight on the main road longer than LONG.time that also turns by more than LONG.turn is a ride with nothing to do.
 */
const WHIP = 0.25, LIMIT = { carried: 64, own: 120 }, LOOK = { carried: 55, own: 80 }, LONG = { time: 3, turn: 150 };
type Kind = keyof typeof LIMIT;
interface Turn { kind: Kind; fast: number; second: number; way: string; s: number; pos: THREE.Vector3; cc: Set<number>; state: string }
interface Flight { time: number; turn: number; main: boolean; way: string; s: number; pos: THREE.Vector3; cc: Set<number> }

/** Watches one lap for places where the picture swings round. */
function turning(track: TrackData, cc: number, turns: Turn[], flights: Flight[]): Look {
  const Q: { q: THREE.Quaternion; pos: THREE.Vector3; way: number; s: number; state: string }[] = [], n = Math.round(WHIP * 60), much = (x: Turn): number => x.fast / LIMIT[x.kind], main = (way: number): boolean => way === 0 || !!track.routes[way].instead; let calm = 0, best: Turn | null = null, quiet = 0, fly: Flight | null = null;
  const keep = (): void => { if (best) { const b = best, twin = turns.find((t) => t.pos.distanceTo(b.pos) < 30); if (!twin) turns.push(b); else { twin.cc.add(cc); if (much(b) > much(twin)) Object.assign(twin, b, { cc: twin.cc }); } } best = null; };
  const land = (): void => { if (fly && fly.time > LONG.time && fly.turn > 120) { const f = fly, twin = flights.find((x) => x.pos.distanceTo(f.pos) < 30 && x.main === f.main); if (!twin) flights.push(f); else { twin.cc.add(cc); if (f.turn > twin.turn) Object.assign(twin, f, { cc: twin.cc }); } } fly = null; };
  return (R, cam, turn, _moved, cut) => {
    const c = R.cats[0], tr = R.trackers[0]; calm = c.state === 'respawn' || R.time < 0.2 ? 0 : calm + 1 / 60; if (cut || calm < 0.8) { Q.length = 0; if (calm < 0.8) return; }
    if (c.state !== 'launch') land(); else { fly ??= { time: 0, turn: 0, main: main(tr.route), way: track.routes[tr.route].id, s: tr.s, pos: c.pos.clone(), cc: new Set([cc]) }; fly.time += 1 / 60; if (!cut) fly.turn += turn / 60; }
    Q.push({ q: cam.camera.quaternion.clone(), pos: c.pos.clone(), way: tr.route, s: tr.s, state: c.state }); if (Q.length > 61) Q.shift();
    const now = Q[Q.length - 1], most = (back: number, by: number): number => { let m = 0; for (let k = by; k <= back && k < Q.length; k += by) m = Math.max(m, Q[Q.length - 1 - k].q.angleTo(now.q)); return m * DEG; };
    const fast = most(n, 3), mid = Q[Math.max(0, Q.length - 1 - (n >> 1))]; if (best) best.second = Math.max(best.second, most(60, 6));
    if (fast > 30 && fast > (best?.fast ?? 0)) { const flown = Q.slice(-n).filter((x) => x.state === 'launch' || x.state === 'ride').length; best = { kind: flown > n / 2 ? 'carried' : 'own', fast, second: most(60, 6), way: track.routes[mid.way].id, s: mid.s, pos: mid.pos, cc: new Set([cc]), state: mid.state }; }
    quiet = fast > 20 ? 0 : quiet + 1; if (quiet > 12) keep();
  };
}

const t = args.indexOf('--trace');
if (t >= 0) {
  const track = await build(ids[0]), from = Number(args[t + 2]), to = Number(args[t + 3]); let last = '';
  lap(track, ids[0], Math.max(0, track.routes.findIndex((r) => r.id === args[t + 1])), opt('cc', 150), (R, cam, turn, moved, cut) => {
    const c = R.cats[0], I = cam as unknown as Inside; if (R.time >= from && !cut) console.log(`${R.time.toFixed(3)} ${c.state.padEnd(7)} turns ${turn.toFixed(0).padStart(5)}/s  moved ${moved.toFixed(2)}  ${cam.camera.position.distanceTo(c.pos).toFixed(2)} away  pull ${I.pull.toFixed(2)} thin ${I.thin.toFixed(2)}${c.state !== last ? '  <<' : ''}`); last = c.state;
  }, to);
} else for (const id of ids) {
  interface Row { s: number; where: string; v: number }
  const track = await build(id), jerks: Row[] = [], hidden: Row[] = [], fur: Row[] = [], turns: Turn[] = [], flights: Flight[] = [], hit = makeHit(), rel = new THREE.Vector3(), d = new THREE.Vector3();
  track.routes.forEach((route, force) => {
    let was = 0, blind = 0, near = 0, calm = 0; const swings = turning(track, opt('cc', 150), turns, flights);
    lap(track, id, force, opt('cc', 150), (R, cam, turn, moved, cut) => {
      swings(R, cam, turn, moved, cut); if (cut) return;
      const c = R.cats[0], tr = R.trackers[0], row = (v: number): Row => ({ s: Math.round(tr.s), where: `${tr.route ? track.routes[tr.route].id : 'main'} s ${Math.round(tr.s)} (${route.id} ${R.time.toFixed(1)} s, ${c.state})`, v });
      calm = c.state === 'respawn' || R.time < 0.2 ? 0 : calm + 1 / 60; if (calm < 0.8) { was = turn; return; }
      if (Math.abs(turn - was) > 60) jerks.push(row(Math.abs(turn - was))); was = turn;
      rel.copy(c.pos).addScaledVector(c.up, 0.9); d.copy(rel).sub(cam.camera.position); const l = d.length(); d.divideScalar(l);
      blind = R.world.ray(cam.camera.position, d, l - 0.9, hit) ? blind + 1 : 0; if (blind === 12) hidden.push(row(l)); near = l < 1.7 ? near + 1 : 0; if (near === 15) fur.push(row(l));
    });
    for (const cc of [50, 100, 150, 200]) if (cc !== opt('cc', 150)) lap(track, id, force, cc, turning(track, cc, turns, flights));
  });
  const worst = (l: Row[]): string => { const out: Row[] = []; for (const x of [...l].sort((a, b) => b.v - a.v)) if (out.length < 6 && !out.some((y) => Math.abs(y.s - x.s) < 25)) out.push(x); return out.map((x) => `\n    ${x.where}: ${x.v.toFixed(1)}`).join(''); };
  const place = (x: Turn | Flight): string => `${x.way} s ${x.s.toFixed(0)}, [${x.pos.toArray().map((v) => v.toFixed(0)).join(', ')}], ${[...x.cc].sort((a, b) => a - b).join(', ')} cc`, more = args.includes('--more');
  const said = [...flights.map((x) => ({ bad: x.main && x.turn > LONG.turn, much: x.turn / LONG.turn, l: `a flight of ${x.time.toFixed(1)} s turns the picture by ${x.turn.toFixed(0)} degrees, and nobody steers: ${place(x)}` })),
    ...turns.filter((x) => x.fast > (more ? 35 : LOOK[x.kind])).map((x) => ({ bad: x.fast > LIMIT[x.kind], much: x.fast / LIMIT[x.kind], l: `the picture turns by ${x.fast.toFixed(0)} degrees in ${WHIP} s, ${x.second.toFixed(0)} in a second${x.kind === 'own' ? ` (${x.state})` : ', in a flight nobody steers'}: ${place(x)}` }))].sort((a, b) => Number(b.bad) - Number(a.bad) || b.much - a.much), bad = said.filter((x) => x.bad).length;
  console.log(`${id}: ${jerks.length} jerks${worst(jerks)}\n  hidden ${hidden.length} times${worst(hidden)}\n  too close ${fur.length} times${worst(fur)}\n  picture turns: ${bad} to mend, ${said.length - bad} to look at${said.map((x) => `\n    ${x.bad ? '!' : '-'} ${x.l}`).join('')}`);
  if (bad || hidden.length) process.exitCode = 1;
}
