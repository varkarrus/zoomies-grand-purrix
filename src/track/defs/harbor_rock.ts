// FISHBONE HARBOR, the ice run and the lighthouse from closer by: a jury, a doormat, an old gentleman on a bench, and a lamp with ears.
import { Euler, Matrix4, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { arm, puss } from './harbor_cast.ts';
import { C, flat, shiny, strip, words } from './harbor_paint.ts';
import { CHUTE, RAMP, TOWER } from './harbor_works.ts';
import { crab, icicles } from './harbor_small.ts';

const LR = [-1, 1] as const, RAD = Math.PI / 180;
const RED: Hex = '#c8473c', INK: Hex = '#2c4a72';

export function dressRock(k: TrackKit): void {
  k.mat('runner', { tex: 'carpet', color: '#c2544a', color2: '#8f3548', scale: 6, foot: 'carpet' }); k.mat('bristle', { tex: 'knit', color: '#a86f3e', color2: '#7a4a2c', scale: 1.6 });
  run(k); shore(k); foot(k); indoors(k); climb(k); crown(k);
}

/** A point of the ice run, and which way is out of the bend there. */
const side = (i: number): { p: V3; w: number; out: [number, number]; yaw: number } => { const P = CHUTE.pts, b = P[i], a = P[Math.max(0, i - 1)].p, c = P[Math.min(P.length - 1, i + 1)].p, l = Math.hypot(c[0] - a[0], c[2] - a[2]), fx = (c[0] - a[0]) / l, fz = (c[2] - a[2]) / l; return { p: b.p, w: b.w, out: [fz, -fx], yaw: Math.atan2(-fz, fx) / RAD }; };

/** Down to the rock: boards, an arch, three who judge. */
function run(k: TrackKit): void {
  const ads: [string, Hex, Hex][] = [['WHEEEE', C.navy, C.cream], ['BRAKES ARE FOR DOGS', C.cream, RED], ['FROSTY PAWS', C.blue, '#e8f8ff'], ['YOUR NAP HERE', C.cream, INK], ['TUNA', C.red, C.cream], ['DO NOT LICK THE ROAD', C.rope, C.dark], ['COLD NOSE? GOOD', C.navy, C.cream], ['TUNA (AGAIN)', C.red, C.cream]];
  ads.forEach(([text, bg, fg], j) => { const { p, w, out, yaw } = side(j + 5), r = w + 2.45; k.group({ at: [p[0] + out[0] * r, p[1] + (j < 1 ? 3.7 : 4.3), p[2] + out[1] * r], rot: yaw }, () => { k.deco(() => { k.box(7.7, 2.2, 0.3, flat(bg, [0, 0.35, 0], { round: 0.1 })); k.box(7.9, 0.5, 0.7, { mat: 'white', at: [0, 2.45, 0], round: 0.2 }); for (const q of LR) k.box(0.3, 3.6, 0.3, flat(C.white, [q * 3.2, -2, -0.3])); }); k.sign({ at: [0, 1.42, 0.2], size: [7.2, 1.7], text, fg }); }); });
  for (let i = 4; i < 14; i++) { const { p, w, out, yaw } = side(i), r = w + 2.9; k.blocker(9.4, 11, 0.5, { at: [p[0] + out[0] * r, p[1] + 1.6, p[2] + out[1] * r], rot: yaw }); } // the boards hold: nobody leaves the run on the outside
  // the arch: full of air, like its message
  const a = side(4); k.group({ at: a.p }, () => k.deco(() => { const n = 14, R = 11.4, at = (t: number): V3 => { const q = Math.PI * t; return [Math.cos(q) * R, -1 + Math.sin(q) * 13, 0]; }; for (let i = 0; i < n; i++) k.tube([at(i / n), at((i + 0.5) / n), at((i + 1) / n)], 1.35, flat(i & 1 ? C.white : C.red, [0, 0, 0], { sides: 10 })); k.box(15.6, 2.8, 0.4, flat(C.navy, [0, 6.3, 0.6])); k.box(16, 0.3, 0.5, flat(C.rope, [0, 9, 0.6])); k.box(16, 0.3, 0.5, flat(C.rope, [0, 6.1, 0.6])); k.sign({ at: [0, 7.65, 0.84], size: [12.6, 2.1], text: 'THIS WAS YOUR IDEA', fg: C.cream }); }));
  // the jury: nice, nice, and him
  const j = side(10), J = j.w + 8.6; k.group({ at: [j.p[0] + j.out[0] * J, j.p[1] + 6.2, j.p[2] + j.out[1] * J], rot: j.yaw + 26 }, () => {
    k.deco(() => { k.box(15, 0.8, 5, { mat: 'timber', at: [0, -0.8, 0], world: true }); k.box(14.6, 2.3, 0.6, flat(C.navy, [0, 0, 2.2])); k.box(15, 0.36, 1.2, flat(C.white, [0, 2.3, 2.1])); for (const x of [-6.8, 6.8]) for (const z of [-2, 2]) k.box(0.7, j.p[1] + 12, 0.7, flat(C.bark, [x, -j.p[1] - 12.6, z])); k.sign({ at: [0, 1.2, 2.54], size: [11, 1.7], text: 'JURY (PLEASE DO NOT FEED)', fg: C.rope }); });
    ([['#f4efe6', '#b9aa9a', '9', 'open', C.red], ['#e8954a', '#8a4a34', '9', 'open', C.teal], ['#5b5468', '#2f2a3c', '0.5', 'shut', C.navy]] as const).forEach(([fur, dark, mark, eyes, coat], i) => { const x = (i - 1) * 4.9; puss(k, [x, 0.4, -0.2], { scale: 0.62, fur, dark, pale: i === 2 ? '#a89fb4' : '#ffffff', eyes, coat, hat: i === 1 ? 'wool' : i === 2 ? 'fur' : undefined, hatColor: i === 1 ? C.rope : undefined, look: [0.6, -0.4] }); k.deco(() => { k.box(0.24, 3.4, 0.24, flat(C.wood, [x + 1.9, 2.6, 1.5])); k.box(2.7, 2.5, 0.2, flat(C.cream, [x + 1.9, 5.4, 1.6], { rot: [0, 0, i * 5 - 6], round: 0.05 })); }); arm(k, [[x + 0.9, 2.9, 0.4], [x + 1.6, 3.2, 1], [x + 1.9, 3.7, 1.5]], coat, fur, 0.34); k.sign({ at: [x + 1.9, 6.65, 1.74], rot: [0, 0, i * 5 - 6], size: [2.3, 2.1], text: mark, fg: RED }); });
  });
  icicles(k, [-290, 18.6, 58.2], { len: 40, h: 6, rot: 180, snow: true });
}

/** Left of the road: the sea, and those who look at it. */
function shore(k: TrackKit): void {
  const y = 2; N.snowCat(k, [-243.4, y, -11.4], { scale: 0.44, rot: 30, solid: false }); N.snowPile(k, [-240.6, y, -13.4], { w: 14, scale: 0.42, solid: false }); N.snowPile(k, [-247.4, y, 9], { w: 12, scale: 0.4, solid: false });
  k.group({ at: [-233.6, y, -11.6], rot: -70 }, () => k.deco(() => { k.box(0.6, 7.6, 0.6, flat(C.white, [0, 0, 0])); k.ball(0.6, flat(C.red, [0, 7.9, 0], { seg: 8 })); for (const [h, text, r, w, bg] of [[5.6, 'SEA (WET)', -7, 6.6, C.teal], [3.5, 'LAND (DRY)', 5, 6, C.wood]] as const) { k.box(w, 1.8, 0.3, flat(bg, [h > 5 ? -1.6 : 1.6, h - 0.1, 0.4], { rot: [0, 0, r] })); k.sign({ at: [h > 5 ? -1.6 : 1.6, h + 0.8, 0.6], rot: [0, 0, r], size: [w - 0.4, 1.5], text, icon: h > 5 ? 'arrowL' : 'arrowR', fg: C.cream }); } }));
  // the old keeper has retired to watch the sea from fifty steps closer
  S.bench(k, [-229, y, -21], { scale: 0.44, rot: -112, solid: false }); puss(k, [-228.8, y + 1.6, -20.2], { rot: -112, scale: 0.6, fur: '#b9b3c4', pale: '#f4f1f6', dark: '#7a7388', coat: C.navy, hat: 'captain', beard: '#ffffff', eyes: 'shut' }); k.spectator([-229.6, y + 1.9, -23.4], -112, { pose: 'sleep', coat: 0 });
  k.group({ at: [-239, y, -25], rot: -70 }, () => k.deco(() => { k.cyl(0.5, 4.2, flat(C.navy, [0, 0, 0], { sides: 9 })); k.cyl(0.9, 0.5, flat(C.navy, [0, 0, 0], { sides: 9 })); k.box(1.5, 1.6, 1.4, shiny(C.navy, [0, 4, 0], { round: 0.3 })); for (const q of LR) { k.cyl(0.55, 2.4, shiny(C.navy, [q * 0.55, 4.9, -1.1], { rot: [82, 0, 0], sides: 10 })); k.cyl(0.62, 0.3, shiny(C.rope, [q * 0.55, 5.2, 1.2], { rot: [82, 0, 0], sides: 10 })); } })); k.sign({ at: [-237.7, y + 2.6, -24.6], rot: 74, size: [2.5, 1.3], text: '1 FISH = 1 LOOK', fg: C.dark, bg: C.rope });
  // his boat has been on land so long that it has a door
  k.group({ at: [-220, y, -47], rot: 26 }, () => k.deco(() => { const hull = (s: number, tint: Hex, z0: number, z1: number): void => { const a = Array.from({ length: 11 }, (_, i): [number, number] => { const t = (i / 10) * Math.PI; return [Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.8 * 4.4 * s, Math.sin(t) * 6 * s]; }); k.extrude(a, z1 - z0, flat(tint, [0, 0, (z0 + z1) / 2])); }; hull(1, C.teal, -5, 5); hull(1.04, C.cream, 4.4, 5.1); hull(0.8, C.teal, -7.4, -5); hull(0.5, C.teal, -9, -7.4); k.box(0.7, 0.7, 13, flat(C.cream, [0, 5.7, -1.6])); k.box(2.2, 3.8, 0.3, flat(C.red, [0, 0, 5.1])); k.ball(0.18, shiny(C.rope, [0.7, 1.9, 5.4], { seg: 5 })); k.cyl(0.5, 0.2, { mat: 'lamp', tint: '#ffd08a', at: [0, 4.5, 5.05], rot: [90, 0, 0], sides: 10 }); }));
  for (const [x, z, r, j] of [[-213, -43, 20, 0], [-213.2, -43.2, 32, 1], [-210.4, -45, 80, 0]] as const) k.place('pot', { at: [x, y + j * 2.3, z], rot: r, scale: 0.9, solid: false });
  N.starfish(k, [-243, y + 0.05, -20], { scale: 0.4, solid: false }); crab(k, [-236, y, -34], { rot: 70 }); S.anchor(k, [-225.6, y, -33], { scale: 0.42, rot: 40, solid: false }); S.ropeCoil(k, [-222.4, y, -35.4], { scale: 0.42, solid: false }); N.grassTuft(k, [-214, y, -30], { h: 3, color: '#8dbf74' }); N.grassTuft(k, [-231.6, y, -28], { h: 2.6, color: '#8dbf74' });
}

/** A point beside the ramp at road point `i`: `r` from the axis of the tower, `up` above the road. */
const beside = (i: number, r: number, up: number): { at: V3; yaw: number } => { const p = RAMP.pts[i].p, dx = p[0] - TOWER.x, dz = p[2] - TOWER.z, l = Math.hypot(dx, dz); return { at: [TOWER.x + (dx / l) * r, p[1] + up, TOWER.z + (dz / l) * r], yaw: Math.atan2(dx, dz) / RAD }; };
const FACE = TOWER.r + 0.08; // the wall one brushes past

function foot(k: TrackKit): void {
  // the front door, where the tower looks at whoever comes off the ice
  const on = (yaw: number, up: number, fn: () => void): void => k.group({ at: [TOWER.x + Math.sin(yaw * RAD) * FACE, up, TOWER.z + Math.cos(yaw * RAD) * FACE], rot: yaw }, fn);
  on(-64, 2, () => { k.deco(() => {
    k.box(6.4, 0.7, 3.4, flat('#cfc3c0', [0, 0, 1.2])); k.box(5.6, 0.6, 2.2, flat('#e2d6d0', [0, 0.7, 0.7])); const arc = (w: number, h: number): [number, number][] => [[-w, 0], [w, 0], [w, h], ...Array.from({ length: 9 }, (_, i): [number, number] => { const t = ((i + 1) / 10) * Math.PI; return [Math.cos(t) * w, h + Math.sin(t) * w]; }), [-w, h]]; k.extrude(arc(2.7, 5), 0.9, flat(C.white, [0, 1.2, -0.1])); k.extrude(arc(2.1, 4.9), 1.1, flat(C.teal, [0, 1.3, -0.05]));
    for (const x of [-1.05, 0, 1.05]) k.box(0.1, 5.6, 0.1, flat(C.pine, [x, 1.4, 0.5])); k.ball(0.24, shiny(C.rope, [1.5, 4.4, 0.66], { seg: 7 })); k.box(1.7, 1.5, 0.12, flat(C.white, [0, 1.5, 0.5])); k.box(1.3, 1.1, 0.16, flat(C.dark, [0, 1.6, 0.52])); for (const q of LR) k.ball(0.13, { mat: 'lamp', tint: '#ffe27a', at: [q * 0.24, 2.2, 0.62], seg: 6 }); // he is in
    for (const q of LR) { k.box(0.3, 0.3, 0.9, flat(C.dark, [q * 3.6, 6.4, 0.3])); k.cone(0.75, 0.6, shiny(C.dark, [q * 3.6, 6.6, 0.8], { sides: 9 })); k.ball(0.46, { mat: 'lamp', tint: '#ffd98a', at: [q * 3.6, 6.3, 0.8], seg: 8 }); k.cyl(0.6, 1, flat(C.red, [q * 2.6, 0.7, 2.2], { r2: 0.8, sides: 9 })); k.ball(1, flat('#6f9f63', [q * 2.6, 2.4, 2.2], { seg: 9 })); for (const [a, b, c] of [[0.5, 0.5, 0.6], [-0.6, 0.2, 0.7], [0, 0.9, 0.3]]) k.ball(0.26, flat(q > 0 ? C.pink : C.coral, [q * 2.6 + a, 2.4 + b, 2.2 + c], { seg: 6 })); }
    k.box(3, 1.4, 0.24, flat(C.cream, [0, 3.7, 0.6], { rot: [0, 0, -4] })); }); k.sign({ at: [0, 4.4, 0.76], rot: [0, 0, -4], size: [2.8, 1.2], text: 'OUT (NAP)', fg: RED }); k.sign({ at: [0, 10.4, 0.1], size: [4, 1.7], text: 'NO. 1', fg: INK, font: 'serif' }); });
  for (const [yaw, who] of [[-82, 1], [-46, 0]] as const) on(yaw, 13.5, () => k.deco(() => { k.torus(1.9, 0.36, shiny(C.rope, [0, 0, 0.04], { rot: [90, 0, 0], seg: 20, sides: 6 })); k.cyl(1.8, 0.12, { mat: 'lamp', tint: '#ffc478', at: [0, 0, 0], rot: [90, 0, 0], sides: 18 }); if (who) puss(k, [0, -4.4, 0.02], { scale: [0.66, 0.66, 0.1], body: false, fur: '#e8954a', eyes: 'wide', look: [0.6, -0.5] }); else for (const r of [0, 90]) k.box(3.6, 0.22, 0.2, flat(C.white, [0, -0.1, 0.12], { rot: [0, 0, r] })); }));
  on(-30, 2, () => { k.deco(() => { k.box(0.4, 4, 0.4, flat(C.white, [0, 0, 3])); k.box(1.9, 1.5, 2.6, shiny(C.red, [0, 3.6, 3], { round: 0.3 })); for (let i = 0; i < 4; i++) k.box(1.3, 0.08, 1.1, flat(i & 1 ? C.cream : C.white, [0.2 * i - 0.3, 4.1 + i * 0.2, 4.5], { rot: [-12 + i * 9, i * 14 - 20, 0] })); }); k.sign({ at: [0, 6, 3.1], size: [3.4, 1.2], text: 'BILLS (FULL)', fg: C.dark, bg: C.cream }); });
  // wipe them; every one of them
  k.deco(() => { k.box(11, 0.1, 8.6, { mat: 'bristle', at: [-201.4, 2.11, 0], rot: 90 }); for (const q of LR) for (let i = 0; i < 12; i++) k.box(0.16, 0.06, 1, flat('#c79a5a', [-201.4 + (i - 5.5) * 0.72, 2.12, q * 5.9])); }); words(k, 'ALL FOUR', [-201.4, 2.23, 0], 90, [10.4, 5.4], '#fbe6bd');
  for (const [x, w] of [[-207.6, 12], [-202.4, 12]] as const) S.flowerBox(k, [x, 5.4, 8.7], { w, scale: 0.4, color: C.red, solid: false }); S.lifebuoy(k, [-206, 10.6, 8.95], { stand: false, scale: 0.4, rot: 180, solid: false }); H.umbrellaStand(k, [-199, 2, 7.2], { scale: 0.42, solid: false });
}

/** The first half: his hall, his carpet, his ancestors. */
function indoors(k: TrackKit): void {
  const mid = (up: number) => RAMP.pts.slice(5, 19).map((b) => ({ p: [b.p[0], b.p[1] + up, b.p[2]] as V3, bank: b.bank })); k.sweep(mid(0.05), [[-3.3, 0], [3.3, 0]], { mat: 'runner', solid: false, step: 3 }); for (const q of LR) k.sweep(mid(0.07), [[q * 3 - 0.22, 0], [q * 3 + 0.22, 0]], { mat: 'paint', tint: C.rope, solid: false, step: 3 });
  k.deco(() => { for (let i = 5; i <= 18; i += 1.5) { const j = Math.floor(i), a = beside(j, 16.4, 8.5).at, b = beside(j, 28.2, 6.7).at; k.tube([a, b], 0.36, { mat: 'timber', sides: 4, straight: true }); } for (const i of [6, 11, 16]) { const { at } = beside(i, 22, 6.3); k.cyl(0.07, 1.6, flat(C.dark, [at[0], at[1] + 0.4, at[2]], { sides: 4 })); k.cone(1.3, 1, shiny(C.red, [at[0], at[1], at[2]], { sides: 12 })); k.ball(0.55, { mat: 'lamp', tint: '#ffe0a0', at, seg: 9 }); } });
  const hang = (i: number, up: number, fn: () => void): void => { const { at, yaw } = beside(i, 28.12, up); k.group({ at, rot: yaw + 180 }, fn); };
  hang(6, 3, () => { k.deco(() => { k.box(3.4, 0.3, 0.3, flat(C.wood, [0, 2.6, 0.1])); for (const x of [-1.2, 0, 1.2]) k.ball(0.18, shiny(C.rope, [x, 2.5, 0.4], { seg: 5 })); k.extrude([[-1, -2.2], [1, -2.2], [0.75, 0.3], [0.3, 0.6], [-0.3, 0.6], [-0.75, 0.3]], 0.5, shiny(C.rope, [-1.2, 1.9, 0.35])); k.cyl(0.9, 0.24, shiny(C.rope, [1.2, 2.2, 0.5], { rot: [70, 0, 0], sides: 12 })); }); });
  hang(14, 3.6, () => { k.deco(() => { k.cyl(1.35, 0.4, shiny(C.rope, [0, 0, 0], { rot: [90, 0, 0], sides: 18 })); k.cyl(1.1, 0.1, flat(C.cream, [0, 0, 0.4], { rot: [90, 0, 0], sides: 18 })); k.box(0.1, 0.9, 0.06, flat(C.red, [0.2, 0, 0.54], { rot: [0, 0, -34] })); }); k.sign({ at: [0, 0.62, 0.54], size: [1.7, 0.5], text: 'WET', fg: C.dark }); k.sign({ at: [0, -0.62, 0.54], size: [1.8, 0.5], text: 'STILL WET', fg: C.dark }); });
  { const { at, yaw } = beside(16, 28.1, 3.9); H.pictureFrame(k, at, { rot: yaw + 180, scale: 0.62, art: 'mouse', straight: true, solid: false }); } hang(16, 1.7, () => k.sign({ at: [0, 0, 0.14], size: [2.7, 0.9], text: 'KEEPER III (ACTING)', fg: C.dark, bg: C.cream }));
}

/** The second half: round and round, with the harbour turning underneath. */
function climb(k: TrackKit): void {
  const wall = (i: number, up: number, fn: () => void): void => { const { at, yaw } = beside(i, FACE, up); k.group({ at, rot: yaw }, fn); };
  // round windows: somebody is always at home
  for (const [i, who] of [[2, 0], [21, 1], [26, 2], [31, 0], [35, 3]] as const) wall(i, 4.1, () => k.deco(() => {
    k.torus(1.5, 0.3, shiny(C.rope, [0, 0, 0.04], { rot: [90, 0, 0], seg: 20, sides: 6, scale: [1, 1, 1] })); k.cyl(1.42, 0.12, { mat: 'lamp', tint: '#ffc478', at: [0, 0, 0], rot: [90, 0, 0], sides: 18 }); if (who) puss(k, [0, who === 3 ? -3.9 : -3.4, 0.02], { scale: [0.52, 0.52, 0.09], body: false, fur: (['', '#4d4658', '#e8954a', '#f4efe6'] as Hex[])[who], pale: who === 1 ? '#a89fb4' : '#fff0da', dark: '#5a3a3a', eyes: who === 2 ? 'shut' : 'wide', look: [0.4, 0] }); else for (const r of [0, 90]) k.box(2.8, 0.2, 0.2, flat(C.white, [0, -0.1, 0.12], { rot: [0, 0, r] }));
  }));
  // where the sea has been, according to him
  for (const [i, text] of [[4, 'HIGH WATER\n1953'], [23, 'HIGH WATER\nTUESDAY'], [33, 'BATH\n(OVERFLOWED)']] as const) wall(i, 5.4, () => { k.deco(() => { k.box(6, 0.22, 0.12, flat(INK, [0, -0.2, 0])); k.box(0.2, 0.2, 3.2, flat(C.dark, [0, 2.1, 1.6])); k.box(0.2, 1.8, 3, flat(C.cream, [0, 0.2, 1.6])); }); k.sign({ at: [-0.13, 1.1, 1.6], rot: -90, size: [2.9, 1.7], text, fg: INK, bg: C.cream }); });
  // what the last keeper wrote down on his way up
  strip(k, RAMP.pts.slice(19, 40), 0.6, 2, 'paws', '#7d5a52'); const F = k.curve(RAMP.pts, { step: 1 }).frames, M = new Matrix4(), e = new Euler();
  for (const [u, text, l] of [[0.575, 'PUFF', 5.6], [0.7, 'PANT', 5.8], [0.83, 'PUFF', 5.6], [0.925, 'WORTH IT', 7.6]] as const) { const f = F[Math.round(u * (F.length - 1))], p = f.pos.clone().addScaledVector(f.up, 0.1); e.setFromRotationMatrix(M.makeBasis(new Vector3().crossVectors(f.tan, f.up), f.tan, f.up), 'YXZ'); k.sign({ at: [p.x, p.y, p.z], rot: [e.x / RAD, e.y / RAD, e.z / RAD], size: [l, 2.6], text, fg: RED }); }
  for (const i of [19, 24, 29, 34]) wall(i, 6.6, () => k.deco(() => { k.box(0.4, 0.4, 1.2, flat(C.dark, [0, 0, 0.5])); k.cone(0.85, 0.7, shiny(C.dark, [0, 0, 1.1], { sides: 10 })); k.ball(0.5, { mat: 'lamp', tint: '#ffd98a', at: [0, -0.15, 1.1], seg: 9 }); }));
  for (const i of [20, 22, 25, 28, 30, 34, 36]) { const { at, yaw } = beside(i, 22 + RAMP.pts[i].w + 1.7, 0.1); S.flowerBox(k, at, { w: 14, scale: 0.42, rot: yaw, color: i % 3 ? C.red : C.teal, seed: i, solid: false }); }
  // washing: it dries quickly up here, and it is never seen again
  for (const [i, items] of [[28, ['socks', 'catJumper', 'boxers']], [32, ['breton', 'socks', 'plush']]] as const) { const a = beside(i, FACE, 11.6).at, b = beside(i, 29.6, 11).at, c = beside(i, 29.6, -1).at; k.deco(() => k.tube([c, [b[0], b[1] + 0.8, b[2]]], 0.22, flat(C.white, [0, 0, 0], { sides: 6, straight: true }))); S.washingLine(k, a, b, { scale: 0.42, items: [...items], solid: false } as never); }
}

/** From everywhere on the lap you see that somebody is watching. */
function crown(k: TrackKit): void {
  k.group({ at: [TOWER.x, 64 - 38 * 0.8, TOWER.z], scale: 0.8, rot: 48 }, () => k.deco(() => { for (const q of LR) { k.cone(5.2, 11, flat(C.red, [q * 6.3, 53, -0.6], { sides: 4, rot: [0, 45, -q * 17], scale: [1, 1, 0.62] })); k.cone(3.4, 7.6, flat('#f3a7a0', [q * 6.1, 54, 1.4], { sides: 4, rot: [4, 45, -q * 17], scale: [1, 1, 0.5] })); } }));
  // last notice before the edge
  k.group({ at: [-184.4, 34.9, -7.4], rot: -90 }, () => k.deco(() => { for (const q of LR) k.box(0.4, 4.4, 0.4, flat(C.white, [q * 2.6, -0.6, 0])); k.box(7, 3.2, 0.3, flat(C.navy, [0, 2.8, 0.1])); k.sign({ at: [0, 4.4, 0.3], size: [6.4, 2.7], text: 'IT IS FINE.\nYOU HAVE NINE', fg: C.cream, bg: C.navy, border: C.rope }); }));
}
