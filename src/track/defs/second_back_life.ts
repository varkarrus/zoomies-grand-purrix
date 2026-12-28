// MIDNIGHT SNACK, part 7: everything one collects, knocks over or tiptoes past, the noises, and the flight over the place before the race.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { knock, knockRow, type KnockName } from '../props/knockables.ts';
import { BEHIND, LADDER, LINK, LINKS, RAMP, STOREROOM, TERRACES, WINCH } from './second_back_plan.ts';
import { uphill } from './second_back_ways.ts';
import { beside, FLUE, ground, inKitchen, KITCHEN, RAD } from './second_plan.ts';
import type { Roads } from './second_road.ts';
import { deckAt, tunAt } from './second_cellar.ts';

const headOf = (road: Road, s: number): number => { const f = road.at(s); return Math.atan2(f.tan.x, f.tan.z) / RAD; }, on = (road: Road, s: number, off = 0, y = 0): V3 => { const f = road.at(s); return [f.pos.x + f.right.x * off, f.pos.y + y, f.pos.z + f.right.z * off]; };

export function life(k: TrackKit, r: Roads, things: [string, V3, number][]): void {
  const M = r.meadow.length, C = r.cellar, floor = (s: number, off: number): V3 => { const p = on(C, s, off); return [p[0], LADDER.floor, p[2]]; };
  // boxes: before the shelves, on the upper path, on the planks, at the end of the kitchen, in the hall; and two for whoever comes down with the dishes
  k.items(on(C, 128), headOf(C, 128)); k.items(on(r.meadow, M - 176), headOf(r.meadow, M - 176)); k.items(RAMP[12], 56); k.items(inKitchen([0, 0, 58]), KITCHEN.yaw); k.items(on(r.hall, 112), headOf(r.hall, 112)); k.items([-60, STOREROOM.y, -9.4], 100, { count: 2, gap: 3 });
  // kibble shows the ways, the other ones above all
  k.kibble([floor(158, 9), floor(150, 12)], 2); for (const i of [2, 1, 0]) k.kibble([tunAt(C, i, 0.5), tunAt(C, i, -0.5)], 2); k.kibble([deckAt(C, 82), deckAt(C, 50)], 4);
  k.kibble([uphill(r, 8, -4), uphill(r, 16.6, -7.4, TERRACES[0].y)], 2); k.kibble(WINCH.slice(1, -1), 8, 1.2); k.kibble([uphill(r, 34, 2), uphill(r, 41, 0)], 2, 7); k.kibble([on(r.meadow, M - 100, 4), on(r.meadow, M - 128, 5)], 3); k.kibble([LINK[1], LINK[2], LINK[3]], 3); k.kibble([RAMP[5], RAMP[7], RAMP[9]], 3); k.kibble(RAMP.slice(17, 22), 5);
  k.kibble([[FLUE.x, 84, FLUE.z], [FLUE.x, 58, FLUE.z]], 4, 0); k.kibble(LINKS.slice(1, -1), 7, 1.2); k.kibble([inKitchen([9, 0, 34]), inKitchen([14, 0, 21])], 3); k.kibble([on(r.honey, 44, 4), on(r.honey, 20, 4)], 3);
  k.kibble(BEHIND.slice(3, 9), 5); k.kibble([on(r.pantry, 44, 3), on(r.pantry, 28, 2)], 3); k.kibble([on(r.hall, 98, 0), on(r.hall, 86, -4), on(r.hall, 72, -5)], 3); k.kibble([on(r.lane, 100, 4), on(r.lane, 70, 4)], 3);

  // things to knock over: what stands about in the dark
  things.forEach(([name, at, rot], i) => { if (i % 2) knock(k, name as KnockName, at, { rot, scale: 1.5 }); });
  for (const [s, o, n] of [[50, 6.4, 'candle'], [36, 7, 'jar'], [10, 6.8, 'candle']] as const) knock(k, n, on(r.pantry, s, o), { scale: 1.6, rot: s * 40 });
  knockRow(k, ['mug', 'bowl', 'jar', 'plate', 'glass', 'can', 'pot'], inKitchen([-13.4, 0, 30]), inKitchen([-13.4, 0, 60]), 6, { scale: 1.5, rot: KITCHEN.yaw + 90 }); knockRow(k, ['bottle', 'mug', 'fruit', 'vase'], inKitchen([15.6, 0, 70]), inKitchen([15.6, 0, 96]), 5, { scale: 1.5, rot: KITCHEN.yaw - 90 });
  for (const s of [30, 58, 92, 120, 150, 178]) { const [p] = beside(r.lane, s, s % 4 ? 8.4 : -8.4, 0); knock(k, 'lantern', [p[0], p[1], p[2]], { scale: 1.6 }); if (s % 60 === 30 || s === 92) k.light([p[0], p[1] + 3, p[2]], '#ffbf62', { intensity: 0.9, radius: 20, flicker: 'candle' }); } for (const s of [126, 176, 190]) knock(k, 'lantern', on(C, s, -8.6), { scale: 1.6 });
  // light by which one sees what to leap at
  for (const [p, c, i] of [[floor(66, 0), '#ffc46a', 9], [[...on(C, 42)].map((v, j) => (j === 1 ? LADDER.one.y : v)) as V3, '#ffc46a', 9], [[...on(C, 14)].map((v, j) => (j === 1 ? LADDER.two.y : v)) as V3, '#ffc46a', 8], [uphill(r, 8), '#c8d8ff', 6], [uphill(r, 38, 4), '#c8d8ff', 7]] as [V3, '#ffc46a', number][]) k.light([p[0], p[1] + i, p[2]], c, { intensity: 1, radius: 24 });

  // the neighbours: asleep, or come to see who is making that noise
  for (const [x, z, y, pose] of [[8, 126.6, 200, 'sleep'], [16, 129.4, 190, 'sit'], [36, 132.2, 175, 'loaf'], [50, 132.6, 180, 'sit'], [66, 132.4, 170, 'sleep'], [76, 111.4, 0, 'wave'], [58, 111.4, 0, 'sleep'], [44, 111.6, -10, 'sit']] as const) k.spectator([x, ground(x, z), z], y, { pose });
  for (const [s, o, pose] of [[60, 11.4, 'sleep'], [98, 11, 'sit'], [126, -10.6, 'sleep'], [168, 11, 'sleep'], [222, 11, 'sit']] as const) { const [p, yaw] = beside(r.meadow, s, o); k.spectator(p, yaw + (o > 0 ? 90 : -90), { pose }); } for (const z of [42, 74]) k.spectator(inKitchen([-19.4, 6.2, z + 1]), KITCHEN.yaw + 90, { pose: 'sleep' });

  // noises
  const heard = (name: string, at: V3, size: V3, o: { when?: (t: number, c: { finalT: number }) => boolean } = {}): void => { k.zone('trigger', at, size, { name: `sfx:${name}`, ...o }); };
  heard('creak', [floor(62, 0)[0], -20, floor(62, 0)[2]], [22, 10, 8]); heard('creak', [-173.6, 2, 33], [20, 14, 2]); k.zone('trigger', [-46, -18, 122], [16, 14, 16], { name: 'sfx:monsterYawn' }); heard('feather', on(r.meadow, 66, 0, 5), [4, 12, 22]); heard('whoosh', [FLUE.x, 74, FLUE.z], [14, 6, 14]);
  heard('jar', on(r.pantry, 40, 0, 4), [22, 12, 6]); heard('bell', [-4, 7, 79], [18, 10, 2], { when: (_t, c) => c.finalT >= 0 });

  k.flyover(
    { from: [10, 30, 186], to: [40, 24, 170], lookFrom: [-4, 14, 70], lookTo: [30, 60, -20], dur: 3.6 },
    { from: [-214, 26, 40], to: [-196, 34, 24], lookFrom: [-165, 14, 6], lookTo: [-120, 46, -50], dur: 3.4 },
    { from: on(r.pantry, 56, 2, 9), to: on(r.pantry, 44, 3, 8), lookFrom: on(r.pantry, 26, -4, 7), lookTo: on(r.pantry, 20, -9, 8), dur: 3 },
    { from: [-5, 12, -6], to: [-4, 10, 30], lookFrom: [-4, 7, 40], lookTo: [-4, 7, 76], dur: 3.2 },
  );
}
