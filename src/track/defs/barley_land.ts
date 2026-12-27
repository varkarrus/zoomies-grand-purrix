// BARLEY THERE, part 12: the land itself, what stands far away on it, and the milk cable that crosses it.
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { shapes } from './barley_beasts.ts';
import { BROOK, CABLE, flat, from, ground, KNOLL, MILLPOND, STATION, WATER_Y } from './barley_plan.ts';

const CREAM: Hex = '#fff0d8', OAK: Hex = '#8f6040';

/** A windmill, 34 to the cap: it turns, slowly, with one sail that has been mended with a blanket. `yaw` = where its sails look. */
export function windmill(k: TrackKit, at: V3, yaw: number): void {
  k.group({ at, rot: yaw }, () => { k.cyl(8, 26, { mat: 'wall', tint: CREAM, at: [0, -2, 0], r2: 5.2, sides: 12, flat: true }); k.cyl(8.9, 2.4, { mat: 'stone', at: [0, -2, 0], sides: 12, flat: true }); k.cyl(6.2, 5.4, { mat: 'tiles', tint: '#c4553f', at: [0, 24, 0], r2: 0.6, sides: 12 }); k.cyl(8.6, 0.5, { mat: 'wood', at: [0, 9, 0], sides: 14 }); k.box(3, 5, 0.5, { mat: 'wood', at: [0, 0.2, 7.4] }); for (const [y, r] of [[12, 20], [17, -26], [19, 8]] as const) k.group({ rot: r }, () => k.box(1.5, 2.2, 0.4, { mat: 'glow', tint: '#ffd68a', at: [0, y, 7.6 - y * 0.108], solid: false })); k.cyl(0.6, 5, flat(OAK, [0, 23.4, 3], { rot: [90, 0, 0], sides: 8 })); });
  const a = yaw * Math.PI / 180, hub: V3 = [at[0] + Math.sin(a) * 8, at[1] + 23.4, at[2] + Math.cos(a) * 8]; k.mover('sails', { solid: false, motion: (t, p, q) => { p.set(...hub); const r = t * 0.5, c = Math.cos(a / 2), s = Math.sin(a / 2), cr = Math.cos(r / 2), sr = Math.sin(r / 2); q.set(s * sr, s * cr, c * sr, c * cr); }, build: () => {
    for (let i = 0; i < 4; i++) k.group({ rot: [0, 0, i * 90] }, () => { k.box(0.5, 17, 0.5, { mat: 'wood', at: [0, 0.6, 0] }); k.box(3.4, 13, 0.12, { mat: 'flat', tint: i === 2 ? '#9cc4e0' : '#fff6e4', at: [1.9, 3.8, 0.05] }); for (let j = 0; j < 5; j++) k.box(3.8, 0.22, 0.3, { mat: 'wood', at: [1.8, 4 + j * 3.1, 0.1] }); if (i === 2) for (let j = 0; j < 4; j++) k.box(1.4, 1.4, 0.05, { mat: 'flat', tint: j % 2 ? '#f3a0b8' : '#ffd24a', at: [1.1 + 1.5 * (j % 2), 5 + j * 2.7, 0.14] }); }); k.cyl(1, 0.9, { mat: 'wood', at: [0, 0, -0.3], rot: [90, 0, 0], sides: 10 });
  } });
}

/** The milk cable: posts, a rope, and churns on their way down to the village. The rope is a rail. */
function cable(k: TrackKit, road: Road): void {
  k.rail(CABLE, { r: 0.2, mat: 'gloss', tint: '#6d6a80' });
  const clear = (x: number, z: number): number => road.frames.reduce((b, f) => Math.min(b, Math.hypot(f.pos.x - x, f.pos.z - z)), 1e9); // posts stand beside the road, whichever side has room, and not at all under the leap
  for (const i of [4, 5, 6, 7, 8, 9, 10]) { const p = CABLE[i], n = CABLE[i + 1], d = Math.hypot(n[0] - CABLE[i - 1][0], n[2] - CABLE[i - 1][2]), sx = -(n[2] - CABLE[i - 1][2]) / d, sz = (n[0] - CABLE[i - 1][0]) / d, off = [3.4, -3.4, 6.5, -6.5, 9.5, -9.5].find((o) => clear(p[0] - sx * o, p[2] - sz * o) > 12.4); if (off === undefined) continue; const rx = sx * Math.sign(off), rz = sz * Math.sign(off), x = p[0] - sx * off, z = p[2] - sz * off, y = ground(x, z); k.deco(() => { k.cyl(0.5, p[1] - y + 1.6, { mat: 'wood', at: [x, y - 0.5, z], sides: 8, r2: 0.36 }); k.tube([[x, p[1] + 0.8, z], [p[0] - rx * 0.6, p[1] + 0.9, p[2] - rz * 0.6], [p[0], p[1] - 0.24, p[2]]], 0.16, { mat: 'gloss', tint: '#6d6a80', sides: 6 }); k.tube([[x, p[1] - 3.4, z], [p[0] - rx * 1.4, p[1] + 0.6, p[2] - rz * 1.4]], 0.18, { mat: 'wood', sides: 5 }); }); }
  // the station it leaves from: a deck with a roof, beside the end of the barley
  const { at, yaw, wide, len } = STATION, L = (q: number, y: number, s: number): V3 => from(at, yaw, s, -q, y); k.box(wide, 0.7, len, { mat: 'wood', at: L(0, -0.68, 0), rot: yaw }); k.deco(() => { for (const s of [-1, 1]) { k.box(0.5, 9, 0.5, { mat: 'wood', at: L(s * 2.9, -1.6, 6.6), rot: yaw }); k.box(0.5, 9, 0.5, { mat: 'wood', at: L(s * 2.9, -1.6, -5), rot: yaw }); } k.prism(8.4, 2.2, 14.6, { mat: 'tiles', tint: '#c4553f', at: L(0, 7.2, 0.8), rot: yaw }); k.box(0.4, 1.6, len - 1, { mat: 'wood', at: L(-wide / 2, 0, 0), rot: yaw }); }); k.kibble([L(0, 0, -5), L(0, 0, 3)], 3);
  const [x, y, z] = L(-3.4, 1, -8); k.sign({ at: L(0, 6.2, -6.6), rot: yaw + 180, size: [5.4, 2.3], text: 'MILK EXPRESS', fg: '#fff3d0', bg: '#2f6fae', border: '#fff3d0', double: true }); k.deco(() => { k.place('churn', { at: [x, Math.max(ground(x, z), y - 1.2), z] }); k.place('churn', { at: [x - 2.2, Math.max(ground(x - 2.2, z + 0.4), y - 1.2), z + 0.4], rot: 50 }); k.place('churn', { at: L(1.8, 0, 4.6), rot: 20, scale: 0.8, solid: false }); });
}

/** Half a ball, few enough triangles that the kit leaves it in one piece. */
const DOME = Array.from({ length: 9 }, (_, i): [number, number] => { const a = (i / 8) * Math.PI / 2; return [Math.cos(a), Math.sin(a)]; });
/** Hills one never gets to: great soft heaps with fields and dots of trees on them, paler the further away. */
function distance(k: TrackKit): void {
  k.deco(() => {
    for (const [x, z, r, h, c] of [[-350, 90, 160, 120, '#8fb27e'], [-270, 300, 150, 84, '#a7bf78'], [-50, 390, 190, 78, '#c4c074'], [180, 400, 170, 92, '#94b27c'], [380, 240, 160, 100, '#b4c27a'], [420, 0, 160, 124, '#8dad82'], [350, -270, 180, 134, '#a4ba84'], [60, -390, 230, 124, '#88a98c'], [-250, -350, 190, 136, '#a9b987'], [-40, 520, 260, 130, '#a9bca6'], [520, 160, 220, 160, '#a6bcae'], [-540, 260, 240, 190, '#a6bcb2'], [250, -560, 260, 200, '#9fb8ae']] as const) k.lathe(DOME, { mat: 'far', tint: c, at: [x, -14, z], scale: [r, h, r], sides: 28, solid: false });
    // Great Bleating, on the other side, which is exactly as large
    for (const [x, z, s] of [[-150, 176, 1], [-138, 184, 0.9], [-162, 188, 1.1], [-126, 174, 0.8], [-146, 196, 1]] as const) { const y = ground(x, z); k.box(11 * s, 9 * s, 9 * s, { mat: 'wall', tint: x % 4 ? CREAM : '#ffdcb4', at: [x, y - 1, z], rot: x }); k.prism(13 * s, 6 * s, 11 * s, { mat: 'tiles', tint: x % 3 ? '#d0684a' : '#8fa6b4', at: [x, y + 7.6 * s, z], rot: x }); } { const y = ground(-140, 170); k.box(6, 26, 6, { mat: 'wall', tint: CREAM, at: [-140, y, 170] }); k.cone(5.4, 11, { mat: 'tiles', tint: '#8fa6b4', at: [-140, y + 26, 170], sides: 4, rot: 45 }); }
  });
}

/** Trees where fields end: in rows and clumps, round ones on the slopes, pointed ones along the ways. */
function trees(k: TrackKit): void {
  const put = (x: number, z: number, s: number, i: number): void => { if (i % 4 === 3) N.cypress(k, [x, ground(x, z) - 0.2, z], { scale: s * 0.8, seed: i & 1, solid: false }); else N.tree(k, [x, ground(x, z) - 0.2, z], { scale: s, seed: i % 3, solid: false }); };
  for (const [i, [x, z]] of ([[-62, 60], [-70, 72], [-58, 84], [-88, 96], [-40, 128], [-52, 140], [-30, 166], [-8, 176], [20, 182], [52, 186], [90, 180], [118, 168], [134, 160], [-100, 40], [-112, 66], [-78, 24], [232, 118], [240, 92], [246, 60], [238, 30], [222, -6], [214, -34], [112, -44], [126, -30], [140, -18], [104, -62], [122, -70], [40, -52], [58, -58], [78, -52], [24, -66], [46, -76], [92, -78], [150, 34], [152, 6], [146, -40], [-44, -46], [-60, -36], [-70, -20], [14, -66]] as const).entries()) put(x, z, 0.44 + 0.1 * Math.sin(i * 2.7), i);
  for (const [x, z, r] of [[-86, 118, 30], [-70, 160, -20], [150, 170, 10], [190, 150, 60], [60, 172, 0]] as const) for (let i = 0; i < 4; i++) { const q = r * Math.PI / 180, a = x + Math.sin(q) * i * 9, b = z + Math.cos(q) * i * 9; k.place('bale', { at: [a, ground(a, b), b], rot: r + i * 13, solid: false }); }
}

/** `lie` = where the ground is, `x0` = how far the land goes west; `rope` = the milk cable down to the village is there. */
export function land(k: TrackKit, road: Road, lie = ground, x0 = -240, rope = true): void {
  k.terrain(x0, -190, 60, 220, 4, lie, { mat: 'gold' }); k.terrain(60, -190, 280, 220, 4, lie, { mat: 'land' });
  // water: a mill pond under the barley, and a brook that brings it into the village
  const [mx, mz] = MILLPOND.at; k.cyl(1, 0.1, { mat: 'water', at: [mx, WATER_Y - 0.06, mz], scale: [MILLPOND.rx + 1.5, 1, MILLPOND.rz + 1.5], sides: 30 }); k.sweep(BROOK.map(([x, z]): { p: V3 } => ({ p: [x, WATER_Y - 0.12, z] })), [[-8, 0], [8, 0]], { mat: 'water' }); const { part } = shapes(k);
  for (const [i, [x, z]] of BROOK.entries()) if (i > 0 && i < 6) for (const s of [-1, 1]) N.reeds(k, [x + s * 6.6, WATER_Y - 0.4, z + 3 * s], { scale: 0.4, seed: i + (s > 0 ? 1 : 0), solid: false }); S.rowBoat(k, [5, WATER_Y - 0.6, -10], { scale: 0.42, rot: 30, color: '#5b8fd0', text: 'MOO POINT', solid: false }); part('#6f9a4a', 0.2, [-3, WATER_Y - 0.6, -34], [4, 1.3, 5]);
  const [kx, kz] = KNOLL.at, top = ground(kx, kz); windmill(k, [kx, top, kz], 118); k.sign({ at: [kx + 9.4, top + 4.4, kz + 5], rot: 100, size: [5, 2.2], text: 'FLOUR,\nMOSTLY', fg: '#5a3a2c', bg: '#fff3dc', border: '#5a3a2c', double: true }); k.cyl(0.24, 5, flat(OAK, [kx + 9.2, top - 0.6, kz + 5], { sides: 6 })); k.spectator([kx + 5.6, top + 9.6, kz + 6.6], 100, { pose: 'sit' });
  if (rope) cable(k, road); distance(k); trees(k);
}
