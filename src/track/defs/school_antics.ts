// KITTEN SCHOOL, part 14: things that have no purpose. A cow with a record, a vase with a problem, ducks on the zebra crossing, a cat on the roof window.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, oval, paint, type P2 } from '../props/home.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { C, TOYS } from './school_look.ts';
import { LANE1, LANE2, LINK, ROOM, ease, onRoof, since } from './school_plan.ts';

const rad = Math.PI / 180, blot = (r: number, seed: number, n = 16): P2[] => Array.from({ length: n }, (_, i): P2 => { const a = (i / n) * Math.PI * 2, q = r * (0.8 + 0.2 * Math.sin(a * 2 + seed) + 0.12 * Math.sin(a * 3 + seed * 2.7)); return [Math.cos(a) * q, Math.sin(a) * q]; });

/** Hey diddle diddle: the holder of the record beside the moon, and the board that keeps the score. */
function cow(k: TrackKit): void {
  const at: V3 = [-13, 0, 87.6], yaw = 122, a = yaw * rad; k.zone('trigger', [-3, 14, LANE2], [4, 22, 28], { name: 'moon' }); // at the take-off: over the moon itself the board is about to leave the picture
  k.group({ at, rot: yaw }, () => k.deco(() => {
    k.cyl(5.4, 1.4, gloss(C.teal, undefined, { sides: 24 })); k.cyl(5.7, 0.5, gloss(C.sun, [0, 1.2, 0], { sides: 24 })); k.box(4.6, 4.4, 7.6, { ...gloss(C.white, [0, 4.6, -0.6]), round: 1.6 });
    for (const s of [-1, 1]) for (const z of [-3.1, 1.9]) { k.cyl(0.72, 3.6, gloss(C.white, [s * 1.35, 2, z], { r2: 0.9, sides: 9 })); k.cyl(0.8, 0.7, gloss(C.ink, [s * 1.35, 1.7, z], { sides: 9 })); }
    for (const [s, y, z, r, q] of [[1, 6.9, -2.2, 1.5, 1], [1, 7.4, 1.6, 0.95, 3], [-1, 7.1, 0.6, 1.45, 5], [-1, 6.6, -2.9, 1, 2]]) k.add(H.flat(blot(r, q)), gloss(C.ink, [s * 2.33, y, z], { rot: [0, s * 90, 0] }));
    k.ball(1.1, gloss('#ff9db0', [0, 4.7, -2.2], { squash: 0.7 })); k.add(H.pipe([[0, 8, -4.2], [0.2, 7.6, -5.4], [0.7, 5.4, -5.8], [0.4, 4.4, -5.6]], 0.2, { sides: 6 }), gloss(C.white)); k.ball(0.5, gloss(C.ink, [0.4, 4.2, -5.6], { seg: 8 }));
    k.add(H.bar([0, 7.8, 2.4], [0, 9.6, 3.7], 1.35, 1.2, 10), gloss(C.white)); // the neck; the head has a will of its own
    k.cloth([-1.7, 9.1, 1.6], [1.7, 9.1, 1.6], [2.9, 6.4, -6.4], [-2.9, 6.4, -6.4], { mat: 'p-home-sheer', tint: C.rasp, seg: 7, sag: 0.3, wave: 0.5 });
  }));
  k.mover('cow', { solid: false, motion: (t, p, q, ctx) => { // looks up when somebody comes flying past, and is not impressed
    const u = since(t, ctx, 'moon', 13), up = u > 0 ? ease(u / 0.3) * (1 - ease((u - 1.5) / 0.5)) : 0, no = u > 2.1 && u < 4.4 ? Math.sin((u - 2.1) * 8.2) * 0.42 : 0, x = 0.05 * Math.sin(t * 1.1) - 0.6 * up, y = a + no + 0.1 * Math.sin(t * 0.6);
    p.set(at[0] + Math.sin(a) * 4.3, 10.4, at[2] + Math.cos(a) * 4.3); q.set(Math.cos(y / 2) * Math.sin(x / 2), Math.sin(y / 2) * Math.cos(x / 2), -Math.sin(y / 2) * Math.sin(x / 2), Math.cos(y / 2) * Math.cos(x / 2));
  }, build: () => {
    k.box(3, 3, 3.2, { ...gloss(C.white, [0, -1.4, 0]), round: 1 }); k.add(H.flat(blot(0.95, 1.2)), gloss(C.ink, [0.72, 0.5, 1.62])); k.box(2.9, 1.7, 1.7, { ...gloss('#ffb3c0', [0, -1.7, 1.5]), round: 0.75 }); for (const s of [-1, 1]) { k.add(H.flat(oval(0.2, 0.28, 9)), paint('#a8465e', [s * 0.62, -0.72, 3.23])); k.add(H.leafShape(1.9, 1, 0.3), gloss(s > 0 ? C.ink : C.white, [s * 1.3, 0.7, 0.2], { rot: [0, s * 90, s * -14] })); }
    for (const s of [-1, 1]) { k.add(H.flat(oval(0.46, 0.56, 14)), paint('#ffffff', [s * 0.72, 0.52, 1.66])); k.add(H.flat(oval(0.2, 0.26, 10)), paint(C.ink, [s * 0.72 - s * 0.08, 0.4, 1.69])); k.add(H.flat([[-0.52, 0], [0.52, 0], [0.46, 0.42], [0, 0.62], [-0.46, 0.42]]), paint(s > 0 ? '#5b4868' : '#ded4cc', [s * 0.72, 0.6, 1.72], { rot: [0, 0, s * -6] })); }
    k.add(H.stroke([[-0.55, -1.36], [0, -1.24], [0.55, -1.36]], 0.15), paint('#a8465e', [0, 0, 3.24])); // the helmet, worn since the first attempt
    k.lathe([[1.8, 0], [1.82, 0.3], [1.62, 1.05], [1, 1.75], [0, 2]], gloss(C.rasp, [0, 1.15, -0.1], { sides: 16 })); k.torus(1.78, 0.17, gloss(C.cream, [0, 1.25, -0.1], { seg: 18, sides: 5 })); k.add(H.flat(grow(H.STAR, 0.7)), paint(C.sun, [0, 2.1, 1.62], { rot: [-24, 0, 0] })); for (const s of [-1, 1]) k.cone(0.34, 1.1, gloss(C.beech, [s * 1.35, 2.2, 0], { rot: [0, 0, -s * 34], sides: 7 }));
  } });
  // the score
  const bx = -27.4; k.group({ at: [bx, 0, 87.4], rot: 90 }, () => { k.deco(() => { k.box(11, 9.6, 0.6, { mat: 'slate', at: [0, 5.2, 0] }); for (const [w, h, x, y] of [[12, 0.8, 0, 4.8], [12, 0.8, 0, 14.6], [0.8, 10.4, -5.7, 4.8], [0.8, 10.4, 5.7, 4.8], [0.8, 5, -4.4, 0], [0.8, 5, 4.4, 0]]) k.box(w, h, 1, paint(C.timber, [x, y, 0], { id: 0.41 })); }); k.sign({ at: [0, 13, 0.4], size: [10.4, 2], text: 'OVER THE MOON', font: 'hand', fg: C.sun }); k.sign({ at: [-1.8, 9.9, 0.4], size: [6, 2.6], text: 'cow', font: 'hand', fg: C.chalk }); k.sign({ at: [-1.6, 6.9, 0.4], size: [6.6, 2.6], text: 'kitten', font: 'hand', fg: C.chalk }); k.sign({ at: [3.7, 9.9, 0.4], size: [2.4, 2.8], text: '1', font: 'hand', fg: C.chalk }); });
  k.mover('score', { solid: false, motion: (t, p, q, ctx) => { const u = since(t, ctx, 'moon', 13) - 0.05, r = Math.PI / 2 + Math.PI * ease(u / 0.32); p.set(bx + 0.75, 6.9, 83.7); q.set(0, Math.sin(r / 2), 0, Math.cos(r / 2)); }, build: () => { k.box(2.5, 2.8, 0.3, paint('#fff8e2', [0, -1.4, 0])); k.sign({ at: [0, 0, 0.2], size: [2.2, 2.5], text: '0', font: 'hand', fg: C.ink }); k.sign({ at: [0, 0, -0.2], rot: 180, size: [2.2, 2.5], text: '1', font: 'hand', fg: C.rasp }); } });
}

/** On top of the bookcase, where everything ends up. */
function shelfTop(k: TrackKit): void {
  const y = 34; k.group({ at: [0, y, 0] }, () => {
    const box = (x: number, w: number, h: number, d: number, rot: number, text: string): void => { H.cardboardBox(k, [x, 0, -4.4], { w, h, d, pose: 'closed', rot, solid: false }); for (const r of [0, 180]) k.group({ at: [x, 0, -4.4], rot: rot + r }, () => k.sign({ at: [0, h * 0.5, d / 2 + 0.1], size: [w * 0.86, h * 0.56], text, font: 'display', fg: '#6a3c28' })); };
    box(-48, 9.4, 5.6, 6, 6, 'SPARE TAILS'); k.deco(() => { for (const [x, c, s] of [[-45.4, C.orange, 1], [-49.6, '#6d6580', -1]] as const) for (let i = 0; i < 5; i++) k.add(H.bar([x + s * 0.3 * i, 4.6 - i * 2.1, -7.7 - Math.sin(i * 0.9) * 0.5], [x + s * 0.3 * (i + 1), 4.6 - (i + 1) * 2.1, -7.7 - Math.sin((i + 1) * 0.9) * 0.5], 0.6, 0.6, 8), gloss(i % 2 ? '#fff0d8' : c)); });
    box(-36.6, 7.4, 4.6, 5.6, -8, 'was FRAGILE'); H.bookStack(k, [-29, 0, -4.4], { scale: 1.3, seed: 11, solid: false }); N.cactus(k, [-29, 3.6, -4.4], { kind: 'barrel', scale: 0.4, solid: false });
    k.deco(() => { for (const [x, s, t] of [[14.6, 1, 0], [19.4, 1.5, -5], [23.6, 0.8, 0]]) k.group({ at: [x, 0, -4.6], scale: s, rot: [0, 180, t] }, () => { k.cyl(1.1, 0.8, paint(C.timber, undefined, { sides: 12 })); k.lathe([[0.7, 0.8], [0.3, 1.3], [0.26, 1.9], [1.1, 2.6], [1.45, 4], [1.3, 4], [0.9, 2.8], [0, 2.4]], H.metal(H.GOLD, undefined, { sides: 14 })); for (const q of [-1, 1]) k.add(H.pipe([[q * 1.35, 3.7, 0], [q * 2.2, 3.6, 0], [q * 2, 2.6, 0], [q * 1, 2.4, 0]], 0.14, { sides: 5, step: 0.5 }), H.metal(H.GOLD)); k.add(H.flat(grow(H.CATHEAD, 0.55)), paint(C.ink, [0, 3.2, 1.46], { rot: [-8, 0, 0] })); }); });
    box(74, 8, 5.4, 5.8, 4, 'NOT A CAT'); k.deco(() => { for (const s of [-1, 1]) k.cone(1, 1.7, gloss('#6d6580', [74 + s * 2, 5.2, -4.4], { sides: 4, rot: [0, 45, 0] })); k.add(H.pipe([[78, 1.2, -4], [80.6, 1.4, -4.4], [82.2, 3.4, -4.8], [81.2, 6, -4.6]], 0.5, { sides: 8 }), gloss('#6d6580')); });
    for (const [x, r, drop] of [[86.4, 180, 9], [-53, 180, 7], [46, 0, 6]]) H.plant(k, [x, 0, r ? -7 : -1.6], { kind: 'trailing', drop, rot: r, scale: 1.3, solid: false });
    k.spectator([57.8, 0, -7.2], 238, { pose: 'sit', coat: 2 });
  });
  k.prop('doomed', () => H.vase(k, [0, 0, 0], { flowers: 'none', form: 0, color: C.teal, scale: 1.7, solid: false }));
  k.mover('vase', { solid: false, motion: (t, p, q) => { const u = (t * 0.115) % 1, n = Math.floor(u * 7), s = Math.min(1, (u * 7 - n) * 5), out = u < 0.857 ? (n + s) / 6.5 : (1 - ease((u - 0.857) / 0.1)) * 0.92, tilt = out > 0.75 && u < 0.857 ? 0.13 * (out - 0.75) * 4 * (1 + 0.4 * Math.sin(t * 9)) : 0; p.set(54.6, y, -6.2 - out * 2.7); q.set(-Math.sin(tilt / 2), 0, 0, Math.cos(tilt / 2)); }, build: () => k.place('doomed', { at: [0, 0, 0], solid: false }) }); // pushed to the edge, one touch at a time; put back; pushed again
}

/** The ends of the bookcase: how tall a cat is, and a request. */
function shelfEnds(k: TrackKit): void {
  k.group({ at: [-56.55, 0.8, -4.5], rot: -90 }, () => {
    k.deco(() => { k.box(7.2, 31, 0.3, paint('#fff4d8')); k.box(7.8, 0.7, 0.7, paint(C.timber, [0, 31, 0])); for (let y = 1; y < 26; y++) k.box(y % 5 ? 0.45 : 0.9, 0.13, 0.05, paint(y % 5 ? '#8a7088' : C.rasp, [-3.5 + (y % 5 ? 0.225 : 0.45), y, 0.18]));
      const c = '#f39a4a', X = 2.1; k.add(H.flat([[X - 1, 0.8], [X + 1, 0.8], [X + 0.9, 20], [X - 0.9, 20]]), paint(c, [0, 0, 0.18])); for (const s of [-1, 1]) { k.add(H.flat(oval(0.62, 0.42, 10)), paint(C.cream, [X + s * 0.62, 0.9, 0.24])); k.add(H.stroke([[X + s * 0.7, 19], [X + s * 1.15, 21.6], [X + s * 0.95, 24.8]], 0.62), paint(c, [0, 0, 0.2])); k.add(H.flat(oval(0.48, 0.4, 10)), paint(C.cream, [X + s * 0.95, 25, 0.24])); } for (let i = 0; i < 9; i++) k.add(H.stroke([[X - 0.85, 3 + i * 1.8], [X, 2.7 + i * 1.8], [X + 0.85, 3 + i * 1.8]], 0.28), paint('#d9772f', [0, 0, 0.2]));
      k.add(H.flat(grow(H.CATHEAD, 1.35)), paint(c, [X, 21, 0.26], { id: 0.45 })); H.decals(k, H.face('shock', { whiskers: false }), [X, 20.8, 0.3], { scale: 1.2 }); });
    k.sign({ at: [0, 28.6, 0.25], size: [6.9, 3.6], text: 'HOW TALL\nIS A CAT?', font: 'display', fg: C.rasp }); for (const [y, t, w] of [[2.6, 'nap', 1.9], [5.8, 'sitting', 2.9], [10.4, 'hungry', 3.6], [16.6, 'at the vet', 3.6], [23.8, 'picked up', 3.6]] as const) k.sign({ at: [w / 2 - 2.65, y, 0.3], size: [w, 1.45], text: t, font: 'hand', fg: C.ink }); // the lowest two are short: the cat tree stands in front of the right half
  });
  k.group({ at: [92.9, 12, -4.2], rot: 90 }, () => { k.deco(() => k.box(8, 6.4, 0.3, H.metal(H.GOLD, [0, -3.2, 0]))); k.sign({ at: [0, 0, 0.25], size: [7.4, 5.8], text: 'SILENCE\n(or not,\nit is a sign)', font: 'serif', fg: '#4a2c20', bg: '#ffe7a8' }); });
}

/** High up: paper fish between the rafters, a mobile, somebody with eight legs, and whoever walks about on the roof. */
function rafters(k: TrackKit): void {
  const { z, low, ridge } = ROOM, roof = (q: number): number => low + ((z - Math.abs(q)) * (ridge - low)) / z, bright = [C.rasp, C.sun, C.teal, C.cream, C.orange, C.blue];
  for (const [a, b] of [[9, 43], [43, 77], [77, 111]]) S.bunting(k, [a, roof(-84) - 3.4, -84], [b, roof(-84) - 3.4, -84], { count: 8, colors: bright, kind: 'cats', scale: 0.9 });
  for (const [i, [a, b]] of [[111, 77], [77, 43], [43, 9], [9, -25], [-25, -59], [-59, -93]].entries()) S.bunting(k, [a, roof(82) - 3.6, 82], [b, roof(82) - 3.6, 82], { count: 8, colors: bright, kind: i % 2 ? 'flags' : 'fish', scale: 0.9 });
  S.bunting(k, [9, 68, -30], [43, 68, -30], { count: 9, colors: bright, kind: 'fish', scale: 1.4 }); S.bunting(k, [-25, 68, -30], [9, 68, -30], { count: 9, colors: bright, kind: 'cats', scale: 1.4 });
  // a mobile over the station
  k.deco(() => k.add(H.bar([112, 47, 33], [112, 68, 33], 0.08, 0.08, 4), paint(C.cream)));
  k.mover('mobile', { solid: false, motion: (t, p, q) => { const a = t * 0.35; p.set(112, 47, 33); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { for (const r of [0, 90]) k.group({ rot: r }, () => { k.add(H.bar([-9, 0, 0], [9, 0, 0], 0.22, 0.22, 6), gloss(C.timber)); for (const s of [-1, 1]) { const i = r / 90 + (s + 1), h = 4 + (i % 3) * 1.6; k.add(H.bar([s * 8.6, 0, 0], [s * 8.6, -h, 0], 0.05, 0.05, 3), paint(C.cream)); k.group({ at: [s * 8.6, -h - 2.4, 0], rot: s * 40 }, () => { if (i === 0) k.extrude(grow(H.FISH, 2), 0.7, gloss(C.orange)); else if (i === 1) k.extrude(grow(H.STAR, 2.4), 0.7, gloss(C.sun)); else if (i === 2) k.extrude(grow(H.HEART, 2.2), 0.7, gloss(C.rasp)); else k.extrude(grow(H.CATHEAD, 2.1), 0.7, gloss(C.lilac)); }); } }); k.ball(0.8, gloss(C.rasp, [0, 0, 0], { seg: 9 })); } });
  // the spider has read the rules and is sorry
  const web: V3 = [-25, 0, -88]; k.deco(() => { const P = (i: number, r: number): V3 => [web[0] + 1.9, 29.4 - Math.cos((i / 6) * 1.5708) * r, web[2] - 5.4 + Math.sin((i / 6) * 1.5708) * r]; for (let i = 0; i <= 6; i++) k.add(H.bar(P(i, 0), P(i, 11), 0.05, 0.05, 3), paint(C.white)); for (const r of [3, 5, 7, 9, 10.6]) for (let i = 0; i < 6; i++) k.add(H.bar(P(i, r), P(i + 1, r), 0.045, 0.045, 3), paint(C.white)); });
  k.mover('spider', { solid: false, motion: (t, p, q) => { const a = 0.5 * Math.sin(t * 0.7), y = 17.5 + 2.6 * Math.sin(t * 0.5); p.set(web[0] + 2, y, -86.4); const r = -Math.PI / 2 + a; q.set(0, Math.sin(r / 2), 0, Math.cos(r / 2)); }, build: () => {
    k.add(H.bar([0, 1, 0], [0, 14, 0], 0.05, 0.05, 3), paint(C.white)); k.ball(1.25, gloss('#6d5a86', [0, 0, -0.5], { seg: 12 })); k.ball(0.85, gloss('#7d6a98', [0, -0.5, 0.9], { seg: 10 })); for (const s of [-1, 1]) { k.ball(0.27, paint('#ffffff', [s * 0.3, -0.3, 1.62], { seg: 7 })); k.ball(0.13, paint(C.ink, [s * 0.27, -0.32, 1.86], { seg: 6 })); for (let i = 0; i < 4; i++) { const z = 0.8 - i * 0.55; k.add(H.pipe([[s * 0.6, 0, z * 0.6], [s * 1.9, 1 - i * 0.1, z * 1.6], [s * 2.5, -0.9, z * 2]], 0.1, { sides: 5, step: 0.8 }), gloss('#5a4872')); k.ball(0.3, gloss(TOYS[i], [s * 2.5, -1, z * 2 + 0.1], { seg: 6, squash: 0.7 })); } }
    k.add(H.stroke([[-0.3, -0.85], [0, -1], [0.3, -0.85]], 0.1), paint(C.ink, [0, 0, 1.72])); k.sign({ at: [0, -2.7, 1.2], rot: [0, 0, 5], size: [3.6, 1.8], text: 'boo\n(sorry)', font: 'hand', fg: C.ink, bg: '#fff8e2', double: true }); } });
  // seen from below, through the wet glass
  const onGlass = (X: number, s: 1 | -1, u: number): { p: V3; rot: V3 } => onRoof(X, s, u, 1.55), shade = '#8d9ab6', dusk = (at?: V3): ReturnType<typeof paint> => ({ mat: 'frame', tint: shade, at, id: 0.44 });
  for (const [X, s, u, n] of [[122, -1, 52, 0], [131, -1, 53, 1], [-104, 1, 55, 2], [30, 1, 71, 3]] as const) { const g = onGlass(X, s, u); k.group({ at: g.p, rot: g.rot }, () => k.deco(() => k.group({ rot: n * 75 }, () => { k.cyl(1.5, 0.05, dusk([0, -0.1, 0])); k.cyl(0.75, 0.05, dusk([0, -0.1, 1.9])); k.box(1.6, 0.05, 2.2, dusk([0, -0.1, -2])); for (const q of [-1, 1]) for (const t of [-0.35, 0, 0.35]) k.box(0.14, 0.06, 0.9, { mat: 'frame', tint: '#c98a7a', at: [q * 0.6 + t, -0.16, 0.3], rot: t * 60 }); }))); }
  k.mover('roofcat', { solid: false, motion: (t, p, q) => { // walks up the window, sits for a while, comes back
    const T = (t * 0.045) % 1, w = T < 0.4 ? T / 0.4 : T < 0.5 ? 1 : T < 0.9 ? 1 - (T - 0.5) / 0.4 : 0, step = w > 0 && w < 1 ? Math.sin(t * 9) : 0, g = onGlass(-42 + 3 * Math.sin(w * 9) + 0.2 * step, 1, 45 + w * 34); p.set(...g.p);
    const X = (g.rot[0] * rad) / 2, sx = Math.sin(X), cx = Math.cos(X), e = Math.PI * ease((T - 0.44) / 0.05) * (1 - ease((T - 0.95) / 0.04)) + 0.07 * step, st = Math.sin(e / 2), ct = Math.cos(e / 2); q.set(sx * st, cx * ct, -sx * ct, -cx * st); // half a turn for this side of the roof, the slope, then a turn on the spot
  }, build: () => { k.cyl(2.3, 0.05, { ...dusk([0, -0.1, 0]), scale: [1, 1, 1.7], sides: 18 }); k.cyl(1.7, 0.05, dusk([0, -0.12, 4.6])); for (const s of [-1, 1]) { k.add(G.extrude([[-0.7, 0], [0.7, 0], [0, 1.5]], 0.05), { ...dusk([s * 1, -0.1, 5.7]), rot: [90, 0, 0] }); for (const zz of [-2.7, 2.6]) { k.cyl(0.95, 0.05, { ...dusk([s * 2.1, -0.14, zz]), sides: 12 }); k.cyl(0.42, 0.05, { mat: 'frame', tint: '#ffb9c4', at: [s * 2.1, -0.2, zz - 0.2], sides: 9 }); for (const x of [-0.45, 0, 0.45]) k.cyl(0.18, 0.05, { mat: 'frame', tint: '#ffb9c4', at: [s * 2.1 + x, -0.2, zz + 0.45 - Math.abs(x) * 0.3], sides: 7 }); } } k.add(H.pipe([[0, -0.1, -3.6], [1.2, -0.1, -5.6], [0.4, -0.1, -7.6], [1.6, -0.1, -9]], 0.42, { sides: 5 }), { mat: 'frame', tint: shade }); } });
}

/** Painted on the carpet: advice, and what became of it. */
function markings(k: TrackKit): void {
  const y = 0.15, onRoad = (at: [number, number], yaw: number, size: [number, number], o: { text?: string; icon?: 'arrowU'; fg?: Hex; font?: 'display' | 'hand' }): void => { k.sign({ at: [at[0], y, at[1]], rot: [-90, yaw, 0], size, fg: C.cream, font: 'display', ...o }); };
  onRoad([68, LANE1], -90, [12, 6.4], { text: 'SLOW' }); k.deco(() => k.add(H.flat([[-6.6, -2.1], [6.4, 1.1], [6.6, 2], [-6.4, -1.1]]), paint(C.rasp, [68, y + 0.04, LANE1], { rot: [-90, -90, 0], id: 0.34 }))); onRoad([75.2, LANE1 + 0.4], -90, [9, 3.8], { text: 'why?', fg: C.sun, font: 'hand' });
  onRoad([-60, 61], 90, [5.6, 5.6], { icon: 'arrowU' }); onRoad([-55.6, 61], 90, [6.4, 2.6], { text: 'OVER' }); onRoad([-61, 71.4], 118, [5.6, 5.6], { icon: 'arrowU', fg: C.sun }); onRoad([-55.6, 71], 90, [7, 2.6], { text: 'ROUND', fg: C.sun });
  // hopscotch on the way to lane 2. Number seven is a basket
  k.deco(() => { const z0 = -13, s = 2.9, cell = (x: number, i: number, c: Hex, up: number): void => { k.box(s, 0.02, s, paint('#4d67ae', [LINK + x, y - 0.045, z0 + i * s], { id: 0.33 })); for (const [w, d, a, b] of [[s, 0.24, 0, -s / 2], [s, 0.24, 0, s / 2], [0.24, s, -s / 2, 0], [0.24, s, s / 2, 0]]) k.box(w, 0.03, d, paint(c, [LINK + x + a, y - 0.03 + up, z0 + i * s + b], { id: 0.33 })); }; [[0], [-0.5, 0.5], [0], [-0.5, 0.5], [0], [-0.5, 0.5]].forEach((r, i) => r.forEach((x, j) => cell(x * s, i, [C.cream, C.sun, '#ffb9c4'][(i + j) % 3], ((i + j) % 3) * 0.015))); /* one chalk over the other where the squares touch */ });
  let n = 1; [[0], [-0.5, 0.5], [0], [-0.5, 0.5], [0], [-0.5, 0.5]].forEach((r, i) => [...r].reverse().forEach((x) => { onRoad([LINK + x * 2.9, -13 + i * 2.9], 180, [2.3, 2.3], { text: n === 7 ? 'nap' : String(n), font: 'hand' }); n++; }));
}

/** The only road users who wait at the zebra crossing are not cats. */
function crossing(k: TrackKit): void {
  const c: V3 = [-109.6, 0, 14.6], a = -157 * rad, out = (r: number, along: number): V3 => [c[0] + Math.sin(a) * r - Math.cos(a) * along, 0, c[2] + Math.cos(a) * r + Math.sin(a) * along], yaw = (a / rad) + 180; // `out` counts from the middle of the road, away from the centre of the bend
  N.rubberDuck(k, out(-4.6, 0), { scale: 0.5, rot: yaw, knock: true, seed: 0 }); for (let i = 0; i < 5; i++) N.rubberDuck(k, out(-1.4 + i * 2.1, ((i * 7) % 3) * 0.5 - 0.5), { scale: 0.27, rot: yaw + ((i * 40) % 30) - 15, knock: true, seed: i === 3 ? 2 : 0 });
  k.group({ at: out(11.4, 1.6), rot: 205 }, () => { k.spectator([0, 0, 0], 0, { pose: 'wave', coat: 5 }); k.deco(() => { k.cyl(0.16, 5, paint(C.white, [1.3, 0, 0], { sides: 7 })); k.cyl(1.7, 0.3, gloss(C.rasp, [1.3, 6.4, -0.15], { rot: [90, 0, 0], sides: 22 })); }); for (const r of [0, 180]) k.sign({ at: [1.3, 6.4, r ? -0.22 : 0.22], rot: r, size: [2.8, 1.5], text: 'STOP', font: 'display', fg: C.white }); });
  k.sign({ at: [out(11.6, -9)[0], 4.4, out(11.6, -9)[2]], rot: 345, size: [4.6, 3], text: 'ducks', font: 'hand', fg: C.ink, bg: C.sun, border: C.ink }); k.deco(() => k.cyl(0.18, 3.2, paint(C.timber, [out(11.6, -9)[0], 0, out(11.6, -9)[2]], { sides: 6 })));
  const car = (i: number, col: Hex): void => { k.knockKind(`toycar${i}`, { radius: 1.15, height: 1.7, sound: 'plastic', build: () => { k.box(1.7, 0.75, 3.1, { ...gloss(col, [0, 0.35, 0]), round: 0.25 }); k.box(1.45, 0.75, 1.5, { ...gloss(C.cream, [0, 1.05, -0.2]), round: 0.25 }); k.box(1.5, 0.3, 1.2, { ...gloss(col, [0, 1.6, -0.2]), round: 0.12 }); for (const s of [-1, 1]) { for (const z of [-0.95, 0.95]) k.cyl(0.42, 0.3, gloss(C.ink, [s * 0.75 + (s < 0 ? -0.15 : -0.15), 0.42, z], { rot: [0, 0, -90], sides: 10 })); k.cyl(0.2, 0.1, paint('#fff3b0', [s * 0.5, 0.75, 1.52], { rot: [90, 0, 0], sides: 8 })); } } }); };
  [C.rasp, C.blue, C.sun].forEach((col, i) => { car(i, col); const b = (-143 + i * 7.4) * rad, r = 29.4; k.knock(`toycar${i}`, [-96 + r * Math.sin(b), 0, 45 + r * Math.cos(b)], { rot: b / rad - 90, scale: 1.15 }); });
}

/** One eye, when somebody runs past; the other when they come back. Then he goes on sleeping. */
function eye(k: TrackKit): void {
  const yaw = -72 * rad; for (const s of [-1, 1]) k.mover(`eye${s}`, { solid: false, motion: (t, p, q, ctx) => { const a = since(t, ctx, 'lesson:drift', 3), b = since(t, ctx, 'lesson:done', 38), open = Math.max(s > 0 && a > 0 && a < 2.2 ? 1 : 0, b > 0.2 && b < 9 ? 1 : 0), d = open ? 0 : -1.4; p.set(148 + Math.sin(yaw) * d, 8.5 + 0.16 * Math.sin(t * 1.5), -78 + Math.cos(yaw) * d); q.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); }, build: () => k.group({ scale: 1.25 }, () => { k.add(H.flat(oval(0.5, 0.52, 16)), paint('#ffe45e', [s * 0.95, 3.12, 4.42])); k.add(H.flat(oval(0.13, 0.4, 10)), paint(C.ink, [s * 0.95, 3.1, 4.46])); k.add(H.stroke([[s * 0.4, 3.62], [s * 0.95, 3.74], [s * 1.5, 3.5]], 0.16), paint(C.ink, [0, 0, 4.47])); }) });
}

export function antics(k: TrackKit): void { cow(k); shelfTop(k); shelfEnds(k); rafters(k); markings(k); crossing(k); eye(k); }
