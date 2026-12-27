// CIRQUE DU SOMMEIL, part 1: the plan. Where everything is, the light, the paints, and the few shapes all the other parts are built from.
// About 4 units per metre, so a big top is as big as one looks to a cat. +x is east, -z is north. The tent lies in the middle, popcorn alley south of it, the magician's open-air stage
// east, the hall of mirrors south-west. Everything that has a place has it here, so that the Backside can run the same circus the other way.
import type { DeepPartial, Hex, RouteNode, StyleSpec, V3 } from '../../core/types.ts';
import type { Prim, TrackKit } from '../kit.ts';

export type XZ = [number, number];
export const RAD = Math.PI / 180;

/** The floors, from the sawdust up. */
export const Y = { ground: 0, stage: 15, wire: 36, west: 34, net: 23.5, nest: 47, crown: 84 } as const;
/** Half the width of the road at the fair, and on the wooden decks in the tent. */
export const W = 8.5, DECK = 7;
/** Where the finish line is (heading north towards the big top). */
export const LINE_Z = 178;

/** The big top: a stadium round the line z = 0 between x = -axis and +axis, `r` to all sides. */
export const TENT = { axis: 88, r: 95, eaves: 22, seats: 61, door: 95 } as const;
/** The king poles, and what hangs between them. [x, z] */
export const POLES: XZ[] = [[88, 16], [29, 3], [-45, 7], [-101, 0]];
/** How far a place is from the middle line of the tent, 1 = at its outside wall. */
export const depth = (x: number, z: number): number => Math.hypot(Math.max(0, Math.abs(x) - TENT.axis), z) / TENT.r;
/** The last pole comes out through a ring as wide as this, and with it whoever climbs it. */
export const BALE = 7.4;
/** Height of the canvas there. It hangs from the poles and swings out towards the eaves. */
export function canvas(x: number, z: number): number {
  const d = Math.min(1, depth(x, z)), k = 1 - d; let peak = 0; for (const [px] of POLES) peak = Math.max(peak, 1 - Math.abs(x - px) / 26);
  return TENT.eaves + 62 * k ** 1.1 + 9 * Math.max(0, peak) ** 1.6 * k ** 3;
}
/** A place on a stadium line at distance `r` from the axis, `s` units along it: from the door in the south westwards, once round. */
export function round(r: number, s: number): { p: XZ; out: XZ } {
  const a = TENT.axis, q = Math.PI * r, L = 4 * a + 2 * q; s = ((s % L) + L) % L; const cap = (cx: number, u: number, from: number): { p: XZ; out: XZ } => { const t = from + u / r, o: XZ = [Math.sin(t), Math.cos(t)]; return { p: [cx + o[0] * r, o[1] * r], out: o }; };
  if (s < a) return { p: [-s, r], out: [0, 1] }; s -= a; if (s < q) return cap(-a, -s, 0); s -= q; if (s < 2 * a) return { p: [-a + s, -r], out: [0, -1] }; s -= 2 * a; if (s < q) return cap(a, -s, Math.PI); return { p: [a - (s - q), r], out: [0, 1] };
}
export const girth = (r: number): number => 4 * TENT.axis + 2 * Math.PI * r;

/** Openings in the wall of the tent: `u` = their middle along the wall from the front door westwards, width, height. The front door, the corner kids lift, the back door. */
export const DOORS = [{ u: 0, w: 25, h: 17 }, { u: 22, w: 17, h: 7.4 }, { u: 667, w: 19, h: 9.5 }] as const;
/** The benches: first row, its height, how many, and where there are none (units along the first row from the door westwards; negative = east of it). */
export const SEATS = { r0: TENT.seats, y0: 3.2, rows: 6, deep: 5, high: 2.35, gaps: [[-46, 10]] as [number, number][] } as const;
/** Near enough to the road for a face: these in the first row are real spectators. */
export const SHOT = (x: number, z: number): boolean => (z > 40 && x > -20) || (z < -40 && x > -20 && x < 150);

/** Ring one: the road winds up round the pyramid of sleepers. */
export const RING1 = { at: [88, 16] as XZ, r: 32 };
/** The deck on which the elephant stands, across the road: from x0 (where one comes) to x1 (the curtain). */
export const LANE_Z = -16;
export const ELEPHANT = { tip: 89, head: 63, rump: 45, back: 32.4, belly: 24.2 } as const;
export const CURTAIN_X = 36;
/** Wire from platform to platform, then a leap through the hoop. */
export const WIRE = { x0: 23, x1: -37, gap: 3.1, /** z of the fourth, which leads to the trapezes */ far: -8 } as const;
export const HOOP = { ramp: -45, edge: -52, land: -69 } as const;
/** The trapezes come back to the second platform, wait a moment, and swing up to the crow's nest on the last pole. `x`, `y` = the pivot, `z` = the lane, `r` = length, `back`..`far` = the angles between which they swing; one of the `n` arrives every `every` seconds. */
export const SWING = { x: -66, y: 68.4, z: -2.2, r: 30, back: -21.5, far: 51, n: 5, every: 0.51, gap: 1.1 } as const;
/** Round the last pole on the western deck, into the cannon. */
export const TURN = { at: [-98, 0] as XZ, r: 16 };
export const CANNON = { x: -84, z: 16 } as const;
export const FLIGHT: V3[] = [[-72, 40, 16], [-40, 55, 16], [8, 66, 15], [62, 69, 12], [104, 65, 9], [124, 59.6, 7], [158, 42, 4], [190, 19, 1], [212, 1.5, 0]];
/** The hole the first of today's cannonballs has left in the canvas. */
export const HOLE: V3 = [123, 60, 7];

/** Down the outside of the tent, from the crown of the last pole towards the hall of mirrors: [x, z], the height is the canvas's. */
export const SLIDE: XZ[] = [[-108, 0], [-116, 1], [-124.5, 5], [-132, 12.5], [-138, 23], [-142, 36], [-145, 50], [-147, 63], [-148.5, 75]];
/** Under the seats: in under the lifted canvas, round behind everybody's backs, out at the back door. */
export const SNEAK = { r: 78, w: 5.2, s0: 46, s1: 556 } as const;
/** Outside in the east: a mattress, a bend to the right, the magician, his hat. */
export const LANDING: V3 = [212, 0, 0];
export const STAGE = { bend: { at: [226, 32] as XZ, r: 32 }, x: 258, box: 62, hat: 104 } as const;

/** The hall of mirrors. Out of the other hat, south, kick off to the east, kick off to the south. */
export const HALL = { x0: -176, x1: -72, z0: 103, z1: 218, h: 13 } as const;
export const HAT2: V3 = [-150, 0, 112];
export const KICK1: V3 = [-150, 0, 168], KICK2: V3 = [-102, 0, 168];
/** The way home, with the parade outside of it. */
export const HOME = { z: 239, r: 34, x1: -34 } as const;
export const PARADE = { side: 15.5, top: 6.2, gap: 21, speed: 7 } as const;

// ------------------------------------------------------------------------------------------------------------------ light

/** Lap one is the matinee, lap two the evening show, lap three the gala. */
export const STYLE: DeepPartial<StyleSpec> = {
  sky: { top: '#2b86e0', mid: '#a9e0fb', bottom: '#e6f5e4', clouds: { color: '#ffffff', shadow: '#a8b8ee', amount: 0.5, speed: 0.7, style: 'puffy' } },
  fog: { color: '#bfe2f4', near: 190, far: 1100, max: 0.75 },
  sun: { dir: [0.42, 0.78, 0.5], color: '#fff2cf', intensity: 0.95, shadow: '#6a4aa8', shadowStrength: 0.55 },
  ambient: { sky: '#fff2dc', ground: '#e8bb98', intensity: 0.44 },
  shade: { steps: 2, softness: 0.03, wobble: 0.2, hatch: 'halftone', hatchStrength: 0.25, hatchScale: 6, rim: 0.4, rimColor: '#fff0c0', ao: 0.5, brush: 0.35 },
  ink: { color: '#3a1530', width: 2, strength: 0.95, wobble: 1.1, boil: 6, fadeNear: 80, fadeFar: 420 },
  bloom: { strength: 0.35, threshold: 1, radius: 0.75 },
  grade: { saturation: 1.16, contrast: 1.05, temperature: 0.05, vignette: 0.14, paper: 0.25 },
  wind: { dir: [-0.8, 0, 0.3], strength: 1 },
  looks: {
    evening: {
      sky: { top: '#4a5fc4', mid: '#ffb98a', bottom: '#ffe0a8', clouds: { color: '#ffe3cc', shadow: '#c07ab0', amount: 0.55 } }, fog: { color: '#f7bfa0', near: 170, far: 1000 },
      sun: { dir: [0.62, 0.42, 0.52], color: '#ffc27a', intensity: 0.92, shadow: '#6a3f9c', shadowStrength: 0.6 }, ambient: { sky: '#ffd9c0', ground: '#d99a9a', intensity: 0.42 },
    },
    gala: {
      sky: { top: '#141a52', mid: '#4b3a94', bottom: '#b25a9c', clouds: { color: '#7f6cc4', shadow: '#33296e', amount: 0.4 }, stars: { amount: 1 }, disc: { dir: [-0.45, 0.42, -0.7], size: 0.07, color: '#fff3cf', glow: 0.7, kind: 'moon' } }, fog: { color: '#4d3f92', near: 150, far: 900 },
      sun: { dir: [-0.42, 0.72, 0.4], color: '#c9c4ff', intensity: 0.62, shadow: '#2a1f66', shadowStrength: 0.6 }, ambient: { sky: '#a99cf0', ground: '#8a5aa0', intensity: 0.5 }, bloom: { strength: 0.6, threshold: 0.95 },
    },
  },
  // the evening comes on in the middle of the second lap's popcorn alley, the night with the last lap
  wear: (c) => (c.lap >= 3 ? 'gala' : c.lap === 2 ? 'evening' : ''), fade: 4, ambientFx: [{ kind: 'dust', amount: 0.3, color: '#fff0d8', look: '' }, { kind: 'dust', amount: 0.3, color: '#ffd9a0', look: 'evening' }, { kind: 'confetti', amount: 0.8, look: 'gala' }],
};

// ----------------------------------------------------------------------------------------------------------------- paints

export const RED: Hex = '#e2324c', CREAM: Hex = '#fff1d6', GOLD: Hex = '#ffc83a', BLUE: Hex = '#2f6fd0', NAVY: Hex = '#2a2458', PLUM: Hex = '#5b3f9a', TEAL: Hex = '#2fa8a0', PINK: Hex = '#ff86b0', WHITE: Hex = '#fffaf0', INK: Hex = '#33183a', GREEN: Hex = '#57b85a', GREY: Hex = '#a9a3bd', WOOD: Hex = '#d39a5c', ORANGE: Hex = '#ff8a3c';

/** Twenty-six red stripes and as many cream ones; `uv.x` counts them, `uv.y` = units from the middle. The daylight comes through, and after dark the light of the show. */
const CANVAS = `float f = fract(uv.x*.5), w = fwidth(uv.x)*.5 + .002, red = smoothstep(.5 - w, .5 + w, f)*(1. - smoothstep(1. - w, 1., f)); albedo = mix(vec3(1.,.93,.80), vec3(.80,.10,.19), red);
  albedo *= (1. - .08*step(fract(uv.y/9.5), .04))*(.96 + .06*noise(wpos.xz*.09)); emissive += albedo*LAMP;`;

/** Silvered glass, bent: bands of sky and light that slide as one runs past. */
const MIRROR = `vec3 V = normalize(cameraPosition - wpos), R = reflect(-V, n); float y = R.y*1.4 + .3*sin(wpos.y*.8 + R.x*3.); vec3 sky = mix(vec3(.55,.62,.95), vec3(.80,.93,1.), smoothstep(-.4, .7, y)); float a = dot(R.xz, vec2(.8,.6))*4. + wpos.y*.12;
  albedo *= sky*(.86 + .22*smoothstep(.55, .95, sin(a*3.)) + .1*sin(a*7. + 1.)); emissive += albedo*.16;`;

/** `lamp` = what light the canvas gives back by itself, as a vec3. */
export function paints(k: TrackKit, lamp = 'mix(vec3(.17,.14,.11), vec3(.12,.05,.07), clamp(uWear.y, 0., 1.))'): void {
  k.mat('paint', { color: '#ffffff' }); k.mat('gloss', { color: '#ffffff', spec: 0.55 }); k.mat('sheen', { color: '#ffffff', double: true }); k.mat('glow', { color: '#ffffff', shade: 'glow', emissive: 0.8 });
  k.mat('sawdust', { color: '#f6cf87', foot: 'dirt', glsl: `float n = noise(uv*.1)*.55 + noise(uv*.45)*.45, chip = step(.84, noise(uv*2.4)); albedo *= .9 + .16*n; albedo = mix(albedo, vec3(1.,.93,.72), chip*.55);` });
  k.mat('deck', { tex: 'planks', color: '#f3cf92', color2: '#c08a52', scale: 9 });
  k.mat('grass', { tex: 'grass', color: '#5f9c50', color2: '#47833f', color3: '#e8dfae', scale: 10, surf: 'rough' });
  k.mat('floor', { color: '#d9a566', surf: { type: 'rough', foot: 'dirt' }, glsl: `float n = noise(uv*.12)*.6 + noise(uv*.5)*.4, chip = step(.83, noise(uv*2.6)); albedo *= .88 + .2*n; albedo = mix(albedo, vec3(1.,.87,.6), chip*.45);` });
  k.mat('sisal', { tex: 'sisal', color: '#e0b67a', color2: '#a9743c', scale: 4, surf: 'scratch' });
  k.mat('canvas', { color: '#ffffff', double: true, surf: 'slick', glsl: CANVAS.replace('LAMP', lamp) });
  k.mat('flag', { color: '#ffffff', double: true, sway: 0.02 }); k.mat('plush', { color: '#ffffff', foot: 'carpet' }); k.mat('bench', { tex: 'planks', color: '#e9b673', color2: '#a8713f', scale: 7 }); k.mat('timber', { tex: 'planks', color: '#b98552', color2: '#7a5030', scale: 6 });
  k.mat('suit', { tex: 'fabric', color: '#ffffff', scale: 5 }); k.mat('dotty', { tex: 'dots', color: '#ffffff', color2: '#fff1d6', scale: 2 });
  k.mat('net', { color: '#ffffff', double: true, ink: 0, glsl: 'vec2 g = abs(fract(uv*.55) - .5), w = fwidth(uv*.55)*.6 + .055; if (max(g.x, g.y) < .5 - w.x) discard;' });
  k.mat('slick', { color: '#ffffff', surf: 'slick' });
  k.mat('mirror', { color: '#ffffff', spec: 0.9, glsl: MIRROR }); k.mat('hallfloor', { tex: 'checker', color: '#fff0da', color2: '#8a63c4', color3: '#5b3f9a', scale: 16 }); k.mat('floatdeck', { tex: 'planks', color: '#ffffff', color2: '#d8b48a', scale: 8 }); k.mat('street', { color: '#e8a7a0', foot: 'dirt', glsl: 'albedo *= .92 + .12*noise(uv*.3); albedo = mix(albedo, vec3(1.,.95,.84), .5*step(.86, noise(uv*2.1)));' }); k.mat('quilt', { tex: 'gingham', color: '#7f9fe6', color2: '#fff1d6', scale: 9, foot: 'cloth' }); k.mat('stripe', { tex: 'stripes', color: '#ffffff', color2: '#fff1d6', scale: 6 }); k.mat('chequer', { tex: 'checker', color: '#fff6e4', color2: '#3a2a50', scale: 5.6 });
  k.mat('hill', { tex: 'grass', color: '#ffffff', color2: '#dcecd0', scale: 60 }); k.mat('pane', { color: '#dff4ff', shade: 'glass', alpha: 0.2 }); k.mat('cornheap', { color: '#fff0c4', glsl: 'vec3 q = wpos*1.1; float d = noise(q.xz + q.y) * .6 + noise(q.zy*1.7) * .4; albedo = mix(vec3(.94,.74,.42), albedo, smoothstep(.3, .62, d));' }); k.mat('beam', { color: '#ffffff', shade: 'glass', alpha: 0.13, double: true, ink: 0 }); k.mat('dark', { color: '#3a2b63' });
  k.mat('popcorn', { color: '#fff0c4', surf: { type: 'rough', foot: 'paper' }, glsl: 'vec2 c = floor(uv*.9), f = fract(uv*.9) - .5; float d = length(f + .25*vec2(noise(c*3.1), noise(c*5.7)) - .12); albedo = mix(vec3(.93,.72,.42), albedo, smoothstep(.52, .3, d)); albedo *= .86 + .2*noise(uv*2.7);' });
  k.mat('mattress', { tex: 'stripes', color: '#ffffff', color2: '#7fb2ee', color3: '#e2324c', scale: 7, foot: 'cloth' }); k.mat('hay', { tex: 'thatch', color: '#f0cc62', color2: '#c49436', scale: 4, foot: 'leaves' }); k.mat('boards', { tex: 'planks', color: '#d98b62', color2: '#a85c42', scale: 11 });
}

// ----------------------------------------------------------------------------------------------------------------- shapes

export const P = <T extends object>(mat: string, tint?: Hex | number, o?: Partial<Prim> & T): Prim & T => ({ mat, tint, ...o }) as Prim & T;
export const n = (p: V3, w: number, o: Partial<RouteNode> = {}): RouteNode => ({ p, w, ...o });
/** Nodes round a bend: from angle a to angle b (degrees, 0 = south of its middle, 90 = east), heights in between. */
export const bend = (c: XZ, r: number, a: number, b: number, y0: number, y1: number, w: number, m = 6): RouteNode[] => Array.from({ length: m + 1 }, (_, i) => { const u = i / m, t = (a + (b - a) * u) * RAD; return n([c[0] + Math.sin(t) * r, y0 + (y1 - y0) * u, c[1] + Math.cos(t) * r], w); });
export type Pt = { p: V3; w?: number };
export const arc = (c: XZ, r: number, a: number, b: number, y0: number, y1: number, m = 8, w?: number): Pt[] => bend(c, r, a, b, y0, y1, w ?? 0, m).map((q) => (w === undefined ? { p: q.p } : { p: q.p, w }));
