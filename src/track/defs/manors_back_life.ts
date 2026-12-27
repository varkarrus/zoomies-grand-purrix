// Good Mourning, part 6: the sun in the house, and everything small. Beams one runs through, boxes, kibble, breakfast, sounds, spectators, the cameras before the start.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { knock, knockRow } from '../props/knockables.ts';
import type { KnockName } from '../props/knockables.ts';
import { LIFT } from './manors_crypt.ts';
import { GOLDEN } from './manors_back_look.ts';
import { CARPET, DESCENT, TRELLIS } from './manors_back_plan.ts';
import { ghost } from './manors_folk.ts';
import { DOOR, easel } from './manors_hall.ts';
import { AMBER, CRIMSON, gloss, lamp } from './manors_look.ts';
import { frame } from './manors_things.ts';
import { BALCONY, BALL, CRYPT, DOWN, GREEN, HALL, LAMPS, LAND, LOFT, SCENE, STEPS, TABLE, TOWER, YARD, ZL, beside } from './manors_plan.ts';
import type { Step } from './manors_plan.ts';

const RAD = Math.PI / 180, dayOf = (c: MotionContext): number => (c.finalT >= 0 ? 3 : c.leaderLap);
/** One beam: where it lands and which way one runs there, how wide and long the patch is, the window it comes through (`from`, size `gap`), and from which lap on. */
interface Beam { at: V3; yaw: number; w?: number; l?: number; pitch?: number; from: V3; gap?: [number, number]; lap?: 2 | 3 }

function beam(k: TrackKit, b: Beam, i: number): void {
  const w = b.w ?? 5, l = b.l ?? 12, [gw, gh] = b.gap ?? [5, 10], build = (): void => {
    k.boostPad([b.at[0], b.at[1] + 0.1, b.at[2]], [b.pitch ?? 0, b.yaw, 0], { w, l, power: 1.2, ...GOLDEN });
    const d = [b.at[0] - b.from[0], b.at[2] - b.from[2]], L = Math.hypot(d[0], d[1]) || 1, e = [d[0] / L, d[1] / L], n = [e[1], -e[0]], y = b.yaw * RAD, v = [Math.sin(y), Math.cos(y)], half = (q: number[]): number => Math.abs(v[0] * q[0] + v[1] * q[1]) * l / 2 + Math.abs(v[1] * q[0] - v[0] * q[1]) * w / 2, hn = half(n), he = half(e), rise = Math.sin((b.pitch ?? 0) * RAD);
    const top = (s: number, h: number): V3 => [b.from[0] + n[0] * s * gw / 2, b.from[1] + h * gh / 2, b.from[2] + n[1] * s * gw / 2], low = (s: number, h: number): V3 => { const x = n[0] * s * hn + e[0] * h * he, z = n[1] * s * hn + e[1] * h * he; return [b.at[0] + x, b.at[1] + 0.16 - rise * (x * v[0] + z * v[1]), b.at[2] + z]; };
    const s = G.shape(); for (const [p, q] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) G.quad(s, low(p[0], p[1]), low(q[0], q[1]), top(q[0], q[1]), top(p[0], p[1]), [0, 1, 1, 0]); k.add(s, { mat: 'ray', solid: false });
  };
  if (!b.lap) build(); else k.mover(`beam${i}`, { motion: (_t, p, q, c) => { p.set(0, dayOf(c) >= b.lap! ? 0 : -400, 0); q.identity(); }, castShadow: false, build });
}
/** On the side of the road he keeps clear of, wherever he hunts; and some more simply because it is morning. */
const at = (P: readonly Step[], i: number, d = 0): { at: V3; yaw: number } => beside(P, d, 9999, i)[0], BACK = [...DOWN.pts].reverse(), HOMEWARD = [...YARD.pts].reverse();
const BEAMS: Beam[] = (() => {
  const glass = at(BACK, BACK.length - 6, 2), yard = (i: number, d: number, lap?: 2 | 3): Beam => { const q = at(HOMEWARD, i, d); return { ...q, l: 11, from: [q.at[0] + 46, 34, q.at[2] - 26], gap: [7, 7], lap }; };
  return [
    { at: [-50, CRYPT, -111.4], yaw: -90, from: [-44, CRYPT + 18.8, -122], gap: [4, 1] }, { at: [-68, CRYPT, -111.4], yaw: -90, from: [-62, CRYPT + 18.8, -122], gap: [4, 1] }, { at: [-86, CRYPT, -111.4], yaw: -90, from: [-80, CRYPT + 18.8, -122], gap: [4, 1], lap: 2 },
    { at: glass.at, yaw: glass.yaw, l: 11, from: [glass.at[0] + 26, glass.at[1] + 17, glass.at[2] - 8] },
    { at: [15.5, LOFT, ZL - 3.6], yaw: 90, l: 10, w: 4.6, from: [18, LOFT + 13, ZL - 9.2], lap: 2 }, { at: [50, LOFT, ZL + 3.4], yaw: 90, l: 9, w: 4.6, from: [50, LOFT + 13, ZL - 9.2] },
    { at: [110.3, TABLE + 0.02, 74], yaw: 0, l: 13, w: 4.6, from: [131, BALL + 21, 74], gap: [8, 17] },
    { at: [LIFT.x, CRYPT, -82], yaw: 0, l: 9, w: 6, from: [LIFT.x, GREEN + 8, -68], gap: [6, 4] }, { at: [LIFT.x + 0.4, GREEN, -56], yaw: 10, l: 9, w: 6, from: [-32, GREEN + 30, -66], gap: [6, 6] },
    { at: [-46, GREEN, -38.4], yaw: 78, l: 9, w: 5, from: [-34, GREEN + 30, -66], gap: [6, 6] },
    { at: [LIFT.x + 1.9, CRYPT, -98.4], yaw: -17, l: 9, w: 5.4, from: [LIFT.x, CRYPT + 7, -89], gap: [6, 3], lap: 3 }, // and daylight out of the lift, so that one sees from the road that it is open
    { at: [79, BALL, 174.6], yaw: -52, l: 12, w: 7, from: [38, BALL + 5, DOOR.z], gap: [8, 5], lap: 3 }, // through the door he holds
    yard(9, 3.4), yard(16, 3.4), yard(23, 3.2, 2),
  ];
})();

export function sunbeams(k: TrackKit): void {
  BEAMS.forEach((b, i) => beam(k, b, i)); k.deco(() => { for (const x of [-44, -62, -80]) k.cyl(2.4, 0.3, lamp('#fff0c0', [x, CRYPT + 18.8, -122], { sides: 16 })); });
  const down = (i: number, d: number): { p: V3; yaw: number; pitch: number } => { const q = at(DESCENT, i, d), a = DESCENT[i - 1].p, b = DESCENT[i + 1].p; return { p: q.at, yaw: q.yaw, pitch: Math.atan2(a[1] - b[1], Math.hypot(b[0] - a[0], b[2] - a[2])) / RAD }; };
  for (const [j, [i, d]] of ([[26, -2], [44, 1.5], [36, -1.5]] as const).entries()) { const q = down(i, d), a = Math.atan2(q.p[2] - TOWER[2], q.p[0] - TOWER[0]); beam(k, { at: [q.p[0], q.p[1] + 0.02, q.p[2]], yaw: q.yaw, pitch: q.pitch, l: 7, w: 4.4, from: [TOWER[0] + Math.cos(a - 0.5) * 28.6, q.p[1] + 17, TOWER[2] + Math.sin(a - 0.5) * 28.6], gap: [4, 7], ...(j === 1 ? {} : j === 0 ? { lap: 2 } : { lap: 3 }) }, 20 + j); }
  for (const [j, i] of [12, 24].entries()) { const q = at(CARPET, i), a = CARPET[i - 1].p, b = CARPET[i + 1].p, pitch = Math.atan2(a[1] - b[1], Math.hypot(b[0] - a[0], b[2] - a[2])) / RAD; beam(k, { at: [q.at[0], q.at[1] + 0.08, q.at[2]], yaw: q.yaw, pitch, l: 9, w: 5, from: [122.8, BALL + 20, 176 + j * 18], gap: [8, 18] }, 30 + j); }
}

export function goodies(k: TrackKit): void {
  const row = (P: readonly Step[], i: number, count = 5, gap = 2.6): void => { const q = at(P, i); k.items(q.at, q.yaw, { count, gap }); };
  row(BACK, 13, 5, 2.7); k.items([-81.5, GREEN, ZL], 90, { count: 5, gap: 2.5 }); k.items([76, STEPS, ZL], 90, { count: 4, gap: 2.6 }); k.items([107, BALL, 142.5], 0, { count: 5, gap: 2.3 }); k.items([0, HALL, 183], 180, { count: 5, gap: 2.7 }); row(SCENE.pts, 16, 3, 2.4); k.items([TRELLIS.x + 2.4, LOFT, TRELLIS.z], 90, { count: 2, gap: 2.6 });
  const trail = (P: readonly Step[], d: number, count: number, lift?: number): void => { k.kibble(beside(P, d).map((q) => q.at), count, lift); };
  trail(BACK.slice(8, 18), 2.6, 4); trail(BACK.slice(26, 44), -3.2, 5); trail(BACK.slice(48, 66), 2.8, 5); trail(DESCENT.slice(16, 40), 3.2, 6); trail(DESCENT.slice(44, 62), -2.4, 4); k.kibble([[107, TABLE, 66], [109, TABLE, 86], [107, TABLE, 116]], 5); trail(CARPET.slice(3), 0, 6); k.kibble([[13.6, LAND, 262], [13.4, LAND, 250], [13, 11, 233], [12, HALL, 220]], 5, 1.4); k.kibble([[-13.6, LAND, 262], [-13.4, LAND, 250], [-13, 11, 233], [-12, HALL, 220]], 4, 1.4); trail(HOMEWARD.slice(4, 24), 3.4, 6);
  trail([...SCENE.pts].reverse().slice(5, 24), 1.6, 5); for (const [x, y, z] of LAMPS) k.kibble([[x + 2, y, z - 2], [x - 2, y, z + 2]], 2, 3.4); k.kibble([[TRELLIS.x - 1.6, 31, TRELLIS.z], [TRELLIS.x - 1.6, 45, TRELLIS.z]], 4, 0);
}

export function crockery(k: TrackKit): void {
  const line = (P: readonly Step[], d: number, every: number, from: number, names: readonly KnockName[]): void => beside(P, d, every, from).forEach(({ at: p, yaw }, i) => knock(k, names[i % names.length], p, { rot: yaw + i * 40, scale: 1.25 }));
  for (const s of [-1, 1]) { line(YARD.pts, s * 6.9, 6, s > 0 ? 9 : 12, ['pot', 'lantern', 'plant']); line(DOWN.part('landing', 'roots'), s * 6.7, 4, s > 0 ? 6 : 8, ['pot', 'plant', 'jar']); line(DOWN.part('crypt', 'bend'), s * 7, 5, s > 0 ? 3 : 5, ['vase', 'candle', 'goblet', 'book']); line(DESCENT.slice(8, 66), 5.6, 9, s > 0 ? 3 : 7, ['book', 'bottle', 'clock']); knock(k, 'vase', [s * 7.4, HALL, 180], { scale: 1.6 }); knock(k, 'goblet', [BALCONY[0] + 11, LAND, BALCONY[2] + s * 4.8], { scale: 1.2 }); }
  for (const s of [-1, 1]) knockRow(k, s > 0 ? ['mug', 'bowl', 'jar', 'glass'] : ['glass', 'fruit', 'mug', 'bowl'], [107 + s * 6.4, TABLE, 112 - (s > 0 ? 4 : 0)], [107 + s * 6.4, TABLE, 62], 7, { scale: 1.2 });
}

/** The household at this hour: the guests of the long night asleep over their breakfast, four of the staff under the carpet, and one with a hoover, in case he does not make it. */
export function household(k: TrackKit): void {
  const HATS = ['night', undefined, 'top', 'night'] as const;
  k.mover('sleepers', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(0, 0.16 * Math.sin(t * 1.5), 0); q.identity(); }, build: () => { for (let i = 0; i < 10; i++) { const s = i % 2 ? -1 : 1, z = 66 + i * 5; ghost(k, [107 + s * 10.4, BALL + 1.6, z], { rot: [14, s * -90, 0], scale: 1.9, mood: 'asleep', arms: 'hug', hat: HATS[i % 4] }); } } });
  k.mover('bearers', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(0, 0.12 * Math.sin(t * 9), 0); q.identity(); }, build: () => { for (const [i, d] of [[13, 1], [16, -1], [19, 1], [22, -1]] as const) { const q = beside(CARPET, d * 5.4, 9999, i)[0]; ghost(k, [q.at[0], q.at[1] - 5.4, q.at[2]], { rot: q.yaw + 180, scale: 1.8, arms: 'up', mood: 'o', hat: i % 2 ? 'top' : 'maid' }); } } });
  frame(k, [SCENE.pts[0].p[0], LAND, 295.8], 9.4, 9.4, { rot: 180, t: 1.1 }); // the way out of the landscape
  const [cx, cy, cz] = beside(CARPET, 7.6, 9999, 3)[0].at; easel(k, [cx, cy - 0.06, cz], 'JUST WAXED.\nCARPET IS\nON ITS WAY.', 180, 5.4);
  hoover(k, [-21, HALL, 181], 40, 'JUST IN CASE.\nNO HURRY.'); hoover(k, [13.4, 0, -11], -120, 'JUST IN CASE.');
}
function hoover(k: TrackKit, at: V3, rot: number, text: string): void {
  k.group({ at, rot }, () => { ghost(k, [0, 0.2, 0], { scale: 2, hat: 'maid', arms: 'hug', mood: 'smile' }); k.deco(() => {
    k.ball(1.2, gloss(CRIMSON, [3.6, 1.35, -0.9], { seg: 14, scale: [1, 1, 1.9] })); for (const z of [-2, 0.2]) k.cyl(0.55, 2.5, gloss('#3a3048', [2.35, 0.55, z], { rot: [0, 0, -90], sides: 10 })); k.ball(0.3, lamp(AMBER, [3.6, 2.3, -0.4], { seg: 7 }));
    k.tube([[3.6, 1.4, 0.4], [3.4, 2.6, 2.2], [2, 3.4, 3], [0.6, 3, 3.3], [0.3, 1.4, 4], [0.3, 0.4, 4.8]], 0.26, gloss('#5a4a7a', undefined, { sides: 7, step: 0.5 })); k.box(3, 0.5, 1.1, gloss('#3a3048', [0.3, 0.05, 5.2], { round: 0.2 }));
  }); easel(k, [-4.2, 0, 0.6], text, 0, 5); });
}

export function noises(k: TrackKit): void {
  const hear = (name: string, p: V3, size: V3, when?: (t: number, c: MotionContext) => boolean): void => { k.zone('trigger', [p[0], p[1] + size[1] / 2, p[2]], size, { name: `sfx:${name}`, ...(when ? { when } : {}) }); }, early = (_t: number, c: MotionContext): boolean => c.finalT < 0, late = (_t: number, c: MotionContext): boolean => c.finalT >= 0;
  hear('organSting', [-36, CRYPT, -108], [5, 14, 30], early); hear('organSting', [107, TABLE, 62], [20, 12, 4], early); hear('organSting', [0, 0, 112], [30, 14, 4], early);
  hear('coffinLid', [-44, CRYPT, -100], [18, 14, 16], late); hear('coffinLid', [66, BALL, 186], [6, 5, 30], late); hear('creak', [-70, GREEN, -26], [5, 14, 16]); hear('toaster', [38, LOFT, ZL], [4, 12, 20]); hear('bell', [92, STEPS, -28], [5, 12, 16]); hear('bubbleIn', [-94, GREEN, ZL], [5, 20, 24]);
  hear('monsterYawn', [0, HALL, 224], [40, 14, 5]);
}

export function audience(k: TrackKit): void {
  const S: [V3, number, 'sit' | 'loaf' | 'sleep' | 'wave'][] = [[[12.2, 0.3, 30], -60, 'sit'], [[-12.4, 0.3, 56], 60, 'wave'], [[12.6, 0, 88], -40, 'sleep'], [[-20.4, HALL, 200], 40, 'sit'], [[20.6, HALL, 214], -30, 'loaf'], [[-24, LAND, 270], 150, 'sleep'], [[24, LAND, 270], -150, 'wave'], [[112, BALL, 225], 200, 'sit'], [[121, BALL, 173], -80, 'sleep'], [[96.5, BALL, 134], 150, 'loaf'], [[118, BALL, 134], -150, 'sit'], [[56, LOFT, ZL - 7], -40, 'wave'], [[-5, LOFT, ZL - 7.6], -70, 'sit'], [[-72.5, CRYPT + 2.12, -120], 30, 'sleep'], [[-38.5, CRYPT + 2.12, -120], 30, 'sleep'], [[-57, GREEN + 2.6, -34.6], 60, 'loaf'], [[-50, GREEN + 2.6, -16.2], 130, 'sit'], [[96, BALL, 52], 30, 'sleep'], [[119.6, BALL, 24.6], 20, 'sleep']];
  S.forEach(([p, yaw, pose], i) => k.spectator(p, yaw, { pose, coat: (i * 5) % 12 }));
}

export function cameras(k: TrackKit): void {
  k.flyover(
    { from: [-120, 34, -96], to: [-78, 58, -66], lookFrom: [-20, 30, -20], lookTo: [10, 40, 10], dur: 3.6 }, // the house against the morning
    { from: [-86, 27, -44], to: [-40, 52, -44], lookFrom: [-50, 26, -24], lookTo: [-8, 50, -26], dur: 3.4 }, // up the great vine
    { from: [58, 30, 158], to: [66, 27, 200], lookFrom: [104, 18, 178], lookTo: [80, 20, 214], dur: 3.4 }, // the carpet
    { from: [15, 15, 34], to: [0, 7, 14], lookFrom: [0, 4, -20], lookTo: [0, 1, -30], dur: 3.2 },
  );
}
