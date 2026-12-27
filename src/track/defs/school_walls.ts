// KITTEN SCHOOL, part 12: what hangs on the walls. Class photo, former heads, the rules, the clock, and the paws of somebody who was told not to.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, oval, paint, type Mood, type P2 } from '../props/home.ts';
import { plate } from './school_joinery.ts';
import { C, TOYS } from './school_look.ts';
import { ROOM } from './school_plan.ts';

const { x0, x1, z: Z } = ROOM;
const GOLD_FRAME: P2[] = [[0, 0], [0, 0.9], [0.4, 1.3], [0.9, 1.3], [1.3, 0.8], [1.6, 0.8], [1.9, 0.35]];

const BODY: P2[] = H.mirror([[0, 2.5], [0.5, 2.4], [0.86, 1.7], [1.05, 0.8], [1, 0.1], [0.7, 0], [0, 0]]);
/** A cat cut out of paint, sitting, looking at +z, about 4 high at s = 1. `back`: it has better things to look at. */
export function flatCat(k: TrackKit, at: V3, s: number, c: Hex, mood: Mood, o: { tilt?: number; back?: boolean; tail?: 1 | -1; bib?: Hex; dim?: number } = {}): void {
  const ink = c === C.ink || c === '#4a4058' ? '#ffe9a8' : C.ink; k.group({ at, rot: [0, 0, o.tilt ?? 0], scale: s }, () => {
    k.add(H.stroke([[(o.tail ?? 1) * 0.7, 0.3], [(o.tail ?? 1) * 1.5, 0.3], [(o.tail ?? 1) * 1.8, 1], [(o.tail ?? 1) * 1.5, 1.7]], 0.42), paint(c)); k.add(H.flat(BODY), paint(c, [0, 0, 0.03])); if (o.bib) k.add(H.flat(grow(BODY, 0.55, 0.6, 0, 0.1)), paint(o.bib, [0, 0, 0.05]));
    k.add(H.flat(grow(H.CATHEAD, 1)), paint(c, [0, 3, 0.07], { id: 0.45 })); if (o.back) { k.add(H.stroke([[-0.3, 3.4], [0, 3.1], [0.3, 3.4]], 0.12), paint(ink, [0, 0, 0.09])); return; } H.decals(k, H.face(mood, { ink, whiskers: false }), [0, 2.86, 0.08], { scale: 0.94 });
  });
}

/** CLASS PHOTO, fourteenth attempt. */
function photo(k: TrackKit): void {
  k.group({ at: [x0 + 0.4, 23, 44], rot: 90 }, () => {
    k.deco(() => {
      k.add(plate(43, 24, GOLD_FRAME), H.metal(H.GOLD)); k.box(39.6, 20.6, 0.2, paint('#f3dcae', [0, 1.7, 0.4])); k.box(39.6, 7, 0.1, paint('#c9b06a', [0, 1.7, 0.55])); k.add(H.flat([[-19.8, 8.6], [19.8, 8.6], [19.8, 11.6], [12, 13.6], [4, 11.8], [-6, 14.4], [-14, 12.2], [-19.8, 13.4]]), paint('#dcc588', [0, 0, 0.56]));
      const row = (y: number, z: number, s: number, list: [number, Hex, Mood, object?][]): void => { list.forEach(([x, c, m, o], i) => flatCat(k, [x, y, z + (i % 2) * 0.02], s, c, m, o ?? {})); }; // tails overlap
      for (const [y, w, zz] of [[9.8, 34, 0.6], [6, 38, 1.1]]) { k.box(w, 0.6, 0.2, paint(C.timber, [0, y - 0.6, zz])); }
      row(9.8, 0.75, 2, [[-14.6, '#f39a4a', 'calm'], [-9.2, '#9a9ac0', 'shock', { tail: -1 }], [-3.6, C.ink, 'smug'], [2.2, '#f3e3c3', 'sleep', { tilt: 14 }], [8, '#c98a55', 'grin'], [13.6, '#9a9ac0', 'calm', { back: true }]]);
      row(6, 1.25, 2.1, [[-16.4, '#4a4058', 'grin'], [-11.4, '#f3e3c3', 'calm', { bib: '#f39a4a' }], [-6, '#f39a4a', 'sleep', { tilt: -12 }], [6.2, '#f3e3c3', 'shock', { tilt: 8 }], [11.6, C.ink, 'calm', { bib: C.white }], [16.6, '#f39a4a', 'smug', { back: true, tail: -1 }]]);
      row(2.2, 1.8, 2, [[-14, '#c98a55', 'smug'], [-8.8, '#9a9ac0', 'grin', { bib: C.white }], [9.4, '#f39a4a', 'calm', { tail: -1 }]]);
      for (const [i, a] of [0, 0.9, 1.8, 2.7].entries()) k.add(H.flat(grow([...BODY.map(([x, y]): P2 => [y - 1.2, -x * 0.7])].reverse(), 2.2, 2, 14.4 + a, 4.6)), { ...H.sheer(['#e9d3a6', '#c9a56c', '#a87f4e', '#8a5f3a'][i] as Hex, [0, 0, 1.82 + i * 0.03]), id: 0.4 }); // somebody left early
      k.add(H.flat(oval(4.2, 3.2, 20)), paint('#a7a3bd', [0, 5.2, 1.9])); k.add(H.flat(grow(H.CATHEAD, 2.3)), paint('#a7a3bd', [0, 8.4, 1.95], { id: 0.45 })); H.decals(k, H.face('sleep', { whiskers: true }), [0, 8.1, 1.97], { scale: 2.1 }); k.add(H.flat([[-2.6, 0], [0, -0.9], [2.6, 0], [0, 0.9]]), paint(C.ink, [0, 10.6, 2.02])); // the teacher
      k.box(24, 2.6, 0.4, { ...H.metal(H.GOLD, [0, -1.2, 1.2]), round: 0.2 });
    });
    k.sign({ at: [0, 0.1, 1.5], size: [22, 1.9], text: 'class photo, 14th attempt', font: 'serif', fg: '#5a3a24' });
  });
}

/** Former heads. All of them have retired to the radiator. */
function heads(k: TrackKit): void {
  k.group({ at: [x1 - 0.4, 0, 0], rot: -90 }, () => {
    (['gentleman', 'lady', 'king', 'loaf'] as const).forEach((art, i) => H.pictureFrame(k, [4 + i * 12, 26.4 + (i % 2) * 1.6, 0], { art, scale: [2.1, 1.9, 2.2, 1.9][i], frame: i === 1 ? 'wood' : 'gold', rot: [0, 0, [2, -3, 1, -6][i]] }));
    k.sign({ at: [22, 18.2, 0.4], size: [30, 2.6], text: 'former heads (now on the radiator)', font: 'serif', fg: '#5a3a24', bg: '#f3dcae', border: H.GOLD });
    for (const [i, x] of [8, 24, 40].entries()) H.radiator(k, [x, 0, 1.3], { scale: 1.35, cat: i !== 1, w: 8 });
  });
}

/** The only clock a kitten needs. */
function napClock(k: TrackKit): void {
  const at: V3 = [x1 - 0.6, 31, -16]; k.group({ at, rot: -90 }, () => {
    k.deco(() => {
      H.ears(k, [0, 6.6, 0.3], 5, 5.4, C.teal, { mat: gloss, inner: '#ffb3bd', yaw: 0, tilt: 18 }); k.cyl(9.2, 1.2, gloss(C.teal, [0, 0, 0], { rot: [90, 0, 0], sides: 36 })); k.cyl(8, 0.4, paint('#fff8e2', [0, 0, 1.1], { rot: [90, 0, 0], sides: 36 })); k.torus(8.1, 0.4, H.metal(H.GOLD, [0, 0, 1.4], { rot: [90, 0, 0], seg: 40, sides: 6 }));
      for (const [l, a, w] of [[4, -50, 0.8], [5.4, 32, 0.55]]) k.group({ at: [0, 0, 1.75], rot: [0, 0, a] }, () => { k.box(w, l, 0.16, paint(C.ink, [0, -0.6, 0])); k.cone(w, 1.2, paint(C.ink, [0, l - 0.7, 0], { sides: 4, scale: [1, 1, 0.2] })); }); k.add(H.flat([[-0.9, 0.55], [0.9, 0.55], [0, -0.6]]), paint('#f08aa0', [0, 0, 2]));
    });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, word = i === 5 ? 'EAT' : i === 3 ? 'RUN' : 'nap'; k.sign({ at: [Math.sin(a) * 6.3, Math.cos(a) * 6.3, 1.56], size: [3, 1.6], text: word, font: 'display', fg: word === 'nap' ? C.ink : C.rasp }); }
  });
  k.mover('tail', { solid: false, motion: (t, p, q) => { const a = 0.34 * Math.sin(t * 2.2); p.set(at[0] - 0.2, at[1] - 7, at[2]); const c = Math.cos(a / 2), s = Math.sin(a / 2), h = Math.SQRT1_2; q.set(-h * s, -h * c, h * s, h * c); }, build: () => k.add(H.pipe([[0, 0, 0], [0.2, -4, 0], [-0.8, -7.4, 0], [0.6, -10, 0], [2.6, -9.6, 0]], (t) => 0.75 - 0.15 * t, { sides: 8 }), gloss(C.teal)) });
}

/** Rules, notices, mittens. */
function notices(k: TrackKit): void {
  const pin = (x: number, y: number, z = 0.3): void => { k.deco(() => k.ball(0.4, gloss(C.rasp, [x, y, z], { seg: 7 }))); };
  k.group({ at: [x1 - 0.3, 27, 69], rot: -90 }, () => { k.sign({ at: [0, 0, 0.1], rot: [0, 0, 1.5], size: [21, 17], text: 'SCHOOL RULES\n\n1. no running\n2. no climbing\n3. no flying\n\n(we have given up)', font: 'hand', fg: C.ink, bg: '#fff8e2', border: C.teal }); pin(0, 8.3); });
  // the corner behind the toy chest: lost, found, and three pairs of mittens
  k.group({ at: [-123, 13.6, Z - 0.3], rot: 180 }, () => {
    k.deco(() => { k.add(plate(28, 12, [[0, 0], [0, 0.7], [0.3, 0.9], [0.9, 0.9], [1, 0.3]]), paint(C.timber)); k.box(26, 10, 0.1, { mat: 'p-home-carpet', tint: '#d9a56b', at: [0, 1, 0.3] }); });
    for (const [x, y, w, h, t, bg, r] of [[-8.6, 7.4, 7.4, 4, 'LOST:\nmittens (6)', '#fff8e2', -4], [0.2, 7.8, 6.6, 3.2, 'FOUND:\nmittens (6)', '#ffe08a', 3], [8.6, 7, 7, 4.6, 'MISSING\nred dot\nlast seen: there', '#cfeef0', -2], [-7.6, 3.2, 7.6, 2.6, 'for sale: one box', '#ffd0da', 3], [8.8, 2.8, 7.4, 2.4, 'choir: 3 a.m.', '#fff8e2', 2]] as [number, number, number, number, string, Hex, number][]) k.sign({ at: [x, y, 0.42], rot: [0, 0, r], size: [w, h], text: t, font: 'hand', fg: C.ink, bg });
    k.deco(() => { k.add(H.pipe([[-3, 4.6, 0.6], [0.4, 3.9, 0.7], [4.6, 4.6, 0.6]], 0.07, { sides: 4 }), paint(C.cream)); for (let i = 0; i < 6; i++) { const c = [C.rasp, C.teal, C.sun][i >> 1], x = -2.6 + i * 1.32; k.group({ at: [x, 2.4 - (i > 1 && i < 4 ? 0.25 : 0), 0.7], rot: [0, 0, ((i * 37) % 20) - 10] }, () => { k.ball(0.62, { ...H.cloth('knit', c), at: [0, 0.6, 0], squash: 1.25, scale: [1, 1, 0.5], seg: 9 }); k.ball(0.26, { ...H.cloth('knit', c), at: [0.6, 0.7, 0], scale: [1, 1.3, 0.6], seg: 7 }); k.cyl(0.5, 0.5, { ...H.cloth('knit', C.white), at: [0, 1.15, 0], scale: [1, 1, 0.6], sides: 9 }); }); } });
  });
  // lines, written by somebody who then knocked everything over
  k.group({ at: [-66, 8.6, -Z + 1.7] }, () => { k.deco(() => { k.box(26, 13.4, 0.5, { mat: 'slate', at: [0, 0, 0] }); for (const [w, h, x, y] of [[27.4, 0.9, 0, -0.6], [27.4, 0.9, 0, 13.2], [0.9, 14.6, -13.3, -0.6], [0.9, 14.6, 13.3, -0.6]]) k.box(w, h, 1, paint(C.timber, [x, y, 0.2], { id: 0.41 })); }); k.sign({ at: [0, 6.8, 0.4], size: [24.4, 12], text: 'I must not knock things over.\nI must not knock things over.\nI must not knock things over.\nI must not knock things ov', font: 'hand', fg: C.chalk }); });
}

/** Eight colours of paw, from the paint pots in the corner up to the round window, where the artist is asleep. */
function paws(k: TrackKit): void {
  k.prop('pawprint', () => k.deco(() => { k.add(H.flat(oval(0.78, 0.62, 12)), paint('#ffffff')); for (const [x, y] of [[-0.86, 0.62], [-0.32, 1.12], [0.32, 1.12], [0.86, 0.62]]) k.add(H.flat(oval(0.27, 0.36, 8)), paint('#ffffff', [x, y, 0])); }), { shadow: false });
  const path: [number, number][] = [[84, 3], [80, 9], [81, 15], [76, 20], [70, 23.6], [62, 24.4], [55, 27], [49, 31.6], [44, 37], [38, 41], [31, 43.4], [24, 47], [19, 52], [15.4, 57]]; // z, y on the gable
  for (let i = 0, n = 0; i + 1 < path.length; i++) for (const t of [0.25, 0.75]) { const [az, ay] = path[i], [bz, by] = path[i + 1], z = az + (bz - az) * t, y = ay + (by - ay) * t, a = Math.atan2(bz - az, by - ay), s = n % 2 ? 1 : -1; if (y > 14 || y < 11.4) k.place('pawprint', { at: [x1 - 0.62, y + s * 0.2, z + s * 0.95 * Math.cos(a)], rot: [0, -90, (-a * 180) / Math.PI], scale: 1.35, tint: TOYS[n % 7], solid: false }); n++; }
  H.cushion(k, [x1 - 1.5, 48.9, 2.6], { cloth: 'dots', color: C.rasp, size: 3, rot: -80, solid: false }); k.spectator([x1 - 1.5, 50, 2.6], -90, { pose: 'sleep', coat: 2 });
}

export function walls(k: TrackKit): void {
  photo(k); heads(k); napClock(k); notices(k); paws(k);
  // beans, for science. One of them has done its homework, one is not a bean
  k.group({ at: [66, 0, -Z + 3.4] }, () => {
    k.deco(() => { k.box(25, 0.6, 4, paint(C.timber, [0, 3, 0])); for (const s of [-1, 0, 1]) k.box(0.7, 3, 3.4, paint(C.teal, [s * 11.4, 0, 0])); for (let i = 0; i < 5; i++) { const x = -10 + i * 5; k.lathe([[0, 0], [1.2, 0], [1.6, 2], [1.8, 2], [1.8, 2.6], [1.5, 2.6], [1.45, 2.2], [0, 2.2]], gloss(TOYS[(i * 2) % 7], [x, 3.6, 0], { sides: 14 })); if (i === 4) continue; const hh = [2, 3.2, 1.2, 21][i], big = i === 3; k.add(H.pipe(big ? [[x, 5.6, 0], [x + 1.4, 9, 0.2], [x - 1.2, 13, -0.6], [x + 1, 17.4, -0.9], [x - 0.4, 22, -0.8], [x + 2, 26, 0.6]] : [[x, 5.6, 0], [x + 0.2, 5.6 + hh * 0.6, 0], [x - 0.1, 5.6 + hh, 0.2]], (t) => (big ? 0.42 : 0.16) * (1 - 0.6 * t), { sides: 6 }), paint('#5aa650')); for (let j = 0; j < (big ? 13 : 2); j++) { const t = big ? 0.12 + j * 0.068 : 1, y = 5.6 + hh * t, s = j % 2 ? 1 : -1; k.add(H.leafShape(big ? 2.8 : 1.1, big ? 1.2 : 0.5, big ? 0.7 : 0.2), H.leaf(j % 3 ? '#6fb554' : '#5aa650', [x + (big ? Math.sin(t * 9 + 1) * 1 : 0), y, big ? -0.4 : 0.1], { rot: [-24, s * 62, 0] })); } } });
    for (const [i, n] of ['Muffin', 'Socks', 'Beans', 'Noodle', 'not a bean'].entries()) k.sign({ at: [-10 + i * 5, 2.3, 2.1], size: [4.4, 1.1], text: n, font: 'hand', fg: C.ink, bg: '#fff8e2' }); k.spectator([10, 5.9, 0], 20, { pose: 'loaf', coat: 7 });
  });
  // and this is where the author of those lines sits now
  k.sign({ at: [-47, 9.2, -Z + 1.6], size: [11, 8], text: '0', font: 'display', fg: C.rasp, bg: '#fff8e2', border: C.rasp }); k.sign({ at: [-47, 3.9, -Z + 1.6], size: [12.6, 1.8], text: 'days since last incident', font: 'hand', fg: C.ink, bg: '#fff8e2' }); H.stool(k, [-47, 0, -Z + 3.6], { h: 2.4, seat: 'dots', scale: 0.9, solid: false }); k.spectator([-47, 2.6, -Z + 3.6], 180, { pose: 'sit', coat: 7 });
}
