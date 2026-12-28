// Where somebody is let out of a box (unboxing.ts): a stage the size of a tea table, built for the occasion out of what was lying about. Purple cloth, a sun of
// painted cardboard that turns on a motor, bunting, a lamp, and in the middle a box with a ribbon. Everything here is as large as it is for a cat. Whoever is allowed
// to come out (arrival.ts) gets the same box with something else written on it, and nobody stands by with a slipper.
import * as THREE from 'three';
import type { Hex, TrackData, V3 } from '../core/types.ts';
import { INFO } from '../track/infos.ts';
import { TrackKit, type Rot } from '../track/kit.ts';
import * as H from '../track/props/home.ts';

/** Something that can be somewhere else in the next moment. */
export interface Thing { p: THREE.Vector3; q: THREE.Quaternion }
export const AWAY = -400;
/** Outside measurements of the box, how thick its walls are, and the hole to carry it by: how high, how wide, how tall. */
export const BOX = { w: 1.46, h: 1.0, d: 1.16, t: 0.04, hole: 0.62, wide: 0.56, tall: 0.17 };
/** Where the sun hangs. */
export const HUB = new THREE.Vector3(0, 1.62, -1.5);

/** Front, back, left, right: how the wall is turned, how far out it stands, how long it is, and how deep the flap on it. */
export const SIDES = [
  { yaw: 0, out: BOX.d / 2, long: BOX.w, flap: BOX.d * 0.49 }, { yaw: Math.PI, out: BOX.d / 2, long: BOX.w, flap: BOX.d * 0.49 },
  { yaw: Math.PI / 2, out: BOX.w / 2, long: BOX.d, flap: BOX.w * 0.33 }, { yaw: -Math.PI / 2, out: BOX.w / 2, long: BOX.d, flap: BOX.w * 0.33 },
] as const;

export const PARTS = ['sun', 'wall0', 'wall1', 'wall2', 'wall3', 'flap0', 'flap1', 'flap2', 'flap3', 'floor', 'band0', 'band1', 'band2', 'band3', 'bow', 'dark0', 'dark1', 'arm0', 'arm1', 'leg', 'shoe', 'tag', 'paw', 'shine'] as const;
export type Part = (typeof PARTS)[number];
export interface BoxSet { data: TrackData; things: Record<Part, Thing> }

const RIBBON: Hex = '#ff4f94', GOLD: Hex = '#ffd23f', ROSE: Hex = '#ff7fbd', SLEEVE: Hex = '#58a89a', SHOE: Hex = '#f08fa8', TAU = Math.PI * 2;

/** What is different about a box that may be opened. */
export interface Parcel { /** What it says it contains. */ label: string; /** A paw that comes out at the top, in this colour. */ paw?: Hex; /** Something in there is shining. */ glow?: Hex }

export function boxSet(tag: string, parcel?: Parcel): BoxSet {
  const things = Object.fromEntries(PARTS.map((n) => [n, { p: new THREE.Vector3(0, AWAY, 0), q: new THREE.Quaternion() }])) as Record<Part, Thing>;
  const k = new TrackKit({ ...INFO.school, id: 'unboxing' }, {
    sky: { top: '#3a2670', mid: '#5a3a92', bottom: '#2c1c58' }, fog: { color: '#3d2a74', near: 12, far: 60, max: 0.5 },
    sun: { dir: [-0.42, 0.74, 0.62], color: '#ffe6b8', intensity: 0.98, shadow: '#4a2f80', shadowStrength: 0.62 }, ambient: { sky: '#e9dcff', ground: '#a06a9c', intensity: 0.5 },
    shade: { hatchStrength: 0.14, rim: 0.5, rimColor: '#ffe9c4' }, ink: { width: 1.9 }, grade: { vignette: 0.34, saturation: 1.1 },
  });
  H.ready(k);
  k.mat('velvet', { tex: 'fabric', color: '#7a48c4', color2: '#6a3bb0', scale: 1.5, double: true }); k.mat('drape', { tex: 'fabric', color: '#5b34a2', color2: '#4f2b90', scale: 1.5, double: true });
  k.mat('wall', { tex: 'wallpaper', color: '#3f7f8c', color2: '#4a8f9b', scale: 1.3 }); k.mat('boards', { tex: 'planks', color: '#9a6244', color2: '#744530', scale: 2.4 });
  k.mat('card', { tex: 'cardboard', color: '#dcaa70', color2: '#8a5433', scale: 1.1 }); k.mat('cardin', { tex: 'cardboard', color: '#b98a58', color2: '#7a4a2e', scale: 1.1 }); k.mat('edge', { color: '#b98551' });
  k.mat('sleeve', { tex: 'knit', color: SLEEVE, color2: '#4a958a', scale: 0.42 }); k.mat('pyjama', { tex: 'stripes', color: '#7fa6dc', color2: '#f4f1e6', scale: 0.34 }); k.mat('skin', { color: '#f0b592' }); k.mat('ribbon', { color: RIBBON, spec: 0.35, double: true });
  k.mat('dark', { color: parcel?.glow ?? '#1d1230', shade: 'unlit', ink: 0 });
  k.mat('beam', { color: '#fff0c4', shade: 'holo', alpha: 0.2, double: true, ink: 0, glsl: 'float d = clamp(uv.y, 0., 1.); alpha *= (1.-d)*(1.-d)*.62*smoothstep(0., .12, d + .02);' });

  // ---- the corner of the room, and the stage in it
  k.box(30, 0.2, 20, { mat: 'boards', at: [0, -1.95, 2] }); k.box(30, 12, 0.3, { mat: 'wall', at: [0, -1.75, -3.6] }); k.box(30, 0.36, 0.1, H.paint('#f3e6cc', [0, -1.75, -3.4]));
  k.box(5.0, 0.12, 2.5, { mat: 'velvet', at: [0, -0.12, -0.45] });
  k.add(H.sheet(90, 5, (u, v) => { const a = (u - 0.5) * 2, y = -0.02 - 1.4 * (1 - v), w = (1 - v) * 0.09, x = 2.52 * Math.sin((a * Math.PI) / 2) ** 1, z = 0.8 + 0.1 * (1 - v) + w * Math.sin(u * TAU * 17); return [x * (1 + 0.03 * (1 - v)), y, z]; }, 5, 1.4), { mat: 'velvet', id: 0.52 });
  for (const q of [-1, 1]) k.add(H.sheet(30, 4, (u, v) => { const y = -0.02 - 1.4 * (1 - v), w = (1 - v) * 0.08; const z = q > 0 ? 0.85 - 2.5 * u : -1.65 + 2.5 * u; return [q * (2.52 + 0.06 * (1 - v) + w * Math.sin(u * TAU * 8)), y, z]; }, 2.5, 1.4), { mat: 'velvet', id: 0.55 });
  for (let i = 0; i < 24; i++) { const x = -2.5 + (i + 0.5) * (5 / 24); k.add(H.flat([[-0.104, 0.05], [0.104, 0.05], [0.104, 0], [0.075, -0.075], [0, -0.105], [-0.075, -0.075], [-0.104, 0]]), H.sheer(GOLD, [x, -0.05, 0.9 + 0.012 * (i % 2)], { id: 0.6 + 0.01 * (i % 2) })); }

  // ---- the cloth behind: a sheet on a clothes line, really
  for (const q of [-1, 1]) { k.add(H.bar([q * 2.62, -1.75, -1.72], [q * 2.62, 3.66, -1.72], 0.055, 0.05, 9), H.paint(H.OAK)); k.ball(0.09, H.gloss(GOLD, [q * 2.62, 3.7, -1.72], { seg: 12 })); }
  const line = (x: number): number => 3.52 - 0.1 * (1 - (x / 2.62) ** 2); k.add(H.pipe(Array.from({ length: 13 }, (_, i): V3 => { const x = -2.62 + (5.24 * i) / 12; return [x, line(x), -1.72]; }), 0.016, { sides: 5, step: 0.2 }), H.paint('#fff0d8'));
  k.add(H.sheet(132, 10, (u, v) => { const x = (u - 0.5) * 5.0, h = 1 - v, top = line(x) - 0.02; return [x + 0.03 * Math.sin(u * 50) * h, top - (top + 0.05) * h, -1.78 + (0.045 + 0.05 * h) * Math.sin(u * TAU * 12 + 0.8 * Math.sin(u * 21)) - 0.02 * h]; }, 5, 3.6), { mat: 'drape', id: 0.35 });
  for (let i = 0; i < 9; i++) { const x = -2.3 + i * 0.575; k.box(0.045, 0.15, 0.05, H.paint(i % 2 ? '#f6d9a8' : '#eec48a', [x, line(x) - 0.09, -1.71], { rot: [0, 0, 4 * Math.sin(i * 7)] })); }

  // ---- the sun: fourteen rays, cut out in one evening, and a motor that came out of something else
  k.mover('sun', { solid: false, castShadow: true, motion: (_t, p, q) => { p.copy(things.sun.p); q.copy(things.sun.q); }, build: () => {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU + 0.03 * Math.sin(i * 5), r = 1.62 + 0.11 * Math.sin(i * 11), w = 0.104 + 0.01 * Math.sin(i * 3), c = Math.cos(a), s = Math.sin(a), P = (x: number, y: number): [number, number] => [x * c - y * s, x * s + y * c], cut: [number, number][] = [P(0.3, -0.06), P(r, -w * 1.62), P(r + 0.05, 0.02 * Math.sin(i * 2)), P(r, w * 1.62), P(0.3, 0.06)];
      k.extrude(cut, 0.022, { mat: 'edge', at: [0, 0, 0], id: 0.1 + 0.06 * (i % 5) }); k.add(H.flat(cut.map(([x, y]) => [x * 0.988, y * 0.988])), H.paint(i % 2 ? ROSE : GOLD, [0, 0, 0.0125], { id: 0.1 + 0.06 * (i % 5) }));
    }
    k.cyl(0.42, 0.03, { mat: 'edge', at: [0, 0, 0.012], rot: [90, 0, 0], sides: 40 }); k.add(H.flat(H.oval(0.405, 0.405, 40)), H.paint('#fff3da', [0, 0, 0.0445])); k.add(H.flat(H.oval(0.3, 0.3, 34)), H.paint(GOLD, [0, 0, 0.047])); k.ball(0.035, H.metal(H.STEEL, [0, 0, 0.05], { seg: 10 }));
    k.box(0.2, 0.07, 0.004, H.gloss('#f7ecc8', [0.27, 0.24, 0.05], { rot: [0, 0, 38], id: 0.9 })); // one of the rays has come off before
  } });
  k.add(H.bar([HUB.x, -0.05, HUB.z - 0.09], [HUB.x, HUB.y + 0.06, HUB.z - 0.09], 0.03, 0.03, 7), H.paint(H.OAK));
  k.group({ at: [1.72, 0, -1.02], rot: -14 }, () => { k.box(0.44, 0.06, 0.34, H.paint(H.WALNUT)); k.cyl(0.13, 0.3, H.metal('#c9d2e2', [0.16, 0.2, 0], { rot: [0, 0, 90], sides: 20 })); k.cyl(0.03, 0.12, H.metal(H.STEEL, [-0.13, 0.2, 0], { rot: [0, 0, 90], sides: 9 })); k.box(0.12, 0.05, 0.2, H.gloss(H.RED, [0.02, 0.32, 0])); k.add(H.pipe([[0.16, 0.1, -0.1], [0.34, 0.03, -0.2], [0.7, 0.02, -0.1], [1.1, 0.02, -0.3]], 0.014, { sides: 5, step: 0.1 }), H.paint(H.INK)); });

  // ---- bunting, slightly crooked, and a lamp that has been told where to look
  k.deco(() => { const L = (t: number): V3 => [-2.62 + 5.24 * t, 3.3 - 4 * 0.5 * t * (1 - t) - 0.1 * t, -1.32 + 0.2 * Math.sin(t * Math.PI)]; k.add(H.pipe(Array.from({ length: 15 }, (_, i) => L(i / 14)), 0.012, { sides: 5, step: 0.15 }), H.paint('#fff0d8')); for (let i = 0; i < 15; i++) { const a = L((i + 0.14) / 15), b = L((i + 0.86) / 15), m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.3 - 0.02 * Math.sin(i * 5), a[2] + 0.02]; k.add(H.join(tri(a, m, b)), H.sheer([GOLD, '#ff5fae', '#5fd0e8', '#a6e05a'][i % 4], undefined, { id: 0.2 + 0.05 * (i % 4) })); } });
  const lamp: V3 = [-2.25, 2.62, 0.55]; k.add(H.bar([-2.3, -1.75, 0.5], [-2.3, 2.6, 0.5], 0.035, 0.03, 8), H.metal(H.STEEL)); aim(k, lamp, [0, 0.75, 0], () => { k.cyl(0.15, 0.34, H.gloss('#3b3357', [0, 0, -0.17], { rot: [90, 0, 0], r2: 0.21, sides: 20, open: true })); k.add(H.flat(H.oval(0.185, 0.185, 20)), H.lamp('#fff3cf', [0, 0, 0.14])); for (const a of [0, 90, 180, 270]) k.group({ rot: [0, 0, a] }, () => k.box(0.22, 0.012, 0.2, H.sheer('#4a406c', [0, 0.2, 0.24], { rot: [-24, 0, 0] }))); });
  k.deco(() => aim(k, lamp, [0.05, 0.6, 0], () => k.add(H.sheet(28, 8, (u, v) => { const a = u * TAU, r = 0.19 + 0.86 * v; return [Math.cos(a) * r, Math.sin(a) * r, 0.2 + 2.7 * v]; }), { mat: 'beam', solid: false })));

  // ---- the box
  const mine = (n: Part, build: () => void): void => { k.mover(n, { solid: false, castShadow: true, motion: (_t, p, q) => { p.copy(things[n].p); q.copy(things[n].q); }, build }); }, { t: T, h, hole, wide, tall } = BOX;
  SIDES.forEach((s, i) => {
    const w = s.long / 2 - (i > 1 ? T : 0), slot = H.roundRect(wide, tall, tall * 0.49, 7).map(([x, y]): [number, number] => [x, y + hole]);
    // a wall turns about its lower edge, a flap about its fold; both lie in x and y and look at +z
    mine(`wall${i}` as Part, () => { k.extrude([[-w, 0], [w, 0], [w, h], [-w, h]], T, { mat: 'card', at: [0, 0, -T / 2], holes: i ? [] : [slot], uvAt: [i * 0.3, 0] });
      if (parcel) { if (!i) k.sign({ at: [-0.32, 0.852, 0.006], size: [0.7, 0.2], text: parcel.label, font: 'display', fg: '#8a4a2c', bg: '#fff3d6', rot: [0, 0, 1.6] }); return; } // paper: what is painted on a wall flakes by the place it is at, and this box goes places
      if (i === 0) { k.sign({ at: [-0.33, 0.855, 0.004], size: [0.62, 0.18], text: 'CONTENTS: 1 CAT', font: 'display', fg: '#8a4a2c' }); }
      else if (i === 1) return; else k.sign({ at: [0, 0.6, 0.004], size: [0.5, 0.3], text: 'CAT', font: 'display', fg: '#8a4a2c' }); });
    mine(`flap${i}` as Part, () => { const f = s.flap, c = 0.05; k.extrude([[-w + 0.01, 0], [w - 0.01, 0], [w - 0.01 - c, f], [-w + 0.01 + c, f]], T * 0.8, { mat: i > 1 ? 'cardin' : 'card', at: [0, 0, -T / 2], uvAt: [0.5, i * 0.4] }); });
    mine(`band${i}` as Part, () => { k.box(s.long + 0.02, 0.13, 0.012, { mat: 'ribbon', at: [0, 0.2, 0.008], id: 0.7 }); });
  });
  for (const n of ['dark0', 'dark1'] as const) mine(n, () => k.box(wide + 0.08, tall * 0.76 + 0.004, 0.004, { mat: 'dark', at: [0, 0, 0] })); // what one sees through the hole as long as there is nothing to be seen
  mine('floor', () => k.box(BOX.w - 0.03, 0.02, BOX.d - 0.03, { mat: 'cardin', at: [0, 0.002, 0] }));
  mine('bow', () => {
    for (const q of [-1, 1]) {
      k.add(H.sheet(22, 3, (u, v) => { const a = u * TAU, r = 0.5 - 0.5 * Math.cos(a); return [q * r * 0.34, 0.125 * Math.sin(a) * (1 - 0.3 * r) + 0.05 * r, (v - 0.5) * (0.1 + 0.1 * r) + 0.03]; }), { mat: 'ribbon', id: 0.72 });
      k.add(H.sheet(12, 2, (u, v) => { const x = q * (0.02 + 0.2 * u + 0.03 * Math.sin(u * 7)), y = -0.02 - 0.27 * u + (u > 0.95 ? 0.045 * Math.abs(v * 2 - 1) - 0.03 : 0); return [x + q * (v - 0.5) * 0.1, y + (v - 0.5) * 0.06, 0.035 + 0.02 * Math.sin(u * 9)]; }), { mat: 'ribbon', id: 0.74 });
    }
    k.ball(0.06, { mat: 'ribbon', at: [0, 0, 0.045], scale: [1, 1.05, 0.8], seg: 14, id: 0.76 });
  });

  if (parcel?.paw) mine('paw', () => { // the elbow at the origin; it beckons the way they do it where fortune comes from, palm to the front
    const C = parcel.paw!; k.group({ scale: 1.24 }, () => { k.add(H.pipe([[0, -0.3, 0], [0, 0, 0], [0, 0.26, 0.01], [0, 0.37, 0.035]], (t) => 0.1 - 0.012 * t, { sides: 16, step: 0.05 }), H.gloss(C, undefined, { id: 0.3 })); k.ball(0.118, H.gloss(C, [0, 0.42, 0.055], { scale: [1, 0.92, 1.06], seg: 18, id: 0.3 }));
    k.torus(0.1, 0.026, H.paint('#d62839', [0, 0.14, 0.002], { seg: 22, sides: 8 })); k.ball(0.042, H.gloss('#ffe066', [0, 0.135, 0.125], { seg: 12, id: 0.5 })); for (const x of [-0.052, 0, 0.052]) k.ball(0.021, H.paint('#ff9d8a', [x, 0.468 - 6 * x * x, 0.155 - 5 * x * x], { scale: [1, 1.15, 0.5], seg: 9 })); k.ball(0.036, H.paint('#ff9d8a', [0, 0.405, 0.172], { scale: [1.15, 0.8, 0.4], seg: 10 })); });
  });
  if (parcel?.glow) { // light with nowhere to go but up
    k.mat('shine', { color: '#efe6ff', shade: 'holo', alpha: 0.8, double: true, ink: 0, glsl: 'float d = clamp(uv.y, 0., 1.); alpha *= (1.-d)*(1.-d)*smoothstep(.05, .42, d)*1.7*smoothstep(.85, 1.1, wpos.y);' }); // it begins below the rim, so nobody sees it begin, and on its way up and down it does not shine through the cardboard
    mine('shine', () => k.add(H.sheet(30, 8, (u, v) => { const a = u * TAU, r = 0.42 + 0.62 * v; return [Math.cos(a) * r, 0.1 + 2.3 * v, Math.sin(a) * r * 0.8]; }), { mat: 'shine', solid: false }));
  }
  // ---- whoever lives here: two arms (the wrist at the origin, the arm goes off along -z), a leg and what is on it
  if (!parcel) for (const q of [1, -1]) mine(q > 0 ? 'arm0' : 'arm1', () => {
    k.add(H.pipe([[0, 0, -0.15], [0, 0.005, -0.6], [q * 0.03, 0.05, -1.4], [q * 0.12, 0.24, -2.6], [q * 0.3, 0.7, -5.2]], (t) => 0.142 + 0.16 * t ** 0.8, { sides: 22, step: 0.12 }), { mat: 'sleeve', id: 0.44 });
    for (let i = 0; i < 4; i++) k.torus(0.137 + 0.004 * i, 0.03, { mat: 'sleeve', at: [0, 0, -0.13 - i * 0.05], rot: [90, 0, 0], seg: 24, sides: 9, id: 0.46 });
  });
  if (!parcel) mine('leg', () => {
    k.add(H.warp(H.soft(0.23, 0.14, 0.5, 0.068, 3), (x, y, z) => [x * (0.9 + 0.2 * z), 0.03 + y, z + 0.1]), { mat: 'skin', id: 0.4 }); k.add(H.pipe([[0, 0.1, -0.1], [0, 0.26, -0.13], [0, 0.42, -0.15]], (t) => 0.098 - 0.016 * t, { sides: 14, step: 0.05 }), { mat: 'skin', id: 0.4 });
    k.add(H.pipe([[0, 0.33, -0.15], [0.01, 0.8, -0.24], [0.06, 1.7, -0.62], [0.2, 4.4, -2.0]], (t) => 0.185 + 0.13 * t, { sides: 20, step: 0.1 }), { mat: 'pyjama', id: 0.48 }); k.torus(0.182, 0.026, H.paint('#f4f1e6', [0, 0.34, -0.15], { seg: 22, sides: 8 }));
  });
  if (!parcel) mine('shoe', () => slipper(k));
  if (!parcel) mine('tag', () => { // it has been filled in by somebody who had been told what to write
    const W = 0.62, Hh = 0.42; k.add(H.join(H.warp(H.soft(W, Hh, 0.012, 0.005), (x, y, z) => [x, y - Hh / 2, z])), H.paint('#fffaf0', undefined, { id: 0.8 })); k.add(H.flat(H.roundRect(W, Hh, 0.05, 5)), H.paint('#e8443c', [0, 0, 0.0075], { id: 0.8 })); k.add(H.flat(H.roundRect(W - 0.04, 0.225, 0.02, 3)), H.paint('#fffaf0', [0, -0.075, 0.0088], { id: 0.8 }));
    k.sign({ at: [0, 0.135, 0.0105], size: [W * 0.86, 0.105], text: 'HELLO I AM', font: 'display', fg: '#fffaf0' }); k.sign({ at: [0.0, -0.072, 0.0105], size: [W * 0.8, 0.2], text: tag, font: 'hand', fg: '#2a2350', rot: [0, 0, 3] });
  });

  k.light([0, 3.2, 2.6], '#ffe7b5', { intensity: 1.15, radius: 8 }); k.light([-2.2, 1.4, 0.8], '#ff8fc8', { intensity: 0.5, radius: 5 }); k.light([2.4, 1.6, 0.6], '#8fc8ff', { intensity: 0.5, radius: 5 });
  // nobody races here, but a track needs a road
  return { data: k.start([0, -30, 30], 0).main([{ p: [0, -30, 30] }, { p: [10, -30, 34] }, { p: [0, -30, 38] }, { p: [-10, -30, 34] }]).finish(), things };
}

const tri = (a: V3, b: V3, c: V3): ReturnType<typeof H.flat> => { const s = H.flat([[0, 0], [1, 0], [0, 1]]); s.p = [...a, ...b, ...c]; s.n = [0, 0, 1, 0, 0, 1, 0, 0, 1]; s.i = [0, 1, 2]; return s; };
/** Builds something that looks along +z so that it looks from one point at another. */
function aim(k: TrackKit, from: V3, at: V3, fn: () => void): void { const d = [at[0] - from[0], at[1] - from[1], at[2] - from[2]], yaw = Math.atan2(d[0], d[2]), pitch = -Math.atan2(d[1], Math.hypot(d[0], d[2])), R = 180 / Math.PI, rot: Rot = [pitch * R, yaw * R, 0]; k.group({ at: from, rot }, fn); }

/** The Human's: a cat's head that has seen a lot of floor (H.slippers has the pair). Sole on y = 0, toe towards +z. */
function slipper(k: TrackKit): void {
  const S = 0.245, q1 = (z: number): number => Math.sqrt(Math.max(0, 1 - Math.max(0, (z - 0.5) / 1.27) ** 4)), high = (z: number): number => (1.25 - 0.13 * ((z + 0.25) / 2.02)) * q1(z);
  k.group({ scale: S, at: [0, 0, 0.03] }, () => {
    k.extrude(H.oval(0.82, 1.72, 30).map(([x, y]): H.P2 => [x * (1 + 0.12 * (y < 0 ? 1 : -0.4)), y]), 0.22, H.paint('#8a5a44', [0, 0.11, 0], { rot: [-90, 0, 0] }));
    k.add(H.sheet(30, 16, (u, v) => { const a = (u - 0.5) * Math.PI * 1.02, z = 1.77 - 2.02 * (1 - v) ** 1.7; return [Math.sin(a) * 0.98 * q1(z), 0.12 + Math.cos(a) * high(z), z]; }), H.cloth('fabric', SHOE, undefined, { id: 0.3 }));
    k.add(H.sheet(26, 2, (u, v) => { const a = (u - 0.5) * Math.PI * 1.02; return [Math.sin(a) * 1.04, 0.14 + Math.cos(a) * 1.32, -0.36 + v * 0.36]; }), H.sheer('#fffaf0'));
    H.ears(k, [0, 1.12, 0.42], 0.52, 0.66, SHOE, { id: 0.3, tilt: 14 });
    const onToe = (x: number, y: number, z: number): V3 => { let a = 0.4, b = 1.77; for (let i = 0; i < 18; i++) { const m = (a + b) / 2, s = x / (0.98 * q1(m) + 1e-6); if (Math.abs(s) < 1 && 0.12 + high(m) * Math.sqrt(1 - s * s) > y) a = m; else b = m; } return [x, y, a + z]; };
    H.decals(k, [[H.flat(H.oval(0.36, 0.23, 20).map(([x, y]): H.P2 => [x, y - 0.13])), H.CREAM, 0.5] as H.Decal, ...H.face('calm', { nose: H.INK, whiskers: true })].map(([a, b, d]): H.Decal => [H.warp(a, (x, y, z) => onToe(x * 0.98, 0.68 + y * 0.98, z)), b, d]), [0, 0, 0], { lift: 0.02 });
  });
}
