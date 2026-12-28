// 3:00 AM, whatever moves although it should be asleep. Above all THE RED DOT. Somebody on the moon has a laser pointer.
import { Quaternion, Vector3 } from 'three';
import type { Hex, MotionContext, RouteNode, V3 } from '../../core/types.ts';
import type { Road, TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { human } from './kitchen.ts';
import { CEIL, matte } from './kitchen_room.ts';
import { ROOM } from './threeam_cupboard.ts';
import { N } from './threeam_look.ts';
import { clamp01, dawn, dial, ease, line, mix } from './threeam_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1), a = new Vector3(), b = new Vector3(), q1 = new Quaternion(), q2 = new Quaternion();
const yawed = (q: Quaternion, yaw: number, pitch = 0, roll = 0): Quaternion => q.setFromAxisAngle(Y, yaw * RAD).multiply(q1.setFromAxisAngle(a.set(1, 0, 0), pitch * RAD)).multiply(q2.setFromAxisAngle(Z, roll * RAD));

// ---------------------------------------------------------------------------------------------------------------- the moon, and who sits on it

/** Where the tip of the pen is: low in the west, to the right of everything we run toward out there. It sets when the day comes. */
const PEN: V3 = [-600, 205, -320];
const pen = (c: MotionContext, o: Vector3): Vector3 => o.set(PEN[0], PEN[1] - 190 * dawn(c, 6, 70), PEN[2]);

export function moon(k: TrackKit): void {
  k.mat('moonlight', { color: '#ffe4a0', shade: 'glow', emissive: 4.5, scale: 1, glsl: 'float n = noise(uv*.09) + .5*noise(uv*.21); float c = smoothstep(.06, .0, abs(length(fract(uv/34.) - .5) - .22) - .03); albedo *= .72 + .30*n - .16*c; emissive = albedo*4.5;' }); k.mat('farmouse', { color: '#ffffff', shade: 'glow', emissive: 2.6, scale: 1, glsl: 'emissive = albedo*2.6;' });
  const R = 62, r = 50, ix = 26, iy = 24, arc = (cx: number, cy: number, q: number, from: number, to: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i) => { const w = (from + ((to - from) * i) / n) * RAD; return [cx + Math.cos(w) * q, cy + Math.sin(w) * q]; });
  const tint = (t: Hex): { mat: string; tint: Hex } => ({ mat: 'farmouse', tint: t }), FUR: Hex = '#8d7fd0', PALE: Hex = '#d8ccff', EAR: Hex = '#ff8fc4';
  k.mover('moon', { solid: false, motion: (_t, p, q, c) => { pen(c, p); yawed(q, 57); }, build: () => k.group({ at: [-33.4, 12.4, -24.2] }, () => {
    k.extrude([...arc(0, 0, R, 96.4, 349, 40), ...arc(ix, iy, r, 314.3, 131.2, 30)], 9, { mat: 'moonlight' });
    k.group({ at: [19, -26, 2], rot: 14 }, () => { // a mouse in a nightcap, having the time of its life
      k.ball(9.4, { ...tint(FUR), at: [0, 9, 0], scale: [1, 1.08, 0.95], seg: 16 }); k.ball(6.8, { ...tint(PALE), at: [0, 8.4, 4], scale: [0.95, 1.05, 0.8], seg: 14 }); k.ball(7.4, { ...tint(FUR), at: [0, 23.4, 1.5], scale: [1.06, 0.96, 1], seg: 16 }); k.ball(3.6, { ...tint(PALE), at: [0, 21.4, 7.4], scale: [1, 0.8, 1.1], seg: 10 }); k.ball(1.4, { ...tint(EAR), at: [0, 22.2, 11.2], seg: 8 });
      for (const s of [-1, 1]) { k.ball(5.4, { ...tint(FUR), at: [s * 8.2, 30, 0], scale: [1, 1, 0.35], seg: 14 }); k.ball(3.7, { ...tint(EAR), at: [s * 8.2, 30, 1.4], scale: [1, 1, 0.3], seg: 12 }); k.ball(1.5, { ...tint('#1a0b33'), at: [s * 3.1, 25, 8], seg: 8 }); k.ball(2.6, { ...tint(EAR), at: [s * 5, 0.8, 7], scale: [0.8, 0.6, 1.6], seg: 8 }); }
      k.cone(5.4, 12, { ...tint('#4dffd2'), at: [-1.4, 28.6, 0], rot: [0, 0, 26], sides: 12 }); k.ball(2.1, { ...tint('#fff1de'), at: [-6.9, 39.6, 0], seg: 8 }); k.torus(5.4, 1.2, { ...tint('#fff1de'), at: [-1.2, 28.8, 0], rot: [0, 0, 20], seg: 16, sides: 6 });
      k.tube([[-7, 4, -4], [-16, 0, -4], [-20, -12, 2], [-15, -22, 6], [-19, -31, 7]], (u) => 1.3 - 0.8 * u, { ...tint(EAR), sides: 6 }); k.tube([[5, 13, 5], [9, 11, 12], [8, 13, 17]], 2, { ...tint(FUR), sides: 7 }); k.tube([[-6, 13, 4], [-4, 14, 12], [5, 13, 17]], 1.9, { ...tint(FUR), sides: 7 });
      k.tube([[4.6, 14.6, 10], [8.6, 13.6, 25]], 1.7, { ...tint('#fff1de'), straight: true, sides: 8 });
    });
    k.ball(2.6, { mat: 'glowRed', at: [33.4, -12.4, 24.2], seg: 10 });
  }) });
}

// ---------------------------------------------------------------------------------------------------------------- THE RED DOT

/** It darts for RUN seconds, waits until they have almost got it, and darts on. On average a little faster than the best cat of the fastest class. */
const DOTS = 7, RUN = 1.55, REST = 0.95, PACE = 46, CYCLE = RUN + REST;
export type Way = Pick<RouteNode, 'p' | 'up' | 'jump' | 'air'> & { bank?: number };

/** `way` = the main lap. Where cats must leap, a point of light simply is on the other side. */
export function redDot(k: TrackKit, way: Way[]): void {
  const pieces: Road[] = []; let run: Way[] = []; for (const n of [...way, way[0]]) { run.push(n); if (n.jump || n.air) { if (run.length > 1) pieces.push(k.curve(run, { step: 1.5 })); run = []; } } if (run.length > 1) pieces.push(k.curve(run, { step: 1.5 }));
  const sum = [0]; for (const c of pieces) sum.push(sum[sum.length - 1] + c.length); const all = sum[sum.length - 1], glide = pieces.map((c) => G.gliding(c.frames)), find = (d: number): G.Frame => { const s = ((d % all) + all) % all; let i = 0; while (i < pieces.length - 1 && s >= sum[i + 1]) i++; return glide[i](s - sum[i]); };
  // inside the house nobody asks how the beam got there, but it must not hang from the ceiling
  const inside = (p: Vector3): boolean => (p.z > 42 && p.z < 150 && p.x > 44) || (p.x < ROOM.x1 && p.z > ROOM.z0 && p.z < ROOM.z1) || (p.x < -176 && p.x > -236 && p.y < -0.6 && p.z > -92 && p.z < -60) || (p.x > 44 && p.z < -30);
  const place = (t: number, i: number, o: Vector3): G.Frame => {
    const n = Math.floor(Math.max(0, t) / CYCLE), x = Math.min(1, (Math.max(0, t) - n * CYCLE) / RUN), go = x * x * (3 - 2 * x), rest = t <= 0 ? 1 : ease((x - 0.8) / 0.2) + ease((0.06 - x) / 0.06), f = find(24 + (all / DOTS) * i + PACE * CYCLE * (n + go));
    const tease = t <= 0 ? 2.6 : 1, side = rest * tease * (1.3 * Math.sin(t * 6.3 + i) + 0.5 * Math.sin(t * 15)) + (1 - rest) * 2.4 * Math.sin(go * 7 + i * 2 + n), along = rest * tease * 1.2 * Math.cos(t * 5.1); o.copy(f.pos).addScaledVector(f.right, side).addScaledVector(f.tan, along).addScaledVector(f.up, 0.42); return f;
  };
  k.mat('dot', { color: '#ffffff', shade: 'unlit', scale: 1, ink: 0.6, glsl: 'float d = length(uv), sp = noise(uv*9. + time*3.); vec3 c = mix(vec3(.92,.0,.018), vec3(1.,.42,.36), smoothstep(.42, .12, d + sp*.10)); albedo = c; emissive = vec3(0.);' }); // brighter, and red is not red any more
  k.mat('dothalo', { color: '#ff1030', shade: 'holo', emissive: 0.5, alpha: 1, scale: 1, double: true, ink: 0, glsl: 'float d = length(uv); alpha *= 1.1*pow(max(0., 1. - d), 1.8)*smoothstep(.30, .40, d);' }); k.mat('dotshade', { color: '#2a0014', shade: 'unlit', alpha: 0.99, scale: 1, ink: 0, glsl: 'float d = length(uv); alpha = .82*smoothstep(1., .5, d);' }); k.mat('dotbeam', { color: '#ff0f2a', shade: 'glow', emissive: 0.15, alpha: 0.8, scale: 1, ink: 0, glsl: 'alpha *= smoothstep(330., 10., uv.y)*smoothstep(4., 30., distance(wpos, cameraPosition));' });
  const flat = (r: number): G.Shape => { const s = G.shape(), n = 28; G.vert(s, 0, 0, 0, 0, 1, 0, 0, 0); for (let i = 0; i <= n; i++) { const w = (i / n) * Math.PI * 2, x = Math.sin(w), z = Math.cos(w); G.vert(s, x * r, 0, z * r, 0, 1, 0, x, z); if (i) s.i.push(0, i, i + 1); } return s; };
  for (let i = 0; i < DOTS; i++) {
    k.mover(`dot${i}`, { solid: false, motion: (t, p, q) => { q.setFromUnitVectors(Y, place(t, i, p).up); }, build: () => { k.add(flat(3), { mat: 'dot', at: [0, 0.1, 0], id: 0.9 }); k.add(flat(5.6), { mat: 'dotshade' }); k.add(flat(9), { mat: 'dothalo', at: [0, 0.2, 0] }); k.light([0, 5, 0], '#ff1838', { intensity: 1.1, radius: 26 }); } });
    k.mover(`beam${i}`, { solid: false, motion: (t, p, q, c) => { place(t, i, p); if (inside(p)) p.y = -4000; q.setFromUnitVectors(Y, pen(c, b).sub(p).normalize()); }, build: () => { k.cyl(0.17, 330, { mat: 'dotbeam', open: true, sides: 6, r2: 0.6 }); } });
  }
}

// ---------------------------------------------------------------------------------------------------------------- slippers, a sock, toast

/** The Human is asleep, with bare feet. His slippers are not: once over the ceiling above the first corner, once over the cupboard's wall. */
export function slippers(k: TrackKit): void {
  if (!k.hasMat('pyjama')) { k.mat('pyjama', { color: '#ffffff', glsl: 'discard;' }); k.mat('gloom', { color: '#1a0b33', shade: 'unlit', alpha: 0.5, ink: 0 }); }
  k.group({ at: [111, CEIL, -78], rot: [0, -90, 180] }, () => human(k)); // toes to the west, soles to the sky
  k.group({ at: [ROOM.x1 + 2, 52.6, -60], rot: [0, 0, -90] }, () => human(k)); // up is away from the wall
}

/** A sock has caught its own tail, on the clock between eight and seven, and will not let go. It lives on the short line; the long way round is free. */
export function sock(k: TrackKit): void {
  const c = dial(141, 24, 0), R = 4, n = 6, V = 2.7, T = 1.1; k.mat('sock', { color: '#ffffff', emissive: 0.22, scale: 1, foot: 'cloth', glsl: 'float r = abs(fract(uv.x*9.) - .5); albedo *= .82 + .36*smoothstep(.1, .4, r);' });
  k.mover('sockring', { solid: false, avoid: 4.7, motion: (_t, p, q) => { p.set(c[0], c[1] + 1, c[2]); q.identity(); }, build: () => {} }); // nothing to see: tells the bots to leave the whole circle alone
  for (let j = 0; j < n; j++) k.mover(`sock${j}`, {
    solid: false, hazard: j === 1 || j === 4 ? { kind: 'tangle', radius: 1.7, offset: [0, 0, 0] } : undefined,
    motion: (t, p, q) => { const u = j / (n - 1), w = Math.sin((t / T) * Math.PI * 2), L = 8 + 1.7 * w, s = V * t + 0.85 * w - L * u, hump = 3.1 * (1 - w) * 0.5, an = s / R, slope = (hump * Math.PI * Math.cos(Math.PI * u)) / -L; p.set(c[0] + Math.sin(an) * R, c[1] + 1.35 + hump * Math.sin(Math.PI * u), c[2] + Math.cos(an) * R); yawed(q, an / RAD + 90, (-Math.atan(slope)) / RAD); },
    build: () => {
      const col: Hex = j % 2 ? '#fff1de' : '#ff4f9a'; k.ball(1.42, { mat: 'sock', tint: j === 0 ? '#3fe0c0' : col, seg: 16, scale: [1, 0.94, j === 0 ? 1.25 : 1.12] });
      if (j === 0) for (const s of [-1, 1]) { k.ball(0.66, matte('#ffffff', [s * 0.62, 1.12, 0.55], { seg: 10 })); k.ball(0.32, { mat: 'handblack', at: [s * 0.5, 1.3, 1.08], seg: 8 }); }
      if (j === n - 1) { for (const z of [-0.7, -1.3, -1.9]) k.torus(1.34, 0.3, { mat: 'sock', tint: '#3fe0c0', at: [0, 0, z], rot: [90, 0, 0], seg: 16, sides: 6 }); k.ball(1.1, { mat: 'handblack', at: [0, 0, -1.7], seg: 10, scale: [1, 1, 0.3] }); }
    },
  });
}

/** Things that drift past the windows of the mind: the best cutlery, and a screen saver. */
export function drifters(k: TrackKit): void {
  const loose = (name: string, at: V3, w: number, axis: V3, build: () => void): number => k.mover(name, { solid: false, motion: (t, p, q) => { p.set(at[0] + Math.sin(t * 0.21 + w * 9) * 3, at[1] + Math.sin(t * 0.33 + w * 5) * 3.4, at[2] + Math.cos(t * 0.17 + w * 7) * 3); q.setFromAxisAngle(b.set(...axis).normalize(), t * w); }, build });
  loose('fork', [-112, 44, 78], 0.26, [0.7, 0.4, 0.5], () => H.cutlery(k, [0, 0, 0], { kind: 'fork', scale: 9 })); loose('knife', [-126, 26, 40], -0.31, [0.3, 0.8, 0.6], () => H.cutlery(k, [0, 0, 0], { kind: 'knife', scale: 9 })); loose('spoon', [-104, 60, 18], 0.36, [0.9, 0.2, 0.3], () => H.cutlery(k, [0, 0, 0], { kind: 'spoon', scale: 9 }));
  loose('cup', [-14, 46, 88], -0.24, [0.5, 0.3, 0.9], () => H.mug(k, [0, -2.5, 0], { scale: 5, style: 'face' })); loose('fork2', [30, 38, 74], 0.22, [0.2, 0.7, 0.9], () => H.cutlery(k, [0, 0, 0], { kind: 'fork', scale: 9 }));
  // toasters with wings, always from the upper right to the lower left
  const way = (t: number, i: number, p: Vector3): number => { const x = (t / 26 + [0, 0.17, 0.4, 0.52, 0.71][i]) % 1, s = [0, 22, -14, 9, -26][i]; p.set(mix(70, -260, x), mix(112, 22, x) + s * 0.55 + Math.sin(t * 2 + i * 2) * 1.2, 46 + s + x * 8); return t * 7 + i; };
  k.prop('wing', () => k.extrude([[0, -0.6], [2.4, -1.5], [5.6, -1], [8, 0.6], [6.6, 0.9], [8.2, 2.2], [6.2, 2.3], [7, 3.6], [4.4, 3.2], [1.8, 2.4], [0, 1.2]], 0.3, { mat: 'p-home-paint', tint: '#fff1de', rot: [90, 0, 0], solid: false }));
  for (const i of [0, 2, 4]) {
    k.mover(`flyer${i}`, { solid: false, motion: (t, p, q) => { way(t, i, p); yawed(q, -90, 12); }, build: () => { k.box(5, 4.4, 7, { mat: 'toastbody', at: [0, -2.2, 0], round: 1.2 }); k.box(5.2, 0.8, 7.2, { mat: 'handblack', at: [0, -2.4, 0], round: 0.35 }); for (const x of [-1.1, 1.1]) k.box(0.8, 1.7, 4.8, matte('#e8a24e', [x, 1.5, 0])); } });
    for (const s of [-1, 1]) k.mover(`wing${i}${s}`, { solid: false, motion: (t, p, q) => { const w = way(t, i, p); p.z += s * 2.4; p.y += 0.9; yawed(q, s > 0 ? -90 : 90, 0, 18 + 38 * Math.sin(w)); }, build: () => k.place('wing', { at: [0, 0, 0] }) });
  }
  for (const i of [1, 3]) k.mover(`flyer${i}`, { solid: false, motion: (t, p, q) => { way(t, i, p); yawed(q, -70 + 20 * Math.sin(t + i), 20); }, build: () => H.toast(k, [0, 0, 0], { scale: 4, on: 'butter' }) });
}

/** Letters bent out of one tube, 1 wide and 1.4 high. A trailing true = with sharp corners. */
const TUBES: Record<string, [P2[], boolean?][]> = {
  G: [[[[0.95, 1.12], [0.5, 1.4], [0.05, 1.02], [0.05, 0.38], [0.5, 0], [0.95, 0.3], [0.95, 0.66], [0.55, 0.66]]]], O: [[[[0.5, 1.4], [0.05, 1.02], [0.05, 0.38], [0.5, 0], [0.95, 0.38], [0.95, 1.02], [0.5, 1.4]]]], T: [[[[0, 1.4], [1, 1.4]], true], [[[0.5, 1.4], [0.5, 0]], true]], S: [[[[0.92, 1.14], [0.5, 1.4], [0.08, 1.08], [0.3, 0.78], [0.7, 0.62], [0.92, 0.32], [0.5, 0], [0.08, 0.26]]]],
  L: [[[[0.1, 1.4], [0.1, 0], [0.9, 0]], true]], E: [[[[0.9, 1.4], [0.1, 1.4], [0.1, 0], [0.9, 0]], true], [[[0.1, 0.72], [0.74, 0.72]], true]], P: [[[[0.1, 0], [0.1, 1.4]], true], [[[0.1, 1.4], [0.66, 1.36], [0.94, 1.04], [0.66, 0.7], [0.1, 0.66]]]], N: [[[[0.1, 0], [0.1, 1.4], [0.9, 0], [0.9, 1.4]], true]], A: [[[[0.05, 0], [0.5, 1.4], [0.95, 0]], true], [[[0.2, 0.46], [0.8, 0.46]], true]], C: [[[[0.95, 1.12], [0.5, 1.4], [0.05, 1.02], [0.05, 0.38], [0.5, 0], [0.95, 0.28]]]], K: [[[[0.1, 0], [0.1, 1.4]], true], [[[0.92, 1.4], [0.1, 0.6]], true], [[[0.36, 0.84], [0.94, 0]], true]],
};
function tubes(k: TrackKit, text: string, x0: number, y0: number, s: number, mat: string): void { [...text].forEach((c, i) => { for (const [pts, sharp] of TUBES[c] ?? []) k.tube(pts.map(([x, y]): V3 => [x0 + (x + i * 1.27) * s, y0 + y * s, 0]), 0.62, { mat, sides: 7, straight: sharp, step: 1.2, solid: false }); }); }

/** On the cupboard's roof, for everybody who is in the air at the time. */
export function neon(k: TrackKit, x = ROOM.x1 - 3, yaw = 90): void {
  k.group({ at: [x, ROOM.top + 2, -9], rot: yaw }, () => {
    k.deco(() => { for (const x of [-19, 0, 19]) { k.box(0.9, 30, 0.9, { mat: 'handblack', at: [x, 0, -2.2] }); k.box(0.7, 24, 0.7, { mat: 'handblack', at: [x, 0, -6], rot: [18, 0, 0] }); } for (const y of [3, 14.5, 28]) k.box(42, 0.8, 0.8, { mat: 'handblack', at: [0, y, -1.8] }); k.tube([[-22, 1, -0.6], [22, 1, -0.6], [24, 3, -0.6], [24, 29, -0.6], [22, 31, -0.6], [-22, 31, -0.6], [-24, 29, -0.6], [-24, 3, -0.6]], 0.5, { mat: 'glowMint', closed: true, straight: true, sides: 6 }); });
    k.deco(() => { tubes(k, 'GO', -20.4, 18.2, 6.6, 'glowPink'); tubes(k, 'TO', 0.4, 18.2, 6.6, 'glowPink'); k.add(H.flat([[3.4, -0.6], [1.5, -1.6], [-0.7, -1.2], [-2, 0.7], [-1.7, 3], [-0.1, 4.6], [2, 4.8], [0.6, 3.4], [0.1, 1.6], [0.9, 0.1]]), { mat: 'glowGold', at: [18.6, 21, 0] }); }); k.light([0, 12, 12], N.pink, { intensity: 1.5, radius: 60, flicker: 'neon' });
  });
  // it means well, but it is a kitchen's sign after all
  const word = (t: number): number => { const x = ((t % 6.4) + 6.4) % 6.4; if (x < 3.9) return 0; if (x < 4.5) return (x * 11) % 1 < 0.5 ? 0 : 2; if (x < 5.9) return 1; return (x * 11) % 1 < 0.5 ? 1 : 2; };
  for (const [i, text] of ['SLEEP', 'SNACK'].entries()) k.mover(`neon${i}`, { solid: false, motion: (t, p, q) => { p.set(x, word(t) === i ? ROOM.top + 2 : -4000, -9); yawed(q, yaw); }, build: () => tubes(k, text, -20.4, 4.4, 6.6, i ? 'glowGold' : 'glowMint') });
}

// ---------------------------------------------------------------------------------------------------------------- and in the end the sun does come up

/** Where it comes up: on the wrong side, but one is glad to see it at all. */
const EAST = Math.atan2(-0.86, 0.5);
function morning(k: TrackKit): void {
  k.mat('dawnband', { color: '#ffffff', shade: 'holo', emissive: 2.4, alpha: 1, scale: 1, double: true, ink: 0, glsl: 'float h = uv.y, az = abs(uv.x), n = fbm(vec2(uv.x*16., h*26.)); vec3 c = mix(vec3(1.,.50,.12), vec3(1.,.14,.30), smoothstep(.10, .40, h)); c = mix(c, vec3(.42,.10,.85), smoothstep(.38, .85, h)); c += vec3(1.,.62,.25)*smoothstep(.16, .0, abs(h - .07)); albedo = c; alpha *= 2.6*smoothstep(1., .12, h)*smoothstep(.0, .05, h)*mix(1., .16, smoothstep(.05, .75, az))*(.72 + .6*smoothstep(.42, .62, n)*smoothstep(.8, .2, h));' });
  k.mat('sunface', { color: '#ffd27a', shade: 'glow', emissive: 5, scale: 1, ink: 0.3, glsl: 'emissive = albedo*5.;' }); k.mat('sundark', { color: '#ff7a3a', shade: 'glow', emissive: 3.2, scale: 1, glsl: 'emissive = albedo*3.2;' });
  const up = (c: MotionContext, from: number, dur: number): number => (c.finalT < 0 ? -1 : clamp01((c.finalT - from) / dur));
  k.mover('dawn', { solid: false, motion: (_t, p, q, c) => { const u = up(c, 0, 24); p.set(-40, u < 0 ? -6000 : mix(-560, -40, 1 - (1 - u) ** 2), 40); q.setFromAxisAngle(Y, EAST); }, build: () => { const s = G.shape(), n = 72, R = 1250, high = 520; for (let i = 0; i <= n; i++) { const w = (i / n) * Math.PI * 2 - Math.PI; for (const j of [0, 1]) G.vert(s, Math.sin(w) * R, j * high, Math.cos(w) * R, -Math.sin(w), 0, -Math.cos(w), w / Math.PI, j); if (i) { const v = i * 2; s.i.push(v - 2, v - 1, v + 1, v - 2, v + 1, v); } } k.add(s, { mat: 'dawnband' }); } });
  // the sun is a cat, and still asleep
  k.mover('sun', { solid: false, motion: (_t, p, q, c) => { p.set(-40 + Math.sin(EAST) * 1080, c.finalT < 3 ? -6000 : line([[3, -240], [15, -20], [24, 36], [48, 112]], c.finalT), 40 + Math.cos(EAST) * 1080); q.setFromAxisAngle(Y, EAST + Math.PI); }, build: () => {
    const R = 92; k.cyl(R, 4, { mat: 'sunface', rot: [90, 0, 0], sides: 48 }); for (const s of [-1, 1]) { k.extrude([[-26, -6], [26, -6], [6, 46], [-6, 46]], 4, { mat: 'sunface', at: [s * 56, 62, 0], rot: [0, 0, -s * 30] }); k.tube([[s * 58, 8, 7], [s * 44, -4, 7], [s * 30, -4, 7], [s * 16, 8, 7]], 3.4, { mat: 'sundark', sides: 6 }); k.tube([[0, -20, 7], [s * 7, -28, 7], [s * 17, -26, 7], [s * 21, -18, 7]], 2.8, { mat: 'sundark', sides: 6 }); for (const y of [-14, -26]) k.tube([[s * 62, y, 7], [s * 108, y + 4 + (y + 20) * 0.6, 7]], 1.7, { mat: 'sundark', sides: 5 }); } k.extrude([[-8, 5], [8, 5], [0, -5]], 3, { mat: 'sundark', at: [0, -15, 7] });
  } });
  for (const [i, [x, y, z]] of ([[-150, 52, 214], [70, 40, 40], [-96, 66, 34], [-286, 44, -40]] as V3[]).entries()) k.mover(`glow${i}`, { solid: false, motion: (_t, p, q, c) => { const u = up(c, 2 + i, 20); p.set(x, u < 0 ? -4000 : mix(y - 170, y, ease(u)), z); q.identity(); }, build: () => k.light([0, 0, 0], '#ff9a5e', { intensity: 1.5, radius: 130 }) });
}

export function life(k: TrackKit, way: Way[]): void { moon(k); redDot(k, way); slippers(k); sock(k); drifters(k); neon(k); morning(k); }
