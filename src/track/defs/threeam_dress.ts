// 3:00 AM, what has been hung up, stood about, spilt and left on. Nothing in here touches a road, and nobody can bump into it, except the cooker.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { rubberDuck } from '../props/nature.ts';
import { note, noticeboard, range } from './kitchen.ts';
import { catFace, cut } from './kitchen_things.ts';
import { matte, shiny } from './kitchen_room.ts';
import { spot } from './threeam_hall.ts';
import { N } from './threeam_look.ts';
import { FRIDGE, HALL, ease, facing, mix, sinkAt, sinkPts } from './threeam_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0), FRONT = new Vector3(0, 0, 1);

// ------------------------------------------------------------------------------------------------- the old straight, home

/** A strip of something between two posts, hanging through by `sag`. */
function ribbon(k: TrackKit, a: V3, b: V3, w: number, sag: number, mat: string): void {
  const s = G.shape(), n = 6; for (let i = 0; i <= n; i++) { const u = i / n, y = mix(a[1], b[1], u) - sag * 4 * u * (1 - u); for (const q of [0, 1]) G.vert(s, mix(a[0], b[0], u), y - q * w, mix(a[2], b[2], u), 0, 0, -1, u * Math.hypot(b[0] - a[0], b[2] - a[2]), q * w); if (i) { const j = i * 2; s.i.push(j - 2, j, j + 1, j - 2, j + 1, j - 1); } } k.add(s, { mat });
}

function home(k: TrackKit): void {
  // something is in the oven. It has been in there since yesterday
  k.group({ at: [-110, 0, -95.8] }, () => range(k)); k.group({ at: [-66, 20, -99.4] }, () => noticeboard(k));
  k.deco(() => { H.umbrellaStand(k, [-145.4, 0, -95.6], { scale: 1.6 }); H.wallClock(k, [-145.6, 30, -99.6], { time: [3, 0], scale: 1.9, tail: true }); H.catBed(k, [-73.6, 0, -94.6], { scale: 1.5 }); });
  // the edge of the world has been cordoned off
  k.mat('tape', { color: N.gold, double: true, emissive: 0.3, scale: 1, glsl: 'albedo = mix(vec3(1.,.09,.36), vec3(.012,.003,.03), smoothstep(-.02, .02, abs(fract((uv.x + uv.y)*.42) - .5) - .25)); emissive = albedo*.55;' });
  k.prop('cordon', () => k.deco(() => { k.cyl(1.25, 0.4, shiny('#3a2470', undefined, { sides: 14 })); k.cyl(0.26, 5.4, { mat: 'p-home-metal', tint: '#ffb84a', at: [0, 0.3, 0], sides: 8 }); k.ball(0.62, { mat: 'p-home-metal', tint: '#ffb84a', at: [0, 6, 0], seg: 10 }); for (const q of [-1, 1]) k.cone(0.26, 0.6, { mat: 'p-home-metal', tint: '#ffb84a', at: [q * 0.34, 6.35, 0], rot: [0, 0, -q * 16], sides: 6 }); }));
  const P = Array.from({ length: 8 }, (_, i): V3 => [-146 + i * 12, 0, -58.4 + ((i * 5) % 3) * 0.5]); k.deco(() => { for (const [i, p] of P.entries()) { k.place('cordon', { at: p, rot: [0, 0, ((i * 7) % 5) - 2], solid: false }); if (i && i !== 5) ribbon(k, [P[i - 1][0], 5.5, P[i - 1][2]], [p[0], 5.5, p[2]], 0.95, 0.8 + (i % 3) * 0.4, 'tape'); } });
  for (const [i, text] of [[1, 'FLOOR CLOSES\nAT 3:00'], [4, 'NO FLOOR.\nSORRY.'], [6, 'MIND THE\nEVERYTHING']] as const) { const [x, , z] = P[i]; k.deco(() => k.box(8.2, 4.4, 0.3, { mat: 'p-home-gloss', tint: '#ffd64a', at: [x, 6.4, z], rot: [0, 218, 0], round: 0.12 })); k.sign({ at: [x - Math.sin(38 * RAD) * 0.2, 8.6, z - Math.cos(38 * RAD) * 0.2], rot: 218, size: [7.4, 3.6], text, fg: '#2a0f3c', font: 'display' }); }
}

// ------------------------------------------------------------------------------------------------- the hallway's furniture

/** Something that stands on the hallway's own floor, wherever that may be by now. `x` from its middle, front along the way. */
const stand = (k: TrackKit, s: number, x: number, turn: number, fn: () => void): void => { const q = spot(s, x, -HALL.half), c = Math.cos(turn * RAD), n = Math.sin(turn * RAD), z: V3 = [q.tan[0] * c + q.right[0] * n, q.tan[1] * c + q.right[1] * n, q.tan[2] * c + q.right[2] * n]; k.group({ at: q.p, rot: facing(z, q.up) }, fn); };

function hall(k: TrackKit): void {
  k.deco(() => {
    // the floor has become the left wall. Nobody has told the furniture
    stand(k, 66, -3.4, 90, () => { H.table(k, [0, 0, 0], { w: 11, d: 5.4, h: 6.4, cloth: 'runner', color: '#ff5f9e' }); H.vase(k, [-3.4, 6.4, 0], { flowers: 'tulips', scale: 1.5 }); H.tableLamp(k, [3, 6.4, 0], { color: '#ffb03a', light: false }); H.bookStack(k, [0.2, 6.4, 0.6], { n: 3, scale: 0.7 }); });
    stand(k, 78, -4.6, 90, () => H.umbrellaStand(k, [0, 0, 0], { scale: 1.5 })); stand(k, 84.5, -3.2, 60, () => H.chair(k, [0, 0, 0], { back: 'cat', color: '#54d6c0', cushion: 'dots' })); stand(k, 91, -4, 90, () => H.slippers(k, [0, 0, 0], { scale: 1.5 }));
    // and now it is the ceiling
    stand(k, 119, 2.6, 200, () => H.armchair(k, [0, 0, 0], { color: '#7f4fd0', cloth: 'dots', accent: '#ff5f9e' })); stand(k, 126.5, -4.6, 150, () => H.floorLamp(k, [0, 0, 0], { color: '#ffb03a', light: false, scale: 0.72 })); stand(k, 128, 3.4, 90, () => H.plant(k, [0, 0, 0], { kind: 'monstera', scale: 0.9 }));
  });
  // stencilled on the back, once, by somebody full of hope
  for (const [s, q] of [[22, 1], [22, -1], [92, 1], [114, -1]] as const) { const g = spot(s, q * (HALL.half + 3.1), 1.4), z: V3 = [g.right[0] * q, g.right[1] * q, g.right[2] * q]; k.sign({ at: g.p, rot: facing(z, g.up), size: s > 100 ? [10.4, 4] : [13, 5], text: 'THIS SIDE UP', fg: '#fff1de', font: 'pixel' }); }
}

// ------------------------------------------------------------------------------------------------- the fridge

/** Four saints of the larder, in coloured glass, between the ribs of the nave. */
function windows(k: TrackKit): void {
  k.mat('stained', { color: '#ffffff', shade: 'glow', emissive: 0.32, scale: 1, spec: 0.6, glsl: 'vec2 p = vec2(wpos.x + wpos.y*.62, wpos.x - wpos.y*.62)/1.9, id = floor(p), f = fract(p); float h = hash21(id), lead = min(min(f.x, 1. - f.x), min(f.y, 1. - f.y)), w = fwidth(p.x) + .01; albedo *= .55 + .75*h; albedo = mix(albedo, albedo.brg, .28*step(.72, h)); albedo *= smoothstep(.02, .02 + w, lead - .025)*.88 + .12; albedo *= 1. + .25*sin(time*.8 + h*20.)*step(.5, h);' });
  const { y: Y, z: Z, half: W, x0: X0 } = FRIDGE, lancet = (w: number, h: number): P2[] => [[-w, 0], [w, 0], [w, h - w * 1.5], ...[1, 2, 3, 4, 5].map((i): P2 => { const a = i / 6; return [w * Math.cos(a * 1.571) ** 0.8, h - w * 1.5 + w * 1.5 * Math.sin(a * 1.571)]; }), [0, h], ...[5, 4, 3, 2, 1].map((i): P2 => { const a = i / 6; return [-w * Math.cos(a * 1.571) ** 0.8, h - w * 1.5 + w * 1.5 * Math.sin(a * 1.571)]; }), [-w, h - w * 1.5]];
  const saint = (i: number, glass: Hex, name: string, fn: () => void): void => k.group({ at: [X0 - 5.3 - i * 8.6, Y + 1.6, Z - W + 0.12] }, () => {
    k.deco(() => { k.add(H.flat(lancet(3.5, 23)), { mat: 'p-home-paint', tint: '#3a2a78', id: 0.71 }); k.add(H.flat(lancet(3.05, 22.2)), { mat: 'stained', tint: glass, at: [0, 0.4, 0.06], id: 0.72 }); k.add(H.flat(H.oval(2.35, 2.35, 20)), { mat: 'rind', at: [0, 14.6, 0.12], id: 0.73 }); k.add(H.flat(H.oval(1.95, 1.95, 20)), { mat: 'stained', tint: '#ffd24a', at: [0, 14.6, 0.14], id: 0.74 }); fn(); k.box(5.9, 2.3, 0.1, matte('#fff1de', [0, 1.6, 0.16])); });
    k.sign({ at: [0, 2.75, 0.24], size: [5.5, 1.9], text: name, fg: '#6a1040', font: 'serif' });
  });
  const eyes = (y: number, s: number, tint: Hex = '#2a1040'): void => { for (const q of [-1, 1]) cut(k, H.oval(0.2, 0.28, 8), s, tint, [q * 0.62 * s, y, 0.4]); };
  saint(0, '#2f6fff', 'SAINT\nTUNA', () => { cut(k, H.FISH, 4.6, '#bfe0ff', [0, 11.6, 0.22], 90); cut(k, H.oval(0.5, 0.5, 10), 1, '#1a0b33', [0.7, 14.6, 0.3]); cut(k, H.oval(0.18, 0.18, 6), 1, '#ffffff', [0.85, 14.75, 0.34]); for (const y of [9.4, 10.6, 11.8, 13]) k.add(H.stroke([[-1.1, y + 0.4], [0, y - 0.2], [1.1, y + 0.4]], 0.16), matte('#5f8fd8', [0, 0, 0.28])); });
  saint(1, '#19b87e', 'SAINT\nMILK', () => { cut(k, [[-1.9, 0], [1.9, 0], [1.9, 5.8], [1, 8], [1, 9.6], [-1, 9.6], [-1, 8], [-1.9, 5.8]], 1, '#fff6ea', [0, 6.1, 0.22]); cut(k, [[-1.25, 0], [1.25, 0], [1.25, 1], [-1.25, 1]], 1, '#ff4a7a', [0, 15.5, 0.24]); eyes(11.2, 1); for (const q of [-1, 1]) cut(k, [[q * 1.9, 0], [q * 2.9, 1.4], [q * 2.8, 4.6], [q * 1.9, 3.2]], 1, '#ffd24a', [0, 7, 0.2]); });
  saint(2, '#a8278f', 'SAINT\nHAM', () => { cut(k, [[-0.45, 0], [0.45, 0], [0.45, 3], [-0.45, 3]], 1, '#fff1de', [0, 13.6, 0.2]); for (const q of [-1, 1]) cut(k, H.oval(0.62, 0.62, 10), 1, '#fff1de', [q * 0.5, 16.6, 0.21]); cut(k, H.oval(2.3, 4.1, 18), 1, '#ff6f86', [0, 10.2, 0.24]); cut(k, H.oval(1.7, 3.3, 18), 1, '#ff9aa8', [0, 9.9, 0.28]); eyes(10.8, 1); k.add(H.stroke([[-0.5, 9.7], [0, 9.4], [0.5, 9.7]], 0.18), matte('#2a1040', [0, 0, 0.36])); });
  saint(3, '#e0531f', 'SAINT\nCHEESE', () => { cut(k, [[-2.6, 0], [2.6, 0], [2.6, 3.8], [-2.6, 8.2]], 1, '#ffd24a', [0, 7, 0.24]); for (const [x, y, r] of [[-1.5, 1.2, 0.6], [1.6, 2.9, 0.5], [-1.4, 5.4, 0.55], [1.3, 0.9, 0.35]]) cut(k, H.oval(r, r, 10), 1, '#c9861a', [x, 7 + y, 0.28]); eyes(10, 0.9); });
}

/** One floor up, along the gallery: the families of everybody who is in here. */
function portraits(k: TrackKit): void {
  const { y: Y, z: Z, half: W, x0: X0 } = FRIDGE, dot = (x: number, y: number, rx: number, ry: number, tint: Hex, z: number): void => cut(k, H.oval(rx, ry, 14), 1, tint, [x, y, z]);
  const of = (i: number, name: string, ground: Hex, fn: () => void): void => k.group({ at: [X0 - 5.3 - i * 8.6, Y + 16.6, Z - W + 0.12], rot: [0, 0, [2, -3, 1, -2][i - 4]] }, () => {
    k.deco(() => { k.extrude(H.oval(3.3, 3.9, 24), 0.7, { mat: 'rind', holes: [H.oval(2.7, 3.3, 24)], at: [0, 0, 0.35], id: 0.75 }); dot(0, 0, 2.8, 3.4, ground, 0.1); fn(); k.box(5.4, 1.9, 0.2, matte('#fff1de', [0, -6.1, 0.1])); });
    k.sign({ at: [0, -5.15, 0.24], size: [5.1, 1.6], text: name, fg: '#6a1040', font: 'serif' });
  });
  const look = (y: number, d = 0.55, tint: Hex = '#2a1040'): void => { for (const q of [-1, 1]) dot(q * d, y, 0.19, 0.27, tint, 0.34); };
  of(4, 'HAM\nas a child', '#2f7f9a', () => { for (const q of [-1, 1]) cut(k, [[q * 0.6, 1], [q * 1.75, 2.1], [q * 1.6, 0.5]], 1, '#ff7f9c', [0, 0, 0.16]); dot(0, 0.1, 1.75, 1.6, '#ff9ab4', 0.2); dot(0, -0.35, 0.85, 0.6, '#ff6f92', 0.28); for (const q of [-1, 1]) { dot(q * 0.3, -0.35, 0.13, 0.22, '#8a2050', 0.34); cut(k, [[0, -2], [q * 1.2, -1.45], [q * 1.2, -2.6]], 1, '#4dffd2', [0, 0, 0.3]); } look(0.6, 0.75); });
  of(5, 'MILK\nher mother', '#5a2f8c', () => { for (const q of [-1, 1]) { cut(k, [[q * 0.7, 1.2], [q * 1.5, 1.7], [q * 1.45, 2.7], [q * 1, 1.9]], 1, '#ffe28a', [0, 0, 0.16]); cut(k, H.oval(0.8, 0.4, 10), 1, '#efe6ff', [q * 1.8, 0.9, 0.18], q * -14); } dot(0, 0.3, 1.45, 1.8, '#fff6ea', 0.2); dot(0.75, 0.85, 0.6, 0.8, '#3a2a50', 0.24); dot(0, -0.95, 1.25, 0.8, '#ff9ab4', 0.28); for (const q of [-1, 1]) dot(q * 0.5, -0.85, 0.16, 0.2, '#8a2050', 0.32); look(0.75, 0.72); dot(0.77, 0.83, 0.07, 0.1, '#ffffff', 0.38); });
  of(6, 'CHEESE\nbefore the holes', '#a8278f', () => { cut(k, [[-1.9, -1.5], [1.9, -1.5], [1.9, 0.2], [-1.9, 1.7]], 1, '#ffd24a', [0, 0, 0.2]); cut(k, [[-1.9, 0.2], [1.9, 0.2], [-1.9, 1.7]], 1, '#ffe88a', [0, 0, 0.22]); look(-0.4); k.add(H.stroke([[-0.45, -0.95], [0, -1.15], [0.45, -0.95]], 0.14), matte('#2a1040', [0, 0, 0.32])); });
  of(7, 'OMELETTE\nher parents', '#19806a', () => { for (const [q, c] of [[-1, '#fff1de'], [1, '#f2b98a']] as [number, Hex][]) { cut(k, H.oval(1.15, 1.6, 16), 1, c, [q * 0.95, -0.2, q > 0 ? 0.2 : 0.24], q * 7); for (const p of [-1, 1]) dot(q * 0.95 + p * 0.32, 0.1, 0.13, 0.2, '#2a1040', 0.36); k.add(H.stroke([[q * 0.95 - 0.25, -0.5], [q * 0.95, -0.65], [q * 0.95 + 0.25, -0.5]], 0.1), matte('#2a1040', [0, 0, 0.36])); } cut(k, [[0, 1.5], [0.5, 2.05], [0.25, 2.4], [0, 2.2], [-0.25, 2.4], [-0.5, 2.05]], 1, '#ff4a7a', [0, 0, 0.3]); });
}

/** Painted on its doorstep, in vain: the door has come off. */
const doorstep = (k: TrackKit): void => { k.sign({ at: [57, FRIDGE.y + 0.06, 136.4], rot: [-90, 90, 0], size: [17, 10], text: 'PLEASE CLOSE\nTHE DOOR', fg: '#7f8fe0', font: 'display' }); };

/** Its outside, seen from the island, the table and in flight. The magnets have been busy. */
function magnets(k: TrackKit): void {
  const { y: Y, z: Z } = FRIDGE, C: Hex[] = [N.gold, '#4dffd2', '#8fd0ff', '#ffc2e2', '#b8ff6a', '#ffffff'];
  k.group({ at: [0, Y, Z - 25.15], rot: 180 }, () => {
    for (const [row, y, x0] of [['DOGS SIT', 41, -31], ['WHEN TOLD', 28.6, -35]] as [string, number, number][]) [...row].forEach((c, i) => { if (c !== ' ') k.sign({ at: [x0 + i * 8.8, y + ((i * 7) % 5) * 0.5, 0.35], rot: [0, 0, ((i * 11 + y) % 9) * 3 - 12], size: [9.4, 11], text: c, fg: C[(i * 5 + (y > 30 ? 0 : 2)) % 6], font: 'display' }); });
    note(k, [-27, 11, 0.3], 17, 15, 4, '#ffe28a', N.mint, 'TO DO\n1. sleep\n2. no', '#5a1450', { size: [14, 11] }); note(k, [27, 12, 0.3], 14, 16, -5, '#fff1de', N.pink); k.group({ at: [27, 13, 0.4], rot: [0, 0, -5] }, () => { k.deco(() => catFace(k, [0, 1, 0.05], 4, '#9a8ad8')); k.sign({ at: [0, -5.4, 0.1], size: [12, 2.6], text: 'the landlord', fg: '#5a1450', font: 'hand' }); });
    k.deco(() => { for (const [x, y, s, c] of [[2, 14, 3.6, '#ffd24a'], [12, 8, 2.8, '#4dffd2'], [-8, 6, 3, '#ff9ac4']] as [number, number, number, Hex][]) k.extrude(H.FISH.map(([a, b]): P2 => [a * s, b * s]), 0.7, shiny(c, [x, y, 0.4], { rot: [0, 0, x * 2] })); });
  });
}

// ------------------------------------------------------------------------------------------------- departures

/** Comes down on its chains as soon as the kitchen is out of the way. */
function departures(k: TrackKit): void {
  const at: V3 = [-19, 38, -46], yaw = -16; k.mover('departures', { solid: false, motion: (t, p, q, c) => { const u = c.finalT >= 0 ? 1 : ease((t - 4) / 5); p.set(at[0], mix(130, at[1], u) + Math.sin(t * 0.7) * 0.4, at[2]); q.setFromAxisAngle(UP, (yaw + 1.6 * Math.sin(t * 0.5)) * RAD); }, build: () => {
    k.box(36, 19, 2, { mat: 'handblack', round: 0.7 }); k.box(34.4, 13.2, 0.3, matte('#12071f', [0, 0.9, 1])); for (let i = 1; i < 4; i++) k.box(33.6, 0.14, 0.1, matte('#4a2f8c', [0, 0.9 + i * 3.3, 1.2])); for (const q of [-1, 1]) for (let i = 0; i < 16; i++) k.torus(0.8, 0.2, { mat: 'chromeg', at: [q * 14, 19.8 + i * 1.5, 0], rot: [90, i % 2 ? 90 : 0, 0], seg: 8, sides: 4 });
    k.sign({ at: [-4.6, 16.4, 1.1], size: [23, 3], text: 'DEPARTURES', fg: N.gold, font: 'pixel' }); k.sign({ at: [13, 16.4, 1.1], size: [8, 3], text: '3:00', fg: '#ff4a5c', font: 'pixel' });
    for (const [i, [a, b, c]] of ([['BED', 'BOARDING', N.mint], ['SLEEP', 'CANCELLED', '#ff4a5c'], ['BREAKFAST', 'DELAYED', N.gold], ['DOG', 'DIVERTED', N.mint]] as [string, string, Hex][]).entries()) { const y = 12.4 - i * 3.3; k.sign({ at: [-9, y, 1.3], size: [15, 2.5], text: a, fg: '#efe4ff', font: 'pixel' }); k.sign({ at: [8.4, y, 1.3], size: [15, 2.5], text: b, fg: c, font: 'pixel' }); }
  } });
}

// ------------------------------------------------------------------------------------------------- the washing-up

/** A rubber glove, on duty since Tuesday. Its palm looks along +z, 13 high. */
function glove(k: TrackKit, tint: Hex): void {
  const o = (at: V3, x: object = {}) => shiny(tint, at, { id: 0.44, ...x }); k.lathe([[2.5, -3], [2.5, 0], [2.75, 0.5], [2.2, 0.9], [1.9, 3], [2.1, 5]], o([0, 0, 0], { sides: 14 })); k.ball(2.55, o([0, 6.6, 0], { scale: [1, 1.05, 0.5], seg: 14 }));
  for (const [x, l, a] of [[-1.75, 3.3, 14], [-0.62, 4.4, 4], [0.58, 4.3, -5], [1.7, 3.4, -15]]) { const s = Math.sin(-a * RAD), c = Math.cos(a * RAD), top: V3 = [x + s * -l * -1, 8.2 + c * l, 0]; k.tube([[x * 0.92, 7.4, 0], [x, 8.4, 0], top], 0.66, o([0, 0, 0], { sides: 8 })); k.ball(0.66, o(top, { seg: 8 })); }
  k.tube([[2, 5.4, 0], [3.4, 6.6, 0.2], [4, 8.6, 0.3]], 0.72, o([0, 0, 0], { sides: 8 })); k.ball(0.72, o([4, 8.6, 0.3], { seg: 8 }));
}

function dishes(k: TrackKit): void {
  const R = k.curve(sinkPts(), { step: 1.5 }), c = sinkAt(); /** A place on top of the wall of the whirl, `out` behind it. */
  const rim = (s: number, out: number, y: number): { at: V3; yaw: number } => { const f = R.at(s), h = Math.hypot(f.right.x, f.right.z), x = f.right.x / h, z = f.right.z / h; return { at: [f.pos.x + f.right.x * 13 + f.up.x * 6.3 + x * out, f.pos.y + f.right.y * 13 + f.up.y * 6.3 + y, f.pos.z + f.right.z * 13 + f.up.z * 6.3 + z * out], yaw: Math.atan2(-x, -z) / RAD }; };
  k.deco(() => {
    // plates in the rack, one behind the other
    const style = ['fish', 'rim', 'flower', 'rim'] as const, col: Hex[] = [N.pink, '#1f9d93', '#7f4fd0', N.amber]; for (let i = 0; i < 8; i++) { const q = rim(58 + i * 6, 5.4, 2.6 + (i % 3) * 0.5); k.group({ at: q.at, rot: q.yaw + 34 }, () => H.plate(k, [0, 0, 0], { style: style[i % 4], color: col[(i * 3) % 4], scale: 5.4 + ((i * 5) % 3) * 0.5, rot: [80, 0, 0], solid: false })); }
    for (const y of [-1.4, 3.4]) k.tube(Array.from({ length: 10 }, (_, i): V3 => rim(54 + i * 6, 1.4, y).at), 0.34, { mat: 'chromeg', sides: 6, step: 3 }); for (let i = 0; i < 17; i++) { const a = rim(54 + i * 3.375, 1.4, -1.6).at; k.cyl(0.24, 5.2, { mat: 'chromeg', at: a, sides: 5 }); }
    // the sponge has given up
    const S = rim(121, 1.6, -0.9); k.mat('sponge', { color: '#ffd23f', scale: 1, glsl: 'vec3 q = wpos*.75; float h = noise3(q*1.4), g = noise3(q*3.1 + 5.); albedo *= 1. - .5*smoothstep(.64, .70, h) - .35*smoothstep(.70, .75, g);' }); k.group({ at: S.at, rot: [0, S.yaw + 6, -5] }, () => {
      k.box(15, 5.4, 8, { mat: 'sponge', round: 1.3 }); k.box(15.2, 1.5, 8.2, matte('#1fae8c', [0, 5.1, 0], { round: 0.6 })); for (const q of [-1, 1]) { k.add(H.stroke([[q * 3 - 1.1, 3.4], [q * 3, 2.8], [q * 3 + 1.1, 3.4]], 0.42), matte('#4a2030', [0, 0, 4.06])); k.add(H.flat(H.oval(0.85, 0.5, 10)), matte('#ff8a6a', [q * 4.9, 2.3, 4.05])); } k.add(H.stroke([[-0.8, 2.1], [0, 1.7], [0.8, 2.1]], 0.32), matte('#4a2030', [0, 0, 4.06]));
    });
    // pans, soaking
    for (const [s, o, y, r, t] of [[163, 4.4, 1.8, 26, 5.2], [173, 5.6, 3.6, -20, 5.8]]) { const q = rim(s, o, y); k.group({ at: q.at, rot: [0, q.yaw + r * 0.6, 0] }, () => H.pan(k, [0, 0, 0], { food: s > 170 ? 'smile' : 'fish', color: s > 170 ? '#3f2a80' : '#a02c6c', scale: t, rot: [76, 0, r], solid: false })); }
    k.prop('sud', () => k.ball(1, { mat: 'bubble', seg: 14, solid: false }));
  });
  k.mat('bubble', { color: '#cfe6ff', shade: 'holo', alpha: 0.55, scale: 1, glsl: 'vec3 V = normalize(cameraPosition - wpos); float fr = pow(1. - abs(dot(n, V)), 2.); albedo = mix(vec3(.55,.75,1.), hsv2rgb(vec3(fract(n.y*.55 + n.x*.35 + time*.06 + wpos.x*.05), .62, 1.)), .7); alpha *= .10 + 1.5*fr; float hi = smoothstep(.965, .985, dot(n, normalize(V + vec3(.45, .85, .15)))); albedo = mix(albedo, vec3(1.), hi); alpha = max(alpha, hi*.9);' });
  { const q = rim(150, 3, 0.4); k.group({ at: q.at, rot: [0, q.yaw + 10, 4] }, () => { k.deco(() => { k.box(15, 8.4, 0.8, { mat: 'p-home-planks', at: [0, 0, 0], round: 0.35 }); k.cyl(0.5, 9, { mat: 'p-home-planks', at: [0, -6, -0.6], sides: 6 }); }); k.sign({ at: [0, 4.2, 0.45], size: [13.4, 6.6], text: 'SOAKING\nsince tuesday', fg: '#fff1de', font: 'hand' }); }); }
  const r = k.rng; for (let i = 0; i < 46; i++) { const q = rim(r.range(30, 205), r.range(-3.6, 1.6), r.range(-2.6, 1.4)), s = r.range(0.35, 1.5) * (i % 9 ? 1 : 1.7); k.place('sud', { at: q.at, scale: s, solid: false }); }
  // some of them get away
  for (let i = 0; i < 7; i++) { const q = rim(40 + i * 25, -6 - (i % 3) * 3, 0), sz = 1 + ((i * 5) % 4) * 0.55; k.mover(`bubble${i}`, { solid: false, castShadow: false, motion: (t, p, u) => { const c = (((t * (0.05 + (i % 3) * 0.012) + i * 0.37) % 1) + 1) % 1; p.set(q.at[0] + Math.sin(t * 0.7 + i) * 1.6, q.at[1] - 8 + c * 40, q.at[2] + Math.cos(t * 0.6 + i * 2) * 1.6); u.identity(); }, build: () => k.place('sud', { at: [0, 0, 0], scale: sz, solid: false }) }); }
  // the gloves carry on without anybody
  for (const [i, s] of [134, 141.5].entries()) { const q = rim(s, 2.6, 0.6), face = new Quaternion().setFromAxisAngle(UP, (q.yaw + (i ? 14 : -14)) * RAD), tilt = new Quaternion(); k.mover(`glove${i}`, { solid: false, motion: (t, p, u) => { const w = i ? Math.sin(t * 5.2) * 15 : -8 + Math.sin(t * 0.9) * 5; p.set(q.at[0], q.at[1] - 1 + Math.sin(t * 1.3 + i * 2) * 0.5, q.at[2]); u.copy(face).multiply(tilt.setFromAxisAngle(FRONT, w * RAD)); }, build: () => { k.group({ scale: [i ? -1 : 1, 1, 1] }, () => glove(k, '#ffcf3f')); if (!i) { k.cyl(0.55, 13, matte('#efe4ff', [-3.4, 4, 1.6], { rot: [0, 0, 12], sides: 8 })); k.cyl(1.7, 2.6, matte(N.mint, [-6.1, 16.4, 1.6], { rot: [0, 0, 12], sides: 12 })); } } }); }
  // and down in the plughole, somebody who loves every minute of it
  k.mover('duck', { solid: false, motion: (t, p, u) => { const a = t * 0.62; p.set(c.x + Math.cos(a) * 11.5, -20.6 + Math.sin(t * 2.1) * 0.3, c.z - Math.sin(a) * 11.5); u.setFromAxisAngle(UP, Math.atan2(-Math.sin(a), -Math.cos(a)) + Math.sin(t * 0.8) * 0.5); }, build: () => rubberDuck(k, [0, 0, 0], { seed: 1, scale: 0.92, solid: false }) });
}

export function dress(k: TrackKit): void { home(k); hall(k); windows(k); portraits(k); doorstep(k); magnets(k); departures(k); dishes(k); }
