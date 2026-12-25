// WASHDAY HEIGHTS, part 5: everything beyond the race. Hill with olive terraces, the rest of the town, cliffs, the sea and what swims on it.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CLAY, CREAM, IRON, LEMON, MINT, OCHRE, PEACH, RED, ROSE, SKY, WHITE, flat, house, type Span } from './washday_town.ts';

export const SEA = -46;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** The hill the town stands on: rises away from the sea, ends in cliffs in the south and in the east. */
export function ground(x: number, z: number): number {
  const slope = -54 + 0.32 * (z + 45), hills = 13 * Math.sin(x * 0.019 + 1) * Math.sin(z * 0.017 + 0.6) + 5 * Math.sin(x * 0.041 + z * 0.03), out = Math.max(smooth(-165, -250, x), smooth(255, 330, z));
  const east = smooth(66, 190, x + Math.sin(z * 0.03) * 14), west = smooth(-190, -330, x), shore = smooth(-60, 20, z + Math.sin(x * 0.02) * 16);
  return (slope + hills * out + west * 24 * smooth(0, 160, z) + 46 * smooth(300, 520, z) * smooth(260, -100, x)) * shore + (SEA - 12) * (1 - shore) - east * (slope - SEA + 14);
}

export function land(k: TrackKit): void {
  k.quad([-2400, SEA, 2400], [2400, SEA, 2400], [2400, SEA, -2400], [-2400, SEA, -2400], { mat: 'sea', solid: false });
  k.terrain(-560, -70, 300, 620, 14, (x, z) => (x > -34 && x < 60 && z > 168 && z < 250 ? Math.min(ground(x, z), 46) : ground(x, z)), { mat: 'country' }); // stays below the square of the tower
  groves(k); uptown(k); horizon(k);
}

/** Olive trees along the terraces, cypresses along the road to the monastery. Cheap ones: there are hundreds. */
function groves(k: TrackKit): void {
  k.prop('olive far', () => { k.cone(0.55, 4.6, { mat: 'bark', at: [0, 0, 0], sides: 3 }); k.ball(3.2, { mat: 'leaf', at: [0.5, 5, 0], seg: 6, scale: [1.15, 0.72, 1] }); k.ball(2.3, { mat: 'leaf', at: [-2, 4.3, 0.8], seg: 5, scale: [1.1, 0.7, 1], tint: '#d8e0c4' }); });
  k.prop('cypress far', () => { k.lathe([[0.5, 0], [0.5, 1.2], [1.9, 2], [2.1, 6], [1.3, 13], [0, 18]], { mat: 'leaf', tint: '#4f7f62', sides: 7, at: [0, 0, 0] }); });
  const free = (x: number, z: number) => !(x > -178 && x < 80 && z < 256) && !(x > 40 && z < 210) && z > 40, r = k.rng;
  for (let z = 56; z < 560; z += 15) for (let x = -520; x < 110; x += 15) { const X = x + r.range(-5, 5), Z = z + r.range(-4, 4), y = ground(X, Z); if (!free(X, Z) || y < SEA + 8 || r.next() < 0.42 + 0.4 * smooth(330, 540, Z) + 0.3 * Math.sin(X * 0.021) * Math.sin(Z * 0.025)) continue;
    if (Math.abs(ground(X + 4, Z) - ground(X - 4, Z)) + Math.abs(ground(X, Z + 4) - ground(X, Z - 4)) > 7) continue; k.place('olive far', { at: [X, y - 0.4, Z], rot: r.range(0, 360), scale: r.range(0.85, 1.35), solid: false }); }
  // the avenue, and the monastery at the end of it (closed on washdays)
  for (let i = 0; i < 26; i++) { const t = i / 25, x = -178 - 40 * Math.sin(t * 2.6) + t * 96, z = 262 + t * 232; for (const q of [-5, 5]) k.place('cypress far', { at: [x + q, ground(x + q, z) - 0.6, z + q * 0.3], rot: i * 40, scale: 0.9 + 0.25 * Math.sin(i * 2.1 + q), solid: false }); }
  k.group({ at: [-80, ground(-80, 512) - 3, 512], rot: 176 }, () => k.deco(() => { house(k, [-34, 34], [-10, 10], [0, 26], { tint: CREAM, roof: 'x', rise: 6 }); house(k, [-46, -34], [-13, 13], [0, 20], { tint: OCHRE, roof: 'z', rise: 4 }); house(k, [34, 46], [-13, 13], [0, 20], { tint: OCHRE, roof: 'z', rise: 4 }); k.box(11, 50, 11, { mat: 'wall', tint: WHITE, at: [0, 0, 6] }); k.cone(8.6, 13, { mat: 'tile', at: [0, 50, 6], sides: 4, rot: 45 }); }));
}

/** The rest of the town climbs the hill on both sides of the race. */
function uptown(k: TrackKit): void {
  const tints: Hex[] = [OCHRE, WHITE, PEACH, ROSE, LEMON, MINT, CREAM, SKY], r = k.rng;
  const home = (x: number, z: number, w: number, d: number, h: number, i: number) => { const y = Math.min(ground(x - w / 2, z - d / 2), ground(x + w / 2, z - d / 2)) - 2, b = ground(x, z) + 3; k.deco(() => house(k, [x - w / 2, x + w / 2], [z - d / 2, z + d / 2], [y, b + h], { tint: tints[i % 8], mat: i % 2 ? 'facade' : 'facadeB', roof: i % 5 === 3 ? 'flat' : i % 3 ? 'x' : 'z', rise: 3.6, foot: b })); };
  let i = 0; for (let row = 0; row < 9; row++) for (let c = 0; c < 5; c++) { const x = -196 - c * 27 - r.range(0, 7) - (row % 2) * 9, z = 34 + row * 25 + r.range(-3, 3); if (r.next() < 0.16 + c * 0.12) { i++; continue; } home(x, z, r.range(15, 22), r.range(13, 18), r.range(9, 19), i++); } // west
  for (let row = 0; row < 6; row++) for (let c = 0; c < 2; c++) { const x = 74 + c * 25 + r.range(-2, 2) - row * 2, z = 86 + row * 24 + r.range(-3, 3); if (z > 100 && z < 118 && x < 80) { i++; continue; } if (r.next() < 0.12) { i++; continue; } home(x, z, r.range(15, 20), r.range(13, 18), r.range(8, 14), i++); } // east, down to the cliff
  for (let c = 0; c < 9; c++) { const x = -160 + c * 24 + r.range(-3, 3), z = 268 + 9 * Math.sin(c * 1.7); if (c === 2) { i++; continue; } home(x, z, r.range(15, 20), r.range(13, 17), r.range(8, 13), i++); } // behind the ridge
}

/** Islands, sails, a ferry that is late, and a volcano that has only just lit up. */
function horizon(k: TrackKit): void { k.deco(() => {
  const isle = (x: number, z: number, pts: [number, number][], tint: Hex, sx = 1.6) => k.lathe(pts, { mat: 'far', tint, at: [x, SEA - 4, z], sides: 14, scale: [sx, 1, 1] });
  isle(1500, -1180, [[430, 0], [330, 60], [210, 150], [90, 285], [62, 300], [40, 286], [0, 280]], '#a8bfe0', 1.5); isle(1900, -300, [[300, 0], [230, 50], [90, 110], [0, 124]], '#b8cdea', 2.2); isle(-1300, -1250, [[380, 0], [300, 70], [150, 120], [0, 134]], '#b4c9e8', 2); isle(1450, 900, [[520, 0], [400, 110], [200, 190], [0, 210]], '#b3cbd8', 1.6);
  for (let i = 0; i < 9; i++) k.ball(30 + i * 11, { mat: 'far', tint: i % 2 ? '#f6f1fa' : '#fffcf6', at: [1500 + i * i * 9, 268 + i * 34, -1180 + i * i * 7 + (i % 2) * 20], seg: 12 }); // its pipe
  for (const [x, z, h, w] of [[250, -330, 74, 22], [292, -372, 52, 17], [214, -388, 36, 14]]) k.lathe([[w * 1.25, 0], [w, h * 0.3], [w * 0.9, h * 0.62], [w * 0.5, h * 0.92], [0, h]], { mat: 'cliff', at: [x, SEA - 3, z], sides: 9, rot: x }); // the three rocks everybody photographs
  // lighthouse on the point, west of the square
  k.lathe([[24, 0], [19, 12], [9, 18], [0, 19]], { mat: 'cliff', at: [-150, SEA - 4, -96], sides: 10 }); k.group({ at: [-150, SEA + 14, -96] }, () => { for (let i = 0; i < 5; i++) k.cyl(6.4 - i * 0.6, 9, { mat: 'paint', tint: i % 2 ? RED : WHITE, at: [0, i * 9, 0], r2: 5.8 - i * 0.6, sides: 16 }); k.cyl(5, 1, flat(WHITE, [0, 45, 0], {})); k.cyl(2.6, 5, { mat: 'lamp', at: [0, 46, 0], sides: 10 }); k.cone(4, 4, flat(RED, [0, 51, 0])); });
}); 
  const sails: [number, number, Hex, number][] = [[-60, -210, WHITE, 0.9], [120, -260, RED, 1.1], [30, -420, YELLOWISH, 1.2], [420, -210, WHITE, 1.2], [-300, -330, CLAY, 1.3], [620, -520, WHITE, 1.6], [300, 60, WHITE, 1], [380, 190, RED, 1.2]];
  sails.forEach(([x, z, c, s], i) => k.mover(`sail${i}`, { solid: false, motion: (t, p, q) => { const a = 0.05 * Math.sin(t * 0.8 + i), yaw = 0.6 + i * 1.3; p.set(x + Math.sin(yaw) * Math.sin(t * 0.03 + i) * 40, SEA + 0.4 * Math.sin(t * 0.9 + i * 2), z + Math.cos(yaw) * Math.sin(t * 0.03 + i) * 40); q.set(0, Math.sin(yaw / 2) * Math.cos(a), Math.cos(yaw / 2) * Math.sin(a), Math.cos(yaw / 2)); }, build: () => boat(k, c, s) }));
}
const YELLOWISH: Hex = '#ffd66b';
function boat(k: TrackKit, c: Hex, s: number): void {
  k.group({ at: [0, 0, 0], scale: s }, () => { k.lathe([[0, -1], [2.4, 0], [3, 2.2]], { mat: 'paint', tint: WHITE, at: [0, 0, 0], sides: 10, scale: [1, 1, 2.6] }); k.cyl(3, 0.2, { mat: 'wood', at: [0, 1.9, 0], sides: 10, scale: [1, 1, 2.6] }); k.cyl(0.2, 17, { mat: 'wood', at: [0, 2, 0.6], sides: 6 });
    const tri = (a: V3, b: V3, d: V3, tint: Hex) => { k.quad(a, b, d, d, { mat: 'feather', tint }); }; tri([0, 3.4, 0], [0, 4, -7], [0, 18.4, 0.4], c); tri([0, 3.4, 1.2], [0, 17, 0.8], [0, 3, 7.6], WHITE); });
}
export type { Span };
