// Shadowpaw Keep, dressed, outdoors and under the big top: a full house in the theatre, a town in the mist round the castle, a party under the cherry trees, carp in the wind.
// Nothing in here changes a road. What a cat could meet at speed has no collision, except the two stone guards.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { CORRIDOR, polar, RING } from './dojo_castle.ts';
import { CREAM, INK, lantern, slopes, STAGE } from './dojo_kit.ts';
import { lin } from './dojo_look.ts';
import { LONG_ROOF, MOON_ROAD } from './dojo_roofs.ts';

type Line = { p: V3; w: number; bank?: number }[];
const UP = new Vector3(0, 1, 0), FREE = { solid: false } as const;
/** Our own dice: the kit's are shared, and every throw would move the bamboo. */
const dice = (a: number, b = 0): number => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * The theatre is sold out: two tiers of boxes painted on the wall, every box full of cats, and over them the curtain in the three colours every theatre has.
 * Angles are turned into whole numbers of boxes and stripes, so there is no seam. Only the inside is painted. Always darker than the walls on the stage.
 */
const HOUSE = `
  vec2 o = wpos.xz - vec2(${STAGE.x}., ${STAGE.z}.); float y = wpos.y;
  if (dot(n.xz, o) < 0. && y > 6.6) {
    float a = atan(o.y, o.x), glow = .16; vec3 c, red = vec3(.40, .035, .02), gold = vec3(.66, .36, .07), ink = vec3(.016, .018, .05);
    if (y < 24.2) {
      float tier = step(15.4, y), v = y - mix(6.6, 15.4, tier), q = a*6.04789 + tier*.5, id = floor(q), x = (fract(q) - .5)*7.27;
      c = mix(vec3(.46, .17, .045), vec3(.075, .03, .05), smoothstep(.1, 1., length(vec2(x*.24, (v - 5.6)*.27)))); glow = .42;
      for (int i = 0; i < 3; i++) {
        float f = float(i), h = hash21(vec2(id*3. + f + 40., tier*7. + 1.)); if (h < .16) continue; // somebody is late
        float s = .86 + .3*fract(h*7.3), hop = .55*pow(abs(sin(time*(1.6 + h) + h*9.)), 5.)*step(.62, fract(h*3.7)); vec2 p = (vec2(x - (f - 1.)*2.25 - .16*sin(time*.9 + h*20.), v - 1.9 - hop))/s;
        float d = length((p - vec2(0., 1.55))/vec2(1.08, .84)) - 1.; d = min(d, max(abs(abs(p.x) - .64) + (p.y - 2.15)*.55 - .44, 2. - p.y)); d = min(d, length((p + vec2(0., .4))/vec2(1.3, 1.5)) - 1.);
        c = mix(c, vec3(.95, .55, .16), smoothstep(.16, .02, abs(d))*.5*step(p.y, 9.)); c = mix(c, ink, smoothstep(.05, -.05, d));
        float e = length(vec2(abs(p.x) - .42, (p.y - 1.6)*1.25)) - .19; c = mix(c, vec3(1., .74, .2), smoothstep(.05, -.04, e)*step(.05, fract(time*.21 + h*5.))); c = mix(c, ink, smoothstep(.03, -.03, length(vec2((abs(p.x) - .42)*2.4, p.y - 1.6)) - .17));
      }
      float bal = max(smoothstep(.10, .06, abs(fract(x*1.1 + .5) - .5)/1.1), smoothstep(.06, -.02, abs(v - .5) - .22)); c = mix(c, red*.8, bal*step(v, 1.9)); // the balustrade
      c = mix(c, red, smoothstep(3.34, 3.4, abs(x))); c = mix(c, gold, smoothstep(.05, .0, abs(abs(x) - 3.3) - .05)); // a post between the boxes
      c = mix(c, red, smoothstep(1.84, 1.9, v)*smoothstep(2.4, 2.34, v)); c = mix(c, gold, smoothstep(.05, 0., abs(v - 2.36) - .05)); c = mix(c, red*.85, smoothstep(7.86, 7.92, v)); c = mix(c, gold, smoothstep(.05, 0., abs(v - 7.9) - .06));
      glow = mix(glow, .14, step(7.9, v));
    } else {
      float s = a*16.71127, i = mod(floor(s) + 105., 3.), f = fract(s); c = i < .5 ? vec3(.022, .024, .06) : i < 1.5 ? vec3(.52, .135, .03) : vec3(.03, .15, .115); c *= .72 + .42*sin(f*6.283 + .6*sin(y*.35 + a*9.)); // the curtain
      c = mix(c, gold, smoothstep(.1, 0., abs(y - 24.6) - .16)); c = mix(c, gold*.8, smoothstep(.12, 0., abs(y - 24.9 - .5*abs(fract(s*2.) - .5)) - .07)*step(24.7, y));
    }
    albedo = c; emissive = c*glow;
  }`;

/** The castle stands in a sea of mist: flat bars of it, printed one over the other, drifting. */
const MIST = `
  vec2 p = wpos.xz; float f = .56*noise(vec2(p.x*.0075 + time*.014, p.y*.028)) + .30*noise(vec2(p.x*.019 - time*.01, p.y*.064 + 9.)) + .14*noise(p*.09);
  vec3 c = mix(${lin('#3b58aa')}, ${lin('#4f6cbd')}, smoothstep(.34, .35, f)); c = mix(c, ${lin('#6b87d0')}, smoothstep(.45, .458, f)); c = mix(c, ${lin('#93a8e4')}, smoothstep(.56, .567, f)); c = mix(c, ${lin('#c3cff5')}, smoothstep(.66, .667, f)); albedo = c;`;

/** Where everybody runs the wood is worn, by paws: left, right, left, right. */
const PAWS = `
  float k = floor(uv.y/2.1); vec2 p = vec2(uv.x - (mod(k, 2.) < .5 ? -.6 : .6), mod(uv.y, 2.1) - 1.);
  float d = length((p + vec2(0., .2))*vec2(1., 1.22)) - .37; for (int i = 0; i < 4; i++) { float f = float(i) - 1.5; d = min(d, length((p - vec2(f*.29, .46 - .075*f*f))*vec2(1.2, 1.)) - .15); }
  alpha *= smoothstep(.03, -.03, d)*step(.22, hash21(vec2(k, 3.)))*(.7 + .3*noise(uv*3.));`;

/** Fireworks as Hiroshige printed them: thin ribs, a spark at the end of each, and then they hang and sink. uv in units on a big sheet behind everything. */
const FIREWORKS = `
  vec3 c = vec3(0.); float cover = 0.; for (int i = 0; i < 7; i++) {
    float f = float(i), t = time/(2.7 + .4*f) + f*.37, id = floor(t), u = fract(t), h = hash21(vec2(id + 3., f*7. + 1.)), big = 38. + 34.*hash21(vec2(f, id)); vec2 p = uv - vec2(300. + (mod(f, 2.) < .5 ? 1. : -1.)*(120. + 165.*h), 80. + 105.*hash21(vec2(id + 9., f*3. + 2.))); float R = big*(1. - exp(-u*6.)); p.y += 30.*u*u;
    float r = length(p); if (r > R + 8.) continue; float n = 12. + 2.*floor(fract(h*13.)*4.), w = 6.28318/n, d = abs(fract(atan(p.y, p.x)/w) - .5)*w*r, on = smoothstep(1., .62, u);
    float rib = smoothstep(1.7, 1.1, d)*smoothstep(R*.18, R*.7, r)*step(r, R), spark = smoothstep(5., 4.2, length(vec2(d, r - R))), inner = smoothstep(3.2, 2.5, length(vec2(d, r - R*.56)));
    vec3 k = fract(h*5.) < .42 ? vec3(1., .56, .08) : fract(h*5.) < .76 ? vec3(.95, .10, .05) : vec3(.35, .85, .62); float m = max(max(rib*.9, spark), inner)*on; c = mix(c, mix(k, vec3(1., .9, .6), max(spark, inner)*.6), step(cover, m)); cover = max(cover, m); }
  albedo = c; alpha = cover;`;

/** Before the rooms are built: they are papered with these. */
export function dressMats(k: TrackKit): void {
  k.matLike('house', 'wall', { glsl: HOUSE }); k.mat('mist', { color: '#6d87d0', shade: 'unlit', ink: 0, glsl: MIST }); k.mat('paws', { color: '#ffffff', emissive: 0.1, ink: 0, alpha: 0.85, glsl: PAWS });
  k.mat('fireworks', { color: '#ffffff', shade: 'glow', emissive: 0.7, alpha: 0.99, ink: 0, scale: 1, glsl: FIREWORKS }); k.mat('town', { color: '#ffffff', ink: 0.5 }); k.mat('flag', { color: '#ffffff', double: true, surf: 'ghost' });
}

// ------------------------------------------------------------------------------------------------- the theatre

function galleries(k: TrackKit): void {
  const { x: cx, z: cz } = STAGE, ring = (r: number, a0: number, a1: number, y: number): { p: V3 }[] => { const n = Math.round((a1 - a0) / 9); return Array.from({ length: n + 1 }, (_, i) => ({ p: polar(cx, cz, r, a0 + ((a1 - a0) * i) / n, y) })); };
  // a real rail in front of the painted boxes, with lanterns under it: the wall gets a depth. None where the way of the feather leaves the room
  for (const [a0, a1] of [[-24, 106], [164, 258]]) for (const y of [8.6, 17.4]) {
    k.sweep(ring(43.8, a0, a1, y), [[-0.3, 0.42], [0.3, 0.42], [0.3, 0], [-0.3, 0], [-0.3, 0.42]], { mat: 'lacquer', smooth: false, caps: true, step: 4, ...FREE });
    for (let a = a0 + 4; a < a1 - 1; a += 9.47) k.box(0.34, 1.9, 0.34, { mat: 'lacquerDark', at: polar(cx, cz, 43.8, a, y - 1.9), rot: -a, ...FREE });
    if (y > 10) for (let a = a0 + 9; a < a1 - 1; a += 18.94) { k.prop('bonbori', () => { k.lathe([[0.42, 0], [0.62, 0.5], [0.62, 1.1], [0.42, 1.6]], { mat: 'lampRed', sides: 8, ...FREE }); for (const h of [-0.12, 1.55]) k.cyl(0.46, 0.18, { mat: 'black', at: [0, h, 0], sides: 8, ...FREE }); }); k.place('bonbori', { at: polar(cx, cz, 43.5, a, y - 2.1), scale: 1, ...FREE }); }
  }
}

// ------------------------------------------------------------------------------------------------- round the castle

/** A town asleep in the mist. The houses are cheap and so are the rents. */
function town(k: TrackKit): void {
  k.box(1500, 0.2, 1500, { mat: 'mist', at: [0, -17, 0], ...FREE });
  const wall = '#6f80bb', roof = '#2e4a8c', beam = '#3a4a86';
  k.prop('machiya', () => {
    k.box(12, 9, 13, { mat: 'town', tint: wall, ...FREE }); k.prism(17, 6, 16, { mat: 'town', tint: roof, at: [0, 9, 0], ...FREE }); k.box(1.4, 1, 17, { mat: 'town', tint: '#1f3268', at: [0, 14.4, 0], ...FREE });
    for (const s of [-1, 1]) { k.box(0.3, 2.6, 7, { mat: 'lamp', at: [s * 6.05, 4.6, 0], ...FREE }); k.box(0.4, 3.2, 0.5, { mat: 'town', tint: beam, at: [s * 6.1, 4.3, 0], ...FREE }); k.box(3.4, 2.4, 0.3, { mat: 'lamp', at: [1.5 * s, 4.8, s * 6.55], ...FREE }); }
  }, { shadow: false });
  k.prop('pagoda', () => {
    for (let i = 0; i < 5; i++) { const w = 17 - i * 2.1, y = i * 8.4; k.box(w * 0.62, 6, w * 0.62, { mat: 'town', tint: wall, at: [0, y, 0], ...FREE }); k.box(w * 0.66, 0.8, w * 0.66, { mat: 'town', tint: '#8f4a63', at: [0, y + 3.8, 0], ...FREE }); for (const s of [-1, 1]) { k.box(w * 0.3, 1.8, w * 0.63, { mat: 'lamp', at: [0, y + 1.8, 0], ...FREE }); k.box(w * 0.63, 1.8, w * 0.3 * s * s, { mat: 'lamp', at: [0, y + 1.8, 0], ...FREE }); if (s < 0) break; } k.add(slopes(G.shape(), w + 6, w + 6, w * 0.5, w * 0.5, 3.6, { sag: 0.4, lift: 1.1, nu: 4, nv: 2 }), { mat: 'town', tint: roof, at: [0, y + 5.2, 0], ...FREE }); }
    k.cyl(0.5, 13, { mat: 'town', tint: '#c79a5a', at: [0, 41, 0], r2: 0.12, sides: 6, ...FREE }); for (let i = 0; i < 4; i++) k.torus(1.3 - i * 0.2, 0.18, { mat: 'town', tint: '#c79a5a', at: [0, 43.5 + i * 1.8, 0], sides: 4, seg: 8, ...FREE });
  }, { shadow: false });
  const free = (x: number, z: number): boolean => !(x > -206 && x < 72 && z > -26 && z < 232) && !(x > -64 && x < 222 && z > -302 && z < 40);
  for (let j = 0; j < 30; j++) for (let i = 0; i < 36; i++) { const x = -470 + i * 27 + 8 * dice(i, j), z = -400 + j * 25 + 7 * dice(j, i + 50); if (!free(x, z)) continue; const near = Math.sin(x * 0.021 + 1) + Math.cos(z * 0.027) + 0.9; if (dice(i + 9, j + 3) > 0.22 + 0.22 * near) continue; k.place('machiya', { at: [x, -19.5 + 3.5 * dice(i, j + 77), z], rot: [0, 90, 8, 98][Math.floor(dice(j, i) * 4)], scale: 0.85 + 0.5 * dice(i + 31, j), tint: 0.82 + 0.3 * dice(i, j + 5) }); }
  for (const [x, z, s, r] of [[-252, -58, 1.5, 20], [-196, -238, 1.25, 0], [300, 62, 1.6, 35], [150, 262, 1.3, 10], [-300, 210, 1.4, 50], [330, -250, 1.5, 15]]) k.place('pagoda', { at: [x, -19, z], rot: r, scale: s, ...FREE });
  // cranes, on their way past the moon as you leave the start line
  k.mover('cranes', { solid: false, castShadow: false, motion: (t, p, q) => { p.set(290 - 21 * ((t + 7) % 28), 146 + 5 * Math.sin(t * 0.5), 330); q.setFromAxisAngle(UP, -Math.PI / 2 + 0.04 * Math.sin(t * 0.7)); }, build: () => {
    for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, n = Math.ceil(i / 2); k.group({ at: [s * n * 13, n * 2.2 - (i === 5 ? 4 : 0), -n * 10], scale: 1.25 }, () => { const o = { mat: 'town', tint: '#22336f', ...FREE }; k.tube([[0, 0.6, -5.4], [0, 0, -2], [0, 0.1, 1.5], [0, 0.9, 4], [0, 0.7, 6.4]], (u) => 0.16 + 0.95 * Math.sin(Math.min(1, u * 1.5) * 3.1) ** 2, { ...o, sides: 6, step: 1.4 }); for (const w of [-1, 1]) k.group({ rot: [0, 0, w * (i % 3 === 1 ? -8 : 17)] }, () => k.extrude(w > 0 ? [[0, -1.4], [5, -1.2], [10.5, -2.6], [7.4, 1], [3.4, 1.8], [0, 1.4]] : [[0, 1.4], [-3.4, 1.8], [-7.4, 1], [-10.5, -2.6], [-5, -1.2], [0, -1.4]], 0.3, { ...o, rot: [90, 0, 0] })); }); }
  } });
}

// ------------------------------------------------------------------------------------------------- roads

/** Red inlays along both edges, and the worn middle. */
export function inlay(k: TrackKit, line: Line, o: { edge?: boolean; tint?: string; y?: number } = {}): void {
  const y = o.y ?? 0.05; if (o.edge !== false) for (const q of [-1, 1]) k.sweep(line, (f) => { const x = q * (f.w - 1); return [[x - 0.17, y], [x + 0.17, y]]; }, { mat: 'lacquer', smooth: false, step: 2, ...FREE });
  k.sweep(line, [[-1.7, y + 0.01], [1.7, y + 0.01]], { mat: 'paws', tint: o.tint ?? '#c08a55', smooth: false, step: 2, ...FREE });
}

// ------------------------------------------------------------------------------------------------- the court

function kasa(k: TrackKit, at: V3, rot: V3, s: number): void {
  k.prop('kasa', () => { const f = G.shape(), R = 8, n = 16, P = (i: number): V3 => [Math.sin((i / n) * Math.PI * 2) * R, 0, Math.cos((i / n) * Math.PI * 2) * R]; G.vert(f, 0, 3, 0, 0, 1, 0, 0, 0); for (let i = 0; i <= n; i++) { const p = P(i); G.vert(f, ...p, p[0] / 21.5, 0.93, p[2] / 21.5, p[0], p[2]); if (i) f.i.push(0, i, i + 1); } k.add(f, { mat: 'wagasa', ...FREE }); k.cyl(0.2, 13, { mat: 'timber', at: [0, -10.2, 0], sides: 6, ...FREE }); k.ball(0.4, { mat: 'black', at: [0, 3, 0], seg: 6, ...FREE }); });
  k.place('kasa', { at, rot, scale: s, ...FREE });
}

/** Three on a stick: pink, white, green. The only order in which they may be eaten. */
export function dango(k: TrackKit, at: V3, rot: number, s = 1): void {
  k.prop('dango', () => { for (const [z, a] of [[-0.5, 12], [0, 0], [0.5, -12]]) k.group({ at: [0, 0.34, z], rot: a }, () => { k.tube([[-0.9, 0, 0], [1.5, 0, 0]], 0.05, { mat: 'timberLight', sides: 4, straight: true, step: 9, ...FREE }); ([['pink', -0.55], ['muzzle', 0.05], ['lilyRim', 0.65]] as const).forEach(([mat, x]) => k.ball(0.32, { mat, at: [x, 0, 0], seg: 7, ...FREE })); }); k.box(2.9, 0.12, 2, { mat: 'black', ...FREE }); }, { shadow: false });
  k.place('dango', { at, rot, scale: s, ...FREE });
}

/** Watching blossom is a serious business, and it is done lying down. */
export function picnic(k: TrackKit, x: number, z: number, rot: number, coats: [number, number, number]): void {
  k.group({ at: [x, 0, z], rot }, () => {
    k.box(11, 0.16, 8, { mat: 'lacquer', ...FREE }); for (const s of [-1, 1]) k.box(11.1, 0.18, 0.5, { mat: 'gold', at: [0, 0, s * 3.5], ...FREE }); k.box(4.4, 0.9, 1.9, { mat: 'black', at: [0, 0.16, 0], round: 0.1, ...FREE }); dango(k, [-0.9, 1.1, 0], 10); k.lathe([[0.5, 0], [0.72, 0.35], [0.6, 0.8], [0.2, 0.95], [0, 1.1]], { mat: 'tileDark', at: [1.4, 1.06, 0], sides: 10, ...FREE });
    kasa(k, [4.6, 8.4, 2.6], [0, 0, 9], 0.86); k.spectator([-3.6, 0.16, 0.6], rot + 60, { coat: coats[0], pose: 'sit' }); k.spectator([3.2, 0.16, -0.6], rot - 70, { coat: coats[1], pose: 'wave' }); k.spectator([0.4, 0.16, 2.8], rot + 170, { coat: coats[2], pose: 'sleep' });
  });
}

/** From the moment the gong sounds: over the castle as you come home, and beyond the moat for those still inside. */
function fireworks(k: TrackKit): void {
  k.mover('fireworks', { solid: false, castShadow: false, motion: (_t, p, q, c) => { p.set(0, c.finalT < 1.2 ? -900 : 0, 0); q.identity(); }, build: () => { const s = G.shape(); G.quad(s, [300, 60, 350], [-300, 60, 350], [-300, 400, 350], [300, 400, 350], [0, 0, 600, 340]); G.quad(s, [-430, 20, 330], [-430, 20, -270], [-430, 360, -270], [-430, 360, 330], [0, 0, 600, 340]); k.add(s, { mat: 'fireworks', ...FREE }); } });
}

/** The castle is a cat, so it has a tail: tiled like its roofs, with a brush at the end, for signing the sky. On the last lap it is wide awake. */
function tail(k: TrackKit): void {
  const L = 10, N = 7, R = [5.9, 5.8, 5.6, 5.3, 5, 4.7, 4.4], REST = [-30, 10, 12, 14, 10, -22, -44], DEEP = [16, 6, -10, -16, -16, 4, 28], SWAY = [1.5, 2.5, 3.5, 4.5, 6, 8, 13], deg = Math.PI / 180, X = new Vector3(1, 0, 0), step = new Vector3();
  for (let n = 0; n < N; n++) k.mover(`tail${n}`, { solid: false, castShadow: false, motion: (t, p, q, c) => {
    const e = c.finalT > 0 ? c.finalT : 0, w = t * 0.85 + e * 0.8, more = 1 + 0.5 * Math.min(1, e / 3), flick = Math.pow(Math.max(0, Math.sin(t * 0.31 + 0.9)), 14) * Math.sin(t * 8.5) * 15; p.set(62, 8, 51); q.identity();
    for (let i = 0; i <= n; i++) { if (i) p.add(step.set(0, L, 0).applyQuaternion(q)); const s = SWAY[i] * more; q.multiply(tmp.setFromAxisAngle(SIDE, (REST[i] + s * Math.sin(w - i * 0.62) + (i > 4 ? flick : 0)) * deg)).multiply(tmp.setFromAxisAngle(X, (DEEP[i] + 0.7 * s * Math.sin(w * 0.8 - i * 0.62 + 1.3)) * deg)); }
  }, build: () => {
    const r = R[n], u = R[n + 1] ?? 3; k.torus(r + 0.1, 0.6, { mat: 'gold', sides: 6, seg: 20, ...FREE });
    if (n < N - 1) k.lathe([[0, -r * 0.95], [r * 0.7, -r * 0.7], [r, 0], [u, L], [u * 0.7, L + u * 0.7], [0, L + u * 0.95]], { mat: 'tile', sides: 16, ...FREE });
    else { k.lathe([[0, -0.9], [4, -0.5], [4.5, 0.2], [5.9, 4], [6.1, 7.5], [5.1, 11.2], [3.4, 14.2], [2.6, 15.4]], { mat: 'muzzle', sides: 16, ...FREE }); k.lathe([[3.5, 14.1], [2.6, 15.8], [1.1, 18.2], [0, 21]], { mat: 'black', sides: 16, ...FREE }); }
  } });
}

/** Paper lanterns from pole to pole on both sides of the home straight. Some burn; all of them will. */
function strings(k: TrackKit): void {
  const H = 11.6; for (const s of [-1, 1]) {
    const x = s * 17.2, zs = s < 0 ? [-174, -151.5, -129, -106.5, -84] : [-190.6, -167.4, -146.5, -125.6, -104.8, -84]; // on the left the string is a gate over the path from the pond
    for (const z of zs) { k.cyl(0.3, H + 0.4, { mat: 'timber', at: [x, 0, z], sides: 6, ...FREE }); k.box(1.7, 0.24, 0.24, { mat: 'timber', at: [x, H - 0.2, z], ...FREE }); k.cone(0.5, 0.7, { mat: 'gold', at: [x, H + 0.3, z], sides: 4, ...FREE }); }
    for (let i = 0; i < zs.length - 1; i++) { const p = (u: number): V3 => [x, H - 8.4 * u * (1 - u), zs[i] + (zs[i + 1] - zs[i]) * u]; k.tube([0, 0.25, 0.5, 0.75, 1].map(p), 0.07, { mat: 'timber', sides: 4, step: 5, ...FREE }); [0.18, 0.39, 0.61, 0.82].forEach((u, j) => lantern(k, p(u), 0.95, (i + j + (s > 0 ? 1 : 0)) % 3 === 0)); }
  }
}

/** Two stone cats keep watch at the steps. The left one has been yawning since the wall was built. */
function guards(k: TrackKit): void {
  const O = { mat: 'oldstone', ...FREE } as const, statue = (yawn: boolean) => () => {
    k.box(8.6, 1.2, 10, { mat: 'stone', ...FREE }); k.box(7.4, 2.6, 8.8, { mat: 'stone', at: [0, 1.2, 0], ...FREE }); k.box(8, 0.6, 9.4, { mat: 'rock', at: [0, 3.6, 0], ...FREE });
    k.ball(1, { ...O, at: [0, 6.8, -1.4], scale: [3.1, 3.6, 3.4], seg: 14 }); k.ball(1, { ...O, at: [0, 8.8, 0.5], scale: [2.5, 3, 2.3], seg: 12 }); const hy = 12.6; k.ball(1, { ...O, at: [0, hy, 1.4], scale: [3.1, 2.6, 2.8], seg: 16 }); for (const s of [-1, 1]) { k.cone(1.15, 2.5, { ...O, at: [s * 1.85, hy + 1.5, 1], rot: [-6, 0, s * -17], sides: 7 }); k.tube([[s * 1.5, 8.6, 2], [s * 1.6, 6, 3], [s * 1.6, 4.6, 3.4]], 0.95, { ...O, sides: 8, step: 1.4 }); k.ball(1, { ...O, at: [s * 1.6, 4.7, 3.9], scale: [1.1, 0.75, 1.3], seg: 8 }); k.ball(1, { ...O, at: [s * 2.6, 5.3, -0.6], scale: [1.5, 1.6, 2.4], seg: 8 }); k.ball(0.85, { ...O, at: [s * 0.8, hy - 0.8, 3.9], squash: 0.8, seg: 9 }); }
    k.tube([[1.6, 4.8, -4.2], [3.6, 5.4, -4], [4, 7.6, -3.4], [3.2, 9.4, -3.6]], 0.75, { ...O, sides: 7, step: 1.2 });
    k.torus(2.45, 0.42, { mat: 'lacquer', at: [0, 10.4, 1.2], rot: [14, 0, 0], sides: 6, seg: 16, ...FREE }); k.ball(0.7, { mat: 'gold', at: [0, 9.8, 3.8], seg: 9, ...FREE });
    for (const s of [-1, 1]) k.tube(Array.from({ length: 6 }, (_, i): V3 => { const a = Math.PI * (yawn ? 0 : 1) + (Math.PI * i) / 5; return [s * 1.25 + 0.62 * Math.cos(a), hy + 0.5 + 0.42 * Math.sin(a), 4.05 - 0.1 * i * 0]; }), 0.16, { mat: 'timber', sides: 5, step: 0.5, ...FREE });
    k.ball(0.42, { mat: 'timber', at: [0, hy - 0.4, 4.5], squash: 0.7, seg: 7, ...FREE }); if (yawn) { k.ball(1, { mat: 'timber', at: [0, hy - 1.7, 3.7], scale: [0.95, 1.05, 0.7], seg: 10, ...FREE }); k.ball(1, { mat: 'pink', at: [0, hy - 2.1, 3.98], scale: [0.6, 0.5, 0.5], seg: 8, ...FREE }); }
  };
  k.prop('komaA', statue(true)); k.prop('komaB', statue(false)); for (const [kind, x, r] of [['komaA', 26.4, 196], ['komaB', -26.4, 164]] as const) { k.place(kind, { at: [x, 0, -13.4], rot: r, scale: 1, ...FREE }); k.cyl(5.6, 13, { mat: '', only: 'collision', surf: 'slick', at: [x, 0, -13.4], sides: 16 }); }
}

function court(k: TrackKit): void {
  picnic(k, -23.5, -80, 20, [2, 7, 4]); picnic(k, 24.5, -94, -28, [9, 1, 5]); picnic(k, 24, -138, 14, [3, 10, 6]); strings(k); guards(k);
  // the gardener rakes, and somebody walks. It has been going on for generations
  k.group({ at: [-13.6, 0, -112], rot: 0 }, () => { k.cyl(0.16, 3, { mat: 'timber', sides: 5, ...FREE }); k.box(6.4, 3, 0.24, { mat: 'timberLight', at: [0, 2.6, 0], ...FREE }); k.sign({ at: [0, 4.1, -0.14], rot: 180, size: [6, 2.6], text: 'NOBODY WALKS\nON THE GRAVEL', font: 'brush', fg: INK, bg: CREAM }); });
  k.spectator([-21.5, 0, -96], 150, { coat: 8, pose: 'sit' }); k.tube([[-20.4, 0.2, -98.2], [-20.8, 5.4, -96.4]], 0.12, { mat: 'timberLight', sides: 5, straight: true, step: 9, ...FREE }); k.box(2.4, 0.3, 0.3, { mat: 'timberLight', at: [-20.4, 0.12, -98.3], rot: 20, ...FREE });
  k.spectator([-35.4, 0, -73.6], 130, { coat: 0, pose: 'sit' }); // who, me?
}

/** The castle's face at night: lanterns under the ears. They wait for the gong like all the others. */
function brow(k: TrackKit): void {
  // tufts in the ears. A cat this size has a lot of them
  for (const s of [-1, 1]) for (const [x, y, lean, h, w] of [[21.6, 40.2, 3.2, 4.2, 1.5], [24.6, 40, 2.6, 6.2, 1.7], [27.8, 39.9, 1.8, 7.6, 1.8], [31, 39.8, 0.6, 6.4, 1.7], [33.6, 39.7, -0.4, 4.4, 1.4]]) { const o = [[-w, 0], [w, 0], [w * 0.5 + lean * 0.4, h * 0.55], [lean, h], [-w * 0.6 + lean * 0.2, h * 0.5]].map(([a, b]): [number, number] => [s * a, b]); k.extrude(s > 0 ? o : o.reverse(), 0.3, { mat: 'muzzle', tint: '#cfd8f2', at: [s * x, y, 0.1 + (x - 18.5) * 0.12], rot: [22, 0, 0], ...FREE }); }
  for (const s of [-1, 1]) { const p = (u: number): V3 => [s * (23.4 + 13.6 * u), 27.4 - 3.4 * u * (1 - u), -1.5]; k.tube([0, 0.33, 0.67, 1].map(p), 0.09, { mat: 'timber', sides: 4, step: 4, ...FREE }); for (const u of [0.1, 0.5, 0.9]) lantern(k, p(u), 1.3); }
}

// ------------------------------------------------------------------------------------------------- the roofs

/** Paper carp on a tall pole, one for every member of the family, the fattest on top. The castle flies its lunch. */
function carps(k: TrackKit, name: string, at: V3, h: number, yaw: number, list: [string, string][]): void {
  k.cyl(0.42, h, { mat: 'timber', at, sides: 8, r2: 0.28, ...FREE }); k.ball(0.9, { mat: 'gold', at: [at[0], at[1] + h + 0.4, at[2]], seg: 9, ...FREE });
  list.forEach(([col, pale], i) => { const s = 1.5 - i * 0.26, y = at[1] + h - 3.2 - i * 6.4; k.mover(`${name}${i}`, { solid: false, motion: (t, p, q) => { p.set(at[0], y + 0.25 * Math.sin(t * 1.7 + i), at[2]); q.setFromAxisAngle(UP, yaw + 0.3 * Math.sin(t * 0.8 + i * 0.7) + 0.1 * Math.sin(t * 2.3 + i * 2)).multiply(tmp.setFromAxisAngle(SIDE, -0.1 + 0.09 * Math.sin(t * 1.9 + i * 1.3))); }, build: () => k.group({ scale: s, at: [0.9, 0, 0] }, () => {
    const R = (x: number): number => 1.75 * (1 - 0.55 * (x / 12) ** 1.4), ringAt = (a: number, b: number, tint: string) => k.lathe([[R(a), a], [R((a + b) / 2), (a + b) / 2], [R(b), b]], { mat: 'flag', tint, rot: [0, 0, -90], sides: 10, ...FREE });
    ringAt(0, 0.5, '#ffffff'); ringAt(0.5, 3, col); for (let x = 3; x < 11; x += 2) { ringAt(x, x + 1.35, col); ringAt(x + 1.35, x + 2, pale); }
    for (const z of [-1, 1]) { k.ball(0.62, { mat: 'flag', tint: '#ffffff', at: [1.9, 0.45, z * 1.42], scale: [1, 1, 0.5], seg: 8, ...FREE }); k.ball(0.32, { mat: 'pupil', at: [1.75, 0.5, z * 1.68], scale: [1, 1, 0.5], seg: 7, ...FREE }); k.extrude([[0, 0], [2.6, -1.6], [3, -0.5], [1.6, 0.2]], 0.1, { mat: 'flag', tint: pale, at: [4, -0.6, z * 1.5], rot: [z * 30, 0, 0], ...FREE }); }
    k.extrude([[10.8, -0.7], [14.6, -2.5], [13.4, 0], [14.6, 2.5], [10.8, 0.7]], 0.12, { mat: 'flag', tint: col, ...FREE }); k.extrude([[3.4, 1.4], [5.2, 2.8], [7.6, 1.2]], 0.1, { mat: 'flag', tint: pale, ...FREE });
  }) }); });
}
const SIDE = new Vector3(0, 0, 1), tmp = new Quaternion();

/** Up here somebody is always looking at the moon. */
function terrace(k: TrackKit, back: boolean): void {
  const at = (a: number, r: number, y = 0): V3 => polar(-138, 33, r, a, 31 - ((a - 178) / 84) * 1.6 + y);
  for (let i = 0; i < 4; i++) { const a = 195.5 + i * 19, b = at(a, 42.4), t = at(a, 39.6, 6.6); k.cyl(0.36, 7.4, { mat: 'timber', at: [b[0], b[1] - 0.1, b[2]], sides: 7, ...FREE }); k.tube([[b[0], b[1] + 6.6, b[2]], at(a, 41, 7.5), t], 0.22, { mat: 'timber', sides: 5, step: 1.4, ...FREE }); lantern(k, t, 1.35, true); }
  [[191, 3, 'sit'], [200.4, 7, 'wave'], [205.6, 1, 'sit'], [219.5, 10, 'sleep'], [229, 4, 'sit'], [238.6, 6, 'loaf']].forEach(([a, coat, pose]) => { const p = at(a as number, 41, 1.2); k.place('taru', { at: p, rot: a as number, ...FREE }); k.spectator([p[0], p[1] + 4.2, p[2]], -90 - (a as number) + (pose === 'sit' ? 0 : 14), { coat: coat as number, pose: pose as 'sit' }); }); { const p = at(203, 41, 1.2); k.place('taru', { at: p, ...FREE }); dango(k, [p[0], p[1] + 4.2, p[2]], 40, 0.9); }
  for (const a of [205, 243]) k.light(at(a, 36, 5), '#ffa66a', { intensity: 1.1, radius: 22 });
  // the way round: arrows let into the boards
  inlay(k, LONG_ROOF.slice(0, 13), { edge: !back }); // the other way round, one of the edges has a gap: dojo_back_road draws both
}

/** `back`: the hatch in the corridor stands open, and nobody has left paw prints on the air. */
export function dress(k: TrackKit, back = false): void {
  galleries(k); town(k); court(k); brow(k); fireworks(k); tail(k); terrace(k, back); inlay(k, MOON_ROAD.slice(0, -1)); inlay(k, [{ p: [-29, 28, 7.4], w: 5 }, { p: [34, 28, 7.4], w: 5 }], { edge: false, y: 0.09 });
  for (const line of back ? [[CORRIDOR[0], [-67, 4, 186] as V3], [[-84.5, 4, 186] as V3, ...CORRIDOR.slice(2)]] : [CORRIDOR]) inlay(k, line.map((p) => ({ p, w: 7 })), { edge: false, y: 0.06 }); inlay(k, [[-3, 4, 125], [0, 4, 141], ...RING.slice(1)].map((p) => ({ p: [p[0], 4.16, p[2]] as V3, w: 7 })), { edge: false, y: 0.06 });
  carps(k, 'carpA', [-187.5, 8, 24], 48, 2.5, [['#27345f', '#e8dcc0'], [`#c9402f`, '#f2dfb8'], ['#3f74ad', '#e6ecf0']]); carps(k, 'carpB', [88, 14, 27.6], 40, -0.35, [['#27345f', '#e8dcc0'], ['#c9402f', '#f2dfb8'], ['#d99a2b', '#fff2d0']]);
}
