// TIME FLIES, long, long ago. Nobody has invented anything yet, though two men are quite close with the wheel. The only cats about are the ones you do not see.
import { Quaternion, Vector3 } from 'three';
import type { Motion, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import { basis } from '../../sim/cat.ts';
import * as F from '../feats.ts';
import { gliding } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as T from './time_plan.ts';
import { CRATER, HILL, LAPS, SLABS, WALL, STONE, beside, ground, here, points } from './time_plan.ts';
import { lay } from './time_roads.ts';
import { hatchling, longneck, mammoth, person, ptero, rex, rexArms, rexLeg, sabre, stroll, wing, type Who } from './time_beasts.ts';
import { INK, along, bone, catRock, farPalm, farPine, fern, flat, gate, glow, hollow, oldTree, palm, puff, rock, shiny, stone, threeSitters } from './time_shapes.ts';

const E = STONE, FUR: Who = { fur: true, cut: 'wild', skin: '#e8a878', hair: '#5a3424' }, up = (x: number, z: number, lift = 0): V3 => [x, ground(E, x, z) + lift, z];

/** Under his belly, for whoever missed the tail. It has to be laid before the land is made. */
export const BELLY: T.P[] = [[-134, -46, 0.3, 5], [-122, -60, undefined, 5], [-106, -74, undefined, 5], [-90, -87, undefined, 5], [-75, -99, undefined, 5], [-66, -110, undefined, 5], [-53, -114, undefined, 5], [-38, -117, undefined, 5], [-22, -119, undefined, 5], [2, -109, 14.4, 5.5], [22.5, -97.5, 14.8, 6]];
export const bellyTrail = (k: TrackKit): void => { lay(k, E, BELLY.slice(1), { curb: null, thick: 0.5 }); };

export function stoneAge(k: TrackKit, neck: F.Pipe): void {
  catRock(k, E); oldTree(k, E); gate(k, E); threeSitters(k, E); neckAndAll(k, neck); cliff(k); volcano(k); wheels(k); tar(k); cave(k); camp(k); tyrant(k); grazers(k); flyers(k); green(k); hiders(k); heights(k); signs(k);
}

/** He has been standing here since breakfast. A blanket lies on him, because somebody small thought he might be cold. */
function neckAndAll(k: TrackKit, pipe: F.Pipe): void {
  const r = [1.6, 3, 4.6, 7, 9.8, 11.4, 9.6], spine: V3[] = LAPS.stone.tail.map(([x, z, y], i) => [x, (y ?? 0) - r[i] - 1.3, z] as V3); spine[0][1] = -1.9; // that far below the blanket, or his back comes up through it between two points
  longneck(k, { spine: [...spine, [-44, 23, -114]], r: [...r, 6.8], hide: { mat: 'hide' }, belly: { mat: 'hide', tint: '#fff0c0' }, legs: [[-86, 14, -101.5], [-86, 14, -121.5], [-55, 16, -102.6], [-55, 16, -125.4]], head: [4, 51.4, -111], headRot: [0, 88, 0], size: 1.18, drags: true });
  // the blanket goes on up his neck, so that everybody knows where to run
  const pts = Array.from({ length: 24 }, (_, i) => { const q = pipe.at(1 + (pipe.length - 9) * (i / 23), 0, 0.16); return { p: q.at, up: q.up, w: 3.6 }; });
  k.deco(() => k.road(pts, { mat: 'blanket', thick: 0.12, step: 1.6 }));
  k.deco(() => { for (let i = 0; i < 13; i++) { const q = pipe.at(4 + i * 5.2, i % 2 ? 58 + (i % 3) * 12 : -62 - (i % 3) * 12, 0.05); k.group({ at: q.at, rot: q.rot }, () => k.ball(1.9 + (i % 3) * 0.5, { mat: 'hide', tint: '#c8e09a', at: [0, -0.2, 0], seg: 10, scale: [1, 0.2, 1.2] })); } });
  // his breakfast, still hanging out of his mouth; he chews, slowly
  k.mover('chewing', { solid: false, motion: here(E, (t, p, q) => { p.set(22, 45.4, -110.4); q.setFromAxisAngle(new Vector3(1, 0, 0), 0.16 * Math.sin(t * 2.2) * Math.max(0, Math.sin(t * 0.35))); }), build: () => k.deco(() => { for (let i = 0; i < 5; i++) k.tube([[-2, 0.4, i * 0.8 - 1.6], [2.4, 0.2, i * 1.6 - 3.2], [4.4, -3.4 + (i % 2), i * 2.4 - 4.8]], (t) => 0.5 - t * 0.38, flat(i % 2 ? '#5fa04a' : '#7cbc58', undefined, { sides: 4 })); }) });
  k.mover('eyelids', { solid: false, motion: here(E, (t, p, q) => { p.set(0, t % 4.6 < 0.16 ? 0 : -400, 0); q.identity(); }), build: () => k.deco(() => k.group({ at: [4, 51.4, -111], rot: [0, 88, 0], scale: 1.18 }, () => { for (const s of [-1, 1]) k.ball(2, { mat: 'hide', at: [s * 7, 0.6, 4.4], seg: 10 }); })) });
}

/** The cliff in the west of the volcano, grown over: every cat can climb what grows. */
export function cliff(k: TrackKit): void {
  k.box(9, HILL.top - 10.3, 36, { mat: 'bark', at: [WALL + 4.5, 10, -109], surf: 'scratch', tint: '#a8b878' });
  k.deco(() => { const g = new Rng('vines'); for (let i = 0; i < 15; i++) { const z = -125.6 + i * 2.4 + g.range(-0.5, 0.5), y = 45 - g.range(0, 3), l = g.range(10, 28); k.tube([[WALL - 0.3, y, z], [WALL - 0.9, y - l * 0.5, z + g.range(-1.4, 1.4)], [WALL - 0.5, y - l, z + g.range(-1, 1)]], 0.42, flat('#5f9040', undefined, { sides: 5 })); for (let j = 0; j < 5; j++) k.ball(0.9, { mat: 'crown', tint: '#9cc860', at: [WALL - 0.9, y - l * (j + 0.4) / 5, z + (j % 2 ? 0.8 : -0.8)], seg: 6, scale: [0.5, 1, 1] }); } });
  for (const [z, h, s] of [[-86, 38, 12], [-130.6, 40, 11], [-78, 30, 14], [-139, 32, 13]] as const) k.ball(s, { ...stone('#b89a94', [HILL.cliff + 4 + Math.abs(z + 109) * 0.12, h * 0.42, z], { seg: 8 }), scale: [0.7, h / s * 0.62, 0.8], surf: 'slick' });
}

/** The hill, with the fire still in it. */
export function volcano(k: TrackKit, slabs: V3[] = SLABS): void {
  const c: V3 = [HILL.x, CRATER.lava, HILL.z]; k.cyl(CRATER.r + 3, 0.5, { mat: 'lava', at: [c[0], c[1] - 0.5, c[2]], sides: 28, surf: 'kill' }); k.light([c[0], c[1] + 6, c[2]], '#ff7a2a', { radius: 46, intensity: 1.5, flicker: 'candle', look: 'stone' });
  const g = new Rng('crater'); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, R = CRATER.r + 1.6 + g.range(-0.6, 0.8); if ((a > 4.3 && a < 5.1) || (a > 1.25 && a < 2)) continue; k.ball(g.range(1.8, 3), { ...stone('#8a6470', [c[0] + Math.sin(a) * R, HILL.top - 1.4, c[2] + Math.cos(a) * R], { seg: 6 }), scale: [1.3, g.range(0.7, 1.1), 1], rot: i * 50 }); }
  slabs.forEach((q, i) => k.mover(`slab${i}`, { motion: here(E, (t, p, r) => { p.set(q[0], CRATER.lava + 1.9 + 0.4 * Math.sin(t * 1.3 + i * 2), q[2]); r.identity(); }), build: () => { k.cyl(8.6, 2.4, { mat: 'basalt', at: [0, -2.4, 0], r2: 8, sides: 11 }); k.deco(() => { k.torus(8.4, 0.4, { ...glow('#ffb040', [0, -1.9, 0], { seg: 18, sides: 5 }) }); }); k.sign({ at: [0, 0.06, 0], rot: [-90, 90, 0], size: [6, 6], icon: 'paw', fg: '#ffcf8a' }); } }));
  // three puffs an hour, or in this case one every four seconds. From the far side of the crater: nobody who hops across wants a cloud in front of the camera
  for (let i = 0; i < 7; i++) k.mover(`puff${i}`, { solid: false, castShadow: false, motion: here(E, (t, p, q) => { const u = ((t + i * 4) % 28) / 28; p.set(c[0] + 26 * u * u + 4 * Math.sin(i * 2 + u * 5), c[1] - 14 + u * 130, c[2] + 21 + 34 * u * u); q.setFromAxisAngle(new Vector3(0, 1, 0), i + u * 2); }), build: () => k.deco(() => { const s = 6 + i % 3; k.ball(s, puff('#fff0e0', [0, 0, 0], { seg: 12 })); k.ball(s * 0.74, puff('#ffe0cc', [s * 0.8, -1, 1], { seg: 11 })); k.ball(s * 0.66, puff('#fff8ee', [-s * 0.7, 1.4, -1], { seg: 11 })); k.ball(s * 0.6, puff('#fff8ee', [s * 0.2, s * 0.7, 1.4], { seg: 10 })); }) });
  // the lava finds its own way down, on both sides of the one that has already cooled
  for (const [list, w] of [[[[100, -72], [104, -58], [98, -40], [86, -24], [76, -6]], 2.4], [[[136, -100], [150, -92], [162, -78], [168, -60]], 3], [[[58, -140], [50, -156], [46, -172], [38, -186]], 3]] as [[number, number][], number][]) k.road(list.map(([x, z], i) => ({ p: [x, ground(E, x, z) + 0.35, z] as V3, w: w * (i === 0 ? 0.7 : 1) })), { mat: 'lava', thick: 0.7, step: 2.5, surf: 'puddle' });
}

/** "Invented the wheel. Knocked it off a cliff." They come down the cooled lava one after the other, with holes in the middle and nobody behind them. */
export function wheels(k: TrackKit, list: T.P[] = LAPS.stone.slide.slice(0, 9)): void {
  const lead = 30, way = k.curve(points(E, [[151, -88.4, 35], [142, -86.6, 44], [132, -83.2, 45], ...list]), { step: 1 }).frames, at = gliding(way), L = way.length - 1 - lead, /* they come up over the edge of the hill, so nobody meets one that was not there a moment ago */ m = new Quaternion(), roll = new Quaternion(), X = new Vector3(1, 0, 0);
  for (let i = 0; i < 3; i++) k.mover(`wheel${i}`, {
    motion: here(E, (t, p, q) => { const s = (((t + 42) * 15 + i * 75) % 225) - lead, f = at(s + lead); if (s >= L) { p.set(0, -300, 0); q.identity(); return; } p.copy(f.pos).addScaledVector(f.right, (i - 1) * 3.4 * Math.min(1 + s / 40, 1 - s / L) + (i === 2 ? 5.6 : -5.6) * s / L + 1.6 * (1 - s / L) * Math.sin(s * 0.06 + i)); p.y += 2.55 + 0.5 * Math.abs(Math.sin(s * 0.5)); q.copy(basis(f.tan, f.up, m)).multiply(roll.setFromAxisAngle(X, s / 2.5)); }),
    hazard: { kind: 'spin', radius: 2.4 }, solid: false, build: () => k.deco(() => { k.cyl(2.5, 1.5, { ...stone('#d8c0a8', [0.75, 0, 0], { sides: 13, rot: [0, 0, 90] }) }); for (const q of [-1, 1]) { k.cyl(0.7, 0.12, flat(INK, [q > 0 ? 0.84 : -0.72, 0, 0], { sides: 9, rot: [0, 0, 90] })); for (let j = 0; j < 4; j++) k.box(0.1, 0.4, 1.1, flat('#8a6a5a', [q * 0.79, Math.sin(j * 1.57) * 1.7 - 0.2, Math.cos(j * 1.57) * 1.7])); } }),
  });
  k.group({ at: [135, 44.8, -78], rot: -110 }, () => { person(k, [0, 0, 0], { ...FUR, pose: 'cheer' }); for (let i = 0; i < 3; i++) k.cyl(2.5, 1.5, { ...stone('#d8c0a8', [3.6 + i * 1.7, 2.4, -1], { sides: 13, rot: [0, 0, 82] }) }); });
}

/** Two pits, one mammoth. */
export function tar(k: TrackKit): void {
  for (const [x, z, a, b] of [[-141, 6, 14, 17], [-97, -20, 16, 17], [-101, 46, 9, 8]] as const) {
    const y = ground(E, x, z) + 0.55; k.cyl(1, 1.6, { mat: 'tar', at: [x, y - 1.6, z], scale: [a, 1, b], sides: 30, surf: { type: 'puddle', foot: 'water' } }); for (let i = 0; i < 15; i++) { const w = i / 15 * Math.PI * 2; if (beside(E, x + Math.sin(w) * (a + 0.8), z + Math.cos(w) * (b + 0.8)) > 1.6) k.ball(1.1 + 0.5 * (i % 3), { ...stone('#d8c0b0', [x + Math.sin(w) * (a + 0.8), y - 0.2, z + Math.cos(w) * (b + 0.8)], { seg: 6 }), scale: [1.2, 0.8, 1], rot: i * 77, solid: false }); }
    for (let i = 0; i < 4; i++) { const bx = x + Math.sin(i * 2.4 + x) * a * 0.62, bz = z + Math.cos(i * 2.4 + x) * b * 0.62; k.mover(`tar${x}${i}`, { solid: false, castShadow: false, motion: here(E, (t, p, q) => { const u = ((t * 0.45 + i * 0.27) % 1); p.set(bx, y - 1.9 + 2 * Math.min(1, u * 1.35) - (u > 0.93 ? 3 : 0), bz); q.identity(); }), build: () => k.deco(() => k.ball(1.5, { mat: 'tar', at: [0, 0, 0], seg: 10 })) }); }
  }
  k.group({ at: [-93, ground(E, -97, -20) + 0.4, -18], rot: -68 }, () => mammoth(k));
}

/** The hollow in the hump: dark, dry and full of cats who hope that you will be quiet. */
export function cave(k: TrackKit): void {
  hollow(k, points(E, LAPS.mound).map(({ p }) => ({ p })), { half: 10.5, high: 13, thick: 7, skin: { mat: 'stone', tint: '#e8d0b8' }, lining: { mat: 'stone', tint: '#8a6a80' }, lumps: 22, seed: 'cave' });
  // eyes in every crack
  const g = new Rng('eyes'), way = k.curve(points(E, LAPS.mound), { step: 2 }).frames; k.deco(() => { for (let i = 0; i < 26; i++) { const f = way[4 + Math.floor((i / 26) * (way.length - 8))], q = i % 2 ? 1 : -1, h = g.range(1.6, 9.4), R = 10 - h * 0.16; k.group({ at: [f.pos.x + f.right.x * q * R, h, f.pos.z + f.right.z * q * R], rot: Math.atan2(-f.right.x * q, -f.right.z * q) * 180 / Math.PI }, () => { const c = ['#ffe04a', '#9aff7a', '#7ae8ff', '#ffb04a'][i % 4], s = g.range(0.32, 0.5); for (const e of [-1, 1]) { k.ball(s, glow(c, [e * s * 1.5, 0, 0], { seg: 8, scale: [1, 1.1, 0.4] })); k.ball(s * 0.8, flat(INK, [e * s * 1.5, 0, s * 0.2], { seg: 6, scale: [0.3, 1, 0.45] })); } }); } });
  // painted by the same family who did the rock: the road, the race, and what one had better not wake
  const paint: [number, number, number, 'cat' | 'paw' | 'fish' | 'arrow' | 'heart' | 'star'][] = [[8, 1, 5.4, 'cat'], [10, 1, 4.6, 'cat'], [12, 1, 5.6, 'cat'], [15, 1, 5, 'fish'], [17, -1, 5.4, 'paw'], [20, -1, 5.2, 'cat'], [22, -1, 6, 'heart']];
  for (const [i, q, h, icon] of paint) { const f = way[Math.min(way.length - 3, i)], R = 9.7; k.sign({ at: [f.pos.x + f.right.x * q * R, h, f.pos.z + f.right.z * q * R], rot: [0, Math.atan2(-f.right.x * q, -f.right.z * q) * 180 / Math.PI, 0], size: [3.6, 3.6], icon, fg: ['#c4543a', '#f4e4c8', '#e0a040'][i % 3] }); }
  for (const [i, q] of [[3, -1], [9, 1], [14, -1], [18, 1], [23, -1]] as const) { const f = way[Math.min(way.length - 2, i)]; const at: V3 = [f.pos.x + f.right.x * q * 9, 0, f.pos.z + f.right.z * q * 9]; k.cone(1.6, 5.4, { ...stone('#a88498', at, { sides: 7 }), surf: 'slick' }); k.cone(1, 3, { ...stone('#a88498', [at[0] + 1.4, 0, at[2] + 1.2], { sides: 6 }), solid: false }); N.mushroom(k, [at[0] - f.right.x * q * 1.6, 0.1, at[2] - f.right.z * q * 1.6], { scale: 0.34, seed: i, kind: 'red', solid: false }); }
  k.light([130, 7, 91], '#ffb060', { radius: 22, intensity: 1.2, flicker: 'candle' }); k.light([148, 7, 106], '#8ad8ff', { radius: 22, intensity: 1.1 });
  k.star('ugg', 'cave1', { at: [135, 0.2, 83.6], rot: -20, act: 'loaf', mood: 'panic' }); k.star('grr', 'cave3', { at: [156.8, 0.2, 106], rot: -80, act: 'sit', mood: 'panic' }); k.star('mrowg', 'cave2', { at: [136.4, 0.2, 104.4], rot: 150, act: 'loaf', mood: 'panic' });
}

/** Two men, one good idea, and it has corners. */
export function camp(k: TrackKit): void {
  k.group({ at: up(-46, 172), rot: 168 }, () => {
    k.box(16, 4, 6, { mat: 'timber', at: [0, 2.6, 0], round: 0.4 }); k.box(17, 0.6, 7, flat('#e8d0a0', [0, 6.4, 0])); for (const x of [-5.4, 5.4]) for (const z of [-3.9, 3.9]) { k.box(4.4, 4.4, 1.2, { ...stone('#d8c8b8', [x, -0.2, z], { rot: [0, 0, x > 0 ? 9 : -4] }) }); k.cyl(0.6, 0.4, flat(INK, [x, 2, z + (z > 0 ? 0.62 : -0.98)], { sides: 8, rot: [90, 0, 0] })); }
    for (let i = 0; i < 6; i++) k.ball(1.3 + (i % 2) * 0.4, { ...stone(undefined, [-5 + i * 2, 7.6, (i % 2) - 0.4], { seg: 7 }), solid: false }); k.tube([[8, 4, 0], [13, 3.4, 0], [16, 5, 0.4]], 0.3, flat('#8a5a3c', undefined, { sides: 5 }));
    person(k, [17, 0, 0], { ...FUR, pose: 'walk', left: [1, 5, 1.6], right: [-1, 5, 1.6] }, { rot: -90 }); person(k, [-12, 0, 1], { ...FUR, hair: '#c86a3a', beard: true, left: [0.6, 5.6, 1.2] }, { rot: 80 });
  });
  k.group({ at: up(-78, 166), rot: 150 }, () => { // a fire, a stew, and an audience for the bone flute
    for (let i = 0; i < 9; i++) rock(k, [Math.sin(i * 0.7) * 3.2, 0, Math.cos(i * 0.7) * 3.2], { scale: 0.26, rot: i * 40, seed: i, solid: false }); for (let i = 0; i < 4; i++) k.cyl(0.4, 4, flat('#7a4a30', [Math.sin(i * 1.6) * 1.4, 0.2, Math.cos(i * 1.6) * 1.4], { sides: 6, rot: [Math.cos(i * 1.6) * -38, 0, Math.sin(i * 1.6) * 38] }));
    k.ball(1.3, glow('#ff9a3c', [0, 1.6, 0], { seg: 8, scale: [0.9, 1.7, 0.9], solid: false })); k.ball(0.8, glow('#ffe88a', [0, 1.3, 0.3], { seg: 7, scale: [0.9, 1.6, 0.9], solid: false })); person(k, [-5, 0.4, 0], { ...FUR, pose: 'sit', cut: 'bun', hair: '#2a1f2d', left: [0.6, 4.6, 1.5], right: [-0.2, 4.4, 1.7] }, { rot: 90 }); k.cyl(1.2, 2.2, { mat: 'bark', at: [-5, 0, 0], sides: 8 }); person(k, [4.4, 0, 2], { ...FUR, small: 0.66, hair: '#e8b04a' }, { rot: -120 }); person(k, [3.8, 0, -3.4], { ...FUR, small: 0.6, pose: 'cheer' }, { rot: -50 });
  }); k.light([-78, 6, 166], '#ff9a3c', { radius: 22, intensity: 1, flicker: 'candle' });
  k.group({ at: up(-9, 135) , rot: -20 }, () => { // his first portrait of a cat, from memory, after having seen one for a second
    k.box(8, 9, 1.6, { ...stone('#f0dcc4', [0, -0.6, 0], { round: 0.7, rot: [-6, 0, 2] }) }); k.sign({ at: [0, 4.6, 1.2], rot: [-6, 0, 2], size: [5.6, 5.6], icon: 'cat', fg: '#b8482e' }); person(k, [5.8, 0, 2.4], { ...FUR, beard: true, hair: '#8a8a90', right: [-1.7, 5.2, 1.4] }, { rot: 230 });
  });
}

/** He would so like to stroke one. He walks up and down beside the last straight, and his arms are too short for any of it. */
export function tyrant(k: TrackKit): void {
  const a: V3 = [112, 0, 178], b: V3 = [24, 0, 178], v = 9, walk = stroll(a, b, v), y = (x: number, z: number): number => ground(E, x, z), hipL = new Vector3(), Q = new Quaternion(), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
  const body = (t: number, p: Vector3, q: Quaternion): void => { walk(t, p, q); p.y = y(p.x, p.z) + 0.5 * Math.abs(Math.sin(t * 3)) + 0.4; Q.setFromAxisAngle(Y, 0.42 * (((t * v) / 88) % 2 < 1 ? 1 : -1)); }; // his head is always turned a little to the road
  k.mover('tyrant', { solid: false, motion: here(E, (t, p, q) => { body(t, p, q); q.multiply(Q.setFromAxisAngle(X, 0.05 * Math.sin(t * 6))); }), build: () => rex(k) });
  k.mover('tyrant arms', { solid: false, motion: here(E, (t, p, q) => { body(t, p, q); p.add(hipL.set(0, 18.6, 7.6).applyQuaternion(q)); q.multiply(Q.setFromAxisAngle(X, 0.45 * Math.sin(t * 9))); }), build: () => rexArms(k) });
  for (const s of [-1, 1]) k.mover(`tyrant leg ${s}`, { solid: false, motion: here(E, (t, p, q) => { body(t, p, q); p.add(hipL.set(s * 4.4, 15.4, -1).applyQuaternion(q)); q.multiply(Q.setFromAxisAngle(X, 0.5 * s * Math.sin(t * 3))); }), build: () => rexLeg(k) });
}

/** What one sees on stepping out of the clock, and the reason why the cats of this valley prefer to be ferns: breakfast, with a child. The child has not been told that it is not a cat. */
export function grazers(k: TrackKit): void {
  const at = up(-150, 158, -0.4), hide = { mat: 'hide', tint: '#ffd2a8' }; k.group({ at, rot: 158 }, () => { // side on to those who come out of the clock, with his head over the bend
    k.deco(() => { longneck(k, { spine: [[3, 1, -36], [1, 5, -27], [0, 11, -17], [0, 15.4, -7], [0, 16, 4], [0, 16.6, 12]], r: [0.5, 1.9, 4.2, 6.6, 6.8, 5], hide, belly: { mat: 'hide', tint: '#fff0d0' }, legs: [[-4.6, 11, -8], [4.6, 11, -8], [-4.2, 12, 7], [4.2, 12, 7]], leg: 2.7, head: [0, 42.6, 31], headRot: [10, 0, 0], size: 0.46 });
      k.tube([[0, 16, 8], [0, 20.6, 17], [0, 29, 22], [0, 37, 24.4], [0, 42, 29]], (t) => 5 - t * 2.4, { ...hide, sides: 12, step: 3 }); });
    for (const r of [-26, 20]) fern(k, [r * 0.05, 40.4, 37.4], { scale: 0.42, rot: r, seed: 1, color: '#7cae3c' }); k.blocker(14, 20, 34, { at: [0, 0, 0] });
  });
  const walk = stroll([-132, 0, 146], [-128, 0, 174], 3.4); k.mover('calf', { solid: false, motion: here(E, (t, p, q) => { walk(t, p, q); p.y += ground(E, p.x, p.z); }), build: () => k.group({ scale: 1.25 }, () => hatchling(k, '#e8b878')) });
}

/** One brings the children, one is just looking. */
export function flyers(k: TrackKit, nest = true): void {
  const ring = (c: V3, r: number, w: number, i: number): Motion => (t, p, q) => { const a = t * w + i; p.set(c[0] + Math.sin(a) * r, c[1] + 4 * Math.sin(a * 2.3), c[2] + Math.cos(a) * r); q.setFromAxisAngle(new Vector3(0, 1, 0), a + Math.PI / 2 * Math.sign(w)); }, Q = new Quaternion(), Z = new Vector3(0, 0, 1);
  ([[[20, 66, -40], 90, 0.22, 0], [[-60, 50, 60], 74, -0.26, 2]] as [V3, number, number, number][]).forEach(([c, r, w, i]) => { const fly = ring(c, r, w, i); k.mover(`flyer${i}`, { solid: false, motion: here(E, fly), build: () => k.group({ scale: 1.5 }, () => ptero(k)) }); for (const s of [-1, 1] as const) k.mover(`flyer${i} wing ${s}`, { solid: false, motion: here(E, (t, p, q, x) => { fly(t, p, q, x); q.multiply(Q.setFromAxisAngle(Z, s * (0.2 + 0.5 * Math.sin(t * 4.4 + i)))); }), build: () => k.group({ scale: 1.5 }, () => wing(k, s)) }); });
  if (!nest) return; F.remember(k, 'egg', [38, 49, -90], [11, 8, 10]); // whoever bumps into the nest will meet the consequences one and two laps later: see hatched() in time_park.ts and time_future.ts
  k.group({ at: [38, 45.8, -89.6] }, () => { k.torus(4, 1.1, { mat: 'bark', at: [0, 0.6, 0], seg: 14, sides: 6 }); for (const [x, z, c] of [[-1.4, 0, '#fff0d8'], [1.3, 0.8, '#ffd8b8'], [0.3, -1.6, '#d8ecd0']] as const) k.ball(1.5, { ...shiny(c, [x, 1.4, z], { seg: 10, scale: [0.84, 1.15, 0.84] }) }); });
}

/** Ferns the size of trees, trees the size of trees, and in some of them somebody who is not there. */
export function green(k: TrackKit): void {
  const g = new Rng('green'), free = (x: number, z: number, m: number): boolean => beside(E, x, z) > m && T.toRiver(x, z) > 17 && Math.hypot(x - 20, z - 20) > 26 && Math.hypot(x - HILL.x, z - HILL.z) > 60 && Math.hypot(x + 141, z - 6) > 19 && Math.hypot(x + 97, z + 20) > 20 && Math.hypot(x + 101, z - 46) > 12 && !(x < -44 && z < -92 && x > -100 && z > -134) && Math.hypot(x + 40, z - 126) > 9 && Math.hypot(x + 144, z - 158) > 27 && !(z > 160 && x > -100 && x < 130 && z < 192);
  for (let i = 0, n = 0; i < 700 && n < 124; i++) { const x = g.range(-205, 205), z = g.range(-190, 215); if (!free(x, z, 4)) continue; n++; const m = beside(E, x, z), s = n % 18 === 17 ? 1 : n % 9; const at = up(x, z, -0.1);
    if (s < 4 || (s > 6 && m > 24) /* what is dear stands where one passes */) fern(k, at, { scale: g.range(0.7, 1.35), rot: g.range(0, 360), seed: n % 3, color: ['#7cae3c', '#5f9a48', '#9cbc4a'][n % 3] }); else if (s < 6 && m > 9) { const big = g.range(0.42, 0.66), rot = g.range(0, 360); if (m > 26) farPalm(k, at, big * 1.4, rot); else palm(k, at, { scale: big, rot, seed: n % 3 }); } else if (s === 6) rock(k, at, { scale: g.range(0.5, 1.4), rot: g.range(0, 360), seed: n % 5, color: '#d8b8a0' }); else if (s === 7) N.mushroom(k, at, { scale: g.range(0.5, 1), rot: g.range(0, 360), seed: n % 3, kind: n % 2 ? 'brown' : 'red' }); else N.bush(k, at, { scale: g.range(0.5, 0.8), rot: Math.atan2(-x, -z) * 57.3, seed: 2, leaf: '#8aa848' }); }
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + g.range(-0.05, 0.05), R = g.range(222, 300), x = Math.sin(a) * R, z = Math.cos(a) * R; if (T.toRiver(x, z) < 24) continue; if (i % 3) farPalm(k, up(x, z, -0.4), g.range(0.8, 1.35), i * 61); else farPine(k, up(x, z, -0.4), g.range(1.1, 1.7), i * 61); }
  for (const [x, z, r] of [[-124, 146, 0], [-90, 126, 40], [-142, 108, 90], [-146, 70, 70], [140, 160, 200], [90, 141, 10]] as const) if (beside(E, x, z) > 2) N.tallGrass(k, up(x, z), { scale: 0.7, rot: r, seed: 1, color: '#c8c058' });
}

/** The only cats one sees out here are the ones who hope that one does not: behind every second bush, flat as a rug. */
export function hiders(k: TrackKit): void {
  const L = LAPS.stone; for (const [list, t, q] of [[L.meadow, 0.42, -1], [L.tar, 0.2, -1], [L.tar, 0.48, 1], [L.tar, 0.86, -1], [L.rim, 0.5, 1], [L.rim, 0.74, 1], [L.slide, 0.52, -1], [LAPS.home, 0.34, -1], [LAPS.home, 0.62, -1], [LAPS.home, 0.8, 1]] as [T.P[], number, 1 | -1][]) {
    const f = k.curve(points(E, list), { step: 1 }).frames, p = f[Math.round(t * (f.length - 1))], R = p.w + 4.6, at = up(p.pos.x + p.right.x * q * R, p.pos.z + p.right.z * q * R), a = Math.atan2(-p.right.x * q, -p.right.z * q) * 180 / Math.PI, s = Math.sin(a / 57.3), c = Math.cos(a / 57.3); if (T.toRiver(at[0], at[2]) < 15) continue;
    k.spectator([at[0], at[1], at[2]], a, { pose: 'loaf' }); for (const j of [-1, 1]) fern(k, [at[0] + s * 1.3 + c * j * 1.5, at[1] - 0.1, at[2] + c * 1.3 - s * j * 1.5], { scale: 0.5, rot: j * 70 + a, seed: 1, color: '#5f9a48', solid: false }); fern(k, [at[0] - s * 1.8, at[1] - 0.1, at[2] - c * 1.8], { scale: 0.85, rot: a, seed: 2, color: '#7cae3c', solid: false });
  }
  // great stones between the lava and the last straight, or people would take the short way past the cave
  const g = new Rng('wall'), f = k.curve(points(E, L.slide), { step: 1 }).frames; for (let i = Math.round(f.length * 0.76); i < f.length; i += 6) { const q = f[i], R = q.w + 5.6, r = g.range(4.4, 5.8); k.ball(r, { ...stone(i % 4 ? '#c8a498' : '#d8b8a0', up(q.pos.x + q.right.x * R, q.pos.z + q.right.z * R, r * 0.55), { seg: 8 }), scale: [1, 1.15, 1], rot: i * 37, surf: 'slick' }); }
  k.ball(5, { ...stone('#c8a498', up(107.4, 103.4, 2.6), { seg: 8 }), scale: [1.1, 1.25, 0.9], rot: 70, surf: 'slick' }); // and one between the last of them and the cave
  k.group({ at: up(99, 109), rot: 142 }, () => { sabre(k); k.blocker(9, 12, 12, { at: [0, 0, 0] }); }); // and this is whom they are hiding from
}

/** What grows, steams and hatches round the rim. */
export function heights(k: TrackKit): void {
  const g = new Rng('rim'), f = k.curve(points(E, LAPS.stone.rim), { step: 2 }).frames;
  for (let i = 5; i < f.length - 2; i += 2) { const p = f[i], R = p.w + g.range(4, 9), x = p.pos.x + p.right.x * -R, z = p.pos.z + p.right.z * -R; if (beside(E, x, z) < 2.5) continue; const at = up(x, z, -0.2), w = i % 6; if (w < 2) fern(k, at, { scale: g.range(0.8, 1.3), rot: i * 50, seed: i % 3, color: '#7cae3c' }); else if (w === 3) palm(k, at, { scale: g.range(0.42, 0.55), rot: i * 77, seed: i % 3 }); else k.ball(g.range(1.4, 2.8), { ...stone('#c8a498', at, { seg: 6 }), scale: [1.2, 0.9, 1], rot: i * 33 }); }
  for (const [i, x, z] of [[0, 62, -146], [1, 138, -106], [2, 104, -146]] as const) { const at = up(x, z); k.lathe([[3.4, -1], [2, 1.2], [1.2, 2], [0.8, 1.6]], { ...stone('#f0d8c0', at, { sides: 10 }) }); for (let j = 0; j < 3; j++) k.mover(`steam${i}${j}`, { solid: false, castShadow: false, motion: here(E, (t, p, q) => { const u = ((t * 0.5 + j / 3 + i * 0.4) % 1); p.set(at[0] + 1.5 * u * Math.sin(j * 3 + i), at[1] + 1 + u * 17, at[2]); q.setFromAxisAngle(new Vector3(0, 1, 0), u * 3 + j); if (u > 0.96) p.y = -300; }), build: () => k.deco(() => { k.ball(1.5, puff('#fff8f0', [0, 0, 0], { seg: 9 })); k.ball(1.1, puff('#fff0e4', [1.2, -0.6, 0.4], { seg: 8 })); }) }); }
  for (const [x, z, r, i] of [[72, -146.6, 10, 1], [131.6, -92, -96, 2]] as const) { person(k, up(x, z), { ...FUR, hair: i === 1 ? '#e8b04a' : '#2a1f2d', beard: i === 2, pose: 'cheer' }, { rot: r }); person(k, up(x + 3, z - 2), { ...FUR, small: 0.62, cut: 'bun' }, { rot: r }); }
}

/** Nobody can read yet. Pointing helps. */
function signs(k: TrackKit): void {
  const post = (x: number, z: number, rot: number, icon: 'arrow' | 'arrowL' | 'arrowR' | 'arrowU' | 'skull' | 'paw' | 'warning' | 'fish', s = 1): void => k.group({ at: up(x, z), rot, scale: s }, () => { k.box(7.4, 6.4, 1.3, { ...stone('#f0dcc4', [0, -0.5, 0], { round: 0.6, rot: [-5, 0, (x * 7) % 5 - 2] }), solid: true }); k.sign({ at: [0, 2.9, 0.98], rot: [-5, 0, (x * 7) % 5 - 2], size: [4.6, 4.6], icon, fg: '#b8482e' }); });
  post(-140.5, 134, 128, 'arrowR'); post(-148, 38, 20, 'skull'); post(-146, -56, 40, 'arrowU', 1.1); post(161, 128, -100, 'arrowR'); post(70, 34, -30, 'warning', 0.9);
  k.deco(() => along([-26, 0, 160.5], [-70, 0, 159], 7, ([x, , z], i) => bone(k, up(x, z), 3 + (i % 3) * 0.6, [8 * Math.sin(i), i * 30, 10 * Math.cos(i * 2)])));
}
