// Quiet, Please!, part 4: everything with wheels in it. The great clock, inside and out.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { BRASS, CREAM, DARK, GOLD, INK, IRON, PAPER, RED, WALNUT, WINE, gloss, lancet, matte, metal } from './library_hall.ts';
import { CEIL, GAL, X1, ZN, ZS } from './library_plan.ts';

const RAD = Math.PI / 180;
/** The great wheel turns the way the road goes: about 14 degrees a second. */
export const WHEEL: V3 = [168, GAL, -31], WR = 38.5, SPIN = 0.244;
/** Centre of the dial, high above the hall, and how far its middle stands open. The wall behind it opens a little further, with a flat sill: whoever comes low can still hold on. */
export const DIAL: V3 = [X1, 57, 0], HEART = 14.2, GATE = 14.5, SILL = 44.4;

/** Outline of a cog wheel in the plane. */
function cog(r: number, teeth: number, depth: number): [number, number][] { const o: [number, number][] = []; for (let i = 0; i < teeth; i++) for (const [q, e] of [[0, 0], [0.18, 1], [0.5, 1], [0.68, 0]] as const) { const a = ((i + q) / teeth) * Math.PI * 2; o.push([Math.cos(a) * (r + e * depth), Math.sin(a) * (r + e * depth)]); } return o; }
const ring = (r: number, n = 24, x = 0, y = 0): [number, number][] => Array.from({ length: n }, (_, i): [number, number] => [x + Math.cos((i / n) * Math.PI * 2) * r, y + Math.sin((i / n) * Math.PI * 2) * r]);
/** A brass wheel with arms, standing upright and facing +z. */
function gear(k: TrackKit, r: number, teeth: number, t: number, c: Hex, arms = 5): void {
  const holes: [number, number][][] = []; if (arms) for (let i = 0; i < arms; i++) { const a0 = ((i + 0.16) / arms) * Math.PI * 2, a1 = ((i + 0.84) / arms) * Math.PI * 2, h: [number, number][] = []; for (let j = 0; j <= 5; j++) { const a = a0 + ((a1 - a0) * j) / 5; h.push([Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78]); } for (let j = 3; j >= 0; j--) { const a = a0 + ((a1 - a0) * (j + 0.5)) / 4; h.push([Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3]); } holes.push(h); }
  k.extrude(cog(r, teeth, r * 0.11 + 0.25), t, metal(c, undefined, { solid: false })); k.cyl(r * 0.2, t + 0.9, metal(IRON, [0, 0, -t / 2 - 0.45], { rot: [90, 0, 0], sides: 12, solid: false }));
  for (const z of [t / 2 + 0.02, -t / 2 - 0.02]) for (const h of holes) { const s = G.extrude(h, 0.05); k.add(s, matte(INK, [0, 0, z], { solid: false })); }
}

/** The east end of the hall, with the little door upstairs, the front door in the middle, and the dial. */
export function clockFace(k: TrackKit, time?: (t: number, finalT: number) => number, off = 0): void { // `time`: the hour it shows, 0 .. 12; `off`: how far the sill of the front door lies below the floor, so that the two do not flicker
  const wall: [number, number][] = [[ZS - 3, 0], [ZN + 3, 0], [ZN + 3, CEIL + 4], [41, CEIL + 4], [41, 103], [-41, 103], [-41, 92], [ZS - 3, 92]]; // higher on the side where the works stand behind it
  k.group({ at: [X1 + 1.5, 0, 0], rot: -90 }, () => k.extrude(wall, 3, { mat: 'stone', world: true, id: 0.21, holes: [lancet(15, 15, 7, -62, GAL), lancet(19, 11, 4.5, 0, GAL), [[-GATE, SILL], [GATE, SILL], ...Array.from({ length: 17 }, (_, i): [number, number] => [Math.cos((i / 16) * Math.PI) * GATE, DIAL[1] + Math.sin((i / 16) * Math.PI) * GATE])]] }));
  k.group({ at: [X1, 0, 0], rot: -90 }, () => {
    k.box(43.6, 23.6, 3.2, { mat: 'paint', only: 'collision', at: [0, 0, 1.6], surf: 'slick' });
    k.deco(() => {
      // the case: plinth, columns, hood
      k.box(45, 1.4, 5, matte(DARK, [0, 0, 2])); k.box(43, 21, 3, { mat: 'panel', at: [0, 1.4, 1.5], world: true }); k.box(45, 1.6, 5, gloss(WALNUT, [0, 22.4, 2])); k.extrude([[-21.5, 24], [21.5, 24], [21.5, 84], [0, 91], [-21.5, 84]], 1.6, { mat: 'panel', at: [0, 0, 0.8], world: true, holes: [lancet(19, 11, 4.5, 0, GAL - off), ring(18.4, 32, 0, DIAL[1])] });
      for (const x of [-20.2, 20.2]) { k.cyl(1.7, 50, gloss(WALNUT, [x, 25.5, 3], { sides: 14 })); k.lathe([[2.6, 0], [2.6, 1], [1.9, 1.6], [1.7, 2.6]], metal(BRASS, [x, 24, 3], { sides: 14 })); k.lathe([[1.7, 0], [2, 0.5], [1.8, 1.2], [2.8, 2.6], [2.8, 3.4]], metal(BRASS, [x, 74, 3], { sides: 14 })); }
      k.box(47, 2.4, 6.4, gloss(WALNUT, [0, 77.4, 2.8])); k.box(48.5, 0.9, 7.4, metal(BRASS, [0, 79.8, 3.2])); for (const q of [-1, 1]) k.tube([[q * 20, 81, 3], [q * 16, 87, 3], [q * 8, 88, 3], [q * 4.5, 85.5, 3], [q * 6, 83.6, 3]], 1.3, gloss(WALNUT, undefined, { sides: 8 })); k.ball(2.4, metal(GOLD, [0, 85, 3], { seg: 14 })); k.cone(0.8, 5, metal(GOLD, [0, 87, 3], { sides: 8 }));
      k.group({ at: [0, 0, 0.8] }, () => k.tube(lancet(19.6, 11.3, 4.5, 0, GAL).map(([x, y]): V3 => [x, y, 0.9]), 0.7, metal(BRASS, undefined, { sides: 6, straight: true, step: 2 })));
      // the dial: an enamelled ring round an open heart
      k.group({ at: [0, DIAL[1], 1.9] }, () => {
        k.extrude(ring(18.2, 48), 0.6, { ...gloss('#fff3d6'), holes: [ring(HEART, 32)] }); for (const [r, w] of [[18.3, 0.8], [HEART, 0.5], [17.3, 0.13]] as const) k.torus(r, w, metal(r === 17.3 ? INK : BRASS, [0, 0, 0.35], { rot: [90, 0, 0], seg: 48, sides: 8 }));
        const N = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; N.forEach((s, i) => { const a = i * 30 * RAD; k.sign({ at: [Math.sin(a) * 15.95, Math.cos(a) * 15.95, 0.36], rot: [0, 0, -i * 30], size: [3.6, 2.5], text: s, fg: INK, font: 'serif' }); });
        for (let i = 0; i < 60; i++) { const a = i * 6 * RAD; k.box(i % 5 ? 0.16 : 0.4, 0.6, 0.12, matte(INK, [Math.sin(a) * 17.25, Math.cos(a) * 17.25, 0.32], { rot: [0, 0, -i * 6] })); }
      });
    });
  });
  // the hands: they reach across the open middle to the numbers
  const hand = (name: string, len: number, w: number, speed: number, start: number, out: number) => k.mover(name, {
    motion: (t, p, q, c) => { const a = time ? ((time(t, c.finalT) * (name === 'hour' ? 1 : 12)) % 12) * Math.PI / 12 : c.finalT >= 0 ? 0 : (start + t * speed) * 0.5; p.set(DIAL[0] - 2.6 - out, DIAL[1], 0); const s = -Math.sin(a), co = Math.cos(a); q.set(-Math.SQRT1_2 * s, -Math.SQRT1_2 * co, Math.SQRT1_2 * s, Math.SQRT1_2 * co); }, solid: false,
    build: () => { k.extrude([[-w * 0.5, -2.4], [w * 0.5, -2.4], [w * 0.36, len * 0.62], [w * 1.1, len * 0.72], [0, len], [-w * 1.1, len * 0.72], [-w * 0.36, len * 0.62]], 0.4, metal('#4a3d70')); k.cyl(1.1, 0.7, metal(GOLD, [0, 0, -0.35], { rot: [90, 0, 0], sides: 14 })); },
  });
  hand('hour', 13, 1.6, 0.004, 5.4, 0); hand('minute', 17.2, 1.2, 0.05, 4.4, 0.6);
}

/** Inside: a walnut case as big as a barn, a wheel to run round, a pendulum to dodge on the way out. */
export function clockworks(k: TrackKit, way: 1 | -1 = 1): void { // `way`: -1 = it all turns the other way
  const [cx, , cz] = WHEEL, x0 = X1 + 3, x1 = 212, z0 = -76, z1 = 18, H = 64, R0 = WR + 0.9;
  k.mat('case', { tex: 'panelling', color: '#6e412f', color2: '#331d24', scale: 16, foot: 'wood' }); k.mat('brass', { tex: 'metalplate', color: '#d9a04a', scale: 9, spec: 0.9, foot: 'metal' });
  // floor round the wheel, walls, lid
  const fl = G.shape(), pit = G.shape(), low = (v: V3): V3 => [v[0], GAL - 4.4, v[2]], edge = (a: number): V3 => { const s = Math.sin(a), c = Math.cos(a), t = Math.min(s > 0 ? (x1 - cx) / s : s < 0 ? (x0 - cx) / s : 1e9, c > 0 ? (z1 - cz) / c : c < 0 ? (z0 - 1 - cz) / c : 1e9); const r = Math.max(t, R0 + 0.05); return [cx + s * r, GAL, cz + c * r]; }; const N = 120;
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2, p: V3 = [cx + Math.sin(a) * R0, GAL, cz + Math.cos(a) * R0], q: V3 = [cx + Math.sin(b) * R0, GAL, cz + Math.cos(b) * R0], A = edge(a), B = edge(b); G.quad(fl, A, B, q, p, [0, 0, 1, 1]); G.quad(pit, p, q, low(q), low(p)); }
  for (const x of [x0, x1]) for (const z of [z0 - 1, z1]) { const i = Math.floor((Math.atan2(x - cx, z - cz) / Math.PI / 2) * N), A = edge((i / N) * Math.PI * 2), B = edge(((i + 1) / N) * Math.PI * 2); G.quad(fl, [x, GAL, z], B, [(A[0] + B[0]) / 2, GAL, (A[2] + B[2]) / 2], A, [0, 0, 1, 1]); } // the round leaves the corners open, and the south wall stands askew: whoever was pushed there fell through
  k.add(fl, { mat: 'parquet', world: true, id: 0.34 }); k.deco(() => { k.add(pit, matte('#24182c')); k.cyl(R0 + 0.4, 0.4, matte('#1d1424', [cx, GAL - 4.6, cz], { sides: 60 })); }); k.cyl(R0, 6, { mat: 'case', at: [cx, GAL - 6.05, cz], open: true, sides: 60, only: 'collision' });
  const w = (a: [number, number], b: [number, number]) => k.wall(a, b, { mat: 'case', h: H, y: GAL - 1, t: 2, id: 0.42 }); w([x1 + 1, z0 - 2], [x0, z0 - 2 + 1]); w([x1 + 1, z1 + 1], [x1 + 1, z0 - 2]); w([x0, z1 + 1], [x1 + 1, z1 + 1]);
  k.deco(() => { k.box(x1 - x0 + 4, 2, z1 - z0 + 4, { mat: 'coffer', at: [(x0 + x1) / 2, GAL + H - 2, (z0 + z1) / 2], world: true }); k.box(x1 - x0 + 4, 1, z1 - z0 + 4, matte('#1d1424', [(x0 + x1) / 2, GAL - 8, (z0 + z1) / 2])); });
  // the wheel
  k.mover('wheel', { motion: (t, p, q) => { p.set(cx, GAL, cz); q.set(0, Math.sin(-t * SPIN * way * 0.5), 0, Math.cos(-t * SPIN * way * 0.5)); }, build: () => {
    k.cyl(WR, 2.4, { mat: 'brass', at: [0, -2.4, 0], sides: 72, solid: false }); k.cyl(WR + 0.85, 2.4, { mat: 'brass', only: 'collision', at: [0, -2.4, 0], sides: 72, surf: { type: 'road', foot: 'metal' } }); k.deco(() => {
      const n = 60; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.box(2, 2.2, 1.4, metal('#c98a34', [Math.sin(a) * (WR + 0.1), -2.45, Math.cos(a) * (WR + 0.1)], { rot: (a * 180) / Math.PI, id: 0.5 })); }
      k.road(Array.from({ length: 36 }, (_, i) => { const a = Math.PI - (i / 36) * way * Math.PI * 2; return { p: [Math.sin(a) * 31, 0.08, Math.cos(a) * 31] as V3, w: 6 }; }), { mat: 'ring', thick: 0, step: 2, closed: true, id: 0.31 });
      for (let i = 0; i < 6; i++) { const a = i * 60; k.group({ rot: a }, () => k.extrude([[-1.6, 9], [1.6, 9], [2.6, 23.6], [-2.6, 23.6]], 0.16, matte('#8a5a2c', [0, 0.06, 0], { rot: [90, 0, 0] }))); }
    });
    k.lathe([[24.6, 0.05], [8.9, 0.05]], { mat: 'dust', world: true, sides: 60, id: 0.36 }); // the broom only reaches the edge: across the middle is slow going
    k.cyl(8, 7, { ...metal('#c98a34'), at: [0, 0, 0], sides: 24, surf: 'slick' }); k.deco(() => { k.cyl(9, 1, metal(GOLD, undefined, { sides: 24 })); k.cyl(3, H - 4, metal(IRON, [0, 7, 0], { sides: 14 })); k.group({ at: [0, 24, 0], rot: [90, 0, 0] }, () => gear(k, 15, 26, 1.6, GOLD, 6)); });
  } });
  // the second hand has come down in the world: it holds the broom, and points to the door. Nobody turns left before they have been round
  const A: V3 = [X1 + 3.4, GAL, -10.2], dx = cx - A[0], dz = cz - A[2], len = Math.hypot(dx, dz) - 8.3; k.mat('bristle', { color: '#ffffff', scale: 1, foot: 'grass', glsl: 'float a = uv.x*(5.2 - uv.y*.42), w = fwidth(a), h = hash11(floor(a + 9.)); albedo *= mix(.84, .68 + .36*h, smoothstep(.9, .2, w)); albedo *= 1. - .3*smoothstep(.34, .48, abs(fract(a) - .5))*smoothstep(.8, .2, w); albedo *= .74 + .26*smoothstep(5.2, 3.6, uv.y);' });
  for (const [name, id, u] of [['tuftA', 0.52, 0], ['tuftB', 0.56, 0.2]] as const) k.prop(name, () => k.extrude([[-0.52, 5.2], [0.52, 5.2], [0.95, 0.5 + u], [0.62, 0.06], [0.3, 0.6 - u], [-0.05, 0.02], [-0.4, 0.5 + u], [-0.68, 0.1], [-0.95, 0.6]], 0.36, { mat: 'bristle', id }));
  k.group({ at: A, rot: Math.atan2(-dz, dx) / RAD }, () => { k.box(len, 8.4, 1.1, { mat: 'paint', only: 'collision', at: [len / 2, 0, 0], surf: 'slick' }); k.deco(() => {
    k.box(len - 0.6, 4.9, 0.4, matte('#8f5f2c', [len / 2, 0.4, 0])); for (let i = 0, n = Math.floor((len - 1) / 1.32); i <= n; i++) for (const q of [-1, 1]) k.place(i % 2 ? 'tuftA' : 'tuftB', { at: [0.7 + i * 1.32, 0, q * (0.42 + (i % 2) * 0.16)], rot: [q * -5, q > 0 ? 0 : 180, ((i * 7) % 5 - 2) * 1.6], tint: ['#f0c27a', '#e0a95c', '#f7d08c', '#d99c4e'][(i * 3 + (q > 0 ? 1 : 0)) % 4] }); k.box(len, 1, 1.7, gloss(WALNUT, [len / 2, 5.2, 0])); k.box(len + 0.2, 0.3, 1.9, metal(BRASS, [len / 2, 6.1, 0]));
    k.extrude([[len - 0.4, 6.9], [len - 0.4, 8.1], [11, 8.7], [8.2, 10.4], [1.2, 7.5], [8.2, 4.6], [11, 6.3]], 0.5, metal('#4a3d70', [0, 0, 0.95])); for (const x of [15, len - 3]) k.cyl(0.85, 0.4, metal(GOLD, [x, 7.5, 1.1], { rot: [90, 0, 0], sides: 14 }));
    k.box(9.4, 2.6, 0.2, matte(PAPER, [22, 1.7, 1])); k.sign({ at: [22, 3, 1.13], size: [9, 2.3], text: 'SECOND HAND', fg: INK, font: 'serif' }); for (const x of [18.4, 25.6]) k.cyl(0.06, 1.2, matte(INK, [x, 4.2, 1.05], { sides: 4 }));
  }); });
  // works on the walls
  const turning = (name: string, at: V3, yaw: number, r: number, teeth: number, speed: number, c: Hex, arms = 5) => { const s = Math.sin((yaw * RAD) / 2), co = Math.cos((yaw * RAD) / 2); k.mover(name, { solid: false, motion: (t, p, q) => { const a = t * speed * way * 0.5, zs = Math.sin(a), zc = Math.cos(a); p.set(at[0], at[1], at[2]); q.set(s * zs, s * zc, co * zs, co * zc); }, build: () => gear(k, r, teeth, 1.4, c, arms) }); };
  turning('cogA', [x1 - 1.6, 50, -44], -90, 15, 30, 0.2, BRASS, 6); turning('cogB', [x1 - 1.6, 44, -21.5], -90, 7, 14, -0.43, '#c47a3a'); turning('cogC', [x1 - 1.6, 64, -16], -90, 11, 22, 0.27, GOLD); turning('cogD', [176, 48, z0 + 1.4], 0, 12, 24, 0.25, BRASS); turning('cogE', [195, 56, z0 + 1.4], 0, 6.6, 13, -0.46, GOLD); turning('cogF', [158, 60, z1 - 1.4], 180, 13, 26, 0.23, BRASS, 6);
  k.deco(() => { for (const [x, z, y] of [[150, 13, 52], [186, 12.5, 56], [192, 13, 58]] as const) { k.cyl(0.25, GAL + H - y - 2, metal(BRASS, [x, y, z], { sides: 6 })); k.cyl(2.6, 11, metal(BRASS, [x, y - 11, z], { sides: 16 })); k.lathe([[0, -1.4], [1, -0.6], [2.7, 0], [2.7, 0.6]], metal(GOLD, [x, y - 11, z], { sides: 16 })); } });
  // two slanted cheeks frame the way out through the dial: whoever flies a little wide slides along one and still gets through
  for (const q of [-1, 1]) k.group({ at: [X1 + 3, SILL - 1.4, q * (GATE + 0.4)], rot: -q * 15 }, () => {
    k.box(12.2, 32, 0.9, { mat: 'case', at: [6.1, 0, q * 0.45], world: true, surf: { type: 'slick', foot: 'wood' } }); k.deco(() => { for (const y of [-0.5, 31.6]) k.box(12.6, 0.9, 1.5, metal(BRASS, [6.2, y, q * 0.45])); k.box(0.8, 33, 1.5, metal(BRASS, [12.3, -0.5, q * 0.45])); k.ball(0.95, metal(GOLD, [12.3, 33, q * 0.45], { seg: 9 })); });
  });
  // it has only ever said two things
  k.deco(() => { for (const [z, word] of [[13.4, 'TICK'], [-13.4, 'TOCK']] as const) { k.cyl(4.1, 0.5, gloss('#fff3d6', [X1 + 3, 34, z], { rot: [0, 0, -90], sides: 36 })); k.torus(4.1, 0.42, metal(BRASS, [X1 + 3.4, 34, z], { rot: [0, 0, 90], seg: 36, sides: 7 })); k.sign({ at: [X1 + 3.56, 34, z], rot: 90, size: [6.4, 3], text: word, fg: INK, font: 'serif' }); } });
  // somebody has to keep count
  k.group({ at: [178, 37, z1 - 0.1], rot: 180 }, () => k.deco(() => {
    k.box(21, 9.4, 0.6, gloss(DARK, [0, -4.7, 0])); k.box(20.2, 8.6, 0.8, metal(BRASS, [0, -4.3, 0])); k.sign({ at: [-2.9, 0, 0.45], size: [13.6, 7.8], text: 'DAYS SINCE\nLAST CAT:', fg: CREAM, bg: WINE, font: 'serif' }); k.box(5.2, 7.4, 0.5, gloss(INK, [7, -3.7, 0.4])); k.sign({ at: [7, 0, 0.7], size: [4.7, 6.8], text: '0', fg: RED, bg: PAPER, font: 'serif' });
  }));
  // a row of tubular bells. When the clock strikes for the last lap they swing, every other one the other way
  const bar = GAL + 25; k.deco(() => { k.box(1.6, 1.4, 27, gloss(WALNUT, [x1 - 2.6, bar, 2.5])); for (const z of [-10, 15]) { k.box(3, 1, 1.2, metal(BRASS, [x1 - 1.4, bar + 0.2, z])); k.ball(1, metal(GOLD, [x1 - 2.6, bar + 0.7, z + (z > 0 ? 1.4 : -1.4)], { seg: 9 })); } });
  for (const odd of [0, 1]) k.mover(`bells${odd}`, { solid: false, motion: (t, p, q, c) => { const a = c.finalT < 0 ? 0 : Math.sin(c.finalT * 3.1 + odd * Math.PI) * 0.11 * (0.35 + 0.65 / (1 + c.finalT * 0.12)) * 0.5; p.set(x1 - 2.6, bar, 0); q.set(0, 0, Math.sin(a), Math.cos(a)); }, build: () => {
    for (let i = odd; i < 7; i += 2) { const z = -7.6 + i * 3.5, len = 19.5 - i * 1.7; k.cyl(1.15, len, metal(i % 2 ? '#e8b85a' : BRASS, [0, -2 - len, z], { sides: 14 })); k.cyl(1.32, 0.9, metal(GOLD, [0, -2.7, z], { sides: 14 })); k.cyl(1.2, 0.05, matte(INK, [0, -2.04 - len, z], { sides: 14 })); for (const s of [-0.7, 0.7]) k.cyl(0.09, 2, metal(IRON, [0, -2, z + s], { sides: 4 })); }
  } });
  // the pendulum, straight across the way out. It has a face, and watches where it came from
  const L = 38, top = GAL + 42; k.mover('pendulum', { motion: (t, p, q) => { const a = Math.sin(t * 1.4) * 0.25 * 0.5; p.set(X1 + 9.5, top, 0); q.set(Math.sin(a), 0, 0, Math.cos(a)); }, solid: false, hazard: { kind: 'spin', radius: 2.4, offset: [0, -L, 0] }, build: () => {
    k.box(0.5, L - 3, 1.1, metal(GOLD, [0, -L + 3, 0])); k.cyl(3.5, 1.5, metal(BRASS, [0.75, -L, 0], { rot: [0, 0, 90], sides: 28 })); k.cyl(2.7, 1.9, metal(GOLD, [0.95, -L, 0], { rot: [0, 0, 90], sides: 28 })); k.cyl(1, 1.6, metal(IRON, [0.8, 0, 0], { rot: [0, 0, 90], sides: 10 }));
    for (const s of [90, -90]) k.group({ at: [0, -L, 0], rot: s }, () => k.deco(() => {
      for (const q of [-1, 1]) {
        k.extrude([[q * 0.9, 3.1], [q * 3.1, 1.5], [q * 3, 4.9]], 1.1, metal(BRASS)); k.extrude([[q * 1.45, 3.1], [q * 2.65, 2.2], [q * 2.6, 4.1]], 0.2, matte('#c8584a', [0, 0, 0.6])); k.ball(0.95, matte('#fff6df', [q * 1.2, 0.55, 0.8], { scale: [0.86, 1.15, 0.36], seg: 14 }));
        for (const [y, r] of [[-0.75, 9], [-1.15, -4], [-1.55, -17]]) k.box(2.5, 0.13, 0.13, matte(INK, [q * 2.75, y, 1.05], { rot: [0, 0, q * r] })); k.tube([[0, -1, 1.05], [q * 0.1, -1.5, 1.05], [q * 0.75, -1.68, 1.05], [q * 1.15, -1.25, 1.05]], 0.11, matte(INK, undefined, { sides: 5 })); k.extrude([[0, -3], [q * 1.9, -2.2], [q * 1.9, -3.9]], 0.5, matte(RED, [0, 0, 1])); }
      k.extrude([[-0.45, -0.6], [0.45, -0.6], [0, -1.1]], 0.3, matte('#e8786a', [0, 0, 1.05])); k.ball(0.5, matte('#a8332f', [0, -3.05, 1.15], { seg: 8 }));
    }));
  } });
  k.mover('pendulumEyes', { motion: (t, p, q) => { const u = Math.sin(t * 1.4), a = u * 0.25, e = u * 0.42, s = Math.sin(a), c = Math.cos(a); p.set(X1 + 9.5, top - L * c - e * s, e * c - L * s); q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, solid: false, build: () => { for (const x of [-1.12, 1.12]) for (const z of [-1.2, 1.2]) k.ball(0.42, gloss(INK, [x, 0.5, z], { scale: [0.35, 1.45, 0.75], seg: 9 })); } });
  k.light([150, GAL + 12, -50], '#ffb257', { intensity: 1.5, radius: 38 }); k.light([196, GAL + 14, -30], '#ffb257', { intensity: 1.5, radius: 40 }); k.light([150, GAL + 14, 2], '#ffc46a', { intensity: 1.5, radius: 36 });
}
