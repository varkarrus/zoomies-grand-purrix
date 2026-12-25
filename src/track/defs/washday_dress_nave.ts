// WASHDAY HEIGHTS, part 9b: inside Santa Gatta alle Lische (the short cut through the church), and the tiles on the stairs outside. Nothing in here is solid.
import type { Hex, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { CHURCH, GAP } from './washday_low.ts';
import { GOLD, INK, RAD, RED, WHITE, arch, flat, rind } from './washday_town.ts';
import { COBALT, polar } from './washday_trim.ts';

const Y = 8.6, C = CHURCH;
/** Glass in lead: rays round a cat with a halo. As a patch of sunlight on the floor the same without the cat. */
const GLASS = `vec2 p = uv - vec2(2.4, 4.7); float r = length(p), a = atan(p.x, p.y), s = floor((a + 3.1416) * 2.2282), ring = floor(r * .95), h = hash21(vec2(mod(s, 14.), ring + 3.)); vec3 pal[5] = vec3[5](vec3(.13,.36,.86), vec3(.10,.62,.66), vec3(.56,.26,.78), vec3(.93,.25,.30), vec3(1.,.72,.20)); vec3 c = pal[int(h * 4.99)] * (.85 + .3 * noise(uv * 2.)); float lead = max(smoothstep(.07, .03, abs(fract(r * .95) - .5) < .5 ? min(fract(r * .95), 1. - fract(r * .95)) / .95 : 1.), smoothstep(.06, .03, min(fract((a + 3.1416) * 2.2282), 1. - fract((a + 3.1416) * 2.2282)) * r * .45));
float top = uv.y - 6.; if (top > 0. && length(vec2(uv.x - 2.4, top)) > 2.4) discard;`;
const CAT = `if (r < 1.75) { c = vec3(1.,.80,.30); lead = smoothstep(.06, .03, abs(r - 1.7)); } vec2 q = vec2(abs(p.x), p.y); float cat = min(length((q - vec2(0., .1)) / vec2(1., .82)) - 1., min(max(q.x - .92, max(.35 - q.x + (q.y - .6) * .42, q.y - 1.45 + abs(q.x - .7) * 1.6)), length((q - vec2(0., -2.5)) / vec2(1.35, 2.)) - 1.)); if (cat < 0.) c = vec3(1., .96, .88); lead = max(lead * step(0., cat), smoothstep(.07, .03, abs(cat))); if (length((q - vec2(.38, .16)) / vec2(.12, .2)) < 1. || length(q - vec2(0., -.16)) < .1) c = vec3(.16,.10,.26); albedo = mix(c, vec3(.12,.09,.2), lead); emissive = albedo * .1;`;

export function dressNave(k: TrackKit): void { const later: Later = []; nave(k, later); k.deco(() => { k.place('nave', { at: [0, 0, 0], solid: false }); for (const f of later) f(); tiles(k); }); }
type Later = (() => void)[]; // signs and movers do not travel with a prop

function nave(k: TrackKit, later: Later): void {
  k.mat('glass', { color: '#ffffff', shade: 'unlit', scale: 1, glsl: GLASS + CAT }); k.mat('glow', { color: '#ffffff', shade: 'unlit', scale: 1, alpha: 0.72, ink: 0, double: true, glsl: GLASS + 'albedo = mix(c, vec3(1.), .1); alpha *= (1. - lead) * smoothstep(0., 1.2, uv.x) * smoothstep(4.8, 3.6, uv.x) * smoothstep(0., 1.4, uv.y);' });
  k.prop('nave', () => { // one piece, because pieces can do without shadows: the sun never gets in here
  // walls: a painted foot, half columns, a cornice, windows
  for (const [a, b] of [[344, 556], [224, 316]]) { rind(k, C, 25.86, 25.62, a, b, [Y, Y + 2.7], { mat: 'paint', tint: '#b8483e' }, { mat: 'paint', tint: '#b8483e' }); rind(k, C, 25.9, 25.45, a, b, [Y + 2.7, Y + 3.05], { mat: 'curb' }, { mat: 'curb' }); } rind(k, C, 25.9, 24.7, 0, 360, [23.3, 24.2], { mat: 'curb' }, { mat: 'curb' }); rind(k, C, 25.9, 25.2, 0, 360, [24.2, 25.9], { mat: 'paint', tint: GOLD }, { mat: 'paint', tint: '#f0b73a' });
  for (const a of [11, 37, 117, 143, 169, 232, 250, 290, 308]) k.group({ at: polar(C, a, 25.4, Y), rot: a + 180 }, () => { k.box(2, 1.4, 1.3, { mat: 'curb', at: [0, 0, 0] }); k.cyl(0.72, 12, { mat: 'marble', tint: '#ffe9dc', at: [0, 1.4, 0.1], sides: 10, r2: 0.62 }); k.lathe([[0.7, 0], [0.7, 0.3], [1.15, 1], [1.15, 1.35]], { mat: 'metal', tint: GOLD, at: [0, 13.3, 0.1], sides: 10 }); });
  const pane = (a: number, light: number): void => { k.group({ at: polar(C, a, 25.45, 12), rot: a + 180 }, () => { k.quad([-2.4, 0, 0], [2.4, 0, 0], [2.4, 8.4, 0], [-2.4, 8.4, 0], { mat: 'glass' }); arch(k, { at: [0, 0, 0.12], rot: 0, w: 4.7, h: 8.4, f: 0.55, t: 0.5 }); k.box(6, 0.45, 0.9, { mat: 'curb', at: [0, -0.45, 0.2] }); });
    if (!light) return; const w = polar(C, a, 25, 0), t: V3 = [-Math.cos(a * RAD) * 3.1, 0, Math.sin(a * RAD) * 3.1], o: V3 = [w[0] - 3.4 * light, Y + 0.09, w[2] + 4 * light], f = (u: number, v: number): V3 => [o[0] + t[0] * u - 6.2 * v, o[1], o[2] + t[2] * u + 7.6 * v]; k.quad(f(-1, 0), f(1, 0), f(1, 1.5), f(-1, 1.5), { mat: 'glow', uvAt: [-0.7, 0] }); };
  for (const [a, l] of [[182, 0.9], [156, 1.5], [130, 1.6], [24, 0]]) pane(a, l);
  // the way through, laid out with the good runner
  k.sweep([{ p: [97.6, Y + 0.05, -20.4] }, { p: [101.4, Y + 0.05, -9] }, { p: [103, Y + 0.05, 1] }, { p: [101, Y + 0.05, 12] }, { p: [97.6, Y + 0.05, 22.6] }], [[-2.3, 0], [2.3, 0]], { mat: 'kilimB' });
  { // light for eight, and one mouse who lives up there
    const at: V3 = [111, 18.9, 2]; k.cyl(0.07, 6, { mat: 'metal', tint: GOLD, at: [at[0], at[1] + 1, at[2]], sides: 4 }); k.torus(3.7, 0.2, { mat: 'metal', tint: GOLD, at, seg: 24, sides: 5 }); k.ball(0.8, { mat: 'metal', tint: GOLD, at: [at[0], at[1] + 0.6, at[2]], seg: 9 }); for (let i = 0; i < 8; i++) { const a = i * 45, p = polar([at[0], at[2]], a, 3.7, at[1]); k.box(0.12, 0.12, 3.7, { mat: 'metal', tint: GOLD, at: [(p[0] + at[0]) / 2, at[1] + 0.3, (p[2] + at[2]) / 2], rot: [-9, a, 0] }); k.cyl(0.24, 1.1, { ...flat('#fff6e2', [p[0], at[1] + 0.1, p[2]]), sides: 6 }); k.ball(0.24, { mat: 'lamp', at: [p[0], at[1] + 1.5, p[2]], seg: 6, scale: [0.8, 1.7, 0.8] }); }
  }
  altar(k, later); organ(k, later); confessional(k, later);
  }, { shadow: false });
}

function altar(k: TrackKit, later: Later): void {
  const x = C[0], z = C[1]; k.box(3.3, 0.16, 9.4, { ...flat(WHITE, [x + 21, 12.2, z]) }); for (let i = 0; i < 12; i++) k.extrude([[-0.4, 0], [0.4, 0], [0.26, -0.55], [0, -0.75], [-0.26, -0.55]], 0.05, { ...flat(WHITE, [x + 19.34, 12.22, z - 4.3 + i * 0.782]), rot: 270 }); for (const q of [-1, 1]) k.place(q > 0 ? 'geranium' : 'geranium pink', { at: [x + 21.6, Y, z + q * 6.4], rot: 270, scale: 1.1, solid: false });
  k.group({ at: [x + 23.6, 17.5, z], rot: 270 }, () => { for (let i = 0; i < 16; i++) k.extrude([[-0.34, 2.9], [0.34, 2.9], [0, i % 2 ? 4.2 : 5.2]], 0.12, { mat: 'metal', tint: GOLD, at: [0, 0, 0], rot: [0, 0, i * 22.5] }); k.cyl(2.9, 0.1, { ...flat('#fff0c0', [0, 0, -0.1], { rot: [90, 0, 0] }), sides: 20 }); });
  // "The Last Fish": thirteen cats, one fish, and nobody will say who
  k.group({ at: polar(C, 58, 23.4, 17.6), rot: 238, scale: 1.12 }, () => { k.box(17, 4.6, 0.24, { mat: 'metal', tint: GOLD, at: [0, -2.3, -0.2] }); k.box(16.2, 3.8, 0.1, flat('#3c5a8c', [0, -1.9, -0.06])); for (const q of [-5.4, 0, 5.4]) k.box(3.2, 1.9, 0.06, flat(q ? '#7fa8c8' : '#ffd98a', [q, -0.4, 0])); k.box(15.4, 0.85, 0.2, flat(WHITE, [0, -1.6, 0.06])); k.box(15.4, 0.12, 0.24, flat('#e2d8ea', [0, -0.8, 0.06]));
    for (let i = 0; i < 13; i++) { const d = i - 6, X = d * 1.12 - 0.14 * Math.sin(i * 2.4), h = -0.12 + 0.24 * ((i * 7) % 3), c = (['#f39a3d', '#8f8fa8', '#fff3e2', '#4a3f5c', '#c98a52'] as Hex[])[(i * 3) % 5]; k.cyl(0.62, 0.06, { mat: 'metal', tint: d ? GOLD : '#ffe27a', at: [X, h + 0.1, 0.02], rot: [90, 0, 0], sides: 12 }); k.cyl(0.46, 0.14, { ...flat(c, [X, h, 0.06], { rot: [90, 0, 0] }), sides: 10 }); k.box(0.86, 0.8, 0.1, flat(([RED, COBALT, '#2f8f5a', '#8a4fa8'] as Hex[])[i % 4], [X, h - 1.1, 0.05])); for (const q of [-1, 1]) { k.extrude([[q * 0.08, 0.3], [q * 0.44, 0.12], [q * 0.4, 0.72]], 0.12, flat(c, [X, h, 0.1])); k.box(0.1, 0.13, 0.05, flat(INK, [X + q * 0.15 - Math.sign(d) * 0.1, h + 0.02, 0.2])); } }
    k.ball(0.42, { ...flat('#7fb2d8', [0.05, -0.62, 0.3], { scale: [1.9, 0.7, 0.4] }), seg: 9 }); k.extrude([[-0.7, 0], [-1.3, 0.36], [-1.3, -0.36]], 0.14, flat('#5f93c0', [0, -0.62, 0.3])); });
  later.push(() => k.sign({ at: polar(C, 58, 23.2, 14), rot: 238, size: [9, 1.35], text: 'THE LAST FISH. OIL (SARDINE) ON WOOD', fg: INK, bg: '#fff0c8', font: 'serif' })); later.push(() => k.sign({ at: polar(C, 109.5, 25, 16.5), rot: 289.5, size: [2.9, 5], text: 'HYMNS\n9\n9\n9', fg: '#fff6de', bg: '#4a3042', border: '#e0a94a', font: 'serif' }));
}

/** He plays everything in C, for cat. */
function organ(k: TrackKit, later: Later): void {
  const [x, z] = C, m = { mat: 'wood' } as const; for (const q of [-1, 1]) { k.box(2.4, 13.4, 1, { ...m, at: [x - 22.8, Y, z + q * 8.2] }); k.ball(0.7, { mat: 'metal', tint: GOLD, at: [x - 22.8, Y + 14, z + q * 8.2], seg: 9 }); } k.box(3.8, 0.4, 5.2, { ...m, at: [x - 20.6, Y + 3, z] }); k.box(1.1, 0.16, 4.6, flat(WHITE, [x - 19.3, Y + 3.4, z])); for (let i = 0; i < 11; i++) if (i % 4 !== 2) k.box(0.62, 0.14, 0.2, flat(INK, [x - 19.5, Y + 3.54, z - 2 + i * 0.4]));
  k.cyl(0.9, 2, { ...m, at: [x - 17, Y, z], sides: 10 }); later.push(() => k.mover('organist', { castShadow: false, solid: false, motion: (t, p, q) => { const a = 0.09 * Math.sin(t * 4.2); p.set(x - 17, Y + 2 + 0.12 * Math.abs(Math.sin(t * 4.2)), z); q.set(Math.sin(a / 2) * 0.7, -0.7071, Math.sin(a / 2) * 0.7, 0.7071); q.normalize(); }, build: () => { H.catFigure(k, '#4a3f5c', { size: 3.6, mood: 'grin', n: 12, collar: WHITE }); for (const s of [-1, 1]) k.tube([[s * 0.8, 1.6, 0.4], [s * 1, 1.5, 1.3], [s * 0.8, 1.6, 2.2]], 0.24, { ...flat('#4a3f5c', [0, 0, 0]), sides: 6, step: 0.8 }); } }));
  later.push(() => k.sign({ at: [x - 21, Y + 5.3, z], rot: [-14, 90, 0], size: [3.6, 2.2], text: 'TOCCATA IN C\nFOR CAT', fg: INK, bg: '#fffaf0', font: 'serif' }));
}

/** Sins are heard between five to twelve and four to twelve. */
function confessional(k: TrackKit, later: Later): void {
  k.group({ at: polar(C, 302, 22.8, Y), rot: 122 }, () => { const m = { mat: 'wood' } as const; k.box(7.6, 0.5, 3.2, { ...m, at: [0, 0, 0] }); k.box(7.4, 8, 0.4, { ...m, at: [0, 0.4, -1.3] }); for (const x of [-3.5, -1.25, 1.25, 3.5]) k.box(0.5, 8, 2.8, { ...m, at: [x, 0.4, 0] }); k.box(8.2, 0.7, 3.5, { ...m, at: [0, 8.3, 0] }); k.extrude([[-4, 0], [4, 0], [0, 1.9]], 3, { ...m, at: [0, 9, 0] }); k.box(0.24, 2.2, 0.24, { mat: 'metal', tint: GOLD, at: [0, 10.6, 0] }); for (const [y, w] of [[12.2, 1.4], [11.7, 1.1]]) k.box(w, 0.2, 0.2, { mat: 'metal', tint: GOLD, at: [0, y, 0] });
    k.box(2.1, 3.2, 0.3, { ...m, at: [0, 0.5, 1.1] }); k.group({ at: [0, 2.6, -0.2] }, () => { H.catFigure(k, '#fff3e2', { size: 3.2, mood: 'sleep', n: 12, collar: WHITE }); k.lathe([[0.72, 0], [0.8, 0.5], [0, 0.6]], { ...flat(INK, [0, 3.05, 0]), sides: 10 }); }); });
  later.push(() => k.group({ at: polar(C, 302, 22.8, Y), rot: 122 }, () => { for (const x of [-2.38, 2.38]) k.cloth([x - 1.05, 8.2, 1.1], [x + 1.05, 8.2, 1.1], [x + 1.05, 0.9, 1.1], [x - 1.05, 0.9, 1.1], { mat: 'linen', tint: '#a8323e', folds: 4, wave: 0.16, seg: 6 }); })); // cloth sways from its own top, not from that of the whole church
  const at = polar(C, 302, 22.8, 0), f = [Math.sin(122 * RAD), Math.cos(122 * RAD)]; later.push(() => k.sign({ at: [at[0] + f[0] * 1.86, Y + 8.66, at[2] + f[1] * 1.86], rot: 122, size: [7.4, 0.95], text: 'CONFESSIONS 11:55 TO 11:56', fg: '#ffe9b0', bg: '#4a3042', font: 'serif' }));
  // one candle for every sock that did not come back
  k.group({ at: polar(C, 356, 23, Y), rot: 176 }, () => { for (let r = 0; r < 3; r++) { k.box(4.6, 0.2, 0.7, { mat: 'metal', tint: GOLD, at: [0, 1.6 + r * 0.8, -r * 0.6] }); for (let i = 0; i < 6; i++) { if ((i * 5 + r) % 7 === 0) continue; k.cyl(0.15, 0.6, { ...flat('#fff6e2', [-1.9 + i * 0.76, 1.8 + r * 0.8, -r * 0.6]), sides: 5 }); k.ball(0.14, { mat: 'lamp', at: [-1.9 + i * 0.76, 2.55 + r * 0.8, -r * 0.6], seg: 5, scale: [0.8, 1.7, 0.8] }); } } for (const x of [-2.1, 2.1]) k.box(0.2, 3.4, 0.2, { mat: 'metal', tint: GOLD, at: [x, 0, -0.6] });
    k.box(0.6, 1.5, 0.22, flat(RED, [2.5, 1.2, 0.2])); k.box(1.1, 0.55, 0.22, flat(RED, [2.75, 0.9, 0.2])); k.box(0.64, 0.24, 0.26, flat(WHITE, [2.5, 2.4, 0.2])); }); later.push(() => k.sign({ at: [polar(C, 356, 23.4, 0)[0], Y + 5, polar(C, 356, 23.4, 0)[2]], rot: 176, size: [5, 1.3], text: 'FOR LOST SOCKS', fg: '#ffe9b0', bg: '#4a3042', font: 'serif' }));
}

/** Every riser of the stairs in painted tiles, four patterns by turns. Seen from below the whole flight is a carpet of them. */
function tiles(k: TrackKit): void {
  k.mat('majolica', { color: '#ffffff', scale: 1, spec: 0.3, glsl: `float row = floor(uv.y / 10. + .01), v = (uv.y - row * 10.) / .7, u = uv.x / .7, k0 = mod(row, 4.); vec2 c = vec2(fract(u) - .5, v - .5); vec3 w = vec3(.985, .96, .90), b = vec3(.14, .34, .74), y = vec3(1., .74, .18), t = vec3(.90, .36, .20), g = vec3(.20, .58, .46), o = w;
if (k0 < .5) { float d = abs(c.x) + abs(c.y); o = d < .20 ? y : d < .44 ? w : b; } else if (k0 < 1.5) { float s = .5 + .26 * sin(u * 3.1416); o = v < s - .1 ? b : v < s + .05 ? w : v < s + .16 ? y : w; if (length(vec2(fract(u * .5 + .25) - .5, (v - .80) * .5)) < .055) o = t; } else if (k0 < 2.5) { float r = length(vec2(c.x, v)); o = r < .16 ? y : r < .32 ? t : r < .40 ? w : r < .49 ? t : w; if (length(vec2(fract(u + .5) - .5, v - 1.)) < .26) o = g; } else { vec2 q = vec2(abs(c.x), c.y); o = g; if (length((q - vec2(0., -.14)) / vec2(.26, .19)) < 1. || length((q - vec2(.10, .22)) / vec2(.075, .11)) < 1. || length((q - vec2(.29, .08)) / vec2(.07, .10)) < 1.) o = w; }
albedo = mix(o, w * .86, smoothstep(.47, .49, abs(c.x)) * .7) * (.95 + .08 * hash21(vec2(floor(u), row)));` });
  k.group({ at: [92, 8, 38], rot: 270 }, () => { const h = 12 / 17, d = 42 / 17; for (let i = 0; i < 17; i++) { const y = h * i - 0.353, z = d * i - 0.03; k.quad([8, Math.max(-0.1, y), z], [-8, Math.max(-0.1, y), z], [-8, y + h, z], [8, y + h, z], { mat: 'majolica', uvAt: [0, i * 10 + (i ? 0 : 0.25)] }); } });
  k.group({ at: [(GAP[0] + GAP[1]) / 2, 0, 0] }, () => { const h = 8 / 12, d = 17 / 12, w = (GAP[1] - GAP[0]) / 2; for (let i = 0; i < 12; i++) { const y = h * i - Math.max(h / 2, h - 0.35), z = d * i - 0.03; k.quad([w, Math.max(0, y), z], [-w, Math.max(0, y), z], [-w, y + h, z], [w, y + h, z], { mat: 'majolica', uvAt: [0, i * 10 + (i ? 0 : 0.3)] }); } });
}
