// Scaffold Scramble, dressing: what lies about on the ground. The line and its gate, a lake nobody planned, the box the tower came in, and what was left over.
// Nothing in here can be driven into: it all stands beside the way, and cats fly through whatever they reach anyway.
import type { Hex, V3 } from '../../core/types.ts';
import type { Rot, TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { board, hat, Sticks } from './scaffold_parts.ts';
import { LANE_Z, LINE_X } from './scaffold_plan.ts';

export const C = { cream: '#fff0d2', ink: '#2c2140', orange: '#ff7a24', red: '#e8443a', yellow: '#ffc23a', teal: '#2f9c9c', blue: '#3b7bd8', rose: '#e8668c', plum: '#8d5bb0', mud: '#5a3244', kraft: '#cfae8c', kraft2: '#9f7f68', steel: '#a9b0d0', foam: '#f3efff', felt: '#b4acd0' } as const satisfies Record<string, Hex>;
const GROUND = -0.06;

/** The finish line, eight places behind it, and the gate, which is not quite ready. */
export function startLine(k: TrackKit, turn = 0): void { // `turn`: for whoever builds all of it the other way round, spectators do not turn with a group
  const x = LINE_X, z = LANE_Z, g = x - 8; // the plank stands a little behind the line: from there on nobody on the grid has it between himself and the diving board
  k.deco(() => {
    k.quad([x - 1.8, 0.04, z + 9], [x + 1.8, 0.04, z + 9], [x + 1.8, 0.04, z - 9], [x - 1.8, 0.04, z - 9], { mat: 'finish' });
    for (let i = 0; i < 8; i++) { // the same staggering as k.start
      const at = x + 2.1 + i * 1.87 + (i & 1) * 0.4, q = z - ((i % 4) / 3 - 0.5) * 12; k.box(0.3, 0.03, 2.7, { mat: 'print', tint: C.cream, at: [at, 0.03, q] }); for (const e of [-1, 1]) k.box(1.5, 0.03, 0.26, { mat: 'print', tint: C.cream, at: [at + 0.7, 0.03, q + e * 1.22] });
      k.sign({ at: [at + 3.2, 0.07, q], rot: [-90, 90, 0], size: [2, 1.7], text: i < 7 ? String(i + 1) : 'LAST', fg: C.cream, font: 'display' });
    }
    // two stepladders, a plank, and two painters who ran out of room
    const T = new Sticks(), P = new Sticks(); for (const [q, out] of [[-105.9, -1], [-79, 1]] as const) for (const u of [-1.2, 1.2]) { T.add([g + u, GROUND, q - out * 1.8], [g + u * 0.8, 9.4, q - out * 0.2], 0.17); T.add([g + u, GROUND, q + out * 1.9], [g + u * 0.8, 9.4, q + out * 0.2], 0.13); }
    for (const [q, out] of [[-105.9, -1], [-79, 1]] as const) for (let i = 1; i < 8; i++) { const y = i * 1.18, d = q - out * (1.8 - 1.6 * (y / 9.4)); k.box(2.3, 0.14, 0.6, { mat: 'paint', tint: C.steel, at: [g, y, d] }); } T.done(k, 'tube');
    k.box(2.2, 0.3, 31, { mat: 'plankEnd', tint: 1.2, at: [g, 9.36, z - 0.4] }); for (const q of [-6.6, 6.6]) P.add([g + 0.25, 9.4, z + q], [g + 0.25, 9, z + q], 0.07); P.done(k, 'rope');
    k.group({ at: [g + 0.25, 7.1, z], rot: 90 }, () => {
      k.box(16, 2, 0.25, { mat: 'paint', tint: C.cream }); k.sign({ at: [-2.6, 1.02, 0.16], size: [9.4, 1.9], text: 'START', fg: C.red, font: 'brush' }); k.sign({ at: [5.2, 0.86, 0.16], rot: [0, 0, -4], size: [4.6, 1.2], text: '+ finish', fg: C.red, font: 'hand' }); k.sign({ at: [2.6, 1.02, -0.16], rot: 180, size: [9.6, 1.9], text: 'FINISH', fg: C.red, font: 'brush' }); k.sign({ at: [-5.2, 0.92, -0.16], rot: [0, 180, 3], size: [4.2, 1.2], text: '+ start', fg: C.red, font: 'hand' });
      for (const [u, l] of [[-4.8, 0.5], [-3.5, 0.95], [-2.95, 0.3], [-0.95, 1.25], [-0.35, 0.6]] as const) { k.box(0.13, l, 0.03, { mat: 'print', tint: C.red, at: [u, 0.42 - l, 0.15] }); k.ball(0.1, { mat: 'print', tint: C.red, at: [u, 0.42 - l, 0.16], seg: 6 }); } // it is still wet
    });
    for (const [q, r] of [[-98.4, 70], [-82.4, 118]] as const) { k.spectator([g, 9.66, q], r + turn, { pose: q < -90 ? 'wave' : 'sit' }); S.paintBucket(k, [g + 0.2, 9.66, q + 1.6], { scale: 0.3, color: C.red, spilled: false }); }
    // one of the buckets has already been down, and somebody walked through it
    for (const [q, s] of [[-104.6, 1], [-105.6, 0.6]] as const) k.cyl(1.3 * s, 0.04, { mat: 'print', tint: C.red, at: [g - 1.6 + s, 0, q], scale: [1.4, 1, 1], sides: 12 }); for (let i = 0; i < 7; i++) k.sign({ at: [g - 4 - i * 2, 0.03, -104.7 - (i % 2) * 0.8 + i * 0.1], rot: [-90, 90, 0], size: [1.1, 1.1], icon: 'paw', fg: C.red });
    // chequered flags, as is the custom
    const F = new Sticks(); for (const q of [-109, -75.4]) { F.add([x, GROUND, q], [x, 17, q], 0.16); k.ball(0.4, { mat: 'paint', tint: C.yellow, at: [x, 17.2, q], seg: 8 }); const o = q < -90 ? -1 : 1; k.cloth([x, 16.6, q], [x, 16.2, q + o * 6.4], [x, 12, q + o * 6.2], [x, 12.4, q], { mat: 'chequer', wave: 0.3, folds: 1.5, seg: 8 }); } F.done(k, 'white');
  });
}

/** The excavation has filled up. Management calls it a feature. */
export function lake(k: TrackKit): void {
  const R = new Sticks(), L = new Sticks(), fisher = (z: number, coat: number, tip: V3, end: V3, what: 'float' | 'boot' | 'fish'): void => {
    k.spectator([154, GROUND, z], -92, { coat, pose: 'sit' }); const a: V3 = [153.1, 0.8, z + 0.5], m: V3 = [(a[0] + tip[0]) / 2, (a[1] + tip[1]) / 2 + (what === 'float' ? 0.2 : 1.2), (a[2] + tip[2]) / 2]; R.line([a, m, tip], 0.09, 5); L.add(tip, end, 0.035, 3);
    if (what === 'float') { k.ball(0.36, { mat: 'paint', tint: C.red, at: end, seg: 8 }); k.ball(0.34, { mat: 'paint', tint: C.cream, at: [end[0], end[1] + 0.2, end[2]], seg: 8 }); k.torus(1.1, 0.05, { mat: 'print', tint: '#d9b6cc', at: [end[0], -5.45, end[2]], sides: 4, seg: 14 }); }
    if (what === 'boot') { k.box(0.8, 1.5, 0.9, { mat: 'gloss', tint: C.yellow, at: [end[0], end[1] - 1.5, end[2]], round: 0.25 }); k.box(0.8, 0.8, 1.7, { mat: 'gloss', tint: C.yellow, at: [end[0], end[1] - 2, end[2] + 0.4], round: 0.3 }); }
    if (what === 'fish') k.extrude([[-1.5, 0.7], [-0.7, 0.1], [0.3, 0.8], [1.5, 0], [0.3, -0.8], [-0.7, -0.1], [-1.5, -0.7]], 0.3, { mat: 'gloss', tint: C.teal, at: [end[0], end[1] - 1.4, end[2] - 0.15], rot: [0, 90, 78] });
  };
  k.deco(() => {
    fisher(-78.6, 3, [147.4, 4.4, -80.4], [147.2, -5.3, -80.4], 'float'); fisher(-74.4, 7, [146.6, 3.4, -75], [146.6, 1.7, -75], 'boot'); fisher(-69.6, 10, [147, 4.8, -68], [146.6, -5.3, -68], 'float'); R.done(k, 'plankEnd'); L.done(k, 'white');
    S.paintBucket(k, [155.6, GROUND, -76.4], { scale: 0.46, color: C.blue, spilled: false }); k.group({ at: [155.6, 1.5, -76.4], rot: [0, 40, 0] }, () => k.extrude([[-0.7, 0.9], [0, 0.1], [0.7, 0.9], [0.45, -0.8], [-0.45, -0.8]], 0.2, { mat: 'gloss', tint: C.teal }));
    board(k, [142.4, -5.6, -77], 74, 10.4, 5.6, 8.4, 'paint', () => { k.sign({ at: [0, 12.2, 0.3], size: [9.6, 2.8], text: 'LAKE INFERIOR', fg: C.cream, font: 'serif' }); k.sign({ at: [0, 9.8, 0.3], size: [7.4, 1.8], text: 'NO FISHING', fg: C.yellow, font: 'display' }); }, '#2f6f7c');
    // a rubber duck of the larger sort has moved in
    k.group({ at: [125, -5.6, -78], rot: 70, scale: 1.7 }, () => { k.ball(1.7, { mat: 'gloss', tint: C.yellow, at: [0, 0.8, 0], scale: [1, 0.72, 1.35], seg: 14 }); k.ball(1, { mat: 'gloss', tint: C.yellow, at: [0, 2.5, 1.1], seg: 12 }); k.cone(0.5, 1, { mat: 'gloss', tint: C.orange, at: [0, 2.4, 1.9], rot: [90, 0, 0], sides: 8 }); k.cone(0.7, 1.1, { mat: 'gloss', tint: C.yellow, at: [0, 1.4, -2], rot: [-60, 0, 0], sides: 8 }); for (const q of [-1, 1]) k.ball(0.16, { mat: 'paint', tint: C.ink, at: [q * 0.5, 2.8, 1.86], seg: 6 }); });
  });
}

/** A big screw, standing on its head. */
function screw(k: TrackKit, at: V3, rot: Rot, scale = 1): void {
  k.group({ at, rot, scale }, () => { const T: [number, number][] = []; for (let i = 0; i < 6; i++) T.push([1, 2.1 + i * 0.95], [1.5, 2.5 + i * 0.95], [1, 2.7 + i * 0.95]); k.lathe([[0.02, 0], [2.3, 0], [2.5, 0.35], [2.3, 0.7], [1, 1.9], ...T, [0.9, 8.2], [0.1, 10]], { mat: 'gloss', tint: C.steel, sides: 14 }); });
}

/** What the tower came in. It is, as everybody knows, the best part of it. */
export function flatpack(k: TrackKit): void {
  const W = 36, T = 17.4, D = 16, t = 0.6; const box = (w: number, h: number, d: number, at: V3, tint: Hex = C.kraft): void => { k.box(w, h, d, { mat: 'paint', tint, at }); };
  k.deco(() => {
    k.group({ at: [264, GROUND, -74], rot: -82 }, () => {
      box(W, T - 0.1, t, [0, 0, -D / 2], C.kraft2); for (const q of [-1, 1]) box(t, T - t, D, [q * W / 2, 0, 0]); box(W + t, t, D, [0, T - t, 0]); box(W - t, t, D, [0, 0, 0], C.kraft2);
      k.box(W + t + 0.1, 0.08, 3, { mat: 'print', tint: '#ead6b4', at: [0, T, 0] }); k.box(0.08, 3.4, 3, { mat: 'print', tint: '#ead6b4', at: [W / 2 + t / 2, T - 3.4, 0] });
      // flaps: the upper one carries the instructions
      k.group({ at: [0, T - 0.3, D / 2], rot: [-54, 0, 0] }, () => {
        k.box(W, 0.5, 10, { mat: 'paint', tint: C.kraft, at: [0, -0.25, 5] }); const ink = (w: number, l: number, x: number, z: number, rot = 0): void => { k.box(w, 0.05, l, { mat: 'print', tint: C.ink, at: [x, -0.32, z], rot }); };
        (['OPEN BOX', 'SIT IN BOX', 'DONE'] as const).forEach((what, i) => { const x = (i - 1) * 11.9; k.sign({ at: [x - 3.2, -0.34, 6.9], rot: [90, 0, 0], size: [2.6, 3.6], text: String(i + 1), fg: C.red, font: 'display' }); k.sign({ at: [x, -0.34, 2.4], rot: [90, 0, 0], size: [10.4, 2.5], text: what, fg: C.ink, font: 'display' }); if (i) ink(0.16, 8.4, x - 5.95, 5);
          const c = x + 1.8; if (i < 2) { for (const [w, l, u, v] of [[4, 0.26, 0, 4.9], [0.26, 2.1, -1.9, 5.9], [0.26, 2.1, 1.9, 5.9]] as const) ink(w, l, c + u, v); for (const q of [-1, 1]) ink(0.26, 1.6, c + q * 2.5, 7.4, q * 48); } if (i) k.sign({ at: [c, -0.34, i === 1 ? 7.1 : 6.9], rot: [90, 0, 0], size: [i === 1 ? 2.7 : 4, i === 1 ? 2.7 : 4], icon: i === 1 ? 'cat' : 'heart', fg: i === 1 ? C.ink : C.red }); });
      });
      k.group({ at: [0, t, D / 2], rot: [4, 0, 0] }, () => k.box(W, 0.5, 7.6, { mat: 'paint', tint: C.kraft, at: [0, -0.5, 3.8] })); for (const q of [-1, 1]) k.group({ at: [q * W / 2, 0, D / 2], rot: q * 40 }, () => k.box(0.5, T, 8.4, { mat: 'paint', tint: C.kraft, at: [0, 0, 4.2] }));
      // polystyrene makes an excellent grandstand
      for (const [y, z] of [[3.6, 4.6], [6.6, 0.4], [9.6, -3.8]] as const) { k.box(W - 2, y - t, 4.3, { mat: 'paint', tint: C.foam, at: [0, t, z], round: 0.4 }); for (const x of [-10, 1, 9]) k.box(2.4, 0.6, 4.4, { mat: 'paint', tint: '#cfc4ea', at: [x + z * 0.5, y - 0.58, z] }); }
      k.cyl(1.7, 14, { mat: 'sisal', at: [-14.4, 1.6, 1], rot: [0, 0, 7], sides: 14 }); k.cyl(1.7, 13.4, { mat: 'sisal', at: [-15.2, 1.4, -3.6], rot: [0, 0, 2], sides: 14 }); k.group({ at: [14.6, 6.6, -1], rot: [0, 0, -72] }, () => k.lathe([[0.02, 0], [5, 0], [5.5, 0.5], [5, 1.2], [0.02, 1.2]], { mat: 'plushRose', sides: 26 }));
      ([[-8.6, 3.6, 4.6, 'sit'], [-3.6, 3.6, 4.2, 'wave'], [1.6, 3.6, 4.7, 'loaf'], [6.6, 3.6, 4.4, 'sit'], [-7.4, 6.6, 0.4, 'loaf'], [-0.6, 6.6, 0.6, 'wave'], [5.6, 6.6, 0.4, 'sit'], [-4, 9.6, -3.8, 'sleep'], [3.6, 9.6, -3.7, 'wave']] as const).forEach(([x, y, z, pose], i) => k.spectator([x, y, z], -90 + ((i * 23) % 40) - 20, { pose, coat: (i * 5) % 12 }));
      // printed on: how it stands in the shop, and which way is up
      k.group({ at: [W / 2 + t / 2 + 0.03, 0, 0], rot: 90 }, () => { k.sign({ at: [0, 12.2, 0], size: [15, 4], text: 'PURR TOWER', fg: C.ink, font: 'display' }); k.sign({ at: [0, 7.9, 0], size: [13, 3.6], text: 'SOME ASSEMBLY\nREQUIRED', fg: C.ink, font: 'display' }); k.sign({ at: [-2.6, 3.2, 0], size: [8, 2.4], text: 'THIS WAY UP', fg: C.red, font: 'display' }); k.sign({ at: [4.6, 3.2, 0], size: [4.6, 3.6], icon: 'arrowR', fg: C.red }); });
      k.sign({ at: [-9, T + 0.12, 0], rot: [-90, 0, 0], size: [12, 12], icon: 'cat', fg: C.ink }); k.sign({ at: [7, T + 0.12, 3.6], rot: [-90, 0, 0], size: [18, 5], text: 'PURR TOWER', fg: C.ink, font: 'display' }); k.sign({ at: [7, T + 0.12, -4.4], rot: [-90, 0, 0], size: [16, 3.6], text: '1 CAT INCLUDED', fg: C.red, font: 'display' });
    });
    // spare parts: never a good sign
    screw(k, [257.4, GROUND, -33.6], 0); screw(k, [263, GROUND, -29], 40, 0.9); k.group({ at: [252.4, GROUND + 2.2, -25], rot: 20 }, () => screw(k, [0, 0, 0], [78, 0, 0], 0.95));
    board(k, [264, GROUND, -44], -62, 13, 6, 5.4, 'paint', () => { k.sign({ at: [0, 9.8, 0.3], size: [12, 2.7], text: 'LEFT OVER: 3', fg: C.red, font: 'display' }); k.sign({ at: [0, 7.1, 0.3], size: [11, 2], text: 'probably fine', fg: C.ink, font: 'hand' }); }, C.cream);
    // the hexagon key that comes with everything, put to use as a lamp post
    k.tube([[262, GROUND - 1, -103], [262, 20, -103], [261.4, 22, -102.6], [259.6, 23, -101.4], [252, 24.4, -96.6]], 0.95, { mat: 'gloss', tint: C.steel, sides: 6, step: 2 }); k.cyl(0.06, 3, { mat: 'cable', at: [253.4, 20.8, -97.4], sides: 4 }); k.cyl(0.5, 0.9, { mat: 'dark', at: [253.4, 20, -97.4], sides: 8 }); k.ball(1, { mat: 'lampglow', at: [253.4, 19.4, -97.4], seg: 10 });
  });
  k.light([252, 18.4, -97], '#ffcf8a', { intensity: 1.1, radius: 24 });
}

/** One print of whoever comes to look at the site at night. */
export function giantPrint(k: TrackKit, x: number, z: number, rot: number, s = 1, y = GROUND): void {
  k.prop('giantPrint', () => k.deco(() => { for (const [u, v, a, b] of [[0, -2.4, 4.8, 3.7], [-1.9, 3.7, 1.75, 2.3], [1.9, 3.7, 1.75, 2.3], [-5.2, 1, 1.7, 2.2], [5.2, 1, 1.7, 2.2]] as const) { k.cyl(1, 0.05, { mat: 'print', tint: C.mud, at: [u, 0.01, v], scale: [a, 1, b], sides: 14 }); k.torus(1.06, 0.13, { mat: 'mud', at: [u, 0, v], scale: [a, 3.4, b], seg: 14, sides: 3 }); } }), { shadow: false }); k.place('giantPrint', { at: [x, y, z], rot, scale: [s, 1, s] });
}

/** Parts of the storeys that are still to come, laid out beside the way home, and a set of prints that nobody has signed for. */
export function stores(k: TrackKit): void {
  const disc = (at: V3, r: number, mat: string): void => { k.lathe([[0.02, 0], [r - 1, 0], [r - 0.2, 0.3], [r, 0.9], [r - 0.2, 1.5], [r - 1, 1.8], [0.02, 1.8]], { mat, at, sides: 30 }); k.torus(r - 0.05, 0.22, { mat: 'plushCream', at: [at[0], at[1] + 0.9, at[2]], seg: 30, sides: 5 }); };
  const roll = (x: number, y: number, z: number, rot: number, mat: string): void => { k.group({ at: [x, y, z], rot }, () => { k.cyl(2.1, 17, { mat, at: [0, 2.1, -8.5], rot: [90, 0, 0], sides: 16 }); for (const r of [0.5, 1.1, 1.65]) k.torus(r, 0.1, { mat: 'paint', tint: C.ink, at: [0, 2.1, -8.52], rot: [90, 0, 0], seg: 14, sides: 4 }); k.box(4.4, 0.12, 1.2, { mat: 'paint', tint: C.yellow, at: [0, 4.12, 0] }); }); };
  k.deco(() => {
    (['plushTeal', 'plushRose', 'plushPlum', 'plushCream', 'plushTeal'] as const).forEach((mat, i) => disc([126 + [0, 0.7, -0.5, 0.4, -0.2][i], GROUND + i * 1.85, 12 + [0, -0.6, 0.5, 0.2, -0.7][i]], 9.6, mat)); hat(k, [127.4, GROUND + 9.2, 6.4], 30);
    board(k, [140.4, GROUND, 1.4], 218, 10.4, 6.4, 3, 'paint', () => { k.sign({ at: [0, 7.8, 0.3], size: [9.4, 2.4], text: 'STOREYS', fg: C.cream, font: 'display' }); k.sign({ at: [0, 5, 0.3], size: [9.4, 2.6], text: '41 TO 45', fg: C.yellow, font: 'display' }); }, C.plum);
    roll(153, GROUND, 14, 208, 'plushRose'); roll(157.4, GROUND, 12, 208, 'plushTeal'); roll(161.6, GROUND, 9.8, 208, 'plushPlum'); roll(155.2, GROUND + 3.7, 13, 208, 'plushCream'); roll(159.4, GROUND + 3.7, 10.9, 208, 'plushRose');
    for (const [x, z, r, s, c] of [[118, 27, 20, 1, C.rose], [132, 33, -35, 0.86, C.yellow], [146, 37, 70, 1, C.teal]] as const) S.cableDrum(k, [x, GROUND, z], { rot: r, scale: s, rolling: true, color: c, solid: false });
    // the trail comes in from the hills, has a good look at the crane, and goes round the back
    for (const [x, z, r] of [[270, 78, 250], [258, 58, 246], [237, 60, 262], [222, 40, 250], [170, 48, 262], [158, 64, 268], [134, 52, 262], [120, 66, 255], [262, 30, 205], [244, 22, 236]] as const) giantPrint(k, x, z, r, 1.15);
    k.group({ at: [258, GROUND + 0.05, 56] }, () => { k.cyl(2.4, 0.1, { mat: 'orange', sides: 14 }); k.cyl(1.5, 0.14, { mat: 'white', sides: 12 }); k.cyl(0.8, 0.2, { mat: 'orange', sides: 10 }); }); // this used to be a cone
  });
}
