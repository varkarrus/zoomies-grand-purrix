// KITTEN SCHOOL, part 7: the big toys that fill the floor between the lanes. Landmarks, nobody has to touch them.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { gloss, grow, paint, stroke, type P2 } from '../props/home.ts';
import { C, vec } from './school_look.ts';

/** The kittens' express. Always late, never stops. */
export function train(k: TrackKit): void {
  const x0 = -30, x1 = 4, z = -54.5, R = 6, L = (x1 - x0) * 2 + Math.PI * 2 * R; const at = (s: number): [number, number, number] => { // x, z, yaw of a point on the oval, s in units
    let q = ((s % L) + L) % L; const len = x1 - x0; if (q < len) return [x0 + q, z - R, Math.PI / 2]; q -= len; if (q < Math.PI * R) { const a = q / R; return [x1 + R * Math.sin(a), z - R * Math.cos(a), Math.PI / 2 - a]; } q -= Math.PI * R; if (q < len) return [x1 - q, z + R, -Math.PI / 2]; q -= len; const a = q / R; return [x0 - R * Math.sin(a), z + R * Math.cos(a), -Math.PI / 2 - a];
  };
  k.deco(() => { const P = Array.from({ length: 60 }, (_, i) => at((i / 60) * L)), F = k.curve(P.map(([x, zz]) => ({ p: [x, 0.12, zz] as V3 })), { step: 1, closed: true }).frames; k.add(G.sweep(F, [[-2.2, 0], [2.2, 0]], { smooth: true, closed: true }), { mat: 'rails', id: 0.35 }); });
  const car = (i: number, build: () => void): void => { k.mover(`express${i}`, { solid: false, motion: (t, p, q) => { const [x, zz, yaw] = at(t * 9 - i * 6.6); p.set(x, 0.3 + 0.05 * Math.sin(t * 17 + i), zz); q.set(0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)); }, build: () => { for (const s of [-1, 1]) for (const w of [-1.5, 1.5]) k.cyl(0.85, 0.5, gloss(C.ink, [s * 1.4 - 0.25, 0.85, w], { rot: [0, 0, -90], sides: 14 })); build(); } }); };
  car(0, () => { k.box(3, 1, 6, gloss(C.rasp, [0, 1, 0])); k.cyl(1.25, 3.8, gloss(C.teal, [0, 3.1, -0.9], { rot: [90, 0, 0], sides: 16 })); k.box(3, 3.4, 2.3, gloss(C.rasp, [0, 2, -1.8])); k.box(3.6, 0.4, 3, gloss(C.sun, [0, 5.4, -1.8])); k.cyl(0.5, 1.6, gloss(C.ink, [0, 4.1, 2], { r2: 0.75, sides: 12 })); k.ball(0.42, H.lamp('#ffe9a8', [0, 3.2, 3])); for (const s of [-1, 1]) { k.ball(0.3, paint(C.white, [s * 0.5, 3.5, 2.8])); k.ball(0.15, paint(C.ink, [s * 0.5, 3.5, 3.05])); k.cone(0.5, 0.9, gloss(C.teal, [s * 0.8, 4.05, 1.9], { sides: 4 })); } });
  const tray = (c: string): void => { k.box(3, 0.5, 5, gloss(c as '#ffffff', [0, 1, 0])); for (const s of [-1, 1]) { k.box(0.3, 1.7, 5, gloss(c as '#ffffff', [s * 1.35, 1.2, 0])); k.box(3, 1.7, 0.3, gloss(c as '#ffffff', [0, 1.2, s * 2.35])); } k.box(0.4, 0.3, 1.8, paint(C.ink, [0, 1.1, 3.2])); };
  car(1, () => { tray(C.sun); k.ball(1.25, gloss(C.rasp, [0, 2.6, -0.8])); k.ball(1, gloss(C.blue, [0.2, 2.5, 1.2])); }); car(2, () => { tray(C.blue); k.box(1.7, 1.7, 1.7, paint(C.beech, [0, 1.5, -1])); k.box(1.4, 1.4, 1.4, paint(C.orange, [0.2, 1.5, 1], { rot: 20 })); k.box(1.2, 1.2, 1.2, paint(C.leaf, [-0.1, 3.2, -0.9], { rot: 32 })); }); car(3, () => { tray(C.leaf); H.toyMouse(k, [0, 1.6, 0], { scale: 2.1, color: '#cfc2d8' }); });
  // the landscape: trees from the toy box, a mountain with a tunnel, both free with breakfast
  k.prop('toytree', () => k.deco(() => { k.cyl(1.3, 0.3, gloss('#8fd05f', undefined, { sides: 14 })); k.cyl(0.32, 1.2, paint(C.timber, [0, 0.3, 0], { sides: 7 })); k.lathe([[0.4, 1.3], [1.75, 1.1], [1.9, 1.5], [0.85, 3.1], [1.35, 3], [1.45, 3.35], [0.55, 4.7], [0.95, 4.65], [1, 4.95], [0, 6.6]], gloss('#ffffff', undefined, { sides: 12 })); }));
  for (const [i, [x, zz, s]] of ([[-27, -55.6, 1.15], [-23.4, -53, 0.8], [-22.6, -56.8, 0.95], [1.4, -53.4, 0.85], [2.2, -56.4, 1.1], [-34.4, -47.4, 0.7], [8.6, -61.8, 0.7]] as V3[]).entries()) k.place('toytree', { at: [x, 0, zz], scale: s, tint: [C.leaf, '#58a04a', '#8cc152'][i % 3], solid: false });
  const box: V3 = [-10, 0, z + R]; k.deco(() => {
    k.group({ at: [box[0] - 7.5, 0, box[2]], rot: 90 }, () => { const w = 3.1, h = 9.4, way: P2[] = [[-2.3, 0], [-2.3, 4.3], ...H.arc(0, 4.3, 2.3, 2.3, 180, 0, 9).slice(1, -1), [2.3, 4.3], [2.3, 0]]; k.extrude([[-w, 0], ...way, [w, 0], [w, h], [-w, h]], 15, { ...paint('#ffc94f'), at: [0, 0, 7.5] }); for (const e of [0, 1]) k.group({ at: [0, 0, e ? 15.04 : -0.04], rot: e ? 0 : 180 }, () => { k.add(stroke(way, 0.9), paint(C.white)); k.add(H.flat(grow(H.FISH, 0.8, 0.8, 0, 8)), paint(C.rasp, [0, 0, 0.02])); }); });
    for (const s of [-1, 1]) k.group({ at: [box[0], 0, box[2] + s * 3.12], rot: s > 0 ? 0 : 180 }, () => { k.add(H.flat([[-7.5, 0], [7.5, 0], [7.5, 2.3], [2, 3.2], [-3, 2.4], [-7.5, 3.4]]), paint(C.rasp, [0, 0, 0.02])); k.add(H.flat(grow(H.CATHEAD, 2.1, 2.1, 4.7, 4.9)), paint(C.orange, [0, 0, 0.05])); H.decals(k, H.face('grin'), [4.7, 4.6, 0.08], { scale: 1.9 }); [H.FISH, H.STAR, H.FISH, H.HEART, H.FISH].forEach((q, i) => k.add(H.flat(grow(q, 0.62, 0.62)), paint(i % 2 ? C.cream : '#e8952f', [[-6.6, -5, -1.2, 1.4, 6.8][i], [3.9, 8.6, 8.8, 3.9, 8.4][i], 0.04], { rot: [0, 0, i * 53] }))); });
    k.box(14.6, 0.1, 1.6, paint('#fff1c4', [box[0], 9.42, box[2]], { rot: [0, 3, 0] })); // the flap, taped
  });
  for (const s of [-1, 1]) { const f = (x: number, y: number, size: [number, number], text: string, fg: string, tilt = 0): void => { k.sign({ at: [box[0] + s * x, y, box[2] + s * 3.24], rot: [0, s > 0 ? 0 : 180, tilt], size, text, font: 'display', fg: fg as '#ffffff' }); }; f(-2.1, 6.6, [8.8, 2.9], 'MEOWSLI', C.rasp, 3); f(-2.4, 1.25, [9, 1.5], 'now with tunnel', C.white); }
  k.spectator([box[0] + 3.4, 9.5, box[2] - 0.4], 20, { pose: 'sleep', coat: 0 }); k.deco(() => { H.bookStack(k, [-15.4, 0, z - 0.4], { scale: 1.5, seed: 5 }); });
  // the signal has been on 'nap' since the timetable was printed
  k.group({ at: [-35.4, 0, z + 1.4], rot: -90 }, () => k.deco(() => { k.cyl(0.9, 0.4, gloss(C.ink)); k.cyl(0.22, 7, gloss(C.white, undefined, { sides: 8 })); k.box(1.5, 3, 0.9, { ...gloss(C.ink, [0, 5, 0]), round: 0.3 }); for (const s of [-0.4, 0.4]) { k.ball(0.48, gloss('#5b2436', [0, 7.2, s])); k.ball(0.48, H.lamp('#ffd23f', [0, 5.9, s])); } }));
}

/** The toy drum in the inside of the last bend: too high to leap onto and too smooth to climb, or the shortest way home would lead straight over the floor behind the crayons. Somebody has found the one place where nobody drums. */
export function drum(k: TrackKit): void {
  const R = 9, h = 7.4, n = 10; k.cyl(R, h, { ...gloss(C.rasp), only: 'collision', surf: 'slick', sides: 28 });
  k.deco(() => {
    k.cyl(R - 0.3, h - 0.6, gloss(C.rasp, [0, 0.3, 0], { sides: 28 })); k.cyl(R - 0.45, 0.3, paint(C.cream, [0, h - 0.32, 0], { sides: 28 })); for (const y of [0.55, h - 0.55]) k.lathe([[R - 0.4, y - 0.55], [R, y - 0.45], [R, y + 0.45], [R - 0.4, y + 0.55]], gloss(C.sun, undefined, { sides: 28 }));
    const at = (i: number, y: number): V3 => { const a = (i / n) * Math.PI; return [Math.sin(a) * (R - 0.12), y, Math.cos(a) * (R - 0.12)]; }; for (let i = 0; i < 2 * n; i++) { const a = at(i, i % 2 ? 1 : h - 1), b = at(i + 0.5, h / 2), c = at(i + 1, i % 2 ? h - 1 : 1); k.add(H.bar(a, b, 0.13, 0.13, 5), paint(C.white)); k.add(H.bar(b, c, 0.13, 0.13, 5), paint(C.white)); k.ball(0.34, gloss(C.blue, a, { seg: 6 })); }
    for (const [x, z, r] of [[2.2, -2.6, 24], [0.4, -4.4, 52]]) k.group({ at: [x, h + 0.32, z], rot: r }, () => { k.cyl(0.3, 9, paint(C.beech, [-4.5, 0, 0], { rot: [0, 0, -90], sides: 8 })); k.ball(0.62, gloss(C.teal, [4.7, 0.1, 0], { seg: 10 })); });
  });
  k.spectator([-1.6, h, 2.6], 200, { pose: 'sleep', coat: 0 });
}

/** A tent for reading in, with a torch. */
export function tent(k: TrackKit): void {
  k.group({ at: [-16, 0, 37], rot: 18 }, () => {
    const n = 7, R = 11, h = 22, ring = Array.from({ length: n + 1 }, (_, i): V3 => { const a = 0.42 + (i / n) * (6.2832 - 0.84); return [Math.sin(a) * R, 0, Math.cos(a) * R]; }); k.deco(() => {
      for (let i = 0; i < n; i++) { const a = ring[i], b = ring[i + 1], t = 0.09; k.quad(a, b, [b[0] * t, h, b[2] * t], [a[0] * t, h, a[2] * t], { mat: 'tent', uvRot: 0 }); }
      for (const p of ring) k.add(H.bar(p, [-p[0] * 0.26, h * 1.26, -p[2] * 0.26], 0.42, 0.3, 7), paint(C.timber)); const l = ring[0], r = ring[n]; for (const [p, s] of [[l, 1], [r, -1]] as const) k.quad([p[0], 0, p[2]], [p[0] + s * 4.6, 0, p[2] + 3], [p[0] * 0.4 + s * 1.4, h * 0.6, p[2] * 0.4 + 1.6], [p[0] * 0.3, h * 0.7, p[2] * 0.3], { mat: 'tent' });
      k.cyl(R - 0.8, 0.3, { mat: 'p-home-dots', tint: C.lilac, at: [0, 0, 0], sides: 24 }); H.cushion(k, [-3.4, 0.3, 1.4], { cloth: 'knit', size: 1.6, color: C.rasp }); H.bookStack(k, [4.4, 0.3, 3], { scale: 1.2, seed: 9 }); H.floorLamp(k, [3.6, 0.3, -2.4], { scale: 0.5, light: false });
    }); k.spectator([-0.4, 0.3, 4], 18, { pose: 'loaf' }); k.spectator([-3.4, 1.7, 1.4], 30, { pose: 'sleep' }); k.light([1, 7, 3], '#ffca7a', { intensity: 1.6, radius: 24 });
  });
}

const GLOBE = `vec2 q = uv*.13; float n = fbm(q + 3.) + .35*fbm(q*3.1 + 8.); vec3 sea = ${vec('#58b7dc')}, land = ${vec('#7fc05c')}; float e = fwidth(n) + .012; vec3 c = mix(sea, ${vec('#fff3cf')}, smoothstep(.72 - e, .72 + e, n)); c = mix(c, land, smoothstep(.76 - e, .76 + e, n)); c = mix(c, ${vec('#e2b45c')}, smoothstep(.95 - e, .95 + e, n)); vec2 g = abs(fract(uv/4.35) - .5); c = mix(c, vec3(1.), .35*smoothstep(.47, .485, max(g.x, g.y))); albedo = c;`;
/** The world, as far as it has been smelled. */
export function globe(k: TrackKit): void {
  k.mat('globe', { color: '#ffffff', scale: 1, spec: 0.4, glsl: GLOBE }); k.mat('tent', { tex: 'stripes', color: '#fff1d6', color2: '#f2a03f', scale: 7, double: true }); k.mat('rails', { color: '#ffffff', scale: 1, glsl: `float a = abs(uv.x), w = fwidth(uv.x) + .02, s = abs(fract(uv.y/1.7) - .5)*1.7; if (s > .42 && abs(a - 1.4) > .2) discard; albedo = abs(a - 1.4) < .2 ? ${vec('#e9eef5')} : ${vec('#a2683f')};` });
  const at: V3 = [22, 0, 38]; k.group({ at }, () => { k.cyl(6, 1.2, gloss(C.timber, [0, 0, 0], { r2: 5, sides: 26 })); k.cyl(1.2, 4, gloss(C.timber, [0, 1.2, 0], { sides: 12, r2: 0.8 })); k.deco(() => k.group({ at: [0, 14, 0], rot: [0, 30, 23] }, () => { k.add(H.pipe(H.arc(0, 0, 9.4, 9.4, -90, 90, 18).map(([x, y]): V3 => [x, y, 0]), 0.45, { sides: 7 }), H.metal(H.GOLD)); for (const s of [-1, 1]) k.cyl(0.6, 1.8, H.metal(H.GOLD, [0, s * 9.2 - 0.9, 0], { sides: 10 })); })); });
  k.mover('globe', { solid: false, motion: (t, p, q) => { const a = t * 0.16, c = Math.cos(a / 2), s = Math.sin(a / 2), l = 0.2, L = Math.sqrt(1 - l * l); p.set(at[0], at[1] + 14, at[2]); q.set(-l * s * 0.5, L * s, l * c, L * c).normalize(); }, build: () => { k.ball(8.3, { mat: 'globe', seg: 30 }); } }); k.blocker(12, 16, 12, { at });
}

/** Other schools have a horse. */
export function rockingFish(k: TrackKit): void {
  const at: V3 = [-127, 0, -71], yaw = (38 * Math.PI) / 180; k.mover('fish', { solid: false, motion: (t, p, q) => { const a = 0.13 * Math.sin(t * 1.7); p.set(at[0] + Math.sin(yaw) * a * 9, at[1] + 0.12, at[2] + Math.cos(yaw) * a * 9); const cy = Math.cos(yaw / 2), sy = Math.sin(yaw / 2), cx = Math.cos(a / 2), sx = Math.sin(a / 2); q.set(cy * sx, sy * cx, -sy * sx, cy * cx); }, build: () => {
    const S = 8.4; k.group({ at: [0, 13, 0], rot: -90 }, () => { k.extrude(H.grow(H.FISH, S, S), 3.6, { ...gloss('#f2a14a') }); for (const s of [-1, 1]) k.group({ at: [0, 0, s * 1.86], rot: s > 0 ? 0 : 180 }, () => { const m = s > 0 ? 1 : -1; k.cyl(0.95, 0.2, gloss(C.white, [m * 4.7, 1, 0], { rot: [90, 0, 0], sides: 16 })); k.cyl(0.5, 0.3, gloss(C.ink, [m * 4.9, 1, 0], { rot: [90, 0, 0], sides: 12 })); for (const [x, y] of [[1.2, 1.4], [1.6, -0.8], [-1, 0.4], [-1.2, -1.6], [-3, 1]]) k.add(stroke(H.arc(m * x, y, 0.95, 0.95, m > 0 ? 200 : 20, m > 0 ? 340 : 160, 6), 0.26), paint('#d97a2c')); k.add(stroke([[m * 6.4, -0.8], [m * 5.6, -1.3], [m * 4.8, -1.2]], 0.3), paint(C.ink)); });
      k.box(5, 1, 5, { mat: 'p-home-plaid', tint: C.rasp, at: [-0.4, 3.4, 0], round: 0.4 }); k.box(0.7, 4.6, 0.7, paint(C.timber, [2.8, 3, 0])); k.cyl(0.4, 6, paint(C.timber, [2.8, 7, -3], { rot: [90, 0, 0], sides: 8 })); });
    for (const s of [-1, 1]) { k.add(H.pipe(Array.from({ length: 13 }, (_, i): V3 => { const a = ((-52 + i * 8.7) * Math.PI) / 180; return [s * 4, 14 - 14 * Math.cos(a), 14 * Math.sin(a) * 0.95]; }), 0.62, { sides: 7 }), gloss(C.teal)); for (const z of [-4.6, 4.6]) k.add(H.bar([s * 4, 1.4, z * 1.1], [s * 1.2, 9.4, z * 0.7], 0.5, 0.42, 7), gloss(C.teal)); } k.cyl(0.4, 8, gloss(C.teal, [-4, 1.4, 5], { rot: [0, 0, -90], sides: 8 })); k.cyl(0.4, 8, gloss(C.teal, [-4, 1.4, -5], { rot: [0, 0, -90], sides: 8 }));
  } }); k.blocker(14, 12, 18, { at, rot: 38 });
}

/** Paper planes on strings, along the line of the glide. */
export function planes(k: TrackKit): void {
  k.prop('plane', () => { for (const s of [-1, 1]) { k.quad([s * 0.05, 0, 3.4], [s * 0.2, 0.04, 3], [s * 2.7, 0.5, -2.4], [s * 0.3, 0, -2.4], { mat: 'page', solid: false }); k.quad([s * 0.05, 0, 3.4], [s * 0.3, 0, -2.4], [s * 0.05, -1.2, -2.4], [s * 0.04, -0.1, 3.2], { mat: 'page', solid: false }); } });
  for (const [i, [x, y, z]] of ([[60, 45, -24], [44, 41, -42], [26, 39, -23.5], [8, 33, -43], [-10, 34, -25], [-34, 30, -41], [30, 47, -33]] as V3[]).entries()) { k.place('plane', { at: [x, y, z], rot: [8, -90 + ((i * 37) % 30) - 15, (i % 3) * 14 - 14], scale: 1.15 + (i % 2) * 0.35, tint: [C.white, '#ffe4a8', '#ffd0da', '#cfeef0'][i % 4], solid: false }); k.deco(() => k.add(H.bar([x, y, z], [x, 74, z], 0.05, 0.05, 3), paint(C.cream))); }
}
