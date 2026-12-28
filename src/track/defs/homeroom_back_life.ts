// LAST BELL, part 4: who is still here at half past five. The clubs, the band, the one with the toast on her back, a rocket or two; and what the race needs.
import { Quaternion } from 'three';
import { STARS } from '../../cats/stars.ts';
import type { CatLook, MotionContext, V3 } from '../../core/types.ts';
import * as S from '../props/street.ts';
import type { TrackKit } from '../kit.ts';
import { BATH, BRIDGE, IDLE, LANE, POWER, RING, SLIDE } from './homeroom_back_plan.ts';
import { BANISTER } from './homeroom_back_ways.ts';
import { buckets, runners } from './homeroom_folk.ts';
import { arc, BENDS, flat, GATE_X, HOME_X, INK, NAVY, PINK, RED, ROSE, SCHOOL, SHOP_X, TEAL, WHITE, WOOD, Y, YELLOW } from './homeroom_plan.ts';
import { JETTY, WIRE } from './homeroom_river.ts';
import { LANDING_X, toast } from './homeroom_school.ts';
import { follow, SUSHI } from './homeroom_shops.ts';
import { cornerMirror } from './homeroom_town.ts';
import { WALL, WALL_H } from './homeroom_ways.ts';

const { lane1, lane2 } = SCHOOL, H = Y.hill, F2 = Y.upper, R = Y.roof, U = 0.06, TALL = 2.6;
/** A pupil of the morning without the toast: school is over, and there is dinner. */
const pupil = (n: number, more = ''): CatLook => { const l = STARS[`student${n}`].def.look; return { ...l, accessory: (l.accessory ?? '').replace('+breakfast', '') + more }; };

/** Running clubs run in when everybody else runs out. They keep left, which is your right. */
function clubs(k: TrackKit): void {
  const line: V3[] = [[-82, H, -50], [-82, H, -80], [-79.4, H, -89.6], [-73, H, -92.4], [-54, H, -92], [-34, H, -91.6], [-11, 32.5, -91.6], [10, F2, -91.6], [14.6, F2, -90.6], [16.6, F2, -87], [16.6, F2, -82]];
  runners(k, 'club', line, [pupil(4, '+headband'), pupil(2, '+headband'), pupil(1, '+headband')], 0);
  k.box(9, 9, 9, { mat: 'wall', tint: '#cfe8dc', at: [-82, H, -52] }); k.box(10, 0.8, 10, flat(TEAL, [-82, H + 9, -52])); k.deco(() => k.box(5.4, 7.4, 0.3, flat(INK, [-82, H, -56.6]))); k.sign({ at: [-82, H + 8.2, -56.8], rot: 180, size: [8, 1.6], text: 'CLUB ROOM', fg: WHITE, bg: NAVY });
  k.deco(() => { k.box(7, 9, 0.3, flat(WOOD, [16.6, F2, -88.7])); k.box(5.8, 8, 0.36, flat(INK, [16.6, F2, -88.8])); }); k.sign({ at: [16.6, F2 + 10, -88.9], rot: 180, size: [7, 1.7], text: 'MUSCLE CLUB', fg: WHITE, bg: RED, border: WHITE });
  k.sign({ at: [-33.4, H + 11, lane1], rot: 90, size: [15, 2.4], text: 'CLUBS KEEP LEFT', fg: WHITE, bg: RED, border: WHITE }); k.deco(() => { for (const q of [-1, 1]) k.box(0.2, 1.4, 0.2, flat(INK, [-33.4, H + 12, lane1 + q * 6])); });
  // home by way of the bakery, with a fish made of cake; and over the hedge and down the inside of the hill, because it is downhill
  runners(k, 'cake', [[62, 0, -37], [70, 0, -36.8], [73.4, 0, -30], [72.6, 0, -16], [66, 0, -6], [54, 0, -2.6], [36, 0.06, 1.6], [16, 0.06, 4.4], [0, 0.06, 12], [-8, 0, 20.4], [-20, 0, 22], [-52, 0, 24]], [pupil(1), pupil(5)], 30);
  runners(k, 'downhill', [[-115, 18, -116], [-117.4, 27.6, -110.6], [-121, 28.4, -107.6], [-127, H - 0.1, -104.4], [-136, 25.2, -103.2], ...arc(BENDS.hill.at, 34, 340, 204, 23.9, 9.6, 7), [-137, 8, -171.6], [-128, 7, -166], [-124, 7, -156]], [pupil(3), pupil(2), pupil(5)], 60);
  cornerMirror(k, [-4.6, 0, 2.6], 60);
}

/** The brass band practises until five, and then until somebody complains. */
function band(k: TrackKit): void {
  const at = (x: number): V3 => [x, H, -80 + Math.abs(x - 24) * 0.12]; k.box(24, 0.7, 6, { mat: 'wood', tint: WOOD, at: [23, H, -80] });
  [14, 20, 26, 32].forEach((x, i) => { const [px, py, pz] = at(x); k.star(`band${i}`, pupil([1, 6, 3, 5][i]), { at: [px, py + 0.7, pz], rot: 6 - i * 4, scale: TALL, act: 'dance', bpm: 156, lod: 1 });
    k.deco(() => k.group({ at: [px + 0.5, py + 4, pz + 1.7], rot: [i % 2 ? -14 : 8, 6 - i * 4, 0] }, () => { const g = { mat: 'steel', tint: '#ffc93f' }; if (i === 1) { k.torus(1.5, 0.36, { ...g, rot: [90, 0, 0], sides: 8, seg: 18 }); k.cone(1.7, 2.4, { ...g, at: [0, 3.8, 0.6], rot: [200, 0, 0], sides: 14 }); } else { k.cyl(0.16, 2.6, { ...g, rot: [90, 0, 0], sides: 8 }); k.cyl(0.2, 1.1, { ...g, at: [0, 0, 2.4], rot: [90, 0, 0], r2: 0.95, sides: 14, open: true }); k.torus(0.5, 0.12, { ...g, at: [0, -0.4, 1.1], rot: [90, 0, 90], sides: 6, seg: 12 }); } })); });
  k.sign({ at: [23, H + 1, -76.7], size: [15, 2.2], text: 'BRASS BAND: THAT WAS ON PURPOSE', fg: WHITE, bg: ROSE, border: WHITE });
}

/** She came down this afternoon, on her feet, with the toast on her back and the butter up. It must not come to an end. */
function careful(k: TrackKit): void {
  const [cx, cz] = RING.at, round = follow(arc([cx, cz], 4.4, 0, 315, F2, F2, 7), true);
  k.mover('careful', { solid: false, motion: (t, p, q) => round.at(t * 1.5, p, q), build: () => { k.star('careful', pupil(5), { at: [0, 0, 0], scale: 3, act: 'walk', speed: 1.5, mood: 'panic', watch: false }); k.group({ at: [0, 3.5, -0.95], rot: [-86, 0, 0] }, () => toast(k, 1.7)); for (const y of [2.4, 4]) k.torus(1.25, 0.12, flat(RED, [0, y, -0.4], { seg: 14, sides: 5 })); } });
  k.deco(() => { k.torus(6.4, 0.16, { mat: 'glow', tint: YELLOW, at: [cx, F2 + 0.1, cz], sides: 5, seg: 36 }); });
  k.sign({ at: [-35.4 - 1.2, F2 + 13.6, -110], rot: -90, size: [20, 4.6], text: 'DO NOT SNEEZE', fg: WHITE, bg: RED, border: WHITE });
  // the Fan Club: whoever drops through the hole is sent on to the corridor
  const at: V3 = [-66.4, F2, -99], yaw = 118; k.group({ at, rot: yaw }, () => { k.cyl(2.6, 1, { mat: 'steel', tint: NAVY, sides: 16 }); k.deco(() => { k.cyl(0.6, 6, { mat: 'steel', tint: NAVY, sides: 8 }); k.torus(4.4, 0.34, { mat: 'steel', tint: '#dfe6f8', at: [0, 7, 0.6], rot: [90, 0, 0], seg: 28, sides: 6 }); for (let i = 0; i < 4; i++) k.box(8.6, 0.16, 0.16, { mat: 'steel', tint: '#dfe6f8', at: [0, 7, 1], rot: [0, 0, i * 45] }); }); });
  const a = (yaw * Math.PI) / 360; k.mover('fan', { solid: false, castShadow: false, motion: (t, p, q) => { const s = t * 9; p.set(at[0] + Math.sin(a * 2) * 0.4, F2 + 7, at[2] + Math.cos(a * 2) * 0.4); q.set(0, Math.sin(a), 0, Math.cos(a)).multiply(SPIN.set(0, 0, Math.sin(s / 2), Math.cos(s / 2))); }, build: () => { for (let i = 0; i < 3; i++) k.box(1.7, 3.7, 0.16, { mat: 'gloss', tint: '#6fd0d8', at: [Math.sin(i * 2.094) * 2, Math.cos(i * 2.094) * 2 - 1.85, 0], rot: [0, 18, -i * 120] }); k.ball(0.8, { mat: 'gloss', tint: RED, seg: 10 }); } });
  k.sign({ at: [-66.4, F2 + 12.8, -92], rot: 150, size: [8, 2], text: 'FAN CLUB', fg: WHITE, bg: TEAL, border: WHITE });
}
const SPIN = new Quaternion();

/** You did not see them. There is a sign that says so. */
function ninjas(k: TrackKit): void {
  const y = R; k.sign({ at: [2, y + 4.2, -117], rot: 50, size: [7.4, 3.4], text: 'NINJA CLUB\nnobody is here', fg: WHITE, bg: INK, border: WHITE }); k.cyl(0.2, 2.8, flat(INK, [2, y, -117.2], { sides: 6 }));
  k.star('ninja1', { ...pupil(6, '+headband') }, { at: [-6, y, -118.6], rot: 40, scale: TALL, act: 'stand', ghost: 0.8, lod: 1 }); k.star('ninja2', { ...pupil(2, '+headband') }, { at: [-13, y, -119], rot: 60, scale: TALL, act: 'bow', ghost: 0.86, lod: 1 });
  k.cyl(1.1, 4.6, { mat: 'bark', at: [9.6, y, -117.4], sides: 10 }); k.deco(() => { k.cyl(1.16, 0.6, flat(RED, [9.6, y + 3.2, -117.4], { sides: 10 })); k.box(0.3, 0.7, 2, flat(RED, [10.8, y + 3, -118], { rot: [0, 20, 14] })); k.cyl(1, 0.1, flat('#e8c49a', [9.6, y + 4.6, -117.4], { sides: 10 })); });
}

/** Paper lanterns along the river and on the bridge, and her words once more where the street ends. */
function evening(k: TrackKit): void {
  k.prop('andon', () => { k.cyl(0.26, 6.4, flat(INK, [0, 0, 0], { sides: 6 })); k.box(2.4, 0.3, 0.3, flat(INK, [0.8, 6.2, 0])); k.cyl(0.95, 2.2, { mat: 'glow', tint: '#ffb45a', at: [1.6, 3.8, 0], sides: 10, solid: false }); for (const y of [3.6, 5.9]) k.cyl(0.8, 0.3, flat(RED, [1.6, y, 0], { sides: 10, solid: false })); });
  for (const [x, z, r] of [[30, -162, 90], [14, -162, 90], [-6, -163.4, 90], [-25, -168.6, 90], [-52, -171, 90], [20, -184.6, -90], [-2, -186.6, -90], [-26, -192.4, -90], [-50, -194, -90]] as const) k.place('andon', { at: [x, Y.bank - 1.2, z], rot: r, solid: false });
  const z = 13.4, bx = SHOP_X - 3; for (const x of [72.6, 84.6]) k.box(1, 24, 0.8, { mat: 'steel', tint: NAVY, at: [x, 0, z] }); k.box(26, 7.4, 1, { mat: 'gloss', tint: NAVY, at: [bx, 20.4, z] }); k.board({ at: [bx, 24.1, z - 0.56], rot: 180, size: [25, 6.4], words: 'song', idle: (t) => IDLE[Math.floor(t / 4 + 1) % IDLE.length], fg: '#ffffff', sung: '#ffd84a', small: '#8ff2ea', bg: '#2a2458', glow: 0.25 }); k.sign({ at: [bx - 2.4, 16.4, z - 0.7], rot: 180, size: [13, 5], icon: 'arrowR', fg: WHITE, bg: ROSE, border: WHITE });
  // what the shops say to those who come back
  k.sign({ at: [102.4, 11.4, -78.6], rot: 180, size: [13, 8], text: 'FAMILY MEWRT\nOPEN UNTIL\nYOU LEAVE', fg: WHITE, bg: '#3fae7a', border: WHITE }); k.sign({ at: [GATE_X + 1.7, H + 4.6, lane1 - 11], rot: 90, size: [2.6, 6], text: 'BYE\nBYE', fg: WHITE, bg: ROSE, border: WHITE }); k.sign({ at: [GATE_X + 1.7, H + 4.6, lane1 + 11], rot: 90, size: [2.6, 6], text: 'SEE\nYOU\nSOON', fg: WHITE, bg: '#4a6f5c', border: WHITE });
  k.sign({ at: [SCHOOL.x0 + 0.8, F2 + 10.6, -116], rot: 90, size: [15, 3], text: 'DID YOU FORGET ANYTHING? AGAIN?', fg: INK, bg: '#ffe27a', border: INK });
  // the landing: where to, in time; and no corner between the shelf and the machines to end up in
  k.sign({ at: [LANDING_X - 0.1, F2 + 5.4, -129.4], rot: -90, size: [9, 5], icon: 'arrowR', fg: WHITE, bg: RED, border: WHITE }); k.box(3, 8.4, 12.4, { mat: 'lockers', at: [LANDING_X - 1.4, F2, -99.6], surf: 'slick' });
  k.light([26, BATH.y + 3, -22], '#ffd08a', { intensity: 1.1, radius: 24 }); k.light([RING.at[0], F2 + 9, RING.at[1]], '#fff0b0', { intensity: 1.2, radius: 30 }); k.light([-10, F2 + 9, lane2], '#ffdca0', { intensity: 0.9, radius: 26 }); k.light([-54, H + 9, lane1], '#ffdca0', { intensity: 0.9, radius: 26 }); k.light([84, 8, -60], '#ffb87a', { intensity: 0.9, radius: 30 });
}

/** Where their light falls on the river road on the last lap, there is a pad: x, z, direction, colours. */
const GLOWS = [[-33, -180, 82, '#ff9d1a', '#fff0a8'], [-3, -178, 79, '#ff3f7c', '#ffe0ec'], [17, -170, 84, '#12b8ae', '#e6fff4']] as const;
/** On the last lap they go off, over the river and over the sea. */
function fireworks(k: TrackKit): void {
  k.mover('rockets', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT * (c.pace ?? 1) < 4 ? -900 : 0, 0); q.identity(); }, build: () => {
    k.quad([-380, 34, -282], [260, 34, -282], [260, 374, -282], [-380, 374, -282], { mat: 'rockets', solid: false }); k.quad([214, -10, -420], [214, -10, 180], [214, 330, 180], [214, 330, -420], { mat: 'rockets', solid: false }); k.quad([340, -10, 300], [-260, -10, 300], [-260, 330, 300], [340, 330, 300], { mat: 'rockets', solid: false });
  } });
  k.mover('glows', { castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT * (c.pace ?? 1) < 6 ? -60 : 0, 0); q.identity(); }, build: () => { for (const [x, z, dir, color, color2] of GLOWS) k.boostPad([x, Y.bank + 0.1, z], dir, { w: 6, l: 7, color, color2 }); } });
  for (const [x, z, , color] of GLOWS) k.light([x, Y.bank + 5, z], color, { intensity: 1.5, radius: 20, flicker: 'pulse', look: 'late' });
  k.sign({ at: [-60, Y.bank + 4.6, -191.4], rot: -82, size: [7.6, 3.5], text: 'FIREWORKS TONIGHT\nplease gasp here', fg: WHITE, bg: NAVY, border: YELLOW }); for (const z of [-193.8, -189]) k.cyl(0.22, 5.4, flat(INK, [-59.8, Y.bank - 2.4, z], { sides: 6 }));
}

function race(k: TrackKit): void {
  k.items([LANE, U, 98], 180); k.items([14, R, -106.6], -90); k.items([-93, H, lane1], -90); k.items([-16, 3, -178], 90); k.items([SHOP_X, U, -41], 0); k.items([SUSHI.x, SUSHI.top, SUSHI.belt[1] + 4], 0, { count: 2, gap: 2.4 }); k.items([-100, 15.3, -141.6], 180, { count: 2, gap: 3.4 });
  const lift = (p: V3[], y: number): V3[] => p.map(([a, b, c]) => [a, b + y, c]);
  k.kibble([[LANE, 5.7, 56], [LANE, BRIDGE.y, 33]], 4); k.kibble([[LANE, 27.6, -42], [LANE, 29.4, -47], [LANE, 28.6, -53]], 3); k.kibble([[LANE, 41, -85.4], [LANE, 58, -85.4]], 4, 0); k.kibble(lift(POWER.slice(2, 9), 0.2), 7); k.kibble(SLIDE.slice(3, 11), 7); k.kibble(lift(BANISTER.slice(4, 9), 0.4), 5);
  k.kibble([[-100, 20.6, -127], [-100, 20.6, -132]], 2); k.kibble([[-100, 10, -156], [-100, 10, -161]], 2); k.kibble(lift(WIRE.slice(1, 9), 0.2).reverse(), 8); k.kibble(JETTY.points.slice(1, 5), 5); k.kibble([[SUSHI.x, SUSHI.top, SUSHI.belt[1] + 8], [SUSHI.x, SUSHI.top, SUSHI.belt[0] - 2]], 3); k.kibble(WALL.slice(1, 6).map(([x, z]): V3 => [x, WALL_H + 0.5, z]), 5);
}

function sounds(k: TrackKit): void {
  const say = (name: string, at: V3, size: V3, when?: (t: number, c: MotionContext) => boolean) => k.zone('trigger', at, size, { name: `sfx:${name}`, when });
  say('schoolBell', [HOME_X, 5, 110], [18, 10, 6]); say('schoolBell', [LANE, R + 4, -94], [16, 10, 6], (_t, c) => c.finalT >= 0); say('steam', [LANE, BATH.y + 4, -20], [14, 9, 6]); say('bell', [LANE, BRIDGE.y + 4, 24], [14, 8, 6]); say('crowd', [LANE, H + 5, -58], [16, 12, 10]);
  say('whoosh', [-40, R + 1, -110], [6, 12, 34]); say('toaster', [-44, F2 + 4, lane2], [6, 10, 18]); say('dogBark', [-150, 20, -120], [18, 14, 6]); say('carHorn', [SHOP_X, 4, -90], [16, 8, 6]); say('carHorn', [30, 4, 8], [6, 8, 18], (_t, c) => c.leaderLap === 2);
  say('cannon', [-60, 8, -182], [8, 16, 20], (_t, c) => c.finalT > 4); say('cannon', [20, 8, -174], [8, 16, 20], (_t, c) => c.finalT > 4); say('cannon', [HOME_X, 5, 60], [18, 10, 6], (_t, c) => c.finalT > 4); say('crowd', [HOME_X, 5, 76], [18, 10, 6]);
  k.zone('reverb', [-8, H + 12, -114], [134, 25, 50], { power: 0.55, name: 'corridors' }); k.zone('reverb', [66, 5, -72], [14, 9, 54], { power: 0.25, name: 'sushi bar' });
}

export function life(k: TrackKit): void {
  clubs(k); buckets(k); band(k); careful(k); ninjas(k); evening(k); fireworks(k); race(k); sounds(k);
  k.spectator([0, 1.6, 163.4], 180, { pose: 'sit' }); k.spectator([23, 1.6, 163.4], 190, { pose: 'loaf' }); for (const [x, r] of [[37.4, 60], [38.4, 80]] as const) k.spectator([x, BRIDGE.y, r === 60 ? 14 : 5], r, { pose: 'wave' });
  S.paperLantern(k, [LANE - 7.4, BRIDGE.y + 5, 30], { scale: 0.42, color: RED, kind: 'cat', light: false }); S.paperLantern(k, [LANE + 7.4, BRIDGE.y + 5, 30], { scale: 0.42, color: PINK, kind: 'cat', light: false });
  k.flyover({ from: [-60, 22, -176], to: [30, 27, -178], lookFrom: [100, 36, -176], lookTo: [100, 42, -176], dur: 3.6 }, { from: [-40, 50, -128], to: [-46, 45, -108], lookFrom: [-55, 42, -116], lookTo: [-55, 43, -116], dur: 3.6 }, { from: [26, 40, 30], to: [3, 9, 58], lookFrom: [22, 4, 150], lookTo: [2, 9, 130], dur: 3.8 });
}
