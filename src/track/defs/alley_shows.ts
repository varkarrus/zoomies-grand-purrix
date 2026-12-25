// Nine-Volt Alley: what is on tonight. An open-air cinema on the outside of the second roof bend, and a catwalk where everybody drops out of the noodle bar's hatch.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import * as S from '../props/street.ts';
import type { TrackKit } from '../kit.ts';
import { block, E, N, neon, P, ROOF, S as SOUTH, W } from './alley_city.ts';
import { board, CREAM, HOT, ICE, INK, SUN } from './alley_signs.ts';

/** The picture: on the house south of the roofs, dead ahead for whoever comes round the first bend. */
const MID = 262, HALF = 17, LOW = 39.6, TALL = 17, WALL = -26;
export function cinema(k: TrackKit): void {
  k.deco(() => {
    block(k, MID - HALF, MID + HALF, LOW, LOW + TALL, WALL, WALL + 0.5, { mat: 'film' });
    for (const y of [LOW - 1.2, LOW + TALL]) block(k, MID - HALF - 1.2, MID + HALF + 1.2, y, y + 1.2, WALL, WALL + 1, { mat: 'bulbs' }); for (const u of [MID - HALF - 1.2, MID + HALF]) k.box(TALL, 1.2, 1, { mat: 'bulbs', at: P(u + 1.2, LOW + TALL / 2, WALL + 0.5), rot: [0, 0, 90] });
    for (const q of [-1, 1]) for (let j = 0; j < 5; j++) k.cyl(0.95, TALL + 2, { mat: 'lacquer', tint: j % 2 ? 0.7 : 1, at: P(MID + q * (HALF + 2.2 + j * 1.3), LOW - 1, WALL + 0.6), sides: 8, r2: 0.7 }); // the curtain, drawn aside
    for (const q of [-10, 10]) k.box(0.6, 5, 0.6, { mat: 'steel', at: P(MID + q, 57.5, WALL + 0.8) }); block(k, MID - 19, MID + 19, 60, 66.6, WALL, WALL + 0.8, { mat: 'signBox' });
  });
  k.sign({ at: P(MID, 64.2, WALL + 0.95), rot: N, size: [36, 4.4], text: 'THE RED DOT 9', font: 'display', fg: HOT, border: SUN, glow: 1.7 }); k.sign({ at: P(MID + 4, 61, WALL + 0.95), rot: N, size: [22, 1.7], text: 'THIS TIME HE GETS IT', font: 'hand', fg: CREAM, glow: 0.9 }); k.sign({ at: P(MID - 12, 60.9, WALL + 1), rot: [0, 0, 5], size: [9.5, 1.5], text: '(he does not)', font: 'hand', fg: ICE, glow: 0.8 });
  // the stalls: every one of them follows the dot. And you, when you come by
  const rows: [number, number[], number[]][] = [[-10.4, [256, 264, 268, 276], [252, 260, 272, 280]], [-6, [262, 270, 282], [258, 266, 274, 278]], [-1.4, [275.5], [267.5, 271.5, 280, 284]]];
  k.prop('stall', () => { k.box(2.9, 1.1, 2.2, { mat: 'lacquer', at: [0, 0.35, 0] }); k.extrude([[-1.45, 0], [1.45, 0], [1.45, 1.4], [1, 1.95], [-1, 1.95], [-1.45, 1.4]], 0.6, { mat: 'lacquer', at: [0, 0.35, -1.5], rot: [-10, 0, 0] }); for (const q of [-1.55, 1.55]) k.box(0.35, 1.5, 2.2, { mat: 'gold', at: [q, 0, 0] }); }, { shadow: false });
  let coat = 0; for (const [v, full, empty] of rows) { for (const u of full) { k.place('stall', { at: P(u, ROOF, v), rot: SOUTH, solid: false }); k.spectator(P(u, ROOF + 2.05, v), SOUTH, { coat: (coat += 5) % 12, pose: coat % 4 === 1 ? 'loaf' : 'sit' }); } for (const u of empty) k.place('stall', { at: P(u, ROOF, v), rot: SOUTH, solid: false }); }
  // the projector on its scaffold, and the beam, which misses everybody's ears
  const lens = P(284, 45.6, 50);
  k.deco(() => {
    for (const [a, b] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) k.box(0.45, 9.4, 0.45, { mat: 'steel', at: P(284 + a, ROOF, 53 + b) }); k.box(6, 0.4, 6, { mat: 'grate', at: P(284, ROOF + 9.4, 53) }); for (const q of [-1, 1]) k.tube([P(284 - 2.4 * q, ROOF, 53 + 2.4 * q), P(284 - 2.4 * q, ROOF + 9, 53 - 2.4 * q)], 0.14, { mat: 'steel', straight: true, sides: 5, step: 20 });
    k.group({ at: P(284, 44, 53), rot: [2, 180 - 16, 0] }, () => { k.box(2.6, 2.6, 4.4, { mat: 'signBox', at: [0, 0, 0], round: 0.3 }); k.cyl(0.8, 1.2, { mat: 'steelTrain', at: [0, 1.5, 2.1], rot: [90, 0, 0], sides: 12 }); k.ball(0.62, { mat: 'white', at: [0, 1.5, 3.3], seg: 10 }); k.box(2.7, 0.3, 4.5, { mat: 'gold', at: [0, 0.9, 0] }); });
    const s = G.shape(), at = G.vert(s, ...lens, 0, 1, 0, 0, 0), c = ([[-1, 0], [1, 0], [1, 1], [-1, 1]] as const).map(([q, y]) => P(MID + q * HALF, LOW + y * TALL, WALL + 0.6)); for (let i = 0; i < 4; i++) { const a = G.vert(s, ...c[i], 0, 1, 0, i, 1), b = G.vert(s, ...c[(i + 1) % 4], 0, 1, 0, i + 1, 1); s.i.push(at, a, b); } k.add(s, { mat: 'ray' });
  });
  for (const [i, z] of [-1.35, 1.35].entries()) k.mover(`reel${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { p.set(-284 + z * 0.28, 48, 53 - z); q.set(0, 0, 0, 1); const a = t * (2.2 + i * 0.5); q.set(Math.sin(a / 2), 0, 0, Math.cos(a / 2)); }, build: () => { k.torus(1.15, 0.2, { mat: 'steelTrain', rot: [0, 0, 90], seg: 14, sides: 5 }); for (const a of [0, 60, 120]) k.box(0.2, 2.3, 0.3, { mat: 'steelTrain', at: [0, -1.15 * Math.cos((a * Math.PI) / 180), -1.15 * Math.sin((a * Math.PI) / 180)], rot: [a, 0, 0] }); } });
  // popcorn, of a kind
  k.group({ at: P(286, ROOF, 25), rot: W }, () => {
    k.box(5, 3, 3.2, { mat: 'lacquer', round: 0.2 }); k.deco(() => { k.box(4.4, 2.6, 2.6, { mat: 'glassLit', at: [0, 3, 0] }); for (let i = 0; i < 16; i++) k.ball(0.42 + (i % 3) * 0.08, { mat: 'dim', tint: i % 4 ? '#ffd98a' : '#fff1dc', at: [((i * 7) % 11) * 0.36 - 1.8, 3.2 + (i % 4) * 0.42, ((i * 5) % 7) * 0.3 - 0.9], seg: 6 }); for (const q of [-1, 1]) for (const z of [-1.4, 1.4]) k.box(0.2, 3, 0.2, { mat: 'gold', at: [q * 2.3, 3, z] }); k.prism(5.6, 1.5, 3.8, { mat: 'ticking', at: [0, 5.9, 0] }); });
    k.sign({ at: [0, 1.7, 1.66], size: [4.4, 1.9], text: 'POPMICE\nSALTED  LICKED', font: 'hand', fg: CREAM, glow: 0.5 });
  });
  k.sign({ at: P(289.9, 36, 8), rot: W, size: [11, 3.6], text: 'TICKETS: 1 MOUSE\nKITTENS: HALF A MOUSE', font: 'hand', fg: SUN, bg: INK, border: SUN, glow: 0.7 });
  k.light(P(264, 44, -14), '#cfd0ff', { radius: 38, intensity: 1.5, flicker: 'neon' });
}

/** Everybody comes down from the hatch, twenty units, onto a carpet. THE FALL COLLECTION. The press is here. */
export function catwalk(k: TrackKit): void {
  const u = -198, a = -82, b = -115;
  k.deco(() => {
    block(k, u - 4.6, u + 4.6, 0.09, 0.14, b, a, { mat: 'carpet' }); for (const q of [-5.3, 5.3]) block(k, u + q - 0.6, u + q + 0.6, 0.08, 0.2, b, a, { mat: 'bulbs' });
    // velvet ropes
    for (const q of [-9.6, 9.6]) for (let i = 0; i < 6; i++) { const v = a - 4 - i * 5; k.cyl(0.55, 0.2, { mat: 'gold', at: P(u + q, 0, v), sides: 10 }); k.cyl(0.14, 2.2, { mat: 'gold', at: P(u + q, 0.1, v), sides: 6 }); k.ball(0.28, { mat: 'gold', at: P(u + q, 2.45, v), seg: 8 }); if (i) k.tube([P(u + q, 2.1, v + 5), P(u + q, 1.35, v + 2.5), P(u + q, 2.1, v)], 0.15, { mat: 'lacquer', sides: 5, step: 1 }); }
  });
  k.sign({ at: P(u, 0.19, -94), rot: [-90, 0, 0], size: [8, 3], text: 'CATWALK', font: 'display', fg: CREAM }); k.sign({ at: P(u, 0.19, -109), rot: [-90, 0, 0], size: [3, 3], icon: 'paw', fg: CREAM });
  board(k, -188, 21.5, -160, 'n', [34, 12.5], 'THE FALL\nCOLLECTION', CREAM, { bg: INK, border: HOT, glow: 2.4 }); board(k, -188, 13, -160, 'n', [25, 3], 'landing in style is optional', SUN, { font: 'hand', glow: 1.7 });
  // the press
  k.prop('camera', () => { for (const x of [0, 120, 240]) k.tube([[0, 2, 0], [Math.sin((x * Math.PI) / 180) * 0.75, 0, Math.cos((x * Math.PI) / 180) * 0.75]], 0.07, { mat: 'iron', straight: true, sides: 4, step: 5 }); k.box(1.2, 0.85, 0.7, { mat: 'signBox', at: [0, 2, 0] }); k.cyl(0.34, 0.5, { mat: 'steelTrain', at: [0, 2.4, 0.32], rot: [90, 0, 0], sides: 10 }); k.box(0.7, 0.4, 0.3, { mat: 'steelTrain', at: [0, 2.85, 0.1] }); }, { shadow: false });
  const press: [number, number, number][] = [[-210, -91, E], [-210, -97.5, E], [-186.2, -88, W], [-186.4, -98, W]];
  for (const [i, [x, v, r]] of press.entries()) { k.spectator(P(x, 0, v), r, { pose: i === 2 ? 'wave' : 'sit', coat: (i * 7 + 2) % 12 }); k.place('camera', { at: P(x + (r === E ? 1.7 : -1.7), 0, v + 1.1), rot: r, solid: false }); }
  for (const [i, [x, v, r]] of press.entries()) k.mover(`flash${i}`, { solid: false, castShadow: false, motion: (t, p, q) => { const c = (((t * 0.83 + i * 0.37) % 1.9) + 1.9) % 1.9; p.set(-(x + (r === E ? 2 : -2)), c < 0.07 || (c > 0.14 && c < 0.19) ? 3.1 : -900, v + 1.1); q.identity(); }, build: () => { const o: [number, number][] = Array.from({ length: 16 }, (_, j) => { const w = (j / 16) * Math.PI * 2, l = j % 2 ? 0.42 : j % 4 ? 1.5 : 2.4; return [Math.cos(w) * l, Math.sin(w) * l]; }); k.extrude(o, 0.1, { mat: 'spark', rot: r }); } });
  S.trafficLight(k, P(-187.6, 0, -110), { rot: 200, scale: 0.4, solid: false });
}

export function showMats(k: TrackKit): void {
  k.mat('bulbs', { color: '#7a1f3f', scale: 1, glsl: 'vec2 g = uv/1.2, c = vec2(fract(g.x) - .5, fract(g.y) - .5); float on = smoothstep(.32, .26, length(c)), i = floor(g.x) + floor(g.y), lit = mod(i - floor(time*7.), 3.) < 1. ? 1.5 : .35; albedo = mix(vec3(.2, .05, .14), vec3(1., .8, .45), on); emissive = vec3(1., .66, .28)*on*lit;' });
  k.mat('ray', { color: '#e6e2ff', shade: 'glow', emissive: 0.2, alpha: 0.1, double: true, ink: 0, scale: 1, glsl: 'float f = noise(vec2(uv.x*9., floor(time*9.)))*.5 + noise(vec2(uv.x*31. + time*2., uv.y*3.))*.5; alpha *= (.25 + 1.1*f)*smoothstep(1.02, .3, uv.y)*smoothstep(8., 60., distance(cameraPosition, wpos));' });
  k.mat('carpet', { color: '#c4204f', scale: 1, glsl: 'float e = abs(uv.x), gold = smoothstep(.09, .05, abs(e - 4.1)) + smoothstep(.05, .02, abs(e - 3.75)); vec2 g = vec2(uv.x + uv.y, uv.x - uv.y)*.55; float d = smoothstep(.1, .06, length(fract(g) - .5))*step(e, 3.5); albedo = mix(vec3(.62, .05, .2)*(.85 + .3*noise(uv*6.)), vec3(1., .74, .28), clamp(gold + d*.55, 0., 1.)); emissive = albedo*.22;' });
  // Reel one: the leader with ears. Reel two: he waits, he aims, the dot is somewhere else
  k.mat('film', { color: '#e8e2ff', scale: 1, glsl: `
    float T = mod(time, 25.), tick = floor(time*14.), g = hash21(vec2(tick, 3.)); vec2 p = vec2(uv.x + (hash21(vec2(tick, 9.)) - .5)*.08, uv.y - 8.5 + (g - .5)*.14); float d = 9., red = 0., tone = 1.;
    if (T < 3.) {
      float r = length(p), a = atan(p.x, p.y)/6.28318; a = a < 0. ? a + 1. : a; tone = a < fract(T) ? .62 : .9; d = min(abs(r - 6.6), abs(r - 5.8)) - .1; d = min(d, min(abs(p.x), abs(p.y)) - .04); vec2 e = vec2(abs(p.x) - 4., p.y - 6.2); d = min(d, abs(max(abs(e.x) - 1.5*(1. - e.y/2.6), -e.y)) - .1);
    } else {
      float s = (T - 3.)/1.1, j = floor(s), f = fract(s), hop = step(.5, f); vec2 A = vec2(hash21(vec2(j, 11.))*17. - 3.5, hash21(vec2(j, 17.))*9.5 - 4.6), B = vec2(hash21(vec2(j + 1., 11.))*17. - 3.5, hash21(vec2(j + 1., 17.))*9.5 - 4.6), D = mix(A, B, hop) + vec2(sin(time*31.), cos(time*27.))*.13;
      red = length(p - D); float reach = smoothstep(.3, .47, f)*(1. - smoothstep(.72, .95, f)); vec2 look = normalize(D - vec2(-10.4, 1.4))*.42, crouch = vec2(reach*1.1, -reach*.5);
      vec2 h = p - vec2(-10.4, 1.4) - crouch; d = length(h*vec2(.88, 1.)) - 2.7; d = min(d, max(abs(abs(h.x) - 1.75) - 1.05*(1. - (h.y - 1.7)/2.2), 1.5 - h.y)*.8); d = min(d, length((p - vec2(-12.6, -5.2) - crouch*.4)*vec2(.78, 1.)) - 4.1);
      vec2 a = vec2(-9., -3.6) + crouch, b = mix(vec2(-6.6, -7.2), A, reach) - a; float q = clamp(dot(p - a, b)/dot(b, b), 0., 1.); d = min(d, length(p - a - b*q) - 1.05 - .35*q); vec2 t = p - vec2(-15.6, -3.4); d = min(d, max(abs(length(t) - 3.1) - .5, t.x)); d = min(d, p.y + 7.8);
      vec2 e = vec2(abs(h.x) - 1.15, h.y - .1); float eye = length(e*vec2(1., .9)) - .82; d = max(d, -eye); d = min(d, length(vec2(h.x - (h.x > 0. ? 1.15 : -1.15), h.y - .1) - look) - .42); tone = .92 - .16*smoothstep(2., -8., p.y);
    }
    vec3 c = mix(vec3(.17, .1, .3), vec3(.9, .87, 1.)*tone, smoothstep(-.03, .05, d)); if (T >= 3.) { c = mix(c, vec3(1., .06, .1), smoothstep(.85, .7, red)); c += vec3(1., .1, .15)*.5*smoothstep(3.4, .4, red)*step(.7, red); }
    c *= .9 + .12*g; c *= 1. - .35*step(.992, hash21(vec2(floor(uv.x*5.), floor(time*8.)))); c *= smoothstep(19.5, 13., length(p*vec2(.98, 1.25))); albedo = c*.5; emissive = c*.72;` });
}
