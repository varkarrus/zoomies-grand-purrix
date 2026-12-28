// 2:59 AM, what is new to drive on: the way down the pipe and up the jet, the mountain in the bowl, the blanket, the kick, the second hand, the springboard, the table from its far end, and the milk.
import { Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { Road } from '../kit.ts';
import { onBed } from './threeam_bed.ts';
import { table } from './kitchen.ts';
import { FALLEN } from './threeam_fridge.ts';
import { branch } from './threeam_hall.ts';
import { barrel, toaster } from './threeam_gravity.ts';
import { runner } from './threeam_look.ts';
import { BELL, DIAL, ease, mix, outPts, twistPts } from './threeam_plan.ts';
import { lifted } from './threeam_start.ts';
import { M, type NightKit } from './threeam_back_look.ts';
import * as B from './threeam_back_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, UP = new Vector3(0, 1, 0);
/** An outline on the floor plan [x, z], for an extrusion that lies flat. */
const lie = (o: P2[]): P2[] => { const q = o.map(([a, b]): P2 => [a, -b]); let s = 0; q.forEach(([x, y], i) => { const [u, v] = q[(i + 1) % q.length]; s += x * v - u * y; }); return s < 0 ? q.reverse() : q; };

export function paints(k: NightKit): void {
  k.mat('water59', { color: '#ffffff', shade: 'holo', alpha: 0.62, scale: 1, double: true, glsl: 'float live = 1. - uWear.x, h = uv.y - time*34.*live, s = noise(vec2(uv.x*.42, h*.07)), r = noise(vec2(uv.x*1.1 + 7., h*.16)); vec3 c = mix(vec3(.05,.42,.48), vec3(.72,1.,.94), smoothstep(.4, .75, s)); c = mix(c, vec3(1.,.97,.88), smoothstep(.60, .80, r)); albedo = c; alpha *= .10 + .75*smoothstep(.46, .72, s) + .4*smoothstep(.62, .8, r);' });
  k.mat('milk', { color: '#e9e2d2', shade: 'glow', emissive: 0.02, spec: 0.8, scale: 1, foot: 'water', glsl: 'float top = smoothstep(.86, .95, n.y), nn = noise(wpos.xz*.21 + 3.); albedo *= mix(vec3(.42,.60,.62), vec3(.80,.80,.76), smoothstep(-.35, .7, n.y))*mix(.90, 1., smoothstep(.35, .55, nn)); vec2 q = vec2(wpos.x*.965 + wpos.z*.263, wpos.x*.263 - wpos.z*.965); float cx = wpos.x + wpos.z*.273 - 86.3, a = abs(cx), v = (q.y + a*.55)/5.2, w = fwidth(v) + .01, ar = abs(fract(v) - .5); albedo = mix(albedo, vec3(.80,.07,.03), uWear.x*top*smoothstep(.13 + w, .13 - w, ar)*smoothstep(3.3, 3.1, a)*.85);' });
  k.mat('hand59', { color: M.led, shade: 'glow', emissive: 0.12, scale: 1, foot: 'metal', glsl: 'float v = fract(uv.y/3.4 - time*2.6*(1. - uWear.x) + abs(uv.x)*.30), w = fwidth(uv.y)/3.4 + .01, ar = smoothstep(.0, w, v)*smoothstep(.42 + w, .42, v)*step(abs(uv.x), 1.9); albedo = mix(vTint*vec3(.42,.30,.30), vec3(1.,.86,.62), ar*.9); emissive = albedo*(.10 + .34*ar);' });
  k.mat('gong59', { tex: 'dots', color: '#ff4a32', color2: '#fff2c9', scale: 2.4, spec: 0.2 });
  k.mat('post59', { tex: 'sisal', color: '#e0b878', color2: '#9a6a34', surf: 'scratch' });
}

// ------------------------------------------------------------------------------------------------- the sink
/** Whoever falls into the water is not lost. It fills up from below, and what comes up in the middle takes everybody along. */
export function fill(k: NightKit, at: V3): void {
  const ring = (P: P2[], from: number, arc: number): void => { const a = (from + arc / 2) * RAD, s = Math.sin(a), c = Math.cos(a); k.lathe(P, { mat: 'galaxy', at, sides: 6, arc, rot: from, surf: { type: 'slick', foot: 'water', push: [-s * 12 + c * -20, 0, -c * 12 - s * -20] } }); };
  for (let i = 0; i < 12; i++) ring([[4, -24], [7, -21], [10, -19], [17, -17.2], [28.5, -14.6]], i * 30, 30); for (let i = 0; i < 10; i++) ring([[28.5, -14.6], [40, 0.5], [53, 15]], 88 + i * 30.4, 30.4);
  for (let q = 0; q < 4; q++) {
    const a0 = q * 90 + 45, end = a0 < 180 ? -200 : 160, n = Math.max(3, Math.ceil((a0 - end) / 30)), P: V3[] = []; for (let i = 1; i <= n; i++) { const u = i / n, a = mix(a0, end, u) * RAD, r = mix(13.5, 9.5, u); P.push([at[0] + Math.cos(a) * r, mix(-16.4, -5.5, u ** 2), at[2] - Math.sin(a) * r]); }
    k.zone('cannon', [at[0] + Math.cos(a0 * RAD) * 13.4, -17, at[2] - Math.sin(a0 * RAD) * 13.4], [28, 6, 28], { path: [...P, ...B.JET.path], power: 0.5 + n * 0.17 + B.JET.time });
  }
}

/** The strainer over the drain, and what shoots up through the middle of it. */
export function jet(k: NightKit): void {
  const [x, y, z] = B.DRAIN; k.mat('steel59', { color: '#bfd6d8', spec: 1, foot: 'metal' });
  k.extrude(lie([[-211, -68.4], [-226, -66.4], [-242.4, -65.4], [-242.4, -80], [-238, -83], [-236, -98], [-228, -94], [-220, -88], [-211, -84.4]]), 1.2, { mat: 'steel59', rot: [-90, 0, 0], at: [0, y - 0.7, 0], id: 0.33 }); k.cyl(10, 1.2, { mat: 'steel59', at: [x, y - 1.24, z], sides: 40, id: 0.34 });
  k.deco(() => {
    k.torus(9.6, 0.5, { mat: 'chromeg', at: [x, y, z], seg: 44, sides: 6 }); k.torus(5.4, 0.3, { mat: 'glowGold', at: [x, y + 0.05, z], seg: 36, sides: 6 }); for (let i = 0; i < 12; i++) { const a = i * 30 * RAD; k.cyl(0.85, 0.06, { mat: 'dark', at: [x + Math.cos(a) * 7.5, y - 0.02, z + Math.sin(a) * 7.5], sides: 12 }); }
    for (const [a, b] of [[-217, -70], [-224, -69], [-231, -68], [-229.4, -90], [-222, -85.4]]) k.cyl(0.9, 0.06, { mat: 'dark', at: [a, y - 0.06, b], sides: 12 });
  });
  const wall: V3[] = [[-211, y, -67.6], [-226, y, -65.6], [-242.6, y, -64.6]]; k.sweep(wall.map((p) => ({ p })), [[-0.6, -1.4], [-0.6, 5.4], [0.6, 6], [1.6, 5.4], [1.6, -1.4]], { mat: 'nightwall', surf: 'slick', step: 2, caps: true });
  k.theirs(() => runner(k, [...B.pipe.slice(-1), ...B.toJet.slice(1), { p: [-241.2, y, -93] as V3, w: 5 }].map((q) => ({ p: q.p, w: 5 })).reverse(), { ends: 0, lift: 0.1 })); // rugs know one direction, and it is the other one
  // up, over, and in at the door
  const C = k.curve([[x, y, z] as V3, ...B.JET.path].map((p) => ({ p })), { step: 1.5 }), L = C.length; k.deco(() => {
    const path = C.frames.map((f): V3 => [f.pos.x, f.pos.y, f.pos.z]); k.tube(path.slice(0, Math.round(path.length * 0.8)), (u) => 4.4 + 2.4 * u, { mat: 'water59', sides: 16, straight: true }); k.tube(path.slice(0, Math.round(path.length * 0.16)), 1.9, { mat: 'water59', sides: 8, straight: true });
    k.lathe([[9, -0.2], [6.4, 1.2], [4.4, 4], [3.8, 9]], { mat: 'water59', at: [x, y, z], sides: 28 }); for (let i = 0; i < 26; i++) { const f = C.at(L * (0.2 + 0.78 * k.rng.next())), a = k.rng.range(0, 6.28), r = k.rng.range(4.4, 8); k.ball(k.rng.range(0.25, 0.7), { mat: 'milk', at: [f.pos.x + Math.cos(a) * r, f.pos.y + Math.sin(a) * r, f.pos.z + Math.cos(a * 2.3) * 2.4], seg: 14 }); }
  });
  k.zone('cannon', [x, y + 6.5, z], [15, 14, 15], { path: B.JET.path, power: B.JET.time }); k.zone('trigger', [-226, y + 4, -79], [10, 10, 16], { name: 'sfx:geyser' }); k.light([x, y + 8, z], '#aef4e6', { intensity: 1.6, radius: 40, flicker: 'pulse' }); k.light([-222, 38, -104], '#e9fff4', { intensity: 1.1, radius: 40 });
}

// ------------------------------------------------------------------------------------------------- the bowl and the bed
export function mountain(k: NightKit): Road {
  const drop = (f: { pos: Vector3 }): number => Math.max(0.6, f.pos.y - 22.2);
  const R = k.sweep(B.HEAP, (f) => [[-f.w - drop(f) * 0.8, -drop(f)], [-f.w, -0.02], [f.w, -0.02], [f.w + drop(f) * 0.8, -drop(f)]], { mat: 'kibble', smooth: false, step: 1.5, surf: { type: 'ramp', foot: 'dirt' }, id: 0.46 });
  const e = R.frames[R.frames.length - 1], d = drop(e); k.quad([e.pos.x, e.pos.y - 0.02, e.pos.z - e.w], [e.pos.x, e.pos.y - 0.02, e.pos.z + e.w], [e.pos.x + 0.2, e.pos.y - d, e.pos.z + e.w + d * 0.8], [e.pos.x + 0.2, e.pos.y - d, e.pos.z - e.w - d * 0.8], { mat: 'kibble', surf: 'slick' });
  return R;
}
/** The skirting board in the cupboard's last corner has come loose. Whoever is much too fast in there slides along it and out at the door, instead of up the wall beside it. */
export function skirting(k: NightKit): void {
  const P = [[-182, 9], [-176.5, 5], [-171, 1.5]].map(([x, z]) => ({ p: [x, 21.9, z] as V3 })); for (const [h, o] of [[3.4, { mat: 'nightwood' }], [15, { mat: '', only: 'collision' }]] as const) k.sweep(P, [[-0.3, 0], [-0.3, h], [0.3, h], [0.3, 0]], { ...o, surf: 'slick', step: 2, caps: true });
}
/** Between the bowl and the head of the bed a bolster has got stuck. Whoever is stopped on the summit falls on it, and it throws them over. */
export function bolster(k: NightKit): void {
  const [x, y] = [-127.9, 25.6]; k.tube([[x, y, -26], [x, y, -25], [x, y, 7], [x, y, 8]], (u) => (u < 0.01 || u > 0.99 ? 1.2 : 3), { mat: 'pillow', sides: 14, step: 1, straight: true, surf: { type: 'bounce', power: 31, foot: 'cloth' } }); k.deco(() => { for (const z of [-26, 8]) k.ball(1.25, { mat: 'glowGold', at: [x, y, z], seg: 12 }); });
}
/** It is a road all the same: a rug has come along on it (`side` lays it). The sides hang down, on the bed as far as the mattress; round the outside lies a bolster, and on that the pillows say where it goes. */
export function blanket(k: NightKit): void {
  const C = k.curve(B.BLANKET, { step: 1.5 }), F = C.frames, L = C.length, on = (f: (typeof F)[number], x: number, y: number): V3 => [f.pos.x + f.right.x * x + f.up.x * y, f.pos.y + f.right.y * x + f.up.y * y, f.pos.z + f.right.z * x + f.up.z * y];
  const EDGE = onBed(0)[0], out = 1.3, hem = (f: (typeof F)[number], q: 1 | -1): P2[] => { // outwards from the rug's edge: a hand's breadth of quilt, and then down
    const a = f.w - 0.3, b = f.w + out, slope = q > 0 ? 1.2 : 0.5, [px, py] = on(f, q * b, -0.15); let d = 1; for (let i = 0; i < 4; i++) { const w = q * (b + slope * d), z = f.pos.z + f.right.z * w; d = Math.max(0.3, py - onBed(EDGE - Math.min(EDGE, f.pos.x + f.right.x * w), Math.max(-15.9, Math.min(15.9, z - onBed(0)[2])), -0.3)[1]); }
    const free = ease((px - EDGE + 1) / 3), wave = 0.35 * Math.sin(f.s * 0.9); return [[a, -0.12], [b, -0.15], [b + mix(slope * d, 0.35, free) * 0.5, -0.15 - mix(d, 2.8 + wave, free) * 0.5], [b + mix(slope * d, 0.6 + wave * 0.6, free), -0.15 - mix(d, 2.8 + wave, free)]];
  };
  for (const q of [-1, 1] as const) k.sweep(B.BLANKET, (f) => { const r = hem(f, q).map(([x, y]): P2 => [q * x, y]); return q > 0 ? r : r.reverse(); }, { mat: 'quilt', smooth: true, step: 1.5, surf: { type: 'road', foot: 'cloth' }, id: 0.43 });
  // a bolster along the outside and a thin one along the inside of the bend, both until the rug has turned over so far that nobody drifts off it any more, and what one hits there
  const E = k.curve([...B.BLANKET, ...B.islandPts(-64, -48)], { step: 1.5 }).frames; for (const [q, s0, r, h] of [[-1, 9, 1.5, 4.6], [1, 19, 1.2, 2.9]] as const) {
    const G = E.filter((f) => f.s > s0), n = G.length - 1, at = (f: (typeof G)[number]): V3 => on(f, q * (f.w + r - 0.15), r - 0.35); k.tube(G.map(at), (u) => r * Math.min(1, 0.5 + 8 * Math.min(u, 1 - u)), { mat: 'pillow', sides: 12, solid: false });
    k.sweep(G.map((f) => ({ p: on(f, q * (f.w + 0.15), 0), up: [f.up.x, f.up.y, f.up.z] as V3 })), [[-0.3, -1], [-0.3, h - 0.8], [0, h], [0.3, h - 0.8], [0.3, -1]] /* no ledge on top: nobody shall pull himself up on it and roll off on the other side */, { mat: '', only: 'collision', surf: 'slick', step: 2 }); k.deco(() => { for (const u of [0, 1]) k.ball(r * 0.4, { mat: 'glowGold', at: at(G[u * n]), seg: 10 }); });
  }
  k.box(14, 1, 18, { mat: '', only: 'collision', surf: 'kill', at: [-63.5, 18, 8] }); // between the bed and the island there is only a hole, and nobody shall walk about at the bottom of it
  const sign = (s: number, w: number, h: number, o: { icon?: 'arrowR'; text?: string }): V3 => { const f = C.at(s), eye = C.at(s - 24), p = on(f, -f.w - 1.7, 2.3 + h / 2), yaw = Math.atan2(eye.pos.x - p[0], eye.pos.z - p[2]) / RAD; k.group({ at: p, rot: yaw }, () => { k.deco(() => k.box(w, h, 1.5, { mat: 'pillow', at: [0, -h / 2, -0.8], round: 0.7 })); k.sign({ at: [0, 0, 0.02], size: o.text ? [w - 1, h - 0.8] : [h - 0.9, h - 0.9], fg: '#c2140e', font: 'display', ...o }); }); return on(f, -f.w - 2.8, 4.4); };
  const P = [sign(12, 8.6, 4.8, { text: 'NO CATS\nON THE BED' }), ...[0.42, 0.55, 0.68, 0.81, 0.94].map((u) => sign(L * u, 5.4, 4.8, { icon: 'arrowR' }))]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], f = C.at(mix(12, L * 0.42, i === 1 ? 0.5 : 0)), m: V3 = i === 1 ? on(f, -f.w - 2.8, 3.9) : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.5, (a[2] + b[2]) / 2]; k.tube([a, m, b], 0.22, { mat: 'glowGold', sides: 6, solid: false }); }
  k.zone('trigger', [-74, 33, -9], [6, 9, 15], { name: 'sfx:toaster' }); k.light([-62, 47, 8], '#ffd9a0', { intensity: 0.8, radius: 34 });
}
/** Somebody is tired of cats on the island and has hung up a net. It leaves the road alone, but nobody glides straight there from the summit of the bowl any more. */
export function net(k: NightKit): void {
  const x = -87, z0 = 9.6, z1 = 74, y0 = 6, n = 34, top = (u: number): number => mix(37, 46, ease(u * 3)) - 2.2 * Math.abs(Math.sin(u * Math.PI * 3)), at = (u: number, y: number): V3 => [x + 0.5 * Math.sin(u * 44), y, mix(z0, z1, u)];
  k.mat('net59', { color: '#d8fff4', shade: 'glass', alpha: 0.5, emissive: 0.12, double: true, scale: 1, glsl: 'vec2 q = vec2(wpos.x + wpos.z, wpos.y)/1.5, g = abs(fract(q) - .5), w = fwidth(q) + .001; float far = smoothstep(.5, .16, max(w.x, w.y)), t = max(smoothstep(.45 - w.x, .45 + w.x, g.x), smoothstep(.45 - w.y, .45 + w.y, g.y)); alpha *= mix(.24, .10 + .75*t, far);' });
  k.box(0.4, 40, z1 - z0, { mat: '', only: 'collision', surf: 'slick', at: [x, y0, (z0 + z1) / 2] }); k.box(19, 27, 0.4, { mat: '', only: 'collision', surf: 'slick', at: [x + 9.5, y0, z0] }); // and round the corner, as far as the blanket
  k.deco(() => {
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; k.quad(at(a, y0), at(b, y0), at(b, top(b)), at(a, top(a)), { mat: 'net59' }); }
    k.quad([x, y0, z0], [x + 20, y0, z0], [x + 20, y0 + 25.6, z0], [x, y0 + 27, z0], { mat: 'net59' }); k.tube([[x, y0 + 27, z0], [x + 10, y0 + 25.4, z0], [x + 22.2, y0 + 26, z0]], 0.3, { mat: 'glowGold', sides: 6 });
    k.tube(Array.from({ length: n + 1 }, (_, i) => at(i / n, top(i / n))), 0.3, { mat: 'glowGold', sides: 6 }); for (const u of [0, 1 / 3, 2 / 3, 1]) { const h = top(u) + 1.4; k.cyl(0.55, h - y0 + 2, { mat: 'timber', at: [x, y0 - 2, mix(z0, z1, u)], sides: 10 }); k.ball(1.1, { mat: 'glowGold', at: [x, h + 0.6, mix(z0, z1, u)], seg: 12 }); }
  });
}
/** One foot after the other, for no reason. */
export const kick = (t: number, f: number): number => { const x = (((t * 0.9 + f * 0.5) % 1) + 1) % 1; return x < 0.12 ? -0.85 * ease(x / 0.12) : x < 0.5 ? -0.85 * (1 - ease((x - 0.12) / 0.38)) : 0; };
export function flights(k: NightKit): void {
  for (const q of [B.KICK, B.KICK2]) { k.zone('cannon', q.at, q.size, { path: q.path, power: q.time }); k.zone('trigger', [q.at[0] - 3, q.at[1], q.at[2]], q.size, { name: 'sfx:catapult' }); }
  // over the right shoulder on the way up, and once more on the way down, both evenly: they have to stand before the big pull between them
  barrel(k, [B.KICK2.from, ...B.KICK2.path], 1, -1, 0.75, [9, 9]); barrel(k, [B.OFF, ...B.DOWN], -1, -1, 0.55, [44, 12]);
  // where falling goes up: from the open air to a line on the worktop overhead
  k.zone('gravity', [-68, 47, (B.LETGO + 11) / 2], [44, 24, B.LETGO - 11], { dir: [0, -1, 0] }); k.zone('cannon', [-61, 46, B.LETGO + 1], [44, 22, 6], { path: B.DOWN, power: 1.6 }); // as low as the zone itself: whoever glides along under the worktop comes down in the same place
}
/** Behind the bend and loaded, but only to look at: nobody can say that the bend came as a surprise. */
export const toast = (k: NightKit): void => { const was = k.drop; k.drop = (kind) => kind === 'cannon'; toaster(k, [-50.4, 42.4, -22.4], -40, true); k.drop = was; };

// ------------------------------------------------------------------------------------------------- the clock
export function hands(k: NightKit): void {
  const [x, y, z] = DIAL.c, h = B.SECOND * RAD, push: V3 = [Math.sin(h) * 8, 0, Math.cos(h) * 8];
  // 59, 60, no, 59: it tries once a second, and it goes our way
  k.mover('second59', { motion: (t, p, q, c) => { const s = B.still(t, c), u = s - Math.floor(s), a = 1.8 * (u < 0.1 ? u / 0.1 : 1 - ease((u - 0.1) / 0.5)); p.set(x, y + B.HAND, z); q.setFromAxisAngle(UP, (B.SECOND - 180 - a) * RAD); }, build: () => {
    k.box(5.4, 0.5, 42, { mat: 'hand59', at: [0, -0.5, 0], surf: { type: 'road', foot: 'metal', push }, id: 0.66 }); k.deco(() => { for (const q of [-1, 1]) k.box(0.4, 0.62, 42.4, { mat: 'glowGold', at: [q * 2.75, -0.52, 0] }); k.cyl(1.6, 0.06, { mat: 'brass', at: [0, 0.02, 0], sides: 20 }); });
  } });
  // the other two go the wrong way. They have come off and are above such things
  for (const [name, len, w, rate, end, high] of [['minute59', 25, 1.5, 46, 6, 12.5], ['hour59', 17, 1.9, 9, 270, 10.6]] as [string, number, number, number, number, number][]) k.mover(name, { solid: false, motion: (t, p, q, c) => {
    const s = B.still(t, c), n = Math.floor(s), a = rate * (n + ease((s - n) * 2)), f = B.stuck(c, 0, 2.4); p.set(x, y + high + Math.sin(s * 0.9 + len) * 0.4, z); q.setFromAxisAngle(UP, (f ? mix(a, a + (((end - a) % 360) + 360) % 360, f) : a) * RAD);
  }, build: () => { k.extrude([[-w, 4], [w, 4], [w, len - 1.2], [0, len + 2], [-w, len - 1.2]], 0.7, { mat: 'handblack', rot: [-90, 0, 0] }); for (const q of [-1, 1]) k.box(0.3, 0.8, len + 2, { mat: 'glowGold', at: [q * w, -0.02, -(len - 6) / 2] }); k.cyl(2.6, 1, { mat: 'brass', at: [0, -0.1, 0], sides: 20 }); } });
}
/** The minute hand of the kitchen clock, once: today it is a springboard, and the bell is the trampoline. */
export function springboard(k: NightKit): void {
  k.road(B.BOARD.map((p) => ({ p, w: 3.8 })), { mat: 'handblack', thick: 0.6, step: 1.5, surf: 'ramp' }); k.theirs(() => runner(k, B.BOARD.map((p) => ({ p, w: 3 })).reverse(), { ends: 0, lift: 0.1 }));
  // a large splinter of the clock's glass has got stuck in the gap: nobody glides from the bell straight to the last hour and saves themselves the others
  k.group({ at: [-69.4, 6, 148.4], rot: [0, 98, 0] }, () => { const P: P2[] = [[-10, 4], [-2.5, -5], [3.2, -1.5], [3.6, 8], [1.4, 18], [-3.4, 13.5], [-9, 16.5]]; k.extrude(P, 0.5, { mat: 'crystal', surf: 'slick' }); k.deco(() => P.forEach(([u, v], i) => { const [m, n] = P[(i + 1) % P.length]; k.tube([[u, v, 0.25], [m, n, 0.25]], 0.13, { mat: 'glowIce', straight: true, sides: 4, step: 30 }); })); });
  const [x, y, z] = BELL.at; k.group({ at: [x + 1.4, y + BELL.r + 0.5, z + 0.4], rot: [0, 0, 11] }, () => { k.cyl(7, 0.5, { mat: 'gong59', surf: { type: 'bounce', power: 30, foot: 'metal' }, sides: 36 }); k.torus(7, 0.34, { mat: 'glowGold', at: [0, 0.42, 0], seg: 36, sides: 6, solid: false }); });
  k.box(86, 0.4, 60, { mat: '', at: [-1.5, 12.75, 136], only: 'collision', surf: 'kill' }); // the crisper drawer below the window has no way out on this side
  k.zone('trigger', [x, y + 12, z], [12, 6, 12], { name: 'sfx:gong' });
  // nobody wants to get out at its side any more, and from there it is only a leap to the last hour
  const P = Array.from({ length: 8 }, (_, i): P2 => { const t = (46 + i * 11.9) * RAD; return [Math.sin(t) * BELL.r, Math.cos(t) * BELL.r]; }); k.lathe(P, { mat: 'bell', at: BELL.at, sides: 8, arc: 50, rot: 216, surf: 'slick' }); k.deco(() => k.lathe(P.map(([a, b]): P2 => [a - 0.5, b]), { mat: 'bell', at: BELL.at, sides: 8, arc: 50, rot: 216 }));
}

/** A cord on either side of the last steps to the bell: from the island one arrives fast and downhill, and the door is no wider than the road. */
export function cords(k: NightKit): void {
  const F = k.curve([...outPts().slice(0, -1), ...twistPts()], { step: 1.5 }).frames.filter((f) => f.pos.z > 101 && f.pos.z < 121), at = (f: (typeof F)[number], q: number, y: number): V3 => [f.pos.x + f.right.x * q * (f.w + 0.7) + f.up.x * y, f.pos.y + f.right.y * q * (f.w + 0.7) + f.up.y * y, f.pos.z + f.right.z * q * (f.w + 0.7) + f.up.z * y];
  for (const q of [-1, 1]) {
    k.tube(F.map((f, i) => at(f, q, 2.7 - 0.5 * Math.abs(Math.sin((i * Math.PI) / 5)))), 0.32, { mat: 'glowGold', sides: 6, solid: false }); k.deco(() => { for (let i = 0; i < F.length; i += 5) { k.tube([at(F[i], q, -0.6), at(F[i], q, 3.1)], 0.26, { mat: 'handblack', sides: 6 }); k.ball(0.6, { mat: 'glowGold', at: at(F[i], q, 3.4), seg: 10 }); } });
    k.sweep(F.map((f) => ({ p: at(f, q, 0) })), [[-0.3, -1], [-0.3, 5], [0.3, 5], [0.3, -1]], { mat: '', only: 'collision', surf: 'slick', step: 2 });
  }
}
/** The hallway's side entrance has got a bannister: one comes down there, now, and quicker than one thinks. */
export function bannister(k: NightKit): void {
  const P = [...branch()].reverse(), C = k.curve([{ p: FALLEN[1] }, ...P.map((q) => ({ p: q.p }))], { step: 1.5 }), out = (f: { s: number }): number => mix(4.2, 2.3, ease((f.s / C.length - 0.3) / 0.6)), edge = C.frames.filter((f) => f.s > 8 && f.s < C.length - 2), top = edge.map((f): V3 => [f.pos.x + f.right.x * out(f), f.pos.y + 2.4, f.pos.z + f.right.z * out(f)]);
  k.tube(top, 0.34, { mat: 'glowGold', sides: 6, solid: false }); k.deco(() => { for (let i = 0; i < top.length; i += 3) k.tube([[top[i][0], top[i][1] - 3, top[i][2]], top[i]], 0.2, { mat: 'handblack', sides: 5 }); });
  k.sweep(edge.map((f) => ({ p: [f.pos.x + f.right.x * out(f), f.pos.y, f.pos.z + f.right.z * out(f)] as V3 })), [[-0.3, -1], [-0.3, 5], [0.3, 5], [0.3, -1]], { mat: '', only: 'collision', surf: 'slick', step: 2 });
}

// ------------------------------------------------------------------------------------------------- over the table, from its far end
export function farTable(k: NightKit): void {
  k.mend = (o) => (o.mat === 'woodFlat' && o.at?.[0] === 113 ? null : o.mat === 'runner' ? { ...o, tint: '#ffb98a' } : o); lifted(k, () => table(k)); k.mend = (o) => o; k.mine(() => lifted(k, () => { k.boostPad([102, 7.67, 30], 160.6, { w: 6 }); k.boostPad([108.6, 7.67, 12], 160.6, { w: 6 }); k.boostPad([113.6, 7.67, -14], 172, { w: 6 }); }));
  // the kettle's steam reaches higher today: from the threshold of the fridge to the end of the table
  k.zone('wind', [77, 26, 84], [46, 46, 46], { dir: [0, 120, 0], power: 21 });
}

// ------------------------------------------------------------------------------------------------- the milk
/** It has been falling up all night. When the clock gets stuck, it stays where it is, and that is a road. */
export function milk(k: NightKit): void {
  B.MILK.forEach(({ at, r }, i) => k.mover(`milk${i}`, {
    motion: (t, p, q, c) => { const s = B.still(t, c), x = (((s * 0.17 + i * 0.37) % 1) + 1) % 1, f = B.stuck(c, 0.6 + i * 0.35, 3.4), low = at[1] - 62 + x * 124; p.set(at[0] + (1 - f) * Math.sin(s * 0.7 + i) * 3, mix(low, at[1], f), at[2]); q.setFromAxisAngle(UP, (1 - f) * s * 0.5); },
    build: () => {
      const n = 26, edge = (a: number): number => r * (1 + 0.07 * Math.sin(a * 3 + i) + 0.05 * Math.sin(a * 5 + i * 2)), out = Array.from({ length: n }, (_, j): P2 => { const a = (j / n) * Math.PI * 2; return [Math.cos(a) * edge(a), Math.sin(a) * edge(a)]; }); k.extrude(out, 1.1, { mat: 'milk', rot: [-90, 0, 0], at: [0, -1.1, 0], id: 0.4 });
      if (i === 2) k.boostPad([0, 0.08, 0], 164.7, { w: 6 });
      k.deco(() => { k.lathe([[0, -5.5], [1.6, -4.6], [2.4, -3], [4.6, -1.6], [r * 0.86, -0.9]], { mat: 'milk', sides: 20, id: 0.4 }); for (let j = 0; j < 14; j++) { const a = (j / 14) * Math.PI * 2 + i; if (Math.abs(Math.cos(a + 1.305)) > 0.6) continue; /* nothing in the way, neither where one comes from nor where one goes */ const e = edge(a) + 0.3, h = 0.6 + ((j * 7) % 5) * 0.34; k.tube([[Math.cos(a) * (e - 0.7), -0.7, Math.sin(a) * (e - 0.7)], [Math.cos(a) * (e + 0.5), h * 0.4, Math.sin(a) * (e + 0.5)], [Math.cos(a) * (e + 1.1), h, Math.sin(a) * (e + 1.1)]], (u) => 0.55 - 0.25 * u, { mat: 'milk', sides: 6, step: 0.7, id: 0.4 }); k.ball(0.5, { mat: 'milk', at: [Math.cos(a) * (e + 1.4), h + 0.5, Math.sin(a) * (e + 1.4)], seg: 10, id: 0.4 }); } });
    },
  }));
  // milk in front of a fridge is easy to overlook: when it has come to rest, somebody hangs out a sign
  k.mover('milksign', { solid: false, motion: (t, p, q, c) => { const f = B.stuck(c, 2, 1.2); p.set(63.4, f ? mix(60, 28.4, f) : -4000, 122.6); q.setFromAxisAngle(UP, (-90 + 3 * Math.sin(B.still(t, c))) * RAD); }, build: () => {
    k.deco(() => { k.box(13.4, 7.4, 0.5, { mat: 'handblack', at: [0, -3.7, -0.4], round: 0.2 }); for (const x of [-4.6, 4.6]) k.cyl(0.14, 40, { mat: 'handblack', at: [x, 3.6, -0.4], sides: 5 }); }); k.sign({ at: [0, 0, 0], size: [12.6, 6.6], text: '< MILKY\nWAY OUT', fg: '#fff9ec', bg: '#7c1420', font: 'display', glow: 0.8 });
  } });
}
