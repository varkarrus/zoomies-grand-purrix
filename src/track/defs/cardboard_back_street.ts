// Reduce, Reuse, Reverse, the last lap: houses fold flat behind whoever is in the lead. As everything on this set they do it in single pictures: a house, a house that leans, a house that has given up, a road.
// Main Street's fall outwards, away from everybody; the four on the paint fall one onto the place of the next, and then there is a way across that was not there before.
import type { MotionContext, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { house, type House } from './cardboard_city.ts';
import { BLUE, GREEN, INK, ORANGE, PINK, PURPLE, RAD, RED, strut, TEAL, YELLOW } from './cardboard_set.ts';
import { onRaft, RAFT, RAFT_YAW, SETTLED } from './cardboard_back_plan.ts';

const AWAY = -900, FRAME = 1 / 8;
type Cue = (t: number, c: MotionContext) => number;

/** The three pictures between a house and a road: a box that is pushed over sideways, seen from its end. Falls towards local +x; its near lower edge lies at x 0. */
function leaning(k: TrackKit, w: number, h: number, d: number, a: number, tint: string): void {
  const dx = Math.sin(a) * h, dy = Math.max(0.5, Math.cos(a) * h), z = w / 2, P = (x: number, up: number, s: number): V3 => [x + up * dx, up * dy, s * z];
  k.deco(() => { const o = { mat: 'cardPlain', tint }; k.quad(P(0, 0, -1), P(0, 0, 1), P(0, 1, 1), P(0, 1, -1), o); k.quad(P(d, 0, 1), P(d, 0, -1), P(d, 1, -1), P(d, 1, 1), o); k.quad(P(0, 1, 1), P(d, 1, 1), P(d, 1, -1), P(0, 1, -1), { mat: 'card' }); k.quad(P(0, 0, 1), P(d, 0, 1), P(d, 1, 1), P(0, 1, 1), o); k.quad(P(d, 0, -1), P(0, 0, -1), P(0, 1, -1), P(d, 1, -1), o); });
}

/** One house that folds. `at`, `rot` as for `house`, which looks along its local +z; `fall` = degrees from there to where it falls; `cue` = seconds since it was told to (negative = not yet). `flat` builds what is left. */
function folding(k: TrackKit, name: string, at: V3, rot: number, o: House, fall: number, cue: Cue, flat: () => void): void {
  const show = (from: number, to: number) => (t: number, p: { set(x: number, y: number, z: number): unknown }, _q: unknown, c: MotionContext): void => { const u = cue(t, c) / FRAME; p.set(at[0], u >= from && u < to ? at[1] : AWAY, at[2]); }, depth = o.d ?? 15, side = Math.abs(Math.sin(fall * RAD)) > 0.7, d = side ? o.w : depth, w = side ? depth : o.w;
  k.mover(name, { motion: show(-1e9, 0), build: () => house(k, [0, 0, 0], rot, o) });
  for (const [i, a] of [16, 48, 76].entries()) k.mover(`${name}-${i}`, { solid: false, motion: show(i, i + 1), build: () => k.group({ rot: rot + fall - 90 }, () => k.group({ at: [-d / 2, 0, 0] }, () => leaning(k, w, o.h, d, a * RAD, o.c))) });
  k.mover(`${name}-flat`, { motion: show(3, 1e9), build: flat });
}

const STREET: [number, House][] = [
  [98, { w: 18, h: 17, c: PURPLE, roof: 'none', name: 'LIBERY', bg: '#ffe27a' }], [77, { w: 20, h: 17, c: PINK, roof: 'none', name: 'MILK BAR' }], [56, { w: 18, h: 15, c: GREEN, roof: 'none', name: 'HOSPITTLE', bg: '#ffd0d0' }], [36, { w: 18, h: 17, c: YELLOW, roof: 'none', name: 'BANC' }],
  [16, { w: 18, h: 14, c: BLUE, roof: 'none', name: 'SHOO SHOP', bg: '#ffe27a' }], [-4, { w: 18, h: 17, c: RED, roof: 'none', name: 'POLEES', bg: '#bfe4f0' }], [-27, { w: 20, h: 13, c: TEAL, roof: 'none', name: 'FISH AND FISH' }],
];
/** The leader is this many units a second fast, or a little slower: a house waits until he is well past. */
const PACE = 26;
/** If nobody comes to the castle for so long, the houses on the paint lie down by themselves. */
const PATIENCE = 55;

export function street(k: TrackKit): void {
  STREET.forEach(([z, o], i) => {
    // those behind the line go down one after the other while he runs away from them, the next two as he passes
    const wait = z > 0 ? 0.5 + (i ? (98 - z) / 90 : 0) : 1 + (12 - z) / PACE; const cue: Cue = (_t, c) => (c.finalT < 0 ? -1 : c.finalT - wait);
    folding(k, `home${i}`, [21, 0, z], -90, o, 180, cue, () => k.group({ at: [-7.5, 0, 0] }, () => { k.box(o.h + 15, 0.34, o.w, { mat: 'flatpack', tint: o.c, at: [(o.h + 15) / 2, -0.3, 0] }); k.deco(() => { k.box(0.5, 0.05, o.w - 1, { mat: 'tape', at: [15, 0.05, 0] }); }); }));
  });
  // these are still in use
  house(k, [21, 0, -50], -90, { w: 20, h: 19, c: ORANGE, roof: 'carton', name: 'MILC 2', note: 'best befor\nthursday' }); house(k, [21, 0, -72], -90, { w: 18, h: 12, c: '#f3c7d8', roof: 'eggs', name: 'SWEETYS', bg: '#ffe27a' }); house(k, [21, 0, -93], -90, { w: 18, h: 16, c: BLUE, roof: 'flaps', name: 'TOYS', bg: '#ffd0d0' });
  house(k, [-21, 0, -5], 90, { w: 23, h: 24, c: YELLOW, roof: 'flaps', name: 'KORN FLEAS', bg: '#ffd0d0' }); house(k, [-21, 0, 15], 90, { w: 16, h: 18, c: ORANGE, roof: 'tissue', name: 'PIZZAA' }); house(k, [-38, 0, 63], 82, { w: 17, h: 14, c: GREEN, roof: 'lid', name: 'KAT SKOOL' });
  for (const [x, z, r, o] of [[-56, 74, 172, { w: 15, h: 21, c: TEAL, roof: 'carton' }], [-78, 78, 184, { w: 17, h: 15, c: RED, roof: 'eggs' }], [-101, 80, 176, { w: 14, h: 25, c: YELLOW, roof: 'flaps' }], [-122, 78, 190, { w: 16, h: 13, c: PURPLE, roof: 'lid' }]] as [number, number, number, House][]) house(k, [x, 0, z], r, o);
}

/** The four on the paint stand on corks. When the first cat of the final lap comes through the castle, and has them in front of it, down they go. */
export function rafts(k: TrackKit): void {
  const { a, b, half } = RAFT, C: [string, number][] = [[TEAL, 26], [PINK, 27], [YELLOW, 24], [BLUE, 28]], total = Math.hypot(RAFT.c[0] - b[0], RAFT.c[2] - b[2]), L = total / 3;
  /** Seconds since they were told to. Whoever is a whole castle behind when the final lap starts may set them off, but not before they would be needed. */
  const since = (t: number, c: MotionContext): number => (c.finalT < 0 ? -1 : Math.max(c.fired?.castle === undefined ? -1 : Math.min(t - c.fired.castle, c.finalT - (SETTLED - 1.8)), c.finalT - PATIENCE));
  k.zone('trigger', [-200, 14, -18], [46, 18, 10], { name: 'castle' }); // across all three ways through the castle
  C.forEach(([tint, h], i) => {
    const cue: Cue = (t, c) => since(t, c) - i * 0.4, u = i === 0 ? 0 : (i - 0.5) / 3, at: V3 = i === 0 ? [(a[0] + b[0]) / 2 + 2, 0, (a[2] + b[2]) / 2 + 0.6] : onRaft(u, 0), o: House = { w: half * 2 + 1, h, c: tint, roof: i & 1 ? 'flaps' : 'lid', d: 7 };
    folding(k, `raft${i}`, at, RAFT_YAW + 180, o, 180, cue, () => {
      if (i === 0) { // the one beside the shoe box leans against it
        const l = Math.hypot(b[0] - a[0], b[2] - a[2]), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD; k.group({ at: [a[0] - at[0], 0, a[2] - at[2]], rot: yaw }, () => { k.group({ at: [0, (a[1] + 0.5) / 2 - 0.36, l / 2], rot: [Math.atan2(a[1] - 0.5, l) / RAD, 0, 0] }, () => { k.box(half * 2, 0.36, Math.hypot(l, a[1] - 0.5) + 0.6, { mat: 'flatpack', tint }); }); });
      } else k.group({ rot: RAFT_YAW }, () => { k.box(half * 2, 0.8, L + (i === 3 ? 1.4 : 0.2), { mat: 'flatpack', tint, at: [0, -0.3 + (i & 1) * 0.02, i === 3 ? 0.6 : 0] }); k.deco(() => { k.box(half * 2 - 1, 0.05, 1.4, { mat: 'tape', at: [0, 0.54, -L / 2 + 0.8] }); }); });
    });
    if (i) k.deco(() => { for (const s of [-1, 1]) for (const q of [-1, 1]) { const p = onRaft(u + (q * 0.3) / 3, 0), n = [Math.cos(RAFT_YAW * RAD), -Math.sin(RAFT_YAW * RAD)]; k.cyl(1.3, 0.7, { mat: 'cardPlain', at: [p[0] + n[0] * s * 5, -0.5, p[2] + n[1] * s * 5], sides: 10 }); } });
  });
  k.sign({ at: [-176.4, 13.6, 82.6], rot: -100, size: [10, 5], text: 'THIS WAY\n(wen flat)', icon: 'arrowL', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, [-176, 8.6, 82.6], [-176, 11.4, 82.6]);
}

/** The corner of the shoe box, folded out: room to turn off the ruler. */
export function corner(k: TrackKit): void {
  k.extrude([[-190.3, -75.6], [-190.3, -64], [-188, -67], [-183, -71], [-176, -75.6]], 0.5, { mat: 'card', at: [0, 8.5, 0], rot: [-90, 0, 0] });
  k.quad([-193, 7.7, 62.6], [-193, 7.7, 76], [-190.2, 9.02, 76], [-190.2, 9.02, 62.6], { mat: 'card' }); k.quad([-193, 7.4, 55], [-193, 7.7, 62.6], [-190.2, 9.02, 62.6], [-190.2, 7.6, 55], { mat: 'card' }); // its flap lies on the ruler, however that hums
  k.deco(() => { strut(k, [-187, -0.4, 74], [-189, 8.4, 68], 1.2, 0.6); });
}
