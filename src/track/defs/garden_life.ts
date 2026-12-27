// BACKYARD BOLT: everything on the lawn that moves without being a dog: the sprinkler, the robot mower and its captain, moles, birds with opinions,
// and the gnomes, who are up to something. Nobody has ever seen them move.
import { Euler } from 'three';
import { clamp01, lerp, mod } from '../../core/math.ts';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';
import { knock } from '../props/knockables.ts';
import { gnome, skittle } from './garden_things.ts';
import { RED, SUNNY, flat, gloss, slab } from './garden_looks.ts';
import { at, ground, heightAt, off, trail, widthAt } from './garden_plan.ts';
import type { P2 } from './garden_plan.ts';

const RAD = Math.PI / 180, E = new Euler(), GONE = -60;

export function life(k: TrackKit): void { sprinkler(k); mower(k); molehills(k); gnomes(k); birds(k); picnic(k); loose(k); }

// ------------------------------------------------------------------------------------------------- the sprinkler

/** Stands in the middle of the first corner. Two jets go round with the traffic, slowly enough to read; where they come down, only the inside of the road gets wet. */
const TAP: P2 = [-18, 60], REACH = 31.5, ROUND = 10.5;
function sprinkler(k: TrackKit): void {
  const [x, z] = TAP, y = ground(x, z); k.cyl(1.7, 0.8, { ...flat('#4a8f5a', [x, y - 0.2, z]), sides: 14 }); k.cyl(0.5, 2.2, { ...gloss('#ffb63f', [x, y, z]), sides: 10 });
  for (let i = 0; i < 2; i++) k.mover(`jet ${i}`, { solid: false, hazard: { kind: 'splat', radius: 2.1, offset: [0, 0.9, REACH] }, motion: (t, p, q) => { p.set(x, y, z); E.set(0, (t / ROUND + i / 2) * 2 * Math.PI, 0); q.setFromEuler(E); }, build: () => {
    k.ball(0.75, gloss('#ffb63f', [0, 2.3, 0])); k.cyl(0.34, 1.8, gloss('#ffb63f', [0, 2.3, 0], { rot: [58, 0, 0], sides: 8 }));
    const P: V3[] = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [0, 3 + 30 * u * (1 - u) - 2.6 * u, 1 + (REACH - 1) * u]; }); k.tube(P, (u) => 0.16 + 0.62 * u * u, { mat: 'spray', sides: 6, step: 2 }); k.tube(P.map(([a, b, c]): V3 => [a, b * 0.82 + 0.4, c * 0.9]), (u) => 0.1 + 0.3 * u, { mat: 'spray', sides: 4, step: 2 });
    for (let j = 0; j < 16; j++) { const u = 0.35 + 0.65 * ((j * 0.618) % 1), s = j % 2 ? 1 : -1; k.ball(0.16 + 0.2 * ((j * 0.37) % 1), { mat: 'spray', at: [s * (0.3 + 1.3 * u * ((j * 0.73) % 1)), 3 + 30 * u * (1 - u) - 2.6 * u - 1.4 * ((j * 0.29) % 1), 1 + (REACH - 1) * u], seg: 5 }); }
    k.ball(2.5, { mat: 'spray', at: [0, 0.3, REACH], seg: 11, squash: 0.34 }); for (let j = 0; j < 7; j++) k.cone(0.3, 1.9, { mat: 'spray', at: [1.8 * Math.sin(j * 0.9), 0.5, REACH + 1.8 * Math.cos(j * 0.9)], rot: [0, j * 51, 0], sides: 5 });
  } });
  // the low sun does the rest: seen from the patio it stands beside the duck
  const [rx, rz] = [-33, 61]; k.mat('rainbow', { color: '#ffffff', shade: 'glow', emissive: 0.3, alpha: 0.4, ink: 0, double: true, glsl: `float r = length(vec2(wpos.z - ${rz}., wpos.y + 2.)), d = clamp((r - 18.4) / 4.6, 0., 1.); vec3 c = hsv2rgb(vec3((1. - d) * .78, .62, 1.)); albedo = c; emissive = c * .4; alpha = .46 * smoothstep(0., .16, d) * smoothstep(1., .84, d) * smoothstep(-1., 8., wpos.y);` });
  k.deco(() => k.group({ at: [rx, -2, rz], rot: -90 }, () => k.group({ rot: [-90, 0, 0] }, () => k.torus(20.7, 2.3, { mat: 'rainbow', rot: [0, -90, 0], arc: 180, seg: 40, sides: 6, scale: [1, 0.05, 1] }))));
}

// -------------------------------------------------------------------------------------------------- the robot mower

/** Draws stripes: with the traffic along the outside of the pool corner, then home across the lawn. Its lid throws you up. A gnome has taken command. */
function mower(k: TrackKit): void {
  const onRoad = [136, 150, 164, 178, 192, 206].map((s): P2 => { const p = off(s, -4.8); return [p[0], p[2]]; }), way = trail([...onRoad, [-122, 60], [-108, 76], [-84, 80], [-60, 74], [-44, 62], [-42, 50]], true), n = Math.ceil(way.len / 2), Y: number[] = [];
  for (let i = 0; i <= n; i++) { const q = way.at(i * 2); let b = Infinity, s = 0; for (let v = 90; v < 240; v += 2) { const a = at(v), d = Math.hypot(a.x - q.x, a.z - q.z); if (d < b) { b = d; s = v; } } Y.push(lerp(heightAt(s), ground(q.x, q.z), clamp01((b - widthAt(s) - 1) / 3))); }
  k.mover('mower', { avoid: 3.8, motion: (t, p, q) => { const d = mod(8.4 * t + 60, way.len), w = way.at(d), i = Math.floor(d / 2), f = d / 2 - i; p.set(w.x, lerp(Y[i], Y[Math.min(n, i + 1)], f) + 0.05, w.z); E.set(0.03 * Math.sin(t * 9), w.yaw, 0.02 * Math.sin(t * 13)); q.setFromEuler(E); }, build: () => {
    k.lathe([[4, 0], [3, 0.8], [2.2, 1.3], [0, 1.5]], { mat: 'gloss', only: 'collision', sides: 16, surf: { type: 'bounce', power: 25 } });
    k.group({ scale: [1, 1, 1.12] }, () => { k.lathe([[2.9, 0.25], [3.2, 0.5], [3.05, 1], [2.3, 1.55], [0, 1.8]], { ...gloss('#f2f0ea'), sides: 24, solid: false }); k.lathe([[3.25, 0.45], [3.35, 0.62], [3.2, 0.85]], { ...gloss(RED), sides: 24, solid: false }); }); for (const s of [-1, 1]) { k.cyl(1.1, 0.8, { ...flat('#4a4560', [s * 2.9, 1.1, -1.4], { rot: [0, 0, 90] }), sides: 14, solid: false }); k.cone(0.7, 1.2, { ...gloss('#f2f0ea', [s * 1.5, 1.2, 1.7], { rot: [14, 0, -s * 16] }), sides: 5, solid: false }); k.ball(0.36, { ...gloss('#5fe0ff', [s * 0.9, 1.05, 3.1], { scale: [1, 1.2, 0.5] }), mat: 'led', solid: false }); }
    k.sign({ at: [0, 1.72, -1.5], rot: [-78, 180, 0], size: [3.4, 1], text: 'MEOWER', fg: RED, font: 'display' });
    k.deco(() => { N.gnome(k, [0, 1.6, 0.1], { scale: 0.34, seed: 1, hat: '#4f8fd0', solid: false }); });
  } });
}

// ----------------------------------------------------------------------------------------------------- molehills

/** On the lawn, not on the road: whoever cuts the corner gets a bump for it. One of the owners looks up when nobody expects it. */
function molehills(k: TrackKit): void {
  for (const [x, z, s] of [[-30, 80, 1], [-38, 96, 1.2], [-52, 88, 0.8], [-150, 120, 0.9], [-155, 131, 1.1], [-122, 140, 1]]) k.lathe([[4.6, -0.4], [3.6, 0.4], [2, 1.5], [0, 1.9]], { mat: 'soilTop', at: [x, ground(x, z), z], scale: s, sides: 16 });
  const x = -38, z = 96, y = ground(x, z); k.mover('mole', { solid: false, motion: (t, p, q) => { const u = mod(t, 7) / 7, up = clamp01(Math.min(u / 0.06, (0.55 - u) / 0.05)); p.set(x, y - 1.4 + 3.4 * up, z); E.set(0, -0.6 + 0.9 * Math.sin(t * 0.8), 0); q.setFromEuler(E); }, build: () => {
    k.ball(1.5, flat('#6b5570', [0, 0.6, 0], { scale: [1, 1.3, 1] })); k.ball(0.95, flat('#6b5570', [0, 1.6, 1])); k.ball(0.42, gloss('#ff9ab0', [0, 1.7, 2.1])); for (const s of [-1, 1]) { k.ball(0.2, gloss('#2c2036', [s * 0.55, 2.2, 1.5])); k.ball(0.6, flat('#ffc4b0', [s * 1.3, 0.9, 1.1], { scale: [1, 0.6, 1.2] })); } k.ball(1.45, { ...gloss(SUNNY, [0, 1.9, 0.1]), part: 0.5, seg: 14 }); k.cyl(1.75, 0.18, gloss(SUNNY, [0, 1.9, 0.3])); k.ball(0.35, { mat: 'led', at: [0, 2.7, 1.3] });
  } });
}

// ------------------------------------------------------------------------------------------------------- the gnomes

/** They stand somewhere else on every lap, always a little nearer, and their sign gets shorter. Beside the first cold frame, where the lane is straight and one has time to read. */
function gnomes(k: TrackKit): void {
  const yaw = -63, crew = (list: [number, number, number, number][]) => list.forEach(([x, z, r, s], i) => gnome(k, { at: [x, 0, z], scale: s * 1.75, rot: r, hat: [RED, '#4f8fd0', '#6fbf5a', '#ff9f3a', '#a878d0'][i % 5], coat: ['#4f8fd0', '#c98a4a', '#e8574a', '#5a9a94', '#6f5fa8'][i % 5], arm: i % 3 === 1 ? 'side' : undefined }));
  const board = (x: number, z: number, w: number, text: string) => { for (const s of [-1, 1]) k.box(0.4, 5.6, 0.3, { mat: 'wood', at: [x + s * w * 0.32, -0.4, z - 0.25], solid: false }); k.box(w, 3.3, 0.35, { mat: 'cap', at: [x, 3.6, z], rot: [0, 0, 2], solid: false }); k.sign({ at: [x, 5.25, z + 0.24], rot: [0, 0, 2], size: [w - 0.8, 2.8], text, fg: '#7a3b2e', font: 'hand' }); };
  const scenes: [V3, () => void][] = [
    [off(572, -31), () => { board(0, 0, 11, 'SOMEDAY'); crew([[-3, 5, 160, 0.46], [2.6, 5.4, 200, 0.5], [-5.6, 2.4, 100, 0.44], [5.6, 2.2, -110, 0.46]]); }],
    [off(570, -17), () => { board(0, 0, 9, 'SOON'); crew([[-6.4, 1, 4, 0.5], [6.2, 0.8, -4, 0.52], [-9.2, 0, 10, 0.46], [9.2, -0.4, -12, 0.48], [0, 3, 0, 0.4]]); }],
    [off(566, -12.4), () => { board(0, 0, 8, 'NOW'); crew([[-5.4, 1.4, 0, 0.56], [5.4, 1.4, 0, 0.56], [-8.2, 0.6, 8, 0.5], [8.2, 0.6, -8, 0.5], [0, 2.4, 0, 0.46]]); }],
  ];
  scenes.forEach(([p, build], i) => k.mover(`gnomes ${i + 1}`, { solid: false, motion: (t, o, q, c) => { const now = c.finalT >= 0 ? 2 : Math.min(1, Math.max(0, c.leaderLap - 1)); o.set(p[0], now === i ? ground(p[0], p[2]) + (i === 2 ? 0.9 * Math.abs(Math.sin(t * 5.2)) : 0) : GONE, p[2]); E.set(0, yaw * RAD, 0); q.setFromEuler(E); }, build }));
}

// ---------------------------------------------------------------------------------------------------------- birds

function birds(k: TrackKit): void {
  const x = -62, z = 104, y = ground(x, z); N.birdBath(k, [x, y, z], { scale: 0.95, guest: false }); k.cyl(3.5, 0.2, { mat: 'pond', at: [x, y + 8.3, z], sides: 18, solid: false }); k.deco(() => { for (let i = 0; i < 5; i++) { const a = [30, 85, 140, 200, 300][i]; N.pigeon(k, [x + 3.9 * Math.sin(a * RAD), y + 8.9, z + 3.9 * Math.cos(a * RAD)], { scale: 0.42, rot: 150 + i * 8, seed: i % 3 }); } }); // five judges
  k.group({ at: [x + 6.5, y, z - 3], rot: 150 }, () => { k.cyl(0.22, 4.4, { mat: 'wood', sides: 6, solid: false }); k.box(5, 2.6, 0.3, { mat: 'cap', at: [0, 3.2, 0.1], solid: false }); k.sign({ at: [0, 4.5, 0.3], size: [4.6, 2.2], text: '4.5\n(style)', fg: '#7a3b2e', font: 'hand' }); });
  N.roam(k, [-28, 5, 34], { r: 12, d: 7, h: 1.6, time: 17, seed: 1, scale: 0.7 }, () => N.butterfly(k, [0, 0, 0], { color: '#ff9f3a' })); N.roam(k, [-96, 6, 206], { r: 16, d: 6, h: 2, time: 19, seed: 2, scale: 0.7 }, () => N.butterfly(k, [0, 0, 0], { color: '#5aa8ec' })); N.roam(k, [20, 8, 214], { r: 12, d: 7, h: 2, time: 15, seed: 3, scale: 0.7 }, () => N.bee(k, [0, 0, 0], { seed: 1 })); N.roam(k, [88, 5, 128], { r: 10, d: 6, h: 1.6, time: 16, seed: 4, scale: 0.7 }, () => N.butterfly(k, [0, 0, 0], { color: '#f27fb8' }));
}

// ------------------------------------------------------------------------------------------------------ loose things

/** What falls over. Always at the edge of the road or in a pile that says: go on. */
export function loose(k: TrackKit): void {
  const put = (s: number, right: number): V3 => { const p = off(s, right); return [p[0], p[1] + 0.02, p[2]]; };
  const COATS = ['#3f86c4', '#e09a2f', '#c9554a'] as const;
  for (let i = 0; i < 9; i++) skittle(k, put(926 + i * 2.7, 6.9 - 0.045 * i * i), { look: i % 3, scale: 0.36, rot: at(930).yaw + 90, hat: ([RED, '#4f8fd0', SUNNY] as const)[i % 3], coat: COATS[i % 3] }); // dominoes
  for (let i = 0; i < 5; i++) skittle(k, put(1003 + i * 8.5, i % 2 ? -4.4 : 4.6), { look: (i + 1) % 3, scale: 0.42, rot: at(1003 + i * 8.5).yaw + 180, hat: (['#6fbf5a', '#ff9f3a', RED, '#a878d0', '#4f8fd0'] as const)[i], coat: COATS[(i + 1) % 3] }); // slalom, or not
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) knock(k, 'bottle', put(704 + r * 2, 9.5 + (i - r / 2) * 2), { look: 1, scale: 1.5 }); // ten milk bottles, one yard: skittles
  (['daisy', 'tulip', 'poppy', 'fern'] as const).forEach((plant, i) => { N.flowerPot(k, put(18 + i * 13, i % 2 ? 7.9 : -7.9), { knock: true, scale: 0.58, plant, seed: i }); N.flowerPot(k, put([1141, 1149, 1132, 1165][i], i % 2 ? -7.6 : 7.6), { knock: true, scale: 0.58, plant, seed: i + 1 }); }); // none beside the last place on the grid: the camera of the countdown swings round there
  for (let i = 0; i < 5; i++) N.wateringCan(k, put(343 + i * 10.5, i % 2 ? 5.9 : -5.9), { knock: true, scale: 0.48, seed: i % 3, rot: i * 80, color: ['#6fc0a0', RED, '#4f8fd0'][i % 3] });
  N.beachBall(k, put(236, -5.8), { knock: true, scale: 0.5 }); N.beachBall(k, put(172, 7), { knock: true, scale: 0.42 }); for (let i = 0; i < 3; i++) N.rubberDuck(k, put(148 + i * 3.4, 6.6), { knock: true, scale: 0.5, seed: i, rot: 40 * i });
}

// ---------------------------------------------------------------------------------------------------- the picnic

/** In the corner behind the sandpit somebody has laid out a picnic and gone to fetch the lemonade. The ants have been waiting for this all year. */
export function picnic(k: TrackKit): void {
  const [x, z] = [-172, -18], y = ground(x, z); k.group({ at: [x, y, z], rot: 24 }, () => {
    k.box(25, 0.3, 19, { mat: 'picnic', at: [0, 0, 0], rot: 0 }); N.parasol(k, [-7, 0.2, -5], { r: 11, h: 21, colors: ['#ffc93c', '#fff6e4'], tilt: 9 }); H.basket(k, [6.6, 0.3, -4.6], { fill: 'cat', r: 3.6, color: RED });
    H.fruit(k, [0.4, 0.3, -4.4], { kind: 'melon', scale: 1.5 }); H.cheese(k, [-1.6, 0.3, 1.4], { scale: 1.2, rot: 200 }); H.bread(k, [7.4, 0.3, 3.4], { kind: 'baguette', scale: 1.1, rot: 60 });
    knock(k, 'bottle', [3.6, 0.3, 1.2], { scale: 1.3 }); knock(k, 'mug', [1, 0.3, 5], { scale: 1.1 }); knock(k, 'plate', [-5.4, 0.3, 4.6], { scale: 1.2 }); knock(k, 'jar', [4.4, 0.3, 6.2], { scale: 1.1 }); knock(k, 'bowl', [-9.4, 0.3, 1.6], { scale: 1.1 }); knock(k, 'fruit', [-2.4, 0.3, 7.4], { scale: 1.1 });
  });
  // once round the blanket, everybody with something on his back. Left and right step apart so that it looks like walking
  const loads: (() => void)[] = [
    () => k.ball(0.8, gloss(RED, [0, 0.5, 0], { squash: 1.15, seg: 9 })), () => k.prism(1.7, 0.9, 1.3, gloss(SUNNY, [0, 0, 0])), () => k.cyl(0.95, 0.35, gloss('#e8b06a', [0, 0.1, 0], { sides: 9 })), () => k.box(1.5, 0.7, 1.5, flat('#fff3d9')),
    () => { k.ball(0.5, gloss('#d8344a', [-0.4, 0.3, 0], { seg: 7 })); k.ball(0.5, gloss('#d8344a', [0.4, 0.3, 0.2], { seg: 7 })); }, () => k.torus(0.7, 0.32, { ...gloss('#ff9ab0', [0, 0.3, 0]), seg: 10, sides: 5 }), () => k.ball(0.75, flat('#8fc85a', [0, 0.4, 0], { seg: 8 })),
  ];
  const n = 12, R = 16.6; for (let half = 0; half < 2; half++) k.mover(`ants ${half}`, { solid: false, castShadow: false, motion: (t, p, q) => { p.set(x, y + 0.13 * Math.max(0, Math.sin(t * 17 + half * Math.PI)), z); E.set(0, 0.11 * t, 0.004 * Math.sin(t * 8.5)); q.setFromEuler(E); }, build: () => {
    for (let i = half; i < n; i += 2) k.group({ at: [R * Math.sin((i / n) * 2 * Math.PI), 0, R * Math.cos((i / n) * 2 * Math.PI)], rot: (i / n) * 360 + 90, scale: 1.25 }, () => {
      const c = '#5a3040'; k.ball(0.52, gloss(c, [0, 0.72, -0.95], { scale: [0.9, 0.85, 1.3], seg: 7 })); k.ball(0.32, gloss(c, [0, 0.66, 0], { scale: [1, 1, 1.25], seg: 5 })); k.ball(0.45, gloss(c, [0, 0.82, 0.78], { seg: 7 })); for (const s of [-1, 1]) { k.ball(0.15, gloss('#ffffff', [s * 0.22, 1, 1.13], { seg: 5 })); k.tube([[s * 0.15, 1.15, 0.95], [s * 0.35, 1.6, 1.25], [s * 0.5, 1.6, 1.6]], 0.05, { ...flat(c), sides: 3, straight: true }); for (const e of [-0.35, 0.05, 0.4]) k.tube([[s * 0.2, 0.62, e * 0.6], [s * 0.75, 0.75, e * 1.5], [s * 0.95, 0, e * 2.1]], 0.07, { ...flat(c), sides: 3, straight: true }); }
      if (i > 1) k.group({ at: [0, 1.25, -0.3], rot: i * 47 }, () => loads[i % loads.length]());
    });
    // two of them have found the sign
    if (half === 0) k.group({ at: [R * Math.sin(Math.PI / n), 1.5, R * Math.cos(Math.PI / n)], rot: 180 / n }, () => { slab(k, 7.6, 2.3, 0.3, flat('#fff3d9')); for (const r of [0, 180]) k.group({ rot: r }, () => k.sign({ at: [0, 1.15, 0.2], size: [6.6, 1.9], text: 'NO ANTS', fg: '#4a3048', font: 'hand' })); });
  } });
}
