// The room behind the menus: a window seat where cats present themselves, and a corner with a podium made of moving boxes.
import type { Quaternion, Vector3 } from 'three';
import type { TrackData } from '../core/types.ts';
import { INFO } from '../track/infos.ts';
import { TrackKit } from '../track/kit.ts';
import * as H from '../track/props/home.ts';

/** Where the podium stands, and how high its three boxes are (first, second, third place), left to right as [x, top]. */
export const PODIUM = { x: 120, tops: [[0, 5.2], [5.6, 3.6], [-5.6, 2.4]] as [number, number][] };
/** Height of the window seat. */
export const SEAT = 4;

/** Two things that come in from where we sit: a treat, and a hand in a sleeve. Whoever holds them moves them (affection.ts). */
export interface Offered { treat: { p: Vector3; q: Quaternion }; hand: { p: Vector3; q: Quaternion } }

export function studio(o: Offered): TrackData {
  const k = new TrackKit({ ...INFO.school, id: 'studio' }, {
    sky: { top: '#ffcf8f', mid: '#ffe1b0', bottom: '#f9c48a' }, fog: { color: '#f7c793', near: 26, far: 90, max: 0.55 },
    sun: { dir: [-0.55, 0.62, 0.72], color: '#ffe2ae', intensity: 0.95, shadow: '#7a4f86', shadowStrength: 0.6 }, ambient: { sky: '#ffe9cf', ground: '#d99a78', intensity: 0.5 },
    shade: { hatchStrength: 0.16, rim: 0.55, rimColor: '#fff3d6' }, ink: { width: 1.9 }, grade: { vignette: 0.3, saturation: 1.1 },
  });
  k.mat('wall', { tex: 'wallpaper', color: '#e9785a', color2: '#f0936f', scale: 1.6 }); k.mat('panel', { tex: 'panelling', color: '#fff0d8', color2: '#f0d6b0' }); k.mat('floor', { tex: 'planks', color: '#b9744a', color2: '#8a4f34' }); k.mat('wood', { color: '#fff0d8' }); k.mat('seat', { tex: 'stripes', color: '#3f8f96', color2: '#f7e7c6', scale: 1.4 });

  // ---- the window seat, x = -40..40
  k.box(110, 1, 60, { mat: 'floor', at: [0, -1, 20] }); k.box(110, 30, 1, { mat: 'wall', at: [0, 0, -7.5] }); k.box(110, 4.6, 0.5, { mat: 'panel', at: [0, 0, -6.8] });
  k.box(80, SEAT - 1, 7, { mat: 'panel', at: [0, 0, -3] }); k.box(80.5, 0.35, 7.6, { mat: 'wood', at: [0, SEAT - 1.1, -2.9] });
  for (let i = -5; i <= 5; i++) k.box(7.05, 1, 6.6, { mat: 'seat', at: [i * 7.2, SEAT - 0.95, -2.9], round: 0.42 });
  k.box(80, 0.4, 2.4, { mat: 'wood', at: [0, SEAT + 0.6, -6.1] });
  for (const x of [-25, 0, 25]) { H.windowFrame(k, [x, SEAT + 1.2, -6.9], { w: 15, h: 13, view: 'dusk' }); H.curtains(k, [x, 1.5, -6.6], { w: 18, h: 17, cloth: 'dots', color: '#f7c65a' }); }
  H.plant(k, [11.6, SEAT + 1, -5.9], { kind: 'cactus' }); H.plant(k, [-11.8, SEAT + 1, -5.9]); H.goldfishBowl(k, [8.9, SEAT + 1, -5.7], { scale: 0.7 });
  H.cushion(k, [-7.8, SEAT, -4.6], { cloth: 'cat', rot: 20 }); H.cushion(k, [8, SEAT, -4.4], { cloth: 'knit', color: '#e8694f', rot: -14 }); H.yarnBall(k, [-5.4, SEAT, -0.8], { r: 0.8, color: '#ff5f8f', thread: 4 });
  H.bookStack(k, [13.5, SEAT, -3.4], { n: 4 }); H.toyMouse(k, [5.6, SEAT, -0.6], { rot: -40 }); H.floorLamp(k, [-15, 0, 3]); H.catTree(k, [21, 0, 5]);
  k.light([0, 16, 8], '#ffd9a0', { intensity: 0.8, radius: 34 });

  k.mat('biscuit', { color: '#d98f45' }); k.mat('crumb', { color: '#a9612c' }); k.mat('skin', { color: '#f0b592' }); k.mat('sleeve', { tex: 'knit', color: '#58a89a', color2: '#4a958a', scale: 0.7 });
  k.mover('treat', { solid: false, castShadow: true, motion: (_t, p, q) => { p.copy(o.treat.p); q.copy(o.treat.q); }, build: () => {
    k.ball(0.24, { mat: 'biscuit', at: [0, 0, 0], scale: [1.25, 0.8, 0.42] }); k.cyl(0.2, 0.1, { mat: 'biscuit', at: [0.36, 0, -0.05], rot: [90, 0, 90], sides: 3 });
    for (const [x, y] of [[-0.14, 0.05], [0.02, -0.06], [0.1, 0.07]]) k.ball(0.03, { mat: 'crumb', at: [x, y, 0.1] });
  } });
  // the palm lies on +y, the fingers point along -x, the arm goes off towards us
  k.mover('hand', { solid: false, castShadow: true, motion: (_t, p, q) => { p.copy(o.hand.p); q.copy(o.hand.q); }, build: () => {
    const S = 0.66, P = (list: [number, number, number][]): [number, number, number][] => list.map(([x, y, z]) => [x * S, y * S, z * S]);
    k.ball(0.27 * S, { mat: 'skin', at: [0, 0, 0], scale: [1.15, 0.55, 1] });
    for (let i = 0; i < 4; i++) { const z = -0.19 + i * 0.125, l = [0.36, 0.44, 0.42, 0.32][i]; k.tube(P([[-0.18, 0.02, z], [-0.18 - l * 0.55, 0.04, z * 1.08], [-0.18 - l, -0.06, z * 1.1]]), 0.068 * S, { mat: 'skin', sides: 8 }); }
    k.tube(P([[0.02, 0, -0.2], [-0.14, 0.02, -0.36], [-0.32, -0.02, -0.4]]), 0.075 * S, { mat: 'skin', sides: 8 });
    k.tube(P([[0.16, 0, 0.02], [0.44, 0.02, 0.1], [0.7, 0.02, 0.24]]), 0.17 * S, { mat: 'skin', sides: 10 });
    k.tube(P([[0.6, 0.02, 0.18], [1.5, 0, 0.9], [2.6, -0.5, 2.3], [4.6, -2.4, 5]]), (t) => (0.27 + 0.17 * t) * S, { mat: 'sleeve', sides: 14 }); k.torus(0.27 * S, 0.075 * S, { mat: 'sleeve', at: [0.6 * S, 0.02 * S, 0.18 * S], rot: [0, 58, 90] });
  } });

  // ---- the podium
  const X = PODIUM.x;
  k.box(90, 1, 70, { mat: 'floor', at: [X, -1, 16] }); k.box(90, 34, 1, { mat: 'wall', at: [X, 0, -14] }); k.box(90, 5, 0.5, { mat: 'panel', at: [X, 0, -13.3] });
  H.rug(k, [X, 0, -2.5], { w: 34, d: 22, round: true, color: '#6a55c9' }); /* the cat in the middle of it sleeps under the boxes */ H.windowFrame(k, [X, 8, -13.4], { w: 18, h: 15, view: 'night' }); H.curtains(k, [X, 4, -13.1], { w: 22, h: 21, color: '#8c4bb0' });
  PODIUM.tops.forEach(([x, h], i) => { H.cardboardBox(k, [X + x, 0, 0], { w: 5.4, h, d: 5.4, pose: 'closed' }); k.sign({ at: [X + x, h * 0.5, 2.83], size: [2.4, 2.4], text: String(i + 1), fg: '#2a1f3d', bg: ['#ffc933', '#dfe6f5', '#f0a060'][i], border: '#2a1f3d', shape: 'circle' }); });
  const heads: [number, number, number][] = [[-13, 11, 160], [-9, 13, 175], [-4.8, 13.6, 183], [0.4, 14.2, 178], [5, 13.4, 185], [9.4, 13, 190], [13.4, 11, 205], [-15, 5, 120], [15.2, 4.6, 240], [-16, 0, 100], [16.4, -0.6, 262]];
  for (const [x, z, yaw] of heads) k.spectator([X + x, 0, z], yaw, { pose: Math.abs(x) > 12 ? 'wave' : 'sit' });
  for (const s of [-1, 1]) { H.cardboardBox(k, [X + s * 19, 0, -7], { w: 7, h: 5, d: 6, pose: 'closed' }); H.cardboardBox(k, [X + s * 18, 5.2, -7], { w: 5, h: 4, d: 5, pose: 'open', cat: s > 0 }); H.floorLamp(k, [X + s * 25, 0, -8]); }
  // paper bunting, slightly crooked
  k.mat('flagA', { color: '#ffd23f', double: true }); k.mat('flagB', { color: '#ff5fae', double: true }); k.mat('flagC', { color: '#5fd0e8', double: true });
  k.deco(() => { for (const [y, z, sag] of [[21, -9, 4], [24, -4, 5]]) { const P = (t: number): [number, number, number] => [X - 26 + 52 * t, y - 4 * sag * t * (1 - t), z]; k.tube(Array.from({ length: 13 }, (_, i) => P(i / 12)), 0.06, { mat: 'wood' }); for (let i = 0; i < 17; i++) { const a = P((i + 0.2) / 17), b = P((i + 0.8) / 17); k.quad(a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1.9, z + 0.1], [(a[0] + b[0]) / 2 - 0.02, (a[1] + b[1]) / 2 - 1.9, z + 0.1], { mat: ['flagA', 'flagB', 'flagC'][i % 3] }); } } });
  k.light([X, 17, 12], '#ffe7b5', { intensity: 1.4, radius: 40 }); k.light([X - 14, 9, 4], '#ff8fc8', { intensity: 0.7, radius: 24 }); k.light([X + 14, 9, 4], '#8fc8ff', { intensity: 0.7, radius: 24 });

  // nobody races here, but a track needs a road
  return k.start([0, 0.1, 30], 0).main([{ p: [0, 0, 30] }, { p: [10, 0, 34] }, { p: [0, 0, 38] }, { p: [-10, 0, 34] }]).finish();
}
