// WASHDAY HEIGHTS, part 1: paints, and the shapes everything here is built from.
import type { Hex, Motion, MotionContext, RouteNode, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { Shape } from '../geo.ts';
import type { Prim, TrackKit } from '../kit.ts';

export type XZ = [number, number];
export type Span = [number, number];
export const RAD = Math.PI / 180;
/** Unit vectors (x, z) for a heading in degrees; 0 faces +z (uphill), 90 faces +x. */
export const rightOf = (yaw: number): XZ => [-Math.cos(yaw * RAD), Math.sin(yaw * RAD)];
export const dirOf = (yaw: number): XZ => [Math.sin(yaw * RAD), Math.cos(yaw * RAD)];

// ---------------------------------------------------------------------------------------------------------------- paints

export const OCHRE: Hex = '#ffd58c', WHITE: Hex = '#fffaf0', PEACH: Hex = '#ffc3a0', ROSE: Hex = '#ffb0a6', LEMON: Hex = '#fff0a8', SKY: Hex = '#bfe4f2', MINT: Hex = '#cdeed6', CREAM: Hex = '#fff0d6';
export const RED: Hex = '#e2443a', BLUE: Hex = '#2f7cc4', YELLOW: Hex = '#ffc93c', GREEN: Hex = '#3f9e5f', INK: Hex = '#33285a', CLAY: Hex = '#d8744a', GOLD: Hex = '#f2b838', IRON: Hex = '#2f4a55', TEAL: Hex = '#1f8f8a';

/** Pebble mosaic, laid along the street: waves of dark stones in both gutters, and every 46 units a paw, a fish or a sun. */
const MOSAIC = `vec2 p = uv * 2.7, m; float s = abs(p.x), w = smoothstep(.95, .75, abs(s - 6.1 - .7 * sin(uv.y * 1.215))), i = floor((p.y += 13.) / 46.), what = mod(i, 3.), e = 0.; m = vec2(p.x, p.y - (i + .5) * 46.) / 1.12; float r = length(m); if (r < 4.6) { e = smoothstep(.5, .4, abs(r - 3.9));
if (what < .5) { e = max(e, step(length((m + vec2(0., .9)) / vec2(1.5, 1.15)), 1.)); vec2 q = vec2(abs(m.x), m.y); e = max(e, max(step(length((q - vec2(.68, 1.5)) / vec2(.55, .8)), 1.), step(length((q - vec2(1.95, .5)) / vec2(.55, .75)), 1.))); }
else if (what < 1.5) { e = max(e, step(length((m - vec2(0., .6)) / vec2(1.1, 1.9)), 1.) * step(.26, length(m - vec2(.45, 1.5)))); if (m.y < -.9 && m.y > -2.8) e = max(e, step(abs(m.x), (-.6 - m.y) * .8)); }
else { float a = atan(m.x, m.y); e = max(e, max(step(r, 1.3), step(1.75, r) * step(r, 3.1) * step(.2, cos(a * 10.)))); } }
float l = dot(albedo, vec3(.33)); albedo *= .94 + .12 * noise(p * vec2(.16, .05)); albedo = mix(albedo, vec3(.42, .50, .70) * (l * .55 + .42), max(w * .72, e * .7)); albedo = mix(albedo, vec3(.44, .60, .36) * (l * .5 + .6), .34 * smoothstep(7.1, 8.6, s) * smoothstep(.55, .72, noise(p * .55)));`;

/** What you race on is pale and edged in white; what you look at is darker and warmer; what you can claw into is green or woven. */
export function paints(k: TrackKit): void {
  k.mat('cobble', { tex: 'cobble', color: '#fbe8c8', color2: '#e2c197', scale: 4.4 }); k.mat('road', { tex: 'cobble', color: '#efe6e0', color2: '#c9b2a0', scale: 2.7, glsl: MOSAIC });
  k.mat('paving', { tex: 'stoneblocks', color: '#dcb88c', color2: '#c0976b', scale: 8 });
  k.mat('curb', { color: '#fffaf0', foot: 'stone' });
  k.mat('step', { tex: 'sandstone', color: '#f6dfb8', color2: '#d8b385', color3: '#eacb9c', scale: 12 });
  k.mat('tileRun', { tex: 'rooftiles', color: '#f8a876', color2: '#d67c50', color3: '#ffd3a6', scale: 5 });
  k.mat('tile', { tex: 'rooftiles', color: '#dc6b45', color2: '#ab472f', color3: '#ee9a6c', scale: 5 });
  k.mat('terrace', { tex: 'tiles', color: '#f4b084', color2: '#fff1dc', color3: '#e98f62', scale: 12 });
  k.mat('wall', { tex: 'plaster', color: '#fff6e6', scale: 18 });
  k.mat('stone', { tex: 'stoneblocks', color: '#e3c79c', color2: '#bb9668', scale: 9 });
  k.mat('facade', { tex: 'shutters', color: '#fff3df', color2: '#6f93ad', color3: '#3f9a86', scale: 24 });
  k.mat('facadeB', { tex: 'shutters', color: '#fff3df', color2: '#6f93ad', color3: '#4a86c8', scale: 24 });
  k.mat('azulejo', { tex: 'tiles', color: '#f4fafc', color2: '#a9cbdc', color3: '#2f74b8', scale: 9, surf: 'slick', spec: 0.4 });
  k.mat('ivy', { tex: 'hedge', color: '#62b04c', color2: '#2f7442', color3: '#fff3f6', scale: 6, surf: 'scratch' });
  k.mat('kilimA', { tex: 'rug', color: '#d8453a', color2: '#ffd166', color3: '#2f7cc4', scale: 9, surf: 'scratch', double: true });
  k.mat('kilimB', { tex: 'rug', color: '#2f8f8a', color2: '#ffe3b0', color3: '#e2643a', scale: 9, surf: 'scratch', double: true });
  k.mat('awnRed', { tex: 'stripes', color: '#e2443a', color2: '#fff8ea', scale: 7, double: true, surf: { type: 'bounce', power: 24, oneWay: true, foot: 'cloth' } });
  k.mat('awnBlue', { tex: 'stripes', color: '#2f7cc4', color2: '#fff8ea', scale: 7, double: true, surf: { type: 'bounce', power: 24, oneWay: true, foot: 'cloth' } });
  k.mat('awnGold', { tex: 'stripes', color: '#f7a823', color2: '#fff8ea', scale: 7, double: true, surf: { type: 'bounce', power: 36, oneWay: true, foot: 'cloth' } });
  k.mat('wood', { tex: 'planks', color: '#c98a52', color2: '#8a5638', scale: 8 });
  k.mat('paint', { color: '#ffffff' });
  k.mat('metal', { color: '#ffffff', spec: 0.8, foot: 'metal' });
  // the wash: all of it white underneath, so that every sheet can have its own colour
  k.mat('linen', { color: '#ffffff', double: true, sway: 0.12, foot: 'cloth' }); k.mat('linenA', { tex: 'gingham', color: '#cfd0ea', color2: '#ffffff', scale: 7, double: true, sway: 0.12 });
  k.mat('linenB', { tex: 'stripes', color: '#d4d2ee', color2: '#ffffff', scale: 8, double: true, sway: 0.12 }); k.mat('linenC', { tex: 'dots', color: '#ffffff', color2: '#c9c4ea', scale: 7, double: true, sway: 0.12 });
  k.mat('hearts', { color: '#fffaf2', double: true, scale: 6, glsl: 'vec2 q = fract(uv + vec2(0., .5*floor(mod(uv.x, 2.)))) - .5; q.y += .06; q *= 2.7; float r = q.x*q.x + pow(q.y - .72*sqrt(abs(q.x)), 2.); albedo = mix(vec3(.86,.12,.16), albedo, smoothstep(.36, .44, r));' }); k.mat('feather', { color: '#ffffff', double: true });
  k.mat('wicker', { tex: 'sisal', color: '#d9a35e', color2: '#a8703a', scale: 3.4 });
  k.mat('net', { color: '#3f7f8c', double: true, scale: 2.6, ink: 0, glsl: 'vec2 q = abs(fract(vec2(uv.x + uv.y, uv.x - uv.y)) - .5); if (min(q.x, q.y) > .06) discard;' });
  k.mat('bedA', { tex: 'stripes', color: '#fff8ea', color2: '#8fb7dc', scale: 6 }); k.mat('bedB', { tex: 'stripes', color: '#fff8ea', color2: '#f0a79c', scale: 6 }); k.mat('bedC', { tex: 'dots', color: '#fff3cf', color2: '#e8b95a', scale: 7 });
  k.mat('water', { tex: 'water', shade: 'water', color: '#3fb0d8', color2: '#d9f7ff', scale: 10, surf: 'water' });
  k.mat('sea', { tex: 'water', color: '#1f6fc0', color2: '#4fa0dc', scale: 130, scroll: [0.003, 0.002] });
  k.mat('marble', { tex: 'checker', color: '#fff4e0', color2: '#e0a184', color3: '#f3dcc0', scale: 16, spec: 0.35 });
  k.mat('heaven', { tex: 'stars', color: '#2f5fb0', color2: '#ffe08a', color3: '#3d74c4', scale: 22, double: true });
  k.mat('garden', { tex: 'dirt', color: '#c99a62', color2: '#a87a4a', color3: '#8fb04e', scale: 12, surf: 'rough' });
  k.mat('mule', { tex: 'dirt', color: '#efd9ac', color2: '#dcbd8c', color3: '#f6e8c6', scale: 10, surf: { type: 'road', foot: 'dirt' } });
  // dry walls along the contours, one every 9 up, and bare rock where it is steep
  const terraces = 'float hh = wpos.y / 9. + .16 * noise(wpos.xz * .013), f = fract(hh), k1 = hash21(vec2(floor(hh), 3.)); float steep = smoothstep(.86, .74, n.y); vec3 stoneC = vec3(.80, .66, .47) * (.82 + .3 * noise(vec2((wpos.x + wpos.z) * .45, wpos.y * 1.1))); albedo *= mix(vec3(1.06, 1.02, .86), vec3(.88, 1., .84), k1); albedo = mix(albedo, stoneC, smoothstep(.80, .815, f) * (1. - steep)); albedo = mix(albedo, stoneC * (.86 + .28 * noise(vec2(wpos.x * .05 + wpos.z * .05, wpos.y * .12))), steep);';
  k.mat('hill', { tex: 'grass', color: '#c3c676', color2: '#9caa58', color3: '#f0d070', scale: 16, surf: 'rough' }); k.mat('country', { tex: 'grass', color: '#c3c676', color2: '#9caa58', color3: '#f0d070', scale: 18, surf: 'rough', glsl: terraces });
  k.mat('leaf', { color: '#8fae6a' }); k.mat('far', { color: '#ffffff', ink: 0.25 }); k.mat('lamp', { color: '#fff3c0', shade: 'glow', emissive: 1.4 }); k.mat('cliff', { tex: 'rock', color: '#e6c79a', color2: '#b99068', scale: 26 }); k.mat('bark', { color: '#8a6a50' });
}

/** Plain paint, coloured by its tint. */
export const flat = (tint: Hex, at: V3, o: Partial<Prim> = {}): Prim => ({ mat: 'paint', tint, at, ...o });

// ----------------------------------------------------------------------------------------------------------------- paths

/** Nodes round a centre, in driving order; yaw grows in left turns. The result serves both k.road and the route. */
export function arc(C: XZ, R: number, yaw0: number, yaw1: number, y0: number, y1: number, w: number, every = 8): { p: V3; w: number }[] {
  const q = Math.sign(yaw1 - yaw0), n = Math.max(2, Math.round((Math.abs(yaw1 - yaw0) * RAD * R) / every));
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, r = rightOf(yaw0 + (yaw1 - yaw0) * t); return { p: [C[0] + q * r[0] * R, y0 + (y1 - y0) * t, C[1] + q * r[1] * R] as V3, w }; });
}
/** Nodes along a straight line. */
export function line(a: V3, b: V3, w: number, n = 2): { p: V3; w: number }[] { return Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as V3, w }; }); }
/** Adds flags to the last node of a stretch: what happens after it. */
export function then(nodes: RouteNode[], flags: Partial<RouteNode>): RouteNode[] { const o = nodes.map((n) => ({ ...n })); Object.assign(o[o.length - 1], flags); return o; }
/** Nodes in the air between a and b for a cat that goes up at speed v: the real curve, so that bots and progress follow it. */
export function hop(a: V3, b: V3, v: number, w = 4): RouteNode[] { const T = (v + Math.sqrt(v * v + 112 * Math.max(0, a[1] - b[1]))) / 56; return [0.25, 0.5, 0.75].map((s) => ({ p: [a[0] + (b[0] - a[0]) * s, a[1] + v * s * T - 28 * (s * T) ** 2, a[2] + (b[2] - a[2]) * s] as V3, w, air: true })); }
export function tag(nodes: RouteNode[], i: number, name: string): RouteNode[] { nodes[(i + nodes.length) % nodes.length].tag = name; return nodes; }

/** All streets share one outline id, so that no ink line crosses the road where two of them meet. */
export const ROAD = 0.47;
/** Street with white kerbs on a solid bed. `parapet`: 'L' / 'R' / 'LR' adds a wall you can lean on there. */
export function street(k: TrackKit, pts: { p: V3; w?: number }[], o: { mat?: string; thick?: number; curb?: number; parapet?: 'L' | 'R' | 'LR'; h?: number; straight?: boolean; side?: string } = {}): void {
  const { mat = 'road', thick = 8, curb = 0.25, h = 2.2, side = 'stone' } = o;
  k.road(pts, { mat, side, curb: 'curb', curbH: curb, curbW: 0.8, thick, straight: o.straight, id: ROAD });
  for (const c of o.parapet ?? '') wallAlong(k, pts, c === 'L' ? -1 : 1, h, o.straight);
}
/** Garden wall with a white coping along the left (-1) or right (1) edge of a street. */
export function wallAlong(k: TrackKit, pts: { p: V3; w?: number }[], q: number, h: number, straight = false): void {
  const prof = (x: number, y0: number, y1: number, t: number): XZ[] => { const r: XZ[] = [[x, y0], [x, y1], [x + q * t, y1], [x + q * t, y0]]; return q > 0 ? r : r.reverse(); };
  k.sweep(pts, (f) => prof(q * (f.w + 0.8), -1, h, 1.2), { mat: 'wall', smooth: false, straight }); k.sweep(pts, (f) => prof(q * (f.w + 0.6), h, h + 0.35, 1.6), { mat: 'curb', smooth: false, straight });
}

/** Roof to run along: a shallow ridge with the tiles falling away on both sides. `drop` = how much lower the eaves are. */
export function ridgeRoof(k: TrackKit, pts: { p: V3; w?: number }[], o: { drop?: number; mat?: string; straight?: boolean; crest?: { p: V3 }[] } = {}): void {
  const { drop = 2, mat = 'tileRun' } = o;
  k.sweep(pts, (f) => [[-f.w, -drop], [0, 0]], { mat, uvRot: 90, straight: o.straight, id: 0.31 }); k.sweep(pts, (f) => [[0, 0], [f.w, -drop]], { mat, uvRot: 270, straight: o.straight, id: 0.31 });
  for (const q of [-1, 1]) k.sweep(pts, (f) => { const r: XZ[] = [[q * f.w, -drop], [q * (f.w + 0.5), -drop - 0.1], [q * (f.w + 0.5), -drop - 0.9], [q * (f.w - 1), -drop - 0.9]]; return q > 0 ? r : r.reverse(); }, { mat: 'curb', smooth: false, straight: o.straight });
  k.sweep(o.crest ?? pts, () => [[-0.75, -0.25], [-0.45, 0.16], [0, 0.32], [0.45, 0.16], [0.75, -0.25]], { mat: 'curb', solid: false, straight: o.straight }); // the ridge tiles, whitewashed: this way
  const F = G.curve(pts, { straight: o.straight }); for (const [f, q] of [[F[0], -1], [F[F.length - 1], 1]] as const) { // gable ends
    const P = (x: number, y: number): V3 => [f.pos.x - f.right.x * x + f.tan.x * q * 0.06, f.pos.y + y, f.pos.z - f.right.z * x + f.tan.z * q * 0.06]; const s = G.shape(), a = P(-f.w * q, -drop - 0.9), b = P(f.w * q, -drop - 0.9), c = P(f.w * q, -drop), d = P(0, 0), e = P(-f.w * q, -drop); G.quad(s, a, b, c, e); const n = G.vert(s, ...e, f.tan.x * q, 0, f.tan.z * q, 0, 0); G.vert(s, ...c, f.tan.x * q, 0, f.tan.z * q, 1, 0); G.vert(s, ...d, f.tan.x * q, 0, f.tan.z * q, 0, 1); s.i.push(n, n + 1, n + 2); k.add(s, { mat: 'curb', surf: 'road' });
  }
}

/** How far the last-lap wind has risen, 0..1: everything that hangs takes `slow` seconds or so to notice. */
export const gale = (ctx: MotionContext, slow = 3): number => { const x = ctx.finalT < 0 ? 0 : Math.min(1, ctx.finalT / slow); return x * x * (3 - 2 * x); };
/** Hangs from an axis and stirs a little for two laps; then it flies like a flag, away from the hill. (ax, az) = level unit vector along the line. */
export const flying = (at: V3, ax: number, az: number, full = 1.46): Motion => { const ph = at[0] * 0.37 + at[2] * 0.23; return (t, p, q, ctx) => {
  const w = gale(ctx, 2.5 + Math.abs(Math.sin(ph)) * 2), a = (1 - w) * 0.07 * Math.sin(t * 1.3 + ph) + w * (full + 0.07 * Math.sin(t * 9 + ph) + 0.04 * Math.sin(t * 14.3 + ph * 2)), n = Math.sin(a / 2); p.set(at[0], at[1], at[2]); q.set(ax * n, 0, az * n, Math.cos(a / 2)); }; };
/** A line from a to b with one sheet on it, `h` deep, hung between the shares `part` of the line. Something to run through, never into. In the wind it flies toward the left of a -> b as seen from above (z up, x left). */
export function sheet(k: TrackKit, a: V3, b: V3, h: number, tint: Hex, part: Span = [0.04, 0.96], mat = 'linen', calm = h, full = 1.46): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - L * 0.02 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], p = at(part[0]), q = at(part[1]), l = Math.hypot(q[0] - p[0], q[2] - p[2]);
  k.tube([at(0), at(0.25), at(0.5), at(0.75), at(1)], 0.09, { mat: 'metal', tint: WHITE, solid: false, sides: 4, step: 6 });
  const M: V3 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], A: V3 = [p[0] - M[0], p[1] - M[1], p[2] - M[2]], B: V3 = [-A[0], -A[1], -A[2]], fly = flying(M, (q[0] - p[0]) / l, (q[2] - p[2]) / l, full), name = `sheet ${M.map(Math.round).join(' ')}`;
  const one = (nm: string, H: number, when: (t: number) => boolean) => k.mover(nm, { solid: false, motion: (t, P, Q, ctx) => { fly(t, P, Q, ctx); if (!when(ctx.finalT)) P.y = -500; }, build: () => {
    k.cloth(A, B, [B[0], B[1] - H, B[2]], [A[0], A[1] - H, A[2]], { mat, tint, solid: false, wave: 0.35, folds: Math.max(2, Math.round(l / 5)), seg: 10 });
    for (let i = 0; i <= 3; i++) { const t = 0.03 + i * 0.3133; k.box(0.22, 0.9, 0.3, { mat: 'paint', tint: [RED, YELLOW, BLUE, GREEN][(i + Math.round(Math.abs(M[0]))) % 4], at: [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - 0.45, A[2] + (B[2] - A[2]) * t] }); }
  } });
  if (calm === h) one(name, h, () => true); else { one(name, calm, (f) => f < 0.8); one(`${name} unfurled`, h, (f) => f >= 0.8); } // the big ones hang folded until the wind takes them
}

/** Curved wall round C from azimuth a0 to a1 (0 = +z, growing toward +x), between the radii R and r. */
export function rind(k: TrackKit, C: XZ, R: number, r: number, a0: number, a1: number, Y: Span, out: Prim, inn: Prim): void {
  const m = (R + r) / 2, t = (R - r) / 2, P = arc(C, m, a0 + 90, a1 + 90, 0, 0, 1, 3.4), o = { smooth: false, caps: true, step: 2.4 };
  k.sweep(P, [[-t, Y[0]], [-t, Y[1]], [t, Y[1]], [t, Y[0]], [-t, Y[0]]], { ...out, ...o }); if (inn.mat !== out.mat || inn.tint !== out.tint) k.sweep(P, [[-t - 0.04, Y[0]], [-t - 0.04, Y[1]]], { ...inn, solid: false, step: 2.4 });
}

/** Stone frame of a round-headed door or window, w x h clear, standing at the foot of its opening and facing `rot`. Its corners fill a square hole. */
export function arch(k: TrackKit, o: { at: V3; rot: number; w: number; h: number; f?: number; t?: number; mat?: string; tint?: Hex }): void {
  const { w, h, f = 1.2, t = 1.6 } = o, x = w / 2, X = x + f, p: XZ[] = [[-X, 0], [-x, 0]]; for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); p.push([Math.cos(a) * x, h - x + Math.sin(a) * x]); }
  p.push([x, 0], [X, 0], [X, h + f], [-X, h + f]); k.extrude(p, t, { mat: o.mat ?? 'curb', tint: o.tint, at: o.at, rot: o.rot });
}

/** The holy fish: on the fountain, over the altar, on the weather vane. Swims toward +z. */
export function fish(k: TrackKit, at: V3, s: number, o: { rot?: V3; tint?: Hex } = {}): void {
  const p = { mat: 'metal', tint: o.tint ?? GOLD }; k.group({ at, rot: o.rot, scale: s }, () => {
    k.ball(1.5, { ...p, scale: [0.55, 1, 1.7] }); for (const q of [-1, 1]) { k.cone(0.9, 2.4, { ...p, at: [0, 0, -2], rot: [-90 + q * 34, 0, 0], scale: [0.3, 1, 1] }); k.ball(0.26, { mat: 'paint', tint: INK, at: [q * 0.66, 0.35, 1.5] }); }
    k.cone(1, 1.5, { ...p, at: [0, 1.1, -0.2], rot: [-30, 0, 0], scale: [0.2, 1, 1] });
  });
}

// ---------------------------------------------------------------------------------------------------------------- houses

/** Four walls with a whole number of windows on every side; `v0` = where the first floor begins in the pattern. Its lid is the `top`. */
function facadeShape(w: number, h: number, d: number, v0: number): Shape {
  const s = G.shape(), x = w / 2, z = d / 2, n = (l: number) => Math.max(1, Math.round(l / 8)) * 8;
  const side = (a: V3, b: V3, l: number) => { const u = n(l), t = l < 5 ? l : u; G.quad(s, a, b, [b[0], h, b[2]], [a[0], h, a[2]], [0, v0, t, v0 + h]); };
  side([-x, 0, z], [x, 0, z], w); side([x, 0, -z], [-x, 0, -z], w); side([x, 0, z], [x, 0, -z], d); side([-x, 0, -z], [-x, 0, z], d);
  s.top = [s.i.length, s.i.length + 6]; G.quad(s, [-x, h, z], [x, h, z], [x, h, -z], [-x, h, -z], [-x, -z, x, z]); return s;
}

export interface HouseOpts { tint?: Hex; mat?: string; roof?: 'x' | 'z' | 'flat' | 'none'; rise?: number; foot?: number; over?: number; roofTint?: Hex | number; top?: string; surf?: 'slick' }
/** House over the rectangle X x Z (each [min, max]) from Y[0] to its eaves at Y[1]. Windows start at `foot`. Roof ridge along x or z, or flat with a parapet. */
export function house(k: TrackKit, X: Span, Z: Span, Y: Span, o: HouseOpts = {}): void {
  const w = X[1] - X[0], d = Z[1] - Z[0], h = Y[1] - Y[0], cx = (X[0] + X[1]) / 2, cz = (Z[0] + Z[1]) / 2, { roof = 'x', over = 1, tint = WHITE, mat = 'facade' } = o;
  k.add(facadeShape(w, h, d, Y[0] - (o.foot ?? Y[0])), { mat, at: [cx, Y[0], cz], tint, top: o.top ?? 'wall', surf: o.surf, grad: 0.08 });
  if (roof === 'x') k.prism(d + over * 2, o.rise ?? d * 0.2, w + over * 2, { mat: 'wall', top: 'tile', tint: o.roofTint, at: [cx, Y[1], cz], rot: 90 });
  else if (roof === 'z') k.prism(w + over * 2, o.rise ?? w * 0.2, d + over * 2, { mat: 'wall', top: 'tile', tint: o.roofTint, at: [cx, Y[1], cz] });
  else if (roof === 'flat') { const r = o.rise ?? 1.8; for (const q of [-1, 1]) { k.box(w, r, 0.9, { mat: 'wall', tint, at: [cx, Y[1], cz + q * (d / 2 - 0.45)] }); k.box(0.9, r, d - 1.8, { mat: 'wall', tint, at: [cx + q * (w / 2 - 0.45), Y[1], cz] }); } }
}

/** Mattresses, wholesale: they throw whoever falls on them back up to where he fell from. */
export function mattress(k: TrackKit, X: Span, Z: Span, y: number, power = 46, thick = 1.7): void {
  const nx = Math.max(1, Math.round((X[1] - X[0]) / 7)), nz = Math.max(1, Math.round((Z[1] - Z[0]) / 12)), w = (X[1] - X[0]) / nx, d = (Z[1] - Z[0]) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.box(w - 0.25, thick + ((i * 3 + j) % 3) * 0.12, d - 0.3, { mat: ['bedA', 'bedB', 'bedC'][(i + j * 2) % 3], at: [X[0] + w * (i + 0.5), y, Z[0] + d * (j + 0.5)], round: Math.min(0.5, thick * 0.45), surf: { type: 'bounce', power, foot: 'cloth' } });
}

/** A box to stand on, drawn a finger's breadth lower than it is: for what ends level with somebody else's floor, or the two would flicker. */
export function under(k: TrackKit, w: number, h: number, d: number, o: Prim): void { k.box(w, h, d, { ...o, only: 'collision' }); k.box(w, h - 0.05, d, { ...o, only: 'visual' }); }

/** Heading, then pitch, then roll, in radians. Never hand a plain object to `q.multiply`: it answers NaN, and the thing is gone. */
export const pose = (q: { set: (x: number, y: number, z: number, w: number) => unknown }, yaw: number, pitch = 0, roll = 0): void => { const [a, b, c, d, e, f] = [Math.sin(pitch / 2), Math.cos(pitch / 2), Math.sin(yaw / 2), Math.cos(yaw / 2), Math.sin(roll / 2), Math.cos(roll / 2)]; q.set(a * d * f + b * c * e, b * c * f - a * d * e, b * d * e - a * c * f, b * d * f + a * c * e); };

/** Solid ground: stone sides, any top. */
export function block(k: TrackKit, X: Span, Z: Span, Y: Span, o: Partial<Prim> = {}): void { k.box(X[1] - X[0], Y[1] - Y[0], Z[1] - Z[0], { mat: 'stone', top: 'terrace', world: true, ...o, at: [(X[0] + X[1]) / 2, Y[0], (Z[0] + Z[1]) / 2] }); }
