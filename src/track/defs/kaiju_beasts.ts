// Fifty-Foot Kittens, the others: King Adorah (three heads, three opinions), Meowthra (a moth of the size of an airliner), Mecha-Fido (only wants to play), the army, and the only weapon that works.
// Their parts are movers of their own. Everything they do is a function of the race time; where somebody has to be looked at, the red dot (F.chaser) knows where the leader is.
import { Euler, Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { SEA, STADIUM } from './kaiju_plan.ts';

const RAD = Math.PI / 180, E = new Euler(), v = new Vector3(), q2 = new Quaternion();
export const paint = (tint: Hex, at: V3, rot: Prim['rot'] = 0, o: Partial<Prim> = {}): Prim => ({ mat: 'paint', tint, at, rot, solid: false, ...o });
/** 128 beats a minute: whatever stamps, stamps to the music. */
export const BPM = 128;

/** A cat's head as a toy maker does it: radius `r`, looks at +z, origin in the middle. */
export function head(k: TrackKit, r: number, o: { fur: Hex; mat?: string; pale?: Hex; eye?: Hex; lid?: number; mouth?: 'o' | 'line' | 'grin' }): void {
  const m = o.mat ?? 'paint', pale = o.pale ?? '#fff4e0', f = (at: V3, rot: Prim['rot'] = 0, x: Partial<Prim> = {}): Prim => ({ mat: m, tint: o.fur, at: [at[0] * r, at[1] * r, at[2] * r], rot, solid: false, id: 0.2, ...x });
  k.ball(r, { ...f([0, 0, 0], 0, { scale: [1.14, 0.95, 1] }), seg: 18 });
  for (const s of [-1, 1]) {
    k.cone(r * 0.44, r * 0.86, { ...f([s * 0.62, 0.5, -0.04], [0, 0, -s * 24]), sides: 7 }); k.cone(r * 0.28, r * 0.6, { ...paint('#ff9db0', [s * 0.64 * r, 0.54 * r, 0.16 * r], [8, 0, -s * 24]), sides: 6 });
    k.ball(r * 0.25, { ...paint('#ffffff', [s * 0.43 * r, 0.1 * r, 0.8 * r], 0, { scale: [1, 1.12, 0.5] }), seg: 10 }); k.ball(r * 0.13, { ...paint('#2b1b3a', [s * 0.4 * r, 0.1 * r, 0.91 * r], 0, { scale: [1, 1.5, 0.4] }), seg: 8 }); k.ball(r * 0.045, { ...paint('#ffffff', [s * 0.36 * r, 0.2 * r, 0.965 * r]), seg: 5 });
    if (o.lid) k.ball(r * 0.275, { ...f([s * 0.43, 0.13 + 0.16 * (1 - o.lid), 0.79], [o.lid * 14, 0, s * 8], { scale: [1.05, 0.62, 0.56] }), seg: 9 });
    k.ball(r * 0.27, { ...paint(pale, [s * 0.2 * r, -0.3 * r, 0.82 * r], 0, { id: 0.3 }), seg: 9 }); for (let i = 0; i < 3; i++) k.box(r * 0.9, r * 0.025, r * 0.025, paint('#fffaf0', [s * 0.82 * r, (-0.34 + i * 0.09) * r, 0.82 * r], [0, s * 14, s * (i - 1) * 9]));
  }
  k.ball(r * 0.12, { ...paint('#ff7a94', [0, -0.14 * r, 1.06 * r], 0, { scale: [1.3, 0.85, 0.8] }), seg: 7 }); k.ball(r * 0.26, { ...paint(pale, [0, -0.55 * r, 0.7 * r], 0, { id: 0.3 }), seg: 9 });
  if (o.mouth === 'o') k.ball(r * 0.17, { ...paint('#8c2a4a', [0, -0.52 * r, 0.93 * r], 0, { scale: [1, 1.2, 0.5] }), seg: 8 });
}

// ------------------------------------------------------------------------------------------------------ King Adorah

/** Which way King Adorah looks: at whoever leads, while he runs round her; otherwise where they will come from. `from`, `to` = that stretch of the main road. */
const watch = (c: MotionContext, from: number, to: number, a = -60, turn = -285): number => { const s = (c.chase?.laser ?? 0) - 16, u = (s - from) / (to - from); return u < 0 || u > 1.05 ? a : a + turn * Math.min(1, u); };
/** She is one golden heap in the middle of the stadium: body, two tails, wings like a deck chair, three necks. `span` = metres along the lap where one is on the terraces; `at`, `turn` = where her heads wait for them and how far they follow; `words` = what they say. */
export function adorah(k: TrackKit, span: [number, number], o: { at?: number; turn?: number; words?: [string, string, string] } = {}): void {
  const gold = (at: V3, rot: Prim['rot'] = 0, o: Partial<Prim> = {}): Prim => ({ mat: 'scales', at, rot, surf: 'slick', id: 0.5, ...o });
  k.group({ at: [STADIUM.x, 0, STADIUM.z], rot: -60 }, () => {
    k.ball(11.5, { ...gold([0, 4.5, -3], 0, { scale: [1.15, 0.78, 1.3] }), seg: 16 }); k.ball(7.6, { ...gold([0, 6.4, 7]), seg: 14 }); k.ball(6.2, { ...paint('#fff0c4', [0, 5.4, 9.4], 0, { scale: [1, 1.05, 0.9] }), seg: 12 });
    for (const s of [-1, 1]) { k.ball(3.1, { ...gold([s * 6.6, 1.6, 12], 0, { scale: [1, 0.8, 1.5] }), seg: 10 }); for (let i = -1; i < 2; i++) k.cone(0.4, 1.3, { ...paint('#fffaf0', [s * 6.6 + i * 1.3, 1, 16], [86, 0, 0]), sides: 5 }); k.ball(5.4, { ...gold([s * 10.4, 4, -8], 0, { scale: [0.8, 1, 1.25] }), seg: 10 });
      const w = (a: number): [number, number] => [Math.sin(a * RAD), Math.cos(a * RAD)]; k.group({ at: [s * 7, 10.5, -5], rot: [-14, s * 62, s * 10] }, () => { const P: [number, number][] = [[0, 0]]; for (let i = 0; i <= 4; i++) { const a = -8 + i * 27, [x, y] = w(a); P.push([x * 17, y * 17]); if (i < 4) { const [u, b] = w(a + 13); P.push([u * 13, b * 13]); } } k.extrude(P, 0.4, { mat: 'paint', tint: '#e8803c', solid: false }); for (let i = 0; i <= 4; i++) { const [x, y] = w(-8 + i * 27); k.tube([[0, 0, 0], [x * 8.6, y * 8.6, 0.5], [x * 17, y * 17, 0]], (u) => 0.65 - 0.4 * u, { mat: 'scales', sides: 6, solid: false }); } }); }
    for (let i = 0; i < 7; i++) k.cone(1.1 - i * 0.06, 2.2, { ...paint('#ff8a5c', [0, 13.2 - Math.abs(i - 2) * 0.9, 4 - i * 3], [-14, 0, 0]), sides: 5 });
  });
  const necks: [number, number, number, Hex, string, number, 'o' | 'line'][] = [[-34, 15, 17.5, '#ffcf52', 'YES', 0, 'line'], [0, 10, 24, '#ffd866', 'NO', 0.9, 'line'], [36, 15, 18.5, '#ffcf52', 'LUNCH', 0, 'o']];
  necks.forEach(([side, out, y, fur, said, lid, mouth], i) => k.mover(`adorah ${i}`, { solid: false, motion: (t, p, q, c) => { p.set(STADIUM.x, 0, STADIUM.z); const a = watch(c, span[0], span[1], o.at, o.turn); E.set(0.05 * Math.sin(t * 1.3 + i * 2), (a + side * 0.9) * RAD + 0.12 * Math.sin(t * 0.8 + i * 2.2), 0.04 * Math.sin(t * 1.7 + i), 'YXZ'); q.setFromEuler(E); }, build: () => {
    k.tube([[0, 5, 0], [0, 9, 2], [0, y - 5, out * 0.45], [0, y - 1, out * 0.8]], (u) => 3 - 1.1 * u, { mat: 'scales', sides: 9, solid: false, id: 0.5 }); k.group({ at: [0, y, out], rot: [10, 0, 0] }, () => { head(k, 4.6, { fur, mat: 'paint', pale: '#fff0c4', lid, mouth }); for (const s of [-1, 1]) k.cone(0.6, 2.6, { ...paint('#fff6dc', [s * 1.6, 4, 0.6], [16, 0, -s * 8]), sides: 6 });
      if (i === 1) { k.cyl(2, 1.1, { mat: 'glow', tint: '#ffd23f', at: [0, 4.2, -0.2], sides: 10, open: true, solid: false }); for (let j = 0; j < 5; j++) k.cone(0.45, 1.3, { mat: 'glow', tint: '#ffd23f', at: [1.7 * Math.sin(j * 1.257), 5.2, -0.2 + 1.7 * Math.cos(j * 1.257)], sides: 4, solid: false }); }
      const word = o.words?.[i] ?? said; k.sign({ at: [0, 8.6, 0], size: [word.length > 3 ? 7.4 : 5.4, 3.4], text: word, font: 'hand', fg: '#3a2342', bg: '#fffaf0', border: '#3a2342', shape: 'cloud', double: true }); }); } }));
  for (const s of [-1, 1]) k.mover(`adorah tail ${s}`, { solid: false, motion: (t, p, q) => { p.set(STADIUM.x, 0, STADIUM.z); q.setFromAxisAngle(v.set(0, 1, 0), (120 + s * 26 + 11 * Math.sin(t * 1.6 + s)) * RAD); }, build: () => { k.tube([[0, 2.4, 10], [s * 2, 3, 15], [s * 5, 5, 18.5], [s * 7, 9, 19.5]], (u) => 1.9 - 1.2 * u, { mat: 'scales', sides: 8, solid: false, id: 0.5 }); k.ball(1.8, { ...paint('#ff8a5c', [s * 7, 9.6, 19.5]), seg: 8 }); } });
}

// ---------------------------------------------------------------------------------------------------------- Meowthra

const NEST: V3 = [-118, 69, 8];
const BIG = 1.3;
/** Her round: past the runway, out over the bay and back. She is high where cats glide, or a wing would fill somebody's picture, and low out over the bay, where one looks down on her. When the lights go on she finishes it and hangs still on two threads, beside the way to the door. The threads have been there all the time. She flies head first (round to the left, that wing down) and turns to the door when she stops. */
function flying(t: number, c: MotionContext, p: Vector3, q: Quaternion, way: number): number {
  const a0 = way * (t - Math.max(0, c.finalT)) * 0.34 + 0.6, d = c.finalT < 0 ? 0 : ((way * (2.4 - a0) % 6.2832) + 6.2832) % 6.2832, u = c.finalT < 0 ? 0 : Math.min(1, c.finalT / (4 + 1.2 * d)), stop = F.ease(0.5, 1, u), a = a0 + way * d * (1 - (1 - u) ** 2), x = NEST[0] - 47 * Math.cos(a), z = NEST[2] + 47 * Math.sin(a);
  p.set(x, NEST[1] + 3 + 10 * Math.cos(a) + 1.1 * Math.sin(t * 2.4) * (1 - stop), z); E.set(0.06 * Math.sin(t * 0.7), a - 1.66 * stop + 0.1 * stop * Math.sin(t * 0.6), -0.2 * (1 - stop) + 0.05 * stop * Math.sin(t * 1.1), 'YXZ'); q.setFromEuler(E); return stop;
}
/** `way` -1 = the film runs backwards, and so does she. */
export function meowthra(k: TrackKit, way = 1): void {
  k.mover('meowthra', { solid: false, motion: (t, p, q, c) => { flying(t, c, p, q, way); }, build: () => k.group({ scale: BIG }, () => {
    const fluff = (z: number, r: number, c: Hex): void => { k.ball(r, { ...paint(c, [0, 0, z], 0, { id: 0.4 }), seg: 10 }); }; fluff(4.4, 3.1, '#fff4dc'); fluff(1.2, 2.8, '#ffe2b0'); fluff(-2, 2.5, '#f7c88a'); fluff(-5, 2, '#eaa864'); fluff(-7.6, 1.4, '#d98a50');
    k.group({ at: [0, 1.2, 8] }, () => head(k, 2.5, { fur: '#fff0d0', eye: '#59b8ff', mouth: 'line' })); for (const s of [-1, 1]) { k.tube([[s * 0.8, 3.2, 8.6], [s * 2, 5.4, 10], [s * 3.4, 6, 12]], 0.13, { ...paint('#8a5a3a', [0, 0, 0]), sides: 4 }); for (let i = 0; i < 5; i++) k.box(1.1 - i * 0.12, 0.08, 0.3, paint('#c98a5a', [s * (1.7 + i * 0.36), 4.9 + i * 0.22, 9.7 + i * 0.5], [0, 0, s * 30])); for (let i = 0; i < 3; i++) k.tube([[s * 1.8, -1.6, 4 - i * 2.4], [s * 3, -3, 4.4 - i * 2.4], [s * 2.6, -4.6, 4.8 - i * 2.4]], 0.28, { ...paint('#8a5a3a', [0, 0, 0]), sides: 5 });
      for (let i = 0; i < 7; i++) k.box(0.12, 0.42, 0.34, { mat: 'glow', tint: '#fff3b8', at: [s * (2.9 - Math.abs(i - 5) * 0.1), -0.3, 5.4 - i * 0.95], solid: false }); }
    for (const z of [3, -4]) k.cyl(0.045, 60, { ...paint('#fffaf0', [0, 1.6, z]), sides: 3, open: true });
  }) });
  const half: [number, number][] = [[0, 4], [5, 8.4], [12, 11], [17, 10], [18, 6], [15, 1.4], [10, -0.6], [11.6, -4], [10, -8.4], [6, -10], [2.4, -7], [0, -3]];
  for (const s of [-1, 1]) k.mover(`meowthra ${s < 0 ? 'left' : 'right'} wing`, { solid: false, motion: (t, p, q, c) => { const stop = flying(t, c, p, q, way); p.add(v.set(s * 1.8 * BIG, 1.4 * BIG, BIG).applyQuaternion(q)); q.multiply(q2.setFromAxisAngle(v.set(0, 0, 1), s * ((0.5 * Math.sin(t * 3.35) + 0.12) * (1 - stop) + 0.3 * stop))); }, build: () => { k.extrude(half.map(([x, y]): [number, number] => [x, y]), 0.24, { mat: 'wing', solid: false, rot: [90, 0, 0], scale: [s * BIG, -BIG, 1] }); } });
}

// ---------------------------------------------------------------------------------------------------------- Mecha-Fido

export const FIDO: V3 = [-36, SEA - 1, -51];
/** Where his ball comes down on the elevated line, and how high that is. */
const PLAY = { z: -77.5, y: 14.2, r: 2.7, beats: 8 };
/** `way` -1 = the ball comes out of the bay and goes back into his mouth. */
export function fido(k: TrackKit, way = 1): void {
  const round = (t: number): number => { const u = ((t * BPM) / 60 / PLAY.beats) % 1; return way < 0 ? (1.12 - u) % 1 : u; };
  const steel = (at: V3, rot: Prim['rot'] = 0, o: Partial<Prim> = {}): Prim => paint('#a9c0dc', at, rot, { surf: 'slick', ...o }), dark = '#4d5a86', still = (c: MotionContext): number => F.ease(0, 1.6, c.finalT);
  k.group({ at: FIDO, rot: 180 }, () => {
    k.box(9, 7.5, 15, { ...steel([0, 9, -4]), round: 1.4 }); k.box(9.6, 1, 11, paint('#e8553c', [0, 13.2, -4])); for (const s of [-1, 1]) for (const z of [1, -9]) { k.cyl(1.5, 10, { ...paint(dark, [s * 3.4, 0, z]), sides: 9 }); k.box(3.6, 2.4, 3.6, { ...steel([s * 3.4, 6.4, z]), round: 0.5 }); k.box(3.6, 1.6, 4.6, { ...steel([s * 3.4, 0, z + 0.6]), round: 0.5 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.ball(0.4, { ...paint('#ffd23f', [s * 4.7, 11.2 + (i % 2) * 2.8, -9 + i * 3.2]), seg: 6 });
    k.cyl(3.2, 5, { ...paint(dark, [0, 14.5, 3.4], [30, 0, 0]), sides: 10 }); k.cyl(3.5, 1.2, { ...paint('#e8553c', [0, 16.6, 4.6], [30, 0, 0]), sides: 12 }); k.cyl(1.2, 0.3, { mat: 'glow', tint: '#ffd23f', at: [0, 14, 7.6], rot: [100, 0, 0], sides: 10, solid: false });
  });
  // his face hangs beside the line. He looks where the ball is going
  k.mover('fido head', { solid: false, motion: (t, p, q, c) => { const u = round(t), off = still(c); p.set(FIDO[0], FIDO[1] + 21.4 - 3.4 * off + 0.5 * Math.sin(t * 5) * (1 - off), FIDO[2] - 7.6); E.set((0.1 + 0.28 * Math.sin(Math.PI * Math.min(1, u * 2.4))) * (1 - off) + 0.5 * off, Math.PI + 0.22 * Math.sin(t * 1.4) * (1 - off), 0.2 * Math.sin(t * 1.1) * (1 - off), 'YXZ'); q.setFromEuler(E); }, build: () => {
    k.box(8, 6.4, 7, { ...steel([0, -2.6, 0]), round: 1.2 }); k.box(5, 3, 5.4, { ...paint('#eaf1fa', [0, -2.5, 5]), round: 0.9 }); k.box(4.4, 1.2, 4.8, { ...paint(dark, [0, -3.9, 4.7], [8, 0, 0]), round: 0.4 }); k.ball(1.1, { ...paint('#2b1b3a', [0, 0.3, 7.7]), seg: 9 }); for (let i = -1; i < 2; i++) k.box(0.7, 0.5, 0.4, paint('#ffffff', [i * 1.3, -2.8, 7.5])); k.box(6.4, 1.8, 0.6, { mat: 'glow', tint: '#ff4a3a', at: [0, 0.7, 3.4], solid: false }); for (const s of [-1, 1]) { k.box(0.9, 1.1, 0.4, { mat: 'glow', tint: '#fff3b8', at: [s * 1.7, 1, 3.7], solid: false }); k.cone(1.7, 4.4, { ...paint(dark, [s * 2.9, 3.4, -1.2], [-6, 0, -s * 14]), sides: 4 }); k.cone(1, 2.8, { ...paint('#ff9db0', [s * 2.95, 3.6, -0.5], [-6, 0, -s * 14]), sides: 4 }); k.cyl(1.3, 0.6, { ...paint('#e8553c', [s * 3.9, 0.6, 0], [0, 0, -s * 90]), sides: 10 }); k.box(1.5, 0.35, 0.5, paint(dark, [s * 1.8, 2.75, 3.5], [0, 0, -s * 14])); }
    k.cyl(0.14, 3, { ...paint('#ffd23f', [0, 3.6, -1]), sides: 5 }); k.ball(0.5, { mat: 'glow', tint: '#6dff9a', at: [0, 6.8, -1], seg: 7, solid: false }); k.box(1.7, 1.6, 0.3, paint('#ff7a94', [1.1, -4.6, 7], [16, 0, 0]));
  } });
  k.mover('fido tail', { solid: false, motion: (t, p, q, c) => { p.set(FIDO[0], FIDO[1] + 15, FIDO[2] + 11.4); E.set(-0.7 + 0.9 * still(c), 0, 0.75 * Math.sin((t * BPM * Math.PI) / 60) * (1 - still(c)), 'YXZ'); q.setFromEuler(E); }, build: () => { for (let i = 0; i < 5; i++) k.ball(0.95 - i * 0.08, { ...steel([0, 0.5 + i * 1.5, i * i * 0.1]), seg: 8 }); k.ball(1, { mat: 'glow', tint: '#ff7a5a', at: [0, 8.2, 2.4], seg: 8, solid: false }); } });
  // out of his mouth, once on the line, and splash. Always on the same beat, always on the same half of the road
  const PZ = [FIDO[2] - 14, PLAY.z, PLAY.z - 17], T1 = 0.24, T2 = 0.56;
  k.mover('fido ball', { solid: false, hazard: { kind: 'spin', radius: PLAY.r, when: (_t, c) => c.finalT < 0 }, motion: (t, p, q, c) => {
    const u = round(t), x = u < T1 ? u / T1 : (u - T1) / (T2 - T1); if (c.finalT >= 0 || u < 0 || u > T2) { p.set(FIDO[0], c.finalT >= 0 ? SEA + 0.6 : FIDO[1] + 18.6, c.finalT >= 0 ? -58 : PZ[0]); if (u < 0.94 && c.finalT < 0) p.y = -900; q.identity(); return; }
    const first = u < T1, a = first ? FIDO[1] + 18.6 : PLAY.y + PLAY.r, b = first ? PLAY.y + PLAY.r : SEA - 4, h = first ? 3.5 : 7; p.set(FIDO[0], a + (b - a) * x + 4 * h * x * (1 - x), first ? PZ[0] + (PZ[1] - PZ[0]) * x : PZ[1] + (PZ[2] - PZ[1]) * x); q.setFromAxisAngle(v.set(1, 0, 0), -t * 5);
  }, build: () => { k.ball(PLAY.r, { ...paint('#d8f25a', [0, 0, 0]), seg: 12 }); k.torus(PLAY.r * 0.98, 0.16, { ...paint('#ffffff', [0, 0, 0], [70, 0, 20]), seg: 20, sides: 5 }); } });
  k.torus(PLAY.r + 0.5, 0.14, { ...paint('#ff4a3a', [FIDO[0], PLAY.y - 0.12, PLAY.z]), seg: 20, sides: 4 });
}

// ------------------------------------------------------------------------------------------- the army, and the red dot

export function tank(k: TrackKit): void {
  k.box(1.5, 0.42, 2.2, paint('#8fa36a', [0, 0.2, 0])); for (const s of [-1, 1]) k.box(0.42, 0.44, 2.4, { ...paint('#4f5a4a', [s * 0.72, 0, 0]), round: 0.14 }); k.cyl(0.55, 0.42, { ...paint('#a4b87a', [0, 0.62, -0.1]), sides: 9 }); k.cyl(0.13, 1.5, { ...paint('#6b7a55', [0, 0.84, 0.3], [82, 0, 0]), sides: 7 }); k.box(0.3, 0.3, 0.03, paint('#ffffff', [0.77, 0.36, 0], [0, 90, 0]));
}
/** A row of tanks beside the road. When they fire, a little flag comes out. `at`, `yaw` = the first one and where it aims. */
export function battery(k: TrackKit, name: string, at: V3, yaw: number, n: number): void {
  // at the measure of the town: each of them is as long as a paw
  k.prop('tank', () => k.group({ scale: 0.36 }, () => tank(k))); const a = yaw * RAD, N = n * 2, step: V3 = [Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1], where = (i: number): V3 => [at[0] + step[0] * i, at[1], at[2] + step[2] * i], back = (i: number, d: number): V3 => { const p = where(i); return [p[0] - Math.sin(a) * d, p[1], p[2] - Math.cos(a) * d]; };
  for (let i = 0; i < N; i++) for (const d of [0, 1.3]) k.place('tank', { at: back(i, d + (i % 2) * 0.2), rot: yaw, solid: false });
  k.mover(`${name} flags`, { solid: false, castShadow: false, motion: (t, p, q, c) => { const x = F.beat(t, BPM / 4), out = c.finalT >= 0 ? 1 : x.k < 0.12 ? F.ease(0, 0.08, x.k) : 1 - F.ease(0.62, 0.9, x.k), d = -0.56 * (1 - out); q.identity(); p.set(Math.sin(a) * d, 0.2 * d, Math.cos(a) * d); }, build: () => {
    for (let i = 0; i < N; i++) k.group({ at: back(i, (i % 2) * 0.2), rot: yaw, scale: 0.42 }, () => { k.cyl(0.035, 1.5, { ...paint('#8a6a5a', [0, 0.92, 1.3], [82, 0, 0]), sides: 4 }); k.sign({ at: [0, 0.9, 2.74], size: [1.5, 0.9], text: ['pop', 'POP', 'SHOO', 'PLEASE'][i % 4], font: 'display', fg: '#ffffff', bg: '#e2503f', double: true }); });
  } });
}
/** Nobody can say who holds the pointer. It runs ahead of the leader, and it is what gets them all to go round the town. */
export function redDot(k: TrackKit): void {
  F.chaser(k, 'laser', { lead: 19, speed: 70, den: 24, when: (t) => t > -1, lift: 0.1, pose: (t, p, _q, c) => { if (c.finalT > 0.5) p.set(0, -900, 0); else p.set(2.6 * Math.sin(t * 2.1) + 1.1 * Math.sin(t * 5.3), 0, 1.6 * Math.sin(t * 3.7)); }, build: () => { k.cyl(0.75, 0.05, { mat: 'glow', tint: '#ff1428', at: [0, 0, 0], sides: 14, solid: false }); k.cyl(1, 0.03, { mat: 'glow', tint: '#ff4a5a', at: [0, -0.02, 0], sides: 16, solid: false }); } });
}
