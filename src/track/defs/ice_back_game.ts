// BRAIN FREEZE: everything one can pick up, knock over, hear or fly past. Built last, because it hangs on the roads of all the other files.
import type { V3 } from '../../core/types.ts';
import type { Pipe } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { knock } from '../props/knockables.ts';
import * as B from './ice_back_plan.ts';
import { beside, boxes, kinds } from './ice_game.ts';
import { highRoad } from './ice_back_wave.ts';
import { C } from './ice_look.ts';
import * as P from './ice_plan.ts';

const { Y, Z } = P, { DOCK, LID, CHERRY, OVER } = B;

export function game(k: TrackKit, S: Pipe): void { pickings(k, S); breakables(k); noises(k); shots(k); }

function pickings(k: TrackKit, S: Pipe): void {
  boxes(k, B.HALL, 92); k.items([DOCK.x1 + 8.5, DOCK.y1, Z], 90, { count: 5, gap: 3 }); k.items(P.sub(64, -1, P.subFloor(64)), 90, { count: 5, gap: 2.5 }); k.items([282, Y.lake, P.LAKE.z], -90, { count: 6, gap: 3.4 }); { const back = [...P.TERRACE].reverse(); boxes(k, back, 78); }
  k.items([-150, Y.cave + 1.2, 44.6], 90, { count: 3, gap: 3 }); k.items([22, P.spine(22), Z], 90, { count: 2, gap: 2 }); boxes(k, B.LUGE, 92, 3, 2.2); boxes(k, B.BARREL, 62, 5, 2.5); k.items([LID.at[0] + 8, Y.top, -35], -76, { count: 3, gap: 2.8 });
  // round the straw, the way the road goes
  k.kibble([[-196, 9, 38], [-203, 6.6, 37], [-205.6, 0, 37]], 3, 0.6); { const n = 11; for (let i = 0; i < n; i++) { const s = 14 + (i / (n - 1)) * 74, q = S.at(s, B.twist(s), 1); k.kibble([q.at, q.at], 1, 0); } } for (const s of [26, 34, 42]) { const q = S.at(s, 0, 1); k.kibble([q.at, q.at], 1, 0); }
  k.kibble([20, 40, 60].map((s) => beside(k, [...P.ESCAPE].reverse(), s, 0)), 4); k.kibble([112, 124, 136].map((s) => beside(k, B.HALL, s, -4.6)), 4); k.kibble([[-48, -64, 41.2], [-38, -60.5, 40.6], [-28, -58, Z]], 3, 0); k.kibble([[4, P.spine(4), Z], [30, P.spine(30), Z], [60, P.spine(60), Z]], 5);
  k.kibble([[DOCK.x1 - 1.4, -70, Z], [DOCK.x1 - 1.4, -58, Z]], 4, 0); k.kibble([[DOCK.x2 - 1.4, -53, Z], [DOCK.x2 - 1.4, -40, Z]], 4, 0); k.kibble([92, 85, 78].map((f) => P.sub(f, 2, P.subFloor(f))), 4); k.kibble([[113, -33.4, 45.6], [118, -30.6, 46], [126, -31.6, 46.1]], 3);
  k.kibble([42, 74, 104, 128].map((s) => beside(k, B.LUGE, s, 0)), 5); k.kibble(highRoad(k), 5, 0); k.kibble([92, 104, 116, 128].map((s) => beside(k, B.BARREL, s, -3.4)), 4); k.kibble([[142, 14, -12.6], [134, 20.6, -15], [126, 22.4, -17]], 3, 0); k.kibble([[OVER.x + 1.3, 39, OVER.z], [OVER.x + 1.3, 49, OVER.z]], 3, 0); k.kibble(B.HOOPS.map(([x, y, z]): V3 => [x, y - 0.6, z]), 11, 0); k.kibble([24, 42, 60, 78].map((s) => beside(k, P.RUNNY, s, 0)), 4); k.kibble([30, 48, 100, 120].map((s) => beside(k, [...P.TERRACE].reverse(), s, s < 60 ? 3.6 : -3.6)), 4);
}

function breakables(k: TrackKit): void {
  kinds(k); for (const x of [-140, -128, -104, -92, -80]) for (const q of [-1, 1]) k.knock('cornet', [x, P.snow(x, Z + q * 12.4) + 0.1, Z + q * 12.4]);
  for (const s of [40, 58, 76, 104, 128, 150, 168]) k.knock('snowball', beside(k, B.HALL, s, (s % 4 ? -1 : 1) * 6.4)); for (const [x, z] of [[94, 33.4], [97, 47], [101, 32.8], [104, 47.4]]) knock(k, 'can', [x, DOCK.y1, z], { scale: 1.5 });
  for (const [f, x, n] of [[24, -4.4, 'mug'], [40, -4.4, 'mug'], [66, -4.6, 'plate'], [88, -4.7, 'goblet'], [118, -4, 'mug'], [122, -4.4, 'bottle'], [130, -4.6, 'can'], [133, -5, 'can']] as [number, number, 'mug'][]) knock(k, n, P.sub(f, x, P.subFloor(f)), { scale: 1.3 });
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) k.knock('skittle', [256.6 - r * 1.9, Y.lake, -18.6 + (i - r / 2) * 2.1], { rot: 90 }); // on the ice, where the other side has none: ten pins, set up for this direction
  for (const [s, x] of [[30, 6.2], [36, 6.4], [60, -6.3], [66, -6.4]]) k.knock('cornet', beside(k, [...P.WOOD].reverse(), s, x)); for (const [s, x] of [[46, 6.6], [52, 6.6]]) k.knock('tub', beside(k, [...P.TERRACE].reverse(), s, x), { color: k.rng.pick([C.rasp, C.mint, C.mango]) });
}

function noises(k: TrackKit): void {
  const hear = (name: string, p: V3, size: V3, o: { when?: (t: number, c: { finalT: number }) => boolean } = {}): void => { k.zone('trigger', p, size, { name: `sfx:${name}`, ...o }); };
  hear('bubbleIn', [-205, 4, 37], [10, 12, 24]); hear('bubblePop', [B.BOTTLE[0], Y.cave + 1.5, B.BOTTLE[2]], [7, 4, 7]); hear('monsterYawn', [B.GERALD[0] + 9, 9, B.GERALD[2]], [6, 8, 20]); hear('creak', [DOCK.x2 + 6, DOCK.y2 + 5, Z], [6, 12, 20]);
  hear('sonar', P.sub(138, 0, 4), [8, 20, 20]); hear('organSting', P.sub(98, 0, 4), [6, 20, 20]); hear('whoosh', [CHERRY[0], Y.top + 3, CHERRY[2]], [9, 8, 9]); hear('iceCrack', [40, Y.cave + 10, Z], [10, 34, 50], { when: (_t, c) => c.finalT >= 0 }); hear('geyser', [70, Y.cave + 13, Z], [8, 34, 46], { when: (_t, c) => c.finalT >= 0 }); hear('geyser', P.sub(22, 0, 6), [18, 20, 6], { when: (_t, c) => c.finalT >= 0 }); hear('cannon', [279, 40, Z], [6, 14, 24]); hear('iceCrack', [333, 52, 24], [30, 14, 6]); hear('whoosh', [299, 45, -34], [5, 12, 24]);
  k.zone('trigger', [-199, Y.stand + 5, Z - 1], [6, 12, 26], { name: 'my-music:drop' }); k.zone('trigger', P.sub(99, 0, 6), [24, 24, 150], { name: 'fader:filter', rot: [P.SUB.pitch, P.SUB.yaw, 0] }); // silence at the rim; and in the boat the band plays behind a bulkhead, which opens towards the nose
  k.zone('reverb', P.sub(76, 0, 6), [150, 80, 26], { power: 0.35, name: 'tunnel' }); k.zone('reverb', [36, -50, 30], [170, 50, 110], { power: 0.9, name: 'cavern' }); k.zone('reverb', [-150, -40, 0], [200, 70, 130], { power: 0.7, name: 'cavern' });
}

function shots(k: TrackKit): void {
  k.flyover({ from: [-150, 46, 118], to: [-168, 27, 74], lookFrom: [-216, 14, 37], lookTo: [-216, 5, 37], dur: 3.4 }, { from: [30, -52, 14], to: [72, -48, 22], lookFrom: [96, -58, 40], lookTo: [126, -36, 40], dur: 3.4 }, { from: [196, 34, 30], to: [170, 24, 14], lookFrom: [120, 28, -20], lookTo: [96, 32, -26], dur: 3.4 }, { from: [-56, 32, 54], to: [-84, 15, 34], lookFrom: [-118, 12, 40], lookTo: [-150, 9, 40], dur: 3.2 });
}
