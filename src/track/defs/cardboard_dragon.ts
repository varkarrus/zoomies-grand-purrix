// Cardboard Kingdom, the big idea: the dragon you race through, the fire beside it, the mountains and the moon it guards, and the rocket at its far end.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { arc, BLUE, CREAM, ease, facing, GREEN, INK, lean, mix, ORANGE, paint, patch, pin, PINK, type Pt, PURPLE, RAD, RED, sat, sticker, strut, takes, wayUp, WHITE, X, Y, YELLOW, Z } from './cardboard_set.ts';

const q1 = new Quaternion(), v1 = new Vector3();

/** The floor through the dragon: tongue, throat, neck, heart room, belly, tail. */
export const WAY: Pt[] = [{ p: [-64, 0, -62], w: 7.5 }, { p: [-64, 1.5, -53], w: 7.5 }, { p: [-64, 3, -44], w: 7.5 }, { p: [-64, 3.4, -28], w: 7.5 }, { p: [-64, 3.8, -14], w: 7.5 }, { p: [-64, 4.1, 4], w: 7.5 }, ...arc(-90, 21, 26, 0, -180, 4.4, 4.4, 7.5, 12), ...arc(-147, 21, 31, -180, -135, 4.4, 3, 7.2, 4).slice(1), ...arc(-103.2, -22.8, 31, -135, -180, 3, 2, 7, 4).slice(1)];

/** Inner half-width and height of the body at distance `s` along WAY. */
const HOLLOW: [number, number, number][] = [[18, 9, 11], [48, 8.6, 9.6], [84, 8.6, 9.6], [106, 11.5, 13], [140, 11.5, 13], [158, 8.4, 9.6], [180, 7.8, 8.5], [215, 7.5, 7.5]];
export function hollow(s: number): [number, number] { let i = 0; while (i < HOLLOW.length - 2 && HOLLOW[i + 1][0] < s) i++; const [a, w0, h0] = HOLLOW[i], [b, w1, h1] = HOLLOW[i + 1], t = sat((s - a) / (b - a)), u = t * t * (3 - 2 * t); return [mix(w0, w1, u), mix(h0, h1, u)]; }

/** Up on its back the outside of the bend is wider than the body: a landing stage for whoever comes in on the wind, flying straight at it. */
const stage = (s: number): number => 8.5 * ease((s - 110) / 10) * ease((147 - s) / 11);

const SKIN = ['#4fb064', '#45a35a', '#5abb6b', '#4aa860'], PULP = '#9b8098', T0 = 48.5;
const yawOf = (f: Frame): number => Math.atan2(f.tan.x, f.tan.z) / RAD;
/** From frame coordinates (right, up) to the world. */
const on = (f: Frame, r: number, u: number): V3 => [f.pos.x + f.right.x * r, f.pos.y + u, f.pos.z + f.right.z * r];
/** A frame of card standing round the way: `t` thick, open at the bottom. */
const hoop = (w: number, h: number, t: number, y: number): [number, number][] => [[-w - t, -y], [-w, -y], [-w, h], [w, h], [w, -y], [w + t, -y], [w + t, h + t], [-w - t, h + t]];

/** `back` = one comes in by the tail and out by the mouth: what is there to read faces that way. */
export function dragon(k: TrackKit, back = false): Road {
  const F = G.curve(WAY, { step: 1.5 }), way = k.curve(WAY), i0 = Math.round(T0 / F[1].s), n = Math.floor((way.length - 8 - T0) / F[1].s / 6), at = (i: number): Frame => F[i0 + i * 6], tail = F.slice(i0 + n * 6);
  k.road(WAY.slice(0, 5), { mat: 'tongue', side: 'tongue', thick: 0.5 });
  for (const only of ['collision', 'visual'] as const) k.add(G.sweep(F.slice(i0 - 1), (f) => { const w = Math.max(f.w, hollow(f.s)[0]), y = only === 'visual' && f === F[i0 - 1] ? -0.1 : 0; return [[-w, y], [w, y]]; }, { smooth: true }), { mat: 'gullet', only }); // for the eye it begins below the end of the tongue
  k.add(G.sweep(F.slice(6, F.length - 4), () => [[-0.45, 0.03], [0.45, 0.03]]), paint('#c8485a', [0, 0, 0], { solid: false }));
  const big = (i: number): number => (i & 1 ? 0.95 : 0.7); // every other box is a size larger
  for (let i = 0; i < n; i++) { // box after box after box
    const seg = [0, 3, 6].map((j) => F[i0 + i * 6 + j]);
    k.add(G.sweep(seg, (f) => { const [w, h] = hollow(f.s); return [[w, -0.1], [w, h], [-w, h], [-w, -0.1]]; }), { mat: 'belly' });
    k.add(G.sweep(seg, (f) => { const [w, h] = hollow(f.s), o = w + big(i); return [[-o, -f.pos.y - 0.4], [-o, h + big(i)], [o, h + big(i)], [o, -f.pos.y - 0.4]]; }), { mat: 'scales', tint: SKIN[i % 4] });
  }
  // up on its back the spikes stand close along the outside of the bend, and hold
  const brim = (j: number, s: number): Vector3 => { const f = F[Math.min(F.length - 1, Math.max(0, j))], [a, b] = hollow(f.s); return new Vector3(...on(f, s * (a + (s < 0 ? stage(f.s) : 0)), b + 0.8)); };
  const spike = (f: Frame, s: number, i: number): void => { // along the edge itself, which is not where the way is going while the landing stage narrows
    const j = F.indexOf(f), p = brim(j, s), d = brim(j + 1, s).sub(brim(j - 1, s)).setY(0).normalize(); if (s > 0 && Math.hypot(p.x + 82, p.z - 32) < 9) return; // those who come on the wind fly in here
    k.extrude([[-2.1, 0], [2.1, 0], [0.5, 3.6]], 0.35, paint(i & 1 ? YELLOW : ORANGE, [p.x - s * d.z * 0.42, p.y, p.z + s * d.x * 0.42], { rot: Math.atan2(d.x, d.z) / RAD + 90 }));
  };
  k.add(G.sweep(F.filter((f) => f.s > 96 && f.s < 206), (f) => { const [a, b] = hollow(f.s), o = a + stage(f.s); return [[-o, b + 7], [-o, b + 0.3]]; }), { mat: '', only: 'collision', surf: 'slick' }); k.deco(() => { for (let i = 1; i < n; i++) if (at(i).s > 96 && at(i).s < 206) spike(at(i), -1, i); }); landing(k, F, spike, back);
  const spots: Torch[] = [];
  k.deco(() => {
    for (let i = 0; i <= n; i++) { // parcel tape over every joint, a paper spike on both shoulders, and inside an egg-box rib
      const f = at(i), [w, h] = hollow(f.s), y = f.pos.y, j = i0 + i * 6; k.extrude(hoop(w - 0.35, h - 0.35, i === 0 ? 1.4 : i === n ? big(n - 1) + 0.39 : 0.5, y - 0.1), 0.7, { mat: 'flute', at: [f.pos.x, y, f.pos.z], rot: yawOf(f) });
      if (i > 0 && i < n) { const last = { ...f, s: f.s - 1e-3 }; k.add(G.sweep([F[j - 1], last, f, F[j + 1]], (g) => { const [a, b] = hollow(g.s), t = big(g.s < f.s ? i - 1 : i) + 0.05, o = a + t, q = f.s > 109 && f.s < 148 ? b + 0.3 : b + t; return [[-o, -g.pos.y], [-o, q], [1 - a, q], [1 - a, b + t], [o, b + t], [o, -g.pos.y]]; }), { mat: 'tape', tint: '#dcb987' }); } // pressed down over the step, and under the card of the landing stage
      if (i < n) { const m = F[j + 3]; for (const s of [-1, 1]) spike(m, s, i); if (m.s > 98 && m.s < 206) { const top = (g: Frame, x: number): Vector3 => g.pos.clone().addScaledVector(g.right, x).addScaledVector(g.up, hollow(g.s)[1] + big(i) + 0.03); for (const [q, u, v] of [[0, 0.34, 1], [3, 0, 0.66]]) { const c = (x: number, t: number): V3 => top(F[j + q], x).lerp(top(F[j + q + 3], x), t).toArray() as V3; k.quad(c(-0.35, u), c(0.35, u), c(0.35, v), c(-0.35, v), { mat: 'tape' }); } } }
      ribs(k, f, w, h, i < n - 1);
      if (i % 3 === 1) { const s = i % 2 ? 1 : -1; spots.push({ at: on(f, s * (w - 0.7), 6.6), d: f.right.clone().multiplyScalar(-s * 0.62).addScaledVector(f.tan, 0.75).add(v1.set(0, -0.34, 0)).normalize(), side: f.right.clone() }); }
    }
  });
  torches(k, spots, way); face(k, back); heart(k); swallowed(k, way, back); bruises(k, way); limbs(k);
  // out through the back door
  const e = tail[0], h = hollow(e.s)[1]; const x = F[i0 + n * 6 - 5]; k.sign({ at: on(x, 0, hollow(x.s)[1] - 1.7), rot: yawOf(x) + (back ? 0 : 180), size: [9, 2.8], text: back ? 'NOT a way in' : 'EGZIT', icon: back ? undefined : 'arrowU', font: 'hand', fg: WHITE, bg: back ? RED : '#2f9a55', glow: 0.7 });
  for (let i = 0; i < 2; i++) k.mover(`crepe${i}`, { solid: false, motion: (t, p, q) => { p.set(e.pos.x + e.tan.x * (0.6 + i * 0.5), e.pos.y + h - 0.2, e.pos.z + e.tan.z * (0.6 + i * 0.5)); q.setFromAxisAngle(Z, 0).setFromAxisAngle(e.right, 0.18 * Math.sin(t * 2.2 + i * 1.7)); }, build: () => { for (let j = 0; j < 8; j++) { const x = (j - 3.5) * 1.8 + i * 0.8; k.box(1.1, 3.6 + ((j * 3 + i) % 3) * 0.5, 0.06, paint([PINK, YELLOW, ORANGE, RED][(j + i) % 4], [e.right.x * x, -3.9, e.right.z * x], { rot: yawOf(e) })); } } });
  k.sign({ at: [-146.5, 6.6, -16.5], rot: 180, size: [9, 4], text: 'sorry about\nthe smell', font: 'hand', fg: INK, bg: CREAM, border: INK, double: true }); strut(k, [-146.5, -0.4, -16.5], [-146.5, 4.9, -16.5]);
  return way;
}

function landing(k: TrackKit, F: Frame[], spike: (f: Frame, s: number, i: number) => void, back: boolean): void {
  const E = F.filter((f) => f.s > 110.5 && f.s < 146.5), m = E[Math.floor(E.length * 0.44)], [w, h] = hollow(m.s);
  k.add(G.sweep(E, (f) => { const [a, b] = hollow(f.s), o = a + stage(f.s) + 0.3; return [[-a + 1, b + 0.5], [-o, b + 0.5], [-o, b + 1], [-a + 1, b + 1]]; }), { mat: 'card' });
  k.deco(() => { E.forEach((f, i) => { const o = stage(f.s); if (i % 4 === 2 && o > 2) strut(k, on(f, -w - 0.9, h - 7), on(f, -w - o + 0.6, h + 0.5), 1.1, 0.5); if (i % 3 === 1 && o > 5) spike(f, -1, i); }); });
  k.sign({ at: on(m, -w - 3.9, h + 1.06), rot: [-90, yawOf(m), 0], size: [9, 9], text: 'H', font: 'hand', fg: WHITE, bg: RED, border: WHITE, shape: 'circle' });
  const e = on(m, -w - stage(m.s) - 0.6, h + 6); k.sign({ at: e, rot: yawOf(m) - 90, size: [13, 4], text: back ? 'JUMP SOON' : 'LAND HEER', icon: back ? undefined : 'arrowR', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); for (const s of [-1, 1]) strut(k, [e[0] + m.tan.x * s * 4, e[1] - 6, e[2] + m.tan.z * s * 4 + 0.3], [e[0] + m.tan.x * s * 4, e[1] + 1.4, e[2] + m.tan.z * s * 4 + 0.3], 0.8, 0.4);
}

/** Half an egg box, bent up one wall, over the ceiling and down the other. */
function ribs(k: TrackKit, f: Frame, w: number, h: number, over: boolean): void {
  k.prop('egg', () => { k.cyl(1.25, 1.35, { mat: 'paint', tint: PULP, r2: 0.75, sides: 8, flat: true }); });
  const L = f.right, U = new Vector3(0, 1, 0), put = (r: number, u: number, d: Vector3): void => { k.place('egg', { at: on(f, r, u), rot: facing(f.tan, d), solid: false }); };
  for (const s of [-1, 1]) for (let y = h - 1.6; y > 2.4; y -= 2.6) put(s * (w - 0.3), y, L.clone().multiplyScalar(-s)); const m = Math.floor((w * 2 - 2.6) / 2.6); if (over) for (let j = 0; j <= m; j++) put((j - m / 2) * 2.6, h - 0.3, U.clone().negate());
}

interface Torch { at: V3; d: Vector3; side: Vector3 }
/** Torchlight: pocket torches on bits of string. They swing, all together, in six poses. */
function torches(k: TrackKit, spots: Torch[], way: Road): void {
  takes(k, 'torch', 6, (t) => ((Math.floor(t * 6) % 6) + 6) % 6, (i) => {
    const a = (i / 6) * Math.PI * 2;
    // butterflies. Everybody has them now and then
    for (let j = 0; j < 9; j++) { const f = way.at(84 + j * 7.5), b = a * (j & 1 ? 1 : -1) + j * 2.1, [x, y, z] = on(f, (j % 3 - 1) * 5.6 + 1.6 * Math.cos(b), 6.6 + (j % 4) * 0.7 + 0.7 * Math.sin(b * 2)), fold = 20 + 40 * ((i + j) & 1); k.group({ at: [x, y, z], rot: [-20, b / RAD + 180, 0], scale: 0.62 }, () => { for (const s of [-1, 1]) k.group({ rot: [0, 0, s * fold] }, () => { k.extrude([[0, -0.4], [s * 1.5, -1.5], [s * 2, -0.4], [s * 0.7, 0], [s * 2.5, 0.6], [s * 2.2, 1.9], [s * 0.9, 1.5], [0, 0.5]], 0.08, paint(['#7fd0ff', YELLOW, '#ff9ad0', WHITE][j % 4], [0, 0, 0], { rot: [-90, 0, 0] })); }); k.box(0.22, 0.22, 2, paint(INK, [0, 0, 0])); }); }
    for (const { at, d, side } of spots) k.group({ at, rot: lean(d.clone().addScaledVector(side, 0.13 * Math.sin(a)).add(v1.set(0, 0.06 * Math.cos(a), 0)).normalize()) }, () => {
      k.cyl(0.6, 2.6, paint(BLUE, [0, 0, 0], { sides: 10 })); k.cyl(0.65, 1.2, { mat: 'paint', tint: YELLOW, r2: 1.15, sides: 12, at: [0, 2.6, 0] }); k.cyl(1, 0.1, { mat: 'lamp', at: [0, 3.78, 0], sides: 12 }); k.cyl(1, 9, { mat: 'beam', r2: 3.4, sides: 16, open: true, at: [0, 3.85, 0] });
    });
  });
  for (const { at, d } of spots) k.light([at[0] + d.x * 6, at[1] + d.y * 6, at[2] + d.z * 6], '#ffb765', { intensity: 1.5, radius: 20 });
}

/** The front end. The jaw is hinged at the throat, and the snout hangs down a little, so that whoever comes up the road looks the beast in the eye. */
const HINGE = new Vector3(-64, 13.4, -14.5), NECK = new Vector3(0, 0, -13.4), DROOP = 8, SNOUT = new Quaternion().setFromAxisAngle(X, -DROOP * RAD);
/** Shut for a while (one wants to see the face), then a yawn, a wobble, and snap. Nobody has ever been bitten, it only looks like it. */
const chew = (t: number): number => { const u = ((t / 3.6) % 1 + 1) % 1; return u < 0.48 ? -0.02 + 0.015 * Math.sin(u * 26) : u < 0.58 ? mix(-0.02, 0.5, ease((u - 0.48) / 0.1)) : u < 0.86 ? 0.5 + 0.02 * Math.sin(u * 150) : u < 0.91 ? mix(0.5, -0.07, ((u - 0.86) / 0.05) ** 2) : -0.05 + 0.05 * Math.sin((u - 0.91) * 70) * (1 - u) * 9; };
/** Googly eyes, one bigger than the other: [x, radius] on the end of the snout, and how high. */
const EYES: [number, number][] = [[-5.1, 3.7], [5, 4.5]], EY = 5.6, EZ = -20.4;
function face(k: TrackKit, back: boolean): void {
  const skin = SKIN[0], tooth = (x: number, y: number, z: number, s: number, h = 3): void => { k.cone(Math.min(1.15, h * 0.45), h, paint(WHITE, [x, y, z], { rot: s < 0 ? [180, 0, 0] : 0, sides: 6, flat: true })); };
  k.box(21.6, 2.6, 32, { mat: 'scales', tint: skin, at: [-64, 0, -30] }); for (const s of [-1, 1]) { k.box(1.6, 5.2, 32, { mat: 'scales', only: 'collision', at: [-64 + s * 10, 0, -30] }); k.box(1.6, 2.6, 32, { mat: 'scales', tint: skin, at: [-64 + s * 10, 2.6, -30], uvAt: [0, 2.6], only: 'visual' }); /* drawn on top of the floor: their sides are flush */ k.deco(() => { for (let z = -44; z < -18; z += 4.2) tooth(-64 + s * 10, 5.2, z, 1, 2.6); }); }
  // the jaw itself stops nobody (it would trap people when it snaps); a slanted ceiling that stands still leads whoever uses a spring in here down into the throat
  k.group({ at: HINGE.toArray() as V3, rot: [14, 0, 0] }, () => { k.box(19, 0.6, 21, { mat: 'scales', only: 'collision', surf: 'slick', at: [0, -0.7, -10.5] }); });
  const disc = (r: number, d: number, tint: string, x: number, y: number, z: number): void => { k.cyl(r, d, paint(tint, [x, y, z], { rot: [90, 0, 0], sides: 26 })); }, snout = (fn: () => void): void => k.group({ at: NECK.toArray() as V3, rot: [-DROOP, 0, 0] }, fn);
  k.mover('jaw', { solid: false, motion: (t, p, q) => { p.copy(HINGE); q.setFromAxisAngle(X, chew(t)); }, build: () => {
    // skull: a crate, horns out of the party drawer, a crest
    k.box(23, 10, 14, { mat: 'scales', tint: SKIN[1], at: [0, -0.4, -7] }); k.box(22, 0.3, 13.4, { mat: 'palate', at: [0, -0.62, -7.2] }); for (let z = -3; z > -13; z -= 3) k.box(17, 0.4, 1.2, paint('#9c3348', [0, -0.85, z]));
    for (const s of [-1, 1]) k.group({ at: [s * 8.2, 9.4, -6], rot: [24, 0, -s * 24] }, () => { k.cone(3.1, 11.5, { mat: 'gift', sides: 14 }); k.torus(3, 0.4, { mat: 'cotton', at: [0, 0.3, 0], seg: 12, sides: 5 }); k.ball(1.4, { mat: 'cotton', tint: PINK, at: [0, 11.8, 0], seg: 8 }); });
    for (let i = 0; i < 4; i++) k.extrude([[-2, 0], [2, 0], [1.2, 5 - i * 0.5]], 0.35, paint(i & 1 ? YELLOW : ORANGE, [0, 9.5, -12 + i * 3.4], { rot: 90 }));
    sticker(k, [11.75, 4.6, -6.6], [0, 90, 10], 3.6, '99 p', YELLOW, RED);
    snout(() => {
      k.box(19.6, 5.8, 20, { mat: 'scales', tint: skin, at: [0, -0.4, -10] }); k.box(20, 5.95, 1.7, { mat: 'tape', tint: '#dcb987', at: [0, -0.45, -0.8] }); k.box(18.6, 0.3, 19.2, { mat: 'palate', at: [0, -0.62, -10] }); k.sign({ at: [0, -0.96, -10.4], rot: [90, 180, 0], size: [16.5, 11], text: 'RAAAR!\n(sory)', font: 'hand', fg: '#ffe9c4' });
      k.sign({ at: [9.9, 2.4, -11.4], rot: 90, size: [9, 3.4], text: 'FRAGIL', icon: 'arrowU', font: 'hand', fg: RED, bg: CREAM, border: RED }); wayUp(k, [-9.9, 2.4, -10], -90, 90, 4);
      for (const s of [-1, 1]) { for (let z = -3; z > -18; z -= 3.4) tooth(s * 9, -0.3, z, -1); tooth(s * 7.8, -0.3, -19.4, -1, 3.4); tooth(s * 4.9, -0.3, -19.6, -1, 2.3); tooth(s * 2, -0.3, -19.6, -1, s > 0 ? 1.8 : 0.9); }
      // a nose with cotton wool in it
      k.box(7.6, 3.3, 4.6, { mat: 'scales', tint: SKIN[2], at: [0, -0.2, -22.2] }); for (const s of [-1, 1]) { k.torus(1.05, 0.34, paint(SKIN[1], [s * 1.95, 1.7, -24.6], { rot: [90, 0, 0], seg: 14, sides: 6 })); disc(1, 0.2, '#1d3324', s * 1.95, 1.7, -24.62); for (const [x, y, z, r] of [[3.2, 1.5, -25.6, 0.9], [5.2, 1, -26, 1.3], [7.9, 0.9, -25.6, 1.7], [11, 1.9, -24.8, 2.1], [13.7, 4.2, -23.8, 2.5]]) k.ball(r, { mat: 'cotton', at: [s * x, y, z], seg: 7 }); }
      // one eye wide open under a raised brow, the other not so sure about you
      for (const [x, r] of EYES) { disc(r + 0.42, 0.9, INK, x, EY, EZ); disc(r, 0.9, WHITE, x, EY, EZ - 0.25); k.box(1.6, EY - 3, 0.8, { mat: 'stick', at: [x, 3, EZ + 1.2] }); }
      const [x, r] = EYES[0], R = r + 0.5; k.extrude([...Array.from({ length: 11 }, (_, i): [number, number] => { const a = (12 + i * 15.6) * RAD; return [Math.cos(a) * R, Math.sin(a) * R]; })], 0.7, { mat: 'scales', tint: SKIN[3], at: [x, EY, EZ - 0.6], rot: [0, 0, 11] });
      strut(k, [x - 4.6, EY + 3.4, EZ - 1], [x + 3.8, EY + 1.5, EZ - 1], 1.5, 0.5); strut(k, [1.4, EY + 4.3, EZ - 0.8], [9.4, EY + 5.7, EZ - 0.8], 1.5, 0.5);
    });
  } });
  EYES.forEach(([x, r], i) => k.mover(`pupil${i}`, { solid: false, motion: (t, p, q) => { const b = -Math.PI / 2 + 1.1 * Math.sin(t * 3.49 + i * 1.9) + 0.5 * Math.sin(t * 9.4 + i * 1.9), o = r * 0.42; q1.setFromAxisAngle(X, chew(t)); q.copy(q1).multiply(SNOUT); p.set(x + Math.cos(b) * o, EY + Math.sin(b) * o, EZ - 0.5).applyQuaternion(SNOUT).add(NECK).applyQuaternion(q1).add(HINGE); }, build: () => { disc(r * 0.54, 0.35, INK, 0, 0, 0); disc(r * 0.17, 0.2, WHITE, -r * 0.18, r * 0.2, -0.15); } }));
  k.mover('blink', { solid: false, motion: (t, p, q) => { const u = ((t / 4.7) % 1 + 1) % 1; if (u < 0.05 || (u > 0.09 && u < 0.125)) { p.copy(HINGE); q.setFromAxisAngle(X, chew(t)); } else p.set(0, -900, 0); }, build: () => snout(() => { for (const [x, r] of EYES) { k.cyl(r + 0.5, 0.3, { mat: 'scales', tint: SKIN[3], at: [x, EY, EZ - 1.2], rot: [90, 0, 0], sides: 26 }); k.box(r * 1.9, 0.35, 0.2, paint(INK, [x, EY - r * 0.35, EZ - 1.3])); } }) });
  k.mover('uvula', { solid: false, motion: (t, p, q) => { p.set(-64, 13.2, -8); q.setFromAxisAngle(Z, 0.5 * Math.sin(t * 2.6)); }, build: () => { k.cyl(0.3, 2.2, { mat: 'tongue', at: [0, -2.2, 0], sides: 6 }); k.ball(1.25, { mat: 'tongue', at: [0, -3, 0], seg: 9, squash: 1.25 }); } });
  k.deco(() => { // a collar of coloured paper: every leaf starts where the neck ends, or one would see it inside
    for (let i = 0; i < (back ? 6 : 13); i++) { // the other way round one flies past here, so that side of the mane has been packed
      const a = -18 + i * 18, s = a > 130 ? 0.62 : 1, c = Math.abs(Math.cos(a * RAD)), h = Math.sin(a * RAD), r = Math.min((10.1 + 3.4 * s * Math.abs(h)) / Math.max(c, 0.05), h > 0.05 ? (4.9 + 3.4 * s * c) / h : 99) / s, tip = Math.max(21.5 - (i % 2) * 2, r + 6);
      k.group({ at: [-64, 9, -13 + (i % (back ? 3 : 2)) * 0.5], rot: [0, 0, a - 90], scale: s }, () => { k.extrude([[-3.4, r], [3.4, r], [2.2, (r + tip) / 2 + 1], [0, tip], [-2.2, (r + tip) / 2 + 1]], 0.25, paint([ORANGE, YELLOW, RED][i % 3], [0, 0, 0])); k.box(0.5, tip - r - 2, 0.35, { mat: 'stick', at: [0, r + 0.3, 0.25] }); });
    }
  });
  k.sign({ at: [-46.4, 7.7, -64], rot: 196, size: [11, 6], text: 'DRAGIN\n(freindly)', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); { const z = back ? -64.5 : -63.6; strut(k, [-46.4, -0.4, z], [-46.4, 10.4, z]); } k.sign({ at: [-46.4, 3.4, -63.95], rot: 196, size: [8, 2], text: 'go in the mowth', font: 'hand', fg: RED, bg: WHITE, border: INK }); k.sign({ at: [-46.4, 1.2, -63.95], rot: 196, size: [9.4, 1.9], text: 'the flor is LARVA', font: 'hand', fg: '#ffe27a', bg: RED, border: INK });
}

/** A heart of red tissue paper on drinking straws. Lub, dub. */
function heart(k: TrackKit): void {
  const beat = (t: number): number => { const u = ((t / 1.05) % 1 + 1) % 1; return u < 0.1 ? 2 : u < 0.2 ? 1 : u < 0.32 ? 2 : u < 0.42 ? 1 : 0; };
  takes(k, 'heart', 3, beat, (i) => k.group({ at: [-65.8, 11.8, 46.4], rot: 200, scale: 1.3 + i * 0.22 }, () => { const m = { mat: 'tissue', tint: '#c20d1e' }; for (const s of [-1, 1]) { k.ball(2.25, { ...m, at: [s * 1.6, 1.2, 0], seg: 7 }); k.ball(1.2, { ...m, tint: '#e2323a', at: [s * 1.9, 1.7, 1.3], seg: 5 }); } k.cyl(3.1, 4.6, { ...m, at: [0, 1, 0], rot: [180, 0, 0], r2: 0, sides: 7, flat: true }); }));
  k.deco(() => { for (const [a, b] of [[[-68, 13.8, 45.6], [-70, 17.6, 43]], [[-65.6, 13.8, 45.4], [-62, 17.6, 42.4]], [[-66.8, 14.2, 46], [-66.5, 17.6, 48]]] as [V3, V3][]) k.add(G.tube([a, [(a[0] + b[0]) / 2, a[1] + 2.6, (a[2] + b[2]) / 2], b], 0.42, { sides: 7 }), { mat: 'stripes' }); });
  k.light([-68, 10.5, 41], '#ff5a48', { intensity: 2.1, radius: 34, flicker: 'pulse' });
}

/** What was on the menu: along the walls of the heart room, and on strings behind it. */
function swallowed(k: TrackKit, way: Road, back: boolean): void {
  k.sign({ at: [-91.2, 9.4, 58], rot: 180, size: [10.4, 7.4], text: 'MY HOMWORK\n1+1 = 11\n2+2 = 22', font: 'hand', fg: BLUE, bg: WHITE, border: '#c9b48c' });
  k.sign({ at: [-104.1, 10.6, 55.2], rot: 157, size: [10, 4], text: 'sory miss', font: 'hand', fg: RED, bg: CREAM, border: INK });
  // overhead, as on any good motorway
  for (const [s, text, w, icon] of [[70, 'LUNGS', 8, 'arrowU'], [96, 'STUMAK (no swiming)', 15, undefined], [150, 'BOTTUM', 9, 'arrowU']] as [number, string, number, 'arrowU' | undefined][]) { const f = way.at(s), h = hollow(f.s)[1]; k.sign({ at: on(f, 0, h - 1.75), rot: yawOf(f) + (back ? 0 : 180), size: [w, 2.4], text, icon, font: 'hand', fg: CREAM, bg: '#2d4a86', border: CREAM }); }
  // the bus that never came
  { const f = way.at(99.5), [x, y, z] = on(f, -10.4, 0); k.group({ at: [x, y, z], rot: [0, yawOf(f) + 7, 4], scale: 0.62 }, () => k.deco(() => { k.box(8, 5, 17, { mat: 'match' }); k.box(8.1, 0.4, 17.1, paint(CREAM, [0, 2.3, 0])); for (const q of [-5, 5]) { k.cyl(1.4, 8.6, paint('#4a4038', [-4.3, 1, q], { rot: [0, 0, -90], sides: 12 })); k.cyl(0.6, 8.8, paint(YELLOW, [-4.4, 1, q], { rot: [0, 0, -90], sides: 8 })); } for (let i = 0; i < 4; i++) k.box(0.2, 1.5, 2.6, paint('#bfe4f0', [-4, 3, -5.6 + i * 3.7])); k.box(5, 1.6, 0.2, paint('#bfe4f0', [0, 3, -8.5])); })); const g = on(f, -7.72, 1.05); k.sign({ at: g, rot: yawOf(f) + 97 - 180, size: [4.3, 1.1], text: 'BUS No 2', font: 'hand', fg: WHITE }); }
  // somebody has moved in
  { const f = way.at(139.5), [x, y, z] = on(f, -9.2, 0); k.group({ at: [x, y, z], rot: yawOf(f) + 118 }, () => k.deco(() => { k.prism(4.6, 3.6, 4.6, { mat: 'sheet', tint: '#ffb35c', at: [0, 0, -0.6] }); k.extrude([[-1, 0], [1, 0], [0, 2.4]], 0.06, paint('#5a2c40', [0, 0, 1.76])); k.cyl(0.7, 0.25, paint(INK, [2.9, 0, 2.6], { sides: 8 })); for (let i = 0; i < 3; i++) k.extrude([[-0.4, 0], [0.4, 0], [0.1, 1.5 - i * 0.3]], 0.05, { mat: 'tissue', tint: i ? '#ff8a1c' : '#ffc624', at: [2.9, 0.2, 2.6], rot: i * 60 }); })); const p = on(f, -8, 0); k.spectator([p[0], p[1], p[2]], yawOf(f) + 160, { coat: 4, pose: 'sit' }); k.sign({ at: on(f, -hollow(f.s)[0] + 0.3, 6.4), rot: yawOf(f) + 90, size: [8.6, 4.2], text: 'liveing here now.\nits warm', font: 'hand', fg: INK, bg: '#ffe27a', border: INK }); }
  // a clock that still goes, so you can hear this dragon coming; and the shoe that is missing from the shoe box
  const hang = (name: string, s: number, side: number, drop: number, beat: number, build: () => void): void => { const f = way.at(s), g = way.at(s + (back ? 22 : -22)), [x, y, z] = on(f, side, hollow(s)[1]), yaw = Math.atan2(g.pos.x - x, g.pos.z - z); k.mover(name, { solid: false, motion: (t, p, q) => { p.set(x, y, z); q.setFromAxisAngle(Y, yaw).multiply(q1.setFromAxisAngle(Z, 0.17 * Math.sin(t * beat))); }, build: () => { k.cyl(0.07, drop, paint(CREAM, [0, -drop, 0], { sides: 4 })); k.group({ at: [0, -drop, 0] }, build); } }); };
  hang('clock', 145, -6.2, 1.8, Math.PI * 2, () => H.alarmClock(k, [0, -4.6, 0], { scale: 2, color: '#3d8fdc' }));
  hang('pin', 118, 4.6, 1.4, 1.9, () => { k.group({ at: [0, -5.6, 0], scale: 1.9 }, () => pin(k)); k.sign({ at: [3.4, -0.9, 0.6], size: [3.6, 1.9], text: 'help', font: 'hand', fg: INK, bg: WHITE, border: INK, shape: 'cloud' }); }); // the tenth
  hang('shoe', 181, 4.4, 0.6, 2.3, () => { k.extrude([[-2.7, -4.6], [3.6, -4.6], [3.8, -3.6], [2.7, -2.6], [0.9, -2.1], [0.2, 0], [-2.7, 0]], 2.4, { mat: 'match', at: [0, 0, 0] }); k.box(6.8, 0.6, 2.8, paint(WHITE, [0.5, -5, 0])); for (const [x, y] of [[0.3, -0.7], [0.8, -1.5], [1.7, -2.1]]) k.box(1.3, 0.24, 2.6, paint(WHITE, [x, y, 0], { rot: [0, 0, -40] })); k.sign({ at: [-0.5, -3.3, 1.26], size: [3.8, 1.9], text: 'Rite', font: 'hand', fg: CREAM }); });
}

/** What a dragon goes through: a plaster on the tail, stitches, and stickers from the shop. */
function bruises(k: TrackKit, way: Road): void {
  const side = (s: number, d: number, y: number, fn: () => void): void => { const f = way.at(s), w = hollow(f.s)[0] + 1.12, p = on(f, d * w, 0); k.group({ at: [p[0], y, p[2]], rot: yawOf(f) - d * 90 }, () => k.deco(fn)); };
  const plaster = (l: number, roll: number, z = 0): void => k.group({ at: [0, 0, z], rot: [0, 0, roll] }, () => { k.add(G.roundBox(l, 3.2, 0.3, 0.14, 1), paint('#f2c496', [0, -1.6, 0])); k.box(l * 0.3, 2.5, 0.3, paint('#fbe3c4', [0, -1.25, 0.06])); for (const x of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) k.cyl(0.16, 0.1, paint('#c58f62', [x * (l * 0.24 + i * 0.75), j * 1.1 - 0.55, 0.12], { rot: [90, 0, 0], sides: 6 })); });
  side(206, -1, 6.4, () => { plaster(9.6, 34); plaster(9.6, -34, 0.12); }); side(177, 1, 7, () => plaster(8, 18)); side(69, -1, 9, () => plaster(8, -12));
  side(120, -1, 9.4, () => { k.sign({ at: [0, 0, 0.1], size: [10, 6], text: 'DRAGIN\nbox 9 of 31', font: 'hand', fg: INK, bg: CREAM, border: INK }); }); side(97, -1, 8, () => { for (let i = 0; i < 6; i++) k.box(0.24, 1.9, 0.14, paint(INK, [i * 1.15 - 3, (i & 1) * 0.3 - 0.8, 0.05], { rot: [0, 0, i & 1 ? 12 : -9] })); k.box(8, 0.22, 0.14, paint(INK, [-0.2, 0.2, 0.05])); });
}

/** Feet of kitchen roll, and wings that are only for show. */
function limbs(k: TrackKit): void {
  // the left front paw is stretched out beside the chin, so that nobody runs past the mouth
  k.wedge(21, 3, 16, { mat: 'scales', tint: SKIN[0], h0: 0.35, at: [-62.9, -0.4, -54] }); k.cyl(3.4, 8, { mat: 'card', at: [-51, -0.4, -5], sides: 14 }); k.box(4.8, 3.2, 38, { mat: 'scales', tint: SKIN[2], at: [-51, -0.4, -26], surf: 'slick' });
  k.group({ at: [-50.6, -0.4, -52.5], rot: 168 }, () => { k.box(6.4, 3.4, 14, { mat: 'scales', tint: SKIN[1], surf: 'slick' }); for (const c of [-2.1, 0, 2.1]) k.cone(1, 2.8, paint(WHITE, [c, 1, 7], { rot: [80, 0, 0], sides: 6, solid: false })); });
  for (const [x, z, r] of [[-49.4, 30, 160], [-129.5, 12, 200], [-131, 32, 190]]) k.group({ at: [x, -0.4, z], rot: r }, () => { k.cyl(3.4, 8, { mat: 'card', sides: 14 }); k.box(7.6, 3, 9, { mat: 'scales', tint: SKIN[2], at: [0, 0, 2.6] }); for (const c of [-2.5, 0, 2.5]) k.cone(1, 2.8, paint(WHITE, [c, 1, 6.9], { rot: [80, 0, 0], sides: 6, solid: false })); });
  const W: [number, number][] = [[0, 0], [4, 8], [13, 15.5], [28, 20], [26, 12.5], [20.6, 12.2], [18.6, 5], [12.6, 6.4], [10.4, 0.4], [4.6, 1.8]];
  for (const s of [-1, 1]) k.mover(s > 0 ? 'wingL' : 'wingR', { solid: false, motion: (t, p, q) => { p.set(-90 + s * 35, 13.5, 24); q.setFromAxisAngle(Z, s * (0.12 + 0.24 * Math.sin(t * 1.9))).multiply(q1.setFromAxisAngle(X, 0.12)); }, build: () => { k.extrude(W.map(([x, y]) => [x * s, y]), 0.22, paint(ORANGE, [0, 0, 0])); for (const [x, y] of [[27.6, 19.6], [20.2, 12], [12.4, 6.2]]) strut(k, [0, 0.4, -0.3], [x * s, y, -0.3], 0.8, 0.3); } });
}

// ------------------------------------------------------------------------------------------------------ fire, mountains, moon

/** The fire is orange tissue paper on a row of fans, and the draught is real: glide into it and land on the dragon's back. Whoever misses is thrown up again. */
export const FIRE = { x: -81, z0: -57, z1: 4 };
/** `back` = the fans have been turned round: they carry whoever comes off the neck out towards the pond, and nobody is thrown back up out of them. */
export function fire(k: TrackKit, back = false): void {
  const { x, z0, z1 } = FIRE; k.road([...arc(-101, -91, 20, 90, 0, 0.02, 0.02, 5, 5), { p: [x, 0.02, -78], w: 5 }, { p: [x, 0.02, -66], w: 5 }], { mat: 'road', side: 'flute', thick: 0.32 }); k.sweep([{ p: [x, 0, -66] }, { p: [x, 0, z0] }], (f) => { const h = 0.02 + 0.265 * f.s; return [[-5 - h, -0.4], [-5, h], [5, h], [5 + h, -0.4]]; }, { mat: 'card', surf: 'ramp', step: 3, caps: true });
  const floor = back ? ('kill' as const) : ({ type: 'bounce', power: 34 } as const); k.box(12.6, 1, z1 - z0, paint('#5b6b86', [x - 0.6, -0.4, (z0 + z1) / 2], { surf: floor }));
  if (!back) k.box(27, 1.6, 30, { mat: 'sponge', at: [x - 6.5, -0.4, 19], surf: { type: 'bounce', power: 48 } }); // the sponge: no way out of this corner but up
  k.zone('wind', [x, 17, -26], [11, 34, 66], back ? { dir: [0, 20, -20], power: 5 } : { dir: [0, 95, 16], power: 11.5 });
  for (let i = 0; i < 5; i++) { const z = z0 + 6.6 + i * 12; k.deco(() => { k.torus(5.2, 0.35, paint('#dfe6ef', [x, 0.75, z], { seg: 20, sides: 6 })); k.torus(2.8, 0.2, paint('#dfe6ef', [x, 0.75, z], { seg: 16, sides: 5 })); for (const r of [0, 45, 90, 135]) k.box(10.4, 0.2, 0.2, paint('#dfe6ef', [x, 0.7, z], { rot: r })); }); k.mover(`fan${i}`, { solid: false, motion: (t, p, q) => { p.set(x, 0.64, z); q.setFromAxisAngle(v1.set(0, 1, 0), -t * (17 + i)); }, build: () => { for (let j = 0; j < 4; j++) k.box(4.6, 0.06, 1.7, paint('#8fd0e8', [Math.cos(j * 1.571) * 2.5, 0, -Math.sin(j * 1.571) * 2.5], { rot: j * 90 })); } }); }
  const L: [number, number][][] = [[[-1.5, 0], [1.5, 0], [1.9, 2.6], [0.9, 4.4], [1.5, 6.6], [0.1, 9.6], [-0.7, 6.4], [-2, 4.6], [-1.1, 2.4]], [[-1.5, 0], [1.5, 0], [1, 2.4], [2, 4.6], [0.6, 6.2], [0.5, 9], [-1.2, 6.6], [-0.8, 4.4], [-2, 2.4]], [[-1.5, 0], [1.5, 0], [1.7, 3], [0.4, 5], [0.9, 7.2], [-0.8, 10.4], [-1, 6.8], [-1.9, 5], [-1.3, 2.6]]];
  takes(k, 'fire', 3, (t) => ((Math.floor(t * 9) % 3) + 3) % 3, (i) => { for (let j = 0; j < 26; j++) { const h = (j * 7919 + i * 31) % 13, px = x - 4.4 + ((j * 5) % 9) * 1.1, pz = z0 + 2.4 + j * 2.24; k.extrude(L[(i + j) % 3], 0.05, { mat: 'tissue', tint: ['#ff8a1c', '#ffc624', '#ff3f1c'][(j + (h & 1)) % 3], at: [px, 0.8, pz], rot: j * 53 + i * 9, scale: 0.55 + h * 0.035 }); } });
  k.light([x, 5, -44], '#ff9a3c', { intensity: 1.3, radius: 22, flicker: 'candle' }); k.light([x, 5, -14], '#ff9a3c', { intensity: 1.3, radius: 22, flicker: 'candle' });
  k.sign({ at: [-90.5, 5.6, -67], rot: 170, size: [9.4, 5], text: back ? 'wind for sale\n(all of it)' : 'OR FLY!\n(hold the wind)', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); strut(k, [-90.5, -0.4, -67], [-90.5, 3.4, -67]); k.sign({ at: [x - 0.6, 0.3, z0 - 0.06], rot: 180, size: [11, 1], text: 'DANGR FIRE (tishoo)', font: 'hand', fg: WHITE });
  // the little one is still learning
  const px = back ? -58.2 : -68.6; // out of the way of whoever jumps
  k.group({ at: [px, 14.6, -5], rot: -128, scale: 0.85 }, () => { k.box(4.4, 4, 4.4, { mat: 'scales', tint: SKIN[2] }); k.box(3.8, 3, 4.6, { mat: 'scales', tint: SKIN[0], at: [0, 3.8, 1.6] }); k.box(3, 0.7, 3.4, { mat: 'tongue', at: [0, 3.2, 2.8], solid: false }); for (const s of [-1, 1]) { k.cyl(1.1, 0.4, paint(WHITE, [s * 1.1, 6.9, 3], { rot: [90, 0, 0], sides: 14, solid: false })); k.cyl(0.55, 0.3, paint(INK, [s * 1.1 + 0.2, 6.7, 3.3], { rot: [90, 0, 0], sides: 10, solid: false })); k.extrude([[0, 0], [s * 3.4, 3.4], [s * 2.8, 0.6], [s * 1.4, -0.8]], 0.15, paint(YELLOW, [s * 2.1, 2.4, -0.6], { solid: false })); } });
  takes(k, 'spark', 2, (t) => { const u = ((t / 2.6) % 1 + 1) % 1; return u < 0.45 ? Math.floor(t * 9) & 1 : -1; }, (i) => { const d = new Vector3(Math.sin(-128 * RAD), -0.35, Math.cos(-128 * RAD)); k.extrude(L[i], 0.05, { mat: 'tissue', tint: '#ff8a1c', at: [px + d.x * 3.6, 17.4, -5 + d.z * 3.6], rot: lean(d), scale: 0.5 }); });
}

/** Everybody knows what the floor is. Whoever falls off the dragon is fished out at once and spared the long way round it. */
export function lava(k: TrackKit): void {
  patch(k, [[-53, -47], [-46.5, -42], [-44.5, -30], [-46, -17], [-43.5, -4], [-45, 10], [-42.5, 24], [-44.5, 38], [-49, 48.5], [-58, 51.5], [-67, 51.5], [-75, 57], [-84, 64], [-97, 66], [-111, 64], [-119, 57.5], [-123, 49.5], [-131, 47.5], [-139.5, 43], [-141, 33], [-142.5, 20], [-142, 6], [-143, -8], [-143.6, -24.3], [-124, -24.3], [-121.6, -30], [-121, -38], [-115, -45], [-104, -47], [-100.5, -56], [-89, -58], [-87, -50], [-75, -47]], 'lava', { solid: true, at: [0, -0.3, 0] });
  // spelling matters
  k.sign({ at: [-100.6, 6, -25], rot: 12, size: [9, 5.4], text: 'LARVA\n(dont tuch)', font: 'hand', fg: RED, bg: '#ffe27a', border: INK, double: true }); strut(k, [-100.6, -0.4, -25], [-100.6, 3.6, -25]);
  takes(k, 'larva', 4, (t) => Math.floor(t * 5) & 3, (i) => k.group({ at: [-111, 0, -37], rot: 62 }, () => {
    for (let j = 0; j < 8; j++) { const y = 1.5 + 0.95 * Math.sin(j * 1.25 - i * Math.PI / 2), z = 7.4 - j * 2.3; k.ball(j ? 1.75 : 2.3, { mat: 'cotton', tint: j & 1 ? '#f7e36a' : '#9bd65a', at: [0, y + (j ? 0 : 1), z], seg: 8 }); }
    const h = 2.5 + 0.95 * Math.sin(-i * Math.PI / 2); for (const s of [-1, 1]) { k.cyl(0.95, 0.3, paint(WHITE, [s * 0.95, h + 0.8, 9.2], { rot: [80, s * 14, 0], sides: 14 })); k.cyl(0.45, 0.2, paint(INK, [s * 0.95 + 0.25 * Math.cos(i * 2.1), h + 0.7 + 0.25 * Math.sin(i * 2.1), 9.5], { rot: [80, s * 14, 0], sides: 10 })); k.cyl(0.1, 2.6, paint(PURPLE, [s * 0.7, h + 1.8, 7.8], { rot: [18, 0, -s * 22], sides: 5 })); k.ball(0.45, { mat: 'cotton', tint: PINK, at: [s * 1.7, h + 4.3, 8.6], seg: 6 }); }
  }));
}

/** Paper mountains on lolly sticks: they stand between the fire and the rocket, so nobody can simply walk round. */
export function mountains(k: TrackKit): void {
  const cut = (x: number, z0: number, z1: number, tops: [number, number][], tint: string, o: { cap?: number } = {}): void => {
    const pts: [number, number][] = [[z0, -0.4], [z1, -0.4]]; const T = [...tops].sort((a, b) => b[0] - a[0]); T.forEach(([z, h], i) => { pts.push([z, h]); if (i < T.length - 1) { const m = (z + T[i + 1][0]) / 2; pts.push([m, Math.min(h, T[i + 1][1]) * 0.66]); } });
    k.extrude(pts.map(([z, y]) => [-z, y]), 0.4, { mat: 'paint', tint, at: [x, 0, 0], rot: 90, surf: 'slick' });
    k.deco(() => { for (const [z, h] of tops) { const c = h * (o.cap ?? 0.26); k.extrude([[-c * 0.52, -c], [-c * 0.2, -c * 0.72], [0.1, -c * 1.05], [c * 0.24, -c * 0.7], [c * 0.52, -c], [0, 0.15]], 0.6, paint(WHITE, [x, h, z], { rot: 90 })); strut(k, [x - 5, -0.4, z], [x - 0.3, h * 0.62, z], 1.1, 0.4); } });
  };
  cut(-88.4, -60, 31, [[-55, 15], [-41, 21], [-25, 17], [-10, 23], [7, 19], [23, 14]], '#8f86c9'); cut(-96, -56, 8, [[-47, 25], [-30, 30], [-12, 27], [2, 19]], '#b2abdf');
  k.extrude([[-100, -0.4], [-88.2, -0.4], [-88.2, 10], [-90.4, 17], [-93.4, 10.6], [-96, 13], [-99, 6]], 0.4, { mat: 'paint', tint: '#8f86c9', at: [0, 0, -59.6], surf: 'slick' }); k.extrude([[-92.4, 12.7], [-91.2, 13.4], [-90.3, 12.6], [-89.4, 13.6], [-88.9, 12.2], [-90.4, 17.2]], 0.6, paint(WHITE, [0, 0, -59.6]));
}

/** The moon is kitchen foil round a football. The rocket goes through the hoop beside it. */
export function moon(k: TrackKit): void {
  k.ball(9, { mat: 'foil', at: [-104, 41, -84], seg: 16, solid: false }); k.cyl(0.07, 17, paint('#fff6e6', [-104, 50, -84], { sides: 4, solid: false })); k.group({ at: [-104, 49.6, -84], rot: 70 }, () => { k.cyl(0.14, 5, { mat: 'stick', sides: 5, solid: false }); k.sign({ at: [2.4, 3.6, 0], size: [4.6, 2.6], text: 'NOT\nCHEEZ', font: 'hand', fg: INK, bg: '#ffe27a', border: INK, double: true }); });
  // stars on threads, and a hoop that marks the beginning of space
  k.prop('star', () => { k.extrude(Array.from({ length: 10 }, (_, i): [number, number] => { const a = (90 + i * 36) * RAD, r = i & 1 ? 1.05 : 2.4; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.4, { mat: 'foil', tint: '#ffe08a' }); });
  k.deco(() => { for (const [x, y, z, s] of [[-146, 36, -66, 1.2], [-120, 27, -58, 1], [-147, 52, -96, 1.4], [-104, 57, -112, 1.1], [-139, 44, -118, 1], [-119, 60, -98, 1.3]]) { k.place('star', { at: [x, y, z], rot: (x * 7) % 90, scale: s }); k.cyl(0.05, 67 - y, paint('#fff6e6', [x, y + 2, z], { sides: 4 })); } });
  // the rest of the universe: a tangerine with a paper plate round it, home, and two more plates with somebody in them
  k.deco(() => {
    k.ball(4.6, { mat: 'paint', tint: ORANGE, at: [-153, 47, -101], seg: 14 }); for (const [y, r] of [[1.4, 4.45], [-1.2, 4.52]]) k.torus(r - 0.3, 0.42, paint('#ffb869', [-153, 47 + y, -101], { seg: 18, sides: 4 })); k.lathe([[5.8, 0], [8.6, 0.15], [8.6, 0.3], [5.8, 0.2]], paint(CREAM, [-153, 46.9, -101], { sides: 24, rot: [18, 0, 14] })); k.cyl(0.05, 15, paint('#fff6e6', [-153, 51.5, -101], { sides: 4 }));
    k.ball(3.2, paint('#3d8fdc', [-101, 31, -108], { seg: 12 })); for (const [a, b, r] of [[20, 20, 1.7], [120, -10, 1.9], [230, 30, 1.6], [300, -30, 1.4], [60, -50, 1.2]]) k.ball(r, paint(GREEN, [-101 + Math.sin(a * RAD) * Math.cos(b * RAD) * 2.2, 31 + Math.sin(b * RAD) * 2.2, -108 + Math.cos(a * RAD) * Math.cos(b * RAD) * 2.2], { seg: 6 })); k.cyl(0.05, 32, paint('#fff6e6', [-101, 34, -108], { sides: 4 }));
    k.group({ at: [-143, 60, -121], rot: [14, 0, -10] }, () => { k.lathe([[0, -1.1], [2.6, -1], [6.4, 0.2], [6.4, 0.45], [2.8, 1.4], [0, 1.5]], paint('#d9dde8', [0, 0, 0], { sides: 22 })); for (let i = 0; i < 9; i++) k.ball(0.45, { mat: 'lamp', tint: i & 1 ? '#ff9ad0' : '#9be27a', at: [Math.cos(i * 40 * RAD) * 5, 0.95, Math.sin(i * 40 * RAD) * 5], seg: 6 }); k.ball(1.5, paint('#9be27a', [0, 2.2, 0], { seg: 9 })); for (const s of [-1, 1]) { k.ball(0.5, paint(INK, [s * 0.6, 2.6, 1.2], { seg: 6 })); k.extrude([[-0.6, 0], [0.6, 0], [0, 1.3]], 0.3, paint('#9be27a', [s * 0.9, 3.2, 0], { rot: [0, 0, -s * 22] })); } }); k.cyl(0.05, 5, paint('#fff6e6', [-143, 63, -121], { sides: 4 }));
  });
  k.sign({ at: [-143, 56.6, -119.6], size: [9.4, 3], text: 'take me to yor fish', font: 'hand', fg: INK, bg: WHITE, border: INK, shape: 'cloud' });
  const [x, y, z] = FLIGHT[1]; k.group({ at: [x, y, z], rot: [-27, 170, 0] }, () => { k.torus(8.6, 0.55, { mat: 'stripes', rot: [90, 0, 0], seg: 30, sides: 7, solid: false }); for (let i = 0; i < 10; i++) k.place('star', { at: [Math.cos(i * 36 * RAD) * 8.6, Math.sin(i * 36 * RAD) * 8.6, -0.5], rot: [0, 0, i * 25], scale: 0.62, solid: false }); }); k.cyl(0.05, 19, paint('#fff6e6', [x + 0.6, y + 9.4, z + 3.4], { sides: 4, solid: false })); k.sign({ at: [x, y - 10.6, z - 1.6], rot: 0, size: [9, 3], text: 'SPASE', font: 'hand', fg: WHITE, bg: '#2d4a86', border: CREAM });
}

// ------------------------------------------------------------------------------------------------------ the rocket

export const PAD = { x: -134.2, y: 2, z: -34 };
/** Rocket flight: over the pond, through the paper sky, up to the shelf, and round towards the runway: not so far that the way into the marble run gets too tight, and not so little that the fast ones slide into the gate. */
export const FLIGHT: V3[] = [[-134, 21, -52], [-132, 38, -78], [-125, 48, -106], [-112, 49, -133], [-104, 47.5, -145], [-90, 44.6, -152.5]];
export function rocket(k: TrackKit): void {
  const { x, y, z } = PAD; k.box(20, 2.4, 24, { mat: 'foil', at: [x, -0.4, -36] }); k.zone('cannon', [x, y + 6, z - 2], [18, 14, 4], { path: FLIGHT, power: 2.5 });
  k.zone('cannon', [x, 31, z - 4], [46, 34, 5], { path: FLIGHT.slice(1), power: 2.3 }); // who comes flying off the dragon's back must not miss it
  k.zone('cannon', [x, y + 6, z + 3.4], [18, 10.2, 5.4], { path: FLIGHT, power: 2.5 }); // and who drops from its tail is taken out of the air: that drop is too short for a trick
  // where one comes out of the tail too wide: a crash barrier, made of matches, beside a rocket
  const way = k.curve(WAY), M: V3[] = [...[[201, 8.15], [204, 7.85], [208, 7.75], [212, 7.75]].map(([s, d]) => on(way.at(s), -d, 0)) /* starts behind the last hoop: no gap to get stuck in */, [-143.1, 2, -26.4], [-143.9, 2, -32], [-143.9, 2, -37.5], [-143.9, 2, -43.4]], edge = G.curve(M.map((p) => ({ p })), { step: 1 }); k.add(G.sweep(edge, () => [[-0.6, -0.6], [-0.6, -0.2], [0.5, 1.7], [0.5, -0.6]], { caps: true }), { mat: '', only: 'collision', surf: 'slick' });
  k.deco(() => [[0.3, 0, 0], [12.2, 0, 0], [24.1, 0, 0], [5.6, 1, 0.25], [17.8, 1, -0.2]].forEach(([s, up, off], i) => { // one of them has been tried
    const P = (d: number, x: number): Vector3 => { const f = edge[Math.min(edge.length - 1, Math.round((s + d) / edge[1].s))].pos; return new Vector3(f.x + x, f.y + 0.4 + up * 0.8, f.z); }, A = P(0, -off), B = P(10.3, off), m = A.clone().lerp(B, i === 4 ? 0.62 : 1), V = (q: Vector3): V3 => [q.x, q.y, q.z], pale = { mat: 'paint', tint: '#f3dcab' }, burnt = { mat: 'paint', tint: '#3b322e' };
    strut(k, V(A), V(m), 0.8, 0.8, pale); if (i === 4) strut(k, V(m), V(B), 0.66, 0.66, burnt); k.group({ at: V(B), rot: lean(B.clone().sub(A)), scale: i === 4 ? 0.8 : 1 }, () => k.lathe([[0, -1.1], [0.5, -0.95], [0.78, -0.2], [0.72, 0.4], [0.4, 0.95], [0, 1.1]], { ...(i === 4 ? burnt : { mat: 'paint', tint: '#dd3b2c' }), sides: 10 }));
  }));
  k.sign({ at: [-148.6, 5.6, -28], rot: 36, size: [8.4, 5], text: 'NO\nMATCHIS', font: 'hand', fg: RED, bg: CREAM, border: RED }); strut(k, [-148.75, -0.4, -28.2], [-148.75, 3.4, -28.2]);
  for (const s of [-1, 1]) k.zone('cannon', [x + s * 11.4, y + 6, z - 2], [5.2, 14, 4], { path: FLIGHT, power: 2.5 }); // and whoever flies past the bottle by a whisker is taken along
  // a washing-up bottle without its bottom, on a lolly-stick ramp: in at this end, out at the other
  k.mover('bottle', { solid: false, motion: (t, p, r) => { const u = ((t / 3) % 1 + 1) % 1, s = u > 0.7 ? 0.22 : 0.03; p.set(x + s * Math.sin(t * 71), 2.4 + s * Math.sin(t * 83), -31.5 + s * Math.cos(t * 67)); r.setFromAxisAngle(X, -43 * RAD); }, build: () => {
    const wall: [number, number][] = [[8.2, -2], [8.6, 0], [8.6, 9], [7.9, 12], [8.6, 15], [8.6, 22], [7.6, 25], [5.9, 27.4], [5.7, 31]]; // cut open at a slant, so that those who drop in from the dragon's tail get past the edge as well
    const skin = G.lathe([...wall, ...[...wall].reverse().map(([r, h]): [number, number] => [r - 0.35, h])], { sides: 24 }), cut = (sx: number, sz: number): number => -2 + 3.5 * (1 + sz / Math.hypot(sx, sz)); for (let q = 0; q < skin.p.length; q += 3) skin.p[q + 1] = Math.max(skin.p[q + 1], cut(skin.p[q], skin.p[q + 2])); k.add(skin, { mat: 'plastic', tint: '#f4f0a6' });
    k.add(G.tube(Array.from({ length: 24 }, (_, i): V3 => { const a = i * 15 * RAD, sx = Math.sin(a) * 8.4, sz = Math.cos(a) * 8.4; return [sx, cut(sx, sz), sz]; }), 0.36, { sides: 6, closed: true, step: 2.2 }), paint(RED));
    k.cyl(6.4, 4, { mat: 'plastic', tint: RED, at: [0, 28, 0], sides: 24, open: true }); for (let i = 1; i < 6; i++) k.torus(8.1 - (i > 4 ? 0.9 : 0), 0.32, paint(i & 1 ? '#2f9a55' : RED, [0, 1.5 + i * 4.4, 0], { seg: 24, sides: 5 })); k.sign({ at: [0, 17, 8.75], size: [10.5, 6.5], text: 'FURRY\nLIQUID', font: 'display', fg: WHITE, bg: '#2f9a55', border: WHITE }); sticker(k, [Math.sin(0.62) * 8.8, 8, Math.cos(0.62) * 8.8], 36, 2.5, '9 p', '#ff9b3d', WHITE);
    // inside: a countdown, which is how one knows that it is a real rocket
    ([['3', 7.4, 5.2, RED], ['2', 13, 5.2, ORANGE], ['1', 18.6, 5.2, '#2f9a55'], ['GOE', 24, 7.4, RED]] as [string, number, number, string][]).forEach(([text, h, w, fg]) => k.sign({ at: [0, h, 5.5], rot: [90, 0, 0], size: [w, 3.9], text, font: 'display', fg, bg: WHITE, border: fg, shape: 'round' })); for (let i = 0; i < 16; i++) { const b = i * 2.4 + 2, r = 7.4 - (i % 3) * 0.35; k.ball(0.4 + (i % 4) * 0.17, { mat: 'plastic', tint: i % 3 ? '#e8fbff' : '#c9f2d8', at: [Math.sin(b) * r, 1 + i * 1.5, -Math.abs(Math.cos(b)) * r], seg: 7 }); }
    for (const a of [90, 210, 330]) k.group({ rot: a }, () => { k.extrude([[8.3, 4], [15.5, 0], [15.5, 4.5], [8.3, 14]], 0.5, { mat: 'card', at: [0, 0, 0] }); });
  } });
  k.deco(() => { for (const s of [-1, 1]) { strut(k, [x + s * 6.5, 1.8, -47], [x + s * 6.5, 11.5, -47.4], 1.3, 0.6); strut(k, [x + s * 6.5, 1.8, -52], [x + s * 6.5, 16.6, -52.4], 1.3, 0.6); } for (const [a, b, c, r] of [[-10.5, 0, -5, 2.6], [10.6, 0, -4, 2.9], [-11.8, 1, 0, 2.1], [12, 0.6, 1, 2.2], [-9, -1, -10, 3], [9.4, -1, -10, 2.8]]) k.ball(r, { mat: 'cotton', at: [x + a, y + 0.6 + b, -34 + c], seg: 8 }); });
  k.sign({ at: [x + 13.2, 8, -24], rot: 168, size: [10, 6], text: 'BOTTEL ROKKIT\n1 cat at a tyme', font: 'hand', fg: INK, bg: CREAM, border: INK, double: true }); strut(k, [x + 13.2, -0.4, -24], [x + 13.2, 5.3, -24]);
}
