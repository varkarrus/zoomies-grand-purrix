// PURRMAFROST: the wood that is all lollies, the lake with a crossing for penguins, the iceberg one goes round, and the short cut nobody should tell people about.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { at, pad } from './ice_land.ts';
import { C, flat, lamp, shine } from './ice_look.ts';
import { crowd, penguin, slider } from './ice_penguins.ts';
import * as P from './ice_plan.ts';

const { Y, Z, LAKE, TURN } = P, UP = new Vector3(0, 1, 0), EAST = new Vector3(1, 0, 0), RAD = Math.PI / 180;

export function shore(k: TrackKit): void { trees(k); wood(k); lake(k); iceberg(k); bend(k); walrus(k); plates(k); offing(k); }

/** What drifts by out at sea. Look at it long enough and it is a cat; most things are. */
export function offing(k: TrackKit): void {
  k.prop('floe cat', () => { k.cyl(15, 5, { mat: 'iceWall', at: [0, -3, 0], r2: 13, sides: 9, flat: true, id: 0.8 }); k.ball(10, { mat: 'drift', at: [1, 2, 0], scale: [1.15, 0.85, 0.85], seg: 14, id: 0.6 }); k.ball(5.6, { mat: 'drift', at: [-10, 7.4, 1], seg: 12, id: 0.6 }); for (const q of [-1, 1]) k.cone(2, 4.4, { mat: 'drift', at: [-10, 11.4, 1 + q * 3], rot: [q * 14, 0, 0], sides: 6, id: 0.6 }); k.tube([[11, 3, 0], [16, 2.6, 5], [13, 2.4, 10], [5, 2.2, 11.4]], (u) => 2.2 - 0.9 * u, { mat: 'drift', sides: 7, step: 3, id: 0.6 }); }, { shadow: false });
  k.prop('floe peak', () => { for (const [x, z, r, h, r2, a] of [[0, 0, 13, 9, 11, 0], [2, 1, 9, 21, 3, 30], [-7, -2, 6, 15, 1.6, 10]]) k.cyl(r, h, { mat: 'iceWall', at: [x, -3, z], r2, rot: a, sides: 7, flat: true, id: 0.8 }); k.cyl(3.6, 3.4, { mat: 'drift', at: [2, 17, 1], r2: 1.6, rot: 30, sides: 7, flat: true, id: 0.6 }); }, { shadow: false });
  for (const [what, x, z, yaw, s] of [['cat', 22, 262, 200, 2.1], ['peak', 96, 300, 40, 2], ['peak', 250, 268, 10, 1.5], ['cat', 390, -262, 150, 2.2], ['peak', 292, -300, 70, 2.3], ['cat', 520, 40, 60, 2.4], ['peak', 505, -110, 20, 2.1], ['peak', 120, -290, 0, 1.6], ['peak', -120, 290, 80, 1.7]] as [string, number, number, number, number][]) k.place(`floe ${what}`, { at: [x, -5, z], rot: yaw, scale: s, solid: false });
}

// ----------------------------------------------------------------------------------------------------- the wood

const FISH: [number, number][] = [[-1.4, 0], [1.4, 0], [0.7, 1.7], [2.5, 4.4], [2.75, 6.8], [1.9, 9.2], [0, 10.6], [-1.9, 9.2], [-2.75, 6.8], [-2.5, 4.4], [-0.7, 1.7]];
/** What grows here: fish on sticks, paws on sticks, and firs that are cones upside down. All 12 to 15 units high. */
export function trees(k: TrackKit): void {
  const stick = (): void => { k.box(1.15, 5.4, 0.42, flat(C.stick, [0, -1.4, 0])); };
  k.prop('fish tree', () => { stick(); k.group({ at: [0, 3.4, 0] }, () => { k.extrude(FISH, 1.3, { mat: 'sorbet', id: 0.4 }); for (const q of [-1, 1]) { k.ball(0.62, flat(C.white, [0.9, 8.1, q * 0.62], { scale: [1, 1, 0.4], seg: 8 })); k.ball(0.3, flat(C.ink, [0.9, 8.2, q * 0.82], { scale: [1, 1, 0.4], seg: 6 })); for (let i = 0; i < 3; i++) k.torus(0.72, 0.1, { mat: 'sorbet', tint: 0.72, at: [-0.9 + i * 0.9, 4.2 + (i % 2) * 1.1, q * 0.66], rot: [90, 0, 0], seg: 8, sides: 3 }); } }); });
  // this one has been dipped, and somebody has tried it
  k.prop('dipped tree', () => { stick(); k.group({ at: [0, 3.4, 0] }, () => { k.extrude([...FISH.slice(0, 4), [2.2, 8.2], [1.1, 7.5], [0.9, 8.5], [-0.2, 8.4], [-0.5, 9.3], [-1.8, 9.2], ...FISH.slice(8)], 1.2, { mat: 'sorbet', id: 0.4 }); k.extrude([[-2.62, 5.4], [-1.6, 4.7], [-0.6, 5.5], [0.4, 4.8], [1.5, 5.6], [2.6, 5], [2.8, 6.8], [2.28, 8.24], [1.1, 7.56], [0.9, 8.56], [-0.2, 8.46], [-0.5, 9.36], [-1.84, 9.26], [-2.8, 6.8]], 1.5, { mat: 'choc', id: 0.44 }); }); });
  k.prop('paw tree', () => { stick(); k.group({ at: [0, 3.6, 0] }, () => { k.cyl(2.6, 1.3, { mat: 'sorbet', at: [0, 2.6, -0.65], rot: [90, 0, 0], sides: 18, id: 0.4 }); for (const [x, y] of [[-2.5, 5.4], [-0.95, 6.7], [0.95, 6.7], [2.5, 5.4]]) k.cyl(1.05, 1.3, { mat: 'sorbet', at: [x, y, -0.65], rot: [90, 0, 0], sides: 12, id: 0.42 }); }); });
  k.prop('fir', () => { k.cyl(4, 11.5, { mat: 'wafer', at: [0, 1.7, 0], r2: 0.25, sides: 14 }); k.torus(4, 0.42, { mat: 'wafer', at: [0, 1.7, 0], seg: 14, sides: 4 }); k.cyl(0.8, 3, { ...flat(C.stick, [0, -1, 0]), sides: 8 }); for (const [y, r, n] of [[11, 0.9, 5], [7.6, 2.2, 7], [4.2, 3.4, 9]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + y; k.ball(r * 0.52, { mat: 'drift', at: [Math.cos(a) * r * 0.72, y, Math.sin(a) * r * 0.72], scale: [1, 0.55 + 0.25 * (i % 2), 1], seg: 5, id: 0.6 }); } k.ball(0.75, { mat: 'drift', at: [0, 13, 0], seg: 8, id: 0.6 }); });
  k.prop('cane', () => { k.tube([[0, -1, 0], [0, 3.6, 0], [0.35, 4.7, 0], [1.2, 5, 0], [1.8, 4.3, 0]], 0.36, { mat: 'candy', sides: 7, step: 0.7 }); });
}
const FLAVOURS: Hex[] = [C.rasp, C.mango, C.mint, C.lemon, '#7fc4ff', '#c79bff'];

/** `run` = the melted ice cream nobody grows in, `keep` = where else somebody stands in the way. */
export function wood(k: TrackKit, back = false, run = P.MELT, keep: (x: number, z: number) => boolean = () => true): void {
  const soaked = P.beside(run), r = k.rng, taken: [number, number][] = [], free = (x: number, z: number, gap: number): boolean => taken.every(([a, b]) => Math.hypot(a - x, b - z) > gap); let n = 0;
  for (let i = 0; i < 9000 && n < 118; i++) {
    const near = i < 5200, x = near ? r.range(108, 248) : r.range(-70, 372), z = near ? r.range(-68, 26) : r.range(-92, 100), d = P.clear(x, z); if (d < 2.6 || d > (near ? 40 : 46) || Math.hypot(x - P.POOL.x, z - P.POOL.z) < P.POOL.r + 9) continue;
    if (z > -58 && z < -26 && x > 150) continue; // cats come in to land here
    if (P.inSub(x, P.snow(x, z), z)[0] < P.SUB.hull + 6 || Math.hypot(x - TURN.x, z - TURN.z) < 32 || (x > 246 && z > 22 && z < 62) || !free(x, z, d < 9 ? 5.6 : 8.5)) continue;
    taken.push([x, z]); n++; const wet = soaked(x, z) < 3.5, kind = r.pick(['fish tree', 'fish tree', 'dipped tree', 'paw tree', 'fir', 'fir', 'fir']), y = P.snow(x, z), o: Parameters<TrackKit['place']>[1] = { at: [x, y - 0.2, z], rot: [r.range(-5, 5), r.range(0, 360), r.range(-5, 5)], scale: r.range(0.75, 1.25) * (d > 20 ? 1.25 : 1), tint: kind === 'fir' ? undefined : r.pick(FLAVOURS), solid: d < 6 }; if (!wet && keep(x, z)) k.place(kind, o); // none in the melt, and all the others where they always were
  }
  const p = at(186, 9.6); k.sign({ at: [p[0], p[1] + 5, p[2] - 0.3], rot: [0, back ? 60 : -146, 0], size: [10.5, 5.2], text: 'PLEASE DO NOT\nLICK THE TREES', fg: C.ink, bg: C.cream, border: C.green, font: 'hand' }); k.box(0.6, 7.4, 0.6, flat(C.stick, [p[0] + 0.3, p[1] - 1.2, p[2]]));
  // too late for one of them
  const q = at(203, -4.4); k.place('fish tree', { at: [q[0], q[1] - 0.6, q[2]], rot: [0, 62, 0], scale: 1.1, tint: '#7fc4ff' }); k.star('stuck', { size: 1, chonk: 1.1, legs: 1, head: 1.05, ears: 1, earFold: 0, snout: 0.9, tail: 1, tailFluff: 0.8, fluff: 0.6, coat: { pattern: 'tabby', base: '#f0a04a', second: '#c8702a', belly: '#fff0d8' }, eyes: { left: '#4fae5e' }, nose: '#ff8f9f', accessory: 'scarf', accessoryColor: '#28b0b8', accessoryColor2: '#fff3da' }, { at: [q[0] - 1.1, q[1] - 0.1, q[2] - 1.5], rot: 34, act: 'eat', mood: 'panic', scale: 1.5 });
  k.sign({ at: [q[0] + 5.4, q[1] + 3.6, q[2] + 1.4], rot: back ? 60 : -120, size: [6.4, 3], text: 'DAYS SINCE\nLAST LICK: 0', fg: C.white, bg: C.red }); k.box(0.4, 4.4, 0.4, flat(C.stick, [q[0] + 5.6, q[1] - 0.6, q[2] + 1.5])); if (!back) pad(k, P.WOOD, 46, { w: 6, l: 6 });
}

// ----------------------------------------------------------------------------------------------------- the lake

/** The places of the floes: x, z, radius. They lie so close along the middle that a cat at speed only feels the bumps. */
const FLOES: [number, number, number][] = [[243, -34, 7.4], [257, -32, 7.2], [271, -35.4, 7.4], [284.6, -33, 7.2], [247, -47.6, 6.4], [262, -46.4, 6.8], [277, -49, 6], [246, -20.6, 6.2], [264, -18.6, 6.4], [279.6, -20, 6.6]];
/** On the last lap the ice is not what it was. Gone under by the time the leader has run a third of the way to it. */
const gone = (t: number): number => (t < 0 ? 0 : Math.min(1, t / 2.5));

export function lake(k: TrackKit, back = false): void {
  const cx = (LAKE.x0 + LAKE.x1) / 2, w = LAKE.x1 - LAKE.x0, d = LAKE.half * 2; k.box(w, 0.6, d, { mat: 'sea', surf: 'puddle', at: [cx, Y.lake - 1.7, LAKE.z] });
  k.mover('ice sheet', { motion: (_t, p, q, c) => { p.set(cx, Y.lake - 0.4 - 6 * gone(c.finalT), LAKE.z); q.identity(); }, build: () => { k.box(w, 0.4, d, { mat: 'ice' }); k.deco(() => { for (let i = -4; i <= 4; i++) k.box(7.6, 0.03, 1.9, { mat: 'flat', tint: C.white, at: [0, 0.4, i * 3.9], surf: 'ghost' }); }); } });
  FLOES.forEach(([x, z, r], i) => k.mover(`floe${i}`, { motion: (t, p, q, c) => { const u = gone(c.finalT), b = u * u; p.set(x, Y.lake - 1.18 - (1 - u) * 0.25 + 0.16 * b * Math.sin(t * 1.3 + i * 1.7), z); q.setFromAxisAngle(EAST, 0.022 * b * Math.sin(t * 1.1 + i * 2.3)).multiply(TURNED.setFromAxisAngle(UP, i * 0.7)); }, build: () => { k.cyl(r + 1, 1.1, { mat: 'ice', at: [0, 0, 0], r2: r, sides: 9 }); } }));
  // the second lap is a warning
  k.mover('lake cracks', { solid: false, motion: (_t, p, q, c) => { p.set(cx, c.leaderLap >= 2 && c.finalT < 0 ? Y.lake + 0.02 : -400, LAKE.z); q.identity(); }, build: () => { for (const [x, z, n, r, o] of [[-15, 4, 7, 13, 0.3], [8, -7, 8, 15, 0], [17, 10, 6, 10, 0.8]]) for (let i = 0; i < n; i++) { const a = o + (i / n) * Math.PI * 2, l = r * (0.65 + 0.35 * Math.sin(i * 2.4)), e = (u: number, d: number): V3 => [Math.max(-27.4, Math.min(27.4, x + Math.cos(a + d) * l * u)), 0, Math.max(-20.4, Math.min(20.4, z + Math.sin(a + d) * l * u))]; k.tube([e(0.06, 0), e(0.34, 0.22), e(0.62, -0.12), e(1, 0.1)], (u) => 0.2 - 0.15 * u, { ...flat('#1c6fb0'), sides: 4, straight: true, step: 2 }); k.tube([e(0.34, 0.22), e(0.55, 0.42), e(0.72, 0.36)], 0.08, { ...flat('#1c6fb0'), sides: 4, straight: true, step: 2 }); } } });
  crossing(k, back);
}
const TURNED = new Quaternion();

/** Penguins have right of way. They cross on their bellies, two one way and one the other, with a gap in between that is just long enough. */
function crossing(k: TrackKit, back: boolean): void {
  const T = back ? 6.6 : 5.2, go = back ? 0.49 : 0.62 /* how much of that they are on the ice */, z0 = LAKE.z - 27, z1 = LAKE.z + 25, dress = [{}, { hat: C.red }, { scarf: C.rasp }]; for (const [i, x, dir, off] of [[0, 260.6, 1, 0], [1, 267.4, -1, 0.42], [2, 264, 1, 0.12]]) {
    const pos = (t: number): number => ((t / T + off) % 1 + 1) % 1; k.mover(`belly${i}`, { solid: false, hazard: { kind: 'spin', radius: 1.35, offset: [0, 0.8, 0], when: (t) => pos(t) < go }, avoid: 2, motion: (t, p, q) => { const u = Math.min(1, pos(t) / go), s = dir > 0 ? u : 1 - u; p.set(x + 0.5 * Math.sin(s * 9), Y.lake + 0.06 + (u < 1 ? 0.12 * Math.abs(Math.sin(s * 20)) : 0) + bank(s), z0 + (z1 - z0) * s); q.setFromAxisAngle(UP, (dir > 0 ? 0 : Math.PI) + 0.25 * Math.sin(s * 14)); }, build: () => slider(k, dress[i]) });
  }
  // the lady with the lolly
  const p: V3 = [271.4, Y.lake, LAKE.z + 17.6]; k.prop('warden', () => { penguin(k, { hat: '#ffd23f', scarf: '#ffd23f' }); k.box(0.26, 6.4, 0.26, flat(C.stick, [1.35, 0.2, 0.6])); k.cyl(1.5, 0.4, { mat: 'sorbet', tint: C.red, at: [1.35, 7.4, 0.4], rot: [90, 0, 0], sides: 20 }); }); k.place('warden', { at: p, rot: -112, scale: 1.5, solid: false }); k.sign({ at: [269.95, Y.lake + 11.1, LAKE.z + 19.05], rot: -112, size: [3.6, 1.7], text: 'STOP', fg: C.white });
  k.group({ at: [255.6, Y.lake - 1, LAKE.z + 19.4], rot: -110 }, () => { k.cyl(0.32, 7, { ...flat('#3a3f5a'), sides: 8 }); k.box(1.9, 5.2, 1.5, { ...flat('#3a3f5a', [0, 6.6, 0]), round: 0.3 }); k.deco(() => { ['#9fe6ff', '#5fb0ff', '#3f6fff'].forEach((c, i) => k.ball(0.62, lamp(c as Hex, [0, 10.8 - i * 1.55, 0.72], { scale: [1, 1, 0.4], seg: 12 }))); }); k.sign({ at: [2.9, 8.6, 0.4], size: [3.6, 2.4], text: 'COLD\nCOLDER\nCOLDEST', fg: C.white, bg: C.navy }); });
  for (const [x, z, y] of [[250, 21.4, 178], [253, 22.4, 185], [274.6, 21.8, 190], [277.4, 20.6, 200], [281, 21.6, 196], [252, -20.6, 0], [257, -22.6, 4], [273, -21.8, -4], [270, -23, 0]]) crowd(k, at(x, LAKE.z + z), y);
  if (back) return;
  const s = back ? at(233.6, -47.2) : at(241, -59.4); k.sign({ at: [s[0], s[1] + 5.2, s[2]], rot: -76, size: [7, 5], text: 'THIN ICE\n(SINCE THURSDAY)', fg: C.ink, bg: C.lemon, border: C.ink }); k.box(0.5, 6, 0.5, flat(C.stick, [s[0] + 0.3, s[1] - 1, s[2]]));
}
/** They start on the snow at the side and end on it. */
const bank = (s: number): number => 1.3 * Math.max(0, 1 - s / 0.09) + 1.3 * Math.max(0, (s - 0.91) / 0.09);

// ----------------------------------------------------------------------------------------------- round the iceberg

/** Rooms with a view, all taken. It also keeps everybody on the road. */
export function iceberg(k: TrackKit): void {
  const [x, z] = [TURN.x + 1, TURN.z - 1], y = 1; k.group({ at: [x, y, z] }, () => {
    for (const [dx, dz, r, h, r2, a] of [[0, 0, 23, 17, 20, 10], [2, -2, 17.4, 17, 13, 34], [-3, 1, 12, 15, 7.6, 5], [4, 3, 6.4, 13, 2.6, 20], [-15, 9, 7, 12, 3.4, 40], [14, -12, 7.4, 15, 3.8, 12]] as number[][]) k.cyl(r, h, { mat: 'iceWall', at: [dx, dx === 0 && r > 20 ? 0 : r > 15 ? 14 : r > 11 ? 28 : r > 6.2 && r < 6.6 ? 38 : 0, dz], r2, rot: a, sides: 7, flat: true, id: 0.8 }); // stacked like the floors of a hotel
    k.deco(() => {
      const room = (deg: number, r: number, up: number, on: boolean): void => k.group({ at: [Math.sin(deg * RAD) * r, up, -Math.cos(deg * RAD) * r], rot: 180 - deg }, () => { k.box(3, 3.4, 0.8, flat('#e9f7ff', [0, 0, -0.2], { round: 0.2 })); k.box(2.2, 2.6, 0.3, on ? lamp('#ffcf72', [0, 0.4, 0.3]) : flat('#234a86', [0, 0.4, 0.3])); k.box(3.8, 0.4, 1.8, flat('#e9f7ff', [0, -0.5, 0.7], { round: 0.15 })); });
      const sit: [number, number, number][] = []; for (let f = 0; f < 3; f++) for (let i = 0; i < 9; i++) { const deg = -34 + i * 26 + f * 9, r = [20.4, 14.6, 9.4][f] + 0.4; const up = [8.4, 21, 34][f]; if (f === 2 && i % 2) continue; room(deg, r, up, (i * 5 + f * 3) % 4 !== 1); if ((i + f) % 4 === 0) sit.push([deg, r + 1, up - 0.1]); }
      sit.forEach(([deg, r, up]) => crowd(k, [Math.sin(deg * RAD) * r, up, -Math.cos(deg * RAD) * r], 180 - deg, 0.62));
      // the front door, on the lake side, with a carpet nobody has ever used
      k.group({ at: [-9.6, 4.2, -20.6], rot: 202 }, () => { k.box(6.4, 8.2, 1.6, flat('#e9f7ff', [0, 0, 0], { round: 0.3 })); k.box(4.4, 6.6, 0.4, flat('#234a86', [0, 0, 0.75])); k.box(4, 0.2, 7, { mat: 'carpet', at: [0, 0.1, 3.6] }); for (const q of [-1, 1]) k.ball(0.8, lamp('#ffcf72', [q * 2.9, 7, 1.2], { seg: 10 })); });
      k.cyl(0.2, 9, { ...flat(C.stick, [4, 50, 3]), sides: 6 }); k.cloth([4, 58.6, 3], [4, 58.6, 10], [4, 54.6, 10], [4, 54.6, 3], { mat: 'cloth', tint: C.rasp, wave: 0.6, folds: 1.4, seg: 7 });
    });
  });
  k.sign({ at: [x - 9.5, 18.8, z - 21.2], rot: 202, size: [15, 4.4], text: 'ICE HOTEL', fg: '#ffffff', bg: C.navy, border: C.ice, font: 'serif', glow: 0.5 }); k.sign({ at: [x - 9.3, 15.2, z - 21.5], rot: 202, size: [7.4, 1.7], text: 'NO VACANCIES', fg: '#ffb0c0', bg: C.navy, font: 'serif', glow: 0.5 });
}

/** Candy canes along the outside of the bend, boards where it turns, and the way down to the slide. On the Backside the boards let everybody through: whoever falls off the wave comes down between them. */
export function bend(k: TrackKit, back = false): void {
  const path = k.curve(P.BEND); for (let s = back ? 50 : 24; s < (back ? 88 : path.length - 6); s += 6.4) { const f = path.at(s), x = -(f.w + 2.6); k.place('cane', { at: [f.pos.x + f.right.x * x, f.pos.y + f.right.y * x - 0.3, f.pos.z + f.right.z * x], rot: Math.atan2(-f.right.z, f.right.x) / RAD, scale: 1.15, solid: false }); }
  for (const s of back ? [80, 64] : [38, 60, 82]) { const f = path.at(s), x = -(f.w + (back ? 2.8 : 4.6)), p: V3 = [f.pos.x + f.right.x * x, f.pos.y + f.right.y * x, f.pos.z + f.right.z * x]; const a = (back ? Math.atan2(f.tan.x, f.tan.z) / RAD - 24 : Math.atan2(-f.tan.x, -f.tan.z) / RAD + 24) * RAD; k.group({ at: [p[0], p[1] - 0.6, p[2]], rot: a / RAD }, () => { for (const q of back ? [-1.6, 1.6] : [-2.6, 2.6]) k.box(0.4, 4.2, 0.4, flat(C.stick, [q, 0, -0.2], { solid: !back })); k.box(back ? 5 : 8.2, 3, 0.3, flat(C.rasp, [0, 3, 0], { round: 0.1, solid: !back })); }); k.sign({ at: [p[0] + Math.sin(a) * 0.2, p[1] + 3.9, p[2] + Math.cos(a) * 0.2], rot: back ? [0, a / RAD, 180] : a / RAD, size: [back ? 4.6 : 7.6, 2.5], icon: 'chevrons', fg: C.white }); }
  if (back) return;
  const p = at(299, -52.4); k.group({ at: [p[0], p[1] - 1, p[2]], rot: -64 }, () => { for (const q of [-3.4, 3.4]) k.box(0.5, 8, 0.5, flat(C.stick, [q, 0, -0.3])); k.box(9.4, 4.2, 0.4, flat(C.navy, [0, 4, 0], { round: 0.12 })); }); const a = -64 * RAD; k.sign({ at: [p[0] + Math.sin(a) * 0.24, p[1] + 5.1, p[2] + Math.cos(a) * 0.24], rot: -64, size: [8.8, 3.8], text: 'PENGUINS\nONLY', icon: 'arrowR', fg: C.white, border: C.white }); crowd(k, at(303.6, -52), -80);
}

/** Where the submarine came up through the ice: broken plates on both sides of the nose. They keep everybody who was blown off the road from ending up behind it. */
export function plates(k: TrackKit): void {
  k.box(27, 4, 33, { mat: 'iceWall', at: [279.5, Y.nose - 4.5, Z], surf: 'road' });
  for (const q of [-1, 1]) for (const [i, [z, top, x, w, turn]] of ([[14.6, 29.5, 267.8, 6.6, 4], [20.4, 31, 268.4, 6.8, -9], [26.4, 29.4, 269.6, 6.6, 5], [31.8, 32, 267.4, 7.2, -6], [37.6, 28.4, 266.6, 7.4, 8]] as number[][]).slice(0, q < 0 ? 2 : 5) /* the iceberg does the rest */.entries()) k.box(w, top - 6, 2.4 + (i % 2) * 0.8, { mat: 'iceWall', at: [x + 4.5, 6, Z + q * z], rot: [13 + i * 2, -90 + q * turn, q * (i % 2 ? 5 : -7)] });
  for (const [z, push] of [[72, -34], [8, 34]]) k.zone('wind', [296, 36, z], [56, 22, 44], { dir: [0, 0, push] }); // a draught towards the mouth: she is breathing in
}

/** He weighs what the submarine weighs, and he dreams of trampolines. */
export function walrus(k: TrackKit, where: V3 = P.WALRUS, o: { turn?: number; sign?: boolean } = {}): void {
  const [x, y, z] = where, c = '#b8694a', d = '#8a4a38'; k.ball(7, { mat: 'flat', tint: '#d08a68', at: [x, y - 0.1, z], squash: 0.2, part: 0.5, seg: 28, surf: { type: 'bounce', power: 45 } });
  k.group({ at: [x, y - 2.2, z], rot: o.turn ?? 0, scale: 1.32 }, () => k.deco(() => {
    k.ball(6, flat(c, [0, 0, 0.4], { scale: [1.02, 0.42, 1.22], seg: 22, id: 0.3 })); k.ball(3.6, flat(c, [0, 1, 7.6], { scale: [1.1, 0.95, 1], seg: 18, id: 0.3 })); for (const q of [-1, 1]) { k.ball(1.5, flat('#e6b08c', [q * 1.1, 2.4, 10.4], { scale: [1.1, 0.95, 0.9], seg: 14, id: 0.32 })); k.cone(0.46, 3.3, { ...shine(C.bone, [q * 1.05, 3, 10.9], { rot: [-24, 0, q * -6] }), sides: 8 }); k.box(1.1, 0.16, 0.3, flat(C.ink, [q * 1.4, 3.6, 7.9], { rot: [-40, 0, q * 14] })); k.ball(1.7, flat(d, [q * 6.4, 0.6, 3.4], { scale: [1.7, 0.4, 0.8], rot: [0, q * 30, q * -14], seg: 12 })); k.ball(1.6, flat(d, [q * 1.7, 0.2, -8.2], { scale: [0.8, 0.35, 1.6], rot: [0, q * -24, 0], seg: 12 })); for (let i = 0; i < 3; i++) k.tube([[q * 1.6, 2.5, 11.4], [q * (3.2 + i * 0.3), 2.6 + i * 0.6, 12.2]], 0.07, { ...flat(C.ink), sides: 4 }); }
    k.ball(0.8, flat(C.ink, [0, 3.2, 11.3], { scale: [1.2, 0.8, 0.7], seg: 10 })); k.ball(3.7, flat('#5f8fe0', [0, 1.1, 6.5], { part: 0.5, rot: [-64, 0, 0], squash: 1.1, seg: 16 })); k.tube([[0, 1.6, 3.6], [1.4, 0.8, 1.8], [3.6, 1.2, 1]], (u) => 1.2 * (1 - u) + 0.3, { ...flat('#5f8fe0'), sides: 8 }); k.ball(0.8, flat(C.white, [3.9, 1.3, 0.8], { seg: 9 })); // a nightcap
  }));
  if (o.sign === false) return;
  const p = at(334.6, 53); k.sign({ at: [p[0], p[1] + 4, p[2]], rot: 118, size: [7, 3.6], text: 'DO NOT WAKE\nGERALD', fg: C.ink, bg: C.cream, border: C.rust, font: 'hand' }); k.box(0.5, 5, 0.5, flat(C.stick, [p[0] - 0.3, p[1] - 1, p[2]]));
}
