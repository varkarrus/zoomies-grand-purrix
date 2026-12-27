// KITTEN SCHOOL, part 6: chalk. One drawing for every move, on easels and on boards hung from the beams.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { paint, stroke, type P2 } from '../props/home.ts';
import { C } from './school_look.ts';
import { HOUSE, LANE4, WARDROBE } from './school_plan.ts';

export type Doodle = (k: TrackKit) => void;
/** A chalk line. Drawings are about 12 wide and 7 high, stand on y = 0, and are read from left to right. */
export const line = (k: TrackKit, pts: P2[], w = 0.26, c: Hex = C.chalk): void => { k.add(stroke(pts, w), { ...paint(c, [0, 0, c === C.chalk ? 0 : 0.03], { id: 0.35 }), solid: false }); /* coloured chalk goes over white */ };
/** Points become a curve. */
export const curved = (pts: P2[], n = 4): P2[] => { const o: P2[] = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, h = (q: 0 | 1): number => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); o.push([h(0), h(1)]); } } o.push(pts[pts.length - 1]); return o; };
const ring = (x: number, y: number, rx: number, ry = rx, a0 = 0, a1 = 360, n = 16): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [x + rx * Math.sin(a), y + ry * Math.cos(a)]; });
const arrow = (k: TrackKit, pts: P2[], c: Hex = C.sun): void => { const P = curved(pts), [x1, y1] = P[P.length - 1], [x0, y0] = P[P.length - 2], l = Math.hypot(x1 - x0, y1 - y0) || 1, u = [(x1 - x0) / l, (y1 - y0) / l], q = (s: number): P2 => [x1 - u[0] * 1.1 - u[1] * s * 0.75, y1 - u[1] * 1.1 + u[0] * s * 0.75]; line(k, P, 0.3, c); for (const s of [-1, 1]) line(k, [q(s), [(q(s)[0] + x1) / 2, (q(s)[1] + y1) / 2], [x1, y1]], 0.3, c); };
const dots = (k: TrackKit, pts: P2[], c: Hex = C.sun): void => { const P = curved(pts, 6); for (let i = 0; i + 1 < P.length; i += 3) line(k, [P[i], P[i + 1]], 0.24, c); };

/** The cat on the board, about 3 long, facing right. */
function cat(k: TrackKit, x: number, y: number, o: { rot?: number; s?: number; legs?: 'run' | 'tuck' | 'spread' | 'stand' } = {}): void {
  const L: Record<string, P2[][]> = {
    run: [[[0.7, 0], [1.15, -0.35], [1.7, -0.35]], [[0.5, -0.1], [0.9, -0.62], [1.35, -0.72]], [[-0.8, -0.05], [-1.2, -0.5], [-1.75, -0.45]], [[-0.7, -0.1], [-0.95, -0.65], [-1.4, -0.8]]], tuck: [[[0.6, -0.05], [0.95, -0.4], [0.7, -0.6]], [[-0.6, -0.1], [-0.3, -0.5], [-0.65, -0.65]]],
    stand: [[[0.7, 0], [0.75, -0.5], [0.72, -0.95]], [[0.4, -0.1], [0.42, -0.55], [0.4, -0.95]], [[-0.5, -0.1], [-0.5, -0.55], [-0.5, -0.95]], [[-0.8, 0], [-0.85, -0.5], [-0.8, -0.95]]], spread: [[[0.7, 0], [1.3, -0.1], [1.9, -0.05]], [[0.5, -0.1], [1.0, -0.4], [1.6, -0.55]], [[-0.8, 0], [-1.4, -0.15], [-2.0, -0.1]], [[-0.6, -0.1], [-1.1, -0.45], [-1.7, -0.6]]],
  };
  const s = o.s ?? 1.2; k.group({ at: [x, y, 0], rot: [0, 0, o.rot ?? 0], scale: [s, s, 1] }, () => {
    line(k, curved([[-1, 0.15], [-0.4, 0.42], [0.3, 0.38], [0.85, 0.3]]), 0.24); line(k, curved([[-0.95, -0.05], [-0.2, -0.2], [0.75, 0]]), 0.2); line(k, curved([[-1, 0.15], [-1.5, 0.35], [-1.75, 0.9], [-1.5, 1.35]]), 0.24); line(k, ring(1.25, 0.62, 0.46, 0.42, 0, 360, 12), 0.24);
    line(k, [[0.9, 0.9], [0.92, 1.18], [0.96, 1.42], [1.1, 1.22], [1.2, 1.04]], 0.2); line(k, [[1.32, 1.04], [1.42, 1.22], [1.58, 1.42], [1.62, 1.16], [1.62, 0.9]], 0.2); for (const l of L[o.legs ?? 'run']) line(k, curved(l), 0.22);
  });
}
const ground = (k: TrackKit, a: number, b: number, y: number): void => line(k, [[a, y], [(a + b) / 2, y - 0.06], [b, y]], 0.24);
const hatch = (k: TrackKit, x: number, y0: number, y1: number, s: 1 | -1): void => { line(k, [[x, y0], [x, (y0 + y1) / 2], [x, y1]], 0.3); for (let y = y0 + 0.4; y < y1 - 0.3; y += 0.95) line(k, [[x + s * 0.15, y], [x + s * 0.8, y + 0.6]], 0.18); };

/** What a teacher draws with one paw. */
export const DOODLES: Record<string, Doodle> = {
  run: (k) => { ground(k, -5.6, 5.6, 0.5); cat(k, 1.2, 2.2, { s: 1.7 }); for (const [x, y, l] of [[-2.6, 3.4, 2.6], [-3, 2.4, 2.2], [-2.6, 1.5, 2.8]]) line(k, [[x, y], [x - l, y]], 0.22, C.sun); },
  drift: (k) => { line(k, ring(-3.4, 0.3, 7.4, 5.8, 0, 88), 0.24); line(k, ring(-3.4, 0.3, 3.8, 2.8, 0, 88), 0.24); cat(k, 0.6, 3.7, { rot: -62, s: 1.1 }); arrow(k, [[-3.2, 4.6], [-0.9, 4.3], [1.4, 2.9], [2.2, 0.6]]); for (const a of [20, 45, 70]) line(k, [[-0.9 - a * 0.012, 5.1 + a * 0.01], [-1.4 - a * 0.02, 5.8 - a * 0.012]], 0.2, '#ff9bb0'); },
  again: (k) => { line(k, ring(-3.4, 0.3, 7.4, 5.8, 0, 88), 0.24); line(k, ring(-3.4, 0.3, 3.8, 2.8, 0, 88), 0.24); cat(k, 1.4, 3, { rot: -74, s: 1.1 }); arrow(k, [[-3.2, 4.6], [-0.9, 4.3], [1.4, 2.9], [2.2, 0.6]]); line(k, H.STAR.map(([x, y]): P2 => [x * 1 - 4.4, y + 1.7]).concat([[H.STAR[0][0] - 4.4, H.STAR[0][1] + 1.7]]), 0.2, C.sun); },
  jump: (k) => { ground(k, -5.8, -1.8, 1); line(k, [[-1.8, 1], [-1.8, 0]], 0.24); line(k, [[2.2, 0], [2.2, 1.6]], 0.24); ground(k, 2.2, 5.8, 1.6); dots(k, [[-3.8, 1.8], [-1.8, 4.1], [0.2, 5], [2.2, 4.4], [3.6, 2.9]]); cat(k, 0.2, 4.6, { legs: 'spread', rot: 4 }); },
  trick: (k) => { line(k, [[-5.8, 0.4], [-3.4, 1.2], [-1.8, 2.8]], 0.3); cat(k, 0.4, 4.2, { rot: 168, legs: 'tuck', s: 1.25 }); arrow(k, ring(0.3, 3.7, 2.7, 2.5, -50, 230, 12)); ground(k, 2.6, 5.8, 0.5); },
  vault: (k) => { line(k, [[-0.6, 0.4], [-0.6, 3.3], [5.4, 3.3], [5.4, 0.4]], 0.3); ground(k, -5.8, -0.6, 0.4); cat(k, -2, 3.4, { rot: 34, legs: 'spread', s: 1.15 }); arrow(k, [[-0.4, 5], [1.1, 5.6], [2.8, 5.2], [3.8, 4.1]]); line(k, ring(-0.5, 3.4, 0.7, 0.7), 0.2, '#ff9bb0'); },
  climb: (k) => { hatch(k, 1.6, 0.3, 6.6, 1); ground(k, -5.6, 1.6, 0.3); cat(k, 0.35, 3, { rot: 88, legs: 'run', s: 1.3 }); arrow(k, [[-2.6, 1.4], [-2.6, 3.4], [-2.6, 5.8]]); },
  wall: (k) => { line(k, [[-5.8, 6.4], [0, 6.4], [5.8, 6.4]], 0.24); line(k, [[-5.8, 1.4], [0, 1.4], [5.8, 1.4]], 0.24); for (let i = 0; i < 11; i++) line(k, [[-5.5 + i * 1.06, 1.7], [-5 + i * 1.06, 2.3]], 0.16); cat(k, 0.6, 3.7, { s: 1.4 }); arrow(k, [[-5, 3.4], [-3.4, 4], [-1.9, 4]]); line(k, curved([[-5.6, 0.4], [-2.8, 0], [0, 0.4], [2.8, 0], [5.6, 0.4]]), 0.22, C.sun); },
  kick: (k) => { hatch(k, -3.6, 0.2, 6.7, -1); hatch(k, 3.6, 0.2, 6.7, 1); arrow(k, [[-0.6, 0.4], [-3, 1.7]]); arrow(k, [[-3, 2], [2.9, 3.7]]); arrow(k, [[2.9, 4], [-2.6, 5.9]]); cat(k, 0.2, 3.9, { rot: 16, legs: 'spread', s: 0.95 }); },
  rail: (k) => { line(k, curved([[-5.8, 1.7], [-2, 2], [2, 2.6], [5.8, 3.6]]), 0.36, '#ff9bb0'); for (const [x, y] of [[-4.6, 1.7], [-1.4, 2], [1.8, 2.5], [5, 3.3]]) line(k, [[x, y], [x, 0.2]], 0.24); cat(k, 0.2, 3.9, { rot: 9, legs: 'stand', s: 1.3 }); arrow(k, [[2.8, 5], [4, 5.3], [5.4, 5.8]]); },
  glide: (k) => { line(k, [[-5.8, 5.8], [-4, 5.8], [-4, 0.4]], 0.3); ground(k, -4, 5.8, 0.4); cat(k, -0.4, 5, { legs: 'spread', rot: -8, s: 1.35 }); dots(k, [[1.7, 3.9], [2.7, 3.2], [3.6, 2.3], [4.4, 1.3]]); line(k, ring(4.5, 0.6, 1.2, 0.35), 0.2, '#ff9bb0'); },
  items: (k) => { line(k, [[-5.6, 0.6], [-5.6, 3], [-3, 3], [-3, 0.6], [-5.6, 0.6]], 0.26); line(k, ring(-4.3, 1.6, 0.55, 0.45, 0, 360, 10), 0.3, C.sun); arrow(k, [[-2.4, 1.9], [-1.4, 1.9]]); cat(k, 0.4, 1.8, { legs: 'stand', s: 1.1 }); line(k, ring(3, 3.6, 0.6), 0.24, '#ff9bb0'); dots(k, [[1.9, 2.9], [3, 3.8], [4.2, 3.4], [4.9, 2.2]]); line(k, [[4.2, 0.3], [4.2, 1.9], [4.4, 2.6], [4.8, 2.1], [5.3, 2.1], [5.7, 2.6], [5.9, 1.9], [5.9, 0.3]], 0.24); },
  zoomies: (k) => { cat(k, 2.6, 2.4, { s: 1.6 }); line(k, [[-5.6, 1], [-4.6, 3], [-3.7, 1.2], [-2.7, 3.2], [-1.8, 1.4], [-0.6, 2.4]], 0.3, C.sun); for (const [x, y, r] of [[-3.2, 5, 30], [0.4, 5.6, -40], [-0.9, 4.4, 80]]) k.group({ at: [x, y, 0], rot: [0, 0, r] }, () => line(k, [[-0.3, 0.7], [-0.2, 0.3], [-0.5, -0.2], [-0.3, -0.7], [0.3, -0.7], [0.5, -0.2], [0.2, 0.3], [0.3, 0.7], [-0.3, 0.7]], 0.2)); },
};

const slate = (k: TrackKit, title: string, draw: Doodle): void => { k.box(14, 10.4, 0.6, { mat: 'slate', at: [0, 0, 0] }); k.deco(() => { for (const [w, h, x, y] of [[15.2, 0.8, 0, -0.5], [15.2, 0.8, 0, 10.1], [0.8, 11, -7.2, -0.3], [0.8, 11, 7.2, -0.3]]) k.box(w, h, 1, paint(C.timber, [x, y, 0], { id: 0.41 })); k.group({ at: [0, 0.9, 0.34] }, () => draw(k)); }); k.sign({ at: [0, 8.9, 0.36], size: [12.4, 2.1], text: title, font: 'hand', fg: C.sun }); };
/** A blackboard on an easel, 15 wide and 14 high. The drawing faces +z of `rot`. */
function easel(k: TrackKit, at: V3, rot: number, title: string, d: string, s = 1, back = ''): void {
  k.group({ at, rot, scale: s }, () => { k.group({ rot: [-7, 0, 0] }, () => { k.group({ at: [0, 3.6, 0] }, () => slate(k, title, DOODLES[d])); k.deco(() => { k.box(13, 0.35, 1.2, paint(C.beech, [0, 3.2, 0.9])); for (const q of [-1, 1]) k.box(0.7, 16.2, 0.7, paint(C.timber, [q * 5.6, 0, -0.7])); }); }); k.deco(() => k.box(0.7, 11.4, 0.7, paint(C.timber, [0, 0, -4.4], { rot: [14, 0, 0] }))); if (back) k.group({ rot: [-7, 0, 0] }, () => k.sign({ at: [0.4, 9, -0.6], rot: [0, 180, 4], size: [9.4, 5.6], text: back, font: 'hand', fg: C.ink, bg: '#fff8e2' })); });
}
/** The same board hanging on two ropes. `at` is the middle of its lower edge. */
function hung(k: TrackKit, at: V3, rot: number, title: string, d: string, top: number, s = 1): void {
  k.group({ at, rot, scale: s }, () => { slate(k, title, DOODLES[d]); k.deco(() => { for (const q of [-1, 1]) k.add(H.bar([q * 6, 10.6, 0], [q * 6, (top - at[1]) / s, 0], 0.13, 0.13, 5), paint(C.cream)); }); });
}

export function boards(k: TrackKit): void {
  k.group({ at: [WARDROBE.x0 - 0.4, 7.6, -37], rot: -90, scale: 1.3 }, () => slate(k, 'run!', DOODLES.run)); // on the side of the wardrobe, straight ahead of the grid
  k.group({ at: [WARDROBE.door - 7, 7.4, WARDROBE.z0 - 1.5], rot: 180, scale: 0.86 }, () => slate(k, 'drift!', DOODLES.drift)); // on the wardrobe door
  easel(k, [135, 0, 85.5], 196, 'again!', 'again', 1, 'nothing to\nlearn here'); easel(k, [81.4, 10, 84.2], 80, 'jump!', 'jump', 0.9); easel(k, [15, 0, 87.4], 84, 'jump twice!', 'trick');
  easel(k, [-137, 0, 78], 98, 'over it!', 'vault'); /* behind the chest, straight ahead: the card on the screen covers whatever stands on it */ easel(k, [-65, 0, 34], -96, 'claws out!', 'climb', 1, 'this is\nthe back');
  hung(k, [-21, 27.4, 9], -90, 'on the wall!', 'wall', 71, 0.95); k.group({ at: [HOUSE.x0 - 0.4, 21.2, 19.4], rot: -90, scale: 0.92 }, () => slate(k, 'zig, zag!', DOODLES.kick)); hung(k, [99, 29.6, 8], -90, 'balance!', 'rail', 61, 0.74);
  easel(k, [WARDROBE.x0 + 5, WARDROBE.y, LANE4 - 13], 78, 'spread out!', 'glide', 0.72);
  easel(k, [-46.6, 0, -54.5], 90, 'take one!', 'items'); easel(k, [-54.4, 0, -54.5], -90, 'ZOOMIES!', 'zoomies');
}
