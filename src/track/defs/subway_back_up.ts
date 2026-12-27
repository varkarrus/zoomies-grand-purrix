// RETURN TICKET, part 3: from the ticket hall to the works. The stairs to the street are asleep, so one kicks up between two ticket machines; then through the picture house, and down the shaft
// that blew everybody up this morning.
import type { V3 } from '../../core/types.ts';
import { remember, since } from '../feats.ts';
import { HALL, STREET } from './subway_line.ts';
import { block, CREAM, NAVY, P, RED, YELLOW } from './subway_places.ts';
import { RX } from './subway_far.ts';
import type { BackKit } from './subway_back_kit.ts';

// -------------------------------------------------------------------------------------------- the kick between the machines

/** Two ticket machines face each other: `a` = the front of the one that stands, `gap` further south hangs the other. Kicks A B A B, heights above the hall. */
export const KICK = { a: -62, gap: 5.4, y0: 6.6, kicks: [5.4, 8, 10.6, 13.2] };
export function machinesUp(k: BackKit): void {
  const { a, gap, y0, kicks } = KICK, b = a + gap, H = HALL, S = STREET;
  block(k, -10.5, 10.5, H - 2, H, -62, -53, { mat: 'floor' }); block(k, -10.45, 10.45, H - 0.1, H + 0.06, -53.4, -49.6, { mat: 'steel', tint: '#aab4cc', solid: false }); // a doorstep
  for (const s of [-1, 1]) block(k, s * 13.9 - 3.35, s * 13.9 + 3.35, H, S + 3.1, -51, -50.7, { mat: 'metro', solid: false });
  block(k, -10.5, 10.5, H - 2, S, -90, a, { mat: 'gloss', tint: '#d8503f', world: false }); // the one that stands: its top is where the stairs used to come out
  block(k, -10.45, 10.45, S, S + 0.06, -89.9, a + 0.5, { mat: 'walk' }); k.box(20.9, 0.5, 0.7, { mat: 'steel', tint: '#dfe5ee', at: [0, S - 0.5, a + 0.35], solid: false });
  block(k, -9.6, 9.6, H + y0, H + 22, b, b + 1.8, { mat: 'gloss', tint: '#3f6fd0', world: false }); // the one that hangs
  k.deco(() => {
    for (const x of [-8.6, 8.6]) k.cyl(0.3, 12, { mat: 'steel', tint: '#aab4cc', at: [x, H + 22, b + 0.9], sides: 7 });
    // front of A: a cat face made of buttons, a slot for a mouth, sisal where one starts
    block(k, -9.9, 9.9, H, H + 0.8, a, a + 0.2, P(NAVY)); block(k, -9.4, 9.4, H + 4.2, H + 4.6, a, a + 0.12, P(CREAM));
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.cyl(0.55, 0.16, { mat: 'glow', tint: i % 2 ? '#ffd45a' : '#8fe3b0', at: [s * (6 + (i % 3) * 1.4), H + 6 + i * 1.7, a + 0.38], rot: [90, 0, 0], sides: 14 });
    // underside and front of B: the tray where the tickets ought to come out
    block(k, -9.2, 9.2, H + y0 - 0.22, H + y0 - 0.02, b + 0.2, b + 1.6, { mat: 'glow', tint: '#ffd98a' }); for (const s of [-1, 1]) block(k, s * 9.75 - 0.15, s * 9.75 + 0.15, H + y0, H + 22, b - 0.12, b + 1.92, P(YELLOW));
  });
  k.box(20.4, S - H - 1.3, 0.36, { mat: 'sisal', at: [0, H + 0.8, a + 0.18] }); // whoever misses a kick can climb the rest, from wall to wall: nobody gets stuck at the foot of it
  for (const [i, y] of kicks.entries()) { const A = i % 2 === 0; k.own({ at: [A ? 3.4 : -3.4, H + y + 0.6, A ? a + 0.42 : b - 0.08], rot: A ? 0 : 180, size: [2.6, 2.6], text: ['ONE', 'WAY', 'UP', 'HOP'][i], font: 'display', fg: '#fff3d0', glow: 0.5 }); }
  k.own({ at: [0, H + 2.6, a + 0.42], rot: 0, size: [15, 2.6], text: 'KICK FOR SERVICE', font: 'display', fg: RED });
  k.own({ at: [0, H + 18.6, b + 1.88], rot: 0, size: [17.5, 4.4], text: 'STAIRS CLOSED\n(THEY ARE TIRED)', font: 'display', fg: '#fff8e6' }); k.own({ at: [0, H + 12.6, b + 1.88], rot: 0, size: [6.4, 5], icon: 'arrowU', fg: YELLOW, glow: 0.6 }); k.own({ at: [0, H + 8.7, b + 1.88], rot: 0, size: [17, 2], text: 'RETURN TICKETS: UP, BOUNCING', font: 'display', fg: '#dfe9ff' });
  k.light([0, H + 9, a + 2.6], '#ffd98a', { intensity: 1.3, radius: 22 }); k.light([0, H + 16, b + 8], '#cfe0ff', { intensity: 0.9, radius: 24 });
}

// ------------------------------------------------------------------------------------------------------------- the picture house

const arc = (c: [number, number], r: number, a0: number, a1: number, n: number, y = STREET): V3[] => Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [c[0] + Math.cos(a) * r, y, c[1] + Math.sin(a) * r]; });
/** In from the street, down the aisle, through the screen (x = SCREEN), left behind it, and out at the back into Tabby Road. */
export const SCREEN = 43;
export const cinemaPath = (): V3[] => [...arc([22, -101], 22, 180, 270, 5), [32, STREET, -123], [SCREEN, STREET, -123], ...arc([45, -143], 20, 90, 0, 5), [65, STREET, -152], [65, STREET, -170], [63.4, STREET, -190], [62.6, STREET, -214], [62.4, STREET, -236]];
const X0 = 17, X1 = 78, Z0 = -160, Z1 = -92, UP = 34;
export function cinema(k: BackKit): void {
  const y = STREET, W = { mat: 'facade2', tint: '#ffe9c4' as const, surf: 'slick' as const }, D: V3 = [X0, y, -123];
  // the house: four walls, two of them with a way through
  k.wall([X0 + 0.8, Z1], [X0 + 0.8, Z0], { ...W, y, h: UP, t: 1.6, openings: [{ at: Z1 - D[2], w: 18, h: 11, frame: 'gloss', frameW: 0.8 }] }); k.wall([X0, Z0 + 0.8], [X1, Z0 + 0.8], { ...W, y, h: UP, t: 1.6, openings: [{ at: 65 - X0, w: 18, h: 11, frame: 'gloss', frameW: 0.8 }] });
  k.wall([X1 - 0.8, Z0], [X1 - 0.8, Z1], { ...W, y, h: UP, t: 1.6 }); k.wall([X1, Z1 - 0.8], [X0, Z1 - 0.8], { ...W, y, h: UP, t: 1.6 });
  block(k, X0 - 0.8, X1 + 0.8, y + UP, y + UP + 1.6, Z0 - 0.8, Z1 + 0.8, P(CREAM)); k.deco(() => k.prism(Z1 - Z0 + 1.6, 12, X1 - X0 + 1.6, { mat: 'slates', tint: '#5f6fa8', at: [(X0 + X1) / 2, y + UP + 1.6, (Z0 + Z1) / 2], rot: 90 }));
  // inside it is red
  const plush = { mat: 'paint', tint: '#6a2140' as const, world: true, surf: 'slick' as const }, T = y + 20;
  block(k, X0 + 1.6, X1 - 1.6, T, T + 0.6, Z0 + 1.6, Z1 - 1.6, { ...plush, tint: '#3a1a3c' });
  block(k, X0 + 1.7, X1 - 1.7, y - 0.2, y + 0.05, Z0 + 1.7, Z1 - 1.7, { mat: 'paint', tint: '#4a1c38' });
  // the hall ends left and right in walls, and behind the screen a curved one leads round to the back door
  block(k, X0 + 1.6, SCREEN, y, T, -101, -100, plush); block(k, X0 + 1.6, SCREEN + 1, y, T, -146, -145, plush);
  k.sweep(([[SCREEN - 0.5, y, -100.5], [SCREEN + 2, y, -112], ...arc([45, -143], 30.5, 90, 0, 8), [75.2, y, -152], [75, y, Z0 + 1.6]] as V3[]).map((p) => ({ p })), [[-0.5, 0], [-0.5, 20], [0.5, 20], [0.5, 0]], { mat: 'boards', surf: 'slick', step: 2.5 });
  k.sweep(([[SCREEN, y, -134], [45, y, -134], ...arc([45, -143], 9.4, 80, 0, 4), [55, y, -152], [55, y, Z0 + 1.6]] as V3[]).map((p) => ({ p })), [[-0.5, 0], [-0.5, 20], [0.5, 20], [0.5, 0]], { mat: 'boards', surf: 'slick', step: 2.5 });
  block(k, SCREEN, SCREEN + 0.8, y, T, -146, -133.6, plush); block(k, SCREEN - 0.4, SCREEN + 0.4, y, T, -112.4, -100, plush); block(k, SCREEN, SCREEN + 0.8, y + 14, T, -133.6, -112.4, plush);
  // a curtain across the front corner on both sides leads whoever has landed among the seats back to the aisle
  for (const [z0, z1] of [[-145.4, -133.8], [-100.6, -112.2]]) k.wall([36, z0], [SCREEN - 0.2, z1], { mat: 'paint', tint: '#a02c48', y, h: 20, t: 0.8, surf: 'slick' });
  // seats: rows of plush either side of the aisle, and whoever stayed for the second showing
  k.deco(() => {
    for (let i = 0; i < 3; i++) for (const [z0, z1] of [[-112, -102], [-144, -134]]) { const x = 22 + i * 5; k.box(1.2, 2.6, z1 - z0, { mat: 'paint', tint: '#c23048', at: [x, y, (z0 + z1) / 2], round: 0.3 }); k.box(2.4, 1.2, z1 - z0, { mat: 'paint', tint: '#e2503f', at: [x + 1.2, y, (z0 + z1) / 2], round: 0.3 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) k.box(0.5, 0.5, 0.5, { mat: 'glow', tint: '#ffcf6a', at: [20 + i * 4, y, -123 + s * 8.4] });
    for (const z of [-112.4, -133.6]) k.box(1.4, 14, 2, { mat: 'paint', tint: '#e2503f', at: [SCREEN - 0.9, y, z], round: 0.3 }); // the curtains
    k.box(4, 3, 5, { ...P('#3a2c4a'), at: [X0 + 3.6, y + 14.5, -123] }); k.cyl(0.8, 0.6, { mat: 'glow', tint: '#eaf4ff', at: [X0 + 5.4, y + 16, -123], rot: [0, 0, -90], sides: 14 });
  });
  for (const [x, z, pose, c] of [[24.2, -109, 'sleep', 3], [29.2, -105, 'sit', 7], [34, -110, 'loaf', 1], [29.2, -137, 'sit', 9], [24.2, -141, 'sit', 5], [34, -139, 'sleep', 0]] as const) k.spectator([x, y + 1.2, z], 90, { pose, coat: c });
  for (const [x, z] of [[26, -103.6], [31, -142.4]]) k.place('sitter1', { at: [x + 1, y + 1.2, z], rot: 90, solid: false });
  // the film itself: a cat, an arrow, a rather long scene about a corner. First through it leaves a hole for the evening
  k.mat('film', { color: '#ffffff', shade: 'glow', emissive: 0.3, double: true, glsl: `vec2 p = vec2(wpos.z + 123., wpos.y - ${(y + 7).toFixed(1)}); float n = hash21(floor(p*6.) + floor(time*12.)), t = fract(time*.55); vec3 c = mix(vec3(.10,.13,.30), vec3(.26,.30,.55), smoothstep(-7., 5., p.y));
    float m = length(p - vec2(-6., 3.6)) - 1.7; c = mix(c, vec3(1.,.95,.75), smoothstep(.1, -.1, m)); c = mix(c, vec3(.05,.06,.14), smoothstep(.1, -.1, p.y + 4.6));
    float a = max(abs(p.y + .2) - .8, abs(p.x + .6) - 4.4), hx = p.x + 7.6, h = max(abs(p.y + .2) - (hx)*.85, p.x + 4.6); float ar = min(a, max(h, -hx)); c = mix(c, vec3(1.,.72,.2), smoothstep(.12, -.12, ar)*step(.25, t)); albedo = c*(.92 + .16*n)*(1. - .25*smoothstep(6., 10.5, abs(p.x)));` });
  remember(k, 'film', [SCREEN - 2, y + 6, -123], [6, 13, 20]);
  k.mover('screen', { solid: false, motion: (t, p, q, c) => { const s = since(t, c, 'film'); p.set(SCREEN + 0.5, s < 0 ? y : y - 60, -123); q.identity(); }, build: () => k.box(0.1, 14, 21, { mat: 'film', at: [0, 0, 0] }) });
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, r = 6 + (i % 3); k.mover(`rag${i}`, { solid: false, motion: (t, p, q, c) => { const s = since(t, c, 'film'), g = s < 0 ? 0 : Math.min(1.6, s); p.set(SCREEN + 0.5 + g * (9 + i) + (s < 0 ? 0 : 0), s < 0 || s > 1.6 ? y - 60 : y + 7 + Math.cos(a) * r * (1 + g * 0.4) - 9 * g * g, -123 + Math.sin(a) * r * (1 + g * 0.5)); q.set(Math.sin(g * 4 + i) * 0.7, 0, Math.sin(g * 3) * 0.4, 0.7).normalize(); }, build: () => k.box(0.1, 3.4, 3, { mat: 'film' }) }); }
  for (let i = 0; i < 7; i++) { const a = -1.9 + i * 0.64, r = 8.4; k.deco(() => k.box(0.16, 3, 2.6, { ...P('#cfd6ee'), at: [SCREEN + 0.35, y + 6.4 + Math.cos(a) * r * 0.76, -123 + Math.sin(a) * r * 1.12], rot: [i * 31, 0, 18] })); } // shreds that stay in the frame
  // outside
  k.deco(() => { k.box(3.4, 1, 24, { ...P(RED), at: [X0 - 1.6, y + 13, -123] }); for (let i = 0; i < 12; i++) k.ball(0.36, { mat: 'glow', tint: i % 2 ? '#ffd45a' : '#fff6d8', at: [X0 - 3.4, y + 13.5, -134 + i * 2], seg: 7 }); k.box(0.5, 4.4, 24, { ...P(NAVY), at: [X0 - 0.2, y + 14, -123] }); });
  k.own({ at: [X0 - 0.5, y + 16.2, -123], rot: -90, size: [23, 3.8], text: 'BIRD 2: THE WINDOW IS OPEN', font: 'display', fg: '#ffe08a', glow: 0.6 });
  k.plate([65, y + 15.4, Z0 - 0.3], 180, 18, 2.6, 'EXIT THROUGH THE PLOT', '#8a2140'); k.own({ at: [73, y + 7, -134.4], rot: -108, size: [6, 6], icon: 'arrowL', fg: YELLOW, glow: 0.6 });
  k.light([27, y + 12, -123], '#ffb0a0', { intensity: 1.1, radius: 26 }); k.light([40, y + 9, -123], '#cfe0ff', { intensity: 1.2, radius: 20 }); k.light([62, y + 12, -136], '#ffd08a', { intensity: 1.2, radius: 30 });
}

// ------------------------------------------------------------------------------------------------------------------- the dive

export const PIT = -246;
/** Down the fan's shaft. The fan runs backwards at night: it needs the exercise. */
export function dive(k: BackKit): void {
  // the pump stands where one lands: a plough in front of it sends nearly everybody past on the left, where the road is
  for (const [x, z] of [[62.6, -318.4], [76.6, -318.4]] as const) k.wall([x, z], [73.6, -304.4], { mat: 'hazard', y: 14, h: 5, t: 0.6, surf: 'slick' });
  const c: V3 = [RX, 14.1, -286];
  k.mover('fan', { solid: false, motion: (t, p, q) => { p.set(c[0], 14.25, c[2]); const a = -t * 1.6; q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { k.cyl(2, 0.5, { ...P(RED), sides: 18 }); for (let i = 0; i < 6; i++) k.group({ rot: i * 60 }, () => k.box(2.6, 0.12, 7.2, { ...P(i % 2 ? YELLOW : CREAM), at: [0, 0.1, 5.3], rot: [0, 0, 5] })); } });
  k.deco(() => {
    k.torus(9.4, 0.5, { mat: 'hazard', at: c, seg: 36, sides: 6 });
    for (let i = 0; i < 6; i++) { const y = 50 - i * 6; for (const s of [-1, 1]) k.box(0.3, 0.7, 42, { mat: 'glow', tint: i % 2 ? '#ffd45a' : '#8fd8ff', at: [RX + s * 9.8, y, -269] }); }
    for (let i = 0; i < 6; i++) { const y = 49.4 - i * 6; k.extrude([[-4, 1.5], [0, -1], [4, 1.5], [4, 0.2], [0, -2.3], [-4, 0.2]], 0.24, { mat: 'climb', uvAt: [0, (5 - i) * 10], at: [RX, y < 33 ? y + 0 : y, y < 32 ? -247.7 : -299.7], rot: y < 32 ? 180 : 0 }); }
    for (const s of [-1, 1]) k.box(0.5, 0.5, 46, { mat: 'hazard', at: [RX + s * 10.2, STREET, -269] }); k.box(20, 0.12, 1.6, { mat: 'hazard', at: [RX, STREET, PIT + 0.8] }); k.box(21, 0.5, 0.6, { mat: 'hazard', at: [RX, STREET, -292.3] });
  });
  for (const s of [-1, 1]) for (const z of [-254, -270, -286]) k.blocker(0.4, 40, 16.4, { at: [RX + s * 10.6, STREET - 10, z], surf: 'slick' }); k.blocker(21, 50, 1.4, { at: [RX, STREET - 10, -292.4], surf: 'slick' }); // nobody glides across the shaft or pulls himself up on its far edge: behind it the road ends
  for (const q of [-1, 1]) { const p: [number, number] = [RX + q * 15, -241], e: [number, number] = [RX + q * 10.2, PIT - 1.2]; k.wall(p, e, { mat: 'hazard', y: STREET, h: 3.4, t: 0.5, surf: 'slick' }); k.wall(p, e, { mat: '', only: 'collision', y: STREET + 3.4, h: 30, t: 0.5, surf: 'slick' }); } // the pavement on either side leads nowhere: boards turn everybody into the shaft
  for (let i = 0; i < 6; i++) k.mover(`paper${i}`, { solid: false, motion: (t, p, q) => { const f = (((t * 0.22 + i / 6) % 1) + 1) % 1, a = i * 2.4 + t * 1.3; p.set(RX + Math.sin(a) * 6, 53 - f * 38, -272 + Math.cos(a) * 12); q.set(Math.sin(t * 2 + i) * 0.5, Math.sin(a) * 0.5, 0, 0.7).normalize(); }, build: () => k.box(2, 0.05, 1.5, { mat: 'news' }) });
  k.plate([RX, STREET + 11, PIT - 4], 0, 19, 4, 'WAY IN', RED); k.own({ at: [RX, STREET + 7.4, PIT - 4], size: [4, 3.4], icon: 'chevrons', rot: [0, 0, -90], fg: YELLOW, glow: 0.7 }); k.plate([RX, 34.6, -299.5], 0, 17, 3, 'PLEASE FALL QUIETLY', NAVY);
  k.deco(() => { for (const s of [-1, 1]) k.cyl(0.4, 13, { mat: 'steel', tint: '#aab4cc', at: [RX + s * 10.4, STREET, PIT - 4], sides: 8 }); });
  k.light([RX, 44, -266], '#9fd0ff', { intensity: 1.2, radius: 30 }); k.light([RX, 24, -286], '#ffd98a', { intensity: 1.3, radius: 32 });
}
