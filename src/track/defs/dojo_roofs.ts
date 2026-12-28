// Shadowpaw Keep, up top: the castle cat's face over the gate, the long roof, the way through its head (in at one ear, out at the other), the moon tower.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { arc, polar } from './dojo_castle.ts';
import { castleRoof, CREAM, ease, gableRoof, GOLD, goldFish, kerb, lantern, mix, nobori, RED, sheet, slopes, stoneBase, Y } from './dojo_kit.ts';

type P2 = [number, number];
const AHEAD = new Vector3(0, 0, 1);

// ------------------------------------------------------------------------------------------------------ lines

/** Landing after the last drum, right turn, a long swoop, and a kick at the end that throws you at the ear. */
export const LONG_ROOF: { p: V3; w: number; bank?: number }[] = [
  { p: [-164, 34, 61], w: 8 }, { p: [-164, 34, 51], w: 8 }, { p: [-164, 34, 40], w: 7.5 }, ...arc(-138, 33, 26, 180, 270, 4, 33.8, 32.2).map((p, i) => ({ p, w: 7, bank: [4, 9, 10, 9, 4][i] })),
  { p: [-122, 29.8, 7], w: 6.5 }, { p: [-106, 27.2, 7], w: 6.5 }, { p: [-91, 26, 7], w: 6.5 }, { p: [-77, 26.7, 7], w: 6.5 }, { p: [-66, 28.2, 7], w: 6.5 }, { p: [-56.5, 30, 7], w: 6.5 }];
export const EAR_X = 38.5;
/** Out of the other ear, along the west wing, left up onto the moon tower and off its edge. */
export const MOON_ROAD: { p: V3; w: number; bank?: number }[] = [
  { p: [55.5, 26, 7], w: 7 }, { p: [68, 26, 7], w: 7 }, { p: [84, 26.4, 7], w: 6.8 }, { p: [98, 27.2, 7], w: 6.8 }, ...arc(108, -19, 26, 90, 0, 4, 28, 30.4).map((p, i) => ({ p, w: 7, bank: [-3, -8, -9, -8, -3][i] })), { p: [134, 31.2, -28], w: 7 }, { p: [134, 32.4, -36], w: 7 }];

/** A road along the crest of a roof: pale boards in the middle, tiles falling away on both sides (you can run on them), a gutter to catch you. */
export function ridgeRoad(k: TrackKit, pts: { p: V3; w: number; bank?: number }[], o: { out?: number; drop?: number; left?: number; right?: number; gap?: P2; deck?: { p: V3; w: number; bank?: number }[] } = {}): Road {
  const out = o.out ?? 9, drop = o.drop ?? 6; k.road(o.deck ?? pts, { mat: 'ridge', thick: 0.6, side: 'timber' }); const road = k.curve(pts, { step: 1.5 });
  for (const [side, on] of [[-1, o.left ?? 1], [1, o.right ?? 1]]) { // tiles run down the slope: turn the texture so that V climbs to the ridge
    const line = (w: number): P2[] => { const r: P2[] = [[side * (w + out), -drop], [side * (w + out * 0.55), -drop * 0.68], [side * (w - 0.1), -0.45]]; return side < 0 ? r : r.reverse(); };
    k.sweep(pts, (f) => line(f.w), { mat: 'tile', uvRot: side < 0 ? 90 : 270, surf: { type: 'soft', foot: 'tile' }, step: 2 });
    const parts = side < 0 && o.gap ? [road.frames.filter((f) => f.pos.x < o.gap![0]), road.frames.filter((f) => f.pos.x > o.gap![1])].map((F) => F.filter((_, i) => i % 5 === 0 || i === F.length - 1).map((f) => ({ p: f.pos.toArray() as V3, w: f.w }))) : [pts];
    for (const part of parts) k.sweep(part, (f) => { const x = side * (f.w + out), r: P2[] = [[x - side * 0.5, -drop - 0.3], [x - side * 0.4, -drop + on], [x + side * 0.5, -drop + on], [x + side * 0.6, -drop - 1.4], [x - side * 0.5, -drop - 1.4]]; return side > 0 ? r : r.reverse(); }, { mat: 'tileDark', smooth: false, step: 2 });
    k.sweep(pts, (f) => { const r: P2[] = [[side * (f.w + out), -drop - 1.2], [side * (f.w + 1), -drop * 0.55 - 1.4]]; return side > 0 ? r : r.reverse(); }, { mat: 'eave', step: 4, solid: false });
  }
  for (let s = 6; s < road.length - 3; s += 9) { const f = road.at(s); for (const q of [-1, 1]) { const p = f.pos.clone().addScaledVector(f.right, q * (f.w + 0.35)).addScaledVector(f.up, -0.3); k.box(0.7, 1, 5.4, { mat: 'tileDark', at: p.toArray() as V3, rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, solid: false }); } }
  return road;
}

// ------------------------------------------------------------------------------------------------------ the face

const circle = (x: number, y: number, r: number, n = 20): P2[] => Array.from({ length: n }, (_, i): P2 => [x + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2)]);
export const tri = (s: G.Shape, a: V3, b: V3, c: V3): void => { const u = new Vector3(...b).sub(new Vector3(...a)), v = new Vector3(...c).sub(new Vector3(...a)), n = u.cross(v).normalize(), i = s.p.length / 3; for (const p of [a, b, c]) G.vert(s, p[0], p[1], p[2], n.x, n.y, n.z, Math.abs(n.x) > 0.7 ? p[2] : p[0], p[1]); s.i.push(i, i + 1, i + 2); };
/** Upper lip of the castle: the shape of the gate. */
const LIP: P2[] = [[-10.5, 4], [-10.5, 9.4], [-7.6, 11.4], [-3.4, 11.6], [0, 10.4], [3.4, 11.6], [7.6, 11.4], [10.5, 9.4], [10.5, 4]];
const lip = (x: number): number => { const a = Math.abs(x); return a < 3.4 ? 10.4 + a * 0.353 : a < 7.6 ? 11.6 - (a - 3.4) * 0.048 : Math.max(9.4, 11.4 - (a - 7.6) * 0.69); };
export const EYE = { x: 13.5, y: 18.6, r: 5 } as const;

/** The castle is a black cat asleep with one eye open. The mouth is the gate, the eye is a window, the ears are tunnels. On the final lap it wakes up. The muzzle has two humps. */
const hump = (x: number): number => 2.1 * Math.abs(Math.sin((x / 17) * Math.PI)) ** 0.8, sill = (x: number): number => 13.3 + hump(x);
/** The gold rim of an eye is a funnel: nearly in is in. It is left out where the muzzle's roof leads right up to the eye. */
const RIM = { r: 8, z: -2.3, a0: -38, a1: 190 } as const, rimAt = (s: number, deg: number, r: number, z: number): V3 => [s * (EYE.x + r * Math.cos(deg * Math.PI / 180)), EYE.y + r * Math.sin(deg * Math.PI / 180), z];
/** Between its eyes the cat has a white blaze, and that is only cloth: whoever leaps at the face with a feather, or stands on the muzzle's roof, goes right through it into the hall.
 *  So there is one single opening from eye to eye, down to that roof. */
const BLAZE: V3[] = [[-5.1, 21.2, 14.4 + hump(5)], [-2.6, 26.2, 14.4 + hump(2.5)], [0, 28, 14.4], [2.6, 26.2, 14.4 + hump(2.5)], [5.1, 21.2, 14.4 + hump(5)]];
const eyeToEye = (): P2[] => {
  const h: P2[] = []; for (let x = 1.5; x < 13; x += 1.5) h.push([x, sill(x)]);
  for (let a = -90; a < 196; a += 8) { const [x, y] = rimAt(1, a, a > RIM.a0 ? EYE.r + 0.92 : EYE.r, 0); h.push([x, Math.max(y, sill(x))]); }
  h.push([5.2, 17.4], [5, 18.6], [5.1, 20.9], [2.4, 25.8]); return [[0, sill(0)], ...h, [0, 27.4], ...h.map(([x, y]): P2 => [-x, y]).reverse()];
};
function socket(k: TrackKit, s: number): void {
  const f = G.shape(), N = 30, at = (i: number, r: number, z: number) => rimAt(s, RIM.a0 + (RIM.a1 - RIM.a0) * (i / N), r, z), quad = (a: V3, b: V3, c: V3, d: V3) => (s > 0 ? G.quad(f, a, b, c, d) : G.quad(f, b, a, d, c));
  for (let i = 0; i < N; i++) { quad(at(i, EYE.r, 1), at(i + 1, EYE.r, 1), at(i + 1, RIM.r, RIM.z), at(i, RIM.r, RIM.z)); quad(at(i, RIM.r, RIM.z), at(i + 1, RIM.r, RIM.z), at(i + 1, RIM.r + 0.5, 0.1), at(i, RIM.r + 0.5, 0.1)); }
  for (const i of [0, N]) { const a = at(i, EYE.r, 1), b = at(i, RIM.r, RIM.z), c = at(i, RIM.r + 0.5, 0.1); tri(f, a, b, c); tri(f, a, c, b); }
  k.add(f, { mat: 'gold', surf: 'slick' }); k.tube(Array.from({ length: N + 1 }, (_, i) => at(i, RIM.r + 0.1, RIM.z)), 0.36, { mat: 'gold', sides: 6, step: 1, solid: false });
}

export function face(k: TrackKit): void {
  const half: P2[] = [[33, 4], [37, 10], [38.5, 19], [38.5, 27.5], [37.4, 38.6]], slit = (x: number, w: number, y0: number, y1: number, lean: number): P2[] => [[x - w / 2, y0], [x + w / 2, y0], [x + w * 0.35 + lean, y1], [x - w * 0.35 + lean, y1]];
  k.extrude([...half, ...half.map(([x, y]): P2 => [-x, y]).reverse(), ...LIP], 2, { mat: 'face', surf: 'slick', at: [0, 0, 1], holes: [eyeToEye(), slit(0, 2.6, 29.4, 36.4, 0), slit(6.5, 2.4, 30, 36.4, 1.4), slit(-6.5, 2.4, 30, 36.4, -1.4), slit(13, 2.2, 30.6, 36.2, 2.6), slit(-13, 2.2, 30.6, 36.2, -2.6)] });
  k.deco(() => {
    k.extrude([[20, 4], [21.8, 8.4], [18.4, 12.6], [8, 13.6], [-8, 13.6], [-18.4, 12.6], [-21.8, 8.4], [-20, 4], ...LIP], 0.3, { mat: 'muzzle', at: [0, 0, -0.15] });
    for (const x of [-6.2, 6.2]) k.cone(1, 2.7, { mat: 'muzzle', at: [x, 11.7, 0.9], rot: [180, 0, 0], sides: 7 });
    for (const s of [-1, 1]) { k.cyl(EYE.r + 0.1, 0.05, { mat: 'eye', at: [s * EYE.x, EYE.y, 1.5], rot: [-90, 0, 0], sides: 28 }); }
    for (const s of [-1, 1]) for (const y of [6, 8, 10]) k.ball(0.32, { mat: 'timber', at: [s * (13.6 + (y === 8 ? 1.4 : 0)), y, -0.4], seg: 6 }); // where whiskers would grow
  });
  for (const s of [-1, 1]) socket(k, s);
  k.deco(() => {
    for (let i = 0; i < 4; i++) { const [x0, y0, z0] = BLAZE[i], [x1, y1, z1] = BLAZE[i + 1]; k.cloth([x1 - 0.06, y1, -0.3], [x0 + 0.06, y0, -0.3], [x0 + 0.06, z0, -0.3], [x1 - 0.06, z1, -0.3], { mat: 'blaze', wave: 0.18, folds: 1, seg: 6 }); }
    for (const s of [-1, 1]) k.cloth([s * 5.2, 18.1, -0.3], [s * 8.1, 17.6, -0.3], [s * 7.9, 16.6, -0.3], [s * 5.2, 16, -0.3], { mat: 'blaze', wave: 0.15, folds: 1, seg: 4 });
    k.sign({ at: [0, 19.4, -0.62], rot: 180, size: [5.4, 5.4], icon: 'paw', fg: RED });
  });
  // it watches the racers
  k.mover('gaze', { solid: false, motion: (t, p, q) => { p.set(1.35 * Math.sin(t * 0.55) + 0.35 * Math.sin(t * 1.9), -0.55 + 0.35 * Math.sin(t * 0.8), 0); q.identity(); }, build: () => { for (const s of [-1, 1]) k.extrude(Array.from({ length: 24 }, (_, i): P2 => { const v = i < 12 ? i / 6 - 1 : 3 - i / 6; return [(i < 12 ? 1 : -1) * 1.75 * (1 - v * v) ** 0.8, v * 3.9]; }), 0.12, { mat: 'pupil', at: [s * EYE.x, EYE.y, 1.36], solid: false, surf: 'ghost' }); } });
  // the eyelid over its right eye: shut until the gong sounds
  k.mover('eyelid', { motion: (_t, p, q, c) => { p.set(-EYE.x, EYE.y + 11.5 * ease(c.finalT * 0.7 - 0.6), 0.75); q.identity(); }, build: () => {
    k.cyl(EYE.r - 0.05, 0.5, { mat: 'face', rot: [-90, 0, 0], sides: 24 }); k.tube(Array.from({ length: 9 }, (_, i): V3 => { const a = (200 + i * 17.5) * (Math.PI / 180); return [Math.cos(a) * 3.9, 1.6 + Math.sin(a) * 3.2, -0.55]; }), 0.42, { mat: 'gold', sides: 6, step: 1, solid: false });
  } });
  // muzzle roof: two humps with the nose between them. The porch is its moustache, and under it is the palate, which leads whoever leaps too early down through the gate
  const top = G.shape(), P = (dy: number) => (u: number, v: number): V3 => { const x = 17 - 34 * u; return [x, 11.6 + hump(x) + 2 * v + dy, -9.5 + 9.6 * v]; };
  sheet(top, 24, 2, P(0), (u, v) => [u * 34, v * 9.6]); k.add(top, { mat: 'cheek' });
  for (const [a, b, n, mat] of [[17, 12, 4, 'muzzle'], [12, -12, 17, 'pink'], [-12, -17, 4, 'muzzle']] as const) {
    const under = G.shape(); sheet(under, n, 1, (u, v) => { const x = mix(a, b, u), y = 10.9 + hump(x); return [x, mix(y + 2 * v, mix(y, lip(x) - 0.15, v), Math.min(1, Math.max(0, (13.5 - Math.abs(x)) / 3))), -9.5 + 9.4 * v]; }, (u, v) => [mix(a, b, u), v * 9.6], true); k.add(under, { mat, surf: 'slick' });
  }
 
  k.sweep(Array.from({ length: 25 }, (_, i) => { const p = P(0)(1 - i / 24, 0); return { p }; }), [[-0.35, 0.35], [0.35, 0.35], [0.35, -1.1], [-0.35, -1.1], [-0.35, 0.35]], { mat: 'lacquer', smooth: false, caps: true, step: 1.4 }); for (const x of [-16.4, 16.4]) k.cyl(0.7, 11.6, { mat: 'lacquer', at: [x, 0, -8.6], sides: 10 });
  k.ball(3.6, { mat: 'nose', at: [0, 13.2, -5.2], squash: 0.5, seg: 18 });
  { // it sits in a dip: whoever comes along the eaves runs up its flank as well. The flank ends where it meets the tiles, or it would come out through the palate
    const f = G.shape(), under = G.shape(), y = (r: number): number => 14.1 - (r - 3.1) * 0.95, rim = (a: number): number => { let r = 5.1; while (r > 3.3 && y(r) < 11.45 + hump(r * Math.sin(a)) + (4.3 - r * Math.cos(a)) / 4.8) r -= 0.05; return r; };
    const at = (a: number, r: number): V3 => [r * Math.sin(a), y(r), -5.2 - r * Math.cos(a)], turn = Math.PI * 2;
    sheet(f, 18, 1, (u, v) => at(u * turn, mix(rim(u * turn), 3.1, v)), (u, v) => [u * 24, v * 3], true); k.add(f, { mat: 'nose' });
    sheet(under, 4, 1, (u, v) => { const a = (u - 0.5) * turn / 4.5, p = at(a, rim(a)); return [p[0], mix(p[1], 11.7 + hump(p[0]), v), mix(p[2], -9.6, v)]; }, (u, v) => [u * 4, v]); k.add(under, { mat: 'nose', solid: false });
  }
  // ears: hollow right up to the tip and lined with pink, with the road running through them from side to side. Open so high that a leap with a feather goes in as well
  for (const s of [-1, 1]) k.group({ scale: [s, 1, 1] }, () => {
    const A: V3 = [EAR_X, 27.5, -0.35], B: V3 = [EAR_X, 27.5, 15.6], C: V3 = [13, 38.6, -0.35], D: V3 = [13, 38.6, 15.6], E: V3 = [34, 55, 7.6], f = G.shape(); tri(f, A, C, E); tri(f, D, B, E); tri(f, C, D, E); k.add(f, { mat: 'face', surf: 'slick' }); const skin = G.shape(); tri(skin, A, E, C); tri(skin, D, E, B); tri(skin, C, E, D); k.add(skin, { mat: 'pink', solid: false });
    const p = G.shape(); tri(p, [35, 39.6, 2.5], [18.5, 40.4, 0.5], [33.2, 51.2, 5.9]); k.add(p, { mat: 'innerear', solid: false });
    const arch: P2[] = [[-1.4, 0.4], [-13.8, 0.4], [-12.7, 5.6], [-11.7, 9.4], [-10.1, 15.4], [-7.6, 23], [-5.1, 15.4], [-3.5, 9.4], [-2.4, 5.6]], big = arch.map(([x, y]): P2 => [-7.6 + (x + 7.6) * 1.14, y < 1 ? -0.4 : y * 1.1]);
    k.group({ at: [EAR_X, 27.5, 0], rot: [-9.64, 90, 0] }, () => { k.extrude([[0.35, 0], [-15.6, 0], [-7.6, 27.9]], 0.7, { mat: 'face', surf: 'slick', holes: [arch], at: [0, 0, -0.35] }); k.extrude(big, 1.6, { mat: 'pink', holes: [arch.map(([x, y]): P2 => [x, y + 0.02])], at: [0, 0, 0.3], solid: false }); });
    k.box(1, 24, 14, { mat: 'face', at: [37.4, 4, 8] });
    if (s < 0) for (const [q, side] of [[-4.4, [0, 8, 7, 6, 5]], [4.4, [1, 2, 3, 4, 5]]] as const) { const g = G.shape(), rim = side.map((i): V3 => [38.8 - 0.1675 * arch[i][1], 27.5 + 0.986 * arch[i][1], -arch[i][0]]), far = rim.map(([x, y, z]): V3 => [x + 17.5, y, z + q]); for (let i = 1; i < rim.length; i++) G.quad(g, rim[i - 1], far[i - 1], far[i], rim[i]); k.add(g, { mat: '', only: 'collision', surf: 'slick' }); } // nobody sees it, everybody needs it: a leap a little off the line is turned into the ear
  });
  gableRoof(k, { at: [0, 38.3, 7.6], rot: 90, w: 19, d: 27, h: 4, over: 0.6, board: 'tileDark', gable: 'face' });
}

/** Inside the head. There is a mouse in a wheel, and a thought. */
export function attic(k: TrackKit): void {
  k.box(77, 1, 14, { mat: 'boards', at: [0, Y.attic - 1, 8], uvRot: 90 }); k.box(27, 0.8, 14, { mat: 'panel', at: [0, 38.4, 8], surf: 'slick' }); k.wall([37.6, 15.2], [-37.6, 15.2], { mat: 'wall', h: 12, t: 0.8, y: 27 }); k.box(77, 0.05, 10.6, { mat: 'hinoki', at: [0, Y.attic, 7.4], solid: false, world: true, id: 0.61 });
  for (let x = -30; x <= 30; x += 12) { if (Math.abs(x) < 20) k.box(0.8, 0.9, 14, { mat: 'timber', at: [x, 37.4, 8], solid: false }); k.box(0.7, 10, 0.7, { mat: 'timber', at: [x, 28, 14.6], solid: false }); }
  k.mover('mousewheel', { solid: false, motion: (t, p, q) => { p.set(0, 31.4, 13.4); q.setFromAxisAngle(AHEAD, t * 3.4); }, build: () => { k.torus(2.8, 0.2, { mat: 'gold', rot: [90, 0, 0], sides: 6, seg: 24, at: [0, 0, -0.7] }); k.torus(2.8, 0.2, { mat: 'gold', rot: [90, 0, 0], sides: 6, seg: 24, at: [0, 0, 0.7] }); for (let i = 0; i < 16; i++) k.box(0.18, 0.18, 1.5, { mat: 'timberLight', at: [Math.cos(i * 0.3927) * 2.8, Math.sin(i * 0.3927) * 2.8, 0], }); for (const a of [0, 60, 120]) k.box(0.2, 5.6, 0.2, { mat: 'gold', at: [Math.sin(a * 0.01745) * 2.8, -Math.cos(a * 0.01745) * 2.8, 0.7], rot: [0, 0, a] }); } });
  k.mover('mouse', { solid: false, motion: (t, p, q) => { p.set(0.25 * Math.sin(t * 9), 29.05 + 0.08 * Math.abs(Math.sin(t * 17)), 13.4); q.identity(); }, build: () => { k.ball(0.62, { mat: 'mouse', at: [0, 0.5, 0], squash: 0.8, seg: 10 }); k.ball(0.4, { mat: 'mouse', at: [-0.65, 0.72, 0], seg: 8 }); for (const z of [-0.26, 0.26]) k.cyl(0.24, 0.1, { mat: 'pink', at: [-0.62, 1.05, z], rot: [90, 0, 0], sides: 8 }); k.tube([[0.5, 0.4, 0], [1.2, 0.8, 0], [1.9, 0.5, 0]], 0.07, { mat: 'pink', sides: 4 }); } });
  k.sign({ at: [-12, 33.4, 14.7], rot: 180, size: [8, 5.6], icon: 'fish', shape: 'cloud', fg: '#3d6596', bg: CREAM }); for (const [x, y, s] of [[-7, 31.6, 1], [-5.2, 30.8, 0.6]]) k.sign({ at: [x, y, 14.7], rot: 180, size: [s, s], text: ' ', shape: 'circle', fg: RED, bg: CREAM });
  for (const x of [-24, 0, 24]) { lantern(k, [x * 0.75, 37.6, 11.4], 1.1, true); k.light([x, 34, 8], '#ffc27a', { intensity: 1.3, radius: 22 }); }
}

// ------------------------------------------------------------------------------------------------------ roofs

/** The south wing under the long roof, from the drum tower to the cat's right ear. */
export function longRoof(k: TrackKit, slide = false): void {
  ridgeRoad(k, LONG_ROOF.slice(4), { left: 1.6, right: 1.6, gap: [-90, -58], deck: LONG_ROOF }); kerb(k, LONG_ROOF.slice(0, 5), 'lacquer', 0.5, 0.5, slide ? [1] : [-1, 1]); if (slide) kerb(k, [LONG_ROOF[0], { p: [-164, 34, 46.6], w: 7.9 }], 'lacquer', 0.5, 0.5, [-1]); // the slide leaves through the gap
  // body of the drum tower under the landing, and a parapet round the outside of the turn
  k.box(24, 1, 25, { mat: 'boards', at: [-164, 32.6, 48.6] }); const top = slide ? 28.4 : 31 /* the slide leaves over it */; k.wall([-176, 71], [-176, 24], { mat: 'panel', h: top, t: 1, y: 4, only: 'collision' }); k.wall([-176, 71], [-176, 24], { mat: 'panel', h: top, t: 0.9, y: 4, only: 'visual' }); /* its end is inside the wall of the tower */ k.wall([-152, 40], [-152, 62], { mat: 'plaster', h: 29, t: 1, y: 4 }); if (!slide) k.box(0.8, 2.2, 25, { mat: 'lacquerDark', at: [-175.4, 33.4, 48.6], surf: 'slick' }); k.box(0.8, 1, 15, { mat: 'lacquerDark', at: [-152.6, 33.4, 53.6] });
  k.sweep(arc(-138, 33, 26 + 16.4, 178, 262, 8, 27.6, 26).map((p) => ({ p })), [[-0.5, 3.4], [0.5, 3.4], [0.5, -26], [-0.5, -26], [-0.5, 3.4]], { mat: 'plaster', smooth: false, surf: 'slick', step: 3 });
  for (let i = 0; i < 5; i++) { const a = 186 + i * 19, p = polar(-138, 33, 42.4, a, 24.6); nobori(k, p, (Math.atan2(138 + p[0], p[2] - 33) * 180) / Math.PI + 180 - 45, i, 1.25); }
  // the wing itself
  k.box(98, 15, 12, { mat: 'plaster', at: [-104, 4, 7], world: true }); k.box(98.4, 7, 12.6, { mat: 'panel', at: [-104, 4, 7], world: true }); stoneBase(k, [-104, -26, 7], 99, 13, 30, 9);
  for (const s of [-1, 1]) goldFish(k, [-57.6, 28.6, 7 + s * 8.6], s > 0 ? 0 : 180, 1.9); // a pair of golden carp where the roof throws you at the ear
  k.deco(() => { for (let x = -146; x < -58; x += 11) for (const s of [-1, 1]) k.box(4, 3.6, 0.4, { mat: 'lamp', at: [x, 12.4, 7 + s * 6.05] }); });
}

/** The kitchen beside the long roof: the hot air that lifts the kite comes out of its chimneys, and its roof catches whoever comes off the string. */
export function kitchen(k: TrackKit): void {
  const cx = -90, cz = 40, w = 120; gableRoof(k, { at: [cx, 21.2, cz], rot: 90, w: 36, d: w, h: 6.2, over: 1.4, sag: 0.12, solid: true }); stoneBase(k, [cx, -7, cz], w - 7, 28, 11.4, 3);
  k.box(w - 8, 17, 27, { mat: 'plaster', at: [cx, 4.2, cz], only: 'collision' }); k.box(w - 7.6, 7, 27.4, { mat: 'panel', at: [cx, 4.2, cz], only: 'collision' });
  k.box(w - 8.6, 17, 27, { mat: 'plaster', at: [cx - 0.3, 4.2, cz], world: true, only: 'visual' }); k.box(w - 8.2, 7, 27.4, { mat: 'panel', at: [cx - 0.3, 4.2, cz], world: true, only: 'visual' }); // the picture ends inside the wall of the secret way
  k.deco(() => { for (let x = -142.2; x < -40; x += 9.4) k.box(4.6, 3.8, 0.4, { mat: 'lamp', at: [x, 13, cz + 13.6] }); });
  // chimneys: little roofs on stilts, as on every castle kitchen
  k.prop('smoke', () => { k.box(8, 5, 7, { mat: 'panel', at: [0, -1.4, 0] }); for (const x of [-3.4, 3.4]) for (const z of [-2.9, 2.9]) k.box(0.7, 3.4, 0.7, { mat: 'timber', at: [x, 3.6, z], solid: false }); k.box(6.4, 0.2, 5.4, { mat: 'lamp', at: [0, 3.62, 0], solid: false }); k.add(slopes(G.shape(), 11, 10, 3.4, 0.4, 3, { sag: 0.4, lift: 0.7, nu: 4, nv: 3 }), { mat: 'tile', at: [0, 6.8, 0] }); k.box(4.4, 0.9, 1, { mat: 'tileDark', at: [0, 9.5, 0], solid: false }); });
  for (const x of [-113, -98]) k.place('smoke', { at: [x, 26.4, cz] });
}

/** A lower roof along the east side of the hall: it closes the castle on the outside, and nobody who slides off the big roof is lost. */
export function sideRoof(k: TrackKit): void {
  const z0 = 15.6, z1 = 122, f = G.shape(), b = G.shape(), P = (dy: number) => (u: number, v: number): V3 => [47 - 24.4 * v, 18 + 7.4 * (v - 0.12 * v * (1 - v)) + dy, z1 + (z0 - z1) * u];
  sheet(f, 2, 3, P(0), (u, v) => [u * 106, v * 25.5]); sheet(b, 2, 3, P(-0.8), (u, v) => [u * 106, v * 25.5], true); k.add(f, { mat: 'tile', surf: { type: 'soft', foot: 'tile' } }); k.add(b, { mat: 'eave', solid: false });
  k.box(0.9, 2.6, z1 - z0, { mat: 'tileDark', at: [46.7, 16.8, (z0 + z1) / 2] }); k.wall([44.4, z0], [44.4, z1], { mat: 'plaster', h: 14.6, t: 1, y: 4 }); k.box(1.6, 5, z1 - z0, { mat: 'panel', at: [44.4, 4, (z0 + z1) / 2], world: true });
  for (const z of [z0, z1]) { k.extrude([[23, 4], [44.8, 4], [44.8, 17.6], [23, 24.6]], 0.8, { mat: 'plaster', at: [0, 0, z], only: 'collision' }); k.extrude([[23.4, 4], [44.8, 4], [44.8, 17.6], [23.4, 24.47]], 0.8, { mat: 'plaster', at: [0, 0, z], only: 'visual' }); } // must not show through the paper wall of the hall
}

/** Where the big roof, the wings and the head meet. Whoever loses the kite's string runs on from here: tiles over the yard on the right, and on the left a gangway across the gap to the west wing. */
export function valleys(k: TrackKit): void {
  const f = G.shape(), b = G.shape(), P = (dy: number) => (u: number, v: number): V3 => [-26 - 31 * u, 22.3 - 0.9 * v + dy, 14.8 + 7.7 * v]; sheet(f, 3, 1, P(0), (u, v) => [u * 31, v * 7.7]); sheet(b, 3, 1, P(-0.7), (u, v) => [u * 31, v * 7.7], true); k.add(f, { mat: 'tile', surf: { type: 'soft', foot: 'tile' } }); k.add(b, { mat: 'eave' });
  k.wall([27.6, 15.3], [38, 15.3], { mat: 'face', h: 11.4, t: 0.7, y: 16 }); k.wall([38, 15.3], [47, 15.3], { mat: 'panel', h: 6.5, t: 0.7, y: 16 }); // no slit behind the head
  k.road(GANGWAY, { mat: 'ridge', thick: 0.6, side: 'timber' }); kerb(k, GANGWAY.slice(2), 'lacquer', 0.4, 0.4);
  k.deco(() => { for (const z of [16.6, 21.4]) { k.cyl(0.3, 6, { mat: 'timber', at: [43.6, 18, z], sides: 6 }); k.tube([[45, 11, z], [52, 24.7, z - 2.2]], 0.3, { mat: 'timber', sides: 6, straight: true, step: 30 }); } });
  k.kibble([[54, 26.8, 16.2], [68, 27.2, 10.4]], 3);
}
const GANGWAY: { p: V3; w: number }[] = [{ p: [29.6, 23.2, 21.2], w: 3.9 }, { p: [35, 23.4, 20.8], w: 3.5 }, { p: [44, 24.4, 19], w: 3.1 }, { p: [52, 25.4, 16.9], w: 3.1 }, { p: [60, 26.06, 14.2], w: 3.1 }];

/** The crest of the paper corridor's roof. It hangs down over the door like a tongue, higher than a cat can leap without a feather, and sticks out over the corner like a springboard. */
export const CREST: { p: V3; w: number }[] = [{ p: [-56.5, 14.8, 187.6], w: 4.6 }, { p: [-63, 18.3, 188], w: 4.2 }, { p: [-70, 22, 188.7], w: 3.8 }, { p: [-77, 25.2, 189.3], w: 3.6 }, { p: [-84, 26.2, 189.6], w: 3.6 }, { p: [-103, 26.2, 189.6], w: 3.6 }, ...arc(-122, 165.6, 24, 90, 149, 4).map((p, i) => ({ p: [p[0], [26.2, 26, 25.5, 24.4, 23.1][i], p[2]] as V3, w: 3.6 })), { p: [-144.7, 22.4, 174.6], w: 3.6 }];
/** One white feather, about 5 high. */
const FEATHER: P2[] = [[-1.75, -2.5], [-1.4, -2.55], [-0.95, -1.55], [-0.2, -1.6], [0.5, -1.1], [0.25, -0.95], [1.1, -0.4], [0.8, -0.2], [1.5, 0.5], [1.2, 0.65], [1.7, 1.5], [1.55, 2.35], [0.8, 2.2], [0, 1.65], [0.1, 1.4], [-0.55, 1], [-0.4, 0.75], [-1, 0.2], [-0.8, -0.05], [-1.2, -0.7], [-1.15, -1.3]];

/** Over the paper corridor: a hipped roof with a road along its crest, and a gutter so that nobody rolls off into the moat. Somebody is fishing up there. */
export function paperRoof(k: TrackKit): void {
  const z = 189.6; castleRoof(k, { at: [-110.1, 18, z], rot: 90, w: 38, d: 93.8, h: 7, cut: 13.8, lift: 1.2, sag: 0.3, ridge: false });
  for (const s of [-1, 1]) k.box(82, 1.3, 0.6, { mat: 'tileDark', at: [-110.1, 18, z + s * 18.8] }); k.box(3.6, 1.5, 1.5, { mat: 'tileDark', at: [-142.8, 24.5, z] }); goldFish(k, [-143.2, 25.9, z], -90);
  k.road(CREST, { mat: 'ridge', thick: 0.6, side: 'timber' }); kerb(k, CREST.slice(2), 'lacquer', 0.4, 0.4); for (const s of [-1, 1]) goldFish(k, [-77, 22.8, z + s * 5.8], 90, 1.1);
  const c = k.curve(CREST, { step: 1 }); k.deco(() => { for (let s = c.length - 26; s < c.length - 1; s += 5) for (const q of [-3.2, 3.2]) { const p = c.at(s).pos.clone().addScaledVector(c.at(s).right, q); k.cyl(0.32, 6.4, { mat: 'timber', at: [p.x, p.y - 6.9, p.z], sides: 6 }); } });
  // a red beam across the way out of the theatre carries the tongue, and the sign that says how to get up there
  k.box(27, 1.3, 1.2, { mat: 'lacquer', at: [-62.7, 14.5, 183.4], rot: -54 }); k.sign({ at: [-63.4, 18.4, 180.2], rot: 90, size: [5.6, 5.6], text: ' ', shape: 'circle', fg: GOLD, bg: '#22406b', border: GOLD }); k.group({ at: [-62.9, 18.4, 180.2], rot: 90, scale: 0.88 }, () => k.extrude(FEATHER, 0.2, { mat: 'feather', solid: false }));
  k.deco(() => { k.spectator([-110, 19.3, 171.3], 180, { pose: 'sit', coat: 5 }); k.tube([[-110.6, 20.8, 170.6], [-110.4, 23, 167], [-110, 24.4, 163]], 0.12, { mat: 'timberLight', sides: 5 }); k.tube([[-110, 24.4, 163], [-110, 6, 163]], 0.05, { mat: 'muzzle', sides: 4, straight: true, step: 30 }); k.group({ at: [-110, 4.4, 163], rot: 20, scale: 1.3 }, () => { k.box(2, 0.3, 1, { mat: 'timberLight', at: [0, 1, 0] }); for (const x of [-0.5, 0.5]) k.box(0.25, 0.7, 1, { mat: 'timberLight', at: [x, 0.35, 0] }); }); }); // he has caught a sandal
}

/** West wing, from the left ear to the moon tower; and the tower, with nothing at its far edge but air. */
export function moonTower(k: TrackKit): void {
  ridgeRoad(k, MOON_ROAD.slice(0, 5), { left: 1.6, right: 1.6, deck: MOON_ROAD }); kerb(k, MOON_ROAD.slice(4), 'lacquer', 0.45, 0.5);
  k.box(54, 14, 12, { mat: 'plaster', at: [80, 4, 7], world: true }); k.box(54.4, 7, 12.6, { mat: 'panel', at: [80, 4, 7], world: true }); stoneBase(k, [80, -10, 7], 55, 13, 14, 4);
  const cx = 130, cz = -9; stoneBase(k, [cx, -10, cz], 38, 46, 16, 7); k.box(37, 9, 45, { mat: 'panel', at: [cx, 6, cz], world: true }); k.box(36.4, 12, 44.4, { mat: 'plaster', at: [cx, 14, cz], world: true });
  castleRoof(k, { at: [cx, 24.2, cz], w: 48, d: 58, h: 3, cut: 8, sag: 0.2, lift: 2.4, ridge: false }); k.box(37.6, 1.6, 45.6, { mat: 'boards', at: [cx, 25.6, cz], world: true });
  // rail round the outside of the bend; open at the edge
  k.sweep([[100, 27.4, 15.2], ...arc(108, -19, 34.2, 90, 0, 6, 28, 30.4), [142.2, 31, -34]].map((p) => ({ p: p as V3 })), [[-0.35, 2.4], [0.35, 2.4], [0.35, -1.2], [-0.35, -1.2], [-0.35, 2.4]], { mat: 'lacquer', smooth: false, surf: 'slick', step: 3 });
  for (const [x, z] of [[122, -34], [146, -34]]) { k.cyl(0.8, 14, { mat: 'timber', at: [x, 27, z], sides: 8 }); }
  // lanterns on tall posts, leaning in over the bend
  for (const a of [82, 58, 34, 10]) { const b = polar(108, -19, 35.2, a, 26), t = polar(108, -19, 31.4, a, 39.4), m = polar(108, -19, 34.6, a, 38.4); k.cyl(0.42, 12, { mat: 'timber', at: b, sides: 7, solid: false }); k.tube([[b[0], 37.4, b[2]], m, [mix(m[0], t[0], 0.5), 39.7, mix(m[2], t[2], 0.5)], t], 0.26, { mat: 'timber', sides: 6, step: 1.4, solid: false }); lantern(k, [t[0], 39.3, t[2]], 1.3, a === 58 || a === 10); }
}

