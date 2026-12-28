// ONCE UPON A TAIL, part 13: chapters six to eight. The ogre's yard on top of his rock, the ogre in it (taller every time), the lion he turns into, his roofs, and the mouse hole.
import { Euler } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import { clamp, lerp, mod } from '../../core/math.ts';
import * as F from '../feats.ts';
import { curve } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { LAP, LEAD, leaf, spring, TALE } from './west_book.ts';
import { CREAM, DARK, GOLD, INK, PURPLE, RUST } from './west_look.ts';
import { arc, flat, HOLE, page, RAD, ROOF, told, WALL, Y } from './west_plan.ts';
import { cowboot, hat, star } from './west_town.ts';
import { bones, cactus, lantern, post, stone, tuft } from './west_props.ts';

/** Where he stands: on a soap box outside the bend of his roofs, straight ahead of whoever comes up the wall. The middle of the ring would hide him: one runs past that with one's eyes on the tiles. */
export const PODIUM: V3 = [274, Y.yard, -64];
const BOX = 5;
/** The front of the barn with the mouse hole in it: its place and the way one runs in. */
export const BARN = { at: [224.6, Y.yard, -40] as V3, rot: 60, w: 18, d: 17, h: 9 } as const;
const SKIN: Hex = '#8fd84a', SKIN2: Hex = '#74b83c', TROUSER: Hex = '#2f7fd8';

/** The house under the roofs: a wall on either side of it, in boards, with a window wherever there is room for one. */
function house(k: TrackKit): void {
  const P = ROOF.slice(1).map((p) => ({ p })), path = k.curve(P, { step: 2 }), y = Y.yard;
  for (const q of [-1, 1]) k.sweep(P, (f) => { const h = Math.max(0.2, f.pos.y - y - 0.6), r: [number, number][] = [[q * 5.6, -h - 0.8], [q * 5.6, -0.6]]; return q > 0 ? r.reverse() : r; }, { mat: 'boards', smooth: false, step: 2 });
  k.deco(() => {
    for (const q of [-1, 1]) k.sweep(P, () => { const r: [number, number][] = [[6.9, -1.7], [6.9, 0.32], [7.5, 0.32], [7.5, -1.7]]; return q > 0 ? r : r.map(([a, b]): [number, number] => [-a, b]).reverse(); }, { mat: 'beam', smooth: false, step: 2 });
    let d = 0; for (const f of path.frames) { if (f.s < d || f.pos.y < y + 7) continue; d = f.s + 9; const yaw = Math.atan2(f.right.x, f.right.z) / RAD; for (const q of [-1, 1]) { const at: V3 = [f.pos.x + f.right.x * q * 5.65, y + 2.2, f.pos.z + f.right.z * q * 5.65]; k.group({ at, rot: yaw + (q > 0 ? 0 : 180) }, () => { k.box(3.6, 3.9, 0.3, flat(CREAM, [0, 0, 0])); k.box(2.9, 3.2, 0.3, { mat: 'glow', tint: '#ffb84a', at: [0, 0.35, 0.1] }); k.box(0.22, 3.2, 0.3, flat(CREAM, [0, 0.35, 0.2])); k.box(2.9, 0.22, 0.3, flat(CREAM, [0, 1.8, 0.2])); }); } }
  });
  // the gable one leaps from, and the plank that says so
  { const [x, , z] = ROOF[ROOF.length - 1]; k.group({ at: [x, y, z + 0.2], rot: -8 }, () => { k.box(11.4, Y.roof - y - 1.4, 0.5, { mat: 'boards', at: [0, 0, -0.4] }); k.deco(() => { k.box(5, 6.4, 0.3, flat(DARK, [0, 0.2, 0])); k.box(4.2, 5.8, 0.3, { mat: 'glow', tint: '#ffb84a', at: [0, 0.2, 0.1] }); }); }); }
  // chimneys, on the inner side, where they hide nobody
  for (const a of [150, 104]) { const p = arc([234, -18], 26.8, a, a, 0, 0, 1)[0]; k.deco(() => { k.box(2.6, 16, 2.6, { mat: 'rock', at: [p[0], y, p[2]], rot: a }); k.box(3.2, 0.7, 3.2, flat(DARK, [p[0], y + 16, p[2]], { rot: a })); for (let i = 0; i < 4; i++) k.ball(1.1 + i * 0.55, { mat: 'paint', tint: '#e8dcf0', at: [p[0] + i * 1.3, y + 18.6 + i * 2.7, p[2] - i * 0.8], seg: 7 }); }); }
}

/** One ogre. He is fond of his boots, wears two sprays at his belt, and has not been asked how he is for a very long time. Feet at the origin, looks towards +z; 11 high. */
export function ogre(k: TrackKit, o: { sit?: boolean } = {}): void {
  const up = o.sit ? -2.5 : 0;
  k.deco(() => {
    for (const q of [-1, 1]) {
      if (o.sit) { k.tube([[q * 1.2, 1.3, 0], [q * 1.7, 1.4, 2.4], [q * 2, 1.2, 4.6]], 1.05, { ...flat(TROUSER, [0, 0, 0]), sides: 9 }); k.group({ at: [q * 2.1, 1.5, 5], rot: [-90, q * 8, 0], scale: 0.32 }, () => { cowboot(k, [0, 0, 0], 11, 0, PURPLE); }); }
      else { k.tube([[q * 1.1, 4.2, 0], [q * 1.45, 1.6, 0.1]], (t) => 1.1 + 0.15 * t, { ...flat(TROUSER, [0, 0, 0]), sides: 9 }); cowboot(k, [q * 1.55, 0, 0], 3, q * 14, PURPLE); }
      k.tube(o.sit ? [[q * 2.1, 6.6 + up, 0], [q * 3.7, 4.8 + up, 1.2], [q * 2.7, 3.7 + up, 3]] : [[q * 2.1, 6.7, 0], [q * 3.8, 5.6, -0.1], [q * 3.3, 4, 0.9]], (t) => 0.75 - 0.15 * t, { ...flat(SKIN, [0, 0, 0]), sides: 8 }); const e: V3 = o.sit ? [q * 2.6, 3.6 + up, 3.1] : [q * 3.25, 3.7, 1]; k.ball(0.72, flat(SKIN2, e, { seg: 8 })); for (let i = 0; i < 3; i++) k.tube([[e[0] + (i - 1) * 0.42, e[1] - 0.3, e[2] + 0.3], [e[0] + (i - 1) * 0.5, e[1] - 0.95, e[2] + 0.45]], 0.2, { ...flat(SKIN, [0, 0, 0]), sides: 5 });
      // a spray in its holster, at the belt
      k.box(0.9, 1.3, 0.7, flat('#8a4a2c', [q * 2.35, 3.2 + up * 0.9, 0.5])); k.box(0.6, 0.9, 0.5, flat('#7fe0ff', [q * 2.45, 4.1 + up * 0.9, 0.55])); k.box(0.35, 0.45, 0.8, flat('#ff5fa2', [q * 2.45, 5 + up * 0.9, 0.7]));
    }
    k.ball(2.55, { ...flat('#d8503a', [0, 5.6 + up, 0], { seg: 14 }), scale: [1.05, 0.95, 0.92] }); k.ball(2.05, { ...flat('#ffe9c8', [0, 5.3 + up, 0.72], { seg: 12 }), scale: [0.9, 0.9, 0.9] }); k.cyl(2.5, 0.75, flat('#8a4a2c', [0, 3.75 + up, 0.05], { sides: 16 })); k.box(1.2, 1, 0.4, flat(GOLD, [0, 3.62 + up, 2.42]));
    for (const q of [-1, 1]) k.tube([[q * 1.3, 4.3 + up, 2.3], [q * 1.45, 6 + up, 2.2], [q * 1.3, 7.5 + up, 1.1]], 0.2, { ...flat(TROUSER, [0, 0, 0]), sides: 5 });
    // the head: mostly chin, and a hat for a smaller one
    const h = 8.6 + up; k.ball(1.85, { ...flat(SKIN, [0, h, 0.25], { seg: 14 }), scale: [1.08, 0.96, 0.96] }); k.ball(1.35, { ...flat(SKIN2, [0, h - 0.85, 0.9], { seg: 11 }), scale: [1.2, 0.72, 0.85] }); k.ball(0.55, flat(SKIN2, [0, h - 0.05, 2.1], { seg: 8 }));
    for (const q of [-1, 1]) { k.ball(0.5, flat('#fffbe8', [q * 0.68, h + 0.5, 1.72], { seg: 9 })); k.ball(0.2, flat(INK, [q * 0.62, h + 0.46, 2.18], { seg: 6 })); k.box(0.95, 0.26, 0.4, { ...flat(INK, [q * 0.72, h + 0.98, 1.85]), rot: [0, 0, q * 14] }); k.cone(0.45, 1.3, { ...flat(SKIN, [q * 1.8, h + 0.1, 0], { sides: 6 }), rot: [0, 0, -q * 78] }); k.cone(0.2, 0.62, flat('#fffbe8', [q * 0.75, h - 0.72, 1.92], { sides: 5 })); }
    k.box(1.9, 0.14, 0.3, flat(INK, [0, h - 0.78, 1.9])); k.group({ at: [0.2, h + 1.42, 0], rot: [-6, 0, -9], scale: 0.86 }, () => hat(k, RUST)); k.extrude(star(0.62, 0.28, 5), 0.16, flat(GOLD, [-1.2, 6.6 + up, 2.1]));
  });
}

/** Where whoever is winning runs, from the wall to the edge of the roof: he turns to look at them. */
const STAGE = curve([[193, Y.yard, -54] as V3, ...ROOF].map((p) => ({ p })), { step: 2 });
const eyes = (c: MotionContext): number => { const s = mod(told(c, LAP) - LEAD, LAP) - 984, p = STAGE[Math.min(STAGE.length - 1, s > 330 ? 0 : Math.max(0, Math.round(s / 2)))].pos; return Math.atan2(p.x - PODIUM[0], p.z - PODIUM[2]); };
/** When the tale gets to him, and when he has had enough of being laughed at and turns into something else. */
const ENTER = 902, TURN = 1126;
/** 0 = not there, 1 = there, for the `lap`th telling. `lion`: the second half of it. */
const there = (c: MotionContext, lap: number, lion: boolean): number => (lion ? page(c, LAP, TURN + 12, lap, 20) * (1 - page(c, LAP, ENTER - 40, lap + 1, 20)) : page(c, LAP, ENTER, lap, 34) * (1 - page(c, LAP, TURN, lap, 18)));
const SIZE = [1.7, 2.6, 3.4];

function ogres(k: TrackKit, first: number): void {
  const e = new Euler(), [x, y0, z] = PODIUM, y = y0 + BOX;
  k.box(18, BOX, 18, { mat: 'planks', at: [x, y0, z] }); k.deco(() => { for (const q of [-1, 1]) for (const [a, b, r] of [[q * 9.1, 0, 0], [0, q * 9.1, 90]] as const) k.box(0.4, 1, 18.6, flat(DARK, [x + a, y0 + 4.1, z + b], { rot: r })); }); k.sign({ at: [x - 9.35, y0 + 2.2, z], rot: -90, size: [15, 3], text: 'SOAP (UNUSED)', fg: INK }); k.sign({ at: [x, y0 + 2.2, z + 9.35], size: [15, 3], text: 'THIS WAY UP. PLEASE', fg: INK });
  for (let i = first; i < 3; i++) k.mover(`ogre${i + 1}`, { solid: false, motion: (t, p, q, c) => { const u = there(c, i + 1, false), s = spring(u); p.set(x, u <= 0 ? -90 - i * 50 : y - 11 * SIZE[i] * (1 - s), z); q.setFromEuler(e.set(0.03 * Math.sin(t * 1.4), eyes(c) + 0.12 * Math.sin(t * 0.8), 0.03 * Math.sin(t * 1.1 + 1), 'YXZ')); }, build: () => k.group({ scale: SIZE[i] }, () => ogre(k, { sit: i === 2 })) });
  // the lion: a large one, and then a larger one. His eyes follow you by themselves
  const look = { size: 1, chonk: 1.16, legs: 1.1, head: 1.12, ears: 0.78, earFold: 0, snout: 1.22, tail: 1.3, tailFluff: 0.85, fluff: 0.35, coat: { pattern: 'mitted' as const, base: '#c98a4e', second: '#8a5230', third: '#e0b078', belly: '#f4dcb8', socks: '#f4dcb8' }, eyes: { left: SKIN, angry: 0.5 }, nose: '#7a3a34', quirks: ['liner' as const], accessory: 'bandana', accessoryColor: PURPLE };
  for (let i = first; i < 3; i++) k.star(`lion${i + 1}`, look, { at: [x, y, z], scale: [12.5, 15.5, 19][i], act: 'sit', mood: 'angry', motion: (t, p, q, c) => { const s = spring(there(c, i + 1, true)); p.set(x, y - 46 * (1 - s) + (s > 0.99 ? 0.3 * Math.sin(t * 2.2) : 0), z); q.setFromEuler(e.set(0, eyes(c), 0)); }, when: (_t, c) => there(c, i + 1, true) > 0 });
}

/** Three times he puts a paw on his own roof to see whether anybody is under it. Only the inner half: there is always a way round. */
export const PAWS = [{ a: 158, r: 39.4, off: 0 }, { a: 125, r: 30.4, off: 1.4 }, { a: 98, r: 39.4, off: 2.8 }] as const;
const EVERY = 4.2;
/** 0 = on the roof, 1 = up. It hangs there for a while before it comes down. */
const raised = (t: number): number => { const x = mod(t, EVERY); return x < 0.45 ? 0 : x < 1.3 ? F.ease(0.45, 1.3, x) : x < EVERY - 0.2 ? 1 : 1 - ((x - EVERY + 0.2) / 0.2) ** 2; };
const near = (c: MotionContext): number => { let m = 0; for (let l = 1; l <= 3; l++) m = Math.max(m, there(c, l, true)); return m; };
function paws(k: TrackKit): void {
  const e = new Euler();
  for (const [i, { a, r, off }] of PAWS.entries()) {
    const p0 = arc([234, -18], r, a, a, 0, 0, 1)[0], yaw = Math.atan2(p0[0] - PODIUM[0], p0[2] - PODIUM[2]);
    k.mover(`paw${i}`, { solid: false, motion: (t, p, q, c) => { const u = near(c), h = raised(t + off); p.set(p0[0] - Math.sin(yaw) * h * 5, u < 0.9 ? -80 : 48.6 + h * 9, p0[2] - Math.cos(yaw) * h * 5); q.setFromEuler(e.set(-0.5 * h, yaw, 0, 'YXZ')); }, hazard: { kind: 'squash', radius: 2.9, offset: [0, 0.6, 0], when: (_t, c) => near(c) >= 0.9 }, build: () => k.deco(() => {
      k.ball(3, { ...flat('#f4dcb8', [0, 1, 0], { seg: 12 }), scale: [1.05, 0.72, 1.15] }); for (const x of [-1.7, 0, 1.7]) { k.ball(1.15, flat('#f4dcb8', [x, 0.5, 2.6], { seg: 8 })); k.cone(0.28, 1, { ...flat(INK, [x, 0.3, 3.5], { sides: 5 }), rot: [100, 0, 0] }); }
      k.tube([[0, 1.6, -1], [0, 5.4, -6], [0, 8.6, -13], [0, 8.4, -21], [0, 5, -28]], (t) => 2 + 0.9 * t, { ...flat('#c98a4e', [0, 0, 0]), sides: 10 });
    }) });
    // its shadow is drawn on the tiles, so that one can see where before one sees what
    k.deco(() => k.cyl(3.2, 0.05, { ...flat('#a03a28', [p0[0], ROOF_AT(a) + 0.03, p0[2]], { sides: 14 }) }));
  }
}
const ROOF_AT = (a: number): number => 47.2 + (1.8 * (170 - a)) / 80;

/** The barn that is only there because a wall was needed for the mouse hole. Nobody fits into that, until the ogre has been a mouse himself. */
function barn(k: TrackKit): void {
  const { at, rot, w, d, h } = BARN;
  k.group({ at, rot }, () => {
    k.wall([-w / 2, 0], [w / 2, 0], { mat: 'boards', h, t: 0.8, openings: [{ at: w / 2, w: 9.6, h: 7.4 }] }); /* no higher than the pipe behind it (hole, west_ways.ts): whoever hopped in above that ran on over its lid */ k.wall([-w / 2, d], [-w / 2, 0], { mat: 'boards', h, t: 0.6 }); k.wall([w / 2, 0], [w / 2, d], { mat: 'boards', h, t: 0.6 }); k.wall([w / 2, d], [-w / 2, d], { mat: 'boards', h, t: 0.6 });
    k.prism(w + 2.4, 5, d + 3, { mat: 'tiles', at: [0, h, d / 2] });
    k.deco(() => {
      // an arch round the hole, as mice have them
      const A = Array.from({ length: 15 }, (_, i): V3 => { const t = (i / 14) * Math.PI; return [Math.cos(t) * 4.8, 2.8 + Math.sin(t) * 4.6, 0.1]; }); k.tube([[4.8, 0, 0.1], ...A, [-4.8, 0, 0.1]], 0.5, { ...flat(CREAM, [0, 0, 0]), sides: 6 });
      k.extrude([[-5.1, 2.6], [-5.1, 7.6], [5.1, 7.6], [5.1, 2.6], ...A.map((p): [number, number] => [p[0], p[1]])].reverse() as [number, number][], 0.86, { mat: 'boards', at: [0, 0, 0] });
      k.box(7.6, 1.7, 0.3, flat(CREAM, [0, 7.7, -0.55]));
    });
    k.sign({ at: [0, 8.55, -0.75], rot: 180, size: [7, 1.3], text: 'MICE ONLY', fg: INK });
  });
  // the lid on it: gone as soon as somebody small has gone through
  const e = new Euler(), r = rot * RAD; k.mover('lid', { motion: (_t, p, q, c) => { const x = c.finalT < 0 ? 0 : F.ease(1, 2.2, c.finalT); p.set(at[0] - Math.sin(r) * 0.9, at[1] - x * 9, at[2] - Math.cos(r) * 0.9); q.setFromEuler(e.set(0, r, 0)); }, build: () => { k.box(10.8, 7.6, 0.6, { mat: 'planks' }); k.deco(() => { for (const y of [1, 5]) k.box(11.2, 0.7, 0.3, flat(DARK, [0, y, -0.4])); }); k.sign({ at: [0, 3.5, -0.4], rot: 180, size: [7.6, 2.4], text: 'NOTHING\nBEHIND THIS', fg: '#8a5236' }); } });
}

/** Behind the hole: the mouse's own staircase, worn smooth. It has papered it with cheese. */
function burrow(k: TrackKit, back: boolean): void {
  const path = k.curve(HOLE.slice(4, 10).map((p) => ({ p })), { step: 1 }); let n = 0;
  k.deco(() => { for (let s = 6; s < path.length - 14; s += 11) { const f = path.frames[Math.min(path.frames.length - 1, Math.round(s))], q = n++ % 2 ? 1 : -1, yaw = Math.atan2(-f.right.x * q, -f.right.z * q) / RAD, at: V3 = [f.pos.x + f.right.x * q * 5.1, f.pos.y + 3.2, f.pos.z + f.right.z * q * 5.1]; k.group({ at, rot: yaw }, () => { k.box(3, 2.4, 0.3, flat(GOLD, [0, 0, 0])); k.box(2.4, 1.8, 0.3, flat(CREAM, [0, 0.3, 0.1])); k.extrude([[-0.8, 0.5], [0.9, 0.5], [0.9, 1.1], [-0.8, 1.7]], 0.3, flat('#ffcf3a', [0, 0, 0.25])); }); k.ball(0.4, { mat: 'glow', tint: '#ffd98a', at: [f.pos.x, f.pos.y + 6.4, f.pos.z], seg: 7 }); } });
  for (const i of [5, 7]) k.light([HOLE[i][0], HOLE[i][1] + 5, HOLE[i][2]], '#ffc46a', { intensity: 1.3, radius: 26 });
  // and he runs ahead, all the way, over and over
  const run = path.frames, last = run.length - 1, e = new Euler(), q1 = back ? -1 : 1; k.mover('mouse', { solid: false, motion: (t, p, q, c) => {
    const x = mod(t * 26, path.length + 20), u = Math.min(1, x / path.length) * last, at = back ? last - u : u, i = Math.min(last - 1, Math.floor(at)), w = at - i, A = run[i], B = run[i + 1]; p.lerpVectors(A.pos, B.pos, w); p.y = c.finalT < 0 || x > path.length ? -70 : p.y + Math.abs(Math.sin(t * 16)) * 0.3;
    const tx = lerp(A.tan.x, B.tan.x, w) * q1, ty = lerp(A.tan.y, B.tan.y, w) * q1, tz = lerp(A.tan.z, B.tan.z, w) * q1; q.setFromEuler(e.set(-Math.asin(clamp(ty, -1, 1)), Math.atan2(tx, tz), 0, 'YXZ'));
  }, build: () => mouse(k) });
}
/** An ogre, small. He has kept the hat and the boots. */
export function mouse(k: TrackKit): void { k.deco(() => { k.ball(0.8, { ...flat(SKIN2, [0, 0.8, 0], { seg: 9 }), scale: [0.8, 0.8, 1.25] }); k.ball(0.5, flat(SKIN, [0, 1.2, 1], { seg: 8 })); for (const q of [-1, 1]) { k.ball(0.36, { ...flat('#ff9fb0', [q * 0.4, 1.75, 0.8], { seg: 7 }), scale: [1, 1, 0.4] }); k.ball(0.09, flat(INK, [q * 0.2, 1.36, 1.44], { seg: 5 })); k.box(0.3, 0.45, 0.5, flat(PURPLE, [q * 0.36, 0, 0.5])); k.box(0.3, 0.45, 0.5, flat(PURPLE, [q * 0.36, 0, -0.5])); } k.ball(0.12, flat(INK, [0, 1.15, 1.52], { seg: 5 })); k.tube([[0, 0.8, -0.9], [0, 0.9, -1.8], [0.2, 1.5, -2.4]], 0.08, { ...flat('#ff9fb0', [0, 0, 0]), sides: 4 }); k.group({ at: [0, 1.7, 0.9], scale: 0.24 }, () => hat(k, RUST)); }); }

/** The top of the wall, and what lies about in the yard of somebody who eats a lot. */
function yard(k: TrackKit, back: boolean): void {
  const y = Y.yard, { x, z } = WALL;
  k.group({ at: [x + 6, y, z], rot: 90 }, () => { for (const q of [-1, 1]) { k.cyl(0.9, 15, { ...flat(DARK, [q * 9.4, -0.3, 0], { sides: 8, r2: 0.7 }) }); k.deco(() => k.box(0.6, 0.6, 5, { ...flat(DARK, [q * 8.6, 11.5, 0]), rot: [0, 90, q * 40] })); } k.deco(() => { k.box(22, 1.2, 1.2, flat(DARK, [0, 13.6, 0])); k.group({ at: [0, 15, 0], scale: 0.42, rot: 90 }, () => k.group({ at: [-2, 0, 0] }, () => { k.ball(3, { ...flat('#fff6df', [0, 1.6, 0], { seg: 9 }), scale: [1.15, 0.8, 0.8] }); for (const q of [-1, 1]) { k.ball(0.7, flat(INK, [-1.6, 2.3, q * 2.1], { seg: 7 })); k.tube([[0.6, 2.4, q * 2], [1, 4.4, q * 5], [0.4, 7.4, q * 6]], (t) => 0.7 - 0.5 * t, { ...flat('#fff6df', [0, 0, 0]), sides: 6 }); } })); }); });
  leaf(k, TALE.ogre, { at: [x + 6.4, y, z], rot: 90, s: 984, w: 17.4, h: 5.4, clear: 7.6, posts: false });
  k.star('cat6', 'noname', { at: [203.4, y + 0.05, -65], rot: -50, scale: 2.4, act: 'tiphat' });
  const beware = (at: V3, rot: number): void => post(k, at, rot, 'BEWARE OF THE OGRE\n(he is sensitive)', { w: 9.6, h: 3, up: 3, bg: PURPLE, fg: CREAM }); if (back) beware([WALL.x - 7, WALL.foot + 0.3, z + 9.6], -90 - 24); else k.deco(() => beware([170.4, 23, -61.6], -40)); // the rock on the right would hide half of it from whoever comes up the lane
  post(k, [209.4, y, -65.6], -70, 'WIPE YOUR BOOTS', { w: 8, h: 2.4 }); lantern(k, [201.6, y, -63.6], { light: true }); lantern(k, [212, y, -35], { rot: 200, light: true });
  // lunch
  bones(k, [264, y, -70], { rot: 30, scale: 1.1 }); bones(k, [214, y, 4], { rot: 140, scale: 0.9 }); k.deco(() => { k.cyl(4.6, 1.4, { ...flat('#8a93a8', [213, y, -14], { sides: 16, r2: 5.4 }) }); k.cyl(4.9, 0.1, flat('#a8643c', [213, y + (back ? 1.37 : 1.3), -14], { sides: 16 })); for (let i = 0; i < 6; i++) k.ball(0.8, flat(i % 2 ? '#d88a4a' : '#e0b060', [213 + 3 * Math.sin(i * 2.4), y + 1.5, -14 + 3 * Math.cos(i * 2.4)], { seg: 6 })); }); k.sign({ at: [208, y + 0.9, -14], rot: -90, size: [5, 1], text: 'OGRE', fg: CREAM });
  for (const [a, b, kind, s] of [[258, -77, 0, 1.1], [206, -74, 1, 1], [240, -76, 3, 1], [288, -22, 2, 0.9], [222, 12, 1, 0.8]] as const) cactus(k, [a, y, b], { kind, scale: s }); for (const [a, b] of [[218, -70], [250, -74], [286, -40], [205, -30], [200, 4], [258, 10]] as const) { if (back && a < 206) continue; /* the road to the rim */ stone(k, [a, y, b]); tuft(k, [a + 4, y, b + 2]); }
}

/** Tiles: what one is told on the way up, and the edge at the end of them. */
function tiles(k: TrackKit, back: boolean): void {
  leaf(k, TALE.lion, { at: [230, 46.6, -54], rot: 91, s: 1020, w: 18, h: 6, clear: 8.4 });
  const L = ROOF[ROOF.length - 1]; k.star('cat7', 'noname', { at: [L[0] + 5.2, L[1] + 0.1, L[2] - 6], rot: 210, scale: 2.4, act: 'point' });
  if (!back) k.deco(() => { for (let i = 0; i < 3; i++) k.extrude([[-3, -1.2], [0, 1.4], [3, -1.2], [3, 0.2], [0, 2.8], [-3, 0.2]], 0.05, { ...flat(CREAM, [L[0] + 0.7 - i * -0.1, L[1] - 0.02 - i * 0.18, L[2] - 3 - i * 4.4]), rot: [-90, 180, 0] }); });
}

/** `back`: the mouse runs uphill, no arrow points at the edge of the roof, and the smallest ogre and his lion are left out. */
export function ranch(k: TrackKit, back = false): void { house(k); ogres(k, back ? 1 : 0); paws(k); barn(k); burrow(k, back); yard(k, back); tiles(k, back); }
