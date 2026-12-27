// CIRQUE DU SOMMEIL, part 4: the show under the canvas. Three rings, the pyramid of sleepers, an elephant for four cats, the high wire, the paper hoop, the trapezes' nest, the cannon.
import { Quaternion, Vector3 } from 'three';
import type { CatLook, Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CATHEAD, STAR } from '../props/home.ts';
import { BLUE, CANNON, canvas, CREAM, CURTAIN_X, DECK, ELEPHANT, FLIGHT, GOLD, GREY, HOOP, INK, LANE_Z, NAVY, ORANGE, P, PINK, PLUM, POLES, RAD, RED, RING1, TEAL, TENT, TURN, WHITE, WIRE, Y, type XZ } from './circus_plan.ts';
import { spiral } from './circus_road.ts';

const XAXIS = new Vector3(1, 0, 0);
const star = (r: number): [number, number][] => STAR.map(([a, b]): [number, number] => [a * r, b * r]);

/** A tub of the kind elephants balance on: striped sides, gold rims, stars. */
export function tub(k: TrackKit, at: V3, r: number, h: number, c1: Hex, c2: Hex): void {
  k.cyl(r, h, P('gloss', c1, { at, sides: 32, surf: 'slick' })); const m = Math.max(8, Math.round(r * 0.9)) * 2;
  k.group({ at }, () => k.deco(() => {
    for (let i = 0; i < m; i += 2) { const a = (i / m) * 360; k.group({ rot: a }, () => k.quad([-r * 0.2 * (20 / m), 0.4, r + 0.06], [r * 0.2 * (20 / m), 0.4, r + 0.06], [r * 0.2 * (20 / m), h - 0.4, r + 0.06], [-r * 0.2 * (20 / m), h - 0.4, r + 0.06], P('paint', c2))); k.group({ rot: a + 360 / m }, () => k.extrude(star(Math.min(h * 0.24, r * 0.16)), 0.2, P('gloss', GOLD, { at: [0, h * 0.5, r - 0.02] }))); }
    k.torus(r, 0.34, P('gloss', GOLD, { at: [0, h - 0.1, 0], seg: 32, sides: 4 })); k.torus(r, 0.34, P('gloss', GOLD, { at: [0, 0.3, 0], seg: 32, sides: 4 }));
  }));
}

/** The low kerb of a ring, red with gold on top and a star every few steps. `from`..`to` in degrees, 0 = south, 90 = east. */
export function ringKerb(k: TrackKit, c: XZ, r: number, from = 0, to = 360): void {
  const m = Math.round((to - from) / 7.5), pts = Array.from({ length: m + 1 }, (_, i) => { const t = (from + ((to - from) * i) / m) * RAD; return { p: [c[0] + Math.sin(t) * r, 0, c[1] + Math.cos(t) * r] as V3 }; });
  k.sweep(pts, [[-1.1, 0], [-1, 1.5], [1, 1.5], [1.1, 0]], { mat: 'gloss', tint: RED, step: 3, surf: 'slick' }); k.sweep(pts, [[-1.25, 1.5], [-1.25, 1.95], [1.25, 1.95], [1.25, 1.5]], { mat: 'gloss', tint: GOLD, step: 3, solid: false, smooth: false });
}

/** What holds the wooden decks up: striped posts with braces between them, and a scalloped cloth under the edge. */
export function scaffold(k: TrackKit, x0: number, x1: number, z0: number, z1: number, y: number, o: { nx?: number; nz?: number; tone?: Hex; from?: number } = {}): void {
  const { nx = 2, nz = 2, tone = RED, from = 0 } = o, h = y - from; if (!k.hasProp('post')) { k.prop('post', () => { k.box(1, 1, 1, P('paint')); }); k.prop('scallop', () => { k.extrude([[-1.5, 0], [1.5, 0], [1.5, -1.3], [0.8, -2.1], [0, -2.4], [-0.8, -2.1], [-1.5, -1.3]], 0.14, P('paint')); }, { shadow: false }); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = x0 + 0.8 + ((x1 - x0 - 1.6) * i) / Math.max(1, nx - 1), z = z0 + 0.8 + ((z1 - z0 - 1.6) * j) / Math.max(1, nz - 1), m = Math.max(2, Math.round(h / 3)), d = (h - 0.6) / m; for (let q = 0; q < m; q++) k.place('post', { at: [x, from + q * d, z], scale: [1.3, d, 1.3], tint: q % 2 ? CREAM : tone, solid: false }); }
  const brace = (a: V3, b: V3): void => { k.tube([a, b], 0.22, P('gloss', GOLD, { solid: false, sides: 4, straight: true, step: 99 })); };
  for (const z of [z0 + 0.8, z1 - 0.8]) for (let i = 0; i + 1 < nx; i++) { const a = x0 + 0.8 + ((x1 - x0 - 1.6) * i) / (nx - 1), b = x0 + 0.8 + ((x1 - x0 - 1.6) * (i + 1)) / (nx - 1); brace([a, from + 1, z], [b, y - 2, z]); brace([b, from + 1, z], [a, y - 2, z]); }
  const row = (a: V3, b: V3, rot: number): void => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), m = Math.round(l / 3); for (let i = 0; i < m; i++) { const u = (i + 0.5) / m; k.place('scallop', { at: [a[0] + (b[0] - a[0]) * u, y - 1, a[2] + (b[2] - a[2]) * u], rot, scale: [l / m / 3, 1, 1], tint: i % 2 ? CREAM : tone, solid: false }); } };
  row([x0, 0, z1 + 0.05], [x1, 0, z1 + 0.05], 0); row([x0, 0, z0 - 0.2], [x1, 0, z0 - 0.2], 0); row([x0 - 0.2, 0, z0], [x0 - 0.2, 0, z1], 90); row([x1 + 0.05, 0, z0], [x1 + 0.05, 0, z1], 90);
}

/** A balustrade nobody bounces off: smooth, 1.7 high, with a gold rail. The points run along its foot. */
export function balustrade(k: TrackKit, pts: V3[], tone: Hex = RED): void {
  const L = pts.map((p) => ({ p })); k.sweep(L, [[-0.16, -0.5], [-0.16, 1.6], [0.16, 1.6], [0.16, -0.5]], { mat: 'gloss', tint: tone, step: 2.5, smooth: false, surf: 'slick' }); k.sweep(L, [[-0.34, 1.6], [-0.34, 1.95], [0.34, 1.95], [0.34, 1.6]], { mat: 'gloss', tint: GOLD, step: 2.5, smooth: false, solid: false });
}

/** Pennants on a string from a to b, `sag` deep in the middle. */
export function garland(k: TrackKit, a: V3, b: V3, sag: number, m: number): void {
  if (!k.hasProp('pennon')) k.prop('pennon', () => { k.extrude([[-0.62, 0], [0.62, 0], [0, -1.6]], 0.08, P('paint')); }, { shadow: false });
  const at = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u], rot = Math.atan2(-(b[2] - a[2]), b[0] - a[0]) / RAD, tones: Hex[] = [RED, GOLD, BLUE, WHITE, TEAL, PINK];
  k.deco(() => k.tube([at(0), at(0.25), at(0.5), at(0.75), at(1)], 0.07, P('paint', WHITE, { sides: 4 }))); for (let i = 0; i < m; i++) k.place('pennon', { at: at((i + 0.5) / m), rot, tint: tones[i % 6], solid: false });
}
/** Striped poles with a lamp on top through these points (their feet), and pennants from one to the next. */
export function festoon(k: TrackKit, feet: V3[], h: number, tone: Hex, m = 9): void {
  k.deco(() => { for (const [x, y, z] of feet) { k.cyl(0.3, h, P('stripe', tone, { at: [x, y, z], sides: 8 })); k.ball(0.75, P('glow', '#ffe9a0', { at: [x, y + h + 0.5, z], seg: 10 })); k.torus(0.5, 0.16, P('gloss', GOLD, { at: [x, y + h, z], seg: 12, sides: 5 })); } });
  for (let i = 0; i + 1 < feet.length; i++) { const [a, b] = [feet[i], feet[i + 1]]; garland(k, [a[0], a[1] + h - 0.2, a[2]], [b[0], b[1] + h - 0.2, b[2]], 1.5, m); }
}

/** A lion, as far as the public can tell. The mane is knitted, and so is the courage. */
export const LION: CatLook = { size: 1.12, chonk: 1.2, legs: 1, head: 1.14, ears: 0.8, earFold: 0, snout: 1.1, tail: 1.1, tailFluff: 0.5, fluff: 1, coat: { pattern: 'solid', base: '#eeb04e', second: '#c4682a', belly: '#c4682a', socks: '#f7cd84' }, eyes: { left: '#7fd06a', sleepy: 0.4 }, nose: '#8a4a3a', accessory: 'scarf', accessoryColor: '#b4501c' };
/** On tubs as high as the road, just outside its rail: one runs up past their noses. They sleep until the gala. */
export function lions(k: TrackKit): void {
  const [cx, cz] = RING1.at, up = (deg: number): number => 4 + ((Y.stage - 4.6) * deg) / 180, foot = (deg: number, r: number): XZ => [cx + Math.sin(deg * RAD) * r, cz + Math.cos(deg * RAD) * r];
  for (const [i, [deg, c]] of ([[62, BLUE], [100, PLUM], [138, TEAL]] as const).entries()) { const [x, z] = foot(deg, 45), h = up(deg) + 0.4; tub(k, [x, 0, z], 4.4, h, c, CREAM); k.star(`sleeper${i}`, LION, { at: [x, h, z], rot: deg - 120, scale: 3.5, act: (_t, q) => (q.finalT >= 0 ? 'dance' : i === 1 ? 'groom' : 'sleep') }); }
  const [sx, sz] = foot(73, 41.4); k.sign({ at: [sx, up(73) + 4, sz], rot: 73 - 125, size: [8.6, 3], text: 'LIONS\n(probably)', font: 'display', fg: INK, bg: CREAM, border: GOLD, shape: 'round' });
  festoon(k, [22, 43, 81, 119, 157].map((d): V3 => { const [x, z] = foot(d, 39.9); return [x, up(d), z]; }), 7.4, RED);
}

/** Sawdust inside the tent, three rings on it, and arms that fetch whoever falls off the show. */
export function tentFloor(k: TrackKit, arms = true): void {
  const a = TENT.axis, r = TENT.r - 0.6, out: [number, number][] = []; for (let i = 0; i <= 20; i++) { const t = (i / 20) * Math.PI; out.push([a + Math.sin(t) * r, -Math.cos(t) * r]); } for (let i = 0; i <= 20; i++) { const t = (i / 20) * Math.PI; out.push([-a - Math.sin(t) * r, Math.cos(t) * r]); }
  k.extrude(out, 0.4, { mat: 'floor', at: [0, -0.25, 0], rot: [-90, 0, 0] });
  ringKerb(k, RING1.at, 23.4, 175, 365); ringKerb(k, [-8, LANE_Z], 22); ringKerb(k, [TURN.at[0], 0], 24);
  if (arms) { k.blocker(143, 1, 90, { at: [-56.5, 0.1, -5], surf: 'kill' }); k.blocker(16, 1, 48, { at: [-136, 0.1, 0], surf: 'kill' }); k.blocker(75, 1, 36, { at: [52, 0.1, -41], surf: 'kill' }); k.blocker(48, 1, 60, { at: [38, 0.1, 4], surf: 'kill' }); }
}

/** Ring one: tubs on tubs, a sleeping cat on every free spot. It is an act, and it has been going on since Tuesday. */
export function pyramid(k: TrackKit): void {
  const [x, z] = RING1.at, tiers: [number, number, Hex, Hex][] = [[19, 8.5, BLUE, CREAM], [14, 8, RED, CREAM], [9.5, 7.5, TEAL, CREAM], [5.6, 6, PLUM, CREAM], [3, 4, RED, GOLD]]; let y = 0;
  tiers.forEach(([r, h, a, b], i) => { tub(k, [x, y, z], r, h, a, b); y += h; const next = tiers[i + 1]?.[0] ?? 0, at = (r + next) / 2, m = Math.floor((at * Math.PI * 2) / 5.6); if (next) for (let j = 0; j < m; j++) { const t = ((j + i * 0.4) / m) * Math.PI * 2; k.spectator([x + Math.sin(t) * at, y, z + Math.cos(t) * at], t / RAD, { pose: j % 5 === 2 ? 'loaf' : 'sleep' }); } });
  k.sign({ at: [x - 19.4, 4.2, z], rot: -90, size: [13, 3], text: 'DAY 5. DO NOT WAKE.', font: 'display', fg: INK, bg: CREAM, shape: 'round' });
}

/** Along both edges of the way up round ring one. */
export function spiralRails(k: TrackKit, /** where the outer rail has a gap */ open?: (p: V3) => boolean): void {
  const f = k.curve(spiral(), { step: 3 }).frames, side = (q: number): V3[] => f.filter((e) => e.pos.y > 0.5).map((e): V3 => [e.pos.x + e.right.x * q, e.pos.y, e.pos.z + e.right.z * q]);
  const outer = side(DECK + 0.2); if (open) { balustrade(k, outer.slice(0, outer.findIndex(open))); balustrade(k, outer.slice(outer.findLastIndex(open) + 1)); } else balustrade(k, outer); balustrade(k, side(-DECK - 0.2).slice(0, -5), BLUE);
  if (!k.hasProp('post')) scaffold(k, 40, 76, LANE_Z - 9, LANE_Z + 9, Y.stage, { nx: 3 });
  f.forEach((e, i) => { if (i % 5 || e.pos.y < 3) return; for (const q of [-1, 1]) { const m = Math.max(1, Math.round(e.pos.y / 3)), px = e.pos.x + e.right.x * q * 5.8, pz = e.pos.z + e.right.z * q * 5.8; for (let j = 0; j < m; j++) k.place('post', { at: [px, (j * (e.pos.y - 1)) / m, pz], scale: [1.1, (e.pos.y - 1) / m, 1.1], tint: j % 2 ? CREAM : q > 0 ? RED : BLUE, solid: false }); } });
}

/** An elephant, played by four cats. The road goes between their feet; the brave run up its trunk. */
export function elephant(k: TrackKit, /** nobody in it: it hangs there */ empty = false): void {
  const E = ELEPHANT, z = LANE_Z, y = Y.stage, cx = 54, suit = P('suit', GREY);
  // what one runs on: the trunk, the forehead, and the long blanket down the back
  const trunk: { p: V3; w: number }[] = [{ p: [E.tip + 1, y + 0.1, z - 4.6], w: 2.2 }, { p: [E.tip - 3, y + 1.6, z - 4.6], w: 2.3 }, { p: [76, y + 8.6, z - 3.6], w: 2.5 }, { p: [67, E.back - 1.7, z - 1.4], w: 3 }, { p: [E.head - 2, E.back, z - 1], w: 3.4 }];
  k.road(trunk, { mat: 'suit', tint: GREY, thick: 0.9, step: 1.5 }); k.road([{ p: [E.head - 1.5, E.back + 0.03, z - 1], w: 3.4 }, { p: [56, E.back, z - 0.3], w: 4.4 }, { p: [E.rump, E.back, z], w: 4.6 }], { mat: 'deck', tint: '#ff5d74', thick: 0.7, step: 2 });
  k.tube(trunk.map(({ p }): V3 => [p[0], p[1] - 2.3, p[2]]), (u) => 1.7 + u * 1.5, { ...suit, sides: 14, solid: false });
  for (let i = 1; i < 9; i++) { const x = E.tip - 1 - i * 2, slope = x > 76 ? -35 : -38; k.box(0.5, 0.12, 4.4 + i * 0.12, P('paint', '#8d86a6', { at: [x, trunkY(x) + 0.04, z - 4.6 + Math.max(0, E.tip - 3 - x) * 0.1], rot: [0, 0, slope], solid: false })); }
  k.group({ at: [cx, 0, z] }, () => k.deco(() => {
    k.ball(1, { ...suit, at: [-0.5, 28.2, 0], scale: [12.4, 4.9, 7.6], seg: 24 }); k.ball(1, { ...suit, at: [11.5, 27.2, -1], scale: [6.4, 5.3, 6.2], seg: 20 });
    // patches where it has been let out, buttons for eyes, and a smile somebody has embroidered
    for (const [x, py, q, c, a] of [[-5, 28, 1, RED, 12], [2, 26.4, 1, TEAL, -9], [-3, 27.6, -1, ORANGE, 8], [4.6, 29, -1, BLUE, -14]] as [number, number, number, Hex, number][]) { const zz = q * 7.6 * Math.sqrt(Math.max(0, 1 - ((x + 0.5) / 12.4) ** 2 - ((py - 28.2) / 4.9) ** 2)); k.box(3, 2.6, 0.3, P('dotty', c, { at: [x, py - 1.3, zz], rot: [q * -8, 0, a], round: 0.12 })); }
    for (const q of [-1, 1]) { k.group({ at: [16.2, 28.6, -1 + q * 3.6], rot: 90 - q * 32 }, () => { k.cyl(1.15, 0.4, P('gloss', WHITE, { rot: [90, 0, 0], sides: 18 })); k.cyl(0.75, 0.3, P('gloss', INK, { at: [0, 0, 0.35], rot: [90, 0, 0], sides: 16 })); k.box(1.5, 0.4, 0.3, P('paint', INK, { at: [0, 0.95, 0.4], rot: [0, 0, q * 14] })); });
      // ears of cardboard and cloth, on hinges
      k.group({ at: [9.4, 28.4, -1 + q * 5], rot: [0, q > 0 ? 62 : 118, 0] }, () => { const ear: [number, number][] = [[0, -3.4], [2.4, -5.6], [5.6, -5], [7.6, -1.6], [7.4, 2.4], [5, 5], [1.8, 5.2], [0, 3.6]]; k.extrude(ear, 0.5, P('suit', GREY)); for (const e of [-0.12, 0.42]) k.extrude(ear.map(([a, b]): [number, number] => [0.8 + a * 0.74, b * 0.74]), 0.2, P('paint', PINK, { at: [0, 0, e] })); });
      k.cone(0.7, 4.4, P('gloss', CREAM, { at: [17, 24.2, -1 + q * 2.9], rot: [0, 0, -118], sides: 10 })); }
    k.tube([[-12.6, 29, 0], [-14, 27, 0.4], [-13.6, 23.4, 0]], 0.3, { ...suit, sides: 6 }); k.ball(0.8, P('paint', INK, { at: [-13.6, 23, 0], seg: 8 }));
    // the legs of the suit, a little short
    for (const [x, q] of LEGS) k.lathe([[0, 9.4], [3.2, 9.4], [2.9, 7], [2.55, 5.2], [2.9, 4.6], [2.5, 4.4], [0, 5]], { ...suit, at: [x, 15.6, q * 6.4], sides: 16 });
  }));
  const who = ['biscuit', 'miso', 'domino', 'void'] as const; if (!empty) LEGS.forEach(([x, q], i) => k.star(`leg${i}`, who[i], { at: [cx + x, y, z + q * 6.4], rot: 90, scale: 3, act: 'stand', mood: 'happy' }));
  // a saddle cloth over the sides
  for (const q of [-1, 1]) { k.cloth([46.5, E.back - 0.1, z + q * 4.4], [59, E.back - 0.1, z + q * 4.2], [59, 26.4, z + q * 8], [46.5, 26.4, z + q * 8], { mat: 'sheen', tint: RED, folds: 0.8, wave: 0.14, seg: 8, solid: false }); k.sign({ at: [53, 28.6, z + q * 7.7], rot: q > 0 ? [-26, 0, 0] : [-26, 180, 0], size: [8, 1.9], text: empty ? 'DRY CLEAN ONLY' : 'REAL ELEPHANT', font: 'display', fg: '#ffe08a' }); }
}
const LEGS: [number, number][] = [[-7.5, -1], [-7.5, 1], [7, -1], [7, 1]];
const trunkY = (x: number): number => { const y = Y.stage; return x > 86 ? y + 1.6 - (x - 86) * 0.375 : x > 76 ? y + 1.6 + (86 - x) * 0.7 : y + 8.6 + (76 - x) * 0.79; };

/** The curtain one climbs, the two platforms of the wire, and the nets. */
export function wireAct(k: TrackKit, /** one comes from the west, at night */ back = false): void {
  const z = LANE_Z, y = Y.wire; scaffold(k, 23, CURTAIN_X - 1, z - 10, z + 18, y, { nz: 3 }); scaffold(k, HOOP.edge, WIRE.x1, z - 9, z + 18, y, { nz: 3, tone: BLUE }); scaffold(k, 37, 79, z - 10, z + 10, Y.stage, { nx: 4 });
  // up the ladder: painted on, and scratched at by everybody who has been here before
  if (!back) for (const [i, h] of [19.5, 25, 30.5].entries()) k.extrude([[-3.4, -1.6], [0, 1], [3.4, -1.6], [3.4, 0.4], [0, 3], [-3.4, 0.4]], 0.1, P('paint', i % 2 ? CREAM : RED, { at: [CURTAIN_X + 0.36, h, z], rot: 90, solid: false }));
  k.deco(() => { for (const q of [-1, 1]) { k.cloth([CURTAIN_X + 0.7, y + 1, z + q * 10.2], [CURTAIN_X + 0.7, y + 1, z + q * 6.6], [CURTAIN_X + 1.4, Y.stage, z + q * 8.6], [CURTAIN_X + 1.4, Y.stage, z + q * 11], { mat: 'sheen', tint: '#c21f3f', folds: 2, wave: 0.6, seg: 9 }); k.ball(0.9, P('gloss', GOLD, { at: [CURTAIN_X + 0.8, y + 1.4, z + q * 10.4], seg: 12 })); } });
  for (const [a, b] of [[CURTAIN_X, WIRE.x1 + 0.5], [HOOP.edge, HOOP.land]]) { const m = (a + b) / 2, w = a - b; k.blocker(w, 0.6, 36, { at: [m, Y.net - 0.6, z], surf: { type: 'bounce', power: 45 } }); k.quad([b, Y.net, z + 18], [a, Y.net, z + 18], [a, Y.net, z - 18], [b, Y.net, z - 18], { mat: 'net', tint: WHITE, solid: false }); for (const q of [-18, 18]) k.tube([[b, Y.net, z + q], [m, Y.net - 0.7, z + q], [a, Y.net, z + q]], 0.3, P('gloss', GOLD, { solid: false, sides: 6 })); }
  for (const [x, h, w] of [[WIRE.x1 + 0.2, y, 27], [HOOP.land + 0.3, Y.west, 18]]) k.box(0.8, h - Y.net + 0.94, w, { mat: 'sisal', at: [x, Y.net - 1, x > -50 ? z + 4.5 : z] });
  balustrade(k, [[34, y, z - 9.8], [24, y, z - 9.8]]); balustrade(k, [[24, y, z + 17.8], [34, y, z + 17.8]]); balustrade(k, [[WIRE.x1 - 1.5, y, z - 8.8], [HOOP.edge + 1, y, z - 8.8]], BLUE);
  if (!back) { k.sign({ at: [CURTAIN_X + 1, y + 3.4, z], rot: 90, size: [15, 3], text: 'CLAWS OUT, PLEASE', font: 'display', fg: INK, bg: GOLD, shape: 'round', double: true }); k.sign({ at: [WIRE.x1 - 0.6, y - 3.2, z], rot: 90, size: [16, 2.6], text: 'DON\'T LOOK DOWN', font: 'display', fg: CREAM, bg: BLUE, shape: 'round' });
  k.sign({ at: [WIRE.x0 - 0.2, y + 5.4, WIRE.far], rot: 90, size: [6, 2], text: 'TRAPEZE', font: 'display', fg: CREAM, bg: BLUE, border: GOLD, shape: 'round' }); k.deco(() => k.box(0.4, 4.6, 0.4, P('gloss', GOLD, { at: [WIRE.x0 + 0.4, y, WIRE.far + 3.4] }))); k.deco(() => k.box(0.4, 0.4, 7, P('gloss', GOLD, { at: [WIRE.x0 + 0.4, y + 4.4, WIRE.far + 0.2] }))); }
  unicyclist(k, !back);
}

/** He has been practising. He is on the outermost wire, all day, there and back, with an umbrella. */
function unicyclist(k: TrackKit, rider: boolean): void {
  const z = LANE_Z - 3 * WIRE.gap + 0.4, y = Y.wire - 0.1, m = (WIRE.x0 + WIRE.x1) / 2, half = (WIRE.x0 - WIRE.x1) / 2 - 3; k.tube([[WIRE.x0, y, z], [m, y - 0.6, z], [WIRE.x1, y, z]], 0.12, P('paint', CREAM, { solid: false, sides: 5 }));
  const place = (t: number): number => Math.sin(t * 0.42) * half;
  k.mover('unicycle', { solid: false, motion: (t, p, q) => { const u = place(t); p.set(m + u, y - 0.55 * (1 - (u / (half + 3)) ** 2), z); q.setFromAxisAngle(XAXIS as never, Math.sin(t * 3.1) * 0.12); }, build: () => {
    k.torus(1.5, 0.16, P('gloss', INK, { at: [0, 1.6, 0], rot: [90, 0, 0], seg: 24, sides: 6 })); for (let i = 0; i < 4; i++) k.box(0.07, 2.9, 0.07, P('gloss', GOLD, { at: [0, 1.6, 0], rot: [0, 0, i * 45] })); k.box(0.24, 2.6, 0.24, P('gloss', RED, { at: [0, 1.7, 0.3] })); k.ball(0.6, P('gloss', INK, { at: [0, 4.3, 0], scale: [1.3, 0.5, 0.8], seg: 10 }));
    k.tube([[0.9, 5.6, 1.2], [1.1, 9.4, 1.4]], 0.08, P('gloss', WHITE, { sides: 5 })); k.cone(2.7, 1.3, P('paint', ORANGE, { at: [1.1, 8.8, 1.4], sides: 8 })); if (rider) k.star('cyclist', 'clown2', { at: [0, 4.4, 0], rot: 90, scale: 1.7, act: 'sit', mood: 'panic' });
  } });
}

/** A hoop of paper that is never whole for long. One goes through it along the local z axis. */
function tornHoop(k: TrackKit, r: number): void {
    k.torus(r, 0.55, P('gloss', RED, { rot: [90, 0, 0], seg: 40, sides: 8 })); k.torus(r + 0.7, 0.24, P('gloss', GOLD, { rot: [90, 0, 0], seg: 32, sides: 4 }));
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, in0 = r - 1.7 - ((i * 7) % 5) * 0.32, w = 0.17; k.quad([Math.cos(a - w) * r, Math.sin(a - w) * r, 0], [Math.cos(a + w) * r, Math.sin(a + w) * r, 0], [Math.cos(a + 0.08) * in0, Math.sin(a + 0.08) * in0, 0.9 * (i % 2 ? 1 : 0.4)], [Math.cos(a + 0.06) * in0, Math.sin(a + 0.06) * in0, 0.9 * (i % 2 ? 1 : 0.4)], P('sheen', i % 2 ? WHITE : '#ffe08a')); k.ball(0.34, P('glow', '#ffe9a0', { at: [Math.cos(a) * (r + 0.7), Math.sin(a) * (r + 0.7), 0.4], seg: 6 })); }
}
/** Gala only: flames of crepe paper all round a hoop, turning. */
function blaze(k: TrackKit, name: string, at: V3, r: number): void {
  const face = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2), axis = new Vector3(0, 0, 1), roll = new Quaternion(), m = Math.round(r * 2.4);
  k.mover(name, { solid: false, castShadow: false, motion: (t, p, q, c) => { p.set(at[0], c.finalT < 0 ? -400 : at[1], at[2]); q.copy(face).multiply(roll.setFromAxisAngle(axis, t * 0.9)); }, build: () => { for (let i = 0; i < m; i++) { const s = i % 2 ? 0.8 : 1.15; k.group({ rot: [0, 0, (i / m) * 360] }, () => { k.extrude([[-0.9, 0], [0.9, 0], [1.1, 0.9], [0.5, 1.9], [0.7, 3.1], [-0.4, 2.1], [-1, 1.1]].map(([a, b]): XZ => [a * s, r + 0.7 + b * s]), 0.16, P('glow', i % 2 ? GOLD : ORANGE)); }); } } });
}
/** The three hoops of the cannon's flight, hung from the canvas. */
export function flightHoops(k: TrackKit): void {
  for (const [i, [node, r]] of ([[1, 7], [2, 5.8], [4, 5.6]] as const).entries()) { const [x, y, z] = FLIGHT[node]; k.group({ at: [x, y, z], rot: 90 }, () => k.deco(() => tornHoop(k, r))); k.deco(() => { for (const q of [-1, 1]) k.tube([[x, y + r * 0.75, z + q * r * 0.75], [x, canvas(x, z + q * (r + 1)) - 0.3, z + q * (r + 1)]], 0.14, P('paint', CREAM, { sides: 5, straight: true })); }); blaze(k, `blaze${i}`, [x, y, z], r); }
}

/** The ramp, and the hoop behind it. */
export function paperHoop(k: TrackKit): void {
  const x = -60.5, y = 43.2, z = LANE_Z, r = 7.6; blaze(k, 'blaze', [x, y, z], r); k.group({ at: [x, y, z], rot: 90 }, () => k.deco(() => {
    tornHoop(k, r);
    for (const q of [-1, 1]) k.tube([[q * (r + 0.7), 0, 0], [q * (r + 1), -y + Y.net + 5, 0], [q * (r + 3), -y + Y.net, 0]], 0.35, P('gloss', GOLD, { sides: 6 }));
  }));
  k.zone('trigger', [x, y, z], [2.5, 16, 16], { name: 'sfx:crowd' });
}

/** The deck round the last pole, the band on it, and the cannon at its end. */
export function westDeck(k: TrackKit, /** no cannon, no band, nobody in the queue, and no arrows */ back = false): void {
  const [cx] = TURN.at, y = Y.west, rim: V3[] = []; for (let i = 0; i <= 18; i++) { const t = (180 + (i / 18) * 180) * RAD; rim.push([cx - 2 + Math.sin(t) * 24.4, y + bank(180 + i * 10), Math.cos(t) * 24.4]); } banked(k); balustrade(k, [[HOOP.land - 1, y, -24.6], [cx, y, -24.6], ...rim.slice(1, -1), [cx, y, 24.6], [CANNON.x + 2, y, 24.6]], BLUE);
  scaffold(k, cx - 2, HOOP.land, -25, -7, y, { nx: 3, tone: BLUE }); scaffold(k, cx - 2, CANNON.x + 14, 7, 25, y, { nx: 3, tone: BLUE }); for (let i = 1; i < 6; i++) { const t = (180 + i * 30) * RAD, m = 11; for (let j = 0; j < m; j++) k.place('post', { at: [cx + Math.sin(t) * 23, (j * (y - 1.2)) / m, Math.cos(t) * 23], scale: [1.4, (y - 1.2) / m, 1.4], tint: j % 2 ? CREAM : BLUE, solid: false }); }
  balustrade(k, [[HOOP.land - 1, y, -6.8], [-83, y, -6.8]], RED); balustrade(k, [[-83, y, 6.8], [CANNON.x + 12, y, 6.8]], RED); 
  if (!back) queue(k);
  // arrows painted on the boards show which way round
  if (!back) k.deco(() => { for (let i = 0; i < 7; i++) { const t = (195 + i * 25) * RAD; k.extrude([[-1.7, -1.6], [0, -1.6], [1.8, 0], [0, 1.6], [-1.7, 1.6], [-0.2, 0]], 0.06, P('paint', i % 2 ? RED : BLUE, { at: [cx + Math.sin(t) * TURN.r, y + 0.03, Math.cos(t) * TURN.r], rot: [-90, t / RAD, 0] })); } });
  // the bandstand fills the inside of the bend: nobody saves the way round it
  const bx = (cx - 83) / 2, bw = -83 - cx, bh = 4.4; k.box(bw, bh, 13.6, P('gloss', RED, { at: [bx, y, 0], surf: 'slick' })); k.cyl(back ? 6.7 : 6.8, bh, P('gloss', RED, { at: [cx, back ? y - 0.06 : y, 0], sides: 28, surf: 'slick' })); k.box(bw + 0.3, 0.3, 14.2, { mat: 'deck', at: [bx + 0.15, y + bh, 0] }); k.cyl(7.1, 0.3, { mat: 'deck', at: [cx, y + bh - 0.05, 0], sides: 28 });
  k.deco(() => { for (const q of [-1, 1]) for (let i = 0; i < 4; i++) k.extrude(star(1.1), 0.14, P('gloss', i % 2 ? CREAM : GOLD, { at: [-85 - i * 3.6, y + 2.1, q * 6.84], rot: [0, q > 0 ? 0 : 180, 0] })); for (let i = 0; i < 5; i++) { const t = (210 + i * 30) * RAD; k.extrude(star(1.1), 0.14, P('gloss', i % 2 ? GOLD : CREAM, { at: [cx + Math.sin(t) * 6.84, y + 2.1, Math.cos(t) * 6.84], rot: t / RAD })); } });
  if (!back) { k.star('drummer', 'bjorn', { at: [-86, y + bh + 0.3, -2.6], rot: 110, scale: 1.8, act: 'dance' }); k.star('trombone', 'loaf', { at: [-86.6, y + bh + 0.3, 2.8], rot: 70, scale: 1.8, act: 'sing' }); k.spectator([-92, y + bh + 0.3, 4], 20, { pose: 'sleep' }); }
  // the big drum of the band: whoever misses the trapeze comes down on it, and is sent up to the deck with a boom
  k.cyl(6.6, 5, P('gloss', RED, { at: [-76, y - 9, 0], sides: 36, surf: 'slick' })); k.cyl(6.4, 0.4, P('gloss', CREAM, { at: [-76, y - 4.2, 0], sides: 36, surf: { type: 'bounce', power: 48 } })); k.blocker(14, 0.4, 13.4, { at: [-76, y - 4.3, 0], surf: { type: 'bounce', power: 48 } }); k.deco(() => { for (const h of [-9, -4]) k.torus(6.7, 0.35, P('gloss', GOLD, { at: [-76, y + h, 0], seg: 32, sides: 4 })); k.extrude(CATHEAD.map(([a, b]): [number, number] => [a * 3.2, b * 3.2]), 0.1, P('paint', '#ff9fb4', { at: [-76, y - 3.78, 0], rot: [-90, 90, 0] })); });
  if (back) return; k.sign({ at: [cx + 29.2, y - 2.4, 0], rot: 90, size: [11, 2.4], text: 'LULLABIES ONLY', font: 'hand', fg: INK, bg: CREAM, shape: 'round' });
  cannon(k); nest(k);
}

/** How high the outer edge of the bend round the band is raised, `deg` round it: like the wall of death, so that nobody runs head on into the rail who comes out of the hoop too fast. */
const bank = (deg: number): number => 2.3 * Math.min(1, Math.max(0, Math.min((deg - 200) / 35, (345 - deg) / 30)));
function banked(k: TrackKit): void {
  const at = (deg: number, r: number, h: number): V3 => [TURN.at[0] - 2 + Math.sin(deg * RAD) * r, Y.west + h, Math.cos(deg * RAD) * r];
  for (let d = 200; d < 345; d += 5) { const e = d + 5, [p, q] = [bank(d), bank(e)]; k.quad(at(d, 20.6, 0.01), at(d, 24.5, p), at(e, 24.5, q), at(e, 20.6, 0.01), { mat: 'deck', tint: '#ffd25a' }); k.quad(at(e, 24.6, -1), at(e, 24.6, q), at(d, 24.6, p), at(d, 24.6, -1), { mat: 'gloss', tint: BLUE, solid: false }); }
}

/** Those who are next. They have been next since the matinee of last week. */
function queue(k: TrackKit): void {
  const y = Y.west, on = (deg: number, r = 24.4): XZ => [TURN.at[0] - 2 + Math.sin(deg * RAD) * r, Math.cos(deg * RAD) * r], pilot = (base: Hex, second: Hex, eye: Hex, chonk: number): CatLook => ({ size: 1, chonk, legs: 1, head: 1.05, ears: 1, earFold: 0, snout: 1, tail: 1, tailFluff: 0.6, fluff: 0.3, coat: { pattern: 'tuxedo', base, second, belly: second }, eyes: { left: eye }, nose: '#ff9fb4', accessory: 'goggles', accessoryColor: '#e2324c', accessoryColor2: '#ffc83a' });
  festoon(k, [196, 226, 256, 286, 316, 344].map((d): V3 => { const [x, z] = on(d); return [x, y, z]; }), 10.4, BLUE, 7);
  for (const [i, [d, look, act]] of ([[218, pilot('#8d8fae', '#fff8ee', '#ffd23f', 1.3), 'sleep'], [264, pilot('#c98a52', '#fff3dc', '#7fd0ff', 0.9), 'wave']] as const).entries()) { const [x, z] = on(d); k.star(`next${i}`, look, { at: [x, y + 1.95 + bank(d), z], rot: d + 180 - 30, scale: 2.4, act }); }
  for (const [d, text, w] of [[241, 'CANNON', 10], [301, 'STILL CANNON', 12], [332, 'think of fish', 8]] as const) { const [x, z] = on(d, 24.8); k.sign({ at: [x, y + 6.2, z], rot: d + 180, size: [w, 2.6], text, font: d === 332 ? 'hand' : 'display', fg: d === 332 ? INK : CREAM, bg: d === 332 ? CREAM : d === 241 ? RED : BLUE, border: GOLD, shape: 'round' }); }
}

/** Open at the back, open at the front, and very short in the middle. */
export function cannon(k: TrackKit, words = ['THIS WAY OUT', 'tuck your tail in'], gunner = true): void {
  const { x, z } = CANNON, y = Y.west, up = Math.atan2(FLIGHT[1][1] - FLIGHT[0][1], FLIGHT[1][0] - FLIGHT[0][0]) / RAD;
  k.group({ at: [x + 6, y + 5.4, z], rot: [0, 0, up - 90] }, () => k.deco(() => {
    k.lathe([[6.2, -7.4], [6.9, -6.6], [6.9, -5.6], [6, -5], [5.6, 6], [5.4, 11], [6.2, 11.4], [6.2, 12.6], [5.2, 12.8]], P('gloss', '#3557b8', { sides: 30 })); k.lathe([[5.2, 12.8], [4.9, 6], [5.4, -5], [6.2, -7.4]], P('sheen', NAVY, { sides: 30 }));
    for (const [r, h] of [[6.35, -4.2], [6.05, 1], [5.85, 7]]) k.torus(r, 0.42, P('gloss', GOLD, { at: [0, h, 0], seg: 36, sides: 8 })); for (let i = 0; i < 8; i++) k.group({ rot: i * 45 + 22 }, () => k.extrude(star(1.3), 0.3, P('gloss', GOLD, { at: [0, 4, 5.55] })));
  }));
  k.deco(() => { for (const q of [-1, 1]) { k.cyl(4.4, 1.2, P('gloss', RED, { at: [x + 6, y + 4.4, z + q * 7.2 - (q > 0 ? 0 : 1.2) + 0], rot: [90, 0, 0], sides: 26 })); k.torus(4.4, 0.4, P('gloss', GOLD, { at: [x + 6, y + 4.4, z + q * 7.8], rot: [90, 0, 0], seg: 30, sides: 6 })); for (let i = 0; i < 4; i++) k.box(0.7, 8.2, 0.3, P('gloss', CREAM, { at: [x + 6, y + 4.4, z + q * 8.6], rot: [0, 0, i * 45] })); } });
  k.sign({ at: [x - 1, y + 14.6, z], rot: -90, size: [15, 3.2], text: words[0], font: 'display', fg: INK, bg: GOLD, shape: 'round' }); k.sign({ at: [x - 1, y + 12, z], rot: -90, size: [11, 1.6], text: words[1], font: 'hand', fg: CREAM, bg: RED, shape: 'round' });
  if (gunner) k.star('gunner', 'clown1', { at: [x - 1.5, y, z + 8], rot: -120, scale: 1.9, act: 'point' }); k.zone('trigger', [x + 1.5, y + 4, z], [2, 9, 15], { name: 'sfx:cannon' });
}

/** Up under the canvas: a round platform like the top of a mast, and the pole one leaves the tent by. */
export function nest(k: TrackKit): void {
  const [px] = POLES[3], y = Y.nest, c = Y.crown; k.cyl(11, 1, { mat: 'deck', at: [px + 1, y - 1, 0], sides: 36 }); k.deco(() => { k.torus(11, 0.5, P('gloss', GOLD, { at: [px + 1, y - 0.5, 0], seg: 44, sides: 8 })); k.cyl(4.2, 4, P('gloss', RED, { at: [px + 1, y - 5, 0], r2: 10.6, sides: 30 })); });
  // flat, not round: round a post fast cats run in circles until somebody fetches them
  k.cyl(2.2, c - y - 0.8, { mat: 'slick', tint: RED, at: [px - 1.4, y, 0], sides: 16 }); k.box(3, c - y, 12, { mat: 'sisal', at: [px + 1.5, y, 0] }); for (const q of [-1, 1]) k.box(3.3, c - y - 0.6, 0.5, P('gloss', GOLD, { at: [px + 1.5, y, q * 6.2], surf: 'slick' })); k.box(10, 0.8, 12, { mat: 'deck', at: [px - 5, c - 0.8, 0] }); const rim: V3[] = []; for (let i = 0; i <= 14; i++) { const t = (118 + i * 21.7) * RAD; if (Math.sin(t) < 0.62) rim.push([px + 1 + Math.sin(t) * 10.6, y, Math.cos(t) * 10.6]); } balustrade(k, rim, PLUM);
  // rails to both sides of it: whoever ran past the board went round behind it, and round again
  for (const q of [-1, 1]) { balustrade(k, [[px + 2.8, y, q * 6.4], [px + 5.6, y, q * 9.6]], PLUM); k.blocker(5, 9, 0.6, { at: [px + 4.2, y, q * 8], rot: q * -49, surf: 'slick' }); }
  k.sign({ at: [px + 3.4, y + 8, 0], rot: 90, size: [6.4, 2], text: 'ROOF', font: 'display', fg: INK, bg: GOLD, shape: 'arrow' }); k.extrude(CATHEAD.map(([a, b]): [number, number] => [a * 1.3, b * 1.3]), 0.3, P('gloss', GOLD, { at: [px + 3.1, y + 12, 0], rot: 90, solid: false }));
}
