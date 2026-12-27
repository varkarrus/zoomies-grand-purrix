// CATLANTIS, above water: the promenade with its waves, Loaf Mountain, the castles along the bay, the pier with the giant bubble wand, and the parasols one bounces across on.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { bench, lifebuoy } from '../props/street.ts';
import { deckChair, palm, parasol } from '../props/nature.ts';
import { C, flat, lamp, leaf, shine } from './catlantis_look.ts';
import * as B from './catlantis_parts.ts';
import * as P from './catlantis_plan.ts';
import { inFrame } from './catlantis_sea.ts';
const { E, SPLASH, START, Y } = P, X0 = SPLASH.x, HUTS: Hex[] = ['#ff7a5c', '#4fb8d8', '#ffc93c', '#8fcf6a', '#ff8fb4', '#8f8ae8', '#ff9f43'];

/** Parasols in the bay, from the end of the promenade to the foot of the pier: place, how high the canvas is, how hard it throws. */
export const HOPS: { at: [number, number]; r: number; top: number; power: number }[] = [{ at: [76, 34], r: 10.5, top: 7.6, power: 30 }, { at: [96, 60], r: 11, top: 7.8, power: 31 }, { at: [117, 83], r: 12, top: 7.4, power: 31 }, { at: [133, 111], r: 9.5, top: 7.6, power: 25 }];

export function promenade(k: TrackKit): void {
  k.box(272, 9, 34, { mat: 'pave', at: [-46, Y.prom - 9, -3] }); k.box(272, 0.9, 1, flat('#f6efe0', [-46, Y.prom - 0.7, 14.2])); k.box(1, 0.9, 34, flat('#f6efe0', [-182.2, Y.prom - 0.7, -3], { solid: false }));
  k.box(272, 1.5, 1, flat('#fff6e6', [-46, Y.prom, -19.4])); for (let x = -176; x < 84; x += 26) k.box(1.6, 2.2, 1.6, flat('#f6e3c4', [x, Y.prom, -19.4], { solid: false }));
  // steps down to the sand, for those who fell or fancied a swim
  for (const x of [-118, -20, 56]) k.wedge(12, 5.6, 10, { mat: 'castle', at: [x, 0.4, 19], rot: 180 });
  // huts, palms and benches on the town side
  [-160, -139, -119, -62, -41, -20, 2, 24, 62].forEach((x, i) => B.hut(k, { at: [x, Y.prom, -26.5 - (i % 2)], color: HUTS[i % 7], h: 8 + (i % 3), w: 8 + (i % 2), words: [undefined, 'ICE', undefined, 'NAPS', undefined, 'TUNA', undefined, 'SUN MILK', undefined][i], open: i % 2 === 1 }));
  for (const [i, x] of [-172, -128, -100, -84, -51, -9, 13, 46, 78].entries()) palm(k, [x, Y.prom - 0.2, -14.6 - (i % 2)], { scale: 0.52, rot: i * 67, seed: i }); for (const x of [-148, -72, -30, 36]) bench(k, [x, Y.prom, -15.4], { scale: 0.4 });
  for (const x of [-150, -110, -66, -26, 18]) k.group({ at: [x, Y.prom, 13] }, () => { k.cyl(0.35, 9, flat('#fff8ea', [0, 0, 0], { sides: 9 })); k.box(3.4, 0.24, 0.24, flat('#fff8ea', [0, 8.2, 0], { solid: false })); for (const q of [-1, 0, 1]) k.ball(q ? 0.62 : 0.8, lamp('#fff3cf', [q * 1.7, q ? 7.4 : 9.6, 0], { seg: 10 })); k.torus(0.6, 0.18, flat(C.blue, [0, 0.5, 0], { seg: 12, sides: 5, solid: false })); });
}

/** Two surfboards and a banner: here it begins, and here it ends. */
export function startArch(k: TrackKit): void {
  const x = X0 + START; k.group({ at: [x, Y.prom, 0], rot: 90 }, () => {
    for (const q of [-1, 1]) { const s: [number, number][] = []; for (let i = 0; i < 24; i++) { const a = i * 15, u = Math.cos(a * Math.PI / 180); s.push([Math.sin(a * Math.PI / 180) * 2.1 * (1 - 0.18 * u), 8.6 + u * 9]); } k.group({ at: [q * 13, 0, 0], rot: [0, 0, q * 4] }, () => { k.extrude(s, 0.6, shine(q > 0 ? '#ff7a5c' : '#4fb8d8')); k.extrude(s.map(([a, b]) => [a * 0.32, 8.6 + (b - 8.6) * 0.97]), 0.7, shine('#fff8ea', [0, 0, 0], { solid: false })); k.sign({ at: [0, 9, -0.4], rot: 180, size: [2.6, 2.6], icon: 'paw', fg: C.navy }); }); k.lathe([[3, 0], [2.6, 0.8], [1.6, 1.5]], { mat: 'castle', at: [q * 13, 0, 0], sides: 14, solid: false }); }
    k.cloth([-13, 16.6, 0], [13, 16.6, 0], [13, 11.8, 0], [-13, 11.8, 0], leaf('#fff3da', [0, 0, 0], { sag: 0.9, seg: 14 })); for (const q of [0, 180]) k.sign({ at: [0, 13.4, q ? -0.32 : 0.32], rot: q, size: [21, 3.6], text: 'CATLANTIS', font: 'display', fg: '#1f7fa8' });
    for (let i = 0; i < 12; i++) { const u = i / 12 - 0.46; k.extrude([[-0.8, 0], [0.8, 0], [0, -1.8]], 0.08, flat([C.red, C.sun, C.blue, C.green][i % 4], [u * 26, 17 - 1.3 * Math.sin((i / 12) * Math.PI), 0.1], { solid: false })); }
  });
  k.box(1.6, 0.06, 18, { mat: 'line', at: [x, Y.prom, 0], solid: false });
}

/** The landmark on every postcard: a mountain that lies there with its paws tucked in. Green on its back, houses on its flank. */
export function loafMountain(k: TrackKit, o: { at: V3; rot?: number; size?: number }): void {
  k.group({ at: o.at, rot: o.rot ?? 0, scale: o.size ?? 1 }, () => k.deco(() => {
    const m = { mat: 'hill', id: 0.8 }; k.ball(40, { ...m, scale: [1, 0.98, 1.5], seg: 30, part: 0.56 }); k.ball(24, { ...m, at: [0, 33, 52], scale: [1.08, 0.94, 0.95], seg: 26 }); k.ball(12, { ...m, at: [0, 24, 71], scale: [1.2, 0.72, 0.8], seg: 16, tint: 1.12 }); k.ball(30, { ...m, at: [0, 6, 40], scale: [1.1, 0.9, 1], seg: 22, tint: 1.06 });
    for (const q of [-1, 1]) { k.group({ at: [q * 14, 48, 49], rot: [0, 0, -q * 20] }, () => k.cone(9.5, 17, { ...m, sides: 12 })); k.ball(10, { ...m, at: [q * 11, 5, 72], scale: [1, 0.7, 1.2], seg: 14, tint: 1.14 }); const eye: V3[] = [-1, -0.5, 0, 0.5, 1].map((u) => [q * 10 + u * 5.4, 35 - (1 - u * u) * 2.6, 52 + 23.4 * Math.sqrt(Math.max(0, 1 - ((q * 10 + u * 5.4) / 25.9) ** 2))]); k.tube(eye, 0.9, flat('#2f5a44', [0, 0, 0], { sides: 5 })); }
    k.ball(2.4, flat('#ff9fb0', [0, 28.4, 80], { squash: 0.7, seg: 10 })); k.tube([[36, 5, -30], [46, 7, -4], [44, 5, 26], [30, 4, 48]], (t) => 7 - t * 2.4, { ...m, sides: 10 });
    for (let i = 0; i < 26; i++) { const a = (i * 41) % 180, r = 41 + (i % 4) * 4, x = Math.cos((a * Math.PI) / 180) * r * (i % 2 ? 1 : -1), z = Math.sin((a * Math.PI) / 180) * r * 1.3 - 18; k.box(5 + (i % 3) * 2, 7 + (i % 5) * 2.6, 5, flat(HUTS[i % 7], [x, -1, z], { rot: a })); }
  }));
}

/** The road along the bay: a castle on both sides of it that a whole class must have worked on for a week. */
export function castles(k: TrackKit): void {
  const S = P.CASTLES, at = (i: number, side: number): [number, number] => { const q = P.from(S[Math.min(S.length - 1, i)], 0, side); return [q.x, q.z]; }, n = S.length;
  const gate = (i: number, flags: [Hex, Hex], words?: string): void => { const q = S[i]; B.sandGate(k, { at: [q.x, q.y, q.z], rot: q.yaw, w: q.w * 2 + 3, h: 11, flags, words }); }; gate(6, [C.red, C.sun], 'KEEP OUT (sit in)'); gate(n - 5, [C.blue, C.pink]);
  for (let i = 1; i < n - 1; i++) { // left = the land side: one long wall with towers; right = the bay side: only stumps, so that one sees where one could cut across
    if (i > 1 && i < n - 2) B.sandWall(k, at(i, S[i].w + 2.6), at(i + 1, S[i + 1].w + 2.6), { y: S[i].y - 0.2, h: 3.2 }); if (i % 3 === 2) { const [x, z] = at(i, S[i].w + 4.6); B.sandTower(k, [x, S[i].y - 0.6, z], { r: 3 + (i % 2), h: 9 + (i % 4) * 2, flag: HUTS[i % 7], roof: i % 2 === 0 }); }
if (i === n - 2) { const a = at(i, S[i].w + 2.6), b = P.at(P.PIER[0], 2, 19), c = P.at(P.PIER[0], 19, 7.8); B.sandWall(k, a, [b[0], b[2]], { y: S[i].y - 0.2, h: 3.2 }); B.sandWall(k, [b[0], b[2]], [c[0], c[2]], { y: S[i].y - 0.2, h: 3.2 }); } // room to drift out in, for those who drop in from the parasols, and a wall that leads back on to the planks
    if (i % 4 === 1 && i > 6) { const [x, z] = at(i, -S[i].w - 3.4); B.sandTower(k, [x, S[i].y - 1.4, z], { r: 2.2, h: 5.4, flag: i % 8 === 1 ? HUTS[(i + 3) % 7] : undefined }); }
  }
  // the keep, on the land side of the second bend, taller than the pier's lamps; and the bucket it came from
  const q = P.from(S[Math.floor(n * 0.62)], 0, 27); k.group({ at: [q.x, q.y - 1, q.z], rot: q.yaw - 90 }, () => { k.box(24, 9, 20, { mat: 'castle', id: 0.62, round: 0.4 }); for (const [x, z] of [[-12, -10], [12, -10], [-12, 10], [12, 10]]) B.sandTower(k, [x, 0, z], { r: 4.4, h: 15, roof: true, flag: HUTS[(x + z + 40) % 7] }); B.sandTower(k, [0, 8, 0], { r: 6, h: 14, flag: C.red }); B.sandTower(k, [0, 21, 0], { r: 3.4, h: 8, roof: true, flag: C.sun }); });
  const b = P.from(S[Math.floor(n * 0.62)], 26, 46); k.group({ at: [b.x, b.y + 7, b.z], rot: [0, b.yaw, 74] }, () => { k.lathe([[7, -9], [9, 9], [9.8, 9], [9.8, 10], [8.6, 10], [6.6, -8], [0, -8]], shine('#ff5f6d', [0, 0, 0], { sides: 26 })); k.torus(9.4, 0.4, shine('#fff8ea', [0, 9.4, 0], { arc: 180, rot: [0, 0, 100], seg: 20, sides: 6, solid: false })); });
  const s = P.from(S[n - 2], 6, 22); k.group({ at: [s.x, s.y + 0.4, s.z], rot: [0, s.yaw + 40, 0] }, () => k.group({ rot: [-28, 0, 0] }, () => { k.cyl(0.8, 14, flat(C.sun, [0, 4, 0], { sides: 10 })); k.torus(1.9, 0.7, flat(C.sun, [0, 19.4, 0], { rot: [90, 0, 0], seg: 14, sides: 7 })); k.box(7, 8, 0.8, shine(C.sun, [0, -3.6, 0], { round: 0.3 })); }));
}

export function bayParasols(k: TrackKit, hops: typeof HOPS = HOPS): void {
  const cols: Hex[][] = [['#ff6b5e', '#fff6e4'], ['#ffc93c', '#fff6e4'], ['#ff8fb4', '#fff6e4']]; hops.forEach((h, i) => parasol(k, [h.at[0], P.ground(h.at[0], h.at[1]) - 0.4, h.at[1]], { r: h.r, h: h.top + 0.8, tilt: 0, colors: cols[i % 3], power: h.power, rot: i * 40 }));
}

/** The pier and what stands at its end. */
export function pierAndWand(k: TrackKit): void {
  B.pier(k, P.PIER, { depth: 24, open: 10, from: 18 }); B.wand(k, { at: P.at(E, P.WAND.z, 0, P.WAND.y), rot: E.yaw, r: P.WAND.r });
  inFrame(k, E, () => {
    for (const q of [-1, 1]) { k.box(0.5, 6.4, 0.5, flat('#fff8ea', [q * 9.6, Y.pier - 3, -9], { solid: false })); lifebuoy(k, [q * 7.1, Y.pier + 0.4, -30], { scale: 0.42, rot: q * 90 }); }
    k.sign({ at: [9.6, Y.pier + 4.6, -9.3], rot: 180, size: [6.4, 3], text: 'NO DIVING\nWITHOUT BUBBLE', font: 'hand', fg: '#ffffff', bg: C.red, shape: 'round', double: true }); k.sign({ at: [-9.6, Y.pier + 4.6, -9.3], rot: 180, size: [6.4, 3], text: 'LEAP HERE', font: 'display', fg: C.navy, bg: C.sun, shape: 'arrow', double: true });
    // the bottle the soap came out of, on a raft of its own
    k.group({ at: [-26, -1, -14], rot: [4, 30, -6] }, () => { k.cyl(6.6, 17, shine('#4fd0dc', [0, 0, 0], { r2: 6.2, sides: 22 })); k.lathe([[6.2, 17], [4, 20], [3, 20.6], [3, 23.5], [0, 23.5]], shine('#ffd23f', [0, 0, 0], { sides: 18 })); k.sign({ at: [0, 9.4, 6.62], size: [9, 5.4], text: 'BUBBLES\nfor cats', font: 'display', fg: C.navy, bg: '#fff8ea', shape: 'round' }); k.sign({ at: [0, 9.4, -6.62], rot: 180, size: [9, 5.4], text: 'BUBBLES\nfor cats', font: 'display', fg: C.navy, bg: '#fff8ea', shape: 'round' }); });
  });
  const o = (f: number, side: number, y: number): V3 => P.at(E, f, side, y); B.drifting(k, 'bubble', [{ a: o(17, 2, 17), b: o(70, 44, 40), r: 3.4, time: 15 }, { a: o(17, -4, 20), b: o(40, -46, 52), r: 2.2, time: 12, from: 4 }, { a: o(17, 5, 14), b: o(94, 10, 64), r: 4.6, time: 19, from: 9 }, { a: o(17, -2, 22), b: o(-60, -30, 44), r: 1.7, time: 14, from: 7 }, { a: o(17, 0, 18), b: o(-90, 22, 50), r: 2.7, time: 18, from: 13 }]);
}

/** What one flies over on the way home from the geyser: somebody made of sand, a game of beach yarn, and towels for those who come out of the sea. */
export function splashdown(k: TrackKit): void {
  const g = (x: number, z: number): number => P.ground(x, z); B.sandCat(k, { at: [-222, g(-222, -14) - 0.3, -14], rot: 14, size: 1.35 }); for (const [x, z, h] of [[-242, 4, 6], [-205, -34, 7], [-236, -38, 9]] as const) B.sandTower(k, [x, g(x, z) - 0.4, z], { r: 2.4, h, roof: h > 6, flag: HUTS[h % 7] });
  // beach yarn: the net, the ball, two on each side who will not fetch it
  k.group({ at: [-256, g(-256, 18), 18], rot: 62 }, () => { for (const q of [-1, 1]) k.cyl(0.4, 9, flat('#fff8ea', [q * 9, 0, 0], { sides: 8 })); for (const y of [4.6, 5.6, 6.6, 7.6, 8.6]) k.box(18, 0.2, 0.2, flat('#fff8ea', [0, y, 0], { solid: false })); for (let i = -8; i < 9; i++) k.box(0.16, 4, 0.16, flat('#fff8ea', [i, 4.6, 0], { solid: false })); k.box(18, 0.5, 0.3, flat(C.coral, [0, 8.7, 0], { solid: false })); k.ball(1.9, { mat: 'canvas', at: [4, 1.8, 6], tint: '#ff8fb4', seg: 16 }); });
  for (const [x, z, yaw, coat] of [[-262, 8, 60, 0], [-270, 18, 70, 4], [-246, 24, 240, 5], [-250, 36, 230, 11], [-206, 18, 150, 9], [-198, 24, 190, 2]] as const) k.spectator([x, g(x, z) + 0.05, z], yaw, { coat, pose: x < -240 ? 'loaf' : 'wave' });
  for (const [i, [x, z, a]] of ([[-206, 8, 20], [-214, 20, -14], [-232, 26, 40], [-196, 34, 70]] as const).entries()) k.box(5, 0.14, 9, { mat: 'canvas', at: [x, g(x, z) + 0.05, z], rot: a, tint: HUTS[(i * 2 + 1) % 7], solid: false });
  k.group({ at: [-179, Y.prom, -15.5], rot: -60 }, () => { for (const q of [-1, 1]) k.box(0.5, 8.6, 0.5, flat('#fff8ea', [q * 4.6, 0, -0.3])); k.sign({ at: [0, 7, 0], size: [11, 3.8], text: 'WELCOME BACK\nYOU MAY DRIP', font: 'display', fg: '#ffffff', bg: '#2f7fd0', shape: 'round', double: true }); for (const [i, x] of [-3, 0, 3].entries()) k.cloth([x - 1.2, 4.9, 0], [x + 1.2, 4.9, 0], [x + 1.2, 1.4, 0.1], [x - 1.2, 1.4, 0.1], leaf([C.coral, C.sun, C.pink][i], [0, 0, 0], { wave: 0.3, seg: 5 })); k.box(9.2, 0.24, 0.24, flat('#fff8ea', [0, 4.9, -0.1], { solid: false })); });
}

/** Towels, chairs and parasols on the sand below the promenade; the open water behind them stays free. */
/** `board`: the arrows in the bend at the end of the promenade, which only make sense to whoever comes from there. */
export function sunbathers(k: TrackKit, o: { board?: boolean } = {}): void {
  for (const [i, x] of [-160, -142, -96, -78, -52, -36, 6, 26].entries()) { const z = 25 + (i % 3) * 4, y = P.ground(x, z); parasol(k, [x, y - 0.3, z], { r: 5.4, h: 10, tilt: 8, seed: i, rot: i * 50 }); deckChair(k, [x + 6, P.ground(x + 6, z - 3) - 0.1, z - 3], { scale: 0.55, rot: 20 + (i % 4) * 14, seed: i }); k.box(4, 0.12, 7, flat(HUTS[(i * 3) % 7], [x - 5.5, P.ground(x - 5.5, z) + 0.05, z], { rot: i * 11, solid: false })); }
  const turn = P.from(P.CASTLES[3], 0, 15); if (o.board !== false) k.group({ at: [turn.x, P.CASTLES[3].y, turn.z], rot: turn.yaw + 215 }, () => { for (const q of [-1, 1]) k.box(0.5, 5.6, 0.5, flat('#fff8ea', [q * 6, 0, 0.4])); k.sign({ at: [0, 4.4, 0.7], size: [15, 3.6], icon: 'chevrons', fg: '#ffffff', bg: C.red, double: true }); });
  const far = 900; k.add(((s) => { G.quad(s, [-far, 1.1, -58], [far, 1.1, -58], [far, 1.1, -700], [-far, 1.1, -700]); return s; })(G.shape()), { mat: 'hill', solid: false, tint: 1.1 });
}
