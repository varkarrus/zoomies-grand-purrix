// WASHDAY HEIGHTS, part 7: trimmings. Fish that swim along the walls the way the race goes, bougainvillea, pots that are cats, doors, sills, lamps, pines. Nothing in here is solid.
import type { Hex, V3 } from '../../core/types.ts';
import { Rng } from '../../core/rng.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, CLAY, CREAM, GOLD, GREEN, INK, IRON, RAD, RED, ROSE, SKY, WHITE, YELLOW, arch, flat, type XZ } from './washday_town.ts';

export const MAGENTA: Hex = '#ee4a9c', COBALT: Hex = '#2a5cc0', LILAC: Hex = '#a98be0';
/** A place round C: azimuth in degrees (0 = +z, 90 = +x), radius, height. */
export const polar = (C: XZ, az: number, r: number, y: number): V3 => [C[0] + Math.sin(az * RAD) * r, y, C[1] + Math.cos(az * RAD) * r];

const SWIM = `float s = abs(uv.x), y = uv.y, L = 8.5, m = s - time * 5., c = floor(m / L), r = hash21(vec2(mod(c, 97.), 7.));
vec2 p = vec2(m - (c + .5) * L, y - .97 - .12 * sin(m * .8 + r * 6.)); p.y += .13 * sin(time * 9. + r * 20.) * smoothstep(.4, -2.4, p.x);
vec2 t = vec2(s, y + .02) / .95, g = abs(fract(t) - .5); vec3 tile = vec3(.955, .975, 1.) * (.95 + .07 * hash21(floor(t))); tile = mix(tile, vec3(.70, .82, .92), smoothstep(.45, .48, max(g.x, g.y)));
float wave = max(smoothstep(.08, .04, abs(y - .2 - .08 * sin(s * 2.2))), smoothstep(.07, .04, abs(y - 1.74))); vec3 dye = r > .8 ? vec3(.93, .40, .12) : r > .62 ? vec3(.95, .30, .52) : vec3(.09, .30, .70);
float tail = p.x < -1. && p.x > -2.45 + .5 * (1. - abs(p.y) / .75) ? abs(p.y) - (-.75 - p.x) * .5 : 1., f = max(smoothstep(1.04, .96, length(p / vec2(1.6, .58))), smoothstep(.04, -.04, tail));
float sc = (p.x - .7 * p.y * p.y) / .56; dye = mix(dye, vec3(1.), .32 * smoothstep(.13, .06, abs(fract(sc) - .5) * .56) * step(sc, .5) * step(-2., sc)); f *= 1. - smoothstep(.17, .12, length(p - vec2(1.02, .13))); f *= 1. - .9 * smoothstep(.09, .04, abs(length(p - vec2(1.35, 0.)) - .82)) * step(abs(p.y), .36) * step(p.x, .8);
if (r < .1) { float spine = smoothstep(.1, .05, abs(p.y)) * step(-1.6, p.x) * step(p.x, .9), ribs = smoothstep(.22, .14, abs(fract(p.x * 1.9) - .5)) * step(abs(p.y), .46 - .16 * abs(p.x + .2)) * step(-1.1, p.x) * step(p.x, .6), head = smoothstep(.5, .44, length((p - vec2(1.15, 0.)) * vec2(1., 1.15))) * (1. - smoothstep(.16, .11, length(p - vec2(1.22, .1)))); f = max(max(spine, ribs), max(head, smoothstep(.04, -.04, tail))); }
albedo = mix(mix(tile, vec3(.20, .46, .80), wave * .85), dye, f);`;

/** Soap: small round bubbles next to and on top of each other, some of them pink. */
const SUDS = `vec2 g = uv * 1.7; float d = 9.; vec2 id = vec2(0.);
for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 c = floor(g) + vec2(float(i), float(j)), o = c + .5 + .7 * (vec2(hash21(c), hash21(c + 17.)) - .5); float e = length(g - o) / (.42 + .3 * hash21(c + 5.)); if (e < d) { d = e; id = c; } }
vec3 film = hash21(id + 3.) > .62 ? vec3(1., .80, .93) : vec3(.68, .88, 1.); albedo = mix(vec3(1.), film, .25 + .75 * smoothstep(.55, .86, d)); albedo = mix(albedo, vec3(1.), smoothstep(.92, 1., d));`;

export function trims(k: TrackKit): void {
  k.mat('suds', { color: '#ffffff', scale: 1, ink: 0, spec: 0.5, glsl: SUDS });
  k.mat('frieze', { color: '#ffffff', scale: 1, spec: 0.3, glsl: SWIM });
  k.mat('boug', { tex: 'hedge', color: '#f4559f', color2: '#b8246f', color3: '#ffd9ec', scale: 5 }); k.mat('leafy', { tex: 'hedge', color: '#6fb455', color2: '#35784a', scale: 5 });
  const rough = (r: number, seg = 7): G.Shape => H.warp(G.sphere(r, { seg }), (x, y, z) => { const f = 1 + 0.17 * Math.sin(x * 4.1 + y * 2.3) * Math.cos(z * 3.7 - y * 1.9) + 0.08 * Math.sin(y * 7 + z * 5); return [x * f, y * f, z * f]; });
  const blobs = (list: number[][]): void => { for (const [x, y, z, r, g = 0, sy = 0.85] of list) k.add(rough(r, r < 1.2 ? 6 : 7), { mat: g ? 'leafy' : 'boug', at: [x, y, z], rot: [x * 50, z * 70, 0], scale: [1.12, sy, 0.9] }); };
  // loose petals all over it, or it looks like grapes: n of them round the blobs of the list
  const petals = (list: number[][], n: number, seed: string): void => { const q = new Rng(seed); for (let i = 0; i < n; i++) { const [x, y, z, r] = list[i % list.length], a = q.range(-1.9, 1.9), e = q.range(-0.7, 1.2), R = r * q.range(0.95, 1.2), s = q.range(0.3, 0.52); k.group({ at: [x + Math.sin(a) * Math.cos(e) * R * 1.1, y + Math.sin(e) * R * 0.9, z + Math.cos(a) * Math.cos(e) * R * 0.9], rot: [q.range(-70, 40), a * 57 + q.range(-40, 40), q.range(0, 90)] }, () => k.quad([0, -s, 0], [s * 0.8, 0, 0.1], [0, s * 1.25, 0], [-s * 0.8, 0, 0.1], { mat: 'feather', tint: i % 9 === 4 ? '#7fbf5a' : (['#ff62ab', '#e23a92', '#ff8cc4', '#c42a86'] as const)[i % 4] })); } };
  const bunch = (list: number[][], n: number, seed: string): void => { blobs(list); petals(list.filter((b) => !b[4]), n, seed); };
  // hangs over the edge of a wall: y 0 = the top of it, z 0 = its face
  k.prop('boug over', () => { bunch([[-2.2, 0.4, 0.2, 1.7], [0.7, 0.7, 0.1, 2], [2.9, 0.1, 0.2, 1.1, 1], [-3.6, -0.3, 0.3, 0.8, 1], [-1.2, -1.5, 0.4, 1.5], [1.7, -1.1, 0.4, 1.3], [-0.1, -3, 0.4, 0.95]], 34, 'over'); petals([[-1.6, -3.5, 0.2, 0.5], [0, -4.4, 0.2, 0.5], [1.9, -3, 0.2, 0.4]], 9, 'trail'); });
  // stands on the ground
  k.prop('boug bush', () => { bunch([[0, 1.3, 0, 1.9], [-1.7, 0.9, 0.4, 1.3], [1.7, 1, 0.3, 1.4], [0.2, 2.5, -0.2, 1.3], [-0.9, 0.5, 1.1, 0.8, 1], [1.3, 0.5, 1.2, 0.8, 1]], 28, 'bush'); });
  // climbs out of a pot and over a doorway: 7 wide, 8 high
  k.prop('boug arch', () => { k.cyl(0.9, 1.3, { ...flat(CLAY, [-3.4, 0, 0.6]), r2: 1.15, sides: 10 }); k.tube([[-3.4, 1, 0.5], [-3.7, 3.4, 0.4], [-3.2, 6, 0.3], [-1.6, 7.6, 0.3]], 0.22, { mat: 'bark', sides: 5, step: 1.6 }); bunch([[-3.6, 4.6, 0.3, 1.1], [-3.2, 6.6, 0.3, 1.4], [-1.1, 7.8, 0.3, 1.6], [1.3, 7.8, 0.3, 1.4], [3, 6.9, 0.3, 1.05], [-3.8, 3.1, 0.4, 0.7, 1], [3.7, 5.7, 0.3, 0.6, 1]], 34, 'arch'); });
  const flower = (r: number): G.Shape => { const s = G.shape(), c = G.vert(s, 0, 0, 0.12, 0, 0, 1, 0, 0); for (let i = 0; i <= 10; i++) { const a = i * 0.6283, q = i % 2 ? r * 0.6 : r; G.vert(s, Math.sin(a) * q, Math.cos(a) * q, i % 2 ? 0.04 : -0.08, 0, 0, 1, 0, 0); } for (let i = 0; i < 10; i++) s.i.push(c, c + 2 + i, c + 1 + i); return s; };
  const heads = (n: number, R: number, y: number, r: number, tint: Hex[]): void => { for (let i = 0; i < n; i++) { const a = i * 137.5 * RAD, e = (72 - (i * 62) / n) * RAD; k.add(rough(r * (0.85 + 0.3 * ((i * 0.618) % 1)), 6), { mat: 'boug', tint: tint[i % tint.length], at: [Math.sin(a) * Math.cos(e) * R, y + Math.sin(e) * R * 0.86, Math.cos(a) * Math.cos(e) * R], rot: [i * 40, i * 70, 0] }); } };
  const pot = (): void => { k.lathe([[0.7, 0], [0.92, 1.15], [1.1, 1.2], [1.1, 1.55], [0.85, 1.55]], { ...flat(CLAY, [0, 0, 0]), sides: 8 }); k.add(rough(1.1, 7), { mat: 'leafy', at: [0, 2.05, 0], scale: [1.12, 0.86, 1.12] }); };
  for (const [name, c] of [['geranium', ['#ff8a4a', '#ff9a5a', '#ffb070']], ['geranium pink', ['#ffffff', '#ffc4ff']]] as [string, Hex[]][]) k.prop(name, () => { pot(); heads(6, 1.1, 2.1, 0.56, c); });
  k.prop('daisies', () => { pot(); for (let i = 0; i < 8; i++) { const a = i * 137.5, e = 74 - i * 8; k.group({ at: [Math.sin(a * RAD) * Math.cos(e * RAD) * 1.24, 2.07 + Math.sin(e * RAD) * 1.02, Math.cos(a * RAD) * Math.cos(e * RAD) * 1.24], rot: [-e, a, 0] }, () => { k.add(flower(0.48), { mat: 'feather', tint: WHITE, at: [0, 0, 0] }); k.cyl(0.15, 0.1, { ...flat(YELLOW, [0, 0, 0.06], { rot: [90, 0, 0] }), sides: 5 }); }); } });
  // the potter had one model and she would not hold still
  for (const [name, c, mood] of [['testa', '#fff8ea', 'smug'], ['testa blue', '#5f8fd8', 'calm']] as const) k.prop(name, () => { H.catFigure(k, c, { size: 2.7, mood, n: 9, collar: name === 'testa' ? COBALT : YELLOW }); k.add(rough(0.86, 7), { mat: 'leafy', at: [0, 2.78, 0.06], scale: [1.05, 0.62, 1] }); k.group({ at: [0, 0, 0.06] }, () => heads(6, 0.78, 2.84, 0.32, name === 'testa' ? ['#ffffff', '#ff9a5a'] : ['#ff9a5a', '#ffd0ff'])); });
  k.prop('lampion', () => { const m = { mat: 'metal', tint: IRON } as const; k.box(0.5, 1.5, 0.14, { ...m, at: [0, -0.75, 0.07] }); k.tube([[0, -0.4, 0.1], [0, 0.6, 0.9], [0, 0.7, 1.7]], 0.09, { ...m, sides: 5, step: 0.7 }); k.cone(0.62, 0.5, { ...m, at: [0, 0.05, 1.7], sides: 6 }); k.cyl(0.36, 0.95, { mat: 'lamp', at: [0, -0.9, 1.7], r2: 0.52, sides: 6 }); k.cyl(0.4, 0.14, { ...m, at: [0, -1.02, 1.7], sides: 6 }); });
  // aligned with the painted windows it hides their lower edge
  k.prop('sill', () => { k.box(4.1, 0.95, 1, flat(CLAY, [0, -0.95, 0.5])); for (let i = 0; i < 3; i++) { k.add(rough(0.86, 6), { mat: 'leafy', at: [-1.35 + i * 1.35, 0.12, 0.5], scale: [1.05, 0.72, 0.8], rot: [0, i * 60, 0] }); k.add(rough(0.6, 5), { mat: 'leafy', at: [-1.7 + i * 1.6, -0.55, 1.02], scale: [0.9, 1.2, 0.5] }); } for (let i = 0; i < 6; i++) k.add(rough(0.42 + 0.1 * (i % 2), 5), { mat: 'boug', tint: (i % 3 === 1 ? '#ffffff' : '#ff9258') as Hex, at: [-1.75 + i * 0.7, 0.62 + 0.2 * (i % 2), 0.75 + 0.1 * (i % 3)], rot: [i * 50, i * 90, 0] }); for (const [x, y, w] of [[-1.3, -0.35, 0], [0.4, -0.75, 1], [1.7, -0.25, 0]]) k.add(rough(0.36, 5), { mat: 'boug', tint: (w ? '#ffffff' : '#ff9258') as Hex, at: [x, y, 1.26] }); }, { shadow: false });
  k.prop('ledge', () => { k.box(4.4, 0.4, 1.9, { mat: 'curb', at: [0, -0.4, 0.95] }); for (const q of [-1.5, 1.5]) k.box(0.4, 0.8, 1.1, { mat: 'curb', at: [q, -1.2, 0.55] }); }); // room for a cat
  for (const c of ['awnRed', 'awnBlue', 'awnGold']) k.prop(`hood ${c}`, () => { k.quad([-2.7, -1.3, 2.3], [2.7, -1.3, 2.3], [2.7, 0, 0], [-2.7, 0, 0], { mat: c, uvRot: 0 }); for (let i = 0; i < 6; i++) k.extrude([[-0.45, 0], [0.45, 0], [0.45, -0.45], [0, -0.75], [-0.45, -0.45]], 0.06, flat(i % 2 ? WHITE : { awnRed: RED, awnBlue: BLUE, awnGold: '#f7a823' }[c as 'awnRed'], [-2.25 + i * 0.9, -1.3, 2.3])); });
  const door = (name: string, c: Hex, eyes: boolean): void => { k.prop(name, () => {
    arch(k, { at: [0, 0, 0.18], rot: 0, w: 3.5, h: 6, f: 0.6, t: 0.55 }); k.box(3.5, 4.3, 0.16, flat(c, [0, 0, 0.12])); for (const x of [-0.58, 0.58]) k.box(0.07, 4.2, 0.05, flat(INK, [x, 0.05, 0.21])); k.box(3.5, 0.3, 0.3, { mat: 'curb', at: [0, 4.2, 0.16] });
    k.extrude(Array.from({ length: 9 }, (_, i): XZ => [Math.cos((i * Math.PI) / 8) * 1.72, Math.sin((i * Math.PI) / 8) * 1.5]), 0.1, { mat: 'lamp', tint: '#ffe9b0', at: [0, 4.48, 0.12] }); for (const a of [-40, 0, 40]) k.box(0.12, 1.6, 0.1, { mat: 'curb', at: [0, 4.45, 0.2], rot: [0, 0, a] });
    k.box(1.3, 1.4, 0.1, flat(WHITE, [0, 0.3, 0.22])); k.box(1.02, 1.1, 0.06, flat(INK, [0, 0.42, 0.27])); if (eyes) for (const x of [-0.22, 0.22]) k.ball(0.13, { mat: 'lamp', tint: '#ffe45c', at: [x, 1, 0.3], seg: 6 }); k.ball(0.17, { mat: 'metal', tint: GOLD, at: [1.35, 2.2, 0.32], seg: 7 }); k.torus(0.3, 0.07, { mat: 'metal', tint: GOLD, at: [0, 3, 0.3], rot: [90, 0, 0], seg: 10, sides: 4 });
    k.box(4.3, 0.24, 0.62, { mat: 'curb', at: [0, 0, 0.3] }); }); };
  door('door blue', COBALT, true); door('door green', GREEN, false); door('door red', '#c8433a', true); door('door sky', '#7fc4dc', false);
  // an umbrella pine: the shape every postcard from here has in one corner
  k.prop('pinea', () => { k.tube([[0, 0, 0], [0.5, 5, 0.2], [-0.2, 10, 0], [0.4, 15, 0]], (t) => 0.75 - 0.35 * t, { mat: 'bark', sides: 7, step: 3 }); for (const [x, z] of [[3.2, 0.6], [-2.8, 1.4], [0.6, -3]]) k.tube([[0.2, 11.6, 0], [x, 15.2, z]], 0.24, { mat: 'bark', sides: 4, straight: true }); blobs([[0.3, 17.2, 0, 5.4, 1, 0.42], [-3.9, 16, 1.2, 3.6, 1, 0.42], [4.2, 16.2, 0.6, 3.8, 1, 0.42], [0.6, 16, 3.6, 3.4, 1, 0.42], [0.2, 16.1, -3.8, 3.5, 1, 0.42]]); });
  k.prop('cypress near', () => { k.lathe([[0.5, 0], [0.5, 1], [1.9, 1.6], [2.3, 5], [1.7, 11], [0, 17]], { mat: 'leafy', tint: '#a9c4a0', sides: 9, at: [0, 0, 0] }); });
  k.prop('petals', () => { for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.5 + Math.sqrt(i) * 0.75; k.quad([Math.sin(a) * r - 0.16, 0.02, Math.cos(a) * r + 0.12], [Math.sin(a) * r + 0.16, 0.02, Math.cos(a) * r + 0.16], [Math.sin(a) * r + 0.12, 0.05, Math.cos(a) * r - 0.14], [Math.sin(a) * r - 0.12, 0.02, Math.cos(a) * r - 0.1], flat(i % 3 ? MAGENTA : '#ff9ccb', [0, 0, 0])); } });
  k.prop('dove', () => { k.ball(0.55, { ...flat(WHITE, [0, 0, 0], { scale: [0.8, 0.8, 1.5] }), seg: 7 }); k.ball(0.32, { ...flat(WHITE, [0, 0.42, 0.75]), seg: 6 }); k.cone(0.12, 0.35, { ...flat('#f0a050', [0, 0.4, 1.02], { rot: [95, 0, 0] }), sides: 4 }); k.cone(0.4, 0.9, { ...flat(WHITE, [0, 0.05, -0.7], { rot: [-100, 0, 0], scale: [1.3, 1, 0.4] }), sides: 5 }); });
}

/** Tiles along a wall, on which the fish swim the way the race goes: `q` = side of the path (-1 left, 1 right), `x` = distance of the wall from its middle. */
export function frieze(k: TrackKit, pts: { p: V3; w?: number }[], q: -1 | 1, x: number, y0 = 0.3, h = 1.9, straight = false): void {
  const X = q * x; k.sweep(pts, q < 0 ? [[X, y0 + h], [X, y0]] : [[X, y0], [X, y0 + h]], { mat: 'frieze', solid: false, smooth: false, straight, step: 2.2, uvRot: q < 0 ? 270 : 90, uvAt: [0, q < 0 ? X + h : -X] });
}
/** Something from the list every `every` degrees along a wall round C, facing the middle (`turn` 180) or away from it. */
export function round(k: TrackKit, C: XZ, r: number, az: number[], y: (az: number) => number, what: string[], o: { scale?: number; turn?: number } = {}): void { az.forEach((a, i) => { const n = what[i % what.length]; if (n) k.place(n, { at: polar(C, a, r, y(a)), rot: a + (o.turn ?? 180), scale: (o.scale ?? 1) * (0.92 + 0.16 * Math.abs(Math.sin(a * 1.7))), solid: false }); }); }
/** Middles of the painted windows of a wall from x0 to x1: one for every eight units, whatever `house` does. */
export const windows = (x0: number, x1: number): number[] => { const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 8)); return Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * (x1 - x0)) / n); };
export const PALE: Hex[] = [SKY, ROSE, CREAM];
