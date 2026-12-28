// Silent Pill, part 11: who is in tonight. Everybody here frightens, and everybody here wants something quite ordinary: a hug, a nap, a scratch behind the ear.
import { Quaternion, Vector3 } from 'three';
import { lerp, smooth } from '../../core/math.ts';
import type { CatLook, Motion, StarPose, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { coneHead, LOOK } from './vet_cone.ts';
import { CREAM, DARK, gloss, INK, lamp, LATEX, matte, metal, RED, STEEL_, thin, WHITE, YELLOW } from './vet_look.ts';
import { inTurn, plate } from './vet_parts.ts';
import { thermometer } from './vet_treat.ts';
import { BEAT, beat, DEEP, DUCT, WAITING } from './vet_plan.ts';

const UP = new Vector3(0, 1, 0), yaw = (q: Quaternion, deg: number): void => { q.setFromAxisAngle(UP, (deg * Math.PI) / 180); };
const PLAIN: CatLook = { size: 1, chonk: 1, legs: 1, head: 1.08, ears: 1, earFold: 0, snout: 0.95, tail: 1, tailFluff: 0.95, fluff: 0.3, coat: { pattern: 'solid', base: '#f2efe8', second: '#c9c4bc' }, eyes: { left: '#8fd8ff' }, nose: '#d9788a' };
const TALL: CatLook = { ...PLAIN, size: 1.08, chonk: 0.92, fluff: 0.12, quirks: ['upright'] };

/** Laps one and two: out of the door on the right, over the corridor, into the frame of the door on the left. It does not suit him, the cone. */
export function patrol(k: TrackKit): void {
  k.mover('conehead', { solid: false, hazard: { kind: 'spin', radius: 3.4, offset: [0, 4, 0], when: (_t, c) => c.finalT < 0 }, avoid: 7, motion: (t, p, q, c) => { const b = beat(t), shake = b.bonk >= 0 && b.bonk < 0.9 ? Math.exp(-b.bonk * 4) : 0; p.set(lerp(BEAT.x0, BEAT.x1, b.k) + shake * 1.2, c.finalT >= 0 ? -900 : 0.14 * Math.abs(Math.sin(t * 5)), BEAT.z); yaw(q, -90 + 180 * b.turn); q.multiply(TILT.setFromAxisAngle(ROLL, 0.05 * Math.sin(t * 5) + 0.12 * shake * Math.sin(t * 40))); }, build: () => coneHead(k, 'Cone Head', 4.7, (t) => (beat(t).bonk >= 0 ? 'lose' : 'walk')) });
  // where he comes from: a cupboard with a night light
  k.box(17, 19, 14, { mat: 'slabwall', at: [56.4, -0.2, BEAT.z], rot: 90, only: 'visual' }); k.blocker(17, 19, 1, { at: [49.6, 0, BEAT.z], rot: 90 }); k.light([51, 8, BEAT.z], '#ffb46a', { radius: 20, intensity: 1.1, flicker: 'candle' }); plate(k, 'KEEP CALM\nHE CANNOT SEE SIDEWAYS', [47.9, 21, BEAT.z], -90, [15, 4], { fg: RED });
}
const TILT = new Quaternion(), ROLL = new Vector3(0, 0, 1);

/** Two of them, at the end of the corridor, holding paws. */
export function twins(k: TrackKit): void {
  const look: CatLook = { ...TALL, size: 0.96, coat: { pattern: 'points', base: '#fbf4ea', second: '#8a6a5a' }, eyes: { left: '#8fd8ff' }, accessory: 'uniform-skirt', accessoryColor: '#8fc0e8' }; for (const s of [-1, 1]) k.star(`twin${s}`, look, { at: [32 + s * 2.5, 1.3, -134.4], rot: 0, scale: 3.1, act: (t) => (t % 7 < 5 ? 'stand' : 'wave') });
  k.zone('trigger', [32, 4, -66], [26, 12, 6], { name: 'sfx:organSting', when: (_t, c) => c.finalT < 0 });
}

/** A nurse: somebody blew up a glove for the children, and then drew a face on it, and then she put it on. She is waiting for a high five. */
export function nurse(k: TrackKit, name: string, at: V3, rot: number, o: { phase?: number; scale?: number } = {}): void {
  const S = o.scale ?? 3.2, ph = o.phase ?? 0; k.mover(name, { solid: false, motion: (t, p, q) => { p.set(...at); const j = Math.floor((t + ph) * 2.6), tw = Math.sin(j * 12.99 + ph) * 0.5 + (Math.sin((t + ph) * 31) > 0.7 ? 0.08 : 0); yaw(q, rot + 13 * tw); q.multiply(TILT.setFromAxisAngle(ROLL, 0.13 * Math.sin(j * 7.7 + ph))); }, build: () => {
    k.star(name, { ...TALL, coat: { pattern: 'solid', base: '#f4f0ea', second: '#d8d2c8' }, accessory: 'uniform-skirt', accessoryColor: '#f4fbfa' }, { scale: S, act: (t): StarPose => ((t + ph) % 5 < 3.6 ? 'robot' : 'wave'), watch: false });
    k.group({ scale: S }, () => k.deco(() => {
      k.group({ at: [0, 2.42, 0.06], scale: 1.22 }, () => { k.ball(0.52, { ...matte(LATEX, [0, 0, 0]), scale: [1, 1.1, 0.8], seg: 16 }); for (let i = 0; i < 4; i++) { const a = -0.62 + i * 0.41; k.ball(0.14, { ...matte(LATEX, [Math.sin(a) * 0.72, 0.42 + Math.cos(a) * 0.42, 0]), rot: [0, 0, (-a * 180) / Math.PI], scale: [1, 2.6, 1], seg: 10 }); } k.ball(0.14, { ...matte(LATEX, [0.56, 0.02, 0]), rot: [0, 0, -66], scale: [1, 2.1, 1], seg: 10 });
        for (const s of [-1, 1]) k.ball(0.055, { ...matte(INK, [s * 0.17, 0.12, 0.405]), scale: [1, 1.5, 0.5], seg: 8 }); k.torus(0.2, 0.024, { ...matte(INK, [0, -0.03, 0.40]), rot: [96, 0, 0], arc: Math.PI, seg: 12, sides: 5 }); k.torus(0.2, 0.05, { ...matte('#b8d8e6', [0, -0.5, 0]), seg: 14, sides: 6 });
        k.box(0.42, 0.17, 0.2, { ...gloss(WHITE, [0, 0.36, 0.34]), rot: [-22, 0, 0], round: 0.05 }); k.box(0.13, 0.045, 0.02, { ...matte(RED, [0, 0.425, 0.43]), rot: [-22, 0, 0] }); k.box(0.045, 0.13, 0.02, { ...matte(RED, [0, 0.385, 0.446]), rot: [-22, 0, 0] }); });
    }));
  } });
}

/** She looks after the television. Lap by lap she gets further out of it. */
export function telly(k: TrackKit): void {
  const look: CatLook = { ...PLAIN, fluff: 1, tailFluff: 1.7, size: 0.95, coat: { pattern: 'bicolor', base: '#1c1c26', second: '#e9eef0', belly: '#e9eef0' }, eyes: { left: '#d8ff5a', sleepy: 0.35 }, quirks: ['cowlick'] }, z = WAITING.z0;
  k.star('Sadacat', look, { at: [-18, 20.6, z + 4.4], rot: 0, scale: 5, act: 'loaf', when: (_t, c) => c.leaderLap === 2, motion: (t, p) => { p.y += 0.25 * Math.sin(t * 0.9); } });
  k.star('Sadacat, sitting down', look, { at: [-41, 5.9, 104], rot: 180, scale: 4.4, act: 'sit', when: (_t, c) => c.leaderLap >= 3 });
}
/** Dr. Purrkins, for the little ones. He is made of plush, nobody is inside, and every lap he is a bit nearer. He has read about hugs. */
export function mascot(k: TrackKit): void {
  const spots: [number, number, number][] = [[-116, 48, 100], [-16, 32, 20], [35, 76, -152]];
  const look: CatLook = { ...TALL, chonk: 1.5, head: 1.7, ears: 1.2, legs: 0.85, coat: { pattern: 'tabby', base: '#f0a03c', second: '#c8702c', belly: '#ffe2b0' }, eyes: { left: '#ffffff' }, quirks: ['upright', 'googly', 'smile'], accessory: 'ringmaster', accessoryColor: '#5fb8a0', accessoryColor2: '#ffd23f' };
  spots.forEach(([x, z, r], i) => k.star(`Dr. Purrkins ${i + 1}`, look, { at: [x, 0, z], rot: r, scale: 4.4, act: i === 2 ? 'wave' : 'frozen', when: (_t, c) => (i === 2 ? c.leaderLap >= 3 : c.leaderLap === i + 1) }));
  k.cyl(7, 1.1, { mat: 'gloss', tint: YELLOW, at: [-116, -0.14, 48], sides: 20 }); plate(k, 'DR. PURRKINS SAYS:\nEVERYBODY GETS A HUG', [WAITING.x0 + 0.15, 21, 48], 90, [19, 5], { fg: WHITE, bg: '#c8702c' });
}
/** The one on duty behind the counter. As soon as somebody comes in, there is nobody. */
export function reception(k: TrackKit): void {
  k.star('Reception', { ...PLAIN, accessory: 'glasses', coat: { pattern: 'calico', base: '#fbf0dc', second: '#e08a3a', third: '#3a3038' }, eyes: { left: '#7ad07a' } }, { at: [-97, 4.3, 40], rot: 45, scale: 4.2, act: 'sit', motion: (t, p) => { const x = t % 11; p.y -= 5.4 * (x < 7 ? smooth(Math.min(1, Math.max(0, x / 0.4))) : 1 - smooth(Math.min(1, (x - 7) / 2.4))); } });
  k.box(8, 4.4, 8, { mat: 'wool', tint: '#8a5a6a', at: [-97, -0.14, 40], round: 0.8 });
}
/** The patient in bed six. */
export function floater(k: TrackKit): void {
  k.mover('floater', { solid: false, motion: (t, p, q) => { p.set(70, 12.5 + 1.3 * Math.sin(t * 0.8), 80); yaw(q, 92 + 6 * Math.sin(t * 0.5)); }, build: () => { k.star('Bed six', { ...PLAIN, coat: { pattern: 'tabby', base: '#d8c0a8', second: '#8a6a58', belly: '#fff4e4' }, chonk: 1.2 }, { at: [0, 0.9, 0], scale: 4, act: 'sleep' }); k.deco(() => { k.box(9, 0.7, 13, { mat: 'wool', tint: '#c8b0d8', at: [0, 0, 0], round: 0.3 }); for (const s of [-1, 1]) k.box(0.4, 5, 12, { mat: 'wool', tint: '#c8b0d8', at: [s * 4.4, -4.3, 0], rot: [0, 0, s * 7] }); }); } });
}

/** Last lap, down there: he has grown. The thermometer has grown with him, and so has the arm he holds it with. He is only looking for somebody with claws. As soon as the leader has come that far he walks along beside the bridge, in case it is this one; and then back to his place. */
const himself: Motion = (t, p, q, c) => { const up = smooth(Math.min(1, Math.max(0, (c.finalT - 9.6) / 3.4))); const s = F.since(t, c, 'visitor'), go = s < 0 ? 0 : F.ease(0.3, 3.1, s) - F.ease(6.5, 11, s), step = Math.min(1, Math.max(0, 4 * Math.min(s - 0.3, 3 - s), 4 * Math.min(s - 6.5, 11 - s))); p.set(159 - 27 * go, -47.5 - 46 * (1 - up) + 0.8 * Math.sin(t * 0.9) + step * 1.6 * Math.abs(Math.sin(t * 4)), -133); yaw(q, -14 + 20 * go + 7 * Math.sin(t * 0.5)); q.multiply(TILT.setFromAxisAngle(ROLL, step * 0.06 * Math.sin(t * 4))); };
export function giant(k: TrackKit): void {
  k.mover('giant', { solid: false, castShadow: false, motion: himself, build: () => coneHead(k, 'Cone Head himself', 15, 'stand', (_t, c) => c.finalT >= 0, true) }); longArm(k);
  F.remember(k, 'visitor', [160, DEEP + 6, -40], [24, 16, 8]);
  k.light([156, DEEP + 14, -108], '#ffd0a0', { radius: 44, intensity: 2.4 });
  k.board({ at: [100, DEEP + 13.5, -145.2], rot: 0, size: [34, 9.4], fg: '#ffd84a', bg: '#1a0c0c', small: '#ff9a6a', glow: 1.2, words: (t) => inTurn(PLEASE, t, 1.7) });
}
/** Where his paw is, and how far the thermometer in it leans over the bridge: 0.05 = upright, 1.6 = across. */
const CROSSING: V3 = [110, DEEP + 1.6, -114.2], dip = (t: number): number => { const u = (t % 4.4) / 4.4; return 1.55 * (smooth(Math.min(1, Math.max(0, (u - 0.42) / 0.16))) - smooth(Math.min(1, Math.max(0, (u - 0.84) / 0.16)))) + 0.05; };
/** From his sleeve to that paw, in a high bow. Without it nobody would think that the two belong together. It is made of cups that slide into each other, each with its rim outside, so it is always exactly as long as it has to be: about 60 units while he stands at the bend, 35 when he comes along. */
function longArm(k: TrackKit): void {
  const N = 28, SLEEVE = 7, L = 4.2, FUR = '#c9c2b4', STRIPE = '#8b8272', a = new Vector3(), b = new Vector3(), c1 = new Vector3(), d = new Vector3(), tan = new Vector3(), at = new Vector3(), Q = new Quaternion(), mix = (o: Vector3, x: number, y: number, z: number, w: number): Vector3 => o.set(a.x * x + b.x * y + c1.x * z + d.x * w, a.y * x + b.y * y + c1.y * z + d.y * w, a.z * x + b.z * y + c1.z * z + d.z * w);
  for (let i = 0; i < N; i++) { const u = i / (N - 1), v = 1 - u, sleeve = i < SLEEVE, r = sleeve ? 3.1 + i * 0.1 : 2.45 - 0.5 * u; k.mover(`long arm ${i}`, { solid: false, castShadow: false, motion: (t, p, q, c) => {
    if (c.finalT < 0) { p.set(0, -900, 0); q.identity(); return; } himself(t, at, Q, c); const lean = dip(t), sway = Math.sin(t * 1.3);
    a.set(-4, 23, 0.8).applyQuaternion(Q).add(at); d.set(CROSSING[0] + 2.3, CROSSING[1] + 1.2 * Math.cos(lean), CROSSING[2] + 1.2 * Math.sin(lean)); const far = a.distanceTo(d);
    b.set(-4 - far * 0.24, 37 + sway, 5).applyQuaternion(Q).add(at); c1.set(d.x + far * 0.2, d.y + 11 + 3.4 * Math.sin(lean) - sway, d.z - 5);
    mix(p, v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u); mix(tan, -v * v, v * v - 2 * v * u, 2 * v * u - u * u, u * u); q.setFromUnitVectors(UP, tan.normalize());
  }, build: () => k.deco(() => {
    if (sleeve) { k.cyl(r - 0.5, L, { mat: 'gown', at: [0, -L / 2, 0], r2: r, sides: 16, id: 0.42 }); if (i === SLEEVE - 1) k.torus(r, 0.36, { ...matte('#8fb8c0', [0, L / 2, 0]), seg: 18, sides: 6 }); return; }
    const band = i % 2 ? STRIPE : FUR; k.lathe([[r - 0.55, -L / 2], [r - 0.12, L / 2 - 1.15]], { ...matte(FUR, undefined, { id: 0.47 }), sides: 16 }); k.lathe([[r - 0.12, L / 2 - 1.15], [r, L / 2 - 0.5], [r - 0.14, L / 2 - 0.1], [r - 0.7, L / 2 + 0.1]], { ...matte(band, undefined, { id: 0.47 }), sides: 16 });
  }) }); }
}
/** A level crossing for the last lap: he holds his thermometer over the outer half of the bridge, up and down. The inner half is always free. */
export function barrier(k: TrackKit): void {
  const at = CROSSING, PAW = '#f0ebe0'; k.mover('barrier', { solid: false, hazard: { kind: 'spin', radius: 2.9, offset: [0, 10.4, 0], when: (_t, c) => c.finalT >= 0 }, motion: (t, p, q) => { p.set(...at); q.setFromAxisAngle(SIDE, dip(t)); }, build: () => {
    k.group({ at: [0, 7, 0], rot: [180, 0, 0] }, () => thermometer(k, 14));
    k.deco(() => { k.ball(2.6, { ...matte(PAW, [2.2, 1.2, 0], { id: 0.52 }), scale: [0.84, 1.14, 1], seg: 16 }); for (let i = 0; i < 4; i++) { const y = -1 + i * 1.46, x = i % 3 ? -0.5 : 0; k.tube([[2.4, y, 1.4], [1.1, y, 2.3], [x, y, 2.3]], 0.88, { ...matte(PAW, undefined, { id: 0.52 + (i % 2) * 0.05 }), sides: 10, step: 0.7 }); k.ball(0.98, { ...matte(PAW, [x, y, 2.25], { id: 0.52 + (i % 2) * 0.05 }), seg: 12 }); } k.ball(1.25, { ...matte(PAW, [0.7, 2, -1.9], { id: 0.55 }), scale: [1.3, 0.9, 0.9], seg: 12 }); }); // round toes, and a thumb behind
  } });
  k.group({ at: [at[0] - 10, DEEP - 3, at[2]] }, () => k.deco(() => { k.box(0.5, 9, 0.5, { ...gloss(YELLOW, [0, 0, 0]) }); for (const s of [-1, 1]) k.ball(0.8, { ...lamp(RED, [s * 1.1, 8.2, 0.3]), seg: 10 }); }));
  plate(k, 'HOLD STILL', [at[0] - 10, DEEP + 7.6, at[2] + 0.5], 30, [8, 2.4], { fg: RED, bg: WHITE });
}
const SIDE = new Vector3(1, 0, 0);
const PLEASE = [{ big: 'PLEASE.', small: 'it is behind the left ear' }, { big: 'A BIT HIGHER.', small: 'just a scratch. just one' }, { big: 'PLEASE.', small: 'I cannot reach it with this on' }];

/** Something tall with a flared head stands in the fog, straight ahead. It is a coat stand, and the wind has turned its umbrella inside out. On the second lap it stands nearer to the road; on the last one it does not stand there. */
export function lurker(k: TrackKit): void {
  const cloth = '#4a5058', spots: V3[] = [[-97, 0, 160], [-89.6, 0, 150]]; k.mover('coat stand', { castShadow: false, motion: (_t, p, q, c) => { const s = spots[c.leaderLap === 1 ? 0 : 1]; p.set(s[0], c.finalT >= 0 ? -900 : 0, s[2]); yaw(q, c.leaderLap === 1 ? 82 : 64); }, build: () => {
    k.cyl(0.4, 15, { ...matte(DARK, [0, 0, 0]), sides: 8, surf: 'slick' }); k.deco(() => {
      k.cyl(2.2, 0.6, { ...matte(DARK, [0, 0, 0]), sides: 12 }); k.lathe([[3, 1.6], [2.3, 5], [2, 8.4], [1.4, 9.8], [0.3, 10.2]], { ...matte(cloth), sides: 14, solid: false }); for (const s of [-1, 1]) k.tube([[s * 1.3, 9.6, 0], [s * 2.8, 7.4, 0.5], [s * 2.9, 4, 1]], 0.7, { ...matte(cloth), sides: 8 }); for (let i = 0; i < 4; i++) k.ball(0.24, { ...lamp('#d8c89a', [0, 8 - i * 1.5, 2.05 + i * 0.16]), seg: 6 });
      k.lathe([[0.3, 10.6], [2.4, 12.2], [5.2, 15.4]], { ...thin('#5a626c'), sides: 8, solid: false }); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.ball(0.26, { ...matte(DARK, [Math.sin(a) * 5.2, 15.4, Math.cos(a) * 5.2]), seg: 6 }); } k.tube([[2.9, 4.2, 1], [4.4, 0.2, 1.4]], 0.22, { ...matte('#8a6038'), sides: 5, straight: true, step: 20 }); });
  } });
  k.group({ at: [-104, 0, 170.5], rot: 88 }, () => { for (const s of [-1, 1]) k.cyl(0.4, 9, { ...matte('#6a5a4a', [s * 5, -0.2, -0.4]), sides: 6 }); k.board({ at: [0, 6.6, 0], size: [13.4, 5], fg: '#fff0c8', bg: '#33403e', small: '#cfe0c4', glow: 0.5, words: (_t, c) => STAND[c.finalT >= 0 ? 2 : c.leaderLap === 1 ? 0 : 1] }); });
}
const STAND = [{ big: 'JUST A COAT STAND', small: 'nothing to worry about' }, { big: 'JUST A COAT STAND', small: 'it was over here before' }, { big: 'WHAT COAT STAND', small: 'we never had a coat stand' }];

/** In the air duct there are eight cats, as there should be. The ninth hangs from the ceiling and has waited years for visitors. */
export function ninth(k: TrackKit, o: { back?: boolean } = {}): void {
  const R = k.curve(DUCT.pts.slice(4), { step: 1 }), at = (s: number, body: () => void): void => { const f = R.at(s); k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI }, body); };
  const W = 7, SLIME: CatLook = { ...PLAIN, size: 1, chonk: 0.85, head: 1.25, ears: 0.8, tail: 1.35, fluff: 0, tailFluff: 0.2, coat: { pattern: 'solid', base: '#23262f', second: '#3a4250' }, eyes: { left: '#a8ff5a' }, nose: '#5a6a70', quirks: ['smile'], accessory: 'bell' };
  at(37, () => { k.sign({ at: [W - 0.5, 5.2, 0], rot: -90, size: [7.4, 4], text: 'DO NOT\nLOOK UP', fg: RED, bg: WHITE, border: RED, font: 'display', shape: 'round' }); });
  at(91, () => { k.box(0.5, 5.4, 9.6, { ...matte(DARK, [W - 0.35, 2.6, 0]), solid: false }); k.board({ at: [W - 0.75, 5.3, 0], rot: -90, size: [9, 4.8], fg: '#7dff9a', bg: '#10201a', small: '#c8ffd8', glow: 1.3, words: (t) => inTurn(COUNT, t, 0.9) }); });
  { const f = R.at(76), P = f.pos, turn = (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI + (o.back ? 0 : 180); k.star('The ninth', SLIME, { at: [P.x, P.y + 10.3, P.z], rot: turn, scale: 3.1, act: (t) => (t % 5 < 3 ? 'sit' : 'wave'), mood: 'panic', motion: (t, p, q) => { p.y += 0.25 * Math.sin(t * 1.3); q.multiply(TILT.setFromAxisAngle(ROLL, Math.PI + 0.10 * Math.sin(t * 1.7))); } }); k.light([P.x, P.y + 5, P.z], '#9dff7a', { radius: 15, intensity: 1.1 }); }
  k.zone('trigger', [40, 44, -38], [6, 12, 16], { name: 'sfx:sonar' });
}
const COUNT = [{ big: '8 CATS', small: 'in the duct. normal' }, { big: '8 CATS', small: 'in the duct. normal' }, { big: '9 CATS', small: 'in the duct. hm' }];

/** The balloon at the drain, and what one gets at the end of it all. */
export function gifts(k: TrackKit): void {
  k.mover('balloon', { solid: false, motion: (t, p, q) => { p.set(-104.5 + 0.8 * Math.sin(t * 0.7), 9.4 + 0.7 * Math.sin(t * 1.1), 184); q.setFromAxisAngle(ROLL, 0.12 * Math.sin(t * 0.7)); }, build: () => k.deco(() => { k.ball(3.1, { ...gloss('#e8323c', [0, 0, 0]), scale: [1, 1.16, 1], seg: 20 }); k.cone(0.6, 0.9, { ...gloss('#b8222c', [0, -4.2, 0]), sides: 8 }); k.ball(0.7, { ...matte('#ffd0d0', [-1.1, 1.5, 2.3]), scale: [1, 1.4, 0.4], seg: 8 }); k.tube([[0, -4, 0], [0.5, -6, 0.4], [-0.3, -8, 1], [0, -10, 1.6]], 0.09, { ...matte(CREAM), sides: 5 }); }) });
  const x = 58; k.group({ at: [x, 0, 172] }, () => { for (const s of [-1, 1]) k.cyl(0.5, 24, { ...metal(STEEL_, [0, -0.2, s * 15]), sides: 10 }); k.box(0.6, 7, 30, { ...matte(DARK, [0.1, 11.8, 0]), solid: false }); });
  k.board({ at: [x + 0.5, 15.4, 172], rot: 90, size: [29, 6.4], fg: '#7dff9a', bg: '#1c2a24', small: '#d8ffe0', glow: 1, words: (t, c) => (c.finalT >= 0 ? inTurn(BRAVE, t, 1.2) : inTurn(DONE, t, 3)) });
}
/** And at the very end, in the fog beside the line: somebody has found the spot. */
export function relief(k: TrackKit): void {
  const [x, z] = [10, 154], late = (_t: number, c: { finalT: number }): boolean => c.finalT >= 0;
  k.star('Cone Head, at last', LOOK, { at: [x, 0, z], rot: 40, scale: 4.7, act: 'cuddle', mood: 'happy', watch: false, when: late });
  k.star('The one with the claws', { ...PLAIN, coat: { pattern: 'calico', base: '#fbf0dc', second: '#e08a3a', third: '#3a3038' }, quirks: ['upright'], accessory: 'glasses' }, { at: [x - 6.4, 0, z - 1.6], rot: 80, scale: 4.2, act: 'wave', watch: false, when: late });
  k.mover('conedown', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(x + 15, late(0, c) ? 4.6 : -900, z - 6); q.setFromAxisAngle(ROLL, 1.95); }, build: () => k.deco(() => { k.lathe([[1.4, 0], [5.1, 5.6]], { mat: 'conefoil', sides: 26, solid: false }); k.torus(5.1, 0.19, { ...gloss('#8fd0ff', [0, 5.6, 0]), seg: 28, sides: 6 }); }) });
  k.board({ at: [x - 1, 20.5, z - 4], rot: 40, size: [17, 5], fg: '#ffe9b0', bg: '#24302e', small: '#ff9a8a', glow: 0.7, words: (t, c) => (late(t, c) ? inTurn(AAAH, t, 1.6) : WANTED) });
}
const WANTED = { big: 'WANTED', small: 'one paw with claws. no questions' }, AAAH = [{ big: 'AAAAAH.', small: 'left a bit' }, { big: 'THERE.', small: 'exactly there' }, { big: 'THANK YOU.', small: 'three hundred years' }];
const DONE = [{ big: 'ALL DONE!', small: 'that was not so bad, was it' }, { big: 'JUST ONCE MORE', small: 'just the other ear' }, { big: 'EXIT ONLY', small: 'there is no exit' }], BRAVE = [{ big: 'I WAS BRAVE', small: 'at the vet today' }, { big: '*  I WAS BRAVE  *', small: 'sticker at the desk' }];
