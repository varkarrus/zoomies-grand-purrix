// Reduce, Reuse, Reverse, what is new to run on: the sling and the marble lift, the turn off the shelf, the chain of bottles, the pad behind the dragon, the cup somebody has stepped on,
// and the bales of flattened card that stand wherever one could wander off.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import { roll, slit, TUBE } from './cardboard_city.ts';
import { footing, round } from './tube_ends.ts';
import { BLUE, CREAM, ease, GREEN, INK, mix, ORANGE, paint, penned, PINK, RAD, RED, sticker, strut, takes, tape, WHITE, X, YELLOW } from './cardboard_set.ts';
import { CHUTE, DIVE, DIVE_GATE, diving, LIFT, LIFT_WAY, PLANK, RAMP, SHOT, SLING, SPONGE, SQUASH, TURN, UP } from './cardboard_back_plan.ts';

// ------------------------------------------------------------------------------------------------------ up

/** Two pencils in cotton reels and the rubber band from the post: run up the ruler, into the band, and you are on the shelf. */
export function sling(k: TrackKit): void {
  const { z0, z1, top, half } = RAMP, l = z0 - z1, { z } = SLING;
  k.wedge(half * 2, top, l, { mat: 'ruler', surf: 'ramp', at: [0, 0, (z0 + z1) / 2], rot: 180 }); k.deco(() => { for (let i = 1; i < 12; i++) k.box(i % 4 ? 1.6 : 2.8, 0.05, 0.16, paint(INK, [half - (i % 4 ? 0.8 : 1.4), 0.05 + (top * i) / 12, z0 - (l * i) / 12], { rot: [Math.atan2(top, l) / RAD, 0, 0] })); });
  for (const s of [-1, 1]) k.group({ at: [s * 10.8, -0.1, z], rot: [-5, 0, -s * 5] }, () => {
    k.cyl(2.3, 3.2, paint(s > 0 ? BLUE : RED, [0, 0, 0], { sides: 14, surf: 'slick' })); for (const y of [0, 2.9]) k.cyl(2.7, 0.6, { mat: 'stick', at: [0, y, 0], sides: 16 });
    k.cyl(1.1, 13, { mat: 'paint', tint: s > 0 ? YELLOW : GREEN, sides: 6, at: [0, 3, 0], surf: 'slick' }); k.cone(1.1, 2.6, paint('#f3d3a2', [0, 16, 0], { sides: 6 })); k.cone(0.42, 1, paint(INK, [0, 17.6, 0], { sides: 6 }));
  });
  for (const s of [-1, 1]) k.box(0.7, 2.2, 8.4, { mat: 'match', at: [s * 10.3, -0.1, z + 5.4], rot: s * 34, surf: 'slick' }); // whoever runs past the ramp is shown round the reels
  // it hums: three drawings of a band that has just let somebody go
  const band = (d: number): void => { for (const s of [-1, 1]) for (const y of [6.4, 4.4]) k.add(G.tube([[s * 10.9, 6.6, z], [s * 5.4, (y + 6) / 2, z - d * 0.62], [s * 2.3, y, z - d]], 0.36, { sides: 6, step: 1 }), paint('#ff7a5a')); k.box(5, 3.2, 0.5, { mat: 'match', at: [0, 3.8, z - d] }); };
  takes(k, 'band', 4, (t) => [0, 1, 0, 2, 0, 1, 0, 3, 3, 3, 3, 3][((Math.floor(t * 12) % 12) + 12) % 12], (i) => { band([0, 1.7, -1.4, 0.4][i]); });
  k.zone('cannon', [0, 6.2, z - 0.6], [15.4, 9, 4.4], { path: SHOT, power: 1.45 }); k.zone('trigger', [0, 5, z + 5], [14, 12, 6], { name: 'sfx:catapult' });
  // the target: the edge of the shelf, seen all the way down the street
  k.deco(() => { for (const [r, c, d] of [[7, WHITE, 0], [5.2, RED, 0.12], [3.4, WHITE, 0.24], [1.6, RED, 0.36]] as [number, string, number][]) k.cyl(r, 0.4, paint(c, [0, UP + 15, -107.6 + d], { rot: [90, 0, 0], sides: 26 })); for (const s of [-1, 1]) k.box(0.9, 20, 0.9, { mat: 'stick', at: [s * 6.4, UP - 0.7, -108.2], rot: [0, 0, s * 9] }); });
  k.sign({ at: [0, UP + 24.4, -107.4], size: [15, 4], text: 'AIM HEER', font: 'hand', fg: INK, bg: '#ffe27a', border: INK });
  for (const s of [-1, 1]) k.sign({ at: [s * 12, 10.6, z + 1], rot: s * -12, size: [6.4, 4.4], text: s > 0 ? 'PING !' : '1 cat\n1 ping', font: 'hand', fg: s > 0 ? RED : INK, bg: CREAM, border: INK, double: true });
}

/** For those who miss: marbles going up, a very long straw, and a slow turn round it. */
export function lift(k: TrackKit): void {
  const { x, z, r, top, turns } = LIFT;
  k.zone('cannon', [2, 4, z + 6], [25, 9, 5], { path: LIFT_WAY, power: 2.9 });
  k.deco(() => {
    k.cyl(1.4, top + 1, { mat: 'stripes', at: [x, -0.2, z], sides: 12 }); k.lathe([[4, 0], [5.4, 0.2], [5.4, 0.8], [1.5, 2.2]], paint(YELLOW, [x, 0, z], { sides: 20 }));
    const P = Array.from({ length: turns * 14 + 1 }, (_, i): V3 => { const a = (i / 14) * Math.PI * 2; return [x + Math.sin(a) * r, 0.7 + ((top - 1.6) * i) / (turns * 14), z + Math.cos(a) * r]; });
    k.add(G.sweep(G.curve(P.map((p) => ({ p })), { step: 1.6 }), () => [200, 230, 270, 310, 340].map((a): [number, number] => [Math.cos(a * RAD) * 2.3, Math.sin(a * RAD) * 2.3 + 1.5])), { mat: 'gutter' });
    for (let i = 0; i < turns * 4; i++) { const p = P[Math.round((i * 14) / 4)]; strut(k, [x, p[1] - 0.6, z], [p[0], p[1] - 0.6, p[2]], 0.6, 0.4); }
  });
  const F = G.curve(LIFT_WAY.slice(0, -2).map((p) => ({ p })), { step: 2 }), n = F.length - 1;
  for (let i = 0; i < 6; i++) k.mover(`rising${i}`, { solid: false, motion: (t, p, q) => { const w = ((((t / 7 + i / 6) % 1) + 1) % 1) * n, j = Math.min(n - 1, Math.floor(w)); p.copy(F[j].pos).lerp(F[j + 1].pos, w - j); q.setFromAxisAngle(X, -w * 0.9); }, build: () => { k.ball(1.4, { mat: 'plastic', tint: ['#7fd0f0', '#a6e08a', '#ff9ab0'][i % 3], seg: 12 }); k.torus(1.02, 0.4, paint([BLUE, GREEN, ORANGE][i % 3], [0, 0, 0], { rot: [0, 0, 70], seg: 12, sides: 5 })); } });
  k.sign({ at: [0, 12.4, z + 6.2], size: [13, 4.6], text: 'MARBEL LIFT\nfor hoo missed', icon: 'arrowU', font: 'hand', fg: WHITE, bg: '#2d4a86', border: CREAM });
}

// ------------------------------------------------------------------------------------------------------ down again

/** Off the runway to the left, on lolly sticks, into the first bottle. */
export function turnOff(k: TrackKit): Road {
  const r = k.road([...TURN, { p: CHUTE[0].p, w: 8 }], { mat: 'road', side: 'flute', thick: 0.55, curb: 'tape', curbH: 0.06, curbW: 0.9 }); penned(k, r.frames, '#c2453c', 1.5);
  k.deco(() => { for (const s of [10, 18, 25]) { const f = r.at(s); for (const q of [-1, 1]) strut(k, [f.pos.x + f.right.x * q * 6, UP - 20, -147], [f.pos.x + f.right.x * q * 7.4, UP - 0.7, f.pos.z + f.right.z * q * 7.4], 1.2, 0.6); } });
  // who takes the corner too wide runs along a row of matches and not out over the edge
  const F = r.frames.filter((f) => f.s > 26), rim = G.curve([[-85, -148.2], [-90.6, -147.2], [-95, -144.4], ...F.filter((_, i) => i % 3 === 0 || i === F.length - 1).map((f) => [f.pos.x + f.right.x * (f.w + 1), f.pos.z + f.right.z * (f.w + 1)])].map(([x, z]) => ({ p: [x, UP, z] as V3 })), { step: 1.5 });
  k.add(G.sweep(rim, (f) => { const h = 0.05 + 3.35 * ease(f.s / 6); /* begins as a ramp: nobody runs into the end of it */ return [[-0.6, -0.4], [-0.5, h], [0.4, h], [0.5, -0.4]]; }, { caps: true }), { mat: '', only: 'collision', surf: 'slick' });
  k.deco(() => { for (let i = 1; i + 4 < rim.length; i += 4) { const P = (f: G.Frame, y: number): V3 => [f.pos.x, f.pos.y + y * Math.max(0.1, ease(f.s / 6)), f.pos.z], a = rim[i], b = rim[i + 4]; for (const y of [0.4, 2]) strut(k, P(a, y), P(b, y), 0.7, 0.7, { mat: 'paint', tint: '#f3dcab' }); strut(k, P(a, -0.6), P(a, 3.2), 0.8, 0.8, { mat: 'match' }); } });
  k.box(40, 2.4, 6.4, { mat: 'wood', at: [-76, UP - 3, -137.2] }); // and on the inside the shelf reaches as far as the sky
  return r;
}

/** Five plastic bottles without bottoms, one stuck into the next, and somebody has unrolled the loo paper through all of them. */
export function bottles(k: TrackKit): Road {
  const F = G.curve(CHUTE, { step: 1.5 }), L = F[F.length - 1].s, shut = (s: number): number => Math.min(ease((s + 2) / 9), ease((L - s - 12.5) / 8)), P = (f: G.Frame): [number, number][] => slit(TUBE.r, shut(f.s), f.w);
  const till = F.findIndex((f) => f.s > L - 60); k.add(G.sweep(F.slice(0, till + 1), P, { smooth: true }), { mat: 'pet', surf: 'sticky', id: 0.31, only: 'collision' }); k.add(G.sweep(F.slice(till), P, { smooth: true }), { mat: 'pet', surf: 'slick', id: 0.31, only: 'collision' }); footing(k, round(F, TUBE.r), { from: L - 60, to: L - 4, turn: 0.45 });
  const seen = F.filter((_, i) => i % 2 === 0 || i === F.length - 1);
  k.add(G.sweep(seen, (f) => P(f).map(([a, b]): [number, number] => [a * 1.02, b * 1.02 - 0.12]), { smooth: true }), { mat: 'petshell', solid: false, id: 0.31 });
  k.add(G.sweep(F, (f) => { const c = shut(f.s) / TUBE.r; return Array.from({ length: 13 }, (_, i): [number, number] => { const l = (i / 6 - 1) * 7.4; return c < 0.0005 ? [l, 0.03] : [Math.sin(l * c) / c, (1 - Math.cos(l * c)) / c + 0.03]; }); }, { smooth: true }), { mat: 'loo', solid: false, id: 0.52 });
  k.deco(() => {
    // ribs, and a screw cap where one bottle ends in the next
    for (let s = 9, i = 0; s < L - 12; s += 4.6, i++) { const f = F[Math.round(s / F[1].s)], big = i % 5 === 0, c = f.pos.clone().addScaledVector(f.up, TUBE.r), R = TUBE.r + (big ? 0.5 : 0.24), n = 26, loop = Array.from({ length: n }, (_, j): V3 => { const a = (j / n) * Math.PI * 2; return [c.x + (f.right.x * Math.sin(a) + f.up.x * Math.cos(a)) * R, c.y + (f.right.y * Math.sin(a) + f.up.y * Math.cos(a)) * R, c.z + (f.right.z * Math.sin(a) + f.up.z * Math.cos(a)) * R]; }); k.add(G.tube(loop, big ? 0.55 : 0.2, { sides: big ? 6 : 4, closed: true, step: 2 }), big ? paint([BLUE, RED, GREEN, ORANGE, PINK][(i / 5) % 5]) : { mat: 'plastic', tint: '#dff2ff' }); }
    // it hangs on wool from the sticks that carry the clouds
    for (const s of [14, 36.6, 59.6]) { const f = F[Math.round(s / F[1].s)], y = f.pos.y + TUBE.r * 2 * f.up.y; for (const q of [-1, 1]) { const x = f.pos.x + f.right.x * q * 4, z = f.pos.z + f.right.z * q * 4; k.cyl(0.13, 68 - y, paint(q > 0 ? RED : WHITE, [x, y - 1.2, z], { sides: 5 })); } }
  });
  // the roll it came from stands at the top, and the culprit has signed
  k.group({ at: [-107.4, UP - 0.6, -141.6] }, () => { k.cyl(4.2, 9.6, { mat: 'loo', sides: 22, solid: false }); k.cyl(1.8, 9.7, { mat: 'cardPlain', sides: 14, solid: false }); }); k.sign({ at: [-80.6, UP + 6, -136.6], rot: 208, size: [9.4, 5], text: 'HOO DID THIS\n(it was not me)', font: 'hand', fg: INK, bg: CREAM, border: INK }); strut(k, [-80.4, UP - 1, -136.2], [-80.4, UP + 3.6, -136.2]);
  return k.curve(CHUTE);
}

/** Straight on at the end of the runway: a stripy hoop, and then nothing but the hole in the sky. */
export function dive(k: TrackKit): void {
  const [x, y, z] = DIVE_GATE; k.wedge(9, 2, 9, { mat: 'match', surf: 'ramp', at: [-99.4, UP, z], rot: -90 });
  k.zone('cannon', [x, y, z], [5, 12, 14], { path: DIVE, power: diving }); k.zone('trigger', [x + 6, y, z], [6, 12, 14], { name: 'sfx:whoosh' });
  k.group({ at: [x, y, z], rot: 90 }, () => { k.torus(6.4, 0.55, { mat: 'stripes', rot: [90, 0, 0], seg: 30, sides: 7, solid: false }); for (let i = 0; i < 8; i++) k.ball(0.55, { mat: 'lamp', tint: i & 1 ? '#ffd45a' : '#ff7a6a', at: [Math.cos(i * 45 * RAD) * 6.4, Math.sin(i * 45 * RAD) * 6.4, -0.7], seg: 7, solid: false }); }); for (const s of [-1, 1]) strut(k, [x + 0.6, UP - 8, z + s * 6.6], [x + 0.3, y, z + s * 6.8], 0.8, 0.5);
  k.sign({ at: [x + 0.4, y + 8.8, z], rot: 90, size: [11, 3.2], text: 'OR DIVE !', font: 'hand', fg: WHITE, bg: '#2d4a86', border: CREAM });
  k.blocker(40, 1, 32, { at: [-122, 26, -151], surf: 'kill' }); // whoever misses is behind the sky, where nothing is
}

/** The green side of a washing-up sponge, so flat that nobody trips over it and nobody flies over it either. `at` = middle of its lower side. */
export function scourer(k: TrackKit, [x, y, z]: V3, w: number, l: number, power: number): void { k.box(w, 0.2, l, { mat: 'sponge', at: [x, y, z], surf: { type: 'bounce', power } }); k.deco(() => { for (const s of [-1, 1]) { k.box(0.5, 0.26, l + 0.5, { mat: 'paint', tint: GREEN, at: [x + s * (w / 2 + 0.25), y, z] }); k.box(w, 0.26, 0.5, { mat: 'paint', tint: GREEN, at: [x, y, z + s * (l / 2 + 0.25)] }); } }); }

/** A crash barrier of matches along a line on the ground. */
export function matches(k: TrackKit, M: V3[]): void {
  k.add(G.sweep(G.curve(M.map((p) => ({ p })), { step: 1 }), () => [[-0.6, -0.6], [-0.5, 3], [0.4, 3], [0.5, -0.6]], { caps: true }), { mat: '', only: 'collision', surf: 'slick' });
  k.deco(() => { for (let i = 1; i < M.length; i++) for (const y of [0.5, 1.9]) { const [ax, ay, az] = M[i - 1], [bx, by, bz] = M[i], l = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / l, dz = (bz - az) / l; strut(k, [ax, ay + y, az], [bx - dx * 0.6, by + y, bz - dz * 0.6], 0.8, 0.8, { mat: 'paint', tint: '#f3dcab' }); k.ball(0.8, { mat: 'match', at: [bx - dx * 0.8, by + 0.2 + y, bz - dz * 0.8], seg: 8 }); } });
}

/** Where the rocket used to stand: washing-up things. The road goes in under the tail; a sponge goes over it. */
export function pad(k: TrackKit): void {
  k.box(27, 2.4, 26, { mat: 'foil', at: [-134.5, -0.4, -35.4] }); const { x, z, w, l } = SPONGE;
  scourer(k, [x, 2, z], w, l, 42);
  k.sign({ at: [x + 5.4, 6.4, z + 2], rot: 188, size: [7.6, 4.4], text: 'over the top', icon: 'arrowU', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, [x + 5.4, 1.8, z + 2.3], [x + 5.4, 4.6, z + 2.3]);
  // a barrier of matches on the outside, as in front
  matches(k, [[-139, 3.2, -55.6], [-141.7, 2.5, -50.8], [-143.6, 2, -47], [-144.2, 2, -36], [-144, 2, -25]]);
  k.deco(() => { for (const [a, b, c, r] of [[-13, 0, 6, 2.4], [12.6, 0, 9, 2.7], [-12.6, 0, -11, 2.2], [12, 0, -11, 2.4]]) k.ball(r, { mat: 'cotton', at: [-134.5 + a, 2.6 + b, -36 + c], seg: 8 }); });
}

// ------------------------------------------------------------------------------------------------------ between the rolls

/** The red cup, after somebody has stepped on it: a gutter, then a flat tongue that points at the other roll. */
export function squashed(k: TrackKit): Road {
  const r = roll(k, SQUASH, (s) => 1 - ease(s / 13), (s) => s < 6, 'cup');
  k.deco(() => { for (const [x, y] of [[-112, 5], [-106, 6]]) for (const s of [-1, 1]) strut(k, [x + s, -0.4, 132 + s * 9], [x, y - 0.6, 132 + s * 6], 1.1, 0.5); });
  k.sign({ at: [-108, 5.98, 132], rot: [-81, -90, 0], size: [9, 5], text: 'HOP', font: 'hand', fg: INK }); sticker(k, [-116, 12.4, 141.2], [0, 190, -8], 3.2, 'ONLY\nTROD ON\nONCE', YELLOW, RED);
  return r;
}

// ------------------------------------------------------------------------------------------------------ bales

/** Everything that was a house yesterday: flattened, stacked and tied with string. They stand where the road must not be left. `a`, `b` = the line their middles stand on. */
export function bales(k: TrackKit, a: [number, number], b: [number, number], o: { h?: number; d?: number; y?: number; len?: number; even?: boolean } = {}): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (o.len ?? 11))), w = L / n, yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD, D = o.d ?? 6, H = o.h ?? 13, y = o.y ?? -0.4;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, h = H + (o.even ? 0 : 1) * ((i * 5 + Math.round(Math.abs(a[0]))) % 4) * 1.3, c: V3 = [mix(a[0], b[0], u), y, mix(a[1], b[1], u)], tint = [WHITE, '#ffd9c4', '#d8ecff', '#fff0c0', '#ffdcec'][(i * 3) % 5];
    k.group({ at: c, rot: yaw }, () => {
      k.box(D, h, w + 0.1, { mat: 'bale', tint, only: 'collision', surf: 'slick' });
      k.deco(() => { k.box(D - 0.1 - (i % 2) * 0.12, h, w - 0.25, { mat: 'bale', tint }); for (const z of [-w * 0.27, w * 0.27]) k.box(D + 0.24, h + 0.12, 0.3, paint(i & 1 ? RED : CREAM, [0, 0, z])); k.box(0.3 + D, 0.3, w - 0.1, paint(i & 1 ? RED : CREAM, [0, h * 0.5, 0])); });
    });
  }
}

/** Where they stand. */
export function fences(k: TrackKit): void {
  bales(k, [-15.6, -17], [-15.6, -104], { h: 13, d: 6 }); bales(k, [-16, -107.6], [15, -107.6], { h: 15, d: 5 }); // the end of Main Street, on both sides of the lift
  bales(k, [-31.6, -8], [-47, -4], { h: 14 }); // behind the cereal
  bales(k, [-146, 90], [-139, 44], { h: 15, d: 6 }); // between the shoe box and the town
  bales(k, [-163, -57], [-177, -57], { h: 7, y: 7, d: 3.4 }); // along the edge of the page: the ribbon is the way up
  for (const [a, b] of [[[-90.8, -99.8], [-95.6, -98.6]], [[-95.6, -98.6], [-106, -92.4]]] as [[number, number], [number, number]][]) bales(k, a, b, { h: 2.6, d: 1.6, len: 6, even: true }); // the turn onto the boats
  for (const [a, b] of [[[-113, -99.4], [-124, -93.4]], [[-124, -93.4], [-135.4, -91.6]], [[-135.4, -91.6], [-146, -93.2]]] as [[number, number], [number, number]][]) bales(k, a, b, { h: 7.2, d: 3, even: true }); // from the boats one goes on to the book, and not across to the road
  bales(k, [-94.8, -102.8], [-112.6, -101.4], { h: 2.6, d: 1.6, len: 6, even: true }); // along the plank
  bales(k, [-92.6, 123.4], [-92.6, 140.6], { h: 4.5, d: 3, even: true }); // what the mouth of the roll rests on
  bales(k, [-37, 121.4], [-27.4, 112.6], { h: 10, d: 3, len: 7 }); // at the end of the last roll: from high up on its side one could fly across the bend
  bales(k, [-147, -53], [-147, -27], { h: 12, d: 3.6 }); bales(k, [-153.4, -23], [-153.4, -3], { h: 11, d: 3 }); // between the pad and the book
  matches(k, [[-55.6, 0.1, -106.6], [-62.8, 0.25, -116], [-71.4, 0.4, -123.8], [-81.3, 0.5, -128.7], [-93.1, 0.6, -130.6], [-105, 0.75, -128], [-114.6, 0.9, -122.8], [-120.4, 1, -117], [-126.6, 1, -112.4], [-135, 1, -110.2], [-141.6, 0.8, -111.2], [-147.6, 0.5, -115], [-154, 0.3, -119.4]]); // round the paper cats, where the widest line of the lap ends, and on as far as the pens: nobody has to get wet. It starts before the bend does, its end turned away, or the fast ones run into the end
  // and beside the dragon's neck, where the paper spikes are
  k.blocker(0.8, 10, 34, { at: [-54.6, 12, 4] });
}

/** Off the dragon's back one comes down beside the pond, and its corner is bridged. */
export function plank(k: TrackKit): void {
  k.road(PLANK, { mat: 'stick', side: 'flute', thick: 0.35, curb: 'tape', curbH: 0.05, curbW: 0.5 }); k.deco(() => { for (const [x, z] of [[-90, -105.4], [-98, -109.6]]) k.cyl(1.5, 0.9, { mat: 'cardPlain', at: [x, -0.5, z], sides: 10 }); });
}

/** Tape crosses and arrows on the road itself: this is the way now. */
export function arrows(k: TrackKit): void {
  for (const [at, yaw] of [[[0, 0.1, -11], 180], [[-74, UP + 0.08, -150], -90]] as [V3, number][]) k.sign({ at, rot: [-90, 180 + yaw, 0], size: [5, 6.4], icon: 'arrowU', fg: RED });
  for (const z of [92, 60]) tape(k, [0, 0.06, z], 0.7, 7, 45); for (const z of [92, 60]) tape(k, [0, 0.075, z], 0.7, 7, -45);
}
