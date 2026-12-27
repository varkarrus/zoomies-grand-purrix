// TIME FLIES, the day after tomorrow. The cats have been put in charge, and look after everybody very well: three meals, a walk, and a cushion each.
import { Vector3 } from 'three';
import type { Hex, Motion, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { Prim, Rot, TrackKit } from '../kit.ts';
import * as T from './time_plan.ts';
import { FUTURE, LAPS, beside, ground, here, points, type P } from './time_plan.ts';
import { anybody, hatchling, person, stroll, type Who } from './time_beasts.ts';
import { CYAN, GOLD, INK, LILAC, PINK, TEAL, WHITE, catRock, flat, gate, glow, hollow, oldTree, shiny, threeSitters } from './time_shapes.ts';

const E = FUTURE, up = (x: number, z: number, lift = 0): V3 => [x, ground(E, x, z) + lift, z], COATS: Hex[] = ['#eef0fa', '#ffd0e0', '#c8f0ec', '#ffe6a8', '#d4ccff'];

export function tomorrow(k: TrackKit, lift: F.Pipe): void { catRock(k, E); oldTree(k, E); gate(k, E); threeSitters(k, E); boulevard(k); express(k); elevator(k, lift); show(k); garden(k); landing(k); garage(k); city(k); traffic(k); walkies(k); homes(k); hatched(k); }

/** And its great-great-great-grandchild, among the judges: see the nest in time_stone.ts. */
function hatched(k: TrackKit): void { k.mover('hatched too', { solid: false, motion: here(E, (t, p, q, c) => { const y = c && F.since(t, c, 'egg') >= 0 ? 107.9 : -300; p.set(7.4, y + 0.5 * Math.abs(Math.sin(t * 4)), -147); q.setFromAxisAngle(new Vector3(0, 1, 0), Math.PI + 0.3 * Math.sin(t * 2)); }), build: () => k.group({ scale: 1.3 }, () => hatchling(k, '#ffb0d8')) }); }

// ---------------------------------------------------------------------------------------------- building blocks

/** What cats ride on. It vacuums as well, but nobody mentions it. Top at y 1.2, looks along +z. */
export function robovac(k: TrackKit, c: Hex = '#f3f2fb', r = 3): void { k.deco(() => { k.cyl(r, 0.9, shiny(c, [0, 0.25, 0], { sides: 18 })); k.cyl(r * 0.8, 0.16, shiny('#5a5470', [0, 1.15, 0], { sides: 14 })); k.torus(r, 0.24, glow(CYAN, [0, 0.55, 0], { seg: 18, sides: 4 })); for (const q of [-1, 1]) k.ball(0.32, glow('#ffffff', [q * r * 0.36, 0.7, r * 0.93], { seg: 7 })); }); }
/** A citizen. Feet at y 0, looks along +z, about 4.6 high. `sit` = on a vacuum cleaner. */
export function robocat(k: TrackKit, i: number): void {
  const c = COATS[i % 5], eye = [CYAN, '#ff7ab0', '#8aff9a', '#ffd84a'][i % 4]; k.deco(() => {
    k.cyl(1.05, 2, shiny(c, [0, 0.35, -0.2], { sides: 7, r2: 0.85 })); k.box(1.1, 0.9, 0.2, flat('#5a5470', [0, 1, 0.68])); k.ball(0.24, glow(eye, [0, 1.45, 0.82], { seg: 4 })); k.add(G.extrude([[-1.25, 0.4], [-0.85, 0], [0.85, 0], [1.25, 0.4], [1.25, 1.5], [0.85, 1.9], [-0.85, 1.9], [-1.25, 1.5]], 2), shiny(c, [0, 2.45, 0.2])); k.box(2, 1.2, 0.14, flat(INK, [0, 2.75, 1.2]));
    for (const q of [-1, 1]) { k.cone(0.6, 1.1, shiny(c, [q * 0.8, 4.2, 0.2], { sides: 4, rot: [0, 45, 0] })); if (i % 3) k.ball(0.27, glow(eye, [q * 0.5, 3.38, 1.24], { seg: 5, scale: [1, 1.2, 0.4] })); else k.tube([[q * 0.5 - 0.26, 3.3, 1.28], [q * 0.5, 3.52, 1.3], [q * 0.5 + 0.26, 3.3, 1.28]], 0.08, glow(eye, undefined, { sides: 3, straight: true, step: 9 })); k.cyl(0.34, 0.6, shiny(c, [q * 0.6, 0, 0.5], { sides: 5 })); }
    k.tube([[0, 0.9, -1], [0, 1.4, -1.9], [0, 2.8, -2], [0, 3.6, -1.6]], 0.17, flat('#8a84a8', undefined, { sides: 4, straight: true, step: 1.4 })); k.ball(0.34, glow(eye, [0, 3.7, -1.5], { seg: 4 })); k.cyl(0.06, 0.8, flat('#8a84a8', [0, 4.3, 0.1], { sides: 4 })); k.ball(0.2, glow(PINK, [0, 5.1, 0.1], { seg: 4 }));
  });
}
const cat = (k: TrackKit, i: number, at: V3, rot: Rot = 0, scale = 1): void => { const n = i % 15, key = `robocat${n}`; k.prop(key, () => robocat(k, n)); k.place(key, { at, rot, scale, solid: false }); };
const leash = (k: TrackKit, a: V3, b: V3, c: Hex): void => { k.tube([a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.5, (a[2] + b[2]) / 2], b], 0.09, flat(c, undefined, { sides: 4 })); };
const pet = (i: number, o: Who = {}): Who => anybody(i, { collar: ([PINK, CYAN, GOLD, '#8aff9a'] as Hex[])[i % 4], ...o });

/** A lovely home: cushion, television, a bowl with a name on it, and a view. The door is not even locked. */
export function cage(k: TrackKit, at: V3, rot: number, i: number, o: { name: string; says: string; what?: 'tv' | 'swing' | 'nap' }): void {
  k.group({ at, rot }, () => { const R = 6.4, H = 9.5;
    k.cyl(R + 0.6, 1.4, { mat: 'white', at: [0, -0.4, 0], sides: 28 }); k.cyl(R - 0.2, 0.3, { mat: 'cushion', at: [0, 0.95, 0], sides: 24 }); k.torus(R + 0.5, 0.2, glow(CYAN, [0, 0.9, 0], { seg: 30, sides: 5, solid: false }));
    k.deco(() => { for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); k.tube([[x * R, 1, z * R], [x * R, H, z * R], [x * R * 0.72, H + 2.8, z * R * 0.72], [0, H + 4, 0]], 0.17, shiny('#ffd890', undefined, { sides: 4, step: 2.6 })); } for (const y of [4.8, H]) k.torus(R, 0.2, shiny('#ffd890', [0, y, 0], { seg: 30, sides: 5 })); k.torus(0.9, 0.24, shiny('#ffd890', [0, H + 5, 0], { seg: 14, sides: 5, rot: [90, 0, 0] })); });
    k.blocker(12.4, 13, 12.4, { at: [0, 0, 0] }); const what = o.what ?? 'tv';
    if (what === 'tv') { k.cyl(1.6, 1.8, flat(TEAL, [-1.4, 1.2, 0.4], { sides: 12 })); person(k, [-1.4, 0.7, 0.4], pet(i, { pose: 'sit', left: [0.8, 3.9, 1.6] }), { rot: 50 }); k.box(0.8, 2.6, 3.4, { ...shiny('#5a5470', [3.4, 1.4, 1.4], { rot: [0, 28, 0] }), solid: false }); k.box(0.2, 2, 2.8, { ...glow('#bfe8ff', [2.94, 1.7, 1.18], { rot: [0, 28, 0] }), solid: false }); }
    else if (what === 'swing') { k.deco(() => { for (const q of [-1, 1]) k.tube([[q * 1.4, H + 2.4, 0], [q * 1.4, 3, 0]], 0.1, flat(WHITE, undefined, { sides: 4, straight: true, step: 9 })); k.box(3.6, 0.3, 1.5, flat(PINK, [0, 2.8, 0])); }); person(k, [0, 0.8, 0], pet(i, { pose: 'sit', left: [1.4, 6, 0.3], right: [-1.4, 6, 0.3] }), {}); }
    else person(k, [1.2, 1.1, 2.6], pet(i, { pose: 'lie' }), { rot: 24 });
    k.cyl(1.1, 0.7, shiny(PINK, [2.6, 1.2, 3.8], { sides: 14, r2: 0.85, solid: false })); k.ball(0.8, flat('#e8a84a', [2.6, 1.6, 3.8], { seg: 8, squash: 0.5, solid: false }));
    k.group({ at: [-2.2, 0, 7.4], rot: [-12, 0, 0] }, () => { k.box(6.4, 3.4, 0.4, shiny('#f3f2fb', [0, 0.6, -0.3], { round: 0.15 })); k.sign({ at: [0, 2.3, 0.02], size: [6, 3], text: `${o.name}\n${o.says}`, font: 'pixel', fg: '#4a3f8a' }); }); });
}

// -------------------------------------------------------------------------------------------------- the road up

/** Pillars under everything that is up in the air, wide at the foot, and none where another road runs. */
function pillars(k: TrackKit, list: P[], every: number, skip: (x: number, z: number) => boolean = () => false): void { const f = k.curve(points(E, list), { step: 2 }).frames; for (let i = Math.round(every / 4); i < f.length; i += Math.round(every / 2)) { const q = f[i], y = ground(E, q.pos.x, q.pos.z) - 1, h = q.pos.y - y - 1; if (h < 5 || skip(q.pos.x, q.pos.z)) continue; k.lathe([[4.2, 0], [2.2, 3], [1.5, h * 0.4], [1.5, h * 0.72], [2.4, h - 2.4], [q.w * 0.8, h]], { mat: 'white', at: [q.pos.x, y, q.pos.z], sides: 14, surf: 'slick' }); k.torus(1.75, 0.3, glow(CYAN, [q.pos.x, y + h * 0.56, q.pos.z], { seg: 16, sides: 5, solid: false })); } }

export function boulevard(k: TrackKit, back = false): void {
  pillars(k, LAPS.future.ramp, 30, (x, z) => (Math.abs(x - 20) < 26 && Math.abs(z - 20) < 22) || x > 70); const f = k.curve(points(E, LAPS.future.ramp), { step: 2 }).frames;
  const over = (i: number, text: string, fg: Hex, h = 4.6): void => { const q = f[i], a = Math.atan2(q.tan.x, q.tan.z) * 180 / Math.PI; k.group({ at: [q.pos.x, q.pos.y, q.pos.z], rot: back ? a : a + 180 }, () => { const w = q.w + 2.2; k.deco(() => k.tube([[-w, -1, 0], [-w - 0.6, 7, 0], [-w * 0.8, 12.6, 0], [0, 14.6, 0], [w * 0.8, 12.6, 0], [w + 0.6, 7, 0], [w, -1, 0]], 0.6, { mat: 'white', sides: 9 })); k.deco(() => k.tube([[-w * 0.8, 13.4, 0], [0, 15.4, 0], [w * 0.8, 13.4, 0]], 0.24, glow(fg, undefined, { sides: 5 }))); k.sign({ at: [0, 11, 0.5], size: [13, h], text, font: 'pixel', fg: '#ffffff', bg: '#3a2f7a', border: fg, shape: 'round', glow: 0.55 }); }); };
  if (back) { over(26, 'MIND THE\nPAST', PINK); over(72, 'LIGHTS OUT AT NINE', CYAN, 3.4); over(116, 'OLD ROCK', LILAC, 3); } else { over(13, 'HAVE YOU WALKED\nYOUR HUMAN TODAY?', PINK); over(72, 'HUMANS ON A LEASH', CYAN, 3.4); over(116, 'OLD ROCK', LILAC, 3); over(151, 'SKY LIFT', CYAN, 3.4); }
  // those who live along the way. Everybody has come out to see something without wheels, brushes or a battery
  const g = new Rng('crowd'); for (let i = 20; i < 160; i += 5) { const q = f[i]; if (!q || (q.pos.x > -8 && q.pos.x < 48 && q.pos.z > 0) || i % 25 < 5 || i === 30) continue; const s = i % 2 ? 1 : -1, R = q.w + 3; const at: V3 = [q.pos.x + q.right.x * s * R, q.pos.y - 0.2, q.pos.z + q.right.z * s * R], a = Math.atan2(-q.right.x * s, -q.right.z * s) * 180 / Math.PI; k.group({ at, rot: a + g.range(-14, 14) }, () => { k.deco(() => { k.cyl(3, 0.7, shiny('#e4e0f8', [0, -0.75, 0], { sides: 16 })); k.cone(2.2, 2.4, glow(CYAN, [0, -1, 0], { sides: 12, rot: [180, 0, 0] })); }); cat(k, i, [s * 0.9, 0, 0]); if (i % 3 === 0) { person(k, [-1.9 * s, 0, -0.2], pet(i, { pose: i % 2 ? 'cheer' : 'stand', small: 0.8 }), {}); k.deco(() => leash(k, [s * 0.9 + (s > 0 ? -0.9 : 0.9), 1.5, 0.4], [-1.9 * s, 4, 0.3], PINK)); } }); }
}

/** The inner lane is for those who are in a hurry and have a battery. */
export const EXPRESS: P[] = [[-66.4, 139.4, 6.6, 4.2], [-77.2, 131.8, 8.7, 4.4], [-84, 121, 11.2, 5], [-85, 104, 14.6, 5], [-83, 82, 18.8, 5], [-80, 60, 23, 5], [-77, 38, 27.6, 5], [-73, 18, 31.8, 5], [-69, 0, 35.2, 5], [-62, -14, 37.2, 4.6]];
export function expressLane(k: TrackKit): void { k.road(points(E, EXPRESS), { mat: 'runway', side: 'white', thick: 0.9, step: 1.6, curb: 'edge', curbH: 0.35, curbW: 0.6 }); k.sweep(points(E, [[-83.2, 123.8, 10.6, 5], ...EXPRESS.slice(2, 6)]), (q) => [[-q.w - 1, -0.6], [-q.w - 1, 6.4], [-q.w - 0.6, 6.4], [-q.w - 0.6, -0.6]], { mat: 'glass', tint: '#c8f4ff', step: 3, smooth: false, surf: 'slick' }); /* glass, so that nobody leaps across from the boulevard */ }
export function express(k: TrackKit, back = false): void {
  pillars(k, EXPRESS.slice(1), 34); const way = k.curve(points(E, EXPRESS.slice(1, -1)), { step: 1 }).frames, L = way.length - 1;
  for (let i = 0; i < 3; i++) k.mover(`commuter${i}`, { solid: false, avoid: 3, hazard: { kind: 'spin', radius: 1.8 }, motion: here(E, (t, p, q) => { const s = L - (((t + 60) * 8 + i * (L / 3)) % L), f = way[Math.min(L, Math.floor(s))]; p.copy(f.pos).addScaledVector(f.right, (i % 2 ? 1 : -1) * 3); q.setFromAxisAngle(new Vector3(0, 1, 0), Math.atan2(-f.tan.x, -f.tan.z)); }), build: () => { robovac(k, COATS[i], 2.1); k.group({ at: [0, 1.2, 0], scale: 0.8 }, () => robocat(k, i * 7 + 1)); } });
  for (const i of [30, 54, 80, 104]) { const f = way[Math.min(L, i)]; k.sign({ at: [f.pos.x, f.pos.y + 0.08, f.pos.z], rot: [-90 + Math.atan2(f.tan.y, Math.hypot(f.tan.x, f.tan.z)) * -57.3, Math.atan2(f.tan.x, f.tan.z) * 57.3 + (back ? 0 : 180), 0], size: [4.4, 4.4], icon: 'arrowU', fg: CYAN }); }
  if (!back) k.group({ at: [-94, 11, 123], rot: 60 }, () => { k.cyl(0.4, 6, shiny('#e4e0f8', [0, -1, 0], { sides: 8 })); k.sign({ at: [0, 6, 0.3], size: [7.6, 3.2], text: 'EXPRESS\nVACUUMS ONLY', font: 'pixel', fg: '#ffffff', bg: '#3a2f7a', border: CYAN, shape: 'round', glow: 0.5 }); });
}

/** The glass lift has no cabin. It has you. */
export function elevator(k: TrackKit, lift: F.Pipe, back = false): void {
  k.deco(() => { for (let i = 0; i <= 13; i++) { const q = lift.at(1 + (lift.length - 2) * (i / 13), 0, 0); k.group({ at: q.at, rot: q.rot }, () => k.torus(T.LIFT_R + 0.5, i % 13 === 0 ? 0.9 : 0.42, { ...(i % 13 === 0 ? { mat: 'white' } : glow([CYAN, PINK, LILAC][i % 3])), at: [0, T.LIFT_R, 0], rot: [90, 0, 0], seg: 26, sides: 4 })); } });
  for (let i = 0; i < 6; i++) { const q = lift.at(9 + i * 14, 0, 0.12); k.group({ at: q.at, rot: q.rot }, () => k.sign({ at: [0, 0, 0], rot: [-90, back ? 0 : 180, 0], size: [5.4, 5.4], icon: 'arrowU', fg: i % 2 ? PINK : CYAN })); }
  for (const [y, r] of [[40, 8], [64, 5], [88, 5]] as const) k.lathe([[3.4, 0], [2, 4], [2, 20], [r * 0.6, 24]], { mat: 'white', at: [82, y - 9, -110 - (y - 40) * 0.12], sides: 14 });
}

/** The big day: Best Human in Show, on the highest platform of a scratching post that keeps the whole town in shape. */
export function show(k: TrackKit, title = 'BEST HUMAN IN SHOW'): void {
  const c: V3 = [20, 107.4, -132]; k.cyl(6, 104, { mat: 'sisal', at: [c[0], 3, c[2]], sides: 20 }); for (const y of [34, 62, 90]) { k.cyl(11, 1.6, { mat: 'cushion', at: [c[0], y, c[2]], sides: 24 }); for (let i = 0; i < 3; i++) cat(k, i + Math.round(y), [c[0] + Math.sin(i * 2.1 + y) * 8.4, y + 1.6, c[2] + Math.cos(i * 2.1 + y) * 8.4], (i * 2.1 + y) * 57.3); }
  k.lathe([[6, 0], [9, 4], [21, 7.4], [22, 9]], { mat: 'white', at: [c[0], c[1] - 9, c[2]], sides: 30 }); k.cyl(22, 0.5, { mat: 'runner', at: c, sides: 34 }); k.torus(22, 0.5, glow(PINK, c, { seg: 40, sides: 6, solid: false }));
  k.cyl(19.2, 8.4, { mat: 'glass', tint: '#c8f4ff', at: [c[0], c[1] + 0.5, c[2]], sides: 34, open: true, surf: 'slick' }); k.torus(19.2, 0.2, glow(PINK, [c[0], c[1] + 8.9, c[2]], { seg: 34, sides: 4, solid: false })); // please do not touch the winners, and do not run across the stage either
  k.group({ at: [c[0], c[1] + 0.5, c[2]], rot: 180 }, () => { // the steps, and the three who have been brushed since six o'clock
    for (const [x, h, n, i] of [[0, 4.4, '1', 7], [-6.4, 3, '2', 4], [6.4, 2, '3', 14]] as const) { k.box(6, h, 5, { mat: 'white', at: [x, 0, 0], round: 0.4 }); k.sign({ at: [x, h * 0.5, 2.56], size: [2.4, 2.2], text: n, font: 'display', fg: PINK }); person(k, [x, h, 0], pet(i, { pose: n === '3' ? 'stand' : 'cheer', cut: (['curls', 'long', 'bun'] as const)[Number(n) - 1] }), { scale: 1.12 }); k.deco(() => { k.cyl(0.9, 0.2, shiny([GOLD, '#d8dce8', '#d89a5a'][Number(n) - 1], [x + 0.8, h + 4.6, 1.15], { sides: 12, rot: [90, 0, 0] })); for (const q of [-1, 1]) k.box(0.5, 1.8, 0.1, flat(PINK, [x + 0.8 + q * 0.4, h + 2.8, 1.2], { rot: [0, 0, q * 12] })); }); }
    k.deco(() => { k.tube([[-13, 0, -4], [-12, 9, -4], [0, 14, -4], [12, 9, -4], [13, 0, -4]], 0.8, { mat: 'white', sides: 9 }); for (let i = 0; i < 15; i++) { const a = Math.PI * (i + 0.5) / 15; k.ball(0.62, glow([PINK, CYAN, GOLD][i % 3], [-Math.cos(a) * 12.4, 1 + Math.sin(a) * 13, -3.1], { seg: 7 })); } }); k.sign({ at: [0, 15.6, -3.4], size: [22, 5.4], text: title, font: 'display', fg: '#ffffff', bg: '#d83a86', border: '#ffe08a', shape: 'round', glow: 0.5 });
    for (let i = 0; i < 3; i++) { k.box(4, 2.4, 2, { mat: 'white', at: [-9 + i * 4.4, 0, 11], rot: [0, 8 - i * 8, 0] }); cat(k, i * 3 + 1, [-9 + i * 4.4, 0.8, 9.4], 180); k.sign({ at: [-9 + i * 4.4, 4.6, 12.1], size: [2.6, 2], text: ['10', '10', '9 1/2'][i], font: 'display', fg: INK, bg: '#ffffff', border: PINK }); }
  });
  k.star('judge', 'robot1', { at: [c[0] + 12, c[1] + 0.6, c[2] - 11], rot: 200, act: 'point', scale: 1.5 });
  // grandstand on the outer side of the deck, where one would otherwise fly out of the bend
  const f = k.curve(points(E, LAPS.future.deck), { step: 2 }).frames; for (let i = 14; i < f.length - 14; i += 3) { const q = f[i], a = Math.atan2(-q.right.x, -q.right.z) * 180 / Math.PI; for (const row of [0, 1]) { const R = q.w + 3 + row * 3.2, at: V3 = [q.pos.x + q.right.x * R, q.pos.y + 0.3 + row * 1.8, q.pos.z + q.right.z * R]; if (row === 0 || i % 2) cat(k, i + row * 5, at, a + (i % 3) * 8 - 8, 0.95); } }
  k.sweep(points(E, LAPS.future.deck).slice(1, -1), (q) => [[0.8, -2.5], [0.8, 0.3], [4.6, 0.3], [4.6, 2.1], [8, 2.1], [8, 5.4], [8.7, 5.4], [8.7, -2.5]].map(([x, y]) => [q.w + x, y] as [number, number]), { mat: 'white', step: 3, smooth: false, surf: 'slick' });
  k.sweep(points(E, LAPS.future.deck).slice(0, 7), (q) => [[8.8, -1], [8.8, 21], [9.2, 21], [9.2, -1]].map(([x, y]) => [q.w + x, y] as [number, number]), { mat: 'glass', tint: '#c8f4ff', step: 4, smooth: false, surf: 'slick' }); // whoever leaves the lift too fast slides along it
  for (const [i, w] of [[8, 1], [44, 2], [80, 3]] as const) { const q = f[Math.min(f.length - 1, i)]; k.deco(() => k.lathe([[0.4, 0], [3, 2], [5, 8], [6.4, 9]], { mat: 'white', at: [q.pos.x, q.pos.y - 10.2, q.pos.z], sides: 16 })); k.deco(() => k.cone(3.6, 9, glow([CYAN, PINK, LILAC][w - 1], [q.pos.x, q.pos.y - 9.6, q.pos.z], { sides: 14, rot: [180, 0, 0] }))); }
}

/** Where humans go to be let off the leash. Everything is soft, somebody is always watching, and at five there is soup. */
export function garden(k: TrackKit, back = false): void {
  const f = k.curve(points(E, LAPS.future.garden), { step: 2 }).frames, g = new Rng('garden'), silk: Hex[] = ['#ffb0d0', '#b8f0e4', '#ffe6a0', '#cfc4ff', '#ffc8a8'];
  k.sweep(points(E, LAPS.future.garden), [[-19, -0.6], [-17, 0], [-9, -0.1]], { mat: 'cushion', tint: '#d4c8ff', step: 3 }); k.sweep(points(E, LAPS.future.garden), [[9, -0.1], [17, 0], [19, -0.6]], { mat: 'cushion', tint: '#d4c8ff', step: 3 }); k.sweep(points(E, LAPS.future.garden), [[19, -0.6], [15, -4.4], [0, -7], [-15, -4.4], [-19, -0.6]], { mat: 'white', step: 4, caps: true });
  for (let i = 4; i < f.length - 5; i += 5) { const q = f[i]; k.deco(() => { k.lathe([[3.6, 0], [4.2, 1.2], [2, 2.4]], { mat: 'white', at: [q.pos.x, q.pos.y - 9, q.pos.z], sides: 16 }); if (i % 2 === 0) k.cone(3.2, 11, glow(i % 4 ? CYAN : PINK, [q.pos.x, q.pos.y - 9, q.pos.z], { sides: 14, rot: [180, 0, 0] })); }); }
  let n = 0; for (let i = 3; i < f.length - 3; i += back ? 4 : 3) for (const s of [-1, 1]) { const q = f[i], R = q.w + g.range(4.4, 7), j = n++; const at: V3 = [q.pos.x + q.right.x * s * R, q.pos.y - 0.2, q.pos.z + q.right.z * s * R], a = Math.atan2(-q.right.x * s, -q.right.z * s) * 180 / Math.PI; k.group({ at, rot: a }, () => { const w = j % 4;
    if (w === 0) { k.box(6.4, 1.9, 4.6, { ...flat(silk[j % 5], [0, 0, 0], { round: 0.9 }), surf: 'soft' }); person(k, [0.4, 1.7, 2.8], pet(j, { pose: 'lie' }), { rot: 0 }); cat(k, j, [-3.9, 0, 0.6], 60, 0.9); }
    else if (w === 1) { k.ball(2.4, { mat: 'cushion', tint: silk[j % 5], at: [0, 2, 0], seg: 14, surf: 'soft' }); k.ball(1.5, { mat: 'cushion', tint: silk[(j + 2) % 5], at: [2.9, 1.2, 1.4], seg: 12, surf: 'soft' }); person(k, [-2.4, 0, 1.4], pet(j, { pose: 'cheer', small: 0.85 }), { rot: 20 }); }
    else if (w === 2) { k.box(5, 1.6, 4, { ...flat(silk[(j + 1) % 5], [0, 0, 0], { round: 0.75 }), surf: 'soft' }); person(k, [0, -0.6, 0], pet(j, { pose: 'sit' }), {}); cat(k, j + 2, [3.4, 0, 0.4], -30, 0.9); k.deco(() => leash(k, [2.6, 1.7, 0.7], [0.2, 4.2, 0.4], CYAN)); }
    else { k.cyl(3, 1, shiny('#ffffff', [0, -0.2, 0], { sides: 18 })); k.deco(() => { k.cyl(2.7, 0.2, flat('#e8a860', [0, 0.72, 0], { sides: 18 })); for (let v = 0; v < 6; v++) k.ball(0.6, flat(v % 2 ? '#ff8a5a' : '#8ac85a', [Math.sin(v * 2.4) * 1.7, 1, Math.cos(v * 2.4) * 1.7], { seg: 6 })); }); } }); }
  const q = f[back ? f.length - 16 : 9], a = Math.atan2(q.tan.x, q.tan.z) * 180 / Math.PI; k.group({ at: [q.pos.x, q.pos.y, q.pos.z], rot: back ? a : a + 180 }, () => { k.deco(() => k.tube([[-11.5, -0.6, 0], [-11, 10, 0], [0, 14, 0], [11, 10, 0], [11.5, -0.6, 0]], 0.9, { mat: 'cushion', sides: 9 })); k.sign({ at: [0, 12, 1], size: [15, 4.4], text: back ? 'HUMAN PLAYGROUND\nBEDTIME IS AT EIGHT' : 'HUMAN PLAYGROUND\nPLEASE SUPERVISE', font: 'pixel', fg: '#ffffff', bg: '#3a2f7a', border: PINK, shape: 'round', glow: 0.5 }); });
  k.star('nurse', 'robot3', { at: [f[24].pos.x + f[24].right.x * 12, 84, f[24].pos.z + f[24].right.z * 12], rot: -90, act: 'dance' });
}

/** The last bit of the way is a landing strip, for bowls and for you. */
function landing(k: TrackKit): void {
  const f = k.curve(points(E, LAPS.future.runway), { step: 2 }).frames; k.deco(() => { for (let i = 1; i < f.length - 2; i += 3) { const q = f[i], a = Math.atan2(q.tan.x, q.tan.z) * 180 / Math.PI; k.box(0.9, 0.1, 3, glow('#fff6c8', [q.pos.x, q.pos.y + 0.02, q.pos.z], { rot: [0, a, 0] })); for (const s of [-1, 1]) k.ball(0.55, glow(s > 0 ? CYAN : PINK, [q.pos.x + q.right.x * s * (q.w + 1.6), q.pos.y + 0.5, q.pos.z + q.right.z * s * (q.w + 1.6)], { seg: 8 })); } });
  k.sign({ at: [f[8].pos.x, 0.9, f[8].pos.z], rot: [-90, 100 + 180, 0], size: [15, 8], text: 'CAT', font: 'display', fg: '#ffffff' });
  for (const [x, z, i] of [[34, 94, 2], [44, 96, 9]] as const) if (beside(E, x, z) > 2) cat(k, i, up(x, z), 200); k.sign({ at: up(20, 104, 5), rot: [0, 190, 0], size: [15, 6], text: 'LAST LAWN ON EARTH\nPLEASE JUST LOOK', font: 'pixel', fg: '#4a3f8a', bg: '#f4f6ff', border: CYAN, shape: 'round', double: true }); for (const q of [-1, 1]) k.cyl(0.3, 5, shiny('#e4e0f8', up(20 + q * 5, 104 - q * 0.9), { sides: 7 }));
}

/** The same hump and the same hollow, and this time it is where the vacuum cleaners sleep. */
export function garage(k: TrackKit, back = false): void {
  hollow(k, points(E, LAPS.mound).map(({ p }) => ({ p })), { half: 11, high: 13.2, thick: 6.6, skin: { mat: 'stone', tint: '#d8d4ea' }, lining: { mat: 'white' }, lumps: 22, seed: 'cave' });
  const f = k.curve(points(E, LAPS.mound), { step: 2 }).frames; for (let i = 3; i < f.length - 2; i += 4) { const q = f[i], a = Math.atan2(q.tan.x, q.tan.z) * 180 / Math.PI; k.group({ at: [q.pos.x, q.pos.y, q.pos.z], rot: a }, () => { k.deco(() => k.tube(Array.from({ length: 13 }, (_, j) => { const w = Math.PI * (j + 0.5) / 13; return [-Math.cos(w) * 10.6, Math.sin(w) ** 0.72 * 12.7, 0] as V3; }), 0.22, glow([CYAN, PINK, LILAC][i % 3], undefined, { sides: 4, straight: true, step: 2.6 }))); for (const s of [-1, 1]) { k.group({ at: [s * 9.3, 0.2, 3], rot: s * -90 }, () => { robovac(k, COATS[(i + s + 5) % 5], 1.7); k.deco(() => { k.box(2.4, 2.6, 0.6, shiny('#e4e0f8', [0, 0, -1.7])); k.ball(0.24, glow(i % 2 ? '#8aff9a' : '#ffb04a', [0.7, 2.1, -1.35], { seg: 6 })); }); if ((i + s) % 3 === 0) cat(k, 3 * i, [0, 1.3, 0], 0, 0.8); }); } }); }
  k.light([132, 9, 92], '#8fe8ff', { radius: 24, intensity: 1 }); k.light([149, 9, 110], '#ffa0d8', { radius: 24, intensity: 1 });
  if (!back) k.group({ at: [106.4, 0, 101.4], rot: -70 }, () => { k.cyl(0.35, 5, shiny('#e4e0f8', [0, -0.5, 0], { sides: 8, solid: false })); k.sign({ at: [0, 5.4, 0.4], size: [8.4, 3.4], text: 'SHHH\nCHARGING CATS', font: 'pixel', fg: '#ffffff', bg: '#3a2f7a', border: CYAN, shape: 'round', glow: 0.4 }); });
}

/** Towers with ears, all the way to the hills. */
export function city(k: TrackKit, far = 34): void {
  const g = new Rng('city'), tower = (x: number, z: number, h: number, r: number, i: number): void => k.group({ at: [x, ground(E, x, z) - 4, z], rot: Math.atan2(-x, -z) * 180 / Math.PI }, () => k.deco(() => {
    const c = (['#f3f2fb', '#e0d8ff', '#ffe4f0', '#d8f4f4'] as Hex[])[i % 4]; k.lathe([[r * 1.7, 0], [r, h * 0.16], [r * 0.86, h * 0.6], [r * 1.18, h * 0.78], [r * 1.24, h * 0.9], [r * 0.9, h]], { mat: 'white', tint: c, sides: 10 }); k.ball(r * 0.9, { mat: 'white', tint: c, at: [0, h, 0], seg: 8, part: 0.5, squash: 0.5 }); for (const q of [-1, 1]) k.cone(r * 0.42, r * 0.85, { mat: 'white', tint: c, at: [q * r * 0.52, h + r * 0.24, 0], sides: 4, rot: [0, 45, 0] });
    for (const q of [-1, 1]) k.ball(r * 0.2, glow(i % 2 ? CYAN : '#ffd84a', [q * r * 0.5, h * 0.9, r * 1.16], { seg: 7, scale: [1, 1.3, 0.3] })); for (let j = 0; j < 3; j++) k.cyl(r * (1.03 - 0.03 * j), r * 0.12, { ...glow([PINK, CYAN, LILAC][(i + j) % 3], [0, h * (0.24 + j * 0.12), 0], { sides: 9 }), open: true } as Prim); if (i % 3 === 0) k.cyl(r * 2.2, r * 0.22, { mat: 'white', tint: c, at: [0, h * 0.68, 0], sides: 14 });
  }));
  for (let i = 0; i < far; i++) { const a = i / far * Math.PI * 2 + g.range(-0.05, 0.05), R = i % 2 ? g.range(215, 260) : g.range(300, 390), x = Math.sin(a) * R, z = Math.cos(a) * R; if (T.toRiver(x, z) < 26) continue; tower(x, z, g.range(60, 130) * (i % 2 ? 0.75 : 1.35), g.range(8, 13), i); }
  for (const [x, z, h, i] of [[-30, 60, 0, 0], [-176, 120, 52, 1], [-178, 10, 66, 2], [178, -40, 74, 3], [170, 178, 50, 4], [40, 196, 58, 5], [-60, 200, 64, 6], [-30, -196, 88, 7], [150, -170, 96, 8]] as const) if (h) tower(x, z, h, 8 + (i % 3) * 1.5, i);
}

/** The sky is full of bowls. */
export function traffic(k: TrackKit): void {
  for (let i = 0; i < 9; i++) { const R = 110 + (i % 3) * 34, y = 58 + (i % 4) * 17, w = (i % 2 ? 1 : -1) * (0.09 + 0.012 * i), m: Motion = here(E, (t, p, q) => { const a = t * w + i * 2.4; p.set(Math.sin(a) * R, y + 3 * Math.sin(a * 3), Math.cos(a) * R - 20); q.setFromAxisAngle(new Vector3(0, 1, 0), a + (w > 0 ? Math.PI / 2 : -Math.PI / 2)); }); k.mover(`bowl${i}`, { solid: false, castShadow: false, motion: m, build: () => k.deco(() => { const c = COATS[(i + 1) % 5]; k.lathe([[2.4, 0], [5, 1.4], [4.4, 3], [3.8, 3], [3.4, 2]], shiny(c, undefined, { sides: 14 })); k.torus(4.9, 0.25, glow(i % 2 ? PINK : CYAN, [0, 1.4, 0], { seg: 14, sides: 4 })); k.ball(3.3, { mat: 'glass', at: [0, 2.4, 0], seg: 12, part: 0.5 }); k.group({ at: [0, 1.6, 0.6], scale: 0.62 }, () => robocat(k, i * 5 + 2)); }) }); }
}

/** Morning, noon and evening: once round the last tree. */
export function walkies(k: TrackKit): void {
  ([[[60, 0, 163], [16, 0, 163], 5.5, 2], [[126, 0, 165], [78, 0, 166], 5, 8], [[-8, 0, 137], [-22, 0, 137], 2, 5]] as [V3, V3, number, number][]).forEach(([a, b, v, i], n) => { const walk = stroll(a, b, v, i * 4); k.mover(`walkies${i}`, { solid: false, motion: here(E, (t, p, q) => { walk(t, p, q); p.y = Math.max(p.y * 0.3, 0) + ground(E, p.x, p.z) + 0.1; }), build: () => { robovac(k, COATS[n], 2.6); if (n) k.group({ at: [0, 1.25, 0] }, () => robocat(k, i)); else k.star('walker', 'robot2', { at: [0, 1.25, 0], act: 'sit' }); for (const s of n === 1 ? [-1, 1] : [0.4]) { person(k, [s * 2.4, 0, -6.4 + Math.abs(s)], pet(i + (s > 0 ? 3 : 0), { pose: 'walk', small: s < 0 ? 0.7 : 1 }), {}); k.deco(() => leash(k, [0, 2.4, -0.6], [s * 2.4, s < 0 ? 3.5 : 4.9, -5.9 + Math.abs(s)], s < 0 ? CYAN : PINK)); } } }); });
}

export function homes(k: TrackKit): void {
  cage(k, up(38, 131), 0, 5, { name: 'DORIS', says: 'LIKES: NAPS', what: 'nap' }); cage(k, up(66, 129), 10, 9, { name: 'KEVIN', says: 'HAS HAD DINNER', what: 'tv' }); cage(k, up(96, 131), -8, 16, { name: 'BOB AND BOB', says: 'A PAIR', what: 'swing' });
  k.group({ at: up(6, 169), rot: 170 }, () => { for (const q of [-1, 1]) k.cyl(0.4, 7, shiny('#e4e0f8', [q * 6, -0.6, 0], { sides: 8 })); k.sign({ at: [0, 7.6, 0.3], size: [15, 5], text: 'ADOPT A HUMAN\nTHEY ARE HOUSE-TRAINED', font: 'pixel', fg: '#ffffff', bg: '#3a2f7a', border: PINK, shape: 'round', glow: 0.5 }); });
}
