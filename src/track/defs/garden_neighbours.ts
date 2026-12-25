// BACKYARD BOLT, what one sees from the top of the fence and from nowhere else: next door the grass really is greener, somebody small would like to join in,
// a train tries to keep up, and the sausage has been found. A present for everybody who stays on the rail.
import { Euler } from 'three';
import { mod, smooth } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { plant } from './garden_green.ts';
import { BLUE, CREAM, RED, SUNNY, WHITE, flat, gloss, slab } from './garden_looks.ts';
import { ground, trail } from './garden_plan.ts';
import type { P2 } from './garden_plan.ts';
import { FACE, dot, gnome, notice } from './garden_things.ts';

const RAD = Math.PI / 180, E = new Euler();

export function neighbours(k: TrackKit): void { mice(k); greener(k); gallery(k); hopeful(k); meadow(k); railway(k); chess(k); heist(k); }

/** Next door they have the good lawn. They know. */
function greener(k: TrackKit): void {
  const x = -79, z = 274, w = 44, d = 34, y = ground(x, z); k.deco(() => {
    k.box(w, 0.4, d, { mat: 'greener', at: [x, y - 0.32, z] }); for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) for (const p of [[x - w / 2 + (i * w) / 7, z + (s * d) / 2], ...(i && i < 7 ? [[x + (s * w) / 2, z - d / 2 + (i * d) / 7]] : [])]) { k.cyl(0.22, 2.4, { ...flat(WHITE, [p[0], y, p[1]]), sides: 5 }); k.ball(0.36, { ...gloss(SUNNY, [p[0], y + 2.5, p[1]]), seg: 6 }); } k.box(w, 0.13, 0.13, flat('#ff9a7a', [x, y + 1.7, z + (s * d) / 2])); k.box(0.13, 0.13, d, flat('#ff9a7a', [x + (s * w) / 2, y + 1.7, z])); }
  });
  notice(k, { at: [x + 13, y, z - 9], rot: 236, w: 10.4, posts: 3, tilt: 2, lines: [['YES,', 1.3], ['IT IS GREENER', 1.7, '#2f8f4a']] }); N.deckChair(k, [x - 4, y + 0.1, z + 1], { rot: 215, scale: 1.05, solid: false }); gnome(k, { at: [x - 4.4, y + 2.2, z + 0.7], rot: [-34, 215, 0], scale: 0.95, hat: SUNNY, coat: '#ff7f92' });
  k.deco(() => { k.group({ at: [x - 4.4, y + 2.2, z + 0.7], rot: [-34, 215, 0], scale: 0.95 }, () => { for (const s of [-1, 1]) k.box(0.52, 0.34, 0.14, gloss('#2c2036', [s * 0.34, 3.08, 0.92])); }); k.cyl(0.5, 1.4, { ...gloss('#ffb040', [x + 1.6, y + 0.1, z - 1]), r2: 0.62, sides: 9 }); k.cyl(0.06, 2.4, flat(RED, [x + 1.7, y + 0.6, z - 1], { rot: [0, 0, -14], sides: 4 })); });
}

/** Whoever is small sits on something. Looks along +z, 2.4 high. */
function mice(k: TrackKit): void {
  k.prop('mouse', () => k.deco(() => { k.lathe([[0.85, 0], [0.98, 0.5], [0.72, 1.2], [0.3, 1.6]], { ...flat(WHITE), sides: 7 }); k.ball(0.62, { ...flat(WHITE, [0, 1.8, 0.12], { scale: [1, 0.95, 1.1] }), seg: 6, id: FACE }); k.cone(0.34, 0.6, { ...flat(WHITE, [0, 1.66, 0.6], { rot: [96, 0, 0] }), sides: 5 }); k.ball(0.13, flat('#ff8fa8', [0, 1.6, 1.2], { seg: 4 })); for (const s of [-1, 1]) { k.cyl(0.52, 0.12, { ...flat('#ffd0cc', [s * 0.66, 2.34, -0.05], { rot: [84, 0, s * 14] }), sides: 7 }); dot(k, [s * 0.27, 1.95, 0.75], 0.13, s * 16); } }), { shadow: false });
}

/** From here one can see everything, and the fence is in between. */
function gallery(k: TrackKit): void {
  const x = -1, z = 263, y = ground(x, z), rows = 4; k.group({ at: [x, y, z], rot: 180 }, () => {
    k.deco(() => { for (let r = 0; r < rows; r++) { k.box(17, 0.4, 2, { mat: 'wood', at: [0, 2.1 + r * 2.3, -r * 2.5] }); for (const s of [-7.6, 0, 7.6]) k.box(0.5, 2.1 + r * 2.3, 0.5, { mat: 'wood', at: [s, 0, -r * 2.5] }); } for (const s of [-7.6, 7.6]) k.box(0.4, 0.4, 13, { mat: 'wood', at: [s, 5, -3.6], rot: [42, 0, 0] }); });
    for (let r = 0; r < rows; r++) for (let i = 0; i < 7 - (r % 2); i++) if ((i * 3 + r * 5) % 11) k.place('mouse', { at: [(i - (6 - (r % 2)) / 2) * 2.4, 2.5 + r * 2.3, -r * 2.5], rot: ((i * 37 + r * 53) % 40) - 20, scale: 1 + ((i * 7 + r) % 3) * 0.1, tint: ['#b9a6a0', '#f6ead8', '#8f8496', '#d9b48f'][(i + r * 2) % 4], solid: false });
    notice(k, { at: [0, 11.6, -8.6], w: 15, tilt: 1.5, lines: [['ONLY LOOKING', 2.2]] });
  });
}

/** Black to move, and it is an evening to run away in. */
function chess(k: TrackKit): void {
  const x = 188, z = 84, y = ground(x, z), sq = (f: number, r: number): V3 => [(f - 3.5) * 3, 0.22, (r - 3.5) * 3]; k.group({ at: [x, y, z], rot: 12 }, () => {
    k.deco(() => k.box(25.4, 0.5, 25.4, { mat: 'chess', at: [0, -0.3, 0] })); for (const [f, r] of [[0, 1], [1, 1], [2, 2], [3, 1], [5, 1], [6, 2], [7, 1]]) k.place('mouse', { at: sq(f, r), rot: 0, scale: 1.05, tint: '#5f5470', solid: false });
    k.prop('queen', () => k.deco(() => { k.lathe([[1.15, 0], [1.2, 0.4], [0.9, 0.7], [0.95, 1.6], [0.55, 3], [0.62, 3.2]], { ...gloss(CREAM), sides: 10 }); k.ball(0.95, { ...gloss(CREAM, [0, 4, 0.1]), seg: 9 }); for (const s of [-1, 1]) { k.cone(0.42, 0.95, { ...gloss(CREAM, [s * 0.52, 4.55, 0], { rot: [0, 0, s * -16] }), sides: 4 }); k.ball(0.13, flat('#2c2036', [s * 0.36, 4.1, 0.95], { seg: 5 })); } k.ball(0.12, flat('#ff8fa8', [0, 3.85, 1.04], { seg: 4 })); }));
    for (const [f, r, a] of [[3, 5, 180], [6, 4, 200], [1, 6, 170], [4, 7, 180]]) k.place('queen', { at: sq(f, r), rot: a, solid: false }); notice(k, { at: [-15.4, 0, 9], rot: 300, w: 6.6, posts: 1.8, tilt: -2, lines: [['MATE IN', 1.3], ['9 LIVES', 1.4, RED]] });
  });
}

/** He is not allowed to come out and play. So he watches, a second and a half at a time. */
function hopeful(k: TrackKit): void {
  const x = 74, z = 263, y = ground(x, z), T = 1.7, TOP = 11.5; k.deco(() => {
    k.torus(6.2, 0.55, { ...gloss(BLUE, [x, y + 2.2, z]), seg: 22, sides: 6 }); k.cyl(5.9, 0.12, { mat: 'dark', at: [x, y + 2.1, z], sides: 20 }); for (let i = 0; i < 6; i++) k.cyl(0.24, 2.4, { ...flat('#8a8296', [x + 6.2 * Math.sin(i * 1.047), y - 0.1, z + 6.2 * Math.cos(i * 1.047)]), sides: 5 });
    k.cone(2.9, 2.4, { ...gloss(RED, [x - 1, y + 4.2, z + 12], { rot: [0, 45, 0] }), sides: 4 }); k.box(3.4, 4.3, 3.4, { mat: 'shedwall', at: [x - 1, y, z + 12] }); k.box(1.5, 2.6, 0.2, { mat: 'dark', at: [x - 1, y, z + 10.25] });
  });
  notice(k, { at: [x - 12, y, z - 2], rot: 236, w: 7, posts: 3.4, tilt: -3, lines: [['CAN I PLAY?', 1.9, '#3f6fae']] });
  const pos = (t: number): { h: number; v: number; yaw: number } => { const u = mod(t, T) / T; return { h: y + 2.2 + 4 * TOP * u * (1 - u), v: 1 - 2 * u, yaw: Math.PI + 0.75 + 0.5 * Math.sin(Math.floor(t / T) * 1.9) }; };
  k.mover('small dog', { solid: false, motion: (t, p, q) => { const o = pos(t); p.set(x, o.h, z); q.setFromEuler(E.set(-0.22 * o.v, o.yaw, 0, 'YXZ')); }, build: () => {
    k.ball(1.25, { ...flat(WHITE, [0, 1.9, -0.5], { scale: [0.95, 1, 1.4] }), seg: 10 }); k.ball(0.8, { ...flat('#c98a4a', [0.42, 2.35, -1.2], { scale: [0.95, 0.9, 1] }), seg: 8 }); k.ball(1.22, { ...flat(WHITE, [0, 3.5, 0.95]), seg: 11 }); k.ball(0.85, { ...flat('#c98a4a', [0.5, 3.85, 1.05]), seg: 8 }); k.ball(0.62, { ...flat(WHITE, [0, 3.1, 1.95], { scale: [1, 0.8, 1.1] }), seg: 8 }); k.ball(0.28, gloss('#3a2f4f', [0, 3.36, 2.58], { seg: 7 }));
    for (const s of [-1, 1]) { k.ball(0.26, gloss('#2c2036', [s * 0.5, 3.75, 1.98], { seg: 7 })); k.ball(0.09, flat(WHITE, [s * 0.46, 3.86, 2.2], { seg: 4 })); k.cyl(0.36, 1.1, { ...flat(WHITE, [s * 0.62, 0.9, 0.5], { rot: [-32, 0, 0] }), sides: 6 }); k.cyl(0.38, 1.1, { ...flat(WHITE, [s * 0.66, 0.6, -1.3], { rot: [24, 0, 0] }), sides: 6 }); } k.box(0.42, 0.7, 0.12, flat('#ff7f92', [0, 2.15, 2.18], { rot: [18, 0, 0] })); k.cone(0.24, 1.3, { ...flat('#c98a4a', [0, 2.3, -2.1], { rot: [-32, 0, 0] }), sides: 5 }); k.cyl(1.02, 0.3, { ...gloss(RED, [0, 2.45, 0.5], { rot: [38, 0, 0] }), sides: 10 });
  } });
  for (const s of [-1, 1]) k.mover(`small ear ${s}`, { solid: false, motion: (t, p, q) => { const o = pos(t), c = Math.cos(o.yaw), n = Math.sin(o.yaw), r = s * 0.95; p.set(x + r * c + 0.8 * n, o.h + 4.1 + 0.2 * o.v, z - r * n + 0.8 * c); q.setFromEuler(E.set(0, o.yaw, s * (-1.35 + 1.1 * o.v), 'YXZ')); }, build: () => k.ball(0.5, { ...flat(s > 0 ? '#c98a4a' : WHITE, [0, 0.95, 0], { scale: [0.85, 2, 0.35] }), seg: 8 }) }); // up they go when he comes down
}

/** The long grass, the ring in it, and what made the ring. It is called the Saucer Cup for a reason. */
function meadow(k: TrackKit): void {
  const x = 112, z = 284, y = ground(x, z); k.deco(() => { k.box(52, 2.2, 38, { mat: 'tall', at: [x, y - 0.2, z], uvAt: [0, 0] }); }); notice(k, { at: [x - 21, y, z - 22], rot: 232, w: 10, posts: 2.6, tilt: -2, lines: [['NOTHING', 1.6], ['HAPPENED HERE', 1.6]] });
  k.mover('saucer', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x + 5 * Math.sin(t * 0.31), y + 25 + 1.3 * Math.sin(t * 1.1), z + 4 * Math.sin(t * 0.43 + 1)); q.setFromEuler(E.set(0.12 * Math.sin(t * 0.7), t * 0.5, 0.1 * Math.cos(t * 0.6))); }, build: () => {
    k.lathe([[0, 0], [3, 0], [3.2, 0.5], [7.4, 2], [7.7, 2.5], [7, 2.45], [3, 1.3], [0, 1.2]], { ...gloss(WHITE), sides: 24 }); k.lathe([[7.45, 2.02], [7.78, 2.5], [7, 2.5]], { ...gloss(BLUE), sides: 24 }); k.lathe([[4.8, 1.98], [4.9, 2.06], [5.7, 2.3], [5.65, 2.2]], { ...flat('#8fc4e8'), sides: 24 });
    k.ball(3.3, { mat: 'dome', at: [0, 1.5, 0], part: 0.5, seg: 14 }); for (const s of [-1, 1]) k.cone(0.95, 1.7, { mat: 'dome', at: [s * 1.7, 4, 0], rot: [0, 0, s * -24], sides: 4 }); k.ball(1.05, { ...flat('#5a4a66', [0, 2.5, 0]), seg: 9 }); for (const s of [-1, 1]) { k.cone(0.4, 0.7, { ...flat('#5a4a66', [s * 0.55, 3.25, 0], { rot: [0, 0, s * -18] }), sides: 4 }); k.ball(0.2, { mat: 'ember', at: [s * 0.38, 2.7, 0.92], seg: 5 }); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; k.ball(0.42, { mat: i % 3 ? 'bulb' : 'ember', at: [Math.sin(a) * 5.4, 1.15, Math.cos(a) * 5.4], seg: 6 }); } k.cyl(8.5, 21, { mat: 'beam', at: [0, -21, 0], r2: 2.4, sides: 18, open: true });
  } });
}

// ------------------------------------------------------------------------------------------------------ the railway

const LINE: P2[] = [[180, 240], [178, 222], [177.6, 200], [177.4, 178], [177, 154], [178, 132], [184, 118], [194, 116], [200, 126], [201, 148], [201, 176], [202, 204], [201, 230], [195, 244], [186, 247]];
/** The terrace ends in a step; a train takes it more slowly, over a little viaduct. */
const railY = (z: number): number => 0.6 + 4 * smooth((z - 138) / 48);
function railway(k: TrackKit): void {
  const L = trail(LINE, true), P = Array.from({ length: 48 }, (_, i) => { const q = L.at((i / 48) * L.len); return { p: [q.x, railY(q.z), q.z] as V3, w: 1.9 }; }); k.deco(() => {
    k.road(P, { mat: 'track', thick: 0, closed: true, step: 3 }); for (let d = 0; d < L.len; d += 6.4) { const q = L.at(d), y = railY(q.z), g = ground(q.x, q.z), h = y - g; if (h < 0.75) { k.box(3.4, h, 1.6, { mat: 'wood', at: [q.x, g - 0.1, q.z], rot: q.yaw / RAD }); continue; } k.group({ at: [q.x, g, q.z], rot: q.yaw / RAD }, () => { for (const s of [-1, 1]) k.box(0.5, h + 0.2, 0.5, { mat: 'wood', at: [s * 1.5, -0.2, 0], rot: [0, 0, s * 7] }); k.box(4, 0.45, 0.6, { mat: 'wood', at: [0, h - 0.5, 0] }); }); }
    // the stop: a biscuit tin with a roof. Nobody has ever got off here
    k.box(5, 0.9, 13, { mat: 'wood', at: [173.2, 3.9, 214] }); k.box(3.4, 5, 6, { mat: 'barn', at: [172.4, 4.6, 215] }); k.prism(5.4, 2.2, 7.6, { mat: 'shingle', at: [172.4, 9.4, 215] });
  });
  notice(k, { at: [174.4, 9.2, 220.4], rot: 338, w: 7.4, bg: WHITE, lines: [['CATFLAP', 1.3, '#2f4f8f', 'serif'], ['PARKWAY', 1.1, '#2f4f8f', 'serif']] });
  const V = 21, ride = (back: number) => (t: number, p: { set: (x: number, y: number, z: number) => unknown }, q: { setFromEuler: (e: Euler) => unknown }): void => { const d = V * t - back, a = L.at(d), b = L.at(d + 2), y = railY(a.z); p.set(a.x, y + 0.04 * Math.sin(t * 23 + back), a.z); q.setFromEuler(E.set(-Math.atan2(railY(b.z) - y, 2), a.yaw, 0.012 * Math.sin(t * 17 + back), 'YXZ')); };
  const wheels = (z: number[]): void => { for (const w of z) for (const s of [-1, 1]) k.cyl(0.62, 0.3, { ...gloss('#4a4560', [s * 1.25, 0.66, w], { rot: [0, 0, s * -90] }), sides: 10 }); };
  k.mover('engine', { solid: false, motion: ride(0), build: () => {
    k.box(2.5, 0.5, 6, gloss('#3a2f4f', [0, 0.8, 0])); k.cyl(1.2, 3.9, { ...gloss('#3f9a6a', [0, 2.35, -0.6], { rot: [90, 0, 0] }), sides: 14 }); k.cyl(1.3, 0.35, { ...gloss('#2c5f4a', [0, 2.35, 3], { rot: [90, 0, 0] }), sides: 14 }); slab(k, 2.7, 3.2, 1.9, gloss('#3f9a6a', [0, 1.2, -1.8])); k.box(3.1, 0.35, 2.5, gloss(RED, [0, 4.4, -1.8])); k.box(1.9, 1.1, 0.1, { mat: 'indoors', at: [0, 2.9, -0.82] }); k.cyl(0.36, 1.3, { ...gloss('#3a2f4f', [0, 3.4, 2]), r2: 0.62, sides: 9 }); k.ball(0.55, { ...gloss(SUNNY, [0, 3.5, 0.4]), seg: 8 });
    for (const s of [-1, 1]) { k.cone(0.55, 0.9, { ...gloss('#2c5f4a', [s * 0.8, 3.2, 3], { rot: [0, 0, s * -16] }), sides: 4 }); k.ball(0.24, { mat: 'bulb', at: [s * 0.5, 2.6, 3.36], seg: 6 }); for (const e of [-1, 1]) k.box(1.1, 0.07, 0.07, flat(CREAM, [s * 0.95, 2.05 + e * 0.12, 3.4], { rot: [0, 0, e * s * 8] })); } k.ball(0.2, flat('#ff9ab0', [0, 2.2, 3.42], { seg: 6 })); wheels([-1.9, 0, 1.9]);
  } });
  const wagon = (i: number, tint: Hex, load: () => void): void => { k.mover(`wagon ${i}`, { solid: false, motion: ride(1.2 + i * 6.1), build: () => { slab(k, 2.7, 1.3, 4.6, gloss(tint, [0, 1, 0])); k.box(2.3, 0.1, 4.2, { mat: 'wood', at: [0, 2.24, 0] }); wheels([-1.4, 1.4]); load(); } }); };
  wagon(1, RED, () => { gnome(k, { at: [0, 1.7, 0.9], scale: 0.7, hat: SUNNY, coat: BLUE, arm: 'up' }); gnome(k, { at: [0, 1.7, -1.1], scale: 0.62, hat: BLUE, coat: '#c98a4a' }); }); wagon(2, SUNNY, () => { for (const [x, z, c] of [[-0.5, 1.1, RED], [0.5, 0.2, '#6fbf5a'], [-0.4, -0.9, BLUE], [0.3, 1.6, '#a98be0']] as [number, number, Hex][]) k.ball(0.85, { ...flat(c, [x, 2.6, z]), seg: 9 }); }); wagon(3, '#4f8fd0', () => { k.wedge(1.9, 1.7, 3.2, { ...gloss('#ffd257', [0, 2.25, 0]) }); for (const s of [-1, 1]) k.ball(0.3, { ...flat('#e8a94a', [s * 0.95, 2.7, -0.5 + s * 0.4], { scale: [0.3, 1, 1] }), seg: 6 }); });
  for (let i = 0; i < 4; i++) k.mover(`puff ${i}`, { solid: false, motion: (t, p, q) => { const u = mod(t + i * 0.62, 2.48), a = L.at(V * (t - u) + 2); p.set(a.x - 1.4 * u, railY(a.z) + 5.4 + 4.6 * u - 0.7 * u * u, a.z + 0.6 * Math.sin(u * 3 + i)); q.setFromEuler(E.set(u, u * 1.3, 0)); }, build: () => { for (const [x, y, z, r] of [[0, 0, 0, 0.9], [0.7, 0.4, 0.2, 0.65], [-0.6, 0.2, 0.4, 0.6]]) k.ball(r + i * 0.08, { mat: 'steam', at: [x, y, z], seg: 7 }); } });
}

/** See poster: missing, one sausage. They have been walking round in circles with it since Tuesday. */
function heist(k: TrackKit): void {
  const [x, z] = [181, 40], way = trail(Array.from({ length: 10 }, (_, i): P2 => [x + 8 * Math.sin(i * 0.628), z + 12 * Math.cos(i * 0.628)]), true); k.deco(() => { k.cyl(3.4, 1.6, { mat: 'logend', at: [x, ground(x, z) - 0.2, z], sides: 12 }); k.cyl(2.7, 0.3, { ...gloss(WHITE, [x, ground(x, z) + 1.4, z]), sides: 18 }); }); for (const [dx, dz] of [[-3, 4], [4, -3.4], [3.4, 5]]) plant(k, 'daisy', [x + dx, ground(x + dx, z + dz), z + dz], { scale: 0.9 });
  k.mover('sausage', { solid: false, motion: (t, p, q) => { const a = way.at(3.2 * t); p.set(a.x, ground(a.x, a.z) + 0.22 * Math.abs(Math.sin(t * 5)), a.z); q.setFromEuler(E.set(0, a.yaw, 0.05 * Math.sin(t * 5), 'YXZ')); }, build: () => {
    gnome(k, { at: [0, 0, 3.4], hat: RED, coat: '#4a4560', arm: 'up' }); gnome(k, { at: [0, 0, -3.4], hat: '#6fbf5a', coat: '#4a4560', arm: 'up' }); k.tube([[-1.5, 4.2, -5.4], [-1.5, 3.9, -3], [-1.5, 3.75, 0], [-1.5, 3.9, 3], [-1.5, 4.3, 5.2]], (u) => 0.95 * Math.min(1, 4.5 * Math.sqrt(Math.max(0.004, u * (1 - u)))), { ...gloss('#c8583a'), sides: 9, step: 1.4 }); for (const i of [-1, 0, 1]) k.box(0.3, 0.12, 1.5, flat('#7a3226', [-1.5, 4.62, i * 2.2], { rot: [0, 40, 0] }));
  } });
}
