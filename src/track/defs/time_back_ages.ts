// LONG, LONG AGO, what stands along the way in the three ages.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import * as Fu from './time_future.ts';
import * as Pa from './time_park.ts';
import * as St from './time_stone.ts';
import * as T from './time_plan.ts';
import { FUTURE, LAPS, PARK, STONE, ground, here, type Era } from './time_plan.ts';
import { anybody, longneck, person } from './time_beasts.ts';
import { INK, flat, glow, shiny, stone } from './time_shapes.ts';
import * as S from '../props/street.ts';
import { FLOES, POST, POST_R, STAIRS, WAYS } from './time_back_plan.ts';

/** What grows, lies or stands where somebody would otherwise cut a corner: boulders, hedges, charging posts, shoulder to shoulder. */
function guards(k: TrackKit, era: Era, a: [number, number], b: [number, number], n: number, h = 9): void {
  const rot = Math.atan2(b[0] - a[0], b[1] - a[1]) * 180 / Math.PI + 90, w = Math.hypot(b[0] - a[0], b[1] - a[1]) / Math.max(1, n - 1) + 0.8; for (let i = 0; i < n; i++) { const t = i / Math.max(1, n - 1), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = Math.max(ground(era, x, z), T.WATER) - 1; k.group({ at: [x, y, z], rot }, () => {
    if (era === STONE) k.ball(w * 0.62, { ...stone(i % 2 ? '#c8a498' : '#d8b8a0', [0, h * 0.4, 0], { seg: 8 }), scale: [1, h / w * (i % 2 ? 1 : 1.12), 0.8], surf: 'slick' });
    else if (era === PARK) k.box(w, h + (i % 2), i % 2 ? 4.5 : 4, { mat: 'crown', tint: i % 2 ? '#6cb050' : '#5aa04a', at: [0, 0, 0], surf: 'slick' }); else { k.box(w - 1.4, h, 4, { mat: 'white', at: [0, 0, 0], round: 0.8, surf: 'slick' }); k.deco(() => k.box(w - 1.3, 0.4, 4.1, glow('#7ae0ff', [0, 2.4, 0]))); } }); }
}

/** A cloth held out beside a road for whoever misses it: it slopes down to the road (to the right of `way`), and its outer edge turns them back in. */
function cloth(k: TrackKit, way: { p: V3; w: number }[], roll: number, mat: string): void {
  const y = (w: number): number => w * roll;
  k.sweep(way, (q) => [[-q.w, y(q.w)], [q.w, 0], [q.w, -0.3], [-q.w, y(q.w) - 0.3], [-q.w, y(q.w)]], { mat, step: 3, smooth: false, caps: true });
  k.sweep(way, (q) => [[-q.w - 0.4, y(q.w) - 0.3], [-q.w - 0.4, y(q.w) + 3.2], [-q.w, y(q.w) + 3.2], [-q.w, y(q.w) - 0.3]], { mat: 'glass', tint: '#e8f8ff', step: 3, smooth: false, surf: 'slick', caps: true });
}

export function futureAge(k: TrackKit, lift: F.Pipe): void { cloth(k, [{ p: [-80, 31.9, 20], w: 1.4 }, { p: [-82, 33, 10], w: 5.4 }, { p: [-82.6, 34, 2], w: 8.4 }, { p: [-81.6, 34.6, -5], w: 8.4 }, { p: [-81, 34.8, -9.4], w: 8.4 }], 0, 'blanket'); k.sweep([{ p: [-67.6, 32.6, 14] }, { p: [-70.4, 29.4, 30] }, { p: [-73.6, 25.2, 50] }], () => [[-0.2, -1], [-0.2, 4], [0.2, 4], [0.2, -1]], { mat: 'glass', tint: '#e8f8ff', step: 3, surf: 'slick', caps: true }); /* and a pane for those who come off it across the lane */ Fu.boulevard(k, true); Fu.express(k, true); Fu.elevator(k, lift, true); Fu.show(k); Fu.garden(k, true); Fu.garage(k, true); Fu.city(k, 19); Fu.traffic(k); Fu.walkies(k); Fu.homes(k); guards(k, FUTURE, [78, 124], [98, 112], 4); toys(k); }

/** The post is a cat tree: bands of light to climb by, and what hangs from every cat tree. */
function toys(k: TrackKit): void {
  const [x, , z] = POST[4], pink = '#ff7ad0', blue = '#46e4ff'; k.deco(() => {
    for (let i = 0; i < 6; i++) k.torus(POST_R + 0.05, 0.2, glow(i % 2 ? pink : blue, [x, 16 + i * 9, z], { seg: 24, sides: 4 }));
    for (const [y, q, l, what] of [[31, 1, 6, 0], [43, -1, 8, 1], [55, 1, 7, 2], [62, -1, 6, 0]] as const) {
      const d = z + q * 14; k.cyl(0.45, 9, { mat: 'white', at: [x, y, z + q * 6], rot: [q * 90, 0, 0], sides: 7 }); k.cyl(0.1, l, { mat: 'thread', at: [x, y - l, d], sides: 4 });
      if (what === 0) k.ball(2.1, { mat: 'thread', at: [x, y - l - 1.8, d], seg: 10 }); else if (what === 1) { k.lathe([[0.5, 2.6], [1.2, 2.3], [1.6, 0.8], [2.3, 0]], shiny('#ffc23c', [x, y - l - 2.4, d], { sides: 12 })); k.ball(0.6, glow('#ffe9a0', [x, y - l - 2.5, d], { seg: 7 })); }
      else { k.ball(1.7, flat('#b8b4d8', [x, y - l - 1.6, d], { seg: 9, scale: [1, 1.5, 0.9] })); for (const e of [-1, 1]) k.ball(0.75, flat('#ff9cc6', [x + e * 1.2, y - l - 3.2, d], { seg: 7, scale: [1, 1, 0.4] })); }
    }
  });
}

/** Where the road stops and a leap begins, somebody has put up two poles. */
function brink(k: TrackKit, era: Era): void {
  const X = 29.4, Y = T.HILL.top, high = era === PARK ? 10.5 : 12.6; for (const q of [-1, 1]) k.cyl(0.5, high + 0.5, { mat: era === PARK ? 'timber' : 'bark', at: [X, Y - 0.5, -109 + q * 14.4], sides: 7 });
  S.bunting(k, [X, Y + high - 0.5, -94.6], [X, Y + high - 0.5, -123.4], era === PARK ? { count: 9, kind: 'cats' } : { count: 10, kind: 'fish', colors: ['#e8c89a', '#c8703c', '#8fa060'] });
  if (era === STONE) k.deco(() => k.group({ at: [X + 0.6, Y + 6.6, -109], rot: 90 }, () => { k.box(9.6, 3, 0.5, { mat: 'planks', at: [0, 0, 0] }); k.sign({ at: [0, 1.5, 0.3], size: [8.6, 2.4], text: 'SHH. TIPTOE', font: 'hand', fg: '#5a2a1a' }); for (const q of [-1, 1]) k.cyl(0.1, 2.6, { mat: 'bark', at: [q * 4, 3, 0], sides: 4 }); }));
}

export function parkAge(k: TrackKit): void { cloth(k, [{ p: [-12, 17.4, -94], w: 6.6 }, { p: [-20, 18.6, -94.4], w: 6.6 }, { p: [-28, 20.6, -95.2], w: 6.3 }, { p: [-37, 22.7, -96.3], w: 5.7 }, { p: [-46, 24.2, -97.9], w: 3.9 }, { p: [-53, 25, -99.4], w: 1.8 }, { p: [-60, 24.7, -101.3], w: 0.7 }], 0.4, 'blanket'); for (const [x, h] of [[-14, 18], [-30, 20.2]]) k.cyl(0.4, h, { mat: 'planks', at: [x, 3, -89.6], sides: 6 }); Pa.lake(k); Pa.bowl(k); Pa.concrete(k); Pa.wall(k); Pa.telescope(k); Pa.market(k, WAYS.park.market, (x, z) => x > 170 || z > 34, 7); Pa.underground(k); Pa.sunday(k); Pa.flowers(k); Pa.trees(k); Pa.town(k); stairs(k); brink(k, PARK); guards(k, PARK, [-88, 71], [-66, 66], 3); guards(k, PARK, [-47, 135], [-20, 137], 4, 7); windbreak(k); guards(k, PARK, [-116, -2], [-25, -2], 9); guards(k, PARK, [-28, 4], [-52, 20], 3); guards(k, PARK, [-97, -107], [-62, -116], 5, 11); guards(k, PARK, [-97, -90], [-104, -77], 3, 3.4); k.box(13, 7, 3, { mat: 'crown', tint: '#6cb050', at: [-47.6, ground(PARK, -47.6, -113) - 0.8, -112.6], rot: -41, round: 0.8, surf: 'slick' }); /* whoever comes down beside the dinosaur is shown past his leg */ }

/** Glass against the wind along the lake side of the pier: the swans leave from the other jetty. */
function windbreak(k: TrackKit): void {
  const side = [[-91.4, 73.4], [-95.2, 78.4], [-99.8, 98], [-97.6, 116]].map(([x, z]): { p: V3 } => ({ p: [x, 0.8, z] })); k.sweep(side, () => [[-0.15, 0.6], [-0.15, 6.4], [0.15, 6.4], [0.15, 0.6]], { mat: 'glass', tint: '#e8f8ff', step: 3, smooth: false, surf: 'slick', caps: true });
  for (const { pos: p } of k.curve(side, { step: 6.4 }).frames) k.cyl(0.24, 7.4, { mat: 'timber', at: [p.x, p.y - 0.8, p.z], sides: 6, solid: false });
}

const UP = new Vector3(0, 1, 0);
/** Two belts between three balustrades: a wide one for cats, and a narrow one for those who stand. */
function stairs(k: TrackKit): void {
  const [a, b] = STAIRS, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dz), L = Math.hypot(l, dy), yaw = Math.atan2(dx, dz) * 180 / Math.PI, tilt = -Math.atan2(dy, l) * 180 / Math.PI, v = 9;
  k.mat('steps', { tex: 'planks', color: '#8a8fa8', color2: '#4a4f6a', scale: 6, scroll: [0, v / 6] });
  k.group({ at: a, rot: [tilt, yaw, 0] }, () => {
    k.box(11, 1, L, { mat: 'steps', at: [0, -1, L / 2], surf: { type: 'road', push: [dx / L * v, dy / L * v, dz / L * v] } }); k.box(3, 1, L - 14, { mat: 'steps', at: [-8.5, -1, L / 2] });
    for (const [x, m] of [[6.1, 2], [-6.3, 2], [-10.6, 14]] as const) { const l0 = L - m; k.box(1.2, 2.2, l0, { mat: 'white', at: [x, -0.4, L / 2], surf: 'slick' }); k.box(1.5, 0.5, l0, { ...flat(INK, [x, 1.8, L / 2]), solid: false }); k.box(0.1, 0.4, l0, { ...glow('#ffd98a', [x + (x > 0 ? -0.62 : 0.62), 0.5, L / 2]), solid: false }); }
    k.box(18.6, 3, L - 10, { mat: 'shiny', tint: '#5a6a7a', at: [-2.2, -4.05, L / 2], surf: 'slick' });
    for (let i = 0; i < 5; i++) k.group({ at: [7, 3.4, 12 + i * 16], rot: -90 }, () => { k.box(5.4, 3.6, 0.3, flat('#3a3550', [0, -1.8, -0.2])); k.sign({ at: [0, 0, 0.02], size: [5, 3.2], text: ['STAND ON\nTHE RIGHT', 'CATS:\nANYWHERE', 'MIND THE\nTAIL', 'NO DOGS\n(CARRY THEM)', 'LOOK UP\n(SHINY)'][i], font: 'display', fg: '#fff4dc' }); });
  });
  const ride = L - 22, right = [-dz / l, dx / l]; for (let i = 0; i < 4; i++) k.mover(`rider${i}`, { solid: false, motion: here(PARK, (t, p, q) => { const s = 11 + (t * v + 200 + i * ride / 4) % ride, u = s / L; p.set(a[0] + dx * u + right[0] * 8.5, a[1] + dy * u + 0.1, a[2] + dz * u + right[1] * 8.5); q.setFromAxisAngle(UP, yaw / 57.2958); }), build: () => person(k, [0, 0, 0], anybody(i * 3 + 2, i % 2 ? { left: [1.2, 4.6, 1.2] } : {})) });
  for (const t of [0.26, 0.5, 0.74]) { const x = a[0] + dx * t, z = a[2] + dz * t, y = a[1] + dy * t - 4.4, y0 = ground(PARK, x, z) - 1; if (y > y0 + 1) k.cyl(2, y - y0, { mat: 'shiny', tint: '#5a6a7a', at: [x, y0, z], sides: 12 }); }
  k.zone('size', [(T.SCOPE.from[0] + T.SCOPE.to[0]) / 2, 55, (T.SCOPE.from[2] + T.SCOPE.to[2]) / 2], [18, 34, 62], { power: 0.5, rot: Math.atan2(T.SCOPE.to[0] - T.SCOPE.from[0], T.SCOPE.to[2] - T.SCOPE.from[2]) * 57.3 }); // whoever goes into a telescope by the wrong end gets small
}

export function stoneAgeBack(k: TrackKit, neck: F.Pipe): void {
  sleeper(k, neck); brink(k, STONE); St.cliff(k); St.volcano(k, FLOES); St.wheels(k, WAYS.stone.wheels); St.tar(k); St.cave(k); St.camp(k); St.tyrant(k); St.grazers(k); St.flyers(k, false); St.green(k); St.hiders(k); St.heights(k); guards(k, STONE, [118.6, 112.6], [75, 128], 8, 13); guards(k, STONE, [-117, -52], [-77, -60], 6, 10);
  k.tube([[-27, 28.4, -107], [-36, 27.4, -106.4], [-46, 28.6, -104.8], [-58, 29, -104.2], [-70, 28.2, -104]], 3, { mat: 'blanket', surf: 'slick', sides: 8, step: 5 });
  k.tube([[-27, 33, -107.6], [-36, 33.4, -106.8], [-46, 35.4, -105.2], [-58, 36.4, -104.4], [-68, 35.8, -104.2], [-78, 33, -103.4], [-89, 29.2, -100.8], [-108, 20.4, -92]], 3, { mat: 'blanket', surf: 'slick', sides: 9, step: 4 }); // his blanket is rolled up on the inside of the bend, where the grass looks nearer than it is
  k.tube([[-72, 27.6, -104.4], [-86.8, 25.4, -102.4], [-106, 18, -92.8], [-119.4, 10.8, -78.8], [-123.4, 6.6, -68.6]], 3, { mat: 'blanket', surf: 'slick', sides: 8, step: 5 }); // and on down the bend, below the other: between the two there was room for a cat
  const front = [[-40, 38.6, -109.2], [-46, 40, -108.3], [-58, 41, -107.6], [-68, 40.4, -107.3], [-78, 37.6, -106.6], [-86, 33.6, -104.6], [-93, 30.6, -102.2], [-100, 27, -99.4], [-107.8, 23.4, -95.3], [-121.9, 16.2, -80.6], [-126.4, 12, -69.4]].map((p): { p: V3 } => ({ p: p as V3 }));
  k.sweep(front, (f) => { const u = 1 - Math.min(1, f.s / 8); return [[-6.4, -9], [-7, -6.5], [-5.6, -3.4 - u * 0.4], [-3.3, -1.4 - u], [-0.1, -2 * u], [-0.1, -9], [-6.4, -9]]; }, { mat: 'blanket', step: 3, smooth: false, surf: 'slick', caps: true, only: 'collision' }); // and over them, down to the grass: whoever came flying over the front fell into the slot behind it, and on into a roll
  k.sweep(front, () => [[-0.2, -16], [-0.2, 0], [0.2, 0], [0.2, -16]], { mat: 'blanket', step: 3, smooth: false, surf: 'slick', caps: true, only: 'collision' }); // the front of the rolls, upright: round as they are, one could run along their tops
}

/** The one the front ran up. It has been a long day, and he has put his chin on the edge of the cliff. */
function sleeper(k: TrackKit, pipe: F.Pipe): void {
  const r = [1.6, 3, 4.6, 7, 9.8, 11.4, 9.6], spine: V3[] = LAPS.stone.tail.map(([x, z, y], i) => [x, (y ?? 0) - r[i] - 1.3, z] as V3); spine[0][1] = -1.9;
  longneck(k, { spine: [...spine, [-44, 23, -114]], r: [...r, 6.8], hide: { mat: 'hide' }, belly: { mat: 'hide', tint: '#fff0c0' }, legs: [[-86, 14, -101.5], [-86, 14, -121.5], [-55, 16, -102.6], [-55, 16, -125.4]], head: [4, 39.4, -111], headRot: [0, 88, 0], size: 1.18, drags: true });
  const pts = Array.from({ length: 22 }, (_, i) => { const q = pipe.at(1 + (pipe.length - 9) * (i / 21), 0, 0.16); return { p: q.at, up: q.up, w: 3.6 }; }); k.deco(() => k.road(pts, { mat: 'blanket', thick: 0.12, step: 1.6 }));
}
