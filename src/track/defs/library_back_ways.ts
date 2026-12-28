// Late Returns, part 3: the other ways home, and what moves along them. The dictionary, the stairlift, the mice's street, the drawers, the returns belt, and the trolleys of the last lap.
import type { RouteNode, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { BINDINGS, BRASS, CREAM, GOLD, INK, IRON, PAPER, RED, WINE, gloss, matte, metal, notice, railing, runner, slab, vec } from './library_hall.ts';
import { DESK, GAL, TABLE, TOPS, Walk } from './library_plan.ts';
import type { Step } from './library_plan.ts';
import { ATLAS, CART, CARTS, FLING } from './library_back_plan.ts';
import { tome } from './library_things.ts';
import { BANISTER } from './library_ways.ts';

const RAD = Math.PI / 180, clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x), frac = (x: number): number => x - Math.floor(x);

// --------------------------------------------------------------------------------------------- A to Z

/** The dictionary lies across a rolled-up newspaper. Its high end waits for somebody heavy; its low end carries the other twenty-five volumes. */
export function dictionary(k: TrackKit): void {
  const [x, , z] = ATLAS, w = 7.4, L = 17, h = 3.6, tilt = Math.asin(h / L) / RAD;
  k.group({ at: [x + 4, 0, z] }, () => { k.extrude([[-L / 2, 0], [L / 2, 0], [L / 2, 1], [-L / 2, h]], w, { mat: 'paint', only: 'collision', surf: { type: 'road', foot: 'paper' } }); });
  // it never lies quite still: the books on the far end are settling
  k.mover('dictionary', { solid: false, motion: (t, p, q) => { const a = (-tilt + 1.1 * Math.max(0, Math.sin(t * 3.1)) * Math.sin(t * 17) * 0.5) * RAD * 0.5; p.set(x + 4, h / 2 + 0.5, z); q.set(0, 0, Math.sin(a), Math.cos(a)); }, build: () => {
    for (const y of [-0.5, 0.35]) k.box(L, 0.35, w, gloss('#a83a3c', [0, y, 0], { id: 0.35 })); k.box(L - 0.8, 0.6, w - 0.9, matte('#f4e3bd', [0, -0.2, 0])); for (const q of [-1, 1]) k.box(L - 1.4, 0.05, 0.25, metal(GOLD, [0, 0.7, q * (w / 2 - 0.6)]));
    k.cyl(2.9, 0.05, matte(GOLD, [-5.2, 0.7, 0], { sides: 26 })); k.cyl(2.5, 0.06, matte(WINE, [-5.2, 0.71, 0], { sides: 26 })); k.sign({ at: [-5.2, 0.8, 0], rot: [-90, -90, 0], size: [3.6, 3.6], icon: 'paw', fg: GOLD }); k.sign({ at: [1.6, 0.74, 0], rot: [-90, -90, 0], size: [6, 5], text: 'A to Z', fg: GOLD, font: 'serif' });
    let y = 0.7; for (let i = 0; i < 4; i++) { tome(k, [6.2 + (i % 2) * 0.3, y, 0], 4 - i * 0.3, w - 1 - i * 0.7, 1.1, BINDINGS[(i * 3 + 3) % BINDINGS.length], { solid: false, rot: i * 7 - 8 }); y += 1.1; }
  } });
  k.box(4, 5.4, w - 1, { mat: 'paint', only: 'collision', at: [x + 10.4, 0, z], surf: 'slick' }); k.deco(() => k.cyl(1.2, w + 1, matte('#cfc7b8', [x + 4, 1, z - (w + 1) / 2], { rot: [90, 0, 0], sides: 14 })));
  k.zone('cannon', [x - 1.4, h + 1.4, z], [7.6, 3.2, w + 1.6], { path: FLING, power: 1.2 }); k.zone('cannon', [x - 5.6, 2.2, z], [2.4, 5.4, w + 0.6], { path: [[x - 5.4, h + 1.8, z], ...FLING], power: 1.2 }); // who pounces late and gets hold of the edge only, goes as well
  notice(k, [x - 14.6, 8, z - 3], -42, 'DO NOT POUNCE\nON A', [7, 3.8], { post: 5.7, back: 'NOR ON Z' });
}

/** The window cleaner's plank, from the balcony past the glass of the quiet room to the landing of the stairs. */
const PLANK: Step[] = [[29, -31], [38, -32], [50, -34.6], [70, -35.8], [86, -33.6], [98, -27], [107, -18.6], [113.5, -12]].map(([x, z]) => ({ p: [x, GAL, z] as V3, w: 3.4 }));
export function plank(k: TrackKit): void {
  slab(k, [[30, -24.8], [38, -25.2], [47, -28.6], [54, -31.6], [54, -36], [30, -36]], GAL - 2, 1.98, { mat: 'parquet', world: true, id: 0.34 }); railing(k, [[30.2, GAL, -25.1], [38, GAL, -25.6], [46.6, GAL, -28.9], [53.4, GAL, -31.8]], {});
  k.road(PLANK, { mat: 'planks', side: 'panel', thick: 0.7, step: 2 }); runner(k, PLANK, { mat: 'green3', w: 3, lift: 0.08 });
  const edge = (x: number): V3[] => k.curve(PLANK, { step: 2 }).frames.slice(x > 0 ? 13 : 4, -4).map((f): V3 => { const l = Math.hypot(f.right.x, f.right.z); return [f.pos.x + (f.right.x / l) * x, GAL, f.pos.z + (f.right.z / l) * x]; }); railing(k, edge(3.5), { iron: true, post: IRON, wood: BRASS, h: 2 }); railing(k, edge(-3.5), { iron: true, post: IRON, wood: BRASS, h: 2 });
  k.deco(() => { for (const i of [1, 3, 4, 5]) for (const q of [-3.5, 3.5]) { const [x, , z] = PLANK[i].p; k.cyl(0.13, 38, metal(BRASS, [x, GAL + 2, z + q], { sides: 4 })); } });
}

// ------------------------------------------------------------------------------------------- the returns belt

/** The issue desk works in the other direction tonight: a belt that takes whatever is put on it to the door. */
export function belt(k: TrackKit): void {
  const y = DESK, z = 15, w = 7.6; k.mat('belt', { color: '#3d4a66', scale: 1, foot: 'cloth', scroll: [0, 9], glsl: `float c = abs(fract((uv.y - abs(uv.x)*.8)/3.2) - .5); float e = fwidth(uv.y)/3.2 + .01; albedo = mix(albedo, ${vec('#5f7196')}, smoothstep(.30 - e, .30 + e, c)); albedo *= 1. - .3*smoothstep(3.3, 3.7, abs(uv.x));` });
  k.box(41, 0.14, w, { mat: 'belt', at: [28, y, z], uvRot: 90, surf: { type: 'road', foot: 'cloth', push: [-17, 0, 0] } }); k.deco(() => { for (const q of [-1, 1]) { k.box(41.6, 0.5, 0.5, metal(BRASS, [28, y, z + q * (w / 2 + 0.3)])); } for (const x of [7.6, 48.4]) k.cyl(0.55, w, metal(IRON, [x, y - 0.3, z - w / 2], { rot: [90, 0, 0], sides: 12 })); });
  // the way up: somebody has leaned a big one against the desk's end
  const x0 = 68, x1 = 54, h = 5.6, d = 9.6, L = x0 - x1; k.wedge(d, h, L, { mat: 'cover', only: 'collision', at: [(x0 + x1) / 2, 0, z], rot: -90, surf: { type: 'ramp', foot: 'paper' } });
  k.deco(() => { k.group({ at: [(x0 + x1) / 2, h / 2, z], rot: [0, 0, -Math.atan2(h, L) / RAD] }, () => { const l = Math.hypot(L, h); k.box(l, 0.35, d, gloss('#8e2f45', [0, -0.35, 0], { id: 0.35 })); k.box(l - 0.9, 0.9, d - 1, matte('#f4e3bd', [0, -1.2, 0])); for (const q of [-1, 1]) k.box(l - 1, 0.05, 0.3, metal(GOLD, [0, 0, q * (d / 2 - 0.7)])); k.sign({ at: [0.4, 0.12, 0], rot: [-90, 90, 0], size: [7.8, 7], text: 'GREAT\nEXPECTORATIONS', fg: GOLD, font: 'serif' }); });
    for (let i = 0; i < 4; i++) tome(k, [55 - (i % 2) * 0.5, i * 1.1, z], 5 - i * 0.4, 9 - i * 0.6, 1.1, BINDINGS[(i * 3 + 2) % BINDINGS.length], { solid: false, rot: 180 }); });
  notice(k, [73, 6.4, 21.6], 104, 'RETURNS:\nPLEASE PLACE CATS\nFACE DOWN', [8.6, 4.8], { post: 4 });
}

// -------------------------------------------------------------------------------------------------- trolleys

const PITCH = 15.2, LONG = 14.6, SPEED = 30, PATH = CARTS.pts, LENGTH = CARTS.length, N = Math.floor(LENGTH / PITCH) + 1, LOOP = N * PITCH;
const ends: number[] = [0]; for (let i = 1; i < PATH.length; i++) { const [a, b] = [PATH[i - 1].p, PATH[i].p]; ends.push(ends[i - 1] + Math.hypot(b[0] - a[0], b[2] - a[2])); }
const spot = { x: 0, y: 0, z: 0 };
/** Where on their rails something is after `s` units, written into `spot`. */
function along(s: number): void { const L = ends[ends.length - 1], q = Math.max(0, Math.min(L - 1e-4, s)); let i = Math.min(PATH.length - 2, Math.floor((q / L) * (PATH.length - 1))); while (i > 0 && ends[i] > q) i--; while (i < PATH.length - 2 && ends[i + 1] < q) i++; const f = (q - ends[i]) / (ends[i + 1] - ends[i]), a = PATH[i].p, b = PATH[i + 1].p; spot.x = a[0] + (b[0] - a[0]) * f; spot.y = a[1] + (b[1] - a[1]) * f; spot.z = a[2] + (b[2] - a[2]) * f; }
/** When the clock strikes, the librarian's trolleys take over: an endless train of them, out of the floor, through the stacks, and down again. */
export function trolleys(k: TrackKit): void {
  for (let i = 0; i < N; i++) k.mover(`trolley${i}`, { motion: (_t, p, q, c) => {
    const f = c.finalT; if (f < 0) { p.set(0, -120, 0); q.identity(); return; } const s = frac((f * SPEED + i * PITCH) / LOOP) * LOOP; if (s > 40 + f * 60) { p.set(0, -120, 0); q.identity(); return; }
    along(s + LONG / 2); const x = spot.x, z = spot.z, y = spot.y; along(s - LONG / 2); const a = Math.atan2(x - spot.x, z - spot.z) / 2, b = Math.atan2(spot.y - y, LONG) / 2, s1 = Math.sin(b), c1 = Math.cos(b), s2 = Math.sin(a), c2 = Math.cos(a); p.set((x + spot.x) / 2, (y + spot.y) / 2, (z + spot.z) / 2); q.set(s1 * c2, c1 * s2, -s1 * s2, c1 * c2);
  }, build: () => {
    const c = '#2f6b57', W = 8, H = CART; k.box(W, H - 1.6, LONG, { mat: 'paint', only: 'collision', at: [0, 1.6 - H, 0], surf: { type: 'road', foot: 'wood' } }); k.box(W - 1, 0.5, 2.6, { mat: 'metal', tint: BRASS, at: [0, -0.55, LONG / 2 + 0.2], surf: { type: 'road', foot: 'metal' } });
    k.deco(() => {
      for (const y of [-7.2, -4]) k.box(W - 0.2, 0.5, LONG - 1.6, gloss(c, [0, y, 0])); k.box(W, 0.5, LONG, gloss(c, [0, -0.5, 0], { id: 0.45 })); k.box(4.6, 0.06, LONG, { mat: 'green3', at: [0, 0, 0], uvRot: 0 }); for (const q of [-1, 1]) { for (const z of [-1, 1]) { k.box(0.6, 6.9, 0.6, gloss(c, [q * (W / 2 - 0.36), -7.2, z * (LONG / 2 - 0.4)])); k.cyl(0.9, 0.5, metal(IRON, [q * 3 - 0.25, -8.1, z * 5.4], { rot: [0, 0, -90], sides: 12 })); } k.box(0.3, 0.35, LONG - 0.2, metal(GOLD, [q * (W / 2 - 0.1), -0.32, 0])); }
      for (const [y, n0] of [[-6.7, 0], [-3.5, 3]] as const) for (const q of [-1, 1]) { let z = -LONG / 2 + 0.9; for (let j = 0; z < LONG / 2 - 1.4; j++) { const w = 1 + ((j * 7 + n0 + i) % 5) * 0.22, h = 2 + ((j * 5 + n0) % 4) * 0.2; k.box(2.8, h, w, gloss(BINDINGS[(j * 3 + n0 + i) % BINDINGS.length], [q * 2.2, y, z + w / 2], { id: 0.35 + (j % 3) * 0.08 })); z += w + 0.1; } }
    });
    k.boostPad([0, 0.02, 0], 0, { w: 4.4, l: 6 });
    for (const q of [-1, 1]) k.sign({ at: [q * (W / 2 + 0.12), -0.95, 0], rot: q * 90, size: [11, 1], text: ['QUIETLY', 'SHHH', 'NO RIDING', 'SQUEAK'][i % 4], fg: CREAM, font: 'serif' });
  } });
  // the flaps in the floor
  k.deco(() => { for (const [x, z, l] of [[-50, 48, 20], [96, CARTS.at('down')[2], 22]] as const) { for (const q of [-1, 1]) { k.box(l, 0.08, 0.7, metal(BRASS, [x, 0.02, z + q * 5])); k.box(0.7, 0.08, 10.6, metal(BRASS, [x + q * (l / 2), 0.02, z])); } k.box(l - 0.6, 0.04, 9.4, { mat: 'hazard', at: [x, 0.02, z], world: true }); } });
}

// ------------------------------------------------------------------------------------------------- the routes

export function ways(k: TrackKit): void {
  const T = TOPS, fall = (p: V3, w = 5) => ({ p, w, air: true });
  k.boostPad([62, GAL + 0.1, -35.7], 90, { w: 4.6 }); k.boostPad([119.2, 0.02, 32], 184, { w: 6 });
  // pounce on A, fly to the gallery, out by the balcony and along the glass
  k.alt('dictionary', { from: 'bust', to: 'front', weight: 0.35, skill: 0.35 }, [{ p: [-98, 0, -2], w: 6 }, { p: [-110, 0, -12], w: 6 }, { p: [-115.6, 0, -28], w: 6 }, { p: [-113, 0, -43], w: 5 }, { p: [-104, 0, -56], w: 4 }, { p: [-95, 0, -63.6], w: 4 }, { p: [-85.5, 0, -67], w: 3, jump: 'hold' }, fall([-76, 3.9, -67.5], 3), ...FLING.map((p) => fall(p)), { p: [-14, GAL, -62.6], w: 5 }, { p: [-2, GAL, -58.6], w: 5 }, { p: [9, GAL, -50], w: 5 }, { p: [15, GAL, -42], w: 5 }, { p: [21.6, GAL, -35], w: 4.5 }, ...PLANK.map((q) => ({ p: q.p, w: 3 })), { p: [120, GAL, -5], w: 5 }]);
  // the banister carries passengers in both directions
  const up = [...BANISTER].reverse(); k.alt('stairlift', { from: 'table', to: 'front', weight: 0.4, skill: 0.25 }, [{ p: [-24, TABLE, -55], w: 5 }, { p: [-12, TABLE, -53], w: 4 }, { p: [-2, TABLE, -51.6], w: 2.5, jump: 'tap' }, ...up.map((p, i) => ({ p: [p[0], p[1] + 0.55, p[2]] as V3, w: 1, ...(i < up.length - 1 ? { rail: true } : { air: true }) })), { p: [119, GAL, -6], w: 5 }]);
  // off the inside of the bend into the canyon, and home with the mice
  k.boostPad([10, 0.02, 50.4], 68, { w: 5 }); k.boostPad([40, 0.02, 59], 90, { w: 5 }); k.boostPad([56, 0.02, 59], 90, { w: 5 }); k.boostPad([72, 0.02, 59], 90, { w: 5 });
  const under: { p: V3; w: number }[] = [[107, 0, 57.4], [115.6, 0, 47], [119.4, 0, 34], [118, 0, 20], [110.6, 0, 8], [99.4, 0, 0.4], [84, 0, -3], [70, 0, -1.4]].map(([a, b, c]) => ({ p: [a, b, c] as V3, w: 5 }));
  const dive: RouteNode[] = [{ p: [-45.6, GAL, -34], w: 6 }, { p: [-47, GAL, -10], w: 5 }, { p: [-49, GAL, 10], w: 4 }, { p: [-48.6, GAL, 21], w: 4 }, { p: [-45.6, GAL, 30.6], w: 4 }, { p: [-39.6, GAL, 38.4], w: 3.4 }, fall([-32, GAL + 0.4, 43.6], 4)];
  k.alt('mice', { from: 'nave', to: 'home', when: 'early', weight: 0.35, skill: 0.2 }, [...dive, { p: [-6, 0, 48.6], w: 5 }, { p: [10, 0, 50.6], w: 4.5 }, { p: [24, 0, 56], w: 4 }, { p: [35, 0, 59], w: 2.8 }, { p: [58, 0, 59], w: 2.8 }, { p: [80, 0, 59], w: 2.8 }, { p: [94, 0, 60.6], w: 4 }, ...under]);
  // straight on where the road bends, and down the drawers, three at a time
  k.boostPad([56, 0.02, 78], 90, { w: 6 }); k.boostPad([80, 0.02, 77.4], 92, { w: 5.4 });
  k.alt('drawers', { from: 'fork', to: 'home', weight: 0.25, skill: 0.1 }, [{ p: [-45.4, GAL, 46], w: 5.5 }, { p: [-45, 25, 60], w: 5 }, { p: [-42.4, T, 69.4], w: 4 }, { p: [-35.6, T, 76], w: 4 }, { p: [-28, T, 77.6], w: 4 }, fall([-23, T, 77.6], 4), { p: [2, 6, 77.6], w: 4 }, fall([10.6, 6, 77.6], 4), { p: [32, 0, 78], w: 5 }, { p: [56, 0, 78], w: 5 }, { p: [84, 0, 77], w: 5 }, { p: [98, 0, 71], w: 5 }, { p: [108.6, 0, 62], w: 5 }, ...under.slice(1)]);
  // on the last lap somebody is going the same way
  k.alt('trolley', { from: 'nave', to: 'home', when: 'final', settle: 8, weight: 0.9, skill: 0.05 }, [...dive, { p: [-12, CART, 48], w: 3 }, ...new Walk([-12, CART, 48], 90, 3).go(12).turn(45, 24).go(9.1).turn(-45, 24).go(24).go(26, { dy: -8.2 }).pts.filter((_, i) => i % 3 === 2).map((q) => ({ p: q.p, w: 3 })), fall([95.6, 0.5, 68]), { p: [105, 0, 63], w: 4 }, ...under.slice(1)]);
  // over the desk with the rest of the returns
  k.alt('returns', { from: 'unrolled', to: 'nearly', weight: 0.4, skill: 0.2 }, [{ p: [76, 0, 11.6], w: 5 }, { p: [69, 0, 14.6], w: 4 }, { p: [55, 5.4, 15], w: 3.4, jump: 'hold' }, { p: [40, DESK, 14.4], w: 3.4 }, { p: [18, DESK, 14.4], w: 3.4 }, fall([7.6, DESK, 14.2], 4), { p: [-22, 0, 8], w: 5 }]);
  k.matLike('bars', 'metal', {}); k.group({ at: [-49, T, 72.6], rot: 58 }, () => { k.box(17, 4.4, 0.8, { mat: 'paint', only: 'collision', surf: 'slick' }); k.deco(() => { for (let i = 0; i <= 8; i++) k.box(0.4, 3.8, 0.4, metal(IRON, [-8 + i * 2, 0, 0])); for (const y of [0.5, 3.7]) k.box(17, 0.5, 0.7, metal(BRASS, [0, y, 0])); }); k.sign({ at: [0, 2.4, 0.5], size: [12, 2.6], text: 'STAIRS CLOSED', fg: INK, bg: PAPER, border: RED, font: 'serif' }); }); // the iron spiral has gone to bed
}
