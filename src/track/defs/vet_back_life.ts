// Second Opinion, part 6: who is up at this hour. He, who can see everything since he lost his cone, and does not care for it; three with torches; and those who have gone to bed after all.
import { Quaternion, Vector3 } from 'three';
import { mod, smooth } from '../../core/math.ts';
import type { CatLook, MotionContext, V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { torch } from './vet_back_look.ts';
import { floorOf, ROOF_A, ROOF_B, SKY2, TILES } from './vet_back_plan.ts';
import { LOOK } from './vet_cone.ts';
import { BLOOD_ORANGE, CREAM, DARK, gloss, INK, lamp, matte, metal, RED, STEEL_, WHITE, YELLOW } from './vet_look.ts';
import { inTurn, plate } from './vet_parts.ts';
import { TREAT, WAITING, WARD } from './vet_plan.ts';

const UP = new Vector3(0, 1, 0), SIDE = new Vector3(1, 0, 0), ROLL = new Vector3(0, 0, 1), Q = new Quaternion(), RAD = Math.PI / 180;

/** Up and down the corridor with a torch, for two laps: he looks under everything. On the first one he is bareheaded, on the second he has found something, and it is not it. */
export function searcher(k: TrackKit): void {
  const step = (t: number, p: Vector3, q: Quaternion): void => { const u = mod(t + 3, 17) / 17, there = u < 0.5, v = there ? u * 2 : 2 - u * 2, f = smooth(v); p.set(25.8 + 1.7 * Math.sin(t * 0.9), 0.14 * Math.abs(Math.sin(t * 5)), -74 + 58 * f); const near = Math.min(1, Math.min(u, Math.abs(u - 0.5), 1 - u) * 14); q.setFromAxisAngle(UP, (there ? 0 : Math.PI) + 0.5 * Math.sin(t * 1.3) + (1 - near) * 1.2); q.multiply(Q.setFromAxisAngle(SIDE, 0.10 + 0.08 * Math.sin(t * 2.1))); };
  const gone = (c: MotionContext): boolean => c.finalT >= 0;
  k.mover('conehead', { solid: false, hazard: { kind: 'spin', radius: 2.9, offset: [0, 3.4, 0], when: (_t, c) => !gone(c) }, avoid: 6.5, motion: (t, p, q, c) => { step(t, p, q); if (gone(c)) p.y = -900; }, build: () => {
    const S = 4.7; k.star('Cone Head, without', LOOK, { scale: S, act: 'walk', watch: false, mood: 'sad' });
    k.group({ scale: S }, () => { k.deco(() => { k.lathe([[0.2, 1.98], [0.36, 1.86], [0.44, 1.5], [0.52, 0.9], [0.7, 0.24], [0.68, 0.2]], { mat: 'gown', sides: 20, solid: false }); k.torus(0.24, 0.05, { ...matte('#8fb8c0', [0, 1.96, 0.02]), seg: 14, sides: 6 }); }); k.sign({ at: [0, 1.36, -0.5], rot: [-9, 180, 0], size: [0.76, 0.44], text: 'HAVE YOU SEEN\nMY CONE?', fg: INK, bg: '#fff6d8', border: RED, font: 'hand' }); });
    torch(k, [3.1, 5.6, 2.6], [17, -4, 0], 24, 5.4); k.light([1, 3, 15], '#ffe0a0', { radius: 21, intensity: 1.5 });
  } });
  k.mover('not this one', { solid: false, castShadow: false, motion: (t, p, q, c) => { step(t, p, q); if (gone(c) || c.leaderLap !== 2) p.y = -900; }, build: () => k.deco(() => k.group({ at: [0, 11.2, 0.1], rot: [-7, 0, 5] }, () => { k.box(5.6, 0.5, 5.6, { ...gloss(BLOOD_ORANGE), round: 0.15 }); k.cone(2.2, 6.4, { ...gloss(BLOOD_ORANGE, [0, 0.4, 0]), sides: 18 }); k.cyl(1.62, 1.2, { ...gloss('#ffffff', [0, 2.2, 0]), r2: 1.24, sides: 18 }); })) });
}

const NIGHTCAP: CatLook = { size: 1, chonk: 1.15, legs: 1, head: 1.1, ears: 1, earFold: 0, snout: 0.95, tail: 1, tailFluff: 0.95, fluff: 0.4, coat: { pattern: 'tuxedo', base: '#3a3f5c', second: '#f4f0e6' }, eyes: { left: '#ffe07a' }, nose: '#d9788a', quirks: ['upright'] };
/** Those with torches: they stand where one has to know where to go, and light the way. */
export function watch(k: TrackKit): void {
  for (const [i, [x, y, z, r, S]] of ([[-94, 0, 150, 150, 3.4], [-124.4, 15, -59.2, 70, 2.6], [43.6, 0, -121, 40, 3.2], [82, 60, -16, 178, 3]] as const).entries()) k.mover(`watch${i}`, { solid: false, motion: (t, p, q) => { p.set(x, y, z); q.setFromAxisAngle(UP, r * RAD + 0.34 * Math.sin(t * 0.9 + i * 2)); }, build: () => { k.star(`Night watch ${i + 1}`, NIGHTCAP, { scale: S, act: 'stand' }); torch(k, [S * 0.5, S * 1.05, S * 0.55], [9, -6, 0], 19, 4.6); if (i < 3) k.light([0, 3, 11], '#ffe6b0', { radius: 19, intensity: 1.2 }); } });
}

/** They have fallen asleep over it. So have most of the others. */
export function sleepers(k: TrackKit): void {
  const look: CatLook = { ...NIGHTCAP, chonk: 0.95, fluff: 0.12, coat: { pattern: 'points', base: '#fbf4ea', second: '#8a6a5a' }, eyes: { left: '#8fd8ff' }, accessory: 'uniform-skirt', accessoryColor: '#8fc0e8' }; for (const s of [-1, 1]) k.star(`twin${s}`, look, { at: [32 + s * 2.7, 1.5, -134], rot: s * 20, scale: 3.1, act: 'sleep' });
  k.board({ at: [32, 9.4, -140], rot: 0, size: [9, 4], fg: '#8fd8ff', bg: '#1a2238', small: '#dff0ff', glow: 0.8, words: (t) => inTurn(ZZZ, t, 1.4) });
  k.star('Sadacat, at the pictures', { ...NIGHTCAP, fluff: 1, tailFluff: 1.7, size: 0.95, quirks: ['cowlick'], coat: { pattern: 'bicolor', base: '#1c1c26', second: '#e9eef0', belly: '#e9eef0' }, eyes: { left: '#d8ff5a', sleepy: 0.35 } }, { at: [-25.6, 6.5, 74.6], rot: 238 - 180 + 120, scale: 3.6, act: 'sit' });
  for (const [x, y, z, r, pose] of [[99, 22, 58, 40, 'sleep'], [114, 22, 58.6, -60, 'loaf'], [-20, 37.7, 40, 30, 'loaf'], [-60, 37.7, 60, 120, 'sleep'], [16, 37.7, 90, -120, 'sit'], [88, 59.6, -44, -20, 'sit'], [94, 59.6, -45, 10, 'sleep'], [24, 56.3, -14, 160, 'sit'], [-34, 56.3, -14, 150, 'wave'], [-40, 56.3, -56, 40, 'loaf'], [-84, 8, 27, 60, 'sleep'], [20, 0, 104, 200, 'wave'], [-60, 0, 100, 100, 'sit'], [40, 0, 104, 190, 'sleep']] as const) k.spectator([x, y, z], r, { pose });
}
const ZZZ = [{ big: 'z', small: 'for ever' }, { big: 'z z', small: 'and ever' }, { big: 'z z z', small: '(till five)' }];

/** What comes down a laundry chute while one is on the way up: three bundles, in turns, and always on another side. */
export function laundry(k: TrackKit, chute: Pipe): void {
  const L = chute.length, tints = ['#ff7f96', '#ffd23f', '#6fd0e8']; for (let i = 0; i < 3; i++) k.mover(`bundle${i}`, { solid: false, avoid: 5, hazard: { kind: 'spin', radius: 2, offset: [0, 2, 0], when: (t) => mod(t * 15 + (i * L) / 3, L) < L - 22 }, motion: (t, p, q) => {
    const s = L - 5 - mod(t * 15 + (i * L) / 3, L); if (s < 14) { p.set(0, -900, 0); return; } const a = chute.at(s, floorOf(s) + [38, -44, 4][i] + 26 * Math.sin(t * 1.1 + i * 2)); p.set(...a.at); N.set(...a.up); q.setFromUnitVectors(UP, N); q.multiply(Q.setFromAxisAngle(UP, t * 2.4 + i));
  }, build: () => k.deco(() => { k.ball(2.2, { mat: 'wool', tint: tints[i], at: [0, 1.9, 0], squash: 0.9, seg: 14 }); for (const [x, y, z, c] of [[1.4, 2.6, 0.8, 1], [-1.3, 2.2, 1.1, 2], [0.2, 3.4, -0.6, 0], [-0.6, 1.4, -1.6, 1]] as const) k.ball(1.1, { mat: 'wool', tint: ['#f4f0e4', tints[(i + 1) % 3], '#9a7ae0'][c], at: [x, y, z], scale: [1.5, 0.6, 0.8], seg: 9 }); k.tube([[1.8, 2, 0], [3, 1.2, 0.6], [3.6, 0.3, 0.2]], 0.45, { mat: 'wool', tint: '#f4f0e4', sides: 7 }); }) });
}
const N = new Vector3();

/** What stands about on roofs. Between the skylights there is a warm patch, and it is taken. */
export function aloft(k: TrackKit): void {
  // lanterns on both edges of the road up here
  k.prop('roof lamp', () => k.deco(() => { k.cyl(0.18, 2.2, { ...matte(DARK), sides: 5 }); k.ball(0.62, { ...lamp('#ffcf7a', [0, 2.5, 0]), seg: 9 }); for (const s of [-1, 1]) k.cone(0.3, 0.6, { ...matte(DARK, [s * 0.36, 2.9, 0]), sides: 4 }); }), { shadow: false });
  for (const [L, a, b] of [[ROOF_A, 0.05, 0.92], [ROOF_B, 0.12, 0.5], [TILES, 0.05, 0.86]] as const) for (const s of [-1, 1]) for (const q of L.beside(k, s * (L.pts[0].w + 0.9), 11, a, b)) k.place('roof lamp', { at: [q.at[0], q.at[1] - 0.3, q.at[2]], rot: q.yaw, solid: false });
  for (const [x, y, z] of [[84, 66, -26], [24, 62, -30], [-14, 43, 46], [-32, 43, 84]] as const) k.light([x, y, z], '#ffcf8a', { radius: 26, intensity: 1.1 });
  // low walls round the roofs
  const rim = (x0: number, x1: number, z0: number, z1: number, y: number): void => { k.deco(() => k.box(Math.abs(x1 - x0) + 1.2, 1.5, Math.abs(z1 - z0) + 1.2, { ...matte('#6f7fae', [(x0 + x1) / 2, y, (z0 + z1) / 2]) })); };
  rim(WARD.x0 - 1.4, SKY2.x1 + 53, WARD.z1 + 1, WARD.z1 + 1, WARD.h + 1.6); rim(138, 138, -51, 0, WARD.h + 1.6); rim(60, 138, -51.5, -51.5, WARD.h + 1.6); rim(TREAT.x0 - 1, 39, TREAT.z0 - 1, TREAT.z0 - 1, TREAT.h + 2.1); rim(TREAT.x0 - 1, 39, TREAT.z1 + 1, TREAT.z1 + 1, TREAT.h + 2.1); rim(WAITING.x0 - 1.4, WAITING.x0 - 1.4, 18, 118, 37.3);
  // a tank, ventilators, an aerial that gets one station, and washing
  k.group({ at: [118, 59.6, -40] }, () => { for (const x of [-4, 4]) for (const z of [-4, 4]) k.box(0.8, 7, 0.8, { ...metal('#7a86a8', [x, 0, z]) }); k.cyl(7, 11, { mat: 'planks', tint: '#8a90b8', at: [0, 7, 0], sides: 20 }); k.cone(7.8, 5, { ...matte('#55608c', [0, 18, 0]), sides: 20, solid: false }); }); k.sign({ at: [118 - 6.2, 72, -33.4], rot: -43, size: [9, 4], text: 'MILK\n(for emergencies)', fg: INK, bg: '#e8eefc', font: 'display', shape: 'round' });
  const vent = (at: V3, S: number, i: number): void => { k.box(6 * S, 4 * S, 6 * S, { ...matte('#7886b4', at) }); k.mover(`vent${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { p.set(at[0], at[1] + 4 * S, at[2]); q.setFromAxisAngle(UP, t * (1.5 + i * 0.4)); }, build: () => { k.ball(2.3 * S, { ...metal('#c8d4ec', [0, 1.4 * S, 0]), seg: 12, squash: 0.8 }); for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2; k.box(0.3 * S, 2.6 * S, 0.9 * S, { ...metal('#6a78a4', [Math.sin(a) * 2.1 * S, 0.3 * S, Math.cos(a) * 2.1 * S]), rot: (a * 180) / Math.PI }); } } }); };
  vent([74, 59.6, -8], 1.2, 0); vent([30, 56.2, -52], 1, 1); vent([-6, 37.4, 76], 1.1, 2); vent([-72, 37.4, 50], 1.3, 3);
  k.deco(() => { const [x, y, z] = [-52, 37.4, 34]; k.cyl(0.3, 15, { ...metal(STEEL_, [x, y, z]), sides: 6 }); for (let i = 0; i < 4; i++) k.box(9 - i * 1.7, 0.3, 0.3, { ...metal(STEEL_, [x, y + 9 + i * 1.7, z]) }); k.box(0.3, 0.3, 7, { ...metal(STEEL_, [x, y + 15, z]) }); });
  k.deco(() => { for (const x of [20, -6]) k.cyl(0.3, 9, { ...matte('#8a90b8', [x, 56.2, -62]), sides: 6 }); k.tube([[20, 65, -62], [7, 63.4, -62], [-6, 65, -62]], 0.12, { ...matte(CREAM), sides: 4 }); for (const [i, c] of (['#f4f7ff', '#8fc0e8', '#f4f7ff', '#ffd0d8'] as const).entries()) { const x = 16 - i * 6; k.box(4.4, 5, 0.25, { mat: 'wool', tint: c, at: [x, 58.7 - 0.4 * Math.sin(i), -62] }); for (const s of [-1, 1]) k.box(0.5, 0.9, 0.5, { ...matte(YELLOW, [x + s * 1.7, 63.4, -62]) }); } });
  plate(k, 'COLD TIN ROOF', [48.6, 64.4, -46.5], 60, [15, 3.6], { fg: WHITE, bg: '#2b3f7a', glow: 0.7 }); k.deco(() => { for (const s of [-1, 1]) k.box(0.6, 12, 0.6, { ...metal(STEEL_, [48.2 + s * 3, 53.6, -46.8 - s * 5]) }); }); plate(k, 'MIND THE GAP', [41.25, 53, -31.9], 90, [17, 2.1], { fg: YELLOW, bg: DARK, glow: 0.9 });
  // two searchlights in the car park. They, too, are looking for a cone
  for (const [i, x, z] of [[0, -60, 196], [1, 120, 236]] as const) k.mover(`search${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, 3, z); q.setFromAxisAngle(SIDE, -0.5 + 0.25 * Math.sin(t * 0.33 + i * 2)); q.premultiply(Q.setFromAxisAngle(ROLL, 0.5 * Math.sin(t * 0.27 + i * 3))); }, build: () => { k.cyl(1.4, 170, { mat: 'sweep', at: [0, 0, 0], r2: 15, sides: 18, open: true, solid: false }); k.cyl(2.2, 3, { ...metal('#7a86a8', [0, -2, 0]), sides: 14 }); k.ball(1.4, { ...lamp('#f4f8ff', [0, 1, 0]), seg: 10 }); } });
}
/** The rest of the town, asleep behind the hedge; only seen from up there. */
export function town(k: TrackKit): void {
  for (const v of [0, 1, 2]) k.prop(`house${v}`, () => k.deco(() => { const w = [26, 34, 22][v], h = [34, 26, 50][v]; k.box(w, h, 20, { ...matte('#27335f') }); k.box(w + 2, 1.6, 22, { ...matte('#1d274e', [0, h, 0]) }); for (const s of [-1, 1]) k.cone(5, 9, { ...matte('#1d274e', [s * (w / 2 - 4), h + 1, 0]), sides: 4 }); for (let i = 0; i < 6; i++) if ((i * 7 + v * 5) % 4) k.box(3.4, 4.6, 0.4, { ...lamp(i % 3 ? '#ffc86a' : '#8fb0ff', [((i % 3) - 1) * w * 0.29, h * (0.3 + 0.32 * Math.floor(i / 3)), 10.1]) }); }), { shadow: false });
  let i = 0; for (let a = 0; a < 360; a += 17) { const r = 290 + ((i * 37) % 90), x = 20 + Math.sin(a * RAD) * r, z = 20 + Math.cos(a * RAD) * r; k.place(`house${i % 3}`, { at: [x, -14, z], rot: a + 180 + ((i * 13) % 20) - 10, scale: 1.25 + ((i * 7) % 5) * 0.14 }); i++; }
}
/** Plugged in here and there against bad dreams: a small round face that glows. The only warm light in the house. */
export function lights(k: TrackKit): void {
  k.prop('night light', () => k.deco(() => { k.cyl(1.7, 0.5, { ...matte(DARK), rot: [90, 0, 0], sides: 18 }); k.ball(1.4, { ...lamp('#ffc46a', [0, 0, 0.5]), scale: [1, 1, 0.5], seg: 12 }); for (const s of [-1, 1]) { k.cone(0.75, 1.5, { ...matte(DARK, [s * 0.95, 1.1, 0.25]), sides: 4 }); k.box(0.24, 0.6, 0.1, { ...matte(DARK, [s * 0.5, -0.05, 1.2]) }); } }), { shadow: false });
  for (const [x, y, z, r] of [[47.6, 9, -98, -90], [47.6, 9, -50, -90], [17.4, 9, -10, 90], [49.4, 9, 40, -90], [-123.4, 11, 98, 90], [6, 15, 115.7, 180], [-129.4, 27, -52, 90], [-129.4, 15, -108, 90], [-78, 29.4, -21.5, 180], [-60, 18, -131.4, 0], [56.6, 30, 60, 90], [137, 30, 30, -90], [130, 30, 8.4, 0]] as const) {
    k.place('night light', { at: [x, y, z], rot: r, solid: false }); k.light([x + Math.sin(r * RAD) * 5, y, z + Math.cos(r * RAD) * 5], '#ffb45a', { radius: 27, intensity: 1.5 });
  }
}

/** What he has put up everywhere. */
export function posters(k: TrackKit): void {
  const one = (text: string, at: V3, rot: number | V3, size: [number, number] = [11, 5]): void => plate(k, text, at, rot, size, { fg: INK, bg: '#fff2c4', border: RED, font: 'hand', shape: 'rect' });
  // over the mouth of the ramp, framed by the door of the carrier from the starting line on: where to go, and what for
  k.deco(() => { for (const z of [161.6, 186]) k.box(1, 22, 1, { ...metal(STEEL_, [96.6, -0.2, z]) }); k.box(0.5, 6.4, 25.4, { ...matte('#14202c', [96.6, 14.8, 173.8]) }); });
  k.sign({ at: [96.3, 18, 173.8], rot: -90, size: [24, 5.8], text: 'SECOND OPINIONS', fg: '#7dffc0', font: 'display', glow: 1.3 }); plate(k, 'downstairs. ask twice', [96.3, 12.9, 173.8], -90, [15, 3], { fg: INK, bg: '#ffe08a', font: 'hand' }); for (const s of [-1, 1]) k.sign({ at: [96.3, 12.9, 173.8 + s * 9.8], rot: [0, -90, 180], size: [3, 3.4], icon: 'arrowU', fg: '#ff8a6a', glow: 1 });
  k.light([90, 14, 173], '#7dffc0', { radius: 32, intensity: 1 });
  one('LOST: MY CONE\nI can see EVERYTHING now', [47.9, 13.4, -62], -90, [15, 6]); one('It is worse\nthan I thought', [47.9, 13.4, -38], -90, [11, 5]); one('LOST: CONE\n(plastic, mine)', [150, -7.6, 127.1], 0, [12, 5]); one('HAVE YOU SEEN MY CONE?\nI have seen yours', [WAITING.x1 - 0.15, 15, 84], -90, [18, 6]); one('Reward: one hug\n(tall)', [-91.4, 9.4, 115.8], 180, [9, 5]); one('NOT IN THE BATH.\nLOOKED TWICE', [-129.8, 17, -88], 90, [14, 5]); one('ALSO LOST:\nPeace of mind', [22, 11, 191], 200, [10, 4.6]); k.deco(() => k.cyl(0.4, 9, { ...matte('#6a5a4a', [22, 0, 191.4]), sides: 6 }));
}
