// MIDNIGHT AQUARIUM: the way in. A walk-in Megalodon, life size, who has come through the window; the red carpet is his tongue.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { sheet } from '../props/home.ts';
import { C, flat, lamp, shine } from './aquarium_look.ts';
import { plate } from './aquarium_halls.ts';
import { turn } from './aquarium_life.ts';
import { DIVE, HOME, lift } from './aquarium_plan.ts';

const RAD = Math.PI / 180, S = { solid: false };
type P2 = [number, number];

/** His head as formulas: `v` runs from the nose (0) to the window (1). Half-width, height of the lip and of the brow, and how far into the hall he looks. */
const Z0 = 62.6, Z1 = 88.6, wide = (v: number): number => 20 * Math.sqrt(1 - (1 - v) ** 2) ** 0.78, lipY = (v: number): number => 10.8 - 5.6 * v ** 1.4, brow = (v: number): number => 15.6 + 9.6 * Math.sin((v * Math.PI) / 2), zed = (v: number): number => Z0 + (Z1 - Z0) * v;
const pow = (x: number, e: number): number => Math.sign(x) * Math.abs(x) ** e;
/** A point on his skin: `u` 0..1 from his left lip over the top to the other one, pushed out by `o`. */
const skinAt = (u: number, v: number, o = 0): V3 => { const c = pow(Math.cos(Math.PI * u), 0.8), s = pow(Math.sin(Math.PI * u), 0.75), r = Math.sqrt(1 - (1 - v) ** 2) ** 0.7; return [c * (wide(v) + o), lipY(v) + ((brow(v) - lipY(v)) * r + o) * s, zed(v) - o * (1 - v)]; };
/** The edge of the upper lip, from one corner of the mouth (-1) round the nose (0) to the other (1). */
const lip = (e: number, inset = 0): V3 => { const v = Math.min(1, Math.abs(e)) ** 1.7; return [Math.sign(e) * Math.max(0, wide(v) - inset), lipY(v), zed(v) + inset * (1 - v) * 0.9]; };

/** One tooth, standing on the origin, pointing up. Shark teeth are blades: that is how one tells them from cat's teeth. */
function tooth(k: TrackKit, at: V3, rot: V3, h: number, gold = false): void { k.cone(h * 0.46, h, { ...shine(gold ? '#ffc93d' : '#fffbe8', at, { rot, scale: [1, 1, 0.42], ...S }), sides: 4 }); }

export function meg(k: TrackKit): void {
  const skin = '#6488ae', pale = '#e3edf4', gum = '#ff8b98', flesh = '#b0375a', deep = '#5c1838';
  k.deco(() => {
    k.add(sheet(26, 14, (u, v) => skinAt(u, v)), shine(skin, undefined, { grad: 0.25 }));
    // pale round the mouth, with a wavy edge, as if somebody had painted him on a Friday
    k.add(sheet(44, 2, (u, v) => { const e = 1 - 2 * u, [x, y, z] = lip(e), h = (2.7 + 0.7 * Math.sin(e * 15)) * v, l = Math.hypot(x, 1e-6), q = Math.min(1, Math.abs(e)) ** 1.7; return [x + (x / l) * 0.28 * (0.3 + q), y - 0.15 + h, z - 0.32 * (1 - q)]; }), shine(pale));
    k.tube(Array.from({ length: 25 }, (_, i) => lip(-1 + i / 12, 0.6)), 0.95, { ...shine(gum), sides: 8, step: 1.2 });
    // the palate, with its ridges, and the way down
    k.add(sheet(18, 9, (u, v) => { const [x, y, z] = skinAt(1 - u, 0.03 + v * 0.97, -1.3); return [x, lipY(v) + (y - lipY(v)) * 0.62, z]; }), flat(deep)); for (const v of [0.3, 0.45, 0.6, 0.75, 0.9]) k.tube(Array.from({ length: 9 }, (_, i): V3 => { const [x, y, z] = skinAt(0.1 + i * 0.1, v, -1.5); return [x, lipY(v) + (y - lipY(v)) * 0.6, z]; }), 0.5, { ...flat(flesh), sides: 6, step: 2 });
    const back: P2[] = [[-18.6, 0], [-9.1, 0], [-9.1, 5.6], [9.1, 5.6], [9.1, 0], [18.6, 0], ...Array.from({ length: 13 }, (_, i): P2 => [18.6 * Math.cos((i / 12) * Math.PI), 5.4 + 14 * Math.sin((i / 12) * Math.PI)])]; k.extrude(back, 0.3, flat(deep, [0, 0, 87.1]));
    // teeth: two rows above, one below along the edge of the pit. One of them is gold (he saw a dentist once)
    for (const [row, n, h] of [[0, 23, 4.3], [1, 20, 3]] as V3[]) for (let i = 0; i < n; i++) { const e = -0.93 + (1.86 * i) / (n - 1), p = lip(e, 0.5 + row * 1.5), a = lip(e - 0.02), b = lip(e + 0.02), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD + 90, s = 1 - 0.34 * Math.abs(e); tooth(k, [p[0], p[1] + 0.1 - row * 0.2, p[2]], [180 + (row ? -12 : 5), yaw, 0], h * s, row === 0 && i === 7); }
    for (const q of [-1, 1]) {
      const jaw: V3[] = [lip(q, 0.6), [q * 18.2, 2.8, 87.2], [q * 14.6, 1.1, 82.6], [q * 11.7, 0.9, 75.6], [q * 10.7, 0.8, 67], [q * 10.5, 0.7, 59.6]]; k.tube(jaw, (v) => 0.95 + 0.25 * Math.sin(v * 3), { ...shine(gum), sides: 8, step: 1.4 }); k.ball(1.02, shine(gum, jaw[5], { seg: 10 }));
      const chin = jaw.map(([x, y, z]): V3 => [x + q * 1.7, y - 0.7, z + 0.2]); k.tube(chin, 1.7, { ...shine(pale), sides: 9, step: 1.6 }); k.ball(1.7, shine(pale, chin[5], { seg: 12 })); k.tube(chin.map(([x, y, z]): V3 => [x + q * 1.9, y - 0.8, z + 0.3]), 1.9, { ...shine(skin), sides: 9, step: 1.6 }); k.ball(1.9, shine(skin, [q * 14.1, -0.8, 59.9], { seg: 12 }));
      for (let i = 0; i < 10; i++) { const z = 60.6 + i * 2.35, x = 10.2 + Math.max(0, z - 71) ** 2 * 0.018; tooth(k, [q * x, 1.2, z], [8, q * -90, 0], 3.6 - 0.09 * i); }
      // eyes with heavy lids: it is long past closing time
      k.group({ at: [q * 12.6, 19.4, 71.4], rot: [0, q * 26, 0] }, () => { k.ball(3.5, shine('#4f749b', [0, 0, 1.6], { scale: [1.05, 1, 0.8], seg: 16 })); k.ball(2.9, { mat: 'eye', at: [0, 0, 0], seg: 22 }); k.ball(3.14, shine(skin, [0, 0, 0], { part: 0.5, seg: 18, rot: [18, 0, q * -13] })); });
      k.ball(0.75, flat('#24344e', [q * 3.1, 14.7, 63.9], { scale: [1.3, 0.7, 0.8], seg: 9 })); for (let i = 0; i < 4; i++) { const v = 0.72 + i * 0.06, P = [0.09, 0.14, 0.2, 0.26].map((u): V3 => skinAt(q > 0 ? u : 1 - u, v + 0.03 * Math.sin(u * 12), 0.05)); k.tube(P, 0.2, { ...flat('#33506f'), sides: 5, step: 0.9 }); }
      // the throat: ribs down both sides of the pit
      for (let i = 0; i < 7; i++) { const z = 62 + i * 4; k.tube([[q * 8.72, -17, z + 1.2], [q * 8.62, -6, z + 0.5], [q * 8.8, 0.2, z]], 0.5, { ...flat(flesh), sides: 6, step: 3 }); }
    }
    // a sticking plaster, where the window got him
    k.group({ at: [-4.8, 23.5, 74.6], rot: [-26, 10, 6] }, () => { for (const a of [38, -38]) { k.box(5.6, 0.16, 1.5, flat('#f0c9a0', [0, a > 0 ? 0 : 0.12, 0], { rot: a })); k.box(1.7, 0.2, 1.3, flat('#fbe3c6', [0, a > 0 ? 0 : 0.12, 0], { rot: a })); } });
    // ... and what he did to the window
    const glass = (x: number, y: number, dx: number, dy: number, n: number, w: number): void => { let p: V3 = [x, y, 88.3]; for (let i = 0; i < n; i++) { const a = Math.atan2(dy, dx) + (((i * 7 + Math.round(x * 3)) % 5) - 2) * 0.24, l = 2.4 + ((i * 5 + Math.round(y)) % 3) * 0.9, b: V3 = [p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, 88.3]; if (b[1] > 30.6 || b[1] < 8.2) break; k.tube([p, b], w * (1 - i / (n + 1)), { ...lamp('#e6fbff'), sides: 4, straight: true, step: 9 }); if (i === 1 && n > 3) glass(b[0], b[1], dy + dx * 0.4, dy * 0.6 - dx * 0.8, 2, w * 0.7); p = b; } };
    for (let i = 0; i < 13; i++) { const a = (10 + i * 13.4) * RAD, x = Math.cos(a) * 19.6, y = 5 + Math.sin(a) * 19.6; if (y > 8.3) glass(x, y, Math.cos(a), Math.sin(a), 4 + (i % 3), 0.13); }
    for (const [x, y, a] of [[24.6, 15.2, 34], [-23.6, 18.4, -28], [11.4, 26.6, 62]] as V3[]) k.box(6.4, 1.3, 0.12, flat('#cfd6de', [x, y, 88.2], { rot: [0, 0, a] }));
    // his tongue, laid out for visitors
    const way = [...lift(HOME.pts.slice(-2), 0.15), ...lift(DIVE.pts, 0.15)], tongue = k.curve(way).frames.filter((f) => f.pos.z > 47); const w = (z: number): number => 6.3 * Math.sqrt(Math.min(1, Math.max(0.02, (z - 47) / 7))); k.sweep(tongue.filter((_, i) => i % 2 === 0 || i < 8).map((f) => ({ p: [f.pos.x, f.pos.y, f.pos.z] as V3 })), (f) => { const h = w(f.pos.z); return [[-h, 0], [h, 0]]; }, { mat: 'tongue', step: 1 });
    k.box(12.4, 0.1, 5.2, flat('#8a5636', [0, 0.1, 42.6])); for (const q of [-1, 1]) for (let i = 0; i < 9; i++) k.box(0.7, 0.06, 0.12, flat('#c98f52', [q * 6.5, 0.11, 40.4 + i * 0.55])); k.sign({ at: [0, 0.24, 42.6], rot: [-90, 180, 0], size: [11, 3.4], text: 'WIPE YOUR PAWS', fg: '#ffe0a6', bg: '#8a5636' });
    k.sign({ at: [0, 11.4, 86.9], rot: 180, size: [13.5, 2.3], text: 'MIND THE TONSILS', fg: '#8dffce', bg: '#0c4a38', border: '#8dffce', glow: 0.9 });
  });
  // that thing at the back. Doctors have a word for it
  k.mover('uvula', { solid: false, motion: (t, p, q) => { p.set(0, 6.6, 86.6); turn(q, 5 * Math.sin(t * 1.7), 0, 13 * Math.sin(t * 1.25)); }, build: () => { k.tube([[0, 0.6, 0], [0, -1.2, 0], [0, -2.4, 0]], (v) => 0.55 + 0.5 * v, { ...shine('#ff6f86'), sides: 9 }); k.ball(1.12, shine('#ff6f86', [0, -2.7, 0], { seg: 12 })); } });
  // his mouth is wide open, but
  k.mover('closed', { solid: false, motion: (t, p, q) => { p.set(0, 17.6, 62.4); turn(q, 0, 180, 3.5 * Math.sin(t * 1.4)); }, build: () => { k.cyl(0.5, 0.3, { ...shine(C.gold, [0, -0.15, 0], { rot: [90, 0, 0] }), sides: 10 }); for (const x of [-3.3, 3.3]) k.tube([[0, 0, 0.2], [x, -2.1, 0.3]], 0.08, { ...flat(C.moon), sides: 4, straight: true }); k.box(9, 3.3, 0.24, flat(C.cream, [0, -5.3, 0.2])); k.sign({ at: [0, -3.65, 0.36], size: [8.6, 3], text: 'CLOSED', fg: C.red, border: C.red, shape: 'round', bg: C.cream }); } });
  // the small print
  k.group({ at: [13.2, 0, 52.6], rot: 196 }, () => { k.cyl(0.9, 0.35, { ...shine(C.gold), sides: 14 }); k.cyl(0.22, 3, { ...shine(C.gold), sides: 8 }); k.group({ at: [0, 3.4, 0], rot: [-24, 0, 0] }, () => { k.box(6.6, 4.4, 0.35, flat(C.ink, [0, -0.7, -0.2])); plate(k, [0, 1.5, 0.06], 0, [6.2, 4], 'MEG\n1.6 MILLION YEARS\nONE FILLING', C.cream, C.ink, { border: C.gold }); }); });
}
/** The sides of the pit: his throat, down to the window (from there on: `tunnel`). A strip of gum closes the slit between road and wall: whoever was spun into it fell out of the world. */
export function throat(k: TrackKit): void { for (const s of [-1, 1]) { k.sweep(lift(DIVE.pts, 0.07), (f) => (s < 0 ? [[-9.1, 0], [0.3 - f.w, 0]] : [[f.w - 0.3, 0], [9.1, 0]]), { ...flat('#c94a68'), surf: 'road', step: 1 }); k.box(0.8, 17, 30, flat('#8f2b4c', [s * 9.2, -16.2, 73], { grad: 0.6, surf: 'slick' })); k.box(0.9, 3.4, 28.4, { mat: '', only: 'collision', at: [s * 9.7, 0, 73.7], surf: 'slick' }); } }
