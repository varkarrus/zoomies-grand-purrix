// ONCE UPON A TAIL, part 5: the king's train. It is so long that nobody has ever seen the engine, so there is always a roof where one lands.
import { Euler } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import { mod } from '../../core/math.ts';
import { curve, sweep } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CREAM, DARK, INK } from './west_look.ts';
import { flat, RAILS, Y } from './west_plan.ts';

const LINE = curve(RAILS.map((p) => ({ p })), { step: 0.5 }), LEN = LINE[LINE.length - 1].s;
const PITCH = LEN / 23, LONG = PITCH - 1.5, HALF = 5;
/** Units per second: whoever runs on the roofs is that much faster. */
export const PACE = 10;
/** How far along the rails wagon `i` is at race time `t`. */
export const wagonAt = (i: number, t: number): number => mod(t * PACE + i * PITCH, LEN);
export const WAGONS = 23;

/** `back`: what is written on the roofs is read by whoever comes the other way, and the tanks are thinner, so that they stay under the boards. */
export function train(k: TrackKit, back = false): void {
  const at = (s: number): V3 => { const x = Math.min(LINE.length - 1.001, Math.max(0, (s / LEN) * (LINE.length - 1))), i = Math.floor(x), u = x - i, a = LINE[i].pos, b = LINE[i + 1].pos; return [a.x + (b.x - a.x) * u, 0, a.z + (b.z - a.z) * u]; }, e = new Euler();
  for (let i = 0; i < WAGONS; i++) k.mover(`wagon${i}`, {
    motion: (t, p, q) => { const s = wagonAt(i, t), a = at(s - LONG * 0.36), b = at(s + LONG * 0.36), r = 0.012 * Math.sin(t * 3.1 + i * 1.7); p.set((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2); q.setFromEuler(e.set(0, Math.atan2(b[0] - a[0], b[2] - a[2]), r, 'YXZ')); },
    build: () => wagon(k, i, back),
  });
}

/** What the king is getting from a marquis he has never heard of. Only the sides say it: whoever stands on top has to be told by the wagon in front. */
const LOAD: { c: Hex; text: string; kind: 'box' | 'tank' | 'cage' | 'coach' }[] = [
  { c: '#c4452f', text: 'ONE FISH', kind: 'box' }, { c: '#2f8f94', text: 'MILK', kind: 'tank' }, { c: '#e2a03a', text: 'MORE FISH', kind: 'box' }, { c: '#7a4a8f', text: 'HATS FOR FISH', kind: 'box' }, { c: '#8a5a3a', text: 'TWO JACKALOPES', kind: 'cage' }, { c: '#4a7fc0', text: 'ROYAL NAPS', kind: 'coach' },
  { c: '#c4452f', text: 'STILL FISH', kind: 'box' }, { c: '#e8e0d0', text: 'CREAM', kind: 'tank' }, { c: '#6f9f4a', text: 'STRING, LOOSE', kind: 'box' }, { c: '#e2a03a', text: 'WHOSE FISH IS THIS', kind: 'box' }, { c: '#8a5a3a', text: 'NINE JACKALOPES', kind: 'cage' }, { c: '#b03a5e', text: 'DINING CAR (FISH)', kind: 'coach' },
];
function wagon(k: TrackKit, i: number, back: boolean): void {
  const { c, text, kind } = LOAD[i % LOAD.length], w = HALF * 2 - 1.4, L = LONG, fat = 3.5; /* a wider tank comes up through the boards of the roof */
  k.box(w, 5.6, L, { ...flat(c, [0, 2.4, 0]), surf: 'slick', only: 'collision' }); k.box(HALF * 2, 0.8, L + 0.2, { mat: 'planks', at: [0, Y.wagon - 0.8, 0] });
  k.cyl(HALF - 0.1, 0.5, { mat: 'planks', at: [0, Y.wagon - 0.62, -L / 2 - 0.75], sides: 18 }); // the boards between two wagons: round, so that there is no gap in a bend either
  k.deco(() => {
    for (const q of [-1, 1]) { k.box(0.5, 0.24, L + 0.3, flat(CREAM, [q * (HALF - 0.3), Y.wagon - 0.02, 0])); k.box(0.9, 0.9, L - 0.3, flat(DARK, [q * 3.3, 1.5, 0])); for (const z of [-L * 0.36, -L * 0.2, L * 0.2, L * 0.36]) k.cyl(1.15, 0.5, { ...flat('#5a4a52', [q * 3.55 - 0.25, 1.15, z], { sides: 12 }), rot: [0, 0, -90] }); }
    if (kind === 'tank') { k.cyl(fat, L - 1.6, { ...flat(c, [0, 5, -L / 2 + 0.8], { sides: 16 }), rot: [90, 0, 0] }); for (const z of [-L * 0.3, 0, L * 0.3]) k.cyl(fat + 0.15, 0.6, { ...flat(DARK, [0, 5, z - 0.3], { sides: 16 }), rot: [90, 0, 0] }); }
    else if (kind === 'cage') { k.box(w, 0.8, L, flat(c, [0, 2.2, 0])); k.box(w, 0.7, L, flat(c, [0, 7.3, 0])); for (const q of [-1, 1]) for (let z = -L / 2 + 0.4; z < L / 2; z += 2.05) k.box(0.4, 4.6, 0.4, flat(c, [q * (w / 2 - 0.2), 2.9, z])); jackalope(k, [0.4, 3, -3], 90, 0.8); jackalope(k, [-0.6, 3, 4], -90, 0.8); }
    else { k.box(w, 5.7, L, flat(c, [0, 2.3, 0])); for (const q of [-1, 1]) if (kind === 'coach') for (let j = -2; j <= 2; j++) k.box(0.2, 2.2, 2.2, { mat: 'glow', tint: '#ffe2a0', at: [q * (w / 2 + 0.02), 4.5, j * L * 0.18] }); else { k.box(0.3, 4.9, 5.4, flat(DARK, [q * (w / 2), 2.7, -L * 0.28])); for (const z of [-L / 2 + 0.3, L * 0.02, L / 2 - 0.3]) k.box(0.3, 5.36, 0.4, flat(CREAM, [q * (w / 2), 2.52, z])); } }
  });
  for (const q of [-1, 1]) k.sign({ at: [q * (kind === 'tank' ? fat + 0.1 : w / 2 + 0.18), kind === 'cage' ? 2.6 : kind === 'coach' ? 3.3 : 5.2, kind === 'box' ? L * 0.26 : 0], rot: q * 90, size: [kind === 'box' ? L * 0.44 : L * 0.6, kind === 'cage' ? 0.7 : kind === 'coach' ? 1.1 : 2.2], text, fg: c === '#e8e0d0' ? INK : CREAM });
  if (i % 3 === 1) k.sign({ at: [0, Y.wagon + 0.03, 0], rot: [-90, back ? 0 : 180, 0], size: [7, 9], text: ['NOT\nA ROAD', 'PLEASE\nRUN', 'THE KING\nSLEEPS BELOW'][Math.floor(i / 3) % 3], fg: '#8a5236' });
}

/** Half hare, half horse, entirely real. Pulls coaches in this country. */
export function jackalope(k: TrackKit, at: V3, rot: number, scale = 1, o: { run?: boolean } = {}): void {
  const c: Hex = '#c98f5e', d: Hex = '#f4dcb8'; k.group({ at, rot, scale }, () => k.deco(() => {
    k.ball(1.5, { ...flat(c, [0, 2.6, 0], { seg: 10 }), scale: [0.8, 0.9, 1.35] }); k.ball(1.25, { ...flat(c, [0, 2.3, -1.2], { seg: 9 }) }); k.ball(0.55, flat('#ffffff', [0, 2.7, -2.4], { seg: 7 })); k.ball(0.95, { ...flat(c, [0, 4.3, 1.9], { seg: 9 }), scale: [0.85, 0.9, 1.15] }); k.ball(0.5, flat(d, [0, 4, 2.7], { seg: 7 }));
    for (const q of [-1, 1]) {
      k.tube([[q * 0.35, 4.9, 1.6], [q * 0.6, 6.4, 1.1], [q * 0.7, 7.5, 0.5]], (t) => 0.36 - 0.2 * t, { ...flat(c, [0, 0, 0]), sides: 6 }); k.tube([[q * 0.3, 5, 2.1], [q * 1.1, 6, 2.3], [q * 1.3, 7.1, 2.1]], 0.13, { ...flat(DARK, [0, 0, 0]), sides: 5 }); k.tube([[q * 0.9, 5.8, 2.3], [q * 1.8, 6.4, 2.5]], 0.11, { ...flat(DARK, [0, 0, 0]), sides: 5 });
      k.ball(0.2, flat(INK, [q * 0.72, 4.5, 2.4], { seg: 6 })); k.tube(o.run ? [[q * 0.6, 2, 1.1], [q * 0.6, 1.2, 2.6], [q * 0.6, 0.7, 3.4]] : [[q * 0.6, 2, 1.1], [q * 0.6, 1, 1.4], [q * 0.6, 0.2, 1.7]], 0.32, { ...flat(c, [0, 0, 0]), sides: 6 }); k.tube(o.run ? [[q * 0.9, 1.8, -1.4], [q * 0.9, 1, -2.6], [q * 0.9, 0.5, -3.6]] : [[q * 0.9, 1.8, -1.2], [q * 0.9, 0.5, -1.8], [q * 0.9, 0.2, -0.3]], 0.42, { ...flat(c, [0, 0, 0]), sides: 6 });
    }
  }));
}

/** Sleepers and rails, and the holes in the hills it comes out of and goes into. */
export function rails(k: TrackKit): void {
  const bed = curve(RAILS.map((p) => ({ p: [p[0], 0.02, p[2]] as V3 })), { step: 2 });
  k.add(sweep(bed, [[-4.4, -0.3], [-3.4, 0.28], [3.4, 0.28], [4.4, -0.3]], { smooth: false }), { mat: 'bed' }); k.deco(() => { for (const q of [-1, 1]) k.add(sweep(bed, [[q * 2.4 - 0.18, 0.4], [q * 2.4 - 0.18, 0.74], [q * 2.4 + 0.18, 0.74], [q * 2.4 + 0.18, 0.4]], { smooth: false }), flat('#7a6a78', [0, 0, 0])); });
  k.prop('sleeper', () => k.deco(() => k.box(6.6, 0.42, 1, flat(DARK, [0, 0.14, 0])))); for (let i = 2; i < bed.length - 1; i += 2) { const f = bed[i]; k.place('sleeper', { at: [f.pos.x, 0, f.pos.z], rot: (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, solid: false }); }
}

