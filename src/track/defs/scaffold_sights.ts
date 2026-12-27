// Scaffold Scramble: everything that is looked at rather than driven on. The city below, the hill in the east, the wrapping of the building, floodlights, the pompom.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { LANDMARKS } from './scaffold_dress_sky.ts';
import { stencils } from './scaffold_dress_tower.ts';
import { Sticks, truss } from './scaffold_parts.ts';
import { H, LANE_Z, P2, P3 } from './scaffold_plan.ts';
import type { Plan } from './scaffold_plan.ts';

const RAD = Math.PI / 180, AWAY = -900, X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1), q1 = new Quaternion();
const sat = (x: number): number => Math.min(1, Math.max(0, x)), soft = (x: number): number => { const t = sat(x); return t * t * (3 - 2 * t); };
/** Seconds since somebody ran out on the crane's arm in the final lap (negative before): that is when the hill wakes up. The clock helps where nobody is racing. */
export const awake = (t: number, c: MotionContext): number => { const f = c.fired?.arm; return f !== undefined ? t - f : c.finalT > 26 ? c.finalT - 26 : -1; };

/** Rooftops and lit windows, a long way down on every side. */
export function city(k: TrackKit): void {
  const base = -78, kinds: [number, number, number, string][] = [[30, 62, 28, 'city'], [38, 46, 30, 'city2'], [26, 88, 26, 'city2'], [46, 34, 34, 'city'], [30, 112, 30, 'city'], [24, 74, 40, 'city2']];
  kinds.forEach(([w, h, d, mat], i) => k.prop(`house${i}`, () => { k.deco(() => { k.box(w, h, d, { mat, top: 'cityTop' }); k.box(w * 0.3, 5, d * 0.3, { mat: 'cityTop', at: [w * 0.2, h, 0] }); if (i % 2) k.cyl(0.4, 14, { mat: 'cityTop', at: [-w * 0.25, h, d * 0.2], sides: 5 }); }); }, { shadow: false }));
  for (let r = 0; r < 7; r++) { const R = 300 + r * 62, n = Math.round((2 * Math.PI * R) / (58 + r * 5)); for (let i = 0; i < n; i++) {
    const a = ((i + k.rng.range(-0.25, 0.25)) / n) * Math.PI * 2, x = 50 + Math.sin(a) * R * 1.12, z = -15 + Math.cos(a) * R; if (x > -205 && x < 318 && z > -168 && z < 138) continue; if (x > 540 || LANDMARKS.some(([u, v, r]) => Math.hypot(x - u, z - v) < r)) continue; const east = x > 200 && Math.abs(z + 20) < 260; // low houses in front of the hill
    const kind = east ? k.rng.pick([0, 1, 3]) : k.rng.pick([0, 1, 2, 2, 3, 4, 5]); k.place(`house${kind}`, { at: [x, base - k.rng.range(0, east ? 14 : 6), z], rot: k.rng.pick([0, 90, 15, -20, 105]), tint: k.rng.range(0.86, 1.1) });
  } }
  k.deco(() => k.quad([-2600, base + 1, -2600], [-2600, base + 1, 2600], [2800, base + 1, 2600], [2800, base + 1, -2600], { mat: 'streets' }));
}

/** The hill in the east, two peaks, a mast, a few street lamps. It has been looking at the building site for quite some time. */
export function hill(k: TrackKit): void {
  const C: V3 = [700, 26, -22], ez = 66, ey = 24, ex = 592, m = (o: object = {}): { mat: string; ink: number } & object => ({ mat: 'hill', ink: 0, ...o });
  k.deco(() => {
    k.ball(1, { ...m(), at: [850, -70, 40], scale: [190, 215, 400], seg: 44 }); k.ball(1, { ...m(), at: C, scale: [112, 116, 172], seg: 48 }); for (const s of [-1, 1]) { k.ball(1, { ...m(), at: [640, -52, -22 + s * 118], scale: [90, 62, 84], seg: 28 }); k.ball(1, { ...m(), at: [606, -12, -22 + s * 40], scale: [40, 34, 46], seg: 24 }); }
    // two roads along the slope, each with its row of lamps
    for (const s of [-1, 1]) for (let i = 0; i <= 14; i++) { const u = i / 14 - 0.5; k.ball(1.5, { mat: 'lamp', at: [ex - 8 + Math.abs(u) * 26, C[1] + ey - 6 + u * u * 46, C[2] + s * ez + u * 74], seg: 6 }); }
    for (let i = 0; i < 70; i++) { const a = k.rng.range(-1, 1), y = k.rng.range(-70, -14); k.box(3, 3, 3, { mat: 'lamp', at: [612 - Math.cos(a) * 14 + (y + 70) * 0.3 + Math.abs(a) * 60, y, C[2] + a * 230], tint: k.rng.range(0.5, 1) }); }
  });
  for (const s of [-1, 1]) k.mover(`peak${s}`, { solid: false, motion: (t, p, q, c) => { const u = awake(t, c); p.set(C[0], C[1] + 74, C[2] + s * 92); const flick = u < 0 ? 0 : 0.2 * Math.max(0, Math.sin(t * 9 + s)) * Math.max(0, Math.sin(t * 0.9 + s * 2)) + 0.1 * soft(u); q.setFromAxisAngle(X, s * (0.24 - flick)); }, build: () => {
    k.group({ rot: -90 }, () => { k.extrude([[-52, -30], [52, -30], [36, 34], [14, 86], [4, 100], [-4, 100], [-14, 86], [-36, 34]], 34, m()); k.extrude([[-32, -8], [32, -8], [22, 34], [6, 74], [-6, 74], [-22, 34]], 1, { mat: 'hillear', at: [0, 0, 17.6] }); }); if (s > 0) { k.cyl(0.9, 34, { mat: 'dark', at: [0, 96, 0], sides: 5 }); k.ball(3, { mat: 'signal', at: [0, 131, 0], seg: 8 }); }
  } });
  // eyes: a disc seen edge on is a line; turned round it is an eye
  const open = (t: number, c: MotionContext): number => { const u = awake(t, c); if (u < 0.35) return 0; const b = (t % 5.3) / 0.3, blink = u > 3 && b < 1 ? Math.abs(1 - 2 * b) : 1; return (0.34 * soft((u - 0.35) / 0.5) + 0.66 * soft((u - 1.15) / 0.3)) * blink; };
  for (const s of [-1, 1]) {
    k.mover(`eye${s}`, { solid: false, motion: (t, p, q, c) => { const o = open(t, c); if (o <= 0.01) { p.set(0, AWAY, 0); return; } p.set(ex - 6, C[1] + ey, C[2] + s * ez); q.setFromAxisAngle(Z, (o * 90 + 4) * RAD); }, build: () => { k.cyl(38, 2, { ...m(), top: 'eye', sides: 44 }); } });
    for (const wide of [0, 1]) k.mover(`pupil${s}${wide}`, { solid: false, motion: (t, p, q, c) => { const o = open(t, c), u = awake(t, c); if (o < 0.12 || (u > 3.6 ? 1 : 0) !== wide) { p.set(0, AWAY, 0); return; } const look = u > 1.2 ? pompomZ(t, c) : 0; p.set(ex - 12, C[1] + ey - 2, C[2] + s * ez + look * (wide ? 0.32 : 0.5)); q.setFromAxisAngle(Z, (o - 1) * 86 * RAD); }, build: () => { k.group({ rot: -90 }, () => { const P: [number, number][] = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2, r = wide ? [22, 27] : [8.5, 31]; return [Math.cos(a) * r[0] * (wide ? 1 : Math.abs(Math.cos(a)) ** 0.3), Math.sin(a) * r[1]]; }); k.extrude(P, 1, { mat: 'pupil' }); k.ball(1, { mat: 'glint', at: [wide ? 9 : 8, 14, 2], scale: [6, 6, 1], seg: 12 }); }); } });
  }
}

const PIVOT: V3 = [185, 96.5, -20], ROPE = 86.5, SWING = 24.6 * RAD, BEAT = (2 * Math.PI) / 7.4;
const swing = (t: number, c: MotionContext): number => { const u = awake(t, c) - 0.6; return u < 0 ? SWING : SWING * Math.cos(u * BEAT); };
/** How far the pompom hangs to the north (-) or south (+) of the road, in units. */
export const pompomZ = (t: number, c: MotionContext): number => Math.sin(swing(t, c)) * ROPE;

/** A pompom: strands of wool standing on end, every one of them cut to a slightly different length. */
export function tufts(k: TrackKit, at: V3, R: number, n: number, tint: Hex): void {
  const s = G.shape(), d = new Vector3(), u = new Vector3(), v = new Vector3(), w = (R * 3.1) / Math.sqrt(n); k.ball(R * 0.8, { mat: 'fluff', tint, at, seg: 18, solid: false });
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, long = R * (0.93 + 0.1 * Math.abs(Math.sin(i * 12.9898))); d.set(Math.cos(a) * r, y, Math.sin(a) * r); u.set(Math.abs(d.y) > 0.9 ? 1 : 0, Math.abs(d.y) > 0.9 ? 0 : 1, 0).cross(d).normalize(); v.crossVectors(d, u); const o = s.p.length / 3, tip = [d.x + u.x * 0.07 * Math.sin(i * 5.1), d.y - 0.05, d.z + u.z * 0.07 * Math.sin(i * 5.1)];
    for (let j = 0; j < 4; j++) { const b = i + (j / 4) * Math.PI * 2, c = Math.cos(b) * w, e = Math.sin(b) * w, q = R * 0.7; G.vert(s, d.x * q + u.x * c + v.x * e, d.y * q + u.y * c + v.y * e, d.z * q + u.z * c + v.z * e, d.x * 0.6 + (u.x * c + v.x * e) / w, d.y * 0.6 + (u.y * c + v.y * e) / w, d.z * 0.6 + (u.z * c + v.z * e) / w, 0, 0); G.vert(s, tip[0] * long + u.x * c * 0.42 + v.x * e * 0.42, tip[1] * long + u.y * c * 0.42 + v.y * e * 0.42, tip[2] * long + u.z * c * 0.42 + v.z * e * 0.42, d.x, d.y, d.z, 0, 1); }
    for (let j = 0; j < 4; j++) { const p = o + j * 2, q = o + ((j + 1) % 4) * 2; s.i.push(p, q, q + 1, p, q + 1, p + 1); } s.i.push(o + 1, o + 3, o + 5, o + 1, o + 5, o + 7);
  }
  k.add(s, { mat: 'fluff', tint, at, solid: false });
}

/** Not a wrecking ball. It hangs tied up beside the way home until the last lap. */
export function pompom(k: TrackKit): void {
  k.mover('pompom', { motion: (t, p, q, c) => { p.set(...PIVOT); q.setFromAxisAngle(X, -swing(t, c)); }, hazard: { kind: 'spin', radius: 8.6, offset: [0, -ROPE, 0], when: (t, c) => !!c && awake(t, c) > 0.6 }, build: () => {
    const S = new Sticks(); S.add([0, 0, 0], [0, -ROPE + 8, 0], 0.32, 6); S.done(k, 'cable'); tufts(k, [0, -ROPE, 0], 9.6, 560, '#ff6f9f');
    k.cyl(1.6, 2.2, { mat: 'crane', at: [0, -ROPE + 8.4, 0], sides: 10, solid: false });
  } });
  k.mover('tie', { solid: false, motion: (t, p, _q, c) => { p.set(0, awake(t, c) > 0.6 ? AWAY : 0, 0); }, build: () => { const S = new Sticks(), z = PIVOT[2] + Math.sin(SWING) * ROPE, y = PIVOT[1] - Math.cos(SWING) * ROPE; S.add([PIVOT[0], y, z + 8.4], [PIVOT[0], 3.2, z + 16], 0.22); S.done(k, 'rope'); } });
  const zt = PIVOT[2] + Math.sin(SWING) * ROPE + 16; k.cyl(0.8, 3.6, { mat: 'hazard', at: [PIVOT[0], -0.1, zt], sides: 10 }); k.sign({ at: [PIVOT[0] - 3.4, 3, 0], rot: -90, size: [7.4, 3.4], text: 'DO NOT\nTOUCH', fg: '#2c2140', bg: '#ffc938', border: '#2c2140', double: true, font: 'display' }); k.cyl(0.2, 2.6, { mat: 'dark', at: [PIVOT[0] - 3.4, -0.1, 0], sides: 6 });
  // the crawler crane that holds it, on the far side of the way home
  const [x, z] = [198, 47]; for (const q of [-1, 1]) k.box(3, 2.6, 13, { mat: 'dark', at: [x + q * 4, -0.1, z], rot: -168, round: 0.8 }); k.group({ at: [x, 2.5, z], rot: -168 }, () => { k.box(9, 5.4, 12, { mat: 'red', at: [0, 0, -1.5], round: 0.7 }); k.box(9.6, 4, 3, { mat: 'dark', at: [0, 0.4, -8.4] }); k.box(3.4, 4.6, 4.4, { mat: 'white', at: [-3.4, 1.6, 5.4], round: 0.4 }); k.box(3.5, 2.4, 0.3, { mat: 'pane', at: [-3.4, 3.2, 7.6], solid: false }); });
  truss(k, [x - 1, 6, z - 4], PIVOT, 3, 3, 'red', { bay: 4.4, r: 0.26 }); const S = new Sticks(); S.add(PIVOT, [x + 2.4, 9, z + 7], 0.18); S.add([PIVOT[0] - 1, PIVOT[1], PIVOT[2]], [x - 1.4, 9, z + 7.6], 0.18); S.done(k, 'cable');
}

/** Four sheets of printed cloth in front of the works: what the neighbours have been told. They come down when the lights go on. */
export function wrap(k: TrackKit, flat = false): void { // `flat`: without the bulge for the hoist
  const panel = (name: string, at: V3, rot: number, w: number, y1: number, u0: number, delay: number, extra: () => void): void => { const y0 = 12; k.mover(name, { solid: false, motion: (_t, p, q, c) => { const u = c.finalT - delay; p.set(at[0], 0, at[2]); q.setFromAxisAngle(Y, rot * RAD); if (u > 0) { p.y = -30 * u * u; if (p.y < -120) p.y = AWAY; q.multiply(q1.setFromAxisAngle(X, 0.1 * Math.min(1, u))); } }, build: () => { k.cloth([-w / 2, y1, 0], [w / 2, y1, 0], [w / 2, y0, 0], [-w / 2, y0, 0], { mat: 'poster', uvAt: [u0, 0], wave: 0.5, folds: 2, seg: 14 }); extra(); } }); };
  // seen from the south the picture runs from left (west) to right (east), so every sheet looks along -z. The second one bulges out over the hoist
  const S: [number, number, number][] = [[-36, 70, -32.6], [4, 79, flat ? -32.6 : -38.8], [44, 84, -32.6], [84, 88, -32.6]]; S.forEach(([x, top, z], i) => panel(`wrap${i}`, [x, 0, z], 180, 39.4, top, (3 - i) * 40, 0.25 + 0.3 * (3 - i), () => {
    stencils(k, i);
    if (i === 2) k.sign({ at: [0, 66, 0.8], size: [36, 13], text: 'PURR TOWER', fg: '#fff6e6', bg: '#d9627f', font: 'display', shape: 'round' }); if (i === 3) k.sign({ at: [0, 40, 0.8], size: [33, 17], text: '40 STOREYS\n1 RESIDENT', fg: '#4b3a72', bg: '#fff0d2', font: 'display', shape: 'round' }); if (i === 3) k.sign({ at: [-7, 13.5, 0.8], size: [22, 2], text: "ARTIST'S IMPRESSION (ARTIST: ASLEEP)", fg: '#fff6e6', font: 'display' });
    if (i === 1) { k.sign({ at: [0, 46, 0.8], size: [30, 9], text: 'COMING SOON', fg: '#fff6e6', bg: '#ff7a24', font: 'display', shape: 'round' }); if (!flat) for (const q of [-1, 1]) k.cloth([q * 19.8, top, -6.2], [q * 19.8, top, 0], [q * 19.8, 12, 0], [q * 19.8, 12, -6.2], { mat: 'poster', uvAt: [74, 0], wave: 0.2, folds: 1, seg: 6 }); }
  }));
  panel('wrapE', [105, 0, 2], 90, 64, 88, 160, 0.05, () => { stencils(k, 4); k.sign({ at: [16, 13.5, 0.8], size: [22, 2], text: "ARTIST'S IMPRESSION (ARTIST: ASLEEP)", fg: '#fff6e6', font: 'display' }); k.sign({ at: [0, 64, 0.8], size: [46, 15], text: 'PURR TOWER', fg: '#fff6e6', bg: '#d9627f', font: 'display', shape: 'round' }); });
  const out = flat ? -32 : -38.2, T = new Sticks(), post = (x: number, z: number, h: number): void => { T.add([x, 0, z], [x, h, z], 0.35); }; for (const [x, z, h] of [[-56, -32, 71], [-16, -32, 71], [-16, out, 79], [24, out, 79], [24, -32, 85], [64, -32, 88], [104, -32, 88], [104.4, 2, 88], [104.4, 34, 88]] as const) post(x, z, h);
  for (const y of [12, 40, 68]) { T.line([[-56, y, -32], [-16, y, -32], [-16, y, out], [24, y, out], [24, y, -32], [104.4, y, -32], [104.4, y, 34]], 0.2); } T.add([104.4, 88, -32], [104.4, 88, 34], 0.2); T.done(k, 'tube');
}
const Y = new Vector3(0, 1, 0);

/** Lamps on masts. Nobody needs them for two laps; then somebody finds the switch. */
export function floodlights(k: TrackKit): void {
  const M: [number, number, number, number][] = [[128, -118, 40, -50], [262, 12, 46, 60], [70, 62, 44, 160], [36, -127, 42, 14]];
  M.forEach(([x, z, h, aim], i) => {
    truss(k, [x, -0.2, z], [x, h, z], 2.4, 2.4, 'tube', { bay: 3.4, r: 0.18 }); const head = (mat: string, d: number): void => { for (const u of [-1, 0, 1]) for (const v of [0, 1]) k.cyl(1.7, d, { mat, at: [u * 4.1, h + 1.4 + v * 4, 0.9], rot: [78, 0, 0], sides: 12, solid: false }); };
    k.group({ at: [x, 0, z], rot: aim }, () => { k.box(13, 9, 0.8, { mat: 'dark', at: [0, h - 0.8, 0] }); head('white', 0.9); });
    const on = (c: MotionContext): boolean => { const u = c.finalT - 0.2 - i * 0.45; return u > 0 && !(u > 0.09 && u < 0.2) && !(u > 0.28 && u < 0.34); };
    k.mover(`lamps${i}`, { solid: false, motion: (_t, p, q, c) => { p.set(x, on(c) ? 0 : AWAY, z); q.setFromAxisAngle(Y, aim * RAD); }, build: () => { k.group({ at: [0, 0, 0.5] }, () => head('flood', 1)); k.add(G.cyl(19, 110, { r2: 4.6, open: true, sides: 24 }), { mat: 'beam', at: [0, h - 31, 106], rot: [-72, 0, 0], solid: false }); } });
  });
  const pools: V3[] = [[140, 12, -20], [206, 12, -56], [120, 12, LANE_Z], [40, 18, LANE_Z], [70, 14, -50], [-100, 48, -40], [P3 + 22, 72, 0], [P2 + 20, 86, -16], [-88, 96, 4], [-40, 116, -50]];
  pools.forEach((at, i) => k.mover(`pool${i}`, { solid: false, motion: (_t, p, _q, c) => { p.set(0, c.finalT > 0.3 + (i % 4) * 0.45 ? 0 : AWAY, 0); }, build: () => { k.light(at, '#eaf2ff', { intensity: 1.35, radius: 34 }); } }));
}

/** Eleven of them on a girder, sixty storeys up, having lunch. Straight ahead when the second corner opens. */
export function lunch(k: TrackKit): void {
  const [x, y, z] = [88, H.p3 + 9, 66]; k.box(44, 0.5, 2.4, { mat: 'oxide', at: [x, y - 0.5, z] }); k.box(44, 2, 0.6, { mat: 'oxide', at: [x, y - 2.4, z] }); k.box(44, 0.5, 2.4, { mat: 'oxide', at: [x, y - 2.8, z] }); const S = new Sticks(); for (const q of [-18, 18]) S.add([x + q, y, z], [x, y + 40, z], 0.18); S.add([x, y + 40, z], [x, y + 120, z], 0.22); S.done(k, 'cable'); k.box(2, 3.4, 1.6, { mat: 'crane', at: [x, y + 39, z] });
  for (let i = 0; i < 11; i++) { k.spectator([x - 18.5 + i * 3.7, y, z - 0.2], 180 + ((i * 37) % 50) - 25, { pose: i === 7 ? 'sleep' : i === 3 ? 'wave' : 'sit' }); if (i % 2) k.box(1.1, 0.7, 0.7, { mat: i % 4 === 1 ? 'red' : 'boardblue', at: [x - 16.7 + i * 3.7, y, z - 0.4], solid: false }); }
}

/** Somebody went through this wall before us. Somebody round. */
export function plaster(k: TrackKit, U: Plan): void {
  const s = U.at.p3b + 65, f = U.p(s, 0.5), hole: [number, number][] = [[-5.9, 0], [-6.1, 2.2], [-5.7, 4.2], [-4.6, 5.6], [-4, 6.1], [-4.5, 7], [-4.6, 8.4], [-4.3, 11], [-2.4, 9.8], [0, 10.1], [2.4, 9.8], [4.3, 11], [4.6, 8.4], [4.5, 7], [4, 6.1], [4.6, 5.6], [5.7, 4.2], [6.1, 2.2], [5.9, 0]];
  k.group({ at: [f[0], f[1] - 0.3, f[2]], rot: U.deg(s) }, () => {
    k.extrude([[-8.4, 0], ...hole, [9.4, 0], [9.4, 13], [-8.4, 13]], 0.7, { mat: 'plaster', surf: 'slick' }); for (const x of [-8.4, -6.6, 6.6, 9.4]) k.box(0.5, 13, 0.5, { mat: 'plankEnd', at: [x, 0, 0.6] }); k.box(18.4, 0.6, 1.3, { mat: 'plankEnd', at: [0.5, 13, 0.1] });
    k.tube(hole.slice(1, -1).map(([x, y]): V3 => [x * 0.985, y * 0.985 + 0.05, -0.42]), 0.16, { mat: 'white', straight: true, sides: 5, solid: false }); // cracks run from the corners of the hole and thin out
    const crack = (pts: [number, number][], w: number): void => { const n = pts.length, side = (q: number): [number, number][] => pts.map(([x, y], i) => { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n - 1, i + 1)], l = Math.hypot(bx - ax, by - ay), t = q * w * (1 - i / (n - 1)) + q * 0.015; return [x - ((by - ay) / l) * t, y + ((bx - ax) / l) * t]; }); k.extrude([...side(1), ...side(-1).reverse()], 0.03, { mat: 'print', tint: '#6d5a72', at: [0, 0, -0.39], solid: false }); };
    crack([[-6, 3.4], [-6.7, 4.2], [-6.5, 5.1], [-7.4, 6], [-7.3, 7.2]], 0.13); crack([[5.9, 3.2], [6.7, 3.7], [6.9, 4.8], [7.9, 5.3], [8.3, 6.4]], 0.14); crack([[-4.4, 10.6], [-5, 11.2], [-4.9, 11.9], [-5.8, 12.4]], 0.12); crack([[4.4, 10.7], [5.2, 11], [5.4, 11.8], [6.4, 12.1], [6.8, 12.7]], 0.12); crack([[6.9, 4.8], [7.1, 6], [6.8, 6.9]], 0.07);
  });
}

/** Blue tarpaulins over the third corner: a flapping tunnel, and at the end of it the sky. */
export function tarps(k: TrackKit, U: Plan): void {
  const a = U.at, S = new Sticks(), at = (s: number, side: number, y: number): V3 => { const p = U.p(s, side * (U.w(s) + 1.2)); return [p[0], p[1] + y, p[2]]; };
  const from = a.p1b + 18, to = a.jib - 14, n = 8; for (let i = 0; i <= n; i++) { const s = from + ((to - from) * i) / n; for (const q of [-1, 1]) S.add(at(s, q, -1), at(s, q, 9.4), 0.26); S.add(at(s, -1, 9.4), at(s, 1, 9.4), 0.22); if (i) for (const q of [-1, 1]) S.add(at(s - (to - from) / n, q, 9.4), at(s, q, 9.4), 0.18); }
  S.done(k, 'tube'); for (const [i, len, drop] of [[0, 1, 0], [2, 2, 5], [5, 1, 0], [6, 1, 6]] as const) for (let j = 0; j < len; j++) { const s = from + ((to - from) * (i + j)) / n, e = s + (to - from) / n; k.cloth(at(s, -1, 9.5), at(s, 1, 9.5), at(e, 1, 9.5), at(e, -1, 9.5), { mat: 'tarp', sag: 0.7, wave: 0.12, folds: 2, solid: false }); if (drop) k.cloth(at(s, -1, 9.5), at(e, -1, 9.5), at(e, -1, 9.5 - drop), at(s, -1, 9.5 - drop), { mat: 'tarp', wave: 0.25, folds: 2, solid: false }); }
}
