// Needle Drop, the club round the booth: the DJ, his wall of lamps, and everybody who has come to look at nothing but his paws.
import type { CatLook, MotionContext, V3 } from '../../core/types.ts';
import { STROKES, flatten } from '../../gfx/glyphs.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { RUNWAY, PAWS, beats, hit, turn } from './needle_plan.ts';
import { CREAM, HOT, ICE, LILAC, SUN } from './needle_gear.ts';

/** DJ Scratchpost, resident since the club was a sofa. */
export const SCRATCHPOST: CatLook = { size: 1.1, chonk: 1.12, legs: 1, head: 1.2, ears: 1.1, earFold: 0, snout: 0.9, tail: 1, tailFluff: 1.1, fluff: 0.55, coat: { pattern: 'calico', base: CREAM, second: '#e89a5a', third: '#5a4038', belly: '#fffaf0' }, eyes: { left: '#3fae5a', sleepy: 0.5 }, nose: '#ff6f91', accessory: 'scarf', accessoryColor: '#f0b95a', accessoryColor2: '#c98a34' };
/** Where the middle of his head is, from his feet. */
const CANS_AT: V3 = [0, 96, 30];
export const DJ = { at: [-34, -24, -176] as V3, scale: 74 };

export function dj(k: TrackKit): void {
  const nod = (t: number, c: MotionContext): number => hit(beats(t, c), 1, 0, 2.2);
  // he looks from one deck to the other, eight beats each; the headphones know because he does not turn his head but all of himself
  k.mover('dj', { solid: false, motion: (t, p, q, c) => { const b = beats(t, c); p.set(DJ.at[0], DJ.at[1] - 2.6 * nod(t, c), DJ.at[2]); turn(q, 15 * Math.max(-0.8, Math.min(0.8, 1.6 * Math.sin((b / 16) * Math.PI * 2))), 2.2 * nod(t, c), 1.6 * Math.sin((b / 4) * Math.PI)); }, build: () => {
    k.star('scratchpost', SCRATCHPOST, { at: [0, 0, 0], rot: 0, scale: DJ.scale, act: 'sit', lod: 0, watch: false, mood: 'happy' });
    const [x, y, z] = CANS_AT; k.torus(37, 2.8, { mat: 'gloss', tint: ICE, at: [x, y, z], rot: [90, 0, 0], arc: 180, seg: 30, sides: 10 });
    for (const q of [-1, 1]) k.group({ at: [x + q * 35, y - 5, z], rot: [0, 0, q * -90] }, () => { k.cyl(13, 7, { mat: 'gloss', tint: HOT, sides: 26, r2: 11.5 }); k.cyl(13.6, 5, { mat: 'cushion', tint: '#ff9fe0', at: [0, -4.6, 0], sides: 26 }); k.cyl(6.5, 0.6, { mat: 'lamp', tint: SUN, at: [0, 7, 0], sides: 20 }); });
  } });
}
/** On the last lap his other arm goes up, and stays there, and comes down on every beat. */
export function fist(k: TrackKit): void {
  k.mover('fist', { solid: false, motion: (t, p, q, c) => { const up = F.ease(0, 1.6, c.finalT); p.set(34, -120 + 120 * up - 9 * hit(beats(t, c), 1, 0, 2) * up, -172); turn(q, 0, 4, -8 + 5 * Math.sin((beats(t, c) / 4) * Math.PI)); }, build: () => {
    k.tube([[-22, -10, -4], [2, 34, 0], [8, 74, 4]], (x) => 11 - 3.4 * x, { mat: 'sisal', sides: 14, step: 6 }); k.torus(7.6, 1.8, { mat: 'sisal', tint: '#ffd9a0', at: [8, 74, 4], rot: [-6, 0, -8], seg: 18, sides: 8 });
    k.tube([[8, 74, 4], [9, 86, 5]], 6.6, { mat: 'fur', tint: CREAM, sides: 14, step: 4 }); k.ball(9.4, { mat: 'fur', tint: CREAM, at: [9.4, 92, 6], scale: [1.05, 0.95, 0.85], seg: 16 }); for (let i = 0; i < 4; i++) k.ball(3.4, { mat: 'fur', tint: i > 1 ? '#e89a5a' : CREAM, at: [3 + i * 4.3, 97 - Math.abs(i - 1.5) * 1.4, 11.5], scale: [0.9, 1.2, 0.9], seg: 10 }); k.ball(4, { mat: 'gloss', tint: '#ff8fb4', at: [9.4, 90, 13.2], scale: [1.1, 0.8, 0.5], seg: 10 });
  } });
}

/** Heads from behind, and from the front once one has turned round. They bob in groups, each a little later than the one before. */
const HUES = ['#5a3f9e', '#7a3a92', '#3f4aa8', '#8a4a7c', '#4a5fae', '#6a3fb0'];
/** What makes a paw of the round end of an arm: toes along the top and pads on the side towards the stage. */
function toes(k: TrackKit, at: V3, r: number, hue: string): void {
  k.group({ at }, () => { for (let i = 0; i < 4; i++) { const a = ((i - 1.5) * 36 * Math.PI) / 180, x = Math.sin(a) * r * 0.84, y = Math.cos(a) * r * 0.84; k.ball(r * 0.4, { mat: 'crowd', tint: hue, at: [x, y, -r * 0.2], seg: 7 }); k.ball(r * 0.19, { mat: 'lamp', tint: '#ff8fb4', at: [x * 1.02, y * 1.02, -r * 0.55], scale: [1, 1.1, 0.5], seg: 6 }); } k.ball(r * 0.44, { mat: 'lamp', tint: '#ff8fb4', at: [0, -r * 0.06, -r * 0.82], scale: [1.1, 0.85, 0.5], seg: 8 }); });
}
function guest(k: TrackKit, p: V3, r: number, hue: string, o: { eyes: string; paw?: number; stick?: string; bowl?: string }): void {
  k.group({ at: p, rot: k.rng.range(-14, 14) }, () => {
    k.ball(r, { mat: 'crowd', tint: hue, scale: [1.08, 0.9, 1], seg: 12 }); k.ball(r * 1.15, { mat: 'crowd', tint: hue, at: [0, -r * 1.5, r * 0.2], scale: [1.1, 1.1, 0.9], seg: 10 });
    for (const q of [-1, 1]) { k.cone(r * 0.44, r * 0.95, { mat: 'crowd', tint: hue, at: [q * r * 0.6, r * 0.52, 0], rot: [0, 0, -q * 18], sides: 4 }); k.ball(r * 0.17, { mat: 'lamp', tint: o.eyes, at: [q * r * 0.4, r * 0.1, -r * 0.93], scale: [1, 1.15, 0.4], seg: 8 }); }
    if (o.paw) { k.tube([[o.paw * r * 1.2, -r * 1.4, 0], [o.paw * r * 1.5, r * 0.3, -r * 0.2], [o.paw * r * 1.35, r * 1.5, -r * 0.4]], r * 0.3, { mat: 'crowd', tint: hue, sides: 7, step: r * 0.6 }); k.ball(r * 0.42, { mat: 'crowd', tint: hue, at: [o.paw * r * 1.35, r * 1.7, -r * 0.4], seg: 8 }); toes(k, [o.paw * r * 1.35, r * 1.7, -r * 0.4], r * 0.42, hue); if (o.stick) k.group({ at: [o.paw * r * 1.35, r * 1.8, -r * 0.5], rot: [20, 0, o.paw * 24] }, () => { k.cyl(r * 0.09, r * 1.5, { mat: 'lamp', tint: o.stick!, sides: 6 }); });
      if (o.bowl) k.group({ at: [o.paw * r * 1.35, r * 2.1, -r * 0.5], rot: [-24, 0, o.paw * 16] }, () => { k.cyl(r * 0.42, r * 0.42, { mat: 'gloss', tint: o.bowl!, r2: r * 0.66, sides: 10 }); k.cyl(r * 0.52, 0.1, { mat: 'paint', tint: '#24101a', at: [0, r * 0.4, 0], sides: 10 }); }); }
  });
}
/** `hungry`: they have not come to dance; what they hold up are their bowls. */
export function crowd(k: TrackKit, hungry = false): void {
  const G = 5, all: { p: V3; r: number; i: number; d: number }[] = [], near = (x: number, z: number): number => { const R = RUNWAY; let d = Infinity; if (z < 262) d = Math.min(d, Math.abs(x), z > 178 ? Math.abs(x - R.x) : Infinity); d = Math.min(d, Math.abs(Math.hypot(x - R.x - R.turn, z - R.back) - R.turn) + (z < R.back ? 60 : 0)); const t = Math.min(1, Math.max(0, (160 - z) / 48)); if (z < 172) d = Math.min(d, Math.abs(x + 52 * t)); return d; };
  for (let row = 0, z = 134; z < 372; row++, z += 21) for (let x = -196 + (row % 2) * 11; x <= 200; x += 22.5) { const px = x + k.rng.range(-3, 3), pz = z + k.rng.range(-3, 3), d = near(px, pz), r = k.rng.range(6.6, 8.6); if (d < 9 || (px > 20 && pz < 152) || (px > PAWS.x0 - 8 && px < PAWS.x1 + 4 && pz < PAWS.z1 + 4)) continue; all.push({ p: [px, d < 26 ? -11 - r * 0.4 : -9 + Math.min(10, (pz - 150) * 0.05) + k.rng.range(-2, 2), pz], r, i: all.length, d }); }
  for (let g = 0; g < G; g++) k.mover(`crowd ${g}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const b = beats(t, c) + g * 0.07; p.set(0.9 * Math.sin((b / 2 + g * 0.4) * Math.PI), (c.finalT >= 0 ? 3 : 1.7) * Math.abs(Math.sin(b * Math.PI)), 0); q.identity(); }, build: () => { for (const h of all) if (h.i % G === g) guest(k, h.p, h.r, HUES[(h.i * 5 + g) % HUES.length], { eyes: [SUN, '#7dffb0', '#9fe8ff'][h.i % 3], paw: h.i % 3 === 0 && !(hungry && h.d < 24) ? (h.i % 2 ? 1 : -1) : 0, ...(hungry ? { bowl: [HOT, ICE, SUN, '#41e07a'][(h.i / 3) % 4] } : { stick: h.i % 6 === 0 ? [HOT, ICE, SUN, '#41e07a'][(h.i / 6) % 4] : undefined }) }); } });
}

/** The paws that carry whoever comes flying. Their height is the height of the bounce (needle_ways.ts), so they hold still in that and only wave. */
export function pawsUp(k: TrackKit): void {
  const P = PAWS, G = 3, all: [number, number, number][] = []; let i = 0; for (let z = P.z0 + 9; z < P.z1; z += 13.4) for (let x = P.x0 + 7 + (i++ % 2) * 6.5; x < P.x1 - 4; x += 13.2) { const run = Math.abs(x + 52 * Math.min(1, Math.max(0, (160 - z) / 48))) < 13 && z < 168; if (!run && !(z > 176 && Math.abs(x + 58) < 12)) all.push([x + k.rng.range(-1.6, 1.6), z + k.rng.range(-1.6, 1.6), k.rng.range(4.6, 5.8)]); }
  for (let g = 0; g < G; g++) k.mover(`paws ${g}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const b = beats(t, c) / 2 + g / 3; p.set(1.2 * Math.sin(b * Math.PI * 2), -0.35 * Math.abs(Math.sin(beats(t, c) * Math.PI)), 0.8 * Math.cos(b * Math.PI * 2)); q.identity(); }, build: () => all.forEach(([x, z, r], n) => { if (n % G !== g) return; const hue = [CREAM, '#e89a5a', '#8f86a8', '#c9beff', '#6f6a9a'][n % 5];
    k.group({ at: [x, P.y - r * 0.5, z], rot: k.rng.range(-40, 40) }, () => { k.cyl(r * 0.6, 24, { mat: 'fur', tint: hue, at: [0, -24, 0], r2: r * 0.52, sides: 9, open: true, grad: 0.85 }); k.ball(r, { mat: 'fur', tint: hue, scale: [1, 0.52, 1], seg: 12 }); k.ball(r * 0.42, { mat: 'gloss', tint: '#ff8fb4', at: [0, r * 0.36, r * 0.22], scale: [1.1, 0.5, 0.85], seg: 9 }); for (let t = 0; t < 4; t++) { const a = ((t - 1.5) * 34 * Math.PI) / 180; k.ball(r * 0.34, { mat: 'fur', tint: hue, at: [Math.sin(a) * r * 0.9, r * 0.1, -Math.cos(a) * r * 0.82], scale: [1, 0.8, 1.1], seg: 8 }); k.ball(r * 0.17, { mat: 'gloss', tint: '#ff8fb4', at: [Math.sin(a) * r * 0.82, r * 0.34, -Math.cos(a) * r * 0.74], scale: [1, 0.5, 1], seg: 6 }); } }); }) });
}

/** From the second lap on: a guard of honour with glow sticks over the place where everybody comes down. The one who brings it about is just then on the other side of the turn and does not see it rise. */
export function honour(k: TrackKit, spoons = false): void {
  const R = RUNWAY, out = R.w + 2.6; for (const q of [-1, 1]) k.mover(`honour ${q < 0 ? 'left' : 'right'}`, { solid: false, castShadow: false, motion: (t, p, r, c) => { p.set(R.x + q * out, c.leaderLap >= 2 || c.finalT >= 0 ? -14 : -400, 0); turn(r, 0, 0, q * (1.5 + 3 * Math.sin(beats(t, c) * Math.PI))); }, build: () => {
    for (let i = 0; i < 5; i++) k.group({ at: [0, 0, R.land + 25 + i * 10] }, () => { const hue = HUES[(i * 2 + (q > 0 ? 1 : 0)) % HUES.length]; k.cyl(2.2, 23, { mat: 'crowd', tint: hue, r2: 1.9, sides: 8 }); k.ball(3.1, { mat: 'crowd', tint: hue, at: [0, 23, 0], seg: 9 }); toes(k, [0, 23, 0], 3.1, hue); k.cyl(0.75, 22, { mat: 'lamp', tint: [HOT, ICE, SUN, '#41e07a', LILAC][i], at: [0, 23, 0], rot: [0, 0, q * 42], sides: 8 }); if (spoons) k.ball(3.4, { mat: 'metal', at: [-q * 15.6, 40.4, 0], rot: [0, 0, q * 42], scale: [0.9, 1.35, 0.34], seg: 12 }); });
  } });
}

/** Three tambourines that hang from the rafters over the whole club. The one whom the button has thrown flies through the middle of all of them. */
export function tambourines(k: TrackKit, along: { at: V3; yaw: number; r: number; tint: string }[]): void {
  along.forEach((o, n) => { k.mover(`tambourine ${n}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const b = beats(t, c); p.set(o.at[0], 170, o.at[2]); turn(q, o.yaw + 7 * Math.sin((b / 8 + n / 3) * Math.PI * 2), 0, 2.2 * Math.sin((b / 4 + n / 3) * Math.PI * 2)); }, build: () => {
    const y = o.at[1] - 170; k.torus(o.r, 1.7, { mat: 'paint', tint: o.tint, at: [0, y, 0], rot: [90, 0, 0], seg: 36, sides: 6 }); k.torus(o.r - 1.7, 0.5, { mat: 'lamp', tint: CREAM, at: [0, y, 0], rot: [90, 0, 0], seg: 36, sides: 5 });
    for (let i = 0; i < 12; i++) { const a = ((i + 0.5) / 12) * Math.PI * 2, x = Math.sin(a) * (o.r + 0.6), h = y + Math.cos(a) * (o.r + 0.6); for (const s of [-1, 1]) k.group({ at: [x, h, s * 1.1], rot: [90, 0, 0] }, () => { k.cyl(2, 0.5, { mat: 'lamp', tint: SUN, at: [0, -0.25, 0], sides: 10 }); }); }
    for (const s of [-1, 1]) k.cyl(0.35, 170 - o.at[1] - o.r * 0.8, { mat: 'metal', at: [s * o.r * 0.6, y + o.r * 0.8, 0], sides: 5 });
  } }); k.box(420, 5, 5, { mat: 'metal', tint: '#5a4fb0', at: [0, 170, o.at[2]], solid: false }); });
}
/** On the last lap the wall of lamps shoots a fan of lasers over everybody's ears: left, right and back again, four beats each way. */
export function lasers(k: TrackKit): void {
  const from: V3 = [-35, 150, -226]; for (const s of [-1, 1]) k.mover(`lasers ${s}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const b = beats(t, c); p.set(from[0] + s * 170, from[1] - 400 * (1 - F.ease(0, 0.6, c.finalT)), from[2]); turn(q, s * (-24 + 20 * Math.sin((b / 8) * Math.PI * 2)), 5 + 4 * Math.sin((b / 4) * Math.PI)); }, build: () => {
    for (let i = 0; i < 6; i++) k.group({ at: [0, 0, 0], rot: [90, (i - 2.5) * 11, 0] }, () => { k.cyl(0.5, 560, { mat: 'lamp', tint: i % 2 ? HOT : '#41ffa0', sides: 4, open: true }); }); k.box(13, 6, 5, { mat: 'metal', at: [0, -3, -1] });
  } });
}
const SOON = { big: 'WAIT FOR IT', small: 'the drop comes later' }, NEARLY = { big: 'NEARLY', small: 'that was not it either' }, NOW = { big: 'NOW', small: 'told you' };
/** Light: the wall and what it promises, the beams, the ball. */
export function rig(k: TrackKit, words: { big: string; small: string }[] = [SOON, NEARLY, NOW]): void {
  k.quad([-250, -30, -236], [180, -30, -236], [180, 176, -236], [-250, 176, -236], { mat: 'screen', uvAt: [-215, -74], solid: false }); for (const x of [-254, 184]) k.box(8, 212, 8, { mat: 'metal', tint: '#7a6fd0', at: [x, -30, -234], solid: false }); k.box(446, 8, 8, { mat: 'metal', tint: '#7a6fd0', at: [-35, 176, -234], solid: false });
  k.board({ at: [104, 116, -234.6], size: [112, 40], fg: '#ffffff', bg: '#2a1048', small: '#ffd23f', glow: 0.5, words: (_t, c) => words[c.finalT >= 0 ? 2 : c.leaderLap >= 2 ? 1 : 0] });
  const beams: [number, number, number, string][] = [[-150, -150, 0, HOT], [-75, -150, 0.5, ICE], [75, -150, 0.25, SUN], [150, -150, 0.75, HOT], [-120, 170, 0.4, ICE], [120, 170, 0.9, LILAC]];
  beams.forEach(([x, z, f, tint], i) => k.mover(`beam ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const b = beats(t, c) / 16 + f; p.set(x, 168, z); turn(q, 40 * Math.sin(b * Math.PI * 2), (z < 0 ? -1 : 1) * (28 + 16 * Math.sin(b * Math.PI * 4)), 26 * Math.cos(b * Math.PI * 2)); }, build: () => { k.cyl(15, 150, { mat: 'beam', tint, at: [0, 0, 0], rot: [180, 0, 0], r2: 1.6, sides: 14, open: true }); k.cyl(4, 6, { mat: 'metal', tint: '#7a6fd0', at: [0, -1, 0], sides: 10 }); } }));
  for (const z of [-150, 20, 170]) k.box(420, 5, 5, { mat: 'metal', tint: '#5a4fb0', at: [0, 170, z], solid: false }); for (const x of [-196, 196]) k.box(5, 5, 330, { mat: 'metal', tint: '#5a4fb0', at: [x, 171, 10], solid: false });
  k.mover('mirror ball', { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(0, 128 - 22 * F.ease(0, 3, c.finalT), 60); turn(q, t * 14); }, build: () => { k.ball(17, { mat: 'ball', seg: 28 }); k.cyl(1, 60, { mat: 'metal', at: [0, 16, 0], sides: 6 }); for (const s of [-1, 1]) k.cone(6.4, 11, { mat: 'ball', at: [s * 9.4, 13, 0], rot: [0, 0, -s * 24], sides: 14 }); } });
}
/** Letters bent from lamps, for walls so far away that the tubes of k.sign are too thin to be seen. `cap` = height of a capital, `at` = the middle of the first line. */
export function neon(k: TrackKit, text: string, o: { at: V3; rot: number; cap: number; tint: string }): void {
  const s = o.cap / 70; k.group({ at: o.at, rot: o.rot }, () => text.split('\n').forEach((line, row) => {
    const letters = [...line].map((ch) => STROKES[ch] ?? STROKES[' ']); let x = -letters.reduce((w, [a]) => w + a, 0) / 2;
    for (const [w, d] of letters) { for (const { pts } of flatten(d, 14)) { const P: V3[] = []; for (let i = 0; i < pts.length; i += 2) P.push([(x + pts[i]) * s, (-pts[i + 1] - 35 - row * 104) * s, 0]); k.tube(P, o.cap * 0.055, { mat: 'lamp', tint: o.tint, sides: 5, step: o.cap * 0.18, solid: false }); } x += w; }
  }));
}
/** The far side of the room, which one sees from the landing: the bar, the doors, the stacks. */
export function room(k: TrackKit, words: { club: string; door: string; tonight: string; dogs: string } = { club: 'CLUB NINE', door: 'eight lives at the door, please', tonight: 'TONIGHT:\nTHE SAME AS LAST NIGHT', dogs: 'NO DOGS\nNO JAZZ BEFORE 3' }): void {
  k.box(620, 210, 6, { mat: 'house', tint: '#7a4fae', at: [0, -30, 392], solid: false });
  for (const x of [-150, 0, 150]) k.box(100, 9, 26, { mat: 'panel', tint: '#a08cf0', at: [x, 22, 376], solid: false }); for (const x of [-150, 0, 150]) k.box(100, 1.4, 1, { mat: 'lamp', tint: x ? HOT : ICE, at: [x, 30, 362.6], solid: false });
  neon(k, words.club, { at: [0, 66, 387], rot: 180, cap: 28, tint: HOT }); k.sign({ at: [0, 44, 388.6], rot: [0, 180, 0], size: [110, 8], text: words.door, font: 'hand', fg: '#ffb3e6', glow: 1.2 });
  for (const x of [-190, 190]) for (let i = 0; i < 6; i++) k.group({ at: [x * (1 + i * 0.006), 122 - i * 14, 116 + i * i * 0.9], rot: [-i * 5, x < 0 ? 14 : -14, 0] }, () => { k.box(34, 13, 14, { mat: 'gloss', tint: '#8f7cf0', solid: false }); for (const q of [-1, 1]) k.box(1, 11, 0.4, { mat: 'lamp', tint: i % 2 ? HOT : ICE, at: [q * 13, 1, -7.1], solid: false }); if (i === 2) k.sign({ at: [0, 6.5, -7.15], rot: [0, 180, 0], size: [22, 9], text: 'LOUD\nON THE OTHER SIDE', font: 'display', fg: '#fff0da' }); for (const q of [-1, 1]) k.group({ at: [q * 8.4, 6.5, 7.1], rot: [90, 0, 0], scale: [5.6, 1, 5.6] }, () => { k.cyl(1, 0.2, { mat: 'woofer', sides: 18, solid: false }); }); });
  for (const x of [-1, 1]) { // the side walls: red curtain, lamps, and the balcony where the owners of the coats sit
    k.box(6, 210, 640, { mat: 'house', tint: '#7a4fae', at: [x * 312, -30, 74], solid: false }); for (let i = 0; i < 9; i++) k.box(2, 46, 5, { mat: 'lamp', tint: i % 2 ? HOT : ICE, at: [x * 308, 10 + (i % 3) * 12, -190 + i * 66], solid: false });
    k.box(34, 9, 420, { mat: 'panel', tint: '#a08cf0', at: [x * 294, 40, 130], solid: false }); k.box(1, 1.4, 420, { mat: 'lamp', tint: x < 0 ? HOT : ICE, at: [x * 276.6, 48, 130], solid: false });
  }
  // the wall one flies along: what the house is proud of
  for (const [z, text, c] of [[-96, '9 LIVES\nPLATINUM', '#ffd23f'], [-34, 'GOLD\nFOR HISSING', '#ffb347'], [28, 'MOST ASKED\nTO STOP', '#ff9ad8']] as const) { k.box(3, 50, 46, { mat: 'gloss', tint: '#8f7cf0', at: [-309, 62, z], solid: false }); k.cyl(18, 1.4, { mat: 'metal', tint: c, at: [-307.6, 93, z], rot: [0, 0, -90], sides: 32, solid: false }); k.cyl(6, 1, { mat: 'lamp', tint: HOT, at: [-306.4, 93, z], rot: [0, 0, -90], sides: 20, solid: false }); k.sign({ at: [-307.2, 69, z], rot: [0, 90, 0], size: [40, 11], text, font: 'display', fg: c, glow: 0.8 }); }
  neon(k, 'WAY OUT (OR IN)', { at: [-306.5, 26, -157], rot: 90, cap: 5.6, tint: '#41e07a' }); neon(k, words.tonight, { at: [306.5, 100, 16], rot: -90, cap: 9, tint: ICE }); neon(k, words.dogs, { at: [306.5, 100, -126], rot: -90, cap: 9, tint: HOT });
  k.quad([-312, -27, 392], [312, -27, 392], [312, -27, -240], [-312, -27, -240], { mat: 'house', tint: '#3a2f78', solid: false });
}
