// Cardboard Kingdom, the set: paints and papers, small helpers every place uses, the craft table, the painted paper sky, and the bedroom around it all.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Frame } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { BEAM, BELLY, CAVE, GULLET, PAVE, RIBBON, ROAD, RULER_WOOD, SEA, SKRATCH, SKY, SPIRAL, WALLPAPER, WINDOWS } from './cardboard_paint.ts';

export const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);
const q1 = new Quaternion();

// poster paints
export const KRAFT = '#d8a76a', CREAM = '#fff4dc', RED = '#e8483c', ORANGE = '#f58a32', YELLOW = '#fcd04a', GREEN = '#58b368', LEAF = '#8fc46a', TEAL = '#2fa7a0', BLUE = '#3d8fdc', NAVY = '#2d4a86', PURPLE = '#8e68c8', PINK = '#f590b4', BROWN = '#8a5a34', INK = '#33291f', GREY = '#b9b4ac', WHITE = '#fffdf6';

export const RAD = Math.PI / 180;
export type Pt = { p: V3; w?: number; bank?: number; up?: V3 };

/** Points along a bend. Yaw in degrees (0 = +z, 90 = +x): turns right when `to` is smaller than `from`. */
export function arc(cx: number, cz: number, r: number, from: number, to: number, y0: number, y1: number, w: number, n = 6): Pt[] {
  const q = to < from ? 1 : -1; return Array.from({ length: n + 1 }, (_, i) => { const t = (from + ((to - from) * i) / n) * RAD; return { p: [cx + q * r * Math.cos(t), y0 + ((y1 - y0) * i) / n, cz - q * r * Math.sin(t)], w }; });
}
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const sat = (x: number): number => Math.min(1, Math.max(0, x));
export const ease = (x: number): number => { const t = sat(x); return t * t * (3 - 2 * t); };

/** Thick poster paint, stirred. Redrawn twelve times a second like everything else on the set. */
const PAINT = /* glsl */ `
float t = floor(time*12.)/12.; vec2 p = wpos.xz*.11; vec2 q = vec2(fbm(p + vec2(0., t*.10)), fbm(p + vec2(5.2, -t*.08))); float m = fbm(p + q*2.6 + vec2(t*.05, 0.));
float l = abs(fract(m*5.) - .5); albedo = mix(albedo, albedo*1.55 + .05, smoothstep(.34, .5, l)*.8); albedo = mix(albedo, vec3(.93,.97,1.), smoothstep(.62, .72, m)*.55); albedo *= .85 + .3*q.x;`;
/** Lava, as far as anybody of six knows: red and orange, with yellow where it bubbles. */
const LAVA = /* glsl */ `
float t = floor(time*12.)/12.; vec2 p = wpos.xz*.085; vec2 q = vec2(fbm(p + vec2(0., t*.07)), fbm(p + vec2(5.2, -t*.06))); float m = fbm(p + q*2.4 + vec2(t*.04, 0.));
albedo = mix(vec3(.72,.045,.02), vec3(.93,.20,.03), smoothstep(.32, .6, m))*(.9 + .2*noise(vec2(uv.x*2.2 + uv.y, uv.y*.3))); float l = abs(fract(m*4.5) - .5); albedo = mix(albedo, vec3(1.,.55,.05), smoothstep(.33, .44, l)); albedo = mix(albedo, vec3(1.,.86,.30), smoothstep(.45, .49, l));`;
/** Kitchen foil, crumpled and smoothed out again. */
const FOIL = /* glsl */ `
vec2 p = uv*.55; vec2 g = floor(p), f = fract(p); float d1 = 9.; vec2 id = vec2(0.); for(int x=-1;x<2;x++) for(int y=-1;y<2;y++){ vec2 o = vec2(x,y), r = o + hash22(g + o) - f; float d = dot(r,r); if(d < d1){ d1 = d; id = g + o; } }
float h = hash21(id); albedo = mix(vec3(.42,.46,.54), vec3(1.,1.,.98), smoothstep(.1, .95, fract(h*7. + dot(n, vec3(1.7,2.3,1.1)))));`;

/** The cup in the gap: red wedges that meet at its (missing) bottom. */
const CUP = /* glsl */ `float a = atan(wpos.z - 132., wpos.y - 13.)/6.28318*16.; albedo = mix(albedo, vec3(.80,.045,.035), smoothstep(-.04, .04, abs(fract(a) - .5) - .25));`;
/** Castle walls: a few bricks drawn in felt pen, the rest left to the imagination. */
const BRICKS = /* glsl */ `if(abs(n.y) < .6){ vec2 b = (uv + (vec2(noise(uv*.8), noise(uv*.8 + 5.)) - .5)*.35)/vec2(3.4, 1.8); b.x += .5*mod(floor(b.y), 2.); vec2 id = floor(b), f = (fract(b) - .5)*vec2(3.4, 1.8); float on = step(.52, hash21(id + 2.7)); vec2 q = abs(f) - vec2(1.35, .62); float d = max(q.x, q.y); albedo = mix(albedo, albedo*.86, on*step(d, 0.)*step(.5, hash21(id))); albedo = mix(albedo, vec3(.16,.08,.12), on*(1. - smoothstep(.05, .12, abs(d)))*.75); }`;
/** Dragon skin: scallops in felt pen, in patches, because there are a lot of scales on a dragon. */
const SCALES = /* glsl */ `if(n.y > -.6){ bool top = n.y > .6; vec2 c = top ? vec2(4.2, 3.) : vec2(3., 2.2), g = (top ? uv : uv.yx)/c + (vec2(noise(uv*.5), noise(uv*.5 + 7.)) - .5)*.25; g.x += .5*mod(floor(g.y), 2.); vec2 id = floor(g), f = (fract(g) - vec2(.5, 1.))*c; float on = step(.40, noise(id*.31 + 3.)); float R = top ? 2.2 : 1.55, l = length(f*vec2(1., 1.1)), d = abs(l - R); albedo = mix(albedo, albedo*(top ? vec3(1.16, 1.12, .8) : vec3(.82)), on*step(l, R)*step(.6, hash21(id))); albedo = mix(albedo, vec3(.05,.16,.10), on*(1. - smoothstep(.06, .14, d))*(top ? .5 : .8)); }`;
/** A washing-up sponge has holes. */
const PORES = /* glsl */ `vec2 g = uv*.9, i = floor(g), f = fract(g) - .5; float h = hash21(i); vec2 o = (hash22(i) - .5)*.5; float d = length(f - o) - .12 - .2*h; albedo = mix(albedo, albedo*vec3(.72,.60,.42), step(d, 0.)*step(.25, h));`;
/** The one thing here that is not craft: hair. */
const HAIR = /* glsl */ `albedo *= .88 + .24*noise(vec2(uv.x*2.4 + noise(uv*.3)*3., uv.y*.32));`;
/** Baker's twine: red and white, so a wire you can run on never looks like one that only holds something up. */
const TWINE = /* glsl */ `albedo = mix(albedo, vec3(.80,.05,.05), step(.5, fract(uv.y*.9 + uv.x*.9)));`;
/** The ground is a cutting mat: centimetres, inches, the slanted guides, and where the knife slipped. */
const MATGRID = /* glsl */ `
vec2 p = wpos.xz + 1.; float aa = max(length(fwidth(p)), .001); vec2 a = abs(fract(p/6. - .5) - .5)*6., b = abs(fract(p/30. - .5) - .5)*30.;
float fine = (1. - smoothstep(.05, .05 + max(.09, aa), min(a.x, a.y)))*(1. - smoothstep(.12, .7, aa)), bold = 1. - smoothstep(.16, .16 + max(.1, aa), min(b.x, b.y));
float s1 = abs(fract((p.x + p.y)/120. - .5) - .5)*84.85, s2 = abs(fract((p.x*1.732 - p.y)/240. - .5) - .5)*120.; float slant = 1. - smoothstep(.1, .1 + max(.1, aa), min(s1, s2));
vec2 c = p/19., id = floor(c), f = (fract(c) - .5)*19.; float t = hash21(id)*6.283; vec2 r = vec2(f.x*cos(t) + f.y*sin(t), f.y*cos(t) - f.x*sin(t)); float cut = step(.45, hash21(id + 7.))*step(abs(r.x), 2. + 5.*hash21(id + 3.))*(1. - smoothstep(.03, .1 + aa, abs(r.y + .02*r.x*r.x)));
albedo *= .9 + .2*noise(p*.07); albedo = mix(albedo, vec3(.60,.86,.76), max(max(fine*.42, bold*.75), slant*.4)); albedo = mix(albedo, albedo*.55, cut*.8);`;

export function setMats(k: TrackKit): void {
  // card and paper. `road` is the lightest, warmest thing around: whatever is kraft with a taped edge can be raced on
  k.mat('card', { tex: 'cardboard', color: KRAFT, color2: '#9a6a3a' }); k.mat('cardPlain', { tex: 'cardboard', color: '#d3a166' }); k.mat('road', { tex: 'cardboard', color: '#efcb92', scale: 12, glsl: ROAD }); k.mat('flute', { tex: 'cardboard', color: '#b98550', scale: 2.2 });
  k.mat('paint', { color: WHITE, foot: 'paper' }); k.mat('paper', { tex: 'paper', color: WHITE }); k.mat('sheet', { tex: 'paper', color: WHITE, double: true }); k.mat('ground', { color: '#2f8a78', glsl: MATGRID, surf: 'rough', foot: 'cloth' }); k.mat('lawn', { tex: 'crayon', color: '#7cba4e', color2: '#a9d676', scale: 11, surf: 'rough' }); k.mat('cotton', { color: '#ffffff', ink: 0.35, foot: 'cloth' }); k.mat('pave', { tex: 'cardboard', color: '#b3a598', scale: 6, glsl: PAVE }); k.mat('match', { tex: 'crayon', color: '#e8483c', color2: '#f47a5e', scale: 7 }); k.mat('news', { tex: 'newspaper', color: '#efe9da', color2: '#4a4742' }); k.mat('sheetnews', { tex: 'newspaper', color: '#efe9da', color2: '#4a4742', double: true });
  k.mat('house', { color: WHITE, foot: 'paper', glsl: WINDOWS }); k.mat('stone', { color: WHITE, glsl: BRICKS, foot: 'paper' }); k.mat('ribbon', { tex: 'fabric', color: '#d8433a', color2: '#ef7a5c', scale: 5, glsl: RIBBON }); k.mat('gutter', { tex: 'cardboard', color: '#c08a52', scale: 6, double: true }); k.mat('tape', { color: '#f3e2b4', foot: 'paper', ink: 0.5 }); k.mat('page', { tex: 'notebook', color: '#fffaf0', color2: '#a9cbe6', color3: '#f0a0a0', scale: 14 }); k.mat('gift', { tex: 'giftwrap', color: '#d8433a', color2: '#fff1c4', color3: '#5fae6c' });
  k.mat('tube', { color: '#d9ab70', foot: 'paper', glsl: CAVE, surf: 'sticky' }); k.mat('skratch', { color: '#ecbb6c', foot: 'paper', glsl: SKRATCH, surf: 'scratch' }); k.mat('sea', { color: '#f0d396', foot: 'paper', glsl: SEA, surf: 'sticky' }); k.mat('roll', { color: '#e6bd84', foot: 'paper', glsl: SPIRAL, surf: 'slick' }); k.mat('cup', { color: WHITE, glsl: CUP, foot: 'paper' }); k.mat('stripes', { tex: 'stripes', color: WHITE, color2: RED, scale: 6 }); k.mat('twine', { color: WHITE, glsl: TWINE, ink: 0.7 });
  k.mat('stick', { tex: 'planks', color: '#f0d3a0', color2: '#d9b67e', scale: 26 }); k.mat('wood', { tex: 'planks', color: '#c98d52', color2: '#8f5a2e', scale: 40 }); k.mat('ruler', { color: '#ffd368', spec: 0.25, foot: 'wood', glsl: RULER_WOOD }); k.mat('tin', { color: '#c9d3dc', spec: 0.7, foot: 'metal' });
  k.mat('river', { color: '#2f86d6', spec: 0.9, glsl: PAINT, surf: 'water' }); k.mat('spill', { color: '#ee5f9c', spec: 0.9, glsl: PAINT, surf: 'water' }); k.mat('lava', { color: '#e2401c', glsl: LAVA, emissive: 0.25, ink: 0.7, surf: 'kill' }); k.mat('foil', { color: '#dfe6ef', spec: 0.8, glsl: FOIL, foot: 'metal' }); k.mat('plastic', { color: WHITE, spec: 0.75, foot: 'metal' });
  k.mat('fur', { color: WHITE, glsl: HAIR, ink: 0.6, foot: 'cloth' }); k.mat('tissue', { color: WHITE, shade: 'glow', emissive: 0.75, double: true }); k.mat('lamp', { color: '#fff0b8', shade: 'glow', emissive: 1.2 });
  k.mat('sky', { color: WHITE, shade: 'unlit', glsl: SKY, ink: 0.4 }); k.mat('sun', { tex: 'crayon', color: '#ffc62e', color2: '#fff0a8', scale: 6 }); k.mat('room', { color: WHITE, ink: 0.25 }); k.mat('wallpaper', { color: '#b7a3cc', glsl: WALLPAPER, ink: 0.15 }); k.mat('quilt', { tex: 'plaid', color: '#7fa8c9', color2: '#f6e7cf', color3: '#e8836f', scale: 60, ink: 0.25 });
  k.mat('scales', { color: '#ffffff', glsl: SCALES, foot: 'paper' }); k.mat('belly', { color: '#6b1f3c', glsl: BELLY, foot: 'paper' }); k.mat('gullet', { color: '#d06c6e', glsl: GULLET, foot: 'paper' }); k.mat('palate', { color: '#c4545e', shade: 'unlit' }); k.mat('tongue', { tex: 'crayon', color: '#f28a80', color2: '#f8aa9c', scale: 8 }); k.mat('sponge', { color: '#ffd95e', glsl: PORES, foot: 'cloth' });
  k.mat('globe', { color: '#e6f6ff', shade: 'glass', alpha: 0.24, ink: 0.6 }); k.mat('beam', { color: '#ffc873', shade: 'holo', alpha: 0.5, ink: 0, double: true, glsl: BEAM });
}

/** Turn that makes local +z point along `f` and +y along `u`. */
export function facing(f: Vector3, u: Vector3): V3 { const z = f.clone().normalize(), x = u.clone().cross(z).normalize(), e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, z.clone().cross(x), z), 'YXZ'); return [e.x / RAD, e.y / RAD, e.z / RAD]; }
/** A place on the inside of a roll of radius `R`: `a` degrees up its right-hand (or, negative, left-hand) wall, up towards the middle. */
export function inRoll(f: Frame, R: number, a: number, lift = 0): { at: V3; rot: V3 } { const s = Math.sin(a * RAD), c = Math.cos(a * RAD), r = R - lift, p = f.pos.clone().addScaledVector(f.right, s * r).addScaledVector(f.up, R - c * r); return { at: [p.x, p.y, p.z], rot: facing(f.tan, f.up.clone().multiplyScalar(c).addScaledVector(f.right, -s)) }; }

type Shape = Prim & { sides?: number; seg?: number; part?: number; squash?: number; round?: number; flat?: boolean; open?: boolean; r2?: number };
/** Untextured poster paint: every colour shares one draw call. */
export const paint = (tint: string, at?: V3, o: Partial<Shape> = {}): Shape => ({ mat: 'paint', tint, at, ...o });
/** A strip of masking tape lying on a flat surface. */
export const tape = (k: TrackKit, at: V3, w: number, l: number, rot: Prim['rot'] = 0, tint?: string): void => { k.box(w, 0.05, l, { mat: 'tape', at, rot, tint, solid: false }); };

/** The edge of a road, drawn along with a blue felt pen: not quite straight, and now and then the pen is lifted. */
export function penned(k: TrackKit, F: Frame[], tint = '#3f74c4', inset = 1.2): void {
  k.deco(() => { for (const s of [-1, 1]) { let from = 0; for (let i = 14; i <= F.length + 13; i += 17) { const part = F.slice(from, Math.min(i, F.length)); if (part.length > 2) k.add(G.sweep(part, (f) => { const x = s * (f.w - inset) + 0.16 * Math.sin(f.s * 0.31 + s) + 0.09 * Math.sin(f.s * 0.97), w = 0.13 + 0.05 * Math.sin(f.s * 0.7 + s); return [[x - w, 0.022], [x + w, 0.022]]; }), paint(tint, [0, 0, 0], { solid: false })); from = i - (i % 2); } } });
}

/** A price sticker: a paper star with something shouted on it, `r` in radius. */
export function sticker(k: TrackKit, at: V3, rot: Prim['rot'], r: number, text: string, tint = YELLOW, fg = RED): void {
  k.group({ at, rot }, () => { k.extrude(Array.from({ length: 28 }, (_, i): [number, number] => { const t = (i / 28) * Math.PI * 2, d = i & 1 ? r * 0.81 : r; return [Math.cos(t) * d, Math.sin(t) * d]; }), 0.2, paint(tint, [0, 0, 0], { solid: false })); k.sign({ at: [0, 0, 0.16], size: [r * 1.4, r * 0.86], text, font: 'display', fg }); });
}
/** Every good box says which way up it goes. It was right when it was printed. */
export function wayUp(k: TrackKit, at: V3, yaw: number, roll: number, s = 6): void { k.sign({ at, rot: [0, yaw, roll], size: [s * 1.1, s], text: 'THIS WAY UP', icon: 'arrowU', font: 'hand', fg: INK, bg: CREAM, border: INK }); }

/** Turn that makes local +y point along `d`. */
export const lean = (d: Vector3): V3 => facing(d.x * d.x + d.z * d.z > 1e-6 ? new Vector3(-d.x * d.y, d.x * d.x + d.z * d.z, -d.z * d.y) : Z, d);
/** Wax crayon in its paper sleeve, lying along yaw. */
export function crayon(k: TrackKit, at: V3, yaw: number, tint: string, s = 1): void {
  k.group({ at: [at[0], at[1] + 0.95 * s, at[2]], rot: [90, yaw, 0], scale: s }, () => { k.lathe([[0, 0], [0.95, 0], [0.95, 9.4], [0.55, 10], [0.4, 11.6], [0, 11.8]], paint(tint, [0, 0, 0], { sides: 11 })); k.cyl(1, 7, paint(CREAM, [0, 1.2, 0], { sides: 11 })); for (const y of [1.6, 7]) k.cyl(1.03, 0.5, paint(tint, [0, y, 0], { sides: 11 })); });
}
/** A lolly stick, or anything else that is long and thin, from `a` to `b`. */
export function strut(k: TrackKit, a: V3, b: V3, w = 0.9, t = 0.4, o: Partial<Prim> = {}): void { const d = new Vector3(...b).sub(new Vector3(...a)); k.box(w, d.length(), t, { mat: 'stick', at: a, rot: lean(d), solid: false, ...o }); }
/** Stop-motion way to change a shape: several versions of it take turns, `at(t)` says whose turn it is. */
export function takes(k: TrackKit, name: string, n: number, at: (t: number) => number, build: (i: number) => void): void { for (let i = 0; i < n; i++) k.mover(`${name}${i}`, { solid: false, motion: (t, p) => { p.set(0, at(t) === i ? 0 : -900, 0); }, build: () => build(i) }); }

/** A skittle that would rather be somewhere else. */
export function pin(k: TrackKit): void { k.lathe([[0, 0], [0.52, 0], [0.74, 0.8], [0.66, 1.35], [0.36, 1.95], [0.44, 2.4], [0.36, 2.8], [0, 2.95]], paint('#fffaf0', [0, 0, 0], { sides: 12 })); k.cyl(0.42, 0.2, paint(RED, [0, 1.84, 0], { sides: 12 })); for (const s of [-1, 1]) { k.ball(0.15, paint(INK, [s * 0.17, 2.46, 0.38], { seg: 6 })); } k.box(0.3, 0.07, 0.08, paint(INK, [0, 2.16, 0.38])); }

/** Trees for a park on a table: folded card, crumpled tissue, and a pompom on a cocktail stick. */
export function tree(k: TrackKit, x: number, z: number, s = 1, kind = Math.abs(Math.round(x * 3 + z)) % 3, y = -0.35): void {
  k.prop('fir', () => { k.cyl(0.8, 2.4, { mat: 'cardPlain', sides: 8 }); for (const [h, r, l] of [[1.8, 3.6, 5], [4.6, 2.8, 4.4], [7.2, 1.9, 3.8]]) k.cyl(r, l, { mat: 'paint', tint: h > 5 ? '#6cc06a' : h > 3 ? '#55ac5b' : '#43964f', at: [0, h, 0], r2: 0, sides: 6, flat: true }); });
  k.prop('crumple', () => { k.cyl(0.9, 5, { mat: 'cardPlain', sides: 8 }); for (const [a, b, c, r] of [[0, 6.6, 0, 3.1], [1.7, 5.6, 0.8, 2], [-1.6, 5.9, -0.7, 2.1]]) k.add(G.sphere(r, { seg: 7 }), { mat: 'paint', tint: '#9ccc52', at: [a, b, c] }); });
  k.prop('pompom', () => { k.cyl(0.35, 5, { mat: 'stick', sides: 6 }); k.ball(2.7, { mat: 'cotton', tint: '#f59ab8', at: [0, 6.6, 0], seg: 9 }); });
  k.place(['fir', 'crumple', 'pompom'][kind], { at: [x, y, z], rot: (x * 37 + z * 11) % 360, scale: s });
}

// ------------------------------------------------------------------------------------------------------ the set

/** How far the city goes: x east .. west, z south .. north. */
export const SET = { x0: -262, x1: 46, z0: -134, z1: 184, sky: 66 };
/** Where the rocket goes through the painted sky (z = SET.z0). */
export const HOLE: V3 = [-112, 50.5, SET.z0];

export function table(k: TrackKit): void {
  const { x0, x1, z0, z1 } = SET, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  k.box(x1 - x0 + 40, 1.4, z1 - z0 + 40, { mat: 'ground', at: [cx, -1.8, cz], round: 0.5 });
  k.box(620, 5, 520, { mat: 'wood', at: [-60, -6.9, 92], surf: 'rough' });
}

/** A patch of coloured paper or felt lying on the mat: the outline is smoothed. */
export function patch(k: TrackKit, pts: [number, number][], mat = 'lawn', o: Partial<Prim> = {}): void {
  const rim = G.curve(pts.map(([x, z]) => ({ p: [x, 0, z] as V3 })), { closed: true, step: 4 }).map((f): [number, number] => [f.pos.x, -f.pos.z]);
  k.extrude(rim, 0.12, { mat, at: [0, -0.35, 0], rot: [-90, 0, 0], solid: false, ...o });
}

/** Painted paper on three and a half sides, taped together. Its south side is seen from behind as well, and the rocket has been through it. */
export function paperSky(k: TrackKit): void {
  const { x0, x1, z0, z1, sky: H } = SET;
  for (const [a, b] of [[[x1, z0 + 30], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]] as [[number, number], [number, number]][]) k.wall(a, b, { mat: 'sky', h: H, t: 0.6, surf: 'slick', world: false });
  // the torn one: star-shaped, edges curling away from the bang
  const E = -42, [hx, hy] = HOLE, tear = Array.from({ length: 22 }, (_, i): [number, number] => { const t = (i / 22) * Math.PI * 2, r = i & 1 ? 9.4 + ((i * 7) % 5) * 0.35 : 13 + ((i * 5) % 7) * 0.55; return [hx + Math.cos(t) * r, hy + Math.sin(t) * r * 0.95]; }), rim: [number, number][] = [[x0, -0.4], [E, -0.4], [E, H], [x0, H]];
  k.extrude(rim, 0.3, { mat: 'sky', at: [0, 0, z0 + 0.2], surf: 'slick', holes: [tear] }); k.extrude(rim, 0.4, { mat: 'card', at: [0, 0, z0 - 0.2], solid: false, holes: [tear] });
  for (let i = 1; i < 22; i += 2) { const p = tear[i], a = tear[i - 1], b = tear[(i + 1) % 22], t = (i / 22) * Math.PI * 2; k.quad([a[0], a[1], z0 - 0.3], [p[0], p[1], z0 - 0.3], [b[0], b[1], z0 - 0.3], [hx + Math.cos(t) * (11 + 8 * sat(Math.cos(t) * 1.6)), hy + Math.sin(t) * 10.5, z0 - 6.5 - (i % 4)], { mat: 'sheet', solid: false }); }
  k.deco(() => { // laths, tape and a note to self on the back
    for (let x = x0 + 31; x < E; x += 34) k.box(2.2, H - 2, 0.9, { mat: 'stick', at: [x, 0, z0 - 0.85] }); k.box(E - x0 - 8, 2, 0.7, { mat: 'stick', at: [(x0 + E) / 2, 16, z0 - 1.6] }); for (const [a, b, t] of [[x0 + 4, hx - 15, -1.5], [hx + 15, E - 4, 2]]) k.box(b - a, 2, 0.7, { mat: 'stick', at: [(a + b) / 2, 60, z0 - 1.6], rot: [0, 0, t] });
    for (let x = x0 + 14; x < E; x += 34) for (const s of [-1, 1]) k.box(1.8, 0.1, 11, { mat: 'tape', at: [x, 34, z0 - 0.45], rot: [90, 0, s * 40] });
  });
  k.sign({ at: [-66, 53, z0 - 0.5], rot: 180, size: [34, 10], text: 'SKY\n(bak side)', font: 'hand', fg: '#4a3626' });
}

/** Garden canes lie across the walls; everything that flies hangs from them on a thread. */
export const CANES = [-98, -20, 58, 136];
const thread = (k: TrackKit, x: number, y0: number, z: number): void => { k.cyl(0.07, SET.sky + 0.6 - y0, { mat: 'paint', tint: '#fff6e6', at: [x, y0, z], sides: 4, solid: false }); };
export function hangings(k: TrackKit): void {
  const { x0, x1, sky } = SET;
  k.deco(() => { for (const z of CANES) k.add(G.tube([[x0 - 7, sky + 0.9, z + 2], [-108, sky + 1.1, z], [x1 + 8, sky + 0.8, z - 2]], 0.75, { sides: 7, step: 60 }), { mat: 'stick' }); });
  k.prop('cloud', () => { for (const [x, y, z, r] of [[0, 0, 0, 5.4], [6.4, -0.6, 0.6, 4.2], [-6.2, -0.9, -0.4, 4.4], [2.6, 3, -0.8, 3.8], [-3.2, 2.6, 0.9, 3.4], [11, -1.6, 0, 2.6], [-10.8, -1.7, 0.4, 2.7]]) k.ball(r, { mat: 'cotton', at: [x, y, z], seg: 9, squash: 0.82 }); });
  for (const [x, y, z, s, r] of [[-30, 49, -20, 1, 12], [28, 45, 58, 0.8, -20], [-84, 52, 58, 1.15, 30], [-150, 47, 58, 0.9, -8], [-228, 50, 58, 1.1, 60], [-176, 52, -20, 1.2, 15], [-236, 46, -20, 0.9, 80], [-60, 46, -98, 0.8, 5], [-196, 50, -98, 1.1, -12], [-110, 47, 136, 1.1, 10], [-190, 52, 136, 1.2, 35], [20, 50, 136, 1, -15]]) { k.place('cloud', { at: [x, y, z], rot: r, scale: s }); thread(k, x, y + 5 * s, z); }
  // the sun: crayon on card, and very pleased with itself
  k.mover('sun', { solid: false, motion: (t, p, q) => { p.set(-46, 66, 136); q.setFromAxisAngle(Y, 0.25 * Math.sin(t * 0.7)).multiply(q1.setFromAxisAngle(Z, 0.06 * Math.sin(t * 1.1))); }, build: () => {
    k.cyl(0.07, 8, paint('#fff6e6', [0, -8, 0], { sides: 4 })); k.cyl(8.6, 0.7, { mat: 'sun', at: [0, -17, 0.35], rot: [90, 0, 0], sides: 28 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * 360; k.extrude([[-1.7, 9.2], [1.7, 9.2], [0, i & 1 ? 13.6 : 15.4]], 0.5, { mat: 'sun', at: [0, -17, 0], rot: [0, 0, a] }); }
    for (const s of [-1, 1]) { k.ball(1.15, paint(INK, [s * 2.9, -15.6, -0.5], { seg: 8, squash: 1.4 })); k.cyl(1.5, 0.2, paint(PINK, [s * 5, -18.6, -0.35], { rot: [90, 0, 0], sides: 12 })); } k.add(G.tube([[-3.6, -17.6, -0.5], [-2, -19.6, -0.5], [0, -20.3, -0.5], [2, -19.6, -0.5], [3.6, -17.6, -0.5]], 0.32, { sides: 5 }), { mat: 'paint', tint: INK });
  } });
}
