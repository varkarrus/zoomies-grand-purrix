// HOMEROOM STRETCH, part 10: class 2-B, late as every day. Whoever runs with toast in the mouth looks at the toast and at nothing else; the round mirrors show them before the corner does.
import type { MotionContext, StarData, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { gateShut } from './homeroom_hill.ts';
import { arc, BENDS, flat, GATE_X, INK, PINK, RED, SCHOOL, SKY, WHITE, Y } from './homeroom_plan.ts';
import { follow } from './homeroom_shops.ts';
import { cornerMirror } from './homeroom_town.ts';

/** How fast a pupil runs (a slow cat does 24), and how big one is. */
const PACE = 16, TALL = 2.6;
/** Out of the lane between the houses, round the corner with everybody else, into the bakery for more toast. Both ends are inside a house. */
export const BREAKFAST: V3[] = [[-52, 0, 24], [-36, 0, 21], [-15, 0, 21.4], [-4, 0.06, 15.4], [8, 0.06, 6.6], [24, 0.06, 3.4], [48, 0.06, 3.6], [64, 0.06, 1], [75, 0.06, -9], [79.4, 0.06, -24], [77.6, 0.06, -32], [71, 0, -36.6], [63, 0, -37]];
/** Out of the hedge, up the inside of the hill, through the gate and into the classroom behind the shoe lockers. */
const UPHILL: V3[] = [[-124, 7, -156], [-128, 7, -166], [-137, 8, -171.6], ...arc(BENDS.hill.at, 34, 204, 340, 9.6, 23.9, 7), [-126, 25.9, -97.4], [-108, 26, -95], [-92, 26, -96], [-78, 26, -102], [-66, 26, -103.6], [-56, 26, -105.6], [-52, 26, -112]];

/** A line of runners on one path, `ahead` of the clock by so many units. `gone` = who sets out after this moment does not appear any more. */
export function runners(k: TrackKit, name: string, path: V3[], who: StarData['who'][], ahead: number, gone?: (ctx: MotionContext) => number): (t: number, from: number, to: number) => number {
  const line = follow(path, false), L = line.length, at = (t: number, i: number): number => (((t * PACE + ahead + (i * L) / who.length) % L) + L) % L;
  who.forEach((w, i) => k.mover(`${name}${i}`, { solid: false, hazard: { kind: 'squash', radius: 1.7, offset: [0, 1.6, 0] }, avoid: 2.4, motion: (t, p, q, c) => { const s = at(t, i); line.at(s, p, q); if (gone && gone(c) - s / PACE > 0) p.y = -60; }, build: () => k.star(`${name}${i}`, w, { at: [0, 0, 0], scale: TALL, act: 'run', speed: PACE, watch: false }) }));
  return (t, from, to) => { let best = -1; for (let i = 0; i < who.length; i++) { const s = at(t, i); if (s >= from && s < to) best = Math.max(best, (s - from) / (to - from)); } return best; };
}

/** What one sees in a corner mirror: somebody small with something in the mouth, coming in from the side until there is hardly room for anything else. */
export function reflection(k: TrackKit, name: string, at: V3, rot: number, near: (t: number) => number): void {
  const a = (rot * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), put = (p: { set(x: number, y: number, z: number): unknown }, x: number, y: number, z: number) => p.set(at[0] + x * c + z * s, at[1] + y, at[2] - x * s + z * c);
  k.mover(`${name} in the mirror`, { solid: false, castShadow: false, motion: (t, p, q) => { const f = near(t); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); if (f < 0) put(p, 0, -60, 0); else put(p, -2.5 * (1 - f), 10.6 + 0.4 * Math.abs(Math.sin(t * 9)), -0.42 + f * 0.3); }, build: () => { // drawn, not modelled: it is a picture on glass
    k.box(1.5, 1.7, 0.1, flat('#3b4a80', [0, 0.7, 0])); k.box(1.9, 0.5, 0.1, flat(PINK, [0, 0.4, 0.05])); k.cyl(1.05, 0.12, flat('#8a7fb0', [0, 3.2, 0], { rot: [90, 0, 0], sides: 14 })); for (const q of [-1, 1]) { k.box(0.6, 0.6, 0.1, flat('#8a7fb0', [q * 0.72, 3.85, -0.02], { rot: [0, 0, 45] })); k.box(0.3, 0.5, 0.1, flat(WHITE, [q * 0.42, 3.3, 0.1])); k.box(0.16, 0.34, 0.1, flat(INK, [q * 0.36, 3.34, 0.14])); k.box(0.36, 0.8, 0.1, flat(WHITE, [q * 0.4, 0, 0])); } k.box(1.3, 1, 0.12, flat('#b8713a', [0, 2, 0.16])); k.box(1, 0.7, 0.12, flat('#ffd98a', [0, 2.15, 0.2])); } });
  k.mover(`${name} light`, { solid: false, castShadow: false, motion: (t, p, q) => { q.set(0, 0, 0, 1); const on = near(t) >= 0 && Math.sin(t * 16) > -0.2; put(p, 0, on ? 19.2 : -60, 0); }, build: () => k.ball(0.95, { mat: 'glow', tint: '#ff4a3a', seg: 10 }) });
}

function late(k: TrackKit): void {
  const y = Y.hill, near = runners(k, 'breakfast', BREAKFAST, ['student1', 'student2', 'student4'], 0), M: V3 = [-4.6, 0, 2.6]; cornerMirror(k, M, 4); reflection(k, 'breakfast', M, 4, (t) => near(t, 6, 58));
  // nobody sets out up the hill any more once it would be too late: the last of them slips through the gate with the leader
  const up = runners(k, 'uphill', UPHILL, ['student5', 'student1', 'student2'], 14, (c) => c.finalT * (c.pace ?? 1) - 5), N: V3 = [-119, 6.2, -189.6]; cornerMirror(k, N, 62); reflection(k, 'uphill', N, 62, (t) => up(t, 2, 34));
  // whoever comes out of the hedge at the top sees nothing of the yard until it is too late, so there is a mirror across from it
  const Q: V3 = [-95, y, -90.4]; cornerMirror(k, Q, 180); reflection(k, 'yard', Q, 180, (t) => up(t, 112, 158));
  // the class representative at the gate, with the list
  k.star('class representative', 'student3', { at: [GATE_X + 6, y, SCHOOL.lane1 + 8.2], rot: -120, scale: TALL, act: (_t, c) => (gateShut(c) > 0 ? 'point' : 'shout'), mood: 'angry' });
  k.star('running club', 'student4', { at: [0, 0, 0], path: [...arc([8, -66], 15, 0, 180, y + 0.1, y + 0.1, 6), ...arc([-60, -66], 15, 180, 360, y + 0.1, y + 0.1, 6)], closed: true, speed: 15, scale: TALL, act: 'run', lod: 1 });
}

/** The usual punishment: out in the corridor, a bucket in each hand, thinking about what one has done. */
export function buckets(k: TrackKit): void {
  const at: V3 = [-14, Y.upper, SCHOOL.lane2 + 6.6]; k.star('bucket duty', 'student2', { at, rot: 180, scale: TALL, act: 'stand', mood: 'sad' });
  for (const q of [-1, 1]) k.group({ at: [at[0] + q * 2.7, at[1], at[2] - 0.6] }, () => { k.cyl(0.8, 1.8, { mat: 'steel', tint: '#b9cbe0', r2: 1.05, sides: 12, open: true }); k.deco(() => { k.cyl(0.95, 0.06, { mat: 'gloss', tint: SKY, at: [0, 1.5, 0], sides: 12 }); k.torus(1, 0.08, { mat: 'steel', tint: '#7f8fb8', at: [0, 1.9, 0], rot: [90, 0, 0], arc: 180, sides: 5, seg: 10 }); }); });
  k.sign({ at: [at[0], at[1] + 8.6, SCHOOL.lane2 + 7.86], rot: 180, size: [7, 2], text: 'RAN IN THE CORRIDOR', fg: WHITE, bg: RED, border: WHITE });
}

export function folk(k: TrackKit): void {
  late(k); buckets(k); const r = Y.roof;
  k.star('by the window', 'student6', { at: [24, r, SCHOOL.z0 + 3], rot: 180, scale: TALL, act: 'stand', mood: 'sleepy', lod: 1 });
}
