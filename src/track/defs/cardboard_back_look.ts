// Reduce, Reuse, Reverse, the light: Wednesday night, long after bedtime. Blue from the window, warm from every torch, fairy light and crayoned pane. And the painted sky, which is coming down.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { SKY, WINDOWS, lin } from './cardboard_paint.ts';
import { CREAM, GREEN, INK, ORANGE, paint, RAD, SET, setMats } from './cardboard_set.ts';
import { GATE, TEAR } from './cardboard_back_plan.ts';

export const STYLE: DeepPartial<StyleSpec> = {
  onTwos: 12,
  sky: { top: '#1d2148', mid: '#343a72', bottom: '#2a2546' }, fog: { color: '#363c78', near: 200, far: 1150, max: 0.55 },
  sun: { dir: [0.62, 0.66, 0.42], color: '#c3d2ff', intensity: 0.86, shadow: '#262a63', shadowStrength: 0.55 }, ambient: { sky: '#a3aeea', ground: '#7a5f8a', intensity: 0.62 },
  shade: { steps: 2, softness: 0.05, wobble: 0.22, hatch: 'crosshatch', hatchScale: 8, hatchStrength: 0.14, rim: 0.24, rimColor: '#a9bcff', ao: 0.65, brush: 0.6 },
  ink: { color: '#17132b', width: 1.9, strength: 0.9, wobble: 1.5, boil: 12, fadeNear: 110, fadeFar: 460 }, bloom: { strength: 0.5 }, grade: { saturation: 1.14, contrast: 1.06, temperature: -0.03, vignette: 0.26, paper: 0.6, grain: 0.03 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#dfe6ff' }],
};

/** Behind some of the panes somebody has a light on. */
const LIT = `if(uv.y > 4.6){ emissive += albedo*vec3(1.5,1.05,.42)*smoothstep(.10, .4, albedo.r - albedo.b); }`;

export function mats(k: TrackKit): void {
  setMats(k);
  k.matLike('sky', 'sky', { glsl: `${SKY}
albedo *= vec3(.20,.25,.50); { vec2 g = floor(vec2(x, y)/7.), q = (fract(vec2(x, y)/7.) - .5)*7. - (hash22(g + wall) - .5)*4.6; float h = hash21(g*1.7 + wall), l = length(q); albedo += vec3(.95,.86,.5)*step(.62, h)*step(12., y)*(1. - smoothstep(.12 + .2*h, .2 + .24*h, l)); }` });
  k.matLike('house', 'house', { glsl: `${WINDOWS}\nif(abs(n.y) < .5) { ${LIT} }` });
  // a house that lies on its back: the windows look up
  k.mat('flatpack', { color: '#ffffff', foot: 'paper', glsl: `${WINDOWS.replace('abs(n.y) < .5', 'n.y > .5')}\nif(n.y > .5) { ${LIT} }` });
  k.matLike('road', 'road', { color: '#ffdfae' });
  k.matLike('stick', 'stick', { color: '#ffe2b0' }); k.matLike('river', 'river', { color: '#2c6fc4' }); k.matLike('wallpaper', 'wallpaper', { color: '#8d83c4' });
  k.matLike('beam', 'beam', { alpha: 0.62 }); k.matLike('lava', 'lava', { emissive: 0.6 });
  k.mat('pet', { color: '#cfeaff', shade: 'glass', alpha: 0.2, ink: 0.7, surf: 'sticky', foot: 'metal' }); k.mat('petshell', { color: '#cfeaff', shade: 'glass', alpha: 0.12, ink: 0.7 });
  // loo paper: white, soft, a line of holes every eleven units
  k.mat('loo', { tex: 'paper', color: '#ffffff', foot: 'cloth', glsl: `float s = fract(uv.y/11.)*11.; albedo *= 1. - .35*(1. - smoothstep(.08, .2, abs(s - .3)))*step(.45, fract(uv.x*1.6)); vec2 q = fract(uv*vec2(.42, .42) + vec2(0., .5*floor(uv.x*.42))) - .5; albedo = mix(albedo, ${lin('#b9ccff')}, (1. - smoothstep(.10, .13, abs(length(q) - .16)))*.35);` });
  k.mat('bale', { tex: 'cardboard', color: '#cf9f66', scale: 5, surf: 'slick', glsl: `if(abs(n.y) < .5){ float l = abs(fract(wpos.y*1.1 + .35*noise(wpos.xz*.4)) - .5); albedo *= .72 + .5*smoothstep(.06, .2, l); albedo = mix(albedo, albedo*vec3(.82,.9,1.12), step(.55, noise(vec2(floor(wpos.y*1.1), 3.)*7.3))*.6); }` });
}

/** What is left of the sky. The north side is already rolled up, so one looks out into the bedroom; the south side has two holes in it now, and reaches further along the shelf. */
export function paperSky(k: TrackKit): void {
  const { x0, x1, z0, z1, sky: H } = SET, E = -13.5, [tx, ty] = TEAR;
  k.wall([x1, z0 + 30], [x1, z1], { mat: 'sky', h: H, t: 0.6, surf: 'slick', world: false }); k.wall([x0, z1], [x0, z0], { mat: 'sky', h: H, t: 0.6, surf: 'slick', world: false });
  k.blocker(x1 - x0, H, 2, { at: [(x0 + x1) / 2, 0, z1 + 1] });
  const tear = Array.from({ length: 22 }, (_, i): [number, number] => { const t = (i / 22) * Math.PI * 2, r = i & 1 ? 8.8 + ((i * 7) % 5) * 0.3 : 11.6 + ((i * 5) % 7) * 0.4; return [tx + Math.cos(t) * r, ty + Math.sin(t) * r * 0.95]; });
  const cut = Array.from({ length: 28 }, (_, i): [number, number] => { const t = (i / 28) * Math.PI * 2; return [GATE.x + Math.cos(t) * (GATE.r + 1.2), GATE.y + 8 + Math.sin(t) * GATE.r]; }), rim: [number, number][] = [[x0, -0.4], [E, -0.4], [E, H], [x0, H]];
  k.extrude(rim, 0.3, { mat: 'sky', at: [0, 0, z0 + 0.2], surf: 'slick', holes: [tear, cut] }); k.extrude(rim, 0.4, { mat: 'card', at: [0, 0, z0 - 0.2], solid: false, holes: [tear, cut] });
  for (let i = 1; i < 22; i += 2) { const p = tear[i], a = tear[i - 1], b = tear[(i + 1) % 22], t = (i / 22) * Math.PI * 2; k.quad([a[0], a[1], z0 + 0.5], [p[0], p[1], z0 + 0.5], [b[0], b[1], z0 + 0.5], [tx + Math.cos(t) * 12, ty + Math.sin(t) * 11, z0 + 6 + (i % 4)], { mat: 'sheet', solid: false }); }
  // round the inside of the runway's corner stands a spare piece of it, folded like a screen: nobody drops from the shelf into the middle of the lap
  for (const [a, b] of [[[E, z0], [-10.6, -121]], [[-10.6, -121], [-10.6, -104.6]]] as [[number, number], [number, number]][]) k.wall(a, b, { mat: 'sky', h: 17, y: 43, t: 0.5, surf: 'slick', world: false });
  k.deco(() => { // laths and tape on the back
    for (let x = x0 + 31; x < E; x += 34) if (Math.abs(x - GATE.x) > 12 && Math.abs(x - tx) > 13) k.box(2.2, H - 2, 0.9, { mat: 'stick', at: [x, 0, z0 - 0.85] });
    for (let x = x0 + 14; x < E; x += 34) for (const s of [-1, 1]) if (Math.abs(x - GATE.x) > 13 && Math.abs(x - tx) > 14) k.box(1.8, 0.1, 11, { mat: 'tape', at: [x, 34, z0 - 0.45], rot: [90, 0, s * 40] });
    // the north sky, rolled up and tied, on the table behind the tubes
    k.group({ at: [-108, 6.2, z1 + 5], rot: [0, 0, 90] }, () => { k.cyl(6.6, 230, { mat: 'sky', at: [0, -115, 0], sides: 20 }); for (const y of [-80, 0, 80]) k.torus(6.8, 0.4, paint('#d8433a', [0, y, 0], { seg: 20, sides: 5 })); for (const s of [-1, 1]) k.cyl(5.2, 0.4, { mat: 'card', at: [0, s * 115.2, 0], sides: 18 }); });
  });
  k.sign({ at: [-64, 53, z0 - 0.5], rot: 180, size: [34, 9], text: 'SKY (bak side)\nto THE BIN', font: 'hand', fg: '#4a3626' });
}

/** Space is packed last: the foil moon and what else hangs along the dive, on threads. */
export function universe(k: TrackKit): void {
  const thread = (x: number, y: number, z: number): void => { k.cyl(0.06, 67 - y, paint('#fff6e6', [x, y, z], { sides: 4 })); };
  k.prop('star', () => { k.extrude(Array.from({ length: 10 }, (_, i): [number, number] => { const a = (90 + i * 36) * RAD, r = i & 1 ? 1.05 : 2.4; return [Math.cos(a) * r, Math.sin(a) * r]; }), 0.4, { mat: 'foil', tint: '#ffe08a' }); });
  k.deco(() => {
    k.ball(8.4, { mat: 'foil', at: [-151, 44, -92], seg: 16 }); thread(-151, 52, -92); k.light([-142, 46, -96], '#e6ecff', { intensity: 1.1, radius: 30 });
    k.ball(4.6, paint(ORANGE, [-103, 53, -98], { seg: 14 })); k.lathe([[5.8, 0], [8.6, 0.15], [8.6, 0.3], [5.8, 0.2]], paint(CREAM, [-103, 52.9, -98], { sides: 24, rot: [18, 0, 14] })); thread(-103, 57, -98);
    k.ball(3.2, paint('#3d8fdc', [-150, 24, -66], { seg: 12 })); for (const [a, b, r] of [[20, 20, 1.7], [120, -10, 1.9], [230, 30, 1.6], [300, -30, 1.4]]) k.ball(r, paint(GREEN, [-150 + Math.sin(a * RAD) * Math.cos(b * RAD) * 2.2, 24 + Math.sin(b * RAD) * 2.2, -66 + Math.cos(a * RAD) * Math.cos(b * RAD) * 2.2], { seg: 6 })); thread(-150, 27, -66);
    for (const [x, y, z, s] of [[-140, 60, -116, 1.3], [-112, 60, -112, 1.1], [-146, 34, -80, 1.1], [-126, 26, -58, 1], [-152, 56, -112, 1.4], [-100, 36, -78, 1]]) { k.place('star', { at: [x, y, z], rot: (x * 7) % 90, scale: s }); thread(x, y + 2, z); }
    k.group({ at: [-130, 61, -118], rot: [14, 160, -10] }, () => { k.lathe([[0, -1.1], [2.6, -1], [6.4, 0.2], [6.4, 0.45], [2.8, 1.4], [0, 1.5]], paint('#d9dde8', [0, 0, 0], { sides: 22 })); for (let i = 0; i < 9; i++) k.ball(0.45, { mat: 'lamp', tint: i & 1 ? '#ff9ad0' : '#9be27a', at: [Math.cos(i * 40 * RAD) * 5, 0.95, Math.sin(i * 40 * RAD) * 5], seg: 6 }); k.ball(1.5, paint('#9be27a', [0, 2.2, 0], { seg: 9 })); for (const s of [-1, 1]) k.ball(0.5, paint(INK, [s * 0.6, 2.6, 1.2], { seg: 6 })); }); thread(-130, 63, -118);
  });
  k.sign({ at: [-130, 56.6, -120.4], rot: 180, size: [10, 3.2], text: 'got a box for me?', font: 'hand', fg: INK, bg: '#ffffff', border: INK, shape: 'cloud' });
}

/** Lamps along the way: a colour, a place, how far it reaches. */
export function lamps(k: TrackKit): void {
  for (const [at, c, i, r] of [
    [[9, 9, 40], '#ffcf8a', 1.2, 24], [[-8, 9, 4], '#ffcf8a', 1.2, 24], [[9, 9, -38], '#ffcf8a', 1.2, 24], [[0, 10, -68], '#ff9a6a', 1.3, 24], [[-4, 52, -128], '#ffd9a0', 1.1, 26], [[-58, 54, -148], '#ffd9a0', 1.2, 26], [[-134, 10, -34], '#ffe0a8', 1.2, 24],
    [[-196, 14, -20], '#ffc890', 1.2, 28], [[-198, 16, 80], '#ffd9a0', 1.2, 26], [[-98, 14, 130], '#ffb0c8', 1.1, 24], [[-70, 9, -84], '#ffcf8a', 1, 24], [[-186, 8, -92], '#ffcf8a', 1, 24],
  ] as [V3, string, number, number][]) k.light(at, c, { intensity: i, radius: r });
}
