// The Cloud Bank: a temple for money, on a cloud, with a round door at the back that nobody remembered to close. And the drifting clouds, which belong to nobody.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, lamp, shine } from './cloud_look.ts';
import { pilot } from './cloud_planes.ts';
import * as P from './cloud_plan.ts';
import { cumulus, curtain, hem, lane, type Puff } from './cloud_puffs.ts';

const { BANK, HALL } = P;

/** A column with a scroll of cloud on top. */
function column(k: TrackKit, x: number, z: number, h: number, r = 1.1): void {
  k.cyl(r * 1.45, 0.8, { mat: 'stone', at: [x, 0, z], sides: 16 }); k.cyl(r, h - 1.6, { mat: 'stone', at: [x, 0.7, z], r2: r * 0.88, sides: 16 }); k.box(r * 3, 0.7, r * 2.6, { mat: 'stone', at: [x, h - 0.7, z], solid: false }); for (const q of [-1, 1]) k.torus(r * 0.5, r * 0.26, shine(C.gold, [x + q * r * 1.1, h - 1.4, z + r * 0.9], { rot: [90, 0, 0], solid: false, seg: 14, sides: 6 }));
}
/** A counter with a teller behind it, a lamp and a sign that says what he will not do. */
function counter(k: TrackKit, x: number, z: number, who: string, act: 'sleep' | 'sit' | 'wave' | 'loaf', says: string, shut = false): void {
  if (shut) says = 'CLOSED. TRY PURRING';
  const q = Math.sign(x); k.box(1.6, 2.6, 7, { mat: 'deck', at: [x, 0, z] }); k.box(2, 0.3, 7.4, shine(C.gold, [x, 2.6, z], { solid: false }));
  if (!shut) k.star(`teller ${z}${q}`, pilot(who, C.red, 'monocle+bowtie'), { at: [x + q * 0.1, 2.9, z], rot: -q * 90, act, scale: 1.7, mood: act === 'sleep' ? 'sleepy' as never : 'happy' });   k.sign({ at: [x - q * 0.84, 1.4, z], rot: -q * 90, size: [6, 1.5], fg: C.cream, bg: '#7a5238', border: C.gold, text: says, font: 'serif' });
  k.cyl(0.12, 1.6, shine(C.gold, [x, 2.9, z + 2.8], { solid: false, sides: 6 })); k.ball(0.6, lamp(C.sun, [x, 4.8, z + 2.8], { seg: 10 }));
}
/** A heap of coins. */
function hoard(k: TrackKit, at: V3, r: number): void { k.add(cumulus(Array.from({ length: 9 }, (_, i): Puff => { const a = i * 2.4, d = r * 0.12 * i ** 0.7 * 1.2; return [at[0] + Math.sin(a) * d, at[1] + r * 0.28 * (1 - i / 12), at[2] + Math.cos(a) * d, r * (0.6 - i * 0.03)]; }), { floor: at[1] }), { mat: 'coins', solid: false }); }

/** `night` = all counters but one are shut, and that one is asleep. */
export function bank(k: TrackKit, night = false): void {
  const { front, back, half, high } = HALL, mid = (front + back) / 2, L = back - front;
  k.group({ at: P.p3(BANK), rot: BANK.yaw }, () => {
    const strip = (z: number, w: number): Pick<P.Step, 'x' | 'y' | 'z' | 'w'> => ({ x: 0, y: 0.22, z, w });
    k.box(30, 2, 100, { mat: 'court', at: [0, -2, 18] }); lane(k, [strip(-31.8, 11), strip(-12, 10.4), strip(4, 9.4), strip(18, 7.4), strip(44, 7.4), strip(60, 5.8), strip(67.8, 5.8)], { mat: 'lane', thick: 0.3 });
    // on the left the forecourt is wider: who leaves the air mail in a hurry is carried over there, and a rope leads back
    k.box(11, 2, 40, { mat: 'court', at: [20.4, -2.03, -12] });
    // the cloud below it, and lumps along the forecourt
    const l: Puff[] = []; for (const q of [-1, 1]) for (let z = -32; z < 72; z += k.rng.range(4.6, 7)) { const r = k.rng.range(3, 5.6); const x = q > 0 && z < 4 ? 25.6 : 15; l.push([q * (x + r * 0.7), (z > front - 3 && z < back + 2 ? -0.6 : 0.8) - r * 0.85, z, r]); if (k.rng.next() < 0.5) l.push([q * (x + r * 1.2), -r * 1.5, z + 2, r * 0.9]); } l.push([23.4, -2.4, 5.4, 4.4], [27, -2, -1, 4]);
    for (const x of [-9, 0, 9]) l.push([x, -5.4, -30, 4.6]); for (let i = 0; i < 19; i++) { const r = k.rng.range(7, 13), u = k.rng.next(); l.push([k.rng.range(-13, 13) * (1 - u * 0.5), -1.8 - r - u * 13, 18 + k.rng.range(-44, 44) * (1 - u * 0.4), r]); } k.add(cumulus(l), { mat: 'cloud', solid: false });
    // the temple
    for (const q of [-1, 1]) { k.box(2, high, L, { mat: 'stone', at: [q * (half + 1), 0, mid], surf: 'slick' }); k.box(6.4, high, 1.6, { mat: 'stone', at: [q * (half - 3.2 + 1.1), 0, back - (night ? 0.72 : 0.8) /* from above one sees that it lies in the same plane as the end of the wall */], surf: 'slick' }); for (const x of [11, 14.2]) column(k, q * x, front - 3.4, high); k.box(5, high, 1.4, { mat: 'stone', at: [q * (half - 1.6), 0, front], surf: 'slick' }); }
    // please queue between the ropes: they lead whoever comes down beside the road past the columns
    for (const q of [-1, 1]) {
      const post = q < 0 ? [0, 1, 2, 3].map((i): V3 => [i * 1.6 - 14.6, 0, front - 18 + i * 4.2]) : [0, 1, 2, 3, 4, 5].map((i): V3 => [25.2 - i * 3.08, 0, front - 30 + i * 4.92]); k.blocker(0.5, 4, q < 0 ? 14.4 : 29.6, { at: q < 0 ? [-12.4, 0, front - 11.6] : [17.8, 0, front - 17.8], rot: q < 0 ? 21 : -32.1, surf: 'slick' });
      post.forEach((p, i) => { k.cyl(0.6, 0.25, shine(C.gold, p, { solid: false, sides: 12 })); k.cyl(0.16, 2.3, shine(C.gold, p, { solid: false, sides: 8 })); k.ball(0.34, shine(C.gold, [p[0], 2.4, p[2]], { solid: false, seg: 10 })); if (i) { const b = post[i - 1]; k.tube([[b[0], 2.1, b[2]], [(p[0] + b[0]) / 2, 1.35, (p[2] + b[2]) / 2], [p[0], 2.1, p[2]]], 0.2, flat(C.red, [0, 0, 0], { solid: false, sides: 7 })); } });
    }
    k.box(34, 1, L + 9, { mat: 'stone', at: [0, high, mid - 3.6], surf: 'slick' }); k.box(35, 1.6, L + 9.8, { mat: 'stone', at: [0, high + 0.6, mid - 3.6], solid: false }); k.prism(36, 7.4, L + 10, { mat: 'roof', tint: '#ffd9e4', at: [0, high + 2.1, mid - 3.6], surf: 'slick' });
    k.extrude([[-15.4, 0], [15.4, 0], [0, 6.3]], 0.5, flat('#fff6ea', [0, high + 2.3, front - 8.7], { solid: false })); k.ball(1.9, { mat: 'coins', at: [0, high + 5.1, front - 9], scale: [1, 1, 0.3], solid: false }); k.sign({ at: [0, high + 5.1, front - 9.62], rot: 180, size: [2.6, 2.6], fg: '#a86a12', icon: 'paw' });
    for (const [x, y, r, a] of [[-9.4, high + 3.2, 3, 12], [9.4, high + 3.2, 3, -12]] as const) k.star(`angel ${x}`, pilot(x < 0 ? 'duchess' : 'loaf', C.white, 'angel'), { at: [x, y - 0.9, front - 9.3], rot: 180 + a, act: 'loaf', scale: r * 0.52, lod: 1 });
    k.sign({ at: [0, high + 1.4, front - 8.8], rot: 180, size: [25, 2.4], fg: C.ink, text: 'CLOUD BANK', font: 'serif' }); k.sign({ at: [0, high + 2.9, front - 9.1], rot: 180, size: [12, 1], fg: '#9a6a3a', text: 'SAVE FOR A RAINY DAY', font: 'serif' });
    k.sign({ at: [13.3, 5, front - 4.8], rot: 180, size: [4.6, 3], fg: C.red, bg: C.paper, border: C.red, shape: 'round', text: 'CLOSED ON\nMONDAYS\nAND SUNNY DAYS', font: 'hand' }); k.sign({ at: [-13.3, 5, front - 4.8], rot: 180, size: [4.6, 3], fg: C.ink, bg: C.paper, border: C.gold, shape: 'round', text: 'SILVER LININGS\nNOW 3.5 %', font: 'serif' });
    // inside
    counter(k, 11.6, 33, 'bjorn', 'sleep', 'BACK IN 5 LIVES'); counter(k, -11.6, 33, 'domino', 'sit', 'TUNA ONLY', night); counter(k, 11.6, 46, 'sesame', 'wave', 'DEPOSITS: PURR HERE', night); counter(k, -11.6, 46, 'loaf', 'loaf', 'NEXT CAT PLEASE', night);
    for (const z of [30, 42, 54]) for (const x of [-7.6, 7.6]) { k.ball(0.9, lamp('#fff2b8', [x, high - 1.6, z], { seg: 12 })); k.torus(1.4, 0.13, shine(C.gold, [x, high - 1.6, z], { solid: false, seg: 18, sides: 6 })); } hoard(k, [11, 0, 56.4], 3.8); hoard(k, [-11, 0, 56], 3.4); hoard(k, [-12, 0, 40], 2);
    // the vault: a round doorway, and the door it should have
    const ring: [number, number][] = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return [Math.sin(a) * 8.2, 5.9 + Math.cos(a) * 8.2 > high - 0.4 ? high - 0.4 : Math.max(0.05, 5.9 + Math.cos(a) * 8.2)]; });
    k.extrude([[-14.6, 0], [14.6, 0], [14.6, high], [-14.6, high]], 1.8, { mat: 'shine', tint: '#c9d6ee', at: [0, 0, back + 0.4], holes: [ring], solid: false }); k.torus(8.4, 0.5, shine(C.gold, [0, 5.9, back - 0.6], { rot: [90, 0, 0], solid: false, seg: 36, sides: 8, scale: [1, 1, 0.86] })); k.box(16, 2, 1.6, { mat: 'stone', at: [0, high - 2.2, back - 0.8], solid: false });
    k.group({ at: [12.4, 5.6, back + 9.6], rot: [0, 82, 0] }, () => {
      k.cyl(8, 2.2, { mat: 'shine', tint: '#c9d6ee', at: [0, 0, -1.1], rot: [90, 0, 0], sides: 36, solid: false }); k.torus(7, 0.4, shine(C.gold, [0, 0, 1.2], { rot: [90, 0, 0], solid: false, seg: 34, sides: 7 })); for (const z of [-1.4, 1.6]) { k.torus(2.6, 0.32, shine(C.gold, [0, 0, z], { rot: [90, 0, 0], solid: false, seg: 24, sides: 7 })); for (const a of [0, 60, 120]) k.box(0.5, 6.4, 0.4, shine(C.gold, [Math.sin(a * Math.PI / 180) * 3.2, -Math.cos(a * Math.PI / 180) * 3.2, z], { rot: [0, 0, a], solid: false })); }
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.cyl(0.5, 0.5, shine(C.gold, [Math.sin(a) * 5.6, Math.cos(a) * 5.6, 1.1], { rot: [90, 0, 0], solid: false, sides: 10 })); }
    }); k.sign({ at: [0, high - 1.2, back - 1.7], rot: 180, size: [13, 1.5], fg: C.red, bg: C.paper, text: 'WITHDRAWALS THIS WAY', font: 'display' });
  });
}

/** What clouds dream of: a sheep, made of the same stuff, with its number on the side. Nose towards +z. */
function sheep(k: TrackKit, at: V3, rot: number, n: string): void {
  k.group({ at, rot }, () => {
    k.add(cumulus([[0, 2.6, 0, 1.7], [0.6, 3.1, 1.1, 1.15], [-0.6, 3, 1, 1.2], [0.5, 3.2, -1, 1.25], [-0.6, 2.9, -1.1, 1.3], [0, 3.8, 0.1, 1.1], [0, 4.1, 2, 0.75]]), { mat: 'cloud', solid: false }); k.ball(0.95, flat(C.plum, [0, 3.2, 2.35], { scale: [0.8, 1.1, 0.95], solid: false, seg: 14 }));
    for (const q of [-1, 1]) { k.ball(0.42, flat(C.plum, [q * 1.05, 3.5, 2.1], { scale: [1.5, 0.6, 0.8], rot: [0, 0, q * -24], solid: false, seg: 9 })); k.box(0.42, 0.1, 0.1, flat(C.cream, [q * 0.34, 3.4, 3.2], { rot: [0, 0, q * 8], solid: false })); for (const z of [-0.9, 0.9]) k.cyl(0.26, 1.5, flat(C.plum, [q * 0.75, 0, z], { solid: false, sides: 7 })); k.cyl(0.8, 0.1, flat(C.sun, [q * 1.66, 2.6, 0], { rot: [0, 0, q * -90], solid: false, sides: 18 })); k.sign({ at: [q * 1.8, 2.6, 0], rot: q * 90, size: [1.3, 1.3], fg: C.ink, text: n, font: 'display' }); }
  });
}
/** Who sleeps on a cloud, and the sheep that are being counted. `back` = read by whoever comes from the other end. */
export function flock(k: TrackKit, i: number, back = false): void {
  const { l, w } = P.DRIFT[i];
  if (i === 0) { sheep(k, [-w - 0.6, 0.9, -5], 60, '1'); sheep(k, [w + 0.4, 0.9, 1], -75, '2'); sheep(k, [-w - 0.4, 0.7, 8], 35, '3'); }
  else { sheep(k, [w + 0.6, 0.9, -7], -60, '4'); k.ball(3.4, { mat: 'cloth', tint: C.lilac, at: [-w - 1.2, 0.4, 4], scale: [1, 0.42, 1.2], solid: false, seg: 18 }); k.star('counting', pilot('saffron', C.lilac, 'scarf'), { at: [-w - 1.2, 1.7, 4], rot: back ? 60 : 120, act: 'sleep', scale: 2.3, mood: 'sleepy' }); k.cyl(0.14, 4.4, flat(C.wood, [-w - 0.4, 0, back ? -5 : l - 6], { solid: false, sides: 6 })); k.sign({ at: [-w - 0.4, 4.6, back ? -4.8 : l - 6], rot: back ? 16 : 172, size: [5.6, 2.4], fg: C.ink, bg: C.paper, border: C.lilac, shape: 'round', text: 'COUNTING.\nLOST TRACK AT 4', font: 'hand' }); }
}

/** One of the clouds that drift to and fro across the way, `l` and `w` = half its length and width. Built round its own middle. */
export function raft(k: TrackKit, l: number, w: number): void {
  const at = (z: number, half: number): Pick<P.Step, 'x' | 'y' | 'z' | 'w'> => ({ x: 0, y: 0, z, w: half }); const path = lane(k, [at(-l, w * 0.8), at(-l * 0.5, w), at(l * 0.5, w), at(l, w * 0.8)], { mat: 'lane', thick: 1.6 });
  const l2: Puff[] = hem(path.frames, k.rng, { size: 3.4, lift: 0.5 }); for (const x of [-0.7, -0.25, 0.25, 0.7]) l2.push([x * w * 0.8, -4.4, l - 1.8, 3]); for (let i = 0; i < 6; i++) { const r = k.rng.range(4, 6.5); l2.push([k.rng.range(-0.5, 0.5) * w, -1.8 - r, k.rng.range(-0.7, 0.7) * l, r]); } k.add(cumulus(l2), { mat: 'cloud', solid: false });
  for (const q of [-1, 1]) { if (q < 0) curtain(k, w * 1.5, 9, [0, -0.3, -l + 0.1], 0, '#ffdbe6'); else k.box(w * 1.6, 1.5, 0.5, { mat: 'rope', tint: '#ffb3c8', at: [0, -1.75, l], solid: false, round: 0.2 }); for (const x of [-1, 1]) k.ball(0.8, lamp(C.sun, [x * w * 0.84, 0.5, q * (l - 0.6)], { seg: 10 })); } // the edges: whoever leaps from below has to see where the road begins
}
