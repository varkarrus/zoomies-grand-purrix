// Nine-Volt Alley: paint, helpers, streets and houses. The plan of the whole track is at the top of alley.ts.
//
// All places are given as on the printed map: u to the right, v up. (x runs to the left there, so x = -u and z = v.)
import type { Hex, RouteNode, V3 } from '../../core/types.ts';
import { litWindows } from '../../gfx/texinfo.ts';
import type { Prim, TrackKit } from '../kit.ts';

export const P = (u: number, y: number, v: number): V3 => [-u, y, v];
/** Yaw of the four directions of the map. */
export const N = 0, S = 180, E = -90, W = 90;
export const ROOF = 33, BLOCK = 15, FLOOR = 11, TOP = 20; // roofs of the return leg, roof under the lucky cat, floor and counter of the noodle bar

export const node = (u: number, y: number, v: number, w: number, extra: Partial<RouteNode> = {}): RouteNode => ({ p: P(u, y, v), w, ...extra });
/** Nodes along an arc; angles as on a compass (0 = up the map, 90 = right) seen from its centre. */
export function arc(cu: number, cv: number, r: number, a0: number, a1: number, y: number, w: number, n: number, extra: Partial<RouteNode> = {}): RouteNode[] {
  return Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return node(cu + Math.sin(a) * r, y, cv + Math.cos(a) * r, w, i ? {} : extra); });
}

type Block = Omit<Prim, 'at'> & { round?: number };
/** A box between two corners of the map. */
export function block(k: TrackKit, u0: number, u1: number, y0: number, y1: number, v0: number, v1: number, o: Block): void { k.box(Math.abs(u1 - u0), y1 - y0, Math.abs(v1 - v0), { ...o, at: P((u0 + u1) / 2, y0, (v0 + v1) / 2) }); }
/** A glowing glass tube. Pink ones line the main road, cyan ones the other ways. */
export function neon(k: TrackKit, points: V3[], mat = 'pink', r = 0.2, straight = true): void { if (straight) for (let i = 1; i < points.length; i++) k.tube([points[i - 1], points[i]], r, { mat, solid: false, sides: 6, straight, step: 400 }); else k.tube(points, r, { mat, solid: false, sides: 6, step: 2 }); }

/** Rain on the ground (instead of `spec`, which would draw a hard round moon on it): streaks of pink, cyan and amber light that wander with the eye, brightest in the puddles; near the pond, the fish itself upside down. */
export const wet = (amount: number): string => `
  vec3 look = normalize(wpos - cameraPosition); vec2 rip = vec2(noise(wpos.xz*1.7 + time*.9), noise(wpos.zx*1.7 - time*.8)) - .5;
  vec3 r = reflect(look, normalize(vec3(rip.x*.13, 1., rip.y*.13))); float a = atan(r.x, r.z), low = pow(1. - clamp(r.y, 0., 1.), 5.);
  float pool = smoothstep(.42, .62, fbm(wpos.xz*.055)); float s = noise(vec2(a*21., 1.7)), q = noise(vec2(a*17. + 31., 5.2)), m = noise(vec2(a*13. + 77., 9.4));
  vec3 lit = vec3(1., .16, .52)*smoothstep(.56, .84, s) + vec3(.1, .8, .92)*smoothstep(.6, .86, q) + vec3(1., .55, .2)*smoothstep(.62, .88, m)*.8;
  float tz = -wpos.z/r.z, fishy = step(0., tz)*smoothstep(135., 90., abs(wpos.z))*smoothstep(95., 70., abs(wpos.x)); vec3 hp = wpos + r*tz; float fu = -hp.x, top = 31. + 2.6*exp(-(fu - 4.)*(fu - 4.)/1156.), deep = 3. + 13.5*smoothstep(48., 6., fu)*smoothstep(-66., -34., fu), y = (top - hp.y)/deep;
  float body = smoothstep(-.12, .06, y)*smoothstep(1.12, .92, y)*smoothstep(-66., -58., fu)*smoothstep(84., 72., fu)*fishy; vec3 koi = mix(vec3(1., .45, .62)*.5, vec3(1., .42, .12)*1.5, smoothstep(.16, .0, abs(y - .03)));
  lit = mix(lit, koi*2.2, body);
  albedo *= mix(1., .62, pool); emissive += lit*max(low, body*.12)*${amount.toFixed(2)}*mix(.35, 1.25, pool)*step(.7, n.y);`;
/** Two glowing lines and a dashed middle, for ribbons of road. `at` = distance of the lines from the middle, `tile` = the texture's scale. */
const lines = (at: number, color: string, tile: number): string => `
  float ax = abs(uv.x)*${tile.toFixed(1)}, line = smoothstep(.26, .12, abs(ax - ${at.toFixed(2)})), mid = step(.5, fract(uv.y*${tile.toFixed(1)}/9.))*smoothstep(.22, .12, ax);
  albedo = mix(albedo, vec3(1., .86, .93), max(line, mid*.55)); emissive += ${color}*line*1.3;`;
const PINK = 'vec3(1., .17, .48)', CYAN = 'vec3(.1, .85, .9)';
/** Pink arrows that run up the ramp and off its end, toward +x. */
const KICK = `float c = fract((wpos.x + abs(wpos.z)*.6)/3.5 - time*1.5), a = smoothstep(0., .06, c)*smoothstep(.46, .4, c)*step(abs(wpos.z), 6.4)*step(.5, n.y); albedo = mix(albedo, vec3(1., .5, .7), a); emissive += ${PINK}*a*1.25;`;

export function alleyMats(k: TrackKit): void {
  // ground
  k.mat('street', { tex: 'asphalt', color: '#4b3f6b', color2: '#2c2348', color3: '#6d5c93', glsl: wet(0.9) });
  k.mat('cobble', { tex: 'cobble', color: '#5d4a7c', color2: '#2f2550', glsl: wet(0.8) });
  k.mat('water', { tex: 'water', color: '#1d1746', color2: '#3f3f9a', scale: 14, spec: 0.6, surf: 'water', glsl: wet(1.5) });
  k.mat('lane', { tex: 'asphalt', color: '#5b4c80', color2: '#372c58', color3: '#7d6ba6', glsl: wet(1) + lines(7.3, PINK, 10) }); k.mat('laneCobble', { tex: 'cobble', color: '#6f5a92', color2: '#372c5c', glsl: wet(0.9) + lines(7.3, PINK, 5.5) });
  k.mat('laneRoof', { tex: 'concrete', color: '#6c5c94', color2: '#4a3d70', glsl: wet(0.9) + lines(7, PINK, 8) }); k.mat('laneSide', { tex: 'asphalt', color: '#54497a', color2: '#33295a', color3: '#7466a0', glsl: wet(1) + lines(4.1, CYAN, 10) }); k.mat('laneDeck', { tex: 'concrete', color: '#5c5288', color2: '#41386a', glsl: wet(0.7) + lines(4, CYAN, 8) });
  // roofs, metal, wood
  k.mat('tin', { tex: 'corrugated', color: '#4f8296', color2: '#8d5b6b', spec: 0.5 }); k.mat('tar', { tex: 'concrete', color: '#574a78', color2: '#3b3059', color3: '#6f619a', glsl: wet(0.75) }); k.mat('kicker', { tex: 'planks', color: '#a85a63', color2: '#5a2748', scale: 8, surf: 'ramp', glsl: KICK });
  k.mat('grate', { tex: 'grate', color: '#8a97c9', color2: '#2a2148', glsl: `vec3 dry = emissive; float bar = smoothstep(.16, .4, albedo.b); ${wet(0.7)} emissive = mix(dry, emissive, bar);` }); k.mat('iron', { color: '#2f2750', spec: 0.5 }); k.mat('tread', { color: '#ffffff', ink: 0.4, glsl: 'emissive = albedo*(.3 + 1.1*smoothstep(.55, 1., fract(time*.9 - wpos.y/11.)));' }); k.mat('steel', { tex: 'girder', color: '#56508a', color2: '#1d1638', color3: '#a4566b', spec: 0.3 });
  k.mat('ticking', { tex: 'stripes', color: '#ffeedd', color2: '#8fa4ea', scale: 3.2, emissive: 0.12, surf: { type: 'road', foot: 'cloth' } }); k.mat('pillow', { tex: 'dots', color: '#ffc4d4', color2: '#ffffff', scale: 3, emissive: 0.12, surf: { type: 'road', foot: 'cloth' } });
  k.mat('plate', { tex: 'metalplate', color: '#5b5688', color3: '#a4566b', spec: 0.4 }); k.mat('lacquer', { color: '#d8344f', spec: 0.6, emissive: 0.12 }); k.mat('boards', { tex: 'planks', color: '#c0705a', color2: '#7a3650', scale: 9 }); k.mat('runner', { tex: 'rug', color: '#a8284f', color2: '#ff9d5c', color3: '#5a2a8c', scale: 8.2, emissive: 0.12 });
  // houses
  const lit = litWindows('windows', 1.7), old = litWindows('shutters', 1.6);
  k.mat('houseA', { tex: 'windows', color: '#5f4a86', color2: '#ffd27a', color3: '#2d2350', glsl: lit }); k.mat('houseB', { tex: 'windows', color: '#40598c', color2: '#ffb35c', color3: '#241d48', scale: 28, glsl: lit });
  k.mat('houseC', { tex: 'shutters', color: '#7c4470', color2: '#ffc766', color3: '#3c2a63', glsl: old }); k.mat('houseD', { tex: 'windows', color: '#39326b', color2: '#8ff0ff', color3: '#1b1540', scale: 38, glsl: lit });
  k.mat('brick', { tex: 'brick', color: '#6b3f68', color2: '#3b2550' }); k.mat('plain', { color: '#3d3163' }); k.mat('dark', { color: '#1a1333' }); k.mat('sisal', { tex: 'sisal', color: '#ffcf7a', color2: '#b8703c', surf: 'scratch', emissive: 0.25 });
  // light
  const glow = (name: string, color: Hex, emissive = 1.6) => k.mat(name, { color, shade: 'glow', emissive, ink: 0.4 });
  glow('pink', '#ff3d8b'); glow('cyan', '#2fe6ee'); glow('amber', '#ffa63d'); glow('violet', '#9b5cff'); glow('white', '#fff1dc', 1.1); glow('green', '#5cff9d', 1.3);
}

/** Streets, the pond's banks, and what lies at the bottom of the gaps between the roofs. */
export function ground(k: TrackKit): void {
  const g = (u0: number, u1: number, v0: number, v1: number, mat = 'street') => block(k, u0, u1, -3, 0, v0, v1, { mat, world: true });
  g(-240, 310, -190, -66); g(-240, -60, -66, -24); g(60, 310, -66, -24); g(-60, 60, -66, -24, 'cobble'); g(-240, -74, -24, 24); g(84, 310, -24, 26); g(-240, -74, 24, 26); g(-13, 15, 24, 26); g(-240, 310, 26, 125);
  block(k, -74, 84, -4, -1.6, -24, 26, { mat: 'water', world: true });
  // whoever drops between the roofs is put back at once
  k.blocker(204, 1, 12, { at: P(188, 9, -20), surf: 'kill' }); k.blocker(13, 1, 42, { at: P(181.5, 9, 7), surf: 'kill' });
}

/** A house: lit facade all round, flat roof, a ledge to finish it off. */
export function house(k: TrackKit, u0: number, u1: number, v0: number, v1: number, y0: number, y1: number, mat: string, o: { roof?: string; ledge?: string; id?: number } = {}): void {
  block(k, u0, u1, y0, y1, v0, v1, { mat, top: o.roof ?? 'tar', bottom: 'plain', world: true, grad: y0 < 1 ? 0.35 : 0, ...(o.id ? { id: o.id } : {}) });
  if (y1 > 40) k.deco(() => { block(k, u0 - 0.6, u1 + 0.6, y1 - 1.4, y1 + 0.8, v0 - 0.6, v1 + 0.6, { mat: 'plain' }); block(k, u0 - 0.3, u1 + 0.3, y1 - 12, y1 - 11.4, v0 - 0.3, v1 + 0.3, { mat: 'plain' }); });
}

/** The ramp before the gap between the roofs: foot, lip, height. */
export const KICKER = { u: 199, end: 188.3, h: 2.3 };

/** Everything five or six storeys high that the course runs between. `back`: without what only makes sense in one direction, the shaft and the ramp at the edge of the high roofs. */
export function city(k: TrackKit, back = false): void {
  // round the market
  house(k, -76, -60, -66, -26, 0, 58, 'houseA'); house(k, 60, 130, -66, -26, 0, 57, 'houseC'); house(k, 30, 130, -160, -66, 0, 54, 'houseB'); block(k, 20, 30, 0, 54, -160, -136, { mat: 'houseB', top: 'tar', world: true });
  house(k, -76, -27, 26, 104, 0, 60, 'houseC'); house(k, -27, -13, 40, 104, 0, 60, 'houseC'); k.cyl(14, 60, { mat: 'houseC', top: 'tar', at: P(-27, 0, 40), sides: 30, grad: 0.35 }); house(k, -76, 310, 101, 125, 0, 64, 'houseA');
  // the block with the lucky cat on it, and the tower with the shaft
  house(k, 15, 125, 26, 79, 0, BLOCK, 'houseB'); house(k, 125, 140, 60, 79, 0, BLOCK, 'houseB'); house(k, 125, 140, 28, 60, 0, 62, 'houseD'); house(k, 140, 210, 28, 79, 0, 62, 'houseD'); house(k, 234, 246, 28, 79, 0, 62, 'houseD'); house(k, 210, 234, 66, 79, 14, 62, 'houseD');
  if (!back) shaft(k);
  // roofs of the return leg
  house(k, 188, 290, -14, 28, 0, ROOF, 'houseC', { roof: 'tar' }); house(k, 246, 290, 28, 79, 0, ROOF, 'houseC', { roof: 'tar' }); house(k, 232, 290, 79, 101, 0, ROOF, 'houseC', { roof: 'tar' });
  if (!back) { k.wedge(15, KICKER.h, KICKER.u - KICKER.end, { mat: 'kicker', at: P((KICKER.u + KICKER.end) / 2, ROOF, 0), rot: W }); for (const q of [-7.5, 7.5]) neon(k, [P(KICKER.u, ROOF + 0.1, q), P(KICKER.end, ROOF + KICKER.h, q), P(KICKER.end, ROOF, q)], 'pink', 0.18); }
  house(k, 86, 175, -14, 11, 0, 32, 'houseA', { roof: 'tin' }); house(k, 124, 175, 11, 26, 0, 32, 'houseA', { roof: 'tin' });
  block(k, 175, 175.35, 14, 31.9, -8, 8, { mat: 'sisal' }); for (const v of [-8, 8]) neon(k, [P(175.4, 14, v), P(175.4, 31.8, v)], 'cyan', 0.18); // whoever falls just short of the next roof can climb
  house(k, 86, 124, 11, 26, 0, 24, 'houseA'); k.wedge(15, 8, 38, { mat: 'tin', at: P(105, 24, 18.5), rot: E, world: true }); // the lean-to: a slide down to the hoardings
  house(k, 290, 310, -66, 125, 0, 38, 'houseB'); block(k, 292, 308, 38, 44, 78, 108, { mat: 'houseB', top: 'tar', world: true }); house(k, 130, 290, -66, -26, 0, 58, 'houseD'); // low in the east: that is where the moon hangs
  // south and west
  house(k, -240, 60, -190, -160, 0, 56, 'houseA'); house(k, -240, -212, -160, 30, 0, 60, 'houseB');
  house(k, -168, -56, -132, -66, 0, 18, 'houseC', { id: 0.33 }); house(k, -182, -168, -118, -66, 0, 18, 'houseC', { id: 0.33 }); k.cyl(14, 17.96, { mat: 'houseC', top: 'tar', at: P(-168, 0, -118), sides: 28, grad: 0.35, id: 0.33 }); /* a hair lower, or the two roofs fight */ for (const u of [-150, -110, -70]) block(k, u - 2, u + 2, 18, RAILS + 1.5, -92.5, -87.5, { mat: 'steel' });
  block(k, -56, -42, 0, 52, -132, -66, { mat: 'houseD', top: 'tar', world: true, grad: 0.35, id: 0.31 }); block(k, -42, -28, 0, 52, -118, -66, { mat: 'houseD', top: 'tar', world: true, grad: 0.35, id: 0.31 }); k.cyl(14, 52, { mat: 'houseD', at: P(-42, 0, -118), sides: 28, grad: 0.35, id: 0.31 }); // round corner, so that the gallery can run round it
}

/** Kick your way up: the back wall of the tin-roof house, and a light box hanging SHAFT units away from it. */
export const SHAFT = { u: 222, a: 28, gap: 5, y0: 6.5 };
function shaft(k: TrackKit): void {
  const { u, a, gap, y0 } = SHAFT; block(k, u - 12, u + 12, y0, 41, a + gap, a + gap + 2, { mat: 'plate', world: true });
  k.box(9, 9.5, 0.5, { mat: 'sisal', at: P(u, 1, a + 0.05) });
  // an old bed at the bottom, for whoever slips. No springs: a cat that bounces cannot turn, and hops about for ever. Flat, so that nobody trips over it
  k.box(14.6, 0.5, 4.5, { mat: 'ticking', at: P(u, 0, a + 2.5), round: 0.22 }); for (const x of [-9.7, 9.7]) k.box(4, 0.6, 3.9, { mat: 'pillow', at: P(u + x, 0, a + 2.5), round: 0.28, rot: x * 0.7 });
  k.sign({ at: P(u, 0.53, a + 2.5), rot: [-90, 0, 0], size: [11, 2.9], text: 'TRY AGAIN', font: 'hand', fg: '#c2304a' });
  for (const x of [-5.2, 5.2]) neon(k, [P(u + x, 0.5, a + 0.3), P(u + x, ROOF + 0.3, a + 0.3), P(u + x, ROOF + 0.3, a - 5)], 'cyan');
  for (let y = 9; y < 32; y += 7.4) for (const q of [0, 1]) k.sign({ at: P(u, y + q * 3.7, q ? a + gap - 0.06 : a + 0.35), rot: q ? S : N, size: [4.4, 2.6], icon: 'arrowU', fg: '#2fe6ee', glow: 0.8 });
}

/** Three flights of fire escape with a leap across the street between them: left side, right side, left side. */
const FLIGHT = 30, RISE = 11;
/** Height gained after `d` units of a flight: eased at both ends, so that nobody takes off at the top. */
export const climb = (d: number): number => { const t = Math.min(1, Math.max(0, d / FLIGHT)), a = 0.16, b = 0.3, s = 1 / (1 - (a + b) / 2); return RISE * (t < a ? (s * t * t) / (2 * a) : t > 1 - b ? 1 - (s * (1 - t) * (1 - t)) / (2 * b) : s * (t - a / 2)); };
export const FLIGHTS = [{ u: 84, y: 0, v: 94.5, before: 0, after: 11 }, { u: 146, y: 11, v: 85.5, before: 12, after: 10 }, { u: 203, y: 22, v: 94.5, before: 9, after: 0 }]; // gaps of 9 and 8: whoever shoots off the top step on catnip, too fast to leap, still gets a paw on the other side
export function fireEscapes(k: TrackKit): void {
  for (const [i, f] of FLIGHTS.entries()) { // iron; then somebody was proud and laid a runner; then somebody ran out of iron
    const us = [...Array.from({ length: 11 }, (_, i) => f.u + i * 3)], at = (u: number, up: number, q: number) => P(u, f.y + climb(u - f.u) + up, f.v + q);
    k.road(us.map((u) => ({ p: at(u, 0, 0), w: 6.5 })), { mat: i === 2 ? 'boards' : 'grate', side: i === 2 ? 'boards' : 'iron', thick: 0.7, ...(i ? {} : { tint: '#ffb0d0' }) }); if (i === 1) k.road(us.map((u) => ({ p: at(u, 0.05, 0), w: 4.1 })), { mat: 'runner', thick: 0, solid: false });
    k.deco(() => { for (let d = 1.5; d < FLIGHT; d += 3) k.box([12.6, 9, 12.6][i], 0.16, [0.55, 0.34, 0.55][i], { mat: 'tread', tint: (['#ffb35c', '#ffd95c', '#ff7fb0'] as const)[i], at: at(f.u + d, 0.04, 0), rot: [(Math.atan2(climb(d) - climb(d + 0.4), 0.4) * 180) / Math.PI, E, 0] }); }); // edges of the steps: light runs up them
    if (f.before) block(k, f.u - f.before, f.u, f.y - 0.7, f.y, f.v - 6.5, f.v + 6.5, { mat: 'grate', world: true }); if (f.after) block(k, f.u + FLIGHT, f.u + FLIGHT + f.after, f.y + RISE - 0.7, f.y + RISE, f.v - 6.5, f.v + 6.5, { mat: 'grate', world: true });
    const L = f.after ? [...us, f.u + FLIGHT + f.after] : us; for (const q of [-6.3, 6.3]) { neon(k, L.map((u) => at(u, 1.3, q)), 'pink', 0.2, false); k.tube(L.map((u) => at(u, 0.7, q)), 0.45, { mat: 'iron', sides: 6 }); }
  }
}

/** The elevated railway: a viaduct that goes straight through the houses. */
export const RAILS = 34; // underside of the viaduct: high enough for whoever comes gliding out of the hatch
export function railway(k: TrackKit): void {
  const y = RAILS; block(k, -212, 20, y + 1.5, y + 3.5, -96, -84, { mat: 'plate', world: true });
  for (const v of [-96, -84]) neon(k, [P(-212, y - 0.2, v), P(20, y - 0.2, v)], 'violet', 0.16);
  // a mat hangs from the girder, for whoever comes out of the hatch on a feather. No kerb above it, nor on the far side: up, straight across, and down onto the roofs
  const a = -206, b = -194; block(k, -212, 20, y, y + 3.5, -96.5, -95.5, { mat: 'steel' }); for (const [u0, u1, h] of [[-212, a, 5], [a, b, 3.55], [b, 20, 5]]) block(k, u0, u1, y, y + h, -84.5, -83.5, { mat: 'steel' });
  block(k, a, b, y - 6.5, y + 3.5, -83.5, -83.1, { mat: 'sisal' }); for (const u of [a, b]) neon(k, [P(u, y - 6.4, -83), P(u, y + 3.4, -83)], 'cyan', 0.18); k.sign({ at: P(-200, y - 1.6, -83.04), rot: N, size: [10, 3.4], text: 'BIRDS ONLY', font: 'brush', fg: '#7a2a2a' });
}
