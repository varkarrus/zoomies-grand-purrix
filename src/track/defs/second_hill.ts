// SECOND BREAKFAST, part 4: the hill, and what has been let into it. A loaf of turf with a door in front, a chimney on top, doors to the cellar at its western foot and a rockery in the garden.
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { FLUE, ground } from './second_plan.ts';

/** Where the turf is cut away: behind the front of the house, behind the cellar doors, over the way out. By the middle of a triangle, so each limit has to take or leave whole squares of the net, or the edge gets teeth. */
const cut = (x: number, z: number): boolean => (x > -17 && x < 13 && z > 73 && z < 81) || (x > -186 && x < -159 && z > 33 && z < 41) || (x > 2 && x < 74 && z > 147 && z < 174);

/** Round the chimney: whole squares of the net again. */
const STACK = { x0: 62, x1: 86, z0: -42, z1: -14 } as const;

/** `open`: the chimney goes down through the turf instead of standing on it, for those who come from above. */
export function land(k: TrackKit, open = false): void {
  const s = G.heightfield(-230, -170, 210, 234, 4, ground), keep: number[] = [], round = (x: number, z: number): boolean => open && x > STACK.x0 && x < STACK.x1 && z > STACK.z0 && z < STACK.z1;
  if (open) { const f = G.heightfield(STACK.x0, STACK.z0, STACK.x1, STACK.z1, 1, ground), far = (i: number): number => Math.hypot(f.p[i * 3] - FLUE.x, f.p[i * 3 + 2] - FLUE.z), ring: number[] = []; for (let i = 0; i < f.i.length; i += 3) if (Math.min(far(f.i[i]), far(f.i[i + 1]), far(f.i[i + 2])) > FLUE.r + 0.2) ring.push(f.i[i], f.i[i + 1], f.i[i + 2]); f.i = ring; k.add(f, { mat: 'turf' }); }
  for (let i = 0; i < s.i.length; i += 3) { const [a, b, c] = [s.i[i], s.i[i + 1], s.i[i + 2]], x = (s.p[a * 3] + s.p[b * 3] + s.p[c * 3]) / 3, z = (s.p[a * 3 + 2] + s.p[b * 3 + 2] + s.p[c * 3 + 2]) / 3; if (!cut(x, z) && !round(x, z)) keep.push(a, b, c); }
  s.i = keep; k.add(s, { mat: 'turf' }); k.box(72, 0.4, 2.6, { mat: 'turf', at: [38, -0.4, 147.3], world: true }); // the rest of the lawn, up to the edges of the way out
  k.box(1.4, 0.4, 29, { mat: 'turf', at: [2.6, -0.4, 160.6], world: true }); k.box(41, 0.3, 1.6, { mat: 'turf', at: [23.5, -0.36, 173.6], world: true });
  // where the turf ends behind the gable one would look into the hill from above
  const edge = (from: number, to: number, y0: number, y: (q: number) => number): [number, number][] => [[from, y0], [to, y0], ...Array.from({ length: 9 }, (_, i): [number, number] => { const q = to + ((from - to) * i) / 8; return [q, y(q) + 0.02]; })];
  k.extrude(edge(-18.4, 14, 24, (x) => ground(x, 74)), 0.4, { mat: 'turf', at: [0, 0, 73.7], only: 'visual' }); k.extrude(edge(-82, -73.6, 2, (z) => ground(-18, -z)), 0.4, { mat: 'turf', at: [-18.3, 0, 0], rot: 90, only: 'visual' });
}
