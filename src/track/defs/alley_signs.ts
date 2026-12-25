// Nine-Volt Alley: signs, shop windows, and the skyline behind it all. Pink arrows show the race, cyan ones another way.
import type { Hex } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { block, E, N, neon, P, S, W } from './alley_city.ts';

export const HOT: Hex = '#ff4f9a', ICE: Hex = '#2fe6ee', SUN: Hex = '#ffb13d', LIME: Hex = '#5cff9d', LILA: Hex = '#b98aff', CREAM: Hex = '#fff1dc', INK: Hex = '#1a1038';
/** The way a wall looks, and with it everything that hangs on it: `rot` for props and signs, and which way is out. */
export const LOOKS = { n: { rot: N, u: 0, v: 1 }, s: { rot: S, u: 0, v: -1 }, e: { rot: E, u: 1, v: 0 }, w: { rot: W, u: -1, v: 0 } } as const;
export type Looks = keyof typeof LOOKS;

/** Writing on a wall. `u`, `v` = a point of the wall, `y` = its middle. */
const DIM = 0.62; // neon that is right next to the road must not drown its own letters
export function board(k: TrackKit, u: number, y: number, v: number, looks: Looks, size: [number, number], text: string, fg: Hex, o: { left?: boolean; bg?: Hex; border?: Hex; glow?: number; font?: 'display' | 'hand' | 'serif' | 'pixel' | 'brush'; icon?: 'arrow' | 'arrowL' | 'arrowR' | 'arrowU' | 'chevrons' | 'fish' | 'paw' | 'cat' | 'heart' | 'skull' } = {}): void {
  const L = LOOKS[looks], { left, ...r } = o; k.sign({ at: P(u + L.u * 0.12, y, v + L.v * 0.12), rot: left ? [0, L.rot, 180] : L.rot, size, fg, ...(text ? { text } : {}), ...r, glow: (o.glow ?? 1.7) * DIM }); // `left`: chevrons stood on their head point the other way
}

/** A lit box that sticks out over the street, written downwards, readable from both sides: what a neon alley is made of. */
export function blade(k: TrackKit, u: number, y: number, v: number, looks: Looks, text: string, color: Hex, o: { w?: number; border?: Hex } = {}): void {
  const L = LOOKS[looks], w = o.w ?? 3.4, h = text.length * w * 0.8 + 1, d = w / 2 + 0.8, along = L.u ? 0 : 1; const cu = u + L.u * d, cv = v + L.v * d;
  k.deco(() => { k.box(along ? 0.6 : w + 0.3, h + 0.3, along ? w + 0.3 : 0.6, { mat: 'signBox', at: P(cu, y - 0.15, cv) }); for (const q of [0.12, 0.88]) k.box(along ? 0.25 : 0.9, 0.25, along ? 0.9 : 0.25, { mat: 'iron', at: P(u + L.u * 0.45, y + h * q, v + L.v * 0.45) }); });
  for (const q of [-1, 1]) k.sign({ at: along ? P(cu + q * 0.33, y + h / 2, cv) : P(cu, y + h / 2, cv + q * 0.33), rot: along ? (q > 0 ? E : W) : q > 0 ? N : S, size: [w, h], text: [...text].join('\n'), fg: color, border: o.border ?? color, glow: 1.5 * DIM });
}

/** A lit shop window: somebody is always in. `who`: 'humans' or 'cats'. */
export function shop(k: TrackKit, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, looks: Looks, who: 'humans' | 'cats' = 'cats', frame = 'lacquer'): void {
  const L = LOOKS[looks], t = 0.25; k.deco(() => {
    if (L.u) { block(k, u0, u0 + L.u * t, y0, y1, v0, v1, { mat: who }); for (const [a, b, c, d] of [[v0 - 0.4, v0, y0, y1], [v1, v1 + 0.4, y0, y1], [v0 - 0.4, v1 + 0.4, y1, y1 + 0.5], [v0 - 0.4, v1 + 0.4, y0 - 0.5, y0]]) block(k, u0, u0 + L.u * 0.7, c, d, a, b, { mat: frame }); }
    else { block(k, u0, u1, y0, y1, v0, v0 + L.v * t, { mat: who }); for (const [a, b, c, d] of [[u0 - 0.4, u0, y0, y1], [u1, u1 + 0.4, y0, y1], [u0 - 0.4, u1 + 0.4, y1, y1 + 0.5], [u0 - 0.4, u1 + 0.4, y0 - 0.5, y0]]) block(k, a, b, c, d, v0, v0 + L.v * 0.7, { mat: frame }); }
  });
}

/** A gate of glass tubes across a way, with its name over it. The way runs along u (`looks` w or e) or v (n or s). */
export function gate(k: TrackKit, u: number, v: number, half: number, y0: number, h: number, looks: Looks, text: string, mat = 'cyan', color = ICE): void {
  const L = LOOKS[looks], at = (q: number, y: number) => (L.u ? P(u, y, v + q * half) : P(u + q * half, y, v)); neon(k, [at(-1, y0), at(-1, y0 + h), at(1, y0 + h), at(1, y0)], mat, 0.22);
  if (text) k.sign({ at: at(0, y0 + h + 1.7).map((x, i) => x + [-L.u, 0, L.v][i] * 0.2) as [number, number, number], rot: L.rot, size: [half * 2 + 1, 2.7], text, fg: color, bg: INK, border: color, glow: 1.6 * DIM });
}

/** Pink chevrons along the outside of a bend, pointing right (or left) for whoever looks at them. */
export function chevrons(k: TrackKit, at: [number, number, number, Looks][], left = false, size: [number, number] = [9, 3]): void { for (const [u, y, v, looks] of at) board(k, u, y, v, looks, size, '', HOT, { icon: 'chevrons', bg: INK, glow: 1.6, left }); }

// ---------------------------------------------------------------------------------------------------- paint

const seg = (ax: number, ay: number | string, bx: number, by: number | string, r: number): string => `{ vec2 a = vec2(${ax.toFixed(2)}, ${typeof ay === 'string' ? ay : ay.toFixed(2)}), ba = vec2(${bx.toFixed(2)}, ${typeof by === 'string' ? by : by.toFixed(2)}) - a; d = min(d, length(p - a - ba*clamp(dot(p - a, ba)/dot(ba, ba), 0., 1.)) - ${r.toFixed(2)}); }`;
/** Shadow play in a lit window. p = position in one pane (x -2.7..2.7, y from the sill). */
const pane = (draw: string, warm: string): string => `
  vec2 q = vec2(abs(n.x) > .5 ? wpos.z : wpos.x, wpos.y); float C = 5.4, i = floor(q.x/C); vec2 p = vec2((fract(q.x/C) - .5)*C, q.y - 1.4); float bob = sin(time*1.7 + i*2.4)*.07, h = hash21(vec2(i, 3.)), d = 9.;
  ${draw}
  float glow = 1. - .35*length(vec2(p.x/3.4, (p.y - 3.6)/4.6)); vec3 c = ${warm}*glow; c = mix(vec3(.13, .04, .16), c, smoothstep(-.03, .05, d)); c *= step(.07, abs(p.x - 2.7))*step(.07, abs(p.x + 2.7));
  albedo = c*.6; emissive = c*.75;`;
const ear = (x: number, y: string, lean: number): string => `{ vec2 e = p - vec2(${x.toFixed(2)}, ${y}); e.x -= e.y*${lean.toFixed(2)}; d = min(d, max(abs(e.x) - .26*(1. - e.y/.62), -e.y)*.85); }`;
const tail = (x: number, y: number, r: number): string => `{ vec2 e = p - vec2(${x.toFixed(2)}, ${y.toFixed(2)}); d = min(d, max(abs(length(e) - ${r.toFixed(2)}) - .11, max(e.y - .5 - bob*6., -e.x - .1))); }`;
/** One human on a cushion, one cat on a stool who pays for this. */
const HUMANS = `p.x += .35; ${seg(-1, 1.2, -1, 2.5, 0.78)} ${seg(-1.6, 2.75, -0.4, 2.75, 0.48)} ${seg(-2.2, 0.5, 0.2, 0.5, 0.42)} ${seg(-1.95, 2.7, -2.15, 1.1, 0.2)} ${seg(-0.05, 2.7, 0.15, 1.1, 0.2)} ${seg(-1, 3.2, -1, 4.2, 0.26)} ${seg(-1, '4.2 + bob', -0.98, '4.5 + bob', 0.56)} if (h > .5) ${seg(-1, '5.1 + bob', -1, '5.25 + bob', 0.24)}
  ${seg(1.55, 0.1, 1.55, 1.3, 0.12)} ${seg(1.2, 1.4, 1.9, 1.4, 0.14)} ${seg(1.55, 2, 1.5, 2.55, 0.5)} ${seg(1.44, 3.4, 1.5, 3.4, 0.44)} ${ear(1.16, '3.68', -0.25)} ${ear(1.78, '3.68', 0.25)} ${seg(1.15, 2.8, -0.4, '4.85 + .2*sin(time*7. + i)', 0.14)} ${tail(1.9, 1.9, 0.55)}`;
const CATS = `p.x += h*1.6 - .8; ${seg(-0.6, 0.6, -0.6, 1.4, 0.8)} ${seg(-0.72, '2.7 + bob', -0.5, '2.7 + bob', 0.6)} ${ear(-1.02, '3.12 + bob', -0.25)} ${ear(-0.2, '3.12 + bob', 0.25)} ${tail(0.3, 1.05, 0.85)} ${seg(-3.4, 5.6, 3.4, 5.6, 0.12)} ${seg(1, 6.1, 1.02, 6.3, 0.42)} ${seg(-1.6, 6, -0.4, 6, 0.28)}`;

/** The rest of the city, painted on the sky: three rows of towers in the haze, searchlights over them. East is an = 0. */
export const SKYLINE = `
  float an = atan(dir.z, -dir.x), y = dir.y; vec3 c = base;
  for (int i = 0; i < 2; i++) { float f = float(i), t = atan(an + .62 - 1.3*f, max(y, .001)) - sin(time*(.21 + .08*f) + f*2.)*.45; c += mix(vec3(.12, .5, .75), vec3(.8, .22, .55), f)*smoothstep(.05, 0., abs(t))*smoothstep(.7, .05, y)*step(0., y)*.4; }
  for (int i = 0; i < 3; i++) { float f = float(i), x = (an/6.28318 + .5)*(84. - 13.*f), id = floor(x), w = x - id, r = hash21(vec2(id, 3.7 + f*9.1)), h = .03 + (.17 - .035*f)*r*r;
    vec3 wall = mix(vec3(.3, .125, .4), vec3(.1, .045, .22), f*.5); vec2 g = vec2(w*7., y*165.), cell = floor(g); float q = hash21(cell + id*13.1 + f*71.);
    wall += (q > .95 ? vec3(.15, .9, 1.) : q > .9 ? vec3(1., .2, .55) : vec3(1., .66, .3))*step(.7, q)*step(.18, fract(g.x))*step(fract(g.x), .82)*step(.34, fract(g.y))*(.2 + .2*f)*smoothstep(0., .03, y);
    if (r > .72) wall += (hash21(vec2(id, 5.)) > .5 ? vec3(1., .12, .45) : vec3(.1, .8, .95))*(smoothstep(.06, .02, abs(w - .5)) + smoothstep(.006, .002, abs(y - h + .006)))*(.35 + .2*f);
    c = mix(c, wall, step(y, h)); }
  return c;`;

export function signMats(k: TrackKit): void {
  k.mat('signBox', { color: '#241640', spec: 0.4 }); k.mat('humans', { color: '#ffd59a', scale: 1, glsl: pane(HUMANS, 'vec3(1., .62, .3)') }); k.mat('cats', { color: '#ffd59a', scale: 1, glsl: pane(CATS, 'mix(vec3(1., .5, .28), vec3(.95, .35, .6), h)') });
}
