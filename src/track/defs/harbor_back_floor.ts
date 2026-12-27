// LOW TIDE, the harbour floor: somebody has pulled the plug. What was in the bath: wrecks, crabs, and shoes. Left ones only.
import { Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import { ease } from '../feats.ts';
import type { TrackKit } from '../kit.ts';
import * as N from '../props/nature.ts';
import * as S from '../props/street.ts';
import { puss } from './harbor_cast.ts';
import { CHAIN, FLOOR, LINE, SLIP, WIRE } from './harbor_back_plan.ts';
import { ground } from './harbor_back_road.ts';
import { C, flat, hoop, shiny, strip } from './harbor_paint.ts';
import { PIER } from './harbor_shore.ts';
import { crab } from './harbor_small.ts';

const LR = [-1, 1] as const, SIDE = new Vector3(1, 0, 0), RAD = Math.PI / 180;
/** Where the water went. */
const DRAIN: V3 = [14, -8.95, 118];
const on = (x: number, z: number, up = 0): V3 => [x, ground(x, z) + up, z];
/** A board on two legs, `at` its feet. */
export function board(k: TrackKit, at: V3, rot: number, text: string, size: [number, number], o: { fg?: Hex; bg?: Hex; up?: number; tilt?: number } = {}): void {
  const { fg = C.cream, bg = C.navy, up = 2.4, tilt = 0 } = o, [w, h] = size; k.group({ at, rot: [0, rot, tilt] }, () => { k.deco(() => { for (const q of LR) k.box(0.42, up + h, 0.42, flat(C.wood, [q * w * 0.36, -0.6, -0.3])); k.box(w + 0.6, h + 0.5, 0.3, flat(C.wood, [0, up - 0.25, 0])); }); k.sign({ at: [0, up + h / 2, 0.2], size: [w, h], text, fg, bg, border: fg }); });
}

export function harbourFloor(k: TrackKit): void { plug(k); shoes(k); wrecks(k); beach(k); gear(k); }

/** One plug hole, eight strides across, and the plug, on its chain, out of it. On the last lap somebody puts it back. */
function plug(k: TrackKit): void {
  const [x, y, z] = DRAIN, r = 8.4; k.cyl(r + 1.5, 1.3, { mat: 'body', at: [x, y - 0.5, z], sides: 36 }); hoop(k, 0, r, [x, y + 0.86, z], '#171330'); k.torus(r + 0.2, 0.55, shiny(C.steel, [x, y + 0.86, z], { seg: 40, sides: 8 }));
  k.deco(() => { for (const a of [0, 60, 120]) k.box(r * 2, 0.4, 0.8, shiny(C.steel, [x, y + 0.92, z], { rot: a })); k.cyl(1.7, 0.7, shiny(C.steel, [x, y + 0.92, z], { sides: 18 })); });
  const lie: V3 = [x - 11, y + 1.9, z + 16]; // leaning on nothing much
  k.mover('plug', { solid: false, motion: (t, p, q, c) => { const u = ease(1, 6, c.finalT), h = Math.sin(u * Math.PI) * 12; p.set(lie[0] + (x - lie[0]) * u, lie[1] + (y + 1 - lie[1]) * u + h, lie[2] + (z - lie[2]) * u); q.setFromAxisAngle(SIDE, (1 - u) * 0.34); }, build: () => {
    k.lathe([[0, -1.6], [r - 1.6, -1.6], [r - 0.4, 1], [r + 0.6, 1.1], [r + 0.6, 2.2], [r - 0.6, 2.6], [0, 2.8]], { ...flat('#3a3450', [0, 0, 0]), sides: 36 }); k.torus(1.6, 0.36, shiny(C.steel, [0, 4.1, 0], { rot: [90, 0, 0], seg: 18, sides: 7 })); k.sign({ at: [0, 2.86, 4.2], rot: [-90, 180, 0], size: [9, 2.6], text: 'SEA. DO NOT PULL', fg: C.cream });
  } });
  // the chain it hung on goes up to somebody who would like to say something
  const hold = on(-4, 150, 0); k.deco(() => { const c = k.curve(([[lie[0], lie[1] + 4.4, lie[2]], [lie[0] - 1, lie[1] + 1, lie[2] + 5], on(0, 142, 0.5), on(-3, 147, 0.4), [hold[0] + 0.6, hold[1] + 2.4, hold[2] - 1.4]] as V3[]).map((p) => ({ p })), { step: 1.1 }); c.frames.forEach((f, i) => k.torus(0.5, 0.15, { ...shiny(C.steel, [f.pos.x, f.pos.y, f.pos.z]), rot: [i & 1 ? 0 : 90, (Math.atan2(f.tan.x, f.tan.z) / RAD), 0], scale: [1, 1, 1.4], seg: 9, sides: 4 })); });
  k.group({ at: hold, rot: 90 }, () => puss(k, [0, 0, 0], { scale: 1.1, fur: '#f0994a', pale: '#ffe9cf', dark: '#b9622f', hat: 'wool', hatColor: C.teal, eyes: 'open', look: [0.4, 0.3] })); board(k, on(-9, 143), 72, 'IT WAS LIKE THIS\nWHEN I CAME', [10.4, 3.6], { fg: C.dark, bg: C.cream });
  k.zone('trigger', [20, 14, 100], [260, 70, 290], { name: 'sfx:gong', when: (_t, c) => c.finalT > 5.6 && c.finalT < 6.2 }); k.zone('trigger', [20, 14, 100], [260, 70, 290], { name: 'sfx:flood', when: (_t, c) => c.finalT > 6.6 && c.finalT < 7.4 });
}

/** A left shoe. There is no other kind down here. */
function shoes(k: TrackKit): void {
  const sole: [number, number][] = [[-0.5, -1.7], [0.42, -1.74], [0.62, -0.9], [0.42, 0], [0.86, 0.9], [0.66, 1.8], [0.02, 2.05], [-0.7, 1.7], [-0.86, 0.8], [-0.62, -0.4]];
  k.prop('left', () => { // sixty of them, and nobody misses their shadows
    k.extrude(sole, 0.4, flat('#fff1dc', [0, 0.2, 0], { rot: [90, 0, 0] })); k.ball(1, flat('#ffffff', [-0.04, 0.45, 1], { scale: [0.76, 0.72, 1.02], seg: 11 })); k.cyl(0.62, 1.5, flat('#ffffff', [0, 0.35, -1], { r2: 0.6, sides: 10, open: true, scale: [1, 1, 1.1] })); k.box(1.02, 0.95, 1.5, flat('#ffffff', [0, 0.35, -0.1], { rot: [16, 0, 0] })); k.cyl(0.52, 0.06, flat('#3a3050', [0, 1.72, -1], { sides: 10, scale: [1, 1, 1.1] }));
    for (const z of [0.1, 0.5]) k.box(0.9, 0.12, 0.14, flat('#fff1dc', [0, 1.28 - z * 0.26, z], { rot: [16, 0, 0] })); for (const q of LR) k.torus(0.26, 0.06, flat('#fff1dc', [q * 0.28, 1.4, -0.12], { rot: [30, 0, q * 30], seg: 8, sides: 4 }));
  }, { shadow: false });
  k.prop('boot', () => { k.extrude(sole, 0.5, flat('#3a3050', [0, 0.25, 0], { rot: [90, 0, 0] })); k.ball(1, shiny('#ffffff', [-0.04, 0.5, 0.95], { scale: [0.8, 0.85, 1.04], seg: 11 })); k.cyl(0.74, 3.6, shiny('#ffffff', [0, 0.4, -0.9], { r2: 0.86, sides: 12, open: true })); k.torus(0.86, 0.12, flat('#fff1dc', [0, 4, -0.9], { seg: 12, sides: 5 })); k.cyl(0.8, 0.06, flat('#3a3050', [0, 3.8, -0.9], { sides: 12 })); }, { shadow: false });
  const tints: Hex[] = [C.red, C.teal, C.rope, C.blue, C.coral, C.mint, '#8a5a9c', C.navy], r = k.rng; let n = 0;
  const lay = (x: number, z: number, s = r.range(0.9, 1.5)): void => { const kind = n % 5 === 3 ? 'boot' : 'left'; k.place(kind, { at: on(x, z, kind === 'boot' && n % 2 ? 0.8 : -0.12), rot: kind === 'boot' && n % 2 ? [90, r.range(0, 360), 0] : [r.range(-8, 8), r.range(0, 360), r.range(-14, 14)], scale: s, tint: tints[n++ % tints.length], solid: false }); };
  for (let i = 0; i < FLOOR.length - 1; i++) { const [a, b] = [FLOOR[i].p, FLOOR[i + 1].p]; for (const f of [0.15, 0.5, 0.85]) for (const q of LR) lay(a[0] + (b[0] - a[0]) * f + q * r.range(8.6, 13), a[2] + (b[2] - a[2]) * f + r.range(-2, 2)); }
  for (let i = 0; i < 22; i++) { const x = r.range(-14, 34), z = r.range(36, 190); if (Math.hypot(x - DRAIN[0], z - DRAIN[2]) > 13) lay(x, z); }
  // somebody has begun to sort them. It went quickly
  const [x, z] = [27, 88]; for (let i = 0; i < 15; i++) k.place('left', { at: on(x + (i % 5) * 2.4 - 4.8, z + Math.floor(i / 5) * 4.6 - 4, -0.05), rot: 90, scale: 1.1, tint: tints[(i * 3) % 8], solid: false }); board(k, on(x + 2, z - 10), 40, 'LEFT', [6, 3], { fg: C.cream, bg: C.red }); board(k, on(x - 8, z - 9), 52, 'RIGHT', [6, 3], { fg: C.cream, bg: C.teal });
  k.knockKind('shoe', { radius: 1, height: 1.7, sound: 'wood', build: () => { k.extrude(sole, 0.4, flat('#fff1dc', [0, 0.2, 0], { rot: [90, 0, 0] })); k.ball(1, flat(C.red, [-0.04, 0.45, 1], { scale: [0.76, 0.72, 1.02], seg: 9 })); k.cyl(0.62, 1.5, flat(C.red, [0, 0.35, -1], { sides: 9 })); } });
  for (const [i, q] of [[1, 3], [2, -3.4], [3, 2.6], [4, -2.8], [6, 3]] as const) k.knock('shoe', [FLOOR[i].p[0] + q, FLOOR[i].p[1] + 0.24, FLOOR[i].p[2] + 5], { scale: 1.2 });
}

/** Two ships that did not come in, or did not go out. */
function wrecks(k: TrackKit): void {
  k.group({ at: on(16, 164, -0.6), rot: [0, 62, 9] }, () => { // an old one: keel, ribs, and a captain's chair
    k.box(1.4, 1.6, 34, { mat: 'timber', at: [0, 0, 0], world: true }); k.deco(() => { for (let i = 0; i < 9; i++) { const z = -14 + i * 3.6, w = 7.4 * Math.sqrt(Math.max(0.12, 1 - ((z - 1) / 18) ** 2)), h = 8.4 - (i % 3 === 1 ? 3 : 0); for (const q of LR) if (!(i === 3 && q > 0)) k.tube([[0, 0.8, z], [q * w * 0.72, 1.5, z], [q * w, 4.6, z], [q * w * 0.92, h, z]], 0.46, flat('#6b4f5c', [0, 0, 0], { sides: 6 })); }
      for (const [y, a, b] of [[3.1, -12, 6], [4.7, -4, 13]] as const) k.box(0.4, 1.1, b - a, flat('#7d5c5f', [6.9, y, (a + b) / 2])); k.tube([[0, 1, 16], [0, 4.4, 20], [0, 10, 22]], 0.8, flat('#6b4f5c', [0, 0, 0], { sides: 7 })); });
    k.blocker(12, 7, 30, { at: [0, 0, 0] }); k.spectator([0, 1.6, -4], 90, { coat: 3, pose: 'sit' });
  });
  k.group({ at: on(4, 62, 0.2), rot: [0, 28, 0] }, () => { S.rowBoat(k, [0, 1.6, 0], { scale: 0.9, rot: [0, 0, 168], color: C.teal, text: 'SINKABLE', solid: false }); k.blocker(9, 5, 20, { at: [0, 0, 0] }); });
}

/** Everybody who lives here is very surprised, or on holiday. */
function beach(k: TrackKit): void {
  for (const [x, z, rot] of [[44, 178, 20], [36, 150, -60], [54, 132, 80], [52, 118, 200], [26, 98, 10], [60, 84, 140], [38, 66, -20], [44, 48, 60], [22, 40, 120]] as const) crab(k, on(x, z), { rot, scale: 0.55 }); crab(k, on(24, 142), { rot: 70, scale: 1.3 }); crab(k, on(-2, 88), { rot: 60, scale: 1.5 });
  for (const [x, z, h] of [[84, 186, 8], [40, 190, 6], [28, 146, 9], [8, 92, 7], [56, 134, 6], [54, 100, 7], [28, 60, 8], [46, 40, 5], [76, 58, 6], [-16, 108, 8]] as const) N.seaweed(k, on(x, z, -0.2), { h: h * 1.6, scale: 0.42, rot: x * 9, color: x % 3 ? '#4f7f5c' : '#7a7a4a', solid: false });
  for (const [x, z, kind, c] of [[60, 164, 'fan', C.coral], [38, 154, 'spiral', C.cream], [30, 114, 'clam', C.pink], [52, 108, 'fan', C.rope], [34, 76, 'spiral', C.coral], [62, 68, 'clam', C.cream], [20, 50, 'fan', C.pink]] as const) N.shell(k, on(x, z, 0.1), { scale: 0.5, rot: x * 7, kind, color: c, solid: false });
  for (const [x, z] of [[50, 164], [30, 138], [48, 96], [64, 74], [36, 52]] as const) N.starfish(k, on(x, z, 0.12), { scale: 0.4, rot: x * 11, solid: false });
  N.sandcastle(k, on(30, 74), { scale: 0.5, flag: C.red, solid: false }); S.anchor(k, on(82, 150, 0.4), { scale: 0.7, rot: [0, 30, -58], solid: false }); N.treasureChest(k, on(8, 78), { scale: 0.6, rot: 40, solid: false }); N.treasureChest(k, on(-10, 124), { scale: 0.5, rot: -30, open: true, solid: false });
  k.spectator(on(24, 74), 90, { coat: 5, pose: 'loaf' }); k.spectator(on(29, 104), 90, { coat: 8, pose: 'wave' }); k.spectator(on(76, 142), -90, { coat: 2, pose: 'sit' });
  // a towel was here first
  k.group({ at: on(30, 106, 0.1), rot: 30 }, () => { k.box(3.4, 0.12, 6, { mat: 'cloth', tint: C.coral, at: [0, 0, 0], solid: false }); k.group({ at: [-2.6, 0, -1], rot: [0, 0, 8] }, () => { k.cyl(0.16, 7, flat(C.white, [0, 0, 0], { sides: 6, solid: false })); k.cone(4, 1.9, flat(C.red, [0, 6, 0], { sides: 10, solid: false })); }); });
  board(k, on(47, 186), 34, 'BEACH\n(NEW)', [7, 4.4], { fg: C.dark, bg: C.rope, up: 3 }); board(k, on(38, 82), 34, 'HIGH TIDE:\nLATER', [7.4, 3.8], { fg: C.cream, bg: C.red }); board(k, on(57, 108), -16, 'NO SWIMMING.\nOBVIOUSLY', [9.4, 3.8]);
  for (const [x, z] of [[58, 196], [36, 172], [28, 122], [66, 82]] as const) { S.streetLamp(k, on(x, z, -0.2), { scale: 0.36, solid: false, light: false }); k.light(on(x, z, 9), '#ffb866', { radius: 22, intensity: 1.1 }); }
  strip(k, FLOOR.slice(1).map(({ p }) => ({ p: [p[0], p[1] + 0.24, p[2]] as V3 })), 0, 4, 'paws', '#5d4a5c'); strip(k, SLIP.pts.slice(1), 0, 4, 'paws', '#8d7f90');
}

/** What our own wires, ropes and rails hang from; and the anchor chain, which is one. */
function gear(k: TrackKit): void {
  k.deco(() => {
    const post = (x: number, z: number, y0: number, h: number, w: number, rot: number): void => { k.group({ at: [x, y0, z], rot }, () => { for (const q of LR) { k.box(0.8, h, 0.8, flat(C.white, [q * w, 0, 0])); k.ball(0.62, flat(C.red, [q * w, h + 0.3, 0])); } k.box(w * 2 + 1.6, 0.7, 0.7, flat(C.red, [0, h - 0.9, 0])); }); };
    post(WIRE[0][0] + 0.4, WIRE[0][2], 0, WIRE[0][1] + 0.7, 2.9, 90); post(LINE[0][0] - 0.2, LINE[0][2], PIER.y, 2.4, 3.2, 90); post(96.4, 95, 15, 1.2, 3, 0);
    const c = k.curve(CHAIN.map((p) => ({ p })), { step: 1.7 }); c.frames.forEach((f, i) => { if (i % 2) k.torus(0.95, 0.3, { ...shiny('#6f7f9f', [f.pos.x, f.pos.y - 0.1, f.pos.z]), rot: [0, 0, 90], scale: [1, 1, 1.5], seg: 12, sides: 5 }); });
  });
  S.anchor(k, [116.6, -3, 161.4], { scale: 0.6, rot: 24, solid: false });
}
