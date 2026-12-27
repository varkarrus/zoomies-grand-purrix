// ANT MISBEHAVIN': the bottom of everything. The geyser's water has to come from somewhere, and where it comes from the moles have put towels.
import { Quaternion, Vector3 } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { EYE, LIFT, SPRING } from './burrow_back_plan.ts';
import { mole } from './burrow_folk.ts';
import { HOT, flat, gloss } from './burrow_look.ts';
import { notice } from './garden_things.ts';

const UP = new Vector3(0, 1, 0), FWD = new Vector3(0, 0, 1), roll = new Quaternion(), F = SPRING.y, MID: V3 = [2, F, 59.5];
/** The terraces: [radius of the rim, its height]. Wider than they are deep, so that they fill the bend of the road. */
const RIMS: [number, number][] = [[14.4, 3], [11.6, 6.4], [8.8, 10.2], [6, 14.4], [3.3, 19]], LONG = 1.5;
const CAPS: Hex[] = ['#7fd4ea', '#ff9fb2', '#ffd23f', '#8fce58'];
/** Somebody up to his waist in it. No helmet: a bathing cap. */
const bather = (k: TrackKit, at: V3, rot: number, i: number, scale = 1.25): void => mole(k, { at, rot, scale, hat: CAPS[i % 4], arm: (['up', 'down', 'out'] as const)[i % 3], specs: i % 3 === 1 });

export function terraces(k: TrackKit): void {
  const P: [number, number][] = [[RIMS[0][0] + 1.2, -1.5]]; RIMS.forEach(([r, h], i) => { const [next] = RIMS[i + 1] ?? [0]; P.push([r + 0.7, h - 1.4], [r + 0.75, h - 0.2], [r + 0.3, h + 0.25], [r - 0.35, h - 0.1], [r - 0.5, h - 0.9], [next ? next + 1.2 : 0, h - 0.9]); });
  k.group({ at: MID, scale: [LONG, 1, 1] }, () => {
    k.lathe(P, { mat: 'sinter', sides: 40, solid: false }); k.lathe([[16, -1.5], [15.2, 3.4], [4.4, 20], [0, 21]], { mat: '', only: 'collision', surf: 'slick', sides: 24 }); // one cannot walk up there: it is wet
    k.deco(() => RIMS.forEach(([r, h], i) => k.lathe([[r - 0.4, h - 0.3], [RIMS[i + 1] ? RIMS[i + 1][0] + 0.6 : 0, h - 0.3]], { mat: 'bathwater', sides: 40 })));
  });
  const on = (deg: number, l: number): V3 => { const a = (deg * Math.PI) / 180, r = RIMS[l][0] - 1.5; return [MID[0] + Math.sin(a) * r * LONG, F + RIMS[l][1] - 2.1, MID[2] + Math.cos(a) * r]; }; [[20, 0], [-46, 0], [-94, 0], [-150, 0], [168, 0], [-20, 1], [-120, 1], [150, 1], [-70, 2]].forEach(([deg, l], i) => bather(k, on(deg, l), deg, i));
  k.light([MID[0], F + 25, MID[2]], '#9ff4ff', { intensity: 1.3, radius: 44 }); k.light([-26, F + 8, 62], '#7fe8ff', { intensity: 1.2, radius: 30 }); k.light([4, F + 7, 78], '#7fe8ff', { intensity: 1.1, radius: 28 }); k.light([-4, F + 7, 40], '#7fe8ff', { intensity: 1.1, radius: 28 });
}
/** Private tubs along the walls, for those who have booked. */
export function tubs(k: TrackKit): void {
  ([[-49, 82, 6.4], [-52, 58, 5.6], [-30, 104, 6.8], [-4, 105, 6], [-40, 33, 6.2], [-16, 19, 5.4]] as V3[]).forEach(([x, z, r], i) => {
    const yaw = (Math.atan2(-22 - x, 60 - z) * 180) / Math.PI; k.group({ at: [x, F, z] }, () => { k.lathe([[r + 1, -1], [r + 0.4, 1.2], [r - 0.2, 1.5], [r - 0.7, 1.1], [r - 0.9, 0.3], [0, 0.3]], { mat: 'sinter', sides: 22 }); k.deco(() => k.cyl(r - 0.6, 0.08, { mat: 'bathwater', at: [0, 0.95, 0], sides: 22 })); });
    bather(k, [x, F - 0.7, z], yaw, i + 1, 1.45); k.deco(() => { k.box(2.2, 0.5, 1.4, { ...flat(CAPS[(i + 2) % 4], [x + Math.sin((yaw + 70) / 57.3) * (r + 0.1), F + 1.55, z + Math.cos((yaw + 70) / 57.3) * (r + 0.1)], { rot: yaw + 70 }) }); });
  });
  // rubber ducks, as anywhere where there is a bath
  for (const [x, z, r] of [[-47, 85, 40], [-50, 56, 200], [-6, 107.4, 90]]) k.deco(() => { k.ball(0.8, { ...gloss('#ffd23f', [x, F + 1.35, z], { scale: [1, 0.8, 1.25], rot: r }), seg: 9 }); const s = Math.sin(r / 57.3), c = Math.cos(r / 57.3); k.ball(0.5, { ...gloss('#ffd23f', [x + s * 0.6, F + 2.2, z + c * 0.6]), seg: 8 }); k.cone(0.2, 0.5, { ...flat('#ff7a2c', [x + s, F + 2.15, z + c], { rot: [90, r, 0] }), sides: 5 }); });
  // towels on a line, and lamps on strings from the top of the terraces to the walls
  const top: V3 = [MID[0], F + 23, MID[2]], ends: V3[] = [[-60, F + 21, 84], [-60, F + 20, 38], [-30, F + 21, 112], [14, F + 20, 113], [-22, F + 20, 13]]; k.deco(() => {
    k.cyl(0.35, 5, { mat: 'beamwood', at: [MID[0], F + 18.4, MID[2]], sides: 6 });
    for (const e of ends) { const at = (u: number): V3 => [top[0] + (e[0] - top[0]) * u, top[1] + (e[1] - top[1]) * u - 20 * u * (1 - u), top[2] + (e[2] - top[2]) * u]; k.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(at), 0.08, { ...flat('#3a3048'), sides: 3, step: 5 }); for (let j = 1; j < 9; j++) { const p = at(j / 9); k.ball(0.8, { mat: 'paperlamp', tint: ['#ffd98a', '#ffb0a0', '#fff0c0'][j % 3], at: [p[0], p[1] - 0.8, p[2]], scale: [1, 1.2, 1], seg: 8 }); } }
    for (let i = 0; i < 6; i++) k.cloth([-47 + i * 2.6, F + 7, 100.6 + i * 0.5], [-44.9 + i * 2.6, F + 7, 101 + i * 0.5], [-44.9 + i * 2.6, F + 2.8, 101 + i * 0.5], [-47 + i * 2.6, F + 2.8, 100.6 + i * 0.5], { mat: 'cloth', tint: CAPS[i % 4], folds: 2, wave: 0.12, seg: 4 }); for (const [x, z] of [[-47.6, 100.4], [-31.4, 103.8]]) k.cyl(0.2, 7.4, { mat: 'beamwood', at: [x, F, z], sides: 5 });
  });
  for (const [x, y, z] of [[-34, 15, 90], [-34, 14, 46], [10, 16, 98]]) k.light([x, F + y, z], '#ffd9a0', { intensity: 1.15, radius: 32, flicker: 'candle' });
  notice(k, { at: [-23.5, F, 95.6], rot: 128, w: 10, posts: 2.2, tilt: 3, scale: 1.2, lines: [['HOT SPRING', 1.6], ['adults only. (diggers free)', 0.9]] }); notice(k, { at: [-43.6, F, 69], rot: 62, w: 8, posts: 2, tilt: -3, scale: 1.2, lines: [['TODAY', 1.1], ['water', 1.4, '#2f8fb8'], ['(yesterday: lava)', 0.85]] });
}
/** Steam. It rises, it swells, it has gone. */
export function steam(k: TrackKit): void {
  const spots: V3[] = [[2, F + 18, 60], [-14, F + 6, 66], [18, F + 6, 53], [-50, F + 1, 70], [-18, F + 1, 104], [-36, F + 1, 30]]; spots.forEach(([x, y, z], i) => k.mover(`bath steam ${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const u = mod(t * 0.13 + i * 0.37, 1); p.set(x + 3 * Math.sin(i * 2 + u * 3), u > 0.97 ? -900 : y + 17 * u, z + 2 * Math.cos(i + u * 2)); q.setFromAxisAngle(UP, i + u); }, build: () => { for (const [a, b, c, r] of [[0, 0, 0, 1], [2.4, 0.6, 0.8, 0.75], [-2, 0.5, 1, 0.7]]) k.ball((3 + (i % 3) * 0.6) * r, { mat: 'puff', at: [a, b, c], seg: 11, squash: 0.8 }); } }));
}

/** The lift: a kettle with a lid. When it boils, whoever is on the lid is upstairs. */
export function boiler(k: TrackKit): void {
  const { x, z, r } = LIFT; k.lathe([[r + 2.2, -0.5], [r + 1.8, 0.12], [r + 0.5, 0.3], [r + 0.2, 0.12]], { mat: 'copper', at: [x, F, z], sides: 28 }); k.cyl(r + 0.4, 0.5, { mat: 'iron', at: [x, F - 0.3, z], sides: 28 }); k.deco(() => { k.torus(r - 1.2, 0.3, { mat: 'nip', at: [x, F + 0.24, z], seg: 28, sides: 5 }); k.torus(r - 3.4, 0.22, { mat: 'nip', at: [x, F + 0.24, z], seg: 24, sides: 5 }); });
  // the chimney over it, up to the hole in the lake
  k.lathe([[21, F + 20], [15, F + 24], [11.4, F + 28], [10.4, F + 34], [10, -160], [9.8, -136]], { mat: 'flue', at: [EYE.x, 0, EYE.z], sides: 24, solid: false }); k.deco(() => { for (let i = 0; i < 6; i++) k.torus(9.7, 0.34, { mat: i < 3 ? 'paperlamp' : 'nip', at: [EYE.x, -188 + i * 9.5, EYE.z], seg: 26, sides: 5 }); });
  k.group({ at: [EYE.x + 8.8, -183, EYE.z], rot: [0, -90, 0] }, () => k.group({ rot: [24, 0, 0] }, () => { k.deco(() => k.box(9.4, 5, 0.5, { mat: 'beamwood', at: [0, -2.5, 0] })); k.sign({ at: [0, 0.6, 0.32], size: [8.4, 2.6], text: 'NEXT: LAVA', font: 'display', fg: '#fff6df' }); k.sign({ at: [0, -1.5, 0.32], size: [8.4, 1.5], text: 'no music. hum.', font: 'hand', fg: '#fff6df' }); }));
  for (const y of [-190, -165, -142]) k.light([EYE.x, y, EYE.z], y > -150 ? HOT : '#ffd9a0', { intensity: 1.2, radius: 22 });
  // what heats it, and what it is called
  k.group({ at: [31, F, z + 1], rot: -90 }, () => {
    k.lathe([[5.4, 0], [6.6, 2], [6.8, 6], [5.6, 10], [2.4, 12.4], [2, 14], [2.6, 14.4]], { mat: 'copper', sides: 22 }); k.deco(() => { for (const y of [2.2, 7.4]) k.torus(6.8, 0.35, { mat: 'iron', at: [0, y, 0], seg: 24, sides: 5 }); k.tube([[5.6, 3, 1], [8.6, 3, 3], [9, 1, 8], [7, 0.6, 11]], 0.8, { mat: 'copper', sides: 8, step: 1.6 }); k.tube([[-5.6, 3, 1], [-8.6, 3, 3], [-9, 1, 8], [-7, 0.6, 11]], 0.8, { mat: 'copper', sides: 8, step: 1.6 }); k.cyl(1.9, 0.4, { ...flat('#fffaf0', [0, 4.6, 6.6], { rot: [90, 0, 0] }), sides: 18 }); k.box(0.24, 1.7, 0.1, flat('#e8574a', [0.4, 4.6, 7.08], { rot: [0, 0, -52] })); k.box(16.4, 7, 0.8, { mat: 'beamwood', at: [0, 14.2, 3] }); });
    k.sign({ at: [-3.4, 18.9, 3.5], size: [8.6, 4], text: 'LIFT', font: 'display', fg: '#ffd98a', glow: 0.35 }); k.sign({ at: [5, 18.9, 3.5], size: [3.6, 3.6], icon: 'arrowU', fg: '#8fee8a', glow: 0.35 }); k.sign({ at: [0, 15.8, 3.5], size: [14.6, 1.9], text: 'max. 8 cats, or 1 dog', font: 'hand', fg: '#fff6df' });
  });
  mole(k, { at: [x + 9.6, F, z + 9], rot: -120, arm: 'up', tool: 'flag', vest: '#ff7a3c', scale: 1.4 }); k.light([x + 4, F + 12, z], '#ffd98a', { intensity: 1.4, radius: 30 });
  k.mover('lid steam', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, F + 1.5 + 0.8 * Math.abs(Math.sin(t * 5)), z); q.setFromAxisAngle(FWD, 0.05 * Math.sin(t * 9)).multiply(roll.setFromAxisAngle(UP, t)); }, build: () => { for (let i = 0; i < 7; i++) { const a = i * 0.9; k.ball(1.3, { mat: 'puff', at: [Math.sin(a) * (r + 1), 0, Math.cos(a) * (r + 1)], seg: 8, squash: 0.7 }); } } });
}
