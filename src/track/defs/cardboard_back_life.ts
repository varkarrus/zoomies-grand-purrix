// Reduce, Reuse, Reverse, what goes on there: the lorry that comes for it all (backwards), somebody who has found the one box that is not going, things put out for Thursday, pads, boxes, kibble, crowd and the opening film.
import { Quaternion, Vector3 } from 'three';
import type { Frame } from '../geo.ts';
import type { V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import { BUS, onRoll, STATION, TUBE } from './cardboard_city.ts';
import { hollow } from './cardboard_dragon.ts';
import { alive, BED, fur, FUR, head, MILK } from './cardboard_giants.ts';
import { kinds } from './cardboard_race.ts';
import { BLUE, CREAM, GREEN, GREY, INK, inRoll, ORANGE, paint, PINK, RAD, RED, sticker, strut, WHITE, Y, YELLOW, Z } from './cardboard_set.ts';
import { SHELF } from './cardboard_shelf.ts';
import { BOATS, FLAGS, LEAP, WALL } from './cardboard_sights.ts';
import { scourer } from './cardboard_back_road.ts';
import { LEG_UP, WIRE_DOWN } from './cardboard_back_plan.ts';

export interface Roads { a: Road; b: Road; dragon: Road }
const q1 = new Quaternion();

/** The same spot on a road, for somebody who comes the other way. */
const turned = (f: Frame): Frame => ({ ...f, tan: f.tan.clone().negate(), right: f.right.clone().negate() });
const yawOf = (f: Frame): number => Math.atan2(f.tan.x, f.tan.z) / RAD;
const onBack = (dragon: Road, s: number, up: number): V3 => { const f = dragon.at(s); return [f.pos.x, f.pos.y + hollow(f.s)[1] + up, f.pos.z]; };

export function pads(k: TrackKit, { a, b, dragon }: Roads): void {
  k.boostPad([0, 0.05, -33], 180, { w: 6 }); k.boostPad([0, 0.05, 74], 180, { w: 5.4 });
  k.boostPad([-24, SHELF.y + 0.05, SHELF.z], -90, { w: 6 }); k.boostPad([-92.1, SHELF.y + 0.05, SHELF.z - 3], -90, { w: 5.4, l: 4.6 }); k.boostPad([-98.4, 0.08, 121.8], 118, { w: 5 }); // the second one is for divers
  k.boostPad([-64, 0.06, -73], 180, { w: 6 }); k.boostPad([-198, 9.06, 79], 0, { w: 5 });
  for (const [road, s, deg] of [[b, 92, -56], [b, 58, 30], [b, 26, 52], [a, 46, 58], [a, 22, -50]] as [Road, number, number][]) { const p = inRoll(turned(road.at(s)), TUBE.r, -deg, 0.26); k.boostPad(p.at, p.rot, { w: 4.6, l: 6.5 }); }
  k.boostPad([WALL.x, WALL.y + 0.05, -40], 0, { w: 4, l: 6 }); k.boostPad([-31, 0.08, 93.1], 128, { w: 5 }); k.boostPad([-83, 0.23, -96.8], [-2, 202, 0], { w: 4.6 }); k.boostPad([-114.3, 1.05, -111.1], -50, { w: 5.4 }); k.boostPad([-94, 1.05, -108.2], [-3, 246, 0], { w: 5 });
  for (const s of [84, 34]) { const f = turned(b.at(s)), p = onRoll(b.at(s)); k.boostPad([p[0], p[1] + 0.09, p[2]], yawOf(f), { w: 5 }); }
  for (const s of [196, 160, 113]) { const f = turned(dragon.at(s)), p = onBack(dragon, s, 1.04), h = (d: number): number => onBack(dragon, s + d, 0)[1]; k.boostPad(p, [Math.atan2(h(3) - h(-3), 6) / RAD, yawOf(f), 0], { w: 6, l: 6.5 }); }
}

export function goodies(k: TrackKit, { a, b, dragon }: Roads): void {
  k.items([0, 0, -20], 180); k.items([0, 0, -84], 180, { count: 4 }); k.items([-44, SHELF.y, SHELF.z], -90); k.items([-64, 0, -80], 180); k.items([-198, 8.9, 72], 0, { count: 4 }); k.items([0, 0, 92], 180);
  { const f = b.at(62); k.items(onRoll(f), yawOf(f) + 180, { count: 3 }); } k.items(onBack(dragon, 165, 0.95), yawOf(dragon.at(165)) + 180, { count: 3 }); k.items([WALL.x, WALL.y, -30], 0, { count: 2 });
  const spiral = (road: Road, s0: number, s1: number, d0: number, d1: number, n: number): void => { k.kibble(Array.from({ length: n }, (_, i): V3 => inRoll(road.at(s0 + ((s1 - s0) * i) / (n - 1)), TUBE.r, d0 + ((d1 - d0) * i) / (n - 1), 0.9).at), n, 0); };
  spiral(b, 106, 76, -64, -30, 4); spiral(b, 44, 14, 64, 20, 5); spiral(a, 44, 10, 80, -40, 6);
  k.kibble([[0, 1.4, -54], [0, 4, -62]], 2); k.kibble([[-30, SHELF.y, -149], [-52, SHELF.y, -151], [-70, SHELF.y, -150]], 5); k.kibble([[-104, SHELF.y + 3.6, SHELF.z - 2.4], [-110, SHELF.y + 5, SHELF.z - 2.4]], 2);
  k.kibble([232, 206, 178, 128, 104].map((s): V3 => { const f = dragon.at(s); return [f.pos.x, f.pos.y, f.pos.z]; }), 6); k.kibble([[-126, 7, -32], [-127, 11, -26]], 2); k.kibble([120, 104, 92].map((s) => onBack(dragon, s, 0.95)), 3); k.kibble([[-74, 13, -18], [-79, 9, -40], [-81, 3, -60]], 4);
  k.kibble(FLAGS.slice(1, 6), 5, 1); k.kibble([[WALL.x, WALL.y, -22], [-186.4, WALL.y, -12]], 2); for (const i of [1, 0]) { const p = BOATS[i], q = BOATS[i + 1], at = (u: number, y: number): V3 => [p[0] + (q[0] - p[0]) * u, y, p[2] + (q[2] - p[2]) * u]; k.kibble([at(0.7, 2), at(0.5, 3.4), at(0.3, 2)], 3, 0.6); }
  k.kibble(WIRE_DOWN.slice(2, 8), 4, 1); k.kibble([96, 74, 40].map((s) => onRoll(b.at(s))), 3); k.kibble([[BUS.x - 1.4, BUS.top, BUS.z + 7], [BUS.x + 1, BUS.top, BUS.z - 6]], 2);
}

/** The bin lorry has been told that everything goes backwards today. It has taken this personally. */
export function lorry(k: TrackKit): void {
  const x = 6.4; k.mover('lorry', { avoid: 3.6, motion: (t, p, q) => { p.set(x, 0.05, 52 + 22 * Math.cos(t * 0.17)); q.identity(); }, build: () => {
    k.box(5, 6.4, 8.6, paint(GREEN, [0, 1.2, -2.6], { round: 0.35, surf: 'slick' })); k.box(4.8, 4.2, 3.4, paint(YELLOW, [0, 1.2, 3.6], { round: 0.4, surf: 'slick' })); k.box(4.2, 1.6, 0.2, paint('#bfe4f0', [0, 3.2, 5.3]));
    k.deco(() => { for (const s of [-1, 1]) { for (const z of [-5, -1.6, 3.6]) { k.cyl(1.25, 0.6, paint(INK, [s * 2.3 + (s < 0 ? -0.35 : -0.25), 1.2, z], { rot: [0, 0, -90], sides: 12 })); k.ball(0.45, paint(YELLOW, [s * 2.75, 1.2, z], { seg: 6 })); } k.ball(0.5, { mat: 'lamp', tint: '#fff0b0', at: [s * 1.6, 2, 5.4], seg: 7 }); k.ball(0.55, { mat: 'lamp', tint: '#ff5a4a', at: [s * 1.9, 2, -7], seg: 7 }); k.cone(0.5, 1, paint(ORANGE, [s * 1.4, 7.6, -5.4], { sides: 8 })); } for (let i = 0; i < 5; i++) k.box(0.7, 0.05, 1.5, paint(i & 1 ? WHITE : RED, [-1.8 + i * 0.9, 3 - 0.6, -6.94], { rot: [90, 0, 24] })); });
    k.sign({ at: [0, 5.6, -7], rot: 180, size: [4.8, 1.9], text: 'KUMMING\nTHRU', font: 'hand', fg: INK, bg: '#ffe27a', border: INK }); for (const s of [-1, 1]) k.sign({ at: [s * 2.56, 5, -2.6], rot: s * 90, size: [7.8, 3], text: 'THIS VEHICLE\nIS REVERSING', font: 'hand', fg: WHITE });
    for (const s of [-1, 1]) k.sign({ at: [s * 1.1, 4, 5.42], size: [1, 1], text: 'o', font: 'hand', fg: INK });
  } });
}

/** All the boxes go on Thursday. All but one. */
export function notThisBox(k: TrackKit): void {
  const [x, y, z] = BED, yaw = -43, s = 0.4, W = 19.6;
  k.group({ at: [x, y, z], rot: yaw }, () => {
    for (const q of [-1, 1]) { k.box(0.5, 11, W, { mat: 'card', at: [q * (W / 2 - 0.25), 0, 0], solid: false }); k.box(W - 1, 11, 0.5, { mat: 'card', at: [0, 0, q * (W / 2 - 0.25)], solid: false }); k.box(7, 0.4, W - 1.4, { mat: 'card', at: [q * (W / 2 + 2.7), 9.2, 0], rot: [0, 0, -q * 34], solid: false }); }
    k.box(W - 1, 0.4, 7, { mat: 'card', at: [0, 8.6, W / 2 + 2.6], rot: [38, 0, 0], solid: false });
    k.sign({ at: [0, 5, W / 2 + 0.06], size: [15, 6], text: 'NOT THIS ONE', font: 'hand', fg: RED }); for (const q of [-1, 1]) k.ball(2.6, fur(MILK, [q * 4.6, 11.2, W / 2 - 0.6], { seg: 12, squash: 0.7 }));
    k.ball(8.6, fur(FUR, [0, 3, -2], { seg: 18, squash: 0.8 }));
  });
  const turn = new Quaternion().setFromAxisAngle(Y, yaw * RAD), off = new Vector3(0, 18.4, 0);
  k.mover('tiddles', { solid: false, motion: (t, p, q) => { p.set(x + off.x, y + off.y + 0.3 * Math.sin(t * 1.5), z); q.copy(turn).multiply(q1.setFromAxisAngle(Y, 0.42 * Math.sin(t * 0.7))).multiply(q1.setFromAxisAngle(Z, 0.12 * Math.sin(t * 1.1))); }, build: () => { alive(k); k.group({ scale: s }, () => head(k, true)); } });
}

/** Put out for collection: yoghurt pots on cotton-reel wheels, parcels that say what they were, a robot in kit form. */
export function putOut(k: TrackKit): void {
  k.prop('pot', () => { k.lathe([[0, 0], [1.25, 0], [1.75, 3.6], [1.95, 3.6], [1.95, 3.9], [0, 4.2]], { mat: 'paint', sides: 14 }); k.box(1.5, 0.3, 0.5, paint(WHITE, [0, 4.1, 0.9], { solid: false })); for (const s of [-1, 1]) k.cyl(0.55, 0.4, paint(INK, [s * 1.1 - 0.2, 0.4, -1], { rot: [0, 0, -90], sides: 9, solid: false })); });
  k.prop('parcel', () => { k.box(4.4, 3.2, 3.4, { mat: 'card' }); k.box(0.6, 3.24, 3.46, { mat: 'tape', at: [0, -0.01, 0], solid: false }); });
  const C = [GREEN, BLUE, YELLOW, PINK, GREY];
  [[11.8, 23, 0], [11.8, 27, 1], [11.9, 45, 2], [11.8, 66.4, 3], [11.8, 88, 0], [11.9, -15.6, 1], [11.8, -38.2, 4], [11.8, -61, 2], [-25.4, 72, 1], [-65.8, 72.6, 2], [-90, 71.6, 0]].forEach(([x, z, c], i) => k.place('pot', { at: [x, -0.05, z], rot: (x > 0 ? -90 : 90) + ((i * 23) % 40) - 20, tint: C[c] }));
  for (const [x, z, y, r] of [[12.2, 5.6, 0, 8], [12, 6, 3.2, -14], [12.2, -18.8, 0, 20], [-178.4, 77.6, 8.95, 30], [-206.6, 82, 8.95, 74]]) k.place('parcel', { at: [x, y + (y > 8 ? 0 : -0.05), z], rot: r });
  // the robot who used to direct the traffic
  k.group({ at: [-25, -0.35, 33], rot: 62 }, () => { k.box(9, 5.6, 6, { mat: 'card', surf: 'slick' }); k.box(7, 5.4, 5.6, { mat: 'card', at: [0.4, 5.6, 0], rot: 12, surf: 'slick' }); k.sign({ at: [0, 2.9, 3.06], size: [8, 4], text: 'ROBOT\nsum parts', font: 'hand', fg: INK }); k.deco(() => { k.group({ at: [0.4, 12.6, 0], rot: 12 }, () => { k.box(4.4, 3.8, 4, { mat: 'foil', at: [0, -1.6, 0] }); for (const s of [-1, 1]) { k.ball(0.75, { mat: 'lamp', tint: '#9be8ff', at: [s * 1, 0.6, 2.05], seg: 9 }); k.cyl(0.12, 1.8, { mat: 'tin', at: [s * 1.4, 2.1, 0], sides: 5 }); } k.box(2.2, 0.35, 0.2, paint(INK, [0, -0.7, 2.05])); }); strut(k, [4.8, 5, 1.6], [7.4, 12.6, 2.4], 1.3, 1.3, { mat: 'foil' }); }); });
}

/** Everything the town hall wants everybody to know before Thursday. */
export function notices(k: TrackKit): void {
  const post = (at: V3, rot: number, size: [number, number], text: string, o: { fg?: string; bg?: string; icon?: 'arrowL' | 'arrowR' | 'arrowU'; pole?: number } = {}): void => { const c = Math.sin(rot * RAD) * 0.55, d = Math.cos(rot * RAD) * 0.45; k.sign({ at, rot, size, text, icon: o.icon, font: 'hand', fg: o.fg ?? INK, bg: o.bg ?? CREAM, border: INK, double: true }); strut(k, [at[0] - c, at[1] - (o.pole ?? 5.4), at[2] - d], [at[0] - c, at[1] + size[1] / 2 - 0.4, at[2] - d], 0.7, 0.3); };
  post([-16, 9.2, 26], 12, [7.6, 4.4], 'TOWN CLOSED\nbins thursday', { bg: '#ffe27a', pole: 9.6 }); post([-55.4, 5.2, -66], -30, [7.4, 4.2], 'POND\nplease empty', { bg: '#bfe4f0' }); post([-211.4, 12.2, -53.6], 170, [6.8, 3.6], 'back to\npage 1', { icon: undefined });
  post([-20.4, 5.2, 142.4], -104, [8.4, 3.8], 'MAIN STREET', { icon: 'arrowL', bg: '#ffe27a' }); post([-54.8, 5.6, -86], -18, [6.8, 3.4], 'BOTES', { icon: 'arrowL', bg: '#bfe4f0' }); post([-157, 5.4, -96.6], 100, [7, 4], 'STRING OF\nFLAGS up', { bg: '#ffd9e6' });
  sticker(k, [13.3, 11, -50], [0, -90, 8], 2.6, 'FLAT\nPAK\nSOON', '#8fd0e8', INK); sticker(k, [-12.1, 9.4, -44], [0, 90, -8], 3, 'WAS A\nTOWN', YELLOW, RED); sticker(k, [-12.1, 8.6, -82], [0, 90, 6], 3, 'FOLD\nHERE', PINK, INK);
  k.sign({ at: [LEG_UP.x + 5.6, 14, LEG_UP.z + 6], rot: 180, size: [6.4, 3.8], text: 'ROOFS', icon: 'arrowU', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, [LEG_UP.x + 5.6, 8.8, LEG_UP.z + 6.3], [LEG_UP.x + 5.6, 12.4, LEG_UP.z + 6.3]);
}

/** The sponges that throw one up: onto the roll, and out of the last boat. */
export function sponges(k: TrackKit): void {
  dogEar(k); const { x, z } = LEG_UP; scourer(k, [x, 9, z], 5.2, 9, 51);
}
/** The corner of the page hangs down over the edge: whoever flies a little too low, or jumps a boat too far, still gets up. */
export function dogEar(k: TrackKit): void {
  const d = new Vector3(BOATS[0][0] - LEAP[0], 0, BOATS[0][2] - LEAP[2]).normalize(), n = new Vector3(-d.z, 0, d.x), P = (l: number, s: number, y: number): V3 => [LEAP[0] + d.x * l + n.x * s, y, LEAP[2] + d.z * l + n.z * s];
  for (const [o, y] of [[{ mat: 'paint', tint: '#fbf1da' }, 0], [{ mat: 'paint', tint: '#e9dcbc', solid: false }, -0.12]] as const) k.quad(P(-2.6, -5.5, 7.04 + y), P(-2.6, 5.5, 7.04 + y), P(9, 4.4, 2.7 + y), P(9, -4.4, 2.7 + y), { ...o });
}
/** Rides on the boat next to the book. */
export function springBoat(k: TrackKit, i: number): void { if (i) return; scourer(k, [0, 0, -5], 8, 6.4, 33); }

export function loose(k: TrackKit): void {
  kinds(k);
  for (let i = 0; i < 12; i++) k.knock('domino', [-30 - i * 1.75, SHELF.y + 0.05, SHELF.z + 3.4 + 1.2 * Math.sin(i * 0.5)], { rot: 90 - 18 * Math.cos(i * 0.5) });
  const row = (n: number, i0: number, at: (i: number) => V3, yaw: number): void => { for (let i = 0; i < n; i++) k.knock(`citizen${(i * 5 + i0) % 6}`, at(i), { rot: yaw + ((i * 17) % 30) - 15 }); };
  row(5, 0, (i) => [9.6 + (i % 2) * 0.8, 0.15, 14 - i * 2.3], 270); row(4, 2, (i) => [-9.8 - (i % 2) * 0.6, 0.15, 12 - i * 2.4], 90); row(3, 1, (i) => [9.8, 0.15, -40 - i * 2.4], 270);
  for (let i = 0; i < 6; i++) { const t = (-12 - i * 13) * RAD; k.knock('cone', [-30 + 39.6 * Math.cos(t), i > 4 ? -0.4 : 0.15, 102 - 39.6 * Math.sin(t)]); }
  for (const [x, z] of [[-7.6, 60], [-7.4, 52]]) k.knock('cone', [x, 0.05, z]); for (const [x, z] of [[-187, 12], [-209.6, -46], [-211, -43]]) k.knock('die', [x, 7, z]);
  for (let i = 0; i < 5; i++) { const t = (166 - i * 13) * RAD, r = 24.4 + (i % 2) * 2.2; k.knock(`reel${i % 3}`, [-170 + r * Math.cos(t), 0.1 + 0.12 * i, -86 - r * Math.sin(t)]); }
}

/** They were told there would be a removal. */
export function crowd(k: TrackKit): void {
  const S = (at: V3, yaw: number, coat: number, pose: 'sit' | 'loaf' | 'sleep' | 'wave' = 'sit'): void => { k.spectator(at, yaw, { coat, pose }); };
  S([12.2, 0.15, 11], 300, 0, 'wave'); S([12.2, 0.15, 1], 270, 3); S([-12.2, 0.15, 4], 90, 7, 'wave'); S([BUS.x + 3.9, BUS.top, BUS.z - 3], 80, 5, 'loaf'); S([-30.4, STATION.top, 80], 40, 2); S([-206, 8.95, 88.4], 160, 9, 'wave'); S([-206.6, 8.95, 78.2], 140, 1);
  S([-217, 7, -30], 60, 4); S([-178, 7, 3], 300, 6, 'loaf'); S([-49.4, -0.4, -80.6], 80, 8, 'wave'); S([-49.2, -0.4, -84], 60, 11); S([-122.6, 2, -26.4], 210, 5); S([-20, SHELF.y - 0.6, -139.6], 60, 1, 'loaf'); S([12.6, SHELF.y - 0.6, -129], 330, 9, 'wave'); S([-24, -0.4, 150], 180, 3); S([-70, SHELF.y - 0.6, -163], 20, 10, 'sleep');
}

export function finish(k: TrackKit): void {
  k.zone('reverb', [-61, 13, TUBE.z], [64, 18, 18]); k.zone('reverb', [-90, 10, 10], [80, 22, 104]);
  k.flyover(
    { from: [4, 16, 88], to: [-3, 9, 12], lookFrom: [6, 4, 50], lookTo: [0, 14, -66], dur: 3.8 }, // down Main Street behind the lorry, to the sling
    { from: [-6, 58, -112], to: [-60, 60, -122], lookFrom: [35, 56, -151], lookTo: [-130, 24, -60], dur: 3.6 }, // somebody has a box; and the way down
    { from: [-198, 26, 40], to: [-196, 17, 62], lookFrom: [-206, 16, -20], lookTo: [-160, 8, 96], dur: 3.6 }, // four houses in the paint
  );
}
