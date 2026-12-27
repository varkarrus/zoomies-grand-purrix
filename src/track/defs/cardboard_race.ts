// Cardboard Kingdom, everything that belongs to the race and not to a place: boost pads, item boxes, kibble, things to knock over, spectators, the snail, reverb and the opening film.
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { BUS, onRoll, STATION, TUBE, WIRE } from './cardboard_city.ts';
import { hollow } from './cardboard_dragon.ts';
import { BLUE, CREAM, GREEN, INK, inRoll, ORANGE, paint, pin, PINK, RAD, RED, sat, WHITE, Y, YELLOW } from './cardboard_set.ts';
import { SHELF } from './cardboard_shelf.ts';
import { BOATS, FLAGS, WALL } from './cardboard_sights.ts';

export interface Roads { a: Road; b: Road; dragon: Road; marbles: Road }

export function pads(k: TrackKit, { a, b, dragon, marbles }: Roads): void {
  // in the rolls they lie on the walls: up the side, over, and round the outside of both bends
  for (const [road, s, deg] of [[a, 14, 48], [a, 40, -62], [b, 12, 0], [b, 26, 52], [b, 96, -56]] as [Road, number, number][]) { const p = inRoll(road.at(s), TUBE.r, deg, 0.26); k.boostPad(p.at, p.rot, { w: 4.6, l: 6.5 }); }
  k.boostPad([-64, 1.62, -52.6], [-9.5, 0, 0], { w: 6, l: 6 }); // swallowed
  const h = dragon.at(152); k.boostPad([h.pos.x + h.right.x * 3.4, h.pos.y + 0.03, h.pos.z + h.right.z * 3.4], Math.atan2(h.tan.x, h.tan.z) / RAD, { w: 5, l: 6.5 });
  k.boostPad([-78, SHELF.y + 0.03, SHELF.z], 90, { w: 6 }); for (const s of [-1, 1]) k.boostPad([s * 5.4, SHELF.y + 0.03, -113.5], 0, { w: 4.4, l: 6 }); for (const z of [-56, -40, -24]) k.boostPad([0, 0.03, z], 0, { w: 5.4 }); // for divers
  k.boostPad([-161.4, 0.95, -110.6], 62, { w: 8, l: 6.5 }); // towards the pond
  // on the way round
  k.boostPad([-74, 0.08, 112.1], -79, { w: 5 });
  k.boostPad([WALL.x, WALL.y + 0.04, -28], 180, { w: 4, l: 6 }); const m = marbles.at(118); k.boostPad([m.pos.x, m.pos.y + 0.08, m.pos.z], [Math.asin(-m.tan.y) / RAD, Math.atan2(m.tan.x, m.tan.z) / RAD, 0], { w: 4, l: 6 }); for (const s of [168, 196]) { const q = dragon.at(s), back = (d: number): number => { const f = dragon.at(s + d); return f.pos.y + hollow(f.s)[1]; }; k.boostPad([q.pos.x, (back(-3) + back(3)) / 2 + 1.04, q.pos.z], [Math.atan2(back(-3) - back(3), 6) / RAD, Math.atan2(q.tan.x, q.tan.z) / RAD, 0], { w: 5, l: 6.5 }); }
}

export function goodies(k: TrackKit, { a, b, dragon, marbles }: Roads): void {
  k.items([0, 0, 43], 0); k.items([-198, 9, 83], 180); k.items([-64, 0, -79], 0); k.items([-66, SHELF.y, SHELF.z], 90); { const f = b.at(62); k.items(onRoll(f), Math.atan2(f.tan.x, f.tan.z) / RAD, { count: 3 }); } /* not on the station: what bots pick up there they throw on the wire */ { const f = dragon.at(157); k.items([f.pos.x, f.pos.y + hollow(f.s)[1] + 0.95, f.pos.z], Math.atan2(f.tan.x, f.tan.z) / RAD, { count: 3 }); }
  // a line of kibble is a hint: up the wall, along the wire, off the edge
  const spiral = (road: Road, s0: number, s1: number, d0: number, d1: number, n: number): void => { k.kibble(Array.from({ length: n }, (_, i): V3 => inRoll(road.at(s0 + ((s1 - s0) * i) / (n - 1)), TUBE.r, d0 + ((d1 - d0) * i) / (n - 1), 0.9).at), n, 0); };
  spiral(a, 8, 46, 20, -80, 7); spiral(b, 14, 46, 30, 64, 5); spiral(b, 76, 108, -30, -64, 4);
  k.kibble([[BUS.x + 1, BUS.top, BUS.z - 6], [BUS.x - 1.4, BUS.top, BUS.z + 7]], 2); k.kibble(WIRE.slice(3, 8), 4, 1); k.kibble([52, 74, 96].map((s) => onRoll(b.at(s))), 3); k.kibble([[WALL.x, WALL.y, -20], [WALL.x, WALL.y, -44]], 3); k.kibble(FLAGS.slice(1, 6), 5, 1); for (const i of [0, 1]) { const p = BOATS[i], q = BOATS[i + 1], at = (u: number, y: number): V3 => [p[0] + (q[0] - p[0]) * u, y, p[2] + (q[2] - p[2]) * u]; k.kibble([at(0.3, 2), at(0.5, 3.4), at(0.7, 2)], 3, 0.6); }
  k.kibble([[-81, 6.6, -46], [-81.2, 8.6, -27], [-81.4, 13, -11], [-81.6, 17, 1]], 5); for (const [s0, s1] of [[128, 146], [182, 196]]) for (let s = s0; s <= s1; s += (s1 - s0) / 2) { const f = dragon.at(s); k.kibble([[f.pos.x, f.pos.y + hollow(f.s)[1] + 0.9, f.pos.z], [f.pos.x, f.pos.y + hollow(f.s)[1] + 0.95, f.pos.z + 0.6]], 1); }
  k.kibble([34, 60, 86, 112].map((s): V3 => { const f = marbles.at(s); return [f.pos.x, f.pos.y + 0.1, f.pos.z]; }), 5); k.kibble([[0, SHELF.y + 3, -98], [0, 35, -74], [0, 20, -50], [0, 6, -32]], 5);
}

/** What can be knocked over in this town. */
export function kinds(k: TrackKit): void {
  const C = [RED, YELLOW, BLUE, GREEN, PINK, ORANGE];
  k.knockKind('cone', { radius: 0.95, height: 2.3, sound: 'paper', build: () => { k.box(1.9, 0.14, 1.9, paint(ORANGE, [0, 0, 0])); k.cone(0.8, 2.2, paint(ORANGE, [0, 0.1, 0], { sides: 10 })); k.cyl(0.6, 0.42, { mat: 'paint', tint: WHITE, r2: 0.46, at: [0, 0.75, 0], sides: 10, open: true }); } });
  C.slice(0, 3).forEach((c, i) => k.knockKind(`reel${i}`, { radius: 0.95, height: 1.9, sound: 'wood', build: () => { for (const y of [0, 1.6]) k.cyl(0.95, 0.3, { mat: 'stick', at: [0, y, 0], sides: 12 }); k.cyl(0.74, 1.3, paint(c, [0, 0.3, 0], { sides: 12 })); } }));
  k.knockKind('die', { radius: 0.9, height: 1.7, sound: 'wood', build: () => { k.box(1.7, 1.7, 1.7, paint(WHITE, [0, 0, 0], { round: 0.22 })); const pip = (x: number, y: number, z: number): void => { k.ball(0.17, paint(INK, [x, y, z], { seg: 6 })); }; for (const s of [-1, 1]) { pip(0.86, 0.85 + s * 0.4, s * 0.4); pip(s * 0.42, 1.72, s * 0.42); pip(s * 0.42, 0.85, 0.86); } pip(0, 1.72, 0); pip(0, 0.85, -0.86); } });
  C.forEach((c, i) => k.knockKind(`citizen${i}`, { radius: 0.9, height: 3.1, sound: 'paper', build: () => { // the public: cut out, crayoned, on a cork
    k.cyl(0.7, 0.45, { mat: 'cardPlain', sides: 10 }); k.extrude([[-0.9, 0.4], [0.9, 0.4], [0.62, 1.9], [0.84, 2.3], [0.8, 3.3], [0.35, 2.92], [-0.35, 2.92], [-0.8, 3.3], [-0.84, 2.3], [-0.62, 1.9]], 0.16, paint(c, [0, 0, 0])); for (const s of [-1, 1]) for (const z of [-1, 1]) k.box(0.13, 0.26, 0.05, paint(INK, [s * 0.32, 2.3, z * 0.1])); for (const z of [-1, 1]) k.box(0.7, 0.3, 0.05, paint(CREAM, [0, 1.1, z * 0.1]));
  } }));
  k.knockKind('pin', { radius: 0.8, height: 2.9, sound: 'wood', build: () => pin(k) });
  k.knockKind('domino', { radius: 0.75, height: 2.6, sound: 'wood', build: () => { k.box(1.6, 2.7, 0.5, paint(INK, [0, 0, 0], { round: 0.12 })); for (const s of [-1, 1]) { k.box(1.3, 0.09, 0.06, paint(WHITE, [0, 1.3, s * 0.25])); for (const [x, y] of [[-0.4, 0.4], [0.4, 0.95], [0, 1.95], [-0.42, 2.35], [0.42, 1.55]]) k.cyl(0.15, 0.06, paint(WHITE, [x, y, s * 0.25 - 0.03], { rot: [90, 0, 0], sides: 7 })); } } });
}

/** Loose things from the craft drawer. */
export function loose(k: TrackKit): void {
  kinds(k);
  const C = [RED, YELLOW, BLUE, GREEN, PINK, ORANGE];
  // ten pins, less one. The dragon knows more about it
  [[0], [-1.25, 1.25], [-2.5, 0, 2.5], [-3.75, -1.25, 1.25]].forEach((row, i) => row.forEach((x) => k.knock('pin', [x, 0.05, 11 + i * 2.1], { rot: 180 + x * 9 }))); k.sign({ at: [-10.2, 3.2, 8.6], rot: 164, size: [5.4, 2.8], text: 'TEN PINS\n(1 got eatun)', font: 'hand', fg: INK, bg: CREAM, border: INK }); k.box(0.6, 2.6, 0.3, { mat: 'stick', at: [-10.2, 0, 8.9], solid: false });
  // dominoes, all in a line, for the length of a shelf
  for (let i = 0; i < 12; i++) k.knock('domino', [-47 + i * 1.75, SHELF.y + 0.05, SHELF.z + 1.6 * Math.sin(i * 0.5)], { rot: 90 - 24 * Math.cos(i * 0.5) });
  const crowd = (n: number, at: (i: number) => [number, number, number], yaw: number): void => { for (let i = 0; i < n; i++) k.knock(`citizen${(i * 5 + Math.round(yaw)) % 6 | 0}`, at(i), { rot: yaw + ((i * 47) % 50) - 25 }); };
  crowd(5, (i) => [11 + (i % 2) * 0.9, 0.15, 14 + i * 2.1], 270); crowd(4, (i) => [-10.6 - (i % 2), 0.15, 5 + i * 2.4], 90); crowd(4, (i) => [11.4, 0.15, 74 + i * 2.6], 270); crowd(4, (i) => [11 + (i % 2) * 0.8, 0.15, -48 + i * 2.3], 270);
  for (let i = 0; i < 7; i++) { const t = (-8 - i * 11) * RAD; k.knock('cone', [-30 + 40 * Math.cos(t), i ? -0.4 : 0.15, 102 - 40 * Math.sin(t)]); } // round the outside of the first bend
  for (const [x, z] of [[-8.2, 60], [-7.6, 66.5]]) k.knock('cone', [x, 0.05, z]);
  for (const [x, z] of [[-187, 16], [-186, 12.6], [-209.6, 15], [-211, 11.6]]) k.knock('die', [x, 7, z]); for (const [i, x, z] of [[0, -189.4, 88], [1, -188, 85.6], [2, -207.4, 87], [0, -208.4, 84.8]]) k.knock(`reel${i}`, [x, 9, z]);
  for (let i = 0; i < 5; i++) { const t = (166 - i * 13) * RAD, r = 24.4 + (i % 2) * 2.2; k.knock(`reel${i % 3}`, [-170 + r * Math.cos(t), 0.1 + 0.12 * i, -86 - r * Math.sin(t)]); }
}

/** Real cats, who were here first. */
export function audience(k: TrackKit): void {
  const S = (at: V3, yaw: number, coat: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave' = 'sit'): void => { k.spectator(at, yaw, { coat, pose }); };
  S([12.2, 0.15, -9], 250, 0, 'wave'); S([12.2, 0.15, 0.6], 270, 3); S([-12.2, 0.15, -3.4], 90, 7, 'wave'); S([BUS.x + 3.9, BUS.top, BUS.z + 3], 100, 5, 'loaf'); S([-30.4, STATION.top, 80], 130, 2); S([-206, 9, 88.4], 120, 9, 'wave'); S([-206.6, 9, 78.2], 100, 1);
  S([-217, 7, 6], 140, 4); S([-178, 7, -3], 230, 6, 'loaf'); S([-172, 7, -26], 200, 10, 'sleep'); S([-48, -0.4, -84], 270, 8, 'wave'); S([-49.4, -0.4, -80.6], 250, 11); S([-69, 18.02, 39], 200, 2, 'sleep'); S([-125.4, 2, -26.4], 240, 5); S([-48, SHELF.y - 0.6, -139.6], 200, 1, 'loaf'); S([12.6, SHELF.y - 0.6, -129], 230, 9, 'wave'); S([-24, -0.4, 150], 180, 3);
}

/** A real snail is crossing the road. It uses the zebra crossing, and it needs the whole race to get to the other side. */
export function snail(k: TrackKit): void {
  k.mover('snail', { motion: (t, p, q) => { const u = sat(t / 118); p.set(9.6 - 19.2 * u, 0.05, 33); q.setFromAxisAngle(Y, -Math.PI / 2); }, hazard: { kind: 'bonk', radius: 1.5, offset: [0, 1.4, 0] }, avoid: 3, solid: false, build: () => { N.snail(k, [0, 0, 0], { flag: true, shell: '#c97fd6', scale: 0.95, solid: false }); } });
  k.sign({ at: [11, 5.6, 35.4], rot: 186, size: [5.8, 3], text: 'SNALE\nCROSING', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); k.box(0.7, 6.6, 0.35, { mat: 'stick', at: [11, -0.2, 35.7], solid: false });
}

export function finish(k: TrackKit): void {
  k.zone('reverb', [-61, 13, TUBE.z], [64, 18, 18]); k.zone('reverb', [-90, 10, 10], [80, 22, 104]);
  k.flyover(
    { from: [37, 60, -109], to: [-30, 54, -122], lookFrom: [31, 51, -152], lookTo: [-60, 14, -20], dur: 3.8 }, // someone is asleep up here; below her lies the kingdom
    { from: [-196, 22, 96], to: [-176, 12, 34], lookFrom: [-204, 14, 0], lookTo: [-206, 16, -30], dur: 3.4 }, // the castle folds out of its book
    { from: [-57, 8, -121], to: [-64, 7, -65], lookFrom: [-64, 15, -40], lookTo: [-64, 9, -20], dur: 3.8 }, // nose to nose with the dragon, who opens wide and snaps shut just as the film ends
  );
}
