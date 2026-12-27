// CIRQUE DU SOMMEIL, part 8: popcorn alley and the fair round it. Everything one sees on the way in, and on the way home.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CATHEAD, FISH, HEART, STAR } from '../props/home.ts';
import * as N from '../props/nature.ts';
import { BLUE, CREAM, DOORS, girth, GOLD, INK, LINE_Z, NAVY, ORANGE, P, PINK, PLUM, RAD, RED, round, TEAL, TENT, W, WHITE, type XZ } from './circus_plan.ts';
import { tent } from './circus_parade.ts';
import { balustrade, garland } from './circus_rings.ts';
import { homeLine } from './circus_road.ts';

const UP = new Vector3(0, 1, 0), ZAXIS = new Vector3(0, 0, 1), tilt = new Quaternion();
const scaled = (s: [number, number][], r: number, dy = 0): XZ[] => s.map(([a, b]): XZ => [a * r, b * r + dy]);

/** A booth, 8 wide, front to +z: a counter, an awning, something big on the roof that says what it sells. */
function stall(k: TrackKit, at: V3, rot: number, name: string, c: Hex, top: 'corn' | 'fish' | 'floss' | 'pillow' | 'heart' | 'star'): void {
  k.group({ at, rot }, () => {
    k.box(8, 3, 3.4, P('gloss', CREAM, { at: [0, 0, 0.4], surf: 'slick' })); k.blocker(8, 9, 4.6, { at: [0, 0, -1.4] });
    k.deco(() => {
      for (let i = 0; i < 4; i++) k.box(1, 2.7, 0.2, P('paint', c, { at: [-3 + i * 2, 0.15, 2.1] })); k.box(8.6, 0.4, 4.2, P('gloss', c, { at: [0, 3, 0.4] })); k.box(8, 8, 0.4, P('paint', c, { at: [0, 0, -3.4] }));
      for (const q of [-1, 1]) { k.box(0.4, 7.6, 0.4, P('gloss', WHITE, { at: [q * 3.86, 0, 2] })); k.box(0.3, 8, 5.4, P('paint', CREAM, { at: [q * 3.95, 0, -0.8] })); }
      for (let i = 0; i < 8; i++) { const x = -4.2 + i * 1.05, t = i % 2 ? CREAM : c; k.quad([x, 7.2, 4], [x + 1.05, 7.2, 4], [x + 1.05, 9.4, -3.6], [x, 9.4, -3.6], P('sheen', t)); k.extrude([[0, 0], [1.05, 0], [1.05, -0.7], [0.52, -1.1], [0, -0.7]], 0.1, P('paint', t, { at: [x, 7.2, 3.95] })); }
      k.group({ at: [0, 9, -1] }, () => {
        if (top === 'corn') { k.lathe([[0, 0], [1.6, 0], [2.3, 3.2], [2, 3.2]], P('stripe', RED, { sides: 14 })); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? 1.4 : 0; k.ball(0.95, P('paint', i % 3 ? '#fff3cf' : '#ffe08a', { at: [Math.cos(a) * r, 3.4 + (i ? 0 : 0.9), Math.sin(a) * r], seg: 7 })); } }
        else if (top === 'floss') { k.cone(0.7, 2.6, P('paint', CREAM, { at: [0, 2.6, 0], rot: [180, 0, 0], sides: 10 })); k.ball(2.1, P('paint', PINK, { at: [0, 4, 0], seg: 12, scale: [1, 1.15, 1] })); k.ball(1.2, P('paint', '#ffb3d0', { at: [1, 5.6, 0.4], seg: 10 })); }
        else if (top === 'pillow') { k.ball(1, P('paint', WHITE, { at: [0, 1.5, 0], scale: [3.4, 1.2, 2], seg: 14 })); k.ball(1, P('paint', '#cfe0ff', { at: [0.4, 3.2, 0], scale: [2.8, 1, 1.7], seg: 14, rot: [0, 0, 8] })); }
        else k.extrude(scaled(top === 'fish' ? FISH : top === 'heart' ? HEART : STAR, top === 'fish' ? 3.4 : 2.5, 2.6), 0.7, P('gloss', top === 'fish' ? TEAL : top === 'heart' ? RED : GOLD, { at: [0, 0, 0] }));
      });
    });
    k.sign({ at: [0, 6.3, 2.2], size: [7, 1.5], text: name, font: 'display', fg: INK, bg: CREAM, shape: 'round' }); k.spectator([k.rng.range(-2, 2), 3.4, 0.2], 0, { pose: k.rng.pick(['wave', 'sit', 'sleep'] as const) });
  });
}

/** The road in: a chequered line, bunting over it, and everything one could want to eat on both sides. */
export interface Alley { /** seen by those who come out, and by those who go in */ arch: [string, string]; stalls: string[]; /** who gets out of the small car */ fools: boolean; plate: string; board: (t: number) => { big: string; small: string } }
export function popcornAlley(k: TrackKit, o?: Alley): void {
  const name = (i: number, was: string): string => o?.stalls[i] ?? was, arch = o?.arch ?? ['STAY A LITTLE LONGER', 'ENTRANCE: ONE NAP PER CAT'];
  k.box(W * 2, 0.05, 2.8, { mat: 'chequer', at: [0, 0.03, LINE_Z - 0.4], solid: false });
  k.deco(() => { for (const q of [-1, 1]) { k.box(1.4, 15, 1.4, P('stripe', RED, { at: [q * 10.2, 0, LINE_Z] })); k.ball(1.1, P('gloss', GOLD, { at: [q * 10.2, 16, LINE_Z], seg: 12 })); } k.box(20.4, 2.6, 0.6, P('gloss', RED, { at: [0, 12, LINE_Z] })); k.box(20.8, 0.4, 0.9, P('gloss', GOLD, { at: [0, 11.8, LINE_Z] })); k.box(20.8, 0.4, 0.9, P('gloss', GOLD, { at: [0, 14.5, LINE_Z] })); });
  for (const r of [0, 180]) k.sign({ at: [0, 13.35, LINE_Z + (r ? -0.4 : 0.4)], rot: r, size: [18, 2], text: arch[r ? 0 : 1], font: 'display', fg: CREAM });
  const left = -14.4, right = 26.4; stall(k, [left, 0, 168], 90, name(0, 'POPCORN'), RED, 'corn'); stall(k, [left, 0, 157], 90, name(1, 'FISH ON A STICK'), TEAL, 'fish'); stall(k, [left, 0, 146], 90, name(2, 'CAT FLOSS'), PINK, 'floss'); stall(k, [left, 0, 135], 90, name(3, 'PILLOWS'), BLUE, 'pillow');
  stall(k, [right, 0, 196], -90, name(4, 'STICKS (NO FISH)'), ORANGE, 'fish'); stall(k, [right, 0, 184], -90, name(5, 'MORE POPCORN'), RED, 'corn'); stall(k, [right + 2, 0, 170], -90, name(6, 'CUDDLES 5c'), PLUM, 'heart'); stall(k, [left, 0, 189], 90, name(7, 'FORTUNES: "NAP"'), PLUM, 'star');
  // bunting from pole to pole
  for (const z of [160, 141, 122]) { const a: V3 = [-11.4, 13, z], b: V3 = [11.4, 13, z - 6], sag = 2.2; k.deco(() => { for (const p of [a, b]) { k.cyl(0.35, 13.4, P('stripe', BLUE, { at: [p[0], 0, p[2]], sides: 8 })); k.ball(0.6, P('gloss', GOLD, { at: [p[0], 13.8, p[2]], seg: 8 })); } }); garland(k, a, b, sag, 13); }
  popcornMachine(k, [-29, 0, 152]); smallCar(k, o);
}

/** As high as a house, and it has not been switched off since spring. */
function popcornMachine(k: TrackKit, at: V3): void {
  k.group({ at, rot: 78 }, () => {
    k.blocker(14, 24, 12, {}); k.deco(() => {
      k.box(14, 7, 12, P('gloss', RED)); k.box(14.6, 0.8, 12.6, P('gloss', GOLD, { at: [0, 6.8, 0] })); for (const x of [-6.6, 6.6]) for (const z of [-5.6, 5.6]) k.box(0.8, 12, 0.8, P('gloss', GOLD, { at: [x, 7.4, z] })); k.box(12.6, 11.6, 10.8, P('pane', undefined, { at: [0, 7.6, 0] })); k.lathe([[9.6, 0], [9, 1.4], [4, 5.4], [0, 6.4]], P('gloss', RED, { at: [0, 19.2, 0], sides: 4, rot: 45 })); k.ball(1.3, P('gloss', GOLD, { at: [0, 26.2, 0], seg: 12 }));
      k.ball(1, P('cornheap', undefined, { at: [0, 7.4, 0], scale: [6, 5, 5], seg: 16, part: 0.5 })); k.lathe([[0, 0], [2.4, 0], [3, 1.6], [2.6, 2.6], [0, 2.8]], P('gloss', '#d8dfe8', { at: [0, 15, 0], sides: 18 })); for (const q of [-1, 1]) { k.cyl(3, 0.8, P('gloss', GOLD, { at: [q * 7.4 - 0.4, 3, 0], rot: [0, 0, -90], sides: 20 })); }
      k.ball(1, P('cornheap', undefined, { at: [-3, 0, 8.6], scale: [6.4, 3, 4], seg: 14, part: 0.5 })); });
    k.sign({ at: [0, 3.8, 6.1], size: [12, 3], text: 'POP!', font: 'display', fg: '#ffe08a' }); k.spectator([-4.4, 2.5, 9.6], 10, { pose: 'sleep' });
  });
  for (let j = 0; j < 3; j++) k.mover(`pop${j}`, { solid: false, motion: (t, p, q) => { const u = (t * 0.9 + j / 3) % 1; p.set(at[0] + 3, 14 + 9 * 4 * u * (1 - u), at[2]); q.setFromAxisAngle(UP, j * 2 + u * 1.5); }, build: () => { for (let i = 0; i < 5; i++) { const a = i * 1.26; k.ball(0.62, P('paint', i % 2 ? '#fff3cf' : '#ffe9a8', { at: [Math.cos(a) * (2 + i * 0.4), Math.sin(i * 2.1) * 1.6, Math.sin(a) * 2.2], seg: 6 })); } } });
}

/** In at one door, out at the other. There are five of them, or it is the same one. */
function smallCar(k: TrackKit, o?: Alley): void {
  const at: V3 = [14.6, 0, 117]; k.group({ at, rot: -68 }, () => {
    k.blocker(5, 4.4, 7.4, { surf: 'slick' }); k.deco(() => {
      k.ball(1, P('gloss', '#ff5a3c', { at: [0, 1.9, 0], scale: [2.3, 1.5, 3.7], seg: 18 })); k.ball(1, P('gloss', '#ffe08a', { at: [0, 3, -0.3], scale: [1.9, 1.7, 2], seg: 16 })); k.box(3.5, 0.9, 1.9, P('gloss', '#8fd0f0', { at: [0, 3.1, -0.3], round: 0.2 })); for (const x of [-2, 2]) for (const z of [-2.1, 2.1]) k.cyl(0.95, 0.7, P('gloss', INK, { at: [x - 0.35, 0.95, z], rot: [0, 0, -90], sides: 14 }));
      for (const x of [-1.1, 1.1]) { k.ball(0.55, P('gloss', '#fff6c8', { at: [x, 2.3, 3.2], seg: 10 })); k.ball(0.24, P('gloss', INK, { at: [x, 2.35, 3.68], seg: 6 })); } k.ball(0.6, P('gloss', RED, { at: [0, 1.9, 3.8], seg: 10 })); k.torus(2, 0.2, P('gloss', GOLD, { at: [0, 1.1, 2.4], seg: 16, sides: 6, arc: 180 })); k.cyl(0.12, 2.6, P('gloss', GOLD, { at: [1.3, 4, -1.4], sides: 5 })); k.extrude(scaled(CATHEAD, 0.7), 0.1, P('paint', PINK, { at: [1.3, 6.8, -1.4] }));
    }); k.sign({ at: [0, 1.4, -3.9], rot: 180, size: [2.6, 1], text: o?.plate ?? 'SEATS 2', font: 'display', fg: INK, bg: WHITE, shape: 'round' });
  });
  const loop: V3[] = [[14.6, 0, 118], [13.2, 0, 122.5], [17, 0, 126.5], [22.6, 0, 124.5], [24.4, 0, 118], [21.6, 0, 112.4], [17.2, 0, 112.6], [15, 0, 115.6]]; if (o?.fools !== false) for (let i = 0; i < 5; i++) k.star(`fool${i}`, i % 2 ? 'clown2' : 'clown1', { path: loop, closed: true, speed: 5.4, start: i * 1.37, scale: 1.05, mood: 'happy' });
  k.group({ at: [27, 0, 119], rot: -72 }, () => { k.deco(() => { for (const q of [-3.4, 3.4]) k.box(0.5, 4, 0.5, P('gloss', GOLD, { at: [q, 0, 0] })); }); let shown = { big: '' }; k.board({ at: [0, 5.6, 0.3], size: [9, 3], fg: '#ffe08a', bg: NAVY, small: CREAM, glow: 0.4, words: o?.board ?? ((t) => { const big = String(1204 + Math.floor(t / 1.05)); if (shown.big !== big) shown = Object.assign({ big }, { small: 'clowns so far' }); return shown; }) }); });
  k.zone('trigger', [0, 4, 120], [24, 10, 8], { name: 'sfx:carHorn' });
}

/** The big things that turn: seen over the stalls on the way in, and close by on the way home. */
export function rides(k: TrackKit, slider = true): void {
  // the wheel: cat's heads, upside down half of the time, and none of them minds
  const R = 25, C: V3 = [104, R + 5, 205]; k.deco(() => { for (const z of [-4, 4]) for (const q of [-1, 1]) k.tube([[C[0] + z, 0, C[2] + q * 14], [C[0] + z * 0.8, C[1], C[2]]], 0.9, P('stripe', RED, { sides: 8, straight: true })); }); k.box(14, 2, 34, P('gloss', PLUM, { at: [C[0], 0, C[2]] }));
  const TURN = new Quaternion().setFromAxisAngle(UP, -Math.PI / 2); k.mover('wheel', { solid: false, motion: (t, p, q) => { p.set(...C); q.copy(TURN).multiply(tilt.setFromAxisAngle(ZAXIS, t * 0.16)); }, build: () => {
    for (const z of [-2.4, 2.4]) { k.torus(R, 0.5, P('gloss', GOLD, { at: [0, 0, z], rot: [90, 0, 0], seg: 48, sides: 6 })); k.torus(R * 0.55, 0.35, P('gloss', CREAM, { at: [0, 0, z], rot: [90, 0, 0], seg: 36, sides: 5 })); } k.cyl(2.6, 6, P('gloss', RED, { at: [0, 0, -3], rot: [90, 0, 0], sides: 18 }));
    for (let i = 0; i < 12; i++) { const a = i * 30; k.box(0.5, R * 2, 0.5, P('gloss', i % 2 ? CREAM : RED, { at: [Math.sin(a * RAD) * R, -Math.cos(a * RAD) * R, i % 2 ? 2.4 : -2.4], rot: [0, 0, a] })); }
    for (let i = 0; i < 10; i++) { const a = i * 36 * RAD, c = [ORANGE, '#8d8fae', '#fff3dc', TEAL, PINK][i % 5]; k.group({ at: [Math.sin(a) * R, Math.cos(a) * R, 0] }, () => { k.ball(3.1, P('gloss', c, { seg: 14, scale: [1.08, 0.92, 0.9] })); for (const q of [-1, 1]) { k.cone(1.1, 1.8, P('gloss', c, { at: [q * 1.9, 2, 0], rot: [0, 0, -q * 24], sides: 4 })); k.ball(0.42, P('gloss', INK, { at: [q * 1.2, 0.4, 2.55], seg: 7 })); } k.ball(0.3, P('gloss', '#ff7f9f', { at: [0, -0.3, 2.8], seg: 6 })); }); k.ball(0.5, P('glow', '#ffe9a0', { at: [Math.sin(a + 0.31) * R, Math.cos(a + 0.31) * R, 3], seg: 6 })); }
  } });
  // the merry-go-round: fish and mice, and it is the riders who are asleep
  const M: V3 = [58, 0, 228]; k.cyl(14, 1.4, P('gloss', PLUM, { at: M, sides: 32 })); k.mover('carousel', { solid: false, motion: (t, p, q) => { p.set(M[0], 1.4, M[2]); q.setFromAxisAngle(UP, t * 0.35); }, build: () => {
    k.cyl(13.4, 0.5, P('gloss', CREAM, { sides: 32 })); k.cyl(2.6, 11, P('gloss', GOLD, { sides: 14 })); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, b = ((i + 1) / 16) * 6.2832, c = i % 2 ? CREAM : RED; k.quad([Math.sin(a) * 14.4, 10.6, Math.cos(a) * 14.4], [Math.sin(b) * 14.4, 10.6, Math.cos(b) * 14.4], [0, 17, 0], [0, 17, 0], P('sheen', c)); k.quad([Math.sin(a) * 14.4, 9, Math.cos(a) * 14.4], [Math.sin(b) * 14.4, 9, Math.cos(b) * 14.4], [Math.sin(b) * 14.4, 10.6, Math.cos(b) * 14.4], [Math.sin(a) * 14.4, 10.6, Math.cos(a) * 14.4], P('sheen', i % 2 ? RED : GOLD)); }
    k.ball(1.3, P('gloss', GOLD, { at: [0, 17.6, 0], seg: 12 })); for (let i = 0; i < 8; i++) { const a = i * 45; k.group({ rot: a }, () => { k.cyl(0.2, 10, P('gloss', GOLD, { at: [0, 0.5, 10], sides: 6 })); k.extrude(scaled(FISH, 2.6), 1.4, P('gloss', [TEAL, PINK, GOLD, BLUE][i % 4], { at: [0, 3.4 + (i % 3) * 0.7, 9.4] })); k.ball(1, P('paint', ['#f39a4a', '#8d8fae', '#40354f', '#fff3dc'][(i * 3) % 4], { at: [-0.2, 5.1 + (i % 3) * 0.7, 10], scale: [1.5, 0.75, 0.9], seg: 9 })); k.ball(0.7, P('paint', ['#f39a4a', '#8d8fae', '#40354f', '#fff3dc'][(i * 3) % 4], { at: [1.3, 5.5 + (i % 3) * 0.7, 10], seg: 9 })); }); }
  } });
  // the slide: striped like a stick of rock, with somebody always on the way down
  const H: V3 = [52, 0, 160]; k.group({ at: H }, () => { k.cyl(7, 30, P('stripe', BLUE, { r2: 4.6, sides: 24, solid: false })); k.blocker(12, 30, 12, {}); k.deco(() => { k.cone(6.6, 8, P('gloss', RED, { at: [0, 34, 0], sides: 20 })); k.cyl(4.4, 4, P('gloss', CREAM, { at: [0, 30, 0], sides: 16 })); k.ball(0.9, P('gloss', GOLD, { at: [0, 42.4, 0], seg: 10 })); }); });
  const helix = Array.from({ length: 40 }, (_, i): V3 => { const u = i / 39, a = u * 6.2832 * 2.6 + 0.6, r = 6.6 + u * 3.4; return [H[0] + Math.sin(a) * r, 30 - u * 29, H[2] + Math.cos(a) * r]; }); k.road(helix.map((p) => ({ p, w: 1.9 })), { mat: 'gloss', tint: GOLD, thick: 0.6, step: 2.4, solid: false }); if (slider) k.star('slider', 'noodle', { path: helix.filter((_, i) => i % 3 === 0).map(([x, y, z]): V3 => [x, y + 0.2, z]), speed: 13, scale: 1.3, act: 'sit', mood: 'happy' });
}

/** Asleep up there, in a nightcap. Nobody has the heart to let the air out. */
export function balloon(k: TrackKit): void {
  k.mover('balloon', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(-96 + 6 * Math.sin(t * 0.07), 82 + 2.6 * Math.sin(t * 0.4), 178); q.setFromAxisAngle(UP, 1 + 0.16 * Math.sin(t * 0.13)); }, build: () => {
    k.ball(17, P('stripe', '#ff9d5c', { seg: 26, scale: [1, 0.94, 0.94] })); for (const q of [-1, 1]) { k.cone(5.4, 9, P('gloss', ORANGE, { at: [q * 9.4, 11, 0], rot: [0, 0, -q * 26], sides: 5 })); k.torus(2.6, 0.45, P('gloss', INK, { at: [q * 6, 2.6, 14.6], rot: [90 - 12, q * 22, 0], arc: 180, seg: 14, sides: 6 })); for (const y of [0, 2]) k.tube([[q * 6, -1.4 - y, 15.4], [q * 16, -0.6 - y * 1.7, 15]], 0.2, P('paint', CREAM, { sides: 4 })); }
    k.ball(1.2, P('gloss', '#ff7f9f', { at: [0, 0.4, 16.6], seg: 10, scale: [1.3, 0.8, 0.8] })); k.cone(7.4, 13, P('gloss', BLUE, { at: [1, 13, 0], rot: [0, 0, -16], sides: 18 })); k.ball(2, P('paint', WHITE, { at: [4.7, 26, 0], seg: 10 })); k.torus(7.3, 1, P('paint', WHITE, { at: [1, 13.3, 0], rot: [0, 0, -16], seg: 26, sides: 7 })); for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) k.tube([[x * 3.4, -14, z * 3.4], [x, -23, z]], 0.16, P('paint', CREAM, { sides: 4 })); k.box(5, 4, 5, P('hay', undefined, { at: [0, -27, 0] }));
  } });
}

/** Ropes and pegs round the tent, wagons at the back, trees, and hills behind them. */
export function outskirts(k: TrackKit, news: [number, string, number][] = [[-52, 'MISSING: BOTH HALVES OF AN ASSISTANT', 228.6], [-33.6, 'THE LION IS ALLERGIC TO CATS', 225.8]], /** no guy rope is pegged down in front of these */ doors: readonly { u: number; w: number }[] = DOORS): void {
  const L = girth(TENT.r); k.prop('guy', () => { k.tube([[0, TENT.eaves, 0.4], [0, 0.3, 13]], 0.13, P('paint', CREAM, { sides: 4, straight: true })); k.box(0.5, 1.6, 0.5, P('timber', undefined, { at: [0, -0.2, 13.2], rot: [16, 0, 0] })); }, { shadow: false });
  for (let i = 0; i < 46; i++) { const u = ((i + 0.5) / 46) * L, q = round(TENT.r + 0.4, (u / L) * girth(TENT.r + 0.4)), x = q.p[0] + q.out[0] * 13, z = q.p[1] + q.out[1] * 13; if (doors.some((d) => Math.abs(((u - d.u + L * 1.5) % L) - L / 2) < d.w / 2 + 8) || (z > 92 && x < -64) || (x < -140 && z > 50) || (Math.abs(x) < 34 && z > 90)) continue; k.place('guy', { at: [q.p[0], 0, q.p[1]], rot: Math.atan2(q.out[0], q.out[1]) / RAD, solid: false }); }
  k.prop('wagon', () => { k.box(12, 7, 6.4, P('gloss', undefined, { at: [0, 2.6, 0] })); k.deco(() => { k.box(12.8, 0.7, 7.2, P('gloss', GOLD, { at: [0, 2.2, 0] })); k.box(12.8, 0.7, 7.2, P('gloss', GOLD, { at: [0, 9.3, 0] })); k.cyl(3.6, 12.6, P('gloss', CREAM, { at: [-6.3, 9.6, 0], rot: [0, 0, -90], sides: 18 })); for (const x of [-4, 4]) for (const z of [-3.4, 3.4]) { k.cyl(1.9, 0.5, P('gloss', '#ffd25a', { at: [x, 1.9, z - 0.25], rot: [90, 0, 0], sides: 16 })); k.ball(0.45, P('gloss', RED, { at: [x, 1.9, z + Math.sign(z) * 0.3], seg: 7 })); } for (const x of [-2.6, 2.6]) { k.box(3.2, 3.2, 0.2, P('gloss', '#8fd0f0', { at: [x, 4.8, 3.25] })); k.box(3.5, 0.4, 0.4, P('gloss', CREAM, { at: [x, 4.6, 3.3] })); k.box(1.4, 3.3, 0.1, P('paint', PINK, { at: [x - 0.9, 4.75, 3.4] })); } }); });
  const tones: Hex[] = [RED, BLUE, TEAL, PLUM, ORANGE]; [[214, 40, 100], [206, 66, 84], [212, 92, 70], [292, 60, -92], [296, 86, -80], [276, 128, 176], [236, -62, 20], [262, -56, -8], [150, 120, 30], [40, 262, 176], [72, 268, 168], [-10, 268, 184], [-58, 276, 180]].forEach(([x, z, rot], i) => k.place('wagon', { at: [x, 0, z], rot, tint: tones[i % 5] }));
  tent(k, [176, 0, 150], 22, 20, 15, 60, [TEAL, CREAM]); tent(k, [150, 0, 250], 24, 20, 15, 20, [GOLD, CREAM]); tent(k, [206, 0, 214], 20, 18, 13, 130, [PINK, CREAM]);
  const rng = k.rng, clear = (x: number, z: number): boolean => Math.abs(x) > 196 || z > 285 || z < -112; let made = 0; for (let i = 0; i < 400 && made < 44; i++) { const a = rng.range(0, 6.2832), r = rng.range(0, 1), x = Math.sin(a) * (225 + r * 130) + 20, z = 60 + Math.cos(a) * (205 + r * 110); if (!clear(x, z) || (x > 190 && x < 304 && z > -76 && z < 140)) continue; made++; if (i % 4) N.tree(k, [x, -0.1, z], { scale: rng.range(0.55, 0.85), rot: rng.range(0, 360), seed: i, leaf: rng.pick(['#5da552', '#6fb255', '#4c9656']), solid: false }); else N.bush(k, [x, -0.1, z], { scale: 0.9, seed: i, rot: rng.range(0, 360), solid: false }); }
  k.deco(() => { for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.2832 + rng.range(-0.1, 0.1), R = 455 + (i % 3) * 46, x = 20 + Math.sin(a) * R, z = 60 + Math.cos(a) * R; k.ball(1, P('hill', ['#6fae62', '#83ba74', '#93bfa0'][i % 3], { at: [x, -14, z], scale: [rng.range(90, 140), rng.range(40, 72), rng.range(80, 120)], seg: 18, part: 0.5 })); } });
  // a fence on the inside of the road home, with the news on it
  const inner = homeLine(-W - 1.6); balustrade(k, inner.slice(1, -1).map((q) => q.p), RED); for (const [x, text, z] of news) { k.sign({ at: [x, 4.4, z], rot: 0, size: [17, 2.6], text, font: 'display', fg: INK, bg: CREAM, shape: 'round' }); k.deco(() => { for (const q of [-6, 6]) k.box(0.5, 3.2, 0.5, P('gloss', GOLD, { at: [x + q, 0, z - 0.3] })); }); }
}
