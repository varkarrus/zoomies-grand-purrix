// Where does somebody end up who runs along the ceiling of a tube and out at its end? A tube is whatever is closed all round and holds paws on its walls: gravity of its own (F.pipe) or a sticky skin.
//   node tools/tubes.ts <track|all|a,b> [--more]
// Cats are set on the ceiling and high on the walls, 45 units before the end, run straight on until a moment after it, and then drive home as people do; others do the same on the floor. ! = most of those from above are thrown out on their
// backs and fetched, or home much later. Cure: a slick last stretch with a `footing` (src/track/defs/tube_ends.ts), or a ceiling that leads back down to the road (burrow_awning.ts). Exit code 1 if there is a !. --more: the tubes that are fine as well.
import { Vector3 } from 'three';
import { ROSTER } from '../src/cats/roster.ts';
import { RF, type CC, type RouteData, type TrackData } from '../src/core/types.ts';
import { inZone, type Cat } from '../src/sim/cat.ts';
import { RaceSim } from '../src/sim/race.ts';
import { DT } from '../src/sim/tuning.ts';
import { makeHit, type Hit, World } from '../src/sim/world.ts';
import { defFile, TRACK_IDS } from '../src/track/infos.ts';

/** Measured, and left as it is: which tube ends there, and why. */
const KNOWN: Record<string, { at: [number, number, number]; why: string }[]> = {
  aquarium: [{ at: [-47, -10, 236], why: 'the glass tunnel: with a footing everybody else got slower (docs/issues/aquarium.md)' }],
};
const RUN_UP = 45, GOAL = 130, RAD = Math.PI / 180, HIGH = [120, 150, 180, 210, 240], args = process.argv.slice(2), which = args.find((x) => !x.startsWith('--')) ?? 'all';
const hit = makeHit(), hit2 = makeHit(), o = new Vector3(), d = new Vector3();

/** Is this bit of road inside a tube one can run round in? Returns how high it is, or 0. */
function inside(T: TrackData, W: World, r: RouteData, i: number): number {
  const q = r.samples[i]; if (q.flags & (RF.AIR | RF.CLIMB | RF.RAIL | RF.WALL_L | RF.WALL_R) || q.up.y < -0.3) return 0;
  const holds = (h: Hit): boolean => h.surf.type === 'sticky' || T.zones.some((z) => z.kind === 'gravity' && z.axis && z.out !== false && inZone(z, h.p));
  if (!W.ray(o.copy(q.pos).addScaledVector(q.up, 1.2), q.up, 30, hit) || !holds(hit)) return 0; const high = hit.t + 1.2; if (high < 4) return 0;
  const side = new Vector3().crossVectors(q.tan, q.up).normalize(); o.copy(q.pos).addScaledVector(q.up, high / 2); let walls = 0;
  for (const s of [-1, 1]) if (W.ray(o, d.copy(side).multiplyScalar(s), 22, hit2) && holds(hit2)) walls++; return walls === 2 ? high : 0;
}
interface Out { home: number; fetched: boolean; flung: boolean }
/** One cat, set on the skin of the tube `deg` round from the floor, running along it. Flung = in the air with its back to the road, whichever way up that road is: some lead on round a planet. */
function ride(T: TrackData, id: string, r: RouteData, k: number, from: number, end: number, high: number, deg: number, boosted: boolean, cc: CC, seed: number): Out | null {
  const R = new RaceSim(T, { mode: 'timetrial', trackId: id, cc, laps: 9, mirror: false, cats: [ROSTER[seed % ROSTER.length].id], players: [0], items: 'none', seed }); while (R.time < 0.02) R.step({});
  const q = r.samples[from], c = R.cats[0], tr = R.trackers[0], side = new Vector3().crossVectors(q.tan, q.up).normalize(), wall = new Vector3().addScaledVector(q.up, -Math.cos(deg * RAD)).addScaledVector(side, Math.sin(deg * RAD));
  if (!R.world.ray(o.copy(q.pos).addScaledVector(q.up, high / 2), wall, 40, hit)) return null;
  c.pos.copy(hit.p).addScaledVector(wall, -0.05); c.up.copy(hit.n); c.gravUp.copy(c.up); c.nrm.copy(c.up); c.h.copy(q.tan).addScaledVector(c.up, -q.tan.dot(c.up)).normalize(); c.spd = c.par.top; c.vel.copy(c.h).multiplyScalar(c.spd); c.surf = hit.surf; c.clings = hit.surf.type === 'sticky'; c.bent = true; c.state = 'ground' as Cat['state']; tr.reset(c.pos);
  if (tr.route !== k && k > 0) tr.want = k; if (boosted) c.boost('pad', 1.42, 1.9, 2, R);
  const bot = R.autopilot(0, 0.6), e = r.samples[end], start = tr.s, t0 = R.time; bot.sloppy = 1; bot.force = k; R.bots[0] = null; let left = -1, out: Out = { home: Infinity, fetched: false, flung: false };
  while (R.time - t0 < 14) {
    const t = R.time - t0; if (left < 0 && d.copy(c.pos).sub(e.pos).dot(e.tan) > 0) left = t; const drive = bot.step(DT, R), own = left >= 0 && t > left + 0.25; R.events.length = 0;
    R.step({ 0: { ...drive, jump: own && drive.jump, steer: own ? drive.steer : 0, throttle: 1, brake: 0, drift: false, item: false, zoomies: false } }); if (left >= 0 && t < left + 0.6 && c.state === 'air' && c.up.dot(T.routes[tr.route].samples[tr.i].up) < -0.2) out.flung = true;
    if (R.events.some((x) => x.t === 'fall')) out.fetched = true; const far = tr.s - start; if ((far < -T.routes[0].length / 2 ? far + T.routes[0].length : far) > GOAL) { out.home = t; break; }
  }
  return out;
}

const ids = which === 'all' ? TRACK_IDS : which.split(',');
for (const id of ids) {
  const T = ((await import(`../src/track/defs/${defFile(id)}.ts`)) as { track: { build(): TrackData } }).track.build(), lines: { bad: boolean; why?: string; worth: number; l: string }[] = [], ends: Vector3[] = []; let tubes = 0;
  for (const [k, r] of T.routes.entries()) {
    const W = new World(T); for (let i = 0; i < 2; i++) W.step(20, DT, r.when === 'final' ? { leaderLap: 3, finalT: 60 } : { leaderLap: 1, finalT: -1 });
    const tall = r.samples.map((_, i) => inside(T, W, r, i)), gap = Math.ceil(7 / r.spacing);
    for (let i = 0, from = -1, last = -1; i <= tall.length; i++) {
      if (tall[i]) { if (from < 0) from = i; last = i; continue; } if (from < 0 || (i < tall.length && i - last < gap)) continue;
      const a = from, b = last; from = -1; if ((b - a) * r.spacing < 24 || ends.some((p) => p.distanceTo(r.samples[b].pos) < 12)) continue; ends.push(r.samples[b].pos); tubes++;
      const at = Math.max(a + 1, b - Math.round(RUN_UP / r.spacing)), runs = (degs: number[], cc: CC): Out[] => degs.flatMap((deg, j) => [false, true].flatMap((boosted) => ride(T, id, r, k, at, b, tall[at] || tall[a], deg, boosted, cc, 3 + j) ?? []));
      let all = 0, flung = 0, fetched = 0, late = 0; for (const cc of [100, 150, 200] as const) {
        const floor = runs([0, 20, -20, 0], cc).filter((x) => !x.fetched && x.home < 14).map((x) => x.home).sort((x, y) => x - y), usual = floor[floor.length >> 1] ?? NaN;
        for (const x of runs(HIGH, cc)) { all++; if (x.flung) flung++; if (x.fetched) fetched++; if (x.fetched || x.home > usual + 2) late++; }
      }
      if (!all) continue; const p = r.samples[b], thrown = flung / all, lost = late / all, why = KNOWN[id]?.find((x) => p.pos.distanceTo(new Vector3(...x.at)) < 15)?.why;
      lines.push({ bad: thrown > 0.25 && thrown + lost > 0.8 && !why, why, worth: thrown + lost, l: `out of the tube that ends at ${r.id} s ${(k ? p.s : p.s % r.length).toFixed(0)}, [${p.pos.toArray().map((x) => x.toFixed(0)).join(', ')}]: of ${all} who ran along its ceiling ${flung} fly on upside down, ${fetched} are fetched, ${late} are home more than 2 s after those on its floor` });
    }
  }
  const shown = lines.filter((x) => x.bad || x.worth > 0.4 || args.includes('--more')).sort((x, y) => y.worth - x.worth), bad = shown.filter((x) => x.bad).length;
  console.log(`${id} ${bad} to mend, ${shown.length - bad} to look at (${tubes} tubes)${shown.map((x) => `\n    ${x.bad ? '!' : '-'} ${x.l}${x.why ? ` (known: ${x.why})` : ''}`).join('')}`); if (bad) process.exitCode = 1;
}
