// BRAIN FREEZE: the wave that wanted the hotel. It froze on the way, forty years ago, and has stood round the last bend ever since; in the last lap a geyser throws everybody onto it.
//
//   up      out of the mouth and over the lip of the wave (FIRED), the last third of it free fall
//   barrel  half a turn to the left under the crest, wide enough for a drift; along the face runs a vein for whoever can run on walls
//   spill   it breaks off, a leap, and down what it has spilt, over the lake and out above the shore
// Nothing of it can be reached before that: it stands twenty units above the bend, and nobody comes off its foot upwards. Whoever falls off it lands on the old road and simply runs on.
import { Matrix4, Vector3 } from 'three';
import type { Hex, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as B from './ice_back_plan.ts';
import { kerb, lane, pad } from './ice_land.ts';
import { C, flat, shine } from './ice_look.ts';
import { penguin } from './ice_penguins.ts';

type P2 = [number, number];
const BEAN: Hex = '#ff9fb6', { WAVE, BARREL, SPILL } = B, W = WAVE.w, RAD = Math.PI / 180, soft = (a: number, b: number, x: number): number => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const ROAD: Hex = '#ffdf9c', LEVEL = BARREL.map((q) => ({ ...q, bank: 0 }));

/** Its section, right and up of the middle of the road: once as the bank it begins as, once grown up. The face from the kerb to the lip, the back from the lip into the sea, and what hangs over the bend. */
const LOW: P2[] = [[-0.7, -0.3], [0.5, 0.7], [1.2, 1.5], [1.7, 2.1], [2.3, 2.5], [3, 2.6], [3.8, 2.4], [4.5, 2], [5.2, 1.5], [5.8, 0.9]], HIGH: P2[] = [[-0.7, -0.3], [1.3, 1], [3.2, 3.2], [4.3, 6.8], [4.5, 11], [3.3, 15.2], [0.6, 18.4], [-3.4, 20], [-7.6, 19.6], [-10.6, 17.4]];
const BACK: P2[] = [[-10.6, 17.4], [-8.4, 21], [-3, 23.2], [3, 22.6], [8, 19], [11.5, 13], [13, 5], [13.6, -6], [14.6, -18], [17, -33], [22, -54]], UNDER: P2[] = [[20 - W, -54], [16 - W, -37], [13.4 - W, -25], [9 - W, -16.5], [3 - W, -10], [-4 - W, -5.6], [-13.6, -3.2], [-2 * W - 0.6, -1.2]];
/** Where nothing of it is left but the road, it is as thin as this. */
const SHELF: { back: P2[]; under: P2[] } = { back: [[5.8, 0.9], [6, 0.3], [5.8, -0.4], [5, -1], [3.6, -1.6], [2, -2], [0, -2.3], [-2, -2.5], [-4, -2.6], [-6, -2.6], [1 - W, -2.6]], under: [[-W, -2.6], [-W - 1, -2.6], [-W - 2.4, -2.6], [-W - 4, -2.5], [-W - 5.6, -2.3], [-13.4, -2], [-15.4, -1.6], [-2 * W - 0.6, -1.2]] };
const mix = (a: P2[], b: P2[], u: number, out = u): P2[] => a.map((q, i) => [q[0] + (b[i][0] - q[0]) * out, q[1] + (b[i][1] - q[1]) * u]);
/** What hangs down goes out first and down after that: there is a luge under it. */
const hang = (a: P2[], b: P2[], u: number): P2[] => mix(a, b, u, 1 - (1 - u) ** 3);

/** How far the crest has grown, `s` units along it, and how much of it there is below the road. */
const grown = (s: number, L: number): number => (0.05 + 0.95 * soft(-4, 56, s)) * (1 - 0.92 * soft(L - 42, L - 8, s)), body = (s: number, L: number): number => soft(4, 38, s) * soft(L - 2, L - 30, s);
/** The road leans into the turn, and its edges with it. */
const lean = (f: Frame): number => 0.15 * W * Math.min(1, Math.max(0, -f.tan.z)), right = (f: Frame, L: P2[], up = 0): P2[] => L.map(([x, y]) => [f.w + x, y + up]);
const low = (s: number, L: number): P2[] => { const u = Math.min(1, 0.12 + Math.min(s, L - s) / 9); return LOW.map(([x, y], i) => [x, i ? y * u : y]); };
const face = (f: Frame, L: number): P2[] => right(f, mix(low(f.s, L), HIGH, grown(f.s, L)), lean(f)), back = (f: Frame, L: number): P2[] => right(f, hang(SHELF.back, mix([...low(f.s, L).slice(-1), ...BACK.slice(1).map(([x, y], i): P2 => (i < 5 ? [6 + i * 1.6, 0.6 - i * 0.9] : [x, y]))], BACK, grown(f.s, L)), body(f.s, L)), 0).map(([x, y], i): P2 => [x, y + (i < 6 ? lean(f) : 0)]);
const under = (f: Frame, L: number): P2[] => right(f, hang(SHELF.under, UNDER, body(f.s, L))).map(([x, y], i): P2 => [x, y - (i > 4 ? lean(f) : 0)]);

/** Blue as it was painted when waves like this one were new: dark at the foot, pale lines that rise with the water, no two of the same width. */
const LINES = `{ vec3 vv = normalize(cameraPosition - wpos); float q = uv.y*.17 + uv.x*.07 + 1.1*noise(vec2(uv.y*.045, uv.x*.06)) + .25*noise(vec2(uv.y*.2, uv.x*.16)), c = floor(q), s = abs(fract(q) - .5), h = hash21(vec2(c, 7.)), aa = fwidth(q) + .012, w = .05 + .15*h*h; float l = smoothstep(w + aa, w - aa, s)*(.45 + .55*fract(h*13.)); float s2 = abs(fract(q*2. + .37) - .5); l = max(l, smoothstep(.05 + 2.*aa, .05, s2)*.30*step(.35, fract(h*29.))); float d = noise(vec2(uv.y*.02, uv.x*.09)), up = smoothstep(4., 24., wpos.y)*.5 + smoothstep(44., 68., wpos.y)*.5; vec3 a = mix(vec3(.05,.17,.46), vec3(.10,.42,.74), clamp(d*.6 + up*.6, 0., 1.)); albedo = mix(a, vec3(.66,.93,1.), l*.85); float fr = pow(1. - abs(dot(n, vv)), 3.); albedo = mix(albedo, vec3(.72,.93,1.), fr*.45); emissive += albedo*.26; }`;
/** The part of the face that has never quite stopped flowing. */
const VEIN = `{ float w = noise(vec2(uv.y*.10 - time*1.1, uv.x*.6))*.6 + noise(vec2(uv.y*.34 - time*2.6, uv.x*1.4 + 3.))*.4, m = uv.x - 15.3, e = smoothstep(3.9, 3.3, abs(m)), f = abs(fract(uv.y*.14 - time*.9 + abs(m)*.10) - .5); vec3 deep = mix(vec3(.03,.34,.52), vec3(.08,.62,.72), smoothstep(.3, .7, w)); albedo = mix(deep, vec3(.70,1.,.96), smoothstep(.10, .06, f)*smoothstep(2.9, 2.4, abs(m))*.85); albedo = mix(vec3(.75,.98,1.), albedo, e); emissive = albedo*.42; }`;

export function paints(k: TrackKit): void {
  k.mat('wave', { color: '#2f8fd0', spec: 0.8, foot: 'glass', surf: 'slick', glsl: LINES }); k.mat('waveVein', { color: '#4fe0f0', ink: 0.5, foot: 'glass', surf: F.VEIN, glsl: VEIN }); k.mat('foam', { color: '#f4fbff', foot: 'snow', surf: 'slick', emissive: 0.12 });
}

export function wave(k: TrackKit): void {
  paints(k); const L = k.curve(LEVEL).length, sheet = (p: (f: Frame) => P2[], mat: string): void => { k.sweep(LEVEL, p, { mat, step: 2, smooth: true }); };
  sheet((f) => under(f, L), 'wave'); sheet((f) => face(f, L), 'wave'); sheet((f) => [...back(f, L), under(f, L)[0]], 'wave');
  lane(k, BARREL, { mat: 'sorbet', tint: ROAD, thick: 0.9 }); kerb(k, BARREL, { side: -1, mat: 'cream', h: 1, w: 2.1 });
  // the vein lies a hand's breadth in front of the ice
  const F0 = k.curve(LEVEL, { step: 2 }).frames.filter((f) => grown(f.s, L) > 0.62); k.add(G.sweep(F0, (f) => { const q = face(f, L); return [q[2], q[3], q[4]].map(([x, y]): P2 => [x - 0.16, y]); }, { smooth: true }), { mat: 'waveVein' });
  for (const s of [34, 82]) pad(k, BARREL, s, { w: 6, l: 6 });
  // behind it there is only the narrow space between its back and the luge's wall, where one got stuck: whoever goes over the top is fetched on the way down, well above everybody who is out on the luge
  k.add(G.sweep(k.curve(LEVEL, { step: 4 }).frames.filter((f) => f.s < L - 6), (f) => [[8, OVER - f.pos.y], [40, OVER - f.pos.y]]), { mat: '', only: 'collision', surf: { type: 'kill', oneWay: true } });
  spill(k); crest(k, L);
}
const OVER = 27;

/** What ran on when the rest stood still: a tongue of it over the lake, on two frozen jets, with the splash still standing round its upper end. */
function spill(k: TrackKit): void {
  lane(k, SPILL, { mat: 'sorbet', tint: ROAD, thick: 0.9 }); k.sweep(SPILL, (f) => [[f.w + 0.4, -0.6], [f.w * 0.75, -1.8], [0, -2.5], [-f.w * 0.75, -1.8], [-f.w - 0.4, -0.6]], { mat: 'iceWall', smooth: true }); for (const side of [-1, 1] as const) kerb(k, SPILL, { side, mat: 'cream' });
  pad(k, SPILL, 7, { w: 6, l: 6 }); // not further down: over its end at full tilt nobody got round the bend in the wood
  k.deco(() => {
    for (const [x, z0, z1, y1, r] of [[279, -61, -37, 29.2, 2.2], [262, -60, -35, 23.2, 1.9], [272, -10, -32, 27, 1.8]]) k.tube([[x + 4, 1, z0], [x + 2.6, y1 * 0.45, z0 + (z1 - z0) * 0.12], [x + 1, y1 * 0.82, z0 + (z1 - z0) * 0.46], [x, y1, z1]], (u) => r * (1.3 - 0.6 * u), { mat: 'iceWall', sides: 9, step: 2 });
    for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const x = 293 - i * 3.6, h = 6 - i * 0.72, z = -34 + q * (11.3 + (i ? 0 : -0.6)), y = 33.6 - Math.max(0, i - 2) * 1.1; k.tube([[x, y - 1.4, z], [x + 0.3, y + h * 0.45, z + q * 0.7], [x + 0.9, y + h, z + q * 2.2]], (u) => 1.15 - 0.8 * u, { mat: 'iceWall', sides: 7, step: 0.9 }); k.ball(0.7, { mat: 'foam', at: [x + 1.05, y + h + 0.5, z + q * 2.5], seg: 8 }); }
  });
}

const UP = new Vector3(0, 1, 0), rowsOf = (k: TrackKit): { L: number; F: Frame[] } => { const c = k.curve(LEVEL, { step: 1 }); return { L: c.length, F: c.frames }; };
/** A place on the face: `s` units along it, `y` units above the foot of it, `out` in front of the ice. And which way the ice looks there. */
function ice(f: Frame, L: number, y: number, out: number): { p: V3; n: Vector3 } {
  const q = face(f, L), i = Math.max(1, q.findIndex((e) => e[1] >= y)), [a, b] = [q[i - 1], q[i]], u = Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1] || 1))), x = a[0] + (b[0] - a[0]) * u, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = new Vector3().addScaledVector(f.right, -(b[1] - a[1]) / l).addScaledVector(UP, (b[0] - a[0]) / l), p = f.pos.clone().addScaledVector(f.right, x).addScaledVector(UP, y).addScaledVector(n, out); return { p: [p.x, p.y, p.z], n };
}
/** Kibble for whoever takes the high road. */
export function highRoad(k: TrackKit): V3[] { const { L, F } = rowsOf(k); return [58, 68, 78, 88, 98].map((s) => ice(F[Math.round(s)], L, 5.4, 1).p); }

/** Where it breaks: foam. In the old pictures it has claws; here everybody can see whose they are. */
function crest(k: TrackKit, L: number): void {
  const { F } = rowsOf(k), r = k.rng, yaw = (f: Frame): number => Math.atan2(-f.right.x, -f.right.z) / RAD;
  k.prop('foam paw', () => {
    k.tube([[0, -0.6, -3.4], [0, 0.5, -1.6], [0, 0.3, 0.4]], (u) => 2.1 - 0.4 * u, { mat: 'foam', sides: 9, step: 1.2, id: 0.6 }); k.ball(2, { mat: 'foam', at: [0, 0, 0.8], scale: [1.18, 0.8, 1.05], seg: 11, id: 0.6 }); k.ball(1, { ...flat(BEAN, [0, -1.12, 0.6]), scale: [1.05, 0.5, 0.8], seg: 9, id: 0.62 });
    for (const [i, x] of [-1.95, -0.68, 0.68, 1.95].entries()) { const z = i % 3 ? 2.75 : 2.05; k.ball(0.92, { mat: 'foam', at: [x, -0.15, z], scale: [0.86, 0.86, 1.1], seg: 9, id: 0.61 }); k.ball(0.4, { ...flat(BEAN, [x, -0.78, z + 0.1]), scale: [1, 0.55, 1.15], seg: 7, id: 0.63 }); k.cone(0.24, 1.1, { mat: 'crystal', tint: '#8fd0ff', at: [x, -0.3, z + 0.7], rot: [142, 0, 0], sides: 5, id: 0.7 }); }
  }); k.prop('foam', () => { for (const [x, y, z, q] of [[0, 0, 0, 1], [1.2, 0.3, 0.3, 0.72], [-1.1, 0.1, -0.3, 0.8], [0.3, 0.8, -0.4, 0.62]]) k.ball(q, { mat: 'foam', at: [x, y, z], seg: 8, id: 0.6 }); });
  for (let s = 30, i = 0; s < L - 12; s += 2.9, i++) {
    const f = F[Math.round(s)], g = grown(f.s, L), q = face(f, L)[9], d = r.range(-0.5, 0.5), at = (x: number, y: number): V3 => { const p = f.pos.clone().addScaledVector(f.right, x).addScaledVector(UP, y); return [p.x, p.y, p.z]; };
    if (g > 0.5 && i % 3 === 0) k.place('foam paw', { at: at(q[0] + 1.6, q[1] + 1.2 + d), rot: [r.range(8, 30), yaw(f) + r.range(-18, 18), r.range(-8, 8)], scale: (0.5 + 0.8 * g) * r.range(0.9, 1.15), solid: false });
    else if (g > 0.16) k.place('foam', { at: at(q[0] + 0.8, q[1] + 0.6 + d), rot: r.range(0, 360), scale: 0.6 + 1.1 * g * r.range(0.7, 1.1), solid: false });
    if (g > 0.4) { const b = back(f, L)[2]; k.place('foam', { at: at(b[0] + r.range(-3, 4), b[1] + 0.2), rot: r.range(0, 360), scale: 1.1 + r.range(0, 1.1) * g, solid: false }); if (g > 0.75) k.place('foam', { at: at(q[0] - r.range(1.5, 6), q[1] + r.range(3, 7)), rot: r.range(0, 360), scale: r.range(0.18, 0.42), solid: false }); } // and the drops that never came down
  }
  // it had been fishing
  k.prop('caught', () => { k.ball(1.5, { ...shine('#ffffff', [0, 0, 0]), scale: [0.72, 1, 1.7], seg: 11, id: 0.4 }); for (const e of [-1, 1]) { k.ball(0.42, flat(C.white, [e * 0.82, 0.42, 1.5], { seg: 8, id: 0.5 })); k.ball(0.2, flat(C.ink, [e * 1.08, 0.46, 1.68], { seg: 6 })); } k.torus(0.36, 0.13, { ...flat(C.rasp, [0, -0.12, 2.5]), rot: [90, 0, 0], seg: 10, sides: 5 }); });
  for (const [s, y, tint] of [[52, 13, C.mango], [64, 11.4, C.rasp], [80, 14, C.lemon], [93, 11.6, C.mango], [106, 12, C.rasp]] as [number, number, Hex][]) { const f = F[s], i = ice(f, L, y, -0.4); k.place('caught', { at: i.p, rot: [r.range(-16, 4), Math.atan2(i.n.x, i.n.z) / RAD + r.range(-24, 24), r.range(-20, 20)], scale: 1.15, tint, solid: false }); }
}

/** Who lives on it, what is written on it, and what the last lap makes of it. */
export function surfers(k: TrackKit): void {
  const { L, F } = rowsOf(k), board = (c: Hex): void => { k.ball(1, { ...shine(c, [0, 0.12, 0.2]), scale: [0.78, 0.13, 2.7], seg: 12 }); k.box(0.16, 0.03, 4.6, flat(C.white, [0, 0.25, 0.2])); };
  k.prop('surfboard', () => { k.ball(1, { mat: 'shine', at: [0, 2.6, 0], scale: [0.78, 2.7, 0.14], seg: 12, id: 0.5 }); });
  // the school: it has been waiting for the wave to go on since the day it stopped
  for (const [s, x, c] of [[70, 4, C.mango], [76, 1.4, C.mint], [84, 3.4, C.rasp]] as [number, number, Hex][]) { const f = F[s], y = back(f, L)[2][1], p = f.pos.clone().addScaledVector(f.right, f.w + x - 1).addScaledVector(UP, y + 0.1), a = Math.atan2(-f.right.x, -f.right.z) / RAD; k.place('penguin shades', { at: [p.x, p.y, p.z], rot: a + 8, scale: 1.25, solid: false }); k.place('surfboard', { at: [p.x + f.tan.x * 2.4, p.y - 0.4, p.z + f.tan.z * 2.4], rot: [-8, a + 14, 6], scale: 1.1, tint: c, solid: false }); }
  // when she rises it does, after a fashion
  for (const [i, c] of [C.rasp, C.lemon, C.mint].entries()) { const M = new Matrix4(), X = new Vector3(), A = new Vector3(), T = 5.2; k.mover(`surfer${i}`, { solid: false, motion: (t, p, q, c) => {
    const u = (((t / T + i / 3) % 1) + 1) % 1, x = 36 + u * 78, j = Math.floor(x), f = F[j], g = F[j + 1], dive = Math.max(0, 1 - u / 0.07, 1 - (1 - u) / 0.07), h = 13.2 + 1.3 * Math.sin(t * 1.9 + i * 2), a = ice(f, L, Math.min(h, 0.8 * face(f, L)[7][1]), 0.25 - 4.6 * dive), b = ice(g, L, Math.min(h, 0.8 * face(g, L)[7][1]), 0.25 - 4.6 * dive), v = x - j;
    p.set(...a.p).lerp(A.set(...b.p), v); if (c.finalT < 0) p.y = -400; a.n.addScaledVector(UP, 0.7).normalize(); X.crossVectors(a.n, f.tan).normalize(); q.setFromRotationMatrix(M.makeBasis(X, a.n, f.tan)); }, build: () => k.group({ scale: 1.35 }, () => { board(c); k.group({ at: [0, 0.2, 0], rot: [0, 40, 0] }, () => penguin(k, { shades: true, scarf: c })); }) }); }
  // what stands on it, on every lap and for whoever comes this far
  const sign = (p: V3, rot: V3, size: [number, number], text: string, bg: Hex, fg: Hex): void => { k.sign({ at: p, rot, size, text, fg, bg, border: C.navy, font: 'hand' }); };
  sign([286.6, 38.4, 40], [16, -90, 0], [11, 5], "SURF'S UP.\nIT CANNOT COME DOWN", C.cream, C.navy); sign([328, 53.4, 43], [0, -118, 0], [8.4, 4.4], 'NO RUNNING.\nSURFING IS FINE', C.mango, C.navy); k.box(0.45, 9, 0.45, flat(C.stick, [328.3, 44.6, 43.2]));
  sign([289.6, 25.6, -23.6], [0, 96, 0], [8, 4], 'SPILT. SORRY.', C.cream, C.navy);
  for (const [i, x] of [288.6, 291, 293.8, 297].entries()) for (const z of [35.2, 37.6, 41.6, 43.8]) k.place('icicle', { at: [x, 43.9, z + (i % 2)], rot: i * 77 + z * 20, scale: 0.34 + 0.1 * ((i + Math.round(z)) % 3), tint: '#b8f2ff', solid: false });
  for (const [x, y, z] of [[287.2, 45.2, 34.4], [287.4, 45, 37.4], [287.2, 45.3, 42.8], [287.5, 45.1, 45.8]]) k.place('foam', { at: [x, y, z], rot: z * 40, scale: 1.5, solid: false });
  for (const [s, x, y, c] of [[40, 5, 9, '#7fe8ff'], [72, 4, 9, '#9fd8ff'], [104, 4, 9, '#b0a8ff']] as [number, number, number, Hex][]) { const f = F[s], p = f.pos.clone().addScaledVector(f.right, x); k.light([p.x, p.y + y, p.z], c, { radius: 28, intensity: 1.5 }); } k.light([284, 38, -34], '#ffd9a0', { radius: 26, intensity: 1.2 }); k.light([292, 50, 40], '#8ff0ff', { radius: 24, intensity: 1.2 });
}
