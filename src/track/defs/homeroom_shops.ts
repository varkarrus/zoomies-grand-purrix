// HOMEROOM STRETCH, part 4: the shopping street. Shops that were named by cats, a sushi bar with the belt running, trucks to run up on, and at the end of it the screen on which Catsune Myew sings.
import { Quaternion } from 'three';
import type { BoardWords, Hex, Motion, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, flat, GREEN, INK, NAVY, PINK, RED, ROSE, SCREEN, SHOP_X, SKY, TEAL, TOAST, WHITE, WOOD, YELLOW } from './homeroom_plan.ts';
import * as S from '../props/street.ts';
import { hip, pane } from './homeroom_town.ts';

/** `back`: belt and trucks go the other way round, with whoever comes from the river. */
export function shopPaints(k: TrackKit, back = false): void {
  k.mat('awnRed', { tex: 'stripes', color: '#f0584e', color2: '#fff8ea', scale: 6, double: true, surf: { type: 'bounce', power: 24, oneWay: true, foot: 'cloth' } });
  k.mat('awnBlue', { tex: 'stripes', color: '#4a90d9', color2: '#fff8ea', scale: 6, double: true, surf: { type: 'bounce', power: 24, oneWay: true, foot: 'cloth' } });
  k.mat('belt', { color: '#5b5f7c', foot: 'metal', scroll: [0, 0], glsl: `float s = fract((uv.y ${back ? '-' : '+'} time*9.)/2.4); albedo *= .86 + .2*smoothstep(.0, .06, s)*smoothstep(1., .94, s); albedo = mix(albedo, vec3(.95,.93,.98), smoothstep(3.35, 3.4, abs(uv.x)));` });
  // the light behind the singer: rays that turn, rings that go out on every beat, and a row of bars along the bottom that dance
  k.mat('led', { color: '#ffffff', shade: 'glow', emissive: 0.25, glsl: `vec2 p = uv/vec2(56., 34.) - vec2(.5, 0.); vec2 q = (p - vec2(0., .42))*vec2(1.65, 1.); float r = length(q), a = atan(q.y, q.x), beat = fract(time*2.9), bar = floor((p.x + .5)*24.);
    vec3 c = mix(vec3(.13,.62,.74), vec3(1.,.36,.66), smoothstep(.0, 1., p.y + .25*sin(time*.5))); c = mix(c, vec3(1.,.93,.75), .55*step(.5, fract(a*1.592 + time*.12))*smoothstep(1.1, .1, r));
    c = mix(c, vec3(1.), .8*smoothstep(.03, .0, abs(r - .15 - beat*.8))*(1. - beat)); float h = .07 + .17*pow(noise(vec2(bar*1.7, time*5.)), 1.5)*(1.3 - beat*.6); c = mix(c, vec3(.16,.95,.88), step(p.y, h)*step(.16, fract((p.x + .5)*24.))*step(.25, fract(p.y*40.)));
    albedo = c*(.93 + .07*step(.5, fract(uv.y*2.5)));` });
}

/** One shop: `w` wide, 17 deep, its front on the plane z = 0. */
export function shop(k: TrackKit, at: V3, rot: number, o: { w: number; h?: number; wall: Hex; awning?: 'awnRed' | 'awnBlue'; name: string; board?: Hex; fg?: Hex; roof?: Hex; goods?: (k: TrackKit) => void; lit?: boolean }): void {
  const h = o.h ?? 18, w = o.w;
  k.group({ at, rot }, () => {
    k.box(w, h, 17, { mat: 'wall', tint: o.wall, at: [0, 0, -8.5], grad: 0.12 }); if (o.roof) hip(k, w + 2.4, 19.4, 5, Math.max(1, w - 12), { mat: 'tiled', tint: o.roof, at: [0, h, -8.5] }); else k.box(w + 0.8, 1, 17.8, flat(INK, [0, h, -8.5]));
    k.deco(() => {
      k.box(w - 2.4, 6.2, 0.3, { mat: 'gloss', tint: '#7a5c50', at: [0, 0.6, 0.05] }); k.box(w - 3, 5.4, 0.26, { mat: 'glow', tint: '#ffe9bd', at: [0, 1, 0.12] }); for (let i = 0; i <= 3; i++) k.box(0.4, 6.2, 0.5, flat(WOOD, [-(w - 2.6) / 2 + (i * (w - 2.6)) / 3, 0.6, 0.2]));
      for (let i = 0; i < Math.round(w / 6); i++) pane(k, [(i - (Math.round(w / 6) - 1) / 2) * 5.4, 12.6, 0], 3.8, 3.2, { lit: o.lit });
    });
    if (o.awning) k.cloth([-w / 2 + 0.6, 8.6, 0.2], [w / 2 - 0.6, 8.6, 0.2], [w / 2 - 0.6, 7.1, 4], [-w / 2 + 0.6, 7.1, 4], { mat: o.awning, seg: 5, sag: 0.1 });
    k.sign({ at: [0, 10.4, 0.45], size: [w - 2, 2.8], text: o.name, fg: o.fg ?? WHITE, bg: o.board ?? NAVY, border: o.fg ?? WHITE }); o.goods?.(k);
  });
}
/** Boxes of fruit, or whatever else is that round. */
const crateOf = (k: TrackKit, at: V3, tint: Hex): void => { k.box(3, 1.6, 2.2, { mat: 'wood', tint: WOOD, at }); k.deco(() => { for (let i = 0; i < 6; i++) k.ball(0.52, flat(tint, [at[0] - 1 + (i % 3), at[1] + 1.7, at[2] - 0.5 + (i > 2 ? 1 : 0)], { seg: 8 })); }); };
/** A cake shaped like a fish, on a roof, for reasons of advertising. */
function taiyaki(k: TrackKit, at: V3, rot: number): void {
  k.deco(() => k.group({ at, rot }, () => { const o: [number, number][] = []; for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2; o.push([Math.cos(a) * 6, Math.sin(a) * 3.6]); } k.extrude(o, 2.6, flat(TOAST, [0, 5, 0])); k.extrude([[5, 0], [9, 3.4], [8, 0], [9, -3.4]], 2, flat(TOAST, [0, 5, 0]));
    for (const q of [-1, 1]) { k.ball(0.8, flat(INK, [-3.4, 6, q * 1.2], { seg: 9 })); for (let i = 0; i < 5; i++) k.torus(1.1, 0.16, flat('#b87432', [-0.8 + (i % 3) * 2.1, 5.2 + (i > 2 ? -1.6 : 0.6), q * 1.3], { rot: [90, 0, 0], arc: 180, sides: 5, seg: 8 })); } k.cyl(0.4, 3, flat(INK, [0, -0.6, 0], { sides: 6 })); }));
}
/** The cat that waves customers in. She has waved since 1962 and one of them came. */
export function beckoner(k: TrackKit, at: V3, rot: number): void {
  k.group({ at, rot }, () => { k.lathe([[0, 0], [3.4, 0], [4, 1.4], [3.6, 4.4], [2.2, 6.6], [0, 7]], { mat: 'gloss', tint: WHITE, sides: 18 }); k.deco(() => { k.ball(3, { mat: 'gloss', tint: WHITE, at: [0, 8.6, 0.2], squash: 0.9 }); for (const q of [-1, 1]) { k.cone(1.1, 2, { mat: 'gloss', tint: ROSE, at: [q * 1.9, 10.3, 0.2], rot: [0, 0, -q * 18], sides: 8 }); k.ball(0.34, flat(INK, [q * 1.1, 9, 2.9], { seg: 8 })); }
    k.torus(2.6, 0.4, { mat: 'gloss', tint: RED, at: [0, 6.5, 0.2] }); k.ball(0.8, { mat: 'gloss', tint: YELLOW, at: [0, 5.9, 2.8] }); k.cyl(1.7, 0.5, { mat: 'gloss', tint: YELLOW, at: [-0.9, 3, 3.6], rot: [80, 0, 0], scale: [0.8, 1, 1.3], sides: 14 }); }); });
  const r = (rot * Math.PI) / 180; k.mover('beckon', { solid: false, motion: (t, p, q) => { p.set(at[0] + Math.cos(r) * 2.8, at[1] + 6, at[2] - Math.sin(r) * 2.8); q.set(0, Math.sin(r / 2), 0, Math.cos(r / 2)); const a = 0.35 * Math.max(0, Math.sin(t * 4)); q.multiply(TURN.set(Math.sin(a), 0, 0, Math.cos(a))); }, build: () => { k.cyl(0.9, 4.4, { mat: 'gloss', tint: WHITE, sides: 10 }); k.ball(1.25, { mat: 'gloss', tint: WHITE, at: [0, 4.8, 0.3] }); } });
}
const TURN = new Quaternion();

/** The arch over the start of the street. */
export function arch(k: TrackKit): void {
  const z = -31; k.deco(() => { for (const q of [-1, 1]) { k.box(1.6, 15, 1.6, { mat: 'gloss', tint: RED, at: [SHOP_X + q * 10.4, 0, z] }); k.ball(1.3, { mat: 'glow', tint: '#fff0c0', at: [SHOP_X + q * 10.4, 16, z] }); }
    const n = 14; for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 2 - 1, y = 14 + 5 * Math.sqrt(1 - x * x * 0.92); k.box(1.62, 1.1, 1.3 + (i % 2) * 0.1, { mat: 'gloss', tint: i % 2 ? RED : WHITE, at: [SHOP_X + x * 10.4, y, z], rot: [0, 0, -x * 34] }); } });
  k.sign({ at: [SHOP_X, 15.2, z + 0.9], size: [18, 4.4], text: 'NYANKO GINZA', fg: WHITE, bg: ROSE, border: YELLOW, shape: 'cloud' }); k.sign({ at: [SHOP_X, 15.2, z - 0.9], rot: 180, size: [18, 4.4], text: 'COME AGAIN\nOR ELSE', fg: WHITE, bg: ROSE, border: YELLOW, shape: 'cloud' });
}

// ------------------------------------------------------------------------------------------------------------ sushi

/** The sushi bar: open to the street at both ends, the belt runs the way everybody is going anyway. Middle of the belt x, from z to z. */
export const SUSHI = { x: 66, z0: -100, z1: -44.6, belt: [-56, -78] as [number, number], top: 1.2 } as const;
export function sushiBar(k: TrackKit, back = false): void {
  const { x, z0, z1, belt: [a, b], top } = SUSHI, L = a - b, zm = (a + b) / 2, x0 = 61.6, x1 = 73;
  k.box(x1 - x0, 0.14, z1 - z0, { mat: 'wood', tint: '#e9c08e', at: [(x0 + x1) / 2, 0, (z0 + z1) / 2] }); k.box(x1 - x0 + 2, 8, z1 - z0, { mat: 'wall', tint: '#f7e2c4', at: [(x0 + x1) / 2, 9.4, (z0 + z1) / 2] }); hip(k, 15, z1 - z0 + 3, 4.4, 4, { mat: 'tiled', tint: '#3f5f86', at: [(x0 + x1) / 2, 17.4, (z0 + z1) / 2], top2: 40 });
  k.box(1, 9.4, z1 - z0, { mat: 'wood', tint: '#b9744a', at: [x0, 0, (z0 + z1) / 2] }); for (const z of [z0, z1]) k.box(x1 - x0, 9.4, 1, { mat: 'wood', tint: '#b9744a', at: [(x0 + x1) / 2, 0, z] });
  // the front: a counter with stools towards the street, posts, short curtains
  k.box(1.2, 3.4, L - 5.4, { mat: 'wood', tint: '#8a5238', at: [x1 - 0.68, 0, zm] }); k.deco(() => { for (const z of [z1 - 0.4, a - 3, zm, b + 3, z0 + 0.4]) k.box(1, 9.4, 1, { mat: 'wood', tint: '#8a5238', at: [x1, 0, z] });
    for (let i = 0; i < 13; i++) { const z = z1 - 3 - i * 4.08; k.box(0.12, 2.6, 3.7, flat(i % 2 ? NAVY : '#3d4f8c', [x1 + 0.6, 6.9, z])); } });
  k.box(7.6, top, L, { mat: 'belt', at: [x, 0, zm], surf: { type: 'road', push: [0, 0, back ? 9 : -9], foot: 'metal' } });
  for (const [z, r] of [[a + 2, 180], [b - 2, 0]] as const) k.wedge(7.6, top, 4, { mat: 'steel', tint: '#aeb4cc', at: [x, 0, z], rot: r });
  k.deco(() => { for (const q of [-1, 1]) k.box(0.4, 0.5, L, { mat: 'steel', tint: '#dfe3f2', at: [x + q * 4, top, zm] }); });
  // plates that travel along both edges, and two pairs of chopsticks that cannot decide
  const n = 10; for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1, kind = i % 4, motion: Motion = (t, p, q) => { const s = (((t * 9 + (i * L) / n) % L) + L) % L; p.set(x + side * 3, top + 0.02, back ? b + s : a - s); q.identity(); }; k.mover(`plate${i}`, { motion, solid: false, castShadow: false, build: () => nigiri(k, kind) }); }
  [[-63, -1], [-71, 1]].forEach(([z, side], i) => k.mover(`chopsticks${i}`, { castShadow: true, solid: false, hazard: { kind: 'bonk', radius: 1.5, when: (t) => dip(t, i) > 0.72 }, motion: (t, p, q) => { p.set(x + side * 2.5, top + 0.5 + 6.6 * (1 - dip(t, i)), z); q.set(0, 0, 0, 1); }, build: () => { for (const q of [-1, 1]) k.cyl(0.16, 15, { mat: 'gloss', tint: '#c8452f', at: [q * 0.5, 0, 0], rot: [0, 0, -q * 6], r2: 0.42, sides: 8 }); nigiri(k, 1, -0.9); } }));
  ['TUNA', 'MORE TUNA', 'TUNA,\nLATER', 'RICE\n(why)', 'WASABI\n(do not)'].forEach((t, i) => k.sign({ at: [x0 + 0.62, 5.6 + (i % 2) * 0.4, a + 4 - i * 7.4], rot: 90, size: [5, 2.6], text: t, font: 'brush', fg: INK, bg: '#f3d9a8', border: '#8a5238' }));
  k.sign({ at: [x1 + 1.7, 12.8, zm], rot: 90, size: [30, 5], text: 'YOU ARE NOW\nON THE MENU', font: 'brush', fg: WHITE, bg: RED, border: WHITE }); k.sign({ at: [x1 + 1.3, 12.8, z1 - 6], rot: 90, size: [6.4, 6.4], icon: 'fish', fg: WHITE, bg: NAVY, border: WHITE, shape: 'circle' });
}
/** How far down the chopsticks are, 0..1. */
const dip = (t: number, i: number): number => { const x = (((t / 2.6 + i * 0.5) % 1) + 1) % 1, e = (v: number) => { const c = Math.min(1, Math.max(0, v)); return c * c * (3 - 2 * c); }; return e((x - 0.3) / 0.14) * e((0.72 - x) / 0.14); };
function nigiri(k: TrackKit, kind: number, y = 0): void {
  k.cyl(1.25, 0.2, { mat: 'gloss', tint: [RED, SKY, YELLOW, GREEN][kind], at: [0, y, 0], sides: 14 }); k.box(1.5, 0.6, 0.8, { mat: 'paint', tint: WHITE, at: [0, y + 0.2, 0], round: 0.25 }); k.box(1.8, 0.35, 0.95, { mat: 'gloss', tint: ['#ff8f5e', '#ff6d7a', '#ffd84f', '#f3b0b8'][kind], at: [0, y + 0.78, 0], round: 0.16 }); if (kind === 2) k.box(0.4, 0.95, 1, flat(INK, [0, y + 0.25, 0]));
}

// ----------------------------------------------------------------------------------------------------------- trucks

/** Delivery trucks go round the block for ever: up the street with everybody else, back behind the shops. Tailgate down: one can run up on them. */
const LANE = 88.6, BACK = 126, Z0 = -39, Z1 = -100.5, LOOP: V3[] = [[LANE, 0, Z0 - 6], [LANE, 0, -70], [LANE, 0, Z1 + 6], [LANE + 6, 0, Z1], [BACK - 6, 0, Z1], [BACK, 0, Z1 + 6], [BACK, 0, -70], [BACK, 0, Z0 - 6], [BACK - 6, 0, Z0], [LANE + 6, 0, Z0]];
export function trucks(k: TrackKit, back = false): void {
  const ride = follow(back ? [...LOOP].reverse() : LOOP, true), names = ['TOFU & SON', 'FAST-ISH FISH', 'NOT YARN']; [RED, SKY, YELLOW].forEach((c, i) => k.mover(`truck${i}`, { avoid: 3.6, motion: (t, p, q) => ride.at(t * 11 + (i * ride.length) / 3, p, q), build: () => { truck(k, c, back); k.sign({ at: [2.86, 2.3, -1.5], rot: 90, size: [6.4, 1.5], text: names[i], fg: INK, bg: WHITE }); k.sign({ at: [-2.86, 2.3, -1.5], rot: -90, size: [6.4, 1.5], text: names[i], fg: INK, bg: WHITE }); } }));
  // and between them two learners, who have never found the way out of this street
  [TEAL, PINK].forEach((c, i) => k.mover(`car${i}`, { avoid: 3.4, motion: (t, p, q) => ride.at(t * 11 + ((i + 0.5) * ride.length) / 3, p, q), build: () => { car(k, c, i ? 'awnBlue' : 'awnRed'); for (const q of [-1, 1]) k.sign({ at: [q * 2.56, 1.75, 0], rot: q * 90, size: [4.6, 1.1], text: 'LEARNER. SORRY.', fg: INK, bg: WHITE }); } }));
}
/** `striped`: the tailgate is painted like the ramp above it, for those who meet the trucks with a low sun behind the shops. */
function truck(k: TrackKit, c: Hex, striped = false): void {
  k.box(5.6, 1, 13, { mat: 'steel', tint: '#6a6880', at: [0, 1.1, 0] }); k.box(5.6, 4.6, 3.8, { mat: 'gloss', tint: c, at: [0, 1.9, 4.7], round: 0.5 }); k.box(5.6, 1.9, 8.6, { mat: 'gloss', tint: WHITE, at: [0, 2, -1.6] });
  k.wedge(5.2, 3.2, 6, { mat: 'hazard', at: [0, 3.9 - 0.1, -0.4], surf: 'ramp', h0: 0.1 }); k.wedge(5.2, 3.9, 6.5, { ...(striped ? { mat: 'hazard' } : { mat: 'steel', tint: '#c9c6da' }), at: [0, 0, -9.1], surf: 'ramp' });
  k.deco(() => { k.box(5, 1.8, 0.3, { mat: 'gloss', tint: '#9fd8f2', at: [0, 4, 6.55], rot: [-8, 0, 0] }); for (const q of [-1, 1]) { k.box(0.3, 1.6, 2, { mat: 'gloss', tint: '#9fd8f2', at: [q * 2.75, 4.1, 5] }); k.ball(0.5, { mat: 'glow', tint: '#fff6d0', at: [q * 1.9, 3, 6.6], seg: 8 }); k.cone(0.9, 1.5, { mat: 'gloss', tint: c, at: [q * 1.9, 6.4, 4.8], sides: 6 }); for (const z of [3.6, -4.2]) k.cyl(1.15, 0.7, flat(INK, [q * 2.9 - (q > 0 ? 0 : 0.7) + (q > 0 ? -0.35 : 0.35), 1.15, z], { rot: [0, 0, -90], sides: 14 })); } k.box(1.2, 0.2, 0.2, flat(INK, [0, 3, 6.65])); });
}
/** A small car with ears and a sloping back one can run up. On its roof somebody is moving house: the mattress is as springy as it looks. */
export function car(k: TrackKit, c: Hex, bed: 'awnRed' | 'awnBlue'): void {
  const side = (o: [number, number][]): [number, number][] => o.map(([z, y]) => [-z, y]); k.extrude(side([[-4.6, 0.9], [4.7, 0.9], [4.9, 2.7], [2.7, 3.2], [1.6, 4.7], [-1.3, 4.7], [-4.6, 2.2]]), 5, { mat: 'gloss', tint: c, rot: 90, surf: 'ramp' }); k.wedge(4.8, 4.6, 6, { mat: '', only: 'collision', at: [0, 0, -4.3], surf: 'ramp' });
  k.box(4.4, 0.7, 2.7, { mat: bed, at: [0, 4.7, 0.1], round: 0.2 });
  k.deco(() => { k.box(4.4, 1.2, 0.2, { mat: 'gloss', tint: '#9fd8f2', at: [0, 3.35, 2.32], rot: [-36, 0, 0] }); k.box(1.4, 0.5, 0.1, flat(WHITE, [0, 1.3, 4.82])); k.box(1.6, 0.16, 0.2, flat(INK, [0, 2.1, 4.84]));
    for (const q of [-1, 1]) { for (const [z, w] of [[0.9, 1.5], [-1, 1.8]]) k.box(0.2, 1.1, w, { mat: 'gloss', tint: '#9fd8f2', at: [q * 2.46, 3.3, z] }); k.ball(0.62, { mat: 'glow', tint: '#fff6d0', at: [q * 1.7, 2.1, 4.6], seg: 9 }); k.cone(0.7, 1.2, { mat: 'gloss', tint: c, at: [q * 1.7, 4.6, 1.5], sides: 6 }); k.box(0.7, 0.5, 0.2, { mat: 'glow', tint: '#ff5a4a', at: [q * 1.9, 1.5, -4.62] }); for (const z of [2.9, -2.9]) k.cyl(1, 0.6, flat(INK, [q * 2.3, 1, z], { rot: [0, 0, -90 * q], sides: 12 })); } });
}
/** Something that follows a line at an even pace: position and heading after `s` units. */
export function follow(points: V3[], closed: boolean): { length: number; at: (s: number, p: { set(x: number, y: number, z: number): unknown }, q: Quaternion) => void } {
  const F = G.curve(points.map((p) => ({ p })), { closed, step: 1 }), n = F.length, step = F[1].s, length = closed ? n * step : F[n - 1].s;
  return { length, at: (s, p, q) => { const x = closed ? ((((s / step) % n) + n) % n) : Math.min(n - 1.001, Math.max(0, s / step)), i = Math.floor(x), j = (i + 1) % n, f = x - i, A = F[i], B = F[j]; p.set(A.pos.x + (B.pos.x - A.pos.x) * f, A.pos.y + (B.pos.y - A.pos.y) * f, A.pos.z + (B.pos.z - A.pos.z) * f);
    const tx = A.tan.x + (B.tan.x - A.tan.x) * f, ty = A.tan.y + (B.tan.y - A.tan.y) * f, tz = A.tan.z + (B.tan.z - A.tan.z) * f, yaw = Math.atan2(tx, tz) / 2, pitch = -Math.asin(Math.max(-1, Math.min(1, ty))) / 2; q.set(0, Math.sin(yaw), 0, Math.cos(yaw)).multiply(TURN.set(Math.sin(pitch), 0, 0, Math.cos(pitch))); } };
}

// ----------------------------------------------------------------------------------------------------------- the screen

/** A house that is mostly screen. The singer stands in it, five storeys high; below her run the words. `at` = the middle of the lower edge, looking along `rot`. */
export function bigScreen(k: TrackKit, at: V3 = SCREEN, rot = 0, idle: BoardWords[] = IDLE): void {
  const w = 56, h = 34, y = 13, D = 13;
  k.group({ at: [at[0], 0, at[2]], rot }, () => {
    const b = at[1]; k.box(w + 12, b, 22, { mat: 'wall', tint: '#cfd4ee', at: [0, 0, -13], grad: 0.2 }); k.deco(() => { for (let i = 0; i < 9; i++) k.box(5.4, 7, 0.4, { mat: 'glow', tint: ['#ffe2ef', '#d7f6ff', '#fff3c8'][i % 3], at: [-28 + i * 7, 2, -1.9] }); k.box(w + 14, 1.2, 4, { mat: 'gloss', tint: ROSE, at: [0, b - 1.6, -0.6] }); });
    for (const [x, t, c] of [[-24.5, 'NEW\nSINGLE\nOUT NOW', ROSE], [-10.5, 'EIGHT\nTWENTY-\nNYAN', TEAL], [10.5, 'TWO TAILS\nTOUR', '#7a4fc0'], [24.5, 'SOLD OUT\n(it was a\nbox)', RED]] as [number, string, Hex][]) k.sign({ at: [x, 5.6, -1.62], size: [6, 7], text: t, fg: WHITE, bg: c, border: WHITE });
    k.box(w + 12, y + h + 5, 6, { mat: 'wall', tint: '#3c3a68', at: [0, b, -21] }); for (const q of [-1, 1]) k.box(6, y + h + 5, 17, { mat: 'wall', tint: '#4c4a80', at: [q * (w / 2 + 3), b, -10.5] }); k.box(w, 5, 17, { mat: 'wall', tint: '#4c4a80', at: [0, b + y + h, -10.5] }); k.box(w, y, 15, { mat: 'wall', tint: '#3c3a68', at: [0, b, -10.5] });
    k.deco(() => {
      k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, h, 0], [-w / 2, h, 0], { mat: 'led', at: [0, b + y, -17.6] }); k.box(w, 0.4, D, { mat: 'glow', tint: '#5fd8d8', at: [0, b + y, -10.6] });
      const f = (p: V3[], c: Hex) => k.tube(p, 0.42, { mat: 'glow', tint: c, closed: true, straight: true, sides: 6 }), W = w / 2 + 0.6; f([[-W, b + y - 0.2, -1.6], [W, b + y - 0.2, -1.6], [W, b + y + h + 0.6, -1.6], [-W, b + y + h + 0.6, -1.6]], '#43e0d8'); f([[-W, b + 0.6, -1.6], [W, b + 0.6, -1.6], [W, b + y - 1.1, -1.6], [-W, b + y - 1.1, -1.6]], '#ff6fae');
      for (const q of [-1, 1]) { k.cone(7, 11, { mat: 'wall', tint: '#4c4a80', at: [q * (w / 2 - 3), b + y + h + 5, -10], sides: 4, rot: 45 }); k.cone(4.4, 7, { mat: 'glow', tint: '#ff8fbe', at: [q * (w / 2 - 3), b + y + h + 5.4, -7.6], sides: 4, rot: 45 }); }
    });
    k.board({ at: [0, b + y / 2 - 0.2, -2.6], size: [w, y - 1.8], words: 'song', idle: (t) => idle[Math.floor((((t / 4) % idle.length) + idle.length) % idle.length)], fg: '#ffffff', sung: '#ffd84a', small: '#8ff2ea', bg: '#2a2458', glow: 0.25 });
    k.star('myew', 'myew', { at: [0, b + y + 0.4, -11], scale: 11.4, act: 'sing', lod: 0, watch: false });
  });
}
const IDLE: BoardWords[] = [{ big: 'CATSUNE MYEW', small: 'live, loud, two tails' }, { big: '\u516b\u6642\u4e8c\u5341\u306b\u3083\u3093', small: 'Eight Twenty-Nyan', plain: 'HACHI-JI NIJU-NYAN' }, { big: '08:29', small: 'you are late. so is she.' }];

export function shops(k: TrackKit, o: { idle?: BoardWords[]; lit?: boolean; back?: boolean; /** false: the screen stands elsewhere. */ screen?: boolean } = {}): void {
  const front = (at: V3, rot: number, s: Parameters<typeof shop>[3]): void => shop(k, at, rot, { ...s, lit: o.lit }); // `lit`: the lamps upstairs are on
  shopPaints(k, o.back); arch(k); sushiBar(k, o.back); trucks(k, o.back); if (o.screen !== false) bigScreen(k, SCREEN, 0, o.idle);
  front([73, 0, -36.6], 90, { w: 14, wall: '#ffe0b8', awning: 'awnRed', name: 'BREADY OR NOT', board: '#c4622d', roof: '#a85a4c', goods: () => { for (const q of [-4, 4]) k.deco(() => { k.box(3.4, 4, 1, { mat: 'paint', tint: TOAST, at: [q, 13, 1], round: 0.6 }); }); } });
  front([95, 0, -53], -90, { w: 15, h: 20, wall: SKY, awning: 'awnBlue', name: 'BOX & SONS', board: '#2f6aa8', goods: () => { for (let i = 0; i < 4; i++) k.box(2.6, 2.2, 2.6, { mat: 'wood', tint: '#d9a566', at: [-5 + i * 3.2, i % 2 ? 0 : 0, 3.4] }); } });
  front([95, 0, -70], -90, { w: 17, h: 17, wall: '#ffd2dd', awning: 'awnRed', name: 'FAMILY MEWRT', board: '#3fae7a', roof: '#46727c', goods: () => { crateOf(k, [-5, 0, 3.4], '#ff9a3d'); crateOf(k, [-1.6, 0, 3.4], '#e8483f'); crateOf(k, [5, 0, 3.4], '#8fcf4a'); } });
  front([95, 0, -87], -90, { w: 15, h: 22, wall: '#e2f3d8', awning: 'awnBlue', name: 'CLAW MACHINES', board: '#7a4fc0', fg: YELLOW });
  front([95, 0, -114.5], -90, { w: 15, h: 18, wall: CREAM, awning: 'awnRed', name: 'KARAOKE BOX\n(it is a box)', board: ROSE });
  // what one looks at in Bakery Bend: a school one can be late for as well, and those who have parked in front of it
  front([101, 0, 1], -90, { w: 20, h: 17, wall: CREAM, awning: 'awnBlue', name: 'CRAM SCHOOL', board: '#c4622d', goods: () => crateOf(k, [-7.4, 0, 2.6], YELLOW) }); k.sign({ at: [100.5, 14.4, 1], rot: -90, size: [15, 2.6], text: 'how many cats fit in?', font: 'hand', fg: INK, bg: '#ffe27a', border: INK });
  k.box(8, 5, 13, { mat: 'wood', tint: '#d9a566', at: [106, 18, 1] }); for (let i = 0; i < 5; i++) k.spectator([102.8, 23, -4 + i * 2.5], -90, { pose: i % 2 ? 'loaf' : 'sit' });
  for (const [z, r, c, b] of [[-5.4, 172, YELLOW, 'awnRed'], [5.4, 186, SKY, 'awnBlue']] as const) k.group({ at: [95, 0, z], rot: r }, () => car(k, c, b));
  k.sign({ at: [103.4, 11, -45.3], size: [14, 12], text: 'BOX & SONS\n\nIF IT FITS\nYOU SIT', fg: WHITE, bg: '#2f6aa8', border: WHITE }); taiyaki(k, [102, 21, -53], -60);
  for (const [z, kind] of [[-46, 'flags'], [-84, 'fish']] as const /* no more than these: they hang between the road and the face of the singer */) S.bunting(k, [73.6, 15, z], [94.8, 15.6, z - 3], { scale: 0.44, kind });
  for (const [z, c] of [[-46.6, RED], [-60.2, WHITE], [-78, RED], [-94, WHITE]] as const) S.paperLantern(k, [92.2, 7.4, z], { scale: 0.42, color: c, kind: 'cat', light: false });
  S.bicycle(k, [94, 0, -79], { rot: 5, scale: 0.4, color: PINK }); S.vendingMachine(k, [94.4, 0, -122.8], { rot: -90, scale: 0.36, color: SKY, text: 'HOT FISH' });
  beckoner(k, [101, 18, -87], -90);
}
