// LONG, LONG AGO, who is about: a butterfly that somebody will not leave alone, people under leaves, the signs for this direction.
import { Quaternion, Vector3 } from 'three';
import type { Hex, Motion, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { AT, FUTURE, LAPS, PARK, STONE, ground, here, type Era, type P } from './time_plan.ts';
import { on } from './time_life.ts';
import { person, type Who } from './time_beasts.ts';
import { WAYS, back } from './time_back_plan.ts';
import { GOLD, INK, PINK, WHITE, flat, stone } from './time_shapes.ts';

const inside = (k: TrackKit, era: Era, fn: () => void): void => { k.group({ at: AT[era] }, fn); }, Y = new Vector3(0, 1, 0);
const FUR: Who = { fur: true, cut: 'wild' }, WINGS: Hex[] = [PINK, '#ffd84a', '#7ae0ff', '#c8a0ff'];

function flutter(k: TrackKit, at: V3, c: Hex, s: number, tilt: number): void { k.group({ at, scale: s, rot: [0, tilt * 3, tilt] }, () => { k.tube([[0, 0, -0.7], [0, 0, 0.8]], 0.14, flat(INK, undefined, { sides: 4 })); for (const q of [-1, 1]) { k.cloth([q * 0.1, 0, 0.7], [q * 1.7, 0.9, 1.3], [q * 1.4, 0.8, -0.1], [q * 0.1, 0, -0.1], { mat: 'flat', tint: c }); k.cloth([q * 0.1, 0, 0], [q * 1.2, 0.7, -0.2], [q * 0.9, 0.5, -1.2], [q * 0.1, 0, -0.5], { mat: 'flat', tint: c }); } }); }

/** The last butterfly of the day after tomorrow sits in a glass case in the middle of the road. Leave it alone. Nobody does. From then on there are butterflies wherever one goes, and that is earlier. */
function butterfly(k: TrackKit): void {
  const { at: c, yaw } = on(k, FUTURE, back(LAPS.home), 0.8), out = (t: number, x: Parameters<typeof F.since>[1]): number => F.since(t, x, 'butterfly'), O: V3 = [c[0], c[1], c[2]];
  inside(k, FUTURE, () => {
    F.remember(k, 'butterfly', [O[0], O[1] + 3, O[2]], [4.6, 7, 4.6]); k.zone('trigger', [O[0], O[1] + 3, O[2]], [4.6, 7, 4.6], { name: 'sfx:knockGlass' });
    k.group({ at: O, rot: yaw + 180 }, () => { k.deco(() => k.cyl(2.3, 0.14, { mat: 'white', at: [0, 0, 0], sides: 18 })); k.group({ at: [9.6, 0, 0], rot: -18 }, () => { k.cyl(0.2, 3, flat(WHITE, [0, 0, 0], { sides: 6 })); k.sign({ at: [0, 4.4, 0], size: [7.4, 3.4], text: 'THE LAST BUTTERFLY\nLEAVE IT ALONE', font: 'display', fg: '#ffffff', bg: '#4a3a9a', border: '#7ae0ff', shape: 'round' }); }); });
  });
  const gone = (fn: (p: Vector3, q: Quaternion) => void): Motion => here(FUTURE, (t, p, q, x) => { if (out(t, x) >= 0) { p.set(0, -300, 0); q.identity(); } else fn(p, q); });
  k.mover('glass case', { solid: false, castShadow: false, motion: gone((p, q) => { p.set(...O); q.identity(); }), build: () => k.deco(() => { k.cyl(1.7, 3.4, { mat: 'tubeglass', at: [0, 0.2, 0], sides: 14 }); k.ball(1.7, { mat: 'tubeglass', at: [0, 3.6, 0], seg: 12, part: 0.5 }); k.torus(1.75, 0.16, flat(GOLD, [0, 0.3, 0], { seg: 18, sides: 5 })); k.ball(0.26, flat(GOLD, [0, 5.4, 0], { seg: 7 })); }) });
  k.mover('the last butterfly', { solid: false, motion: here(FUTURE, (t, p, q, x) => { const s = Math.max(0, out(t, x)), a = t * 1.7, R = Math.min(9, s * 5) + 0.25; p.set(O[0] + Math.sin(a) * R, O[1] + 2.4 + Math.min(7, s * 4) + 0.5 * Math.sin(t * 5), O[2] + Math.cos(a) * R); q.setFromAxisAngle(Y, a + Math.PI / 2); }), build: () => k.deco(() => flutter(k, [0, 0, 0], PINK, 1.1, 0)) });
  // small causes
  const swarm = (era: Era, i: number, at: V3, n: number): void => { k.mover(`swarm${era}${i}`, { solid: false, castShadow: false, motion: here(era, (t, p, q, x) => { if (out(t, x) < 0) { p.set(0, -300, 0); q.identity(); return; } p.set(at[0], at[1] + 1.2 * Math.sin(t * 1.9 + i), at[2]); q.setFromAxisAngle(Y, t * (i % 2 ? 0.8 : -0.9)); }), build: () => k.deco(() => { for (let j = 0; j < n; j++) { const a = j * 2.4; flutter(k, [Math.sin(a) * (2 + j * 0.8), (j * 1.7) % 4, Math.cos(a) * (2 + j * 0.8)], WINGS[(i + j) % 4], 0.9 + (j % 3) * 0.3, j % 2 ? 20 : -20); } }) }); };
  const beside = (era: Era, list: P[], t: number, side: number, up: number): V3 => { const m = on(k, era, list, t), q = on(k, era, list, t, side * (m.w + 5)); return [q.at[0], q.at[1] + up, q.at[2]]; }, Pk = LAPS.park, St = LAPS.stone;
  swarm(PARK, 0, beside(PARK, back(LAPS.home), 0.35, 1, 5), 5); swarm(PARK, 1, beside(PARK, back(Pk.play), 0.5, -1, 5), 5); swarm(PARK, 2, beside(PARK, back(Pk.lawn), 0.5, 1, 5), 5);
  swarm(STONE, 0, beside(STONE, back(LAPS.home), 0.3, -1, 6), 8); swarm(STONE, 1, beside(STONE, back(St.rim), 0.4, 1, 6), 8); swarm(STONE, 2, beside(STONE, back(St.tar), 0.5, 1, 6), 8); swarm(STONE, 3, beside(STONE, back(St.meadow), 0.5, -1, 6), 8);
}

/** It looks as if it might come down in a minute, so one takes a leaf. */
function umbrellas(k: TrackKit): void {
  const stand = (list: P[], t: number, side: number, i: number): void => { const m = on(k, STONE, list, t), q = on(k, STONE, list, t, side * (m.w + 4.6 + i % 2)), y = ground(STONE, q.at[0], q.at[2]), rot = Math.atan2(m.at[0] - q.at[0], m.at[2] - q.at[2]) * 180 / Math.PI; k.group({ at: [q.at[0], y, q.at[2]], rot }, () => { person(k, [0, 0, 0], { ...FUR, left: [1.3, 6.6, 0.6], small: i % 3 === 2 ? 0.7 : 1 }); k.deco(() => k.group({ scale: i % 3 === 2 ? 0.7 : 1 }, () => { k.tube([[1.3, 6, 0.6], [1.1, 9.2, 0.5]], 0.14, flat('#5a8a3a', undefined, { sides: 4 })); k.cone(3, 1.5, flat(i % 2 ? '#6fae3c' : '#4f9a48', [1.1, 9, 0.5], { sides: 7, rot: [6, 0, -8] })); })); }); };
  const tar = back(LAPS.stone.tar), meadow = back(LAPS.stone.meadow), home = back(LAPS.home); stand(home, 0.56, 1, 2); stand(tar, 0.36, 1, 1); stand(tar, 0.6, -1, 4); stand(meadow, 0.26, 1, 5);
  const q = on(k, STONE, meadow, 0.5, 0), s = on(k, STONE, meadow, 0.5, q.w + 6); k.group({ at: [s.at[0], ground(STONE, s.at[0], s.at[2]), s.at[2]], rot: q.yaw + 200 }, () => { k.box(9.6, 6.6, 1.3, { ...stone('#f0dcc4', [0, -0.5, 0], { round: 0.6, rot: [-4, 0, 2] }) }); k.sign({ at: [0, 3, 0.96], rot: [-4, 0, 2], size: [8.6, 4.6], text: 'IT WILL\nMISS', font: 'hand', fg: '#b8482e' }); });
}

/** Everything the front points at lies behind one now, so the bends have got posts of their own, on the outside, looking at whoever comes. */
function posts(k: TrackKit): void {
  const post = (era: Era, list: P[], t: number, off = 4.4): void => { const m = on(k, era, list, t), bend = on(k, era, list, t + 0.05).yaw - on(k, era, list, t - 0.05).yaw, side = Math.sin(bend / 57.3) > 0 ? 1 : -1, a = on(k, era, list, t, side * (m.w + off)), icon = side > 0 ? 'arrowL' : 'arrowR', y = Math.max(ground(era, a.at[0], a.at[2]), a.at[1] - 3); // outside of a bend to the left = on the right, and the arrow points left
    k.group({ at: [a.at[0], y, a.at[2]], rot: m.yaw + 180 }, () => {
      if (era === STONE) { k.box(6.8, 6.2, 1.3, { ...stone('#f0dcc4', [0, -0.5, 0], { round: 0.6, rot: [-5, 0, 2] }) }); k.sign({ at: [0, 2.8, 0.98], rot: [-5, 0, 2], size: [4.4, 4.4], icon, fg: '#b8482e' }); }
      else if (era === PARK) { for (const q of [-1, 1]) k.cyl(0.3, 5.4, flat('#2f7a5a', [q * 2, -0.4, 0], { sides: 6 })); k.sign({ at: [0, 4.6, 0.36], size: [6, 3.4], icon, fg: '#fff4dc', bg: '#2f7a5a', border: '#ffc23c', shape: 'round' }); }
      else { k.box(6.4, 0.5, 1, { mat: 'white', at: [0, 1.6, 0] }); for (const q of [-1, 1]) k.cyl(0.3, 2, { mat: 'white', at: [q * 2.4, -0.3, 0], sides: 8 }); k.sign({ at: [0, 4.2, 0.1], size: [6, 4], icon, fg: '#ffffff', bg: '#4a3a9a', border: '#ff7ad0', shape: 'round' }); } }); };
  inside(k, STONE, () => { const L = LAPS.stone; post(STONE, back(LAPS.home), 0.72); post(STONE, back(L.slide), 0.16); post(STONE, back(L.rim), 0.5); post(STONE, back(L.tar), 0.42); post(STONE, back(L.meadow), 0.58); });
  inside(k, PARK, () => { const L = LAPS.park; post(PARK, back(LAPS.home), 0.72); post(PARK, back(L.play), 0.4); post(PARK, WAYS.park.market, 0.2); });
  inside(k, FUTURE, () => { const L = LAPS.future; post(FUTURE, back(LAPS.home), 0.72); post(FUTURE, back(L.deck), 0.5, 2.4); post(FUTURE, back(L.ramp), 0.4, 2.4); });
}

export function life(k: TrackKit): void { butterfly(k); inside(k, STONE, () => umbrellas(k)); posts(k); }
