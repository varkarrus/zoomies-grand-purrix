// Quiet, Please!, part 5: everything the notices forbid. The other ways through the library, and whatever moves along them.
import type { MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { BINDINGS, BRASS, BURGUNDY, CREAM, DARK, GOLD, INK, IRON, PAPER, RED, WALNUT, WINE, gloss, lamp, matte, metal, notice, vec } from './library_hall.ts';
import { ARM, DESK, GAL, LR, LUSTRE, TABLE, TOPS, X0, X1 } from './library_plan.ts';
import { SPINES } from './library_things.ts';
import { DIAL } from './library_works.ts';

const RAD = Math.PI / 180, clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x), smooth = (x: number): number => { const y = clamp01(x); return y * y * (3 - 2 * y); }, frac = (x: number): number => x - Math.floor(x);

// --------------------------------------------------------------------------------------------- the issue desk

/** Up, wait, slam: 1 = held high, 0 = on the desk. */
export const STAMP = 2.6, stampUp = (t: number): number => { const f = frac(t / STAMP); return f < 0.5 ? 1 : f < 0.55 ? 1 - ((f - 0.5) / 0.05) ** 2 : f < 0.72 ? 0 : (1 - Math.cos(((f - 0.72) / 0.28) * Math.PI)) / 2; };
/** The OVERDUE stamp. It has been waiting for this. */
export function stamp(k: TrackKit, x: number, z: number, band = 0.4): void { // `band`: height of the brass round the block, whose top is at 0.4
  k.mover('stamp', { motion: (t, p, q) => { p.set(x, DESK + 0.15 + stampUp(t) * 9.5, z); q.identity(); }, solid: false, hazard: { kind: 'squash', radius: 3.1, offset: [0, 1.2, 0], when: (t) => stampUp(t) < 0.35 }, build: () => {
    k.box(9, 1.6, 6, gloss(WALNUT, [0, 0.5, 0], { round: 0.3 })); k.box(8.4, 0.5, 5.4, matte(RED)); k.box(9.2, band, 6.2, metal(BRASS, [0, 1.7, 0])); k.lathe([[1.2, 2.1], [0.9, 2.8], [0.8, 4], [1.5, 6], [2, 7.6], [1.7, 9], [0.8, 9.8], [0, 10]], gloss('#a8332f', undefined, { sides: 16 })); k.torus(1.05, 0.2, metal(GOLD, [0, 4.1, 0], { seg: 16, sides: 6 }));
    k.cyl(0.35, 40, metal(BRASS, [0, 9.8, 0], { sides: 8 }));
  } });
  k.sign({ at: [x, DESK + 0.06, z], rot: [-90, -90, 0], size: [8.4, 5.2], text: 'OVERDUE', fg: '#c8322c', border: '#c8322c', font: 'display' });
}

/** Ladders on rails, gliding along the shelves with nobody on them. Cats may climb them. */
export function ladder(k: TrackKit, name: string, o: { x: number; z: number; side: 1 | -1; reach: number; period: number; phase?: number; avoid?: number; net?: number }): void {
  const { x, z, side, reach, period, phase = 0, net = reach + 3 } = o, w = (Math.PI * 2) / period, H = 23, out = 4.4, lean = Math.atan2(out, H) / RAD; k.mover(name, { avoid: o.avoid ?? 3.2, motion: (t, p, q) => { p.set(x + Math.sin(t * w + phase) * reach, 0, z); if (side > 0) q.identity(); else q.set(0, 1, 0, 0); }, build: () => {
    k.group({ at: [0, 0, out], rot: [-lean, 0, 0] }, () => { k.box(3.8, H, 0.5, { mat: 'paint', only: 'collision', at: [0, 0.3, 0], surf: { type: 'scratch', foot: 'wood' } }); for (const s of [-1.8, 1.8]) k.box(0.55, H + 1.4, 0.7, gloss('#b5703f', [s, 0.6, 0], { solid: false })); for (let y = 2; y < H; y += 1.75) k.cyl(0.22, 3.4, metal(BRASS, [-1.7, y, 0], { rot: [0, 0, -90], sides: 7, solid: false })); });
    k.deco(() => { for (const s of [-1.8, 1.8]) k.cyl(0.6, 0.4, metal(IRON, [s - 0.2, 0.6, out], { rot: [0, 0, -90], sides: 12 })); k.box(5, 0.5, 0.9, metal(BRASS, [0, H - 1.2, 0.5])); });
  } });
  k.box(net * 2, H - 1.5, 1.4, { mat: '', only: 'collision', surf: 'kill', at: [x, 1.5, z - side * 1.7] }); // inside the bookcase: gliding by, a ladder can press its climber through the boards
}

// --------------------------------------------------------------------------------------------- the chandelier

/** Where cats come and go, as angles round the ring: from the gangway, to the balcony, from the clock, down to the marble. No candles there. */
const GATES = [-53, 150, 91, 250] as const, gate = (a: number): number => Math.min(...GATES.map((g) => Math.abs(((((a - g) % 360) + 540) % 360) - 180)));
/** A brass wheel with a carpet on it, on a chain seventy units long. It never quite hangs still. */
export function chandelier(k: TrackKit): void {
  const [cx, cy, cz] = LUSTRE, L = 66, d: V3 = [0.62, 0, -0.785], A = 0.041, w = 1.15; k.mat('lattice', { tex: 'grate', color: '#c98f35', color2: '#3a2638', scale: 7, spec: 0.6, foot: 'metal' });
  const paw = (s: number): void => { for (const [a, b, r, q] of [[0, 0.5, 1.5, 0.82], [-1.7, -1, 0.72, 1.2], [-0.62, -1.85, 0.74, 1.25], [0.62, -1.85, 0.74, 1.25], [1.7, -1, 0.72, 1.2]]) k.cyl(r * s, 0.03, matte(GOLD, [a * s, 0, b * s], { scale: [1, 1, q], sides: 20, id: 0.62 })); };
  k.mover('chandelier', { motion: (t, p, q) => { const a = A * Math.sin(t * w), s = Math.sin(a); p.set(cx + d[0] * s * L, cy + L * (1 - Math.cos(a)), cz + d[2] * s * L); q.set(d[2] * Math.sin(a / 2), 0, -d[0] * Math.sin(a / 2), Math.cos(a / 2)); }, build: () => {
    k.cyl(LR, 1.1, { mat: 'metal', tint: BRASS, top: 'lattice', at: [0, -1.1, 0], sides: 48, surf: { type: 'road', foot: 'metal' } }); k.deco(() => {
      k.torus(LR, 0.75, metal(GOLD, [0, -0.62, 0], { seg: 56, sides: 8 })); k.cyl(10.5, 0.1, matte(BURGUNDY, undefined, { sides: 40, id: 0.31 })); k.torus(10.5, 0.28, matte(GOLD, [0, 0.02, 0], { seg: 44, sides: 5 })); k.group({ at: [0, 0.11, 0], rot: 142 }, () => paw(2.6)); k.lathe([[0, -9], [1.2, -8], [0.6, -7], [3.4, -4.4], [5, -1.6], [5, -1.1]], metal(BRASS, undefined, { sides: 20 }));
      // from below, which is how everybody sees it first: ribs, and glass that catches the candles
      for (let a = 0; a < 360; a += 30) k.box(0.8, 0.8, 12, metal('#b87a2e', [Math.sin(a * RAD) * 10.8, -1.9, Math.cos(a * RAD) * 10.8], { rot: a })); k.torus(11, 0.35, metal(GOLD, [0, -1.9, 0], { seg: 36, sides: 5 }));
      for (const [r, n, y, h] of [[LR - 0.2, 36, -1.3, 2.3], [11, 24, -2.2, 1.8]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.lathe([[0, -h], [0.42, -h * 0.4], [0, 0]], (i % 3 ? gloss : lamp)(i % 3 ? '#fff0cc' : '#ffdf9c', [Math.sin(a) * r, y, Math.cos(a) * r], { sides: 5 })); }
      for (let a = 0; a < 360; a += 14.4) { const s = Math.sin(a * RAD), c = Math.cos(a * RAD); if (gate(a) < 24) continue; k.tube([[s * LR, -0.6, c * LR], [s * (LR + 1.8), -1.8, c * (LR + 1.8)], [s * (LR + 3), 0.2, c * (LR + 3)]], 0.3, metal(BRASS, undefined, { sides: 6 })); k.lathe([[0.4, 0], [1.4, 0.6], [1.5, 0.9]], metal(GOLD, [s * (LR + 3), 0.2, c * (LR + 3)], { sides: 10 })); k.cyl(0.55, 2.6, matte('#fff3d6', [s * (LR + 3), 1, c * (LR + 3)], { sides: 8 })); k.ball(0.6, lamp('#ffd88a', [s * (LR + 3), 4.4, c * (LR + 3)], { squash: 1.7, seg: 9 })); }
      for (const a of [5, 50, 121, 200, 278]) { const s = Math.sin(a * RAD), c = Math.cos(a * RAD); k.tube([[s * (LR - 0.3), 0, c * (LR - 0.3)], [s * 1.6, 24, c * 1.6]], 0.24, metal(BRASS, undefined, { sides: 5, straight: true, step: 6 })); k.ball(0.8, metal(GOLD, [s * (LR - 0.3), 0.4, c * (LR - 0.3)], { seg: 8 })); }
      k.torus(1.8, 0.5, metal(GOLD, [0, 24, 0], { seg: 20, sides: 7 })); k.cyl(0.5, L - 24, metal(BRASS, [0, 24, 0], { sides: 8 }));
    }); k.light([0, 8, 0], '#ffcf7a', { intensity: 1.5, radius: 46 });
  } });
  // where the ones who come down from the clock would otherwise land on the bridge
  k.box(0.9, 7, 27, { mat: 'paint', only: 'collision', at: [-37.7, GAL + 3.4, -10], surf: 'slick' }); k.deco(() => { k.box(0.7, 6.4, 26, gloss(DARK, [-37.7, GAL + 4, -10])); k.box(0.86, 5.6, 25.2, metal(BRASS, [-37.7, GAL + 4.4, -10])); for (const z of [-21, -10, 1]) k.box(0.8, 4.4, 0.8, gloss(DARK, [-37.7, GAL, z])); }); k.sign({ at: [-37.24, GAL + 7.2, -10], rot: 90, size: [24.6, 5.2], text: 'NO FLYING', fg: CREAM, bg: WINE, font: 'serif' }); k.sign({ at: [-38.16, GAL + 7.2, -10], rot: -90, size: [24.6, 5.2], text: 'THANK YOU FOR NOT\nSWINGING ON THE LAMP', fg: CREAM, bg: WINE, font: 'serif' });
}

// ------------------------------------------------------------------------------------------------- the clock

/** The spring nobody may touch. It throws cats out through the open heart of the dial. */
export const SPRING: V3 = [157, GAL, 11.4];
export function mainspring(k: TrackKit): void {
  const [x, y, z] = SPRING; k.bouncePad(SPRING, { r: 4, power: 56 }); k.deco(() => { const c: V3[] = Array.from({ length: 60 }, (_, i): V3 => { const a = i * 0.32, r = 4.25 + i * 0.022; return [x + Math.sin(a) * r, y + 0.3, z + Math.cos(a) * r]; }); k.tube(c, 0.24, metal('#7f86a8', undefined, { sides: 5, step: 0.7 })); k.box(1.2, 1, 1.2, metal(GOLD, [x + Math.sin(18.9) * 5.7, y, z + Math.cos(18.9) * 5.7])); });
  notice(k, [146, y + 7.6, 13], 76, 'MAINSPRING\nDO NOT TOUCH', [8.6, 3.8], { post: 5.4 });
}

/** The wall map of the world, folded into a paper plane by a person or persons unknown. The Librarian's breath has kept it up ever since: halfway down the hall, and the only thing up there with room to land. */
export const PLANE: V3 = [8, 41, -20.5], NOSE = 259.5 * RAD, onPlane = (x: number, z: number, y = 0): V3 => [PLANE[0] + Math.sin(NOSE) * z + Math.cos(NOSE) * x, PLANE[1] + y, PLANE[2] + Math.cos(NOSE) * z - Math.sin(NOSE) * x];
/** Out of the dial and over the plane's tail; then off its nose, over the bridge and down behind the glass cases. */
export const BREATH: V3[] = [[106, 48, -5], [80, 46.4, -10.5], [52, 44.8, -13.4], [32, 43, -15.6]], AWAY: V3[] = [onPlane(0, 26, 3.4), [-34, 43, -28.6], [-48, 38.5, -31.8], [-62, 28, -36.2], [-74, 13.6, -41.4]];
export function paperPlane(k: TrackKit): void {
  k.mat('map', { color: '#ffffff', scale: 1, double: true, foot: 'paper', glsl: `vec2 g = uv/3.6; float w = fwidth(g.x) + fwidth(g.y), n = fbm3(vec3(uv*.085, 7.3)), land = smoothstep(-.006, .006, n - .5), cell = noise(uv*.13 + 5.) + .35*noise(uv*.31);
    vec3 c = cell < .5 ? ${vec('#f0b860')} : cell < .68 ? ${vec('#e88a72')} : cell < .86 ? ${vec('#a9c46a')} : ${vec('#f3dc8c')}; albedo = mix(${vec('#8fcfd6')}, c, land); albedo = mix(albedo, ${vec('#5b4a63')}, smoothstep(.02, .008, abs(n - .5))*.75);
    vec2 f = .5 - abs(fract(g) - .5); albedo *= 1. - .16*smoothstep(.02 + w, .0, min(f.x, f.y)); float fold = min(abs(abs(uv.x) - (5.6 - (uv.y + 16.)*.128)), abs(uv.y - 2.)); albedo *= 1. - .28*smoothstep(.22, .0, fold); albedo = mix(albedo, ${vec('#fff4da')}, step(uv.y, -15.1));` });
  k.mover('plane', { motion: (t, p, q) => { p.set(PLANE[0], PLANE[1] + 0.45 * Math.sin(t * 0.9), PLANE[2]); attitude(q, NOSE, 0.018 * Math.sin(t * 0.9 + 1), 0.035 * Math.sin(t * 0.63)); }, build: () => {
    const g = G.shape(), keel = G.shape(), T = -16, N = 20; for (const s of [1, -1]) { const q = (x0: number, y0: number, x1: number, y1: number, X0: number, Y0: number, X1: number, Y1: number): void => { const a: V3 = [s * X0, Y0, N], b: V3 = [s * X1, Y1, N], c: V3 = [s * x1, y1, T], d: V3 = [s * x0, y0, T]; if (s > 0) G.quad(g, a, b, c, d); else G.quad(g, b, a, d, c); };
      q(0, 0, 5.6, 0.1, 0, 0, 1, 0.05); q(5.6, 0.1, 12.4, 1.7, 1, 0.05, 1.8, 0.25); G.quad(keel, [s * 0.35, 0, T], [s * 0.35, 0, N], [0, -2, N], [0, -6.6, T]); }
    k.add(g, { mat: 'map', world: true, id: 0.52, surf: { type: 'road', foot: 'paper' } }); k.add(keel, { mat: 'map', id: 0.7, solid: false });
    k.deco(() => { k.box(4.2, 0.05, 5, matte('#fff4da', [2.9, 0.1, -9.6])); k.box(3.5, 0.06, 4.3, matte('#4f7fb0', [2.9, 0.1, -9.6])); }); k.sign({ at: [2.9, 0.2, -9.6], rot: [-90, 180, 0], size: [3.4, 3.6], text: 'PAR\nAVION', fg: CREAM, font: 'serif' });
  } });
}

/** The Librarian herself has never been seen. She has been heard. */
export function shhh(k: TrackKit): void {
  const T = 5.6, end = AWAY[1]; for (let i = 0; i < 2; i++) k.mover(`shhh${i}`, { solid: false, motion: (t, p, q) => {
    const u = frac(t / T + i / 2), e = u * (0.75 + 0.25 * u), x = DIAL[0] + 1 + (end[0] - DIAL[0]) * e, turn = (u < 0.1 ? u / 0.1 : u > 0.86 ? 1 + (u - 0.86) / 0.14 : 1) * 45 * RAD; // edge on at either end: nobody sees it come or go
    p.set(x, DIAL[1] + 2 + (end[1] + 11 - DIAL[1]) * e + Math.sin(u * 9 + i) * 1.2, (i * 2 - 1) * 8 * Math.min(1, u * 3) + end[2] * e); q.set(0, Math.sin(turn), 0, Math.cos(turn));
  }, build: () => { k.sign({ at: [0, 0, 0], size: [22, 8], text: 'SHHH!', fg: '#fff3cf', font: 'brush', glow: 0.55, double: true }); } });
  // her breath: two thin layers of rising air, one up to the plane and one away from it. Whoever keeps gliding is carried
  const layer = (x0: number, y0: number, x1: number, y1: number, z: number, push: number): void => { k.zone('wind', [(x0 + x1) / 2, (y0 + y1) / 2 - 4.5, z], [x0 - x1, 9, 38], { dir: [-push, 40, -1.4], power: 3, rot: [0, 0, Math.atan2(y0 - y1, x0 - x1) / RAD] }); }; layer(114, 49, 30, 45.5, -12, 13); layer(-14, 45, -52, 41, -25, 10);
}

// ------------------------------------------------------------------------------------------------ the banister

export const BANISTER: V3[] = [[112.4, GAL - 0.43, -10.8], [104, GAL - 0.4, -14.2], [95, 25.3, -17.9], [84, 24.7, -22.5], [74.5, 23.6, -26.6], [62, 21.2, -32.2], [48, 17, -38.5], [36, 13.2, -44], [25, 10.7, -47.4], [15, 9.5, -49.3], [6, 9.2, -50.5]];
/** The old banister: straight across the stairs and down to the table, polished by generations of people who could not read. */
export function banister(k: TrackKit, sign: V3 = [112.8, GAL + 6, -15.2]): void {
  k.rail(BANISTER, { r: 0.55, mat: 'metal', tint: BRASS, sides: 10 }); const [x, y, z] = BANISTER[0];
  k.deco(() => {
    k.tube(Array.from({ length: 15 }, (_, i): V3 => { const a = i * 0.5, r = 2.2 - i * 0.12; return [x + Math.sin(a) * r * 0.9 + 0.2, y - 2.1 + Math.cos(a) * r, z - 0.4 + i * 0.03]; }), 0.5, metal(BRASS, undefined, { sides: 8 }));
    for (const i of [1, 3, 5, 6, 7, 8]) { const [a, b, c] = BANISTER[i]; k.lathe([[1.3, 0], [1.3, 0.8], [0.6, 1.8], [0.45, 3], [0.45, b - 1.6], [0.9, b - 0.7], [0.5, b]], metal('#b98432', [a, 0, c], { sides: 9 })); }
  });
  notice(k, sign, 90, 'NO\nSLIDING', [5.4, 4], { post: 3.6, back: 'OR\nCLIMBING' });
}

// ----------------------------------------------------------------------------------------- the pair of shoes

/** Sensible shoes, side by side on a mat, still warm. */
export function shoes(k: TrackKit, at: V3, rot: number): void {
  k.group({ at, rot }, () => {
    k.box(13, 0.25, 9, { ...matte('#6b5146'), surf: { type: 'road', foot: 'carpet' } }); for (const q of [-1, 1]) {
      k.box(3.4, 3, 8.4, { mat: 'paint', only: 'collision', at: [q * 2.5, 0.2, 0] });
      k.deco(() => k.group({ at: [q * 2.5, 0.25, 0], rot: q * 4 }, () => { const c = '#5b3a33'; k.box(3.3, 0.5, 8.2, gloss('#2c1a1f', undefined, { round: 0.24 })); k.box(3, 1.1, 2.6, gloss('#2c1a1f', [0, -0.02, -2.7])); k.ball(1.75, gloss(c, [0, 1.35, 2.1], { scale: [0.98, 0.86, 1.32], seg: 16 })); k.ball(1.75, gloss(c, [0, 1.9, -1.9], { scale: [0.92, 1.05, 1.15], seg: 16 })); k.box(2.7, 1.7, 3.4, gloss(c, [0, 1, 0], { round: 0.7 })); k.cyl(1.2, 0.2, matte('#231319', [0, 3.35, -1.9], { sides: 14 })); for (const z of [0.3, 1.1, 1.9]) k.tube([[-1, 2.5 - z * 0.1, z], [0, 2.95 - z * 0.12, z + 0.1], [1, 2.5 - z * 0.1, z]], 0.13, matte(CREAM, undefined, { sides: 5 })); k.ball(0.42, matte(CREAM, [-0.5, 2.95, 0], { seg: 7, squash: 0.5 })); k.ball(0.42, matte(CREAM, [0.5, 2.95, 0], { seg: 7, squash: 0.5 })); }));
    }
    k.sign({ at: [0, 0.3, 3.9], rot: [-90, 0, 0], size: [11, 1.2], text: 'WIPE YOUR PAWS', fg: CREAM, font: 'serif' });
  });
}

// ------------------------------------------------------------------------------------- the last lap: the flock

/** The way of the books once the clock has struck: from the gate on the landing up over the chandelier and the gangway, a wide turn over the west end, and down to the finish line. */
const WAY = G.curve(([[104.9, 25.45, 14.7], [91, 26.7, 13], [77, 28, 11.2], [58, 29.8, 17.4], [38, 31.6, 25], [18, 33.4, 27], [-4, 35.2, 26.6], [-22, 36.4, 26.2], [-34, 36.7, 28.6], [-50.6, 35.1, 37.8], [-67.25, 31.8, 46.58], [-80, 28.8, 50], [-92.75, 26, 46.58], [-102.08, 23.2, 37.25], [-105.5, 20.4, 24.5], [-102.08, 17.6, 11.75], [-92.75, 14.9, 2.42], [-80, 12.3, -1], [-65.5, 10, -0.8]] as V3[]).map((p) => ({ p })), { step: 0.25 });
const SLOTS = Math.round(WAY[WAY.length - 1].s / 15.3), slot = (i: number): G.Frame => WAY[Math.round((Math.min(SLOTS, Math.max(0, i)) / SLOTS) * (WAY.length - 1))], onBook = (i: number, d: number): V3 => { const f = slot(i); return [f.pos.x + f.tan.x * d, f.pos.y + f.tan.y * d, f.pos.z + f.tan.z * d]; };
/** One every 15 units. Some never woke up; the third gap is over the bridge, whose road keeps its view that way. */
const MISSING = [3, 7, 10];
/** The ones with arrows on their backs once they are in the air; none where the bend begins. */
const QUICK = [1, 5, 13];
/** Until then they stand on the highest shelf of all, on the south side of the vault, out of everybody's reach. */
const HIGH = 66.8, WALL = -33.4;
/** Length and width of a book; the ones in the bend are atlases, and the ones on either side of a gap are so thick that they stick out over it by MORE. */
const BL = 14.9, BW = 12, ATLAS = 17, MORE = 2.4, here = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 };
interface Bird { bed: number; w: number; l: number; at: V3; yaw: number; pitch: number; bank: number; go: number; i: number }
/** Two pillars and the rod of the stamp: a book that has to squeeze past one of them holds the wing on that side up. */
const TIGHT = [[38, 17.5], [31.25, 38], [-32.25, 38]] as const;
const tight = (b: Bird, s: number): boolean => TIGHT.some(([x, z]) => { const dx = x - b.at[0], dz = z - b.at[2], c = Math.cos(b.yaw), q = Math.sin(b.yaw), side = (dx * c - dz * q) * s; return side > 0 && side < b.w / 2 + 12 && Math.abs(dx * q + dz * c) < b.l / 2 + 4; });
/** Place and attitude of one book at a time, written into `here`: off the wall, down in a dive, and into line. */
function fly(b: Bird, t: number, c: MotionContext): void {
  const f = c.finalT < 0 ? 0 : smooth((c.finalT - b.go) / 5.5), bow = Math.sin(Math.PI * f); let turn = b.yaw - Math.PI; turn -= Math.PI * 2 * Math.round(turn / (Math.PI * 2));
  here.x = b.bed + (b.at[0] - b.bed) * f * f; here.y = b.at[1] + (HIGH + b.l / 2 - b.at[1]) * (1 - f) * (1 - f) + f * 0.32 * Math.sin(t * 2.2 - b.i * 0.8); here.z = WALL + (b.at[2] - WALL) * smooth(f * 1.6);
  here.yaw = Math.PI + turn * f; const p = smooth(f * 1.8); here.pitch = b.pitch * p - (Math.PI / 2) * (1 - p) + bow * 0.5; here.roll = bow * 0.55 + b.bank * p + f * 0.035 * Math.sin(t * 1.7 + b.i * 1.3);
}
/** Yaw, then pitch, then roll. */
function attitude(q: { set(x: number, y: number, z: number, w: number): unknown }, yaw: number, pitch: number, roll: number): void { const c1 = Math.cos(pitch / 2), s1 = Math.sin(pitch / 2), c2 = Math.cos(yaw / 2), s2 = Math.sin(yaw / 2), c3 = Math.cos(roll / 2), s3 = Math.sin(roll / 2); q.set(s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3); }

/** The clock strikes, and the books take off. Some of them hold still long enough to be a road. */
export function flock(k: TrackKit): void {
  const titles = ['GONE WITH\nTHE WIND', 'JONATHAN\nLIVINGSTON\nSEA-GULP', 'WUTHERING\nBITES', 'PETER\nPAWN', 'BLACK\nBEAUTY\nSLEEP', 'THE HOBBIT\n(SECOND\nBREAKFAST)', 'PURRIDE &\nPREJUDICE', 'WAR AND\nPIECE\nOF FISH', 'MOBY\nLICK', 'CRIME &\nPUNISHMENT\n(you know)', 'A TAIL OF\nTWO KITTIES', 'OF MICE', 'CATCH-22\n(MICE)', 'FUR FROM\nTHE MADDING\nCROWD', 'THE OLD CAT\nAND THE SEA', 'THINGS FALL\nOFF SHELVES', 'THE\nEND']; // 17 books, and the last one ends it
  const birds: Bird[] = []; let shelf = X1 - 4; for (let j = 0; j <= SLOTS; j++) { if (MISSING.includes(j)) continue; const i = birds.length, f = slot(j), more = MISSING.includes(j + 1) ? MORE : MISSING.includes(j - 1) ? -MORE : 0, a = slot(j - 0.5).tan, b = slot(j + 0.5).tan; let turn = Math.atan2(b.x, b.z) - Math.atan2(a.x, a.z); turn -= Math.PI * 2 * Math.round(turn / (Math.PI * 2)); const w = Math.abs(turn) > 0.45 ? ATLAS : BW; shelf -= w / 2 + 0.55; const bed = shelf; shelf -= w / 2 + 0.55; birds.push({ bed, w, l: BL + Math.abs(more), at: onBook(j, more / 2), yaw: Math.atan2(f.tan.x, f.tan.z), pitch: -Math.asin(f.tan.y), bank: -turn * 0.4, go: 0.5 + i * 0.24, i }); }
  k.mat('wing', { color: '#fff3d8', double: true, foot: 'paper' });
  // the highest shelf, on either side of the nave; the south side is where the classics are
  k.prop('classic', () => { k.box(8.6, 12, 1.7, gloss('#ffffff', [0, 0, 0], { id: 0.35 })); for (const y of [1.2, 10.4]) k.box(8.7, 0.3, 1.8, metal(GOLD, [0, y, 0], { id: 0.6 })); k.box(4.4, 3, 1.84, matte('#f4e3bd', [0, 5.6, 0], { id: 0.6 })); });
  k.deco(() => { for (const q of [-1, 1]) { k.box(X1 - X0 - 1, 1, 5.4, gloss(WALNUT, [(X0 + X1) / 2, HIGH - 1, q * 34.5])); k.box(X1 - X0 - 1, 0.5, 0.4, metal(BRASS, [(X0 + X1) / 2, HIGH - 0.8, q * 31.8])); for (let x = X0 + 8; x < X1; x += 15.875) k.extrude([[0, 0], [0, 4], [3.6, 4], [3.6, 3.2], [1, 1.2]], 0.9, { ...matte(DARK, [x, HIGH - 5, q * 36.4]), rot: q > 0 ? 90 : -90 }); }
    for (let i = 0; i < 17; i++) k.place('classic', { at: [-112 + i * 14, HIGH, 34.4], rot: 180, tint: BINDINGS[(i * 7) % BINDINGS.length] }); for (let x = shelf - 5, i = 1; x > X0 + 6; x -= 11 + i, i++) k.place('classic', { at: [x, HIGH, -34.4], tint: BINDINGS[i % BINDINGS.length] }); });
  const title = (b: Bird): void => { k.sign({ at: [0, 0.04, 0], rot: [-90, 180, 0], size: [b.w - 2.6, b.l - 3.4], text: titles[b.i], fg: GOLD, font: 'serif' }); };
  for (const b of birds) {
    const W = b.w, L = b.l, c = BINDINGS[(b.i * 3) % BINDINGS.length] === '#efe0bd' ? '#5a6fb0' : BINDINGS[(b.i * 3) % BINDINGS.length];
    k.mover(`book${b.i}`, { motion: (t, p, q, ctx) => { fly(b, t, ctx); p.set(here.x, here.y, here.z); attitude(q, here.yaw, here.pitch, here.roll); }, build: () => {
      k.box(W, 2, L + 0.9, { mat: 'paint', only: 'collision', at: [0, -2, 0], surf: { type: 'road', foot: 'paper' } });
      k.deco(() => { for (const y of [-2, -0.35]) k.box(W, 0.35, L, matte(c, [0, y, 0], { id: 0.35 })); /* not glossy: that shows the lamps as big pale discs */ k.box(W - 1, 1.4, L - 0.8, matte('#f4e3bd', [0, -1.68, 0])); k.cyl(1, W, gloss(c, [-W / 2, -1, -L / 2 + 0.1], { rot: [0, 0, -90], sides: 8, id: 0.35 })); for (const s of [-1, 1]) { k.box(0.22, 0.05, L - 1.4, metal(GOLD, [s * (W / 2 - 0.8), 0, 0], { id: 0.6 })); k.box(W - 1.4, 0.05, 0.22, metal(GOLD, [0, 0, s * (L / 2 - 0.8)], { id: 0.6 })); } });
      if (!QUICK.includes(b.i)) title(b);
    } });
    if (QUICK.includes(b.i)) k.mover(`title${b.i}`, { solid: false, motion: (t, p, q, ctx) => { if (ctx.finalT >= b.go + 4) { p.set(0, -400, 0); return; } fly(b, t, ctx); p.set(here.x, here.y, here.z); attitude(q, here.yaw, here.pitch, here.roll); }, build: () => title(b) }); // its title makes room for the arrows
    if (QUICK.includes(b.i)) k.mover(`chevrons${b.i}`, { motion: (t, p, q, ctx) => { if (ctx.finalT < b.go + 4) { p.set(0, -400, 0); return; } fly(b, t, ctx); p.set(here.x, here.y, here.z); attitude(q, here.yaw, here.pitch, here.roll); }, build: () => { k.boostPad([0, 0.05, -1], 0, { w: 6, l: 7 }); } }); // nothing glows on the shelf
    for (const s of [-1, 1] as const) { const up = tight(b, s) ? 1 : 0; k.mover(`wing${b.i}${s < 0 ? 'r' : 'l'}`, { solid: false, motion: (t, p, q, ctx) => {
      if (ctx.finalT < b.go - 0.6) { p.set(0, -400, 0); return; } fly(b, t, ctx); const f = clamp01((ctx.finalT - b.go + 0.6) / 0.8), cy = Math.cos(here.yaw), sy = Math.sin(here.yaw), cr = Math.cos(here.roll), sr = Math.sin(here.roll), hx = s * (W / 2 - 0.4), X = hx * cr + 0.7 * sr, Y = hx * sr - 0.7 * cr, z1 = Y * Math.sin(here.pitch);
      p.set(here.x + X * cy + z1 * sy, here.y + Y * Math.cos(here.pitch), here.z - X * sy + z1 * cy); const beat = 0.12 + 1.2 * up + (0.62 - 0.54 * up) * Math.sin(t * 9.5 - b.i * 0.9); attitude(q, here.yaw, here.pitch, here.roll + s * (-1.45 + (1.45 + beat) * f));
    }, build: () => { const g = G.shape(), n = 5; for (let i = 0; i < n; i++) { const z0 = -BL / 2 + 1 + i * 2.35, z1 = z0 + 2.75, r = 8.2 * (1 - 0.13 * i), y = 0.05 * i; G.quad(g, [0, y, z1], [s * r * 0.72, y + 0.5, z1 - 0.6], [s * r * 0.72, y + 0.5, z0 - 0.6], [0, y, z0]); G.quad(g, [s * r * 0.72, y + 0.5, z1 - 0.6], [s * r, y + 0.1, z1 - 1.6], [s * r, y + 0.1, z0 - 1.2], [s * r * 0.72, y + 0.5, z0 - 0.6]); } k.add(g, { mat: 'wing', id: 0.5, solid: false }); } }); }
  }
  // the gate that keeps everybody off the empty air until there is something to run on
  k.mover('gate', { motion: (_t, p, q, c) => { const f = c.finalT < 0 ? 0 : smooth((c.finalT - 1) / 1.5), a = -f * 0.86; p.set(X1 - 14.8, GAL, 16.4); q.set(0, Math.sin(-a), 0, Math.cos(-a)); }, build: () => k.group({ at: [0, 0, -6.8] }, () => {
    k.box(0.6, 3.6, 6.8, { mat: 'paint', only: 'collision', at: [0, 0, 3.4], surf: 'slick' }); k.deco(() => { for (let i = 0; i <= 5; i++) k.box(0.4, 3.2, 0.4, metal(IRON, [0, 0, 0.3 + i * 1.24])); for (const y of [0.4, 3.1]) k.box(0.7, 0.45, 6.8, metal(BRASS, [0, y, 3.4])); }); k.sign({ at: [0.5, 1.9, 3.4], rot: 90, size: [6, 1.9], text: 'NOTHING TO SEE HERE', fg: INK, bg: PAPER, border: BRASS, font: 'serif' });
  }) });
  // small fry: three swarms, each drawn twice, wings up and wings down, and shown by turns
  k.prop('booklet0', () => { for (const s of [-1, 1]) { k.box(3.4, 0.35, 4.4, matte('#ffffff', [s * 1.5, 0.95, 0], { rot: [0, 0, s * 34] })); k.box(3, 0.5, 4, matte('#ffeccb', [s * 1.42, 1.35, 0], { rot: [0, 0, s * 34] })); } }); k.prop('booklet1', () => { for (const s of [-1, 1]) { k.box(3.4, 0.35, 4.4, matte('#ffffff', [s * 1.55, -0.6, 0], { rot: [0, 0, -s * 24] })); k.box(3, 0.5, 4, matte('#ffeccb', [s * 1.5, -0.2, 0], { rot: [0, 0, -s * 24] })); } });
  [[8, 0.42, 0, 58, 88, 25, 11], [30, -0.36, 2, 48, 70, 22, 9], [-40, 0.3, 4, 66, 62, 24, 12]].forEach(([ox, w, ph, h, rx, rz, n], j) => { for (const pose of [0, 1]) k.mover(`swarm${j}${pose}`, { solid: false, motion: (t, p, q, c) => {
    const s = c.finalT < 0 ? -1 : c.finalT - j * 0.8, on = s > 0 && frac(t * 2.9 + j * 0.37) < 0.5 === (pose === 0), g = smooth(s / 7), a = ph + s * w, x = ox + Math.sin(a) * rx * (0.45 + 0.55 * g), z = Math.cos(a) * rz * g + 48 * (1 - g); p.set(x, on ? TOPS + 1 + (h - TOPS) * g + Math.sin(s * 0.9 + j) * 4 * g : 500, z); attitude(q, a + (w > 0 ? Math.PI / 2 : -Math.PI / 2), 0, (w > 0 ? 1 : -1) * 0.35 * g);
  }, build: () => { for (let i = 0; i < n; i++) { const a = Math.ceil(i / 2), sx = i % 2 ? 1 : -1; k.place(`booklet${pose}`, { at: [sx * a * 5.6 + Math.sin(i * 5.1) * 1.4, Math.sin(i * 2.3) * 2.2, -a * 5.2 + Math.cos(i * 3.7) * 1.2], tint: BINDINGS[(i * 3 + j) % BINDINGS.length], solid: false }); } } }); });
}

/** The floor of the hall is the home straight's: whoever comes down to it from the stairs, the galleries or the air would stand next to the finish line half a lap early.
 *  So there is an unseen lid over it (nobody gets that high from below, not even with a feather) and a curtain along the ropes: the fall ends there, with a rescue. */
export function nets(k: TrackKit): void {
  const kill = { mat: 'paint', only: 'collision', surf: 'kill' } as const, sheet = (a: V3, b: V3, c: V3, d: V3): void => { k.quad(a, b, c, d, kill); }, lid = (x0: number, x1: number, z0: number, z1: number, y: number): void => sheet([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
  const H = 23.9, LOW = 15.8, E = 58, line: [number, number][] = [[11.2, -44.4], ...ROPES, [E, -28.5]];
  for (let i = 1; i < line.length; i++) { const [a, b] = line[i - 1], [c, d] = line[i]; sheet([a, 0, b], [c, 0, d], [c, H, d], [a, H, b]); if (a > 30) sheet([a, H, 33.5], [c, H, 33.5], [c, H, d], [a, H, b]); }
  lid(-37, ROPES[2][0], -41, 33.5, H); lid(-37, -28, 33.5, 42, 22.6); lid(46, E, 33.5, 54.5, H); lid(E, X1, -28.5, 56, LOW); sheet([E, LOW, -28.5], [E, LOW, 54.5], [E, H, 54.5], [E, H, -28.5]); sheet([E, 0, -28.5], [X1, 0, -28.5], [X1, LOW, -28.5], [E, LOW, -28.5]);
  lid(-64, -53, -41, 41, 22.6); lid(-79, -64, -32, -12, 22.6);
}

/** Velvet ropes on brass posts, from the last chair to the pillar and along the foot of the stairs: [x, z] of the posts. */
export const ROPES: [number, number][] = [[17, -42.9], [23.4, -40.8], [31.25, -38], [36.4, -39.4], [42.4, -37], [48.6, -33.7]];
/** One velvet rope between two posts, on whatever floor (y) they stand. */
const swag = (k: TrackKit, [a, b]: [number, number], [c, d]: [number, number], y = 0): void => { k.tube([[a, y + 3.8, b], [(a * 3 + c) / 4, y + 2.7, (b * 3 + d) / 4], [(a + c) / 2, y + 2.3, (b + d) / 2], [(a + c * 3) / 4, y + 2.7, (b + d * 3) / 4], [c, y + 3.8, d]], 0.3, matte('#a02a44', undefined, { sides: 7 })); };
export function ropes(k: TrackKit): void {
  k.prop('ropepost', () => { k.lathe([[1.15, 0], [1.15, 0.25], [0.4, 0.6], [0.24, 0.9], [0.24, 3.6], [0.42, 3.7], [0.42, 4.1]], metal('#ffffff', undefined, { sides: 12 })); k.ball(0.5, metal('#ffffff', [0, 4.45, 0], { seg: 9 })); });
  k.deco(() => { const P: [number, number][] = [[12.6, -44], ...ROPES, [55, -30.2]]; P.forEach(([x, z], i) => { if (i !== 3) k.place('ropepost', { at: [x, 0, z], tint: GOLD }); if (!i) return; let [a, b] = P[i - 1], c = x, d = z; const pull = (n: number, from: number, to: number) => from + ((to - from) * n) / Math.hypot(c - a, d - b); if (i === 4) [a, b] = [pull(3.8, a, c), pull(3.8, b, d)]; if (i === 3) [c, d] = [pull(Math.hypot(c - a, d - b) - 3.8, a, c), pull(Math.hypot(c - a, d - b) - 3.8, b, d)]; swag(k, [a, b], [c, d]); }); });
  // and in the quiet room: whoever comes in too wide is shown to the clock's door
  const Q: [number, number][] = [[93, -42.6], [101, -47.4], [113, -49.2], [118.6, -51], [122.6, -53.4], [125.6, -56.1]]; k.deco(() => Q.forEach(([x, z], i) => { if (i < 5) k.place('ropepost', { at: [x, GAL, z], tint: GOLD }); if (i) swag(k, Q[i - 1], Q[i], GAL); }));
  k.sweep(Q.map(([x, z]) => ({ p: [x, GAL, z] as V3 })), [[-0.25, 0], [-0.25, 9], [0.25, 9], [0.25, 0]], { mat: 'paint', only: 'collision', surf: 'slick', step: 2 });
}

// ------------------------------------------------------------------------------------------------- the routes

export function ways(k: TrackKit): void {
  const [bx, , bz] = SPRING, T = TOPS;
  // up the book, over the desk, under the stamp
  k.boostPad([27, DESK + 0.02, 14.6], 90, { w: 6, power: 1.5 }); k.boostPad([45, DESK + 0.02, 13.6], 98, { w: 6 });
  k.alt('desk', { from: 'line', to: 'globe', weight: 0.4, skill: 0.2 }, [{ p: [-36, 0, 3], w: 4 }, { p: [-28, 0, 8], w: 4 }, { p: [-20, 0.5, 12], w: 4 }, { p: [-9, 3.7, 13.5], w: 4, jump: 'hold' }, { p: [23, DESK, 14.5], w: 6 }, { p: [38, DESK, 14.5], w: 6 }, { p: [48, DESK, 13], w: 5, air: true }, { p: [64, 0, 8], w: 5 }]);
  // through the middle shelf
  k.boostPad([71, 0.06, 59], -90, { w: 5 }); k.boostPad([47, 0.06, 59], -90, { w: 5 });
  k.alt('mice', { from: 'mice', to: 'canyon', weight: 0.4 }, [{ p: [114, 0, 46], w: 4 }, { p: [106, 0, 54], w: 3.5 }, { p: [94, 0, 58.6], w: 3 }, { p: [80, 0, 59], w: 2.8 }, { p: [58, 0, 59], w: 2.8 }, { p: [36, 0, 59], w: 2.8 }, { p: [24, 0, 56], w: 4 }, { p: [14, 0, 51], w: 4 }]);
  // up the drawers of the catalogue
  k.alt('drawers', { from: 'spines', to: 'bridge', weight: 0.35, skill: 0.3 }, [{ p: [95.5, 0, 71], w: 4 }, { p: [88, 0, 76.2], w: 3.4 }, { p: [81.5, 0.5, 80], w: 2.3 }, { p: [73, 2.8, 81.5], w: 2.2, jump: 'hold' }, { p: SPINES[0], w: 2, wall: 'L' }, { p: SPINES[4], w: 2, jump: 'hold' }, { p: [11, 6, 78.2], w: 4 }, { p: [-0.8, 6, 77.5], w: 4, jump: 'hold' }, { p: [-7, 12, 77.5], w: 4 }, { p: [-8, 12, 77.5], w: 4, jump: 'hold' }, { p: [-16, 18, 77.5], w: 4 }, { p: [-17, 18, 77.5], w: 4, jump: 'hold' }, { p: [-25, T, 78], w: 4 }, { p: [-32, T, 77.4], w: 4 }, { p: [-38.5, T, 74.4], w: 4 }, { p: [-43, T, 68], w: 5 }]);
  // straight on where the road bends, up the sisal and along the top of the shelf
  k.alt('shelves', { from: 'gap', to: 'merge', weight: 0.3, skill: 0.25 }, [{ p: [34, 0, 67.8], w: 5 }, { p: [23, 0, 63.6], w: 4 }, { p: [12, 0, 60.6], w: 3.4 }, { p: [3.9, 0, 60], w: 3, climb: true }, { p: [1, T, 60], w: 3 }, { p: [-10, T, 60.6], w: 3 }, { p: [-19, T, 60.8], w: 3 }, { p: [-27.4, T, 58.8], w: 3.4 }, { p: [-33, T + 1, 54.4], w: 3.2 }, { p: [-38.5, GAL, 47.8], w: 3.2 }, { p: [-42.2, GAL, 42], w: 4 }, { p: [-43.9, GAL, 36.6], w: 5 }]);
  // both of them: out of the mice's street and straight on up the sisal, for whoever sees that the one points at the other
  k.alt('staff', { from: 'mice', to: 'merge', weight: 0.1, skill: 0.6 }, [{ p: [114, 0, 46], w: 4 }, { p: [106, 0, 54], w: 3.5 }, { p: [94, 0, 58.6], w: 3 }, { p: [80, 0, 59], w: 2.8 }, { p: [58, 0, 59], w: 2.8 }, { p: [36, 0, 59], w: 2.8 }, { p: [24, 0, 59.4], w: 3.4 }, { p: [12, 0, 60], w: 3.4 }, { p: [3.9, 0, 60], w: 3, climb: true }, { p: [1, T, 60], w: 3 }, { p: [-10, T, 60.6], w: 3 }, { p: [-19, T, 60.8], w: 3 }, { p: [-27.4, T, 58.8], w: 3.4 }, { p: [-33, T + 1, 54.4], w: 3.2 }, { p: [-38.5, GAL, 47.8], w: 3.2 }, { p: [-42.2, GAL, 42], w: 4 }, { p: [-43.9, GAL, 36.6], w: 5 }]);
  // over the chandelier to the quiet room
  const arm = ARM.part('arm', 'tip').filter((_, i, a) => (a.length - 1 - i) % 2 === 0 && i > 1).map((q, i, a) => ({ p: q.p, w: q.w, ...(i === a.length - 1 ? { jump: 'hold' as const } : {}) })), c = LUSTRE;
  k.alt('chandelier', { from: 'arm', to: 'door', weight: 0.35, skill: 0.35 }, [...arm, { p: [c[0] - 6, c[1], c[2] + 5.5], w: 5 }, { p: [c[0] + 1.5, c[1], c[2] - 1.5], w: 5 }, { p: [c[0] + 6.5, c[1], c[2] - 11.3], w: 4, jump: 'hold' }, { p: [17.5, GAL, -30.5], w: 5 }, { p: [23, GAL, -40], w: 5.5 }, { p: [30, GAL, -49.6], w: 5.5 }, { p: [40, GAL, -55.4], w: 5.5 }, { p: [52, GAL, -57.4], w: 5.5 }, { p: [84, GAL, -58.6], w: 5.5 }, { p: [105, GAL, -61.5], w: 6 }]);
  // out of the clock by the wrong door, the whole length of the hall on one long breath, by way of the paper plane, over the bridge and down behind the glass cases
  k.alt('cuckoo', { from: 'spring', to: 'bend', weight: 0.35, skill: 0.3 }, [{ p: [186.8, GAL, -2.8], w: 5 }, { p: [181.6, GAL, 5.8], w: 5 }, { p: [173.5, GAL, 10.7], w: 4 }, { p: [165, GAL, 11.4], w: 3 }, { p: [bx, GAL + 0.3, bz], w: 3, air: true }, { p: [DIAL[0] + 14, 45.5, 5.4], w: 3, air: true }, { p: [DIAL[0], 52, 0.6], w: 4, air: true }, ...BREATH.map((p) => ({ p, w: 6, air: true })), { p: onPlane(0, -13), w: 5 }, { p: onPlane(0, 0), w: 4 }, { p: onPlane(0, 12), w: 3, jump: 'glide' }, ...AWAY.map((p) => ({ p, w: 5, air: true })), { p: [-84, 0, -46], w: 5 }, { p: [-97, 0, -47.6], w: 5 }]);
  // on the backs of the books
  k.alt('flock', { from: 'wheel2', to: 'desk', when: 'final', settle: 10, weight: 0.9, skill: 0.1 }, [{ p: [152, GAL, 2.5], w: 5 }, { p: [138, GAL, 5], w: 4 }, { p: [126.5, GAL, 7.6], w: 2.5 }, { p: [112, GAL, 13], w: 2.2 }, ...Array.from({ length: SLOTS + 1 }, (_, j) => (MISSING.includes(j) ? [] : MISSING.includes(j + 1) ? [{ p: onBook(j, 0), w: 4 }, { p: onBook(j, 5.6 + MORE), w: 4, jump: 'hold' as const }] : j === SLOTS ? [{ p: onBook(j, 0), w: 4 }, { p: onBook(j, 6), w: 4, jump: 'hold' as const }] : [{ p: onBook(j, 0), w: 4 }])).flat(), { p: [-44, 9, -0.3], w: 5, air: true }, { p: [-35.5, 0, 0], w: 6 }]);
  // down the banister
  k.boostPad([118.5, GAL + 0.06, -8.4], -112, { w: 5, l: 6 });
  k.alt('banister', { from: 'wheel2', to: 'lamps', weight: 0.4, skill: 0.2 }, [{ p: [152, GAL, -1.2], w: 5 }, { p: [138, GAL, -3.4], w: 3.4 }, { p: [126.5, GAL, -6.2], w: 2.8 }, { p: [117, GAL, -9.4], w: 2.5 }, ...BANISTER.map((p, i) => ({ p: [p[0], p[1] + 0.55, p[2]] as V3, w: 1, ...(i < BANISTER.length - 1 ? { rail: true } : { air: true }) })), { p: [-5, TABLE, -55.4], w: 5 }]);
  // whoever misses the table runs on underneath it, and need not be sad
  k.boostPad([-3, 0.02, -56], -90, { w: 6 }); k.boostPad([-34, 0.02, -56], -90, { w: 6 });
}
