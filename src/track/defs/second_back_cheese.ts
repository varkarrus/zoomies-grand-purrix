// MIDNIGHT SNACK, part 5: the Big One. It stands before a hole in the pantry wall and sleeps; on the last lap somebody has breathed on it. Down the hall, out of the round door, home: whoever leads runs behind it,
// and behind that runs everybody who lives here. What it stood before is open from then on.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { since } from '../feats.ts';
import { BIG } from './second_back_plan.ts';
import { flat, inKitchen, KITCHEN, RAD } from './second_plan.ts';
import { CREAM, DARK, INK, onWall, wheel } from './second_parts.ts';
import type { Roads } from './second_road.ts';

/** How long it takes to make up its mind, and how fast it is after that (units a second at 150 cc). */
const WAKE = 0.7, SPEED = 37;
/** Where on the honey shelf a cat wakes it, along the shelf. */
const ALARM = 32;
/** Seconds into the last lap before anybody can wake it (at 100 cc). Whoever comes by sooner is still on the lap before, and it would be gone when the leader gets there. */
const LATE = 16;
/** How far off the middle it rolls, on the side away from its hole: whoever comes out of there runs beside it. */
const ASIDE = 4.2;
/** Who leaves a warm bed for it. */
export const AFTER_IT = ['student5', 'student3'] as const;
const loose = (t: number, c: MotionContext): number => since(t, c, 'loose');

export function bigOne(k: TrackKit, r: Roads): void {
  const on = (road: Roads['hall'], s: number, off: number): V3 => { const f = road.at(s); return [f.pos.x + f.right.x * off, f.pos.y, f.pos.z + f.right.z * off]; }, H = r.hall.length;
  const way: V3[] = [on(r.pantry, BIG.s, -BIG.off), on(r.pantry, 14, -8.6), on(r.pantry, 4, -3), ...[H - 8, H - 24, H - 40].map((s) => on(r.hall, s, 0)), ...[H - 56, 80, 64, 48, 32, 16, 3].map((s) => on(r.hall, s, ASIDE)), ...[8, 24, 40, 56, 74, 92].map((d) => on(r.lane, r.lane.length - 3 - d, ASIDE)), [64, 0, 123], [84, 0, 122], [100, 0, 118], [109, 0, 110], [114, 0, 101]];
  const F = G.curve(way.map((p) => ({ p })), { step: 0.5 }), end = F[F.length - 1].s, at = (u: number): G.Frame => F[Math.max(0, Math.min(F.length - 1, Math.round(u / 0.5)))];
  /** How far it has come: it rocks once, goes, and rolls to a stop on the lawn beyond the line. */
  const gone = (t: number, c: MotionContext): number => { const x = loose(t, c) - WAKE; if (x < 0) return 0; const v = SPEED * (c.pace ?? 1), u = x < 1 ? 0.5 * v * x * x : v * (x - 0.5); return u < end - 24 ? u : end - 24 * Math.exp(-(u - end + 24) / 24); };
  const { r: R, w } = BIG; // it goes when the first cat comes along the honey, so that one sees it leave; and for those who come down with the dishes, when they climb in at the hatch
  { const f = r.honey.at(ALARM), last = (_t: number, c: MotionContext): boolean => c.finalT * (c.pace ?? 1) > LATE; k.zone('trigger', [f.pos.x, f.pos.y + 6, f.pos.z], [24, 14, 4], { name: 'loose', rot: Math.atan2(f.tan.x, f.tan.z) / RAD, when: last }); k.zone('trigger', inKitchen([17.4, 6, 20]), [13, 14, 4], { name: 'loose', rot: KITCHEN.yaw, when: last }); }
  // it is tall and narrow: what one has to keep out of the way of is where it touches the floor. There is room on both sides
  k.mover('its weight', { solid: false, avoid: 3.4, hazard: { kind: 'spin', radius: 2.6, when: (t, c) => { const u = gone(t, c); return u > 6 && u < end - 6; } }, motion: (t, p, q, c) => { const f = at(gone(t, c) + 1.5); p.set(f.pos.x, f.pos.y + (loose(t, c) < 0 ? -80 : 2), f.pos.z); q.identity(); }, build: () => {} });
  k.mover('the Big One', { solid: false, motion: (t, p, q, c) => {
    const u = gone(t, c), f = at(u), x = loose(t, c), rock = x > 0 && x < WAKE ? Math.sin(x * 18) * 0.05 : Math.sin(t * 1.3) * 0.006, yaw = Math.atan2(f.tan.x, f.tan.z) / 2, roll = u / R / 2 + rock, [sy, cy, sr, cr] = [Math.sin(yaw), Math.cos(yaw), Math.sin(roll), Math.cos(roll)];
    p.set(f.pos.x, f.pos.y + R + 0.1, f.pos.z); q.set(cy * sr, sy * cr, -sy * sr, cy * cr);
  }, build: () => {
    wheel(k, [0, 0, 0], R, { rind: '#e8952a', w });
    // two ears and a face on each side: asleep
    k.deco(() => { for (const s of [-1, 1]) k.cone(1.5, 2.5, { ...flat('#d9822a', [s * 1.25, R * 0.93, -0.6]), sides: 4, rot: [0, 45, s * -12] }); for (const s of [-1, 1]) for (const e of [-1, 1]) { k.group({ at: [s * (w / 2 + 0.2), 1.1, e * 2.2], rot: s * 90 }, () => { k.torus(0.95, 0.17, { ...flat(INK, [0, 0, 0]), rot: [90, 0, 0], arc: 170, seg: 12, sides: 4 }); }); k.ball(0.42, { mat: 'gloss', tint: '#ff8a9a', at: [s * (w / 2 + 0.2), -0.9, 0], seg: 8 }); } });
  } });
  // as long as it stands there, nobody gets past it
  const m = onWall(r.pantry, BIG.s, 'L', BIG.off); k.mover('stopper', { motion: (t, p, q, c) => { const x = loose(t, c); p.set(m.at[0], m.at[1] - (x > WAKE + 0.4 ? 60 : 0), m.at[2]); q.set(0, Math.sin(m.rot * RAD / 2), 0, Math.cos(m.rot * RAD / 2)); }, build: () => k.blocker(13.4, 14.6, 3.6, { at: [0, 0.3, -0.4] }) });
  const s = onWall(r.pantry, BIG.s, 'L', 10.4, 17.6); k.sign({ at: s.at, rot: s.rot, size: [11, 3.2], text: 'THE BIG ONE\nplease do not breathe on it', font: 'hand', fg: INK, bg: '#ffe08a', border: INK });

  // and after it, in this order: the owner, and two who only wanted to know what the noise was
  ['bilbo', ...AFTER_IT].forEach((who, i) => {
    const back = 14 + i * 5, lane = [0, 5, -5][i], from = F.findIndex((f) => f.s >= 30);
    k.star(`after it ${i}`, who, { at: [0, -200, 0], scale: 1.9, lod: 1, act: (t, c) => (gone(t, c) > end - 6 ? 'point' : 'run'), mood: 'happy', watch: false, when: (t, c) => gone(t, c) > back + 34, motion: (t, p, q, c) => { const u = Math.max(F[from].s, gone(t, c) - back), f = at(u), yaw = Math.atan2(f.tan.x, f.tan.z) / 2; p.set(f.pos.x + f.right.x * lane, f.pos.y + 0.1, f.pos.z + f.right.z * lane); q.set(0, Math.sin(yaw), 0, Math.cos(yaw)); } });
  });
}

/** A candle on a bracket. */
export function sconce(k: TrackKit, { at, rot }: { at: V3; rot: number }): void { k.deco(() => k.group({ at, rot }, () => { k.box(0.5, 0.5, 1.8, flat(DARK, [0, 0, -0.6])); k.cyl(0.5, 1.6, flat(CREAM, [0, 0.4, 0], { sides: 8 })); k.ball(0.4, { mat: 'glow', tint: '#ffd76a', at: [0, 2.5, 0], scale: [0.8, 1.6, 0.8], seg: 7 }); })); }

/** Cheeses with ears. They were never quite sure about these people. */
export function listeners(k: TrackKit, r: Roads): void {
  k.prop('listener', () => k.deco(() => { k.cyl(1.9, 1.7, { ...flat('#ffc53a', [0, 0, 0]), sides: 18 }); k.cyl(1.93, 0.6, { ...flat('#d8412f', [0, 0.1, 0]), sides: 18, open: true }); for (const s of [-1, 1]) { k.cone(0.62, 1.2, { ...flat('#ffb52e', [s * 0.95, 1.6, 0.1]), sides: 4, rot: [0, 45, s * -10] }); k.ball(0.34, { ...flat(CREAM, [s * 0.62, 1.15, 1.72]), seg: 8, scale: [1, 1.2, 0.5] }); k.ball(0.17, flat(INK, [s * 0.62, 1.15, 1.88], { seg: 6 })); } k.ball(0.15, flat('#ff8a9a', [0, 0.8, 1.92], { seg: 6 })); for (const [x, z, q] of [[0.3, -0.5, 0.3], [-0.6, 0.2, 0.22], [0.7, 0.5, 0.18]]) k.cyl(q, 0.05, flat('#d9952a', [x, 1.68, z], { sides: 8 })); }), { shadow: false });
  for (const [s, side, z] of [[7, 'R', 1.5], [38, 'R', 1.3], [46, 'L', 1.4], [52, 'R', 1.2]] as const) { const p = onWall(r.pantry, s, side, 9.4); k.place('listener', { at: p.at, rot: p.rot, scale: z }); }
  for (const [s, side] of [[72, 'L'], [150, 'L'], [205, 'R']] as const) { const p = onWall(r.cellar, s, side, 9.2, s === 72 ? -24 - r.cellar.at(72).pos.y : 0); k.place('listener', { at: p.at, rot: p.rot, scale: 1.5 }); }
  const b = onWall(r.pantry, 45, 'R', 10.8, 14); k.sign({ at: b.at, rot: b.rot, size: [9.4, 3.4], text: 'SHHH.\nTHE CHEESE IS LISTENING', font: 'hand', fg: CREAM, bg: '#7a3f8f', border: CREAM });
  // two candles where the wall is open, for those who find it
  for (const s of [BIG.door[0] - 1.4, BIG.door[1] + 1.4]) { const p = onWall(r.pantry, s, 'L', 9.8, 12); sconce(k, p); k.light([p.at[0], p.at[1] + 2.6, p.at[2]], '#ffb85a', { intensity: 0.9, radius: 17, flicker: 'candle' }); }
}
