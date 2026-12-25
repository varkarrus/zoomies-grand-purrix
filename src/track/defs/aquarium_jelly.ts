// MIDNIGHT AQUARIUM: the jellyfish, and the planetarium they live in.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { sheet } from '../props/home.ts';
import * as S from '../props/street.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { DRUM, DRUM_R, RIM, TUBE, rampY } from './aquarium_plan.ts';
import { turn } from './aquarium_life.ts';

const RAD = Math.PI / 180, TAU = Math.PI * 2, BRASS: Hex = '#ffae96';
type P2 = [number, number];
/** A place on (or in front of) the round wall, `deg` degrees up the ramp; local +z looks into the hall. */
const wallAt = (deg: number, y: number, off = 0): { at: V3; rot: number } => ({ at: [DRUM[0] - Math.cos(deg * RAD) * (DRUM_R - off), y, DRUM[2] + Math.sin(deg * RAD) * (DRUM_R - off)], rot: deg + 90 });
/** How far the round wall comes forward `x` units beside such a place. */
const bow = (x: number): number => DRUM_R - Math.sqrt(DRUM_R * DRUM_R - x * x);

// ------------------------------------------------------------------------------------------------------------ jellyfish

/** The three lanterns that bounce: middle of the crown, size, kick. They hang in a shallow arc along the window, and the last hop leads straight out through the terrace door. */
const LANTERNS: { at: V3; R: number; v: number }[] = [{ at: [-14.5, -7.4, 264.2], R: 14.4, v: 40.5 }, { at: [20, 6.3, 261.3], R: 13.4, v: 41.5 }, { at: [49.6, 20, 251.6], R: 12.6, v: 44 }];
export const JELLIES: V3[] = LANTERNS.map((q) => q.at);

/** Crown at the origin: a bell with a scalloped hem, a string of lights, frills and long thin arms. `face`: fast asleep. */
export function jelly(k: TrackKit, mat: 'jellyPink' | 'jellyViolet', r: number, o: { bounce?: number; arms?: number; face?: 'asleep' | 'awake'; long?: number } = {}): void {
  const h = r * (o.bounce ? 0.38 : 0.6), big = r > 6, n = big ? 48 : 20, tips = big ? 16 : 10, pink = mat === 'jellyPink', pale: Hex = pink ? '#ffa9d8' : '#c4b0ff', L = o.long ?? 1;
  const bell = (q: number, hem: number) => (u: number, v: number): V3 => { const a = u * TAU, w = Math.min(1, v / 0.84), z = Math.max(0, (v - 0.84) / 0.16), sc = Math.abs(Math.cos((a * tips) / 2)), R = r * q * Math.sin((w * Math.PI) / 2) * (1 - 0.05 * z * z + 0.025 * sc * w * w); return [Math.sin(a) * R, -h + h * q * Math.cos((w * Math.PI) / 2) - z * r * hem * (0.45 + 0.55 * sc), Math.cos(a) * R]; };
  const out = bell(1, 0.17), inn = bell(0.93, 0.12); k.add(sheet(n, big ? 14 : 8, (u, v) => out(1 - u, v)), { mat, id: 0.2, solid: false }); k.add(sheet(n, big ? 8 : 5, inn), { mat, id: 0.2, solid: false });
  if (o.bounce) k.ball(r * 1.03, { mat: '', only: 'collision', at: [0, -r * 0.24, 0], part: 0.5, squash: 0.24, seg: 20, surf: { type: 'bounce', power: o.bounce, foot: 'cloth', oneWay: true } }); // flatter than it looks, and soft from below: forgiving at the rim
  for (let i = 0; i < tips; i++) { const a = (i / tips) * TAU; k.ball(r * (big ? 0.032 : 0.06), lamp(pink ? '#ffe28a' : '#8ff4ee', [Math.sin(a) * r * 0.975, -h - r * 0.17, Math.cos(a) * r * 0.975], { seg: big ? 7 : 5 })); }
  // the clover inside, and what hangs from it
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; k.ball(r * 0.17, lamp(pink ? '#ff6db4' : '#8d6bff', [Math.sin(a) * r * 0.2, -h - r * 0.02, Math.cos(a) * r * 0.2], { seg: big ? 12 : 7 })); }
  const frill = (i: number, m: number): void => { const a0 = (i / m) * TAU + 0.8, l = r * (0.95 + 0.25 * Math.sin(i * 2.7)) * L; k.add(sheet(2, big ? 18 : 8, (u, v) => { const w = r * 0.17 * (1 - 0.72 * v) * (u * 2 - 1), t = v * 5.2 + i, a = a0 + Math.sin(t) * 0.5, d = r * (0.16 + 0.17 * v), wob = Math.sin(v * 21 + u * 3) * r * 0.035 * (1 - v * 0.6); return [Math.sin(a) * d + Math.cos(a) * w + Math.sin(a) * wob, -h - l * v, Math.cos(a) * d - Math.sin(a) * w + Math.cos(a) * wob]; }), { mat: 'ribbon', tint: pink ? '#ffffff' : '#cdbcff', solid: false }); };
  for (let i = 0; i < (big ? 5 : 3); i++) frill(i, big ? 5 : 3);
  const m = o.arms ?? 8; for (let i = 0; i < m; i++) { const a = (i / m) * TAU + 0.2, l = r * (1.15 + 0.55 * Math.sin(i * 2.4)) * L, P: V3[] = []; for (let j = 0; j <= (big ? 7 : 4); j++) { const v = j / (big ? 7 : 4), d = r * (0.93 - 0.12 * v + 0.05 * Math.sin(v * 7 + i * 2)), b = a + 0.1 * Math.sin(v * 6 + i); P.push([Math.sin(b) * d, -h - r * 0.13 - l * v, Math.cos(b) * d]); } k.tube(P, (v) => (big ? 0.17 : 0.09) * (1 - 0.75 * v), { mat: 'flat', tint: pale, sides: 4, step: big ? 1.2 : 0.8, solid: false }); }
  // three times the same face, so that one of them always looks at you
  if (o.face) for (const q of [0, 120, 240]) k.group({ rot: q }, () => { const on = (x: number, u: number, off = 0.1): V3 => { const s = Math.sin(u * 90 * RAD), c = Math.cos(u * 90 * RAD), b = x / (r * s); return [Math.sin(b) * (r * s + off), -h + h * c + off * 0.6, Math.cos(b) * (r * s + off)]; }, ink: Hex = pink ? '#7d1f5c' : '#3a2390', e = r * 0.2; for (const s of [-1, 1]) { if (o.face === 'asleep') k.tube([on(s * e * 1.62, 0.77), on(s * e * 1.36, 0.82), on(s * e, 0.835), on(s * e * 0.64, 0.82), on(s * e * 0.4, 0.77)], r * 0.013, { ...flat(ink), sides: 5, step: 0.4 }); else { k.ball(r * 0.07, { mat: 'eye', at: on(s * e, 0.8, 0.02), seg: 14 }); } k.ball(r * 0.05, lamp(pink ? '#ff5fa2' : '#c77bff', on(s * e * 1.95, 0.88, -0.04), { seg: 10, scale: [1.5, 0.7, 0.8] })); } k.tube([on(-e * 0.3, 0.88), on(-e * 0.14, 0.905), on(0, 0.88), on(e * 0.14, 0.905), on(e * 0.3, 0.88)], r * 0.011, { ...flat(ink), sides: 5, step: 0.3 }); });
}

export function jellies(k: TrackKit): void {
  JELLIES.forEach((p, i) => { k.mover(`jelly${i}`, { motion: (t, pos, q) => { pos.set(p[0], p[1] + 0.35 * Math.sin(t * 1.6 + i * 2), p[2]); turn(q, 2 * Math.sin(t * 0.9 + i), t * 6, 2 * Math.sin(t * 0.7 + i * 2)); }, build: () => { jelly(k, i % 2 ? 'jellyViolet' : 'jellyPink', LANTERNS[i].R, { bounce: LANTERNS[i].v, arms: 9, face: 'asleep' }); k.light([0, -2, 0], i % 2 ? C.violet : C.pink, { intensity: 1.6, radius: 34 }); } }); });
  // the queen, up under the skylight: only to look at
  k.mover('queen', { solid: false, motion: (t, pos, q) => { pos.set(DRUM[0] + 2, 53 + 1.6 * Math.sin(t * 0.5), DRUM[2] + 27); turn(q, 3 * Math.sin(t * 0.4), t * 4, 3 * Math.sin(t * 0.33)); }, build: () => { jelly(k, 'jellyViolet', 13, { arms: 14, face: 'awake', long: 1.15 }); k.light([0, -6, 0], C.lilac, { intensity: 1.5, radius: 60 }); } });
  // the nursery
  for (const j of [0, 1]) k.mover(`babies${j}`, { solid: false, motion: (t, p) => { p.set(0.6 * Math.sin(t * 0.4 + j * 2), 0.3 * Math.sin(t * 1.3 + j * 3), 0.6 * Math.cos(t * 0.33 + j)); }, build: () => { for (const [i, [x, z, y]] of ([[-26, 272, 0], [-4, 283, 0], [2, 256, 0], [33, 280, 0], [38, 262, 0.4], [6, 292, 0], [58, 268, 0], [24, 246, 0.3]] as V3[]).entries()) if (i % 2 === j) k.group({ at: [x, TUBE + 1.6 + y, z] }, () => jelly(k, i % 4 < 2 ? 'jellyPink' : 'jellyViolet', 1.7 + 0.4 * (i % 3), { arms: 5 })); } });
}

// ---------------------------------------------------------------------------------------------------------- planetarium

/** What the cats of old saw in the stars. Mostly food. */
const SKYMAP: { name: string; stars: P2[]; lines: number[]; big?: number[] }[] = [
  { name: 'THE LITTER BOX', stars: [[-3.6, 1.9], [3.6, 1.9], [2.8, -1.9], [-2.8, -1.9], [4.6, -1.7]], lines: [0, 1, 1, 2, 2, 3, 3, 0], big: [0, 2] },
  { name: 'THE GREAT CAT', stars: [[-3.4, 5.6], [-2.2, 4.4], [-1, 5.7], [-0.7, 3.2], [-3.6, 3.1], [-2.1, 2.2], [1, 1.2], [2.2, -2.2], [1.3, -4.6], [-2.8, -4.6], [-2.4, -1], [3.9, -4.4], [5.4, -2.7], [4.8, -0.9]], lines: [0, 1, 1, 2, 2, 3, 3, 5, 5, 4, 4, 0, 3, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 5, 8, 11, 11, 12, 12, 13], big: [0, 2, 8, 13] },
  { name: 'URSA MINNOW', stars: [[-3.6, 0], [-2.8, 1.5], [-2.7, 2.7], [-1.7, 2.8], [-1.5, 1.9], [1.6, 0.9], [2.4, 0.2], [3.9, 1.7], [3.4, 0], [3.9, -1.7], [0.6, -1.4], [-2, -1.4]], lines: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 6, 6, 10, 10, 11, 11, 0], big: [2, 3, 0] },
  { name: 'THE RED DOT (VARIABLE)', stars: [], lines: [] },
  { name: 'THE TUNA (MAJOR)', stars: [[-6.4, 0], [-2.6, 2.7], [0, 4.4], [1.3, 2.5], [4.4, 0.5], [6.8, 3.4], [5.9, 0], [6.8, -3.4], [0, -2.9], [-3.2, -2.4], [-4.2, 0.8]], lines: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 4, 4, 8, 8, 9, 9, 0], big: [2, 5, 7, 10] },
  { name: 'THE LOAF', stars: [[-4.4, -1.9], [-4.8, 0.4], [-3.9, 2], [-3.8, 3.6], [-2.6, 2.5], [-1.4, 3.6], [-1.1, 2.1], [1.8, 2.3], [4.2, 1.2], [4.9, -1.9]], lines: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 0], big: [3, 5, 9] },
];
const GAPS = SKYMAP.map((_, i) => 28.2 + i * 22.4), UP = 23.5;

export function planetarium(k: TrackKit): void {
  const top = 58; k.prop('sky star', () => { k.extrude(Array.from({ length: 8 }, (_, i): P2 => { const a = i * 45 * RAD, r = i % 2 ? 0.3 : 1; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.12, lamp('#ffe9a8')); });
  k.deco(() => {
    SKYMAP.forEach((m, i) => { const W = wallAt(GAPS[i], rampY(GAPS[i]) + UP, 0.4), P = ([x, y]: P2, d = 0): V3 => [x * 1.35, y * 1.3, bow(x * 1.35) + d]; k.group(W, () => {
      for (let j = 0; j < m.lines.length; j += 2) k.tube([P(m.stars[m.lines[j]]), P(m.stars[m.lines[j + 1]])], 0.1, { ...lamp('#9d8cf0'), sides: 4, straight: true, step: 99 });
      m.stars.forEach((s, j) => { if (m.big?.includes(j)) k.place('sky star', { at: P(s, 0.1), rot: [0, 0, (j * 31) % 40], scale: 1.25, solid: false }); else k.ball(0.38, lamp('#fff3cf', P(s), { seg: 7 })); });
      k.sign({ at: [0, m.stars.length ? -8.2 : -4.6, bow(3) + 0.2], size: [m.name.length > 16 ? 15 : 11, 2], text: m.name, font: 'serif', fg: '#ffdf9a', bg: '#251a5a', border: BRASS, shape: 'round' });
    }); });
    // eight-armed relatives hold up the lamps between the portholes
    GAPS.forEach((g, i) => { const s = i % 2 ? -1 : 1, y = rampY(g); k.group(wallAt(g, y, 0.2), () => {
      const P: V3[] = [[0, -2, 0.5], [s * 0.7, 3, 0.8], [s * -0.6, 7, 0.9], [s * 0.2, 11, 1.1], [s * 2, 14.2, 1.6], [s * 4.6, 14.9, 2.5], [s * 6, 13, 3.3], [s * 5.2, 11.1, 3.8], [s * 3.6, 11.3, 4], [s * 3.3, 12.6, 4]];
      k.tube(P, (v) => 1.15 - 0.85 * v, { ...shine('#b98bff'), sides: 9, step: 0.7 }); for (let j = 0; j < 9; j++) { const u = j / 9, a = P[Math.floor(u * 5)], b = P[Math.floor(u * 5) + 1], f = u * 5 - Math.floor(u * 5); k.cyl(0.42 - u * 0.2, 0.16, { ...flat('#f1dcff', [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + 1.02 - u * 0.52], { rot: [90, 0, 0] }), sides: 10 }); }
      k.ball(1.25, lamp(i % 2 ? '#b79bff' : '#ff9ed2', [s * 4.55, 12.9, 3.7], { seg: 14 })); k.torus(1.3, 0.14, { ...shine(BRASS, [s * 4.55, 12.9, 3.7], { rot: [0, 0, 90] }), seg: 18, sides: 5 });
    }); });
    // a circus tent of little lights under the skylight
    for (let i = 0; i < 9; i++) { const g = 10 + i * 20, e = wallAt(g, top - 1, 1).at, a: V3 = [DRUM[0] - Math.cos(g * RAD) * 19, top + 12.6, DRUM[2] + Math.sin(g * RAD) * 19]; S.stringLights(k, a, e, { count: 12, sag: 5, scale: 0.9, colors: ['#ffd98a', '#ff9ed2', '#b79bff'] }); }
    // the board that decides
    k.group(wallAt(5.5, TUBE, 0.5), () => { k.box(5.6, 13.4, 0.5, flat('#3a2a80', [0, 0.6, 0])); for (const x of [-2.8, 2.8]) k.box(0.4, 14, 0.8, shine(BRASS, [x, 0.3, 0])); k.sign({ at: [0, 11.4, 0.32], size: [5, 4.4], text: 'YOU MUST BE\nTHIS FLUFFY\nTO BOUNCE', fg: C.ink, bg: '#ffe9c2' }); for (let i = 0; i < 12; i++) k.box(i % 3 ? 0.9 : 1.7, 0.16, 0.1, lamp(C.cream, [-1.6, 1.4 + i * 0.62, 0.3])); k.box(5.2, 0.24, 0.24, lamp(C.pink, [0, 8.4, 0.4])); // a very fluffy cat for comparison
      const fuzz = (r: number, n: number, d: number, sx = 1): P2[] => Array.from({ length: n * 2 }, (_, i): P2 => { const a = (i / n) * Math.PI, q = i % 2 ? r : r + d * (0.75 + 0.25 * Math.sin(i * 2.3)); return [Math.sin(a) * q * sx, Math.cos(a) * q]; }); const fur: Hex = '#ffc2dc';
      k.add(G.extrude(fuzz(1.85, 19, 0.75, 0.9), 0.2), flat('#ff9ccb', [0.7, 3.2, 0.42])); k.add(G.extrude(fuzz(1.2, 13, 0.4), 0.2), flat(fur, [0.7, 2.7, 0.55])); k.add(G.extrude(fuzz(1.35, 17, 0.62, 1.1), 0.24), flat(fur, [0.7, 6.1, 0.62])); for (const q of [-1, 1]) { k.add(G.extrude([[-0.62, 0], [0.62, 0], [q * 0.34, 1.6]], 0.2), flat('#ff9ccb', [0.7 + q * 1.05, 7.2, 0.55])); k.ball(0.36, { mat: 'eye', at: [0.7 + q * 0.62, 6.2, 0.8], seg: 12, scale: [1, 1, 0.6] }); k.tube([[0.7 + q * 0.05, 5.55, 0.88], [0.7 + q * 0.3, 5.35, 0.86], [0.7 + q * 0.55, 5.5, 0.84]], 0.06, { ...flat('#7d1f5c'), sides: 4 }); k.ball(0.3, flat('#ff9ccb', [0.7 + q * 0.75, 1.2, 0.7], { seg: 8 })); } k.ball(0.17, flat('#7d1f5c', [0.7, 5.7, 0.88], { seg: 6 })); });
    // the scratching board has been well used, and somebody left in a hurry
    const m: V3 = [59.45, 0, 242.75]; k.group({ at: [m[0], TUBE, m[2]], rot: BOARD_ROT }, () => { for (const [x, y, t] of [[-3.6, 26, 12], [1.4, 30, -9], [3.4, 21, 14], [-1.2, 17, -12], [-4, 11, 8], [2.4, 9, -8]] as V3[]) for (const j of [-1, 0, 1]) k.box(0.2, 5.2 - Math.abs(j), 0.12, flat('#5d2f6c', [x + j * 0.7, y, 0.05], { rot: [0, 0, t] })); for (const [x, y] of [[3.4, 24.6], [-3.7, 14]] as P2[]) { k.cone(0.12, 0.7, { ...shine('#fff6e0', [x, y, 0.05], { rot: [70, 0, 0] }), sides: 5 }); } k.torus(1, 0.2, { ...flat(C.red, [-2.2, 21.4, 0.45], { rot: [84, 0, 12] }), seg: 18, sides: 6 }); k.ball(0.42, shine(C.gold, [-2.4, 20.3, 0.6], { seg: 10 })); for (const x of [-6.9, 6.9]) k.box(0.7, 42.4, 1.1, shine(BRASS, [x, 0, -0.35])); });
    // over the way out, as fair warning
    k.group({ at: [68.2, 46.9, 240], rot: [0, 0, -1.6] }, () => { for (const x of [-8.6, 8.6]) k.tube([[x, 4.4, 0], [x * 1.02, 8.6, 0]], 0.14, { ...flat('#c9b6ff'), sides: 4, straight: true, step: 99 }); k.box(21.4, 5, 0.5, flat('#ff7f9c', [0, -0.3, -0.05])); k.box(20.4, 4, 0.5, flat('#241a5e', [0, 0.2, 0.08])); k.sign({ at: [0, 3.2, 0.4], size: [18, 1.9], text: 'THE BIG TANK', fg: '#ffe7a8', bg: '#241a5e' }); k.sign({ at: [0, 1.25, 0.4], size: [18.6, 1.5], text: 'TRY NOT TO LOOK LIKE FOOD', font: 'hand', fg: '#8ff4ee', bg: '#241a5e' });
      for (const q of [-1, 1]) { k.ball(1.15, shine('#8f7bff', [q * 11.4, 2.4, 0.1], { scale: [1.3, 1, 0.4], seg: 12 })); k.cone(1, 1.5, { ...shine('#8f7bff', [q * 12.6, 2.4, 0.1], { rot: [0, 0, q * 90], scale: [1, 1, 0.3] }), sides: 4 }); k.ball(0.34, { mat: 'eye', at: [q * 10.8, 2.7, 0.5], seg: 9 }); } });
    // the crash mats remember everybody
    for (const [g, tilt] of [[75.3, 14], [83.9, -10]] as P2[]) { const a = g * RAD, r = DRUM_R - 1.13; k.group({ at: [DRUM[0] + Math.sin(a) * r, RIM + 3, DRUM[2] + Math.cos(a) * r], rot: [0, g + 180, tilt] }, () => { const dent = flat('#4a3ab0'); k.ball(1.25, { ...dent, scale: [0.9, 1.25, 0.04], seg: 14 }); k.ball(0.95, { ...dent, at: [0, 1.75, 0], scale: [1, 0.9, 0.05], seg: 12 }); for (const s of [-1, 1]) { k.box(0.62, 0.7, 0.05, { ...dent, at: [s * 0.62, 2.2, 0], rot: [0, 0, s * -20] }); for (const [x, y, b] of [[1.5, 1.3, 50], [1.35, -1.3, 128]] as V3[]) { k.ball(0.95, { ...dent, at: [s * x, y, 0], rot: [0, 0, s * -b], scale: [0.36, 1, 0.05], seg: 9 }); } } k.tube([[0, -1.3, 0], [0.7, -2.4, 0], [0.1, -3.2, 0]], 0.17, { ...dent, sides: 4, scale: [1, 1, 0.2] }); }); }
  });
  // cats love astronomy
  { const W = wallAt(GAPS[3], rampY(GAPS[3]) + UP, 0.75), s = W.rot * RAD; k.mover('red dot', { solid: false, motion: (t, p) => { const x = 6 * Math.sin(t * 0.9) + 3.4 * Math.sin(t * 2.7 + 1), y = 2.6 * Math.sin(t * 1.3 + 2) + 1.6 * Math.sin(t * 3.1), z = bow(x); p.set(W.at[0] + Math.cos(s) * x + Math.sin(s) * z, W.at[1] + 0.8 + y, W.at[2] - Math.sin(s) * x + Math.cos(s) * z); }, build: () => { k.ball(0.75, lamp('#ff2b3c', undefined, { seg: 12 })); } }); }
}
/** Which way the scratching board looks. */
const BOARD_ROT = (Math.atan2(238.5 - 247, 64.3 - 54.6) * 180) / Math.PI;
