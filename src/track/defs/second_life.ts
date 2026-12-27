// SECOND BREAKFAST, part 12: everything one collects, knocks over or waves at, the noises, and the flight over the place before the race.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { knock, knockRow, type KnockName } from '../props/knockables.ts';
import { hallThings } from './second_hall.ts';
import { beside, FLUE, ground, inKitchen, KITCHEN, RAD, SACKS, SAUSAGES, SHAFT, STORE } from './second_plan.ts';
import type { Roads } from './second_road.ts';
import { tunAt } from './second_cellar.ts';

const headOf = (road: Road, s: number): number => { const f = road.at(s); return Math.atan2(f.tan.x, f.tan.z) / RAD; }, on = (road: Road, s: number, off = 0, y = 0): V3 => { const f = road.at(s); return [f.pos.x + f.right.x * off, f.pos.y + y, f.pos.z + f.right.z * off]; };

export function life(k: TrackKit, r: Roads): void {
  // boxes: in the hall, in front of the dough, on the roof, in the gully, in the flour store, beside the pool
  k.items([-4, 3, 60], 180); k.items(inKitchen([3.4, 0, 14]), KITCHEN.yaw); k.items(on(r.meadow, 44), headOf(r.meadow, 44)); k.items(on(r.gully, 58, 0, 0.1), headOf(r.gully, 58), { count: 3 }); k.items(STORE[2], -64, { count: 2, gap: 3 }); k.items(on(r.cellar, 138), headOf(r.cellar, 138));
  // kibble shows the ways, the other ones above all
  k.kibble([[34, 0, 116.6], [20, 0, 114.6], [6, 0.4, 106]], 5); k.kibble([STORE[1], STORE[3], STORE[5]], 4); k.kibble([[SHAFT.at[0] + 1.6, 7, SHAFT.at[2] + 2.8], [SHAFT.at[0] + 1.6, 24, SHAFT.at[2] + 2.8]], 4, 0); k.kibble([on(r.pantry, 40), on(r.pantry, 60), on(r.pantry, 80)], 4); k.kibble([[-113, 18, SACKS.z - 1.2], [-113, 25, SACKS.z - 1.2]], 3, 0);
  k.kibble(SAUSAGES.slice(1, -1), 9, 1.2); k.kibble([on(r.honey, 20, -5), on(r.honey, 38, -5.4), on(r.honey, 56, -3)], 4); k.kibble([inKitchen([-9, 0, 70]), inKitchen([-10, 0, 84]), inKitchen([-6, 0, 98])], 4); k.kibble([on(r.meadow, 88, 5), on(r.meadow, 112, 5), on(r.meadow, 136, 3)], 5); k.kibble([on(r.meadow, 190, -5), on(r.meadow, 216, -5), on(r.meadow, 236, -3)], 5); k.kibble([on(r.gully, 10), on(r.gully, 88)], 5);
  k.kibble([on(r.cellar, 92, -5), on(r.cellar, 110, -5.4), on(r.cellar, 126, -4)], 4); for (const i of [0, 1, 2]) k.kibble([tunAt(r.cellar, i, -0.5), tunAt(r.cellar, i, 0.5)], 2); k.kibble([on(r.lane, 26, -5), on(r.lane, 48, -5.4), on(r.lane, 66, -4)], 5);

  // things to knock over
  for (const [name, at, rot] of hallThings) knock(k, name as KnockName, at, { rot, scale: 1.5 });
  for (const [s, o, n] of [[24, 2.4, 'fruit'], [36, -2.8, 'jar'], [50, 2.8, 'can'], [62, -2.4, 'fruit'], [74, 2.6, 'jar']] as const) knock(k, n, on(r.pantry, s, o), { scale: 1.6, rot: s * 40 });
  knockRow(k, ['mug', 'bowl', 'jar', 'plate', 'glass', 'can', 'pot'], inKitchen([-13.4, 0, 30]), inKitchen([-13.4, 0, 94]), 12, { scale: 1.5, rot: KITCHEN.yaw + 90 }); knockRow(k, ['bottle', 'mug', 'fruit', 'vase'], inKitchen([15.6, 0, 66]), inKitchen([15.6, 0, 96]), 6, { scale: 1.5, rot: KITCHEN.yaw - 90 });
  for (const s of [30, 58, 92, 120, 150, 178]) { const [p] = beside(r.lane, s, s % 4 ? 8.4 : -8.4, 0); knock(k, 'pot', [p[0], p[1], p[2]], { scale: 1.5, look: 1 }); } for (const s of [96, 126, 176, 190]) knock(k, 'lantern', on(r.cellar, s, -8.6), { scale: 1.6 });

  // the neighbours are up, too
  for (const [x, z, y] of [[8, 126.6, 200], [16, 129.4, 190], [26, 131.6, 180], [36, 132.2, 175], [50, 132.6, 180], [66, 132.4, 170], [76, 111.4, 0], [88, 112, 10], [58, 111.4, 0], [44, 111.6, -10]] as const) k.spectator([x, ground(x, z), z], y); for (const [s, o] of [[60, 11.4], [98, 11], [126, -10.6], [168, 11], [222, 11], [262, 11]] as const) { const [p, yaw] = beside(r.meadow, s, o); k.spectator(p, yaw + (o > 0 ? 90 : -90)); }
  for (const z of [42, 74]) k.spectator(inKitchen([-19.4, 6.2, z + 1]), KITCHEN.yaw + 90, { pose: 'loaf' });

  // noises
  const heard = (name: string, at: V3, size: V3): void => { k.zone('trigger', at, size, { name: `sfx:${name}` }); };
  heard('bell', [-4, 7, 79], [18, 10, 2]); heard('jar', on(r.pantry, 6, 0, 4), [6, 12, 22]); heard('creak', [-173.6, 8, 33], [20, 12, 2]); heard('feather', on(r.meadow, 66, 0, 5), [4, 12, 22]); k.zone('trigger', [-46, -18, 122], [16, 14, 16], { name: 'sfx:monsterYawn' }); k.zone('trigger', [20, 5, 118], [4, 12, 26], { name: 'sfx:monsterYawn', when: (_t, c) => c.finalT >= 0 }); /* somebody has smelled breakfast */ heard('whoosh', [FLUE.x, 70, FLUE.z], [14, 6, 14]);

  k.flyover(
    { from: [150, 40, 190], to: [60, 34, 176], lookFrom: [40, 20, 40], lookTo: [-4, 16, 70], dur: 3.6 },
    { from: inKitchen([0, 9, 6]), to: inKitchen([-4, 11, 92]), lookFrom: inKitchen([0, 5, 60]), lookTo: inKitchen([0, 7, 160]), dur: 3.4 },
    { from: [40, 100, -6], to: [-34, 90, 0], lookFrom: [-40, 62, -60], lookTo: [-120, 36, -40], dur: 3.4 },
    { from: [118, 15, 128], to: [84, 7, 122], lookFrom: [40, 8, 122], lookTo: [20, 6, 119], dur: 3 },
  );
}
