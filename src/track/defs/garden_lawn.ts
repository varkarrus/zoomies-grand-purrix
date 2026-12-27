// BACKYARD BOLT, the lawn and its corners: what stands about where nobody races. Two apple trees throw their shadow over the quiet straight before the hedge,
// the gnomes camp in full view and deny it, and between shed and fence there is everything that might come in useful one day.
import { Euler } from 'three';
import { mod } from '../../core/math.ts';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import { eyes, plant } from './garden_green.ts';
import { BLUE, CREAM, PINK, RED, SUNNY, TERRA, flat, gloss, slab } from './garden_looks.ts';
import { ground } from './garden_plan.ts';
import { gnome, notice, pennant, toadstool } from './garden_things.ts';

const RAD = Math.PI / 180, E = new Euler();
const on = (x: number, z: number, up = 0): V3 => [x, ground(x, z) + up, z];

export function lawnLife(k: TrackKit): void { orchard(k); camp(k); croquet(k); flamingos(k); lifeguard(k); skeps(k); lumber(k); }

/** Dr. Newton in his hammock. He has been told, and it still happens every nine seconds. */
function orchard(k: TrackKit): void {
  const A: V3 = on(-109, 164), B: V3 = on(-80, 158), at = (u: number): V3 => [A[0] + 1.6 + (B[0] - A[0] - 3) * u, 8.2 - 11 * u * (1 - u), A[2] + (B[2] - A[2]) * u]; N.appleTree(k, A, { scale: 1.12, seed: 0, rot: 20 }); N.appleTree(k, B, { scale: 0.92, seed: 1, rot: 160, fruit: '#ffd23f' });
  const P = Array.from({ length: 13 }, (_, i) => at(i / 12)); k.deco(() => { k.sweep(P.map((p) => ({ p })), (f) => { const u = f.s / 33, w = 0.12 + 3 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 0.2) / 0.6)))) ** 0.6, y = 0.35 * w; return [[-w, y], [-w * 0.6, 0.1 * w], [0, 0], [w * 0.6, 0.1 * w], [w, y], [w, y - 0.12], [0, -0.14], [-w, y - 0.12], [-w, y]]; }, { mat: 'tent', smooth: true }); });
  const m = at(0.5); k.spectator([m[0], m[1] + 0.35, m[2]], 80, { coat: 9, pose: 'sleep' }); notice(k, { at: on(-98, 153.4), rot: 200, w: 8.4, posts: 2, tilt: 2, lines: [['DR. NEWTON', 1.6, '#2f4f8f', 'serif'], ['is thinking', 1.2]] });
  const top = m[1] + 11, hit = m[1] + 2.4, fall = Math.sqrt((top - hit) / 28), hop = (13 + Math.sqrt(169 + 112 * (hit - 0.7))) / 56; k.mover('apple', { solid: false, motion: (t, p, q) => { const u = mod(t, 9) - 6.4, x = m[0] + 0.4, z = m[2]; if (u < 0) p.set(x, top, z); else if (u < fall) p.set(x, top - 28 * u * u, z); else { const s = Math.min(u - fall, hop); p.set(x + 2 * s, hit + 13 * s - 28 * s * s, z - 9 * s); } q.setFromEuler(E.set(u > fall ? -9 * Math.min(u - fall, hop) : 0, 0, 0)); }, build: () => { k.ball(0.95, gloss(RED, [0, 0, 0], { seg: 9 })); k.cyl(0.08, 0.6, flat('#5b3b30', [0, 0.8, 0], { sides: 4 })); } });
  k.deco(() => { for (const [x, z, c] of [[-101, 157, RED], [-114, 156, RED], [-87, 151.6, SUNNY], [-75, 151, SUNNY], [-118.4, 160, RED]] as [number, number, Hex][]) k.ball(0.95, gloss(c, on(x, z, 0.8), { seg: 8 })); });
}

/** NOT A HEADQUARTERS. */
export function camp(k: TrackKit): void {
  const c: V3 = on(-44, 148); k.group({ at: c, rot: -100 }, () => {
    k.cyl(7, 6.4, { mat: 'tent', only: 'collision', at: [0, 0, 0], sides: 12 }); k.deco(() => {
      k.cyl(7.2, 6, { mat: 'tent', at: [0, 0, 0], r2: 6.6, sides: 16, open: true }); k.lathe([[7.9, 5.4], [7.7, 6.1], [4.4, 9.6], [1.8, 13], [0.3, 16.4]], { mat: 'tent', sides: 16 }); k.extrude([[-2.6, 0], [2.6, 0], [1.4, 4], [0, 5.4], [-1.4, 4]], 0.4, { mat: 'dark', at: [0, 0, 7] }); eyes(k, [0, 2.4, 7.3], 0, 0.95); eyes(k, [-0.9, 1.1, 7.26], 0, 0.6);
      for (const s of [-1, 1]) { k.cloth([s * 2.4, 5.4, 7.2], [s * 0.3, 5.4, 7.3], [s * 2.6, 0.2, 8.4], [s * 4.4, 0.2, 7.6], { mat: 'tent', folds: 2, wave: 0.3, seg: 5 }); } for (let i = 0; i < 8; i++) { const a = (i * 45 + 22) * RAD; k.tube([[Math.sin(a) * 7.6, 5.8, Math.cos(a) * 7.6], [Math.sin(a) * 11, 0, Math.cos(a) * 11]], 0.07, { mat: 'chalk', straight: true, sides: 3, step: 99 }); }
    });
    pennant(k, { at: [0, 15.6, 0], h: 5, tint: BLUE }); notice(k, { at: [7.6, 0, 8.6], rot: 10, w: 9.4, posts: 2.2, tilt: -3, lines: [['NOT A', 1.6], ['HEADQUARTERS', 1.8]] });
    // the plan is on the table, held down with a pebble
    k.deco(() => { k.box(5, 0.3, 3.2, { mat: 'wood', at: [-3.6, 1.8, 12.6], rot: [0, 14, 0] }); for (const s of [-1, 1]) k.box(0.3, 1.9, 2.6, { mat: 'wood', at: [-3.6 + s * 1.9, 0, 12.6 - s * 0.45], rot: 14 }); k.box(4.2, 0.06, 2.6, flat('#bfe0f0', [-3.6, 2.12, 12.6], { rot: [0, 10, 0] })); k.sign({ at: [-3.6, 2.24, 12.6], rot: [-90, 10, 0], size: [2.4, 2.4], icon: 'arrow', fg: RED }); });
    gnome(k, { at: [-7.6, 0, 12.4], rot: 95, scale: 0.8, hat: RED, arm: 'side' }); gnome(k, { at: [0.3, 0, 13.6], rot: -110, scale: 0.86, hat: SUNNY, coat: '#6f5fa8' }); gnome(k, { at: [-3.2, 0, 15.8], rot: 180, scale: 0.8, hat: '#6fbf5a', coat: '#c98a4a', arm: 'up' }); gnome(k, { at: [4.6, 0, 9.4], rot: 20, scale: 0.84, hat: BLUE, coat: RED }); // that one is on guard
  });
  for (let i = 0; i < 9; i++) { const a = i * 40 * RAD, x = -27 + 5.4 * Math.sin(a), z = 164 + 5.4 * Math.cos(a); toadstool(k, { at: on(x, z), rot: i * 77, scale: 0.55 + 0.12 * (i % 3), cap: i % 4 === 1 ? '#ff9f3a' : RED }); }
}

/** Somebody was winning. */
function croquet(k: TrackKit): void {
  k.deco(() => { [[-96, 132], [-86, 124], [-73, 126.6], [-64, 134], [-73, 142]].forEach(([x, z], i) => { const c = [RED, SUNNY, BLUE, CREAM, '#6fbf5a'][i], y = ground(x, z); k.group({ at: [x, y, z], rot: i * 38 }, () => { k.tube([[-1.7, 0, 0], [-1.7, 3.6, 0], [-0.9, 4.6, 0], [0.9, 4.6, 0], [1.7, 3.6, 0], [1.7, 0, 0]], 0.17, { ...gloss(c), sides: 5, step: 2.4 }); }); k.ball(1, gloss(c, [x + 2.6 * Math.sin(i * 2), y + 0.95, z + 3 * Math.cos(i * 2)], { seg: 9 })); });
    const [x, , z] = on(-84, 134.6), y = ground(x, z); k.group({ at: [x, y, z], rot: [0, 30, 0] }, () => { k.cyl(0.34, 7, { mat: 'wood', sides: 6 }); for (const [i, c] of [RED, SUNNY, BLUE].entries()) k.cyl(0.37, 0.9, flat(c, [0, 3.4 + i * 1.1, 0], { sides: 6 })); }); k.group({ at: [-92, ground(-92, 127) + 0.5, 127], rot: [0, 70, 0] }, () => { k.cyl(0.22, 6.6, { mat: 'wood', at: [0, 0, 0], rot: [90, 0, 0], sides: 6 }); k.cyl(0.72, 2.6, gloss(RED, [-1.3, 0, 0.1], { rot: [0, 0, -90], sides: 9 })); }); });
}

/** Plastic, all of them. Probably. */
export function flamingos(k: TrackKit): void {
  k.prop('flamingo', () => { k.ball(1.5, gloss(PINK, [0, 5.2, 0], { scale: [0.82, 0.8, 1.25], seg: 10 })); k.cone(0.7, 1.8, gloss(PINK, [0, 5.4, -1.4], { rot: [-68, 0, 0], sides: 6 })); k.tube([[0, 5.4, 1.4], [0, 6.6, 2.7], [0, 8, 2.1], [0, 9.2, 1.7], [0, 9.6, 2.6]], (u) => 0.42 - 0.14 * u, { ...gloss(PINK), sides: 6, step: 1.2 }); k.ball(0.55, gloss(PINK, [0, 9.5, 2.7], { seg: 7 })); k.cone(0.3, 1, gloss('#fff3d9', [0, 9.4, 3.1], { rot: [112, 0, 0], sides: 5 })); k.cone(0.2, 0.5, flat('#3a2f4f', [0, 9, 3.75], { rot: [160, 0, 0], sides: 5 })); for (const s of [-1, 1]) k.ball(0.11, flat('#3a2f4f', [s * 0.46, 9.65, 2.95], { seg: 4 })); k.cyl(0.13, 4.6, flat('#ffb0a0', [0.3, 0, 0], { sides: 5 })); k.tube([[-0.3, 4.4, 0], [-0.4, 2.9, 0.9], [0.2, 2.7, -0.4]], 0.12, { ...flat('#ffb0a0'), straight: true, sides: 4 }); });
  for (const [x, z, r, s] of [[-36, -8, 30, 1], [-45, -13, 70, 0.9], [-30, -18, -20, 1.1], [-52, -5, 200, 0.95]]) k.place('flamingo', { at: on(x, z), rot: r, scale: s, solid: false }); notice(k, { at: on(-38, -2.4), rot: 34, w: 7.4, posts: 1.8, tilt: 3, lines: [['PLASTIC', 1.5], ['(we think)', 1.1]] });
}

/** Across the pool from the road, so that everybody can see how safe it is. */
export function lifeguard(k: TrackKit): void {
  k.group({ at: on(-106, -17), rot: 12 }, () => { k.deco(() => {
    for (const s of [-1, 1]) { k.tube([[s * 3, 0, 2.6], [s * 1.9, 10.6, 0.8]], 0.3, { ...flat(CREAM), straight: true, sides: 5, step: 99 }); k.tube([[s * 3, 0, -3], [s * 1.9, 16.4, -1]], 0.3, { ...flat(CREAM), straight: true, sides: 5, step: 99 }); k.box(0.3, 0.3, 3.4, flat(CREAM, [s * 2.05, 12.4, 0.3])); } for (let i = 1; i < 6; i++) k.box(5.6 - i * 0.36, 0.34, 0.5, flat(RED, [0, i * 1.7, 2.75 - i * 0.3])); k.box(4.6, 0.4, 3.2, flat(RED, [0, 10.4, -0.2])); for (let i = 0; i < 3; i++) k.box(4, 1, 0.3, flat(RED, [0, 11.8 + i * 1.5, -0.85], { rot: [-7, 0, 0] }));
    k.cyl(0.16, 7, flat(CREAM, [-2.6, 11, -1.4], { sides: 5 })); k.lathe([[5, 17.2], [2.8, 18.6], [0, 19.4]], { mat: 'tent', at: [-2.6, 0, -1.4], sides: 10 }); k.torus(1.3, 0.42, gloss(RED, [3, 8, 1.9], { rot: [90, 0, 0], seg: 12 })); });
    notice(k, { at: [0, 5.6, 3.1], w: 7.6, lines: [['LIFEGUARD', 1.5, RED, 'display'], ['max. 1 duck', 1.1]] }); });
  const [x, y, z] = on(-106, -17); k.spectator([x, y + 10.8, z], 20, { coat: 4, pose: 'sleep' });
}

/** Three guests' rooms, no vacancies. */
export function skeps(k: TrackKit): void {
  const [x, y, z] = on(-186.5, 136); k.group({ at: [x, y, z], rot: 90 }, () => { k.deco(() => { k.box(17, 0.6, 4.4, { mat: 'wood', at: [0, 2.4, 0] }); for (const s of [-7, 7]) k.box(0.8, 2.6, 3.6, { mat: 'wood', at: [s, -0.2, 0] });
    for (const s of [-1, 0, 1]) { k.lathe([[2.1, 0], [2.4, 0.7], [2.25, 1.4], [2.4, 1.9], [2.05, 2.6], [2.05, 3.1], [1.5, 3.8], [1.3, 4.2], [0.4, 4.7], [0, 4.8]], { mat: 'sack', at: [s * 5.4, 3, 0], sides: 12 }); k.cyl(0.55, 0.3, { mat: 'dark', at: [s * 5.4, 3.5, 2.15], rot: [90, 0, 0], sides: 9 }); } });
    notice(k, { at: [0, 0, 4], w: 10.6, posts: 0.7, tilt: -2, lines: [['BEE & BREAKFAST', 1.7]] }); });
  for (let i = 0; i < 3; i++) k.mover(`guest ${i}`, { solid: false, motion: (t, p, q) => { const a = t * (1.1 + 0.27 * i) + i * 2, r = 4.4 + 1.6 * Math.sin(t * 0.7 + i); p.set(x + 3 + r * 0.8 * Math.sin(a), y + 7 + 1.4 * Math.sin(t * 2.3 + i * 3), z + r * 1.6 * Math.cos(a)); q.setFromEuler(E.set(0, a + 90 * RAD, 0)); }, build: () => { k.ball(0.62, gloss(SUNNY, [0, 0, 0], { scale: [1, 0.95, 1.3], seg: 8 })); for (const e of [-0.25, 0.3]) k.cyl(0.62, 0.22, { ...gloss('#3a2f4f', [0, 0, e - 0.1], { rot: [90, 0, 0] }), sides: 8, open: true }); for (const s of [-1, 1]) k.box(0.9, 0.06, 0.55, { mat: 'glass', at: [s * 0.6, 0.55, 0], rot: [0, 0, s * 24] }); } });
}

/** Between shed and fence: it will all come in useful one day. */
export function lumber(k: TrackKit): void {
  const g = (x: number, z: number): V3 => on(x, z); k.deco(() => {
    // a bath with a view
    k.group({ at: g(156.4, 128), rot: 16 }, () => { k.lathe([[1.9, 1], [2.7, 1.6], [3, 3.6], [3.3, 3.8], [3.2, 4.1], [2.7, 3.8]], { ...gloss('#f4fbfb'), sides: 16, scale: [0.82, 1, 1.5] }); k.cyl(2.7, 0.2, { mat: 'soil', at: [0, 3.4, 0], sides: 14, scale: [0.82, 1, 1.5] }); for (const s of [-1, 1]) for (const e of [-1, 1]) k.ball(0.5, gloss(SUNNY, [s * 1.3, 0.6, e * 2.6], { seg: 6 })); k.tube([[0, 3.8, -4.4], [0, 5.6, -4.4], [0, 5.8, -3.4], [0, 5.2, -3.1]], 0.24, { ...gloss(SUNNY), sides: 6, step: 1 }); });
    // pots in pots in pots
    for (const [x, z, n, a] of [[151.6, 116, 5, 6], [154, 113.4, 3, -4]]) for (let i = 0; i < n; i++) { const p = g(x, z); k.lathe([[1.25, 0], [1.6, 1.7], [1.95, 1.7], [1.95, 2.3]], { ...flat(i % 2 ? TERRA : '#c8754a', [p[0] + Math.sin(i) * 0.12, p[1] + i * 0.95, p[2]], { rot: [i * 0.6, 0, a * 0.2 * i] }), sides: 11 }); }
    // two wheelie bins. One is let
    for (const [z, c, open] of [[104.6, '#4f8a5a', 1], [100, '#5f7fb0', 0]] as [number, Hex, number][]) k.group({ at: g(151.8, z), rot: 96 }, () => { slab(k, 3.4, 5.4, 3.4, gloss(c, [0, 0.5, 0]), 0.35); k.box(3.8, 0.5, 3.9, gloss(c, [0, 5.95, open ? -0.3 : 0.1], { rot: [open ? -16 : 0, 0, 0] })); if (open) k.box(3, 0.75, 0.2, { mat: 'dark', at: [0, 5.4, 1.7] }); for (const s of [-1, 1]) k.cyl(0.62, 0.4, flat('#3a2f4f', [s * 1.6 - 0.2, 0.62, -1.5], { rot: [0, 0, -90], sides: 9 })); });
    // garden furniture for people of leisure: a pallet, a crate, somebody's bicycle wheel
    for (let i = 0; i < 4; i++) k.box(5.4, 0.36, 1.1, { mat: 'wood', at: [...g(153, 87.4 + i * 1.5)].map((v, j) => v + [0, 0.8, 0][j]) as V3 }); for (const s of [-2, 2]) k.box(0.5, 0.8, 5.8, { mat: 'wood', at: g(153 + s, 89.7) }); k.group({ at: g(151, 93.6), rot: [0, 90, 14] }, () => { k.torus(2.1, 0.22, { ...flat('#4a4560', [0, 2.3, 0], { rot: [90, 0, 0] }), seg: 18, sides: 5 }); for (let i = 0; i < 4; i++) k.box(4.1, 0.07, 0.07, flat('#c9ced8', [0, 2.3, 0], { rot: [0, 0, i * 45] })); });
  });
  k.group({ at: g(151.8, 104.6), rot: 96 }, () => eyes(k, [0, 5.8, 1.85], 0, 0.44)); for (const [x, z, what, s] of [[156, 126.4, 'hollyhock', 0.5], [156.8, 129.8, 'daisy', 0.8], [155.6, 128, 'poppy', 0.8]] as [number, number, 'hollyhock' | 'daisy' | 'poppy', number][]) { const p = g(x, z); plant(k, what, [p[0], p[1] + 3.4, p[2]], { scale: s, hue: 1 }); }
  notice(k, { at: g(158.4, 119.4), rot: -60, w: 8, posts: 1.8, tilt: 3, lines: [['WILL BE USEFUL', 1.3], ['ONE DAY', 1.3]] }); for (const [x, z] of [[158, 142], [154, 147], [160, 98], [157, 82]]) plant(k, 'grass', g(x, z), { scale: 1 });
}
