// TOMB OF BASTET: who else is out here. A caravan that has met a sleeping cat, the market behind the last bend, pennants, kites, the tail of the great sphinx, a mountain that is a cat as well.
import { Quaternion, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { CARN, CREAM, GOLD, INKY, LAPIS, TURQ, paint } from './tomb_look.ts';
import { far, landscape } from './tomb_outside.ts';
import * as P from './tomb_plan.ts';

const { DOOR } = P;

/** A camel with an opinion, looking along +z; 11 high. What it carries is put on by the caravan. */
function camelProp(k: TrackKit): void {
  const S = '#d79a58', D = '#b87a40'; k.prop('camel', () => {
    k.ball(1, { ...paint(S, [0, 6.4, -0.6]), scale: [1.7, 1.75, 3.1], seg: 14 }); k.ball(1, { ...paint(S, [0, 7.8, -0.9]), scale: [1.15, 1.7, 1.5], seg: 12 });
    k.tube([[0, 6.3, 1.9], [0, 5.9, 3.6], [0, 7.6, 4.7], [0, 9.9, 4.9]], (t) => 0.95 - t * 0.45, { ...paint(S, [0, 0, 0]), sides: 9 }); k.ball(1, { ...paint(S, [0, 10.4, 5.4]), scale: [0.62, 0.62, 1.15], seg: 10 }); k.ball(1, { ...paint(D, [0, 10.05, 6.3]), scale: [0.52, 0.42, 0.5], seg: 8 });
    for (const s of [-1, 1]) {
      k.ball(0.26, { ...paint('#fffaf0', [s * 0.5, 10.75, 5.6]), seg: 8 }); k.box(0.12, 0.2, 0.6, { ...paint(D, [s * 0.62, 10.76, 5.62]) }); k.ball(0.11, { ...paint(INKY, [s * 0.7, 10.66, 5.76]), seg: 5 }); k.cone(0.2, 0.55, { ...paint(D, [s * 0.45, 10.85, 4.8]), rot: [-20, 0, -s * 30], sides: 5 }); // half closed eyes
      for (const z of [1.6, -2.7]) { k.tube([[s * 0.95, 5.6, z], [s * 0.95, 3, z + 0.25], [s * 0.95, 0.3, z]], (t) => 0.52 - t * 0.24, { ...paint(S, [0, 0, 0]), sides: 7 }); k.ball(0.32, { ...paint(D, [s * 0.95, 3, z + 0.25]), seg: 7 }); k.cyl(0.52, 0.35, { ...paint(D, [s * 0.95, 0, z + 0.1]), sides: 8 }); }
      k.box(0.3, 2.6, 2.6, { ...paint(CARN, [s * 1.62, 5.6, -0.8]), rot: [0, 0, s * 8] }); k.box(0.34, 0.4, 2.6, { mat: 'gold', at: [s * 1.6, 5.4, -0.8], rot: [0, 0, s * 8] });
    }
    k.tube([[0, 7, -3.6], [0, 5.6, -4.1], [0, 4.4, -4]], 0.13, { ...paint(D, [0, 0, 0]), sides: 5 }); k.box(3.2, 0.4, 2.8, { ...paint(CARN, [0, 8.9, -0.9]), round: 0.15 }); k.torus(0.66, 0.1, { mat: 'gold', at: [0, 10.1, 5.9], rot: [80, 0, 0], seg: 10, sides: 4 });
  });
}

function signpost(k: TrackKit, at: V3, rot: number, w: number, h: number, text: string): void {
  k.group({ at, rot }, () => { k.deco(() => { for (const s of [-1, 1]) k.box(0.4, h + 3.4, 0.4, { mat: 'wood', at: [s * w * 0.4, 0, -0.3], rot: [0, 0, s * 2] }); k.box(w, h, 0.3, paint(CREAM, [0, 3, 0], { rot: [0, 0, -1.5] })); }); k.sign({ at: [0, 3 + h / 2, 0.2], rot: [0, 0, -1.5], size: [w - 0.6, h - 0.5], text, fg: '#7a2a1c', font: 'serif' }); });
}

/** The first camel has met a cat. It may take a while: one does not wake the cat. */
function caravan(k: TrackKit, h: (x: number, z: number) => number): void {
  camelProp(k); const way: [number, number][] = [[-46, -119], [-60.5, -120.5], [-75, -118.5], [-89.5, -116]], rope: V3[] = []; const y = (x: number, z: number): number => h(x, z) - 0.35;
  way.forEach(([x, z], i) => {
    k.place('camel', { at: [x, y(x, z), z], rot: 90 + (i - 1.5) * 3, solid: false, tint: [1, 0.92, 1.06, 0.97][i] }); rope.push([x + 5.6, y(x, z) + 9.6, z], [x - 3.6, y(x, z) + 7, z]);
    k.deco(() => k.group({ at: [x, y(x, z) + 9.2, z], rot: 90 + (i - 1.5) * 3 }, () => {
      if (i === 0) { k.box(3.4, 2.2, 3, { ...paint('#c9935a', [0, 0, -0.9]) }); k.box(3.5, 0.3, 1.1, paint(CREAM, [0, 1, -0.9])); } // a box. Somebody lives in it
      if (i === 1) { for (const [q, c] of [[-1.1, LAPIS], [0, CARN], [1.1, TURQ]] as const) { k.cyl(0.62, 6.4, { ...paint(c, [q, 0.55, -4.1]), rot: [90, 0, 0], sides: 10 }); k.cyl(0.3, 6.5, { ...paint(CREAM, [q, 0.55, -4.15]), rot: [90, 0, 0], sides: 8 }); } }
      if (i === 2) { k.ball(1, { ...paint(TURQ, [0, 1.7, -0.9]), scale: [1.1, 1.8, 4.2], seg: 14 }); k.extrude([[0, 0], [2, 2], [2, -2]], 0.4, { ...paint(LAPIS, [0, 1.7, -4.6]), rot: 90 }); for (const s of [-1, 1]) k.ball(0.34, { ...paint('#ffffff', [s * 0.9, 2.3, 1.7]), seg: 8 }); for (const z of [-2.2, 0.6]) k.torus(1.75, 0.13, { ...paint('#8a5a34', [0, 1.4, z]), rot: [90, 0, 0], seg: 14, sides: 4 }); } // a fish, for the journey
      if (i === 3) for (let q = 0; q < 4; q++) k.box(3.4 - q * 0.35, 0.95, 3 - q * 0.3, { ...paint([CARN, GOLD, LAPIS, CREAM][q], [q * 0.12, q * 0.92, -0.9]), round: 0.4, rot: q * 9 });
    }));
  });
  k.deco(() => { for (let i = 1; i < 7; i += 2) { const a = rope[i], b = rope[i + 1]; k.tube([a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 1.6, (a[2] + b[2]) / 2], b], 0.09, { ...paint('#8a5a34', [0, 0, 0]), sides: 4 }); } });
  k.spectator([-46.6, y(-46, -119) + 11.4, -119], 60, { pose: 'sit', coat: 7 }); k.spectator([-90, y(-89.5, -116) + 12.9, -116], 40, { pose: 'loaf', coat: 1 });
  const cat: V3 = [-35.4, y(-35.4, -117.5) + 0.3, -117.5]; k.deco(() => k.box(3.4, 0.5, 4.4, { ...paint(CARN, [cat[0], cat[1] - 0.2, cat[2]]), rot: 20, round: 0.2 })); k.spectator([cat[0], cat[1] + 0.3, cat[2]], 20, { pose: 'sleep', coat: 5 });
  signpost(k, [-41.5, y(-41.5, -109), -109], -24, 11, 4.4, 'CARAVAN DELAYED:\nCAT ON THE ROAD');
}

/** Striped roof, a counter, and somebody behind it who does not need the money. Local +z = the front. */
function stall(k: TrackKit, at: V3, rot: number, c: Hex, goods: 'fish' | 'sandals' | 'boxes', text: string): void {
  k.group({ at, rot, scale: 1.25 }, () => {
    k.deco(() => {
      for (const x of [-5.2, 5.2]) { k.cyl(0.28, 7.8, { mat: 'wood', at: [x, 0, 4], sides: 7 }); k.cyl(0.28, 9.4, { mat: 'wood', at: [x, 0, -3.4], sides: 7 }); }
      for (let i = 0; i < 8; i++) { const x = -5.6 + i * 1.6, t = i & 1 ? CREAM : c; k.box(1.6, 0.2, 9, { ...paint(t, [x, 8.7, 0.5]), rot: [11, 0, 0], id: i & 1 ? 0.3 : 0.6 }); k.extrude([[-0.8, 0], [0.8, 0], [0.8, -1], [0.4, -1.65], [0, -1.85], [-0.4, -1.65], [-0.8, -1]], 0.16, { ...paint(t, [x, 7.9, 4.95]), id: i & 1 ? 0.3 : 0.6 }); }
      k.box(11, 3, 2.6, { mat: 'wood', at: [0, 0, 2.4] }); k.box(11.6, 0.3, 3.2, paint(c, [0, 3, 2.4])); k.box(12, 2.8, 0.35, paint(CREAM, [0, 9.6, 3.4], { rot: [-6, 0, 0] })); k.box(11.6, 8, 0.2, paint(c, [0, 0.4, -3.6]));
      for (let i = 0; i < 5; i++) {
        const x = -4.2 + i * 1.7;
        if (goods === 'fish') { k.ball(1, { ...paint(i & 1 ? '#f0a35a' : TURQ, [x, 3.7, 2.6]), scale: [0.55, 0.36, 1.15], rot: 24, seg: 10 }); k.cone(0.5, 0.7, { ...paint(i & 1 ? '#f0a35a' : TURQ, [x + 0.35, 3.7, 3.5]), rot: [-90, 0, 24], sides: 4, scale: [1, 1, 0.4] }); }
        if (goods === 'sandals') { k.box(0.8, 0.22, 1.9, { ...paint('#a8683a', [x, 3.3, 2.5]), round: 0.1, rot: i * 23 }); k.torus(0.4, 0.1, { ...paint([CARN, LAPIS, GOLD][i % 3], [x, 3.55, 2.7]), rot: [90, i * 23, 0], seg: 10, sides: 4, arc: 360 }); }
        if (goods === 'boxes') { const s = 1.7 - i * 0.28; k.box(s, s, s, { ...paint('#c9935a', [x, 3.3, 2.4]), rot: i * 14 }); k.box(s * 1.02, 0.1, s * 0.3, { ...paint(CREAM, [x, 3.3 + s, 2.4]), rot: i * 14 }); }
      }
    });
    k.sign({ at: [0, 11, 3.6], rot: [-6, 0, 0], size: [11.4, 2.5], text, fg: '#7a2a1c', font: 'serif' }); k.spectator([4.2, 3.35, 2.4], -14, { pose: goods === 'boxes' ? 'loaf' : 'sit' });
  });
}

/** Behind the wall of the last bend: trade has gone on here since before there was money, or anything else cats need. */
function market(k: TrackKit, h: (x: number, z: number) => number): void {
  const at = (a: number, r: number): V3 => { const t = (a * Math.PI) / 180, x = -47.5 + Math.cos(t) * r, z = -34 + Math.sin(t) * r; return [x, h(x, z) - 0.5, z]; }, face = (a: number): number => -90 - a;
  stall(k, at(304, 82), face(304), CARN, 'fish', 'FRESH FISH\nSINCE 2560 BC'); stall(k, at(319.5, 81), face(319.5), LAPIS, 'sandals', 'SANDALS\nCHEWED IN BY EXPERTS'); stall(k, at(335, 80), face(335), TURQ, 'boxes', 'BOXES, ALL SIZES\nTOO SMALL');
  k.deco(() => { // a string of pennants from one roof to the next
    let i = 0; for (const [a, b] of [[287, 303], [303, 319], [319, 335], [335, 352]]) { const p = at(a, 77), q = at(b, 77), top = 13.6, m: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + top - 3, (p[2] + q[2]) / 2]; const pts: V3[] = [[p[0], p[1] + top, p[2]], m, [q[0], q[1] + top, q[2]]], F = k.curve(pts.map((e) => ({ p: e })), { step: 3 }).frames; k.tube(pts, 0.1, { ...paint(INKY, [0, 0, 0]), sides: 4, step: 3 }); for (const f of F.slice(1, -1)) k.extrude([[-0.95, 0], [0.95, 0], [0, -2.1]], 0.1, { ...paint([CARN, CREAM, LAPIS, GOLD, TURQ][i++ % 5], [f.pos.x, f.pos.y, f.pos.z]), rot: (Math.atan2(-f.tan.z, f.tan.x) * 180) / Math.PI }); }
    for (const a of [287, 352]) { const p = at(a, 77); k.cyl(0.4, 14, { mat: 'wood', at: p, sides: 7 }); }
  });
}

function scoop(k: TrackKit, at: V3): void {
  k.deco(() => k.group({ at, rot: [-13, 22, 7] }, () => {
    const slot = (x: number, y: number): [number, number][] => [[x - 0.62, y], [x + 0.62, y], [x + 0.62, y + 5.6], [x, y + 6.4], [x - 0.62, y + 5.6]];
    k.extrude([[-6.2, 0], [6.2, 0], [6.8, 11.5], [4.4, 14.4], [1.3, 15.6], [-1.3, 15.6], [-4.4, 14.4], [-6.8, 11.5]], 0.7, { mat: 'bronze', at: [0, 0, 0], holes: [-4.2, -1.4, 1.4, 4.2].map((x) => slot(x, 4.4)) });
    for (const s of [-1, 1]) k.extrude([[0, 0], [3.4, 0.6], [3.2, 9.6], [0, 11.8]], 0.7, { mat: 'bronze', at: [s * 6.5, 0, 0], rot: [0, -90, -s * 3] });
    k.box(9.6, 3, 0.7, { mat: 'bronze', at: [0, 12.2, 1.7], rot: [-90, 0, 0] }); k.tube([[0, 15, 0], [0, 19, 0.7], [0, 26.5, 1.2]], (t) => 1.05 + 0.35 * t, { ...paint(TURQ, [0, 0, 0]), sides: 10 }); k.torus(1.5, 0.42, { mat: 'gold', at: [0, 28.4, 1.3], rot: [90, 0, 0], seg: 18, sides: 7 }); for (const y of [16.2, 25.2]) k.torus(1.35, 0.32, { mat: 'gold', at: [0, y, 0.6 + y * 0.02], seg: 16, sides: 6 });
  }));
}

export function desertLife(k: TrackKit): void {
  const h = landscape(k); caravan(k, h); market(k, h);
  // tall masts with pennants, as in front of every temple
  k.mat('pennant', { color: '#ffffff', double: true, sway: 0.16, foot: 'cloth' });
  k.deco(() => { for (const s of [-1, 1]) for (const [z, y, c] of [[57, 30, CARN], [38, 26, LAPIS]] as const) { const x = s * 25.5; k.cyl(0.5, y, { mat: 'wood', at: [x, -1, z], r2: 0.3, sides: 8 }); k.cone(0.8, 2.4, { mat: 'gold', at: [x, y - 1, z], sides: 8 }); k.cloth([x, y - 2, z], [x - 9, y - 3.4, z - 2.7], [x - 9.6, y - 5, z - 2.9], [x, y - 6.4, z], { mat: 'pennant', tint: c, seg: 6, wave: 0.5, folds: 1.5 }); } });
  // the great sphinx sleeps. Her tail does not
  const tail: V3[] = [[0, -6, 0], [-2.4, 8, 0], [1.6, 18, -1], [4.4, 26, 0], [1.4, 33, 1], [-2.6, 36.5, 1]], z1 = new Vector3(0, 0, 1), q1 = new Quaternion(), y1 = new Vector3(0, 1, 0);
  k.mover('sphinxTail', { solid: false, motion: (t, p, q, c) => { const w = c.finalT < 0 ? 1 : 2.2, flick = Math.max(0, Math.sin(t * 0.7 * w)) ** 6; p.set(-34, 14, DOOR + 44); q.setFromAxisAngle(z1, 0.07 * Math.sin(t * 0.9 * w) + 0.16 * flick * Math.sin(t * 7)).multiply(q1.setFromAxisAngle(y1, 0.25 * Math.sin(t * 0.6))); }, build: () => { k.tube(tail, (t) => 3.2 - t * 0.9, { ...paint('#ffd896', [0, 0, 0]), sides: 12, step: 1.6 }); for (const [x, y, r] of [[2.4, 20.5, 2.86], [4.3, 26, 2.7]] as const) k.torus(r, 0.5, { mat: 'gold', at: [x, y, 0], rot: [0, 0, -14], seg: 18, sides: 6 }); k.ball(2.5, { ...paint(LAPIS, [-3, 37, 1]), seg: 12 }); } });
  // kites (the birds), going round above it all, as they have since the first fish was dropped here
  k.mover('kites', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(-46, 52 + 3 * Math.sin(t * 0.4), -4); q.setFromAxisAngle(y1, -t * 0.32); }, build: () => { for (const [a, r, y, s] of [[0, 34, 0, 1.3], [2.2, 27, 9, 1], [4.1, 40, 5, 1.1]] as const) k.group({ at: [Math.sin(a) * r, y, Math.cos(a) * r], rot: [0, (a * 180) / Math.PI - 90, -16], scale: s }, () => { k.ball(1, { ...paint('#6b4230', [0, 0, 0]), scale: [0.5, 0.42, 1.5], seg: 8 }); for (const e of [-1, 1]) k.extrude([[0, 0.7], [2.6, 1.5], [5.2, 0.5], [4.6, -0.3], [2.4, -0.5], [0, -0.8]], 0.14, { ...paint('#8a5a34', [0, 0.1, 0]), rot: [90, 0, 0], scale: [e, 1, 1] }); k.extrude([[-0.3, 0], [0.3, 0], [0.9, -1.6], [0, -1.2], [-0.9, -1.6]], 0.12, { ...paint('#8a5a34', [0, 0, -1.2]), rot: [-90, 180, 0] }); }); } });
  // on the horizon lies the Great Loaf. It has never been climbed, out of respect
  k.deco(() => k.group({ at: [-440, far(-440, -560) - 14, -560], rot: 24 }, () => { const S = '#dba866'; k.ball(1, { ...paint(S, [0, 18, 0]), scale: [128, 66, 74], seg: 30 }); k.ball(1, { ...paint(S, [104, 58, 14]), scale: [46, 42, 42], seg: 24 }); for (const s of [-1, 1]) k.cone(20, 38, { ...paint(S, [104 + s * 24, 84, 12]), sides: 4, rot: [0, 45, -s * 14] }); k.tube([[-110, 6, 30], [-60, 6, 78], [30, 5, 84], [70, 6, 74]], (t) => 17 - t * 5, { ...paint(S, [0, 0, 0]), sides: 10, step: 12 }); for (const s of [-1, 1]) k.tube([[104 + s * 26, 60, 50], [104 + s * 17, 55, 55], [104 + s * 8, 60, 55]], 1.6, { ...paint('#a5733c', [0, 0, 0]), sides: 5, step: 5 }); }));
  // the sign says one thing, the bronze scoop behind it another
  signpost(k, [-119, h(-119, 36) - 0.4, 36], 34, 12, 4.8, 'THIS IS NOT\nA LITTER BOX'); scoop(k, [-133, h(-133, 40) - 1.6, 40]);
}
