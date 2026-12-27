// TOMB OF BASTET: the big jokes. The procession of servants, the judges with their score cards, three jars for cats and one for a dog, the mirrors, the curse, and two vast and trunkless legs of stone.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CARN, CREAM, GOLD, INKY, LAPIS, LINEN, TURQ, paint } from './tomb_look.ts';
import * as P from './tomb_plan.ts';

const { F } = P; type Q = [number, number];
const SKIN = ['#a4552f', '#c27a45', '#8b4426'];

/** A flat figure on a wall: outline, colour, how far it stands out. */
export const flat = (k: TrackKit, pts: Q[], tint: string, z = 0, t = 0.22): void => { k.extrude(pts, t, { ...paint(tint, [0, 0, z]), id: 0.3 + z * 0.37 }); };
export const line = (k: TrackKit, pts: V3[], r: number, tint: string): void => { k.tube(pts, r, { ...paint(tint, [0, 0, 0]), sides: 5 }); };

type Gift = 'fish' | 'cushion' | 'milk' | 'yarn' | 'wand' | 'box' | 'bowl' | 'scoop' | 'fan' | 'horror';

/** One servant in profile, walking toward +x, 11.4 high; every one of them carries something for the cat. */
export function servant(k: TrackKit, x: number, y: number, s: number, i: number, gift: Gift): void {
  const skin = SKIN[i % 3], step = i & 1 ? 0.35 : 0; k.group({ at: [x, y, 0], scale: s }, () => {
    flat(k, [[-0.9, 5], [0.2, 5], [-1.2 - step, 0.55], [-0.4 - step, 0.4], [-0.3 - step, 0], [-2.3 - step, 0], [-2.2 - step, 0.6]], skin, 0); flat(k, [[-0.2, 5], [1, 5], [2 + step, 0.6], [3 + step, 0.4], [3.1 + step, 0], [1.2 + step, 0], [1.1 + step, 0.6]], skin, 0.12);
    flat(k, [[-1, 6.1], [1, 6.1], [2.2, 3.2], [1, 2.8], [-1.6, 2.8]], LINEN, 0.24); flat(k, [[-1.05, 6.35], [1.05, 6.35], [1.05, 5.85], [-1.05, 5.85]], GOLD, 0.34);
    flat(k, [[-0.85, 6.2], [0.85, 6.2], [1.75, 8.4], [1.2, 8.8], [0.42, 8.9], [0.42, 9.3], [-0.42, 9.3], [-0.42, 8.9], [-1.2, 8.8], [-1.75, 8.4]], skin, 0.16); flat(k, [[-1.25, 8.85], [1.25, 8.85], [0.75, 7.9], [-0.75, 7.9]], [TURQ, CARN, GOLD][i % 3], 0.3);
    flat(k, [[-0.35, 9.1], [0.45, 9.1], [0.8, 9.35], [1, 9.55], [0.95, 9.75], [1.3, 9.95], [0.95, 10.25], [0.9, 10.7], [0.2, 11], [-0.5, 10.8]], skin, 0.2); flat(k, [[-1.15, 8.7], [-0.35, 8.7], [-0.2, 9.9], [0.25, 10.35], [0.98, 10.55], [0.75, 11.15], [0, 11.4], [-0.75, 11.15], [-1.15, 10.4]], INKY, 0.34); k.ball(0.17, { ...paint(INKY, [0.62, 10.18, 0.4]), seg: 6 });
    if (gift === 'horror') { line(k, [[1.5, 8.4, 0.4], [2.9, 9.5, 0.5], [2.7, 11.6, 0.5]], 0.34, skin); line(k, [[-1.5, 8.4, 0.4], [-2.6, 9.8, 0.5], [-1.9, 11.8, 0.5]], 0.34, skin); flat(k, [[0.75, 9.32], [1.1, 9.5], [1.05, 9.72], [0.75, 9.72]], '#ffe9d8', 0.42); return; } // look what she did
    const up = gift === 'cushion' || gift === 'box' || gift === 'fish'; const hx = up ? 3.3 : 3.8, hy = up ? 8.6 : 7.3; line(k, [[1.5, 8.35, 0.4], [2.5, up ? 7.1 : 6.7, 0.5], [hx, hy, 0.5]], 0.34, skin); line(k, [[-1.3, 8.2, 0.1], [0.8, 6.5, 0.5], [hx - 0.3, hy - 0.35, 0.5]], 0.32, skin);
    k.group({ at: [hx + 0.6, hy + 0.3, 0.55] }, () => {
      if (gift === 'fish') { flat(k, [[-1.6, 0.25], [1.8, 0.25], [1.2, -0.25], [-1, -0.25]], GOLD); flat(k, [[-1.4, 1.1], [-0.5, 0.45], [0.7, 0.4], [1.6, 0.95], [2.4, 0.35], [2.3, 1.7], [1.6, 1.15], [0.6, 1.75], [-0.5, 1.7]], TURQ, 0.1); k.ball(0.15, { ...paint(INKY, [-0.75, 1.2, 0.25]), seg: 6 }); }
      if (gift === 'cushion') { flat(k, [[-1.9, 0], [-1.6, 0.6], [-1.9, 1.2], [0, 1.0], [1.9, 1.2], [1.6, 0.6], [1.9, 0], [0, 0.2]], CARN); for (const q of [-1, 1]) for (const p of [0, 1.2]) k.ball(0.26, { ...paint(GOLD, [q * 1.95, p, 0.05]), seg: 6 }); }
      if (gift === 'milk') flat(k, [[-0.6, -1], [0.6, -1], [0.9, 0.2], [0.5, 1.1], [0.75, 1.7], [-0.75, 1.7], [-0.5, 1.1], [-0.9, 0.2]], '#ffffff');
      if (gift === 'yarn') { k.ball(1.05, { ...paint(CARN, [0, 0.8, 0]), scale: [1, 1, 0.45], seg: 14 }); line(k, [[0.7, 0.1, 0.2], [1.2, -2.6, 0.1], [0.5, -4.6, 0.1], [1.5, -6.4, 0.1]], 0.12, CARN); }
      if (gift === 'wand') { line(k, [[-0.6, -0.9, 0], [1.7, 4.2, 0]], 0.17, '#8a5a34'); line(k, [[1.7, 4.2, 0], [3.1, 3.8, 0], [3.5, 2.1, 0]], 0.08, CREAM); flat(k, [[3.5, 2.3], [4.2, 1.3], [4.1, 0.1], [3.5, -0.5], [3.05, 0.3], [2.95, 1.4]], TURQ); }
      if (gift === 'box') { flat(k, [[-1.6, 0], [1.6, 0], [1.6, 2.2], [-1.6, 2.2]], '#c9935a'); flat(k, [[-1.6, 2.2], [-2.5, 2.9], [-2.3, 3.1], [-1.4, 2.5]], '#b07c48'); flat(k, [[1.6, 2.2], [2.5, 2.9], [2.3, 3.1], [1.4, 2.5]], '#b07c48'); }
      if (gift === 'bowl') { flat(k, [[-1.4, 0.7], [1.4, 0.7], [0.8, -0.3], [-0.8, -0.3]], LAPIS); flat(k, [[-1.1, 0.7], [-0.5, 1.35], [0.4, 1.5], [1.1, 0.7]], '#d99a4a', -0.05); }
      if (gift === 'scoop') { line(k, [[-0.9, 1.9, 0], [0.6, -1.4, 0]], 0.16, '#8a5a34'); flat(k, [[0.1, -1.1], [1.1, -0.7], [1.8, -2.4], [0.7, -2.9]], GOLD); flat(k, [[-0.9, -4.3], [1.5, -4.3], [1.9, -6.9], [-1.2, -6.9]], TURQ, -0.1); } // somebody has to
      if (gift === 'fan') { line(k, [[-0.4, -2.4, 0], [1, 5.2, 0]], 0.17, GOLD); const f: Q[] = []; for (let j = 0; j <= 12; j++) { const a = (j / 12) * Math.PI; f.push([1.1 + Math.cos(a) * 2.4, 5 + Math.sin(a) * 3.2]); } flat(k, f, CREAM); flat(k, f.map(([a, b]): Q => [1.1 + (a - 1.1) * 0.45, 5 + (b - 5) * 0.45]), CARN, 0.12); }
    });
  });
}

/** The one they do it for: black, seated, facing -x, 10.2 high, one paw on somebody's best vase. */
function reliefCat(k: TrackKit, x: number, y: number, s: number): void {
  k.group({ at: [x, y, 0.1], scale: s }, () => {
    flat(k, [[-2.6, 0], [-2.7, 0.45], [-2.1, 0.75], [-1.75, 0.9], [-1.7, 3.2], [-2, 4.6], [-1.9, 5.8], [-1.5, 6.7], [-2.2, 7], [-2.75, 7.35], [-2.8, 7.8], [-2.2, 8.4], [-1.9, 8.9], [-1.75, 10.2], [-1, 9.35], [-0.6, 9.35], [-0.1, 10.2], [0.1, 8.9], [0.25, 8], [0.5, 7.2], [1.3, 6], [2.1, 4.4], [2.7, 2.8], [2.9, 1.4], [2.6, 0.5], [2.3, 0]], INKY, 0.1);
    k.tube([[2.2, 0.45, 0.1], [3.9, 0.5, 0.1], [4.9, 1.7, 0.1], [4.5, 3.4, 0.1], [5.1, 4.3, 0.1]], (t) => 0.42 - t * 0.16, { ...paint(INKY, [0, 0, 0]), sides: 6 }); k.tube([[-1.7, 4.9, 0.15], [-3.1, 4.8, 0.2], [-4.4, 5.75, 0.2]], (t) => 0.55 - t * 0.12, { ...paint(INKY, [0, 0, 0]), sides: 7 });
    flat(k, [[-2.1, 5.2], [0.95, 6.5], [0.75, 6.95], [-1.8, 5.95]], GOLD, 0.26); flat(k, [[-2.05, 5.05], [1.1, 6.25], [0.95, 6.5], [-2.1, 5.2]], TURQ, 0.26); k.ball(0.42, { mat: 'eye', at: [-1.75, 7.95, 0.25], scale: [1.15, 0.75, 0.4], seg: 10 }); k.torus(0.32, 0.08, { mat: 'gold', at: [0.05, 9.3, 0.2] });
    // the altar, and the vase on its way down
    flat(k, [[-7.6, 4.7], [-3.4, 4.7], [-3.4, 4.2], [-3.9, 4], [-4.2, 0], [-6.8, 0], [-7.1, 4], [-7.6, 4.2]], CREAM, 0.05); flat(k, [[-6.4, 3.6], [-4.6, 3.6], [-4.7, 0.5], [-6.3, 0.5]], LAPIS, 0.16);
    k.group({ at: [-7.5, 4.8, 0.2], rot: [0, 0, 38] }, () => { flat(k, [[-0.5, 0], [0.5, 0], [0.95, 1.2], [0.5, 2.2], [0.8, 2.8], [-0.8, 2.8], [-0.5, 2.2], [-0.95, 1.2]], TURQ, 0.1); flat(k, [[-0.86, 1.4], [0.86, 1.4], [0.9, 1.05], [-0.9, 1.05]], GOLD, 0.2); });
  });
}

/** Round the outer wall of the goddess's chamber, walking the way you race. */
export function procession(k: TrackKit): void {
  const h = 18, y = F + 3.4, S = 1.32; k.deco(() => {
    // north wall from the false door to the corner, then the east wall down to the altar
    k.group({ at: [-12, 0, P.ROOM[1] - 0.2], rot: 180 }, () => {
      panel(k, 0, 83.6, y, h); const gifts: Gift[] = ['scoop', 'fan', 'milk', 'box', 'yarn', 'fan', 'cushion', 'fish']; gifts.forEach((g, i) => servant(k, 4.6 + i * 10.3, y + 1.5, S, i, g));
    });
    k.group({ at: [-95.8, 0, P.ROOM[1] - 0.5], rot: 90 }, () => { panel(k, 0, 80, y, h); const gifts: Gift[] = ['bowl', 'fan', 'wand', 'fish', 'horror']; gifts.forEach((g, i) => servant(k, 4.4 + i * 10.3, y + 1.5, S, i + 1, g)); reliefCat(k, 65, y + 1.5, 1.52); });
  });
}
export function panel(k: TrackKit, x0: number, x1: number, y: number, h: number): void {
  k.box(x1 - x0, h, 0.4, { ...paint('#2c4f8e', [(x0 + x1) / 2, y, -0.1]) }); for (const [a, t, c] of [[-0.5, 0.5, GOLD], [0.45, 1, CARN], [h - 0.6, 0.6, CARN], [h, 0.7, GOLD]] as const) k.box(x1 - x0 + 0.1, t, 0.7, { ...paint(c, [(x0 + x1) / 2, y + a, 0]), mat: c === GOLD ? 'gold' : 'plain' });
}

// ------------------------------------------------------------------------------------------------ jars, and a mummy

/** Jars for the insides of important cats, one lid for each. Nobody knows how the dog got in. */
export function jars(k: TrackKit): void {
  const jar = (x: number, z: number, rot: number, s: number, tint: string, dog = false) => k.group({ at: [x, F, z], rot, scale: s }, () => {
    k.lathe([[2.3, 0], [2.7, 0.7], [3.7, 5], [4, 8], [3.4, 10], [2.7, 10.7]], { mat: 'column', sides: 20 }); k.deco(() => {
      k.cyl(3.1, 0.7, { mat: 'gold', at: [0, 10.4, 0], sides: 20 }); k.ball(3, { ...paint(tint, [0, 13, 0]), scale: [1, 0.92, 0.95], seg: 18 }); k.ball(1.3, { ...paint(CREAM, [0, 12.2, 2.5]), scale: [1.1, 0.75, dog ? 1.6 : 0.8], seg: 12 }); k.ball(0.42, { ...paint(INKY, [0, 12.7, dog ? 4.4 : 3.4]), seg: 8 });
      for (const s2 of [-1, 1]) { if (dog) k.ball(1, { ...paint('#6b4230', [s2 * 2.9, 12.8, 0.2]), scale: [0.55, 2, 1.1], seg: 10 }); else k.cone(1.35, 2.7, { ...paint(tint, [s2 * 1.7, 14.9, -0.2]), sides: 4, rot: [0, 45, -s2 * 12] }); k.ball(0.55, { ...paint(dog ? '#ffffff' : '#ffd45e', [s2 * 1.15, 13.6, 2.4]), seg: 10 }); k.ball(0.27, { ...paint(INKY, [s2 * 1.15 + (dog ? 0.15 : 0), 13.6, 2.88]), scale: [dog ? 1 : 0.6, 1.2, 0.6], seg: 8 }); }
      if (dog) k.ball(0.5, { ...paint('#ff8f8f', [0.3, 11.4, 4]), scale: [0.8, 1.6, 0.4], seg: 8 });
    });
  });
  jar(-88, 437, 30, 1.15, TURQ); jar(-91.5, 448.5, 60, 0.95, CARN); jar(-55, 435, -25, 1.05, '#b9793f', true);
}

/** The box was slightly too small. He insisted. */
export function mummy(k: TrackKit): void {
  const at: V3 = [-49, F, 449]; k.group({ at, rot: -40 }, () => {
    k.box(11, 3.4, 9, { mat: 'relief', world: false }); k.box(11.8, 0.7, 9.8, { mat: 'gold', at: [0, 3.2, 0] });
    k.deco(() => { for (const [w, d, x, z] of [[8, 0.6, 0, 2.7], [8, 0.6, 0, -2.7], [0.6, 4.8, 3.7, 0], [0.6, 4.8, -3.7, 0]] as const) k.box(w, 3.2, d, { mat: 'reliefBlue', at: [x, 3.9, z], world: false }); k.ball(1, { mat: 'bandage', at: [0, 7, 0], scale: [4.7, 2.7, 3.7], seg: 20 }); k.tube([[-3.6, 7, 0.6], [-5.4, 6.4, 1.4], [-5.6, 4.4, 2]], (t) => 0.75 - t * 0.2, { mat: 'bandage', sides: 7 }); });
  });
  const a = (-40 * Math.PI) / 180, s = Math.sin(a), c = Math.cos(a);
  k.mover('mummy', { solid: false, motion: (t, p, q) => { const u = P.smooth(Math.sin(t * 0.5) * 3 + 0.5) - 0.5, yaw = a + u * 1.1, r = 0.06 * Math.sin(t * 1.7); p.set(at[0] + s * 1.6, at[1] + 10.6 + 0.12 * Math.sin(t * 1.7), at[2] + c * 1.6); q.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); q.x += r * 0.5; q.normalize(); }, build: () => {
    k.ball(2.7, { mat: 'bandage', scale: [1.05, 0.9, 0.95], seg: 18 }); for (const e of [-1, 1]) { k.cone(1.15, 2.2, { mat: 'bandage', at: [e * 1.5, 1.6, 0], sides: 4, rot: [0, 45, -e * 12] }); k.ball(0.62, { ...paint('#a8ff9a', [e * 0.95, 0.35, 2.15]), mat: 'spook', seg: 10 }); k.ball(0.2, { ...paint(INKY, [e * 0.95, 0.35, 2.72]), scale: [0.8, 1.9, 0.6], seg: 6 }); } k.tube([[1.6, -1.6, 1.6], [2.6, -3, 1.8], [2.2, -4.4, 2.2], [3, -5.4, 2.4]], 0.2, { mat: 'linen', sides: 4 });
  } });
}

// ------------------------------------------------------------------------------------------------ the judges of the dead

/** Forty-two judges weigh your heart in the Book of the Dead. Seven turned up. They have seen your leap. */
export function judges(k: TrackKit): void {
  k.prop('judge', () => {
    k.lathe([[2.1, 0], [2.3, 0.8], [1.9, 2.6], [1.35, 4.2], [1.1, 5]], { ...paint('#ffffff', [0, 0, 0]), sides: 14 }); k.ball(1.75, { ...paint('#ffffff', [0, 6.1, 0.2]), scale: [1.05, 0.92, 0.95], seg: 14 }); k.ball(0.7, { ...paint('#ffffff', [0, 5.6, 1.7]), scale: [1.1, 0.7, 0.7], seg: 8 }); k.ball(0.22, { ...paint(INKY, [0, 5.9, 2.2]), seg: 6 });
    for (const s of [-1, 1]) { k.cone(0.8, 1.7, { ...paint('#ffffff', [s * 1.05, 7.2, 0]), sides: 4, rot: [0, 45, -s * 10] }); k.box(1.05, 1.5, 2.2, { ...paint('#ffffff', [s * 1, 0, 1.6]), round: 0.45 }); k.ball(0.34, { mat: 'eye', at: [s * 0.72, 6.35, 1.62], scale: [1, 0.8, 0.5], seg: 8 }); k.box(0.62, 0.22, 0.2, { ...paint(INKY, [s * 0.72, 6.6, 1.72]), rot: [0, 0, s * 12] }); }
  }, { shadow: false });
}
/** Where they sit: on a ledge over the outer bend of the well. */
export function bench(k: TrackKit, x: number, z0: number, z1: number, y: number): void {
  k.box(4.6, 1.2, z1 - z0, { mat: 'gold', at: [x, y - 1.2, (z0 + z1) / 2] }); for (let z = z0 + 4; z < z1; z += (z1 - z0 - 8) / 3) for (const [d, h] of [[3.4, 1.4], [2, 2.9]] as const) k.box(d, h, 2.2, { mat: 'gold', at: [x - 2.3 + d / 2, y - 1.2 - h, z], solid: false, id: 0.4 });
  const marks = ['9.5', '10', '9', 'FISH', '9.8', '2', '9.9'], fur = ['#5a4a72', '#c98a4a', '#e9e0cc', '#3d3550', '#b06a3c', '#8a86a0', '#d9b27a']; k.deco(() => marks.forEach((m, i) => { const z = z0 + 3.4 + (i * (z1 - z0 - 6.8)) / 6; k.place('judge', { at: [x, y, z], rot: 90, tint: fur[i] });
    k.group({ at: [x, y, z], rot: 90 }, () => { k.ball(1, { ...paint('#fffaf0', [0, 7.1, -0.35]), scale: [2.2, 1.1, 1.6], seg: 12 }); for (const s of [-1, 1]) k.ball(1, { ...paint('#fffaf0', [s * 1.9, 5.5, -0.1]), scale: [0.55, 1.5, 0.8], seg: 8 }); k.cyl(0.14, 2.4, { ...paint('#8a5a34', [1.7, 1.2, 2.9]), sides: 5 }); k.box(3.4, 2.3, 0.2, { ...paint(CREAM, [1.7, 3.2, 2.9]) }); k.sign({ at: [1.7, 4.35, 3.04], size: [3.1, 2], text: m, fg: m === '2' ? CARN : INKY, font: 'display' }); }); })); // the sixth one has never been pleased with anybody
}

/** The souls whose hearts are still to be weighed. It may take a while. */
export function queue(k: TrackKit, x: number, z0: number, z1: number, y: number): void {
  const z = (z0 + z1) / 2, n = 6; k.deco(() => {
    k.box(4.6, 1.2, z1 - z0, { mat: 'gold', at: [x, y - 1.2, z] }); for (const q of [z0 + 3, z1 - 3]) for (const [d, h] of [[3.4, 1.4], [2, 2.9]] as const) k.box(d, h, 2.2, { mat: 'gold', at: [x - 2.3 + d / 2, y - 1.2 - h, q], id: 0.4 });
    k.box(0.5, 7.6, z1 - z0 + 1, { mat: 'gold', at: [x - 2.1, y + 1.7, z] }); k.box(0.5, 6.6, z1 - z0, { ...paint(CREAM, [x - 1.8, y + 2.2, z]) });
  });
  k.sign({ at: [x - 1.5, y + 5.6, z], rot: 90, size: [z1 - z0 - 0.6, 6], text: 'NOW WEIGHING\n4,000,001\nTAKE A NUMBER', fg: CARN, font: 'serif' });
  for (let i = 0; i < n; i++) k.spectator([x + 0.4, y, z0 + 2 + (i * (z1 - z0 - 4)) / (n - 1)], i === 2 ? 205 : 180, { pose: i === 4 ? 'loaf' : 'sit', coat: [6, 1, 9, 4, 11, 2][i] }); // they face the judges, one of them yours
}

// ------------------------------------------------------------------------------------------------ mirrors

/** One ray of sun, two polished mirrors, and it lands exactly on her eye. */
export function mirrors(k: TrackKit, sun: V3): void {
  const A: V3 = [-20.4, F + 9, 373], B: V3 = [-21.6, F + 10.5, 416.5], C: V3 = [-26.8, F + 33.4, 466], t = (F + 30 - A[1]) / sun[1], top: V3 = [A[0] + sun[0] * t, F + 30, A[2] + sun[2] * t];
  const ray = (a: V3, b: V3, r0: number, r1: number) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); k.tube([a, b], (u) => r0 + (r1 - r0) * u, { mat: 'beam', sides: 8, straight: true, step: d }); };
  const disc = (at: V3, a: V3, b: V3, wall: V3) => { const n = [0, 1, 2].map((i) => { const u = a[i] - at[i], v = b[i] - at[i], lu = Math.hypot(...a.map((q, j) => q - at[j])), lv = Math.hypot(...b.map((q, j) => q - at[j])); return u / lu + v / lv; }), l = Math.hypot(...n); k.group({ at, rot: [(-Math.asin(n[1] / l) * 180) / Math.PI, (Math.atan2(n[0], n[2]) * 180) / Math.PI, 0] }, () => { k.cyl(2.5, 0.3, { mat: 'mirror', at: [0, 0, -0.3], rot: [90, 0, 0], sides: 24 }); k.torus(2.55, 0.28, { mat: 'gold', at: [0, 0, -0.1], rot: [90, 0, 0], seg: 24, sides: 6 }); }); k.tube([[at[0], at[1] - 0.6, at[2]], wall], 0.3, { mat: 'bronze', sides: 6, straight: true, step: 9 }); };
  k.deco(() => { ray(A, top, 1, 1.5); ray(A, B, 0.8, 0.8); ray(B, C, 0.7, 1); disc(A, top, B, [-24, F + 8, 374]); disc(B, A, C, [-25, F + 9.5, 417.6]); });
}

// ------------------------------------------------------------------------------------------------ outside

/** The curse, in plain view, where everybody waits for the start. */
export function curse(k: TrackKit): void {
  k.deco(() => { for (const s of [-1, 1]) k.tube([[s * 10.6, 23.2, 0], [s * 10.4, 20.6, 0]], 0.12, { mat: 'gold', sides: 5 }); k.box(21.4, 3.9, 0.16, { mat: 'linen', at: [0, 16.8, 0] }); k.box(22.2, 0.34, 0.34, { mat: 'gold', at: [0, 20.6, 0] }); for (const y of [16.75, 20.2]) k.box(21.5, 0.4, 0.2, { ...paint(CARN, [0, y, 0]) }); });
  for (const r of [0, 180]) k.sign({ at: [0, 18.8, r ? -0.14 : 0.14], rot: r, size: [20, 2.9], text: 'WHO WAKES THE CAT\nSHALL FEED THE CAT', fg: '#7a2a1c', font: 'serif' });
}

/** I met a traveller from an antique land, who said: two vast and trunkless legs of stone stand in the desert. They were a cat's. */
export function ozymeowdias(k: TrackKit): void {
  const S = '#f0cd92', D = '#dcb074', leg = (x: number, z: number, h: number, tilt: number) => k.group({ at: [x, -1.4, z], rot: -77 }, () => {
    k.box(10.4, 9, 16, { ...paint(S, [0, -2.6, 4.4]), round: 2.6 }); k.cyl(4.7, h, { ...paint(S, [0, 1, 0]), r2: 4.1, sides: 16 }); k.cyl(4.9, 1.5, { mat: 'gold', at: [0, 8, 0], sides: 16 });
    k.deco(() => { for (const q of [-2, 2]) k.box(0.4, 3.6, 1.6, paint('#b98c52', [q, 1.4, 11.7])); k.cyl(4.05, 3.4, { ...paint(S, [0, h - 1, 0]), rot: [tilt, 30, tilt * 0.6], sides: 9, flat: true, r2: 3.1 }); for (const [x, y, z2, r] of [[1.6, h + 2, 0.8, 1.7], [-1.9, h + 1.4, -0.6, 1.3]] as const) k.ball(r, { ...paint(D, [x, y, z2]), seg: 5 }); });
  });
  leg(-51, -59.2, 25, 13); leg(-61.6, -96, 19, -16); // (well clear of the kerb: many cats cut this corner)
  // near them, on the sand, half sunk, a shattered visage lies
  k.group({ at: [-112, -0.8, -80], rot: [-14, 30, 21] }, () => {
    k.ball(12, { ...paint(S, [0, 3, 0]), scale: [1.06, 0.95, 0.95], seg: 26 }); k.deco(() => {
      for (const s of [-1, 1]) { k.ball(4.6, { ...paint(S, [s * 3.6, 0.2, 10.2]), scale: [1, 0.8, 0.8], seg: 16 }); k.ball(1, { ...paint(D, [s * 5, 6.6, 9.2]), scale: [2.9, 1.5, 1.4], seg: 14 }); k.box(6.6, 1.4, 2, { ...paint(S, [s * 5, 7.6, 9.7]), rot: [0, s * 24, s * 17], round: 0.6 }); k.tube([[0, -0.6, 14], [s * 2.6, -2.4, 13.4], [s * 5.4, -3.4, 11.8]], 0.36, { ...paint('#a87b45', [0, 0, 0]), sides: 5 }); } // wrinkled lip, and sneer of cold command
      k.ball(1.6, { ...paint('#c9855a', [0, 2.6, 13.2]), scale: [1.2, 0.8, 0.7], seg: 10 }); k.cone(5, 10, { ...paint(S, [-7, 12, -1]), sides: 4, rot: [0, 45, 14] }); k.cyl(4, 2.6, { ...paint(D, [7, 11.6, -1]), sides: 5, flat: true, r2: 2.4, rot: [10, 0, -16] }); k.box(17, 1.8, 2.4, { mat: 'gold', at: [0, 10.4, 7.2], rot: [-30, 0, 0], round: 0.6 });
    });
  });
  k.group({ at: [-91.4, -1.2, -81.6], rot: 14 }, () => { k.box(13, 6.6, 5, { mat: 'block' }); k.box(14, 0.9, 6, { ...paint(S, [0, 6.4, 0]) }); k.sign({ at: [0, 3.6, 2.56], size: [12, 5.2], text: 'LOOK ON MY WORKS,\nYE MIGHTY,\nAND FEED ME', fg: '#5a3418', font: 'serif' }); });
}
