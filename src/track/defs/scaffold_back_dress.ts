// Going Up, dressing: everything that has to be read from this side, and the working week.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import * as S from '../props/street.ts';
import { heapB, LIFT, POST, SILL } from './scaffold_back_plan.ts';
import { across, bendBoards, paintOn } from './scaffold_dress_climb.ts';
import { C } from './scaffold_dress_yard.ts';
import { board, hat, Sticks, truss } from './scaffold_parts.ts';
import { H, LANE_Z, LINE_X } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';

const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), q1 = new Quaternion();
const plate = (k: TrackKit, at: V3, rot: number | V3, w: number, h: number, text: string, fg: Hex, bg: Hex, font: 'display' | 'hand' = 'display'): void => { k.group({ at, rot }, () => { k.box(w, h, 0.25, { mat: 'paint', tint: bg, at: [0, -h / 2, -0.15], round: 0.1, solid: false }); k.sign({ at: [0, 0, 0.05], size: [w * 0.9, h * 0.8], text, fg, font }); }); };

/** The lift: what it is for, who it is for, and what happens on the way. */
export function lift(k: TrackKit): void {
  const { x0, x1, z, half, y, top, park } = LIFT, n = z - half, s = z + half, xm = (x0 + x1) / 2, T = new Sticks();
  k.deco(() => {
    // the mouth of the shaft, and the board beside it for those who have no time
    k.box(1.2, 4.6, half * 2 + 1.6, { mat: 'crane', at: [x1 + 0.75, y + 9.4, z] }); k.sign({ at: [x1 + 1.42, y + 11.7, z], rot: 90, size: [15, 3.6], text: 'GOODS LIFT', fg: C.ink, font: 'display' });
    plate(k, [x1 + 0.8, y + 16.6, z], 90, 14, 4, 'THERE IS A LIFT.\nIT IS FOR PEOPLE.', C.ink, C.cream); plate(k, [x1 + 1, y + 13.9, z + 3.4], [0, 90, 5], 7, 1.7, 'you are goods', C.red, C.yellow, 'hand');
    // nobody ever brakes in time
    k.box(0.8, 5.4, half * 2 - 2, { mat: 'plushRose', at: [x0 - 0.5, y + 0.3, z], round: 0.35 }); k.sign({ at: [x0 + 0.1, y + 3, z], rot: 90, size: [9, 2.6], text: 'BRAKE', fg: C.cream, font: 'display' });
    plate(k, [POST.x + 1.4, y + 13, POST.z], 90, 6, 2.6, 'STAIRS', C.cream, C.teal);
    // floors, counted by somebody superstitious
    for (const [h, t] of [[30, '4'], [46, '8'], [62, '12'], [70, '12 A'], [78, '14'], [94, '18'], [108, 'ROOF']] as const) plate(k, [x0 + 0.5, h, z - 4.6], 90, 4.6, 2.6, t, C.cream, C.plum);
    // the frame of the shaft they come down in, and the beam the hooks run along
    const a = park - half, b = park + half; for (const x of [x0, x1]) { T.add([x, heapB(x, a) - 1, a], [x, 132, a], 0.42, 6); T.add([x, top + 9, s], [x, 132, s], 0.42, 6); T.add([x, top + 9, n], [x, 132, n], 0.42, 6); } for (let v = 25; v < 130; v += 18.2) T.line([[x0, v, n], [x0, v, a], [x1, v, a], [x1, v, n]], 0.2);
    for (let v = 25; v < 112; v += 18.2) { T.add([x0, v, a], [x0, v + 18.2, b], 0.16); T.add([x1, v, a], [x1, v + 18.2, b], 0.16); } T.done(k, 'crane'); truss(k, [xm, 133, a - 3], [xm, 133, s + 3], 3, 3, 'crane', { bay: 3.6, r: 0.3, solid: false });
    k.box(x1 - x0 + 1.4, 3, 1, { mat: 'crane', at: [xm, 28, a - 0.5] }); k.sign({ at: [xm, 29.5, a - 1.1], rot: 180, size: [15, 2.6], text: 'RETURNS', fg: C.ink, font: 'display' });
    plate(k, [-2, SILL + 6.6, -55.6], [0, 74, 0], 8.6, 2.6, 'NOW GO DOWN', C.cream, C.red);
  });
}

/** Arrows and notices along the road, for those who come this way. */
export function notices(k: TrackKit, E: Plan, D: Plan, F_: Plan, I: Plan): void {
  const e = E.at, d = D.at; bendBoards(k, E, e.h4e + 10, e.h4 - 14, 7, -1); bendBoards(k, D, d.p1b + 6, d.p1b + 18, 2, 1, 2.5, 0.9); bendBoards(k, D, d.p3b + 14, d.p3a - 14, 6, 1, 2.5, 1.3); bendBoards(k, D, d.h1e + 12, d.h1 - 22, 7, -1);
  paintOn(k, E, E.length - 62, 0, [9, 3], { text: 'GOING UP', fg: C.plum }); paintOn(k, E, E.length - 55, 0, [5, 5], { icon: 'arrowU', fg: C.plum });
  paintOn(k, D, 34, 0, [8, 2.4], { text: 'WHAT GOES UP', fg: C.cream }); paintOn(k, D, d.p1b + 52, 0, [6.6, 2.2], { text: 'STILL DOWN', fg: C.plum }); paintOn(k, F_, 58, 0, [8, 3], { text: 'WET', fg: '#6f6788' });
  k.deco(() => {
    // three chutes, all of them faster than the canteen thinks
    across(k, D, 12, (w) => { k.group({ at: [w + 2.4, 0, 0] }, () => { k.cyl(0.24, 6, { mat: 'tube', sides: 6, at: [0, -1, 0] }); plate(k, [0, 6, 0], 180, 6.6, 2.4, 'CHUTE 1', C.cream, C.orange); }); });
    across(k, I, 19, (w) => { k.group({ at: [w + 2, 0, 0] }, () => { k.cyl(0.24, 8.4, { mat: 'tube', sides: 6, at: [0, -0.5, 0] }); plate(k, [0, 8.4, -0.3], 180, 5, 2, 'CHUTE 3', C.cream, C.orange); }); });
    plate(k, [I.p(I.at.rim + 30)[0] + 6, 38, I.p(I.at.rim + 30)[2]], -30, 9, 3.4, 'NO SLIDING\nAFTER 7 A.M.', C.ink, C.yellow);
    // over the last slide: the week as the management sees it
    across(k, F_, 23, (w) => { const T = new Sticks(); for (const q of [-1, 1]) T.add([q * (w + 3), -20, 0], [q * (w + 3), 13, 0], 0.26); T.add([-w - 3.6, 12.6, 0], [w + 3.6, 12.6, 0], 0.24); T.done(k, 'tube'); ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((t, i) => plate(k, [(2 - i) * 3.6, 11, 0], 180, 3.2, 3.2, i ? `${t}\nNAP` : t, i ? C.ink : C.cream, i ? C.cream : C.red)); });
    // THIS IS SAND, said the sign. Since Monday it has been a loading ramp
    board(k, [84, heapB(84, -66), -67.4], 88, 11, 5.6, 2.6, 'paint', () => { k.sign({ at: [0, 6.6, 0.3], size: [10, 2.4], text: 'THIS WAS SAND', fg: C.ink, font: 'display' }); k.sign({ at: [0, 4.2, 0.3], size: [7, 1.8], text: 'sorry', fg: C.red, font: 'hand' }); k.sign({ at: [0, 5.6, -0.3], rot: 180, size: [9.6, 3.4], text: 'SAND: SOLD OUT', fg: C.ink, font: 'display' }); }, C.yellow);
    k.group({ at: [142.4, -5.6, -77], rot: 74 }, () => { k.sign({ at: [0, 12, -0.3], rot: 180, size: [9.4, 3], text: 'LAKE INFERIOR', fg: C.cream, font: 'display' }); k.sign({ at: [0, 9.6, -0.3], rot: 180, size: [7.4, 1.8], text: '(from behind)', fg: C.yellow, font: 'hand' }); }); // the lake's own notice looks the other way
  });
}

/** Seven in the morning, and all of them at it. Hammers as long as a cat is tall, on whatever will make a noise. */
export function atWork(k: TrackKit, D: Plan, F_: Plan): void {
  const hammer = (i: number, at: V3, rot: number, tint: Hex): void => {
    k.mover(`hammer${i}`, { solid: false, motion: (t, p, q) => { const u = (t * 0.9 + i * 0.37) % 1, a = u < 0.62 ? F.ease(0, 0.62, u) : 1 - F.ease(0.62, 0.76, u); p.set(at[0], at[1], at[2]); q.setFromAxisAngle(Y, rot / 57.2958).multiply(q1.setFromAxisAngle(X, -1.15 * a)); }, build: () => { k.box(0.42, 0.42, 5.4, { mat: 'plankEnd', at: [0, 0, 2.7], round: 0.1 }); k.cyl(0.85, 3, { mat: 'paint', tint, at: [0, -1.3, 5.2], sides: 10 }); } });
    const r = rot / 57.2958, nail: V3 = [at[0] + Math.sin(r) * 5.2, at[1], at[2] + Math.cos(r) * 5.2]; k.deco(() => { k.box(1.8, 1.5, 1.8, { mat: 'hutTop', at: [at[0] - Math.sin(r) * 0.9, at[1] - 3.6, at[2] - Math.cos(r) * 0.9] }); k.box(2.4, 1.2, 2.4, { mat: 'plankEnd', at: [nail[0], nail[1] - 3.6, nail[2]] }); k.cyl(0.2, 0.9, { mat: 'tube', at: [nail[0], nail[1] - 2.4, nail[2]], sides: 6 }); k.cyl(0.42, 0.14, { mat: 'tube', at: [nail[0], nail[1] - 1.5, nail[2]], sides: 8 }); }); k.spectator([at[0] - Math.sin(r) * 0.9, at[1] - 2.1, at[2] - Math.cos(r) * 0.9], rot, { pose: 'wave' });
  };
  hammer(0, [62, H.p3 + 3.6, -3], 0, C.red); hammer(1, [-88.6, H.p1 + 3.6, 7], 40, C.teal); hammer(2, [-56, H.q1 + 3.6, -11.6], 200, C.yellow); hammer(3, [42, heapB(42, -62.4) + 3.6, -62.4], 90, C.red);
  // a mixer at the top of the last slide: that is where all of it comes from
  const f = F_.pose(4); S.cementMixer(k, [f.x - 14, 14, f.z - 15], { scale: 1.2, rot: 40, solid: false }); k.deco(() => { const T = new Sticks(); for (const u of [-5, 5]) for (const v of [-5, 5]) T.add([f.x - 14 + u, -1, f.z - 15 + v], [f.x - 14 + u, 14, f.z - 15 + v], 0.4); T.done(k, 'tube'); k.box(13, 0.6, 13, { mat: 'planks', at: [f.x - 14, 13.4, f.z - 15] }); });
  // breakfast on the storeys, and people who came to be in the way
  for (const [x, y, z, yaw, pose] of [[-88, H.q1, 16, 130, 'sit'], [-93.4, H.q1, 11, 110, 'loaf'], [-58, H.q1, -14, 30, 'sleep'], [88, H.p3, 20.6, 200, 'wave'], [66, H.p3, 12.6, 20, 'loaf'], [-90, H.p1, -4, 160, 'sit'], [-84, H.p1, 12, 150, 'loaf']] as const) k.spectator([x, y, z], yaw, { pose });
  for (const s of [D.at.p3b + 34, D.at.p1b + 4]) hat(k, D.p(s, D.w(s) + 1.6), 40);
}

/** The last lap: the sheets are down, the building is finished, and there is a ribbon to run through. */
export function opening(k: TrackKit): void {
  const x = LINE_X - 34, z = LANE_Z; k.deco(() => { for (const q of [-13.6, 13.6]) { k.cyl(0.42, 17, { mat: 'white', at: [x, -0.1, z + q], sides: 8 }); k.ball(0.9, { mat: 'paint', tint: C.yellow, at: [x, 17.2, z + q], seg: 10 }); } });
  k.mover('banner', { solid: false, motion: (_t, p, _q, c) => { p.set(0, 26 * (1 - F.ease(1.5, 3.4, c.finalT)) - (c.finalT < 1.5 ? 900 : 0), 0); }, build: () => { k.box(0.3, 4.8, 26, { mat: 'paint', tint: C.rose, at: [x, 11, z] }); k.sign({ at: [x - 0.2, 14.3, z], rot: -90, size: [24, 2.8], text: 'GRAND OPENING', fg: C.cream, font: 'display' }); k.sign({ at: [x - 0.2, 12.1, z], rot: -90, size: [18, 1.4], text: '1 RESIDENT. ALL FLOORS.', fg: C.cream, font: 'display' }); k.sign({ at: [x + 0.2, 13.4, z], rot: 90, size: [20, 3], text: 'THE END (MIND YOUR HEAD)', fg: C.cream, font: 'display' }); } });
}
