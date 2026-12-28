// Late Returns, part 2: the new pieces of road. The pile, the way up to the stairs, the end of the ledge, the gangway on top of the shelves, the map of the world.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { BINDINGS, BRASS, CREAM, DARK, GOLD, INK, IRON, LIGHTSTONE, WALNUT, bank, beside, flight, gloss, matte, metal, railing, runner, shelf, slab, vec } from './library_hall.ts';
import { GAL, IN, TABLE, X1, ZS, bay } from './library_plan.ts';
import type { Step } from './library_plan.ts';
import { BACKIN, CLOCK, DECK, DOWN, MAP, POET, STAIRS, WEST } from './library_back_plan.ts';
import { tome } from './library_things.ts';
import { ROPES } from './library_ways.ts';

const RAD = Math.PI / 180, clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
const wall = { mat: 'paint', only: 'collision', surf: 'slick' } as const;

// ------------------------------------------------------------------------------------------------- the pile

/** How far a delivery has come: it drops from the chute, and lies. */
const fallen = (t: number, since: number): number => { const x = clamp01((t - since) / 0.75); return x * x; };
/** Everything that was ever borrowed, in front of the reading table. The first lap ends in front of a wall of oak; one delivery later it is a step, and by the last lap a staircase. */
export function pile(k: TrackKit): void {
  const z = -56.5, D = 14, x0 = -78, top = 3; k.wedge(D, top, 14, { mat: 'paint', only: 'collision', at: [x0 + 7, 0, z], rot: 90, surf: { type: 'road', foot: 'paper' } }); k.box(12, top, D, { mat: 'paint', only: 'collision', at: [-58, 0, z], surf: { type: 'road', foot: 'paper' } });
  const row = (x: number, y: number, w: number, t: number, seed: number, d = D): void => { let q = z - d / 2; for (let i = 0; q < z + d / 2 - 0.5; i++) { const l = Math.min(4.4 + ((i * 5 + seed) % 3) * 0.6, z + d / 2 - q); if (l < 1.6) break; tome(k, [x, y, q + l / 2], w, l - 0.12, t, BINDINGS[(i * 3 + seed) % BINDINGS.length], { solid: false }); q += l; } };
  for (const [x, w, y, s] of [[-65, 26, 0, 0], [-62.8, 21.6, 1, 4], [-60.6, 17.2, 2, 8]] as const) for (const [a, b] of [[0, 0.5], [0.5, 1]]) row(x - w / 2 + w * (a + b) / 2, y, w / 2 - 0.1, 1, s + a * 6);
  k.zone('trigger', [-45, 4, 0], [12, 12, 30], { name: 'delivery', keep: true, when: (_t, c) => c.leaderLap >= 2 });
  // two more deliveries. What one sees falls; what one stands on comes up from below, so that nobody is ever flattened by the classics
  const drop = (name: string, since: (t: number, c: { finalT: number; fired?: Record<string, number> }) => number, h: number, build: () => void, solid: () => void): void => {
    k.mover(name, { solid: false, motion: (t, p, q, c) => { const s = since(t, c), f = fallen(t, s); p.set(0, t < s ? 400 : 34 * (1 - f), 0); q.set(0, 0, Math.sin((1 - f) * 0.16), Math.cos((1 - f) * 0.16)); }, build });
    k.mover(`${name}Floor`, { motion: (t, p, q, c) => { p.set(0, -h * (1 - clamp01((t - since(t, c) - 0.6) / 0.35)) - (t < since(t, c) ? 30 : 0), 0); q.identity(); }, build: solid });
  };
  const paper = { mat: 'paint', only: 'collision', surf: { type: 'road', foot: 'paper' } } as const;
  drop('second', (t, c) => Math.min(c.fired?.delivery ?? 1e6, c.finalT >= 0 ? t - c.finalT : 1e6), /* a race of one lap starts with the whole staircase */ 3, () => { row(-58, 3, 11.8, 1.25, 2, 13); row(-56.6, 4.25, 9, 1.2, 5, 13); }, () => { k.wedge(13, 2.4, 7, { ...paper, at: [-65, top, z], rot: 90 }); k.box(9.6, 2.4, 13, { ...paper, at: [-56.8, top, z] }); });
  drop('third', (t, c) => (c.finalT >= 0 ? t - c.finalT : 1e6), 3, () => { row(-56, 5.45, 7.8, 1.3, 1, 12); row(-54.8, 6.75, 5.4, 1.2, 7, 12); }, () => { k.wedge(12, 2.5, 7, { ...paper, at: [-58.4, 5.4, z], rot: 90 }); k.box(3, 2.5, 12, { ...paper, at: [-53.4, 5.4, z] }); });
  // the chute it all comes out of
  k.deco(() => {
    const c: V3[] = [[-84, 60, -77], [-82, 52, -73], [-76, 44, -66], [-70, 36, -60]]; k.tube(c, 4.4, metal(BRASS, undefined, { sides: 16 })); k.torus(4.6, 0.7, metal(GOLD, [-70, 36, -60], { rot: [-52, 45, 0], seg: 24, sides: 7 })); k.cyl(4, 0.2, matte(INK, [-69.8, 35.8, -59.8], { rot: [128, 45, 0], sides: 20 }));
    for (const i of [1, 2]) k.torus(4.6, 0.4, metal(GOLD, c[i], { rot: [-52, 45, 0], seg: 20, sides: 6 }));
  });
  // and it never stops
  const T = 1.9; for (let i = 0; i < 4; i++) k.mover(`return${i}`, { solid: false, motion: (t, p, q) => { const u = (((t / T + i / 4) % 1) + 1) % 1, a = u * 5 + i * 2; p.set(-70 + u * (3 + i * 2.4), 35 - u * 5 - 27 * u * u, -60 + u * (6 - i * 2.4)); q.set(Math.sin(a) * 0.6, Math.sin(a * 0.7) * 0.5, 0.3, Math.cos(a)); q.normalize(); }, build: () => tome(k, [0, 0, 0], 3.4, 2.4, 0.8, BINDINGS[(i * 3 + 1) % BINDINGS.length], { solid: false }) });
}

// --------------------------------------------------------------------------------------- the table's far end

/** A borrowed book, open at the right page, and sisal for those whose copy was missing it. */
export function lesson(k: TrackKit): void {
  const x0 = -1, x1 = 11.6, z = -56.4, w = 9.6, h = 2.8, L = x1 - x0;
  k.wedge(w, h, L, { mat: 'cover', only: 'collision', at: [(x0 + x1) / 2, TABLE, z], rot: 90, surf: { type: 'ramp', foot: 'paper' } });
  k.deco(() => k.group({ at: [(x0 + x1) / 2, TABLE + h / 2, z], rot: [0, 0, Math.atan2(h, L) / RAD] }, () => {
    const l = Math.hypot(L, h); k.box(l, 0.35, w, gloss('#2f6f8a', [0, -0.35, 0], { id: 0.35 })); k.box(l - 0.8, 0.9, w - 1, matte('#f4e3bd', [0, -1.2, 0])); for (const q of [-1, 1]) k.box(l - 1, 0.05, 0.3, metal(GOLD, [0, 0, q * (w / 2 - 0.7)]));
    k.sign({ at: [0, 0.12, 0], rot: [-90, -90, 0], size: [7.4, 8], text: 'FLYING\nFOR\nBEGINNERS', fg: GOLD, font: 'serif' });
  }));
  k.box(1.6, 10.8, 15, { mat: 'sisal', at: [27.2, 0, -56], surf: { type: 'scratch', foot: 'cloth' } }); // whoever falls short runs straight at this
  k.deco(() => { for (const y of [0.4, 5.2, 9.8]) k.box(0.3, 0.6, 15.3, metal(BRASS, [26.36, y, -56])); }); k.sign({ at: [26.3, 4.4, -56], rot: -90, size: [8.4, 3], text: 'CHAPTER TWO: FALLING', fg: CREAM, bg: '#6c1830', border: GOLD, font: 'serif' });
}

/** The grand staircase, with the carpet laid for those who go up. */
export function stairs(k: TrackKit): void {
  const e = STAIRS[0].p, path: Step[] = [{ p: [e[0] - 3, e[1], e[2]], w: 8.6 }, ...STAIRS]; flight(k, path, { w: 8.6, mat: 'slab', side: 'stoneT', rise: 0.62, thick: 1.7, nose: BRASS });
  k.box(15, 1.9, 34, { mat: 'slab', at: [X1 - 7.5, GAL - 1.95, 0], world: true, id: 0.3 });
  railing(k, [[X1 - 0.6, GAL, 16.7], [X1 - 14.4, GAL, 16.7]], {}); railing(k, [[X1 - 14.4, GAL, 16.4], [X1 - 14.4, GAL, 9.4]], { ends: false }); railing(k, [[X1 - 0.6, GAL, -16.7], [X1 - 7, GAL, -16.7]], {});
  const n = path.length, body = path.slice(0, n - 4), L = beside(k, body, 8.3).slice(0, -1), R = beside(k, body, -8.3).slice(0, -4); railing(k, L, { post: LIGHTSTONE }); railing(k, R, { post: LIGHTSTONE });
  k.deco(() => { for (const z of [-10, 10]) { k.cyl(1.6, GAL - 2, matte(LIGHTSTONE, [X1 - 6, 0, z], { sides: 14 })); k.lathe([[1.6, 0], [1.9, 0.5], [2.8, 2.6], [2.8, 3.6]], matte(LIGHTSTONE, [X1 - 6, GAL - 5.5, z], { sides: 14 })); } });
  for (const [x, z, y] of [[74.5, -28, 16.6], [35, -50, 9.2], [35, -62, 9.2]] as const) { k.cyl(1.7, y, matte(LIGHTSTONE, [x, 0, z], { sides: 14 })); k.deco(() => k.lathe([[2.8, 0], [2.8, 1], [2, 1.8]], matte(LIGHTSTONE, [x, 0, z], { sides: 14 }))); }
}

// ------------------------------------------------------------------------------- out, along the ledge, and in

/** The far end of the ledge, the window that lets one in again, and the books that show the way on both sides of it. */
export function west(k: TrackKit): void {
  k.box(5, 1, 7, { mat: 'paint', only: 'collision', at: [143.9, GAL - 1.04, -62], surf: { type: 'road', foot: 'wood' } }); // under the crack between the turning wheel and the floor
  const cx = WEST.at('ledgeEnd')[0], cz = -64.2, R = 36.2, look = { post: LIGHTSTONE, wood: LIGHTSTONE }, zr = -100.2;
  const arc: V3[] = Array.from({ length: 12 }, (_, i): V3 => { const a = (i / 11) * 62 * RAD; return [cx - Math.sin(a) * R, GAL, cz - Math.cos(a) * R]; }); railing(k, [[35.6, GAL, zr], [8, GAL, zr], [cx, GAL, zr]], look); railing(k, [...arc, [bay(BACKIN) - 13.8, GAL, ZS - 2.6]], look);
  k.sweep([...arc.slice(2), [bay(BACKIN) - 13.8, GAL, ZS - 2.6] as V3].map((p) => ({ p })), [[0, 3], [0, 12], [0.4, 12], [0.4, 3]], { ...wall, step: 2 });
  bank(k, [[-52.9, -41.4], [-55.4, -58], [bay(BACKIN) - 13.9, ZS + 0.4]], 11, { y: GAL, books: ['booksR', 'booksG'], d: 3, fill: [[-61.6, ZS + 0.4], [-61.6, -41.8]] });
  bank(k, [[bay(BACKIN) + 14, ZS + 0.4], [-36, -60], [-37.4, -46], [-38, -32.6]], 9.4, { y: GAL, books: ['booksB', 'booksR', 'booksG'], d: 3, fill: [[-28.8, -40.8], [-30.4, ZS + 0.4]] });
  // where everybody cuts the corner one glances off: a buttress inside the window, a low bookcase inside the clock
  slab(k, [[-8, ZS - 2.8], [-19, -82.2], [-26, -81.6], [-33.9, ZS], [-33.9, ZS + 1], [-8, ZS + 1]], GAL, 13, { mat: 'stone', world: true, id: 0.24, surf: 'slick' }); bank(k, [[143, -47.6], [140.8, -50.8], [X1 + 2.9, -57.2]], 5.5, { y: GAL, books: ['booksG', 'booksR'], d: 2.6, fill: [[X1 + 2.9, -51.6]] });
  bank(k, [[X1 + 2.9, -67.4], [146.4, -76.1]], 5.5, { y: GAL, books: ['booksR'], d: 1.6, fill: [[X1 + 2.9, -76.6]] }); // and another where the wheel throws them out
  shelf(k, -30.4, 32, ZS, ZS + 4.5, 9.5, { y: GAL, books: 'booksR' });
  // slantwise across the quiet room, from the first window to the glass: closed to whoever has not been out for a breath of air
  const W: [number, number] = [bay(IN) - 9.5, ZS + 0.4], len = 47; k.group({ at: [W[0], GAL, W[1]], rot: -40 }, () => { shelf(k, 0, len, 0, 4.8, 13, { books: 'booksR', back: 'booksB' }); });
  slab(k, [W, [bay(IN) - 14.1, ZS - 3.5], [bay(IN) - 14.1, ZS + 4.6], [W[0] - 3.1, W[1] + 3.7]], GAL, 13, { mat: 'panel', world: true });
}

// -------------------------------------------------------------------------------------- on top of the shelves

/** Planks on the tops of the middle row, from the bridge to the edge of the world. */
export function gangway(k: TrackKit): void {
  // from the side of the bridge to the first shelf: one patch of planks, wide on the inside, because everybody cuts this corner
  const A = (v: number): V3 => { const z = 45 + 16.2 * v; return [-37.7, z < 52 ? GAL : GAL - ((z - 52) * 2) / 16, z]; }, M = (v: number): V3 => [-32.6 - 0.8 * v, 0, 51.4 + 13.2 * v], B = (v: number): V3 => [-25.6, DECK, 54.3 + 12.2 * v], N = 8, S = 5, g = G.shape();
  const at = (i: number, j: number): V3 => { const u = i / N, v = j / S, a = A(v), m = M(v), b = B(v), q = (x: number, y: number, z: number): number => (1 - u) * (1 - u) * x + 2 * u * (1 - u) * y + u * u * z, e = u * u * (3 - 2 * u); return [q(a[0], m[0], b[0]), a[1] + (b[1] - a[1]) * e + 0.02, q(a[2], m[2], b[2])]; };
  const low = (p: V3): V3 => [p[0], p[1] - 0.8, p[2]]; for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { G.quad(g, at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)); G.quad(g, low(at(i, j)), low(at(i + 1, j)), low(at(i + 1, j + 1)), low(at(i, j + 1))); }
  k.add(g, { mat: 'planks', world: true, id: 0.3 }); const rim = (j: number): V3[] => Array.from({ length: N + 1 }, (_, i) => at(i, j)); for (const j of [0, S]) { const L = rim(j); k.deco(() => { for (let i = 0; i < N; i++) { const [a, b] = j ? [L[i + 1], L[i]] : [L[i], L[i + 1]]; k.quad(low(a), low(b), b, a, gloss(WALNUT)); } }); }
  railing(k, rim(S).slice(2), { iron: true, post: IRON, wood: BRASS, h: 2.4 });
  // and a springboard on the inside of it, for those who mean to miss the shelf
  k.quad([-37.7, GAL + 0.02, 36.2], [-37.7, GAL + 0.02, 45], [-30.6, GAL + 0.5, 48.6], [-30.6, GAL + 0.5, 41.4], { mat: 'planks', world: true, id: 0.33 }); k.deco(() => { k.quad([-37.7, GAL - 0.7, 45], [-37.7, GAL - 0.7, 36.2], [-30.6, GAL - 0.1, 41.4], [-30.6, GAL - 0.1, 48.6], { mat: 'planks', world: true }); k.quad([-30.6, GAL - 0.1, 48.6], [-30.6, GAL - 0.1, 41.4], [-30.6, GAL + 0.5, 41.4], [-30.6, GAL + 0.5, 48.6], matte(GOLD)); k.quad([-37.7, GAL - 0.7, 36.2], [-37.7, GAL + 0.02, 36.2], [-30.6, GAL + 0.5, 41.4], [-30.6, GAL - 0.1, 41.4], gloss(WALNUT)); k.quad([-30.6, GAL - 0.1, 48.6], [-30.6, GAL + 0.5, 48.6], [-37.7, GAL + 0.02, 45], [-37.7, GAL - 0.7, 45], gloss(WALNUT)); });
  const deck = (x0: number, x1: number): void => { k.box(x1 - x0, 0.7, 12.4, { mat: 'planks', at: [(x0 + x1) / 2, DECK - 0.7, 60.4], world: true, id: 0.3 }); k.deco(() => { for (const q of [-1, 1]) { k.box(x1 - x0, 0.9, 0.5, metal(BRASS, [(x0 + x1) / 2, DECK - 0.72, 60.4 + q * 6.3])); for (let x = x0 + 4; x < x1; x += 9) k.extrude([[0, 0], [0, 3.4], [2.6, 3.4]], 0.7, { ...matte(DARK, [x, DECK - 4.2, 60.4 + q * (q > 0 ? 3.2 : 5.9)]), rot: q > 0 ? -90 : 90 }); } }); };
  deck(-25.6, 5); deck(34.9, 82);
  // the last plank tips up, and two atlases reach out from the other side
  k.wedge(11, 1.3, 7, { mat: 'planks', at: [1.4, DECK, 60.4], rot: 90, surf: { type: 'ramp', foot: 'wood' }, world: true, id: 0.33 });
  tome(k, [27.9, DECK - 2.2, 57], 14, 7, 2.2, '#3f5a92'); tome(k, [27.4, DECK - 2.2, 64], 15, 7, 2.2, '#a83a3c'); tome(k, [31, DECK - 4.6, 60.4], 12, 9, 2.4, '#2f7463', { rot: 180 });
  runner(k, [...WEST.part('fork', 'shelf').slice(4).map((q) => ({ ...q, p: [q.p[0], q.p[1] + 0.06, q.p[2]] as V3 })), ...WEST.part('shelf', 'brink').slice(1, -3)], { w: 4.6, mat: 'runner46' });
  runner(k, [21.6, 50, 78].map((x) => ({ p: [x, DECK, 60.5] as V3, w: 4.6 })), { w: 4.6, mat: 'runner46' });
}

/** The map that somebody folded into an aeroplane has come back, ironed, and rolled out once round the thing it is a map of. Its outer edge has kept the curl. */
export function map(k: TrackKit): void {
  k.mat('atlas', { color: '#ffffff', scale: 1, double: true, foot: 'paper', glsl: `float w = fwidth(uv.x) + fwidth(uv.y) + .01, n = fbm3(vec3(uv*.085, 3.1)), land = smoothstep(-.006, .006, n - .5), cell = noise(uv*.13 + 5.) + .35*noise(uv*.31);
    vec3 c = cell < .5 ? ${vec('#f0b860')} : cell < .68 ? ${vec('#e88a72')} : cell < .86 ? ${vec('#a9c46a')} : ${vec('#f3dc8c')}; albedo = mix(${vec('#8fcfd6')}, c, land); albedo = mix(albedo, ${vec('#5b4a63')}, smoothstep(.02, .008, abs(n - .5))*.75);
    vec2 g = abs(fract(uv/vec2(3.4, 6.)) - .5)*vec2(3.4, 6.); albedo *= 1. - .16*smoothstep(.05 + w, .0, min(1.7 - g.x, 3. - g.y)); float dash = abs(uv.x - .9*sin(uv.y*.16)); albedo = mix(albedo, ${vec('#b8323a')}, smoothstep(.34 + w, .34, dash)*step(.42, fract(uv.y*.16)));
    albedo = mix(albedo, ${vec('#fff4da')}, smoothstep(4.6, 4.7, abs(uv.x))); albedo = mix(albedo, ${vec(INK)}, smoothstep(.10 + w, .06, abs(abs(uv.x) - 4.65))*.8);` });
  const path: Step[] = MAP, R = k.road(path, { mat: 'atlas', thick: 0.5, side: 'atlas', step: 1.5, id: 0.52 });
  // the outside of the bend is to the right of whoever runs down
  k.sweep(path, [[5.1, 0], [5.9, 0.35], [6.5, 1.2], [6.8, 2.4], [6.7, 3.6], [6.4, 4], [6.6, 2.3], [6.2, 1], [5.6, 0.2]], { mat: 'atlas', step: 1.5, id: 0.56, surf: 'slick', solid: false });
  k.sweep(path, [[7.4, -0.4], [7.4, 9], [6.9, 9], [6.6, 1.4], [5.2, -0.4]], { ...wall, step: 3 });
  k.deco(() => { for (const f of R.frames.filter((_, i) => i % 9 === 4)) { if (f.pos.y < 3 || f.pos.y > 17) continue; /* the low road comes through under the top of it */ const l = Math.hypot(f.right.x, f.right.z); for (const q of [-4, 4]) k.cyl(0.4, f.pos.y - 0.5, metal(IRON, [f.pos.x + (f.right.x / l) * q, 0, f.pos.z + (f.right.z / l) * q], { sides: 7 })); } });
  // where it lies low nobody gets in underneath
  const low = path.filter((q) => q.p[1] < 9 && q.p[1] > 0.7); k.sweep(low, (f) => [[6.9, -0.2], [6.9, -f.pos.y], [-5.2, -f.pos.y], [-5.2, -0.2]], { ...wall, step: 3 }); k.deco(() => k.sweep(low, (f) => [[6.7, 0.4], [6.7, -f.pos.y]], { ...matte('#f4e3bd', undefined, { id: 0.6 }), mat: 'thin', step: 3 }));
}

// --------------------------------------------------------------------------------------------- carpets & nets

/** The red carpet, with the paw prints walking this way. */
export function carpets(k: TrackKit): void {
  runner(k, [{ p: [DOWN.at('unrolled')[0] - 2, 0, 8.5], w: 6 }, ...DOWN.part('unrolled', 'nearly').slice(2), { p: [-45, 0, 0], w: 6 }, ...POET.part('line', 'heap').slice(1)]);
  const i = CLOCK.findIndex((q) => q.p[0] > 131), indoors = CLOCK.slice(0, i); runner(k, [...STAIRS.slice(-2), ...indoors]);
  const j = CLOCK.findIndex((q) => q.p[2] < -61.9 && q.p[0] < 142); runner(k, [...CLOCK.slice(j), ...WEST.part('ledgeEnd', 'fork'), { p: [-45, GAL, 41], w: 6 }]);
}

/** As on the front, the floor of the hall is the last stretch of the lap: whoever falls down to it from upstairs is fetched before they touch it. */
export function nets(k: TrackKit): void {
  const kill = { mat: 'paint', only: 'collision', surf: 'kill' } as const, sheet = (a: V3, b: V3, c: V3, d: V3): void => { k.quad(a, b, c, d, kill); }, lid = (x0: number, x1: number, z0: number, z1: number, y: number): void => sheet([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  const H = 23.9, LOW = 15.8, E = 58, line: [number, number][] = [[11.2, -44.4], ...ROPES, [E, -28.5]];
  for (let i = 1; i < line.length; i++) { const [a, b] = line[i - 1], [c, d] = line[i]; sheet([a, 0, b], [c, 0, d], [c, H, d], [a, H, b]); if (a > 30) sheet([a, H, 33.5], [c, H, 33.5], [c, H, d], [a, H, b]); }
  lid(-37, ROPES[2][0], -41, 33.5, H); lid(-37, -29, 33.5, 38, 22.6); lid(46, E, 33.5, 54, H); lid(E, 100, -28.5, 2, LOW); lid(100, X1, -28.5, 13, LOW); sheet([E, LOW, -28.5], [E, LOW, 33.5], [E, H, 33.5], [E, H, -28.5]); sheet([E, 0, -28.5], [X1, 0, -28.5], [X1, LOW, -28.5], [E, LOW, -28.5]);
  lid(-64, -53, -41, 41, 22.6); lid(-79, -64, -32, -12, 22.6);
  // under and behind the stairs, for whoever misses them, or the brass rail that leads up there: nothing down there leads anywhere
  const F = 28.6, S = -74, wallAt = (x: number, z: number, y: number): void => sheet([x, 0, S], [x, 0, z], [x, y, z], [x, y, S]); wallAt(F, -44, 9.4); sheet([F, 0, -44], [ROPES[1][0], 0, ROPES[1][1]], [ROPES[1][0], 16, ROPES[1][1]], [F, 16, -44]);
  for (const [[a, b], [c, d]] of [[[F, -44], ROPES[2]], [ROPES[2], ROPES[3]], [ROPES[3], ROPES[4]], [ROPES[4], ROPES[5]], [ROPES[5], [E, -28.5]]] as [number, number][][]) sheet([a, 4, b], [c, 4, d], [c, 4, S], [a, 4, S]); lid(E, X1, S, -28.5, 4);
  for (const [x, z, y] of [[F, -65.4, 20], [45, -64.6, 22], [62, -57, 22], [80, -41, 20]]) wallAt(x, z, y); sheet([14, 0, -72.6], [F, 0, -72.6], [F, 20, -72.6], [14, 20, -72.6]); // and along the shelves beside them
}
