// 3:00 AM, what racers look for: boxes, kibble along the lines worth finding, things to knock over, those who are up as well, echoes, first pictures.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { knock, type KnockName } from '../props/knockables.ts';
import { onBed } from './threeam_bed.ts';
import { ringPts } from './threeam_clock.ts';
import { GULP, ROOM } from './threeam_cupboard.ts';
import { CABLE, FALLEN, FISHBONE, HAM, JELLY } from './threeam_fridge.ts';
import { LEAPJELLY, onWorktop } from './threeam_gravity.ts';
import { spot } from './threeam_hall.ts';
import { BOWL, FRIDGE, HALL, HOURS, TOAST, TUMBLE, brim, cupPen, dial, islandSpot, outPts, pipePts, sinkPts } from './threeam_plan.ts';
import { LOOPS, chain } from './threeam_sink.ts';
import { onTable } from './threeam_start.ts';

const RAD = Math.PI / 180, up = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
const yawOf = (r: Road, s: number): number => { const t = r.at(s).tan; return Math.atan2(t.x, t.z) / RAD; };
const on = (r: Road, s: number, x = 0, y = 0): V3 => { const f = r.at(s); return [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y]; };

function boxes(k: TrackKit, ring: Road, ham: Road, cup: Road): void {
  k.items([22, 0, -78], 90, { count: 6 }); k.items(on(ham, 48), yawOf(ham, 48), { count: 5 }); k.items(on(ring, 76), yawOf(ring, 76), { count: 5 }); k.items(onBed(25, 0, 0.1), -90, { count: 4, gap: 2.5 }); k.items(on(cup, cup.length - 10), yawOf(cup, cup.length - 10), { count: 5 }); k.items([-166, 0, -78], 90, { count: 5 });
  k.items(onTable(110, 6), -20, { count: 2 }); k.items([-7, FRIDGE.gallery, 120.8], -90, { count: 2 }); k.items(onWorktop(26, 90.7), 190, { count: 2, lift: -1.1 });
}

function kibble(k: TrackKit): void {
  // straight on where the road turns left: the cookbook, the chair, the table
  k.kibble([[88, 0, -79], [98, 0, -76.5], [107.5, 0, -71.5], [113, 0.6, -66]], 5); k.kibble([[119, 4, -54.4], [121.6, 12.4, -46], [121.4, 17.4, -34], onTable(119.8, -20)], 4); k.kibble([onTable(111, 4), onTable(104.5, 22.7), onTable(98.8, 38.6)], 5); k.kibble([onTable(96, 45, 3), [84, 27, 72], [70, 25, 100], [58, 21, 122]], 6, 0);
  // over the gaps
  k.kibble([[104.8, 2.4, -19], [105.1, 4.2, -14], [105.5, 3.4, -9]], 3, 0); k.kibble([[107.9, 4.8, 16], [108.9, 6.6, 20.5], [109.8, 6, 25]], 3, 0); k.kibble([[-51, 22.8, 136], [-58, 24, 136], [-65, 21.6, 136], [-71, 17, 136.1]], 4, 0);
  // the open door, and the drawbridge
  const door = spot(37, 0, -HALL.half).p; k.kibble([[112, 6.5, 66], door, [112, 7.9, 80], [110.6, 8.6, 91]], 5); k.kibble(FALLEN.slice(0, 3), 4);
  // jelly, gallery, fish, cable
  k.kibble([up(JELLY, 4), up(JELLY, 8.4), [26.5, 31.6, 121]], 3, 0); k.kibble([[16, 32, 121], [-2, 30, 120.8], [-14, 30, 121]], 3); k.kibble(FISHBONE, 4, 1); k.kibble(CABLE.slice(3, -1), 6, 0.9);
  // three o'clock
  k.kibble([dial(0, 20, 0.3), dial(0, 11, 0.3)], 2); k.kibble([dial(270, 11, 0.3), dial(270, 19, 0.3)], 2);
  // through the bell, or up where falling goes the other way
  k.kibble(outPts().slice(3, 6).map((q) => q.p), 3); k.kibble([[-65.2, 5.8, 121.6], [-68, 6.6, 113]], 2); k.kibble([up(LEAPJELLY, 6), [-72, 22, 100], [-75, 36, 86]], 4, 0); k.kibble([onWorktop(52, 90.2), onWorktop(2, 91.2)], 5, -0.9);
  // along the island's edge, on its side
  for (const x of [-6, -18, -30, -44]) { const q = islandSpot(x), a = 1.1; k.kibble([[q.p[0] + q.up[0] * a, q.p[1] + q.up[1] * a, q.p[2] + q.up[2] * a], [q.p[0] + q.up[0] * a, q.p[1] + q.up[1] * a, q.p[2] + q.up[2] * a - 0.1]], 1, 0); }
  // what the toaster, the worktop's end and the pillow send you through
  k.kibble(TOAST.path.slice(1, 5), 5, 0.6); k.kibble(TUMBLE.path.slice(0, -2), 4, 0); k.kibble([[-122, 30.6, BOWL.at[2]], [-131, 34, BOWL.at[2]], [-140, 32, BOWL.at[2]]], 3, 0);
  // right in front of its teeth. Go on
  k.kibble([[-200.6, ROOM.y, -14], [-203.6, ROOM.y, -17.4], [-203.4, ROOM.y, -22]], 3); k.kibble(GULP.slice(1), 6, 0);
  // the chain, and cereal for those who can get there
  k.kibble(chain().slice(2, -2), 6, 0.9); for (const [x, y, z] of LOOPS) k.kibble([[x - 2.6, y, z], [x + 1.6, y, z + 2.2], [x + 1.6, y, z - 2.2]], 3); k.kibble(pipePts().slice(1, 4).map((q) => q.p), 4);
}

export function clutter(k: TrackKit): void {
  const put = (names: KnockName[], P: V3[], scale = 1.5): void => P.forEach((p, i) => knock(k, names[i % names.length], p, { scale, look: i }));
  put(['can', 'jar', 'fruit', 'mug', 'fruit'], [[33, 0, -87.2], [41, 0, -69.2], [47, 0, -87.6], [55, 0, -69], [97, 0, -80.4]]); put(['glass', 'can', 'fruit', 'jar', 'bottle', 'fruit', 'can'], [[38, 20, 141.4], [31, 20, 140.4], [15.5, 20, 144.2], [6, 20, 130.6], [-2, 20, 131.4], [-12, 20, 131.8], [-24, 20, 130.2]], 1.9);
  // everybody has set an alarm, just in case
  for (const a of [18, 45, 75, 105, 165, 195, 225, 255]) knock(k, 'clock', dial(a, 36), { scale: 2.1, rot: a, look: a });
  put(['book', 'mug', 'book'], [onBed(15, 9.6, 0.2), onBed(28, -10, 0.2), onBed(34, 9.8, 0.2)], 1.7); put(['can', 'can', 'bottle', 'jar', 'bottle'], [[-179, 22, -30], [-180.6, 22, -33], [-205, 22, -39], [-206, 22, -44], [-204.6, 22, -55]], 1.8); put(['plant', 'bottle', 'bottle'], [[-168, 0, -87.4], [-170, 0, -68.6], [-167.6, 0, -67.6]], 1.7);
}

/** Nobody else is asleep either. */
export function crowd(k: TrackKit, whirl: Road): void {
  for (const [i, [a]] of HOURS.entries()) if (i % 3 !== 2) k.group({ at: dial(a, brim(a) + 4.6, -0.4), rot: [a % 360 === 330 ? -9 : -4, a, 0] }, () => k.spectator([0, 10.15, 0], a));
  for (const x of [26.5, 15.5, 3.4, -9, -22, -36]) k.spectator([x, FRIDGE.gallery, 149.4], 180); for (const x of [13, -10.4, -24]) k.spectator([x, FRIDGE.gallery + 13, 121], 0);
  // the bed is taken
  for (const [t, q, pose] of [[9, -12.4, 'sleep'], [20, 13, 'loaf'], [31, -13, 'sleep'], [38, 12.6, 'sleep']] as const) k.spectator(onBed(t, q), q > 0 ? 180 : 0, { pose });
  for (const z of [-0.2, -13, -25.8]) k.spectator([ROOM.x0 + 7.4, ROOM.y + 16.9, z], 90); for (let s = 44; s < 176; s += 22) { const f = whirl.at(s); k.spectator(on(whirl, s, 13.2, 6.3), Math.atan2(-f.right.x, -f.right.z) / RAD); }
  k.spectator([-165, 0, -64.6], 180, { pose: 'wave' }); k.spectator([-164, 0, -91], 0, { pose: 'sit' });
  for (const [at, yaw] of [[[88.4, 2.5, -8], 70], [[89.6, 8, 24], 100]] as [V3, number][]) { k.place('square', { at, rot: [3, yaw, -2], tint: '#cbb8ff' }); k.spectator(at, yaw); }
}

export function goodies(k: TrackKit): void {
  const path = (P: V3[]): Road => k.curve(P.map((p) => ({ p })), { step: 1 }), ring = path(ringPts().map((q) => q.p)), ham = path(HAM), cup = path(cupPen().spots.filter((q) => q.s > 20).map((q) => q.p)), whirl = k.curve(sinkPts(), { step: 1.5 }), fallen = path(FALLEN);
  boxes(k, ring, ham, cup); kibble(k); clutter(k); crowd(k, whirl);
  const f = fallen.at(fallen.length * 0.42).tan; k.boostPad(on(fallen, fallen.length * 0.42, 0, 0.16), [-Math.asin(f.y) / RAD, Math.atan2(f.x, f.z) / RAD, 0], { w: 6 }); k.boostPad([56, 0.12, -84.6], 90, { w: 5 }); // fast, but on the wrong side of the corner
  // how it sounds in there
  const echo = (c: V3, s: V3, power: number, name: string): void => { k.zone('reverb', c, s, { power, name }); }; echo([110, 18, 80], [34, 40, 76], 0.9, 'hallway'); echo([78, 24, 116], [40, 36, 60], 0.9, 'hallway'); echo([0, 46, 136], [92, 56, 42], 1, 'fridge'); echo([-197, 40, -26], [52, 38, 82], 0.5, 'cupboard'); echo([-212, -4, -75], [76, 26, 30], 1, 'pipe'); echo([BOWL.at[0], 26, BOWL.at[2]], [44, 16, 44], 0.3, 'bowl');
  k.flyover( // the kitchen as we know it; what it really is; out of the fridge's window; and where it all goes
    { from: [-124, 7, -80], to: [14, 8.4, -76], lookFrom: [-30, 9, -78], lookTo: [106, 7, -58], dur: 3.4 }, { from: [112, 62, 0], to: [160, 100, 48], lookFrom: [-20, 18, -40], lookTo: [-60, 6, 18], dur: 3.8 },
    { from: [34, 39, 136], to: [-58, 41, 137], lookFrom: [-45, 35.5, 136], lookTo: [-96, 10, 170], dur: 3.6 }, { from: [-270, 100, -170], to: [-284, 56, -150], lookFrom: [-230, 12, -66], lookTo: [-238, -8, -92], dur: 3.4 });
}
