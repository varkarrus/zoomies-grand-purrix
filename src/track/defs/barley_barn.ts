// BARLEY THERE, part 7: the barns. In at the door of the first, up the hay net at its back, out at the hay door under the hoist, over the roof of the second, both of which stand out of the fog like islands. Between them a yard, and an elevator for hay and for whoever fell short.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { knockRow } from '../props/knockables.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { shapes } from './barley_beasts.ts';
import { BARN, ELEVATOR, flat, from, ground, ROOF, ROUND, YARD, yawTo } from './barley_plan.ts';
import { tractor } from './barley_farm.ts';

const CREAM: Hex = '#fff3dc', TIMBER: Hex = '#9a6a48', SLATES: Hex = '#a8574a';

/** The barn one runs through. Lengths and heights are in the plan (BARN). */
/** `back` = one comes in by the hay door and dives: other signs, and the pad on the porch points inwards. */
export function barn(k: TrackKit, back = false): void {
  const { at, yaw, len, half, floor, top, porch } = BARN, up = top - floor, H = 26, D = len + 2; k.group({ at, rot: yaw }, () => {
    k.box(2 * half, 1, D + 2, { mat: 'wood', at: [0, -0.95, len / 2] }); k.box(2 * half + 1.6, 8, D + 1, { mat: 'stone', at: [0, -8.9, len / 2] });
    for (const s of [-1, 1]) { k.box(1, H, D, { mat: 'planks', at: [s * (half + 0.5), -1, len / 2], surf: 'slick' }); for (const z of [0, 9.2, 18.4, 27.6, 37]) k.box(1.5, back ? H - 0.3 : H, 0.9, flat(CREAM, [s * (half + 0.56), -1, z - 0.6], { solid: false })); k.box(0.5, 0.9, back ? D - 0.3 : D, flat(CREAM, [s * (half + 1.02), H - 2.6, len / 2], { solid: false })); }
    // the front: a gable with a door in it as wide as the road, and what is written over it
    for (const s of [-1, 1]) { k.box(3.4, 14, 0.8, { mat: 'planks', at: [s * (half - 1.2), -1, -1], surf: 'slick' }); k.group({ at: [s * (half - 2.6), 0, -1.4], rot: s * 66 }, () => { k.box(8.4, 13, 0.5, { mat: 'planks', at: [s * 4.2, 0, 0], solid: false }); for (const r of [57, -57]) k.box(0.5, 15.2, 0.3, flat(CREAM, [s * 4.2 + (r > 0 ? 6.3 : -6.3), 2.4, -0.36], { rot: [0, 0, r], solid: false })); for (const y of [0.2, 12.4]) k.box(8.4, 0.6, 0.3, flat(CREAM, [s * 4.2, y, -0.36], { solid: false })); }); }
    k.box(2 * half, H - 14, 0.8, { mat: 'planks', at: [0, 13, -1], surf: 'slick' }); k.box(20, 0.9, back ? 1.5 : 1.2, flat(CREAM, [0, 12.7, back ? -1.05 : -1.2], { solid: false })); const gable = (z: number): void => { k.extrude([[-half - 1, 0], [0, 12.2], [half + 1, 0]], 0.8, { mat: 'planks', at: [0, H - 1, z], surf: 'slick' }); }; gable(-1); gable(len + 0.6);
    k.box(4.6, 6, 0.3, flat('#3a2b3f', [0, H + 0.4, -1.5], { solid: false })); for (const s of [-1, 1]) k.box(0.5, 6.4, 0.5, flat(CREAM, [s * 2.5, H + 0.2, -1.5], { solid: false }));
    k.prism(2 * half + 5, 13, D + 5, { mat: 'tiles', tint: SLATES, at: [0, H - 0.9, len / 2], surf: 'slick' });
    // the back: a net full of hay from wall to wall, and above it the hay door
    k.box(2 * half - 4, up + 0.97, 0.9, { mat: 'net', at: [0, -1, len + 0.45], surf: 'scratch' }); for (const s of [-1, 1]) k.box(5.6, up + 9, 0.6, { mat: 'planks', at: [s * (half - 0.9), -1, len - 1.8], rot: s * 63, surf: 'slick' }); for (const s of [-1, 1]) k.box(2, 9, 1, { mat: 'planks', at: [s * (half - 1), up - 0.2, len + 0.6], surf: 'slick' });
    k.box(2 * half - 6, 0.8, porch, { mat: 'wood', at: [0, up - 0.8, len + 0.86 + porch / 2] }); k.boostPad([0, up + 0.04, len + 9], back ? 180 : 0, { w: 7, l: 5, power: 0.55 }); for (const s of [-1, 1]) { k.tube([[s * 6, -4, len + 1.2], [s * 7, up - 1, len + porch - 1]], 0.5, { mat: 'wood', sides: 6, solid: false }); k.box(0.4, 1.5, porch - 1, flat(TIMBER, [s * 8.7, up, len + 1 + porch / 2], { solid: false })); }
    // inside: beams, a ladder, a loft on either side where somebody keeps a cow
    for (const z of [6, 15.2, 24.4]) { k.box(2 * half, 1.1, 1.1, { mat: 'wood', at: [0, H - 4.4, z], solid: false }); for (const s of [-1, 1]) { k.box(1, H - 3, 1, { mat: 'wood', at: [s * (half - 0.7), -1, z], solid: false }); k.tube([[s * (half - 0.9), H - 9, z], [s * (half - 5), H - 4, z]], 0.4, { mat: 'wood', sides: 6, solid: false }); } }
    for (const s of [-1, 1]) { k.box(4.4, 0.7, 20, { mat: 'wood', at: [s * (half - 2.2), 9.6, 15] }); for (const z of [8, 11.6, 19]) k.place('block', { at: [s * (half - 2.2), 10.3, z], rot: 90 + s * 6, solid: false }); k.place('block', { at: [s * (half - 2.2), 12.3, 9.8], rot: 84, solid: false }); }
    k.place('cow2', { at: [half - 2.2, 10.3, 15.6], rot: -118, scale: 0.95, solid: false }); for (const [x, z, r] of [[-half + 1.6, 4, 60], [-half + 2, 8.4, 100], [half - 2, 6.4, -70], [half - 2.2, 29, 200]] as const) k.place(z % 2 ? 'hen' : 'hen2', { at: [x, 0.06, z], rot: r, scale: 1.2, solid: false });
    for (const [x, z] of [[-half + 2.2, 20], [-half + 2.2, 23.8], [half - 2.4, 22]] as const) k.place('block', { at: [x, 0.05, z], rot: 88 }); k.place('block', { at: [-half + 2.2, 2.05, 21.8], rot: 95 });
    // the hoist over the hay door, with a bale on it nobody has ever fetched
    k.box(1, 1, porch + 7, { mat: 'wood', at: [0, up + 11.4, len + (porch + 3) / 2], solid: false }); k.cyl(0.9, 0.6, flat('#4a3b52', [0.3, up + 10.6, len + porch + 3], { rot: [0, 0, 90], sides: 12, solid: false }));
  });
  const L = (x: number, y: number, z: number): V3 => from(at, yaw, z, -x, y), hook = L(0, up + 10.6, len + porch + 3); k.mover('hoist', { solid: false, motion: (t, p, q) => { p.set(...hook); const a = 0.09 * Math.sin(t * 0.9), b = 0.13 * Math.sin(t * 0.7 + 1); q.set(Math.sin(a / 2), 0, Math.sin(b / 2), 1).normalize(); }, build: () => { k.cyl(0.07, 5.2, flat(CREAM, [0, -5.2, 0], { sides: 5 })); k.place('bale', { at: [0, -9.4, 0], scale: 0.92 }); } });
  if (!back) { k.sign({ at: L(0, 15.4, -1.5), rot: yaw + 180, size: [15, 2.9], text: 'NO CLIMBING THE HAY', fg: '#a8473c', bg: CREAM, border: '#a8473c' }); k.sign({ at: L(0, 5.6, len - 0.14), rot: yaw + 180, size: [5.6, 6.4], icon: 'arrowU', fg: '#ffffff', bg: '#e8a92f', border: '#ffffff', shape: 'round' });
  k.sign({ at: L(0, up + 6.2, len + 0.02), rot: yaw + 180, size: [9, 1.7], text: 'I SAID', fg: CREAM, bg: '#a8473c', border: CREAM }); } k.box(2 * half, 1.6, 0.5, { mat: 'wood', at: L(0, up + 5.4, len + 0.4), rot: yaw, solid: false });
  for (const [z, s] of [[12, 1], [26, -1]] as const) { k.light(L(s * 6, 13, z), '#ffb45a', { intensity: 1.3, radius: 22 }); N.lantern(k, L(s * 6, 15.6, z), { scale: 0.5, light: 0 }); }
  k.zone('reverb', L(0, 10, len / 2), [2 * half, 24, len], { rot: yaw, power: 0.3, name: 'barn' }); k.spectator(L(-half + 2.2, 12.3, 22.6), yaw + 100, { pose: 'sleep' }); k.spectator(L(-half + 2.2, 10.35, 5.4), yaw + 150, { pose: 'wave' }); knockRow(k, ['bottle', 'jar', 'bottle'], L(half - 1.6, 0.06, 9.4), L(half - 1.6, 0.06, 14), 3, { rot: yaw - 90 });
}

/** The second barn: one lands on its roof and leaps from the ridge of it. */
export function roof(k: TrackKit, back = false): void {
  const { at, yaw, len, ridge, wide, rise } = ROOF, y0 = YARD.y - at[1] - 0.4; k.group({ at, rot: yaw }, () => {
    k.extrude([[-len / 2, 0], [-len / 2 + (len - ridge), rise], [len / 2, 0]], wide, { mat: 'tiles', tint: '#b86450', rot: 90 }); k.box(wide - 3, -y0, len - 4, { mat: 'planks', at: [0, y0, 0], surf: 'slick' });
    for (const x of [-1, 1]) { for (const z of [-1, 1]) k.box(1, -y0, 1, flat(CREAM, [x * (wide / 2 - 1.4), y0, z * (len / 2 - 2)], { solid: false })); k.box(0.7, 0.7, len, flat(CREAM, [x * wide / 2, -0.5, 0], { solid: false })); }
    k.box(9, 9, 0.4, flat('#3a2b3f', [0, y0, -len / 2 + 1.9], { solid: false })); for (const s of [-1, 1]) k.box(0.8, 9.4, 0.5, flat(CREAM, [s * 4.8, y0, -len / 2 + 1.8], { solid: false })); k.box(10.4, 0.8, 0.5, flat(CREAM, [0, y0 + 9, -len / 2 + 1.8], { solid: false }));
  });
  const L = (x: number, y: number, z: number): V3 => from(at, yaw, z, -x, y); if (!back) k.boostPad(L(0, 1.72, -4.4), [-Math.atan2(rise, ridge) * 180 / Math.PI, yaw, 0], { w: 6, l: 6, power: 0.9 }); k.spectator(L(12.4, 2.2, -2), yaw + 230, { pose: 'wave' }); k.spectator(L(-12.8, 4, 7.6), yaw + 160, { pose: 'loaf' });
  k.place('cow', { at: L(-10.8, 2.35, -1), rot: yaw + 74, scale: 0.9, solid: false }); for (const x of [-7.9, -12.3]) k.cyl(0.2, 4.4, flat(TIMBER, L(x, 3.2, 8.2), { sides: 6, solid: false })); k.sign({ at: L(-10.1, 6.6, 8), rot: yaw + 180, size: [6, 2.3], text: 'NO COWS HERE\nEITHER', fg: CREAM, bg: '#a8473c', border: CREAM, double: true }); // the farm has the other one k.sign({ at: L(0, -7.4, -len / 2 + 1.5), rot: yaw + 180, size: [8, 2.2], text: 'OTHER BARN', fg: CREAM, bg: '#a8473c', border: CREAM });
}

/** The yard between: low fog, hens, a tractor, pigs in a place of their own, and the hay elevator, which does not ask what it lifts. */
/** `back` = the hay goes home: belt, bales and pad run the other way. */
export function yard(k: TrackKit, back = false): void {
  const [a, b] = ELEVATOR, d = Math.hypot(b[0] - a[0], b[2] - a[2]), h = b[1] - a[1], yaw = yawTo(a, b), L = Math.hypot(d, h), v = (back ? -10 : 17) / L, slope = Math.atan2(h, d) * 180 / Math.PI;
  k.group({ at: a, rot: yaw }, () => {
    k.wedge(8, h, d, { mat: 'belt', at: [0, 0, d / 2], surf: { type: 'road', push: [(b[0] - a[0]) * v, h * v, (b[2] - a[2]) * v] } }); k.box(9, 0.5, 3, { mat: 'wood', at: [0, -0.5, -1.4] }); for (const s of [-1, 1]) { k.group({ at: [s * 4.4, 0, 0], rot: [-slope, 0, 0] }, () => { k.box(0.7, 2, L, flat('#e8a92f', [0, -0.6, L / 2], {})); }); for (const u of [0.35, 0.65, 0.95]) k.box(0.8, h * u, 0.8, flat('#7f8aa8', [s * 4.4, 0, d * u], { solid: false })); }
  });
  // bales riding up on it, one behind the other, at its edges
  for (let i = 0; i < 4; i++) k.mover(`hay${i}`, { solid: false, build: () => { k.place('block', { at: [0, 0, 0], scale: 0.7 }); }, motion: (t, p, q) => { const u = (((back ? -0.07 : 0.12) * t + i / 4) % 1 + 1) % 1, w = (i % 2 ? 1 : -1) * 2.6, y = yaw * Math.PI / 180; p.set(a[0] + (b[0] - a[0]) * u - Math.cos(y) * w, a[1] + h * u + 0.1 - (u > 0.96 ? 60 : 0), a[2] + (b[2] - a[2]) * u + Math.sin(y) * w); const e = -slope * Math.PI / 360; const c = Math.cos(y / 2), s = Math.sin(y / 2), ce = Math.cos(e), se = Math.sin(e); q.set(c * se, s * ce, -s * se, c * ce); } });
  k.sign({ at: from(a, yaw, -1.2, 6.8, 3.4), rot: yaw + 180, size: [4.6, 3.2], text: 'HAY ONLY\n(OR MEOW)', fg: '#4a3b52', bg: '#ffd24a', border: '#4a3b52', double: true }); k.cyl(0.24, 4, flat(TIMBER, from(a, yaw, -1.3, 6.8, -0.4), { sides: 6 })); k.boostPad([146.3, ROUND[6][1] + 0.05, 57], back ? 180 : 0, { w: 6, l: 6, power: 0.8 });
  const at = (x: number, z: number): V3 => [x, ground(x, z), z]; // the way round: a track in the grass, trodden by everybody who did read the sign on the barn
  k.road(ROUND.map((p) => ({ p, w: 5.4 })), { mat: 'path', side: 'soil', thick: 1.2 });
  // a wall round the outside of the last bend, right up to the lift: whoever comes too fast slides along it onto the belt
  const bend = ([[127, 104], [129.4, 113], [133.6, 120.4], [140, 124.8], [147.4, 126], [153.4, 124.6], [158.6, 121]] as const).map(([x, z]) => ({ p: [x, YARD.y, z] as V3 })); k.sweep(bend, [[-0.45, -1], [-0.45, 1.5], [0.45, 1.5], [0.45, -1]], { mat: 'stone', caps: true });
  for (const [y0, y1] of [[9, 0], [0, 9]]) k.sweep(bend, [[0, y0], [0, y1]], { mat: 'stone', only: 'collision', surf: 'slick' });
  if (!back) { k.sign({ at: [118.4, ground(118.4, 12.4) + 3.4, 12.4], rot: 240, size: [6.4, 3], text: 'HAY LIFT\nROUND THE BACK', fg: '#4a3b52', bg: '#ffd24a', border: '#4a3b52', double: true }); k.cyl(0.24, 5, flat(TIMBER, [118.6, ground(118.4, 12.4) - 0.6, 12.5], { sides: 6 })); }
  // the hedge between the pond and the yard. From the bend one sees the lift, and it is not meant to be that easy
  const hedge = ([[112.6, 66], [116, 76], [117, 88], [116.4, 100], [113, 112], [109.6, 124], [112, 135], [124, 140], [138, 139], [150, 135]] as const).map(([x, z]): { p: V3 } => ({ p: at(x, z) })); k.sweep(hedge, [[-1.3, -1.6], [-1.1, 2.5], [-0.5, 3.3], [0.5, 3.3], [1.1, 2.5], [1.3, -1.6]], { mat: 'hedge', caps: true, solid: false }); for (const [y0, y1] of [[-1, 11], [11, -1]]) k.sweep(hedge, [[0, y0], [0, y1]], { mat: 'hedge', only: 'collision', surf: 'slick' });
  tractor(k, at(160, 124), -150, '#4f9a6a'); for (const [x, z, r] of [[133, 76, 30], [130.4, 72.4, 80], [123, 80, -60], [160, 112, 140]] as const) k.place(x % 2 ? 'hen' : 'hen2', { at: at(x, z), rot: r, scale: 1.25, solid: false });
  for (const [x, z, r] of [[122, 94, 20], [120, 98.6, 70], [124.4, 101, 130], [152, 128, 10], [164, 112, 60]] as const) k.place('bale', { at: at(x, z), rot: r, solid: false }); for (const [x, z] of [[126.6, 118], [131, 122.6], [128, 126]] as const) pig(k, at(x, z), x * 31); N.fenceRun(k, [at(122, 112), at(136, 128), at(124, 134), at(114, 122), at(122, 112)], { h: 1.7, color: CREAM }); S.sack(k, at(143.6, 128), { scale: 0.42 }); S.sack(k, at(146, 128.6), { scale: 0.42, rot: 50 }); k.spectator(at(140, 127.4), 200, { pose: 'sit' });
}

/** A pig in what a pig calls a bath. */
export function pig(k: TrackKit, at: V3, rot: number): void {
  k.cyl(3, 0.06, { mat: 'flat', tint: '#8a6248', at: [at[0], at[1] + 0.03, at[2]], sides: 14, solid: false }); k.deco(() => k.group({ at, rot }, () => { const { part } = shapes(k), P: Hex = '#ffb9b4'; part(P, 0.55, [0, 0.9, 0], [1.1, 1, 1.7]); part(P, 0.55, [0, 1.5, 1.6], [0.72, 0.68, 0.7]); part('#f08f92', 0.56, [0, 1.4, 2.3], [0.36, 0.28, 0.16]); for (const s of [-1, 1]) { part('#f08f92', 0.56, [s * 0.5, 2.1, 1.5], [0.24, 0.34, 0.1], [20, 0, -s * 24], 'flat', 6); part('#2a1f3d', 0.57, [s * 0.32, 1.72, 2.16], [0.08, 0.1, 0.06], undefined, 'flat', 5); } k.torus(0.26, 0.07, { mat: 'flat', tint: P, at: [0, 1.2, -1.75], seg: 9, sides: 4 }); }));
}
