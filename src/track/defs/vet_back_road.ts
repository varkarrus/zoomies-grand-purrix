// Second Opinion, part 3: the road that is only there at night. A crank bed, two skylights, the roofs, a ruler, a lift that works, a pipe for samples.
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { hospitalBed, WASH } from './vet_below.ts';
import { BED, FLEX, LID, LIFT, ROOF_A, ROOF_B, RULER, SAMPLES, SKY1, SKY2, TILES, TOSS } from './vet_back_plan.ts';
import { BOTTLE, gloss, lamp, matte, metal, RED, STEEL_, vec, WHITE } from './vet_look.ts';
import { band, plate } from './vet_parts.ts';
import { CAGES, CELLAR, DOWN, DUCT, SHELF1, SHELF2, TREAT, WAITING, WARD } from './vet_plan.ts';

export function roadPaints(k: TrackKit): void {
  k.mat('felt', { tex: 'asphalt', color: '#56648c', color2: '#3f4a70', color3: '#7484ac', scale: 15, foot: 'stone', surf: { type: 'rough', foot: 'stone' }, glsl: `float seam = smoothstep(.05, .0, abs(fract(wpos.x/11.) - .5)*11. - .12); albedo *= 1. - .35*seam*step(.5, n.y); emissive += albedo*.10;` });
  k.mat('catwalk', { color: '#ffffff', scale: 1, foot: 'wood', glsl: `float a = abs(uv.x), w = fwidth(uv.x) + .02, wy = fwidth(uv.y) + .02, b = floor(uv.y/2.6), gap = smoothstep(wy, .0, abs(fract(uv.y/2.6) - .5)*2.6 - 1.24); vec3 c = mix(${vec('#c9d3ec')}, ${vec('#aebbdc')}, hash21(vec2(b, 3.)))*(.86 + .2*noise(vec2(uv.x*.5, uv.y*4.))); c = mix(c*.45, c, gap); c = mix(c, ${vec('#ffd46a')}, smoothstep(w, -w, abs(a - 7.6) - .42)); albedo *= c; emissive += c*(.20 + .30*smoothstep(w, -w, abs(a - 7.6) - .42));` });
  k.mat('ruler', { color: '#ffffff', scale: 1, foot: 'wood', spec: 0.5, glsl: `float a = uv.x + 6., w = fwidth(uv.x) + .02, wy = fwidth(uv.y) + .02, t = floor(uv.y + .5), L = mod(t, 5.) < .5 ? 3.4 : 1.7; vec3 c = ${vec('#ffd66e')}*(.9 + .14*noise(vec2(uv.x*2.6, uv.y*.2))); c = mix(c, ${vec('#5a3418')}, smoothstep(.10 + wy, .10, abs(uv.y - t))*smoothstep(L + w, L, a)); c = mix(c, ${vec('#5a3418')}, smoothstep(.10 + wy, .10, abs(uv.y - t))*smoothstep(12. - .6*L - w, 12. - .6*L, a)); albedo *= c; emissive += albedo*.24;` });
  k.matLike('funnel', 'chute', { surf: 'road', double: true, foot: 'metal' });
  k.mat('pneumo', { color: '#d2f6ea', shade: 'glass', alpha: 0.24, spec: 1, double: true, ink: 0.5, surf: 'slick', glsl: `float a = fract(uv.y*.06 - time*1.7); alpha += .22*smoothstep(.0, .2, a)*smoothstep(.45, .2, a); emissive += ${vec('#7dffc8')}*.35*smoothstep(.0, .2, a)*smoothstep(.45, .2, a);` });
}
/** A slab with a hole in it, both given as x0, x1, z0, z1. */
interface Rect { x0: number; x1: number; z0: number; z1: number }
function holed(k: TrackKit, R: Rect, H: Rect, y: number, h: number, mat: string, bottom?: string): void {
  const slab = (x0: number, x1: number, z0: number, z1: number): void => { if (x1 - x0 > 0.05 && z1 - z0 > 0.05) k.box(x1 - x0, h, z1 - z0, { mat, bottom, at: [(x0 + x1) / 2, y, (z0 + z1) / 2] }); };
  slab(R.x0, H.x0, R.z0, R.z1); slab(H.x1, R.x1, R.z0, R.z1); slab(H.x0, H.x1, R.z0, H.z0); slab(H.x0, H.x1, H.z1, R.z1);
}
/** The frame of a skylight, and its two wings, standing open. */
function skylight(k: TrackKit, H: Rect, y: number, wings: number[]): void {
  const w = H.x1 - H.x0, d = H.z1 - H.z0, x = (H.x0 + H.x1) / 2, z = (H.z0 + H.z1) / 2;
  k.deco(() => { for (const s of [-1, 1]) { k.box(1.1, 1.3, d + 2.2, { ...metal('#dfe8f4', [x + s * (w / 2 + 0.5), y, z]) }); k.box(w, 1.3, 1.1, { ...metal('#dfe8f4', [x, y, z + s * (d / 2 + 0.5)]) }); } });
  for (const s of wings) k.group({ at: [x, y + 1, z + s * (d / 2 + 1)], rot: [s * 16, 0, 0] }, () => { k.box(w - 0.7, 10.6, 0.3, { mat: 'glass', at: [0, 0.3, 0], solid: false }); k.deco(() => { for (const q of [-1, 0, 1]) k.box(0.6, 11.4, 0.7, { ...metal('#dfe8f4', [q * (w / 2 - 0.3), 0, 0]) }); for (const yy of [0, 10.8]) k.box(w, 0.6, 0.72, { ...metal('#dfe8f4', [0, yy, 0]) }); }); });
}

/** The bed one is not supposed to jump on. Somebody has wound it up as far as it goes. */
export function crankBed(k: TrackKit): void {
  const [x, y, z] = BED;
  k.box(25, 1.1, 21, { mat: 'shelf', at: [x, CAGES - 1.16, 12.9] }); k.box(24, CAGES - 1.1, 20, { mat: 'gloss', tint: '#56646e', at: [x, -0.1, 12.8], surf: 'slick' }); // the cages go on to the wall
  k.box(6, 28.6, 38, { mat: 'cabside', at: [x + 15.7, -0.1, 22], surf: 'slick' }); k.box(6, 28.6, 14, { mat: 'cabside', at: [x - 15.7, -0.1, 10], surf: 'slick' }); plate(k, 'CLEAN SHEETS\n(warm. occupied.)', [x + 12.6, 26.6, 14], -90, [9, 3.6], { fg: BOTTLE, bg: '#ffe08a', font: 'hand' }); // whoever does not turn towards the blind in time runs along a linen cupboard and not past it
  k.box(12.4, 1, 13.6, { ...metal('#c9d8e0', [x, y + 0.4, z]), solid: false }); for (const s of [-1, 1]) for (const f of [-1, 1]) { k.cyl(0.4, 1.2, { ...metal(STEEL_, [x + s * 5.4, y - 0.05, z + f * 5.8]), sides: 8, solid: false }); }
  k.wedge(12, 1.5, 5, { mat: 'mattress', at: [x, y - 0.05, z + 9.2], rot: 180, h0: 0.1 }); k.box(12, 1.5, 8, { mat: 'mattress', at: [x, y - 0.03, z + 2.8] });
  // the head end: it goes up with a bang, and winds itself down again
  k.mover('crank', { solid: false, motion: (t, p, q) => { p.set(x, y + 1.4, z - 1); const u = (t % 1.9) / 1.9, a = u < 0.08 ? u / 0.08 : 1 - (u - 0.08) / 0.92; q.set(Math.sin(0.5 * (0.15 + 0.75 * a * a)), 0, 0, Math.cos(0.5 * (0.15 + 0.75 * a * a))); }, build: () => { k.box(12, 1.3, 8.4, { mat: 'mattress', at: [0, 0, -4.2], round: 0.4 }); k.box(9, 1.2, 3, { mat: 'wool', tint: '#ffffff', at: [0, 1.2, -6], round: 0.5 }); k.box(12.8, 5, 0.6, { ...metal('#eef4f4', [0, 0, -8.6]) }); } });
  k.deco(() => { k.tube([[x + 6.6, y + 1, z + 4], [x + 9, y + 1, z + 4], [x + 9, y + 2.6, z + 4], [x + 10.4, y + 2.6, z + 4]], 0.24, { ...metal('#ffcf6a'), sides: 6, straight: true, step: 20 }); k.ball(0.55, { ...gloss(RED, [x + 10.6, y + 2.6, z + 4]), seg: 8 }); });
  k.zone('cannon', [x, y + 4, z - 1.6], [11.6, 7.4, 8], { path: TOSS, power: 1.55 }); k.zone('trigger', [x, y + 4, z + 9], [12, 8, 4], { name: 'sfx:catapult' });
  k.box(16.4, 18.05, 1.5, { mat: 'sisal', at: [x + 1, y - 0.02, 6.6] }); k.deco(() => { for (const s of [-1, 1]) k.box(0.9, 19, 1.9, { mat: 'planks', tint: '#8a5a3a', at: [x + 1 + s * 8.6, y - 0.02, 6.6] }); }); k.blocker(16, 0.1, 3, { at: [x + 1, y + 0.1, 3.9], surf: 'kill' }); // whoever is behind it, past its end or over the top beside the mouth of the duct, does not find out again
  plate(k, 'DO NOT TOUCH\nTHE CRANK', [x - 17, 33, WARD.z0 + 0.15], 0, [15, 6], { fg: WHITE, bg: RED, glow: 0.5 }); plate(k, 'AIR DUCT', [x + 15.6, 37, WARD.z0 + 0.15], 0, [13, 3], { fg: WHITE, bg: BOTTLE, glow: 0.4 }); k.sign({ at: [x + 15.6, 42, WARD.z0 + 0.15], size: [5, 5], icon: 'arrowU', fg: '#7dffc0', glow: 0.8 });
  hospitalBed(k, [66, 0, 20], 8, '#8fb8d8');
}

export function roofs(k: TrackKit): void {
  const W = WARD, T = TREAT;
  holed(k, { x0: W.x0 - 2, x1: W.x1 + 2, z0: W.z0 - 2, z1: W.z1 + 2 }, SKY1, W.h, 1.7, 'felt', 'ceiling'); skylight(k, SKY1, W.h + 1.6, [1]);
  k.box(80, 2, 52, { mat: 'felt', bottom: 'render', at: [98.5, W.h - 0.3, -26] }); // over the duct, which comes out of its side
  k.box(130, 1.6, 150, { mat: 'tarmac', at: [117, -1.76, -73] }); k.wall([58.5, -52], [58.5, 0], { mat: 'render', tint: '#5f6f9c', h: W.h - 0.3, t: 1.6, openings: [{ at: 14, w: 17, h: 17, y: 35 }] }); k.wall([58, -51.6], [138, -51.6], { mat: 'render', tint: '#5f6f9c', h: W.h - 0.3, t: 1.6 });
  holed(k, { x0: T.x0 - 2, x1: 40, z0: T.z0 - 2, z1: T.z1 + 2 }, SKY2, T.h, 2.2, 'felt', 'ceiling'); skylight(k, SKY2, T.h + 2.1, [-1]);
  // from the road one sees only its frame: light all round it, and a board behind it that says what it is
  const S = SKY2, y = T.h + 3.4, zm = (S.z0 + S.z1) / 2; k.deco(() => { for (const s of [-1, 1]) k.box(0.36, 0.36, S.z1 - S.z0, { ...lamp('#ffcf6a', [s > 0 ? S.x1 + 0.5 : S.x0 - 0.5, y, zm]) }); k.box(S.x1 - S.x0, 0.36, 0.36, { ...lamp('#ffcf6a', [(S.x0 + S.x1) / 2, y, S.z1 + 0.5]) }); for (const s of [-1, 1]) k.box(0.6, 5, 0.6, { ...metal(STEEL_, [S.x0 - 2.4, T.h + 2, zm + s * 7]) }); });
  k.blocker(0.8, 16, 44, { at: [S.x0 - 1.4, T.h, -41] }); k.blocker(70, 10, 0.8, { at: [4, T.h + 2, T.z1 + 1] }); // whoever jumps too far drops in under the board, and not off the far side of the roof
  k.box(0.5, 8.6, 20, { ...matte('#1d274e', [S.x0 - 2.4, y + 2.4, zm]), solid: false }); k.sign({ at: [S.x0 - 2.05, y + 6.7, zm + 6.6], rot: [0, 90, 180], size: [5.6, 6.6], icon: 'arrowU', fg: '#ffcf6a', glow: 1.4 }); k.sign({ at: [S.x0 - 2.05, y + 6.7, zm - 3], rot: 90, size: [12.4, 6.6], text: 'NIGHT\nENTRANCE', fg: '#ffcf6a', font: 'display', glow: 1.2 }); k.light([-6, 50, zm], '#ffcf8a', { radius: 30, intensity: 1.2 });
  k.sweep(DUCT.pts.slice(4).filter((q) => q.p[0] > 14 && q.p[0] < 62).map((q) => ({ p: q.p, w: q.w })), [[-7.35, -0.7], [-7.35, 10.75], [7.35, 10.75], [7.35, -0.7]], { mat: 'duct', smooth: false, step: 3, solid: false }); // the duct from outside: on the front nobody ever sees it from there
  // whoever falls short in the gap comes down on top of the duct, and claws his way up from there
  k.box(1.2, 8.2, 19, { mat: 'sisal', at: [40.5, 48.3, -31.9] }); k.deco(() => { for (const s of [-1, 1]) k.box(1.7, 9.2, 0.9, { mat: 'planks', tint: '#8a5a3a', at: [40.5, 47.6, -31.9 + s * 9.9] }); });
  band(k, ROOF_A, 'catwalk', 0, ROOF_A.pts.length - 1, { thick: 0.3 }); band(k, ROOF_B, 'catwalk', 0, ROOF_B.pts.length - 1, { thick: 0.3, lift: 0.04 });
}

/** Screens between the shelves and the bath: somebody has splashed. */
export function screens(k: TrackKit): void {
  for (const [x, z, w, y, rot] of [[-46.9, -38.5, 29, SHELF2, 0], [-81.7, -38.5, 38.6, SHELF1, 0], [-100.8, -50, 22.4, SHELF1, 90]] as const) k.group({ at: [x, y - 0.1, z], rot }, () => { const h = 9; k.box(w - 0.3, h + 0.1, 0.4, { mat: 'glass', at: [0, 0.12, 0] }); k.deco(() => { k.box(w + 0.6, 0.6, 0.9, { ...metal('#eef4f4', [0, h, 0]) }); for (const s of [-1, 0, 1]) k.box(0.6, h, 0.8, { ...metal('#eef4f4', [(s * w) / 2, 0, 0]) }); }); k.blocker(w, rot ? 14 : 23, 0.8, { at: [0, h, 0] }); });
}

/** Down from the shelf. It is a slide, and it says how far. */
export function ruler(k: TrackKit): void { k.road(RULER.pts.map((q) => ({ p: q.p, w: q.w })), { mat: 'ruler', thick: 0.7, step: 1.2 }); }

/** The flex of the lamp over the table. One can hold on to it; one is not meant to. */
export function flex(k: TrackKit): void { k.rail(FLEX, { mat: 'metal', tint: '#ff9a4a', r: 0.34 }); const [x, y, z] = FLEX[0]; k.cyl(0.5, y - 55.6, { ...metal('#dfe8f4', [x - 0.6, 55.6, z]), sides: 8, solid: false }); k.cyl(1.3, 0.4, { ...metal('#dfe8f4', [x - 0.6, 56.3, z]), sides: 14, solid: false }); }

/** In at the bottom, out in the ward. */
const END: V3 = [123, 34.4, 77.4];
export function samples(k: TrackKit): void {
  const [x, , z] = SAMPLES[0], y = CELLAR; k.tube([[x, y + 4.4, z + 3], ...SAMPLES.slice(0, -2), END], 3.7, { mat: 'pneumo', sides: 14, step: 2, solid: false }); // it ends well above the beds: further down the camera would look through it
  k.torus(3.9, 0.6, { ...metal('#ffcf7a', END), rot: [122, 43, 0], seg: 24, sides: 7, solid: false });
  k.torus(4, 0.7, { ...metal('#ffcf7a', [x, y + 4.4, z + 4]), rot: [90, 0, 0], seg: 24, sides: 7, solid: false }); k.zone('cannon', [x, y + 3.4, z - 0.4], [7, 9, 5], { path: SAMPLES, power: 2.75 }); k.zone('trigger', [x, y + 4, z + 5], [9, 8, 5], { name: 'sfx:whoosh' });
}

/** Where the cellar becomes the chute: the floor bends up on either side, a little more with every step, until it is a pipe. And the machine one can run through on the front is on. */
export function funnel(k: TrackKit): void {
  const L = 26, C = k.curve(DOWN.pts.slice(0, 9).reverse().map((q) => ({ p: q.p })), { step: 1 }), from = C.length - L, P = Array.from({ length: 27 }, (_, i) => { const f = C.at(from + (i * (L - 2.4)) / 26); return { p: [f.pos.x, CELLAR, f.pos.z] as V3, w: 9.8 }; });
  const rows = new Map<number, [number, number][]>(); k.sweep(P, (f) => { const u = Math.min(1, f.s / (L - 2.4)), r = 10 / Math.max(0.03, u ** 1.5), key = Math.round(f.s * 100); let row = rows.get(key); if (!row) { row = Array.from({ length: 15 }, (_, i): [number, number] => { const x = 9.7 - (i * 19.4) / 14; return [x, 0.07 + r - Math.sqrt(r * r - x * x)]; }); rows.set(key, row); } return row; }, { mat: 'funnel', step: 1, smooth: true });
  k.boostPad([163.4, CELLAR + 0.14, 146], -90, { w: 5, l: 6 });
  for (const s of [-1, 1]) k.group({ at: [(WASH.x0 + WASH.x1) / 2, CELLAR, 172 + s * 14.4], rot: s > 0 ? 0 : 180 }, () => { k.cyl(5.5, 0.5, { mat: 'porthole', at: [0, 4.6, 0.3], rot: [90, 0, 0], sides: 26, solid: false }); k.box(0.7, 2.6, 0.7, { ...metal('#eef4f4', [4.6, 3.4, 0.9]), solid: false }); k.blocker(9, 12, 1, { at: [0, 0, -0.6] }); });
}

/** The lift: in on the ground floor, out on the roof. */
export function lift(k: TrackKit): void {
  const [x, , z] = LIFT[0]; k.zone('cannon', [x + 0.2, 4, z], [12, 11, 14], { path: LIFT, power: 2.1 }); k.box(16, 1, 17, { ...metal('#c8a868', [x, -1.05, z]) });
  for (const [y, s, w] of [[13, '1', 'cats'], [27, '2', 'worse cats'], [41, '3', 'fresh air']] as const) { plate(k, s, [57.55, y, z + 3.6], -90, [6, 6.6], { fg: '#ffd84a', bg: '#3a2420', glow: 1 }); plate(k, w, [57.55, y, z - 4.6], -90, [8.4, 3], { fg: BOTTLE, bg: '#f2e6c0', font: 'hand' }); }
  k.zone('trigger', [44, 5, z], [8, 10, 16], { name: 'sfx:steam' });
}
/** The roof of the waiting room, and off it over the car park. */
export function tiles(k: TrackKit): void {
  const R = WAITING; k.box(R.x1 - R.x0 + 6, 0.5, R.z1 - R.z0 + 5, { mat: 'felt', at: [(R.x0 + R.x1) / 2, LID - 0.62, (R.z0 + R.z1) / 2] }); band(k, TILES, 'catwalk', 0, TILES.pts.length - 1, { thick: 0.12, lift: 0.04 });
}
