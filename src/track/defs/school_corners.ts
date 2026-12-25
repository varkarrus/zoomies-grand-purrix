// KITTEN SCHOOL, part 13: the corners between the lanes. Painting, music, napping, a leak in the roof, and a box for whatever nobody misses.
import type { Hex, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, oval, paint, type P2 } from '../props/home.ts';
import { flatCat } from './school_walls.ts';
import { C, TOYS } from './school_look.ts';
import { onRoof } from './school_plan.ts';

const flatOn: V3 = [-90, 0, 0];
/** A splash of paint. */
const blob = (r: number, seed: number, n = 26): P2[] => Array.from({ length: n }, (_, i): P2 => { const a = (i / n) * Math.PI * 2, q = r * (0.78 + 0.16 * Math.sin(a * 3 + seed) + 0.13 * Math.sin(a * 5 + seed * 2.3) + 0.09 * Math.sin(a * 8 + seed * 5)); return [Math.cos(a) * q, Math.sin(a) * q]; });

function paintbrush(k: TrackKit, at: V3, h: number, c: Hex, dip: Hex, lean: V3): void {
  k.group({ at, rot: lean, scale: h / 14 }, () => { k.lathe([[0, 0], [0.24, 0.2], [0.42, 5], [0.5, 8.6]], gloss(c, undefined, { sides: 8 })); k.lathe([[0.55, 8.5], [0.62, 10.6]], H.metal(H.STEEL, undefined, { sides: 10 })); k.lathe([[0.62, 10.6], [0.95, 11.8], [0.72, 13.2], [0, 14.6]], paint(dip, undefined, { sides: 10 })); });
}
/** The painting corner, behind the second bend. */
function painting(k: TrackKit): void {
  k.deco(() => {
    for (const [x, z, r, w] of [[151, 74, 12, 13], [157, 63, -9, 11], [142, 84, 40, 12]]) k.box(w, 0.06, w * 0.72, { mat: 'page', at: [x, 0.02, z], rot: r, id: 0.3 });
    for (const [i, [x, z, r]] of ([[147, 78, 4.4], [156.4, 71, 3.4], [152, 66, 2.6], [159, 82, 3]] as V3[]).entries()) k.add(H.flat(blob(r, i * 1.7)), gloss([C.rasp, C.sun, C.blue, C.leaf][i], [x, 0.12, z], { rot: flatOn, id: 0.32 }));
    const tin = (x: number, z: number, s: number, c: Hex, rot: number): void => k.group({ at: [x, 0, z], rot, scale: s }, () => { const p: P2[] = [[0, 0], [3, 0], [3, 0.4], [2.9, 0.5], [2.9, 5.6], [3.1, 5.7], [3.1, 6.1]]; k.lathe([...p, [2.7, 6.1], [2.6, 5.2], [0, 5.2]], H.metal('#dfe6ee', undefined, { sides: 18 })); k.lathe([[2.93, 1.4], [2.93, 4.8]], paint(C.cream, undefined, { sides: 18 })); k.add(H.disc(2.66, 18), gloss(c, [0, 5.5, 0], { rot: flatOn })); k.add(H.runny([p, 18], 6.16, 5.5, [[-30, 16, 2.6], [14, 13, 1.4], [120, 18, 2], [200, 14, 1.2]], 0.06), gloss(c)); k.add(H.flat(blob(1.2, rot, 14)), gloss(c, [0, 3.1, 2.98])); });
    tin(149.4, 85, 1.05, C.rasp, 10); tin(156.6, 86.4, 1.15, C.sun, -20); tin(160, 78.6, 0.95, C.blue, -70); tin(153.6, 80, 0.85, C.leaf, 30); tin(153.4, 85.2, 0.8, C.lilac, 0);
    // brushes in a jam jar, big enough to climb
    k.group({ at: [159, 0, 69] }, () => { k.lathe([[0, 0], [2.8, 0], [3.1, 0.6], [3.1, 6.2], [2.6, 7], [2.7, 7.6]], { ...H.clear('#dff3ff'), sides: 16 }); k.lathe([[0, 0.3], [2.8, 0.3], [2.95, 0.8], [2.95, 3.6], [0, 3.6]], gloss('#9fb7d8', undefined, { sides: 16 })); for (const [x, z, h, c, d, l] of [[-0.8, 0.4, 17, C.rasp, C.sun, [8, 0, 11]], [0.9, 0.3, 15, C.teal, C.rasp, [10, 0, -13]], [0.2, -0.9, 19, C.sun, C.blue, [-9, 0, -4]], [-0.5, -0.8, 14, C.blue, C.leaf, [-14, 0, 9]]] as [number, number, number, Hex, Hex, V3][]) paintbrush(k, [x, 0.4, z], h, c, d, l); });
    // a tube somebody has sat on
    const tube = (at: V3, rot: number, c: Hex): void => k.group({ at, rot }, () => { k.add(H.warp(G.cyl(1.5, 7.4, { sides: 16 }), (x, y, z) => [x * (1 + y * 0.07), y, z * (1 - (y / 7.4) * 0.9)]), { ...paint('#e8edf4'), at: [0, 1.3, 1], rot: [-86, 0, 0] }); k.box(3.2, 0.12, 2.8, paint(c, [0, 1.75, -3], { rot: [6, 0, 0] })); k.cyl(0.9, 1.6, gloss(C.ink, [0, 1.35, 1], { rot: [90, 0, 0], sides: 10 })); }); tube([149, 0, 68.6], 160, C.blue); tube([144.4, 0, 88], 60, C.orange);
    // the masterpiece
    k.group({ at: [151.4, 0, 56], rot: 216 }, () => { for (const q of [-1, 1]) k.box(0.8, 20, 0.8, paint(C.timber, [q * 6, 0, -0.9], { rot: [-6, 0, q * 4] })); k.box(0.8, 18, 0.8, paint(C.timber, [0, 0, -7], { rot: [18, 0, 0] })); k.box(16, 0.8, 2, paint(C.timber, [0, 5, 0.6]));
      k.group({ at: [0, 5.8, 0], rot: [-6, 0, 0] }, () => { k.box(15.4, 12.4, 0.6, paint('#fffaf0')); k.add(H.flat([[-7.2, 0.6], [7.2, 0.6], [7.2, 4], [2, 4.8], [-7.2, 3.6]]), paint('#8fd3c4', [0, 0, 0.33])); k.add(H.flat(blob(3.3, 2.1)), paint('#ffd98a', [3.6, 8.8, 0.33])); flatCat(k, [-0.6, 1.6, 0.36], 2.15, '#b7a6d8', 'sleep', { tilt: 3 }); k.add(H.flat([[-2.6, 0], [0, -0.9], [2.6, 0], [0, 0.9]]), paint(C.ink, [-0.9, 10.2, 0.6])); for (const [i, [x, y, s]] of ([[2.6, 7.2, 0.8], [4, 8.8, 1.05], [5.6, 10.4, 1.3]] as V3[]).entries()) k.add(H.stroke([[-0.6, 0.6], [0.55, 0.62], [-0.5, -0.6], [0.65, -0.58]].map(([a, b]): P2 => [a * s, b * s]), 0.34), paint(C.ink, [x, y, 0.42 + i * 0.01])); });
    });
  });
  k.sign({ at: [150.4, 3.5, 54.6], rot: 216, size: [10, 1.8], text: '"Lesson 4". Not for sale', font: 'serif', fg: C.ink, bg: '#fff8e2' });
  H.floorLamp(k, [158.6, 0, 48], { scale: 1.5, color: C.rasp, light: false, solid: false }); k.light([157, 19, 48], '#ffcf90', { intensity: 2.4, radius: 48 }); k.spectator([153.6, 5.2, 80], -140, { pose: 'sit', coat: 5 }); k.spectator([146, 0, 71], 205, { pose: 'wave' });
  // yesterday's pictures, still wet
  const cord: V3[] = [[120, 25.4, 93], [130, 23.6, 92.4], [141, 23, 92.2], [152, 23.6, 92.4], [162, 25.4, 93]]; k.deco(() => {
    k.add(H.pipe(cord, 0.09, { sides: 4, step: 3 }), paint(C.cream));
    for (const [i, x] of [126, 134.4, 142.8, 151.2].entries()) k.group({ at: [x, 16.4, 92.1], rot: [0, 180, [3, -2, 2, -3][i]] }, () => {
      k.box(7, 6.8, 0.08, paint('#fffaf0')); for (const s of [-1, 1]) k.box(0.4, 1.1, 0.4, paint(C.beech, [s * 2.6, 6.2, 0.1]));
      if (i === 0) { k.add(H.flat(grow(H.FISH, 2.4, 2.2, 0, 3.4)), paint(C.orange, [0, 0, 0.1])); for (const s of [0, 1, 2]) k.add(H.flat(oval(0.3 + s * 0.08, 0.3 + s * 0.08, 8)), paint(C.sky, [2.6 - s * 0.2, 4.6 + s * 0.8, 0.12])); }
      if (i === 1) { k.add(H.flat([[-2.2, 0.8], [2.2, 0.8], [2.2, 3.4], [-2.2, 3.4]]), paint(C.rasp, [0, 0, 0.1])); k.add(H.flat([[-2.8, 3.4], [2.8, 3.4], [0, 5.8]]), paint(C.blue, [0, 0, 0.12])); k.add(H.flat(oval(0.7, 0.7, 10)), paint(C.sun, [2.6, 5.7, 0.1])); k.add(H.flat([[-0.5, 0.8], [0.5, 0.8], [0.5, 2.4], [-0.5, 2.4]]), paint(C.ink, [0, 0, 0.14])); }
      if (i === 2) for (const [x2, y2, c] of [[-1.6, 2, C.teal], [0.9, 3.4, C.rasp], [-0.8, 4.8, C.sun], [1.9, 1.5, C.lilac]] as const) { k.add(H.flat(oval(0.7, 0.55, 10)), paint(c, [x2, y2, 0.1])); for (const [a, b] of [[-0.7, 0.6], [-0.25, 1], [0.25, 1], [0.7, 0.6]]) k.add(H.flat(oval(0.22, 0.28, 7)), paint(c, [x2 + a, y2 + b, 0.1])); }
      if (i === 3) { flatCat(k, [-1, 0.7, 0.1], 1.05, C.orange, 'grin'); k.add(H.flat(oval(0.6, 0.45, 10)), paint('#b9b3cf', [2, 1.3, 0.1])); for (const s of [-1, 1]) k.add(H.flat(oval(0.3, 0.3, 8)), paint('#b9b3cf', [2 + s * 0.45, 1.75, 0.12])); }
    });
  });
}

/** Nap corner, for the advanced. Between lane 4 and the way to the cat tree. */
function naps(k: TrackKit): void {
  for (const [i, x] of [-75, -86.4, -97.8, -109.2, -120.6, -132].entries()) H.catBed(k, [x, 0, -16 + (i % 2) * 0.8], { scale: 1.25, cat: i !== 3, color: TOYS[(i * 2) % 7], pad: (['dots', 'plaid', 'knit', 'gingham', 'stripes', 'dots'] as const)[i], rot: 180 + ((i * 23) % 30) - 15, solid: false });
  k.sign({ at: [-109.2, 2.7, -15.4], rot: 176, size: [4.4, 1.6], text: 'zoomies', font: 'hand', fg: C.ink, bg: '#fff8e2', border: C.rasp }); // number four could not sleep
  k.deco(() => { for (const s of [-1, 1]) { k.box(0.9, 13, 0.9, paint(C.timber, [-104 + s * 13, 0, -11.9])); k.ball(0.8, H.metal(H.GOLD, [-104 + s * 13, 13.4, -11.9], { seg: 9 })); } k.add(H.pipe([[-117, 12.6, -11.9], [-104, 11.6, -11.9], [-91, 12.6, -11.9]], 0.12, { sides: 5, step: 2 }), paint(C.cream)); });
  for (const r of [0, 180]) k.sign({ at: [-104, 8.8, -11.9], rot: r, size: [19, 5.2], text: r ? 'NAP CLASS\nadvanced' : 'please run quietly', font: 'display', fg: C.cream, bg: C.teal, border: C.cream });
  // and between the beds and lane 3: what they were told to tidy up
  k.deco(() => {
    k.group({ at: [-131, 0, -4.6] }, () => { k.cyl(3.6, 0.7, paint(C.beech, undefined, { sides: 20 })); k.cyl(0.6, 9, paint(C.beech, [0, 0.7, 0], { sides: 10 })); [C.rasp, C.orange, C.sun, C.leaf, C.blue].forEach((c, i) => k.torus(2.3 - i * 0.32, 0.86 - i * 0.05, gloss(c, [i % 2 ? 0.15 : -0.1, 1.5 + i * 1.55, 0], { seg: 20, sides: 9 }))); k.ball(1.1, gloss(C.rasp, [0, 9.8, 0], { seg: 12 })); });
    // an abacus that has been counted on
    k.group({ at: [-97, 0, -4.4], rot: 4 }, () => { for (const s of [-1, 1]) { k.box(0.9, 11, 1.2, paint(C.timber, [s * 7, 0, 0])); k.box(1.2, 0.8, 4.6, paint(C.timber, [s * 7, 0, 0])); } for (const y of [0.9, 10.2]) k.box(14, 0.9, 1.2, paint(C.timber, [0, y, 0])); for (let r = 0; r < 4; r++) { const y = 2.9 + r * 2.1; k.add(H.bar([-7, y, 0], [7, y, 0], 0.13, 0.13, 5), H.metal(H.STEEL)); for (let i = 0; i < 7; i++) k.ball(0.88, gloss([C.rasp, C.sun, C.teal, C.blue][r], [-5.9 + i * 1.62 + (i >= [3, 5, 2, 4][r] ? 1.9 : 0), y, 0], { squash: 0.95, seg: 16, scale: [0.82, 1, 1] })); } });
    k.group({ at: [-82, 0, -4.8] }, () => { k.box(5.4, 5, 5.4, { ...gloss(C.blue), round: 0.3 }); k.box(5.8, 0.5, 5.8, { ...gloss(C.sun, [0, 4.7, 0]), round: 0.15 }); k.box(5.8, 0.4, 5.8, gloss(C.sun, [0, 7.6, -2.9], { rot: [-78, 0, 0] })); for (const r of [0, 90, 180, 270]) k.group({ rot: r }, () => k.add(H.flat(grow(H.STAR, 1.7, 1.7, 0, 2.5)), paint(C.sun, [0, 0, 2.74]))); });
  });
  k.mover('jack', { solid: false, motion: (t, p, q) => { const a = 0.24 * Math.sin(t * 1.9), b = 0.16 * Math.sin(t * 2.7 + 1); p.set(-82, 5.2 + 0.25 * Math.sin(t * 3.8), -4.8); q.set(Math.sin(b / 2), 0, Math.sin(a / 2), 1).normalize(); }, build: () => { for (let i = 0; i < 7; i++) k.torus(1.25, 0.17, H.metal(H.STEEL, [0, i * 0.62, 0], { rot: [i % 2 ? 9 : -9, 0, 0], seg: 14, sides: 5 })); k.ball(1.9, paint('#f39a4a', [0, 5.8, 0], { seg: 14 })); H.ears(k, [0, 6.9, 0], 1, 1.5, '#f39a4a'); H.decals(k, H.face('shock'), [0, 5.7, 0], { ball: [1.9, 1.9, 1.9], scale: 1.6 }); for (const s of [-1, 1]) k.cone(0.9, 1.2, gloss(s > 0 ? C.rasp : C.teal, [s * 1.2, 3.9, 0.6], { rot: [0, 0, s * 70], sides: 6 })); } });
  // a top that never falls over. Nobody knows why
  k.mover('top', { solid: false, motion: (t, p, q) => { const lean = 0.17 + 0.05 * Math.sin(t * 0.7), w = t * 1.6, s = t * 9; p.set(-114 + 2.4 * Math.sin(t * 0.43), 0.1, -4.8 + 1.2 * Math.sin(t * 0.61)); const ax = Math.sin(w) * Math.sin(lean / 2), az = Math.cos(w) * Math.sin(lean / 2), cw = Math.cos(lean / 2), cs = Math.cos(s / 2), ss = Math.sin(s / 2); q.set(ax * cs - az * ss, cw * ss, az * cs + ax * ss, cw * cs).normalize(); }, build: () => { k.lathe([[0, 0], [0.3, 0.5], [2.9, 3.1], [3.1, 3.8], [2.6, 4.4], [0.9, 5], [0.42, 5.3], [0.42, 7.6], [0, 7.8]], gloss(C.sun, undefined, { sides: 18 })); k.lathe([[2.2, 2.42], [3, 3.2]], gloss(C.rasp, [0, 0.02, 0], { sides: 18, scale: 1.02 })); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; k.ball(0.5, gloss(i % 2 ? C.teal : C.cream, [Math.cos(a) * 1.9, 4.6, Math.sin(a) * 1.9], { squash: 0.5, seg: 8 })); } } });
}

/** Music, between tent and cat tree. A wind-up mouse is practising. */
function music(k: TrackKit): void {
  const at: V3 = [-43.6, 0, 43.4], yaw = 8; k.group({ at, rot: yaw }, () => {
    k.deco(() => {
      const red = '#d9486e'; k.box(20, 5, 7.4, { ...gloss(red, [0, 3, 0]), round: 0.5 }); k.box(20, 9, 3.2, { ...gloss(red, [0, 7.4, -2.4]), round: 0.5 }); k.box(20.8, 0.8, 4, { ...gloss('#b23258', [0, 16, -2.4]), round: 0.3 }); for (const s of [-1, 1]) { k.box(1.6, 3, 1.6, gloss('#b23258', [s * 8.8, 0, 2.6])); k.box(1.6, 3.4, 3, gloss('#b23258', [s * 8.8, 0, -2])); k.box(1.1, 1.6, 3.6, { ...gloss('#b23258', [s * 9.4, 7.8, 1.8]), round: 0.2 }); }
      for (let i = 0; i < 15; i++) { k.box(1.08, 0.5, 3.1, paint(C.white, [-8.05 + i * 1.15, 7.9, 1.9], { id: 0.2 + (i % 2) * 0.1 })); k.add(H.disc(0.3, 8), paint(TOYS[i % 7], [-8.05 + i * 1.15, 8.42, 2.9], { rot: flatOn })); if (![2, 6, 9, 13].includes(i) && i < 14) k.box(0.62, 0.6, 1.8, gloss(C.ink, [-7.48 + i * 1.15, 8.3, 1.2])); }
      for (const s of [-1, 1]) k.add(H.flat(grow(H.CATHEAD, 1.5)), H.metal(H.GOLD, [s * 6.8, 12.6, -0.76])); k.box(9, 0.3, 1, gloss('#b23258', [0, 10, -0.2])); k.box(7.4, 5.2, 0.1, paint('#fffaf0', [0, 10.2, 0.26], { rot: [-10, 0, 0] })); k.cyl(2.2, 0.8, { ...H.cloth('dots', C.teal), at: [0, 4, 8.6], sides: 16 }); k.cyl(0.6, 4, gloss(C.sun, [0, 0, 8.6], { sides: 8 })); k.cyl(1.9, 0.5, gloss(C.sun, [0, 0, 8.6], { sides: 14 }));
      // the drum, taken
      k.group({ at: [16.6, 0, 1.6] }, () => { k.cyl(4.2, 5, gloss(C.blue, [0, 0.5, 0], { sides: 22 })); for (const y of [0.2, 5]) k.cyl(4.5, 0.8, gloss(C.sun, [0, y, 0], { sides: 22 })); k.cyl(4.1, 0.1, paint(C.cream, [0, 5.8, 0], { sides: 22 })); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, b = ((i + 0.5) / 12) * 6.2832; for (const c of [a, a + 6.2832 / 12]) k.add(H.bar([Math.sin(c) * 4.34, 5, Math.cos(c) * 4.34], [Math.sin(b) * 4.34, 1, Math.cos(b) * 4.34], 0.1, 0.1, 4), paint(C.cream)); } });
      k.group({ at: [-16, 0, 0.6] }, () => { k.extrude([[-2.6, 0], [2.6, 0], [1.2, 9], [-1.2, 9]], 3.6, gloss(C.timber)); k.extrude([[-1.9, 0.9], [1.9, 0.9], [1, 7.4], [-1, 7.4]], 0.2, paint(C.cream, [0, 0, 1.86])); k.box(5.8, 0.7, 4.4, gloss('#7d4629')); });
    });
    k.sign({ at: [0, 12.7, 0.01], rot: [-10, 0, 0], size: [6.6, 3.6], text: 'Paws, op. 3 a.m.\nfor four feet', font: 'serif', fg: C.ink }); k.spectator([16.6, 5.95, 1.6], 20, { pose: 'sleep', coat: 9 }); k.spectator([-3, 16.8, -2.4], 10, { pose: 'loaf', coat: 8 });
  });
  const r = (yaw * Math.PI) / 180;
  k.mover('pianist', { solid: false, motion: (t, p, q) => { const u = (t * 0.17) % 1, go = u < 0.5, x = -7.6 + 15.2 * (go ? u * 2 : 2 - u * 2), hop = Math.abs(Math.sin(t * 11)) * 0.35, yy = r + (go ? Math.PI / 2 : -Math.PI / 2); p.set(at[0] + Math.cos(r) * x + Math.sin(r) * 2.2, 8.45 + hop, at[2] - Math.sin(r) * x + Math.cos(r) * 2.2); q.set(0, Math.sin(yy / 2), 0, Math.cos(yy / 2)); }, build: () => H.toyMouse(k, [0, 0, 0], { scale: 1.25, color: '#cfc2d8', windup: true }) });
  k.mover('metronome', { solid: false, motion: (t, p, q) => { const a = 0.5 * Math.sin(t * 4.2); p.set(at[0] + Math.cos(r) * -16 + Math.sin(r) * 2.7, 1.4, at[2] + Math.sin(r) * 16 + Math.cos(r) * 2.7); const c = Math.cos(a / 2), s = Math.sin(a / 2), cy = Math.cos(r / 2), sy = Math.sin(r / 2); q.set(sy * s, sy * c, cy * s, cy * c); }, build: () => { k.box(0.24, 7.4, 0.16, H.metal(H.STEEL)); k.extrude(grow(H.FISH, 0.95), 0.4, { ...gloss(C.sun, [0, 5.2, 0]), rot: [0, 0, 90] }); } });
}

/** The roof leaks. There is a bucket, and there is somebody who finds this better than television. */
function leak(k: TrackKit): void {
  const x = 49, z = 44, top = 64, wet = onRoof(x, 1, 63.4, -0.12); H.bucket(k, [x, 0, z], { scale: 1.7, color: C.teal, fill: 'water', solid: false }); k.spectator([x - 4.4, 0, z + 1.6], 105, { pose: 'sit' }); k.spectator([x + 1, 0, z + 5], 190, { pose: 'loaf' });
  k.deco(() => { k.add(H.flat(blob(3.4, 1.2)), gloss('#8fc4e0', [x + 1.6, 0.1, z + 1], { rot: flatOn, id: 0.32 })); k.group({ at: wet.p, rot: wet.rot }, () => { k.add(H.flat(blob(4, 3.3)), paint('#a07a58', undefined, { rot: [90, 0, 0], id: 0.41 })); k.add(H.flat(blob(2.4, 1.1)), paint('#8a6448', [0, -0.05, 0], { rot: [90, 0, 0], id: 0.41 })); }); });
  for (const o of [0, 1, 2]) k.mover(`drip${o}`, { solid: false, motion: (t, p) => { const u = (t * 0.55 + o / 3) % 1, w = Math.max(0, (u - 0.28) / 0.72); p.set(x, u < 0.28 ? top - 1.2 - u * 1.4 : top - 1.6 - (top - 4.6) * w * w, z); }, build: () => k.lathe([[0, 0], [0.34, 0.22], [0.42, 0.55], [0.26, 1], [0, 1.7]], gloss('#bfe6fa', undefined, { sides: 8 })) });
  k.mover('ripple', { solid: false, motion: (t, p) => { const u = (((t * 0.55) % 1) * 3) % 1; p.set(x, 3.5 + (u < 0.2 ? 0.5 * Math.sin(u * 15.7) : 0), z); }, build: () => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; k.ball(0.17, gloss('#dff4ff', [Math.cos(a) * 0.9, 0.35 + (i % 2) * 0.3, Math.sin(a) * 0.9], { seg: 6 })); } } });
}

/** One sock, one trumpet, one human slipper. */
function lost(k: TrackKit): void {
  k.group({ at: [-139, 0, -3], rot: 62 }, () => { H.cardboardBox(k, [0, 0, 0], { w: 10, h: 6.4, d: 8, pose: 'open', solid: false }); k.deco(() => { k.add(H.pipe([[-3, 3, 1], [-3.2, 7, 1.2], [-4.4, 9, 1.6], [-6, 8, 2.4], [-6.2, 5.8, 3.6]], 1.05, { sides: 8, step: 0.8 }), H.cloth('stripes', C.rasp)); k.ball(2.2, gloss(C.sun, [1.6, 6.6, -0.8], { seg: 14 })); k.lathe([[0.3, 0], [0.34, 5], [0.7, 6.2], [2, 7.4]], H.metal(H.GOLD, [3.4, 4.4, 1.2], { rot: [14, 0, -24], sides: 14 })); }); k.sign({ at: [0, 3.2, 4.12], size: [8.6, 3.6], text: 'LOST PROPERTY\n(1 sock)', font: 'display', fg: '#6a3c28' }); });
  k.spectator([-133.4, 0, -1.4], 120, { pose: 'wave' });
}

export function corners(k: TrackKit): void { painting(k); naps(k); music(k); leak(k); lost(k); }
