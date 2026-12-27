// KITTEN SCHOOL, part 10: the railway. A viaduct of toy blocks, up to the roof of the wardrobe, and the station below it, where nobody has ever caught a train.
import type { Hex, V3 } from '../../core/types.ts';
import type { Frame } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, paint, type P2 } from '../props/home.ts';
import { moulding, plate, suitcase } from './school_joinery.ts';
import { C, guard, letterBlock } from './school_look.ts';
import { RAILING, TRACK, UP } from './school_plan.ts';

const deg = (a: number): number => (a * 180) / Math.PI;
/** A window or a door with a round top, its foot at the origin. */
export const arched = (w: number, h: number, n = 8): P2[] => [[w / 2, 0], ...H.arc(0, h - w / 2, w / 2, w / 2, 0, 180, n), [-w / 2, 0]];

/** The kittens' express has priority, in theory. */
export function railway(k: TrackKit): void {
  k.road(TRACK, { mat: 'track', side: 'beech', thick: 1.5, curb: 'red', curbH: 0.35, curbW: 0.6 }); k.box(8.4, 1.4, 8.8, { mat: 'plush', at: [88.2, UP - 1.46, 4.4] });
  const F = k.curve(TRACK, { step: 1.5 }).frames, side = (q: number): V3[] => F.filter((_, i) => i % 3 === 0 || i === F.length - 1).map((f) => [f.pos.x + f.right.x * q, f.pos.y, f.pos.z + f.right.z * q]); guard(k, side(6.1), 6); guard(k, side(-6.1), 9);
  k.rail(RAILING, { mat: 'red', r: 0.3 }); k.deco(() => { for (let i = 1; i < RAILING.length; i++) { const [x, y, z] = RAILING[i], a = RAILING[i - 1], b = RAILING[i + 1] ?? RAILING[i], d = b.map((q, j) => q - a[j]), l = 0.34 / Math.hypot(d[0], d[1], d[2]); k.add(H.bar([x, y - 2.4, z], [x, y, z], 0.2, 0.2, 6), paint(C.cream)); k.add(H.bar([x - d[0] * l, y - d[1] * l, z - d[2] * l], [x + d[0] * l, y + d[1] * l, z + d[2] * l], 0.45, 0.45, 12), gloss(C.sun)); } });
  viaduct(k, F); signal(k, F[8]);
}
function viaduct(k: TrackKit, F: Frame[]): void {
  const H0 = 4.7, at = (s: number): Frame => F[Math.min(F.length - 1, Math.round(s / 1.5))], stops = [9, 19.5, 30, 40.5].map(at), end = at(56), colors: Hex[] = [C.sun, C.teal, C.orange, C.blue];
  k.deco(() => {
    [...stops, end].forEach((b, i, all) => { // the arches lean with the slope
      if (!i) return; const a = all[i - 1], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, l = Math.hypot(dx, dz), dy = b.pos.y - a.pos.y, L = Math.hypot(l, dy), big = i === 4, m = big ? 2.6 : 1.9, r = L / 2 - m, h = big ? r * 0.72 + 1.6 : H0, ry = h - 1.3;
      k.group({ at: [a.pos.x, a.pos.y - 1.5, a.pos.z], rot: [0, deg(Math.atan2(-dz, dx)), deg(Math.atan2(dy, l))] }, () => { k.extrude([[0, 0], [0, -h], [m, -h], ...H.arc(L / 2, -h, r, ry, 180, 0, 14).slice(1, -1), [L - m, -h], [L, -h], [L, 0]], 7.4, gloss(colors[i - 1])); k.extrude([[m - 0.5, -h - 0.06], ...H.arc(L / 2, -h, r + 0.5, ry + 0.5, 180, 0, 14).slice(1, -1), [L - m + 0.5, -h - 0.06], [L - m - 0.12, -h - 0.06], ...H.arc(L / 2, -h, r - 0.12, ry - 0.12, 0, 180, 14).slice(1, -1), [m + 0.12, -h - 0.06]], 7.9, paint(C.beech)); });
    });
    stops.forEach((f, i) => k.group({ at: [f.pos.x, 0, f.pos.z], rot: deg(Math.atan2(f.tan.x, f.tan.z)) + (i % 2 ? 4 : -5) }, () => {
      const top = f.pos.y - 1.5 - H0 + 0.3, s = 4.5, n = (top - s - 2.2) / 2; for (const [y, h, c] of [[s, n, C.beech], [s + n + 1.1, n, C.beech]] as const) { k.cyl(1.7, h, paint(c, [0, y, 0], { sides: 14 })); k.cyl(1.74, 0.5, gloss([C.rasp, C.blue, C.sun, C.leaf][i], [0, y + h / 2 - 0.25, 0], { sides: 14 })); }
      k.box(4.6, 1.1, 5.4, { ...gloss([C.leaf, C.rasp, C.lilac, C.sun][i]), at: [0, s + n, 0], round: 0.2, rot: i * 7 - 9 }); k.box(4.8, 1.1, 6.6, { ...paint(C.beech), at: [0, top - 1.1, 0], round: 0.2 });
    }));
  });
  stops.forEach((f, i) => letterBlock(k, [f.pos.x, 0, f.pos.z], 4.5, 'CHOO'[i], [C.rasp, C.blue, C.leaf, C.rasp][i], [62, 40, 38, 74][i]));
}
/** Says stop. Has never been listened to. */
function signal(k: TrackKit, f: Frame): void {
  k.group({ at: [f.pos.x + f.right.x * 6.9, f.pos.y - 1.4, f.pos.z + f.right.z * 6.9], rot: -92 }, () => k.deco(() => {
    k.box(2, 0.9, 2.4, { ...gloss(C.sun), round: 0.15 }); k.cyl(0.42, 12.6, gloss(C.white, [0, 0.8, 0], { sides: 8, r2: 0.3 })); k.ball(0.62, H.metal(H.GOLD, [0, 13.9, 0], { seg: 9 }));
    for (const [y, c, a] of [[11.6, C.rasp, 0], [8.8, C.sun, -34]] as const) k.group({ at: [0, y, 0.45], rot: [0, 0, a] }, () => { k.box(4.6, 1.3, 0.24, { ...gloss(c), at: [2.7, -0.65, 0], round: 0.1 }); k.box(0.6, 1.32, 0.28, paint(C.white, [4, -0.65, 0])); k.cyl(0.6, 0.3, gloss(C.ink, [0, 0, -0.15], { rot: [90, 0, 0], sides: 10 })); });
    k.ball(0.5, H.lamp('#ff6b5e', [-0.9, 11.5, 0.3], { seg: 9 })); k.box(1.2, 1.4, 0.7, { ...paint(C.ink, [-0.9, 10.8, -0.2]), round: 0.2 });
  }));
}

/** KITTEN CENTRAL, built on a wet Sunday from two boxes of blocks. It looks toward whoever comes out of the wardrobe. */
export function station(k: TrackKit): void {
  const wall = '#f6e2b8', trim = C.rasp;
  k.group({ at: [99.8, 0, 26], rot: 112 }, () => {
    k.deco(() => {
      k.box(32, 1, 12, { ...paint('#cdb9c9'), at: [0, 0, 2.6], round: 0.2 }); k.box(32.2, 0.2, 0.9, paint(C.sun, [0, 0.95, 7.9])); // the platform. Mind the edge
      for (const s of [-1, 1]) { // the wings
        k.box(10.4, 7.4, 6, paint(wall, [s * 9.4, 1, 0])); k.prism(6.8, 3.6, 11.4, { ...gloss(C.blue), at: [s * 9.4, 8.4, 0], rot: 90 }); k.add(moulding(s * 9.4 - 5.2, s * 9.4 + 5.2, -3, 3, [[0, 7.5], [0.4, 7.8], [0.4, 8.4], [0, 8.5]]), paint(trim)); k.add(moulding(s * 9.4 - 5.2, s * 9.4 + 5.2, -3, 3, [[0, 1], [0.25, 1], [0.25, 2], [0, 2.2]]), paint(C.teal));
        for (const x of [-3, 0, 3]) { k.add(H.flat(arched(2.2, 4)), paint(trim, [s * 9.4 + x, 2.7, 3.02])); k.add(H.flat(arched(1.6, 3.5)), H.lamp('#ffe3a0', [s * 9.4 + x, 2.9, 3.05])); k.box(0.14, 3.2, 0.06, paint(trim, [s * 9.4 + x, 2.9, 3.08])); k.box(1.6, 0.14, 0.06, paint(trim, [s * 9.4 + x, 4.6, 3.08])); }
        k.group({ at: [s * 14.6, 0, 0], rot: s * 90 }, () => { for (const x of [-1.5, 1.5]) { k.add(H.flat(arched(2, 4)), paint(trim, [x, 2.7, 0.04])); k.add(H.flat(arched(1.4, 3.5)), H.lamp('#ffe3a0', [x, 2.9, 0.07])); k.box(0.14, 3.2, 0.06, paint(trim, [x, 2.9, 0.09])); } k.add(H.flat(grow(H.CATHEAD, 0.8)), paint(trim, [0, 9.9, 0.54])); });
        k.cyl(0.55, 3.4, gloss(C.rasp, [s * 12.4, 9.6, 0], { sides: 9 })); k.cyl(0.75, 0.5, paint(C.cream, [s * 12.4, 12.8, 0], { sides: 9 }));
      }
      // the tower, with a clock that is right all afternoon
      k.box(8.4, 14.6, 7.4, { ...paint(wall), at: [0, 1, 0.2] }); k.add(moulding(-4.2, 4.2, -3.5, 3.9, [[0, 14.8], [0.7, 15.3], [0.7, 16], [0, 16.1]]), paint(trim)); k.add(moulding(-4.2, 4.2, -3.5, 3.9, [[0, 1], [0.3, 1], [0.3, 2.2], [0, 2.4]]), paint(C.teal)); k.cone(6.4, 7.4, gloss(C.rasp, [0, 16, 0.2], { sides: 4, rot: 45 })); k.ball(0.8, H.metal(H.GOLD, [0, 23.7, 0.2], { seg: 10 })); k.add(H.bar([0, 23.6, 0.2], [0, 28, 0.2], 0.12, 0.12, 5), paint(C.cream));
      k.add(H.flat(arched(5, 7)), paint(trim, [0, 1, 3.93])); k.add(H.flat(arched(4, 6.4)), paint('#5a2f45', [0, 1, 3.96])); for (const s of [-1, 1]) k.add(plate(1.8, 4.6, [[0, 0], [0, 0.12], [0.2, 0.18], [0.4, 0.1]]), gloss(C.teal, [s * 0.98, 1, 3.96]));
      k.cyl(2.9, 0.4, H.metal(H.GOLD, [0, 11.6, 3.8], { rot: [90, 0, 0], sides: 24 })); k.cyl(2.5, 0.5, paint(C.white, [0, 11.6, 3.8], { rot: [90, 0, 0], sides: 24 })); for (let i = 0; i < 12; i++) k.group({ at: [0, 11.6, 4.33], rot: [0, 0, i * 30] }, () => k.box(0.16, 0.5, 0.04, paint(C.ink, [0, 1.8, 0]))); for (const [l, a, w] of [[1.4, -65, 0.34], [2, 40, 0.24]]) k.group({ at: [0, 11.6, 4.37], rot: [0, 0, a] }, () => k.box(w, l, 0.05, paint(C.ink, [0, -0.2, 0]))); k.add(H.flat(grow(H.CATHEAD, 0.42)), paint(C.rasp, [0, 11.6, 4.44]));
      k.cloth([0, 27.8, 0.2], [4.4, 27.4, 0.5], [4.4, 25, 0.5], [0, 25.4, 0.2], { ...H.leaf(C.sun), wave: 0.4, folds: 1.2, seg: 6 });
      // the passengers: patient people
      for (const [x, z, r, s, c] of [[-12.6, 6, 10, 2.2, '#c9b8d8'], [-10.2, 6.8, -18, 1.5, '#e8c8a0'], [11.8, 6.4, -24, 2.3, '#b9d4c9']] as const) H.toyMouse(k, [x, 1, z], { rot: r, scale: s, color: c }); k.box(5.4, 0.4, 1.8, paint(C.timber, [6.2, 2.5, 5.2])); k.box(5.4, 1.4, 0.3, paint(C.timber, [6.2, 3.2, 4.4])); for (const s of [-1, 1]) k.box(0.4, 1.6, 1.6, paint(C.teal, [6.2 + s * 2.2, 1, 5.2]));
      k.add(H.bar([-5.8, 1, 7.4], [-5.8, 6.4, 7.4], 0.16, 0.16, 6), paint(C.ink));
    });
    suitcase(k, [-7.4, 1, 6.6], 2.6, 1.7, 1.5, C.orange, { rot: 14, bare: true }); suitcase(k, [14.6, 1, 6.2], 2.2, 1.3, 1.4, C.teal, { rot: -30, bare: true });
    k.sign({ at: [0, 18.2, 4.5], rot: [-24, 0, 0], size: [2.2, 2.2], icon: 'paw', fg: C.cream }); k.group({ at: [0, 8.2, 4.2] }, () => { k.sign({ at: [0, 0, 0.4], size: [15, 2.4], text: 'KITTEN CENTRAL', font: 'display', fg: C.cream, bg: C.teal, border: C.cream }); });
    k.sign({ at: [-5.8, 6.6, 7.6], size: [6.4, 2.2], text: 'platform 9 lives', font: 'display', fg: C.ink, bg: C.sun, border: C.white }); k.sign({ at: [11, 7.1, 3.5], size: [8.4, 1.4], text: 'next train: upstairs', font: 'pixel', fg: '#ffdf8a', bg: '#2b2440' });
    bearOnBench(k, [6.2, 2.9, 5.3]);
  });
  k.light([110.5, 9, 14], '#ffcf8c', { intensity: 1.5, radius: 26 });
  // what was left over in the boxes
  k.deco(() => { for (const [x, z, s, c, r] of [[97.4, -4, 3, C.rasp, 20], [100.8, -7.4, 2.6, C.beech, 50], [97.8, -3.6, 2.4, C.sun, 10], [109, -9, 3, C.blue, 33], [106.6, -12, 2.4, C.beech, 5], [112.6, 14.6, 2.6, C.lilac, 18]] as const) k.box(s, s, s, { ...(c === C.beech ? paint(c) : gloss(c)), at: [x, x === 97.8 ? 3 : 0, z], rot: r, round: 0.16 }); k.prism(3.4, 2, 3.4, gloss(C.teal, [109, 3, -9], { rot: 20 })); k.cyl(1.4, 4, gloss(C.leaf, [103.6, 1.4, -10], { rot: [90, 40, 0], sides: 14 })); });
}
/** A bear with a ticket, since Tuesday. */
function bearOnBench(k: TrackKit, at: V3): void {
  k.deco(() => k.group({ at, rot: -8, scale: 0.55 }, () => { const f = '#b9733f'; k.ball(1.9, paint(f, [0, 1.6, 0], { id: 0.3 })); k.ball(1.2, paint('#f0d0a0', [0, 1.5, 0.9])); k.ball(1.6, paint(f, [0, 4.4, 0.1], { squash: 0.92, id: 0.35 })); k.ball(0.72, paint('#f0d0a0', [0, 4.05, 1.3], { squash: 0.8 })); k.ball(0.24, gloss(C.ink, [0, 4.35, 1.95])); for (const q of [-1, 1]) { k.ball(0.6, paint(f, [q * 1.1, 5.6, 0])); k.ball(0.18, gloss(C.ink, [q * 0.55, 4.75, 1.5])); k.ball(0.9, paint(f, [q * 1.2, 0.8, 1.9])); k.add(H.bar([q * 1.5, 2.9, 0.4], [q * 1.1, 1.7, 1.9], 0.6, 0.55, 8), paint(f)); } k.box(1.7, 0.9, 0.1, paint(C.sun, [0, 1.9, 2.4], { rot: [-20, 0, 6] })); k.cyl(1.7, 0.3, paint(C.blue, [0, 5.7, 0.2], { sides: 14 })); k.cyl(1.15, 0.8, paint(C.blue, [0, 5.9, 0.1], { sides: 14 })); }));
}
