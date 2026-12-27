// What the posters are drawn with: a line of ink, a few shapes, and things that turn up in many of them.
import type { Hex } from '../core/types.ts';
import { mix } from './portrait.ts';

export const INK = '#2a1f3d';
export const n = (v: number): string => String(Math.round(v * 10) / 10);
export const st = (w: number, c = INK): string => (w ? ` stroke="${c}" stroke-width="${w}"` : '');
export const P = (d: string, fill: string, w = 3): string => `<path d="${d}" fill="${fill}"${st(w)}/>`;
export const R = (x: number, y: number, w: number, h: number, fill: string, s = 3, rx = 0): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${st(s)}/>`;
export const E = (x: number, y: number, rx: number, ry: number, fill: string, s = 3): string => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${st(s)}/>`;
export const L = (d: string, c: string, w = 3, extra = ''): string => `<path d="${d}" fill="none"${st(w, c)} ${extra}/>`;
export const G = (t: string, s: string): string => `<g transform="${t}">${s}</g>`;
export const times = (count: number, f: (i: number) => string): string => { let s = ''; for (let i = 0; i < count; i++) s += f(i); return s; };
export const rnd = (i: number, k = 1): number => { const x = Math.sin(i * 127.1 * k + 311.7) * 43758.5453; return x - Math.floor(x); };
export const lite = (c: Hex, t: number): Hex => mix(c, '#fff8ea', t), dim = (c: Hex, t: number): Hex => mix(c, '#24123f', t);

/** The three colours of a track (src/track/infos.ts). */
export interface Pal { a: Hex; b: Hex; c: Hex }
/** What a file in posters/ exports: see the first comment in posters.ts. */
export interface Scene { /** Everything there is to see, for a page of 320 x 180, corner to corner. */ draw(p: Pal): string; /** Where a strip of 320 x 82 is cut out of it: the height of its upper edge, 0 to 98. */ strip?: number }

// ------------------------------------------------------------------------------------------------- shared props

/** A small cat going flat out, facing right. Feet at y = 0. */
export const cat = (x: number, y: number, s = 1, fill: Hex = '#ff9a2b', extra = ''): string => G(`translate(${x} ${y}) scale(${s}) ${extra}`,
  `<path d="M-20-15C-31-17-36-26-31-34" fill="none" stroke="${INK}" stroke-width="8"/><path d="M-20-15C-31-17-36-26-31-34" fill="none" stroke="${fill}" stroke-width="3.600"/>
   <path d="M-15-10L-27-1M-11-9L-20 2M13-9L25 0M9-8L18 3" stroke="${INK}" stroke-width="8.500"/><path d="M-15-10L-27-1M13-9L25 0" stroke="${fill}" stroke-width="4"/><path d="M-11-9L-20 2M9-8L18 3" stroke="${dim(fill, 0.25)}" stroke-width="4"/>
   <path d="M-22-13C-20-21 2-20 9-20L10-31 16-26 22-26 28-31 29-19C30-11 22-9 17-9C8-5-20-3-22-13Z" fill="${fill}" stroke="${INK}" stroke-width="2.800"/><circle cx="22.500" cy="-19" r="1.800" fill="${INK}"/><path d="M-10-18L-9-13M-3-19L-2-14" stroke="${dim(fill, 0.3)}" stroke-width="2.400"/>`);

export const cloud = (x: number, y: number, s: number, c: string, w = 3): string => G(`translate(${x} ${y}) scale(${s})`, P('M-30 8C-40 8-42-6-30-8C-30-20-12-24-6-15C0-26 20-24 21-11C34-14 40 6 28 8Z', c, w / s));
export const star4 = (x: number, y: number, s: number, c: string): string => `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${c}"/>`;
export const stars = (count: number, y0: number, y1: number, c: string, k = 1): string => times(count, (i) => (i % 5 === 0 ? star4(rnd(i, k) * 320, y0 + rnd(i, k + 1) * (y1 - y0), 2.5 + rnd(i, 3) * 3, c) : `<circle cx="${n(rnd(i, k) * 320)}" cy="${n(y0 + rnd(i, k + 1) * (y1 - y0))}" r="${n(0.6 + rnd(i, 5) * 1.1)}" fill="${c}"/>`));
export const chevrons = (x: number, y: number, count: number, step: number, h: number, c = '#d9ff66'): string => times(count, (i) => P(`M${x + i * step} ${y - h}L${x + i * step + h * 0.7} ${y}L${x + i * step} ${y + h}L${x + i * step + h * 0.55} ${y + h}L${x + i * step + h * 1.25} ${y}L${x + i * step + h * 0.55} ${y - h}Z`, c, 0));
/** Checkerboard running away to a vanishing point. */
export function floor(vx: number, vy: number, y0: number, y1: number, c1: string, c2: string, tile = 46): string {
  let s = R(-4, y0, 328, y1 - y0 + 4, c1, 0), d = '';
  const row = (k: number): number => vy + (y1 - vy) / (1 + k * 0.34);
  for (let j = 0; j < 9; j++) {
    const a = Math.min(y1 + 2, row(j - 0.4)), b = Math.max(y0, row(j + 0.6));
    if (b >= a) break;
    const at = (i: number, y: number): number => vx + (i * tile) * (y - vy) / (y1 - vy);
    for (let i = -9; i < 9; i++) if ((i + j) % 2 === 0) d += `M${n(at(i, a))} ${n(a)}L${n(at(i + 1, a))} ${n(a)}L${n(at(i + 1, b))} ${n(b)}L${n(at(i, b))} ${n(b)}Z`;
  }
  return s + P(d, c2, 0) + L(`M-4 ${y0}H324`, INK, 3);
}
export const mug = (x: number, y: number, s: number, c: string, rot: number): string => G(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, `<path d="M8-4Q20-5 18 4T7 12" fill="none" stroke="${INK}" stroke-width="7"/><path d="M8-4Q20-5 18 4T7 12" fill="none" stroke="${c}" stroke-width="2.600"/>${P('M-11-10H11L9 13Q8 17 3 17H-3Q-8 17-9 13Z', c)}${L('M-10-3H10', '#ff4565', 4)}`);
