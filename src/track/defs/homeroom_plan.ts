// HOMEROOM STRETCH, part 1: the plan. Where everything is, the paints, and the few shapes all the other parts are built from.
// Outdoors 4 units are a metre. +x is east, -z is north, where the school stands on its hill. Everything that has a place has it here, so that the Backside can run the same town the other way.
import type { DeepPartial, Hex, RouteNode, StyleSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';

export type XZ = [number, number];
export const RAD = Math.PI / 180;

/** Heights of the floors. */
export const Y = { town: 0, bank: 3, river: -1.6, hill: 26, upper: 39, roof: 65 } as const;
/** Half the width of the road out of doors. The stripes in its paint count on it. */
export const W = 8;
/** The lap out of doors: straight pieces between these bends ([x, z] of the middle, radius). */
export const BENDS = { home: { at: [22, 122] as XZ, r: 22 }, toast: { at: [26, 34] as XZ, r: 26 }, shops: { at: [56, -20] as XZ, r: 28 }, bank: { at: [54, -146] as XZ, r: 30 }, hill: { at: [-134, -137] as XZ, r: 39 } };
/** x of the start street, the street with the shops, the street one lands in; z of the finish line. */
export const HOME_X = 0, SHOP_X = 84, LAND_X = 44, LINE_Z = 96;
/** The school: outside walls, and the middle lines of the two lanes inside (east along the first, back west along the second). */
export const SCHOOL = { x0: -76, x1: 60, z0: -140, z1: -88, lane1: -98, lane2: -130, stairs: [-32, 10] as [number, number], lab: -36 } as const;
export const GATE_X = -112, HILL_EDGE = -44;
/** Where the tram crosses the shopping street, and its line: out of one hill and into the other. */
export const CROSS_Z = -130;
export const TRAM: V3[] = [[174, 0.5, -130], [130, 0.5, -130], [84, 0.5, -130], [60, 0.6, -131.5], [38, 1.2, -138], [16, 2, -149], [-10, 2.6, -157], [-40, 2.8, -160], [-66, 2.4, -159], [-90, 1.2, -154.6], [-108, -4, -151], [-134, -18, -147]];
/** The big screen at the end of the shopping street: the middle of its lower edge, looking south. */
export const SCREEN: V3 = [84, 14, -190];
/** The one with the toast on her back. */
export const SPIN: V3 = [-60, 47.6, -122];

// ------------------------------------------------------------------------------------------------------------------ light

export const STYLE: DeepPartial<StyleSpec> = {
  onTwos: 12,
  cel: { world: '#a9b2f4', fur: '#aaa4ee', cloth: '#98a4f2', deep: 0.3, gloss: 0.9, paint: 0.62, edge: 0.85, dots: 1, line: 1.5, brush: 1.6, swell: 0.85, glow: 0.7, film: 0.8, streaks: 1, rays: 0, stretch: 1 },
  sky: { top: '#1272dc', mid: '#8fd8fa', bottom: '#cdeefb', clouds: { color: '#fffdf6', shadow: '#93aef0', amount: 0.55, speed: 0.8, style: 'painted' } },
  fog: { color: '#a9dcf7', near: 150, far: 1100, max: 0.82 },
  sun: { dir: [0.52, 0.72, 0.5], color: '#fff0c4', intensity: 0.92, shadow: '#5a55c8', shadowStrength: 0.6 },
  ambient: { sky: '#dfeaff', ground: '#f6c6cc', intensity: 0.46 },
  shade: { softness: 0.004, wobble: 0.1, hatch: 'none', hatchStrength: 0, rim: 0.4, rimColor: '#fff6da', ao: 0.42, brush: 0 },
  ink: { color: '#2a1650', width: 2.2, strength: 1, wobble: 1.5, boil: 12, fadeNear: 70, fadeFar: 330 },
  bloom: { strength: 0.3, threshold: 1.08, radius: 0.75 },
  grade: { saturation: 1.2, contrast: 1.06, temperature: 0.03, vignette: 0.1, paper: 0, grain: 0 },
  wind: { dir: [-0.8, 0, 0.35], strength: 1.1 },
  ambientFx: [{ kind: 'petals', amount: 2.4, color: '#ffb7d2' }, { kind: 'stars', amount: 0.16, color: '#fff3b8' }],
};

/** The same drawing in the evening, for the way home: the sun stands low over the sea, the shadows are long, and behind the windows somebody has put the light on (build the houses with `lit`). */
export const EVENING: DeepPartial<StyleSpec> = {
  ...STYLE,
  cel: { world: '#cdb2f6', fur: '#b08adf', cloth: '#9c86ea', deep: 0.24, gloss: 1, paint: 0.7, edge: 0.9, dots: 1, line: 1.5, brush: 1.6, swell: 0.85, glow: 1, film: 1, streaks: 1, rays: 0.5, stretch: 1 },
  sky: { top: '#3b3fa8', mid: '#ffb05e', bottom: '#ff8f6e', clouds: { color: '#ffd9a0', shadow: '#c2609c', amount: 0.5, speed: 0.6, style: 'painted' }, disc: { dir: [0.24, 0.13, 0.96], size: 0.085, color: '#ffe9a8', glow: 0.9 }, stars: { amount: 0.25, color: '#fff2d0', twinkle: 0.4 } },
  fog: { color: '#ffb27c', near: 130, far: 1000, max: 0.78 },
  sun: { dir: [0.24, 0.47, 0.86], color: '#ffb45c', intensity: 1.0, shadow: '#5a3aa6', shadowStrength: 0.7 },
  ambient: { sky: '#d9b8f0', ground: '#ff9f8a', intensity: 0.4 },
  shade: { ...STYLE.shade, rim: 1, rimColor: '#ffd08a' },
  ink: { ...STYLE.ink, color: '#2a0f45' },
  bloom: { strength: 0.42, threshold: 1, radius: 0.8 },
  grade: { ...STYLE.grade, saturation: 1.16, temperature: 0.1, vignette: 0.18 },
  ambientFx: [{ kind: 'petals', amount: 1.8, color: '#ffa9b8' }, { kind: 'stars', amount: 0.2, color: '#ffe6a0' }],
};

// ----------------------------------------------------------------------------------------------------------------- paints

export const PINK: Hex = '#ffb3cf', ROSE: Hex = '#ff7fae', SKY: Hex = '#6fb4e8', NAVY: Hex = '#2c3a66', CREAM: Hex = '#fff3dc', WHITE: Hex = '#fffaf2', YELLOW: Hex = '#ffc83a', RED: Hex = '#e8483f', GREEN: Hex = '#4fae78', TEAL: Hex = '#2f9c9a', INK: Hex = '#31224e', TOAST: Hex = '#e8a552', GREY: Hex = '#b9b6c6', WOOD: Hex = '#c58a55', BUTTER: Hex = '#ffe27a';

/** Pale asphalt with a green school-route strip and a white line down either side, and a trail of paws where everybody runs. `uv` is in units, 0 in the middle.
 *  Where it is shows in its paint: fans of paving stones between the shops, rings pressed into the concrete of the hill as on every steep street, petals everywhere and drifts of them along the river.
 *  The places are told apart by z and height only, so that they stay where they are when the track is mirrored. */
const ROAD = `float x = uv.x, y = uv.y, d = abs(x), px = fwidth(x) + .01, near = smoothstep(.5, .1, px*1.5);
  albedo *= .985 + .05*noise(vec2(x*.22, y*.1)) - .05*near*step(.86, hash21(floor(vec2(x, y)*3.2))) + .04*exp(-x*x*.06);
  { float n = floor(y/1.8), sd = mod(n, 2.)*2. - 1., cx = 1.8*sin(n*.05) + sd*.45; vec2 q = vec2(x - cx, (fract(y/1.8) - .5)*1.8); float pad = length((q + vec2(0., .14))*vec2(1., 1.25)) - .22, toes = 9.; for(int i = 0; i < 4; i++){ float a = (float(i) - 1.5)*.42; toes = min(toes, length(q - vec2(sin(a)*.5, cos(a)*.42 + .02)) - .1); }
    albedo = mix(albedo, albedo*vec3(.86,.76,.88), smoothstep(px + .02, 0., min(pad, toes))*near*step(.3, hash21(vec2(floor(y/37.), 4.)))); }
  if (wpos.y < .7 && wpos.z < -31. && wpos.z > -110.) { vec2 p = vec2(x, y)/3.6; float r0 = floor(p.y*4.), l = 9.; vec2 id = vec2(0.); for (int i = 2; i >= 0; i--) { float r = r0 - float(i), o = .5*mod(r, 2.), cx = floor(p.x - o + .5) + o, e = length(p - vec2(cx, r*.25)); if (l > 1. && e < .5) { l = e; id = vec2(cx, r); } }
    float fine = smoothstep(.34, .08, px), seam = step(.86, fract(l*8.)), rim = step(.445, l); vec3 st = mix(vec3(.95,.85,.80), vec3(.90,.70,.70), step(.55, hash21(id*3.7))); st = mix(st, vec3(.97,.92,.86), step(.86, hash21(id*1.3 + 7.)));
    albedo = mix(albedo, st*(1. - .13*seam*fine)*(1. - .16*rim*smoothstep(.7, .2, px)), .85); }
  { float up = smoothstep(5.8, 6.6, wpos.y)*smoothstep(25.9, 25.4, wpos.y); if (up > 0.) { float row = floor(y/1.5); vec2 q = vec2(fract(x/1.7 + .5*mod(row, 2.)) - .5, fract(y/1.5) - .5)*vec2(1.7, 1.5); float ring = smoothstep(.10 + px, .06, abs(length(q) - .5)), fade = smoothstep(.45, .1, px); albedo = mix(albedo, vec3(.86,.82,.80), .6*up); albedo *= 1. - up*(.22*ring*fade + .10*step(.955, fract(y/11.))); } }
  float g = smoothstep(6.55 - px, 6.55, d), w = smoothstep(6.1 - px, 6.1, d)*smoothstep(6.5 + px, 6.5, d);
  albedo = mix(albedo, vec3(.27,.66,.42)*(.93 + .1*noise(vec2(x, y)*.8)), g); albedo = mix(albedo, vec3(1.), w*.95);
  { float riv = step(wpos.z, -146.)*smoothstep(9., 6., wpos.y)*step(.3, wpos.y), drift = riv*smoothstep(.62, .92, noise(vec2(x*.3 + 9., y*.14))*.75 + .55*smoothstep(1.5, 7.5, d)); vec2 u = vec2(x, y)/.62, c = floor(u), f = fract(u) - .5; float h = hash21(c), a = h*6.3; f += (vec2(fract(h*17.), fract(h*53.)) - .5)*.45; f = vec2(f.x*cos(a) - f.y*sin(a), f.x*sin(a) + f.y*cos(a));
    float on = step(fract(h*91.), .035 + .10*riv + .75*drift), leaf = on*step(length(f*vec2(1., 1.6)), .34), fine = smoothstep(.45, .12, px); vec3 pk = mix(vec3(1.,.62,.77), vec3(1.,.82,.88), fract(h*7.)); albedo = mix(albedo, vec3(1.,.74,.84), drift*mix(.6, .3, fine)); albedo = mix(albedo, pk, leaf*fine*(wpos.y > 60. ? .5 : 1.)); }
  #ifdef CEL
  if (wpos.z < -140. && wpos.y > .3 && wpos.y < 12.) { // the blossoms are no roof: here and there the sun comes through and lies on the road
    float n = noise(vec2(x*.17 + 3. + .05*sin(time*.9), y*.085)) + .42*noise(vec2(x*.55 + .08*sin(time*1.4), y*.36)), e = fwidth(n)*.7 + .004; gGap = smoothstep(.86 - e, .86 + e, n)*smoothstep(12., 10., wpos.y); }
  #endif
  `;

export function paints(k: TrackKit): void {
  k.mat('paint', { color: '#ffffff' }); k.mat('gloss', { color: '#ffffff', spec: 0.55 }); k.mat('steel', { color: '#ffffff', spec: 0.8, foot: 'metal' }); k.mat('sheen', { color: '#ffffff', double: true });
  k.mat('glow', { color: '#ffffff', shade: 'glow', emissive: 0.7 });
  k.mat('road', { color: '#c9bfd2', foot: 'stone', glsl: ROAD });
  k.mat('paving', { tex: 'tiles', color: '#efd9d2', color2: '#cfaeb0', scale: 9, foot: 'stone' });
  k.mat('ground', { tex: 'concrete', color: '#c2b4b8', color2: '#a596a6', color3: '#b3a3ae', scale: 14, surf: { type: 'rough', foot: 'stone' } });
  k.mat('lawn', { tex: 'grass', color: '#8fcf72', color2: '#5fae5c', color3: '#ffd3e4', scale: 10, surf: 'rough' });
  k.mat('court', { tex: 'dirt', color: '#e6bf8e', color2: '#cfa273', scale: 18, surf: { type: 'road', foot: 'dirt' } });
  k.mat('hedge', { tex: 'hedge', color: '#69b65a', color2: '#34804e', color3: '#ffc4da', scale: 6 });
  k.mat('retain', { tex: 'stoneblocks', color: '#c9c6d6', color2: '#8f8cab', color3: '#9fbf8c', scale: 11, surf: 'slick' });
  k.mat('block', { tex: 'brick', color: '#d9d6dd', color2: '#a7a3b4', scale: 9 });
  k.mat('tiled', { tex: 'rooftiles', color: '#ffffff', color2: '#b8b8c8', color3: '#f2f2fa', scale: 4.6 });
  k.mat('wall', { tex: 'plaster', color: '#ffffff', scale: 14 });
  k.mat('wood', { tex: 'planks', color: '#ffffff', color2: '#9a8478', scale: 8 });
  k.mat('blossom', { color: '#ffb0cc', foot: 'leaves', sway: 0.03, glsl: `float a = noise(uv*.42 + wpos.xz*.16) + .30*noise(uv*1.5 + wpos.zy*.5) + n.y*.16, near = smoothstep(.12, .04, fwidth(uv.x)), e = fwidth(a)*.8 + .008; // clumps of blossom in three pots of pink
    albedo = mix(vec3(1.,.40,.62), albedo, smoothstep(.46 - e, .46 + e, a)); albedo = mix(albedo, vec3(1.,.86,.91), smoothstep(.86 - e, .86 + e, a));
    vec2 c = floor(uv*1.5), q = fract(uv*1.5) - .5; float h = hash21(c); q += (vec2(fract(h*17.), fract(h*53.)) - .5)*.5; float an = atan(q.y, q.x) + h*6.3, r = .2 + .09*cos(an*5.); albedo = mix(albedo, vec3(1.,.95,.97), near*step(.72, h)*step(length(q), r));` });
  k.mat('bark', { tex: 'bark', color: '#8a5a56', color2: '#5f3b48', scale: 5, surf: 'scratch' });
  k.mat('sisal', { tex: 'sisal', color: '#e0b87c', color2: '#b98a4c', surf: 'scratch' });
  k.mat('water', { tex: 'water', shade: 'water', color: '#4fb8e2', color2: '#e2fbff', scale: 14, surf: 'water' });
  k.mat('glass', { color: '#d8f2fa', shade: 'glass', alpha: 0.24, double: true, surf: 'slick' });
  k.mat('hazard', { tex: 'hazard', color: '#ffcf33', color2: '#3a2f55', scale: 4 });
  k.mat('mesh', { color: '#5f9c94', double: true, ink: 0, scale: 1.5, glsl: 'vec2 q = abs(fract(vec2(uv.x + uv.y, uv.x - uv.y)) - .5); if (min(q.x, q.y) > .07) discard;' });
}

// ----------------------------------------------------------------------------------------------------------------- shapes

/** Points on part of a circle; 0 degrees = towards +z, 90 = towards +x. */
export const arc = (at: XZ, r: number, a0: number, a1: number, y0: number, y1: number, n: number): V3[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (a0 + (a1 - a0) * t) * RAD; return [at[0] + r * Math.sin(a), y0 + (y1 - y0) * t, at[1] + r * Math.cos(a)]; });
/** Plain paint, coloured by its tint. */
export const flat = <O extends object = object>(tint: Hex | number, at: V3, o?: O): Prim & O => ({ mat: 'paint', tint, at, ...o }) as Prim & O;
/** Ground of any outline ([x, z] points) from height y0 up to y1. */
export function slab(k: TrackKit, outline: XZ[], y0: number, y1: number, o: Prim): void {
  k.extrude(outline.map(([x, z]): XZ => [x, -z]), y1 - y0, { ...o, rot: [-90, 0, 0], at: [0, (y0 + y1) / 2, 0] });
}
/** A ball net, as every school has some: on posts from point to point, `h` high, and exactly as solid as it looks. A cat leaps 4.3 and hauls herself up another 2.2. */
export function net(k: TrackKit, points: V3[], h: number, tint: Hex = TEAL): void {
  const up = ([x, y, z]: V3): V3 => [x, y + h, z]; for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 9)); k.quad(a, b, up(b), up(a), { mat: 'mesh', surf: 'slick' });
    k.deco(() => { for (let j = i > 1 ? 1 : 0; j <= n; j++) k.cyl(0.3, h + 0.4, flat(tint, a.map((v, m) => v + ((b[m] - v) * j) / n) as V3, { sides: 6 })); }); }
}
/** The end of the world, along points of the ground: whoever gets as far as this is fetched. */
export function fence(k: TrackKit, points: V3[], h = 14, t = 1): void {
  for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]], dx = b[0] - a[0], dz = b[2] - a[2]; k.blocker(Math.hypot(dx, dz) + 0.6, h + Math.abs(b[1] - a[1]), t, { at: [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 0.5, (a[2] + b[2]) / 2], rot: Math.atan2(-dz, dx) / RAD, surf: 'kill' }); }
}
/** A sheet high above the gardens, below every way through the air: whoever falls through it is fetched there and then. Down in the streets one ran about between hedges for up to ten seconds. [x0, x1, z0, z1, y, thickness] */
export function sheets(k: TrackKit, list: [number, number, number, number, number, number?][]): void { for (const [x0, x1, z0, z1, y, h = 0.5] of list) k.blocker(x1 - x0, h, z1 - z0, { at: [(x0 + x1) / 2, y, (z0 + z1) / 2], surf: 'kill' }); }
/** Route nodes along points, all alike. */
export const along = (points: V3[], o: Partial<RouteNode> = {}): RouteNode[] => points.map((p) => ({ p, w: W - 0.5, ...o }));
