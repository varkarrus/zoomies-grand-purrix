// Unplugged, part 3: the road where it is new, and the whole lap in numbers. Places are given as on the front's map: u to the right, v up (x = -u, z = v).
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { arc, block, climb, E, FLIGHTS, N, neon, node, P, ROOF, S, TOP } from './alley_city.ts';
import { bridgeY } from './alley_fish.ts';
import { fishNodes } from './alley_back_fish.ts';
import { DECK, lane, LINE } from './alley_street.ts';
import type { DarkKit } from './alley_back_dark.ts';

// ------------------------------------------------------------------------------------------------ the shaft

/** The way up to the hatch: the wall of the bar, and a hoarding that hangs SHAFT.gap in front of it. Six kicks, A B A B A B. */
export const YARD = { u: -198, a: -68, gap: 5.4, y0: 6.6, kicks: [5.4, 8, 10.6, 13.2, 15.8, 18.4] };
export function yard(k: DarkKit): void {
  const { u, a, gap, y0 } = YARD, b = a - gap;
  // the wall: the delivery door is shut, and in front of it hang coconut mats, up to where the kicking starts
  block(k, -208.4, -184.4, 0, TOP - 0.02, a, -65.4, { mat: 'plate', world: true }); block(k, u - 7.9, u + 7.9, 0.6, 9.2, a - 0.35, a, { mat: 'sisal' });
  block(k, u - 8, u + 8, y0, 24.4, b - 1.6, b, { mat: 'plate', world: true });
  for (const q of [-7.4, 7.4]) k.tube([P(u + q, 24.4, b - 0.8), P(u + q * 0.96, 34.2, -84)], 0.22, { mat: 'iron', solid: false, straight: true, step: 40, sides: 5 });
  for (const q of [-1, 1]) neon(k, [P(u + q * 7.7, 0.6, a - 0.4), P(u + q * 7.7, TOP, a - 0.4)], 'pink', 0.2);
  // left and right of it nobody gets lost: crates of empties up to the hoarding
  for (const [u0, u1] of [[-14.2, -10.2], [10.2, 16.2]]) block(k, u + u0, u + u1, 0, 16, b - 1.6, a, { mat: 'boards', world: true }); // right up to the houses, or somebody squeezes in behind
  // and more of them in the corners, askew: whoever is knocked off the wall and staggers about down there ends up in front of the mats again, not in a crack beside them
  for (const q of [-1, 1]) k.box(0.4, 15.6, 7.4, { mat: 'boards', surf: 'slick', at: P(u + q * 9.1, 0, (a + b) / 2 - 0.8), rot: q * 17 });
  // and wire above them: the last kicks are higher than the crates, and a crooked one would end on the wall of the house next door
  for (const q of [-1, 1]) fence(k, P(u + q * 10.3, 16, b - 1.5), P(u + q * 10.3, 16, a + 0.1), 10);
  // the chef's own numbers
  for (const [i, y] of YARD.kicks.entries()) { const A = i % 2 === 0; k.own({ at: P(u + (A ? 3.6 : -3.6), y + 1.4, A ? a - (y < 9 ? 0.42 : 0.07) : b + 0.07), rot: A ? S : N, size: [2.8, 2.8], text: String(i + 1), font: 'brush', fg: '#ffe1a0' }); }
  k.own({ at: P(u, 3.7, a - 0.42), rot: S, size: [9.6, 2.4], text: 'KNOCK SIX TIMES', font: 'brush', fg: '#7a2a2a' });
}

// ------------------------------------------------------------------------------------------------ over the gap

/** The ramp at the end of the tin roofs. */
export const SPRING = { u0: 160, u1: 171.5, h: 2.2 };
export function ramp(k: TrackKit): void {
  const { u0, u1, h } = SPRING; k.wedge(14, h, u1 - u0, { mat: 'springboard', at: P((u0 + u1) / 2, 32, -0.5), rot: E }); for (const q of [-7.5, 6.5]) neon(k, [P(u0, 32.1, q), P(u1, 32 + h, q), P(u1, 32, q)], 'pink', 0.18);
  block(k, 187.65, 188, 15, ROOF - 0.1, -8, 8, { mat: 'sisal' }); for (const v of [-8, 8]) neon(k, [P(187.6, 15, v), P(187.6, ROOF - 0.2, v)], 'cyan', 0.18); // who falls short can climb
  block(k, 85.6, 86, 16, 31.9, -8.4, 8.4, { mat: 'sisal' }); // and the same where one leaps off the fish's tail
}
/** A straight piece of wire fence that a cat slides along. */
function fence(k: TrackKit, a: V3, b: V3, h: number): void {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 6), c = (i: number, y: number): V3 => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + y, a[2] + ((b[2] - a[2]) * i) / n];
  for (let i = 0; i < n; i++) k.quad(c(i, 0), c(i + 1, 0), c(i + 1, h), c(i, h), { mat: 'wire' }); for (let i = 0; i <= n; i++) k.cyl(0.14, h + 0.2, { mat: 'iron', at: c(i, 0), solid: false, sides: 5 });
  k.tube([c(0, h), c(n, h)], 0.16, { mat: 'iron', solid: false, straight: true, step: 40, sides: 5 });
}
/** Wire on the open side of the last flight, for whoever takes the leap above it at full tilt. */
export function guard(k: TrackKit): void {
  const v = 87.8, top = (u: number): number => climb(u - FLIGHTS[0].u); for (let u = FLIGHTS[0].u + 4; u < 124; u += 6) { const b = Math.min(124, u + 6); k.quad(P(u, top(u) - 0.4, v), P(b, top(b) - 0.4, v), P(b, top(b) + 4.4, v), P(u, top(u) + 4.4, v), { mat: 'wire' }); k.cyl(0.14, 4.8, { mat: 'iron', at: P(u, top(u) - 0.4, v), solid: false, sides: 5 }); }
  k.tube([FLIGHTS[0].u + 4, 114, 124].map((u) => P(u, top(u) + 4.4, v)), 0.16, { mat: 'iron', solid: false, straight: true, step: 40, sides: 5 });
  // and below it, askew from the house to the foot of the stairs: it only gets lower under there, and whoever ran in at full tilt was stuck in the crack
  const w = (u: number): number => v + ((u - 91) * 13.2) / 32; for (let u = 91; u < 123; u += 8) { k.quad(P(u, 0, w(u)), P(u + 8, 0, w(u + 8)), P(u + 8, top(u + 8) - 0.4, w(u + 8)), P(u, top(u) - 0.4, w(u)), { mat: 'wire' }); k.cyl(0.14, top(u) - 0.4, { mat: 'iron', at: P(u, 0, w(u)), solid: false, sides: 5 }); }
  // across the outer corner of the taxi street, behind the arrows; and on the roof on both sides of the karaoke bar, before the railway: nobody has any business in there
  fence(k, P(-186.5, 0, -159.6), P(-211.3, 0, -134.8), 13); fence(k, P(-100.4, DECK, -102.7), P(-58, DECK, -101.6), 8); fence(k, P(-141.6, DECK, -102.7), P(-179, DECK, -101.6), 8); // right into its corners: a cat fits through a hole as wide as its whiskers
}
export function roadPaints(k: TrackKit): void {
  k.mat('springboard', { tex: 'planks', color: '#a85a63', color2: '#5a2748', scale: 8, surf: 'ramp', glsl: 'float c = fract((-wpos.x*-1. + abs(wpos.z + .5)*.6)/3.5 + time*1.2), a = smoothstep(0., .06, c)*smoothstep(.46, .4, c)*step(abs(wpos.z + .5), 6.2)*step(.5, n.y); albedo = mix(albedo, vec3(1., .86, .6), a*.8); emissive += vec3(1., .62, .22)*a*.9;' });
}

// ------------------------------------------------------------------------------------------------ the lap

const kerb = (u: number): number => 32 + (SPRING.h * Math.max(0, u - SPRING.u0)) / (SPRING.u1 - SPRING.u0);
/** Down one flight of the fire escape, from its top to its foot. */
const down = (i: number, v0: number, v1: number, tag?: string): RouteNode[] => [30, 22, 14, 6, 0].map((d, n) => node(FLIGHTS[i].u + d, FLIGHTS[i].y + climb(d), v0 + ((v1 - v0) * (30 - d)) / 30, 5.5, n === 2 && tag ? { tag } : {}));
const START = [node(0, 0, LINE, 8), node(0, 0, -84, 8, { tag: 'off' }), node(0, 0, -100, 8, { tag: 'gate' })];
const STREET = [...arc(-30, -120, 30, 90, 180, 0, 8, 4).map((n, i) => (i === 1 ? { ...n, tag: 'last' } : n)), node(-56, 0, -150.1, 9, { tag: 'taxi' }), node(-82, 0, -150.1, 9), node(-112, 0, -150.1, 9), node(-142, 0, -150.1, 9, { tag: 'vents' }), ...arc(-166, -118, 32, 180, 270, 0, 8, 4, { tag: 'bend' })];
const HOTEL = [node(77.5, 0, 92.6, 6.5, { tag: 'fork', jump: 'hold' }), node(60, 0, 90, 7), node(40, 0, 90, 7), ...arc(23, 64, 26, 360, 270, 0, 7.5, 4, { tag: 'hotel' }), node(-3, 0, 48, 8), node(-2, 0, 28, 8)];
const HOME = [node(0, bridgeY(10), 10, 7.5), node(0, bridgeY(-10), -10, 7.5), node(0, 0, -27, 8, { tag: 'bridge' }), node(0, 0, -43, 8, { tag: 'market' }), node(0, 0, -58, 8)];
const ROOFS = [node(214, ROOF, 0, 7.5, { tag: 'join' }), node(223, ROOF, 0, 7.5), ...arc(232, 28, 28, 180, 90, ROOF, 7.5, 4), node(260, ROOF, 47, 7.5, { tag: 'cinema' }), ...arc(232, 66.5, 28, 90, 12, ROOF, 7.5, 3)];

export function lap(): RouteNode[] {
  const { u, a, gap, kicks } = YARD, A = a - 0.6, B = a - gap + 0.6;
  const up = [node(u, 0, -100, 8, { tag: 'landing' }), node(u, 0, -90, 6, { tag: 'yard' }), node(u, 0, -81.5, 7.2, { jump: 'hold' }), node(u, 2, A, 7.2, { climb: true }), node(u, kicks[0], A, 3.6, { jump: 'hold' }), ...kicks.slice(1).flatMap((y, i) => [node(u, y - 1.2, i % 2 ? A : B, 3.6, { climb: true }), node(u, y, i % 2 ? A : B, 3.6, { jump: 'hold' })])];
  const bar = [node(-198.6, TOP, -60, 4.6, { tag: 'hatch' }), node(-198.2, TOP, -45, 5.4), node(-198, TOP, -31, 5.6, { tag: 'stove' }), ...arc(-176, -22, 22, 270, 360, TOP, 5.4, 4, { tag: 'corner0' }), node(-167, TOP, -1, 3.4, { tag: 'bar0' }), node(-157, TOP, 1.6, 3.8), node(-146, TOP, 2, 4.8, { tag: 'counter' }), node(-126, TOP, -1.2, 4.8), node(-106, TOP, 2.6, 4.8)];
  const tin = [node(92, 32, 0, 6.5), node(106, 32, 0, 7), node(122, 32, 0, 7), node(138, 32, -1.6, 7, { tag: 'tin' }), node(152, 32, -1.6, 7), node(161, kerb(161), -1, 6.5, { tag: 'spring' }), node(170, kerb(170), -0.6, 6, { jump: 'hold' }), ...[[180, 38.4], [190, 40.2], [199, 37.4]].map(([x, y]) => node(x, y, -0.2, 7, { air: true }))];
  const stairs = [...down(2, 94.5, 94.5, 'flight3'), node(196, 22, 93.4, 5.5, { jump: 'hold' }), node(180, 22, 87, 5.5), ...down(1, 86.2, 85.5, 'flight2'), node(136.4, 11, 87, 5.5, { jump: 'hold' }), node(119, 11, 93.4, 5.5), ...down(0, 94, 94.5, 'flight1')];
  return [...START, ...STREET, ...up, ...bar, ...fishNodes(), ...tin, ...ROOFS, ...stairs, ...HOTEL, ...HOME];
}

/** The painted road under it: two lines of reflecting paint, which are neon again when there is power. */
export function lanes(k: TrackKit): void {
  const line = (n: RouteNode[], mat: string) => lane(k, n, mat);
  line([node(0, 0, -66, 8), node(0, 0, -83, 8), node(0, 0, -98, 8), ...STREET.slice(1), node(-198, 0, -104, 8), node(-198, 0, -84, 8)], 'lane');
  line([node(218, ROOF, 0, 7.5), ...ROOFS.slice(2), node(233, ROOF, 94.5, 7.5)], 'laneRoof'); line([node(83, 0, 94.5, 6.5), ...HOTEL, node(-1.9, 0, 25.6, 8)], 'lane'); line([node(0, 0, -25.8, 8), node(0, 0, -44, 8), node(0, 0, -66, 8)], 'laneCobble');
}
