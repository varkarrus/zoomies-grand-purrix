// Ant Misbehavin': up the shaft from the hot end. Every wall is the floor for somebody, and the dog is looking in.
import { cat, E, G, INK, L, n, P, R, times, type Scene } from '../posterkit.ts';

const X = 162, Y = 98, WIDE = 1.42;
/** A ring round the hole, with a soft wobble that goes on from one to the next. */
const ring = (r: number, c: string, w: number, k: number): string => { let d = ''; for (let i = 0; i < 60; i++) { const a = i / 30 * Math.PI, q = r * (1 + 0.03 * Math.sin(a * 4 + k) + 0.012 * Math.sin(a * 7 - k)); d += `${i ? 'L' : 'M'}${n(X + Math.cos(a) * q * WIDE)} ${n(Y + Math.sin(a) * q)}`; } return P(`${d}Z`, c, w); };
/** Something with its feet on the wall, at so many degrees (90 is the bottom), r away from the middle. */
const on = (deg: number, r: number, s: number, what: string): string => { const a = deg * Math.PI / 180, x = Math.cos(a) * WIDE, y = Math.sin(a); return G(`translate(${n(X + x * r)} ${n(Y + y * r)}) rotate(${n(Math.atan2(y, x) * 180 / Math.PI - 90)}) scale(${s})`, what); };
const ant = (load: string): string => G('scale(-1 1)', L('M-7-8-15 0M0-8-2 0M5-8 11 0M13-15 21-22M16-11 25-15', INK, 3) + E(-15, -10, 11, 8.500, '#a8264a', 2.8) + E(-17, -13, 4, 2.4, '#e86a88', 0) + E(0, -9, 5.500, 4.500, '#a8264a', 2.8) + E(13, -13, 8, 8, '#a8264a', 2.8) + E(15, -15, 3.4, 4, '#fff', 0) + E(16, -15, 1.6, 2.2, INK, 0) + load);
const sugar = R(-17, -37, 18, 18, '#ffffff', 3) + P('M1-37H6V-22L1-19Z', '#cfe0f5', 0), bone = P('M-18-27Q-24-19-30-25-34-30-29-33-33-39-27-42-20-44-18-37H8Q10-44 17-42 23-38 19-33 24-29 20-25 13-19 8-27Z', '#fff6e4', 3);
const gems = P('M-14 2-20-16-9-30-1-10Z', '#22a86a', 3) + P('M-3 2-8-26 4-48 14-24 11 2Z', '#7dffa8', 3) + P('M10 2 17-17 27-8 23 2Z', '#22a86a', 3);
const mole = P('M-17 0Q-21-36 0-37Q21-36 17 0Z', '#7a6a96', 3) + E(0, -15, 8, 5.500, '#ff9fb2', 2.6) + L('M-10-22h5M5-22h5', INK, 3) + P('M-18-26A18 14 0 0 1 18-26Z', '#ffd23f', 3) + E(0, -35, 5, 5, '#fffbe0', 2.6) + L('M16-10 27-26', INK, 9.500) + L('M16-10 27-26', '#ff9fb2', 4.4);

/** The dog of the front, from below. */
const dog = P('M-28-22Q-54-28-62 2Q-66 28-48 28Q-32 22-26-2ZM28-22Q54-28 62 2Q66 28 48 28Q32 22 26-2Z', '#7d4a30', 3.4) + P('M-32-10Q-28-36 0-36T32-10Q38 28 0 36Q-38 28-32-10Z', '#d99c5c', 3.4) + P('M-5-34Q-9-12-14 6H14Q9-12 5-34Z', '#fff0d8', 0)
  + P('M-9 24H9V40Q9 50 0 50T-9 40Z', '#ff7a94', 3) + L('M0 28V41', '#c94a68', 2.4) + P('M-28 14Q-24 29-8 28L0 22 8 28Q24 29 28 14Q24 2 0 2T-28 14Z', '#fff0d8', 3) + E(0, 8, 15, 10.500, INK, 0) + E(-5, 4, 5, 2.8, '#8d86b8', 0)
  + E(-14, -13, 7, 8.500, '#fff', 2.8) + E(14, -13, 7, 8.500, '#fff', 2.8) + E(-12, -10, 3.8, 5, INK, 0) + E(12, -10, 3.8, 5, INK, 0) + E(-13, -13, 1.4, 1.4, '#fff', 0) + E(11, -13, 1.4, 1.4, '#fff', 0) + L('M-22-27-10-30M22-27 10-30', INK, 3);

export default {
  strip: 22,
  draw: () => R(-4, -4, 328, 190, '#ffd04a', 0) + ring(134, '#ff9a35', 0, 1) + ring(113, '#f06f32', 3.2, 2.2) + ring(92, '#b8413a', 3.2, 3.6) + ring(72, '#7a2d42', 3.2, 5) + times(18, (i) => { const a = i / 9 * Math.PI; return L(`M${n(X + Math.cos(a) * 55 * WIDE)} ${n(Y + Math.sin(a) * 55)}L${n(X + Math.cos(a + 0.05) * 63 * WIDE)} ${n(Y + Math.sin(a + 0.05) * 63)}`, '#5fc04a', 7); }) + ring(56, '#5fc04a', 3.2, 0.5) + ring(49, '#86dcff', 3, 0.9)
    + P('M98 82q3-12 17-9 8-8 18-3v12ZM196 74q5-11 16-6 13-1 14 13Z', '#ffffff', 0) + G(`translate(${X} ${Y + 1})`, dog)
    + on(149, 124, 1, gems)
    + on(-21, 104, 1.1, ant(sugar)) + on(21, 104, 1.15, ant(bone)) + on(186, 104, 1.2, mole)
    + on(262, 91, 1.05, cat(0, 0)) + on(93, 86, 1.05, cat(0, 0, 1, '#a9b6d8', 'scale(-1 1)')),
} satisfies Scene;
