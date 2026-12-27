// PURRMAFROST: under the ice. The bones of something that never had to hurry, everything that fell into a crack in the last forty thousand years, and him.
import { Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { C, flat, lamp, shine } from './ice_look.ts';
import { crystals, kerb } from './ice_land.ts';
import * as P from './ice_plan.ts';
import { penguin } from './ice_penguins.ts';
import { FIRE } from './ice_sub.ts';
const { Y, Z, HIM, CHIMNEY } = P, UP = new Vector3(0, 1, 0), SPIN = new Vector3(0.5, 0.6, 0.62);

export function cave(k: TrackKit): void {
  k.road(P.GALLERY, { mat: 'path', thick: 0.6 }); for (const side of [-1, 1] as const) kerb(k, P.GALLERY.slice(4), { side, mat: 'drift', h: 0.42, w: 2.6, from: side < 0 ? 44 : 0, to: side < 0 ? 181 : 999 /* open in front of him and where his tunnel comes back: that is the way on the last lap */ }); k.road([...P.ESCAPE.map((q, i) => (i ? q : { ...q, p: [HIM.wall + 1.6, q.p[1], q.p[2]] as V3 })), { p: [-203, Y.cave + 1.92, 35.4], w: 7 }], { mat: 'path', thick: 0.6 });
  fish(k); museum(k); meowmoth(k); chimney(k); him(k); escape(k); light(k); { const p = P.sub(P.CHUTE.to - 0.4, P.CHUTE.side, 5.2); k.zone('cannon', p, [3, 5, 6], { path: FIRE, power: 1.9 }); }
}

// ----------------------------------------------------------------------------------------------------- the bones

/** The big fish: its back is a road, its ribs are a hall, its mouth is a gate. */
export function fish(k: TrackKit, back = false): void {
  if (!back) k.deco(() => k.cyl(7.6, 0.06, { mat: 'drift', tint: '#ffd9e6', at: [84, Y.cave, Z], sides: 40 })); if (!back) k.sign({ at: [84, Y.cave + 0.12, Z], rot: [-90, -90, 0], size: [10, 10], icon: 'paw', fg: C.rasp }); // land here
  const { tail, neck, jaw, rib } = P.FISH, y0 = Y.cave, top = (x: number): V3 => [x, P.spine(x), Z];
  k.road(Array.from({ length: 24 }, (_, i) => { const x = tail + ((jaw + 4 - tail) * i) / 23; return { p: top(x), w: x < neck ? 2.8 : 2.1 }; }), { mat: 'bone', thick: 1.1 });
  k.prop('vertebra', () => { k.cyl(2.2, 0.9, { mat: 'bone', at: [2.3, -2.6, 0], rot: [0, 0, 90], sides: 12, id: 0.5 }); k.cyl(1.5, 3.8, { mat: 'bone', at: [1.7, -2.6, 0], rot: [0, 0, 90], sides: 10, id: 0.5 }); for (const q of [-1, 1]) k.cone(0.7, 5.2, { mat: 'bone', at: [-0.4, -2.2, q * 1.4], rot: [q * 62, 0, 14], sides: 6, id: 0.5 }); });
  k.deco(() => {
    for (let x = tail - 3, i = 0; x > neck; x -= 5.4, i++) k.place('vertebra', { at: top(x), scale: 0.8 + 0.25 * Math.sin((i / 14) * Math.PI), solid: false });
    // the tail lies on its side: two fans of long thin bones
    for (const q of [-1, 1]) for (let i = 0; i < 7; i++) { const a = (18 + i * 11) * Math.PI / 180, l = 23 - Math.abs(i - 3) * 1.6; k.tube([[tail - 2, P.spine(tail) - 1.8, Z], [tail + Math.cos(a) * l * 0.6, P.spine(tail) - 1.6, Z + q * Math.sin(a) * l * 0.6], [tail + Math.cos(a) * l, P.spine(tail) - 5 - i * 0.5, Z + q * Math.sin(a) * l]], (u) => 0.75 - 0.5 * u, { mat: 'bone', sides: 6, step: 3, id: 0.5 }); }
  });
  for (let i = 0; i < 10; i++) { const x = 62 - i * 7, w = rib * (0.72 + 0.3 * Math.sin(((i + 1.5) / 11) * Math.PI)), y = P.spine(x) - 2.6; for (const q of [-1, 1]) if (!(i === 3 && q > 0)) k.tube([[x, y, Z + q * 1.2], [x - 1, y - 1.2, Z + q * w * 0.6], [x - 2.4, y - 6.6, Z + q * w], [x - 3.4, y0 + 5.5, Z + q * w * 0.98], [x - 4, y0 - 0.4, Z + q * w * 0.84]], (u) => 1.05 - 0.45 * u, { mat: 'bone', sides: 7, step: 2.4, id: 0.5 }); }
  skull(k, back);
  for (const x of [44, 14]) k.boostPad([x, P.spine(x) + 0.03, Z], back ? 90 : -90, { w: 3.4, l: 6 });
}

function skull(k: TrackKit, back: boolean): void {
  const { neck, jaw } = P.FISH, n = 8, at = (i: number): { x: number; w: number; y: number; h: number } => { const u = i / (n - 1), x = neck + 3 - u * (neck + 3 - jaw); return { x, w: 12.5 - 4.2 * u * u, y: P.spine(Math.min(x, neck)) - 0.5, h: 11.5 - 7.6 * u }; };
  const F2: G.Frame[] = []; const path = k.curve(Array.from({ length: n }, (_, i) => { const q = at(i); return { p: [q.x, q.y, Z] as V3, w: q.w }; }), { step: 2.4 }); F2.push(...path.frames);
  // a vault over the road, thick enough to have an inside; the frames lean with the brow, the walls hang straight down
  const row = (f: G.Frame, inn: number): [number, number][] => { const u = f.s / path.length, h = 11.5 - 7.6 * u, w = f.w - inn, t = inn * 0.7; return [[-w, -h], [-w * 0.99, -h * 0.45], [-w * 0.72, -1.4 - t], [-2.9, -0.2 - t], [2.9, -0.2 - t], [w * 0.72, -1.4 - t], [w * 0.99, -h * 0.45], [w, -h]]; };
  k.add(G.sweep(F2, (f) => row(f, 0), { smooth: true }), { mat: 'bone', id: 0.52 }); k.add(G.sweep(F2, (f) => row(f, 1.1).reverse(), { smooth: true }), { mat: 'bone', id: 0.52, tint: 0.82 }); k.add(G.sweep(F2, (f) => { const a = row(f, 0), b = row(f, 1.1); return [b[7], a[7]]; }), { mat: 'bone', id: 0.52 }); k.add(G.sweep(F2, (f) => { const a = row(f, 0), b = row(f, 1.1); return [a[0], b[0]]; }), { mat: 'bone', id: 0.52 });
  for (const e of [F2[0], F2[F2.length - 1]]) { const a = row(e, 0), b = row(e, 1.1), front = e !== F2[0], s = G.shape(), p = (q: [number, number]): V3 => [e.pos.x + e.right.x * q[0] + e.up.x * q[1], e.pos.y + e.right.y * q[0] + e.up.y * q[1], e.pos.z + e.right.z * q[0] + e.up.z * q[1]]; for (let i = 0; i < 7; i++) if (front) G.quad(s, p(b[i]), p(b[i + 1]), p(a[i + 1]), p(a[i])); else G.quad(s, p(a[i]), p(a[i + 1]), p(b[i + 1]), p(b[i])); k.add(s, { mat: 'bone', id: 0.52, tint: 0.9 }); }
  k.deco(() => {
    for (const q of [-1, 1]) {
      // the eye is a window now: somebody has moved in
      k.cyl(3.7, 0.7, { mat: 'bone', at: [neck - 6, -63.4, Z + q * 12.1], rot: [q * 82, 0, 0], sides: 22, id: 0.56 }); k.cyl(2.9, 1.2, { ...flat('#16264f', [neck - 6, -63.42, Z + q * 11.95], { rot: [q * 82, 0, 0] }), sides: 22 }); k.ball(1.15, lamp('#ffcf6a', [neck - 6.6, -63.2, Z + q * 13], { seg: 12, scale: [1, 1, 0.4] }));
      // teeth, upper and lower; the lower jaw has come apart and lies on both sides of the road
      for (let i = 0; i < 7; i++) { const u = 0.36 + i * 0.105, f = F2[Math.round(u * (F2.length - 1))], r = row(f, 0.55)[q > 0 ? 7 : 0]; k.cone(0.62, 2.3 + (i % 2) * 0.8, { mat: 'bone', at: [f.pos.x + f.up.x * r[1], f.pos.y + r[1] * f.up.y + 0.3, Z - q * f.right.z * 0 + (q > 0 ? -1 : 1) * Math.abs(r[0]) * Math.sign(f.right.z) * -1], rot: [180, 0, 0], sides: 7, id: 0.52 }); }
      const low: V3[] = [[neck + 2, Y.cave + 1.6, Z + q * 13.4], [-18, Y.cave + 0.7, Z + q * 11.4], [-31, Y.cave + 0.4, Z + q * 10.4], [-40, Y.cave + 0.2, Z + q * 11.6]]; k.tube(low, (u) => 1.7 - 0.6 * u, { mat: 'bone', sides: 8, step: 3, id: 0.53 }); for (let i = 0; i < 8; i++) { const u = i / 7; k.cone(0.6, 2.4 + (i % 2) * 0.6, { mat: 'bone', at: [-13 - u * 26, Y.cave + 1.6 - u * 0.7, Z + q * (12 - 1.4 * Math.sin(u * 2.6))], rot: [q * 8, 0, 6], sides: 7, id: 0.53 }); }
    }
    for (let i = 0; i < 5; i++) { const f = F2[F2.length - 1]; k.cone(0.6, 1.8 + (i % 2) * 0.5, { mat: 'bone', at: [f.pos.x - 0.1, f.pos.y - 1.3 - Math.abs(i - 2) * 0.35, Z + (i - 2) * 2.5], rot: [180, 0, 0], sides: 7, id: 0.52 }); }
    k.sign({ at: [neck - 0.4, -61.5, Z + 13.6], rot: 0, size: [6, 2.6], text: 'NO. 1, THE EYE', fg: C.ink, bg: C.cream, font: 'hand' });
  });
  const x = back ? -40 : 66.2, z = Z + (back ? 18.6 : 15.4); k.sign({ at: [x, Y.cave + 4.4, z], rot: back ? -76 : 80, size: [11, 5.6], text: 'FISH OF THE DAY\n(DAY 14,600,000)', fg: C.ink, bg: C.cream, border: C.red, font: 'hand' }); k.box(0.6, 5, 0.6, flat(C.stick, [x + (back ? 0.2 : -0.2), Y.cave - 1, z + 0.1]));
}

// ------------------------------------------------------------------------------------------------- frozen for later

/** A block of clear ice standing in the snow with something in it. `w`, `h`, `d` its size; what is inside is built round the middle of its floor and looks towards +z. */
export function block(k: TrackKit, at: V3, rot: number, [w, h, d]: V3, label: string, build: () => void): void {
  k.group({ at, rot }, () => {
    k.box(w, h, d, { mat: 'block', at: [0, 0, 0], id: 0.7 }); k.deco(() => {
      build(); const e = (a: V3, b: V3): void => { k.tube([a, b], 0.11, { ...flat('#eafcff'), sides: 5, straight: true, step: 99 }); }, x = w / 2, z = d / 2; for (const q of [-1, 1]) { e([-x, h, q * z], [x, h, q * z]); e([q * x, h, -z], [q * x, h, z]); for (const p of [-1, 1]) e([q * x, 0, p * z], [q * x, h, p * z]); }
      for (const [a, b, c] of [[-0.3, 0.5, 1.4], [0.14, 0.66, 2], [0.3, 0.3, 1.1]]) k.box(0.16, h * 0.2 * c, 0.03, { ...flat('#ffffff', [w * a, h * b, z + 0.02], { rot: [0, 0, -28] }) }); // where the light catches it
      for (let i = 0; i < 6; i++) { const a = i * 1.05; k.ball(1.1 + 0.3 * (i % 3), { mat: 'drift', at: [Math.sin(a) * x * 1.02, 0, Math.cos(a) * z * 1.02], scale: [1.3, 0.5, 1.3], seg: 9, id: 0.71 }); }
      if (label) k.sign({ at: [0, 1.1, z + 0.32], size: [Math.min(w * 0.94, 1.2 + label.split('\n').reduce((m, s) => Math.max(m, s.length), 0) * 0.42), label.includes('\n') ? 1.9 : 1.1], text: label, fg: C.ink, bg: C.cream, border: '#c9a45a' });
    });
  });
}

/** Whatever went down a crack, in the order one meets it. */
export function museum(k: TrackKit, back = false): void {
  const y = Y.cave - 0.2;
  block(k, [-90.5, y, 13], 96, [8.6, 8.4, 6], '1 BOOT, LEFT', () => { // the other one is under the pier in Fishbone Harbour
    k.extrude([[-2.6, 0], [3, 0], [3.2, 1.3], [1.9, 2.3], [0, 2.8], [-0.2, 6.6], [-2.8, 6.4]], 2.3, { ...shine('#a5543c', [0, 0.5, 0]) }); k.box(6.2, 0.5, 2.6, flat('#3a2430', [0.3, 0.2, 0])); for (let i = 0; i < 4; i++) k.box(0.3, 0.26, 2.4, flat('#ffd23f', [0.2 - i * 0.05, 2.9 + i * 0.8, 0], { rot: [0, 0, 20] })); k.torus(1.25, 0.3, { ...flat(C.cream, [-1.5, 6.9, 0]), seg: 14, sides: 5 });
  });
  block(k, back ? [-61, y, 3] : [-64.4, y, -6], -88, [6.2, 6.6, 5], 'SABRE-TOOTHED\nMOUSE', () => {
    k.ball(1.7, flat('#a9a2b8', [0, 1.7, -0.2], { scale: [1, 1.1, 1.05], seg: 14 })); k.ball(1.25, flat('#b9b2c8', [0, 3.6, 0.4], { seg: 14 })); for (const q of [-1, 1]) { k.ball(0.95, flat('#ffb0c0', [q * 1.25, 4.8, 0], { scale: [1, 1, 0.3], seg: 12 })); k.ball(0.42, shine(C.white, [q * 0.5, 3.95, 1.4], { seg: 10 })); k.ball(0.17, flat(C.ink, [q * 0.5, 3.95, 1.78], { seg: 7 })); k.cone(0.2, 1.5, { ...flat(C.white, [q * 0.32, 3.1, 1.45], { rot: [180, 0, 0] }), sides: 6 }); k.tube([[q * 1.3, 2.4, 0.5], [q * 2.1, 3.4, 0.9], [q * 1.9, 4.4, 1]], 0.2, { ...flat('#b9b2c8'), sides: 6 }); }
    k.ball(0.3, shine('#ff7f98', [0, 3.6, 1.65], { seg: 8 })); k.ball(0.36, flat(C.ink, [0, 2.9, 1.42], { scale: [0.8, 1.2, 0.5], seg: 8 })); k.tube([[0, 0.8, -1.6], [1.6, 0.4, -2], [2.3, 1.6, -1.4], [1.9, 2.8, -1.6]], 0.16, { ...flat('#ffb0c0'), sides: 5 });
  });
  block(k, [back ? -94.4 : -91, y + 0.4, -23], 84, [8.8, 7, 6], 'FIRST KNOWN BOX', () => {
    k.group({ at: [0, 0.4, 0] }, () => { for (const [x, z, rot] of [[-2.4, 0, 90], [2.4, 0, 90], [0, 1.9, 0], [0, -1.9, 0]]) k.box(rot ? 3.8 : 4.8, 2.6, 0.4, { mat: 'wafer', tint: '#b98a6a', at: [x, 0, z], rot }); for (const q of [-1, 1]) k.box(2.1, 0.3, 4, { mat: 'wafer', tint: '#b98a6a', at: [q * 3.3, 2.2, 0], rot: [0, 0, -q * 24] }); });
  });
  k.star('boxed', 'cave2', { at: [back ? -94.4 : -91, y + 1.2, -23], rot: 84, act: 'frozen', scale: 1.5, watch: false });
  block(k, [-121, y + 1.8, -35.6], 180, [9, 6.4, 5.4], 'DINNER. DO NOT TOUCH.\nBACK SOON.', () => {
    k.group({ at: [0, 1.9, 0], rot: [0, 0, 6] }, () => { k.ball(1.9, { ...shine('#5fb8c8', [-0.3, 1.2, 0]), scale: [1.55, 0.85, 0.5], seg: 16 }); k.extrude([[0, 0], [2, 1.7], [1.7, 0], [2, -1.7]], 0.5, { ...shine('#3f98b0', [2.3, 1.2, 0]) }); k.ball(0.4, shine(C.white, [-2.1, 1.6, 0.75], { seg: 9 })); k.ball(0.2, flat(C.ink, [-2.2, 1.6, 1.08], { seg: 7 })); }); k.lathe([[0, 0], [2.6, 0], [3.3, 0.9], [3, 0.9], [2.4, 0.3], [0, 0.3]], { ...flat('#a5714a', [0, 1.3, 0]), scale: [1, 1, 0.65], sides: 16 }); // his. He has been thinking about it ever since
  });
  block(k, [-146, y + 2, -60.4], 8, [7.4, 9, 6], 'NOBODY KNOWS', () => { k.ball(2.4, flat(C.white, [0, 2, 0], { seg: 16 })); k.ball(1.7, flat(C.white, [0, 4.9, 0], { seg: 14 })); k.ball(1.2, flat(C.white, [0, 7, 0], { seg: 14 })); k.cone(0.26, 1.7, { ...flat(C.mango, [0, 7, 1], { rot: [92, 0, 0] }), sides: 7 }); for (const q of [-1, 1]) { k.ball(0.17, flat(C.ink, [q * 0.42, 7.4, 1.08], { seg: 7 })); k.cone(0.45, 0.9, { ...flat(C.white, [q * 0.7, 7.9, 0]), sides: 6 }); k.tube([[q * 1.5, 5.4, 0], [q * 2.8, 6.4, 0.3]], 0.12, { ...flat('#6b4426'), sides: 5 }); } k.torus(1.2, 0.28, { ...flat(C.red, [0, 6.05, 0]), seg: 14, sides: 6 }); }); // a snowman, in a block of ice, down here
  if (!back) /* that is where the straw comes in */ block(k, [-183.6, y + 2, -16], 78, [7, 6.4, 5], 'TEN PAST NINE.\nALWAYS WAS.', () => { k.cyl(2.2, 1.2, { ...shine(C.red, [0, 3.2, -0.6], { rot: [90, 0, 0] }), sides: 22 }); k.cyl(1.9, 0.1, { ...flat(C.cream, [0, 3.2, 0.62], { rot: [90, 0, 0] }), sides: 22 }); k.box(0.2, 1.2, 0.1, flat(C.ink, [0.4, 3.1, 0.78], { rot: [0, 0, -52] })); k.box(0.16, 1.6, 0.1, flat(C.ink, [0.62, 3.2, 0.78], { rot: [0, 0, 118] })); for (const q of [-1, 1]) { k.ball(0.8, shine(C.brass, [q * 1.3, 5.3, 0], { scale: [1, 0.8, 1], seg: 12 })); k.cyl(0.2, 1, { ...shine(C.brass, [q * 1.2, 0.5, 0], { rot: [0, 0, q * 20] }), sides: 6 }); } });
}

/** The largest thing that ever fell in. Asleep on the first lap, awake on the second, and by the last one she has begun to hope. */
export function meowmoth(k: TrackKit): void {
  const at: V3 = [P.MOTH.x, Y.cave + 0.5, P.MOTH.z], turn = 8, fur = '#9a5a3c', dark = '#6e3b2c', eyes = [-1, 1].map((q): V3 => [q * 1.55, 11, 5.5]);
  block(k, at, turn, [20, 18, 16], '', () => {
    k.sign({ at: [0, 2.5, 8.4], size: [9, 2.9], text: 'WOOLLY MEOWMOTH\nDRY CLEAN ONLY', fg: C.ink, bg: C.cream, border: '#c9a45a' });
    const f = (r: number, p: V3, scale: V3 = [1, 1, 1], tint: Hex = fur): void => { k.ball(r, { ...flat(tint, p), scale, seg: 16, id: 0.45 }); };
    f(5.6, [0, 7.8, -2.4], [1.05, 1, 1.1]); f(3.6, [0, 12, -3.4]); f(3.7, [0, 10.4, 2.4], [1.08, 1, 0.95]); k.ball(2.7, flat(C.rasp, [0, 12.9, 1.7], { part: 0.5, squash: 1, seg: 18 })); k.torus(2.6, 0.5, { ...flat(C.cream, [0, 13, 1.7]), seg: 20, sides: 7 }); k.ball(0.95, flat(C.cream, [0, 16, 1.7], { seg: 10 })); // somebody knitted it for her
    for (const q of [-1, 1]) {
      for (const z of [-6, 1.2]) { k.cyl(1.9, 5, { ...flat(fur, [q * 3.1, 0.2, z]), r2: 1.7, sides: 12, id: 0.45 }); for (const t of [-0.9, 0, 0.9]) k.ball(0.62, flat('#ffd9c0', [q * 3.1 + t, 0.6, z + 1.7], { seg: 8 })); }
      k.cone(1.5, 3.2, { ...flat(fur, [q * 2.5, 12.7, 2.2], { rot: [0, 0, -q * 16] }), sides: 8, id: 0.45 }); k.cone(0.9, 2.1, { ...flat('#ffb0a8', [q * 2.45, 12.9, 2.9], { rot: [0, 0, -q * 16] }), sides: 8 }); // cat above
      k.tube([[q * 1.7, 8.6, 4.8], [q * 3.4, 5.4, 6.2], [q * 4, 3.4, 6.9], [q * 2.9, 2.2, 7.2]], (u) => 0.72 - 0.5 * u, { ...shine(C.bone), sides: 8, step: 1.2 }); // mammoth below
      for (let i = 0; i < 3; i++) k.tube([[q * 2, 9.2 - i * 0.4, 5.4], [q * 6.4, 10 - i * 1.3, 6]], 0.09, { ...flat(C.white), sides: 4 });
      { const [x, y, z] = eyes[q < 0 ? 0 : 1]; k.tube([[x - 0.95, y + 0.15, z + (q < 0 ? -0.3 : 0.12)], [x, y - 0.4, z + 0.15], [x + 0.95, y + 0.15, z + (q < 0 ? 0.12 : -0.3)]], 0.17, { ...flat(C.ink), sides: 6, step: 0.4 }); }
    }
    k.tube([[0, 9.4, 5.2], [0, 6.6, 6.6], [0.3, 3.8, 6.8], [1.2, 2.7, 6.9], [2, 3.5, 7]], (u) => 1.2 - 0.6 * u, { ...flat(fur), sides: 10, step: 1, id: 0.45 }); k.ball(0.6, flat('#ff8f9f', [0, 9.9, 6], { scale: [1.2, 0.8, 0.7], seg: 9 }));
    for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; k.cone(1.2, 4.6 + (i % 3) * 0.7, { ...flat(i % 2 ? dark : fur, [Math.sin(a) * 4.5, 7.6, -2.4 + Math.cos(a) * 4.8], { rot: [180, 0, 0] }), sides: 5, id: 0.46 }); } // she never cut it
  });
  // awake: open eyes over the closed ones, with a blink now and then
  const awake = new Vector3(...at); k.mover('meowmoth eyes', { solid: false, motion: (t, p, q, c) => { p.copy(awake); if (c.leaderLap < 2 || t % 3.7 < 0.17 || (t + 0.4) % 7.4 < 0.17) p.y = -400; q.setFromAxisAngle(UP, turn * Math.PI / 180); }, build: () => { for (const [i, e] of eyes.entries()) { k.ball(1.05, shine(C.white, e, { scale: [1, 1.15, 0.6], seg: 14 })); k.ball(0.5, flat(C.ink, [e[0] + (i ? -0.12 : 0.12), e[1] - 0.15, e[2] + 0.52], { scale: [1, 1.2, 0.5], seg: 9 })); k.ball(0.16, lamp(C.white, [e[0] + 0.2, e[1] + 0.25, e[2] + 0.75], { seg: 6 })); } } });
}

// ------------------------------------------------------------------------------------------------------------ him

type Ctx = Pick<MotionContext, 'finalT' | 'fired' | 'pace'>;
/** Seconds since he broke out, below 0 before that. Somebody has come down the submarine in the final lap: when that cat has run through the fish, or as soon as anybody is right in front of him. */
export const free = (t: number, c: Ctx): number => (c.finalT < 0 || (c.fired?.thaw === undefined && c.fired?.near === undefined) ? -1 : t - Math.min((c.fired?.thaw ?? 1e9) + 4.1 / (c.pace ?? 1), (c.fired?.near ?? 1e9) + 0.05));

/** Somebody large in a hurry, with a club: the hole he leaves. x to the left of whoever looks at it, on the floor. */
export const SHAPE: [number, number][] = [[-5.4, 0], [5.4, 0], [5.7, 3.4], [6.6, 5.4], [8.4, 6.2], [9, 8.6], [10.6, 12], [9.4, 13.4], [7.6, 13], [6.2, 9.4], [4.9, 8.2], [4.5, 9.6], [5.2, 13.8], [2.6, 11.9], [-2.6, 11.9], [-5.2, 13.8], [-4.6, 9.6], [-5, 7.6], [-7.4, 9.2], [-9, 8.2], [-7.4, 5.8], [-5.7, 3.8]];

function him(k: TrackKit): void {
  const w = HIM.wall, y = Y.cave; k.zone('trigger', [22, y + 8, Z], [148, 34, 60], { name: 'thaw' }); k.zone('trigger', [-52, y + 8, Z], [24, 30, 40], { name: 'near' });
  k.group({ at: [w, 0, Z], rot: 90 }, () => { k.extrude([[-17, y - 3], [17, y - 3], [17, y + 34], [-17, y + 34]], 3, { mat: 'iceWall', holes: [SHAPE.map(([a, b]): [number, number] => [a, y + b - 0.1])], id: 0.8 }); });
  k.mover('his plug', { motion: (t, p, q, c) => { p.set(w, y - 0.1 - (free(t, c) > 0.42 ? 300 : 0), Z); q.setFromAxisAngle(UP, Math.PI / 2); }, build: () => k.extrude(SHAPE, 2.7, { mat: 'iceWall', id: 0.8 }) });
  // laps one and two: a corner with nothing in it but him. The ice has cracked by the second
  const at: V3 = [HIM.x, y, HIM.z], size: V3 = [14.6, 14.2, 10.6]; k.mover('his block', { motion: (t, p, q, c) => { const u = free(t, c); p.set(at[0], u > 0.05 ? -400 : at[1], at[2]); q.setFromAxisAngle(UP, Math.PI / 2 + 0.12); if (u > -1 && u < 0.05) p.z += 0.12 * Math.sin(t * 60); }, build: () => { k.box(...size, { mat: 'block', id: 0.7 }); k.deco(() => { const e = (a: V3, b: V3): void => { k.tube([a, b], 0.13, { ...flat('#eafcff'), sides: 5, straight: true, step: 99 }); }, [X, H, D] = [size[0] / 2, size[1], size[2] / 2]; for (const q of [-1, 1]) { e([-X, H, q * D], [X, H, q * D]); e([q * X, H, -D], [q * X, H, D]); for (const p of [-1, 1]) e([q * X, 0, p * D], [q * X, H, p * D]); } for (const [a, b, c] of [[-0.36, 0.6, 1.6], [0.36, 0.34, 1.2]]) k.box(0.2, 1.8 * c, 0.03, flat('#ffffff', [size[0] * a, H * b, D + 0.02], { rot: [0, 0, -28] })); }); } });
  k.mover('cracks', { solid: false, motion: (t, p, q, c) => { p.set(at[0], c.leaderLap >= 2 && free(t, c) < 0.05 ? at[1] : -400, at[2]); q.setFromAxisAngle(UP, Math.PI / 2 + 0.12); }, build: () => k.group({ scale: 1.25 }, () => { const z = (size[2] / 2 + 0.06) / 1.25, j: V3 = [3.4, 7.8, z]; for (const l of [[j, [4, 9, z], [3.7, 10.2, z], [4.9, 11.3, z]], [j, [1, 8.6, z], [-0.4, 10.2, z], [-2.2, 11.3, z]], [j, [4.4, 5.6, z], [3.6, 3.4, z], [4.6, 0.1, z]], [j, [5, 7.2, z], [5.7, 6.2, z]], [[1, 8.6, z], [-2, 8, z], [-4, 9.2, z], [-5.7, 8.4, z]]] as V3[][]) k.tube(l, (u) => 0.1 - 0.06 * u, { ...lamp('#f4feff'), sides: 4, straight: true, step: 2 }); }) });
  k.sign({ at: [w + 1.8, y + 18.4, Z - 5], rot: [0, 90, 2], size: [13, 5.4], text: 'EARLY CAT\nPLEASE DO NOT WARM', fg: C.ink, bg: C.cream, border: C.red }); // over his head, so that nothing stands between him and the road
  // out through the wall, up the tunnel, and away: he has smelled ice cream
  const run = G.curve([{ p: at }, { p: [HIM.x + 4, y, HIM.z - 2.4] }, { p: [HIM.x - 1, y, Z + 0.4] }, { p: [w - 6, y, Z] }, ...P.ESCAPE.slice(2).map((q) => ({ p: [q.p[0], q.p[1], q.p[2] + 1] as V3 })), { p: [CHIMNEY.x + 4, CHIMNEY.y, CHIMNEY.z] }], { step: 0.5 }), L = run.length - 1, gone = L * 0.5 / 37;
  k.star('him', 'nyanderthal', { at: [at[0], y + 0.15, at[2]], rot: 100, scale: 4.7, lod: 0, act: (t, c) => (free(t, c) < 0 ? (c.leaderLap >= 2 && c.finalT < 0 ? 'groom' : 'frozen') : free(t, c) < 0.35 ? 'win' : 'run'), when: (t, c) => free(t, c) < gone, mood: 'happy',
    motion: (t, p, q, c) => { const u = free(t, c); if (u < 0) return; const s = Math.max(0, u - 0.2) * 37 / 0.5, i = Math.min(L - 1, Math.floor(s)), a = run[i], b = run[i + 1]; p.copy(a.pos).lerp(b.pos, Math.min(1, s - i)); p.y += u < 0.2 ? 0.5 + u * 5 : 0; q.setFromAxisAngle(UP, Math.atan2(a.tan.x, a.tan.z)); } });
  for (let i = 0; i < 9; i++) { const a = i * 0.72 + 0.3, v = 9 + (i % 3) * 5, r = 1 + (i % 4) * 0.45; k.mover(`shard${i}`, { solid: false, motion: (t, p, q, c) => { const u = free(t, c); if (u < 0.05 || u > 7) { p.set(0, -400, 0); return; } const s = Math.min(u, 1.1); p.set(at[0] + 3 + Math.cos(a) * v * s * 1.1, Math.max(y + 0.4, y + 4 + (12 + (i % 2) * 7) * s - 28 * s * s) - Math.max(0, u - 5.4) * 2, at[2] + Math.sin(a) * v * s); q.setFromAxisAngle(SPIN, s * (4 + i)); }, build: () => k.cyl(r, r * 1.6, { mat: 'iceWall', at: [0, -r * 0.8, 0], r2: r * 0.4, sides: 5, flat: true }) }); }
  // what he shook loose comes down on the outside of the bend, where the road used to be the only way
  k.mover('icicles', { motion: (t, p, q, c) => { const u = free(t, c); p.set(-88, Y.cave - 1 + (u < 0 ? 70 : 70 * Math.max(0, 1 - (u / 0.8) ** 2)), 25); q.identity(); }, build: () => { for (const [x, z, r, h] of [[-1, 5, 3, 17], [1.4, 0.4, 3.4, 22], [-0.6, -4.8, 2.8, 15], [3.4, -2.6, 1.8, 9], [3, 4, 2, 11]]) k.cyl(r, h, { mat: 'iceWall', at: [x, 0, z], r2: r * 0.42, sides: 6, flat: true }); } });
}

/** His way out. He has decorated it while he was at it. */
export function escape(k: TrackKit, back = false): void {
  const path = k.curve(P.ESCAPE.slice(1)), ochre = '#c8562a', dark = '#7a2f1c'; const paint = (s: number, side: number, up: number, draw: () => void): void => { const f = path.at(s), x = side * (f.w + 0.35); k.group({ at: [f.pos.x + f.right.x * x, f.pos.y + up, f.pos.z + f.right.z * x], rot: Math.atan2(-f.right.x * side, -f.right.z * side) * 180 / Math.PI }, () => k.deco(draw)); };
  const p = (o: [number, number][], at: V3 = [0, 0, 0], tint: Hex = ochre): void => { k.extrude(o, 0.12, flat(tint, at)); };
  const slab = (): void => { k.extrude([[-5.6, -2.4], [-4.8, 3.6], [-1, 4.6], [4.4, 4], [5.8, 0.6], [5, -2.6], [0, -3]], 0.5, { ...flat('#dfe9f2', [0, 0, -0.35]) }); }, cat = (x: number, y: number, s: number, tint: Hex = ochre): void => { p([[-1.4, 0], [-1.1, 0], [-0.9, 1], [0.7, 1], [0.9, 0], [1.2, 0], [1.2, 1.5], [1.9, 1.7], [1.9, 2.7], [1.65, 2.3], [1.35, 2.3], [1.1, 2.7], [1, 1.9], [-1, 1.8], [-1.9, 2.9], [-2, 2.6], [-1.4, 1.4]].map(([a, b]) => [a * s, b * s]), [x, y, 0], tint); }, cone = (x: number, y: number, s: number): void => { p([[-0.8, 0], [0.8, 0], [0, -2.2]].map(([a, b]) => [a * s, b * s]), [x, y, 0], dark); p([[-0.9, 0.1], [-0.8, 0.9], [0, 1.4], [0.8, 0.9], [0.9, 0.1]].map(([a, b]) => [a * s, b * s]), [x, y, 0.02]); };
  paint(16, -1, 4.3, () => { slab(); cat(-2, -0.8, 1); cat(1.8, -1.6, 0.8); p([[-0.6, 0], [0.6, 0.5], [1.2, 0], [0.6, -0.5]], [-3, 3, 0], dark); }); paint(30, 1, 4.3, () => { slab(); cat(-2.4, -1.2, 1.1); cone(2.2, 1, 1.3); }); paint(47, -1, 4.3, () => { slab(); for (let i = 0; i < 5; i++) cone(-3.6 + i * 1.8, i % 2 ? 1.6 : 0.4, 0.8); }); paint(62, 1, 4.3, () => { slab(); cone(0, 1.6, 2); }); paint(76, -1, 4.3, () => { slab(); p([[-3, 0.4], [1, 0.4], [1, 1.4], [3.2, 0], [1, -1.4], [1, -0.4], [-3, -0.4]].map(([a, b]) => [back ? -a : a, b]), [0, 0.4, 0]); });
  if (back) return;
  for (let s = 8; s < path.length - 6; s += 13) { const f = path.at(s); k.boostPad([f.pos.x, f.pos.y + 0.03, f.pos.z], Math.atan2(f.tan.x, f.tan.z) * 180 / Math.PI, { w: 4, l: 5, power: 0.6 }); if (s > 20) break; }
}

// ------------------------------------------------------------------------------------------------------- the way up

/** Up the chimney and over the stand onto the start straight. */
export const BLAST: V3[] = [[CHIMNEY.x, -40, CHIMNEY.z], [CHIMNEY.x, 6, CHIMNEY.z], [CHIMNEY.x + 2, 32, CHIMNEY.z + 0.5], [CHIMNEY.x + 13, 39, CHIMNEY.z + 1.5], [CHIMNEY.x + 27, 27, Z], [CHIMNEY.x + 38, 13, Z], [CHIMNEY.x + 46, 6, Z]];

/** It blows warm air every few thousand years, and whenever somebody stands on it. */
function chimney(k: TrackKit): void {
  const c = CHIMNEY; k.zone('cannon', [c.x - 1, c.y + 5, c.z], [21, 14, 28], { path: BLAST, power: 2.5 }); k.zone('trigger', [c.x + 12, c.y + 5, c.z - 4], [26, 14, 34], { name: 'sfx:geyser' });
  k.lathe([[c.r + 14, -36], [c.r + 9, -40], [c.r + 6, -46], [c.r + 1.4, -50.6], [c.r, -50], [c.r - 0.8, -30], [c.r + 0.6, -12], [c.r - 0.4, 2], [c.r + 1, 8.6]], { mat: 'chimney', at: [c.x, 0, c.z], sides: 28 }); k.cyl(c.r - 2.6, 0.3, { mat: 'vent', at: [c.x, c.y - 0.2, c.z], sides: 32 }); k.torus(c.r - 2.4, 0.9, { mat: 'drift', at: [c.x, c.y - 0.1, c.z], seg: 28, sides: 6, solid: false });
  k.deco(() => { for (let i = 0; i < 6; i++) k.torus(c.r - 0.7, 0.35, { ...lamp('#9ff4ff', [c.x, -46 + i * 9.4, c.z]), seg: 26, sides: 5 }); k.cyl(c.r - 3.4, 58, { mat: 'steam', at: [c.x, c.y + 0.4, c.z], r2: c.r - 1.4, sides: 22, open: true }); });
  // daylight at the end of it, seen from below only, and a shoal that was on its way up when the cold came
  { const s = G.shape(), r = c.r + 0.3, n = 30, y = 8.9; G.vert(s, c.x, y, c.z, 0, -1, 0, 0, 0); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; G.vert(s, c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r, 0, -1, 0, i, 1); } for (let i = 1; i <= n; i++) s.i.push(0, i, i + 1); k.add(s, { ...lamp('#cfeeff') }); }
  k.prop('shoal', () => { k.ball(1.3, { mat: 'sorbet', at: [0, 0, 0], scale: [0.62, 1.5, 0.4], seg: 12 }); k.extrude([[0, -1.4], [1.15, -3.1], [0, -2.6], [-1.15, -3.1]], 0.36, { mat: 'sorbet' }); k.ball(0.3, flat(C.white, [0.3, 0.9, 0.44], { scale: [1, 1, 0.5], seg: 7 })); k.ball(0.15, flat(C.ink, [0.3, 0.95, 0.6], { scale: [1, 1, 0.5], seg: 6 })); });
  for (let i = 0; i < 22; i++) { const a = i * 0.86, y = -46 + i * 2.3; k.place('shoal', { at: [c.x + Math.cos(a) * (c.r - 1.1), y, c.z + Math.sin(a) * (c.r - 1.1)], rot: [0, 270 - a * 180 / Math.PI, 14 * Math.sin(i * 2)], scale: 0.9 + 0.35 * Math.sin(i * 1.7), tint: [C.rasp, C.mango, C.lemon, C.mint][i % 4], solid: false }); }
  // the penguins know what a chimney and an umbrella are for
  k.mover('passenger', { solid: false, motion: (t, p, q) => { const u = ((t / 15) % 1 + 1) % 1, a = t * 0.5; p.set(c.x + Math.cos(a) * 6.4, c.y + 1 + u * 74, c.z + Math.sin(a) * 6.4); q.setFromAxisAngle(UP, -a); }, build: () => { penguin(k, { scarf: C.rasp }); k.cyl(0.09, 4.4, { ...flat(C.stick, [1.2, 1.6, 0.3]), sides: 5 }); k.cyl(2.3, 1.1, { mat: 'awning', at: [1.2, 5.3, 0.3], r2: 0.1, sides: 9, open: true, flat: true }); } });
  k.sign({ at: [c.x + 14.5, c.y + 6, c.z + 9.6], rot: 122, size: [8.6, 5], text: 'UP\nHOLD YOUR HAT', fg: C.white, bg: C.navy, border: C.ice }); k.box(0.6, 6, 0.6, flat(C.stick, [c.x + 13.4, c.y - 1, c.z + 13.6]));
}

/** One of the crew's, on a stick. */
export function lantern(k: TrackKit): void {
  k.prop('lantern', () => { k.cyl(0.2, 4.4, { ...flat('#6b4a34', [0, -0.6, 0]), sides: 6 }); k.box(1.7, 0.2, 0.2, flat('#6b4a34', [0.6, 3.6, 0])); k.cyl(0.42, 0.9, { mat: 'lamp', tint: '#ffd27a', at: [1.25, 2.4, 0], sides: 8 }); k.cyl(0.56, 0.24, { ...flat('#3a3f5a', [1.25, 3.3, 0]), r2: 0.2, sides: 8 }); k.cyl(0.52, 0.14, { ...flat('#3a3f5a', [1.25, 2.26, 0]), sides: 8 }); });
}

/** Day falls in through the thin places; along the road the crew has hung its lanterns. */
function light(k: TrackKit): void {
  k.deco(() => { for (const [x, z, w, l, a] of [[96, 52, 13, 62, 12], [52, 22, 16, 58, -10], [18, 56, 11, 60, 14], [-24, 26, 15, 56, -8], [-58, 44, 12, 52, 10], [-80, -20, 10, 34, 8], [-126, -52, 11, 34, -10], [-172, 0, 10, 34, 12]] as number[][]) k.group({ at: [x, Y.cave, z], rot: [0, 25, a] }, () => { for (const r of [0, 62, 118]) k.group({ rot: r }, () => k.quad([-w / 2, 0, 0], [w / 2, 0, 0], [w * 0.3, l, 0], [-w * 0.3, l, 0], { mat: 'shaft' })); }); });
  lantern(k);
  const path = k.curve(P.GALLERY); for (let s = 12, i = 0; s < path.length - 14; s += 23, i++) { const f = path.at(s), q = i % 2 ? 1 : -1, x = q * (f.w + 1.7), p: V3 = [f.pos.x + f.right.x * x, f.pos.y, f.pos.z + f.right.z * x]; if (f.pos.x < HIM.x + 60 && f.pos.x > HIM.x && f.pos.z > 24) continue; k.place('lantern', { at: p, rot: Math.atan2(f.right.x * -q, f.right.z * -q) * 180 / Math.PI - 90, scale: 1.25, solid: false }); if (i % 2 === 0) k.light([p[0], p[1] + 3.4, p[2]], '#ffc46a', { radius: 17, intensity: 1.2, flicker: 'candle' }); }
  k.light([HIM.x + 9, Y.cave + 9, HIM.z - 4], '#ffe0b0', { radius: 26, intensity: 2.1 }); k.light([P.MOTH.x + 1, Y.cave + 11, P.MOTH.z + 13], '#ffe0b0', { radius: 24, intensity: 1.6 }); k.light([CHIMNEY.x, CHIMNEY.y + 6, CHIMNEY.z], '#8ff2ff', { radius: 30, intensity: 1.8 }); crystals(k);
}
