// CIRQUE DU SOMMEIL, part 6: the hall of mirrors. A maze without a roof, so that whoever comes gliding down from the tent finds the way in. Two of its mirrors stand across the road:
// one runs right at them, feels the glass under the paws, and leaps. Light strips on the floor bounce off them the way a cat is meant to. Whoever forgets slides along the glass and finds a way round.
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import { CATHEAD } from '../props/home.ts';
import { CREAM, GOLD, HALL, HAT2, INK, KICK1, KICK2, NAVY, ORANGE, P, PINK, PLUM, RAD, RED, TEAL, WHITE, type XZ } from './circus_plan.ts';

/** A run of mirrors from a to b, seen from the left of that way. Tall, in gold frames, each bent another way; behind them nothing but dark. */
export function mirrors(k: TrackKit, a: XZ, b: XZ, o: { h?: number; from?: number } = {}): void {
  const h = o.h ?? HALL.h, L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 7.4)), w = L / m, rot = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / RAD;
  k.group({ at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot }, () => {
    k.blocker(L, h + 6, 1, { at: [0, 0, -0.5] }); k.box(L, h, 0.4, P('gloss', PLUM, { at: [0, 0, -0.5], solid: false })); k.box(L + 0.4, 0.8, 1.4, P('gloss', GOLD, { at: [0, h, -0.4], solid: false }));
    for (let i = 0; i < m; i++) k.place(`glass${(i + (o.from ?? 0)) % 4}`, { at: [-L / 2 + (i + 0.5) * w, 0, 0], scale: [w / 7.4, h / 13, 1], solid: false });
  });
}
const TINTS: Hex[] = ['#d9efff', '#ffe4f0', '#e6e0ff', '#dffbf0'];
export function frames(k: TrackKit): void {
  const n = 12; for (let v = 0; v < 4; v++) k.prop(`glass${v}`, () => {
    // four shapes: an egg, an hourglass, a wave, and one that is nearly honest
    const half = (y: number): number => [2.9 - 1.1 * ((y - 5.2) / 5.4) ** 2, 1.7 + 1.1 * ((y - 5.6) / 4.6) ** 2, 2.5 + 0.35 * Math.sin(y * 1.5), 2.8][v], y0 = 0.9, y1 = 11, L: [number, number][] = [], R: [number, number][] = []; for (let i = 0; i <= n; i++) { const y = y0 + ((y1 - y0) * i) / n; R.push([half(y), y]); L.push([-half(y), y]); }
    const line = [...R, ...L.reverse()], big = line.map(([x, y]): [number, number] => [x * 1.13 + Math.sign(x) * 0.12, 6 + (y - 6) * 1.09]); k.extrude(big, 0.3, P('gloss', v % 2 ? GOLD : '#ffb52e')); k.extrude(line, 0.12, P('mirror', TINTS[v], { at: [0, 0, 0.26] })); k.ball(0.75, P('gloss', [RED, TEAL, PINK, ORANGE][v], { at: [0, 12.1, 0.3], seg: 9 }));
    for (const q of [-1, 1]) { k.box(0.3, 13, 0.7, P('gloss', '#8a4fc0', { at: [q * 3.53, 0, 0.1] })); k.ball(0.3, P('glow', '#ffe9a0', { at: [q * 3.55, 12.2, 0.6], seg: 6 })); }
  });
}

/** What one kicks off: a mirror on springs, framed in lights, with paw prints where the others have been and an arrow the way it goes. `beside` = how far its frame reaches on to the walls at its two ends
 *  (-x, +x). There must be no gap anywhere and no way over the top: whoever got behind the glass was behind the whole hall. */
export function trampolineGlass(k: TrackKit, w: { at: V3; rot: number }, turn: number, word: string, beside: [number, number] = [0, 0]): void {
  k.group({ at: w.at, rot: w.rot }, () => {
    const top = HALL.h + 6, x0 = -8 - beside[0], x1 = 8 + beside[1], m = (x0 + x1) / 2; k.blocker(x1 - x0, top - 10, 1.4, { at: [m, 10, -0.7] }); k.box(x1 - x0, HALL.h - 10, 0.5, P('gloss', PLUM, { at: [m, 10, -0.36], solid: false })); k.box(x1 - x0 + 0.4, 0.8, 1.4, P('gloss', GOLD, { at: [m, HALL.h, -0.5], solid: false }));
    beside.forEach((b, i) => { if (!b) return; const x = (i ? 1 : -1) * (8 + b / 2); k.blocker(b, 10, 1.4, { at: [x, 0, -0.7] }); k.box(b, 10, 0.5, P('gloss', PLUM, { at: [x, 0, -0.36], solid: false })); });
  });
  k.group({ at: w.at, rot: w.rot }, () => k.sign({ at: [0, 13, 0.3], size: [13, 2.2], text: word, font: 'display', fg: INK, bg: GOLD, shape: 'round' }));
  k.group({ at: w.at, rot: w.rot }, () => k.deco(() => {
    for (const q of [-1, 1]) { k.box(1.1, 11.6, 2, P('gloss', '#ff5da0', { at: [q * 8.5, 0, -0.6] })); for (let i = 0; i < 6; i++) k.ball(0.42, P('glow', i % 2 ? '#fff0a8' : '#ff9fd0', { at: [q * 8.5, 1.2 + i * 2, 0.5], seg: 7 })); } k.box(18.4, 1.3, 2, P('gloss', '#ff5da0', { at: [0, 10.4, -0.6] })); for (let i = 0; i < 9; i++) k.ball(0.42, P('glow', i % 2 ? '#ff9fd0' : '#fff0a8', { at: [-8 + i * 2, 11, 0.5], seg: 7 }));
    for (const [x, y, a] of [[-3.4, 2.4, 14], [-1.6, 3.6, 30], [0.6, 2.2, -8], [2.2, 4.2, 22]]) k.group({ at: [x, y, 0.04], rot: [0, 0, a + turn * 40] }, () => { k.extrude(Array.from({ length: 9 }, (_, i): XZ => [Math.cos((i / 9) * 6.283) * 0.5, Math.sin((i / 9) * 6.283) * 0.42]), 0.04, P('paint', '#ff7fb4')); for (const t of [-0.55, 0, 0.55]) k.extrude(Array.from({ length: 7 }, (_, i): XZ => [t + Math.cos((i / 7) * 6.283) * 0.22, 0.72 - Math.abs(t) * 0.3 + Math.sin((i / 7) * 6.283) * 0.24]), 0.04, P('paint', '#ff7fb4')); });
    const way = -turn; /* seen from in front, the left of the one who comes is -x */ for (let i = 0; i < 3; i++) { const x = way * (-3.6 + i * 3.2); k.extrude([[0, -1.5], [way * 1.1, -1.5], [way * 2.6, 0], [way * 1.1, 1.5], [0, 1.5], [way * 1.5, 0]].map(([p, q]): XZ => [p, q]), 0.1, P('glow', i === 2 ? '#fff0a8' : '#ffb52e', { at: [x, 7.4, 0.06] })); }
  }));
}

/** Strips of light in the floor, from mirror to mirror. */
export function beam(k: TrackKit, pts: XZ[]): void {
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD; for (let s = 3; s < L - 2; s += 4.6) { const u = s / L; k.extrude([[-1, -1.3], [0, -0.4], [1, -1.3], [1, 0], [0, 1], [-1, 0]], 0.05, P('glow', '#ffd25a', { at: [a[0] + (b[0] - a[0]) * u, 0.03, a[1] + (b[1] - a[1]) * u], rot: [-90, yaw + 180, 0], solid: false })); } }
}

/** A dark closed room behind a real mirror: the doubles run in it. */
export function room(k: TrackKit, x0: number, x1: number, z0: number, z1: number, open: 'E' | 'W'): void {
  const h = HALL.h + 0.2; k.box(Math.abs(x1 - x0), 0.1, z1 - z0, P('dark', undefined, { at: [(x0 + x1) / 2, 0.02, (z0 + z1) / 2], solid: false })); k.box(Math.abs(x1 - x0) + 0.6, 0.5, z1 - z0, P('dark', undefined, { at: [(x0 + x1) / 2, h, (z0 + z1) / 2], solid: false }));
  k.box(0.4, h, z1 - z0, P('dark', undefined, { at: [open === 'E' ? x0 : x1, 0, (z0 + z1) / 2], solid: false })); for (const z of [z0, z1]) k.box(Math.abs(x1 - x0), h, 0.4, P('dark', undefined, { at: [(x0 + x1) / 2, 0, z], solid: false }));
}
/** A real mirror in a real frame. */
export function living(k: TrackKit, at: V3, rot: number, w: number, stretch: V3, lead: number, name: string): void {
  const h = 11; F.mirror(k, { at, rot, w, h, stretch, lead }); k.group({ at, rot }, () => { k.blocker(w + 2.4, HALL.h + 6, 0.5, { at: [0, 0, -0.8] }); }); /* as high as its neighbours, and across the chink between two frames */ k.group({ at, rot }, () => k.deco(() => { for (const q of [-1, 1]) k.box(0.55, h + 1, 1.2, P('gloss', GOLD, { at: [q * (w / 2 + 0.25), 0, 0] })); k.box(w + 1, HALL.h - h, 1.26, P('gloss', GOLD, { at: [0, h, 0] })); for (let i = 0; i <= Math.round(w / 2); i++) k.ball(0.32, P('glow', '#ffe9a0', { at: [-w / 2 + i * 2, h + 0.9, 0.7], seg: 6 })); }));
  const q = rot * RAD; k.sign({ at: [at[0] + Math.sin(q) * 0.8, h + 0.95, at[2] + Math.cos(q) * 0.8], rot, size: [Math.min(w - 2, 9), 1.3], text: name, font: 'display', fg: INK });
}

export function hallOfMirrors(k: TrackKit, kicks: { first: ReturnType<typeof F.kickTurn>; second: ReturnType<typeof F.kickTurn> }): void {
  const { x0, x1, z0, z1 } = HALL, [ax, , az] = KICK1, [bx] = KICK2; frames(k); k.box(x1 - x0, 0.4, z1 - z0, { mat: 'hallfloor', at: [(x0 + x1) / 2, -0.4, (z0 + z1) / 2] });
  // the way in, with a mirror on either side that is alive
  mirrors(k, [ax - 8, 131], [ax - 8, 104]); room(k, ax - 26, ax - 8.6, 131, 158, 'E'); living(k, [ax - 8, 0, 137.8], 90, 12.4, [0.62, 1.75, 0.8], 0, 'THE NEW YOU'); living(k, [ax - 8, 0, 151.6], 90, 12.4, [1.8, 0.78, 1.5], 0, 'AFTER DINNER'); mirrors(k, [ax - 5.6, 163], [ax - 8, 158.4], { from: 2 });
  mirrors(k, [ax + 8, 104], [ax + 8, 130], { from: 1 }); room(k, ax + 8.6, ax + 26, 130, 147, 'W'); living(k, [ax + 8, 0, 138.4], -90, 15, [1, 1, 1], 9, 'YOU, BUT FASTER'); mirrors(k, [ax + 8, 147], [ax + 8, az - 8], { from: 3 });
  trampolineGlass(k, kicks.first.wall, 1, 'RUN AT IT. LEAP!');
  // across to the second one
  mirrors(k, [ax + 8, az - 8], [bx - 6, az - 8], { from: 1 }); mirrors(k, [bx - 9, az + 9], [ax + 21, az + 9], { from: 2 }); trampolineGlass(k, kicks.second.wall, -1, 'AND AGAIN!', [3.4, 0]);
  // round behind the first one: a corridor for those who had been thinking of something else. Somebody has dropped a whole bucket of popcorn in it.
  mirrors(k, [ax + 21, az + 9], [ax + 21, 195], { from: 1 }); mirrors(k, [ax + 21, 195], [bx - 8, 198], { from: 3 }); mirrors(k, [bx - 9, 198], [bx - 9, az + 9], { from: 0 });
  mirrors(k, [ax - 3, 212], [ax - 4.4, 190], { from: 2 }); mirrors(k, [ax - 4.4, 190], [ax + 4.9, az + 6.2], { from: 1 }); mirrors(k, [bx - 9, 215], [ax - 3, 212], { from: 1 });
  k.road([{ p: [ax + 3, 0.05, az + 12], w: 4.6 }, { p: [ax + 7, 0.05, 194], w: 5.4 }, { p: [ax + 18, 0.05, 203.5], w: 5.4 }, { p: [bx - 11, 0.05, 206.5], w: 5.4 }], { mat: 'popcorn', thick: 0, step: 2 });
  // and out: a bay for those who miss the second, and the door
  mirrors(k, [bx + 6, az + 4.9], [bx + 21.6, az + 7.6], { from: 0 }); mirrors(k, [bx + 21.6, az + 7.6], [bx + 23, 190], { from: 2 }); mirrors(k, [bx + 23, 190], [bx + 9, 206], { from: 1 }); mirrors(k, [bx + 9, 206], [bx + 9, z1], { from: 3 }); mirrors(k, [bx - 9, z1], [bx - 9, 215]);
  beam(k, [[HAT2[0], 122], [ax, az - 0.6], [bx - 0.6, az], [bx, 212]]);
  nets(k, [[-175, -159.1, 104, 217], [-159.1, -152.5, 169.5, 182], [-159.1, -155.9, 182, 213.8], [-159.1, -135, 213.8, 217], [-135, -113.5, 215.2, 217], [-140, -73, 104, 158], [-102, -82, 158, 165], [-93, -82, 165, 172], [-77, -73, 158, 206], [-90, -73, 207, 217]]);
  shell(k); k.sign({ at: [ax - 7.1, 10.4, az - 10], rot: 60, size: [6, 1.7], text: 'IN?', font: 'display', fg: INK, bg: WHITE, shape: 'arrow' });
  k.light([ax, 9, 140], '#ff9fe0', { radius: 26, intensity: 0.9 }); k.light([ax + 26, 9, az], '#9fd0ff', { radius: 28, intensity: 0.9 }); k.light([bx, 9, 196], '#ffd9a0', { radius: 24, intensity: 0.8 });
}

/** The paw waits wherever nobody should ever be: in the dark behind the mirrors ([x0, x1, z0, z1]). */
export function nets(k: TrackKit, list: readonly (readonly [number, number, number, number])[]): void { for (const [x0, x1, z0, z1] of list) k.blocker(x1 - x0, 1, z1 - z0, { at: [(x0 + x1) / 2, -0.9, (z0 + z1) / 2], surf: 'kill' }); }

/** The mouth one leaves by, from its right corner over the top to the left one, and a head with that mouth in it: the jaws stand on both sides of the road. */
const arch = (s: number): XZ[] => ([[9, 0], [9, 4.5], [7, 7.6], [4, 8.8], [0, 9.2], [-4, 8.8], [-7, 7.6], [-9, 4.5], [-9, 0]] as XZ[]).map(([a, b]): XZ => [a * s, b * s]);
const yawning = (s: number, mouth: number): XZ[] => { const half = CATHEAD.slice(0, 6).map(([a, b]): XZ => [a * 15.5 * s, 13 + b * 12 * s]); half.push([12.4 * s, 0]); return [...half, ...arch(mouth), ...half.slice(1).reverse().map(([a, b]): XZ => [-a, b])]; };

/** What the big cat looks like from the inside, for everybody who leaves through its mouth. */
function gullet(k: TrackKit, at: V3): void {
  k.group({ at, rot: 180 }, () => { k.deco(() => {
    k.extrude(yawning(0.98, 1.03), 0.4, P('paint', '#7d2a55')); for (const [s, c] of [[1.62, '#a83f6c'], [1.4, '#d4608c'], [1.2, '#ff9fb8']] as const) k.extrude([...arch(s), ...arch(s - 0.17).reverse()], 0.3, P('paint', c, { at: [0, 0, 1.2 - s * 0.5] }));
    for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 1.9, y = 9.9 - Math.abs(x) ** 2 * 0.045; k.cone(0.8, i === 1 || i === 6 ? 3.6 : 2, P('gloss', i % 3 ? WHITE : CREAM, { at: [x, y, 0.9], rot: [180, 0, 0], sides: 8 })); }
    for (const q of [-1, 1]) { k.ball(1, P('glow', '#ffe9a0', { at: [q * 5.6, 17.4, 0.2], scale: [2.4, 2.4, 0.5], seg: 16 })); k.ball(1, P('gloss', INK, { at: [q * 5.6, 17.4, 0.7], scale: [0.7, 1.7, 0.3], seg: 10 })); }
  }); k.sign({ at: [0, 13.9, 1], size: [11, 1.8], text: 'MIND THE TEETH', font: 'display', fg: INK, bg: CREAM, shape: 'round' }); });
  // the tongue is out, and the road runs over it
  k.extrude([[-5, 0], [5, 0], [5.6, -10], [4.6, -15], [2, -17.4], [0, -16.6], [-2, -17.4], [-4.6, -15], [-5.6, -10]], 0.04, P('paint', '#ff8fa8', { at: [at[0], 0.13, at[2] - 4], rot: [-90, 0, 0], solid: false })); k.box(0.5, 0.03, 14, P('paint', '#d9607f', { at: [at[0], 0.17, at[2] + 3.4], solid: false }));
}

/** From outside: painted boards all round, a clock-eyed cat on the side of the fair, and a mouth one comes out of. */
export function shell(k: TrackKit): void {
  const { x0, x1, z0, z1 } = HALL, h = 15, panel = (a: XZ, b: XZ, flip = 0): void => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.12, m = Math.round(L / 6), rot = Math.atan2(-(b[1] - a[1]), b[0] - a[0]) / RAD; k.group({ at: [(a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2], rot }, () => { k.blocker(L, h, 1, { at: [0, 0, -0.6] }); for (let i = 0; i < m; i++) { const c = [PLUM, '#ff8ac0', '#ffd25a'][(i + flip) % 3]; k.box(L / m, h + ((i + flip) % 2) * 1.4, 0.8, P('paint', c, { at: [-L / 2 + ((i + 0.5) * L) / m, 0, -0.4], solid: false })); } k.box(L, 0.8, 1.4, P('gloss', GOLD, { at: [0, 0, -0.2], solid: false })); }); };
  panel([x0, z1], [KICK2[0] - 10, z1]); panel([KICK2[0] + 10, z1], [x1, z1], 1); panel([x1, z1], [x1, z0], 2); panel([x0, z0], [x0, z1], 1); panel([x1, z0], [HAT2[0] + 8, z0], 2); panel([HAT2[0] - 8, z0], [x0, z0]);
  const face = (at: V3, rot: number, s: number, mouth: boolean): void => k.group({ at, rot, scale: s }, () => k.deco(() => {
    const ring = (r: number, y: number, x: number): XZ[] => Array.from({ length: 22 }, (_, i): XZ => [x + Math.cos((i / 22) * 6.283) * r, y + Math.sin((i / 22) * 6.283) * r]), head = CATHEAD.map(([a, b]): XZ => [a * 15.5, b * 12 + 13]);
    k.extrude(mouth ? yawning(1.05, 1.03) : head.map(([a, b]): XZ => [a * 1.05, 13 + (b - 13) * 1.05]), 0.8, P('gloss', GOLD, { at: [0, 0, -0.3] })); k.extrude(mouth ? yawning(1, 1) : head, 1, P('paint', ORANGE)); if (!mouth) k.extrude([[-8, 8.4], [-4, 6.6], [0, 6], [4, 6.6], [8, 8.4], [5.6, 3.4], [0, 1.6], [-5.6, 3.4]], 0.2, P('paint', '#7a1f3a', { at: [0, 0, 1] }));
    for (const q of [-1, 1]) { k.extrude(ring(2.9, 16, q * 5.6), 0.3, P('gloss', WHITE, { at: [0, 0, 1] })); k.extrude(ring(1.7, 16, q * 5.6 + 0.4), 0.3, P('gloss', q > 0 ? TEAL : PLUM, { at: [0, 0, 1.3] })); k.extrude(ring(0.8, 16.3, q * 5.6 + 0.6), 0.3, P('gloss', INK, { at: [0, 0, 1.6] })); for (const y of [0, 1.6]) k.tube([[q * 6, 11.6 - y, 1.2], [q * 15, 12.6 - y * 1.8, 2]], 0.16, P('paint', CREAM, { sides: 4 })); k.extrude([[q * 7, 21.6], [q * 11, 25.4], [q * 12.4, 20]].map(([a, b]): XZ => [a, b]), 0.3, P('paint', PINK, { at: [0, 0, 0.9] })); }
    k.extrude([[-1.6, 13], [1.6, 13], [0, 11.2]], 0.7, P('gloss', PINK, { at: [0, 0, 1] })); for (let i = 0; i < 7; i++) k.box(1.1, 3 - Math.abs(i - 3) * 0.3, 0.3, P('gloss', i % 2 ? WHITE : CREAM, { at: [(i - 3) * 1.7, mouth ? 7 + (i === 3 ? 0.2 : 0) + 0.2 * (3 - Math.abs(i - 3)) : 5.4, 1.1], solid: false }));
  }));
  gullet(k, [KICK2[0], 0, z1 - 0.8]); face([KICK2[0], 0, z1 + 0.4], 0, 1, true); face([x1 + 0.6, 2, 158], 90, 1.15, false);
  k.sign({ at: [x1 + 1.6, 6, 192], rot: 90, size: [26, 4], text: 'HALL OF MIRRORS', font: 'display', fg: CREAM, bg: NAVY, border: GOLD, shape: 'round' }); k.sign({ at: [x1 + 1.6, 6, 124], rot: 90, size: [22, 3.4], text: 'you will not know yourself', font: 'hand', fg: INK, bg: CREAM, shape: 'round' });
}
