// FISHBONE HARBOR, part 1: the paint box, and the few shapes and helpers everything else is drawn with.
import { ShapeUtils, Vector2 } from 'three';
import { clamp01, lerp } from '../../core/math.ts';
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';
import { FOAM, PAWS, PUDDLE, SEEP, WATER } from './harbor_look.ts';

/** Height of the water. The quay is at 0, the hall at 12, its loft at 20, the lighthouse gallery at 34. */
export const W = -5;

export const C = {
  cream: '#fff0d6', white: '#fff9ee', shell: '#f7d9bf', red: '#e0523f', coral: '#f0826a', salmon: '#f5a58e', rope: '#efc15a', honey: '#e2ab64', wood: '#b98455', bark: '#7b5a4c', dark: '#3a3350', iron: '#4d5a72',
  steel: '#a8bccb', teal: '#2f8a8c', pine: '#1f5f68', slate: '#5d8291', sky: '#9fd3e6', ice: '#d2f0f8', blue: '#3f78ad', navy: '#33456f', pink: '#f3a7b2', mint: '#a9d8c6', lamp: '#ffd98a', moss: '#7f9f63',
} as const satisfies Record<string, Hex>;

export function paints(k: TrackKit): void {
  k.mat('paint', { color: '#ffffff', foot: 'wood' }); k.mat('gloss', { color: '#ffffff', spec: 0.55, foot: 'metal' }); k.mat('cloth', { color: '#ffffff', double: true, foot: 'cloth' });
  k.mat('lamp', { color: '#ffffff', shade: 'glow', emissive: 0.9 }); k.mat('slick', { color: '#ffffff', spec: 0.3, surf: 'slick' });
  k.mat('water', { color: '#ffffff', surf: 'water', ink: 0.6, glsl: WATER });
  // laid on top of roads and walls: paint that has been walked on, the tracks of those who did, and what the tide left
  k.mat('mark', { color: '#ffffff', ink: 0, double: true, glsl: 'vec2 q = wpos.xz + wpos.y*vec2(.7, -.4); if(noise(q*1.3)*.5 + noise(q*5.1)*.5 < .31) discard; albedo *= .9 + .2*noise(q*2.7);' });
  k.mat('paws', { color: '#ffffff', ink: 0, glsl: PAWS }); k.mat('puddle', { color: '#ffffff', shade: 'glass', alpha: 0.9, ink: 0, glsl: PUDDLE }); k.mat('seep', { color: '#ffffff', shade: 'glass', alpha: 0.9, ink: 0, glsl: SEEP }); k.mat('foam', { color: '#fffaf0', ink: 0, double: true, glsl: FOAM });
  // what you race on is warm and pale; what you do not is cool or dark
  k.mat('flags', { tex: 'sandstone', color: '#ead3b9', color2: '#b48f7c', color3: '#dfc0a2', scale: 9 });
  k.mat('cobble', { tex: 'cobble', color: '#9c9aae', color2: '#77738c', scale: 6 });
  k.mat('quay', { tex: 'stoneblocks', color: '#90a0a4', color2: '#647680', color3: '#7da070', scale: 9 });
  k.mat('deck', { tex: 'planks', color: '#eab86e', color2: '#a5693a', scale: 11 });
  k.mat('plank', { tex: 'planks', color: '#d9cbb6', color2: '#8d7768', scale: 12 }); // bleached by salt and sun
  k.mat('timber', { tex: 'planks', color: '#8f7062', color2: '#574448', scale: 12 }); k.mat('gloom', { tex: 'planks', color: '#4a3a4c', color2: '#2c2238', scale: 12 }); // the underside of the pier
  k.mat('ramp', { tex: 'planks', color: '#f6c65c', color2: '#c98a35', scale: 9, surf: 'ramp' });
  k.mat('sisal', { tex: 'sisal', color: '#e6ba68', color2: '#a87538', surf: 'scratch', scale: 4 });
  k.mat('box', { tex: 'corrugated', color: '#ffffff', color2: '#d69a78', scale: 6, foot: 'metal' });
  k.mat('girder', { tex: 'girder', color: '#f4b43c', color2: '#8a5a3a', color3: '#e07a3c', scale: 4 });
  k.mat('concrete', { tex: 'concrete', color: '#e6d6c4', color2: '#bda99a', color3: '#cbb8a8', scale: 12 });
  k.mat('yard', { tex: 'concrete', color: '#a7a4b0', color2: '#86829a', color3: '#8f8ba0', scale: 14 });
  // the only cold place on the lap. Blue enough to stay blue where the sun falls in
  k.mat('ice', { tex: 'ice', color: '#b4e4f6', color2: '#74b9de', color3: '#5a9fca', scale: 16, surf: 'ice', spec: 0.5, glsl: 'albedo *= vec3(.80,.97,1.08);' });
  k.mat('iceBlock', { color: '#9fd9f0', spec: 0.8, surf: 'slick', glsl: 'float d = (wpos.x*.62 + wpos.z*.78)*.8 + wpos.y, s = fract(d*.071 + .12*noise(wpos.xz*.09)); float streak = step(s, .11) + step(abs(s - .19), .022); albedo = mix(albedo, vec3(.80,.96,1.), streak*.6); albedo *= .84 + .2*noise(vec2(wpos.x + wpos.z, wpos.y)*.11 + 5.); emissive = albedo*.09;' });
  k.mat('tiles', { tex: 'tiles', color: '#e4f1f4', color2: '#aac6d2', color3: '#6fb0c8', scale: 18, spec: 0.4 });
  k.mat('hall', { tex: 'corrugated', color: '#aed3e2', color2: '#83aec4', scale: 11, foot: 'metal' });
  k.mat('grate', { tex: 'grate', color: '#cfdbe6', color2: '#56718c', scale: 4 });
  k.mat('plaster', { tex: 'plaster', color: '#ffffff', color3: '#f1e6dc', scale: 20 });
  k.mat('stone', { tex: 'stoneblocks', color: '#ffffff', color2: '#b9a9a4', scale: 8 });
  k.mat('roof', { tex: 'rooftiles', color: '#d9664c', color2: '#a3463f', color3: '#e89a72', scale: 5 });
  k.mat('rock', { tex: 'rock', color: '#9a93a2', color2: '#6d6680', scale: 11, surf: 'slick' });
  // sea stacks and the lighthouse rock: laid down in layers, dark where the tide reaches
  k.mat('crag', { color: '#a79cab', surf: 'slick', glsl: 'float y = wpos.y + 1.6*noise(wpos.xz*.16) + .5*noise(wpos.xz*.7), l = floor(y/1.7), h = hash21(vec2(l, 3.)), e = fract(y/1.7); albedo = mix(albedo, mix(vec3(.47,.42,.56), vec3(.80,.70,.68), h), .62); albedo *= 1. - .34*smoothstep(.12,.06,e); albedo = mix(albedo, vec3(.30,.36,.38), smoothstep(-2.6,-3.4,wpos.y + .5*noise(wpos.xz*.5))*.7);' });
  k.mat('strip', { color: '#c9edf5', shade: 'glass', alpha: 0.3 }); k.mat('pane', { color: '#bfe6ee', shade: 'glass', alpha: 0.28 });
  k.mat('beam', { color: '#ffe9b0', shade: 'holo', emissive: 0.25, alpha: 0.3 }); k.mat('shaft', { color: '#ffcf96', shade: 'holo', emissive: 0.1, alpha: 0.3, glsl: 'alpha *= smoothstep(.0, .5, uv.x)*smoothstep(2., 1.5, uv.x)*smoothstep(22., 13., uv.y)*smoothstep(70., 30., distance(cameraPosition, wpos))*smoothstep(3., 9., distance(cameraPosition, wpos));' }); // 2 wide; never right in front of the eye, never so many that they add up to fog
  k.mat('slit', { color: '#ffd7a0', shade: 'glow', emissive: 1.1 });
  k.mat('carpet', { tex: 'carpet', color: '#4aa39c', color2: '#2f7f7c', scale: 6, foot: 'carpet' }); k.mat('white', { color: '#fff9ee' }); k.mat('warn', { tex: 'hazard', color: '#ffd75e', color2: '#3a3350', scale: 3 });
  k.mat('chequer', { tex: 'checker', color: '#fff6e4', color2: '#3a3350', scale: 5.2 }); k.mat('stoneway', { tex: 'sandstone', color: '#ecd2ac', color2: '#c09a74', color3: '#e0c296', scale: 8 });
  // belts: the arrows run the way they carry you, at the speed they do
  const glow = 'emissive = albedo*.28;'; // readable in the half-light of the hall
  k.mat('beltGo', { tex: 'arrows', color: '#3f98a0', color2: '#ffe27a', scale: 5, scroll: [0, -4.4], glsl: glow, surf: { type: 'road', push: [0, 0, -22] }, foot: 'carpet' });
  k.mat('beltBack', { tex: 'arrows', color: '#c25a55', color2: '#ffd9b8', scale: 5, scroll: [0, -2.6], glsl: glow, surf: { type: 'road', push: [0, 0, 13] }, foot: 'carpet' });
  k.mat('beltLift', { tex: 'arrows', color: '#3f98a0', color2: '#d9fbff', scale: 5, scroll: [0, -2], glsl: glow, surf: { type: 'road', push: [0, 0, -10] }, foot: 'carpet' });
  k.mat('body', { color: '#4f7486', foot: 'metal' }); k.mat('edge', { color: '#f0b93f' }); k.mat('edgeRed', { color: '#e0523f' }); k.mat('shingle', { tex: 'gravel', color: '#6c5f7a', color2: '#453d5c', surf: 'rough' });
  // the walk under the pier: sunlight falls through the gaps between the boards overhead, slanting with the sun
  k.mat('walk', { tex: 'planks', color: '#b2937a', color2: '#5a4650', scale: 12, glsl: 'float s = fract((wpos.x + wpos.z*.32)/9.), b = smoothstep(.0,.04,s)*smoothstep(.26,.22,s); albedo *= mix(vec3(.25,.25,.47), vec3(1.5,1.18,.80), b); emissive = vec3(1.,.62,.30)*b*.42;' });
  k.mat('tarp', { tex: 'stripes', color: '#f2b544', color2: '#fff0d0', scale: 6, foot: 'cloth' }); k.mat('blow', { color: '#e9f4f6', spec: 0.5 }); k.mat('spray', { color: '#f4fbff', shade: 'glass', alpha: 0.62 });
  k.mat('whale', { color: '#5f86a0', spec: 0.35, foot: 'cloth', glsl: 'float x = abs(uv.x), s = fbm(uv*.16); albedo = mix(albedo, vec3(.24,.39,.50), smoothstep(.52,.56,s)*.5); float path = smoothstep(4.6,4.1,x + .5*sin(uv.y*.5)); albedo = mix(albedo, vec3(.60,.76,.80), path*.55); vec2 c = floor(uv*.45), q = fract(uv*.45) - .5; float r = hash21(c); albedo = mix(albedo, vec3(.88,.91,.88), step(.8, r)*smoothstep(.02,-.02, length(q - (r - .9)*vec2(2.,-2.)) - (r - .78)*.8)*.55);' }); // uv.x = 0 along her spine: a paler path to run on
  // knotted mesh: everything between the cords is a hole
  k.mat('net', { color: '#e8bd62', double: true, ink: 0.4, surf: 'scratch', foot: 'cloth', glsl: 'vec2 q = vec2(uv.x + uv.y, uv.x - uv.y)*.72; vec2 g = abs(fract(q) - .5); float cord = min(.5 - g.x, .5 - g.y), knot = length(.5 - g); if(cord > .1 && knot > .2) discard; albedo *= knot < .2 ? .74 : 1.;' });
}

/** Plain paint in any colour. */
export const flat = <O extends object = object>(tint: Hex, at: V3, o: O = {} as O): Prim & O => ({ mat: 'paint', tint, at, ...o });
export const shiny = <O extends object = object>(tint: Hex, at: V3, o: O = {} as O): Prim & O => ({ mat: 'gloss', tint, at, ...o });
export const ghost = { solid: false } as const;

/** Paint lies on top of the tracks. */
const over = (at: V3): V3 => [at[0], at[1] + 0.04, at[2]];
/** Paint on the ground: an outline in [right, ahead] of whoever runs toward `heading` (0 = +z, 90 = +x). */
export function lay(k: TrackKit, pts: [number, number][], at: V3, heading: number, tint: Hex, mat = 'mark'): void {
  const v = pts.map(([x, y]) => new Vector2(x, y)), s = G.shape(); if (ShapeUtils.area(v) < 0) v.reverse(); for (const q of v) G.vert(s, q.x, 0, -q.y, 0, 1, 0, q.x, q.y); for (const t of ShapeUtils.triangulateShape(v, [])) s.i.push(...t); k.add(s, { mat, tint, at: over(at), rot: heading + 180, solid: false });
}
/** A painted ring (or a disc, with r0 = 0). */
export function hoop(k: TrackKit, r0: number, r1: number, at: V3, tint: Hex, mat = 'mark', n = 36): void { const s = G.shape(); for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; for (const r of [r0, r1]) G.vert(s, Math.sin(a) * r, 0, Math.cos(a) * r, 0, 1, 0, r, a * r1); } for (let i = 0; i < n; i++) { const o = i * 2; s.i.push(o, o + 1, o + 3, o, o + 3, o + 2); } k.add(s, { mat, tint, at: over(at), solid: false }); }
/** Words on the ground, to be read by whoever runs toward `heading`. */
export const words = (k: TrackKit, text: string, at: V3, heading: number, size: [number, number], fg: Hex): void => { k.sign({ at, rot: [-90, heading + 180, 0], size, text, fg }); };
/** An arrow w wide and l long, for lay(). */
export const ARROW = (w: number, l: number): [number, number][] => [[-w * 0.2, -l / 2], [w * 0.2, -l / 2], [w * 0.2, l * 0.06], [w / 2, l * 0.06], [0, l / 2], [-w / 2, l * 0.06], [-w * 0.2, l * 0.06]];
/** A strip of tracks or puddles along a road, a finger's breadth above it. Tracks lie lowest, then comes the paint (lay, hoop), and the water covers both: in one plane they would flicker. `off` = how far to the right. */
export function strip(k: TrackKit, pts: { p: V3; bank?: number }[], off: number, w: number, mat: 'paws' | 'puddle' | 'seep', tint: Hex = '#ffffff', step = 3): void {
  if (mat !== 'paws') { pts = beside(pts.map(({ p }) => p), off).map((p) => ({ p })); off = 0; } // they dry up from the edge inwards, so they want their middle in the middle
  k.sweep(pts.map(({ p, bank }) => ({ p: [p[0], p[1] + (mat === 'paws' ? 0.035 : 0.115), p[2]] as V3, bank })), [[off - w, 0], [off + w, 0]], { mat, tint, solid: false, step });
}

/** Smooth curve through [x, y] pairs that never overshoots: hull lines, profiles. */
export function through(P: [number, number][]): (x: number) => number {
  const n = P.length, d = P.slice(1).map((p, i) => (p[1] - P[i][1]) / (p[0] - P[i][0])); const m = P.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (x) => { let i = 0; while (i < n - 2 && x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = clamp01((x - P[i][0]) / h), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]; };
}

/** Surface through f(u, v), both 0..1. Its front is where u runs to the right and v runs up; `flip` turns it round. */
export function skin(f: (u: number, v: number) => V3, nu: number, nv: number, flip = false): Shape {
  const s = G.shape(), e = 0.003, U: number[] = [0], V: number[] = [0]; const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 1; i <= nu; i++) U.push(U[i - 1] + dist(f(i / nu, 0.5), f((i - 1) / nu, 0.5))); for (let j = 1; j <= nv; j++) V.push(V[j - 1] + dist(f(0.5, j / nv), f(0.5, (j - 1) / nv)));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, a = f(Math.min(1, u + e), v), b = f(Math.max(0, u - e), v), c = f(u, Math.min(1, v + e)), d = f(u, Math.max(0, v - e)); const x: V3 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], y: V3 = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    const n: V3 = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = (Math.hypot(...n) || 1) * (flip ? -1 : 1); G.vert(s, ...f(u, v), n[0] / l, n[1] / l, n[2] / l, U[i], V[j]);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, r = q + nu + 1; if (flip) s.i.push(q, r + 1, q + 1, q, r, r + 1); else s.i.push(q, q + 1, r + 1, q, r + 1, r); }
  return s;
}

/** 0..1 with softened ends: hills without a crest that throws cats into the air. */
export const hill = (t: number, e = 0.3): number => { const h = 1 / (1 - e); return t < e ? (h * t * t) / (2 * e) : t > 1 - e ? 1 - (h * (1 - t) * (1 - t)) / (2 * e) : h * (t - e / 2); };

/** 0 before a, 1 after b, gently in between. */
export const ease = (a: number, b: number, x: number): number => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export interface Bit { p: V3; w: number; bank?: number }
/** The same line, `off` units further to the right: for wires that run side by side. */
export const beside = (pts: V3[], off: number): V3[] => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z) || 1; return [p[0] - (z / l) * off, p[1], p[2] + (x / l) * off]; });
/** Walks a road out of straights and turns, so that corners are true arcs. Turns are positive to the right. */
export class Way {
  readonly pts: Bit[] = []; x: number; y: number; z: number; yaw: number; w: number;
  constructor(at: V3, yaw: number, w: number) { [this.x, this.y, this.z] = at; this.yaw = yaw; this.w = w; this.put(0); }
  private put(bank: number): void { this.pts.push({ p: [this.x, this.y, this.z], w: this.w, bank }); }
  go(L: number, o: { y?: number; w?: number; step?: number; soft?: number } = {}): this {
    const n = Math.max(1, Math.round(L / (o.step ?? (o.y === undefined ? 14 : 5)))), x0 = this.x, y0 = this.y, z0 = this.z, w0 = this.w, r = (this.yaw * Math.PI) / 180;
    for (let i = 1; i <= n; i++) { const t = i / n; this.x = x0 + Math.sin(r) * L * t; this.z = z0 + Math.cos(r) * L * t; this.y = lerp(y0, o.y ?? y0, hill(t, o.soft)); this.w = lerp(w0, o.w ?? w0, t); this.put(0); }
    return this;
  }
  turn(R: number, deg: number, o: { y?: number; w?: number; bank?: number; step?: number; soft?: number } = {}): this {
    const n = Math.max(2, Math.ceil(Math.abs(deg) / (o.step ?? 12))), k = Math.sign(deg), r0 = (this.yaw * Math.PI) / 180, cx = this.x - Math.cos(r0) * R * k, cz = this.z + Math.sin(r0) * R * k, y0 = this.y, w0 = this.w, yaw0 = this.yaw;
    for (let i = 1; i <= n; i++) { const t = i / n, a = ((yaw0 - deg * t) * Math.PI) / 180; this.x = cx + Math.cos(a) * R * k; this.z = cz - Math.sin(a) * R * k; this.yaw = yaw0 - deg * t; this.y = lerp(y0, o.y ?? y0, hill(t, o.soft)); this.w = lerp(w0, o.w ?? w0, t); this.put((o.bank ?? 0) * Math.sin(Math.PI * Math.min(1, t * 4, (1 - t) * 4) * 0.5)); }
    return this;
  }
  /** The same way as route nodes, `narrow` units slimmer than the road. */
  nodes(narrow = 1, extra: Partial<RouteNode> = {}): RouteNode[] { return this.pts.map((b) => ({ p: b.p, w: b.w - narrow, ...extra })); }
}
