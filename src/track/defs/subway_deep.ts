// MIND THE CAT, part 12: dressing for Kneading Junction, where the dough never sleeps, and for the works behind it, where everybody else does.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as SP from '../props/street.ts';
import { BED, beat, DECK } from './subway_line.ts';
import { block, roundel, row } from './subway_places.ts';
import { COR, FAN, KJ, RX } from './subway_far.ts';
import { heapY } from './subway_life.ts';
import { catHead } from './subway_people.ts';
import { stop } from './subway_down.ts';
import { BLUE, CREAM, GINGER, GREEN, INK, NAVY, PLUM, RED, TEAL, YELLOW } from './subway_look.ts';
import { BRASS, clock, framed, globe, hanging, IRON, P, ribbon, signal } from './subway_parts.ts';

const E = RX + 26, TOPJ = 44, LEAF: Hex = '#2f8a5c';
/** The beams of the hall (see `junction`): every 21.5 units, and as wide as the hall is there. */
const BEAMS = Array.from({ length: 7 }, (_, i) => { const z = KJ.z0 - 14 - i * 21.5; return { z, x1: z > -401 ? 29.7 : E }; });

/** `holes`: where the end wall is open (from x to x), the bundle stops and goes on behind it. */
export function kneading(k: TrackKit, holes: [number, number][] = []): void {
  // green iron: columns, and brackets with a ring in the corner, as every good station has
  k.prop('bracket', () => { const pt = (r: number, a: number): [number, number] => [10 + Math.cos(a) * r, -10 + Math.sin(a) * r], arc = (r: number, back: boolean): [number, number][] => Array.from({ length: 9 }, (_, i) => pt(r, Math.PI - ((back ? 8 - i : i) / 8) * Math.PI * 0.5)); k.extrude([...arc(10, false), ...arc(8.9, true)], 0.9, P(LEAF)); k.torus(1.75, 0.3, { ...P(YELLOW), at: [2.75, -2.75, 0], rot: [90, 0, 0], seg: 18, sides: 5 }); });
  k.deco(() => { for (const { z, x1 } of BEAMS) for (const [x, s] of [[KJ.x0, 1], [x1, -1]] as [number, number][]) { k.box(1.5, x < 0 ? 42.4 : 42.4 - DECK, 1.7, { ...P(LEAF), at: [x + s * 0.7, x < 0 ? 0 : DECK, z] }); k.box(2.2, 1, 2.4, { ...P(YELLOW), at: [x + s * 0.8, 32, z] }); k.place('bracket', { at: [x + s * 1.4, 42.4, z], rot: s > 0 ? 0 : 180, solid: false }); } });
  // glass bricks in the pavement above: daylight, second hand
  k.deco(() => { BEAMS.slice(0, 6).forEach(({ z, x1 }, i) => { const zc = z - 10.75, w = x1 > 40 ? 46 : 30, xc = x1 > 40 ? 26 : -4; k.box(w + 1.4, 0.5, 14.4, { ...P(LEAF), at: [xc, TOPJ - 0.45, zc] }); k.box(w, 0.2, 13, { mat: 'glow', tint: '#d4ecf2', at: [xc, TOPJ - 0.55, zc] }); for (let x = -w / 2 + 4; x < w / 2 - 1; x += 4.2) k.box(0.4, 0.3, 12.9, { ...P(LEAF), at: [xc + x, TOPJ - 0.75, zc] }); for (const d of [-3.2, 3.2]) k.box(w - 0.1, 0.3, 0.4, { ...P(LEAF), at: [xc, TOPJ - 0.75, zc + d] }); void i; }); });
  // the bundle again, one line changed colour: green for Kneading
  const X = KJ.x0 + 0.05; ribbon(k, [[X, 12.6, KJ.z0], [X, 12.6, -374], [X, 24.6, -426], [X, 24.6, KJ.z1 + 0.1]], { colors: [GREEN, YELLOW, RED], step: 2.5 }); [...holes, [E - 0.05, 0]].reduce((x, [a, b]) => { ribbon(k, [[x, 24.6, KJ.z1 + 0.05], [a, 24.6, KJ.z1 + 0.05]], { colors: [GREEN, YELLOW, RED], straight: true, step: 200 }); return b; }, KJ.x0); ribbon(k, [[E - 0.05, 24.6, KJ.z1], [E - 0.05, 24.6, -402]], { colors: [GREEN, YELLOW, RED], straight: true, step: 200 });
  stop(k, [-13.6, 0, -334.5], 186, 5, 'KNEADING JCT', GREEN);
  framed(k, [X + 0.1, 17.6, -389.8], 90, 15, 15, YELLOW, NAVY, 'MIND THE CAT', 'cat', INK); framed(k, [X + 0.1, 2.4, -353.6], 90, 7, 7.4, RED, '#fff8e6', 'DOUGH.\nDO NOT ASK', 'heart', INK); framed(k, [X + 0.1, 17.4, -346.8], 90, 14, 12, TEAL, '#fff8e6', 'CRUMBS ARE\nLOST PROPERTY', 'fish', INK);
  roundel(k, [55, 34.5, KJ.z1 + 0.5], 0, 4.6, 'KNEADING JCT', { ring: GREEN, bar: NAVY }); machine(k); cabin(k); below(k);
  clock(k, [-29.6, 13.6, KJ.z0 - 0.4], 180, 2.1, { rim: GREEN }); for (const z of [-346, -368]) globe(k, [-28.6, 21, z], 22, 1.1);
  hanging(k, [4.6, 19.6, -349], 0, 17, 2.7, 'ROOF PASSENGERS: PLEASE HOP OFF HERE', { bg: GREEN, rod: 23 }); hanging(k, [-1.2, 16.9, -349], 0, 5, 2.7, '', { bg: GREEN, icon: 'arrowL' }); // the way that ends on the ramp
}

/** The Kneader. Nobody built it, it moved in. */
function machine(k: TrackKit): void {
  const at: V3 = [E - 0.1, 0, -433], fur: Hex = '#f39a45', cr: Hex = '#fff3da'; k.group({ at, rot: -90 }, () => {
    k.deco(() => {
      // sunburst behind the head, in a frame
      const X = 20, Y0 = 15.6, Y1 = 42, c: [number, number] = [0, 27]; k.box(2 * X + 1.6, Y1 - Y0 + 1.6, 0.5, { ...P(YELLOW), at: [0, Y0 - 0.8, 0] }); k.box(2 * X, Y1 - Y0, 0.7, { ...P('#1f6b52'), at: [0, Y0, 0] });
      const edge = (a: number): [number, number] => { const dx = Math.sin(a), dy = Math.cos(a), t = Math.min(Math.abs(X / (dx || 1e-6)), dy > 0 ? (Y1 - c[1]) / dy : (Y0 - c[1]) / (dy || -1e-6)); return [c[0] + dx * t, c[1] + dy * t]; }; for (let i = 0; i < 16; i++) { const a = ((i + 0.25) / 16) * Math.PI * 2, b = ((i + 0.75) / 16) * Math.PI * 2; k.extrude([c, edge(a), edge(b)].reverse() as [number, number][], 0.3, { ...P('#59b385'), at: [0, 0, 0.5] }); }
      // the head: blissful
      catHead(k, [0, 28.2, 5.2], 7.4, fur, { asleep: true, muzzle: cr }); for (const s of [-1, 1]) k.cyl(1.35, 0.2, { ...P('#ff9d84'), at: [s * 4.9, 26.6, 10.6], rot: [90, s * 34, 0], sides: 16 });
      k.cyl(4.6, 3.2, { ...P('#fffaf0'), at: [0, 34.2, 4.6], r2: 5, sides: 22, rot: [-5, 0, 0] }); k.torus(4.75, 0.35, { ...P(RED), at: [0, 34.7, 4.6], seg: 24, sides: 5 }); for (const [x, y, z, r] of [[-3, 38.4, 4.4, 3], [3, 38.4, 4.4, 3], [0, 39.2, 6, 3.1], [0, 39.2, 3, 3.2]]) k.ball(r, { ...P('#fffaf0'), at: [x, y, z], seg: 14 });
      k.ball(9.4, { ...P(fur), at: [0, 17, 2.4], scale: [1.18, 0.8, 0.5], seg: 22 }); k.extrude([[-4.6, 0], [4.6, 0], [3.4, 6.6], [-3.4, 6.6]], 0.6, { ...P('#fffaf0'), at: [0, 15.6, 7.2], rot: [-8, 0, 0] });
      // the table, the dough, the sleeves the arms work in
      k.box(33, 1.6, 9.6, { mat: 'steel', tint: '#cfd8e6', at: [0, 13.6, 7.6], round: 0.3 }); k.box(33.4, 0.5, 10, { ...P(BLUE), at: [0, 13.2, 7.6] }); for (const s of [-1, 1]) for (const z of [4, 11.4]) k.box(1.1, 13.4 - BED, 1.1, { mat: 'steel', tint: '#8f97ad', at: [s * 14.6, BED, z] }); k.box(29, 0.9, 0.9, { mat: 'steel', tint: '#8f97ad', at: [0, 2, 11.4] });
      k.ball(5, { ...P('#ffe9bf'), at: [0, 15.2, 8], scale: [2.5, 0.72, 0.84], part: 0.5, seg: 24 }); for (const s of [-1, 1]) { k.cyl(3, 4.6, { mat: 'gloss', tint: RED, at: [s * 7.6, 25.4, 8.6], sides: 18 }); for (const y of [25.4, 29.6]) k.torus(3.05, 0.34, { mat: 'gloss', tint: BRASS, at: [s * 7.6, y, 8.6], seg: 20, sides: 5 }); k.box(1.2, 2, 7, { mat: 'steel', tint: '#8f97ad', at: [s * 7.6, 28, 4] }); k.cyl(0.9, 6, { mat: 'steel', tint: '#cfd8e6', at: [s * 7.6, 30, 8.6], sides: 10 }); }
      // belts to both sides, with rollers
      for (const [x0, x1] of [[-23.4, -16.5], [16.5, 30.4]]) { k.box(x1 - x0, 0.6, 5.4, { ...P('#39427c'), at: [(x0 + x1) / 2, 13.5, 7.6] }); k.box(x1 - x0, 0.9, 0.3, { ...P(YELLOW), at: [(x0 + x1) / 2, 13.2, 10.4] }); for (let x = x0 + 1; x < x1; x += 2.2) k.cyl(0.36, 0.2, { mat: 'steel', tint: '#cfd8e6', at: [x, 13.6, 10.5], rot: [90, 0, 0], sides: 8 }); }
      // flour, in sacks, some of it in use as a bed
      for (const [x, y, r] of [[-11, 0, 0], [-8.4, 0, 8], [-9.8, 2.2, -6], [9, 0, 4]]) SP.sack(k, [x, BED + 0.1 + y, 13.6], { rot: r + 20, scale: 0.62 });
    });
    k.sign({ at: [0, 11.6, 12.5], size: [24, 2.8], text: 'KNEADED DAILY', font: 'display', fg: '#fff8e6', bg: RED, shape: 'round' });
  });
  const W = (x: number, y: number, z: number): V3 => [at[0] - z, y, at[2] + x], face = (q: { set(x: number, y: number, z: number, w: number): unknown }): void => void q.set(0, -Math.SQRT1_2, 0, Math.SQRT1_2), press = (t: number, i: number): number => { const s = Math.sin(t * 2.3 + i * Math.PI); return s > 0 ? Math.sin((s * Math.PI) / 2) : 0; };
  for (const i of [0, 1]) {
    const s = i ? 1 : -1, o = W(s * 7.6, 0, 8.8); k.mover(`knead${i}`, { solid: false, motion: (t, p, q) => { p.set(o[0], 17.2 + press(t, i) * 3.4, o[2]); face(q); }, build: () => { k.cyl(2.1, 9.6, { ...P(fur), at: [0, 1, 0], sides: 16 }); for (const y of [4.6, 6.6]) k.torus(2.12, 0.2, { ...P('#d9692c'), at: [0, y, 0], seg: 16, sides: 5 }); k.ball(2.9, { ...P(cr), at: [0, 0.9, 0.4], scale: [1.08, 0.78, 1.2], seg: 16 }); for (const x of [-1.5, 0, 1.5]) k.ball(1.02, { ...P(cr), at: [x, 0.3, 3], scale: [0.9, 0.9, 1], seg: 10 }); } });
    k.mover(`dough${i}`, { solid: false, motion: (t, p, q) => { p.set(o[0] + 0.6, 14.6 + press(t, 1 - i) * 1.9, o[2]); face(q); }, build: () => { k.ball(3.6, { ...P('#ffe9bf'), scale: [1.25, 0.8, 1], seg: 16 }); } });
  }
  // what comes out: loaves. They came in as loaves
  k.prop('loaf', () => k.deco(() => { const c = '#d9894a' as Hex; k.box(4.2, 2.1, 2.5, { ...P(c), round: 0.95 }); for (const x of [-1.1, 0, 1.1]) k.box(0.3, 0.16, 1.5, { ...P('#ffe0a6'), at: [x, 2.02, 0], rot: [0, 24, 0] }); k.ball(1, { ...P(c), at: [2.1, 2.1, 0.3], seg: 12 }); for (const s of [-1, 1]) { k.cone(0.4, 0.8, { ...P('#b8642f'), at: [2.1, 2.85, 0.3 + s * 0.5], rot: [-s * 14, 45, 0], sides: 4 }); k.box(0.1, 0.09, 0.4, { ...P(INK), at: [3.02, 2.2, 0.3 + s * 0.36] }); } k.ball(0.2, { ...P('#ffe0a6'), at: [3.08, 1.95, 0.3], seg: 6 }); k.tube([[-2, 0.7, 0.4], [-2.6, 0.5, 1.2], [-1.2, 0.5, 1.6]], 0.3, { ...P(c), sides: 6, step: 0.6 }); }));
  for (let i = 0; i < 6; i++) k.mover(`loaf${i}`, { solid: false, motion: (t, p, q) => { const s = (((t * 2.6 + i * 9) % 54) + 54) % 54, o = W(-23.4 + s, 14.1, 7.8); p.set(o[0], s > 5.6 && s < 40.2 ? -60 : o[1], o[2]); face(q); }, build: () => k.place('loaf', { at: [0, 0, 0] }) });
  k.light(W(0, 24, 22), '#ffe6b0', { intensity: 1.1, radius: 40 });
}

/** Signal box above the trains. All signals are green because nobody has touched them for a while. */
function cabin(k: TrackKit): void {
  k.group({ at: [29.7, 22.4, -347], rot: -90 }, () => {
    k.deco(() => {
      k.box(17, 0.8, 5.6, { ...P(NAVY), at: [0, 0, 2.6] }); k.box(16, 3.4, 4.8, { ...P(LEAF), at: [0, 0.8, 2.4] }); for (let i = 0; i < 6; i++) k.box(2, 2.2, 0.16, { ...P('#46a877'), at: [-6.6 + i * 2.64, 1.4, 4.86], round: 0.05 }); k.box(15.4, 4.8, 0.3, { mat: 'glow', tint: '#ffe2a0', at: [0, 4.2, 2.2] }); k.box(16.1, 0.5, 4.9, { ...P(CREAM), at: [0, 4, 2.4] }); for (let i = 0; i < 7; i++) k.box(0.34, 4.6, 0.34, { ...P(CREAM), at: [-7.8 + i * 2.6, 4.3, 4.6] }); k.box(16, 0.3, 0.3, { ...P(CREAM), at: [0, 6.8, 4.6] }); k.box(18.4, 0.6, 6.6, { ...P(NAVY), at: [0, 8.9, 2.8] }); k.extrude([[-9.2, 0], [9.2, 0], [7.4, 2.6], [-7.4, 2.6]], 5.4, { mat: 'slates', tint: '#6d8fc0', at: [0, 9.4, 2.6] });
      for (let i = 0; i < 9; i++) { k.box(0.16, 2.6, 0.16, { mat: 'steel', tint: '#dfe5ee', at: [-6.4 + i * 1.1, 4.5, 3.7], rot: [i % 4 === 1 ? 24 : -10, 0, 0] }); k.box(0.3, 0.6, 0.3, { ...P([RED, BLUE, YELLOW][i % 3]), at: [-6.4 + i * 1.1, 6.7, i % 4 === 1 ? 4.6 : 3.3] }); }
      k.box(4.2, 0.7, 1.8, { ...P(PLUM), at: [5.2, 4.5, 3.4], round: 0.3 }); k.ball(1.1, { ...P('#8d8fa8'), at: [4.6, 5.7, 3.4], scale: [1.7, 0.8, 0.9], seg: 14 }); catHead(k, [6.5, 5.9, 3.7], 0.85, '#8d8fa8', { asleep: true }); k.cyl(0.62, 0.5, { ...P(NAVY), at: [6.5, 6.6, 3.6], sides: 12 }); k.box(0.12, 0.05, 1, { ...P(NAVY), at: [6.5, 6.6, 4.3] });
      for (const s of [-1, 1]) { k.box(0.8, 5.6, 0.8, { ...P(IRON), at: [s * 7.2, -3.8, 2.4], rot: [38, 0, 0] }); k.box(0.7, 5, 0.7, { ...P(IRON), at: [s * 7.2, -4.6, 0.4] }); }
    });
    k.sign({ at: [0, 10.8, 5.36], size: [13.4, 1.9], text: 'SIGNALS', font: 'display', fg: '#fff8e6' }); k.sign({ at: [5, 2.5, 4.99], size: [5.2, 1.5], text: 'DO NOT WAKE', font: 'hand', fg: NAVY, bg: '#fff3d6' }); k.sign({ at: [5.6, 8.3, 4.95], size: [2, 0.9], text: 'zzz', font: 'hand', fg: NAVY });
  });
  signal(k, [28.6, 19, -372], 180, '#6dff9a', { s: 1.1 }); signal(k, [28.6, 19, -330], 0, '#6dff9a', { s: 1.1 });
}

/** Under the bridge: everything that was ever dropped from one, a very small railway, and a nose. */
function below(k: TrackKit): void {
  const col: Hex[] = [RED, BLUE, YELLOW, GREEN, PLUM, GINGER, '#ff9db0', TEAL], r = k.rng;
  for (let i = 0; i < 64; i++) { const x = r.range(35, 88), z = -468 + 26 * r.range(0, 1) ** 1.5; if (x > 66 && z > -440) continue; k.place('glove', { at: [x, heapY(x, z) + 0.34, z], rot: [r.range(-105, -70), r.range(0, 360), 0], scale: r.range(1.3, 2.2), tint: col[i % col.length], solid: false }); }
  k.deco(() => { for (const [x, z, c, a] of [[44, -452, RED, 20], [57, -458, BLUE, -30], [70, -455, YELLOW, 50], [38, -461, PLUM, -60]] as [number, number, Hex, number][]) k.group({ at: [x, heapY(x, z) + 1.5, z], rot: [62, a, 0] }, () => { k.lathe([[3.2, 0], [2.6, 0.9], [1.4, 1.6], [0.1, 1.9]], { ...P(c), sides: 8 }); k.cyl(0.12, 6, { ...P('#8a5038'), at: [0, -4, 0], sides: 6 }); }); });
  // found, one: nose, stone, ancient. Its owner is two stations back
  const nx = 48, nz = -449, ny = heapY(nx, nz); k.deco(() => k.group({ at: [nx, ny + 0.4, nz], rot: [0, 12, 0] }, () => { k.ball(2.5, { mat: 'stone', tint: '#e8b06a', at: [0, 1, 0], scale: [1.4, 0.95, 0.7], rot: [-24, 0, 8], seg: 16 }); for (const s of [-1, 1]) k.ball(0.55, { ...P('#9a6238'), at: [s * 1.3, 0.8, 1.6], scale: [1.2, 0.8, 0.6], seg: 8 }); k.tube([[2.6, 1.6, 0.4], [3.6, 2.6, 0.9], [4.2, 2.4, 1.2]], 0.07, { ...P(INK), sides: 4, step: 0.6 }); })); k.sign({ at: [nx + 4.6, ny + 2.2, nz + 0.6], rot: [-14, 12, -6], size: [4.4, 2], text: 'FOUND: 1 NOSE', font: 'hand', fg: RED, bg: CREAM });
  // the train for commuters one unit high. It has first class
  k.deco(() => { for (const z of [-416.9, -415.9]) k.box(44, 0.12, 0.14, { mat: 'steel', tint: '#cfd8e6', at: [53, BED + 0.1, z] }); row(32, 74, 29, (x) => k.box(0.4, 0.1, 1.7, { ...P('#8a5038'), at: [x, BED + 0.02, -416.4] })); for (const x of [31, 75]) k.box(0.5, 1.2, 1.8, { mat: 'hazard', at: [x, BED, -416.4] }); });
  k.mover('small', { solid: false, motion: (t, p, q) => { p.set(53 + 11.5 * Math.sin(t * 0.55), BED + 0.32, -416.4); q.identity(); }, build: () => { for (let i = -1; i <= 1; i++) k.group({ at: [i * 5.4, 0, 0] }, () => {
    k.box(5, 1.35, 1.5, { ...P('#ffc83d'), at: [0, 0.2, 0], round: 0.22 }); k.box(5.1, 0.24, 1.6, { ...P(RED), at: [0, 0.3, 0] }); for (const [x, y] of [[-1.7, 0.5], [0.4, 0.42], [1.9, 0.56]]) for (const s of [-1, 1]) { k.box(0.8, 0.5, 0.06, { mat: 'glow', tint: '#fff6d0', at: [x, 0.78, s * 0.75] }); k.cyl(0.16, 0.05, { ...P('#d9982a'), at: [x + 1, y + 0.1, s * 0.76 - (s < 0 ? 0.05 : 0)], rot: [90, 0, 0], sides: 8 }); } for (const x of [-1.5, 1.5]) k.cyl(0.3, 1.5, { ...P(INK), at: [x, 0.18, -0.75], rot: [90, 0, 0], sides: 8 });
    if (i) { for (const s of [-1, 1]) { k.cyl(0.36, 0.1, { ...P('#ff9db0'), at: [i * 2.2, 1.75, s * 0.52], rot: [0, 0, 90], sides: 10 }); k.ball(0.14, { ...P(INK), at: [i * 2.52, 1.05, s * 0.32], seg: 6 }); } k.ball(0.17, { ...P(RED), at: [i * 2.62, 0.72, 0], seg: 7 }); }
  }); } });
  k.place('rat3', { at: [70.6, BED + 0.85, -419.3], rot: 10, scale: 2 }); k.deco(() => { k.cyl(0.66, 0.5, { ...P(RED), at: [70.6, BED + 3.9, -419.2], sides: 12 }); k.cyl(0.95, 0.1, { ...P(RED), at: [70.6, BED + 3.9, -419.1], sides: 14 }); }); k.sign({ at: [67, BED + 4.2, -419.4], size: [4, 1.2], text: 'ALL ABOARD', font: 'hand', fg: NAVY, bg: '#fff8e6', shape: 'cloud' });
}

// ------------------------------------------------------------------------------------------------ the works

/** A dial with a face. */
function gauge(k: TrackKit, at: V3, rot: number, r: number, a: number, text?: string): void {
  k.deco(() => k.group({ at, rot }, () => { k.cyl(r, 0.4, { mat: 'gloss', tint: BRASS, at: [0, 0, -0.1], rot: [90, 0, 0], sides: 20 }); k.cyl(r * 0.84, 0.46, { mat: 'glow', tint: '#fff6d8', at: [0, 0, -0.1], rot: [90, 0, 0], sides: 20 }); for (let i = 0; i < 7; i++) { const b = (-120 + i * 40) * (Math.PI / 180); k.box(r * 0.07, r * 0.16, 0.05, { ...P(i > 4 ? RED : INK), at: [Math.sin(b) * r * 0.66, Math.cos(b) * r * 0.66 - r * 0.08, 0.38] }); } k.box(r * 0.1, r * 0.66, 0.06, { ...P(RED), at: [0, 0, 0.42], rot: [0, 0, a] }); k.cyl(r * 0.12, 0.1, { ...P(INK), at: [0, 0, 0.4], rot: [90, 0, 0], sides: 8 }); }));
  if (text) k.group({ at, rot }, () => k.sign({ at: [0, -r - 0.75, 0.05], size: [r * 3.4, 1.05], text, font: 'display', fg: '#fff3d6', bg: INK }));
}
/** Steam from a leak: a puff that never ends. `dir` = which way it blows (degrees), leaning up. */
function steam(k: TrackKit, at: V3, dir: number, l = 7): void {
  k.deco(() => k.group({ at, rot: [0, dir, 0] }, () => k.group({ rot: [-24, 0, 0] }, () => { for (const r of [0, 60, 120]) k.group({ rot: [0, 0, r] }, () => k.quad([-l * 0.28, 0, 0], [l * 0.28, 0, 0], [l * 0.28, 0.001, l], [-l * 0.28, 0.001, l], { mat: 'steam' })); })));
}

export function works(k: TrackKit): void {
  const { x0, x1, z0, z1, top } = COR, Y = DECK, wL = x1 - 0.06, wR = x0 + 0.06; // running toward +z: +x is on the left
  // lamps: green shades on long rods between the beams of the big duct
  for (const z of [-384, -366, -348, -330, -312]) for (const x of [RX - 9.6, RX + 12.4]) k.deco(() => { k.cyl(0.12, 5, { ...P(INK), at: [x, top - 5.6, z], sides: 5 }); k.cone(2, 1.4, { mat: 'gloss', tint: TEAL, at: [x, top - 6.9, z], sides: 14 }); k.ball(0.85, { mat: 'glow', tint: '#ffedb8', at: [x, top - 7, z], seg: 10 }); k.cyl(3.2, 0.04, { mat: 'halo', tint: '#ffd98a', at: [x, top - 7.1, z], sides: 14 }); });
  // hazard dado and stencils
  k.deco(() => { for (const [a, b] of [[z0, z1 - 16]]) { block(k, wR, wR + 0.2, Y, Y + 1.1, a, b, { mat: 'hazard' }); block(k, wL - 0.2, wL, Y, Y + 1.1, -374, z1 - 22, { mat: 'hazard' }); } });
  const stencil = (z: number, y: number, left: boolean, w: number, h: number, text: string, fg: Hex = YELLOW, bg?: Hex): void => void k.sign({ at: [left ? wL - 0.1 : wR + 0.1, Y + y, z], rot: left ? -90 : 90, size: [w, h], text, font: 'display', fg, bg });
  stencil(-392, 6.4, true, 12, 5.4, 'DAYS SINCE\nLAST NAP: 0', INK, YELLOW); stencil(-352.6, 13.2, true, 15, 2, 'TUNA MAIN   DO NOT LICK', '#ffd98a'); stencil(-395, 13.4, false, 9, 2.2, 'WORKS', '#ffd98a'); stencil(-352, 14.6, false, 14, 1.7, 'HOT MILK   COLD MILK   OTHER MILK', '#ffd98a');
  // instruments
  gauge(k, [wR + 0.3, Y + 9.6, -376], 90, 1.9, 40, 'TUNA PRESSURE'); gauge(k, [wR + 0.3, Y + 8.4, -342], 90, 1.5, -60, 'PURRS'); gauge(k, [wL - 0.3, Y + 5.6, -338], -90, 1.7, 100, 'MOOD'); gauge(k, [wL - 0.3, Y + 5.6, -331], -90, 1.7, -100, 'DOG');
  // switchboard: one lever is the light, one is the soup
  k.deco(() => k.group({ at: [wR + 0.1, Y + 1, -355.4], rot: 90 }, () => { k.box(9, 5.2, 0.9, { mat: 'gloss', tint: '#d9e2ea', at: [0, 0.4, 0.4], round: 0.2 }); for (let i = 0; i < 5; i++) { k.box(1.2, 0.5, 0.2, { mat: 'glow', tint: ['#6dff9a', '#ff5a4a', '#ffcf4a', '#6dff9a', '#7fd9ff'][i], at: [-3.2 + i * 1.6, 4.4, 0.86] }); k.box(0.5, 1.7, 0.1, { ...P(INK), at: [-3.2 + i * 1.6, 1.9, 0.86] }); k.box(0.24, 1.2, 0.7, { ...P([RED, INK, YELLOW, INK, RED][i]), at: [-3.2 + i * 1.6, i % 2 ? 1.6 : 2.7, 1.1], rot: [i % 2 ? 30 : -30, 0, 0] }); } })); k.sign({ at: [wR + 1.08, Y + 2, -355.4], rot: 90, size: [7.6, 0.9], text: 'LIGHT  DARK  SOUP  NO  WHY', font: 'display', fg: INK });
  // lockers, and what is kept in them
  k.deco(() => { for (let i = 0; i < 5; i++) { const z = -372.4 + i * 2.7; k.box(1.8, 7, 2.5, { mat: 'gloss', tint: [BLUE, '#4b86dd', BLUE, '#4b86dd', BLUE][i], at: [wL - 0.9, Y, z], round: 0.1 }); for (const y of [5.4, 5.8, 6.2]) k.box(0.06, 0.12, 1.4, { ...P(INK), at: [wL - 1.83, Y + y, z] }); k.box(0.12, 0.5, 0.2, { mat: 'steel', tint: '#dfe5ee', at: [wL - 1.86, Y + 3.4, z + 0.8] }); } k.tube([[wL - 1.7, Y + 0.6, -369.6], [wL - 2.8, Y + 0.3, -369.4], [wL - 3.6, Y + 0.7, -369], [wL - 3.4, Y + 1.4, -368.7]], 0.24, { ...P(GINGER), sides: 7, step: 0.4 }); });
  for (const [i, t] of [[0, 'TOM'], [1, 'TOM'], [2, 'TOM 2'], [3, 'NAPS'], [4, 'BRIAN']] as [number, string][]) k.sign({ at: [wL - 1.86, Y + 4.7, -372.4 + i * 2.7], rot: -90, size: [1.9, 0.7], text: t, font: 'hand', fg: '#fff8e6' });
  // the night shift, on duty
  k.deco(() => { const zA = -329.5, zB = -317.5, x = wR + 2.6, y = Y + 5.6; for (const z of [zA, zB]) k.box(2.8, 0.3, 0.3, { ...P(INK), at: [wR + 1.3, y + 1.6, z] }); k.sweep([[x, y + 1.6, zA], [x, y + 0.2, zA + 3], [x, y - 0.5, -323.5], [x, y + 0.2, zB - 3], [x, y + 1.6, zB]].map((p) => ({ p: p as V3 })), [[-1.2, 0.5], [-0.8, 0], [0.8, 0], [1.2, 0.5], [1.1, 0.55], [0.7, 0.12], [-0.7, 0.12], [-1.1, 0.55]], { ...P(YELLOW), step: 1.2 }); k.ball(1.3, { ...P('#5a5f86'), at: [x, y + 0.5, -323.6], scale: [0.85, 0.75, 1.9], seg: 14 }); catHead(k, [x + 0.3, y + 1.2, -326.3], 0.95, '#5a5f86', { rot: [0, 90, 0], asleep: true }); k.ball(1, { mat: 'gloss', tint: YELLOW, at: [x + 0.2, y + 1.6, -326.4], part: 0.5, squash: 0.8, seg: 12 }); k.tube([[x + 0.7, y + 0.6, -321.4], [x + 1.5, y - 0.4, -320.8], [x + 1.6, y - 2, -320.9], [x + 1.2, y - 2.8, -320.7]], 0.22, { ...P('#5a5f86'), sides: 6, step: 0.5 }); }); k.sign({ at: [wR + 0.12, Y + 9.4, -323.5], rot: 90, size: [8.4, 1.5], text: 'NIGHT SHIFT', font: 'display', fg: INK, bg: '#7fd9ff' });
  // tools and parts, along the walls only
  SP.toolBox(k, [wR + 2.6, Y, -346], { rot: 100, scale: 0.6 }); SP.barrel(k, [wL - 2.2, Y, -345], { scale: 0.55, solid: false }); SP.barrel(k, [wL - 2.4, Y, -341.6], { scale: 0.55, rot: 40, solid: false }); SP.cableDrum(k, [wR + 2.2, Y, -336], { rot: 90, scale: 0.42, solid: false }); SP.crate(k, [wL - 2.6, Y, -327.4], { rot: 12, scale: 0.6, solid: false }); SP.crate(k, [wL - 2.5, Y, -321.2], { rot: -8, scale: 0.6, solid: false });
  // what leaks: milk, mostly
  steam(k, [wR + 1.6, Y + 8.8, -386], 70); steam(k, [wR + 1.6, Y + 6.6, -334.6], 100, 8); steam(k, [wL - 1.4, Y + 11, -362], -80, 8); steam(k, [RX - 9.4, Y + 10.6, -364], 60, 6); steam(k, [RX + 6.6, Y + 8.6, -320], 80, 6);
  k.deco(() => { for (const [x, z] of [[wR + 2, -384], [wL - 2.4, -360]] as [number, number][]) { k.cyl(0.8, 1.2, { mat: 'steel', tint: '#aab4cc', at: [x, Y, z], r2: 1, sides: 12 }); k.cyl(0.92, 0.06, { ...P('#ffffff'), at: [x, Y + 1.06, z], sides: 12 }); } });
  // warning lights that warn of nothing
  k.deco(() => { for (const [x, z] of [[wL - 0.5, -379.4], [wR + 0.5, -366]] as [number, number][]) { k.box(1, 0.4, 1, { ...P(INK), at: [x, Y + 12.6, z] }); k.ball(0.62, { mat: 'beacon', at: [x, Y + 13.1, z], seg: 10 }); } });
}

/** The way up. Whoever cannot read arrows can read ribbons. */
export function shaft(k: TrackKit): void {
  const zE = COR.shaft - 0.12, c: V3 = [FAN.center[0], DECK, -290]; k.deco(() => {
    // arrows of light climb the walls
    for (let i = 0; i < 6; i++) { const y = DECK + 17 + i * 4; for (const [x, z, r] of [[RX, zE, 180], [RX - 9.9, -281, 90], [RX + 9.9, -281, -90]] as [number, number, number][]) k.extrude([[-4, -1.5], [0, 1], [4, -1.5], [4, -0.2], [0, 2.3], [-4, -0.2]], 0.24, { mat: 'climb', uvAt: [0, i * 10], at: [x, y, z], rot: r }); }
    // the housing: a bell mouth with bolts, and ribbons that show which way is up
    k.lathe([[10.2, 0], [10.4, 0.5], [9.9, 1.1], [9.2, 0.9], [9, 0.2]], { mat: 'gloss', tint: RED, at: [c[0], DECK, c[2]], sides: 40 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; k.cyl(0.26, 0.2, { mat: 'gloss', tint: BRASS, at: [c[0] + Math.sin(a) * 10, DECK + 0.9, c[2] + Math.cos(a) * 10], sides: 6 }); }
  });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.4, x = c[0] + Math.sin(a) * 9.7, z = c[2] + Math.cos(a) * 9.7, h: Hex = [RED, YELLOW, BLUE][i % 3]; k.mover(`streamer${i}`, { solid: false, motion: (t, p, q) => { const s = Math.sin(t * 9 + i * 1.7) * 0.11, u = Math.cos(t * 7.3 + i) * 0.11; p.set(x, DECK + 0.9, z); q.set(s, 0, u, Math.sqrt(1 - s * s - u * u)); }, build: () => { k.tube([[0, 0, 0], [0.3, 1.6, 0.1], [-0.3, 3.2, -0.2], [0.35, 4.8, 0.1], [-0.2, 6.2, 0]], (s) => 0.3 - s * 0.16, { ...P(h), sides: 5, step: 0.8, }); } }); }
  // papers, hats and one umbrella have been on their way up since Tuesday
  for (let i = 0; i < 7; i++) k.mover(`litter${i}`, { solid: false, motion: (t, p, q) => { const f = ((t * 0.16 + i / 7) % 1 + 1) % 1, a = i * 2.4 + t * (1.1 + i * 0.13), r = 5 + 3.4 * Math.sin(i * 1.9 + f * 5); const g = Math.min(1, Math.max(0, f * 5 - 2)), side = (i % 2 ? 1 : -1) * (8.7 + 0.8 * Math.sin(a)); p.set(c[0] + side * (1 - g) + Math.sin(a) * r * g, DECK + 1 + f * 41, c[2] + 6 + Math.cos(a) * r * 0.9); const w = t * 2 + i, n = Math.hypot(1, 0.6, 0.4); q.set((Math.sin(w) * 1) / n, (Math.sin(w) * 0.6) / n, (Math.sin(w) * 0.4) / n, Math.cos(w)); }, build: () => { if (i === 2) { k.cyl(0.9, 0.8, { ...P(INK), sides: 12 }); k.cyl(1.5, 0.12, { ...P(INK), sides: 14 }); } else if (i === 5) { k.lathe([[2, 0], [1.6, 0.6], [0.8, 1.05], [0.05, 1.2]], { ...P(PLUM), sides: 8 }); k.cyl(0.08, 3.4, { ...P('#8a5038'), at: [0, -2.2, 0], sides: 5 }); } else k.box(1.7, 0.06, 2.3, { mat: 'news', at: [0, 0, 0] }); } });
  hanging(k, [RX, DECK + 15, COR.z1 - 1.8], 180, 13, 2.3, 'HOLD ON TO YOUR HAT', { bg: RED }); void beat; void globe;
}
