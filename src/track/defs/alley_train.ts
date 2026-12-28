// Nine-Volt Alley: what passes overhead. The last train (there is always another one), its signal, and an airship in no hurry at all.
import { Euler } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { clay, sitter } from './alley_clay.ts';
import { block, E, neon, P, S, W } from './alley_city.ts';
import { CREAM, HOT, INK, SUN } from './alley_signs.ts';

const DECK = 37.5, LANE = -90, FAST = 62, LOOP = 900; // top of the viaduct; the train is back every fourteen and a half seconds
/** How far along its way the train is: at -50 its nose passes the hatch, at 143 the finish line. */
const way = (t: number): number => ((((t * FAST + 260) % LOOP) + LOOP) % LOOP) - 200;

/** `at`: where it is instead, for a night on which it does not run (`t` and seconds into the last lap). */
export function train(k: TrackKit, at?: (t: number, finalT: number) => number): void {
  k.mover('train', { solid: false, castShadow: false, motion: (t, p, q, x) => { const c = at ? at(t, x.finalT) : way(t); p.set(150 - c, DECK + 0.05 * Math.sin(t * 23), LANE); q.identity(); }, build: () => {
    for (let i = 0; i < 4; i++) k.group({ at: [i * 31, 0, 0] }, () => {
      k.box(28.4, 1.2, 7, { mat: 'dark', at: [0, 0.9, 0] }); for (const x of [-9.5, 9.5]) { k.box(6.4, 0.9, 6.6, { mat: 'iron', at: [x, 0.6, 0] }); for (const w of [-2, 2]) k.cyl(0.8, 7.12, { mat: 'iron', at: [x + w, 0.8, -3.56], rot: [90, 0, 0], sides: 8 }); }
      k.box(29.4, 7.5, 8.8, { mat: 'steelTrain', at: [0, 1.8, 0], round: 0.9 }); k.box(29.44, 0.5, 8.9, { mat: 'violet', at: [0, 3.05, 0] }); k.box(26.4, 2.9, 8.96, { mat: 'trainRow', at: [0, 4.4, 0], uvAt: [i * 26.5, 0] }); k.box(27.6, 0.5, 7, { mat: 'plain', at: [0, 9.2, 0] });
      for (const x of [-7, 6]) k.box(5.4, 0.9, 4, { mat: 'steelTrain', tint: 0.75, at: [x, 9.6, 0] }); if (i < 3) k.box(2, 6.2, 5, { mat: 'dark', at: [15.5, 2.2, 0] });
      if (i % 2) { k.tube([[-1.5, 9.6, 0], [0.8, 11.4, 0], [-1.2, 13, 0]], 0.13, { mat: 'iron', straight: true, sides: 5, step: 3 }); k.box(0.3, 0.2, 5, { mat: 'iron', at: [-1.2, 13, 0] }); }
    });
    // the first car has a face, the last one a tail and a stowaway
    k.box(0.5, 3.1, 7.4, { mat: 'glassLit', at: [-14.65, 5, 0], round: 0.22 }); k.box(0.3, 3.2, 0.3, { mat: 'steelTrain', at: [-14.85, 5, 0] }); k.ball(0.75, { mat: 'coral', at: [-14.9, 3.5, 0], scale: [0.6, 0.8, 1.2], seg: 10 });
    for (const q of [-1, 1]) {
      k.ball(1.1, { mat: 'lamp', tint: '#ffe79a', at: [-14.7, 2.9, q * 2.8], scale: [0.5, 1, 1], seg: 12 }); k.ball(0.45, { mat: 'dark', at: [-15.15, 2.9, q * 2.8], scale: [0.4, 1.9, 0.6], seg: 8 }); k.cone(1.5, 2.4, { mat: 'steelTrain', at: [-12.6, 9.1, q * 2.9], rot: [q * 8, 0, 0], sides: 5 });
      for (const y of [0.35, 0, -0.35]) k.tube([[-14.8, 2.5 + y * 0.6, q * 1.4], [-15.4, 2.5 + y * 1.6, q * 4.4], [-14.9, 2.3 + y * 2.6, q * 6.4]], 0.07, { mat: 'white', sides: 4, step: 2 });
      k.cyl(1, 30, { r2: 6.5, mat: 'beam', at: [-15.2, 2.9, q * 2.8], rot: [0, 0, 97], sides: 12, open: true });
    }
    k.tube([[107.8, 7, 0], [110.5, 7, 0], [112.4, 9.2, 0.6], [111.6, 12, 1], [113.4, 13.8, 0.8]], (x) => 0.75 - 0.2 * x, { mat: 'steelTrain', sides: 8, step: 0.9 }); sitter(k, [101, 9.7, 0.4], -80, '#ff9d52', 1.5);
    k.sign({ at: [-14.98, 8.35, 0], rot: E, size: [5.6, 1], text: 'LAST TRAIN', font: 'pixel', fg: SUN, bg: INK, glow: 0.7 });
    for (const q of [0, 1]) for (const [x, text] of [[0, 'LAST TRAIN'], [31, 'NEXT LAST TRAIN: 14 SEC.'], [93, 'PLEASE STAND CLEAR OF THE CAT']] as const) k.sign({ at: [x, 8.05, q ? -4.5 : 4.5], rot: q ? S : 0, size: [20, 1.25], text, font: 'pixel', fg: SUN, glow: 0.6 });
    k.light([-6, 1, 0], '#ffe2a8', { radius: 44, intensity: 1.3 }); k.light([60, 3, 0], '#c79bff', { radius: 40, intensity: 1.1 });
  } });
  // a signal for the birds: it only winks when the train is coming
  k.deco(() => { k.box(0.35, 9, 0.35, { mat: 'iron', at: P(-209, DECK, -84.6) }); k.box(3.6, 1.6, 0.6, { mat: 'signBox', at: P(-209, DECK + 6.6, -84.4), round: 0.2 }); for (const q of [-0.95, 0.95]) { k.ball(0.55, { mat: 'dark', at: P(-209 + q, DECK + 7.4, -84), scale: [1, 1, 0.5], seg: 10 }); k.cone(0.4, 0.8, { mat: 'signBox', at: P(-209 + q, DECK + 8.1, -84.4), sides: 5 }); } });
  for (const q of [0, 1]) k.mover(`signal${q}`, { solid: false, castShadow: false, motion: (t, p, r, x) => { const c = at ? at(t, x.finalT) : way(t); p.set(209 - (q * 2 - 1) * 0.95, c > -198 && c < 46 && Math.floor(t * 5) % 2 === q ? DECK + 7.4 : -900, -83.86); r.identity(); }, build: () => { k.ball(0.62, { mat: 'lamp', tint: '#ff2f55', scale: [1, 1, 0.55], seg: 10 }); } });
  // the rest of the line, as far as the eye goes: sleepers, rails, the wire, and its lamps
  k.deco(() => {
    for (let u = -118.5; u < 20; u += 3) block(k, u - 0.5, u + 0.5, DECK, DECK + 0.18, LANE - 4.5, LANE + 4.5, { mat: 'dark' }); for (const v of [-93, -87]) block(k, -120, 20, DECK, DECK + 0.45, v - 0.17, v + 0.17, { mat: 'iron' });
    for (const u of [-180, -130, -80, -30, 15]) { k.box(0.6, 15, 0.6, { mat: 'steel', at: P(u, DECK, -96) }); k.box(0.35, 0.35, 8, { mat: 'steel', at: P(u, DECK + 14, -92.4) }); } k.tube([P(-212, DECK + 13.1, LANE), P(20, DECK + 13.1, LANE)], 0.09, { mat: 'iron', straight: true, sides: 4, step: 400 });
  });
}

// ----------------------------------------------------------------------------------------------- the airship

const e = new Euler();
/** A cat asleep in the sky, over the roof of the noodle bar, where the run over the back of the fish looks. It carries advertising. */
export function airship(k: TrackKit): void {
  const s = 13;
  k.mover('airship', { solid: false, castShadow: false, motion: (t, p, q) => { const a = t * 0.055 + 2.2; p.set(150 - Math.sin(a) * 62, 92 + Math.sin(t * 0.31) * 2.5, 16 + Math.cos(a) * 62); q.setFromEuler(e.set(Math.sin(t * 0.4) * 0.03, -a - Math.PI / 2, Math.sin(t * 0.27) * 0.05, 'YXZ')); }, build: () => {
    k.add(clay((f) => {
      f.ellipsoid([0, 0, -0.1], [0.74, 0.66, 1.62]).ellipsoid([0, 0.2, 1.32], [0.6, 0.52, 0.52], { k: 0.2 }); for (const q of [-1, 1]) f.cone([q * 0.34, 0.5, 1.3], [q * 0.48, 0.92, 1.26], 0.22, 0.05, { k: 0.1 }).ellipsoid([q * 0.34, -0.52, 1.02], [0.2, 0.16, 0.34], { k: 0.12 }).ellipsoid([q * 0.13, 0.06, 1.8], [0.15, 0.11, 0.11], { k: 0.06 });
      f.cone([0, 0.35, -1.5], [0, 0.9, -1.72], 0.2, 0.16, { k: 0.15 }).cone([0, 0.9, -1.72], [0, 1.2, -1.42], 0.16, 0.12, { k: 0.05 });
    }, [-1.1, -0.9, -2.1], [1.1, 1.5, 2.1], 0.115, false, (_x, y, z) => [z, y]), { mat: 'ginger', scale: s, solid: false });
    for (const q of [-1, 1]) { k.tube([[q * 5.2, 3.6, 22.8], [q * 3.8, 2.7, 23.7], [q * 2.2, 3.5, 24]], 0.24, { mat: 'dark', sides: 5, step: 0.8 }); k.box(0.5, 5.6, 6, { mat: 'coral', at: [q * 7, -1.2, -19.5], rot: [18, 0, q * -58], round: 0.2 }); for (const y of [0, 1]) k.tube([[q * 3, 0.6 + y, 24], [q * 10, 0.4 + y * 2.4, 22.6]], 0.12, { mat: 'white', sides: 4, step: 4 }); }
    k.ball(0.7, { mat: 'coral', at: [0, 1.9, 25.2], scale: [1.3, 0.8, 0.7], seg: 8 }); k.box(4.4, 3, 10, { mat: 'signBox', at: [0, -11.6, 1], round: 0.7 }); k.box(4.6, 1.1, 8, { mat: 'lamp', tint: '#ffd98a', at: [0, -10.2, 1] }); k.cyl(1, 46, { r2: 9, mat: 'beam', at: [0, -11.4, 5], rot: [168, 0, 0], sides: 14, open: true });
    for (const q of [-1, 1]) { k.sign({ at: [q * 10.1, 1.2, -2.5], rot: q > 0 ? W : E, size: [27, 6.4], text: 'A NEW LIFE AWAITS YOU', font: 'display', fg: CREAM, bg: INK, border: HOT, glow: 1.5 }); k.sign({ at: [q * 9.6, -4.6, -2.5], rot: [0, q > 0 ? W : E, 0], size: [14, 3], text: '(8 LEFT)', font: 'hand', fg: SUN, glow: 1.4 }); k.box(0.5, 7, 28, { mat: 'signBox', at: [q * 9.7, -2.3, -2.5] }); }
  } });
}

export function trainMats(k: TrackKit): void {
  k.mat('beam', { color: '#ffe9b8', shade: 'glow', emissive: 0.1, alpha: 0.085, double: true, ink: 0, scale: 1, glsl: 'alpha *= smoothstep(30., 2., uv.y)*smoothstep(0., .5, abs(dot(normalize(cameraPosition - wpos), n)));' });
  k.mat('ginger', { color: '#ff9a4d', scale: 1, emissive: 0.1, glsl: 'float w = noise(uv*5.)*.25, bar = smoothstep(.42, .5, abs(fract(uv.x*2.2 + w + abs(uv.y)*.25) - .5))*smoothstep(-.35, .25, uv.y); albedo = mix(vec3(1., .5, .2), vec3(.8, .27, .1), bar); albedo = mix(albedo, vec3(1., .88, .78), smoothstep(-.1, -.4, uv.y + w*.4)); emissive = albedo*(.34 + .3*smoothstep(-.1, -.62, uv.y));' });
  // commuters: every pane has somebody holding on to a strap, or nobody because they are lying down
  k.mat('trainRow', { color: '#ffe2a0', scale: 1, glsl: `
    float C = 3.3, i = floor(uv.x/C), r = hash21(vec2(i, 5.)), sway = sin(time*4. + i*.35)*.09, d = 9.; vec2 p = vec2((fract(uv.x/C) - .5)*C, uv.y);
    if (r > .16) { vec2 a = p - vec2(sway + r*.5 - .25, .95 + r*.5); d = min(d, length(a*vec2(.95, 1.1)) - .55); d = min(d, max(abs(abs(a.x) - .32) - .2*(1. - (a.y - .36)/.42), .3 - a.y)*.8); d = min(d, length((a + vec2(0., 1.5))*vec2(.75, .62)) - .62); if (r > .55) { d = min(d, max(abs(a.x + .85 - a.y*.12) - .13, -a.y - 1.)); d = min(d, abs(length(a - vec2(-.72, 1.15)) - .24) - .06); } }
    vec3 c = mix(vec3(1., .84, .52), vec3(1., .66, .4), smoothstep(2.9, 0., p.y)); c = mix(vec3(.16, .07, .2), c, smoothstep(-.02, .04, d)); float frame = step(.12, abs(abs(p.x) - 1.65))*step(.14, p.y)*step(p.y, 2.76); c *= mix(.16, 1., frame); albedo = c*.6; emissive = c*.7;` });
}
