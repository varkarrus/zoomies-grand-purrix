// Nine-Volt Alley: the noodle bar. In through the window, along the counter, past the stove, out of the hatch.
// Everybody in here is a giant (20 units to the metre); the cats run between the bowls.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as S from '../props/street.ts';
import type { TrackKit } from '../kit.ts';
import { arc, block, E, neon, node, P, TOP } from './alley_city.ts';
import { board, CREAM, HOT, ICE, INK, SUN } from './alley_signs.ts';
import { catClock, guestMats, guests, kitchenWall } from './alley_guests.ts';

export const BENCH = 12, MOCHI: V3 = P(-110, 12, 16); // the cook's bench behind the counter, and the rice cake that throws you back up onto it
export const HATS = [-105, -125.6, -146.2], TRAY = -167, HAT = 34.2; // the customers sit so close that the brims touch: however fast you come off the power line, there is a hat
const BOWLS = [-91, -112.8, -158];
export const WOK: V3 = P(-191.4, TOP, -58); // lands you on the roofs next door
export const HOOD = { u0: -211, u1: -184, v0: -51, v1: -17, y: 29 }; // the hood over the stove: the high road leaves the bar on top of it
export const BAR = { u0: -212, u1: -76, v0: -66, v1: 28, h: 58 };
/** The stove: tick, all the burners on the right; tock, all those on the left. The middle is always free, for those who trust it. */
export const BURNERS: [number, number][] = [[-1, -39], [1, -39], [-1, -48.5], [1, -48.5], [-1, -58]], BEAT = 2.6;
const ramp = (x: number): number => Math.min(1, Math.max(0, x / 0.05));
export const flame = (t: number, side: number): number => { const c = (((t / BEAT + (side < 0 ? 0 : 0.5)) % 1) + 1) % 1; return ramp(c) * ramp(0.44 - c); };

export function noodleBar(k: TrackKit): void {
  const { u0, u1, v0, v1, h } = BAR;
  // shell: lit inside, dark houses outside
  block(k, u0, u1, 0, 0.6, v0, v1, { mat: 'lino', world: true });
  k.wall([-u1, v0], [-u1, v1], { mat: 'warmWall', h: h + 8, t: 2, openings: [{ at: -4 - v0, w: 34, y: TOP - 1, h: 35.5, frame: 'lacquer', frameW: 1.6 }, { at: 20.5 - v0, w: 12, y: BENCH, h: 20 }] }); // the window, so tall that a cat on a feather flies in over everybody's head (and no ledge above it to get stuck on); and a low one at the side
  k.deco(() => { for (const [y, h, z, w, d] of [[-0.25, 20.5, 14.35, 0.6, 2.43], [-0.25, 20.5, 26.7, 0.5, 2.43], [19.95, 0.5, 20.5, 13, 2.43], [-0.33, 0.35, 20.5, 13.2, 2.85]]) k.box(d, h, w, { mat: 'cyan', at: [-u1, BENCH + y, z], id: 0.4 }); }); // its frame stands out a little further than the big one's, which it overlaps
  k.wall([-u1, v1], [-u0, v1], { mat: 'warmWall', h, t: 2 }); k.wall([-u0, v1], [-u0, v0], { mat: 'warmWall', h, t: 2 });
  const south = (a: number, b: number, y0: number, y1: number) => block(k, a, b, y0, y1, v0 - 1, v0 + 1, { mat: 'warmWall', world: true, id: 0.5 }); // the hatch above, the delivery door below
  south(u0, -208, 0, h); south(-208, -184.5, 9, TOP - 0.3); south(-208, -184.5, TOP + 29.5, h);
  k.wall([184.5, v0], [-u1, v0], { mat: 'warmWall', h, t: 2, openings: [-164, -132, -100].map((u) => ({ at: 184.5 + u, w: 20, y: 22, h: 18, frame: 'lacquer', frameW: 1.2 })) }); // windows on the railway: the train goes by at eye level
  k.deco(() => { for (const [a, b, y0, y1, mat] of [[-208, -184.5, TOP, TOP + 29.5, 'pink'], [-208, -184.5, 0.6, 9, 'cyan']] as const) neon(k, [P(a, y0, v0 - 1.2), P(a, y1, v0 - 1.2), P(b, y1, v0 - 1.2), P(b, y0, v0 - 1.2)], mat, 0.25); });
  block(k, u0, u1, h, h + 2, v0, v1, { mat: 'boards', world: true }); block(k, u0, u1, h + 2, h + 8, v0, v1, { mat: 'houseB', top: 'tar', world: true });
  for (let u = -96; u > -206; u -= 27) block(k, u - 1.2, u + 1.2, h - 3, h, v0 + 1, v1 - 1, { mat: 'panel', world: true }); // beams
  // the counter: one long L on legs, so that whoever falls off finds a way out below
  const path = [{ p: P(u1 - 1, TOP, 0), w: 10 }, { p: P(-90, TOP, 0), w: 8.5 }, { p: P(-104, TOP, 0), w: 8 }, { p: P(-176, TOP, 0), w: 8 }, ...arc(-176, -22, 22, 360, 270, TOP, 7, 6).slice(1, -1).map((n) => ({ p: n.p, w: 7.2 })), { p: P(-198, TOP, -22), w: 7.2 }, { p: P(-198, TOP, -27), w: 8.6 }, { p: P(-198, TOP, -32), w: 10 }, { p: P(-198, TOP, -50), w: 10 }, { p: P(-198, TOP, v0 - 1.4), w: 10 }];
  k.road(path, { mat: 'counter', side: 'counterEdge', thick: 1.8 });
  k.sweep(path, (f) => [[0.1 - f.w, -1.6], [f.w - 0.1, -1.6]], { mat: '', only: 'collision', surf: { type: 'kill', oneWay: true } }); // it is hollow: whoever comes round the corner outside it at full speed hits its edge where it widens, and was inside, in the dark, for up to three seconds
  for (const [u, v, w, d] of [[-192, -6, 5, 5], [-206.5, -36, 2.4, 3], [-189.5, -36, 2.4, 3]]) block(k, u - w / 2, u + w / 2, 0.6, TOP - 1.7, v - d / 2, v + d / 2, { mat: 'panel' });
  // its front, down to the floor: nobody gets lost underneath, and whoever landed on the wrong side is led along it to the delivery door
  block(k, -176, u1 - 1, 0.6, TOP - 1.7, -4, -3, { mat: 'panel', world: true, surf: 'slick' }); /* nothing to climb to up there, so nobody clings to it */ block(k, u1 - 3, u1 - 1, 0.6, TOP - 1.7, -4, 6, { mat: 'panel', world: true });
  for (let i = 0; i < 6; i++) { const a = ((-6 - i * 12) * Math.PI) / 180; k.box(4.6, TOP - 2.3, 1, { mat: 'panel', surf: 'slick', at: P(-176 + Math.sin(a) * 18.4, 0.6, -22 + Math.cos(a) * 18.4), rot: 6 + i * 12 }); }
  neon(k, [P(u1 - 3, 2.2, -4.2), P(-176, 2.2, -4.2)], 'cyan', 0.16, false); for (const u of [-112, -141, -170]) board(k, u, 6.4, -4, 's', [8, 5], '', ICE, { icon: 'arrowL', bg: INK, glow: 1.1 });
  const edge = k.curve(path).frames; for (const q of [-1, 1]) neon(k, edge.filter((_, i) => i % 3 === 0).map((f) => [f.pos.x + f.right.x * f.w * q, f.pos.y - 0.5, f.pos.z + f.right.z * f.w * q]), 'pink', 0.22, false);
  // customers: dark shapes against the light. The first and the last have an elbow on the counter; the one in between reads his telephone
  for (const [i, u] of HATS.entries()) customer(k, u, i); waiter(k, TRAY); guests(k, HATS, -17); catClock(k); kitchenWall(k);
  for (const u of BOWLS) bowl(k, u, -5.8);
  k.lathe([[0, 0], [1.5, 0], [1.7, 1], [1.7, 4.6], [0.8, 6], [0.8, 7.4], [0, 7.6]], { mat: 'soy', at: P(-151, TOP, 6.2), sides: 14 }); k.lathe([[0, 0], [1.4, 0], [1.6, 4.6], [1.3, 4.6], [1.2, 0.6]], { mat: 'lacquer', at: P(-156, TOP, 6.2), sides: 14 });
  for (const [x, z] of [[0.4, 0.2], [-0.5, 0.4], [0.1, -0.6], [-0.3, -0.3]]) k.box(0.32, 7, 0.32, { mat: 'boards', at: [156 + x, TOP + 0.6, 6.2 + z], rot: [z * 18, 0, -x * 18], solid: false });
  // the cook's bench with a rice cake on it
  block(k, u0 + 1, u1 - 1, 0.6, BENCH, 5.8, 27, { mat: 'panel', top: 'counter', world: true }); // it runs along the whole counter: whoever falls off on this side lands on it, and scratches their way back up
  block(k, -176, -122, BENCH, TOP - 0.05, 8.1, 8.75, { mat: 'sisal' }); neon(k, [P(-176, TOP - 0.2, 8.85), P(-122, TOP - 0.2, 8.85)], 'cyan', 0.16); for (const u of [-176, -122]) neon(k, [P(u, BENCH, 8.85), P(u, TOP - 0.2, 8.85)], 'cyan', 0.16);
  k.box(14, 0.35, 13, { mat: 'leaf', at: MOCHI, rot: 12 }); k.lathe([[5.9, 0.3], [5.7, 0.6], [4.9, 1.05], [3.4, 1.5], [1.6, 1.75], [0, 1.8]], { mat: 'mochi', at: MOCHI, sides: 26 }); k.ball(1.1, { mat: 'coral', part: 0.5, squash: 0.4, at: [MOCHI[0], MOCHI[1] + 1.75, MOCHI[2]], solid: false });
  // the outside of the corner: the bench goes on below it, with sisal to climb back up
  block(k, u0 + 1, -190, 0.6, BENCH, -34, 5.8, { mat: 'panel', top: 'counter', world: true });
  for (let i = 0; i < 6; i++) { const a = ((-5 - i * 13) * Math.PI) / 180, r = 29.35; k.box(7, TOP - 0.05 - (i % 2) * 0.05 - BENCH, 0.5, { mat: 'sisal', at: P(-176 + Math.sin(a) * r, BENCH, -22 + Math.cos(a) * r), rot: 5 + i * 13 }); }
  stove(k); hood(k); interior(k);
}

/** What hangs, stands and steams in here. */
function interior(k: TrackKit): void {
  board(k, -75, 60, -4, 'e', [38, 7], 'NOODLE BAR', HOT, { bg: INK, border: SUN, glow: 2.2 }); board(k, -75, 9.6, -17.4, 'e', [14.5, 6.4], 'OPEN TILL\nNINE (LIVES)', CREAM, { font: 'hand', glow: 1.2 }); block(k, -75, -74.65, 0, TOP - 1.1, -9, 9, { mat: 'sisal' }); for (const v of [-9, 9]) neon(k, [P(-74.6, 0.3, v), P(-74.6, TOP - 1.2, v)], 'cyan', 0.18); /* down to the ground: whoever dropped out of the fish climbs back in */ S.neonSign(k, P(-75, 59, 22), { rot: E, scale: 0.72, kind: 'bowl', color: '#ffb03a', color2: '#7be8ff' });
  for (let i = 0; i < 4; i++) { const v0 = -13.2 + i * 6.75; k.cloth(P(-77.4, 54.5, v0 + 6.2), P(-77.4, 54.5, v0), P(-77.4, 48.9, v0), P(-77.4, 48.9, v0 + 6.2), { mat: 'noren', wave: 0.35, folds: 1.5, seg: 6, solid: false }); k.sign({ at: P(-76.9, 51.5, v0 + 3.1), rot: E, size: [3.6, 3.6], icon: i % 2 ? 'fish' : 'paw', fg: CREAM }); } // curtains in the window, but not where the power line comes in
  for (const [u, v, r] of [[-133, -28, 100], [-188, -28, 60]]) k.group({ at: P(u, 0.6, v), rot: r }, () => { for (const q of [-1, 1]) k.box(3.4, 5, 0.16, { mat: 'caution', id: 0.3, at: [0, 0, q * 0.9], rot: [q * -20, 0, 0], solid: false }); for (const q of [0, 180]) k.sign({ at: [0, 2.6, q ? -1.12 : 1.12], rot: [-20, q, 0], size: [3, 3.6], text: 'WET\nFLOOR', icon: 'paw', fg: '#3a1420' }); }); // just mopped: down here is no short cut
  // shelves and the price list on the right
  k.deco(() => { for (const y of [27, 38]) block(k, -207, -134, y, y + 0.8, 22.6, 27, { mat: 'boards' }); });
  k.prop('bottle', () => k.lathe([[0, 0], [1.5, 0], [1.7, 0.8], [1.7, 4.6], [0.7, 6.4], [0.7, 8], [0, 8.1]], { mat: 'soy', sides: 10 })); k.prop('bowls', () => { for (let i = 0; i < 4; i++) k.lathe([[0, 0], [1.4, 0], [2.7, 1.9], [3, 2.6], [2.4, 2.2]], { mat: 'lacquer', at: [0, i * 1.1, 0], sides: 14 }); }); k.prop('jar', () => { k.cyl(1.9, 4.6, { mat: 'broth', sides: 12 }); k.cyl(2, 0.7, { mat: 'boards', at: [0, 4.6, 0], sides: 12 }); });
  for (const y of [27.8, 38.8]) for (let u = -204, i = 0; u < -136; i++) { const what = k.rng.pick(['bottle', 'bottle', 'bowls', 'jar'] as const); k.place(what, { at: P(u, y, 24.8), rot: i * 50, scale: k.rng.range(0.85, 1.1), tint: what === 'bottle' ? k.rng.pick(['#ffffff', '#7be0a0', '#ffb070', '#c090ff']) : 1, solid: false }); u += what === 'bowls' ? 6.6 : 4.4; }
  for (const [u, text] of [[-92, 'RAMEN\n3 FISH'], [-107, 'UDON\n3 FISH'], [-122, 'JUST FISH\n2 FISH']] as const) { k.deco(() => k.box(13, 9.4, 0.4, { mat: 'boards', at: P(u, 32, 26.7) })); board(k, u, 36.7, 26.4, 's', [12, 8.4], text, CREAM, { font: 'hand', bg: '#3a1420', border: SUN, glow: 0 }); }
  board(k, -107, 46.4, 26.9, 's', [44, 4], 'SOUP OF THE DAY: FISH (AGAIN)', SUN, { glow: 1.5 }); board(k, -210.9, 30, 3, 'e', [18, 6], '', HOT, { icon: 'chevrons', left: true, bg: INK }); board(k, -210.9, 40.6, 2, 'e', [28, 9], 'KITCHEN\nSTAFF ONLY', SUN, { bg: '#3a1420', border: HOT, glow: 1.2 }); board(k, -210.9, 36, -36, 'e', [17, 7], 'NO CATS\nON THE BONNET', ICE, { font: 'hand', bg: '#3a1420', border: ICE, glow: 1.2 });
  for (const [u, v] of [[-96, 9], [-128, 11], [-160, 9]]) { S.paperLantern(k, P(u, 51, v), { scale: 1.7, kind: 'round', color: '#ff5a4d' }); k.deco(() => k.cyl(0.12, BAR.h - 51, { mat: 'panel', at: P(u, 51, v), sides: 5 })); }
  k.deco(() => { for (const u of BOWLS) k.cyl(1.5, 10, { r2: 2.6, mat: 'vapour', at: P(u, TOP + 2.8, -5.8), sides: 12, open: true }); });
  k.light(P(-126, 38, 14), '#ffb45c', { radius: 40, intensity: 1.1 }); k.light(P(-200, 32, 2), HOT, { radius: 26, intensity: 1 });
}

function bowl(k: TrackKit, u: number, v: number): void {
  k.lathe([[0, 0], [1.6, 0], [3.1, 2.2], [3.5, 3.1], [3.2, 3.1], [2.7, 2.4]], { mat: 'lacquer', at: P(u, TOP, v), sides: 20 }); k.cyl(2.9, 0.2, { mat: 'broth', at: P(u, TOP + 2.5, v), sides: 20 });
  k.light(P(u, TOP + 7, v * 0.4), '#ffb45c', { radius: 24, intensity: 1.2 });
}

function customer(k: TrackKit, u: number, i: number): void {
  k.group({ at: P(u, 0, -17), rot: 0 }, () => {
    k.cyl(5, 1.4, { mat: 'shade', at: [0, 9, 0], sides: 16 }); k.cyl(1, 9, { mat: 'shade', sides: 8 }); // stool
    k.lathe([[0, 10], [5.2, 10], [6.4, 13], [6.5, 19], [5.7, 23], [4.4, 26.5], [3.3, 30], [0, 30.5]], { mat: 'shade', only: 'collision', at: [0, 0, 0.4], scale: [1, 1, 0.72], sides: 18 }); k.ball(4, { mat: 'shade', only: 'collision', at: [0, 30.2, 1.5], scale: [0.95, 1.15, 1] }); // steep shoulders: nobody gets stuck up there
    k.lathe([[0, -1.1], [9.9, -1.1], [10.4, -0.7], [9.6, -0.4], [3.4, 0.5], [0, 0.8]], { mat: 'hat', at: [0, HAT, 1.5], sides: 28 }); k.torus(10.4, 0.3, { mat: 'cyan', at: [0, HAT - 0.7, 1.5], solid: false });
    const coat = { mat: 'guest', tint: ['#3c2168', '#17405e', '#5e1d3c'][i] as '#fff', sides: 10 }; if (i === 1) { k.tube([[-5.5, 22, 1], [-7, 17, 5], [-2.5, 17.5, 8]], 1.5, { ...coat, solid: false }); return; }
    k.tube([[-5.5, 23, 1], [-7.5, 21.3, 6.6], [-7, 21.4, 9.4]], 1.55, { ...coat, solid: false }); /* the sleeve hangs outside, where cats fall past; the arm on the counter is real */ k.tube([[-7, 21.4, 9.4], [-2, 21.3, 11], [0, 21.2, 11.2]], 1.25, { ...coat, surf: 'slick' }); k.ball(1.6, { mat: 'guest', tint: i ? '#b87464' : '#a5615a', surf: 'slick', at: [0.8, 21.3, 11.3] });
  });
}

/** The last step is firm: a waiter with a tray. Straw springs, lacquer does not. */
function waiter(k: TrackKit, u: number): void {
  k.group({ at: P(u, 0, -17), rot: 0 }, () => {
    k.lathe([[0, 0.6], [4.4, 0.6], [4.9, 12], [5.7, 18], [4.6, 21.6], [2, 23.4], [0, 23.6]], { mat: 'guest', tint: '#2c1a4c', surf: 'slick', scale: [1, 1, 0.72], sides: 18 }); k.ball(3.7, { mat: 'shade', only: 'collision', at: [-1.2, 26.2, 0.6], scale: [0.95, 1.12, 1] });
    k.tube([[4.6, 20, 0], [8.4, 24.6, 1.2], [3, 32, 1.5]], 1.35, { mat: 'guest', tint: '#2c1a4c', sides: 9, solid: false }); k.ball(2, { mat: 'chef', at: [1.6, 32, 1.5], squash: 0.6, solid: false });
    k.cyl(10, 0.9, { mat: 'tray', at: [0, HAT - 0.9, 1.5], sides: 28 }); k.torus(10, 0.3, { mat: 'cyan', at: [0, HAT - 0.4, 1.5], solid: false });
    k.sign({ at: [0.5, HAT + 0.05, 1.2], rot: [-90, 294, 0], size: [6, 7.4], icon: 'arrowU', fg: ICE, glow: 0.45 });
    k.lathe([[0, 0], [1.3, 0], [1.9, 0.9], [1.6, 2], [0.7, 2.5], [0.4, 3], [0, 3.1]], { mat: 'soy', at: [-3.4, HAT, 8.8], sides: 12, solid: false }); k.lathe([[0, 0], [0.7, 0], [1, 1.3], [0.8, 1.3], [0.6, 0.3]], { mat: 'white', at: [0.6, HAT, 9.4], sides: 10, solid: false });
  });
}

function stove(k: TrackKit): void {
  block(k, -211, -208, 0.6, TOP + 1.2, -62, -29, { mat: 'hood', world: true }); block(k, -188, -184, 10, TOP - 0.3, -62, -29, { mat: 'hood', world: true });
  for (const [i, [side, v]] of BURNERS.entries()) { // two rings side by side make half a row; one row is one mover
    const x = 198 - side * 6.4, xs = [-1.65, 1.65]; for (const d of xs) { k.cyl(1.9, 0.12, { mat: 'dark', at: [x + d, TOP, v], sides: 16, solid: false }); k.torus(1.5, 0.18, { mat: 'amber', at: [x + d, TOP + 0.15, v], solid: false }); }
    k.mover(`flame${i}`, { motion: (t, p, q) => { p.set(x, TOP - 5.2 + 5.3 * flame(t, side), v); q.identity(); }, solid: false, hazard: { kind: 'spin', radius: 3, offset: [0, 1.6, 0], when: (t) => flame(t, side) > 0.7 }, build: () => { for (const d of xs) { k.lathe([[0.2, 0], [1.4, 0.3], [1.9, 1.5], [1.7, 2.9], [1.1, 4.8], [0.4, 6.2], [0, 6.9]], { mat: 'fire', at: [d, 0, 0], sides: 12 }); k.lathe([[0.2, 0], [0.8, 0.3], [1, 1.4], [0.7, 3], [0, 4.6]], { mat: 'ember', at: [d, 0, 0], sides: 8 }); } } });
    if (i !== 2 && i !== 3) k.light([x, TOP + 4, v], '#ff8a3d', { radius: 22, intensity: 1, flicker: 'candle' });
  }
  // the wok, the noodles that will not stay in it, and the one who tosses them
  const [wx, wy, wz] = WOK; k.lathe([[0, 0], [2.6, 0.1], [4.5, 0.5], [5.4, 1], [5.1, 1.05], [0, 0.5]], { mat: 'iron', at: WOK, sides: 26 }); k.torus(5.3, 0.2, { mat: 'cyan', at: [wx, wy + 1.02, wz], solid: false }); k.ball(4.8, { mat: 'noodles', part: 0.5, squash: 0.17, at: [wx, wy + 0.5, wz], seg: 22 });
  k.mover('toss', { solid: false, motion: (t, p, q) => { const c = ((t * 0.9) % 1 + 1) % 1; p.set(wx, wy + 0.8 + 26 * c * (1 - c), wz); q.setFromAxisAngle(AX, c * Math.PI * 2); }, build: () => { for (let i = 0; i < 4; i++) k.torus(1.3 + i * 0.45, 0.2, { mat: 'noodles', rot: [i * 40, i * 70, 0], sides: 5 }); k.ball(0.8, { mat: 'coral', at: [1.6, 0.4, 0.6], scale: [1.5, 0.8, 0.8] }); k.ball(0.6, { mat: 'leaf', at: [-1.4, 0.2, -0.8] }); } });
  k.group({ at: P(-172, 0, -46), rot: 90 }, () => {
    k.box(13, 24, 8, { mat: 'shade', only: 'collision', at: [0, 0.6, 0], round: 3 }); k.ball(4.2, { mat: 'shade', only: 'collision', at: [0, 30, 0.8], scale: [0.95, 1.15, 1] }); k.cyl(1.9, 4, { mat: 'shade', only: 'collision', at: [0, 24, 0.2], sides: 10 }); k.cyl(4.2, 3, { mat: 'chef', at: [0, 33, 0.6], sides: 16 }); k.ball(5.4, { mat: 'chef', at: [0, 37.4, 0.6], squash: 0.55 }); // a proper chef's hat
    k.deco(() => { const white = { mat: 'guest', tint: '#e8ddea' as const, sides: 10 }; k.tube([[6, 22, 0.5], [8.5, 19.5, 6], [6.5, 21.2, 11]], 1.6, white); k.ball(1.6, { mat: 'guest', tint: '#b87464', at: [6.3, 21.3, 11.4], seg: 12 }); k.tube([[6, 21.4, 10.4], [5.6, 21.2, 16.6]], 0.45, { mat: 'boards', sides: 8 }); k.tube([[-6, 22, 0.5], [-8, 16, 3], [-4, 13, 5.5]], 1.6, white); k.ball(1.6, { mat: 'guest', tint: '#b87464', at: [-3.4, 12.8, 5.9], seg: 12 }); });
  });
}
/** A tin roof indoors: the tray comes down on it, the flames lick it from below, and it ends right in front of the hatch. */
function hood(k: TrackKit): void {
  const { u0, u1, v0, v1, y } = HOOD, w = u1 - u0;
  block(k, u0, u1, y - 0.8, y, v0, v1, { mat: 'hood', world: true, id: 0.7 });
  for (const [a, b, c, d] of [[u0, u1, v1 - 0.4, v1], [u0, u1, v0, v0 + 0.4], [u1 - 0.4, u1, v0, v1]]) block(k, a, b, y - 2.9, y - 0.1, c, d, { mat: 'hood', world: true, id: 0.7 }); // the skirt
  k.deco(() => { for (const v of [-25, -34, -43]) k.quad([-(u1 - 4), y - 0.86, v - 3], [-(u0 + 4), y - 0.86, v - 3], [-(u0 + 4), y - 0.86, v + 3], [-(u1 - 4), y - 0.86, v + 3], { mat: 'broth' }); k.cyl(0.35, BAR.h - 0.2 - y, { mat: 'hood', at: P(u1 + 1.2, y, v0 + 1.4), sides: 8 }); });
  k.tube([P(-207.6, y - 0.4, -21), P(-207.6, y + 9, -21), P(-207.6, y + 14, -17), P(-207.6, y + 16, -8), P(-207.6, y + 20, -3), P(-207.6, y + 30, -3)], 2.4, { mat: 'hood', sides: 14 }); // and the smoke goes up here
  for (const p of [[P(u1, y + 0.05, v1), P(u1, y + 0.05, v0)], [P(u1, y + 0.05, v0), P(u0, y + 0.05, v0)]]) neon(k, p, 'cyan', 0.2, false);
  board(k, (u0 + u1) / 2, y - 1.5, v1, 'n', [w - 1, 2.7], 'TICK. TOCK. MIND THE GAS', SUN, { bg: '#3a1420', border: HOT, glow: 1.4 });
  for (const [u, v, r] of [[-194, -27.5, 315]]) k.sign({ at: P(u, y + 0.06, v), rot: [-90, r, 0], size: [5, 6], icon: 'arrowU', fg: ICE, glow: 0.5 });
}
const AX = new Vector3(0.3, 0.9, 0.316).normalize();

export const barNodes = () => [node(-90, TOP, 0, 7, { tag: 'window' }), node(-106, TOP, 2.6, 4.8), node(-126, TOP, -2.4, 4.8), node(-146, TOP, 2, 4.8, { tag: 'counter' }), node(-164, TOP, 1.2, 5.2), ...arc(-176, -22, 22, 360, 270, TOP, 5.4, 4, { tag: 'corner0' }), node(-198, TOP, -31, 5.6, { tag: 'stove' }), node(-198.4, TOP, -45, 5.6), node(-200.4, TOP, -57, 5, { tag: 'pass' })];

export function barMats(k: TrackKit): void {
  guestMats(k);
  k.mat('lino', { tex: 'checker', color: '#8c4a5e', color2: '#5a2d58', color3: '#3a1f4a', scale: 40, surf: 'puddle' }); k.mat('warmWall', { tex: 'panelling', color: '#e08a4a', color2: '#9a4a3c', scale: 22, emissive: 0.12 });
  k.mat('counter', { tex: 'planks', color: '#ffb56b', color2: '#c06a3c', scale: 13, spec: 0.35, emissive: 0.1 }); k.mat('counterEdge', { color: '#d9502e', spec: 0.4 }); k.mat('panel', { tex: 'panelling', color: '#a83a3c', color2: '#6b2040', scale: 13 });
  k.mat('hat', { tex: 'thatch', color: '#ffcf7a', color2: '#a8653a', surf: { type: 'bounce', power: 17, foot: 'cloth' } }); k.mat('hood', { tex: 'metalplate', color: '#8d86b8', scale: 9, spec: 0.45, emissive: 0.06 }); k.mat('tray', { color: '#d8344f', spec: 0.5, emissive: 0.1 }); k.mat('soy', { color: '#5a1c2c', spec: 0.9 }); k.mat('leaf', { color: '#4d8f4a', spec: 0.3 }); k.mat('chef', { color: '#fff6ea', emissive: 0.12 });
  k.mat('mochi', { color: '#ffc4d4', spec: 0.35, emissive: 0.18, surf: { type: 'bounce', power: 35, foot: 'cloth' } }); k.mat('noodles', { tex: 'yarn', color: '#ffd77a', scale: 4, emissive: 0.3, surf: { type: 'bounce', power: 27, foot: 'cloth' } });
  k.mat('caution', { color: '#ffb52e', emissive: 0.2 }); k.mat('noren', { color: '#d8344f', double: true, sway: 0.25, emissive: 0.15 }); k.mat('shade', { color: '#24123c', shade: 'unlit', ink: 0.5, surf: 'slick' }); k.mat('vapour', { color: '#ffe2c4', shade: 'glow', emissive: 0.15, alpha: 0.5, ink: 0, scale: 1, glsl: 'float rim = abs(dot(normalize(cameraPosition - wpos), n)), f = fbm(vec2(uv.x*.55 + sin(uv.y*.7 - time*1.4)*.35, uv.y*.22 - time*.75)); alpha *= smoothstep(.2, .9, rim)*smoothstep(.5, .72, f)*smoothstep(10., 3., uv.y)*smoothstep(0., 1.5, uv.y);' }); k.mat('broth', { color: '#ffc85a', emissive: 0.4 });
  k.mat('fire', { color: '#ff8a2e', scale: 1, shade: 'glow', emissive: 0.5, alpha: 0.95, ink: 0, glsl: 'float f = noise(vec2(uv.x*1.1, uv.y*.65 - time*7.)) + .8 - uv.y*.17; alpha *= smoothstep(.3, .48, f); albedo = mix(vec3(.95, .16, .05), vec3(1., .55, .12), smoothstep(.42, 1.05, f)); emissive = albedo*.55; alpha *= smoothstep(4., 11., distance(cameraPosition, wpos));' }); k.mat('ember', { color: '#ffc04a', scale: 1, shade: 'glow', emissive: 0.45, alpha: 0.95, ink: 0, glsl: 'alpha *= smoothstep(5., 12., distance(cameraPosition, wpos));' });
}
