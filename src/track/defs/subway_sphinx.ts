// MIND THE CAT, part 18: Litter Square's oldest resident, the short cut it has been sitting on since 1300 BC, and the speed camel.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as SP from '../props/street.ts';
import { line, onLine, yawAt } from './subway_line.ts';
import { KJ } from './subway_far.ts';
import { mainOff, SPHINX } from './subway_places.ts';
import { BLUE, GREEN, INK, NAVY, RED, YELLOW } from './subway_look.ts';
import { P } from './subway_parts.ts';

const RAD = Math.PI / 180, SC = 1.02, C = line(SPHINX.u, SPHINX.off, 1.2), A = (yawAt(SPHINX.u) + 180 + SPHINX.yaw) * RAD;
/** The sphinx's own space (x to its left, z where it looks) in the world. */
export const sph = (x: number, y: number, z: number): V3 => [C[0] + SC * (x * Math.cos(A) + z * Math.sin(A)), C[1] + SC * y, C[2] + SC * (z * Math.cos(A) - x * Math.sin(A))];
const HATCH: V3 = [-28, 4.6, KJ.z0];
/** In at the chest, down under the sand, behind the tunnel and out of the wall of Kneading Junction. `w` = how wide it is there. */
const WAY: { p: V3; w: number }[] = [[sph(0, 1.5, 4.2), 2.9], [sph(0, 1.4, -2), 3], [sph(0, 0.2, -9), 3.3], [line(241, -60, -3.6), 4.2], [line(254, -59.6, -7.6), 4.8], [line(270, -56.6, -9), 4.8], [line(287, -50.5, -9), 4.8], [line(302, -43.6, -6.6), 4.6], [line(313, -38, -1.6), 3.9], [[-29.2, 2.6, -314.6], 3.4], [[-28, 4.5, -321.4], 3.3]].map(([p, w]) => ({ p: p as V3, w: w as number }));
export const PASSAGE = { path: [sph(0, 0.4, 7), ...WAY.map((q) => q.p), [-26.4, 4.7, -329] as V3], power: 1.7, open: 1.5 };
const turned = (q: { set(x: number, y: number, z: number, w: number): unknown }): void => void q.set(0, Math.sin(A / 2), 0, Math.cos(A / 2)), ease = (f: number): number => { const c = Math.min(1, Math.max(0, f)); return c * c * (3 - 2 * c); };

/** Older than the line, older than the litter. Nobody dares to sift around it. */
export function sphinx(k: TrackKit): void {
  const st: Hex = '#efbd76', dk: Hex = '#cf9150', { u, off, yaw } = SPHINX, y = 1.2, S = (tint: Hex = st) => ({ mat: 'stone', tint }); onLine(k, u, () => k.group({ at: [-off, y, 0], rot: 180 + yaw, scale: SC }, () => {
    k.box(9.4, 7.4, 19, { ...S(), at: [0, -1.4, -8.6], round: 3 }); for (const s of [-1, 1]) { k.ball(4.6, { ...S(), at: [s * 3.4, 2.4, -13.4], scale: [0.62, 1.12, 1.15], seg: 16 }); k.box(3, 2.9, 11.6, { ...S(), at: [s * 4.5, -1.2, 4.7], round: 1.3 }); k.box(1.3, 6.2, 3, { ...S(dk), at: [s * 3.55, -1.3, 3.9] }); } k.box(9.2, 1.5, 3.2, { ...S(dk), at: [0, 4.6, 3.9] });
    k.deco(() => {
      k.ball(4.5, { ...S(), at: [0, 4.6, 0], scale: [1.02, 1.15, 0.9], seg: 20 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.box(0.16, 1.2, 0.9, { ...P('#9a6238'), at: [s * 4.5 - 0.75 + i * 0.75, -0.1, 10.15], rot: [18, 0, 0] });
      k.tube([[2.6, 1.4, -17.6], [5.6, 0.9, -16.6], [6.2, 0.9, -11.5], [5.8, 1.1, -7.6]], (t) => 0.95 - t * 0.35, { ...S(dk), sides: 9, step: 1.2 });
      // courses of stone, worn round by nine thousand cheeks
      for (const z of [-15.6, -11.4, -7.2, -3]) k.box(9.52, 6.2, 0.14, { ...P('#b87f45'), at: [0, -1.4, z], round: 0.06 });
      // the head: striped cloth in the colours of the line, ears through it, fish on the forehead
      const H = 12.6; k.ball(4.1, { ...S(), at: [0, H, 1.2], scale: [1.1, 0.96, 0.95], seg: 24 }); k.ball(1.9, { ...S('#f8d79e'), at: [0, H - 1.5, 4.4], scale: [1.35, 0.8, 0.7], seg: 14 });
      const n = 9; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const f = i / (n - 1), w = 1.1 + 2.6 * Math.sin(Math.min(1, f * 1.15) * 1.7); k.box(w, 1.02, 2.4 - f * 0.4, { mat: 'gloss', tint: i % 2 ? '#e9b04a' : '#2f6fb0', at: [s * (3.5 + w * 0.42), H + 2.3 - i * 1.02, 0.5 + f * 0.9], rot: [0, 0, s * (f * 7 - 5)], round: 0.24 }); }
      k.ball(4.55, { mat: 'gloss', tint: '#2f6fb0', at: [0, H + 0.1, 0.15], scale: [1.06, 1, 1], seg: 24, part: 0.56 }); for (const y of [0.35, 1.5, 2.6, 3.55]) k.torus(Math.sqrt(4.62 ** 2 - y * y), 0.24, { mat: 'gloss', tint: '#e9b04a', at: [0, H + 0.1 + y, 0.15], scale: [1.06, 1, 1], seg: 26, sides: 6 });
      for (const s of [-1, 1]) { k.cone(2, 4.4, { ...S(), at: [s * 2.75, H + 2.7, 0.6], rot: [4, 45, -s * 20], sides: 4, scale: [1, 1, 1] }); k.cone(1.25, 2.9, { ...S('#d98a63'), at: [s * 2.7, H + 3.2, 1.25], rot: [4, 45, -s * 20], sides: 4 }); }
      k.ball(0.62, { mat: 'gloss', tint: '#e9b04a', at: [0, H + 3.2, 4], scale: [0.55, 1.5, 0.9], seg: 10 }); k.cone(0.55, 0.9, { mat: 'gloss', tint: '#e9b04a', at: [0, H + 4, 3.8], rot: [160, 0, 0], sides: 6 });
      for (const s of [-1, 1]) { k.ball(1, { ...P(INK), at: [s * 1.75, H + 0.35, 4.55], scale: [1.15, 0.72, 0.4], rot: [0, s * 20, -s * 8], seg: 14 }); k.ball(0.86, { mat: 'glow', tint: '#e6ff7a', at: [s * 1.75, H + 0.33, 4.68], scale: [1.1, 0.7, 0.36], rot: [0, s * 20, -s * 8], seg: 14 }); k.box(0.24, 0.95, 0.16, { ...P(INK), at: [s * 1.68, H - 0.14, 4.98], rot: [0, s * 20, 0], round: 0.08 }); k.tube([[s * 2.7, H + 0.4, 4.2], [s * 3.6, H + 0.1, 3.6], [s * 4.1, H + 0.3, 2.9]], 0.16, { ...P(INK), sides: 5, step: 0.5 }); for (let i = 0; i < 3; i++) k.box(1.8, 0.09, 0.1, { ...P('#9a6238'), at: [s * 2.5, H - 1.1 - i * 0.45, 4.35], rot: [0, s * 32, s * (4 - i * 6)] }); }
      // no nose. It is being looked for
      k.ball(0.62, { ...S('#b5743f'), at: [0, H - 0.85, 5.55], scale: [1.4, 0.95, 0.45], seg: 9 }); for (const s of [-1, 1]) k.tube([[0, H - 1.6, 5.75], [s * 0.7, H - 2.1, 5.55], [s * 1.5, H - 1.85, 5.1]], 0.11, { ...P('#9a6238'), sides: 5, step: 0.4 });
      // the door nobody has asked about: a light behind it, a painted beam above it
      ([[5.9, 6, '#ffe08e'], [4.3, 4.9, '#ffbe55'], [2.7, 3.7, '#ee8f35'], [1.3, 2.5, '#c2602a']] as [number, number, Hex][]).forEach(([w, h, tint], i) => k.box(w, h, 0.1, { mat: 'glow', tint, at: [0, -1.3, 4.25 + i * 0.06] })); for (let i = 0; i < 9; i++) k.box(0.86, 0.9, 0.16, { mat: 'gloss', tint: [BLUE, YELLOW, RED][i % 3], at: [-3.84 + i * 0.96, 4.9, 5.5] });
      // one small archaeologist was here: ladder, bucket, notice
      SP.ladder(k, [-7.2, -1.2, -4], { rot: 270, scale: 0.55 }); for (const x of [-12, -8]) k.box(0.3, 7, 0.2, { ...P('#c98048'), at: [x, -1.2, 5.6] });
    });
    k.sign({ at: [-10, 5.8, 5.8], size: [7, 2.4], text: 'NOSE? ASK\nLOST PROPERTY', font: 'display', fg: '#fff8e6', bg: BLUE });
  }));
  lids(k); door(k); passage(k);
}

/** Eyelids of stone. They have been half shut since 1931, and open wide when the last lap begins. */
function lids(k: TrackKit): void {
  k.mover('lids', { solid: false, motion: (_t, pos, q, c) => { const f = c.finalT < 0 ? 0 : Math.min(1, c.finalT / 1.5); pos.set(C[0], C[1] + f * 1.35, C[2]); turned(q); }, build: () => k.group({ scale: SC }, () => { for (const s of [-1, 1]) k.ball(1.06, { mat: 'stone', tint: '#e0a862', at: [s * 1.75, 13.1, 4.5], scale: [1.18, 0.62, 0.52], rot: [0, s * 20, -s * 10], seg: 14 }); }) });
}

/** "Back soon." It is soon now: with the last lap the slab goes down, and lamps come up out of the sand on both sides of the way in. */
function door(k: TrackKit): void {
  k.mover('slab', { castShadow: false, motion: (t, pos, q, c) => { const f = c.finalT < 0 ? 0 : ease(c.finalT / PASSAGE.open); pos.set(C[0] + (f > 0 && f < 1 ? Math.sin(t * 60) * 0.05 : 0), C[1] - f * 6.6, C[2]); turned(q); }, build: () => k.group({ scale: SC }, () => { k.box(5.9, 6, 0.8, { mat: 'stone', tint: '#f7d08c', at: [0, -1.3, 4.95] }); k.sign({ at: [0, 2.3, 5.4], size: [5.2, 2.5], text: 'BACK SOON', font: 'display', fg: '#7a4a24' }); k.sign({ at: [0, 0.3, 5.4], size: [3.6, 1], text: '1300 BC', font: 'display', fg: '#a8683a' }); }) });
  k.mover('avenue', { solid: false, castShadow: false, motion: (_t, pos, q, c) => { const f = c.finalT < 0 ? 0 : ease(c.finalT / PASSAGE.open); pos.set(C[0], C[1] - (1 - f) * 7.5, C[2]); turned(q); }, build: () => k.group({ scale: SC }, () => {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const x = s * (5.4 + i * 0.7), z = 12.6 + i * 5.5; if (s > 0 && i) continue; /* the road is there */ k.cyl(1, 4.4, { mat: 'stone', tint: '#f7d08c', at: [x, -1.4, z], r2: 0.6, sides: 4, rot: 45 }); for (const e of [-1, 1]) k.cone(0.34, 0.8, { mat: 'gloss', tint: '#e9b04a', at: [x + e * 0.36, 2.9, z], sides: 4, rot: 45 }); k.ball(0.66, { mat: 'glow', tint: '#ffb63d', at: [x, 3.7, z], scale: [0.8, 1.5, 0.8], seg: 8 }); k.cyl(1.7, 0.04, { mat: 'halo', tint: '#ffb63d', at: [x, 3.8, z + 0.5], rot: [90, 0, 0], sides: 14 }); }
    k.light([0, 1.5, 12], '#ffc25a', { intensity: 1, radius: 18, flicker: 'candle' }); k.sign({ at: [0, 5.4, 5.7], size: [8.4, 1.7], text: 'OPEN AT LAST', font: 'display', fg: '#fff8e6', bg: NAVY });
  }) });
  k.zone('cannon', sph(0, 1.6, 7), [5.6, 6, 4.6], { rot: [0, A / RAD, 0], path: PASSAGE.path, power: PASSAGE.power, when: (_t, c) => c.finalT > PASSAGE.open * 0.8 });
}

/** What is inside: a corridor of painted stone. The three lines of the network were there already. */
function passage(k: TrackKit): void {
  const pts = WAY.map((q) => ({ p: q.p, w: q.w })), wall = (f: { w: number }): [number, number][] => ([[-1, -0.8], [1, -0.8], [1, 0.4], [0.5, 1.05], [-0.5, 1.05], [-1, 0.4], [-1, -0.8]] as [number, number][]).map(([x, y]) => [x * f.w, y * f.w]);
  k.deco(() => {
    const road = k.sweep(pts, wall, { mat: 'crypt', step: 3, smooth: false }); k.sweep(pts, (f) => [[-f.w * 0.55, -0.78 * f.w], [f.w * 0.55, -0.78 * f.w]], { ...P(RED), step: 3 });
    for (const [i, c] of [BLUE, YELLOW, RED].entries()) for (const s of [-1, 1]) k.sweep(pts, (f) => { const x = s * f.w * 0.985, y = (-0.22 + i * 0.16) * f.w, h = 0.12 * f.w; return s > 0 ? [[x, y], [x, y + h]] : [[x, y + h], [x, y]]; }, { mat: 'glow', tint: c, step: 3 });
    for (let s = 9; s < road.length - 5; s += 9) { const f = road.at(s); k.group({ at: [f.pos.x, f.pos.y, f.pos.z], rot: Math.atan2(f.tan.x, f.tan.z) / RAD }, () => { for (const q of [-1, 1]) { k.box(0.7, f.w * 1.5, 0.9, { mat: 'stone', tint: '#ffd27a', at: [q * f.w * 0.97, -0.8 * f.w, 0] }); k.ball(0.5, { mat: 'glow', tint: '#ffb63d', at: [q * (f.w * 0.97 - 0.7), f.w * 0.1, -0.2], scale: [0.8, 1.5, 0.8], seg: 7 }); } }); }
  });
}

/** Its far end: a round door in the wall of platform 2, for one kind of passenger. */
export function hatch(k: TrackKit): void {
  const [x, y, z] = HATCH, ring = Array.from({ length: 24 }, (_, i): [number, number] => [Math.cos((i / 24) * 6.2832) * 3.2, Math.sin((i / 24) * 6.2832) * 3.2]);
  k.deco(() => { k.extrude([[-4.1, -4.1], [4.1, -4.1], [4.1, 4.1], [-4.1, 4.1]], 0.4, { ...P(GREEN), at: [x, y, z - 0.1], holes: [ring] }); k.torus(3.35, 0.34, { mat: 'gloss', tint: '#e9b04a', at: [x, y, z - 0.35], rot: [90, 0, 0], seg: 26, sides: 6 }); });
  k.sign({ at: [x, y + 5, z - 0.4], rot: 180, size: [8.4, 1.5], text: 'PHARAOHS ONLY', font: 'display', fg: '#fff8e6', bg: RED });
  k.mover('pharaohs', { solid: false, castShadow: false, motion: (t, pos, q, c) => { const f = c.finalT < 0 ? 0 : ease(c.finalT / PASSAGE.open), a = f * (1.9 + 0.06 * Math.sin(t * 2.2)); pos.set(x + 3.2, y, z - 0.3); q.set(0, Math.sin(a / 2), 0, Math.cos(a / 2)); }, build: () => { k.cyl(3.15, 0.3, { mat: 'gloss', tint: '#e9b04a', at: [-3.2, 0, 0.15], rot: [-90, 0, 0], sides: 24 }); k.cyl(2.75, 0.1, { ...P(BLUE), at: [-3.2, 0, -0.1], rot: [-90, 0, 0], sides: 24 }); k.sign({ at: [-3.2, 0, -0.24], rot: 180, size: [3.8, 3.8], icon: 'cat', fg: '#ffe08a' }); } });
}

/** Where the road goes over somebody's back. */
export const HUMP = { u0: 251, u1: 262, h: 2.8 };
/** `hump` with u0 and u1 the other way round = for those who come from the other side. */
export function speedCamel(k: TrackKit, hump = HUMP): void {
  const { u0, u1, h } = hump, a = line(u0, mainOff(u0), 0.03), b = line(u1, mainOff(u1), h), yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) / RAD, fur: Hex = '#c9824a', pale: Hex = '#e8b07a';
  k.road([{ p: a, w: 5.8 }, { p: b, w: 5.8 }], { mat: 'boards', thick: 0.4, side: 'wood', straight: true, step: 4, surf: 'ramp' });
  k.group({ at: [b[0], 0, b[2]], rot: yaw }, () => {
    k.deco(() => {
      for (const s of [-1, 1]) k.box(0.4, 0.06, 11.2, { mat: 'hazard', at: [s * 5.5, h / 2 + 0.04, -5.6], rot: [-Math.atan2(h, 11.2) / RAD, 0, 0] });
      // somebody large lies under it and is not impressed
      k.ball(1, { ...P(fur), at: [0, 0.1, -3.2], scale: [9.6, 1.5, 3.3], seg: 20 }); k.ball(1, { ...P(RED), at: [0, 0.1, -3.2], scale: [8.6, 1.62, 2.3], seg: 18 }); k.ball(1, { ...P(YELLOW), at: [0, 0.1, -3.2], scale: [8.2, 1.64, 1.5], seg: 18 }); k.tube([[-9, 0.8, -3.2], [-10.4, 1.6, -3.6], [-11.2, 0.6, -4.2]], 0.2, { ...P(fur), sides: 6, step: 0.6 }); k.ball(0.45, { ...P(INK), at: [-11.3, 0.4, -4.3], seg: 7 });
      k.tube([[7.6, 0.6, -3.4], [9.6, 1.4, -4.6], [10.4, 3.8, -5], [10.2, 6.8, -5.2], [10.1, 8.2, -5.7]], (t) => 1.5 - t * 0.55, { ...P(fur), sides: 12, step: 0.7 });
      k.group({ at: [10.1, 8.7, -6.2], rot: [6, 208, 0] }, () => {
        k.ball(1.35, { ...P(fur), scale: [0.95, 0.95, 1.05], seg: 14 }); k.ball(1.15, { ...P(pale), at: [0, -0.5, 1.5], scale: [0.95, 0.72, 1.15], seg: 14 }); k.ball(0.7, { ...P(fur), at: [0, 1.15, -0.2], scale: [1.1, 0.7, 1], seg: 9 }); k.tube([[-0.75, -0.75, 2.2], [0, -0.92, 2.72], [0.75, -0.62, 2.2]], 0.07, { ...P(INK), sides: 5, step: 0.3 });
        for (const s of [-1, 1]) { k.ball(0.5, { ...P('#fff8e6'), at: [s * 0.86, 0.36, 0.86], seg: 10 }); k.ball(0.27, { ...P(INK), at: [s * 0.98, 0.26, 1.24], seg: 8 }); k.ball(0.55, { ...P(fur), at: [s * 0.87, 0.5, 0.84], scale: [1.04, 0.72, 1.04], seg: 10 }); k.ball(0.34, { ...P(fur), at: [s * 1.35, 0.95, -0.5], scale: [1.3, 0.7, 0.5], rot: [0, 0, s * 24], seg: 7 }); k.ball(0.1, { ...P(INK), at: [s * 0.3, -0.3, 2.68], seg: 6 }); }
      });
      // round its neck: the camera it is so proud of
      k.torus(1.3, 0.12, { ...P(INK), at: [10.25, 5.2, -5.1], seg: 16, sides: 5 }); k.box(2.2, 1.4, 1, { ...P(INK), at: [10.25, 3.7, -7], round: 0.2 }); k.cyl(0.52, 0.6, { mat: 'gloss', tint: '#8f97ad', at: [10.25, 4.4, -7.4], rot: [-90, 0, 0], sides: 14 }); k.box(0.7, 0.5, 0.5, { ...P('#d8d0dc'), at: [10.9, 5.1, -7.2] }); k.box(0.35, 6.4, 0.35, { ...P('#c98048'), at: [14.6, 0, -5.2] });
    });
    k.sign({ at: [14.6, 7, -5.5], rot: 200, size: [6.4, 3.4], text: 'SPEED\nCAMEL', font: 'display', fg: '#fff8e6', bg: RED }); k.sign({ at: [14.6, 4.7, -5.5], rot: 200, size: [4, 1], text: 'SAY CHEESE', font: 'display', fg: INK, bg: YELLOW });
  });
  const c = Math.cos(yaw * RAD), s = Math.sin(yaw * RAD), at = (x: number, y: number, z: number): V3 => [b[0] + x * c + z * s, y, b[2] - x * s + z * c], f = at(10.9, 5.35, -7.6);
  k.mover('flash', { solid: false, castShadow: false, motion: (t, pos, q) => { pos.set(f[0], (t % 2.6) < 0.12 ? f[1] : -60, f[2]); q.set(0, 0, 0, 1); }, build: () => { k.ball(0.6, { mat: 'glow', tint: '#ffffff', seg: 8 }); } });
}
