// Small things on Yarnbow Road that want to be knocked over: a sewing basket that has been emptied into space. They stand where cats run, but never on the racing line.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { YARN } from './yarnbow_looks.ts';
import { at, M, POLE_L, SPLIT, Z0 } from './yarnbow_plan.ts';
import { cos, from, ground, mix, off, sin } from './yarnbow_shapes.ts';
import { height } from './yarnbow_show.ts';

const DARK = '#2a1a4a';

/** All of them stand on their base and stay below 250 triangles. */
export function kinds(k: TrackKit): void {
  const dot = (x: number, y: number, z: number, r: number, tint: Hex): void => { k.ball(r, { mat: 'paint', tint, at: [x, y, z], seg: 6 }); };
  YARN.forEach((c, i) => k.knockKind(`spool ${i}`, { radius: 0.55, height: 1.35, sound: 'wood', build: () => {
    for (const y of [0, 1.13]) k.lathe([[0.6, y], [0.6, y + 0.12], [0.5, y + 0.2], [0.14, y + 0.2]], { mat: 'paint', tint: '#eebd86', sides: 12 }); k.lathe([[0.3, 0.2], [0.52, 0.28], [0.5, 0.68], [0.53, 1.06], [0.3, 1.13]], { mat: 'strand', tint: c, sides: 12 }); k.cyl(0.13, 0.02, { mat: 'paint', tint: DARK, at: [0, 1.32, 0], sides: 8 });
  } }));
  k.knockKind('thimble', { radius: 0.55, height: 1.1, sound: 'metal', build: () => { k.lathe([[0.6, 0], [0.62, 0.12], [0.55, 0.16], [0.5, 0.62], [0.4, 0.94], [0.22, 1.08], [0, 1.1]], { mat: 'metal', tint: '#ffd27a', sides: 14 }); for (let i = 0; i < 14; i++) { const a = i * 51.4, y = 0.36 + (i % 3) * 0.2, r = mix(0.54, 0.42, (y - 0.3) / 0.6); dot(r * sin(a), y, r * cos(a), 0.05, '#b9823a'); } } });
  k.knockKind('buttons', { radius: 0.62, height: 1.05, sound: 'plastic', build: () => { (['#ff5d6c', '#8ff0dc', '#ffd84a', '#b794ff'] as Hex[]).forEach((c, i) => { const r = 0.66 - i * 0.055, y = i * 0.25; k.group({ at: [0.07 * sin(i * 140), y, 0.07 * cos(i * 140)] }, () => { k.lathe([[r * 0.8, 0], [r, 0.06], [r, 0.18], [r * 0.86, 0.25], [r * 0.74, 0.19], [0, 0.19]], { mat: 'paint', tint: c, sides: 14 }); if (i === 3) for (let j = 0; j < 4; j++) k.cyl(0.07, 0.02, { mat: 'paint', tint: DARK, at: [0.17 * sin(j * 90 + 45), 0.185, 0.17 * cos(j * 90 + 45)], sides: 6 }); }); }); } });
  k.knockKind('cushion', { radius: 0.7, height: 1.05, sound: 'soft', build: () => { k.ball(0.72, { mat: 'strand', tint: '#ff5d6c', at: [0, 0.5, 0], scale: [1, 0.7, 1], seg: 12 }); for (let i = 0; i < 5; i++) { const a = i * 72, l = 0.5 + (i % 2) * 0.12, p: V3 = [0.62 * l * sin(a), 0.92, 0.62 * l * cos(a)], q: V3 = [1.05 * l * sin(a), 1.3, 1.05 * l * cos(a)]; k.tube([p, q], 0.03, { mat: 'metal', tint: '#e8ecf6', sides: 3, straight: true, step: 1 }); dot(q[0], q[1], q[2], 0.1, YARN[(i * 2 + 1) % 7] as Hex); } k.lathe([[0.2, 0.94], [0.32, 0.98], [0, 1.06]], { mat: 'strand', tint: '#6fd673', sides: 5 }); } });
  k.knockKind('rocket', { radius: 0.5, height: 2, sound: 'metal', build: () => { k.lathe([[0.3, 0.16], [0.46, 0.5], [0.48, 0.95], [0.36, 1.42]], { mat: 'paint', tint: '#fff3d6', sides: 12 }); k.lathe([[0.37, 1.4], [0.2, 1.78], [0, 2]], { mat: 'paint', tint: '#ff5d6c', sides: 12 }); for (let i = 0; i < 3; i++) k.extrude([[0.3, 0.75], [0.78, 0.28], [0.8, 0], [0.32, 0.22]], 0.1, { mat: 'paint', tint: '#ff5d6c', rot: i * 120 + 30, at: [0, 0, 0] }); k.lathe([[0.3, 0.06], [0.24, 0.18]], { mat: 'metal', tint: '#c9cfe4', sides: 10 }); k.ball(0.17, { mat: 'paint', tint: '#45bdf0', at: [0, 1.05, 0.42], scale: [1, 1, 0.5], seg: 8 }); k.torus(0.18, 0.045, { mat: 'metal', tint: '#ffd27a', at: [0, 1.05, 0.44], rot: [90, 0, 0], seg: 10, sides: 4 }); } });
  k.knockKind('carton', { radius: 0.5, height: 1.75, sound: 'paper', build: () => { k.box(0.84, 1.15, 0.84, { mat: 'china' }); k.box(0.86, 0.3, 0.86, { mat: 'paint', tint: '#45bdf0', at: [0, 0.16, 0] }); k.add(roof(0.42, 1.15, 0.42), { mat: 'china' }); k.box(0.84, 0.2, 0.06, { mat: 'paint', tint: '#45bdf0', at: [0, 1.55, 0] }); for (const q of [0, 180]) k.group({ rot: q }, () => { k.ball(0.17, { mat: 'paint', tint: '#6f7df2', at: [0, 0.68, 0.42], scale: [1.15, 0.9, 0.15], seg: 8 }); for (const [x, y] of [[-0.21, 0.84], [-0.07, 0.94], [0.07, 0.94], [0.21, 0.84]]) k.ball(0.075, { mat: 'paint', tint: '#6f7df2', at: [x, y, 0.42], scale: [1, 1.2, 0.3], seg: 6 }); }); } });
  k.knockKind('bell', { radius: 0.6, height: 1.35, sound: 'metal', build: () => { k.ball(0.6, { mat: 'metal', tint: '#ffcf4a', at: [0, 0.6, 0], seg: 14 }); k.torus(0.6, 0.06, { mat: 'metal', tint: '#d99a2a', at: [0, 0.6, 0], seg: 16, sides: 4 }); k.box(0.13, 0.36, 1.0, { mat: 'paint', tint: DARK, at: [0, 0.04, 0.12] }); k.torus(0.16, 0.055, { mat: 'metal', tint: '#d99a2a', at: [0, 1.28, 0], rot: [90, 0, 0], seg: 10, sides: 4 }); } });
  ([['ball pink', '#ff8fc4'], ['ball mint', '#7ff0dc'], ['ball lemon', '#ffe27a']] as [string, Hex][]).forEach(([n, c]) => k.knockKind(n, { radius: 0.62, height: 1.24, sound: 'soft', build: () => { k.ball(0.62, { mat: 'strand', tint: c, at: [0, 0.62, 0], seg: 12 }); for (const r of [[20, 0, 24], [70, 40, 0], [-40, 80, 10]] as V3[]) k.torus(0.61, 0.05, { mat: 'strand', tint: '#fff3d6', at: [0, 0.62, 0], rot: r, seg: 12, sides: 3 }); } }));
  // weeds, on a planet that is too small for them
  k.knockKind('baobab', { radius: 0.5, height: 1.5, sound: 'plant', build: () => { k.tube([[0, 0, 0], [0.05, 0.4, 0], [0, 0.9, 0.04]], (t) => mix(0.3, 0.17, t), { mat: 'strand', tint: '#c98d5a', sides: 7, step: 0.45 }); for (const [x, y, z, r] of [[0, 1.15, 0, 0.42], [-0.38, 0.98, 0.1, 0.27], [0.36, 1.02, -0.12, 0.29]]) k.ball(r, { mat: 'strand', tint: '#7fe08a', at: [x, y, z], seg: 8 }); } });
}
/** Gable of a milk carton. */
function roof(x: number, y: number, z: number): G.Shape { const s = G.shape(), t = y + 0.42; G.quad(s, [-x, y, z], [x, y, z], [x, t, 0], [-x, t, 0]); G.quad(s, [x, y, -z], [-x, y, -z], [-x, t, 0], [x, t, 0]); for (const q of [-1, 1]) { const a: V3 = [q * x, y, q * z], b: V3 = [q * x, y, -q * z], i = s.p.length / 3; for (const p of [a, b, [q * x, t, 0] as V3]) G.vert(s, p[0], p[1], p[2], q, 0, 0, p[2], p[1]); s.i.push(i, i + 1, i + 2); } return s; }

/** Puts things on the road: plan distance, how far right of the middle, what. */
export function clutter(k: TrackKit): void {
  kinds(k); let n = 0; const put = (s: number, side: number, kind: string, rot = 0): void => { const f = ground(from(at(s), height(s), 0, 0, 0)), p = off(f, side, 0.02); k.knock(kind, p, { rot: at(s).yaw + 180 + rot + ((n++ * 37) % 24) - 12 }); };
  // off the start and through a sewing basket
  put(25, -6.6, 'spool 0'); put(27, -7.4, 'thimble'); put(28.6, -6.2, 'spool 2'); put(26, 6.7, 'buttons'); put(28, 7.5, 'spool 5'); put(30, 6.4, 'cushion');
  // where the road comes undone, and where it is whole again
  put(SPLIT - 17, -10.6, 'spool 0'); put(SPLIT - 15.4, -9.2, 'spool 1'); put(SPLIT - 13.6, -10.9, 'thimble'); put(SPLIT - 17, 10.8, 'spool 6'); put(SPLIT - 15.2, 9.3, 'spool 5'); put(SPLIT - 13.4, 11, 'buttons');
  put(M.ear2 + 2, -9.6, 'ball pink'); put(M.ear2 + 3.8, -11, 'ball lemon'); put(M.ear2 + 5, -8.8, 'ball mint'); put(M.ear2 + 2, 10.4, 'ball mint'); put(M.ear2 + 4, 9, 'ball pink');
  // before the loop: mind the pins
  put(M.cheek + 17.4, -5.9, 'cushion'); put(M.cheek + 19, 5.9, 'cushion');
  // straight from the Milky Way
  put(M.land + 9, -6.6, 'carton'); put(M.land + 10.6, -7.9, 'carton', 20); put(M.land + 12, -6.3, 'carton', -30); put(M.land + 9.6, 6.8, 'carton', 15); put(M.land + 11.4, 7.9, 'carton', -10);
  put(M.pole - 14, 5.6, 'rocket'); put(M.pole - 12.2, 6.3, 'rocket'); put(M.pole - 15.8, 6.6, 'rocket');
  // the bells of the cradle ring when cats play in it
  for (const [d, q] of [[24, -1], [58, 1], [92, -1], [128, 1]]) { put(M.cradle + d, q * 6.3, 'bell'); put(M.cradle + d + 1.9, q * 7.2, 'bell'); }
  // STRIKE. Two sets of pins on the last straight, each beside the line
  const pins = (s: number, side: number, rows: number, kind: (i: number) => string): void => { let i = 0; for (let r = 0; r < rows; r++) for (let j = 0; j <= r; j++) put(s + r * 1.55, side + (j - r / 2) * 1.75, kind(i++)); };
  pins(Z0 + 63, -4.6, 3, () => 'rocket'); pins(Z0 + 103, 4.6, 3, (i) => `spool ${i}`);
  // baobabs have to be weeded every day (on the ball everything stands upright only near its highest point)
  const top = ground(from(at(M.pole + POLE_L / 2), 96, 0, 0, 0)), o = at(M.pole + POLE_L / 2); for (const [f, l] of [[-4.5, 4.9], [2.5, 5.2], [-1.5, -5.1], [5.2, -4.8]]) { const p = from(o, 0, f, l, 0), g = ground([p[0], top.pos.y, p[2]]); k.knock('baobab', off(g, -l, 0.02), { rot: f * 40 }); }
}
