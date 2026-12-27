// 3:00 AM, the fridge. It stands open like a cathedral of light: nave, galleries, ribs of white wire, and a slice of grapefruit for a rose window.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as G from '../geo.ts';
import * as H from '../props/home.ts';
import { TOMATO, matte, shiny } from './kitchen_room.ts';
import { steam } from './kitchen_things.ts';
import { DRY, N, runner } from './threeam_look.ts';
import { FRIDGE } from './threeam_plan.ts';

type P2 = [number, number];
const RAD = Math.PI / 180, { y: Y, z: Z, x0: X0, x1: X1, lip: LIP, half: W, gallery: GAL, eye: EYE } = FRIDGE, MID = (X0 + X1) / 2, LONG = X0 - X1;
/** Half of the pointed vault, seen from the front: from the floor up to the tip. Everything is measured from the middle of the floor. */
const SPRING = 27, TIP = 54, VAULT: P2[] = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.acos(1 - W / 32.7); return [W - 32.7 + 32.7 * Math.cos(a), SPRING + ((TIP - SPRING) * Math.sin(a)) / Math.sin(Math.acos(1 - W / 32.7))]; });
const ARCH: P2[] = [[W, 0], ...VAULT, ...VAULT.slice(0, -1).reverse().map(([a, b]): P2 => [-a, b]), [-W, 0]];
/** The way through the slaughtered leftovers: slices of ham, laid out like a carpet. */
export const HAM: V3[] = [[60, Y, 136], [44, Y, 136], [26, Y, 132], [6, Y, 138], [-14, Y, 137.4], [-30, Y, 135], [LIP, Y, 136]];
/** The upper way: up on the jelly, along the right-hand gallery, over the fish, out through the middle of the window. */
export const JELLY: V3 = [32, Y, 121];
export const FISHBONE: V3[] = [[-16, GAL, 121], [-24, GAL + 0.1, 124], [-33, GAL + 0.6, 130], [-43, GAL + 1, 135.4], [-49.4, GAL + 1.1, 136]];

/** The fridge is still plugged in: its cable leaves through the window and winds down over the clock. */
export const CABLE: V3[] = [[-45.4, GAL + 1.1, 135.8], [-52, GAL + 1.1, 136], [-62, GAL + 0.4, 136], ...[0, 22, 45, 68, 90, 112, 135, 158, 180, 202, 225, 248, 268].map((a): V3 => [-75 - Math.sin(a * RAD) * 14, GAL - 0.6 - (a / 268) * 11.8, (a > 90 ? 169 : 150) - Math.cos(a * RAD) * 14])];

function mats(k: TrackKit): void {
  k.mat('enamel', { color: '#d3e2fa', spec: 0.8 }); k.mat('liner', { color: '#a9cdf2', shade: 'glow', emissive: 0.05, spec: 0.5, scale: 1, glsl: 'float v = fract(uv.y/8.9), h = fract(uv.x/6.5); albedo *= 1. - .16*smoothstep(.045, .02, min(v, 1. - v)) - .09*smoothstep(.05, .025, min(h, 1. - h)); float up = smoothstep(18., 74., wpos.y); albedo = mix(albedo, vec3(.55,.80,1.), up*.6); emissive += vec3(.20,.46,.75)*(.03 + .19*up*up); float hi = smoothstep(27., 31., wpos.y)*smoothstep(76., 52., wpos.y); vec2 p = uv*.42; float r1 = 1. - abs(noise(p*1.5 + 2.2*noise(p*.8 + 5.))*2. - 1.), r2 = 1. - abs(noise(p*5.2 + r1*2.4)*2. - 1.), ice = (smoothstep(.86, .97, r1)*.8 + smoothstep(.80, .96, r2)*smoothstep(.50, .90, r1)*.7)*smoothstep(.30, .62, noise(uv*.10 + 3.)); albedo *= 1. - .30*hi; albedo = mix(albedo, vec3(.86,.97,1.), clamp(ice, 0., 1.)*hi*.75);' });
  k.mat('fridge', { color: '#d9255e', spec: 0.9 }); k.mat('chromeg', { color: '#dfe9ff', spec: 1, shade: 'glow', emissive: 0.1, scale: 1, glsl: 'vec3 r = reflect(normalize(wpos - cameraPosition), n); float h = r.y + .10*noise3(wpos*.21 + 3.) - .05, w = fwidth(h) + .02; vec3 sky = mix(vec3(.66,.42,1.), vec3(1.), smoothstep(.05, .62, h)), low = mix(vec3(.10,.03,.30), vec3(.32,.80,.92), smoothstep(-.25, -.92, h)); albedo *= mix(low, sky, smoothstep(-.02 - w, -.02 + w, h));' }); // a mirror: bright sky, a dark horizon, mint from below
  k.mat('shelfglass', { color: '#9fe4ff', shade: 'glass', alpha: 0.34, emissive: 0.25, emissiveColor: '#6fd0ff', spec: 1, surf: 'road', foot: 'glass' });
  k.mat('ham', { color: '#ffffff', scale: 1, foot: 'cloth', glsl: `float d = length(uv), an = atan(uv.y, uv.x), r = 1. - .035*sin(an*3. + vTint.g*40.) - .02*sin(an*7.); if (d > r) discard; float m = noise(uv*3.1 + vTint.b*20.), v = smoothstep(.02, .0, abs(noise(uv*2.3 + 7.) - .5) - .012); vec3 meat = mix(vec3(1.,.030,.17), vec3(1.,.13,.30), smoothstep(.35, .7, m)); albedo = mix(meat, vec3(1.,.55,.70), max(v*.75, smoothstep(r - .115, r - .085, d)))*.86; emissive += meat*.20; ${DRY(0.6)}` });
  k.mat('citrus', { color: '#ffffff', shade: 'glow', emissive: 0.35, double: true, scale: 1, glsl: 'float cells = noise(vec2(atan(uv.y, uv.x)*26., length(uv)*1.1)), v = noise(uv*1.3 + time*.12); vec3 a = vec3(1.,.13,.22), b = vec3(1.,.42,.18); albedo = mix(a, b, smoothstep(.25, .75, v)); albedo *= .62 + .45*smoothstep(.42, .62, cells); emissive = albedo*.62;' });
  k.mat('rind', { color: '#ffb52e', shade: 'glow', emissive: 0.45, spec: 0.4 }); k.mat('pith', { color: '#ffe9e2', shade: 'glow', emissive: 0.4 });
  k.mat('shaft', { color: '#d8f2ff', shade: 'holo', alpha: 0.16, scale: 1, double: true, glsl: 'alpha *= smoothstep(0., .2, uv.x)*smoothstep(1., .8, uv.x)*smoothstep(0., .55, uv.y)*(.4 + .9*noise(vec2(uv.x*9. + wpos.x*.05, time*.07)));' });
}

/** Vault, floor, ribs. Built along the nave: local z = distance from the door, local x = to the right, y = above the floor. */
function nave(k: TrackKit): void {
  const F = k.curve([{ p: [X0, Y, Z] }, { p: [MID, Y, Z] }, { p: [X1, Y, Z] }], { step: 9 }).frames; k.add(G.sweep(F, ARCH, { smooth: true }), { mat: 'liner', id: 0.5, surf: 'slick' });
  const body: P2[] = [[-25, -5], [-22, -7], [22, -7], [25, -5], [25, 50], [21, 57], [12, 60.5], [-12, 60.5], [-21, 57], [-25, 50], [-25, -5]]; k.add(G.sweep(F, [...body].reverse(), { smooth: true }), { mat: 'fridge', id: 0.55, surf: 'slick' });
  k.box(LONG + 2, 1.2, W * 2, { mat: 'shelfglass', at: [MID - 1, Y - 1.2, Z], id: 0.6 }); k.box(LONG, 0.4, W * 2, { mat: 'enamel', at: [MID, Y - 6.6, Z], tint: '#6f86c8', solid: false });
  k.deco(() => {
    for (let i = 0; i <= 10; i++) { const x = X0 - 1 - i * 8.6; k.group({ at: [x, Y, Z], rot: 90 }, () => { k.tube(ARCH.map(([a, b]): V3 => [a * 0.985, b * 0.985, 0]), 0.42, { mat: 'chromeg', sides: 6, step: 3.2, id: 0.7 }); }); }
    for (const q of [-1, 1]) for (const y of [0.15, 0.95]) k.box(LONG, 0.35, 0.5, { mat: 'glowIce', at: [MID, Y + y - 1.2, Z + q * (W - 0.4)] });
  });
  // the door frame: seal and enamel
  const ring = (out: number, inn: number, mat: string, x: number, d: number): void => { const o: P2[] = [[-out, -6], [out, -6], [out, 48], [out * 0.82, 56], [out * 0.45, 60], [-out * 0.45, 60], [-out * 0.82, 56], [-out, 48]]; for (const only of ['collision', 'visual'] as const) k.extrude(o, d, { mat, at: [x, Y, Z], rot: 90, holes: [ARCH.map(([a, b]): P2 => [a * inn, b === 0 && only === 'visual' ? -0.1 : b * inn])], surf: 'slick', only }); /* drawn, its sill lies below the floor */ }; ring(25, 1, 'enamel', X0 + 0.7, 1.4);
  k.deco(() => k.group({ at: [X0 + 1.7, Y, Z], rot: 90 }, () => k.tube(ARCH.map(([a, b]): V3 => [a * 1.06, b * 1.04, 0]), 0.8, { mat: 'glowPale', sides: 6, step: 3 })));
}

/** Shelves along both sides, and what has been standing on them since Tuesday. */
function shelves(k: TrackKit): void {
  const shelf = (q: 1 | -1, y: number, d: number, from: number, to: number, solid = true): void => { const at: V3 = [(from + to) / 2, y - 0.6, Z + q * (W - d / 2)]; k.box(from - to, 0.6, d, { mat: 'shelfglass', at, solid, id: 0.61 }); k.deco(() => k.box(from - to, 0.9, 0.5, { mat: 'glowIce', at: [at[0], y - 0.75, Z + q * (W - d)] })); };
  shelf(-1, GAL, 9.4, 5, -40); shelf(1, GAL, 8, X0 - 4, -40); for (const q of [-1, 1] as const) shelf(q, GAL + 13, 6.4, X0 - 4, -40, false);
  k.deco(() => {
    const L = (q: 1 | -1, x: number, y: number, inset: number): V3 => [x, y, Z + q * (W - inset)];
    // on the floor, left and right of the ham
    H.jar(k, L(1, 8, Y, 6.4), { kind: 'pickles', scale: 6.2, rot: 30 }); H.cheese(k, L(1, 24, Y, 9.6), { scale: 6, rot: 24 }); H.milkCarton(k, L(1, 34, Y, 7), { scale: 5.4, rot: 100, text: 'MILK\n(probably)' }); H.pot(k, L(1, -26, Y, 8.4), { style: 'cat', scale: 3.6, rot: 120, color: '#3fb8b0' }); H.bottle(k, L(-1, -30, Y, 5), { kind: 'catsup', scale: 3.8, rot: 40 }); H.fruit(k, L(-1, -20, Y, 6.4), { kind: 'melon', scale: 4.4, rot: 20 }); H.jar(k, L(1, -8, Y, 5), { kind: 'jam', color: '#a02cff', scale: 5 }); H.fruit(k, L(-1, 6, Y, 5.6), { kind: 'pineapple', scale: 3 });
    // the galleries
    for (const [i, x] of [31, 21, 10, -3, -15, -29].entries()) { const at = L(1, x, GAL, 4); if (i === 0) H.jar(k, at, { kind: 'cat', scale: 3.4, rot: 180 }); else if (i === 1) H.bowl(k, at, { fill: 'soup', scale: 4, color: '#ff5f9e' }); else if (i === 2) H.bread(k, at, { kind: 'round', scale: 2.8, rot: 150 }); else if (i === 3) H.jar(k, at, { kind: 'honey', scale: 3.6 }); else if (i === 4) H.fruit(k, at, { kind: 'orange', scale: 5 }); else H.milkCarton(k, at, { scale: 3.2, rot: 190, text: 'CREAM' }); }
    for (const q of [-1, 1] as const) for (const [i, x] of [30, 19, 7, -4, -17, -30].entries()) { const at = L(q, x + q * 3, GAL + 13, 3.2), n = (i * 3 + (q > 0 ? 1 : 0)) % 5; if (n === 0) H.jar(k, at, { kind: 'jam', scale: 3.4, color: ['#4dffd2', '#ff5f9e', '#ffc84a'][i % 3] }); else if (n === 1) H.bottle(k, at, { kind: 'milk', scale: 3 }); else if (n === 2) H.cheese(k, at, { scale: 2.6, rot: i * 50 }); else if (n === 3) H.fruit(k, at, { kind: 'lemon', scale: 4 }); else H.jar(k, at, { kind: 'pickles', scale: 2.8 }); }
  });
  for (const [x, z, r, h] of [[8, Z + W - 6.4, 5.4, 15], [24, Z + W - 9.6, 6, 7], [34, Z + W - 7, 3.6, 14], [-26, Z + W - 8.4, 5, 10], [-30, Z - W + 5, 2.2, 9]]) k.cyl(r, h, { mat: 'enamel', at: [x, Y, z], sides: 10, only: 'collision', surf: 'road' });
}

/** The west wall. One segment of the grapefruit has been eaten: that is the way out. */
function rose(k: TrackKit): void {
  const cy = EYE - Y, R = 15.4, hole: P2[] = [[-8.9, 0], [8.9, 0], [2.6, cy - 4.5], ...Array.from({ length: 13 }, (_, i): P2 => { const a = (-60 + i * 25) * RAD; return [Math.cos(a) * 5.2, cy + Math.sin(a) * 5.2]; }), [-2.6, cy - 4.5]];
  k.group({ at: [X1 - 1, Y, Z], rot: 90 }, () => {
    for (const only of ['collision', 'visual'] as const) { const dip = (P: P2[], y: number): P2[] => P.map(([a, b]) => [a, b === 0 && only === 'visual' ? y : b]); k.extrude(dip(ARCH.map(([a, b]): P2 => [a * 1.01, b * 1.01]), -0.2), 2.4, { mat: 'enamel', tint: '#9fb4ee', holes: [dip(hole, -0.1)], surf: 'slick', id: 0.58, only }); }
    k.deco(() => {
      for (const z of [-1.32, 1.32]) {
        const wedge = (a0: number, a1: number, r0: number, r1: number): G.Shape => { const s = G.shape(), n = 8, mid = ((a0 + a1) / 2) * RAD, off = 0.75, P = (a: number, r: number): V3 => [Math.cos(a * RAD) * r + Math.cos(mid) * off, cy + Math.sin(a * RAD) * r + Math.sin(mid) * off, 0]; for (let i = 0; i < n; i++) { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n, V = [P(p, r0), P(p, r1), P(q, r1), P(q, r0)], b = s.p.length / 3; for (const v of V) G.vert(s, ...v, 0, 0, Math.sign(z), v[0], v[1] - cy); if (z > 0) s.i.push(b, b + 1, b + 2, b, b + 2, b + 3); else s.i.push(b, b + 2, b + 1, b, b + 3, b + 2); } return s; };
        for (let i = 0; i < 5; i++) k.add(wedge(-60 + i * 60 + 3, -60 + i * 60 + 57, 5.6, R - 1.4), { mat: 'citrus', at: [0, 0, z] });
        for (const s of [-1, 1]) k.ball(0.95, { mat: 'rind', at: [s * Math.cos(44 * RAD) * R, cy - Math.sin(44 * RAD) * R, z * 0.8], seg: 10 }); k.tube(Array.from({ length: 24 }, (_, i): V3 => { const a = (-44 + (268 * i) / 23) * RAD; return [Math.cos(a) * R, cy + Math.sin(a) * R, z * 0.8]; }), 0.9, { mat: 'rind', sides: 6, step: 2 });
        for (let i = 0; i < 6; i++) { const a = (-60 + i * 60) * RAD; k.tube([[Math.cos(a) * 5.4, cy + Math.sin(a) * 5.4, z], [Math.cos(a) * (R - 0.4), cy + Math.sin(a) * (R - 0.4), z]], 0.55, { mat: 'pith', sides: 6, straight: true }); } k.torus(5.4, 0.6, { mat: 'pith', at: [0, cy, z], rot: [90, 0, 0], seg: 24, sides: 6 });
      }
    });
  });
}

/** The way up: a jelly from last Sunday, a gallery and the remains of a very large fish. */
function upper(k: TrackKit): void {
  k.lathe([[0, 0], [5.4, 0], [5.5, 0.25], [4.6, 0.55], [0, 0.65]], { mat: 'jelly', at: JELLY, sides: 24, surf: { type: 'bounce', power: 41, foot: 'cloth' } }); k.deco(() => k.cyl(6.6, 0.25, { mat: 'enamel', at: [JELLY[0], Y - 0.05, JELLY[2]], sides: 28 }));
  const B = k.road(FISHBONE.map((p) => ({ p, w: 2.8 })), { mat: 'bone', thick: 0.7, step: 2 }); k.deco(() => {
    for (let s = 3; s < B.length - 6; s += 3.4) { const f = B.at(s), l = 6.4 - s * 0.09; for (const q of [-1, 1]) { const P = (d: number, y: number, b: number): V3 => [f.pos.x + f.right.x * q * d - f.tan.x * b, f.pos.y + y, f.pos.z + f.right.z * q * d - f.tan.z * b]; k.tube([P(2.4, -0.4, 0), P(2.4 + l * 0.55, 0.3, 0.9), P(2.4 + l, -0.9, 2.6)], (t) => 0.42 - 0.24 * t, { mat: 'bone', sides: 5, step: 1.6 }); } }
    const h = B.at(0); k.group({ at: [h.pos.x + 4.4, h.pos.y - 0.6, h.pos.z], rot: -90 }, () => { k.add(H.flat([[-5, -1], [5, -1], [3.2, 6.4], [0, 9], [-3.2, 6.4]]), { mat: 'bone', rot: [-90, 0, 0], at: [0, 0.02, 0] }); });
  });
}

/** One door still hangs, the other has come off and lies across the void like a drawbridge. */
export const FALLEN: V3[] = [[93.4, 12.5, 110.8], [80.4, 16.5, 113.5], [67.6, Y + 0.12, 116.4], [55, Y + 0.14, 119.4]];
function doors(k: TrackKit): void {
  for (const [w, only] of [[25, 'collision'], [24.9, 'visual']] as const) k.box(w, 1.4, W * 2, { mat: 'enamel', at: [X0 + 24.9 - w / 2, Y - 1.4, Z], only }); k.deco(() => { k.box(24, 5, W * 2 - 2, { mat: 'fridge', at: [X0 + 12.4, Y - 6.4, Z] }); for (const q of [-1, 1]) k.box(24.8, 0.5, 0.4, { mat: 'glowIce', at: [X0 + 12.4, Y - 0.7, Z + q * W] }); });
  const R = k.road([...FALLEN.slice(0, 3), [63.4, Y + 0.12, 117.4] as V3].map((p) => ({ p, w: 7 })), { /* its rims end where the fridge begins */ mat: 'enamel', side: 'fridge', thick: 2.6, curb: 'chromeg', curbH: 1.1, curbW: 0.8, step: 3 }); runner(k, FALLEN.map((p) => ({ p, w: 4 })), { tint: '#ff5fa8', ends: 2, lift: 0.1 });
  k.deco(() => { // the egg rack and the bottle rack go with the door
    for (let i = 0; i < 6; i++) { const f = R.at(6 + i * 3.4), o = 6; k.ball(1.15, matte(['#fff1de', '#ffc2a0', '#ffe0c4'][i % 3], [f.pos.x + f.right.x * o, f.pos.y + 1.2, f.pos.z + f.right.z * o], { scale: [1, 1.3, 1], seg: 10 })); } const f = R.at(30); H.bottle(k, [f.pos.x + f.right.x * 5.6, f.pos.y, f.pos.z + f.right.z * 5.6], { kind: 'milk', scale: 3 });
  });
  k.group({ at: [X0 + 1.5, Y - 5, Z + W + 5], rot: [0, -5, 0] }, () => { // hinge at the origin, the leaf goes to +x, its inside looks at the nave (-z)
    k.box(25, 56, 4, { mat: 'fridge', at: [12.5, 0, 2], round: 1.6, surf: 'slick' }); k.deco(() => {
      k.box(22, 52, 0.6, { mat: 'liner', at: [12.5, 2, -0.2], solid: false }); for (const y of [7, 19, 31, 42]) { k.box(21, 0.6, 5, { mat: 'shelfglass', at: [12.5, y, -2.6] }); k.box(21, 3, 0.4, { mat: 'chromeg', at: [12.5, y + 0.4, -5] }); }
      const put = (x: number, y: number): V3 => [x, y + 0.6, -2.6]; H.bottle(k, put(5, 7), { kind: 'milk', scale: 3.6, rot: 180 }); H.bottle(k, put(10.6, 7), { kind: 'catsup', scale: 3.4, rot: 180 }); H.bottle(k, put(16, 7), { kind: 'soda', scale: 3.6, rot: 180 }); H.bottle(k, put(20.6, 7), { kind: 'oil', scale: 2.6 }); for (let i = 0; i < 6; i++) k.ball(1.1, shiny(['#fff1de', '#ffc2a0', '#ffe0c4'][i % 3], [4.6 + i * 3.2, 20.9, -2.6], { scale: [1, 1.3, 1], seg: 10 })); H.jar(k, put(6, 31), { kind: 'jam', scale: 3.2, color: '#4dffd2' }); H.jar(k, put(13, 31), { kind: 'pickles', scale: 2.8 }); H.jar(k, put(19, 31), { kind: 'jam', scale: 3, color: '#ff5f9e' });
      k.tube([[23.4, 12, 4.4], [23.4, 13, 6.4], [23.4, 34, 6.4], [23.4, 35, 4.4]], 0.7, { mat: 'chromeg', sides: 8 });
    }); for (const [i, c] of ['M', 'E', 'O', 'W'].entries()) k.sign({ at: [4.6 + i * 5.2, 44, 4.2], size: [5, 7], text: c, fg: '#ffe9f2', font: 'display' });
  });
}

/** Somebody has put the kettle on, and gone to bed. Its steam carries whoever glides in too low up to the door. */
function kettle(k: TrackKit): void {
  const [x, y, z]: V3 = [83, -16, 92]; H.kettle(k, [x, y, z], { color: TOMATO, scale: 6, rot: 180 });
  k.mat('whistle', { color: N.mint, shade: 'holo', alpha: 0.5, scale: 1, double: true, glsl: 'float u = fract(uv.x/5.6), r = fract((uv.y - time*13. + abs(u - .5)*3.2)/6.5); alpha *= (smoothstep(.0, .05, r)*smoothstep(.24, .17, r)*smoothstep(.42, .34, abs(u - .5))*2.4 + .08)*smoothstep(21., 13., wpos.y)*smoothstep(-6., 2., wpos.y);' });
  k.deco(() => { k.cyl(10, 1.6, { mat: 'enamel', at: [x, y - 2, z], sides: 32 }); k.torus(5.6, 0.75, { mat: 'glowAmber', at: [x, y - 0.3, z], rot: [90, 0, 0], sides: 6 }); k.cyl(8.8, 27, { mat: 'whistle', at: [69, -6, 97], open: true, sides: 20 }); });
  steam(k, [x - 11, y + 9, z], 13, 24); k.matLike('steam', 'steam', { color: '#a58cf0', alpha: 0.5 }); k.zone('wind', [69, 3.5, 92], [36, 39, 34], { dir: [0, 95, 0], power: 12 }); k.light([x - 12, y + 15, z - 6], N.mint, { intensity: 1, radius: 30 });
}

/** A string of sausages leads from the wall to the way out, on either side: whoever comes in too wide slides along it instead of meeting the wall. */
function sausages(k: TrackKit): void {
  k.mat('sausage', { color: '#e2603f', spec: 0.9 }); for (const q of [-1, 1]) {
    const P: V3[] = ([[-28, 18.4], [-33, 16.6], [-38, 13.4], [-42, 10.6], [-46, 9.4]] as P2[]).map(([x, z]) => [x, Y + 1.25, Z + q * z]), F = k.curve(P.map((p) => ({ p })), { step: 0.5 }), n = 5, l = F.length / n, from: V3 = [-23.4, Y + 1.25, Z + q * 20.1], line = [from, ...P]; k.tube(line, 1.3, { mat: 'sausage', only: 'collision', sides: 8, step: 1.5, surf: 'slick' });
    const s = G.shape(); for (let i = 0; i < line.length - 1; i++) { const [a, b] = [line[i], line[i + 1]], A: V3 = [a[0], a[1] + 1.1, a[2]], B: V3 = [b[0], b[1] + 1.1, b[2]], C: V3 = [b[0], Y + 8.4, Z + q * 20.3], E: V3 = [a[0], Y + 8.4, Z + q * 20.3]; if (q > 0) G.quad(s, C, E, A, B, [0, 0, 1, 1]); else G.quad(s, B, A, E, C, [0, 0, 1, 1]); } k.add(s, { mat: 'sausage', only: 'collision', surf: 'slick' }); // whoever leaps over them slides back
    k.deco(() => { for (let i = 0; i < n; i++) { const link = Array.from({ length: 7 }, (_, j): V3 => { const p = F.at((i + 0.06 + (0.88 * j) / 6) * l).pos; return [p.x, p.y, p.z]; }); k.tube(link, (t) => 0.25 + 1.12 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 3.2)), 0.5), { mat: 'sausage', tint: i % 2 ? '#ffffff' : '#ffd9c4', sides: 10, step: 0.45 }); const e = F.at((i + 1) * l * 0.999).pos; k.ball(0.42, matte('#ffe9d2', [e.x, e.y, e.z], { seg: 6 })); } });
  }
}

/** Ham, butter side up. */
function carpet(k: TrackKit): void {
  const R = k.curve(HAM.map((p) => ({ p, w: 7 })), { step: 1 }); k.prop('ham', () => { const s = G.shape(); G.quad(s, [-1, 0, 1], [1, 0, 1], [1, 0, -1], [-1, 0, -1], [-1, -1, 1, 1]); k.add(s, { mat: 'ham', solid: false }); }); let i = 0;
  for (let s = R.length - 3.2; s > 14; s -= 6.1) { const f = R.at(s), q = (i++ % 2 ? 1 : -1) * 0.9; k.place('ham', { at: [f.pos.x + f.right.x * q, Y + 0.09 + (i % 3) * 0.045, f.pos.z + f.right.z * q], rot: [2.2 * Math.sin(i), i * 67, 0], scale: [8, 1, 7.6], tint: ['#ffffff', '#fff0f4', '#fffaf0'][i % 3] as Hex, solid: false }); }
}

export function fridge(k: TrackKit, tail: V3[] = []): void {
  mats(k); if (!k.hasMat('bone')) k.mat('bone', { color: '#ddcdb2', shade: 'glow', emissive: 0.05, scale: 1, glsl: 'float s = uv.y - 3., c = abs(fract(s/3.4 + .5) - .5)*3.4, x = abs(uv.x + .14*sin(s*1.85)), wv = fwidth(uv.y) + .02, back = smoothstep(1.02 + wv, 1.02 - wv, x), joint = smoothstep(.40 + wv, .30 - wv, c + .10*sin(uv.x*3.)), groove = smoothstep(.10 + wv, .02, abs(x - 1.06)), pore = smoothstep(.30, .22, noise(uv*vec2(4.4, 2.1)))*(1. - back); albedo *= mix(vec3(.70,.62,.66), vec3(1.), back); albedo = mix(albedo, vec3(.80,.27,.36), joint*.72); albedo *= 1. - .42*groove - .36*pore; albedo = mix(albedo, vec3(.42,.62,.74), smoothstep(.62, .70, noise(uv*1.5 + 11.))*(1. - back)*.6);' }); nave(k); shelves(k); rose(k); upper(k); doors(k); carpet(k); kettle(k); sausages(k);
  k.rail([...CABLE, ...tail], { mat: 'glowAmber', r: 0.32, sides: 6 });
  k.deco(() => { k.box(9, 1.6, 9, { mat: 'glowIce', at: [16, Y + TIP - 7, Z], round: 0.5 }); k.box(9, 1.6, 9, { mat: 'glowIce', at: [-20, Y + TIP - 7, Z], round: 0.5 }); for (const x of [16, -20]) for (const a of [0, 60, 120]) { const s = G.shape(); G.quad(s, [-13, -44, 0], [13, -44, 0], [4, 0, 0], [-4, 0, 0], [0, 0, 1, 1]); k.add(s, { mat: 'shaft', at: [x, Y + TIP - 7, Z], rot: a }); } });
  for (const [x, y, c, i, r] of [[52, 40, '#dff4ff', 0.9, 56], [16, 52, '#d4f1ff', 0.95, 60], [-20, 50, '#d4f1ff', 0.95, 60], [10, 25, '#7dff9a', 0.8, 22], [-28, 27, N.pink, 0.6, 24], [-52, 34, '#ff7a5a', 0.9, 40]] as [number, number, Hex, number, number][]) k.light([x, y, Z], c, { intensity: i, radius: r });
}
