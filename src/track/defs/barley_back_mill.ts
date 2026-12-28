// MIST OPPORTUNITY, part 4: the mill and the mill race after closing time. The miller has gone to bed and has turned the water off; the road goes round his house and up the dry bed.
import type { Hex, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { flat, from, LIFT, WHEEL } from './barley_plan.ts';
import { railing } from './barley_field.ts';
import { arches, rails, weir, wheel } from './barley_mill.ts';
import { DOWN, lie, MILLER, PLANKS } from './barley_back_plan.ts';

const OAK: Hex = '#8f6040', CREAM: Hex = '#fff3dc';

/** The bed of the race: cracked mud where the water was, the parapets, and at every weir the boards people have put there to get up. */
function bed(k: TrackKit, road: Road): void {
  const F = road.frames.filter((f) => f.s > 22), P = (f: (typeof F)[number]): { p: V3 } => ({ p: [f.pos.x, f.pos.y, f.pos.z] });
  k.sweep(F.map((f): { p: V3 } => ({ p: [f.pos.x, f.pos.y + 0.07, f.pos.z] })), [[-8, 0], [8, 0]], { mat: 'mud', only: 'visual' });
  for (const s of [-1, 1]) k.sweep(F.filter((f, i) => i % 3 === 0).map((f, i, L) => ({ ...P(f), w: i < L.length - 1 ? 1.5 : -0.1 })), (f) => (s > 0 ? [[8, -1], [8, f.w], [9.6, f.w], [9.6, -2]] : [[-9.6, -2], [-9.6, f.w], [-8, f.w], [-8, -1]]), { mat: 'stone', caps: true }); // they rise out of the ground: with an open end, whoever ran along the edge ran on inside them
  let n = 0; for (let i = 1; i < F.length - 1; i++) if (F[i].tan.y < -0.25) {
    let j = i; while (j < F.length - 1 && F[j].tan.y < -0.25) j++; const a = F[Math.max(0, i - 2)].pos, b = F[Math.min(F.length - 1, j + 1)].pos; weir(k, [a.x, a.y, a.z], [b.x, b.y, b.z], true);
    const run = Math.hypot(a.x - b.x, a.y - b.y), pitch = Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI; for (const z of [-4.6, 0, 4.6]) k.box(4.2, 0.12, run + 0.6, { mat: 'planks', tint: z ? '#ffffff' : '#ffe0b0', at: [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.16, a.z + z], rot: [-pitch, 90, 0], surf: { type: 'ramp', foot: 'wood' } });
    n++; i = j + 1;
  }
}

/** The house, asleep, the posts of the wheel, planks up to the top of it, and what holds everybody else back. */
function mill(k: TrackKit, road: Road): void {
  const [wx, wy, wz] = WHEEL.at; wheel(k, -0.42, true); for (const s of [-1, 1]) k.box(2.4, wy - 34, 2.4, { mat: 'wood', at: [wx, 34, wz + s * 7.4] }); k.box(26, 1.6, 20, { mat: 'stone', at: [-151, 44.4, -104] });
  const { at, rot, w, d } = MILLER; S.house(k, at, { rot, w, d, base: 12, floors: 3, roof: 'gable', ridge: 'x', color: '#fff0d8', roofColor: '#c4553f', mural: false, lit: 0.15, seed: 5, shop: 'THE MILL' }); N.tree(k, [-176, lie(-176, -117), -117], { scale: 0.42, seed: 1 });
  k.sign({ at: from(at, rot, d / 2 + 1.5, 7.6, 6.2), rot, size: [6.4, 2.6], text: 'CLOSED\n(HE IS ASLEEP)', fg: CREAM, bg: '#a8473c', border: CREAM });
  // the way into the wheel
  k.road(PLANKS.map((p) => ({ p, w: 3.4 })), { mat: 'wood', side: 'wood', thick: 0.6 }); k.zone('cannon', [-137, 69.5, -92.7], [24, 13, 10], { path: DOWN, power: (c) => 3.1 / (c.pace ?? 1) ** 2 });
  const [ex, ey, ez] = PLANKS[PLANKS.length - 1]; for (const s of [-1, 1]) k.box(0.8, ey - 44, 0.8, { mat: 'wood', at: [ex + 1, 44, ez + s * 2.8], solid: false });
  k.sign({ at: [-99, 69.6, -88.6], rot: 76, size: [8.4, 3], text: 'OLD LIFT. ONLY GOES DOWN', fg: '#fff3d0', bg: '#2f6fae', border: '#fff3d0', double: true }); for (const s of [-1, 1]) k.box(0.5, 6.6, 0.5, flat(OAK, [-99 + 0.7 * s, 63, -88.6 + 2.8 * s], { solid: false }));
  // a hedge along the edge from the gate to the mill, where one sees the race lying right below and would like to
  const hedge = (x0: number, x1: number, tall = 13): void => { const p = [x0, (x0 + x1) / 2, x1].map((x): { p: V3 } => ({ p: [x, 63.6 - 0.17 * Math.max(0, -164 - x), -87.6] })); k.sweep(p, [[-1.3, -2.6], [-1.1, 2.3], [-0.5, 3.1], [0.5, 3.1], [1.1, 2.3], [1.3, -2.6]], { mat: 'hedge', caps: true, solid: false }); for (const [a, b] of [[-3, tall], [tall, -3]]) k.sweep(p, [[0, a], [0, b]], { mat: 'hedge', only: 'collision', surf: 'slick' }); };
  // the wall that carries the farm road over the yard, with buttresses, and how high the water has been
  k.box(59, 18, 1.6, { mat: 'arch', at: [-122.5, 43.6, -88.5], surf: 'slick' }); for (const x of [-101, -112, -123.4, -141.4]) k.box(1.8, 14, 1.6, { mat: 'stone', at: [x, 44, -89.8], surf: 'slick' });
  for (const [i, [y, says]] of ([[56.4, '1974'], [53.8, 'THE BIG ONE'], [51.2, 'LAST TUESDAY']] as const).entries()) { k.box(9.6, 0.2, 0.1, flat(CREAM, [-117.6, y - 1.2, -89.36], { solid: false })); k.sign({ at: [-117.6, y, -89.38], rot: 180, size: [7.4 - i * 0.2, 1.7], text: says, fg: '#4a3b52', bg: '#ffd24a', border: '#4a3b52' }); }
  k.blocker(28, 1, 4.6, { at: [-111, 50, -91.7], surf: 'kill' }); // between that wall and the race there is a ditch: whoever flies past the wheel is fetched out of it at once
  // round the bend outside: a fence, and behind it trees, so that one sees from the yard already that there is a bend
  railing(k, road, 16, 172, -10.8, undefined, lie); const c = [-168, -100]; for (const [i, [x, z]] of ([[-196, -62], [-212, -74], [-224, -90], [-220, -106], [-226, -122], [-212, -136], [-196, -148], [-178, -152], [-160, -150]] as const).entries()) { const at: V3 = [x, lie(x, z) - 0.2, z]; if (i % 4 === 2) N.cypress(k, at, { scale: 0.42, seed: i & 1, solid: false }); else N.tree(k, at, { scale: 0.5 + 0.08 * Math.sin(i * 2.7), seed: i % 3, solid: false, rot: Math.atan2(c[0] - x, c[1] - z) * 57.3 }); }
  hedge(-64, -103); hedge(-103, -126); hedge(-126, -133.4, 3.2); hedge(-133.4, -148); hedge(-148, -164); hedge(-164, -184);
}

/** Ducks, waiting for the water. They were told at six. */
function queue(k: TrackKit): void {
  const y = 53.9; for (const [i, x] of [-60, -57.6, -55, -52.6, -50].entries()) { k.place(i === 2 ? 'duckling' : 'duck', { at: [x, y, -98.2 + 0.2 * Math.sin(i * 3)], rot: 90 + 8 * Math.sin(i * 2), scale: 1.2, solid: false }); if (i % 2 === 0) k.deco(() => { k.box(0.9, 0.7, 0.5, flat(['#5b8fd0', '#d8503f', '#6fae5a'][i / 2], [x - 1, y, -97.2])); k.box(0.3, 0.16, 0.12, flat('#4a3b52', [x - 1, y + 0.7, -97.2])); }); }
  k.sign({ at: [-45.6, y + 3.6, -97.2], rot: -90, size: [5.4, 2.4], text: 'WATER FROM 6 A.M.\nPLEASE QUEUE HERE', fg: '#4a3b52', bg: '#ffd24a', border: '#4a3b52', double: true }); k.cyl(0.18, 3, flat(OAK, [-45.4, y - 0.4, -97.2], { sides: 6 }));
}

export function water(k: TrackKit, race: Road, round: Road): void {
  bed(k, race); rails(k, race, 104, -109); rails(k, race, 104, -100, -1); arches(k, race, -112, 104, 27); mill(k, round); queue(k);
  S.rowBoat(k, [38, 65.3, -97.3], { scale: 0.34, rot: 88, tilt: 14, color: '#5b8fd0', text: 'LOW TIDE' }); k.kibble(LIFT.slice(2, 7).reverse(), 6, 0.4);
}
